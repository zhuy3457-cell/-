// Small ink-and-wash botanical studies. No shared IDs, network assets or timers.
function gardenName(kind) {
  return ['向日葵','铃兰','郁金香','雏菊','薰衣草','蓝星花','虞美人'][kind] || '向日葵';
}
function gardenPlant(kind,stage) {
  const pots=[
    ['#f9ad82','#cf6f59','#ffe0aa','#8b5743'], ['#a4bfee','#718fca','#e6edff','#435f91'],
    ['#81cebe','#50a895','#d4f5dd','#316b63'], ['#ffd483','#e49a55','#fff1c8','#926035'],
    ['#cabaed','#9a83cc','#f1eaff','#665590'], ['#efabc2','#d37895','#ffe3df','#8d506e'],
    ['#98cbdc','#579cb8','#daf5f4','#3c687f']
  ];
  const i=Number.isInteger(kind) && pots[kind]?kind:0;
  const [glaze,shade,light,ink]=pots[i];
  const path=(d,c,s='none',w=1.6)=>`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
  const line=(d,s,w=1.5)=>path(d,'none',s,w);
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const move=(x,y,a,k,body)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${body}</g>`;
  const ring=(n,render)=>Array.from({length:n},(_,j)=>`<g transform="rotate(${j*360/n})">${render(j)}</g>`).join('');
  const green='#36705d',deep='#316454',sage='#75b884',lime='#b8db89',ivory='#fff9e9';
  const stem=(d,w=3.6)=>line(d,deep,w)+line(d,'#8cbc78',w*.46);
  const leaf=(x,y,a,k,bright=false)=>move(x,y,a,k,
    path('M0 0C-16-4-11-20 0-29C2-20 16-8 0 0Z',bright?lime:sage,green)+
    path('M0-1Q-2-12 0-25Q-15-4 0-1',bright?'#8ebe69':'#519872')+
    line('M0-1Q-2-12 0-20M-1-9L3-14','#e3f5b0',1.4));
  const blade=(x,y,a,k,bright=false)=>move(x,y,a,k,
    path('M0 0C-12-9-8-31-1-47C0-30 13-10 0 0Z',bright?'#99ca7f':'#64ab87',green)+
    path('M0-2Q2-9-1-36Q-10-10 0-2',bright?'#6cb06d':'#458e70')+
    line('M0-4Q-2-17-1-30','#d2e7a3',1.2));
  const bud=(x,y,a,k,c)=>move(x,y,a,k,
    path('M0 2C-8 0-10-11-1-17C8-14 11-1 0 2Z',c,deep)+
    line('M-4-7Q-5-10-2-12',ivory,1.9)+
    path('M0 3Q-8 1-9-9Q-3-7-1-4L2-8L3-4L8-8Q7 2 0 3Z',sage,green,1.4));
  const star=(x,y,k)=>move(x,y,0,k,path('M0-7Q1-1 6 0Q1 1 0 7Q-1 1-6 0Q-1-1 0-7Z','#ffd16b','#cb833b',1.2));
  const potBase=`<ellipse cx="48" cy="108" rx="31" ry="4.4" fill="#35617c" opacity=".14"/>`+
    path('M25 80L31 104Q32 110 48 110T65 104L71 80Z',glaze,ink,2)+
    path('M27 84L68 84L64 103Q62 109 43 108Q59 106 59 90Q37 91 28 88Z',shade)+
    line('M32 91l2 9',light,3.6)+
    path('M22 79C22 71 74 71 74 79V84C74 91 22 91 22 84Z',light,ink,2)+
    `<ellipse cx="48" cy="79" rx="24" ry="4.4" stroke="${ink}" stroke-width="1.2" fill="#815641"/>`+
    path('M27 79Q41 72 69 79Q53 77 27 79','#b97b54')+
    line('M32 79l2 .4m23-1l2-.5m3 2l1-.4','#e6b587',1.5);
  const rim=path('M22 79C22 85 74 85 74 79V84C74 91 22 91 22 84Z',light,ink,1.8)+
    path('M60 84L73 81V84Q71 86 60 87Z',glaze)+line('M27 84l6 .8','#fffdf4',2.3);
  const motif=move(48,99,0,1,dot(-8,0,1.4,ivory)+dot(8,0,1.4,ivory)+
    (i%2 ? path('M0 5C-11-2-3-8 0-3C3-8 11-2 0 5',ivory) :
    ring(5,()=>dot(0,-3,2.3,ivory))+dot(0,0,2,'#f3a445')));
  const marker=move(49,81,10,1,
    path('M-2 1V-19H2V1Z','#dbaa72','#896247')+
    path('M-11-34H11Q16-34 16-30V-19Q16-15 11-15H-11Q-16-15-16-19V-30Q-16-34-11-34Z',ivory,ink,1.8)+
    path('M0-19C-14-27-4-33 0-27C4-33 14-27 0-19',glaze,shade,1.3));
  const sprout=()=>stem('M48 82Q46 70 49 59')+leaf(48,60,-26,.54,true)+
    leaf(48,70,-60,.95)+leaf(48,65,46,.91,true)+star(25,43,.66);
  function sunflower(open) {
    const head=open?move(51,31,-9,1,
      ring(12,()=>path('M-5-8Q-11-18 0-25Q9-18 5-8Z','#fbb138','#af6126',1.25))+
      move(0,0,15,1,ring(12,j=>path('M-4-8Q-9-18 0-24Q9-17 4-8Z',j%3?'#ffda52':'#ffe984','#d58a25',1.2)))+
      dot(0,0,12,'#814932')+dot(-1,-1,9.5,'#ac6236')+
      ring(8,()=>dot(0,-7.5,1.35,'#ffbc62'))+dot(-2,-2,1.5,'#713e31')+dot(2,2,1.5,'#713e31')) :
      bud(50,44,9,1.3,'#ffd146');
    return stem('M48 82Q44 61 51 '+(open?'30':'43'),4.6)+
      leaf(47,66,-66,1.27,true)+leaf(48,70,59,1.18)+leaf(45,78,-90,.7)+head;
  }
  function lily(open) {
    const bell=(x,y,a,k)=>move(x,y,a,k,
      line('M0-4V2',deep,2.3)+dot(0,12,2.5,'#f4ad44')+
      path('M-8 10Q-6 8-6 5C-5-4 5-4 6 5Q6 8 8 10Q5 13 3 10Q0 15-3 10Q-6 13-8 10Z','#fffef3','#577486',1.6)+
      path('M0 0Q5 0 5 6L6 9Q4 7 2 9Q4 4 0 0','#c7e1ed'));
    const flowers=open ?
      stem('M45 80Q26 8 62 17Q72 20 75 30M40 32Q36 22 29 28M43 23Q51 18 55 29M51 17Q49 9 43 15M64 18Q64 37 66 41M66 39L55 45M66 39L78 50',2.7)+
      bell(75,30,-18,.89)+bell(55,28,16,1)+bell(30,27,18,.88)+bell(43,16,18,.76)+
      bell(55,45,16,.94)+bell(78,50,-9,.78) :
      stem('M47 81Q27 21 58 31L65 36M41 37Q47 34 51 45',2.8)+
      bud(65,36,130,.8,ivory)+bud(50,42,147,.83,ivory);
    return blade(45,82,-26,1.13)+flowers+blade(49,82,46,.92,true)+blade(53,82,-8,.82,true);
  }
  function tulip(open) {
    const head=open?move(48,49,10,1,
      path('M-15-15Q-15-30 0-38Q13-32 16-16L0 0Z','#eb577a','#a64462',1.8)+
      path('M0 1Q-22 0-21-32Q4-30 10-7Z','#ffb9b2','#ae445f',1.8)+
      path('M-15-21Q-9-9 1-6L0-1Q-14-2-15-21','#f2888d')+
      path('M-5 0Q-3-28 21-33Q24 3-5 0Z','#fc8294','#a64462',1.8)+
      path('M-3-1Q10-3 18-25Q18-3-3-1','#ed5476')+
      line('M2-15Q6-23 15-27M-16-26L-12-24','#ffe3d4',2.9)) : bud(48,43,10,1.4,'#ff9ca8');
    return stem('M49 81Q41 69 48 45',4.5)+blade(46,82,-36,1.14)+blade(49,82,39,1.08,true)+head;
  }
  function daisy(open) {
    const head=(x,y,k)=>move(x,y,-12,k,
      ring(10,j=>path('M-3-3C-12-20 10-23 3-3Z',j%2?'#fffefa':'#fff7e2','#64829a',1.4))+
      dot(0,0,7.5,'#b87830')+dot(0,0,6.1,'#ffbf44')+dot(-2,-2,3,'#ffe692'));
    return stem(open?'M48 81Q52 53 48 23M48 74Q46 54 24 42M49 65Q54 52 72 39':'M48 81Q52 53 48 41M48 74Q46 54 24 51M49 70Q54 62 69 47',2.9)+
      leaf(52,76,66,.98)+leaf(45,79,-65,1,true)+
      (open?head(48,24,1.16)+head(23,42,.84)+head(72,39,.87) :
        bud(24,51,-42,.73,ivory)+bud(48,41,5,1,ivory)+bud(69,47,30,.8,ivory));
  }
  function lavender(open) {
    const spike=(x,y,a,k)=>move(x,y,a,k,
      stem('M0 1Q-2-30 0-60',2.8)+blade(0,-7,-33,.49,true)+blade(0,-10,30,.5)+
      (open?path('M0-53Q-9-63 0-73Q9-63 0-53Z','#aa8be7','#5a558d')+
        [0,1,2,3].map(n=>move(0,n*7-54,0,.86+n*.08,
          path('M0 2Q-10 1-8-10Q-3-9 0-5Q2-11 7-11Q11 0 0 2Z',n%2?'#9d80dc':'#c2a8ff','#63528d',1.45)+
          line('M-5-6L-3-4','#efe1ff',2.1))).join('') : bud(0,-46,0,.87,'#cbb4f8')));
    return spike(49,80,-26,.86)+spike(48,80,27,.9)+spike(48,82,-1,1.02)+
      blade(46,82,-59,.68)+blade(48,82,61,.74,true);
  }
  function blueStar(open) {
    const flower=(x,y,a,k)=>move(x,y,a,k,
      ring(5,()=>path('M-3 1C-10-8-12-18-1-21Q12-19 4-1Z','#71b3f5','#3767a7',1.75))+
      ring(5,()=>path('M-4-1L0-15L4-1Z','#d7f4fc'))+
      dot(0,0,5,'#38619a')+dot(-1,-1,3,'#ffda73'));
    return stem(open?'M47 80Q48 52 34 27M49 71Q53 48 68 44M53 57L67 22':'M47 80Q48 52 34 41M49 71Q53 48 68 52',3.4)+
      leaf(45,67,-66,1.15)+leaf(47,77,-84,.74,true)+leaf(49,75,73,1.11,true)+
      (open?bud(66,26,22,.83,'#adceff')+flower(35,29,-9,1.06)+flower(68,45,15,.82) :
        bud(34,41,-21,1.09,'#97c1fd')+bud(68,52,38,.85,'#aacfff'));
  }
  function poppy(open) {
    const head=open?move(43,30,-13,1,
      ring(4,j=>path('M0 3C-22-6-24-30-6-24Q-1-28 4-24Q21-29 18-11Q11-1 0 3Z',j%2?'#f46d59':'#ff9376','#b64e46',1.65))+
      ring(8,j=>line('M0-5L1-'+(j%2?12:17),'#ffba85',1.8))+
      dot(0,0,8,'#523e53')+ring(8,()=>dot(0,-9,1.6,'#693747'))+dot(0,0,4,'#ffcc76')) :
      bud(45,42,10,1.35,'#ff8768');
    return stem('M49 81Q49 56 43 '+(open?'30':'43')+'M49 72Q70 22 78 42',3.3)+bud(78,43,166,.86,'#ff9472')+
      leaf(49,76,-64,1.14)+leaf(52,81,62,1,true)+head;
  }
  const foliage=stage>=2?[sunflower,lily,tulip,daisy,lavender,blueStar,poppy][i](stage>=3):
    stage===1?sprout():marker;
  return `<svg xmlns="http://www.w3.org/2000/svg" class="garden-plant" viewBox="0 0 96 116" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
    ${potBase}<g class="garden-sprig">${foliage}</g>${rim}${motif}
    ${stage>=3?star(i===1?15:81,i===1?14:16,.82)+star(10,63,.57):''}
  </svg>`;
}
function gardenButterfly() {
  return `<svg xmlns="http://www.w3.org/2000/svg" class="garden-butterfly" viewBox="0 0 56 46" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <g transform="translate(28 23) rotate(16) scale(.94) translate(-28 -23)" stroke="#824763" stroke-width="1.8">
      <path d="M28 28C20 4-3-1 6 19Q9 26 14 26C4 40 23 46 28 29C37 46 51 39 42 26Q50 25 51 14C53-1 34 8 28 28Z" fill="#ff9b9d"/>
      <path d="M24 26Q6 18 11 12Q16 10 24 26M32 26Q38 11 45 12Q50 19 32 26M23 28Q12 26 15 34Q20 36 23 28M33 28Q44 26 41 34Q36 36 33 28" fill="#ffe6a1" stroke="none"/>
      <path d="M28 23Q25 10 21 11M28 23Q31 10 35 11"/>
      <path d="M28 22V33" stroke-width="4"/>
    </g>
  </svg>`;
}
