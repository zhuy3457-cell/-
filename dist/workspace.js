// A copy is assembled on this device. Private data never enters the public app build.
const workspaceCopy=(()=>{
  const format='suxue-workspace', marker='<script id="suxue-snapshot" type="application/json">', end='</'+'script>';
  const repo='https://github.com/zhuy3457-cell/-';
  const offline=()=>!!document.documentElement?.hasAttribute?.('data-offline') || location.protocol==='file:';
  const digest=async value=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),x=>x.toString(16).padStart(2,'0')).join('');
  const embedded=()=>document.getElementById?.('suxue-snapshot')?.textContent;
  const allProgress=data=>[...(data.practiceProgress||[]),...(data.labProgress||[])];
  let busy=false, status='', candidate=null, receipt='', download=null, restored=false, homeworkDone=false;

  function cloudBackup(attempts,favorites,entries) {
    const backup={format:backupSchema,version:1,attempts,favorites,practiceProgress:[],labProgress:[],finishedPracticeRefs:[]};
    const book={review:{},mastered:{}};
    let ink=false, active=null;
    for(const [field,value] of entries) {
      const word=field.slice(2);
      if(field==='cursor') active=value;
      else if(field.startsWith('f:') && value===true) backup.finishedPracticeRefs.push(word);
      else if(field.startsWith('s:')) {
        const practice=practiceSnapshot(value);
        if(!practice || practiceSlot(practice)!==word) throw Error('云端练习无法核对，请先在原站同步。');
        if(endOfSession(practice)) backup.finishedPracticeRefs.push(practice.runRef);
        else (word.startsWith('lab/')?backup.labProgress:backup.practiceProgress).push(practice);
      } else {
        ink=true;
        if(field==='group') book.group=value;
        else if(field==='lesson') book.recentLesson=value;
        else if(field==='legacy') book.legacyReview=value;
        else if(field.startsWith('i:') && pinyinBackupWord(word)) book[word]=value;
        else if(field.startsWith('r:') && pinyinBackupWord(word)) {
          if(value===true) book.mastered[word]=true;
          else book.review[word]=value;
        } else throw Error('存在暂时无法读取的续练项目，请更新软件再试。');
      }
    }
    if(ink) backup.pinyinWriting=book;
    if(active) backup.practiceCursor={active,paused:null};
    return backup;
  }

  async function request(path,account='',post) {
    const response=await fetch('/api/'+path,{cache:'no-store',credentials:'same-origin',redirect:'error',
      headers:{...(account?{'X-Suxue-Account':account}:{}),...(post?{'Content-Type':'application/json'}:{})},
      ...(post?{method:'POST',body:JSON.stringify(post)}:{})});
    if(response.status===401 || response.status===403) throw Error('请在当前工作区登录后重试。');
    if(response.status===409) throw Error('云端已有不同的同编号作业，已保留原记录。请保留随身版。');
    if(!response.ok || response.redirected) throw Error('未能核对云端数据，请稍后重试。');
    return response.json();
  }
  async function pages(path,account) {
    let after=0;
    const records=[];
    do {
      const page=await request(path+(after?'?after='+after:''),account);
      if(!Array.isArray(page.attempts) || !(page.next===null || Number.isSafeInteger(page.next) && page.next>after)) throw Error('云端分页不完整，请重试。');
      records.push(...page.attempts);
      after=page.next;
    } while(after!==null);
    return records;
  }
  async function readCloud() {
    const {account,fields}=await request('account-resume');
    if(!/^[a-f0-9]{64}$/.test(account) || !fields || !accountResume.matches(account)) throw Error('当前登录与本机续答账号不一致，请确认登录状态。');
    const entries=Object.entries(fields);
    const [attempts,{favorites},homework]=await Promise.all([
      pages('study-sync',account),request('study-favorites',account),pages('study-homework',account)
    ]);
    for(let i=0;i<entries.length;i+=6) {
      await Promise.all(entries.slice(i,i+6).map(async ([key,tag],j)=>{
        const row=await request('account-resume?field='+encodeURIComponent(key),account);
        if(row.digest!==tag || row.account!==account || await digest(JSON.stringify(row.value))!==tag) throw Error('练习刚刚有更新，请重新打包。');
        entries[i+j]=[key,row.value];
      }));
    }
    const verify=await request('account-resume',account);
    if(verify.account!==account || JSON.stringify(verify.fields)!==JSON.stringify(fields)) throw Error('云端练习已变化，请重新打包。');
    return {cloud:cloudBackup(attempts,favorites,entries),homework};
  }
  function check(pack) {
    if(!pack || !pack.local || !Array.isArray(pack.homework) || !pack.homework.every(x=>x &&
       /^homework-[0-9a-f]{40}$/.test(x.id) && typeof x.ref==='string' && typeof x.prompt==='string' &&
       typeof x.ok==='boolean' && typeof x.date==='string')) throw Error('请使用完整的苏学随身版或学习存档。');
    mergeBackup(pack.local,true);
    if(pack.cloud) mergeBackup(pack.cloud,true);
    return pack;
  }
  async function seal(pack) {
    const payload=JSON.stringify(check(pack));
    return JSON.stringify({format,version:1,payload,sha256:await digest(payload)}).replaceAll('<','\\u003c');
  }
  function insert(html,encoded) {
    const pos=html.indexOf(marker+end);
    if(pos<0 || html.lastIndexOf(marker+end)!==pos || !html.includes('<html data-offline')) throw Error('离线程序版本不匹配，请刷新后再试。');
    const start=pos+marker.length;
    return html.slice(0,start)+encoded+html.slice(start);
  }
  async function parse(text) {
    const source=text.trim();
    let record;
    if(source.startsWith('<')) {
      // The selected file is data only. Never add its HTML or scripts to this page.
      const start=source.indexOf(marker);
      const finish=source.indexOf(end,start+marker.length);
      if(start<0 || finish<=start+marker.length) throw Error('这个文件没有个人存档。请选择带进度的随身版。');
      record=JSON.parse(source.slice(start+marker.length,finish));
    } else record=JSON.parse(source);
    if(record?.format===backupSchema) return check({local:record,homework:[],legacy:true});
    if(record?.format!==format || record.version!==1 || typeof record.payload!=='string' ||
       await digest(record.payload)!==record.sha256) throw Error('文件校验失败，请重新选择原始随身版或存档。');
    return check(JSON.parse(record.payload));
  }
  function summary(pack) {
    const source=[pack.local,pack.cloud].filter(Boolean);
    const count=new Set(source.flatMap(x=>x.attempts.map(a=>a.ref))).size;
    const n=new Set(source.flatMap(x=>allProgress(x).map(a=>a.runRef||a.key))).size;
    return count+' 条题库作答 · '+n+' 组续练 · '+pack.homework.length+' 条聊天作业';
  }
  function apply(pack) {
    check(pack);
    const results=[mergeBackup(pack.local)];
    if(pack.cloud) results.push(mergeBackup(pack.cloud));
    if(pack.homework.length) {
      // Preserve restored work across reloads. Only explicit workspace exports include it.
      const previous=state.workspaceHomework;
      const byRef=new Map((previous||[]).map(x=>[x.ref,x]));
      for(const row of pack.homework) if(!byRef.has(row.ref)) byRef.set(row.ref,row);
      state.workspaceHomework=[...byRef.values()];
      save();
      if(storageFailed) {
        if(previous) state.workspaceHomework=previous;
        else delete state.workspaceHomework;
        throw Error('本机空间不足，聊天作业未全部保存。请保留随身版，腾出空间再导入。');
      }
    }
    return results.join('\n');
  }
  async function restoreHomework(rows,expected='') {
    const {account}=await request('account-resume',expected);
    if(expected && account!==expected) throw Error('登录已更换，请重新确认工作区。');
    if(!/^[a-f0-9]{64}$/.test(account) || !accountResume.matches(account)) throw Error('请检查当前登录和续答设置。');
    let added=0;
    for(let i=0;i<rows.length;i+=20) {
      const part=rows.slice(i,i+20);
      const reply=await request('study-homework',account,{attempts:part});
      if(reply.added+reply.duplicates!==part.length) throw Error('作业未完全恢复，请用原文件重试。');
      added+=reply.added;
    }
    return '已核对 '+rows.length+' 条聊天作业，其中新增 '+added+' 条。';
  }
  const button=(action,label,style='secondary')=>'<button type="button" class="btn '+style+'" data-transfer="'+action+'"'+(busy?' disabled':'')+'>'+label+'</button>';
  let connection='正在查看这台 Mac 的备份状态…',lastCheck=0;
  async function checkMac(force=false) {
    if(offline() || location.hash!=='#transfer' || typeof fetch!=='function' || !document.getElementById?.('macReceipt')) return;
    if(!force && Date.now()-lastCheck<8000) return;
    lastCheck=Date.now();
    try {
      const response=await fetch('/api/backup-status',{cache:'no-store',credentials:'same-origin'});
      if(response.status===403) connection='当前工作区未连接 Mac。恢复旧进度后，请重新配对。';
      else {
        if(!response.ok) throw Error();
        const data=await response.json();
        const stamp=data.saved?new Date(data.saved).toLocaleString('zh-CN'):'';
        connection=!stamp?'等待这台 Mac 首次保存。':
          (Date.now()-data.checked>180000?'Mac 暂未连接':data.current?'已同步的记录已备份到 Mac':'有新进度等待 Mac 保存')+' · 上次保存于 '+stamp;
      }
    } catch { connection='暂时查不到备份状态，请检查网络或登录。'; }
    const node=document.getElementById('macReceipt');
    if(node) node.textContent=connection;
  }
  function panel(){
    const portable=offline();
    const current=canResumePractice(state.session)?state.session:null;
    const selected=candidate && !restored;
    const reply=candidate?'<section class="move-review"><h2>'+(candidate.previous?'上次恢复的聊天作业':restored?'进度已合并':'核对要恢复的进度')+'</h2>'+
      (candidate.previous?'<p>本机保存了 '+candidate.homework.length+' 条聊天作业。</p>':'<p>'+esc(summary(candidate))+'</p><small>'+esc(candidate.createdAt?new Date(candidate.createdAt).toLocaleString('zh-CN'):'旧版学习记录')+
      (candidate.legacy?' · 旧版备份没有完整性校验':candidate.cloud?' · 含原工作区云端快照':' · 本机存档')+'</small>')+
      (selected?'<p>将与这台设备的记录合并。相同作答只计一次，进度冲突时保留本机版本。'+
        (accountResume.enabled()?'本机已开启账号续答，合并后会按当前设置同步。':'仅恢复到本机时，不会开启账号续答。')+(!portable?'选择「恢复并同步」会开启账号续答，并将题库作答、收藏、续练、拼音笔迹和聊天作业同步到当前登录的工作区。':'')+'</p>'+
        '<div class="move-actions">'+button('apply','确认恢复到本机',portable?'primary':'secondary')+(!portable?button('move','恢复并同步到本工作区','primary'):'')+button('cancel','取消')+'</div>':
        '<div class="move-actions"><a class="btn primary" href="'+(current?'#quiz':'#home')+'">'+
          (current?'接着做第 '+(current.index+1)+' 题':'回到学习首页')+'</a><a class="btn secondary" href="#stats">查看学习记录</a></div>'+
        '<details><summary>查看合并明细</summary><p class="move-text">'+esc(receipt)+'</p></details>'+
        (!portable && !homeworkDone?'<p>新工作区可开启「账号续答」。如需恢复聊天作业，请使用下方按钮。</p><div class="move-actions"><a class="btn secondary" href="#stats/sync">同步与备份</a>'+
        (candidate.homework.length && !homeworkDone?button('homework','将 '+candidate.homework.length+' 条聊天作业写入本工作区'):'')+'</div>':''))+
        (candidate.homework.length?'<details><summary>查看随身版里的聊天作业</summary>'+candidate.homework.map(row=>'<article><small>'+esc(row.date)+' · '+(row.ok?'答对':'待复习')+'</small><p>'+esc(row.prompt)+'</p>'+
        (row.reference?'<p>参考答案　'+esc([row.reference].flat().join('、'))+'</p>':'')+(row.explanation?'<p>'+esc(row.explanation)+'</p>':'')+'</article>').join('')+'</details>':'')+'</section>':'';
    return '<div class="move-page"><a class="crumb" href="#stats">学习记录</a>'+
      '<header class="move-header"><div><h1>换工作区，接着学</h1><p>保留同一套题库和学习记录。原站还能打开时，直接在原站继续就好。</p></div>'+
      '<span aria-hidden="true">'+diaryCat+'</span></header>'+
      '<div role="status" class="move-status" '+(status?'':'hidden')+'>'+esc(status)+(download?'<a class="btn secondary" download="'+esc(download.name)+'" href="'+esc(download.url)+'">重新下载</a>':'')+'</div>'+
      reply+(!portable?'<section class="move-review"><h2>'+icon('monitor')+'Mac 自动备份</h2>'+
        '<strong id="macReceipt" role="status">'+esc(connection)+'</strong>'+
        '<p>'+(accountResume.enabled()?'本机已开启账号续答。':'本机未开启账号续答。请先开启，让练习传到原站。')+
        '配对的 Mac 唤醒并联网时，约每 10 秒检查一次已同步记录。仅在浏览器保存的草稿不会自动带走。</p>'+
        '<small>换区后，选取 Mac 个人文件夹中「苏学练习室 / 自动备份 / 最新进度.json」，再点「恢复并同步到本工作区」。</small>'+
        '<div class="move-actions"><a class="btn secondary" href="#stats/sync">'+(accountResume.enabled()?'查看账号续答':'设置账号续答')+'</a>'+button('check','刷新备份状态')+'</div></section>':'')+'<div class="move-steps"><section><h2>'+icon('download')+(portable?'保存新进度':'带走这间练习室')+'</h2>'+
      '<p>本机已有 '+state.attempts.length+' 条作答、'+retainedFavoriteIds().length+' 道收藏。'+(portable?'练习后请导出最新存档。原文件中的进度不会自动更新。':'打包当前程序、题库、讲解视频和本机进度，同时读取本工作区的云端记录。')+'</p>'+
      '<div class="move-actions">'+(portable?button('local','保存最新进度','primary'):button('full','下载带进度的随身版','primary')+button('data','只下载进度'))+'</div>'+
      '<small>含简答草稿和拼音笔迹。文件未加密，请私下保存，不要上传到公开仓库。</small></section>'+
      '<section><h2>'+icon('book')+'在这里恢复</h2><p>选择原来的随身版 HTML 或进度 JSON。核对数量后再合并，不会运行所选文件中的程序。</p>'+
      '<input type="file" id="moveInput" hidden accept=".html,.json,text/html,application/json" aria-label="选择随身版或进度文件">'+
      '<div class="move-actions">'+button('choose','选择文件恢复')+(embedded()?button('inside','读取随身版自带进度'):'')+'</div>'+
      '<small>旧版「导出备份」生成的 JSON 也可以用。</small></section></div>'+
      '<details class="move-guide"><summary>找不到原工作区了，怎么办？</summary>'+
      '<p>在电脑上双击之前下载的随身版，用浏览器打开，选择「确认恢复到本机」。可以直接离线练习。若已打开首页，进入「学习记录」中的「换工作区」读取自带进度。</p>'+
      '<p>需要云端同步和聊天助手时，在新工作区让 Codex 按 GitHub 仓库首页的说明重建私有站，再在这里导入。原网址、访问权限与账号登录不会打包。</p>'+
      '<p>临时草稿纸、未保存的笔画及自选听力文件不随进度迁移。换工作区前请重新下载最新文件。</p>'+
      '<div class="move-actions"><a class="btn secondary" target="_blank" rel="noopener noreferrer" href="'+repo+'">在 GitHub 找回软件</a>'+
      (!portable?button('local','仅导出本机记录'):'')+'</div></details></div>';
  }

  const refresh=()=>{ if(location.hash==='#transfer') render(); };
  function forgetDownload(){
    if(download) URL.revokeObjectURL(download.url);
    download=null;
  }
  async function build(kind) {
    const full=kind==='full';
    const result=kind==='local'?{}:await readCloud();
    const local=backupPayload(true);
    const homework=new Map((state.workspaceHomework||[]).map(x=>[x.ref,x]));
    for(const row of result.homework||[]) homework.set(row.ref,row);
    const pack={createdAt:new Date().toISOString(),local,cloud:result.cloud,homework:[...homework.values()]};
    const encoded=await seal(pack);
    let content=encoded;
    if(full) {
      const response=await fetch('/api/offline-edition',{cache:'no-store',credentials:'same-origin',redirect:'error'});
      if(!response.ok) throw Error('暂时无法下载程序，试试先保存进度。');
      content=insert(await response.text(),encoded);
    }
    const name='苏学练习室-'+(full?'私人随身版':'学习存档')+'-'+dateKey()+'-'+String(Date.now()).slice(-6)+(full?'.html':'.json');
    const blob=new Blob([content],{type:full?'text/html;charset=utf-8':'application/json'});
    const link=document.createElement('a');
    download={name,url:URL.createObjectURL(blob)};
    link.href=download.url;
    link.download=name;
    link.click();
    status='已请求下载，请在下载列表中确认。'+summary(pack)+(kind==='local'?'。未读取云端。':'。');
  }
  async function run(action,file) {
    if(busy) return;
    if(action==='check') return checkMac(true);
    if(action==='choose') return document.getElementById('moveInput').click();
    if(action==='cancel') { candidate=null; restored=false; status=''; refresh(); return; }
    busy=true;
    forgetDownload();
    status=action==='full'||action==='data'?'正在核对本机和云端进度，请稍候…':'正在核对，请稍候…';
    refresh();
    try {
      if(['full','local','data'].includes(action)) await build(action);
      else if(action==='file'||action==='inside') {
        if(file?.size>80*1024*1024) throw Error('文件过大，请选择原始存档。');
        const pack=await parse(file?await file.text():embedded());
        candidate=pack; receipt=''; restored=false; homeworkDone=false;
        status=pack.legacy?'已读取旧版学习记录。':'文件校验通过，请核对内容。';
      } else if(action==='move' && candidate && !offline()) {
        check(candidate);
        const {account}=await request('account-resume');
        if(!/^[a-f0-9]{64}$/.test(account) || !accountResume.matches(account)) throw Error('请先确认当前登录的工作区。');
        receipt=apply(candidate);
        if(/无法|重试/.test(receipt)) throw Error('部分内容未写入本机，请保留原存档，检查浏览器空间后重试。');
        let done=await accountResume.sync(true,null,true,account);
        for(let i=0;i<3 && done==='pending';i++) done=await accountResume.sync(false,null,false,account);
        if(done!==true) throw Error('本机已合并，云端同步尚未完成。请在「账号续答」核对冲突和网络后重试。');
        const note=candidate.homework.length?await restoreHomework(candidate.homework,account):'';
        homeworkDone=true;
        restored=true;
        status='已同步到本工作区。'+note+' 新站如需继续自动备份，请确认下方 Mac 连接状态。';
      } else if(action==='apply' && candidate) {
        receipt=apply(candidate); restored=true;
        status=/无法|重试/.test(receipt)?'有部分内容没有写入，请查看合并明细并保留文件。':'本机现在有 '+state.attempts.length+' 条题库作答、'+retainedFavoriteIds().length+' 道收藏。';
      } else if(action==='homework' && candidate && restored && !offline()) {
        status=await restoreHomework(candidate.homework); homeworkDone=true;
      }
    } catch(error) {
      if(['file','inside'].includes(action)) { candidate=null; restored=false; }
      status=error instanceof SyntaxError?'无法读取文件，请检查是否为完整的苏学存档。':
        error instanceof TypeError?'未能完成，请检查网络、文件和浏览器存储。原文件仍可使用。':error.message;
    } finally { busy=false; refresh(); }
  }
  function init() {
    if(!offline()) window.setInterval?.(()=>{if(!document.hidden) checkMac();},12000);
    if(state.workspaceHomework?.length) {
      candidate={local:{attempts:state.attempts},homework:state.workspaceHomework,previous:true};
      restored=true; receipt='本机已保留上次导入的聊天作业。';
    }
    if(!candidate && offline() && embedded() && !location.hash && !state.attempts.length && !state.session && !state.favorites.length) {
      history.replaceState(null,'','#transfer');
      run('inside');
    }
  }
  return {panel,run,init,checkMac,readCloud,cloudBackup,seal,parse,insert,apply,restoreHomework};
})();
