// The platform supplies the owner. Clients only return a pseudonymous account tag.
async function resumeDigest(text) {
  const bytes = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes),byte=>byte.toString(16).padStart(2,'0')).join('');
}
const resumeAccountTag = owner => resumeDigest('suxue-account-resume-v1/'+owner);
const resumeDigestPattern = /^[a-f0-9]{64}$/;
// A lab slot identifies the exact questions, including the order of a filtered group.
function labResumeIds(field) {
  const match=/^s:lab\/(figures|search-question|atlas)\/([A-Za-z0-9._-]+)(?:\/(\d+(?:-\d+)*))?$/.exec(field);
  if (!match || field.length>502) return null;
  const [,kind,key,subset]=match;
  if (kind==='search-question') {
    return !subset && Object.values(STUDY.figureIds).some(ids=>ids.includes(key)) ? [key] : null;
  }
  const groups=kind==='atlas'?STUDY.atlasIds:STUDY.figureIds;
  if (!Object.hasOwn(groups,key) || (kind==='atlas' && !subset)) return null;
  const ids=groups[key];
  if (!subset) return ids;
  const positions=subset.split('-');
  if (!positions.every((p,i)=>String(Number(p))===p && Number(p)<ids.length &&
      (i===0 || Number(p)>Number(positions[i-1])))) return null;
  return positions.map(p=>ids[p]);
}
function validResumeField(key) {
  if (typeof key!=='string' || key.length>550) return false;
  if (key.startsWith('s:lab/')) return !!labResumeIds(key);
  return /^(?:cursor|group|lesson|legacy|s:(?:practice|mistakes|paper(?:-item)?\/[a-zA-Z0-9._~%/-]+)|f:[a-f0-9]{32}|[ir]:\p{Script=Han}{1,64})$/u.test(key);
}
function matchesLabResume(key,value) {
  if (!key.startsWith('s:lab/')) return !value.key.startsWith('lab/');
  const ids=labResumeIds(key);
  return ids && value.key===key.slice(2) && value.ids.length===ids.length &&
    value.ids.every((id,i)=>id===ids[i]) &&
    [value.index,value.index+1].includes(value.answers.length) && value.answers.length<=ids.length &&
    value.answers.every((answer,i)=>answer?.id===ids[i]);
}
function validResumeValue(key,value) {
  if (key.startsWith('f:') || key==='legacy') return value===true;
  if (key==='lesson' || key==='group') return (key==='group' && [0,1,2].includes(value)) ||
    (typeof value==='string' && /^[a-z0-9-]{1,90}$/.test(value));
  if (key==='cursor') return typeof value==='string' && /^[a-f0-9]{32}$/.test(value);
  if (key.startsWith('s:')) return value && typeof value==='object' && !Array.isArray(value) &&
    typeof value.key==='string' && /^[a-zA-Z0-9上下._~%/-]{1,500}$/.test(value.key) &&
    typeof value.runRef==='string' && /^[a-f0-9]{32}$/.test(value.runRef) && Array.isArray(value.ids) && value.ids.length>0 &&
    value.ids.every(id=>questions.has(id)) && Number.isSafeInteger(value.index) &&
    value.index>=0 && value.index<=value.ids.length && Array.isArray(value.answers) && matchesLabResume(key,value);
  if (key.startsWith('r:') && value===true) return true;
  return Array.isArray(value) && value.length===[...key.slice(2)].length &&
    value.every(cell=>Array.isArray(cell) && cell.every(stroke=>Array.isArray(stroke) &&
      stroke.every(point=>Array.isArray(point) && point.length===2 && point.every(Number.isFinite))));
}
async function accountResumeResponse(request,env,url) {
  const owner=request.headers.get('oai-authenticated-user-id');
  if (!owner) return json({error:'请登录 ChatGPT 后使用账号续答。'},401);
  const account=await resumeAccountTag(owner);
  const tag=request.headers.get('X-Suxue-Account');
  if (tag && tag!==account) return json({error:'登录账号已更换。请在本机关闭原账号续答。'},403);
  const key=url.searchParams.get('field');
  try {
    const db=studyDb(env);
    if (request.method==='GET' && key===null) {
      const {results}=await db.prepare('SELECT field, digest FROM study_resume_fields WHERE owner_id=? ORDER BY field').bind(owner).all();
      return json({account,fields:Object.fromEntries(results.map(row=>[row.field,row.digest]))});
    }
    if (!validResumeField(key)) return json({error:'续答项目无效。'},400);
    if (request.method==='GET') {
      const {results}=await db.prepare('SELECT digest,payload FROM study_resume_fields WHERE owner_id=? AND field=?').bind(owner,key).all();
      if (!results.length) return json({error:'这项进度已不存在。'},404);
      return json({account,digest:results[0].digest,value:JSON.parse(results[0].payload)});
    }
    if (request.method!=='POST') return json({error:'不支持的请求。'},405);
    if (request.headers.get('Origin')!==url.origin || tag!==account) return json({error:'请从已开启续答的本机页面同步。'},403);
    const body=await boundedJson(request,1400000);
    if (!body || typeof body!=='object' || Array.isArray(body)) return json({error:'续答数据格式错误。'},400);
    const {base,value}=body;
    if (!(base===null || resumeDigestPattern.test(base)) || !validResumeValue(key,value)) return json({error:'续答数据格式错误。'},400);
    const payload=JSON.stringify(value);
    const digest=await resumeDigest(payload);
    const write=base===null
      ? db.prepare('INSERT INTO study_resume_fields(owner_id,field,digest,payload) VALUES(?,?,?,?) ON CONFLICT(owner_id,field) DO NOTHING').bind(owner,key,digest,payload)
      : db.prepare('UPDATE study_resume_fields SET digest=?,payload=? WHERE owner_id=? AND field=? AND digest=?').bind(digest,payload,owner,key,base);
    const result=await write.run();
    if (!result.meta.changes) return json({error:'另一台设备刚刚更新了这项进度，请重新同步。'},409);
    return json({account,digest});
  } catch (error) {
    if (error instanceof StudyError || error instanceof SyntaxError) return json({error:error.message},400);
    console.error('Account resume storage failed: '+error.name);
    return json({error:'账号续答服务暂时不可用，本机进度已保留。'},503);
  }
}
