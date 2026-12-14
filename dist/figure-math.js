// The two positions are relative to the shared ray OA (first set) or OC (second set).
const angleTopic = {
  key:'math-angle-lab',term:'上',title:'角平分线与射线位置',
  description:'拖动射线，比较同侧与异侧，练习一条或两条角平分线的分类讨论。',
  questions:[{
    prompt:'∠AOB＝50°，∠AOC＝70°。OB、OC 在直线 OA 的同一侧，OD 平分 ∠BOC。求 ∠AOD 的度数，只填数字。',
    correct:'60',level:'standard',
    explanation:'OB 在 ∠AOC 内，∠BOC＝70°−50°＝20°。OD 平分它，所以 ∠AOD＝50°＋10°＝60°。'
  },{
    prompt:'∠AOB＝50°，∠AOC＝70°，OD 平分 ∠BOC。若不限定 OB、OC 相对直线 OA 的位置，∠AOD 有哪些可能的度数？',
    correct:'10° 和 60°',options:['只有 60°','20° 和 120°','10° 和 60°','只有 10°'],level:'challenge',
    explanation:'同侧时先求差再平分，∠AOD＝50°＋(70°−50°)÷2＝60°。异侧时 ∠BOC＝120°，∠BOD＝60°，OA 在 ∠BOD 内，所以 ∠AOD＝60°−50°＝10°。'
  },{
    prompt:'∠AOB 和 ∠AOC 的度数分别为 m、n，0＜m＜n＜90，OD 平分 ∠BOC。OB、OC 相对直线 OA 同侧、异侧时，∠AOD 的度数依次为哪一组？',
    options:['(n−m)/2，(m+n)/2','(m+n)/2，(n−m)/2','m+n，n−m','n−m，m+n'],correct:'(m+n)/2，(n−m)/2',level:'challenge',
    explanation:'同侧时从 OB 向 OC 走一半，得 m＋(n−m)/2＝(m+n)/2。异侧时两角相加小于 180°，从 OB 跨过 OA 后还走了 (m+n)/2−m＝(n−m)/2。'
  },{
    prompt:'∠AOC＝70°，∠BOC＝40°。OA、OB 在直线 OC 的两侧，OE、OF 分别平分 ∠AOC、∠BOC。求 ∠EOF 的度数，只填数字。',
    correct:'55',level:'standard',
    explanation:'∠EOC＝70°÷2＝35°，∠COF＝40°÷2＝20°。两条平分线在直线 OC 两侧，所以 ∠EOF＝35°＋20°＝55°。'
  },{
    prompt:'∠AOC＝70°，∠BOC＝40°，OE、OF 分别平分 ∠AOC、∠BOC。若不限定 OA、OB 相对直线 OC 的位置，∠EOF 有哪些可能的度数？',
    options:['15° 和 55°','只有 55°','30° 和 110°','只有 15°'],correct:'15° 和 55°',level:'challenge',
    explanation:'∠EOC＝35°，∠FOC＝20°。若 OE、OF 在直线 OC 两侧，∠EOF＝35°＋20°＝55°。若在同一侧，∠EOF＝35°−20°＝15°。'
  },{
    prompt:'∠AOC 和 ∠BOC 的度数分别为 x、y，0＜y＜x＜180。OE、OF 分别平分 ∠AOC、∠BOC。OA、OB 相对直线 OC 同侧、异侧时，∠EOF 的度数依次为哪一组？',
    correct:'(x−y)/2，(x+y)/2',options:['x−y，x+y','(x+y)/2，(x−y)/2','x+y，x−y','(x−y)/2，(x+y)/2'],level:'challenge',
    explanation:'两条平分线与 OC 所成的角分别为 x/2、y/2。同侧时取差，异侧时取和。因为 x、y 都小于 180，所以两半角相加仍小于 180°。'
  }].map((q,i)=>({options:null,...q,id:'angle-lab-'+(i+1),subject:'math',topic:'math-angle-lab'}))
};
subjects.find(s=>s.id==='math').topics.push(angleTopic);
lessonByTopic.set(angleTopic.key,[
  '角平分线从顶点出发，把一个角分成两个相等的角。先找两角的公共边，再判断另外两条边在它的同侧还是异侧。',
  '已知度数未必能确定射线的位置。题目没有指定方位时，画出另一种摆法，再判断半角应当相加还是相减。',
  '∠AOB＝80°，∠AOC＝30°，OB、OC 在直线 OA 的同一侧，OD 平分 ∠BOC。求 ∠AOD。',
  '55°。','∠BOC＝80°−30°＝50°，∠COD＝25°。从 OA 到 OD 要经过 OC，所以 ∠AOD＝30°＋25°。'
]);

const mathFigures = (()=>{
  const rad = Math.PI/180;
  const blue='#2568bd',violet='#8047b4',teal='#048473',amber='#c05a22';
  function sketch(rays,arcs,moving,[ox,oy,scale]) {
    const point = (angle,r)=>[r*Math.cos(angle*rad),-r*Math.sin(angle*rad)];
    const at=(a,r)=>point(a,r).map((v,i)=>(i?oy:ox)+scale*v);
    const origin=ox+' '+oy;
    let svg='',labels='';
    for(const [a,b,r,col] of arcs){
      const from=at(a,r), to=at(b,r);
      svg+='<path d="M'+origin+' L'+from+' A'+scale*r+' '+scale*r+' 0 0 '+(a>b?1:0)+' '+to+'Z" fill="'+col+'" opacity=".11"/>'+
        '<path d="M'+from+' A'+scale*r+' '+scale*r+' 0 0 '+(a>b?1:0)+' '+to+'" fill="none" stroke="'+col+'" stroke-width="1.7"/>';
    }
    const label=(name,x,y,c)=>'<text x="'+x+'" y="'+(y+5)+'" fill="'+c+'" font-weight="700" font-size="16" text-anchor="middle" paint-order="stroke" stroke="#f8fcff" stroke-width="4">'+name+'</text>';
    for(const [name,a,c,r=140] of rays){
      const [x,y]=at(a,r);
      svg+='<path d="M'+origin+' L'+x+' '+y+'" stroke="'+c+'" stroke-width="2.5" stroke-linecap="round" '+(c===violet?'stroke-dasharray="6 4"':'')+'/>';
      if(name===moving) svg+='<circle cx="'+x+'" cy="'+y+'" r="13" fill="'+c+'" opacity=".16"/><circle cx="'+x+'" cy="'+y+'" r="6.5" fill="'+c+'" stroke="white" stroke-width="2"/>';
      labels+=label(name,...at(a,r+18/scale),c);
    }
    return {svg:svg+'<circle cx="'+ox+'" cy="'+oy+'" r="4" fill="#284563"/>'+labels+label('O',ox-9,oy+13,'#284563'),ox,oy};
  }
  function setup(q,answered){
    const index=Number(q.id.split('-').pop());
    const two=index>3, symbolic=index%3===0, fixed=index%3===1;
    const value=two?40:50, side=two?1:0;
    const controls=[{label:two?'∠BOC':'∠AOB',min:20,max:55,value,step:1,unit:'°'},
      {label:'∠AOC',min:65,max:89,value:70,step:1,unit:'°'}];
    if(!fixed) controls.push({label:'位置',labels:['同侧','异侧'],min:0,max:1,step:1,value:side});
    function layout([v,n,s=side]){
      const b=two ? n+(s?v:-v) : v, c=two||!s?n:-n;
      const rays=[['A',0,blue],['B',b,teal],['C',c,amber]];
      if(two) rays.push(['E',n/2,violet,83],['F',(n+b)/2,violet,115]);
      else rays.push(['D',(b+c)/2,violet,s?86:106]);
      const arcs=two?[[0,n,48,blue],[n,b,65,teal]]:[[0,b,48,teal],[0,c,62,amber]];
      if(answered) arcs.push([two?n/2:0,(b+c)/2,76,violet]);
      // Keep O still throughout a drag, reserving space for the extreme positions.
      const origin=!s?[101,186,1]:two?[164,186,1]:[126,104,.64];
      return sketch(rays,arcs,'B',origin);
    }
    return {
      hint:'拖绿点 B 或调节两个角度。紫色虚线是角平分线。'+(fixed?'':'切换位置，比较两种画法。'),
      controls, duration:fixed?5200:8400,
      frame(t,[initial,n,s]=controls.map(c=>c.value)){
        const target=initial<36?55:20;
        const v=Math.round(initial+(target-initial)*Math.sin(Math.PI*t*(fixed?1:2))**2);
        return fixed?[v,n]:[v,n,t<.5?s:1-s];
      },
      drag(x,y,values){
        const {ox,oy}=layout(values), a=Math.atan2(Math.max(0,oy-y),x-ox)/rad;
        return [two?((values[2]??side)?a-values[1]:values[1]-a):a,...values.slice(1)];
      },
      draw(values){
        const [v,n,s=side]=values;
        const base=two?'OA、OB 在 OC '+(s?'两侧':'同侧'):'OB、OC 在 OA '+(s?'两侧':'同侧');
        const given=symbolic?('示例 '+(two?'x＝'+n+'，y＝':'n＝'+n+'，m＝')+v):
          (v===value && n===70?'原题角度':'试验值，作答请用原题数据');
        const result=two?(n+(s?v:-v))/2:(n+(s?-v:v))/2;
        return {svg:layout(values).svg,caption:base+' · '+given+(answered?' · 当前 ∠'+(two?'EOF':'AOD')+'＝'+result+'°':'')};
      }
    };
  }
  function rotating(q,answered){
    const pair=q.id==='hard-math-moving-bisectors', stage=q.id==='cal-geometry-split-corner';
    const value=pair?42:stage?20:90;
    function layout(a){
      return sketch(stage?[['A',0,blue],['B',108,amber],['C',54,violet],['D',a,teal,114]]:
        [['A',0,blue],['B',180,amber],['C',a,teal],...(pair?[['D',a/2,violet,106],['E',90+a/2,violet,106]]:[])],
        stage?[[0,54,52,blue],[54,108,52,amber],[0,a,34,teal]]:[[0,a,49,blue],[a,180,49,amber]],stage?'D':'C',stage?[112,186,1]:[180,186,1]);
    }
    const min=stage?8:pair?42:12,max=stage?46:pair?156:168;
    return {hint:'拖动绿点改变射线方向，作答以题干为准。',duration:6200,
      controls:[{label:stage?'∠AOD':'∠AOC',value,min,max,step:1,unit:'°'}],
      drag(x,y,[a]){const {ox,oy}=layout(a);return [Math.atan2(Math.max(0,oy-y),x-ox)/rad];},
      frame(t){return [Math.round(value+(max-value)*t)];},
      draw([a]){return {svg:layout(a).svg,caption:stage?'OC 始终平分 ∠AOB'+(answered?' · 当前 ∠DOC＝'+(54-a)+'°':''):
        pair?'OC 已转过 '+(a-42)+'°，OD、OE 跟随转动'+(answered?' · ∠DOE＝90°':''):'当前 ∠COB＝'+(180-a)+'°，试着检验题设关系'};}
    };
  }
  return [
    {key:'angle-one',title:'一条角平分线',description:'改变 OB 的方向，观察 OD 如何平分 ∠BOC。',ids:angleTopic.questions.slice(0,3).map(q=>q.id),setup},
    {key:'angle-two',title:'两条角平分线',description:'以 OC 为公共边，比较两条平分线的夹角。',ids:angleTopic.questions.slice(3).map(q=>q.id),setup},
    {key:'angle-turn',title:'射线旋转',description:'转动射线，观察平角与相邻角的关系。',ids:['hard-math-moving-bisectors','match-equation-property-supplementary','cal-geometry-split-corner'],setup:rotating}
  ];
})();
