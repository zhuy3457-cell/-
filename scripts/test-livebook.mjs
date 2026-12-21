import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import vm from 'node:vm';

const web=new URL('../dist/',import.meta.url);
const offline=process.argv[2];
const html=read(offline||new URL('index.html',web),'utf8');
const scripts=offline?[...html.matchAll(/<script>\n([\s\S]*?)<\/script>/g)].map(m=>m[1]):
  [...html.matchAll(/<script defer src="([^"]+)"><\/script>/g)].map(m=>read(new URL(m[1],web),'utf8'));
const node={addEventListener(){},focus(){},querySelectorAll:()=>[],querySelector:()=>null};
const saved=new Map();
const context=vm.createContext({document:{querySelector:()=>node,querySelectorAll:()=>[],getElementById:()=>null},
  window:{addEventListener(){},scrollTo(){}},location:{hash:'#home',protocol:offline?'file:':'https:'},
  crypto,URLSearchParams,TextEncoder,setTimeout:()=>0,clearTimeout(){},
  localStorage:{getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v),removeItem:k=>saved.delete(k)}});
const run=code=>vm.runInContext(code,context);
scripts.forEach(run);
const {entries,plot,page,links,update}=run('livebook');
assert.equal(entries.length,12);
assert.equal(new Set(entries.map(e=>e.url)).size,12);
const solutions={fufu:[-3,-4],zhankai:[3],latlon:[120,30],revolution:[1],mapread:[20],contour:[20],
  sandwater:[8],tempcurve:[1],raincol:[8],u3school:[1],u6timo:[0],u7birthday:[2]};
assert.match(run('home()'),/#livebook/);
for(const e of entries){
  const target='#livebook/'+e.id;
  assert.ok(page(e.subject).includes(target)&&links(e.topic).includes(target));
  assert.ok(page(e.id).includes(e.url));
  assert.ok(e.url.includes('/'+e.subject+'/pep/grade-7-vol-1#live='));
  const t=run('topicByKey.get("'+e.topic+'")');
  assert.equal(t.term,'上');
  assert.equal(t.subject.id,e.subject);
  const inputs=e.controls.map(c=>({value:c[3],previousElementSibling:{},setAttribute(){}}));
  const status={},art={},panel={dataset:{sheet:e.id},querySelectorAll:()=>inputs,querySelector:s=>s==='.lb-art'?art:status};
  const el={closest:()=>panel};
  update(el,'check');
  assert.match(status.textContent,/再试/);
  solutions[e.id].forEach((v,i)=>inputs[i].value=v);
  update(el,'check');
  assert.match(status.textContent,/答对了/);
  update(el,'reset');
  assert.equal(status.textContent,'');
  assert.deepEqual(inputs.map(i=>i.value),e.controls.map(c=>c[3]));
  for(const [i,[,min,max,,step=1]] of e.controls.entries()){
    for(let n=min;n<=max;n+=step){
      const v=e.controls.map(c=>c[3]);v[i]=n;
      assert.doesNotMatch(plot(e.id,v).g,/undefined|NaN|Infinity/);
    }
  }
  run('start("topic/'+e.topic+'","'+target+'");if(location.hash==="quiz")location.hash="#quiz";render()');
  assert.equal(run('state.session.back'),target);
  assert.ok(run('state.session.ids.length')>0);
  assert.ok(run('app.innerHTML').includes('返回互动课本'));
  assert.equal(run('state.attempts.length'),0);
}
console.log('Verified all 12 live sheets, controls, feedback and practice routes.');

const {sheets,handle,evaluateLine}=run('humanities');
assert.equal(new Set(sheets.map(s=>s.key)).size,53);
assert.equal(sheets.filter(s=>s.subject==='history').length,21);
assert.equal(sheets.filter(s=>s.subject==='chinese').length,32);
assert.match(run('home()'),/65 个活页/);
assert.ok(page('chinese','6').includes('夜雨寄北')&&!page('chinese','6').includes('济南的冬天'));
assert.match(page('history'),/208 年/);
assert.match(page('history-map-16'),/#livebook\/jie-zi-shu/);
assert.match(page('jie-zi-shu'),/#livebook\/history-map-16/);
const urls=new Set();
let lines=0,groups=0,poemCount=0;
for(const s of sheets){
  const route='#livebook/'+s.key, content=page(s.key),course=run('courseByKey.get("'+s.key+'")');
  assert.equal(course.subjectId,s.subject);
  assert.equal(course.term,'上');
  assert.ok(page(s.subject).includes(route+'"')&&links(s.key).includes(route+'"'));
  assert.ok(content.includes(course.href));
  assert.doesNotMatch(content,/undefined|NaN|<iframe/);
  if(s.subject==='chinese'){
    assert.ok(content.includes('#pinyin-writing/'+s.key));
    assert.ok(links('pinyin-'+s.key).includes(route));
  }
  if(s.row){
    const status={},box={dataset:{lesson:s.key},querySelectorAll:()=>[],querySelector:()=>status};
    const choices=[...content.matchAll(/data-answer="(\d)">([^<]+)</g)];
    assert.equal(choices.length,2);
    for(const [,answer,label] of choices){
      handle({closest:()=>box,dataset:{answer}});
      assert.equal(status.textContent.startsWith('答对了'),label===s.row[3]);
      assert.ok(status.textContent.includes(s.row[5]));
    }
  }
  for(const [, ,poem,gloss] of s.verses||[]){
    poemCount++;
    assert.equal(poem.split('｜').length,gloss.split('｜').length);
    for(const row of poem.split('｜')){
      lines++;
      assert.ok(content.includes(row));
      assert.match(evaluateLine(row.replace(/[，。？]/g,''),row),/完全正确/);
      assert.doesNotMatch(evaluateLine('',row),/完全正确/);
    }
  }
  for(const g of course.groups){
    const k='course/'+s.key+'/'+g.key;
    assert.ok(content.includes('data-start="'+k+'"'));
    run('start("'+k+'","'+route+'");location.hash="#quiz";render()');
    assert.equal(run('state.session.back'),route);
    assert.deepEqual([...run('state.session.ids')],[...g.ids]);
    assert.ok(run('app.innerHTML').includes('返回互动课本'));
    groups++;
  }
}
for(const key of ['chinese','history',...sheets.map(s=>s.key)])
  for(const m of page(key).matchAll(/https:\/\/livebook\.derekfuture\.club\/scroll\/#book\/([a-zA-Z]+\/\d+)/g))urls.add(m[1]);
assert.equal(urls.size,23);
assert.equal(poemCount,12);
assert.equal(run('state.attempts.length'),0);
assert.match(evaluateLine('巴山夜雨长秋池','巴山夜雨涨秋池。'),/第 5 个字/);
console.log('53 humanities pages, '+groups+' groups, '+lines+' lines and '+urls.size+' external bookmarks verified structurally.');
