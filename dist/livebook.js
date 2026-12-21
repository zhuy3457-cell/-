// Original, self-contained demonstrations. Only explicit outbound links load Livebook.
const livebook = (() => {
  const names = {chinese:'语文',history:'历史',math:'数学',geography:'地理',english:'英语'};
  const entries = [
    ['math','fufu','有理数的乘法','rational','rational-numbers','让两个负数相乘，得到 12。',[['因数 a',-4,4,-3],['因数 b',-4,4,2]],(a,b)=>a<0&&a*b===12],
    ['math','zhankai','正方体展开图','math-observe-abstract-5-1','geometry','选中折起后和 A 相对的面。',[['选面 B 至 F',1,5,1]],n=>n===3],
    ['geography','latlon','经纬网定位','geo-review-earth','geo-textbook-globe','把观测站移到东经 120°、北纬 30°。',[['经度（西负东正）',-150,150,60,30],['纬度（南负北正）',-60,60,-30,15]],(x,y)=>x===120&&y===30],
    ['geography','revolution','地球公转与四季','geo-daily-3','geo-textbook-motion geo-review-motion','找到淮安一年中白昼最长的节气。',[['节气',0,3,0]],n=>n===1],
    ['geography','mapread','比例尺与方向','geo-map-terrain-scenarios','geo-textbook-map-reading geo-review-maps','从学校向东到车站，图上量得 3 厘米，选一个比例尺使实际距离为 6 千米。',[['比例尺分母（万）',5,40,10,5]],n=>n===20],
    ['geography','contour','等高线与坡度','geo-daily-5','geo-textbook-terrain-reading geo-review-maps','保持等高距不变，让山的东坡达到图中最陡的状态。',[['山顶向东偏移',0,20,5]],n=>n===20],
    ['geography','sandwater','海陆升温差异','geo-review-weather','geo-textbook-temperature js-upper-geo-environment','给等质量的沙和水均匀加热，观察温差何时达到 8 ℃。',[['加热时间（分钟）',0,10,2]],n=>n===8],
    ['geography','tempcurve','气温年变化曲线','geo-temperature-year-range','geo-textbook-temperature geo-review-weather','找出月平均气温最低的月份，点检查后看年较差的算法。',[['月份',1,12,7]],n=>n===1],
    ['geography','raincol','月降水量柱状图','geo-textbook-rainfall','geo-review-weather','找到降水量最大的月份。',[['月份',1,12,3]],n=>n===8],
    ['english','u3school','My School · 校园方位','classroom-u3-school-writing','unit-3 daily english-grammar-day6','把图书馆放在教学楼和花园之间。',[['图书馆的位置',0,2,0]],n=>n===1],
    ['english','u6timo','My Day · 一天的作息','english-grammar-day9','unit-4 present','选择正确的词，说出每天早上七点吃早饭。',[['选择时间介词',0,2,1]],n=>n===0],
    ['english','u7birthday','Birthdays · 生日邀请','prepositions','english-grammar-day9','邀请朋友周六参加生日会，选对星期前的介词。',[['选择时间介词',0,2,0]],n=>n===2]
  ].map(([subject,id,title,topic,also,task,controls,check])=>({
    subject,id,title,topic,keys:[topic,...also.split(' ')],task,controls,check,
    url:'https://livebook.derekfuture.club/'+subject+'/pep/grade-7-vol-1#live='+id
  }));
  const range=n=>Array.from({length:n},(_,i)=>i);
  const ink='#302960', teal='#087669', purple='#6545ce', light='#d6d4ea';
  const line=(x,y,u,v,c=light,w=1)=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="${w}"/>`;
  const dot=(x,y,r=5,c=teal)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const label=(x,y,t,c=ink,size=14)=>`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" text-anchor="middle" font-weight="600">${t}</text>`;
  const tile=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${c}"/>`;
  const list=(n,fn)=>range(n).map(fn).join('');
  const letters='ABCDEF', seasons=['春分','夏至','秋分','冬至'], prep=['at','in','on'];
  function plot(id,[a,b]){
    let g='',note='',values=[a,b];
    if(id==='fufu'){
      const p=a*b,x=190+p*10,fmt=n=>n<0?'('+n+')':n;
      g=label(190,43,fmt(a)+' × '+fmt(b)+' = '+p,purple,25)+line(20,109,360,109,ink,2)+
        list(33,i=>line(30+i*10,109,30+i*10,i%4?114:119,ink)+(i%4?'':label(30+i*10,138,i-16)))+
        line(190,99,x,99,teal,4)+dot(x,99,6)+label(x,83,p,teal,16);
      note=!p?'有一个因数为 0，积就是 0。':(p>0?'同号得正':'异号得负')+'，再把两个因数的绝对值相乘。';
    } else if(id==='zhankai'){
      const pos=[[1,1],[0,1],[2,1],[3,1],[1,0],[1,2]];
      g=pos.map(([x,y],i)=>tile(80+x*55,5+y*55,53,53,i===a?teal:i?'#e0dafb':purple)+label(106+x*55,38+y*55,letters[i],i===a||!i?'white':ink,20)).join('');
      values=[letters[a]];
      note='以 A 为底面想象折叠。与 A 共边的四个面都会立起来。';
    } else if(id==='latlon'){
      const coord=(n,p,m)=>Math.abs(n)+'°'+(n>0?p:n<0?m:'');
      values=[coord(a,'E','W'),coord(b,'N','S')];
      const x=190+a*.95,y=86-b;
      g=list(11,i=>line(47.5+i*28.5,26,47.5+i*28.5,146,i===5?ink:light)+(i%2?label(47.5+i*28.5,165,coord((i-5)*30,'E','W'),ink,12):''))+
        list(5,i=>line(47.5,26+i*30,332.5,26+i*30,i===2?ink:light)+label(24,30+i*30,coord(60-i*30,'N','S'),ink,11))+
        line(x,26,x,146,purple,2)+line(47.5,y,332.5,y,teal,2)+dot(x,y,6);
      note='这幅图上，经线竖直，纬线水平。赤道以北为北纬，本初子午线向东至 180° 为东经。';
    } else if(id==='revolution'){
      values=[seasons[a]];
      g='<ellipse cx="190" cy="88" rx="120" ry="60" stroke="#c9c1eb" stroke-width="2" fill="none"/>'+dot(190,88,22,'#ffbc46')+label(190,93,'日')+
        [[190,28],[70,88],[190,148],[310,88]].map(([x,y],i)=>dot(x,y,15,i===a?teal:'#c4c6ec')+line(x-9,y+20,x+9,y-20,ink,2)+label(x+((i===1)?-40:40),y+5,seasons[i],i===a?teal:ink)).join('');
      note='地轴上端指北，倾斜方向保持不变。'+['太阳直射赤道，昼夜近乎等长。','太阳直射北回归线，淮安昼长夜短。','太阳直射赤道，昼夜近乎等长。','太阳直射南回归线，淮安昼短夜长。'][a];
    } else if(id==='mapread'){
      g=label(190,36,'1 ∶ '+a+'0000',purple,20)+line(70,94,310,94,teal,3)+list(4,i=>line(70+i*80,86,70+i*80,102,teal,2)+label(70+i*80,124,i+' cm'))+label(70,77,'学校')+label(310,77,'车站')+label(344,36,'北 ↑')+label(190,154,'向东 '+a*3/10+' km',teal,18);
      note='图上 1 厘米表示实际 '+a+' 万厘米，也就是 '+a/10+' 千米。';
    } else if(id==='contour'){
      g=list(4,i=>`<ellipse cx="${164+a*i}" cy="87" rx="${128-i*32}" ry="${77-i*20}" fill="${['#d2efe8','#ade2d6','#76c8bc','#38988e'][i]}" stroke="#087669"/>`+label(164+a*i,21+i*20,100*(i+1),i===3?'white':ink,11))+label(325,25,'北 ↑')+label(329,92,'东 →')+label(327,152,'单位 m',ink,12);
      note='等高距为 100 米。同一张图上，等高线越密，相同高度差对应的水平距离越短，坡越陡。';
    } else if(id==='sandwater'){
      g=label(190,23,'模拟数据 · 初温 20 ℃')+list(2,i=>{
        const h=a*(i?2:6),x=79+i*137;
        return tile(x,43,86,90,'#e7e7f4')+tile(x,103-h,86,30+h,i?'#85cbee':'#f8c581')+label(x+43,122,(20+h/4)+' ℃')+label(x+43,155,i?'水':'沙');
      });
      note='温差 '+a+' ℃。假设两者每分钟吸收相同热量，忽略散热。水的比热容更大，升温更慢。';
    } else if(id==='tempcurve'||id==='raincol'){
      const rain=id==='raincol',data=rain?[14,21,32,43,69,105,143,166,88,47,29,16]:[-2,1,7,14,20,24,28,27,22,15,8,2];
      const x=i=>48+i*28,y=v=>rain?140-v*.68:120-v*3.4,unit=rain?'mm':'℃';
      values=[a+' 月'];
      g=label(24,16,unit)+[0,1,2,3].map(i=>line(34,y(i*(rain?60:10)),367,y(i*(rain?60:10)))+label(17,y(i*(rain?60:10))+4,i*(rain?60:10),ink,11)).join('')+
        data.map((v,i)=>rain?tile(x(i)-9,y(v),18,140-y(v),a===i+1?purple:'#78c9be'):i?line(x(i-1),y(data[i-1]),x(i),y(v),teal,2):'').join('')+
        data.map((v,i)=>label(x(i),160,i+1,a===i+1?purple:ink,12)+(rain?'':dot(x(i),y(v),a===i+1?6:3,a===i+1?purple:teal))+(a===i+1?label(x(i),y(v)-10,v,purple):'')).join('');
      note='模拟数据 · '+a+' 月'+(rain?'降水量 ':'平均气温 ')+data[a-1]+' '+unit+'。'+(rain?'柱越高，降水量越大。':'年较差 = 最高月均温 − 最低月均温。');
    } else if(id==='u3school'){
      const blocks=['Classrooms','Garden'];
      blocks.splice(a,0,'Library');
      values=[['左','中','右'][a]];
      g=blocks.map((name,i)=>tile(10+i*122,32,116,70,i===a?teal:'#e1dcfa')+label(68+i*122,72,name,i===a?'white':ink)).join('')+label(190,135,['to the left of the classrooms','between the classrooms and the garden','to the right of the garden'][a],purple,15);
      note='The library is '+['to the left of the classrooms.','between the classrooms and the garden.','to the right of the garden.'][a];
    } else {
      const birthday=id==='u7birthday';
      values=[prep[a]];
      g=label(190,37,birthday?'You’re invited!':'I have breakfast',ink,20)+label(190,76,prep[a]+(birthday?' Saturday':' seven every morning'),purple,22)+prep.map((p,i)=>tile(53+i*95,108,84,42,i===a?teal:'#e4dffa')+label(95+i*95,135,p,i===a?'white':ink,18)).join('');
      note='试填句子，点「检查」核对。at 常用于具体时刻，in 常用于月份，on 常用于星期。';
    }
    return {g,note,values};
  }
  function drawing(e,v){
    const {g,note,values}=plot(e.id,v);
    return '<svg viewBox="0 0 380 175" role="img" aria-label="'+esc(e.title+'。'+values.slice(0,v.length).join('，')+'。'+note)+'">'+g+'</svg><p>'+note+'</p>';
  }
  function entry(subject=''){
    if(subject&&!Object.hasOwn(names,subject))return '';
    const count=entries.concat(humanities.sheets).filter(e=>!subject||e.subject===subject).length;
    return '<a class="pack-entry lb-entry" href="#livebook'+(subject?'/'+subject:'')+'"><span class="subject-icon violet">'+icon('book')+'</span><span><strong>互动课本</strong><small>'+(names[subject]||'语文 · 历史 · 数学 · 地理 · 英语')+'　'+count+' 个活页，动手试完再练题</small></span><span class="pack-entry-label">打开 ›</span></a>';
  }
  function links(key){
    return humanities.links(key)+entries.filter(e=>e.keys.includes(key)).map(e=>'<a class="crumb lb-link" href="#livebook/'+e.id+'">互动 · '+e.title+' ›</a>').join('');
  }
  function page(key,unit){
    const sheet=humanities.sheets.find(s=>s.key===key);
    if(sheet)return humanities.page(sheet);
    const e=entries.find(o=>o.id===key);
    if(!e){
      const current=Object.hasOwn(names,key)?key:'';
      return pageHead('互动课本','七年级上册 · 站内活动可以离线使用，原版拓展需联网。',homeLink)+
        '<nav class="lb-tabs" aria-label="选择学科">'+Object.entries({'':'全部',...names}).map(([id,name])=>'<a href="#livebook'+(id?'/'+id:'')+'" '+(id===current?'aria-current="page"':'')+'>'+name+'</a>').join('')+'</nav>'+
        humanities.index(current,unit)+'<div class="lb-grid">'+entries.filter(o=>!current||o.subject===current).map(o=>{
          const v=o.controls.map(c=>c[3]);
          return '<a class="lb-card" href="#livebook/'+o.id+'"><svg aria-hidden="true" viewBox="0 0 380 175">'+plot(o.id,v).g+'</svg><small>'+names[o.subject]+'</small><strong>'+o.title+' ›</strong></a>';
        }).join('')+'</div>';
    }
    const v=e.controls.map(c=>c[3]), t=topicByKey.get(e.topic);
    const next=entries[(entries.indexOf(e)+1)%entries.length];
    return pageHead(e.title,'七上 · '+names[e.subject]+' · 苏学互动演示','<a class="crumb" href="#livebook">全部活页</a>')+
      '<section class="lb-panel" data-sheet="'+e.id+'"><h2>'+e.task+'</h2><div class="lb-stage"><div class="lb-art">'+drawing(e,v)+'</div><div class="lb-tools">'+
      e.controls.map(([name,min,max,value,step=1],i)=>'<label>'+name+'<output>'+plot(e.id,v).values[i]+'</output><input type="range" min="'+min+'" max="'+max+'" value="'+value+'" step="'+step+'" aria-label="'+name+'" aria-valuetext="'+plot(e.id,v).values[i]+'"></label>').join('')+
      '<div class="actions"><button type="button" class="btn primary" data-lb="check">检查</button><button type="button" class="btn secondary" data-lb="reset">重置</button></div><p role="status" class="lb-status"></p></div></div></section>'+
      '<section class="lb-follow"><h2>配套练习 · '+esc(t.title)+'</h2><div class="actions">'+startButton('topic/'+e.topic,'进入练习','primary','pencil','#livebook/'+e.id)+lessonLink(t.key)+'<a class="btn secondary" href="#livebook/'+next.id+'">下一页 · '+next.title+'</a></div></section>'+
      '<p class="lb-credit">拓展资源　<a target="_blank" rel="noopener noreferrer" href="'+e.url+'">打开原版活页 ↗</a>（需联网）<br>活页课本 © 2026 derekfuture · 人教版七上 · <a target="_blank" rel="noopener noreferrer" href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans">CC BY-NC-SA 4.0</a></p>';
  }
  function update(el,action){
    const panel=el.closest('[data-sheet]');
    if(!panel)return;
    const e=entries.find(o=>o.id===panel.dataset.sheet);
    const inputs=[...panel.querySelectorAll('input')];
    if(action==='reset') inputs.forEach((input,i)=>input.value=e.controls[i][3]);
    const v=inputs.map(input=>Number(input.value));
    const values=plot(e.id,v).values;
    inputs.forEach((input,i)=>{
      input.previousElementSibling.textContent=values[i];
      input.setAttribute('aria-valuetext',values[i]);
    });
    panel.querySelector('.lb-art').innerHTML=drawing(e,v);
    panel.querySelector('.lb-status').textContent=action!=='check'?'':e.check(...v)?
      '答对了！'+({tempcurve:'28 − (−2) = 30 ℃。',zhankai:'A 和 D 相对，B 和 C 相对，E 和 F 相对。',raincol:'8 月降水量为 166 mm。'}[e.id]||'可以进入配套练习了。'):'再试一次，注意图下方的提示。';
  }
  return {entries,plot,entry,links,page,update};
})();
