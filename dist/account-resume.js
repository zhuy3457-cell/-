// Only learning fields enter the account. This device's consent and merge baseline stay local.
const accountResume = (() => {
  const settingKey='suxue-account-resume-v1';
  const endpoint='/api/account-resume';
  let config={enabled:false,account:'',known:{}};
  let pending=false, busy=false, applying=false, timer, epoch=0;
  let notice='', login=false, conflicts=[], historyStamp='';
  try {
    const saved=JSON.parse(localStorage.getItem(settingKey));
    if (saved && typeof saved.enabled==='boolean' && /^[a-f0-9]{64}$/.test(saved.account) &&
        saved.known && typeof saved.known==='object' && !Array.isArray(saved.known)) config=saved;
  } catch {}
  const available=()=>!document.documentElement?.hasAttribute('data-offline') &&
    (location.protocol==='https:' || (location.protocol==='http:' && ['127.0.0.1','localhost'].includes(location.hostname)));
  function persist() { localStorage.setItem(settingKey,JSON.stringify(config)); }
  function schedule(delay=750) {
    if (!available() || !config.enabled || applying) return;
    if (busy) { pending=true; return; }
    clearTimeout(timer);
    timer=setTimeout(()=>sync(),delay);
  }
  function entries() {
    rememberPractice();
    const map=new Map();
    for (const [slot,s] of Object.entries(state.practiceArchive)) {
      const snapshot=practiceSnapshot(s);
      if (snapshot && snapshot.runRef && availablePractice(snapshot) &&
          (endOfSession(snapshot) || !state.finishedPracticeRefs[snapshot.runRef])) map.set('s:'+slot,snapshot);
    }
    for (const ref of Object.keys(state.finishedPracticeRefs)) if (practiceRef(ref)) map.set('f:'+ref,true);
    if (canResumePractice(state.session)) map.set('cursor',state.session.runRef);
    const book=readPinyinWritingSnapshot();
    if (book) {
      const normal=normalizePinyinBook(book);
      if (normal.group!==undefined) map.set('group',normal.group);
      if (normal.recentLesson) map.set('lesson',normal.recentLesson);
      if (normal.legacyReview) map.set('legacy',true);
      for (const [word,ink] of Object.entries(normal)) if (pinyinBackupWord(word)) map.set('i:'+word,ink);
      for (const [word,ink] of Object.entries(normal.review)) map.set('r:'+word,ink);
      for (const word of Object.keys(normal.mastered)) map.set('r:'+word,true);
    }
    return map;
  }
  async function hash(text) {
    const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
    return Array.from(new Uint8Array(bytes),byte=>byte.toString(16).padStart(2,'0')).join('');
  }
  async function request(key,write,account=config.account) {
    const response=await fetch(endpoint+(key?'?field='+encodeURIComponent(key):''),{
      method:write?'POST':'GET',cache:'no-store',credentials:'same-origin',
      headers:{...(account?{'X-Suxue-Account':account}:{}),...(write?{'Content-Type':'application/json'}:{})},
      ...(write?{body:JSON.stringify(write)}:{})
    });
    if (response.status===401 || response.redirected) {
      login=true;
      throw new Error('请先登录同一 ChatGPT 账号，再同步。');
    }
    if (response.status===409) { pending=true; throw new Error('另一台设备刚更新了进度，正在重新核对。'); }
    const data=await response.json();
    if (!response.ok) throw new Error(data.error || '暂时无法连接账号续答。');
    if (account && data.account!==account) throw new Error('登录账号已更换。请在独立浏览器中使用另一个账号。');
    return data;
  }
  function apply(key,value,hasCursor=false) {
    if (key.startsWith('s:')) {
      const s=practiceSnapshot(value), slot=key.slice(2);
      if (!s || !practiceRef(s.runRef) || !availablePractice(s) || practiceSlot(s)!==slot) throw new Error('这份云进度与当前题库不匹配。');
      if (!endOfSession(s) && state.finishedPracticeRefs[s.runRef]) return;
      const previous=state.practiceArchive[slot];
      state.practiceArchive[slot]=s;
      for (const pointer of ['session','pausedPractice','beforePaperItem']) {
        if (previous && state[pointer]?.runRef===previous.runRef) state[pointer]=s;
      }
      if (!hasCursor && !canResumePractice(state.session) && canResumePractice(s) && !s.key.startsWith('paper-item/')) state.session=s;
    } else if (key.startsWith('f:')) {
      if (!practiceRef(key.slice(2)) || value!==true) throw new Error('完成标记无效。');
      mergePracticeProgress([],[key.slice(2)]);
    } else if (key==='cursor') {
      const current=Object.values(state.practiceArchive).find(s=>s.runRef===value && canResumePractice(s));
      if (current) {
        delete state.beforePaperItem;
        state.session=current;
      }
    } else {
      const book=normalizePinyinBook(readPinyinWritingSnapshot());
      const word=key.slice(2);
      if (key==='group') book.group=value;
      else if (key==='lesson') book.recentLesson=value;
      else if (key==='legacy' && value===true) book.legacyReview=true;
      else if (key.startsWith('i:') && pinyinBackupWord(word)) book[word]=value;
      else if (key.startsWith('r:') && pinyinBackupWord(word)) {
        if (value===true) { delete book.review[word]; book.mastered[word]=true; }
        else { delete book.mastered[word]; book.review[word]=value; }
      } else throw new Error('云端续答项目无效。');
      if (!validPinyinWritingSnapshot(book)) throw new Error('拼音记录暂时无法读取，本机笔迹已保留。');
      localStorage.setItem(pinyinWritingStorage,JSON.stringify(book));
      document.querySelector('pinyin-writing')?.acceptAccountBook?.(book);
      return;
    }
    save();
    if (storageFailed) throw new Error('本机存储空间不足，请保留备份后重试。');
  }
  function label(key,example) {
    if (key.startsWith('s:')) return example?.label || '练习进度';
    if (key.startsWith('i:')) return '“'+key.slice(2)+'”的普通笔迹';
    if (key.startsWith('r:')) return '“'+key.slice(2)+'”的复练状态和笔迹';
    return ({cursor:'最近练习',group:'拼音练习分组',lesson:'最近拼音课次'})[key] || '学习进度';
  }
  function panel() {
    if (!available()) return '';
    const hint=config.enabled
      ? '换设备前可点「立即同步」。看到「已同步到当前账号」后，在另一台设备用同一账号继续。'
      : '先在有学习进度的设备开启，再到另一台设备用同一账号开启。试卷进度、答题记录、收藏和拼音笔迹会随账号保存。';
    const rows=conflicts.map((item,i)=>'<li>'+esc(item.label)+' <button class="btn secondary" data-resume-choice="local" data-row="'+i+'">保留本机</button> <button class="btn secondary" data-resume-choice="remote" data-row="'+i+'">采用云端</button></li>').join('');
    return '<section class="backup-panel" id="accountResumePanel"><div class="resume-intro"><div class="resume-title"><h2>账号续答</h2><span class="resume-state '+(config.enabled?'enabled':'')+'">'+(config.enabled?'本机已开启':'本机未开启')+'</span></div><p>'+hint+'</p></div><div class="saved-actions">'+
      (login?'<a class="btn secondary" href="/signin-with-chatgpt?return_to=%2F%23stats" target="_top">用 ChatGPT 账号登录</a>':'')+
      (config.enabled?'<button class="btn primary" data-resume-action="sync"'+(busy?' disabled':'')+'>立即同步</button>':'')+
      '<button class="btn '+(config.enabled?'secondary':'primary')+'" data-resume-action="'+(config.enabled?'off':'on')+'">'+(config.enabled?'关闭本机账号续答':'开启账号续答')+'</button></div>'+
      '<p class="backup-status" role="status">'+esc(notice || '')+'</p>'+
      (rows?'<div><p>以下内容在两台设备上都有修改，请逐项选择要继续使用的版本。</p><ul>'+rows+'</ul></div>':'')+'</section>';
  }
  function refresh(changed=false) {
    const current=document.getElementById('accountResumePanel');
    const drawer=document.getElementById('studyTools');
    if (drawer && (conflicts.length || login)) drawer.open=true;
    if (current && current.outerHTML!==panel()) current.outerHTML=panel();
    else if (changed) render();
  }
  function activeEdit() {
    return document.activeElement?.matches?.('textarea,input:not([type="checkbox"]),[contenteditable="true"]') ||
      !!document.querySelector('pinyin-writing')?.hasPointerDown;
  }
  async function sync(enable=false,choice=null,manual=false,expected='') {
    if (!available() || (!config.enabled && !enable)) return;
    if (busy) { pending=true; return; }
    clearTimeout(timer);
    busy=true; pending=false; login=false;
    const started=epoch;
    const live=()=>epoch===started && config.enabled;
    let changed=false;
    notice='正在核对云端进度…'; refresh();
    try {
      const remote=await request('',null,expected||config.account);
      if (epoch!==started) return;
      if (!/^[a-f0-9]{64}$/.test(remote.account)) throw new Error('无法确认当前登录账号。');
      if (enable && !config.enabled) {
        const initial={...config};
        config={enabled:true,account:remote.account,known:config.known};
        try { persist(); } catch (e) { config=initial; throw e; }
      }
      const local=entries(), remoteFields=remote.fields;
      const keys=[...new Set([...local.keys(),...Object.keys(remoteFields)])];
      // Apply the selected exercise after restoring the sessions that it can point to.
      keys.sort((a,b)=>Number(a==='cursor')-Number(b==='cursor'));
      const nextConflicts=[];
      let deferred=false;
      for (const key of keys) {
        if (!live()) return;
        const data=local.get(key), text=JSON.stringify(data);
        const localTag=text===undefined?null:await hash(text);
        const remoteTag=remoteFields[key] || null, base=config.known[key] || null;
        if (localTag===remoteTag) { config.known[key]=remoteTag; continue; }
        const action=choice?.key===key && choice.local===localTag && choice.remote===remoteTag ? choice.direction : '';
        const legacyPending=key.startsWith('r:') && data===undefined && local.has('legacy') && !base;
        let upload=action==='local' || (!!localTag && remoteTag===base);
        let download=action==='remote' || (!legacyPending && (!localTag || localTag===base) && !!remoteTag);
        if (!upload && !download && ['cursor','group','lesson'].includes(key)) download=!!remoteTag;
        if (!upload && !download && key.startsWith('r:') && data===true && !base) upload=true;
        if (!upload && !download && key.startsWith('r:') && !base && remoteTag===await hash('true')) download=true;
        if (!upload && !download) {
          nextConflicts.push({key,local:localTag,remote:remoteTag,label:label(key,data)});
          continue;
        }
        if (!live()) return;
        if (upload) {
          // A legacy empty review list means this device may already have removed the word.
          const value=legacyPending && data===undefined?true:data;
          if (value===undefined) continue;
          const reply=await request(key,{base:remoteTag,value});
          if (!live()) return;
          config.known[key]=reply.digest;
          if (legacyPending && JSON.stringify(entries().get(key))===text) {
            applying=true; try { apply(key,true); } finally { applying=false; }
            changed=true;
          }
        } else {
          if (activeEdit()) { deferred=true; continue; }
          const row=await request(key,null);
          if (!live()) return;
          if (row.digest!==remoteTag || JSON.stringify(entries().get(key))!==text || activeEdit()) {
            pending=true; continue;
          }
          applying=true;
          const writtenStudy=key==='cursor' || key.startsWith('s:') || key.startsWith('f:');
          const previous=writtenStudy ? JSON.stringify(state) : null;
          try { apply(key,row.value,!!remoteFields.cursor); }
          catch (error) { if (previous) state=JSON.parse(previous); throw error; }
          finally { applying=false; }
          config.known[key]=row.digest;
          changed=true;
        }
      }
      if (!live()) return;
      conflicts=nextConflicts;
      persist();
      const stamp=state.attempts.length+'/'+JSON.stringify(state.favorites)+'/'+JSON.stringify(state.favoriteChanges);
      if (manual || enable || stamp!==historyStamp || !historyStamp) {
        if (!(await syncStudyRecords(config.account))) throw new Error(syncNotice || '答题记录尚未同步。');
        if (!live()) return;
        historyStamp=stamp;
      }
      notice=deferred?'编辑结束后会接收其他设备的进度。':conflicts.length?'有 '+conflicts.length+' 项进度需要选择。':pending?'正在核对最新改动…':'已同步到当前账号。';
      return !deferred && !conflicts.length && (pending?'pending':true);
    } catch (e) {
      if (epoch===started) notice=e instanceof TypeError?'网络暂时不可用，本机进度已保留。':e.message;
    } finally {
      busy=false;
      if (epoch===started) {
        if (changed && !activeEdit() && !document.querySelector('pinyin-writing')?.acceptAccountBook) render();
        refresh();
      }
      if (pending && config.enabled) schedule();
    }
  }
  function off() {
    ++epoch; clearTimeout(timer); config.enabled=false; historyStamp=''; conflicts=[]; login=false;
    try { persist(); notice='本机已关闭账号续答。'; }
    catch { notice='本次已暂停，浏览器未能保存开关设置。'; }
    refresh();
  }
  function init() {
    if (!available()) return;
    const wake=()=>{historyStamp='';schedule(150);};
    window.addEventListener('focus',wake);
    window.addEventListener('online',wake);
    window.addEventListener('pageshow',wake);
    window.setInterval?.(()=>{ if (config.enabled && !document.hidden && !busy && !activeEdit()) schedule(150); },60000);
    document.addEventListener?.('focusout',()=>schedule());
    document.addEventListener?.('visibilitychange',()=>{if (!document.hidden) wake(); else schedule(0);});
    schedule(150);
  }
  function choose(index,direction) {
    const item=conflicts[index];
    if (item && ['local','remote'].includes(direction)) return sync(false,{...item,direction});
  }
  const allowed=account=>config.enabled && config.account===account;
  return {init,schedule,sync,off,choose,panel,allowed,enabled:()=>config.enabled,matches:account=>!config.enabled || config.account===account};
})();
