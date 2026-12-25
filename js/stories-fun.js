'use strict';
/* Truyện cười (tự viết, rất ngắn, cho bé 5–7 tuổi tập đọc theo giọng) và Đồng dao (bài dân gian truyền miệng).
   Trang đồng dao có verse:true: mỗi dòng thơ là một câu, sáng lên khi đọc tới. Nạp sau stories-quiz.js để thêm câu hỏi. */
(()=>{
STORY_GROUPS.push({id:'fun', ic:'😄', vi:'Truyện cười', en:'Funny tales'}, {id:'rhyme', ic:'🎵', vi:'Đồng dao', en:'Folk rhymes'});
const P=(bg,pic,vi,en)=>({bg,pic,vi,en}), V=(bg,pic,vi,en)=>({bg,pic,vi,en,verse:true});
STORIES.push(
{grp:'fun', id:'ga-trong-ngu-quen', ic:'🐓', vi:'Gà trống ngủ quên', en:'The Rooster Who Overslept', color:'#ffb74d', pages:[
  P('night',[['🐓',50,62,1.5],['💤',62,40,0.9]],'Tối qua, gà trống thức khuya xem sao trời. Sáng ra, gà ngủ quên mất.','Last night, the rooster stayed up late to watch the stars. In the morning, he overslept.'),
  P('field',[['🐄',25,62,1.4],['🐖',55,66,1.2],['🐑',80,64,1.2],['💤',50,35,1]],'Không ai gáy, cả trang trại ngủ đến tận trưa. Bò ngủ, lợn ngủ, cừu cũng ngủ.','Nobody crowed, so the whole farm slept until noon. The cow slept, the pig slept, and the sheep slept too.'),
  P('field',[['🐄',40,60,1.6],['💬',60,35,1],['☀️',85,18,1.1]],'Bụng bò sôi ùng ục. Bò kêu thật to: Ùm bò! Tớ đói quá rồi!','The cow\'s tummy rumbled. The cow shouted: Moo! I am so hungry!'),
  P('field',[['🐓',35,62,1.5],['⏰',65,60,1.2],['😳',35,40,0.7]],'Gà trống giật mình, đỏ cả mặt. Từ đó, gà đặt một cái đồng hồ báo thức. Đồng hồ kêu: Ò ó o!','The rooster woke with a start and blushed. From then on, he set an alarm clock. The clock went: Cock-a-doodle-doo!')]},
{grp:'fun', id:'voi-so-chuot', ic:'🐘', vi:'Voi to sợ chuột bé', en:'The Big Elephant and the Tiny Mouse', color:'#90a4ae', pages:[
  P('forest',[['🐘',45,58,2]],'Voi là bạn to nhất rừng. Voi nói: Tớ chẳng sợ ai cả!','The elephant was the biggest in the forest. He said: I am not afraid of anyone!'),
  P('forest',[['🐘',35,58,1.8],['🐭',78,74,0.7]],'Bỗng có tiếng chít chít. Một chú chuột bé xíu chạy ra.','Suddenly there was a squeak. A tiny mouse ran out.'),
  P('forest',[['🐘',45,35,1.8],['🌳',45,68,1.6],['🐭',80,76,0.7]],'Voi hét lên rồi nhảy tót lên cây. Cái cây kêu răng rắc.','The elephant screamed and jumped up a tree. The tree went crack, crack.'),
  P('forest',[['🐘',35,60,1.8],['🐭',70,70,0.8],['🥜',55,76,0.7]],'Chuột cười: Tớ chỉ muốn mời bạn hạt lạc thôi mà! Voi ngượng quá, cả hai cùng cười.','The mouse laughed: I only wanted to give you a peanut! The elephant felt silly, and they both laughed.')]},
{grp:'fun', id:'chiec-mu-biet-bay', ic:'🎩', vi:'Chiếc mũ biết bay', en:'The Flying Hat', color:'#81d4fa', pages:[
  P('sky',[['👦',30,64,1.3],['🎩',32,40,0.9]],'Bé Bin có một chiếc mũ mới. Bin đội mũ ra đồng chơi.','Bin had a new hat. He wore it out to the fields.'),
  P('sky',[['👦',25,66,1.3],['🎩',70,25,1],['💨',50,30,1]],'Gió thổi vù một cái. Chiếc mũ bay lên cao.','The wind went whoosh. The hat flew up high.'),
  P('field',[['👦',20,66,1.2],['🐄',65,60,1.6],['🎩',65,36,0.9]],'Bin chạy theo mãi. Chiếc mũ đậu ngay lên đầu một chú bò.','Bin ran and ran after it. The hat landed right on a cow\'s head.'),
  P('field',[['🐄',55,60,1.7],['🎩',55,34,1],['👑',80,30,0.7],['👦',22,66,1.2]],'Chú bò ngẩng cao đầu, đi thật chậm. Chú tưởng mình là vua của cánh đồng!','The cow held her head high and walked very slowly. She thought she was the king of the field!')]},
{grp:'fun', id:'ech-con-hoc-hat', ic:'🐸', vi:'Ếch con học hát', en:'Little Frog Learns to Sing', color:'#aed581', pages:[
  P('river',[['🐸',45,60,1.5],['🎵',62,38,0.9]],'Ếch con muốn hát hay như chim. Ếch tập hát cả ngày.','Little Frog wanted to sing like a bird. He practised all day.'),
  P('river',[['🐦',30,35,1.1],['🐸',60,62,1.4],['💬',72,42,0.9]],'Chim hót: Líu lo! Ếch hát theo: Ộp ộp!','The bird sang: Tweet tweet! The frog sang: Ribbit ribbit!'),
  P('river',[['🐟',25,78,1],['🦆',55,62,1.2],['🐸',80,60,1.3],['🙉',40,40,0.9]],'Cá lặn xuống nước. Vịt lấy cánh che tai. Ếch buồn thiu.','The fish dived under the water. The duck covered her ears. The frog felt sad.'),
  P('night',[['🐸',40,62,1.5],['🌧️',60,25,1.3],['🎶',70,45,0.9]],'Tối đến, trời đổ mưa. Ếch hát ộp ộp, cả đầm cùng hát theo. Hoá ra ếch hát hay nhất khi trời mưa!','That night it rained. The frog sang ribbit ribbit and the whole pond joined in. Frogs sing best in the rain!')]},
{grp:'fun', id:'gau-di-mua-mat', ic:'🐻', vi:'Bác gấu đi mua mật', en:'Mr Bear Goes to Buy Honey', color:'#ffcc80', pages:[
  P('home',[['🐻',40,60,1.6],['🍯',70,66,0.9]],'Nhà hết mật ong. Bác gấu xách giỏ đi chợ.','There was no honey left at home. Mr Bear took his basket to the market.'),
  P('garden',[['🐻',30,62,1.5],['🦋',65,35,0.9],['🌸',80,70,1]],'Trên đường, bác mải ngắm bướm. Bác quên mất mình cần mua gì.','On the way, he stopped to watch the butterflies. He forgot what he needed to buy.'),
  P('home',[['🐻',25,60,1.5],['🥕',50,70,0.9],['🧦',65,70,0.9],['🎈',80,45,1]],'Bác mua cà rốt, mua tất, mua cả bóng bay. Về đến nhà, bác vẫn chưa có mật.','He bought carrots, socks and even a balloon. Back home, he still had no honey.'),
  P('garden',[['🐻',35,62,1.5],['🐝',62,40,0.9],['🍯',70,66,1]],'Một bạn ong bay đến: Cháu tặng bác hũ mật, bác cho cháu quả bóng bay nhé! Cả hai đều vui.','A bee flew over: I will give you a jar of honey if you give me the balloon! They were both happy.')]},
{grp:'fun', id:'meo-con-soi-guong', ic:'🐱', vi:'Mèo con soi gương', en:'Kitten and the Mirror', color:'#f8bbd0', pages:[
  P('home',[['🐱',35,64,1.4],['🖼️',70,50,1.5]],'Mèo con thấy một cái gương. Trong gương có một bạn mèo lạ.','Kitten found a mirror. In the mirror there was a strange cat.'),
  P('home',[['🐱',35,64,1.4],['🐱',70,52,1],['👋',50,45,0.8]],'Mèo con vẫy tay. Bạn kia cũng vẫy tay. Mèo con chào: Meo! Bạn kia chẳng nói gì.','Kitten waved. The other cat waved too. Kitten said: Meow! The other cat said nothing.'),
  P('home',[['😾',35,62,1.4],['😾',70,52,1]],'Mèo con giận, xù lông lên. Bạn kia cũng xù lông lên.','Kitten got cross and puffed up her fur. The other cat puffed up its fur too.'),
  P('home',[['🐈',25,60,1.6],['🐱',55,66,1.2],['😹',75,45,0.9]],'Mèo mẹ cười: Đó là con đấy! Mèo con cười, bạn trong gương cũng cười theo.','Mother Cat laughed: That is you! Kitten laughed, and the cat in the mirror laughed too.')]},
{grp:'fun', id:'lon-con-tam-bun', ic:'🐷', vi:'Lợn con đi tắm', en:'Piglet Takes a Bath', color:'#f48fb1', pages:[
  P('field',[['🐷',45,64,1.5],['💦',62,70,0.9]],'Lợn con thích nhất là lăn trong vũng bùn.','Piglet loved rolling in the mud more than anything.'),
  P('home',[['🐖',25,58,1.6],['🛁',62,64,1.5],['🐷',62,50,0.9]],'Lợn mẹ gọi: Con ơi, đi tắm nào! Mẹ kì cọ cho lợn con thật sạch.','Mother Pig called: Bath time! She scrubbed Piglet until he was clean.'),
  P('home',[['🐷',45,62,1.5],['✨',30,40,0.8],['✨',62,38,0.8],['🎀',45,40,0.6]],'Lợn con trắng hồng, thơm phức. Mẹ khen: Con sạch quá!','Piglet was pink and smelled lovely. Mum said: You are so clean!'),
  P('field',[['🐷',45,66,1.5],['💦',65,60,0.8],['🐖',82,55,1.2]],'Mẹ vừa quay đi, lợn con nhảy ùm vào vũng bùn. Lợn con nói: Con tắm thêm lần nữa cho chắc ạ!','As soon as Mum turned away, Piglet jumped into the mud. He said: I am having one more bath, just to be sure!')]},
{grp:'fun', id:'rua-con-di-hoc', ic:'🐢', vi:'Rùa con đi học', en:'Little Turtle Goes to School', color:'#80cbc4', pages:[
  P('garden',[['🐢',40,66,1.4],['🏫',75,50,1.5]],'Hôm nay rùa con đi học. Rùa đi từ sáng sớm.','Today Little Turtle went to school. He set off early in the morning.'),
  P('garden',[['🐰',30,62,1.2],['🐿️',50,60,1.1],['🐢',75,68,1.2],['🎒',30,45,0.6]],'Thỏ đeo cặp, sóc đeo cặp. Rùa chẳng đeo cặp nào.','Rabbit had a school bag and so did Squirrel. Turtle had no bag at all.'),
  P('home',[['🦉',30,50,1.4],['🐢',65,68,1.3],['💬',45,32,0.9]],'Cô giáo cú hỏi: Cặp của con đâu? Rùa đáp: Dạ, cặp của con ở trên lưng ạ!','Miss Owl asked: Where is your bag? Turtle said: It is on my back!'),
  P('home',[['🐢',45,66,1.5],['📚',35,48,0.7],['✏️',55,48,0.7],['😄',75,40,0.9]],'Rùa thò tay vào mai, lấy ra sách, bút và cả một cái bánh. Cả lớp cười vui.','Turtle reached into his shell and took out a book, a pencil and even a cake. The whole class laughed.')]},
{grp:'fun', id:'vet-hoc-noi', ic:'🦜', vi:'Chú vẹt học nói', en:'The Parrot Learns to Talk', color:'#a5d6a7', pages:[
  P('home',[['🦜',45,50,1.5],['👧',75,62,1.3]],'Nhà bé Na có một chú vẹt. Vẹt thích nhắc lại mọi thứ.','Na had a parrot at home. The parrot loved to repeat everything.'),
  P('home',[['👧',30,62,1.3],['🦜',65,50,1.4],['💬',50,30,0.9]],'Na nói: Xin chào! Vẹt nói: Xin chào! Na nói: Cảm ơn! Vẹt nói: Cảm ơn!','Na said: Hello! The parrot said: Hello! Na said: Thank you! The parrot said: Thank you!'),
  P('home',[['👴',30,60,1.4],['🤧',30,40,0.7],['🦜',68,50,1.4]],'Ông bị cảm, ông hắt xì: Hắt xì! Vẹt cũng kêu: Hắt xì!','Grandpa had a cold and sneezed: Achoo! The parrot went: Achoo!'),
  P('home',[['🦜',40,50,1.5],['🚪',75,55,1.6],['😂',55,30,0.9]],'Có khách gõ cửa. Vẹt nói thật to: Xin chào! Hắt xì! Cảm ơn! Cả nhà cười lăn.','A visitor knocked on the door. The parrot shouted: Hello! Achoo! Thank you! Everyone laughed and laughed.')]},
{grp:'fun', id:'cai-bong-cua-be', ic:'👤', vi:'Cái bóng của bé', en:'My Shadow', color:'#ce93d8', pages:[
  P('field',[['👧',35,62,1.3],['☀️',80,18,1.2],['👤',55,72,1]],'Trời nắng, bé Mi thấy một cái bóng đi theo mình.','On a sunny day, Mi saw a shadow following her.'),
  P('field',[['👧',30,62,1.3],['💨',50,60,0.9],['👤',65,72,1]],'Mi chạy, bóng cũng chạy. Mi nhảy, bóng cũng nhảy.','Mi ran and the shadow ran. Mi jumped and the shadow jumped.'),
  P('garden',[['🌳',60,50,2],['👧',55,66,1.2]],'Mi trốn sau gốc cây to. Ơ kìa, cái bóng biến mất rồi!','Mi hid behind a big tree. Oh! The shadow was gone!'),
  P('field',[['👧',35,62,1.3],['👤',55,72,1],['👋',40,42,0.7],['☀️',80,18,1.2]],'Mi bước ra nắng, bóng lại hiện ra. Mi vẫy tay: Chào bạn bóng, bạn chơi trốn tìm giỏi thật!','Mi stepped back into the sun and the shadow came back. Mi waved: Hello, shadow, you are good at hide-and-seek!')]},
/* ---------- Đồng dao ---------- */
{grp:'rhyme', id:'dd-chi-chi-chanh-chanh', ic:'☝️', vi:'Chi chi chành chành', en:'Chi chi chanh chanh', color:'#ffcc80', pages:[
  V('home',[['👧',30,62,1.3],['👦',60,62,1.3],['✋',45,45,0.9]],'Chi chi chành chành\nCái đanh thổi lửa','Chi chi chanh chanh,\nthe little nail blows the fire.'),
  V('field',[['🐴',45,60,1.6]],'Con ngựa đứt cương\nBa vương ngũ đế','The horse breaks its reins;\nthree kings and five emperors.'),
  V('home',[['👧',30,62,1.3],['👦',60,62,1.3],['✊',45,45,0.9]],'Chấp chế đi tìm\nÙ à ù ập!','Off they go to look.\nSnap! The hand closes!')]},
{grp:'rhyme', id:'dd-nu-na-nu-nong', ic:'🥁', vi:'Nu na nu nống', en:'Nu na nu nong', color:'#f8bbd0', pages:[
  V('home',[['👧',25,64,1.2],['👦',50,64,1.2],['👧',75,64,1.2]],'Nu na nu nống\nĐánh trống phất cờ','Nu na nu nong,\nbeat the drum and wave the flag.'),
  V('home',[['🦶',40,66,1.2],['✨',60,45,0.8]],'Mở cuộc thi đua\nChân ai sạch sẽ\nGót đỏ hồng hào','Let us have a contest:\nwhose feet are clean,\nwith rosy heels?'),
  V('home',[['🥁',45,60,1.6],['🚩',72,40,1]],'Không bẩn tí nào\nĐược vào đánh trống!','Not dirty at all?\nYou may beat the drum!')]},
{grp:'rhyme', id:'dd-dung-dang-dung-de', ic:'🤝', vi:'Dung dăng dung dẻ', en:'Dung dang dung de', color:'#a5d6a7', pages:[
  V('garden',[['👧',30,64,1.2],['👦',50,64,1.2],['👧',70,64,1.2]],'Dung dăng dung dẻ\nDắt trẻ đi chơi','Swinging hands, swinging hands,\ntaking the children out to play.'),
  V('sky',[['☁️',30,30,1.3],['🚪',65,45,1.5]],'Đến cửa nhà trời\nLạy cậu lạy mợ\nCho cháu về quê','We reach the gate of the sky.\nDear uncle, dear aunt,\nlet us go back home.'),
  V('field',[['🐐',25,62,1.2],['🐸',50,70,1],['🐔',78,64,1.1]],'Cho dê đi học\nCho cóc ở nhà\nCho gà bới bếp','Let the goat go to school,\nlet the toad stay home,\nlet the hen scratch in the kitchen.'),
  V('garden',[['👧',30,70,1.1],['👦',50,70,1.1],['👧',70,70,1.1]],'Xì xà xì xụp\nNgồi thụp xuống đây!','Xi xa xi xup,\neverybody squat down here!')]},
{grp:'rhyme', id:'dd-rong-ran-len-may', ic:'🐉', vi:'Rồng rắn lên mây', en:'Dragon-snake up to the clouds', color:'#90caf9', pages:[
  V('sky',[['🐉',45,45,1.8],['☁️',75,25,1.2]],'Rồng rắn lên mây\nCó cây lúc lắc','The dragon-snake climbs to the clouds;\nthere is a tree that sways.'),
  V('home',[['👦',25,64,1.2],['👧',42,64,1.2],['👦',59,64,1.2],['👴',82,58,1.3]],'Hỏi thăm thầy thuốc\nCó nhà hay không?','We ask for the doctor:\nis he at home or not?')]},
{grp:'rhyme', id:'dd-con-meo-treo-cay-cau', ic:'🐈', vi:'Con mèo mà trèo cây cau', en:'The cat that climbed the areca tree', color:'#ffe082', pages:[
  V('garden',[['🌴',55,45,2],['🐈',55,30,1]],'Con mèo mà trèo cây cau\nHỏi thăm chú chuột đi đâu vắng nhà','The cat climbed the areca tree\nand asked where Mr Mouse had gone.'),
  V('field',[['🐭',35,68,1],['🧺',55,70,0.9],['🛒',78,62,1.1]],'Chú chuột đi chợ đường xa\nMua mắm mua muối giỗ cha chú mèo','Mr Mouse has gone to a market far away\nto buy fish sauce and salt for the cat\'s family feast.')]},
{grp:'rhyme', id:'dd-keo-cua-lua-xe', ic:'🌲', vi:'Kéo cưa lừa xẻ', en:'Push and pull the saw', color:'#bcaaa4', pages:[
  V('forest',[['👦',30,64,1.3],['🌲',50,55,1.4],['👦',70,64,1.3]],'Kéo cưa lừa xẻ\nÔng thợ nào khoẻ\nVề ăn cơm vua','Push and pull the saw.\nThe strong worker\ngoes to eat at the king\'s table.'),
  V('home',[['👶',40,62,1.3],['🍼',62,60,0.9]],'Ông thợ nào thua\nVề bú tí mẹ','The worker who loses\ngoes home for mummy\'s milk.')]},
{grp:'rhyme', id:'dd-tap-tam-vong', ic:'✊', vi:'Tập tầm vông', en:'Tap tam vong', color:'#b39ddb', pages:[
  V('home',[['✊',35,58,1.4],['🖐️',65,58,1.4]],'Tập tầm vông\nTay không tay có','Tap tam vong,\none hand empty, one hand full.'),
  V('home',[['🖐️',35,58,1.4],['✊',65,58,1.4]],'Tập tầm vó\nTay có tay không','Tap tam vo,\none hand full, one hand empty.'),
  V('home',[['✊',35,58,1.4],['✊',65,58,1.4],['❓',50,32,1]],'Tay nào có?\nTay nào không?','Which hand is full?\nWhich hand is empty?')]},
{grp:'rhyme', id:'dd-lay-troi-mua-xuong', ic:'🌧️', vi:'Lạy trời mưa xuống', en:'Please, sky, send the rain', color:'#80deea', pages:[
  V('field',[['🌧️',50,25,1.6],['🌾',30,72,1.1],['🌾',70,72,1.1]],'Lạy trời mưa xuống\nLấy nước tôi uống\nLấy ruộng tôi cày','Please, sky, send the rain:\nwater for me to drink,\nfields for me to plough.'),
  V('home',[['🍚',35,64,1.3],['🔥',68,66,1.1]],'Lấy đầy bát cơm\nLấy rơm đun bếp','A full bowl of rice,\nand straw to light the kitchen fire.')]},
{grp:'rhyme', id:'dd-con-kien-leo-canh-da', ic:'🐜', vi:'Con kiến mà leo cành đa', en:'The ant on the banyan branch', color:'#c5e1a5', pages:[
  V('forest',[['🌳',50,48,2],['🐜',62,30,0.7]],'Con kiến mà leo cành đa\nLeo phải cành cụt, leo ra leo vào','The ant climbs the banyan branch;\nthe branch is short, so out and in it goes.'),
  V('garden',[['🌸',50,45,1.8],['🐜',40,32,0.7]],'Con kiến mà leo cành đào\nLeo phải cành cụt, leo vào leo ra','The ant climbs the peach branch;\nthe branch is short, so in and out it goes.')]},
{grp:'rhyme', id:'dd-ba-cong-di-cho', ic:'👵', vi:'Bà còng đi chợ', en:'Old granny goes to market', color:'#ffab91', pages:[
  V('field',[['👵',40,62,1.4],['🌧️',65,22,1.3]],'Bà còng đi chợ trời mưa\nCái tôm cái tép đi đưa bà còng','Old granny goes to market in the rain;\nthe shrimp and the prawn walk her along.'),
  V('home',[['👵',30,62,1.3],['🦐',58,72,0.9],['🦐',72,70,0.8],['🏠',85,50,1.2]],'Đưa bà qua quãng đường đông\nĐưa bà về tận ngõ trong nhà bà','They take her through the busy road,\nall the way home to her lane.'),
  V('home',[['💰',45,62,1],['🦐',62,72,0.9],['🥬',78,66,1]],'Tiền bà trong túi rơi ra\nTép tôm nhặt được trả bà mua rau','Granny\'s money falls from her pocket;\nthe shrimp pick it up and give it back for vegetables.')]},
{grp:'rhyme', id:'dd-con-ga-cuc-tac', ic:'🐔', vi:'Con gà cục tác lá chanh', en:'The hen clucks for lime leaves', color:'#fff176', pages:[
  V('garden',[['🐔',35,62,1.4],['🍋',65,55,1]],'Con gà cục tác lá chanh\nCon lợn ủn ỉn mua hành cho tôi','The hen clucks: lime leaves, please!\nThe pig oinks: buy me some onions!'),
  V('home',[['🐕',35,62,1.4],['🧺',68,66,1]],'Con chó khóc đứng khóc ngồi\nMẹ ơi đi chợ mua tôi đồng riềng','The dog whines standing and sitting:\nMum, please buy me some galangal at the market!')]},
{grp:'rhyme', id:'dd-chu-cuoi', ic:'🌙', vi:'Chú Cuội ngồi gốc cây đa', en:'Cuoi under the banyan tree', color:'#9fa8da', pages:[
  V('night',[['🌳',45,48,2],['👦',30,66,1.1],['🐃',72,66,1.2],['🌙',82,18,1]],'Chú Cuội ngồi gốc cây đa\nĐể trâu ăn lúa gọi cha ời ời','Cuoi sits under the banyan tree;\nhis buffalo eats the rice, he calls for his dad.'),
  V('sky',[['☁️',30,30,1.3],['🐴',65,58,1.3]],'Cha còn cắt cỏ trên trời\nMẹ còn cưỡi ngựa đi mời quan viên','Dad is cutting grass up in the sky;\nMum rides a horse to invite the guests.'),
  V('night',[['🖌️',35,60,1.1],['💰',65,60,1],['🍃',50,35,0.9]],'Ông thì cầm bút cầm nghiên\nÔng thì cầm tiền đi chuộc lá đa','One grandpa holds the brush and ink;\none holds money to buy back the banyan leaf.')]}
);
const Q=(vi,en,a,ok)=>({vi,en,a,ok});
Object.assign(STORY_QUIZ, {
  'ga-trong-ngu-quen':[Q('Ai ngủ quên không gáy?','Who overslept and did not crow?',['🐄','🐓','🐑'],1), Q('Gà trống đặt cái gì để dậy đúng giờ?','What did the rooster set to wake up on time?',['⏰','🎈','📚'],0)],
  'voi-so-chuot':[Q('Voi sợ con gì?','What was the elephant afraid of?',['🐯','🐍','🐭'],2), Q('Chuột muốn mời voi món gì?','What did the mouse want to give the elephant?',['🥜','🍉','🍯'],0)],
  'chiec-mu-biet-bay':[Q('Cái gì bị gió thổi bay?','What did the wind blow away?',['👟','🎩','🎒'],1), Q('Chiếc mũ đậu lên đầu con gì?','Whose head did the hat land on?',['🐄','🐓','🐈'],0)],
  'ech-con-hoc-hat':[Q('Ếch con muốn học gì?','What did Little Frog want to learn?',['🏊','🎵','✏️'],1), Q('Ếch hát hay nhất khi nào?','When do frogs sing best?',['☀️','❄️','🌧️'],2)],
  'gau-di-mua-mat':[Q('Bác gấu định đi mua gì?','What did Mr Bear mean to buy?',['🍯','🥕','🧦'],0), Q('Bạn ong đổi mật lấy cái gì?','What did the bee swap the honey for?',['🥕','🎈','📚'],1)],
  'meo-con-soi-guong':[Q('Bạn mèo trong gương là ai?','Who was the cat in the mirror?',['🐶','🐭','🐱'],2), Q('Mèo con vẫy tay thì bạn trong gương làm gì?','When Kitten waved, what did the cat in the mirror do?',['👋','💤','🏃'],0)],
  'lon-con-tam-bun':[Q('Ai tắm cho lợn con?','Who gave Piglet a bath?',['🐓','🐖','🐄'],1), Q('Mẹ tắm cho lợn con bằng gì?','What did Mum bathe Piglet in?',['🛁','🥣','🧺'],0)],
  'rua-con-di-hoc':[Q('Cặp của rùa con ở đâu?','Where was Little Turtle\'s bag?',['🏠','🌳','🐢'],2), Q('Cô giáo của rùa là ai?','Who was Turtle\'s teacher?',['🦉','🐰','🐻'],0)],
  'vet-hoc-noi':[Q('Con gì thích nhắc lại lời người?','Which animal loves to repeat what people say?',['🐟','🦜','🐢'],1), Q('Ông bị làm sao?','What was wrong with Grandpa?',['🤧','😴','😄'],0)],
  'cai-bong-cua-be':[Q('Cái gì đi theo bé Mi khi trời nắng?','What followed Mi on a sunny day?',['🐶','🎈','👤'],2), Q('Mi trốn sau cái gì thì bóng biến mất?','What did Mi hide behind to make the shadow go?',['🌳','🚪','🚗'],0)],
  'dd-chi-chi-chanh-chanh':[Q('Trong bài, con gì đứt cương?','In the rhyme, which animal breaks its reins?',['🐄','🐴','🐖'],1)],
  'dd-nu-na-nu-nong':[Q('Chân sạch thì được vào đánh gì?','With clean feet, what may you beat?',['🥁','🎹','🔔'],0)],
  'dd-dung-dang-dung-de':[Q('Con gì được đi học?','Which animal goes to school?',['🐸','🐔','🐐'],2), Q('Con gì ở nhà?','Which animal stays at home?',['🐸','🐐','🐄'],0)],
  'dd-rong-ran-len-may':[Q('Rồng rắn leo lên đâu?','Where does the dragon-snake climb?',['🌊','☁️','🏠'],1)],
  'dd-con-meo-treo-cay-cau':[Q('Con mèo hỏi thăm ai?','Who does the cat ask about?',['🐭','🐶','🐔'],0), Q('Chú chuột đi đâu?','Where has Mr Mouse gone?',['🏫','🛒','🏖️'],1)],
  'dd-keo-cua-lua-xe':[Q('Ông thợ khoẻ được về ăn gì?','What does the strong worker get?',['🍚','🍭','🍉'],0)],
  'dd-tap-tam-vong':[Q('Trò này bé giấu đồ trong cái gì?','In this game, where do you hide the thing?',['👟','✊','🎒'],1)],
  'dd-lay-troi-mua-xuong':[Q('Bài đồng dao xin trời cho cái gì?','What does the rhyme ask the sky for?',['☀️','❄️','🌧️'],2)],
  'dd-con-kien-leo-canh-da':[Q('Con gì leo cành đa?','What climbs the banyan branch?',['🐜','🐈','🐒'],0)],
  'dd-ba-cong-di-cho':[Q('Ai đưa bà còng về nhà?','Who walks granny home?',['🐶','🦐','🐔'],1), Q('Bà dùng tiền để mua gì?','What does granny buy with the money?',['🥬','🍭','🧸'],0)],
  'dd-con-ga-cuc-tac':[Q('Con gà đòi gì?','What does the hen ask for?',['🍋','🍌','🍉'],0), Q('Con gì ủn ỉn?','Which animal oinks?',['🐕','🐖','🐄'],1)],
  'dd-chu-cuoi':[Q('Chú Cuội ngồi dưới gốc cây gì?','What tree does Cuoi sit under?',['🌴','🌳','🌵'],1), Q('Con gì ăn lúa?','Which animal eats the rice?',['🐃','🐓','🐟'],0)]
});
})();
