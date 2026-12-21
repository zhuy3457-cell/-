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
  const figure='<study-figure data-id="'+esc(q.id)+'"'+(answered?' data-answered':'')+'></study-figure>';
  const prompts=!answered && figurePrompts(q);
  if (!prompts) return figure;
  return figure+'<details class="lab-coach"><summary>'+icon('search')+'观察提示</summary>'+
    '<p>'+esc(prompts[0])+'</p><details><summary>'+icon('pencil')+'思路提示</summary>'+
    '<p>'+esc(prompts[1])+'</p></details></details>';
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
      <div><div class="fig-actions"><button type="button" class="fig-play">▶ 播放</button>
      <button type="button" class="fig-reset">复位</button></div>
      <button type="button" class="fig-expand" aria-haspopup="dialog" aria-controls="${uid}-focus">
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 8V3H8M12 3H17V8M17 12V17H12M8 17H3V12"/></svg>放大</button></div></div>
      <p class="fig-hint" id="${uid}-hint">${esc(model.hint)}</p>
      <svg class="fig-stage" role="img" aria-label="${esc(group.title)}" aria-describedby="${uid}-hint ${uid}-caption" viewBox="${model.viewBox??'0 0 360 220'}"></svg>
      <p class="fig-caption" id="${uid}-caption"></p>
      <div class="fig-tools">${model.controls.map((c,i)=>`<div class="fig-control">
        ${figureChoices(c)
        ? `<span>${esc(c.label)}</span><div class="fig-options">${c.labels.map((text,n)=>`<button type="button" data-index="${i}" data-choice="${n}">${esc(text)}</button>`).join('')}</div>`
        : `<label for="${uid}-${i}">${esc(c.label)}</label>
          <input type="range" id="${uid}-${i}" data-index="${i}" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.value}">
          <span class="fig-value" aria-hidden="true"></span>`}
      </div>`).join('')}</div>
      <dialog id="${uid}-focus" class="fig-focus" aria-labelledby="${uid}-title">
        <div class="fig-rail">
          <div class="fig-focus-head"><strong id="${uid}-title">${esc(group.title)}</strong>
            <button type="button" class="fig-close">关闭</button></div>
        </div>
      </dialog>`;
    this.stage=this.querySelector('.fig-stage');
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
    this.setupFocus();
    this.resetFigure();
  }
  setupFocus(){
    const modal=this.modal=this.querySelector('.fig-focus');
    const expand=this.querySelector('.fig-expand');
    if (!modal.showModal) {
      modal.hidden=expand.hidden=true;
      return;
    }
    const rail=modal.querySelector('.fig-rail');
    const actions=this.querySelector('.fig-actions');
    const hint=this.querySelector('.fig-hint');
    const tools=this.querySelector('.fig-tools');
    // Move the existing figure and controls together. No copy of the SVG IDs,
    // playback clock, or range values is needed for the larger view.
    expand.onclick=()=>{
      if (modal.open) return;
      this.style.minHeight=this.offsetHeight+'px';
      modal.prepend(this.stage);
      rail.append(actions,hint,this.caption,tools);
      modal.showModal();
      rail.scrollTop=modal.scrollTop=0;
    };
    modal.querySelector('.fig-close').onclick=()=>modal.close();
    modal.addEventListener('keydown',event=>{
      // Range inputs live in the quiz form. Enter must never submit an answer here.
      if (event.key==='Enter' && event.target.matches('input[type=range]')) event.preventDefault();
      event.stopPropagation();
    });
    modal.onclose=()=>{
      if (modal.open) return;
      expand.before(actions);
      modal.before(hint,this.stage,this.caption,tools);
      this.style.removeProperty('min-height');
      if (this.isConnected) expand.focus({preventScroll:true});
    };
  }
  disconnectedCallback(){
    this.pause();
    if (this.modal?.open) this.modal.close();
  }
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
// Only the subject and progress filter belong in navigation. Search text stays in this tab.
let figureQuery='';
const figureModes={all:'全部题目',fresh:'未练习',wrong:'待订正',saved:'已收藏'};
function labRoute(subject,mode){
  return '#figures'+(Object.hasOwn(figureGroups,subject)?'/'+subject:mode!=='all'?'/all':'')+
    (Object.hasOwn(figureModes,mode)&&mode!=='all'?'?mode='+mode:'');
}
function labReturn(target,fallback){
  const match=/^#figures(?:\/(all|math|biology|geography|history))?(?:\?mode=(fresh|wrong|saved))?$/.exec(target);
  return match?labRoute(match[1],match[2]||'all'):fallback;
}
function figurePracticeIds(group,subset){
  if (!subset) return group.ids;
  const parts=subset.split('-');
  if (!parts.every((s,i)=>/^(0|[1-9]\d*)$/.test(s) && Number(s)<group.ids.length &&
      (!i || Number(s)>Number(parts[i-1])))) return [];
  return parts.map(i=>group.ids[i]);
}
function validLabSession(session){
  const [prefix,kind,id,subset,...extra]=session.key.split('/');
  if (prefix!=='lab' || extra.length || subset==='') return false;
  if (kind==='search-question') {
    return subset===undefined && figureByQuestion.has(id) && session.ids.length===1 && session.ids[0]===id;
  }
  const group=kind==='atlas' && subset ? mathAtlas.nodes.get(id) : kind==='figures' && figureByKey.get(id);
  if (!group) return false;
  const ids=figurePracticeIds(group,subset);
  return ids.length>0 && ids.length===session.ids.length && ids.every((q,i)=>session.ids[i]===q);
}
function questionReturn(id,backTarget){
  if (backTarget==='#recall') return '#recall';
  const topic=topicByKey.get(questionById.get(id).topic);
  const fallback=studyHref(topic.key) || '#subject/'+topic.subject.id;
  return figureByQuestion.has(id)?labReturn(backTarget,fallback):fallback;
}
function savedLabPractice(key){
  // Prior versions put an interactive session in the ordinary slot. Finish it in place.
  const slot='lab/'+key;
  return [state.session,state.practiceArchive[slot],state.practiceArchive.practice]
    .find(s=>(s?.key===slot || s?.key===key) && canResumePractice(s));
}
function labResumeCards(){
  const sessions=new Map();
  for (const s of [state.session,...Object.values(state.practiceArchive)]) {
    if (!canResumePractice(s) || sessions.has(s.key)) continue;
    const legacy=s.key.startsWith('figures/') || (s.key.startsWith('search-question/') && s.back.startsWith('#figures'));
    if (s.key.startsWith('lab/atlas/') || (!legacy && !s.key.startsWith('lab/'))) continue;
    if (s!==state.session && !s.draftTouched && !s.answers.length && !s.selected) continue;
    sessions.set(s.key,s);
  }
  const [first,...rest]=sessions.values();
  if (!first) return '';
  const card=s=>resumeCard(!storageFailed && s.answers.length===s.index && s.draftTouched?'接着练 · 草稿已保存':'接着练',s.label,s);
  return card(first)+(rest.length?'<details class="lab-resumes"><summary>其他未完成的互动练习（'+rest.length+'）</summary>'+
    '<div class="home-resume-grid">'+rest.map(card).join('')+'</div></details>':'');
}
function figureResults(active,mode,query){
  const words=normalizeSearch(query).split(/\s+/).filter(Boolean);
  const tried=new Set(state.attempts.map(a=>a.id));
  const done=correctQuestionIds(), saved=new Set(state.favorites), wrong=new Set(mistakeIds());
  const matches={all:()=>true,fresh:id=>!tried.has(id),wrong:id=>wrong.has(id),saved:id=>saved.has(id)};
  const counts={all:0,fresh:0,wrong:0,saved:0};
  const back=labRoute(active,mode);
  const cards=[];
  for (const group of figureByKey.values()){
    if (active && group.subject!==active) continue;
    const subject=activeSubjectById.get(group.subject);
    const ids=group.ids.filter(id=>{
      const q=questionById.get(id);
      if(words.length){
        const text=normalizeSearch([subject.name,group.title,group.description,topicByKey.get(q.topic).title,
          q.prompt,q.stage,q.material,q.table?.caption].join(' '));
        if (!words.every(word=>text.includes(word))) return false;
      }
      for (const status of Object.keys(counts)) if (matches[status](id)) counts[status]++;
      return matches[mode](id);
    });
    if (!ids.length) continue;
    const selected=ids.map(id=>group.ids.indexOf(id));
    const key='figures/'+group.key+(ids.length===group.ids.length?'':'/'+selected.join('-'));
    const pending=savedLabPractice(key);
    const previewId=ids.find(id=>!done.has(id))??ids[0];
    const q=questionById.get(previewId);
    const model=group.setup(q,false,'sample-'+group.key);
    const {svg}=model.draw(model.controls.map(c=>c.value));
    const url=id=>'#figure/'+id+'?from='+(active||'all')+'&amp;mode='+mode;
    const correct=group.ids.filter(id=>done.has(id)).length;
    const items=ids.map((id,i)=>{
      const status=wrong.has(id)?'待订正':done.has(id)?'已答对':tried.has(id)?'已练习':'未练习';
      return `<a href="${url(id)}"><small>第 ${selected[i]+1} 题 · ${status}${saved.has(id)?' · 已收藏':''}</small>
        ${esc(questionById.get(id).prompt)}</a>`;
    }).join('');
    cards.push(`<article class="fig-card ${subject.tone}">
      <a class="lab-thumb" href="${url(previewId)}" aria-label="试一试${esc(group.title)}">
        <svg class="fig-stage" aria-hidden="true" viewBox="${model.viewBox??'0 0 360 220'}">${svg}</svg>
      </a>
      <div class="fig-card-title"><h2>${esc(group.title)}</h2><span>${subject.name}</span></div>
      <p>${esc(group.description)}</p>
      <div class="lab-progress"><span>本组已答对 ${correct} / ${group.ids.length}</span>
        <i aria-hidden="true"><i style="width:${100*correct/group.ids.length}%"></i></i></div>
      <div class="lab-actions"><a class="btn secondary" href="${url(previewId)}">看动图</a>
        ${startButton(key,pending?'继续练习':'练这 '+ids.length+' 题','primary','',back)}</div>
      <details><summary>选择单题（${ids.length}）</summary>${items}</details>
    </article>`);
  }
  const filters=Object.entries(figureModes).map(([id,name])=>
    `<a href="${labRoute(active,id)}" ${mode===id?'aria-current="true"':''}>${name} <b>${counts[id]}</b></a>`).join('');
  const message=words.length?'换个关键词，或清除筛选后查看全部互动题。':
    mode==='wrong'?'这里暂时没有需要订正的互动题。':mode==='saved'?'练习时点一下「收藏」，就能在这里找到这道互动题。':'当前范围内的互动题都练过了。';
  return `<nav class="lab-modes" aria-label="按练习状态筛选">${filters}</nav>
    <p class="lab-count" role="status">找到 ${cards.length} 组 · ${counts[mode]} 题</p>
    ${cards.length?'<div class="fig-grid">'+cards.join('')+'</div>':
      `<div class="lab-empty">${diaryCat}<p>${message}</p><button type="button" class="btn secondary" data-lab-clear>查看全部互动题</button></div>`}`;
}
function figureLibrary(subject,query=''){
  const active=Object.hasOwn(figureGroups,subject)?subject:'';
  const filter=new URLSearchParams(query).get('mode');
  const mode=Object.hasOwn(figureModes,filter)?filter:'all';
  const tabs=['',...Object.keys(figureGroups)].map(id=>`<a href="${labRoute(id,mode)}" ${active===id?'aria-current="page"':''}>${id?activeSubjectById.get(id).name:'全部'}</a>`).join('');
  const resume=labResumeCards();
  return `<section class="lab-page">
    ${homeLink}<div class="lab-heading">
      <div><h1>互动图实验室</h1><p>点开图形，拖一拖，再试着解题。</p></div>
      <label class="lab-search">${icon('search')}<input id="labSearch" type="search" aria-label="搜索互动题" maxlength="70"
        placeholder="搜角平分线、显微镜、丝路…" value="${esc(figureQuery)}"></label>
    </div>${resume}
    <nav class="fig-tabs" aria-label="按学科筛选">${tabs}</nav>
    <div id="labResults" data-subject="${active}" data-mode="${mode}">${figureResults(active,mode,figureQuery)}</div>
  </section>`;
}
function figurePreview(id,query=''){
  const q=questionById.get(id),g=figureByQuestion.get(id);
  if (!q || !g) return figureLibrary();
  const params=new URLSearchParams(query);
  const back=labRoute(params.get('from')??g.subject,params.get('mode')||'all');
  const pending=savedLabPractice('search-question/'+id);
  const action=pending?(pending.answers.length?'查看本题反馈':'继续这题'):'练习这题';
  return `<section class="quiz"><a class="crumb" href="${back}">返回互动图实验室</a>
    <article class="question">${readingMaterial(q,true)}<h1>${esc(q.prompt)}</h1>${questionFigure(q)}
    ${q.options?'<ol class="record-options" type="A">'+q.options.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>':''}
    <div class="actions">${favoriteButton(id)}${startButton('search-question/'+id,action,'primary','pencil',back)}</div></article></section>`;
}
