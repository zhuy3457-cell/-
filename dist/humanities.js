// 苏学七上阅读活动。教材导航依据本地课程目录，外部书签见 scroll/docs/books.md。
const humanities = (() => {
  // 署名、情境、思考题、较合适的判断、干扰项、依据。
  const reading = {
    spring:['朱自清','盼春｜绘春｜赞春','写春风时，为什么又写泥土的气息和鸟鸣？','用嗅觉和听觉写出看不见的风','把叙述地点从田野移到花园','风没有颜色。气味随风而来，鸟声在风里回荡，读者便能从感官体验中感到春天。'],
    jinan:['老舍','阳光下的山｜薄雪下的山｜冬天的水','雪后山坡上露出的草色，怎样呼应全文？','薄雪没有遮尽生机，衬出温晴','强调积雪深厚，山路难行','从薄雪和草色相间的细节入手，再联系水中的绿意，就能解释作者为什么喜欢济南的冬天。'],
    rain:['刘湛秋','春雨润物｜夏雨热烈｜秋雨静谧｜冬雨清冷','作者把雨当作能来访的客人，有什么效果？','像和朋友交谈，写出亲近之情','交代观测雨量的具体方法','雨有了人的举止。对雨的称呼和季节的转换，让读者同时读到雨的性格和作者的感情。'],
    'four-poems':['曹操、李白、王湾、马致远','沧海｜明月｜归雁｜夕阳','哪一组意象最直接地写出托人传递家书的心愿？','乡书与归雁','枯藤与老树','王湾盼归雁把信捎到洛阳。马致远用衰败的秋景烘托游子的孤独。试比较两种思乡的写法。'],
    autumn:['史铁生','母亲提议看花｜母亲离世｜兄妹秋日看花','结尾为什么又写北海的菊花？','呼应母亲的心愿，也写出兄妹继续生活的勇气','交代母亲已经和兄妹一起赏花','母亲没能成行。兄妹后来面对盛开的菊花，才更深地懂得母亲的叮嘱。'],
    walk:['莫怀戚','母亲想走大路｜孩子想走小路｜两代人各有照顾','长辈让孩子走小路，儿子又准备背起母亲。这说明什么？','家人彼此体谅，责任也在传递','一家人对走哪条路始终意见一致','选择道路是小事，却让中年人同时面对赡养老人和照顾孩子的责任。'],
    'prose-poems':['泰戈尔、冰心','金色花投下影子｜荷叶遮住风雨','两篇散文诗中，谁在保护谁？','前篇孩子关爱母亲，后篇母亲庇护孩子','两篇都是孩子躲开母亲','把花影和荷叶放在一起看，同是遮护，爱的方向却不同。'],
    shishuo:['南朝宋 · 刘义庆组织编写','谢家咏雪｜元方答客','友人先失约，又当面责骂元方的父亲。元方指出哪两点？','无信、无礼','无才、无志','“期”指约定，“去”指离开。“相委而去”可译为丢下我走了。“尊君”敬称对方父亲，“家君”谦称自己的父亲。'],
    'herb-garden':['鲁迅','园中寻趣｜听故事与捕鸟｜书塾读书与游戏','写书塾里的后园和画画，有什么作用？','让我们看见孩子在约束中仍能发现乐趣','说明书塾完全没有规矩','把园中的自由与书塾的规矩对照，再找两个地方都出现的童趣，人物就更鲜活了。'],
    memories:['于漪','看画｜读书｜听老师诵读','为何多年后还记得老师朗诵时的神情？','老师的投入让文字和当时的情感一起留在记忆里','只为记下语文课的时间表','写听课要留意两层细节，老师怎样读，学生怎样感受。两者合起来才看得出阅读的影响。'],
    'new-life':['海伦·凯勒','模仿拼写｜水井旁的体验｜主动学习','井房里发生了什么关键变化？','触到的水和手心里的拼写有了联系','第一次学会机械地模仿手指动作','此前能模仿动作，却未必理解名称。安妮·莎莉文老师让感受与符号同时出现，打开了理解语言的入口。'],
    analects:['孔子及其弟子言行 · 儒家经典','学习方法｜学习态度｜品德修养','“学而时习之”中的“时”和“习”怎样理解？','按时温习学过的知识','有时才开始接触新知识','“时”是按时，“习”是温习，“之”指学过的内容。“不亦说乎”的“说”同“悦”，意为愉快。可联系历史课中的孔子与儒家。'],
    bethune:['毛泽东','来华经历｜工作态度｜医术追求','写白求恩的事迹后再评价他的精神，属于什么写法？','夹叙夹议','只按时间顺序记流水账','先找事例，再问作者由此得出了什么判断。医生对技术精益求精的态度，就是议论的重要依据。'],
    mother:['朱德','劳动持家｜支持求学｜影响人生','作者反复写母亲日复一日的劳动，主要为了什么？','用日常细节写母亲的勤劳和深远影响','说明母亲做过的工作种类最多','把母亲怎样做和儿子学到了什么联系起来，回忆中就有了思念与感激。'],
    meiling:['陈毅 · 革命战争年代','身处险境｜寄语战友｜展望未来','身处险境却想象将来的胜利，表现怎样的态度？','视死如归，对事业充满信心','已经脱离危险后的轻松','从写作处境读想象。诗人想的既有自己的生死，也有战友和更长远的未来。'],
    'jie-zi-shu':['三国蜀汉 · 诸葛亮','静以修身｜学以广才｜志以成学','如何理解“非学无以广才”？','不学习就无法增长才干','才干只靠天赋，与学习无关','“无以”意为没有办法，“广”指增长。前后两句把才干、学习、志向连起来，说明修身应怎样落实。'],
    cat:['郑振铎','三次养猫｜误判芙蓉鸟事件｜追悔','第三只猫常看鸟笼，能据此断定它咬死了鸟吗？','不能，凝望只能说明它注意到了鸟','能，观察过就等于实施过','黑猫出现后，原来的推断失去依据。区分亲眼所见与主观推断，才能理解作者的愧疚。'],
    doves:['陈忠实','喂食｜孵卵与育雏｜振翅飞翔','白鸽落到手臂上争食，最能看出什么？','白鸽逐渐信任喂养它的人','白鸽已经失去飞翔能力','写人与动物的关系，可以抓双方距离和动作的变化。敢落上手臂，比笼统地说亲近更具体。'],
    geese:['利奥波德','迁徙归来｜群体活动｜观察者的感受','记录雁群数量，又想象它们在交谈，体现了什么？','科学观察与文学表达相结合','把想象当成精确的统计结果','数量是观察线索，拟人写法传递作者对生命的亲近。读时分清事实和感受。'],
    wolf:['清 · 蒲松龄《聊斋志异》','遇狼｜惧狼｜御狼｜杀狼','“一狼洞其中”写的是哪种动作？','一只狼在柴草堆里打洞','一只狼站在现成的山洞里','“洞”是名词用作动词，指打洞。“犬坐于前”中的“犬”是像狗一样。两狼一前一后，企图夹击屠户。'],
    monkey:['明 · 吴承恩《西游记》','悟空变化｜二郎神识破｜双方再变化','悟空变作庙宇，尾巴变的旗杆为什么露了破绽？','旗杆的位置不合常理','庙门上直接写着悟空的名字','旗杆竖在庙后，反常的位置让二郎神起疑。变化越奇，越需要这样的细节推动情节。'],
    emperor:['丹麦 · 安徒生','骗子设局｜众人附和｜孩子说出真相','大臣为什么看不见布还称赞它？','怕被人认作愚蠢或不称职','已经摸到了真实的布料','骗子利用人们害怕被否定的心理。孩子说出的事实与众人的赞美形成反差，产生讽刺效果。'],
    nuwa:['袁珂 · 神话改写','天地寂寞｜抟土造人｜人类繁衍','故事怎样让有神力的女娲显得亲切？','写她的孤独、喜悦和劳累','只列出她拥有的神奇法术','神力解释了她能做什么，人的感受让读者理解她为什么这样做。对照历史课，神话和考古证据有不同用途。'],
    fables:['古希腊与中国古代寓言','神像估价｜蚊子得意｜穿井传言｜杞人忧天','“穿井得一人”的误会出在哪里？','节省了一个劳力，被传成挖出一个人','打井时真的从地下救出了一个人','“得一人之使”是得到一个人的劳力。把传言同丁氏本人的解释对照，能看出核实消息的重要性。']
  };
  // 分行显示原诗，附对照译意，任一行都可遮住默写。
  const poems = {
    'four-poems':[
      ['观沧海','东汉末 · 曹操','东临碣石，以观沧海。｜水何澹澹，山岛竦峙。｜树木丛生，百草丰茂。｜秋风萧瑟，洪波涌起。｜日月之行，若出其中。｜星汉灿烂，若出其里。｜幸甚至哉，歌以咏志。','向东登上碣石山，来观赏大海。｜海水荡漾，山岛高耸。｜树木繁密，百草茂盛。｜秋风吹响，巨浪翻涌。｜太阳月亮仿佛从大海中升起运行。｜灿烂银河也仿佛从海中涌现。｜多么幸运，就用歌声抒发志向。','两个“若”把眼前所见推向包容日月的想象。'],
      ['闻王昌龄左迁龙标遥有此寄','唐 · 李白','杨花落尽子规啼，｜闻道龙标过五溪。｜我寄愁心与明月，｜随君直到夜郎西。','杨花落尽，杜鹃啼叫。｜听说友人被贬，远过五溪。｜我把牵挂托付给明月。｜愿它伴你直到夜郎以西。','明月能跨越两地，因而能承载对友人的牵挂。'],
      ['次北固山下','唐 · 王湾','客路青山外，行舟绿水前。｜潮平两岸阔，风正一帆悬。｜海日生残夜，江春入旧年。｜乡书何处达？归雁洛阳边。','旅途伸向青山之外，船行在绿水之间。｜潮水涨满，江面开阔，顺风里船帆高挂。｜夜还未尽，旭日已升，旧年未过，江南已有春意。｜家书怎样送达？请北归的大雁捎到洛阳。','残夜与新日、旧年与江春同时出现，写出时序变化。'],
      ['天净沙·秋思','元 · 马致远','枯藤老树昏鸦，｜小桥流水人家，｜古道西风瘦马。｜夕阳西下，｜断肠人在天涯。','傍晚乌鸦停在缠着枯藤的老树上。｜小桥下流水潺潺，近旁有人居住。｜古道上西风吹过，瘦马前行。｜太阳向西落下。｜极度悲伤的游子仍远在天边。','人家的安稳与旅人的漂泊形成反差。']
    ],
    emei:[['峨眉山月歌','唐 · 李白','峨眉山月半轮秋，｜影入平羌江水流。｜夜发清溪向三峡，｜思君不见下渝州。','秋夜峨眉山头高挂半轮月。｜月影映入平羌江，随流水移动。｜夜里从清溪出发，向三峡而去。｜思念你却看不见，乘船顺流驶向渝州。','把地名依次标出来，船在走，月影也仿佛一路相随。']],
    'gui-nian':[['江南逢李龟年','唐 · 杜甫','岐王宅里寻常见，｜崔九堂前几度闻。｜正是江南好风景，｜落花时节又逢君。','从前常在岐王府见你。｜也多次在崔九堂前听你歌唱。｜如今正是江南风光美好的时候。｜落花时节，我们又重逢了。','“又”把往日繁华与今日重逢连起来，落花也让人想到时世变迁。']],
    'chang-an':[['行军九日思长安故园','唐 · 岑参','强欲登高去，｜无人送酒来。｜遥怜故园菊，｜应傍战场开。','勉强想去登高。｜却没有人送酒来。｜遥想故园里令人怜惜的菊花。｜大概正开在战场旁边。','重阳的菊花与战场同在，乡愁里还有对战乱的忧思。']],
    'wen-di':[['夜上受降城闻笛','唐 · 李益','回乐烽前沙似雪，｜受降城外月如霜。｜不知何处吹芦管，｜一夜征人尽望乡。','回乐烽前沙地白得像雪。｜城外的月光冷得像霜。｜不知哪里传来芦管声。｜一夜之间，戍边将士都望向家乡。','雪和霜是比喻。先写月下所见，再写笛声所引起的思乡。']],
    'qiu-ci':[['秋词（其一）','唐 · 刘禹锡','自古逢秋悲寂寥，｜我言秋日胜春朝。｜晴空一鹤排云上，｜便引诗情到碧霄。','自古人们常为秋日的冷清悲伤。｜我却说秋天胜过春天。｜晴空中一只鹤冲开云层向上飞。｜也把我的诗兴引向蓝天。','抓住“排”和“上”，看白鹤怎样将悲秋转为昂扬。']],
    'ye-yu-ji-bei':[['夜雨寄北','唐 · 李商隐','君问归期未有期，｜巴山夜雨涨秋池。｜何当共剪西窗烛，｜却话巴山夜雨时。','你问我归期，我却还没有定期。｜巴山的夜雨涨满秋池。｜何时才能一起在西窗下剪烛花？｜那时再回头谈起今夜的巴山雨。','同一场夜雨，第一次在眼前，第二次在想象中的重逢之夜。']],
    'feng-yu-da-zuo':[['十一月四日风雨大作（其二）','南宋 · 陆游','僵卧孤村不自哀，｜尚思为国戍轮台。｜夜阑卧听风吹雨，｜铁马冰河入梦来。','病卧孤村，我并不为自己悲伤。｜心里仍想为国家戍守边疆。｜深夜躺着听风雨声。｜披甲战马踏过冰河的情景进入梦中。','风雨声从现实接到梦中，梦境回应了前面报国的愿望。']],
    'tong-guan':[['潼关','清 · 谭嗣同','终古高云簇此城，｜秋风吹散马蹄声。｜河流大野犹嫌束，｜山入潼关不解平。','自古高云就簇拥着这座城。｜秋风吹散了马蹄声。｜黄河流过原野还嫌拘束。｜群山进入潼关依然不懂得平缓。','“嫌”和“不解”赋予山河人的性情，写出冲破束缚的气势。']]
  };
  const classical={
    shishuo:[
      ['未若柳絮因风起','未若，不如。因，趁、乘。','不如比作柳絮乘风飞舞。柳絮既有雪的轻白，也有飘动的姿态。'],
      ['太丘舍去，去后乃至','舍，舍弃。去，离开，与今天常用的“前往”不同。乃，才。','陈太丘不再等候就离开了，他走后朋友才到。'],
      ['元方入门不顾','顾，回头看。','元方走进家门，没有回头看。一个动作表现了元方的态度。']
    ],
    analects:[
      ['人不知而不愠','知，了解。愠，生气、恼怒。而，表示转折。','别人不了解我，我却不生气。前一个“不”说别人，后一个“不”说自己。'],
      ['吾日三省吾身','日，每天。三，多次。省，读 xǐng，反省。','我每天多次反省自己。接着要看曾子从哪些方面反省。'],
      ['温故而知新，可以为师矣','故，旧的知识。新，新的理解和体会。','温习学过的知识，能有新的理解和体会，就可以做老师了。'],
      ['学而不思则罔，思而不学则殆','罔，迷惑。殆，疑惑。','只学习不思考就会迷惑，只空想不学习就会疑惑。两句对举，强调学思结合。']
    ],
    'jie-zi-shu':[
      ['静以修身，俭以养德','静，屏除杂念，宁静专一。以，表示目的。','用内心的宁静来修养身心，用节俭来培养品德。'],
      ['非淡泊无以明志','淡泊，内心恬淡，不慕名利。明，明确、坚定。','不淡泊名利就没有办法明确志向。双重否定加强了劝诫的语气。'],
      ['年与时驰，意与日去','驰，疾行，指迅速逝去。去，消失。','年纪随时间迅速增长，意志随岁月逐渐消磨。这里从反面提醒人珍惜时间。']
    ],
    wolf:[
      ['顾野有麦场','顾，看、视。','屠户看见田野里有个打麦场。场景的变化为他转入防御作了铺垫。'],
      ['其一犬坐于前','其一，其中一只。犬，像狗一样。于，在。','其中一只狼像狗一样蹲坐在屠户面前。'],
      ['意将隧入以攻其后也','意，打算。隧，从通道。其，指屠户。','那只狼想从通道钻入，攻击屠户的背后。这里的“意”和“意暇甚”的“意”含义不同。'],
      ['止增笑耳','止，同“只”。耳，罢了。','只给人增加笑料罢了。文章由叙事转到议论。']
    ],
    fables:[
      ['国人道之，闻之于宋君','国，国都。道，讲述。闻，使听到。','国都里的人谈论这件事，使宋国的国君也听说了。'],
      ['身亡所寄','亡，同“无”，没有。寄，依托。','自己没有地方可以依托。这里写杞人担忧天地崩塌。']
    ]
  };
  function glosses(key){
    return classical[key]?'<section><h2>文言精读 · 点句子看字义和翻译</h2>'+classical[key].map(([line,words,translation])=>
      '<details><summary>'+line+'</summary><p>'+words+'</p><p class="hm-note">'+translation+'</p></details>').join('')+'</section>':'';
  }
  const historyRows = [
    ['旧石器时代','化石｜石器｜用火遗迹','想研究北京人怎样加工工具，应优先观察什么？','石器表面的打击痕迹','现代北京的交通图','加工痕迹可以帮助复原制工具的方法，化石则更适合研究体质特征。'],
    ['新石器时代','黄河流域｜长江流域｜因地制宜','一处遗址出土稻谷、骨耜和干栏式建筑遗迹，更像哪处？','河姆渡遗址','半坡遗址','水稻和干栏式房屋是重要线索。半坡居民主要种植粟等作物，居住在半地穴式房屋中。'],
    ['史前时期','聚落｜城址｜社会分化','怎样比较两个遗址的社会分化程度？','比较墓葬规模与随葬品差异','只比较遗址今天的游客数量','多座墓葬间的差异可作为分析社会分化的线索，还要结合年代和其他遗迹。'],
    ['约公元前2070年起','夏｜商｜西周','周王授予宗亲土地和人民，受封者承担相应义务。这指向哪项制度？','分封制','郡县制','受封诸侯须服从周王调遣。郡县制下，地方长官主要由中央任免。'],
    ['公元前770年起','王室衰微｜诸侯争霸｜生产变化','齐桓公还要借周天子的名义号召诸侯，说明什么？','王室虽衰微，仍有名义上的权威','周天子已经直接控制全部诸侯军队','区分名义与实际力量。诸侯借王室名义壮大自己，恰能说明权力格局的变化。'],
    ['公元前356年','商鞅变法｜奖励军功｜秦国实力增强','按军功授爵，主要改变了谁的优势？','依靠世袭特权的旧贵族','依靠贸易获利的外地商人','爵位与军功挂钩，鼓励作战，也冲击旧贵族的世袭特权。商鞅方升则可用于研究统一量制。'],
    ['春秋战国','社会变动｜诸子立说｜百家争鸣','如果材料强调以德治国、以礼规范行为，更接近哪位思想家？','孔子','韩非','孔子倡导仁和礼，主张以德治国。韩非强调以法治国，重视强化君主权力。'],
    ['夏商周','甲骨文｜青铜器｜诗歌与音乐','要了解商王占卜时关心的问题，优先选什么？','有卜辞的甲骨','唐代诗人的怀古诗','甲骨卜辞是研究商代的重要文字材料。要说明具体问题，还得读清刻辞的内容。'],
    ['公元前221年','灭六国｜建郡县｜统一标准','各地商人用同样的容量单位买卖粮食，得益于什么？','统一度量衡','统一车轨','度量衡涉及长度、容量和重量。统一车轨有利于交通，不能直接解决计量差异。'],
    ['公元前209年起','大泽乡起义｜秦朝灭亡｜楚汉之争','楚汉之争与陈胜、吴广起义的直接目标相同吗？','不同，楚汉之争发生在秦亡之后','相同，都是为了推翻秦朝','先确定秦亡的时间位置，再区分反秦起义与刘邦、项羽争夺统治权。'],
    ['公元前202年起','汉初凋敝｜休养生息｜文景之治','汉初减轻赋税、让士兵还乡务农，首先要解决什么？','恢复生产，安定民生','扩大远征规模','长期战乱后人口和生产受损，减少负担能让劳动力回到田地。'],
    ['西汉武帝时期','王国势力较强｜推恩令｜王国逐渐缩小','允许诸侯把封地分给更多子弟，为什么有助于中央集权？','原来较大的王国逐步分小','每一位继承人都得到完整王国','分给更多继承人会分散地方力量。分析制度应说清措施怎样带来结果。'],
    ['公元25年起','光武中兴｜外戚宦官交替专权｜黄巾起义','年幼皇帝即位，太后依靠自己的亲属处理政事，这些亲属属于哪类？','外戚','宦官','外戚是皇帝母亲或妻子方面的亲属，宦官则与宫廷侍奉有关。'],
    ['西汉至东汉','张骞出使｜开辟交通｜双向交流','中原丝绸传到西方，西域物产传入内地，可以说明什么？','丝绸之路上的交流是双向的','只有丝绸向西运输','把物品的来源地和目的地分别标出，就能看出这条路上的交流方向。'],
    ['秦汉时期','改进造纸术｜医学发展｜史学成就','汉代早期已有纸的实物，怎样准确表述蔡伦的贡献？','改进造纸工艺','最早发明了纸','出土实物可以帮助核对文字记载。蔡伦改进造纸术，促进了纸的推广。'],
    ['公元200年至280年','官渡之战｜赤壁之战｜三国鼎立','哪场战役阻止曹操迅速统一全国，为三国鼎立奠定基础？','赤壁之战','官渡之战','官渡之战为曹操统一北方奠定基础。赤壁之战后，孙刘双方得到进一步发展的机会。'],
    ['公元280年至316年','西晋统一｜八王之乱｜西晋灭亡','西晋实现全国统一的标志是什么？','灭吴','司马炎建立西晋','266 年西晋建立时吴仍存在，280 年灭吴才完成统一。建国和统一要分开记。'],
    ['公元317年至589年','北人南迁｜技术与劳动力增加｜江南开发','南迁农民带来的耕作方法，属于江南开发的哪类条件？','生产技术','自然气候','南迁带来劳动力和技术，还要结合南方自然条件与社会环境解释江南开发。'],
    ['北朝时期','迁都洛阳｜改革风俗｜民族交融','北魏孝文帝改革与日常生活有何联系？','服饰和语言等方面发生变化','从此各地风俗完全相同','改革推动交往与交融。生活方式的相互影响是长期过程，不能概括为完全一致。'],
    ['三国两晋南北朝','农学｜数学｜书法与石窟艺术','研究北方农业生产经验，优先选哪部著作？','贾思勰《齐民要术》','司马迁《史记》','《齐民要术》系统总结农业生产经验。《史记》是纪传体通史，选择史料要看研究目的。'],
    ['跨时期活动','提出问题｜选择证据｜解释与互证','发现一件外形像农具的石器，怎样进一步验证其用途？','检查使用痕迹并对照出土植物遗存','只凭外形断定种植了哪种作物','先把观察和猜测分开，再寻找独立证据。若证据不足，结论应保留限度。']
  ];
  const eras=[
    ['约前 2070 年','夏朝建立',4],['前 770 年','东周开始',5],['前 356 年','商鞅开始变法',6],
    ['前 221 年','秦完成统一',9],['前 209 年','大泽乡起义',10],['前 202 年','西汉建立',11],
    ['前 138 年','张骞第一次出使西域',14],['25 年','东汉建立',13],['208 年','赤壁之战',16],
    ['280 年','西晋灭吴',17],['317 年','东晋建立',18],['494 年','北魏迁都洛阳',19]
  ];
  const related={'four-poems':16,analects:7,'jie-zi-shu':16,nuwa:3,shishuo:20};
  const scroll='https://livebook.derekfuture.club/scroll/';
  const bookmarks={
    'four-poems':[['观沧海','sea/0'],['天净沙·秋思','fall/0']],
    analects:[['有朋自远方来','boya/1']],
    2:[['炭化谷粒','banpo/4'],['遗址分布','banpo/5'],['河姆渡房屋与骨耜','banpo/6'],['贾湖刻符龟甲与骨笛','jiahu/4'],['半坡房屋与渔具','banpo/0'],['氏族与社会分化','banpo/7'],['仰韶彩陶','banpo/1']],
    4:[['周代礼乐','bells/1']],6:[['商鞅方升','fangsheng/0']],8:[['《诗经》和楚辞','guanJu/1'],['曾侯乙编钟','bells/0']],
    9:[['统一文字','fangsheng/1'],['统一度量衡','fangsheng/2']],14:[['张骞通西域','silk/0'],['丝绸之路','silk/1']],
    16:[['赤壁之战示意图','duRed/1']],18:[['江南地区的开发','south/0']],20:[['王羲之与《兰亭集序》摹本','shenlong/2'],['陶渊明的田园诗','drinking/2']]
  };
  const chinese=pinyinLessons.map((l,i)=>({subject:'chinese',key:l.key,title:l.title,number:i+1,unit:pinyinUnits[l.unit],
    row:reading[l.key],words:l.words,verses:poems[l.key],keys:[l.key,l.topic,...[...pinyinCourseParents].filter(([,p])=>p===l.key).map(([k])=>k)]}));
  const history=historyTextbookUnits.flatMap(u=>u.lessons.map(([key])=>({key,unit:u.title}))).map(({key,unit},i)=>({
    subject:'history',key,title:courseByKey.get(key).title.split(' · ').slice(1).join(' · '),number:i+1,unit,row:historyRows[i],keys:[key]
  }));
  const sheets=[...chinese,...history];
  const href=s=>'#livebook/'+s.key;
  const out=(title,path='')=>'<a href="'+scroll+(path?'#book/'+path:'')+'" target="_blank" rel="noopener noreferrer">'+title+' ↗</a>';
  const link=s=>'<a class="crumb lb-link" href="'+href(s)+'">互动 · '+esc(s.title)+' ›</a>';
  function links(key){return sheets.filter(s=>s.keys.includes(key)).map(link).join('')}
  function index(subject,unit){
    if(subject&&subject!=='chinese'&&subject!=='history')return '';
    const intro='<div class="hm-banner"><div><strong>山河人间</strong><p>原版长卷 · 需联网　© derekfuture</p></div>'+out('进入长卷')+'</div>';
    if(!subject)return '<div class="hm-portals"><a href="#livebook/chinese"><small>语文　32 页</small><strong>读课文，品诗词 ›</strong><span>24 课 · 8 首课外古诗</span></a><a href="#livebook/history"><small>历史　21 页</small><strong>沿时间轴读历史 ›</strong><span>史前至南北朝 · 含活动课</span></a></div>';
    const isHistory=subject==='history',list=isHistory?history:chinese;
    const units=[...new Set(list.map(s=>s.unit))];
    const selected=units.some((u,i)=>String(i)===unit)?Number(unit):-1;
    return intro+(isHistory?timeline(0):'<p class="hm-extra">语法拓展　'+out('数词和量词','fangsheng/5')+'　·　原版长卷</p>')+
      '<nav class="hm-jump" aria-label="快速选单元"><a href="#livebook/'+subject+'" aria-current="'+(selected===-1)+'">全部</a>'+units.map((u,i)=>'<a aria-current="'+(selected===i)+'" href="#livebook/'+subject+'/'+i+'">'+u.split(' · ')[0]+'</a>').join('')+'</nav>'+
      units.map((u,i)=>selected!==-1&&i!==selected?'':'<section class="hm-unit" id="hm-unit-'+i+'"><h2>'+esc(u)+'</h2><div>'+list.filter(s=>s.unit===u).map(s=>
        '<a href="'+href(s)+'"><b>'+String(isHistory||s.number<=24?s.number:s.number-24).padStart(2,'0')+'</b><span>'+esc(s.title)+'<small>'+esc(s.row?.[0]||s.verses[0][1])+'</small></span><i>›</i></a>').join('')+'</div></section>').join('');
  }
  function timeline(i){
    const [date,title,no]=eras[i];
    return '<section class="hm-clock"><h2>大事年表</h2><p>公元前的年份，数字越大，年代越早。</p><div class="hm-dates">'+eras.map(([d],n)=>'<button type="button" data-era="'+n+'" aria-pressed="'+(n===i)+'">'+d+'</button>').join('')+'</div><div class="hm-now" aria-live="polite"><strong>'+date+' · '+title+'</strong><a href="'+href(history[no-1])+'">读第 '+no+' 课 ›</a></div></section>';
  }
  function poemBlock(s,i){
    const [title,author,text,meaning,tips]=s.verses[i];
    const lines=text.split('｜'),gloss=meaning.split('｜');
    return '<section class="hm-poem" data-poem="'+i+'">'+(s.verses.length>1?'<h2>'+title+'</h2><p>'+author+'</p>':'<h2>读一读，再选一句默写</h2>')+'<div class="hm-lines">'+
      lines.map((l,n)=>'<div><span>'+l+'</span><button type="button" data-mask="'+n+'" aria-label="默写第 '+(n+1)+' 行">默写</button></div>').join('')+
      '</div><details><summary>逐句译意与赏析</summary>'+gloss.map((line,n)=>'<p><strong>'+lines[n]+'</strong>　'+line+'</p>').join('')+'<p class="hm-note">'+tips+'</p></details></section>';
  }
  const normalize=v=>v.replace(/[，。？！、；：“”‘’\s,.?!;:]/gu,'');
  function evaluateLine(actual,expected){
    const a=Array.from(normalize(actual)),b=Array.from(normalize(expected));
    if(!a.length)return '请先写下诗句。';
    const i=b.findIndex((ch,n)=>ch!==a[n]);
    if(i===-1&&a.length===b.length)return '完全正确！';
    if(i===-1)return '末尾多写了 '+(a.length-b.length)+' 个字。';
    return '看看第 '+(i+1)+' 个字，'+(a[i]?'你写的是“'+a[i]+'”。':'这里还有字没写。')+'再想一想，或点“看原句”。';
  }
  function quiz(s){
    const [,path,prompt,right,wrong]=s.row;
    const opts=s.row[2].length%2?[wrong,right]:[right,wrong];
    return '<section class="hm-think"><div class="hm-route">'+path.split('｜').map(t=>'<span>'+t+'</span>').join('')+'</div><h2>'+prompt+'</h2><div class="hm-answers">'+
      opts.map((label,i)=>'<button type="button" data-answer="'+i+'">'+label+'</button>').join('')+'</div><p class="hm-feedback" role="status"></p></section>';
  }
  function page(s){
    const isHistory=s.subject==='history', list=isHistory?history:chinese, course=courseByKey.get(s.key);
    const more=bookmarks[isHistory?s.number:s.key]||[];
    const relatedPages=isHistory?chinese.filter(l=>related[l.key]===s.number):history.filter(l=>l.number===related[s.key]);
    const next=list[s.number],prev=list[s.number-2];
    const label=isHistory?'历史':'语文';
    const back='#livebook/'+s.subject;
    const vocab=isHistory?'':'<section class="hm-words"><h2>点开字词，核对读音和意思</h2>'+s.words.map(([w,p,h])=>'<details><summary>'+w+'</summary><p><b>'+p+'</b>　'+h+'</p></details>').join('')+
      '<a class="crumb lb-link" href="#pinyin-writing/'+s.key+'">本课拼音写字 ›</a></section>';
    return '<article class="hm-page" data-lesson="'+s.key+'">'+pageHead(esc(course.title),label+' · '+esc(s.row?.[0]||s.verses[0][1]),'<a class="crumb" href="'+back+'">返回'+label+'互动目录</a>')+
      (s.row?quiz(s):'')+glosses(s.key)+
      (s.verses?s.verses.map((_,i)=>poemBlock(s,i)).join(''):'')+vocab+
      (isHistory?'<div class="hm-context"><h2>本课线索</h2><p>'+esc(course.description)+'</p>'+lessonLink(s.key)+'<a class="crumb lb-link" href="#livebook/history">查看大事年表 ›</a></div>':'')+
      '<section class="lb-follow"><h2>配套练习</h2><div class="actions">'+course.groups.map((g,i)=>startButton('course/'+s.key+'/'+g.key,esc(g.title)+' · '+g.ids.length+' 题',i?'secondary':'primary','',href(s))).join('')+
      '<a class="btn secondary" href="'+course.href+'">本课学习进度</a></div><p class="hm-hint">上面的互动可反复尝试。进入配套题组后，答题结果才会计入学习记录和错题本。</p></section>'+
      (relatedPages.length?'<section class="hm-related"><h2>'+(isHistory?'一起读语文':'联系历史')+'</h2>'+relatedPages.map(link).join('')+'</section>':'')+
      '<section class="hm-related"><h2>山河人间 · 联网拓展</h2><div class="hm-out">'+more.map(([title,path])=>out(title,path)).join('')+out('长卷首页')+'</div><p class="hm-hint">活页课本 © 2026 derekfuture · CC BY-NC-SA 4.0</p></section>'+
      '<nav class="hm-next">'+(prev?'<a href="'+href(prev)+'">‹ '+esc(prev.title)+'</a>':'')+(next?'<a href="'+href(next)+'">'+esc(next.title)+' ›</a>':'<a href="'+back+'">回到目录 ›</a>')+'</nav></article>';
  }
  function handle(btn){
    const d=btn.dataset;
    if(d.era!==undefined){
      const n=Number(d.era),box=btn.closest('.hm-clock'),[date,title,no]=eras[n];
      box.querySelectorAll('[data-era]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
      box.querySelector('.hm-now').innerHTML='<strong>'+date+' · '+title+'</strong><a href="'+href(history[no-1])+'">读第 '+no+' 课 ›</a>';
      return;
    }
    const box=btn.closest('[data-lesson]'),s=sheets.find(x=>x.key===box.dataset.lesson);
    if(d.answer!==undefined){
      const good=Number(d.answer)===s.row[2].length%2;
      box.querySelectorAll('[data-answer]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
      box.querySelector('.hm-feedback').textContent=(good?'答对了！':'再想一想。')+s.row[5];
      return;
    }
    const poem=btn.closest('[data-poem]'),row=btn.parentElement,n=Number(d.mask??d.reveal??d.verify);
    const expected=s.verses[Number(poem.dataset.poem)][2].split('｜')[n];
    if(d.mask!==undefined){
      row.innerHTML='<input type="text" maxlength="42" autocomplete="off" aria-label="默写第 '+(n+1)+' 行" placeholder="写下诗句，不计标点"><button type="button" data-verify="'+n+'">检查</button><button type="button" data-reveal="'+n+'">看原句</button><small role="status"></small>';
      row.querySelector('input').focus();
    }else if(d.verify!==undefined){
      row.querySelector('small').textContent=evaluateLine(row.querySelector('input').value,expected);
    }else{
      row.innerHTML='<span>'+expected+'</span><button type="button" data-mask="'+n+'" aria-label="默写第 '+(n+1)+' 行">默写</button>';
      row.querySelector('button').focus();
    }
  }
  return {sheets,links,index,page,handle,evaluateLine};
})();
