// Self-check decks are deliberately tab-local. Only an explicit practice action
// may enter a scored session. No rating is written to the exercise or sync data.
const pocketDecks = (() => {
  const size=8;
  const labels={wrong:'待订正',saved:'已收藏',recent:'最近作答',starter:'基础精选'};
  const seeds=[
    ['dict-upper-sea-islands','jiezishu-syllables','dict-upper-analects-think','reading-2','dict-upper-crane-sky','classic-1','dict-upper-tongguan-cloud','wholebook-1'],
    ['rational-2','geometry-3','equation-1','algebra-2','equation-2','rational-calc-1','geometry-2','math-monomial-coefficient-degree-1'],
    ['daily-3','present-1','daily-1','continuous-1','present-3','daily-2','continuous-2','prepositions-3'],
    ['relation-1','self-3','learning-1','relation-2','self-1','learning-2','relation-3','self-2'],
    ['early-1','qinhan-2','early-3','chronology-1','qinhan-1','early-2','qinhan-3','hist-map-early-dayu-drainage'],
    ['earth-1','climate-1','earth-3','population-1','climate-3','earth-2','climate-2','geo-124-development-groups'],
    ['cells-1','ecosystem-1','plants-1','cells-2','ecosystem-2','cells-3','ecosystem-3','plants-3']
  ];
  const featured=seeds[0].flatMap((_,i)=>seeds.map(row=>row[i]));
  const rounds=new Map();
  let source='',subject='';
  const slot=()=>source+'/'+subject;
  function pools(){
    const recent=state.attempts.slice().reverse().sort((a,b)=>b.date.localeCompare(a.date) || (b.time??0)-(a.time??0));
    return {
      wrong:orderMistakes(mistakeIds()),
      saved:[...new Set(favoriteIds().reverse())],
      recent:[...new Set(recent.map(a=>a.id).filter(isActiveQuestion))],
      starter:featured.filter(isActiveQuestion)
    };
  }
  const filter=ids=>subject ? ids.filter(id=>questionById.get(id).subject===subject) : ids;
  function deal(pool,offset=0,ids=pool.slice(offset,offset+size)){
    const round={offset,ids,queue:ids.slice(),back:false,repeated:new Set(),later:new Set()};
    rounds.set(slot(),round);
    return round;
  }
  function current(pool){
    const round=rounds.get(slot());
    if (!round || !round.ids.length) return deal(pool);
    // A synced correction or removed bookmark must never remain in that source.
    const available=new Set(pool);
    const keep=id=>available.has(id);
    if (round.ids.every(keep)) return round;
    if (!keep(round.queue[0])) round.back=false;
    round.ids=round.ids.filter(keep);
    round.queue=round.queue.filter(keep);
    round.repeated=new Set([...round.repeated].filter(keep));
    round.later=new Set([...round.later].filter(keep));
    return round.ids.length ? round : deal(pool);
  }
  const control=(action,title,style='secondary',value='')=>
    '<button type="button" class="btn '+style+'" data-recall="'+action+'" data-value="'+esc(value)+'">'+title+'</button>';
  const badge=`<svg viewBox="0 0 72 62" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8" aria-hidden="true">
    <g transform="rotate(-12 33 32)" stroke="#358583"><rect x="7" y="8" width="46" height="40" rx="6" fill="#86dfc7"/>
      <path d="M13 15H39M13 20H32" stroke="#f5ffff"/></g>
    <g transform="rotate(8 40 30)" stroke="#3878ae"><rect x="17" y="14" width="47" height="38" rx="6" fill="#fff"/>
      <path d="M17 25H64" stroke="#bdddf7"/><circle cx="24" cy="20" r="1.3" fill="#3878ae"/>
      <path d="M23 33H39M23 39H34" stroke="#77acd7"/>
      <path d="M48 28l3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" fill="#ffdf77" stroke="#bd8231"/></g>
    <path d="M56 3v7m-3.5-3.5h7M10 46v9m-4.5-4.5h9" stroke="#359982" stroke-width="2.5"/>
  </svg>`;
  function toolbar(lists){
    const tabs=Object.entries(labels).map(([id,name])=>
      '<button type="button" data-recall="source" data-value="'+id+'" aria-pressed="'+(source===id)+'">'+name+
      ' <b>'+filter(lists[id]).length+'</b></button>').join('');
    const subjects=[{id:'',name:'全部学科'},...activeSubjects].map(s=>
      '<button type="button" data-recall="subject" data-value="'+esc(s.id)+'" aria-pressed="'+(subject===s.id)+'">'+esc(s.name)+'</button>').join('');
    return homeLink+'<header class="rc-header">'+badge+'<div><h1>口袋复习卡</h1>'+
      '<p>每组最多 8 张。翻卡自评不计分，错题需正式答对才算订正。</p></div></header>'+
      '<div class="rc-tabs" role="group" aria-label="卡片来源">'+tabs+'</div>'+
      '<div class="rc-subjects" role="group" aria-label="复习学科">'+subjects+'</div>';
  }
  function front(q){
    const choices=q.options?'<ol class="rc-options" type="A">'+q.options.map(option=>'<li>'+esc(option)+'</li>').join('')+'</ol>':'';
    const fields=q.steps?'<ol class="rc-steps">'+q.steps.map(step=>'<li>'+esc(step.label)+'　____ '+esc(step.unit||'')+'</li>').join('')+'</ol>':'';
    return readingMaterial(q,true)+'<h2 class="rc-prompt">'+esc(q.prompt)+'</h2>'+questionFigure(q)+choices+fields;
  }
  function answerText(q){
    if (q.steps) return '<ol>'+q.steps.map(step=>'<li>'+esc(step.label)+'　<strong>'+esc(step.answer)+
      (step.unit?' '+esc(step.unit):'')+'</strong></li>').join('')+'</ol>';
    const index=q.options?.indexOf(q.correct)??-1;
    return '<strong>'+(index>=0?String.fromCharCode(index+65)+'　':'')+esc(q.correct)+'</strong>';
  }
  function back(q){
    return '<div class="rc-result"><h2>参考答案</h2>'+answerText(q)+'</div>'+
      '<details class="rc-original"><summary>回看原题</summary>'+front(q)+'</details>'+
      answerExplanation(q,null);
  }
  function study(round){
    const {ids,queue,repeated}=round;
    const id=queue[0],q=questionById.get(id),topic=topicByKey.get(q.topic);
    const done=ids.length-queue.length;
    const progress='<div class="rc-progress" role="status">已过 '+done+' / '+ids.length+' 张'+
      '<progress max="'+ids.length+'" value="'+done+'" aria-label="本组进度"></progress>'+
      (repeated.has(id)?'再想一次':'还剩 '+queue.length+' 张')+'</div>';
    const choice=round.back?
      control('again','再想一次')+control('got',icon('check')+'想起来了','primary'):
      control('reveal',icon('layers')+'翻开答案','primary');
    return progress+'<article class="rc-card'+(round.back?' rc-back':'')+'" tabindex="-1" aria-label="'+(round.back?'答案与解析':'复习题')+'">'+
      '<div class="rc-topic">'+icon(topic.subject.icon)+esc(topic.subject.name)+'<span>'+esc(topic.title)+'</span></div>'+
      (round.back?back(q):front(q))+
      '<div class="rc-controls">'+choice+'</div>'+
      (round.back?'<p class="rc-hint">选「再想一次」，这张卡会排到本组最后。</p>'+
        (repeated.has(id)?control('later','先放一放，稍后再练','rc-link'):''):'')+'</article>';
  }
  function canStart(id){
    const current=savedOrdinaryPractice();
    return !current || current.key==='search-question/'+id || figureByQuestion.has(id);
  }
  function summary(round,pool){
    const {ids,repeated,later,offset}=round;
    const retry=ids.filter(id=>repeated.has(id));
    const items=ids.map(id=>{
      const q=questionById.get(id),name=activeSubjectById.get(q.subject).name;
      const label=later.has(id)?'稍后再练':repeated.has(id)?'回想后记起':'一遍想起';
      const practice=canStart(id)?control('practice','正式练这题','secondary',id):
        '<a class="btn secondary" href="'+resumeHref(savedOrdinaryPractice())+'">先继续未完练习</a>';
      return '<details class="rc-review"><summary><span>'+esc(name)+' · '+label+'</span>'+esc(q.prompt)+'</summary>'+
        '<div class="rc-result">'+answerText(q)+'</div>'+answerExplanation(q,null)+
        '<div class="rc-controls">'+practice+lessonLink(q.topic)+'</div></details>';
    }).join('');
    const another=offset+size<pool.length;
    return '<article class="rc-card rc-finish" tabindex="-1" aria-label="本组回顾">'+
      '<div class="rc-topic">'+icon('check')+'本组回顾</div><h2>翻过了 '+ids.length+' 张卡</h2>'+
      '<p>一遍想起 '+(ids.length-retry.length)+' 张 · 回想后记起 '+(retry.length-later.size)+' 张 · 稍后再练 '+later.size+' 张</p>'+
      '<div class="rc-controls">'+(retry.length?control('retry','再看这 '+retry.length+' 张'):'')+
      control(another?'next':'reset',another?'下一组':offset?'从头复习':'再来一遍','primary')+'</div>'+
      '<p class="rc-hint">展开卡片，再看解析或正式练习。</p>'+items+'</article>';
  }
  function emptyDeck(){
    const message=subject?'这门学科暂时没有「'+labels[source]+'」卡片。':
      source==='wrong'?'暂时没有待订正的题。':source==='saved'?'做题时点一下收藏，就能在这里复习。':'还没有作答记录。';
    return '<article class="rc-card rc-empty" tabindex="-1">'+badge+'<h2>'+message+'</h2>'+
      '<div class="rc-controls">'+(subject?control('subject','全部学科'):'')+
      control('source','试试基础精选','primary','starter')+'</div></article>';
  }
  function page(){
    const entry=/^#recall\/(wrong|saved|recent|starter)$/.exec(location.hash);
    if (entry) {
      source=entry[1];
      subject='';
      history.replaceState(null,'','#recall');
    }
    const lists=pools();
    if (!source) source=Object.keys(labels).find(key=>lists[key].length) || 'starter';
    const pool=filter(lists[source]),round=current(pool);
    const content=!round.ids.length?emptyDeck():round.queue.length?study(round):summary(round,pool);
    return '<section class="rc-page">'+toolbar(lists)+content+
      '<p class="rc-note">本组翻卡进度只留在当前页面，刷新后重新开始。</p></section>';
  }
  function handle(button){
    const {recall:action,value}=button.dataset;
    let focus='.rc-card';
    if (action==='source' && Object.hasOwn(labels,value)) {
      source=value;
      focus='[data-recall="source"][aria-pressed="true"]';
    } else if (action==='subject' && (!value || activeSubjectById.has(value))) {
      subject=value||'';
      focus='[data-recall="subject"][aria-pressed="true"]';
    } else {
      if (!source) return;
      const pool=filter(pools()[source]),round=current(pool);
      const id=round.queue[0];
      if (action==='reveal' && id && !round.back) round.back=true;
      else if (id && round.back && (action==='got' || action==='again' || (action==='later' && round.repeated.has(id)))) {
        round.queue.shift();
        if (action==='again') { round.repeated.add(id); round.queue.push(id); }
        if (action==='later') round.later.add(id);
        round.back=false;
      } else if (!id && round.ids.length) {
        if (action==='reset') deal(pool);
        else if (action==='next') deal(pool,round.offset+size<pool.length?round.offset+size:0);
        else if (action==='retry') {
          const ids=round.ids.filter(item=>round.repeated.has(item));
          if (ids.length) deal(pool,round.offset,ids);
        } else if (action==='practice' && round.ids.includes(value) && canStart(value)) {
          start('search-question/'+value,'#recall');
          return;
        }
      }
    }
    render();
    const element=app.querySelector(focus);
    element?.focus({preventScroll:true});
    element?.scrollIntoView({block:focus==='.rc-card'?'start':'nearest'});
  }
  return {page,handle};
})();
function recallPage(){ return pocketDecks.page(); }
function handleRecall(button){ pocketDecks.handle(button); }
