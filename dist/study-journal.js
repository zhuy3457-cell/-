// All progress here is derived from attempts. The private answer text never enters the URL.
const journal = (() => {
  const dateAt = (key,n=0) => {
    const [year,month,day]=key.split('-').map(Number);
    return new Date(year,month-1,day+n,12);
  };
  const shift = (key,n) => dateKey(dateAt(key,n));
  const short = key => Number(key.slice(5,7))+' 月 '+Number(key.slice(8))+' 日';
  const kind = key => (dateAt(key).getDay()+6)%7;
  const stage = count => count>=5 ? 3 : count>=3 ? 2 : count ? 1 : 0;
  const modes = {all:'全部结果',wrong:'答错',fixed:'订正成功',right:'答对'};
  function filters(query='',today=dateKey()){
    const params = new URLSearchParams(query);
    const clean = s=>/^\d{4}-\d\d-\d\d$/.test(s) && s>='2000-01-01' && s<=today && shift(s,0)===s ? s : '';
    const day=clean(params.get('day'));
    const week=day?'':clean(params.get('week'));
    const mode=params.get('result');
    return {day,week,result:Object.hasOwn(modes,mode)?mode:'all'};
  }
  function query({day,week,result}={}){
    const parts=[];
    if (day) parts.push('day='+day);
    else if (week) parts.push('week='+week);
    if (result && result!=='all') parts.push('result='+result);
    return parts.length?'?'+parts.join('&'):'';
  }
  function rows(){
    const last=new Map();
    return attemptReferences(state.attempts).filter(a=>isActiveQuestion(a.id))
      .sort((a,b)=>a.date.localeCompare(b.date)||(a.time??0)-(b.time??0))
      .map(a=>{
        const fixed=a.ok && last.get(a.id)===false;
        last.set(a.id,a.ok);
        return {...a,fixed};
      }).reverse();
  }
  function inScope(items,{day,week,result},subject){
    const from=week && shift(week,-6);
    return items.filter(a=>(!day || a.date===day) && (!from || (a.date>=from && a.date<=week)) &&
      (!subject || questionById.get(a.id).subject===subject) &&
      (result==='fixed'?a.fixed:result==='right'?a.ok:result==='wrong'?!a.ok:true));
  }
  function summary(items){
    return {count:new Set(items.map(a=>a.id)).size, correct:items.filter(a=>a.ok).length,
      fixed:items.filter(a=>a.fixed).length, days:new Set(items.map(a=>a.date)).size};
  }
  function garden(items,filter,subject='',today=dateKey()){
    const pivot=filter.week || filter.day || today;
    // Keep the row stable when selecting another pot, including at month/year boundaries.
    const weeks=Math.floor(Math.round((dateAt(today)-dateAt(pivot))/86400000)/7);
    const end=filter.week || shift(today,-7*weeks), begin=shift(end,-6);
    const weekRows=items.filter(a=>a.date>=begin && a.date<=end);
    const visible=filter.day?weekRows.filter(a=>a.date===filter.day):weekRows;
    const snap=summary(visible);
    const pots=Array.from({length:7},(_,i)=>{
      const key=shift(begin,i), pick=filter.day===key;
      const day=weekRows.filter(a=>a.date===key);
      const n=new Set(day.map(a=>a.id)).size;
      const label=short(key)+'，'+gardenName(kind(key))+'，'+(n?'练了 '+n+' 道不同的题':'暂无练习');
      return `<a class="garden-pot${today===key?' is-today':''}" href="${esc(historyLink(subject,1,{day:key}))}"
        aria-label="${label}" title="${label}" ${pick?'aria-current="date"':''}>
        <span>${today===key?'今天':'周'+'日一二三四五六'[dateAt(key).getDay()]}</span>
        ${gardenPlant(kind(key),stage(n))}<b>${Number(key.slice(5,7))}/${Number(key.slice(8))}</b>
        <small>${n?n+' 题':'休息'}</small></a>`;
    }).join('');
    const prev=items.some(a=>a.date<begin);
    const title=filter.day?short(filter.day)+' · '+gardenName(kind(filter.day)):end===today?'近 7 天':'这 7 天';
    const period = (target,label)=>`<a href="${esc(historyLink(subject,1,{week:target}))}">${label}</a>`;
    const actions=(prev?period(shift(end,-7),'前 7 天'):'')+
      (end!==today?period(shift(end,7)>today?today:shift(end,7),'后 7 天'):'')+
      (filter.day||!filter.week?period(end,'这 7 天'):'')+
      (filter.day||filter.week?`<a href="${historyLink(subject)}">全部日期</a>`:'');
    return `<section class="journal-garden" aria-labelledby="gardenTitle">
      <div class="garden-title"><h2 id="gardenTitle">七日花园${gardenButterfly()}</h2>
        <nav aria-label="切换花园日期">${actions}</nav></div>
      <p>每天练 1 题发芽，3 题结苞，5 题开花。同一题每天只算一次。</p>
      <div class="garden-sill"><div class="garden-strip">${pots}</div></div>
      <div class="garden-info" role="status"><strong>${title}</strong>
      <span>${visible.length?'全科共练 '+snap.count+' 道不同的题，作答 '+visible.length+' 次，订正成功 '+snap.fixed+' 次。':'这段时间还没有练习记录。'}</span></div>
      <p class="garden-tip">点花盆看当天记录。答错后再次答对，算一次订正成功。</p>
    </section>`;
  }
  function recordFilters(subject,filter){
    const period=filter.day?short(filter.day):filter.week?short(shift(filter.week,-6))+'至'+short(filter.week):'全部日期';
    return `<div class="journal-limits"><span>${period}</span>
      <nav aria-label="按答题结果筛选">${Object.entries(modes).map(([result,name])=>
        `<a href="${esc(historyLink(subject,1,{...filter,result}))}" ${result===filter.result?'aria-current="true"':''}>${name}</a>`).join('')}</nav>
      ${query(filter)||subject?'<a class="journal-clear" href="#stats">清除筛选</a>':''}</div>`;
  }
  function pocketLink(){
    const count=mistakeIds().length;
    return `<a href="${count?'#recall/wrong':'#recall'}" class="pocket-link"><svg viewBox="0 0 76 66" fill="none" stroke-linejoin="round" aria-hidden="true">
      <g transform="rotate(-13 32 30)" stroke="#77598d" stroke-width="2"><rect x="9" y="9" width="44" height="48" rx="7" fill="#d9caff"/>
      <path d="M16 19h25m-25 6h19" stroke-width="1.5" stroke-linecap="round"/></g>
      <g transform="rotate(9 42 35)" stroke-width="2"><rect x="23" y="11" width="43" height="48" rx="7" fill="#fffbf7" stroke="#544983"/>
      <path d="M45 19l3.8 7.1 8 1-5.8 5.7 1.3 8-7.3-3.7-7.2 3.7 1.3-8-5.8-5.7 8-1Z" fill="#ffda6d" stroke="#aa682c"/>
      <path d="M34 47h21m-17 5h13" stroke="#9671b4" stroke-linecap="round"/></g>
      <path d="M66 3q0 7 7 8-7 0-7 8-1-8-8-8 7-1 8-8" fill="#ffad9f" stroke="#b55669" stroke-width="1.4"/></svg>
      <span><strong>口袋复习卡</strong><small>${count?'从 '+count+' 道错题中挑一组':'先回想，再翻面核对'}</small></span></a>`;
  }
  function todayLink(){
    const today=dateKey();
    const n=new Set(state.attempts.filter(a=>a.date===today && isActiveQuestion(a.id)).map(a=>a.id)).size;
    const message=n>=5?'今天的'+gardenName(kind(today))+'开花了':n>=3?'再练 '+(5-n)+' 题就开花':n?'小苗长出来了':'第一题让种子发芽';
    return `<a class="today-plant" href="${historyLink('',1,{day:today})}">${gardenPlant(kind(today),stage(n))}
      <span><strong>七日花园</strong><small>${message}</small></span></a>`;
  }
  function finish(s){
    const tally=new Map();
    for (const a of s.answers) if (!a.ok) {
      const topic=questionById.get(a.id).topic;
      tally.set(topic,(tally.get(topic)??0)+1);
    }
    const first=[...tally].sort((a,b)=>b[1]-a[1])[0];
    const lesson=first && studyHref(first[0]);
    const text=first?'可以先回顾「'+esc(topicByKey.get(first[0]).title)+'」，这组有 '+first[1]+' 道题在这里卡住了。':'这一组全对！可以休息一下了。';
    return `<div class="journal-finish">${todayLink()}<p>${text}</p>${lesson?'<a class="crumb" href="'+esc(lesson)+'">复习知识点</a>':''}</div>`;
  }
  return {filters,query,rows,inScope,summary,garden,recordFilters,pocketLink,todayLink,finish,stage};
})();
