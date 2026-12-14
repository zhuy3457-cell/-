// A model owns only its geometry. Practice state, grading and navigation stay in app.js.
const figureGroups = {math:mathFigures,biology:biologyFigures,geography:geographyFigures,history:historyFigures};
const figureByQuestion = new Map();
const figureByKey = new Map();
for (const [subject,groups] of Object.entries(figureGroups)) {
  for (const group of groups) {
    figureByKey.set(group.key,{...group,subject});
    for (const id of group.ids) {
      if (figureByQuestion.has(id)) throw new Error('重复的互动图 '+id);
      figureByQuestion.set(id,figureByKey.get(group.key));
    }
  }
}
function questionFigure(q,answered=false){
  if (!figureByQuestion.has(q.id)) return '';
  return '<study-figure data-id="'+esc(q.id)+'"'+(answered?' data-answered':'')+'></study-figure>';
}
let figureSerial = 0;
const figureValue = (c,n)=>c.format?.(n) ?? c.labels?.[n] ?? String(n)+(c.unit??'');
const figureStep = (c,n)=>Number(Math.max(c.min,Math.min(c.max,
  c.min+Math.round((n-c.min)/c.step)*c.step)).toFixed(6));
const figureChoices = c=>c.labels && c.min===0 && c.max<=3 && c.step===1;

if (typeof customElements!=='undefined') customElements.define('study-figure',class extends HTMLElement {
  connectedCallback(){
    const q=questionById.get(this.dataset.id);
    const group=figureByQuestion.get(q?.id);
    if (!group || this.model) return;
    const uid='fig'+(++figureSerial);
    const model=this.model=group.setup(q,this.hasAttribute('data-answered'),uid);
    this.innerHTML=`<div class="fig-top"><strong>${esc(group.title)}</strong>
      <div><button type="button" class="fig-play">▶ 播放</button>
      <button type="button" class="fig-reset">复位</button></div></div>
      <p class="fig-hint" id="${uid}-hint">${esc(model.hint)}</p>
      <svg class="fig-stage" role="img" aria-label="${esc(group.title)}" aria-describedby="${uid}-hint ${uid}-caption" viewBox="${model.viewBox??'0 0 360 220'}"></svg>
      <p class="fig-caption" id="${uid}-caption"></p>
      <div class="fig-tools">${model.controls.map((c,i)=>`<div class="fig-control">
        ${figureChoices(c)
        ? `<span>${esc(c.label)}</span><div class="fig-options">${c.labels.map((text,n)=>`<button type="button" data-index="${i}" data-choice="${n}">${esc(text)}</button>`).join('')}</div>`
        : `<label for="${uid}-${i}">${esc(c.label)}</label>
          <input type="range" id="${uid}-${i}" data-index="${i}" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.value}">
          <span class="fig-value" aria-hidden="true"></span>`}
      </div>`).join('')}</div>`;
    this.stage=this.querySelector('svg');
    this.caption=this.querySelector('.fig-caption');
    this.play=this.querySelector('.fig-play');
    this.rows=[...this.querySelectorAll('.fig-control')];
    this.play.onclick=()=>this.request ? this.pause() : this.animateModel();
    this.querySelector('.fig-reset').onclick=()=>this.resetFigure();
    this.querySelector('.fig-tools').addEventListener('input',event=>{
      const input=event.target;
      this.adjust(+input.dataset.index,Number(input.value));
    });
    this.querySelectorAll('[data-choice]').forEach(button=>{
      button.onclick=()=>this.adjust(+button.dataset.index,+button.dataset.choice);
    });
    if (model.drag) {
      this.stage.classList.add('fig-drag');
      const move=e=>{
        if (!this.stage.hasPointerCapture(e.pointerId)) return;
        const matrix=this.stage.getScreenCTM();
        if (!matrix) return;
        const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
        const next=model.drag(point.x,point.y,this.values);
        if (next) this.draw(next.map((n,i)=>figureStep(model.controls[i],n)));
      };
      this.stage.onpointerdown=e=>{
        if (e.button!==0 || !e.isPrimary) return;
        this.pause(true);
        this.stage.setPointerCapture(e.pointerId);
        move(e);
      };
      this.stage.onpointermove=move;
    }
    this.resetFigure();
  }
  disconnectedCallback(){this.pause();}
  resetFigure(){
    this.pause(true);
    this.draw(this.model.controls.map(c=>c.value));
  }
  adjust(i,n){
    this.pause(true);
    const next=[...this.values];
    next[i]=n;
    this.draw(next);
  }
  draw(values){
    this.values=values;
    const {svg,caption}=this.model.draw(values);
    this.stage.innerHTML=svg;
    this.caption.textContent=caption;
    this.rows.forEach((row,i)=>{
      const c=this.model.controls[i],n=figureStep(c,values[i]);
      if (figureChoices(c)) {
        row.querySelectorAll('button').forEach(btn=>btn.setAttribute('aria-pressed',String(+btn.dataset.choice===n)));
      } else {
        const input=row.querySelector('input'),label=figureValue(c,n);
        input.value=n;
        input.setAttribute('aria-valuetext',label);
        row.querySelector('.fig-value').textContent=label;
      }
    });
  }
  pause(clear=false){
    if (this.request) cancelAnimationFrame(this.request);
    this.request=0;
    if (clear) this.elapsed=0;
    if (this.play) this.play.textContent=this.elapsed?'▶ 继续':'▶ 播放';
  }
  animateModel(){
    if (!this.elapsed) this.initialValues=this.values;
    const start=performance.now()-this.elapsed;
    this.play.textContent='Ⅱ 暂停';
    let previous=-Infinity;
    const tick=now=>{
      this.elapsed=Math.max(0,now-start);
      const t=Math.min(1,this.elapsed/this.model.duration);
      if (now-previous>=32 || t===1) {
        this.draw(this.model.frame(t,this.initialValues));
        previous=now;
      }
      if (t===1) this.pause(true);
      else this.request=requestAnimationFrame(tick);
    };
    this.request=requestAnimationFrame(tick);
  }
});

function figureEntry(subject){
  if (subject && !Object.hasOwn(figureGroups,subject.id)) return '';
  const groups=subject?figureGroups[subject.id]:Object.values(figureGroups).flat();
  const count=groups.reduce((sum,g)=>sum+g.ids.length,0);
  return `<a class="figure-entry" href="#figures${subject?'/'+subject.id:''}">
    <svg viewBox="0 0 56 46" aria-hidden="true">
      <path d="M6 39L22 6L49 39Z" fill="#d3e8ff" stroke="#306abb" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M6 39L38 23" stroke="#8260b9" stroke-width="2.6" stroke-dasharray="4 3"/>
      <circle cx="22" cy="6" r="5" fill="#ffae32" stroke="#fff" stroke-width="2"/><circle cx="38" cy="23" r="5" fill="#258a7e" stroke="#fff" stroke-width="2"/>
    </svg>
    <span><strong>互动图实验室</strong><small>${subject?subject.name:'数学 · 生物 · 地理 · 历史'}　${count} 题</small></span>
    <b>动手试试 ›</b></a>`;
}
function figureLibrary(subject){
  const active=Object.hasOwn(figureGroups,subject)?subject:'';
  const tabs=['',...Object.keys(figureGroups)].map(id=>`<a href="#figures${id?'/'+id:''}" ${active===id?'aria-current="page"':''}>${id?activeSubjectById.get(id).name:'全部'}</a>`).join('');
  const cards=[...figureByKey.values()].filter(g=>!active || g.subject===active).map(group=>{
    const q=questionById.get(group.ids[0]);
    const model=group.setup(q,false,'sample-'+group.key);
    const {svg}=model.draw(model.controls.map(c=>c.value));
    const name=activeSubjectById.get(group.subject).name;
    const key='figures/'+group.key;
    const pending=resumablePractice('practice')?.key===key;
    return `<article class="fig-card">
      <svg class="fig-stage" aria-hidden="true" viewBox="${model.viewBox??'0 0 360 220'}">${svg}</svg>
      <div class="fig-card-title"><h2>${esc(group.title)}</h2><span>${name} · ${group.ids.length} 题</span></div>
      <p>${esc(group.description)}</p>
      ${startButton(key,pending?'继续练习':'开始练习','primary','pencil','#figures'+(active?'/'+active:''))}
      <details><summary>选择单题</summary>${group.ids.map((id,i)=>`<a href="#figure/${id}">${i+1}. ${esc(questionById.get(id).prompt)}</a>`).join('')}</details>
    </article>`;
  }).join('');
  return pageHead('互动图实验室','选一组题，拖动图形或播放演示。复位后按原题条件作答。',homeLink)+
    '<nav class="fig-tabs" aria-label="按学科筛选">'+tabs+'</nav><div class="fig-grid">'+cards+'</div>';
}
function figurePreview(id){
  const q=questionById.get(id),g=figureByQuestion.get(id);
  if (!q || !g) return figureLibrary();
  return `<section class="quiz"><a class="crumb" href="#figures/${g.subject}">返回互动图实验室</a>
    <article class="question">${readingMaterial(q,true)}<h1>${esc(q.prompt)}</h1>${questionFigure(q)}
    ${q.options?'<ol class="record-options" type="A">'+q.options.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>':''}
    ${startButton('search-question/'+id,'练习这题','primary','pencil','#figures/'+g.subject)}</article></section>`;
}
