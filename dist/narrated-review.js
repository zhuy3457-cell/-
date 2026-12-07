// Generate a captioned sequence from the same question that was graded.
function reviewScenes(question) {
  const scenes=[];
  function add(title,text,figure) {
    if (typeof text!=='string' || !text.trim()) return;
    const parts=text.match(/[^。！？；\n]{1,110}[。！？；]?|[。！？；]/gu) || [];
    for (const part of parts) if (part.trim()) scenes.push({title,text:part.trim(),figure});
  }
  add('读题',question.prompt);
  add('解题思路',question.explanation,question.answerDiagram);
  for (const step of question.solution || []) for (const line of step.lines || []) add(step.title,line);
  for (const frame of question.answerFrames || []) add('看图理解',frame.caption || frame.alt,frame);
  add('核对答案',String(question.correct ?? ''));
  const coaching={
    'mid26-qingjiangpu-math-1':['想象你站在起点，面朝东。现在，题目给了你一个负二米。你该往哪边走？','先看负号。向东算正，反过来就是向西。','再看数字二，它告诉你走多远。所以，向西走两米。'],
    'mid26-qingjiangpu-math-3':['这位同学的记录是正三。先想想，三分指的是他的成绩，还是他比平均分多出的部分？','从平均分九十二出发。正三，就往上数三格：九十三，九十四，九十五。','这样就能核对了：九十五比九十二刚好多三分。']
  };
  if (coaching[question.id]) {
    // Preserve the original prompt, reasoning and answer on screen.
    const script=coaching[question.id];
    for (const [i,title] of ['读题','解题思路','核对答案'].entries()) {
      const section=scenes.filter(scene=>scene.title===title);
      if (section.length) {
        section[0].text=section.map(scene=>scene.text).join('');
        section[0].spoken=script[i];
        for (const extra of section.slice(1)) scenes.splice(scenes.indexOf(extra),1);
      }
    }
  }
  return scenes;
}
function preferredMandarin(voices) {
  const rank=v=> /premium|enhanced|natural|neural|高品质|增强|自然/i.test(v.name)?3:v.default?2:1;
  return voices.filter(v=>/^(zh[-_](CN|Hans)|cmn)/i.test(v.lang)).sort((a,b)=>rank(b)-rank(a))[0];
}
function reviewSpeech(scene,subject) {
  if (scene.spoken) return scene.spoken;
  let text=scene.text;
  if(subject==='math') text=text.replace(/[×÷＝=]/g,c=>({'×':'乘以','÷':'除以','＝':'等于','=':'等于'})[c])
    .replace(/(\d)\s*[−－-]\s*(?=\d)/g,'$1减').replace(/[−－](?=\d)/g,'负')
    .replace(/(\d)\s*[+＋]\s*(?=\d)/g,'$1加').replace(/[+＋](?=\d)/g,'正');
  return text;
}
if (typeof customElements!=='undefined') {
  let playing=null;
  class StudyExplainer extends HTMLElement {
    connectedCallback() {
      const sheet=this.closest('details');
      if (!sheet) return;
      this.sheet=sheet;
      this.toggle=()=>{
        if (!sheet.open) { this.stop(); return; }
        if (!this.firstChild) this.prepare();
      };
      sheet.addEventListener('toggle',this.toggle);
      this.toggle();
    }
    disconnectedCallback() {
      this.sheet?.removeEventListener('toggle',this.toggle);
      this.stop();
    }
    prepare() {
      const q=questionById.get(this.dataset.question);
      if (!q) return;
      this.subject=q.subject;
      this.scenes=reviewScenes(q);
      this.index=0;
      const clip=explanationClips.get(q.id);
      this.innerHTML='<div class="review-stage">'+(clip?'<video muted playsinline preload="none" aria-label="数轴演示" src="'+clip+'"></video>':'')+
        '<strong></strong><div class="review-figure"></div><p class="review-caption"></p></div><div class="review-controls"><button class="btn secondary" data-prev>上一步</button><button class="btn primary" data-play>播放配音</button><button class="btn secondary" data-next>下一步</button></div><p role="status"></p>';
      this.querySelector('[data-play]').onclick=()=>{
        if (playing===this) { this.stop(); return; }
        if (this.done) { this.index=0; this.done=false; }
        this.speak();
      };
      for (const [attr,delta] of [['prev',-1],['next',1]]) this.querySelector('[data-'+attr+']').onclick=()=>{
        const resume=playing===this;
        this.stop(); this.done=false; this.index+=delta; this.show(); if (resume) this.speak();
      };
      this.show();
    }
    show() {
      const scene=this.scenes[this.index];
      this.querySelector('strong').textContent=scene.title+' · '+(this.index+1)+' / '+this.scenes.length;
      this.querySelector('.review-caption').textContent=scene.text;
      this.querySelector('.review-figure').innerHTML=scene.figure?diagramFigure(scene.figure):'';
      this.querySelector('[data-prev]').disabled=this.index===0;
      this.querySelector('[data-next]').disabled=this.index===this.scenes.length-1;
    }
    stop() {
      if (playing!==this) return;
      clearTimeout(this.nextPhrase);
      playing=null;
      this.utterance=null;
      window.speechSynthesis.cancel();
      this.querySelector('video')?.pause();
      this.querySelector('[data-play]').textContent='播放配音';
    }
    speak() {
      const synth=window.speechSynthesis;
      const status=this.querySelector('[role=status]');
      this.show();
      if (!synth || !window.SpeechSynthesisUtterance) { status.textContent='此浏览器无法播放语音，可换用支持普通话朗读的浏览器。'; return; }
      if (playing && playing!==this) playing.stop();
      const scene=this.scenes[this.index];
      const msg=new SpeechSynthesisUtterance(reviewSpeech(scene,this.subject));
      const voice=preferredMandarin(synth.getVoices());
      msg.lang='zh-CN'; if (voice) msg.voice=voice;
      const question=/[？?]$/.test(msg.text);
      msg.rate=scene.title==='核对答案'?.94:1;
      msg.pitch=question?1.09:1.02;
      this.utterance=msg; playing=this;
      status.textContent='';
      this.querySelector('[data-play]').textContent='暂停讲解';
      msg.onstart=()=>{if (this.utterance===msg) this.querySelector('video')?.play().catch(()=>{});};
      msg.onend=()=>{
        if (this.utterance!==msg) return;
        if (this.index+1<this.scenes.length) { this.nextPhrase=setTimeout(()=>{if(this.utterance===msg){this.index++; this.speak();}},question?480:scene.title===this.scenes[this.index+1].title?130:290); }
        else { this.stop(); this.done=true; this.querySelector('[data-play]').textContent='再听一遍'; }
      };
      msg.onerror=()=>{if(this.utterance===msg){this.stop();status.textContent='配音未能播放。请检查设备的普通话语音，再点播放配音。';}};
      synth.speak(msg);
    }
  }
  customElements.define('study-explainer',StudyExplainer);
}
