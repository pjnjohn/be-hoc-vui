'use strict';
/* 🇬🇧 ĐỒNG DAO TIẾNG ANH (bản 144) – bài dân gian tiếng Anh đã hết bản quyền, cho mầm non → lớp 3.
   Báo cáo "Mini game thịnh hành có ích cho bé": ưu tiên đồng dao và tiếng Anh nghe – chọn hình cho lớp 1–2
   (Thông tư 101/2026 đưa tiếng Anh bắt buộc từ lớp 1). Truyện có lang:'en': chữ trên trang luôn là tiếng Anh,
   máy đọc bằng giọng tiếng Anh, từng chữ sáng lên theo lời đọc, chạm chữ nào nghe chữ đó; dòng nghĩa tiếng Việt
   nhỏ bên dưới. Sau bài: nghe một từ tiếng Anh rồi chọn hình (q.en đọc bằng giọng Anh, q.vi là lời dặn).
   Trang: V(nền, hình, nghĩa tiếng Việt, lời tiếng Anh). Chỉ emoji ≤ Unicode 12. */
(()=>{
STORY_GROUPS.push({id:'enrhyme', ic:'🇬🇧', vi:'Đồng dao tiếng Anh', en:'English rhymes'});
const V=(bg,pic,vi,en)=>({bg,pic,vi,en,verse:true});
const E=(id,ic,vi,en,color,pages)=>({grp:'enrhyme', lang:'en', id, ic, vi, en, color, pages});
STORIES.push(
E('en-twinkle','⭐','Ngôi sao nhỏ lấp lánh','Twinkle, Twinkle, Little Star','#9fa8da',[
  V('night',[['⭐',50,30,1.8],['🌙',80,20,1],['👧',35,70,1.2]],'Lấp lánh, lấp lánh, ngôi sao nhỏ,\nmình tự hỏi bạn là gì.','Twinkle, twinkle, little star,\nhow I wonder what you are!'),
  V('night',[['🌍',45,72,1.6],['💎',55,30,1.3],['✨',75,40,0.9]],'Ở trên cao, cao khỏi thế gian,\nnhư viên kim cương trên trời.','Up above the world so high,\nlike a diamond in the sky.'),
  V('night',[['⭐',50,30,1.8],['👦',40,70,1.2],['👧',60,70,1.2]],'Lấp lánh, lấp lánh, ngôi sao nhỏ,\nmình tự hỏi bạn là gì.','Twinkle, twinkle, little star,\nhow I wonder what you are!')]),
E('en-humpty','🥚','Anh Trứng Humpty','Humpty Dumpty','#ffe082',[
  V('garden',[['🥚',50,40,1.6],['🧱',50,66,2]],'Humpty Dumpty ngồi trên bức tường,\nHumpty Dumpty ngã một cú thật đau.','Humpty Dumpty sat on a wall.\nHumpty Dumpty had a great fall.'),
  V('field',[['🐴',25,62,1.3],['👑',50,40,1],['💂',75,62,1.3]],'Tất cả ngựa của nhà vua và tất cả lính của nhà vua\nkhông ghép Humpty lại được nữa.','All the king\'s horses and all the king\'s men\ncouldn\'t put Humpty together again.')]),
E('en-baa','🐑','Cừu đen ơi, có len không?','Baa, Baa, Black Sheep','#cfd8dc',[
  V('field',[['🐑',45,60,1.7],['❓',68,35,0.9]],'Be be, cừu đen ơi, bạn có len không?\nCó chứ, có chứ, ba túi đầy.','Baa, baa, black sheep, have you any wool?\nYes sir, yes sir, three bags full!'),
  V('home',[['👴',22,62,1.2],['👩',50,62,1.2],['👦',78,64,1.1],['🛍️',50,35,0.9]],'Một túi cho ông chủ, một túi cho bà chủ,\nmột túi cho cậu bé sống cuối ngõ.','One for the master, one for the dame,\nand one for the little boy who lives down the lane.')]),
E('en-hickory','🐭','Chuột chạy lên đồng hồ','Hickory Dickory Dock','#bcaaa4',[
  V('home',[['🕰️',50,45,2],['🐭',50,22,0.9]],'Hickory, dickory, dock,\nchú chuột chạy lên đồng hồ.','Hickory, dickory, dock,\nthe mouse ran up the clock.'),
  V('home',[['🕐',50,40,1.6],['🐭',35,72,1],['💨',60,72,0.8]],'Đồng hồ điểm một giờ, chú chuột chạy xuống,\nhickory, dickory, dock.','The clock struck one, the mouse ran down,\nhickory, dickory, dock.')]),
E('en-buckle','👞','Một, hai, cài giày','One, Two, Buckle My Shoe','#a5d6a7',[
  V('home',[['👞',35,64,1.4],['🚪',68,52,1.6]],'Một, hai, cài giày vào;\nba, bốn, đóng cửa lại.','One, two, buckle my shoe;\nthree, four, shut the door.'),
  V('forest',[['🌲',25,50,1.6],['🥢',60,66,1.3],['🖐️',78,45,0.9]],'Năm, sáu, nhặt que lên;\nbảy, tám, xếp cho thẳng.','Five, six, pick up sticks;\nseven, eight, lay them straight.'),
  V('field',[['🐔',50,60,2],['🔟',80,30,0.9]],'Chín, mười,\nmột cô gà mái thật to!','Nine, ten,\na big fat hen!')]),
E('en-rain','☔','Mưa ơi, đi đi','Rain, Rain, Go Away','#90caf9',[
  V('sky',[['🌧️',40,28,1.6],['☔',62,58,1.4],['👦',45,70,1.1]],'Mưa ơi, mưa ơi, đi đi,\nhôm khác lại đến nhé.','Rain, rain, go away,\ncome again another day.'),
  V('garden',[['☀️',78,20,1.2],['👦',40,64,1.3],['⚽',62,72,0.9]],'Bé Johnny muốn đi chơi.\nMưa ơi, mưa ơi, đi đi!','Little Johnny wants to play.\nRain, rain, go away!')]),
E('en-diddle','🐄','Chú bò nhảy qua mặt trăng','Hey Diddle Diddle','#ce93d8',[
  V('night',[['🐈',30,64,1.3],['🎻',45,58,1],['🐄',65,30,1.4],['🌙',82,18,1.1]],'Hey diddle diddle, chú mèo kéo đàn,\nchú bò nhảy qua mặt trăng.','Hey diddle diddle, the cat and the fiddle,\nthe cow jumped over the moon.'),
  V('home',[['🐕',30,64,1.3],['😄',30,42,0.8],['🍽️',58,62,1.1],['🥄',74,62,1]],'Chú chó nhỏ cười vì thấy vui quá,\nvà cái đĩa chạy trốn cùng cái thìa.','The little dog laughed to see such fun,\nand the dish ran away with the spoon.')]),
E('en-row','🚣','Chèo, chèo thuyền đi','Row, Row, Row Your Boat','#80deea',[
  V('river',[['🚣',45,58,1.8],['🐟',75,75,0.9]],'Chèo, chèo, chèo thuyền đi,\nnhẹ nhàng xuôi dòng suối.','Row, row, row your boat,\ngently down the stream.'),
  V('river',[['😊',35,40,1],['🚣',55,60,1.6],['💭',75,30,1]],'Vui vẻ, vui vẻ, vui vẻ, vui vẻ,\ncuộc đời chỉ như một giấc mơ.','Merrily, merrily, merrily, merrily,\nlife is but a dream.')]),
E('en-patacake','🧁','Vỗ tay làm bánh','Pat-a-Cake','#f8bbd0',[
  V('home',[['👏',40,45,1.3],['👨‍🍳',65,60,1.4]],'Vỗ tay, vỗ tay, bác thợ bánh ơi,\nlàm cho cháu cái bánh nhanh nhanh nào.','Pat-a-cake, pat-a-cake, baker\'s man,\nbake me a cake as fast as you can.'),
  V('home',[['🧁',35,60,1.4],['🅱️',55,40,0.9],['🔥',72,64,1.1]],'Nhào bột, vỗ bột, đánh chữ B,\nrồi cho vào lò nướng cho bé và cho tôi.','Pat it and prick it and mark it with B,\nand put it in the oven for baby and me.')]),
E('en-jack','⛰️','Jack và Jill lên đồi','Jack and Jill','#c5e1a5',[
  V('field',[['⛰️',55,45,2],['👦',35,66,1.1],['👧',48,66,1.1],['💧',70,66,0.9]],'Jack và Jill lên đồi\nđi lấy một xô nước.','Jack and Jill went up the hill\nto fetch a pail of water.'),
  V('field',[['👦',40,70,1.1],['🤕',40,48,0.8],['👧',62,72,1.1]],'Jack ngã xuống, va vào đầu,\nJill cũng lăn xuống theo sau.','Jack fell down and broke his crown,\nand Jill came tumbling after.')])
);
/* nghe một từ tiếng Anh → chọn hình (q.en là từ được đọc bằng giọng Anh) */
const Q=(en, a, ok)=>({vi:'Bé nghe rồi chọn hình đúng:', en, a, ok, sayEn:en});
Object.assign(STORY_QUIZ, {
  'en-twinkle':[Q('star',['🌙','⭐','☀️'],1), Q('diamond',['💎','🍎','🎈'],0), Q('sky',['🌊','🌳','🌌'],2)],
  'en-humpty':[Q('wall',['🧱','🚪','🏠'],0), Q('horses',['🐄','🐴','🐑'],1), Q('king',['👶','👩‍🍳','👑'],2)],
  'en-baa':[Q('sheep',['🐑','🐐','🐄'],0), Q('black',['⚪','⚫','🔴'],1), Q('three',['1️⃣','2️⃣','3️⃣'],2)],
  'en-hickory':[Q('mouse',['🐱','🐭','🐶'],1), Q('clock',['🕰️','📺','📚'],0), Q('one',['3️⃣','2️⃣','1️⃣'],2)],
  'en-buckle':[Q('shoe',['👞','🧢','🧤'],0), Q('door',['🛏️','🚪','📦'],1), Q('hen',['🦆','🐦','🐔'],2)],
  'en-rain':[Q('rain',['🌧️','☀️','❄️'],0), Q('play',['😴','⚽','🍽️'],1), Q('day',['🌙','⭐','☀️'],2)],
  'en-diddle':[Q('cow',['🐄','🐖','🐑'],0), Q('moon',['☀️','🌙','⭐'],1), Q('spoon',['🍴','🔪','🥄'],2)],
  'en-row':[Q('boat',['🚗','🚣','✈️'],1), Q('stream',['🏞️','🏔️','🏜️'],0), Q('dream',['🏃','🍕','💭'],2)],
  'en-patacake':[Q('cake',['🧁','🍞','🍕'],0), Q('oven',['🚿','🔥','❄️'],1), Q('baby',['👴','👩','👶'],2)],
  'en-jack':[Q('hill',['⛰️','🏖️','🏙️'],0), Q('water',['🔥','💧','🌪️'],1), Q('fell down',['🧗','🤸','🤕'],2)]
});
})();
