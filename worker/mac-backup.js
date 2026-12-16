// This endpoint is inert on a new deployment until independently paired.
// Both the workspace dispatch permission and a signature from the paired Mac
// are required. Never use an owner ID supplied by a client.
async function backupRevision(db,owner) {
  const [records,events,fields]=await Promise.all([
    db.prepare('SELECT MAX(rowid) AS last FROM study_attempts WHERE owner_id=?').bind(owner),
    db.prepare('SELECT MAX(rowid) AS last FROM study_favorite_events WHERE owner_id=?').bind(owner),
    db.prepare('SELECT field,digest FROM study_resume_fields WHERE owner_id=? ORDER BY field').bind(owner)
  ].map(stmt=>stmt.all()));
  return resumeDigest(JSON.stringify([records.results[0].last,events.results[0].last,fields.results.map(x=>[x.field,x.digest])]));
}
async function backupEndpoint(request,env,url) {
  const denied=()=>json({error:'未连接自动备份。'},403);
  try {
    const status=url.pathname==='/api/backup-status';
    if(!env.SUXUE_BACKUP_PAIR || url.search) return denied();
    const {owner,origin,publicKey}=JSON.parse(env.SUXUE_BACKUP_PAIR);
    if(!owner || !publicKey || origin!==url.origin) return denied();
    if(status) {
      if(request.method!=='GET' || request.headers.get('oai-authenticated-user-id')!==owner) return denied();
      const db=studyDb(env);
      const {results:[row]}=await db.prepare('SELECT * FROM study_mac_receipts WHERE owner_id=?').bind(owner).all();
      return json(row?{saved:row.saved_at,checked:row.checked_at,current:row.revision===await backupRevision(db,owner)}:{saved:0});
    }
    if(request.method!=='POST') return denied();
    const at=request.headers.get('X-Suxue-Time'), proof=request.headers.get('X-Suxue-Proof');
    const previous=request.headers.get('X-Suxue-Saved');
    if(!/^\d{10}$/.test(at) || Math.abs(Date.now()/1000-Number(at))>60 || !/^[A-Za-z0-9+/]{86}==$/.test(proof) ||
       !(previous==='none'||/^[a-f0-9]{64}$/.test(previous))) return denied();
    const bytes=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
    const key=await crypto.subtle.importKey('raw',bytes(publicKey),{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
    if(!await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,bytes(proof),new TextEncoder().encode(
        ['suxue-v1',origin,at,previous].join('\n')))) return denied();
    const db=studyDb(env), revision=await backupRevision(db,owner);
    if(previous===revision) {
      const now=Date.now();
      await db.prepare('INSERT INTO study_mac_receipts(owner_id,revision,saved_at,checked_at) VALUES(?,?,?,?) '+
        'ON CONFLICT(owner_id) DO UPDATE SET revision=excluded.revision,checked_at=excluded.checked_at,'+
        'saved_at=CASE WHEN revision=excluded.revision THEN saved_at ELSE excluded.saved_at END '+
        'WHERE revision<>excluded.revision OR checked_at<?').bind(owner,revision,now,now,now-90000).run();
      return json({revision,unchanged:true});
    }
    const records=[],favorites=[];
    let cursor=0;
    while(true) {
      const {results}=await db.prepare('SELECT rowid AS cursor,attempt_ref,question_id,subject_id,term,correct,study_date,submitted_at,'+
        'homework_prompt,homework_reference,homework_explanation FROM study_attempts WHERE owner_id=? AND rowid>? ORDER BY rowid LIMIT 300')
        .bind(owner,cursor).all();
      for(const {cursor:pos,...row} of results) {records.push(row);cursor=pos;}
      if(results.length<300) break;
    }
    const {results:events}=await db.prepare('SELECT event_ref,question_id,selected FROM study_favorite_events WHERE owner_id=? ORDER BY rowid').bind(owner).all();
    favorites.push(...events);
    const {results:resume}=await db.prepare('SELECT field,payload,digest FROM study_resume_fields WHERE owner_id=? ORDER BY field').bind(owner).all();
    if(revision!==await backupRevision(db,owner)) return json({retry:true},409);
    return json({revision,backup:{format:'suxue-d1-owner-backup',version:3,records,favorites,resume}});
  } catch { return json({error:'本次备份未完成。'},503); }
}
