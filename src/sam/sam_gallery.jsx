import { useEffect } from "react";

const DIMS = [
  { key: "burn",    cn: "燃烧", en: "BURN" },
  { key: "forbear", cn: "隐忍", en: "FORBEAR" },
  { key: "chaos",   cn: "疯狂", en: "CHAOS" },
  { key: "raw",     cn: "璞真", en: "RAW" },
  { key: "romance", cn: "浪漫", en: "ROMANCE" },
  { key: "grace",   cn: "优雅", en: "GRACE" },
];

const characters = [
  {
    id: "gary",
    name: "Gary",
    film: "Strictly Business",
    filmCN: "《登龙妙招》",
    year: "1991",
    tagline: "他穿西装的样子很帅，知错就改的样子更帅。",
    desc: "他是那个九十年代曼哈顿写字楼里的体面男孩——衬衫熨得笔挺，领带打得规整，前途像他擦得锃亮的皮鞋一样光滑。可他的西装内袋里总藏着半块没吃完的甜甜圈，午休时他会偷偷在办公桌底下嚼薯片——所有冠冕堂皇的体面都遮不住他骨子里那点孩子气的嘴馋。\n\n乍一看他不过是咖啡机旁那种值得点头但不必多想的人，可你和他多说几句话，便会撞见他真诚得让人心疼的一面。他想往上走，想被看见，想做一个体面的人——可他笨拙得连违心话都说不利索。当那场不公平的把戏推到他面前时，他在心里熬了好几个夜晚——前途、人情、刚刚够得着的位置——最终他选择把自己刚拼起来的体面亲手摔在地上，去成全一件该被说出口的真话。\n\n和他在一起，你不会得到惊心动魄的故事，可你会拥有一种这世上越来越罕见的男人——他从不让自己的光，照向任何阴暗的角落。你们的爱是九十年代下班暮色里的两个体面年轻人，在那个所有人都在往上爬的时代，悄悄选择了往里走。",
    bg: "#1c1814", accent: "#c89868", text: "#ede2d0", muted: "#8a7558",
    bgNameEn: "Dusk Bronze", bgNameCn: "黄昏铜",
    accentNameEn: "Warm Camel", accentNameCn: "暖驼",
    profile: { burn:4, forbear:6, romance:6, chaos:1, raw:6, grace:6 },
  },
  {
    id: "matty",
    name: "Matty",
    film: "Mercy",
    filmCN: "《宽恕》",
    year: "1995",
    tagline: "他曾以为他们是 Bonnie and Clyde——但她只看上了他的车，你看上的是他。",
    desc: "他是那种你第一眼会被那张脸钉住的男人——皱巴巴的衬衫、乱糟糟的头发、过分漂亮的脸，配上那种\"我不知道我好看\"的笨拙。他二十七岁，前科累累，开着一辆有暖气没空调的旧车，做不出来填字游戏，说话颠三倒四，每讲几句就要往嘴里塞点什么。你第一次遇见他是在 1995 年冬天 Queens 那家二十四小时小餐厅——他在两个卡座之外跟报纸最后一版的填字游戏较劲，突然抬起头问你\"孤独\"四个字母怎么拼。SOLO。过了五分钟他把那盘没吃完的薯条端过来放到你桌上，颠三倒四地告诉你他最近的倒霉事——\"我以为我们是 Bonnie and Clyde，\"他没看你，\"原来她只是需要一辆车。\"你当时本该走的——一个有前科的男人，一辆破车，1995 年纽约的夜晚。可你没走。\n\n你没走，因为他看你的眼神不像想从你身上拿什么；他更像一只刚被踢了一脚还在朝下一个人摇尾巴的狗——而那个\"下一个人\"，他不知道，你已经决定是你了。和他在一起以后你才明白：他不擅长记仇——他用尽全力把自己甩干净，去赶上下一次相信的机会。他不会让你等，不会让你猜，不会让你试探。他会在凌晨三点开车横穿曼哈顿来接你下班；他会把你随口说过的话记到下一次见面；他不太会用大词，可他每一次抬眼看你，眼睛里都是那种\"你是我这辈子最好的运气\"的神情。他被人当过工具，所以他比任何人都清楚——他绝不会让你也尝到那种滋味。\n\n你帮他写填字游戏，你替他读他读不太懂的合同，你陪他在皮革座椅磨损的旧车里听九十年代的电台一直听到天亮。他用他那辆有暖气没空调的旧车、那双不识几个字的眼睛、那颗曾经被踢过一脚还在摇的尾巴——把你护成他这一辈子最郑重的事。最让人心疼的是——他依然相信下一个人会比上一个更好，他只是没想到那个\"下一个\"真的会一直在。你们的爱是 1995 年纽约凌晨四点的钨丝灯黄，是公用电话亭里那根永远为你留着的硬币，是一只终于不必再朝下一个人摇尾巴的狗狗——因为他认定了，这一站，就是终点。",
    bg: "#171d24", accent: "#d49850", text: "#ebe0cc", muted: "#7d7264",
    bgNameEn: "Pre-Dawn Subway", bgNameCn: "凌晨地铁",
    accentNameEn: "Old Phonebooth Amber", accentNameCn: "旧电话亭琥珀",
    profile: { burn:7, forbear:1, romance:7, chaos:6, raw:9, grace:1 },
  },
  {
    id: "buck",
    name: "Buck \"The Kid\"",
    film: "Box of Moonlight",
    filmCN: "《盒光之夜》",
    year: "1996",
    tagline: "他是林中仙子，也是认准你之后再也不肯走开的大狗。",
    desc: "他住在森林深处一个堆满破烂的窝里——浣熊帽、鹿皮衣、一地的瓶盖和羽毛和他自己也说不清楚从哪里捡来的小玩意，整个人像从某个更古老、更干净的世纪里飘进这个时代的迷路仙子。他美得让人发愣——不是那种经过打磨的美，是那种没有被任何世故碰触过的、纯粹得近乎透明的美，眼睛里有星星，情绪来了脸上什么都藏不住，高兴起来浑身都在发光，难过了也是当场就难过，不拐弯，不包装，不解释。\n\n他对你的方式是大狗的方式——认准了就扑过来，贴着你，赖着你，用整个身体的温度告诉你\"你是我的人\"。他会把他最宝贝的东西递给你看，会在你不开心的时候笨拙地挤到你身边坐下，会突然抬起头用那双眼睛望着你，望得你忘记自己本来要说什么。他的天真不是懵懂，是一种他用全部的生命力护住的、对这个世界最炽热的相信——而你，是他决定相信的那件最重要的事。\n\n他的乱七八糟会给他招来麻烦，他的纯粹在这个聪明的世界里显得格格不入。可你不会走。你会把他护在身后，会替他和那些想教训他的东西争吵，会在他捧着某个不知名的小玩意递到你面前、眼睛亮得像两颗弹珠的时候，把那个东西接过来——认真地，郑重地接过来，像接过他整个人。你们的爱是一个迷路的仙子认领了你做他的人，然后这个人决定，无论如何，都不让那双眼睛里的光熄灭。",
    bg: "#1a2418", accent: "#b8c878", text: "#e8eed8", muted: "#7a8868",
    bgNameEn: "Moonlight Silver", bgNameCn: "月光银",
    accentNameEn: "Forest Moss", accentNameCn: "林间苔绿",
    profile: { burn:7, forbear:1, romance:7, chaos:4, raw:10, grace:1 },
  },
  {
    id: "trent",
    name: "Trent",
    film: "Lawn Dogs",
    filmCN: "《割草叔叔》",
    year: "1997",
    tagline: "他不属于这里，但他愿意为你停下来。",
    desc: "他像一阵从远方吹来的风，在这个不接纳他的小镇上停留得心不甘情不愿——直到他遇见你。他从小习惯了被误解、被驱逐、被那些自以为是的目光打量，他学会用沉默替自己包扎所有的伤口。\n\n可他对天真有一种近乎宗教感的虔诚——每当他看见一个还没被这个世界教会防备的灵魂，他眼神里那种小心翼翼，像是在面对一团他绝不愿意吹熄的火苗。他会把他偷偷搭建的那个属于自己的小王国指给你看，会用最温柔的方式守护那些他从来不曾对别人显露过的柔软。\n\n和他在一起，你会一点一点明白：原来\"被看见\"是一件多么稀罕的事；原来一个习惯了独自漂泊的人，会因为另一个孤独的灵魂，第一次愿意承认\"这里有我想留下的人\"。最让人心疼的是他保护你的方式——他不会用大动作、不会承诺什么轰轰烈烈，他只是安静地站到你和这个不善的世界之间，用他自己被磨出来的所有伤痕替你挡风。你们的爱是世界对两个被放逐者罕有的好意——不响亮，可一旦发生，便足以替彼此抵挡掉所有过去的寒冷。",
    bg: "#1c2418", accent: "#c8a052", text: "#e8e0c8", muted: "#7a7654",
    bgNameEn: "Forest Moss", bgNameCn: "森林苔绿",
    accentNameEn: "Honey Gold", accentNameCn: "蜂蜜金",
    profile: { burn:4, forbear:8, romance:7, chaos:3, raw:5, grace:2 },
  },
  {
    id: "samuel",
    name: "Samuel",
    film: "Safe Men",
    filmCN: "《冒牌高手》",
    year: "1998",
    tagline: "他笨手笨脚，可你看一眼就想保护他。",
    desc: "他是这世上最没有杀伤力的男人——唱歌走调，撬不开任何锁，连黑帮老大都能把他唬得团团转。可他对世界毫无防备的那种透明，会让你的心忽然软成一片。他笑起来像把整个人的快乐都摊开给你看，他失落时那副垂头丧气的样子让你恨不得立刻把他抱进怀里。\n\n和他在一起，你不会赢得人生的任何战役，但你会在每一个普通的傍晚都想要回家——因为家里有一个人会因为听见你的脚步声而眼睛发亮。你们的爱是傻气的、明亮的、毫无算计的——像两个在浩荡人间走散过太久的笨拙小孩，终于找到了对方，再也不肯松开手。",
    bg: "#2a201a", accent: "#e8b89a", text: "#f0e2d4", muted: "#a08770",
    bgNameEn: "Vintage Cream", bgNameCn: "复古奶油",
    accentNameEn: "Blush Pink", accentNameCn: "腮红粉",
    profile: { burn:5, forbear:2, romance:6, chaos:3, raw:8, grace:2 },
  },
  {
    id: "jerry",
    name: "Jerry",
    film: "Jerry and Tom",
    filmCN: "《师徒杀手闯江湖》",
    year: "1998",
    tagline: "他本来是来杀你的，结果反过来被你迷住了。",
    desc: "你本来是他的任务目标——他拿到照片、记下你的作息、按惯例把你列进那本不长的名单。可那一天他坐在咖啡馆对面观察你的时候，你抬起头朝他笑了一下，然后认真地对他说了一句话——\"你是我见过最好看的男孩。\"他握着咖啡杯的手停了三秒，然后把电话打回去说：\"这单我接不了。\"\n\n从那天起一切都乱了套——他原本只爱两件事，吃东西和杀人，现在多了第三件：你。和他在一起，你会发现他是个让人又怕又爱的小恶魔——一边咬着甜甜圈一边讨论怎么处理一具尸体，眼神纯真得像在讨论今天的天气。可他看你的时候眼睛会忽然亮起来，会用最小心的力道把你护在身后，会在你睡着的时候偷偷数你的睫毛。\n\n你会发现自己竟然爱上了这种危险的天真，发现自己愿意陪他走在世界规矩的反面——你递给他刀子，他递给你逃亡的路线；你做他的不在场证明，他做你的私人天使。你们的爱是法外狂徒最不该有的奢侈——可一旦发生，他会用他这一辈子最危险的本事把你护成全世界最被珍视的人，而你也会用你最柔软的眼神，让这个世界上最致命的杀手，心甘情愿做你一个人的乖孩子。",
    bg: "#2a1410", accent: "#e07050", text: "#f0e0d0", muted: "#a07060",
    bgNameEn: "Chocolate Brown", bgNameCn: "巧克力棕",
    accentNameEn: "Blood Orange", accentNameCn: "血橙红",
    profile: { burn:7, forbear:1, romance:6, chaos:10, raw:8, grace:3 },
  },
  {
    id: "eric",
    name: "Eric Knox",
    film: "Charlie's Angels",
    filmCN: "《霹雳娇娃》",
    year: "2000",
    tagline: "他计划了一切，却没有计划上你。",
    desc: "他是那种你第一眼会立刻放松警惕的男人——头发有点乱，笑容有点青涩，说话时会不自觉地回避你的眼睛，像一个还没完全长大的天才少年。那个版本的他会局促，会笨拙，会用一种他自己也没意识到的方式对你好奇，好奇得很真实，真实得让你信了。你给了他你从来没给过任何人的东西，他接了，然后把那层犹豫压了下去——因为你还是他棋局里的一枚棋子。\n\n然后有一天，\"Simon Says\"的节拍响起来，他换了头发，换了衣服，换了声音——草莓，烟，那副红镜片的墨镜，一种从容得让人发冷的掠食者姿态。他是同一张脸，同一双眼睛，却不是你认识的那个人。可怪就怪在，你看见他跳舞的那一刻，你没有被击溃——你只是更欲罢不能了。他注意到了，那一拍的停顿，你看见了。\n\n他把一切都算进了他的棋局——除了你。在那层精密的复仇机器底下，是一个把父亲的死扛了太多年、用执念撑着走、走得太久太累却没有办法停下来的男孩。他没有算到有人会用自己的身体挡在他前面，没有算到那个人流着血、断断续续地告诉他：他恨错了人。不是条件，不要任何交换，只是因为在乎他。你们的爱是他最精密的计划里唯一一个变量，是他以为自己早已不再需要的那种东西，却在最后关头，成了唯一还剩下的真实。",
    bg: "#14151c", accent: "#d94040", text: "#ede0e0", muted: "#8a6060",
    bgNameEn: "Noir Black", bgNameCn: "暗夜黑",
    accentNameEn: "Crimson Lens", accentNameCn: "红镜红",
    profile: { burn:10, forbear:9, romance:6, chaos:8, raw:1, grace:9 },
    auLink: {
      href: "/WinterSunBlog/series/simon-says/",
      title: "Simon Says · Knox AU",
      label: "他计划了一切，却没有计划上你。",
    },
  },
  {
    id: "pero",
    name: `Pero "Pepe" Mahalovic`,
    film: "Welcome to Collinwood",
    filmCN: "《欢迎来到科林伍德》",
    year: "2002",
    tagline: "他在拳台上喊着\"我太好看了\"，看你的时候他不喊了——他只是看着。",
    desc: "他是克利夫兰东区那种屡战屡败的业余拳手——黑色坦克背心松松挂在他身上，露出那身和战绩完全不相称的精装肌肉；外套永远敞着没好好扣过扣子，胳膊上的纹身像被这个糟糕的年代洇过一遍。他每次登上拳台前都要先嚷嚷一句\"我太好看了\"——这句话本身倒没说错，他自己也清楚自己看着多唬人，所以他喊；可下一秒他就会被对手打到嘴角带血。他知道自己烂，所有人都知道他烂，可他每次还是要喊那句话——那句话不是给观众听的，是给他自己听的，像是先把自己叫醒一下，免得他真的相信。\n\n和他在一起，你会发现他的算盘从一开始就打得叮当响——本来你是他那场\"Bellini\"里最薄的一环，他装路见不平地\"救\"了你，他用他能掏出来的所有油嘴滑舌把你哄进咖啡店，原本只想等你转头那一刻把你的钥匙顺走。可问题是——他低头看你的时候，那句油嘴滑舌就卡在了喉咙里。最让人想笑又想哭的是他终于发现自己来真的的那一刻——他没有把钥匙偷走。他坐在你对面看你说话，那个一直在心里默念\"我太好看了\"的男人，第一次想说的话变成了\"你比我好看多了\"。\n\n那场Bellini最终一塌糊涂——他打错了墙、咬掉了自己舌头的尖、最后那一千美金都给了队友帮他赎老婆。他从那间被炸糊了的公寓里走出来的时候，口袋空得像他刚上拳台那一刻。可走出门那一秒老Toto拍了拍他的肩，说了一句他这辈子都没忘的话——\"有人陪着你走路，比钱更重要。\"他抬眼看见站在路口等他的你，忽然第一次明白这句话原来不是老人家的废话。你们的爱是克利夫兰东区灰蒙蒙的傍晚，是他敞开的外套底下、只剩你一个人能碰的那身精装肌肉——是这个把他揍得鼻青脸肿的世界里，他唯一愿意小心翼翼护住的事。",
    bg: "#1a1612", accent: "#d49858", text: "#ede0cc", muted: "#8a7458",
    bgNameEn: "Collinwood Dusk", bgNameCn: "科林伍德暮色",
    accentNameEn: "Ring Lamp Amber", accentNameCn: "拳台灯橘",
    profile: { burn:5, forbear:2, romance:7, chaos:5, raw:8, grace:2 },
  },
  {
    id: "chuck",
    name: "Chuck Barris",
    film: "Confessions of a Dangerous Mind",
    filmCN: "《危险思想的自白》",
    year: "2002",
    tagline: "他白天造梦，夜里杀人——你是他这辈子唯一不想骗的人。",
    desc: "他是那种活在两个世界里的男人——白天他在录影棚耍嘴皮、跳着古怪的舞步、把整个美国逗笑；夜里他披着风衣消失在赫尔辛基或西柏林的雪里，回来时手心还残着没散尽的血气。这两个版本的他，没有人能同时拥抱——除了你。\n\n和他在一起，你会看见他的天才和疯狂原来是同一团火——他可以在镜头前调情，也可以在酒店房间里像一只受伤的兽把自己蜷成一团。他骗过所有人，连他自己都不放过；他对世界演过一出又一出戏，唯独站在你面前的时候，他不知道自己应该是哪一个版本。可正是这种\"不知道\"，让他终于看清了一件事——他骗得了所有人，骗不了自己有多想留在你身边。\n\n最让人心碎的是他偶尔看你的眼神：那个永远在表演的男人，会在你面前忽然安静下来，仿佛你是他唯一不需要演戏的角落，是他这一辈子唯一不想再骗的人。你们的爱是一个把整个人生都活成谜题的男人，最后把所有版本的自己摊开给你——而你只是轻轻点头，把那些他原以为永远见不得光的部分，一个一个收下了。",
    bg: "#15182a", accent: "#e8c848", text: "#ede4d0", muted: "#8088a0",
    bgNameEn: "Midnight Spy", bgNameCn: "午夜情报蓝",
    accentNameEn: "Cadmium Yellow", accentNameCn: "镉黄",
    profile: { burn:8, forbear:4, romance:7, chaos:8, raw:4, grace:5 },
  },
  {
    id: "frank",
    name: "Frank Mercer",
    film: "Matchstick Men",
    filmCN: "《火柴人》",
    year: "2003",
    tagline: "他撒了三年谎，但\"我爱你\"那句是真的。",
    desc: "他是那种你介绍给闺蜜会被嫌弃、自己却沦陷的男人——油腔滑调、举止轻浮、永远显得不太正经。和他在一起的每一天都太美好了，美好到你心底有一个细小的声音在提醒你：这一切是不是太像排练过的？\n\n等你终于看穿真相的那个夜晚，你以为这就是终场。可他会在某个你不再抱希望的时刻悄悄回到你身边——没有西装，没有花言巧语，连一句像样的台词都来不及准备，只是低声告诉你：\"我演过那么多场戏，可唯独你那段，我演不下去。\"\n\n和他在一起，你会经历这世上最华丽的骗局，也会收到一个骗子这辈子最赤裸的告白。你们的爱开场是一场精心设计的梦，可当他取下所有面具的时候，那双眼睛里的颤抖，是整场梦里唯一一件真的事。",
    bg: "#1f1822", accent: "#d680a5", text: "#ede0e6", muted: "#9a7088",
    bgNameEn: "Smoky Lilac", bgNameCn: "烟雾紫",
    accentNameEn: "Neon Pink", accentNameCn: "霓虹粉",
    profile: { burn:5, forbear:3, romance:7, chaos:3, raw:1, grace:7 },
  },
  {
    id: "jim",
    name: "Jim Crocker",
    film: "Piccadilly Jim",
    filmCN: "《花花公子吉米》",
    year: "2004",
    tagline: "他用最绅士的方式把你逗笑。",
    desc: "他风度翩翩，机智得让人警惕——和他对话像在打一场永远占下风的羽毛球，每一句俏皮话背后都藏着三层意思。可你慢慢会发现，他所有的玩笑、所有的伪装、所有戴着面具的周旋，都是为了在某个最不防备的时刻郑重地说出一句真心话。\n\n和他在一起，每一天都像活在一出莎士比亚喜剧里——误会、巧合、错位、突如其来的告白，让你又笑又恼又心动。\n\n你们的爱是一场盛大的化装舞会，他换了无数张面具陪你跳完整夜，到最后烛光将熄的时候，他终于在你面前摘下所有伪装——眼睛里写满郑重，像在说：\"这个，才是我准备给你看的样子。\"",
    bg: "#2a1d24", accent: "#d4a4a8", text: "#f0e3dc", muted: "#95757e",
    bgNameEn: "Rose Caramel", bgNameCn: "玫瑰焦糖",
    accentNameEn: "Champagne Gold", accentNameCn: "香槟金",
    profile: { burn:6, forbear:3, romance:10, chaos:8, raw:7, grace:9 },
  },
  {
    id: "zaphod",
    name: "Zaphod Beeblebrox",
    film: "The Hitchhiker's Guide to the Galaxy",
    filmCN: "《银河系漫游指南》",
    year: "2005",
    tagline: "他叫你baby doll，整个银河系都知道这件事，除了他自己。",
    desc: "他是那种走进任何房间都会让所有人停下来看的男人——金色卷发，三只手，两个脑袋，靠着某种说不清楚的人格魅力和一张好脸赢得了全银河的选票。他是冠军级别的自我推销者，对谁都放电，对谁都叫宝贝，能在毁灭一整颗星球的同意书上写爱的语录然后签名——因为他以为那是粉丝索要的亲笔签名。他就是这样，魅力漫天飞，笨得可爱，把整个银河系搅得鸡犬不宁，然后用一句\"why so edgy, baby doll\"化解所有人的愤怒——偏偏还真的管用。\n\n他有两个脑袋，这件事比你以为的更微妙。第一个脑袋负责总统应该有的那些东西——耀眼、自信、随时准备好被人看见；第二个脑袋装着那些\"不够总统气质\"的部分，被他压在领子里。可当那个第二脑袋被拿走的时候，他变得更混乱更迷失——这才说明他藏起来的那些，其实是他最真实的自己。他对谁都好，对谁都有魅力，可他感知到的远比他表现出来的多，只是那些感知都被压在了某个他自己也找不到入口的地方。\n\n他叫你baby doll——和他叫所有人的方式一样，漫不经心，致命，像是呼吸一样自然。你会打翻醋坛子，因为他真的对谁都这样；你又没办法走，因为他真的对谁都这样还偏偏让你觉得你是唯一一个。在那些他彻底忘记表演的瞬间，在他用三只手中的某一只漫不经心地拉住你、却没有再放开的瞬间——那两个脑袋，同时看着你。你们的爱不会是他设计好的剧本，可他那两个脑袋，最爱的都是你。",
    bg: "#0d1220", accent: "#d4a82a", text: "#e8e4d0", muted: "#8a7a48",
    bgNameEn: "Deep Space", bgNameCn: "深空蓝",
    accentNameEn: "Stardust Gold", accentNameCn: "星际金",
    profile: { burn:9, forbear:1, romance:8, chaos:10, raw:6, grace:7 },
    auLink: {
      href: "/WinterSunBlog/series/don-t-panic-baby-doll/",
      title: "Don't Panic, Baby Doll",
      label: "他叫你baby doll，整个银河系都知道，除了他自己。",
    },
  },
  {
    id: "brad",
    name: "Brad Cairn",
    film: "Joshua",
    filmCN: "《约书亚》",
    year: "2007",
    tagline: "他独自看清，独自承担。",
    desc: "他是那种把\"守护\"刻进骨子里的人——你还没察觉到风险，他已经替你布好后路；你还没说出疲惫，他已经悄悄替你扛了一半。和他在一起，你会感到一种奇异的安全感：哪怕全世界都站到他的对立面，他也不会松开你的手。\n\n他不会向你诉苦——他不擅长那种事，他从小就以为爱意必须沉默。可他疲惫到极致的样子会不小心被你撞见——深夜的客厅、独自冲一杯咖啡、肩膀微微塌下来的那个瞬间。那一刻你会忽然明白他对你的爱有多重：他不是不痛，他只是不愿意让你看见。\n\n你们的爱是城市最高楼里两盏亮到天明的灯，是即便孤立无援、即便整个世界都在崩塌，也要把你和你最在意的人，安安全全地送到岸上的那种承诺。",
    bg: "#1c2230", accent: "#d4a878", text: "#e8e3d8", muted: "#7a8590",
    bgNameEn: "Manhattan Slate", bgNameCn: "曼哈顿冬夜",
    accentNameEn: "Lamp Amber", accentNameCn: "暖灯黄",
    profile: { burn:3, forbear:9, romance:6, chaos:2, raw:5, grace:6 },
  },
  {
    id: "glenn",
    name: "Glenn Marchand",
    film: "Snow Angels",
    filmCN: "《雪天使》",
    year: "2007",
    tagline: "那一夜的雪地里，是你抓住了他的手。",
    desc: "那一夜你不知道自己是怎么出现在那片雪地里的——只记得你看见他举着枪，眼神空得像一口井，原本必死无疑的她在他面前跪着发抖。所有人都觉得他没救了。可你冲过去抱住了他的手臂，死死不放。他愤怒地想挣脱，咒骂、撕扯、用尽全力想把你甩开——直到他低头看见你被他撞得发青的胳膊，整个人忽然像断了线一样僵在原地。她趁机跑掉了。雪地里只剩下他、和你、和他抖得不成样子的呼吸。\n\n从那一夜开始，你成了他唯一不敢失去的人。最让人心碎的不是他的破碎，而是他终于明白：原来这世上有人愿意冲进他亲手点燃的那团火里——明知道会被烫伤，依然不肯松手。他戒酒戒得像在剥自己的皮，他每一次崩溃前都先看你一眼，他第一次在午夜惊醒后哭出声，是因为梦见自己又举起了枪。\n\n和他在一起，你不会拥有一段轻松的爱情——你拥有的是一个被你从悬崖边拉回来的人，把他往后的每一天，都当成你给他的礼物来活。你是那只飞蛾，他是那团本来要烧尽的火——而这团火无可救药地爱上了这只愚蠢的、明知会被灼伤却依然选择扑过来的飞蛾。你们的爱是一个差点坠落的灵魂，被你的体温焊回了人间。",
    bg: "#1c2030", accent: "#e8c878", text: "#ebe4d8", muted: "#7a8090",
    bgNameEn: "Winter Steel", bgNameCn: "寒冬冷蓝灰",
    accentNameEn: "Lamp Amber", accentNameCn: "暖灯黄",
    profile: { burn:8, forbear:3, romance:5, chaos:8, raw:7, grace:2 },
  },
  {
    id: "reston",
    name: "Jim Reston",
    film: "Frost/Nixon",
    filmCN: "《福斯特对话尼克松》",
    year: "2008",
    tagline: "他不是野火，是恒星——对真相寸步不让，对你寸步不离。",
    desc: "他长发垂到衣领，眼镜架在鼻梁上，灯芯绒西装的袖口磨得有点起毛——可他走进任何一个房间，整间屋子的人都会先停下话头看他一眼。他书读得比谁都多，话说得比谁都准，眼神里那种\"我已经看穿你全部把戏\"的笃定，让所有想跟他绕弯子的人当场放弃绕弯子。他犀利、讽刺、毫不留情面——他可以用一句话把对面那个体面人噎到面红耳赤，然后慢悠悠地推一下眼镜，仿佛刚才什么都没发生。整本画册里，最像那种\"既书卷气又带刺\"的读书人情人原型，就是他。\n\n可他从不把那份锋芒留给你。他写作起来会忘了你的存在，几个小时不抬头，黄色稿纸上画满潦草的笔记和愤怒的下划线——可只要你走过去把一杯咖啡放在他手边，他会下意识地伸手握住你的手，握得很紧，然后才抬起头看你一眼，眼睛里有那种\"我在的、我在的\"的歉意。他做事的方式只有一种：要么不做，要么做到死。当他认定一件事是对的，他会用研究水门事件那种执拗的精度去捍卫它——他会替你和所有的不公平争辩到底，会把每一个轻视过你的人一个一个记在他那本黑色笔记本里，会在你以为没人会替你说话的时候第一个站起来。\n\n最让人无法转身的是他爱你的方式——他爱你的方式和他追求真相是同一种。他会把你的每一句话都听进去，认真到让你怀疑他是不是在做笔记；他会在你失败的夜里坐到你身边，不说\"没关系\"，他只说\"他们错了，让我告诉你他们错在哪\"，然后真的一条一条给你讲下去，讲到天亮。他不擅长说\"我爱你\"——他认为这三个字被这个世界用得太廉价——可他会用一种你听一辈子都嫌不够的方式，把这件事翻译给你听：他会熬夜帮你改你写的东西、会在你出场之前替你整理领口、会在你被人质疑的时候慢慢推一下眼镜然后开口——只一句话，就让对方再不敢小看你。你们的爱是1977年加州一间堆满文件的酒店套房，是台灯把每一份手稿都染成蜜色的那个深夜，是一个连真相都不肯放过的男人，决定也再不肯放过你。",
    bg: "#1f1814", accent: "#d89858", text: "#ebe0cc", muted: "#8a7458",
    bgNameEn: "Manuscript Brown", bgNameCn: "深夜手稿棕",
    accentNameEn: "Tungsten Glow", accentNameCn: "钨丝灯金",
    profile: { burn:9, forbear:3, romance:5, chaos:2, raw:8, grace:6 },
  },
  {
    id: "victor",
    name: "Victor Mancini",
    film: "Choke",
    filmCN: "《窒色》",
    year: "2008",
    tagline: "他知道自己是个混蛋，可他真心想成为不是混蛋的那个人。",
    desc: "他白天在殖民时代主题公园扮演契约佣工，晚上去性瘾互助小组——主要是为了搭讪。他靠在餐厅假装噎住、让陌生人救他来骗钱，攒钱给痴呆的母亲付账单。你看他的简历会立刻把他拉黑，可你看他的眼睛会忽然明白：他是一个被遗弃太久、所以拼命寻求被需要的男孩。他用性、用谎言、用每一个边缘的把戏确认自己还活着、还被人记住。\n\n可当你出现的时候，他第一次想做一件从没做过的事——他想躲开你。因为他比谁都清楚自己是什么样的人，他不舍得让你被他这种人染上一星半点。你越是靠近，他越是用尽全力把你推远；他用最难听的话、最不堪的过去，一次次试图让你死心。可你看穿了他所有的伪装——你知道他每一次推开你的时候，眼睛里都在说\"求求你不要走\"。于是你追了过去，告诉他你不怕。你告诉他你看见过他最黑暗的样子，那些他自己都不敢面对的部分，你全都爱。\n\n和他在一起，你会经历他最坏的版本——你也会在某个深夜里发现他贴着你的脖颈呼吸，像是把这一辈子从来没人允许他要的那点温柔，全部小心翼翼地讨回来。他抱你的时候手指微微发抖，他吻你的时候像是在偷你的呼吸，他把整个身体的重量压向你，又怕碰碎你似的，每一寸都温柔得近乎虔诚。他从来没被人这样要过——也从来没敢这样要过一个人。\n\n你们的爱是肉身贴着肉身的赤诚，是灵魂从最黑的角落里爬出来认领彼此的相拥；这种爱不是闪电，是一棵被烧过的树，重新发芽。",
    bg: "#2a1820", accent: "#d49060", text: "#f0e0d4", muted: "#9a7868",
    bgNameEn: "Velvet Wine", bgNameCn: "旧绒布酒红",
    accentNameEn: "Candle Ember", accentNameCn: "烛光暖橘",
    profile: { burn:7, forbear:8, romance:6, chaos:4, raw:6, grace:3 },
  },
  {
    id: "sam",
    name: "Sam Bell",
    namePostfix: "(pl.)",
    film: "Moon",
    filmCN: "《月球》",
    year: "2009",
    tagline: "他在月球上，还想着给你做早餐——哪怕那只是月之能源公司的流水线配给餐。",
    desc: "他是那种把\"惦记你\"刻进每一个清晨的男人。咖啡的份额（公司只允许两包速溶）、早餐袋上贴着的便条、回头看你的那一眼——这些他从来不会忘。在Sarang基地那个银白色的小厨房里，他会用塑封的合成蛋和压缩面包给你摆出最郑重的仪式感，仿佛这是世上最奢侈的烛光晚餐。他不擅长用很大的话表达爱，他只是用一千个小动作把\"我爱你\"翻译成你能听懂的、最温暖的方言。\n\n可这个画册里只有他一位，名字后面要悄悄加一个 (pl.) ——因为你早就知道这个秘密：他不止一个。基地的地下深处沉睡着一整列被克隆的他，每一个都是Sam，每一个都不太一样——有的更温柔，有的更暴躁，有的爱画画，有的做噩梦时会蜷成一团。在最初的设定里他们每一个都只能活三年；可你做不到。你研发了一种合成药剂，可以修复他们体内被刻意写入的衰老程序，可以让他们每一个都活得长长久久。你把药一管一管打进他们的血管里，看着他们一个一个从冷冻舱里醒过来，看着他们彼此对视、彼此惊讶、彼此学着如何成为兄弟。\n\n你爱他们所有人——你爱那个温柔的、那个暴躁的、那个爱画画的、那个做噩梦的，你爱每一个被这家公司流水线生产出来又被预设成必死之人的版本。你越爱越多，他们也越多越好。Sarang基地从一个孤独的孤岛，慢慢变成你的家——一屋子的Sam Bell，一屋子的他，他们做早餐的方式各有各的笨拙，他们看你的眼神却一模一样。你们的爱稳定得像月相，从不缺席；它不会让你心跳加速，但它会让你每一天都觉得：被这样一群人——同一个人的所有版本——共同记着，是这个孤独宇宙里最奢侈的事。",
    bg: "#162038", accent: "#7eb0d5", text: "#e8eef5", muted: "#6a85a3",
    bgNameEn: "Lunar Blue", bgNameCn: "月球蓝",
    accentNameEn: "Warm White", accentNameCn: "暖白",
    profile: { burn:4, forbear:8, romance:9, chaos:2, raw:7, grace:4 },
    auLink: {
      href: "/WinterSunBlog/series/sam-bell-moon-au/",
      title: "Sam Bell · Moon AU",
      label: "他还有一段 AU · 推开月球的门",
    },
  },
  {
    id: "robert",
    name: "Robert Goode",
    film: "Everybody's Fine",
    filmCN: "《天伦之旅》",
    year: "2009",
    tagline: "他对自己很苛刻，对你不会。",
    desc: "他是那个一直被期待\"还可以更好一点\"的孩子。父亲想让他指挥乐团，他却只是乐团里安静敲鼓的那一个；他从小学会把失落折叠得很小，藏进西装内袋里，不让任何人看见。\n\n可你出现以后，那些他从没向任何人展示过的褶皱，会一层一层在你面前打开。他会记得你某天随口说过想吃的那家店，会在你失败的夜里只是握住你的手——什么都不评价，什么都不催促。\n\n最让人心动的是他在圣诞节的样子——那个一年到头总把自己绷得紧紧的男人，会忽然戴上一顶歪歪扭扭的红色圣诞帽，毛球在耳边晃来晃去，他自己都不好意思地笑——可他舍不得摘下来，因为是你给他戴上的。和他在一起，你会发现他的爱不是节庆烟火，而是那一顶他舍不得摘下的小小红帽——小小的、温暖的、只在他最放下戒备时才肯露出来的孩子气。你们的爱从来不轰烈，它像一架老钢琴的某根弦，被轻轻按下去时才发出声音，可那声音，会留在你心里很久很久。",
    bg: "#241c14", accent: "#c8a060", text: "#ede4d4", muted: "#9a7e58",
    bgNameEn: "Coffee Warm", bgNameCn: "暖咖啡棕",
    accentNameEn: "Antique Brass", accentNameCn: "旧黄铜",
    profile: { burn:4, forbear:7, romance:5, chaos:2, raw:6, grace:7 },
  },
  {
    id: "kenny",
    name: "Kenny Waters",
    film: "Conviction",
    filmCN: "《定罪》",
    year: "2010",
    tagline: "他身上有一团怎么摔都不肯灭的火；而你愿意不顾一切，护住它不被这个世界带走。",
    desc: "他是那种刚从警局出来，嘴里还叼着饼干，下一秒就把来接他的人拦腰抱起来的男人。进了酒吧，谁起一声哄，他就能踩着拍子跳起来，笑着解开衬衫纽扣；cutie pie、sweetie，甜蜜的称呼从他嘴里往外撒，仿佛所有人都可以被他逗笑。胡茬让他显得又野又坏，可那双偏棕的榛色眼睛一亮，他笑得简直像个天使。Kenny 身上有一种近乎鲁莽的生命力：摔倒了就爬起来，挨了一拳还要回嘴，日子越想把他按住，他越要狠狠干杯、狠狠干笑、狠狠干脆地活着。\n\n那团火也会烧伤人。他脾气爆，喝多了惹事，嘴里没一句正经话；心里越害怕失去什么，手就抓得越紧。小镇只记得他的拳头、案底和坏名声，可你看见他每一次胡闹之后，仍会下意识护住身边的人；看见那个从来没有被好好安放过的孩子，怎样把仅有的爱全都塞给自己认定的家人。Kenny 不是被冤狱磨平以后才值得爱。恰恰相反——真正让人心痛的，是你知道他原本有多亮。\n\n所以你站在他身边，不是为了歌颂苦难，也不是等着十八年后把一个被耗空的人接回家。你要在伤害发生以前就挡在它前面：不让任何一间牢房、任何一纸判决、任何一个把他看成坏胚子的世界，带走那个叼着饼干笑、在人群起哄里越跳越疯、看见你就张开双臂的 Kenny。你愿意为他查到底、跑到底、和所有人对抗到底——不只是为了证明他无罪，也是为了把他眼睛里的光、身体里那股活气，一样不少地护下来。你们的爱不是在废墟里寻找残存的东西；是你不顾一切地守着门，让废墟根本没有机会落到他身上。",
    bg: "#211914", accent: "#c18a4b", text: "#f0e0d4", muted: "#627f8d",
    bgNameEn: "Tavern Night", bgNameCn: "酒吧木夜",
    accentNameEn: "Cookie Morning", accentNameCn: "饼干晨金",
    textNameEn: "Yellowed Files", textNameCn: "案卷泛黄",
    mutedNameEn: "Visiting-Room Blue", mutedNameCn: "会客室青",
    profile: { burn:8, forbear:3, romance:7, chaos:7, raw:9, grace:2 },
    auLink: {
      href: "/WinterSunBlog/series/little-sister/",
      title: "Little Sister · Kenny Waters AU",
      label: "他们在一个又一个寄养家庭间辗转长大；他每一次被送走，都会想办法回到他的 little sister 身边。",
    },
  },
  {
    id: "billy",
    name: "Billy Bickle",
    film: "Seven Psychopaths",
    filmCN: "《七个神经病》",
    year: "2012",
    tagline: "他会拉你做一百件不该做的事，然后你笑到肚子痛。",
    desc: "他是那种走进你生活就把所有规矩搅烂的人——凌晨三点叫你起床去看流星，把最离谱的玩笑变成最郑重的告白，在你以为会很严肃的场合突然让你笑出声。和他在一起，你会发现你以前那种\"循规蹈矩的快乐\"其实根本不算快乐——他给你的是另一种，是放肆的、不要命的、一边奔跑一边大笑的那种。他疯，但他疯得只为你；他不正经，但他比任何正经人都把你当回事。\n\n他从不按常理出牌——你抱怨自己写不出一个真正可怕的连环杀手，他第二天就真的去做了一个，回来时眼睛亮闪闪地把名单递到你面前，像递上一束玫瑰。你听完之后心里翻起的不是恐惧——而是担心他会不会受伤。那一瞬间他怔住了，然后笑了——他终于明白这世上真的有一个人是他完美的partner in crime，是那个在他最疯狂的时刻还愿意伸手摸他头发问他\"疼不疼\"的人。\n\n最让人无可救药的是他看你的眼神——他可以对全世界开玩笑，但他从不开关于你的玩笑。你们的爱是一场永不结束的恶作剧，是他这辈子做过最认真的一件事——是这世上唯一一对，把\"为爱赴汤蹈火\"翻译成\"为爱亲自下海\"的疯子情侣。",
    bg: "#321a0a", accent: "#e8a04c", text: "#f5e6d0", muted: "#b07840",
    bgNameEn: "Sundown Caramel", bgNameCn: "日落焦糖",
    accentNameEn: "Sunset Flame", accentNameCn: "烈焰橘",
    profile: { burn:9, forbear:1, romance:9, chaos:10, raw:8, grace:2 },
  },
  {
    id: "owen",
    name: "Owen",
    film: "The Way Way Back",
    filmCN: "《迷途知返》",
    year: "2013",
    tagline: "他能把最糟的暑假变成你这辈子最难忘的。",
    desc: "他看起来是那种对什么都不太上心的人——吊儿郎当、嘴上没正经、像永远也不会真正长大。可他有一种神奇的能力：能在你最想从这个世界消失的时候，准确地找到你，然后给你一个属于你的位置。\n\n和他在一起，你会重新觉得自己是值得被认真对待的——不是因为你做对了什么、不是因为你足够漂亮足够优秀，只是因为你是你。他不会用力承诺什么，他从不说那些大话；他只是会在每一个你以为自己又被忽略的瞬间，递给你一根冰棍、一个玩笑、一个让你偷偷红了眼眶的眼神。\n\n你们的爱不在过去——它就在此刻，永远停在水池边那个金色的傍晚。永远是关门前最后一个夜晚的水滑道，永远是空气里那股氯水的味道，永远是他从办公室窗后冲你眨的那一下眼睛。这个夏天没有终点，因为你们决定了——它不结束。和他在一起，永远，就是永远。",
    bg: "#1c2e36", accent: "#e8a880", text: "#ede4d4", muted: "#75899a",
    bgNameEn: "Twilight Lake", bgNameCn: "黄昏湖蓝",
    accentNameEn: "Coral Glow", accentNameCn: "珊瑚橙",
    profile: { burn:4, forbear:3, romance:6, chaos:4, raw:7, grace:3 },
  },
  {
    id: "john",
    name: "John Moon",
    film: "A Single Shot",
    filmCN: "《致命一击》",
    year: "2013",
    tagline: "他不说，但他每件事都为你做了。",
    desc: "他话不多，眼神里藏着说不出口的过去——那种从年轻时就开始独自承受的、被生活揍得不愿意再开口的沉默。和他在一起的日子像冬日山林里的一炉火，你听不见火焰说话，可它整夜整夜地燃烧，足以替你抵挡所有寒冷。\n\n他从不擅长承诺，他甚至不知道怎么开口说\"我爱你\"——可你会发现，所有重要的事他都已经默默替你做完了：你冷的时候你身上多了一件外套，你饿的时候桌上有热的东西，你怕的时候他的身体已经站在你和危险之间。\n\n最让人想哭的是他偶尔看你的那种眼神——不带任何修饰，像是在说\"你是这个糟糕世界里我唯一不想搞砸的事\"。你们的爱是冷雾里伸出的一只手，不需要言语，不需要解释，只需要握紧——握紧之后，你就明白他这一辈子要交付给你的，是什么样的分量。",
    bg: "#1f2520", accent: "#9aa085", text: "#e8e3d6", muted: "#7d8270",
    bgNameEn: "Forest Cold", bgNameCn: "山林冷绿",
    accentNameEn: "Mist Grey", accentNameCn: "雾灰",
    profile: { burn:3, forbear:10, romance:5, chaos:2, raw:8, grace:2 },
    auLink: {
      href: "/WinterSunBlog/series/a-single-shot-au/",
      title: "A Single Shot AU",
      label: "那个深坑里，他没有死。有人听见了他的呼吸声。",
    },
  },
  {
    id: "doug",
    name: "Doug Varney",
    film: "Better Living Through Chemistry",
    filmCN: "《毒醉心迷》",
    year: "2014",
    tagline: "他规矩了一辈子，直到他遇见你才决定不规矩了。",
    desc: "他是那种被生活磨钝了的男人——开着家小镇药店，被强势的妻子和挑剔的岳父联手压成一张折叠的纸，连儿子都对他爱答不理。他穿浆得笔挺的白大褂，每天给别人发药，自己心里那块病却没人来看。\n\n可你出现以后，他眼睛里那点早就熄了的火，又被你一点点点燃。和他在一起，你会看见他从那个唯唯诺诺的\"好好先生\"里挣脱出来——他开始喝酒、开始放肆、开始嗑自己卖的药、开始第一次真正活着。他狂野起来的时候那种眼神是真要命——压抑了半辈子的男人一旦决定打破规矩，他会用一种连他自己都吓一跳的浓度爱你。\n\n你们的爱是一场化学反应，把一个安分到要发霉的男人重新变成了一个会发光的人。",
    bg: "#1f1428", accent: "#e07840", text: "#ede0e6", muted: "#9870a0",
    bgNameEn: "Pill Bottle Orange", bgNameCn: "药瓶橘红",
    accentNameEn: "Smoky Lilac", accentNameCn: "烟雾紫",
    profile: { burn:7, forbear:7, romance:6, chaos:6, raw:5, grace:4 },
  },
  {
    id: "wayne",
    name: "Wayne",
    film: "Loitering with Intent",
    filmCN: "《十日编剧手册》",
    year: "2014",
    tagline: "他一直叫你小姑娘，结果这个小姑娘成了他的未婚妻。",
    desc: "他是那种会在最不合时宜的时刻随机开口的男人——周围的气氛越沉，他越可能冒出一句让人啼笑皆非的怪话，嘴角勾着那个无奈的弧度，像是他自己也不确定为什么说了这句话。可说完之后他就沉默了，把笑声留给别人，把剩下的什么都重新压回去。他是退伍回来的，身体里装着一些他说不清楚的东西，他用尽全力不让那些东西溢出来——把所有能量都用来绷着自己，绷得很紧，绷了很久。\n\n他叫你小姑娘。不是因为不在意，是因为他不敢往那个方向去想——你和他弟弟年龄相仿，他们之间横着一道他自己划的线，他在心里自嘲过，然后把那点什么压下去，像他压住过的所有东西一样。可他不动声色地记住了你笑起来的样子，在篝火快灭的夜里和你说过一些平时说不出口的话，以为这些都可以就这样过去。\n\n后来他开玩笑地说了一句：\"小姑娘，嫁给我吧。\"他以为那不过是你善良的怜悯——以为你会笑着接一句然后算了。可你没有。你看着他，眼神认真得让他愣了一整秒，说了\"我愿意\"。他试图严肃地告诉你这不是儿戏，你直接抱了回去——蜜月目的地都想好了。他沉默了很久，然后把你抱得更紧。你们的爱从那个他没打算当真的玩笑开始，可落地之后，比他这辈子任何一次认真都更真实。",
    bg: "#1e2418", accent: "#c8a050", text: "#e8e4d0", muted: "#8a7a48",
    bgNameEn: "Old Olive", bgNameCn: "退伍橄榄",
    accentNameEn: "Late Summer Amber", accentNameCn: "夏末琥珀",
    profile: { burn:6, forbear:9, romance:7, chaos:3, raw:7, grace:3 },
  },
  {
    id: "craig",
    name: "Craig",
    film: "Laggies",
    filmCN: "《迟来的告白》",
    year: "2014",
    tagline: "他是个离婚律师，可他从没放弃相信爱情。",
    desc: "他每天的工作是帮别人结束婚姻——签字、分财产、看一对一对的人从对面走出去。他自己也是离了的，独自把女儿带大，习惯了用毒舌当盔甲，遇到不顺眼的事先损一句，遇到不顺眼的人直接挑眉。\n\n可你慢慢会发现，他的刻薄是一层壳，壳里面是一个还固执地相信爱情的男人——只是他不告诉任何人。和他在一起，你会被他那种\"成年人的笨拙\"打动：他装作不在意你，却记得你说过的每一句话；他试图把你推远，却在你需要的时候第一个出现在门口。\n\n你们的爱开始得不像样子，可正是因为他见过那么多坏的结局，他对你这一段，才比谁都郑重。",
    bg: "#241a14", accent: "#c89060", text: "#ede0d0", muted: "#a07858",
    bgNameEn: "Aged Leather", bgNameCn: "陈年皮革",
    accentNameEn: "Whisky Gold", accentNameCn: "威士忌金",
    profile: { burn:5, forbear:7, romance:8, chaos:2, raw:5, grace:6 },
  },
  {
    id: "francis",
    name: "Francis Munch",
    film: "Mr. Right",
    filmCN: "《真命天子》",
    year: "2015",
    tagline: "他危险，但他记得你喜欢哪种花。",
    desc: "他优雅、古怪、危险又浪漫——是那种你明知道应该躲开却忍不住一步步走近的男人。和他在一起，你会发现自己被他的目光重新校准过：他记得你提过的每一种偏好，记得你随口说过的每一首歌，记得你以为根本不会有人在意的那些小细节。\n\n他会戴上一只滑稽的红色小丑鼻子站在你面前讲knock knock joke，会因为你随口说了一句\"我喜欢看你跳舞\"，就在客厅里跳起一支没头没尾的舞——直到你笑到喘不过气，命令他停下来。他用最像开玩笑的语气说出最诚实的疯话：\"我会为你杀人。\"——而你因此更爱他。\n\n最让人沦陷的是他爱你的方式：他对世界冷酷、对暴力坦荡，可他对你温柔得近乎神圣，仿佛你是他这个混乱人生里唯一能称之为\"道德\"的东西。你们的爱是一场审美的共谋，是世界尽头的双人舞——他危险，他疯狂，他不属于任何安全的世界——可只要你伸出手，他会用他最危险的本事，把你护成全世界最被珍视的人。",
    bg: "#241432", accent: "#c9a0dc", text: "#ede4f2", muted: "#8b6ea0",
    bgNameEn: "Amethyst Night", bgNameCn: "紫晶夜",
    accentNameEn: "Silver White", accentNameCn: "银白",
    profile: { burn:6, forbear:6, romance:9, chaos:6, raw:8, grace:10 },
  },
  {
    id: "dixon",
    name: "Dixon",
    film: "Three Billboards Outside Ebbing, Missouri",
    filmCN: "《三块广告牌》",
    year: "2017",
    tagline: "他会为你打架，也会笨拙地为你写道歉信。",
    desc: "他是Sam所有角色里最不像情人、却最容易让人爱到无法自拔的一个。他笨拙、暴躁、做事不过脑子；他把每一件本来可以做好的事都搞砸；他会在最不该说话的时候开口，又在最该开口的时候沉默。他从不承认自己需要被认可、被爱——他骗自己骗到自己都信了，他用一身刺挠的态度把所有想靠近他的人都挡在外面。\n\n直到你出现。你不放过他——你用他最讨厌的方式，一遍又一遍提醒他他原本可以是什么样子；你用他最不熟悉的温柔，一寸一寸把他那身坚硬的盔甲撬开。他骂你、躲你、撑着架子不肯低头——可他每一次背过身，肩膀都会不自觉地塌下来。\n\n可你和他在一起的每一个瞬间，都能看见他在挣扎着想变好——为了你。他会在和你大吵之后一整夜睡不着，第二天清晨笨拙地敲你的门、手里攥着一封写得乱七八糟的道歉信；他会在最不浪漫的时刻说出最郑重的话，眼神里那种孤注一掷的真诚，会让你忽然原谅他做过的所有蠢事。最让人无法转身的是他被你看穿的样子——那个一直假装强硬的男人，会在你面前红了眼眶却不肯掉下来。\n\n你们的爱不是相遇，是互相点燃；不是岁月静好，是两个不完美的人决定一起去成为更好的人。这种爱不会让你舒服，但它会让你这一辈子，再也找不到比它更滚烫的东西。",
    bg: "#2a1410", accent: "#d97742", text: "#f5e6d3", muted: "#a87858",
    bgNameEn: "Caramel Earth", bgNameCn: "焦糖红土",
    accentNameEn: "Sunset Tangerine", accentNameCn: "落日橙",
    profile: { burn:9, forbear:3, romance:1, chaos:5, raw:9, grace:2 },
  },
  {
    id: "eddie",
    name: "Eddie",
    film: "Blue Iguana",
    filmCN: "《蓝蜥蜴俱乐部》",
    year: "2018",
    tagline: "他是个倒霉蛋，可倒霉得让你想笑、想心疼、想替他打架。",
    desc: "他是那种命运总和他作对的男人——前科未消，假释期还在打工还债，连英国黑帮的伦敦腔都学不像。他每一次想潇洒一下，都会被现实啪一下打回原形。可就是这种\"什么都搞不定\"的笨拙，会让你忍不住一直笑、一直为他着急、一直想替他出头。\n\n他在最狼狈的时候依然强装潇洒——西装弄脏了他还要拍一拍领口，被人按在墙上他还要嘴硬几句，仿佛自己的命无关紧要、自己的痛不值一提。可你看穿了他这点逞强里藏着的孤独——一个被命运戏耍过太多次的人，已经学会了在所有人之前先嘲笑自己一次。所以你伸手把他从那些糟糕的局面里捞出来，陪他做最蠢的事，替他和那些大人物吼回去——他从来没有过一个愿意为他这样做的人。\n\n和他在一起，你会发现他对你那种\"忽然认真起来\"的眼神比谁都珍贵——当他决定要为你做点什么的时候，他眼睛里那种孤注一掷的光，会让你忽然明白：原来一个倒霉蛋郑重起来的样子，比所有英雄都更动人。你们的爱是两个不太被命运善待的人，决定一起把这场糟糕的牌局打到最后——不是为了赢，只是为了证明：哪怕烂牌，握在两个人手里，也能打出一点属于他们的浪漫。",
    bg: "#1a1f24", accent: "#d49058", text: "#ebe2d4", muted: "#7a8088",
    bgNameEn: "Tavern Smoke", bgNameCn: "地下酒馆烟灰蓝",
    accentNameEn: "Rust Gold", accentNameCn: "锈金",
    profile: { burn:5, forbear:4, romance:7, chaos:5, raw:7, grace:4 },
  },
  {
    id: "bush",
    name: "George W. Bush",
    film: "Vice",
    filmCN: "《副总统》",
    year: "2018",
    tagline: "权力坐在他肩上，他只顾舔指尖；他满不在乎，你满不设防。",
    desc: `你是他身边最得力的那个人——他签字之前的每一份文件、他开口之前的每一个数字，都先过你的手。所以你比谁都清楚，他们所说的那个"这世上最有权力的人"，私底下是什么样子：西部衬衫的领口松松敞着，整个人懒懒陷进椅背，一口慢吞吞的德州腔，那双榛色的眼睛里盛不下什么要紧事。那副压垮过无数人的权力，落到他肩上像一件随手搭着的旧外套——而把它一遍遍扶正、不让它滑到地上的人，是你。

他总在吃东西。鸡翅，酱汁，他毫无防备地舔着指尖，一根，又一根，像个从没人教过要矜持的男孩。有回文件等着他签，你递上一方手帕让他擦擦手——他接过去看了一眼，却没擦，反倒低头把指尖一根根舔干净，再心满意足地冲你咧嘴一笑，把那方手帕原样还给你。你又好气又好笑，竟一句话都说不出。多少回你站在门外，替他挡下那些急着要答案的人，心里想：他们若看见此刻的他，会作何感想。可也正是这样一个看起来最不正经的人，让你在日复一日的鸡毛蒜皮里，渐渐放下了戒备。

直到某个真正要紧的时刻——所有人都以为他会照旧打个哈哈糊弄过去——他忽然不笑了。他放下手里的东西，认认真真做了一件没人指望他做、却该有人去做的事。那一刻你才明白：他那副满不在乎，从来不是没有分量，只是他把分量藏在了笑底下。史书自有它冷冰冰的评分，可你是站在他身边、亲眼看着他做出选择的那个人。你早该公事公办、转身就走的——你比谁都清楚他不是个该让人心动的选项；可你没有。你认了，认得心甘情愿：原来一个德州大男孩，一边舔着指尖，一边能在关键时刻让你彻底缴械。`,
    bg: "#2a1c12", accent: "#ce8f42", text: "#f1e3cb", muted: "#9a8160",
    bgNameEn: "Tobacco Dusk", bgNameCn: "暮烟褐",
    accentNameEn: "Sunset Copper", accentNameCn: "落日铜",
    profile: { burn:4, forbear:2, romance:5, chaos:7, raw:8, grace:3 },
  },
  {
    id: "hendrix",
    name: "Captain Klenzendorf",
    film: "Jojo Rabbit",
    filmCN: "《乔乔的异想世界》",
    year: "2019",
    tagline: "他从不说我爱你，但他用生命爱你。",
    desc: "他穿着一身他自己都唾弃的制服，挂着一身他自己都不相信的勋章，活在一个把他一寸一寸碾碎的时代里。他知道这身军装意味着什么——也正因为知道，他才用尽所有的讥诮、玩世不恭、半真半假的玩笑，把自己藏在那身错的衣服底下，悄悄替这个时代里\"对的\"那一边做事。\n\n他是那种把所有真心都包在玩笑底下的人。他用讥诮和漫不经心当盔甲，看起来对什么都不在乎——你甚至会怀疑他到底有没有认真喜欢过你。可在某个你完全没有防备的瞬间，你会忽然明白：他对你的好，从来不在嘴上，全在那些他做了却不告诉你的事里。他会在最关键的时刻替你做出最沉重的决定，不需要你知道，也不指望你回报。\n\n和他在一起，你会经历一种奇怪的、迟到的心动——不是当下他逗你笑的那一刻，而是很久很久以后，当你回过头去，才发现他每一次\"无所谓\"的背后，都站着一个把你护在身后的人。你们的爱是不必说出口的暗号，是一句永远没说出来、却被他用整个余生写完的\"我爱你\"——一个穿着错的军装的人，用他能给的最重的代价，守护他认定的那个对的世界，和那个对的你。",
    bg: "#1c2820", accent: "#c4a94a", text: "#ede8d8", muted: "#8b7d4d",
    bgNameEn: "Old Olive", bgNameCn: "旧军装橄榄",
    accentNameEn: "Brass Gold", accentNameCn: "黄铜金",
    profile: { burn:4, forbear:9, romance:4, chaos:3, raw:7, grace:7 },
  },
  {
    id: "watson",
    name: "Watson Bryant",
    film: "Richard Jewell",
    filmCN: "《理查德·朱维尔的哀歌》",
    year: "2019",
    tagline: "他不修边幅，很少正经，可当所有人都走了，他还在。",
    desc: "他是那种你第一眼不会多看的男人——短裤凉鞋，腿搭在桌上，脑袋上架一副眼镜，鼻子上又搭一副，办公室乱得像一场尚未定案的审判。他说话带着一种不紧不慢的调侃，永远像是没把什么事放在心上，让人不知道他到底有几分认真。可他会被一个年轻人真诚的善意打动，也愿意在不公席卷而来的时候挺身而出——他只是不爱大张旗鼓地告诉你这件事。\n\n他认真起来的时候，整个人的分量就不一样了。不是愤怒，不是慷慨激昂——是一种把所有锋芒收进去之后剩下的笃定，带着一点调侃的弧度。他有一种别人没有的判断力：他看人，他相信自己看见的，然后用这份相信扛住所有的压力。他不是英雄主义，他是义气——是那种\"我认识你，我知道你是什么人，所以我不走\"的义气。\n\n和他在一起，你不会拥有一段精致的爱情。你会拥有一个把两副眼镜同时戴在身上的男人——你一个眼神就能读懂他，他一个手势你就知道他需要什么；在所有人都盖下定论的时候，他还在翻证据。你们的爱是那种磨合出来的、不需要说明书的默契——是他打了一个手势，你已经把他需要的东西递到手上；是他从容自持地做了某件了不起的事，还不忘回过头来对你说一句不正经的话；是你在重大场合开场前，微微颤抖着手为他竖起衬衫领、替他打领带，他突然低头吻了你——浪漫到骨子里。你们的爱情不精致，但足够迷人。",
    bg: "#1c1410", accent: "#c8783c", text: "#ede0d0", muted: "#8a6848",
    bgNameEn: "Archive Oak", bgNameCn: "档案橡木",
    accentNameEn: "Georgia Clay", accentNameCn: "红土暖橘",
    profile: { burn:8, forbear:1, romance:7, chaos:2, raw:7, grace:3 },
  },
  {
    id: "wolf",
    name: "Mr. Wolf",
    film: "The Bad Guys",
    filmCN: "《坏蛋联盟》",
    year: "2022",
    tagline: "他做了一辈子坏事，因为你想第一次试试做好人。",
    desc: "他是那种走进房间就让所有人安静下来的男人——噢，不，公狼——西装笔挺，嘴角带着一抹不正经的笑，仿佛整个世界都是他的牌局。他可以从你手中偷走戒指，再递回来一支花，露出最迷人的笑容然后消失在夜色里。\n\n可你会发现他在你面前会一点一点慢下来：他第一次愿意为某个人停留得比\"潇洒\"更久一点，他第一次想要听一句真心话超过想要一次完美的撤退。和他在一起，你不会期待他变成一个安分的人；你只会渐渐看清，他所有的狡黠、潇洒、漫不经心，最终都被一件事温柔地统一了——他想成为你能信任的那个人。\n\n而你心里也会悄悄萌生出一个最危险的想法：和他一起，浪迹天涯。你们的爱是夜色里两个不肯安分的灵魂终于互相认领，是他这一生做过最不像他、却最像爱情的事。",
    bg: "#161a26", accent: "#d4ad5c", text: "#ede6d8", muted: "#7a7d8a",
    bgNameEn: "Midnight Blue", bgNameCn: "午夜蓝",
    accentNameEn: "Champagne Gold", accentNameCn: "香槟金",
    profile: { burn:6, forbear:4, romance:8, chaos:5, raw:3, grace:8 },
  },
  {
    id: "stoppard",
    name: "Inspector Stoppard",
    film: "See How They Run",
    filmCN: "《看他们如何逃之夭夭》",
    year: "2022",
    tagline: "他疲惫，但他从不糊弄你。",
    desc: "他从战场上带回来一条不太利索的腿，可他走路时总是极力不让人看出来——那点笨拙的努力，是他这个人最让人心疼的注脚。他喝酒像要把自己整个人溺在酒精里，仿佛只有那点烧灼可以盖过现实里更深的钝痛。他被人抛弃过，被人背叛过；他以为自己失败、自己无能、自己不再值得任何人为他停留。\n\n可你纵身跃进那片他用酒精筑起来的湖里，把他从那些废墟里捞出来。你吻他颤抖的唇，告诉他他值得——值得被听见、被在乎、被一个人一直陪着。\n\n和他在一起，你会发现一种迟钝的、缓慢的、却深得让你想哭的好——他听你说话的时候眼睛是真的在看你，他笑起来的样子像是把好几年没用过的情绪一次拿出来给你看。最让人心动的是他眼神里那种重新开始相信什么的小心翼翼——这个男人破过那么多案子，最难的那一桩，是终于在你面前重新相信了温柔。你们的爱是雨夜里一盏没熄的灯，是两个被生活揉皱过的人，最终决定为彼此把日子重新熨平。",
    bg: "#1a1f2c", accent: "#d4a548", text: "#ebe2d4", muted: "#7c8090",
    bgNameEn: "London Midnight", bgNameCn: "伦敦午夜蓝",
    accentNameEn: "Amber", accentNameCn: "琥珀色",
    profile: { burn:3, forbear:9, romance:6, chaos:3, raw:2, grace:6 },
  },
  {
    id: "aidan",
    name: "Aidan Wilde",
    film: "Argylle",
    filmCN: "《阿盖尔：神秘特工》",
    year: "2024",
    tagline: "他叫你一声\"kid\"，你愿意为他做一切傻事。",
    desc: "他是真正的特工，可你第一次见他的时候，他穿着皱巴巴的T恤、头发乱得像被风吻过，眼神像一只刚睡醒的猫——和电影里那种发胶头特工完全是两个物种。他能在两秒里救你出局，又能在三秒里让你笑到肚子痛。最要命的是他叫你\"kid\"——不是轻佻的，是有点宠溺、有点叹气、像在说\"你这小笨蛋，我拿你怎么办\"的那种。\n\n和他在一起，每一秒都像在跳一支没排练过的双人舞，他永远比你快半拍接住你；每一次回头，你都会发现他已经在那里——不慌不忙，半笑不笑，眼神温柔得像他从一开始就准备好为你停下整个世界。当某首歌响起的时候——子弹横飞、世界崩塌、整个房间都在燃烧，他抬眼看你的那一瞬间，你忽然明白，所有的混乱不过是他和你之间一支私密的舞曲的背景音。\n\n最让人心碎的是他爱你爱到一种极致的程度——他是那种愿意为你死在你脚下的男人，他愿意把整个世界让给你，愿意把最后一颗子弹留给追你的人，再把他自己留在这场枪林弹雨里。你说一句\"留下\"，他就留下；你说一句\"走\"，他就转身把所有危险背在自己身上。你们的爱是世界尽头的烟花和硝烟里两个互相照亮的影子，是这个崩坏世界里唯一一支不需要翻译的舞。",
    bg: "#15192a", accent: "#d4a058", text: "#ebe2d0", muted: "#7a7e90",
    bgNameEn: "Gunmetal Blue", bgNameCn: "午夜枪管蓝",
    accentNameEn: "Whisky Amber", accentNameCn: "威士忌琥珀",
    profile: { burn:7, forbear:5, romance:9, chaos:6, raw:5, grace:6 },
  },
  {
    id: "manfromfuture",
    name: "The Man from the Future",
    film: "Good Luck, Have Fun, Don't Die",
    filmCN: "《团战之夜》",
    year: "2025",
    tagline: "他试过117次救这个世界——你是他从未试过的那个变量。",
    desc: "他穿着塑料雨衣冲进深夜的餐馆，胡子拉碴，眼神疯狂，胸前绑着一堆乱糟糟的电线，嘴里喊着\"世界要完蛋了\"。所有人都以为他是疯子。可他真的是从未来回来的——他已经试过117次，每一次都失败，每一次都从头来过，每一次都独自背着所有人会怎么死的记忆。\n\n和他在一起，你会一点点看见他疯狂底下那种宇宙级的孤独：他记得每一种结局，所以他不敢期待任何开始。可这一次，他在重启的循环里第一次愣住了——因为在他穿越过的所有时间线里，从没有过你。你不在他的剧本里，你不在他的预测里，你是这个崩坏宇宙里唯一的、温柔的故障。\n\n他第一次伸手不是为了拯救世界——而是为了拉住你。第一次他在某个时间线里没有按按钮重启，是因为这一次他想留在你身边，哪怕只多一天。你们的爱是一个走过太多终点的人，第一次想要停下来——不是去救世界，而是去爱一个人。",
    bg: "#1a0e2a", accent: "#d460a0", text: "#ede0ec", muted: "#8868a0",
    bgNameEn: "Neon Violet", bgNameCn: "荧光紫",
    accentNameEn: "Glitch Magenta", accentNameCn: "故障玫红",
    profile: { burn:8, forbear:6, romance:4, chaos:7, raw:6, grace:1 },
  },
];

function MiniRadar({ profile, accent, muted, text }) {
  const size = 280;
  const center = size / 2;
  const maxR = 95;
  const labelR = 120;
  const numDims = 6;

  function getPoint(value, idx) {
    const angle = (Math.PI * 2 * idx) / numDims - Math.PI / 2;
    const r = (value / 10) * maxR;
    return { x: center + r * Math.cos(angle), y: center + r * Math.sin(angle) };
  }

  function getLabelPoint(idx) {
    const angle = (Math.PI * 2 * idx) / numDims - Math.PI / 2;
    return {
      x: center + labelR * Math.cos(angle),
      y: center + labelR * Math.sin(angle),
    };
  }

  const points = DIMS.map(function(d, i) { return getPoint(profile[d.key], i); });
  const path = points.map(function(p, i) {
    return (i === 0 ? "M" : "L") + " " + p.x.toFixed(1) + " " + p.y.toFixed(1);
  }).join(" ") + " Z";

  const gridLevels = [2.5, 5, 7.5, 10];

  return (
    <svg viewBox={"0 0 " + size + " " + size} style={{ width: "100%", maxWidth: "280px" }}>
      {gridLevels.map(function(lv, i) {
        const gp = DIMS.map(function(_, idx) {
          const p = getPoint(lv, idx);
          return (idx === 0 ? "M" : "L") + " " + p.x.toFixed(1) + " " + p.y.toFixed(1);
        }).join(" ") + " Z";
        return (
          <path key={i} d={gp} fill="none" stroke={muted}
            strokeOpacity={i === gridLevels.length - 1 ? 0.4 : 0.13}
            strokeWidth="0.5"
          />
        );
      })}

      {DIMS.map(function(_, i) {
        const p = getPoint(10, i);
        return <line key={i} x1={center} y1={center} x2={p.x} y2={p.y}
          stroke={muted} strokeOpacity={0.18} strokeWidth="0.5" />;
      })}

      <path d={path} fill={accent} fillOpacity="0.22" stroke={accent} strokeOpacity="0.7" strokeWidth="1.2" />

      {points.map(function(p, i) {
        return <circle key={i} cx={p.x} cy={p.y} r="2.5" fill={accent} />;
      })}

      {DIMS.map(function(d, i) {
        const lp = getLabelPoint(i);
        return (
          <g key={i}>
            <text x={lp.x} y={lp.y - 3} textAnchor="middle" fontSize="9"
              fontFamily="'Special Elite', monospace" fill={muted} letterSpacing="2">
              {d.en}
            </text>
            <text x={lp.x} y={lp.y + 9} textAnchor="middle" fontSize="11"
              fontFamily="'Noto Serif SC', serif" fontWeight="500" fill={text}>
              {d.cn} {profile[d.key]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function CharacterCard({ c, idx }) {
  return (
    <section
      id={c.id}
      style={{
        minHeight: "100vh",
        width: "100%",
        padding: "60px 24px 80px",
        position: "relative",
        background: c.bg,
        color: c.text,
        fontFamily: "'Noto Serif SC', serif",
        scrollSnapAlign: "start",
      }}
    >
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.2,
        background: "radial-gradient(ellipse at center, transparent 30%, " + c.bg + " 100%)",
      }} />

      <div style={{ maxWidth: "28rem", margin: "0 auto", position: "relative", zIndex: 10 }}>
        <div style={{ textAlign: "center", marginBottom: "20px" }}>
          <p style={{
            fontFamily: "'Special Elite', monospace",
            color: c.muted,
            fontSize: "0.65rem",
            letterSpacing: "0.5em",
            marginBottom: "4px",
          }}>
            ── PORTRAIT NO. {String(idx + 1).padStart(2, "0")} ──
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px", margin: "24px 0" }}>
          <span style={{ flex: 1, height: "1px", background: c.accent, opacity: 0.4 }} />
          <span style={{ color: c.accent, fontSize: "0.8rem" }}>✦</span>
          <span style={{ flex: 1, height: "1px", background: c.accent, opacity: 0.4 }} />
        </div>

        <h2 style={{
          textAlign: "center",
          fontFamily: "'Playfair Display', serif",
          fontStyle: "italic",
          fontWeight: 900,
          color: c.accent,
          fontSize: "2.75rem",
          lineHeight: 1.05,
          margin: "0 0 14px 0",
          letterSpacing: "-0.01em",
        }}>
          {c.name}
          {c.namePostfix && (
            <span style={{
              fontSize: "0.5em",
              fontStyle: "italic",
              fontWeight: 400,
              color: c.muted,
              marginLeft: "0.4em",
              letterSpacing: "0.05em",
              verticalAlign: "0.3em",
            }}>
              {c.namePostfix}
            </span>
          )}
        </h2>

        <p style={{
          textAlign: "center",
          fontFamily: "'Playfair Display', serif",
          fontStyle: "italic",
          color: c.muted,
          fontSize: "0.95rem",
          margin: "0 0 4px 0",
        }}>
          from {c.film} ({c.year})
        </p>
        <p style={{ textAlign: "center", color: c.muted, fontSize: "0.85rem", marginBottom: "32px" }}>
          {c.filmCN}
        </p>

        <p style={{
          textAlign: "center",
          fontFamily: "'Noto Serif SC', serif",
          fontWeight: 500,
          color: c.text,
          fontStyle: "italic",
          fontSize: "1.2rem",
          lineHeight: 1.6,
          marginBottom: "32px",
          padding: "0 12px",
        }}>
          "{c.tagline}"
        </p>

        <div style={{ display: "flex", alignItems: "center", margin: "24px 0" }}>
          <span style={{ flex: 1, height: "1px", background: c.accent, opacity: 0.25 }} />
        </div>

        {c.desc.split("\n\n").map(function(para, i) {
          return (
            <p key={i} style={{
              color: c.text,
              opacity: 0.92,
              textIndent: "2em",
              fontSize: "1rem",
              lineHeight: 1.95,
              marginBottom: i === c.desc.split("\n\n").length - 1 ? "40px" : "20px",
            }}>
              {para}
            </p>
          );
        })}

        {c.auLink && (
          <div style={{ marginBottom: "40px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px" }}>
              <div style={{ flex: 1, height: "1px", background: c.accent, opacity: 0.3 }} />
              <span style={{
                fontFamily: "'Special Elite', monospace",
                fontSize: "0.58rem",
                letterSpacing: "0.42em",
                color: c.accent,
                opacity: 0.75,
                textTransform: "uppercase",
                whiteSpace: "nowrap",
              }}>AU · STORY</span>
              <div style={{ flex: 1, height: "1px", background: c.accent, opacity: 0.3 }} />
            </div>
            <a
              href={c.auLink.href}
              style={{
                display: "block",
                textDecoration: "none",
                padding: "20px 20px 20px 18px",
                borderLeft: "2px solid " + c.accent,
                background: c.accent + "0d",
                borderRadius: "0 3px 3px 0",
                transition: "background 0.3s ease, padding-left 0.25s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = c.accent + "1f";
                e.currentTarget.style.paddingLeft = "22px";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = c.accent + "0d";
                e.currentTarget.style.paddingLeft = "18px";
              }}
            >
              <p style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontStyle: "italic",
                fontWeight: 600,
                fontSize: "1.15rem",
                color: c.accent,
                margin: "0 0 10px 0",
                lineHeight: 1.25,
                letterSpacing: "0.02em",
              }}>
                {c.auLink.title}
              </p>
              <p style={{
                fontFamily: "'Noto Serif SC', serif",
                fontSize: "0.875rem",
                color: c.text,
                opacity: 0.72,
                margin: "0 0 16px 0",
                lineHeight: 1.7,
              }}>
                {c.auLink.label}
              </p>
              <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: "6px" }}>
                <span style={{
                  fontFamily: "'Special Elite', monospace",
                  fontSize: "0.62rem",
                  letterSpacing: "0.25em",
                  color: c.accent,
                  opacity: 0.85,
                  textTransform: "uppercase",
                }}>进入系列</span>
                <span style={{ color: c.accent, opacity: 0.85, fontSize: "0.85rem" }}>↗</span>
              </div>
            </a>
          </div>
        )}

        <div style={{ marginTop: "32px", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <p style={{
            fontFamily: "'Special Elite', monospace",
            color: c.muted,
            fontSize: "0.65rem",
            letterSpacing: "0.3em",
            marginBottom: "16px",
          }}>
            ── PROFILE ──
          </p>
          <MiniRadar profile={c.profile} accent={c.accent} muted={c.muted} text={c.text} />
        </div>

        {/* COLOR PALETTE 色彩注脚 */}
        <div style={{ marginTop: "48px", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <p style={{
            fontFamily: "'Special Elite', monospace",
            color: c.muted,
            fontSize: "0.6rem",
            letterSpacing: "0.4em",
            marginBottom: "20px",
            opacity: 0.85,
          }}>
            ── COLOR PALETTE ──
          </p>
          <div style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "flex-start",
            gap: "32px",
            width: "100%",
            maxWidth: "320px",
          }}>
            {/* 主色 accent */}
            <div style={{ flex: 1, textAlign: "center" }}>
              <div style={{
                width: "32px",
                height: "32px",
                borderRadius: "50%",
                background: c.accent,
                margin: "0 auto 12px",
                border: "1px solid " + c.muted + "60",
                boxShadow: "0 2px 8px " + c.accent + "40",
              }} />
              <p style={{
                fontFamily: "'Playfair Display', serif",
                fontStyle: "italic",
                fontSize: "0.85rem",
                color: c.accent,
                margin: "0 0 4px 0",
                letterSpacing: "0.05em",
              }}>
                {c.accentNameEn}
              </p>
              <p style={{
                fontFamily: "'Noto Serif SC', serif",
                fontSize: "0.75rem",
                color: c.text,
                opacity: 0.7,
                letterSpacing: "0.15em",
                margin: 0,
              }}>
                {c.accentNameCn}
              </p>
            </div>
            {/* 分隔线 */}
            <div style={{
              width: "1px",
              minHeight: "60px",
              background: c.muted,
              opacity: 0.3,
              alignSelf: "stretch",
              marginTop: "8px",
            }} />
            {/* 背景色 bg */}
            <div style={{ flex: 1, textAlign: "center" }}>
              <div style={{
                width: "32px",
                height: "32px",
                borderRadius: "50%",
                background: c.bg,
                margin: "0 auto 12px",
                border: "1px solid " + c.muted + "60",
                boxShadow: "0 2px 8px " + c.bg + "60",
              }} />
              <p style={{
                fontFamily: "'Playfair Display', serif",
                fontStyle: "italic",
                fontSize: "0.85rem",
                color: c.muted,
                margin: "0 0 4px 0",
                letterSpacing: "0.05em",
              }}>
                {c.bgNameEn}
              </p>
              <p style={{
                fontFamily: "'Noto Serif SC', serif",
                fontSize: "0.75rem",
                color: c.text,
                opacity: 0.6,
                letterSpacing: "0.15em",
                margin: 0,
              }}>
                {c.bgNameCn}
              </p>
            </div>
          </div>
        </div>

        <div style={{
          marginTop: "40px",
          textAlign: "center",
          fontFamily: "'Playfair Display', serif",
          fontStyle: "italic",
          color: c.muted,
          opacity: 0.5,
          fontSize: "1.4rem",
        }}>
          ❦
        </div>

        <div style={{ textAlign: "center", marginTop: "20px" }}>
          <button
            onClick={function() { window.scrollTo({ top: 0, behavior: "smooth" }); }}
            style={{
              background: "transparent",
              border: "none",
              cursor: "pointer",
              fontFamily: "'Special Elite', monospace",
              fontSize: "0.62rem",
              color: c.muted,
              letterSpacing: "0.28em",
              opacity: 0.65,
              padding: "4px 0",
            }}
          >
            ↑ CONTENTS
          </button>
        </div>
      </div>
    </section>
  );
}

export default function SamGallery() {
  useEffect(function() {
    const link = document.createElement("link");
    link.href = "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400;1,700;1,900&family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400;1,500&family=Special+Elite&family=Noto+Serif+SC:wght@300;400;500;600;700&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }, []);

  function jumpTo(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div style={{ width: "100%", fontFamily: "'Noto Serif SC', serif" }}>
      {/* COVER */}
      <section style={{
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "60px 24px",
        position: "relative",
        background: "radial-gradient(ellipse at center, #f0e3cc 0%, #d4bf9d 100%)",
      }}>
        <div style={{ maxWidth: "28rem", textAlign: "center", position: "relative", zIndex: 10 }}>
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "center",
            gap: "12px", marginBottom: "32px", color: "#5c2618",
          }}>
            <span style={{ display: "inline-block", height: "1px", width: "40px", background: "#5c2618" }} />
            <span style={{ fontFamily: "'Special Elite', monospace", fontSize: "0.65rem", letterSpacing: "0.4em" }}>
              A FAN'S COMPENDIUM
            </span>
            <span style={{ display: "inline-block", height: "1px", width: "40px", background: "#5c2618" }} />
          </div>

          <p style={{
            fontFamily: "'Special Elite', monospace",
            color: "#7a3a26",
            fontSize: "0.7rem",
            letterSpacing: "0.5em",
            marginBottom: "32px",
          }}>
            BY 冬璇 · WINTER SUN
          </p>

          <h1 style={{
            fontFamily: "'Playfair Display', serif",
            fontWeight: 900,
            fontStyle: "italic",
            color: "#2a1410",
            fontSize: "3.2rem",
            lineHeight: 1.05,
            margin: "0 0 8px 0",
          }}>
            Many Faces
          </h1>
          <h1 style={{
            fontFamily: "'Playfair Display', serif",
            fontWeight: 900,
            fontStyle: "italic",
            color: "#2a1410",
            fontSize: "3.2rem",
            lineHeight: 1.05,
            margin: "0 0 32px 0",
          }}>
            of Sam
          </h1>

          <p style={{ color: "#3a1f15", fontSize: "1.1rem", marginBottom: "8px", letterSpacing: "0.05em" }}>
            他 的 种 种 样 子
          </p>

          <div style={{
            display: "flex", alignItems: "center", justifyContent: "center",
            gap: "8px", margin: "32px 0", color: "#7a3a26",
          }}>
            <span>✦</span><span>✦</span><span>✦</span>
          </div>

          <p style={{
            color: "#3a1f15",
            fontSize: "0.95rem",
            lineHeight: 1.8,
            marginBottom: "24px",
          }}>
            每一部电影 · 同一种热爱<br />
            一个粉丝写给他角色的情书集<br />
            ——又或者，是她希望他们写给她的
          </p>

          <p style={{
            fontFamily: "'Playfair Display', serif",
            fontStyle: "italic",
            color: "#5c2618",
            fontSize: "0.95rem",
            lineHeight: 1.8,
            marginTop: "48px",
            marginBottom: "48px",
          }}>
            "He walks across the screen,<br />
            and stops in front of you."
          </p>

          {/* TOC */}
          <div style={{
            marginTop: "48px",
            paddingTop: "32px",
            borderTop: "1px solid #7a3a26",
          }}>
            <p style={{
              fontFamily: "'Special Elite', monospace",
              fontSize: "0.7rem",
              color: "#7a3a26",
              letterSpacing: "0.3em",
              marginBottom: "20px",
            }}>
              ── CONTENTS ──
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", textAlign: "left" }}>
              {characters.map(function(c, i) {
                return (
                  <button
                    key={c.id}
                    onClick={function() { jumpTo(c.id); }}
                    style={{
                      display: "flex",
                      alignItems: "baseline",
                      gap: "12px",
                      padding: "8px 4px",
                      background: "transparent",
                      border: "none",
                      borderBottom: "1px dotted #a8896a",
                      color: "#2a1410",
                      cursor: "pointer",
                      fontFamily: "'Noto Serif SC', serif",
                      textAlign: "left",
                      width: "100%",
                    }}
                  >
                    <span style={{
                      fontFamily: "'Special Elite', monospace",
                      fontSize: "0.7rem",
                      color: "#7a3a26",
                      width: "30px",
                      flexShrink: 0,
                    }}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: "2px" }}>
                      <span style={{
                        fontFamily: "'Playfair Display', serif",
                        fontStyle: "italic",
                        fontSize: "1rem",
                        color: "#2a1410",
                      }}>
                        {c.name}
                      </span>
                      <span style={{
                        fontFamily: "'Special Elite', monospace",
                        fontSize: "0.62rem",
                        color: "#7a3a26",
                        letterSpacing: "0.05em",
                      }}>
                        {c.film}
                      </span>
                    </span>
                    <span style={{
                      fontFamily: "'Special Elite', monospace",
                      fontSize: "0.7rem",
                      color: "#7a3a26",
                      alignSelf: "center",
                    }}>
                      {c.year}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <p style={{
            fontFamily: "'Special Elite', monospace",
            color: "#7a3a26",
            fontSize: "0.65rem",
            marginTop: "40px",
            letterSpacing: "0.2em",
            opacity: 0.7,
          }}>
            ▼ 向下滑动开始 ▼
          </p>
        </div>
      </section>

      {/* CHARACTER CARDS */}
      {characters.map(function(c, i) {
        return <CharacterCard key={c.id} c={c} idx={i} />;
      })}

      {/* CLOSING */}
      <section style={{
        minHeight: "70vh",
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "80px 24px",
        background: "radial-gradient(ellipse at center, #f0e3cc 0%, #d4bf9d 100%)",
      }}>
        <div style={{ maxWidth: "28rem", textAlign: "center" }}>
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "center",
            gap: "8px", marginBottom: "32px", color: "#7a3a26",
          }}>
            <span>✦</span><span>✦</span><span>✦</span>
          </div>

          <p style={{
            fontFamily: "'Playfair Display', serif",
            fontStyle: "italic",
            color: "#2a1410",
            fontSize: "1.6rem",
            lineHeight: 1.5,
            marginBottom: "24px",
          }}>
            "He's never just one person.<br />
            He's many—and you<br />
            love them all."
          </p>

          <p style={{
            color: "#3a1f15",
            fontSize: "0.95rem",
            lineHeight: 1.8,
            marginBottom: "48px",
            opacity: 0.85,
          }}>
            从{Math.min.apply(null, characters.map(function(c) { return parseInt(c.year, 10); }))}到{Math.max.apply(null, characters.map(function(c) { return parseInt(c.year, 10); }))}<br />
            他演过那么多人<br />
            而每一个，都让你心动过
          </p>

          <button
            onClick={function() { window.scrollTo({ top: 0, behavior: "smooth" }); }}
            style={{
              background: "transparent",
              color: "#5c2618",
              fontFamily: "'Special Elite', monospace",
              letterSpacing: "0.3em",
              fontSize: "0.8rem",
              border: "1px solid #5c2618",
              padding: "12px 32px",
              cursor: "pointer",
            }}
          >
            ↑ 回到目录
          </button>

          <p style={{
            fontFamily: "'Special Elite', monospace",
            color: "#7a3a26",
            fontSize: "0.7rem",
            marginTop: "48px",
            letterSpacing: "0.4em",
            opacity: 0.7,
          }}>
            ✦ FIN ✦
          </p>
        </div>
      </section>
    </div>
  );
}
