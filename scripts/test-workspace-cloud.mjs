import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {test} from 'node:test';
import {pathToFileURL} from 'node:url';
import vm from 'node:vm';

const output=process.env.SUXUE_BUILD_DIR;
assert.ok(output,'Build the Worker and set SUXUE_BUILD_DIR to its output directory.');
const {default:worker}=await import(pathToFileURL(join(output,'dist/server/index.js')).href);

// The only transport here is a direct call to the built Worker. A workspace has
// its own in-memory D1 stand-in, a synthetic origin and a simulated login.
function workspace(t,name) {
  const db=new DatabaseSync(':memory:');
  t.after(()=>db.close());
  const dir=join(output,'drizzle');
  for(const file of readdirSync(dir).filter(x=>x.endsWith('.sql')).sort()) db.exec(readFileSync(join(dir,file),'utf8'));
  const env={DB:{
    prepare(sql) {
      const stmt=db.prepare(sql);
      const bind=(...params)=>({
        all:()=>({results:stmt.all(...params)}),
        run:()=>({meta:{changes:stmt.run(...params).changes}})
      });
      return {...bind(),bind};
    },
    batch(statements) {
      db.exec('BEGIN');
      try {
        const results=statements.map(s=>s.run());
        db.exec('COMMIT');
        return results;
      } catch(error) { db.exec('ROLLBACK'); throw error; }
    }
  }};
  const origin='https://'+name+'.example.test';
  const session={owner:'synthetic-'+name,requests:[]};
  async function fetch(path,options={}) {
    const url=new URL(path,origin);
    assert.equal(url.origin,origin);
    const headers=new Headers(options.headers);
    headers.set('oai-authenticated-user-id',session.owner);
    if(options.method==='POST') headers.set('Origin',origin);
    session.requests.push([options.method||'GET',path]);
    return worker.fetch(new Request(url,{...options,headers}),env);
  }
  async function chat(tool,args) {
    const response=await fetch('/mcp',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:tool,arguments:args}})});
    const {result}=await response.json();
    assert.ok(result && !result.isError,result?.content?.[0]?.text);
    return result.structuredContent;
  }
  return {fetch,chat,session,env,origin};
}

// Use the same JS sent by the Worker, with separate storage for each browser.
const load=async path=>(await worker.fetch(new Request('https://assets.example.test/'+path),{})).text();
const html=await load('');
const scripts=await Promise.all([...html.matchAll(/<script defer src="([^"]+)"><\/script>/g)]
  .map(async ([,file])=>new vm.Script(await load(file),{filename:file})));
function browser(fetch) {
  const saved=new Map(),handlers=new Map(),downloads=[];
  const input={innerHTML:'',addEventListener(){},focus(){},scrollIntoView(){}};
  const app={...input,querySelectorAll:()=>[],querySelector:()=>null,
    addEventListener:(key,fn)=>handlers.set(key,fn)};
  const context=vm.createContext({
    fetch,crypto:webcrypto,Blob,URLSearchParams,TextEncoder,setTimeout:()=>1,clearTimeout(){},
    URL:{createObjectURL(blob){downloads.push(blob);return 'blob:synthetic';},revokeObjectURL(){}},
    document:{querySelectorAll:()=>[],querySelector:id=>id==='#app'?app:input,getElementById:()=>null,
      createElement:()=>({click(){}})},
    window:{addEventListener(){},scrollTo(){}},location:{hash:'#home',protocol:'https:'},
    localStorage:{getItem:key=>saved.get(key)??null,setItem:(key,value)=>saved.set(key,value),removeItem:key=>saved.delete(key)}
  });
  context.history={replaceState(_,__,value){context.location.hash=value;}};
  for(const script of scripts) script.runInContext(context);
  const run=code=>vm.runInContext(code,context);
  const click=(id,dataset={})=>handlers.get('click')({target:{closest:selector=>selector==='button'?{id,dataset}:null}});
  async function sync() {
    await run('accountResume.sync(true,null,true)');
    // History merges and favorite acknowledgements schedule follow-up checks.
    // Flush those explicitly in the VM and fail if convergence never occurs.
    for(let i=0;i<3 && run('accountResume.panel()').includes('正在核对最新改动');i++) {
      await run('accountResume.sync()');
    }
    assert.match(run('accountResume.panel()'),/role="status">已同步到当前账号/);
  }
  return {run,sync,click,context,downloads};
}
async function seedHomework(source) {
  await source.chat('grade_homework',{batch_id:'external',submissions:[{
    prompt:'求 6×7。 </script><script>test</script>',answer:'41',reference_answer:42,explanation:'6 个 7。'
  }]});
  await source.chat('record_homework_review',{batch_id:'reviews',items:Array.from({length:20},(_,i)=>({
    prompt:'材料 '+i,correct:i%2===0
  }))});
}

test('a portable HTML unites cloud and local progress and continues in a separate workspace and database',async t=>{
  const source=workspace(t,'original'),target=workspace(t,'destination');
  const student=browser(source.fetch);
  // More than one sync page. Leave a selection in question two of an interactive group.
  student.run(`
    state.attempts=Array.from({length:300},(_,i)=>({id:'rational-1',ref:'web-'+i,
      ok:false,time:Date.UTC(2025,0,1)+i,date:'2025-01-01'}));
    state.favorites=['angle-lab-3'];
    state.finishedPracticeRefs['a'.repeat(32)]=true;
    localStorage.setItem(pinyinWritingStorage,JSON.stringify({
      group:1,recentLesson:pinyinLessons[0].key,review:{'嘹亮':[[],[]]},mastered:{'春天':true},
      '酝酿':[[[[1,2],[3,4]]],[]]
    }));
    start('figures/angle-one','#figures/math');
    location.hash='#quiz';render();
    document.querySelector('#answerInput').value='60';
    answer(state.session,questionById.get('angle-lab-1'));
  `);
  student.click('nextQuestion');
  student.click('',{option:'2'});
  await student.sync();
  await seedHomework(source);

  // Package on a different device. Its local data overlaps one server attempt
  // and contains one extra answer and an unsynced free-text draft.
  const packing=browser(source.fetch);
  packing.run(`
    state.attempts=[
      {id:'rational-1',ref:'web-0',ok:false,date:'2025-01-01',time:Date.UTC(2025,0,1)},
      {id:'rational-2',ref:'local-only',ok:true,date:'2025-02-01',time:Date.UTC(2025,1,1)}
    ];
    localStorage.setItem([...shortAnswerDraftKeys][0],'只保存在打包设备上的简答');
  `);
  const {cloud,homework}=await packing.run('workspaceCopy.readCloud()');
  assert.equal(cloud.attempts.length,301);
  assert.equal(cloud.practiceCursor.active,student.run('state.session.runRef'));
  assert.equal(cloud.labProgress[0].index,1);
  assert.equal(cloud.pinyinWriting.酝酿[0][0][1][1],4);
  assert.equal(homework.length,21);
  assert.equal(homework[0].reference,'42');
  assert.equal(homework[0].explanation,'6 个 7。');
  assert.equal(homework.at(-1).reference,null);
  const before=source.session.requests.length;
  await packing.run('workspaceCopy.run("full")');
  assert.equal(packing.downloads.length,1,packing.run('workspaceCopy.panel()').slice(0,500));
  assert.ok(source.session.requests.slice(before).every(([method])=>method==='GET'));
  const file=packing.downloads[0];
  const copy=await file.text();
  assert.ok(copy.includes('<html data-offline'));
  assert.ok(!copy.includes(source.session.owner));
  assert.ok(!copy.includes(student.run('JSON.parse(localStorage.getItem("suxue-account-resume-v1")).account')));
  assert.ok(!copy.includes('</script><script>test</script>'));

  const moved=browser(target.fetch);
  moved.context.file=file;
  await moved.run('workspaceCopy.run("file",file)');
  assert.match(moved.run('workspaceCopy.panel()'),/302 条题库作答.*21 条聊天作业/);
  assert.equal(moved.run('state.attempts.length'),0);
  await moved.run('workspaceCopy.run("apply")');
  assert.equal(moved.run('state.attempts.length'),302);
  assert.equal(moved.run('state.session.selected'),'10° 和 60°');
  assert.equal(moved.run('state.session.index'),1);
  assert.equal(moved.run('state.session.answers[0].ok'),true);
  assert.equal(moved.run('state.mistakes["rational-1"].count'),300);
  assert.equal(moved.run('state.favorites.join()'),'angle-lab-3');
  assert.equal(moved.run('state.finishedPracticeRefs["a".repeat(32)]'),true);
  assert.equal(moved.run('readPinyinWritingSnapshot().mastered.春天'),true);
  assert.equal(moved.run('localStorage.getItem([...shortAnswerDraftKeys][0])'),'只保存在打包设备上的简答');
  assert.equal(moved.run('accountResume.enabled()'),false);
  assert.equal(target.session.requests.length,0,'preview and local restore must not send records');
  assert.equal((await target.chat('get_progress',{})).attempts,0);

  await moved.run('workspaceCopy.run("homework")');
  assert.match(moved.run('workspaceCopy.panel()'),/新增 21 条/);
  moved.context.copy=copy;
  await moved.run('workspaceCopy.parse(copy).then(pack=>workspaceCopy.apply(pack))');
  assert.equal(moved.run('state.attempts.length'),302);
  assert.match(await moved.run('workspaceCopy.parse(copy).then(pack=>workspaceCopy.restoreHomework(pack.homework))'),/新增 0 条/);
  assert.equal((await target.chat('get_progress',{})).attempts,21);
  await moved.sync();
  assert.equal((await target.chat('get_progress',{})).attempts,323);

  // A fresh device on the new workspace resumes the exact selection, then submits it.
  const next=browser(target.fetch);
  await next.sync();
  assert.equal(next.run('state.attempts.length'),302);
  assert.equal(next.run('state.session.runRef'),cloud.practiceCursor.active);
  assert.equal(next.run('state.session.index'),1);
  assert.equal(next.run('state.session.selected'),'10° 和 60°');
  assert.equal(next.run('readPinyinWritingSnapshot().酝酿[0][0][1][1]'),4);
  assert.equal(next.run('state.favorites.join()'),'angle-lab-3');
  next.run('location.hash="#quiz";render();answer(state.session,questionById.get("angle-lab-2"))');
  assert.equal(next.run('state.session.answers[1].ok'),true);
  await next.sync();
  assert.equal((await target.chat('get_progress',{})).attempts,324);
  const replay=await target.chat('grade_homework',{batch_id:'retake',
    submissions:[{question_id:homework[0].id,answer:'42'}]});
  assert.equal(replay.correct,1);
  assert.equal((await source.chat('get_progress',{})).attempts,322);
  assert.equal((await student.run('workspaceCopy.readCloud()')).cloud.labProgress[0].answers.length,1);
});

test('a login switch interrupts cloud export and import, keeping retries scoped and idempotent',async t=>{
  const source=workspace(t,'export'),target=workspace(t,'import');
  await seedHomework(source);
  const first=source.session.owner;
  const changing=browser((path,options)=>{
    if(path.startsWith('/api/study-homework?after=')) source.session.owner='different-source-account';
    return source.fetch(path,options);
  });
  await assert.rejects(changing.run('workspaceCopy.readCloud()'),/登录/);
  source.session.owner=first;
  const {homework}=await browser(source.fetch).run('workspaceCopy.readCloud()');
  const intended=target.session.owner;
  let posts=0;
  const incoming=browser((path,options)=>{
    if(path==='/api/study-homework' && options.method==='POST' && ++posts===2) target.session.owner='different-target-account';
    return target.fetch(path,options);
  });
  incoming.context.rows=homework;
  await assert.rejects(incoming.run('workspaceCopy.restoreHomework(rows)'),/登录/);
  assert.equal((await target.chat('get_progress',{})).attempts,0);
  target.session.owner=intended;
  assert.equal((await target.chat('get_progress',{})).attempts,20);
  assert.match(await incoming.run('workspaceCopy.restoreHomework(rows)'),/新增 1 条/);
  assert.equal((await target.chat('get_progress',{})).attempts,21);
});

test('cloud progress that changes between the manifest and a field read cannot be packaged as verified',async t=>{
  const site=workspace(t,'concurrent');
  const student=browser(site.fetch);
  student.run('start("figures/angle-one","#figures/math"); state.session.selected="57"; save()');
  await student.sync();
  let changed=false;
  const exporting=browser(async(path,options)=>{
    if(!changed && path.startsWith('/api/account-resume?field=')) {
      changed=true;
      student.run('state.session.selected="60"; state.session.draftTouched=true; save()');
      await student.sync();
    }
    return site.fetch(path,options);
  });
  await assert.rejects(exporting.run('workspaceCopy.readCloud()'),/重新打包/);
  assert.equal(changed,true);
  const retry=await exporting.run('workspaceCopy.readCloud()');
  assert.equal(retry.cloud.labProgress[0].selected,'60');
});

import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {persist,lastSaved} from './mac/backup.mjs';

test('the Mac retains a verified copy after the original workspace vanishes, then restores and syncs once',async t=>{
  const original=workspace(t,'automated'),target=workspace(t,'clean');
  const {origin,env}=original;
  const owner=original.session.owner;
  const first=browser(original.fetch);
  first.run("state.attempts=[{id:'rational-1',ref:'a1',date:'2026-12-15',ok:false}];save()");
  await first.sync();
  await seedHomework(original);
  const {privateKey,publicKey}=await webcrypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
  const publicData=Buffer.from(await webcrypto.subtle.exportKey('raw',publicKey)).toString('base64');
  env.SUXUE_BACKUP_PAIR=JSON.stringify({owner,origin,publicKey:publicData});
  const pull=async (last='none',at=Math.floor(Date.now()/1000))=>{
    const proof=await webcrypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},privateKey,
      new TextEncoder().encode(['suxue-v1',origin,at,last].join('\n')));
    return worker.fetch(new Request(origin+'/api/backup-pull',{method:'POST',headers:{
      'X-Suxue-Saved':last,'X-Suxue-Time':String(at),'X-Suxue-Proof':Buffer.from(proof).toString('base64')
    }}),env);
  };
  assert.equal((await original.fetch('/api/backup-pull',{method:'POST'})).status,403);
  assert.equal((await pull('none',1)).status,403);
  const snapshot=await (await pull()).json();
  assert.equal(snapshot.backup.records.length,22);
  assert.ok(!JSON.stringify(snapshot).includes(owner));
  const status=async()=>await (await original.fetch('/api/backup-status')).json();
  assert.equal((await status()).saved,0);
  const dir=mkdtempSync(join(tmpdir(),'suxue-recover-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const edition=await load('api/offline-edition');
  const hash=createHash('sha256').update(edition).digest('hex');
  await persist(dir,edition,snapshot);
  const last=lastSaved(dir,hash,true);
  assert.equal(last,snapshot.revision);
  assert.equal((await (await pull(last)).json()).unchanged,true);
  assert.equal((await status()).current,true);
  original.session.owner='other';
  assert.equal((await original.fetch('/api/backup-status')).status,403);
  original.session.owner=owner;
  first.run("state.attempts.push({id:'rational-1',ref:'a2',date:'2026-12-16',ok:true});save()");
  await first.sync();
  assert.equal((await status()).current,false);
  const revised=await (await pull(last)).json();
  assert.notEqual(last,revised.revision);
  await persist(dir,edition,revised);
  await assert.rejects(persist(dir,edition,snapshot),/INCOMPLETE/);
  assert.equal(lastSaved(dir,hash,true),revised.revision);
  const next=browser(target.fetch);
  next.context.data=readFileSync(join(dir,'最新进度.json'),'utf8');
  for(let i=0;i<2;i++){
    await next.run('workspaceCopy.run("file",{text:async()=>data})');
    await next.run('workspaceCopy.run("move")');
    assert.match(next.run('workspaceCopy.panel()'),/已同步到本工作区/);
    assert.equal((await target.chat('get_progress',{})).attempts,23);
  }
  const phone=browser(target.fetch);
  await phone.sync();
  assert.equal(phone.run('state.attempts.length'),2);
});
