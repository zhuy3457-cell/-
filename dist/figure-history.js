// All dates and event labels follow the corresponding history questions and explanations.
const historyFigures = (()=>{
  const clamp = (n,max)=>Math.max(0,Math.min(max,n));
  const text = (x,y,s,color='#274560',size=15,weight=600)=>
    `<text x="${x}" y="${y}" fill="${color}" text-anchor="middle" font-weight="${weight}" font-size="${size}">${s}</text>`;
  const camel = (x,y,dir,phase)=>{
    const stride = Math.sin(phase)*4;
    return `<g transform="translate(${x} ${y}) scale(${dir} 1)" fill="#a5552d" stroke="#834324" stroke-linecap="round" stroke-linejoin="round">
      <path stroke-width="3" d="M-10 -11l${stride} 11m2 -11l${-stride} 11M6 -11l${-stride} 11m3 -11l${stride} 11"/>
      <path d="M-13 -15Q-12 -30 -6 -23Q-1 -15 3 -23Q9 -30 11 -18Q15 -15 15 -29L14 -33L18 -31L23 -28Q24 -24 18 -25Q19 -11 10 -9L-8 -9Q-13 -9 -13 -15Z"/>
      <path d="M-13 -15Q-18 -13 -17 -8" fill="none" stroke-width="2"/>
      <path d="M-8 -18H6V-10H-8Z" fill="#278c91"/><path d="M-7 -16H5" stroke="#ffde83" stroke-width="2"/>
      <circle cx="18" cy="-29" r="1" fill="#fff" stroke="none"/></g>`;
  };
  const road = {
    key:'hist-silk-road', title:'丝路上的驼队', description:'沿陆上丝绸之路走一趟，辨认东西方向和沿途节点。',
    ids:['history-course-14-4','history-final-questions-7','history-upper-cloze-supplement-38',
      'js-upper-history-unity-6','history-qin-han-evidence-5','history-course-14-1',
      'history-upper-cloze-supplement-36','history-upper-cloze-supplement-37'],
    setup(q,answered){
      const hideNames = !answered && q.id==='history-upper-cloze-supplement-38';
      const stops = ['西域',hideNames?'走廊 ？':'河西走廊',hideNames?'都城 ？':'长安'];
      return {
        hint:'在图上拖动驼队。沿上方路线向西，再沿下方路线向东。',
        controls:[{label:'往返进度',min:0,max:100,step:1,value:0,unit:'%'}],
        duration:8500, frame:t=>[100*t],
        drag(x,y){
          if (x<50) return [Math.round(46+8*clamp((y-82)/58,1))];
          const west = clamp((310-x)/260,1)*46;
          return [Math.round(y<104?west:100-west)];
        },
        draw([p]){
          const west = p<50;
          const turn = Math.PI*clamp((p-46)/8,1);
          const x = 310-260*Math.min(46,p,100-p)/46-19*Math.sin(turn);
          const y = 111-29*Math.cos(turn);
          const color = west?'#a65321':'#116674';
          const svg = `<rect x="5" y="5" width="350" height="210" rx="18" fill="#fff7e3"/>
            <circle cx="292" cy="38" r="17" fill="#ffdf91"/>
            <path fill="#eed9aa" d="M5 78L57 42L85 64L124 31L194 79L228 52L258 71L278 56L310 80L355 60V148H5Z"/>
            <path fill="#f5e7bf" d="M5 76Q96 49 183 82T355 78V156H5Z"/>
            <path fill="#dcead8" d="M5 153Q85 128 186 161T355 147V192H5Z"/>
            ${text(33,29,'← 西','#825027')}${text(327,29,'东 →','#825027')}
            ${text(180,29,west?'向西行进':'向东行进',color,16)}
            <g fill="none" stroke-linecap="round" stroke-width="3">
            <path d="M310 83H50A19 29 0 0 0 50 141H310" stroke="#b9a47d" stroke-dasharray="3 6"/>
            <path d="M${west?310:50} ${west?83:141}H${Math.max(x,50)}" stroke="${color}"/>
            <path d="M59 76L50 83L59 90" stroke="#a65321"/><path d="M301 134L310 141L301 148" stroke="#116674"/></g>
            ${[50,180,310].map((a,i)=>`<path d="M${a} 147v8" stroke="#4a7660" stroke-width="2"/><circle cx="${a}" cy="157" r="4" fill="#4a7660"/>${text(a,180,stops[i])}`).join('')}
            ${camel(x,y,west?-1:1,p*.68)}
            ${text(180,204,'线路示意 · 不按实际距离绘制','#786044',13,500)}`;
          return {svg,caption:answered
            ? (west?'丝绸等物产从长安经河西走廊向西传播。':'葡萄等物产由西域向东传入中原。')
            : (west?'驼队向西行进。想一想，途中会经过哪些地方？':'驼队向东返回。哪些实物或记载能说明沿途有过交流？')};
        }
      };
    }
  };
  const land = {
    key:'hist-fief',title:'王国封地的变化',description:'在同一片封地上，比较划分前后诸侯王直接管理的范围。',
    ids:['js-upper-history-unity-4','history-qin-han-evidence-4','hard-hist-qin-han-governance','history-upper-cloze-supplement-30'],
    setup(q,answered){
      return {
        hint:'拖动分界线，观察王国直接管辖的青绿色区域。',
        controls:[{label:'分给子弟',min:0,max:3,step:1,value:0,unit:'份'}],
        duration:5400,frame:t=>[Math.min(3,Math.floor(t*4))],
        drag:(x)=>[clamp(Math.round((332-x)/76),3)],
        draw([n]){
          n = clamp(Math.round(n),3);
          const boundary = 332-n*76;
          const flag = (x,label,bg,fg)=>`<g transform="translate(${x} 95)">
            <path d="M-15 10V-27" stroke="${fg}" stroke-width="3" stroke-linecap="round"/>
            <path d="M-14 -26H19L13 -16L19 -6H-14Z" fill="${fg}"/>
            <path d="M-7 -16H7" stroke="${bg}" stroke-width="3"/>
            ${text(0,34,label,fg,16)}</g>`;
          const svg = `${text(180,27,'同一片封地 · 共 4 格','#33526a',16)}
            <rect x="28" y="47" width="304" height="104" rx="12" fill="#d7f3ec" stroke="#62b19e" stroke-width="2"/>
            ${[1,2,3].map(i=>`<path d="M${28+i*76} 48v102" stroke="#82bdaf" stroke-width="1.5" stroke-dasharray="4 5"/>`).join('')}
            ${flag(66,'王国','#fff7dc','#13685d')}
            ${Array.from({length:n},(_,i)=>`<rect x="${258-i*76}" y="47" width="74" height="104" rx="10" fill="#ffebc3" stroke="#dba358" stroke-width="2"/>
            ${flag(295-i*76,'子弟'+'甲乙丙'[i],'#fff7dc','#92521c')}`).join('')}
            <path d="M${boundary} 43V155" stroke="#214f74" stroke-width="3"/>
            <circle cx="${boundary}" cy="47" r="12" fill="#28597c"/>
            <path d="M${boundary-3} 44l-3 3 3 3m6 0 3 -3 -3 -3" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>
            ${text(180,179,`王国直辖 ${4-n} 格　分出 ${n} 格`,'#284a62',16)}
            ${text(180,205,'用方格模拟划分，实际封地大小各异。','#526a7b',13,500)}`;
          return {svg,caption:answered?'推恩令使原来较大的王国逐步分小，削弱了诸侯王的势力。':
            '封地总面积有没有变化？再比较一位诸侯王能直接控制的范围。'};
        }
      };
    }
  };
  // Dates are signed for sorting only. Nodes show sequence, never proportional distance.
  const events = {
    xia:[-2070,'夏朝建立',true],shang:[-1600,'商朝建立',true],zhou:[-1046,'西周建立'],
    revolt:[-841,'国人暴动'],fall:[-771,'西周灭亡'],east:[-770,'周平王东迁'],
    reform:[-356,'商鞅变法'],water:[-256,'开始修建都江堰',true],qin:[-221,'秦统一六国'],
    uprising:[-209,'大泽乡起义'],endQin:[-207,'秦朝灭亡'],han:[-202,'西汉建立'],
    zhang:[-138,'张骞首次出使西域'],protector:[-60,'设置西域都护'],
    guandu:[200,'官渡之战'],chibi:[208,'赤壁之战'],wei:[220,'曹丕建魏，东汉结束'],
    shu:[221,'刘备称帝'],wu:[229,'孙权称帝'],endShu:[263,'蜀汉灭亡'],
    jin:[266,'西晋取代曹魏'],unify:[280,'西晋灭吴，统一全国'],endJin:[316,'西晋灭亡'],south:[317,'东晋在建康建立']
  };
  const sequences = {
    'history-outline-review-5':['xia','shang','zhou'],
    'hist-map-early-dynasties-and-inscriptions':['xia','shang','zhou'],
    'hist-map-extra-zhou-dates':['zhou','revolt','fall','east'],
    'history-final-questions-lesson-4-2':['revolt','fall'],
    'chronology-1':['zhou','qin','han'],
    'hist-timeline-period-axis':['east','reform','water','qin'],
    'history-chronology-zhou':['reform','water'],
    'hist-map-fill-reform-water':['reform','water'],
    'history-course-10-4':['uprising','endQin','han'],
    'js-upper-history-unity-5':['qin','uprising','han','zhang'],
    'history-qin-han-evidence-6':['qin','han','zhang'],
    'history-chronology-regions':['zhang','protector'],
    'hist-map-extra-battles-sequence':['guandu','chibi'],
    'hist-map-extra-dated-formation':['chibi','wei','shu','wu'],
    'history-final-questions-13':['endShu','jin','unify'],
    'history-course-17-4':['unify','endJin'],
    'cal-hist-jiankang-timeline':['qin','wei','wu','unify','south']
  };
  const timeline = {
    key:'hist-timeline',title:'移动时间尺',description:'沿着时间尺对照年份，答题后逐站核对史事。',
    ids:Object.keys(sequences),
    setup(q,answered){
      const items = sequences[q.id].map(key=>events[key]);
      const count = items.length;
      const pitch = 270/(count-1);
      return {
        hint:answered?'拖动时间尺，逐站回顾发生的史事。':'拖动时间尺，把题里的史事和年份配一配。提交后可核对。',
        controls:[{label:'时间节点',min:1,max:count,step:1,value:1,unit:' / '+count}],
        duration:count*1750,frame:t=>[1+Math.min(count-1,Math.floor(t*count))],
        drag:x=>[1+clamp(Math.round((x-45)/pitch),count-1)],
        draw([n]){
          const i = clamp(Math.round(n)-1,count-1);
          const [year,event,approx] = items[i];
          const period = (approx?'约':'')+(year<0?'公元前':'公元')+Math.abs(year)+' 年';
          const x = 45+i*pitch;
          const svg = `<rect x="40" y="15" width="280" height="92" rx="5" fill="#fff1d4" stroke="#dfb976" stroke-width="1.5"/>
            ${[35,311].map(a=>`<rect x="${a}" y="9" width="14" height="104" rx="6" fill="#a76639"/><rect x="${a+3}" y="19" width="8" height="84" rx="4" fill="#efb76d"/>`).join('')}
            ${text(180,49,period,'#8e491f',21,700)}
            <path d="M70 62H290" stroke="#dec79c" stroke-dasharray="4 4"/>
            ${text(180,89,answered?event:'这一年对应哪件史事？','#413d32',17)}
            <path d="M21 141H342l-8 -6m8 6 -8 6" fill="none" stroke="#96b3c9" stroke-width="3" stroke-linecap="round"/>
            <path d="M21 141H${x}" stroke="#197a83" stroke-width="3"/>
            <path d="M${x-7} 117h14l-7 10Z" fill="#197a83"/>
            ${items.map(([date,_,about],j)=>{
              const cx = 45+j*pitch;
              const color = j===i?'#126c76':'#466582';
              return `<circle cx="${cx}" cy="141" r="${i===j?10:6}" stroke="${color}" stroke-width="3" fill="${i===j?'#79d9c6':'#fff'}"/>
                ${text(cx,174,(about?'约':'')+(date<0?'前':'')+Math.abs(date),color,15,i===j?800:500)}`;
            }).join('')}
            ${text(180,204,'从早到晚 · 间距不表示相隔年数','#506c84',13,500)}`;
          const tip = year<0?'同为公元前，年份数字越大，时间越早。':'从公元元年起，年份数字越小，时间越早。';
          return {svg,caption:answered?period+'，'+event+'。':period+'。'+tip};
        }
      };
    }
  };
  return [road,land,timeline];
})();
