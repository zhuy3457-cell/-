// Practice snapshots are optional in v1 backups; never rebuild or renumber their question IDs.
const practiceToken = value => typeof value==='string' && /^[A-Za-z0-9上下._~%/-]{1,500}$/.test(value);
const practiceText = value => typeof value==='string' && value.length<=10000;
const practiceFields = value => Array.isArray(value) && value.length<=1000 && value.every(practiceText);
function practiceSnapshot(s) {
  if (!s || !practiceToken(s.key) || typeof s.label!=='string' || s.label.length>500 ||
      typeof s.back!=='string' || !/^#[a-z][a-z0-9-]*(?:\/[A-Za-z0-9上下._~%/-]+)?(?:\?[A-Za-z0-9._~%+&=*-]*)?$/.test(s.back) ||
      s.back.length>2000 || !Array.isArray(s.ids) || !s.ids.length || s.ids.length>10000 ||
      !s.ids.every(id=>typeof id==='string' && id.length>0 && id.length<=500) ||
      !Number.isSafeInteger(s.index) || s.index<0 || s.index>s.ids.length ||
      !Array.isArray(s.answers) || ![s.index,s.index+1].includes(s.answers.length) ||
      !(practiceText(s.selected) || practiceFields(s.selected)) || (s.index===s.ids.length && s.selected!=='') ||
      (s.draftTouched!==undefined && typeof s.draftTouched!=='boolean') ||
      (s.runRef!==undefined && (typeof s.runRef!=='string' || !/^[a-f0-9]{32}$/.test(s.runRef))) ||
      (s.worksheet!==undefined && !practiceToken(s.worksheet)) ||
      (s.dailyDate!==undefined && (typeof s.dailyDate!=='string' || !/^\d{4}-\d{2}-\d{2}$/.test(s.dailyDate))) ||
      (s.dailyTerm!==undefined && !['上','下'].includes(s.dailyTerm)) ||
      (s.readingView!==undefined && (!s.readingView || !s.ids.includes(s.readingView.key) || typeof s.readingView.open!=='boolean'))) return null;
  const answers = [];
  for (let i=0;i<s.answers.length;i++) {
    const a=s.answers[i];
    if (!a || a.id!==s.ids[i] || typeof a.ok!=='boolean' || !practiceText(a.raw) ||
        (a.fields!==undefined && !practiceFields(a.fields))) return null;
    const q=questionById.get(a.id);
    if (q && (q.steps || q.blanks) && (!a.fields || a.fields.length!==(q.steps || q.blanks).length)) return null;
    answers.push({id:a.id,ok:a.ok,raw:a.raw,...(a.fields!==undefined?{fields:[...a.fields]}:{})});
  }
  const q=questionById.get(s.ids[s.index]);
  if (q && Array.isArray(s.selected) && s.selected.length!==(q.steps || q.blanks || []).length) return null;
  return {key:s.key,ids:[...s.ids],label:s.label,back:s.back,index:s.index,answers,
    selected:Array.isArray(s.selected)?[...s.selected]:s.selected,
    ...(s.draftTouched!==undefined?{draftTouched:s.draftTouched}:{}),
    ...(s.runRef!==undefined?{runRef:s.runRef}:{}),
    ...(s.worksheet!==undefined?{worksheet:s.worksheet}:{}),
    ...(s.dailyDate!==undefined?{dailyDate:s.dailyDate}:{}),
    ...(s.dailyTerm!==undefined?{dailyTerm:s.dailyTerm}:{}),
    ...(['all','mistakes'].includes(s.resultView)?{resultView:s.resultView}:{}),
    ...(s.readingView!==undefined?{readingView:{key:s.readingView.key,open:s.readingView.open}}:{})};
}

const practiceRef = value => typeof value==='string' && /^[a-f0-9]{32}$/.test(value);
function practiceSlot(session) {
  if (/^(?:paper(?:-item)?|lab)\//.test(session.key)) return session.key;
  return practiceKind(session);
}

function rememberPractice() {
  let upgraded = false;
  for (const session of [state.pausedPractice,state.beforePaperItem,state.session]) {
    if (!isActiveSession(session)) continue;
    if (!session.runRef) {
      session.runRef = newStudyRef();
      upgraded = true;
    }
    state.practiceArchive[practiceSlot(session)] = session;
    if (endOfSession(session)) state.finishedPracticeRefs[session.runRef] = true;
  }
  return upgraded;
}

function savedPaperPractice(key) {
  const session = state.practiceArchive[key];
  return canResumePractice(session) ? session : undefined;
}

function exportPracticeProgress() {
  if (rememberPractice()) save();
  const active = [state.beforePaperItem || state.session,state.pausedPractice,state.session].filter(Boolean);
  return [...new Map([...active,...Object.values(state.practiceArchive)]
    .map(session=>[practiceSlot(session),session])).values()]
    .filter(canResumePractice).map(practiceSnapshot).filter(Boolean);
}

// The legacy lists group exercises by type, so list order cannot identify the last open one.
function exportPracticeCursor(progress) {
  const refs = new Set(progress.map(s=>s.runRef));
  const ref = session => session && refs.has(session.runRef) ? session.runRef : null;
  const cursor = {active:ref(state.session),paused:ref(state.pausedPractice)};
  if (Object.hasOwn(state,'beforePaperItem')) cursor.beforePaperItem = ref(state.beforePaperItem);
  return cursor;
}

function validPracticeCursor(cursor) {
  return cursor && typeof cursor==='object' && !Array.isArray(cursor) &&
    [cursor.active,cursor.paused,cursor.beforePaperItem ?? null].every(ref=>ref===null || practiceRef(ref));
}

function restorePracticeCursor(cursor,progress) {
  // Ignore missing, skipped or finished rounds. Never use a pointer to select an unrelated local draft.
  function resolve(ref) {
    if (!ref) return null;
    const matches = progress.filter(s=>s.runRef===ref);
    if (matches.length!==1) return null;
    const saved = state.practiceArchive[practiceSlot(matches[0])];
    return saved?.runRef===ref && canResumePractice(saved) ? saved : null;
  }
  const active = resolve(cursor.active);
  if (!active) return;
  state.session = active;
  const paused = resolve(cursor.paused);
  if (paused && paused!==active && !paused.key.startsWith('paper-item/')) state.pausedPractice = paused;
  if (active.key.startsWith('paper-item/') && Object.hasOwn(cursor,'beforePaperItem')) {
    const previous = resolve(cursor.beforePaperItem);
    state.beforePaperItem = previous && !previous.key.startsWith('paper-item/') ? previous : null;
  }
}

function parsePracticeProgress({practiceProgress=[],labProgress=[]}) {
  const snapshots = Array.isArray(practiceProgress) && Array.isArray(labProgress)
    ? [...practiceProgress,...labProgress].map(practiceSnapshot) : null;
  if (!snapshots || snapshots.some((s,i)=>!s || s.key.startsWith('lab/')!==(i>=practiceProgress.length)) ||
      new Set(snapshots.map(practiceSlot)).size!==snapshots.length) {
    throw new Error('备份里的练习进度有误。请选择一份完整的备份文件。');
  }
  return snapshots;
}

function availablePractice(session) {
  if (!isActiveSession(session) || (session.dailyTerm && !enabledStudyTerms.includes(session.dailyTerm))) return false;
  const [kind,key,id] = session.key.split('/');
  if (kind==='lab') return validLabSession(session);
  if (kind!=='paper' && kind!=='paper-item') return true;
  const paper = midtermPapers.get(key);
  if (!paper) return false;
  if (kind==='paper-item') return session.ids.length===1 && session.ids[0]===id && paper.ids.includes(id);
  return session.ids.every(questionId=>paper.ids.includes(questionId));
}

function reconcilePractice(local,incoming) {
  if (!local.runRef || local.runRef!==incoming.runRef || local.key!==incoming.key ||
      JSON.stringify(local.ids)!==JSON.stringify(incoming.ids) ||
      !local.answers.every((answer,i)=>JSON.stringify(answer)===JSON.stringify(incoming.answers[i]))) return null;
  const stage = s => s.index*2+Number(s.answers.length>s.index);
  const hasText = s => Array.isArray(s.selected) ? s.selected.some(Boolean) : Boolean(s.selected);
  const unanswered = local.answers.length===local.index;
  if (unanswered && (local.draftTouched || hasText(local))) return null;
  if (stage(incoming)>stage(local)) return incoming;
  if (unanswered && local.draftTouched===false && stage(incoming)===stage(local) &&
      (incoming.draftTouched || hasText(incoming))) {
    return {...local,selected:incoming.selected,draftTouched:true};
  }
  return null;
}

function mergePracticeProgress(incoming,finished) {
  rememberPractice();
  let restored=0, kept=0, skipped=0;
  for (const ref of finished) state.finishedPracticeRefs[ref] = true;
  const pointers = ['session','pausedPractice','beforePaperItem'];
  for (const key of pointers) {
    const previous = state[key];
    if (previous && !endOfSession(previous) && state.finishedPracticeRefs[previous.runRef]) state[key] = null;
  }
  for (let session of incoming) {
    if (!availablePractice(session) || (session.runRef && state.finishedPracticeRefs[session.runRef])) {
      skipped++;
      continue;
    }
    const slot = practiceSlot(session);
    const local = state.practiceArchive[slot];
    if (local) {
      const snapshot = practiceSnapshot(local);
      if (!session.runRef && snapshot) delete snapshot.runRef;
      if (JSON.stringify(snapshot)===JSON.stringify(session)) continue;
      if (canResumePractice(local) || !session.runRef) {
        const merged = reconcilePractice(local,session);
        if (!merged) {
          kept++;
          continue;
        }
        session = merged;
      }
    }
    session.runRef ??= newStudyRef();
    state.practiceArchive[slot] = session;
    for (const key of pointers) {
      if (local?.runRef && state[key]?.runRef===local.runRef) state[key] = session;
    }
    restored++;
  }
  if (!canResumePractice(state.session) && !Object.hasOwn(state,'beforePaperItem')) {
    state.session = Object.values(state.practiceArchive).find(session=>canResumePractice(session) &&
      !session.key.startsWith('paper-item/')) ?? state.session;
  }
  return {restored,kept,skipped};
}
