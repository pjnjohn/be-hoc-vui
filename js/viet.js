'use strict';
/* =========================================================
   TIẾNG VIỆT / NGỮ VĂN LỚP 1 → 12 (bám chương trình GDPT 2018)
   ========================================================= */
/* ---- chính tả lớp 1: c/k, g/gh, ng/ngh (k, gh, ngh đứng trước e, ê, i) ---- */
const CT_RULES = [
  ['c','k',[['🐟','cá'],['🍵','cốc'],['🦀','cua'],['🌳','cây'],['🦉','cú'],['🌿','cỏ']],[['🍬','kẹo'],['🐜','kiến'],['🍦','kem'],['✂️','kéo'],['📖','kể chuyện']]],
  ['g','gh',[['🐔','gà'],['🐻','gấu'],['🍚','gạo'],['🛏️','gối'],['🎁','gói quà']],[['💺','ghế'],['✍️','ghi chép'],['🚣','ghe'],['🦀','ghẹ'],['🧩','ghép hình'],['📌','ghim giấy']]],
  ['ng','ngh',[['🐴','ngựa'],['🌽','ngô'],['😴','ngủ'],['⭐','ngôi sao'],['🏠','ngôi nhà']],[['👂','nghe'],['🛋️','nghỉ ngơi'],['🐃','nghé'],['🤔','nghĩ ngợi'],['🎭','nghệ sĩ'],['🏡','nghỉ hè']]]
];
function ctFill(){
  const [a,b,A,B]=pick(CT_RULES), useB=Math.random()<0.5, [e,w]=pick(useB?B:A), ans=useB?b:a;
  const blank=w.replace(ans,'<u>&nbsp;?&nbsp;</u>');
  return {topic:'Chính tả: '+a+' hay '+b+'?', q:`<span class="emo">${e}</span> ${blank}`, a:ans, opts:[a,b],
    ex:`"${b}" đứng trước e, ê, i — "${a}" đứng trước các âm còn lại`};
}
function ctRight(){
  const [a,b,A,B]=pick(CT_RULES), useB=Math.random()<0.5, [e,w]=pick(useB?B:A);
  const wrong = useB ? w.replace(b,a) : w.replace(a,b);
  return {topic:'Chính tả', q:`<span class="emo">${e}</span> Từ nào viết đúng?`, a:w, opts:[w,wrong]};
}
/* ---- dấu thanh ---- */
const TONES = [['ngang',['ba','ca','me','xe','hoa','mưa']],['huyền',['bà','gà','nhà','mèo','dừa','bàn']],['sắc',['bố','cá','lá','sách','mắt','tóc']],
  ['hỏi',['cỏ','thỏ','mỏ','giỏ','bảng','vở']],['ngã',['mũ','võ','đỗ','gỗ','sữa','vẽ']],['nặng',['mẹ','cụ','vịt','kẹo','bạn','lọ']]];
const toneQ = classify('Dấu thanh', w=>`Tiếng <b>"${w}"</b> mang thanh gì?`, TONES);
/* ---- đếm tiếng ---- */
const SENT1 = ['Bé đi học.','Mẹ nấu cơm.','Bà kể chuyện cổ tích.','Chú mèo ngủ trên ghế.','Em yêu cô giáo.','Trời hôm nay rất đẹp.','Bố em là bác sĩ.','Đàn gà con kêu chíp chíp.','Hoa hồng nở đỏ thắm.','Em chăm chỉ học bài.'];
function countWords(){ const s=pick(SENT1), n=s.replace(/[.,!?]/g,'').trim().split(/\s+/).length;
  return {topic:'Đếm tiếng', q:`Câu <b>"${s}"</b> có mấy tiếng?`, a:String(n), opts:[n,n-1,n+1,n+2].map(String)}; }
/* ---- đọc tên hình ---- */
function readName(){
  const pool=[...ANIMALS,...FRUITS,...VEHICLES], it=pick(pool);
  const others=shuffle(pool.filter(x=>x[1]!==it[1])).slice(0,3).map(x=>x[1]);
  return {topic:'Tập đọc', q:`<span class="emo">${it[0]}</span> Đâu là tên của hình này?`, a:it[1], opts:[it[1],...others]};
}
/* ---- từ loại ---- */
const W_SV=['bàn','ghế','cây','sách','mây','con mèo','cái bút','dòng sông','ngôi nhà','bông hoa','quyển vở','học sinh'];
const W_HD=['chạy','nhảy','đọc','viết','hát','ăn','bơi','quét nhà','tưới cây','vẽ','đá bóng','nấu cơm'];
const W_DD=['xanh','cao','đẹp','chăm chỉ','ngoan','ngọt','nhanh','thơm','mềm mại','hiền lành','tròn','trắng'];
const wordKind2 = classify('Từ chỉ sự vật, hoạt động, đặc điểm', w=>`<b>"${w}"</b> là từ chỉ gì?`, [['sự vật',W_SV],['hoạt động',W_HD],['đặc điểm',W_DD]]);
const wordKind4 = classify('Danh từ, động từ, tính từ', w=>`<b>"${w}"</b> là từ loại gì?`, [['danh từ',W_SV],['động từ',W_HD],['tính từ',W_DD]]);
const sentType2 = classify('Câu giới thiệu, nêu hoạt động, nêu đặc điểm', s=>`<b>${s}</b>`, [
  ['Ai là gì?',['Em là học sinh lớp Hai.','Bố em là kĩ sư.','Lan là bạn thân của em.','Đây là chiếc cặp mới.','Mẹ em là cô giáo.','Hà Nội là thủ đô.','Con mèo là bạn của em.']],
  ['Ai làm gì?',['Mẹ đang nấu cơm.','Các bạn chơi nhảy dây.','Ông tưới cây trong vườn.','Chú chó đuổi bắt con bướm.','Bà kể chuyện cổ tích.','Em quét nhà giúp mẹ.','Đàn chim bay về tổ.']],
  ['Ai thế nào?',['Bông hoa rất đẹp.','Bầu trời trong xanh.','Chú mèo nhà em rất lười.','Cô giáo em hiền dịu.','Dòng sông hiền hòa.','Em bé rất bụ bẫm.','Cánh đồng xanh mướt.']]]);
const punct2 = bank('Dấu câu', [
  ['Bạn tên là gì <u>&nbsp;?&nbsp;</u>','?',['.','!']],['Ôi, bông hoa đẹp quá <u>&nbsp;?&nbsp;</u>','!',['.','?']],
  ['Em đi học lúc bảy giờ <u>&nbsp;?&nbsp;</u>','.',['?','!']],['Nhà bạn ở đâu <u>&nbsp;?&nbsp;</u>','?',['.','!']],
  ['Chao ôi, biển rộng quá <u>&nbsp;?&nbsp;</u>','!',['.','?']],['Hôm nay trời nắng <u>&nbsp;?&nbsp;</u>','.',['?','!']],
  ['Bạn có thích đọc truyện không <u>&nbsp;?&nbsp;</u>','?',['.','!']],['Ôi, chú mèo đáng yêu quá <u>&nbsp;?&nbsp;</u>','!',['.','?']],['Mẹ em đang nấu cơm <u>&nbsp;?&nbsp;</u>','.',['?','!']],
  ['Khi nào lớp mình đi tham quan <u>&nbsp;?&nbsp;</u>','?',['.','!']],['Hoan hô, đội mình thắng rồi <u>&nbsp;?&nbsp;</u>','!',['.','?']],['Bố đưa em đến trường <u>&nbsp;?&nbsp;</u>','.',['?','!']],
  ['Vườn nhà em có cam<u>&nbsp;?&nbsp;</u> bưởi, xoài.',',',['.','?']],['Em thích đọc truyện<u>&nbsp;?&nbsp;</u> vẽ tranh và hát.',',',['.','!']],['Lan, Hoa<u>&nbsp;?&nbsp;</u> Mai là bạn thân.',',',['.','?']],
  ['Trên bàn có sách<u>&nbsp;?&nbsp;</u> vở, bút.',',',['?','!']]]);
/* ---- trái nghĩa / đồng nghĩa ---- */
const ANTONYM=[['cao','thấp'],['to','nhỏ'],['nóng','lạnh'],['nhanh','chậm'],['vui','buồn'],['sáng','tối'],['dài','ngắn'],['mới','cũ'],['khoẻ','yếu'],['xa','gần'],['trắng','đen'],['giàu','nghèo'],['chăm chỉ','lười biếng'],['dũng cảm','hèn nhát'],['mở','đóng'],['thắng','thua'],['trên','dưới'],['đầy','vơi']];
const antoQ = () => { const g=pairs('Từ trái nghĩa', w=>`Từ trái nghĩa với <b>"${w}"</b> là?`, ANTONYM, Math.random()<0.5)(); return g; };
const SYNONYM=[['siêng năng','chăm chỉ'],['to lớn','khổng lồ'],['đất nước','tổ quốc'],['bao la','mênh mông'],['hạnh phúc','sung sướng'],['dũng cảm','gan dạ'],['xinh đẹp','xinh xắn'],['nhanh nhẹn','hoạt bát'],['thông minh','sáng dạ'],['yên tĩnh','tĩnh lặng'],['chết','qua đời'],['ăn','xơi']];
const synoQ = () => pairs('Từ đồng nghĩa', w=>`Từ đồng nghĩa với <b>"${w}"</b> là?`, SYNONYM, Math.random()<0.5)();
/* ---- so sánh, nhân hoá ---- */
const COMPARE_S=['Mặt trăng tròn như quả bóng.','Trẻ em như búp trên cành.','Mắt bé sáng như sao.','Tóc bà trắng như mây.','Lá cờ đỏ như lửa.','Tiếng suối trong như tiếng hát xa.'];
const PERSON_S=['Chị gió hát vi vu.','Ông mặt trời thức dậy.','Bác chim sẻ kể chuyện.','Cô mây dạo chơi trên trời.','Chú ếch con ngồi học bài.','Cây bàng giơ tay đón nắng.'];
const PLAIN_S=['Em đi học lúc bảy giờ.','Mẹ mua cho em chiếc áo mới.','Sân trường có nhiều cây xanh.','Bố em đi làm bằng xe máy.','Chiều nay lớp em lao động.','Bạn Nam học rất giỏi.','Em tưới nước cho cây.'];
const findCompare = oneOf('Biện pháp so sánh','Câu nào có hình ảnh <b>so sánh</b>?', COMPARE_S, PLAIN_S);
const findPerson = oneOf('Biện pháp nhân hoá','Câu nào dùng biện pháp <b>nhân hoá</b>?', PERSON_S, PLAIN_S);
/* ---- thành ngữ, tục ngữ ---- */
const PROVERB=[['Ăn quả nhớ kẻ trồng cây','Lòng biết ơn'],['Uống nước nhớ nguồn','Lòng biết ơn'],['Có công mài sắt, có ngày nên kim','Kiên trì, nhẫn nại'],
  ['Kiến tha lâu cũng đầy tổ','Kiên trì, nhẫn nại'],['Lá lành đùm lá rách','Đùm bọc, giúp đỡ nhau'],['Một cây làm chẳng nên non, ba cây chụm lại nên hòn núi cao','Đoàn kết'],
  ['Gần mực thì đen, gần đèn thì rạng','Môi trường ảnh hưởng tới con người'],['Đói cho sạch, rách cho thơm','Giữ phẩm giá trong sạch'],['Thương người như thể thương thân','Yêu thương con người']];
const proverbQ = pairs('Thành ngữ, tục ngữ', w=>`<b>"${w}"</b> nói về điều gì?`, PROVERB);
/* ---- chủ ngữ ---- */
const SUBJ=[['Đàn chim','bay về tổ.'],['Mẹ em','là cô giáo.'],['Những bông hoa hồng','nở rộ trong vườn.'],['Bạn Lan','đang đọc sách.'],['Con mèo nhà em','rất lười.'],['Cánh đồng lúa','vàng óng.'],['Các bạn học sinh','chăm chú nghe giảng.']];
function subjQ(){ const [S,P]=pick(SUBJ); const w=P.replace('.','').split(' ');
  return {topic:'Chủ ngữ và vị ngữ', q:`Chủ ngữ của câu <b>"${S} ${P}"</b> là?`, a:S, opts:[...new Set([S, P.replace('.',''), S.split(' ')[0]+' '+w[0], w.slice(-2).join(' '), S.split(' ').slice(-2).join(' ')])].slice(0,4)}; }   // bỏ đáp án trùng
/* ---- quan hệ từ ---- */
const LINKW=['và','nên','nhưng','thì','của','bằng'];
const linkQ = bank('Quan hệ từ', [
  ['Em học giỏi ___ ngoan ngoãn.','và',['nhưng','của','bằng']],['Vì trời mưa ___ đường trơn.','nên',['và','của','bằng']],
  ['Tuy nhà xa ___ bạn Lan vẫn đi học đúng giờ.','nhưng',['và','của','nên']],['Nếu chăm học ___ em sẽ tiến bộ.','thì',['nhưng','của','bằng']],
  ['Quyển sách ___ bạn Nam rất hay.','của',['và','nên','thì']],['Em đến trường ___ xe đạp.','bằng',['của','nhưng','thì']]].map(x=>[x[0].replace('___','<u>&nbsp;?&nbsp;</u>'),x[1],x[2]]));
/* ---- nghĩa gốc / nghĩa chuyển ---- */
const POLY = classify('Từ nhiều nghĩa', w=>`Từ in đậm trong <b>${w}</b> mang nghĩa gì?`, [
  ['nghĩa gốc',['"<u>chân</u> em bé"','"<u>mắt</u> của bà"','"<u>miệng</u> bé cười"','"<u>đầu</u> em đội mũ"','"<u>răng</u> sữa của bé"','"<u>mũi</u> của em"']],
  ['nghĩa chuyển',['"<u>chân</u> bàn"','"<u>mắt</u> na"','"<u>miệng</u> chén"','"<u>đầu</u> làng"','"<u>răng</u> lược"','"<u>mũi</u> thuyền"']]]);
const SIMPLE_C=['Em đi học.','Bầu trời trong xanh.','Những bông hoa nở rộ trong vườn.','Sáng nay, em dậy sớm.','Chú mèo nằm ngủ trên ghế.'];
const COMPOUND_C=['Mưa rơi, gió thổi.','Trời nắng nhưng gió vẫn mát.','Vì em chăm học nên em đạt điểm cao.','Mẹ nấu cơm, bố quét nhà.','Mặt trời mọc, sương tan dần.','Nếu trời mưa thì lớp em hoãn buổi dã ngoại.','Tuy nhà xa nhưng Lan chưa bao giờ đi học muộn.','Chim hót líu lo, hoa đua nhau nở.','Em học bài còn chị em giặt quần áo.'];
const compoundQ = oneOf('Câu ghép','Câu nào là <b>câu ghép</b>?', COMPOUND_C, SIMPLE_C);
/* ---- THCS ---- */
const RHET = [['So sánh',['"Trẻ em như búp trên cành"','"Mặt trời xuống biển như hòn lửa"','"Quê hương là chùm khế ngọt"']],
  ['Nhân hoá',['"Trâu ơi, ta bảo trâu này"','"Ông trời mặc áo giáp đen ra trận"','"Sông Đuống trôi đi / Một dòng lấp lánh / Nằm nghiêng nghiêng trong kháng chiến trường kì"']],
  ['Ẩn dụ',['"Người cha mái tóc bạc / Đốt lửa cho anh nằm"','"Thuyền về có nhớ bến chăng / Bến thì một dạ khăng khăng đợi thuyền"','"Ngày ngày mặt trời đi qua trên lăng / Thấy một mặt trời trong lăng rất đỏ"']],
  ['Hoán dụ',['"Áo nâu liền với áo xanh / Nông thôn cùng với thị thành đứng lên"','"Bàn tay ta làm nên tất cả / Có sức người sỏi đá cũng thành cơm"','"Một trái tim lớn lao đã giã từ cuộc đời"']],
  ['Nói quá',['"Lỗ mũi mười tám gánh lông"','"Mồ hôi mà đổ xuống đồng / Lúa mọc trùng trùng sáng cả đồi nương"','"Đẹp nghiêng nước nghiêng thành"']],
  ['Điệp ngữ',['"Học, học nữa, học mãi"','"Nhớ sao lớp học i tờ / Đồng khuya đuốc sáng những giờ liên hoan / Nhớ sao ngày tháng cơ quan"']]];
const rhetQ = classify('Biện pháp tu từ', s=>`${s}<br><small>dùng biện pháp tu từ nào?</small>`, RHET);
const LAY=['lung linh','long lanh','xinh xắn','lao xao','rì rào','khúc khích','lấp lánh','thoăn thoắt','lom khom','mênh mông'];
const GHEP=['bàn ghế','quần áo','sách vở','nhà cửa','xe đạp','hoa hồng','học sinh','đường phố','bánh mì','máy bay'];
const layGhep = classify('Từ ghép và từ láy', w=>`<b>"${w}"</b> là từ ghép hay từ láy?`, [['từ láy',LAY],['từ ghép',GHEP]]);
const HANVIET=[['thiên (thiên nhiên)','trời'],['hải (hải quân)','biển'],['sơn (giang sơn)','núi'],['giang (giang sơn)','sông'],['phụ (phụ huynh)','cha'],['mẫu (mẫu thân)','mẹ'],
  ['nhân (nhân loại)','người'],['quốc (quốc kì)','nước'],['gia (gia đình)','nhà'],['điền (điền chủ)','ruộng'],['thảo (thảo nguyên)','cỏ'],['mộc (mộc nhĩ)','cây, gỗ'],['thủ (thủ môn)','giữ'],['hoả (hoả hoạn)','lửa']];
const hanViet = pairs('Từ Hán Việt', w=>`Yếu tố Hán Việt <b>${w}</b> có nghĩa là?`, HANVIET);
const SENT_PURPOSE = classify('Kiểu câu theo mục đích nói', s=>`<b>${s}</b>`, [
  ['Câu nghi vấn',['Bạn đã làm bài tập chưa?','Sao hôm nay cậu đến muộn thế?','Mấy giờ thì tàu chạy?']],
  ['Câu cầu khiến',['Hãy đóng cửa lại!','Các em giữ trật tự nhé!','Đừng hút thuốc lá!']],
  ['Câu cảm thán',['Ôi, cảnh đẹp quá!','Than ôi, thời oanh liệt nay còn đâu!','Chao ôi, buồn quá!']],
  ['Câu trần thuật',['Hôm nay trời nắng.','Lan là lớp trưởng lớp em.','Mùa thu, lá vàng rơi đầy ngõ.']]]);
const MAXIM = classify('Phương châm hội thoại', s=>`<b>"${s}"</b> liên quan đến phương châm nào?`, [
  ['Phương châm về chất',['Nói có sách, mách có chứng','Ăn không nói có','Ăn ốc nói mò']],
  ['Phương châm quan hệ',['Ông nói gà, bà nói vịt','Trống đánh xuôi, kèn thổi ngược']],
  ['Phương châm cách thức',['Dây cà ra dây muống','Lúng búng như ngậm hột thị']],
  ['Phương châm lịch sự',['Lời chào cao hơn mâm cỗ','Lời nói chẳng mất tiền mua, lựa lời mà nói cho vừa lòng nhau']]]);
const POEM_FORM = pairs('Thể thơ', w=>`Bài thơ <b>«${w}»</b> được viết theo thể thơ nào?`, [
  ['Bánh trôi nước','Thất ngôn tứ tuyệt'],['Qua Đèo Ngang','Thất ngôn bát cú'],['Bạn đến chơi nhà','Thất ngôn bát cú'],['Truyện Kiều','Lục bát'],
  ['Lượm','Thơ bốn chữ'],['Đêm nay Bác không ngủ','Thơ năm chữ'],['Mùa xuân nho nhỏ','Thơ năm chữ'],['Nhớ rừng','Thơ tám chữ'],['Đồng chí','Thơ tự do']]);
const MODE = classify('Phương thức biểu đạt', s=>`<b>"${s}"</b><br><small>Phương thức biểu đạt chính?</small>`, [
  ['Tự sự',['Ngày xưa, có hai vợ chồng nghèo đi ở cho nhà phú ông.','Hôm ấy, tôi theo mẹ ra chợ, rồi bị lạc giữa dòng người.']],
  ['Miêu tả',['Bầu trời xanh ngắt, mây trắng bồng bềnh trôi.','Dòng sông uốn lượn mềm mại như dải lụa giữa cánh đồng.']],
  ['Biểu cảm',['Ôi, quê hương tôi, sao mà thương nhớ đến thế!','Con nhớ mẹ, nhớ những trưa hè mẹ ngồi quạt cho con ngủ.']],
  ['Nghị luận',['Nước là tài nguyên quý giá; vì vậy, mỗi người cần sử dụng nước tiết kiệm.','Đọc sách giúp con người mở mang hiểu biết, do đó cần hình thành thói quen đọc.']],
  ['Thuyết minh',['Hồ Gươm nằm ở trung tâm thủ đô Hà Nội.','Áo dài là trang phục truyền thống của phụ nữ Việt Nam.']]]);
/* ---- tác giả – tác phẩm ---- */
const WORKS = {
  6:[['Bài học đường đời đầu tiên','Tô Hoài'],['Sông nước Cà Mau','Đoàn Giỏi'],['Lượm','Tố Hữu'],['Đêm nay Bác không ngủ','Minh Huệ'],['Cô Tô','Nguyễn Tuân'],['Mây và sóng','Ta-go']],
  7:[['Bánh trôi nước','Hồ Xuân Hương'],['Qua Đèo Ngang','Bà Huyện Thanh Quan'],['Bạn đến chơi nhà','Nguyễn Khuyến'],['Ông lão đánh cá và con cá vàng','Pu-skin'],['Cố hương','Lỗ Tấn'],['Chiếu dời đô','Lý Công Uẩn']],
  8:[['Lão Hạc','Nam Cao'],['Tắt đèn','Ngô Tất Tố'],['Trong lòng mẹ','Nguyên Hồng'],['Tôi đi học','Thanh Tịnh'],['Nhớ rừng','Thế Lữ'],['Quê hương','Tế Hanh'],['Hịch tướng sĩ','Trần Quốc Tuấn'],['Bình Ngô đại cáo','Nguyễn Trãi']],
  9:[['Truyện Kiều','Nguyễn Du'],['Đồng chí','Chính Hữu'],['Bài thơ về tiểu đội xe không kính','Phạm Tiến Duật'],['Làng','Kim Lân'],['Lặng lẽ Sa Pa','Nguyễn Thành Long'],['Chiếc lược ngà','Nguyễn Quang Sáng'],
     ['Sang thu','Hữu Thỉnh'],['Mùa xuân nho nhỏ','Thanh Hải'],['Viếng lăng Bác','Viễn Phương'],['Bếp lửa','Bằng Việt'],['Ánh trăng','Nguyễn Duy'],['Đoàn thuyền đánh cá','Huy Cận'],['Những ngôi sao xa xôi','Lê Minh Khuê'],['Chuyện người con gái Nam Xương','Nguyễn Dữ']],
  10:[['Bình Ngô đại cáo','Nguyễn Trãi'],['Phú sông Bạch Đằng','Trương Hán Siêu'],['Thuật hoài','Phạm Ngũ Lão'],['Cảnh ngày hè','Nguyễn Trãi'],['Nhàn','Nguyễn Bỉnh Khiêm'],['Độc Tiểu Thanh kí','Nguyễn Du'],['Chinh phụ ngâm (nguyên tác chữ Hán)','Đặng Trần Côn'],['Truyện Kiều','Nguyễn Du']],
  11:[['Chí Phèo','Nam Cao'],['Hai đứa trẻ','Thạch Lam'],['Chữ người tử tù','Nguyễn Tuân'],['Số đỏ','Vũ Trọng Phụng'],['Vội vàng','Xuân Diệu'],['Tràng giang','Huy Cận'],['Đây thôn Vĩ Dạ','Hàn Mặc Tử'],
      ['Từ ấy','Tố Hữu'],['Tự tình','Hồ Xuân Hương'],['Câu cá mùa thu','Nguyễn Khuyến'],['Thương vợ','Trần Tế Xương'],['Người trong bao','Sê-khốp']],
  12:[['Tây Tiến','Quang Dũng'],['Việt Bắc','Tố Hữu'],['Sóng','Xuân Quỳnh'],['Đất Nước (trích Mặt đường khát vọng)','Nguyễn Khoa Điềm'],['Người lái đò sông Đà','Nguyễn Tuân'],['Ai đã đặt tên cho dòng sông?','Hoàng Phủ Ngọc Tường'],
      ['Vợ chồng A Phủ','Tô Hoài'],['Vợ nhặt','Kim Lân'],['Rừng xà nu','Nguyễn Trung Thành'],['Những đứa con trong gia đình','Nguyễn Thi'],['Chiếc thuyền ngoài xa','Nguyễn Minh Châu'],
      ['Hồn Trương Ba, da hàng thịt','Lưu Quang Vũ'],['Tuyên ngôn Độc lập','Hồ Chí Minh'],['Đàn ghi ta của Lor-ca','Thanh Thảo'],['Ông già và biển cả','Hê-minh-uê'],['Số phận con người','Sô-lô-khốp']]
};
const ALL_AUTHORS=[...new Set(Object.values(WORKS).flat().map(w=>w[1]))];
const worksQ = g => () => { const [w,a]=pick(WORKS[g]);
  const same=new Set(Object.values(WORKS).flat().filter(x=>x[0]===w).map(x=>x[1]));
  return {topic:'Tác giả – tác phẩm', q:`Tác phẩm <b>«${w}»</b> là của ai?`, a, opts:[a,...shuffle(ALL_AUTHORS.filter(x=>!same.has(x))).slice(0,3)]}; };

/* =========================================================
   THÊM CÂU TIẾNG VIỆT / NGỮ VĂN 3–12 (mỗi lớp ≥ 100 câu khác nhau, xem test content-viet)
   ========================================================= */
/* ---- chính tả: điền âm đầu (lớp 2–5) ---- */
const SPELL_INIT = [
  [['s','x'], ['sáng sớm','sân trường','sạch sẽ','sương mù','sông suối','sao sáng','xe đạp','xinh xắn','xôi gấc','xanh xao','xào rau','xa xôi']],
  [['ch','tr'], ['chăm chỉ','che mưa','chim chích','chơi đùa','chân thành','trang sách','trung thu','tre xanh','trái cây','trong trẻo','trò chơi','trưa hè']],
  [['l','n'], ['lo lắng','lung linh','long lanh','lấp lánh','lá cờ','lúa chín','nắng nóng','nồi niêu','no nê','nước non','nụ cười','núi cao']],
  [['v','d'], ['vui vẻ','vâng lời','vàng óng','về nhà','vững vàng','vườn rau','dưa hấu','dịu dàng','dặn dò','dạy dỗ','dễ thương','dòng sông']],   // bản 244 (VV1): v/d – giọng Nam
  [['gi','d','r'], ['giúp đỡ','giản dị','gió thổi','giữ gìn','dịu dàng','da dẻ','dòng sông','dũng cảm','rì rào','rực rỡ','rộn ràng','rau muống']]
];
/* bản 244 (VV1): chính tả theo giọng vùng (viRegion, lưu theo bé) – chỉ đổi tỉ lệ, không bỏ bộ nào.
   Nam: 65% lượt là hỏi/ngã, v/d, âm cuối (n/ng, iu/ưu). Bắc: 65% lượt là l/n, s/x, tr/ch, r/d/gi. Trung: trộn. */
const ctReg = () => (typeof store!=='undefined' && store.get('viRegion','')) || '';
function spellInit(){
  const reg=ctReg(), roll=Math.random();
  if(reg==='nam' && roll<0.65){ const r=Math.random(); if(r<0.4) return hoiNga(true); if(r<0.7) return van2(true); return spellFrom(SPELL_INIT.find(s=>s[0][0]==='v')); }
  return spellFrom(reg==='bac' && roll<0.65 ? pick(SPELL_INIT.filter(s=>s[0][0]!=='v')) : pick(SPELL_INIT));
}
function spellFrom(set){
  const [L, words]=set, w=pick(words), p=[...L].sort((a,b)=>b.length-a.length).find(x=>w.startsWith(x));
  return {topic:'Chính tả: '+L.join(' / '), q:`Điền vào chỗ trống: <b><u>&nbsp;?&nbsp;</u>${w.slice(p.length)}</b>`, a:p, opts:L.slice(), ex:`Viết đúng: ${w}`};
}
/* ---- chính tả: dấu hỏi / dấu ngã ---- */
const HOI_NGA = [
  ['sửa chữa','sữa chửa','làm cho đồ hỏng tốt trở lại'],['vẽ tranh','vẻ tranh','dùng bút tô thành hình'],['mũ len','mủ len','đồ đội đầu đan bằng len'],
  ['suy nghĩ','suy nghỉ','dùng trí óc để tìm hiểu'],['giữ gìn','giử gìn','cất giữ, bảo vệ cho khỏi hỏng'],['dũng cảm','dủng cảm','không sợ nguy hiểm'],
  ['mỏi mệt','mõi mệt','cảm thấy rã rời'],['chải tóc','chãi tóc','dùng lược làm tóc gọn'],['kĩ lưỡng','kỉ lưởng','cẩn thận, chu đáo'],
  ['nghỉ ngơi','nghĩ ngơi','thôi làm việc để lấy lại sức'],['sữa tươi','sửa tươi','đồ uống từ bò'],['ngẫm nghĩ','ngẩm nghỉ','suy nghĩ kĩ'],
  ['bão tố','bảo tố','gió rất mạnh kèm mưa to'],['bảo vệ','bão vệ','giữ gìn cho an toàn'],['đỗ xe','đổ xe','dừng xe lại một chỗ'],['ngõ nhỏ','ngỏ nhỏ','đường nhỏ hẹp trong làng, phố']];
const hoiNga = (own) => { if(!own && ctReg()==='bac' && Math.random()<0.5) return spellInit();
  const [r,w,d]=pick(HOI_NGA);
  return {topic:'Chính tả: dấu hỏi / dấu ngã', q:`Từ chỉ "<i>${d}</i>" viết thế nào?`, a:r, opts:[r,w]}; };
/* ---- từ địa phương (lớp 3) ---- */
const LOCALW = [['ba','bố'],['má','mẹ'],['heo','lợn'],['trái','quả'],['bông','hoa'],['chén','bát'],['muỗng','thìa'],['ly','cốc'],['nón','mũ'],
  ['đậu phộng','lạc'],['thơm (trái thơm)','dứa'],['mắc (giá mắc)','đắt'],['dĩa','đĩa'],['vớ','tất'],['hột gà','trứng gà'],['trái bắp','bắp ngô']];
const localQ = pairs('Từ địa phương', w=>`Từ <b>"${w}"</b> (miền Nam) thường được gọi ở miền Bắc là gì?`, LOCALW);
/* ---- kiểu câu kể, hỏi, cảm, khiến (lớp 3–4) ---- */
const SENT34 = classify('Câu kể, câu hỏi, câu cảm, câu khiến', s=>`<b>${s}</b><br><small>là kiểu câu gì?</small>`, [
  ['câu kể',['Nhà em ở gần trường.','Sáng nay, mẹ đưa em đi học.','Cây phượng ra hoa vào mùa hè.','Em có một chú mèo tam thể.','Hôm qua lớp em đi tham quan.']],
  ['câu hỏi',['Bạn có thích đọc truyện không?','Khi nào lớp mình đi cắm trại?','Vì sao lá cây có màu xanh?','Ai là người vẽ bức tranh này?','Con đường này dẫn tới đâu?']],
  ['câu cảm',['Ôi, cánh đồng lúa đẹp quá!','Chà, bạn giỏi thật!','Trời ơi, mưa to quá!','Ồ, con diều bay cao ghê!','A, mẹ về rồi!']],
  ['câu khiến',['Em hãy giữ trật tự!','Bạn đóng giúp mình cửa sổ nhé!','Các con đi ngủ sớm đi!','Đừng vứt rác ra sân trường!','Mời bà ăn cơm ạ!']]]);
/* ---- viết hoa tên riêng (lớp 3–4) ---- */
const PROPER = [['hà nội','Hà Nội'],['thành phố hồ chí minh','Thành phố Hồ Chí Minh'],['lê lợi','Lê Lợi'],['võ thị sáu','Võ Thị Sáu'],['đà nẵng','Đà Nẵng'],
  ['phan bội châu','Phan Bội Châu'],['cần thơ','Cần Thơ'],['nguyễn trãi','Nguyễn Trãi'],['hải phòng','Hải Phòng'],['trần hưng đạo','Trần Hưng Đạo'],['võ nguyên giáp','Võ Nguyên Giáp'],['quảng ninh','Quảng Ninh']];
const properQ = () => { const [low, ok]=pick(PROPER), w=ok.split(' ');
  const allCap=w.map(x=>x[0].toUpperCase()+x.slice(1)).join(' '), first=ok[0].toUpperCase()+low.slice(1);
  return {topic:'Viết hoa tên riêng', q:`Viết đúng tên riêng: <b>${low}</b>`, a:ok, opts:[...new Set([ok, allCap, first, low])].slice(0,4)}; };
/* ---- trạng ngữ (lớp 4–5) ---- */
const ADVERB = classify('Trạng ngữ', s=>`Trạng ngữ in đậm trong câu: ${s}<br><small>chỉ điều gì?</small>`, [
  ['thời gian',['<b>Sáng sớm,</b> bà em ra vườn tưới rau.','<b>Mùa thu,</b> lá vàng rơi đầy ngõ.','<b>Tối nay,</b> cả nhà em đi xem phim.','<b>Hằng ngày,</b> em dậy lúc sáu giờ.']],
  ['nơi chốn',['<b>Trên cành cây,</b> chim hót líu lo.','<b>Ở sân trường,</b> các bạn chơi đá cầu.','<b>Dưới gốc đa,</b> mấy cụ già ngồi nghỉ.','<b>Trong lớp,</b> cô giáo đang giảng bài.']],
  ['nguyên nhân',['<b>Vì trời mưa to,</b> trận đấu bị hoãn.','<b>Nhờ chăm chỉ,</b> Lan đạt điểm cao.','<b>Tại mải chơi,</b> Nam quên làm bài.','<b>Do ốm,</b> bạn Hà phải nghỉ học.']],
  ['mục đích',['<b>Để có sức khoẻ tốt,</b> em tập thể dục mỗi sáng.','<b>Để đạt kết quả cao,</b> chúng em ôn bài chăm chỉ.','<b>Vì Tổ quốc,</b> các chú bộ đội ngày đêm canh giữ biên cương.']],
  ['phương tiện',['<b>Bằng đôi tay khéo léo,</b> mẹ đan chiếc áo len.','<b>Với chiếc xe đạp cũ,</b> bố đi làm mỗi ngày.','<b>Bằng giọng nói ấm áp,</b> cô kể chuyện cho cả lớp.']]]);
/* ---- đồng âm hay nhiều nghĩa (lớp 5) ---- */
const HOMO = classify('Từ đồng âm, từ nhiều nghĩa', s=>`${s}<br><small>là hiện tượng gì?</small>`, [
  ['từ đồng âm',['"<b>đường</b> (ăn cho ngọt)" và "con <b>đường</b>"','"<b>đá</b> bóng" và "hòn <b>đá</b>"','"<b>bàn</b> học" và "<b>bàn</b> bạc"','"con <b>đậu</b> trên cành" và "hạt <b>đậu</b>"','"<b>bò</b> sữa" và "em bé <b>bò</b>"','"<b>câu</b> cá" và "<b>câu</b> văn"']],
  ['từ nhiều nghĩa',['"<b>chân</b> người" và "<b>chân</b> bàn"','"<b>mắt</b> em bé" và "<b>mắt</b> na"','"<b>lưỡi</b> người" và "<b>lưỡi</b> dao"','"<b>cổ</b> tay" và "<b>cổ</b> chai"','"<b>ăn</b> cơm" và "<b>ăn</b> ảnh"','"<b>đầu</b> người" và "<b>đầu</b> sông"']]]);
/* ---- liên kết câu (lớp 5) ---- */
const LINKSENT = classify('Liên kết câu', s=>`${s}<br><small>Hai câu được liên kết bằng cách nào?</small>`, [
  ['lặp từ ngữ',['Đền Thượng nằm chót vót trên núi. Trước <b>đền</b>, những khóm hải đường đâm bông rực đỏ.','Em rất thích <b>con mèo</b> nhà em. <b>Con mèo</b> có bộ lông trắng muốt.']],
  ['thay thế từ ngữ',['Bác Hồ rất yêu thiếu nhi. <b>Người</b> thường gửi thư cho các cháu.','Lan là học sinh giỏi. <b>Bạn ấy</b> luôn giúp đỡ mọi người.']],
  ['dùng từ ngữ nối',['Trời mưa rất to. <b>Vì vậy,</b> chúng em phải ở trong lớp.','Nam học rất chăm. <b>Tuy nhiên,</b> bạn vẫn chưa giỏi môn vẽ.']]]);
/* ---- đại từ (lớp 5) ---- */
const PRONOUN = oneOf('Đại từ','Từ nào là <b>đại từ</b>?', ['tôi','chúng ta','nó','họ','mình','bạn ấy','ấy','thế','vậy'], ['bàn ghế','chạy nhảy','xinh đẹp','con mèo','học sinh','hát','cao lớn']);
/* ---- thêm thành ngữ, từ trái/đồng nghĩa ---- */
const PROVERB2=[['Một con ngựa đau, cả tàu bỏ cỏ','Đoàn kết, thương yêu nhau'],['Chị ngã em nâng','Đùm bọc, giúp đỡ nhau'],['Không thầy đố mày làm nên','Biết ơn, kính trọng thầy cô'],
  ['Học ăn, học nói, học gói, học mở','Học cách sống, cách cư xử'],['Ăn có nhai, nói có nghĩ','Cẩn thận khi nói năng'],['Tốt gỗ hơn tốt nước sơn','Coi trọng phẩm chất hơn vẻ ngoài'],
  ['Cái nết đánh chết cái đẹp','Coi trọng phẩm chất hơn vẻ ngoài'],['Nước chảy đá mòn','Kiên trì, nhẫn nại'],['Thất bại là mẹ thành công','Kiên trì, nhẫn nại'],
  ['Bầu ơi thương lấy bí cùng','Đoàn kết, thương yêu nhau'],['Máu chảy ruột mềm','Đùm bọc, giúp đỡ nhau'],['Tôn sư trọng đạo','Biết ơn, kính trọng thầy cô']];
PROVERB.push(...PROVERB2);
ANTONYM.push(['ngọt','đắng'],['khô','ướt'],['ngoan','hư'],['thơm','thối'],['thật thà','gian dối'],['rộng','hẹp'],['nặng','nhẹ'],['sớm','muộn'],['lên','xuống'],['vào','ra'],['đông đúc','vắng vẻ'],['hiền','dữ']);
SYNONYM.push(['chăm chỉ','cần cù'],['to','lớn'],['nhỏ bé','bé nhỏ'],['vui vẻ','vui tươi'],['buồn bã','rầu rĩ'],['nhìn','ngắm'],['ăn','xơi'],['cho','biếu'],['quê hương','quê nhà'],['nhanh','mau']);
COMPARE_S.push('Cánh diều no gió như một cánh chim.','Sông Hương như một dải lụa đào.','Bà như quả ngọt chín rồi.','Những ngôi sao thức ngoài kia chẳng bằng mẹ đã thức vì chúng con.');
PERSON_S.push('Chị tre chải tóc bên ao.','Bác gà trống gọi mọi người thức dậy.','Dòng sông mặc áo hoa.','Cô gió chăn mây trên đồng.','Những chú hoa sen ngủ say trong đầm.');
/* ---- THCS: thể loại truyện dân gian (lớp 6–7) ---- */
const FOLK = pairs('Thể loại truyện dân gian', w=>`Truyện <b>«${w}»</b> thuộc thể loại nào?`, [
  ['Thánh Gióng','Truyền thuyết'],['Sơn Tinh, Thuỷ Tinh','Truyền thuyết'],['Con Rồng cháu Tiên','Truyền thuyết'],['Bánh chưng, bánh giầy','Truyền thuyết'],['Sự tích Hồ Gươm','Truyền thuyết'],
  ['Thạch Sanh','Cổ tích'],['Sọ Dừa','Cổ tích'],['Cây khế','Cổ tích'],['Tấm Cám','Cổ tích'],['Em bé thông minh','Cổ tích'],
  ['Ếch ngồi đáy giếng','Ngụ ngôn'],['Thầy bói xem voi','Ngụ ngôn'],['Đeo nhạc cho mèo','Ngụ ngôn'],['Chân, Tay, Tai, Mắt, Miệng','Ngụ ngôn'],
  ['Treo biển','Truyện cười'],['Lợn cưới, áo mới','Truyện cười']]);
/* ---- thêm biện pháp tu từ ---- */
RHET.find(r=>r[0]==='So sánh')[1].push('"Mẹ già như chuối ba hương / Như xôi nếp một, như đường mía lau"','"Công cha như núi Thái Sơn / Nghĩa mẹ như nước trong nguồn chảy ra"');
RHET.find(r=>r[0]==='Nhân hoá')[1].push('"Ông trăng tròn sáng tỏ / Soi rõ sân nhà em"','"Tre xung phong vào xe tăng, đại bác. Tre giữ làng, giữ nước"');
RHET.find(r=>r[0]==='Nói quá')[1].push('"Đen như cột nhà cháy"','"Thuận vợ thuận chồng tát biển Đông cũng cạn"');
RHET.push(['Liệt kê',['"Tre, nứa, trúc, mai, vầu mấy chục loại khác nhau"','"Lan chăm học, chăm làm, ngoan ngoãn và lễ phép"','"Gió thổi, mây bay, chim hót, hoa cười"']],
  ['Nói giảm, nói tránh',['"Bác đã đi rồi sao, Bác ơi!"','"Ông ấy đã về với tổ tiên"','"Bài làm của em còn chưa được tốt lắm"']],
  ['Chơi chữ',['"Bà già đi chợ cầu Đông / Bói xem một quẻ lấy chồng lợi chăng"','"Ruồi đậu mâm xôi đậu"','"Con cá đối nằm trên cối đá"']]);
/* ---- thêm Hán Việt ---- */
HANVIET.push(['thuỷ (thuỷ sản)','nước'],['nguyệt (nguyệt thực)','trăng'],['nhật (nhật kí)','ngày, mặt trời'],['tiểu (tiểu học)','nhỏ'],['đại (đại dương)','lớn'],
  ['bạch (bạch mã)','trắng'],['hắc (hắc ín)','đen'],['huynh (huynh đệ)','anh'],['đệ (huynh đệ)','em trai'],['mã (bạch mã)','ngựa'],['ngư (ngư dân)','cá'],['vân (thanh vân)','mây']);
/* ---- thành phần biệt lập (lớp 9) ---- */
const ISOL = classify('Thành phần biệt lập', s=>`${s}<br><small>Phần in đậm là thành phần gì?</small>`, [
  ['tình thái',['<b>Chắc chắn</b> ngày mai trời sẽ nắng.','<b>Có lẽ</b> bạn ấy đã về quê.','<b>Hình như</b> trời sắp mưa.','<b>Chắc</b> anh ấy quên rồi.']],
  ['cảm thán',['<b>Ôi,</b> quê hương đẹp quá!','<b>Trời ơi,</b> chỉ còn năm phút!','<b>Chao ôi,</b> bức tranh thật sống động!']],
  ['gọi – đáp',['<b>Này,</b> bạn có rảnh không?','<b>Thưa ông,</b> cháu đã làm xong bài.','<b>Vâng,</b> con xin nghe ạ.']],
  ['phụ chú',['Lan <b>(lớp trưởng lớp em)</b> học rất giỏi.','Nguyễn Du <b>– đại thi hào dân tộc –</b> là tác giả Truyện Kiều.','Cô bé nhà bên <b>(có ai ngờ)</b> cũng vào du kích.']]]);
/* ---- từ loại THCS: trợ từ, thán từ, tình thái từ (lớp 8) ---- */
const PARTICLE = classify('Trợ từ, thán từ, tình thái từ', s=>`${s}<br><small>Từ in đậm thuộc loại nào?</small>`, [
  ['trợ từ',['Nó ăn <b>những</b> hai bát cơm.','<b>Chính</b> bạn Lan đã giúp em.','Tôi <b>đích</b> thân mang đến.']],
  ['thán từ',['<b>Ôi</b>, đẹp quá!','<b>Này</b>, bạn ơi!','<b>Ái</b>, đau quá!']],
  ['tình thái từ',['Bạn làm xong bài chưa <b>ạ</b>?','Đi thôi <b>nào</b>!','Con chào mẹ <b>ạ</b>.','Đẹp quá <b>đi</b> mất!']]]);
/* ---- THPT: phong cách ngôn ngữ (lớp 10–12) ---- */
const STYLE = classify('Phong cách ngôn ngữ', s=>`<b>"${s}"</b><br><small>thuộc phong cách ngôn ngữ nào?</small>`, [
  ['Sinh hoạt',['Ê, mai đi đá bóng không mày?','Mẹ ơi, con đói quá, có gì ăn không ạ?']],
  ['Nghệ thuật',['Thuyền về có nhớ bến chăng / Bến thì một dạ khăng khăng đợi thuyền.','Sương chùng chình qua ngõ / Hình như thu đã về.']],
  ['Báo chí',['Sáng nay, 12/5, tại Hà Nội đã diễn ra lễ khai mạc hội chợ sách.','Theo Trung tâm Dự báo, bão số 3 sẽ đổ bộ vào các tỉnh miền Trung trong đêm nay.']],
  ['Chính luận',['Nước Việt Nam có quyền hưởng tự do và độc lập, và sự thật đã thành một nước tự do độc lập.','Không có gì quý hơn độc lập, tự do!']],
  ['Khoa học',['Nước sôi ở 100 °C ở áp suất khí quyển tiêu chuẩn.','Quang hợp là quá trình cây xanh tổng hợp chất hữu cơ nhờ năng lượng ánh sáng.']],
  ['Hành chính',['Căn cứ Luật Giáo dục, Bộ trưởng quyết định ban hành quy chế sau đây.','Kính gửi: Ban Giám hiệu trường THPT; Tôi tên là Nguyễn Văn A, học sinh lớp 11A.']]]);
/* ---- thao tác lập luận (lớp 10–12) ---- */
const ARGUE = classify('Thao tác lập luận', s=>`<b>"${s}"</b><br><small>chủ yếu dùng thao tác lập luận nào?</small>`, [
  ['Giải thích',['"Uống nước nhớ nguồn" nghĩa là khi được hưởng thành quả, ta phải nhớ đến người đã tạo ra nó.','Tự học là tự mình tìm tòi, học hỏi mà không cần người khác ép buộc.']],
  ['Chứng minh',['Lịch sử đã chứng minh: dân tộc ta có truyền thống yêu nước nồng nàn, từ Hai Bà Trưng đến Quang Trung.','Bằng chứng là nhiều nhà khoa học nổi tiếng đều xuất thân từ thói quen tự học.']],
  ['Bác bỏ',['Có người cho rằng đọc sách là lãng phí thời gian; ý kiến ấy hoàn toàn sai.','Không phải cứ học nhiều là giỏi; học phải đi đôi với hành.']],
  ['So sánh',['Nếu Nguyễn Du viết về số phận người phụ nữ bằng tiếng nói thương cảm, thì Hồ Xuân Hương lại viết bằng tiếng nói phản kháng.','Khác với thơ trung đại ước lệ, Thơ mới đề cao cái tôi cá nhân.']]]);
/* ---- thể loại văn học trung đại & hiện đại (lớp 8–12) ---- */
const GENRE = pairs('Thể loại tác phẩm', w=>`Tác phẩm <b>«${w}»</b> thuộc thể loại nào?`, [
  ['Bình Ngô đại cáo','Cáo'],['Hịch tướng sĩ','Hịch'],['Chiếu dời đô','Chiếu'],['Phú sông Bạch Đằng','Phú'],['Tuyên ngôn Độc lập','Văn chính luận'],
  ['Hồn Trương Ba, da hàng thịt','Kịch'],['Chinh phụ ngâm','Ngâm khúc (song thất lục bát)'],['Truyện Kiều','Truyện thơ Nôm'],['Chí Phèo','Truyện ngắn'],
  ['Số đỏ','Tiểu thuyết'],['Người lái đò sông Đà','Tuỳ bút'],['Ai đã đặt tên cho dòng sông?','Bút kí'],['Vũ Như Tô','Kịch']]);
/* ---- trào lưu, tác giả (lớp 11–12) ---- */
const MOVE = pairs('Tác giả và trào lưu', w=>`Nhà văn, nhà thơ <b>${w}</b> gắn với trào lưu văn học nào?`, [
  ['Hàn Mặc Tử','Thơ mới (1932–1945)'],['Lưu Trọng Lư','Thơ mới (1932–1945)'],['Xuân Diệu','Thơ mới (1932–1945)'],['Thế Lữ','Thơ mới (1932–1945)'],
  ['Nam Cao','Văn học hiện thực phê phán'],['Ngô Tất Tố','Văn học hiện thực phê phán'],['Vũ Trọng Phụng','Văn học hiện thực phê phán'],['Nguyễn Công Hoan','Văn học hiện thực phê phán'],
  ['Chính Hữu','Văn học kháng chiến chống Pháp'],['Quang Dũng','Văn học kháng chiến chống Pháp'],
  ['Phạm Tiến Duật','Văn học kháng chiến chống Mỹ'],['Lê Minh Khuê','Văn học kháng chiến chống Mỹ']]);
/* ---- thêm tác phẩm (lớp 6–8) ---- */
WORKS[6].push(['Bức tranh của em gái tôi','Tạ Duy Anh'],['Vượt thác','Võ Quảng'],['Buổi học cuối cùng','An-phông-xơ Đô-đê'],['Cây tre Việt Nam','Thép Mới'],['Mưa','Trần Đăng Khoa']);
WORKS[7].push(['Cổng trường mở ra','Lý Lan'],['Mẹ tôi','Ét-môn-đô đơ A-mi-xi'],['Cảnh khuya','Hồ Chí Minh'],['Rằm tháng giêng','Hồ Chí Minh'],['Tinh thần yêu nước của nhân dân ta','Hồ Chí Minh'],['Sống chết mặc bay','Phạm Duy Tốn'],['Một thứ quà của lúa non: Cốm','Thạch Lam']);
WORKS[8].push(['Chiếc lá cuối cùng','O Hen-ri'],['Cô bé bán diêm','An-đéc-xen'],['Khi con tu hú','Tố Hữu'],['Ngắm trăng','Hồ Chí Minh'],['Đi đường','Hồ Chí Minh'],['Ông đồ','Vũ Đình Liên'],['Muốn làm thằng Cuội','Tản Đà']);
WORKS[10].push(['Hiền tài là nguyên khí của quốc gia','Thân Nhân Trung'],['Trao duyên (Truyện Kiều)','Nguyễn Du'],['Tỏ lòng','Phạm Ngũ Lão'],['Tựa "Trích diễm thi tập"','Hoàng Đức Lương']);
WORKS[11].push(['Hạnh phúc của một tang gia (Số đỏ)','Vũ Trọng Phụng'],['Chiều tối','Hồ Chí Minh'],['Bài ca ngất ngưởng','Nguyễn Công Trứ'],['Văn tế nghĩa sĩ Cần Giuộc','Nguyễn Đình Chiểu'],['Vĩnh biệt Cửu Trùng Đài (Vũ Như Tô)','Nguyễn Huy Tưởng']);
WORKS[12].push(['Thông điệp nhân Ngày Thế giới phòng chống AIDS','Cô-phi An-nan'],['Nguyễn Đình Chiểu, ngôi sao sáng trong văn nghệ của dân tộc','Phạm Văn Đồng'],['Một người Hà Nội','Nguyễn Khải']);

/* ---- lớp 1: vần (đủ các nhóm vần trong SGK lớp 1) — [vần, [[hình, từ, tiếng chứa vần]...], [vần dễ lẫn]] ---- */
const VAN1 = [
  ['an',[['✋','bàn tay','bàn'],['🎸','cây đàn','đàn'],['👫','bạn bè','bạn']],['ăn','ân','am']],
  ['ăn',[['🧣','khăn quàng','khăn'],['🛏️','cái chăn','chăn'],['🍚','ăn cơm','ăn']],['an','ân','ăm']],
  ['ân',[['⚖️','cái cân','cân'],['🦶','bàn chân','chân']],['an','ăn','âm']],
  ['ai',[['👂','cái tai','tai'],['🍾','cái chai','chai']],['ay','ây','oi']],
  ['oi',[['🐘','con voi','voi'],['🎁','gói quà','gói']],['ôi','ơi','ai']],   // bản V0
  ['ay',[['👗','cái váy','váy'],['✈️','máy bay','bay'],['✋','đôi tay','tay']],['ai','ây','au']],
  ['ây',[['🌳','cái cây','cây'],['☁️','đám mây','mây'],['🧵','sợi dây','dây']],['ay','ai','âu']],
  ['ao',[['⭐','ngôi sao','sao'],['🔪','con dao','dao'],['🍎','quả táo','táo'],['🥣','bát cháo','cháo']],['au','âu','eo']],
  ['au',[['🎨','màu vẽ','màu'],['🥦','rau xanh','rau']],['ao','âu','ưu']],
  ['âu',[['🐃','con trâu','trâu'],['🐻','con gấu','gấu'],['🌉','cây cầu','cầu']],['au','ao','ây']],
  ['eo',[['🐱','con mèo','mèo'],['✂️','cái kéo','kéo'],['🍬','cái kẹo','kẹo']],['êu','ao','iu']],
  ['êu',[['⛺','cái lều','lều'],['😝','trêu bạn','trêu']],['eo','iu','ơi']],
  ['iu',[['🐦','hót líu lo','líu'],['🤱','nâng niu','niu']],['êu','ui','eo']],
  ['ôi',[['🧹','cái chổi','chổi'],['🍲','nồi canh','nồi']],['ơi','ui','oi']],
  ['ơi',[['🏊','bơi lội','bơi'],['🦇','con dơi','dơi'],['🧸','đồ chơi','chơi']],['ôi','ui','ai']],
  ['ui',[['⛰️','ngọn núi','núi'],['👜','cái túi','túi'],['👃','cái mũi','mũi']],['ôi','ơi','uôi']],
  ['ong',[['🐝','con ong','ong'],['⚽','quả bóng','bóng']],['ông','ung','ang']],
  ['ông',[['🥁','cái trống','trống'],['🌸','bông hoa','bông'],['🦚','con công','công']],['ong','ung','ăng']],
  ['ung',[['🥮','Trung thu','Trung'],['🏹','cây cung','cung']],['ông','ưng','ong']],
  ['anh',[['🍰','cái bánh','bánh'],['🍋','quả chanh','chanh'],['🖼️','bức tranh','tranh']],['inh','ênh','ach']],
  ['inh',[['👓','kính mắt','kính'],['🏺','cái bình','bình']],['anh','ênh','ich']],
  ['ênh',[['🏥','bệnh viện','bệnh'],['📺','kênh hoạt hình','kênh']],['anh','inh','êch']],
  ['ach',[['📚','quyển sách','sách'],['🧱','viên gạch','gạch']],['ich','êch','anh']],
  ['ich',[['📅','tờ lịch','lịch'],['😍','yêu thích','thích']],['ach','êch','inh']],
  ['êch',[['🐸','con ếch','ếch'],['','chênh lệch','lệch']],['ach','ich','ênh']],
  ['oa',[['🌸','bông hoa','hoa'],['📢','cái loa','loa'],['🏢','tòa nhà','tòa']],['oe','uy','ua']],
  ['oe',[['💪','khỏe mạnh','khỏe'],['🐦','chim chích chòe','chòe']],['oa','uy','eo']],
  ['uy',[['🚢','tàu thủy','thủy'],['🏅','huy chương','huy']],['ui','oa','uê']],
  ['at',[['🎤','ca hát','hát'],['🥣','cái bát','bát']],['ăt','ât','ac']],
  ['ăt',[['👁️','đôi mắt','mắt'],['✂️','cắt giấy','cắt']],['at','ât','ăc']],
  ['ât',[['🍯','mật ong','mật'],['🌍','trái đất','đất']],['at','ăt','âc']],
  ['ôt',[['🥕','củ cà rốt','rốt'],['🚩','cột cờ','cột']],['ơt','ot','ut']],
  ['ơt',[['🌶️','quả ớt','ớt'],['🏸','cái vợt','vợt']],['ôt','ot','ưt']],
  ['ut',[['✏️','cái bút','bút'],['⏱️','một phút','phút']],['ưt','ôt','uc']],
  ['am',[['🍊','quả cam','cam'],['8️⃣','số tám','tám']],['ăm','âm','an']],
  ['ăm',[['🛁','tắm gội','tắm'],['5️⃣','số năm','năm']],['am','âm','ăn']],
  ['âm',[['🍄','cây nấm','nấm'],['🌱','mầm cây','mầm']],['am','ăm','ân']],
  ['ôm',[['🦐','con tôm','tôm'],['🤗','ôm mẹ','ôm']],['ơm','om','um']],
  ['ơm',[['🍚','bát cơm','cơm'],['🌷','hoa thơm','thơm']],['ôm','om','em']],
  ['em',[['🍦','que kem','kem'],['📺','xem ti vi','xem']],['êm','im','am']],
  ['êm',[['🌙','ban đêm','đêm'],['🛏️','nệm êm','nệm']],['em','im','ơm']],
  ['im',[['🐦','con chim','chim'],['❤️','trái tim','tim']],['em','êm','in']],
  ['um',[['🍇','chùm nho','chùm'],['🤧','bị cúm','cúm']],['ôm','un','ung']],
  ['ang',[['🧚','nàng tiên','nàng'],['🏘️','làng quê','làng']],['ăng','âng','an']],
  ['ăng',[['🌙','ánh trăng','trăng'],['🎋','măng tre','măng']],['ang','âng','ăn']],
  ['âng',[['🏢','nhà cao tầng','tầng'],['🏋️','nâng tạ','nâng']],['ang','ăng','ân']],
  ['eng',[['🔔','cái kẻng','kẻng'],['🛎️','leng keng','keng']],['ang','en','ênh']],
  ['uôi',[['🍌','quả chuối','chuối'],['🧂','hạt muối','muối']],['ươi','ôi','ui']],
  ['iên',[['🧚','cô tiên','tiên'],['🌊','biển xanh','biển'],['💵','đồng tiền','tiền']],['uôn','ươn','in']],
  ['ươn',[['🏡','khu vườn','vườn'],['🙆','vươn vai','vươn']],['iên','uôn','ương']],
  ['ương',[['🛏️','cái giường','giường'],['🏫','trường học','trường']],['ươn','uông','iêng']],
  ['ươi',[['😄','nụ cười','cười'],['🔟','số mười','mười']],['uôi','ưa','ơi']],
  ['ưa',[['🍉','quả dưa','dưa'],['🌧️','trời mưa','mưa'],['🐴','con ngựa','ngựa']],['ua','ia','ươi']],
  ['ua',[['🦀','con cua','cua'],['🐢','con rùa','rùa']],['ưa','oa','uôi']],
  ['uông',[['🔔','cái chuông','chuông'],['🛶','chiếc xuồng','xuồng']],['ương','ông','uôn']],
  ['uyên',[['⛵','con thuyền','thuyền'],['📖','kể truyện','truyện'],['🏐','chuyền bóng','chuyền']],['iên','uân','uyêt']],
  /* bản 231 (GC5a): thêm 60 vần sách Kết nối tri thức có mà bảng còn thiếu (bài 23, 32–79; thứ tự bài ở js/vi-seq.js).
     Từ không vẽ được thì hình để '' – câu hỏi có hình, Tàu vần bỏ qua từ đó. */
  ['ia',[['🥄','cái thìa','thìa'],['🍽️','cái đĩa','đĩa'],['🎋','cây mía','mía']],['ua','ưa','ai']],
  ['on',[['👒','nón lá','nón'],['😋','món ngon','ngon'],['🐣','gà con','con']],['ôn','ơn','an']],
  ['ôn',[['4️⃣','số bốn','bốn'],['🦡','con chồn','chồn'],['📖','ôn bài','ôn']],['on','ơn','ôm']],
  ['ơn',[['🐷','con lợn','lợn'],['🖌️','sơn tường','sơn'],['🙏','cảm ơn','ơn']],['ôn','on','ơm']],
  ['en',[['💡','bóng đèn','đèn'],['🧶','cuộn len','len'],['🎺','cái kèn','kèn']],['ên','in','eng']],
  ['ên',[['🕯️','cây nến','nến'],['⬆️','đi lên','lên'],['⚓','bến tàu','bến']],['en','in','ênh']],
  ['in',[['🔋','cục pin','pin'],['9️⃣','số chín','chín'],['📰','bản tin','tin']],['en','ên','inh']],
  ['un',[['🐶','cún con','cún'],['🍜','bát bún','bún'],['⛲','phun nước','phun']],['um','ung','ôn']],
  ['om',[['🏘️','xóm làng','xóm'],['✨','chòm sao','chòm'],['👥','nhóm bạn','nhóm']],['ôm','ơm','am']],
  ['ưi',[['✉️','gửi thư','gửi'],['👃','ngửi hoa','ngửi']],['ui','ơi','ưu']],
  ['ưu',[['🐑','con cừu','cừu'],['📮','bưu điện','bưu'],['🚒','cứu hỏa','cứu']],['iu','ươu','ưi']],
  ['ac',[['🎵','âm nhạc','nhạc'],['👨‍⚕️','bác sĩ','bác'],['🏞️','thác nước','thác']],['ăc','âc','at']],
  ['ăc',[['👕','mặc áo','mặc'],['🦎','tắc kè','tắc']],['ac','âc','ăt']],
  ['âc',[['😴','giấc ngủ','giấc'],['🤲','nhấc lên','nhấc']],['ac','ăc','ât']],
  ['oc',[['🐿️','con sóc','sóc'],['📚','học bài','học'],['😢','khóc nhè','khóc']],['ôc','uc','ot']],
  ['ôc',[['🐌','con ốc','ốc'],['🥛','cốc sữa','cốc'],['🌳','gốc cây','gốc']],['oc','uc','ôt']],
  ['uc',[['🌼','hoa cúc','cúc'],['🎉','chúc mừng','chúc'],['🥄','xúc cơm','xúc']],['ưc','ut','ôc']],
  ['ưc',[['🦑','con mực','mực'],['⏰','thức dậy','thức'],['🖼️','bức tranh','bức']],['uc','ưt','ăc']],
  ['ot',[['🍬','kẹo ngọt','ngọt'],['🐦','chim hót','hót'],['🥤','rót nước','rót']],['ôt','ơt','oc']],
  ['et',[['🦜','con vẹt','vẹt'],['🧹','quét nhà','quét']],['êt','it','ep']],
  ['êt',[['🧧','ngày Tết','Tết'],['🧵','dệt vải','dệt'],['😫','mệt quá','mệt']],['et','it','êch']],
  ['it',[['🦆','con vịt','vịt'],['🍖','miếng thịt','thịt'],['🙈','bịt mắt','bịt']],['et','êt','ich']],
  ['ưt',[['🍬','mứt Tết','mứt'],['🥚','vỏ trứng nứt','nứt']],['ut','ưc','ơt']],
  ['ap',[['🚲','xe đạp','đạp'],['🗼','ngọn tháp','tháp'],['🖍️','bút sáp','sáp']],['ăp','âp','at']],
  ['ăp',[['🎒','cặp sách','cặp'],['🌽','bắp ngô','bắp'],['🤝','gặp bạn','gặp']],['ap','âp','ăt']],
  ['âp',[['🦈','cá mập','mập'],['🤸','tập thể dục','tập']],['ap','ăp','âc']],
  ['op',[['🐯','con cọp','cọp'],['💰','góp tiền','góp']],['ôp','ơp','oc']],
  ['ôp',[['📦','cái hộp','hộp'],['🍪','bánh xốp','xốp']],['op','ơp','ôc']],
  ['ơp',[['🏫','lớp học','lớp'],['⚡','tia chớp','chớp']],['ôp','op','ơt']],
  ['ep',[['👡','đôi dép','dép'],['🎀','kẹp tóc','kẹp'],['🐟','cá chép','chép']],['êp','ip','et']],
  ['êp',[['🍳','nhà bếp','bếp'],['🍙','gạo nếp','nếp'],['📚','xếp sách','xếp']],['ep','ip','êt']],
  ['ip',[['🥁','gõ nhịp','nhịp'],['🏃','chạy cho kịp','kịp']],['ep','êp','it']],
  ['up',[['📷','chụp ảnh','chụp'],['🤝','giúp đỡ','giúp'],['🎎','búp bê','búp']],['ut','ap','um']],
  ['ưng',[['🥚','quả trứng','trứng'],['🦏','sừng tê giác','sừng']],['ung','ương','ăng']],
  ['iêc',[['🎪','rạp xiếc','xiếc'],['🎂','bữa tiệc','tiệc']],['iêt','iêp','ươc']],
  ['iêp',[['💌','tấm thiếp','thiếp'],['🥬','rau diếp','diếp']],['iêt','iêc','ươp']],
  ['iêng',[['🗣️','tiếng nói','tiếng'],['🔔','cái chiêng','chiêng'],['💧','giếng nước','giếng']],['iên','ương','yên']],
  ['iêm',[['🗡️','thanh kiếm','kiếm'],['💉','tiêm phòng','tiêm']],['iên','iêp','ươm']],
  ['yên',[['🚲','yên xe','yên'],['🐦','chim yến','yến']],['iên','yêu','uyên']],
  ['iêt',[['✍️','viết chữ','viết'],['🇻🇳','Việt Nam','Việt']],['iêc','iên','uyêt']],
  ['iêu',[['🎬','chiếu phim','chiếu'],['🤔','hiểu bài','hiểu'],['','cánh diều','diều']],['yêu','iu','ươu']],
  ['yêu',[['❤️','yêu thương','yêu'],['🤒','ốm yếu','yếu']],['iêu','ưu','yên']],
  ['uôm',[['⛵','cánh buồm','buồm'],['🎨','nhuộm màu','nhuộm']],['uôn','ươm','ôm']],
  ['uôc',[['💊','viên thuốc','thuốc'],['⛏️','cái cuốc','cuốc'],['🔥','ngọn đuốc','đuốc']],['uôt','ươc','ôc']],
  ['uôt',[['🐭','con chuột','chuột'],['🌬️','gió lạnh buốt','buốt']],['uôc','ươt','ôt']],
  ['uôn',[['🧶','cuộn len','cuộn'],['😪','buồn ngủ','buồn']],['uông','ươn','ôn']],
  ['ươu',[['🦌','con hươu','hươu'],['🐪','bướu lạc đà','bướu']],['ưu','iêu','ươi']],
  ['ươc',[['💧','giọt nước','nước'],['📏','cái thước','thước'],['👣','bước chân','bước']],['ươt','uôc','iêc']],
  ['ươt',[['🏄','lướt ván','lướt'],['⛸️','trượt băng','trượt'],['☔','ướt mưa','ướt']],['ươc','uôt','iêt']],
  ['ươm',[['🦋','con bướm','bướm'],['⚔️','thanh gươm','gươm']],['ươp','uôm','iêm']],
  ['ươp',[['❄️','ướp lạnh','ướp'],['','quả mướp','mướp']],['ươm','ươt','iêp']],
  ['oan',[['➕','học toán','toán'],['😇','bé ngoan','ngoan'],['🚆','đoàn tàu','đoàn']],['oăn','an','oat']],
  ['oăn',[['👩‍🦱','tóc xoăn','xoăn'],['🤔','băn khoăn','khoăn'],['〰️','ngoằn ngoèo','ngoằn']],['oan','ăn','oăt']],
  ['oat',[['📺','phim hoạt hình','hoạt'],['🎫','soát vé','soát']],['oăt','at','oan']],
  ['oăt',[['🏃','chạy thoăn thoắt','thoắt'],['','loắt choắt','choắt']],['oat','ăt','oăn']],
  ['oai',[['🍠','củ khoai','khoai'],['🥭','quả xoài','xoài'],['📱','điện thoại','thoại']],['ai','oa','uy']],
  ['uê',[['💐','hoa huệ','huệ'],['🌴','cây vạn tuế','tuế'],['🏠','thuê nhà','thuê']],['uy','oe','ê']],
  ['uân',[['🌸','mùa xuân','xuân'],['🎖️','huân chương','huân'],['📅','tuần lễ','tuần']],['uôn','ân','uât']],
  ['uât',[['🎨','nghệ thuật','thuật'],['🏁','xuất phát','xuất']],['uân','ât','uyêt']],
  ['uyêt',[['❄️','bông tuyết','tuyết'],['🌙','trăng khuyết','khuyết']],['uyên','iêt','uât']]];
/* bản 231 (GC5a): chọn vần theo bài bé đang học (viBai, js/vi-seq.js): 70% 10 bài gần nhất, 25% ôn bài trước, 5% bài sau – không khoá.
   Câu có hình chỉ dùng từ có hình. */
const vanPick = () => viPick(VAN1, x=>viBaiOfVan(x[0]));
const vanOf = () => { const [v,ws,conf]=vanPick(), pw=ws.filter(w=>w[0]), [e,w,syl]=pick(pw.length?pw:ws);
  return {topic:'Vần', q:`${e?`<span class="emo">${e}</span> `:''}<b>${w}</b><br>Tiếng <b>"${syl}"</b> có vần gì?`, a:v, opts:[v,...conf]}; };
const vanFind = () => { const [v,ws,conf]=vanPick(), right=pick(ws)[2];
  const others=conf.map(c=>VAN1.find(x=>x[0]===c)).filter(Boolean).map(x=>pick(x[1])[2]).filter(s=>s!==right);
  if(others.length<2) return vanOf();
  return {topic:'Vần', q:`Tiếng nào có vần <b>"${v}"</b>?`, a:right, opts:[right,...others]}; };
/* ---- âm đầu là chữ ghép: ch, nh, ng, ngh, gh, th, tr, kh, ph, qu, gi ---- */
const DIG1 = [
  ['ch',[['🐶','chó'],['🍌','chuối'],['🐦','chim'],['🧹','chổi']],['tr','c','nh']],
  ['nh',[['🏠','nhà'],['🍇','nho'],['🕷️','nhện']],['ng','n','ch']],
  ['ng',[['🐴','ngựa'],['🌽','ngô'],['😴','ngủ']],['ngh','nh','g']],
  ['ngh',[['🐃','nghé'],['👂','nghe'],['🤔','nghĩ']],['ng','gh','nh']],
  ['gh',[['💺','ghế'],['🦀','ghẹ']],['g','ngh','kh']],
  ['th',[['🐰','thỏ'],['⛵','thuyền'],['✉️','thư']],['tr','t','kh']],
  ['tr',[['🐃','trâu'],['🥁','trống'],['🌙','trăng'],['🎋','tre']],['ch','th','t']],
  ['kh',[['🐵','khỉ'],['🧣','khăn'],['💪','khỏe']],['k','h','th']],
  ['ph',[['🍜','phở'],['🎆','pháo hoa'],['🎬','phim']],['p','h','qu']],
  ['qu',[['🌀','quạt'],['🎁','quà'],['👕','quần áo']],['q','c','ph']],
  ['gi',[['👟','giày'],['💨','gió'],['🧺','giỏ']],['d','g','r']]];
const digPick = () => viPick(DIG1, x=>viBaiOfOn(x[0]));   // bản 231: theo bài bé đang học, như vần
const digOf = () => { const [d,ws,conf]=digPick(), [e,w]=pick(ws);
  return {topic:'Âm đầu: chữ ghép', q:`<span class="emo">${e}</span> <b>${w}</b><br>Tiếng <b>"${w.split(' ')[0]}"</b> bắt đầu bằng âm gì?`, a:d, opts:[d,...conf]}; };
const digFind = () => { const [d,ws,conf]=digPick(), [e,w]=pick(ws);
  const others=conf.map(c=>DIG1.find(x=>x[0]===c)).filter(Boolean).map(x=>pick(x[1])[1]);
  const fill=['cá','bò','hoa','mèo','gà','dừa','rùa','tôm'].filter(x=>!others.includes(x) && x!==w);
  const opts=[w,...others, ...shuffle(fill)].slice(0,4);
  return {topic:'Âm đầu: chữ ghép', q:`Tiếng nào bắt đầu bằng <b>"${d}"</b>?`, a:w, opts}; };
/* ---- đọc hiểu đoạn ngắn ---- [đoạn, câu hỏi, đáp án, nhiễu, bài]
   bản 231: số cuối = bài sớm nhất bé đọc được cả đoạn (tools/vi_check.mjs tính, theo js/vi-seq.js). Chỉ ra khi bé đã tới bài đó. */
const DOC1 = [
  ['Nhà Lan có con mèo mướp. Mèo rất thích nằm sưởi nắng ở hiên nhà.','Mèo thích làm gì?','Nằm sưởi nắng',['Bắt cá','Ăn kẹo','Đi học'],72],
  ['Sáng nay, bố đưa Minh đến trường. Minh chào bố rồi vào lớp.','Ai đưa Minh đến trường?','Bố',['Mẹ','Bà','Chị'],73],
  ['Vườn nhà bà có cây bưởi. Mùa thu, quả bưởi chín vàng, thơm lừng.','Quả bưởi chín vào mùa nào?','Mùa thu',['Mùa hè','Mùa đông','Mùa xuân'],73],
  ['Chú gà trống gáy ò ó o. Cả nhà thức dậy đón ngày mới.','Con gì gáy ò ó o?','Gà trống',['Con vịt','Con mèo','Con chó'],61],
  ['Hà có chiếc cặp mới màu đỏ. Hà giữ cặp rất cẩn thận.','Chiếc cặp của Hà màu gì?','Màu đỏ',['Màu xanh','Màu vàng','Màu tím'],62],
  ['Trời mưa to. Nam mặc áo mưa và đi ủng để đến lớp.','Trời mưa, Nam mặc gì?','Áo mưa',['Áo len','Áo bơi','Áo dài'],61],
  ['Đàn vịt con bơi trên ao. Vịt mẹ dẫn đàn con đi tìm mồi.','Ai dẫn đàn vịt con đi tìm mồi?','Vịt mẹ',['Gà mẹ','Vịt bố','Cá mẹ'],51],
  ['Mai giúp mẹ nhặt rau. Mẹ khen Mai ngoan và chăm chỉ.','Mai giúp mẹ làm gì?','Nhặt rau',['Quét nhà','Rửa bát','Tưới cây'],76],
  ['Ông trăng tròn treo trên bầu trời. Các bạn nhỏ rước đèn ông sao.','Các bạn nhỏ rước đèn gì?','Đèn ông sao',['Đèn pin','Đèn điện','Đèn bàn'],71],
  ['Chú voi con có cái vòi dài. Voi dùng vòi để uống nước.','Voi dùng vòi để làm gì?','Uống nước',['Nghe','Nhìn','Ngửi hoa'],71]];
const doc1 = () => { const cur=viBaiCur(), ok=DOC1.filter(d=>d[4]<=cur), [t,q,a,w]=pick(ok.length ? ok : DOC1.slice().sort((x,y)=>x[4]-y[4]).slice(0,3));
  return {topic:'Đọc hiểu', q:`<i>${t}</i><br><b>${q}</b>`, a, opts:[a,...w]}; };
SENT1.push('Lan có con búp bê.','Bé tưới cây cho mẹ.','Ông đọc báo buổi sáng.','Chú chó sủa gâu gâu.','Mùa hè em đi tắm biển.','Cô giáo dạy em đọc.','Em quét nhà giúp mẹ.','Bầu trời xanh trong.');

/* TIẾNG VIỆT LỚP 2 (CT 2018, TT 101/2026 không đổi): đọc hiểu đoạn văn, chính tả phân biệt âm đầu và vần,
   viết hoa tên riêng và chữ đầu câu, từ cùng nghĩa, từ ngữ theo chủ điểm, dấu chấm/chấm hỏi/chấm than/phẩy, kiểu câu. */
/* chính tả vần dễ lẫn: [từ đúng, từ sai, emoji] */
const VAN2 = [
  [['an','ang'], [['bàn học','bàng học','📚'],['cây bàng','cây bàn','🌳'],['quả chanh','quả chan','🍋'],['con ngan','con ngang','🦆'],['buổi sáng','buổi sán','🌅'],['bàn tay','bàng tay','✋'],['hoa lan','hoa lang','🌸'],['làng xóm','làn xóm','🏡'],['bàn chân','bàng chân','🦶'],['đàn gà','đàng gà','🐔'],['hàng cây','hàn cây','🌳'],['bạn bè','bạng bè','👫']]],
  [['ăn','ăng'], [['khăn mặt','khăng mặt','🧣'],['mặt trăng','mặt trăn','🌙'],['cái chăn','cái chăng','🛏️'],['răng sữa','răn sữa','🦷'],['con trăn','con trăng','🐍'],['nắng vàng','nắn vàng','☀️'],['ăn cơm','ăng cơm','🍚'],['săn sóc','săng sóc','🤗'],['lăn tròn','lăng tròn','⚽'],['măng tre','măn tre','🎋'],['ngăn nắp','ngăng nắp','🗄️'],['siêng năng','siêng năn','💪']]],
  [['ai','ay'], [['bàn tay','bàn tai','✋'],['cái tai','cái tay','👂'],['máy bay','máy bai','✈️'],['con nai','con nay','🦌'],['chạy nhảy','chạy nhải','🏃'],['quả xoài','quả xoày','🥭'],['gà mái','gà máy','🐔'],['nhảy dây','nhải dây','🤸'],['cái chai','cái chay','🍾'],['bay lượn','bai lượn','🕊️'],['hoa mai','hoa may','🌼'],['cái váy','cái vái','👗']]],
  [['iu','ưu'], [['líu lo','lứu lo','🐦'],['bưu điện','biu điện','📮'],['con cừu','con cìu','🐑'],['nũng nịu','nũng nựu','🥺'],['cứu hỏa','cíu hỏa','🚒'],['trĩu quả','trữu quả','🍎'],['bưu thiếp','biu thiếp','💌'],['sưu tầm','siu tầm','🗂️'],['dìu dắt','dừu dắt','🤝'],['chịu khó','chựu khó','💪'],['nhỏ xíu','nhỏ xứu','🐜']]],
  [['ui','uy'], [['vui vẻ','vuy vẻ','😄'],['tàu thủy','tàu thủi','🚢'],['núi cao','núy cao','⛰️'],['khuy áo','khui áo','👔'],['túi xách','tuý xách','👜'],['lũy tre','lũi tre','🎋'],['bụi cây','bụy cây','🌿'],['huy hiệu','hui hiệu','🎖️'],['cúi đầu','cúy đầu','🙇'],['suy nghĩ','sui nghĩ','🤔']]],
  [['uôn','uông'], [['chuông gió','chuôn gió','🔔'],['buồn ngủ','buồng ngủ','😴'],['luống rau','luốn rau','🥬'],['cuộn len','cuộng len','🧶'],['uống nước','uốn nước','🥛'],['muôn hoa','muông hoa','💐'],['ruộng lúa','ruộn lúa','🌾'],['cuộn chỉ','cuộng chỉ','🧵'],['vuông vắn','vuôn vắn','⬛'],['buồng chuối','buồn chuối','🍌']]]];
const van2 = (nam) => { if(!nam && ctReg()==='bac' && Math.random()<0.5) return spellInit();
  const [L, ws]=pick(nam===true ? VAN2.filter(v=>/ng$|ưu/.test(v[0][1])) : VAN2), [r,w,e]=pick(ws), sw=Math.random()<0.5;
  return {topic:'Chính tả: '+L.join(' / '), q:`<span class="emo">${e}</span><br>Từ nào viết đúng chính tả?`, a:r, opts:sw?[r,w]:[w,r]}; };
const spell2 = () => { const q=spellInit(); q.q=q.q.replace('Điền vào chỗ trống:','Điền chữ còn thiếu:'); return q; };
/* viết hoa */
const PROPER2 = [['nguyễn văn an','Nguyễn Văn An'],['trần thị mai','Trần Thị Mai'],['lê minh khôi','Lê Minh Khôi'],['phạm thu hà','Phạm Thu Hà'],
  ['sông hồng','sông Hồng'],['hồ gươm','hồ Gươm'],['huế','Huế'],['sa pa','Sa Pa'],['vịnh hạ long','vịnh Hạ Long'],['nha trang','Nha Trang'],['hà nội','Hà Nội'],['đà nẵng','Đà Nẵng']];
const proper2 = () => { const [low, ok]=pick(PROPER2), allCap=low.split(' ').map(x=>x[0].toUpperCase()+x.slice(1)).join(' '), first=low[0].toUpperCase()+low.slice(1);
  return {topic:'Viết hoa', q:`Viết đúng tên riêng: <b>${low}</b>`, a:ok, opts:[...new Set([ok, allCap, first, low])].slice(0,4)}; };
const CAP2 = [['em đi học.','Em đi học.'],['mẹ em là bác sĩ.','Mẹ em là bác sĩ.'],['trời hôm nay rất đẹp.','Trời hôm nay rất đẹp.'],['chị lan có con mèo.','Chị Lan có con mèo.'],
  ['nhà em ở hà nội.','Nhà em ở Hà Nội.'],['bạn minh rất chăm chỉ.','Bạn Minh rất chăm chỉ.'],['ông em sống ở huế.','Ông em sống ở Huế.'],['cô mai dạy lớp em.','Cô Mai dạy lớp em.']];
const capSent2 = () => { const [low, ok]=pick(CAP2), noName=ok[0]+low.slice(1), allUp=low.split(' ').map(x=>x[0].toUpperCase()+x.slice(1)).join(' ');
  return {topic:'Viết hoa', q:`Câu nào viết hoa đúng?`, a:ok, opts:[...new Set([ok, noName, allUp, low])].slice(0,3)}; };
/* từ cùng nghĩa lớp 2 */
const SYN2 = [['to','lớn'],['chăm chỉ','siêng năng'],['nhanh','mau'],['xinh','đẹp'],['bé','nhỏ'],['thông minh','sáng dạ'],['hiền','hiền lành'],['vui','mừng'],['cho','tặng'],['chết','mất']];
const syn2 = () => { const [a,b]=pick(SYN2.slice(0,9)), rev=Math.random()<0.5, w=rev?b:a, ans=rev?a:b;
  const others=shuffle(ANTONYM.filter(p=>!p.includes(a)&&!p.includes(b)).map(p=>p[rnd(2)])).slice(0,2);
  return {topic:'Từ cùng nghĩa', q:`Từ nào cùng nghĩa với <b>"${w}"</b>?`, a:ans, opts:[ans,...others]}; };
/* từ ngữ theo chủ điểm */
const theme2 = classify('Từ ngữ theo chủ điểm', w=>`<b>"${w}"</b> thuộc chủ điểm nào?`, [
  ['gia đình',['ông bà','bố mẹ','anh chị','cháu','họ hàng','bữa cơm gia đình','con cái','sum họp']],
  ['trường học',['thầy cô','bảng đen','sân trường','giờ ra chơi','bạn cùng lớp','lớp học','bài tập','trống trường']],
  ['thiên nhiên',['núi non','sông suối','bầu trời','cánh đồng','mây trắng','biển cả','rừng cây','cầu vồng']]]);
/* đọc hiểu đoạn văn lớp 2 */
const DOC2 = [
  ['Mùa xuân đến, cây bàng trước sân trường đâm chồi nảy lộc. Những búp non xanh mơn mởn. Chim chóc kéo về hót líu lo trên cành.','Mùa xuân, cây bàng thế nào?','Đâm chồi nảy lộc',['Rụng hết lá','Ra quả chín','Bị chặt đi']],
  ['Bà em năm nay đã bảy mươi tuổi. Tóc bà bạc trắng như cước. Tối nào bà cũng kể chuyện cổ tích cho em nghe.','Tối nào bà cũng làm gì?','Kể chuyện cổ tích',['Đi chợ','Nấu cơm','Tưới cây']],
  ['Chú gà trống nhà em có bộ lông đỏ rực. Sáng nào chú cũng gáy "Ò ó o" thật to để đánh thức mọi người.','Chú gà trống có bộ lông màu gì?','Đỏ rực',['Trắng muốt','Đen nhánh','Vàng óng']],
  ['Giờ ra chơi, sân trường thật nhộn nhịp. Các bạn nam đá cầu. Các bạn nữ nhảy dây. Tiếng cười nói vang khắp sân.','Các bạn nữ chơi trò gì?','Nhảy dây',['Đá cầu','Đá bóng','Thả diều']],
  ['Mẹ đi làm về muộn. Hà đã quét nhà, nhặt rau giúp mẹ. Mẹ ôm Hà vào lòng và khen con gái ngoan.','Vì sao mẹ khen Hà ngoan?','Hà giúp mẹ việc nhà',['Hà được điểm mười','Hà đi chơi','Hà đi ngủ sớm']],
  ['Bạn Nam bị ngã ở sân trường. Minh vội chạy đến đỡ Nam dậy rồi đưa bạn đến phòng y tế.','Minh đã làm gì khi Nam bị ngã?','Đỡ Nam dậy, đưa đến phòng y tế',['Cười chê Nam','Chạy đi chơi','Mách cô giáo']],
  ['Đêm Trung thu, trăng tròn vành vạnh. Bọn trẻ rước đèn ông sao đi khắp xóm. Ai cũng vui như Tết.','Đêm Trung thu, bọn trẻ làm gì?','Rước đèn ông sao',['Đi ngủ sớm','Tắm biển','Đi học']],
  ['Cô giáo em rất hiền. Cô dạy em đọc, dạy em viết. Khi em ốm, cô đến thăm và giảng lại bài cho em.','Khi em ốm, cô giáo làm gì?','Đến thăm và giảng bài',['Cho em nghỉ hẳn','Gọi điện cho bố','Không làm gì']],
  ['Con sông quê em uốn quanh cánh đồng lúa. Nước sông trong xanh. Chiều chiều, đàn trâu xuống sông tắm mát.','Chiều chiều, đàn trâu làm gì?','Xuống sông tắm mát',['Ra đồng cày','Về chuồng ngủ','Ăn cỏ trên núi']],
  ['Hoa có một con búp bê rất xinh. Búp bê mặc váy hồng, tóc vàng óng. Tối nào Hoa cũng ôm búp bê đi ngủ.','Búp bê của Hoa mặc váy màu gì?','Hồng',['Xanh','Trắng','Đỏ']]];
const doc2 = () => { const [t,q,a,w]=pick(DOC2);
  return {topic:'Đọc hiểu', q:`<span style="font-size:.85em;font-weight:600">${t}</span><br><b>${q}</b>`, a, opts:[a,...w]}; };

/* TIẾNG VIỆT LỚP 3 (CT 2018, TT 101/2026 không đổi môn Tiếng Việt): đọc hiểu đoạn văn theo chủ điểm, chính tả âm đầu (s/x, ch/tr, l/n, r/d/gi)
   và vần khó (ăc/ăt, oc/ooc, oen/en, ay/ây, iêu/ươu, uôi/ui), dấu hỏi/ngã, viết hoa tên riêng, từ có nghĩa giống nhau / trái ngược,
   từ chỉ sự vật – hoạt động – đặc điểm, biện pháp so sánh (sự vật nào so sánh với gì, từ so sánh), câu kể – hỏi – cảm – khiến,
   dấu hai chấm, gạch ngang, ngoặc kép, chấm hỏi, chấm than, phẩy; từ ngữ theo chủ điểm; từ địa phương. */
const VAN3 = [
  [['ăc','ăt'], [['đặc biệt','đặt biệt','⭐'],['đặt tên','đặc tên','📛'],['lắc đầu','lắt đầu','🙅'],['cắt cỏ','cắc cỏ','✂️'],['giặt quần áo','giặc quần áo','🧺'],['dắt tay','dắc tay','🤝'],['thắc mắc','thắt mắc','❓'],['mặc áo','mặt áo','👕']]],
  [['oc','ooc'], [['quần soóc','quần sóc','👖'],['con sóc','con soóc','🐿️'],['ngọc trai','ngoọc trai','📿'],['mọc lên','moọc lên','🌱'],['xe rơ-moóc','xe rơ-móc','🚛'],['học bài','hoọc bài','📚'],['con cóc','con coóc','🐸'],['đọc sách','đoọc sách','📖'],['bóc kẹo','boóc kẹo','🍬']]],
  [['oen','en'], [['nhoẻn miệng cười','nhẻn miệng cười','😊'],['hoen gỉ','hen gỉ','🔩'],['cái kèn','cái koèn','🎺'],['đèn sáng','đoèn sáng','💡'],['màu đen','màu đoen','⚫'],['khen ngợi','khoen ngợi','👏'],['ngọn nến','ngọn noến','🕯️'],['cái chén','cái choén','🍵']]],
  [['ay','ây'], [['máy bay','máy bây','✈️'],['đám mây','đám may','☁️'],['cây cối','cay cối','🌳'],['say sưa','sây sưa','😌'],['bàn tay','bàn tây','✋'],['chạy nhảy','chậy nhảy','🏃'],['thợ xây','thợ xay','👷'],['cối xay gió','cối xây gió','🌬️']]],
  [['iêu','ươu'], [['con hươu','con hiêu','🦌'],['nhiều kẹo','nhươu kẹo','🍬'],['buổi chiều','buổi chươu','🌇'],['năng khiếu','năng khướu','🎨'],['chim khướu','chim khiếu','🐦'],['cái chiếu','cái chướu','🛏️'],['bướu lạc đà','biếu lạc đà','🐪'],['điều hay','đươu hay','💡'],['hiếu thảo','hướu thảo','❤️']]],
  [['uôi','ui'], [['quả chuối','quả chúi','🍌'],['núi cao','nuối cao','⛰️'],['buổi sáng','bủi sáng','🌅'],['cái túi','cái tuổi','👜'],['tuổi thơ','tủi thơ','🧒'],['vui vẻ','vuối vẻ','😄'],['hạt muối','hạt múi','🧂'],['đuôi cá','đui cá','🐟'],['chui qua hàng rào','chuôi qua hàng rào','🚧']]]];
const van3 = () => { const [L, ws]=pick(VAN3), [r,w,e]=pick(ws), sw=Math.random()<0.5;
  return {topic:'Chính tả: '+L.join(' / '), q:`<span class="emo">${e}</span><br>Từ nào viết đúng chính tả?`, a:r, opts:sw?[r,w]:[w,r]}; };
/* từ có nghĩa giống nhau (lớp 3) */
const SYN3 = [['chăm chỉ','siêng năng'],['to lớn','khổng lồ'],['bao la','mênh mông'],['xinh đẹp','xinh xắn'],['thông minh','sáng dạ'],['vui vẻ','vui tươi'],['nhanh nhẹn','lanh lợi'],
  ['gan dạ','can đảm'],['yêu thương','thương yêu'],['quê hương','quê nhà'],['trẻ em','trẻ con'],['đất nước','non sông'],['lặng im','im lặng'],['cần cù','chịu khó']];
const syn3 = () => { const P=pick(SYN3), rev=Math.random()<0.5, w=rev?P[1]:P[0], a=rev?P[0]:P[1];
  const others=shuffle(ANTONYM.flat().filter(x=>!SYN3.flat().includes(x))).slice(0,3);
  return {topic:'Từ có nghĩa giống nhau', q:`Từ nào có nghĩa giống với <b>"${w}"</b>?`, a, opts:[a,...others]}; };
/* so sánh: [câu, sự vật được so sánh, so sánh với, từ so sánh] */
const CMP3 = [['Mặt trăng tròn như quả bóng.','mặt trăng','quả bóng','như'],['Mắt bé sáng như sao.','mắt bé','sao','như'],['Tóc bà trắng như mây.','tóc bà','mây','như'],
  ['Trẻ em như búp trên cành.','trẻ em','búp trên cành','như'],['Tiếng suối trong như tiếng hát xa.','tiếng suối','tiếng hát xa','như'],['Quả cam vàng tựa mặt trời nhỏ.','quả cam','mặt trời nhỏ','tựa'],
  ['Cây bàng là chiếc ô xanh khổng lồ.','cây bàng','chiếc ô xanh khổng lồ','là'],['Bông hoa giấy đỏ như ngọn lửa.','bông hoa giấy','ngọn lửa','như'],['Hạt mưa rơi lộp độp như tiếng trống.','hạt mưa rơi','tiếng trống','như'],
  ['Dòng sông uốn khúc như dải lụa.','dòng sông','dải lụa','như'],['Ông trăng tròn tựa cái đĩa bạc.','ông trăng','cái đĩa bạc','tựa'],['Đàn cò trắng như những bông hoa bay.','đàn cò','những bông hoa bay','như']];
const cmp3 = () => { const [s,a,b,w]=pick(CMP3), k=rnd(2);
  if(k===0){ const others=shuffle(CMP3.filter(x=>x[2]!==b).map(x=>x[2])).slice(0,3);
    return {topic:'Biện pháp so sánh', q:`<i>${s}</i><br>Trong câu, <b>${a}</b> được so sánh với gì?`, a:b, opts:[b,...others]}; }
  return {topic:'Biện pháp so sánh', q:`<i>${s}</i><br>Từ dùng để so sánh trong câu là từ nào?`, a:w, opts:[...new Set([w,'như','tựa','là','và'])].slice(0,4)}; };
/* dấu câu lớp 3 */
const BL = '<u>&nbsp;?&nbsp;</u>';
const punct3 = bank('Dấu câu', [
  [`Mẹ dặn em${BL} "Đi học nhớ đội mũ nhé!"`,':',[',','.','?']],[`Cô giáo hỏi${BL} "Em nào xung phong lên bảng?"`,':',[',','.','!']],
  [`Trong vườn có nhiều loài hoa${BL} hoa hồng, hoa cúc, hoa lan.`,':',['?','!','.']],[`Em thích những môn học${BL} Toán, Tiếng Việt, Mĩ thuật.`,':',['?','!','.']],
  [`Ôi, bầu trời đầy sao đẹp quá${BL}`,'!',['.','?',':']],[`Bạn đã làm xong bài tập chưa${BL}`,'?',['.','!',':']],[`Sáng nay${BL} em dậy sớm tập thể dục.`,',',['?','!',':']],
  [`Các em hãy giữ gìn vệ sinh lớp học${BL}`,'!',['?',':',',']],[`Bạn Lan nói: ${BL}Mình rất thích đọc truyện.${BL}`,'" "',['( )','- -','! !']],
  ['Lời nói của nhân vật thường được đặt sau dấu gì?','Dấu hai chấm',['Dấu chấm hỏi','Dấu phẩy','Dấu chấm']],
  ['Dấu gạch ngang ở đầu dòng dùng để làm gì?','Đánh dấu lời nói của nhân vật',['Kết thúc câu hỏi','Ngăn cách các từ cùng loại','Thể hiện cảm xúc']],
  ['Dấu ngoặc kép trong câu: Bạn Lan nói: "Mình rất vui." dùng để làm gì?','Đánh dấu lời nói trực tiếp',['Kết thúc câu','Ngăn cách các ý','Hỏi điều chưa biết']],
  ['Dấu chấm than thường đặt ở cuối kiểu câu nào?','Câu cảm, câu khiến',['Câu hỏi','Câu kể','Không đặt ở cuối câu']],
  ['Dấu hai chấm trong câu: "Nhà em nuôi nhiều con vật: gà, vịt, mèo." dùng để làm gì?','Báo hiệu phần liệt kê',['Kết thúc câu','Thể hiện câu hỏi','Thể hiện cảm xúc']]]);
/* từ ngữ theo chủ điểm lớp 3 */
const theme3 = classify('Từ ngữ theo chủ điểm', w=>`<b>"${w}"</b> thuộc chủ điểm nào?`, [
  ['trường học',['khai giảng','thư viện','sân trường','bạn bè','thầy cô','đồng phục','giờ ra chơi','bảng lớp']],
  ['gia đình',['ông bà','cha mẹ','anh chị em','bữa cơm','sum họp','con cháu','mái ấm','chăm sóc']],
  ['cộng đồng',['hàng xóm','làng xóm','khu phố','giúp đỡ','đoàn kết','tình nguyện','chia sẻ','nhà văn hoá']],
  ['thiên nhiên',['núi rừng','sông suối','bầu trời','cầu vồng','mây trắng','biển cả','cánh đồng','muông thú']],
  ['quê hương, đất nước',['Tổ quốc','non sông','lá cờ đỏ','thủ đô','di tích','anh hùng','Hồ Gươm','dân tộc']]]);
/* đọc hiểu lớp 3 */
const DOC3 = [
  ['Ngày khai giảng, sân trường rực rỡ cờ hoa. Tiếng trống trường vang lên "tùng, tùng, tùng". Em đứng trong hàng, lòng vừa hồi hộp vừa vui sướng vì được gặp lại thầy cô và bạn bè.','Ngày khai giảng, bạn nhỏ cảm thấy thế nào?','Vừa hồi hộp vừa vui sướng',['Buồn bã, lo lắng','Mệt mỏi, buồn ngủ','Tức giận']],
  ['Ông nội em là một người làm vườn chăm chỉ. Sáng nào ông cũng dậy sớm tưới cây, nhổ cỏ. Nhờ ông chăm sóc, khu vườn lúc nào cũng xanh tốt, quanh năm có hoa thơm quả ngọt.','Vì sao khu vườn lúc nào cũng xanh tốt?','Nhờ ông chăm sóc',['Vì trời mưa nhiều','Vì vườn rất rộng','Vì không ai vào vườn']],
  ['Cả xóm cùng nhau dọn dẹp con đường làng. Người quét rác, người nhổ cỏ, các bạn nhỏ nhặt giấy vụn. Chỉ một buổi sáng, con đường đã sạch đẹp. Ai cũng vui vì đã góp sức.','Con đường làng sạch đẹp nhờ đâu?','Cả xóm cùng nhau dọn dẹp',['Một người dọn một mình','Trời mưa rửa sạch','Không ai làm gì']],
  ['Mùa thu, bầu trời trong xanh và cao vời vợi. Những đám mây trắng trôi lững lờ. Gió heo may thổi nhẹ, mang theo hương cốm thơm dịu.','Gió heo may mang theo hương gì?','Hương cốm',['Hương hoa sen','Hương bánh chưng','Hương hoa đào']],
  ['Chú gấu con tham ăn, lén lấy hết mật ong của bạn sóc. Bị đau bụng, gấu con được sóc mang thuốc đến. Gấu con xấu hổ, xin lỗi sóc và hứa không bao giờ như thế nữa.','Câu chuyện khuyên em điều gì?','Biết nhận lỗi và không lấy đồ của người khác',['Nên ăn thật nhiều mật ong','Không nên chơi với bạn','Nên giấu đồ của bạn']],
  ['Hồ Gươm nằm giữa lòng thủ đô Hà Nội. Giữa hồ có Tháp Rùa cổ kính. Cầu Thê Húc màu son đỏ dẫn vào đền Ngọc Sơn. Đây là niềm tự hào của người dân Thủ đô.','Cầu Thê Húc có màu gì?','Màu son đỏ',['Màu xanh lá','Màu trắng','Màu vàng']],
  ['Trái Đất là ngôi nhà chung của muôn loài. Để bảo vệ Trái Đất, em tắt điện khi ra khỏi phòng, không vứt rác bừa bãi và trồng thêm nhiều cây xanh.','Bạn nhỏ làm gì để bảo vệ Trái Đất?','Tắt điện, không xả rác, trồng cây',['Bật điện cả ngày','Vứt rác xuống sông','Chặt cây làm đồ chơi']],
  ['Mẹ ốm phải nằm nghỉ. Hương tự nấu cháo, rót nước mời mẹ uống thuốc. Tối đến, em ngồi bên giường quạt cho mẹ ngủ. Mẹ cảm động ôm em vào lòng.','Khi mẹ ốm, Hương đã làm gì?','Nấu cháo, mời mẹ uống thuốc, quạt cho mẹ',['Đi chơi với bạn','Xem ti vi suốt buổi','Không làm gì cả']],
  ['Đêm ấy, trời mưa to. Bác bảo vệ trường vẫn đi kiểm tra từng lớp học, đóng cửa sổ để sách vở của học sinh không bị ướt. Sáng hôm sau, cả lớp đến cảm ơn bác.','Vì sao cả lớp đến cảm ơn bác bảo vệ?','Bác đóng cửa sổ giữ cho sách vở không bị ướt',['Bác cho cả lớp kẹo','Bác dạy cả lớp hát','Bác sửa bàn ghế mới']],
  ['Cây hoa phượng đứng ở góc sân trường. Mùa hè, hoa phượng nở đỏ rực như những đốm lửa. Tiếng ve kêu râm ran báo hiệu mùa thi đã đến.','Hoa phượng nở đỏ rực được so sánh với gì?','Những đốm lửa',['Những ngôi sao','Những đám mây','Những chiếc lá']],
  ['Trong giờ kiểm tra, Nam quên mang bút. Minh liền đưa cho Nam chiếc bút dự phòng của mình. Nam cảm ơn bạn và nghĩ: "Có bạn tốt thật là vui!"','Minh đã giúp Nam điều gì?','Cho Nam mượn bút',['Làm bài hộ Nam','Nhắc bài cho Nam','Đưa Nam về nhà']],
  ['Ruộng bậc thang ở vùng núi phía Bắc đẹp như những nấc thang lên trời. Mùa lúa chín, cả sườn núi vàng óng. Người dân nơi đây rất chăm chỉ và hiếu khách.','Mùa lúa chín, sườn núi có màu gì?','Vàng óng',['Xanh mướt','Trắng xoá','Đỏ rực']]];
const doc3 = () => { const [t,q,a,w]=pick(DOC3);
  return {topic:'Đọc hiểu', q:`<span style="font-size:.85em;font-weight:600">${t}</span><br><b>${q}</b>`, a, opts:[a,...w]}; };
const SENT3 = ['Em chăm chỉ học bài.','Cả lớp đi tham quan.','Bà kể chuyện cổ tích.','Hoa phượng nở đỏ rực.','Bố em trồng cây.','Chú mèo ngủ say.','Em giúp mẹ nấu cơm.'];

/* TIẾNG VIỆT LỚP 4 bổ sung (CT 2018): đọc hiểu, danh từ chung – riêng, vị ngữ, đã – đang – sẽ, dấu gạch ngang – ngoặc kép – ngoặc đơn,
   viết tên cơ quan tổ chức, mở rộng vốn từ theo chủ điểm, câu chủ đề và cấu tạo bài văn, tra từ điển. */
const DOC4 = [
  ['Tre giữ làng, giữ nước, giữ mái nhà tranh, giữ đồng lúa chín. Tre hi sinh để bảo vệ con người. Tre, anh hùng lao động! Tre, anh hùng chiến đấu!','Đoạn văn ca ngợi điều gì ở cây tre?','Tre gắn bó và bảo vệ con người, quê hương',['Tre mọc rất nhanh','Tre có nhiều lá','Tre dùng để làm đồ chơi']],
  ['Thuở nhỏ, Nguyễn Hiền nhà nghèo, phải đi chăn trâu. Cậu đứng ngoài lớp nghe giảng nhờ, tối mượn vở của bạn về học. Sách là lưng trâu, bút là ngón tay, đèn là vỏ trứng thả đom đóm. Năm mười ba tuổi, cậu đỗ Trạng nguyên.','Vì sao Nguyễn Hiền đỗ Trạng nguyên khi còn rất nhỏ?','Vì cậu ham học và vượt khó',['Vì nhà cậu giàu có','Vì cậu được thầy dạy riêng','Vì cậu gặp may']],
  ['Sau trận mưa rào, mọi vật đều sáng và tươi. Những đoá râm bụt thêm màu đỏ chói. Bầu trời xanh bóng như vừa được gội rửa. Mấy đám mây bông trôi nhởn nhơ, sáng rực lên trong ánh mặt trời.','Sau trận mưa rào, bầu trời được tả thế nào?','Xanh bóng như vừa được gội rửa',['Xám xịt, nặng nề','Đỏ rực như lửa','Tối đen như mực']],
  ['Bạch Thái Bưởi mở công ty vận tải đường thuỷ vào lúc những con tàu của người Hoa đã độc chiếm các đường sông miền Bắc. Ông cho người đến các bến tàu diễn thuyết, trên mỗi chiếc tàu dán dòng chữ "Người ta thì đi tàu ta". Khách đi tàu của ông ngày một đông.','Bạch Thái Bưởi đã làm gì để khách chọn đi tàu của ông?','Khơi dậy lòng tự hào dân tộc của người Việt',['Hạ giá vé thật thấp','Tặng quà cho khách','Đóng tàu thật to']],
  ['Cánh diều mềm mại như cánh bướm. Chúng tôi vui sướng đến phát dại nhìn lên trời. Tiếng sáo diều vi vu trầm bổng. Ban đêm, trên bãi thả diều thật không còn gì huyền ảo hơn.','Cánh diều được so sánh với gì?','Cánh bướm',['Cánh chim','Đám mây','Chiếc lá']],
  ['Ga-vrốt nghe tin nghĩa quân sắp hết đạn. Cậu bé liền ra ngoài chiến luỹ, nhặt đạn của lính chết gần đó. Đạn bắn theo cậu, nhưng cậu vẫn thoắt ẩn, thoắt hiện, vừa nhặt đạn vừa hát.','Hành động của Ga-vrốt cho thấy cậu là người thế nào?','Dũng cảm',['Nhút nhát','Lười biếng','Ích kỉ']],
  ['Vào đời vua Trần Thái Tông, có một gia đình nghèo sinh được cậu con trai đặt tên là Nguyễn Hiền. Chú bé rất ham thả diều. Lúc còn bé, chú đã biết làm lấy diều để chơi.','Câu chuyện xảy ra vào đời vua nào?','Vua Trần Thái Tông',['Vua Lý Thái Tổ','Vua Quang Trung','Vua Lê Thánh Tông']],
  ['Hoa phượng là hoa học trò. Mùa xuân, phượng ra lá. Lá xanh um, mát rượi, ngon lành như lá me non. Rồi hè đến, phượng nở đỏ rực cả một góc trời, báo hiệu mùa thi và những ngày chia tay.','Vì sao hoa phượng được gọi là hoa học trò?','Vì phượng gắn với mùa thi, mùa hè của học sinh',['Vì phượng chỉ trồng trong lớp','Vì học trò trồng phượng','Vì phượng nở vào mùa đông']],
  ['Ma-gien-lăng cùng đoàn thám hiểm ra khơi với năm chiếc thuyền lớn. Họ vượt qua Đại Tây Dương, Thái Bình Dương, chịu đói khát và bão tố. Chuyến đi đã khẳng định Trái Đất hình cầu và phát hiện nhiều vùng đất mới.','Chuyến thám hiểm đã khẳng định điều gì?','Trái Đất hình cầu',['Trái Đất phẳng','Biển không có sóng','Không có vùng đất mới']],
  ['Con chuồn chuồn nước mới đẹp làm sao! Màu vàng trên lưng chú lấp lánh. Bốn cái cánh mỏng như giấy bóng. Cái đầu tròn và hai con mắt long lanh như thuỷ tinh.','Bốn cái cánh của chú chuồn chuồn được so sánh với gì?','Giấy bóng',['Thuỷ tinh','Lá cây','Tờ lịch']],
  ['Một nhà văn đã từng nói: "Sách là ngọn đèn sáng bất diệt của trí tuệ con người." Mỗi cuốn sách mở ra cho ta một chân trời mới. Đọc sách, ta hiểu biết hơn và biết yêu thương hơn.','Theo đoạn văn, đọc sách giúp ta điều gì?','Hiểu biết hơn và biết yêu thương hơn',['Ngủ ngon hơn','Chạy nhanh hơn','Ăn khoẻ hơn']],
  ['Buổi sáng trên cao nguyên, sương còn giăng trên những đồi chè. Các cô gái đeo gùi đi hái chè, tiếng cười nói rộn ràng. Mặt trời lên, những búp chè non lấp lánh như ngọc.','Cảnh trong đoạn văn diễn ra vào lúc nào?','Buổi sáng',['Buổi trưa','Buổi chiều tối','Nửa đêm']]];
const doc4 = () => { const [t,q,a,w]=pick(DOC4);
  return {topic:'Đọc hiểu', q:`<span style="font-size:.85em;font-weight:600">${t}</span><br><b>${q}</b>`, a, opts:[a,...w]}; };
const noun4 = classify('Danh từ chung, danh từ riêng', w=>`<b>"${w}"</b> là danh từ chung hay danh từ riêng?`, [
  ['danh từ chung',['sông','núi','thành phố','học sinh','cô giáo','quyển sách','dòng suối','làng','bác sĩ','cây bàng','ngôi trường','con đường','đất nước','vị vua']],
  ['danh từ riêng',['Hà Nội','Việt Nam','sông Hồng','Trần Hưng Đạo','Kim Đồng','Huế','Cửu Long','Trường Sơn','Võ Thị Sáu','Đà Lạt','Ba Vì','Lý Thái Tổ','Hồ Gươm','Tây Nguyên']]]);
const PRED4 = [['Chú mèo','đang nằm sưởi nắng bên thềm'],['Những bông hoa cúc','vàng rực trong nắng'],['Bà em','là người kể chuyện rất hay'],['Dòng sông quê em','uốn lượn quanh làng'],['Các bạn học sinh','đang tập thể dục giữa giờ'],
  ['Bố em','là kĩ sư xây dựng'],['Đàn chim én','bay về phương Nam'],['Mặt trời','nhô lên từ phía biển'],['Chị gió','khe khẽ hát ru'],['Cây bàng trước sân','đã thay lá mới'],['Em bé','cười rất tươi'],['Hồ Gươm','là cảnh đẹp của Thủ đô']];
const pred4 = () => { const [S,P]=pick(PRED4), k=rnd(2), sen=`${S} ${P}.`;
  if(k===0){ const w=P.split(' '); return {topic:'Chủ ngữ, vị ngữ', q:`Vị ngữ của câu <b>"${sen}"</b> là:`, a:P, opts:[...new Set([P, S, w.slice(1).join(' '), `${S.split(' ').slice(-1)[0]} ${w[0]}`])]}; }
  const kind=/^là /.test(P)?'Giới thiệu, nhận xét (Ai là gì?)':/^(đang|bay|uốn|nhô|khe|đã|nằm|cười)/.test(P)?'Nêu hoạt động, trạng thái (Ai làm gì?)':'Nêu đặc điểm (Ai thế nào?)';
  return {topic:'Chủ ngữ, vị ngữ', q:`Vị ngữ trong câu <b>"${sen}"</b> dùng để làm gì?`, a:kind, opts:['Giới thiệu, nhận xét (Ai là gì?)','Nêu hoạt động, trạng thái (Ai làm gì?)','Nêu đặc điểm (Ai thế nào?)']}; };
const tense4 = classify('Từ chỉ thời gian: đã, đang, sẽ', s=>`${s}<br><small>Từ in đậm cho biết việc xảy ra khi nào?</small>`, [
  ['Đã xảy ra rồi',['Em <b>đã</b> làm xong bài tập.','Mẹ <b>vừa</b> đi chợ về.','Trời <b>đã</b> tạnh mưa.','Bố <b>mới</b> mua cho em quyển sách.','Hoa mai <b>đã</b> nở.']],
  ['Đang xảy ra',['Em <b>đang</b> tưới cây.','Cả lớp <b>đang</b> nghe cô giảng bài.','Bà <b>đang</b> kể chuyện.','Mưa <b>đang</b> rơi ngoài hiên.','Chim <b>đang</b> hót trên cành.']],
  ['Sẽ xảy ra',['Ngày mai, lớp em <b>sẽ</b> đi tham quan.','Hè này, em <b>sắp</b> được về quê.','Lớn lên, em <b>sẽ</b> làm bác sĩ.','Trời <b>sắp</b> mưa rồi.','Tuần sau, trường em <b>sẽ</b> tổ chức hội khoẻ.']]]);
const punct4 = bank('Dấu gạch ngang, dấu ngoặc kép, dấu ngoặc đơn', [
  ['Dấu gạch ngang trong câu sau dùng để làm gì?<br><b>– Cháu chào bà ạ!</b>','Đánh dấu lời nói trực tiếp của nhân vật',['Đánh dấu phần chú thích','Nối các tiếng trong một từ','Kết thúc câu']],
  ['Dấu gạch ngang trong câu sau dùng để làm gì?<br><b>Chuyến tàu Hà Nội – Huế khởi hành lúc 7 giờ.</b>','Nối các từ ngữ trong một liên danh',['Đánh dấu lời nói nhân vật','Kết thúc câu kể','Đánh dấu tên tác phẩm']],
  ['Dấu gạch ngang ở đầu mỗi dòng sau dùng để làm gì?<br><b>Em cần chuẩn bị:<br>– Bút chì<br>– Thước kẻ</b>','Đánh dấu các ý trong một đoạn liệt kê',['Đánh dấu lời nhân vật','Nối hai địa danh','Đánh dấu tên sách']],
  ['Dấu ngoặc kép trong câu sau dùng để làm gì?<br><b>Bác Hồ nói: "Học tập tốt, lao động tốt".</b>','Đánh dấu lời nói được dẫn trực tiếp',['Đánh dấu ý liệt kê','Giải thích nghĩa của từ','Nối các từ trong liên danh']],
  ['Dấu ngoặc kép trong câu sau dùng để làm gì?<br><b>Em rất thích bài thơ "Mẹ ốm".</b>','Đánh dấu tên tác phẩm',['Đánh dấu lời nhân vật','Kết thúc câu','Đánh dấu ý liệt kê']],
  ['Dấu ngoặc đơn trong câu sau dùng để làm gì?<br><b>Vịnh Hạ Long (Quảng Ninh) là di sản thiên nhiên thế giới.</b>','Đánh dấu phần chú thích, giải thích thêm',['Đánh dấu lời nhân vật','Đánh dấu tên tác phẩm','Kết thúc câu hỏi']],
  ['Chọn dấu câu thích hợp: <b>Tên bài hát ☐Em yêu trường em☐ rất quen thuộc.</b>','Dấu ngoặc kép',['Dấu gạch ngang','Dấu chấm hỏi','Dấu chấm than']],
  ['Khi viết lời đối thoại của nhân vật xuống dòng, đầu dòng em dùng dấu gì?','Dấu gạch ngang',['Dấu ngoặc đơn','Dấu chấm','Dấu phẩy']]]);
const ORG4 = [['Trường Tiểu học Kim Đồng',['Trường tiểu học Kim Đồng','trường Tiểu học Kim Đồng','Trường Tiểu Học Kim Đồng']],['Bộ Giáo dục và Đào tạo',['Bộ giáo dục và đào tạo','Bộ Giáo Dục Và Đào Tạo','bộ Giáo dục và Đào tạo']],
  ['Đội Thiếu niên Tiền phong Hồ Chí Minh',['Đội thiếu niên tiền phong Hồ Chí Minh','đội Thiếu niên Tiền phong Hồ Chí Minh','Đội Thiếu Niên Tiền Phong Hồ Chí Minh']],['Nhà xuất bản Giáo dục',['Nhà Xuất Bản Giáo Dục','nhà xuất bản Giáo dục','Nhà xuất bản giáo dục']],
  ['Bệnh viện Nhi Trung ương',['Bệnh viện nhi trung ương','bệnh viện Nhi Trung ương','Bệnh Viện Nhi Trung Ương']],['Uỷ ban nhân dân xã Hoà Bình',['Uỷ Ban Nhân Dân xã Hoà Bình','uỷ ban nhân dân xã Hoà Bình','Uỷ ban nhân dân xã hoà bình']],
  ['Hội Chữ thập đỏ Việt Nam',['Hội chữ thập đỏ Việt Nam','hội Chữ thập đỏ Việt Nam','Hội Chữ Thập Đỏ việt nam']],['Đài Truyền hình Việt Nam',['Đài truyền hình Việt Nam','đài Truyền hình Việt Nam','Đài Truyền Hình việt nam']]];
const org4 = () => { const [a,w]=pick(ORG4); return {topic:'Viết tên cơ quan, tổ chức', q:`Tên cơ quan, tổ chức <b>"${a.toLowerCase()}"</b> viết hoa thế nào cho đúng?`, a, opts:[a,...w], ex:'Viết hoa chữ cái đầu của từ ngữ chỉ loại hình, chức năng, lĩnh vực hoạt động.'}; };
const theme4 = classify('Mở rộng vốn từ theo chủ điểm', w=>`Từ <b>"${w}"</b> thuộc chủ điểm nào?`, [
  ['Nhân hậu – Đoàn kết',['nhân ái','yêu thương','đùm bọc','cưu mang','che chở','đoàn kết','giúp đỡ','hiền hậu','bao dung','sẻ chia']],
  ['Trung thực – Tự trọng',['thật thà','ngay thẳng','chính trực','thẳng thắn','tự trọng','bộc trực','thật lòng','thành thật']],
  ['Ý chí – Nghị lực',['kiên trì','bền bỉ','quyết tâm','vượt khó','nghị lực','kiên nhẫn','bền chí','quyết chí']],
  ['Ước mơ',['mơ ước','ước muốn','mong ước','khát vọng','ước ao','hoài bão']],
  ['Dũng cảm',['gan dạ','can đảm','anh dũng','quả cảm','gan góc','bạo gan']]]);
const write4 = bank('Câu chủ đề, cấu tạo bài văn, tra từ điển', [
  ['Câu chủ đề của đoạn văn là câu thế nào?','Nêu ý chính của cả đoạn',['Câu dài nhất trong đoạn','Câu có nhiều dấu phẩy nhất','Câu hỏi ở cuối đoạn']],
  ['Câu chủ đề thường đứng ở đâu trong đoạn văn?','Đầu đoạn hoặc cuối đoạn',['Luôn ở giữa đoạn','Ở ngoài đoạn văn','Không có vị trí nào']],
  ['Bài văn thường có mấy phần?','Ba phần: mở bài, thân bài, kết bài',['Một phần','Hai phần: mở bài, kết bài','Năm phần']],
  ['Phần mở bài của bài văn kể chuyện làm gì?','Giới thiệu câu chuyện sẽ kể',['Kể hết diễn biến','Nêu suy nghĩ khi chuyện kết thúc','Tả ngoại hình nhân vật thật kĩ']],
  ['Mở bài gián tiếp là mở bài thế nào?','Nói chuyện khác để dẫn vào câu chuyện định kể',['Kể ngay vào sự việc đầu tiên','Không viết mở bài','Chép lại đề bài']],
  ['Kết bài mở rộng là kết bài thế nào?','Nêu kết thúc và thêm lời bình, suy nghĩ về câu chuyện',['Chỉ nêu kết thúc câu chuyện','Kể lại từ đầu','Không có kết thúc']],
  ['Khi tả cây cối, em nên tả theo trình tự nào?','Tả bao quát rồi tả từng bộ phận, hoặc tả theo từng thời kì phát triển',['Tả lộn xộn tuỳ thích','Chỉ tả cái lá','Chỉ nêu tên cây']],
  ['Trong bài văn tả con vật, phần thân bài tả gì?','Hình dáng và hoạt động, thói quen của con vật',['Chỉ giới thiệu con vật','Chỉ nêu tình cảm của em','Tả ngôi nhà của em']],
  ['Muốn biết nghĩa của một từ, em tra ở đâu?','Từ điển',['Thời khoá biểu','Bản đồ','Tờ lịch']],
  ['Trong từ điển tiếng Việt, các từ được sắp xếp theo thứ tự nào?','Thứ tự bảng chữ cái',['Từ ngắn đến dài','Từ dễ đến khó','Ngẫu nhiên']],
  ['Từ nào đứng trước trong từ điển?','bàn',['cây','mèo','sách']],
  ['Viết thư thăm hỏi, phần đầu thư cần có gì?','Địa điểm, thời gian viết thư và lời chào người nhận',['Chữ kí của người nhận','Lời chúc cuối thư','Tên trường của người nhận']],
  ['Khi viết đơn, em cần chú ý điều gì?','Trình bày đúng mẫu, nêu rõ lí do và nguyện vọng',['Viết càng dài càng tốt','Không cần ghi tên mình','Dùng nhiều hình vẽ']]]);
const VIET4_X = [doc4, doc4, doc4, noun4, noun4, pred4, pred4, tense4, punct4, punct4, org4, theme4, theme4, write4, write4];

/* TIẾNG VIỆT LỚP 5 bổ sung (CT 2018): đọc hiểu, nghĩa gốc – nghĩa chuyển, cặp kết từ nối vế câu ghép, điệp từ – điệp ngữ,
   viết hoa thể hiện sự tôn trọng, mở rộng vốn từ theo chủ điểm, viết bài văn tả cảnh – tả người – nêu ý kiến – chương trình hoạt động – báo cáo. */
const DOC5 = [
  ['Mùa thu, làng quê toàn màu vàng. Lúa chín vàng xuộm, nắng nhạt ngả màu vàng hoe. Từng chiếc lá mít vàng ối. Dưới sân, rơm và thóc vàng giòn. Tất cả đượm một màu vàng trù phú, đầm ấm lạ lùng.','Đoạn văn tả cảnh làng quê vào lúc nào?','Ngày mùa, khi lúa chín',['Mùa đông giá rét','Ngày Tết','Mùa mưa lũ']],
  ['Rừng ngập mặn ven biển như một bức tường xanh. Rễ cây đước cắm sâu xuống bùn, giữ đất, chắn sóng. Nhờ có rừng, đê biển không bị xói lở, tôm cá kéo về sinh sôi, người dân có thêm thu nhập.','Rừng ngập mặn đem lại ích lợi gì?','Bảo vệ đê biển, tăng nguồn tôm cá cho người dân',['Làm đê biển xói lở','Làm nước biển mặn hơn','Che hết ánh nắng']],
  ['Bé Thu rất khoái ra ban công ngồi với ông nội, nghe ông giảng về từng loài cây. Thu mong có chú chim về đậu để ban công nhà mình cũng là vườn. Rồi một sớm, có chú chim lông xanh biếc sà xuống cành lựu.','Bé Thu mong điều gì?','Có chim về đậu ở ban công nhà mình',['Được chuyển sang nhà mới','Có nhiều đồ chơi','Trồng thêm một cây lựu']],
  ['Thầy thuốc Lãn Ông nghe tin con người thuyền chài bị bệnh đậu nặng mà nhà nghèo, không có tiền chữa. Ông tự tìm đến thăm, tận tuỵ chăm sóc cháu bé suốt một tháng trời. Khỏi bệnh, ông không lấy tiền mà còn cho thêm gạo, củi.','Chi tiết nào cho thấy lòng nhân ái của Lãn Ông?','Chữa bệnh không lấy tiền, còn cho thêm gạo củi',['Ông đòi nhiều tiền công','Ông chỉ chữa cho nhà giàu','Ông từ chối đến thăm']],
  ['Biển luôn thay đổi màu tuỳ theo sắc mây trời. Trời xanh thẳm, biển cũng thẳm xanh. Trời rải mây trắng nhạt, biển mơ màng dịu hơi sương. Trời âm u mây mưa, biển xám xịt nặng nề.','Vì sao biển luôn thay đổi màu?','Vì màu biển tuỳ theo sắc mây trời',['Vì nước biển bị nhuộm','Vì có nhiều tàu thuyền','Vì cá bơi dưới biển']],
  ['Một buổi sáng, cậu bé A-lếch-xây làm quen với một người thợ. Cậu ngạc nhiên khi thấy chú có mái tóc vàng óng. Chú kể về máy móc, về công việc. Hai người trở thành bạn. Tình bạn của họ vượt qua khác biệt về đất nước và tuổi tác.','Câu chuyện ca ngợi điều gì?','Tình bạn giữa những con người thuộc các dân tộc khác nhau',['Sự giàu có','Máy móc hiện đại','Mái tóc đẹp']],
  ['Những người bạn nhỏ gốc Tây Nguyên háo hức đón cô giáo về buôn. Già làng trải những tấm lông thú thẳng tắp từ đầu cầu thang tới cửa bếp giữa sàn. Cả buôn im phăng phắc xem cô viết chữ. Ai cũng mong con em mình được học chữ.','Người dân trong buôn mong muốn điều gì?','Con em được học cái chữ',['Có thêm nhiều lông thú','Được xem múa hát','Chuyển buôn đi nơi khác']],
  ['Ngày xưa, có người nông dân nghèo đi qua cánh rừng, thấy một con hổ sa bẫy. Thương tình, ông mở bẫy. Hổ thoát ra liền đòi ăn thịt ông. Nhờ thỏ bày mưu, hổ lại chui vào bẫy. Kẻ vô ơn đã phải trả giá.','Câu chuyện phê phán điều gì?','Sự vô ơn, bội bạc',['Lòng thương người','Sự thông minh','Tính chăm chỉ']],
  ['Để có bát cơm trắng thơm, người nông dân phải cày bừa, gieo mạ, cấy lúa rồi chăm bón suốt mấy tháng trời. Có năm bão về tháng bảy, có trưa tháng sáu nắng như đổ lửa, bố mẹ em vẫn ra đồng. Vì thế, em luôn ăn hết phần cơm của mình.','Vì sao bạn nhỏ luôn ăn hết phần cơm của mình?','Vì hiểu hạt gạo là công sức vất vả của người nông dân',['Vì cơm rất ít','Vì bị bố mẹ bắt ép','Vì bạn ấy rất đói']],
  ['Trạng Lường Lương Thế Vinh từ nhỏ đã nổi tiếng thông minh. Có lần, ông dùng thuyền, đánh dấu mức nước rồi xếp đá cho thuyền chìm đến đúng dấu ấy để tính ra con voi nặng bao nhiêu. Ai nấy đều thán phục.','Lương Thế Vinh cân voi bằng cách nào?','Cho voi xuống thuyền, đánh dấu mức nước rồi thay bằng đá và cân đá',['Đặt voi lên một chiếc cân rất to','Hỏi người nuôi voi','Đoán bằng mắt']],
  ['Nhìn từ vũ trụ, Trái Đất giống một quả cầu xanh biếc. Màu xanh ấy là của biển cả và rừng cây. Trẻ em ở khắp nơi, dù màu da khác nhau, đều chung một ngôi nhà ấy. Giữ cho Trái Đất hoà bình, xanh sạch là việc của tất cả chúng ta.','Theo đoạn văn, "ngôi nhà chung" của trẻ em khắp nơi là gì?','Trái Đất',['Mặt Trăng','Một ngôi trường lớn','Một thành phố']],
  ['Chiều nào ông cũng dẫn Nam ra đê thả diều. Con diều giấy ông tự tay dán, có gắn chiếc sáo trúc kêu vi vu. Nhìn diều bay cao, Nam ước sau này mình sẽ lái máy bay. Ông cười bảo Nam cứ ước mơ và chăm học, rồi cánh diều sẽ đưa cháu đi xa.','Cánh diều gợi cho Nam ước mơ gì?','Sau này được lái máy bay',['Trở thành thợ làm diều','Có thật nhiều diều','Được nghỉ học đi chơi']]];
const doc5 = () => { const [t,q,a,w]=pick(DOC5);
  return {topic:'Đọc hiểu', q:`<span style="font-size:.85em;font-weight:600">${t}</span><br><b>${q}</b>`, a, opts:[a,...w]}; };
const sense5 = classify('Nghĩa gốc, nghĩa chuyển', s=>`${s}<br><small>Từ in đậm được dùng theo nghĩa nào?</small>`, [
  ['Nghĩa gốc',['Bé đau <b>chân</b> vì chạy nhiều.','Em rửa <b>mặt</b> mỗi sáng.','Bà bị đau <b>răng</b>.','<b>Mũi</b> em bé rất xinh.','Bạn Lan có đôi <b>mắt</b> to tròn.','Em bé <b>ăn</b> cơm rất ngoan.','Bố <b>đi</b> bộ quanh hồ.','Cái <b>lưỡi</b> giúp ta nếm thức ăn.','<b>Tay</b> em cầm bút.','Em <b>chạy</b> thi cùng các bạn.']],
  ['Nghĩa chuyển',['Nhà em ở dưới <b>chân</b> núi.','<b>Mặt</b> bàn rất nhẵn.','Chiếc cào có nhiều <b>răng</b>.','<b>Mũi</b> thuyền rẽ sóng ra khơi.','Quả na đã mở <b>mắt</b>.','Xe này <b>ăn</b> xăng lắm.','Em <b>đi</b> giày mới.','<b>Lưỡi</b> dao rất sắc.','Chiếc <b>tay</b> áo bị ngắn.','Đồng hồ <b>chạy</b> chậm năm phút.']]]);
const pair5 = classify('Cặp kết từ nối các vế câu ghép', s=>`${s}<br><small>Cặp từ in đậm biểu thị quan hệ gì?</small>`, [
  ['Nguyên nhân – kết quả',['<b>Vì</b> trời mưa to <b>nên</b> đường ngập nước.','<b>Nhờ</b> chăm chỉ luyện tập <b>mà</b> bạn Nam bơi rất giỏi.','<b>Do</b> thức khuya <b>nên</b> sáng nay em dậy muộn.','<b>Bởi</b> bão lớn <b>nên</b> tàu thuyền không ra khơi.']],
  ['Điều kiện (giả thiết) – kết quả',['<b>Nếu</b> trời nắng <b>thì</b> lớp em đi cắm trại.','<b>Hễ</b> gió mùa về <b>thì</b> trời trở lạnh.','<b>Giá</b> em chăm hơn <b>thì</b> điểm đã cao hơn.','<b>Nếu</b> ai cũng trồng cây <b>thì</b> phố phường sẽ xanh mát.']],
  ['Tương phản',['<b>Tuy</b> nhà xa <b>nhưng</b> bạn Hà luôn đi học đúng giờ.','<b>Mặc dù</b> trời rét <b>nhưng</b> bà vẫn ra đồng.','<b>Dù</b> bị ốm <b>nhưng</b> Minh vẫn làm đủ bài.','<b>Tuy</b> bài khó <b>nhưng</b> cả lớp đều cố gắng.']],
  ['Tăng tiến',['<b>Không những</b> Lan học giỏi <b>mà</b> bạn ấy <b>còn</b> hát hay.','<b>Chẳng những</b> cây cho bóng mát <b>mà còn</b> cho quả ngọt.','<b>Không chỉ</b> gió to <b>mà</b> mưa <b>còn</b> rất nặng hạt.','Bạn ấy <b>không chỉ</b> chăm học <b>mà còn</b> hay giúp bạn.']]]);
const diep5 = bank('Điệp từ, điệp ngữ', [
  ['Câu nào có sử dụng điệp từ, điệp ngữ?','Tre giữ làng, giữ nước, giữ mái nhà tranh.',['Tre mọc thành luỹ quanh làng.','Bố em trồng một khóm tre.','Cây tre cao vút.']],
  ['Câu nào có sử dụng điệp từ, điệp ngữ?','Học, học nữa, học mãi.',['Em học bài mỗi tối.','Bạn Nam học rất giỏi.','Cô dạy em học chữ.']],
  ['Câu nào có sử dụng điệp từ, điệp ngữ?','Mùa xuân của hoa, mùa xuân của lá, mùa xuân của em.',['Mùa xuân hoa nở khắp vườn.','Em thích mùa xuân.','Lá non xanh mướt.']],
  ['Câu nào có sử dụng điệp từ, điệp ngữ?','Cùng trông lại mà cùng chẳng thấy, thấy xanh xanh những mấy ngàn dâu.',['Ngàn dâu xanh mướt trải dài.','Em ra bãi hái dâu.','Trời hôm nay rất xanh.']],
  ['Điệp từ, điệp ngữ là gì?','Lặp lại từ ngữ nhiều lần để nhấn mạnh',['Dùng từ trái nghĩa','Gọi vật như gọi người','So sánh vật này với vật khác']],
  ['Trong câu <b>"Ở đâu tre cũng xanh tươi, ở đâu tre cũng làm bạn với người."</b>, từ ngữ nào được lặp lại?','ở đâu tre cũng',['xanh tươi','làm bạn','với người']],
  ['Dùng điệp từ, điệp ngữ có tác dụng gì?','Nhấn mạnh ý, làm câu văn giàu nhịp điệu và cảm xúc',['Làm câu ngắn hơn','Làm câu sai ngữ pháp','Để khỏi phải dùng dấu câu']],
  ['Trong câu <b>"Em yêu màu xanh của đồng lúa, màu xanh của núi rừng, màu xanh của biển cả."</b>, điệp ngữ nhấn mạnh điều gì?','Tình yêu với màu xanh của quê hương',['Nỗi buồn của em','Sự giận dữ','Thời tiết xấu']]]);
const RESPECT5 = [['Em kính yêu Bác Hồ.',['Em kính yêu bác Hồ.','Em kính yêu Bác hồ.','em kính yêu bác hồ.']],['Chúng em biết ơn các Mẹ Việt Nam anh hùng.',['Chúng em biết ơn các mẹ việt nam anh hùng.','Chúng em biết ơn các mẹ Việt nam anh hùng.','chúng em biết ơn các Mẹ việt nam Anh hùng.']],
  ['Cả nước hướng về Đất Tổ nhân ngày Giỗ Tổ Hùng Vương.',['Cả nước hướng về đất tổ nhân ngày giỗ tổ hùng vương.','Cả nước hướng về Đất tổ nhân ngày giỗ Tổ hùng Vương.','cả nước hướng về đất Tổ nhân ngày Giỗ tổ Hùng vương.']],
  ['Thiếu nhi cả nước thi đua làm theo năm điều Bác Hồ dạy.',['Thiếu nhi cả nước thi đua làm theo năm điều bác hồ dạy.','Thiếu nhi cả nước thi đua làm theo năm điều bác Hồ dạy.','Thiếu nhi cả nước thi đua làm theo năm điều Bác hồ dạy.']],
  ['Người đã đọc bản Tuyên ngôn Độc lập tại Quảng trường Ba Đình.',['người đã đọc bản tuyên ngôn độc lập tại quảng trường ba đình.','Người đã đọc bản Tuyên Ngôn độc lập tại Quảng Trường ba Đình.','Người đã đọc bản tuyên ngôn Độc lập tại quảng trường Ba đình.']],
  ['Đây là món quà em dâng lên Mẹ Tổ quốc.',['Đây là món quà em dâng lên mẹ tổ quốc.','Đây là món quà em dâng lên Mẹ tổ Quốc.','đây là món quà em dâng lên mẹ Tổ quốc.']],
  ['Chúng em viếng Lăng Bác vào dịp Quốc khánh.',['Chúng em viếng lăng bác vào dịp quốc khánh.','Chúng em viếng Lăng bác vào dịp Quốc Khánh.','chúng em viếng lăng Bác vào dịp quốc Khánh.']],
  ['Cô kể cho chúng em nghe về Đại tướng Võ Nguyên Giáp.',['Cô kể cho chúng em nghe về đại tướng võ nguyên giáp.','Cô kể cho chúng em nghe về Đại Tướng Võ nguyên Giáp.','cô kể cho chúng em nghe về đại tướng Võ Nguyên giáp.']]];
const respect5 = () => { const [a,w]=pick(RESPECT5); return {topic:'Viết hoa thể hiện sự tôn trọng đặc biệt', q:`Câu nào viết hoa <b>đúng</b>?<br><small>${a.toLowerCase()}</small>`, a, opts:[a,...w], ex:'Danh từ chung được viết hoa khi dùng để thể hiện sự tôn trọng đặc biệt.'}; };
const theme5 = classify('Mở rộng vốn từ theo chủ điểm', w=>`Từ <b>"${w}"</b> thuộc chủ điểm nào?`, [
  ['Tổ quốc',['đất nước','non sông','giang sơn','quê hương','quốc gia','quốc kì','quốc ca','nước nhà']],
  ['Thiên nhiên',['núi rừng','sông ngòi','biển cả','thác ghềnh','mưa nắng','gió bão','đồi núi','cỏ cây']],
  ['Hoà bình – Hữu nghị',['hoà bình','thanh bình','thái bình','hữu nghị','hợp tác','bạn hữu','thân thiện','yên bình']],
  ['Bảo vệ môi trường',['trồng rừng','tái chế','phủ xanh đồi trọc','tiết kiệm nước','khu bảo tồn','phân loại rác','chống ô nhiễm','giữ sạch nguồn nước']],
  ['Công dân',['công dân','nghĩa vụ','quyền lợi','trách nhiệm','công bằng','pháp luật','bổn phận','công ích']],
  ['Hạnh phúc',['sung sướng','vui sướng','may mắn','toại nguyện','mãn nguyện','đầm ấm','hoà thuận','hạnh phúc']]]);
const write5 = bank('Viết: tả cảnh, tả người, nêu ý kiến, chương trình hoạt động', [
  ['Bài văn tả cảnh thường tả theo trình tự nào?','Theo không gian (xa đến gần, cao xuống thấp) hoặc theo thời gian',['Tả lộn xộn tuỳ thích','Chỉ tả một chi tiết','Chỉ kể tên cảnh vật']],
  ['Khi tả cảnh, em nên dùng những giác quan nào để quan sát?','Mắt nhìn, tai nghe, mũi ngửi, tay chạm',['Chỉ dùng mắt','Chỉ dùng tai','Không cần quan sát']],
  ['Thân bài của bài văn tả người gồm những gì?','Tả ngoại hình, tính tình và hoạt động của người đó',['Chỉ giới thiệu người được tả','Chỉ nêu cảm nghĩ','Tả ngôi nhà của người đó']],
  ['Khi tả ngoại hình một người, em nên làm thế nào?','Chọn những nét nổi bật, riêng biệt của người đó',['Tả tất cả mọi chi tiết như nhau','Chép lại bài văn mẫu','Chỉ nói người đó cao hay thấp']],
  ['Đoạn văn nêu ý kiến tán thành một việc cần có gì?','Nêu rõ ý kiến và đưa lí do, dẫn chứng thuyết phục',['Chỉ viết "em đồng ý"','Chỉ kể một câu chuyện','Chê bai người không đồng ý']],
  ['Khi không đồng tình với ý kiến của bạn, em nên viết thế nào?','Nêu ý kiến của mình kèm lí do, với thái độ tôn trọng',['Chê bạn nói sai','Không cần nêu lí do','Viết thật gay gắt']],
  ['Chương trình hoạt động thường gồm những mục nào?','Mục đích, phân công chuẩn bị, chương trình cụ thể',['Chỉ có tên hoạt động','Chỉ có danh sách lớp','Chỉ có lời cảm ơn']],
  ['Báo cáo công việc cần viết thế nào?','Ngắn gọn, đúng sự thật, có số liệu cụ thể',['Thật dài và nhiều cảm xúc','Thêm bớt cho hay','Không cần ghi người viết']],
  ['Đoạn văn giới thiệu nhân vật trong một cuốn sách cần nêu gì?','Tên nhân vật, đặc điểm nổi bật và cảm nghĩ của em',['Chỉ nêu giá cuốn sách','Chép lại cả cuốn sách','Chỉ nêu số trang']],
  ['Mở bài gián tiếp trong bài văn tả cảnh là gì?','Nói về điều khác có liên quan rồi dẫn vào cảnh định tả',['Giới thiệu ngay cảnh định tả','Không viết mở bài','Tả luôn chi tiết đầu tiên']],
  ['Viết xong bài văn, em nên làm gì?','Đọc lại, sửa lỗi chính tả, dùng từ, đặt câu',['Nộp ngay không cần đọc lại','Xé đi viết bài khác','Nhờ bạn viết hộ']],
  ['Câu văn nào giàu hình ảnh hơn?','Mặt trời đỏ rực như quả cầu lửa từ từ nhô lên khỏi mặt biển.',['Mặt trời mọc.','Buổi sáng có mặt trời.','Mặt trời ở trên biển.']]]);
const VIET5_X = [doc5, doc5, doc5, sense5, sense5, pair5, pair5, diep5, diep5, respect5, theme5, theme5, write5, write5];

/* NGỮ VĂN LỚP 6 bổ sung (CT 2018): đọc hiểu, đặc điểm thể loại (truyền thuyết, cổ tích, đồng thoại, thơ lục bát, kí, nghị luận, văn bản thông tin),
   từ đơn – từ phức, cụm danh từ – cụm động từ – cụm tính từ, ẩn dụ – hoán dụ, từ mượn và nghĩa của từ, trạng ngữ, dấu câu, viết. */
const DOC6 = [
  ['Sáng nào bà cũng dậy từ lúc gà gáy để nhóm bếp. Khói bếp quyện mùi rơm khô bay khắp gian nhà nhỏ. Tôi nằm trong chăn, nghe tiếng củi nổ lách tách mà thấy lòng ấm lạ. Sau này đi xa, mỗi lần ngửi mùi khói, tôi lại nhớ bà đến nao lòng.','Điều gì khiến nhân vật "tôi" nhớ bà khi đi xa?','Mùi khói bếp',['Tiếng gà gáy','Chiếc chăn ấm','Gian nhà nhỏ']],
  ['Chú dế con lần đầu rời hang. Chú tưởng mình khoẻ nhất bãi cỏ nên chê bác xén tóc chậm chạp, cười chị cào cào gầy gò. Đến khi trời đổ mưa, chính bác xén tóc đã nhường cho chú chỗ trú dưới chiếc lá khô. Dế con cúi đầu, không dám nhìn bác.','Vì sao dế con cúi đầu, không dám nhìn bác xén tóc?','Vì xấu hổ, hối hận do đã chê bai bác',['Vì sợ trời mưa','Vì bị bác mắng','Vì buồn ngủ']],
  ['Chợ nổi họp từ lúc trời còn mờ sương. Ghe xuồng chen nhau, mỗi chiếc treo một cây sào cao, trên đó buộc thứ hàng mình bán. Muốn mua khóm thì tìm ghe treo khóm, muốn mua bí thì tìm ghe treo bí. Người mua không cần hỏi, cứ nhìn cây sào là biết.','Cây sào treo trên ghe dùng để làm gì?','Cho người mua biết ghe bán thứ gì',['Để chống ghe đi nhanh','Để phơi quần áo','Để buộc ghe vào bờ']],
  ['Có người cho rằng đọc sách bây giờ không cần nữa vì đã có mạng Internet. Tôi không nghĩ vậy. Đọc lướt trên mạng cho ta tin tức nhanh, nhưng một cuốn sách hay buộc ta dừng lại, suy nghĩ và tưởng tượng. Sự chậm rãi ấy làm tâm hồn ta sâu hơn.','Ý kiến của người viết là gì?','Vẫn cần đọc sách dù đã có Internet',['Không cần đọc sách nữa','Không nên dùng Internet','Chỉ nên đọc tin tức']],
  ['Ngày xưa có hai anh em nhà nọ. Cha mẹ mất, người anh lấy hết ruộng vườn, chỉ để cho em một túp lều và cây khế. Người em chăm cây, khế ra quả ngọt. Một hôm có con chim lạ đến ăn khế và hứa trả ơn bằng vàng.','Chi tiết nào cho thấy người anh tham lam?','Lấy hết ruộng vườn, chỉ để lại túp lều và cây khế',['Chăm sóc cây khế','Cho chim ăn khế','Nhường em phần hơn']],
  ['Nước ngọt chỉ chiếm một phần rất nhỏ lượng nước trên Trái Đất, mà phần lớn lại nằm trong băng ở hai cực. Lượng nước con người dùng được vì thế rất ít. Trong khi đó, dân số tăng, nhà máy nhiều thêm, nước sạch ngày càng thiếu.','Văn bản muốn cảnh báo điều gì?','Nước sạch đang ngày càng thiếu',['Băng ở hai cực quá nhiều','Dân số đang giảm','Nước biển sắp cạn']],
  ['Con đường về quê ngoại\nUốn quanh mấy rặng tre\nMùa hè hoa gạo đỏ\nRơi đầy lối em về.','Hình ảnh nào gợi mùa hè trong đoạn thơ?','Hoa gạo đỏ rơi đầy lối',['Rặng tre uốn quanh','Con đường về quê','Nhà của ngoại']],
  ['Lần đầu tự đi xe buýt đến trường, tôi run lắm. Tôi đếm từng trạm, tay nắm chặt vé. Xe dừng, tôi bước xuống đúng cổng trường và suýt reo lên. Hoá ra điều mình sợ chỉ lớn khi mình chưa thử làm.','Nhân vật "tôi" rút ra điều gì sau chuyến đi?','Nỗi sợ sẽ nhỏ lại khi mình dám thử',['Không nên đi xe buýt','Đi học rất mệt','Phải luôn có người đưa đón']],
  ['Sau cơn bão, hòn đảo nhỏ như vừa được tắm gội. Hàng phi lao ven bờ xanh hẳn lên, nước biển trong đến mức nhìn thấy cả đàn cá nhỏ. Mấy chiếc thuyền lại giương buồm ra khơi. Bọn trẻ chạy ùa xuống bãi nhặt vỏ ốc sóng đánh dạt vào.','Đoạn văn tả cảnh đảo vào lúc nào?','Sau cơn bão',['Giữa mùa đông','Lúc nửa đêm','Trong cơn mưa']],
];
const doc6 = () => { const [t,q,a,w]=pick(DOC6);
  return {topic:'Đọc hiểu', q:`<span style="font-size:.85em;font-weight:600">${t.replace(/\n/g,'<br>')}</span><br><b>${q}</b>`, a, opts:[a,...w]}; };
const genre6 = bank('Đặc điểm thể loại', [
  ['Truyền thuyết là loại truyện dân gian thế nào?','Kể về nhân vật, sự kiện có liên quan đến lịch sử, có yếu tố kì ảo',['Mượn chuyện loài vật để nêu bài học','Kể chuyện gây cười','Ghi chép sự việc có thật vừa xảy ra']],
  ['Truyện cổ tích thường kết thúc thế nào?','Có hậu: người tốt được đền đáp, kẻ ác bị trừng phạt',['Kẻ ác chiến thắng','Không có kết thúc','Nhân vật chính biến mất']],
  ['Truyện đồng thoại có đặc điểm gì?','Nhân vật thường là loài vật, đồ vật được nhân hoá',['Nhân vật là các vị vua','Chỉ viết bằng thơ','Ghi lại sự việc có thật']],
  ['Một cặp câu thơ lục bát gồm mấy tiếng?','Câu trên 6 tiếng, câu dưới 8 tiếng',['Mỗi câu 5 tiếng','Mỗi câu 7 tiếng','Câu trên 8 tiếng, câu dưới 6 tiếng']],
  ['Trong thơ lục bát, tiếng thứ sáu của câu sáu vần với tiếng nào của câu tám?','Tiếng thứ sáu',['Tiếng thứ tám','Tiếng thứ hai','Tiếng thứ nhất']],
  ['Hồi kí là thể loại thế nào?','Kể lại những sự việc có thật mà người viết đã trải qua trong quá khứ',['Kể chuyện tưởng tượng về tương lai','Truyện có loài vật biết nói','Bài thơ sáu – tám']],
  ['Du kí ghi lại điều gì?','Những điều người viết thấy, nghe, nghĩ trong một chuyến đi',['Chuyện thần tiên','Lời hát ru','Công thức nấu ăn']],
  ['Trong văn nghị luận, lí lẽ và bằng chứng dùng để làm gì?','Làm sáng tỏ, thuyết phục người đọc về ý kiến',['Tả cảnh cho đẹp','Kể chuyện cho vui','Tạo vần điệu']],
  ['Sa pô của một văn bản thông tin là gì?','Đoạn ngắn ngay dưới nhan đề, tóm tắt nội dung chính',['Tên tác giả','Bức ảnh minh hoạ','Số trang']],
  ['Người kể chuyện xưng "tôi" là kể theo ngôi thứ mấy?','Ngôi thứ nhất',['Ngôi thứ ba','Ngôi thứ hai','Không theo ngôi nào']],
  ['Chi tiết Thánh Gióng vươn vai thành tráng sĩ là loại chi tiết gì?','Chi tiết kì ảo',['Chi tiết có thật','Chi tiết gây cười','Chi tiết tả cảnh']]]);
const word6 = classify('Từ đơn và từ phức', w=>`<b>"${w}"</b> là từ đơn hay từ phức?`, [
  ['từ đơn',['nhà','sông','mưa','ăn','chạy','đẹp','xanh','núi','hoa','học','vui','gió','trăng','đọc']],
  ['từ phức',['sách vở','bàn ghế','xinh xắn','lấp lánh','nhà cửa','học sinh','quê hương','long lanh','ăn uống','xanh biếc','bánh chưng','rì rào','núi rừng','chăm chỉ']]]);
const phrase6 = classify('Cụm danh từ, cụm động từ, cụm tính từ', s=>`<b>"${s}"</b> là cụm từ loại nào?`, [
  ['cụm danh từ',['ba con trâu ấy','một túp lều nát trên bờ biển','những cánh đồng lúa chín','tất cả học sinh lớp 6A','mấy quyển sách cũ này','hai ngôi nhà nhỏ ven sông']],
  ['cụm động từ',['đang chạy rất nhanh','đã đọc xong cuốn truyện','sẽ về thăm quê','hãy làm bài cẩn thận','vẫn ngồi học trong lớp','đùa nghịch ở sau nhà']],
  ['cụm tính từ',['rất chăm chỉ','đẹp như tranh','xanh ngắt một màu','vẫn còn trẻ lắm','hơi lạnh một chút','cao hơn năm ngoái']]]);
const meta6 = classify('Ẩn dụ và hoán dụ', s=>`${s}<br><small>Phần in đậm dùng biện pháp tu từ nào?</small>`, [
  ['ẩn dụ',['<b>Thuyền</b> về có nhớ <b>bến</b> chăng?','Ngày ngày <b>mặt trời</b> đi qua trên lăng, thấy một <b>mặt trời</b> trong lăng rất đỏ.','Về thăm nhà Bác làng Sen, có hàng râm bụt <b>thắp lên lửa hồng</b>.','Ăn quả nhớ <b>kẻ trồng cây</b>.','Gần <b>mực</b> thì đen, gần <b>đèn</b> thì sáng.','Cha lại dắt con đi trên cát mịn, <b>ánh nắng chảy đầy vai</b>.']],
  ['hoán dụ',['<b>Áo chàm</b> đưa buổi phân li.','Vì sao <b>Trái Đất</b> nặng ân tình, nhắc mãi tên Người Hồ Chí Minh.','<b>Bàn tay</b> ta làm nên tất cả.','Cả <b>làng</b> ra đình xem hội.','Nhà có năm <b>miệng ăn</b>.','<b>Một cây</b> làm chẳng nên non, <b>ba cây</b> chụm lại nên hòn núi cao.']]]);
const borrow6 = bank('Từ mượn và nghĩa của từ', [
  ['Bộ phận từ mượn quan trọng nhất trong tiếng Việt có nguồn gốc từ đâu?','Tiếng Hán',['Tiếng Anh','Tiếng Pháp','Tiếng Nga']],
  ['Từ nào là từ mượn tiếng Pháp?','xà phòng',['giang sơn','nhi đồng','ruộng vườn']],
  ['Từ nào là từ mượn tiếng Anh?','in-tơ-nét',['phụ nữ','sơn hà','cây cối']],
  ['Từ nào là từ thuần Việt?','đàn bà',['phụ nữ','nhi đồng','phu nhân']],
  ['Vì sao không nên lạm dụng từ mượn?','Để giữ gìn sự trong sáng của tiếng Việt',['Vì từ mượn khó viết','Vì từ mượn đều sai','Vì tiếng Việt không có từ mượn']],
  ['Trong câu "Mùa <b>xuân</b> là Tết trồng cây", từ "xuân" có nghĩa là gì?','Mùa đầu tiên của năm',['Tuổi trẻ','Tuổi của một người','Niềm vui']],
  ['Muốn hiểu nghĩa một từ lạ, cách nào đáng tin cậy nhất?','Tra từ điển',['Đoán bừa','Bỏ qua','Hỏi người cũng không biết']],
  ['"Thuỷ" trong "thuỷ thủ", "tàu thuỷ" có nghĩa là gì?','Nước',['Lửa','Núi','Gió']],
  ['Từ đa nghĩa là từ thế nào?','Có hai nghĩa trở lên, các nghĩa có liên quan với nhau',['Chỉ có một nghĩa','Giống âm nhưng nghĩa không liên quan gì','Không có nghĩa']],
  ['"Đường" trong "con đường" và "đường ăn" là hiện tượng gì?','Từ đồng âm',['Từ đa nghĩa','Từ đồng nghĩa','Từ trái nghĩa']]]);
const adv6 = classify('Trạng ngữ', s=>`${s}<br><small>Trạng ngữ in đậm bổ sung ý nghĩa gì?</small>`, [
  ['thời gian',['<b>Sáng sớm</b>, sương phủ kín mặt hồ.','<b>Mùa hè năm ấy</b>, tôi về quê ngoại.','<b>Khi trống tan trường vang lên</b>, chúng tôi ùa ra sân.','<b>Hôm qua</b>, lớp em đi tham quan bảo tàng.']],
  ['nơi chốn',['<b>Trên cành cây</b>, chim hót líu lo.','<b>Ngoài đồng</b>, lúa đã chín vàng.','<b>Dưới gốc bàng</b>, mấy bạn đang đọc truyện.','<b>Trong vườn</b>, hoa cúc nở rộ.']],
  ['nguyên nhân',['<b>Vì mưa to</b>, trận bóng phải hoãn.','<b>Nhờ chăm chỉ</b>, Nam tiến bộ rõ rệt.','<b>Do chủ quan</b>, thỏ thua rùa.','<b>Tại lười ôn bài</b>, cậu ấy bị điểm kém.']],
  ['mục đích',['<b>Để có sức khoẻ</b>, em tập thể dục mỗi sáng.','<b>Vì tương lai</b>, chúng ta phải chăm học.','<b>Để bảo vệ môi trường</b>, lớp em trồng thêm cây.','<b>Nhằm giúp bạn nghèo</b>, cả trường quyên góp sách vở.']]]);
const punct6 = bank('Dấu câu: dấu chấm phẩy, dấu ngoặc kép', [
  ['Dấu chấm phẩy thường dùng để làm gì?','Ngăn cách các vế của một câu ghép phức tạp hoặc các bộ phận liệt kê phức tạp',['Kết thúc câu hỏi','Kết thúc câu cảm','Mở đầu lời nói trực tiếp']],
  ['Dấu ngoặc kép trong câu «Bác nói: "Tôi chỉ có một ham muốn…"» dùng để làm gì?','Đánh dấu lời dẫn trực tiếp',['Đánh dấu phần chú thích','Kết thúc câu','Ngăn cách các vế câu']],
  ['Trong câu «Nó "giỏi" đến mức bài nào cũng sai», dấu ngoặc kép cho biết điều gì?','Từ được hiểu theo nghĩa mỉa mai, khác nghĩa thông thường',['Đó là tên riêng','Đó là lời dẫn trực tiếp','Đó là từ viết sai']],
  ['Tên tác phẩm trong câu nào được đánh dấu đúng?','Em rất thích truyện "Dế Mèn phiêu lưu kí".',['Em rất thích truyện Dế Mèn; phiêu lưu kí.','Em rất thích truyện: Dế Mèn phiêu lưu kí?','Em rất thích, truyện Dế Mèn phiêu lưu kí!']],
  ['Câu nào dùng dấu chấm phẩy hợp lí?','Mẹ đi chợ mua rau, cá; bố ở nhà sửa cửa, tưới cây.',['Mẹ đi; chợ mua rau.','Bố; ở nhà sửa cửa.','Em; rất thích đọc sách.']],
  ['Dấu phẩy trong câu "Hôm qua, lớp em đi cắm trại." dùng để làm gì?','Ngăn cách trạng ngữ với chủ ngữ và vị ngữ',['Kết thúc câu','Đánh dấu lời nói','Ngăn cách hai câu']],
  ['Dấu hai chấm trong câu "Lớp có ba tổ: tổ Một, tổ Hai, tổ Ba." dùng để làm gì?','Báo hiệu phần liệt kê, giải thích ở sau',['Kết thúc câu kể','Thể hiện cảm xúc','Đánh dấu tên riêng']],
  ['Cuối câu "Bạn đã đọc truyện Thánh Gióng chưa" cần dấu gì?','Dấu chấm hỏi',['Dấu chấm phẩy','Dấu ngoặc kép','Dấu chấm than']]]);
const write6 = bank('Viết: kể lại trải nghiệm, tả cảnh sinh hoạt, trình bày ý kiến', [
  ['Khi kể lại một trải nghiệm của bản thân, em dùng ngôi kể nào?','Ngôi thứ nhất, xưng "tôi" hoặc "em"',['Ngôi thứ ba','Không xưng hô','Xưng tên một nhân vật cổ tích']],
  ['Bài kể lại một trải nghiệm cần có điều gì ở phần kết?','Cảm xúc, bài học rút ra từ trải nghiệm',['Giới thiệu nhân vật','Danh sách dụng cụ','Một câu chuyện khác']],
  ['Khi kể lại một truyền thuyết bằng lời của mình, em cần làm gì?','Giữ đúng cốt truyện, diễn đạt bằng lời văn của em',['Chép nguyên văn từng chữ','Đổi hết tên nhân vật','Thay đổi kết thúc theo ý thích']],
  ['Tả cảnh sinh hoạt nên theo trình tự nào?','Từ bao quát đến cụ thể, hoặc theo thời gian',['Lộn xộn tuỳ ý','Chỉ tả một chi tiết','Chỉ nêu cảm nghĩ']],
  ['Bài văn trình bày ý kiến về một hiện tượng cần có gì?','Ý kiến rõ ràng, lí lẽ và bằng chứng thuyết phục',['Thật nhiều từ láy','Một bài thơ dài','Lời thoại của nhân vật']],
  ['Khi viết đoạn văn ghi lại cảm xúc về một bài thơ lục bát, câu mở đoạn nên nêu gì?','Tên bài thơ, tác giả và cảm xúc chung',['Tiểu sử dài của tác giả','Tóm tắt một truyện khác','Danh sách các bài thơ em biết']],
  ['Biên bản cuộc họp lớp cần ghi những gì?','Thời gian, địa điểm, thành phần, nội dung và kết luận',['Chỉ ghi tên người viết','Cảm xúc của người viết','Một câu chuyện vui']],
  ['Trước khi viết bài, bước nào giúp bài mạch lạc?','Tìm ý và lập dàn ý',['Viết ngay phần kết','Chép bài mẫu','Trang trí lề vở']],
  ['Viết xong bài, em nên làm gì?','Đọc lại, sửa lỗi chính tả, dùng từ và diễn đạt',['Nộp ngay không đọc lại','Xé bỏ viết bài khác','Đếm số chữ rồi thôi']]]);
const VIET6_X = [doc6, doc6, doc6, genre6, genre6, word6, phrase6, phrase6, meta6, meta6, borrow6, borrow6, adv6, adv6, punct6, write6, write6];
/* NGỮ VĂN LỚP 7 bổ sung (CT 2018): đọc hiểu, đặc điểm thể loại (truyện ngụ ngôn, tục ngữ, thơ bốn chữ – năm chữ, tuỳ bút – tản văn, truyện khoa học viễn tưởng, nghị luận),
   phó từ, số từ, mở rộng thành phần câu bằng cụm từ, nói quá – nói giảm nói tránh, liên kết và mạch lạc, thành ngữ, dấu câu – từ ngữ địa phương, viết. */
const DOC7 = [
  ['Một con ếch sống lâu ngày trong giếng. Xung quanh nó chỉ có vài con nhái, cua, ốc bé nhỏ. Mỗi lần ếch cất tiếng kêu, cả giếng vang động. Ếch tưởng bầu trời chỉ bé bằng cái vung, còn mình oai như một vị chúa tể.','Vì sao ếch tưởng mình là chúa tể?','Vì sống trong giếng hẹp, hiểu biết ít mà lại chủ quan',['Vì ếch to nhất thế giới','Vì bầu trời rất nhỏ','Vì các con vật khác bầu ếch làm vua']],
  ['Thầy giáo cũ của bố nay đã ngoài tám mươi. Khi bố tôi cúi đầu chào, thầy nheo mắt nhìn hồi lâu rồi run run gọi đúng tên cậu học trò nghịch ngợm năm nào. Bố tôi, người đàn ông tóc đã điểm bạc, bỗng đứng nghiêm như một cậu bé.','Chi tiết bố "đứng nghiêm như một cậu bé" cho thấy điều gì?','Lòng kính trọng thầy vẫn nguyên vẹn sau bao năm',['Bố sợ bị thầy phạt','Bố quên mất thầy là ai','Bố muốn về ngay']],
  ['Cốm là thức quà riêng biệt của đất nước, là thức dâng của những cánh đồng lúa bát ngát. Người ta gặt lúa nếp non, rang, giã, sàng sẩy thật khéo rồi gói trong lá sen. Ăn cốm phải ăn từng chút, thong thả và ngẫm nghĩ.','Theo đoạn văn, nên ăn cốm thế nào?','Ăn từng chút, thong thả và ngẫm nghĩ',['Ăn thật nhanh','Ăn kèm nước ngọt','Nấu chín rồi mới ăn']],
  ['Năm 2090, cậu bé Vũ thức dậy trong căn phòng treo lơ lửng trên biển. Người máy quản gia báo: "Hôm nay lớp cháu học Lịch sử ở sao Hoả." Vũ thở dài. Cậu chỉ ước được một lần chạy chân trần trên cỏ, như ông nội kể ngày xưa.','Chi tiết nào cho thấy đây là truyện khoa học viễn tưởng?','Căn phòng treo trên biển, người máy quản gia, lớp học ở sao Hoả',['Cậu bé thức dậy buổi sáng','Cậu bé thở dài','Ông nội kể chuyện']],
  ['Nhiều bạn nghĩ rằng chỉ người có năng khiếu mới học giỏi. Thực ra, thói quen mới là điều quyết định. Một bạn mỗi ngày đọc mười trang sách, sau một năm đã đọc hơn ba nghìn trang. Việc nhỏ làm đều đặn sẽ thành kết quả lớn.','Bằng chứng nào được dùng để làm rõ ý kiến?','Mỗi ngày đọc mười trang, một năm đọc hơn ba nghìn trang',['Chỉ người có năng khiếu mới học giỏi','Nhiều bạn nghĩ như vậy','Thói quen rất quan trọng']],
  ['Mẹ ơi, trên cành lá\nGiọt sương còn ngủ say\nCon khẽ khàng bước nhẹ\nSợ làm sương giật mình.','Đoạn thơ viết theo thể thơ nào?','Thơ năm chữ',['Thơ bốn chữ','Thơ lục bát','Thơ bảy chữ']],
  ['Mùa nước nổi, cánh đồng thành biển. Ba chống xuồng đưa tôi đi giăng lưới. Cá linh nhiều đến mức quẫy trắng mặt nước. Má nấu canh chua bông điên điển, cả nhà ngồi ăn trên sàn gỗ, nghe nước vỗ dưới chân.','Đoạn văn gợi tả cuộc sống ở vùng nào?','Miền Tây sông nước mùa lũ',['Vùng núi cao phía Bắc','Thành phố lớn','Vùng biển đảo xa bờ']],
  ['Hai người bạn đi qua rừng thì gặp gấu. Một người vội trèo lên cây, bỏ mặc bạn. Người kia nằm im giả chết. Gấu ngửi ngửi rồi bỏ đi. Người trên cây tụt xuống hỏi gấu nói gì. Bạn đáp: "Gấu bảo đừng tin kẻ bỏ bạn lúc hoạn nạn."','Bài học của câu chuyện là gì?','Bạn tốt là người không bỏ nhau lúc khó khăn',['Gặp gấu phải trèo cây','Gấu biết nói tiếng người','Không nên đi qua rừng']],
  ['Rừng tràm U Minh mùa khô im ắng lạ. Lá tràm rụng thành lớp thảm dày, giẫm lên nghe xào xạo. Ong về làm tổ trên những cành cao. Người gác kèo ong chỉ cần nhìn đường ong bay là biết tổ ở hướng nào.','Người gác kèo ong tìm tổ ong bằng cách nào?','Nhìn đường ong bay',['Nghe tiếng lá rụng','Đốt lửa hun khói','Hỏi người đi rừng khác']],
];
const doc7 = () => { const [t,q,a,w]=pick(DOC7);
  return {topic:'Đọc hiểu', q:`<span style="font-size:.85em;font-weight:600">${t.replace(/\n/g,'<br>')}</span><br><b>${q}</b>`, a, opts:[a,...w]}; };
const genre7 = bank('Đặc điểm thể loại', [
  ['Truyện ngụ ngôn là loại truyện thế nào?','Mượn chuyện loài vật, đồ vật hoặc con người để nêu bài học',['Kể về các vị thần tạo ra thế giới','Ghi chép sự việc có thật','Chỉ để gây cười']],
  ['Tục ngữ là gì?','Câu nói dân gian ngắn gọn, đúc kết kinh nghiệm về tự nhiên, lao động, con người',['Bài hát ru con','Truyện kể dài','Bài thơ có tác giả']],
  ['Câu "Chuồn chuồn bay thấp thì mưa" là tục ngữ về chủ đề gì?','Thiên nhiên, thời tiết',['Con người, xã hội','Tình cảm gia đình','Học tập']],
  ['Câu "Có công mài sắt, có ngày nên kim" khuyên điều gì?','Kiên trì thì sẽ thành công',['Nên làm nghề rèn','Không nên dùng kim','Phải làm thật nhanh']],
  ['Thơ bốn chữ thường ngắt nhịp thế nào?','Nhịp 2/2',['Nhịp 4/4','Nhịp 3/4','Nhịp 2/5']],
  ['Tuỳ bút, tản văn có đặc điểm nổi bật nào?','Thể hiện cảm xúc, suy nghĩ riêng của người viết; lời văn giàu chất trữ tình',['Luôn có cốt truyện li kì','Bắt buộc gieo vần','Chỉ nêu số liệu']],
  ['Truyện khoa học viễn tưởng dựa trên cơ sở nào?','Những hiểu biết khoa học và trí tưởng tượng về tương lai',['Truyền thuyết dân gian','Ca dao tục ngữ','Sự việc lịch sử có thật']],
  ['Trong văn nghị luận, "luận điểm" là gì?','Ý kiến, quan điểm chính của người viết',['Một bằng chứng cụ thể','Lời chào đầu bài','Tên của tác giả']],
  ['Văn bản giới thiệu luật chơi một trò chơi thuộc loại văn bản nào?','Văn bản thông tin',['Văn bản nghị luận','Truyện ngụ ngôn','Thơ trữ tình']],
  ['Thành ngữ "ếch ngồi đáy giếng" có nguồn gốc từ thể loại nào?','Truyện ngụ ngôn',['Truyền thuyết','Thơ lục bát','Tuỳ bút']],
  ['Trong thơ, "vần chân" là vần được gieo ở đâu?','Ở tiếng cuối các dòng thơ',['Ở tiếng đầu dòng thơ','Ở giữa dòng thơ','Ở nhan đề']]]);
const adv7 = classify('Phó từ và số từ', s=>`${s}<br><small>Từ in đậm thuộc loại từ nào?</small>`, [
  ['phó từ',['Em <b>đang</b> làm bài tập.','Trời <b>rất</b> lạnh.','Bạn ấy <b>cũng</b> thích đọc sách.','Mẹ <b>đã</b> về.','Bé <b>vẫn</b> ngủ.','Cậu <b>hãy</b> bình tĩnh.','Món này ngon <b>lắm</b>.','Con <b>đừng</b> chạy.']],
  ['số từ',['<b>Ba</b> bạn đi học sớm.','Lớp có <b>hai mươi</b> bàn.','Tôi ngồi bàn thứ <b>nhất</b>.','<b>Vài</b> con chim đậu trên dây.','Nhà em nuôi <b>năm</b> con gà.','Bạn Lan xếp thứ <b>ba</b>.','<b>Mấy</b> quả cam đã chín.','Mẹ mua <b>một</b> chục trứng.']]]);
const expand7 = classify('Mở rộng thành phần câu bằng cụm từ', s=>`${s}<br><small>Thành phần nào được mở rộng bằng cụm từ in đậm?</small>`, [
  ['trạng ngữ',['<b>Vào một buổi sáng mùa thu trong trẻo</b>, chúng tôi lên đường.','<b>Trên cánh đồng lúa chín vàng</b>, các bác nông dân đang gặt.','<b>Sau trận mưa rào đầu hạ</b>, cây cối xanh hẳn lên.','<b>Từ phía chân trời xa tít</b>, mặt trời nhô lên.']],
  ['chủ ngữ',['<b>Những cánh hoa phượng đỏ rực</b> rơi đầy sân.','<b>Chú mèo mướp nhỏ của bà</b> nằm sưởi nắng.','<b>Mấy bạn học sinh lớp 7A</b> đang trồng cây.','<b>Con đường làng quanh co ấy</b> dẫn ra bờ sông.']],
  ['vị ngữ',['Bé Na <b>đang chăm chú tô bức tranh con cá</b>.','Dòng sông <b>lặng lẽ trôi qua bao làng mạc</b>.','Đàn chim <b>bay về phương nam tránh rét</b>.','Ông tôi <b>vẫn dậy sớm tập thể dục mỗi ngày</b>.']]]);
const rhet7 = classify('Nói quá, nói giảm nói tránh', s=>`${s}<br><small>Câu dùng biện pháp tu từ nào?</small>`, [
  ['nói quá',['Chạy nhanh như bay, chân không chạm đất.','Bài toán này khó nát cả óc.','Cười vỡ cả bụng.','Đêm tháng năm chưa nằm đã sáng.','Khoẻ dời non lấp biển.','Mồ hôi thánh thót như mưa ruộng cày.']],
  ['nói giảm nói tránh',['Bà cụ đã đi xa hôm qua.','Bài văn của bạn chưa được hay lắm.','Bác đã về với tổ tiên.','Cậu ấy học chưa được chăm.','Ông cụ đã yên nghỉ.','Chữ của em còn chưa được đẹp.']]]);
const link7 = bank('Liên kết, mạch lạc và nghĩa của từ', [
  ['Văn bản mạch lạc là văn bản thế nào?','Các phần, các đoạn thống nhất về chủ đề và sắp xếp theo trình tự hợp lí',['Có thật nhiều từ khó','Mỗi đoạn nói một chuyện khác nhau','Không chia đoạn']],
  ['Trong hai câu "Lan học rất giỏi. Bạn ấy còn hát hay.", từ nào dùng để liên kết?','Bạn ấy (thay cho Lan)',['rất','giỏi','hay']],
  ['Cặp câu nào dùng phép lặp để liên kết?','Em yêu trường em. Trường em có hàng phượng đỏ.',['Trời mưa. Tôi thích ăn kem.','Mẹ đi chợ. Con mèo ngủ.','Hôm nay thứ hai. Biển rất rộng.']],
  ['Từ nào thường dùng để nối câu chỉ quan hệ tương phản?','Tuy nhiên',['Vì vậy','Ngoài ra','Ví dụ']],
  ['Từ nào thường dùng để nối câu chỉ kết quả?','Vì vậy',['Tuy nhiên','Nhưng','Mặc dù']],
  ['Thành ngữ "nước đổ đầu vịt" có nghĩa là gì?','Nói mãi mà không tiếp thu được gì',['Trời mưa rất to','Vịt thích tắm','Làm việc rất nhanh']],
  ['Thành ngữ "chân cứng đá mềm" nói về điều gì?','Sức khoẻ dẻo dai, ý chí vượt khó',['Đi đường dễ vấp','Đá rất dễ vỡ','Chân bị đau']],
  ['Yếu tố Hán Việt "quốc" trong "quốc gia", "quốc kì" có nghĩa là gì?','Nước',['Nhà','Vua','Cờ']],
  ['Dấu chấm lửng trong câu "Trong vườn có hoa hồng, hoa cúc, hoa lan…" dùng để làm gì?','Cho biết còn nhiều thứ chưa liệt kê hết',['Kết thúc câu hỏi','Thể hiện lời nói bị ngắt quãng','Đánh dấu lời dẫn']],
  ['Từ "má", "ba", "heo" là loại từ gì?','Từ ngữ địa phương',['Thuật ngữ','Từ Hán Việt','Từ tượng thanh']],
  ['Thuật ngữ là gì?','Từ ngữ biểu thị khái niệm khoa học, công nghệ',['Từ chỉ dùng ở một địa phương','Từ mô phỏng âm thanh','Từ dùng để gọi đáp']]]);
const write7 = bank('Viết: tóm tắt, phân tích nhân vật, nghị luận, thuyết minh', [
  ['Khi tóm tắt một văn bản, yêu cầu quan trọng nhất là gì?','Trung thành với nội dung chính của văn bản gốc, ngắn gọn',['Thêm thật nhiều ý kiến riêng','Chép lại toàn bộ','Đổi tên nhân vật']],
  ['Bài văn phân tích đặc điểm nhân vật cần dựa vào đâu?','Chi tiết về ngoại hình, hành động, lời nói, suy nghĩ của nhân vật trong tác phẩm',['Cảm tính của người viết','Một tác phẩm khác','Tiểu sử tác giả']],
  ['Viết bài nghị luận về một vấn đề trong đời sống, phần mở bài cần làm gì?','Nêu vấn đề và ý kiến của người viết',['Nêu tất cả bằng chứng','Kể một câu chuyện dài','Viết lời cảm ơn']],
  ['Trong bài nghị luận, lí lẽ và bằng chứng phải thế nào?','Rõ ràng, xác thực, phù hợp với ý kiến',['Càng mơ hồ càng tốt','Không liên quan cũng được','Chỉ cần thật dài']],
  ['Khi thuyết minh về quy tắc của một trò chơi, nên trình bày thế nào?','Theo trình tự: giới thiệu, người chơi, cách chơi, luật thắng thua',['Kể cảm xúc là chính','Viết thành bài thơ','Chỉ nêu tên trò chơi']],
  ['Khi làm thơ bốn chữ, mỗi dòng có mấy tiếng?','Bốn tiếng',['Năm tiếng','Sáu tiếng','Bảy tiếng']],
  ['Viết đoạn văn ghi lại cảm xúc sau khi đọc một bài thơ, cần nêu gì?','Cảm xúc của em và chi tiết, hình ảnh trong bài gợi ra cảm xúc ấy',['Tóm tắt một truyện dài','Lịch sử ra đời của thể thơ','Danh sách các nhà thơ']],
  ['Viết bài văn kể lại sự việc có thật liên quan đến nhân vật lịch sử, cần lưu ý gì?','Sự việc, thời gian, nhân vật phải chính xác; có thể kết hợp miêu tả',['Tự bịa thêm sự kiện','Đổi năm tháng cho hay','Không cần nêu tên nhân vật']],
  ['Văn bản tường trình dùng để làm gì?','Trình bày lại đúng sự việc đã xảy ra để người có trách nhiệm xem xét',['Bày tỏ tình cảm với bạn','Kể chuyện tưởng tượng','Quảng cáo sản phẩm']]]);
const VIET7_X = [doc7, doc7, doc7, genre7, genre7, adv7, adv7, expand7, expand7, rhet7, rhet7, link7, link7, write7, write7];
/* NGỮ VĂN LỚP 8 bổ sung (CT 2018): đọc hiểu, đặc điểm thể loại (truyện lịch sử, thơ Đường luật, truyện cười, hài kịch, thơ trào phúng, thơ tự do, nghị luận, văn bản thông tin),
   từ tượng hình – từ tượng thanh, kiểu đoạn văn (diễn dịch, quy nạp, song song), thành phần biệt lập, đảo ngữ – câu hỏi tu từ, nghĩa tường minh – hàm ẩn – biệt ngữ – từ địa phương,
   câu khẳng định – câu phủ định, viết. */
const DOC8 = [
  ['Đêm ấy, chủ tướng không ngủ. Ngoài sông, gió bấc thổi từng cơn, sóng vỗ vào mạn thuyền. Ông cho gọi viên tướng trẻ đến, trải tấm bản đồ ra và chỉ vào khúc sông có bãi cọc ngầm: "Nước lên, ta nhử giặc vào. Nước rút, ta đánh."','Kế đánh giặc của chủ tướng dựa vào điều gì?','Con nước lên xuống và bãi cọc ngầm dưới lòng sông',['Số quân đông gấp bội','Thuyền chiến to hơn của giặc','Chờ giặc tự rút về nước']],
  ['Anh chàng nọ mới may được cái áo đẹp, đứng ở cửa từ sáng đến chiều mà chẳng ai hỏi han. Thấy một người chạy qua tìm con lợn sổng chuồng, anh vội giơ vạt áo ra: "Từ lúc tôi mặc cái áo mới này, tôi chẳng thấy con lợn nào chạy qua đây cả!"','Tiếng cười trong truyện phê phán thói xấu nào?','Thói khoe khoang',['Thói lười biếng','Thói tham ăn','Thói nói dối để trốn việc']],
  ['Bà tôi có một khu vườn nhỏ. Sáng nào bà cũng dậy sớm, lom khom nhặt từng chiếc lá úa, tưới từng gốc rau. Bà bảo: "Cây cũng như người, có thương thì nó mới tốt." Tôi lớn lên từ những bữa canh rau hái trong vườn ấy.','Câu nói của bà thể hiện điều gì?','Tình yêu thương, sự chăm chút bà dành cho cây cối và con cháu',['Bà muốn bán rau lấy tiền','Bà không thích trồng cây','Bà muốn cháu nghỉ học về làm vườn']],
  ['Rạn san hô được ví như "rừng mưa nhiệt đới của đại dương". Chỉ chiếm chưa đến một phần trăm diện tích đáy biển, chúng là nơi sinh sống của khoảng một phần tư các loài sinh vật biển. Khi nước biển ấm lên, san hô bị tẩy trắng và có thể chết hàng loạt.','Văn bản trên thuộc loại nào?','Văn bản thông tin giải thích một hiện tượng tự nhiên',['Truyện cười','Thơ trào phúng','Hài kịch']],
  ['Chiếc lá cuối cùng vẫn bám trên cành sau đêm mưa gió. Cô gái ốm nhìn nó và thôi nghĩ đến cái chết. Cô không biết rằng chiếc lá ấy do một hoạ sĩ già vẽ lên tường trong đêm bão, và ông đã ngã bệnh vì đêm ấy.','Chi tiết chiếc lá được vẽ trong đêm bão cho thấy điều gì?','Lòng yêu thương và sự hi sinh thầm lặng của người hoạ sĩ già',['Người hoạ sĩ muốn nổi tiếng','Chiếc lá thật không bao giờ rụng','Cô gái tự vẽ chiếc lá']],
  ['Có người cho rằng đọc sách giấy đã lỗi thời. Tôi không nghĩ vậy. Trang sách giấy buộc ta đọc chậm, nghĩ lâu, không bị những dòng thông báo cắt ngang. Một nghiên cứu cho thấy người đọc trên giấy nhớ mạch truyện tốt hơn người đọc trên màn hình.','Câu nào nêu ý kiến (luận điểm) của người viết?','Đọc sách giấy không hề lỗi thời',['Một nghiên cứu cho thấy người đọc trên giấy nhớ tốt hơn','Có người cho rằng đọc sách giấy đã lỗi thời','Trang sách có những dòng thông báo']],
  ['Ông lang nọ nổi tiếng "mát tay". Hễ ai hỏi bệnh gì, ông cũng kê đúng một đơn: uống nước lã. Người làng hỏi sao bệnh nào cũng một thuốc, ông vênh mặt: "Thuốc của tôi chưa làm chết ai bao giờ!"','Câu trả lời của ông lang gây cười vì đâu?','Ông lấy việc "không hại ai" để che cái dốt nghề của mình',['Ông chữa khỏi mọi bệnh','Ông rất thương người nghèo','Nước lã là thuốc quý']],
  ['Quê tôi mùa nước nổi. Đồng trắng một màu, chỉ còn ngọn điên điển vàng lắc lư trên sóng. Cha chống xuồng đi giăng lưới từ khi trời còn mờ sao. Má ở nhà phơi mớ cá linh, mùi nắng và mùi cá quyện vào nhau, thành mùi của tuổi thơ tôi.','Đoạn văn thể hiện tình cảm gì của người viết?','Nỗi nhớ thương, gắn bó với quê hương mùa nước nổi',['Sự sợ hãi trước lũ lụt','Mong muốn rời bỏ quê hương','Sự thờ ơ với cảnh vật']],
];
const doc8 = () => { const [t,q,a,w]=pick(DOC8);
  return {topic:'Đọc hiểu', q:`<span style="font-size:.85em;font-weight:600">${t.replace(/\n/g,'<br>')}</span><br><b>${q}</b>`, a, opts:[a,...w]}; };
const genre8 = bank('Đặc điểm thể loại lớp 8', [
  ['Truyện lịch sử là loại truyện thế nào?','Lấy đề tài lịch sử làm nội dung chính, có hư cấu nghệ thuật',['Kể chuyện loài vật biết nói','Kể chuyện tương lai xa','Chỉ ghi chép năm tháng, không có nhân vật']],
  ['Bài thơ thất ngôn bát cú Đường luật có bao nhiêu câu, mỗi câu bao nhiêu chữ?','8 câu, mỗi câu 7 chữ',['4 câu, mỗi câu 7 chữ','8 câu, mỗi câu 5 chữ','6 câu, mỗi câu 8 chữ']],
  ['Bài thơ thất ngôn tứ tuyệt có bao nhiêu câu?','4 câu',['8 câu','6 câu','2 câu']],
  ['Bố cục phổ biến của bài thơ thất ngôn bát cú gồm những phần nào?','Đề – thực – luận – kết',['Mở bài – thân bài – kết bài','Khai – thừa – chuyển – hợp','Sáng – trưa – chiều – tối']],
  ['Trong thơ thất ngôn bát cú, phép đối thường nằm ở những cặp câu nào?','Hai câu thực và hai câu luận',['Hai câu đề và hai câu kết','Câu 1 và câu 8','Không có phép đối']],
  ['Truyện cười nhằm mục đích gì?','Gây cười để giải trí hoặc phê phán thói hư tật xấu',['Kể về nguồn gốc dân tộc','Ca ngợi người anh hùng','Giải thích hiện tượng tự nhiên']],
  ['Hài kịch dùng tiếng cười để làm gì?','Phê phán, chế giễu cái xấu, cái lố bịch trong đời sống',['Ca ngợi thiên nhiên','Kể chuyện lịch sử','Miêu tả phong cảnh']],
  ['Thơ trào phúng là loại thơ thế nào?','Dùng tiếng cười để châm biếm, đả kích thói hư tật xấu',['Chỉ tả cảnh thiên nhiên','Chỉ nói về tình bạn','Viết để hát ru']],
  ['Thơ tự do có đặc điểm gì?','Không bị ràng buộc về số chữ, số câu, vần',['Luôn có 8 câu 7 chữ','Luôn theo thể lục bát','Bắt buộc có phép đối']],
  ['Trong văn nghị luận, luận đề là gì?','Vấn đề, tư tưởng chính được bàn luận trong văn bản',['Một dẫn chứng cụ thể','Lời kể của nhân vật','Câu thơ mở đầu']],
  ['Trong văn nghị luận, bằng chứng dùng để làm gì?','Làm sáng tỏ lí lẽ và luận điểm',['Trang trí cho bài văn dài hơn','Thay thế cho ý kiến','Gây cười']],
  ['Văn bản thông tin giải thích một hiện tượng tự nhiên thường trình bày theo cách nào?','Nêu hiện tượng, giải thích nguyên nhân, diễn biến, kết quả',['Kể một truyện cười','Đối đáp bằng thơ','Chia hồi, chia cảnh như kịch']],
  ['Cốt truyện đơn tuyến là cốt truyện thế nào?','Chỉ có một mạch sự kiện',['Có nhiều mạch sự kiện đan xen','Không có sự kiện nào','Chỉ có đối thoại']],
  ['Mâu thuẫn trào phúng trong tác phẩm thường là mâu thuẫn giữa những gì?','Giữa cái bên ngoài tốt đẹp và bản chất bên trong xấu xa, lố bịch',['Giữa hai người bạn thân','Giữa mùa xuân và mùa hạ','Giữa thơ và văn xuôi']]]);
const sound8 = classify('Từ tượng hình, từ tượng thanh', w=>`Từ <b>«${w}»</b> là từ gì?`, [
  ['từ tượng hình',['lom khom','khẳng khiu','lênh khênh','rón rén','ngoằn ngoèo','lấp lánh','mấp mô','thướt tha','lững thững','xộc xệch','chót vót','liêu xiêu']],
  ['từ tượng thanh',['róc rách','ầm ầm','lách tách','rì rào','khúc khích','ư ử','tí tách','ào ào','sột soạt','thình thịch','lộp độp','xào xạc']]]);
const para8 = classify('Kiểu đoạn văn', s=>`<span style="font-size:.85em;font-weight:600">${s}</span><br><small>Đoạn văn được tổ chức theo kiểu nào?</small>`, [
  ['đoạn văn diễn dịch (câu chủ đề ở đầu đoạn)',['Đọc sách đem lại nhiều lợi ích. Sách mở rộng hiểu biết. Sách bồi dưỡng tâm hồn. Sách còn giúp ta rèn cách diễn đạt.','Mùa thu ở quê tôi rất đẹp. Trời xanh và cao. Gió heo may se lạnh. Hương cốm thoảng trên những con đường làng.','Bạn Minh là người chu đáo. Bạn luôn nhớ sinh nhật mọi người. Bạn nhường chỗ cho em nhỏ. Bạn chép bài giúp bạn ốm.','Thể thao rất tốt cho sức khoẻ. Chạy bộ giúp tim khoẻ. Bơi lội giúp cơ thể dẻo dai. Chơi bóng rèn sự nhanh nhẹn.']],
  ['đoạn văn quy nạp (câu chủ đề ở cuối đoạn)',['Sách mở rộng hiểu biết. Sách bồi dưỡng tâm hồn. Sách giúp ta rèn cách diễn đạt. Vì vậy, đọc sách đem lại rất nhiều lợi ích.','Trời xanh và cao. Gió heo may se lạnh. Hương cốm thoảng trên đường làng. Mùa thu quê tôi đẹp như thế đấy.','Rác nhựa trôi đầy sông. Khói xe phủ kín phố. Rừng bị chặt phá từng ngày. Tất cả cho thấy môi trường đang kêu cứu.','Bạn ấy đến sớm quét lớp. Bạn ấy giảng bài cho bạn yếu. Bạn ấy chưa bao giờ nói dối. Bởi thế, cả lớp đều quý bạn ấy.']],
  ['đoạn văn song song (không có câu chủ đề)',['Buổi sáng, sân trường rộn tiếng cười. Buổi trưa, hàng phượng đứng im trong nắng. Buổi chiều, tiếng trống tan học vang lên.','Mẹ nhóm bếp nấu cơm. Bố sửa lại cái hàng rào. Chị quét sân. Em bé chơi với chú mèo.','Ngoài đồng, lúa đang trổ bông. Bên sông, mấy chiếc thuyền nằm nghỉ. Trên đê, lũ trẻ thả diều.','Hoa mai nở vàng ở phương Nam. Hoa đào khoe sắc ở phương Bắc. Hoa ban trắng núi rừng Tây Bắc.']]]);
const isol8 = classify('Thành phần biệt lập', s=>`${s}<br><small>Phần in đậm là thành phần biệt lập nào?</small>`, [
  ['thành phần tình thái',['<b>Có lẽ</b> trời sắp mưa.','<b>Chắc chắn</b> bạn ấy sẽ đến.','<b>Hình như</b> em quên mang sách.','<b>Dường như</b> mùa thu đã về.','<b>Theo tôi</b>, ta nên đi sớm.']],
  ['thành phần cảm thán',['<b>Ôi</b>, bông hoa đẹp quá!','<b>Trời ơi</b>, chỉ còn năm phút nữa!','<b>Chao ôi</b>, cảnh biển thật hùng vĩ!','<b>Than ôi</b>, mùa hè đã hết thật rồi!','<b>Ồ</b>, bạn đến rồi à!']],
  ['thành phần gọi – đáp',['<b>Lan ơi</b>, đi học thôi!','<b>Thưa cô</b>, em xin phép vào lớp.','<b>Này</b>, cậu cầm giúp tớ quyển vở.','<b>Vâng</b>, con sẽ về sớm ạ.','<b>Các em ơi</b>, trật tự nào!']],
  ['thành phần chêm xen (phụ chú)',['Bạn Nam <b>(lớp trưởng lớp tôi)</b> học rất giỏi.','Hà Nội – <b>thủ đô của nước ta</b> – có nhiều hồ đẹp.','Cậu bé nhút nhát ấy <b>(có ai ngờ)</b> lại đoạt giải nhất.','Bác Tư, <b>người trồng cây gạo đầu làng</b>, năm nay đã tám mươi.','Quyển sách này <b>(tôi mới mua hôm qua)</b> rất hay.']]]);
const rhet8 = classify('Đảo ngữ, câu hỏi tu từ', s=>`${s}<br><small>Câu dùng biện pháp tu từ nào?</small>`, [
  ['đảo ngữ',['Lom khom dưới núi, tiều vài chú.','Xanh om cổ thụ tròn xoe tán.','Đẹp biết bao những cánh đồng quê mẹ!','Thấp thoáng sau luỹ tre những mái nhà ngói đỏ.','Lác đác bên sông, chợ mấy nhà.','Rực rỡ trên cành những chùm phượng đỏ.']],
  ['câu hỏi tu từ',['Mẹ không thương con thì còn thương ai?','Ai mà chẳng yêu quê hương mình?','Chẳng lẽ ta lại bỏ cuộc giữa chừng sao?','Có ai lớn lên mà không cần đến thầy cô?','Trời đẹp thế này, sao nỡ ngồi trong nhà?','Thời gian trôi đi rồi, có bao giờ trở lại?']]]);
const impl8 = bank('Nghĩa tường minh, hàm ẩn; biệt ngữ, từ ngữ địa phương', [
  ['Nghĩa tường minh là gì?','Phần thông báo được diễn đạt trực tiếp bằng từ ngữ trong câu',['Phần nghĩa phải suy ra','Nghĩa của từ địa phương','Nghĩa trong từ điển Hán Việt']],
  ['Nghĩa hàm ẩn là gì?','Phần thông báo không nói ra trực tiếp, người nghe phải suy ra',['Phần nghĩa nói thẳng trong câu','Nghĩa của từ tượng thanh','Nghĩa gốc của từ']],
  ['Bạn rủ đi chơi, em đáp: "Mai tớ kiểm tra Toán rồi." Nghĩa hàm ẩn của câu trả lời là gì?','Tớ không đi được vì phải ôn bài',['Tớ rất thích môn Toán','Mai được nghỉ học','Tớ sẽ đi chơi ngay']],
  ['Mẹ nhìn đồng hồ và nói: "Mười giờ đêm rồi đấy con." Mẹ muốn nhắc điều gì?','Con nên đi ngủ',['Con hãy xem đồng hồ giúp mẹ','Đồng hồ bị hỏng','Trời sắp sáng']],
  ['Biệt ngữ xã hội là gì?','Từ ngữ chỉ dùng trong một nhóm xã hội nhất định',['Từ ngữ cả nước đều dùng','Từ mượn tiếng nước ngoài','Từ chỉ có trong thơ cổ']],
  ['Từ ngữ địa phương là gì?','Từ ngữ chỉ dùng ở một hoặc một số vùng nhất định',['Từ ngữ dùng trong cả nước','Từ ngữ của giới trẻ trên mạng','Từ ngữ khoa học']],
  ['Từ "má" (miền Nam) cùng nghĩa với từ toàn dân nào?','mẹ',['bà','chị','cô']],
  ['Từ "heo" (miền Nam) cùng nghĩa với từ nào?','lợn',['gà','chó','bò']],
  ['Từ "mô" trong câu "Anh đi mô rứa?" nghĩa là gì?','đâu',['gì','ai','sao']],
  ['Từ "trái thơm" (miền Nam) chỉ quả gì?','quả dứa',['quả na','quả ổi','quả cam']],
  ['Khi viết đơn hoặc bài văn nghị luận, em nên dùng từ ngữ thế nào?','Dùng từ ngữ toàn dân, tránh lạm dụng biệt ngữ và từ địa phương',['Dùng thật nhiều biệt ngữ cho vui','Viết tắt như nhắn tin','Chỉ dùng từ địa phương']],
  ['"Chiếc lá vàng rơi." và "Chiếc lá vàng lìa cành." – từ "lìa" gợi thêm sắc thái gì?','Sự chia lìa, tiếc nuối',['Sự vui tươi','Sự nhanh nhẹn','Sự ồn ào']]]);
const neg8 = classify('Câu khẳng định, câu phủ định', s=>`<b>${s}</b><br><small>Đây là câu khẳng định hay câu phủ định?</small>`, [
  ['câu khẳng định',['Hôm nay trời nắng đẹp.','Em đã làm xong bài tập.','Bạn Lan hát rất hay.','Mẹ vừa đi chợ về.','Ngoài sân có hai con chim sẻ.','Cả lớp đều đồng ý.']],
  ['câu phủ định',['Em chưa làm xong bài tập.','Hôm nay trời không mưa.','Bạn ấy chẳng nói gì cả.','Đây không phải là sách của tôi.','Tôi chưa từng đến Huế.','Làm gì có chuyện đó!']]]);
const write8 = bank('Viết: kể chuyến đi, phân tích tác phẩm, nghị luận, thuyết minh, kiến nghị', [
  ['Bài văn kể lại một chuyến đi hoặc một hoạt động xã hội nên kết hợp những yếu tố nào?','Kể, miêu tả và biểu cảm',['Chỉ liệt kê giờ giấc','Chỉ chép lại lời người khác','Chỉ nêu số liệu']],
  ['Khi phân tích một bài thơ, em cần làm rõ điều gì?','Nội dung, chủ đề và những nét đặc sắc về nghệ thuật',['Chỉ chép lại cả bài thơ','Chỉ kể tiểu sử tác giả','Chỉ đếm số chữ']],
  ['Mở bài của bài văn nghị luận về một vấn đề đời sống cần có gì?','Nêu vấn đề cần bàn luận',['Kể hết các dẫn chứng','Lời cảm ơn người đọc','Danh sách tài liệu']],
  ['Bài văn thuyết minh giải thích một hiện tượng tự nhiên cần đảm bảo điều gì?','Thông tin chính xác, khách quan, trình bày rõ ràng',['Tưởng tượng thật bay bổng','Viết bằng thơ lục bát','Kể theo cảm xúc cá nhân']],
  ['Văn bản kiến nghị dùng để làm gì?','Trình bày ý kiến, nguyện vọng về một vấn đề cần giải quyết gửi đến người có thẩm quyền',['Kể một câu chuyện cười','Tả một cảnh đẹp','Giới thiệu một cuốn sách']],
  ['Khi viết bài giới thiệu một cuốn sách, em nên nêu gì?','Tên sách, tác giả, nội dung chính và điểm đặc sắc',['Chỉ nêu giá tiền','Chép lại toàn bộ sách','Chỉ tả bìa sách']],
  ['Khi dùng ý kiến hoặc số liệu của người khác trong bài viết, em cần làm gì?','Ghi rõ nguồn trích dẫn',['Coi như của mình','Sửa số liệu cho đẹp','Không cần nhắc đến']],
  ['Trước khi nộp bài viết, bước nào không nên bỏ qua?','Đọc lại, sửa lỗi chính tả, dùng từ và đặt câu',['Viết thêm cho thật dài','Xoá phần kết bài','Đổi sang chữ in hoa']],
  ['Khi thảo luận nhóm, gặp ý kiến khác mình, em nên làm gì?','Lắng nghe, tôn trọng và phản hồi bằng lí lẽ',['Ngắt lời ngay','Im lặng bỏ về','Chê bai người nói']],
  ['Đoạn văn ghi lại cảm nghĩ về một bài thơ nên bắt đầu bằng gì?','Giới thiệu bài thơ, tác giả và cảm nghĩ chung',['Một câu hỏi không liên quan','Lời chào tạm biệt','Danh sách các bài thơ khác']]]);
const VIET8_X = [doc8, doc8, doc8, genre8, genre8, sound8, sound8, para8, para8, isol8, isol8, rhet8, rhet8, impl8, impl8, neg8, write8, write8];
/* NGỮ VĂN LỚP 9 bổ sung (CT 2018): đọc hiểu, đặc điểm thể loại (truyện truyền kì, truyện thơ Nôm, thơ song thất lục bát, thơ tám chữ, bi kịch, truyện trinh thám, nghị luận, văn bản thông tin),
   cách dẫn trực tiếp – gián tiếp, câu đơn – câu ghép, câu rút gọn – câu đặc biệt, chơi chữ – điệp thanh – điệp vần – điển tích điển cố,
   nghĩa mới của từ – từ mượn – chữ Nôm – chữ Quốc ngữ, viết. */
const DOC9 = [
  ['Người thiếu phụ ôm con đứng trên bến sông. Chồng nàng đi lính đã ba năm, không một lá thư. Đêm đêm, nàng chỉ cái bóng mình trên vách mà bảo con: "Cha con đấy." Nàng đâu ngờ, chính cái bóng ấy sau này lại gây nên nỗi oan của đời mình.','Chi tiết "cái bóng" có vai trò gì trong câu chuyện?','Vừa thể hiện tình thương con, nỗi nhớ chồng, vừa là đầu mối gây ra nỗi oan',['Chỉ để tả cảnh ban đêm','Cho thấy người vợ không thương con','Không có vai trò gì']],
  ['Viên thanh tra cúi xuống bậu cửa sổ. Lớp bụi phủ đều, chỉ riêng một góc sạch bong. Ông mỉm cười: "Kẻ trộm không vào bằng cửa chính. Và hắn thuận tay trái." Cả phòng ngơ ngác nhìn ông.','Đoạn văn mang đặc điểm của thể loại nào?','Truyện trinh thám: có vụ án, manh mối và người điều tra suy luận',['Truyện truyền kì','Bi kịch','Thơ song thất lục bát']],
  ['Mỗi ngày, một người dùng điện thoại trung bình chạm vào màn hình hơn hai nghìn lần. Chúng ta mở máy không phải vì cần, mà vì quen tay. Muốn làm chủ thời gian, trước hết phải làm chủ ngón tay cái của mình.','Người viết muốn thuyết phục điều gì?','Cần dùng điện thoại có chủ đích, đừng để thói quen điều khiển',['Nên vứt bỏ điện thoại','Chạm màn hình càng nhiều càng tốt','Điện thoại không ảnh hưởng gì đến thời gian']],
  ['Nhà vua đứng giữa toà lâu đài nguy nga do mình sai dựng nên. Ngoài kia, dân chúng đói khổ đang nổi dậy. Ông yêu cái đẹp, nhưng cái đẹp ấy xây bằng mồ hôi và nước mắt của muôn người. Lửa bốc lên. Ông không chạy.','Xung đột chính trong đoạn kịch là gì?','Xung đột giữa khát vọng nghệ thuật của một người và lợi ích, đời sống của nhân dân',['Xung đột giữa hai anh em ruột','Xung đột giữa hai nước láng giềng','Không có xung đột nào']],
  ['Bà kể rằng ngày xưa cả làng chỉ có một cái giếng. Chiều chiều, người ta ra gánh nước, chuyện trò rôm rả. Bây giờ nhà nào cũng có vòi nước riêng. Nước tiện hơn, nhưng tiếng cười bên giếng thì đã vắng.','Người viết nuối tiếc điều gì?','Sự gắn bó, gần gũi giữa người với người trong làng',['Việc phải đi gánh nước vất vả','Nước giếng ngọt hơn nước máy','Làng thiếu nước sạch']],
  ['Rừng ngập mặn được ví như bức tường xanh ven biển. Bộ rễ chằng chịt giữ đất, cản sóng, giảm sức tàn phá của bão. Đây còn là nơi sinh sản của tôm, cua, cá. Mất rừng ngập mặn, vùng ven biển mất đi tấm lá chắn tự nhiên.','Thông tin chính của đoạn văn là gì?','Vai trò bảo vệ bờ biển và nuôi dưỡng sinh vật của rừng ngập mặn',['Cách nấu các món từ tôm, cua','Lịch sử hình thành các cơn bão','Cách xây tường bê tông chắn sóng']],
  ['Cậu học trò nghèo đi bộ mười cây số mỗi ngày đến trường. Đôi dép mòn vẹt, nhưng quyển vở lúc nào cũng phẳng phiu. Có người hỏi sao không nghỉ học đi làm, cậu đáp: "Cháu đang đi làm đấy ạ. Cháu làm cho ngày mai."','Câu trả lời của cậu bé cho thấy điều gì?','Cậu coi việc học là cách xây dựng tương lai và rất quyết tâm',['Cậu muốn nghỉ học','Cậu không hiểu câu hỏi','Cậu đang đi làm thuê']],
  ['Thuở trước, chàng thư sinh trên đường đi thi gặp cướp giữa đường. Chẳng nề hiểm nguy, chàng bẻ cây làm gậy, xông vào cứu người bị nạn. Xong việc, chàng từ chối mọi lễ tạ, nói rằng thấy việc nghĩa mà không làm thì chẳng đáng mặt anh hùng.','Nhân vật chàng thư sinh hiện lên với phẩm chất gì?','Dũng cảm, trọng nghĩa, không màng đền ơn',['Nhút nhát, sợ hãi','Tham của cải','Thờ ơ với người gặp nạn']],
];
const doc9 = () => { const [t,q,a,w]=pick(DOC9);
  return {topic:'Đọc hiểu', q:`<span style="font-size:.85em;font-weight:600">${t.replace(/\n/g,'<br>')}</span><br><b>${q}</b>`, a, opts:[a,...w]}; };
const genre9 = bank('Đặc điểm thể loại lớp 9', [
  ['Truyện truyền kì là loại truyện thế nào?','Truyện văn xuôi trung đại có yếu tố kì ảo đan xen với hiện thực',['Truyện cười dân gian','Truyện kể về tương lai','Truyện chỉ có đối thoại']],
  ['Truyện thơ Nôm là gì?','Truyện kể bằng thơ, viết bằng chữ Nôm, thường theo thể lục bát',['Truyện viết bằng tiếng Pháp','Truyện văn xuôi hiện đại','Truyện tranh']],
  ['"Truyện Kiều" của Nguyễn Du được viết theo thể thơ nào?','Lục bát',['Song thất lục bát','Thất ngôn bát cú','Thơ tự do']],
  ['Một khổ thơ song thất lục bát gồm những câu nào?','Hai câu 7 chữ, rồi một câu 6 chữ và một câu 8 chữ',['Bốn câu 7 chữ','Hai câu 6 chữ, hai câu 8 chữ','Tám câu 7 chữ']],
  ['Thơ tám chữ là thể thơ thế nào?','Mỗi dòng có tám chữ, ngắt nhịp và gieo vần linh hoạt',['Mỗi bài có tám dòng','Mỗi khổ có tám chữ','Chỉ có tám bài']],
  ['Bi kịch là thể loại kịch thế nào?','Thể hiện xung đột gay gắt không thể hoà giải, nhân vật chính thường thất bại hoặc hi sinh',['Dùng tiếng cười chế giễu thói xấu','Kể chuyện loài vật','Chỉ có nhân vật trẻ em']],
  ['Truyện trinh thám thường xoay quanh điều gì?','Một vụ án bí ẩn và quá trình điều tra, suy luận để tìm ra sự thật',['Tình yêu quê hương','Cuộc sống loài vật','Phong tục ngày Tết']],
  ['Trong truyện, lời đối thoại là gì?','Lời các nhân vật nói với nhau',['Lời nhân vật tự nói với mình trong ý nghĩ','Lời người kể chuyện tả cảnh','Lời đề từ']],
  ['Lời độc thoại nội tâm là gì?','Lời nhân vật nói với chính mình, diễn ra trong suy nghĩ',['Lời hai nhân vật trao đổi','Lời người dẫn chương trình','Lời chú thích của nhà xuất bản']],
  ['Bút pháp ước lệ tượng trưng trong thơ trung đại là gì?','Dùng hình ảnh thiên nhiên đẹp, cao quý để gợi tả vẻ đẹp con người',['Tả thật chi tiết như ảnh chụp','Chỉ dùng số liệu','Không dùng hình ảnh']],
  ['Bút pháp tả cảnh ngụ tình là gì?','Mượn cảnh vật để gửi gắm tâm trạng của nhân vật',['Chỉ tả cảnh, không có cảm xúc','Chỉ kể việc','Chỉ nêu ý kiến']],
  ['Trong văn nghị luận, vì sao cần nêu và bác bỏ ý kiến trái chiều?','Để lập luận chặt chẽ, toàn diện và thuyết phục hơn',['Để bài viết dài hơn','Để chê người khác','Để đổi chủ đề']],
  ['Văn bản giới thiệu một danh lam thắng cảnh hoặc di tích lịch sử thuộc loại văn bản nào?','Văn bản thông tin',['Truyện truyền kì','Bi kịch','Thơ tám chữ']],
  ['Bài phỏng vấn thường được trình bày dưới hình thức nào?','Hỏi – đáp giữa người phỏng vấn và người được phỏng vấn',['Một bài thơ lục bát','Một bảng số liệu','Một vở kịch nhiều hồi']]]);
const quote9 = classify('Cách dẫn trực tiếp, cách dẫn gián tiếp', s=>`${s}<br><small>Câu dùng cách dẫn nào?</small>`, [
  ['cách dẫn trực tiếp',['Mẹ dặn: "Con nhớ mang áo mưa nhé."','Bác Hồ dạy: "Có tài mà không có đức là người vô dụng."','Bạn Lan reo lên: "Tớ được điểm mười rồi!"','Cô giáo hỏi: "Ai xung phong lên bảng?"','Ông bà ta có câu: "Uống nước nhớ nguồn."','Em tự nhủ: "Mình phải cố gắng hơn."']],
  ['cách dẫn gián tiếp',['Mẹ dặn tôi nhớ mang áo mưa.','Cô giáo khuyên chúng em nên đọc sách mỗi ngày.','Bạn Lan khoe rằng bạn ấy được điểm mười.','Bố bảo là cuối tuần cả nhà sẽ về quê.','Bác sĩ nói rằng bà cần nghỉ ngơi nhiều hơn.','Thầy nhắc cả lớp nộp bài đúng hạn.']]]);
const compound9 = classify('Câu đơn, câu ghép', s=>`<b>${s}</b><br><small>Đây là câu đơn hay câu ghép?</small>`, [
  ['câu đơn',['Chim hót líu lo trên cành.','Sáng nay, em đi học rất sớm.','Những bông hoa cúc vàng nở rộ trong vườn.','Bạn Minh và bạn Lan đang đọc sách.','Mùa xuân đã về trên khắp bản làng.','Dòng sông quê em hiền hoà chảy.']],
  ['câu ghép',['Trời mưa to nên đường ngập nước.','Mẹ nấu cơm, bố tưới cây.','Vì em chăm học nên em tiến bộ nhanh.','Gió càng to, lửa càng bốc cao.','Tuy nhà xa nhưng bạn ấy chưa bao giờ đi muộn.','Nếu trời nắng thì chúng em sẽ đi cắm trại.','Mây tan và mặt trời ló ra.']]]);
const short9 = classify('Câu rút gọn, câu đặc biệt', s=>`${s}<br><small>Câu in đậm là câu gì?</small>`, [
  ['câu rút gọn',['– Bao giờ cậu về quê? – <b>Ngày mai.</b>','– Ai trực nhật hôm nay? – <b>Bạn Nam.</b>','<b>Học ăn, học nói, học gói, học mở.</b>','– Cậu thích môn gì nhất? – <b>Môn Văn.</b>','<b>Ăn quả nhớ kẻ trồng cây.</b>','– Con làm bài xong chưa? – <b>Xong rồi ạ.</b>']],
  ['câu đặc biệt',['<b>Mưa.</b> Cả con phố ướt sũng.','<b>Một buổi chiều cuối thu.</b> Lá vàng rơi đầy lối ngõ.','<b>Ôi!</b> Em không tin vào mắt mình nữa.','<b>Tiếng trống.</b> Cả sân trường ùa ra.','<b>Mùa hè năm ấy.</b> Chúng tôi chia tay mái trường.','<b>Trời ơi!</b> Cả cánh đồng hoa nở vàng rực.']]]);
const pun9 = bank('Chơi chữ, điệp thanh, điệp vần, điển tích, điển cố', [
  ['Chơi chữ là biện pháp tu từ thế nào?','Lợi dụng đặc sắc về âm, về nghĩa của từ để tạo sắc thái dí dỏm, hài hước',['Lặp lại một từ nhiều lần','Gọi tên sự vật bằng tên sự vật khác có nét tương đồng','Nói quá sự thật']],
  ['Câu đố "Con ngựa đá con ngựa đá" chơi chữ dựa vào hiện tượng gì?','Từ đồng âm ("đá" là hành động và "đá" là chất liệu)',['Từ trái nghĩa','Nói lái','Điệp vần']],
  ['Trong câu ca dao có bà già hỏi thầy bói "lợi chăng", thầy đáp "lợi thì có lợi nhưng răng không còn", từ "lợi" được chơi chữ theo cách nào?','Dùng từ đồng âm: "lợi" là lợi ích và "lợi" là phần thịt bao quanh chân răng',['Dùng từ trái nghĩa','Dùng cách nói lái','Dùng từ láy']],
  ['Cách nói "cá đối – cối đá", "mèo cái – mái kèo" là kiểu chơi chữ nào?','Nói lái',['Dùng từ đồng âm','Dùng từ trái nghĩa','Điệp thanh']],
  ['Điệp thanh là biện pháp tu từ thế nào?','Lặp lại thanh điệu (thường cùng thanh bằng hoặc thanh trắc) để tạo nhạc tính',['Lặp lại cả câu thơ','Lặp lại dấu câu','Lặp lại tên tác giả']],
  ['Điệp vần là biện pháp tu từ thế nào?','Lặp lại những tiếng có phần vần giống nhau để tăng sức biểu cảm và nhạc tính',['Lặp lại thanh điệu','Lặp lại số chữ trong dòng','Lặp lại nhan đề']],
  ['Điển tích, điển cố là gì?','Câu chuyện, sự việc hoặc câu chữ trong sách xưa được dẫn lại một cách cô đúc',['Từ mới xuất hiện gần đây','Từ ngữ địa phương','Tiếng lóng của giới trẻ']],
  ['Dùng điển tích, điển cố có tác dụng gì?','Làm lời văn hàm súc, trang nhã, giàu sức gợi',['Làm câu văn dài dòng','Làm sai nghĩa của câu','Thay cho dấu câu']],
  ['Thành ngữ "nằm gai nếm mật" bắt nguồn từ điển tích, có nghĩa là gì?','Chịu đựng gian khổ để nuôi chí lớn',['Ăn uống sung sướng','Ngủ quên trong rừng','Thích đồ ngọt']],
  ['Câu "Bà Ba béo bán bánh bèo bên bờ biển" tạo ấn tượng nhờ đâu?','Lặp lại phụ âm đầu "b" (điệp âm)',['Dùng từ trái nghĩa','Dùng điển cố','Dùng câu hỏi tu từ']]]);
const word9 = bank('Nghĩa mới của từ, từ mượn, chữ Nôm, chữ Quốc ngữ', [
  ['Từ "chuột" trong "con chuột máy tính" là ví dụ về hiện tượng gì?','Từ ngữ có thêm nghĩa mới',['Từ địa phương','Từ tượng thanh','Điển cố']],
  ['Từ "lướt" trong "lướt mạng" được dùng theo nghĩa nào?','Nghĩa mới, chuyển từ nghĩa gốc "di chuyển nhanh trên bề mặt"',['Nghĩa gốc','Nghĩa của từ Hán Việt','Không có nghĩa']],
  ['Từ nào là từ mượn tiếng Anh?','in-tơ-nét (Internet)',['giang sơn','quốc gia','bàn ghế']],
  ['Từ nào là từ mượn tiếng Pháp?','xà phòng',['máy tính','sơn hà','học tập']],
  ['Vì sao tiếng Việt mượn từ của ngôn ngữ khác?','Để gọi tên những sự vật, khái niệm mới mà tiếng Việt chưa có từ thích hợp',['Vì tiếng Việt nghèo nàn','Để câu văn khó hiểu hơn','Vì bắt buộc']],
  ['Khi dùng từ mượn, cần lưu ý điều gì?','Không lạm dụng, chỉ dùng khi thật sự cần thiết',['Dùng càng nhiều càng tốt','Thay hết từ thuần Việt','Viết sai chính tả cho lạ']],
  ['Chữ Nôm là gì?','Chữ viết do người Việt sáng tạo dựa trên chữ Hán để ghi tiếng Việt',['Chữ cái La-tinh ghi âm tiếng Việt','Chữ viết của người Pháp','Chữ tượng hình Ai Cập']],
  ['Chữ Quốc ngữ là gì?','Chữ viết dùng chữ cái La-tinh để ghi âm tiếng Việt',['Chữ Hán dùng ở Việt Nam','Chữ Nôm cải tiến','Chữ Phạn']],
  ['Tác phẩm nào được viết bằng chữ Nôm?','Truyện Kiều (Nguyễn Du)',['Tắt đèn (Ngô Tất Tố)','Lão Hạc (Nam Cao)','Lặng lẽ Sa Pa (Nguyễn Thành Long)']],
  ['Yếu tố Hán Việt "quốc" trong "quốc gia, quốc kì" có nghĩa là gì?','nước',['nhà','vua','cờ']],
  ['Yếu tố Hán Việt "thiên" trong "thiên nhiên, thiên tai" có nghĩa là gì?','trời',['nghìn','dời đi','nghiêng']],
  ['Ngôn ngữ phát triển theo những cách chủ yếu nào?','Tạo từ ngữ mới, thêm nghĩa mới cho từ và mượn từ ngữ của tiếng nước ngoài',['Bỏ hết từ cũ','Chỉ mượn tiếng nước ngoài','Không bao giờ thay đổi']]]);
const write9 = bank('Viết: nghị luận xã hội, phân tích tác phẩm, thuyết minh, quảng cáo', [
  ['Bài nghị luận về một vấn đề cần giải quyết trong đời sống của học sinh nên có gì?','Nêu vấn đề, phân tích nguyên nhân, tác hại và đề xuất giải pháp khả thi',['Chỉ kể một câu chuyện vui','Chỉ chép số liệu','Chỉ nêu cảm xúc']],
  ['Khi phân tích một tác phẩm truyện, cần làm rõ những gì?','Chủ đề, nhân vật, tình huống và những nét đặc sắc về nghệ thuật',['Chỉ tóm tắt cốt truyện','Chỉ nêu tên tác giả','Chỉ đếm số trang']],
  ['Bài văn thuyết minh về một danh lam thắng cảnh cần có những thông tin nào?','Vị trí, lịch sử, đặc điểm nổi bật và giá trị của thắng cảnh',['Chỉ cảm xúc của người viết','Chỉ giá vé','Chỉ danh sách món ăn']],
  ['Văn bản quảng cáo cần đạt yêu cầu nào?','Ngắn gọn, hấp dẫn, trung thực về sản phẩm hoặc hoạt động',['Nói quá sự thật','Càng dài càng tốt','Không cần tên sản phẩm']],
  ['Khi viết truyện kể sáng tạo, điều gì làm truyện hấp dẫn?','Tình huống bất ngờ, nhân vật có cá tính, chi tiết chọn lọc',['Liệt kê sự việc theo giờ','Không có nhân vật','Chép lại truyện có sẵn']],
  ['Dùng sơ đồ, bảng biểu, hình ảnh trong bài thuyết minh có tác dụng gì?','Giúp thông tin trực quan, dễ hiểu hơn',['Để trang trí cho đẹp','Để thay toàn bộ lời văn','Không có tác dụng']],
  ['Đạo văn là gì?','Lấy bài viết, ý tưởng của người khác làm của mình mà không ghi nguồn',['Viết văn về đạo đức','Trích dẫn có ghi nguồn','Tham khảo ý kiến thầy cô']],
  ['Trong bài nghị luận, câu chủ đề của đoạn văn có vai trò gì?','Nêu ý chính của cả đoạn',['Kể một ví dụ','Chào người đọc','Kết thúc bài viết']],
  ['Khi trình bày ý kiến trước lớp về một vấn đề có tính thời sự, em nên làm gì?','Nêu rõ quan điểm, có lí lẽ, bằng chứng và sẵn sàng trao đổi lại',['Đọc thật nhanh cho xong','Chỉ nhìn vào giấy','Không trả lời câu hỏi']],
  ['Kết bài của bài văn phân tích một đoạn thơ nên làm gì?','Khẳng định giá trị của đoạn thơ và nêu cảm nghĩ của người viết',['Mở ra một đề tài khác hẳn','Chép lại đoạn thơ','Kể tiểu sử tác giả thật dài']]]);
const VIET9_X = [doc9, doc9, doc9, genre9, genre9, quote9, quote9, compound9, compound9, short9, short9, pun9, pun9, word9, word9, write9, write9];
/* NGỮ VĂN LỚP 10 bổ sung (CT 2018): đọc hiểu, đặc điểm thể loại (thần thoại, sử thi, thơ Đường luật, thơ hai-cư, chèo, tuồng, truyện, nghị luận, văn bản thông tin),
   lỗi dùng từ và trật tự từ, chêm xen – liệt kê, trích dẫn – cước chú – phương tiện phi ngôn ngữ, tác giả Nguyễn Trãi và văn học trung đại, viết – nói và nghe. */
const DOC10 = [
  ['Thuở ấy chưa có trời đất, chỉ là một vùng hỗn độn tối tăm. Bỗng xuất hiện một vị thần khổng lồ. Thần đội trời lên cao, đào đất đắp thành cột chống. Khi trời đã cao và khô, thần phá cột đi, ném đất đá khắp nơi thành núi, thành đảo.','Đoạn truyện thuộc thể loại nào và nhằm giải thích điều gì?','Thần thoại, giải thích sự hình thành trời đất, núi non',['Truyện cười, phê phán thói lười','Truyện ngụ ngôn, khuyên chăm học','Truyện trinh thám, tìm thủ phạm']],
  ['Người tù trưởng trẻ bước ra giữa bãi. Chàng vung khiên, một bước vượt qua con suối, hai bước đã lên đỉnh đồi. Mỗi lần khiên vung lên, gió nổi như bão, cây rừng nghiêng ngả. Cả buôn làng kéo đến xem, đông như đàn ong về tổ.','Hình ảnh người anh hùng trong đoạn văn được xây dựng bằng thủ pháp nào?','Phóng đại, so sánh để tôn vinh sức mạnh phi thường',['Tả thực tỉ mỉ từng chi tiết đời thường','Châm biếm, giễu cợt','Nói giảm nói tránh']],
  ['Một chiếc lá rụng. Rồi lại một chiếc nữa. Người thợ già dừng tay, nhìn ra khoảng sân vắng. Cả đời ông đã làm ra bao nhiêu chiếc trống cho hội làng, mà giờ chẳng còn đứa trẻ nào đến xin học nghề.','Tâm trạng của người thợ già là gì?','Buồn, tiếc nuối vì nghề truyền thống thiếu người kế tục',['Vui vì sắp được nghỉ ngơi','Tức giận với lũ trẻ','Hồi hộp chờ hội làng']],
  ['Theo báo cáo, mỗi năm thế giới thải ra hàng trăm triệu tấn rác nhựa, trong đó một phần đáng kể trôi ra đại dương. Hạt vi nhựa đã được tìm thấy trong muối ăn, nước uống và cả trong cơ thể người. Giảm nhựa dùng một lần là việc mỗi người có thể bắt đầu ngay hôm nay.','Mục đích chính của đoạn văn là gì?','Cung cấp thông tin về ô nhiễm nhựa và kêu gọi hành động',['Kể một câu chuyện cổ','Miêu tả vẻ đẹp đại dương','Quảng cáo muối ăn']],
  ['Có người bảo: tuổi trẻ thì cứ vui chơi, việc lớn để sau. Nhưng chính những năm tháng này mới là lúc trí nhớ tốt nhất, sức khoẻ dồi dào nhất. Bỏ lỡ nó, sau này có muốn học cũng khó bằng. Tuổi trẻ không phải để chờ đợi, mà để bắt đầu.','Người viết dùng cách lập luận nào?','Nêu ý kiến trái chiều rồi bác bỏ bằng lí lẽ',['Chỉ kể chuyện','Chỉ miêu tả','Liệt kê số liệu không bình luận']],
  ['Ao cũ. Con ếch nhảy vào. Vang tiếng nước. Chỉ ba dòng ngắn mà mở ra cả một khoảnh khắc tĩnh lặng: cái ao lâu đời, một chuyển động nhỏ, và âm thanh làm nổi bật sự im ắng xung quanh.','Đoạn văn đang nói về đặc điểm của thể thơ nào?','Thơ hai-cư: rất ngắn, gợi nhiều hơn tả, nắm bắt một khoảnh khắc',['Thơ lục bát','Sử thi','Thơ song thất lục bát']],
  ['Cô gái trong vở chèo bước ra, tay cầm quạt, mắt liếc ngang, miệng hát lẳng lơ. Người xem cười ồ. Nhưng đằng sau vẻ lẳng lơ ấy là khát khao rất thật: được yêu và được sống theo ý mình giữa lề thói khắt khe.','Người viết nhìn nhận nhân vật thế nào?','Cảm thông với khát vọng hạnh phúc chính đáng của nhân vật',['Lên án gay gắt','Thờ ơ','Chỉ thấy buồn cười']],
  ['Ông giáo già nghỉ hưu vẫn giữ thói quen dậy từ năm giờ sáng. Không còn giáo án để soạn, ông ra ban công tưới mấy chậu hoa, rồi ngồi chép lại vào sổ tên những học trò cũ mà ông còn nhớ. Mỗi cái tên, ông dừng bút một lúc lâu.','Chi tiết "mỗi cái tên, ông dừng bút một lúc lâu" gợi điều gì?','Tình cảm sâu nặng và nỗi nhớ học trò của người thầy',['Ông bị mỏi tay','Ông quên cách viết chữ','Ông không thích viết']],
];
const doc10 = () => { const [t,q,a,w]=pick(DOC10);
  return {topic:'Đọc hiểu', q:`<span style="font-size:.85em;font-weight:600">${t.replace(/\n/g,'<br>')}</span><br><b>${q}</b>`, a, opts:[a,...w]}; };
const genre10 = bank('Đặc điểm thể loại lớp 10', [
  ['Thần thoại là loại truyện thế nào?','Truyện kể về các vị thần, giải thích nguồn gốc thế giới và con người thời nguyên thuỷ',['Truyện kể về người thật việc thật hiện nay','Truyện cười về thói hư tật xấu','Truyện viễn tưởng về tương lai']],
  ['Sử thi là thể loại thế nào?','Tác phẩm tự sự dài, kể về người anh hùng và những sự kiện lớn của cộng đồng',['Bài thơ ngắn ba dòng','Truyện cười ngắn','Bài nghị luận xã hội']],
  ['"Đăm Săn" là sử thi của dân tộc nào?','Ê-đê',['Mường','Thái','Kinh']],
  ['"Ô-đi-xê" và "I-li-át" là sử thi của nước nào?','Hy Lạp',['Ấn Độ','Ai Cập','Trung Quốc']],
  ['"Ra-ma-ya-na" là sử thi của nước nào?','Ấn Độ',['Hy Lạp','Nhật Bản','Lào']],
  ['Thơ hai-cư có nguồn gốc từ nước nào?','Nhật Bản',['Trung Quốc','Việt Nam','Hàn Quốc']],
  ['Chèo là loại hình nghệ thuật gì?','Sân khấu dân gian kết hợp hát, múa, diễn, phổ biến ở đồng bằng Bắc Bộ',['Một thể thơ Đường luật','Một loại tranh dân gian','Một điệu hò Nam Bộ']],
  ['Tuồng thường khai thác đề tài nào?','Đề tài lịch sử, cung đình hoặc dân gian với lối diễn ước lệ, cách điệu',['Đời sống hiện đại ở thành phố','Khoa học viễn tưởng','Phóng sự điều tra']],
  ['Người kể chuyện ngôi thứ ba là người thế nào?','Ẩn mình, gọi nhân vật bằng tên hoặc "anh ấy, cô ấy…" và có thể biết hết mọi việc',['Xưng "tôi" và là nhân vật trong truyện','Là người đọc','Là tác giả ngoài đời']],
  ['Điểm nhìn trong truyện là gì?','Vị trí quan sát, cảm nhận của người kể chuyện hoặc nhân vật',['Nơi câu chuyện xảy ra','Số trang của truyện','Tên của nhân vật chính']],
  ['Trong thơ, "chủ thể trữ tình" là gì?','Người thể hiện cảm xúc, suy nghĩ trong bài thơ',['Người đọc bài thơ','Nhà xuất bản','Nhân vật phản diện']],
  ['Thơ Đường luật có những yêu cầu nào?','Quy định chặt chẽ về số câu, số chữ, niêm, luật, vần, đối',['Không có quy định nào','Chỉ cần đủ sáu chữ và tám chữ','Phải có lời thoại']],
  ['Văn bản nghị luận dùng yếu tố biểu cảm để làm gì?','Tăng sức thuyết phục, tác động đến tình cảm người đọc',['Thay thế hoàn toàn lí lẽ','Làm rối lập luận','Kéo dài bài viết']],
  ['Bản tin là loại văn bản gì?','Văn bản thông tin đưa tin về sự kiện mới, ngắn gọn, chính xác',['Truyện ngắn','Bài thơ','Kịch bản chèo']]]);
const err10 = classify('Lỗi dùng từ và trật tự từ', s=>`<b>${s}</b><br><small>Câu mắc lỗi gì?</small>`, [
  ['lỗi lặp từ',['Bài thơ của bạn Lan là một bài thơ rất hay vì bài thơ có nhiều hình ảnh.','Truyện Tấm Cám là truyện em thích vì truyện có nhiều chi tiết kì ảo của truyện.','Cuốn sách này là cuốn sách bổ ích nên em đọc cuốn sách nhiều lần.','Nhân vật Thánh Gióng là nhân vật anh hùng, nhân vật ấy đánh giặc.','Bạn Nam học giỏi nên bạn Nam được bạn bè quý bạn Nam.']],
  ['lỗi dùng từ không đúng nghĩa',['Bạn ấy có nhiều yếu điểm cần sửa như lười học, hay nói chuyện riêng.','Chúng em đi thăm quan viện bảo tàng thành phố.','Ông ấy là người rất cứu cánh, luôn giúp mọi người.','Anh ấy rất khẳng khái, lúc nào cũng rụt rè trước đám đông.','Bác bảo vệ làm việc rất bàng quang với công việc được giao.']],
  ['lỗi trật tự từ',['Bạn ấy là học sinh một giỏi của lớp.','Mẹ mua cho em chiếc áo ở chợ bằng len.','Em rất thích những quyển của bố sách.','Bạn Lan hát hay rất trong buổi văn nghệ.','Chúng em hôm qua đã thăm bảo tàng thành phố lịch sử.']]]);
const list10 = classify('Chêm xen, liệt kê', s=>`${s}<br><small>Câu dùng biện pháp nào ở phần in đậm?</small>`, [
  ['chêm xen',['Cô bé <b>(lúc ấy mới lên mười)</b> đã biết nấu cơm giúp mẹ.','Thành phố này – <b>nơi tôi sinh ra</b> – đang đổi thay từng ngày.','Bạn Hùng <b>(người vừa đoạt giải nhất)</b> rất khiêm tốn.','Ông tôi, <b>tôi vẫn nhớ rõ</b>, thường kể chuyện vào buổi tối.','Món quà ấy – <b>dù chỉ là một tấm thiệp</b> – làm tôi xúc động.']],
  ['liệt kê',['Trong vườn có <b>hoa hồng, hoa cúc, hoa lan, hoa huệ</b>.','Chợ quê bán đủ thứ: <b>rau, cá, bánh trái, nón lá</b>.','Bạn ấy giỏi <b>Toán, Văn, Anh và cả thể thao</b>.','Trên bàn bày <b>sách vở, bút thước, lọ mực, hộp màu</b>.','Tuổi thơ tôi gắn với <b>cánh diều, dòng sông, triền đê, luỹ tre</b>.']]]);
const cite10 = bank('Trích dẫn, cước chú, phương tiện phi ngôn ngữ', [
  ['Trích dẫn trực tiếp cần được trình bày thế nào?','Chép nguyên văn, đặt trong dấu ngoặc kép và ghi rõ nguồn',['Diễn đạt lại theo ý mình, không ghi nguồn','Viết in hoa toàn bộ','Bỏ tên tác giả']],
  ['Trích dẫn gián tiếp là gì?','Thuật lại ý của người khác bằng lời của mình, có ghi nguồn',['Chép nguyên văn trong ngoặc kép','Tự nghĩ ra ý rồi gán cho người khác','Chỉ ghi số trang']],
  ['Cước chú là gì?','Lời giải thích, chú thích đặt ở cuối trang cho một từ ngữ hay chi tiết trong văn bản',['Tiêu đề của văn bản','Phần mở bài','Tên nhà xuất bản']],
  ['Dấu ngoặc vuông có ba chấm […] trong một đoạn trích có nghĩa là gì?','Một phần văn bản đã được lược bớt (tỉnh lược)',['Chỗ in bị lỗi','Phần quan trọng nhất','Chỗ cần đọc to']],
  ['Phương tiện giao tiếp phi ngôn ngữ gồm những gì?','Hình ảnh, số liệu, biểu đồ, sơ đồ, cử chỉ, nét mặt…',['Chỉ có từ ngữ','Chỉ có dấu câu','Chỉ có vần điệu']],
  ['Dùng biểu đồ trong văn bản thông tin có tác dụng gì?','Trình bày số liệu trực quan, dễ so sánh',['Trang trí','Thay nhan đề','Kéo dài văn bản']],
  ['Khi thuyết trình, ánh mắt và cử chỉ có vai trò gì?','Hỗ trợ lời nói, tạo sự kết nối với người nghe',['Không có vai trò','Làm người nghe mất tập trung','Thay hoàn toàn lời nói']],
  ['Vì sao cần ghi nguồn khi dùng tài liệu của người khác?','Để tôn trọng quyền sở hữu trí tuệ và giúp người đọc kiểm chứng',['Để bài dài hơn','Vì thói quen','Không cần thiết']],
  ['Danh mục "Tài liệu tham khảo" thường đặt ở đâu trong một báo cáo?','Cuối báo cáo',['Ngay dòng đầu tiên','Giữa phần nội dung','Ở bìa trước']],
  ['Yếu tố Hán Việt "tri" trong "tri thức, tri kỉ" có nghĩa là gì?','biết',['yêu','lớn','nhìn']],
  ['Yếu tố Hán Việt "nhân" trong "nhân dân, nhân loại" có nghĩa là gì?','người',['lòng thương','nguyên do','nhân lên']],
  ['Từ nào dùng đúng trong câu: "Chúng em đi ___ di tích lịch sử"?','tham quan',['thăm quan','tham quang','thăm quang']]]);
const author10 = bank('Nguyễn Trãi và văn học trung đại', [
  ['Nguyễn Trãi có hiệu là gì?','Ức Trai',['Bạch Vân cư sĩ','Thanh Hiên','Tố Như']],
  ['Tác phẩm nào của Nguyễn Trãi được coi là bản tuyên ngôn độc lập thứ hai của dân tộc?','Bình Ngô đại cáo',['Quốc âm thi tập','Ức Trai thi tập','Dư địa chí']],
  ['"Bình Ngô đại cáo" được viết sau thắng lợi của cuộc khởi nghĩa nào?','Khởi nghĩa Lam Sơn chống quân Minh',['Kháng chiến chống quân Nguyên','Khởi nghĩa Tây Sơn','Kháng chiến chống quân Tống']],
  ['Tư tưởng cốt lõi của "Bình Ngô đại cáo" là gì?','Nhân nghĩa gắn với yêu nước, thương dân',['Hưởng nhàn, lánh đời','Ca ngợi thiên nhiên','Tình yêu đôi lứa']],
  ['"Quốc âm thi tập" của Nguyễn Trãi được viết bằng chữ gì?','Chữ Nôm',['Chữ Hán','Chữ Quốc ngữ','Chữ Phạn']],
  ['Nguyễn Trãi được UNESCO vinh danh là gì?','Danh nhân văn hoá thế giới',['Nhà toán học vĩ đại','Nhà thám hiểm','Hoạ sĩ nổi tiếng']],
  ['Bài thơ "Thuật hoài" (Tỏ lòng) của Phạm Ngũ Lão thể hiện điều gì?','Hào khí Đông A và khát vọng lập công của người tráng sĩ thời Trần',['Nỗi buồn chia li','Cảnh đẹp mùa thu','Tình yêu làng quê']],
  ['"Phú sông Bạch Đằng" là tác phẩm của ai?','Trương Hán Siêu',['Nguyễn Trãi','Nguyễn Du','Nguyễn Bỉnh Khiêm']],
  ['Bài thơ "Nhàn" của Nguyễn Bỉnh Khiêm đề cao lối sống nào?','Sống hoà hợp với tự nhiên, xa lánh danh lợi',['Bon chen danh lợi','Hưởng thụ xa hoa','Chinh chiến sa trường']],
  ['"Chuyện chức phán sự đền Tản Viên" thuộc tác phẩm nào của Nguyễn Dữ?','Truyền kì mạn lục',['Lĩnh Nam chích quái','Việt điện u linh','Thượng kinh kí sự']],
  ['Văn học trung đại Việt Nam được viết chủ yếu bằng những loại chữ nào?','Chữ Hán và chữ Nôm',['Chữ Quốc ngữ và chữ Pháp','Chữ Phạn và chữ Khơ-me','Chỉ chữ Quốc ngữ']],
  ['"Hào khí Đông A" là cách gọi tinh thần của thời đại nào?','Thời Trần',['Thời Lý','Thời Lê sơ','Thời Nguyễn']]]);
const write10 = bank('Viết, nói và nghe lớp 10', [
  ['Bài văn nghị luận phân tích, đánh giá một tác phẩm truyện cần làm gì?','Nêu chủ đề, phân tích nội dung và nghệ thuật, đưa ra đánh giá có lí lẽ, dẫn chứng',['Chỉ tóm tắt cốt truyện','Chỉ khen hay','Chép lại tác phẩm']],
  ['Bài luận thuyết phục người khác từ bỏ một thói quen cần có gì?','Nêu rõ thói quen, tác hại, lợi ích khi từ bỏ và lời khuyên cụ thể',['Lời trách mắng','Mệnh lệnh ngắn gọn','Chuyện cười']],
  ['Báo cáo kết quả nghiên cứu về một vấn đề cần đảm bảo điều gì?','Có đề tài rõ, phương pháp, kết quả, kết luận và tài liệu tham khảo',['Chỉ nêu cảm nghĩ','Không cần số liệu','Viết như một bài thơ']],
  ['Bản nội quy hoặc bản hướng dẫn nơi công cộng cần viết thế nào?','Ngắn gọn, rõ ràng, dễ thực hiện, trình bày theo từng mục',['Dài dòng, nhiều hình ảnh ẩn dụ','Dùng nhiều từ địa phương khó hiểu','Không chia mục']],
  ['Bài luận về bản thân nên thể hiện điều gì?','Nét riêng, trải nghiệm và giá trị của người viết một cách chân thực',['Thành tích của người khác','Những điều bịa đặt cho hay','Danh sách điểm số']],
  ['Khi nghe bạn thuyết trình, em nên làm gì?','Lắng nghe, ghi chép ý chính và nêu câu hỏi, nhận xét với thái độ tôn trọng',['Nói chuyện riêng','Ngắt lời liên tục','Chê bai ngoại hình']],
  ['Khi thảo luận về một vấn đề có ý kiến khác nhau, điều gì quan trọng nhất?','Tôn trọng người nói, tranh luận bằng lí lẽ và bằng chứng',['Nói to hơn người khác','Bảo vệ ý mình bằng mọi giá','Công kích cá nhân']],
  ['Trong bài nghị luận, bằng chứng thuyết phục là bằng chứng thế nào?','Chính xác, tiêu biểu, có nguồn rõ ràng và gắn với lí lẽ',['Càng nhiều càng tốt dù không liên quan','Do người viết tự nghĩ ra','Lấy từ tin đồn']],
  ['Giới thiệu, đánh giá một tác phẩm trước lớp nên kết thúc bằng gì?','Tóm lại đánh giá của mình và khuyến khích người nghe tìm đọc',['Đọc lại toàn bộ tác phẩm','Xin lỗi vì nói dở','Chuyển sang đề tài khác']],
  ['Sau khi viết xong bản nháp, bước tiếp theo là gì?','Đọc lại, chỉnh sửa bố cục, lập luận, diễn đạt và chính tả',['Nộp ngay','Xoá hết viết lại từ đầu','Thêm thật nhiều trang trí']]]);
const VIET10_X = [doc10, doc10, doc10, genre10, genre10, err10, err10, list10, list10, cite10, cite10, author10, author10, write10, write10];
/* NGỮ VĂN LỚP 11 bổ sung (CT 2018): đọc hiểu, đặc điểm thể loại (truyện ngắn hiện đại, thơ có yếu tố tượng trưng, truyện thơ Nôm, kí, bi kịch, văn tế, nghị luận),
   ngôn ngữ nói – ngôn ngữ viết, lỗi về thành phần câu, lặp cấu trúc – phép đối, Nguyễn Du và các tác giả lớp 11, viết – nói và nghe. */
const DOC11 = [
  ['Bà cụ bán nước đầu ngõ không biết chữ, nhưng nhớ tên từng đứa trẻ trong xóm. Đứa nào đi học về ngang qua, bà cũng hỏi một câu: "Hôm nay cô khen hay chê?". Chẳng đứa nào nói dối bà được lâu, vì bà nhìn mặt là biết.','Chi tiết "bà nhìn mặt là biết" cho thấy điều gì về bà cụ?','Bà quan tâm và hiểu lũ trẻ trong xóm rất sâu sắc',['Bà có phép lạ','Bà hay tò mò chuyện người khác','Bà không tin ai cả']],
  ['Anh trở về làng sau mười năm. Con đường đất ngày xưa đã thành đường nhựa, cây gạo đầu đình không còn. Chỉ có tiếng gà trưa là vẫn thế. Anh đứng lại rất lâu, như thể sợ bước thêm một bước thì tiếng gà ấy cũng sẽ mất.','Tiếng gà trưa trong đoạn văn có ý nghĩa gì?','Là điều thân thuộc còn lại nối nhân vật với quê hương, tuổi thơ',['Là âm thanh làm anh khó chịu','Là dấu hiệu trời sắp mưa','Là tiếng gọi anh đi làm']],
  ['Sương xuống. Con thuyền nhỏ như tan dần vào màu trắng đục. Người chèo thuyền không nhìn thấy bờ, chỉ nghe tiếng mái chèo của chính mình. Trong khoảnh khắc ấy, ông không còn phân biệt được mình đang đi hay đang đứng yên.','Hình ảnh sương và con thuyền chủ yếu gợi điều gì?','Trạng thái mơ hồ, lạc lõng của con người trước cuộc đời',['Niềm vui được mùa cá','Sự giàu có của làng chài','Một buổi sáng nhộn nhịp']],
  ['Mạng xã hội cho ta cảm giác đang kết nối với hàng nghìn người. Nhưng số bạn bè trên màn hình không nói lên điều gì về số người sẽ đến khi ta ốm. Kết nối thật cần thời gian, sự có mặt và cả những lần im lặng ngồi bên nhau.','Luận điểm chính của đoạn văn là gì?','Kết nối trên mạng không thay thế được sự gắn bó thật ngoài đời',['Nên xoá hết tài khoản mạng xã hội','Càng nhiều bạn trên mạng càng hạnh phúc','Không nên có bạn bè']],
  ['Người ta thường khen người nói giỏi, ít ai khen người nghe giỏi. Vậy mà nghe mới là việc khó: phải gác ý mình lại, phải kiên nhẫn, phải chấp nhận rằng người kia có thể đúng. Một xã hội chỉ toàn người nói sẽ rất ồn ào mà chẳng ai hiểu ai.','Tác giả đề cao điều gì?','Khả năng lắng nghe người khác',['Tài hùng biện','Sự im lặng tuyệt đối','Việc tranh cãi đến cùng']],
  ['Năm giờ sáng, chợ cá đã họp. Những chiếc thuyền cập bến, cá đổ ra sọt còn giãy. Tiếng mặc cả, tiếng cười, tiếng nước xối. Chị Tư vừa cân cá vừa kể chuyện đứa con trai mới đỗ đại học, giọng vang hơn mọi ngày.','Đoạn kí ghi lại điều gì?','Không khí lao động sôi nổi và niềm vui đời thường của người dân chài',['Một trận bão lớn','Cảnh chợ chiều vắng vẻ','Một cuộc cãi vã']],
  ['Ông vua già đứng giữa lâu đài vừa xây xong. Công trình đẹp đến mức không ai dám nói to. Nhưng ngoài cổng thành, những người thợ kiệt sức đang nằm la liệt. Ông có cái đẹp trong tay, và mất lòng dân từ lúc nào không biết.','Mâu thuẫn chính trong đoạn văn là gì?','Giữa khát vọng cái đẹp và nỗi khổ của con người làm ra nó',['Giữa hai người thợ','Giữa nhà vua và kẻ thù ngoại xâm','Giữa mùa đông và mùa hè']],
  ['Hỡi ôi! Người đã đi rồi, mà ruộng còn dang dở. Khi sống, người chỉ biết cày cuốc; đến lúc giặc tới, người cầm tầm vông mà xông lên. Chẳng ai dạy người binh thư, chỉ có lòng thương làng nước dạy người đứng dậy.','Giọng điệu chủ đạo của đoạn văn là gì?','Xót thương và ngợi ca người đã hi sinh',['Châm biếm, giễu cợt','Vui tươi, hóm hỉnh','Lạnh lùng, khách quan']],
];
const doc11 = () => { const [t,q,a,w]=pick(DOC11);
  return {topic:'Đọc hiểu', q:`<span style="font-size:.85em;font-weight:600">${t.replace(/\n/g,'<br>')}</span><br><b>${q}</b>`, a, opts:[a,...w]}; };
const genre11 = bank('Đặc điểm thể loại lớp 11', [
  ['Truyện ngắn hiện đại thường có đặc điểm gì?','Dung lượng nhỏ, ít nhân vật, tập trung vào một tình huống, một khoảnh khắc có ý nghĩa',['Rất dài, hàng trăm nhân vật','Bắt buộc viết bằng văn vần','Luôn có yếu tố thần kì']],
  ['Tình huống truyện là gì?','Hoàn cảnh đặc biệt làm bộc lộ tính cách nhân vật và chủ đề tác phẩm',['Tên của nhân vật chính','Số chương của truyện','Lời giới thiệu của nhà xuất bản']],
  ['Điểm nhìn bên trong là cách kể thế nào?','Kể qua cảm nhận, suy nghĩ của chính nhân vật',['Kể từ bên ngoài, không biết nhân vật nghĩ gì','Kể bằng lời của người đọc','Kể bằng số liệu']],
  ['Truyện thơ Nôm là thể loại thế nào?','Tác phẩm tự sự dài viết bằng thơ, chữ Nôm, thường theo thể lục bát',['Bài thơ bốn câu chữ Hán','Vở kịch nói hiện đại','Bài báo ngắn']],
  ['"Truyện Kiều" thuộc thể loại nào?','Truyện thơ Nôm',['Tiểu thuyết chương hồi','Sử thi','Kịch nói']],
  ['Yếu tố tượng trưng trong thơ là gì?','Hình ảnh gợi lên ý nghĩa sâu xa, vượt ra ngoài nghĩa cụ thể của nó',['Số liệu chính xác','Lời thoại của nhân vật','Chú thích cuối trang']],
  ['Kí là thể loại có đặc điểm nổi bật nào?','Ghi chép người thật, việc thật kết hợp với cảm xúc, suy nghĩ của người viết',['Hoàn toàn hư cấu','Chỉ gồm lời thoại','Bắt buộc có vần']],
  ['Tuỳ bút khác phóng sự ở điểm nào?','Tuỳ bút đậm chất trữ tình, cái tôi của người viết; phóng sự thiên về thông tin, sự kiện',['Tuỳ bút viết bằng thơ','Phóng sự là truyện cổ tích','Hai thể loại giống hệt nhau']],
  ['Bi kịch là thể loại kịch thế nào?','Thể hiện xung đột gay gắt, nhân vật chính thường thất bại hoặc chết nhưng để lại giá trị cao đẹp',['Luôn kết thúc vui vẻ','Chỉ để gây cười','Không có xung đột']],
  ['Văn tế là loại văn dùng trong hoàn cảnh nào?','Đọc khi cúng tế để bày tỏ lòng tiếc thương người đã mất',['Chúc mừng đám cưới','Quảng cáo hàng hoá','Thông báo thời tiết']],
  ['Trong văn bản nghị luận, "luận đề" là gì?','Vấn đề chính được bàn luận trong toàn bài',['Một dẫn chứng cụ thể','Câu kết bài','Tên tác giả']],
  ['Thơ tự do có đặc điểm gì?','Không bị ràng buộc về số câu, số chữ, vần, nhịp',['Mỗi câu đúng bảy chữ','Bắt buộc tám câu','Luôn theo thể lục bát']],
  ['Trong kịch, "xung đột kịch" là gì?','Sự va chạm, mâu thuẫn giữa các nhân vật, các lực lượng hoặc trong nội tâm nhân vật',['Lời giới thiệu vở kịch','Trang phục diễn viên','Ánh sáng sân khấu']],
  ['Văn bản thông tin tổng hợp thường kết hợp những gì?','Chữ viết với hình ảnh, số liệu, biểu đồ, sơ đồ',['Chỉ có vần điệu','Chỉ có lời thoại','Chỉ có hình vẽ']]]);
const speech11 = classify('Ngôn ngữ nói và ngôn ngữ viết', s=>`<b>${s}</b><br><small>Đây là đặc điểm của ngôn ngữ nào?</small>`, [
  ['ngôn ngữ nói',['Dùng ngữ điệu, cử chỉ, nét mặt để hỗ trợ.','Người nghe có thể hỏi lại ngay.','Hay dùng từ đưa đẩy như "à", "ờ", "thì", "là".','Câu thường ngắn, có khi tỉnh lược.','Hay dùng khẩu ngữ, từ địa phương.','Lời đã nói ra khó sửa lại.']],
  ['ngôn ngữ viết',['Dùng dấu câu, kí hiệu, bảng biểu để hỗ trợ.','Người viết có thời gian lựa chọn, gọt giũa câu chữ.','Người đọc có thể đọc đi đọc lại nhiều lần.','Câu thường dài, nhiều thành phần, chặt chẽ.','Tránh dùng khẩu ngữ, từ địa phương.','Được trình bày thành đoạn, thành mục rõ ràng.']]]);
const err11 = classify('Lỗi về thành phần câu', s=>`<b>${s}</b><br><small>Câu mắc lỗi gì?</small>`, [
  ['thiếu chủ ngữ',['Qua tác phẩm đã cho ta thấy số phận người nông dân.','Với truyện ngắn này đã để lại ấn tượng sâu sắc.','Từ câu chuyện trên cho thấy lòng tốt luôn được đền đáp.','Bằng giọng văn nhẹ nhàng đã chinh phục người đọc.','Trong bài thơ đã thể hiện tình yêu quê hương.']],
  ['thiếu vị ngữ',['Nhân vật chính, một cô gái nghèo nhưng giàu lòng tự trọng.','Những trang văn viết về tuổi thơ ở làng quê.','Bạn Lan, học sinh giỏi nhất lớp em.','Hình ảnh người mẹ tảo tần trong bài thơ.','Cuốn sách mà em đọc tuần trước.']],
  ['thiếu cả chủ ngữ và vị ngữ',['Để đạt kết quả tốt trong kì thi sắp tới.','Mỗi khi mùa xuân về trên quê hương.','Bằng tất cả tình yêu thương của mình.','Vào một buổi sáng mùa thu năm ấy.','Sau khi đọc xong tác phẩm.']]]);
const rep11 = classify('Lặp cấu trúc và phép đối', s=>`<b>"${s}"</b><br><small>Câu dùng biện pháp nào?</small>`, [
  ['lặp cấu trúc',['Chúng ta học để biết, học để làm, học để chung sống.','Đọc sách để hiểu người, đọc sách để hiểu mình, đọc sách để hiểu đời.','Sách mở cho ta chân trời mới, sách dạy ta cách làm người, sách đưa ta đến với bạn bè.','Vườn này là của chúng em, sân này là của chúng em, trường này là của chúng em.','Yêu làng thì giữ lấy làng, yêu nước thì giữ lấy nước, yêu mình thì giữ lấy lời hứa.']],
  ['phép đối',['Trên đồng cạn, dưới đồng sâu.','Chân cứng đá mềm.','Lên thác xuống ghềnh.','Ăn gió nằm sương.','Bán anh em xa, mua láng giềng gần.']]]);
const author11 = bank('Nguyễn Du và các tác giả lớp 11', [
  ['Nguyễn Du có tên chữ và hiệu là gì?','Tố Như, Thanh Hiên',['Ức Trai','Bạch Vân cư sĩ','Hải Thượng Lãn Ông']],
  ['"Truyện Kiều" có tên gốc là gì?','Đoạn trường tân thanh',['Chinh phụ ngâm','Cung oán ngâm khúc','Lục Vân Tiên']],
  ['"Truyện Kiều" được viết theo thể thơ nào?','Lục bát',['Song thất lục bát','Thất ngôn bát cú','Ngũ ngôn']],
  ['Giá trị nhân đạo của "Truyện Kiều" thể hiện ở điều gì?','Cảm thương số phận con người, trân trọng tài năng, phẩm giá và khát vọng hạnh phúc',['Ca ngợi chiến tranh','Đề cao đồng tiền','Khuyên con người cam chịu']],
  ['Nguyễn Du được UNESCO vinh danh là gì?','Danh nhân văn hoá thế giới',['Nhà toán học lớn','Nhà thám hiểm','Nhà soạn nhạc']],
  ['"Văn tế nghĩa sĩ Cần Giuộc" là tác phẩm của ai?','Nguyễn Đình Chiểu',['Nguyễn Du','Nguyễn Khuyến','Cao Bá Quát']],
  ['"Văn tế nghĩa sĩ Cần Giuộc" dựng lên hình tượng nào?','Người nông dân nghĩa sĩ đánh giặc cứu nước',['Vị vua anh minh','Nhà nho ở ẩn','Người lái buôn giàu có']],
  ['Nguyễn Khuyến nổi tiếng với chùm thơ về mùa nào?','Mùa thu',['Mùa xuân','Mùa hạ','Mùa đông']],
  ['Hồ Xuân Hương được mệnh danh là gì?','Bà Chúa thơ Nôm',['Ông hoàng thơ tình','Nhà thơ của làng cảnh Việt Nam','Thi tiên']],
  ['Truyện ngắn "Chí Phèo" của Nam Cao phản ánh điều gì?','Bi kịch người nông dân bị tha hoá và bị cự tuyệt quyền làm người',['Cuộc sống sung túc ở nông thôn','Chiến công ngoài mặt trận','Tình yêu tuổi học trò']],
  ['Vở kịch "Vũ Như Tô" là tác phẩm của ai?','Nguyễn Huy Tưởng',['Lưu Quang Vũ','Nam Cao','Thạch Lam']],
  ['Tuỳ bút "Ai đã đặt tên cho dòng sông?" viết về dòng sông nào?','Sông Hương',['Sông Hồng','Sông Đà','Sông Cửu Long']],
  ['"Chữ người tử tù" của Nguyễn Tuân ca ngợi điều gì?','Cái đẹp, cái tài và thiên lương của con người',['Sức mạnh của đồng tiền','Quyền lực nhà tù','Chiến thắng quân sự']],
  ['Truyện "Hai đứa trẻ" của Thạch Lam nổi bật ở điều gì?','Chất trữ tình, không có cốt truyện gay cấn, giàu cảm xúc tinh tế',['Nhiều tình tiết li kì','Giọng văn châm biếm mạnh','Cốt truyện trinh thám']]]);
const write11 = bank('Viết, nói và nghe lớp 11', [
  ['Bài nghị luận về một vấn đề xã hội trong tác phẩm văn học cần làm gì?','Nêu vấn đề từ tác phẩm, phân tích và liên hệ với đời sống bằng lí lẽ, bằng chứng',['Chỉ tóm tắt tác phẩm','Chỉ kể chuyện bản thân','Chép lời phê bình có sẵn']],
  ['Văn bản thuyết minh có lồng ghép các yếu tố miêu tả, tự sự, biểu cảm, nghị luận nhằm mục đích gì?','Làm cho thông tin sinh động, hấp dẫn và thuyết phục hơn',['Thay thế hẳn thông tin','Kéo dài bài viết','Che giấu số liệu']],
  ['Báo cáo nghiên cứu về một vấn đề tự nhiên, xã hội cần bảo đảm điều gì?','Dữ liệu chính xác, phương pháp rõ ràng, trích dẫn nguồn đầy đủ',['Chỉ nêu ý kiến riêng','Không cần tài liệu tham khảo','Dùng thông tin chưa kiểm chứng']],
  ['Khi viết bài thuyết phục người khác về một quan điểm, cần chú ý điều gì?','Dự đoán ý kiến trái chiều và phản bác bằng lí lẽ',['Bỏ qua ý kiến khác','Dùng lời lẽ gay gắt','Lặp lại một ý nhiều lần']],
  ['Bài giới thiệu một tác phẩm nghệ thuật (phim, tranh, bài hát) nên có gì?','Thông tin về tác phẩm, điểm đặc sắc và cảm nhận, đánh giá của người viết',['Chỉ có tên tác phẩm','Toàn bộ kịch bản','Giá vé']],
  ['Khi thuyết trình có dùng phương tiện hỗ trợ (hình ảnh, slide), nên làm thế nào?','Chọn phương tiện gọn, rõ, đúng trọng tâm và không đọc nguyên văn từ slide',['Đưa thật nhiều chữ lên slide','Quay lưng về người nghe','Chiếu hình không liên quan']],
  ['Trong thảo luận, tranh biện, thái độ nào là phù hợp?','Tôn trọng người khác, lắng nghe và phản hồi dựa trên lập luận',['Chế giễu người khác ý','Không cho ai nói','Bỏ về khi bị phản bác']],
  ['Đạo văn là gì?','Lấy ý tưởng, câu chữ của người khác làm của mình mà không ghi nguồn',['Trích dẫn có ghi nguồn','Viết theo ý mình','Tham khảo nhiều tài liệu và ghi rõ']],
  ['Lập dàn ý trước khi viết giúp gì?','Sắp xếp ý mạch lạc, tránh thiếu ý, lạc đề',['Làm bài dài hơn','Thay cho việc viết bài','Không có tác dụng']],
  ['Khi tóm tắt một văn bản nghị luận, cần giữ lại điều gì?','Luận đề, các luận điểm chính và lí lẽ, bằng chứng tiêu biểu',['Mọi chi tiết nhỏ','Chỉ câu mở đầu','Chỉ các con số']]]);
const VIET11_X = [doc11, doc11, doc11, genre11, genre11, speech11, speech11, err11, err11, rep11, rep11, author11, author11, write11, write11];
/* NGỮ VĂN LỚP 12 bổ sung (CT 2018): đọc hiểu, đặc điểm thể loại và phong cách (tiểu thuyết hiện đại, thơ có yếu tố siêu thực, hài kịch, phóng sự – nhật kí – hồi kí, truyện truyền kì, phong cách cổ điển – lãng mạn – hiện thực),
   ngôn ngữ trang trọng – thân mật và giữ gìn sự trong sáng của tiếng Việt, lỗi logic – câu mơ hồ, nói mỉa – nghịch ngữ, tác gia Hồ Chí Minh và văn học lớp 12, viết – nói và nghe. */
const DOC12 = [
  ['Ngày nhận giấy báo đỗ, mẹ không nói gì, chỉ lặng lẽ đem con gà mái đang đẻ ra chợ bán. Tối ấy, mâm cơm vẫn chỉ có rau luộc, nhưng trong túi áo tôi đã có đủ tiền tàu xe. Mãi sau này tôi mới hiểu vì sao sáng hôm sau cái ổ rơm ở góc bếp trống không.','Chi tiết "cái ổ rơm trống không" gợi điều gì?','Sự hi sinh thầm lặng của người mẹ dành cho con',['Nhà bị mất trộm','Người mẹ không thích nuôi gà','Mùa đông sắp đến']],
  ['Hắn mặc bộ đồ đắt tiền nhất phố, đi đâu cũng nói về lòng nhân ái. Hôm lũ về, hắn quyên góp một thùng mì và mời năm nhà báo đến chụp ảnh. Bức ảnh đăng lên rất đẹp: hắn cười tươi, phía sau là những mái nhà ngập nước.','Giọng điệu chủ đạo của đoạn văn là gì?','Mỉa mai, châm biếm thói đạo đức giả',['Ngợi ca chân thành','Xót thương, bi luỵ','Trung tính, khách quan']],
  ['Đêm. Chiếc đồng hồ trên tường chảy xuống như sáp. Tôi nhặt tiếng chuông rơi trên sàn, đặt vào lòng bàn tay, và nghe thời gian thở khẽ như một con chim non.','Đoạn thơ văn xuôi sử dụng nổi bật yếu tố nào?','Hình ảnh siêu thực, phi lô-gích để diễn tả cảm giác về thời gian',['Số liệu thống kê chính xác','Lời thoại của nhiều nhân vật','Lập luận ba đoạn chặt chẽ']],
  ['Bốn giờ sáng, trước cổng khu công nghiệp đã có hàng trăm người xếp hàng nộp hồ sơ. Chị Hoa, ba mươi tư tuổi, cho biết đây là lần thứ sáu chị đi xin việc trong năm. Theo số liệu của trung tâm dịch vụ việc làm tỉnh, cứ mười hồ sơ thì chỉ ba hồ sơ được nhận.','Đặc điểm nào cho thấy đây là đoạn phóng sự?','Ghi chép người thật, việc thật kèm số liệu, thời gian, địa điểm cụ thể',['Có yếu tố thần kì','Viết bằng thể thơ lục bát','Nhân vật là loài vật biết nói']],
  ['Một dân tộc đã bền bỉ giữ đất, giữ tiếng nói của mình qua bao nhiêu thế kỉ, một dân tộc chưa từng đem quân đi chiếm đất của ai, dân tộc ấy có quyền được sống trong hoà bình. Lẽ ấy không ai có thể chối cãi.','Cách lập luận của đoạn văn có đặc điểm gì?','Dùng lí lẽ và thực tế lịch sử để khẳng định dứt khoát một quyền chính đáng',['Kể một câu chuyện cổ tích','Miêu tả phong cảnh thiên nhiên','Bày tỏ sự phân vân, do dự']],
  ['Người ta bảo tuổi mười tám là tuổi đẹp nhất. Tôi nghĩ nó đẹp vì là lần đầu ta được tự chọn: chọn trường, chọn nghề, chọn cả cách mình sẽ sai. Được chọn nghĩa là phải chịu trách nhiệm, và chính trách nhiệm làm người ta lớn lên.','Theo đoạn văn, điều gì làm con người trưởng thành?','Tự lựa chọn và chịu trách nhiệm về lựa chọn của mình',['Được người khác quyết định thay','Không bao giờ mắc sai lầm','Có thật nhiều tiền']],
  ['Chàng thư sinh nghỉ chân ở ngôi miếu hoang. Nửa đêm, một cụ già áo trắng hiện ra, mời chàng chén trà rồi hỏi chuyện dân tình. Sáng dậy, chỉ còn chén trà đặt trên bệ đá, nước vẫn nóng. Về sau, chàng làm quan, việc gì cũng nhớ lời cụ già đêm ấy.','Yếu tố kì ảo trong truyện có tác dụng gì?','Gửi gắm bài học về đạo làm người, làm quan một cách hấp dẫn',['Làm truyện khó hiểu hơn','Chứng minh rằng ma có thật','Giới thiệu cách pha trà']],
  ['Nhật kí, ngày 12 tháng 6. Hôm nay thi xong môn cuối. Ra khỏi phòng thi, không vui cũng không buồn, chỉ thấy sân trường rộng hơn mọi ngày. Bác bảo vệ vẫy tay: "Thế là hết cấp ba rồi đấy!". Tự nhiên muốn khóc.','Vì sao nhân vật "tự nhiên muốn khóc"?','Vì chợt nhận ra quãng đời học sinh đã khép lại',['Vì làm bài không tốt','Vì bị bác bảo vệ mắng','Vì sân trường quá rộng']],
];
const doc12 = () => { const [t,q,a,w]=pick(DOC12);
  return {topic:'Đọc hiểu', q:`<span style="font-size:.85em;font-weight:600">${t.replace(/\n/g,'<br>')}</span><br><b>${q}</b>`, a, opts:[a,...w]}; };
const genre12 = bank('Đặc điểm thể loại và phong cách lớp 12', [
  ['Tiểu thuyết khác truyện ngắn chủ yếu ở điểm nào?','Dung lượng lớn, phản ánh đời sống rộng, nhiều nhân vật và tuyến truyện',['Luôn viết bằng thơ','Chỉ có một nhân vật','Không có cốt truyện']],
  ['Phong cách hiện thực trong văn học chú trọng điều gì?','Phản ánh chân thực đời sống, xây dựng nhân vật điển hình trong hoàn cảnh điển hình',['Lí tưởng hoá mọi thứ','Chỉ viết về thần tiên','Tránh nói đến xã hội']],
  ['Phong cách lãng mạn thường đề cao điều gì?','Cảm xúc, trí tưởng tượng và cái tôi cá nhân',['Số liệu chính xác','Khuôn mẫu, quy phạm chặt chẽ','Sự lạnh lùng, khách quan tuyệt đối']],
  ['Phong cách cổ điển có đặc điểm nào?','Coi trọng chuẩn mực, hài hoà, dùng điển tích và thể loại quy phạm',['Phá bỏ mọi quy tắc','Chỉ viết bằng khẩu ngữ','Không quan tâm hình thức']],
  ['Thơ có yếu tố siêu thực thường có đặc điểm gì?','Hình ảnh lạ, phi lô-gích, khơi gợi thế giới tiềm thức, giấc mơ',['Kể chuyện theo trình tự thời gian','Dùng nhiều số liệu','Luôn gieo vần lục bát']],
  ['Tiếng cười trong hài kịch nhằm mục đích gì?','Phê phán cái xấu, cái lố bịch và hướng con người tới điều tốt đẹp',['Chỉ để giải trí vô nghĩa','Ca ngợi thói hư tật xấu','Làm người xem sợ hãi']],
  ['Phóng sự là thể loại thế nào?','Ghi chép người thật, việc thật, có tính thời sự và thường kèm bình luận của người viết',['Truyện hoàn toàn hư cấu','Thơ trữ tình','Kịch nhiều hồi']],
  ['Nhật kí khác hồi kí ở điểm nào?','Nhật kí ghi việc theo từng ngày khi vừa xảy ra; hồi kí kể lại chuyện đã qua từ lâu',['Nhật kí luôn hư cấu','Hồi kí viết bằng thơ','Không khác gì nhau']],
  ['Truyện truyền kì có đặc điểm nổi bật nào?','Kết hợp yếu tố kì ảo với hiện thực để phản ánh đời sống',['Chỉ ghi số liệu lịch sử','Không có yếu tố kì ảo','Luôn viết bằng thể thơ']],
  ['Trong truyện, "điểm nhìn trần thuật" là gì?','Vị trí, góc độ mà người kể dùng để quan sát và kể chuyện',['Nơi nhân vật sinh sống','Số trang của truyện','Tên của tác giả']],
  ['Văn bản nghị luận thuyết phục người đọc nhờ điều gì?','Luận đề rõ, luận điểm chặt chẽ, lí lẽ và bằng chứng xác đáng',['Nhiều từ ngữ khó hiểu','Chữ viết thật to','Kể thật nhiều chuyện cười']],
  ['So sánh hai tác phẩm văn học nhằm mục đích gì?','Chỉ ra điểm giống, điểm khác để thấy giá trị riêng của mỗi tác phẩm',['Chê một tác phẩm','Chép lại cả hai','Đếm số chữ']]]);
const formal12 = bank('Ngôn ngữ trang trọng, thân mật và giữ gìn tiếng Việt', [
  ['Ngôn ngữ trang trọng thường được dùng trong hoàn cảnh nào?','Hội nghị, lễ kỉ niệm, văn bản hành chính, thư gửi cơ quan',['Nhắn tin với bạn thân','Trò chuyện trong bữa cơm nhà','Nói đùa với em']],
  ['Ngôn ngữ thân mật thường được dùng khi nào?','Trò chuyện với người thân, bạn bè trong đời sống hằng ngày',['Viết đơn xin việc','Phát biểu ở lễ khai giảng','Soạn hợp đồng']],
  ['Câu nào dùng ngôn ngữ trang trọng?','Kính mời quý vị đại biểu ổn định chỗ ngồi.',['Ngồi xuống đi mấy bạn ơi!','Ê, vào chỗ lẹ lên!','Ngồi đâu cũng được nha.']],
  ['Câu nào phù hợp để mở đầu thư gửi thầy hiệu trưởng?','Kính gửi thầy Hiệu trưởng,',['Hello thầy,','Thầy ơi,','Ê thầy,']],
  ['Viết thư trao đổi công việc cần chú ý điều gì?','Nêu rõ mục đích, nội dung ngắn gọn, lời lẽ lịch sự, đúng thể thức',['Viết thật dài dòng','Dùng nhiều tiếng lóng','Không cần ghi tên người gửi']],
  ['Giữ gìn sự trong sáng của tiếng Việt là thế nào?','Dùng tiếng Việt đúng chuẩn mực, không lạm dụng tiếng nước ngoài, nói viết lịch sự',['Cấm học ngoại ngữ','Không tiếp nhận từ mới nào','Chỉ dùng từ cổ']],
  ['Cách dùng từ mượn nào là hợp lí?','Dùng khi tiếng Việt chưa có từ tương đương hoặc cần cho chuyên môn',['Chêm tiếng nước ngoài vào mọi câu','Thay hết từ thuần Việt','Dùng để khoe khoang']],
  ['Hiện tượng nào làm tiếng Việt kém trong sáng?','Viết tắt tuỳ tiện, pha tạp tiếng nước ngoài không cần thiết',['Dùng từ đúng nghĩa','Đặt câu đúng ngữ pháp','Nói năng lịch sự']],
  ['Tiếng Việt phát triển từ vựng bằng cách nào?','Tạo từ mới, phát triển nghĩa của từ và mượn từ có chọn lọc',['Không thay đổi gì','Bỏ bớt từ cũ mỗi năm','Chỉ mượn từ tiếng Anh']],
  ['Tôn trọng quyền sở hữu trí tuệ khi viết nghĩa là gì?','Ghi rõ nguồn khi trích dẫn, không chép bài của người khác làm của mình',['Chép nguyên văn không ghi nguồn','Đổi tên tác giả','Dịch lại rồi nhận là của mình']],
  ['Khi dùng hình ảnh, số liệu của người khác trong báo cáo, cần làm gì?','Ghi chú nguồn đầy đủ, chính xác',['Xoá tên tác giả','Sửa số liệu cho đẹp','Không cần làm gì']],
  ['Trong văn bản trang trọng, nên tránh điều gì?','Tiếng lóng, từ ngữ suồng sã, viết tắt tuỳ tiện',['Câu đầy đủ thành phần','Từ ngữ chuẩn mực','Xưng hô lịch sự']]]);
const logic12 = bank('Lỗi logic và câu mơ hồ', [
  ['Câu "Anh ấy vừa cao vừa học giỏi nên rất thích bóng đá." mắc lỗi gì?','Lỗi logic: quan hệ nhân quả không hợp lí',['Lỗi chính tả','Thiếu chủ ngữ','Không mắc lỗi']],
  ['Câu "Trong thanh niên nói chung và trong bóng đá nói riêng, niềm say mê là quan trọng." mắc lỗi gì?','Lỗi logic: hai đối tượng không cùng phạm vi bao hàm',['Thiếu vị ngữ','Lỗi chính tả','Dùng sai dấu câu']],
  ['Câu "Em thích ăn hoa quả và cam." mắc lỗi gì?','Lỗi logic: liệt kê cái chung ngang hàng với cái riêng',['Thiếu chủ ngữ','Thừa vị ngữ','Không mắc lỗi']],
  ['Câu nào là câu mơ hồ (có thể hiểu theo nhiều cách)?','Mẹ con đi chợ rồi.',['Hôm nay trời mưa to.','Em đang làm bài tập toán.','Lan cao hơn Mai.']],
  ['Câu "Tôi thấy anh ấy khi đang chạy bộ." mơ hồ vì sao?','Không rõ "tôi" hay "anh ấy" đang chạy bộ',['Thiếu vị ngữ','Sai chính tả','Dùng từ địa phương']],
  ['Cách nào sửa câu mơ hồ "Tôi thấy anh ấy khi đang chạy bộ."?','Khi tôi đang chạy bộ, tôi thấy anh ấy.',['Tôi thấy khi đang chạy bộ.','Thấy anh ấy chạy bộ khi.','Anh ấy tôi thấy chạy.']],
  ['Câu "Vì chăm chỉ nên bạn ấy lười học." mắc lỗi gì?','Lỗi logic: hai vế mâu thuẫn nhau',['Thiếu trạng ngữ','Sai chính tả','Không mắc lỗi']],
  ['Câu "Tuy trời mưa nhưng đường rất ướt." sai ở đâu?','Dùng sai cặp quan hệ từ: nội dung là nhân quả, không phải tương phản',['Thiếu chủ ngữ','Sai chính tả','Thừa trạng ngữ']],
  ['Câu "Cuốn sách về nhà văn mới xuất bản." mơ hồ vì sao?','Không rõ cuốn sách mới xuất bản hay nhà văn mới có sách xuất bản',['Thiếu chủ ngữ','Sai chính tả','Dùng từ Hán Việt']],
  ['Để tránh câu mơ hồ, nên làm gì?','Sắp xếp lại trật tự từ, thêm từ ngữ hoặc dấu câu cho rõ nghĩa',['Viết câu thật dài','Bỏ hết dấu câu','Dùng nhiều từ đa nghĩa']],
  ['Câu "Bạn ấy bị ốm vì hôm qua bạn ấy nghỉ học." mắc lỗi gì?','Lỗi logic: đảo ngược nguyên nhân và kết quả',['Thiếu vị ngữ','Sai chính tả','Không mắc lỗi']],
  ['Câu nào KHÔNG mắc lỗi logic?','Vì trời mưa to nên trận đấu bị hoãn.',['Vì trời nắng nên đường ngập nước.','Bạn ấy thích mèo và động vật.','Tuy chăm học nhưng bạn ấy học giỏi.']]]);
const irony12 = bank('Nói mỉa và nghịch ngữ', [
  ['Nói mỉa là biện pháp tu từ thế nào?','Dùng lời có vẻ khen ngợi, tán thành để ngầm chê bai, phê phán',['Nói quá sự thật để nhấn mạnh','Gọi tên sự vật bằng tên khác gần gũi','Lặp lại một từ nhiều lần']],
  ['Nghịch ngữ là biện pháp tu từ thế nào?','Kết hợp các từ ngữ trái ngược nhau trong cùng một cụm từ hay câu để tạo ý nghĩa mới',['So sánh hai sự vật giống nhau','Nói giảm cho nhẹ nhàng','Đảo trật tự từ trong câu']],
  ['Cụm từ nào là nghịch ngữ: im lặng ồn ào, im lặng tuyệt đối, ồn ào náo nhiệt, lặng lẽ âm thầm?','Im lặng ồn ào',['Im lặng tuyệt đối','Ồn ào náo nhiệt','Lặng lẽ âm thầm']],
  ['Cụm từ nào là nghịch ngữ: ngọt ngào dịu dàng, ngọt ngào cay đắng, cay đắng xót xa, dịu dàng êm ái?','Ngọt ngào cay đắng',['Ngọt ngào dịu dàng','Cay đắng xót xa','Dịu dàng êm ái']],
  ['Nhan đề "Hạnh phúc của một tang gia" sử dụng biện pháp gì?','Nghịch ngữ',['So sánh','Nhân hoá','Điệp ngữ']],
  ['Bạn đi học muộn 30 phút, cô giáo nói: "Em đến sớm quá nhỉ!". Cô dùng biện pháp gì?','Nói mỉa',['Nói giảm nói tránh','Nhân hoá','Liệt kê']],
  ['Bạn làm vỡ bình hoa, mẹ nói: "Khéo tay ghê!". Đây là biện pháp gì?','Nói mỉa',['So sánh','Hoán dụ','Điệp ngữ']],
  ['Tác dụng chính của nói mỉa là gì?','Tạo tiếng cười châm biếm, tăng sức phê phán',['Miêu tả thiên nhiên','Giúp câu văn dài hơn','Làm lời nói trang trọng hơn']],
  ['Tác dụng của nghịch ngữ là gì?','Gây ấn tượng mạnh, làm nổi bật sự phức tạp, mâu thuẫn của sự vật',['Làm câu sai ngữ pháp','Giúp câu dễ đọc hơn','Tránh lặp từ']],
  ['Cụm từ nào KHÔNG phải nghịch ngữ?','Niềm vui trọn vẹn',['Nỗi buồn ngọt ngào','Kẻ thù thân thiết','Cái chết bất tử']],
  ['Để nhận ra lời nói mỉa, cần dựa vào đâu?','Ngữ cảnh, giọng điệu và sự trái ngược giữa lời nói với thực tế',['Độ dài của câu','Số dấu phẩy trong câu','Cỡ chữ']],
  ['Câu nào có dùng nói mỉa?','Bài kiểm tra được hai điểm, giỏi thật đấy!',['Bài kiểm tra được mười điểm, giỏi thật đấy!','Em cần cố gắng hơn nhé.','Bài này em làm chưa tốt.']]]);
const author12 = bank('Hồ Chí Minh và văn học lớp 12', [
  ['"Tuyên ngôn Độc lập" được Chủ tịch Hồ Chí Minh đọc ở đâu?','Quảng trường Ba Đình, Hà Nội',['Bến Nhà Rồng','Pác Bó, Cao Bằng','Tân Trào, Tuyên Quang']],
  ['"Tuyên ngôn Độc lập" thuộc thể loại nào?','Văn chính luận',['Truyện ngắn','Thơ trữ tình','Kịch']],
  ['Mở đầu "Tuyên ngôn Độc lập", Bác trích dẫn tuyên ngôn của những nước nào?','Mỹ và Pháp',['Anh và Đức','Nga và Trung Quốc','Nhật Bản và Ấn Độ']],
  ['Tập thơ "Nhật kí trong tù" được Hồ Chí Minh viết bằng chữ gì?','Chữ Hán',['Chữ Nôm','Chữ quốc ngữ','Chữ Pháp']],
  ['"Nhật kí trong tù" được viết trong hoàn cảnh nào?','Khi Bác bị chính quyền Tưởng Giới Thạch giam giữ ở Quảng Tây (1942–1943)',['Khi Bác ở Pác Bó','Khi Bác ở Pa-ri','Khi Bác ở chiến khu Việt Bắc']],
  ['Quan điểm sáng tác của Hồ Chí Minh là gì?','Văn học là vũ khí phục vụ cách mạng; viết phải xác định rõ viết cho ai, viết để làm gì',['Nghệ thuật chỉ vì nghệ thuật','Viết chỉ để giải trí','Không quan tâm đến người đọc']],
  ['Phong cách nghệ thuật của Hồ Chí Minh có đặc điểm gì?','Độc đáo, đa dạng: văn chính luận sắc sảo, truyện kí hiện đại, thơ hàm súc',['Chỉ viết một thể loại','Cầu kì, khó hiểu','Chỉ viết bằng tiếng Pháp']],
  ['Truyện ngắn "Vợ nhặt" của Kim Lân lấy bối cảnh nào?','Nạn đói năm 1945',['Chiến dịch Điện Biên Phủ','Thời kì Đổi mới','Thời nhà Nguyễn']],
  ['Trong "Vợ chồng A Phủ" của Tô Hoài, nhân vật Mị là người dân tộc nào?','Mông',['Kinh','Tày','Ê-đê']],
  ['Vở kịch "Hồn Trương Ba, da hàng thịt" của Lưu Quang Vũ gửi gắm thông điệp gì?','Con người cần được sống là chính mình, hài hoà giữa thể xác và tâm hồn',['Nên sống nhờ vào người khác','Thể xác không quan trọng','Tiền bạc là trên hết']],
  ['"Chiếc thuyền ngoài xa" của Nguyễn Minh Châu nhắc ta điều gì?','Cần nhìn cuộc đời và con người một cách đa diện, không chỉ ở vẻ bề ngoài',['Ảnh đẹp là đủ','Không nên đi biển','Nghệ thuật không liên quan cuộc đời']],
  ['Văn học Việt Nam từ sau năm 1975, nhất là từ 1986, có xu hướng nào?','Đổi mới, hướng về con người cá nhân và các vấn đề đời thường',['Chỉ viết về chiến tranh','Quay về văn học chữ Hán','Không còn sáng tác']]]);
const write12 = bank('Viết, nói và nghe lớp 12', [
  ['Bài văn nghị luận so sánh, đánh giá hai tác phẩm cần làm gì?','Xác định tiêu chí so sánh, chỉ ra điểm giống, khác và lí giải, đánh giá',['Kể lại lần lượt hai tác phẩm','Chỉ khen một tác phẩm','Chép lại lời giới thiệu sách']],
  ['Khi viết bài nghị luận về một vấn đề liên quan đến tuổi trẻ, cần chú ý điều gì?','Nêu quan điểm rõ ràng, có lí lẽ, bằng chứng thực tế và liên hệ bản thân',['Chỉ nêu khẩu hiệu','Sao chép bài mẫu','Tránh nêu ý kiến riêng']],
  ['Báo cáo kết quả của một dự án, bài tập nghiên cứu cần có phần nào?','Đặt vấn đề, phương pháp, kết quả, kết luận và tài liệu tham khảo',['Chỉ có lời cảm ơn','Chỉ có hình ảnh','Chỉ có tên nhóm']],
  ['Bài phát biểu trong lễ phát động một phong trào cần có nội dung gì?','Nêu ý nghĩa, mục tiêu của phong trào và lời kêu gọi hành động',['Kể chuyện riêng thật dài','Phê bình người vắng mặt','Đọc danh sách lớp']],
  ['Khi viết thư trao đổi công việc, phần mở đầu cần có gì?','Lời chào, tự giới thiệu và nêu mục đích viết thư',['Một câu chuyện cười','Lời trách móc','Bài thơ dài']],
  ['Trong bài nghị luận, nêu ý kiến trái chiều rồi bác bỏ nhằm mục đích gì?','Làm lập luận chặt chẽ và thuyết phục hơn',['Làm bài rối hơn','Thay cho kết bài','Chê người đọc']],
  ['Khi trình bày so sánh hai tác phẩm trước lớp, nên làm thế nào?','Nêu rõ tiêu chí, dùng dẫn chứng tiêu biểu và nói mạch lạc',['Đọc nguyên văn hai tác phẩm','Nói thật nhanh cho xong','Chỉ nói về tác giả mình thích']],
  ['Nghe thuyết trình về một vấn đề xã hội, người nghe nên làm gì?','Ghi ý chính, đặt câu hỏi và nhận xét trên tinh thần xây dựng',['Làm việc riêng','Ngắt lời liên tục','Chỉ chờ để chê']],
  ['Bằng chứng trong bài nghị luận xã hội cần bảo đảm điều gì?','Xác thực, tiêu biểu, có nguồn rõ ràng',['Càng li kì càng tốt','Tự nghĩ ra số liệu','Không cần liên quan']],
  ['Viết đoạn văn nghị luận khoảng 200 chữ cần chú ý điều gì?','Có câu chủ đề, triển khai tập trung một ý và diễn đạt mạch lạc',['Viết nhiều ý rời rạc','Không cần câu chủ đề','Chép lại đề bài']],
  ['Khi tranh luận về một vấn đề có ý kiến trái ngược, điều gì quan trọng nhất?','Tôn trọng người đối thoại, phản biện bằng lí lẽ và bằng chứng',['Nói to hơn đối phương','Công kích cá nhân','Không nghe ý kiến khác']],
  ['Sau khi viết xong, bước nào giúp bài tốt hơn?','Đọc lại, sửa lỗi ý, lỗi diễn đạt, chính tả',['Nộp ngay không đọc lại','Viết thêm cho dài','Xoá phần kết bài']]]);
const VIET12_X = [doc12, doc12, doc12, genre12, genre12, formal12, formal12, logic12, logic12, irony12, irony12, author12, author12, write12, write12];
/* TIẾNG VIỆT MẦM NON (CT GDMN, lĩnh vực phát triển ngôn ngữ, 5–6 tuổi): nghe hiểu câu ngắn, đọc đồng dao, giải câu đố,
   nhận ra âm đầu của tiếng, từ trái nghĩa, từ chỉ hoạt động, lời nói lịch sự. Trẻ chưa đọc: câu hỏi luôn được đọc to, đáp án ưu tiên là hình. */
const MN_AMDAU = [['🐟','cá','C'],['🐄','bò','B'],['🐈','mèo','M'],['🐔','gà','G'],['🦆','vịt','V'],['🐷','lợn','L'],['🐸','ếch','Ê'],['🍌','chuối','CH'],
  ['🍉','dưa','D'],['🌸','hoa','H'],['🏠','nhà','NH'],['🐢','rùa','R'],['🐘','voi','V'],['🦊','cáo','C'],['🐝','ong','O'],['🥚','trứng','TR'],['🐭','chuột','CH'],['🍊','cam','C'],['🐐','dê','D'],['🐯','hổ','H'],['🦀','cua','C'],['🧦','tất','T'],['🐻','gấu','G'],['⭐','sao','S'],['🌙','trăng','TR']];
const mnAmDau = () => { const [e,w,L]=pick(MN_AMDAU), others=shuffle([...new Set(MN_AMDAU.map(x=>x[2]).filter(x=>x!==L && x[0]!==L[0]))]).slice(0,2);
  return {topic:'Âm đầu của tiếng', q:`<span class="emo">${e}</span><br>Tiếng "<b>${w}</b>" bắt đầu bằng chữ gì?`, a:L, opts:[L,...others], ex:`${w} – chữ ${L}`}; };
const mnSame = () => { const [e,w,L]=pick(MN_AMDAU.filter(x=>MN_AMDAU.some(y=>y!==x && y[2]===x[2]))), m=pick(MN_AMDAU.filter(y=>y[1]!==w && y[2]===L));
  const others=shuffle(MN_AMDAU.filter(y=>y[2][0]!==L[0])).slice(0,2).map(y=>y[0]);
  return {topic:'Âm đầu của tiếng', q:`<span class="emo">${e}</span> <b>${w}</b><br>Tranh nào có tiếng bắt đầu giống tiếng "${w}"?`, a:m[0], opts:[m[0],...others], ex:`${w} – ${m[1]}: cùng chữ ${L}`}; };
const MN_RIDDLE = bank('Câu đố vui', [
  ['Con gì đuôi ngắn tai dài, mắt hồng lông mượt, có tài chạy nhanh?','🐰',['🐱','🐶','🐷']],
  ['Con gì mào đỏ, sáng sớm gáy ò ó o?','🐓',['🦆','🐦','🐧']],
  ['Con gì ăn no, bụng to mắt híp, miệng kêu ụt ịt?','🐷',['🐄','🐐','🐑']],
  ['Con gì có vòi rất dài, tai to như cái quạt?','🐘',['🦒','🐎','🦓']],
  ['Con gì cổ rất dài, ăn lá trên cây cao?','🦒',['🐘','🐊','🐢']],
  ['Con gì mang nhà trên lưng, bò đi chậm chậm?','🐢',['🐇','🐎','🐕']],
  ['Con gì kêu meo meo, rình bắt chuột?','🐈',['🐕','🐄','🐓']],
  ['Quả gì vỏ xanh, ruột đỏ, hạt đen, ăn mát lành ngày hè?','🍉',['🍌','🍊','🍇']],
  ['Quả gì cong cong, vỏ vàng, bóc ra ăn ngọt?','🍌',['🍎','🍉','🍓']],
  ['Cái gì ban ngày chiếu sáng, làm ấm cả mặt đất?','☀️',['🌙','⭐','☁️']],
  ['Cái gì có hai bánh, bé đạp chân thì chạy?','🚲',['🚗','✈️','🚢']],
  ['Cái gì che mưa che nắng, mở ra như tán lá?','☂️',['👟','🧦','🎒']]]);
const MN_DONGDAO = bank('Đồng dao', [
  ['Con cò bé bé, nó đậu cành …','tre',['me','cây','lá']],
  ['Con mèo mà trèo cây cau, hỏi thăm chú chuột đi đâu vắng …','nhà',['cây','sân','đồng']],
  ['Bà còng đi chợ trời mưa, cái tôm cái tép đi đưa bà …','còng',['ba','già','tôi']],
  ['Chi chi chành chành, cái đanh thổi …','lửa',['bếp','nước','gió']],
  ['Nu na nu nống, cái cống nằm …','trong',['ngoài','dưới','trên']],
  ['Dung dăng dung dẻ, dắt trẻ đi …','chơi',['ngủ','học','ăn']],
  ['Kéo cưa lừa xẻ, ông thợ nào khỏe, về ăn cơm …','vua',['nhà','ông','bà']],
  ['Ông giẳng ông giăng, xuống chơi với …','tôi',['bà','mèo','cò']],
  ['Lúa ngô là cô đậu nành, đậu nành là anh dưa …','chuột',['hấu','gang','cải']]]);
const MN_NGHE = bank('Nghe hiểu', [
  ['Bé Na ăn một quả táo đỏ. Bé Na ăn quả gì?','🍎',['🍌','🍊','🍇']],
  ['Bố đi làm bằng xe máy. Bố đi bằng xe gì?','🛵',['🚲','🚌','✈️']],
  ['Chú mèo nằm ngủ dưới gầm bàn. Ai đang ngủ?','🐈',['🐕','🐓','🐟']],
  ['Trời mưa to, Bin mang theo ô. Bin mang theo cái gì?','☂️',['🎒','🧸','⚽']],
  ['Mẹ mua cho Lan một con gấu bông. Mẹ mua gì cho Lan?','🧸',['⚽','🚗','🎈']],
  ['Bà trồng hoa hồng ngoài vườn. Bà trồng gì?','🌹',['🌻','🌽','🍅']],
  ['Buổi tối, Mặt Trăng tròn sáng trên trời. Buổi tối bé thấy gì trên trời?','🌕',['☀️','🌈','☁️']],
  ['Chú chó con chạy theo quả bóng. Chú chó chạy theo cái gì?','⚽',['🦴','🧸','🚗']],
  ['Ông đọc báo bên cửa sổ. Ông đang làm gì?','📰',['🍚','🛏️','🚿']],
  ['Hai bạn cùng thả thuyền giấy dưới mưa. Hai bạn thả gì?','⛵',['🎈','✈️','🦋']]]);
const MN_TRAINGHIA = bank('Từ trái nghĩa', [
  ['Con voi thì to, con kiến thì …','nhỏ',['to','cao','dài']],
  ['Nước đá thì lạnh, cốc trà vừa pha thì …','nóng',['lạnh','mát','ướt']],
  ['Ban ngày thì sáng, ban đêm thì …','tối',['sáng','nóng','to']],
  ['Hươu cao cổ thì cao, con rùa thì …','thấp',['cao','to','dài']],
  ['Con thỏ chạy nhanh, con ốc sên bò …','chậm',['nhanh','cao','xa']],
  ['Quả bóng bay thì nhẹ, hòn đá thì …','nặng',['nhẹ','tròn','mềm']],
  ['Áo mới thì sạch, áo vừa lăn ra đất thì …','bẩn',['sạch','mới','đẹp']],
  ['Đuôi con chuột thì dài, đuôi con thỏ thì …','ngắn',['dài','to','xa']],
  ['Bé vui thì cười, bé buồn thì …','khóc',['cười','hát','nhảy']]]);
const MN_LICHSU = bank('Lời nói lịch sự', [
  ['Bà cho bé quả cam. Bé nói gì?','Cháu cảm ơn bà ạ!',['Đưa đây!','Không thích!','Cho thêm đi!']],
  ['Bé lỡ làm đổ nước vào áo bạn. Bé nói gì?','Tớ xin lỗi bạn!',['Kệ bạn!','Tại bạn đấy!','Không sao đâu!']],
  ['Sáng đến lớp gặp cô giáo, bé nói gì?','Con chào cô ạ!',['Ê cô!','Con đi về!','Chào nhé!']],
  ['Bé muốn mượn bút màu của bạn. Bé nói gì?','Bạn cho tớ mượn bút màu nhé!',['Đưa bút đây!','Bút của tớ!','Không cho thì thôi!']],
  ['Đi học về, bé gặp ông. Bé nói gì?','Cháu chào ông ạ!',['Ông ơi đói quá!','Ông đi đâu đấy?','Chào!']],
  ['Bạn giúp bé nhặt đồ chơi. Bé nói gì?','Tớ cảm ơn bạn!',['Nhặt nhanh lên!','Để đấy!','Của tớ mà!']],
  ['Bé muốn ra ngoài chơi, bé xin phép mẹ thế nào?','Mẹ ơi, con xin phép ra sân chơi ạ!',['Con đi đây!','Con chơi đây!','Mở cửa ra!']],
  ['Bạn bị ngã, bé hỏi bạn thế nào?','Bạn có đau không?',['Sao bạn chậm thế?','Ha ha!','Đứng dậy đi!']]]);
const MN_HOATDONG = bank('Từ chỉ hoạt động', [
  ['<span class="emo">🏃</span><br>Bạn nhỏ đang làm gì?','chạy',['ngủ','ăn','vẽ']],
  ['<span class="emo">🏊</span><br>Bạn nhỏ đang làm gì?','bơi',['chạy','hát','đọc']],
  ['<span class="emo">😴</span><br>Bạn nhỏ đang làm gì?','ngủ',['nhảy','ăn','bơi']],
  ['<span class="emo">🎨</span><br>Bé dùng cái này để làm gì?','vẽ',['ngủ','bơi','ăn']],
  ['<span class="emo">🎤</span><br>Bé dùng cái này để làm gì?','hát',['vẽ','ngủ','đá bóng']],
  ['<span class="emo">📖</span><br>Bé dùng cái này để làm gì?','đọc',['bơi','hát','nấu']],
  ['<span class="emo">⚽</span><br>Bé dùng cái này để làm gì?','đá bóng',['ngủ','đọc','vẽ']],
  ['<span class="emo">🛁</span><br>Bé dùng cái này để làm gì?','tắm',['ngủ','vẽ','hát']],
  ['<span class="emo">🥄</span><br>Bé dùng cái này để làm gì?','xúc cơm',['vẽ','đọc','tắm']]]);
const VIET_MN = [mnSame, mnSame, mnSame,   // bản V0: mầm non nghe âm đầu, không hỏi chữ in hoa
  MN_RIDDLE, MN_RIDDLE, MN_DONGDAO, MN_NGHE, MN_NGHE, MN_TRAINGHIA, MN_LICHSU, MN_HOATDONG];
const VIET = {
  mn: VIET_MN,
  1:[ctFill, ctRight, toneQ, countWords, readName, vanOf, vanOf, vanFind, vanFind, digOf, digFind, doc1],   // bản V0: từ chỉ sự vật, hoạt động là bài lớp 2
  2:[doc2, doc2, van2, van2, spell2, spell2, proper2, capSent2, syn2, antoQ, theme2, wordKind2, sentType2, punct2],
  3:[doc3, doc3, van3, van3, spellInit, spellInit, hoiNga, properQ, syn3, antoQ, cmp3, findCompare, wordKind2, SENT34, SENT34, punct3, punct3, theme3, localQ],
  4:[wordKind4, proverbQ, findPerson, subjQ, findCompare, antoQ, spellInit, hoiNga, SENT34, properQ, ADVERB, ...VIET4_X],
  5:[synoQ, linkQ, POLY, compoundQ, wordKind4, proverbQ, hoiNga, ADVERB, HOMO, LINKSENT, PRONOUN, ...VIET5_X],
  6:[worksQ(6), rhetQ, layGhep, hanViet, synoQ, FOLK, ...VIET6_X],
  7:[worksQ(7), POEM_FORM, rhetQ, hanViet, layGhep, FOLK, ...VIET7_X],
  8:[worksQ(8), SENT_PURPOSE, rhetQ, hanViet, POEM_FORM, PARTICLE, GENRE, ...VIET8_X],
  9:[worksQ(9), MAXIM, rhetQ, SENT_PURPOSE, POEM_FORM, ISOL, GENRE, ...VIET9_X],
  10:[worksQ(10), MODE, rhetQ, POEM_FORM, STYLE, ARGUE, GENRE, hanViet, ...VIET10_X],
  11:[worksQ(11), MODE, rhetQ, MAXIM, STYLE, ARGUE, MOVE, ...VIET11_X],
  12:[worksQ(12), MODE, rhetQ, worksQ(11), STYLE, ARGUE, MOVE, GENRE, ...VIET12_X]
};
/* =========================================================
   KIỂU CÂU MỚI CHO TIẾNG VIỆT 1–5 (js/formats.js)
   ========================================================= */
const SENT5=['Em tưới cây mỗi buổi sáng.','Bà em kể chuyện rất hay.','Mùa xuân hoa đào nở rộ.','Chú chim nhỏ hót líu lo.','Cả lớp em chăm chỉ học.','Mẹ mua cho em cái áo.'];
const vWords=s=>s.replace(/[.,!?]/g,'').trim().split(/\s+/);
const vUniq=a=>new Set(a).size===a.length;
const vOrder=(words, key, ask)=>({fmt:'order', topic:'Sắp xếp thành câu', key:'order:'+key, items:words,
  ask:ask||'Bé chạm các tiếng theo đúng thứ tự để thành câu nhé!'});
const vSent=(list, max=6)=>()=>{ const s=pick(list.filter(x=>{ const w=vWords(x); return vUniq(w) && w.length>=3 && w.length<=max; })); return vOrder(vWords(s), s); };
const vGroup=fGroup, vMatch=fMatch;

/* ghép vần lớp 1: [tiếng, hình, âm đầu, vần, dấu ('' = thanh ngang)] */
const SPELL_WORDS = [
  ['bà','👵','b','a','huyền'], ['cá','🐟','c','a','sắc'], ['mẹ','👩','m','e','nặng'], ['bé','👶','b','e','sắc'], ['gà','🐔','g','a','huyền'],
  ['hổ','🐯','h','ô','hỏi'], ['cờ','🚩','c','ơ','huyền'], ['nho','🍇','nh','o',''], ['xe','🚗','x','e',''], ['mũ','🧢','m','u','ngã'],
  ['bò','🐄','b','o','huyền'], ['lá','🍃','l','a','sắc'], ['cua','🦀','c','ua',''], ['ngô','🌽','ng','ô',''], ['gấu','🐻','g','âu','sắc'],
  ['dê','🐐','d','ê',''], ['thỏ','🐰','th','o','hỏi'], ['voi','🐘','v','oi',''], ['chó','🐶','ch','o','sắc'], ['mèo','🐱','m','eo','huyền'],
  ['tôm','🦐','t','ôm',''], ['sao','⭐','s','ao',''], ['rùa','🐢','r','ua','huyền'], ['đũa','🥢','đ','ua','ngã'], ['khỉ','🐒','kh','i','hỏi'],
  ['trà','🍵','tr','a','huyền'], ['kem','🍦','k','em',''], ['sữa','🥛','s','ưa','ngã'], ['bút','✏️','b','ut','sắc'],
  ['pin','🔋','p','in',''], ['quà','🎁','qu','a','huyền'], ['ghế','💺','gh','ê','sắc'], ['giỏ','🧺','gi','o','hỏi']   // bản 231: thêm âm đầu p, qu, gh, gi
];
const SPELL_ONSET = {b:'bờ', c:'cờ', m:'mờ', g:'gờ', h:'hờ', nh:'nhờ', x:'xờ', l:'lờ', ng:'ngờ', d:'dờ', th:'thờ', v:'vờ', ch:'chờ', t:'tờ', s:'sờ', r:'rờ', 'đ':'đờ', kh:'khờ', tr:'trờ', k:'ca', n:'nờ', ph:'phờ',
  gi:'di', qu:'quờ', gh:'gờ kép', ngh:'ngờ kép', p:'pờ'};   // bản 231: chữ đưa cho giọng máy (phương án B), chủ dự án nghe thử trên iPad
const SPELL_TONE = {huyền:'◌̀', sắc:'◌́', hỏi:'◌̉', ngã:'◌̃', nặng:'◌̣'};
const vSpell = () => {
  const [word, pic, on, rime, tone] = pick(SPELL_WORDS);
  const onsets = shuffle(Object.keys(SPELL_ONSET).filter(x=>x!==on)).slice(0,2);
  const rimes = shuffle([...new Set(SPELL_WORDS.map(w=>w[3]))].filter(x=>x!==rime)).slice(0,1);
  const parts=[on, rime], tiles=[on, ...onsets, rime, ...rimes], disp={}, names={};
  [on, ...onsets].forEach(x=>names[x]=SPELL_ONSET[x]);
  if(tone){ const other=pick(Object.keys(SPELL_TONE).filter(x=>x!==tone));
    parts.push('T:'+tone); tiles.push('T:'+tone, 'T:'+other);
    for(const x of [tone, other]){ disp['T:'+x]=SPELL_TONE[x]; names['T:'+x]='dấu '+x; } }
  return {fmt:'spell', topic:'Ghép vần', key:'spell:'+word, word, pic, parts, tiles, disp, names, rightSay:word,
    ask:`Đây là ${word}. Bé kéo âm đầu, vần${tone?' và dấu thanh':''} vào ô để ghép thành tiếng ${word} nhé!`};
};
/* bản 104: kể chuyện theo tranh – bé xếp tranh theo trình tự câu chuyện; xếp xong gấu kể lại cả chuyện */
const MN_STORY = [
  [['🥚 Quả trứng','🐣 Gà con nở','🐥 Gà con lớn dần','🐔 Thành gà mái'],'Quả trứng nở ra gà con. Gà con ăn thóc, lớn dần, thành một cô gà mái.'],
  [['🌰 Gieo hạt','🌱 Hạt nảy mầm','🌿 Cây con','🌳 Cây lớn'],'Bé gieo hạt xuống đất. Hạt nảy mầm, thành cây con, rồi lớn thành cây to.'],
  [['☁️ Mây đen kéo đến','🌧️ Trời mưa','☀️ Mưa tạnh, nắng lên','🌈 Cầu vồng hiện ra'],'Mây đen kéo đến, trời đổ mưa. Mưa tạnh, nắng lên, cầu vồng hiện ra.'],
  [['🥚 Đập trứng','🥣 Trộn bột','🔥 Nướng bánh','🎂 Bánh chín thơm'],'Mẹ đập trứng, trộn bột, cho vào lò nướng. Bánh chín thơm phức.'],
  [['❄️ Tuyết rơi','⛄ Đắp người tuyết','☀️ Nắng lên','💧 Người tuyết tan'],'Tuyết rơi, các bạn đắp người tuyết. Nắng lên, người tuyết tan thành nước.'],
  [['🥚 Trứng bướm','🐛 Sâu con','🦋 Bướm bay'],'Từ quả trứng nhỏ nở ra sâu con. Sâu ăn lá rồi hoá thành bướm xinh.'],
  [['🛁 Tắm rửa','🦷 Đánh răng','📖 Nghe kể chuyện','😴 Đi ngủ'],'Buổi tối bé tắm, đánh răng, nghe mẹ kể chuyện rồi đi ngủ.'],
  [['🌸 Hoa táo nở','🍏 Quả táo xanh','🍎 Táo chín đỏ','😋 Bé ăn táo'],'Hoa táo nở, kết thành quả xanh. Quả chín đỏ, bé hái ăn thật ngon.'],
  [['😴 Ngủ dậy','👕 Mặc quần áo','🍚 Ăn sáng','🎒 Đi học'],'Buổi sáng bé ngủ dậy, mặc quần áo, ăn sáng rồi đi học.'],
  [['💧 Tưới nước cho hạt','🌱 Mầm nhú lên','🌷 Hoa nở','🐝 Ong đến hút mật'],'Bé tưới nước cho hạt. Mầm nhú lên, hoa nở, ong bay đến hút mật.']];
const VIET_TASKS = {
  mn: [
    ()=>{ const [items, story]=pick(MN_STORY);
      return {fmt:'order', topic:'Kể chuyện theo tranh', key:'story:'+items[0]+items[items.length-1], items, rightSay:story,
        ask:'Bé chạm các tranh theo đúng thứ tự câu chuyện nhé!'}; },
    ()=>{ const [items, story]=pick(MN_STORY);
      return {fmt:'order', topic:'Kể chuyện theo tranh', key:'story:'+items[0]+items[items.length-1], items, rightSay:story,
        ask:'Chuyện gì xảy ra trước, chuyện gì sau? Bé xếp tranh nhé!'}; },
    // tìm mọi tranh có tiếng bắt đầu bằng cùng một chữ (chạm đúng thì nghe tiếng đó)
    ()=>{ const L=pick(['C','D','H','V','G','CH']), ok=shuffle(MN_AMDAU.filter(x=>x[2]===L)).slice(0,3), no=shuffle(MN_AMDAU.filter(x=>x[2][0]!==L[0])).slice(0,6-ok.length);
      return {fmt:'find', move:'float', topic:'Âm đầu của tiếng', key:'find:'+L,
        scene:ok.map(x=>({e:x[0], ok:true, say:x[1]})).concat(no.map(x=>({e:x[0], ok:false}))),
        rightSay:`Giỏi quá! ${ok.map(x=>x[1]).join(', ')} – đều bắt đầu bằng chữ ${L}.`,
        ask:`Bé chạm vào tất cả tranh có tiếng bắt đầu bằng chữ ${L} nhé!`}; }
  ],
  1: [
    vSpell,
    ()=>{ const [x,y,A,B]=pick(CT_RULES), useB=Math.random()<0.5, [e,w]=pick(useB?B:A), pre=useB?y:x;
      return {fmt:'drag', topic:'Chính tả '+x+' / '+y, key:'drag:'+w, q:`${e} ☐${w.slice(pre.length)}`, tiles:[x,y], answer:[pre], rightSay:w,
        ask:`Đây là ${w}. Bé kéo chữ ${x} hay chữ ${y} vào ô trống nhé!`}; },
    ()=>{ const all=CT_RULES.flatMap(r=>[...r[2],...r[3]]), t=vMatch('Đọc tên hình', 'Bé nối mỗi hình với tên của nó nhé!', all, 3);
      t.names={}; t.pairs.forEach(([e,w])=>{ t.names[e]=w; t.names[w]=w; }); return t; },
    ()=>{ const [a,b]=shuffle(TONES.slice()).slice(0,2);
      return vGroup('Dấu thanh', `Bé kéo các tiếng có thanh ${a[0]} vào giỏ thanh ${a[0]}, tiếng có thanh ${b[0]} vào giỏ thanh ${b[0]} nhé!`,
        [{name:'Thanh '+a[0], words:a[1]},{name:'Thanh '+b[0], words:b[1]}], 2); },
    vSent(SENT1, 5)
  ],
  2: [
    vSent(SENT1),
    ()=>vGroup('Từ chỉ sự vật, hoạt động', 'Bé kéo từ chỉ sự vật và từ chỉ hoạt động vào đúng giỏ nhé!',
      [{name:'Sự vật', ic:'📦', words:W_SV},{name:'Hoạt động', ic:'🏃', words:W_HD}], 3),
    ()=>vMatch('Từ trái nghĩa', 'Bé nối mỗi từ với từ trái nghĩa của nó nhé!', ANTONYM, 4)
  ],
  3: [
    ()=>vMatch('Từ trái nghĩa', 'Bé nối mỗi từ với từ trái nghĩa của nó nhé!', ANTONYM, 4),
    ()=>vMatch('Từ có nghĩa giống nhau', 'Bé nối mỗi từ với từ có nghĩa giống nó nhé!', SYN3, 4),
    vSent(SENT3),
    ()=>vGroup('Từ chỉ sự vật, hoạt động, đặc điểm', 'Bé kéo mỗi từ vào đúng giỏ: sự vật, hoạt động hay đặc điểm.',
      [{name:'Sự vật', ic:'📦', words:W_SV},{name:'Hoạt động', ic:'🏃', words:W_HD},{name:'Đặc điểm', ic:'🎨', words:W_DD}], 2),
    vSent(SENT1)
  ],
  4: [
    ()=>vGroup('Danh từ, động từ, tính từ', 'Bé kéo mỗi từ vào đúng giỏ: danh từ, động từ hay tính từ.',
      [{name:'Danh từ', words:W_SV},{name:'Động từ', words:W_HD},{name:'Tính từ', words:W_DD}], 2),
    ()=>vMatch('Thành ngữ, tục ngữ', 'Bé nối mỗi câu tục ngữ với ý nghĩa của nó nhé!', PROVERB, 3),
    ()=>{ const [S,P]=pick(SUBJ.filter(([S,P])=>vWords(P).length+1<=6 && vUniq(vWords(P)))); return vOrder([S, ...vWords(P)], S+' '+P, 'Bé chạm các từ theo đúng thứ tự để thành câu nhé!'); }
  ],
  5: [
    ()=>vMatch('Từ đồng nghĩa', 'Bé nối mỗi từ với từ đồng nghĩa của nó nhé!', SYNONYM, 4),
    ()=>vGroup('Từ ghép và từ láy', 'Bé kéo mỗi từ vào đúng giỏ: từ láy hay từ ghép.', [{name:'Từ láy', words:LAY},{name:'Từ ghép', words:GHEP}], 3),
    vSent(SENT5)
  ]
};
function vietHint(q, g){ if(q && q.tip) return q.tip;   // GC5b: mẹo theo nhóm của bộ nghe / nhìn
  const t=String(q.topic||''); if(g!=='mn' && g>3) return '';
  if(/[Vv]ần/.test(t)) return tr('Mình đọc chậm, nghe phần cuối của tiếng nhé!','Say it slowly and listen to the end of the word!');
  if(/[Ââ]m đầu|chữ cái/.test(t)) return tr('Mình nghe tiếng đầu tiên phát ra nhé!','Listen to the very first sound!');
  if(/[Tt]hanh|dấu/.test(t)) return tr('Mình đọc lên thành tiếng, giọng đi lên hay đi xuống nhé?','Say it aloud – does your voice go up or down?');
  return tr('Mình đọc lại thật chậm từng tiếng nhé!','Let\'s read it again slowly, one word at a time!'); }
function startViet(stage){
  gradeGame(stage, {bank:VIET, tasks:VIET_TASKS, grades:['mn',1,2,3,4,5,6,7,8,9,10,11,12], hint:(q, g)=>typeof ViVocab==='object' ? ViVocab.hint(q, vietHint(q, g)) : vietHint(q, g),
    say: (q,g) => (g==='mn'||g<=3) ? [{lang:'vi', text:plain(q.q.replace(/\s*<u>.*?<\/u>\s*$/,'').replace(/<u>.*?<\/u>/g,'gì'))}] : '',
    sayRight: (q,g) => (g==='mn'||g<=3) && q.a.length>2 && !isEmo(q.a) ? [{lang:'vi', text:q.a}] : (g==='mn' && q.ex ? [{lang:'vi', text:q.ex}] : '')});
}
GAMES.viet = {ic:'📖', vi:'Tiếng Việt', en:'Vietnamese', bg:'#ef5350', start:startViet};
