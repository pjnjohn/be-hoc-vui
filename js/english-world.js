'use strict';
/* =========================================================
   🌍 THẾ GIỚI TIẾNG ANH (bản 181) – một nơi trên bản đồ, ba cửa dùng chung kho chủ đề EN_TOPICS
   🎧 Nghe: truyện chữ sáng theo giọng (js/stories.js) + chant có bạn nhảy làm động tác theo phách
   🎮 Chơi: "Bạn nói nhầm" (bé dạy lại bạn đồng hành) + trò Tiếng Anh đã có
   🎤 Nói: thẻ Bé nói tiếng Anh của Studio với từ của chủ đề
   Không chấm điểm, không chuỗi, không phạt. Sổ từ đã gặp (EnSeen) chỉ có số đếm, chỉ bố mẹ xem.
   Nội dung truyện/chant: AI viết, kiểm bằng tools/en_check.mjs (CEFR-J), chủ dự án duyệt. Emoji ≤ Unicode 12.
   Thêm chủ đề: thêm một mục vào EN_TOPICS (từ phải có trong EN_RAW để có IPA và nghĩa; từ mới thì chạy tools/ipa_us.mjs), chạy tools/en_check.mjs, đưa chủ dự án duyệt.
   Không có tệp giọng: mọi câu đọc bằng giọng AI Piper trong máy (bản 180).
   ========================================================= */
/* từ: [hình, từ, cụm cho câu "This is …"/"These are …", số nhiều] – hình là emoji, hoặc '#màu' cho chủ đề màu */
const EN_TOPICS = [
  { id:'animals', ic:'🐶', vi:'Con vật', en:'Animals', lvl:'mn', c:'#f6c98a', from:'g1-animals',
    words:[['🐱','cat','a cat',0,['🐾','Vuốt râu mèo','Cat whiskers']],['🐶','dog','a dog',0,['🐕','Vẫy đuôi','Wag your tail']],['🦆','duck','a duck',0,['🦆','Vỗ cánh','Flap your wings']],['🐟','fish','a fish',0,['🌊','Tay bơi như cá','Swim like a fish']],
           ['🐮','cow','a cow',0,['🐂','Làm sừng bò','Cow horns']],['🐷','pig','a pig',0,['🐽','Đẩy mũi heo','Push up your nose']],['🐸','frog','a frog',0,'bounce'],['🐦','bird','a bird',0,['🕊️','Tay bay như chim','Fly like a bird']]],
    story:{ id:'enw-animals', ic:'🐾', vi:'Mình thấy các con vật', en:'I See Animals', color:'#f6c98a',
      tips:[[1,'Hỏi con: “Con chỉ cho mẹ con chó đâu? Tiếng Anh gọi là gì nhỉ?”'],[4,'Bố mẹ cố tình nói sai: “Con này là con mèo, đúng không con?” – để con sửa “frog!”']],
      pages:[
        ['garden',[['🐱',50,62,1.9]],'Mình thấy một con mèo. Meo meo!','I see a cat. Meow!'],
        ['garden',[['🐶',50,62,1.9]],'Mình thấy một con chó. Gâu gâu!','I see a dog. Woof!'],
        ['river', [['🦆',50,60,1.9]],'Mình thấy một con vịt. Cạp cạp!','I see a duck. Quack!'],
        ['mountain',[['🐮',50,62,1.9]],'Mình thấy một con bò. Ò ò!','I see a cow. Moo!'],
        ['river', [['🐸',50,64,1.9]],'Mình thấy một con ếch. Ộp ộp!','I see a frog. Ribbit!'],
        ['garden',[['🐱',20,66,1.1],['🐶',38,66,1.1],['🦆',56,66,1.1],['🐮',74,62,1.1],['🐸',90,70,0.9]],'Mèo, chó, vịt, bò, ếch. Mình yêu các con vật!','Cat, dog, duck, cow, frog. I love animals!']
      ] },
    chant:{ vi:'Con vật kêu', en:'Animal sounds', lines:[
      ['Cat, cat, meow, meow!','Mèo ơi, meo meo!','clap'],
      ['Dog, dog, woof, woof!','Chó ơi, gâu gâu!','stomp'],
      ['Duck, duck, quack, quack!','Vịt ơi, cạp cạp!','wave'],
      ['Frog, frog, jump, jump!','Ếch ơi, nhảy nhảy!','bounce'] ] } },
  { id:'colors', ic:'🎨', vi:'Màu sắc', en:'Colors', lvl:'mn', c:'#c6b6f0', from:'g1-colours',
    words:[['#e53935','red','red',0,['🍎','Chỉ quả táo','Point to an apple']],['#1e88e5','blue','blue',0,['🌊','Tay sóng biển','Make waves']],['#fdd835','yellow','yellow',0,['☀️','Tay mặt trời','Make a sun']],['#43a047','green','green',0,['🌳','Tay làm cây','Be a tree']],
           ['#fb8c00','orange','orange',0,['🍊','Ôm quả cam tròn','Hold a round orange']],['#f48fb1','pink','pink',0,['🌸','Tay nở hoa','Bloom like a flower']],['#8e24aa','purple','purple',0,['🍇','Hái chùm nho','Pick some grapes']]],
    story:{ id:'enw-colors', ic:'🌈', vi:'Màu của mình', en:'My Colors', color:'#c6b6f0',
      tips:[[0,'Hỏi con: “Trong nhà mình có gì màu đỏ? Con chỉ cho mẹ xem!”'],[3,'Bố mẹ cố tình nói sai: “Con cá này màu đỏ, đúng không con?” – để con sửa “blue!”']],
      pages:[
        ['garden',[['🍎',50,60,1.9]],'Mình thấy một quả táo màu đỏ. Đỏ!','I see a red apple. Red!'],
        ['home',  [['🍌',50,60,1.9]],'Mình thấy một quả chuối màu vàng. Vàng!','I see a yellow banana. Yellow!'],
        ['garden',[['🐸',50,64,1.9]],'Mình thấy một con ếch màu xanh lá. Xanh lá!','I see a green frog. Green!'],
        ['sea',   [['🐟',50,66,1.9]],'Mình thấy một con cá màu xanh dương. Xanh dương!','I see a blue fish. Blue!'],
        ['garden',[['🐷',50,62,1.9]],'Mình thấy một con heo màu hồng. Hồng!','I see a pink pig. Pink!'],
        ['garden',[['🍎',18,64,1],['🍌',36,64,1],['🐸',54,66,1],['🐟',72,66,1],['🐷',88,64,1]],'Đỏ, vàng, xanh lá, xanh dương, hồng. Mình yêu màu sắc!','Red, yellow, green, blue, pink. I love colors!']
      ] },
    chant:{ vi:'Màu ơi màu', en:'Color chant', lines:[
      ['Red and blue, red and blue,','Đỏ và xanh dương, đỏ và xanh dương,','clap'],
      ['Yellow, green, and orange too!','Vàng, xanh lá, và cả cam nữa!','wave'],
      ['Pink and purple, look at me!','Hồng và tím, nhìn mình này!','raise'],
      ['Colors, colors, one, two, three!','Màu ơi màu, một, hai, ba!','stomp'] ] } },
  { id:'body', ic:'🙂', vi:'Từ đầu tới chân', en:'Head to toes', lvl:'mn', c:'#9fd8c4',
    words:[['🙂','head','my head',0,['🙆','Hai tay chạm đầu','Touch your head']],['👀','eyes','my eyes',1,['👀','Chỉ vào mắt','Point to your eyes']],['👂','ears','my ears',1,['👂','Kéo nhẹ tai','Touch your ears']],['👃','nose','my nose',0,['👃','Chạm mũi','Touch your nose']],
           ['👄','mouth','my mouth',0,['😮','Há miệng to','Open wide']],['👐','hands','my hands',1,'clap'],['🦶','feet','my feet',1,'stomp']],
    story:{ id:'enw-body', ic:'🧒', vi:'Đây là mình', en:'This Is Me', color:'#9fd8c4',
      tips:[[3,'Chơi chỉ nhanh: bố mẹ nói “nose”, con chạm mũi; bố mẹ nói “ears”, con chạm tai.'],[5,'Bố mẹ cố tình nói sai: chỉ vào tay mình và nói “feet!” – để con sửa “hands!”']],
      pages:[
        ['home',[['🙂',50,58,2]],'Đây là cái đầu của mình.','This is my head.'],
        ['home',[['👀',50,58,2]],'Đây là đôi mắt của mình. Mình nhìn!','These are my eyes. I see!'],
        ['home',[['👂',50,58,2]],'Đây là đôi tai của mình. Mình nghe!','These are my ears. I hear!'],
        ['home',[['👃',50,58,2]],'Đây là cái mũi của mình.','This is my nose.'],
        ['home',[['👄',50,58,2]],'Đây là cái miệng của mình. Mình ăn!','This is my mouth. I eat!'],
        ['garden',[['👐',50,58,2]],'Đây là đôi tay của mình. Vỗ tay, vỗ tay!','These are my hands. Clap, clap!']
      ] },
    chant:{ vi:'Vỗ tay, dậm chân', en:'Clap your hands', lines:[
      ['Clap, clap, clap your hands,','Vỗ, vỗ, vỗ tay nào,','clap'],
      ['Stamp, stamp, stamp your feet,','Dậm, dậm, dậm chân nào,','stomp'],
      ['Shake, shake, shake your hands,','Lắc, lắc, lắc tay nào,','shake'],
      ['Pat, pat, pat your head!','Vỗ, vỗ, vỗ đầu nào!',['🙆','Vỗ đầu','Pat your head']] ] } },
  /* ===== LỚP 1 – HỌC KỲ 1 (bản 182): nghe và nói, chưa có chữ cái. Tên chủ đề do app đặt – màn của bé KHÔNG hiện tên/số Unit sách (ref chỉ ở khu bố mẹ).
     frame = khung câu một chỗ trống (bé chạm hình để điền), slip = cáo nói nhầm [hình đúng, câu nhầm], recycle = chủ đề trước để ôn ===== */
  { id:'g1-hello', ic:'👋', vi:'Chào nhau nào', en:'Hello, friends!', lvl:1, term:1, c:'#ffd59e',
    words:[['👋','hello','Hello!',0,'wave'],['🙋','hi','Hi!',0,'raise'],['🚶','goodbye','Goodbye!',0,'wave'],['🙏','thank you','Thank you!',0,['🙏','Chắp tay','Hands together']],
           ['👍','yes','Yes!',0,['👍','Gật đầu','Nod your head']],['🙅','no','No!',0,['🙅','Lắc đầu','Shake your head']],['👦','boy','a boy',0,['👦','Chỉ bạn trai','Point to a boy']],['👧','girl','a girl',0,['👧','Chỉ bạn gái','Point to a girl']]],
    patterns:['Hi, I\'m Nam.','Goodbye, Mai.'], frame:{q:'Are you a boy or a girl?', s:'I\'m a ___.', fill:['boy','girl']},
    slip:['👋','Goodbye!'], ref:{gs:[1], ss:['Getting Started']}, recycle:[],
    story:{ id:'enw-g1-hello', rep:"Hi, I'm", ic:'🐻', vi:'Bạn mới của Gấu', en:'Bear\'s New Friends', color:'#ffd59e',
      tips:[[1,'Hỏi con: “Con là boy hay girl?” rồi chào con: “Hi, I\'m Mẹ!”'],[5,'Bố mẹ vẫy tay lúc đi ngủ mà cố tình nói “Hello!” – để con sửa “Goodbye!”']],
      pages:[
        ['garden',[['🐻',50,62,1.9]],'Xin chào, mình là Gấu.','Hello, I\'m Bear.'],
        ['garden',[['🐻',28,64,1.2],['👦',68,62,1.6]],'Chào bạn, mình là Nam.','Hi, I\'m Nam.'],
        ['garden',[['🐻',28,64,1.2],['👧',68,62,1.6]],'Chào bạn, mình là Mai.','Hi, I\'m Mai.'],
        ['garden',[['🐻',28,64,1.2],['🐰',68,64,1.6]],'Chào bạn, mình là Thỏ.','Hi, I\'m Bunny.'],
        ['garden',[['👦',20,64,1.1],['👧',40,64,1.1],['🐰',60,66,1.1],['🐻',80,64,1.2]],'Cảm ơn các bạn nhé!','Thank you, friends!'],
        ['night',[['🐻',50,62,1.6],['👋',72,40,1]],'Tạm biệt các bạn!','Goodbye, friends!']
      ] },
    chant:{ vi:'Chào nhau', en:'Hello song', lines:[
      ['Hello, hello, hi, hi, hi!','Xin chào, xin chào, chào, chào, chào!','wave'],
      ['Hello, friends, hi, hi, hi!','Chào các bạn, chào, chào, chào!','raise'],
      ['Goodbye, goodbye, bye, bye, bye!','Tạm biệt, tạm biệt, bai, bai, bai!','wave'],
      ['Goodbye, friends, bye, bye, bye!','Tạm biệt các bạn, bai, bai, bai!','clap'] ] } },
  { id:'g1-school', ic:'🎒', vi:'Cặp sách của mình', en:'My school bag', lvl:1, term:1, c:'#bfe3ff',
    words:[['📖','book','a book',0,['📖','Mở sách','Open a book']],['🖊️','pen','a pen',0,['✍️','Viết trên không','Write in the air']],['✏️','pencil','a pencil',0,['✍️','Viết trên không','Write in the air']],
           ['🎒','bag','a bag',0,['🎒','Đeo cặp','Put on your bag']],['📏','ruler','a ruler',0,['📏','Dang tay đo dài','Show how long']],['🖍️','crayon','a crayon',0,['🖍️','Tô màu trên không','Colour in the air']],['💺','chair','a chair',0,['💺','Ngồi xuống','Sit down']]],
    patterns:['What\'s this? It\'s a pen.','Open your book.'], frame:{q:'What\'s this?', s:'It\'s a ___.', fill:['book','pen','pencil','bag','ruler','crayon','chair']},
    slip:['✏️','It\'s a ruler!'], minimal:[['📕','book','books'],['🎒','bag','bags'],['🖊️','pen','pens']], ref:{gs:[1,3,4,6], ss:[2]}, recycle:['g1-hello'], fetch:'bag',
    story:{ id:'enw-g1-school', rep:"It's a", ic:'🐰', vi:'Cặp của Thỏ đâu rồi?', en:'Where Is My Bag?', color:'#bfe3ff',
      tips:[[2,'Hỏi con (cầm bút chì thật): “Cái này tiếng Anh gọi là gì?”'],[4,'Bố mẹ cầm bút chì mà nói “It\'s a ruler!” – để con sửa.']],
      pages:[
        ['home',[['🐰',50,62,1.8]],'Cặp của mình đâu rồi?','Where is my bag?'],
        ['home',[['🐰',30,64,1.2],['📖',66,56,1.5]],'Cái gì đây? Là quyển sách.','What\'s this? It\'s a book.'],
        ['home',[['🐰',30,64,1.2],['✏️',66,56,1.5]],'Cái gì đây? Là bút chì.','What\'s this? It\'s a pencil.'],
        ['home',[['🐰',30,64,1.2],['📏',66,56,1.5]],'Cái gì đây? Là cái thước.','What\'s this? It\'s a ruler.'],
        ['home',[['🐰',30,64,1.2],['🖊️',66,56,1.5]],'Cái gì đây? Là cây bút.','What\'s this? It\'s a pen.'],
        ['home',[['🐰',34,64,1.4],['🎒',66,58,1.6]],'Nhìn kìa, cặp của mình đây rồi!','Look, it\'s my bag!']
      ] },
    chant:{ vi:'Cặp sách', en:'School bag chant', lines:[
      ['Book, pen, pencil, bag,','Sách, bút, bút chì, cặp,','clap'],
      ['Open, open, open your bag!','Mở, mở, mở cặp ra!',['🎒','Mở cặp','Open your bag']],
      ['Ruler, pencil, pen, and book,','Thước, bút chì, bút và sách,','pat'],
      ['Look, look, look at my book!','Nhìn, nhìn, nhìn sách của mình!',['📖','Giơ sách','Show your book']] ] } },
  { id:'g1-colours', ic:'🌈', vi:'Cầu vồng', en:'Rainbow colours', lvl:1, term:1, c:'#e5d4ff',
    words:[['#e53935','red','It\'s red!',0,['🍎','Chỉ quả táo','Point to an apple']],['#1e88e5','blue','It\'s blue!',0,['🌊','Tay sóng biển','Make waves']],['#fdd835','yellow','It\'s yellow!',0,['☀️','Tay mặt trời','Make a sun']],
           ['#43a047','green','It\'s green!',0,['🌳','Tay làm cây','Be a tree']],['#f48fb1','pink','It\'s pink!',0,['🌸','Tay nở hoa','Bloom like a flower']],['#fb8c00','orange','It\'s orange!',0,['🍊','Ôm quả cam tròn','Hold a round orange']],
           ['#263238','black','It\'s black!',0,['🌑','Nhắm mắt – tối thui','Close your eyes']],['#f5f5f5','white','It\'s white!',0,['☁️','Tay đám mây','Make a cloud']]],
    patterns:['What colour is it? It\'s red.','I like blue.'], frame:{q:'What colour do you like?', s:'I like ___.', fill:['red','blue','yellow','green','pink','orange','black','white']},
    slip:['#e53935','It\'s blue!'], ref:{gs:[6], ss:[3]}, recycle:['g1-hello','g1-school'],
    story:{ id:'enw-g1-colours', rep:"Look, it's", ic:'🐟', vi:'Cá nhỏ đổi màu', en:'Little Fish', color:'#e5d4ff',
      tips:[[1,'Hỏi con: “Trong phòng mình có gì màu red?”'],[5,'Bố mẹ chỉ quả táo đỏ mà nói “It\'s blue!” – để con sửa.']],
      pages:[
        ['sea',[['🐟',50,62,1.8]],'Đây là Cá Nhỏ.','This is Little Fish.'],
        ['sea',[['🐟',42,64,1.6],['🍓',72,36,1]],'Nhìn kìa, màu đỏ!','Look, it\'s red!'],
        ['sea',[['🐟',42,64,1.6],['🍋',72,36,1]],'Nhìn kìa, màu vàng!','Look, it\'s yellow!'],
        ['sea',[['🐟',42,64,1.6],['🍀',72,36,1]],'Nhìn kìa, màu xanh lá!','Look, it\'s green!'],
        ['sea',[['🐟',42,64,1.6],['💧',72,36,1]],'Nhìn kìa, màu xanh dương!','Look, it\'s blue!'],
        ['sea',[['🐟',50,62,1.8],['💙',74,36,0.9]],'Mình thích màu xanh dương!','I like blue!']
      ] },
    chant:{ vi:'Cầu vồng', en:'Rainbow chant', lines:[
      ['Red and blue and yellow, too,','Đỏ, xanh dương và cả vàng nữa,','clap'],
      ['Green and pink, I like you!','Xanh lá và hồng, mình thích bạn!','wave'],
      ['Orange, black, and white, I see,','Cam, đen và trắng, mình thấy,','raise'],
      ['Colours, colours, look at me!','Màu ơi màu, nhìn mình này!','stomp'] ] } },
  { id:'g1-family', ic:'👪', vi:'Người thân trong nhà', en:'People I love', lvl:1, term:1, c:'#ffd1dc',
    words:[['👩','mother','my mother',0,['🤗','Ôm mẹ','Hug mum']],['👨','father','my father',0,['💪','Gồng tay khoẻ','Strong arms']],['👦','brother','my brother',0,['🤝','Bắt tay','Shake hands']],
           ['👧','sister','my sister',0,['🤝','Bắt tay','Shake hands']],['👶','baby','my baby',0,['👶','Ru em bé','Rock a baby']],['👵','grandma','my grandma',0,['👓','Đeo kính','Put on glasses']],['👴','grandpa','my grandpa',0,['👴','Chống gậy','Walk with a stick']]],
    patterns:['This is my mother.','Nice to meet you.'], frame:{q:'Who is this?', s:'This is my ___.', fill:['mother','father','brother','sister','baby','grandma','grandpa']},
    slip:['👶','This is my grandpa!'], ref:{gs:[10,15], ss:[1]}, recycle:['g1-school','g1-colours'],
    story:{ id:'enw-g1-family', rep:"This is my", ic:'🐱', vi:'Album ảnh của Mèo', en:'Cat\'s Photos', color:'#ffd1dc',
      tips:[[1,'Hỏi con: “Mother là ai nhỉ? Con chỉ cho mẹ xem!”'],[4,'Bố mẹ chỉ em bé mà nói “This is my grandpa!” – để con sửa.']],
      pages:[
        ['home',[['🐱',50,62,1.8]],'Xem ảnh của mình nhé.','Look at my photos.'],
        ['home',[['🐱',28,66,1.1],['👩',66,58,1.6]],'Đây là mẹ của mình.','This is my mother.'],
        ['home',[['🐱',28,66,1.1],['👨',66,58,1.6]],'Đây là bố của mình.','This is my father.'],
        ['home',[['🐱',28,66,1.1],['👧',66,58,1.6]],'Đây là chị của mình.','This is my sister.'],
        ['home',[['👵',36,60,1.4],['👴',66,60,1.4]],'Đây là ông bà của mình.','This is my grandma and grandpa.'],
        ['home',[['👩',18,60,1],['👨',36,60,1],['👧',54,62,0.9],['👶',70,66,0.8],['🐱',86,66,0.9]],'Mình yêu gia đình mình!','I love my family!']
      ] },
    chant:{ vi:'Gia đình vui', en:'Family chant', lines:[
      ['Mother, father, sister, me,','Mẹ, bố, chị và mình,','clap'],
      ['We are a happy family!','Cả nhà mình vui ghê!','raise'],
      ['Grandma, grandpa, brother, too,','Bà, ông, và cả anh nữa,','wave'],
      ['Baby, baby, I love you!','Em bé ơi, mình yêu em!',['🤗','Ôm thật chặt','Big hug']] ] } },
  { id:'g1-numbers', ic:'🔢', vi:'Đếm cùng bé', en:'Count with me', lvl:1, term:1, c:'#c8f0d0',
    words:[['1️⃣','one','One!',0,['☝️','Giơ một ngón','One finger']],['2️⃣','two','Two!',0,['✌️','Giơ hai ngón','Two fingers']],['3️⃣','three','Three!',0,['🖐️','Đếm ngón tay','Count your fingers']],['4️⃣','four','Four!',0,['🖐️','Đếm ngón tay','Count your fingers']],
           ['5️⃣','five','Five!',0,['🖐️','Xoè cả bàn tay','Show five']],['6️⃣','six','Six!',0,['🖐️','Đếm ngón tay','Count your fingers']],['7️⃣','seven','Seven!',0,['🖐️','Đếm ngón tay','Count your fingers']],['8️⃣','eight','Eight!',0,['🖐️','Đếm ngón tay','Count your fingers']],
           ['9️⃣','nine','Nine!',0,['🖐️','Đếm ngón tay','Count your fingers']],['🔟','ten','Ten!',0,['🙌','Xoè hai bàn tay','Show ten']]],
    patterns:['How many? Three.','I\'m six.'], frame:{q:'How old are you?', s:'I\'m ___.', fill:['five','six','seven']},
    slip:['3️⃣','Two!'], ref:{gs:[9,16], ss:[7]}, recycle:['g1-colours','g1-family'], rhymes:['en-buckle'],
    story:{ id:'enw-g1-numbers', rep:"How many fish?", ic:'🐟', vi:'Mấy bạn cá?', en:'How Many Fish?', color:'#c8f0d0',
      tips:[[2,'Đếm cùng con bằng tiếng Anh: “one, two, three!” – chạm từng bạn cá.'],[5,'Bố mẹ đếm thiếu một (“one, two, four…”) – để con sửa.']],
      pages:[
        ['sea',[['🐟',50,62,1.6]],'Có mấy bạn cá? Một!','How many fish? One!'],
        ['sea',[['🐟',38,62,1.4],['🐟',62,62,1.4]],'Có mấy bạn cá? Hai!','How many fish? Two!'],
        ['sea',[['🐟',28,62,1.3],['🐟',50,56,1.3],['🐟',72,64,1.3]],'Có mấy bạn cá? Ba!','How many fish? Three!'],
        ['sea',[['🐟',20,60,1.1],['🐟',38,66,1.1],['🐟',56,58,1.1],['🐟',74,66,1.1],['🐟',88,58,1.1]],'Có mấy bạn cá? Bốn, năm!','How many fish? Four, five!'],
        ['sea',[['🐟',14,58,0.9],['🐟',28,68,0.9],['🐟',40,56,0.9],['🐟',52,68,0.9],['🐟',64,56,0.9],['🐟',76,68,0.9],['🐟',86,56,0.9],['🐟',92,70,0.9]],'Có mấy bạn cá? Sáu, bảy, tám!','How many fish? Six, seven, eight!'],
        ['sea',[['🐟',12,58,0.8],['🐟',22,68,0.8],['🐟',32,56,0.8],['🐟',42,68,0.8],['🐟',52,56,0.8],['🐟',62,68,0.8],['🐟',72,56,0.8],['🐟',80,68,0.8],['🐟',88,56,0.8],['🐟',94,70,0.8]],'Chín, mười, mình thấy mười bạn cá!','Nine, ten, I see ten fish!']
      ] },
    chant:{ vi:'Đếm và nhảy', en:'Counting chant', lines:[
      ['One, two, three, jump with me!','Một, hai, ba, nhảy cùng mình!','bounce'],
      ['Four, five, six, clap, clap, clap!','Bốn, năm, sáu, vỗ, vỗ, vỗ!','clap'],
      ['Seven, eight, nine, stamp in line!','Bảy, tám, chín, dậm chân theo hàng!','stomp'],
      ['Ten, ten, ten, let\'s count again!','Mười, mười, mười, mình đếm lại nào!','raise'] ] } },
  /* ===== LỚP 1 – HỌC KỲ 2 (bản 184): thêm chữ cái (EN_G1_LETTERS), truyện dùng lại 1–2 từ học kỳ 1; chủ đề 11–12 là phần nghe thêm (chỉ truyện, không chant) ===== */
  { id:'g1-toys', ic:'🧸', vi:'Hộp đồ chơi', en:'Toy box', lvl:1, term:2, c:'#ffe0a8',
    words:[['⚽','ball','a ball',0,['⚽','Ném bóng','Throw the ball']],['🚲','bike','a bike',0,['🚲','Đạp xe trên không','Ride a bike']],['🚗','car','a car',0,['🚗','Lái xe','Drive a car']],['🎎','doll','a doll',0,['🤗','Ôm búp bê','Hug a doll']],
           ['🔷','kite','a kite',0,['🔷','Thả diều','Fly a kite']],['🧸','teddy bear','a teddy bear',0,['🤗','Ôm gấu','Hug a teddy']],['🚂','train','a train',0,['🚂','Tàu chạy xình xịch','Choo choo!']]],
    patterns:['I have a ball.','I can see a kite.'], frame:{q:'What do you have?', s:'I have a ___.', fill:['ball','bike','car','doll','kite','train']},
    slip:['🔷','I have a car!'], minimal:[['⚽','ball','balls'],['🚗','car','cars'],['🔷','kite','kites']], ref:{gs:[1,2,14], ss:[9]}, recycle:['g1-school','g1-colours'], fetch:'toys',
    tpr:['Throw the ball!','Hug your teddy bear!'],
    story:{ id:'enw-g1-toys', rep:"I have a", ic:'👦', vi:'Đồ chơi của Nam', en:'Nam\'s Toys', color:'#ffe0a8',
      tips:[[2,'Hỏi con: “Con có đồ chơi gì? Tiếng Anh gọi là gì nhỉ?”'],[4,'Bố mẹ cầm diều (hoặc chỉ tranh) mà nói “I have a car!” – để con sửa.']],
      pages:[
        ['home',[['👦',30,62,1.5],['⚽',66,64,1.4]],'Mình có một quả bóng.','I have a ball.'],
        ['home',[['👦',30,62,1.5],['🚗',66,64,1.4]],'Mình có một chiếc ô tô.','I have a red car.'],
        ['garden',[['👦',30,64,1.5],['🔷',66,34,1.4]],'Mình có một cái diều.','I have a kite.'],
        ['home',[['👦',30,62,1.5],['🧸',66,62,1.5]],'Mình có một chú gấu bông.','I have a teddy bear.'],
        ['home',[['👦',30,62,1.5],['✏️',66,60,1.3]],'Mình có cả bút chì nữa!','I have a pencil, too!'],
        ['garden',[['👦',36,62,1.4],['👧',64,62,1.4]],'Mình có một người bạn!','I have a friend!']
      ] },
    chant:{ vi:'Hộp đồ chơi', en:'Toy chant', lines:[
      ['I have a ball, I have a kite,','Mình có bóng, mình có diều,',['⚽','Ném bóng','Throw the ball']],
      ['I have a bike, ring, ring, ring!','Mình có xe đạp, reng, reng, reng!',['🚲','Đạp xe','Ride a bike']],
      ['I have a car, beep, beep, beep!','Mình có ô tô, bíp, bíp, bíp!',['🚗','Lái xe','Drive a car']],
      ['I have a train, choo, choo, choo!','Mình có tàu hoả, xình, xình, xình!',['🚂','Tàu chạy','Choo choo!']] ] } },
  { id:'g1-face', ic:'🙂', vi:'Mắt mũi tay chân', en:'Touch your nose!', lvl:1, term:2, c:'#c9ecdf',
    words:[['🙆','head','my head',0,['🙆','Hai tay chạm đầu','Touch your head']],['💇','hair','my hair',0,['💇','Vuốt tóc','Touch your hair']],['😀','face','my face',0,['😀','Xoa má','Touch your face']],['👁️','eye','my eye',0,['😉','Nháy mắt','Wink']],
           ['👂','ear','my ear',0,['👂','Kéo nhẹ tai','Touch your ear']],['👃','nose','my nose',0,['👃','Chạm mũi','Touch your nose']],['👄','mouth','my mouth',0,['😮','Há miệng','Open your mouth']],['✋','hand','my hand',0,['✋','Giơ tay','Hands up']]],
    patterns:['Touch your nose.','This is my hand.'], frame:{q:'What\'s this?', s:'This is my ___.', fill:['head','hair','face','ear','nose','mouth','hand']},
    slip:['👃','This is my ear!'], ref:{gs:[8,15], ss:[4]}, recycle:['g1-family','g1-numbers'],
    tpr:['Touch your nose!','Touch your hair!'],
    story:{ id:'enw-g1-face', rep:"This is my", ic:'👧', vi:'Mai vẽ mặt', en:'Mai\'s Face', color:'#c9ecdf',
      tips:[[1,'Chơi “Touch your nose!”: bố mẹ nói, con chạm – rồi đổi vai.'],[4,'Bố mẹ chạm mũi mà nói “This is my ear!” – để con sửa.']],
      pages:[
        ['home',[['👧',50,60,1.8]],'Đây là khuôn mặt của mình.','This is my face.'],
        ['home',[['👧',36,60,1.4],['👃',70,46,1.2]],'Đây là cái mũi của mình.','This is my nose.'],
        ['home',[['👧',36,60,1.4],['👄',70,50,1.2]],'Đây là cái miệng của mình.','This is my mouth.'],
        ['home',[['👧',36,60,1.4],['💇',70,40,1.2]],'Đây là mái tóc của mình.','This is my hair.'],
        ['home',[['👧',36,60,1.4],['✋',70,48,1.2]],'Đây là bàn tay của mình.','This is my hand.'],
        ['home',[['👧',50,60,1.8],['💖',74,34,0.9]],'Chạm mũi nào!','Touch your nose!']
      ] },
    chant:{ vi:'Chạm và nói', en:'Touch chant', lines:[
      ['Touch your head, touch your nose,','Chạm đầu, chạm mũi,',['🙆','Chạm đầu','Touch your head']],
      ['Touch your ear and touch your hair!','Chạm tai và chạm tóc!',['👂','Chạm tai','Touch your ear']],
      ['Open, open, open your mouth,','Há, há, há miệng ra,',['😮','Há miệng','Open your mouth']],
      ['Hands up, hands up, look at me!','Giơ tay, giơ tay, nhìn mình này!','raise'] ] } },
  { id:'g1-animals', ic:'🐾', vi:'Bạn thú', en:'Animal friends', lvl:1, term:2, c:'#f3d3a3',
    words:[['🐱','cat','a cat',0,['🐱','Vuốt râu mèo','Cat whiskers']],['🐶','dog','a dog',0,['🐶','Vẫy đuôi','Wag your tail']],['🐟','fish','a fish',0,['🐟','Tay bơi như cá','Swim like a fish']],['🐦','bird','a bird',0,['🐦','Vỗ cánh bay','Fly like a bird']],
           ['🦆','duck','a duck',0,['🦆','Đi lạch bạch','Walk like a duck']],['🐒','monkey','a monkey',0,['🐒','Gãi đầu như khỉ','Be a monkey']],['🐯','tiger','a tiger',0,['🐯','Gầm như hổ','Roar!']],['🐭','mouse','a mouse',0,['🐭','Đi rón rén','Tiptoe']]],
    patterns:['It\'s a cat.','I can see a monkey.'], frame:{q:'What is it?', s:'It\'s a ___.', fill:['cat','dog','fish','bird','duck','monkey','tiger','mouse']},
    slip:['🐟','It\'s a bird!'], ref:{gs:[2,4,5,7,8,10,14], ss:[5]}, recycle:['g1-toys','g1-face'], minimal:[['🐱','cat','cats'],['🐶','dog','dogs'],['🦆','duck','ducks']],
    tpr:['Fly like a bird!','Swim like a fish!'],
    story:{ id:'enw-g1-animals', rep:"I can see a", ic:'🐱', vi:'Mèo Mimi đâu rồi?', en:'Where Is Mimi?', color:'#f3d3a3',
      tips:[[2,'Hỏi con: “Con thấy con gì? Tiếng Anh gọi là gì nhỉ?”'],[4,'Bố mẹ chỉ con cá mà nói “It\'s a bird!” – để con sửa.']],
      pages:[
        ['garden',[['👧',40,62,1.6],['❓',68,40,1]],'Mèo Mimi đâu rồi?','Where is Mimi?'],
        ['garden',[['👧',30,64,1.2],['🐶',66,64,1.5]],'Mình thấy một chú chó.','I can see a dog.'],
        ['garden',[['👧',30,64,1.2],['🐦',66,34,1.4]],'Mình thấy một chú chim.','I can see a bird.'],
        ['forest',[['👧',30,64,1.2],['🐒',66,46,1.5]],'Mình thấy một chú khỉ.','I can see a monkey.'],
        ['garden',[['👧',30,64,1.2],['🦆',66,66,1.4]],'Mình thấy một chú vịt.','I can see a duck.'],
        ['home',[['👧',36,62,1.4],['🐱',66,64,1.5]],'Nhìn kìa, Mimi đây rồi!','Look, it\'s Mimi the cat!']
      ] },
    chant:{ vi:'Bạn thú kêu', en:'Animal chant', lines:[
      ['Cat says meow, dog says woof,','Mèo kêu meo, chó kêu gâu,',['🐱','Vuốt râu mèo','Cat whiskers']],
      ['Duck says quack, quack, quack!','Vịt kêu cạp, cạp, cạp!',['🦆','Đi lạch bạch','Walk like a duck']],
      ['Bird says tweet, mouse says squeak,','Chim kêu chíp, chuột kêu chít,',['🐦','Vỗ cánh','Fly like a bird']],
      ['Monkey, monkey, jump, jump, jump!','Khỉ ơi, khỉ ơi, nhảy, nhảy, nhảy!','bounce'] ] } },
  { id:'g1-food', ic:'🍎', vi:'Món ngon', en:'Yummy food', lvl:1, term:2, c:'#ffd0c2',
    words:[['🍎','apple','an apple',0,['🍎','Cắn táo','Bite an apple']],['🍌','banana','a banana',0,['🍌','Bóc chuối','Peel a banana']],['🍰','cake','a cake',0,['🎂','Thổi nến','Blow the candles']],['🥛','milk','milk',0,['🥛','Uống sữa','Drink milk']],
           ['🥚','egg','an egg',0,['🥚','Đập trứng','Crack an egg']],['🍚','rice','rice',0,['🥢','Gắp cơm','Eat rice']],['💧','water','water',0,['🥤','Uống nước','Drink water']],['🍗','chicken','chicken',0,['😋','Xoa bụng','Yum yum']]],
    patterns:['I like bananas.','I have an apple.'], frame:{q:'What do you like?', s:'I like ___.', fill:['milk','rice','cake','chicken','water']},
    slip:['🥛','I like rice!'], minimal:[['🍎','apple','apples'],['🥚','egg','eggs'],['🍰','cake','cakes']], ref:{gs:[2,3,5,10,13], ss:[8]}, recycle:['g1-animals','g1-toys'], rhymes:['en-patacake'], fetch:'lunch',
    tpr:['Drink your milk!','Eat an apple!'],
    story:{ id:'enw-g1-food', rep:"I like", ic:'🐻', vi:'Bữa sáng của Gấu', en:'Bear\'s Breakfast', color:'#ffd0c2',
      tips:[[1,'Hỏi con lúc ăn: “Con thích món gì? Tiếng Anh là gì nhỉ?”'],[4,'Bố mẹ cầm ly sữa mà nói “I like rice!” – để con sửa.']],
      pages:[
        ['home',[['🐻',36,62,1.5],['🥛',68,60,1.3]],'Mình thích sữa.','I like milk.'],
        ['home',[['🐻',36,62,1.5],['🥚',68,60,1.3]],'Mình thích trứng.','I like eggs.'],
        ['home',[['🐻',36,62,1.5],['🍚',68,60,1.3]],'Mình thích cơm.','I like rice.'],
        ['home',[['🐻',30,62,1.4],['🍎',60,60,1.1],['🍌',80,60,1.1]],'Mình thích táo và chuối.','I like apples and bananas.'],
        ['home',[['🐻',36,62,1.5],['🍰',68,60,1.3]],'Mình có một cái bánh!','I have a cake!'],
        ['home',[['🐻',50,62,1.8],['😋',74,36,0.9]],'Ngon, ngon, ngon quá!','Yum, yum, yum!']
      ] },
    chant:{ vi:'Món ngon', en:'Yummy chant', lines:[
      ['Apple, banana, yum, yum, yum!','Táo, chuối, ngon, ngon, ngon!',['😋','Xoa bụng','Yum yum']],
      ['Milk and water, yum, yum, yum!','Sữa và nước, ngon, ngon, ngon!',['🥛','Uống','Drink']],
      ['Egg and chicken, rice and cake,','Trứng và gà, cơm và bánh,','clap'],
      ['I like milk and I like cake!','Mình thích sữa, mình thích bánh!','raise'] ] } },
  { id:'g1-move', ic:'🏃', vi:'Bé vận động', en:'I can move!', lvl:1, term:2, c:'#cfe6ff',
    words:[['🏃','run','run',0,['🏃','Chạy tại chỗ','Run on the spot']],['🤸','jump','jump',0,'bounce'],['🏊','swim','swim',0,['🏊','Tay bơi','Swim']],['🎤','sing','sing',0,['🎤','Cầm mic hát','Sing']],
           ['💃','dance','dance',0,['💃','Lắc lư','Dance']],['🚶','walk','walk',0,'stomp'],['🕊️','fly','fly',0,['🕊️','Dang tay bay','Fly']]],
    patterns:['I can run.','Can you jump? Yes!'], frame:{q:'What can you do?', s:'I can ___.', fill:['run','jump','swim','sing','dance','walk']},
    slip:['🏊','I can fly!'], ref:{gs:[11], ss:[6]}, recycle:['g1-food','g1-animals'], rhymes:['en-row'],
    tpr:['Jump three times!','Walk to the door!'],
    story:{ id:'enw-g1-move', rep:"I can", ic:'🐶', vi:'Ai làm được?', en:'Who Can Do It?', color:'#cfe6ff',
      tips:[[2,'Hỏi con: “Con làm được gì? Con chạy được không?” rồi cùng chạy tại chỗ.'],[4,'Bố mẹ làm động tác bơi mà nói “I can fly!” – để con sửa.']],
      pages:[
        ['garden',[['🐶',50,62,1.8]],'Mình chạy được!','I can run!'],
        ['garden',[['🐸',50,62,1.8]],'Mình nhảy được!','I can jump!'],
        ['sea',[['🐟',50,60,1.8]],'Mình bơi được!','I can swim!'],
        ['sky',[['🐦',50,46,1.8]],'Mình bay được!','I can fly!'],
        ['home',[['🐻',50,62,1.8],['🎵',74,36,0.9]],'Mình hát và nhảy được!','I can sing and dance!'],
        ['garden',[['👧',50,62,1.8]],'Mình chạy, nhảy và múa được nữa!','I can run, jump, and dance, too!']
      ] },
    chant:{ vi:'Mình làm được', en:'I can chant', lines:[
      ['Run, run, I can run!','Chạy, chạy, mình chạy được!',['🏃','Chạy tại chỗ','Run on the spot']],
      ['Jump, jump, I can jump!','Nhảy, nhảy, mình nhảy được!','bounce'],
      ['Swim, swim, I can swim!','Bơi, bơi, mình bơi được!',['🏊','Tay bơi','Swim']],
      ['Dance, dance, I can dance!','Múa, múa, mình múa được!',['💃','Lắc lư','Dance']] ] } },
  { id:'g1-home', ic:'🏠', vi:'Nhà mình', en:'Home, sweet home', lvl:1, term:2, extra:true, c:'#e8dcc8',
    words:[['🏠','house','my house',0,['🏠','Tay làm mái nhà','Make a roof']],['🚪','door','the door',0,['🚪','Mở cửa','Open the door']],['🛏️','bed','my bed',0,['😴','Áp má ngủ','Sleep']],['💺','chair','my chair',0,['💺','Ngồi xuống','Sit down']],
           ['⏰','clock','the clock',0,['⏰','Tích tắc','Tick tock']],['🛁','bath','the bath',0,['🛁','Kỳ cọ','Wash']]],
    patterns:['Open the door.','This is my room.'], frame:{q:'What\'s this?', s:'This is my ___.', fill:['house','bed','chair']},
    slip:['🛏️','This is my chair!'], ref:{gs:[4,16], ss:[10]}, recycle:['g1-family'],
    tpr:['Open the door!','Touch your bed!'],
    story:{ id:'enw-g1-home', rep:"This is my", ic:'🐰', vi:'Nhà của Thỏ', en:'Bunny\'s House', color:'#e8dcc8',
      tips:[[1,'Đi quanh nhà cùng con: “This is my door!” – con chỉ, bố mẹ nói.'],[3,'Bố mẹ chỉ giường mà nói “This is my chair!” – để con sửa.']],
      pages:[
        ['garden',[['🐰',30,64,1.3],['🏠',66,54,1.7]],'Đây là nhà của mình.','This is my house.'],
        ['home',[['🐰',30,64,1.3],['🚪',66,54,1.6]],'Mở cửa ra nào!','Open the door!'],
        ['home',[['🐰',50,62,1.6]],'Đây là phòng của mình.','This is my room.'],
        ['home',[['🐰',30,64,1.3],['🛏️',66,62,1.6]],'Đây là cái giường của mình.','This is my bed.'],
        ['home',[['🐰',30,64,1.3],['💺',66,62,1.6]],'Đây là cái ghế của mình.','This is my chair.'],
        ['night',[['🐰',50,62,1.6],['🏠',74,40,1]],'Mình yêu nhà của mình!','I love my house!']
      ] } },
  { id:'g1-park', ic:'🌳', vi:'Ra ngoài chơi', en:'Out we go!', lvl:1, term:2, extra:true, c:'#d4efc4',
    words:[['☀️','sun','the sun',0,['☀️','Tay mặt trời','Make a sun']],['🌳','tree','a tree',0,['🌳','Tay làm cây','Be a tree']],['🌸','flower','a flower',0,['🌸','Ngửi hoa','Smell a flower']],['🚌','bus','a bus',0,['🚌','Lái xe buýt','Drive a bus']],
           ['🚚','truck','a truck',0,['🚚','Bíp bíp','Beep beep']],['🍃','leaf','a leaf',0,['🍃','Lá bay','Float like a leaf']],['🏞️','park','the park',0,['🚶','Đi dạo','Walk']]],
    patterns:['I can see the sun.','Look at the tree.'], frame:{q:'What can you see?', s:'I can see a ___.', fill:['tree','flower','bus','truck','leaf']},
    slip:['🌳','I can see a flower!'], ref:{gs:[7,11,12], ss:[]}, recycle:['g1-move'], rhymes:['en-twinkle','en-rain'],
    tpr:['Look at the sun!','Walk like a bus!'],
    story:{ id:'enw-g1-park', rep:"I can see", ic:'👦', vi:'Ra công viên', en:'At the Park', color:'#d4efc4',
      tips:[[1,'Ra ngoài cùng con: “What can you see?” – con chỉ, bố mẹ nói từ tiếng Anh.'],[4,'Bố mẹ chỉ cái cây mà nói “I can see a flower!” – để con sửa.']],
      pages:[
        ['garden',[['👦',36,62,1.5],['🏞️',70,50,1.5]],'Mình đi công viên!','Let\'s go to the park!'],
        ['garden',[['👦',30,64,1.2],['🚌',66,62,1.5]],'Mình thấy xe buýt.','I can see the bus.'],
        ['garden',[['👦',30,64,1.2],['🌳',66,50,1.7]],'Mình thấy một cái cây.','I can see a tree.'],
        ['garden',[['👦',30,64,1.2],['🌸',66,60,1.4]],'Mình thấy một bông hoa.','I can see a flower.'],
        ['garden',[['👦',30,64,1.2],['🍃',66,46,1.3]],'Mình thấy một chiếc lá.','I can see a leaf.'],
        ['sky',[['👦',36,66,1.3],['☀️',66,30,1.7]],'Mình thấy mặt trời!','I can see the sun!']
      ] } }
];
/* từ chức năng cơ bản mầm non được dùng thêm trong truyện/chant (tools/en_check.mjs đọc danh sách này) */
/* lớp 1: từ chức năng A1 + tên nhân vật của app (tools/en_check.mjs) */
const EN_G1_FUNC = ['what','where','hi','who','how','many','old','am','i\'m','it\'s','what\'s','let\'s','we','you','are','do','like','have','can','with','in','of','for','to','now','open','close','bye','friends','family','happy','photos','little','count','again','line','nice','meet','bear','bunny','nam','mai','cat','fish','oh','up','down','sit','stand','these','say','says','them','all','too','go','and','me','look','at','hands','mimi','friend','room','times','eggs','apples','bananas','tweet','squeak','ring','beep','choo','yum'];
/* bản 185: 13 chữ cái tiếng Anh lớp 1 học kỳ 2 – thứ tự từ chữ ít vướng tiếng Việt (b m h t p n s l c g), rồi f w a (khác tiếng Việt).
   Mỗi chữ: âm đầu nghe qua từ đã biết (không đọc tên chữ – tên chữ chỉ có trong bài hát bảng chữ cái), ≥ 3 từ ví dụ bé đã nghe. Không đánh vần, không chính tả. */
const EN_G1_LETTERS = [
  ['b',[['📖','book'],['🎒','bag'],['👦','boy'],['👶','baby'],['⚽','ball'],['🚲','bike']]],
  ['m',[['👩','mother'],['👄','mouth'],['🐒','monkey'],['🥛','milk'],['🐭','mouse']]],
  ['h',[['👋','hello'],['🙆','head'],['💇','hair'],['✋','hand'],['🙋','hi']]],
  ['t',[['2️⃣','two'],['🔟','ten'],['🐯','tiger'],['🧸','teddy bear'],['🚂','train']]],
  ['p',[['🖊️','pen'],['✏️','pencil'],['#f48fb1','pink'],['🏞️','park']]],
  ['n',[['9️⃣','nine'],['👃','nose'],['🙅','no']]],
  ['s',[['6️⃣','six'],['7️⃣','seven'],['🏊','swim'],['🎤','sing'],['☀️','sun']]],
  ['l',[['🍃','leaf'],['👀','look'],['👂','listen']]],
  ['c',[['🐱','cat'],['🚗','car'],['🍰','cake'],['🖍️','crayon'],['🐄','cow']]],   // chỉ c đọc /k/ (không lấy ch)
  ['g',[['👧','girl'],['#43a047','green'],['👵','grandma'],['👴','grandpa']]],
  ['f',[['👨','father'],['5️⃣','five'],['4️⃣','four'],['🐟','fish'],['😀','face']]],
  ['w',[['#f5f5f5','white'],['💧','water'],['🚶','walk']]],
  ['a',[['🍎','apple'],['🐜','ant'],['🐊','alligator']]]];
const EN_MN_FUNC = ['i','where','see','a','the','is','it','my','your','this','these','are','and','too','look','at','me','love','hear','eat','one','two','three','clap','stamp','shake','pat','jump','hello','yes','no'];
const enwStory = t => Object.assign({lang:'en', grp:'enworld', glossTap:true, enTopic:t.id}, t.story, { pages:t.story.pages.map(([bg, pic, vi, en])=>({bg, pic, vi, en:enSp(en)})) });   // enSp: colour/color theo giọng
const studioOk = () => !!(settings.enabled && settings.enabled.studio===true) && settings.studioCam!==false;   // bản 189: công tắc 🎬 Studio của bố mẹ
/* chế độ tối: pha màu chủ đề với nền tối (30% màu chủ đề) – thẻ dịu mà emoji vẫn sáng */
const enwDark = c => { const m=/^#?([0-9a-f]{6})$/i.exec(String(c||'')); if(!m) return '#2d2c48'; const n=parseInt(m[1], 16), b=[0x1b, 0x1a, 0x31];
  return '#'+[n>>16, (n>>8)&255, n&255].map((v, i)=>Math.round(v*0.3+b[i]*0.7).toString(16).padStart(2, '0')).join(''); };
/* EW5: mặt cáo vẽ bằng EnFig (thay emoji 🦊 trong bong bóng lời) */
const enwFox = () => {   // bản 220: chú cáo vẽ vào canvas lúc máy rảnh (không mã hoá ảnh), thay cho chữ 🦊 tạm
  if(typeof EnFig==='object' && !enwFox.q){ enwFox.q=1; (window.requestIdleCallback || (f=>setTimeout(f, 200)))(()=>{ enwFox.q=0;
    document.querySelectorAll('.ewbuddy[data-fox]').forEach(b=>{ b.removeAttribute('data-fox'); const c=EnFig.iconCanvas('fox', 128); c.className='ewfoximg'; c.setAttribute('aria-hidden','true'); b.textContent=''; b.appendChild(c); }); }); }
  return '<span class="ewbuddy" data-fox>🦊</span>'; };
const enwPic = (w, cls) => w[0][0]==='#' ? `<span class="${cls||'ewpic'} ewsw" style="background:${w[0]}"></span>` : `<span class="${cls||'ewpic'}">${w[0]}</span>`;
/* EN-FIX: câu cáo nói về một từ – màu: "It's red!"; động từ: "I can run!" (không "This is run!"); còn lại This is / These are */
const ENW_VERBS = new Set('run jump swim sing dance walk fly clap stomp hop skip climb kick throw catch ride draw read write cook sleep eat drink'.split(' '));
const enwSay = w => /[.!?]$/.test(w[2]) ? w[2] : String(w[0])[0]==='#' ? `It's ${w[2]}!` : ENW_VERBS.has(w[2]) ? `I can ${w[2]}!` : (w[3] ? 'These are ' : 'This is ')+w[2]+'!';

/* 📒 sổ từ đã gặp – theo từng bé (KID_KEYS), chỉ số nguyên: {n lần, d số ngày khác nhau, last ngày gặp cuối, f:[đúng ngay lần đầu, số lần hỏi], fd số ngày chọn đúng ngay, fl ngày đúng cuối}
   "Quen rồi" = khoảng 10 lần VÀ ≥ 3 ngày (mầm non) / ≥ 4 ngày (lớp 1+). Không hiện cho bé. */
const EnSeen = {
  KNOWN:10, MAX:2500, KB:150,   // bản 187: tới lớp 12 cần ~2500 từ; trần 150 KB
  day(){ const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); },
  /* TA1: đọc một lần rồi giữ – chuỗi trong máy không đổi thì không phân tích JSON lại (mỗi màn gọi get() hàng trăm lần) */
  all(){ let raw=null; try{ raw=localStorage.getItem(store._k('enSeen')); }catch(e){}
    if(raw!==null && raw===this._raw && this._o) return this._o;
    let o={}; try{ o=raw==null ? {} : JSON.parse(raw); }catch(e){} if(!o || typeof o!=='object') o={}; this._raw=raw; this._o=o; return o; },
  save(o){ let ks=Object.keys(o); const old=()=>ks.sort((a, b)=>String(o[a].last).localeCompare(String(o[b].last)));
    if(ks.length>this.MAX) old().slice(0, ks.length-this.MAX).forEach(k=>delete o[k]);
    try{ ks=Object.keys(o); while(ks.length>50 && JSON.stringify(o).length>this.KB*1024){ old().slice(0, Math.ceil(ks.length/10)).forEach(k=>delete o[k]); ks=Object.keys(o); } store.set('enSeen', o); this._o=null; }catch(e){}   // đầy bộ nhớ: bỏ qua, không chặn trò
  },
  rec(o, w){ w=String(w||'').toLowerCase(); if(!w) return null; let r=o[w]; if(typeof r==='number') r={n:r, d:1, last:''}; if(!r) r={n:0, d:0, last:''}; o[w]=r; return r; },
  add(ws){ const o=this.all(), t=this.day(); [].concat(ws).forEach(w=>{ const r=this.rec(o, w); if(!r) return; r.n++; if(r.last!==t){ r.d++; r.last=t; } }); this.save(o); },
  /* bé được hỏi từ này (nghe rồi chọn): ok = đúng ngay lần đầu */
  ask(w, ok){ const o=this.all(), t=this.day(), r=this.rec(o, w); if(!r) return; r.f=r.f||[0, 0]; r.f[1]++;
    if(ok){ r.f[0]++; if(r.fl!==t){ r.fd=(r.fd||0)+1; r.fl=t; if(r.fd===3) this.moment(w); } } this.save(o); },
  moment(w){ const m=store.get('enMoments', []) || []; m.unshift({w, t:Date.now()}); store.set('enMoments', m.slice(0, 12)); },
  get(w){ const r=this.all()[String(w).toLowerCase()]; return typeof r==='number' ? {n:r, d:1} : (r || {n:0, d:0}); },
  n(w){ return this.get(w).n; }, days(w){ return this.get(w).d; },
  known(w, lv){ const r=this.get(w); return r.n>=this.KNOWN && r.d>=((lv==null ? levelNum() : lv)>=1 ? 4 : 3); },
  /* từ trong câu thuộc chủ đề (truyện, chant) */
  inText(t, text){ const toks=String(text).toLowerCase().match(/[a-z]+/g)||[]; return t.words.map(w=>w[1]).filter(w=>toks.includes(w)); },
  /* sắp từ để chơi: ít ngày gặp trước, rồi tỉ lệ đúng lần đầu thấp */
  order(ws){ return ws.map(w=>{ const r=this.get(w[1]), f=r.f||[0, 0]; return [w, r.d*10 + (f[1] ? f[0]/f[1] : 0.5)*5 + Math.random()]; }).sort((a, b)=>a[1]-b[1]).map(x=>x[0]); },
  list(){ const o=this.all(); return Object.keys(o).map(w=>[w, this.get(w)]).sort((a, b)=>b[1].n-a[1].n || a[0].localeCompare(b[0])); }
};
/* 🌙 truyện tiếng Anh hôm nay (Giờ đi ngủ): cùng một truyện của chủ đề đang học trong 4 tối khác nhau rồi mới đổi chủ đề */
const EnBed = {
  NIGHTS:4,
  on(){ return settings.bedEn!==false && EN_TOPICS.length>0; },
  /* TA1: xét học kỳ – lớp 1 học kỳ 1 chưa nghe truyện của chủ đề học kỳ 2 (t.term===2). KL1: lớp theo lớp bé chọn ở 🧭 Thế giới tiếng Anh */
  pick(){ const st=store.get('enBed', null) || {}, lv=GradePick.num('enworld'), tm=typeof enTerm==='function' ? enTerm() : 2, ok=t=>(t.lvl==='mn' || lv>=+t.lvl) && !(+t.lvl===lv && t.term===2 && tm===1), T=EN_TOPICS.filter(ok); if(!T.length) return null;
    let t=T.find(x=>x.id===st.id);
    if(!t || (st.days||[]).length>=this.NIGHTS && !(st.days||[]).includes(EnSeen.day())){ const cur=store.get('enwTopic', ''), i=t ? T.indexOf(t) : -1;
      t=!t && T.find(x=>x.id===cur) || T[(i+1) % T.length]; store.set('enBed', {id:t.id, days:[]}); }
    return t; },
  story(){ const t=this.pick(); return t ? enwStory(t) : null; },
  told(id){ const st=store.get('enBed', null) || {id, days:[]}, d=EnSeen.day(); if(st.id!==id) return; st.days=st.days||[]; if(!st.days.includes(d)) st.days.push(d); store.set('enBed', st); }
};
/* gợi ý mỗi tuần cho bố mẹ (khu bố mẹ) */
const EN_WEEK_TIPS = [
  'Tối nay nghe lại đúng truyện tiếng Anh hôm qua – bé nhớ từ tốt hơn khi nghe cùng một truyện nhiều tối.',
  'Bố mẹ không cần nói tiếng Anh: app đọc, bố mẹ hỏi bằng tiếng Việt “Con chỉ cho mẹ … đâu?”.',
  'Thử cố tình nói sai một từ (“Con mèo này là dog hả con?”) để con sửa – bé rất thích làm cô giáo.',
  'Làm cử chỉ cùng con khi nghe từ (đẩy mũi khi nghe “pig”) – cử chỉ giúp bé nhớ từ.',
  'Mỗi ngày vài phút là đủ. Gặp lại từ ở nhiều ngày khác nhau quan trọng hơn chơi lâu một lần.',
  'Khen cụ thể (“Con nói ‘frog’ rõ ghê!”), không sửa phát âm – bé sẽ tự chỉnh dần khi nghe nhiều.'
];
const enGest = g => !g ? null : Array.isArray(g) ? g : (typeof DANCE_MOVES==='object' && DANCE_MOVES[g]) ? DANCE_MOVES[g].slice(0, 3) : null;
/* bản 185: chủ đề "quen rồi" = phần lớn từ (≥ 60%) đã quen trong sổ từ → thêm một bạn nhỏ đi lại trong khu Thế giới */
const enwKnown = t => { const n=t.words.filter(w=>EnSeen.known(w[1])).length; return n>0 && n>=Math.ceil(t.words.length*0.6); };
/* 🔁 Ôn vui: cách ≥ 3 ngày, khi bé đã gặp ≥ 6 từ có tranh; lấy từ ít ngày gặp nhất rồi tỉ lệ đúng lần đầu thấp (EnSeen.order) */
/* 🔬 DO1: từ đang giữ để đo (nhóm B) không vào trò; đo xong thì từ nhóm B được dạy trước */
const enwPool = L => { if(typeof EnProbe!=='object') return L; const f=L.filter(w=>!EnProbe.hold(w[1])), g=f.length>=2 ? f : L;
  return g.filter(w=>EnProbe.prio(w[1])).concat(g.filter(w=>!EnProbe.prio(w[1]))); };
const enwFirst = L => { const P=typeof EnProbe==='object' ? L.filter(w=>EnProbe.prio(w[1])) : []; return P.concat(EnSeen.order(L.filter(w=>!P.includes(w)))); };
const EnFun = {
  all(){ const seen=new Set(); const out=[]; EN_TOPICS.forEach(t=>t.words.forEach(w=>{ if(!seen.has(w[1]) && (EnSeen.n(w[1])>0 || (typeof EnProbe==='object' && EnProbe.prio(w[1]) && w[0][0]!=='#')) && !(typeof EnProbe==='object' && EnProbe.hold(w[1]))){ seen.add(w[1]); out.push(w); } })); return out; },
  due(){ if(this.all().length<6) return false; const last=store.get('enFun', ''); if(!last) return true; return (Date.now()-new Date(last).getTime())/864e5 >= 3; },
  words(){ return enwFirst(this.all()).slice(0, 5); },
  done(){ store.set('enFun', EnSeen.day()); }
};

/* GC3d (bản 380): hát chant đúng phách theo đồng hồ âm thanh. Mỗi dòng tách hai vế ở dấu phẩy gần giữa: vế đầu vào phách 1, vế sau phách 3.
   Vế nào dài hơn hai phách thì mỗi vế một ô nhịp (không nén giọng). run() → số dòng đã hát xong; -1 = app bị ẩn hoặc đổi âm thanh, phải dừng */
class EnChant {
  static split(s){ const w=s.split(' '), n=w.length; let b=-1; w.forEach((x,i)=>{ if(i<n-1 && /[,!?.]$/.test(x) && (b<0 || Math.abs(i+1-n/2)<Math.abs(b+1-n/2))) b=i; }); return b<0 ? [s] : [w.slice(0,b+1).join(' '), w.slice(b+1).join(' ')]; }
  constructor(lines, kind, onLine, onBeat){ Object.assign(this, {segs:lines.map(EnChant.split), kind, onLine, onBeat, bpm:{learn:76, chant:100, move:120}[kind], src:[], dead:false, ctx:actx}); this.beat=60/this.bpm; this.bar=this.beat*4; }
  ok(){ return !this.dead && this.ctx===actx && !document.hidden; }
  now(){ return this.ctx.currentTime; }
  stop(){ this.dead=true; this.src.forEach(s=>{ try{ s.stop(); }catch(e){} }); this.src=[]; if(this.bed) try{ ramp(this.bed.f.gain, 0, 0.08); this.bed.s.stop(this.now()+0.5); }catch(e){} this.bed=null; }
  buf(pcm, sr){ const b=this.ctx.createBuffer(1, pcm.length, sr); b.copyToChannel(pcm, 0); return b; }
  /* giọng: lượt 1 đọc chậm như lúc học, lượt 2 tốc độ thường; bỏ khoảng im ở hai đầu */
  async clip(t){ const c=await (this.kind==='learn' ? AIVoiceEn.synth(t, null, AIVoiceEn.scNow()) : AIVoiceEn.synth(t, false, null)); AIVoice.level(c.pcm);
    let a=0, z=c.pcm.length-1; while(a<z && Math.abs(c.pcm[a])<0.05) a++; while(z>a && Math.abs(c.pcm[z])<0.03) z--; return {b:this.buf(c.pcm, c.rate), on:a/c.rate, len:(z-a)/c.rate}; }
  line(i){ const p=Promise.all(this.segs[i].map(t=>this.clip(t))); p.catch(()=>{}); return p; }
  until(t, f){ return new Promise(res=>{ const go=()=>{ if(!this.ok()) return res(false); if(f) f(); if(this.now()>=t) return res(true); setTimeout(go, 25); }; go(); }); }
  async run(){
    const bed=Music.chantBed(this.kind, this.bpm); let next=this.line(0), end=0, T0=0;
    for(let i=0;i<this.segs.length;i++){ let C; try{ C=await next; }catch(e){ if(!this.dead){ this.stop(); AIVoiceEn.fail(e); } return i; }
      if(!this.ok()){ this.stop(); return -1; }
      if(!i){ const B=await bed; if(!this.ok()){ this.stop(); return -1; } T0=this.now()+0.15;
        if(B){ const s=this.ctx.createBufferSource(), f=this.ctx.createGain(); s.buffer=this.buf(B.pcm, B.sr); s.loop=true; s.connect(f); f.connect(Mix.music); s.start(T0); this.bed={s, f}; end=1; } }   // có nhạc đệm thì nghe một ô lấy nhịp
      if(i+1<this.segs.length) next=this.line(i+1);
      const B=this.bar, tight=C.length===2 && C.every(c=>c.len<=this.beat*2), k=Math.max(end, Math.ceil((this.now()+0.08-T0)/B)), at=[]; let span=0;
      C.forEach((c, j)=>{ at.push(tight ? j*this.beat*2 : span*B); if(!tight) span+=Math.max(1, Math.ceil((c.len-0.1)/B)); }); if(tight) span=1;
      const t=T0+k*B, lag=this.ctx.outputLatency||0; end=k+span;
      C.forEach((c, j)=>{ const s=this.ctx.createBufferSource(); s.buffer=c.b; s.connect(Mix.voice); s.start(Math.max(this.now(), t+at[j]-c.on)); this.src.push(s); });
      let on=false, last=-1;
      if(!await this.until(T0+end*B-0.2, ()=>{ const p=this.now()-lag-t; if(p<-0.03) return; if(!on){ on=true; this.onLine(i); } const q=Math.floor((p+0.03)/this.beat)%4; if(q!==last){ last=q; this.onBeat(q); } })){ this.stop(); return -1; } }
    if(!await this.until(T0+end*this.bar)){ this.stop(); return -1; }
    this.stop(); return this.segs.length; }
}
function startEnWorld(stage){
  stage.innerHTML='';
  const root=el('div','ew'); stage.appendChild(root);
  let gen=0, topic=EN_TOPICS.find(t=>t.id===store.get('enwTopic', ''))||null, chantStop=null;
  /* bản 182: mầm non chỉ thấy chủ đề mầm non; lớp 1+ thấy chủ đề lớp 1 đã tới học kỳ (settings.enTerm), rồi chủ đề mầm non để ôn */
  /* bản 183: theo đúng lớp – chủ đề của lớp bé (lớp 1 thì theo học kỳ) đứng trước, chủ đề các lớp dưới để ôn; không hiện chủ đề lớp trên */
  /* KL1 (bản 232): LV = lớp bé tự chọn bằng "🧭 Lớp khác" (lưu theo bé), chưa chọn thì lớp của bé – bé nào cũng mở được chủ đề lớp khác */
  let LV=GradePick.num('enworld'); const tl=t=>t.lvl==='mn' ? 0 : +t.lvl, own=t=>tl(t)===LV;
  const lvOk=t=>own(t) ? (LV!==1 || (t.term||1)<=enTerm()) : tl(t)<LV && !(LV>=4 && tl(t)===0);   // TA1: lớp 4+ không hiện chủ đề mầm non để ôn
  const setQuiet=()=>root.classList.toggle('en-quiet', LV===1 && enTerm()===1);   // chỉ lớp 1 học kỳ 1: nghe – nói là chính, chữ tiếng Anh nhỏ (en-quiet); bố mẹ tắt hẳn được
  setQuiet(); root.classList.toggle('en-hide', settings.enShowText===false);
  /* KL1: nút "🧭 Lớp khác" ở màn chọn chủ đề – các lớp có chủ đề và lớp của bé */
  const lvKey=n=>n===0 ? 'mn' : n, gradeUi=()=>{ const me=levelNum(), G=[...new Set([...EN_TOPICS.map(tl), me])].sort((a, b)=>a-b).map(lvKey);
    const gu=GradePick.ui(G, lvKey(LV), g=>{ GradePick.set('enworld', g); LV=g==='mn' ? 0 : +g; setQuiet(); sfx.whoosh(); topics(); }, LV!==me), w=el('span','ewgrade'); w.append(gu.btn, gu.sel); return w; };
  const head=(txt, back)=>{ const h=el('div','ewhead'); if(back){ const b=el('button','ewback','⬅️'); b.setAttribute('aria-label', tr('Quay lại','Back')); b.onclick=()=>{ sfx.tap(); back(); }; h.appendChild(b); } h.appendChild(el('div','ewtitle', txt)); return h; };
  const pal=(vi, en, speak=true, enLine)=>{ const p=el('div','ewpal'), bub=el('div','ewbub', tr(vi, en)+(enLine ? `<b class="ewen">${enLine}</b>` : '')); p.insertAdjacentHTML('beforeend', enwFox()); p.appendChild(bub);
    if(speak && !Grown.on()) say(enLine ? [tr(vi, en), {lang:'en', text:enLine}] : tr(vi, en)); return p; };
  const clear=why=>{ gen++; if(why) Music.hush(why); ['ew-teach','ew-listen'].forEach(x=>{ if(x!==why) Music.unhush(x); }); if(chantStop){ chantStop(); chantStop=null; } stopSpeech(); root.innerHTML=''; };   // why (GC3b): màn dạy hoặc nghe thì im nhạc nền; màn khác thì nhạc lại

  /* 1. chọn chủ đề – bạn đồng hành dẫn vào */
  function topics(){
    clear(); const hd=head('🌍 '+tr('Thế giới tiếng Anh','English world')); hd.appendChild(gradeUi()); root.append(hd, pal('Hello! Mình là cáo. Bé chọn một chủ đề để mình cùng khám phá nhé!','Hello! I\'m Fox. Pick a topic to explore together!', true));
    const L=EN_TOPICS.filter(lvOk), rev=L.filter(t=>!own(t)).sort((a, b)=>tl(b)-tl(a));   // ôn: lớp gần nhất trước
    const bk=settings.enBook, atSchool=t=>!!(bk && bk.u && t.ref && (t.ref[bk.b]||[]).indexOf(+bk.u)>=0);   // bản 185: bố mẹ chọn Unit đang học ở trường → chủ đề đó lên đầu, không khoá chủ đề khác
    const mine=L.filter(own).sort((a, b)=>atSchool(b)-atSchool(a));
    if(LV>=2 && !mine.length) root.appendChild(el('div','ewsep ewsoon', '🌱 '+tr(`Chủ đề lớp ${LV} đang được làm – mình ôn cùng cáo nhé`,`Grade ${LV} topics are coming – let's review with Fox`)));   // bản 187 (J0/N0)
    /* lối phụ thành nơi trên đảo: 🍿 rạp phim, 🔤 chữ cái (lớp 1 học kỳ 2 trở lên), 🔁 Ôn vui (vài ngày một lần) */
    const extra=[];
    if(typeof EnScene==='object') extra.push({go:'cinema', art:'cinema', ic:'🍿', vi:'Rạp phim', en:'Cinema', fn:cinema, cls:'ewdoor ewd-cinema'});
    if(LV>1 || (LV===1 && enTerm()===2)) extra.push({go:'letters', art:'letters', ic:'🔤', vi:'Chữ cái tiếng Anh', en:'English letters', fn:letters, cls:'ewdoor ewd-letters'});
    if(EnFun.due()) extra.push({go:'fun', art:'sign', ic:'🔁', vi:'Ôn vui với cáo', en:'Fun review', fn:fun, cls:'ewdoor ewd-fun'});
    root.appendChild(island(mine, rev, extra, atSchool));
  }
  /* ---------- 🏝️ EW5: ĐẢO TIẾNG ANH – mỗi chủ đề một nơi (tranh img/en/), chủ đề để ôn ở nửa đảo phía sau, nhạt hơn.
     Bé và cáo đứng ở bến; chạm một nơi thì cả hai đi tới (≤ 1 giây) rồi mới mở. Điện thoại: 2 nơi mỗi hàng, cuộn dọc. */
  const PLACE={animals:'farm', 'g1-animals':'farm', colors:'paints', 'g1-colours':'rainbow', body:'playground', 'g1-face':'playground', 'g1-family':'house', 'g1-home':'cottage',
    'g1-toys':'toyshop', 'g1-food':'bakery', 'g1-hello':'pier', 'g1-school':'school', 'g1-numbers':'castle', 'g1-move':'field', 'g1-park':'park'};
  const BGOF={farm:'farm', paints:'room', rainbow:'garden', playground:'park', house:'home', cottage:'home', toyshop:'shop', bakery:'kitchen', pier:'beach', school:'class', castle:'room', field:'park', park:'park', sign:'park'};
  const calm=()=>isCalm();
  function island(mine, rev, extra, atSchool){
    const scene=el('div','eiscene'), D='img/en/';
    const bg=el('img','eibg'); bg.decoding='async'; bg.src=D+'island.svg'; bg.alt=''; bg.draggable=false; scene.appendChild(bg);
    const items=[...mine.map(t=>({t})), ...rev.map(t=>({t, rev:true})), ...extra.map(x=>({x}))];   // thứ tự đọc: chủ đề của bé trước; vị trí trên đảo do layout() xếp (ôn ở nửa sau)
    /* bản 220: nút của mỗi nơi dựng ngay trong đợt gắn vào trang (không dựng hết từ đầu – đỡ một đoạn chặn ~150 ms ở máy chậm) */
    const mk=it=>{ const t=it.t, x=it.x, art=t ? PLACE[t.id] || 'sign' : x.art;
      const b=el('button', 'eiplace '+(t ? 'ewtopic' : x.cls)+(it.rev ? ' ewrev eirev' : ''));
      b.innerHTML=`<img class="eiart" src="${D+art}.svg" alt="" draggable="false" decoding="async">${art==='sign' ? `<span class="eisign">${t ? t.ic : x.ic}</span>` : ''}`
        +`<span class="eilabel">${t ? `<b class="ewen">${enSp(t.en)}</b>${LANG==='vi' ? `<small>${t.vi}</small>` : ''}` : `<b>${x.ic} ${tr(x.vi, x.en)}</b>`}</span>`;
      if(t){ b.dataset.id=t.id; b.style.setProperty('--tc', t.c); if(atSchool(t)) b.appendChild(el('span','ewschool','🏫'));
        if(t.id===store.get('enwTopic', '')) b.appendChild(el('span','ewlast','▶ '+tr('Chơi tiếp','Play on'))); }   // GC1: chủ đề bé chơi gần nhất – nhãn nhỏ, KHÔNG đổi chỗ
      else b.dataset.go=x.go;
      b.setAttribute('aria-label', t ? t.en+' – '+t.vi : tr(x.vi, x.en));
      b.onclick=()=>{ if(scene.dataset.busy) return; sfx.boing(); walkTo(it, ()=>{ if(t){ topic=t; store.set('enwTopic', t.id); doors(); } else x.fn(); }); };
      return b; };
    const P=items.map(it=>({it, b:null, st:null}));
    /* thêm các nơi theo đợt (6 nơi mỗi khung hình): trình duyệt tính kiểu từng phần, không chặn màn lâu trên máy chậm */
    const add=i=>{ if(!scene.isConnected && i) return; P.slice(i, i+6).forEach(p=>{ p.b=mk(p.it); if(p.st) Object.assign(p.b.style, p.st); scene.insertBefore(p.b, who); }); if(i+6<P.length) requestAnimationFrame(()=>add(i+6)); };
    /* bé và cáo ở bến */
    const k=typeof kidCur==='function' && kidCur(), who=el('div','eiwho', `<span class="eikid">${(k && k.av) || '🧒'}</span>${enwFox()}`); scene.appendChild(who);
    /* thế giới lớn dần: bạn nhỏ đi lại trên đường của đảo (TA2) */
    const K=EN_TOPICS.filter(t=>enwKnown(t)); let walk=null; if(K.length){ walk=el('div','ewworld eiwalk'); K.forEach((t, i)=>{ const w=el('span','ewwalker', t.ic); w.style.animationDelay=(-i*1.7)+'s'; w.style.left=(6+i*84/Math.max(1, K.length))+'%'; walk.appendChild(w); }); scene.appendChild(walk); }
    let lay=null;
    const layout=(w0)=>{ const w=w0 || scene.clientWidth || root.clientWidth || 800, n=w<520 ? 2 : w<820 ? 3 : w<1150 ? 4 : 5, CW=300, CH=285, top=40, gap=36;
      /* bản 213 (góp ý EW5): chủ đề đang học, Rạp phim và bến (bé + cáo) ở màn đầu; chủ đề ôn ở nửa dưới – bé 3–5 tuổi ít tự cuộn */
      const rv=P.filter(p=>p.it.rev), fr=P.filter(p=>!p.it.rev), rows=[]; for(let i=0;i<fr.length;i+=n) rows.push(fr.slice(i, i+n)); const r0=rows.length; for(let i=0;i<rv.length;i+=n) rows.push(rv.slice(i, i+n));
      const DG=rows.length>r0 ? 150 : 0, W=n*CW+60, H=top+rows.length*CH+DG+(DG ? 120 : 200), pc=(v, of)=>(v/of*100).toFixed(3)+'%';
      rows.forEach((r, j)=>{ const y=top+j*CH+(j>=r0 ? DG : 0), x0=(W-r.length*CW)/2;
        r.forEach((p, i)=>{ const x=x0+i*CW+20; p.pos={x:x+130, y:y+240}; p.st={left:pc(x, W), top:pc(y, H), width:pc(260, W), height:pc(CH-10, H)}; if(p.b) Object.assign(p.b.style, p.st); }); });
      scene.style.aspectRatio=W+' / '+H; scene.style.setProperty('--s', (w/W).toFixed(4));
      lay={W, H, dock:{x:W/2, y:DG ? top+r0*CH+DG-25 : H-70}}; if(walk) Object.assign(walk.style, DG ? {top:pc(top+r0*CH+10, H), height:pc(90, H)} : {top:pc(H-200, H), height:pc(90, H)});
      if(!scene.dataset.busy) place(lay.dock); };
    const place=pt=>{ who.style.left=(pt.x/lay.W*100).toFixed(3)+'%'; who.style.top=(pt.y/lay.H*100).toFixed(3)+'%'; };
    const walkTo=(it, fn)=>{ const p=P.find(q=>q.it===it); if(!lay || !p || calm()){ fn(); return; } scene.dataset.busy='1'; who.classList.add('walk'); place(p.pos);
      setTimeout(()=>{ delete scene.dataset.busy; who.classList.remove('walk'); if(root.isConnected) fn(); }, 950); };
    /* xếp chỗ trước khi gắn vào trang: bề ngang lấy từ khung .ew đã có (trừ lề) – không bắt trình duyệt tính lại cả trang */
    { const cs=getComputedStyle(root); layout(root.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)); }
    add(0); if(window.ResizeObserver){ let lw=0; const ro=new ResizeObserver(()=>{ if(!scene.isConnected){ ro.disconnect(); return; } if(Math.abs(scene.clientWidth-lw)>2){ lw=scene.clientWidth; layout(); } }); ro.observe(scene); }
    return scene;
  }
  /* 🔤 chữ cái: khung màu chàm riêng có nhãn 🌍 – không bao giờ cùng màn với chữ tiếng Việt */
  function letters(){
    clear('ew-teach'); root.append(head('🔤 '+tr('Chữ cái tiếng Anh','English letters'), topics), pal('Mỗi chữ có một âm đầu. Bé chọn một chữ nhé!','Each letter has a sound. Pick one!', true));
    const g=el('div','ewletters'); EN_G1_LETTERS.forEach(([ch])=>{ const b=el('button','ewletter', `<b>${ch}</b><i>🌍</i>`); b.dataset.ch=ch; b.onclick=()=>{ sfx.boing(); letter(ch); }; g.appendChild(b); }); root.appendChild(g);
  }
  function letter(ch){
    clear('ew-teach'); const L=EN_G1_LETTERS.find(x=>x[0]===ch), W=L[1].slice(0, 3);
    root.append(head('🔤 '+ch, letters));
    const big=el('div','ewlbig', `<b>${ch}</b><i>🌍 English</i>`), ws=el('div','ewwords');
    W.forEach(w=>{ const b=el('button','ewword', enwPic(w)+`<b><u>${w[1][0]}</u>${w[1].slice(1)}</b>`); b.onclick=()=>{ sfx.tap(); stopSpeech(); speakRaw(w[1], 'en'); EnSeen.add(w[1]); }; ws.appendChild(b); });
    const g=el('div','ewdoors ewtwo');
    const bf=el('button','ewdoor ewd-find', `<span class="ewdi">👂</span><b>${tr('Nghe và tìm','Listen and find')}</b><small>${tr('Tranh nào bắt đầu giống vậy?','Which one starts the same?')}</small>`); bf.dataset.go='find'; bf.onclick=()=>{ sfx.boing(); lfind(ch); };
    const bt=el('button','ewdoor ewd-trace', `<span class="ewdi">✍️</span><b>${tr('Tô chữ','Trace')}</b><small>${ch}</small>`); bt.dataset.go='trace'; bt.onclick=()=>{ sfx.boing(); ltrace(ch); };
    g.append(bf, bt); root.append(big, pal('Nghe này!','Listen!', false), ws, g);
    if(!Grown.on()) say([tr('Chữ này có âm đầu như','This letter sounds like the start of'), {lang:'en', text:W.map(w=>w[1]).join(', ')}]);
  }
  /* nghe âm đầu, chọn tranh: cáo đọc 2 từ ví dụ, bé tìm tranh bắt đầu giống vậy trong 3 tranh. Sai: cáo nói lại, không âm báo sai */
  function lfind(ch){
    clear('ew-teach'); const my=gen, ok=()=>my===gen && root.isConnected, L=EN_G1_LETTERS.find(x=>x[0]===ch);
    const dots=el('div','ewdots', '<i></i><i></i><i></i><i></i><i></i>'), box=el('div','ewoops'); root.append(head('👂 '+ch, ()=>letter(ch)), dots, box);
    let k=0; const round=()=>{ if(!ok()) return; if(k>=5){ box.innerHTML=''; box.append(pal('Bé nghe âm đầu giỏi lắm!','Great listening!', true)); later(()=>{ if(ok()) letter(ch); }, 2500); return; }
      dots.children[k].classList.add('on'); const T=pick(L[1]), ex=shuffle(L[1].filter(x=>x!==T)).slice(0, 2), others=shuffle(EN_G1_LETTERS.filter(x=>x[0]!==ch)).map(x=>pick(x[1])).filter((x, i, A)=>x[0]!==T[0] && !ex.some(e=>e[0]===x[0]) && A.findIndex(y=>y[0]===x[0])===i).slice(0, 2);   // EN-FIX: không hai tranh giống nhau
      box.innerHTML=''; box.append(pal(`Nghe: ${ex.map(x=>x[1]).join(', ')}… Tranh nào cũng bắt đầu như vậy?`, `Listen: ${ex.map(x=>x[1]).join(', ')}… Which one starts the same?`, false));
      if(!Grown.on()) say([tr('Nghe này:','Listen:'), {lang:'en', text:ex.map(x=>x[1]).join(', ')}, tr('Tranh nào cũng bắt đầu như vậy?','Which one starts the same?')]);
      const o=el('div','ewopts'); shuffle([T, ...others]).forEach(w=>{ const b=el('button','ewopt ewpicopt', enwPic(w)); b.dataset.w=w[1]; b.dataset.ok=w===T ? '1' : '';
        b.onclick=()=>{ stopSpeech(); if(w===T){ sfx.good(); b.classList.add('right'); EnSeen.add(w[1]); speakRaw(w[1], 'en'); k++; later(round, 1400); }
          else { sfx.tap(); b.classList.add('dim'); say([{lang:'en', text:w[1]}, tr('Âm đầu khác rồi. Mình nghe lại nhé!','Different sound. Let\'s listen again!'), {lang:'en', text:ex.map(x=>x[1]).join(', ')}]); } }; o.appendChild(b); });
      box.appendChild(o); };
    round();
  }
  function ltrace(ch){
    clear('ew-teach'); root.append(head('✍️ '+ch, ()=>letter(ch))); const area=el('div','ewtrace en-letter'); root.appendChild(area);
    if(typeof traceView==='function') traceView(area, 'en', ch);
  }
  /* cặp âm (âm cuối -s): cáo nói "cat" hoặc "cats", bé chạm tranh một con hay nhiều con. 6 lượt, sai thì cáo nói lại thật rõ */
  /* bản 186 (Bản E3): cặp âm cuối lấy từ mọi chủ đề bé đã tới có "minimal"; bắt đầu cặp dễ (-s /s/: cats, books), bé đúng liền 3 lượt thì thêm cặp khó (-s /z/: dogs, pens),
     chọn khác 2 lần thì quay về cặp dễ. Đúng: nghe lại cả hai từ cạnh nhau ("cat… cats!"), từ nhiều đọc chậm. Khác: nghe lại cả hai, không âm báo sai */
  function pairs(){
    clear('ew-teach'); const t=topic, my=gen, ok=()=>my===gen && root.isConnected, dots=el('div','ewdots', '<i></i><i></i><i></i><i></i><i></i><i></i>'), box=el('div','ewoops');
    root.append(head('🐱🐱 '+tr('Một hay nhiều?','One or many?'), play), dots, box); let k=0, streak=0, miss=0, hard=false;
    const P=[]; EN_TOPICS.filter(x=>x.minimal && (x===t || lvOk(x))).forEach(x=>x.minimal.forEach(m=>{ if(!P.some(q=>q[1]===m[1]) && !(typeof EnProbe==='object' && EnProbe.hold(m[1]))) P.push(m); }));
    const isZ=m=>!/[ptkf]s$/.test(m[2]), easy=P.filter(m=>!isZ(m)), hardP=P.filter(isZ);
    const both=(one, many)=>{ stopSpeech(); const A=typeof AIVoiceEn!=='undefined' && AIVoiceEn.ready; return A ? (async()=>{ await speakRaw(one+'…', 'en'); const c=await AIVoiceEn.synth(many+'!', true); await AIVoiceEn.play(c, speakGen); })().catch(()=>speakRaw(`${one}… ${many}!`, 'en')) : speakRaw(`${one}… ${many}!`, 'en'); };
    const round=()=>{ if(!ok()) return; if(k>=6){ box.innerHTML=''; box.append(pal('Bé nghe âm cuối giỏi lắm!','Great listening to the ending!', true)); later(()=>{ if(ok()) play(); }, 2500); return; }
      dots.children[k].classList.add('on'); const pool=hard && hardP.length ? P : (easy.length ? easy : P), [e, one, many]=pick(pool), pl=Math.random()<0.5, said=pl ? many : one;
      box.innerHTML=''; box.append(pal('Bé nghe nhé…','Listen…', true, said)); box.dataset.level=hard ? 'hard' : 'easy';
      const o=el('div','ewopts'); let first=true; [[false, e], [true, e+e+e]].sort(()=>Math.random()-0.5).forEach(([m, pic])=>{ const b=el('button','ewopt ewpicopt ewpair', `<span class="ewpic">${pic}</span>`); b.dataset.ok=m===pl ? '1' : '';
        b.onclick=()=>{ stopSpeech(); if(m===pl){ sfx.good(); b.classList.add('right'); both(one, many); EnSeen.add(one); if(first){ if(++streak>=3) hard=true; } k++; later(round, 1900); }
          else { first=false; streak=0; sfx.tap(); b.classList.add('dim'); if(++miss>=2){ hard=false; miss=0; } say([tr('Nghe kỹ âm cuối nhé:','Listen to the end:'), {lang:'en', text:`${one}… ${many}!`}, {lang:'en', text:said}]); } }; o.appendChild(b); });
      box.appendChild(o); };
    round();
  }
  /* 🔁 Ôn vui: 5 lượt ngắn với các từ có ít ngày gặp nhất (rồi tỉ lệ đúng lần đầu thấp). Không nhắc, không đếm ngày cho bé */
  function fun(){
    clear(); const my=gen, ok=()=>my===gen && root.isConnected, pool=EnFun.words(), dots=el('div','ewdots', '<i></i><i></i><i></i><i></i><i></i>'), box=el('div','ewoops');
    root.append(head('🔁 '+tr('Ôn vui','Fun review'), topics), dots, box); let k=0;
    const round=()=>{ if(!ok()) return; if(k>=5 || !pool.length){ EnFun.done(); box.innerHTML=''; box.append(pal('Bé nhớ nhiều từ ghê!','You remember so many words!', true)); later(()=>{ if(ok()) topics(); }, 2500); return; }
      dots.children[k].classList.add('on'); const W=pool[k % pool.length], others=shuffle(EnFun.all().filter(x=>x[1]!==W[1])).slice(0, 2);
      box.innerHTML=''; box.append(pal('Bé chạm vào…','Tap the…', true, W[1]));
      const o=el('div','ewopts'); let first=true; shuffle([W, ...others]).forEach(w=>{ const b=el('button','ewopt ewpicopt', enwPic(w)); b.dataset.ok=w===W ? '1' : '';
        b.onclick=()=>{ stopSpeech(); if(w===W){ sfx.good(); b.classList.add('right'); EnSeen.ask(W[1], first); speakRaw(W[1], 'en'); k++; later(round, 1300); }
          else { first=false; sfx.tap(); b.classList.add('dim'); say([tr('Ồ, đó là','Oh, that\'s'), {lang:'en', text:w[1]}, tr('. Mình nghe lại nhé:','. Listen again:'), {lang:'en', text:W[1]}]); } }; o.appendChild(b); });
      box.appendChild(o); };
    round();
  }
  /* 2. ba cửa của chủ đề */
  function doors(){
    clear(); const t=topic, art=PLACE[t.id] || 'sign';
    root.append(head(`${t.ic} ${enSp(t.en)}${LANG==='vi' ? ' · '+t.vi : ''}`, topics), pal(`${t.vi}! Bé muốn nghe, chơi hay nói?`, `${enSp(t.en)}! Listen, play or talk?`, true, enSp(t.en)));
    /* EW5: nơi đó phóng to – nền vẽ bằng bộ máy nền EW4; 3 cửa là 3 vật trong cảnh; từ của chủ đề là nhân vật, đồ vật trong cảnh */
    const sc=el('div','eiroom'), cv=document.createElement('canvas'); cv.className='eiroombg'; sc.appendChild(cv);
    const paint=()=>{ const r=sc.getBoundingClientRect(); if(!r.width || typeof EnScene!=='object') return; const d=Math.min(2, devicePixelRatio || 1); cv.width=Math.round(r.width*d); cv.height=Math.round(r.height*d);
      const x=cv.getContext('2d'); x.scale(d, d); EnScene.paintCover(x, r.width, r.height, BGOF[art] || 'park'); };
    const D=[['listen','📻','Nghe','Listen', listen],['play','🧸','Chơi','Play', play],['talk','🎤','Nói','Talk', talk]], g=el('div','ewdoors eiobjs');
    D.forEach(([id, ic, vi, en, fn])=>{ const b=el('button','ewdoor eiobj ewd-'+id, `<span class="ewdi">${ic}</span><b>${tr(vi, en)}</b><small>${LANG==='vi' ? en : ''}</small>`);
      b.dataset.door=id; b.onclick=()=>{ sfx.boing(); fn(); }; g.appendChild(b); });
    const strip=el('div','ewwords eiwords');
    t.words.forEach(w=>{ const fg=typeof EnFig==='object' && EnFig.has(w[1]);   // PF2 (bản 261): canvas, không toDataURL
      const b=el('button','ewword eiword', (fg ? '' : enwPic(w))+`<b class="ewen">${w[1]}</b>`); b.dataset.w=w[1];
      if(fg){ const c=EnFig.iconCanvas(w[1], 160, true); c.className='eifig'; c.setAttribute('aria-hidden','true'); b.prepend(c); }
      b.onclick=()=>{ sfx.tap(); stopSpeech(); speakRaw(w[1], 'en'); EnSeen.add(w[1]); animateOnce(b, 'eihop'); }; strip.appendChild(b); });
    sc.append(g, strip); root.appendChild(sc);
    requestAnimationFrame(paint); if(window.ResizeObserver){ let lw=0; const ro=new ResizeObserver(()=>{ if(!sc.isConnected){ ro.disconnect(); return; } const w=sc.clientWidth+'x'+sc.clientHeight; if(w!==lw){ lw=w; paint(); } }); ro.observe(sc); }
  }
  /* 🎧 Nghe: truyện hoặc chant */
  function listen(){
    clear('ew-listen'); const t=topic;
    root.append(head('🎧 '+tr('Nghe','Listen'), doors), pal('Bé nghe truyện hay hát chant cùng mình?','A story or a chant?', true));
    const g=el('div','ewdoors ewtwo');
    /* EW1: 🎬 Phim của chủ đề – thẻ bìa như Rạp phim (thay hai cửa Hoạt cảnh / Rạp phim) */
    if(typeof EnScene==='object'){ const sec=el('div','ewtfilms'), my=gen; sec.appendChild(el('h3', null, '🎬 '+tr('Phim của chủ đề','Topic films'))); const row=el('div','ewgrid'); sec.appendChild(row); root.appendChild(sec);
      EnScene.forTopic(t).then(()=>{ if(my!==gen) return; const L=topicFilms(t); if(!L.length){ sec.remove(); return; } L.forEach(x=>row.appendChild(filmCard(x, {back:listen}))); }); }
    const bs=el('button','ewdoor ewd-story', `<span class="ewdi">📖</span><b>${t.story.en}</b><small>${LANG==='vi' ? t.story.vi : ''}</small>`); bs.dataset.go='story'; bs.onclick=()=>{ sfx.boing(); story(); };
    g.appendChild(bs);
    if(t.chant){ const bc=el('button','ewdoor ewd-chant', `<span class="ewdi">🎵</span><b>${t.chant.en}</b><small>${LANG==='vi' ? t.chant.vi : ''}</small>`); bc.dataset.go='chant'; bc.onclick=()=>{ sfx.boing(); chant(); }; g.appendChild(bc); }
    else g.classList.remove('ewtwo');   // chủ đề nghe thêm: chỉ có truyện
    (t.rhymes || []).forEach(id=>{ const S=typeof STORIES!=='undefined' && STORIES.find(x=>x.id===id); if(!S) return;   // đồng dao đã có (vd. Buckle My Shoe ở chủ đề Đếm)
      const br=el('button','ewdoor ewd-rhyme', `<span class="ewdi">${S.ic}</span><b>${S.en}</b><small>${LANG==='vi' ? S.vi : ''}</small>`); br.dataset.go='rhyme';
      br.onclick=()=>{ sfx.boing(); clear('ew-listen'); const box=el('div','ewstory'); root.appendChild(box); const stop=startStories(box, {story:S, back:()=>{ chantStop=null; if(stop) stop(); listen(); }, noQuiz:true}); chantStop=stop; };
      g.appendChild(br); g.classList.remove('ewtwo'); });
    root.appendChild(g);
  }
  /* 🍿 PHIM0: RẠP PHIM – kệ phim của cấp bé đang học và cấp trước đó, xếp theo bộ; "Phim của tuần" (chủ đề đang học) đứng đầu 5 ngày.
     Hết phim không tự phát phim tiếp; bố mẹ đặt được số phim tối đa mỗi ngày */
  function films(){ const ok=x=>{ const l=EnScene.lvlOf(x), n=l==='mn' ? 0 : +l; return n===LV || n===LV-1; };
    const seen=new Set(); return EnScene.all().filter(x=>x && x.id && !seen.has(x.id) && seen.add(x.id) && ok(x)); }
  function seriesOf(x){ return x.series || 'lv'+(EnScene.lvlOf(x)==='mn' ? 0 : +EnScene.lvlOf(x)); }
  function nextFilm(x){ const L=films().filter(f=>seriesOf(f)===seriesOf(x)).sort((a, b)=>(a.ep || 0)-(b.ep || 0)); if(!x.series) return null; const i=L.indexOf(x); return i>=0 && i+1<L.length ? L[i+1] : null; }
  /* EW2: phim tuần ưu tiên phim của chủ đề đang học; chủ đề ôn của cấp dưới mới lấy phim cấp dưới; không có chủ đề thì phim đúng cấp đầu tiên chưa xem */
  function weekFilm(F){ const w=store.get('enFilmWeek', null), lvN=x=>{ const l=EnScene.lvlOf(x); return l==='mn' ? 0 : +l; };
    const mine=F.filter(f=>lvN(f)===LV).sort((a, b)=>(a.ep || 0)-(b.ep || 0)), cur=topic && F.find(f=>f.topic===topic.id) || mine.find(f=>!EnScene.seen(EnScene.key(f))) || mine[0];
    if(w && Date.now()-w.at<5*86400e3){ const f=F.find(x=>x.id===w.id); if(f && !(cur && lvN(f)<lvN(cur))) return f; }
    if(cur){ store.set('enFilmWeek', {id:cur.id, at:Date.now()}); return cur; } return null; }
  function filmTitle(x){ const t=EN_TOPICS.find(y=>y.id===x.topic); return x.title ? enSp(x.title) : (t ? enSp(t.en) : x.id); }
  function topicFilms(t){ const seen=new Set(), first=EnScene.of(t.id); return EnScene.all().filter(x=>x && x.topic===t.id && x.id && !seen.has(x.id) && seen.add(x.id)).sort((a, b)=>(b===first)-(a===first) || (a.ep || 0)-(b.ep || 0)); }
  function seriesName(k){ const n=/^lv(\d+)$/.exec(k), sn=(window.EN_SERIES || {})[k]; return n ? (n[1]==='0' ? tr('Mầm non','Preschool') : tr('Lớp '+n[1],'Grade '+n[1])) : Array.isArray(sn) ? tr(sn[0], sn[1]) : (sn || k); }
  /* phim nên xem tiếp: phim đầu tiên chưa xem của bộ (theo ep) */
  function nextUp(F, k){ return F.filter(f=>seriesOf(f)===k).sort((a, b)=>(a.ep || 0)-(b.ep || 0)).find(f=>!EnScene.seen(EnScene.key(f))) || null; }
  /* EW1: thẻ phim – bìa vẽ sau (mỗi lần một bìa), dấu Mới / ✓ / 📅, viền thở cho phim nên xem tiếp */
  /* EW2: dải "Mới" chỉ khi bé đã xem ít nhất một phim của bộ, hoặc phim mới thêm sau lần mở Rạp phim trước */
  let cinePrev=null;
  function isNew(x){ if(EnScene.seen(EnScene.key(x))) return false; const F=EnScene.all().filter(f=>f && seriesOf(f)===seriesOf(x));
    return F.some(f=>EnScene.seen(EnScene.key(f))) || !!(cinePrev && cinePrev.indexOf(x.id)<0); }
  function filmCard(x, o={}){ const seen=EnScene.seen(EnScene.key(x))>0, fresh=isNew(x), t=EN_TOPICS.find(y=>y.id===x.topic);
    const b=el('button','ewfilm'+(seen ? ' ewseen' : '')+(fresh ? ' ewnew' : '')+(o.next ? ' ewnext' : ''), `<span class="ewcov"><img alt="">${o.week || seen ? `<span class="ewmarks">${o.week ? '<i class="ewwk">📅</i>' : ''}${seen ? '<i class="ewok">✓</i>' : ''}</span>` : ''}${fresh ? `<i class="ewnewtag">${tr('Mới','New')}</i>` : ''}</span><b>${filmTitle(x)}</b>`);
    b.dataset.id=x.id; if(t) b.style.setProperty('--tc', t.c); EnScene.coverLater(b.querySelector('img'), x); b.onclick=()=>{ if(showQ){ pickToggle(x, b); return; } sfx.boing(); playFilm(x, o.back || cinema); }; return b; }
  /* GC1 phần 2: 🎟️ Suất chiếu tối nay – bé tự chọn 2–3 tập (vé số 1, 2, 3), phát lần lượt; tập sau vẫn chỉ chạy khi bé chạm; hết suất thì màn kết không còn tập sau */
  let showQ=null, pickBar=null;
  function pickToggle(x, b){ const i=showQ.indexOf(x); if(i>=0) showQ.splice(i, 1); else if(showQ.length<3) showQ.push(x); else return; sfx.tap(); pickPaint();
    if(showQ.length===3 && !pickToggle.full){ pickToggle.full=true; say(tr('Đủ rồi! Bấm nút chạy nhé!','That\'s three! Tap play!')); } }   // góp ý: bé mầm non chưa đọc chữ – cáo nói, một lần
  function pickPaint(){ document.querySelectorAll('.ewcinema .ewfilm').forEach(c=>{ const i=showQ ? showQ.findIndex(f=>f.id===c.dataset.id) : -1; let tk=c.querySelector('.ewtick');
      if(i<0){ if(tk) tk.remove(); c.classList.remove('picked'); return; } if(!tk){ tk=el('i','ewtick'); c.appendChild(tk); } tk.textContent='🎟️'+(i+1); c.classList.add('picked'); });
    if(pickBar){ const go=pickBar.querySelector('.ewpgo'); go.disabled=!showQ || showQ.length<1; go.innerHTML='▶ '+tr('Bắt đầu','Start')+(showQ && showQ.length ? ' ('+showQ.length+')' : ''); } }
  function weekNo(){ return Math.floor((Date.now()/86400e3+3)/7); }
  /* GC1 phần 2: kệ phim một bộ xếp theo lộ trình (tập kế tiếp ô đầu, rồi theo tập), giữ nguyên vị trí cả tuần (theo stable-game-order) */
  function weekOrder(k, L, nx){ const W=store.get('cineWeek', null), wk=weekNo(); let o=W && W.w===wk && W.ser ? W.ser[k] : null;
    if(!o){ o=(nx ? [nx] : []).concat(L.filter(x=>x!==nx)).map(x=>x.id); const N=W && W.w===wk ? W : {w:wk, ser:{}}; N.ser[k]=o; store.set('cineWeek', N); }
    const pos=id=>{ const i=o.indexOf(id); return i<0 ? 1e6 : i; }; return L.slice().sort((a, b)=>pos(a.id)-pos(b.id) || (a.ep || 0)-(b.ep || 0)); }
  let cineSer='';
  function cinema(){
    clear('ew-listen'); const my=gen; root.append(head('🍿 '+tr('Rạp phim','Cinema'), topics)); const box=el('div','ewcinema'); root.appendChild(box);
    const files=LV===0 ? ['mn'] : LV===1 ? ['mn', 'g1'] : ['g'+(LV-1), 'g'+LV];
    Promise.all(files.map(f=>EnScene.load(f))).then(()=>{ if(my!==gen) return; const F=films(); box.innerHTML='';
      cinePrev=store.get('enCineIds', null); store.set('enCineIds', F.map(x=>x.id));
      if(!F.length){ box.appendChild(pal('Rạp phim chưa có phim cho bé, mình nghe truyện nhé!','No films yet – try a story!', true)); return; }
      const wk=weekFilm(F);
      /* 1. băng Phim của tuần: một thẻ ngang to, không lặp thành thẻ thứ hai */
      if(wk){ const b=el('button','ewweek', `<span class="ewcov"><img alt=""></span><span class="ewwt"><small>📅 ${tr('Phim của tuần','Film of the week')}</small><b>${filmTitle(wk)}</b><small>${seriesName(seriesOf(wk))}${wk.ep ? ' · '+tr('Tập '+wk.ep, 'Episode '+wk.ep) : ''}</small></span><span class="ewweekplay">▶</span>`);
        b.dataset.id=wk.id; const t=EN_TOPICS.find(y=>y.id===wk.topic); if(t) b.style.setProperty('--tc', t.c); EnScene.coverLater(b.querySelector('img'), wk); b.onclick=()=>{ sfx.boing(); playFilm(wk, cinema); }; box.appendChild(b); }
      { showQ=null; pickBar=el('div','ewpick'); const tb=el('button','btn ewpbtn','🎟️ '+tr('Suất chiếu của bé','My film show')), go=el('button','btn ewpgo',''), no=el('button','btn ewpno','✖');
        const hint=el('span','ewphint', tr('Chọn 2–3 phim nhé!','Pick 2–3 films!'));
        const mode=on=>{ showQ=on ? [] : null; pickToggle.full=false; pickBar.classList.toggle('on', on); box.classList.toggle('picking', on); pickPaint(); if(on){ pickBar.scrollIntoView({block:'start'}); say(tr('Chọn hai hoặc ba phim nhé!','Pick two or three films!')); } };
        tb.onclick=()=>{ sfx.boing(); mode(true); say(tr('Con chọn 2 hoặc 3 phim cho suất chiếu nhé!','Pick 2 or 3 films for your show!')); };
        no.onclick=()=>{ sfx.tap(); mode(false); };
        go.onclick=()=>{ if(!showQ || !showQ.length) return; const q=showQ.slice(); sfx.boing(); mode(false); playFilm(q[0], cinema, q); };
        pickBar.append(tb, hint, go, no); box.appendChild(pickBar); pickPaint(); }
      /* GC1: 🔁 Bé hay xem – phim bé đã xem ≥ 2 ngày, tối đa 4, nhiều nhất trước (thứ tự giữ nguyên khi số lần bằng nhau) */
      { const fav=F.filter(x=>EnScene.seen(EnScene.key(x))>=2).sort((a, b)=>EnScene.seen(EnScene.key(b))-EnScene.seen(EnScene.key(a)) || (a.id<b.id ? -1 : 1)).slice(0, 4);
        if(fav.length){ const fb=el('div','ewfav'), g=el('div','ewgrid'); fb.appendChild(el('h3','ewgh', '🔁 '+tr('Bé hay xem','Your favourites'))); fav.forEach(x=>g.appendChild(filmCard(x))); fb.appendChild(g); box.appendChild(fb); } }
      /* 2. dải chọn bộ: mặc định bộ của cấp bé đang học */
      const groups={}; F.forEach(x=>{ (groups[seriesOf(x)]=groups[seriesOf(x)] || []).push(x); });
      const lvOf=k=>{ const l=EnScene.lvlOf(groups[k][0]); return l==='mn' ? 0 : +l; }, keys=Object.keys(groups).sort((a, b)=>lvOf(b)-lvOf(a));
      if(!groups[cineSer]) cineSer=keys.find(k=>lvOf(k)===LV) || keys[0];
      const strip=el('div','ewsers'+(keys.length>4 ? ' many' : '')), grid=el('div','ewgridbox');
      const show=()=>{ grid.innerHTML=''; strip.querySelectorAll('.ewser').forEach(b=>b.setAttribute('aria-pressed', String(b.dataset.series===cineSer)));
        const L=groups[cineSer].slice().sort((a, b)=>(a.ep || 0)-(b.ep || 0)), nx=nextUp(F, cineSer), byT=[];
        L.forEach(x=>{ let g=byT.find(y=>y.id===x.topic); if(!g) byT.push(g={id:x.topic, L:[]}); g.L.push(x); });
        /* một lưới liền; tiêu đề chủ đề chỉ khi bộ có chủ đề nhiều phim (bộ một phim mỗi chủ đề: viền thẻ theo màu chủ đề là đủ) */
        const multi=byT.some(g=>g.L.length>1), row=el('div','ewgrid'); grid.appendChild(row);
        if(!multi){ byT.length=0; byT.push({id:null, L:weekOrder(cineSer, L, nx)}); }
        byT.forEach(g=>{ const t=EN_TOPICS.find(y=>y.id===g.id); if(multi) row.appendChild(el('h3','ewgh', t ? `<span>${t.ic}</span> ${enSp(t.en)}` : g.id));
          g.L.forEach(x=>row.appendChild(filmCard(x, {week:x===wk, next:x===nx}))); }); pickPaint(); };
      keys.forEach(k=>{ const f=groups[k].slice().sort((a, b)=>(a.ep || 0)-(b.ep || 0))[0], c=(EnScene.scenesOf(f)[0].cast || ['fox'])[0];
        const b=el('button','ewser', `<span>${EnScene.CAST[c] || '🦊'}</span><b>${seriesName(k)}</b>`); b.dataset.series=k; b.onclick=()=>{ if(cineSer===k) return; sfx.tap(); cineSer=k; show(); }; strip.appendChild(b); });
      if(keys.length>4){ const wrap=el('div','ewserwrap'), l=el('button','ewsarr','‹'), r=el('button','ewsarr','›'); l.onclick=()=>strip.scrollBy({left:-240, behavior:'smooth'}); r.onclick=()=>strip.scrollBy({left:240, behavior:'smooth'}); wrap.append(l, strip, r); box.appendChild(wrap); }
      else box.appendChild(strip);
      box.appendChild(grid); show(); });
  }
  function playFilm(x, back=cinema, q=null){
    clear('ew-listen'); const my=gen; root.append(head('🎬 '+filmTitle(x), back)); const box=el('div','escn-box'+(EnScene.lvlOf(x)==='mn' ? ' escn-mn' : '')); root.appendChild(box);
    if(EnScene.dayFull()){ box.appendChild(pal('Hôm nay mình xem đủ phim rồi. Mai mình xem tiếp nhé!','That\'s enough films for today. More tomorrow!', true)); return; }
    EnScene.preview(box, x, ()=>{ if(my!==gen) return; const stop=EnScene.play(box, x, {back, next:()=>q ? q[q.indexOf(x)+1] || null : nextFilm(x), playNext:f=>playFilm(f, back, q)}); chantStop=stop; });
  }
  /* lối gọi cũ: mở phim 1 của chủ đề */
  function scene(){ const t=topic; EnScene.forTopic(t).then(sc=>{ if(sc) playFilm(sc, listen); }); }
  function story(){
    clear('ew-listen'); const box=el('div','ewstory'); root.appendChild(box);
    const stop=startStories(box, {story:enwStory(topic), back:()=>{ chantStop=null; if(stop) stop(); listen(); }, noQuiz:true}); chantStop=stop;
  }
  /* chant: 4 dòng theo nhịp nhạc chậm, bạn nhảy làm động tác (thẻ động tác của 💃 Nhảy cùng bạn), đếm 4 phách mỗi dòng. Không chấm điểm */
  function chant(){
    clear(); const t=topic, my=gen, L=t.chant.lines;
    root.append(head('🎵 '+t.chant.en, listen));
    const stagec=el('div','ewchant'), dancer=el('div','ewdancer','<span class="ewbody">🦊</span><span class="ewmove"></span>'), card=el('div','ewmcard'), beats=el('div','ewbeats','<i></i><i></i><i></i><i></i>'), lines=el('div','ewlines');
    L.forEach(([en, vi])=>{ const d=el('div','ewline', `<b>${enSp(en)}</b>${LANG==='vi' ? `<small>${vi}</small>` : ''}`); lines.appendChild(d); });
    const play=el('button','btn ewplay','▶️ '+tr('Hát cùng nhau','Chant together'));
    stagec.append(dancer, card, beats); root.append(stagec, lines, play);
    const moveOf=k=>enGest(k) || ['👏','Vỗ tay','Clap'];
    const show=k=>{ const m=moveOf(k); dancer.className='ewdancer ewm-'+(typeof k==='string' ? k : 'own'); dancer.querySelector('.ewmove').textContent=m[0]; card.innerHTML=`<span>${m[0]}</span><b>${tr(m[1], m[2])}</b>`; };
    show(L[0][2]);
    let beatRun=null; const quit=()=>{ if(beatRun){ beatRun.stop(); beatRun=null; } Music.unhush('chant'); };
    chantStop=()=>{ gen++; stopSpeech(); quit(); };
    let running=false; const bt=[...beats.children], big=/^(Clap your hands|Counting chant)$/.test(t.chant.en);
    const lineOn=i=>{ show(L[i][2]); lines.querySelectorAll('.ewline').forEach((d, j)=>d.classList.toggle('on', j===i)); bt.forEach(b=>b.classList.remove('on')); EnSeen.add(EnSeen.inText(t, L[i][0])); };
    const beatOn=k=>{ bt.forEach((b, j)=>b.classList.toggle('on', j<=k)); animateOnce(dancer, 'ewbeat'); };
    const run=async()=>{
      if(running) return; running=true; play.disabled=true; unlockAudio(); Music.hush('chant');   // GC3d: chant có nhạc đệm riêng
      for(let round=0; round<2; round++){
        if(round===1){ if(my!==gen) return; await say(tr('Giờ bé hát và làm cùng mình nhé!','Now you chant and move with me!')); }
        if(my!==gen) return; let from=0;
        if(AIVoiceEn.active() && actx){ beatRun=new EnChant(L.map(x=>x[0]), round ? (big ? 'move' : 'chant') : 'learn', lineOn, beatOn); from=await beatRun.run(); if(my!==gen) return; beatRun=null;
          if(from<0){ quit(); running=false; play.disabled=false; return; } }   // app bị ẩn giữa chừng: dừng, bé bấm hát lại
        for(let i=from;i<L.length;i++){ if(my!==gen) return;   // chưa có giọng AI (hoặc giọng lỗi giữa chừng): đọc theo nhịp cũ, không nhạc đệm
          const beat=650; lineOn(i);
          const tick=k=>{ if(my===gen && k<4){ beatOn(k); setTimeout(()=>tick(k+1), beat); } }; tick(0);
          await Promise.all([speakRaw(L[i][0], 'en'), new Promise(r=>setTimeout(r, beat*4))]);
        }
      }
      if(my!==gen) return; quit(); lines.querySelectorAll('.ewline').forEach(d=>d.classList.remove('on'));
      running=false; play.disabled=false; play.textContent='🔁 '+tr('Hát lại','Again'); sfx.good(); say(tr('Hay quá! Mình cùng làm động tác vui ghê!','Great moves! That was fun!'));
      if(typeof markToday==='function') markToday('enworld');
    };
    play.onclick=()=>{ sfx.tap(); run(); };
    say([tr('Bé xem bạn cáo làm động tác rồi làm theo nhé!','Watch Fox move, then copy!')]);
  }
  /* 🎮 Chơi – EW6 (bản 225): tối đa 4 ô to. "Gặp từ" và "Bạn cáo nói nhầm" luôn có; 2 ô còn lại xoay vòng mỗi ngày trong các trò có được của chủ đề
     (Trò Tiếng Anh, Một hay nhiều, Nghe và đưa, 🔍 Tìm trong tranh, 🖍️ Tô theo lời cáo, 🎈 Bóng bay từ, 🎁 Hộp quà bí mật). Trò bé chưa chơi có dải 🆕.
     "➕ Trò khác" mở lưới đủ trò ngay trong màn (không hộp thoại) */
  function playGames(){ const t=topic, G=[];
    G.push(['english','🌍','Trò Tiếng Anh','English games','Nghe và chọn hình','Listen and pick', ()=>{ window.EN_FOCUS=t.id; window.EN_FROM_WORLD=t.id; openGame('english'); }]);
    if(t.minimal && (LV>1 || (LV===1 && enTerm()===2))){ const m0=t.minimal[0]; G.push(['pairs', m0[0]+m0[0], 'Một hay nhiều?','One or many?', m0[1]+' · '+m0[2], m0[1]+' · '+m0[2], pairs]); }
    const FS=t.fetch && typeof FE_SCENES!=='undefined' && FE_SCENES.find(x=>x.id===t.fetch);   // bản 182: Nghe và đưa chỉ với đồ của chủ đề
    if(FS) G.push(['fetch', FS.ic, 'Nghe và đưa','Listen and bring', FS.vi, FS.en, ()=>{ window.FE_FOCUS={scene:FS.id, words:enwPool(t.words).map(w=>w[1])}; openGame('fetch'); }]);
    G.push(['find','🔍','Tìm trong tranh','Find it','Cáo hỏi, bé tìm','Fox asks, you find', ()=>enPlay('find')]);
    if(typeof PICS!=='undefined' && PICS.some(p=>!p.blank && !p.half && p.en && (t.words.every(w=>String(w[0])[0]==='#') || t.words.some(w=>new RegExp('\\b'+w[1]+'\\b','i').test(p.en)))))
      G.push(['paint','🖍️','Tô theo lời cáo','Colour with Fox','Cáo bảo tô màu gì','Fox says the colour', ()=>enPlay('paint')]);
    G.push(['balloon','🎈','Bóng bay từ','Word balloons','Nghe rồi chạm bóng','Listen, tap the balloon', ()=>enPlay('balloon')]);
    G.push(['box','🎁','Hộp quà bí mật','Mystery box','Đoán xem trong hộp','Guess what is inside', ()=>enPlay('box')]);
    return G; }
  function play(all){
    all=all===true; clear(); const t=topic, seen=store.get('enPlaySeen', [])||[];
    root.append(head('🎮 '+tr('Chơi','Play'), all ? play : doors), pal('Bé chọn trò nhé!','Pick a game!', !all));
    const g=el('div','ewdoors');
    const b0=el('button','ewdoor ewd-meet', `<span class="ewdi">🌟</span><b>${tr('Gặp từ','Meet words')}</b><small>${tr('Nhìn, làm, nói cùng cáo','Look, move, say with Fox')}</small>`); b0.dataset.go='meet'; b0.onclick=()=>{ sfx.boing(); meet(); }; g.appendChild(b0);
    const b1=el('button','ewdoor ewd-oops', `<span class="ewdi">🦊</span><b>${tr('Bạn cáo nói nhầm','Silly Fox')}</b><small>${tr('Bé dạy lại bạn cáo','Teach Fox the words')}</small>`); b1.dataset.go='oops'; b1.onclick=()=>{ sfx.boing(); oops(); }; g.appendChild(b1);
    const G=playGames(), dn=Math.floor(Date.parse(EnSeen.day()+'T12:00:00')/864e5) || 0, k=G.length;
    let today=all ? G : k<=2 ? G : [G[(dn*2)%k], G[(dn*2+1)%k]];
    /* góp ý reviewer: vừa 1 màn 3×2 – thêm 1 ô 🆕 (trò mới nhất bé chưa chơi, ngoài 2 ô hôm nay) và ô ➕ Trò khác */
    if(!all){ const nw=[...G].reverse().find(x=>!seen.includes(x[0]) && !today.includes(x)); if(nw) today=today.concat([nw]); }
    if(all) g.classList.add('ewall');
    today.forEach(([id, ic, vi, en, svi, sen, go])=>{ const b=el('button','ewdoor ewd-'+id, `<span class="ewdi">${ic}</span><b>${tr(vi, en)}</b><small>${tr(svi, sen)}</small>`+(seen.includes(id) ? '' : `<span class="ewnew">🆕</span>`)); b.dataset.go=id;
      b.onclick=()=>{ sfx.boing(); const s2=store.get('enPlaySeen', [])||[]; if(!s2.includes(id)){ s2.push(id); store.set('enPlaySeen', s2); } go(); }; g.appendChild(b); });
    if(!all && k>today.length){ const more=el('button','ewdoor ewmore', `<span class="ewdi">➕</span><b>${tr('Trò khác','More games')}</b><small>${tr('Xem đủ trò','See all games')}</small>`); more.dataset.go='more'; more.onclick=()=>{ sfx.tap(); play(true); }; g.appendChild(more); }
    root.appendChild(g);
  }
  /* EW6: 4 trò mới nằm ở js/en-play.js – nạp khi mở lần đầu */
  function enPlay(kind){
    clear(); const my=gen, T={find:['🔍','Tìm trong tranh','Find it'], paint:['🖍️','Tô theo lời cáo','Colour with Fox'], balloon:['🎈','Bóng bay từ','Word balloons'], box:['🎁','Hộp quà bí mật','Mystery box']}[kind];
    root.append(head(T[0]+' '+tr(T[1], T[2]), play));
    const go=()=>{ if(my!==gen || typeof EnPlay!=='object') return;
      EnPlay[kind]({root, topic, words:enwPool(topic.words), lv:LV, alive:()=>my===gen,
        end:area=>{ const e=el('div','ewdoors ewend'); [['🔁', tr('Chơi lại','Play again'), ()=>enPlay(kind)], ['🌟', tr('Gặp từ','Meet words'), meet], ['🎮', tr('Trò khác','Other games'), play]].forEach(([ic, lb, f])=>{ const b=el('button','ewdoor', `<span class="ewdi">${ic}</span><b>${lb}</b>`); b.onclick=()=>{ sfx.boing(); f(); }; e.appendChild(b); }); area.appendChild(e); } }); };
    if(typeof EnPlay==='object') return go();
    const s=document.createElement('script'); s.src='js/en-play.js'; s.onload=go; document.head.appendChild(s);
  }
  /* 🌟 Vòng gặp từ năm bước (dùng chung mọi chủ đề): (1) tranh to + tiếng → (2) cử chỉ cố định, cáo làm mẫu → (3) nói cùng (thang nói: chạm → nói cùng → nói sau)
     → (4) cáo nói đúng trước rồi mới nói nhầm, bé sửa → (5) phút cuối: "Cáo quên tên con này rồi", chờ rồi cáo nói. 3 từ ít ngày gặp nhất (mầm non 2–3 từ mới). Không âm báo sai */
  function meet(){
    clear('ew-teach'); const t=Object.assign({}, topic, {words:enwPool(topic.words)}), my=gen, W=enwFirst(t.words).slice(0, 3), ok=()=>my===gen && root.isConnected;
    const wait=ms=>new Promise(r=>setTimeout(r, ms));
    root.append(head('🌟 '+tr('Gặp từ','Meet words'), play));
    const area=el('div','ewmeet'), dots=el('div','ewdots'); root.append(dots, area);
    W.forEach(()=>dots.appendChild(el('i'))); const dot=i=>[...dots.children].forEach((d, j)=>d.classList.toggle('on', j<=i));
    const fox=(vi, en, enLine)=>{ const b=area.querySelector('.ewfox'); if(b){ b.innerHTML=`${enwFox()}<span>${tr(vi, en)}${enLine ? ` <b class="ewen">${enLine}</b>` : ''}</span>`; animateOnce(b, 'mg-pop'); }
      return say(enLine ? [tr(vi, en), {lang:'en', text:enLine}] : tr(vi, en)); };
    const pic=w=>{ area.innerHTML=''; const b=el('div','ewbub ewfox','${enwFox()}<span></span>'), p=el('button','ewbig', enwPic(w, 'ewbigpic')+`<b class="ewbigw">${w[1]}</b>`);
      p.onclick=()=>{ sfx.tap(); stopSpeech(); speakRaw(w[1], 'en'); EnSeen.add(w[1]); animateOnce(p, 'pulse1'); }; area.append(b, p); return p; };
    (async()=>{
      for(let i=0;i<W.length;i++){ const w=W[i]; if(!ok()) return; dot(i);
        const p=pic(w); animateOnce(p, 'ewpeek'); EnSeen.add(w[1]);
        await fox('Nhìn này!','Look!', w[1]); if(!ok()) return; await wait(300); await speakRaw(w[1], 'en'); if(!ok()) return;
        const g=enGest(w[4]); if(g){ const c=el('div','ewmcard ewgest', `<span>${g[0]}</span><b>${tr(g[1], g[2])}</b>`); area.appendChild(c); animateOnce(c, 'ewbeat');
          await fox('Làm cùng mình nhé!','Do it with me!', w[1]); if(!ok()) return; await wait(1200); }
        if(!ok()) return; await fox('Cùng nói nào!','Say it together!', w[1]); if(!ok()) return;
        await wait(1800); if(!ok()) return; await speakRaw(enwSay(w), 'en'); if(!ok()) return; await wait(900);
      }
      if(!ok()) return; dot(W.length);
      const w=pick(W), other=pick(t.words.filter(x=>x!==w)); pic(w);
      await fox('Ơ, con gì đây nhỉ…','Hmm, what is this…', enwSay(other).replace('!','?')); if(!ok()) return;
      await new Promise(done=>{ const row=el('div','ewyn'), no=el('button','btn ewno','🙅 '+tr('Không phải!','No!')); row.appendChild(no); area.appendChild(row);
        no.onclick=()=>{ sfx.tap(); row.remove(); const opts=el('div','ewopts'); let tries=0;
          [w, other].sort(()=>Math.random()-0.5).forEach(c=>{ const b=el('button','ewopt', `${enwPic(c)}<b>${c[1]}</b>`); b.dataset.w=c[1];
            b.onclick=()=>{ if(opts.dataset.done) return; tries++;
              if(c===w){ opts.dataset.done='1'; sfx.good(); burstAt(b, 10); area.dataset.thanks='1'; EnSeen.ask(w[1], tries===1); EnSeen.add(w[1]); fox('Cảm ơn bạn đã dạy mình!','Thank you for teaching me!', enwSay(w)).then(done); }
              else { b.classList.add('dim'); b.disabled=true; speakRaw(c[1], 'en'); fox('Hmm, chưa phải. Thử cái kia nhé!','Hmm, try the other one!'); } }; opts.appendChild(b); });
          area.appendChild(opts); fox('Mình nhầm à? Vậy là gì? Bé chỉ mình với!','Oops! What is it then?'); }; });
      if(!ok()) return; await wait(600);
      const r=W[0], r2=pick(t.words.filter(x=>x!==r)); pic(r); area.querySelector('.ewbigw').textContent='?'; area.dataset.recall='1';
      await fox('Ơ, mình quên tên con này rồi… Bé nhớ không?','Oh, I forgot this one… Do you remember?'); if(!ok()) return;
      const opts=el('div','ewopts'); let tapped=false, tries=0; area.appendChild(opts);
      [r, r2].sort(()=>Math.random()-0.5).forEach(c=>{ const b=el('button','ewopt', `${enwPic(c)}<b>${c[1]}</b>`); b.dataset.w=c[1];
        b.onclick=()=>{ if(tapped) return; tries++; if(c===r){ tapped=true; sfx.good(); EnSeen.ask(r[1], tries===1); } else { b.classList.add('dim'); b.disabled=true; } }; opts.appendChild(b); });
      await wait(2600); if(!ok()) return; area.querySelector('.ewbigw').textContent=r[1];
      await fox(tapped ? 'Đúng rồi, bé nhớ giỏi ghê!' : 'À nhớ rồi!', tapped ? 'Yes! Great memory!' : 'Oh, I remember!', enwSay(r)); EnSeen.add(r[1]); if(!ok()) return;
      area.dataset.done='1'; if(typeof markToday==='function') markToday('enworld'); if(typeof Metrics!=='undefined') Metrics.mark();
      await wait(1200); if(ok()) play();
    })();
  }
  /* 🙊 Bạn cáo nói nhầm: cáo gọi tên một hình (thường là sai), bé chạm "Không phải!" rồi chỉ từ đúng – cáo cảm ơn. Không phạt, không lượt */
  function oops(){
    clear(); const t=Object.assign({}, topic, {words:enwPool(topic.words)}), my=gen;
    root.append(head('🦊 '+tr('Bạn cáo nói nhầm','Silly Fox'), play));
    const dots=el('div','ewdots', '<i></i><i></i><i></i><i></i><i></i>'), area=el('div','ewoops'); root.append(dots, area);   // TA1: chấm tiến độ 5 lượt
    let last=null, n=0, intro=null;
    const pickWord=()=>EnSeen.order(t.words.filter(w=>w!==last))[0];   // ưu tiên từ gặp ít ngày
    const round=()=>{ if(my!==gen) return;
      if(++n>5){ area.innerHTML=''; area.dataset.done='1'; area.appendChild(el('div','ewbub ewfox', `${enwFox()}<span>${tr('Cảm ơn bé đã dạy mình! Mình nhớ rồi.','Thanks for teaching me! I remember now.')}</span>`));   // bản 189: 5 lượt rồi dừng yên tĩnh
        /* TA1: kết thúc yên tĩnh – không tự chuyển trang, bé chọn 1 trong 3 */
        const end=el('div','ewdoors ewend'); [['🔁', tr('Chơi lại','Play again'), oops], ['🌟', tr('Gặp từ','Meet words'), meet], ['🎮', tr('Trò khác','Other games'), play]].forEach(([ic, lb, go])=>{ const b=el('button','ewdoor', `<span class="ewdi">${ic}</span><b>${lb}</b>`); b.onclick=()=>{ sfx.boing(); go(); }; end.appendChild(b); }); area.appendChild(end);
        say(tr('Cảm ơn bé đã dạy mình! Mình nhớ rồi.','Thanks for teaching me! I remember now.')); return; }
      dots.children[n-1].classList.add('on');
      const w=pickWord(); last=w; EnSeen.add(w[1]);
      const silly=Math.random()<0.7, other=pick(t.words.filter(x=>x!==w)), said=silly ? other : w;
      area.innerHTML=''; area.dataset.word=w[1]; area.dataset.said=said[1];
      const pic=el('div','ewbig', enwPic(w, 'ewbigpic'));
      const bub=el('div','ewbub ewfox', `${enwFox()}<span><b class="ewen">${enwSay(said)}</b></span>`);
      const row=el('div','ewyn'), yes=el('button','btn ewyes','👍 '+tr('Đúng rồi!','Yes!')), no=el('button','btn ewno','🙅 '+tr('Không phải!','No!'));
      row.append(yes, no); area.append(bub, pic, row);
      const foxSays=(vi, en, enLine)=>{ bub.innerHTML=`${enwFox()}<span>${tr(vi, en)}${enLine ? ` <b class="ewen">${enLine}</b>` : ''}</span>`; animateOnce(bub, 'mg-pop'); return say(enLine ? [tr(vi, en), {lang:'en', text:enLine}] : tr(vi, en)); };
      (intro || Promise.resolve()).then(()=>{ intro=null; if(my===gen && area.dataset.word===w[1] && !row.dataset.used) speakRaw(enwSay(said), 'en'); });
      const next=()=>setTimeout(()=>{ if(my===gen) round(); }, 1800);
      yes.onclick=()=>{ sfx.tap(); row.dataset.used='1';
        if(!silly){ sfx.good(); burstAt(pic, 10); area.dataset.thanks='1'; foxSays('Đúng rồi! Cảm ơn bạn!','Yes! Thank you!', enwSay(w)).then(next); }
        else foxSays('Ơ… bé nhìn kỹ lại giúp mình nhé. Có đúng không?','Hmm… look again. Is that right?'); };
      no.onclick=()=>{ sfx.tap(); row.dataset.used='1';
        if(!silly){ foxSays('Ơ, lần này mình nói đúng mà!','Oh, this time I was right!', enwSay(w)).then(next); return; }
        row.remove(); const opts=el('div','ewopts'), choices=[w, said, pick(t.words.filter(x=>x!==w && x!==said))].filter(Boolean).sort(()=>Math.random()-0.5);
        let tries=0;
        choices.forEach(c=>{ const b=el('button','ewopt', `${enwPic(c)}<b>${c[1]}</b>`); b.dataset.w=c[1];
          b.onclick=()=>{ if(opts.dataset.done) return; tries++;
            if(c===w){ opts.dataset.done='1'; EnSeen.ask(w[1], tries===1); sfx.good(); burstAt(b, 12); b.classList.add('right'); area.dataset.thanks='1'; EnSeen.add(w[1]);
              foxSays('Cảm ơn bạn đã dạy mình! Đây là…','Thank you for teaching me! It\'s…', enwSay(w)).then(next); }
            else { b.classList.add('dim'); b.disabled=true; speakRaw(c[1], 'en'); foxSays('Hmm, chưa phải đâu. Mình thử từ khác nhé!','Hmm, not that one. Let\'s try another!'); } };
          opts.appendChild(b); });
        area.appendChild(opts); foxSays('Mình nói nhầm à? Vậy đây là gì? Bé chỉ mình với!','Oops! Then what is it? Show me!'); };
    };
    intro=say(tr('Bạn cáo hay nói nhầm lắm. Bé nghe cáo nói, sai thì chạm Không phải nhé!','Fox makes silly mistakes. If Fox is wrong, tap No!')); round();   // sửa: vẽ tranh và nút ngay, không chờ câu mở đầu đọc xong
  }
  /* 🎤 Nói: mở thẻ Bé nói tiếng Anh của Studio với từ của chủ đề */
  function talk(){
    const t=topic; EnSeen.add(t.words.map(w=>w[1]));
    const cv=w=>w[0][0]==='#' ? {c:w[0], w:w[1]} : {e:w[0], w:w[1]};
    let pat=null; if(t.frame){ const f=pick(t.frame.fill), w=t.words.find(x=>x[1]===f); pat=Object.assign(w ? cv(w) : {e:t.ic}, {w:enSp(t.frame.s.replace(/_+/, f)), pat:true}); }   // lớp 1: thêm một mẫu câu
    if(!studioOk() || PickSay.on()) return talkNoCam();   // HN3: chọn hình thay nói thì không mở camera
      // bản 189: bố mẹ chưa cho phép Studio / camera → không mở camera, không hỏi quyền
    window.EN_WORLD_TOPIC=[t.id, t.ic, t.words.map(cv), pat];
    openGame('studio');
  }
  /* bản 189: 🎤 Nói không camera – cáo nói mẫu, chờ bé nói theo, cáo nói lại. Không ghi âm, không chấm. 5 từ rồi dừng yên tĩnh */
  function talkNoCam(){
    clear(); const t=topic, my=gen, ok=()=>my===gen;
    root.append(head('🎤 '+tr('Nói theo bạn cáo','Say it with Fox'), play));
    const area=el('div','ewoops ewtalk0'); root.appendChild(area);
    const W=EnSeen.order(t.words.slice()).slice(0, 5), wait=ms=>new Promise(r=>setTimeout(r, ms));
    (async()=>{
      for(let i=0;i<W.length;i++){ if(!ok()) return; const w=W[i];
        area.querySelectorAll('.ewbig,.ewbub').forEach(x=>x.remove());
        const bub=el('div','ewbub ewfox', `${enwFox()}<span><b class="ewen">${enwSay(w)}</b></span>`), pic=el('div','ewbig', enwPic(w, 'ewbigpic'));
        area.prepend(bub, pic); area.dataset.word=w[1];
        await speakRaw(enwSay(w), 'en'); if(!ok()) return;
        bub.innerHTML=`${enwFox()}<span>${tr('Bé nói theo nhé!','Your turn!')}</span>`; await say(tr('Bé nói theo nhé!','Your turn!')); if(!ok()) return;
        if(PickSay.on()){ const o=pick(t.words.filter(x=>x[1]!==w[1])), L=shuffle([w, o]); let r; await new Promise(res=>{ r=PickSay.row(area, L.map(x=>({ic:enwPic(x), t:x[1], say:()=>speakRaw(x[1], 'en')})), res); setTimeout(res, PickSay.WAIT); }); r.remove(); }
        else await wait(2600);
        if(!ok()) return;
        bub.innerHTML=`${enwFox()}<span><b class="ewen">${enwSay(w)}</b></span>`; await speakRaw(enwSay(w), 'en'); EnSeen.add(w[1]); if(!ok()) return; await wait(700); }
      if(!ok()) return; area.dataset.done='1'; if(typeof markToday==='function') markToday('enworld');
      await say(tr('Bé nói hay lắm! Mình nghỉ chút nhé.','Lovely speaking! Let\'s take a little break.')); await wait(1500); if(ok()) play();
    })();
  }
  /* GC1 (lỗi chủ dự án báo): vào Thế giới tiếng Anh luôn mở đảo. Chỉ lối nào truyền rõ chủ đề (window.ENW_GO = id, dùng một lần – Học tiếp / lộ trình) mới đi thẳng vào chủ đề.
     enwTopic vẫn lưu chủ đề gần nhất (đảo gắn nhãn ▶ Chơi tiếp, en-probe, truyện giờ ngủ dùng) */
  /* NB3: bìa phim trên giá sách Nhà của bé mở thẳng phim đó (window.ENW_FILM = khoá phim, dùng một lần); xem xong về đảo */
  const fk=window.ENW_FILM; window.ENW_FILM=null;
  if(fk && typeof EnScene==='object'){ topics(); const my=gen, files=LV===0 ? ['mn'] : LV===1 ? ['mn', 'g1'] : ['g'+(LV-1), 'g'+LV];
    Promise.all(files.map(f=>EnScene.load(f))).then(()=>{ if(my!==gen) return; const x=EnScene.all().find(s=>s && EnScene.key(s)===fk); if(x) playFilm(x, topics); }); }
  else { const go=window.ENW_GO; window.ENW_GO=null; const g=go && EN_TOPICS.find(t=>t.id===go);
    if(g && lvOk(g)){ topic=g; store.set('enwTopic', g.id); doors(); } else topics(); }
  return ()=>{ gen++; if(chantStop) chantStop(); stopSpeech(); };
}
GAMES.enworld = {ic:'🎡', vi:'Thế giới tiếng Anh', en:'English world', bg:'#7b8fd6', start:startEnWorld, mascot:false};   // bạn đồng hành là cáo – không hiện thêm gấu
