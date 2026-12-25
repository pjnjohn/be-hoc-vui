'use strict';
/* Câu hỏi sau truyện: id truyện → 3 câu hỏi chọn hình */
const STORY_QUIZ = {
  'cay-khe': [
    {vi:'Con gì bay đến ăn khế?', en:'What flew in to eat the star fruit?', a:['🐢','🦅','🐟'], ok:1},
    {vi:'Chim đưa người em đến đảo đầy gì?', en:'The bird took the younger brother to an island full of what?', a:['🍎','🌸','💰'], ok:2},
    {vi:'Chim thả người anh xuống đâu?', en:'Where did the bird drop the older brother?', a:['🌊','🌳','🏠'], ok:0}
  ],
  'so-dua': [
    {vi:'Sọ Dừa tròn tròn như quả gì?', en:'Coconut Boy was round like which fruit?', a:['🍉','🥥','🍎'], ok:1},
    {vi:'Sọ Dừa đi chăn con gì?', en:'Which animal did Coconut Boy herd?', a:['🐑','🐷','🐄'], ok:2},
    {vi:'Hai quả trứng nở ra con gì?', en:'What hatched from the two eggs?', a:['🐔','🦆','🐢'], ok:0}
  ],
  'thanh-giong': [
    {vi:'Gióng cưỡi con gì ra trận?', en:'What did Giong ride into battle?', a:['🐘','🐎','🐃'], ok:1},
    {vi:'Ngựa sắt phun ra cái gì?', en:'What did the iron horse breathe out?', a:['💧','❄️','🔥'], ok:2},
    {vi:'Roi gãy, Gióng nhổ cây gì đánh giặc?', en:'When the whip broke, what plant did Giong pull up to fight?', a:['🎋','🌻','🌵'], ok:0}
  ],
  'su-tich-dua-hau': [
    {vi:'Nhà An Tiêm phải ra sống ở đâu?', en:'Where did An Tiem\'s family have to live?', a:['⛰️','🏝️','🏰'], ok:1},
    {vi:'Con gì thả hạt xuống đảo?', en:'What dropped seeds onto the island?', a:['🐦','🐒','🐢'], ok:0},
    {vi:'An Tiêm trồng được quả gì?', en:'What fruit did An Tiem grow?', a:['🍎','🍌','🍉'], ok:2}
  ],
  'tam-cam': [
    {vi:'Bụt cho Tấm con gì để nuôi?', en:'What animal did the Buddha give Tam to raise?', a:['🐱','🐟','🐶'], ok:1},
    {vi:'Con gì nhặt thóc giúp Tấm?', en:'What helped Tam pick out the rice?', a:['🐦','🐜','🐔'], ok:0},
    {vi:'Tấm đánh rơi cái gì xuống nước?', en:'What did Tam drop into the water?', a:['👑','💍','👡'], ok:2}
  ],
  'con-rong-chau-tien': [
    {vi:'Lạc Long Quân thuộc dòng gì?', en:'Lac Long Quan was from which family line?', a:['🐉','🐯','🦅'], ok:0},
    {vi:'Âu Cơ sinh ra một bọc gì?', en:'Au Co gave birth to a sac of what?', a:['🌸','🥚','🍎'], ok:1},
    {vi:'Năm mươi người con theo cha đi đâu?', en:'Where did fifty children go with their father?', a:['⛰️','🏜️','🌊'], ok:2}
  ],
  'cay-tre-tram-dot': [
    {vi:'Lão nhà giàu bắt anh Khoai tìm cây gì?', en:'What plant did the rich man make Khoai find?', a:['🌴','🎋','🌻'], ok:1},
    {vi:'Ai hiện lên giúp anh Khoai?', en:'Who appeared to help Khoai?', a:['👴','🐉','🐯'], ok:0},
    {vi:'Ai bị dính chặt vào cây tre?', en:'Who got stuck to the bamboo?', a:['🐶','👦','👴'], ok:2}
  ],
  'son-tinh-thuy-tinh': [
    {vi:'Sơn Tinh là thần gì?', en:'What god was Son Tinh?', a:['⛰️','🌊','🔥'], ok:0},
    {vi:'Thủy Tinh tức giận làm ra cái gì?', en:'What did the angry Thuy Tinh make?', a:['❄️','🌧️','🌸'], ok:1},
    {vi:'Lễ vật vua đòi có con vật nào?', en:'Which animal was among the gifts the king asked for?', a:['🐟','🐢','🐘'], ok:2}
  ],
  'ong-tao-ca-chep': [   // TE2 (bản 260)
    {vi:'Ông Táo cưỡi con gì để lên trời?', en:'What did the Kitchen God ride up to the sky?', a:['🐎','🐟','🐘'], ok:1},
    {vi:'Cá chép bơi lên rồi hoá thành con gì?', en:'What did the carp turn into?', a:['🐉','🐢','🦆'], ok:0},
    {vi:'Ông Táo giữ gìn chỗ nào trong nhà?', en:'Which part of the house did the Kitchen God look after?', a:['🛏️','🚪','🍳'], ok:2}
  ],
  'banh-chung-banh-giay': [
    {vi:'Lang Liêu nhà nghèo chỉ có gì?', en:'What was the only thing poor Lang Lieu had?', a:['🍖','🌾','🍇'], ok:1},
    {vi:'Bánh chưng được gói trong gì?', en:'What was the square cake wrapped in?', a:['🍃','📦','🧺'], ok:0},
    {vi:'Bánh chưng có hình gì?', en:'What shape is the square cake?', a:['🔺','⭐','⬜'], ok:2}
  ],
  'su-tich-ho-guom': [
    {vi:'Lê Thận kéo lưới lên thấy cái gì?', en:'What did Le Than find when he pulled up his net?', a:['🐟','🗡️','👑'], ok:1},
    {vi:'Lê Lợi thấy chuôi gươm trên cây gì?', en:'On what kind of tree did Le Loi see the sword hilt?', a:['🌳','🌵','🌻'], ok:0},
    {vi:'Con gì nổi lên xin lại gươm?', en:'What rose up to ask for the sword back?', a:['🦆','🐟','🐢'], ok:2}
  ],
  'coc-kien-troi': [
    {vi:'Ai lên trời xin mưa?', en:'Who went up to the sky to ask for rain?', a:['🐰','🐸','🐱'], ok:1},
    {vi:'Cóc đánh cái gì thật to?', en:'What did the toad beat very loudly?', a:['🔔','🎺','🥁'], ok:2},
    {vi:'Con gì bay ra làm Thần Sét sợ?', en:'What flew out and scared the Thunder God?', a:['🐝','🦋','🐦'], ok:0}
  ],
  'chu-cuoi': [
    {vi:'Cuội thấy con gì hái lá cây đa?', en:'What animal did Cuoi see picking banyan leaves?', a:['🐻','🐯','🐘'], ok:1},
    {vi:'Cuội trồng cây gì sau nhà?', en:'What tree did Cuoi plant behind his house?', a:['🌵','🌻','🌳'], ok:2},
    {vi:'Cây đa bay lên tận đâu?', en:'Where did the banyan tree fly up to?', a:['🌕','🌊','⛰️'], ok:0}
  ],
  'su-tich-cay-vu-sua': [
    {vi:'Cậu bé ôm cây khóc vì nhớ ai?', en:'Who did the boy miss as he hugged the tree and cried?', a:['👩','👴','🐶'], ok:0},
    {vi:'Bóp quả chín thì chảy ra gì?', en:'What came out when he squeezed the ripe fruit?', a:['🍫','🥛','☕'], ok:1},
    {vi:'Bị mẹ mắng, cậu bé thấy thế nào?', en:'How did the boy feel when his mother scolded him?', a:['😄','😴','😠'], ok:2}
  ],
  'thach-sanh': [
    {vi:'Thạch Sanh bắn giỏi bằng cái gì?', en:'What was Thach Sanh good at shooting with?', a:['🏹','🔨','✂️'], ok:0},
    {vi:'Con gì mang công chúa bay đi?', en:'What carried the princess away?', a:['🐉','🦅','🐝'], ok:1},
    {vi:'Thạch Sanh được tặng cái gì?', en:'What was Thach Sanh given as a gift?', a:['🥁','🎺','🎻'], ok:2}
  ],
  'co-be-lo-lem': [
    {vi:'Quả gì biến thành cỗ xe vàng?', en:'What turned into a golden carriage?', a:['🍎','🎃','🍉'], ok:1},
    {vi:'Con gì biến thành ngựa trắng?', en:'What turned into white horses?', a:['🐭','🐱','🐸'], ok:0},
    {vi:'Lọ Lem đánh rơi cái gì?', en:'What did Cinderella drop?', a:['👑','💍','👠'], ok:2}
  ],
  'cong-chua-ngu-trong-rung': [
    {vi:'Công chúa chạm vào cái gì rồi ngủ say?', en:'What did the princess touch before falling asleep?', a:['🍎','🧵','🌹'], ok:1},
    {vi:'Hoa gì mọc kín quanh lâu đài?', en:'What flowers grew all around the castle?', a:['🌻','🌵','🌹'], ok:2},
    {vi:'Ai đến bên công chúa sau trăm năm?', en:'Who came to the princess after a hundred years?', a:['🤴','🧙','🐸'], ok:0}
  ],
  'bach-tuyet-va-bay-chu-lun': [
    {vi:'Bạch Tuyết cắn quả gì?', en:'What fruit did Snow White bite?', a:['🍌','🍎','🍇'], ok:1},
    {vi:'Trong nhà nhỏ có bảy cái gì?', en:'What were there seven of in the little house?', a:['🛏️','🚗','🎈'], ok:0},
    {vi:'Bạch Tuyết giúp các chú lùn làm gì?', en:'How did Snow White help the dwarfs?', a:['⚽','🎨','🧹'], ok:2}
  ],
  'nang-cong-chua-va-hat-dau': [
    {vi:'Bà hoàng hậu đặt gì dưới giường?', en:'What did the old queen put under the bed?', a:['🍎','🥜','⭐'], ok:1},
    {vi:'Cô gái đến vào đêm thế nào?', en:'What was the night like when the girl came?', a:['☀️','❄️','⛈️'], ok:2},
    {vi:'Công chúa ngủ trên cái gì?', en:'What did the princess sleep on?', a:['🛏️','💺','🛁'], ok:0}
  ],
  'co-be-ti-hon': [
    {vi:'Tí Hon ra đời từ đâu?', en:'Where did Thumbelina come from?', a:['🌷','🥚','🍎'], ok:0},
    {vi:'Con gì mang Tí Hon đi?', en:'What animal carried Thumbelina away?', a:['🐱','🐸','🐶'], ok:1},
    {vi:'Tí Hon chăm sóc con gì bị lạnh?', en:'What cold animal did Thumbelina take care of?', a:['🐟','🐭','🐦'], ok:2}
  ],
  'hoang-tu-ech': [
    {vi:'Con gì lấy bóng giúp công chúa?', en:'What got the ball back for the princess?', a:['🐸','🐟','🐢'], ok:0},
    {vi:'Quả bóng của công chúa màu gì?', en:'What color was the princess\'s ball?', a:['❤️','💛','💙'], ok:1},
    {vi:'Chú ếch biến thành ai?', en:'Who did the frog turn into?', a:['🧙','👸','🤴'], ok:2}
  ],
  'nang-tien-ca': [
    {vi:'Tiên cá cứu ai rơi xuống nước?', en:'Who did the mermaid save from the water?', a:['🤴','👵','🐟'], ok:0},
    {vi:'Tiên cá phải đổi cái gì lấy đôi chân?', en:'What did the mermaid give up for legs?', a:['👑','🎵','💍'], ok:1},
    {vi:'Tiên cá sống ở đâu?', en:'Where did the mermaid live?', a:['🌲','🏜️','🌊'], ok:2}
  ],
  'muoi-hai-nang-cong-chua-khieu-vu': [
    {vi:'Sáng ra, cái gì của các nàng bị rách?', en:'In the morning, what of the princesses\' was worn out?', a:['👠','👗','👑'], ok:0},
    {vi:'Bà cụ tặng chàng lính cái gì?', en:'What did the old woman give the soldier?', a:['🗡️','🧥','🎩'], ok:1},
    {vi:'Các nàng qua hồ bằng gì?', en:'How did the princesses cross the lake?', a:['🚗','🚲','🛶'], ok:2}
  ],
  'tho-va-rua': [
    {vi:'Ai thắng cuộc thi chạy?', en:'Who won the race?', a:['🐇','🐢','🦉'], ok:1},
    {vi:'Giữa đường, thỏ làm gì?', en:'What did the hare do in the middle of the race?', a:['💤','🍔','⚽'], ok:0},
    {vi:'Ai làm trọng tài?', en:'Who was the referee?', a:['🐶','🐱','🦉'], ok:2}
  ],
  'su-tu-va-chuot': [
    {vi:'Ai cứu sư tử ra khỏi lưới?', en:'Who saved the lion from the net?', a:['🐭','🐘','🐒'], ok:0},
    {vi:'Sư tử bị mắc vào cái gì?', en:'What was the lion caught in?', a:['📦','🕸️','🛁'], ok:1},
    {vi:'Chuột dùng gì để gặm dây?', en:'What did the mouse use to chew the ropes?', a:['👂','👀','🦷'], ok:2}
  ],
  'cao-va-qua': [
    {vi:'Quạ tìm được miếng gì?', en:'What did the crow find?', a:['🍞','🧀','🍎'], ok:1},
    {vi:'Ai lừa lấy miếng phô mai?', en:'Who tricked the crow out of the cheese?', a:['🦊','🐰','🐻'], ok:0},
    {vi:'Quạ đậu ở đâu?', en:'Where did the crow perch?', a:['🏠','🚗','🌳'], ok:2}
  ],
  'ba-chu-heo-con': [
    {vi:'Ai thổi đổ nhà của heo?', en:'Who blew down the pigs\' houses?', a:['🐺','🐮','🐔'], ok:0},
    {vi:'Nhà làm bằng gì thì không đổ?', en:'What was the house that did not fall made of?', a:['🌾','🧱','🌲'], ok:1},
    {vi:'Heo út xây nhà bằng gì?', en:'What did the youngest pig build his house with?', a:['🧱','🌲','🌾'], ok:2}
  ],
  'vit-con-xau-xi': [
    {vi:'Vịt con lớn lên thành con gì?', en:'What did the duckling grow up to be?', a:['🐔','🦢','🐧'], ok:1},
    {vi:'Ai mang vịt con về sưởi ấm?', en:'Who took the duckling home to warm up?', a:['👵','🦊','🐱'], ok:0},
    {vi:'Bị các bạn chê, vịt con thấy thế nào?', en:'How did the duckling feel when the others teased him?', a:['😄','😠','😢'], ok:2}
  ],
  'kien-va-chau-chau': [
    {vi:'Ai chăm chỉ tha lúa về tổ?', en:'Who worked hard carrying grain home?', a:['🦗','🐜','🦋'], ok:1},
    {vi:'Châu chấu làm gì cả ngày?', en:'What did the grasshopper do all day?', a:['🎵','🍳','🧹'], ok:0},
    {vi:'Mùa đông, cái gì rơi trắng xóa?', en:'In winter, what fell and covered everything white?', a:['🍂','🌸','❄️'], ok:2}
  ],
  'co-be-toc-vang': [
    {vi:'Cô bé vào nhà của ai?', en:'Whose house did the girl go into?', a:['🐻','🐷','🐰'], ok:0},
    {vi:'Cô bé làm gãy cái gì?', en:'What did the girl break?', a:['🛏️','💺','🥣'], ok:1},
    {vi:'Gấu mẹ nấu món gì?', en:'What did Mama Bear cook?', a:['🍕','🍰','🥣'], ok:2}
  ],
  'co-ga-mai-do': [
    {vi:'Gà mái nhặt được hạt gì?', en:'What seeds did the hen find?', a:['🌾','🍎','🌰'], ok:0},
    {vi:'Gà mái làm ra món gì?', en:'What did the hen make?', a:['🍕','🍞','🍦'], ok:1},
    {vi:'Bạn nào không chịu giúp gà?', en:'Which friend would not help the hen?', a:['🐘','🦁','🐶'], ok:2}
  ],
  'chuot-thanh-pho-chuot-dong-que': [
    {vi:'Con gì làm hai chú chuột sợ?', en:'What scared the two mice?', a:['🐟','🐱','🐦'], ok:1},
    {vi:'Chuột đồng quê mời bạn ăn gì?', en:'What did the country mouse offer his friend?', a:['🌽','🍰','🍕'], ok:0},
    {vi:'Chuột đồng quê sống ở đâu?', en:'Where did the country mouse live?', a:['🏙️','🏰','🌳'], ok:2}
  ],
  'cau-be-chan-cuu': [
    {vi:'Cậu bé trông con gì?', en:'What animals did the boy look after?', a:['🐑','🐔','🐷'], ok:0},
    {vi:'Cậu bé hét con gì đến?', en:'What animal did the boy shout was coming?', a:['🐻','🐺','🐍'], ok:1},
    {vi:'Các bác nông dân chạy lên đâu?', en:'Where did the farmers run up to?', a:['🏖️','🏙️','⛰️'], ok:2}
  ],
  'bo-quan-ao-moi-cua-hoang-de': [
    {vi:'Ông vua rất thích cái gì?', en:'What did the emperor love?', a:['🍰','👔','🐶'], ok:1},
    {vi:'Ai nói vua không mặc áo?', en:'Who said the emperor was wearing no clothes?', a:['👵','💂','👦'], ok:2},
    {vi:'Vua cho hai người lạ cái gì?', en:'What did the emperor give the two strangers?', a:['💰','🍎','🐎'], ok:0}
  ],
  'nguoi-tho-giay-va-chu-lun': [
    {vi:'Bác thợ giày làm ra cái gì?', en:'What did the shoemaker make?', a:['👞','🎩','👜'], ok:0},
    {vi:'Ai làm giày giúp bác ban đêm?', en:'Who made shoes for him at night?', a:['🐭','🧝','🐱'], ok:1},
    {vi:'Hai bác tặng các chú lùn cái gì?', en:'What did the couple give the elves?', a:['🍎','🧸','👕'], ok:2}
  ],
  'cu-cai-khong-lo': [
    {vi:'Ông lão trồng cây gì?', en:'What did the old man plant?', a:['🍎','🥕','🌽'], ok:1},
    {vi:'Bạn nhỏ nhất đến giúp là ai?', en:'Who was the smallest helper?', a:['🐭','🐘','🐄'], ok:0},
    {vi:'Bà nấu món gì cho cả nhà?', en:'What did grandma cook for everyone?', a:['🍰','🍦','🍲'], ok:2}
  ],
  'gio-va-mat-troi': [
    {vi:'Ai làm bác đi đường cởi áo?', en:'Who made the traveler take off his coat?', a:['🌬️','☀️','🌧️'], ok:1},
    {vi:'Bác đi đường cởi cái gì ra?', en:'What did the traveler take off?', a:['🎩','👞','🧥'], ok:2},
    {vi:'Bác ngồi nghỉ dưới cái gì?', en:'What did the traveler rest under?', a:['🌳','🚗','🏠'], ok:0}
  ]
};
