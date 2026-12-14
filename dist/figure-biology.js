// Biology diagrams use only the conditions in the question. Controls stay local to the figure.
const biologyFigures = (() => {
  const label = (x,y,text,color='#254560') =>
    `<text x="${x}" y="${y}" text-anchor="middle" font-size="15" font-weight="600" fill="${color}">${text}</text>`;
  const steps = (label,labels,value=0) => ({label,labels,value,min:0,max:labels.length-1,step:1,unit:''});
  const lens = (x,y,r) =>
    `<circle cx="${x}" cy="${y}" r="${r+5}" fill="#edfaf9" stroke="#86afc9" stroke-width="3"/>
     <circle cx="${x}" cy="${y}" r="${r}" fill="#e3f7f4" stroke="#407594" stroke-width="2"/>`;

  // x and y are the image offsets relative to the center, in divisions of the slide ruler.
  const positions = {
    'cal-cells-slide-direction':[3,3],
    'biology-chapter-one-review-4':[3,-3],
    'bio-practice-one-paper-q15':[-3,3],
    'js-upper-bio-inquiry-8':[-3,3],
    'bio-midterm-micro-direction-and-shift':[-3,3],
    'hard-bio-microscope-comparison':[3,-3],
    'bio-chapters-1-3-recall-2':[3,-3]
  };
  const slide = {
    key:'bio-slide',title:'玻片与视野',description:'拖动玻片，观察右侧圆形视野中目标的位置。',
    ids:Object.keys(positions),
    setup(q,answered,uid) {
      const [x0,y0] = positions[q.id];
      const [tx,ty] = q.id==='bio-chapters-1-3-recall-2' ? [3,3] : [0,0];
      const clip = 'slide-'+uid;
      const clamp = n=>Math.max(-6,Math.min(6,Math.round(n/8)));
      const sample = q.id==='bio-practice-one-paper-q15'
        ? '<g transform="rotate(-35)"><ellipse rx="10" ry="18" fill="none" stroke="#b37b49" stroke-dasharray="1 2" stroke-width="4"/><path d="M0 -17C14 -17 6 0 8 7S2 22 -6 13S-12 -17 0 -17" fill="#ffd891" stroke="#b96228" stroke-width="2"/><ellipse cy="-4" rx="3" ry="6" fill="#be6938"/></g>'
        : '<circle r="15" fill="#ffe5ac" stroke="#c97031" stroke-width="2"/><circle r="5" fill="#bb5125"/>';
      return {
        hint:'拖左边玻片的蓝点，试着让右边的橙色目标对准十字。',
        controls:['玻片左右','玻片上下'].map(label=>({label,min:-6,max:6,value:0,step:1,unit:'格'})),
        duration:5800,
        drag:(x,y,values)=>x>180 ? values : [clamp(x-88),clamp(y-106)],
        frame(t) {
          const p = Math.min(1,t*1.3);
          if (answered) return [(x0-tx)*p,(y0-ty)*p];
          return t<.5 ? [2*Math.sin(4*Math.PI*t),0] : [0,2*Math.sin(4*Math.PI*t)];
        },
        draw([dx,dy]) {
          const x = 270+8*(x0-dx), y = 106+8*(y0-dy);
          const outside = Math.hypot(x-270,y-106)>70;
          const centered = dx===x0-tx && dy===y0-ty;
          return {svg:`
            <rect x="7" y="35" width="162" height="142" rx="20" fill="#f3f9ff" stroke="#bfd9ec"/>
            <path d="M19 106H157M88 47V165" stroke="#93b4ce" stroke-dasharray="3 5" stroke-width="2"/>
            <g transform="translate(${88+dx*8} ${106+dy*8})">
              <rect x="-33" y="-21" width="66" height="42" rx="5" fill="#a4dcff" fill-opacity=".68" stroke="#4e92c5" stroke-width="2"/>
              <path d="M-25 -15V15M-20 -15V15" stroke="white" stroke-width="2"/>
              <circle r="11" fill="#2979c1" stroke="white" stroke-width="3"/>
            </g>
            ${lens(270,106,70)}
            <defs><clipPath id="${clip}"><circle cx="270" cy="106" r="70"/></clipPath></defs>
            <g clip-path="url(#${clip})">
              <g transform="translate(${x} ${y})">${sample}</g>
            </g>
            <path transform="translate(${270+8*tx} ${106+8*ty})" d="M-10 0H10M0 -10V10" stroke="#233e5b" stroke-width="2"/>
            ${label(88,21,'载玻片')}${label(270,21,'目镜视野')}
            ${label(88,205,'负值向左、向上','#467296')}
            ${label(270,205,outside?'目标移出视野':centered?'已对准十字':'橙色为目标','#9c5323')}`,
            caption:answered?'玻片移动时，物像向相反方向移动。':'只模拟位置变化。先试左右移动，再试上下移动。'};
        }
      };
    }
  };

  const zoom = {
    key:'bio-zoom',title:'换镜看细胞',description:'目镜保持 10×，比较相同装片在不同物镜下的视野。',
    ids:['cells-2','js-upper-bio-inquiry-7','bio-practice-one-paper-q18','bio-practice-one-paper-q37',
      'biology-chapter-one-review-3','bio-midterm-micro-field-estimation'],
    setup(q,answered,uid) {
      const low = q.id==='bio-midterm-micro-field-estimation'?4:10;
      const high = q.id==='js-upper-bio-inquiry-7'?20:40;
      const powers = [4,10,20,40].filter(n=>n>=low && n<=high);
      function field(cx,power) {
        const id = 'cells-'+uid+'-'+cx;
        const scale = power/10;
        return `<defs><pattern id="${id}" patternUnits="userSpaceOnUse" x="${cx-15*scale}" y="${106-9*scale}" width="${30*scale}" height="${18*scale}" viewBox="0 0 30 18">
          <rect x=".5" y=".5" width="29" height="17" rx="3" fill="#cceddb" stroke="#438570"/>
          <rect x="2" y="2" width="26" height="14" rx="3" fill="#eef9dd"/>
          <ellipse cx="7" cy="9" rx="3.5" ry="4.2" fill="#9f82c7" stroke="#775da9" stroke-width=".6"/>
          <circle cx="6" cy="8" r="1" fill="#e7d7ff"/>
          </pattern></defs>
          ${lens(cx,106,69)}
          <circle cx="${cx}" cy="106" r="68" fill="url(#${id})"/>
          ${label(cx,21,'物镜 '+power+'×')}`;
      }
      return {
        hint:'左边作对照，切换右边的物镜，比较同一排细胞。',
        controls:[steps('右侧物镜',powers.map(p=>p+'×'))],
        duration:4800,
        frame:t=>[Math.min(powers.length-1,Math.floor(t*powers.length))],
        draw([index]) {
          const power = powers[Math.round(index)];
          return {svg:field(90,low)+field(270,power)+label(180,206,'两侧目镜均为 10×','#467296'),
            caption:answered?'右侧总放大倍数为 10 × '+power+' = '+(10*power)+' 倍。换镜不会改变细胞本身的大小。':'示意图只比较物像大小和观察范围，不作为长度标尺。'};
        }
      };
    }
  };

  const division = {
    key:'bio-division',title:'细胞怎样分开',description:'从两个细胞核已经形成的时刻开始，观察细胞中部。',
    ids:['bio-summary-cell-division','bio-summary-cell-division-data','bio-textbook-division-1','bio-summary-cell-tissue'],
    setup(q,answered) {
      const pair = q.id==='bio-summary-cell-division';
      const animal = q.id==='bio-textbook-division-1';
      const nucleus = x=>`<g transform="translate(${x} 0)">
        <circle r="14" fill="#ab91d7" stroke="#7356a8" stroke-width="2"/>
        <circle cx="3" cy="2" r="5" fill="#7759aa"/><path d="M-8 -3Q-7 -8 0 -9" fill="none" stroke="#e2d0f5" stroke-width="3" stroke-linecap="round"/>
      </g>`;
      function cell(plant,y,t) {
        const neck = 38*(1-t);
        const shell = plant
          ? `<rect x="-105" y="-39" width="210" height="78" rx="9" stroke="#3c9077" stroke-width="5" fill="#ddf3d6"/>
            <rect x="-100" y="-34" width="200" height="68" rx="6" stroke="#8bc497" stroke-width="2" fill="#edf9e5"/>
            ${t>0?`<path d="M0 ${-38*t}V${38*t}" stroke="#429879" stroke-linecap="round" stroke-width="5"/>`:''}`
          : [-1,1].map(side=>`<path transform="scale(${side} 1)"
             d="M0 ${-neck} C${20*(1-t)} ${-neck} 10 -40 53 -40 C122 -40 122 40 53 40 C10 40 ${20*(1-t)} ${neck} 0 ${neck}"
             fill="#ffdfd7" stroke="#d57968" stroke-width="3"/>`).join('');
        return `<g transform="translate(${pair?202:180} ${y}) scale(${pair?1:1.38})">${shell}${nucleus(-52)}${nucleus(52)}</g>`;
      }
      return {
        hint:'拖动进度条，慢慢观察两个紫色细胞核之间的变化。',
        controls:[{label:'演示进度',min:0,max:100,value:0,step:1,unit:'%'}],
        duration:5100,
        frame:t=>[Math.min(100,110*t)],
        draw([progress]) {
          const t = progress/100;
          const svg = pair ? label(38,62,'甲')+cell(false,57,t)+label(38,168,'乙')+cell(true,163,t) : cell(!animal,110,t);
          return {svg,caption:answered ? pair?'甲从外向内缢缩，乙从中间向两边形成隔层。':'分裂结束时，一个细胞变成两个子细胞。'
            :pair?'对比甲、乙中间的边界最早出现在哪里。':'这里只演示末期轮廓的变化，未画出染色体。'};
        }
      };
    }
  };

  // Coordinates are arranged by hand. Every arrow is taken directly from the question's table.
  const webs = {
    草地:{草:[37,110],兔:[145,39],鼠:[145,182],狐:[145,110],蛇:[308,182],鹰:[308,39]},
    池塘:{水生植物:[51,61],浮游动物:[93,170],蟹:[155,42],虾:[203,134],鱼:[318,178],白鹭:[310,42]},
    农田:{草:[32,102],兔:[142,38],鼠:[128,104],蝗虫:[99,181],青蛙:[208,181],蛇:[245,102],鹰:[320,38]}
  };
  const web = {
    key:'bio-food-web',title:'谁吃谁',description:'把表中的取食关系画成网，逐个观察生物之间的联系。',
    ids:[1,2,3,4,17].map(i=>'biology-food-web-review-'+i).concat([14,15,16,17,18].map(i=>'bio-midterm-mock-paper-q'+i)),
    setup(q) {
      const layout = webs[Object.keys(webs).find(place=>q.table.caption.includes(place))];
      const names = Object.keys(layout);
      const edges = q.table.rows.flatMap(([food,list])=>list.split('、').map(eater=>[food,eater]));
      const width = name=>name.length*16+24;
      function boundary(name,other) {
        const [x,y] = layout[name], [a,b] = layout[other];
        const dx=a-x, dy=b-y;
        const t = Math.min((width(name)/2+3)/Math.abs(dx),21/Math.abs(dy));
        return [x+t*dx,y+t*dy];
      }
      function arrow(from,to,focus) {
        const [x,y] = boundary(from,to), [a,b] = boundary(to,from);
        const color = focus==null?'#487493':from===focus||to===focus?'#b5571f':'#a4b9c9';
        const angle = Math.atan2(b-y,a-x)*180/Math.PI;
        const length = Math.hypot(b-y,a-x);
        return `<g transform="translate(${x} ${y}) rotate(${angle})">
          <path d="M0 0H${length-8}" stroke="${color}" stroke-width="${focus && color==='#b5571f'?3.5:2}"/>
          <path d="M${length} 0l-10 -5v10Z" fill="${color}"/>
        </g>`;
      }
      return {
        hint:'点选生物或拖动滑块，单独看与它相连的箭头。',
        controls:[steps('观察对象',['全部',...names])],
        duration:1500*(names.length+1),
        frame:t=>[Math.min(names.length,Math.floor(t*(names.length+1)))],
        drag:(x,y,values)=>{
          const index = names.findIndex(name=>Math.abs(layout[name][0]-x)<width(name)/2+6 && Math.abs(layout[name][1]-y)<24);
          return index<0 ? values : [index+1];
        },
        draw([index]) {
          const focus = names[Math.round(index)-1];
          const svg = edges.map(([food,eater])=>arrow(food,eater,focus)).join('')+names.map(name=>{
            const [x,y] = layout[name], w = width(name);
            const active = name===focus;
            return `<rect x="${x-w/2}" y="${y-17}" width="${w}" height="34" rx="13" fill="${active?'#ffe4b5':'#faffff'}" stroke="${active?'#c26429':'#75a3c4'}" stroke-width="2"/>`+label(x,y+5,name);
          }).join('');
          const ties = edges.filter(edge=>edge.includes(focus)).map(edge=>edge.join(' → '));
          return {svg,caption:focus ? ties.join('、') : '每支箭头都从被取食者指向取食者。'};
        }
      };
    }
  };

  const seeds = {
    key:'bio-seeds',title:'三次萌发记录',description:'每粒种子画成一枚图标，逐次比较两组的记录。',
    ids:[1,2,3,4,5,6].map(i=>'js-upper-bio-inquiry-'+i),
    setup(q) {
      const rows = q.table.rows;
      function tray(x,name,count) {
        const seeds = Array.from({length:20},(_,i)=>{
          const sprout = i<count;
          return `<g transform="translate(${x+(i%5-2)*27} ${57+Math.floor(i/5)*31})">
            <ellipse cx="-2" cy="3" rx="8" ry="5.5" transform="rotate(-25)" fill="${sprout?'#bde4a0':'#efcd99'}" stroke="${sprout?'#578843':'#a67f49'}" stroke-width="1.5"/>
            ${sprout?'<path d="M2 1Q2 -8 8 -9" fill="none" stroke="#348151" stroke-width="2"/><path d="M4 -6Q4 -13 11 -12Q11 -5 4 -6" fill="#358855"/>':''}
          </g>`;
        }).join('');
        return label(x,23,name)+`<rect x="${x-74}" y="33" width="148" height="141" rx="19" fill="#fffdf5" stroke="#b8d4df" stroke-width="2"/>`+seeds+label(x,201,'萌发 '+count+' / 20 粒','#337856');
      }
      return {
        hint:'切换实验记录，比较相同次数下两个组的萌发数。',
        controls:[steps('重复实验',rows.map(row=>row[0]))],
        duration:5400,
        frame:t=>[Math.min(2,Math.floor(3*t))],
        draw([index]) {
          const [round,left,right] = rows[Math.round(index)];
          return {svg:tray(94,q.table.headers[1],Number(left))+tray(266,q.table.headers[2],Number(right)),
            caption:round+'记录。绿色表示已萌发，棕色表示未萌发。排列仅用于计数。'};
        }
      };
    }
  };
  return [slide,zoom,division,web,seeds];
})();
