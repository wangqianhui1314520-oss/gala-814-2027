/* 814 欢乐大冒险 · 编导本。id 稳定，用于盲盒存档、示范素材和加演。0 代表全场。 */
(() => {
'use strict';
const groups=['舞蹈模仿','趣味热梗','表情与手势','配音表演','想象剧场','全班互动','脑筋急转弯与惊喜'];
const tasks=[],book=Object.create(null);
let group=0;
function add(id,title,n,stars,seconds,rule,direction,kind='act',answer=''){
  const steps=direction.split('|').map(s=>{let i=s.indexOf(' ');return {pose:s.slice(0,i),text:s.slice(i+1)}});
  const t={id,title,n,stars,seconds,rule,steps,kind,answer,group,category:groups[group]};
  if(book[id])throw Error(id);
  tasks.push(book[id]=Object.freeze(t))
}

add('folk','民族舞基本功',1,2,36,'手臂画圆，手腕翻花，配上轻轻的踏步。请台下跟你学一遍。','lotus 双腕向外翻|arc 坐稳肩膀画圆|step 轻踏两步|bow 双手展开谢幕');
add('finger','魔性手势舞',0,2,32,'按顺序完成四个手势。第二遍把动作做得更小、更快。','point 双手向上点|cross 手臂交叉|heart 胸前比心|wave 举手摇一摇');
add('catwalk','搞笑猫步走秀',1,3,42,'原地走出高冷、困倦、惊喜三种猫步。最后一拍面向观众，定格拍照。','cat 迈出小猫步|cool 眼神要高冷|sleep 打一个哈欠|wow 惊喜看镜头');
add('seven','收放同步舞',0,4,56,'原地踏步，收臂再展开。跟着示范做两遍，最后一遍凭记忆完成。','step 一起踏步|cross 收拢双臂|wing 同时展开|turn 转身回来|freeze 全员定格');
add('fan','无扇也能舞',1,3,36,'想象手中有一把大折扇，从脸前展开，再从肩头绕到身后。','hide 用扇子遮脸|arc 右手画大圆|lotus 手腕翻花|bow 收扇谢幕');
add('robot','机械羊上发条',1,2,36,'想象自己是台发条机器人，四拍一停顿。电量归零时立刻关机。','robot 分段抬手|freeze 卡住一拍|robot 两臂交替|sleep 电量耗尽');
add('umbrella','雨伞摇摆舞',1,2,40,'撑起想象中的伞，左右躲雨。雨停后，抬头找彩虹。','umbrella 单手撑伞|sway 往右避雨|twist 往左避雨|arc 看天上彩虹');
add('train','小火车进站',0,3,40,'坐着摇动车轮，轻轻踏步。听到报站声，全场一起挥手说「814 到啦」。','roll 摇动车轮|step 咔嚓咔嚓|lean 轻轻过弯|wave 到站挥手');
add('penguin','企鹅冰上秀',1,2,36,'手贴身体两边，小碎步模拟滑行。听到刹车口令，保持平衡定住。','penguin 小翅膀拍两拍|slide 左滑右滑|lean 身体微微倾斜|freeze 同时刹车');
add('rainbow','彩虹变向舞',0,3,40,'双手在身前画出彩虹。再从另一头开始，这次速度稍快一点。','up 抬起手|arc 手臂画半圆|arc 从另一头画回来|bow 一起鞠躬');
add('pulse','心跳节拍舞',0,2,36,'合拍、点肩、摇摆。最后四拍对着舞台送出爱心。','clap 双手合拍|shoulder 轻点肩膀|sway 左右摆动|heart 送出爱心');
add('swim','陆地游泳赛',1,2,36,'原地表演三种泳姿，脚不离开自己的位置，最后冲线。','swim 蛙泳划开|roll 轮流划水|wing 蝶泳展臂|reach 伸手到边');
add('disco','复古灯球舞',1,2,36,'一手指天，一手叉腰，各换两次方向。用最夸张的姿势邀请全场一起摇。','disco 右手指向天空|shoulder 肩膀抖两下|sway 摇到另一边|cool 看向观众');
add('stars','摘星星舞',1,2,40,'摘下高、中、低处的星星，装进怀里再送给观众。','reach 伸手摘星|squat 俯身捡星|cross 抱住星星|spark 向外撒开');
add('shutter','快门四连拍',0,3,44,'全场原地踏步。主持人每喊一次「咔嚓」，换一个新造型。连拍四张，姿势不重样。','victory 剪刀手|heart 比个心|horn 小羊角|pose 压轴造型');
add('bounce','弹簧变变变',1,2,36,'想象自己是弹簧，轻轻压缩再伸展。不用跳，第二遍慢一倍。','push 轻轻下压|spring 缩成一团|reach 弹簧伸长|slow 慢动作再来');

group=1;
add('emoji','表情包还原',1,2,28,'看清四种表情，依次还原。最后请大家选一张最像的。','wow 震惊三秒|cry 委屈巴巴|laugh 笑到眯眼|cool 假装很酷');
add('anime','动漫人物经典动作',1,2,32,'选一位你喜欢的动漫人物，不说名字，连做三个标志动作让大家猜。','think 想好角色|hero 变身起手式|punch 发出绝招|cool 亮出招牌姿势');
add('goat','喜羊羊表情模仿',1,2,32,'一人演两角。先演想到妙计的喜羊羊，再演计划落空的对手，用转头切换表情。','think 认真想办法|idea 突然有主意|wow 没想到吧|cry 计划落空');
add('animal','动物模仿大会',1,2,36,'依次模仿三种动物，不出声，让观众从动作猜名字。','cat 小猫洗脸|penguin 企鹅走路|rabbit 兔子竖耳|pose 压轴亮相');
add('buffer','信号不太好',1,1,24,'你正在连线直播。一说到最关键的词就卡住，信号一好又突然加速。','talk 热情开播|freeze 画面卡住|robot 断断续续|wave 恢复信号');
add('wind','迎风上学路',1,2,32,'想象上学路上遇到微风、大风、风停三个瞬间。风停时别忘了整理发型。','step 迎着微风走|lean 风越来越大|freeze 风突然停了|cool 整理发型');
add('price','直播间抢最后一件',1,2,32,'刚在直播间抢到最后一支神奇的笔，仔细一看，订单上写的是笔帽！演出这个反差。','talk 展示神奇产品|reach 马上抢购|peek 仔细看订单|wow 怎么是笔帽');
add('lag','延迟两秒的世界',0,3,40,'全班看主持人，心里默数两秒再模仿。抢拍了就做个鬼脸，下一拍继续。','listen 看主持人|think 默数两秒|wave 轮到我了|freeze 定住');
add('mask','社恐进电梯',1,2,28,'电梯里碰到认识的人，想打招呼又不确定，最后发现是镜子里的自己。','peek 看一眼旁边|wave 试探着挥手|hide 假装没看见|laugh 原来是镜子');
add('work','起床与放假',1,1,28,'只说「我来啦」，先演被闹钟叫醒，再演假期出游。最后把两个表情倒过来。','sleep 睁不开眼|dash 精神满满|turn 调换顺序|talk 再说一遍');
add('freeze','暂停键坏了',0,3,36,'想象自己在食堂打饭。暂停时只能动眼睛，恢复后接着做原来的事。','bowl 端起餐盘|freeze 暂停动作|peek 眼睛偷偷动|eat 继续吃饭');
add('rewind','倒带挑战',1,3,36,'表演从发现礼物到拆开礼物的全过程，然后倒着演回起点。','wow 发现礼物|pull 拉开丝带|spark 打开盒子|cross 盖回盒盖|roll 缠回丝带');
add('battery','满电出发',1,2,36,'演一部只剩一格电的手机，每充一格，动作就大一点。充满后跳两下肩膀。','sleep 低电量|idea 悄悄亮屏|step 充到一半|spark 满电出发');

group=2;
add('noodle','无实物吃面',1,2,36,'自己端面、挑面，再配上吸面声和吹气声。面条越拉越长，别笑场。','bowl 端起大碗|noodle 挑起长面|blow 太烫吹一吹|eat 一口吃完');
add('dub','过山车配音',1,3,45,'一只小羊第一次坐过山车。从上坡到下坡，一人包办表情、台词和音效。','nervous 系好安全带|lean 慢慢上坡|wow 突然下坡|laugh 平安到站');
add('poker','全场憋笑挑战',0,2,30,'主持人做鬼脸，全班尽量保持严肃。笑了就跟着一起逗乐，看看最后还有谁没笑。','stare 保持淡定|funny 主持人逗笑|serious 努力忍住|laugh 想笑就笑');
add('mirror','镜子里的我',0,2,36,'把主持人当成镜子，反方向模仿。第一遍慢动作，第二遍加速。','wave 镜面挥手|arc 镜中画半圆|lean 一起歪头|rush 加快一点');
add('mind','默契二选一',0,2,40,'左手代表前者，右手代表后者。数到三同时举手，看看你和主持人有几次一致。','dual 火锅还是烧烤|dual 早起还是晚睡|dual 猫猫还是狗狗|dual 大海还是雪山','quiz');
add('volley','看不见的排球',1,2,36,'隔空接住想象中的气球、铁球和弹力球。用表情和手臂演出重量差别。','toss 轻轻抛气球|heavy 接住大铁球|spring 弹力球蹦走了|catch 伸手抓回来');
add('remote','遥控器听我的',1,3,36,'表演刷牙，主持人是遥控器。听到快进、慢放、静音、暂停，立刻切换。','rush 二倍快进|slow 超慢动作|mute 静音刷牙|freeze 暂停');
add('seller','广告与现实',1,2,40,'先演广告里的优雅开箱，再演怎么也打不开包装的现实版。最后展示礼物。','glam 优雅展示|pull 努力扯开|wow 里面还有一层|spark 终于打开了');
add('translator','外星语翻译官',1,2,44,'用自创的外星语说说第一次吃辣椒的感受。等全班猜完，再一本正经地翻译。','talk 自我介绍|eat 轻轻咬一口|hot 辣到冒烟|water 找水喝');
add('switch','左右手的约定',1,3,32,'让两只手像认识很久的朋友，先互相招手，再拼成一颗爱心，最后抱住自己。','wave 左右手招呼|heart 合成爱心|wing 同时展开|cross 抱住自己');
add('cook','迷你厨房',1,2,36,'切一颗豌豆，炒一锅菜，再搬起大西瓜。食材越变越大，动作也跟着放大。','chop 切小豌豆|roll 大锅翻炒|heavy 搬起大西瓜|bowl 上菜啦');
add('sail','小船靠岸',0,2,36,'大家坐在想象的小船上，轮流向左、向右划桨。遇到风浪轻轻侧倾，靠岸时收桨。','row 一起划桨|lean 浪打过来|row 加快一点|freeze 靠岸收桨');
add('photo','最难拍的照片',1,2,36,'摆好自拍姿势，每次按快门却打了喷嚏。第三张想个办法把照片拍好。','camera 瞄准镜头|sneeze 突然打喷嚏|think 想个好办法|pose 拍到啦');
add('rps','全身石头剪刀布',0,2,32,'石头抱肩，剪刀双手比 V，布张开双臂。全场和主持人同时出招，连玩三轮。','cross 石头抱肩|victory 剪刀比 V|wing 布张开|pose 同时出招');

group=3;
add('trio','蛋糕失踪案',1,3,48,'小羊偷偷吃蛋糕，店长回来查岗，旁白公布真相。一人分饰三角，每个角色说一句。','eat 小羊偷吃|peek 店长回来了|mic 旁白揭晓|wow 谁吃了蛋糕');
add('news','操场特别快讯',1,3,44,'一本正经地播报「午餐的丸子滚到了操场」。切换成现场记者，追着丸子做连线报道。','mic 主播开场|talk 连线现场|dash 追着丸子跑|bow 报道完毕');
add('laugh','不同年龄的笑声',1,2,32,'从刚会笑的小宝宝演到拆到礼物的小学生，再演看到老照片的大人。最后请全场笑一次。','baby 宝宝咯咯笑|laugh 拆礼物大笑|smile 看照片微笑|wave 请大家一起笑');
add('weather','814 天气预报',1,2,36,'预报三种不寻常的天气。每说一种，就现场演一下出门时会是什么样。','mic 天气播报|umbrella 糖果雨|lean 作业龙卷风|spark 快乐放晴');
add('mute','默片迟到记',1,2,40,'一声不出，演完睡过头、手忙脚乱地出门、赶到校门、发现今天是周日。','sleep 还在睡觉|wow 看错时间|dash 冲到校门|think 今天是周日');
add('foley','人声拟音棚',1,3,44,'演出雨中回家的故事。用嘴巴和双手，分别配雨声、脚步和开门声。','umbrella 雨越下越大|dash 快步跑回家|push 推开大门|sleep 倒在沙发上');
add('ad','一支笔的广告',1,2,30,'把一支普通的笔当作年度发明，为它编一个超级功能和一句让人记住的广告语。','glam 产品亮相|idea 展示新功能|read 现场测试|mic 广告语收尾');
add('slowmo','慢镜头绝杀',1,3,40,'慢镜头重现最后一球，一边运球、投篮，一边给自己解说。最后一秒再公布结果。','roll 慢慢运球|reach 防守举手|toss 投出最后一球|wow 听解说宣布');
add('station','错过末班车',1,2,40,'跑向车站时，报站广播突然切成美食节目。切换声音，一边追车一边介绍夜宵。','dash 追赶末班车|mic 广播报站|bowl 突然介绍夜宵|laugh 即兴结尾');
add('alien','外星人初到教室',1,3,45,'外星人把黑板擦当成了手机。听到有人说「擦黑板」，才恍然大悟，改用它擦字。','phone 接听电话|think 这是什么|wipe 擦掉粉笔字|idea 原来如此');
add('sleep','闹钟大作战',1,2,36,'先演熟睡，再模仿机械钟、手机和公鸡轮流响。听到第三种声音终于醒了。','sleep 熟睡中|robot 滴答滴答|phone 电话振动|rooster 公鸡报晓');
add('movie','预告片配音',1,3,40,'给「去小卖部买水」配一段史诗大片预告。自己做旁白，也给主角配动作。','mic 故事开始|hero 英雄登场|water 举起矿泉水|freeze 下集再见');

group=4;
add('relay','动作复读机',0,3,60,'主持人自编三个动作，只演一次。全场先按原顺序复现，再倒着做一遍。','listen 只看一遍|think 回忆动作|wave 按顺序来|turn 倒过来做');
add('machine','我是一台机器',0,4,52,'先转动小齿轮，再加上手臂动作和机械音。速度越来越快，听见关机一起停。','roll 齿轮转动|point 零件接入|robot 全速运行|freeze 一起断电');
add('sculpt','定格雕塑馆',1,3,44,'主题是「风吹跑了我的帽子」。主持人说「停」时变成雕塑，说「动」再继续。','talk 描述画面|lean 风刮起来了|catch 伸手抓帽子|pose 合影留念');
add('band','一个人的乐队',1,3,48,'一人当主唱、吉他手、鼓手和小提琴手。没有乐器，用动作与拟声完成表演。','mic 主唱开场|guitar 扫弦加入|drummer 鼓手跟上|violin 拉弓收尾');
add('airport','飞往 814',0,2,36,'坐在原位，手臂模拟机翼。缓缓过弯，收起机翼，安全落地后一起鼓掌。','wing 飞机展开双翼|lean 缓缓转弯|cross 交叉手势停住|clap 安全到达');
add('number','空中写出 814',1,3,40,'用手臂和身体在空中依次画出 8、1、4，邀请观众跟着读出来。','eight 画一个八|one 竖起一|four 比出四|bow 谢谢大家');
add('wave','指尖海浪',0,3,42,'指尖当浪花，从左手逐个滚到右手，再从右边滚回来。最后同时举起双手。','wave 浪花向右|wave 浪花向左|down 一起压低|spark 浪花升起');
add('puppet','提线小木偶',1,3,40,'想象有一根线拎着手腕，模仿木偶走路。打个喷嚏，线断了，你会怎么办？','pull 提起胳膊|robot 木偶走路|sneeze 打喷嚏|squat 木偶坐下');
add('traffic','十字路口',0,3,48,'跟屏幕轮流扮演自行车、行人和汽车。原地模拟，红灯一亮立刻停。','roll 骑车出发|step 行人过街|wheel 汽车慢行|freeze 红灯停');
add('story','一分钟小剧场',1,4,60,'故事里必须出现一张车票、一只羊和一个忘记的密码。用一分钟即兴编一个结局。','read 找到一张票|horn 出现一只羊|think 忘记了密码|spark 编个大结局');
add('copy','复制粘贴',0,3,44,'拍手、点头、招手、转肩、比心。第一遍只做第一个动作，每轮再加一个，直到一口气做完五个。','clap 先拍手|nod 加个点头|wave 再招手|turn 转回来|heart 最后比心');
add('zoom','越来越夸张',1,2,36,'先抬一下眉毛，再一点点放大这份惊讶。最后让最后一排都看清。','peek 抬一抬眉|wow 张大嘴巴|panic 双手举高|spark 全身都惊讶');
add('sports','迷你运动会',1,3,42,'边解说边表演乒乓球、游泳、举重。听到「换台」，立刻换项目。','punch 挥拍回球|swim 游泳冲刺|heavy 举起杠铃|mic 解说赛况');
add('flower','花开一瞬间',0,3,40,'双手从胸前向外展开，再一层层收回来。跟着示范，让全班开出一片花海。','cross 花苞闭合|lotus 花心绽放|wing 花瓣展开|cross 花瓣收起');

group=5;
add('inverse','反方向指令',0,3,40,'看到口令要做相反动作：左变右、举手变放手、抬头变低头。看看谁能坚持到最后。','right 向左|left 向右|down 举手|up 放手|lookDown 抬头|lookUp 低头','opposite');
add('statue','全场木头人',0,2,40,'跟着画面动起来，看到“停”就保持原样。每次恢复时换一个动作。','step 原地踏步|freeze 停|twist 转动肩膀|freeze 停|wave 双手挥动|freeze 停','quiz');
add('sector','掌心翻浪',0,2,48,'全场跟着画面举手。海浪低时手掌向下，海浪高时手掌向上，最后一起拍手。','down 海浪低|up 海浪高|down 又低了|clap 浪花落下','quiz');
add('pulse814','814 拍手密码',0,2,40,'八下轻拍腿，一下拍手，四下轻拍肩。三个数字连起来，闭上眼睛再试。','lap 拍腿八下|clap 拍手一下|shoulder 点肩四下|think 默数再来');
add('weatherall','教室里的暴雨',0,1,40,'用双手制造一场雨。搓手是风，两指轻点是小雨，鼓掌是大雨，最后慢慢放晴。','rub 风吹起来|point 小雨滴答|clap 大雨哗啦|spark 雨过天晴');
add('vote','全班默契投票',0,1,40,'每题只有两秒思考。左手投前者，右手投后者，一起看看哪一边人更多。','dual 晴天还是雪天|dual 飞行还是隐身|dual 旅行还是宅家|dual 早饭还是夜宵','quiz');
add('echo','掌声回音壁',0,2,48,'主持人拍出一个节拍，台下原样回应。第二轮只用指尖打拍子，看谁听得清。','clap 主持人先拍|listen 大家仔细听|clap 轮到全场|point 指尖接拍');

group=6;
function puzzle(id,title,question,answer,stars=2){
  add(id,title,1,stars,30,question+' 想好后大声说出答案。','think 想一想|idea 有答案了吗|mic 请说出你的答案','puzzle',answer)
}
puzzle('snack','零食争夺战','盒里有五块饼干。你拿走两块，现在你的手里有几块？','两块。问的是你拿走的，不是盒里剩的。答对请领取一份小零食！',1);
puzzle('race','终点线前','跑步比赛时，你超过了第二名。现在你排第几？','第二名。你接替了原本第二名的位置。');
puzzle('month','最短的月份','一年中，有几个月至少有 28 天？','十二个月。每个月都有第 28 天。');
puzzle('water','越洗越脏','什么东西一直在帮别人洗澡，自己却越来越脏？','洗澡水。它把污渍都带走了。');
puzzle('mirrorQ','倒着的世界','每天站在你面前，你抬哪只手，它看上去就抬另一只手。它是谁？','镜子里的你。试着向它挥挥手。',1);
puzzle('future','永远差一天','它永远在今天之后。等它真来了，名字却变了。它是哪一天？','明天。等明天到来，就叫今天了。');
puzzle('seat','三代同堂','两位爸爸和两位儿子一起看晚会，为什么只买三张票就各有座位？','爷爷、爸爸、儿子。中间那位既是爸爸，也是儿子。',3);
puzzle('light','不用力的本领','什么东西能把整个教室装满，却几乎不占地方，还能被开关请走？','光。灯一亮，整个教室就亮了。');
add('lucky','幸运免挑战',1,1,12,'这次不用表演！向观众挥挥手，收下掌声，再邀请下一位来选号码。','spark 抽中幸运星|wave 向大家挥手|clap 掌声送给你','lucky');
add('gift','神秘颁奖嘉宾',1,1,20,'请把“最有感染力的笑容”送给现场一位朋友。邀请大家为获奖者鼓掌。','peek 找到一张笑脸|point 宣布获奖者|clap 一起鼓掌','lucky');

// 七种纸样是签面，不对应奖项。每张签的参与人数、提示、原片只在这里定义一次。
const extras=tasks.slice(), classic=[],filmIds=[];
const role={
 friends:['好友齐舞',5,'邀请 3–4 位好朋友','含你共 4–5 人'],
 choir:['小组合唱',0,'邀请自己的小组一起唱','原小组全员'],
 pair:['双人挑战',2,'邀请 1 位好朋友','含你共 2 人'],
 dance:['个人跳舞',1,'独自跟跳或模仿','1 人'],
 song:['个人唱歌',1,'自己跟着原片唱','1 人'],
 skit:['个人模仿',1,'模仿视频里的主角','1 人'],
 act:['现场模仿',1,'请你来表演','1 人'],
 guess:['猜猜老师',1,'你来演，大家猜','1 人表演'],
 toast:['双人互动',2,'邀请 1 位好朋友','含你共 2 人'],
 course:['学科两连',1,'一个人，连过两关','1 人'],
 wish:['新年祝福',1,'面向在座的每一位','1 人']
};
function ticket(id,n,type,title,rule,direction,extra={}){
 const [category,people,invite,party]=role[type];
 const steps=direction.split('|').map(s=>({pose:s.split(' ')[0],text:s.slice(s.indexOf(' ')+1)}));
 if(book[id]||n&&filmIds.some(k=>book[k].film===n))throw Error('重复的惩罚签 '+id);
 const t=Object.freeze({id,film:n,type,title,category,invite,party,n:people,rule,steps,
  kind:'act',stars:2,seconds:40,group:-1,answer:'',ticket:true,...extra});
 classic.push(id);if(n)filmIds.push(id);tasks.push(book[id]=t)
}
ticket('salute',17,'friends','红白校服敬礼舞','请朋友们站成一排，跟着画面左右踏步、敬礼，再一起展开双臂。','step 踏步|cool 敬礼|wing 展开双臂');
ticket('girls',14,'friends','蓝白校服摆臂舞','肩并肩站好，手臂摆向同一侧。抬起手肘，换个方向，再收回胸前。','sway 摆臂|shoulder 抬肘|cross 收回胸前');
ticket('final',12,'friends','路灯下的五人舞','跟着口令侧身、挥手，最后一起举起双手，摆个最整齐的造型！','listen 听口令|lean 侧身|wave 挥手|freeze 定格');
ticket('mood',8,'friends','西装键盘三人组','一人假装弹键盘，其余人跟着画面摆肩、挥手。一起跳，不用唱！','point 弹琴|shoulder 摆肩|wave 挥手');
ticket('twist',6,'friends','白衣领舞','你站中间领舞，大家跟着你举手、换边、俯身，再一齐展开双臂。','up 举手|sway 换边|cross 收臂|wing 展开');
ticket('face',3,'friends','走廊脸盆舞','排成一列，前面的人假装端盆，后面的朋友配合节奏，轮流向两边伸手。','hide 排队|peek 探头|wing 伸手|wave 挥手');
ticket('week',20,'choir','蛋仔七天换装','请原来小组的伙伴到你身边，跟着蛋仔一起唱完这一段。','mic 拿好话筒|sway 跟着节奏|clap 一起唱');
ticket('tractor',13,'pair','重庆落地签','两人一起模仿宿舍骑行。前面的人握住想象中的车把，后面的人一起左右摇摆，最后同时刹车！','wheel 握车把|drive 压弯|wave 挥手|freeze 刹车');
ticket('shadow',9,'pair','双人猫爪舞','两个人一前一后，交替抬起左右手，跟着节奏摆猫爪，最后一起看镜头。','cat 抬爪|point 换手|cat 接拍|wow 看镜头');
ticket('boss',10,'pair','校服路过舞','一个人假装从旁边路过，另一个人转身回应。两个人一起跟着节拍开跳！','peek 路过|lookUp 回头|disco 开跳');
ticket('capy',11,'pair','黄鸭树下舞','两个人并排站好，跟着树下的两只小黄鸭摆手、侧身，在最后一拍一起定格。','wave 摆手|lean 侧身|freeze 定格');
ticket('chin',19,'dance','白衣托腮舞','单手托腮，斜指上方，转肩再展开双臂，面向大家定格。','think 托腮|point 斜指|turn 转肩|wing 展开');
ticket('antlers',18,'dance','鹿角手势舞','双手放在额头两边，比出小鹿角。合掌换边，再画一个大圆。','up 鹿角|clap 合掌|arc 画圆');
ticket('cry',16,'dance','从小到大的哭声','跟着原片，依次模仿婴儿、小学、初中、高中和大学时的哭声、表情和动作。','baby 婴儿|cry 小学|panic 初中|wipe 高中|cry 大学');
ticket('boys',15,'dance','夜景功夫舞','跟着黑衣舞者抱拳、侧身、收肘，最后亮出自己的功夫招式。','cross 抱拳|lean 侧身|shoulder 收肘|cool 亮招');
ticket('dialect',7,'dance','墨镜麦克风','假装手握麦克风，跟着原片的节奏摆肩、比手势，停顿的那一刻别动！','mic 拿话筒|shoulder 摆肩|wing 摊手|freeze 停顿');
ticket('filter',5,'dance','正确叹气教程','模仿画面里的动作和表情，从垂头叹气到精神满满，来一次反差变身。','sleep 垂肩|lean 叹气|wow 抬头|up 举手');
ticket('flash',1,'dance','闪身步','你来跟着老师跳一段：向左闪、回正、向右闪。脚下放轻，肩膀跟上节拍。','lean 左闪|step 回正|twist 右闪');
ticket('railTune',2,'song','落日铁轨','听见原片的人声后，跟着旋律唱完这一小段。','listen 听前奏|mic 跟唱|bow 谢幕');
ticket('nightTune',4,'song','夜景女孩','这段夜色属于你的独唱时间。跟着完整原片的声音，唱出画面里的歌。','listen 听前奏|mic 跟唱|bow 谢幕');
ticket('homework',21,'skit','作业主理人','模仿中间赶作业的同学：各科都在催，双手忙个不停，最后还得摆出一切尽在掌握的样子！','panic 各科催促|point 飞快忙碌|cool 从容收尾');
ticket('coconut',0,'act','椰汁广告模仿秀','照着海报摆好姿势，面向大家大声喊：','up 单手举过头顶|point 另一手展示饮料|talk 喊出口号',
 {photo:'素材/椰汁.jpg',quote:'正宗椰树牌，我从小喝到大！'});
ticket('teacherA',0,'guess','猜猜哪位老师','模仿一位老师走进教室、站上讲台的招牌动作。别说名字，演到同学猜出来！','step 走进教室|lookUp 环顾一周|point 在黑板上写字|listen 等同学猜');
ticket('teacherB',0,'guess','这堂课是谁的？','选一位老师，模仿讲题时常做的动作和口头禅。不要说出姓名，直到大家猜中。','think 想想是哪堂课|talk 模仿口头禅|point 讲一道题|listen 等同学猜');
ticket('cupCheers',0,'toast','好友交杯','和朋友各拿一杯水或饮料，交臂举杯，各喝自己杯里的饮料。只用无酒精饮品，未成年人禁止饮酒。','wave 邀请好友|up 各自举杯|heart 交臂共饮|clap 碰杯庆祝');
ticket('classCombo',0,'course','学科两连挑战','第一关：从 A 到 Z，按顺序背出 26 个英文字母。','think 准备|talk 背诵字母|clap 第一关完成',
 {second:'第二关：拿起数学书，亲一下书面，然后大声喊：',quote:'我爱数学！'});
ticket('wishClass',0,'wish','送给全场的祝福','面向在座的每一位同学和老师，用“祝大家新的一年……”开头，送出你的新年祝福。','wave 向大家挥手|mic 送出祝福|bow 鞠躬');
ticket('wish814',0,'wish','814 的新年愿望','想一件希望我们明年一起做到的事，把它说成一句新年祝福，送给在座的所有人！','think 想一个愿望|heart 送给大家|clap 掌声');
const byGroup=groups.map((_,i)=>extras.filter(t=>t.group===i).map(t=>t.id));
if(classic.length!==28||filmIds.length!==21||new Set(classic).size!==28)throw Error('签面与题目不符');
window.Adventures=Object.freeze({groups,tasks,book,classic,byGroup,filmIds,extras});
})();
