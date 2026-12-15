// Each pair separates an observation from the inference. Keep the trial values out of the answer.
function figurePrompts(q) {
  switch(q?.id) {
    case 'angle-lab-1':
      return ['拖一拖 B，观察 OD 把哪个角分成了相等的两份，再复位。','从 OA 转到 OD，先经过哪个已知角，再走哪一半？'];
    case 'angle-lab-2':
      return ['保持题中角度不变，切换同侧和异侧，找出 OA 在哪两条射线之间。','从 OB 转到 OD，哪种画法会经过 OA，哪种还要补上 ∠AOB？'];
    case 'angle-lab-3':
      return ['固定 n，改变 m，比较两种位置下 OD 是靠近还是远离 OA。','用 m、n 分别表示两种画法中的 ∠BOC，再利用角平分线找出 ∠AOD。'];
    case 'angle-lab-4':
      return ['拖动 B 后复位，从 OE 扫到 OF，看途中经过哪条射线。','以 OC 为界，左右两段各是哪个已知角的一半？'];
    case 'angle-lab-5':
      return ['切换位置，看看两条紫色虚线何时分居 OC 两侧。','把两条平分线到 OC 的夹角标出来，何时要合并，何时只取相差的部分？'];
    case 'angle-lab-6':
      return ['固定 x，改变 y，在两种位置下分别观察两条虚线怎样靠近或分开。','先用字母写出 ∠EOC 和 ∠FOC，再判断同侧和异侧时哪部分重叠。'];
    case 'hard-math-moving-bisectors':
      return ['拖动 C，留意紫色虚线之间的张角，再复位看 OC 的起点。','把 ∠COE 设为未知数，用题设表示 ∠DOC，把两边的半角各还原成原角。'];
    case 'match-equation-property-supplementary':
      return ['转动 OC，观察滑块读数和图下的角度怎样一起变化。','用一个字母代表 ∠COB，把“倍数”和“少”写进平角关系。'];
    case 'cal-geometry-split-corner':
      return ['拖动 D，找出始终不动的平分线，再复位。','先确定 ∠AOC，看看 ∠AOD 占去了其中哪一段。'];

    case 'cal-cells-slide-direction':
    case 'biology-chapter-one-review-4':
    case 'bio-practice-one-paper-q15':
    case 'js-upper-bio-inquiry-8':
      return ['先只横移玻片，再只竖移，让目标逐步靠近十字中心。','记下两次手移动的方向，合起来才是玻片的移动方向。'];
    case 'bio-midterm-micro-direction-and-shift':
      return ['分别横移和竖移蓝点，看物像朝哪边移动。','在纸上把指针的起点和终点分别绕中心转半圈，再判断转向。'];
    case 'hard-bio-microscope-comparison':
      return ['试着让橙色目标对准十字，记下左侧玻片的移动方向。','分别用视野直径除以横排细胞数，两次估算能互相验证吗？'];
    case 'bio-chapters-1-3-recall-2':
      return ['先别横移，试着只调玻片上下，让物像落在指定的十字上。','把移到指定位置和提高倍率分开想，后者改变的是物像还是细胞本身？'];
    case 'cells-2':
    case 'js-upper-bio-inquiry-7':
    case 'bio-practice-one-paper-q18':
      return ['把右边物镜调到题中档位，找到两个视野共用的目镜倍数。','物镜先把细胞放大，目镜再把这个像放大，两次放大怎样合并？'];
    case 'bio-practice-one-paper-q37':
    case 'biology-chapter-one-review-3':
      return ['把右侧物镜从低倍调到高倍，比较一个细胞的宽度和一整排能容下的个数。','圆形视野大小相同，单个物像占的空间和能看到的数量怎样相互制约？'];
    case 'bio-midterm-micro-field-estimation':
      return ['让右侧从原物镜切到新物镜，比较横跨视野的细胞数。','先算物镜倍率变了几倍，再用题中的反比关系处理直径，别把示意图当尺量。'];
    case 'bio-summary-cell-division':
      return ['把进度停在刚开始变化时，看看甲、乙各从哪里出现新的边界。','分别追踪边界向哪里延伸，再与选项中的动作配对。'];
    case 'bio-summary-cell-division-data':
      return ['拖到最后，数一数独立的细胞轮廓，注意图中没有画出染色体。','回忆分裂前染色体的复制和分裂时的平均分配，算清每个新细胞所得的份数。'];
    case 'bio-textbook-division-1':
      return ['把进度拉回起点再移到终点，每次只数有完整边界的细胞。','题目直接观察到的是数量、大小，还是功能的变化？'];
    case 'bio-summary-cell-tissue':
      return ['拖动进度，看看动画能解释幼根变化的哪一个阶段。','把数量的变化与出现专门运输功能分开，分别对应课本中的哪个过程？'];
    case 'biology-food-web-review-1':
    case 'bio-midterm-mock-paper-q14':
      return ['点选生产者，顺着每一支箭头走到不能再往前的位置。','遇到分叉就分行记录，汇合前走过的路线不同，要怎样计数？'];
    case 'biology-food-web-review-2':
      return ['从草开始沿箭头走，遇到可以直达也可以绕行的地方就分别走一次。','只比较走到终点的路线，哪条经历的取食环节最多？'];
    case 'biology-food-web-review-3':
      return ['点选鹰，找到题中两条链分别从谁那里通向它。','从吃草的动物开始数消费者等级，分别数到鹰。'];
    case 'biology-food-web-review-4':
    case 'bio-midterm-mock-paper-q17':
      return ['选“全部”，找找图里有没有负责处理动植物遗体的生物。','先看题目问的是生物成分还是整个生态系统，再判断要补哪些内容。'];
    case 'biology-food-web-review-17':
    case 'bio-midterm-mock-paper-q16':
      return ['轮流点选要比较的动物，找它们之间的箭头，再找有没有共同的食物。','直接相连和共用食物分别说明什么关系，两种关系能同时存在吗？'];
    case 'bio-midterm-mock-paper-q15':
      return ['点选蟹，沿题目给出的链找出箭头从哪里来、到哪里去。','蟹吃到的能量还会用于哪些生命活动，题目中哪种说法过于绝对？'];
    case 'bio-midterm-mock-paper-q18':
      return ['从水生植物沿箭头追踪污染物，比较不同路径最后汇向哪里。','按题设的逐级放大规律，处在哪个取食层次的生物更容易积累污染物？'];
    case 'js-upper-bio-inquiry-1':
      return ['切换各次记录，对照左右两组的名称和题干中保持相同的条件。','分清实验前特意改变的条件和实验后记录的现象。'];
    case 'js-upper-bio-inquiry-2':
      return ['观察同一次实验的两盘种子，想象把其中一盘换成存放很久的种子。','这样即使两边萌发数不同，还能判断差异来自哪个条件吗？'];
    case 'js-upper-bio-inquiry-3':
      return ['逐次切换，只抄有光组每次萌发的粒数，别抄成每盘的总粒数。','先把这些记录相加，求平均时应该除以重复次数还是种子总数？'];
    case 'js-upper-bio-inquiry-4':
      return ['逐次对比两组，看看每次领先的是不是同一组。','先比较平均水平，再想这些记录能否代表所有种子和所有环境。'];
    case 'js-upper-bio-inquiry-5':
      return ['对照两组标签，想象只给遮光组再加一个降温标记。','这时两组有几处条件不同，还能单独检验原来的因素吗？'];
    case 'js-upper-bio-inquiry-6':
      return ['先看同学选中的那次，再依次查看其余记录。','只挑萌发数最多的一次会遗漏什么，怎样利用重复实验减少偶然影响？'];

    case 'js-upper-geo-position-1':
    case 'geography-map-review-3':
    case 'geo-daily-hemisphere-and-latitude':
    case 'geo-month1-earth-hemispheres':
      return ['把橙圈移到题中各点，分别记下纬度和经度后面的字母。','先用赤道分南北，再按西经二十度和东经一百六十度组成的经线圈分东西。'];
    case 'js-upper-geo-position-2':
    case 'geography-map-review-2':
      return ['把橙圈放到作为参照的点，再移到要判断的点。','分别检查纬度和经度是否变化，只把发生变化的方向合起来。'];
    case 'js-upper-geo-position-3':
      return ['让橙圈对准甲站，保持经度不动，只调纬度。','哪一个站点也能被同一条竖向虚线穿过？'];
    case 'js-upper-geo-position-4':
      return ['依次对准甲、丁两站，比较图上方的读数和两站的相对位置。','按题给经差换算时差，再想想哪一站先迎来正午。'];
    case 'js-upper-geo-position-5':
    case 'geography-map-review-5':
      return ['把橙圈对准题目中的点，沿横向虚线找到左侧的刻度。','把读数放到低、中、高纬度的分区中，留意它在区间里还是边界上。'];
    case 'js-upper-geo-position-6':
      return ['从丙站出发，固定经度向北移动，记录沿途经过的重要纬线。','按出发后的先后顺序判断，别把靠近终点的纬线当作第一条。'];
    case 'geography-map-review-1':
      return ['把橙圈移到 A，分别沿横向和竖向虚线找到两组刻度。','对照表头检查经纬度顺序和方向字母，两个数字相同时也不能互换。'];
    case 'geography-map-review-4':
      return ['先沿赤道移动橙圈，再找到本初子午线。','要同时满足两个条件，哪个站点恰好在两线的交点上？'];
    case 'geo-daily-coordinate-across-180':
      return ['沿较短的路线从甲移向乙，观察跨过东西经分界时经度字母怎样变化。','沿跨越经度较少的一边判断东西，再结合纬度的变化判断南北。'];

    case 'geo-checklist-3-page-6-7a':
    case 'geo-checklist-3-page-6-7c':
      return ['复位后保持节气不变，把红线从低纬拖向高纬，观察昼夜色条。','对照橙点和昼夜分界线，再用这个节气在一年中的先后顺序回忆日期。'];
    case 'geo-checklist-3-page-6-7b':
    case 'geo-checklist-3-page-6-7d':
      return ['复位后看橙点在哪条虚线上，再把红线移到北极圈内观察色条。','把北半球同一地点在两个至日的昼长作比较，再联系季节判断日期。'];
    case 'geo-checklist-3-page-6-10a':
      return ['播放地球公转一整圈，找出橙点能到达的最北、最南位置，再看两极附近的虚线。','用回归线和极圈把地球分成五段，想想阳光照射的差别影响了什么。'];
    case 'geo-checklist-3-page-6-10b':
      return ['分别把红线放在淮安附近、赤道附近和极圈内，观察一年的变化。','哪些位置能等到橙点经过，哪些位置会出现整条色带只有一种颜色？'];
    case 'geo-exam-earth-page-6-33':
      return ['把红线移到不同纬度，每次固定纬度播放一整年。','“日不落”需要夜晚那段色条怎样变化，南北半球该在同一季节观察吗？'];
    case 'geo-exam-earth-page-6-34':
    case 'geo-daily-sun-solstices':
      return ['把公转进度依次停在两个至日，只看橙点与哪条虚线重合。','按题目顺序给两条纬线写出地理名称，别把直射位置和极昼范围混在一起。'];
    case 'geo-exam-earth-page-6-35':
      return ['停在春分，把红线分别拖到北半球的中纬和高纬，比较昼夜色条。','先用色条核对昼夜现象，再用北半球的季节核对自然景象。'];
    case 'geography-map-review-6':
      return ['固定一处北半球中纬度，在图中各节点分别停一下。','对照昼夜色条的中线与表中的直射位置，哪些节点在不同纬度都符合要求？'];
    case 'geography-map-review-7':
      return ['停在 B，看橙点的位置，再稍微向前调，观察它往哪边移动。','把直射点的转向与北半球昼长的变化联系起来，判断节气。'];
    case 'geography-map-review-8':
      return ['固定北京附近的观测纬度，把公转进度从 C 慢慢推到 D。','只比较色条中代表白昼的部分，注意题目问的是变化趋势。'];
    case 'geography-map-review-9':
      return ['在 D 点把红线放到北极圈以内，观察色条上哪段消失。','想象当地转过一整天，能否见到太阳，再选相应的地理术语。'];
    case 'geo-daily-polar-contrast':
      return ['复位后固定节气，把红线分别放在南北极圈内相同纬度数的位置。','先看色条哪一段消失，再按题目要求的南北顺序填写。'];
    case 'geo-daily-season-change-table':
      return ['固定题中纬度，在每个节气比较白昼色条与中线的位置。','把各次观测按先后与色条配对，再用正午影长的变化检查。'];
    case 'geo-daily-solstice-shadow-comparison':
      return ['保持同一节气，依次选两校的纬度，比较昼长和红线与橙点的纬度差。','哪所学校正午的阳光更接近直射，等高的杆影又会怎样变化？'];
    case 'geo-daily-4-heat-zones-observations':
      return ['把红线依次调到各站纬度，观察一年中橙点经过几次。','区分橙点穿过与刚好折返，再用夏至的昼夜色条核对另一个任务。'];
    case 'js-upper-geo-environment-7':
      return ['复位后固定南京附近的纬度，慢慢从夏至移到秋分前。','白昼比半天长吗，和前一天相比又怎样变化？'];

    case 'earth-3':
    case 'geo-textbook-terrain-reading-1':
    case 'geo-textbook-map-choice-1':
      return ['移动山顶，让两侧的线疏密不同，再沿两边各走一段相同的水平距离。','对照下图的高度变化，同样远的路上跨过的线越多，爬升会怎样？'];
    case 'geo-daily-equaldistance':
      return ['把红点停在相邻两条圈线上，分别对照下图的高度。','区分同一圈各点的共同量和相邻两圈这个量的差。'];
    case 'geo-daily-terrain-types':
    case 'geo-textbook-world-relief-1':
      return ['让红点从 A 走到 B，比较上图的色层和下图的轮廓。','哪幅图便于读整片区域的高低分布，哪幅图能一路看出升降？'];
    case 'geo-textbook-terrain-reading-2':
      return ['把红点移到山顶，看看最内圈和峰顶各在下图的什么位置。','试着给假想的下一圈标上高度，缺少这一圈能帮你排除哪些范围？'];
    case 'geo-checklist-4-page-8-6b':
    case 'mid26-tinghu-geography-13':
      return ['来回调节放大倍数，盯住图框边缘的道路和中心的操场。','先用黑白线段代表的实地距离判断比例尺大小，再比较范围和细节。'];
    case 'geo-exam-earth-page-6-22':
    case 'geo-classroom-map-worksheets-14':
      return ['先放大再缩小，比较黑白线段本身的长度和旁边标注的米数。','哪一个地图要素描述图上距离与实地距离的关系？'];
    case 'geo-exam-earth-page-6-38-1':
      return ['拖动滑块，观察同一个图框里能装下多少条街道。','若要把各地完整装进同样大的图框，哪个地区可以放得最大？'];
    case 'geo-classroom-map-worksheets-9':
      return ['试着让校园从一个小点变成能看清轮廓的区域，留意线段标注。','把表中两幅图的细节与缩放前后配对，哪幅图的相同图距代表的实地距离更短？'];
    case 'geo-map-terrain-scenarios-2':
      return ['放大到能辨认细小道路，观察黑白线段旁的米数怎样变化。','把两个比例尺都换成图上一厘米代表的实地距离，再比较哪幅适合找小路。'];

    case 'history-course-14-4':
    case 'js-upper-history-unity-6':
      return ['让驼队走一个来回，给每段行程各挑一件能随队携带的物品。','分别说出物品从哪里来到哪里去，两件物品能共同说明什么？'];
    case 'history-final-questions-7':
    case 'history-upper-cloze-supplement-38':
      return ['跟驼队从都城走到西域再折返，沿途把地名和货物分开记。','想想向西输出和向东输入的分别是什么，别把来去方向记反。'];
    case 'history-qin-han-evidence-5':
      return ['任选驼队经过的一站，想象有人在那里发现了外地的物品。','哪类同一时期的记录能与实物对照，说明物品是如何流通的？'];
    case 'history-course-14-1':
      return ['把驼队移到西域，沿途回想汉武帝时期使者西行的任务。','从西汉、汉武帝、联络大月氏这几条线索核对人物。'];
    case 'history-upper-cloze-supplement-36':
    case 'history-upper-cloze-supplement-37':
      return ['沿路线辨认中原与西域的位置，再把题中的出使任务放到这条路上。','把两次出使按时间分成两行，分别回忆联络对象和往来的人员。'];
    case 'js-upper-history-unity-4':
    case 'history-qin-han-evidence-4':
      return ['逐格增加分给子弟的份数，只数一位诸侯王能直接管理的格子。','区分封地总面积和个人控制范围，哪一个更能反映这位诸侯王的实力？'];
    case 'hard-hist-qin-han-governance':
      return ['拖动分界线，把变化前后的图分别与展签乙中的两个时期配对。','先比较秦和汉初由谁管理地方，再解释后来的分封办法改变了谁的权力。'];
    case 'history-upper-cloze-supplement-30':
      return ['拖动分界线，找出题目中与这个画面最相关的一空。','先回忆提出分封建议的人，再按监察、铸币和农业生产分别找线索。'];

    case 'history-outline-review-5':
    case 'chronology-1':
      return ['把时间尺从左移到右，给每个年份试配一张王朝建立卡。','公元前年份的数字越大，离现在越近还是越远？'];
    case 'hist-map-early-dynasties-and-inscriptions':
      return ['把材料甲中的年代逐个对准时间尺，再找出材料乙涉及的时期。','一处遗址的部分记录能证明哪些活动，能代表所有时期吗？'];
    case 'hist-map-extra-zhou-dates':
      return ['沿时间尺找到相邻年份特别接近的两个节点，把对应展签先放好。','把都城失守和迁都联系起来，哪件事是另一件事的起因？'];
    case 'history-final-questions-lesson-4-2':
      return ['在两个年份之间来回滑动，标出哪个节点已到西周末期。','分别回忆引发民众反抗和都城被攻破时的在位者。'];
    case 'hist-timeline-period-axis':
      return ['先把时间尺的首尾两个年份和题中事件配对，再处理中间节点。','区分改变制度和兴修水利的两件事，各发生在什么时期？'];
    case 'history-chronology-zhou':
    case 'hist-map-fill-reform-water':
      return ['对比时间尺上的两个年份，给改革与治水各留一张人物卡。','想想谁受秦孝公任用，谁在蜀地工作，再按各自的职责核对。'];
    case 'history-course-10-4':
    case 'js-upper-history-unity-5':
    case 'history-qin-han-evidence-6':
      return ['把时间尺停在西汉建立的年份，把其余事件按所属朝代分到两边。','先辨认事件发生时是谁在统治，再按公元前的纪年顺序核对。'];
    case 'history-chronology-regions':
      return ['来回移动时间尺，分别给两个年份配上出使或设官的事件。','使者出访和常设机构各自承担什么任务，能说明同一件事吗？'];
    case 'hist-map-extra-battles-sequence':
      return ['把两张事件卡上的年份对准时间尺，分别记下曹操的对手。','用交战地点和胜负结果核对战役，再判断各自影响了哪一地区的形势。'];
    case 'hist-map-extra-dated-formation':
      return ['从战役与建国两类事件入手，把四张卡依次放在时间尺上。','逐个节点清点已经出现的政权，到最后一站形成了怎样的局面？'];
    case 'history-final-questions-13':
      return ['依次读出节点年份，给每个年份配上当时结束统治的政权。','先回忆西晋取代了谁、统一时又灭了谁，注意题目问的是结束时间。'];
    case 'history-course-17-4':
      return ['将滑块从一个节点移到另一个，读出两端年份并算出间隔。','这个间隔衡量的是统一后的时间还是王朝存在的全部时间？'];
    case 'cal-hist-jiankang-timeline':
      return ['在时间尺上先固定题中已知的三个节点，看看还剩哪两个空位。','分别判断两张新卡属于三国时期还是西晋之后，再检查它们的邻居。'];
    default: return null;
  }
}
