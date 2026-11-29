function upperClassroomPractice(topic,choice) {
  const step = (label,answer,...aliases)=>({label,answer,aliases,text:true});
  const fill = (prompt,steps,explanation)=>({
    prompt,steps,options:null,correct:steps.map(({answer})=>answer).join(' / '),explanation,level:'standard'
  });
  const bikePassage = [
    'Word bank: seldom · lifestyle · healthy · keep fit · as well · exercise.',
    'More students want to have a healthy (29) ____. Biking is an easy outdoor sport. Li Hua (30) ____ did sports before. Now he knows it is important to (31) ____, so he rides a bike every day.',
    'Biking helps Li Hua relax and makes him happy. Lots of students are starting to love biking (32) ____. In Nanjing and Huai’an, many students choose biking as their way to (33) ____. They ride together on weekends and share their (34) ____ living plans.'
  ].join('\n\n');
  const winterPassage = [
    'Do you enjoy the warmth of the sun (35) ____ a cold morning? In winter, it can be hard to catch much sunlight, but spending some time in sunlight (36) ____ (help) your body stay fit and gives you energy.',
    'Feeling the sunlight is a great way to make you feel happy (37) ____ sunlight affects chemicals in the brain. These chemicals help you sleep (38) ____ (well) and feel less stressed.',
    'Your body also uses sunlight (39) ____ (make) vitamin D. In the passage, vitamin A is good (40) ____ your eyes, and vitamin D helps your (41) ____ (tooth) and bones grow. You can get many vitamins by (42) ____ (eat) healthy food.',
    'When it’s sunny, find some outdoor (43) ____ (activity) you enjoy. Go (44) ____ (jog), play football, or go for a walk with your family or friends.'
  ].join('\n\n');
  const morningPassage = [
    'Some people enjoy getting up early, but others do not. (47) ____ Some people like to sleep longer and may disagree. The passage gives several reasons for getting up early.',
    'First, it can help us stay healthy. (48) ____ It is also good for us to do morning exercises.',
    '(49) ____ Our minds can work well in the morning. We can learn new things and understand our lessons.',
    'Getting up early also gives us time to make a plan for the new day. (50) ____ We can also take time to get ready for the day, wash our face and have breakfast.',
    '(51) ____ As an old saying goes, “Early to bed and early to rise makes a man healthy, wealthy, and wise.”'
  ].join('\n\n');
  const morningOptions = [
    'A. A good plan helps us a lot with our schoolwork.',
    'B. We all need fresh air, and the air in the early morning is the best.',
    'C. Second, it helps us do better in our studies.',
    'D. In fact, getting up early every day is really good for us.',
    'E. Many people use clocks to wake themselves up in the morning.',
    'F. It is not easy to keep the habit of getting up early, but we should have a try.'
  ];
  const toadPassage = [
    'Over lunch, Toad tells Mole and Rat about a trip in his caravan. Mole is excited, so Rat agrees to come along. They take an old horse and set out from Toad Hall. They eat on the grass in the evening and sleep in the caravan.',
    'The next morning, Mole buys milk and eggs. Rat and Mole make breakfast while Toad sleeps. After breakfast, they continue their journey. They hear a noise that sounds like a bee. It turns out to be a car rushing past. The horse is frightened, runs to the side of the road and falls. The caravan breaks.',
    'While Rat shouts angrily at the car, Toad smiles and repeats its sound. Rat and Mole try to fix the caravan but fail. Toad declares that he wants a car. The friends go back to Toad Hall by train. The next day, Rat tells Mole that Toad has a new car.'
  ].join('\n\n');
  const numbered = (number,question)=>({...question,id:'english-classroom-pages-3-4-q'+number,
    prompt:'第 '+number+' 题。'+question.prompt});
  const wordQuestions = (first,items)=>items.map(([answer,explanation,...aliases],index)=>{
    const number = first+index;
    return numbered(number,{...fill('补全短文中的第 '+number+' 空。',[step('第 '+number+' 空',answer,...aliases)],explanation),
      materialBlank:number});
  });
  const english = topic('english','english-classroom-pages-3-4','英语学案第 3–4 页 · 第 29–56 题',
    '按照片上的原题号练习词汇、短文填空、翻译、信息还原和阅读。',[
      ['常见易错点','as well 常放在句尾，keep fit 表示保持健康。动名词短语作主语通常看作单数。try one’s best to do 表示尽力做某事。'],
      ['阅读证据','推断题先找原文中能支持选项的细节。Rat 和 Mole 修车失败，Toad 则在见到汽车后改变了兴趣。']
    ],[
      ['words','词汇 · 第 29–34 题',wordQuestions(29,[
        ['lifestyle','healthy 修饰名词 lifestyle，a healthy lifestyle 表示一种健康的生活方式。'],
        ['seldom','seldom 表示很少，用来修饰 did sports。'],
        ['exercise','It is important to exercise；to 后用动词原形。'],
        ['as well','Lots of students are starting to love biking as well. 句子在 biking 处已经完整，as well 加上“也”的意思，即“很多学生也开始喜欢骑车了”。'],
        ['keep fit','Many students choose biking as their way to keep fit. 这里看 to 后面的结构：way to + 动词原形。keep fit 是动词短语，表示“保持健康”。as well 虽然常放在句尾，但意思是“也”，填在 to 后不能表达“骑车的目的”。'],
        ['healthy','healthy 是形容词，修饰 living plans。']
      ]),bikePassage],
      ['cloze','短文填空 · 第 35–44 题',wordQuestions(35,[
        ['on','具体到某天或某种早晨，用 on a cold morning。'],
        ['helps','主语是 spending some time in sunlight，作整体看作单数。后面的 gives 也提示这里用 helps。'],
        ['because','后半句解释前面的原因，用 because。','as','since'],
        ['better','参考答案为 better，与 feel less stressed 同样强调改善。sleep well 在语法上也成立。','well'],
        ['to make','use something to do something；to make 表示用途。'],
        ['for','be good for 表示“对……有益”。'],
        ['teeth','tooth 的不规则复数是 teeth。'],
        ['eating','by 是介词，后接动词 -ing 形式。'],
        ['activities','some outdoor activities 表示一些户外活动。'],
        ['jogging','go jogging 表示去慢跑，jog 的词尾辅音 g 要双写。']
      ]),winterPassage],
      ['translate','翻译 · 第 45–46 题',[
        numbered(45,fill('每个人尽力让教室保持整洁。Everyone ____ keep the classroom tidy.',
          [step('填写横线上的四个词','tries their best to','tries his best to','tries her best to')],
          'everyone 作主语时，动词用 tries。try one’s best to do 表示尽力做某事，物主限定词放在 best 前。')),
        numbered(46,fill('每个小组应该轮流做不同的值日。Each group should ____ different chores.',
          [step('填写横线上的四个词','take turns to do')],
          'should 后用动词原形，take turns to do 表示轮流做某事。'))
      ]],
      ['restore','信息还原 · 第 47–51 题',[
        [3,'D 点明全文主旨，紧接有些人会不同意，再展开早起的理由。'],
        [1,'B 谈空气，与本段的健康理由和下一句的晨练衔接。'],
        [2,'C 用 Second 承接上段的 First，并引出学习方面的好处。'],
        [0,'A 中的 A good plan 回指前一句的 make a plan。'],
        [5,'F 在结尾呼应主题，鼓励尝试，并衔接下一句谚语。']
      ].map(([index,explanation],i)=>numbered(47+i,{...choice('Which sentence fits blank '+(47+i)+'?',morningOptions,index,explanation),materialBlank:47+i})),morningPassage],
      ['read','阅读 · 第 52–56 题',[
        ['Why does Rat agree to go on the journey?',['He wants to see the car.','Mole is excited about the caravan trip.','He wants to buy a new horse.','He likes driving cars.'],1,'第一段说明 Mole 很兴奋，所以 Rat 同意同行。'],
        ['What does “continue” mean in Chinese here?',['放弃','暂停','继续','结束'],2,'吃完早饭后仍在路上行进，continue 表示“继续”。'],
        ['What makes the old horse fall down?',['Bad weather.','A passing car.','Heavy food.','Noisy birds.'],1,'汽车飞快驶过，马受惊跑到路边摔倒。'],
        ['What can we infer from the passage?',['Toad likes cars very much after seeing one.','Rat also wants to buy a car.','They fix the caravan at last.','Mole is angry with the horse.'],0,'Toad 笑着模仿车声，还说想要一辆汽车。Rat 和 Mole 修车失败。'],
        ['What is the best title for the passage?',['A Happy Morning','Toad’s New Love: the Car','A Quiet River Trip','How to Fix a Caravan'],1,'故事围绕 Toad 遇到汽车后改变兴趣展开。']
      ].map((item,i)=>numbered(52+i,choice(...item))),toadPassage]
    ]);

  const math = topic('math','math-observe-abstract-5-1','数学 5.1 · 观察、抽象',
    '对应学案第 1 页，练习从实物抽象出几何体，并比较底面、侧面、棱和顶点。',[
      ['看几何体','抽象时保留形状等几何特征，忽略材质和颜色。圆柱、圆锥、球面都有曲面。直棱柱有两个互相平行且全等的多边形底面，侧面是长方形。棱锥有一个多边形底面，各三角形侧面相交于同一个顶点。'],
      ['识别面、棱、顶点','在多面体中，两个相邻面的公共边是棱，棱与棱的交点是顶点。点、线、面是构成几何体的基本要素。']
    ],[
      ['matching','实物与几何体',[
        fill('把足球、魔方、长方形礼品盒、易拉罐和斗笠的整体外形分别抽象成常见几何体。',
          [step('足球','球','球体'),step('魔方','正方体','立方体'),step('长方形礼品盒','长方体'),step('易拉罐','圆柱','圆柱体'),step('斗笠','圆锥','圆锥体')],
          '依次是球、正方体、长方体、圆柱、圆锥。抽象时忽略花纹、材质和细小的形状差别。')
      ]],
      ['compare','比较底面、侧面和顶点',[
        choice('圆柱、圆锥、球各有几个平的底面？',['2、1、0','2、2、0','1、1、1','0、1、2'],0,'圆柱有两个圆形底面，圆锥有一个圆形底面，球没有平的底面。'),
        choice('圆柱和直棱柱在底面上有什么共同点？',['底面都是圆','都只有一个底面','各有两个相互平行、形状大小相同的底面','底面都是三角形'],2,'它们的两个底面均平行且全等。圆柱的侧面是曲面，直棱柱的侧面是平面。'),
        choice('一组几何体均由平面围成。哪项能区分棱锥和棱柱？',['棱锥有两个全等底面','棱柱的全部侧棱相交于一个顶点','棱锥的侧面是三角形，共用一个锥顶','棱柱的侧面都为曲面'],2,'棱锥有一个底面和一个锥顶。棱柱有两个平行且全等的底面。'),
        fill('在多面体中补全两个概念。',[step('相邻两面的公共边','棱'),step('相交的棱的公共端点','顶点')],
          '从面到棱，再由棱的公共端点认出顶点。')
      ]]
    ]);

  const biology = topic('biology','bio-chapters-1-3-recall','七上生物第 1–3 章 · 提纲填空',
    '按学案的复习范围回忆基础术语，练显微镜、对照实验和生态系统。',[
      ['易错点','显微镜放大的是物像。判断移动方向时，玻片和物像方向相反。食物链中的个体数量和能量是不同指标。']
    ],[
      ['methods','第 1 章 · 观察和探究',[
        fill('用有颜色的水追踪植物体内的水分路径。给研究方法和需要识别的组织填空。',
          [step('课内两种基本研究方法之一：记录所见现象','观察','观察法'),step('根据条件取得证据的方法','实验','实验法'),step('主要运输水分和无机盐的结构','导管')],
          '观察与实验是科学研究的基本方法。导管主要运输水和无机盐。'),
        fill('显微镜下，物像在右上方，目标位置在右下方。再比较倍率提高时物像的变化。',
          [step('玻片应向哪个方向移动','上','向上','上方','向上方'),step('同一细胞的物像变大还是变小','变大','大','增大')],
          '要让物像向下，应把玻片向上移。提高倍率会使物像变大，细胞本身的大小没有变化。')
      ]],
      ['environment','第 2 章 · 生物与环境',[
        fill('区分外观适应的三种例子。',[step('北极熊的体色与冰雪背景接近','保护色'),step('枯叶蝶合翅后像枯叶','拟态'),step('有毒动物用醒目颜色提示捕食者','警戒色')],
          '保护色使个体较难被发现，拟态使其像其他生物或环境中的物体，警戒色为潜在捕食者提供警示。')
      ]],
      ['ecosystems','第 3 章 · 生态系统与食物链',[
        fill('填写生物圈的三个范围。',[step('大气圈的哪一部分','下层','大气圈下层','大气圈的下层'),step('主要水域对应哪个圈层','水圈'),step('岩石圈的哪一部分','上层','岩石圈上层','岩石圈的上层')],
          '课内通常概括为大气圈的下层、水圈和岩石圈的上层。'),
        fill('补全食物关系和生态系统的两个过程。',
          [step('多条食物链相互交织形成什么','食物网'),step('物质在环境和生物间反复迁移的过程','物质循环','循环'),step('沿营养级单向传递并逐级递减的过程','能量流动','能量传递')],
          '多个取食路径形成食物网。物质可以循环，能量沿营养级单向流动并逐级递减。')
      ]]
    ]);
  return [english,math,biology];
}
