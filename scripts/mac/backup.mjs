// A login agent. No listener, external uploads, browser access or API secrets in this process.
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,existsSync,mkdirSync,renameSync,statSync,openSync,fsyncSync,closeSync,readdirSync,unlinkSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {homedir} from 'node:os';
import vm from 'node:vm';
import {createHash,webcrypto} from 'node:crypto';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';

const app=dirname(fileURLToPath(import.meta.url));
const root=join(homedir(),'苏学练习室','自动备份');
const sha=value=>createHash('sha256').update(value).digest('hex');
const read=file=>readFileSync(file,'utf8');
const load=file=>JSON.parse(read(file));
const stamp=()=>new Date().toISOString().replace(/[:.]/g,'-');
function atomic(path,contents) {
  const temp=path+'.pending';
  const fd=openSync(temp,'w',0o600);
  try {writeFileSync(fd,contents);fsyncSync(fd)}finally{closeSync(fd)}
  renameSync(temp,path);
}
function engine(html) {
  // Only execute the installed, trusted, data-free app. Incoming records are always JSON.
  assert.equal(html.split('<script id="suxue-snapshot" type="application/json"></script>').length,2);
  const el={innerHTML:'',addEventListener(){},focus(){}};
  const mem=new Map();
  const ctx=vm.createContext({document:{querySelectorAll:()=>[],querySelector:()=>el,getElementById:()=>null},
    window:{addEventListener(){}},crypto:webcrypto,TextEncoder,URLSearchParams,location:{hash:'#home',protocol:'file:'},
    localStorage:{getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)}});
  for(const [,js] of html.matchAll(/<script>\n([\s\S]*?)<\/script>/g)) vm.runInContext(js,ctx);
  return vm.runInContext('({copy:workspaceCopy,blank:backupPayload(true),counts:()=>[state.attempts.length,state.workspaceHomework?.length||0]})',ctx);
}
export async function persist(dir,html,reply) {
  const {backup:db,revision}=reply;
  assert.equal(db.format,'suxue-d1-owner-backup');
  assert.equal(db.version,3);
  assert.match(revision,/^[a-f0-9]{64}$/);
  const {copy,blank,counts}=engine(html);
  const attempts=[],homework=[],refs=new Set();
  for(const row of db.records){
    const {attempt_ref:ref,question_id:id,subject_id:subject,term,correct,study_date:date,submitted_at:time,
      homework_prompt:prompt,homework_reference:reference,homework_explanation:explanation}=row;
    assert.ok(!refs.has(ref));refs.add(ref);
    const result={id,ref,date,time,ok:!!correct};
    if(prompt==null) attempts.push(result);
    else homework.push({...result,subject,term,prompt,reference:reference==null?null:JSON.parse(reference),explanation});
  }
  const fields=db.resume.map(({field,payload,digest})=>{assert.ok(sha(payload)===digest);return [field,JSON.parse(payload)]});
  const decisions=[...new Map(db.favorites.map(r=>[r.question_id,r.selected]))];
  const cloud=copy.cloudBackup(attempts,decisions.filter(([,selected])=>selected).map(([id])=>id),fields);
  cloud.removedFavorites=decisions.filter(([,selected])=>!selected).map(([id])=>id);
  const createdAt=new Date().toISOString();
  const json=await copy.seal({createdAt,local:blank,cloud,homework});
  const file=copy.insert(html,json);
  const next=await copy.parse(file);
  copy.apply(next);
  assert.ok(counts()[0]===attempts.length && counts()[1]===homework.length);
  const progress=join(dir,'最新进度.json'),page=join(dir,'接着学习.html');
  const history=join(dir,'历史');
  mkdirSync(history,{recursive:true,mode:0o700});
  if(existsSync(progress)) {
    const old=await copy.parse(read(progress));
    // Do not replace the last good archive with an empty or unrelated workspace.
    if(![...old.cloud.attempts,...old.homework].every(row=>refs.has(row.ref))) throw Error('INCOMPLETE');
  }
  const date=stamp();
  atomic(join(history,date+'.json'),json);
  atomic(join(dir,'数据库副本.json.gz'),gzipSync(JSON.stringify(db)));
  atomic(page,file);
  atomic(progress,json);
  assert.ok(sha(read(progress))===sha(json) && sha(read(page))===sha(file));
  const receipt={revision,createdAt,attempts:attempts.length,homework:homework.length,
    hash:sha(json),pageHash:sha(file),edition:sha(html),size:statSync(page).size};
  atomic(join(dir,'校验.json'),JSON.stringify(receipt));
  // Keep every daily closing snapshot and the most recent 40 extra revisions.
  const versions=readdirSync(history).filter(x=>/^\d{4}-\d\d-\d\dT\d\d-\d\d-\d\d-\d{3}Z\.json$/.test(x)).sort().reverse();
  const days=new Set();
  for(const [index,name] of versions.entries()) {
    const day=new Date(Date.parse(name.slice(0,10)+'T'+name.slice(11,19).replaceAll('-',':')+'Z')+8*3600000).toISOString().slice(0,10);
    if(index>=40 && days.has(day)) unlinkSync(join(history,name));
    days.add(day);
  }
  return receipt;
}
export function lastSaved(dir,edition,full=false) {
  try {
    const saved=load(join(dir,'校验.json'));
    const page=join(dir,'接着学习.html');
    if(saved.edition!==edition || saved.hash!==sha(read(join(dir,'最新进度.json'))) ||
      saved.size!==statSync(page).size || full && sha(read(page))!==saved.pageHash) return 'none';
    return saved.revision;
  }catch{return 'none'}
}
async function main() {
  process.umask(0o077);
  mkdirSync(root,{recursive:true,mode:0o700});
  const html=read(join(app,'suxue.html')),edition=sha(html);
  const pairing=read(join(app,'pairing.txt')).trim();
  let checks=0,errors=0;
  const status=text=>atomic(join(root,'备份状态.txt'),new Date().toLocaleString('zh-CN')+'　'+text+'\n');
  for(;;) {
    let wait=10000;
    try{
      const previous=lastSaved(root,edition,checks++%60===0);
      const res=JSON.parse(execFileSync(join(app,'reader'),['pull',pairing,previous],
        {encoding:'utf8',maxBuffer:64*1024*1024,timeout:45000,stdio:['ignore','pipe','ignore']}));
      if(res.http) throw Error('HTTP '+res.http);
      assert.match(res.revision,/^[a-f0-9]{64}$/);
      if(res.unchanged===true) {
        assert.equal(res.revision,previous);
        if(errors || checks%10===1) status('已核对，当前云端记录已保存在这台 Mac。');
      } else {
        await persist(root,html,res);
        status('新记录已保存，请打开「接着学习.html」或在新站导入「最新进度.json」。');
        wait=250;
      }
      errors=0;
    }catch(e){
      errors++;
      const reason=e.message==='INCOMPLETE'?'新工作区记录不全，请先恢复原存档。':/^HTTP \d+$/.test(e.message)?'暂时无法取得原站记录（'+e.message+'）。':'请检查网络、钥匙串、磁盘空间及原站连接。';
      status('备份暂停，保留上次成功副本。'+reason+' 将自动重试。');
      wait=Math.min(300000,5000*2**Math.min(6,errors-1));
    }
    if(process.argv.includes('--once')) {process.exitCode=errors?1:0;return}
    await new Promise(resolve=>setTimeout(resolve,wait));
  }
}
if(process.argv[1]===fileURLToPath(import.meta.url)) await main();
