import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const web=new URL('../dist/',import.meta.url);
const loc={hash:'#home',protocol:'file:'};
const docstub={innerHTML:'',querySelectorAll:()=>[],addEventListener(){},querySelector(){return docstub}};
let rect={left:5,top:8,width:720,height:640},observer,count=0;
const registrations=new Map();
const commands=[];
const canvasContext=new Proxy({},{
 get:(o,k)=>k in o?o[k]:(...args)=>{assert.ok(args.every(Number.isFinite));commands.push([k,...args]);}
});
class FakeElement{
 constructor(){this.dataset={};this.attrs={};this.classList={toggle:(k,b)=>{this[k]=b}};this.isConnected=true;this.parentElement={style:{}}}
 attachShadow(){
   const dom=new Map();
   this.shadowRoot={
     querySelector:key=>{
       if (!dom.has(key)) dom.set(key,new FakeElement());
       return dom.get(key);
     }
   };
   return this.shadowRoot;
 }
 querySelectorAll(key){
   if (key!=='button') return [];
   return this.tools??=(['blue','red','line','erase','undo','redo','clear'].map(action=>Object.assign(new FakeElement(),{dataset:{action}})));
 }
 getContext(){return canvasContext}
 getBoundingClientRect(){return rect}
 hasChildNodes(){return !!this.innerHTML}
 showModal(){this.open=true}
 focus(v){this.didFocus=v}
 close(){this.open=false;this.onclose?.()}
 setAttribute(k,v){this.attrs[k]=v}
 setPointerCapture(k){this.capture=k}
}
const context=vm.createContext({
  HTMLElement:FakeElement,customElements:{define:(k,c)=>registrations.set(k,c),get:k=>registrations.get(k)},
  ResizeObserver:class {constructor(fn){this.fn=fn}observe(){observer=this.fn}disconnect(){observer=null}},
  document:docstub,window:{devicePixelRatio:2,addEventListener(){},removeEventListener(){},scrollTo(){}},
  location:loc,localStorage:{getItem:()=>null,setItem:()=>{throw Error('attempted persistence')}},URLSearchParams,TextEncoder,setTimeout:()=>1,clearTimeout(){}
});
const execute=(code,filename='sandbox')=>vm.runInContext(code,context,{filename});
const html=await readFile(new URL('index.html',web),'utf8');
for (const [,name] of html.matchAll(/<script defer src="([^"]+)">/g)){
 if(name!=='scratchpad.js')execute(await readFile(new URL(name,web),'utf8'),name);
}
let source=await readFile(new URL('scratchpad.js',web),'utf8');
execute(source.replace("customElements.define('study-pad'","globalThis.reference=reference;customElements.define('study-pad'"),'scratchpad.js');
const bank=execute('allQuestions');
const prior=execute('JSON.stringify(backupPayload(true))');
for(const q of bank){
  const rendered=context.reference(q);
  assert.ok(rendered.startsWith('<p>'),q.id);
  if(q.options) assert.equal(rendered.split('<li>').length-1,q.options.length,q.id);
  if(q.table) assert.match(rendered,/<table>/);
  if(q.numberLine) assert.match(rendered,/number-line/);
  if(q.diagram) assert.match(rendered,/<img/);
  assert.ok(!rendered.includes('undefined')&&!rendered.includes('NaN'),q.id);
  count++;
}
assert.ok(count>3500);
const secret=new Proxy({id:'angle-lab-1',prompt:'&<test>✓',options:['first','second'],material:'</style><script>'},{get(o,k){
 if(['correct','explanation','answer'].includes(k))throw Error('answer data exposed');
 return o[k];
}});
assert.match(context.reference(secret),/&amp;&lt;test&gt;✓/);
assert.doesNotMatch(context.reference(secret),/<script>/);
const Pad=registrations.get('study-pad');
const open=(id='angle-lab-1')=>{
 const pad=new Pad();
 pad.dataset.id=id;
 pad.connectedCallback();
 pad.launch.onclick();
 assert.equal(pad.modal.open,true);
 assert.ok(pad.shadowRoot.querySelector('aside').innerHTML.includes('<p>'));
 assert.ok(pad.shadowRoot.innerHTML.match(/<button /g).length===pad.shadowRoot.innerHTML.match(/type="button"/g).length);
 return pad;
};
const e=(x,y,override={})=>({isPrimary:true,pointerId:11,button:0,preventDefault(){},clientX:x+rect.left,clientY:y+rect.top,...override});
const s=open(), c=s.canvas;
c.onpointerdown(e(100,100));c.onpointermove(e(230,128));c.onpointerup(e(330,150));
assert.equal(s.visible().length,1);
s.action('line');c.onpointerdown(e(20,10));c.onpointermove(e(150,180));c.onpointermove(e(275,240));c.onpointerup(e(600,560));
assert.equal(s.visible()[1].points.length,2);
s.action('red');c.onpointerdown(e(120,140));c.onpointerup(e(120,140));
assert.notEqual(s.visible()[2].color,s.visible()[0].color);
s.action('erase');c.onpointerdown(e(100,100));c.onpointermove(e(330,150));c.onpointerup(e(410,130));
assert.equal(s.visible().length,4);
assert.equal(canvasContext.globalCompositeOperation,'destination-out');
s.action('clear');assert.equal(s.visible().length,0);
s.action('undo');assert.equal(s.visible().length,4);
s.action('redo');assert.equal(s.visible().length,0);
s.modal.onkeydown({key:'z',ctrlKey:true,preventDefault(){},stopPropagation(){}});
assert.equal(s.visible().length,4);
s.action('undo');
assert.equal(s.visible().length,3);
s.action('blue');c.onpointerdown(e(80,102));c.onpointermove(e(123,103,{pointerId:111}));c.onpointerup(e(250,230));
assert.equal(s.visible()[3].points.length,2);
s.action('redo');assert.equal(s.visible().length,4);
for(const [width,height] of [[300,252],[680,190],[203,409],[720,640]]){
 rect={...rect,width,height};observer();
 const {scale,x,y}=s.transform;
 for(const {points} of s.visible())for(const [a,b] of points){
  assert.ok(a*scale+x>=0&&a*scale+x<=width&&b*scale+y>=0&&b*scale+y<=height);
  const [ra,rb]=s.point(e(a*scale+x,b*scale+y),rect);
  assert.ok(Math.abs(ra-a)<1e-6&&Math.abs(rb-b)<1e-6);
 }
}
s.modal.close();assert.equal(s.launch.didFocus.preventScroll,true);assert.equal(observer,null);
s.disconnectedCallback();
const next=open('angle-lab-2');assert.equal(next.visible().length,0);next.disconnectedCallback();
const again=open();assert.equal(again.visible().length,4);
again.canvas.onpointerdown(e(108,130));again.canvas.onpointercancel(e(140,150));
assert.equal(again.visible().length,5);
again.disconnectedCallback();
assert.equal(execute('JSON.stringify(backupPayload(true))'),prior);
console.log('Verified '+count+' prompts, all material types, answer isolation, four tools, clear, undo/redo, keyboard, cancellation, rotation + inverse transform, reopen, question isolation and unchanged backups. Mocked Canvas calls: '+commands.length);
