const PRODUCT_NAME = '七年级学习助手';
const MCP_VERSIONS = ['2026-07-28','2025-11-25','2025-06-18','2025-03-26'];
const scopeProperties = {
  subject:{type:'string',description:'学科英文编号或中文名称。省略时为数学。'},
  term:{type:'string',enum:['上','下','all'],description:'册次。省略时查询上下册。'},
  scope_id:{type:'string',description:'由 query_courses 返回的课程、知识点或专项题组编号。'}
};
const courseQueryProperty = {type:'string',description:'课程名或带学科、册次的短语，例如「七上一元一次方程」或「英语第三单元」。'};
const drawProperties = {
  ...scopeProperties,
  query:courseQueryProperty,
  group_id:{type:'string',description:'只在指定课程的一个题组取题时使用，由 explain_topic 返回。'},
  difficulty:{type:'string',enum:['all','basic','standard','challenge']},
  count:{type:'integer',minimum:1,maximum:15,description:'题目数量，默认 5。'},
  exclude_question_ids:{type:'array',maxItems:maxExcludedQuestions,items:{type:'string',maxLength:120},
    description:'续抽时传入本轮已经展示的 question_id，以免重复。范围题目用尽时返回空列表。'}
};
const answerSchema = {
  oneOf:[{type:'string',maxLength:500},{type:'number'},
    {type:'array',minItems:1,maxItems:20,items:{type:['string','number']}}]
};
function toolDefinition(name,title,description,properties,required = [],readOnly = true) {
  return {name,title,description,inputSchema:{type:'object',properties,required,additionalProperties:false},
    annotations:{readOnlyHint:readOnly,destructiveHint:false,idempotentHint:true,openWorldHint:false}};
}
const toolsList = [
  toolDefinition('query_courses','查询课程','查询课程、知识点和专项题组。可以识别「七上数学方程」和「英语第三单元」等短语。后续可用返回的 scope_id 查讲解或练习。',{
    subject:scopeProperties.subject,term:scopeProperties.term,
    query:courseQueryProperty,
    limit:{type:'integer',minimum:1,maximum:35}
  }),
  toolDefinition('explain_topic','讲解知识点','返回课程要点、易错提醒、例题与解题思路。可提供准确课程名 query 或查询到的 scope_id。遇到多个匹配范围，请让学生选课。',{
    ...scopeProperties,query:courseQueryProperty
  }),
  toolDefinition('draw_questions','随机出题','按学科、册次、课程和难度抽题。可直接提交准确课程名 query。请保留 question_id 用来批改，续抽时把本轮已展示的题号传入 exclude_question_ids。',drawProperties),
  toolDefinition('grade_homework','批改作业','用户作答后，按 question_id 批改题库题或已保存的作业错题。单选可传选项字母，多空传数组。首次批改外部题时提交原题与已确认的参考答案。已保存的参考答案可用于后续聊天重练。外部主观题可先讲评，再调用 record_homework_review。默认保存结果。同一提交重试时复用 batch_id。',{
    subject:scopeProperties.subject,term:scopeProperties.term,
    batch_id:{type:'string',description:'记录时必填。为本次实际提交生成唯一编号，只用字母、数字、连字符或下划线。重试复用。'},
    record:{type:'boolean',description:'是否保存到当前账号，默认为 true，只检查答案时可传 false。'},
    submissions:{type:'array',minItems:1,maxItems:20,items:{type:'object',additionalProperties:false,required:['answer'],properties:{
      question_id:{type:'string',description:'题库或个人错题的 question_id。使用已保存错题的编号可更新同一题的学习记录。'},
      prompt:{type:'string',maxLength:1500,description:'外部作业原题。没有题库 ID 时必填。'},
      answer:answerSchema,
      reference_answer:{...answerSchema,description:'外部作业的明确参考答案。多空传有序数组。首次批改或旧错题尚无参考答案时必填。'},
      explanation:{type:'string',maxLength:1200,description:'可为外部作业补充已确认的解题过程。'}
    }}}
  },['submissions'],false),
  toolDefinition('record_homework_review','保存已讲评的作业','保存聊天中已讲评的外部作业结果。重做旧错题时使用它的 question_id，让答对结果归入原题。同一提交重试时复用 batch_id。',{
    subject:scopeProperties.subject,term:scopeProperties.term,
    batch_id:{type:'string',description:'本次提交的唯一编号，只用字母、数字、连字符或下划线。'},
    items:{type:'array',minItems:1,maxItems:20,items:{type:'object',additionalProperties:false,required:['correct'],
      properties:{question_id:{type:'string',description:'重做外部作业错题时使用其原题编号。'},
        prompt:{type:'string',maxLength:1500,description:'新增外部作业时必填。'},correct:{type:'boolean'}}}}
  },['batch_id','items'],false),
  toolDefinition('get_mistakes','查询错题','查询当前账号最近一次仍答错的题，包含已同步的网页记录和聊天批改。直接返回题目，方便复练。',{
    ...scopeProperties,limit:{type:'integer',minimum:1,maximum:30}
  }),
  toolDefinition('special_practice','专项练习','按课程或题组练习。用户说重做错题时，用 mode=mistakes。未指定课程时可直接从个人错题本出题，包括外部作业。保留 question_id 用于批改，续抽时将已展示题号传入 exclude_question_ids。',{
    ...drawProperties,mode:{type:'string',enum:['all','unmastered','mistakes'],description:'all 为范围内任选，unmastered 为还未答对，mistakes 为待复练错题。'}
  }),
  toolDefinition('get_progress','查询学习进度','查询当前账号的答题次数、正确率、已掌握题数和待复练错题。统计来自聊天批改和已主动同步的网页记录。',scopeProperties)
];
function batchId(args) {
  const id = textValue(args.batch_id,'本次提交编号',96,true);
  if (!/^[A-Za-z0-9_-]+$/.test(id)) throw new StudyError('提交编号只支持字母、数字、连字符和下划线。');
  return id;
}
function asAnswer(value) {
  if (typeof value==='number' && Number.isFinite(value)) return String(value);
  if (Array.isArray(value) && value.length>0 && value.length<=20) {
    return value.map(item=>{
      if (typeof item==='number' && Number.isFinite(item)) return String(item);
      return textValue(item,'分步答案',500);
    });
  }
  return textValue(value,'答案',500,true);
}
function gradeBankQuestion(question,answer) {
  if (question.steps || question.blanks) {
    const actual = Array.isArray(answer) ? answer : [answer];
    const expected = question.steps?.map(step=>step.answer) ?? question.blanks;
    const checks = expected.map((value,index)=>({
      field:question.steps?.[index].label ?? '第 '+(index+1)+' 空',
      correct:question.steps ? matchesStep(question.steps[index],actual[index] ?? '') : normalizeDictation(actual[index] ?? '')===normalizeDictation(value),
      expected:value
    }));
    return {correct:actual.length===expected.length && checks.every(check=>check.correct),
      reference_answer:expected,fields:checks};
  }
  if (Array.isArray(answer)) throw new StudyError('这道题只需要填写一个答案。');
  const options = question.options;
  const letter = answer.normalize('NFKC').toUpperCase();
  const selected = options && !options.includes(answer) && /^[A-H]$/.test(letter) ? options[letter.charCodeAt(0)-65] : answer;
  return {correct:selected!==undefined && answerMatches(question,selected),reference_answer:question.correct};
}
function sameReference(actual,reference) {
  return matchesNumber(actual,reference) || normalizeStepText(actual)===normalizeStepText(reference);
}
function gradeReference(answer,reference) {
  if (Array.isArray(reference)) {
    const actual = Array.isArray(answer) ? answer : [answer];
    const checks = reference.map((value,index)=>({field:'第 '+(index+1)+' 空',correct:sameReference(actual[index] ?? '',value),expected:value}));
    return {correct:actual.length===reference.length && checks.every(check=>check.correct),fields:checks,reference_answer:reference};
  }
  return {correct:!Array.isArray(answer) && sameReference(answer,reference),reference_answer:reference};
}
async function homeworkKey(subject,term,prompt) {
  const bytes = new TextEncoder().encode(subject+'\n'+term+'\n'+prompt.normalize('NFKC').replace(/\s+/g,''));
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  return 'homework-'+Array.from(hash.subarray(0,20),byte=>byte.toString(16).padStart(2,'0')).join('');
}
async function gradeHomework(env,request,args,origin) {
  const items = args.submissions;
  if (!Array.isArray(items) || !items.length || items.length>20) throw new StudyError('请提交 1 至 20 道作业。');
  if (args.record!==undefined && typeof args.record!=='boolean') throw new StudyError('record 应为布尔值。');
  const record = args.record!==false;
  const owner = record ? requireOwner(request) : null;
  const ref = record ? batchId(args) : null;
  const subject = validSubject(args.subject);
  const term = validTerm(args.term);
  const now = new Date();
  const evaluated = await Promise.all(items.map(async (item,index)=>{
    if (!item || typeof item!=='object') throw new StudyError('每一项作业都应包含答案。');
    const answer = asAnswer(item.answer);
    const questionId = textValue(item.question_id,'题目编号',120);
    const question = questions.get(questionId);
    if (question && !visibleQuestion(question)) throw new StudyError('这道题所属册次暂未开放。');
    const saved = questionId && !question ? await savedHomework(env,owner ?? requireOwner(request),questionId) : null;
    const prompt = question?.prompt ?? saved?.prompt ?? textValue(item.prompt,'外部作业题干',1500,true);
    const itemSubject = question?.subject ?? saved?.subject ?? subject;
    ensureStudySubject(itemSubject);
    const itemTerm = question ? topics.get(question.topic).term : saved?.term ?? term ?? '上';
    const id = question?.id ?? saved?.id ?? await homeworkKey(itemSubject,itemTerm,prompt);
    const reference = question ? undefined : item.reference_answer===undefined ? saved?.reference : asAnswer(item.reference_answer);
    if (!question && reference===undefined) {
      throw new StudyError('这道作业暂时没有参考答案。请提供参考答案，或在讲评后用 record_homework_review 记录结果。');
    }
    const explanation = question?.explanation ?? (item.explanation===undefined ? saved?.explanation ?? '' : textValue(item.explanation,'讲评',1200));
    const grade = question ? gradeBankQuestion(question,answer) : gradeReference(answer,reference);
    return {
      result:{question_id:id,prompt,...grade,explanation,solution:question?.solution,
        ...(question?.answerDiagram ? {answer_diagram:publicDiagram(question.answerDiagram,origin)} : {})},
      row:{ref:'chat:'+ref+':'+index,id,subject:itemSubject,term:itemTerm,ok:grade.correct,
        date:calendarDate.format(now),time:now.getTime(),prompt:question ? null : prompt,
        reference,explanation:question ? null : explanation}
    };
  }));
  const saved = record ? await insertAttempts(env,owner,evaluated.map(item=>item.row)) : 0;
  const results = evaluated.map(item=>item.result);
  return {count:results.length,correct:results.filter(item=>item.correct).length,recorded:record,new_records:saved,results};
}
async function recordReviewedHomework(env,request,args) {
  const owner = requireOwner(request);
  const ref = batchId(args);
  const subject = validSubject(args.subject);
  const term = validTerm(args.term) ?? '上';
  if (!Array.isArray(args.items) || !args.items.length || args.items.length>20) throw new StudyError('请提交 1 至 20 道已讲评的题。');
  const now = new Date();
  const rows = await Promise.all(args.items.map(async (item,index)=>{
    if (!item || typeof item.correct!=='boolean') throw new StudyError('请为每道题提供已确认的正误。');
    const questionId = textValue(item.question_id,'题目编号',120);
    const saved = questionId ? await savedHomework(env,owner,questionId) : null;
    const itemSubject = saved?.subject ?? subject;
    ensureStudySubject(itemSubject);
    const prompt = saved?.prompt ?? textValue(item.prompt,'作业题干',1500,true);
    const id = saved?.id ?? await homeworkKey(subject,term,prompt);
    return {ref:'review:'+ref+':'+index,id,subject:itemSubject,term:saved?.term ?? term,prompt,
      ok:item.correct,date:calendarDate.format(now),time:now.getTime()};
  }));
  return {new_records:await insertAttempts(env,owner,rows),question_ids:rows.map(row=>row.id)};
}
async function specialPractice(env,request,args,origin) {
  const mode = args.mode ?? 'all';
  if (!['all','unmastered','mistakes'].includes(mode)) throw new StudyError('请指定 all、unmastered 或 mistakes。');
  const selection = poolFor(args,mode!=='mistakes');
  const count = validCount(args.count,5,15);
  if (mode!=='all') {
    const owner = requireOwner(request);
    const {latest} = studySummary(await studyAttempts(env,owner,selection.subject,selection.term));
    if (mode==='mistakes' && !selection.scope) {
      const bankIds = new Set(selection.pool.map(question=>question.id));
      const includeHomework = !args.difficulty || args.difficulty==='all';
      selection.pool = [...latest.values()].filter(item=>!item.ok && (bankIds.has(item.id) || (item.prompt && includeHomework)));
      return makePractice(selection,count,mode,origin,mistakeQuestionView);
    }
    selection.pool = selection.pool.filter(question=>{
      const status = latest.get(question.id)?.ok;
      return mode==='mistakes' ? status===false : status!==true;
    });
  }
  return makePractice(selection,count,mode,origin);
}
const handlers = {
  query_courses:(args,env,request,origin)=>queryCourses(args,origin),
  explain_topic:(args,env,request,origin)=>explainTopic(args,origin),
  draw_questions:(args,env,request,origin)=>makePractice(poolFor(args),validCount(args.count,5,15),'random',origin),
  grade_homework:(args,env,request,origin)=>gradeHomework(env,request,args,origin),
  record_homework_review:(args,env,request)=>recordReviewedHomework(env,request,args),
  get_mistakes:(args,env,request,origin)=>mistakesFor(env,requireOwner(request),args,origin),
  special_practice:(args,env,request,origin)=>specialPractice(env,request,args,origin),
  get_progress:(args,env,request)=>progressFor(env,requireOwner(request),args)
};
function json(body,status = 200) {
  return Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
}
function rpcError(id,code,message) {
  return json({jsonrpc:'2.0',id:id ?? null,error:{code,message}});
}
async function boundedJson(request,maxBytes) {
  if (!request.headers.get('Content-Type')?.toLowerCase().includes('application/json')) throw new StudyError('请求需要 JSON 格式。');
  if (Number(request.headers.get('Content-Length'))>maxBytes || !request.body) throw new StudyError('请求过大或为空。');
  const decoder = new TextDecoder();
  const reader = request.body.getReader();
  let length = 0;
  let body = '';
  while (true) {
    const {done,value} = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length>maxBytes) {
      await reader.cancel();
      throw new StudyError('请求过大。');
    }
    body += decoder.decode(value,{stream:true});
  }
  return JSON.parse(body+decoder.decode());
}
function toolResult(value,isError = false) {
  return {content:[{type:'text',text:isError ? value : JSON.stringify(value)}],
    ...(isError ? {isError:true} : {structuredContent:value})};
}
async function mcpResponse(request,env,origin) {
  if (request.method!=='POST') return new Response(null,{status:405,headers:{Allow:'POST'}});
  let message;
  try { message = await boundedJson(request,120000); }
  catch { return rpcError(null,-32700,'无法读取 JSON-RPC 请求。'); }
  if (!message || Array.isArray(message) || message.jsonrpc!=='2.0' || typeof message.method!=='string') {
    return rpcError(message?.id,-32600,'无效的 JSON-RPC 请求。');
  }
  const {id,method,params} = message;
  if (id===undefined) return new Response(null,{status:202});
  const capabilities = {tools:{}};
  const serverInfo = {name:PRODUCT_NAME,title:PRODUCT_NAME,version:'1.2.0'};
  let result;
  if (method==='server/discover') {
    result = {supportedVersions:[MCP_VERSIONS[0]],capabilities,serverInfo};
  } else if (method==='initialize') {
    const clientVersion = params?.protocolVersion;
    result = {protocolVersion:MCP_VERSIONS.includes(clientVersion) ? clientVersion : MCP_VERSIONS[0],capabilities,serverInfo};
  } else if (method==='ping') {
    result = {};
  } else if (method==='tools/list') {
    result = {tools:toolsList};
  } else if (method==='tools/call') {
    if (typeof params?.name!=='string' || !Object.hasOwn(handlers,params.name)) return rpcError(id,-32602,'找不到指定工具。');
    const args = params.arguments ?? {};
    if (typeof args!=='object' || Array.isArray(args)) return rpcError(id,-32602,'工具参数必须是对象。');
    try {
      result = toolResult(await handlers[params.name](args,env,request,origin));
    } catch (error) {
      if (!(error instanceof StudyError)) console.error('Study tool '+params.name+': '+error.name+' '+error.message);
      result = toolResult(error instanceof StudyError ? error.message : '学习助手暂时无法完成此操作，请稍后重试。',true);
    }
  } else {
    return rpcError(id,-32601,'未实现的 JSON-RPC 方法。');
  }
  return json({jsonrpc:'2.0',id,result});
}
async function syncResponse(request,env,url) {
  if (request.method==='HEAD') {
    try {
      await studyDb(env).prepare('SELECT homework_reference FROM study_attempts LIMIT 0').all();
      await studyDb(env).prepare('SELECT question_id FROM study_favorite_events LIMIT 0').all();
      return new Response(null,{status:204,headers:{'Cache-Control':'no-store'}});
    } catch (error) {
      console.error('Study storage readiness: '+error.name+' '+error.message);
      return new Response(null,{status:503,headers:{'Cache-Control':'no-store'}});
    }
  }
  if (!request.headers.get('oai-authenticated-user-id')) return json({error:'请先登录 ChatGPT 账号。'},401);
  const owner = requireOwner(request);
  try {
    if (request.method==='POST') {
      if (request.headers.get('Origin')!==url.origin) return json({error:'请在练习室内同步记录。'},403);
      const data = await boundedJson(request,120000);
      const rows = backupRows(data?.attempts);
      return json({added:await insertAttempts(env,owner,rows),ignored:data.attempts.length-rows.length});
    }
    if (request.method==='GET') {
      const after = Number(url.searchParams.get('after') ?? 0);
      if (!Number.isSafeInteger(after) || after<0) throw new StudyError('同步页码无效。');
      const limit = 300;
      const rows = await attemptsPage(env,owner,{after,limit,bankOnly:true});
      return json({attempts:rows.map(({id,ref,date,time,ok})=>({id,ref,date,time,ok})),
        next:rows.length===limit ? rows.at(-1).cursor : null});
    }
    return new Response(null,{status:405,headers:{Allow:'GET, HEAD, POST'}});
  } catch (error) {
    if (error instanceof StudyError || error instanceof SyntaxError) return json({error:error instanceof SyntaxError ? '同步数据格式有误。' : error.message},400);
    console.error('Study sync: '+error.name+' '+error.message);
    return json({error:'暂时无法同步，请稍后再试。'},500);
  }
}
async function favoritesSyncResponse(request,env,url) {
  if (!request.headers.get('oai-authenticated-user-id')) return json({error:'请先登录 ChatGPT 账号。'},401);
  const owner = requireOwner(request);
  try {
    if (request.method==='GET') return json({favorites:await favoriteSnapshot(env,owner)});
    if (request.method==='POST') {
      if (request.headers.get('Origin')!==url.origin) return json({error:'请在练习室内同步记录。'},403);
      await syncFavoriteEvents(env,owner,await boundedJson(request,120000));
      return json({saved:true});
    }
    return new Response(null,{status:405,headers:{Allow:'GET, POST'}});
  } catch (error) {
    if (error instanceof StudyError || error instanceof SyntaxError) {
      return json({error:error instanceof SyntaxError ? '同步数据格式有误。' : error.message},400);
    }
    console.error('Favorite sync: '+error.name+' '+error.message);
    return json({error:'暂时无法同步收藏，请稍后再试。'},500);
  }
}
async function homeworkResponse(request,env,url,owner) {
  if (!['GET','POST'].includes(request.method)) {
    return new Response(null,{status:405,headers:{Allow:'GET, POST','Cache-Control':'no-store'}});
  }
  // Browsers can omit Origin on same-origin GET. The account tag is mandatory
  // on both methods, and writes also require the exact origin.
  if ((request.method==='POST' || request.headers.has('Origin')) && request.headers.get('Origin')!==url.origin) {
    return json({error:'请从练习室页面迁移作业。'},403);
  }
  try {
    if (request.method==='POST') {
      if (url.search) throw new StudyError('请勿指定目标账号。');
      return await restoreHomework(env,owner,await boundedJson(request,1400000));
    }
    const after=url.searchParams.get('after') ?? '0';
    if ([...url.searchParams.keys()].some(key=>key!=='after') || url.searchParams.getAll('after').length>1 ||
        !/^(?:0|[1-9]\d*)$/.test(after) || !Number.isSafeInteger(Number(after))) throw new StudyError('作业备份页码无效。');
    return json(await homeworkPage(env,owner,Number(after)));
  } catch (error) {
    if (error instanceof StudyError || error instanceof SyntaxError) {
      return json({error:error instanceof SyntaxError ? '作业备份格式有误。' : error.message},400);
    }
    console.error('Homework transfer failed: '+error.name);
    return json({error:'暂时无法迁移作业，请保留原备份后重试。'},503);
  }
}
function staticResponse(request,path) {
  if (!['GET','HEAD'].includes(request.method)) return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
  const assetPath = path==='/' ? '/index.html' : path;
  const asset = Object.hasOwn(STATIC_ASSETS,assetPath) ? STATIC_ASSETS[assetPath] : null;
  if (!asset) return new Response('页面不存在。',{status:404,headers:{'Content-Type':'text/plain; charset=utf-8'}});
  const headers = {
    'Content-Type':asset.type,'ETag':asset.etag,'Cache-Control':'public, max-age=0, must-revalidate',
    'X-Content-Type-Options':'nosniff'
  };
  if (request.headers.get('If-None-Match')===asset.etag) return new Response(null,{status:304,headers});
  const data = request.method==='HEAD' ? null : Uint8Array.from(atob(asset.body),char=>char.charCodeAt(0));
  return new Response(data,{headers});
}

export default {
  fetch(request,env) {
    const url = new URL(request.url);
    if (url.pathname==='/api/backup-pull' || url.pathname==='/api/backup-status') return backupEndpoint(request,env,url);
    if (url.pathname==='/mcp') return mcpResponse(request,env,url.origin);
    if (url.pathname==='/api/offline-edition') return offlineEditionResponse(request.method,STATIC_ASSETS);
    if (url.pathname==='/api/account-resume') return accountResumeResponse(request,env,url);
    if (url.pathname==='/api/study-homework' ||
        (request.headers.has('X-Suxue-Account') && ['/api/study-sync','/api/study-favorites'].includes(url.pathname))) {
      return (async ()=>{
        const owner=request.headers.get('oai-authenticated-user-id');
        if (!owner) return json({error:'请先登录 ChatGPT 账号。'},401);
        if (await resumeAccountTag(owner)!==request.headers.get('X-Suxue-Account')) return json({error:'登录账号已更换。'},403);
        if (url.pathname==='/api/study-homework') return homeworkResponse(request,env,url,owner);
        return url.pathname==='/api/study-sync' ? syncResponse(request,env,url) : favoritesSyncResponse(request,env,url);
      })();
    }
    if (url.pathname==='/api/study-sync') return syncResponse(request,env,url);
    if (url.pathname==='/api/study-favorites') return favoritesSyncResponse(request,env,url);
    return staticResponse(request,url.pathname);
  }
};
