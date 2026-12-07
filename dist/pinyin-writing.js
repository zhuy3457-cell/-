const pinyinWritingStorage = 'suxue-pinyin-writing-v1';
const pinyinBackupRecord = value => value!==null && typeof value==='object' && !Array.isArray(value);
const pinyinBackupWord = word => /^\p{Script=Han}{1,64}$/u.test(word);
const pinyinBackupGroup = group => group==='review' || pinyinByKey.has(group) || [0,1,2].includes(group);

function validPinyinWritingSnapshot(book) {
  const wordEntry = ([word,cells]) => pinyinBackupWord(word) &&
    Array.isArray(cells) && cells.length===[...word].length &&
    cells.every(cell=>Array.isArray(cell) && cell.every(stroke=>Array.isArray(stroke) &&
      stroke.every(point=>Array.isArray(point) && point.length===2 && point.every(Number.isFinite))));
  return pinyinBackupRecord(book) && Object.entries(book).every(([key,value])=>{
    if (key==='group') return pinyinBackupGroup(value);
    if (key==='recentLesson') return pinyinByKey.has(value);
    if (key==='review') return pinyinBackupRecord(value) && Object.entries(value).every(wordEntry);
    if (key==='mastered') return pinyinBackupRecord(value) &&
      Object.entries(value).every(([word,marker])=>pinyinBackupWord(word) && marker===true && !Object.hasOwn(book.review ?? {},word));
    if (key==='legacyReview') return typeof value==='boolean';
    return wordEntry([key,value]);
  });
}

function readPinyinWritingSnapshot() {
  const raw = localStorage.getItem(pinyinWritingStorage);
  if (raw===null) return undefined;
  const book = JSON.parse(raw);
  if (!validPinyinWritingSnapshot(book)) throw new Error('本机拼音练习状态有误。');
  return book;
}

function normalizePinyinBook(book) {
  if (!book) return {review:{},mastered:{}};
  const legacyReview = book.legacyReview ?? (!Object.hasOwn(book,'mastered') && Object.hasOwn(book,'review'));
  return {...book,review:book.review ?? {},mastered:book.mastered ?? {},legacyReview};
}

function restorePinyinWritingSnapshot(incoming) {
  try {
    const previous = readPinyinWritingSnapshot();
    const local = normalizePinyinBook(previous);
    const source = normalizePinyinBook(incoming);
    let ink=0, review=0, mastered=0, kept=0;
    const details=[];
    for (const [key,value] of Object.entries(source)) {
      if (['review','mastered','legacyReview'].includes(key)) continue;
      if (!Object.hasOwn(local,key)) {
        local[key] = value;
        if (key==='group') details.push('已恢复练习分组');
        else if (key==='recentLesson') details.push('最近练习为'+pinyinByKey.get(value).label);
        else ink++;
      } else if (JSON.stringify(local[key])!==JSON.stringify(value)) kept++;
    }
    for (const word of Object.keys(source.mastered)) {
      if (Object.hasOwn(local.review,word)) kept++;
      else if (!Object.hasOwn(local.mastered,word)) {
        local.mastered[word] = true;
        mastered++;
      }
    }
    for (const [word,strokes] of Object.entries(source.review)) {
      if (Object.hasOwn(local.review,word)) {
        if (JSON.stringify(local.review[word])!==JSON.stringify(strokes)) kept++;
      } else if (Object.hasOwn(local.mastered,word) || local.legacyReview ||
          (source.legacyReview && previous && Object.hasOwn(previous,'review'))) kept++;
      else {
        local.review[word] = strokes;
        review++;
      }
    }
    if (!previous) local.legacyReview = source.legacyReview;
    if (ink) details.push('已恢复 '+ink+' 个词的普通写字格');
    if (review) details.push('已恢复 '+review+' 个待复练词及其写字格');
    if (mastered) details.push('已恢复 '+mastered+' 个词的掌握标记');
    if (details.length || !previous) localStorage.setItem(pinyinWritingStorage,JSON.stringify(local));
    const result=details.length ? details.join('，')+'。' : '拼音练习无新增记录。';
    return result+(kept ? '有 '+kept+' 项拼音记录冲突，已保留本机版本。' : '');
  } catch {
    return '拼音练习无法写入或读取本机存储，请保留备份文件后重试。';
  }
}

(() => {
  if (typeof customElements === 'undefined') return;
  const sets = [
    ['基础练写', [['石桥','shí qiáo','用石料架成，供人过河'],['对齐','duì qí','使两边的位置一致'],['树叶','shù yè','长在枝条上的绿色薄片'],['竹林','zhú lín','成片生长的竹子']]],
    ['七上词语（一）', [['酝酿','yùn niàng','原指造酒时的发酵过程'],['嘹亮','liáo liàng','声音清晰而响亮'],['烘托','hōng tuō','用周围景物衬出主要事物'],['抖擞','dǒu sǒu','振作精神']]],
    ['七上词语（二）', [['澄清','chéng qīng','水清澈透明'],['静谧','jìng mì','安静而平和'],['徘徊','pái huái','来来回回地走'],['憔悴','qiáo cuì','形容人瘦弱、脸色不好']]]
  ];
  class WritingPractice extends HTMLElement {
    connectedCallback() {
      try { this.book = normalizePinyinBook(readPinyinWritingSnapshot()); }
      catch { this.book = normalizePinyinBook(); this.readFailed = true; }
      this.review = this.book.review;
      const stored = this.book.group;
      this.group = this.getAttribute('lesson') ||
        (pinyinByKey.has(stored) || stored === 'review' || Number.isInteger(stored) && sets[stored] ? stored : pinyinLessons[0].key);
      this.reviewing = this.group === 'review';
      this.drawPage();
      if (this.getAttribute('lesson') && (this.group!==stored || this.book.recentLesson!==this.group)) this.save();
    }
    acceptAccountBook(book) {
      this.book=book;
      this.review=book.review;
      this.drawPage();
    }
    save() {
      this.book.group = this.group;
      if (pinyinByKey.has(this.group)) this.book.recentLesson = this.group;
      try {
        if (this.readFailed) throw new Error('本机状态无法读取');
        localStorage.setItem(pinyinWritingStorage,JSON.stringify(this.book));
        accountResume.schedule();
        this.querySelector('.pw-status').textContent = '';
      } catch {
        this.querySelector('.pw-status').textContent = '笔迹或复练状态无法保存，请先检查浏览器存储。';
      }
    }
    drawPage() {
      const lesson = pinyinByKey.get(this.group);
      const catalog = [...pinyinLessons.flatMap(item=>item.words),...sets.flatMap(([,words])=>words)];
      const allWords = [...new Map(catalog.map(entry=>[entry[0],entry])).values()];
      const allReview = this.group==='review';
      const source = allReview ? allWords : lesson?.words ?? sets[this.group][1];
      const reviewWords = source.filter(([word])=>Object.hasOwn(this.review,word));
      const reviewing = this.reviewing;
      const words = reviewing ? reviewWords : source;
      this.innerHTML = '<div class="pw-controls"><label>选择课文<select aria-label="选择课文"></select></label><div class="pw-tabs" role="group" aria-label="练习模式"></div></div><p class="pw-status" role="status"></p><div class="pw-sheet"></div>';
      const picker=this.querySelector('select');
      const addOptions=(label,entries)=>{
        const group=document.createElement('optgroup');
        group.label=label;
        for(const [value,title] of entries){
          const option=document.createElement('option'); option.value=value; option.textContent=title; group.append(option);
        }
        picker.append(group);
      };
      pinyinUnits.forEach((title,i)=>addOptions(title,pinyinLessons.filter(item=>item.unit===i).map(item=>[item.key,item.label])));
      addOptions('其他练习',[...sets.map(([title],i)=>[i,title]),['review','全部待复练']]);
      picker.value=String(this.group);
      picker.onchange=()=>{
        this.group= /^\d$/.test(picker.value) ? Number(picker.value) : picker.value;
        this.reviewing=this.group==='review';
        if (pinyinByKey.has(this.group)) this.book.recentLesson = this.group;
        this.save();
        const target='#pinyin-writing'+(pinyinByKey.has(this.group) ? '/'+this.group : '');
        if(location.hash!==target) location.hash=target;
        else this.drawPage();
      };
      const tabs=this.querySelector('.pw-tabs');
      if (!lesson && this.book.recentLesson) {
        const recent = document.createElement('a');
        recent.className = 'crumb pw-recent';
        recent.href = '#pinyin-writing/'+this.book.recentLesson;
        recent.textContent = '继续 '+pinyinByKey.get(this.book.recentLesson).label;
        tabs.after(recent);
      }
      const reviewLabel=()=> (lesson ? '本课待复练' : '待复练')+' · '+source.filter(([word])=>Object.hasOwn(this.review,word)).length;
      if(!allReview){
        tabs.innerHTML='<button type="button" class="btn secondary" aria-pressed="'+!reviewing+'">练写字词</button><button type="button" class="btn secondary" aria-pressed="'+reviewing+'">'+reviewLabel()+'</button>';
        [...tabs.children].forEach((button,i)=>button.onclick=()=>{
          this.reviewing=Boolean(i); this.drawPage(); this.querySelectorAll('.pw-tabs button')[i].focus();
        });
      } else tabs.textContent='全部待复练 · '+words.length;
      if (!words.length) this.querySelector('.pw-sheet').textContent='这里还没有待复练的词。写完一个词、核对字形后，就可以把它加入复练。';
      for (const [word,pinyin,hint] of words) {
        const card=document.createElement('section');
        card.className='pw-card';
        card.innerHTML='<div class="pw-word"></div><div class="pw-tools"><button type="button" class="btn secondary" disabled>核对字形</button><output aria-live="polite"></output><button type="button" class="btn secondary pw-review-action" hidden></button></div>';
        this.querySelector('.pw-sheet').append(card);
        const cells=card.querySelector('.pw-word'), check=card.querySelector('button'), output=card.querySelector('output');
        if(hint) {
          const clue=document.createElement('p');
          clue.className='pw-hint'; clue.textContent=hint; cells.before(clue);
        }
        const action=card.querySelector('.pw-review-action');
        const strokes=reviewing ? this.review[word] : (this.book[word] ?? Array.from(word,()=>[]));
        const refresh=()=>{check.disabled=!strokes.every(cell=>cell.length); output.textContent=''; action.hidden=true;};
        pinyin.split(' ').forEach((sound,i)=>{
          const cell=document.createElement('div');
          cell.innerHTML='<span>'+sound+'</span><canvas width="200" height="200" aria-label="'+sound+' 写字格"></canvas><button type="button" class="pw-undo" aria-label="撤销第 '+(i+1)+' 个字的最后一笔">撤一笔</button><button type="button" class="pw-clear" aria-label="重写第 '+(i+1)+' 个字">重写</button>';
          cells.append(cell);
          const canvas=cell.querySelector('canvas'), ctx=canvas.getContext('2d');
          const undo=cell.querySelector('.pw-undo'), clear=cell.querySelector('.pw-clear');
          const paint=()=>{
            undo.disabled=clear.disabled=!strokes[i].length;
            ctx.clearRect(0,0,200,200);ctx.strokeStyle=ctx.fillStyle='#202b42';ctx.lineWidth=5;ctx.lineCap=ctx.lineJoin='round';
            for(const stroke of strokes[i]){
              if(!stroke.length) continue;
              const [x,y]=stroke[0];ctx.beginPath();ctx.arc(x,y,2.5,0,2*Math.PI);ctx.fill();
              ctx.beginPath();ctx.moveTo(x,y);for(const point of stroke) ctx.lineTo(...point);ctx.stroke();
            }
          };
          const point=e=>{const r=canvas.getBoundingClientRect();return [Math.round((e.clientX-r.left)*200/r.width),Math.round((e.clientY-r.top)*200/r.height)];};
          let active=null;
          canvas.onpointerdown=e=>{
            if(active!==null || e.button!==0)return;
            active=e.pointerId; this.hasPointerDown=true; canvas.setPointerCapture(active);
            if (!reviewing) this.book[word] = strokes;
            strokes[i].push([point(e)]);paint();refresh();
          };
          canvas.onpointermove=e=>{if(active===e.pointerId){strokes[i].at(-1).push(point(e));paint();}};
          canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{if(active===e.pointerId){active=null;this.hasPointerDown=false;this.save();}};
          undo.onclick=()=>{strokes[i].pop();paint();refresh();this.save();};
          clear.onclick=()=>{strokes[i]=[];paint();refresh();this.save();};
          paint();
        });
        refresh();
        check.onclick=()=>{
          output.textContent='对照字形：'+word;
          action.hidden=false;
          action.disabled=!reviewing && Object.hasOwn(this.review,word);
          action.textContent=reviewing ? '已掌握，移出复练' : action.disabled ? '已加入待复练' : '加入待复练';
        };
        action.onclick=()=>{
          if (reviewing) {
            delete this.review[word];
            this.book.mastered[word] = true;
            this.drawPage(); this.save(); (this.querySelector('.pw-tabs button:last-child') || this.querySelector('select')).focus();
          } else {
            delete this.book.mastered[word];
            this.review[word]=Array.from(word,()=>[]);
            this.save(); action.disabled=true; action.textContent='已加入待复练';
            tabs.lastElementChild.textContent=reviewLabel();
          }
        };
      }
    }
  }
  customElements.define('pinyin-writing',WritingPractice);
})();
