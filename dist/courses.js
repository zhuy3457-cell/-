// Page numbers refer to the printed opening page of each lesson.
const historyTextbookUnits = [
  {title:'第一单元 · 史前时期：原始社会与中华文明的起源', lessons:[
    ['history-map-1',4],['history-map-2',9],['history-map-3',15]
  ]},
  {title:'第二单元 · 夏商周时期：奴隶制王朝的更替和向封建社会的过渡', lessons:[
    ['history-map-4',22],['history-map-5',28],['history-map-6',33],['history-map-7',39],['history-map-8',44]
  ]},
  {title:'第三单元 · 秦汉时期：统一多民族封建国家的建立和巩固', lessons:[
    ['history-course-9',52],['history-course-10',58],['history-course-11',63],['history-course-12',67],
    ['history-course-13',73],['history-course-14',78],['history-map-15',84]
  ]},
  {title:'第四单元 · 三国两晋南北朝时期：政权分立与民族交融', lessons:[
    ['history-map-16',92],['history-course-17',98],['history-course-18',102],['history-course-19',107],['history-course-20',113]
  ]},
  {title:'活动课', lessons:[['history-course-21',119]]}
];
const historyTextbookReferences = [
  ['学史方法（一）如何从出土文物中获取信息',121],
  ['学史方法（二）如何掌握历史纪年法',122],
  ['学史方法（三）如何阅读历史地图',123],
  ['附录 · 中国古代史大事年表（上）',124]
];

const courseCatalog = (() => {
  const topics = new Map(subjects.flatMap(subject => subject.topics.map(topic => [topic.key, topic])));
  const fullGroup = (key, title = topics.get(key).title) =>
    ({key, title, ids: topics.get(key).questions.map(question => question.id)});
  const sectionGroup = (module, index) => {
    const {key, title, ids} = module.sections[index];
    return {key: module.key + '-' + key, title, ids};
  };
  const writingGroup = (ids) => ({key: 'dictation', title: '课文默写', ids});
  const makeCourse = (key, title, description, groups, studyKeys = [], sources = []) =>
    ({key, title, description, groups, studyKeys, sources, ids: [...new Set(groups.flatMap(group => group.ids))]});
  const topicCourse = (key, practiceTitle = '本课练习') => {
    const topic = topics.get(key);
    return makeCourse(key, topic.title, topic.description, [fullGroup(key, practiceTitle)], [key], topic.sources);
  };

  const grammarByUnit = [
    englishPronounModules.map(module => module.key),
    ['english-grammar-day3', 'english-grammar-day4'],
    ['english-grammar-day5', 'english-grammar-day6'],
    ['english-grammar-day7'],
    ['english-grammar-day8'],
    ['english-grammar-day9'],
    ['english-grammar-day10', 'english-grammar-day11'],
    []
  ];
  const moduleGroups = (module,prefix = '') => module.sections.map((section,index)=>({
    ...sectionGroup(module,index),title:prefix+section.title
  }));
  const [unitOneVocab,unitTwoVocab,sentenceSheet] = englishVocabModules;
  const vocabByUnit = [unitOneVocab,unitTwoVocab];
  const sentenceGroups = [[0,2,3].map(index=>sectionGroup(sentenceSheet,index)),[sectionGroup(sentenceSheet,1)]];
  const english = englishPhraseModules.map(unit => {
    const index = unit.unit - 1;
    const check = englishCourseChecks[index];
    const grammar = grammarByUnit[index];
    const classroom = classroomModulesForUnit(unit.unit);
    const vocab = vocabByUnit[index];
    const supplement = unit.unit===4 ? [unitFourPhraseHandout] : [];
    return makeCourse('unit-' + unit.unit, unit.title, topics.get(check).description,
      [fullGroup(check, '随堂小测'), ...unit.sections.map((section, i) => sectionGroup(unit, i)),
        ...grammar.map(key => fullGroup(key)),
        ...classroom.flatMap(module=>moduleGroups(module,module.title.split(' · ')[1]+' · ')),
        ...supplement.flatMap(module=>moduleGroups(module,'学案 · ')),
        ...(vocab ? [...moduleGroups(vocab),...sentenceGroups[index]] : [])],
      [unit.key, ...grammar, ...[...classroom,...supplement].map(module=>module.key),...(vocab ? [vocab.key,sentenceSheet.key] : [])]);
  });
  const englishWorksheets = [...englishClassroomModules,...englishVocabModules,unitFourPhraseHandout].map(module=>({
    ...makeCourse(module.key,module.title,module.description,moduleGroups(module),[module.key],module.sources),
    shortAnswers:module.shortAnswers
  }));

  const [classics, scenery] = publicStudyCollections.chinese;
  const chinese = [
    makeCourse('guan-cang-hai', '《观沧海》', '辨析海景中的实景与想象，再检查诗句默写。',
      [sectionGroup(scenery, 0), writingGroup(['dict-upper-sea-islands'])], [], scenery.sources.slice(0, 2)),
    makeCourse('yong-xue', '《咏雪》', '辨析两种咏雪比喻，理解人物对话。',
      [sectionGroup(classics, 1)], [], classics.sources),
    makeCourse('chen-tai-qiu', '《陈太丘与友期行》', '结合对话判断守信、知礼和人物态度。',
      [sectionGroup(classics, 0)], [], classics.sources),
    makeCourse('analects', '《论语》十二章', '用原句理解学习方法与自我反省，练习字词与默写。',
      [fullGroup(analectsCourseCheck, '字词与文意'),
        writingGroup(['dict-upper-analects-diligent', 'dict-upper-analects-think', 'dict-upper-analects-will'])], [],
      dictationTopics[0].sources),
    {...makeCourse(analectsWorksheet.key,analectsWorksheet.title,analectsWorksheet.description,moduleGroups(analectsWorksheet)),
      shortAnswers:analectsWorksheet.shortAnswers},
    makeCourse('jie-zi-shu', '《诫子书》', '按默写、字词翻译、论证和对比阅读练习。',
      jiezishuModules.map(module => fullGroup(module.key)), jiezishuModules.map(module => module.key))
  ];
  const poems = {
    上: [
      ['bei-gu-shan', '《次北固山下》', 'dict-upper-beigu-time', 'dict-upper-beigu-letter'],
      ['qiu-si', '《天净沙·秋思》', 'dict-upper-autumn-dusk'],
      ['qiu-ci', '《秋词》（其一）', 'dict-upper-crane-sky'],
      ['ye-yu-ji-bei', '《夜雨寄北》', 'dict-upper-west-window', 'hard-zh-night-rain-present'],
      ['wen-di', '《夜上受降城闻笛》', 'dict-upper-flute-home'],
      ['feng-yu-da-zuo', '《十一月四日风雨大作》（其二）', 'dict-upper-luyou-dream'],
      ['tong-guan', '《潼关》', 'dict-upper-tongguan-cloud']
    ],
    下: [
      ['mu-lan-shi', '《木兰诗》', 'dict-lower-mulan-frontier-night'],
      ['zhu-li-guan', '《竹里馆》', 'dict-lower-bamboo-solitude'],
      ['feng-ru-jing-shi', '《逢入京使》', 'dict-lower-capital-messenger'],
      ['you-zhou-tai', '《登幽州台歌》', 'dict-lower-youzhou-universe'],
      ['wang-yue', '《望岳》', 'dict-lower-wangyue-view'],
      ['fei-lai-feng', '《登飞来峰》', 'dict-lower-feilaifeng-height'],
      ['shan-xi-cun', '《游山西村》', 'dict-lower-shanxi-road'],
      ['ji-hai-za-shi', '《己亥杂诗》（其五）', 'dict-lower-jihai-petals'],
      ['lou-shi-ming', '《陋室铭》', 'dict-lower-loushi-green'],
      ['ai-lian-shuo', '《爱莲说》', 'dict-lower-lotus-clear-water'],
      ['bo-qin-huai', '《泊秦淮》', 'dict-lower-qinhuai-berth'],
      ['yue-ke', '《约客》', 'dict-lower-yueke-wait']
    ]
  };
  const poemCourses = (term) => poems[term].map(([key, title, ...ids]) =>
    makeCourse(key, title, '根据原句或情境提示默写。', [writingGroup(ids)],
      [term === '上' ? 'dictation-upper' : 'dictation-lower']));

  const priorChinese = [...chinese, ...poemCourses('上')];
  const chineseByKey = new Map(priorChinese.map(course=>[course.key,course]));
  const chineseReading = pinyinLessons.map(lesson=>{
    const prior = chineseByKey.get(lesson.key);
    const group = fullGroup(lesson.topic,'拼音写字 · 填写字词');
    return {...makeCourse(lesson.key,lesson.label,prior?.description ?? '先看拼音练写，再对照字形复习本课词语。',
      [...(prior?.groups ?? []),group],prior?.studyKeys,prior?.sources),pinyinKey:lesson.key};
  });
  const otherChinese = priorChinese.filter(course=>!pinyinByKey.has(course.key))
    .map(course=>({...course,pinyinKey:pinyinCourseParents.get(course.key)}));

  const [calculation, models] = publicStudyCollections.math;
  const math = [
    makeCourse('rational-numbers', '有理数', '练习数轴、绝对值与有理数运算。', [
      sectionGroup(calculation, 0),
      fullGroup('rational', '有理数基础与应用'),
      fullGroup('absolute-axis-first'),
      fullGroup('absolute-axis-second'),
      fullGroup('math-absolute-nonnegative'),
      fullGroup('math-absolute-distance-review')
    ], ['rational','math-absolute-nonnegative','math-absolute-distance-review'], [calculation.sources[0]]),
    makeCourse('algebraic-expressions', '代数式', '练习列代数式、求值、单项式、去括号和合并同类项。', [
      sectionGroup(calculation, 1),
      fullGroup('algebra', '用字母表示数与求值'),
      fullGroup('math-monomial-coefficient-degree'),
      fullGroup('math-variable-independent'),
      ...mathAlgebraModules.filter(module => module.key.startsWith('algebra-simplify-'))
        .map(module => fullGroup(module.key, module.range + ' · 化简求值'))
    ], ['algebra','math-monomial-coefficient-degree','math-variable-independent'], [calculation.sources[1]]),
    makeCourse('linear-equations', '一元一次方程', '按数量关系、行程、计费、比赛等情境列方程。', [
      ...models.sections.map((section, i) => sectionGroup(models, i)),
      ...equationApplicationModules.map(module => fullGroup(module.key)),
      fullGroup('math-equation-final-review'),
      fullGroup('math-bar-model-review')
    ], ['equation','web-math-models','math-equation-final-review','math-bar-model-review'], models.sources),
    makeCourse(mathHandout49a.key,mathHandout49a.title,mathHandout49a.description,
      moduleGroups(mathHandout49a),[mathHandout49a.key]),
    topicCourse('geometry'),
    makeCourse(angleTopic.key,angleTopic.title,angleTopic.description,
      mathFigures.slice(0,2).map(group=>({key:group.key,title:group.title,ids:group.ids})),[angleTopic.key])
  ];

  const historySources = [{
    title: '国家中小学智慧教育平台 · 七年级历史课程目录',
    url: 'https://lsx.hxu.edu.cn/__local/6/74/1E/2539C431BB3F39BA9C44F508BBE_FB1F4721_BBD0D.pdf#page=5',
    note: '核对七年级上册第 1–21 课课序和篇名。'
  }, {
    title: '人民教育出版社 · 新修订历史统编教材七年级上册的新变化',
    url: 'https://www.pep.com.cn/bks/zxxjcjx/jcb/202504/t20250417_1999630.shtml',
    note: '参考修订教材的单元主题和活动安排。'
  }];
  const historyFinal = sevenUpperReview.find(module=>module.key==='history-final-questions');
  const historyMidterm = sevenUpperReview.find(module=>module.key==='history-midterm-recall-1-10');
  const history = historyTextbookUnits.flatMap(({title,lessons})=>lessons.map(([key,page])=>{
    const lessonNumber = Number(key.split('-').at(-1));
    const extra = historyFinal.sections.find(section=>section.key==='lesson-'+lessonNumber);
    const course = topicCourse(key);
    const groups = [...course.groups];
    if (extra) groups.push({key:historyFinal.key+'-'+extra.key,title:'期末问答补练',ids:extra.ids});
    const recall = historyMidterm.sections.find(section=>section.key==='lesson-'+lessonNumber);
    if (recall) groups.push({key:historyMidterm.key+'-'+recall.key,title:'期中背诵填空',ids:recall.ids});
    const practice = makeCourse(key,course.title,course.description,groups,course.studyKeys,historySources);
    return {...practice,textbook:{unit:title,page,lessonNumber}};
  })).concat(['history-chronology','history-source-reading'].map(key=>({...topicCourse(key),sources:historySources})));
  const mapWorksheets = sevenUpperReview.find(module=>module.key==='geo-classroom-map-worksheets');
  const geography = geographyTextbookChapters.flatMap(chapter=>chapter.lessons.map(([slug,page,,,,,,practiceIds])=>{
    const key = 'geo-textbook-'+slug;
    const topic = topics.get(key);
    const groups = [fullGroup(key,'随堂小测')];
    if (practiceIds.length) groups.push({key:key+'-practice',title:'课内巩固',ids:practiceIds});
    if (slug==='map-reading') groups.push(sectionGroup(mapWorksheets,0));
    if (slug==='map-choice') groups.push(sectionGroup(mapWorksheets,1),sectionGroup(mapWorksheets,2));
    const course = makeCourse(key,topic.title,topic.description,groups,[key],topic.sources);
    return {...course,textbook:{unit:chapter.title,page}};
  }));
  const ecologyReview = sevenUpperReview.find(module=>module.key==='biology-food-web-review');
  const ecologySectionsByLesson = {
    ecosystems:['worksheet-six-page-one'],
    food:['web','energy'],
    stability:['stability','worksheet-six']
  };
  const biology = biologyTextbookChapters.flatMap(({title,lessons})=>lessons.map(([slug,page,,,,,,reviewKeys])=>{
    const key = 'bio-textbook-'+slug;
    const topic = topics.get(key);
    const ecologyGroups = (ecologySectionsByLesson[slug] ?? []).map(sectionKey=>
      sectionGroup(ecologyReview,ecologyReview.sections.findIndex(section=>section.key===sectionKey)));
    const groups = [fullGroup(key,'随堂小测'),...reviewKeys.map(reviewKey=>fullGroup(reviewKey)),...ecologyGroups];
    return {...makeCourse(key,topic.title,topic.description,groups,[key,...reviewKeys],topic.sources),
      textbook:{unit:title,page}};
  }));
  const namedCourses = {
    chinese: {上: [...chineseReading,...otherChinese], 下: poemCourses('下')},
    math: {上: math},
    english: {上: [...english,...englishWorksheets]},
    civics: {上: civicsReviewModules.map(module=>({
      ...(module.sections
        ? makeCourse(module.key,module.title,module.description,moduleGroups(module),[module.key])
        : topicCourse(module.key)),
      shortAnswers:module.shortAnswers
    }))},
    history: {上: history},
    geography: {上: geography.concat(geoReviewModules.map(module => {
      if (!module.firstPageIds) return topicCourse(module.key);
      const laterPage = {...fullGroup(module.key,module.laterPageTitle),pageNumber:module.firstPageNumber+1};
      const extraPages = module.extraPageGroups ?? [];
      const separateIds = new Set([...module.firstPageIds,...extraPages.flatMap(group=>group.ids)]);
      laterPage.ids = laterPage.ids.filter(id=>!separateIds.has(id));
      return makeCourse(module.key,module.title,module.description,[
        {key:module.key+'-page-'+module.firstPageNumber,title:module.firstPageTitle,ids:module.firstPageIds,pageNumber:module.firstPageNumber},
        laterPage,...extraPages
      ].sort((a,b)=>a.pageNumber-b.pageNumber),[module.key]);
    }))},
    biology: {上: [...biology,...biologyReviewModules.map(module=>topicCourse(module.key))]}
  };
  const groupedTopicKeys = new Set(['dictation-upper', 'dictation-lower', 'rational', 'algebra', 'geometry', angleTopic.key]);
  const reviewLessons = sevenUpperReview.map(module=>({
    subject:module.subject,
    course:makeCourse(module.key,module.title,module.description,moduleGroups(module),[module.key])
  }));
  return new Map(activeSubjects.flatMap(subject => ['上', '下'].map(term => {
    const extraPractice = upperExtraPractice[subject.id];
    const lessons = [...(namedCourses[subject.id]?.[term] ?? []),
      ...(term==='上' && extraPractice ? [topicCourse(extraPractice)] : []),
      ...(term==='上' ? reviewLessons.filter(item=>item.subject===subject.id).map(item=>item.course) : []),
      ...(term==='上' ? (jiangsuUpperCollections[subject.id] ?? []).map(module=>
        makeCourse(module.key,module.title,module.description,moduleGroups(module),[module.key],module.sources)) : [])];
    const textbookKeys = new Set(lessons.filter(course=>course.textbook).map(course=>course.key));
    const topics = subject.topics.filter(topic => topic.term === term && lessonByTopic.has(topic.key) &&
      !groupedTopicKeys.has(topic.key) && !textbookKeys.has(topic.key)).map(topic => topicCourse(topic.key, '知识点练习'));
    return [subject.id + '/' + term, {lessons, topics}];
  })));
})();

const courseByKey = new Map([...courseCatalog].flatMap(([scope, {lessons, topics}]) => {
  const [subjectId, term] = scope.split('/');
  return [...lessons, ...topics].map(course => [
    course.key, {...course, subjectId, term, href: '#course/' + subjectId + '/' + course.key}
  ]);
}));
