'use strict';
/* =========================================================
   DỮ LIỆU SONG NGỮ
   Mục hình: [emoji, tên Việt, tiếng kêu Việt, tên Anh, tiếng kêu Anh]
   ========================================================= */
const nm  = a => LANG==='en' ? a[3] : a[1];
const snd = a => LANG==='en' ? a[4] : a[2];
const rec = a => ({rec:a[0], text:nm(a)});           // đọc tên (ưu tiên giọng bố mẹ thu)

const NUM = {
  vi:['không','một','hai','ba','bốn','năm','sáu','bảy','tám','chín','mười'],
  en:['zero','one','two','three','four','five','six','seven','eight','nine','ten']
};
const num = n => NUM[LANG][n];

/* chữ cái: [chữ, cách đọc, từ ví dụ, hình, câu đọc] */
const LETTERS_VI = [
  ['A','a','Áo','👕','cái áo'],['Ă','á','Ăn','🍚','ăn cơm'],['Â','ớ','Âm nhạc','🎵','âm nhạc'],
  ['B','bờ','Bò','🐄','con bò'],['C','cờ','Cá','🐟','con cá'],['D','dờ','Dê','🐐','con dê'],
  ['Đ','đờ','Đèn','💡','cái đèn'],['E','e','Em bé','👶','em bé'],['Ê','ê','Ếch','🐸','con ếch'],
  ['G','gờ','Gà','🐔','con gà'],['H','hờ','Hoa','🌸','bông hoa'],['I','i','Ỉn','🐷','chú ỉn'],
  ['K','ca','Kẹo','🍬','cái kẹo'],['L','lờ','Lá','🍃','chiếc lá'],['M','mờ','Mèo','🐱','con mèo'],
  ['N','nờ','Nho','🍇','chùm nho'],['O','o','Ong','🐝','con ong'],['Ô','ô','Ô','☂️','cái ô'],
  ['Ơ','ơ','Ớt','🌶️','quả ớt'],['P','pờ','Pin','🔋','cục pin'],['Q','quờ','Quà','🎁','hộp quà'],
  ['R','rờ','Rùa','🐢','con rùa'],['S','sờ','Sao','⭐','ngôi sao'],['T','tờ','Táo','🍎','quả táo'],
  ['U','u','Ủng','👢','đôi ủng'],['Ư','ư','Ưng','🦅','chim ưng'],['V','vờ','Voi','🐘','con voi'],
  ['X','xờ','Xe','🚗','xe ô tô'],['Y','i dài','Y tá','👩‍⚕️','cô y tá']
];
const LETTERS_EN = [
  ['A','ay','Apple','🍎','apple'],['B','bee','Ball','⚽','ball'],['C','see','Cat','🐱','cat'],
  ['D','dee','Dog','🐶','dog'],['E','ee','Egg','🥚','egg'],['F','ef','Fish','🐟','fish'],
  ['G','jee','Grapes','🍇','grapes'],['H','aitch','Hat','🎩','hat'],['I','eye','Ice cream','🍦','ice cream'],
  ['J','jay','Juice','🥤','juice'],['K','kay','Key','🔑','key'],['L','el','Lion','🦁','lion'],
  ['M','em','Moon','🌙','moon'],['N','en','Nose','👃','nose'],['O','oh','Orange','🍊','orange'],
  ['P','pee','Pig','🐷','pig'],['Q','cue','Queen','👸','queen'],['R','ar','Rabbit','🐰','rabbit'],
  ['S','ess','Sun','☀️','sun'],['T','tee','Tree','🌳','tree'],['U','you','Umbrella','☂️','umbrella'],
  ['V','vee','Violin','🎻','violin'],['W','double you','Whale','🐳','whale'],['X','ex','Fox','🦊','fox'],
  ['Y','why','Yarn','🧶','yarn'],['Z','zee','Zebra','🦓','zebra']
];
const LETTERS = () => LANG==='en' ? LETTERS_EN : LETTERS_VI;

const ANIMALS = [
  ['🐱','con mèo','meo meo','cat','meow meow'],['🐶','con chó','gâu gâu','dog','woof woof'],
  ['🐔','con gà','cục ta cục tác','chicken','cluck cluck'],['🦆','con vịt','cạp cạp','duck','quack quack'],
  ['🐄','con bò','ụm bò','cow','moo'],['🐷','con lợn','ủn ỉn','pig','oink oink'],
  ['🐐','con dê','be be','goat','maa'],['🐴','con ngựa','hí hí','horse','neigh'],
  ['🐘','con voi','','elephant',''],['🦁','sư tử','gầm gừ','lion','roar'],
  ['🐯','con hổ','gầm gừ','tiger','roar'],['🐒','con khỉ','khẹc khẹc','monkey','ooh ooh ah ah'],
  ['🐸','con ếch','ộp ộp','frog','ribbit'],['🐦','con chim','chíp chíp','bird','tweet tweet'],
  ['🐭','con chuột','chít chít','mouse','squeak squeak'],['🐝','con ong','vo ve','bee','buzz buzz'],
  ['🐟','con cá','','fish',''],['🐢','con rùa','','turtle',''],['🐰','con thỏ','','rabbit',''],
  ['🐻','con gấu','','bear',''],['🦒','hươu cao cổ','','giraffe',''],['🐧','chim cánh cụt','','penguin',''],
  ['🦀','con cua','','crab',''],['🐑','con cừu','be be','sheep','baa baa'],['🦓','ngựa vằn','','zebra',''],
  ['🐼','gấu trúc','','panda',''],['🐨','gấu túi','','koala',''],['🦋','con bướm','','butterfly',''],
  ['🐌','con ốc sên','','snail',''],['🐬','cá heo','','dolphin',''],['🐳','cá voi','','whale',''],
  ['🐙','bạch tuộc','','octopus','']
];
const FRUITS = [
  ['🍎','quả táo','','apple',''],['🍌','quả chuối','','banana',''],['🍊','quả cam','','orange',''],
  ['🍇','chùm nho','','grapes',''],['🍉','dưa hấu','','watermelon',''],['🍓','quả dâu','','strawberry',''],
  ['🍍','quả dứa','','pineapple',''],['🥭','quả xoài','','mango',''],['🍐','quả lê','','pear',''],
  ['🍑','quả đào','','peach',''],['🍒','quả anh đào','','cherries',''],['🥥','quả dừa','','coconut',''],
  ['🥝','quả kiwi','','kiwi',''],['🍋','quả chanh','','lemon',''],['🍈','dưa lưới','','melon','']
];
const VEGGIES = [
  ['🥕','củ cà rốt','','carrot',''],['🌽','bắp ngô','','corn',''],['🍅','quả cà chua','','tomato',''],
  ['🥒','quả dưa chuột','','cucumber',''],['🥦','súp lơ xanh','','broccoli',''],['🍆','quả cà tím','','eggplant',''],
  ['🥔','củ khoai tây','','potato',''],['🌶️','quả ớt','','chili pepper',''],
  ['🍄','cây nấm','','mushroom',''],['🎃','quả bí ngô','','pumpkin',''],['🥬','rau cải','','lettuce',''],
  ['🥜','hạt lạc','','peanuts','']
];
const FOODS = [
  ['🍚','bát cơm','','rice',''],['🍜','bát phở','','noodle soup',''],['🍞','bánh mì','','bread',''],
  ['🥚','quả trứng','','egg',''],['🥛','cốc sữa','','milk',''],['🍰','bánh ngọt','','cake',''],
  ['🍦','cây kem','','ice cream',''],['🍪','bánh quy','','cookie',''],['🍬','cái kẹo','','candy',''],
  ['🍗','đùi gà','','chicken leg',''],['🍕','bánh pizza','','pizza',''],['🍔','bánh hamburger','','hamburger',''],
  ['🍯','hũ mật ong','','honey',''],['🧀','phô mai','','cheese',''],
  ['🍿','bỏng ngô','','popcorn',''],['🥟','bánh bao','','dumpling',''],['🍙','cơm nắm','','rice ball',''],
  ['🎂','bánh sinh nhật','','birthday cake',''],['🍩','bánh vòng','','donut',''],['🥞','bánh kếp','','pancakes',''],
  ['🍫','sô cô la','','chocolate',''],['🥤','cốc nước','','drink',''],['🍳','trứng rán','','fried egg','']
];
const THINGS2 = [
  ['🛏️','cái giường','','bed',''],['💺','cái ghế','','seat',''],['🚪','cái cửa','','door',''],
  ['📖','quyển sách','','book',''],['✏️','cái bút chì','','pencil',''],['✂️','cái kéo','','scissors',''],
  ['⏰','đồng hồ','tích tắc','clock','tick tock'],['🧸','gấu bông','','teddy bear',''],['⚽','quả bóng','','ball',''],
  ['🎈','bóng bay','','balloon',''],['☂️','cái ô','','umbrella',''],['👟','đôi giày','','shoes',''],
  ['👕','cái áo','','T-shirt',''],['🧢','cái mũ','','cap',''],
  ['🥄','cái thìa','','spoon',''],['🥣','cái bát','','bowl',''],['📱','điện thoại','reng reng','phone','ring ring'],
  ['📺','ti vi','','TV',''],['💡','bóng đèn','','light bulb',''],['🔑','chìa khoá','','key',''],
  ['🧦','đôi tất','','socks',''],['👓','cái kính','','glasses',''],['🛁','bồn tắm','','bathtub',''],
  ['🎒','cặp sách','','backpack',''],['🖍️','bút sáp màu','','crayon',''],
  ['🥁','cái trống','tùng tùng','drum','boom boom']
];
const VEHICLES = [
  ['🚗','ô tô','bim bim','car','beep beep'],['🚌','xe buýt','','bus',''],['🚲','xe đạp','kính coong','bicycle','ring ring'],
  ['🛵','xe máy','brừm brừm','scooter','vroom vroom'],['🚒','xe cứu hoả','o e o e','fire truck','nee naw nee naw'],
  ['🚑','xe cứu thương','o e o e','ambulance','nee naw nee naw'],['🚓','xe cảnh sát','o e o e','police car','nee naw nee naw'],
  ['🚜','máy cày','','tractor',''],['🚂','tàu hoả','xình xịch','train','choo choo'],['✈️','máy bay','ù ù','airplane','whoosh'],
  ['🚁','máy bay trực thăng','phành phạch','helicopter','chop chop'],['🚢','tàu thuỷ','tu tu','ship','toot toot'],
  ['⛵','thuyền buồm','','sailboat',''],['🚀','tên lửa','','rocket',''],['🚚','xe tải','','truck',''],
  ['🚛','xe công-ten-nơ','','big truck','']
];
const CATS = [
  {id:'animals', ic:'🐶', vi:'Con vật',  en:'Animals',  items:ANIMALS,  anim:'a-walk'},
  {id:'fruits',  ic:'🍎', vi:'Trái cây', en:'Fruits',   items:FRUITS,   anim:'a-jelly'},
  {id:'veggies', ic:'🥕', vi:'Rau củ',   en:'Vegetables', items:VEGGIES, anim:'a-jelly'},
  {id:'foods',   ic:'🍚', vi:'Đồ ăn',    en:'Food',     items:FOODS,    anim:'a-jelly'},
  {id:'things',  ic:'🧸', vi:'Đồ vật',   en:'Things',   items:THINGS2,  anim:'a-swing'},
  {id:'vehicles',ic:'🚗', vi:'Xe cộ',    en:'Vehicles', items:VEHICLES, anim:'a-drive'}
];
const catName = c => LANG==='en' ? c.en : c.vi;
/* câu giới thiệu một mục: "con mèo. Con mèo kêu meo meo" / "cat. The cat says meow meow" */
function talk(a, cat){
  const s=snd(a);
  if(!s) return [rec(a)];
  if(LANG==='en') return [rec(a), `. The ${a[3]} ${cat && cat.id==='vehicles' ? 'goes' : 'says'} ${s}`];
  return [rec(a), `. ${a[1]} kêu ${s}`];
}

/* màu sắc: [mã màu, Việt, Anh, hình giống, tên giống Việt, tên giống Anh] */
const SCOLORS = [
  ['#ff3b30','đỏ','red','🍎','quả táo','an apple'],['#ff9500','cam','orange','🍊','quả cam','an orange'],
  ['#ffd60a','vàng','yellow','🍌','quả chuối','a banana'],['#34c759','xanh lá','green','🍃','chiếc lá','a leaf'],
  ['#0a84ff','xanh dương','blue','🐳','cá voi','a whale'],['#af52de','tím','purple','🍇','chùm nho','grapes'],
  ['#ff6fb5','hồng','pink','🌸','bông hoa','a flower'],['#9a5b2e','nâu','brown','🐻','con gấu','a bear']
];
const colorName = c => LANG==='en' ? c[2] : c[1];

/* hình khối: [id, Việt, Anh, hình giống, Việt, Anh] */
const SHAPES = [
  ['circle','hình tròn','circle','⚽','quả bóng','a ball'],['square','hình vuông','square','🎁','hộp quà','a gift box'],
  ['triangle','hình tam giác','triangle','🍕','miếng bánh pizza','a slice of pizza'],['rect','hình chữ nhật','rectangle','🚪','cái cửa','a door'],
  ['star','ngôi sao','star','⭐','ngôi sao trên trời','a star in the sky'],['heart','trái tim','heart','💖','trái tim','a heart'],
  ['diamond','hình thoi','diamond','💎','viên kim cương','a diamond'],['oval','hình bầu dục','oval','🥚','quả trứng','an egg']
];
const shapeName = s => LANG==='en' ? s[2] : s[1];
function starPoints(cx, cy, R, r){
  const p=[]; for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, d=i%2?r:R; p.push((cx+Math.cos(a)*d).toFixed(1)+','+(cy+Math.sin(a)*d).toFixed(1)); } return p.join(' ');
}
const SHAPE_SVG = {
  circle:'<circle cx="50" cy="50" r="42"/>',
  square:'<rect x="9" y="9" width="82" height="82" rx="8"/>',
  triangle:'<polygon points="50,7 95,90 5,90" stroke-linejoin="round"/>',
  rect:'<rect x="3" y="24" width="94" height="52" rx="7"/>',
  star:`<polygon points="${starPoints(50,53,47,20)}" stroke-linejoin="round"/>`,
  heart:'<path d="M50 90 C 12 64, 2 36, 22 20 C 36 9, 48 18, 50 30 C 52 18, 64 9, 78 20 C 98 36, 88 64, 50 90 Z"/>',
  diamond:'<polygon points="50,3 92,50 50,97 8,50" stroke-linejoin="round"/>',
  oval:'<ellipse cx="50" cy="50" rx="31" ry="45"/>'
};
const FACE_DY = {triangle:12, star:6, heart:-6};
function shapeSVG(id, color, face=true){
  const dy=FACE_DY[id]||0;
  const f = face ? `<g transform="translate(0 ${dy})"><circle cx="40" cy="46" r="4.5" fill="#222"/><circle cx="60" cy="46" r="4.5" fill="#222"/>
    <circle cx="41.5" cy="44.5" r="1.5" fill="#fff"/><circle cx="61.5" cy="44.5" r="1.5" fill="#fff"/>
    <path d="M41 56 Q50 64 59 56" stroke="#222" stroke-width="3.2" fill="none" stroke-linecap="round"/></g>` : '';
  return `<svg class="shp" viewBox="0 0 100 100"><g fill="${color}" stroke="rgba(0,0,0,.28)" stroke-width="3">${SHAPE_SVG[id]}</g>${f}</svg>`;
}
