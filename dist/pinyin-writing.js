(() => {
  if (typeof customElements === 'undefined') return;
  const sets = [
    ['基础练写', [['石桥','shí qiáo','用石料架成，供人过河'],['对齐','duì qí','使两边的位置一致'],['树叶','shù yè','长在枝条上的绿色薄片'],['竹林','zhú lín','成片生长的竹子']]],
    ['七上词语（一）', [['酝酿','yùn niàng','原指造酒时的发酵过程'],['嘹亮','liáo liàng','声音清晰而响亮'],['烘托','hōng tuō','用周围景物衬出主要事物'],['抖擞','dǒu sǒu','振作精神']]],
    ['七上词语（二）', [['澄清','chéng qīng','水清澈透明'],['静谧','jìng mì','安静而平和'],['徘徊','pái huái','来来回回地走'],['憔悴','qiáo cuì','形容人瘦弱、脸色不好']]]
  ];
  const storage = 'suxue-pinyin-writing-v1';
  class WritingPractice extends HTMLElement {
    connectedCallback() {
      try { this.book = JSON.parse(localStorage.getItem(storage)) || {}; } catch { this.book = {}; }
      if (!this.book || typeof this.book !== 'object') this.book = {};
      this.group = Number.isInteger(this.book.group) && sets[this.book.group] ? this.book.group : 0;
      this.drawPage();
    }
    save() {
      this.book.group = this.group;
      try { localStorage.setItem(storage,JSON.stringify(this.book)); } catch {}
    }
    drawPage() {
      this.innerHTML = '<div class="pw-tabs" role="group" aria-label="选择词组">'+sets.map(([name],i)=>
        '<button type="button" class="btn secondary" aria-pressed="'+(i===this.group)+'">'+name+'</button>').join('')+'</div><div class="pw-sheet"></div>';
      this.querySelectorAll('.pw-tabs button').forEach((b,i)=>b.onclick=()=>{
        this.group=i; this.save(); this.drawPage(); this.querySelectorAll('.pw-tabs button')[i].focus();
      });
      for (const [word,pinyin,hint] of sets[this.group][1]) {
        const card=document.createElement('section');
        card.className='pw-card';
        card.innerHTML='<div class="pw-word"></div><div class="pw-tools"><button type="button" class="btn secondary" disabled>核对字形</button><output aria-live="polite"></output></div>';
        this.querySelector('.pw-sheet').append(card);
        const cells=card.querySelector('.pw-word'), check=card.querySelector('button'), output=card.querySelector('output');
        if(hint) {
          const clue=document.createElement('p');
          clue.className='pw-hint'; clue.textContent=hint; cells.before(clue);
        }
        const strokes=this.book[word] ??= Array.from(word,()=>[]);
        const refresh=()=>{check.disabled=!strokes.every(cell=>cell.length); output.textContent='';};
        pinyin.split(' ').forEach((sound,i)=>{
          const cell=document.createElement('div');
          cell.innerHTML='<span>'+sound+'</span><canvas width="200" height="200" aria-label="'+sound+' 写字格"></canvas><button type="button" aria-label="重写第 '+(i+1)+' 个字">重写</button>';
          cells.append(cell);
          const canvas=cell.querySelector('canvas'), ctx=canvas.getContext('2d');
          const paint=()=>{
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
            active=e.pointerId; canvas.setPointerCapture(active);strokes[i].push([point(e)]);paint();refresh();
          };
          canvas.onpointermove=e=>{if(active===e.pointerId){strokes[i].at(-1).push(point(e));paint();}};
          canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{if(active===e.pointerId){active=null;this.save();}};
          cell.querySelector('button').onclick=()=>{strokes[i]=[];paint();refresh();this.save();};
          paint();
        });
        refresh();
        check.onclick=()=>{output.textContent='对照字形：'+word;};
      }
    }
  }
  customElements.define('pinyin-writing',WritingPractice);
})();
