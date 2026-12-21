// Progress is a projection of existing attempts. A practice key freezes the selected
// positions so a changed recommendation cannot alter an unfinished exercise.
const mathAtlas = (() => {
  const nodes=new Map(), owners=new Map(), units=new Map();
  for (const item of atlasData) {
    const unit=item.unit.match(/\d+/)[0];
    const ids=[...item.questions.map(q=>q.id),...(mathLinks[item.id]||[])];
    const node={...item,ids,unitId:unit};
    nodes.set(item.id,node);
    for (const id of ids) owners.set(id,node);
    if (!units.has(unit)) units.set(unit,[]);
    units.get(unit).push(node);
  }
  const url=n=>'#atlas/'+n.id;
  const label=['未开始','练习中','待巩固','已掌握'];
  function snapshot(){
    const last=new Map();
    for(const a of state.attempts){
      if(!owners.has(a.id)) continue;
      const b=last.get(a.id);
      if(!b || a.date>b.date || (a.date===b.date && (a.time||0)>=(b.time||0))) last.set(a.id,a);
    }
    const marks=new Map();
    for(const n of nodes.values()){
      const wrong=n.ids.filter(id=>last.get(id)?.ok===false);
      const right=n.ids.filter(id=>last.get(id)?.ok).length;
      marks.set(n.id,{wrong,right,stage:wrong.length?2:right>=3?3:right?1:0});
    }
    return {last,marks};
  }
  function plan({marks,last},today=dateKey()){
    const ranked=[...nodes.values()].map((n,i)=>{
      const m=marks.get(n.id);
      const recent=Math.max(...m.wrong.map(id=>last.get(id).time||0),0);
      const touched=n.ids.some(id=>last.get(id)?.date===today);
      return {n,m,i,recent,touched};
    });
    const priority=x=>x.m.stage===2?0:x.m.stage===1?1:x.m.stage===0?2:3;
    ranked.sort((a,b)=>priority(a)-priority(b)||b.recent-a.recent||a.touched-b.touched||a.i-b.i);
    const steps=[];
    function push(n,why){
      if(steps.length<3 && !steps.some(s=>s.n===n)) steps.push({n,why});
    }
    for(const {n,m} of ranked){
      const weak=n.pre.find(id=>marks.get(id)?.stage===2);
      if(weak) push(nodes.get(weak),'先补基础');
      push(n,['学新知识','接着练','订正错题','回顾一下'][m.stage]);
      if(steps.length===3) break;
    }
    return steps;
  }
  function selection(n,snap,limit=3,except=''){
    const {last,marks}=snap;
    const fresh=n.questions.filter(q=>!last.has(q.id)).map(q=>q.id);
    const old=n.ids.filter(id=>last.get(id)?.ok).sort((a,b)=>(last.get(a).time||0)-(last.get(b).time||0));
    // Prefer questions outside the active quiz for remediation.
    const queued=new Set(except && state.session ? state.session.ids.slice(state.session.index+1) : []);
    const pool=[...marks.get(n.id).wrong,...fresh,...old].filter(id=>id!==except);
    const ids=pool.sort((a,b)=>queued.has(a)-queued.has(b)).slice(0,limit);
    return ids.map(id=>n.ids.indexOf(id)).sort((a,b)=>a-b).join('-');
  }
  const pending=()=>Object.values(state.practiceArchive).filter(s=>s.key.startsWith('lab/atlas/')&&canResumePractice(s));
  function returnLinks(){
    const other=[...new Set([state.session,savedOrdinaryPractice(),...pending(),resumablePractice('mistakes')])]
      .filter(canResumePractice);
    if(!other.length) return '';
    return '<div class="atlas-resume">'+other.map(s=>'<a class="crumb" href="'+resumeHref(s)+'">继续 · '+esc(s.label)+'（第 '+(s.index+1)+' 题）</a>').join('')+'</div>';
  }
  function exercise(n,subset,text,style='primary'){
    const key='atlas/'+n.id+'/'+subset;
    return startButton(key,savedLabPractice(key)?'继续这组练习':text,style);
  }
  function entry(){
    const snap=snapshot(), first=plan(snap)[0];
    return '<a class="atlas-entry" href="#atlas"><span class="subject-icon violet">'+icon('math')+'</span><span><strong>数学知识地图</strong><small>今日建议 · '+first.why+'　'+esc(first.n.name)+'</small></span><b>查看路线</b></a>';
  }
  function item(n,snap){
    const m=snap.marks.get(n.id);
    return '<a class="atlas-node stage-'+m.stage+'" href="'+url(n)+'"><strong>'+esc(n.name)+'</strong><span>'+
      label[m.stage]+' · '+(m.wrong.length?m.wrong.length+' 题待巩固':'答对 '+m.right+' / '+n.ids.length+' 题')+'</span></a>';
  }
  function list(unit,snap,query=''){
    const groups=new Map();
    const key=query.toLowerCase().trim();
    const pool=key?[...nodes.values()]:units.get(unit);
    for(const n of pool){
      if(key && ![n.name,n.section,n.unit,...n.questions.map(q=>q.prompt)].some(s=>s.toLowerCase().includes(key))) continue;
      const section=n.section==='本章综合'?n.unit+' · 综合':n.section;
      if(!groups.has(section)) groups.set(section,[]);
      groups.get(section).push(item(n,snap));
    }
    if(!groups.size) return '<p role="status">没找到匹配的知识点，试试“数轴”或“角”。</p>';
    return [...groups].map(([name,tiles])=>'<h3>'+esc(name)+'</h3><div class="atlas-grid">'+tiles.join('')+'</div>').join('');
  }
  function page(id){
    const snap=snapshot();
    if(nodes.has(id)) return detail(nodes.get(id),snap);
    const steps=plan(snap);
    const unit=units.has(id)?id:steps[0].n.unitId;
    const known=[...snap.marks.values()].filter(m=>m.stage===3).length;
    return '<section class="atlas">'+pageHead('数学知识地图','苏科版 · 七年级上册 · 第 2 至 6 章',homeLink)+
      returnLinks()+
      '<section class="atlas-plan"><h2>今日路线</h2><p>优先处理错题，再接着练习。每次答题后更新建议。</p><div class="atlas-grid">'+
      steps.map(({n,why})=>'<div><a href="'+url(n)+'"><span>'+why+'</span><strong>'+esc(n.name)+'</strong></a>'+
        exercise(n,selection(n,snap),'练 3 题','secondary')+'</div>').join('')+
      '</div></section><div class="atlas-summary"><h2>已掌握 '+known+' / '+nodes.size+'</h2><a class="crumb" href="#atlas/cnm_058">试试角平分线动态图</a></div>'+
      '<p>同一知识点至少 3 道不同题最近一次答对，且没有待巩固题，就标为已掌握。包含已关联的旧题。</p>'+
      '<label class="lab-search">'+icon('search')+'<input type="search" id="atlasSearch" data-unit="'+unit+'" aria-label="搜索全部章节" placeholder="搜全部章节的知识点或新题题干" maxlength="65"></label>'+
      '<nav class="atlas-tabs" aria-label="数学章节">'+[...units].map(([key,arr])=>'<a '+(unit===key?'aria-current="page" ':'')+'href="#atlas/'+key+'">'+esc(arr[0].unit)+'</a>').join('')+'</nav>'+
      '<section id="atlasList">'+list(unit,snap)+'</section><ul class="reference-list">'+referenceItems(atlasSources)+'</ul></section>';
  }
  function detail(n,snap){
    const m=snap.marks.get(n.id);
    const before=n.pre.map(id=>nodes.get(id));
    const after=[...nodes.values()].filter(x=>x.pre.includes(n.id));
    const related=(title,links)=>links.length?'<div class="atlas-rel"><b>'+title+'</b>'+links.map(x=>'<a class="crumb" href="'+url(x)+'">'+esc(x.name)+'</a>').join('')+'</div>':'';
    const resume=returnLinks();
    return '<article class="atlas atlas-detail"><div class="atlas-summary"><a class="crumb" href="#atlas/'+n.unitId+'">数学知识地图 · '+esc(n.unit)+'</a>'+resume+'</div>'+
      '<h1>'+esc(n.name)+'</h1><p>'+esc(n.section)+' · '+label[m.stage]+' · 答对 '+m.right+' / '+n.ids.length+' 题</p>'+
      '<div class="actions">'+exercise(n,selection(n,snap),'推荐练习 · 3 题')+
      exercise(n,n.questions.map((q,i)=>i).join('-'),'专项练习 · '+n.questions.length+' 题','secondary')+'</div>'+
      (n.id==='cnm_058'?angleCard():'')+lessonContent(mathNotes[n.id])+
      related('可以先复习',before)+related('接下来可以学',after)+
      '<h2>按题练习</h2><p>按最新一次作答显示状态。单独练习也会计入成绩。</p>'+
      n.ids.map((id,i)=>{
        const q=questionById.get(id),a=snap.last.get(id);
        return '<div class="atlas-row"><div><b>'+(!a?'还没练':a.ok?'已答对':'待巩固')+' · '+difficultyName(q.level||'basic')+(figureByQuestion.has(id)?' · 互动图':'')+'</b><p>'+esc(q.prompt)+'</p></div>'+exercise(n,String(i),'练这题','secondary')+'</div>';
      }).join('')+'<ul class="reference-list">'+referenceItems(atlasSources)+'</ul></article>';
  }
  function feedback(q,a){
    const n=owners.get(q.id);
    if(!n)return '';
    if(a.ok) return '<a class="crumb" href="'+url(n)+'">查看知识地图 · '+esc(n.name)+'</a>';
    let note=mathNotes[n.id][1];
    const eq=v=>matchesNumber(String(a.raw),String(v));
    if(q.id==='angle-lab-1'&&eq(10))note='10° 是 ∠BOD。要从 OA 开始量，还得加上 ∠AOB 的 50°。';
    else if(q.id==='angle-lab-1'&&eq(20))note='20° 是 ∠BOC。OD 只分这个角，把它平分后再加上 50°。';
    else if(q.id==='angle-lab-2')note='只画一种位置会漏解。把 OC 挪到直线 OA 另一侧，再找一次 OD。';
    else if(q.id==='cnm_058_q1'&&eq(80))note='80° 是整个角，平分后每一份只有它的一半。';
    else if(q.id==='cnm_058_q2'&&eq(15))note='OB 在角的内部，两块角要相加。相减求出的是两块相差多少。';
    else if(!q.options&&!q.steps&&Number(q.correct)!==0&&Number.isFinite(Number(q.correct))&&eq(-Number(q.correct)))note='数值的大小对了，符号相反。'+note;
    else if(q.steps && a.fields){
      const missed=q.steps.findIndex((s,i)=>!matchesStep(s,a.fields[i]||''));
      if(missed>=0)note='先检查“'+q.steps[missed].label+'”。'+note;
    }
    return '<div class="atlas-help"><b>再看一步 · '+esc(n.name)+'</b><p>'+esc(note)+'</p><div class="actions"><a class="crumb" href="'+url(n)+'">'+(n.id==='cnm_058'?'看同侧和异侧动态图':'看例题与知识地图')+'</a>'+
      exercise(n,selection(n,snapshot(),2,q.id),'同类补练 · 2 题','secondary')+'</div></div>';
  }
  function angleCard(){
    return '<section class="atlas-angle"><div><h2>50° 和 70°，为什么有两种答案？</h2><p>∠AOB＝50°，∠AOC＝70°，OD 平分 ∠BOC。求 ∠AOD。</p>'+
      '<div class="actions"><button type="button" data-side="0" aria-pressed="true">OA 同侧</button><button type="button" data-side="1" aria-pressed="false">OA 异侧</button></div>'+
      '<div class="actions">'+[10,20,60,120].map(v=>'<button type="button" data-angle="'+v+'">'+v+'°</button>').join('')+'</div><p role="status">试一试，不计分。先看 ∠BOC 是和还是差。</p></div>'+
      '<div class="atlas-graph">'+graph(false,false)+'</div></section>'+
      '<details class="atlas-drag"><summary>拖动射线，换一组角度做实验</summary>'+questionFigure(questionById.get('angle-lab-2'))+'</details>';
  }
  function graph(opposite,solved){
 const c=opposite?-70:70,d=(50+c)/2,o=opposite?[91,155]:[86,255];
 const pt=(a,r)=>[o[0]+r*Math.cos(a*Math.PI/180),o[1]-r*Math.sin(a*Math.PI/180)];
 const label=(a,r,s,col)=>{const [x,y]=pt(a,r);return '<text x="'+x+'" y="'+y+'" fill="'+col+'" text-anchor="middle" dominant-baseline="central">'+s+'</text>'};
 const arc=(a,b,r,color)=>'<path d="M '+pt(a,r)+' A '+r+' '+r+' 0 0 0 '+pt(b,r)+'" stroke="'+color+'" fill="none" stroke-width="2.2"/>';
 let g='<g stroke-linecap="round">';
 for(const [a,r,col,l] of [[0,236,'#294454','A'],[50,opposite?165:218,'#2d6cbb','B'],[c,opposite?146:221,'#157860','C'],[d,opposite?206:198,'#c96028','D']]){
 const [x,y]=pt(a,r);g+='<line x1="'+o[0]+'" y1="'+o[1]+'" x2="'+x+'" y2="'+y+'" stroke="'+col+'" stroke-width="3" '+(l==='D'?'stroke-dasharray="7 6"':'')+'/>'+label(a,r+13,l,col)}
 g+=arc(0,50,60,'#2d6cbb')+label(24,86,'50°','#245f9e')+arc(Math.min(0,c),Math.max(0,c),112,'#157860')+label(c/2,136,'70°','#116954');
 if(solved)g+=arc(Math.min(0,d),Math.max(0,d),38,'#c96028')+label(opposite?-14:27,opposite?164:163,Math.abs(d)+'°','#b54d18');
 return '<svg role="img" viewBox="0 0 360 315" aria-label="'+(opposite?'OB 与 OC 分处 OA 两侧':'OB 与 OC 在 OA 同侧')+'，虚线 OD 平分角 BOC">'+g+'<circle cx="'+o[0]+'" cy="'+o[1]+'" r="4" fill="#233d49"/>'+label(-144,16,'O','#233d49')+'</g>'+'</svg>';
  }
  function interact(button){
    const card=button.closest('.atlas-angle');
    const switching=button.dataset.side!==undefined;
    if(switching)for(const b of card.querySelectorAll('[data-side]'))b.setAttribute('aria-pressed',String(b===button));
    const opp=card.querySelector('[data-side="1"]').getAttribute('aria-pressed')==='true';
    const n=Number(button.dataset.angle),correct=n===(opp?10:60);
    card.querySelector('.atlas-graph').innerHTML=graph(opp,correct);
    for(const b of card.querySelectorAll('[data-angle]'))b.className=b===button?(correct?'hit':'miss'):'';
    card.querySelector('[role=status]').textContent=switching?'观察 OD 的位置，再选一个角度。':correct?(opp?'答对了！∠BOC＝120°，一半是 60°。从 OB 越过 OA 后还剩 60°－50°＝10°。':'答对了！∠BOC＝70°－50°＝20°，所以 ∠AOD＝50°＋10°＝60°。再试试异侧。'):
 (opp?{20:'两条射线分居 OA 两边，这次经过 OA 的角度需要相加。',60:'这是 ∠BOD。它包含了 ∠BOA，求 ∠AOD 还要减去哪一段？',120:'这是整个 ∠BOC。OD 平分它，再想想 OA 在哪里。'}:{10:'这是 ∠BOD。题目要求从 OA 开始量，还要加上哪个角？',20:'这是 ∠BOC。先平分它，再从 OA 数到 OD。',120:'两条射线在同一侧，∠BOC 是两个已知角的差。'})[n];
  }
  return {returnLinks,nodes,owners,snapshot,plan,selection,entry,page,list,feedback,interact};
})();
