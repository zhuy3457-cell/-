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
// Local recordings stay in this document only; learning backups never include files or URLs.
const reviewRecordings = new Map();
function recordingKind(file) {
  if (file.type?.startsWith('audio/')) return 'audio';
  if (file.type?.startsWith('video/')) return 'video';
  if (file.type && file.type!=='application/octet-stream') return '';
  if (/\.(mp3|m4a|aac|wav|ogg|opus|flac)$/i.test(file.name)) return 'audio';
  if (/\.(mp4|m4v|mov|webm|ogv)$/i.test(file.name)) return 'video';
  return '';
}
function setReviewRecording(id,file) {
  const kind=recordingKind(file);
  if (!kind || !file.size) throw new Error('请选择非空的音频或视频文件，例如 MP3、M4A、MP4。');
  const url=URL.createObjectURL(file);
  const recordings=reviewRecordings.get(id) || {};
  const previous=recordings[kind];
  recordings[kind]={url,name:file.name};
  reviewRecordings.set(id,recordings);
  if (previous) URL.revokeObjectURL(previous.url);
  return kind;
}
function removeReviewRecording(id,kind) {
  const recordings=reviewRecordings.get(id);
  if (!recordings?.[kind]) return;
  URL.revokeObjectURL(recordings[kind].url);
  delete recordings[kind];
  if (!Object.keys(recordings).length) reviewRecordings.delete(id);
}
if (typeof customElements!=='undefined') {
  let playing=null;
  let activeMedia=null;
  class StudyExplainer extends HTMLElement {
    connectedCallback() {
      const sheet=this.closest('details');
      if (!sheet) return;
      this.sheet=sheet;
      this.toggle=()=>{
        if (!sheet.open) { this.stopAll(); return; }
        if (!this.firstChild) this.prepare();
      };
      this.mediaChanged=event=>{
        if (event.detail===this.dataset.question && this.firstChild) {
          this.stopAll(); this.renderRecordings();
        }
      };
      sheet.addEventListener('toggle',this.toggle);
      window.addEventListener('study-recording-change',this.mediaChanged);
      this.toggle();
    }
    disconnectedCallback() {
      this.sheet?.removeEventListener('toggle',this.toggle);
      window.removeEventListener('study-recording-change',this.mediaChanged);
      this.stopAll();
    }
    prepare() {
      const q=questionById.get(this.dataset.question);
      if (!q) return;
      this.subject=q.subject;
      this.scenes=reviewScenes(q);
      this.index=0;
      this.rate=1;
      this.innerHTML='<label class="review-speed">播放速度 <select aria-label="讲解播放速度"><option value="0.75">0.75 倍</option><option value="1" selected>1 倍</option><option value="1.25">1.25 倍</option><option value="1.5">1.5 倍</option></select></label>'+
        '<p class="review-help">适用于本题视频、录音和语音。调整朗读速度会从当前步骤重读。</p>'+
        '<div class="review-recordings"></div><h3 class="review-section-title">分步语音讲解</h3><p class="review-help">根据本题文字解析朗读，音色由设备提供。可边听边看，也可手动切换步骤。</p>'+
        '<div class="review-stage"><strong></strong><div class="review-figure"></div><p class="review-caption"></p></div>'+
        '<div class="review-controls"><button type="button" class="btn secondary" data-prev>上一步</button><button type="button" class="btn primary" data-play>播放语音</button><button type="button" class="btn secondary" data-next>下一步</button></div>'+
        '<p data-speech-status role="status"></p>'+
        '<details class="review-file-picker"><summary>添加自己的录音或视频</summary><label>选择本题讲解文件<input type="file" accept="audio/*,video/*,.mp3,.m4a,.wav,.mp4,.mov,.webm" aria-label="添加本题录音或视频"></label>'+
        '<p class="review-help">可分别选择一份录音和一份视频。仅在本设备当前页面使用，刷新后需重新选择；不上传，也不随学习备份保存。</p><p data-file-status role="status"></p></details>';
      this.querySelector('[data-play]').onclick=()=>{
        if (playing===this && !this.paused) {
          this.paused=true;
          clearTimeout(this.nextPhrase);
          window.speechSynthesis.pause();
          this.querySelector('[data-play]').textContent='继续语音';
          return;
        }
        if (playing===this && this.paused) {
          this.paused=false;
          this.querySelector('[data-play]').textContent='暂停语音';
          window.speechSynthesis.resume();
          if (this.pendingNext) { this.index++; this.speak(); }
          return;
        }
        if (this.done) { this.index=0; this.done=false; }
        this.speak();
      };
      for (const [attr,delta] of [['prev',-1],['next',1]]) this.querySelector('[data-'+attr+']').onclick=()=>{
        const resume=playing===this && !this.paused;
        this.stop(); this.done=false; this.index+=delta; this.show(); if (resume) this.speak();
      };
      this.querySelector('select').onchange=event=>{
        const resume=playing===this && !this.paused;
        this.stop(); this.rate=Number(event.target.value);
        for (const media of this.querySelectorAll('audio,video')) media.playbackRate=this.rate;
        if (resume) this.speak();
      };
      this.querySelector('input[type=file]').onchange=event=>{
        const file=event.target.files?.[0];
        if (!file) return;
        const status=this.querySelector('[data-file-status]');
        try {
          this.stopAll();
          const kind=setReviewRecording(this.dataset.question,file);
          window.dispatchEvent(new CustomEvent('study-recording-change',{detail:this.dataset.question}));
          status.textContent='已为本题选择'+(kind==='audio'?'录音':'视频')+'：'+file.name+'。仅在当前页面保留。';
        } catch (error) { status.textContent=error.message; }
        event.target.value='';
      };
      this.renderRecordings();
      this.show();
    }
    renderRecordings() {
      const recordings=reviewRecordings.get(this.dataset.question) || {};
      const clip=explanationClips.get(this.dataset.question);
      const narrated=this.dataset.question==='hard-geo-two-map-routes';
      const summary=this.sheet?.querySelector?.('summary');
      if (summary) summary.textContent=clip || recordings.video ? '视频与语音讲解' : '语音讲解';
      let html='';
      if (!clip && !recordings.video) html='<p class="review-help">本题暂无内置视频。可听语音讲解，或选择本地视频。</p>';
      for (const kind of ['video','audio']) {
        const local=recordings[kind];
        const url=local?.url || (kind==='video' ? clip : '');
        if (!url) continue;
        const title=local ? (kind==='audio'?'本题录音':'本题视频') : narrated ? '比例尺与路线选择 · 配音视频' : '数轴演示（无声）';
        html+='<section class="review-media"><h3>'+title+'</h3>'+(local?'<p class="review-filename">'+esc(local.name)+'</p>':narrated?'<p class="review-help">含计算画面、示意图和普通话合成配音。点击视频播放键观看。</p>':'<p class="review-help">可单独播放演示；解题过程请听下方分步语音或阅读文字解析。</p>')+
          '<'+kind+' controls playsinline preload="none"'+(!local && narrated?' poster="explain-map-routes.webp"':'')+' aria-label="'+title+'" src="'+esc(url)+'"></'+kind+'><p data-media-error role="status"></p>'+
          (local?'<button type="button" class="btn secondary" data-remove-recording="'+kind+'">移除本题'+(kind==='audio'?'录音':'视频')+'</button>':'')+'</section>';
      }
      this.querySelector('.review-recordings').innerHTML=html;
      for (const media of this.querySelectorAll('audio,video')) {
        media.playbackRate=this.rate;
        media.addEventListener('play',()=>{
          if (playing) playing.stop();
          if (activeMedia && activeMedia!==media) activeMedia.pause();
          activeMedia=media;
          media.parentElement.querySelector('[data-media-error]').textContent='';
        });
        media.addEventListener('ended',()=>{if(activeMedia===media) activeMedia=null;});
        media.addEventListener('error',()=>{
          if (activeMedia===media) activeMedia=null;
          media.parentElement.querySelector('[data-media-error]').textContent='此文件无法播放。请使用设备支持的 MP3、M4A 或 MP4 文件；文字解析仍可查看。';
        });
      }
      for (const button of this.querySelectorAll('[data-remove-recording]')) button.onclick=()=>{
        this.stopAll();
        removeReviewRecording(this.dataset.question,button.dataset.removeRecording);
        window.dispatchEvent(new CustomEvent('study-recording-change',{detail:this.dataset.question}));
        this.querySelector('[data-file-status]').textContent='已移除本题关联，原文件未删除。';
      };
    }
    show() {
      const scene=this.scenes[this.index];
      this.querySelector('strong').textContent=scene.title+' · '+(this.index+1)+' / '+this.scenes.length;
      this.querySelector('.review-caption').textContent=scene.text;
      this.querySelector('.review-figure').innerHTML=scene.figure?diagramFigure(scene.figure):'';
      this.querySelector('[data-prev]').disabled=this.index===0;
      this.querySelector('[data-next]').disabled=this.index===this.scenes.length-1;
    }
    stopAll() {
      this.stop();
      for (const media of this.querySelectorAll('audio,video')) {
        media.pause();
        if (activeMedia===media) activeMedia=null;
      }
    }
    stop() {
      if (playing!==this) return;
      clearTimeout(this.nextPhrase);
      playing=null;
      this.utterance=null;
      this.pendingNext=false;
      this.paused=false;
      window.speechSynthesis.cancel();
      if (window.speechSynthesis.paused) window.speechSynthesis.resume();
      this.querySelector('[data-play]').textContent='播放语音';
    }
    speak() {
      const synth=window.speechSynthesis;
      const status=this.querySelector('[data-speech-status]');
      this.show();
      if (!synth || !window.SpeechSynthesisUtterance) { status.textContent='此浏览器暂不支持语音朗读，可查看分步文字或播放本地录音。'; return; }
      if (playing && playing!==this) playing.stop();
      if (activeMedia) { activeMedia.pause(); activeMedia=null; }
      const scene=this.scenes[this.index];
      const msg=new SpeechSynthesisUtterance(reviewSpeech(scene,this.subject));
      const english=this.subject==='english' && !/\p{Script=Han}/u.test(msg.text);
      const voices=synth.getVoices();
      const voice=english ? voices.find(v=>/^en[-_]/i.test(v.lang)) : preferredMandarin(voices);
      msg.lang=english?'en-US':'zh-CN'; if (voice) msg.voice=voice;
      const question=/[？?]$/.test(msg.text);
      msg.rate=this.rate*(scene.title==='核对答案'?.94:1);
      msg.pitch=question?1.09:1.02;
      this.utterance=msg; playing=this;
      this.pendingNext=false; this.paused=false;
      status.textContent='';
      this.querySelector('[data-play]').textContent='暂停语音';
      msg.onend=()=>{
        if (this.utterance!==msg) return;
        if (this.index+1<this.scenes.length) {
          this.pendingNext=true;
          if (!this.paused) this.nextPhrase=setTimeout(()=>{
            if(this.utterance===msg && !this.paused){this.index++; this.speak();}
          },question?480:scene.title===this.scenes[this.index+1].title?130:290);
        } else { this.stop(); this.done=true; this.querySelector('[data-play]').textContent='再听一遍'; }
      };
      msg.onerror=()=>{if(this.utterance===msg){this.stop();status.textContent='语音未能播放。请检查设备语音设置，或选择本地录音；文字解析仍可查看。';}};
      try { synth.speak(msg); } catch { msg.onerror(); }
    }
  }
  customElements.define('study-explainer',StudyExplainer);
}
