// Adapted from xiaoyang111222/cn-math-taxonomy (CC BY-NC 4.0). See MATH-SOURCES.md.
const atlasSources = [
  {title:'xiaoyang111222 与贡献者 · cn-math-taxonomy',url:'https://github.com/xiaoyang111222/cn-math-taxonomy/tree/837b13db561853b6a1a06694235887f808e269f5',note:'按苏科版七上目录草稿选编，调整题型、条件与解析，重绘部分配图。'},
  {title:'CC BY-NC 4.0 · 署名与非商业性使用',url:'https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hans',note:'仅供非商业学习使用。'}
];
const atlasData = [
  {"id":"cnm_001","name":"正数与负数的概念","unit":"第2章 有理数","section":"2.1 正数与负数","pre":[],"questions":[
    {"id":"cnm_001_q1","level":"basic","prompt":"从左到右依次找出下列数中的负数。-3，0，+2.5，-1/2。","options":null,"correct":"-3，-1/2","explanation":"负数是小于 0 的数，前面带“-”号且不为 0。-3 和 -1/2 是负数；0 既不是正数也不是负数，+2.5 是正数。","steps":[{"label":"第一个负数","answer":"-3"},{"label":"第二个负数","answer":"-1/2"}]},
    {"id":"cnm_001_q2","level":"basic","prompt":"下列关于 0 的说法中，正确的是哪一个？","options":["0 是正数","0 既不是正数也不是负数","0 是负数"],"correct":"0 既不是正数也不是负数","explanation":"0 是正数与负数的分界，既不是正数也不是负数。"},
    {"id":"cnm_001_q3","level":"basic","prompt":"在 -5，0，3，-0.2，8，-1/3，0.5 这七个数中，负数共有几个？","options":null,"correct":"3","explanation":"负数有 -5，-0.2，-1/3，共 3 个；0 不是负数。"},
    {"id":"cnm_001_q4","level":"standard","prompt":"若 m 是一个正数，则下列各式一定是负数的是哪一个？","options":["-m","m-1","m^2","-(-m)"],"correct":"-m","explanation":"m 为正数时，-m 一定是负数；m-1 当 m>1 时为正；m^2>0；-(-m)=m 是正数。"}
  ]},
  {"id":"cnm_002","name":"用正负数表示相反意义的量","unit":"第2章 有理数","section":"2.1 正数与负数","pre":["cnm_001"],"questions":[
    {"id":"cnm_002_q1","level":"basic","prompt":"若向东走 5 m 记作 +5 m，则 -3 m 表示什么？（选择正确答案）","options":["向东走 3 m","向西走 5 m","向东走 5 m","向西走 3 m"],"correct":"向西走 3 m","explanation":"正负号表示相反的方向：向东为正，则负号表示向西，数值 3 表示走了 3 m，即向西走 3 m。"},
    {"id":"cnm_002_q2","level":"basic","prompt":"某地规定海拔高于海平面记为正，海拔 +120 m 表示高于海平面 120 m。那么低于海平面 35 m 的地方应记作多少 m？","options":null,"correct":"-35","explanation":"高于为正，则低于为负，低于海平面 35 m 记作 -35 m。"},
    {"id":"cnm_002_q3","level":"basic","prompt":"如果收入 200 元记作 +200 元，那么支出 150 元应记作哪一个？","options":["+150 元","-200 元","-150 元","+350 元"],"correct":"-150 元","explanation":"收入记为正，支出与收入意义相反，应记为负，数值为 150，即 -150 元。"},
    {"id":"cnm_002_q4","level":"standard","prompt":"规定水位上升记为正。某水库三天的水位变化依次记作 -3 m，+5 m，-4 m，则这三天后水位与最初相比变化了多少 m？（上升为正，下降为负）","options":null,"correct":"-2","explanation":"总变化 =（-3）+5+（-4）= -2，即比最初下降了 2 m。"}
  ]},
  {"id":"cnm_003","name":"有理数的分类","unit":"第2章 有理数","section":"2.1 正数与负数","pre":["cnm_001"],"questions":[
    {"id":"cnm_003_q1","level":"basic","prompt":"把 -2，0，3.5，-1/3，7 分类。哪一组恰好包含其中所有正数？","options":["-2，-1/3","0，3.5，7","-2，7","3.5，7"],"correct":"3.5，7","explanation":"大于 0 的是正数：3.5，7；等于 0 的是 0；小于 0 的是负数：-2，-1/3。"},
    {"id":"cnm_003_q2","level":"basic","prompt":"下列各数中，不是有理数的是哪一个？","options":["π","-4","0","2.5"],"correct":"π","explanation":"有理数包括整数和分数（有限小数、无限循环小数），π 是无限不循环小数，不是有理数。"},
    {"id":"cnm_003_q3","level":"basic","prompt":"在 -3，0，5/2，-0.5，8，-1/4 这六个数中，整数共有几个？","options":null,"correct":"3","explanation":"整数包括正整数、0、负整数：-3，0，8 共 3 个；其余是分数。"},
    {"id":"cnm_003_q4","level":"standard","prompt":"下列说法正确的是哪一个？","options":["分数不是有理数","有理数分为正有理数和负有理数两类","0 是正数","正整数、0、负整数统称整数"],"correct":"正整数、0、负整数统称整数","explanation":"整数包括正整数、0、负整数；分数是有理数；有理数按符号分类要分正数、0、负数三类；0 不是正数。"}
  ]},
  {"id":"cnm_004","name":"数轴","unit":"第2章 有理数","section":"2.2 数轴","pre":["cnm_001"],"questions":[
    {"id":"cnm_004_q1","level":"basic","prompt":"一条直线只标出了原点和正方向，还缺少哪个要素才能成为数轴？","options":["缺少原点","缺少单位长度","缺少箭头方向"],"correct":"缺少单位长度","explanation":"数轴的三要素是原点、正方向、单位长度，题中已有原点和正方向，所以缺少单位长度。"},
    {"id":"cnm_004_q2","level":"basic","prompt":"数轴上，原点左侧 2 个单位长度处的点表示的数是多少？","options":null,"correct":"-2","explanation":"原点左侧为负方向，距离原点 2 个单位，表示 -2。"},
    {"id":"cnm_004_q3","level":"standard","prompt":"下列关于直线的描述中，哪一条直线是数轴？","options":["有原点和单位长度，但没有规定正方向","有原点和正方向，在原点右侧标出 1，2，且 0 到 1 的距离是 1 cm，1 到 2 的距离是 2 cm","有原点和正方向，在原点右侧依次标出 1，2，3，相邻两点距离都是 1 cm","有正方向和单位长度，但没有确定原点"],"correct":"有原点和正方向，在原点右侧依次标出 1，2，3，相邻两点距离都是 1 cm","explanation":"数轴必须同时具备原点、正方向、单位长度，且单位长度要统一。只有“有原点和正方向、1，2，3 间距都是 1 cm”的那条满足全部要求。","diagram":{"atlas":true,"src":"map-004-q3.webp","alt":"四条带刻度的直线。A 标有 0，等距分格，无箭头。B 箭头向右，0 到 1 长 1 cm，1 到 2 长 2 cm。C 箭头向右，从 0 到 3 每格 1 cm。D 箭头向右，每格 1 cm，未标出 0。","readable":true}},
    {"id":"cnm_004_q4","level":"standard","prompt":"在数轴上，与原点的距离等于 4 个单位长度的点共有几个？","options":null,"correct":"2","explanation":"原点左右两侧各有一个点，分别表示 4 和 -4，共 2 个。"}
  ]},
  {"id":"cnm_005","name":"在数轴上表示有理数","unit":"第2章 有理数","section":"2.2 数轴","pre":["cnm_004","cnm_003"],"questions":[
    {"id":"cnm_005_q1","level":"basic","prompt":"在数轴上标出 -1.5 和 2 的位置，哪个更靠右？（只写出这个数）","options":null,"correct":"2","explanation":"数轴上右边的点表示的数大于左边的点，2 > -1.5，所以 2 更靠右。"},
    {"id":"cnm_005_q2","level":"basic","prompt":"数轴上点 P 表示 -2，把点 P 向右移动 5 个单位长度得到点 Q，则点 Q 表示的数是多少？","options":null,"correct":"3","explanation":"向右移动是加：-2+5=3。","diagram":{"atlas":true,"src":"map-005-q2.webp","alt":"数轴正方向向右，从 −4 到 6 依次标出各整数，点 P 位于 −2 处。","readable":true}},
    {"id":"cnm_005_q3","level":"standard","prompt":"数轴上相邻两个整数 -2 与 -1 之间被平均分成 4 等份。从 -2 开始向右数的第 1 个分点表示的数是哪一个？","options":["-1.75","-2.25","-1.5","-1.25"],"correct":"-1.75","explanation":"每一小格长度为 1/4=0.25。从 -2 向右一格得 -2+0.25=-1.75（越向右数越大）。","diagram":{"atlas":true,"src":"map-005-q3.webp","alt":"从左至右标出 −2、−1，中间三个等距刻度将这一段四等分。","readable":true}},
    {"id":"cnm_005_q4","level":"challenge","prompt":"数轴上点 A 表示 -3，点 B 在原点右侧，且 A，B 两点间的距离是 5，则线段 AB 的中点表示的数是多少？（写成最简分数或小数）","options":null,"correct":"-1/2","explanation":"B 在原点右侧，B 表示 -3+5=2；中点表示（-3+2）÷2=-1/2。","diagram":{"atlas":true,"src":"map-005-q4.webp","alt":"数轴正方向向右，点 A 在 −3 处，原点 O 位于 A 右边第三格。","readable":true}}
  ]},
  {"id":"cnm_006","name":"相反数","unit":"第2章 有理数","section":"2.3 绝对值与相反数","pre":["cnm_005"],"questions":[
    {"id":"cnm_006_q1","level":"basic","prompt":"求 -7 和 3/4 的相反数，并化简 -(-5)。","options":null,"correct":"7，-3/4，5","explanation":"只有符号不同的两个数互为相反数：-7 的相反数是 7，3/4 的相反数是 -3/4；-(-5) 是 -5 的相反数，等于 5。","steps":[{"label":"−7 的相反数","answer":"7"},{"label":"3/4 的相反数","answer":"-3/4"},{"label":"化简 −(−5)","answer":"5"}]},
    {"id":"cnm_006_q2","level":"basic","prompt":"下列各组数中，互为相反数的是哪一组？","options":["2 与 1/2","-3 与 1/3","-(-4) 与 4","0.5 与 -1/2"],"correct":"0.5 与 -1/2","explanation":"相反数的和为 0。0.5 与 -1/2 的和为 0。2 与 1/2 互为倒数，-3 与 1/3 的积为 -1 且和不为 0，-(-4) 与 4 相等。"},
    {"id":"cnm_006_q3","level":"basic","prompt":"若 a 的相反数是 -6，则 a 等于多少？","options":null,"correct":"6","explanation":"-6 的相反数是 6，所以 a=6。"},
    {"id":"cnm_006_q4","level":"standard","prompt":"若 a+3 与 2a-6 互为相反数，则 a 等于多少？","options":null,"correct":"1","explanation":"互为相反数的两数和为 0：(a+3)+(2a-6)=0，3a-3=0，所以 a=1。"}
  ]},
  {"id":"cnm_007","name":"绝对值的概念与几何意义","unit":"第2章 有理数","section":"2.3 绝对值与相反数","pre":["cnm_005"],"questions":[
    {"id":"cnm_007_q1","level":"basic","prompt":"|-4| 与 |4| 分别是多少？","options":null,"correct":"4，4","explanation":"绝对值是数轴上点到原点的距离，-4 与 4 到原点的距离都是 4。","steps":[{"label":"第一个结果","answer":"4"},{"label":"第二个结果","answer":"4"}]},
    {"id":"cnm_007_q2","level":"basic","prompt":"数轴上表示 -7 的点到原点的距离是多少个单位长度？","options":null,"correct":"7","explanation":"绝对值的几何意义：|-7| 就是表示 -7 的点到原点的距离，等于 7。"},
    {"id":"cnm_007_q3","level":"standard","prompt":"下列说法正确的是哪一个？","options":["绝对值等于它本身的数是正数","互为相反数的两个数的绝对值相等","任何数的绝对值都大于 0","绝对值最小的数是 -1"],"correct":"互为相反数的两个数的绝对值相等","explanation":"互为相反数的两个数到原点距离相等，绝对值相等。绝对值等于本身的数是非负数（含 0）；0 的绝对值是 0；绝对值最小的数是 0。"},
    {"id":"cnm_007_q4","level":"standard","prompt":"在数轴上，到原点距离小于 3 的整数共有几个？","options":null,"correct":"5","explanation":"满足 |x|<3 的整数有 -2，-1，0，1，2，共 5 个。"}
  ]},
  {"id":"cnm_008","name":"绝对值的化简与计算","unit":"第2章 有理数","section":"2.3 绝对值与相反数","pre":["cnm_007","cnm_006"],"questions":[
    {"id":"cnm_008_q1","level":"basic","prompt":"若 |x|=3，求 x。 请从小到大填写。","options":null,"correct":"-3，3","explanation":"绝对值等于 3 的数有两个，它们互为相反数：3 和 -3。","steps":[{"label":"较小值","answer":"-3"},{"label":"较大值","answer":"3"}]},
    {"id":"cnm_008_q2","level":"basic","prompt":"计算 |-12|-|5|+|0| 的值。","options":null,"correct":"7","explanation":"|-12|=12，|5|=5，|0|=0，所以 12-5+0=7。"},
    {"id":"cnm_008_q3","level":"standard","prompt":"已知 |a|=5，|b|=2，且 a<b，则 a-b 的所有可能值是什么？ 请从小到大填写。","options":null,"correct":"-7，-3","explanation":"a=±5，b=±2。由 a<b 知 a 只能取 -5。当 b=2 时 a-b=-7；当 b=-2 时 a-b=-3。","steps":[{"label":"较小值","answer":"-7"},{"label":"较大值","answer":"-3"}]},
    {"id":"cnm_008_q4","level":"standard","prompt":"若有理数 a 满足 |a|=-a，则 a 一定是哪一类数？","options":["正数","负数","非正数（负数或 0）","非负数"],"correct":"非正数（负数或 0）","explanation":"|a|=-a 说明 a 的绝对值等于它的相反数，只有 a≤0 时成立，所以 a 是非正数（注意 a=0 也满足）。"}
  ]},
  {"id":"cnm_009","name":"有理数的大小比较","unit":"第2章 有理数","section":"2.3 绝对值与相反数","pre":["cnm_008"],"questions":[
    {"id":"cnm_009_q1","level":"basic","prompt":"比较 -2/3 与 -3/4 的大小。（选择正确结论）","options":["-2/3 > -3/4","-2/3 < -3/4","-2/3 = -3/4"],"correct":"-2/3 > -3/4","explanation":"两个负数比较，绝对值大的反而小。2/3=8/12 小于 3/4=9/12，所以 -2/3 > -3/4。"},
    {"id":"cnm_009_q2","level":"basic","prompt":"在 -5，-1，0，3 这四个数中，最小的数是多少？","options":null,"correct":"-5","explanation":"负数小于 0 小于正数；两个负数中绝对值大的反而小，|-5|>|-1|，所以 -5 最小。"},
    {"id":"cnm_009_q3","level":"standard","prompt":"把 -1.2，0，-2，3/2，-1/2 按从小到大的顺序排列，排在第三位的数是多少？","options":null,"correct":"-1/2","explanation":"从小到大依次是 -2，-1.2，-1/2，0，3/2，第三个是 -1/2。"},
    {"id":"cnm_009_q4","level":"standard","prompt":"下列各式中，大小关系正确的是哪一个？","options":["-3 > -2","|-5| < |3|","-|-4| < -3","-1/2 < -2/3"],"correct":"-|-4| < -3","explanation":"-|-4|=-4，-4 < -3 正确；-3 < -2；|-5|=5 > 3；-1/2=-3/6 > -4/6=-2/3。"}
  ]},
  {"id":"cnm_010","name":"有理数的加法法则","unit":"第2章 有理数","section":"2.4 有理数的加法与减法","pre":["cnm_008"],"questions":[
    {"id":"cnm_010_q1","level":"basic","prompt":"计算 (-8)+5 和 (-3)+(-4)。","options":null,"correct":"-3，-7","explanation":"异号两数相加，取绝对值较大的数的符号，再用较大的绝对值减较小的：-(8-5)=-3；同号相加取相同符号，绝对值相加：-(3+4)=-7。","steps":[{"label":"第一个结果","answer":"-3"},{"label":"第二个结果","answer":"-7"}]},
    {"id":"cnm_010_q2","level":"basic","prompt":"下列计算正确的是哪一个？","options":["(-5)+3=-8","(-5)+(-3)=8","4+(-9)=5","(-2)+5=3"],"correct":"(-2)+5=3","explanation":"(-2)+5：异号相加，取 5 的符号（正），5-2=3。其余三式符号或数值有误：(-5)+3=-2，(-5)+(-3)=-8，4+(-9)=-5。"},
    {"id":"cnm_010_q3","level":"standard","prompt":"计算 (-5/6)+(1/3)，结果写成最简分数。","options":null,"correct":"-1/2","explanation":"通分：-5/6+2/6，异号相加，取负号，(5-2)/6=3/6=1/2，结果为 -1/2。"},
    {"id":"cnm_010_q4","level":"standard","prompt":"已知 |a|=6，|b|=4，且 a<0<b，求 a+b 的值。","options":null,"correct":"-2","explanation":"由 a<0 得 a=-6，由 b>0 得 b=4，所以 a+b=-6+4=-2。"}
  ]},
  {"id":"cnm_011","name":"加法运算律与简便运算","unit":"第2章 有理数","section":"2.4 有理数的加法与减法","pre":["cnm_010"],"questions":[
    {"id":"cnm_011_q1","level":"basic","prompt":"简便计算 (-7)+12+(-3)+8。","options":null,"correct":"10","explanation":"把同号的数结合：[(-7)+(-3)]+(12+8)=-10+20=10。"},
    {"id":"cnm_011_q2","level":"basic","prompt":"等式 13+(-7)+(-13)=13+(-13)+(-7) 主要运用了哪条运算律？","options":["加法结合律","加法交换律","乘法分配律"],"correct":"加法交换律","explanation":"只是交换了 (-7) 与 (-13) 的位置，没有改变加数的分组，所以用的是加法交换律。"},
    {"id":"cnm_011_q3","level":"standard","prompt":"简便计算 (-1.6)+3.7+(-2.4)+1.3。","options":null,"correct":"1","explanation":"把互相凑整的数结合：[(-1.6)+(-2.4)]+(3.7+1.3)=-4+5=1。"},
    {"id":"cnm_011_q4","level":"standard","prompt":"简便计算 (-5/2)+(7/3)+(-3/2)+(2/3)。","options":null,"correct":"-1","explanation":"同分母结合：[(-5/2)+(-3/2)]+(7/3+2/3)=-4+3=-1。"}
  ]},
  {"id":"cnm_012","name":"有理数的减法法则","unit":"第2章 有理数","section":"2.4 有理数的加法与减法","pre":["cnm_010"],"questions":[
    {"id":"cnm_012_q1","level":"basic","prompt":"计算 3-(-5) 和 (-2)-7。","options":null,"correct":"8，-9","explanation":"减去一个数等于加上它的相反数：3-(-5)=3+5=8；(-2)-7=(-2)+(-7)=-9。","steps":[{"label":"第一个结果","answer":"8"},{"label":"第二个结果","answer":"-9"}]},
    {"id":"cnm_012_q2","level":"basic","prompt":"计算 (-4)-(-9)。","options":null,"correct":"5","explanation":"(-4)-(-9)=(-4)+9=5。"},
    {"id":"cnm_012_q3","level":"basic","prompt":"下列各式中，与 5-(-3) 的值相等的是哪一个？","options":["5-3","5+3","-5+3","-5-3"],"correct":"5+3","explanation":"减去 -3 等于加上它的相反数 3，所以 5-(-3)=5+3=8。"},
    {"id":"cnm_012_q4","level":"standard","prompt":"计算 (-3/4)-(5/6)，结果写成最简分数。","options":null,"correct":"-19/12","explanation":"(-3/4)-(5/6)=(-3/4)+(-5/6)=-9/12-10/12=-19/12。"},
    {"id":"cnm_012_q5","level":"standard","prompt":"某地某天最高气温是 3 ℃，最低气温是 -9 ℃，这一天的温差是多少 ℃？","options":null,"correct":"12","explanation":"温差=最高气温-最低气温=3-(-9)=3+9=12（℃）。"}
  ]},
  {"id":"cnm_013","name":"有理数的加减混合运算","unit":"第2章 有理数","section":"2.4 有理数的加法与减法","pre":["cnm_011","cnm_012"],"questions":[
    {"id":"cnm_013_q1","level":"basic","prompt":"计算 -3+8-(-2)-5。","options":null,"correct":"2","explanation":"先化为省略括号的和：-3+8+2-5，再计算：（-3-5）+（8+2）=-8+10=2。"},
    {"id":"cnm_013_q2","level":"basic","prompt":"计算 (-4)-(-6)+(-3)。","options":null,"correct":"-1","explanation":"减法化为加法：(-4)+6+(-3)=-4+6-3=-1。"},
    {"id":"cnm_013_q3","level":"basic","prompt":"把 -3+(-5)-(-7)+2 写成省略加号和括号的和的形式，正确的是哪一个？","options":["-3-5+7+2","-3-5-7+2","-3+5+7+2","-3-5+7-2"],"correct":"-3-5+7+2","explanation":"+(-5) 写作 -5；-(-7) 写作 +7；+2 保持不变，所以是 -3-5+7+2。"},
    {"id":"cnm_013_q4","level":"standard","prompt":"计算 1/2-(-3/4)+(-5/4)-1/2。","options":null,"correct":"-1/2","explanation":"化为 1/2+3/4-5/4-1/2，1/2 与 -1/2 抵消，3/4-5/4=-1/2。"},
    {"id":"cnm_013_q5","level":"challenge","prompt":"计算 1-2+3-4+5-6+…+99-100 的值。","options":null,"correct":"-50","explanation":"两项一组：(1-2)+(3-4)+…+(99-100)，共 50 组，每组为 -1，所以和为 -50。"}
  ]},
  {"id":"cnm_014","name":"有理数的乘法法则","unit":"第2章 有理数","section":"2.5 有理数的乘法与除法","pre":["cnm_008"],"questions":[
    {"id":"cnm_014_q1","level":"basic","prompt":"计算 (-3)×(-4) 和 (-5)×2。","options":null,"correct":"12，-10","explanation":"同号两数相乘得正，绝对值相乘：(-3)×(-4)=12；异号得负：(-5)×2=-10。","steps":[{"label":"第一个结果","answer":"12"},{"label":"第二个结果","answer":"-10"}]},
    {"id":"cnm_014_q2","level":"basic","prompt":"下列各式中，结果为正数的是哪一个？","options":["(-2)×3","2×(-3)","0×(-3)","(-2)×(-3)"],"correct":"(-2)×(-3)","explanation":"同号两数相乘得正数，(-2)×(-3)=6；(-2)×3 与 2×(-3) 异号得负，0×(-3)=0。"},
    {"id":"cnm_014_q3","level":"standard","prompt":"计算 (-3/4)×(8/9)，结果写成最简分数。","options":null,"correct":"-2/3","explanation":"异号得负，绝对值相乘：3/4×8/9=24/36=2/3，所以结果是 -2/3。"},
    {"id":"cnm_014_q4","level":"standard","prompt":"当 a=-3，b=-4 时，求 ab-a 的值。","options":null,"correct":"15","explanation":"ab=(-3)×(-4)=12，ab-a=12-(-3)=12+3=15。"},
    {"id":"cnm_014_q5","level":"challenge","prompt":"已知 |a|=3，|b|=5，且 ab<0，求 ab 的值。","options":null,"correct":"-15","explanation":"ab<0 说明 a、b 异号，|ab|=|a|×|b|=15，积为负，所以 ab=-15。"}
  ]},
  {"id":"cnm_015","name":"乘法运算律与多个因数相乘","unit":"第2章 有理数","section":"2.5 有理数的乘法与除法","pre":["cnm_014"],"questions":[
    {"id":"cnm_015_q1","level":"standard","prompt":"用分配律计算 (-12)×(1/2-2/3+1/4)。","options":null,"correct":"-1","explanation":"(-12)×1/2+(-12)×(-2/3)+(-12)×1/4=-6+8-3=-1。"},
    {"id":"cnm_015_q2","level":"basic","prompt":"(-2)×3×(-4)×(-5) 的积是什么？","options":["正数","0","负数"],"correct":"负数","explanation":"几个非零因数相乘，负因数有 3 个（奇数个），积为负数；绝对值 2×3×4×5=120，所以积为 -120。"},
    {"id":"cnm_015_q3","level":"basic","prompt":"计算 (-2)×7×(-5)。","options":null,"correct":"70","explanation":"两个负因数（偶数个）积为正：先把 (-2)×(-5)=10，再 10×7=70。"},
    {"id":"cnm_015_q4","level":"standard","prompt":"计算 (-5/9)×13+(-5/9)×(-4)。","options":null,"correct":"-5","explanation":"逆用分配律提取公因数：(-5/9)×[13+(-4)]=(-5/9)×9=-5。"},
    {"id":"cnm_015_q5","level":"challenge","prompt":"5 个不等于 0 的有理数相乘，积为正数，则其中负因数的个数可能是几个？","options":["4","1","3","5"],"correct":"4","explanation":"积为正，负因数个数必须是偶数。选项中只有 4 是偶数（共 5 个因数，另一个为正数）。"}
  ]},
  {"id":"cnm_016","name":"倒数","unit":"第2章 有理数","section":"2.5 有理数的乘法与除法","pre":["cnm_014"],"questions":[
    {"id":"cnm_016_q1","level":"basic","prompt":"求 -2/5 的倒数。","options":null,"correct":"-5/2","explanation":"乘积为 1 的两个数互为倒数，(-2/5)×(-5/2)=1，所以倒数是 -5/2（倒数与原数符号相同）。"},
    {"id":"cnm_016_q2","level":"basic","prompt":"求 -4 的倒数。","options":null,"correct":"-1/4","explanation":"(-4)×(-1/4)=1，所以 -4 的倒数是 -1/4。"},
    {"id":"cnm_016_q3","level":"standard","prompt":"下列说法正确的是哪一个？","options":["0 的倒数是 0","倒数等于它本身的数是 1 和 -1","倒数等于它本身的数只有 1","一个数的倒数一定比它小"],"correct":"倒数等于它本身的数是 1 和 -1","explanation":"1×1=1，(-1)×(-1)=1，所以倒数等于本身的数是 1 和 -1；0 没有倒数；1/2 的倒数 2 比它大。"},
    {"id":"cnm_016_q4","level":"standard","prompt":"求 -1又1/2（即负的一又二分之一）的倒数，结果写成分数。","options":null,"correct":"-2/3","explanation":"-1又1/2=-3/2，倒数是 -2/3。"},
    {"id":"cnm_016_q5","level":"standard","prompt":"已知 a、b 互为倒数，c、d 互为相反数，求 4ab-3(c+d) 的值。","options":null,"correct":"4","explanation":"互为倒数 ab=1，互为相反数 c+d=0，所以原式=4×1-3×0=4。"}
  ]},
  {"id":"cnm_017","name":"有理数的除法","unit":"第2章 有理数","section":"2.5 有理数的乘法与除法","pre":["cnm_016"],"questions":[
    {"id":"cnm_017_q1","level":"standard","prompt":"计算 (-12)÷(-3/4)。","options":null,"correct":"16","explanation":"除以一个数等于乘它的倒数：(-12)×(-4/3)=16。"},
    {"id":"cnm_017_q2","level":"basic","prompt":"计算 (-18)÷6。","options":null,"correct":"-3","explanation":"异号两数相除得负，绝对值相除：18÷6=3，所以结果是 -3。"},
    {"id":"cnm_017_q3","level":"standard","prompt":"计算 (-3/8)÷(9/4)，结果写成最简分数。","options":null,"correct":"-1/6","explanation":"(-3/8)×(4/9)=-12/72=-1/6。"},
    {"id":"cnm_017_q4","level":"standard","prompt":"下列计算正确的是哪一个？","options":["(-8)÷(-2)=-4","6÷(-1/3)=-2","0÷(-5)=0","(-1)÷0=0"],"correct":"0÷(-5)=0","explanation":"0 除以任何不为 0 的数都得 0。(-8)÷(-2)=4；6÷(-1/3)=6×(-3)=-18；除数不能为 0。"},
    {"id":"cnm_017_q5","level":"standard","prompt":"一个数乘 -3/5 得 9，这个数是多少？","options":null,"correct":"-15","explanation":"这个数=9÷(-3/5)=9×(-5/3)=-15。"}
  ]},
  {"id":"cnm_018","name":"有理数的加减乘除混合运算","unit":"第2章 有理数","section":"2.5 有理数的乘法与除法","pre":["cnm_013","cnm_017"],"questions":[
    {"id":"cnm_018_q1","level":"standard","prompt":"计算 -6÷(-2)×3+(-4)。","options":null,"correct":"5","explanation":"先乘除后加减，乘除按从左到右：(-6)÷(-2)=3，3×3=9，9+(-4)=5。"},
    {"id":"cnm_018_q2","level":"basic","prompt":"计算 8-12÷(-3)。","options":null,"correct":"12","explanation":"先算除法：12÷(-3)=-4，再算 8-(-4)=12。"},
    {"id":"cnm_018_q3","level":"basic","prompt":"计算 2+3×(-4) 的结果是哪一个？","options":["-20","14","20","-10"],"correct":"-10","explanation":"先算乘法 3×(-4)=-12，再算 2+(-12)=-10。若先算加法会得到 -20。"},
    {"id":"cnm_018_q4","level":"standard","prompt":"计算 (-2)×(3-5)÷(1/2)-1。","options":null,"correct":"7","explanation":"先算括号 3-5=-2；(-2)×(-2)=4；4÷(1/2)=8；8-1=7。"},
    {"id":"cnm_018_q5","level":"challenge","prompt":"计算 (-1/2+2/3)÷(-1/6)×(-5)。","options":null,"correct":"5","explanation":"括号内 -1/2+2/3=1/6；1/6÷(-1/6)=-1；-1×(-5)=5。"}
  ]},
  {"id":"cnm_019","name":"乘方的概念","unit":"第2章 有理数","section":"2.6 有理数的乘方","pre":["cnm_014"],"questions":[
    {"id":"cnm_019_q1","level":"standard","prompt":"依次计算 (-3)³ 与 -3³。","options":null,"correct":"-27，-27","explanation":"(-3)³ 表示 3 个 (-3) 相乘，=(-3)×(-3)×(-3)=-27；-3³ 表示 3³ 的相反数，=-(3×3×3)=-27。","steps":[{"label":"第一个结果","answer":"-27"},{"label":"第二个结果","answer":"-27"}]},
    {"id":"cnm_019_q2","level":"basic","prompt":"在幂 (-5)³ 中，底数是哪一个？","options":["-5","5","-3","3"],"correct":"-5","explanation":"括号内的 -5 是相同因数，即底数；3 是指数。"},
    {"id":"cnm_019_q3","level":"standard","prompt":"下列各组中，两个式子的值相等的是哪一组？","options":["(-2)² 与 -2²","(-2)³ 与 -2³","(-3)² 与 -3²","2³ 与 3²"],"correct":"(-2)³ 与 -2³","explanation":"(-2)³=-8，-2³=-8，相等。(-2)²=4 而 -2²=-4；(-3)²=9 而 -3²=-9；2³=8 而 3²=9。"},
    {"id":"cnm_019_q4","level":"basic","prompt":"把 (-3)×(-3)×(-3)×(-3) 写成幂 (-3)^n 的形式，指数 n 是多少？","options":null,"correct":"4","explanation":"4 个 (-3) 相乘，写成 (-3)^4，指数是 4。"},
    {"id":"cnm_019_q5","level":"standard","prompt":"计算 -2²-(-2)² 的值。","options":null,"correct":"-8","explanation":"-2²=-(2×2)=-4；(-2)²=4；所以 -4-4=-8。"}
  ]},
  {"id":"cnm_020","name":"乘方的运算与符号规律","unit":"第2章 有理数","section":"2.6 有理数的乘方","pre":["cnm_019"],"questions":[
    {"id":"cnm_020_q1","level":"basic","prompt":"计算 (-2)⁴ 和 (-1/2)³。","options":null,"correct":"16，-1/8","explanation":"负数的偶次幂为正：(-2)⁴=16；负数的奇次幂为负：(-1/2)³=-1/8。","steps":[{"label":"第一个结果","answer":"16"},{"label":"第二个结果","answer":"-1/8"}]},
    {"id":"cnm_020_q2","level":"basic","prompt":"下列各数中，结果为负数的是哪一个？","options":["(-3)²","(-1)⁴","(-2)³","0⁵"],"correct":"(-2)³","explanation":"负数的奇次幂是负数：(-2)³=-8；(-3)²=9，(-1)⁴=1，0⁵=0。"},
    {"id":"cnm_020_q3","level":"basic","prompt":"计算 (-10)³。","options":null,"correct":"-1000","explanation":"(-10)³=(-10)×(-10)×(-10)=-1000（负数的奇次幂为负）。"},
    {"id":"cnm_020_q4","level":"standard","prompt":"计算 (-2/3)³，结果写成最简分数。","options":null,"correct":"-8/27","explanation":"奇次幂为负：-(2/3)³=-8/27。"},
    {"id":"cnm_020_q5","level":"challenge","prompt":"若 a=-1，求 a^2025-a^2026+a^2 的值。","options":null,"correct":"-1","explanation":"a^2025=-1，a^2026=1，a^2=1，所以 -1-1+1=-1。"}
  ]},
  {"id":"cnm_022","name":"科学记数法","unit":"第2章 有理数","section":"2.6 有理数的乘方","pre":["cnm_020"],"questions":[
    {"id":"cnm_022_q1","level":"basic","prompt":"把 3 450 000 用科学记数法表示。（选择正确的一项）","options":["3.45×10^5","34.5×10^5","3.45×10^6","0.345×10^7"],"correct":"3.45×10^6","explanation":"科学记数法 a×10^n 要求 1≤|a|<10。3 450 000 小数点向左移 6 位得 3.45，所以是 3.45×10^6。"},
    {"id":"cnm_022_q2","level":"basic","prompt":"把 8 600 000 用科学记数法写成 a×10^n（1≤a<10，n 为整数）的形式，则 n 等于多少？","options":null,"correct":"6","explanation":"8 600 000=8.6×10^6，所以 n=6。"},
    {"id":"cnm_022_q3","level":"standard","prompt":"把科学记数法 5.2×10^4 还原成原数。","options":null,"correct":"52000","explanation":"5.2×10^4=5.2×10000=52000。"},
    {"id":"cnm_022_q4","level":"standard","prompt":"地球到太阳的平均距离约为 150 000 000 km，用科学记数法表示为哪一个？","options":["15×10^7 km","1.5×10^8 km","1.5×10^7 km","0.15×10^9 km"],"correct":"1.5×10^8 km","explanation":"150 000 000 小数点向左移 8 位得 1.5，所以是 1.5×10^8；15×10^7 与 0.15×10^9 的系数不在 1 到 10 之间。"},
    {"id":"cnm_022_q5","level":"challenge","prompt":"把 -720 000 000 写成 a×10^n（1≤|a|<10）的形式，求 a+n 的值。","options":null,"correct":"0.8","explanation":"-720 000 000=-7.2×10^8，所以 a=-7.2，n=8，a+n=0.8。"}
  ]},
  {"id":"cnm_021","name":"含乘方的有理数混合运算","unit":"第2章 有理数","section":"2.7 有理数的混合运算","pre":["cnm_018","cnm_020"],"questions":[
    {"id":"cnm_021_q1","level":"standard","prompt":"计算 -2²+(-3)²÷(-3)。","options":null,"correct":"-7","explanation":"先算乘方：-2²=-4，(-3)²=9；再算除法 9÷(-3)=-3；最后 -4+(-3)=-7。"},
    {"id":"cnm_021_q2","level":"basic","prompt":"计算 (-3)²-2×5。","options":null,"correct":"-1","explanation":"先乘方 (-3)²=9，再乘 2×5=10，最后 9-10=-1。"},
    {"id":"cnm_021_q3","level":"standard","prompt":"计算 -2+3×(-2)² 的结果是哪一个？","options":["-14","4","34","10"],"correct":"10","explanation":"先算乘方 (-2)²=4，再算乘法 3×4=12，最后 -2+12=10。"},
    {"id":"cnm_021_q4","level":"standard","prompt":"计算 (-2)³÷4-(-3)×2。","options":null,"correct":"4","explanation":"(-2)³=-8，-8÷4=-2；(-3)×2=-6，-2-(-6)=4。"},
    {"id":"cnm_021_q5","level":"challenge","prompt":"计算 -1⁴-(1-0.5)×(1/3)×[2-(-3)²]，结果写成最简分数。","options":null,"correct":"1/6","explanation":"-1⁴=-1；(1-1/2)×(1/3)=1/6；[2-9]=-7；原式=-1-(1/6)×(-7)=-1+7/6=1/6。"}
  ]},
  {"id":"cnm_025","name":"用字母表示数","unit":"第3章 代数式","section":"3.1 字母表示数","pre":[],"questions":[
    {"id":"cnm_025_q1","level":"basic","prompt":"用字母 a、b 表示加法交换律。","options":["ab=ba","a+b=b+a","a+b=a−b","(a+b)+c=a+(b+c)"],"correct":"a+b=b+a","explanation":"加法交换律指两个数相加，交换加数的位置，和不变，用字母 a、b 表示为 a+b=b+a。"},
    {"id":"cnm_025_q2","level":"basic","prompt":"一本书的价格是 a 元，买 5 本这样的书一共需要多少元？","options":["a+5","a/5","a-5","5a"],"correct":"5a","explanation":"总价=单价×数量，所以 5 本书共 5×a=5a 元。"},
    {"id":"cnm_025_q3","level":"standard","prompt":"三个连续整数中最小的一个是 n，则这三个数依次为 n，n+1，n+2，它们的和可用字母表示。当 n=7 时，这三个数的和是多少？","options":null,"correct":"24","explanation":"三个数的和为 n+(n+1)+(n+2)=3n+3，当 n=7 时为 3×7+3=24（即 7+8+9=24）。"},
    {"id":"cnm_025_q4","level":"challenge","prompt":"关于用字母表示数，下列说法正确的是哪一个？","options":["字母 a 一定表示正数","-a 一定是负数","字母 a 可以取正数、负数或 0","a+b 一定大于 a"],"correct":"字母 a 可以取正数、负数或 0","explanation":"字母可以表示任意数，取值不同结果不同。a 可为负数或 0，所以 -a 不一定是负数；b 为负数或 0 时 a+b 不大于 a。字母 a 可以取正数、负数或 0，这一说法正确。"}
  ]},
  {"id":"cnm_026","name":"代数式的概念与书写规范","unit":"第3章 代数式","section":"3.2 代数式的概念","pre":["cnm_025","cnm_018"],"questions":[
    {"id":"cnm_026_q1","level":"basic","prompt":"把“a 与 b 的积的 3 倍”写成规范的代数式。","options":["3(a+b)","ab+3","3ab","a+3b"],"correct":"3ab","explanation":"a 与 b 的积是 ab，它的 3 倍是 3×ab，数字与字母相乘省略乘号且数字写在前面，写成 3ab。"},
    {"id":"cnm_026_q2","level":"basic","prompt":"下列各式中，是代数式的是哪一个？","options":["x+1=3","2a-b","3>2","x≤5"],"correct":"2a-b","explanation":"代数式是用运算符号连接数或字母的式子，不含等号和不等号。x+1=3 是等式，3>2 和 x≤5 含不等号，只有 2a-b 是代数式。"},
    {"id":"cnm_026_q3","level":"standard","prompt":"下列代数式书写规范的是哪一个？","options":["4a","a×4","1a","a÷b"],"correct":"4a","explanation":"数字与字母相乘，乘号省略且数字写在字母前，所以 a×4 应写成 4a；系数 1 省略，1a 应写成 a；除法应写成分数 a/b。"},
    {"id":"cnm_026_q4","level":"challenge","prompt":"下列 6 个式子：① 2a+1　② x=3　③ 5　④ a-b>0　⑤ m/n　⑥ π。其中是代数式的有几个？","options":null,"correct":"4","explanation":"单独的数或字母也是代数式。①③⑤⑥ 是代数式；②含等号、④含不等号，不是代数式。共 4 个。"}
  ]},
  {"id":"cnm_027","name":"列代数式","unit":"第3章 代数式","section":"3.2 代数式的概念","pre":["cnm_026"],"questions":[
    {"id":"cnm_027_q1","level":"basic","prompt":"“x 的 2 倍与 5 的差”用代数式表示。","options":["2(x−5)","5−2x","2x+5","2x-5"],"correct":"2x-5","explanation":"x 的 2 倍是 2x，与 5 的差是 2x-5（被减数是 x 的 2 倍）。"},
    {"id":"cnm_027_q2","level":"basic","prompt":"“比 m 大 7 的数”用代数式表示为哪一个？","options":["m-7","7-m","m+7","7m"],"correct":"m+7","explanation":"比 m 大 7，就是在 m 的基础上加 7，所以是 m+7。"},
    {"id":"cnm_027_q3","level":"standard","prompt":"某班男生有 x 人，女生比男生少 3 人，则全班共有 (x+(x-3)) 人。当 x=25 时，全班共有多少人？","options":null,"correct":"47","explanation":"女生人数为 x-3，全班人数为 x+(x-3)=2x-3。x=25 时，2×25-3=47。"},
    {"id":"cnm_027_q4","level":"challenge","prompt":"某商品原价 a 元（a>0），先涨价 10%，再按涨价后的价格打八折出售，则现价是多少元？","options":["0.88a","0.9a","1.18a","0.72a"],"correct":"0.88a","explanation":"涨价后为 a(1+10%)=1.1a，再打八折为 1.1a×0.8=0.88a。"}
  ]},
  {"id":"cnm_028","name":"解释代数式的实际意义","unit":"第3章 代数式","section":"3.2 代数式的概念","pre":["cnm_027"],"questions":[
    {"id":"cnm_028_q1","level":"standard","prompt":"水箱原有 100 L 水，每分钟流出 5 L。在流空前，100−5t 表示什么？t 为流出时间（分钟）。","options":["剩余水量（L）","已流出水量（L）","每分钟流出的水量（L）","水箱流空所需时间（分钟）"],"correct":"剩余水量（L）","explanation":"100 是原有水量，5t 是 t 分钟共流出的水量（每分钟 5 L），两者相减就是剩余水量。"},
    {"id":"cnm_028_q2","level":"basic","prompt":"若 a 表示一个正方形的边长（单位：cm），则代数式 4a 表示这个正方形的什么？","options":["面积","周长","对角线长","边长的一半"],"correct":"周长","explanation":"正方形有 4 条边，每条边长 a，边长之和 4a 就是周长。面积应为 a^2。","diagram":{"atlas":true,"src":"map-028-q2.webp","alt":"正方形下方标注边长 a cm。","readable":true}},
    {"id":"cnm_028_q3","level":"standard","prompt":"某书店原有图书 m 本，卖出 n 本后又进货 5 本。代数式 m-n+5 表示的是什么？","options":["卖出的图书本数","进货前书店里的图书本数","卖出和进货的图书总本数","现在书店里的图书本数"],"correct":"现在书店里的图书本数","explanation":"m-n 是卖出后剩下的本数，再加上进货的 5 本，就是现在书店里的图书本数。"},
    {"id":"cnm_028_q4","level":"standard","prompt":"水箱原有水 100 L，每分钟流出 5 L，t 分钟后剩余水量为 (100-5t) L。水箱里的水恰好放完是第几分钟？","options":null,"correct":"20","explanation":"剩余水量为 0 时 100-5t=0，解得 t=20，即第 20 分钟恰好放完。"}
  ]},
  {"id":"cnm_029","name":"代数式的值","unit":"第3章 代数式","section":"3.2 代数式的概念","pre":["cnm_026","cnm_021"],"questions":[
    {"id":"cnm_029_q1","level":"standard","prompt":"当 a=-2 时，求 3a²-a。","options":null,"correct":"14","explanation":"负数代入要加括号：3×(-2)²-(-2)=3×4+2=14。"},
    {"id":"cnm_029_q2","level":"basic","prompt":"当 x=3 时，求代数式 2x+5 的值。","options":null,"correct":"11","explanation":"把 x=3 代入：2×3+5=6+5=11。"},
    {"id":"cnm_029_q3","level":"standard","prompt":"当 x=-2/3 时，求 3x²-2x+1 的值。结果写成最简分数。","options":null,"correct":"11/3","explanation":"3×(-2/3)²-2×(-2/3)+1=3×4/9+4/3+1=4/3+4/3+1=11/3。"},
    {"id":"cnm_029_q4","level":"challenge","prompt":"已知 x-2y=3，求代数式 2x-4y+1 的值。","options":null,"correct":"7","explanation":"把 x-2y 看成整体：2x-4y+1=2(x-2y)+1=2×3+1=7。"}
  ]},
  {"id":"cnm_031","name":"单项式","unit":"第3章 代数式","section":"3.3 整式的加减","pre":["cnm_026","cnm_019"],"questions":[
    {"id":"cnm_031_q1","level":"basic","prompt":"指出 -3x²y 的系数和次数。","options":null,"correct":"-3，3","explanation":"数字因数 -3 是系数；所有字母的指数之和 2+1=3 是次数。","steps":[{"label":"系数","answer":"-3"},{"label":"次数","answer":"3"}]},
    {"id":"cnm_031_q2","level":"basic","prompt":"下列式子中，是单项式的是哪一个？","options":["a+b","2/x","-5xy","a-1"],"correct":"-5xy","explanation":"单项式是数与字母的积。a+b、a-1 是和差形式，2/x 的分母含字母，都不是单项式；-5xy 是单项式。"},
    {"id":"cnm_031_q3","level":"standard","prompt":"单项式 -x²y³z 的系数和次数依次是多少？","options":null,"correct":"-1，6","explanation":"-x²y³z 的系数是 -1（不是 1，也不是 0）；次数是 2+3+1=6。","steps":[{"label":"系数","answer":"-1"},{"label":"次数","answer":"6"}]},
    {"id":"cnm_031_q4","level":"challenge","prompt":"已知 3x^m y^3 是 5 次单项式，求 m 的值。","options":null,"correct":"2","explanation":"次数是字母指数之和，m+3=5，所以 m=2。"}
  ]},
  {"id":"cnm_032","name":"多项式与整式","unit":"第3章 代数式","section":"3.3 整式的加减","pre":["cnm_031"],"questions":[
    {"id":"cnm_032_q1","level":"basic","prompt":"指出 x²-3xy+5 的项数和次数。","options":null,"correct":"3，2","explanation":"有 x²、-3xy、5 三项；各项次数分别是 2、2、0，最高次数为 2。","steps":[{"label":"项数","answer":"3"},{"label":"次数","answer":"2"}]},
    {"id":"cnm_032_q2","level":"basic","prompt":"多项式 2x²-3x+7 的常数项是哪一个？","options":["7","-3","2","-7"],"correct":"7","explanation":"不含字母的项叫常数项，这里是 +7，常数项为 7。"},
    {"id":"cnm_032_q3","level":"standard","prompt":"下列各式中，不是整式的是哪一个？","options":["-x/2","1/(x+1)","2a-b","5"],"correct":"1/(x+1)","explanation":"整式包括单项式和多项式，分母中不能含字母。1/(x+1) 的分母含字母 x，不是整式；-x/2 是单项式，2a-b 是多项式，5 是单项式。"},
    {"id":"cnm_032_q4","level":"challenge","prompt":"若多项式 x^2 y^|m| - 3x + 1 是三次三项式，求 m 的值。 请从小到大填写。","options":null,"correct":"-1，1","explanation":"最高次项 x^2 y^|m| 的次数是 2+|m|，由 2+|m|=3 得 |m|=1，所以 m=1 或 m=-1。","steps":[{"label":"较小值","answer":"-1"},{"label":"较大值","answer":"1"}]}
  ]},
  {"id":"cnm_033","name":"同类项","unit":"第3章 代数式","section":"3.3 整式的加减","pre":["cnm_031"],"questions":[
    {"id":"cnm_033_q1","level":"basic","prompt":"3a²b 与 -a²b 是同类项吗？（回答“是”或“不是”）","options":["是","不是"],"correct":"是","explanation":"两项所含字母都是 a、b，且 a 的指数都是 2，b 的指数都是 1，所以是同类项（系数不同不影响）。"},
    {"id":"cnm_033_q2","level":"basic","prompt":"下列各组中，是同类项的是哪一组？","options":["2x 与 2y","a²b 与 ab²","3ab 与 -ba","5x² 与 5x³"],"correct":"3ab 与 -ba","explanation":"同类项要求字母相同且相同字母的指数相同。3ab 与 -ba 字母相同、指数都是 1（与字母顺序无关），是同类项；其余各组字母或指数不同。"},
    {"id":"cnm_033_q3","level":"standard","prompt":"若 3x^2 y^n 与 -5x^m y^3 是同类项，求 m+n 的值。","options":null,"correct":"5","explanation":"同类项中相同字母的指数相等：m=2，n=3，所以 m+n=5。"},
    {"id":"cnm_033_q4","level":"challenge","prompt":"下列说法正确的是哪一个？","options":["所有的常数项都不是同类项","2ab 与 2abc 是同类项","x²y 与 xy² 是同类项，因为字母相同","-3 与 5 是同类项"],"correct":"-3 与 5 是同类项","explanation":"所有常数项都是同类项，所以 -3 与 5 是同类项；2ab 与 2abc 字母不同；x²y 与 xy² 字母指数不同，都不是同类项。"}
  ]},
  {"id":"cnm_034","name":"合并同类项","unit":"第3章 代数式","section":"3.3 整式的加减","pre":["cnm_033","cnm_015"],"questions":[
    {"id":"cnm_034_q1","level":"basic","prompt":"合并 5x²-3x²+x。","options":["2x³","3x²","2x²+x","2x²−x"],"correct":"2x²+x","explanation":"5x² 与 -3x² 是同类项，系数相加 5-3=2，得 2x²，x 不是同类项，保留，结果为 2x²+x。"},
    {"id":"cnm_034_q2","level":"basic","prompt":"合并同类项 3a+5a-2a 后，结果是 ka（a≠0），求 k 的值。","options":null,"correct":"6","explanation":"同类项合并时系数相加，字母部分不变：3+5-2=6，结果为 6a。"},
    {"id":"cnm_034_q3","level":"standard","prompt":"下列合并同类项正确的是哪一个？","options":["4a²b-3ba²=a²b","3a+2b=5ab","5x²-2x²=3","2x+3x²=5x³"],"correct":"4a²b-3ba²=a²b","explanation":"4a²b 与 3ba² 是同类项，系数 4-3=1，得 a²b。3a 与 2b、2x 与 3x² 都不是同类项不能合并；5x²-2x² 合并后字母部分应保留，为 3x²。"},
    {"id":"cnm_034_q4","level":"challenge","prompt":"多项式 2x²+mx-5x+3 合并同类项后不含 x 的一次项，求 m 的值。","options":null,"correct":"5","explanation":"一次项合并为 (m-5)x，不含一次项即系数 m-5=0，所以 m=5。"}
  ]},
  {"id":"cnm_035","name":"去括号法则","unit":"第3章 代数式","section":"3.3 整式的加减","pre":["cnm_015"],"questions":[
    {"id":"cnm_035_q1","level":"basic","prompt":"去括号：-(2x-3y+1)。","options":["−2x−3y+1","−2x+3y+1","2x−3y−1","-2x+3y-1"],"correct":"-2x+3y-1","explanation":"括号前是“-”号，去括号后括号内各项都要变号：-2x+3y-1。"},
    {"id":"cnm_035_q2","level":"basic","prompt":"a+(b-c) 去括号后等于哪一个？","options":["a+b+c","a+b-c","a-b+c","a-b-c"],"correct":"a+b-c","explanation":"括号前是“+”号，去括号后括号内各项都不变号，所以是 a+b-c。"},
    {"id":"cnm_035_q3","level":"standard","prompt":"下列去括号正确的是哪一个？","options":["5-(x-2)=5-x-2","-(a-b)=-a-b","2(a-3)=2a-6","-3(x+y)=-3x+3y"],"correct":"2(a-3)=2a-6","explanation":"5-(x-2) 应为 5-x+2；-(a-b) 应为 -a+b；-3(x+y) 应为 -3x-3y；2(a-3) 用分配律 2×a-2×3=2a-6 正确。"},
    {"id":"cnm_035_q4","level":"challenge","prompt":"化简 2(x-1)-3(x-2)，结果写成 ax+b 的形式（a、b 为常数），求 a+b 的值。","options":null,"correct":"3","explanation":"2(x-1)-3(x-2)=2x-2-3x+6=-x+4，所以 a=-1，b=4，a+b=3。"}
  ]},
  {"id":"cnm_036","name":"整式的加减","unit":"第3章 代数式","section":"3.3 整式的加减","pre":["cnm_034","cnm_035"],"questions":[
    {"id":"cnm_036_q1","level":"standard","prompt":"计算 (3x²-2x)-(x²-5x+1)。","options":["2x²+3x-1","2x²−7x+1","4x²−7x+1","2x²+3x+1"],"correct":"2x²+3x-1","explanation":"去括号得 3x²-2x-x²+5x-1，合并同类项得 2x²+3x-1。"},
    {"id":"cnm_036_q2","level":"basic","prompt":"计算 (2a+3)+(a-5)，结果写成 ma+n 的形式，求 m+n 的值。","options":null,"correct":"1","explanation":"(2a+3)+(a-5)=3a-2，所以 m=3，n=-2，m+n=1。"},
    {"id":"cnm_036_q3","level":"standard","prompt":"已知 A=2x²-x，B=x²+3x-1，则 A-B 等于哪一个？","options":["x²+2x-1","x²-4x-1","3x²+2x-1","x²-4x+1"],"correct":"x²-4x+1","explanation":"A-B=2x²-x-(x²+3x-1)=2x²-x-x²-3x+1=x²-4x+1，注意括号前是负号，-1 要变成 +1。"},
    {"id":"cnm_036_q4","level":"challenge","prompt":"已知 A=x²+2x，B=2x²-x+3。化简 2A-B 后结果为 ax+b（a、b 为常数），求 a+b 的值。","options":null,"correct":"2","explanation":"2A-B=2x²+4x-2x²+x-3=5x-3，所以 a=5，b=-3，a+b=2。"}
  ]},
  {"id":"cnm_037","name":"整式化简求值","unit":"第3章 代数式","section":"3.3 整式的加减","pre":["cnm_036","cnm_029"],"questions":[
    {"id":"cnm_037_q1","level":"standard","prompt":"化简求值：2(a²-ab)-(a²-2ab)，其中 a=-1，b=2。（只填最后的值）","options":null,"correct":"1","explanation":"先化简：2a²-2ab-a²+2ab=a²，再代入 a=-1 得 (-1)²=1。"},
    {"id":"cnm_037_q2","level":"basic","prompt":"先化简再求值：(x+3)+(2x-1)，其中 x=-1。","options":null,"correct":"-1","explanation":"化简得 3x+2，代入 x=-1 得 3×(-1)+2=-1。"},
    {"id":"cnm_037_q3","level":"standard","prompt":"先化简再求值：3(x²-2x)-2(x²-3x)，其中 x=-3。","options":null,"correct":"9","explanation":"化简：3x²-6x-2x²+6x=x²，代入 x=-3 得 (-3)²=9。"},
    {"id":"cnm_037_q4","level":"challenge","prompt":"先化简再求值：2(x²y+xy²)-(2x²y-xy²)，其中 x=1/2，y=-2。","options":null,"correct":"6","explanation":"化简：2x²y+2xy²-2x²y+xy²=3xy²。代入得 3×(1/2)×(-2)²=3×(1/2)×4=6。"}
  ]},
  {"id":"cnm_038","name":"整式加减的应用","unit":"第3章 代数式","section":"3.3 整式的加减","pre":["cnm_036"],"questions":[
    {"id":"cnm_038_q1","level":"basic","prompt":"长方形长为 a+2，宽为 a，周长怎样用整式表示？（用去括号后的最简整式表示）","options":["2a+2","4a+2","4a+4","a²+2a"],"correct":"4a+4","explanation":"周长=2×(长+宽)=2×(a+2+a)=2(2a+2)=4a+4。","diagram":{"atlas":true,"src":"map-038-q1.webp","alt":"长方形的水平边标为长 a+2，竖直边标为宽 a。","readable":true}},
    {"id":"cnm_038_q2","level":"basic","prompt":"正方形的边长为 (x+1) cm，当 x=4 时，它的周长是多少 cm？","options":null,"correct":"20","explanation":"周长为 4(x+1)，x=4 时为 4×5=20（cm）。","diagram":{"atlas":true,"src":"map-038-q2.webp","alt":"正方形的边长标为 (x+1) cm。","readable":true}},
    {"id":"cnm_038_q3","level":"standard","prompt":"三角形三边的长分别是 a cm，(a+2) cm，(2a-1) cm，则它的周长是多少 cm？","options":["4a+3","3a+1","4a+1","4a-1"],"correct":"4a+1","explanation":"周长=a+(a+2)+(2a-1)=4a+1。","diagram":{"atlas":true,"src":"map-038-q3.webp","alt":"三角形左边长 a cm，底边长 (a+2) cm，右边长 (2a−1) cm。","readable":true}},
    {"id":"cnm_038_q4","level":"challenge","prompt":"三角形的第一边长 (3a+2) cm，第二边比第一边长 (a-1) cm，第三边比第二边短 3 cm。周长化简为 pa+q（p、q 为常数），求 p+q 的值。","options":null,"correct":"12","explanation":"第二边 3a+2+a-1=4a+1，第三边 4a+1-3=4a-2，周长 (3a+2)+(4a+1)+(4a-2)=11a+1，所以 p+q=12。"}
  ]},
  {"id":"cnm_039","name":"方程与方程的解","unit":"第4章 一元一次方程","section":"4.1 等式与方程","pre":["cnm_029"],"questions":[
    {"id":"cnm_039_q1","level":"basic","prompt":"x=2 是方程 3x-1=5 的解吗？（回答“是”或“不是”）","options":["是","不是"],"correct":"是","explanation":"把 x=2 代入，左边 3×2-1=5，等于右边，所以 x=2 是方程的解。"},
    {"id":"cnm_039_q2","level":"basic","prompt":"下列式子中，是方程的是哪一个？","options":["3x+1","2x-5=7","4+5=9","x>3"],"correct":"2x-5=7","explanation":"方程是含有未知数的等式。3x+1 不是等式，4+5=9 是等式但不含未知数，x>3 是不等式；只有 2x-5=7 是方程。"},
    {"id":"cnm_039_q3","level":"standard","prompt":"已知 x=-1 是方程 2x+a=5 的解，求 a 的值。","options":null,"correct":"7","explanation":"方程的解代入后等式成立：2×(-1)+a=5，所以 a=7。"},
    {"id":"cnm_039_q4","level":"challenge","prompt":"下列各数中，是方程 2(x-1)=x+3 的解的是哪一个？","options":["5","1","3","7"],"correct":"5","explanation":"逐一代入检验：x=5 时左边 2×4=8，右边 5+3=8，相等；x=1、3、7 时两边不相等。"}
  ]},
  {"id":"cnm_040","name":"等式的性质","unit":"第4章 一元一次方程","section":"4.1 等式与方程","pre":["cnm_039"],"questions":[
    {"id":"cnm_040_q1","level":"basic","prompt":"由 2x=6 如何得到 x=3？","options":["等式两边同减去 2","等式两边同除以 2","等式两边同乘 2","等式两边同加 3"],"correct":"等式两边同除以 2","explanation":"x 的系数是 2，等式两边同除以 2（不为 0 的数），得 x=3。"},
    {"id":"cnm_040_q2","level":"basic","prompt":"由 x+5=9 得到 x=4，依据的是等式的哪条性质？","options":["等式两边同加 5","等式两边同乘 5","等式两边同除以 5","等式两边同减 5"],"correct":"等式两边同减 5","explanation":"要消去左边的 +5，两边同减 5：x+5-5=9-5，得 x=4。"},
    {"id":"cnm_040_q3","level":"standard","prompt":"下列根据等式的性质所作的变形，正确的是哪一个？","options":["由 a=b，得 a-c=b+c","由 ac=bc，得 a=b","由 a=b，得 ac=bc","由 a=b，得 a+3=b-3"],"correct":"由 a=b，得 ac=bc","explanation":"等式两边乘同一个数，等式仍成立，由 a=b 得 ac=bc 正确。a-c=b+c 与 a+3=b-3 两边加减的不是同一个数；由 ac=bc 推 a=b 时，若 c=0 不能两边同除以 c。"},
    {"id":"cnm_040_q4","level":"standard","prompt":"利用等式的性质解方程 (2/3)x-1=7，求 x 的值。","options":null,"correct":"12","explanation":"两边同加 1 得 (2/3)x=8，再两边同乘 3/2（即除以 2/3）得 x=12。"}
  ]},
  {"id":"cnm_041","name":"一元一次方程的概念","unit":"第4章 一元一次方程","section":"4.2 一元一次方程及其解法","pre":["cnm_039"],"questions":[
    {"id":"cnm_041_q1","level":"basic","prompt":"x²-1=0 是一元一次方程吗？（回答“是”或“不是”）","options":["是","不是"],"correct":"不是","explanation":"一元一次方程中未知数的次数必须是 1，而这个方程中 x 的次数是 2，所以不是。"},
    {"id":"cnm_041_q2","level":"basic","prompt":"下列方程中，是一元一次方程的是哪一个？","options":["x+y=3","x²=4","1/x=2","2x+1=7"],"correct":"2x+1=7","explanation":"x+y=3 含两个未知数；x²=4 未知数次数是 2；1/x=2 的分母含未知数，不是整式方程；只有 2x+1=7 是一元一次方程。"},
    {"id":"cnm_041_q3","level":"standard","prompt":"若 (m-1)x^|m|+3=0 是关于 x 的一元一次方程，求 m 的值。","options":null,"correct":"-1","explanation":"x 的次数为 1，所以 |m|=1，m=1 或 -1；又一次项系数 m-1≠0，故 m≠1，只能 m=-1。"},
    {"id":"cnm_041_q4","level":"challenge","prompt":"关于 x 的方程 ax+b=0 是一元一次方程，a、b 需要满足什么条件？","options":["a=0","b≠0","a≠0","a、b 都不为 0"],"correct":"a≠0","explanation":"标准形式 ax+b=0 要求未知数的系数 a≠0，否则 x 项消失；b 可以是 0。"}
  ]},
  {"id":"cnm_042","name":"移项与合并同类项解方程","unit":"第4章 一元一次方程","section":"4.2 一元一次方程及其解法","pre":["cnm_040","cnm_034","cnm_041"],"questions":[
    {"id":"cnm_042_q1","level":"standard","prompt":"解方程 3x+2=x-6。（只填 x 的值）","options":null,"correct":"-4","explanation":"移项得 3x-x=-6-2，合并得 2x=-8，系数化为 1 得 x=-4。"},
    {"id":"cnm_042_q2","level":"basic","prompt":"解方程 2x-5=9。（只填 x 的值）","options":null,"correct":"7","explanation":"移项得 2x=9+5=14，系数化为 1 得 x=7。"},
    {"id":"cnm_042_q3","level":"standard","prompt":"解方程 2x+3=5x-4，结果写成最简分数。（只填 x 的值）","options":null,"correct":"7/3","explanation":"移项得 2x-5x=-4-3，即 -3x=-7，所以 x=7/3。"},
    {"id":"cnm_042_q4","level":"standard","prompt":"解方程 2x-3=5x+6 时，移项后正确的是哪一个？","options":["2x-5x=6-3","2x-5x=6+3","2x+5x=6+3","2x-5x=-3-6"],"correct":"2x-5x=6+3","explanation":"移项要变号：把 5x 移到左边变为 -5x，把 -3 移到右边变为 +3，得 2x-5x=6+3。"}
  ]},
  {"id":"cnm_043","name":"含括号的一元一次方程","unit":"第4章 一元一次方程","section":"4.2 一元一次方程及其解法","pre":["cnm_042","cnm_035"],"questions":[
    {"id":"cnm_043_q1","level":"standard","prompt":"解方程 2(x-3)=4-(x+1)。（只填 x 的值）","options":null,"correct":"3","explanation":"去括号得 2x-6=4-x-1，移项合并得 3x=9，所以 x=3。"},
    {"id":"cnm_043_q2","level":"basic","prompt":"解方程 3(x−1)=12，只填 x 的值。","options":null,"correct":"5","explanation":"两边同时除以 3，得 x−1=4，所以 x=5。"},
    {"id":"cnm_043_q3","level":"standard","prompt":"解方程 5(x+2)-3(2x-1)=4。（只填 x 的值）","options":null,"correct":"9","explanation":"去括号得 5x+10-6x+3=4，合并得 -x+13=4，所以 x=9。"},
    {"id":"cnm_043_q4","level":"challenge","prompt":"解方程 2x-3(x-1)=-2(x+1)+7。（只填 x 的值）","options":null,"correct":"2","explanation":"去括号得 2x-3x+3=-2x-2+7，即 -x+3=-2x+5，移项得 x=2。"}
  ]},
  {"id":"cnm_044","name":"含分母的一元一次方程","unit":"第4章 一元一次方程","section":"4.2 一元一次方程及其解法","pre":["cnm_043"],"questions":[
    {"id":"cnm_044_q1","level":"standard","prompt":"解方程 (x+1)/2 - x/3 = 1。（只填 x 的值）","options":null,"correct":"3","explanation":"两边同乘 6：3(x+1)-2x=6，去括号得 x+3=6，所以 x=3。"},
    {"id":"cnm_044_q2","level":"basic","prompt":"解方程 x/2 + x/3 = 5。（只填 x 的值）","options":null,"correct":"6","explanation":"两边同乘 6：3x+2x=30，即 5x=30，所以 x=6。"},
    {"id":"cnm_044_q3","level":"standard","prompt":"解方程 (2x-1)/3 = (x+2)/2。（只填 x 的值）","options":null,"correct":"8","explanation":"两边同乘 6：2(2x-1)=3(x+2)，得 4x-2=3x+6，所以 x=8。"},
    {"id":"cnm_044_q4","level":"challenge","prompt":"解方程 (x-1)/2 - (2x+1)/3 = 1。（只填 x 的值）","options":null,"correct":"-11","explanation":"两边同乘 6（注意右边的 1 也要乘 6）：3(x-1)-2(2x+1)=6，得 3x-3-4x-2=6，即 -x-5=6，所以 x=-11。"}
  ]},
  {"id":"cnm_045","name":"列一元一次方程解应用题的步骤","unit":"第4章 一元一次方程","section":"4.3 用一元一次方程解决问题","pre":["cnm_042","cnm_027"],"questions":[
    {"id":"cnm_045_q1","level":"standard","prompt":"一个数的 3 倍减 5 等于 16，求这个数。","options":null,"correct":"7","explanation":"设这个数为 x，列方程 3x-5=16，解得 3x=21，x=7。检验：3×7-5=16，符合题意。"},
    {"id":"cnm_045_q2","level":"basic","prompt":"一个数的 2 倍加 3 等于 15，设这个数为 x，列出的方程是哪一个？","options":["2x+3=15","2(x+3)=15","2x-3=15","2+3x=15"],"correct":"2x+3=15","explanation":"“这个数的 2 倍”是 2x，“加 3”是 2x+3，等于 15，所以方程为 2x+3=15。"},
    {"id":"cnm_045_q3","level":"standard","prompt":"某班有学生 45 人，男生比女生多 5 人，女生有多少人？","options":null,"correct":"20","explanation":"设女生 x 人，则男生 x+5 人，列方程 x+(x+5)=45，解得 x=20。"},
    {"id":"cnm_045_q4","level":"challenge","prompt":"三个连续偶数的和是 78，其中最大的偶数是多少？","options":null,"correct":"28","explanation":"设中间的偶数为 x，则另两个为 x-2、x+2，列方程 (x-2)+x+(x+2)=78，得 x=26，最大数为 28。"}
  ]},
  {"id":"cnm_046","name":"配套与工程问题","unit":"第4章 一元一次方程","section":"4.3 用一元一次方程解决问题","pre":["cnm_045"],"questions":[
    {"id":"cnm_046_q1","level":"basic","prompt":"甲单独做 6 天完成，乙单独做 12 天完成，合作需几天？（单位：天）","options":null,"correct":"4","explanation":"设合作需 x 天，把工作总量看作 1，则 (1/6+1/12)x=1，即 (1/4)x=1，x=4。"},
    {"id":"cnm_046_q2","level":"basic","prompt":"一项工程，甲单独做 3 天完成，乙单独做 6 天完成，两人合作需几天完成？（单位：天）","options":null,"correct":"2","explanation":"甲每天完成 1/3，乙每天完成 1/6，合作每天完成 1/2，所以需要 1÷(1/2)=2 天。"},
    {"id":"cnm_046_q3","level":"standard","prompt":"某车间有 28 名工人生产螺栓和螺母，每人每天可生产螺栓 12 个或螺母 18 个，1 个螺栓配 2 个螺母。为使每天生产的螺栓和螺母刚好配套，应安排多少人生产螺栓？","options":null,"correct":"12","explanation":"设 x 人生产螺栓，则 (28-x) 人生产螺母。螺母数是螺栓数的 2 倍：2×12x=18(28-x)，解得 x=12。"},
    {"id":"cnm_046_q4","level":"challenge","prompt":"一项工程，甲单独做 10 天完成，乙单独做 15 天完成。先由甲单独做 5 天，剩下的由两人合作，还需几天完成？（单位：天）","options":null,"correct":"3","explanation":"甲做 5 天后剩 1-5/10=1/2。两人合作每天完成 1/10+1/15=1/6，所以还需 (1/2)÷(1/6)=3 天。"}
  ]},
  {"id":"cnm_047","name":"行程问题（相遇与追及）","unit":"第4章 一元一次方程","section":"4.3 用一元一次方程解决问题","pre":["cnm_045"],"questions":[
    {"id":"cnm_047_q1","level":"basic","prompt":"甲乙相距 100 km，相向而行，速度 30 与 20 km/h，几小时相遇？（单位：小时）","options":null,"correct":"2","explanation":"相遇问题：路程和=速度和×时间，(30+20)t=100，所以 t=2。"},
    {"id":"cnm_047_q2","level":"basic","prompt":"甲、乙两人从相距 60 km 的两地同时出发相向而行，速度分别是 4 km/h 和 6 km/h，几小时后相遇？（单位：小时）","options":null,"correct":"6","explanation":"设 t 小时后相遇，4t+6t=60，解得 t=6。"},
    {"id":"cnm_047_q3","level":"standard","prompt":"甲以 4 km/h 的速度先出发，2 小时后乙以 6 km/h 的速度从同一地点同向出发，乙出发后几小时追上甲？（单位：小时）","options":null,"correct":"4","explanation":"追及问题：设乙出发后 t 小时追上，则 6t=4(t+2)，解得 t=4。"},
    {"id":"cnm_047_q4","level":"challenge","prompt":"两车相距 300 km，同时相向而行，速度分别为 60 km/h 和 40 km/h，几小时后两车相距 50 km（此时尚未相遇）？（单位：小时）","options":null,"correct":"2.5","explanation":"尚未相遇时，两车共行驶了 300-50=250 km，设 t 小时，则 (60+40)t=250，解得 t=2.5。"}
  ]},
  {"id":"cnm_048","name":"销售与利润问题","unit":"第4章 一元一次方程","section":"4.3 用一元一次方程解决问题","pre":["cnm_045"],"questions":[
    {"id":"cnm_048_q1","level":"basic","prompt":"一件商品进价 80 元，利润率 25%，售价多少？（单位：元）","options":null,"correct":"100","explanation":"利润=进价×利润率=80×25%=20 元，售价=进价+利润=100 元。"},
    {"id":"cnm_048_q2","level":"basic","prompt":"一件标价 200 元的商品打八折出售，售价是多少元？","options":null,"correct":"160","explanation":"打八折即按标价的 80% 出售，200×0.8=160 元。"},
    {"id":"cnm_048_q3","level":"standard","prompt":"某商品标价 150 元，打九折出售，仍获利 35 元，求这件商品的进价（单位：元）。","options":null,"correct":"100","explanation":"售价为 150×0.9=135 元。设进价为 x，则 135-x=35，解得 x=100。"},
    {"id":"cnm_048_q4","level":"challenge","prompt":"某商品按标价的八折出售，售价为 240 元，此时利润率为 20%，求这件商品的进价（单位：元）。","options":null,"correct":"200","explanation":"设进价为 x，则售价=x(1+20%)=240，所以 1.2x=240，x=200。"}
  ]},
  {"id":"cnm_049","name":"分段计费与方案选择","unit":"第4章 一元一次方程","section":"4.3 用一元一次方程解决问题","pre":["cnm_045"],"questions":[
    {"id":"cnm_049_q1","level":"standard","prompt":"方案甲每月 20 元+0.1 元/分钟，乙每月 0 元+0.2 元/分钟，通话多少分钟费用相同？（单位：分钟）","options":null,"correct":"200","explanation":"设通话 t 分钟，20+0.1t=0.2t，解得 0.1t=20，t=200。"},
    {"id":"cnm_049_q2","level":"basic","prompt":"某通话方案月租 10 元，另外每分钟收费 0.2 元。一个月通话 50 分钟，费用是多少元？","options":null,"correct":"20","explanation":"费用=月租+通话费=10+0.2×50=10+10=20 元。"},
    {"id":"cnm_049_q3","level":"standard","prompt":"租车方案 A：每天 100 元，另按 2 元/km 计费；方案 B：每天 50 元，另按 3 元/km 计费。一天行驶多少 km 时两种方案费用相同？（单位：km）","options":null,"correct":"50","explanation":"设行驶 x km，100+2x=50+3x，解得 x=50。"},
    {"id":"cnm_049_q4","level":"challenge","prompt":"方案甲：月租 30 元，另 0.1 元/分钟；方案乙：无月租，0.15 元/分钟。某人每月通话 500 分钟，选哪种方案更省钱？","options":["甲方案更省","乙方案更省","两种方案费用相同"],"correct":"乙方案更省","explanation":"甲：30+0.1×500=80 元；乙：0.15×500=75 元。乙更省。（两方案相等时 30+0.1t=0.15t，t=600，通话少于 600 分钟乙更省。）"}
  ]},
  {"id":"cnm_051","name":"从不同方向看与立体图形的展开图","unit":"第5章 走进几何世界","section":"本章综合","pre":["cnm_050"],"questions":[
    {"id":"cnm_051_q1","level":"basic","prompt":"正方体的平面展开图（经旋转、翻转后能重合的算同一种）共有几种？每种展开图由几个正方形组成？","options":null,"correct":"11，6","explanation":"正方体的展开图共有 11 种（1-4-1 型 6 种、2-3-1 型 3 种、2-2-2 型 1 种、3-3 型 1 种），每种都由 6 个相同的正方形组成。","steps":[{"label":"展开图种数","answer":"11"},{"label":"小正方形数","answer":"6"}],"diagram":{"atlas":true,"src":"map-051-q1.webp","alt":"正方体的一种展开图，中间一排正方形，第二个正方形上、下各连接一个正方形。","readable":true}},
    {"id":"cnm_051_q2","level":"basic","prompt":"一个直立放置的圆柱，从正面看和从上面看分别得到什么图形？","options":["圆，长方形","长方形，圆","长方形，长方形","圆，圆"],"correct":"长方形，圆","explanation":"直立的圆柱从正面看是长方形，从上面看是底面的圆。","diagram":{"atlas":true,"src":"map-051-q2.webp","alt":"圆柱直立放置，上、下底面平行，底面被遮住的部分用虚线表示。","readable":true}},
    {"id":"cnm_051_q3","level":"basic","prompt":"用小立方块搭几何体：底层是 2 行 2 列共 4 个小立方块，第二层只在其中一个角上放 1 个小立方块。从上面看，能看到几个小正方形？","options":null,"correct":"4","explanation":"从正上方看，第二层的小立方块遮住它正下方的一个。能看到第二层的 1 个顶面和底层的 3 个顶面，共 4 个。","diagram":{"atlas":true,"src":"map-051-q3.webp","alt":"底层小立方块排成两行两列，在前排左边的一块上再放一块。","readable":true}},
    {"id":"cnm_051_q4","level":"standard","prompt":"下列由 6 个相同的小正方形拼成的图形中，不能折叠成正方体的是","options":["一行 4 个，其下方再有 2 个，紧贴在这一行最左边两个小正方形的正下方（成田字形）","第一行 3 个，第二行 3 个，第二行最左边的小正方形紧贴在第一行最右边小正方形的正下方","三行各 2 个，每行都比上一行向右错开一格，相邻两行恰有一个小正方形上下紧贴","中间一行 4 个，上面 1 个、下面 1 个，分别紧贴在中间一行某个小正方形的上方和下方"],"correct":"一行 4 个，其下方再有 2 个，紧贴在这一行最左边两个小正方形的正下方（成田字形）","explanation":"含有 2×2 田字形的图形不能折成正方体（会有面重叠）；其余三种分别是 3-3 型、2-2-2 型、1-4-1 型，都是正方体的展开图。","diagram":{"atlas":true,"src":"map-051-q4.webp","alt":"每个选项均由等大的正方形拼成。A 上排四格，左边两格下方各一格。B 两排各三格，下排首格在上排末格正下方。C 三排各两格，每排向右错开一格。D 一排四格，第二格上、下各一格。","readable":true}},
    {"id":"cnm_051_q5","level":"challenge","prompt":"正方体展开图如下：中间一行 4 个小正方形，从左到右依次标有数字 1、2、3、4；标 5 的小正方形紧贴在“2”的正上方，标 6 的小正方形紧贴在“4”的正下方。折成正方体后，与标有 2 的面相对的面上的数字是几？","options":null,"correct":"4","explanation":"中间一行 4 个面围成一圈，隔一个面相对：1 与 3 相对，2 与 4 相对；5 与 6 相对。所以与 2 相对的是 4。","diagram":{"atlas":true,"src":"map-051-q5.webp","alt":"展开图中间一排依次为 1、2、3、4，5 在 2 正上方，6 在 4 正下方。","readable":true}}
  ]},
  {"id":"cnm_050","name":"立体图形与平面图形","unit":"第5章 走进几何世界","section":"5.1 观察 抽象","pre":[],"questions":[
    {"id":"cnm_050_q1","level":"basic","prompt":"圆柱的侧面展开后是什么平面图形？","options":["三角形","圆","长方形","扇形"],"correct":"长方形","explanation":"沿圆柱的高剪开侧面并展平，得到长方形，它的长是底面圆的周长，宽是圆柱的高。","diagram":{"atlas":true,"src":"map-050-q1.webp","alt":"上方是直立的圆柱。下方四种图形依次为 A 三角形，B 圆，C 长方形，D 扇形。","readable":true}},
    {"id":"cnm_050_q2","level":"basic","prompt":"下列图形中，属于立体图形的是","options":["球","圆","三角形","梯形"],"correct":"球","explanation":"球占有空间的一部分，是立体图形；圆、三角形、梯形都在同一平面内，是平面图形。","diagram":{"atlas":true,"src":"map-050-q2.webp","alt":"A 球，B 圆，C 三角形，D 梯形。","readable":true}},
    {"id":"cnm_050_q3","level":"standard","prompt":"一个六棱柱共有几个面？（含上、下两个底面）","options":null,"correct":"8","explanation":"六棱柱有 6 个侧面，再加上、下 2 个底面，共 6+2=8 个面。","diagram":{"atlas":true,"src":"map-050-q3.webp","alt":"直立的六棱柱，上、下底面的对应顶点用侧棱连接，虚线表示被遮住的棱。","readable":true}},
    {"id":"cnm_050_q4","level":"challenge","prompt":"一个棱柱共有 21 条棱，这个棱柱是几棱柱？（填数字，如五棱柱填 5）","options":null,"correct":"7","explanation":"n 棱柱有 3n 条棱（上、下底面各 n 条，侧棱 n 条），3n=21，n=7，是七棱柱。","diagram":{"atlas":true,"src":"map-050-q4.webp","alt":"一个直立的棱柱，上、下底面形状相同，对应顶点用侧棱连接，虚线表示被遮住的棱。","readable":true}}
  ]},
  {"id":"cnm_052","name":"点、线、面、体","unit":"第5章 走进几何世界","section":"5.2 运动 想象","pre":["cnm_050"],"questions":[
    {"id":"cnm_052_q1","level":"basic","prompt":"直角三角形绕一条直角边旋转一周得到什么几何体？","options":["圆柱","球","圆锥","棱锥"],"correct":"圆锥","explanation":"直角三角形绕一条直角边旋转一周，斜边扫出圆锥的侧面，另一条直角边扫出底面，得到圆锥。","diagram":{"atlas":true,"src":"map-052-q1.webp","alt":"直角三角形绕左侧竖直的直角边旋转，虚线表示旋转轴。","readable":true}},
    {"id":"cnm_052_q2","level":"basic","prompt":"用笔尖在纸上快速划过会留下一条线，这个现象说明","options":["线动成面","点动成线","面动成体","体动成面"],"correct":"点动成线","explanation":"笔尖可以看作一个点，点运动形成线，即“点动成线”。"},
    {"id":"cnm_052_q3","level":"basic","prompt":"一个长方体有几个顶点、几条棱、几个面？","options":null,"correct":"8，12，6","explanation":"长方体有上、下两个面各 4 个顶点共 8 个顶点；每个面 4 条棱，上、下面共 8 条，加上 4 条侧棱共 12 条；共有 6 个面。","steps":[{"label":"顶点数","answer":"8"},{"label":"棱数","answer":"12"},{"label":"面数","answer":"6"}],"diagram":{"atlas":true,"src":"map-052-q3.webp","alt":"长方体示意图，虚线表示被遮住的棱。","readable":true}},
    {"id":"cnm_052_q4","level":"standard","prompt":"下列现象中，能说明“面动成体”的是","options":["将一个直角三角形绕直角边旋转一周，形成一个圆锥","汽车的雨刷在挡风玻璃上扫出一个扇形区域","流星划过夜空留下一道亮线","用笔尖在纸上画出一条曲线"],"correct":"将一个直角三角形绕直角边旋转一周，形成一个圆锥","explanation":"直角三角形是面，旋转后得到立体图形圆锥，是面动成体；雨刷是线动成面，流星、笔尖是点动成线。","diagram":{"atlas":true,"src":"map-052-q4.webp","alt":"A 直角三角形绕直角边旋转，B 雨刷在挡风玻璃上扫过，C 流星划过夜空，D 笔尖画出曲线。","readable":true}},
    {"id":"cnm_052_q5","level":"challenge","prompt":"一个长方形的长为 4 cm，宽为 3 cm，绕它的长边所在直线旋转一周得到一个圆柱。取 π=3.14，这个圆柱的体积是多少 cm^3？（结果保留两位小数）","options":null,"correct":"113.04","explanation":"绕长边旋转，圆柱的高为 4，底面半径为 3，体积 V=π×3^2×4=36π=36×3.14=113.04。","diagram":{"atlas":true,"src":"map-052-q5.webp","alt":"长方形的竖直边长 4 cm，水平边长 3 cm，绕左侧竖直边所在直线旋转。","readable":true}}
  ]},
  {"id":"cnm_053","name":"直线、射线、线段","unit":"第6章 平面图形的初步认识","section":"6.1 直线、射线、线段","pre":["cnm_052"],"questions":[
    {"id":"cnm_053_q1","level":"basic","prompt":"直线、射线、线段中，哪个可延伸无限长且有两个方向？","options":["直线","射线","线段"],"correct":"直线","explanation":"直线向两端无限延伸；射线只向一个方向无限延伸；线段有两个端点，不能延伸。"},
    {"id":"cnm_053_q2","level":"basic","prompt":"关于射线 AB，下列说法正确的是","options":["端点是 B，向 BA 方向无限延伸","端点是 A，向 AB 方向无限延伸","有 A、B 两个端点","可以向两个方向无限延伸"],"correct":"端点是 A，向 AB 方向无限延伸","explanation":"射线 AB 以 A 为端点，经过点 B，向 AB 方向无限延伸，端点字母写在前面。"},
    {"id":"cnm_053_q3","level":"standard","prompt":"直线 l 上依次有 A、B、C、D 四个点，以这些点为端点的线段共有几条？","options":null,"correct":"6","explanation":"每两个点确定一条线段，共 4×3÷2=6 条：AB、AC、AD、BC、BD、CD。"},
    {"id":"cnm_053_q4","level":"standard","prompt":"下列说法正确的是","options":["线段 AB 与线段 BA 是不同的线段","射线 AB 与射线 BA 是同一条射线","直线可以度量长度","直线 AB 与直线 BA 是同一条直线"],"correct":"直线 AB 与直线 BA 是同一条直线","explanation":"直线 AB 与直线 BA 表示同一条直线；线段 AB 与 BA 是同一条线段；射线 AB 与 BA 端点不同，不是同一条射线；直线无法度量长度。"},
    {"id":"cnm_053_q5","level":"challenge","prompt":"平面内有 5 个点，其中任意三点都不在同一条直线上，过其中每两点画一条直线，可以画几条直线？","options":null,"correct":"10","explanation":"任意三点不共线，则每两点确定一条不同的直线，共 5×4÷2=10 条。"}
  ]},
  {"id":"cnm_054","name":"直线与线段的基本事实","unit":"第6章 平面图形的初步认识","section":"6.1 直线、射线、线段","pre":["cnm_053"],"questions":[
    {"id":"cnm_054_q1","level":"basic","prompt":"为什么木工弹墨线只需固定两点？","options":["垂线段最短","两点确定一条直线","两点之间线段最短","过直线外一点有且只有一条直线与已知直线平行"],"correct":"两点确定一条直线","explanation":"墨线固定两个点后，经过这两点的直线只有一条，所以位置就确定了，依据是“两点确定一条直线”。"},
    {"id":"cnm_054_q2","level":"basic","prompt":"下列现象中，可以用“两点确定一条直线”解释的是","options":["用两个钉子把一根木条固定在墙上","把弯曲的河道改直，缩短航程","从教室门口走到讲台，沿直线走最近","测量跳远成绩时，量取落地点到起跳线的垂线段"],"correct":"用两个钉子把一根木条固定在墙上","explanation":"两个钉子相当于两个点，经过两点的直线唯一，所以木条被固定；其余分别是“两点之间线段最短”和“垂线段最短”的应用。"},
    {"id":"cnm_054_q3","level":"basic","prompt":"平面上有不在同一条直线上的 3 个点，经过每两点画一条直线，共可画几条直线？","options":null,"correct":"3","explanation":"两点确定一条直线，3 个点任取两点有 3 种取法，且这 3 条直线互不相同，共 3 条。"},
    {"id":"cnm_054_q4","level":"standard","prompt":"把弯曲的公路改直，就能缩短路程，其数学依据是","options":["垂线段最短","两点确定一条直线","同角的补角相等","两点之间线段最短"],"correct":"两点之间线段最短","explanation":"弯路改直后，起点和终点之间的路线变成线段，由“两点之间线段最短”可知路程缩短。"},
    {"id":"cnm_054_q5","level":"challenge","prompt":"已知 A、B 两点间的距离为 7 cm，点 C 是平面内任意一点，AC+BC 的最小值是多少 cm？","options":null,"correct":"7","explanation":"由“两点之间线段最短”，AC+BC≥AB=7 cm，当点 C 在线段 AB 上时取到等号，所以最小值为 7。"}
  ]},
  {"id":"cnm_055","name":"线段的比较与运算","unit":"第6章 平面图形的初步认识","section":"6.1 直线、射线、线段","pre":["cnm_053"],"questions":[
    {"id":"cnm_055_q1","level":"basic","prompt":"点 M 是线段 AB 中点，AB=8，AM 多长？（只填数值）","options":null,"correct":"4","explanation":"中点把线段分成相等的两段，AM=AB÷2=8÷2=4。"},
    {"id":"cnm_055_q2","level":"basic","prompt":"点 C 在线段 AB 上，AC=5 cm，CB=3 cm，则 AB 的长是多少 cm？","options":null,"correct":"8","explanation":"点 C 在线段 AB 上，AB=AC+CB=5+3=8 cm。"},
    {"id":"cnm_055_q3","level":"basic","prompt":"用叠合法比较线段 AB 与 CD 的长短：使点 A 与点 C 重合，射线 AB 与射线 CD 同向，结果点 B 落在线段 CD 的内部（不与点 D 重合）。则 AB 与 CD 的大小关系是","options":["AB>CD","AB<CD","AB=CD","无法比较"],"correct":"AB<CD","explanation":"点 B 落在线段 CD 内部，说明 AB 只是 CD 的一部分，所以 AB<CD。"},
    {"id":"cnm_055_q4","level":"standard","prompt":"点 M 是线段 AB 的中点，点 N 是线段 AM 的中点，AB=24 cm，求 NB 的长（单位：cm）。","options":null,"correct":"18","explanation":"AM=12，AN=6，所以 NB=AB-AN=24-6=18 cm。"},
    {"id":"cnm_055_q5","level":"challenge","prompt":"A、B、C 三点在同一条直线上，AB=10 cm，BC=4 cm，则 AC 的长是多少 cm？ 请从小到大填写。","options":null,"correct":"6，14","explanation":"分两种情况：点 C 在 AB 延长线上时 AC=10+4=14；点 C 在线段 AB 上时 AC=10-4=6。","steps":[{"label":"较小值","answer":"6"},{"label":"较大值","answer":"14"}]}
  ]},
  {"id":"cnm_056","name":"角的概念与表示","unit":"第6章 平面图形的初步认识","section":"6.2 角","pre":["cnm_053"],"questions":[
    {"id":"cnm_056_q1","level":"basic","prompt":"∠AOB 的顶点是哪一点？","options":["点 O","点 A","点 B"],"correct":"点 O","explanation":"用三个大写字母表示角时，中间的字母表示顶点，所以 ∠AOB 的顶点是点 O。","diagram":{"atlas":true,"src":"map-056-q1.webp","alt":"两条射线 OA、OB 向右张开，A 在上，B 在下，角内有一条小弧线。","readable":true}},
    {"id":"cnm_056_q2","level":"basic","prompt":"平角的度数是多少度？","options":null,"correct":"180","explanation":"射线绕端点旋转，终边与始边成一条直线时形成平角，它是周角 360° 的一半，即 180°。"},
    {"id":"cnm_056_q3","level":"basic","prompt":"射线 OA 绕端点 O 旋转，当终边第一次与始边成一条直线时，所形成的角叫做","options":["直角","平角","周角","钝角"],"correct":"平角","explanation":"终边与始边成一条直线时形成的角是平角（180°）；继续旋转到与始边重合时形成周角。"},
    {"id":"cnm_056_q4","level":"standard","prompt":"从点 O 引出 4 条射线 OA、OB、OC、OD，它们依次排列，且 ∠AOD 小于平角，则图中小于平角的角共有几个？","options":null,"correct":"6","explanation":"每两条射线构成一个角，共 4×3÷2=6 个：∠AOB、∠AOC、∠AOD、∠BOC、∠BOD、∠COD。","diagram":{"atlas":true,"src":"map-056-q4.webp","alt":"射线 OA、OB、OC、OD 从点 O 出发，由左至右依次排列在小于平角的范围内。","readable":true}},
    {"id":"cnm_056_q5","level":"standard","prompt":"下列关于角的表示，正确的是","options":["∠AOB 与 ∠BOA 表示不同的两个角","无论顶点处有几个角，都可以用 ∠O 表示","∠1 是用三个大写字母记出的角","∠AOB 中，中间的字母 O 表示角的顶点"],"correct":"∠AOB 中，中间的字母 O 表示角的顶点","explanation":"用三个大写字母表示角时，顶点字母写在中间，∠AOB 与 ∠BOA 是同一个角；顶点处有多个角时不能只用顶点字母表示；∠1 是用数字表示的角。"}
  ]},
  {"id":"cnm_057","name":"度、分、秒及其换算","unit":"第6章 平面图形的初步认识","section":"6.2 角","pre":["cnm_056"],"questions":[
    {"id":"cnm_057_q1","level":"basic","prompt":"把 35°30′ 化成度。（只填数值，单位：度）","options":null,"correct":"35.5","explanation":"因为 1′=1/60°，所以 30′=0.5°，35°30′=35.5°。"},
    {"id":"cnm_057_q2","level":"basic","prompt":"1.25° 等于多少分（′）？","options":null,"correct":"75","explanation":"1°=60′，所以 1.25°=1.25×60′=75′。"},
    {"id":"cnm_057_q3","level":"standard","prompt":"计算 37°42′ + 25°30′，结果写成 a°b′ 的形式，依次填 a、b。","options":null,"correct":"63，12","explanation":"度加度、分加分：62°72′，因为 72′=1°12′，所以结果是 63°12′。","steps":[{"label":"度数 a","answer":"63"},{"label":"分数 b","answer":"12"}]},
    {"id":"cnm_057_q4","level":"standard","prompt":"把 18°15′36″ 化成度。（只填数值，单位：度）","options":null,"correct":"18.26","explanation":"15′=15/60°=0.25°，36″=36/3600°=0.01°，所以 18°15′36″=18.26°。"},
    {"id":"cnm_057_q5","level":"challenge","prompt":"计算 90° − 38°27′，结果写成 a°b′ 的形式，依次填 a、b。","options":null,"correct":"51，33","explanation":"把 90° 写成 89°60′，则 89°60′-38°27′=51°33′。","steps":[{"label":"度数 a","answer":"51"},{"label":"分数 b","answer":"33"}]}
  ]},
  {"id":"cnm_058","name":"角的比较与运算（含角平分线）","unit":"第6章 平面图形的初步认识","section":"6.2 角","pre":["cnm_056"],"questions":[
    {"id":"cnm_058_q1","level":"basic","prompt":"OC 平分 ∠AOB=80°，∠AOC 多大？（单位：度，只填数值）","options":null,"correct":"40","explanation":"角平分线把角分成相等的两部分，∠AOC=80°÷2=40°。"},
    {"id":"cnm_058_q2","level":"basic","prompt":"∠AOB=30°，∠BOC=45°，射线 OB 在 ∠AOC 的内部，则 ∠AOC 是多少度？","options":null,"correct":"75","explanation":"射线 OB 在 ∠AOC 内部，∠AOC=∠AOB+∠BOC=30°+45°=75°。"},
    {"id":"cnm_058_q3","level":"basic","prompt":"OC 是 ∠AOB 的平分线，下列结论中不正确的是","options":["∠AOC=∠BOC","∠AOC=1/2∠AOB","∠AOB=2∠BOC","∠AOC=2∠AOB"],"correct":"∠AOC=2∠AOB","explanation":"平分线把角分成相等的两份，∠AOC=∠BOC=1/2∠AOB，∠AOB=2∠BOC；∠AOC=2∠AOB 错误。"},
    {"id":"cnm_058_q4","level":"standard","prompt":"∠AOB=100°，射线 OC 在 ∠AOB 的内部，且 ∠AOC=3∠BOC，则 ∠BOC 是多少度？","options":null,"correct":"25","explanation":"设 ∠BOC=x，则 ∠AOC=3x，x+3x=100°，解得 x=25°。"},
    {"id":"cnm_058_q5","level":"challenge","prompt":"已知 ∠AOB=70°，∠BOC=30°，且 O、A、B、C 在同一平面内，则 ∠AOC 的度数是多少？ 请从小到大填写。","options":null,"correct":"40，100","explanation":"射线 OC 可能在 ∠AOB 外部（∠AOC=70°+30°=100°），也可能在 ∠AOB 内部（∠AOC=70°-30°=40°），两种情况都成立。","steps":[{"label":"较小值","answer":"40"},{"label":"较大值","answer":"100"}]}
  ]},
  {"id":"cnm_062","name":"邻补角","unit":"第6章 平面图形的初步认识","section":"6.3 相交线","pre":[],"questions":[
    {"id":"cnm_062_q1","level":"basic","prompt":"两条直线相交，若一个角为 70°，它的邻补角是多少？（单位：度，只填数值）","options":null,"correct":"110","explanation":"邻补角互补，所以邻补角=180°-70°=110°。"},
    {"id":"cnm_062_q2","level":"basic","prompt":"关于邻补角，下列说法正确的是","options":["邻补角相等","邻补角互补","邻补角互余","互补的两个角一定是邻补角"],"correct":"邻补角互补","explanation":"邻补角有一条公共边，另一边互为反向延长线，所以和为 180°，互补；但互补的两个角不一定有公共边，不一定是邻补角。"},
    {"id":"cnm_062_q3","level":"standard","prompt":"两直线相交，所成的一个角是它的邻补角的 2 倍，这个角是多少度？","options":null,"correct":"120","explanation":"设邻补角为 x°，则这个角为 2x°，x+2x=180，x=60，所以这个角是 120°。"},
    {"id":"cnm_062_q4","level":"standard","prompt":"两直线相交所成的四个角中，共有几对邻补角？","options":null,"correct":"4","explanation":"每个角有 2 个邻补角，4×2÷2=4 对。"},
    {"id":"cnm_062_q5","level":"challenge","prompt":"两直线相交，其中一个角比它的邻补角大 40°，这个角是多少度？","options":null,"correct":"110","explanation":"设这个角为 x°，则 x-(180-x)=40，2x=220，x=110。"}
  ]},
  {"id":"cnm_063","name":"对顶角及其性质","unit":"第6章 平面图形的初步认识","section":"6.3 相交线","pre":["cnm_062"],"questions":[
    {"id":"cnm_063_q1","level":"basic","prompt":"两直线相交，∠1=50°，∠1 的对顶角是多少？（单位：度，只填数值）","options":null,"correct":"50","explanation":"∠1 的邻补角为 130°，对顶角是这个邻补角的邻补角，为 180°-130°=50°，即对顶角相等。","diagram":{"atlas":true,"src":"map-063-q1.webp","alt":"两直线交叉，∠1 是下方的锐角，上方的角也用圆弧标出。","readable":true}},
    {"id":"cnm_063_q2","level":"basic","prompt":"直线 AB、CD 相交于点 O，O 在线段 AB 和 CD 的内部。下列各组角中互为对顶角的是","options":["∠AOC 与 ∠BOC","∠AOC 与 ∠AOD","∠AOD 与 ∠BOD","∠AOC 与 ∠BOD"],"correct":"∠AOC 与 ∠BOD","explanation":"OA 与 OB、OC 与 OD 互为反向延长线，所以 ∠AOC 与 ∠BOD 是对顶角；其余各组都有一条公共边，是邻补角。"},
    {"id":"cnm_063_q3","level":"standard","prompt":"直线 AB、CD 相交于点 O，O 在线段 AB 和 CD 的内部。∠AOC=4x-15°，∠BOD=2x+35°，求 ∠AOC 的度数。","options":null,"correct":"85","explanation":"∠AOC 与 ∠BOD 是对顶角，相等：4x-15=2x+35，x=25，∠AOC=4×25-15=85°。"},
    {"id":"cnm_063_q4","level":"standard","prompt":"直线 AB、CD 相交于点 O，O 在线段 AB 和 CD 的内部。∠AOC+∠BOD=100°，则 ∠AOD 是多少度？","options":null,"correct":"130","explanation":"∠AOC=∠BOD，所以 ∠AOC=50°，∠AOD=180°-50°=130°。"},
    {"id":"cnm_063_q5","level":"challenge","prompt":"三条不同的直线相交于同一点 O，把任意两条不共线的射线所成的小于平角的角都算作一个角，那么图中共有几对对顶角？","options":null,"correct":"6","explanation":"6 条射线两两组成的小于平角的角共 6×5÷2-3=12 个，每个角恰有一个对顶角，所以有 12÷2=6 对。","diagram":{"atlas":true,"src":"map-063-q5.webp","alt":"三条方向不同的直线都经过同一点 O。","readable":true}}
  ]},
  {"id":"cnm_064","name":"垂线","unit":"第6章 平面图形的初步认识","section":"6.3 相交线","pre":["cnm_056"],"questions":[
    {"id":"cnm_064_q1","level":"basic","prompt":"同一平面内过一点有几条直线与已知直线垂直？（填数字）","options":null,"correct":"1","explanation":"在同一平面内，过一点有且只有一条直线与已知直线垂直。"},
    {"id":"cnm_064_q2","level":"basic","prompt":"“直线 a 垂直于直线 b”用符号表示为","options":["a∥b","a⊥b","a=b","a∠b"],"correct":"a⊥b","explanation":"垂直的符号是“⊥”，记作 a⊥b；“∥”表示平行。"},
    {"id":"cnm_064_q3","level":"standard","prompt":"用三角尺过直线 l 外一点 P 作 l 的垂线，正确的做法是","options":["使三角尺的一条直角边与 l 重合，沿 l 移动三角尺，使另一条直角边经过点 P，再沿这条直角边画直线","使三角尺的斜边与 l 重合，过点 P 沿斜边方向画直线","任意过点 P 画一条直线，再用量角器量出它与 l 的夹角约为 90°","使三角尺的一个锐角的顶点落在点 P 上，再沿斜边画直线"],"correct":"使三角尺的一条直角边与 l 重合，沿 l 移动三角尺，使另一条直角边经过点 P，再沿这条直角边画直线","explanation":"直角边与 l 重合，另一条直角边就垂直于 l，平移三角尺使它过点 P 后画线，所得直线过 P 且垂直于 l。"},
    {"id":"cnm_064_q4","level":"standard","prompt":"在同一平面内，a、b、c 是三条不同的直线，若 a⊥b，b⊥c，则 a 与 c 的位置关系是","options":["a⊥c","a 与 c 相交但不垂直","a∥c","a 与 c 重合"],"correct":"a∥c","explanation":"a、c 都垂直于 b，在同一平面内两条直线垂直于同一条直线，则它们互相平行，所以 a∥c。"},
    {"id":"cnm_064_q5","level":"challenge","prompt":"直线 AB 与 CD 相交于点 O，O 在线段 AB 和 CD 的内部。OE⊥AB，且射线 OE 在 ∠AOD 的内部，∠AOC=50°，求 ∠COE 的度数。","options":null,"correct":"140","explanation":"OA 在 OC 与 OE 之间，∠AOE=90°，所以 ∠COE=∠AOC+∠AOE=50°+90°=140°。"}
  ]},
  {"id":"cnm_065","name":"垂线段最短与点到直线的距离","unit":"第6章 平面图形的初步认识","section":"6.3 相交线","pre":["cnm_064","cnm_054"],"questions":[
    {"id":"cnm_065_q1","level":"basic","prompt":"点 P 到直线 l 的垂线段长 3 cm，P 到 l 上另一点 Q 的距离可能是 2 cm 吗？","options":["可能，只要 Q 离垂足足够近","不可能，垂线段最短，PQ 至少 3 cm","可能，因为 PQ 不一定比垂线段长"],"correct":"不可能，垂线段最短，PQ 至少 3 cm","explanation":"直线外一点与直线上各点的连线中，垂线段最短，所以 PQ 不可能小于 3 cm。"},
    {"id":"cnm_065_q2","level":"basic","prompt":"点 A 在直线 l 外，AD⊥l 于点 D，AD=5 cm，点 B 在 l 上，AB=7 cm，则点 A 到直线 l 的距离是多少 cm？","options":null,"correct":"5","explanation":"点到直线的距离是垂线段的长度，即 AD=5 cm（AB 是斜线段，比垂线段长）。","diagram":{"atlas":true,"src":"map-065-q2.webp","alt":"D 和 B 在水平直线 l 上，D 在 B 左侧。AD 垂直于直线 l，AD 长 5 cm，AB 长 7 cm。","readable":true}},
    {"id":"cnm_065_q3","level":"standard","prompt":"点 P 在直线 l 外，A、B、C 是 l 上的三点，PA=5 cm，PB=3 cm，PC=4 cm，则点 P 到直线 l 的距离","options":["等于 3 cm","等于 4 cm","等于 5 cm","不大于 3 cm"],"correct":"不大于 3 cm","explanation":"垂线段最短，点 P 到 l 的距离不超过任何一条连线的长，所以不大于 PB=3 cm（但不一定等于 3 cm）。"},
    {"id":"cnm_065_q4","level":"standard","prompt":"要从河流 l 向村庄 P 修一条最短的水渠，应怎样修","options":["沿任意方向修，长度都一样","沿平行于 l 的方向修","过点 P 作 l 的垂线，沿垂线段修，依据是垂线段最短","沿 P 与河岸上任意一点的连线修"],"correct":"过点 P 作 l 的垂线，沿垂线段修，依据是垂线段最短","explanation":"直线外一点与直线上各点的连线中垂线段最短，所以沿垂线段修水渠最短。"},
    {"id":"cnm_065_q5","level":"challenge","prompt":"在 △ABC 中，∠C=90°，AC=3 cm，BC=4 cm，AB=5 cm，则点 C 到直线 AB 的距离是多少 cm？（写成小数）","options":null,"correct":"2.4","explanation":"设点 C 到 AB 的距离为 h，由面积相等：1/2×3×4=1/2×5×h，得 h=12/5=2.4。"}
  ]},
  {"id":"cnm_066","name":"同位角、内错角、同旁内角","unit":"第6章 平面图形的初步认识","section":"6.3 相交线","pre":["cnm_063"],"questions":[
    {"id":"cnm_066_q1","level":"basic","prompt":"直线 a、b 被 c 所截，位于 a、b 之间且在 c 两侧的角叫什么角？","options":["同位角","同旁内角","对顶角","内错角"],"correct":"内错角","explanation":"在被截两直线之间、截线两侧的一对角是内错角。","diagram":{"atlas":true,"src":"map-066-q1.webp","alt":"直线 c 从左上向右下依次截直线 a、b，两条小弧线位于 a、b 之间，分居 c 的两侧。","readable":true}},
    {"id":"cnm_066_q2","level":"basic","prompt":"两条直线被第三条直线所截，一共形成几个角？","options":null,"correct":"8","explanation":"每个交点处形成 4 个角，两个交点共 4×2=8 个角，即“三线八角”。"},
    {"id":"cnm_066_q3","level":"standard","prompt":"两条直线被第三条直线所截，共有几对同位角？","options":null,"correct":"4","explanation":"八个角中，每个角在另一个交点处都有唯一的同位角，共 8÷2=4 对。"},
    {"id":"cnm_066_q4","level":"standard","prompt":"直线 a、b 被直线 c 所截，∠1 与 ∠2 都在 a、b 之间，并且都在 c 的右侧，则 ∠1 与 ∠2 是","options":["同位角","内错角","同旁内角","邻补角"],"correct":"同旁内角","explanation":"在被截两直线之间、截线同侧的两个角是同旁内角。"},
    {"id":"cnm_066_q5","level":"challenge","prompt":"两条直线被第三条直线所截，同位角、内错角、同旁内角共有几对？","options":null,"correct":"8","explanation":"同位角 4 对、内错角 2 对、同旁内角 2 对，共 4+2+2=8 对。"}
  ]},
  {"id":"cnm_067","name":"平行线与平行公理","unit":"第6章 平面图形的初步认识","section":"6.4 平行线","pre":["cnm_054"],"questions":[
    {"id":"cnm_067_q1","level":"basic","prompt":"若 a∥b，b∥c，则 a 与 c 的位置关系？（在同一平面内，且 a、c 不重合）","options":["a⊥c","a∥c","a 与 c 相交但不垂直","无法确定"],"correct":"a∥c","explanation":"平行于同一条直线的两条直线平行，所以 a∥c。"},
    {"id":"cnm_067_q2","level":"basic","prompt":"“直线 a 与直线 b 平行”用符号表示为","options":["a⊥b","a=b","a∠b","a∥b"],"correct":"a∥b","explanation":"平行的符号是“∥”，记作 a∥b。"},
    {"id":"cnm_067_q3","level":"basic","prompt":"在同一平面内，过直线外一点，有几条直线与已知直线平行？","options":null,"correct":"1","explanation":"平行公理：经过直线外一点，有且只有一条直线与这条直线平行。"},
    {"id":"cnm_067_q4","level":"standard","prompt":"下列说法正确的是","options":["过直线外一点有且只有一条直线与已知直线平行","不相交的两条直线叫做平行线","过一点有且只有一条直线与已知直线平行","平行于同一条直线的两条直线互相垂直"],"correct":"过直线外一点有且只有一条直线与已知直线平行","explanation":"平行公理强调“直线外一点”；平行线必须在同一平面内；平行于同一条直线的两直线互相平行而不是垂直。"},
    {"id":"cnm_067_q5","level":"challenge","prompt":"同一平面内三条互不重合的直线 a、b、c，其中 a∥b，c 与 a 相交，则这三条直线共有几个交点？","options":null,"correct":"2","explanation":"若 c 与 b 不相交，则 c∥b，又 a∥b，得 c∥a，与 c、a 相交矛盾，所以 c 与 b 也相交；a、b 不相交，共 2 个交点。"}
  ]},
  {"id":"cnm_068","name":"平行线的判定","unit":"第6章 平面图形的初步认识","section":"6.4 平行线","pre":["cnm_066","cnm_067"],"questions":[
    {"id":"cnm_068_q1","level":"basic","prompt":"∠1 与 ∠2 是同位角，∠1=∠2=65°，a 与 b 有何关系？（a、b 被第三条直线所截）","options":["a⊥b","a 与 b 相交","无法判断","a∥b"],"correct":"a∥b","explanation":"同位角相等，两直线平行，所以 a∥b。"},
    {"id":"cnm_068_q2","level":"basic","prompt":"直线 a、b 被直线 c 所截，下列条件中能判定 a∥b 的是","options":["同旁内角相等","同位角互补","内错角相等","同旁内角互余"],"correct":"内错角相等","explanation":"判定方法是：同位角相等、内错角相等、同旁内角互补，两直线平行。"},
    {"id":"cnm_068_q3","level":"basic","prompt":"直线 a、b 被直线 c 所截，∠1 与 ∠2 是同旁内角，∠1=75°，当 ∠2 等于多少度时 a∥b？","options":null,"correct":"105","explanation":"同旁内角互补，两直线平行，所以 ∠2=180°-75°=105°。"},
    {"id":"cnm_068_q4","level":"standard","prompt":"直线 a、b 被直线 c 所截，∠1 与 ∠2 是内错角，∠1=3x+10°，∠2=5x-30°，若 a∥b，求 x 的值。","options":null,"correct":"20","explanation":"a∥b 时内错角相等：3x+10=5x-30，解得 x=20（此时两角均为 70°）。"},
    {"id":"cnm_068_q5","level":"challenge","prompt":"在凸四边形 ABCD 中，若 ∠A+∠D=180°，则一定能判定","options":["AB∥CD","AD∥BC","AC∥BD","四边形 ABCD 是平行四边形"],"correct":"AB∥CD","explanation":"∠A 与 ∠D 是直线 AB、DC 被 AD 所截形成的同旁内角，互补，所以 AB∥CD；不能判定 AD∥BC。"}
  ]},
  {"id":"cnm_069","name":"平行线的性质","unit":"第6章 平面图形的初步认识","section":"6.4 平行线","pre":["cnm_067","cnm_066"],"questions":[
    {"id":"cnm_069_q1","level":"basic","prompt":"a∥b，∠1=110°，其同旁内角 ∠2 多少度？（a、b 被第三条直线所截；单位：度，只填数值）","options":null,"correct":"70","explanation":"两直线平行，同旁内角互补，∠2=180°-110°=70°。"},
    {"id":"cnm_069_q2","level":"basic","prompt":"已知 a∥b，a、b 被直线 c 所截，下列结论正确的是","options":["同位角互补","内错角相等","同旁内角相等","内错角互补"],"correct":"内错角相等","explanation":"两直线平行：同位角相等、内错角相等、同旁内角互补。"},
    {"id":"cnm_069_q3","level":"standard","prompt":"a∥b，直线 c 与 a、b 相交，∠1 与 ∠2 是同旁内角，∠1=2x+20°，∠2=3x-10°，求 ∠1 的度数。","options":null,"correct":"88","explanation":"同旁内角互补：2x+20+3x-10=180，x=34，∠1=2×34+20=88°。"},
    {"id":"cnm_069_q4","level":"standard","prompt":"a∥b，直线 c 与 a、b 相交，∠1 与 ∠2 是同旁内角，且 ∠1 是 ∠2 的 3 倍，则 ∠1 是多少度？","options":null,"correct":"135","explanation":"∠1+∠2=180°，∠1=3∠2，所以 4∠2=180°，∠2=45°，∠1=135°。"},
    {"id":"cnm_069_q5","level":"challenge","prompt":"AB∥CD，直线 EF 与 AB、CD 分别交于点 E、F，点 B、D 在直线 EF 的同侧，∠EFD=70°，EG 平分 ∠BEF，求 ∠GEF 的度数。","options":null,"correct":"55","explanation":"∠BEF 与 ∠EFD 是同旁内角，∠BEF=180°-70°=110°，EG 平分 ∠BEF，∠GEF=110°÷2=55°。"}
  ]},
  {"id":"cnm_070","name":"平行线判定与性质的综合应用","unit":"第6章 平面图形的初步认识","section":"6.4 平行线","pre":["cnm_068","cnm_069"],"questions":[
    {"id":"cnm_070_q1","level":"standard","prompt":"AB∥CD，点 E 在其间，∠B=30°，∠D=40°，求 ∠BED。（∠B 即 ∠ABE，∠D 即 ∠CDE，且 A、C、E 三点在直线 BD 的同侧；单位：度，只填数值）","options":null,"correct":"70","explanation":"过点 E 作 EF∥AB，则 EF∥CD，∠BEF=∠B=30°，∠DEF=∠D=40°，所以 ∠BED=30°+40°=70°。","diagram":{"atlas":true,"src":"map-070-q1.webp","alt":"AB 在 CD 上方且与 CD 平行，A、C、E 都在直线 BD 左侧，E 位于两平行线之间。∠ABE 为 30°，∠CDE 为 40°。","readable":true}},
    {"id":"cnm_070_q2","level":"basic","prompt":"已知 AB∥CD，要由此推出同位角 ∠1=∠2，应使用","options":["平行线的判定","平行线的性质","邻补角的性质","对顶角相等"],"correct":"平行线的性质","explanation":"由“两直线平行”出发推出角的关系，用的是平行线的性质；由角的关系推出两直线平行，才用判定。"},
    {"id":"cnm_070_q3","level":"standard","prompt":"AB∥CD，点 E 在 AB、CD 之间，点 A、C 在直线 BD 的一侧，点 E 在另一侧（B、D 分别在 AB、CD 上），∠ABE=130°，∠CDE=110°，求 ∠BED 的度数。","options":null,"correct":"120","explanation":"过点 E 作 EF∥AB，则 EF∥CD，∠B+∠BEF=180°，∠D+∠DEF=180°，两式相加得 ∠B+∠D+∠BED=360°，所以 ∠BED=360°-130°-110°=120°。","diagram":{"atlas":true,"src":"map-070-q3.webp","alt":"AB 在 CD 上方且与 CD 平行。A、C 在直线 BD 左侧，E 在右侧且位于两平行线之间。∠ABE 为 130°，∠CDE 为 110°。","readable":true}},
    {"id":"cnm_070_q4","level":"challenge","prompt":"AB∥CD，直线 EF 交 AB 于点 E，交 CD 于点 F，点 A、D 在直线 EF 的同侧，EG 平分 ∠AEF，FG 平分 ∠EFD，EG、FG 相交于点 G，求 ∠G 的度数。","options":null,"correct":"90","explanation":"AB∥CD，∠AEF+∠EFD=180°，两条角平分线使 ∠GEF+∠GFE=90°，所以 ∠G=180°-90°=90°。"},
    {"id":"cnm_070_q5","level":"standard","prompt":"直线 AB、CD 被同一条直线所截，∠1 和 ∠2 是同位角，∠1 和 ∠3 是同旁内角，∠3 和 ∠4 是同位角。下列推理中，用到平行线判定的是哪一项？","options":["因为 AB∥CD，所以 ∠1=∠2","因为 AB∥CD，所以 ∠1+∠3=180°","因为 ∠1=∠2，所以 AB∥CD","因为 AB∥CD，所以 ∠3=∠4"],"correct":"因为 ∠1=∠2，所以 AB∥CD","explanation":"由角的关系得到两直线平行，是平行线的判定；其余三项由平行得到角的关系，是平行线的性质。"}
  ]},
  {"id":"cnm_180","name":"多边形及其对角线","unit":"第6章 平面图形的初步认识","section":"6.5 多边形","pre":[],"questions":[
    {"id":"cnm_180_q1","level":"standard","prompt":"八边形共有几条对角线？（只填数字）","options":null,"correct":"20","explanation":"n 边形共有 n(n-3)/2 条对角线，八边形有 8×5÷2=20 条。"},
    {"id":"cnm_180_q2","level":"basic","prompt":"从十边形的一个顶点出发，可以引出几条对角线？","options":null,"correct":"7","explanation":"n 边形从一个顶点出发可引 n-3 条对角线，10-3=7。"},
    {"id":"cnm_180_q3","level":"basic","prompt":"下列说法正确的是：","options":["各边相等的多边形是正多边形","各角相等的多边形是正多边形","各边相等且各角相等的多边形是正多边形","n 边形从一个顶点出发可引 n-2 条对角线"],"correct":"各边相等且各角相等的多边形是正多边形","explanation":"正多边形要求各边都相等且各角都相等，二者缺一不可（菱形各边相等、矩形各角相等都不一定是正多边形）；从一个顶点出发可引 n-3 条对角线。"},
    {"id":"cnm_180_q4","level":"challenge","prompt":"从某个多边形的一个顶点出发，共可以引 7 条对角线，这个多边形共有几条对角线？","options":null,"correct":"35","explanation":"n-3=7，得 n=10；对角线总数 10×7÷2=35 条。"}
  ]},
  {"id":"cnm_181","name":"多边形的内角和","unit":"第6章 平面图形的初步认识","section":"6.5 多边形","pre":["cnm_180"],"questions":[
    {"id":"cnm_181_q1","level":"basic","prompt":"八边形内角和是多少？（单位：度，只填数字）","options":null,"correct":"1080","explanation":"n 边形内角和为 (n-2)×180°，(8-2)×180=1080。"},
    {"id":"cnm_181_q2","level":"basic","prompt":"五边形的内角和是多少度？（只填数字）","options":null,"correct":"540","explanation":"(5-2)×180=540。"},
    {"id":"cnm_181_q3","level":"basic","prompt":"把 凸 n 边形从一个顶点出发的所有对角线都画出来，它被分成几个三角形？","options":["n-3 个","n-2 个","n-1 个","n 个"],"correct":"n-2 个","explanation":"从一个顶点可引 n-3 条对角线，把多边形分成 n-2 个三角形，所以内角和为 (n-2)×180°。"},
    {"id":"cnm_181_q4","level":"standard","prompt":"一个多边形的内角和是 1440°，它是几边形？（只填数字）","options":null,"correct":"10","explanation":"(n-2)×180=1440，n-2=8，n=10。"},
    {"id":"cnm_181_q5","level":"challenge","prompt":"一个凸多边形除去一个内角外，其余内角的和为 1300°，求被除去的那个内角的度数。（单位：度）","options":null,"correct":"140","explanation":"凸多边形每个内角小于 180°，设边数为 n，则 (n-2)×180 大于 1300 且比 1300 多不到 180，得 (n-2)×180=1440，所求内角为 1440-1300=140°。"}
  ]},
  {"id":"cnm_182","name":"多边形的外角和","unit":"第6章 平面图形的初步认识","section":"6.5 多边形","pre":["cnm_181"],"questions":[
    {"id":"cnm_182_q1","level":"basic","prompt":"正六边形一个外角是多少度？（只填数字）","options":null,"correct":"60","explanation":"多边形外角和为 360°，正六边形六个外角相等，360÷6=60°。"},
    {"id":"cnm_182_q2","level":"basic","prompt":"任意凸多边形的外角和（每个顶点处取一个外角）等于：","options":["360°","180°","(n-2)×180°","与边数 n 有关"],"correct":"360°","explanation":"任意多边形的外角和都等于 360°，与边数无关。"},
    {"id":"cnm_182_q3","level":"standard","prompt":"正多边形的每个内角都是 150°，它是正几边形？（只填数字）","options":null,"correct":"12","explanation":"每个外角为 180°-150°=30°，边数=360÷30=12。"},
    {"id":"cnm_182_q4","level":"challenge","prompt":"一个凸多边形的内角和是外角和的 3 倍，求这个凸多边形的边数。","options":null,"correct":"8","explanation":"外角和为 360°，内角和为 1080°，(n-2)×180=1080，n=8。"}
  ]},
];

// Keep all historical IDs. Only the new graded items enter the new course groups.
for (const node of atlasData) {
  const key = node.id;
  lessonByTopic.set(key,mathNotes[key]);
  subjects.find(s=>s.id==='math').topics.push({
    key,title:node.name,term:'上',description:node.unit+' · '+node.section,sources:atlasSources,
    questions:node.questions.map(q=>({...q,topic:key,subject:'math'}))
  });
}
