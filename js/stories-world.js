'use strict';
/* Truyện: world */
(()=>{
STORIES.push(
{id:'tho-va-rua', ic:'🐢', vi:'Thỏ và Rùa', en:'The Tortoise and the Hare', color:'#4db6ac',
 pages:[
  {bg:'field', pic:[['🐇',30,60,1.4],['🐢',65,68,1.2],['🌳',88,45,2]], vi:'Ngày xưa, có một chú thỏ chạy rất nhanh. Chú hay chê bác rùa đi chậm.', en:'Once upon a time, there was a very fast hare. He often teased the tortoise for being slow.'},
  {bg:'field', pic:[['🐇',30,60,1.4],['🐢',65,68,1.2],['💬',75,35,1]], vi:'Bác rùa mỉm cười nói: Mình thi chạy nhé! Thỏ cười to: Được thôi!', en:'The tortoise smiled and said: Let us have a race! The hare laughed: All right!'},
  {bg:'field', pic:[['🐇',25,60,1.3],['🐢',45,68,1.1],['🦉',75,35,1],['🚩',90,60,1.2]], vi:'Bác cú làm trọng tài. Đích đến là lá cờ đỏ trên đồi.', en:'The owl was the judge. The finish line was the red flag on the hill.'},
  {bg:'field', pic:[['🐇',70,55,1.4],['🐢',20,68,1.1],['💨',55,58,1]], vi:'Bắt đầu! Thỏ phóng vụt đi như gió. Rùa bò từng bước, từng bước.', en:'Go! The hare dashed off like the wind. The tortoise crawled step by step.'},
  {bg:'field', pic:[['🐇',65,62,1.3],['🌳',75,40,2.2],['💤',72,40,0.9]], vi:'Thỏ quay lại nhìn, chẳng thấy rùa đâu. Thỏ nghĩ: Mình ngủ một chút cũng được!', en:'The hare looked back and could not see the tortoise. He thought: I can take a little nap!'},
  {bg:'field', pic:[['🐢',35,68,1.2],['🌸',20,75,0.8],['☀️',85,15,1.2]], vi:'Rùa vẫn đi đều đều. Rùa không dừng lại, không bỏ cuộc.', en:'The tortoise kept walking steadily. He did not stop, and he did not give up.'},
  {bg:'field', pic:[['🐢',45,68,1.2],['🐇',70,62,1.3],['💤',68,42,0.9],['🌳',80,40,2.2]], vi:'Rùa đi ngang qua chỗ thỏ đang ngủ say. Rùa cứ thế đi tiếp.', en:'The tortoise passed the hare, who was fast asleep. He just kept on going.'},
  {bg:'field', pic:[['🐢',75,65,1.2],['🚩',88,55,1.3],['🦉',60,35,1]], vi:'Rùa sắp tới lá cờ đỏ rồi! Các bạn reo hò cổ vũ rùa.', en:'The tortoise was almost at the red flag! Everyone cheered for him.'},
  {bg:'field', pic:[['🐇',25,58,1.3],['❗',25,35,0.9],['🐢',80,65,1.2],['🚩',90,55,1.3]], vi:'Thỏ giật mình thức dậy và chạy thật nhanh. Nhưng rùa đã về đích trước!', en:'The hare woke up with a start and ran very fast. But the tortoise had already won!'},
  {bg:'field', pic:[['🐇',35,60,1.3],['🐢',60,66,1.2],['🤝',48,40,1]], vi:'Thỏ xấu hổ xin lỗi rùa. Từ đó, thỏ không chê ai nữa.', en:'The hare felt sorry and apologized to the tortoise. From then on, he never teased anyone again.'},
  {bg:'field', pic:[['🐢',40,62,1.4],['⭐',60,35,1],['🐇',70,60,1.2]], vi:'Bé nhớ nhé: Chậm mà chăm chỉ, không bỏ cuộc thì sẽ thành công!', en:'Remember: Slow and steady, never giving up, wins the race!'}
 ]},

{id:'su-tu-va-chuot', ic:'🦁', vi:'Sư tử và chuột', en:'The Lion and the Mouse', color:'#ffb74d',
 pages:[
  {bg:'forest', pic:[['🦁',35,60,2],['💤',45,30,1],['🌳',85,45,2.2]], vi:'Trong rừng, có một chú sư tử to lớn đang ngủ trưa.', en:'In the forest, a big lion was taking a nap.'},
  {bg:'forest', pic:[['🦁',35,60,2],['🐭',60,72,0.8],['🌳',85,45,2.2]], vi:'Một chú chuột nhắt chạy chơi, lỡ chạy qua mũi sư tử.', en:'A little mouse was playing and ran across the lion\'s nose by mistake.'},
  {bg:'forest', pic:[['🦁',35,58,2],['🐾',52,62,0.8],['🐭',62,62,0.8]], vi:'Sư tử thức dậy, lấy chân giữ chuột lại. Chuột run run sợ hãi.', en:'The lion woke up and held the mouse with his paw. The mouse trembled with fear.'},
  {bg:'forest', pic:[['🦁',35,58,2],['🐭',62,65,0.8],['🙏',62,42,0.8]], vi:'Chuột xin: Bác tha cho cháu nhé! Mai sau cháu sẽ giúp bác.', en:'The mouse begged: Please let me go! One day I will help you.'},
  {bg:'forest', pic:[['🦁',35,58,2],['😄',35,28,0.8],['🐭',75,72,0.8]], vi:'Sư tử bật cười: Chuột bé thế mà giúp được ta sao? Rồi sư tử thả chuột đi.', en:'The lion laughed: How can a tiny mouse help me? Then he let the mouse go.'},
  {bg:'forest', pic:[['🦁',45,60,2],['🕸️',45,55,2.5],['🌲',85,45,2]], vi:'Mấy hôm sau, sư tử bị mắc vào một cái lưới lớn. Sư tử không ra được.', en:'A few days later, the lion got caught in a big net. He could not get out.'},
  {bg:'forest', pic:[['🦁',40,60,2],['🕸️',40,55,2.5],['📢',62,35,0.9]], vi:'Sư tử gầm lên gọi cứu. Chuột nghe thấy liền chạy tới.', en:'The lion roared for help. The mouse heard him and came running.'},
  {bg:'forest', pic:[['🦁',40,60,2],['🕸️',40,55,2.5],['🐭',65,72,0.9]], vi:'Chuột dùng răng nhỏ gặm, gặm, gặm từng sợi dây.', en:'The mouse used his little teeth to nibble, nibble, nibble each rope.'},
  {bg:'forest', pic:[['🦁',35,58,2],['🐭',65,70,0.9],['✨',50,30,1]], vi:'Chẳng bao lâu, lưới rách ra. Sư tử được tự do rồi!', en:'Soon the net tore open. The lion was free!'},
  {bg:'forest', pic:[['🦁',35,58,2],['🐭',60,65,0.9],['❤️',48,30,1]], vi:'Sư tử cảm ơn chuột. Từ đó, hai bạn trở thành đôi bạn thân.', en:'The lion thanked the mouse. From then on, they were best friends.'},
  {bg:'forest', pic:[['🐭',35,65,1.2],['🦁',65,58,1.8],['⭐',50,25,1]], vi:'Bé nhớ nhé: Bạn nhỏ bé cũng có thể giúp được người khác. Hãy tốt bụng với mọi người!', en:'Remember: Even a small friend can help others. Be kind to everyone!'}
 ]},

{id:'cao-va-qua', ic:'🦊', vi:'Cáo và quạ', en:'The Fox and the Crow', color:'#ff8a65',
 pages:[
  {bg:'forest', pic:[['🐦',65,35,1.1],['🌳',68,50,2.5],['🧀',72,40,0.6]], vi:'Một hôm, chị quạ tìm được một miếng phô mai thơm ngon.', en:'One day, a crow found a tasty piece of cheese.'},
  {bg:'forest', pic:[['🐦',65,35,1.1],['🧀',72,40,0.6],['🌳',68,50,2.5]], vi:'Quạ bay lên cành cây cao. Quạ định ngồi ăn một mình.', en:'The crow flew up to a high branch. She wanted to eat it all by herself.'},
  {bg:'forest', pic:[['🦊',25,68,1.4],['🐦',65,35,1.1],['🧀',72,40,0.6],['🌳',68,50,2.5]], vi:'Bác cáo đi ngang qua, ngửi thấy mùi phô mai. Cáo rất muốn có miếng phô mai đó.', en:'A fox walked by and smelled the cheese. He really wanted that cheese.'},
  {bg:'forest', pic:[['🦊',25,68,1.4],['💬',35,42,0.9],['🐦',65,35,1.1],['🧀',72,40,0.6]], vi:'Cáo nói ngọt ngào: Chị quạ ơi, lông chị đẹp quá! Chắc giọng chị cũng hay lắm!', en:'The fox said sweetly: Dear crow, your feathers are so beautiful! Your voice must be lovely too!'},
  {bg:'forest', pic:[['🦊',25,68,1.4],['🐦',65,35,1.1],['🧀',72,40,0.6],['😊',75,22,0.7]], vi:'Quạ nghe khen thì thích lắm. Quạ ngẩng đầu lên, muốn hát cho cáo nghe.', en:'The crow loved the praise. She lifted her head to sing for the fox.'},
  {bg:'forest', pic:[['🐦',65,35,1.1],['🎵',78,25,0.9],['🧀',55,55,0.6],['🦊',25,68,1.4]], vi:'Quạ vừa kêu: Quạ, quạ! Miếng phô mai liền rơi xuống đất.', en:'As soon as the crow cawed, the cheese fell to the ground.'},
  {bg:'forest', pic:[['🦊',35,68,1.4],['🧀',45,72,0.6],['🐦',65,35,1.1]], vi:'Cáo nhanh chân chụp lấy miếng phô mai. Cáo cười rồi chạy đi mất.', en:'The fox quickly grabbed the cheese. He laughed and ran away.'},
  {bg:'forest', pic:[['🐦',65,35,1.2],['💧',72,30,0.6],['🌳',68,50,2.5]], vi:'Quạ buồn lắm. Quạ hiểu ra: cáo khen mình chỉ để lấy phô mai thôi.', en:'The crow was very sad. She understood that the fox praised her only to get the cheese.'},
  {bg:'forest', pic:[['🐦',50,40,1.3],['💡',62,25,0.8],['🌳',30,50,2]], vi:'Từ đó, quạ biết suy nghĩ trước khi tin lời khen ngọt ngào.', en:'From then on, the crow learned to think before believing sweet words.'},
  {bg:'forest', pic:[['🐦',40,45,1.3],['⭐',60,30,1]], vi:'Bé nhớ nhé: Đừng vội tin những lời khen quá ngọt. Hãy suy nghĩ thật kỹ!', en:'Remember: Do not rush to believe words that are too sweet. Think carefully!'}
 ]},

{id:'ba-chu-heo-con', ic:'🐷', vi:'Ba chú heo con', en:'The Three Little Pigs', color:'#f48fb1',
 pages:[
  {bg:'home', pic:[['🐷',25,65,1.2],['🐷',50,65,1.2],['🐷',75,65,1.2]], vi:'Ngày xưa, có ba chú heo con. Ba anh em lớn rồi, muốn tự xây nhà riêng.', en:'Once upon a time, there were three little pigs. They grew up and wanted to build their own houses.'},
  {bg:'field', pic:[['🐷',30,65,1.2],['🌾',60,62,1.6],['🏠',80,55,1.3]], vi:'Heo út xây nhà bằng rơm. Xây nhanh xong để đi chơi!', en:'The youngest pig built a house of straw. He finished fast so he could go and play!'},
  {bg:'forest', pic:[['🐷',30,65,1.2],['🌲',55,50,1.6],['🏠',80,55,1.3]], vi:'Heo anh thứ hai xây nhà bằng gỗ. Cũng nhanh xong để đi chơi!', en:'The second pig built a house of sticks. He also finished fast so he could play!'},
  {bg:'garden', pic:[['🐷',25,65,1.2],['🧱',50,68,1.2],['🏡',78,52,1.6]], vi:'Heo anh cả xây nhà bằng gạch. Anh làm chăm chỉ, chậm mà chắc.', en:'The oldest pig built a house of bricks. He worked hard, slowly and carefully.'},
  {bg:'field', pic:[['🐺',22,62,1.4],['💨',45,55,1.2],['🏠',75,55,1.4],['🐷',90,70,0.9]], vi:'Một hôm, chó sói tới. Sói thổi phù một cái, nhà rơm bay mất!', en:'One day, a wolf came. He huffed and puffed, and the straw house blew away!'},
  {bg:'forest', pic:[['🐷',55,65,1.1],['🐷',75,65,1.1],['🏠',70,52,1.5],['🐺',20,62,1.4]], vi:'Heo út chạy sang nhà anh thứ hai. Sói thổi phù phù, nhà gỗ cũng đổ!', en:'The youngest pig ran to his brother\'s house. The wolf huffed and puffed, and the stick house fell down too!'},
  {bg:'garden', pic:[['🐷',62,66,1],['🐷',76,66,1],['🐷',90,66,1],['🏡',75,48,2]], vi:'Hai chú heo chạy sang nhà gạch của anh cả. Anh cả mở cửa đón hai em.', en:'The two pigs ran to their big brother\'s brick house. He opened the door for them.'},
  {bg:'garden', pic:[['🐺',22,60,1.4],['💨',40,55,1.2],['🏡',72,50,2]], vi:'Sói thổi phù phù, thổi mãi, thổi mãi. Nhưng nhà gạch vẫn đứng vững!', en:'The wolf huffed and puffed, again and again. But the brick house stood strong!'},
  {bg:'garden', pic:[['🐺',15,62,1.2],['💨',28,62,0.9],['🏡',72,50,2],['🐷',72,75,0.9]], vi:'Sói mệt quá, thở hổn hển. Sói bỏ chạy vào rừng, không bao giờ quay lại.', en:'The wolf was so tired and out of breath. He ran off into the forest and never came back.'},
  {bg:'home', pic:[['🐷',30,65,1.2],['🐷',50,65,1.2],['🐷',70,65,1.2],['🎉',50,30,1]], vi:'Ba anh em heo vui vẻ sống cùng nhau trong ngôi nhà gạch.', en:'The three pigs lived happily together in the brick house.'},
  {bg:'garden', pic:[['🐷',40,65,1.3],['🧱',60,70,1],['⭐',55,30,1]], vi:'Bé nhớ nhé: Làm việc gì cũng phải chăm chỉ và cẩn thận!', en:'Remember: Whatever you do, work hard and do it carefully!'}
 ]},

{id:'vit-con-xau-xi', ic:'🦢', vi:'Vịt con xấu xí', en:'The Ugly Duckling', color:'#81d4fa',
 pages:[
  {bg:'river', pic:[['🦆',30,62,1.3],['🥚',55,72,0.7],['🥚',65,72,0.7],['🥚',75,72,0.9]], vi:'Bên bờ ao, vịt mẹ ấp một ổ trứng. Có một quả trứng to hơn hẳn.', en:'By the pond, a mother duck sat on her eggs. One egg was much bigger than the others.'},
  {bg:'river', pic:[['🦆',25,62,1.3],['🐥',50,72,0.8],['🐥',60,72,0.8],['🐤',78,70,1.1]], vi:'Trứng nở ra những chú vịt con vàng xinh. Nhưng chú cuối cùng lại to và xám.', en:'The eggs hatched into pretty yellow ducklings. But the last one was big and grey.'},
  {bg:'river', pic:[['🐥',30,70,0.8],['🐥',42,70,0.8],['🐤',75,70,1.1],['💧',82,58,0.6]], vi:'Các bạn chê chú xấu xí, không cho chơi cùng. Chú vịt con buồn lắm.', en:'The others called him ugly and would not play with him. The duckling was very sad.'},
  {bg:'field', pic:[['🐤',50,70,1.1],['🌾',25,65,1.4],['🌾',80,65,1.4]], vi:'Chú bỏ đi thật xa, một mình đi qua cánh đồng.', en:'He went far away, all alone across the fields.'},
  {bg:'night', pic:[['🐤',50,72,1],['❄️',30,25,0.8],['❄️',70,35,0.8],['🌙',85,15,1]], vi:'Mùa đông tới, trời lạnh lắm. Chú vịt con nằm co ro dưới bụi cỏ.', en:'Winter came, and it was very cold. The duckling curled up under the bushes.'},
  {bg:'home', pic:[['👵',30,55,1.6],['🐤',55,72,1],['🏠',80,50,1.6]], vi:'Một bà cụ tốt bụng mang chú về nhà sưởi ấm. Chú chờ mùa xuân tới.', en:'A kind old woman took him home to keep warm. He waited for spring.'},
  {bg:'river', pic:[['🐤',25,70,1],['🌸',15,55,0.8],['☀️',85,15,1.2]], vi:'Mùa xuân về, nắng ấm áp. Chú vịt con đã lớn lên nhiều.', en:'Spring came, and the sun was warm. The duckling had grown a lot.'},
  {bg:'river', pic:[['🐤',22,70,1],['🦢',60,62,1.3],['🦢',80,62,1.3]], vi:'Chú thấy những chú chim thiên nga trắng thật đẹp đang bơi trên hồ.', en:'He saw some beautiful white swans swimming on the lake.'},
  {bg:'river', pic:[['🦢',40,65,1.4],['💧',40,82,1.4],['✨',55,40,0.9]], vi:'Chú cúi xuống nhìn mặt nước. Ôi! Chú là một con thiên nga trắng xinh đẹp!', en:'He looked down into the water. Oh! He was a beautiful white swan!'},
  {bg:'river', pic:[['🦢',35,62,1.4],['🦢',60,62,1.3],['🦢',80,62,1.3],['❤️',58,30,0.9]], vi:'Đàn thiên nga vui vẻ đón chú vào nhà. Chú hạnh phúc quá!', en:'The swans happily welcomed him into their family. He was so happy!'},
  {bg:'river', pic:[['🦢',45,62,1.5],['⭐',65,30,1]], vi:'Bé nhớ nhé: Mỗi bạn đều đặc biệt. Đừng chê bạn khác nhé!', en:'Remember: Everyone is special. Never make fun of others!'}
 ]},

{id:'kien-va-chau-chau', ic:'🐜', vi:'Kiến và châu chấu', en:'The Ant and the Grasshopper', color:'#aed581',
 pages:[
  {bg:'field', pic:[['☀️',85,15,1.3],['🐜',30,72,0.9],['🦗',65,60,1.2]], vi:'Mùa hè nắng ấm. Bạn kiến và bạn châu chấu sống trên cánh đồng.', en:'Summer was warm and sunny. An ant and a grasshopper lived in the field.'},
  {bg:'field', pic:[['🐜',30,72,0.9],['🌾',45,65,1.2],['🦗',72,60,1.2],['🎵',82,40,0.9]], vi:'Kiến chăm chỉ tha từng hạt lúa về tổ. Còn châu chấu thì ca hát cả ngày.', en:'The ant worked hard, carrying grains home. The grasshopper sang all day long.'},
  {bg:'field', pic:[['🐜',30,72,0.9],['🦗',70,60,1.2],['💬',78,38,0.9]], vi:'Châu chấu gọi: Kiến ơi, nghỉ chơi với tớ đi! Trời đẹp thế này cơ mà!', en:'The grasshopper called: Ant, come and play with me! The weather is so nice!'},
  {bg:'field', pic:[['🐜',30,72,0.9],['💬',38,50,0.9],['🦗',70,60,1.2]], vi:'Kiến đáp: Tớ phải để dành thức ăn cho mùa đông. Bạn cũng nên làm đi!', en:'The ant answered: I must save food for winter. You should do it too!'},
  {bg:'field', pic:[['🦗',60,60,1.2],['🎵',72,40,0.9],['😄',60,40,0.7]], vi:'Châu chấu cười: Mùa đông còn lâu mà! Rồi châu chấu lại ca hát tiếp.', en:'The grasshopper laughed: Winter is still far away! Then he kept on singing.'},
  {bg:'night', pic:[['❄️',25,25,1],['❄️',70,20,0.9],['🦗',55,70,1.1],['💧',63,58,0.6]], vi:'Rồi mùa đông lạnh giá tới. Tuyết rơi trắng xóa. Châu chấu đói và lạnh quá.', en:'Then cold winter came. White snow fell everywhere. The grasshopper was hungry and cold.'},
  {bg:'home', pic:[['🦗',30,62,1.1],['🚪',55,55,1.5],['🐜',70,70,0.9]], vi:'Châu chấu gõ cửa nhà kiến. Châu chấu xin: Kiến ơi, cho tớ chút gì ăn nhé!', en:'The grasshopper knocked on the ant\'s door. He asked: Ant, may I have something to eat?'},
  {bg:'home', pic:[['🐜',35,68,1],['🍞',50,72,0.8],['🦗',70,62,1.1],['❤️',52,40,0.8]], vi:'Kiến tốt bụng mời châu chấu vào nhà. Kiến chia thức ăn cho bạn.', en:'The kind ant invited the grasshopper in. She shared her food with him.'},
  {bg:'home', pic:[['🐜',35,68,1],['🦗',65,62,1.1],['🙏',65,38,0.8]], vi:'Châu chấu cảm ơn kiến. Châu chấu hứa: Mùa hè tới, tớ sẽ chăm chỉ làm việc!', en:'The grasshopper thanked the ant. He promised: Next summer, I will work hard!'},
  {bg:'home', pic:[['🐜',35,68,1],['🦗',65,62,1.1],['🎵',50,35,1]], vi:'Cả mùa đông, châu chấu hát cho kiến nghe. Hai bạn vui vẻ bên nhau.', en:'All winter long, the grasshopper sang for the ant. The two friends were happy together.'},
  {bg:'field', pic:[['🐜',35,70,1.1],['🦗',62,62,1.2],['⭐',50,28,1]], vi:'Bé nhớ nhé: Hãy chăm chỉ chuẩn bị trước, và luôn biết chia sẻ với bạn bè!', en:'Remember: Work hard and prepare ahead, and always share with your friends!'}
 ]}
);
})();
