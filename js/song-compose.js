'use strict';
/* =========================================================
   🎈 LỜI MỚI CHO GIAI ĐIỆU HẾT BẢN QUYỀN + BÀI MỚI CỦA BÉ (bản 316, HT3–HT4)
   - Lời tiếng Việt do app viết, CHỜ DUYỆT (review:'cho-duyet'). Không dùng lời Việt có sẵn của người khác.
   - Lời tiếng Anh của các bài nước ngoài là lời dân gian đã hết bản quyền.
   - ly / lyEn: mỗi câu = [[tiếng, phách bắt đầu, độ dài], …]. "{ten}" là tên bé đang chơi (songWord đổi lúc hiện và lúc đọc).
   ========================================================= */
const songWord = (w, en) => w==='{ten}' ? ((typeof kidCur==='function' && (kidCur().name||kidCur().callName)) || (en ? 'friend' : 'bé')) : w;
/* gắn lời vào giai điệu có sẵn: câu cách nhau bằng "/", mỗi tiếng một nốt, "tiếng*3" kéo qua 3 nốt */
function fitLyric(n, text){
  const N=parseMel(n), out=[]; let i=0, t=0;
  text.split('/').forEach(ln=>out.push(ln.trim().split(/\s+/).map(tok=>{ const [w,k]=tok.split('*'), s=t; let left=+k||1; while(left>0){ if(!N[i]) throw new Error('lời dài hơn nhạc: '+w); t+=N[i].d; if(N[i].m!=null) left--; i++; } return [w, s, t-s]; })));
  if(i!==N.length) throw new Error('nhạc dài hơn lời: '+text.slice(0,30)); return out;
}
/* sinh giai điệu ngũ cung (Đô Rê Mi Son La) theo thanh: sắc, ngã đi lên; huyền, nặng đi xuống; ngang giữ; hỏi xuống rồi lên.
   Nhịp 2/4, câu hỏi – câu đáp, câu lặp lại dùng lại giai điệu cũ. Cùng một lời luôn ra cùng một giai điệu. */
function composeSong(text, o={}){
  const S=['C','D','E','G','A'], TONE={'̀':'h','́':'s','̃':'s','̉':'k','̣':'h'}, toneOf=w=>{ for(const c of w.normalize('NFD')) if(TONE[c]) return TONE[c]; return 'g'; };
  const lines=text.split('/').map(l=>l.trim()).filter(Boolean), seen={}, out=[], ly=[], u=o.u||.5, M=2, cl=x=>Math.max(0,Math.min(4,x)); let t=0;
  lines.forEach((ln,li)=>{
    const ws=ln.split(/\s+/), last=li===lines.length-1, key=ln.toLowerCase()+(last ? '!' : '');
    if(!seen[key]){ let p=li%2 ? 1 : 2, at=0; const R=[]; ws.forEach((w,i)=>{ const T=toneOf(w), up=ws[i+1] && toneOf(ws[i+1])==='s'; let d=u;
        if(T==='s') p=cl(p+1); else if(T==='h') p=cl(p-1); else if(T==='g'){ if(p>=3) p--; else if(p===0) p=1; }
        if(up && p===4) p=3;
        if(i===ws.length-1){ if(last && T==='g') p=0; d=u+(Math.ceil((at+u)/M-1e-9)*M-(at+u)); if(d<1) d+=M; }
        if(T==='k'){ const a=cl(p-1); R.push([w, at, d, [[S[a],d/2],[S[a===p ? a+1 : p],d/2]]]); } else R.push([w, at, d, [[S[p],d]]]); at+=d; }); seen[key]={R, len:at}; }
    const L=seen[key]; ly.push(L.R.map(([w,a,d])=>[w, t+a, d])); L.R.forEach(x=>x[3].forEach(([n,d])=>out.push(n+':'+d))); t+=L.len;
  });
  return {n:out.join(' '), ly};
}
/* lời tiếng Anh của bài mới: chia đều các từ trong đúng khoảng thời gian của câu tiếng Việt */
const spreadLyric = (ly, text) => text.split('/').map((ln,i)=>{ const L=ly[i], a=L[0][1], z=L[L.length-1], T=z[1]+z[2]-a, ws=ln.trim().split(/\s+/); return ws.map((w,j)=>[w, a+T*j/ws.length, T/ws.length]); });
(()=>{
  const R='cho-duyet', find=en=>SONG_LIB.find(s=>s.en===en && !s.drums), put=(en, vi, enL, more)=>{ const s=find(en); Object.assign(s, {ly:fitLyric(s.n, vi), lyEn:fitLyric(s.n, enL), review:R}, more); };
  put('Twinkle Twinkle Little Star', 'Ngôi sao nhỏ sáng trên trời cao / đêm nay nhìn xuống nhà bạn nào / sao ơi nhấp nháy soi lối nhỏ / soi cho chú mèo về bên ổ / ngôi sao nhỏ sáng trên trời cao / chúc bạn ngủ ngon mơ thật lâu',
    'Twinkle*2 twinkle*2 little*2 star / how I wonder*2 what you are / up above*2 the world so high / like a diamond*2 in the sky / twinkle*2 twinkle*2 little*2 star / how I wonder*2 what you are');
  put('Frère Jacques', 'Bướm vàng bay bay / bướm vàng bay bay / qua vườn hoa / qua vườn hoa / đậu trên bông hồng nhỏ xinh / đậu trên bông hồng nhỏ xinh / chào bướm nhé / chào bướm nhé',
    'Are you sleeping*2 / are you sleeping*2 / Brother*2 John / Brother*2 John / morning*2 bells are ringing*2 / morning*2 bells are ringing*2 / ding ding dong / ding ding dong', {vi:'Bướm vàng bay bay'});
  put('Old MacDonald', 'Ông Mác nuôi bò trên đồng xa / í a í a ô / sáng sớm bò ra gặm cỏ ngoài đê / í a í a ô / nghe ùm bò bên này / nghe ùm bò bên kia / đây ùm bò / kia ùm bò / khắp nơi kêu ùm bò ò / ông Mác nuôi bò trên đồng xa / í a í a ô',
    'Old MacDonald*3 had a farm / E I E I O / and on that farm he had a cow / E I E I O / with a moo moo here / and a moo moo there / here a moo / there a moo / everywhere*3 a moo moo / Old MacDonald*3 had a farm / E I E I O');
  put('Happy Birthday', 'Mừng sinh nhật hôm nay vui / bánh thơm và nến lung linh / chúc {ten}*2 luôn khoẻ mạnh vui / cả nhà cùng hát mừng nào',
    'Happy*2 birthday*2 to you / happy*2 birthday*2 to you / happy*2 birthday*2 dear {ten}*2 / happy*2 birthday*2 to you');

  SONG_CATS.push({id:'be', ic:'🎈', vi:'Bài mới của bé', en:'New little songs'}); SONG_GROUPS.find(G=>G.id==='kids').cats.splice(1,0,'be');
  const add=(theme, ic, vi, en, bpm, inst, l, e)=>{ const c=composeSong(l); SONG_LIB.push({cat:'be', theme, ic, vi, en, key:'C', meter:2, bpm, inst, n:c.n, ly:c.ly, lyEn:spreadLyric(c.ly, e), review:R}); };
  add('wash','🧼','Rửa tay sáu bước','Wash your hands',92,'marimba', 'Làm ướt đôi tay / xoa xà phòng nào / lòng tay chà nhau / mu tay chà kĩ / kẽ ngón chà đều / lưng ngón xoa xoa / ngón cái xoay tròn / đầu ngón xoay xoay / xả nước thật trôi / lau khô thơm quá',
    'Wet your two hands / rub on the soap / palm to palm now / scrub the backs too / in between fingers / rub the finger backs / twist round your thumbs / fingertips in circles / rinse it all off / dry them, smell good');
  add('teeth','🦷','Đánh răng thật xinh','Brush your teeth',92,'marimba', 'Kem một chút thôi / chải nhẹ nhẹ nào / mặt ngoài xoay tròn / mặt trong cũng chải / mặt nhai qua lại / nhổ bọt ra nào / rồi súc miệng nhẹ',
    'Just a little paste / brush, brush gently / circles on the outside / brush the inside too / back and forth on top / spit out the foam / then rinse softly');
  add('family','👪','Cả nhà cùng vui','My happy family',88,'piano', 'Bà kể chuyện hay / ông trồng cây bưởi / mẹ cười thật tươi / bố bế em lên / anh hát em nghe / chị vẽ bông hoa / cả nhà cùng vui / cả nhà cùng vui',
    'Grandma tells stories / Grandpa plants a tree / Mum has a big smile / Dad lifts me up / brother sings to me / sister draws a flower / we are happy / we are happy');
  add('animal','🐾','Bạn nào kêu thế','Who says that?',104,'marimba', 'Bạn nào kêu thế / meo meo meo meo / mèo con đấy mà / bạn nào kêu thế / gâu gâu gâu gâu / cún con đấy mà / bạn nào kêu thế / cạp cạp cạp cạp / vịt con đấy mà',
    'Who says that / meow meow meow meow / it is a kitten / who says that / woof woof woof woof / it is a puppy / who says that / quack quack quack quack / it is a duckling');
  add('school','🏫','Em đến lớp','Off to school',96,'piano', 'Chào cô em vào / chào bạn thân yêu / cất dép gọn gàng / cùng nhau xếp ghế / cùng chơi cùng hát / chiều về vẫy tay / mai lại đến lớp',
    'Hello, teacher / hello, my friends / put my shoes away / line up the chairs / play and sing together / wave goodbye now / see you tomorrow');
  add('weather','🌦️','Mưa rồi lại nắng','Rain, then sun',96,'flute', 'Tí tách mưa rơi / em mặc áo mưa / lá cây tắm mát / mây trắng bay đi / ông mặt trời lên / nắng vàng khắp lối / em ra sân chơi',
    'Pitter patter rain / I wear my raincoat / leaves have a bath / white clouds fly off / up comes the sun / gold light all around / I go out to play');
  add('tet','🌸','Tết đến rồi','Tet is here',104,'marimba', 'Tết đến Tết đến / hoa đào nở rồi / em gói bánh chưng / em chúc ông bà / mạnh khoẻ sống lâu / Tết đến Tết đến / cả nhà sum vầy',
    'Tet is here, Tet is here / peach flowers open / I wrap rice cakes / I wish my grandparents / good health, long life / Tet is here, Tet is here / we are together');
  add('moon','🏮','Rước đèn đêm rằm','Lantern night',100,'flute', 'Trăng tròn trăng sáng / em cầm đèn sao / đi quanh sân nhà / tùng dinh tùng dinh / múa lân vui quá / trăng tròn trăng sáng / chia nhau bánh ngon',
    'Round moon, bright moon / I hold a star lantern / walk around the yard / drum drum, drum drum / lion dance is fun / round moon, bright moon / share the good cakes');
  add('count','🔢','Đếm tới mười','Count to ten',100,'marimba', 'Một hai ba bốn / bốn chú gà con / năm sáu bảy tám / tám chú vịt vàng / chín rồi đến mười / mười ngón tay xinh / đếm thêm lần nữa',
    'One two three four / four baby chicks / five six seven eight / eight yellow ducks / nine and then ten / ten little fingers / count one more time');
  add('colour','🌈','Màu gì đây nhỉ','What colour is it?',96,'piano', 'Cà chua màu đỏ / quả chuối màu vàng / lá cây màu xanh / bông cúc màu trắng / chùm nho màu tím / cầu vồng bảy màu / em yêu tất cả',
    'Tomatoes are red / bananas are yellow / leaves are green / daisies are white / grapes are purple / rainbows have seven / I love them all');
})();
