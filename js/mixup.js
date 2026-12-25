'use strict';
/* 🙃 DH1 (bản 340): GẤU KỂ NHẦM – Gấu kể một chuyện 4 câu, mỗi câu một tranh, đúng một câu nhầm. Bé chạm "Nhầm rồi!" hoặc chạm tranh nhầm, rồi chọn hình đúng để Gấu kể lại.
   Hai loại: MIX_REAL vô lí với đời thật; MIX_STORY sai so với truyện bé đã nghe trọn (chưa nghe thì không ra).
   s = 4 câu ĐÚNG [vi, en, nền | số trang truyện, hình (chỉ loại đời thật)]; m = các lỗi [câu số mấy (từ 0), câu nhầm vi, en, hình đúng, hình sai]: tranh của câu nhầm đổi hình đúng thành hình sai.
   Lời CHỜ DUYỆT. */
const MIX_REAL = [
 {id:'sang', s:[['Buổi sáng, bé Na thức dậy.','In the morning, Na wakes up.','home','👧 🛏️ ☀️'],['Na đánh răng, rửa mặt.','Na brushes her teeth and washes her face.','home','👧 🚿'],['Na đi giày vào chân.','Na puts shoes on her feet.','home','👧 👟 👟'],['Mẹ đưa Na đến trường.','Mom takes Na to school.','garden','👩 👧 🏫']],
  m:[[2,'Na đi hai quả chuối vào chân.','Na puts bananas on her feet.','👟','🍌']]},
 {id:'com', s:[['Mẹ nấu cơm cho cả nhà.','Mom cooks rice for everyone.','home','👩 🍚'],['Cả nhà ngồi vào bàn ăn.','The family sits at the table.','home','👨 👩 👧 🍽️'],['Bé chùi miệng cho sạch.','The child wipes her mouth.','home','👧 ✨'],['Bố ăn canh bằng cái thìa.','Dad eats soup with a spoon.','home','👨 🍲 🥄']],
  m:[[3,'Bố ăn canh bằng cái bút chì.','Dad eats soup with a pencil.','🥄','✏️']]},
 {id:'mua', s:[['Trời đổ mưa to.','It rains hard.','field','🌧️ 🌧️ 🌳'],['Bé che ô đi về nhà.','The boy walks home under an umbrella.','field','☂️ 👦 🌧️'],['Ếch kêu ộp ộp ngoài ao.','A frog croaks in the pond.','river','🐸 🌧️'],['Mưa tạnh, cầu vồng hiện ra.','The rain stops and a rainbow comes out.','sky','🌈 ☀️']],
  m:[[1,'Bé che cái bánh pizza đi về nhà.','The boy walks home under a pizza.','☂️','🍕']]},
 {id:'ca', s:[['Đốm là chú cá vàng nhỏ.','Dot is a little goldfish.','river','🐠 ✨'],['Đốm bơi trong làn nước mát.','Dot swims in the cool water.','river','🐠 💧 💧'],['Bé cho Đốm ăn.','A girl feeds Dot.','river','👧 🐠'],['Đốm quẫy đuôi cảm ơn bé.','Dot wags its tail to say thanks.','river','🐠 💕']],
  m:[[1,'Đốm ngồi chơi trên cây cao.','Dot sits up in a tall tree.','💧','🌳']]},
 {id:'ga', s:[['Con gà trống gáy: Ò ó o!','The rooster crows: Cock-a-doodle-doo!','garden','🐓 🎵'],['Mặt trời từ từ lên cao.','The sun slowly rises.','mountain','☀️ ⛰️'],['Cả nhà thức dậy.','The family wakes up.','home','👨 👩 👧'],['Mọi người cùng ăn sáng.','Everyone has breakfast.','home','🍳 🍞 🥛']],
  m:[[0,'Con cá gáy: Ò ó o!','The fish crows: Cock-a-doodle-doo!','🐓','🐟']]},
 {id:'bo', s:[['Bác nông dân dắt bò ra đồng.','The farmer takes the cow to the field.','field','👨 🐄'],['Bò ăn cỏ xanh non.','The cow eats fresh green grass.','field','🐄 🌿 🌿'],['Bò cho nhiều sữa.','The cow gives lots of milk.','field','🐄 🥛'],['Bé uống một cốc sữa ấm.','The child drinks warm milk.','home','👦 🥛']],
  m:[[1,'Bò ăn hai chiếc ô tô.','The cow eats two cars.','🌿','🚗']]},
 {id:'sinhnhat', s:[['Hôm nay là sinh nhật bé Mi.','Today is Mi\'s birthday.','home','👧 🎈 🎈'],['Các bạn mang quà đến.','Her friends bring presents.','home','👦 👧 🎁'],['Mi thổi nến trên bánh kem.','Mi blows out candles on the cake.','home','👧 🎂'],['Cả nhà cùng hát mừng.','Everyone sings together.','home','👨 👩 👧 🎵']],
  m:[[2,'Mi thổi nến trên quả bóng rổ.','Mi blows out candles on a basketball.','🎂','🏀']]},
 {id:'ngu', s:[['Trời tối, trăng đã lên.','It is dark and the moon is up.','night','🌙 🏠'],['Bé mặc quần áo ngủ.','The child puts on pajamas.','night','👦 👕'],['Mẹ hát ru cho bé nghe.','Mom sings a lullaby.','night','👩 🎵'],['Bé ngủ ngon trên giường.','The child sleeps well in bed.','night','🛏️ 👦 💤']],
  m:[[3,'Bé ngủ ngon trong chiếc giày to.','The child sleeps well in a giant shoe.','🛏️','👞']]},
 {id:'lanh', s:[['Mùa đông, trời lạnh lắm.','It is winter and very cold.','mountain','❄️ ⛄ ❄️'],['Bé quàng khăn len vào cổ.','The girl wraps a scarf around her neck.','mountain','👧 🧣'],['Mẹ nấu nồi canh nóng.','Mom makes hot soup.','home','👩 🍲'],['Cả nhà ngồi bên nhau thật ấm.','The family sits together, nice and warm.','home','👨 👩 👧 💛']],
  m:[[1,'Bé quàng đĩa mì vào cổ.','The girl wraps noodles around her neck.','🧣','🍝']]},
 {id:'nong', s:[['Mùa hè, trời nóng quá.','It is summer and very hot.','sky','☀️ 😅'],['Cả nhà rủ nhau ra biển.','The family goes to the beach.','sea','👨 👩 👧 🏖️'],['Bé nhặt vỏ ốc trên cát.','The child finds a shell in the sand.','sea','👧 🐚'],['Bé ăn kem cho mát.','The child eats ice cream to cool down.','sea','👧 🍦']],
  m:[[3,'Bé mặc áo khoác dày cho mát.','The child wears a thick coat to cool down.','🍦','🧥']]},
 {id:'vuon', s:[['Ông gieo hạt xuống đất.','Grandpa plants seeds in the soil.','garden','👴 🌱'],['Ông tưới cây bằng nước.','Grandpa waters the plant.','garden','👴 💧 🌱'],['Cây nở hoa vàng.','The plant grows yellow flowers.','garden','🌻 🌻'],['Ông hái hoa tặng bà.','Grandpa picks a flower for Grandma.','garden','👴 🌻 👵']],
  m:[[1,'Ông tưới cây bằng kẹo.','Grandpa waters the plant with candy.','💧','🍬']]},
 {id:'ong', s:[['Con ong bay đến hút mật hoa.','A bee flies to the flower for nectar.','garden','🐝 🌸 🌼'],['Mật được mang về tổ.','The nectar goes home to the hive.','forest','🍯 🌳'],['Bác nuôi ong lấy mật cho vào lọ.','The beekeeper fills a jar.','garden','👨 🍯'],['Bé ăn bánh mì với mật ong.','The child eats bread with honey.','home','👧 🍞 🍯']],
  m:[[0,'Con voi bay đến hút mật hoa.','An elephant flies to the flower for nectar.','🐝','🐘']]},
 {id:'xebuyt', s:[['Hai bà cháu đi công viên.','Grandma and the girl go to the park.','garden','👵 👧'],['Hai bà cháu đi xe buýt.','They ride a bus.','field','🚌 👵 👧'],['Bé chơi đu quay.','The girl rides the merry-go-round.','garden','🎠 👧'],['Bà mua cho bé quả bóng bay.','Grandma buys her a balloon.','garden','👵 🎈 👧']],
  m:[[1,'Hai bà cháu cưỡi con ốc sên.','They ride a snail.','🚌','🐌']]},
 {id:'bong', s:[['Các bạn ra sân chơi.','The children go out to play.','field','👦 👧 👦'],['Tí đá quả bóng thật mạnh.','Ti kicks the ball hard.','field','👦 ⚽'],['Quả bóng bay vào khung thành.','The ball flies into the goal.','field','⚽ 🥅'],['Các bạn reo lên vui vẻ.','The children cheer.','field','👦 👧 🎉']],
  m:[[1,'Tí đá cái bánh kem thật mạnh.','Ti kicks the cake hard.','⚽','🎂']]},
 {id:'bacsi', s:[['Bé bị ho và mệt.','The boy has a cough and feels tired.','home','👦 🤧'],['Mẹ đưa bé đến bệnh viện khám.','Mom takes him to the hospital.','garden','👩 👦 🏥'],['Bác sĩ dặn bé uống nhiều nước.','The doctor tells him to drink water.','home','👩‍⚕️ 👦 💧'],['Bé khỏe lại, chạy chơi vui vẻ.','He feels better and runs around.','garden','👦 😊']],
  m:[[1,'Mẹ đưa bé đến rạp xiếc để khám ho.','Mom takes him to the circus for his cough.','🏥','🎪']]},
 {id:'chim', s:[['Chim mẹ làm tổ trên cây.','Mother bird builds a nest in a tree.','forest','🐦 🌳'],['Chim mẹ đẻ ba quả trứng.','Mother bird lays three eggs.','forest','🐦 🥚 🥚 🥚'],['Trứng nở ra chim con.','The eggs hatch into chicks.','forest','🐣 🐣'],['Chim con tập bay.','The chicks learn to fly.','sky','🐤 ☁️']],
  m:[[1,'Chim mẹ đẻ ba cái đồng hồ.','Mother bird lays three clocks.','🥚','⏰']]},
 {id:'tho', s:[['Thỏ con chạy chơi trong rừng.','A little rabbit plays in the forest.','forest','🐰 🌲'],['Chơi mãi, thỏ đói bụng.','After a while it is hungry.','forest','🐰 💭'],['Thỏ ăn củ cà rốt giòn tan.','The rabbit eats a crunchy carrot.','garden','🐰 🥕'],['No rồi, thỏ về hang ngủ.','Now full, it goes home to sleep.','forest','🐰 💤']],
  m:[[2,'Thỏ ăn chiếc máy bay giòn tan.','The rabbit eats a crunchy airplane.','🥕','✈️']]},
 {id:'cun', s:[['Cún con nghịch bùn, lấm hết lông.','The puppy plays in mud and gets dirty.','garden','🐶 💦'],['Bé tắm cho cún trong chậu nước.','The girl bathes the puppy in a tub.','home','👧 🐶 🛁'],['Cún nằm phơi nắng cho khô.','The puppy dries in the sun.','garden','🐶 ☀️'],['Cún sạch và thơm quá!','The puppy is clean and smells nice!','garden','🐶 ✨']],
  m:[[1,'Bé tắm cho cún trong bát cà chua.','The girl bathes the puppy in tomatoes.','🛁','🍅']]},
 {id:'ve', s:[['Bé vẽ tranh bằng bút màu.','The child draws with a crayon.','home','👦 🖍️'],['Bé vẽ một ông mặt trời.','He draws a sun.','home','☀️ 📄'],['Bé vẽ thêm ngôi nhà.','He adds a house.','home','🏠 📄'],['Mẹ treo tranh lên tường.','Mom hangs the picture on the wall.','home','👩 🖼️']],
  m:[[0,'Bé vẽ tranh bằng cái xúc xích.','The child draws with a hot dog.','🖍️','🌭']]},
 {id:'trang', s:[['Đêm nay trời quang mây.','Tonight the sky is clear.','night','🏠 ⭐'],['Trên trời có ông trăng sáng.','A bright moon is in the sky.','night','🌕 ⭐ ⭐'],['Bé ngồi đếm sao.','The girl counts the stars.','night','👧 ⭐ ⭐ ⭐'],['Bé chào sao rồi đi ngủ.','She says good night to the stars.','night','👧 👋']],
  m:[[1,'Trên trời có cái bánh rán sáng.','A bright donut is in the sky.','🌕','🍩']]},
 {id:'tau', s:[['Cả nhà đi tàu hỏa về quê.','The family takes a train to the countryside.','field','👨 👩 👦 🚂'],['Tàu chạy qua cánh đồng.','The train passes the fields.','field','🚂 🌾 🌾'],['Tàu kêu: Tu tu!','The train goes: Choo choo!','field','🚂 💨'],['Ông bà đón cả nhà ở sân ga.','Grandparents meet them at the station.','garden','👴 👵 💕']],
  m:[[3,'Hai con khủng long đón cả nhà ở sân ga.','Dinosaurs meet them at the station.','👴 👵','🦕 🦖']]},
 {id:'khi', s:[['Khỉ con sống trong rừng.','A little monkey lives in the forest.','forest','🐒 🌳'],['Khỉ con đu trên cành cây.','The monkey swings on a branch.','forest','🐒 🍃'],['Khỉ con ôm mẹ.','The monkey hugs its mom.','forest','🐒 🐒 💕'],['Khỉ con bóc chuối ăn.','The monkey peels a banana to eat.','forest','🐒 🍌']],
  m:[[3,'Khỉ con bóc điện thoại ăn.','The monkey peels a phone to eat.','🍌','📱']]},
 {id:'cho', s:[['Mẹ và bé đi chợ.','Mom and the child go to the market.','garden','👩 👦 🛒'],['Mẹ chọn cà chua và cà rốt.','Mom picks tomatoes and carrots.','garden','👩 🍅 🥕'],['Mẹ trả tiền cho cô bán rau.','Mom pays the seller with money.','garden','👩 💵 👩'],['Mẹ và bé xách rau về nhà.','They carry the vegetables home.','home','👩 👦 🏠']],
  m:[[2,'Mẹ trả lá cây cho cô bán rau.','Mom pays the seller with leaves.','💵','🍃']]},
 {id:'choxuong', s:[['Nhà Bi có chú chó tên Mực.','Bi has a dog named Ink.','home','👦 🐕'],['Mực gặm khúc xương ngon lành.','Ink chews a tasty bone.','home','🐕 🍖'],['Mực vẫy đuôi mừng Bi về.','Ink wags its tail when Bi comes home.','garden','🐕 💕 👦'],['Tối đến, Mực nằm ngủ bên cửa.','At night, Ink sleeps by the door.','night','🐕 🚪 💤']],
  m:[[1,'Mực gặm cái ti vi ngon lành.','Ink chews a tasty TV.','🍖','📺']]}
];
const MIX_STORY = [
 {story:'cay-khe', s:[['Người em chỉ có một cây khế.','The younger brother has only a star fruit tree.',1],['Một con chim lớn bay đến ăn khế.','A big bird comes to eat the fruit.',3],['Chim chở người em ra đảo vàng.','The bird flies him to an island of gold.',5],['Chim thả người anh xuống biển.','The bird drops the older brother in the sea.',10]],
  m:[[1,'Một con cá lớn bay đến ăn khế.','A big fish comes flying to eat the fruit.','🦅','🐟'],[3,'Chim thả người anh xuống núi kem.','The bird drops the older brother on ice cream.','🌊','🍦']]},
 {story:'so-dua', s:[['Sọ Dừa tròn như quả dừa.','Coconut Boy is round like a coconut.',1],['Sọ Dừa đi chăn bò rất giỏi.','He is good at herding cows.',2],['Chàng thổi sáo dưới gốc cây.','He plays the flute under a tree.',4],['Vợ chồng gặp lại nhau trên đảo.','Husband and wife meet again on the island.',10]],
  m:[[0,'Sọ Dừa tròn như cái bánh rán.','He is round like a donut.','🥥','🍩'],[1,'Sọ Dừa đi chăn voi rất giỏi.','He is good at herding elephants.','🐄','🐘']]},
 {story:'su-tich-dua-hau', s:[['Nhà An Tiêm ra sống trên đảo.','An Tiem\'s family lives on an island.',2],['Đàn chim thả xuống những hạt đen.','Birds drop some black seeds.',4],['Hạt mọc ra quả dưa hấu.','The seeds grow into watermelons.',6],['An Tiêm thả dưa xuống biển.','An Tiem floats the melons out to sea.',7]],
  m:[[1,'Đàn bò bay qua thả xuống những hạt đen.','Flying cows drop some black seeds.','🐦','🐄'],[2,'Hạt mọc ra cái bánh mì kẹp.','The seeds grow into hamburgers.','🍉','🍔']]},
 {story:'tam-cam', s:[['Bụt cho Tấm một con cá bống.','The kind spirit gives Tam a little fish.',3],['Đàn chim nhặt thóc giúp Tấm.','Birds pick the rice for Tam.',6],['Tấm đánh rơi một chiếc hài.','Tam drops a slipper.',7],['Vua cưới Tấm làm hoàng hậu.','The king marries Tam.',9]],
  m:[[0,'Bụt cho Tấm một con sư tử.','The kind spirit gives Tam a lion.','🐟','🦁'],[2,'Tấm đánh rơi một quả dứa.','Tam drops a pineapple.','👡','🍍']]},
 {story:'ong-tao-ca-chep', s:[['Ông Táo ở trong bếp.','The Kitchen God lives in the kitchen.',0],['Ông Táo cưỡi cá chép lên trời.','He rides a carp up to the sky.',3],['Cá chép hoá thành rồng.','The carp turns into a dragon.',4],['Ông về bếp, cả nhà đón năm mới.','He comes home for the new year.',7]],
  m:[[1,'Ông Táo đạp xe đạp lên trời.','He rides a bicycle up to the sky.','🐟','🚲'],[2,'Cá chép hoá thành con gà.','The carp turns into a chicken.','🐉','🐔']]},
 {story:'coc-kien-troi', s:[['Lâu rồi trời không mưa.','It has not rained for a long time.',0],['Cóc rủ các bạn cùng lên trời.','Toad and his friends go to the sky.',2],['Cóc đánh ba hồi trống to.','Toad beats the drum three times.',3],['Trời đổ mưa xuống ruộng.','Rain falls on the fields.',8]],
  m:[[2,'Cóc gõ ba hồi vào cái bánh mì.','Toad beats a loaf of bread three times.','🥁','🥖'],[3,'Trời đổ kẹo xuống ruộng.','Candy falls on the fields.','🌧️','🍬']]},
 {story:'chu-cuoi', s:[['Cuội thấy hổ mẹ hái lá đa.','Cuoi sees a tiger pick banyan leaves.',1],['Lá đa chữa bệnh cho mọi người.','The leaves make people well.',3],['Cây đa bay lên trời.','The banyan tree flies up.',7],['Cuội ngồi trên cung trăng.','Cuoi stays on the moon.',8]],
  m:[[0,'Cuội thấy cá mập hái lá đa.','Cuoi sees a shark pick banyan leaves.','🐯','🦈'],[3,'Cuội ngồi trên cái bánh pizza.','Cuoi stays on a pizza.','🌕','🍕']]},
 {story:'tho-va-rua', s:[['Thỏ và rùa thi chạy.','Rabbit and Turtle have a race.',1],['Thỏ nằm ngủ dưới gốc cây.','Rabbit sleeps under a tree.',4],['Rùa vẫn đi đều đều.','Turtle keeps on walking.',5],['Rùa về đích trước.','Turtle finishes first.',8]],
  m:[[1,'Thỏ ngồi ăn pizza dưới gốc cây.','Rabbit eats pizza under a tree.','💤','🍕'],[3,'Con ốc sên về đích trước.','A snail finishes first.','🐢','🐌']]},
 {story:'su-tu-va-chuot', s:[['Sư tử đang ngủ trưa.','Lion is taking a nap.',0],['Sư tử giữ chuột rồi thả chuột đi.','Lion catches Mouse, then lets him go.',4],['Sư tử bị mắc vào lưới.','Lion gets stuck in a net.',5],['Chuột gặm dây cứu sư tử.','Mouse chews the ropes to free Lion.',7]],
  m:[[2,'Sư tử bị mắc vào chùm bóng bay.','Lion gets stuck in balloons.','🕸️','🎈'],[3,'Con cá gặm dây cứu sư tử.','A fish chews the ropes to free Lion.','🐭','🐟']]},
 {story:'cao-va-qua', s:[['Quạ tìm được miếng phô mai.','Crow finds some cheese.',0],['Cáo khen quạ đẹp, giọng hay.','Fox says Crow is pretty and sings well.',3],['Quạ kêu, phô mai rơi xuống.','Crow caws and the cheese falls.',5],['Cáo chụp lấy miếng phô mai.','Fox grabs the cheese.',6]],
  m:[[0,'Quạ tìm được quả bóng đá.','Crow finds a soccer ball.','🧀','⚽'],[3,'Con cua chụp lấy miếng phô mai.','A crab grabs the cheese.','🦊','🦀']]},
 {story:'ba-chu-heo-con', s:[['Heo út xây nhà bằng rơm.','The youngest pig builds with straw.',1],['Heo anh cả xây nhà bằng gạch.','The oldest pig builds with bricks.',3],['Sói thổi bay nhà rơm.','Wolf blows the straw house away.',4],['Nhà gạch vẫn đứng vững.','The brick house stands strong.',7]],
  m:[[1,'Heo anh cả xây nhà bằng bánh quy.','The oldest pig builds with cookies.','🧱','🍪'],[2,'Con bướm thổi bay nhà rơm.','A butterfly blows the straw house away.','🐺','🦋']]},
 {story:'vit-con-xau-xi', s:[['Vịt mẹ ấp một ổ trứng.','Mother Duck sits on her eggs.',0],['Vịt con một mình đi qua cánh đồng.','The duckling walks alone across a field.',3],['Bà cụ mang vịt con về sưởi ấm.','An old woman takes him home to warm up.',5],['Vịt con lớn lên thành thiên nga.','The duckling grows into a swan.',8]],
  m:[[0,'Vịt mẹ ấp một ổ khoai tây.','Mother Duck sits on potatoes.','🥚','🥔'],[3,'Vịt con lớn lên thành chim cánh cụt.','The duckling grows into a penguin.','🦢','🐧']]},
 {story:'kien-va-chau-chau', s:[['Kiến tha từng hạt lúa về tổ.','Ant carries grain home.',1],['Châu chấu ca hát cả ngày.','Grasshopper sings all day.',4],['Mùa đông tới, tuyết rơi.','Winter comes and snow falls.',5],['Kiến chia thức ăn cho bạn.','Ant shares food with her friend.',7]],
  m:[[0,'Kiến tha từng chiếc ô tô về tổ.','Ant carries cars home.','🌾','🚗'],[2,'Mùa đông tới, dâu tây rơi đầy trời.','Winter comes and strawberries fall.','❄️','🍓']]},
 {story:'co-be-toc-vang', s:[['Trên bàn có ba bát cháo.','There are three bowls of porridge.',3],['Cô bé ngồi gãy cái ghế nhỏ.','The girl breaks the little chair.',5],['Cô bé ngủ trên giường gấu con.','She sleeps in Baby Bear\'s bed.',6],['Ba chú gấu về nhà.','The three bears come home.',7]],
  m:[[0,'Trên bàn có ba chiếc giày.','There are three shoes on the table.','🥣','👞'],[3,'Ba chú chim cánh cụt về nhà.','Three penguins come home.','🐻','🐧']]},
 {story:'co-ga-mai-do', s:[['Gà mái nhặt được hạt lúa mì.','Red Hen finds some wheat seeds.',1],['Gà tự gieo hạt một mình.','She plants the seeds by herself.',3],['Gà nướng bánh mì thơm phức.','She bakes tasty bread.',7],['Các bạn chạy tới đòi ăn.','Her friends come running to eat.',8]],
  m:[[0,'Gà mái nhặt được viên kim cương.','Red Hen finds a diamond.','🌾','💎'],[2,'Gà nướng chiếc mũ thơm phức.','She bakes a tasty hat.','🍞','🎩']]},
 {story:'chuot-thanh-pho-chuot-dong-que', s:[['Chuột đồng quê mời bạn ăn ngô.','Country Mouse offers corn to his friend.',2],['Nhà thành phố có bánh và phô mai.','The city house has cake and cheese.',4],['Một chú mèo to xuất hiện.','A big cat appears.',6],['Chuột đồng quê về nhà ngủ ngon.','Country Mouse goes home and sleeps well.',9]],
  m:[[0,'Chuột đồng quê mời bạn ăn đàn ghi-ta.','Country Mouse offers a guitar to eat.','🌽','🎸'],[2,'Một chú ốc sên to xuất hiện.','A big snail appears.','🐈','🐌']]},
 {story:'cu-cai-khong-lo', s:[['Ông lão trồng củ cải.','Grandpa plants a turnip.',0],['Ông nhổ mãi, củ cải không lên.','Grandpa pulls, but the turnip stays.',2],['Chuột nhắt chạy tới giúp.','Little Mouse comes to help.',7],['Bà nấu nồi canh củ cải.','Grandma cooks turnip soup.',9]],
  m:[[2,'Khủng long chạy tới giúp.','A dinosaur comes to help.','🐭','🦖'],[3,'Bà làm bánh sinh nhật củ cải.','Grandma makes a turnip birthday cake.','🍲','🎂']]},
 {story:'co-be-lo-lem', s:[['Bà tiên biến bí ngô thành cỗ xe.','The fairy turns a pumpkin into a coach.',5],['Hoàng tử mời Lọ Lem khiêu vũ.','The prince asks Cinderella to dance.',7],['Lọ Lem đánh rơi chiếc giày.','Cinderella drops a shoe.',8],['Chiếc giày vừa khít chân Lọ Lem.','The shoe fits Cinderella.',9]],
  m:[[0,'Bà tiên biến quả dứa thành cỗ xe.','The fairy turns a pineapple into a coach.','🎃','🍍'],[2,'Lọ Lem đánh rơi quả chuối.','Cinderella drops a banana.','👠','🍌']]},
 {story:'hoang-tu-ech', s:[['Quả bóng vàng lăn xuống giếng.','The golden ball rolls into the well.',1],['Chú ếch nhảy lên hỏi chuyện.','A frog jumps up to talk.',2],['Ếch được ăn chung đĩa vàng.','The frog eats from the golden plate.',7],['Ếch biến thành hoàng tử.','The frog turns into a prince.',8]],
  m:[[0,'Quả dưa hấu lăn xuống giếng.','A watermelon rolls into the well.','⚽','🍉'],[1,'Con voi nhảy từ giếng lên hỏi chuyện.','An elephant jumps out of the well to talk.','🐸','🐘']]},
 {story:'nang-cong-chua-va-hat-dau', s:[['Đêm mưa, có tiếng gõ cửa.','One rainy night, there is a knock.',2],['Hoàng hậu đặt hạt đậu dưới giường.','The queen puts a pea under the bed.',4],['Bà chồng lên hai mươi tấm nệm.','She piles up twenty mattresses.',5],['Công chúa trở mình cả đêm.','The princess tosses all night.',6]],
  m:[[1,'Hoàng hậu đặt con voi dưới giường.','The queen puts an elephant under the bed.','🥜','🐘'],[2,'Bà chồng lên hai mươi cái bánh kẹp.','She piles up twenty hamburgers.','🛏️','🍔']]}
];
/* một lượt chơi = một truyện + một lỗi; id 'sang', hoặc 'cay-khe#1' */
function mixAll(){ const L=[]; MIX_REAL.forEach(x=>L.push({id:x.id, x, m:x.m[0]})); MIX_STORY.forEach(x=>x.m.forEach((m,i)=>L.push({id:x.story+'#'+i, x, m, story:x.story}))); return L; }
function mixPool(done=storyDone()){ return mixAll().filter(q=>!q.story || (done[q.story] && STORIES.some(s=>s.id===q.story))); }
/* tranh của câu k: {bg, pic:[[hình,x,y,cỡ]]}; wrong = vẽ bản nhầm */
function mixPic(q, k, wrong){
  const [, , b, e]=q.x.s[k]; let bg=b, pic;
  if(q.story){ const p=STORIES.find(s=>s.id===q.story).pages[b]; bg=p.bg; pic=p.pic.map(a=>[...a]); }
  else { const E=e.split(' '), n=E.length; pic=E.map((g,i)=>[g, n===1 ? 50 : 50+(i-(n-1)/2)*(n>3 ? 23 : 28), n>2 && i%2 ? 46 : 58, n>3 ? 1.45 : 1.75]); }
  if(wrong && k===q.m[0]){ const R=q.m[3].split(' '), W=q.m[4].split(' '); pic=pic.map(a=>{ const i=R.indexOf(a[0]); return i<0 ? a : [W[i], a[1], a[2], Math.max(1, a[3]||1), 1]; }); }
  return {bg, pic}; }
/* chọn chuyện kế: chuyện lâu chưa gặp trước; mầm non cứ 3 chuyện thì 2 chuyện đời thật, lớp lớn hơn thì 1 */
function mixNext(D, n){
  const P=mixPool(), seen=D.seen||[], st=P.filter(q=>q.story), lv=typeof levelNum==='function' ? levelNum() : 0;
  const wantStory=st.length && (lv<1 ? n%3===2 : n%3!==0), L=wantStory ? st : P.filter(q=>!q.story);
  const near=(D.last||[]), age=q=>seen.lastIndexOf(q.id), F=L.filter(q=>!q.story || !near.includes(q.story)), Q=F.length ? F : L, lo=Math.min(...Q.map(age));
  return pick(Q.filter(q=>age(q)<0 || (lo>=0 && age(q)<=lo+3))); }

GAMES.mixup = {ic:'🙃', vi:'Gấu kể nhầm', en:'Bear mixes it up', bg:'#f2a65a', mascot:false, bgm:false, start(stage){
  let dead=false, tok=0, nudged=false, q=null, phase='tell', at=-1, told=0, miss=0, cur=-1, idle=null;
  const D=Object.assign({n:0, seen:[], last:[]}, Mini.get('mixup', {})), save=()=>Mini.set('mixup', D), F=()=>window.__mixFast||1;
  const root=el('div','km'), top=el('div','km-top'), bear=el('div','km-bear','🐻'), line=el('div','km-line'), again=el('button','km-again','🔊'), board=el('div','km-board'), bar=el('div','km-bar'), btn=el('button','km-btn'), dots=el('div','km-dots');
  again.setAttribute('aria-label', tr('Nghe lại','Listen again')); top.append(bear, line, again); bar.append(btn); root.append(top, board, bar, dots); stage.appendChild(root);
  const tiles=[0,1,2,3].map(k=>{ const t=el('button','km-t'); t.onclick=()=>tapTile(k); board.appendChild(t); return t; });
  const wait=ms=>new Promise(r=>setTimeout(r, ms*F())), live=t=>!dead && t===tok;
  const speak=async(x, slow)=>{ if(slow) Learn.force=true; const g=Learn.noAgain; if(slow) Learn.noAgain=true; try{ await (F()<1 ? wait(400) : say(x)); } finally { if(slow){ Learn.force=false; Learn.noAgain=g; } } };
  const mood=c=>{ bear.classList.remove('laugh','tell'); if(c){ void bear.offsetWidth; bear.classList.add(c); } };
  const bad=()=>q.m[0], sent=(k, right)=>!right && k===bad() ? tr(q.m[1], q.m[2]) : tr(q.x.s[k][0], q.x.s[k][1]);
  function fit(){ tiles.forEach(t=>t.style.setProperty('--th', Math.min(t.clientHeight*1.45, t.clientWidth*.8)+'px')); }
  function draw(k, wrong){ const t=tiles[k], p=mixPic(q, k, wrong); t.className='km-t on'; t.innerHTML=''; t.style.backgroundImage=STORY_BG[p.bg]||STORY_BG.sky;
    p.pic.forEach(([e,x,y,s,w])=>{ const n=el('span','km-e'+(w ? ' w' : ''), e); n.style.left=x+'%'; n.style.top=y+'%'; n.style.setProperty('--k', Math.min(.52, .2*(s||1))); t.appendChild(n); });
    t.appendChild(el('span','km-no', k+1)); t.setAttribute('aria-label', tr('Tranh ','Picture ')+(k+1)); t.disabled=false; }
  const hush=k=>{ const t=tiles[k]; t.className='km-t'; t.innerHTML=''; t.style.backgroundImage=''; t.appendChild(el('span','km-no', k+1)); t.disabled=true; };
  const mark=k=>{ cur=k; tiles.forEach((t,i)=>t.classList.toggle('now', i===k)); };
  function setBtn(){ bar.innerHTML=''; bar.appendChild(btn); btn.className='km-btn'+(phase==='find' ? ' again' : ''); btn.innerHTML=phase==='find' ? '🔁 '+tr('Kể lại','Tell it again') : '🙃 '+tr('Nhầm rồi!','Mixed up!'); }
  function setDots(){ dots.innerHTML='📖'.repeat(D.n%3)+'<i>📖</i>'.repeat(3-D.n%3); dots.setAttribute('aria-label', tr(`Đã giúp Gấu ${D.n%3} trên 3 chuyện`,`${D.n%3} of 3 stories fixed`)); }
  function rest(){ clearTimeout(idle); if(phase!=='find' || F()<1) return; const t=tok; if(nudged) return; idle=setTimeout(()=>{ if(live(t) && phase==='find'){ nudged=true; reread(); } }, 14000); }
  /* mở một chuyện; from = kể tiếp từ câu nào (làm tiếp) */
  function open(id){
    tok++; clearTimeout(idle); q=mixPool().find(x=>x.id===id) || mixNext(D, D.n); phase='tell'; miss=0; nudged=false; told=0; at=-1;
    if(D.cur!==q.id){ D.cur=q.id; D.told=0; } save(); setBtn(); setDots(); mood('');
    tiles.forEach((t,k)=>k<D.told ? draw(k, true) : hush(k)); told=Math.min(D.told, 4); fit(); tell(told<4 ? told : 0, D.n%3===0 && !told); }
  async function tell(k, hello){
    const t=++tok; phase='tell'; setBtn(); clearTimeout(idle);
    if(hello){ const s=tr('Gấu kể chuyện đây. Chỗ nào Gấu kể nhầm thì con bấm nút nhé!','Here is my story. Tap the button when I mix something up!'); line.textContent=s; await speak(s); if(!live(t)) return; }
    for(; k<4; k++){ at=k; if(k>=told){ told=k+1; D.told=told; save(); draw(k, true); fit(); } mark(k); mood('tell'); const s=sent(k); line.textContent=s; await speak(s); if(!live(t)) return; await wait(900); if(!live(t)) return; }
    find(); }
  async function find(){
    const t=++tok; phase='find'; mark(-1); mood(''); setBtn(); const s=tr('Gấu kể nhầm một chỗ. Con chạm vào tranh đó nhé!','I mixed up one part. Tap that picture!'); line.textContent=s; await speak(s); if(!live(t)) return;
    if(miss>=2) return reread(); rest(); }
  async function reread(){
    const t=++tok; phase='find'; setBtn(); const k=bad(); if(miss>=3) tiles[k].classList.add('glow'); mark(k); const s=sent(k); line.textContent=s; await speak(s, true); if(!live(t)) return; mark(-1); rest(); }
  /* chưa đúng chỗ: nấc 1 nghe tiếp · nấc 2 kể riêng câu nhầm chậm hơn · nấc 3 tranh đó sáng lên */
  async function notHere(){
    const t=++tok, was=phase, k=at; miss++; sfx.tap(); mood(''); const s=tr('Câu này đúng rồi mà. Mình nghe tiếp nhé.','That part is right. Let\'s keep listening.'); line.textContent=s; await speak(s); if(!live(t)) return;
    if(was==='tell' && told<4) return tell(k+1); if(was==='tell') return find(); if(miss>=2) return reread(); rest(); }
  btn.onclick=()=>{ if(!q) return; if(phase==='find'){ sfx.tap(); tell(0); return; } if(phase!=='tell') return;
    if(at===bad() || at===bad()+1) return caught(); if(at>bad()){ sfx.tap(); return find(); } if(at<0){ sfx.tap(); return tell(0); } notHere(); };
  function tapTile(k){ if(phase==='fix' || phase==='done' || k>=told) return; if(k===bad()) caught(); else notHere(); }
  again.onclick=()=>{ if(!q || phase==='done') return; sfx.tap(); if(phase==='fix') return ask(); if(phase==='find') return reread0(); tell(Math.max(0, at)); };
  async function reread0(){ const t=++tok; const s=tr('Gấu kể nhầm một chỗ. Con chạm vào tranh đó nhé!','I mixed up one part. Tap that picture!'); line.textContent=s; await speak(s); if(live(t)) rest(); }
  function caught(){
    clearTimeout(idle); phase='fix'; sfx.good(); mark(bad()); tiles[bad()].classList.remove('glow'); tiles[bad()].classList.add('pick'); mood('laugh'); bar.innerHTML='';
    const [, , , R, W]=q.m, two=shuffle([[R,1],[W,0]]); two.forEach(([e,ok])=>{ const b=el('button','km-pick', e.replace(' ','')); b.__ok=!!ok; b.setAttribute('aria-label', ok ? sent(bad(), true) : sent(bad())); b.onclick=()=>choose(b, ok); bar.appendChild(b); }); ask(); }
  async function ask(){ const t=++tok, s=tr('Ơ, tớ nhầm! Thế đúng là gì nhỉ?','Oops, my mistake! What should it be?'); line.textContent=s; await speak(s); if(!live(t)) return; }
  async function choose(b, ok){
    if(phase!=='fix') return; const t=++tok;
    if(!ok){ sfx.tap(); miss++; b.classList.add('soft'); const s=tr('Hình này là chỗ tớ kể nhầm đấy. Con thử hình kia nhé!','That is my mixed-up picture. Try the other one!'); line.textContent=s; await speak(s); return; }
    phase='done'; const k=bad(), n0=miss; track(!n0, 'mixup:'+q.id, sent(k, true), q.m[3].split(' ')[0]); sfx.good(); burstAt(b, 12); b.classList.add('right'); bar.querySelectorAll('.km-pick').forEach(x=>{ x.disabled=true; });
    draw(k, false); tiles[k].classList.add('pick'); fit(); mark(k); mood('tell'); const s=sent(k, true); line.textContent=s; await speak(s); if(!live(t)) return;
    D.seen=(D.seen||[]).filter(x=>x!==q.id).concat(q.id).slice(-80); D.last=[q.story||''].concat(D.last||[]).slice(0,3); D.n++; D.cur=null; D.told=0; save(); if(typeof addStar==='function') addStar(); setDots();
    if(D.n%3===0){ dots.innerHTML='📖📖📖'; if(typeof markToday==='function') markToday('mixup'); const w=tr('Con giúp Gấu kể đúng ba chuyện rồi! Mình kể tiếp nhé.','You helped me fix three stories! Let\'s tell more.'); mood('laugh'); line.textContent=w; confetti(); await speak(w); }
    else { const w=praise(n0 ? 'retry' : 'now'); mood('laugh'); await speak(w); }
    if(!live(t)) return; await wait(D.n%3===0 ? 2500 : 900); if(live(t)) open(null); }
  const onR=()=>fit(); window.addEventListener('resize', onR);
  stage.__km={q:()=>q, phase:()=>phase, at:()=>at, miss:()=>miss, D, open, tiles};
  open(D.cur);
  return ()=>{ dead=true; tok++; clearTimeout(idle); Learn.force=false; window.removeEventListener('resize', onR); stopSpeech(); stage.__km=null; };
}};
