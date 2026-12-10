import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {test} from 'node:test';
import vm from 'node:vm';

const source=process.env.SUXUE_OFFLINE_FILE
  ? [...(await readFile(process.env.SUXUE_OFFLINE_FILE,'utf8')).matchAll(/<script>\n([\s\S]*?)<\/script>/g)].map(match=>match[1]).find(script=>script.startsWith('// Generate a captioned sequence'))
  : await readFile(new URL('../dist/narrated-review.js',import.meta.url),'utf8');
assert.ok(source,'讲解脚本必须包含在网页和离线版中');

function setup({speech=true}={}) {
  class Node extends EventTarget {
    constructor(){super();this.textContent='';this.value='';this.disabled=false;this.dataset={};this.paused=true;}
    pause(){this.paused=true;}
    play(){this.paused=false;this.dispatchEvent(new Event('play'));}
  }
  class Host extends Node {
    constructor(){super();this.nodes=new Map();this.media=[];this.removeButtons=[];this.sheet=new Node();this.sheet.open=true;}
    closest(){return this.sheet;}
    querySelector(selector){return this.nodes.get(selector) || null;}
    querySelectorAll(selector){return selector==='audio,video'?this.media:selector==='[data-remove-recording]'?this.removeButtons:[];}
    set innerHTML(html) {
      this.html=html;this.firstChild={};
      for(const selector of ['[data-play]','[data-prev]','[data-next]','select','input[type=file]','strong','.review-caption','.review-figure','[data-speech-status]','[data-file-status]'])this.nodes.set(selector,new Node());
      const recordings=new Node();
      Object.defineProperty(recordings,'innerHTML',{set:html=>{
        this.recordingHTML=html;
        this.media=[...html.matchAll(/<(audio|video) controls[^>]+src="([^"]+)"/g)].map(match=>{
          const media=new Node();media.tagName=match[1];media.src=match[2];media.errorNode=new Node();
          media.parentElement={querySelector:()=>media.errorNode};return media;
        });
        this.removeButtons=[...html.matchAll(/data-remove-recording="([^"]+)"/g)].map(match=>{const button=new Node();button.dataset.removeRecording=match[1];return button;});
      }});
      this.nodes.set('.review-recordings',recordings);
    }
  }
  const timers=new Map();let timerId=0;
  const spoken=[];const revoked=[];let created=0;
  const synth={paused:false,cancels:0,pauses:0,resumes:0,
    getVoices:()=>[{lang:'zh-CN',name:'普通话'},{lang:'en-US',name:'English'}],
    speak:msg=>spoken.push(msg),cancel(){this.cancels++;},
    pause(){this.paused=true;this.pauses++;},resume(){this.paused=false;this.resumes++;}};
  const win=new EventTarget();if(speech){win.speechSynthesis=synth;win.SpeechSynthesisUtterance=class {constructor(text){this.text=text;}};}
  const questions=new Map([
    ['math-a',{id:'math-a',subject:'math',prompt:'92＋3等于多少？',explanation:'先找到平均分，再加上多出的分数。',correct:'95'}],
    ['english-b',{id:'english-b',subject:'english',prompt:'Where can you borrow books?',explanation:'在图书馆借书。',correct:'In the library.'}]
  ]);
  let Element;
  const context=vm.createContext({window:win,HTMLElement:Host,CustomEvent,SpeechSynthesisUtterance:win.SpeechSynthesisUtterance,
    customElements:{define(_name,cls){Element=cls;}},questionById:questions,explanationClips:new Map([['math-a','explain-score.mp4']]),
    diagramFigure:()=>'',esc:text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),
    URL:{createObjectURL:()=>`blob:test-${++created}`,revokeObjectURL:url=>revoked.push(url)},
    setTimeout:fn=>{timers.set(++timerId,fn);return timerId;},clearTimeout:id=>timers.delete(id)});
  vm.runInContext(source,context);
  const mount=(id='math-a')=>{const element=new Element();element.dataset.question=id;element.connectedCallback();return element;};
  const choose=(el,file)=>el.querySelector('input[type=file]').onchange({target:{files:[file],value:'selected'}});
  const click=(el,selector)=>el.querySelector(selector).onclick();
  const flush=()=>{for(const [id,fn] of [...timers]){timers.delete(id);fn();}};
  return {mount,choose,click,flush,spoken,synth,revoked,context,run:code=>vm.runInContext(code,context)};
}
const recording=(name,type)=>({name,type,size:100});

test('语音不自动播放，暂停/继续、倍速和步骤切换正常',()=>{
  const b=setup();const el=b.mount();assert.equal(b.spoken.length,0);
  b.click(el,'[data-play]');assert.equal(b.spoken.length,1);assert.equal(el.querySelector('[data-play]').textContent,'暂停语音');
  b.click(el,'[data-play]');assert.equal(b.synth.pauses,1);assert.equal(el.querySelector('[data-play]').textContent,'继续语音');
  b.click(el,'[data-play]');assert.equal(b.synth.resumes,1);assert.equal(b.spoken.length,1);
  const old=b.spoken[0];el.querySelector('select').onchange({target:{value:'1.5'}});assert.equal(b.spoken.at(-1).rate,1.5);
  old.onend();b.flush();assert.equal(el.index,0,'已取消的语音回调不能跳步');
  b.click(el,'[data-next]');assert.equal(el.index,1);assert.match(b.spoken.at(-1).text,/平均分/);
  el.sheet.open=false;el.toggle();assert.equal(el.utterance,null);assert.equal(el.querySelector('[data-play]').textContent,'播放语音');
  el.sheet.open=true;el.toggle();b.click(el,'[data-play]');b.click(el,'[data-play]');el.disconnectedCallback();
  assert.equal(b.synth.paused,false,'离开已暂停的讲解后，其他题仍能播放语音');
});
test('句间暂停后可继续，播放结束可从头重听',()=>{
  const b=setup();const el=b.mount();b.click(el,'[data-play]');b.spoken.at(-1).onend();
  b.click(el,'[data-play]');b.flush();assert.equal(el.index,0);
  b.click(el,'[data-play]');assert.equal(el.index,1);
  b.spoken.at(-1).onend();b.flush();assert.equal(el.index,2);
  b.spoken.at(-1).onend();assert.equal(el.querySelector('[data-play]').textContent,'再听一遍');
  b.click(el,'[data-play]');assert.equal(el.index,0);
});
test('多个题目、录音和视频不会同时发声，收起和离开会停止播放',()=>{
  const b=setup();const a=b.mount(),c=b.mount('english-b');
  b.click(a,'[data-play]');b.click(c,'[data-play]');assert.equal(a.utterance,null);assert.equal(b.spoken.at(-1).lang,'en-US');
  a.media[0].play();assert.equal(c.utterance,null);
  b.choose(c,recording('讲解.mp3','audio/mpeg'));c.media[0].play();assert.equal(a.media[0].paused,true);
  c.sheet.open=false;c.toggle();assert.equal(c.media[0].paused,true);
  a.media[0].play();a.disconnectedCallback();assert.equal(a.media[0].paused,true);
});
test('每题可同时关联录音与视频，更换和移除会释放旧地址，不影响别题',()=>{
  const b=setup();const a=b.mount(),c=b.mount('english-b');
  b.choose(a,recording('老师录音.mp3','audio/mpeg'));b.choose(a,recording('老师讲解.mp4','video/mp4'));
  assert.equal(a.media.length,2);assert.equal(c.media.length,0);assert.ok(a.media.every(media=>media.paused));
  const first=a.media.find(media=>media.tagName==='audio').src;b.choose(a,recording('新录音.m4a','audio/mp4'));assert.ok(b.revoked.includes(first));
  a.disconnectedCallback();const again=b.mount();assert.equal(again.media.length,2,'本页切题返回保留关联');
  again.removeButtons.find(button=>button.dataset.removeRecording==='video').onclick();
  assert.equal(again.media.find(media=>media.tagName==='video').src,'explain-score.mp4','移除本地视频后恢复自带演示');
  again.removeButtons[0].onclick();assert.equal(b.run('reviewRecordings.size'),0);
  assert.equal(setup().run('reviewRecordings.size'),0,'新页面不持久化文件');
});
test('拒绝空文件和非媒体文件，文件名不能注入页面',()=>{
  const b=setup();const el=b.mount();
  b.choose(el,recording('伪装.mp3','text/html'));assert.equal(b.run('reviewRecordings.size'),0);
  b.choose(el,{name:'empty.mp3',type:'audio/mpeg',size:0});assert.equal(b.run('reviewRecordings.size'),0);
  assert.match(el.querySelector('[data-file-status]').textContent,/非空/);
  b.choose(el,recording('<img src=x onerror=alert(1)>.mp3','audio/mpeg'));
  assert.doesNotMatch(el.recordingHTML,/<img/);assert.match(el.recordingHTML,/&lt;img/);
});
test('设备不支持语音或媒体失败时，保留文字与错误提示',()=>{
  const b=setup({speech:false});const el=b.mount();b.click(el,'[data-play]');
  assert.match(el.querySelector('[data-speech-status]').textContent,/暂不支持/);
  assert.ok(el.querySelector('.review-caption').textContent);
  el.media[0].dispatchEvent(new Event('error'));assert.match(el.media[0].errorNode.textContent,/此文件无法播放/);
  const c=setup();const other=c.mount();c.click(other,'[data-play]');c.spoken[0].onerror();
  assert.match(other.querySelector('[data-speech-status]').textContent,/语音未能播放/);assert.equal(other.utterance,null);
});
