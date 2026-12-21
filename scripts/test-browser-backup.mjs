import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {readFile, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';

const web = fileURLToPath(new URL('../dist/',import.meta.url));
const html = process.argv[2] ? await readFile(process.argv[2],'utf8') : await readFile(join(web,'index.html'),'utf8');
const sources = process.argv[2]
  ? [...html.matchAll(/<script>\n([\s\S]*?)<\/script>/g)].map(([,script])=>script)
  : await Promise.all([...html.matchAll(/<script defer src="([^"]+\.js)"><\/script>/g)].map(([,file])=>readFile(join(web,file),'utf8')));
assert.ok(sources.length);
if (process.argv[2]) assert.doesNotMatch(html,/<script\s[^>]*src=|<link rel="stylesheet"/);

function browser(fetch, saved = new Map(), scripts = sources) {
  const handlers = new Map();
  const viewEvents = [];
  const node = {innerHTML:'',addEventListener(){},focus(){},scrollIntoView(){}};
  const feedback = {
    focus:options=>viewEvents.push({type:'focus',target:'feedback',preventScroll:options?.preventScroll}),
    scrollIntoView:options=>viewEvents.push({type:'scrollIntoView',target:'feedback',block:options?.block})
  };
  const app = {innerHTML:'',querySelectorAll:()=>[],
    focus:options=>viewEvents.push({type:'focus',target:'app',preventScroll:options?.preventScroll}),
    querySelector:selector=>selector==='#feedback' && /id="feedback"/.test(app.innerHTML) ? feedback : null,
    addEventListener:(type,handler)=>handlers.set(type,handler)};
  const searchNodes = new Map(['#searchInput','#searchSubject','#searchStatus','#searchResults']
    .map(id=>[id,{innerHTML:'',value:'',scrollTop:0,querySelector:()=>null,addEventListener(){}}]));
  const context = vm.createContext({
    document:{querySelectorAll:()=>[],querySelector:selector=>selector==='#app'?app:
      selector==='#feedback'?app.querySelector(selector):searchNodes.get(selector)??node,getElementById:()=>null},
    window:{addEventListener(){},scrollTo:(x,y)=>viewEvents.push({type:'scrollTo',x,y})},location:{hash:'#home',protocol:fetch?'https:':'file:'},
    crypto:webcrypto,fetch,URLSearchParams,TextEncoder,setTimeout:()=>1,clearTimeout(){},
    localStorage:{getItem:key=>saved.get(key)??null,setItem:(key,value)=>saved.set(key,value),removeItem:key=>saved.delete(key)}
  });
  context.history = {replaceState(_state,_title,hash){context.location.hash=hash;}};
  for (const source of scripts) vm.runInContext(source,context);
  return {context, run:code=>vm.runInContext(code,context), saved, handlers, viewEvents, feedback};
}

const diary = browser();
const week = diary.run(`
  const sample = activeSubjects.find(s=>s.id==='math');
  const sampleId = topicsIn(sample)[0].questions[0].id;
  state.attempts = [
    {id:sampleId,date:'2026-12-27',ok:true},
    {id:sampleId,date:'2026-12-28',ok:true},
    {id:sampleId,date:'2027-01-03',ok:true},
    {id:sampleId,date:'2027-01-03',ok:true}
  ];
  recentStudyWeek(new Date(2027,0,3))
`);
assert.match(week,/近 7 天练习了 2 天/);
assert.match(week,/12月28日已练习/);
assert.match(week,/1月3日已练习/);
assert.match(diary.run('subjectCard(sample,correctQuestionIds())'),/已答对 1 \//);
diary.run("state.attempts.push({id:sampleId,date:'2027-01-03',ok:false})");
assert.match(diary.run('subjectCard(sample,correctQuestionIds())'),/已答对 0 \//);

const source = browser();
const payload = source.run(`
  const [a,b] = allQuestions.filter(question=>isActiveQuestion(question.id)).map(question=>question.id);
  state.attempts = [
    {id:a,ref:'restore-a',ok:false,date:'2026-11-21',time:1},
    {id:b,ref:'restore-b',ok:false,date:'2026-11-21',time:2},
    {id:b,ref:'restore-c',ok:true,date:'2026-11-22',time:3}
  ];
  state.favorites = [a,b];
  JSON.stringify(backupPayload());
`);
const target = browser();
target.context.backup = JSON.parse(payload);
assert.match(target.run('mergeBackup(backup)'),/已合并 3 条答题记录、2 道收藏题/);
assert.match(target.run('mergeBackup(backup)'),/已合并 0 条答题记录、0 道收藏题/);
const restored = JSON.parse(target.saved.get('suxue-study-v1'));
assert.equal(restored.attempts.length,3);
assert.deepEqual(restored.favorites,JSON.parse(payload).favorites);
assert.deepEqual(restored.mistakes,{[restored.favorites[0]]:{count:1,time:1}});
assert.throws(()=>target.run('mergeBackup({})'),/无法识别备份格式/);
assert.equal(target.run('state.attempts.length'),3);
console.log('浏览器备份验证通过：答题记录、收藏、错题重建、重复导入与无效文件保护。');

assert.match(target.run('historyList("",1)'),/答题明细.*#record\/restore-c\/all\/1/s);
assert.match(target.run('recordPage("restore-a","all",1)'),/本次答错.*正确答案.*再练这题/s);
assert.match(target.run('recordPage("restore-c","all",1)'),/本次答对/);
assert.match(target.run('recordPage("%","all",1)'),/找不到这条答题记录/);
assert.match(target.run('state.attempts = Array.from({length:21},(_,i)=>({id:state.favorites[0],'+
  'ref:"page-"+i,ok:true,date:"2026-11-25",time:i})); historyList("",2)'),/page-0\/all\/2.*上一页/s);

const attempts = new Map();
const bookmarks = new Map();
const events = new Set();
let duringFetch = null;
const fetchStudy = async (path, options)=>{
  if (path==='/api/study-sync') {
    if (!options) return Response.json({attempts:[...attempts.values()],next:null});
    let added = 0;
    for (const item of JSON.parse(options.body).attempts) {
      if (attempts.has(item.ref)) continue;
      attempts.set(item.ref,item);
      added++;
    }
    return Response.json({added});
  }
  assert.equal(path,'/api/study-favorites');
  if (!options) {
    duringFetch?.();
    return Response.json({favorites:[...bookmarks].filter(([,selected])=>selected).map(([id])=>id)});
  }
  const {legacy,changes} = JSON.parse(options.body);
  for (const id of legacy) if (!bookmarks.has(id)) bookmarks.set(id,true);
  for (const {id,selected,ref} of changes) if (!events.has(ref)) {
    events.add(ref);
    bookmarks.set(id,selected);
  }
  return Response.json({saved:true});
};

const tablet = browser(fetchStudy);
const second = browser(fetchStudy);
tablet.context.seed = JSON.parse(payload);
tablet.run('state.attempts=seed.attempts; state.favorites=seed.favorites;');
await tablet.run('syncStudyRecords()');
await second.run('syncStudyRecords()');
assert.deepEqual(JSON.parse(second.run('JSON.stringify(state.favorites)')),tablet.context.seed.favorites);
assert.equal(second.run('state.attempts.length'),3);
assert.match(second.run('recordPage("restore-a","all",1)'),/本次答错.*解题思路/s);

tablet.run('const removed=state.favorites.shift(); queueFavoriteChange(removed,false)');
await tablet.run('syncStudyRecords()');
await second.run('syncStudyRecords()');
assert.deepEqual(JSON.parse(second.run('JSON.stringify(state.favorites)')),tablet.context.seed.favorites.slice(1));

duringFetch = ()=>second.run('state.favorites.push(state.attempts[0].id);queueFavoriteChange(state.attempts[0].id,true)');
await second.run('syncStudyRecords()');
duringFetch = null;
assert.equal(second.run('state.favorites.length'),2);
assert.equal(second.run('Object.keys(state.favoriteChanges).length'),1);
await second.run('syncStudyRecords()');
await tablet.run('syncStudyRecords()');
assert.equal(tablet.run('state.favorites.length'),2);
assert.equal(second.run('Object.keys(state.favoriteChanges).length'),0);
console.log('两台模拟设备同步旧收藏、取消与重试通过，答题明细可打开历史题目。');

const practice = browser();
assert.equal(practice.run("allQuestions.filter(q=>isActiveQuestion(q.id) && !answerExplanation(q)).length"),0);
practice.run("const worked = allQuestions.find(q=>q.subject==='math' && q.solution?.length);"+
  "state.session={key:'test',ids:[worked.id],label:'测试',back:'#home',index:0,answers:[],selected:''};");
assert.doesNotMatch(practice.run('quizPage()'),/class="worked-solution"/);
assert.doesNotMatch(practice.run('quizPage()'),/<study-explainer/);
practice.run("state.session.answers[0]={id:worked.id,ok:true,raw:'合成答案',fields:[]};");
assert.match(practice.run('quizPage()'),/正确(?:答案|结果).*<section class="worked-solution"><h2>解题思路与步骤<\/h2>.*<ol>/s);
assert.match(practice.run('quizPage()'),/语音讲解.*<study-explainer/s);
practice.run('state.session.index=1;');
assert.match(practice.run('quizPage()'),/本组答题回顾.*解题思路与步骤/s);
for (const id of ['classroom-u4-welcome-reading-1','chinese-weekend-two-review-1','geo-124-weather-day']) {
  const html = practice.run('answerExplanation(questionById.get('+JSON.stringify(id)+'))');
  assert.match(html,/<h2>解题思路<\/h2><p class="solution-overview">.+<\/p>/s);
  assert.doesNotMatch(html.split('<details class="explanation-clip"')[0],/<details/);
}
assert.match(practice.run('answerExplanation(questionById.get("history-qin-han-evidence-6"))'),/沿箭头读年代/);
console.log('全科答后思路覆盖，数学步骤、知识题解释、默写提示和讲评配图已验证。');

const animated = practice.run('questionById.get("bio-summary-cell-division")');
assert.equal(animated.answerFrames.length,3);
assert.match(practice.run('answerExplanation(questionById.get("bio-summary-cell-division"))'),/播放动画.*下一步/);
assert.match(practice.run('answerExplanation(questionById.get("geo-124-weather-day"))'),/气温|观测值/);
if (process.argv[2]) {
  for (const frame of animated.answerFrames) assert.match(frame.src,/^data:image\/webp;base64,/);
}
console.log('答后图片和三步动画已验证。');

const repair = browser();
repair.run("const targetMap=questionById.get('geo-daily-arrow-orientation');"+
  "state.attempts=[{id:targetMap.id,ref:'saved-map-attempt',ok:false,date:'2026-11-25',time:1}];"+
  "state.session={key:'test',ids:[targetMap.id],label:'测试',back:'#home',index:0,answers:[],selected:''};");
const renderedMap = /<details class="reading-material" open[^>]*>.*<img [^>]*alt="指北箭头朝图面右方/s;
assert.match(repair.run('quizPage()'),renderedMap);
assert.match(repair.run('recordPage("saved-map-attempt","all",1)'),renderedMap);
assert.match(repair.run("readingMaterial(questionById.get('math-midterm-4-6'),true)"),/role="img".*数轴|<figure class="number-line"/);
assert.match(repair.run("readingMaterial(questionById.get('hard-bio-seed-rate-controls'),true)"),/<table><caption>萝卜种子的四组观察记录/);
if (process.argv[2]) assert.match(repair.run('quizPage()'),/src="data:image\/webp;base64,/);
console.log('校园地图在作答前和旧记录中均展开，结构化数轴和观察表正常。');

const worksheet = browser();
assert.match(worksheet.run("englishClassroomPage('unit-5',new Set(),null)"),
  /Grammar · 7 题.*Integration 1 · 12 题.*Integration 2 · 5 题.*练整卷/s);
worksheet.run("start('topic/classroom-u5-grammar-integration')");
assert.equal(worksheet.run('state.session.ids.length'),24);
assert.match(worksheet.run('quizPage()'),/Grammar 第 1 题.*<h1>一块奶酪<\/h1>/s);
assert.match(worksheet.run("englishClassroomPage('unit-5',new Set(),questionById.get(state.session.ids[0]))"),
  /Grammar–Integration 默写卷.*继续练习/s);
worksheet.run("state.session.index=6; location.hash='#home'");
assert.match(worksheet.run('quizPage()'),/① we should get ② our class party/);
worksheet.run("start('review-section/classroom-u5-grammar-integration/integration-2')");
assert.equal(worksheet.run('state.session.ids.length'),5);
assert.match(worksheet.run('quizPage()'),/Integration 2 第 1 题.*<h1>馅饼（名词）<\/h1>/s);
worksheet.run("start('search-question/geo-daily-grid-increasing-degrees')");
assert.match(worksheet.run('quizPage()'),/<img [^>]+alt="北向箭头朝上.*查看图中数据.*40°、30°、20°/s);
assert.doesNotMatch(worksheet.run('quizPage()'),/解题思路/);
console.log('Unit 5 原卷分组、题号与填空顺序，以及经纬网图的文字读图数据已验证。');

const recitation = browser();
const courseKey = 'civics-midterm-recitation';
const draftKey = 'suxue-short-answer-'+courseKey+'-priorities';
const renderDrafts = () => recitation.run("shortAnswerSection(courseByKey.get('"+courseKey+"').shortAnswers,'"+courseKey+"')");
assert.equal([...renderDrafts().matchAll(/data-short-answer-draft=/g)].length,4);
assert.match(recitation.run("courseDetail(courseByKey.get('"+courseKey+"'),activeSubjectById.get('civics'))"),/data-short-answer-jump/);
const draftField = {id:draftKey,dataset:{shortAnswerDraft:draftKey},value:'先完成报告\n</textarea>再练演讲'};
recitation.handlers.get('input')({target:draftField});
assert.equal(recitation.saved.get(draftKey),draftField.value);
assert.match(renderDrafts(),/先完成报告\n&lt;\/textarea&gt;再练演讲/);
assert.doesNotMatch(recitation.run('JSON.stringify(backupPayload())'),/先完成报告/);
assert.match(recitation.run('studyBackup()'),/<input type="checkbox" id="backupDrafts"> 包含简答草稿/);
const draftBackup = JSON.parse(recitation.run('JSON.stringify(backupPayload(true))'));
assert.deepEqual(draftBackup.shortAnswerDrafts,[{key:draftKey,text:draftField.value}]);
const destination = browser();
destination.context.backup = draftBackup;
assert.match(destination.run('mergeBackup(backup)'),/已恢复 1 份简答草稿/);
assert.equal(destination.saved.get(draftKey),draftField.value);
assert.match(destination.run('mergeBackup(backup)'),/已恢复 0 份简答草稿/);
destination.saved.set(draftKey,'本机新作答');
assert.match(destination.run('mergeBackup(backup)'),/已保留本机版本/);
assert.equal(destination.saved.get(draftKey),'本机新作答');
destination.context.invalidBackup = {...draftBackup,shortAnswerDrafts:[{key:draftKey,text:'字'.repeat(4001)}]};
assert.throws(()=>destination.run('mergeBackup(invalidBackup)'),/记录有误/);
destination.context.unknownBackup = {...draftBackup,shortAnswerDrafts:[{key:'suxue-study-v1',text:'unexpected'}]};
assert.match(destination.run('mergeBackup(unknownBackup)'),/找不到的 1 条记录已跳过/);
assert.doesNotMatch(destination.saved.get('suxue-study-v1'),/unexpected/);
const filteredStats = browser();
filteredStats.run('location.hash="#stats/civics/1"');
await filteredStats.handlers.get('change')({
  target:{id:'studyBackupInput',files:[{text:async()=>JSON.stringify(draftBackup)}]}
});
assert.match(filteredStats.run('app.innerHTML'),/已恢复 1 份简答草稿/);
draftField.value = '';
recitation.handlers.get('input')({target:draftField});
assert.equal(recitation.saved.has(draftKey),false);
assert.doesNotMatch(renderDrafts(),/先完成报告/);
console.log('道法简答草稿可保存、清空、选入备份和恢复。重复导入保留本机草稿，分科记录页显示结果。');

const morning = browser();
const morningKey = 'classroom-u5-health-morning';
assert.match(morning.run("englishClassroomPage('unit-5',new Set(),null)"),/明早默写 · 8 题/);
morning.run("start('course/"+morningKey+"/"+morningKey+"-morning-dictation')");
assert.equal(morning.run('state.session.ids.length'),8);
assert.match(morning.run('quizPage()'),/明早默写 第 1 题.*<h1>他不爱吃甜食/s);
morning.run('state.session.index=7');
assert.match(morning.run('quizPage()'),/明早默写 第 8 题.*\[six\]/s);
assert.doesNotMatch(morning.run('quizPage()'),/完整参考句/);
morning.run("state.session.answers[7]={ok:true,fields:['How many bottles'],raw:'How many bottles'}");
assert.match(morning.run('quizPage()'),/完整参考句.*How many bottles of juice does Amy buy\?/s);
console.log('Unit 5 明早默写按原题顺序呈现，完整参考句在答后显示。');

const daily = browser();
daily.run(`
  const practiceDate = '2026-11-28';
  const priorDate = '2026-11-27';
  const termIds = term => activeSubjects.flatMap(subject=>topicsIn(subject,term)
    .flatMap(topic=>topic.questions.map(question=>question.id)));
  const subjectOf = id => questionById.get(id).subject;
  const [wrong, recovered, anotherWrong] = activeSubjects
    .map(subject=>topicsIn(subject,'上').flatMap(topic=>topic.questions)[0]?.id).filter(Boolean);
  state.attempts = [
    {id:wrong,ok:false,date:priorDate,time:1},
    {id:recovered,ok:true,date:priorDate,time:2},
    {id:recovered,ok:false,date:priorDate,time:1},
    {id:anotherWrong,ok:false,date:priorDate,time:1}
  ];
  const scheduled = dailyQuestions('上',practiceDate);
`);
assert.equal(daily.run('scheduled.length'),5);
assert.equal(daily.run('new Set(scheduled.map(subjectOf)).size'),5);
assert.equal(daily.run('scheduled.slice(0,2).includes(wrong) && scheduled.slice(0,2).includes(anotherWrong)'),true);
assert.equal(daily.run('scheduled.includes(recovered)'),false);
daily.run('state.attempts.push({id:wrong,ok:true,date:practiceDate,time:3});');
assert.equal(daily.run('JSON.stringify(dailyQuestions("上",practiceDate))===JSON.stringify(scheduled)'),true);
assert.equal(daily.run('dailyQuestions("下",practiceDate).length'),0);
daily.run('state.attempts=termIds("上").map(id=>({id,ok:true,date:priorDate}));');
assert.equal(daily.run('new Set(dailyQuestions("上",practiceDate)).size'),5);
daily.run('start("daily"); state.session.index=1; start("daily");');
assert.equal(daily.run('state.session.index'),1);
assert.equal(daily.run('state.session.dailyTerm'), '上');
daily.run('state.session.index=1; state.session.dailyDate="2000-01-01"; start("daily");');
assert.equal(daily.run('state.session.index'),0);
assert.equal(daily.run('state.session.dailyDate'),daily.run('dateKey()'));
console.log('七上每日练习优先选取旧错题和新题，覆盖不同学科，并正确处理续练和跨日。');

const upperOnly = browser();
upperOnly.run(`
  const hiddenTopic = 'civics-online-protection';
  const hiddenId = hiddenTopic+'-1';
  state.attempts = [{id:hiddenId,ref:'hidden-old',ok:false,date:'2026-11-27',time:1}];
  state.mistakes = {[hiddenId]:{count:1,time:1}};
  state.favorites = [hiddenId];
`);
assert.match(upperOnly.run("coursePage(activeSubjectById.get('civics'),'civics-life-responsibility')"),/珍爱生命与责任担当/);
assert.match(upperOnly.run("coursePage(activeSubjectById.get('civics'),hiddenTopic)"),/当前未开放/);
assert.equal(upperOnly.run('studyHref(hiddenTopic)'), '');
assert.equal(upperOnly.run('topicSearchIndex.some(entry=>entry.topic.term==="下")'),false);
assert.equal(upperOnly.run('courseSearchIndex.some(entry=>entry.course.term==="下")'),false);
assert.equal(upperOnly.run('questionSearchIndex.some(entry=>entry.question.id===hiddenId)'),false);
assert.doesNotMatch(upperOnly.run('mixedPage()'),/下册|data-term=/);
assert.doesNotMatch(upperOnly.run('historyList("",1)'),/hidden-old/);
assert.match(upperOnly.run('recordPage("hidden-old","all",1)'),/所属册次暂未开放/);
assert.doesNotMatch(upperOnly.run('favoritePage()+mistakePage()'),/参加活动的人数/);
upperOnly.run('start("search-question/"+hiddenId); start("mixed/all/下/5")');
assert.equal(upperOnly.run('state.session'),null);
assert.match(upperOnly.run('JSON.stringify(backupPayload())'),/hidden-old/);
assert.equal(upperOnly.run('backupPayload().favorites[0]'), 'civics-online-protection-1');
console.log('七下在课程、搜索、组卷、错题、收藏和历史明细中隐藏，已有作答和收藏仍随备份保留。');

const searchBrowser = browser();
function searchFor(query, subject = '') {
  searchBrowser.context.requestedQuery = query;
  searchBrowser.context.requestedSubject = subject;
  return searchBrowser.run(`
    searchInput.value = requestedQuery;
    searchSubject.value = requestedSubject;
    search();
    ({markup:results.innerHTML,status:searchStatus.textContent});
  `);
}
const temperature = searchFor('七上地理气温年较差');
assert.match(temperature.markup,/data-search-course="geo-temperature-year-range".*data-key="geo-temperature-year-range" data-search-action="learn"/s);
assert.equal((temperature.markup.match(/data-key="geo-temperature-year-range"/g)??[]).length,1);
assert.match(searchFor('生物 蒸腾作用').markup,/data-search-course="bio-leaf-transpiration"/);
assert.match(searchFor('政治：珍爱生命').markup,/data-search-course="civics-life-responsibility"/);
assert.match(searchFor('生物与细胞').markup,/生物与细胞/);
assert.match(searchFor('英语第三单元第44条').markup,/data-phrase-id=/);
assert.equal(searchFor('地理七下季风').markup,'');
assert.match(searchFor('地理七下季风').status,/只开放七年级上册/);
assert.match(searchFor('七上地理气温年较差','history').status,/与筛选不同/);
assert.match(searchFor('历史').markup,/data-search-course=/);
searchBrowser.run('start("course/geo-temperature-year-range/geo-temperature-year-range")');
assert.equal(searchBrowser.run('state.session.ids.length'),3);
console.log('已核对七上搜索的学科简称、连写、课文词组编号、讲解入口以及搜索后组题。');

const searchStateBefore = searchBrowser.run('JSON.stringify(backupPayload())');
function searchSnapshot() {
  return searchBrowser.run('({markup:results.innerHTML,status:searchStatus.textContent})');
}
function groupEntries(markup, group) {
  const section = markup.match(new RegExp('<section[^>]*data-search-group="'+group+'"[^>]*>([\\s\\S]*?)</section>'))?.[1] || '';
  return [...section.matchAll(/<button class="search-result option"[^>]*(?:data-search-course|data-key|data-search-question|data-phrase-id)="([^"]+)"/g)].map(match=>match[1]);
}
for (const [query,group,pageSize] of [['历史','courses',5],['数学','topics',14],['下列','questions',8],['school','phrases',8]]) {
  let current = searchFor(query);
  const total = Number(current.status.match(/\/ (\d+) 条/)[1]);
  let ids = groupEntries(current.markup,group);
  assert.equal(ids.length,pageSize);
  assert.ok(current.markup.includes('data-search-more="'+group+'"'));
  const otherGroups = ['courses','topics','questions','phrases'].filter(key=>key!==group);
  const otherIds = otherGroups.map(key=>groupEntries(current.markup,key));
  let steps = 0;
  while (current.markup.includes('data-search-more="'+group+'"')) {
    assert.ok(++steps<100,'搜索展开必须能到达末尾');
    searchBrowser.run('search('+JSON.stringify(group)+')');
    current = searchSnapshot();
    const next = groupEntries(current.markup,group);
    assert.deepEqual(next.slice(0,ids.length),ids,'展开保留已有结果顺序');
    assert.ok(next.length>ids.length && next.length<=ids.length+pageSize);
    assert.equal(new Set(next).size,next.length,'展开不重复显示结果');
    assert.equal(Number(current.status.match(/\/ (\d+) 条/)[1]),total);
    assert.deepEqual(otherGroups.map(key=>groupEntries(current.markup,key)),otherIds,'展开不移动其他分组的结果');
    const shown = (current.markup.match(/class="search-result option"/g)||[]).length;
    assert.match(current.status,new RegExp('^已显示 '+shown+' / '+total+' 条匹配结果$'));
    ids = next;
  }
  const groupTotal = current.markup.match(new RegExp('id="search-'+group+'-title">[^<]*<span>（(\\d+)）'));
  assert.equal(ids.length,Number(groupTotal[1]),'可以看到本组全部匹配结果');
  searchBrowser.run('search({type:"input"})');
  assert.equal(groupEntries(searchSnapshot().markup,group).length,pageSize,'输入事件重置展开数量');
}
searchFor('school');
searchBrowser.run('search("phrases"); search("questions")');
const phraseResults = groupEntries(searchSnapshot().markup,'phrases');
assert.ok(groupEntries(searchSnapshot().markup,'questions').every(id=>!phraseResults.includes(id)));
const onlyHistory = searchFor('','history');
assert.equal(groupEntries(onlyHistory.markup,'courses').length,5);
assert.doesNotMatch(onlyHistory.markup,/data-phrase-id=|英语 ·/);
assert.match(searchFor('不存在的搜索词xyz').status,/没有匹配结果/);
assert.equal(searchFor('地理七下季风').markup,'');
assert.equal(searchBrowser.run('JSON.stringify(backupPayload())'),searchStateBefore,'搜索不会改变学习记录或备份');
console.log('搜索四组均可展开至全部结果，计数、稳定顺序、去重、切换条件重置与学习记录隔离通过。');

const videoStateBefore = searchBrowser.run('JSON.stringify(backupPayload())');
assert.match(searchFor('林间').markup,/data-search-question="hard-geo-two-map-routes"/);
assert.match(searchFor('无锡 林间','geography').markup,/配音视频/);
assert.doesNotMatch(searchFor('林间','math').markup,/hard-geo-two-map-routes/);
assert.doesNotMatch(searchFor('820米').markup,/hard-geo-two-map-routes/,'搜索不能通过未显示的答案匹配题目');
const library = searchBrowser.run('videoLibraryPage()');
assert.match(library,/3 道题 · 1 个配音视频 · 2 个无声演示/);
assert.equal((library.match(/<study-explainer /g)||[]).length,3);
assert.equal((library.match(/data-start="search-question\//g)||[]).length,3);
assert.doesNotMatch(library,/<video|autoplay/,'视频保持延迟加载且不自动播放');
assert.match(searchBrowser.run('home()'),/href="#videos"/);
searchBrowser.run('location.hash="#videos"; render()');
assert.match(searchBrowser.run('app.innerHTML'),/比例尺与路线选择/);
assert.equal(searchBrowser.run('JSON.stringify(backupPayload())'),videoStateBefore,'查看视频目录不改学习状态');
assert.equal(searchBrowser.run('videoQuestions().every(q=>isActiveQuestion(q.id))'),true);
const videoPractice = browser();
videoPractice.run('start("search-question/hard-geo-two-map-routes")');
assert.equal(videoPractice.run('state.session.ids[0]'),'hard-geo-two-map-routes');
assert.doesNotMatch(videoPractice.run('quizPage()'),/study-explainer/,'普通作答前仍不展示视频答案');
console.log('视频目录覆盖已有媒体，材料搜索支持组合与学科筛选，查看目录不改备份或提前展示练习答案。');


const mistakesBrowser = browser();
mistakesBrowser.run(`
  const wrongMath = allQuestions.filter(question=>isActiveQuestion(question.id) && question.subject==='math' && question.options).slice(0,12);
  const wrongEnglish = allQuestions.find(question=>isActiveQuestion(question.id) && question.subject==='english');
  state.mistakes = Object.fromEntries([...wrongMath,wrongEnglish].map((question,index)=>[question.id,{time:index+1,count:1}]));
`);
// Simulate leaving the filtered list and returning to a freshly rendered input.
const searchList = browser();
const queryInput = {id:'mistakeSearch',dataset:{scope:'#mistakes/math'},value:'中点',focus(){}};
const practiceMatches = {};
const clearSearch = {dataset:{clearMistakes:''}};
const searchStatus = {};
const rows = ['线段中点','合并同类项'].map(textContent=>({querySelector:()=>({textContent})}));
const searchApp = searchList.run('app');
searchApp.querySelector = selector=>({'#mistakeSearch':queryInput,'#mistakeSearchStatus':searchStatus,
  '[data-practice-matches]':practiceMatches,'[data-clear-mistakes]':clearSearch}[selector] ?? null);
searchApp.querySelectorAll = ()=>rows;
searchList.handlers.get('input')({target:queryInput});
assert.deepEqual(rows.map(row=>row.hidden),[false,true]);
assert.equal(practiceMatches.hidden,false);
assert.match(practiceMatches.textContent,/1 题/);
queryInput.value = '';
searchList.run('location.hash="#mistakes/math"; render()');
assert.equal(queryInput.value,'中点');
queryInput.value = '';
queryInput.dataset.scope = '#mistakes/math/corrected';
searchList.run('location.hash="#mistakes/math/corrected"; render()');
assert.equal(queryInput.value,'');
queryInput.dataset.scope = '#mistakes/math';
searchList.run('location.hash="#mistakes/math"; render()');
searchList.handlers.get('click')({target:{closest:()=>clearSearch}});
assert.deepEqual(rows.map(row=>row.hidden),[false,false]);
assert.equal(clearSearch.hidden,true);
assert.equal(searchList.run('mistakeQueries.size'),0);

assert.equal(practiceMatches.hidden,true);
mistakesBrowser.run('start("mistakes/math/matched","#mistakes/math",[wrongMath[1].id,wrongMath[0].id])');
assert.equal(mistakesBrowser.run('JSON.stringify(state.session.ids)'),mistakesBrowser.run('JSON.stringify([wrongMath[1].id,wrongMath[0].id])'));
mistakesBrowser.run('start("mistakes/math/matched","#mistakes/math",[wrongMath[2].id])');
assert.equal(mistakesBrowser.run('state.session.ids[0]'),mistakesBrowser.run('wrongMath[2].id'));
assert.equal(mistakesBrowser.run('state.session.back'),'#mistakes/math');
for (const [index,answers,expected] of [[0,[],/已答 0 题 · 剩余 2 题.*继续作答/],
  [0,[{}],/已答 1 题 · 剩余 1 题.*查看本题反馈/],[1,[{},{}],/已答 2 题 · 剩余 0 题.*查看最后一题反馈/]]) {
  mistakesBrowser.context.cardSession = {key:'mistakes',ids:['a','b'],index,answers};
  assert.match(mistakesBrowser.run('resumeCard("继续错题复练","数学",cardSession)'),expected);
}

const focusBrowser = browser();
focusBrowser.run(`
  const course = courseByKey.get('chinese-hollow-sandalwood-review');
  start('course/'+course.key+'/'+course.groups[0].key);
  location.hash = '#quiz';
  save();
`);
const focusRestored = browser(undefined,new Map(focusBrowser.saved));
function checkCelebration(correct,reduced) {
  const device = browser(undefined,new Map(focusBrowser.saved));
  resumeWithFocus(device);
  const bursts = [];
  class Piece {
    style = {};
    children = [];
    setAttribute(name,value){this[name]=value;}
    append(child){this.children.push(child);}
    animate(frames,options){this.frames=frames; this.options=options;}
    remove(){this.removed=true;}
  }
  device.context.window.Element = Piece;
  device.context.window.matchMedia = query=>({matches:reduced && query.includes('prefers-reduced-motion')});
  device.context.document.createElement = ()=>Object.assign(new Piece(),{clientWidth:390,clientHeight:844});
  const timers = [];
  device.context.setTimeout = (callback,ms)=>timers.push({callback,ms});
  device.feedback.append = layer=>bursts.push(layer);
  device.run(`
    const question = questionById.get(state.session.ids[0]);
    state.session.selected = question.options.find(option=>answerMatches(question,option)===${correct});
  `);
  const submit = ()=>device.handlers.get('submit')({preventDefault(){},target:{id:'questionForm'}});
  submit();
  submit();
  resumeWithFocus(device);
  assert.equal(device.run('state.attempts.length'),1);
  assert.equal(device.run('app.innerHTML.includes("🎉")'),correct);
  assert.equal(bursts.length,correct && !reduced ? 1 : 0);
  if (!bursts.length) return;
  const [layer] = bursts;
  assert.equal(layer['aria-hidden'],'true');
  for (const side of ['left','right']) assert.ok(layer.children.some(piece=>piece.style[side]==='0'));
  const lastFrame = Math.max(...layer.children.map(({options})=>options.duration+options.delay));
  for (const timer of timers.filter(timer=>timer.ms>=lastFrame && timer.ms<2000)) timer.callback();
  assert.ok(layer.removed);
}
checkCelebration(true,false);
checkCelebration(false,false);
checkCelebration(true,true);
const topEvents = [{type:'scrollTo',x:0,y:0},{type:'focus',target:'app',preventScroll:true}];
const feedbackEvents = [{type:'focus',target:'feedback',preventScroll:true},
  {type:'scrollIntoView',target:'feedback',block:'start'}];
function resumeWithFocus(device,route='#quiz') {
  device.run('location.hash="#home"; render(true)');
  device.viewEvents.length = 0;
  device.context.focusRoute = route;
  device.run('location.hash=focusRoute; render(true)');
}
resumeWithFocus(focusRestored);
assert.deepEqual(focusRestored.viewEvents,topEvents,'未提交的续练应从题目顶部开始');
assert.doesNotMatch(focusRestored.run('app.innerHTML'),/id="feedback"/);
focusRestored.viewEvents.length = 0;
focusRestored.run(`
  const question = questionById.get(state.session.ids[0]);
  state.session.selected = question.options.find(option=>answerMatches(question,option));
  answer(state.session,question);
`);
assert.deepEqual(focusRestored.viewEvents,feedbackEvents,'提交答案应定位刚生成的反馈');
resumeWithFocus(focusRestored);
assert.deepEqual(focusRestored.viewEvents,feedbackEvents,'已提交的续练应直接定位本题反馈');
assert.equal(focusRestored.run('state.attempts.length'),1);
const courseSessionKey = focusRestored.run('state.session.key');
focusRestored.run('start("one/"+state.session.ids[0])');
resumeWithFocus(focusRestored,'#quiz/practice');
assert.equal(focusRestored.run('state.session.key'),courseSessionKey);
assert.equal(focusRestored.run('location.hash'),'#quiz');
assert.deepEqual(focusRestored.viewEvents,feedbackEvents,'从暂停的课程练习恢复也应定位反馈');
focusRestored.viewEvents.length = 0;
const clickNext = device=>device.handlers.get('click')({target:{closest:selector=>
  selector==='button'?{dataset:{},id:'nextQuestion'}:null}});
clickNext(focusRestored);
assert.equal(focusRestored.run('state.session.index'),1);
assert.deepEqual(focusRestored.viewEvents,topEvents,'下一题应恢复题目顶部');
assert.doesNotMatch(focusRestored.run('app.innerHTML'),/id="feedback"/);
while (focusRestored.run('state.session.index < state.session.ids.length-1')) {
  focusRestored.run('{ const q = questionById.get(state.session.ids[state.session.index]); '+
    'state.session.selected=q.options.find(option=>answerMatches(q,option)); answer(state.session,q); }');
  clickNext(focusRestored);
}
focusRestored.run('const final = questionById.get(state.session.ids[state.session.index]); '+
  'state.session.selected=final.options.find(option=>answerMatches(final,option)); answer(state.session,final);');
resumeWithFocus(focusRestored);
assert.deepEqual(focusRestored.viewEvents,feedbackEvents,'最后一题已答时仍应先展示反馈');
assert.match(focusRestored.run('app.innerHTML'),/查看结果/);
focusRestored.viewEvents.length = 0;
clickNext(focusRestored);
assert.deepEqual(focusRestored.viewEvents,topEvents,'查看结果应从结果页顶部开始');
assert.match(focusRestored.run('app.innerHTML'),/练习完成/);
assert.doesNotMatch(focusRestored.run('app.innerHTML'),/id="feedback"/);
assert.equal(focusRestored.run('state.attempts.length'),focusRestored.run('state.session.ids.length'));
console.log('续练定位验证通过：未答题、已答反馈、暂停课程恢复、下一题、末题反馈和完成结果。');

const scopedMistakes = mistakesBrowser.run('mistakePage(activeSubjectById.get("math"))');
assert.match(scopedMistakes,/href="#mistakes\/math">数学 12/);
assert.match(scopedMistakes,/href="#mistakes\/english">英语 1/);
assert.match(scopedMistakes,/data-start="mistakes\/math\/recent">先练最近 10 道/);
assert.equal((scopedMistakes.match(/data-start="one\//g)??[]).length,12);
mistakesBrowser.run('start("mistakes/math/recent")');
assert.equal(mistakesBrowser.run('JSON.stringify(state.session.ids)'),mistakesBrowser.run('JSON.stringify(wrongMath.slice(-10).reverse().map(question=>question.id))'));
assert.equal(mistakesBrowser.run('state.session.back'),'#mistakes/math');
mistakesBrowser.run('start("mistakes/math"); start("mistakes/unavailable")');
assert.equal(mistakesBrowser.run('state.session.ids.length'),12);
mistakesBrowser.run('start("mistakes");');
assert.equal(mistakesBrowser.run('state.session.ids.length'),13);
mistakesBrowser.run('start("one/"+wrongEnglish.id,"#mistakes/english")');
assert.equal(mistakesBrowser.run('state.session.back'),'#mistakes/english');
mistakesBrowser.run('start("one/"+wrongEnglish.id,"#mistakes")');
assert.equal(mistakesBrowser.run('state.session.back'),'#mistakes');
mistakesBrowser.run('delete state.mistakes[wrongEnglish.id];');
const clearScope = mistakesBrowser.run('mistakePage(activeSubjectById.get("english"))');
assert.match(clearScope,/英语 0.*这科暂无待复练错题/s);
assert.doesNotMatch(clearScope,/复练本学科|先练最近/);
console.log('错题本按学科显示数量，优先组最近 10 道，单题复练可以返回原筛选。');
const reviewRestored = browser();
reviewRestored.context.backup = JSON.parse(payload);
reviewRestored.run('mergeBackup(backup)');
assert.equal(reviewRestored.run('correctedMistakes().get(state.favorites[1])'),'2026-11-22');
const repeatedMarkup = mistakesBrowser.run(`
  state.mistakes[wrongMath[0].id].count = 2;
  state.mistakes[wrongMath[1].id].count = 3;
  state.mistakes[wrongMath[2].id].count = 2;
  state.attempts.push({id:wrongMath[1].id,ok:false,date:dateKey(),time:1});
  mistakePage(activeSubjectById.get('math'));
`);
assert.match(repeatedMarkup,/data-start="mistakes\/math\/repeated">先练易错题 3 道/);
mistakesBrowser.run('start("mistakes/math/repeated")');
assert.equal(mistakesBrowser.run('JSON.stringify(state.session.ids)'),
  mistakesBrowser.run('JSON.stringify([wrongMath[1].id,wrongMath[2].id,wrongMath[0].id])'));
mistakesBrowser.run(`
  location.hash = '#quiz';
  const reviewTarget = wrongMath[1];
  state.session.selected = reviewTarget.options.find(option=>answerMatches(reviewTarget,option));
  answer(state.session,reviewTarget);
  state.session.index++;
  for (const question of [wrongMath[2],wrongMath[0]]) {
    state.session.selected = question.options.find(option=>!answerMatches(question,option));
    answer(state.session,question);
    state.session.index++;
  }
`);
assert.match(mistakesBrowser.run('quizPage()'),/本轮订正.*1 题.*本轮待复练.*2 题/s);
const correctedMarkup = mistakesBrowser.run(`
  location.hash = '#mistakes/math/corrected';
  render();
  app.innerHTML;
`);
assert.match(correctedMarkup,/href="#mistakes\/math">待复练 11/);
assert.match(correctedMarkup,/href="#mistakes\/math\/corrected">已订正 1/);
assert.equal((correctedMarkup.match(/data-start="one\//g)??[]).length,1);
mistakesBrowser.run(`
  start('one/'+reviewTarget.id,'#mistakes/math/corrected');
  location.hash = '#quiz';
  state.session.selected = reviewTarget.options.find(option=>!answerMatches(reviewTarget,option));
  answer(state.session,reviewTarget);
`);
assert.equal(mistakesBrowser.run('state.session.back'),'#mistakes/math/corrected');
assert.equal(mistakesBrowser.run('correctedMistakes().has(reviewTarget.id)'),false);
assert.equal(mistakesBrowser.run('mistakeIds().includes(reviewTarget.id)'),true);
console.log('易错题按错误次数分组，复练结果显示订正进度，已订正题可重做并在答错后回到待复练。');

const resumeBrowser = browser();
resumeBrowser.run(`
  const resumeQuestions = allQuestions.filter(question=>isActiveQuestion(question.id) && question.subject==='math' && question.options).slice(0,2);
  state.mistakes = Object.fromEntries(resumeQuestions.map((question,index)=>[question.id,{count:2,time:2-index}]));
  start('mistakes/math/repeated');
  location.hash = '#quiz';
  const first = resumeQuestions[0];
  state.session.selected = first.options.find(option=>answerMatches(first,option));
  answer(state.session,first);
  state.session.index++;
  state.session.selected = resumeQuestions[1].options[0];
  save();
`);
const resumed = browser(undefined,new Map(resumeBrowser.saved));
const resumeMarkup = resumed.run(`
  location.hash = '#mistakes/math';
  render();
  app.innerHTML;
`);
assert.match(resumeMarkup,/href="#quiz"><div class="resume-details"><h3>继续错题复练<\/h3><p>数学 · 易错题复练<\/p>.*已答 1 题 · 剩余 1 题.*<span class="crumb">第 2 \/ 2 题/);
assert.doesNotMatch(resumed.run('mistakePage(activeSubjectById.get("english"))'),/继续错题复练/);
assert.match(resumed.run('mistakePage()'),/继续错题复练/);
assert.match(resumed.run('mistakePage(activeSubjectById.get("math"),true)'),/继续错题复练/);
assert.match(resumed.run('location.hash = "#quiz"; render(); app.innerHTML;'),/第 2 \/ 2 题.*aria-pressed="true"/s);
assert.equal(resumed.run('state.session.answers[0].ok'),true);
assert.equal(resumed.run('state.session.selected'),resumeBrowser.run('state.session.selected'));
resumed.run(`
  const last = questionById.get(state.session.ids[1]);
  state.session.selected = last.options.find(option=>answerMatches(last,option));
  answer(state.session,last);
`);
assert.match(resumed.run('mistakePage(activeSubjectById.get("math"))'),/继续错题复练.*这科暂无待复练错题/s);
assert.match(resumed.run('quizPage()'),/查看结果/);
assert.doesNotMatch(resumed.run('state.session.index++; mistakePage()'),/继续错题复练/);
assert.doesNotMatch(resumed.run('location.hash = "#mistakes"; start("daily"); mistakePage()'),/继续错题复练/);
console.log('错题复练可在刷新后回到原题，恢复已选答案；全部订正后仍能继续到结果页。');

const switchBrowser = browser(undefined,new Map(resumeBrowser.saved));
switchBrowser.run('start("daily")');
const afterSwitch = browser(undefined,switchBrowser.saved);
assert.equal(afterSwitch.run('state.session.key'),'daily');
assert.match(afterSwitch.run('home()'),/href="#quiz\/mistakes"[^>]*>.*继续错题复练/s);
assert.match(afterSwitch.run('mistakePage(activeSubjectById.get("math"))'),/href="#quiz\/mistakes".*继续错题复练.*第 2 \/ 2 题/s);
afterSwitch.run('location.hash = "#quiz/mistakes"; render()');
assert.equal(afterSwitch.run('location.hash'),'#quiz');
assert.equal(afterSwitch.run('state.session.key'),'mistakes/math/repeated');
assert.equal(afterSwitch.run('state.session.index'),1);
assert.equal(afterSwitch.run('state.session.selected'),resumeBrowser.run('state.session.selected'));
assert.equal(afterSwitch.run('state.session.answers[0].ok'),true);
assert.equal(afterSwitch.run('state.pausedPractice.key'),'daily');
afterSwitch.run('location.hash = "#course"; start("course/geo-temperature-year-range/geo-temperature-year-range")');
assert.equal(afterSwitch.run('state.pausedPractice.key'),'mistakes/math/repeated');
afterSwitch.run('location.hash = "#mistakes/math"; start("mistakes/math/repeated")');
assert.equal(afterSwitch.run('state.session.index'),1);
assert.equal(afterSwitch.run('state.pausedPractice.key'),'course/geo-temperature-year-range/geo-temperature-year-range');
assert.match(afterSwitch.run('courseResume(activeSubjectById.get("geography"))'),/href="#quiz\/practice".*继续上次练习/s);
const restoredCourse = afterSwitch.run('JSON.stringify(state.pausedPractice)');
afterSwitch.run('location.hash = "#quiz/practice"; render()');
assert.equal(afterSwitch.run('JSON.stringify(state.session)'),restoredCourse);
assert.equal(afterSwitch.run('state.attempts.length'),1);
afterSwitch.run(`
  location.hash = '#quiz/mistakes';
  render();
  const finalQuestion = questionById.get(state.session.ids[1]);
  state.session.selected = finalQuestion.options.find(option=>answerMatches(finalQuestion,option));
  answer(state.session,finalQuestion);
  state.session.index++;
  save();
`);
assert.doesNotMatch(afterSwitch.run('mistakePage()'),/继续错题复练/);
assert.match(afterSwitch.run('home()'),/href="#quiz\/practice".*继续上次练习/s);
assert.equal(afterSwitch.run('state.attempts.length'),2);
console.log('错题复练和每日练习、课程练习可以来回切换，恢复进度且不会重复记答题。');




const historyDirectory = browser();
const printedHistory = JSON.parse(historyDirectory.run(`JSON.stringify(courseCatalog.get('history/上').lessons
  .filter(course=>course.textbook).map(course=>course.textbook))`));
assert.deepEqual(printedHistory.map(item=>item.lessonNumber),Array.from({length:21},(_,index)=>index+1));
assert.deepEqual(printedHistory.map(item=>item.page),[4,9,15,22,28,33,39,44,52,58,63,67,73,78,84,92,98,102,107,113,119]);
assert.equal(historyDirectory.run(`historyCourseChecks.every(key=>courseByKey.get(key).textbook.page>0)`),true);
const historyMarkup = historyDirectory.run(`coursePage(activeSubjectById.get('history'))`);
assert.match(historyMarkup,/第二单元.*第 8 课.*第三单元.*第 9 课.*第 15 课.*第四单元.*第 16 课.*第 20 课.*第 21 课/s);
assert.match(historyMarkup,/学史方法与附录.*教材第 121 页.*教材第 122 页.*教材第 123 页.*教材第 124 页.*综合复习/s);
assert.match(historyDirectory.run(`coursePage(activeSubjectById.get('history'),'history-course-18')`),/教材第 102 页.*期末问答补练/s);
console.log('历史七上教材目录的单元顺序、21 个起始页码和 4 个参考页与照片一致。');

for (const number of [9,10,11,12,13,14,17,18,19,20,21]) {
  const key = 'history-course-'+number;
  historyDirectory.context.lessonKey = key;
  const markup = historyDirectory.run(`coursePage(activeSubjectById.get('history'),lessonKey)`);
  assert.match(markup,/核心要点.*易错提醒.*试做例题.*展开答案与思路.*选择题组/s,key);
  assert.equal(historyDirectory.run('studyHref(lessonKey)'),'#learn/'+key);
}
for (const number of [15,16]) {
  historyDirectory.context.lessonKey = 'history-map-'+number;
  assert.match(historyDirectory.run(`coursePage(activeSubjectById.get('history'),lessonKey)`),
    /查看本课讲解.*选择题组/s);
}
console.log('历史第 9–21 课均可从课程页查看讲解并进入原有练习。');

const geographyDirectory = browser();
const printedGeography = JSON.parse(geographyDirectory.run(`JSON.stringify(courseCatalog.get('geography/上').lessons
  .filter(course=>course.textbook).map(course=>[course.key,course.textbook.page]))`));
assert.deepEqual(printedGeography.map(([,page])=>page),[1,6,11,21,28,32,37,41,44,52,57,66,72,79,84,92,98,103,109,117]);
for (const [key] of printedGeography) {
  geographyDirectory.context.geoLesson = key;
  assert.match(geographyDirectory.run(`coursePage(activeSubjectById.get('geography'),geoLesson)`),
    /核心要点.*易错提醒.*试做例题.*随堂小测/s,key);
}
const geoMarkup = geographyDirectory.run(`coursePage(activeSubjectById.get('geography'))`);
assert.match(geoMarkup,/第一章.*教材第 5 页.*地球的宇宙环境.*第二章.*教材第 27 页.*美化校园.*第三章.*第六章.*探索外来食料作物传播史.*附录与附图.*教材第 120 页.*综合复习/s);
geographyDirectory.run('start("course/geo-textbook-map-reading/geo-textbook-map-reading-practice")');
for (const id of ['3','4','6a','6b']) {
  assert.equal(geographyDirectory.run(`state.session.ids.includes('geo-checklist-4-page-8-${id}')`),true);
}
assert.match(geographyDirectory.run('quizPage()'),/地图的阅读.*课内巩固/s);
for (const [key,summary,count] of [
  ['terrain-reading',/671－354＝317 米.*随堂小测/s,3],
  ['world-relief',/外围较陡.*随堂小测/s,2],
  ['continents',/71%.*巴拿马运河.*随堂小测/s,3]
]) {
  geographyDirectory.context.geoLesson = 'geo-textbook-'+key;
  assert.match(geographyDirectory.run(`coursePage(activeSubjectById.get('geography'),geoLesson)`),summary);
  assert.equal(geographyDirectory.run(`allQuestions.filter(question=>question.topic===geoLesson && question.id.startsWith(geoLesson+'-')).length`),count);
}
console.log('七上地理 20 个教材条目按照片顺序、页码展示，均有讲解和随堂练习，原读图题可从教材课次进入。');

const biologyDirectory = browser();
const printedBiology = JSON.parse(biologyDirectory.run(`JSON.stringify(courseCatalog.get('biology/上').lessons
  .filter(course=>course.textbook).map(course=>[course.key,course.textbook.page]))`));
assert.deepEqual(printedBiology.map(([,page])=>page),[3,9,31,38,51,62,68,83,96,104,111,125,128]);
for (const [key] of printedBiology) {
  biologyDirectory.context.bioLesson = key;
  assert.match(biologyDirectory.run(`coursePage(activeSubjectById.get('biology'),bioLesson)`),
    /核心要点.*易错提醒.*试做例题.*随堂小测/s,key);
}
assert.match(biologyDirectory.run(`coursePage(activeSubjectById.get('biology'))`),
  /走进生命世界.*生态系统和生物圈.*生物体的结构层次.*生物的命名与分类.*教材第 139 页.*综合复习/s);
biologyDirectory.run('start("course/bio-textbook-methods/bio-review-microscope")');
assert.equal(biologyDirectory.run("state.session.ids.includes('bio-midterm-micro-focus-sequence')"),true);
biologyDirectory.run('start("course/bio-textbook-methods/bio-textbook-methods")');
assert.equal(biologyDirectory.run('state.session.ids.length'),7);
console.log('七上生物教材 13 节及起始页、原显微镜题组和新增小测已验证。');
assert.match(biologyDirectory.run(`coursePage(activeSubjectById.get('biology'),'bio-textbook-food')`),/食物网读表与计数.*能量、数量与污染物/s);
assert.match(biologyDirectory.run(`coursePage(activeSubjectById.get('biology'),'bio-textbook-stability')`),/自我调节的条件与限度.*学案 6/s);
for (const [id,expected] of [
  ['bio-textbook-environment-4',/对照组.*25 ℃.*湿润土壤/s],
  ['bio-textbook-adaptation-4',/55\.9%.*63\.7%.*69\.7%/s],
  ['hist-map-early-settlement-comparison',/河姆渡.*骨哨.*半坡.*陶埙/s]
]) {
  biologyDirectory.context.tableQuestionId = id;
  assert.match(biologyDirectory.run(`readingMaterial(questionById.get(tableQuestionId),true)`),expected);
}
console.log('生物生态专题入口、鼠妇与湿度数据表、历史聚落对照题已验证。');

const biologyPapers = browser();
const paperQuestionNumbers = key => JSON.parse(biologyPapers.run(`JSON.stringify(courseByKey.get('${key}').ids.map(id=>Number(id.split('-q').at(-1))))`));
const numbersBetween = (first,last) => Array.from({length:last-first+1},(_,index)=>first+index);
assert.deepEqual(paperQuestionNumbers('bio-midterm-mock-paper'),numbersBetween(1,27));
assert.deepEqual(paperQuestionNumbers('bio-practice-one-paper'),numbersBetween(1,45));
biologyPapers.run('start("course/bio-practice-one-paper/bio-practice-one-paper-page-2")');
assert.equal(biologyPapers.run('state.session.ids.length'),7);
assert.match(biologyPapers.run(`readingMaterial(questionById.get('bio-practice-one-paper-q11'),true)`),/⑤.*圆形镜片.*⑦.*微调轮/s);
assert.match(biologyPapers.run(`readingMaterial(questionById.get('bio-practice-one-paper-q6'),true)`),/①.*浅圆形.*②.*小嘴/s);
biologyPapers.run('start("course/bio-practice-one-paper/bio-practice-one-paper-page-7")');
assert.equal(biologyPapers.run('state.session.ids.length'),2);
assert.match(biologyPapers.run(`readingMaterial(questionById.get('bio-practice-one-paper-q45'),true)`),/向阳处.*20 ℃.*适量浇水.*黑暗处/s);
assert.match(biologyPapers.run(`readingMaterial(questionById.get('bio-midterm-mock-paper-q14'),true)`),/浮游动物.*蟹、虾/s);
assert.equal(biologyPapers.run(`questionById.get('bio-practice-one-paper-q45').correct`),'AC');
console.log('两套生物卷均按照片原页与题号分组，缺页未混入题组，双选及材料表已验证。');

const classroomPractice = browser();
for (const [key,count] of [
  ['english-classroom-pages-3-4',28],['math-observe-abstract-5-1',5],['bio-chapters-1-3-recall',5]
]) {
  classroomPractice.context.classroomKey = key;
  assert.equal(classroomPractice.run('courseByKey.get(classroomKey).ids.length'),count);
}
classroomPractice.run('start("course/english-classroom-pages-3-4/english-classroom-pages-3-4-cloze")');
assert.equal(classroomPractice.run('state.session.ids.length'),10);
assert.match(classroomPractice.run(`readingMaterial(questionById.get('english-classroom-pages-3-4-q38'),true)`),/\(38\).*\(well\)/);
assert.equal(classroomPractice.run(`questionById.get('english-classroom-pages-3-4-q38').steps[0].aliases.includes('well')`),true);
assert.equal(classroomPractice.run(`questionById.get('english-classroom-pages-3-4-q55').correct`),'Toad likes cars very much after seeing one.');
assert.match(classroomPractice.run(`readingMaterial(questionById.get('english-classroom-pages-3-4-q55'),true)`),/try to fix the caravan but fail/);
console.log('英语第 29–56 题及对应语段、数学 5.1 与生物提纲填空的课程入口已验证。');

const mapAndRecallCourses = browser();
assert.equal(mapAndRecallCourses.run("courseByKey.get('history-midterm-recall-1-10').ids.length"),12);
assert.equal(mapAndRecallCourses.run("courseByKey.get('geo-classroom-map-worksheets').ids.length"),16);
assert.match(mapAndRecallCourses.run(`coursePage(activeSubjectById.get('history'),'history-course-9')`),/期中背诵填空/);
assert.match(mapAndRecallCourses.run(`coursePage(activeSubjectById.get('geography'),'geo-textbook-map-choice')`),/图说地理.*第 1–10 题/s);
assert.match(mapAndRecallCourses.run(`readingMaterial(questionById.get('geo-classroom-map-worksheets-1'),true)`),/指北针.*城楼.*左下方.*粮草区.*右上方/s);
assert.equal(mapAndRecallCourses.run("questionById.get('geo-classroom-map-worksheets-11').correct"),'西北');

const courseNavigation = browser();
const startPage = courseNavigation.run('coursePage()');
assert.match(startPage,/学案与试卷.*history-midterm-recall-1-10.*geo-classroom-map-worksheets.*bio-practice-one-paper.*english-classroom-pages-3-4/s);
const geographyPage = courseNavigation.run(`coursePage(activeSubjectById.get('geography'))`);
assert.match(geographyPage,/学案与试卷.*geo-classroom-map-worksheets.*第一章/s);
assert.equal(geographyPage.match(/href="#course\/geography\/geo-classroom-map-worksheets"/g).length,1);
assert.match(courseNavigation.run(`coursePage(activeSubjectById.get('biology'),'bio-practice-one-paper')`),/开始练习 · 第 1 页/);
courseNavigation.run('start("course/bio-practice-one-paper/bio-practice-one-paper-page-2")');
courseNavigation.run('state.session.index = 2');
assert.match(courseNavigation.run('coursePage()'),/继续上次练习.*第 2 页.*第 3 \/ 7 题/s);
assert.match(courseNavigation.run(`coursePage(activeSubjectById.get('biology'))`),/href="#quiz".*继续上次练习/s);
assert.doesNotMatch(courseNavigation.run(`coursePage(activeSubjectById.get('geography'))`),/继续上次练习/);
courseNavigation.run('state.session.index = state.session.ids.length');
assert.doesNotMatch(courseNavigation.run('coursePage()'),/继续上次练习/);
console.log('课程目录快捷入口、分组名称和未完成续练已验证。');

const readingPractice = browser();
readingPractice.run('start("course/english-classroom-pages-3-4/english-classroom-pages-3-4-words")');
readingPractice.run('state.session.index = 3');
assert.match(readingPractice.run('quizPage()'),/data-material-blank[^>]*>\(32\) ____<\/mark>/);
assert.match(readingPractice.run('quizPage()'),/data-locate-blank>定位第 32 空/);
readingPractice.run("state.session.readingView = {key:state.session.ids[0],open:false}; state.session.index++");
assert.match(readingPractice.run('quizPage()'),/<details class="reading-material"\s+data-reading-block=/);
assert.match(readingPractice.run('quizPage()'),/data-material-blank[^>]*>\(33\) ____<\/mark>/);
assert.doesNotMatch(readingPractice.run('quizPage()'),/data-material-blank[^>]*>\(32\)/);
const blankActions = [];
const activeBlank = {focus:()=>blankActions.push('focus'),scrollIntoView:options=>blankActions.push(options.block)};
const readingPanel = {open:false,querySelector:()=>activeBlank};
const locateBlankButton = {dataset:{locateBlank:''},closest:()=>({querySelector:()=>readingPanel})};
readingPractice.handlers.get('click')({target:{closest:selector=>selector==='button'?locateBlankButton:null}});
assert.equal(readingPanel.open,true);
assert.deepEqual(blankActions,['focus','center']);
readingPractice.run('start("course/english-classroom-pages-3-4/english-classroom-pages-3-4-read")');
assert.doesNotMatch(readingPractice.run('quizPage()'),/data-locate-blank/);
console.log('英语填空当前空格高亮、展开定位和连续题材料状态已验证。');

const midterms = browser();
assert.match(midterms.run('home()'),/href="#midterms".*各市期中卷.*13 市期中选题/s);
const packs = JSON.parse(midterms.run('JSON.stringify([...midtermPapers.values()])'));
const cityPapers = packs.filter(paper=>!paper.uploaded);
assert.equal(new Set(cityPapers.map(paper=>paper.city)).size,13);
assert.equal(new Set(cityPapers.map(paper=>paper.subject)).size,7);
assert.equal(packs.filter(paper=>paper.uploaded).length,3);
const listing = midterms.run('location.hash="#midterms"; render(); app.innerHTML');
assert.doesNotMatch(listing,/target="_blank"|href="https?:|预览试题|来源类型|打开目录/);
assert.equal((listing.match(/data-start="paper\//g)||[]).length,packs.length);
for (const {key,ids,uploaded} of packs) {
  midterms.context.examKey=key;
  midterms.run('state.session=null; location.hash="#midterms"; start("paper/"+examKey)');
  assert.deepEqual(JSON.parse(midterms.run('JSON.stringify(state.session.ids)')),ids);
  assert.equal(midterms.run('new Set(state.session.ids).size'),ids.length);
  assert.equal(midterms.run('state.session.ids.every(id=>{const q=questionById.get(id); return isActiveQuestion(id) && q.explanation && answerMatches(q,q.steps?q.steps.map(s=>s.answer):q.blanks||q.correct);})'),true,key);
  if (!uploaded) assert.match(midterms.run('quizPage()'),/原卷第/);
}
midterms.run('state.session=null; state.practiceArchive={}');
assert.match(midterms.run('location.hash="#midterms/huaian/math?format=preview&answer=included"; render(); app.innerHTML'),/市卷选题 · 1 组.*清江浦中学.*节选改编 2 道练习.*开始答题/s);
midterms.handlers.get('submit')({preventDefault(){},target:{id:'midtermFilter',
  elements:{city:{value:'huaian'},subject:{value:'math'},keyword:{value:' 清江浦 '}}}});
const examBack = midterms.run('location.hash="#"+location.hash; render(); location.hash');
const startKey = 'paper/qingjiangpu-math';
midterms.handlers.get('click')({target:{closest:selector=>selector==='button'?{dataset:{start:startKey}}:null}});
assert.equal(midterms.run('location.hash'),'quiz');
assert.equal(midterms.run('state.session.back'),examBack);
assert.match(midterms.run('quizPage()'),/返回各市期中卷.*原卷第 1 题.*向东记为正/s);
midterms.run('state.session.selected="向东 2 米"; answer(state.session,questionById.get(state.session.ids[0]))');
assert.match(midterms.run('quizPage()'),/答错了，已加入错题本.*向西走/s);
const resume = browser(undefined,midterms.saved);
assert.match(resume.run('midtermDirectory("huaian","math")'),/已答 1 道.*继续答题/s);
resume.run('location.hash="#midterms"; start("paper/qingjiangpu-math");');
resume.handlers.get('click')({target:{closest:selector=>selector==='button'?{dataset:{},id:'nextQuestion'}:null}});
assert.match(resume.run('quizPage()'),/原卷第 3 题.*92 分/s);
resume.run('document.querySelector("#answerInput").value="95"; answer(state.session,questionById.get(state.session.ids[1]));');
resume.handlers.get('click')({target:{closest:selector=>selector==='button'?{dataset:{},id:'nextQuestion'}:null}});
assert.match(resume.run('quizPage()'),/练习完成.*50%.*重做本卷 1 道错题.*data-result-view="mistakes".*原卷第 1 题.*原卷第 3 题/s);
assert.match(resume.run('state.session.resultView="all"; quizPage()'),/data-result-view="all"/);
resume.run('start("session-mistakes")');
assert.equal(resume.run('state.session.ids.length'),1);
assert.match(resume.run('quizPage()'),/原卷第 1 题/);
resume.run('state.session.selected="向西 2 米"; answer(state.session,questionById.get(state.session.ids[0]));');
resume.handlers.get('click')({target:{closest:selector=>selector==='button'?{dataset:{},id:'nextQuestion'}:null}});
assert.doesNotMatch(resume.run('quizPage()'),/重做本卷/);
assert.match(resume.run('quizPage()'),/本轮订正.*返回各市期中卷/s);
assert.match(midterms.run('midtermDirectory("huaian","math")'),/已练 1\/2 题 · 待订正 1 题 · 未做 1 题/);
assert.match(resume.run('midtermDirectory("huaian","math")'),/已练 2\/2 题 · 待订正 0 题 · 未做 0 题.*再练一遍/s);
assert.match(midterms.run('midtermDirectory("huaian","math","q=no-such-school")'),/当前条件下还没有/);
const deep = browser();
deep.run('location.hash="#paper/qingjiangpu-math"; render()');
assert.equal(deep.run('state.session.key'),startKey);
assert.equal(deep.run('state.session.back'),'#midterms');
assert.match(deep.run('quizPage()'),/提交答案/);
const pick = browser();
pick.run('location.hash="#midterms/huaian/math"; start("paper/qingjiangpu-math"); state.session.selected="向东 2 米"; answer(state.session,questionById.get(state.session.ids[0]))');
const savedPaper = pick.run('JSON.stringify(state.session)');
const pickId = pick.run('state.session.ids[1]');
pick.context.pickId = pickId;
pick.run('location.hash="#midterms/huaian/math"; start("paper-item/qingjiangpu-math/"+pickId)');
assert.deepEqual(JSON.parse(pick.run('JSON.stringify(state.session.ids)')),[pickId]);
pick.run('document.querySelector("#answerInput").value="95"; answer(state.session,questionById.get(pickId))');
const returned = browser(undefined,pick.saved);
returned.run('location.hash="#midterms/huaian/math"; render()');
assert.equal(returned.run('JSON.stringify(state.session)'),savedPaper);
assert.match(returned.run('app.innerHTML'),/已练 2\/2 题 · 待订正 1 题 · 未做 0 题/);
console.log('江苏 13 市期中选题：'+cityPapers.length+' 组 '+cityPapers.reduce((n,p)=>n+p.ids.length,0)+' 题；课堂卷 '+packs.filter(p=>p.uploaded).reduce((n,p)=>n+p.ids.length,0)+' 题。选卷、原题号、判分、续做、结果和错题已验证。');

const chineseWriting = browser();
const writingCoverage = JSON.parse(chineseWriting.run(`JSON.stringify(pinyinLessons.map(lesson=>{
  const course=courseByKey.get(lesson.key);
  location.hash=course.href;
  render();
  const linked=app.innerHTML.includes('href="#pinyin-writing/'+lesson.key+'"');
  location.hash='#pinyin-writing/'+lesson.key;
  render();
  return {number:lesson.number, scope:course.subjectId+'/'+course.term,linked,
    opens:app.innerHTML.includes('<pinyin-writing lesson="'+lesson.key+'">'),
    count:lesson.words.length,correct:lesson.words.every(([word,sound],i)=>{
      const id=lesson.topic+'-'+(i+1);
      return course.ids.includes(id) && questionById.get(id).correct===word && [...word].length===sound.split(' ').length;
    })};
}))`));
assert.deepEqual(writingCoverage.filter(entry=>entry.number).map(entry=>entry.number),Array.from({length:24},(_,i)=>i+1));
assert.ok(writingCoverage.every(entry=>entry.scope==='chinese/上' && entry.linked && entry.opens && entry.correct && entry.count>=2));
console.log('七上语文 24 课和 8 首课外诗的课程入口、词单、拼音格数和题库答案已验证。');

function fillBackupSource(device) {
  device.run(`
    location.hash="#midterms/huaian/math";
    start("paper/qingjiangpu-math");
    state.session.selected = "向东 2 米";
    answer(state.session,questionById.get(state.session.ids[0]));
    start("mistakes");
    state.session.selected = "向西 2 米";
    save();
    const draftKey = [...shortAnswerDraftKeys][0];
    localStorage.setItem(draftKey,"合成简答草稿");
    const practiceBook = {
      group:"spring",recentLesson:"spring",mastered:{"镶边":true},
      review:{"酝酿":[[[[10,10],[60,60]]],[[[25,25],[70,55]]]]},
      "酝酿":[[[[70,30],[135,90]]],[[[60,60],[130,120]]]]
    };
    localStorage.setItem(pinyinWritingStorage,JSON.stringify(practiceBook));
    state.favorites.push(state.attempts[0].id);
    save();
  `);
  return JSON.parse(device.run('JSON.stringify(backupPayload(true))'));
}
function restoreOn(device, data) {
  device.context.incomingBackup = data;
  return device.run('mergeBackup(incomingBackup)');
}
function verifyRestored(device, fixture) {
  assert.match(restoreOn(device,fixture),/已合并 1 条答题记录、1 道收藏题。已恢复 2 组练习进度/);
  assert.match(restoreOn(device,fixture),/已合并 0 条答题记录、0 道收藏题。已恢复 0 组练习进度/);
  assert.equal(device.run('state.attempts.length'),1);
  assert.equal(device.run('mistakeIds().length'),1);
  assert.equal(device.run('favoriteIds().length'),1);
  assert.match(device.run('home()'),/继续错题复练|继续上次练习/);
  assert.equal(device.run('resumablePractice("mistakes").selected'),"向西 2 米");
  assert.deepEqual(JSON.parse(device.run('JSON.stringify(readPinyinWritingSnapshot())')),
    {...fixture.pinyinWriting,legacyReview:false});
  assert.equal(device.saved.get(fixture.shortAnswerDrafts[0].key),"合成简答草稿");
  device.run('location.hash="#midterms/huaian/math"; start("paper/qingjiangpu-math");');
  assert.match(device.run('quizPage()'),/第 1 \/ 2 题.*答错了，已加入错题本/s);
  assert.equal(device.run('state.attempts.length'),1);
  device.run('state.session.index++; state.session.selected="95"; save();');
  assert.match(device.run('quizPage()'),/第 2 \/ 2 题.*value="95"/s);
}

const portableSource = browser();
const portable = fillBackupSource(portableSource);
assert.equal(portableSource.run('Object.hasOwn(backupPayload(),"shortAnswerDrafts")'),false);
assert.equal(portableSource.run('Object.hasOwn(backupPayload(false,false),"practiceProgress")'),false);
assert.equal(portableSource.run('Object.hasOwn(backupPayload(false,false),"pinyinWriting")'),false);
const receiver = browser();
verifyRestored(receiver,portable);
assert.match(restoreOn(receiver,portable),/保留本机进度/);
assert.equal(receiver.run('state.session.selected'),"95");
const paperRef = receiver.run('state.session.runRef');
receiver.run('document.querySelector("#answerInput").value="95"; answer(state.session,questionById.get(state.session.ids[1])); state.session.index++; state.session.selected=""; save();');
const finalCopy = JSON.parse(receiver.run('JSON.stringify(backupPayload(true))'));
assert.ok(finalCopy.finishedPracticeRefs.includes(paperRef));
const afterCompletion = browser();
restoreOn(afterCompletion,finalCopy);
assert.match(restoreOn(afterCompletion,portable),/已完成或题目不可用/);
assert.equal(afterCompletion.run('!!savedPaperPractice("paper/qingjiangpu-math")'),false);

const progressSource = browser();
fillBackupSource(progressSource);
progressSource.run(`
  location.hash="#midterms";
  const qid=midtermPapers.get("qingjiangpu-math").ids[1];
  start("paper/qingjiangpu-math");
  start("paper-item/qingjiangpu-math/"+qid);
  state.session.selected="95";
  save();
  location.hash="#midterms"; render();
  start("paper/"+[...midtermPapers.keys()].find(key=>key!=="qingjiangpu-math"));
  save();
`);
const severalPapers = JSON.parse(progressSource.run('JSON.stringify(backupPayload())'));
assert.equal(severalPapers.practiceProgress.filter(s=>s.key.startsWith("paper/")).length,2);
const single = severalPapers.practiceProgress.find(s=>s.key.startsWith("paper-item/"));
assert.equal(single.selected,"95");
const alternate = browser();
restoreOn(alternate,severalPapers);
alternate.context.single = single;
alternate.run('location.hash="#midterms"; start(single.key);');
assert.equal(alternate.run('state.session.selected'),"95");
alternate.run('location.hash="#midterms"; render(); start("paper/qingjiangpu-math");');
assert.match(alternate.run('quizPage()'),/第 1 \/ 2 题.*答错了/s);
const legacyBook = {group:"jinan",review:{}, "酝酿":[[],[]]};
const pinned = browser();
pinned.saved.set('suxue-pinyin-writing-v1',JSON.stringify(legacyBook));
assert.match(restoreOn(pinned,portable),/保留本机版本/);
assert.deepEqual(JSON.parse(pinned.saved.get('suxue-pinyin-writing-v1')).review,{});
assert.equal(JSON.parse(pinned.saved.get('suxue-pinyin-writing-v1')).group,"jinan");
const clear = browser();
clear.saved.set('suxue-pinyin-writing-v1',JSON.stringify({group:"spring",recentLesson:"spring",review:{},
  mastered:{"酝酿":true}}));
assert.match(restoreOn(clear,portable),/保留本机版本/);
assert.equal(clear.run('Object.hasOwn(readPinyinWritingSnapshot().review,"酝酿")'),false);
assert.equal(clear.run('readPinyinWritingSnapshot().mastered["酝酿"]'),true);
const removedId = portable.favorites[0];
clear.context.removedId=removedId;
clear.run('state.favorites=[]; queueFavoriteChange(removedId,false); applyCloudFavorites([],Object.values(state.favoriteChanges));');
assert.equal(clear.run('Object.keys(state.favoriteChanges).length'),0);
clear.context.draftKey=portable.shortAnswerDrafts[0].key;
clear.run('saveShortAnswerDraft({id:draftKey,dataset:{shortAnswerDraft:draftKey},value:""});');
restoreOn(clear,portable);
assert.equal(clear.run('state.favorites.includes(removedId)'),false);
assert.equal(clear.saved.has(portable.shortAnswerDrafts[0].key),false);
restoreOn(clear,{format:portable.format,version:1,attempts:[],favorites:[removedId]});
assert.equal(clear.run('state.favorites.includes(removedId)'),false);
const withMarkers=JSON.parse(clear.run('JSON.stringify(backupPayload(true))'));
const freshAfterRemoval=browser();
restoreOn(freshAfterRemoval,withMarkers);
restoreOn(freshAfterRemoval,portable);
assert.equal(freshAfterRemoval.run('state.favorites.length'),0);
assert.equal(freshAfterRemoval.saved.has(portable.shortAnswerDrafts[0].key),false);
assert.equal(freshAfterRemoval.run('Object.hasOwn(readPinyinWritingSnapshot().review,"酝酿")'),false);
const corrupt = browser();
const beforeCorrupt = corrupt.run('JSON.stringify(state)');
assert.throws(()=>restoreOn(corrupt,{...portable,pinyinWriting:{review:{"酝酿":[null]}}}),/记录有误/);
assert.throws(()=>restoreOn(corrupt,{...portable,practiceProgress:[{...portable.practiceProgress[0],back:'#home" onmouseover="alert(1)'}]}),/进度有误/);
assert.throws(()=>restoreOn(corrupt,{...portable,practiceProgress:[{...portable.practiceProgress[0],index:99}]}),/进度有误/);
assert.equal(corrupt.run('JSON.stringify(state)'),beforeCorrupt);
assert.equal(corrupt.saved.size,0);
const unavailable=browser();
const missing={...portable.practiceProgress[0],ids:["gone",...portable.practiceProgress[0].ids.slice(1)],answers:[]};
assert.match(restoreOn(unavailable,{...portable,practiceProgress:[missing]}),/题目不可用/);
assert.equal(unavailable.run('state.attempts.length'),1);
const blocked = browser();
blocked.context.localStorage.setItem=()=>{throw new Error('quota');};
assert.throws(()=>restoreOn(blocked,portable),/无法写入学习记录，已保留本机状态/);
assert.equal(blocked.run('JSON.stringify(state)'),beforeCorrupt);
assert.equal(blocked.saved.size,0);
const partial = browser();
const durableWrite=partial.context.localStorage.setItem;
partial.context.localStorage.setItem=(key,value)=>{
  if (key!=='suxue-study-v1') throw new Error('quota');
  durableWrite(key,value);
};
assert.match(restoreOn(partial,portable),/拼音练习无法写入.*1 份草稿无法写入/);
partial.context.localStorage.setItem=durableWrite;
assert.match(restoreOn(partial,portable),/已合并 0 条答题记录、0 道收藏题/);
assert.equal(partial.run('readPinyinWritingSnapshot().recentLesson'),"spring");
assert.equal(partial.saved.get(portable.shortAnswerDrafts[0].key),"合成简答草稿");
const invalidFile = browser();
await invalidFile.handlers.get('change')({target:{id:'studyBackupInput',files:[{text:async()=>'{broken'}]}});
assert.match(invalidFile.run('backupNotice'),/无法读取这个 JSON 文件/);
assert.equal(invalidFile.saved.size,0);
console.log('跨设备续答、整卷与单题草稿并存、已完成标记、拼音两类笔迹、收藏取消、草稿清空、旧版与重复导入、损坏文件及存储失败重试已验证。');

if (process.argv[2]) {
  const webSources=await Promise.all([...((await readFile(join(web,'index.html'),'utf8'))
    .matchAll(/<script defer src="([^"]+\.js)"><\/script>/g))].map(([,file])=>readFile(join(web,file),'utf8')));
  const fixtureFromWeb=fillBackupSource(browser(async()=>{throw new Error('Unexpected network request');},new Map(),webSources));
  verifyRestored(browser(),fixtureFromWeb);
  verifyRestored(browser(async()=>{throw new Error('Unexpected network request');},new Map(),webSources),portable);
  console.log('已用独立存储验证网页导出→离线恢复、离线导出→网页恢复。');
}
if (process.env.SUXUE_SYNTHETIC_BACKUP) {
  await writeFile(process.env.SUXUE_SYNTHETIC_BACKUP,JSON.stringify(portable,null,2),{flag:'wx',mode:0o600});
}

const withOrdinary = browser();
fillBackupSource(withOrdinary);
withOrdinary.run(`
  start("course/analects/dictation");
  const first = questionById.get(state.session.ids[0]);
  state.session.selected = first.blanks.map((_,i)=>i===0 ? "本机课程填空草稿" : "");
  save();
  location.hash="#midterms";
  start("paper/qingjiangpu-math");
`);
const ordinaryFixture=JSON.parse(withOrdinary.run('JSON.stringify(backupPayload())'));
const ordinaryReceiver=browser();
restoreOn(ordinaryReceiver,ordinaryFixture);
assert.match(ordinaryReceiver.run('home()'),/href="#quiz\/ordinary"/);
ordinaryReceiver.run('location.hash="#quiz/ordinary"; render()');
assert.equal(ordinaryReceiver.run('state.session.key.startsWith("course/analects/")'),true);
assert.equal(ordinaryReceiver.run('state.session.selected[0]'),"本机课程填空草稿");
ordinaryReceiver.run('location.hash="#midterms"; render(); start("paper/qingjiangpu-math");');
ordinaryReceiver.run('start(savedOrdinaryPractice().key);');
assert.equal(ordinaryReceiver.run('state.session.selected[0]'),"本机课程填空草稿");

const behind = browser();
restoreOn(behind,portable);
const leading = JSON.parse(JSON.stringify(portable));
const leadingPaper = leading.practiceProgress.find(s=>s.key==='paper/qingjiangpu-math');
leadingPaper.index = 1;
leadingPaper.selected = "95";
assert.match(restoreOn(behind,leading),/已恢复 1 组练习进度/);
assert.equal(behind.run('savedPaperPractice("paper/qingjiangpu-math").selected'),"95");
assert.match(restoreOn(behind,portable),/已保留本机进度/);
assert.equal(behind.run('savedPaperPractice("paper/qingjiangpu-math").index'),1);
console.log('已验证整卷、普通课程与暂停错题并存、同轮次可前进以及旧文件不可回退。');

function startSecondMathQuestion(device) {
  device.run('location.hash="#midterms"; start("paper/qingjiangpu-math"); state.session.selected="向东 2 米"; answer(state.session,questionById.get(state.session.ids[0]));');
  device.handlers.get('click')({target:{closest:selector=>selector==='button'?{dataset:{},id:'nextQuestion'}:null}});
}
const roundSource = browser();
startSecondMathQuestion(roundSource);
const roundStart = JSON.parse(roundSource.run('JSON.stringify(backupPayload())'));
const blankDraft = browser();
restoreOn(blankDraft,roundStart);
const editAnswer = (device,value) => device.handlers.get('input')({target:{id:'answerInput',dataset:{},value}});
editAnswer(roundSource,'93');
const remoteDraft = JSON.parse(roundSource.run('JSON.stringify(backupPayload())'));
assert.match(restoreOn(blankDraft,remoteDraft),/已恢复 1 组练习进度/);
assert.equal(blankDraft.run('state.session.selected'),'93');
editAnswer(blankDraft,'');
const afterClearReload=browser(undefined,new Map(blankDraft.saved));
assert.match(restoreOn(afterClearReload,remoteDraft),/已保留本机进度/);
assert.equal(afterClearReload.run('state.session.selected'),'');
const afterClearMove=browser();
restoreOn(afterClearMove,JSON.parse(afterClearReload.run('JSON.stringify(backupPayload())')));
restoreOn(afterClearMove,remoteDraft);
assert.equal(afterClearMove.run('state.session.selected'),'');
const firstRef = roundStart.practiceProgress[0].runRef;
const completedElsewhere = {...roundStart,finishedPracticeRefs:[firstRef],practiceProgress:[]};
const separateRound = browser();
startSecondMathQuestion(separateRound);
editAnswer(separateRound,'95');
const newRound = JSON.parse(separateRound.run('JSON.stringify(backupPayload())'));
const withFinished = {...newRound,finishedPracticeRefs:[firstRef]};
const activeAndFinished=browser();
restoreOn(activeAndFinished,remoteDraft);
assert.match(restoreOn(activeAndFinished,withFinished),/已恢复 1 组练习进度/);
assert.equal(activeAndFinished.run('state.session.selected'),'95');
assert.equal(activeAndFinished.run('state.session.runRef'),newRound.practiceProgress[0].runRef);
restoreOn(activeAndFinished,remoteDraft);
assert.equal(activeAndFinished.run('state.session.selected'),'95');
const onlyFinished=browser();
restoreOn(onlyFinished,remoteDraft);
restoreOn(onlyFinished,completedElsewhere);
assert.doesNotMatch(onlyFinished.run('quizPage()'),/id="submitAnswer"/);
const priorResult = browser();
restoreOn(priorResult,roundStart);
priorResult.run('document.querySelector("#answerInput").value="90"; answer(state.session,questionById.get(state.session.ids[1]));');
priorResult.handlers.get('click')({target:{closest:selector=>selector==='button'?{dataset:{},id:'nextQuestion'}:null}});
assert.match(restoreOn(priorResult,newRound),/已恢复 1 组练习进度/);
assert.equal(priorResult.run('savedPaperPractice("paper/qingjiangpu-math").selected'),'95');
const legacyBlank = structuredClone(roundStart);
delete legacyBlank.practiceProgress[0].draftTouched;
const oldBlankDevice = browser();
restoreOn(oldBlankDevice,legacyBlank);
restoreOn(oldBlankDevice,remoteDraft);
assert.equal(oldBlankDevice.run('state.session.selected'),'');
console.log('同轮未输入、主动清空、刷新与再次迁移，以及旧轮完成后恢复新轮草稿均已验证。');

const receiptDevice=browser();
const receipt=restoreOn(receiptDevice,portable);
assert.match(receipt,/最近练习为第 1 课 · 春/);
assert.match(receipt,/1 个词的普通写字格.*1 个待复练词及其写字格.*1 个词的掌握标记/);
assert.match(restoreOn(receiptDevice,portable),/拼音练习无新增记录/);
const failedClear=browser();
const clearedKey=portable.shortAnswerDrafts[0].key;
const readable=failedClear.context.localStorage.getItem;
failedClear.context.localStorage.getItem=key=>{
  if (key===clearedKey) throw new Error('storage unavailable');
  return readable(key);
};
const clearedBackup={format:portable.format,version:1,attempts:[],favorites:[],clearedDrafts:[clearedKey]};
assert.match(restoreOn(failedClear,clearedBackup),/1 份草稿无法写入或读取/);
failedClear.context.localStorage.getItem=readable;
restoreOn(failedClear,clearedBackup);
failedClear.context.draftId=clearedKey;
assert.equal(failedClear.run('state.clearedDrafts[draftId]'),true);
console.log('拼音恢复明细、重复导入提示、草稿清空标记读取失败及重试均已验证。');

const cloudFields = new Map();
const accountTag = 'a'.repeat(64);
const activity = [];
let cloudAccount = accountTag;
const resumeFetch=async(path,options={})=>{
  const method=options.method || 'GET';
  activity.push([path,method]);
  if (options.headers?.['X-Suxue-Account'] && options.headers['X-Suxue-Account']!==cloudAccount)
    return Response.json({error:'登录账号已更换。'},{status:403});
  if (!path.startsWith('/api/account-resume')) {
    if (path==='/api/study-sync') return Response.json(method==='POST'?{added:0}:{attempts:[],next:null});
    return Response.json(method==='POST'?{saved:true}:{favorites:[]});
  }
  const field=new URL(path,'https://school.example').searchParams.get('field');
  if (!field) return Response.json({account:cloudAccount,fields:Object.fromEntries([...cloudFields].map(([k,row])=>[k,row.digest]))});
  const existing=cloudFields.get(field);
  if (method==='GET') return Response.json({...existing,account:cloudAccount});
  const {base,value}=JSON.parse(options.body);
  if ((existing?.digest??null)!==base) return Response.json({error:'stale'},{status:409});
  const digest=Buffer.from(await webcrypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(value)))).toString('hex');
  cloudFields.set(field,{digest,value});
  return Response.json({account:cloudAccount,digest});
};
function cloudBrowser(saved=new Map()) {
  const device=browser(resumeFetch,saved);
  return device;
}
const phone=cloudBrowser(), pad=cloudBrowser();
fillBackupSource(phone);
assert.deepEqual(activity,[]);
await phone.run('accountResume.sync(true)');
assert.match(phone.run('accountResume.panel()'),/关闭本机账号续答/);
assert.ok(cloudFields.has('s:paper/qingjiangpu-math'));
assert.ok(cloudFields.has('i:酝酿') && cloudFields.has('r:酝酿'));
assert.ok(!JSON.stringify([...cloudFields.values()]).includes('合成简答草稿'));
await pad.run('accountResume.sync(true)');
assert.equal(pad.run('savedPaperPractice("paper/qingjiangpu-math").index'),0);
assert.equal(pad.run('readPinyinWritingSnapshot().recentLesson'),'spring');
assert.deepEqual(JSON.parse(pad.run('JSON.stringify(readPinyinWritingSnapshot().review)')),portable.pinyinWriting.review);
pad.run('location.hash="#midterms";start("paper/qingjiangpu-math");');
pad.handlers.get('click')({target:{closest:selector=>selector==='button'?{dataset:{},id:'nextQuestion'}:null}});
editAnswer(pad,'95');
await pad.run('accountResume.sync()');
await phone.run('accountResume.sync()');
assert.equal(phone.run('savedPaperPractice("paper/qingjiangpu-math").selected'),'95');
phone.run('location.hash="#midterms"; start("paper/qingjiangpu-math");');
editAnswer(phone,'96');
editAnswer(pad,'97');
await phone.run('accountResume.sync()');
await pad.run('accountResume.sync()');
assert.match(pad.run('accountResume.panel()'),/都有修改.*清江浦中学期中调研/s);
assert.equal(pad.run('state.session.selected'),'97');
assert.equal(cloudFields.get('s:paper/qingjiangpu-math').value.selected,'96');
await pad.run('accountResume.choose(0,"remote")');
assert.equal(pad.run('state.session.selected'),'96');
phone.run('const masteredBook=readPinyinWritingSnapshot(); delete masteredBook.review["酝酿"]; masteredBook.mastered["酝酿"]=true; localStorage.setItem(pinyinWritingStorage,JSON.stringify(masteredBook))');
await phone.run('accountResume.sync()');
await pad.run('accountResume.sync()');
assert.equal(pad.run('readPinyinWritingSnapshot().mastered["酝酿"]'),true);
const noWrites=[...cloudFields].map(([key,row])=>[key,row.digest]);
cloudAccount='b'.repeat(64);
editAnswer(phone,'88');
await phone.run('accountResume.sync()');
assert.match(phone.run('accountResume.panel()'),/登录账号已更换/);
assert.deepEqual([...cloudFields].map(([key,row])=>[key,row.digest]),noWrites);
phone.run('accountResume.off()');
const beforeOff=activity.length;
await phone.run('accountResume.sync()');
assert.equal(activity.length,beforeOff);
assert.equal(browser().run('accountResume.panel()'),'');
console.log('账号续答通过：手动开启、两端接续、单题草稿、双份拼音笔迹、掌握标记、冲突选择、账号切换、关闭开关与离线隔离。');
const hostedOffline=browser(resumeFetch);
hostedOffline.context.document.documentElement={hasAttribute:key=>key==='data-offline'};
const offlineBefore=activity.length;
assert.equal(hostedOffline.run('accountResume.panel()'),'');
await hostedOffline.run('accountResume.sync(true)');
assert.equal(activity.length,offlineBefore);
const mixedTransfer=browser();
mixedTransfer.run('start("mixed/math/上/5/all");');
const mixedBackup=JSON.parse(mixedTransfer.run('JSON.stringify(backupPayload())'));
assert.ok(mixedBackup.practiceProgress.some(row=>row.key==='mixed/math/上/5/all'));
const mixedRestored=browser();
restoreOn(mixedRestored,mixedBackup);
assert.equal(mixedRestored.run('savedOrdinaryPractice().key'),'mixed/math/上/5/all');

const diagnostic=browser();
for (const [raw,fragment] of [['＋３','多出的部分'],['89 分','对应记录'],['92','平均分']]) {
  diagnostic.context.response={ok:false,raw};
  assert.ok(diagnostic.run('answerExplanation(questionById.get("mid26-qingjiangpu-math-3"),response)').includes(fragment));
}
assert.doesNotMatch(diagnostic.run('answerExplanation(questionById.get("mid26-qingjiangpu-math-3"),{ok:true,raw:"95"})'),/订正提示/);
assert.equal(practice.run('allQuestions.filter(q=>isActiveQuestion(q.id)).every(q=>explanationVideo(q).includes("study-explainer") && reviewScenes(q).some(s=>s.title==="解题思路" || (q.solution || []).some(step=>step.title===s.title)) && reviewScenes(q).at(-1).title==="核对答案")'),true);

const recordWithClip=target.run('recordPage("page-0","all",1)');
assert.equal((recordWithClip.match(/<study-explainer /g)||[]).length,1);
assert.ok(recordWithClip.indexOf('<study-explainer ')<recordWithClip.indexOf('<div class="feedback">'));
assert.equal(practice.run('reviewSpeech({text:"92＋3＝95"},"math")'),'92加3等于95');
assert.equal(practice.run('preferredMandarin([{lang:"zh-CN",name:"普通"},{lang:"zh-CN",name:"增强"}]).name'),'增强');
assert.ok(practice.run('reviewScenes(questionById.get("mid26-qingjiangpu-math-3")).some(s=>s.spoken?.includes("往上数三格"))'));
const beforeRecording=practice.run('JSON.stringify(backupPayload())');
practice.run('reviewRecordings.set("mid26-qingjiangpu-math-3",{audio:{name:"合成测试录音.mp3",url:"blob:synthetic-recording"}})');
assert.equal(practice.run('JSON.stringify(backupPayload())'),beforeRecording);
practice.run('reviewRecordings.clear()');
console.log('语音与视频讲解在答后、错题和记录中可用；本地音视频关联不进入学习备份。');
assert.match(practice.run('explanationVideo(questionById.get("hard-geo-two-map-routes"))'),/视频与语音讲解/);
assert.doesNotMatch(practice.run('explanationVideo(questionById.get("bio-summary-cell-division"))'),/视频/);
assert.equal(practice.run('explanationClips.size'),3);

const lab=browser();
assert.match(lab.run('home()'),/href="#figures"/);
assert.match(lab.run('figureLibrary("math")'),/两条角平分线/);
assert.doesNotMatch(lab.run('figureLibrary("math")'),/玻片与视野/);
assert.equal(lab.run('figureByKey.size'),15);
assert.equal(lab.run('figureByQuestion.size'),118);
lab.run(`
  start('figures/angle-one','#figures/math');
  location.hash='#quiz';
  render();
`);
assert.match(lab.run('app.innerHTML'),/<study-figure data-id="angle-lab-1"><\/study-figure>/);
assert.doesNotMatch(lab.run('app.innerHTML'),/60°|data-answered/);
const beforeFigures=lab.run('JSON.stringify(backupPayload())');
for (const id of lab.run('[...figureByQuestion.keys()]')) {
  lab.context.testId=id;
  assert.equal(lab.run(`[false,true].every(answered=>{
    const q=questionById.get(testId),g=figureByQuestion.get(testId);
    if (!isActiveQuestion(q.id) || g.subject!==q.subject) return false;
    const prompts=figurePrompts(q), view=questionFigure(q,answered);
    if (!prompts || prompts.length!==2 || !prompts.every(t=>t.trim() && !/[<>]/.test(t))) return false;
    if (answered ? view.includes('lab-coach') :
        !view.includes('观察提示') || !view.includes('思路提示') || view.includes('<details open')) return false;
    const model=g.setup(q,answered,'test');
    const initial=model.controls.map(c=>c.value);
    const states=[initial,model.controls.map(c=>c.min),model.controls.map(c=>c.max)];
    for(let f=0;f<=20;f++) states.push(model.frame(f/20,initial));
    if(model.drag) states.push(model.drag(312,176,initial).map((v,i)=>figureStep(model.controls[i],v)));
    return states.every(values=>{
      const {svg,caption}=model.draw(values);
      return svg && caption && !/NaN|Infinity|undefined/.test(svg+caption) &&
        values.length===initial.length && values.every((v,i)=>Number.isFinite(v) &&
          v>=model.controls[i].min && v<=model.controls[i].max);
    });
  })`),true,id);
}
assert.equal(lab.run('JSON.stringify(backupPayload())'),beforeFigures);
for (const [id,v,expected] of [[2,50,[60,10]],[5,40,[15,55]]]) {
  lab.context.caseId='angle-lab-'+id;
  lab.context.angle=v;
  for (const side of [0,1]) {
    lab.context.side=side;
    const caption=lab.run('figureByQuestion.get(caseId).setup(questionById.get(caseId),true).draw([angle,70,side]).caption');
    assert.ok(caption.endsWith('＝'+expected[side]+'°'),caption);
  }
}
lab.run('document.querySelector("#answerInput").value="60";answer(state.session,questionById.get("angle-lab-1"))');
assert.match(lab.run('app.innerHTML'),/答对了.*<study-figure data-id="angle-lab-1" data-answered/s);
const restoredLab=browser();
restoredLab.context.labData=JSON.parse(lab.run('JSON.stringify(backupPayload())'));
restoredLab.run('mergeBackup(labData);mergeBackup(labData);location.hash="#quiz";render()');
assert.equal(restoredLab.run('state.attempts.length'),1);
assert.equal(restoredLab.run('state.session.back'),'#figures/math');
assert.match(restoredLab.run('app.innerHTML'),/data-answered/);
console.log('四科互动图、答前与答后、同侧与异侧、练习恢复和重复导入验证通过。');

const figureDevice = browser();
figureDevice.run(`
  const stamp = dateKey();
  state.attempts=[
    {id:'angle-lab-1',date:stamp,ok:false,time:1,ref:'lab-first'},
    {id:'angle-lab-1',date:stamp,ok:true,time:2,ref:'lab-retry'},
    {id:'angle-lab-2',date:stamp,ok:false,time:3,ref:'lab-second'}
  ];
  state.mistakes={'angle-lab-2':{count:1,time:3}};
  state.favorites=['angle-lab-1','angle-lab-3'];
`);
assert.match(figureDevice.run('home()'),/今日目标 2 \/ 5 题/);
assert.match(figureDevice.run('figureLibrary("math","mode=fresh")'),/data-start="figures\/angle-one\/2"/);
assert.match(figureDevice.run('figureLibrary("math","mode=saved")'),/data-start="figures\/angle-one\/0-2"/);
assert.match(figureDevice.run('figureLibrary("math","mode=wrong")'),/data-start="figures\/angle-one\/1"/);
assert.match(figureDevice.run('figureResults("","all","显微镜")'),/玻片与视野/);
assert.doesNotMatch(figureDevice.run('figureResults("","all","显微镜")'),/一条角平分线/);
assert.match(figureDevice.run('figureResults("biology","all","不存在的内容")'),/查看全部互动题/);
assert.match(figureDevice.run('figurePreview("angle-lab-2","from=math&mode=wrong")'),/href="#figures\/math\?mode=wrong"/);
assert.equal(figureDevice.run('labReturn("#figures/math?mode=wrong&name=extra","#figures")'),'#figures');
figureDevice.run('figureQuery="试题查询";start("figures/angle-one/0-2","#figures/math?mode=saved");save()');
assert.equal(figureDevice.run('state.session.ids.join()'),'angle-lab-1,angle-lab-3');
assert.doesNotMatch(figureDevice.run('JSON.stringify(backupPayload())'),/试题查询/);
const resumedLibrary = browser(undefined,new Map(figureDevice.saved));
assert.equal(resumedLibrary.run('state.session.back'),'#figures/math?mode=saved');
assert.equal(resumedLibrary.run('state.session.ids.join()'),'angle-lab-1,angle-lab-3');
assert.equal(resumedLibrary.run('figurePracticeIds(figureByKey.get("angle-one"),"4").length'),0);
assert.equal(resumedLibrary.run('figurePracticeIds(figureByKey.get("angle-one"),"0-0").length'),0);
console.log('今日星星去重、互动题搜索、收藏和错题筛选、组内选练范围与恢复通过。');

// Keep a typed group answer while checking one question, a subset, or another lesson.
const labDevice=browser();
const labBackup=device=>JSON.parse(device.run('JSON.stringify(backupPayload())'));
const labGroup='figures/angle-one', labItem='search-question/angle-lab-2';
const openLab=(device,key,back='#figures/math')=>{
  device.context.testKey=key;
  device.context.testBack=back;
  device.run('location.hash=testBack;render();start(testKey,testBack);location.hash="#quiz";render()');
};
openLab(labDevice,labGroup);
const untouched=labBackup(labDevice);
editAnswer(labDevice,'60');
openLab(labDevice,labItem,'#figures/math?mode=saved');
labDevice.handlers.get('click')({target:{closest:selector=>selector==='button'?{dataset:{option:'2'}}:null}});
assert.equal(labDevice.run('state.session.selected'),'10° 和 60°');
assert.match(labDevice.run('figurePreview("angle-lab-2")'),/继续这题/);
assert.match(labDevice.run('figureLibrary("math")'),/其他未完成的互动练习.*#quiz\/lab\/figures\/angle-one/s);
labDevice.run('start("search-question/angle-lab-2")');
assert.equal(labDevice.run('state.session.back'),'#learn/math-angle-lab');
openLab(labDevice,labItem,'#figures/math?mode=saved');
assert.equal(labDevice.run('state.session.back'),'#figures/math?mode=saved');
labDevice.run('location.hash="#quiz/lab/figures/angle-one";render()');
assert.equal(labDevice.run('location.hash'),'#quiz');
assert.equal(labDevice.run('state.session.selected'),'60');
assert.match(labDevice.run('app.innerHTML'),/value="60"/);
openLab(labDevice,labGroup+'/0-2','#figures/math?mode=saved');
editAnswer(labDevice,'59');
labDevice.run('start("daily")');
const withDrafts=labBackup(labDevice);
assert.equal(withDrafts.practiceProgress.length,1);
assert.equal(withDrafts.practiceProgress[0].key,'daily');
assert.equal(withDrafts.labProgress.length,3);
assert.equal(withDrafts.attempts.length,0);
assert.ok(!labDevice.run('Object.hasOwn(backupPayload(false,false),"labProgress")'));
const labReload=browser(undefined,new Map(labDevice.saved));
openLab(labReload,labGroup);
assert.equal(labReload.run('state.session.selected'),'60');
openLab(labReload,labItem);
assert.equal(labReload.run('state.session.selected'),'10° 和 60°');
openLab(labReload,labGroup+'/0-2');
assert.equal(labReload.run('state.session.selected'),'59');
assert.match(labReload.run('home()'),/继续每日练习/);
labReload.run('location.hash="#quiz/lab/figures/missing";render()');
assert.equal(labReload.run('location.hash'),'#figures');
const labRestore=browser();
restoreOn(labRestore,untouched);
assert.match(restoreOn(labRestore,withDrafts),/已恢复 4 组练习进度/);
assert.match(restoreOn(labRestore,withDrafts),/已恢复 0 组练习进度/);
openLab(labRestore,labGroup);
assert.equal(labRestore.run('state.session.selected'),'60');
editAnswer(labRestore,'');
const labCleared=browser(undefined,new Map(labRestore.saved));
restoreOn(labCleared,withDrafts);
openLab(labCleared,labGroup);
assert.equal(labCleared.run('state.session.selected'),'');
assert.equal(labCleared.run('state.session.draftTouched'),true);
const badLab=structuredClone(withDrafts);
badLab.labProgress.push(badLab.labProgress[0]);
assert.throws(()=>restoreOn(labCleared,badLab),/练习进度有误/);
assert.equal(labCleared.run('state.session.selected'),'');
assert.equal(labCleared.run('validLabSession({key:"lab/figures/angle-one/2-0",ids:["angle-lab-3","angle-lab-1"]})'),false);
assert.equal(labCleared.run('validLabSession({key:"lab/search-question/angle-lab-1",ids:["angle-lab-2"]})'),false);
const oldLab=structuredClone(untouched);
oldLab.practiceProgress=oldLab.labProgress;
delete oldLab.labProgress;
oldLab.practiceProgress[0].key=labGroup;
oldLab.practiceProgress[0].selected='61';
oldLab.practiceProgress[0].draftTouched=true;
const labLegacy=browser();
restoreOn(labLegacy,oldLab);
openLab(labLegacy,labItem);
openLab(labLegacy,labGroup);
assert.equal(labLegacy.run('state.session.selected'),'61');
assert.equal(labLegacy.run('state.session.runRef'),oldLab.practiceProgress[0].runRef);
const oneLab=browser();
openLab(oneLab,'search-question/angle-lab-1');
oneLab.run('document.querySelector("#answerInput").value="60";answer(state.session,questionById.get("angle-lab-1"))');
assert.match(oneLab.run('figurePreview("angle-lab-1")'),/查看本题反馈/);
const oldRun=labBackup(oneLab);
oneLab.handlers.get('click')({target:{closest:selector=>selector==='button'?{dataset:{},id:'nextQuestion'}:null}});
assert.equal(oneLab.run('labResumeCards()'),'');
openLab(oneLab,'search-question/angle-lab-1');
editAnswer(oneLab,'58');
const newRun=labBackup(oneLab);
const otherLab=browser();
restoreOn(otherLab,oldRun);
restoreOn(otherLab,newRun);
restoreOn(otherLab,oldRun);
openLab(otherLab,'search-question/angle-lab-1');
assert.equal(otherLab.run('state.session.selected'),'58');

cloudFields.clear();
cloudAccount=accountTag;
const labPhone=cloudBrowser(), labPad=cloudBrowser();
restoreOn(labPhone,withDrafts);
await labPhone.run('accountResume.sync(true)');
assert.equal(cloudFields.get('s:lab/figures/angle-one').value.selected,'60');
assert.equal(cloudFields.get('s:lab/figures/angle-one/0-2').value.selected,'59');
assert.equal(cloudFields.get('s:lab/search-question/angle-lab-2').value.selected,'10° 和 60°');
await labPad.run('accountResume.sync(true)');
openLab(labPad,labGroup);
assert.equal(labPad.run('state.session.selected'),'60');
editAnswer(labPad,'62');
openLab(labPhone,labGroup);
editAnswer(labPhone,'63');
await labPhone.run('accountResume.sync()');
await labPad.run('accountResume.sync()');
assert.match(labPad.run('accountResume.panel()'),/都有修改.*一条角平分线/s);
assert.equal(labPad.run('state.session.selected'),'62');
await labPad.run('accountResume.choose(0,"remote")');
assert.equal(labPad.run('state.session.selected'),'63');
openLab(labPad,labItem);
assert.equal(labPad.run('state.session.selected'),'10° 和 60°');
console.log('互动图题组、筛选子集、单题与每日进度各自保留，旧版恢复、清空、换轮、返回和双端冲突处理通过。');

// The same recall tests run against the packaged offline page.
{
  const device=browser();
  const run=code=>device.run(code);
  run('location.hash="#recall";render()');
  const act=(recall,value='')=>{device.context.btn={dataset:{recall,value}}; return run('handleRecall(btn);app.innerHTML')};
  let v=run('recallPage()');
  assert.match(v,/水何澹澹/);
  assert.doesNotMatch(v,/山岛竦峙/);
  assert.match(v,/基础精选 <b>56/);
  let snapshot=run('JSON.stringify(backupPayload())');
  assert.match(act('reveal'),/山岛竦峙/);
  assert.match(act('again'),/气温/);
  assert.match(act('subject','chinese'),/水何澹澹/);
  assert.match(act('subject'),/气温/);
  assert.match(act('source','wrong'),/暂时没有待订正/);
  assert.match(act('source','saved'),/做题时点一下收藏/);
  assert.match(act('source','recent'),/还没有作答记录/);
  assert.match(act('source','starter'),/气温/);
  for(let i=0;i<7;i++){act('reveal');act('got')}
  assert.match(act('reveal'),/先放一放/);
  v=act('later');
  assert.match(v,/一遍想起 7 张 · 回想后记起 0 张 · 稍后再练 1 张/);
  assert.match(act('next'),/0 \/ 8/);
  assert.equal(run('JSON.stringify(backupPayload())'),snapshot);
  run('start("daily");state.session.selected="草稿";state.session.draftTouched=true;save();location.hash="#recall";state.mistakes={"angle-lab-1":{time:12},"rational-1":{time:11}}');
  v=act('source','wrong');
  assert.match(v,/study-figure data-id="angle-lab-1"/);
  assert.doesNotMatch(v,/data-answered|60°/);
  assert.match(act('reveal'),/data-answered/);
  act('got');
  assert.match(act('reveal'),/C　−4/);
  assert.match(act('got'),/先继续未完练习/);
  act('practice','rational-1');
  assert.equal(run('state.session.selected'),'草稿');
  run('state.favorites=["angle-lab-3","angle-lab-4","angle-lab-3"];state.attempts=[{id:"rational-1",date:"2026-12-16",time:0},{id:"rational-2",date:"2026-12-14",time:1},{id:"rational-1",date:"2026-12-16",time:3}];');
  assert.match(act('source','recent'),/最近作答 <b>2<\/b>.*最小的数/s);
  assert.match(act('source','saved'),/已收藏 <b>2<\/b>.*angle-lab-3/s);
  run('state.favorites=["angle-lab-4"]');
  assert.match(run('recallPage()'),/angle-lab-4/);
  run('state.favorites=[]');
  assert.match(run('recallPage()'),/做题时点一下收藏/);
  run('state.mistakes={};state.attempts=[];state.session=null;state.practiceArchive={}');
  // Offline media are binary payloads. Their base64 can contain the letters NaN.
  const markup=html=>html.replace(/data:(?:image|video|audio)\/[\w.+-]+;base64,[\w+/=]+/g,'asset');
  let count=0;
  for (const id of run('allQuestions.filter(q=>isActiveQuestion(q.id)).map(q=>q.id)')){
    device.context.id=id;
    run('state.favorites=[id]');
    v=run('recallPage()');
    assert.match(v,/翻开答案/);
    assert.doesNotMatch(markup(v),/data-answered|class="rc-result"|class="worked-solution"|undefined|NaN/,id);
    if(run('!!questionById.get(id).table')) assert.match(v,/<table/);
    if(run('!!questionById.get(id).diagram')) assert.match(v,/<img/);
    if(run('!!questionById.get(id).numberLine')) assert.match(v,/number-line/);
    if(run('figureByQuestion.has(id)')) assert.match(v,/<study-figure/);
    v=act('reveal');
    assert.match(v,/参考答案/);
    assert.match(v,/解题思路/);
    assert.doesNotMatch(markup(v),/undefined|NaN/,id);
    count++;
  }
  console.log('recall round, resume, isolation and '+count+' active cards passed');
  const integrated=browser();
  const check=program=>integrated.run(program);
  const click=(recall,value='')=>integrated.handlers.get('click')({target:{closest:selector=>selector==='button'?{dataset:{recall,value}}:null}});
  check('state.mistakes={"rational-1":{time:10}};state.favorites=["cells-1"];location.hash="#recall/saved";render()');
  assert.equal(check('location.hash'),'#recall');
  assert.match(check('app.innerHTML'),/植物细胞/);
  click('reveal');
  assert.match(check('app.innerHTML'),/叶绿体/);
  check('location.hash="#recall/wrong";render()');
  assert.match(check('app.innerHTML'),/最小的数/);
  click('reveal');
  click('got');
  assert.match(check('app.innerHTML'),/一遍想起 1/);
  click('source','saved');
  assert.match(check('app.innerHTML'),/参考答案/);
  assert.equal(check('state.attempts.length'),0);
  click('got');
  click('practice','cells-1');
  assert.equal(check('state.session.ids[0]'),'cells-1');
  console.log('Integrated routing, source selection and official practice passed');
  assert.equal(check("state.session.back"),"#recall");
}

// Calendar navigation, all of its totals, and display tools are read-only.
{
  const log=browser();
  const j=code=>log.run(code);
  j(`state.attempts=[
    {id:'angle-lab-1',ref:'one',ok:false,date:'2024-12-28',time:1},
    {id:'angle-lab-1',ref:'two',ok:true,date:'2024-12-28',time:2},
    {id:'angle-lab-1',ref:'three',ok:true,date:'2024-12-28',time:3},
    {id:'cells-1',ref:'four',ok:false,date:'2024-12-29',time:4},
    {id:'cells-1',ref:'five',ok:true,date:'2025-01-01',time:5},
    {id:'cells-1',ref:'six',ok:true,date:'2025-01-01',time:6},
    {id:'angle-lab-3',ref:'seven',ok:false,date:'2024-10-07',time:7}
  ].reverse();`);
  const snapshot=j('JSON.stringify(backupPayload(true))');
  assert.equal(j('[0,1,2,3,4,5,6].map(journal.stage).join()'),'0,1,1,2,2,3,3');
  assert.equal(j('journal.summary(journal.rows()).fixed'),2);
  assert.equal(j('journal.inScope(journal.rows(),{week:"2025-01-03"}).length'),6);
  assert.equal(j('journal.inScope(journal.rows(),{day:"2025-01-01",result:"fixed"},"biology")[0].ref'),'five');
  const garden=j('journal.garden(journal.rows(),journal.filters("day=2024-12-28","2025-01-03"),"","2025-01-03")');
  assert.equal((garden.match(/class="garden-plant"/g)||[]).length,7);
  assert.match(garden,/练 1 道不同的题，作答 3 次，订正成功 1 次/);
  assert.match(garden,/week=2024-12-27/);
  assert.match(garden,/day=2025-01-03/);
  assert.match(garden,/aria-current="date"/);
  assert.match(j('journal.garden([],journal.filters(),"","2024-03-01")'),/day=2024-02-29/);
  assert.equal(j('journal.query(journal.filters("day=2024-02-30&result=oops"))'),'');
  assert.equal(j('journal.query(journal.filters("week=2099-12-30","2025-01-01"))'),'');
  assert.equal(j('recordReturn("#stats/biology/1?day=2025-01-01&result=fixed&unknown=1")'),'#stats/biology/1?day=2025-01-01&result=fixed');
  j('location.hash="#stats/biology/1?day=2025-01-01&result=fixed";render()');
  assert.match(j('app.innerHTML'),/七日花园.*分科进度与复练.*导入与备份.*答题明细/s);
  assert.match(j('app.innerHTML'),/href="#record\/five\/biology\/1\?day=2025-01-01&amp;result=fixed"/);
  assert.doesNotMatch(j('app.innerHTML'),/#record\/six/);
  j('location.hash="#record/five/biology/1?day=2025-01-01&result=fixed";render()');
  assert.match(j('app.innerHTML'),/href="#stats\/biology\/1\?day=2025-01-01&amp;result=fixed"/);
  assert.equal(j('JSON.stringify(backupPayload(true))'),snapshot);
  j('start("record-one/cells-1","#stats/biology/1?day=2025-01-01&result=fixed")');
  assert.equal(j('state.session.back'),'#stats/biology/1?day=2025-01-01&result=fixed');
  assert.match(j('quizPage()'),/study-pad data-id="cells-1"/);
  const beforeTools=j('JSON.stringify(backupPayload(true))');
  const toggle=tool=>log.handlers.get('click')({target:{closest:()=>({
    dataset:{quizTool:tool},setAttribute(){},querySelector:()=>({}),closest:()=>({classList:{toggle(){}}})
  })}});
  toggle('size');toggle('focus');
  assert.match(j('quizPage()'),/quiet-quiz large-type.*退出专注/s);
  toggle('focus');toggle('size');
  assert.doesNotMatch(j('quizPage()'),/quiet-quiz|large-type/);
  assert.equal(j('JSON.stringify(backupPayload(true))'),beforeTools);
  assert.match(j('home()'),/口袋复习卡.*互动图实验室.*七日花园/s);
  assert.match(j('questionById.get("history-upper-cloze-supplement-38").steps[2].label'),/由西域传入中原/);
  j(`state.attempts=Array.from({length:26},(_,i)=>({id:"cells-1",ref:"past-"+i,date:"2024-12-27",time:i,ok:false}))`);
  assert.match(j('historyList("biology",1,{week:"2025-01-02",result:"wrong"})'),/stats\/biology\/2\?week=2025-01-02&amp;result=wrong/);
  console.log('七日花园跨年和闰日、重复作答去重、错后订正、筛选分页返回、专注大字和备份隔离通过。');
}

// Separate v1 lists must retain the exact active exercise and the suspended one after a move.
{
  const oldDevice=browser();
  fillBackupSource(oldDevice);
  openLab(oldDevice,labGroup);
  oldDevice.run('document.querySelector("#answerInput").value="60";answer(state.session,questionById.get("angle-lab-1"))');
  clickNext(oldDevice);
  oldDevice.handlers.get('click')({target:{closest:selector=>selector==='button'?{dataset:{option:'2'}}:null}});
  oldDevice.run('state.difficulty="challenge"');
  const toggle=(device,tool)=>device.handlers.get('click')({target:{closest:()=>({
    dataset:{quizTool:tool},setAttribute(){},querySelector:()=>({}),closest:()=>({classList:{toggle(){}}})
  })}});
  toggle(oldDevice,'size'); toggle(oldDevice,'focus');
  const snapshot=labBackup(oldDevice);
  assert.deepEqual(snapshot.practiceCursor,{active:snapshot.labProgress[0].runRef,
    paused:snapshot.practiceProgress.find(s=>s.key==='mistakes').runRef});
  assert.deepEqual(snapshot.displayPreferences,{difficulty:'challenge',quietQuiz:true,largeQuiz:true});
  assert.doesNotMatch(oldDevice.run('JSON.stringify(backupPayload(false,false))'),/practiceCursor|displayPreferences/);
  const fresh=browser();
  restoreOn(fresh,snapshot);
  const freshReload=browser(undefined,new Map(fresh.saved));
  restoreOn(freshReload,snapshot);
  assert.equal(freshReload.run('state.session.key'),'lab/figures/angle-one');
  assert.equal(freshReload.run('state.session.index'),1);
  assert.equal(freshReload.run('state.session.selected'),'10° 和 60°');
  assert.equal(freshReload.run('state.pausedPractice.selected'),'向西 2 米');
  assert.equal(freshReload.run('state.difficulty'),'challenge');
  assert.match(freshReload.run('quizPage()'),/quiet-quiz large-type.*第 2 \/ 3 题/s);
  assert.equal(freshReload.run('state.attempts.length'),2);
  freshReload.run('start("mistakes"); state.session.selected="新设备的答案"; state.difficulty="basic"');
  toggle(freshReload,'size'); toggle(freshReload,'focus');
  assert.match(restoreOn(freshReload,snapshot),/保留本机进度/);
  assert.equal(freshReload.run('state.session.selected'),'新设备的答案');
  assert.equal(freshReload.run('state.pausedPractice.selected'),'10° 和 60°');
  assert.deepEqual(labBackup(freshReload).displayPreferences,{difficulty:'basic',quietQuiz:false,largeQuiz:false});

  oldDevice.run('start("paper-item/qingjiangpu-math/"+midtermPapers.get("qingjiangpu-math").ids[1]);state.session.selected="95";save()');
  const paperMove=labBackup(oldDevice);
  assert.equal(paperMove.practiceCursor.beforePaperItem,snapshot.practiceCursor.active);
  const paperTarget=browser();
  restoreOn(paperTarget,paperMove);
  paperTarget.run('location.hash="#quiz";render()');
  assert.equal(paperTarget.run('state.session.selected'),'95');
  paperTarget.run('location.hash="#midterms";render()');
  assert.equal(paperTarget.run('state.session.runRef'),snapshot.practiceCursor.active);
  assert.equal(paperTarget.run('state.pausedPractice.runRef'),snapshot.practiceCursor.paused);

  const oldFormat=structuredClone(snapshot);
  delete oldFormat.practiceCursor;
  delete oldFormat.displayPreferences;
  const oldRestore=browser();
  restoreOn(oldRestore,oldFormat);
  assert.equal(oldRestore.run('state.difficulty'),'all');
  openLab(oldRestore,labGroup);
  assert.equal(oldRestore.run('state.session.index'),1);
  const finishedTarget=browser();
  restoreOn(finishedTarget,{...snapshot,finishedPracticeRefs:[snapshot.practiceCursor.active]});
  assert.notEqual(finishedTarget.run('state.session?.runRef'),snapshot.practiceCursor.active);
  const invalidTarget=browser();
  assert.throws(()=>restoreOn(invalidTarget,{...snapshot,practiceCursor:{active:'bad',paused:null}}),/记录有误/);
  assert.throws(()=>restoreOn(invalidTarget,{...snapshot,displayPreferences:{...snapshot.displayPreferences,quietQuiz:1}}),/记录有误/);
  assert.equal(invalidTarget.saved.size,0);
  invalidTarget.context.localStorage.setItem=()=>{throw new Error('quota');};
  assert.throws(()=>restoreOn(invalidTarget,snapshot),/无法写入学习记录/);
  assert.equal(invalidTarget.run('quietQuiz || largeQuiz || state.difficulty!=="all"'),false);
  console.log('换账号续练定位、互动图选项、单题返回、暂停复练、难度和显示偏好、旧版兼容、冲突与存储失败保护通过。');
}

// A personal HTML copy is an ordinary offline build plus one inert JSON snapshot.
// Exercise the same handoff on the web and against a real CLI-built document.
{
  const old=browser();
  const literal='在纸上比较 1 < 2 和 3 > 2。示例 </script><strong>原文</strong> & “文字” $&';
  old.context.literal=literal;
  old.run('start("daily"); localStorage.setItem([...shortAnswerDraftKeys][0],literal); save()');
  openLab(old,labGroup);
  old.run('document.querySelector("#answerInput").value="60";answer(state.session,questionById.get("angle-lab-1"))');
  clickNext(old);
  old.handlers.get('click')({target:{closest:selector=>selector==='button'?{dataset:{option:'2'}}:null}});
  const local=JSON.parse(old.run('JSON.stringify(backupPayload(true))'));
  assert.equal(local.practiceProgress[0].key,'daily');
  assert.equal(local.labProgress[0].index,1);
  const homework=[{id:'homework-'+'5'.repeat(40),ref:'review:synthetic:0',subject:'math',term:'上',ok:false,
    date:'2026-12-10',time:1796851200000,prompt:literal,reference:['1 < 2','3 > 2'],explanation:'保留 <b>符号</b>'}];
  const item=local.labProgress[0], complete='c'.repeat(32);
  const fields=[['s:practice',local.practiceProgress[0]],['s:'+item.key,item],['cursor',item.runRef],
    ['f:'+complete,true],['group','spring'],['lesson','spring'],['i:酝酿',[[[[10,20]]],[]]],
    ['r:酝酿',[[],[[[30,40]]]]],['r:镶边',true]];
  const cloudAttempts=[local.attempts[0],{id:'cells-1',ref:'synthetic-remote',ok:false,date:'2026-12-11',time:1}];
  const copy=old.run('workspaceCopy');
  const cloud=copy.cloudBackup(cloudAttempts,['cells-1'],fields);
  assert.equal(cloud.practiceCursor.active,item.runRef);
  assert.equal(cloud.finishedPracticeRefs[0],complete);
  assert.equal(cloud.labProgress[0].selected,'10° 和 60°');
  assert.equal(cloud.pinyinWriting.mastered['镶边'],true);
  assert.throws(()=>copy.cloudBackup([],[],[['s:practice',item]]),/无法核对/);
  const pack={createdAt:'2026-12-15T02:00:00.000Z',local,cloud,homework};
  const encoded=await copy.seal(pack);
  assert.doesNotMatch(encoded,/</);
  const marker='<script id="suxue-snapshot" type="application/json"></script>';
  const shell=process.argv[2]?html:'<!doctype html><html data-offline lang="zh-CN"><body>'+marker+'</body></html>';
  const file=copy.insert(shell,encoded);
  assert.equal(file.split('</script>').length,shell.split('</script>').length);
  assert.ok(!file.includes(literal));
  assert.throws(()=>copy.insert(file,encoded),/版本不匹配/);
  assert.throws(()=>copy.insert(shell+marker,encoded),/版本不匹配/);

  const fresh=browser();
  const moved=fresh.run('workspaceCopy');
  const parsed=await moved.parse(file);
  assert.equal(parsed.homework[0].prompt,literal);
  assert.equal((await moved.parse(encoded)).local.shortAnswerDrafts[0].text,literal);
  assert.equal((await moved.parse(JSON.stringify(local))).legacy,true);
  await assert.rejects(moved.parse(shell),/没有个人存档/);
  const damaged=JSON.parse(encoded);
  damaged.payload+=' ';
  await assert.rejects(moved.parse(JSON.stringify(damaged)),/校验失败/);
  await assert.rejects(moved.parse(encoded.slice(0,-4)));
  const broken={...pack,cloud:{...cloud,practiceProgress:[{...cloud.practiceProgress[0],index:-1}]}};
  assert.throws(()=>moved.apply(broken),/进度有误/);
  await assert.rejects(moved.seal(broken),/进度有误/);
  assert.equal(fresh.saved.size,0,'仅核对或损坏的存档不能写入设备');
  assert.equal(fresh.run('state.attempts.length'),0);
  assert.match(moved.apply(parsed),/已合并 1 条答题记录/);
  assert.match(moved.apply(parsed),/已合并 0 条答题记录/);
  assert.equal(fresh.run('state.attempts.length'),2);
  assert.equal(fresh.run('favoriteIds().join()'),'cells-1');
  assert.equal(fresh.run('mistakeIds().join()'),'cells-1');
  assert.equal(fresh.run('state.session.runRef'),item.runRef);
  assert.equal(fresh.run('state.session.selected'),'10° 和 60°');
  assert.equal(fresh.run('savedOrdinaryPractice().key'),'daily');
  assert.equal(fresh.saved.get(local.shortAnswerDrafts[0].key),literal);
  assert.equal(fresh.run('readPinyinWritingSnapshot().review["酝酿"][1][0][0][1]'),40);
  assert.equal(fresh.run('state.finishedPracticeRefs["'+complete+'"]'),true);
  assert.equal(fresh.saved.has('suxue-account-resume-v1'),false);

  // Opening a copy shows a preview and never restores data without confirmation.
  const empty=browser();
  empty.context.document.getElementById=id=>id==='suxue-snapshot'?{textContent:encoded}:null;
  empty.run('location.hash="#transfer";render()');
  await empty.run('workspaceCopy.run("inside")');
  assert.match(empty.run('app.innerHTML'),/data-transfer="apply"/);
  assert.match(empty.run('app.innerHTML'),/&lt;\/script&gt;&lt;strong&gt;原文&lt;\/strong&gt;/);
  assert.doesNotMatch(empty.run('app.innerHTML'),/<strong>原文<\/strong>|<b>符号<\/b>/);
  assert.equal(empty.saved.size,0);
  const chooseFile=text=>empty.handlers.get('change')({target:{id:'moveInput',files:[{text:async()=>text}]}});
  await chooseFile(JSON.stringify(damaged));
  assert.doesNotMatch(empty.run('app.innerHTML'),/data-transfer="apply"/);
  await empty.run('workspaceCopy.run("apply")');
  assert.equal(empty.saved.size,0,'坏文件须清除上次预览，防止误恢复');
  // An empty local snapshot can recover the active lab and handwriting entirely from the old account.
  const cloudOnly=await copy.seal({...pack,local:labBackup(empty)});
  await chooseFile(cloudOnly);
  assert.equal(empty.saved.size,0);
  await empty.run('workspaceCopy.run("apply")');
  assert.match(empty.run('app.innerHTML'),/接着做第 2 题/);
  assert.equal(empty.run('state.session.runRef'),item.runRef);
  assert.equal(empty.run('readPinyinWritingSnapshot().recentLesson'),'spring');
  const reopenedTransfer=browser(undefined,empty.saved);
  assert.equal(reopenedTransfer.run('state.workspaceHomework.length'),1);
  assert.equal(reopenedTransfer.run('workspaceCopy.panel().includes("上次恢复的聊天作业")'),true);
  assert.ok(!reopenedTransfer.run('JSON.stringify(backupPayload(true)).includes("review:synthetic:0")'));
  console.log('随身版 HTML 和 JSON、校验与预览不写入、特殊字符、重复恢复、云端笔迹、普通练习和互动续练通过。');
}

// The map is computed from existing records. A wrong answer must never replace
// the original quiz, even if the next device has no previous local storage.
{
  const first=browser(), second=browser();
  assert.equal(first.run('mathAtlas.nodes.size'),67);
  assert.equal(first.run('mathAtlas.owners.size'),654);
  assert.equal(first.run('atlasData.flatMap(n=>n.questions).length'),297);
  assert.equal(first.run('atlasData.flatMap(n=>n.questions).filter(q=>q.diagram).length'),29);
  assert.ok(first.run(`[...mathAtlas.nodes.values()].every(n=>
    n.ids.every(id=>isActiveQuestion(id)&&questionById.get(id).subject==='math') &&
    courseByKey.has(n.id) && lessonByTopic.get(n.id).length===5 &&
    mathAtlas.page(n.id).includes(n.name) && n.questions.every(q=>
      answerMatches(q,q.steps?q.steps.map(x=>x.answer):q.correct) &&
      !answerMatches(q,q.steps?q.steps.map(()=>'?'):'?') &&
      (!q.options||q.options.filter(x=>x===q.correct).length===1)))`));
  assert.match(first.run('mathAtlas.page("cnm_058")'),/OA 同侧.*OA 异侧.*angle-lab-2/s);
  assert.match(first.run('mathAtlas.feedback(questionById.get("angle-lab-1"),{ok:false,raw:"10"})'),/∠BOD/);
  first.run(`
    start('daily');
    start('atlas/cnm_058/0-1-2');
    location.hash='#quiz';
    document.querySelector('#answerInput').value='80';
    answer(state.session,questionById.get('cnm_058_q1'));
  `);
  assert.match(first.run('quizPage()'),/80° 是整个角.*atlas\/cnm_058\/3-4/s);
  assert.equal(first.run('mathAtlas.plan(mathAtlas.snapshot())[0].n.id'),'cnm_058');
  first.run("start('atlas/cnm_058/3-4');state.session.selected='25';state.session.draftTouched=true;save()");
  second.context.payload=JSON.parse(first.run('JSON.stringify(backupPayload())'));
  assert.equal(second.context.payload.labProgress.length,2);
  second.run("mergeBackup(payload);mergeBackup(payload)");
  assert.equal(second.run('state.attempts.length'),1);
  assert.equal(second.run('state.session.selected'),'25');
  assert.equal(second.run('savedOrdinaryPractice().key'),'daily');
  assert.ok(second.run(`!validLabSession({...state.session,ids:['cnm_058_q1']})`));
  second.run("location.hash='#quiz/lab/atlas/cnm_058/0-1-2';render()");
  assert.match(second.run('quizPage()'),/80° 是整个角/);
  second.run(`for(const id of ['cnm_058_q1','cnm_058_q2','angle-lab-1'])
    state.attempts.push({id,date:dateKey(),time:Date.now()+1,ok:true})`);
  assert.equal(second.run('mathAtlas.snapshot().marks.get("cnm_058").stage'),3);
  console.log('数学知识地图、题目判定、原题记录、同类补练、独立续答及重复恢复通过。');
}
