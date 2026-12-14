// Interactive geography models. Readings come from each prompt or its table.
const geographyFigures = (() => {
  const ink='#254667', teal='#147a85', blue='#2868b6', orange='#d94f34';
  const rad=Math.PI/180;
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  const label=(x,y,s,fill=ink,anchor='middle',size=14)=>
    `<text x="${x}" y="${y}" fill="${fill}" text-anchor="${anchor}" font-weight="600" font-size="${size}">${s}</text>`;
  const line=(x,y,u,v,color,width=1,dash='')=>
    `<path d="M${x} ${y}L${u} ${v}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash||'none'}"/>`;
  const ids=(prefix,...numbers)=>numbers.map(n=>prefix+n);
  const coord=(v,directions)=>Math.abs(v)+'°'+(v===0||Math.abs(v)===180?'':directions[v>0?1:0]);
  const lon=v=>coord(v>180?v-360:v,'WE');
  const lat=v=>coord(v,'SN');
  const grid={
    key:'geo-grid',title:'经纬网定位',description:'拖动十字线，把站点与横纵两组刻度对齐。',
    ids:[...ids('js-upper-geo-position-',1,2,3,4,5,6),...ids('geography-map-review-',1,2,3,4,5),
      'geo-daily-hemisphere-and-latitude','geo-daily-coordinate-across-180','geo-month1-earth-hemispheres'],
    setup(q,answered) {
      const stations=q.id.startsWith('js-upper-geo-position-');
      const review=q.id.startsWith('geography-map-review-');
      const pacific=q.id==='geo-daily-coordinate-across-180';
      const atlantic=q.id==='geo-daily-hemisphere-and-latitude';
      const signed=s=>parseFloat(s)*(/[SW]$/.test(s)?-1:1);
      // For the Pacific close-up, draw longitudes continuously across 180°.
      let points,extent;
      if(stations) {
        extent=[112,140,-20,40,[115,120,125,130,135],[-10,0,10,20,30]];
        points=q.table.rows.map(([name,y,x])=>[name,signed(x),signed(y)]);
      } else if(review) {
        extent=[-45,75,-45,75,[-30,0,30,60],[-30,0,30,60]];
        points=q.table.rows.flatMap(([y,...cells])=>cells.flatMap((name,i)=>
          /^[A-E]$/.test(name)?[[name,signed(q.table.headers[i+1]),signed(y)]]:[]));
      } else if(pacific) {
        extent=[165,200,15,45,[170,180,190],[20,25,30,35,40]];
        points=[['甲',172,24],['乙',192,34]];
      } else if(atlantic) {
        extent=[-36,6,-24,6,[-30,-20,-10,0],[-20,-15,-10,-5,0]];
        points=[['甲',-25,-12],['乙',-10,-12]];
      } else {
        extent=[-45,180,-60,60,[-20,30,80,130,180],[-40,-20,0,20,40]];
        points=[['甲',170,-25],['乙',-10,40]];
      }
      const [west,east,south,north,meridians,parallels]=extent;
      const X=x=>52+274*(x-west)/(east-west), Y=y=>184-154*(y-south)/(north-south);
      const base='<rect x="52" y="30" width="274" height="154" rx="6" fill="#e0f2fb" stroke="#a4cce0"/>'+
        meridians.map(x=>line(X(x),30,X(x),184,x===180||x===0?'#4989ac':'#a4cce0',1.2)+label(X(x),21,lon(x),blue)).join('')+
        parallels.map(y=>line(52,Y(y),326,Y(y),y===0?'#4989ac':'#a4cce0',1.2)+label(45,Y(y)+5,lat(y),teal,'end')).join('');
      const pins=points.map(([name,x,y])=>{
        const dx=(stations&&name==='甲')||X(x)>298?-15:15;
        return `<circle cx="${X(x)}" cy="${Y(y)}" r="5" fill="${ink}" stroke="#fff" stroke-width="2"/>`+
          label(X(x)+dx,Y(y)+5,name);
      }).join('');
      const midX=Math.round((west+east)/2),midY=Math.round((south+north)/2);
      return {
        hint:'拖动橙圈找点，沿虚线读经纬度。'+(pacific?'经度跨过 180°，注意 E 和 W。':''),
        controls:[{label:'经度',min:west,max:east,step:1,value:midX,format:lon},
          {label:'纬度',min:south,max:north,step:1,value:midY,format:lat}],
        duration:8500,
        drag:(x,y)=>[Math.round(clamp(west+(x-52)/274*(east-west),west,east)),
          Math.round(clamp(north-(y-30)/154*(north-south),south,north))],
        frame(t) {
          const list=[['',midX,midY],...points];
          const pos=t*points.length,i=Math.min(points.length-1,Math.floor(pos));
          const f=.5-.5*Math.cos(Math.PI*Math.min(1,(pos-i)*1.4));
          return [1,2].map(k=>list[i][k]+(list[i+1][k]-list[i][k])*f);
        },
        draw([a,b]) {
          const x=X(a),y=Y(b);
          return {svg:base+line(52,y,326,y,orange,1.6,'4 3')+line(x,30,x,184,orange,1.6,'4 3')+
            `<circle cx="${x}" cy="${y}" r="9" fill="#fff5e2" stroke="${orange}" stroke-width="2.5"/>`+pins+
            label(180,210,lon(Math.round(a))+'　·　'+lat(Math.round(b)),orange),
            caption:answered?'从一点移到另一点，比较经度和纬度各自的变化。':'图上方为北，右方为东。试着把橙圈移到题目给出的地点。'};
        }
      };
    }
  };

  // A meridional section. The viewing frame follows the Earth axis.
  // Declination varies with orbital longitude; daylight ignores refraction.
  const sunlight={
    key:'geo-sunlight',title:'四季光照与昼长',description:'改变公转位置与观测纬度，比较同一地点一年中的昼夜。',
    ids:[...ids('geo-checklist-3-page-6-','7a','7b','7c','7d','10a','10b'),
      ...ids('geo-exam-earth-page-6-',33,34,35),...ids('geography-map-review-',6,7,8,9),
      'geo-daily-sun-solstices','geo-daily-polar-contrast','geo-daily-season-change-table',
      'geo-daily-solstice-shadow-comparison','geo-daily-4-heat-zones-observations','js-upper-geo-environment-7'],
    setup(q,answered) {
      const byLetter=q.id.startsWith('geography-map-review-');
      const stages=byLetter?['A','B','C','D','A']:['春分','夏至','秋分','冬至','春分'];
      const start=({'geo-checklist-3-page-6-7b':90,'geo-checklist-3-page-6-7c':180,
        'geo-checklist-3-page-6-7d':270,'geo-daily-polar-contrast':90,
        'geo-daily-solstice-shadow-comparison':90,'js-upper-geo-environment-7':90,
        'geography-map-review-8':180,'geography-map-review-9':270})[q.id]||0;
      const latitude=({'geo-daily-polar-contrast':75,'geo-daily-solstice-shadow-comparison':34,
        'geography-map-review-8':40,'geography-map-review-9':75,'geo-daily-4-heat-zones-observations':-18})[q.id]??32;
      const cx=224,cy=100,r=78;
      const parallel=(phi,color,width=1,dash='')=>{
        const w=r*Math.cos(phi*rad),y=cy-r*Math.sin(phi*rad);
        return line(cx-w,y,cx+w,y,color,width,dash);
      };
      return {
        hint:'拖动地球上的红线选择纬度。播放时固定地轴视角，让阳光方向随季节变化。',
        controls:[{label:'公转进度',min:0,max:360,step:1,value:start,unit:'°'},
          {label:'观测纬度',min:-85,max:85,step:.5,value:latitude,format:lat}],
        duration:14000,
        drag:(x,y,[phase])=>[phase,Math.round(2*Math.asin(clamp((cy-y)/r,-Math.sin(85*rad),Math.sin(85*rad)))/rad)/2],
        frame:(t,[phase,phi]=[start,latitude])=>[(phase+360*t)%360,phi],
        draw([phase,phi]) {
          const delta=Math.asin(Math.sin(23.5*rad)*Math.sin(phase*rad));
          const daylight=Math.acos(clamp(-Math.tan(phi*rad)*Math.tan(delta),-1,1))/Math.PI;
          const j=Math.min(3,Math.floor(phase/90));
          const stage=phase%90===0?stages[phase/90]:stages[j]+' → '+stages[j+1];
          const globe=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="#294574"/>
            <g transform="rotate(${delta/rad} ${cx} ${cy})">
              <path d="M224 22a78 78 0 0 0 0 156Z" fill="#ffe4a1"/>
              <circle cx="50" cy="100" r="25" fill="#ffebad"/>
              <circle cx="50" cy="100" r="18" fill="#ffbc42"/>
              ${[-25,0,25].map(d=>`<path d="M83 ${100+d}h52m-6 -4 6 4-6 4" stroke="#df8e15" stroke-width="2.5" stroke-linejoin="round" fill="none"/>`).join('')}
              <circle cx="146" cy="100" r="4" fill="#f88519" stroke="#fff" stroke-width="1.5"/>
            </g>
            <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#456581" stroke-width="1.4"/>`;
          const bands=[66.5,23.5,0,-23.5,-66.5].map(a=>parallel(a,a===0?'#72abb3':'#80a5ac',1.4,a===0?'':'3 2')).join('');
          const scale=[['北',12],['0°',100],['南',181]].map(([s,y])=>label(327,y+5,s)).join('');
          const bar=label(28,209,'昼')+label(332,209,'夜')+
            `<rect x="48" y="196" width="264" height="13" fill="#294574"/><rect x="48" y="196" width="${264*daylight}" height="13" fill="#ffbf47"/>`+
            line(180,193,180,212,'#54899e',1.5);
          return {svg:globe+bands+parallel(phi,'#f64f58',3.6)+scale+bar+
              label(139,19,stage,ink,'middle',15)+label(135,182,lat(phi),'#bc2e3f','middle',15),
            caption:answered?'此纬度的白昼约 '+(daylight*24).toFixed(1)+' 小时。按理想球体估算，不计大气折射。':
              '橙点是太阳直射点。下方色条表示所选纬度一天中的昼夜比例，中线是 12 小时。'};
        }
      };
    }
  };
  // Each contour intersects A–B exactly where the profile reaches that elevation.
  const terrain={
    key:'geo-contours',title:'山坡上的等高线',description:'沿着 A—B 走一遍，观察等高线疏密与山坡起伏。',
    ids:['earth-3','geo-daily-equaldistance','geo-daily-terrain-types',
      'geo-textbook-terrain-reading-1','geo-textbook-terrain-reading-2',
      'geo-textbook-map-choice-1','geo-textbook-world-relief-1'],
    setup(q,answered) {
      const left=28,right=332,width=right-left;
      const colors=['#c8e8be','#a7d4a7','#f6df9e','#f6c77c','#f4a770','#da7957'];
      const marker=(x,y)=>`<circle cx="${x}" cy="${y}" r="5.5" fill="${orange}" stroke="white" stroke-width="2.5"/>`;
      return {
        hint:'拖动圆点沿 A—B 走。再移动山顶，看看哪边的线挤得更近。',
        controls:[{label:'行走进度',min:0,max:100,step:1,value:20,unit:'%'},
          {label:'山顶位置',min:22,max:78,step:1,value:66,unit:'%'}],
        duration:7500,
        frame:(t,[,peak]=[20,66])=>[100*t,peak],
        drag:(x,y,[,peak])=>[Math.round(clamp((x-left)/width*100,0,100)),peak],
        draw([progress,peak]) {
          const top=left+width*peak/100,x=left+width*progress/100;
          const ratio=progress<peak?progress/peak:(100-progress)/(100-peak);
          const y=205-ratio*76;
          const rings=colors.map((fill,i)=>{
            const f=(i+1)*100/650,l=left+(top-left)*f,h=right+(top-right)*f;
            return `<ellipse cx="${(l+h)/2}" cy="64" rx="${(h-l)/2}" ry="${54*(1-f)}" fill="${fill}" stroke="#826e45" stroke-width="1.15"/>`;
          }).join('');
          const lines=colors.map((color,i)=>{
            const f=(i+1)*100/650,v=205-76*f;
            return line(left+(top-left)*f,v,right+(top-right)*f,v,'#827045',1,'3 3');
          }).join('');
          const svg=label(12,16,'每圈相差 100 米',teal,'start')+label(348,16,'最高圈 600 米',teal,'end')+
            rings+line(left,64,right,64,ink,2,'5 3')+label(15,69,'A')+label(345,69,'B')+
            `<path d="M${left} 205 L${top} 129 L${right} 205 Z" fill="#cde7c6" stroke="#387c67" stroke-width="2" stroke-linejoin="round"/>`+
            lines+label(15,210,'A')+label(345,210,'B')+line(x,64,x,y,orange,1.8,'4 3')+marker(x,64)+marker(x,y);
          return {svg,caption:answered?'这里采用一座峰顶海拔 650 米的示例山。沿线位置相同处，两个红点上下对齐。':
              '上面从空中往下看，下面沿 A—B 展开。红点是同一位置，下方的高度经过放大。'};
        }
      };
    }
  };

  const zoom={
    key:'geo-zoom',title:'地图放大镜',description:'同一个窗口里缩放校园地图，对比可见范围与地图细节。',
    ids:['geo-checklist-4-page-8-6b','geo-exam-earth-page-6-22','geo-exam-earth-page-6-38-1',
      'geo-classroom-map-worksheets-9','geo-classroom-map-worksheets-14','geo-map-terrain-scenarios-2',
      'mid26-tinghu-geography-13'],
    setup(q,answered,uid) {
      const clip=uid+'-campus';
      const roads='M0 45H360M0 139H360M43 0V220M148 0V220M212 0V220M316 0V220M0 212L360 78';
      const town=`<rect width="360" height="220" fill="#f9f0d7"/>
        <path d="M0 58 C100 70 34 163 156 159S251 125 360 174" fill="none" stroke="#82d6ed" stroke-width="21"/>
        <path d="M22 24H101V82Q88 49 22 55ZM234 19H303V100H234ZM232 181Q280 143 310 191Z" fill="#a0d7a4"/>
        <path d="${roads}" stroke="#d6cabc" stroke-width="8" fill="none"/>
        <path d="${roads}" stroke="white" stroke-width="6" fill="none"/>
        <g fill="#d8b5a4"><path d="M111 58h21v14h-21z M115 89h14v28h-14z M227 66h12v29h-12z M251 56h37v11h-37z M62 89h8v24h-8z M256 75h28v16h-28z M159 63h38v11h-38z M64 161h23v12h-23z"/></g>
        <rect x="153" y="82" width="54" height="52" rx="5" fill="#98cfac" stroke="#5aab8b" stroke-width="1.2"/>`;
      const school=`<path d="M154 108H205M175 83V133M184 83V133" stroke="white" stroke-width="2"/>
        <g fill="#d8815a" stroke="#b16840" stroke-width=".5"><rect x="157" y="88" width="14" height="6" rx="1"/><rect x="157" y="98" width="14" height="6" rx="1"/><rect x="157" y="112" width="14" height="15" rx="1"/></g>
        <rect x="188" y="88" width="15" height="34" rx="7.5" fill="#8ec690" stroke="#ea8d6e" stroke-width="3"/>
        <path d="M189 105h13" stroke="white" stroke-width=".7"/>
        <circle cx="195.5" cy="105" r="3" stroke="white" stroke-width=".6" fill="none"/>
        <g fill="#388462"><circle cx="179.5" cy="90" r="2"/><circle cx="179.5" cy="97" r="2"/><circle cx="179.5" cy="119" r="2"/><circle cx="179.5" cy="126" r="2"/></g>`;
      return {
        hint:'缩放这张模拟地图，注意同样长的黑白线段代表多少米。',
        controls:[{label:'放大倍数',min:1,max:4,step:.1,value:1,unit:' 倍'}],
        duration:8000,
        frame:t=>[1+3*Math.sin(t*Math.PI)**2],
        draw([k]) {
          const svg=`<defs><clipPath id="${clip}"><rect x="9" y="9" width="342" height="202" rx="12"/></clipPath></defs>
            <g clip-path="url(#${clip})"><g transform="translate(180 110) scale(${k}) translate(-180 -110)">
              ${town}<g opacity="${clamp((k-1.2)*1.5,0,1)}">${school}</g></g></g>
            <rect x="9" y="9" width="342" height="202" rx="12" fill="none" stroke="#a2c3cb" stroke-width="1.5"/>
            <path d="M180 111c-3-5-11-11-11-18a11 11 0 1 1 22 0c0 7-8 13-11 18Z" fill="${orange}" stroke="white" stroke-width="2"/>
            <circle cx="180" cy="93" r="4" fill="white"/>
            <rect x="19" y="19" width="78" height="26" rx="8" fill="#fff" fill-opacity=".96"/>
            <rect x="19" y="167" width="103" height="35" rx="7" fill="#fff"/>
            <path d="M30 194v-4h80v4Z" fill="#fff" stroke="${ink}" stroke-width="1"/><path d="M30 192h20m20 0h20" stroke="${ink}" stroke-width="4"/>`+
            label(58,37,'校园示意')+label(70,184,Math.round(400/k)+' 米');
          return {svg,caption:answered?'同样长的线段代表的实地距离越短，比例尺就越大。':'红色图钉固定在校园里。观察河流、道路和操场，哪些细节能看清？'};
        }
      };
    }
  };
  return [grid,sunlight,terrain,zoom];
})();
