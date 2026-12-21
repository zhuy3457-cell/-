const strokes = {
  book:'<path d="M12 6a7 7 0 0 0-9-2v15a7 7 0 0 1 9 2 7 7 0 0 1 9-2V4a7 7 0 0 0-9 2Zm0 0v15"/>',
  home:'<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 21v-6h6v6"/>',
  layers:'<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
  notebook:'<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M3 7h4m-4 5h4m-4 5h4m4-9h5m-5 4h5"/>',
  chart:'<path d="M3 3v18h18M8 16v-4m5 4V8m5 8V5"/>',
  pin:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  search:'<circle cx="10.8" cy="10.8" r="6.3"/><path d="m16 16 4 4"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  target:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  bolt:'<path d="m13 2-8 12h6l-1 8 9-12h-6l1-8Z"/>',
  pencil:'<path d="m4 16-1 5 5-1L20 8l-4-4L4 16Zm9-9 4 4"/>',
  bookmark:'<path d="M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-4-6 4Z"/>',
  download:'<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>',
  math:'<path d="M4 6h6M7 3v6m7-3h6m-15 8 5 5m0-5-5 5m9-4h6m-6 4h6"/>',
  letters:'<path d="m3 18 5-12 5 12m-8-4h6m10 4v-4a2.7 2.7 0 1 0-5.4 0v1.3a2.7 2.7 0 1 0 5.4 0"/>',
  shield:'<path d="M12 3 4 6v5c0 5 4 8 8 10 4-2 8-5 8-10V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  history:'<path d="m3 8 9-5 9 5H3Zm2 12h14m-13-9v6m4-6v6m4-6v6m4-6v6"/>',
  globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  leaf:'<path d="M20 4c-9 0-15 2-15 9a6 6 0 0 0 6 6c7 0 9-6 9-15ZM4 21l9-9"/>',
  activity:'<path d="M3 12h4l3-7 4 14 3-7h4"/>',
  music:'<path d="M9 18V5l11-2v13M9 9l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="17" cy="16" rx="3" ry="2"/>',
  palette:'<path d="M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1.4-3.4 1.5 1.5 0 0 1 1.1-2.6H18a3 3 0 0 0 3-3 9 9 0 0 0-9-9Z"/><path d="M7 11h.1M10 7h.1M15 7h.1M18 11h.1" stroke-width="3"/>',
  monitor:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v4m-4 0h8M7 13h10"/>',
  tools:'<path d="m4 19 9-9m-7-4 3-3 4 4-3 3-4-4Zm10 8 4 4a1.4 1.4 0 0 1-2 2l-4-4M3 20l1 1 3-3-1-1"/>'
};
const icon = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + strokes[name] + '</svg>';
document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
document.querySelectorAll('[data-cat]').forEach(el=>el.innerHTML=diaryCat);
const app = document.querySelector('#app');
const dialog = document.querySelector('#searchDialog');
const searchInput = document.querySelector('#searchInput');
const searchSubject = document.querySelector('#searchSubject');
const searchStatus = document.querySelector('#searchStatus');
const results = document.querySelector('#searchResults');
const allTopics = subjects.flatMap(subject => subject.topics.map(topic => ({...topic, subject})));
const allQuestions = allTopics.flatMap(topic => topic.questions);
const topicByKey = new Map(allTopics.map(topic => [topic.key, topic]));
const questionById = new Map(allQuestions.map(question => [question.id, question]));
const activeSubjectById = new Map(activeSubjects.map(subject=>[subject.id,subject]));
const enabledStudyTerms = ['上'];
const visibleTopic = topic => activeSubjectById.has(topic?.subject.id) && enabledStudyTerms.includes(topic.term);
const isActiveQuestion = id => visibleTopic(topicByKey.get(questionById.get(id)?.topic));
const storageKey = 'suxue-study-v1';
const difficultyLevels = new Map([
  ['basic', ['基础','识记概念、直接代入或做一步运算。']],
  ['standard', ['进阶','在新情境中提取有用信息，并运用一个知识点得出答案。']],
  ['challenge', ['挑战','综合多个条件、比较方案，或完成两步及以上的推理。']]
]);
const cleanLevel = value => difficultyLevels.has(value) ? value : 'all';
let state = {term:'上', difficulty:'all', attempts:[], mistakes:{}, favorites:[], favoriteChanges:{}, favoriteDecisions:{}, clearedDrafts:{}, session:null, pausedPractice:null, practiceArchive:{}, finishedPracticeRefs:{}};
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved) state = {...state, ...saved};
} catch {}
if (!enabledStudyTerms.includes(state.term)) state.term = enabledStudyTerms[0];
state.difficulty = cleanLevel(state.difficulty);
let storageFailed = false;
let backupNotice = '';
let syncNotice = '';
let syncingStudy = false;
let syncNeedsSignIn = false;
const backupSchema = 'suxue-study-backup';
function save() {
  try {
    rememberPractice();
    localStorage.setItem(storageKey, JSON.stringify(state));
    storageFailed = false;
    accountResume.schedule();
  }
  catch { storageFailed = true; }
}
const esc = text => String(text).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const dateKey = (date = new Date()) => [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
const mistakeIds = () => Object.keys(state.mistakes).filter(isActiveQuestion);
const favoriteIds = () => state.favorites.filter(isActiveQuestion);
const retainedFavoriteIds = () => state.favorites.filter(id=>questionById.has(id));
function newStudyRef() {
  return Array.from(crypto.getRandomValues(new Uint32Array(4)),number=>number.toString(16).padStart(8,'0')).join('');
}
function queueFavoriteChange(id,selected) {
  state.favoriteChanges[id] = {id,selected,ref:newStudyRef()};
  state.favoriteDecisions[id] = selected;
}
function applyCloudFavorites(favorites,sent) {
  for (const {id,ref} of sent) {
    if (state.favoriteChanges[id]?.ref===ref) delete state.favoriteChanges[id];
  }
  const merged = new Set(favorites.filter(id=>questionById.has(id)));
  for (const {id,selected} of Object.values(state.favoriteChanges)) {
    if (!questionById.has(id)) continue;
    if (selected) merged.add(id);
    else merged.delete(id);
  }
  for (const id of state.favorites) if (!merged.has(id)) state.favoriteDecisions[id] = false;
  for (const id of merged) state.favoriteDecisions[id] = true;
  state.favorites = [...merged];
  save();
}
const correctQuestionIds = () => {
  const latest = new Map();
  for (const attempt of state.attempts) latest.set(attempt.id,attempt.ok);
  return new Set([...latest].filter(([,ok])=>ok).map(([id])=>id));
};
const reviewIds = unit => unit.practiceIds ?? unit.questions.map(question=>question.id);
const remainingReviewIds = (unit, correctIds) => reviewIds(unit).filter(id=>!correctIds.has(id));
const missedSessionIds = session => [...new Set(session.answers.filter(answer=>!answer.ok && questionById.has(answer.id)).map(answer=>answer.id))];
const endOfSession = s => s.index >= s.ids.length;
const isMistakePractice = key => /^(mistakes(?:\/|$)|one\/|topic-mistakes\/|session-mistakes$)/.test(key);
const isActiveSession = s => !!s && s.ids.length>0 && s.ids.every(isActiveQuestion);
const canResumePractice = session => isActiveSession(session) && !endOfSession(session) &&
  !(session.runRef && state.finishedPracticeRefs[session.runRef]);
const practiceKind = session => isMistakePractice(session?.key) ? 'mistakes' : 'practice';
const resumablePractice = kind => [state.session,state.pausedPractice,...Object.values(state.practiceArchive)]
  .find(session=>canResumePractice(session) && !session.key.startsWith('paper-item/') && practiceKind(session)===kind);
const savedOrdinaryPractice = () => {
  const session = state.practiceArchive.practice;
  return canResumePractice(session) ? session : undefined;
};
const resumeHref = session => session===state.session ? '#quiz' :
  session.key.startsWith('lab/') ? '#quiz/'+session.key :
  '#quiz/'+(session===savedOrdinaryPractice() && session!==resumablePractice('practice') ? 'ordinary' : practiceKind(session));
function activatePractice(session) {
  const previous = state.session;
  if (practiceKind(previous)!==practiceKind(session)) {
    state.pausedPractice = canResumePractice(previous) ? previous : null;
  }
  state.session = session;
  save();
}
const percent = (right,total) => total ? Math.round(right / total * 100) + '%' : '—';
const termName = () => '七年级' + state.term + '册';
const startButton = (key, label, style = 'primary', symbol = '', back = '') => '<button type="button" class="btn '+style+'" data-start="'+key+'"'+(back?' data-back="'+back+'"':'')+'>'+(symbol ? icon(symbol) : '')+label+'</button>';
const pageHead = (title, sub, back = '') => '<div class="page-head">'+back+'<h1>'+title+'</h1><p>'+sub+'</p></div>';
const homeLink = '<a class="crumb" href="#home">学习首页</a>';
const mixedLink = (subjectId = '', label = '自选组卷') => '<a class="btn secondary" href="#mixed'+(subjectId ? '/'+subjectId : '')+'">'+icon('layers')+label+'</a>';
const bankLink = '<a class="crumb" href="#bank">学科题库</a>';
const referenceItems = (sources = []) => sources.map(source=>'<li><a class="crumb" href="'+esc(source.url)+'" target="_blank" rel="noopener">'+esc(source.title)+'</a><p>'+esc(source.note)+'</p></li>').join('');
const reviewCollections = new Map([
  ['english-public-study', {
    subject:'english', name:'英语', icon:'letters', tone:'blue',
    title:'公开资料拓展', keywords:'公开资料拓展 A1 A2 英语',
    subtitle:'读社团通知、图书角告示和义卖对话，再做词组与语法练习。各专题附有公开参考来源。',
    start:'english-public-study', returnLabel:'英语拓展练习', modules:publicStudyCollections.english, byTopic:publicStudyByTopic.english
  }],
  ['math-public-study', {
    subject:'math', name:'数学', icon:'math', tone:'violet',
    title:'公开资料拓展', keywords:'公开资料拓展 苏科版',
    subtitle:'按苏科版七上第 2–4 章编排。计算和应用填空附列式，可核对中间过程。',
    start:'math-public-study', returnLabel:'数学拓展练习', modules:publicStudyCollections.math, byTopic:publicStudyByTopic.math
  }],
  ['chinese-public-study', {
    subject:'chinese', name:'语文', icon:'book', tone:'pink',
    title:'公开资料拓展', keywords:'公开资料拓展 语文阅读',
    subtitle:'练习《世说新语》《观沧海》公开节选与原创短文。材料和参考来源可在专题中查看。',
    start:'chinese-public-study', returnLabel:'语文拓展练习', modules:publicStudyCollections.chinese, byTopic:publicStudyByTopic.chinese
  }],
  ['equation-application', {
    subject:'math', name:'数学', icon:'math', tone:'violet',
    title:'一元一次方程应用', keywords:'一元一次方程应用 行程问题 分段计费 工程 配套 利润 方案选择 答题得分 球赛积分 含参方程 盈亏 古代问题',
    subtitle:'按上传资料的专题三至十二整理。先找等量关系，再作答，提交后可查看列式和检验。',
    start:'equation-application', returnLabel:'一元一次方程应用', modules:equationApplicationModules, byTopic:equationApplicationByTopic
  }],
  ['english-phrases', {
    subject:'english', name:'英语', icon:'letters', tone:'blue', unitLabel:'组资料',
    title:'Unit 1–8 重点词组', keywords:'英语重点词组 短语默写 中译英 中英对照',
    subtitle:'可查看中英对照，按单元或编号范围默写。顶部搜索支持按中文、英文或原编号查找单条词组。',
    start:'english-phrases', returnLabel:'英语重点词组', modules:englishPhraseCollections, byTopic:englishPhraseByTopic
  }],
  ['english-grammar-daily', {
    subject:'english', name:'英语', icon:'letters', tone:'blue', unitLabel:'天',
    title:'语法每日一练 Day 3–11', keywords:'七上英语语法 每日一练',
    subtitle:'按原练习的 Day 3 至 Day 11 排列。可以做一天的完整练习，也可以按题型单独作答。',
    related:{route:'english-pronouns-day2',label:'Day 2 · 人称代词和物主代词'},
    start:'english-grammar-daily', returnLabel:'英语每日一练', modules:englishGrammarModules, byTopic:englishGrammarByTopic
  }],
  ['english-classroom', {
    subject:'english', name:'英语', icon:'letters', tone:'blue',
    title:'Unit 1–5 学案、默写与课外阅读', keywords:'自我介绍 Grammar Integration Welcome Reading 同义句 早读 新学校 柳林风声 快乐王子',
    subtitle:'按单元练词句默写、音标、写作与同义转换。这里也有课外阅读和听力播放器。',
    start:'english-classroom', returnLabel:'英语学案与课外阅读', modules:englishClassroomModules, byTopic:englishClassroomByTopic
  }],
  ['english-vocab-review', {
    subject:'english', name:'英语', icon:'letters', tone:'blue',
    title:'Unit 1–2 词汇与句子默写', keywords:'词汇默写 中文释义 词性 音标 词形 句子默写',
    subtitle:'按原词表顺序写释义和词性，再练词形、重点搭配和整句中译英。',
    start:'english-vocab-review', returnLabel:'词汇与句子默写', modules:englishVocabModules, byTopic:englishVocabByTopic
  }],
  ['english-pronouns-day2', {
    subject:'english', name:'英语', icon:'letters', tone:'blue',
    title:'语法每日一练 Day 2 · 人称代词和物主代词', keywords:'Unit 1 Day 2 英语语法 人称代词 物主代词 主格 宾格',
    subtitle:'先逐行练代词表，再做 20 道变形填空和 10 道单选。填空按代词形式判分，书写时注意 I 和句首大写。',
    start:'english-pronouns-day2', returnLabel:'英语代词 Day 2', modules:englishPronounModules, byTopic:englishPronounByTopic
  }],
  ['math-algebra-review', {
    subject:'math', name:'数学', icon:'math', tone:'violet', unitLabel:'组',
    title:'绝对值与整式化简', keywords:'绝对值化简 整式化简求值 代数式化简 数轴专项',
    subtitle:'按上传的 6 页资料整理。绝对值 10 题，代数式化简求值 18 题，保留两套资料的原题号。',
    start:'math-algebra-review', returnLabel:'绝对值与整式化简', modules:mathAlgebraModules, byTopic:mathAlgebraByTopic
  }],
  ['math-midterm-workout', {
    subject:'math', name:'数学', icon:'math', tone:'violet', unitLabel:'组',
    title:'期中计算强化 10 天', keywords:'期中计算强化 计算必刷 有理数 整式的加减',
    subtitle:'按上传的 10 天练习单编排，每组建议用时 15 分钟。涵盖有理数、绝对值、整式与整体代入。',
    start:'math-midterm-workout', returnLabel:'期中计算强化', modules:mathMidtermModules, byTopic:mathMidtermByTopic
  }],
  ['jiezishu-review', {
    subject:'chinese', name:'语文', icon:'book', tone:'pink',
    title:'《诫子书》诵读与阅读', keywords:'诫子书 诸葛亮 文言文默写 家书家训 意与日去',
    subtitle:'按上传的 4 页整理，练习分句默写、字词翻译、论证分析和对比阅读。',
    start:'jiezishu-review', returnLabel:'《诫子书》专题', modules:jiezishuModules, byTopic:jiezishuByTopic
  }],
  ['geo-daily', {
    subject:'geography', name:'地理', icon:'globe', tone:'teal',
    title:'每日一练 1–6', keywords:'七上地理每日一练 地理每日一练', unitLabel:'组',
    subtitle:'按上传的 6 张练习单编号排列。可以逐组复习，做填空、应用题和材料简答。',
    start:'geo-daily', returnLabel:'地理每日一练', modules:geoDailyModules, byTopic:geoDailyByTopic
  }],
  ['geo-review', {
    subject:'geography', name:'地理', icon:'globe', tone:'teal',
    title:'第一次月考复习', keywords:'地理月考复习 第一次月考', subtitle:'根据你上传的第 1–7 页整理，涵盖资料中的考点 1–102。',
    start:'geo-monthly', returnLabel:'月考复习', modules:geoReviewModules, byTopic:geoReviewByTopic
  }],
  ['history-mindmap', {
    subject:'history', name:'历史', icon:'history', tone:'gold', unitLabel:'课',
    title:'思维导图与史料练习', keywords:'七上历史思维导图 历史导图', noteHeading:'思维导图',
    subtitle:'按上传的第 1–4、8 页整理，覆盖第 1–8、15–16 课。',
    start:'history-mindmap', returnLabel:'历史思维导图', modules:historyMindmapModules, byTopic:historyMindmapByTopic
  }],
  ['history-review', {
    subject:'history', name:'历史', icon:'history', tone:'gold',
    title:'时间轴与默写', keywords:'时间轴 历史默写 七上历史 夏商周', subtitle:'按上传资料整理史前时期、夏商周与秦统一的时间轴和考点。',
    start:'history-timeline', returnLabel:'历史复习', modules:historyReviewModules, byTopic:historyReviewByTopic
  }],
  ['biology-review', {
    subject:'biology', name:'生物学', icon:'leaf', tone:'green',
    title:'苏科版期中复习', keywords:'生物期中复习 显微镜 苏科版期中复习',
    subtitle:'按你上传的第 1–5、7–10 页可见内容整理，覆盖苏科版七年级上册第一、二单元的相关考点。',
    start:'biology-midterm', returnLabel:'生物期中复习', modules:biologyReviewModules, byTopic:biologyReviewByTopic
  }],
  ['civics-review', {
    subject:'civics', name:'道德与法治', icon:'shield', tone:'teal',
    title:'课课贴复习', keywords:'七上道法 道法课课贴 道德与法治课课贴',
    subtitle:'按你上传的第 1–4、6、8、10 页整理，共 63 张问答卡。第一单元已覆盖考点 1–27。',
    start:'civics-cards', returnLabel:'道法课课贴', modules:civicsReviewModules, byTopic:civicsReviewByTopic
  }]
]);
for (const id of new Set(sevenUpperReview.map(module=>module.subject))) {
  const subject = activeSubjectById.get(id);
  const modules = sevenUpperReview.filter(module=>module.subject===id);
  const route = id+'-upper-review';
  reviewCollections.set(route,{
    subject:id,name:subject.name,icon:subject.icon,tone:subject.tone,
    title:'七上复习 · '+subject.name,keywords:'七上 期末复习',
    subtitle:'按考点分组，读完要点后可直接做对应练习。',
    start:route,returnLabel:subject.name+'七上复习',modules,
    byTopic:new Map(modules.map(module=>[module.key,module]))
  });
}
for (const [id,modules] of Object.entries(jiangsuUpperCollections)) {
  const subject = activeSubjectById.get(id);
  const route = id+'-public-study';
  reviewCollections.set(route,{
    subject:id,name:subject.name,icon:subject.icon,tone:subject.tone,
    title:'江苏公开题型拓展',keywords:'江苏 七上 公开资料 期中 期末 拓展',
    subtitle:'参考江苏公开试卷考点编写的 24 道原创练习，含完整材料和解析。进入主题可查看参考试卷链接。',
    start:route,returnLabel:subject.name+'公开题型拓展',modules,byTopic:publicStudyByTopic[id]
  });
}
const reviewRouteByTopic = new Map([...reviewCollections].flatMap(([route,collection])=>collection.modules.map(module=>[module.key,route])));
const reviewRouteByStart = new Map([...reviewCollections].map(([route,collection])=>[collection.start,route]));
const studyHref = key => visibleTopic(topicByKey.get(key))
  ? reviewRouteByTopic.has(key) ? '#'+reviewRouteByTopic.get(key)+'/'+key : lessonByTopic.has(key) ? '#learn/'+key : ''
  : '';
const normalizeSearch = text => text.normalize('NFKC').toLowerCase()
  .replace(/\b(day|unit)[\s-]*(?=\d)/g,'$1')
  .replace(/(\p{Script=Han})(?=[a-z0-9])/gu,'$1 ').replace(/([a-z0-9])(?=\p{Script=Han})/gu,'$1 ')
  .replace(/[·、，,：:]/g,' ').trim();
const searchSubjectNames = [
  ...activeSubjects.map(({id,name})=>[name,id]),
  ['道法','civics'],['政治','civics'],['生物','biology']
].sort((a,b)=>b[0].length-a[0].length);
const topicSearchIndex = allTopics.filter(visibleTopic).map(topic=>{
  const collection = reviewCollections.get(reviewRouteByTopic.get(topic.key));
  const module = collection?.byTopic.get(topic.key);
  const name = topic.subject.name;
  const volume = topic.term+'册';
  const shortGrade = '七'+topic.term;
  return {
    topic,
    title:normalizeSearch(topic.title),
    scope:normalizeSearch([name,volume,'七年级'+volume,shortGrade,name+volume,shortGrade+name].join(' ')),
    detail:normalizeSearch([topic.description,module?.range,collection?.keywords,lessonByTopic.get(topic.key)?.[0]].filter(Boolean).join(' '))
  };
});
const questionSearchIndex = topicSearchIndex.flatMap(({topic,title,scope})=>topic.questions.map(question=>({
  question, topic, title:normalizeSearch(question.prompt), scope:title+' '+scope, detail:normalizeSearch([question.material,question.table?.caption,...(question.table?.headers ?? []),
    ...(question.table?.rows.flat() ?? [])].filter(Boolean).join(' '))
})));
searchSubject.innerHTML += activeSubjects.map(({id,name})=>'<option value="'+esc(id)+'">'+esc(name)+'</option>').join('');
const courseSearchIndex = [...courseByKey.values()].filter(course=>enabledStudyTerms.includes(course.term)).map(course=>{
  const {name} = activeSubjectById.get(course.subjectId);
  const volume = course.term+'册';
  return {course, name, title:normalizeSearch(course.title),
    scope:normalizeSearch([name,volume,'七年级'+volume,'七'+course.term+name,name+volume].join(' ')),
    detail:normalizeSearch([course.description,lessonByTopic.get(course.key)?.[0],
      course.textbook ? '第 '+course.textbook.page+' 页' : ''].filter(Boolean).join(' '))};
});
const phraseSearchKey = text => normalizeSearch(text).replace(/[’‘ʼ]/g,"'")
  .replace(/[^\p{L}\p{N}']+/gu,' ').trim();
const phraseSearchIndex = englishPhraseCollections.flatMap(unit=>unit.questions.map(question=>{
  const chinese = question.prompt.replace(/^\d+\.\s*/,'');
  const forms = question.steps.flatMap(step=>[step.answer,...step.aliases]);
  return {
    unit, question, number:parseInt(question.prompt,10),
    values:[...new Set([chinese,...forms].map(phraseSearchKey))]
  };
}));
function lessonLink(key, style = 'btn secondary') {
  const href = studyHref(key);
  return href ? '<a class="'+style+'" href="'+href+'">'+(reviewRouteByTopic.has(key)?'看复习卡':'看讲解')+'</a>' : '';
}
const termTabs = () => enabledStudyTerms.length<2 ? '' : '<div class="segmented" role="group" aria-label="选择册次">'+enabledStudyTerms.map(term => '<button type="button" data-term="'+term+'" aria-pressed="'+(state.term === term)+'">'+term+'册</button>').join('')+'</div>';
function topicsIn(subject, term = state.term) { return subject.topics.filter(topic => topic.term === term && enabledStudyTerms.includes(topic.term)); }
const questionLevel = question => question.level ?? 'basic';
const difficultyName = level => difficultyLevels.get(level)?.[0] ?? '不限难度';
const questionsAt = (topic, level) => level === 'all' ? topic.questions : topic.questions.filter(question=>questionLevel(question)===level);
const difficultyOptions = selected => ['all', ...difficultyLevels.keys()].map(level=>
  '<option value="'+level+'" '+(selected===level?'selected':'')+'>'+difficultyName(level)+'</option>'
).join('');
function mixedTopics(id, term) {
  if (id==='all') return activeSubjects.flatMap(subject=>topicsIn(subject,term));
  const subject = activeSubjectById.get(id);
  return subject ? topicsIn(subject,term) : [];
}
function shuffled(items) {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
function mixedQuestions(id, term, count, level = 'all') {
  const subject = activeSubjectById.get(id);
  const selectedSubjects = id==='all' ? shuffled(activeSubjects) : subject ? [subject] : [];
  const queues = selectedSubjects.map(subject => shuffled(topicsIn(subject, term).map(topic=>questionsAt(topic,level)).filter(items=>items.length)).map(shuffled)).filter(items=>items.length);
  const selected = [];
  while (selected.length < count && queues.length) {
    const topics = queues.shift();
    const questions = topics.shift();
    selected.push(questions.pop().id);
    if (questions.length) topics.push(questions);
    if (topics.length) queues.push(topics);
  }
  return selected;
}
function mixedCounts(id, term, level = 'all') {
  const total = mixedTopics(id, term).reduce((sum, topic) => sum + questionsAt(topic,level).length, 0);
  const max = Math.min(total, 20);
  const sizes = total ? [...[5, 10, 15].filter(size=>size<max),max] : [];
  return {total, sizes};
}
function mixedOptions(id, term, desired = 10, level = 'all') {
  const {total, sizes} = mixedCounts(id, term, level);
  const selected = sizes.includes(desired) ? desired : sizes.includes(10) ? 10 : sizes.at(-1);
  return {
    total,
    options: sizes.map(size => '<option value="'+size+'" '+(size===selected?'selected':'')+'>'+size+' 题</option>').join('') || '<option value="">无可选题目</option>',
    description: total ? '当前范围有 '+total+' 道题，优先从不同知识点抽取。' : '当前范围没有这个难度的题，可以调整学科、册次或难度。'
  };
}
function mixedPage(subject) {
  const id = subject?.id ?? 'all';
  const {total, options, description} = mixedOptions(id,state.term,10,state.difficulty);
  return pageHead('自选组卷',termName()+' · 选择学科、难度和题量。',bankLink)+
    '<form class="mix-form" id="mixedForm"><div class="mix-fields">'+
    '<label>学科<select name="subject"><option value="all">核心学科混合</option>'+activeSubjects.map(item=>'<option value="'+item.id+'" '+(item.id===id?'selected':'')+'>'+item.name+'</option>').join('')+'</select></label>'+
    (enabledStudyTerms.length<2 ? '<input type="hidden" name="term" value="'+state.term+'">' :
      '<label>册次<select name="term">'+enabledStudyTerms.map(term=>'<option value="'+term+'" '+(term===state.term?'selected':'')+'>七年级'+term+'册</option>').join('')+'</select></label>')+
    '<label>难度<select name="difficulty">'+difficultyOptions(state.difficulty)+'</select></label>'+
    '<label>题量<select name="count" '+(total?'':'disabled')+'>'+options+'</select></label></div>'+
    '<p id="mixDescription" class="scope" aria-live="polite">'+description+'</p><div class="actions"><a class="crumb mix-guide" href="#difficulty">难度说明</a><button class="btn primary" type="submit" '+(total?'':'disabled')+'>'+icon('pencil')+'开始做题</button></div></form>';
}
function metric(title, value, tone, glyph) {
  return '<div class="metric"><span class="metric-icon '+tone+'">'+icon(glyph)+'</span><div class="metric-text"><small>'+title+'</small><strong>'+value+'</strong></div></div>';
}
function subjectCard(subject,done) {
  const topics = topicsIn(subject);
  const questions = topics.flatMap(topic=>topic.questions);
  const count = questions.filter(question=>done.has(question.id)).length;
  const total = questions.length;
  const width = total ? count*100/total : 0;
  return '<a class="subject-card '+subject.tone+'" href="#subject/'+subject.id+'">'+
    '<div class="subject-head"><span class="subject-icon">'+icon(subject.icon)+'</span><h3>'+subject.name+'</h3></div>'+
    '<div class="subject-foot"><span>已答对 '+count+' / '+total+' 题</span><span>'+topics.length+' 个知识点</span></div>'+
    '<div class="course-line" aria-hidden="true"><span style="width:'+width+'%"></span></div></a>';
}
function recentStudyWeek(today) {
  const days = new Set(state.attempts.filter(item=>isActiveQuestion(item.id)).map(item=>item.date));
  let studied = 0;
  const stamps = Array.from({length:7},(_,i)=>{
    const day = new Date(today.getFullYear(),today.getMonth(),today.getDate()-6+i);
    const active = days.has(dateKey(day));
    if (active) studied++;
    return '<span class="day-stamp'+(active?' done':'')+'" aria-label="'+(day.getMonth()+1)+'月'+day.getDate()+'日'+
      (active?'已练习':'暂无练习')+'"><small>'+'日一二三四五六'[day.getDay()]+'</small><i>'+(active?icon('check'):day.getDate())+'</i></span>';
  }).join('');
  return '<strong>近 7 天练习了 '+studied+' 天</strong><span class="week-strip">'+stamps+'</span>';
}
function videoCard() {
  const count = videoQuestions().length;
  if (!count) return '';
  return '<a class="subject-card watch-card" href="#videos"><div class="subject-head"><span class="subject-icon">'+
    icon('monitor')+'</span><h3>视频讲解</h3></div><span>'+count+' 道例题 · 选题观看</span></a>';
}
function specialtyEntries() {
  return '<div class="practice-entries">'+advancedEntry()+
    '<a class="pack-entry" href="#packs"><span class="subject-icon violet">'+icon('layers')+'</span><span><strong>江苏专项题组</strong><small>课堂同难度练习与期末应用题</small></span><span class="pack-entry-label">查看题组</span></a></div>';
}
function subjectGrid() {
  const done = correctQuestionIds();
  return '<nav class="discovery" aria-label="探索练习">'+journal.pocketLink()+figureEntry()+journal.todayLink()+'</nav>'+
    '<section id="subjectList" aria-labelledby="subjectTitle"><div class="section-head"><div><h2 id="subjectTitle">选择学科</h2><p>'+termName()+' · 按知识点专项练习</p></div>'+termTabs()+'</div><div class="subject-grid">'+activeSubjects.map(subject=>subjectCard(subject,done)).join('')+videoCard()+'</div><p class="scope">题目按江苏七年级常见知识点编排，册次安排以各校教材为准。<a href="#difficulty">出题难度与参考资料</a></p></section>';
}
function publicStudyShortcuts() {
  const links = ['chinese','math','english','history','civics','geography','biology'].map(subject=>{
    const route = subject+'-public-study';
    const collection = reviewCollections.get(route);
    const count = collection.modules.reduce((total,module)=>total+module.questions.length,0);
    return '<a class="btn secondary" href="#'+route+'">'+icon(collection.icon)+collection.name+' · '+count+' 题</a>';
  }).join('');
  return '<section class="public-study-shortcuts" aria-labelledby="publicStudyTitle"><h2 class="group-title" id="publicStudyTitle">七上公开资料拓展</h2><div class="public-study-links">'+links+'</div></section>';
}
function dailyStars(attempts) {
  const unique=new Set(attempts.map(item=>item.id)).size;
  const stars=Array.from({length:5},(_,i)=>
    '<svg viewBox="0 0 24 24" class="'+(i<unique?'lit':'')+'" aria-hidden="true"><path d="M12 2 15.2 8.5 22.6 9.6 17.3 14.8 18.5 22 12 18.6 5.5 22 6.7 14.8 1.4 9.6 8.8 8.5Z"/></svg>'
  ).join('');
  return '<a class="day-goal" href="'+historyLink('',1,{day:dateKey()})+'" aria-label="今天已练 '+unique+' 道不同的题，目标 5 道，查看学习记录">'+
    '<span>'+stars+'</span><b>'+(unique>=5?'今日目标达成':'今日目标 '+unique+' / 5 题')+'</b></a>';
}
function home() {
  const todayKey=dateKey();
  const daily = state.attempts.filter(item=>item.date===todayKey && isActiveQuestion(item.id));
  const todaySession=[resumablePractice('practice'),savedOrdinaryPractice()].find(s=>s?.key==='daily' && s.dailyDate===todayKey);
  const single = state.session?.key.startsWith('paper-item/') && canResumePractice(state.session) ? state.session : null;
  const resumable = [single,resumablePractice('practice'),savedOrdinaryPractice(),
    resumablePractice('mistakes')].filter((s,i,all)=>s && all.findIndex(other=>other?.key===s.key)===i);
  const continuation = resumable.length ? '<section class="home-resume" aria-labelledby="homeResumeTitle">'+
    '<h2 class="group-title" id="homeResumeTitle">继续练习</h2><div class="home-resume-grid">'+resumable.map(session=>
      resumeCard(practiceKind(session)==='mistakes' ? '继续错题复练' : '继续上次练习',session.label,session)
    ).join('')+'</div></section>' : '';
  const today = new Date();
  const dayLabel = (today.getMonth()+1)+' 月 '+today.getDate()+' 日　星期'+'日一二三四五六'[today.getDay()];
  const greeting = today.getHours()<6 || today.getHours()>=18 ? '晚上好' : today.getHours()<12 ? '上午好' : '下午好';
  return '<div class="home-page"><section class="hero">'+diaryArt+
    '<div class="hero-content"><div class="diary-date">'+icon('notebook')+dayLabel+'</div>'+
    '<h1><span class="hero-greeting">'+greeting+'，</span>今天练什么？</h1>'+dailyStars(daily)+'<div class="hero-actions">'+
    startButton('daily',todaySession?'继续每日练习':'每日练习','primary','bolt')+
    '<a class="btn secondary" href="#course">'+icon('book')+'按课练习</a>'+mixedLink()+
    '</div></div></section>'+
    '<div class="metrics" aria-label="今日学习概况">'+'<a href="'+historyLink('',1,{day:todayKey})+'">'+metric('今日答题',daily.length+' 次','violet','pencil')+'</a>'+
    '<a href="'+historyLink('',1,{day:todayKey})+'">'+metric('今日正确率',percent(daily.filter(x=>x.ok).length,daily.length),'green','target')+'</a>'+
    '<a class="home-mistakes" href="#mistakes">'+metric('待复练错题',mistakeIds().length+' 题','orange','notebook')+'</a></div>'+
    continuation+mathAtlas.entry()+livebook.entry()+subjectGrid()+
    '<section class="exam-home"><a class="exam-home-main" href="#midterms"><span class="subject-icon violet">'+icon('notebook')+
    '</span><span><strong>各市期中卷</strong><small>2026 年秋 · '+midtermCities.size+' 市期中选题</small></span></a>'+
    '<a class="btn secondary" href="#midterms/huaian/all">淮安选卷</a></section>'+
    '<a class="pack-entry" href="#pinyin-writing"><span class="subject-icon violet">'+icon('pencil')+
    '</span><span><strong>看拼音写词语</strong><small>语文 · 田字格手写练习</small></span></a>'+
    specialtyEntries()+publicStudyShortcuts()+'</div>';
}
function midtermDirectory(city, subject, filterQuery = '') {
  const selectedCity = midtermCities.has(city) ? city : 'all';
  const selectedSubject = activeSubjectById.has(subject) ? subject : 'all';
  const keyword = (new URLSearchParams(filterQuery).get('q') || '').trim();
  const words = keyword.toLowerCase().split(/\s+/).filter(Boolean);
  const entries = [...midtermPapers.values()].filter(paper=>{
    const searchText = [midtermCities.get(paper.city),activeSubjectById.get(paper.subject).name,paper.title,
      paper.subject==='civics' ? '道法 政治' : '',paper.uploaded?'我的课堂卷':'期中'].join(' ').toLowerCase();
    return (selectedCity==='all' || selectedCity===paper.city) && (selectedSubject==='all' || selectedSubject===paper.subject) &&
      words.every(word=>searchText.includes(word));
  });
  const options = (items,selected) => items.map(([id,name])=>
    '<option value="'+id+'"'+(id===selected?' selected':'')+'>'+esc(name)+'</option>').join('');
  const subjects = new Set([...midtermPapers.values()].map(paper=>paper.subject));
  const resume = resumablePractice('practice');
  const latestAnswers = new Map(state.attempts.map(({id,ok})=>[id,ok]));
  const rows = papers => papers.map(paper=>{
    const key = 'paper/'+paper.key;
    const saved = savedPaperPractice(key) ?? (resume?.key===key ? resume : null);
    const continuing = Boolean(saved);
    const subtitle = midtermCities.get(paper.city)+' · '+activeSubjectById.get(paper.subject).name;
    const attempted = paper.ids.filter(id=>latestAnswers.has(id));
    const pending = attempted.filter(id=>!latestAnswers.get(id)).length;
    const remaining = paper.ids.length-attempted.length;
    const action = continuing ? '继续答题' : remaining===0 ? '再练一遍' : '开始答题';
    const summary = attempted.length ? '已练 '+attempted.length+'/'+paper.ids.length+
      ' 题 · 待订正 '+pending+' 题 · 未做 '+remaining+' 题' : '按题号选做';
    const progress = '<details class="paper-progress"><summary>'+summary+'</summary><ol>'+paper.ids.map(id=>{
        const q = questionById.get(id);
        const status = !latestAnswers.has(id) ? '未做' : latestAnswers.get(id) ? '已答对' : '待订正';
        return '<li><button type="button" class="paper-item" data-start="paper-item/'+paper.key+'/'+id+'"><strong>'+status+'</strong> '+esc(q.stage?.startsWith('原卷第') ? q.stage+' · '+q.prompt : q.prompt)+'</button></li>';
      }).join('')+'</ol></details>';
    return '<article class="row midterm-row"><div class="paper-heading"><p>'+esc(subtitle)+'</p><h3>'+esc(paper.title)+'</h3><p>'+
      (paper.uploaded?'已收录 ':'节选改编 ')+paper.ids.length+' 道练习 · '+esc(paper.range)+(continuing?' · 已答 '+saved.answers.length+' 道':'')+'</p></div>'+progress+
      startButton(key,action,'primary')+'</article>';
  }).join('');
  const cityPapers = entries.filter(paper=>!paper.uploaded);
  const ownPapers = entries.filter(paper=>paper.uploaded);
  const filtered = !!keyword || selectedCity!=='all' || selectedSubject!=='all';
  return '<section class="midterm-page">'+pageHead('各市期中卷','2026 年秋 · 江苏七年级上册 · 原卷选题改编',homeLink)+
    (!filtered && resume?.key.startsWith('paper/') ? resumeCard('继续上次期中卷',resume.label,resume) : '')+
    '<form id="midtermFilter" class="midterm-filters" role="search" aria-label="查找期中卷">'+
    '<div class="mix-fields midterm-selects"><label>城市<select name="city">'+options([['all','全部城市'],...midtermCities],selectedCity)+'</select></label>'+
    '<label>学科<select name="subject">'+options([['all','全部学科'],...activeSubjects.filter(s=>subjects.has(s.id)).map(s=>[s.id,s.name])],selectedSubject)+'</select></label></div>'+
    '<label class="midterm-keyword">学校、区县或关键词<input type="search" name="keyword" value="'+esc(keyword)+'" placeholder="例如：清江浦、亭湖 地理" enterkeyhint="search"></label>'+
    '<button type="submit" class="btn secondary">'+icon('search')+'搜索</button></form>'+
    '<div class="section-head"><h2>市卷选题 · '+cityPapers.length+' 组</h2>'+
    (filtered ? '<a class="crumb" href="#midterms">清除筛选</a>' : '')+'</div>'+
    (cityPapers.length ? '<div class="topic-list">'+rows(cityPapers)+'</div>' : '<div class="empty"><p>当前条件下还没有已录入的市卷选题。</p></div>')+
    (ownPapers.length ? '<div class="section-head midterm-classroom"><h2>我的课堂卷与学案 · '+ownPapers.length+' 组</h2></div><div class="topic-list">'+rows(ownPapers)+'</div>' : '')+'</section>';
}
function subjectPage(subject) {
  const level = state.difficulty;
  const topics = topicsIn(subject).map(topic=>({topic, questions:questionsAt(topic,level)})).filter(item=>item.questions.length);
  const done = correctQuestionIds();
  const shortcut = subject.id==='math' && state.term==='上' ? '<a class="crumb" href="#packs/equation-modeling">一元一次方程同难度练习</a>'
    : subject.id==='chinese' ? '<a class="btn secondary" href="#pinyin-writing">看拼音写词语</a><a class="crumb" href="#learn/dictation-'+(state.term==='上'?'upper':'lower')+'">古诗文默写</a>' : '';
  const filters = '<div class="difficulty-filter"><label for="topicDifficulty">练习难度</label><select id="topicDifficulty">'+difficultyOptions(level)+'</select><a class="crumb" href="#difficulty">难度说明</a>'+shortcut+'</div>';
  const rows = topics.map(({topic,questions})=>{
    const mastered = questions.filter(q=>done.has(q.id)).length;
    const key = 'topic/'+topic.key+(level==='all'?'':'/'+level);
    return '<div class="row topic-row"><div><h3>'+topic.title+'</h3><p>'+topic.description+'</p><p>已答对 '+mastered+' / '+questions.length+' 题</p></div><div class="saved-actions">'+livebook.links(topic.key)+lessonLink(topic.key)+startButton(key,'做练习')+'</div></div>';
  }).join('');
  const review = state.term==='上' ? [...reviewCollections].filter(([,collection])=>collection.subject===subject.id).map(([route,collection])=>reviewEntry(route,collection)).join('') : '';
  return pageHead(subject.name, termName()+' · 按知识点看讲解、做练习',bankLink)+(subject.id==='math'?mathAtlas.entry():'')+livebook.entry(subject.id)+figureEntry(subject)+courseEntry(subject)+review+advancedEntry(subject)+'<section><div class="section-head"><h2 class="group-title">知识点</h2><div class="section-actions">'+mixedLink(subject.id,'本学科组卷')+termTabs()+'</div></div>'+filters+
    (rows ? '<div class="topic-list">'+rows+'</div>' : '<p class="empty" role="status">本册暂无这个难度的题。可以选择「不限难度」查看所有知识点。</p>')+'</section>';
}
function courseEntry(subject) {
  const href = '#course'+(subject ? '/'+subject.id : '');
  return '<a class="pack-entry" href="'+href+'"><span class="subject-icon violet">'+icon('book')+'</span>'+
    '<span><strong>按课练习</strong><small>选择课次、课文或单元，做对应题目</small></span>'+
    '<span class="pack-entry-label">打开目录</span></a>';
}
const courseProgress = (ids, done) => '已答对 '+ids.filter(id=>done.has(id)).length+' / '+ids.length+' 题';
const classroomCourseKeys = {
  history:['history-midterm-recall-1-10'],
  geography:['geo-classroom-map-worksheets'],
  biology:['bio-practice-one-paper','bio-midterm-mock-paper','bio-chapters-1-3-recall'],
  english:['english-classroom-pages-3-4'],
  math:['math-observe-abstract-5-1']
};
const directoryShortcutKeys = [
  classroomCourseKeys.history[0],classroomCourseKeys.geography[0],
  classroomCourseKeys.biology[0],classroomCourseKeys.english[0]
];

function courseCards(items,title,done) {
  if (!items.length) return '';
  return '<section class="course-list"><h2 class="group-title">'+title+'</h2><div class="topic-list">'+items.map(course=>
    '<a class="row course-row" href="'+courseByKey.get(course.key).href+'"><div><h3>'+esc(course.title)+'</h3><p>'+
    (course.textbook ? '教材第 '+course.textbook.page+' 页 · ' : '')+esc(course.description)+'</p></div><span class="crumb">'+courseProgress(course.ids,done)+'</span></a>').join('')+'</div></section>';
}

function courseResume(courseSubject) {
  const current = savedOrdinaryPractice() ?? resumablePractice('practice');
  if (!current?.key.startsWith('course/')) return '';
  const course = courseByKey.get(current.key.split('/')[1]);
  if (!course || course.term!==state.term || (courseSubject && courseSubject.id!==course.subjectId)) return '';
  return resumeCard('继续上次练习',current.label || course.title,current);
}
function resumeCard(title,label,session) {
  const total = session.ids.length;
  const answered = session.answers.length;
  const status = answered === total ? '查看最后一题反馈' :
    answered > session.index ? '查看本题反馈' : '继续作答';
  return '<a class="row course-row practice-resume" href="'+resumeHref(session)+'"><div class="resume-details"><h3>'+title+'</h3><p>'+
    esc(label)+'</p><progress aria-label="已答题数" max="'+total+'" value="'+answered+'"></progress>'+
    '<small>已答 '+answered+' 题 · 剩余 '+(total-answered)+' 题</small></div>'+
    '<span class="resume-action"><span class="crumb">第 '+(session.index+1)+' / '+total+' 题</span><strong>'+status+'</strong></span></a>';
}

function coursePage(subject, key) {
  if (!subject) {
    const cards = activeSubjects.map(item=>{
      const {lessons,topics} = courseCatalog.get(item.id+'/'+state.term);
      const summary = [lessons.length ? lessons.length+' 组分课练习' : '', topics.length ? topics.length+' 组知识点练习' : ''].filter(Boolean).join(' · ');
      return '<a class="subject-card" href="#course/'+item.id+'"><div class="subject-head"><span class="subject-icon '+item.tone+'">'+
        icon(item.icon)+'</span><h3>'+item.name+'</h3></div><div class="subject-foot"><span>'+summary+'</span><strong>选课</strong></div></a>';
    }).join('');
    const shortcuts = directoryShortcutKeys.map(id=>courseByKey.get(id)).filter(course=>course?.term===state.term);
    return pageHead('按课练习',termName()+' · 按学科查看已收录的课次与单元。',bankLink)+courseResume()+
      '<div class="section-head"><h2 class="group-title">学科目录</h2>'+termTabs()+'</div><div class="subject-grid">'+cards+'</div>'+
      courseCards(shortcuts,'学案与试卷',correctQuestionIds());
  }
  if (key) {
    const course = courseByKey.get(key);
    if (!course || course.subjectId!==subject.id || !enabledStudyTerms.includes(course.term)) return empty('当前未开放这组练习','可以从学科目录重新选课。','book');
    if (state.term!==course.term) {
      state.term = course.term;
      save();
    }
    return courseDetail(course,subject);
  }
  const {lessons,topics} = courseCatalog.get(subject.id+'/'+state.term);
  const done = correctQuestionIds();
  const classroomKeys = new Set(classroomCourseKeys[subject.id] ?? []);
  const classroom = lessons.filter(course=>classroomKeys.has(course.key));
  const otherLessons = lessons.filter(course=>!classroomKeys.has(course.key));
  const cards = (items,title)=>courseCards(items,title,done);
  const textbook = state.term==='上' && {
    history:{units:historyTextbookUnits,keyFor:id=>id,references:historyTextbookReferences,referenceTitle:'学史方法与附录'},
    geography:{units:geographyTextbookChapters,keyFor:id=>'geo-textbook-'+id,references:geographyTextbookReferences,referenceTitle:'附录与附图'},
    biology:{units:biologyTextbookChapters,keyFor:id=>'bio-textbook-'+id,references:biologyTextbookReferences,referenceTitle:'单元小结与附录'}
  }[subject.id];
  const chineseReading = subject.id==='chinese' && state.term==='上';
  const textbookDirectory = chineseReading ? pinyinUnits.map((title,index)=>cards(
    pinyinLessons.filter(lesson=>lesson.unit===index).map(lesson=>courseByKey.get(lesson.key)),title
  )).join('')+cards(otherLessons.filter(course=>!pinyinByKey.has(course.key)),'课文选篇与综合复习') : textbook ? textbook.units.map(unit=>cards(
    unit.lessons.map(([id])=>courseByKey.get(textbook.keyFor(id))),
    esc(unit.title)+(unit.page?' · 教材第 '+unit.page+' 页':'')
  )).join('')+'<section class="course-list"><h2 class="group-title">'+textbook.referenceTitle+'</h2><ul class="reference-list">'+
    textbook.references.map(([title,page])=>'<li>'+esc(title)+(page?' · 教材第 '+page+' 页':'')+'</li>').join('')+
    '</ul></section>'+cards(otherLessons.filter(course=>!course.textbook),'综合复习') : cards(otherLessons,'已收录的课次与单元');
  return pageHead(subject.name+' · 按课练习',termName(),'<a class="crumb" href="#course">全部学科</a>')+
    '<div class="section-head"><a class="crumb" href="#subject/'+subject.id+'">学科题库</a>'+termTabs()+'</div>'+
    courseResume(subject)+cards(classroom,'学案与试卷')+textbookDirectory+cards(topics,'知识点练习');
}
function courseDetail(course,subject) {
  const done = correctQuestionIds();
  const pending = course.ids.filter(id=>!done.has(id)).length;
  const current = savedOrdinaryPractice() ?? resumablePractice('practice');
  const canResume = current?.back===course.href || (current?.back==='#livebook/'+course.key && current.key.startsWith('course/'+course.key+'/'));
  const unit = course.key.startsWith('unit-');
  const nextGroup = course.groups.find(group=>group.ids.some(id=>!done.has(id))) ?? course.groups[0];
  const printedLesson = course.textbook && lessonByTopic.get(course.key);
  const links = course.studyKeys.map(key=>{
    if (printedLesson && key===course.key) return '';
    const href = studyHref(key);
    if (!href) return '';
    const topic = topicByKey.get(key);
    return '<a class="btn secondary" href="'+href+'">'+(course.textbook && key===course.key ? '查看本课讲解' : esc(topic.title))+'</a>';
  }).join('');
  const refs = referenceItems(course.sources);
  const studyLinks = links ? '<section class="course-list"><h2 class="group-title">复习资料</h2><div class="actions course-actions">'+links+'</div></section>' : '';
  const groups = course.groups.map(group=>
    '<div class="row topic-row"><div><h3>'+esc(group.title)+'</h3><p>'+courseProgress(group.ids,done)+'</p></div>'+
    startButton('course/'+course.key+'/'+group.key,'做这组','secondary')+'</div>').join('');
  const back = '<a class="crumb" href="#course/'+subject.id+'">返回'+subject.name+'课程目录</a>';
  const penLesson = pinyinByKey.get(course.pinyinKey);
  const handwriting = penLesson ? '<a class="btn primary" href="#pinyin-writing/'+penLesson.key+'">'+icon('pencil')+'本课拼音写字</a>' : '';
  const actions = handwriting+(canResume ? '<a class="btn primary" href="'+resumeHref(current)+'">继续'+(unit?'本单元':'本课')+'练习</a>' :
    startButton('course/'+course.key+'/'+nextGroup.key,'开始练习 · '+nextGroup.title,penLesson?'secondary':'primary','pencil'))+
    (course.groups.length>1 && pending ? startButton('course/'+course.key+'/remaining','未答对的题 · '+pending+' 题','secondary') : '')+
    (course.shortAnswers?.some(task=>task.draftKey) ? '<button type="button" class="btn secondary" data-short-answer-jump>写材料简答</button>' : '');
  return pageHead(esc(course.title),subject.name+' · 七年级'+course.term+'册'+
    (course.textbook ? ' · 教材第 '+course.textbook.page+' 页' : '')+' · '+courseProgress(course.ids,done),back)+
    '<p class="course-description">'+esc(course.description)+'</p>'+livebook.links(course.key)+
    (printedLesson ? lessonContent(printedLesson) : '')+(course.textbook ? studyLinks : '')+
    '<div class="actions course-actions">'+actions+'</div>'+
    '<section class="course-list"><h2 class="group-title">选择题组</h2><div class="topic-list">'+groups+'</div></section>'+
    (course.textbook ? '' : studyLinks)+
    shortAnswerSection(course.shortAnswers,course.key)+
    (refs ? '<details class="course-list"><summary>参考来源</summary><ul class="reference-list">'+refs+'</ul></details>' : '');
}
function difficultyPage() {
  const rubric = [...difficultyLevels].map(([level,[name,description]])=>'<div class="row"><div><h3><span class="chip level-'+level+'">'+name+'</span></h3><p>'+description+'</p></div></div>').join('');
  const sources = calibrationSources.map(source=>'<li><a class="crumb" href="'+esc(source.url)+'" target="_blank" rel="noopener">'+esc(source.title)+'</a><p>'+esc(source.note)+'</p></li>').join('');
  return pageHead('出题难度与参考资料','难度按做题时需要的推理和运用来划分。',bankLink)+advancedEntry()+
    '<section class="topic-list" aria-label="难度分级">'+rubric+'</section><section class="result-review"><h2 class="group-title">公开参考资料</h2><ul class="reference-list">'+sources+'</ul></section>';
}
function advancedEntry(subject) {
  const title = subject ? subject.name+'综合提升' : '江苏各科综合提升';
  const link = '#advanced'+(subject?'/'+subject.id:'');
  return '<a class="pack-entry advanced-entry" href="'+link+'"><span class="subject-icon violet">'+icon('bolt')+'</span><span><strong>'+title+'</strong><small>训练多步推理、材料分析和方案判断</small></span><span class="pack-entry-label">挑战一组</span></a>';
}
function reviewEntry(route,collection) {
  const total = collection.modules.reduce((count,unit)=>count+unit.questions.length,0);
  return '<a class="pack-entry '+route+'-entry" href="#'+route+'"><span class="subject-icon '+collection.tone+'">'+icon(collection.icon)+'</span>'+
    '<span><strong>'+collection.title+'</strong><small>'+collection.modules.length+' '+(collection.unitLabel??'个主题')+' · '+total+' 道练习 · 七年级上册</small></span><span class="pack-entry-label">查看复习资料</span></a>';
}
const listeningAudioUrls = new Map();
const listeningFileKeys = new Map();
const listeningPositions = new Map();
const listeningKey = track => listeningFileKeys.get(track) ?? 'suxue-listening-'+track+'-offline';
function listeningPosition(key) {
  if (!listeningPositions.has(key)) {
    try {
      const saved = Number(localStorage.getItem(key));
      if (Number.isFinite(saved) && saved>0) listeningPositions.set(key,saved);
    } catch {}
  }
  return listeningPositions.get(key) ?? 0;
}
function saveListeningPosition(audio, force = false) {
  const track = Number(audio.dataset?.listeningPlayer);
  if (!listeningAudioUrls.has(track) || !Number.isFinite(audio.duration) || audio.duration<=0) return;
  const key = listeningKey(track);
  const position = audio.ended ? 0 : audio.currentTime;
  if (!Number.isFinite(position) || (!force && Math.abs(position-listeningPosition(key))<5)) return;
  listeningPositions.set(key,position);
  try { localStorage.setItem(key,String(position)); } catch {}
}
function listeningPlayer() {
  return [2,4].map(number=>{
    const url = listeningAudioUrls.get(number);
    const source = url ? ' src="'+esc(url)+'"' : '';
    const title = '巩固练习 '+number+' 听力';
    return '<section class="geo-note listening-player"><h2>'+title+'</h2>'+
      '<audio id="listeningAudio-'+number+'" data-listening-player="'+number+'" controls preload="metadata" aria-label="'+title+'"'+source+'></audio>'+
      '<p><label for="listeningFile-'+number+'">选择或更换本地音频</label></p>'+
      '<input id="listeningFile-'+number+'" data-listening-track="'+number+'" type="file" accept="audio/*,.mp3,.m4a">'+
      '<p id="listeningStatus-'+number+'" role="status">'+(url ? '' : '请先选择对应的音频文件。')+'</p></section>';
  }).join('');
}
function englishClassroomPage(key, done, current) {
  const base = '#english-classroom';
  const tabs = [['','全部'],...[1,2,3,4,5].map(number=>['unit-'+number,'Unit '+number]),
    ['extra','专项与课外阅读'],['listening','听力']];
  const filter = tabs.some(([id])=>id===key) ? key : '';
  const nav = '<nav class="classroom-nav" aria-label="英语学案分类">'+tabs.map(([id,label])=>
    '<a class="btn secondary" href="'+base+(id?'/'+id:'')+'"'+(id===filter?' aria-current="page"':'')+'>'+label+'</a>').join('')+'</nav>';
  const heading = '<div class="page-head"><a class="crumb" href="#subject/english">返回英语</a><h1>七上英语学案与听力</h1></div>'+nav;
  if (filter==='listening') return heading+'<p class="classroom-listening-help">选择对应的文件即可播放。同一音频可接着上次位置收听。</p><div class="pack-grid">'+listeningPlayer()+'</div>';
  const sections = filter
    ? tabs.filter(([id])=>id===filter)
    : tabs.slice(1,-1);
  const extra = englishClassroomModules.filter(module=>classroomUnitOf(module)===null);
  const back = base+(filter?'/'+filter:'');
  return heading+sections.map(([id,label])=>{
    const unit = Number(id.slice(5));
    const selected = id==='extra' ? extra : filter ? classroomModulesForUnit(unit) :
      englishClassroomModules.filter(module=>classroomUnitOf(module)===unit);
    const modules = unit===4 ? [...selected,unitFourPhraseHandout] : selected;
    const cards = modules.map(module=>{
      const ids = reviewIds(module);
      const correct = ids.filter(id=>done.has(id)).length;
      const title = module.title.replace(/^Unit \d+ · /,'');
      const inProgress = module.practiceIds
        ? current && worksheetModule(state.session)?.key===module.key
        : current?.topic===module.key;
      const practice = inProgress
        ? '<a class="btn primary" href="#quiz">继续练习</a>'
        : startButton('topic/'+module.key,module.practiceIds?'练整卷':'直接练习','secondary','',back);
      const quickSections = module.sections.filter(section=>module.practiceIds || section.numbered);
      const parts = quickSections.length ? '<div class="actions worksheet-parts">'+quickSections.map(section=>
        startButton('review-section/'+module.key+'/'+section.key,section.title.split(' · ')[0]+' · '+section.ids.length+' 题','secondary')
      ).join('')+'</div>' : '';
      return '<article class="pack-card classroom-card"><h3>'+esc(title)+'</h3>'+
        '<p>'+esc(module.description)+'</p><p>已答对 '+correct+' / '+ids.length+' 题</p>'+
        parts+'<div class="actions"><a class="btn secondary" href="'+studyHref(module.key)+'">看要点与题组</a>'+practice+'</div></article>';
    }).join('');
    return '<section class="classroom-section"><h2 class="group-title">'+label+'</h2><div class="pack-grid">'+cards+'</div></section>';
  }).join('');
}
function shortAnswerDraftKey(scope, task) {
  return scope && task.draftKey ? 'suxue-short-answer-'+scope+'-'+task.draftKey : '';
}
const shortAnswerDraftLimit = 4000;
const shortAnswerDraftKeys = new Set([
  ...courseByKey.values(),
  ...[...reviewCollections.values()].flatMap(collection=>collection.modules)
].flatMap(scope=>(scope.shortAnswers ?? (scope.shortAnswer ? [scope.shortAnswer] : []))
  .map(task=>shortAnswerDraftKey(scope.key,task)).filter(Boolean)));
function readShortAnswerDraft(key) {
  try { return localStorage.getItem(key) ?? ''; }
  catch { return ''; }
}
function saveShortAnswerDraft(field) {
  let status = '已保存在此浏览器';
  try {
    const key = field.dataset.shortAnswerDraft;
    if (field.value) {
      localStorage.setItem(key,field.value);
      if (Object.hasOwn(state.clearedDrafts,key)) {
        delete state.clearedDrafts[key];
        save();
      }
    } else {
      localStorage.removeItem(key);
      state.clearedDrafts[key] = true;
      save();
      status = storageFailed ? '草稿已清空，清空记录未能保存' : '已清空草稿';
    }
  } catch {
    status = '草稿保存失败';
  }
  const message = document.getElementById(field.id+'-status');
  if (message && message.textContent!==status) message.textContent = status;
}
function shortAnswerSection(tasks,scope) {
  if (!tasks?.length) return '';
  const entries = tasks.map(task=>{
    const title = esc(task.title ?? '读材料作答');
    const key = shortAnswerDraftKey(scope,task);
    const draft = key ? readShortAnswerDraft(key) : '';
    const input = key ? '<div class="short-answer-draft"><label for="'+esc(key)+'">我的作答</label>'+
      '<textarea rows="4" maxlength="'+shortAnswerDraftLimit+'" class="answer-input" id="'+esc(key)+'" data-short-answer-draft="'+esc(key)+'" aria-label="我的作答 · '+title+'" aria-describedby="'+esc(key)+'-status">\n'+esc(draft)+'</textarea>'+
      '<small id="'+esc(key)+'-status" role="status">'+(draft?'已保存在此浏览器':'草稿保存在此浏览器')+'</small></div>' : '';
    return '<article class="geo-note"><h3>'+title+'</h3>'+
      (task.material?'<p class="example-prompt">'+esc(task.material)+'</p>':'')+(task.table?materialTable(task.table):'')+
      '<p class="example-prompt">'+esc(task.prompt)+'</p>'+input+'<details><summary>核对参考答案</summary><ol>'+
      task.points.map(point=>'<li>'+esc(point)+'</li>').join('')+'</ol></details></article>';
  }).join('');
  return '<section class="short-answer"><h2 class="group-title" id="shortAnswerHeading" tabindex="-1">简答与自查</h2>'+entries+'</section>';
}
function reviewPage(route,key) {
  const collection = reviewCollections.get(route);
  const base = '#'+route;
  const unit = collection.byTopic.get(key);
  const done = correctQuestionIds();
  const session = state.session;
  const current = session && !endOfSession(session) ? questionById.get(session.ids[session.index]) : null;
  if (!unit) {
    if (route==='english-classroom') return englishClassroomPage(key,done,current);
    const total = collection.modules.reduce((count,module)=>count+module.questions.length,0);
    const cards = collection.modules.map(module=>{
      const correct = module.questions.filter(question=>done.has(question.id)).length;
      const progress = '已答对 '+correct+' / '+module.questions.length+' 题';
      return '<a class="pack-card geo-unit-link" href="'+base+'/'+module.key+'"><div class="subject-head"><span class="subject-icon '+collection.tone+'">'+icon(collection.icon)+'</span><div><h2>'+esc(module.title)+'</h2><p>'+esc(module.range)+' · '+progress+'</p></div></div><p>'+esc(module.description)+'</p></a>';
    }).join('');
    const practiceName = collection.modules.some(module=>module.shortAnswer) ? '练习 '+total+' 道选择和填空' : '练习全部 '+total+' 题';
    const studyTip = collection.related ? '<a class="crumb" href="#'+collection.related.route+'">'+esc(collection.related.label)+'</a>'
      : collection.noteHeading ? '展开各课的导图分支复习，或做一组综合练习。' : '展开问答卡回忆要点，或做一组综合练习。';
    const practice = current && reviewRouteByTopic.get(current.topic)===route
      ? '<a class="btn primary" href="#quiz">继续当前练习</a>'+startButton(collection.start,practiceName,'secondary')
      : startButton(collection.start,practiceName);
    return pageHead(collection.name+'上册 · '+collection.title,collection.subtitle,'<a class="crumb" href="#subject/'+collection.subject+'">返回'+collection.name+'</a>')+
      '<div class="section-head geo-review-head"><div><h2>按主题复习</h2><p>'+studyTip+'</p></div><div class="section-actions">'+practice+'</div></div>'+
      '<div class="pack-grid">'+cards+'</div>';
  }
  const branches = collection.noteHeading ? ' review-branches' : '';
  const notes = unit.notes.map(note=>'<details class="geo-note"><summary>'+esc(note.label)+'</summary>'+
    (note.points ? '<ul>'+note.points.map(point=>'<li>'+esc(point)+'</li>').join('')+'</ul>' : '<p>'+esc(note.text)+'</p>')+'</details>').join('');
  const refs = referenceItems(unit.sources);
  const timeline = unit.timeline ? '<section class="history-timeline"><h2>时间轴</h2><ol>'+unit.timeline.map(([date,event])=>'<li><span>'+esc(date)+'</span><strong>'+esc(event)+'</strong></li>').join('')+'</ol></section>' : '';
  const shortAnswer = shortAnswerSection(unit.shortAnswers ?? (unit.shortAnswer ? [unit.shortAnswer] : []),unit.key);
  const size = reviewIds(unit).length;
  const inProgress = unit.practiceIds
    ? current && worksheetModule(state.session)?.key===unit.key
    : current?.topic===unit.key;
  const practice = inProgress
    ? '<a class="btn primary" href="#quiz">继续当前练习</a>'
    : startButton('topic/'+unit.key,'做本主题 '+size+' 题','primary','pencil',base+'/'+unit.key);
  const remaining = remainingReviewIds(unit,done).length;
  const targetedPractice = !inProgress && remaining>0 && remaining<size
    ? startButton('review-remaining/'+unit.key,'只练未答对的 '+remaining+' 题','secondary')
    : '';
  const sections = unit.sections ? '<div class="actions review-sections">'+unit.sections.map(section=>{
    const correct = section.ids.filter(id=>done.has(id)).length;
    const label = esc(section.title)+' · 已答对 '+correct+' / '+section.ids.length;
    return startButton('review-section/'+unit.key+'/'+section.key,label,'secondary');
  }).join('')+'</div>' : '';
  return '<article class="lesson-page">'+pageHead(esc(unit.title),esc(unit.range)+' · '+esc(unit.description),'<a class="crumb" href="'+base+'">'+collection.title+'</a>')+
    livebook.links(unit.key)+timeline+'<div class="section-head geo-review-head"><h2>'+(collection.noteHeading ?? '问答复习卡')+'</h2><div class="section-actions">'+targetedPractice+practice+'</div></div>'+sections+'<div class="geo-notes'+branches+'">'+notes+'</div>'+shortAnswer+
    (refs?'<details class="geo-references"><summary>查阅参考来源</summary><ul class="reference-list">'+refs+'</ul></details>':'')+'</article>';
}
function advancedPage(selected) {
  const items = selected ? [selected] : activeSubjects;
  const cards = items.map(subject=>{
    const set = advancedSets.get(subject.id+'/'+state.term);
    const refs = referenceItems(set.sources);
    return '<article class="pack-card advanced-card"><div class="subject-head"><span class="subject-icon '+subject.tone+'">'+icon(subject.icon)+'</span><div><h2>'+subject.name+'</h2><p>'+set.ids.length+' 道挑战题 · '+termName()+'</p></div></div>'+
      '<p>'+esc(set.focus)+'</p><details><summary>参考资料与题型</summary><ul class="reference-list">'+refs+'</ul></details>'+
      '<div class="actions">'+startButton('advanced/'+subject.id+'/'+state.term,'开始挑战')+'</div></article>';
  }).join('');
  const back = selected ? '<a class="crumb" href="#advanced">全部学科</a>' : bankLink;
  return pageHead(selected?selected.name+'综合提升':'江苏各科综合提升','按江苏各地公开卷和课程任务编写原创练习。选一册开始。',back)+
    '<div class="section-head"><h2 class="group-title">选择册次</h2>'+termTabs()+'</div><div class="pack-grid'+(selected?' pack-grid-single':'')+'">'+cards+'</div>';
}
function packPage(selectedId) {
  const selected = practicePacks.get(selectedId);
  if (selected && !enabledStudyTerms.includes(selected.term)) return empty('当前未开放这组练习','可以从学科题库选择七年级上册练习。','book');
  if (selected && selected.term!==state.term) {
    state.term = selected.term;
    save();
  }
  const entries = selected ? [[selectedId,selected]] : [...practicePacks].reverse().filter(([,pack])=>pack.term===state.term);
  const cards = entries.map(([id,pack])=>{
    const refs = referenceItems(pack.sources);
    const stages = pack.stages ? '<ul class="pack-stages">'+pack.stages.map(stage=>'<li class="chip">'+esc(stage)+'</li>').join('')+'</ul>' : '';
    return '<article class="pack-card"><div class="subject-head"><span class="subject-icon '+pack.tone+'">'+icon(pack.icon)+'</span><div><h2>'+esc(pack.title)+'</h2><p>七年级'+pack.term+'册 · '+pack.ids.length+' 题</p></div></div>'+
      '<p>'+esc(pack.description)+'</p>'+stages+(refs?'<details><summary>查看参考卷面</summary><ul class="reference-list">'+refs+'</ul></details>':'')+
      '<div class="actions">'+startButton('pack/'+id,'开始这组')+'</div></article>';
  }).join('');
  const tabs = selected ? '' : '<div class="section-head"><h2 class="group-title">选择册次</h2>'+termTabs()+'</div>';
  return pageHead(selected?.stages?'课堂同难度练习':'江苏专项题组','做完后可以逐题核对答案和思路。',selected?'<a class="crumb" href="#packs">返回专项题组</a>':bankLink)+tabs+
    '<div class="pack-grid'+(selected?' pack-grid-single':'')+'">'+cards+'</div>';
}
function lessonContent([concept,caution,prompt,solution,reasoning]) {
  return '<div class="lesson-facts"><section><h2>'+icon('book')+'核心要点</h2>'+
    concept.split('\n').map(paragraph=>'<p>'+esc(paragraph)+'</p>').join('')+'</section>'+
    '<section class="lesson-caution"><h2>'+icon('target')+'易错提醒</h2><p>'+esc(caution)+'</p></section></div>'+
    '<section class="lesson-example"><h2>试做例题</h2><p class="example-prompt">'+esc(prompt)+'</p>'+
    '<details><summary>展开答案与思路</summary><p><strong>答案</strong>　'+esc(solution)+'</p><p><strong>思路</strong>　'+esc(reasoning)+'</p></details></section>';
}
function lessonPage(topic) {
  const lesson = lessonByTopic.get(topic.key);
  if (!lesson) return empty('暂无这项讲解', '可以在学科题库中选择对应的练习。', 'book');
  const s = state.session;
  const activeQuestion = s && !endOfSession(s) ? questionById.get(s.ids[s.index]) : null;
  const practice = activeQuestion?.topic === topic.key
    ? '<a class="btn primary" href="#quiz">继续当前练习</a>'
    : startButton('topic/'+topic.key,'做专项练习 · '+topic.questions.length+' 题','primary','pencil','#learn/'+topic.key);
  const back = '<a class="crumb" href="#subject/'+topic.subject.id+'">返回'+topic.subject.name+'</a>';
  const refs = referenceItems(topic.sources);
  return '<article class="lesson-page">'+pageHead(topic.title,topic.subject.name+' · 七年级'+topic.term+'册',back)+
    livebook.links(topic.key)+lessonContent(lesson)+'<div class="actions">'+practice+'</div>'+(refs?'<ul class="reference-list" aria-label="教材参考">'+refs+'</ul>':'')+'</article>';
}
const empty = (heading, copy, glyph) => '<div class="empty"><span class="metric-icon">'+icon(glyph)+'</span><h2>'+heading+'</h2><p>'+copy+'</p><a class="btn primary" href="#bank">去学科题库</a></div>';
const recentMistakeLimit = 10;
const mistakesHref = (subjectId, corrected = false) => {
  const scope = activeSubjectById.has(subjectId) ? '/'+subjectId : corrected ? '/all' : '';
  return '#mistakes'+scope+(corrected ? '/corrected' : '');
};
const orderMistakes = ids => ids.sort((a,b)=>state.mistakes[b].time-state.mistakes[a].time);
const repeatedMistakes = ids => ids.filter(id=>state.mistakes[id].count>1)
  .sort((a,b)=>state.mistakes[b].count-state.mistakes[a].count);
function correctedMistakes() {
  const everWrong = new Set();
  const corrected = new Map();
  for (const {id,ok,date} of state.attempts) {
    if (!ok) {
      everWrong.add(id);
      corrected.delete(id);
    } else if (everWrong.has(id)) {
      corrected.delete(id);
      corrected.set(id,date);
    }
  }
  return new Map([...corrected].reverse().filter(([id])=>isActiveQuestion(id) && !state.mistakes[id]));
}
const mistakeQueries = new Map();
function filterMistakeRows(input) {
  const words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  let count = 0;
  for (const row of app.querySelectorAll('.mistake-row')) {
    const text = row.querySelector('.mistake-text').textContent.toLowerCase();
    row.hidden = !words.every(word=>text.includes(word));
    if (!row.hidden) count++;
  }
  app.querySelector('#mistakeSearchStatus').textContent = words.length
    ? (count ? '找到 '+count+' 道错题' : '没有找到匹配的错题，试试其他关键词。') : '';
  const practice = app.querySelector('[data-practice-matches]');
  practice.hidden = !words.length || !count;
  practice.textContent = '复练搜索结果（'+count+' 题）';
  app.querySelector('[data-clear-mistakes]').hidden = !input.value;
}
function mistakePage(subject, correctedView = false) {
  const current = resumablePractice('mistakes');
  const canResume = current && (!subject || current.ids.every(id=>questionById.get(id).subject===subject.id));
  const resume = canResume ? resumeCard('继续错题复练',current.label,current) : '';
  const pendingIds = mistakeIds();
  const corrected = correctedMistakes();
  const subjectId = subject?.id ?? '';
  const inScope = id => !subjectId || questionById.get(id).subject===subjectId;
  const pendingInScope = pendingIds.filter(inScope);
  const correctedIds = [...corrected.keys()];
  const correctedInScope = correctedIds.filter(inScope);
  const statuses = '<nav class="record-filter mistake-status" aria-label="按订正状态筛选">'+
    [[false,'待复练',pendingInScope.length],[true,'已订正',correctedInScope.length]].map(([isCorrected,name,count])=>
      '<a class="btn secondary" '+(isCorrected===correctedView?'aria-current="true" ':'')+'href="'+mistakesHref(subjectId,isCorrected)+'">'+name+' '+count+'</a>'
    ).join('')+'</nav>';
  const allIds = correctedView ? correctedIds : pendingIds;
  const counts = new Map();
  for (const id of allIds) {
    const key = questionById.get(id).subject;
    counts.set(key,(counts.get(key) ?? 0)+1);
  }
  const href = mistakesHref(subjectId,correctedView);
  const filters = [['','全部',allIds.length],...activeSubjects
    .filter(item=>counts.has(item.id) || item.id===subjectId)
    .map(item=>[item.id,item.name,counts.get(item.id) ?? 0])];
  const tabs = '<nav class="record-filter mistake-subjects" aria-label="按学科筛选错题">'+filters.map(([id,name,count])=>
    '<a class="btn secondary" '+(id===subjectId?'aria-current="true" ':'')+'href="'+mistakesHref(id,correctedView)+'">'+esc(name)+' '+count+'</a>'
  ).join('')+'</nav>';
  const heading = '<div class="mistake-page">'+pageHead('错题本','答错的题进入待复练，答对后归入已订正。',homeLink)+resume+
    (!subject && !correctedView && pendingIds.length ? '<a class="mistake-pocket" href="#recall/wrong">'+icon('layers')+'用口袋复习卡回想错题</a>':'')+
    '<div class="mistake-filters">'+statuses+tabs+'</div>';
  const ids = correctedView ? correctedInScope : orderMistakes(pendingInScope);
  if (!ids.length) {
    if (correctedView) {
      return heading+'<div class="empty"><h2>'+(subject ? '这科暂无已订正错题' : '还没有已订正的错题')+'</h2><p>复练答对后，可以在这里找到这道题。</p><a class="btn primary" href="'+mistakesHref(subjectId)+'">查看待复练</a></div></div>';
    }
    return heading+empty(subject ? '这科暂无待复练错题' : '还没有待复练的错题','开始练习后，可以回到这里复习。','notebook')+'</div>';
  }
  const key = subjectId ? 'mistakes/'+subjectId : 'mistakes';
  const repeatedCount = correctedView ? 0 : Math.min(repeatedMistakes(ids).length,recentMistakeLimit);
  const recent = !correctedView && ids.length>recentMistakeLimit
    ? startButton('mistakes/'+(subjectId || 'all')+'/recent','先练最近 '+recentMistakeLimit+' 道',repeatedCount?'secondary':'primary')
    : '';
  const repeated = repeatedCount
    ? startButton('mistakes/'+(subjectId || 'all')+'/repeated','先练易错题 '+repeatedCount+' 道','primary')
    : '';
  const actions = correctedView ? '' : repeated+recent+startButton(key,subject?'复练本学科':'复练全部错题',recent || repeated?'secondary':'primary');
  const rows = ids.map(id=>{
    const question = questionById.get(id);
    const topic = topicByKey.get(question.topic);
    const status = correctedView ? '最近答对于 '+esc(corrected.get(id)) : '已错 '+state.mistakes[id].count+' 次';
    return '<article class="row mistake-row" data-mistake-id="'+esc(id)+'"><div class="mistake-text"><h3>'+esc(question.prompt)+'</h3><p>'+esc(topic.subject.name)+' · '+esc(topic.title)+' · '+status+'</p></div><div class="mistake-tools">'+explanationVideo(question)+
      startButton('one/'+id,'重做这题','secondary','',href)+'</div></article>';
  }).join('');
  return heading+'<div class="section-head mistake-heading"><h2>'+(correctedView?'已订正':'待复练')+' · '+ids.length+' 题</h2><div class="saved-actions">'+actions+
    '</div></div><div class="mistake-search-bar"><label class="mistake-search">'+icon('search')+
    '<input type="search" id="mistakeSearch" data-scope="'+href+'" aria-label="搜索当前错题" placeholder="搜索题干或知识点"></label>'+
    '<button type="button" class="btn secondary" data-clear-mistakes hidden>清除搜索</button></div>'+
    '<p id="mistakeSearchStatus" role="status"></p><button type="button" class="btn primary" data-practice-matches hidden>复练搜索结果</button><div class="topic-list">'+rows+'</div></div>';
}
function favoriteButton(id) {
  const selected = state.favorites.includes(id);
  return '<button class="btn secondary bookmark-button" type="button" data-favorite="'+id+'" aria-label="收藏题目" aria-pressed="'+selected+'">'+icon('bookmark')+'<span>'+(selected?'已收藏':'收藏')+'</span></button>';
}
function favoritePage() {
  const ids = favoriteIds().reverse();
  return pageHead('题目收藏','把想再练的题收藏起来，答对后也可以继续保留。',homeLink)+
    (ids.length?'<a class="mistake-pocket" href="#recall/saved">'+icon('layers')+'翻卡复习收藏题</a>':'')+studySyncPanel()+(ids.length
    ? '<div class="section-head"><h2>已收藏 · '+ids.length+' 题</h2>'+startButton('favorites','练习全部收藏')+'</div><div class="topic-list">'+ids.map(id=>{
      const question = questionById.get(id);
      const topic = topicByKey.get(question.topic);
      return '<article class="row saved-row"><div><h3>'+esc(question.prompt)+'</h3><p>'+topic.subject.name+' · '+topic.term+'册 · '+topic.title+'</p></div><div class="saved-actions">'+favoriteButton(id)+startButton('favorite-one/'+id,'练习这题','primary')+'</div></article>';
    }).join('')+'</div>'
    : empty('还没有收藏题目','做题或查看答题回顾时，可以收藏想复习的题。','bookmark'));
}
function attemptReferences(attempts) {
  const legacyCounts = new Map();
  return attempts.map(attempt=>{
    if (attempt.ref && !attempt.ref.startsWith('legacy:')) return attempt;
    const key = 'legacy:'+attempt.date+':'+attempt.id+':'+Number(attempt.ok);
    const index = (legacyCounts.get(key) ?? 0) + 1;
    legacyCounts.set(key,index);
    return attempt.ref ? attempt : {...attempt, ref:key+':'+index};
  });
}
function backupPayload(includeDrafts = false, includeLocalState = true) {
  const data = {format:backupSchema, version:1, attempts:attemptReferences(state.attempts), favorites:retainedFavoriteIds()};
  if (includeLocalState) {
    // Keep v1 readers from interpreting multiple lab drafts as duplicate ordinary practice.
    const progress = exportPracticeProgress();
    data.practiceCursor = exportPracticeCursor(progress);
    data.displayPreferences = {difficulty:cleanLevel(state.difficulty),quietQuiz,largeQuiz};
    data.practiceProgress = progress.filter(s=>!s.key.startsWith('lab/'));
    const labProgress = progress.filter(s=>s.key.startsWith('lab/'));
    if (labProgress.length) data.labProgress = labProgress;
    data.finishedPracticeRefs = Object.keys(state.finishedPracticeRefs);
    data.removedFavorites = [...new Set([...Object.keys(state.favoriteDecisions),...Object.keys(state.favoriteChanges)])]
      .filter(id=>questionById.has(id) && !state.favorites.includes(id) &&
        (state.favoriteChanges[id]?.selected ?? state.favoriteDecisions[id])===false);
    const book = readPinyinWritingSnapshot();
    if (book!==undefined) data.pinyinWriting = book;
  }
  if (includeDrafts) {
    data.shortAnswerDrafts = [];
    data.clearedDrafts = [];
    for (const key of shortAnswerDraftKeys) {
      const text = localStorage.getItem(key);
      if (text) data.shortAnswerDrafts.push({key,text});
      else if (state.clearedDrafts[key]) data.clearedDrafts.push(key);
    }
  }
  return data;
}
function exportBackup(includeDrafts) {
  const blob = new Blob([JSON.stringify(backupPayload(includeDrafts))], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = '苏学学习记录-'+dateKey()+'.json';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function mergeBackup(data,validateOnly=false) {
  if (data?.format !== backupSchema || data.version !== 1 || !Array.isArray(data.attempts) || !Array.isArray(data.favorites)) {
    throw new Error('无法识别备份格式。请选择从苏学练习室导出的 JSON 文件。');
  }
  const valid = data.attempts.every(item=>item && typeof item.id==='string' &&
    typeof item.ref==='string' && item.ref.length>0 && item.ref.length<=150 &&
    typeof item.ok==='boolean' && typeof item.date==='string' && /^\d{4}-\d{2}-\d{2}$/.test(item.date) &&
    (item.time===undefined || Number.isSafeInteger(item.time) && item.time>=0));
  const drafts = data.shortAnswerDrafts === undefined ? [] : data.shortAnswerDrafts;
  const validDrafts = Array.isArray(drafts) && drafts.every(item=>item &&
    typeof item.key==='string' && typeof item.text==='string' &&
    item.text.length>0 && item.text.length<=shortAnswerDraftLimit);
  const hasPinyin = Object.hasOwn(data,'pinyinWriting');
  const finished = data.finishedPracticeRefs ?? [];
  const removed = data.removedFavorites ?? [];
  const cleared = data.clearedDrafts ?? [];
  const {practiceCursor,displayPreferences:prefs} = data;
  if (!valid || data.favorites.some(id=>typeof id!=='string') || !validDrafts ||
      (practiceCursor!==undefined && !validPracticeCursor(practiceCursor)) ||
      (prefs!==undefined && (!prefs || prefs.difficulty!==cleanLevel(prefs.difficulty) ||
        typeof prefs.quietQuiz!=='boolean' || typeof prefs.largeQuiz!=='boolean')) ||
      !Array.isArray(finished) || !finished.every(practiceRef) ||
      !Array.isArray(removed) || !removed.every(id=>typeof id==='string') ||
      !Array.isArray(cleared) || !cleared.every(key=>typeof key==='string') ||
      (hasPinyin && !validPinyinWritingSnapshot(data.pinyinWriting))) {
    throw new Error('备份里的记录有误。请选择一份完整的备份文件。');
  }
  const progress = parsePracticeProgress(data);
  if (validateOnly) return;
  const noLocalPractice = !Object.hasOwn(state,'beforePaperItem') &&
    ![state.session,state.pausedPractice,...Object.values(state.practiceArchive)].some(canResumePractice);
  const restoreDisplay = prefs && noLocalPractice && !state.attempts.length && state.difficulty==='all' &&
    !Object.hasOwn(state,'quietQuiz') && !Object.hasOwn(state,'largeQuiz');
  let failedDrafts = 0;
  const writableClears = new Set();
  for (const key of cleared) {
    if (!shortAnswerDraftKeys.has(key)) continue;
    try { if (!localStorage.getItem(key)) writableClears.add(key); }
    catch { failedDrafts++; }
  }
  const original = state;
  state = JSON.parse(JSON.stringify(state));
  const attempts = attemptReferences(state.attempts);
  const refs = new Set(attempts.map(attempt=>attempt.ref));
  const bookmarks = new Set(retainedFavoriteIds());
  const initialAttempts = attempts.length;
  const initialBookmarks = bookmarks.size;
  let unknown = 0;
  for (const {id, ok, date, ref, time} of data.attempts) {
    if (!questionById.has(id)) { unknown++; continue; }
    if (refs.has(ref)) continue;
    refs.add(ref);
    attempts.push({id, ok, date, ref, time});
  }
  for (const id of removed) {
    if (!questionById.has(id) || bookmarks.has(id) || Object.hasOwn(state.favoriteDecisions,id)) continue;
    state.favoriteDecisions[id] = false;
  }
  for (const key of writableClears) state.clearedDrafts[key] = true;
  for (const id of data.favorites) {
    if (!questionById.has(id)) { unknown++; continue; }
    if (bookmarks.has(id) || (state.favoriteChanges[id]?.selected ?? state.favoriteDecisions[id])===false) continue;
    bookmarks.add(id);
    queueFavoriteChange(id,true);
  }
  const added = attempts.length - initialAttempts;
  if (added) {
    const imported = new Set(attempts.slice(initialAttempts));
    attempts.sort((a,b)=>a.date.localeCompare(b.date) || (a.time??0)-(b.time??0) ||
      Number(imported.has(b))-Number(imported.has(a)));
    state.attempts = attempts;
    state.mistakes = {};
    for (const item of attempts) {
      if (item.ok) delete state.mistakes[item.id];
      else state.mistakes[item.id] = {
        count:(state.mistakes[item.id]?.count??0)+1,
        time:item.time??Date.parse(item.date)
      };
    }
  }
  state.favorites = [...bookmarks];
  const practice = mergePracticeProgress(progress,finished);
  if (practiceCursor && noLocalPractice) restorePracticeCursor(practiceCursor,progress);
  if (restoreDisplay) {
    state.difficulty = prefs.difficulty;
    state.quietQuiz = prefs.quietQuiz;
    state.largeQuiz = prefs.largeQuiz;
  }
  save();
  if (storageFailed) {
    state = original;
    throw new Error('无法写入学习记录，已保留本机状态。请保留备份文件，检查浏览器存储后重试。');
  }
  if (restoreDisplay) {
    quietQuiz = state.quietQuiz;
    largeQuiz = state.largeQuiz;
  }
  let restoredDrafts = 0;
  let keptDrafts = 0;
  for (const {key,text} of drafts) {
    if (!shortAnswerDraftKeys.has(key)) { unknown++; continue; }
    try {
      const previous = localStorage.getItem(key);
      if (previous || state.clearedDrafts[key]) {
        if (previous!==text) keptDrafts++;
        continue;
      }
      localStorage.setItem(key,text);
      restoredDrafts++;
    } catch {
      failedDrafts++;
    }
  }
  const pinyinNotice = hasPinyin ? restorePinyinWritingSnapshot(data.pinyinWriting) : '';
  return '已合并 '+added+' 条答题记录、'+(bookmarks.size-initialBookmarks)+' 道收藏题。'+
    (Object.hasOwn(data,'practiceProgress') ? '已恢复 '+practice.restored+' 组练习进度。' : '')+
    (practice.kept ? '有 '+practice.kept+' 组练习冲突，已保留本机进度。' : '')+
    (practice.skipped ? '有 '+practice.skipped+' 组练习已完成或题目不可用，已跳过。' : '')+
    pinyinNotice+
    ('shortAnswerDrafts' in data ? '已恢复 '+restoredDrafts+' 份简答草稿。' : '')+
    (keptDrafts ? '有 '+keptDrafts+' 份草稿与本机内容不同，已保留本机版本。' : '')+
    (failedDrafts ? '有 '+failedDrafts+' 份草稿无法写入或读取。请保留备份文件，检查浏览器存储后重试。' : '')+
    (unknown ? '当前题库中找不到的 '+unknown+' 条记录已跳过。' : '');
}
function studyBackup() {
  return '<section class="backup-panel" aria-labelledby="studyBackupTitle"><div><h2 id="studyBackupTitle">学习记录备份</h2><p>在原设备导出 JSON，再到新设备导入，即可继续做题和拼音练写。文件含作答和笔迹，请私下保存。</p></div>'+
    '<div class="saved-actions"><label class="backup-drafts"><input type="checkbox" id="backupDrafts"> 包含简答草稿</label>'+
    '<button class="btn secondary" type="button" data-backup="export">'+icon('download')+'导出备份</button>'+
    '<button class="btn secondary" type="button" data-backup="import">导入备份</button>'+
    '<input type="file" id="studyBackupInput" accept=".json,application/json" aria-label="选择学习记录备份" hidden></div>'+
    '<p class="backup-status" id="studyBackupStatus" role="status">'+esc(backupNotice.replaceAll('。','。\n').trimEnd())+'</p></section>';
}
function studySyncPanel() {
  if (location.protocol!=='https:' || document.documentElement?.hasAttribute('data-offline')) return '';
  const signIn = syncNeedsSignIn ? '<a class="btn secondary" href="/signin-with-chatgpt?return_to=%2F%23stats" target="_top">用 ChatGPT 账号登录</a>' : '';
  return '<section class="backup-panel"><div><h2>手动同步答题记录</h2>'+
    '<p>用同一 ChatGPT 账号同步答题记录、错题和收藏。换设备后也可在这里同步。</p></div>'+
    '<div class="saved-actions">'+signIn+'<button class="btn secondary" type="button" data-study-sync '+(syncingStudy?'disabled':'')+
    '>'+(syncingStudy?'正在同步…':'同步学习记录')+'</button></div>'+
    '<p class="backup-status" role="status">'+esc(syncNotice)+'</p></section>';
}
async function syncStudyRecords(account='') {
  if (syncingStudy) return;
  syncingStudy = true;
  syncNotice = '';
  syncNeedsSignIn = false;
  if (!account) render();
  async function requestSync(path,options) {
    if (account && !accountResume.allowed(account)) throw new Error('本机已停止账号续答。');
    const request=account ? {...options,headers:{...options?.headers,'X-Suxue-Account':account}} : options;
    const response = await fetch(path,request);
    if (response.status===401 || response.redirected) {
      syncNeedsSignIn = true;
      throw new Error('请先用同一 ChatGPT 账号登录，再同步。');
    }
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || '暂时无法同步，请稍后重试。');
    return data;
  }
  try {
    const backup = backupPayload(false,false);
    const changes = Object.values(state.favoriteChanges);
    const sentIds = new Set(changes.map(item=>item.id));
    const legacy = backup.favorites.filter(id=>!sentIds.has(id));
    const post = data=>({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
    let uploaded = 0;
    for (let start=0;start<backup.attempts.length;start+=200) {
      const attempts = backup.attempts.slice(start,start+200);
      const {added} = await requestSync('/api/study-sync',post({attempts}));
      uploaded += added;
    }
    let page = await requestSync('/api/study-sync');
    const attempts = page.attempts.slice();
    while (page.next!==null) {
      page = await requestSync('/api/study-sync?after='+encodeURIComponent(page.next));
      attempts.push(...page.attempts);
    }
    for (let start=0;start<legacy.length;start+=200) {
      await requestSync('/api/study-favorites',post({legacy:legacy.slice(start,start+200),changes:[]}));
    }
    for (let start=0;start<changes.length;start+=200) {
      await requestSync('/api/study-favorites',post({legacy:[],changes:changes.slice(start,start+200)}));
    }
    const {favorites} = await requestSync('/api/study-favorites');
    if (account && !accountResume.allowed(account)) return false;
    const before = state.attempts.length;
    mergeBackup({...backup,attempts,favorites:[]});
    applyCloudFavorites(favorites,changes);
    if (storageFailed) throw new Error('本机无法保存账号记录，请检查浏览器存储。');
    syncNotice = '同步完成。上传 '+uploaded+' 条答题记录，下载 '+(state.attempts.length-before)+' 条。当前收藏 '+favoriteIds().length+' 道。';
    return true;
  } catch (error) {
    syncNotice = error instanceof SyntaxError || error instanceof TypeError ? '暂时无法同步，请稍后重试。' : error.message;
  } finally {
    syncingStudy = false;
    if (!account && /^#(?:stats|favorites|record)(?:\/|$)/.test(location.hash)) render();
  }
}
function priorityReview() {
  const grouped = new Map();
  for (const id of mistakeIds()) {
    const question = questionById.get(id);
    const current = grouped.get(question.topic) ?? {pending:0, wrongAttempts:0};
    current.pending++;
    current.wrongAttempts += state.mistakes[id].count;
    grouped.set(question.topic, current);
  }
  const priority = [...grouped].sort(([,a],[,b])=>b.pending-a.pending || b.wrongAttempts-a.wrongAttempts).slice(0,4);
  if (!priority.length) return '';
  return '<section class="priority"><div class="section-head"><div><h2>优先复练</h2><p>按当前待复练题量排序</p></div></div><div class="topic-list">'+priority.map(([key, summary])=>{
    const topic = topicByKey.get(key);
    return '<div class="row"><div><h3>'+topic.title+'</h3><p>'+topic.subject.name+' · '+topic.term+'册 · '+summary.pending+' 道错题</p></div>'+startButton('topic-mistakes/'+key,'复练此知识点','secondary')+'</div>';
  }).join('')+'</div></section>';
}
const historyPageSize = 20;
function historyLink(subject, page=1, filter={}) {
  const query=journal.query(filter);
  return '#stats'+(subject || page>1 || query ? '/'+(subject || 'all')+'/'+page : '')+query;
}
function recordReturn(target) {
  const match=/^#stats(?:\/([a-z]+)\/(\d+))?(?:\?([^#]*))?$/.exec(target);
  if (!match) return '#stats';
  const page=Number(match[2]);
  return historyLink(historyScope(match[1]),Number.isSafeInteger(page) && page>0?page:1,journal.filters(match[3]));
}
function historyScope(subject) {
  return activeSubjectById.has(subject) ? subject : '';
}
function historyList(subject, page, filter=journal.filters(), items=journal.rows()) {
  const records=journal.inScope(items,filter,subject);
  const lastPage = Math.max(1,Math.ceil(records.length/historyPageSize));
  const current = Math.min(lastPage,Math.max(1,Number.isSafeInteger(page) ? page : 1));
  const tabs = [['','全部'],...activeSubjects.map(item=>[item.id,item.name])].map(([id,label])=>
    '<a class="btn secondary" '+(id===subject?'aria-current="true" ':'')+'href="'+esc(historyLink(id,1,filter))+'">'+esc(label)+'</a>'
  ).join('');
  const rows = records.slice((current-1)*historyPageSize,current*historyPageSize).map(record=>{
    const question = questionById.get(record.id);
    const topic = topicByKey.get(question.topic);
    const href = '#record/'+encodeURIComponent(record.ref)+'/'+(subject || 'all')+'/'+current+journal.query(filter);
    return '<li><a class="row history-row" href="'+esc(href)+'"><div><h3>'+esc(question.prompt)+'</h3>'+
      '<p>'+esc(record.date)+' · '+esc(topic.subject.name)+' · '+esc(topic.term)+'册</p></div>'+
      '<span class="result-status '+(record.ok?'is-correct':'is-wrong')+'">'+(record.fixed?'已订正':record.ok?'答对':'答错')+'</span></a></li>';
  }).join('');
  const paging = lastPage>1 ? '<nav class="history-paging" aria-label="答题明细分页">'+
    (current>1?'<a class="btn secondary" href="'+esc(historyLink(subject,current-1,filter))+'">上一页</a>':'')+
    '<span>'+current+' / '+lastPage+' 页</span>'+
    (current<lastPage?'<a class="btn secondary" href="'+esc(historyLink(subject,current+1,filter))+'">下一页</a>':'')+'</nav>' : '';
  return '<section class="history-list" id="journalList" tabindex="-1"><div class="section-head"><h2>答题明细</h2><span>'+records.length+' 条</span></div>'+
    journal.recordFilters(subject,filter)+
    '<nav class="record-filter" aria-label="按学科筛选答题明细">'+tabs+'</nav>'+
    (rows?'<ul class="topic-list">'+rows+'</ul>'+paging:empty('暂无作答记录',journal.query(filter)||subject?'可以换一天、换个学科或清除筛选。':'完成一道题后，可以在这里打开题目和解析。','pencil'))+'</section>';
}
function recordPage(encodedRef, subject, page, query) {
  let ref;
  try { ref = decodeURIComponent(encodedRef ?? ''); } catch {}
  const item = attemptReferences(state.attempts).find(record=>record.ref===ref);
  const question = questionById.get(item?.id);
  const returnTo = esc(historyLink(historyScope(subject),Number.isSafeInteger(page) && page>0 ? page : 1,journal.filters(query)));
  const back = '<a class="crumb" href="'+returnTo+'">返回答题明细</a>';
  if (!question) return back+empty('找不到这条答题记录','如果是在其他设备上作答，请先同步学习记录。','book');
  if (!enabledStudyTerms.includes(topicByKey.get(question.topic).term)) return back+empty('这条记录所属册次暂未开放','作答记录仍可随学习备份导出。','book');
  const topic = topicByKey.get(question.topic);
  const options = question.options ? '<ol class="record-options" type="A">'+question.options.map(option=>'<li>'+esc(option)+'</li>').join('')+'</ol>' : '';
  const actions = isActiveQuestion(question.id) ?
    favoriteButton(question.id)+startButton('record-one/'+question.id,'再练这题','primary','',returnTo) : '';
  return '<section class="quiz">'+back+'<article class="question record-question">'+
    '<p>'+esc(item.date)+' · '+esc(topic.subject.name)+' · '+esc(topic.title)+' <span class="result-status '+(item.ok?'is-correct':'is-wrong')+'">'+
    (item.ok?'本次答对':'本次答错')+'</span></p><h1>'+esc(question.prompt)+'</h1>'+
    explanationVideo(question)+readingMaterial(question,true)+options+'<div class="feedback"><p><b>正确答案</b>　'+esc(question.correct)+'</p>'+
    answerExplanation(question,null,false)+'</div>'+
    '<div class="actions">'+actions+lessonLink(question.topic)+'</div></article></section>';
}

function statsPage(subject, page, query) {
  const attempts=journal.rows(), summary=journal.summary(attempts);
  const filter=journal.filters(query);
  const panel=accountResume.panel();
  const toolsOpen=location.hash==='#stats/sync' || document.getElementById('studyTools')?.open || panel.includes('data-resume-choice') || syncNeedsSignIn;
  const bySubject=activeSubjects.map(item=>{
    const tried=attempts.filter(a=>questionById.get(a.id).subject===item.id);
    const success=tried.filter(a=>a.ok);
    const distinct=new Set(success.map(a=>a.id)).size;
    const total=topicsIn(item).reduce((n,t)=>n+t.questions.length,0);
    return '<div class="row"><div class="subject-head"><span class="subject-icon '+item.tone+'">'+icon(item.icon)+'</span><div><h3>'+item.name+'</h3><p>曾答对 '+distinct+' / '+total+' 道不同的题</p></div></div>'+
      '<div class="saved-actions">'+percent(success.length,tried.length)+
      (tried.length?'<a class="btn secondary" href="'+historyLink(item.id)+'">查看记录</a>':'')+'</div></div>';
  }).join('');
  return '<div class="journal-page"><div class="journal-head"><div>'+homeLink+'<h1>学习记录</h1></div>'+
    '<a class="btn secondary" href="'+(attempts.length?'#recall/recent':'#recall/starter')+'">'+icon('layers')+(attempts.length?'回想最近做过的题':'口袋复习卡')+'</a></div>'+
    journal.garden(attempts,filter,subject)+
    '<div class="metrics" aria-label="全科累计记录">'+metric('累计作答',attempts.length+' 次','violet','pencil')+
    metric('整体正确率',percent(summary.correct,attempts.length),'green','target')+metric('练习天数',summary.days+' 天','orange','chart')+'</div>'+
    '<a href="#transfer" class="move-link">'+icon('download')+'<span><strong>换工作区</strong><small>带走练习室和进度，或从文件恢复</small></span></a>'+
    '<div class="journal-drawers"><details id="subjectReport" '+(document.getElementById('subjectReport')?.open?'open':'')+'>'+
    '<summary>'+icon('chart')+'分科进度与复练</summary>'+priorityReview()+'<div class="section-head"><h2>分科进度</h2></div><div class="topic-list">'+bySubject+'</div></details>'+
    '<details id="studyTools" '+(toolsOpen?'open':'')+'><summary>'+icon('download')+(panel?'同步与备份':'导入与备份')+'</summary>'+
    panel+studySyncPanel()+studyBackup()+'</details></div>'+
    historyList(subject,page,filter,attempts)+'</div>';
}
function dailyQuestions(term = state.term, date = dateKey()) {
  const seed = Number(date.replaceAll('-',''));
  const latest = new Map();
  for (const attempt of state.attempts) {
    if (attempt.date >= date) continue;
    const previous = latest.get(attempt.id);
    if (!previous || attempt.date > previous.date ||
        (attempt.date === previous.date && (attempt.time ?? 0) >= (previous.time ?? 0))) {
      latest.set(attempt.id,attempt);
    }
  }
  const rotate = (items, offset) => {
    const start = items.length ? offset % items.length : 0;
    return [...items.slice(start), ...items.slice(0,start)];
  };
  const subjects = rotate(activeSubjects,seed).map((subject,index)=>{
    const ids = topicsIn(subject,term).flatMap(topic=>topic.questions.map(question=>question.id));
    const queue = {wrong:[],fresh:[],correct:[]};
    for (const id of rotate(ids,Math.floor(seed*(index+3)/7))) {
      const attempt = latest.get(id);
      queue[attempt ? (attempt.ok ? 'correct' : 'wrong') : 'fresh'].push(id);
    }
    return queue;
  });
  const selected = new Set();
  const usedSubjects = new Set();
  for (const subject of subjects) {
    if (selected.size === 2) break;
    if (!subject.wrong.length) continue;
    selected.add(subject.wrong[0]);
    usedSubjects.add(subject);
  }
  for (const subject of subjects) {
    if (selected.size === 5) break;
    if (usedSubjects.has(subject)) continue;
    const id = subject.fresh[0] ?? subject.correct[0] ?? subject.wrong[0];
    if (id) selected.add(id);
  }
  for (const kind of ['fresh','correct','wrong']) {
    for (const subject of subjects) {
      for (const id of subject[kind]) {
        if (selected.size === 5) return [...selected];
        selected.add(id);
      }
    }
  }
  return [...selected];
}
function start(key, backTarget, matchedIds) {
  let ids, label, back, worksheet;
  if (key.startsWith('lab/')) key=key.slice(4);
  const [kind, id, term, count, difficulty] = key.split('/');
  const lab = kind==='atlas' || kind==='figures' || (kind==='search-question' && figureByQuestion.has(id));
  const questionSubject = kind==='one' ? questionById.get(id)?.subject : undefined;
  const allowedMistakeBack = [mistakesHref(questionSubject),mistakesHref(questionSubject,true),mistakesHref('',true)];
  const singleMistakeBack = allowedMistakeBack.includes(backTarget) ? backTarget : '#mistakes';
  const current = kind==='session-mistakes' ? state.session : lab ? savedLabPractice(key) :
    [savedPaperPractice(key),resumablePractice(isMistakePractice(key) ? 'mistakes' : 'practice'),savedOrdinaryPractice()]
      .find(session=>session?.key===key);
  const dailyDate = kind==='daily' ? dateKey() : null;
  const currentDailyTerm = current?.dailyTerm ?? topicByKey.get(questionById.get(current?.ids[0])?.topic)?.term;
  const sameDaily = !dailyDate || (currentDailyTerm===state.term && (current.dailyDate ?? dailyDate)===dailyDate);
  if ((lab || current?.key===key) && sameDaily && (!matchedIds || JSON.stringify(current?.ids)===JSON.stringify(matchedIds)) && canResumePractice(current)) {
    if (kind==='topic' && backTarget?.startsWith('#livebook/')) current.back=backTarget;
    if (kind==='course' && courseByKey.has(id)) current.back=backTarget==='#livebook/'+id?backTarget:courseByKey.get(id).href;
    if (kind==='one') current.back = singleMistakeBack;
    if (kind==='record-one') current.back = recordReturn(backTarget);
    if (kind==='figures') current.back=labReturn(backTarget,current.back);
    if (kind==='search-question') current.back=questionReturn(id,backTarget);
    if (kind==='paper-item') {
      if (!Object.hasOwn(state,'beforePaperItem')) state.beforePaperItem = state.session;
      state.session = current;
      save();
    } else activatePractice(current);
    if(location.hash==='#quiz') render(true);
    else location.hash = 'quiz';
    return;
  }
  if (kind === 'paper' || kind === 'paper-item') {
    const paper = midtermPapers.get(id);
    if (!paper || (kind==='paper-item' && !paper.ids.includes(term))) return;
    state.term = '上';
    ids = kind==='paper-item' ? [term] : paper.ids;
    label = paper.title+(kind==='paper-item' ? ' · 单题练习' : '');
    const origin = backTarget || location.hash;
    const [path,query] = origin.split('?');
    const validPath = /^#midterms(?:\/[a-z]+\/[a-z]+)?$/.test(path);
    const filters = validPath ? new URLSearchParams(query).toString() : '';
    back = validPath ? path+(filters?'?'+filters:'') : '#midterms';
  } else if (kind === 'atlas') {
    const point=mathAtlas.nodes.get(id);
    if(!point || !term || key!=='atlas/'+id+'/'+term) return;
    ids=figurePracticeIds(point,term);
    label=point.name+' · '+ids.length+' 题';
    back='#atlas/'+id;
  } else if (kind === 'mixed') {
    if (!enabledStudyTerms.includes(term)) return;
    if (id!=='all' && !activeSubjectById.has(id)) return;
    const level = cleanLevel(difficulty);
    ids = mixedQuestions(id,term,Number(count),level);
    const name = id==='all' ? '核心学科混合' : activeSubjectById.get(id).name;
    label = name+' · '+term+'册组卷'+(level==='all'?'':' · '+difficultyName(level)); back = '#mixed'+(id==='all'?'':'/'+id);
  } else if (kind === 'pack') {
    const pack = practicePacks.get(id);
    if (!pack || !enabledStudyTerms.includes(pack.term)) return;
    state.term = pack.term;
    ids = pack.ids; label = pack.title; back = pack.stages ? '#packs/'+id : '#packs';
  } else if (kind === 'advanced') {
    const set = advancedSets.get(id+'/'+term);
    if (!set || !enabledStudyTerms.includes(term)) return;
    ids = set.ids; label = set.name+' · '+term+'册综合提升'; back = '#advanced/'+id;
  } else if (kind === 'course') {
    const course = courseByKey.get(id);
    if (!course || !enabledStudyTerms.includes(course.term)) return;
    if (term === 'remaining') {
      const done = correctQuestionIds();
      ids = course.ids.filter(questionId=>!done.has(questionId));
      label = course.title+' · 未答对的题';
    } else {
      const group = course.groups.find(item=>item.key===term);
      if (!group) return;
      ids = group.ids;
      label = course.title+' · '+group.title;
    }
    state.term = course.term;
    back = backTarget==='#livebook/'+id ? backTarget : course.href;
  } else if (reviewRouteByStart.has(kind)) {
    const route = reviewRouteByStart.get(kind);
    const collection = reviewCollections.get(route);
    ids = collection.modules.flatMap(module=>module.questions.map(question=>question.id));
    label = collection.name+'上册 · '+collection.title; back = '#'+route;
  } else if (kind === 'phrase') {
    const question = questionById.get(id);
    const unit = englishPhraseByTopic.get(question?.topic);
    if (!unit) return;
    ids = [id];
    label = unit.title+' · 单条默写';
    back = studyHref(unit.key);
    state.term = '上';
  } else if (kind === 'figures') {
    const group=figureByKey.get(id);
    if (!group) return;
    ids=figurePracticeIds(group,term);
    label=activeSubjectById.get(group.subject).name+' · '+group.title+
      (term?'（第 '+term.split('-').map(n=>Number(n)+1).join('、')+' 题）':'');
    back=labReturn(backTarget,'#figures');
  } else if (kind === 'search-question') {
    const question = questionById.get(id);
    if (!isActiveQuestion(id)) return;
    const topic = topicByKey.get(question.topic);
    ids = [id];
    const group = figureByQuestion.get(id);
    label = group ? group.title+' · 单练第 '+(group.ids.indexOf(id)+1)+' 题' : topic.title+' · 单题练习';
    back=questionReturn(id,backTarget);
    state.term = topic.term;
  } else if (kind === 'review-section' || kind === 'review-remaining') {
    const route = reviewRouteByTopic.get(id);
    const unit = reviewCollections.get(route)?.byTopic.get(id);
    if (!unit) return;
    if (kind === 'review-section') {
      const section = unit.sections?.find(section=>section.key===term);
      if (!section) return;
      ids = section.ids;
      label = unit.title+' · '+section.title;
    } else {
      ids = remainingReviewIds(unit,correctQuestionIds());
      label = unit.title+' · 未答对的题';
    }
    back = '#'+route+'/'+id;
  } else if (kind === 'session-mistakes') {
    const session = state.session;
    if (!session || !endOfSession(session)) return;
    ids = missedSessionIds(session);
    label = session.key===key ? session.label : session.label+' · 本组错题';
    back = session.back;
    worksheet = worksheetModule(session)?.key;
  } else if (kind === 'daily') {
    ids = dailyQuestions(state.term,dailyDate); label = '每日练习 · '+termName(); back = '#home';
  } else if (kind === 'topic') {
    const topic = topicByKey.get(id);
    if (!visibleTopic(topic)) return;
    const level = cleanLevel(term);
    const unit = reviewCollections.get(reviewRouteByTopic.get(id))?.byTopic.get(id);
    ids = level==='all' && unit?.practiceIds ? unit.practiceIds : questionsAt(topic,level).map(q=>q.id);
    label = topic.subject.name+' · '+topic.title+(level==='all'?'':' · '+difficultyName(level)); back = backTarget || '#subject/'+topic.subject.id;
  } else if (kind === 'favorites' || kind === 'favorite-one') {
    ids = kind === 'favorite-one' ? [id] : favoriteIds();
    label = '收藏题复练'; back = '#favorites';
  } else if (kind === 'record-one') {
    ids = [id]; label = '答题记录复练'; back = recordReturn(backTarget);
  } else if (kind === 'topic-mistakes') {
    const topic = topicByKey.get(id);
    if (!activeSubjectById.has(topic?.subject.id)) return;
    ids = mistakeIds().filter(qid=>questionById.get(qid).topic===id);
    label = topic.title+' · 错题复练'; back = '#stats';
  } else if (kind==='mistakes' && term==='matched') {
    if (!matchedIds?.length) return;
    const corrected = backTarget===mistakesHref(id,true);
    back = mistakesHref(id,corrected);
    const allowed = corrected ? correctedMistakes() : new Set(mistakeIds());
    ids = matchedIds.filter(qid=>allowed.has(qid) && (id==='all' || questionById.get(qid)?.subject===id));
    label = '搜索结果复练';
  } else if (kind === 'mistakes') {
    const subject = activeSubjectById.get(id);
    if (id && id!=='all' && !subject) return;
    ids = orderMistakes(mistakeIds().filter(questionId=>!subject || questionById.get(questionId).subject===id));
    if (term==='recent') ids = ids.slice(0,recentMistakeLimit);
    if (term==='repeated') ids = repeatedMistakes(ids).slice(0,recentMistakeLimit);
    const practice = term==='repeated' ? '易错题复练' : term==='recent' ? '最近错题复练' : '错题复练';
    label = (subject ? subject.name+' · ' : '')+practice;
    back = mistakesHref(id);
  } else if (kind === 'one') {
    ids = [id];
    label = '错题复练'; back = singleMistakeBack;
  } else return;
  if (!ids.length || !ids.every(isActiveQuestion)) return;
  const nextSession = {key:lab?'lab/'+key:key, ids, label, back, index:0, answers:[], selected:'',draftTouched:false,runRef:newStudyRef(),
    ...(worksheet ? {worksheet} : {}), ...(dailyDate ? {dailyDate,dailyTerm:state.term} : {})};
  if (kind==='paper-item') {
    if (!Object.hasOwn(state,'beforePaperItem')) state.beforePaperItem = state.session;
    state.session = nextSession;
    save();
  } else activatePractice(nextSession);
  if (location.hash === '#quiz') render(true);
  else location.hash = 'quiz';
}
function answer(current,currentQuestion) {
  const q = currentQuestion;
  if (current.answers[current.index]) return;
  const fields = q.steps || q.blanks ? fieldValues(q,current.selected) : null;
  const raw = fields ? fields.join(' / ') : q.options ? current.selected : document.querySelector('#answerInput').value.trim();
  if (!fields && !raw) return;
  const ok = answerMatches(q,fields ?? raw);
  current.answers[current.index] = {id:q.id,ok,raw,...(fields?{fields}:{})};
  const now = new Date();
  const time = now.getTime();
  const ref = newStudyRef();
  state.attempts.push({id:q.id,ok,date:dateKey(now),time,ref});
  if (ok) delete state.mistakes[q.id];
  else state.mistakes[q.id] = {count:(state.mistakes[q.id]?.count??0)+1,time};
  rememberReadingView(current);
  save();
  render();
  focusQuizFeedback(ok);
}
function focusQuizFeedback(celebrate = false) {
  const feedback = app.querySelector('#feedback');
  if (!feedback) return false;
  feedback.focus({preventScroll:true});
  feedback.scrollIntoView({block:'start'});
  if (celebrate) celebrateAnswer(feedback);
  return true;
}
function celebrateAnswer(feedback) {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || !window.Element?.prototype.animate) return;
  // Keep the burst inside this answer so changing questions removes it immediately.
  const layer = document.createElement('div');
  layer.className = 'answer-confetti';
  layer.setAttribute('aria-hidden','true');
  feedback.append(layer);
  const colors = ['#ff7395','#4aa9ff','#ffb52e','#9874ef','#24c8a2','#ff8459'];
  const width = layer.clientWidth;
  const height = layer.clientHeight;
  for (const side of [1,-1]) {
    for (let i=0;i<24;i++) {
      const piece = document.createElement('span');
      piece.style.backgroundColor = colors[i%colors.length];
      piece.style[side===1?'left':'right'] = '0';
      layer.append(piece);
      const drift = side * width * (.08 + Math.random() * .47);
      const lift = height * (.24 + Math.random() * .36);
      const spin = side * (270 + Math.random() * 540);
      // Sample a rising and falling arc. The browser interpolates between points.
      const frames = Array.from({length:13},(_,j)=>{
        const t = j/12;
        const x = drift * t * (2-t);
        const y = -4 * lift * t * (1-t) + height * .24 * t*t;
        return {transform:'translate('+x+'px,'+y+'px) rotate('+spin*t+'deg) rotateX('+720*t+'deg)',
          opacity:Math.min(1,(1-t)*3)};
      });
      piece.animate(frames,{duration:1050+Math.random()*450,delay:Math.random()*85,fill:'both'});
    }
  }
  setTimeout(()=>layer.remove(),1600);
}
function materialTable(table) {
  const columns = table.headers.map(header=>'<th scope="col">'+esc(header)+'</th>').join('');
  const rows = table.rows.map(row=>'<tr>'+row.map((value,index)=>{
    if (index===0 && table.rowHeaders!==false) return '<th scope="row">'+esc(value)+'</th>';
    return '<td'+(table.shaded?.includes(value)?' class="material-cell-shaded"':'')+'>'+esc(value)+'</td>';
  }).join('')+'</tr>').join('');
  return '<div class="material-table-scroll"><table><caption>'+esc(table.caption)+'</caption><thead><tr>'+columns+'</tr></thead><tbody>'+rows+'</tbody></table></div>';
}
function numberLineFigure(line) {
  const marks = line.marks.map(([position,label,above])=>'<span class="number-line-mark" aria-hidden="true" style="left:'+position+'%">'+
    (above?'<span class="number-line-above">'+esc(above)+'</span>':'')+
    (label?'<span class="number-line-below">'+esc(label)+'</span>':'')+'</span>').join('');
  return '<figure class="number-line" role="img" aria-label="'+esc(line.description)+'"><span class="number-line-axis" aria-hidden="true">'+marks+'</span></figure>';
}
function readingBlock(session, question) {
  const hasSharedMaterial = item => item?.material && !item.numberLine && !item.diagram;
  if (!hasSharedMaterial(question)) return null;
  const sameText = id => {
    const item = questionById.get(id);
    return hasSharedMaterial(item) && item.topic===question.topic && item.material===question.material && item.table===question.table;
  };
  let first = session.index;
  let last = session.index;
  while (first>0 && sameText(session.ids[first-1])) first--;
  while (last+1<session.ids.length && sameText(session.ids[last+1])) last++;
  return first===last ? null : {key:session.ids[first],number:session.index-first+1,total:last-first+1};
}
function rememberReadingView(session, panel = app.querySelector('[data-reading-block]')) {
  const key = panel?.dataset?.readingBlock;
  if (!session || !key || typeof panel.open!=='boolean') return false;
  if (session.readingView?.key===key && session.readingView.open===panel.open) return false;
  session.readingView = {key,open:panel.open};
  return true;
}
function diagramFigure(diagram) {
  if (!diagram) return '';
  const source = diagram.source ? ' <a class="crumb" href="'+esc(diagram.source)+'" target="_blank" rel="noopener">'+esc(diagram.credit ?? '图片来源')+'</a>' : '';
  const caption = diagram.caption || source ? '<figcaption>'+esc(diagram.caption ?? '')+source+'</figcaption>' : '';
  const text = diagram.readable ? '<details class="diagram-text"><summary>查看图中数据</summary><p>'+esc(diagram.alt)+'</p></details>' : '';
  return '<figure class="question-figure"><img class="material-diagram'+(diagram.atlas?' atlas-pic':'')+'" src="'+esc(diagram.src)+'" alt="'+esc(diagram.alt)+'">'+caption+'</figure>'+text;
}
const hasQuestionVisual = question => !!(question.diagram || question.numberLine || question.table);
function materialBlankMarker(question) {
  if (!Number.isInteger(question.materialBlank)) return '';
  const marker = '('+question.materialBlank+') ____';
  return question.material?.includes(marker) ? marker : '';
}

function readingText(question) {
  const marker = materialBlankMarker(question);
  if (!marker) return esc(question.material);
  const index = question.material.indexOf(marker);
  return esc(question.material.slice(0,index))+
    '<mark class="reading-blank" data-material-blank tabindex="-1" aria-label="本题第 '+question.materialBlank+' 空">'+esc(marker)+'</mark>'+
    esc(question.material.slice(index+marker.length));
}

function readingMaterial(question, expanded = false, block = null) {
  const diagram = question.diagram;
  const line = question.numberLine;
  if (!question.material && !question.table && !diagram && !line) return '';
  const title = line ? '查看数轴' : diagram ? '查看示意图' : question.stage==='找规律' ? '查看图形与数据' : question.table ? '查看数据表' : '阅读材料';
  const figure = line ? numberLineFigure(line) : diagramFigure(diagram);
  const key = block ? ' data-reading-block="'+esc(block.key)+'"' : '';
  const progress = block ? '<span class="reading-progress">本篇 '+block.number+' / '+block.total+' 题</span>' : '';
  return '<details class="reading-material" '+(expanded?'open':'')+key+'><summary>'+title+progress+'</summary>'+
    (question.material?'<div>'+readingText(question)+'</div>':'')+figure+(question.table?materialTable(question.table):'')+'</details>';
}
const blankName = index => index === 0 ? '第一空' : '第二空';
function dictationInputs(question, selected, submitted) {
  const values = fieldValues(question,submitted?.fields ?? selected);
  const inputs = question.blanks.map((expected,index)=>{
    const invalid = submitted && normalizeDictation(expected)!==normalizeDictation(values[index]);
    const id = 'dictation-blank-'+index;
    return '<label for="'+id+'"><span>'+blankName(index)+'</span><input class="answer-input" id="'+id+'" data-answer-field="'+index+'" type="text" autocomplete="off" spellcheck="false" maxlength="80" value="'+esc(values[index])+'" '+(submitted?'disabled':'')+(invalid?' aria-invalid="true"':'')+'></label>';
  }).join('');
  return '<div class="dictation-fields">'+inputs+(submitted?'':'<p>标点和空格不计分。想不起来的空可以留空提交。</p>')+'</div>';
}
function dictationDifference(typed, answer) {
  const actual = [...normalizeDictation(typed)];
  const expected = [...normalizeDictation(answer)];
  const common = Array.from({length:actual.length+1},()=>new Uint16Array(expected.length+1));
  for (let i=actual.length-1;i>=0;i--) {
    for (let j=expected.length-1;j>=0;j--) {
      common[i][j] = actual[i] === expected[j] ? 1+common[i+1][j+1] : Math.max(common[i+1][j],common[i][j+1]);
    }
  }
  let i=0, j=0, typedMarkup='', answerMarkup='';
  while (i<actual.length || j<expected.length) {
    if (i<actual.length && j<expected.length && actual[i]===expected[j]) {
      typedMarkup += esc(actual[i++]);
      answerMarkup += esc(expected[j++]);
    } else if (i<actual.length && (j===expected.length || common[i+1][j]>=common[i][j+1])) {
      typedMarkup += '<mark class="dictation-extra">'+esc(actual[i++])+'</mark>';
    } else {
      answerMarkup += '<mark class="dictation-missing">'+esc(expected[j++])+'</mark>';
    }
  }
  return {typedMarkup,answerMarkup};
}
function dictationReview(question, submitted) {
  const values = fieldValues(question,submitted.fields);
  const rows = question.blanks.map((expected,index)=>{
    const typed = values[index];
    if (normalizeDictation(typed)===normalizeDictation(expected)) {
      return '<li><strong>'+blankName(index)+' · 正确</strong><span>'+esc(expected)+'</span></li>';
    }
    const {typedMarkup,answerMarkup} = dictationDifference(typed,expected);
    return '<li><strong>'+blankName(index)+' · '+(normalizeDictation(typed)?'有误':'未填')+'</strong><span>你写的　'+(typedMarkup||'（空白）')+'</span><span>正确原句　'+answerMarkup+'</span></li>';
  }).join('');
  return '<ul class="dictation-review">'+rows+'</ul>';
}
function stepInputs(question, selected, submitted) {
  const values = fieldValues(question,submitted?.fields ?? selected);
  return '<div class="step-fields">'+question.steps.map((step,index)=>{
    const id = 'step-'+index;
    const invalid = submitted && !matchesStep(step,values[index]);
    const unit = step.unit ? '<span class="step-unit">'+esc(step.unit)+'</span>' : '';
    const english = step.text === 'english';
    const placeholder = english ? '输入英文' : step.text ? '按题意填词' : step.symbol ? '按题意填符号或字母' : '整数、小数或分数';
    const attributes = ' class="answer-input" id="'+id+'" data-answer-field="'+index+'" autocomplete="off" spellcheck="false" maxlength="'+(english?160:32)+'" placeholder="'+placeholder+'"'+(submitted?' disabled':'')+(invalid?' aria-invalid="true"':'');
    const value = esc(values[index]);
    const field = english && step.answer.length>32 ? '<textarea rows="2"'+attributes+'>'+value+'</textarea>' : '<input type="text"'+attributes+' value="'+value+'">';
    return '<div><label for="'+id+'">'+esc(step.label)+'</label><div class="step-input">'+field+unit+'</div></div>';
  }).join('')+'</div>';
}
function stepReview(question, submitted) {
  const values = fieldValues(question,submitted.fields);
  return '<ul class="dictation-review">'+question.steps.map((step,index)=>{
    const value = values[index];
    const ok = matchesStep(step,value);
    return '<li><strong>'+esc(step.label)+' · '+(ok?'正确':value.trim()?'有误':'未填')+'</strong>'+
      (ok?'':'<span>你的答案　'+(esc(value.trim())||'（空白）')+'</span>')+'<span>正确结果　'+esc(step.answer)+(step.unit?' '+esc(step.unit):'')+'</span></li>';
  }).join('')+'</ul>';
}
const answerAnimationTimers = new WeakMap();
function answerAnimation(question) {
  const frames = question.answerFrames;
  return '<div class="answer-animation" data-answer-animation="'+esc(question.id)+'" data-frame="0">'+
    diagramFigure(frames[0])+'<div class="answer-animation-controls" role="group" aria-label="分步动画">'+
    '<button class="btn secondary" type="button" data-animation="previous" disabled>上一步</button>'+
    '<button class="btn secondary" type="button" data-animation="play">播放动画</button>'+
    '<button class="btn secondary" type="button" data-animation="next">下一步</button>'+
    '<span data-animation-count role="status">第 1 / '+frames.length+' 步</span></div></div>';
}
function controlAnswerAnimation(button) {
  const animation = button.closest('[data-answer-animation]');
  if (!animation) return;
  const frames = questionById.get(animation.dataset.answerAnimation).answerFrames;
  const play = animation.querySelector('[data-animation="play"]');
  const last = frames.length-1;
  const show = index=>{
    const frame = frames[index];
    const image = animation.querySelector('img');
    image.src = frame.src;
    image.alt = frame.alt;
    animation.querySelector('figcaption').textContent = frame.caption;
    animation.dataset.frame = index;
    animation.querySelector('[data-animation-count]').textContent = '第 '+(index+1)+' / '+frames.length+' 步';
    animation.querySelector('[data-animation="previous"]').disabled = index===0;
    animation.querySelector('[data-animation="next"]').disabled = index===last;
  };
  const wasPlaying = answerAnimationTimers.has(animation);
  const pause = ()=>{
    clearTimeout(answerAnimationTimers.get(animation));
    answerAnimationTimers.delete(animation);
    play.textContent = '播放动画';
  };
  pause();
  const index = Number(animation.dataset.frame);
  if (button.dataset.animation==='previous') {
    show(Math.max(0,index-1));
  } else if (button.dataset.animation==='next') {
    show(Math.min(last,index+1));
  } else if (!wasPlaying) {
    if (index===last) show(0);
    play.textContent = '暂停动画';
    const advance = ()=>{
      if (!animation.isConnected || animation.closest('details:not([open])')) return pause();
      const next = Number(animation.dataset.frame)+1;
      show(next);
      if (next===last) pause();
      else answerAnimationTimers.set(animation,setTimeout(advance,1800));
    };
    answerAnimationTimers.set(animation,setTimeout(advance,1800));
  }
}

const explanationClips = new Map([
  ['mid26-qingjiangpu-math-1','explain-direction.mp4'],
  ['mid26-qingjiangpu-math-3','explain-score.mp4'],
  ['hard-geo-two-map-routes','explain-map-routes.mp4']
]);
const videoTitles = new Map([
  ['hard-geo-two-map-routes','比例尺与路线选择'],
  ['mid26-qingjiangpu-math-1','正负数与行走方向'],
  ['mid26-qingjiangpu-math-3','平均分与成绩的增减']
]);
const videoKind = id => id==='hard-geo-two-map-routes' ? '配音视频' : '无声演示';
function videoQuestions() {
  return [...videoTitles.keys()].filter(id=>explanationClips.has(id) && isActiveQuestion(id)).map(id=>questionById.get(id));
}
function videoLibraryPage() {
  const questions=videoQuestions();
  const voiced=questions.filter(q=>videoKind(q.id)==='配音视频').length;
  return pageHead('视频讲解',questions.length+' 道题 · '+voiced+' 个配音视频 · '+(questions.length-voiced)+' 个无声演示',bankLink)+
    '<p class="scope">展开即可观看，也可以先练习。其他题目可在答题后听分步语音讲解。</p><div class="video-library">'+questions.map(q=>{
      const topic=topicByKey.get(q.topic);
      return '<article class="video-lesson"><p class="scope">'+esc(topic.subject.name)+' · '+videoKind(q.id)+'</p><h2>'+esc(videoTitles.get(q.id))+'</h2><p class="video-question">'+esc(q.prompt)+'</p>'+
        explanationVideo(q)+startButton('search-question/'+q.id,'练习这题','secondary')+'</article>';
    }).join('')+'</div>';
}
function explanationVideo(question) {
  const hasVideo = explanationClips.has(question.id) || reviewRecordings.get(question.id)?.video;
  return '<details class="explanation-clip"><summary>'+(hasVideo?'视频与语音讲解':'语音讲解')+'</summary><study-explainer data-question="'+esc(question.id)+'"></study-explainer></details>';
}
function answerExplanation(question,answer,withVideo=true) {
  const key=String(answer?.raw ?? '').normalize('NFKC').trim().replace(/^\+(?=\d)/,'').replace(/^(\d+)\s*分$/,'$1');
  const hint=answer?.ok===false && question.wrongHints && Object.hasOwn(question.wrongHints,key) ? question.wrongHints[key] : '';
  const summary = question.explanation?.trim();
  const groups = question.solution ?? [];
  if (!summary && !groups.length && !question.answerDiagram) return withVideo ? explanationVideo(question) : '';
  const title = groups.length ? '解题思路与步骤' : '解题思路';
  const parts = groups.map(({title:heading,lines})=>'<section class="solution-part"><h3>'+esc(heading)+'</h3>'+
    '<ol>'+lines.map(line=>'<li>'+esc(line)+'</li>').join('')+'</ol></section>').join('');
  return '<section class="worked-solution"><h2>'+title+'</h2>'+
    (hint?'<p class="answer-hint"><strong>订正提示</strong>　'+esc(hint)+'</p>':'')+
    (summary?'<p class="solution-overview">'+esc(summary)+'</p>':'')+
    parts+questionFigure(question,true)+(withVideo?explanationVideo(question):'')+(question.answerFrames ? answerAnimation(question) : diagramFigure(question.answerDiagram))+'</section>';
}
function worksheetModule(session) {
  const [kind, key, group] = (session?.key ?? '').split('/');
  const numberedSection = item => item.sections.some(section=>section.numbered &&
    (session?.worksheet===item.key || group===section.key || group===item.key+'-'+section.key));
  const module = englishClassroomByTopic.get(session?.worksheet ?? key) ?? (kind==='course' && group
    ? englishClassroomModules.find(item=>group.startsWith(item.key+'-') && (item.practiceIds || numberedSection(item))) : null);
  return module && (module.practiceIds || numberedSection(module)) ? module : null;
}
function worksheetItems(session) {
  const module = worksheetModule(session);
  const sections = module?.sections.filter(section=>module.practiceIds || section.numbered) ?? [];
  return new Map(sections.flatMap(section=>section.ids.map((id,index)=>
    [id,section.title.split(' · ')[0]+' 第 '+(index+1)+' 题']
  )));
}
function worksheetPrompt(question) {
  const stem = question.prompt.replace(/^\d+\.\s*/,'');
  let blank = 0;
  return question.steps?.length>1 ? stem.replace(/_{3,}/g,()=>['①','②'][blank++] ?? '____') : stem;
}
// Switching display preferences must not rebuild the active answer form.
let quietQuiz=state.quietQuiz===true, largeQuiz=state.largeQuiz===true;
function quizTools(q,back){
  return '<div class="quiz-toolbar">'+back+'<div role="group" aria-label="答题工具">'+scratchButton(q)+
    '<button type="button" data-quiz-tool="size" aria-pressed="'+largeQuiz+'"><b aria-hidden="true">Aa</b> 大字</button>'+
    '<button type="button" data-quiz-tool="focus" aria-pressed="'+quietQuiz+'">'+icon('target')+'<span>'+(quietQuiz?'退出专注':'专注')+'</span></button></div></div>';
}
function setQuizTool(button){
  const quiz=button.closest('.quiz-work');
  if (!quiz) return;
  if (button.dataset.quizTool==='size') {
    largeQuiz=!largeQuiz;
    quiz.classList.toggle('large-type',largeQuiz);
    button.setAttribute('aria-pressed',String(largeQuiz));
  } else {
    quietQuiz=!quietQuiz;
    quiz.classList.toggle('quiet-quiz',quietQuiz);
    button.setAttribute('aria-pressed',String(quietQuiz));
    button.querySelector('span').textContent=quietQuiz?'退出专注':'专注';
  }
  state.quietQuiz = quietQuiz;
  state.largeQuiz = largeQuiz;
  save();
}
function quizPage() {
  const s = state.session;
  if (!isActiveSession(s)) return empty('选择一组练习','可以按学科与知识点开始练习。','pencil');
  const reviewBack = reviewCollections.get(s.back.slice(1).split('/')[0]);
  const backLabel = reviewBack?.returnLabel ?? (s.back==='#recall' ? '口袋复习卡' : s.back.startsWith('#midterms') ? '各市期中卷' : s.back.startsWith('#mixed') ? '组卷设置' : s.back.startsWith('#learn/') ? '讲解'
    : s.back.startsWith('#atlas/') ? '知识地图' : s.back.startsWith('#livebook/') ? '互动课本' : s.back.startsWith('#course/') ? '本课练习' : s.back.startsWith('#advanced') ? '综合提升' : s.back.startsWith('#packs') ? '专项题组' : ({'#figures':'互动图实验室','#mistakes':'错题本','#home':'首页','#stats':'学习记录','#favorites':'题目收藏'}[s.back.split('/')[0]] ?? '学科'));
  const back = '<a class="crumb" href="'+esc(s.back)+'">返回'+backLabel+'</a>';
  const paper = worksheetItems(s);
  if (endOfSession(s)) {
    const right = s.answers.filter(a=>a.ok).length;
    const fromMistakes = isMistakePractice(s.key);
    const wrong = missedSessionIds(s).length;
    const retry = s.key.startsWith('mixed/') ? startButton(s.key,'再出一组','secondary')
      : (/^(mistakes(?:\/|$)|session-mistakes$|topic-mistakes\/|review-remaining\/|course\/[^/]+\/remaining$)/.test(s.key) ? '' : startButton(s.key,'再练一遍','secondary','',s.back));
    const paperResult = s.back.split('/')[0].split('?')[0]==='#midterms';
    const nextAction = wrong && !s.key.startsWith('paper-item/')
      ? startButton('session-mistakes',(paperResult?'重做本卷 ':'重练本组 ')+wrong+' 道错题','primary','notebook')+'<a class="btn secondary" href="'+(s.back.split('/')[0]==='#mistakes' ? s.back : '#mistakes')+'">查看错题本</a>'
      : '<a class="btn primary" href="'+esc(s.back)+'">返回'+backLabel+'</a>';
    const view = wrong && (s.resultView==='mistakes' || (paperResult && !s.resultView)) ? 'mistakes' : 'all';
    const filter = wrong ? '<div class="segmented" role="group" aria-label="答题回顾筛选">'+
      [['all','全部 '+s.answers.length],['mistakes','只看错题 '+wrong]].map(([key,label])=>
        '<button type="button" data-result-filter="'+key+'" aria-controls="answerReviewList" aria-pressed="'+(view===key)+'">'+label+'</button>'
      ).join('')+'</div>' : '';
    const overview = s.answers.map((answer, index)=>{
      const question = questionById.get(answer.id);
      const comparison = question.steps ? stepReview(question,answer) : question.blanks ? dictationReview(question,answer) : '<p>你的答案：'+esc(answer.raw)+'</p><p>正确答案：'+esc(question.correct)+'</p>';
      const item = paper.get(question.id);
      const number = paperResult && question.stage?.startsWith('原卷第') ? question.stage : '第 '+(index+1)+' 题';
      const title = item ? item+' · '+worksheetPrompt(question) : number+' · '+question.prompt;
      return '<li data-correct="'+answer.ok+'"><details '+(answer.ok?'':'open')+'><summary><span class="result-status '+(answer.ok?'is-correct':'is-wrong')+'">'+(answer.ok?'答对':'答错')+'</span>'+esc(title)+'</summary>'+readingMaterial(question,hasQuestionVisual(question))+comparison+answerExplanation(question,answer)+'<div class="result-actions">'+favoriteButton(question.id)+lessonLink(question.topic)+'</div></details></li>';
    }).join('');
    return '<section class="quiz">'+pageHead('练习完成',esc(s.label),back)+'<div class="metrics">'+metric('已作答',s.ids.length+' 题','violet','pencil')+metric(fromMistakes?'本轮订正':'答对',right+' 题','green','check')+metric(fromMistakes?'本轮待复练':'正确率',fromMistakes?wrong+' 题':percent(right,s.ids.length),'orange','target')+'</div><div class="actions">'+(paperResult && wrong ? nextAction+retry : retry+nextAction)+'</div>'+
      (s.key.startsWith('lab/atlas/')?mathAtlas.returnLinks():'')+journal.finish(s)+'<section class="result-review" id="answerReview" data-result-view="'+view+'"><div class="section-head result-review-head"><h2 class="group-title">本组答题回顾</h2>'+filter+'</div><ul id="answerReviewList">'+overview+'</ul></section></section>';
  }
  const q = questionById.get(s.ids[s.index]);
  const item = paper.get(q.id);
  const stage = item ?? q.stage;
  const prompt = item ? worksheetPrompt(q) : q.prompt;
  const topic = topicByKey.get(q.topic);
  const level = questionLevel(q);
  const submitted = s.answers[s.index];
  const block = readingBlock(s,q);
  const expanded = block ? s.readingView?.key!==block.key || s.readingView.open : !submitted || hasQuestionVisual(q);
  const value = submitted?.raw ?? s.selected;
  const options = q.steps ? stepInputs(q,s.selected,submitted) : q.blanks ? dictationInputs(q,s.selected,submitted) : q.options
    ? '<div class="options">'+q.options.map((option,i)=>{
      const status = submitted ? option===q.correct?' correct':option===value?' wrong':'' : '';
      return '<button class="option'+status+'" type="button" data-option="'+i+'" aria-pressed="'+(option===value)+'" '+(submitted?'disabled':'')+'><span>'+String.fromCharCode(65+i)+'</span><span>'+esc(option)+'</span></button>';
    }).join('')+'</div>'
    : '<input class="answer-input" id="answerInput" aria-label="填写答案" placeholder="整数、小数或分数（如 1/2）" autocomplete="off" maxlength="32" value="'+esc(value)+'" '+(submitted?'disabled':'')+'>';
  const locateBlank = materialBlankMarker(q)
    ? '<button type="button" class="btn secondary reading-locate" data-locate-blank>定位第 '+q.materialBlank+' 空</button>' : '';
  const comparison = submitted ? q.steps ? stepReview(q,submitted) : q.blanks ? dictationReview(q,submitted)
    : (submitted.ok ? '' : '<p><b>你的答案</b>　'+esc(submitted.raw)+'</p>')+
      '<p><b>正确答案</b>　'+esc(q.correct)+'</p>' : '';
  const feedback = submitted ? '<section class="feedback '+(submitted.ok?'good':'bad')+'" id="feedback" aria-labelledby="feedbackTitle" tabindex="-1">'+
    '<h2 id="feedbackTitle">'+(submitted.ok?'答对了 <span aria-hidden="true">🎉</span>':'答错了，已加入错题本')+'</h2>'+comparison+answerExplanation(q,submitted)+
    mathAtlas.feedback(q,submitted)+livebook.links(q.topic)+lessonLink(q.topic,'crumb feedback-lesson')+'</section>' : '';
  const submitButton = submitted
    ? '<button type="button" class="btn primary" id="nextQuestion">'+(s.index+1===s.ids.length?'查看结果':'下一题')+'</button>'
    : '<button type="submit" class="btn primary" id="submitAnswer" '+(q.steps || q.blanks || value?'':'disabled')+'>提交答案</button>';
  return '<section class="quiz quiz-work'+(quietQuiz?' quiet-quiz':'')+(largeQuiz?' large-type':'')+'">'+quizTools(q,back)+'<div class="quiz-meta"><span>'+esc(s.label)+'</span><span>第 '+(s.index+1)+' / '+s.ids.length+' 题</span></div><div class="track" role="progressbar" aria-label="练习进度" aria-valuenow="'+(s.index+(submitted?1:0))+'" aria-valuemax="'+s.ids.length+'"><div style="width:'+100*(s.index+(submitted?1:0))/s.ids.length+'%"></div></div><form class="question" id="questionForm"><div class="quiz-chips"><span class="chip">'+topic.subject.name+' · '+topic.term+'册 · '+(q.steps?'分步填空':q.blanks?'默写填空':q.options?'单选题':'填空题')+'</span><span class="chip level-'+level+'">'+difficultyName(level)+'</span>'+(stage?'<span class="chip">'+esc(stage)+'</span>':'')+'</div>'+readingMaterial(q,expanded,block)+'<h1>'+esc(prompt)+'</h1>'+(submitted?'':questionFigure(q))+locateBlank+options+feedback+'<div class="actions quiz-actions" role="group" aria-label="答题操作">'+favoriteButton(q.id)+submitButton+'</div></form></section>';
}
function render(moveFocus = false) {
  for (const audio of app.querySelectorAll?.('audio[data-listening-player]') ?? []) saveListeningPosition(audio,true);
  const [path,filterQuery] = location.hash.slice(1).split('?');
  const [page,subjectId,courseKey,recordPageNumber] = path.split('/');
  if (page!=='transfer' && (page!=='quiz' || subjectId) && Object.hasOwn(state,'beforePaperItem')) {
    rememberPractice();
    state.session = state.beforePaperItem;
    delete state.beforePaperItem;
    save();
  }
  if (page==='paper' && midtermPapers.has(subjectId)) {
    history.replaceState(null,'','#midterms');
    start('paper/'+subjectId);
    return;
  }
  if (page==='quiz' && subjectId==='lab') {
    const session=state.practiceArchive[path.slice('quiz/'.length)];
    if (!canResumePractice(session) || !validLabSession(session)) {
      history.replaceState(null,'','#figures');
      return render(moveFocus);
    }
    activatePractice(session);
    history.replaceState(null,'','#quiz');
  }
  if (page==='quiz' && ['mistakes','practice','ordinary'].includes(subjectId)) {
    const session = subjectId==='ordinary' ? savedOrdinaryPractice() : resumablePractice(subjectId);
    if (session && session!==state.session) activatePractice(session);
    history.replaceState(null,'','#quiz');
  }
  const subject = activeSubjectById.get(subjectId);
  const quizNav = ({'#home':'home','#mistakes':'mistakes','#stats':'stats','#favorites':'favorites'})[state.session?.back?.split('/')[0]] ?? 'bank';
  const view = reviewCollections.has(page) ? 'bank' : {atlas:'bank',livebook:'bank',bank:'bank',recall:'bank',mixed:'bank',difficulty:'bank',videos:'bank',figures:'bank',figure:'bank',advanced:'bank',packs:'bank',subject:'bank',course:'bank',learn:'bank',mistakes:'mistakes',favorites:'favorites',stats:'stats',transfer:'stats',record:'stats',quiz:quizNav}[page] ?? 'home';
  for (const link of document.querySelectorAll('[data-nav]')) {
    if (link.dataset.nav===view) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  document.querySelector('#weekNote').innerHTML = recentStudyWeek(new Date());
  document.querySelector('#mistakeBadge').textContent = mistakeIds().length || '';
  if (page==='bank') app.innerHTML = '<div class="bank-header">'+pageHead('学科题库','按学科和册次查看讲解或选择练习。',homeLink)+mixedLink()+'</div>'+mathAtlas.entry()+livebook.entry()+courseEntry()+specialtyEntries()+subjectGrid();
  else if (page==='atlas') app.innerHTML=mathAtlas.page(subjectId);
  else if (page==='livebook') app.innerHTML = livebook.page(subjectId,courseKey);
  else if (page==='videos') app.innerHTML = videoLibraryPage();
  else if (page==='recall') app.innerHTML = recallPage();
  else if (page==='figures') app.innerHTML = figureLibrary(subjectId,filterQuery);
  else if (page==='figure') app.innerHTML = figurePreview(subjectId,filterQuery);
  else if (page==='mixed') app.innerHTML = mixedPage(subject);
  else if (page==='pinyin-writing') {
    const lesson = pinyinByKey.get(subjectId);
    if (subjectId && !lesson) app.innerHTML = empty('没有找到这课的词单','请在语文课程目录中选择课文。','book')+'<a class="btn primary" href="#course/chinese">选择语文课文</a>';
    else app.innerHTML = pageHead('看拼音写词语',lesson ? lesson.label+' · '+lesson.words.length+' 个字词' : '七年级上册 · 按课选择词语，在田字格中书写。',
      lesson ? '<a class="crumb" href="#course/chinese/'+lesson.key+'">返回本课</a>' : '<a class="crumb" href="#course/chinese">语文课程目录</a>')+
      (lesson ? '<pinyin-writing lesson="'+lesson.key+'"></pinyin-writing>' : '<pinyin-writing></pinyin-writing>');
  }
  else if (page==='midterms') app.innerHTML = midtermDirectory(subjectId,courseKey,filterQuery);
  else if (page==='difficulty') app.innerHTML = difficultyPage();
  else if (page==='advanced') app.innerHTML = advancedPage(subject);
  else if (reviewCollections.has(page)) {
    if (state.term!=='上') {
      state.term='上';
      save();
    }
    app.innerHTML = reviewPage(page,subjectId);
  }
  else if (page==='packs') app.innerHTML = packPage(subjectId);
  else if (page==='course') app.innerHTML = coursePage(subject,courseKey);
  else if (page==='subject' && subject) app.innerHTML = subjectPage(subject);
  else if (page==='learn') {
    const item = topicByKey.get(subjectId);
    const topic = visibleTopic(item) ? item : null;
    if (topic && state.term !== topic.term) {
      state.term = topic.term;
      save();
    }
    app.innerHTML = topic ? lessonPage(topic) : empty('找不到这个知识点','可以重新搜索或按学科浏览。','book');
  }
  else if (page==='mistakes') {
    app.innerHTML = mistakePage(subject,courseKey==='corrected');
    const input = app.querySelector('#mistakeSearch');
    if (input && mistakeQueries.has(input.dataset.scope)) {
      input.value = mistakeQueries.get(input.dataset.scope);
      filterMistakeRows(input);
    }
  }
  else if (page==='favorites') app.innerHTML = favoritePage();
  else if (page==='transfer') { app.innerHTML = workspaceCopy.panel(); workspaceCopy.checkMac(); }
  else if (page==='stats') app.innerHTML = statsPage(historyScope(subjectId),Number(courseKey),filterQuery);
  else if (page==='record') app.innerHTML = recordPage(subjectId,courseKey,Number(recordPageNumber),filterQuery);
  else if (page==='quiz') app.innerHTML = quizPage();
  else app.innerHTML = home();
  if (storageFailed) app.insertAdjacentHTML?.('afterbegin','<p class="feedback" role="status">当前浏览器无法保存学习记录。关闭或刷新页面会丢失本次记录。</p>');
  if (moveFocus && !(page==='quiz' && focusQuizFeedback())) {
    window.scrollTo(0,0);
    app.focus({preventScroll:true});
  }
}
app.addEventListener('click',event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (['era','mask','verify','reveal','answer'].some(k=>button.dataset[k]!==undefined) && button.closest('.hm-page,.hm-clock')) return humanities.handle(button);
  if (button.dataset.angle!==undefined || button.dataset.side!==undefined) return mathAtlas.interact(button);
  if (button.dataset.lb) return livebook.update(button,button.dataset.lb);
  if (button.dataset.transfer!==undefined) return workspaceCopy.run(button.dataset.transfer);
  if (button.dataset.recall!==undefined) handleRecall(button);
  else if (button.dataset.quizTool!==undefined) setQuizTool(button);
  else if (button.dataset.labClear !== undefined) {
    figureQuery='';
    if(location.hash==='#figures') render(true);
    else location.hash='figures';
  } else if (button.dataset.practiceMatches !== undefined) {
    const input = app.querySelector('#mistakeSearch');
    if (!input?.value.trim()) return;
    const scope = input.dataset.scope;
    const ids = Array.from(app.querySelectorAll('.mistake-row:not([hidden])'),row=>row.dataset.mistakeId);
    start('mistakes/'+(scope.split('/')[1] || 'all')+'/matched',scope,ids);
  } else if (button.dataset.clearMistakes !== undefined) {
    const input = app.querySelector('#mistakeSearch');
    input.value = '';
    mistakeQueries.delete(input.dataset.scope);
    filterMistakeRows(input);
    input.focus();
  } else if (button.dataset.animation) {
    controlAnswerAnimation(button);
  } else if (button.dataset.term) {
    if (!enabledStudyTerms.includes(button.dataset.term)) return;
    state.term = button.dataset.term;
    save(); render();
    app.querySelector('[data-term="'+state.term+'"]')?.focus({preventScroll:true});
  } else if (button.dataset.shortAnswerJump !== undefined) {
    document.querySelector('#shortAnswerHeading')?.focus();
  } else if (button.dataset.locateBlank !== undefined) {
    const panel = button.closest('form')?.querySelector('.reading-material');
    const blank = panel?.querySelector('[data-material-blank]');
    if (!blank) return;
    panel.open = true;
    blank.focus({preventScroll:true});
    blank.scrollIntoView({block:'center'});
  } else if (button.dataset.start) {
    start(button.dataset.start,button.dataset.back);
  } else if (button.dataset.resultFilter) {
    const view = button.dataset.resultFilter;
    const review = app.querySelector('#answerReview');
    if (!review || !['all','mistakes'].includes(view)) return;
    review.dataset.resultView = view;
    app.querySelectorAll('[data-result-filter]').forEach(control=>control.setAttribute('aria-pressed',String(control===button)));
    state.session.resultView = view;
    save();
  } else if (button.dataset.favorite) {
    const id = button.dataset.favorite;
    const wasSelected = state.favorites.includes(id);
    state.favorites = wasSelected ? state.favorites.filter(key=>key!==id) : [...state.favorites,id];
    queueFavoriteChange(id,!wasSelected);
    save();
    if (location.hash === '#favorites') {
      render();
      (app.querySelector('[data-favorite]') ?? app).focus({preventScroll:true});
    } else {
      button.setAttribute('aria-pressed',String(!wasSelected));
      button.querySelector('span').textContent = wasSelected ? '收藏' : '已收藏';
    }
  } else if (button.dataset.backup === 'export') {
    try {
      exportBackup(document.querySelector('#backupDrafts').checked);
      backupNotice = '已请求下载 JSON 备份，可在浏览器的下载列表中查看。';
    } catch {
      backupNotice = '无法导出备份，请检查浏览器的存储权限后重试。';
    }
    document.querySelector('#studyBackupStatus').textContent = backupNotice;
  } else if (button.dataset.backup === 'import') {
    document.querySelector('#studyBackupInput').click();
  } else if (button.dataset.resumeChoice) {
    accountResume.choose(Number(button.dataset.row),button.dataset.resumeChoice);
  } else if (button.dataset.resumeAction) {
    if (button.dataset.resumeAction==='off') accountResume.off();
    else accountResume.sync(button.dataset.resumeAction==='on',null,true);
  } else if (button.dataset.studySync !== undefined) {
    syncStudyRecords();
  } else if (button.dataset.option !== undefined) {
    const s = state.session;
    const q = questionById.get(s.ids[s.index]);
    s.selected = q.options[Number(button.dataset.option)];
    s.draftTouched = true;
    save();
    app.querySelectorAll('[data-option]').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
    document.querySelector('#submitAnswer').disabled = false;
  } else if (button.id==='nextQuestion') {
    rememberReadingView(state.session);
    state.session.index++;
    state.session.selected='';
    state.session.draftTouched=false;
    save(); render(true);
  }
});
app.addEventListener('toggle',event=>{
  const panel = event.target;
  if (panel.dataset?.readingBlock && app.contains(panel) && rememberReadingView(state.session,panel)) save();
},true);
app.addEventListener('loadedmetadata',event=>{
  const audio = event.target;
  const track = Number(audio.dataset?.listeningPlayer);
  if (!listeningAudioUrls.has(track)) return;
  const position = listeningPosition(listeningKey(track));
  const resume = position>0 && position<audio.duration-1;
  if (resume) audio.currentTime = position;
  const status = document.querySelector('#listeningStatus-'+track);
  if (status) {
    const seconds = Math.floor(position);
    status.textContent = resume ? '已定位到 '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0') : '音频已就绪。';
  }
},true);
for (const eventName of ['timeupdate','pause','seeked','ended']) {
  app.addEventListener(eventName,event=>{
    if (event.target.dataset?.listeningPlayer) saveListeningPosition(event.target,eventName!=='timeupdate');
  },true);
}
app.addEventListener('error',event=>{
  const track = Number(event.target.dataset?.listeningPlayer);
  if (!listeningAudioUrls.has(track)) return;
  const status = document.querySelector('#listeningStatus-'+track);
  if (status) status.textContent = '音频无法播放，请选择可播放的 MP3 或 M4A 文件。';
},true);
app.addEventListener('input',event=>{
  if (event.target.type==='text' && event.target.closest?.('.hm-lines')) {
    event.target.parentElement.querySelector('small').textContent='';
    return;
  }
  if (event.target.type==='range' && event.target.closest('[data-sheet]')) return livebook.update(event.target);
  if(event.target.id==='atlasSearch'){
    const value=event.target.value;
    app.querySelector('.atlas-tabs').hidden=!!value.trim();
    app.querySelector('#atlasList').innerHTML=mathAtlas.list(event.target.dataset.unit,mathAtlas.snapshot(),value);
    return;
  }
  if (event.target.id === 'labSearch') {
    const results=app.querySelector('#labResults');
    figureQuery=event.target.value;
    results.innerHTML=figureResults(results.dataset.subject,results.dataset.mode,figureQuery);
    return;
  }
  if (event.target.id === 'mistakeSearch') {
    const input = event.target;
    if (input.value) mistakeQueries.set(input.dataset.scope,input.value);
    else mistakeQueries.delete(input.dataset.scope);
    filterMistakeRows(input);
    return;
  }
  if (event.target.dataset.shortAnswerDraft) {
    saveShortAnswerDraft(event.target);
    return;
  }
  const index = event.target.dataset.answerField;
  if (index !== undefined) {
    const current = state.session;
    const question = questionById.get(current.ids[current.index]);
    const values = fieldValues(question,current.selected);
    values[Number(index)] = event.target.value;
    current.selected = values;
    current.draftTouched = true;
    save();
    return;
  }
  if (event.target.id==='answerInput') {
    state.session.selected=event.target.value;
    state.session.draftTouched=true;
    document.querySelector('#submitAnswer').disabled=!event.target.value.trim();
    save();
  }
});
app.addEventListener('change',async event=>{
  if (event.target.id==='moveInput') {
    const file=event.target.files?.[0];
    if(file) await workspaceCopy.run('file',file);
    return;
  }
  if (event.target.form?.id==='midtermFilter' && event.target.tagName==='SELECT') {
    event.target.form.requestSubmit();
    return;
  }
  if (event.target.dataset?.listeningTrack) {
    const track = Number(event.target.dataset.listeningTrack);
    const file = event.target.files[0];
    if (!file) return;
    const audio = document.querySelector('#listeningAudio-'+track);
    saveListeningPosition(audio,true);
    const previous = listeningAudioUrls.get(track);
    const url = URL.createObjectURL(file);
    listeningFileKeys.set(track,'suxue-listening-'+track+'-'+JSON.stringify([file.name,file.size,file.lastModified]));
    listeningAudioUrls.set(track,url);
    const status = document.querySelector('#listeningStatus-'+track);
    if (status) status.textContent = '正在读取音频…';
    audio.src = url;
    if (previous?.startsWith('blob:')) URL.revokeObjectURL(previous);
    return;
  }
  if (event.target.id==='topicDifficulty') {
    state.difficulty = cleanLevel(event.target.value);
    save();
    render();
    document.querySelector('#topicDifficulty')?.focus({preventScroll:true});
    return;
  }
  if (event.target.id==='studyBackupInput') {
    const file = event.target.files[0];
    if (!file) return;
    try { backupNotice = mergeBackup(JSON.parse(await file.text())); }
    catch (error) {
      backupNotice = error instanceof SyntaxError ? '无法读取这个 JSON 文件。请选择学习记录备份。' : error.message;
    }
    if (/^#stats(?:\/|$)/.test(location.hash)) {
      render();
      app.querySelector('[data-backup="import"]')?.focus({preventScroll:true});
    }
    return;
  }
  const form = event.target.closest('#mixedForm');
  if (!form || !['subject','term','difficulty'].includes(event.target.name)) return;
  const {subject,term,count,difficulty} = form.elements;
  const {total,options,description} = mixedOptions(subject.value,term.value,Number(count.value),cleanLevel(difficulty.value));
  count.innerHTML = options;
  count.disabled = !total;
  form.querySelector('button[type=submit]').disabled = !total;
  document.querySelector('#mixDescription').textContent = description;
});
app.addEventListener('submit',event=>{
  if (event.target.id==='midtermFilter') {
    event.preventDefault();
    const {city,subject,keyword} = event.target.elements;
    const scope = city.value==='all' && subject.value==='all' ? '' : '/'+city.value+'/'+subject.value;
    const params = new URLSearchParams();
    if (keyword.value.trim()) params.set('q',keyword.value.trim());
    const query = params.toString();
    location.hash = 'midterms'+scope+(query?'?'+query:'');
    return;
  }
  if (event.target.id==='mixedForm') {
    event.preventDefault();
    const {subject,term,count,difficulty} = event.target.elements;
    if (!count.value || !enabledStudyTerms.includes(term.value)) return;
    state.term = term.value;
    state.difficulty = cleanLevel(difficulty.value);
    start('mixed/'+subject.value+'/'+term.value+'/'+count.value+(state.difficulty==='all'?'':'/'+state.difficulty));
    return;
  }
  if (event.target.id!=='questionForm') return;
  event.preventDefault();
  const s=state.session;
  if (!s.answers[s.index]) answer(s,questionById.get(s.ids[s.index]));
});
function searchScore(entry, terms) {
  let score = 0;
  for (const term of terms) {
    const numbered = /^(day|unit)\d+$/.test(term);
    const matches = text=>numbered ? text.split(/[^a-z0-9]+/).includes(term) : text.includes(term);
    if (matches(entry.title)) score += 8;
    else if (matches(entry.scope)) score += 4;
    else if (matches(entry.detail)) score += 1;
    else return 0;
  }
  return score + (entry.title===terms.join(' ') ? 8 : 0);
}
function searchRequest(value, selectedSubject) {
  let query = normalizeSearch(value);
  let term;
  const readTerm = () => {
    const match = /^(?:(?:七年级|初一)\s*([上下])(?:册|学期)?|七\s*([上下])(?:册)?|([上下])(?:册|学期))/.exec(query);
    if (!match) return;
    term = match[1] ?? match[2] ?? match[3];
    query = query.slice(match[0].length).trimStart();
  };
  readTerm();
  const named = searchSubjectNames.find(([name])=>query.startsWith(name));
  let subject = selectedSubject;
  if (named) {
    const [name,id] = named;
    const remainder = query.slice(name.length);
    const isTitle = !term && !remainder.startsWith(' ') &&
      topicSearchIndex.some(entry=>entry.title===query);
    if (!isTitle) {
      if (selectedSubject && selectedSubject!==id) return {error:'搜索词中的学科与筛选不同，请调整学科筛选。'};
      subject = id;
      query = remainder.trimStart();
      if (!term) readTerm();
    }
  }
  if (term && !enabledStudyTerms.includes(term)) return {error:'当前只开放七年级上册，请搜索七上内容。'};
  if (!subject || subject==='english') {
    query = query.replace(/第\s*([一二三四五六七八1-8])\s*单元/g,(_,number)=>
      ' unit'+(Number(number) || ('一二三四五六七八'.indexOf(number)+1))+' ');
  }
  return {subject,term,query:query.trim()};
}
const phraseScopeWords = new Set(['英语','七上','七上英语','英语上册','重点词组','英语重点词组','词组','短语','短语默写','词组默写']);
function findPhrases(query) {
  const handoutOnly = query.includes('学案');
  const words = query.replace(/学案(?:词组)?/g,' ').replace(/第\s*(\d+)\s*单元/g,'unit$1').trim().split(/\s+/);
  const unitToken = words.find(word=>/^unit\d+$/.test(word));
  const unitNumber = unitToken ? Number(unitToken.slice(4)) : null;
  const body = words.filter(word=>word!==unitToken && !phraseScopeWords.has(word)).join(' ');
  const needle = phraseSearchKey(body);
  if (!needle || /^[a-z]$/.test(needle)) return [];
  const itemNumber = unitToken && /^第?\s*(\d+)\s*(?:条|题)?$/.exec(needle);
  const terms = needle.split(' ');
  const contains = (value,term) => /\p{Script=Han}/u.test(term) ? value.includes(term) : (' '+value+' ').includes(' '+term+' ');
  return phraseSearchIndex.flatMap(entry=>{
    if (handoutOnly && entry.unit!==unitFourPhraseHandout) return [];
    if (unitNumber!==null && entry.unit.unit!==unitNumber) return [];
    if (itemNumber) return entry.number===Number(itemNumber[1]) ? [{entry,score:3}] : [];
    if (entry.values.includes(needle)) return [{entry,score:3}];
    if (entry.values.some(value=>contains(value,needle))) return [{entry,score:2}];
    if (terms.length>1 && terms.every(term=>entry.values.some(value=>contains(value,term)))) return [{entry,score:1}];
    return [];
  }).sort((left,right)=>right.score-left.score);
}
const searchPageSizes = {courses:5,topics:14,questions:8,phrases:8};
let searchLimits = {...searchPageSizes};
function searchGroup(key,title,label,markup,total,shown) {
  if (!total) return '';
  const more = shown < total ? '<button class="btn secondary search-more" type="button" data-search-more="'+key+'">显示更多'+label+'（剩余 '+(total-shown)+' 条）</button>' : '';
  return '<section class="search-group" data-search-group="'+key+'" aria-labelledby="search-'+key+'-title"><h3 class="search-heading" id="search-'+key+'-title">'+title+' <span>（'+total+'）</span></h3>'+markup+more+'</section>';
}
function search(moreGroup) {
  const expanded = typeof moreGroup==='string' && Object.hasOwn(searchPageSizes,moreGroup) ? moreGroup : '';
  const previousLimit = expanded ? searchLimits[expanded] : 0;
  const previousScroll = results.scrollTop;
  if (expanded) searchLimits[expanded] += searchPageSizes[expanded];
  else searchLimits = {...searchPageSizes};
  const {query,subject,term,error} = searchRequest(searchInput.value,searchSubject.value);
  if (error) {
    results.innerHTML = '';
    searchStatus.textContent = error;
    return;
  }
  const terms = query ? [...new Set(query.split(/\s+/))] : [];
  const inScope = (id,volume) => (!subject || id===subject) && (!term || volume===term);
  const allCourseMatches = terms.length || subject ? courseSearchIndex
    .filter(({course})=>inScope(course.subjectId,course.term))
    .map(entry=>({...entry,score:terms.length ? searchScore(entry,terms) : 1}))
    .filter(entry=>entry.score>0)
    .sort((a,b)=>b.score-a.score) : [];
  const courseMatches = allCourseMatches.slice(0,searchLimits.courses);
  const listedCourses = new Set(allCourseMatches.map(({course})=>course.key));
  const allTopicsFound = terms.length || subject ? topicSearchIndex
    .filter(({topic})=>inScope(topic.subject.id,topic.term) && !listedCourses.has(topic.key))
    .map(entry=>({topic:entry.topic, score:terms.length ? searchScore(entry,terms) : 1}))
    .filter(result=>result.score>0).sort((a,b)=>b.score-a.score).map(result=>result.topic) : [];
  const found = allTopicsFound.slice(0,searchLimits.topics);
  const topics = found.map(t=>{
    const hasLesson = !!studyHref(t.key);
    const result = '<button class="search-result option" type="button" data-key="'+t.key+'" data-search-action="'+(hasLesson?'learn':'practice')+'"><div><strong>'+esc(t.title)+'</strong><small>'+esc(t.subject.name)+' · '+t.term+'册'+(hasLesson?' · 看讲解':'')+'</small></div></button>';
    const practice = hasLesson ? '<button class="btn secondary" type="button" data-key="'+t.key+'" data-search-action="practice" aria-label="练习'+esc(t.title)+'">做练习</button>' : '';
    return '<div class="search-entry">'+result+practice+'</div>';
  }).join('');
  const allPhraseMatches = terms.length && inScope('english','上') ? findPhrases(query) : [];
  const matches = allPhraseMatches.slice(0,searchLimits.phrases);
  const phrases = matches.map(({entry:{question,unit}})=>{
    const source = unit===unitFourPhraseHandout ? '学案原编号' : '重点词组表';
    const action = '<button class="search-result option" type="button" data-phrase-id="'+question.id+'"><strong>'+esc(question.prompt)+'</strong>'+
      '<small>'+esc(question.correct)+'</small><small>Unit '+unit.unit+' · '+source+' · 默写这条</small></button>';
    const lesson = '<button class="btn secondary" type="button" data-key="'+unit.key+'" data-search-action="learn" aria-label="查看 '+esc(unit.title)+'">看本单元</button>';
    return '<div class="search-entry">'+action+lesson+'</div>';
  }).join('');
  const courses = courseMatches.map(({course,name})=>{
    const lesson = studyHref(course.key)
      ? '<button class="btn secondary" type="button" data-key="'+esc(course.key)+'" data-search-action="learn" aria-label="讲解：'+esc(course.title)+'">看讲解</button>'
      : '';
    return '<div class="search-entry"><button class="search-result option" type="button" data-search-course="'+esc(course.key)+'"><strong>'+
      esc(course.title)+'</strong><small>'+esc(name)+' · '+course.term+'册 · '+course.ids.length+' 题</small></button>'+lesson+'</div>';
  }).join('');
  const phraseIds = new Set(allPhraseMatches.map(({entry})=>entry.question.id));
  const allQuestionMatches = terms.length && query.length>1 ? questionSearchIndex.flatMap(entry=>{
    if (!inScope(entry.topic.subject.id,entry.topic.term) || phraseIds.has(entry.question.id)) return [];
    if (!terms.some(term=>term.length>1 && (entry.title.includes(term) || entry.detail.includes(term)))) return [];
    const score = searchScore(entry,terms);
    return score ? [{entry,score}] : [];
  }).sort((a,b)=>b.score-a.score || a.entry.title.length-b.entry.title.length) : [];
  const questionMatches = allQuestionMatches.slice(0,searchLimits.questions);
  const questions = questionMatches.map(({entry:{question,topic}})=>
    '<div class="search-entry"><button class="search-result option" type="button" data-search-question="'+esc(question.id)+'"><strong>'+
    esc(question.prompt)+'</strong><small>'+esc(topic.subject.name+' · '+topic.term+'册 · '+topic.title)+(explanationClips.has(question.id)?' · '+videoKind(question.id):'')+' · 练习这题</small></button></div>').join('');
  const courseGroup = searchGroup('courses','按课练习','课程',courses,allCourseMatches.length,courseMatches.length);
  const topicGroup = searchGroup('topics','知识点','知识点',topics,allTopicsFound.length,found.length);
  const phraseGroup = searchGroup('phrases','重点词组','词组',phrases,allPhraseMatches.length,matches.length);
  const questionGroup = searchGroup('questions','题目','题目',questions,allQuestionMatches.length,questionMatches.length);
  results.innerHTML = matches[0]?.score===3 ? phraseGroup+courseGroup+topicGroup+questionGroup :
    courseGroup+topicGroup+questionGroup+phraseGroup;
  const shown = found.length+matches.length+courseMatches.length+questionMatches.length;
  const total = allTopicsFound.length+allPhraseMatches.length+allCourseMatches.length+allQuestionMatches.length;
  searchStatus.textContent = shown ? '已显示 '+shown+' / '+total+' 条匹配结果' : query || subject ? '没有匹配结果，试试较短的关键词或其他学科。' :
    '试试「七上地理气温年较差」「生物 蒸腾」或「英语第三单元第44条」。';
  results.scrollTop = expanded ? previousScroll : 0;
  if (expanded) {
    const next = results.querySelector('[data-search-group="'+expanded+'"]')?.querySelectorAll('.search-result')[previousLimit];
    next?.focus({preventScroll:true});
    next?.scrollIntoView({block:'nearest'});
  }
}
function openSearch() {
  if (dialog.open) return;
  searchInput.value='';
  searchSubject.value='';
  search();
  dialog.showModal();
  searchInput.focus();
}
document.querySelector('#searchButton').addEventListener('click',openSearch);
document.querySelector('#closeSearch').addEventListener('click',()=>dialog.close());
searchInput.addEventListener('input',search);
searchSubject.addEventListener('change',search);
searchInput.addEventListener('keydown',event=>{
  if (event.isComposing) return;
  if (event.key==='Enter') {
    event.preventDefault();
    results.querySelector('.search-result')?.click();
  } else if (event.key==='ArrowDown') {
    event.preventDefault();
    results.querySelector('.search-result')?.focus();
  }
});
dialog.addEventListener('click',event=>{
  const more = event.target.closest('[data-search-more]');
  if (more) {
    search(more.dataset.searchMore);
    return;
  }
  if (event.target===dialog) {
    const rect=dialog.getBoundingClientRect();
    if (event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) dialog.close();
  }
  const button = event.target.closest('[data-key], [data-phrase-id], [data-search-course], [data-search-question]');
  if (!button) return;
  dialog.close();
  if (button.dataset.phraseId) {
    start('phrase/'+button.dataset.phraseId);
    return;
  }
  if (button.dataset.searchCourse) {
    location.hash = courseByKey.get(button.dataset.searchCourse).href;
    return;
  }
  if (button.dataset.searchQuestion) {
    start('search-question/'+button.dataset.searchQuestion);
    return;
  }
  const key = button.dataset.key;
  if (button.dataset.searchAction === 'learn') location.hash = studyHref(key);
  else if (visibleTopic(topicByKey.get(key))) {
    state.term = topicByKey.get(key).term;
    start('topic/'+key,studyHref(key));
  }
});
window.addEventListener('keydown',event=>{
  if (event.defaultPrevented || document.querySelector('dialog[open]')?.open || event.composedPath?.().some(el=>el.localName==='study-pad')) return;
  if (event.key==='Escape' && quietQuiz) {
    const button=app.querySelector('[data-quiz-tool="focus"]');
    if (button) { setQuizTool(button); button.focus({preventScroll:true}); }
  }
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase()==='k') {
    event.preventDefault(); openSearch();
  }
});
window.addEventListener('hashchange',event=>{
  const old=event?.oldURL?.split('#')[1]??'';
  if (!/^#stats(?:\/|$)/.test(location.hash)) return render(true);
  const before=journal.filters(old.split('?')[1]);
  const after=journal.filters(location.hash.split('?')[1]);
  const samePeriod=before.day===after.day && before.week===after.week;
  const fromRecord=old.startsWith('record/') || (old==='quiz' && state.session?.key.startsWith('record-one/'));
  if (!fromRecord && !(samePeriod && /^stats(?:\/|$)/.test(old))) return render(true);
  render();
  const section=app.querySelector('#journalList');
  section?.focus({preventScroll:true});
  section?.scrollIntoView({block:'start'});
});
window.addEventListener('pagehide',()=>{
  for (const audio of app.querySelectorAll('audio[data-listening-player]')) saveListeningPosition(audio,true);
});
const englishRecallPatterns = [
  [/\benjoy (?:\w+ing|paper-cutting)\b/i,'enjoy 后接动作时用 -ing 形式，把动词和后面的活动一起记。'],
  [/\bsee sb\. doing sth\./i,'see + 人 + doing 表示看见某人正在做某事。doing 对应题干中的“正在”。'],
  [/\blearn how to\b/i,'用 learn how to + 动词原形表达“学习怎样做某事”。'],
  [/\btake turns to\b/i,'用 take turns to + 动词原形表达“轮流做某事”。'],
  [/\bthe key to \w+ing\b/i,'the key to 中的 to 是介词，后接动作时用 -ing 形式。'],
  [/\b(?:in spring|in summer|in autumn|in winter)\b/i,'季节前通常用 in。写多个季节时，按题干顺序逐空核对。'],
  [/\bhow many\b/i,'how many 用来问可数事物的数量，后面的名词用复数形式。'],
  [/\b(?:have breakfast|have lunch|have dinner)\b/i,'表达“吃某一餐”时常用 have + 餐名，如 have breakfast。餐名在这种用法中通常不加冠词。'],
  [/^(?:in|on|at) \b/i,'先确认题干表达的是时间还是地点，再把开头的介词和后面的词组一起检查。'],
  [/^(?:a|an|the) \b/i,'先找中心名词，再核对前面的冠词和修饰词。a 或 an 的选择取决于下一个词的开头读音。']
];
function recallGuidance(question) {
  const answer = question.steps[0].answer;
  if (question.subject==='chinese') {
    if (answer==='huo') return '把字放回词语“暖和”里读，第二个音节读轻声，写 huo 时不标声调。';
    if (answer==='shang') return '按“衣裳”这个词的读法判断，“裳”在这里读轻声，写 shang 时不标声调。';
    if (answer==='zhuó') return '先用“着落”确定多音字“着”的读音。这里表示有归处，读 zhuó。';
    const tones = {'\u0304':'一','\u0301':'二','\u030c':'三','\u0300':'四'};
    const tone = [...answer.normalize('NFD')].map(char=>tones[char]).find(Boolean);
    return '把加注的字放回整个词语里读，再核对声母、韵母和声调。'+(tone ? '这个音节读第'+tone+'声。' : '轻声音节不标声调。');
  }
  if (question.prompt.includes('one 的序数词')) return '题目问顺序，one 要换成不规则的序数词 first。';
  if (question.prompt.includes('的复数')) {
    if (answer==='duties') return 'duty 以辅音字母加 y 结尾，变复数时先把 y 改成 i，再加 -es。';
    if (answer==='videos') return 'video 的复数直接在词尾加 -s，写成 videos。';
  }
  const pattern = englishRecallPatterns.find(([test])=>test.test(question.correct));
  if (pattern) return pattern[1];
  if (question.steps.length>1) return '先把中文提示分成几部分，让每一部分与相应的空对应。填完后按题干顺序核对词组和拼写。';
  if (question.prompt.includes('____')) return '把英文放回空格所在的句子里读一遍，检查前后词语能否搭配，以及词形能否保持句意完整。';
  if (/^[a-z'-]+$/i.test(answer)) return '先根据中文词义和括号里的提示确定要写的词，再逐字母核对拼写和题目要求的词形。';
  return '先弄清中文提示的意思，再把这组英文当作一个搭配来记。核对关键词、词序和词尾。';
}
for (const question of allQuestions) {
  if (!question.explanation?.trim() && !question.solution?.length && question.steps?.length &&
      (question.topic==='chinese-weekend-two-review' || question.steps.every(step=>step.text==='english'))) {
    question.explanation = recallGuidance(question);
  }
}

if (rememberPractice()) save();
workspaceCopy.init();
render();
accountResume.init();
