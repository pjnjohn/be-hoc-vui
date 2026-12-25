'use strict';
/* =========================================================
   👪 CÂU GỢI Ý HỎI CON NGAY SAU MỖI LƯỢT VÀ MỖI TRUYỆN (bản 81)
   Nghiên cứu 2025: người lớn có sẵn câu để hỏi trẻ khi cùng đọc/chơi thì trẻ hiểu và nhớ hơn hẳn so với chỉ ngồi cạnh.
   Một dòng nhỏ ở màn rương / màn hết truyện, viết cho bố mẹ đọc; chạm 🔊 thì gấu đọc to. Bố mẹ tắt được ở trang bố mẹ.
   Câu xoay vòng, không lặp liền (store 'talkN' riêng từng bé).
   ========================================================= */
const TALK_LEARN = [
  ['Con vừa học {g}. Con chỉ cho bố mẹ một câu con làm đúng nhé!', 'You just did {g}. Show me one you got right!'],
  ['Trong {g}, câu nào khó nhất? Con đã nghĩ thế nào?', 'Which one in {g} was hardest? How did you work it out?'],
  ['Con đố lại bố mẹ một câu giống câu vừa rồi nhé!', 'Ask me a question like the one you just did!'],
  ['Con dạy bố mẹ điều con vừa học trong {g} nhé!', 'Teach me what you just learned in {g}!']];
const TALK_TOPIC = [
  ['Con vừa học {t}. Con kể cho bố mẹ nghe con đã làm gì nhé!', 'You just learned {t}. Tell me what you did!'],
  ['{t}: con tìm một ví dụ trong nhà mình cho bố mẹ xem nhé!', '{t}: can you find an example at home?']];
const TALK_PLAY = [
  ['Con thích gì nhất ở trò {g}?', 'What do you like most about {g}?'],
  ['Nếu con tự làm trò {g}, con sẽ thêm gì vào?', 'If you made {g} yourself, what would you add?']];
const TALK_STORY = {
  fun:   [['Đoạn nào trong truyện «{s}» làm con cười nhất?', 'Which part of "{s}" made you laugh most?'],
          ['Con kể lại truyện «{s}» cho bố mẹ nghe bằng ba câu nhé!', 'Tell me "{s}" in three sentences!']],
  rhyme: [['Bố mẹ và con cùng đọc lại bài «{s}», vừa đọc vừa vỗ tay theo nhịp nhé!', 'Say "{s}" together and clap along!'],
          ['Trong bài «{s}», con thích câu nào nhất?', 'Which line of "{s}" do you like best?']],
  any:   [['Trong truyện «{s}», con thích nhân vật nào nhất? Vì sao?', 'Who is your favourite in "{s}"? Why?'],
          ['Nếu con là nhân vật trong truyện «{s}», con sẽ làm gì?', 'If you were in "{s}", what would you do?'],
          ['Con kể lại truyện «{s}» cho bố mẹ nghe nhé!', 'Tell me the story of "{s}"!']]
};
/* bản 284 (KC1): câu gợi kể lại sau truyện và câu hỏi gợi mở sau trò ứng với trải nghiệm – CHỜ DUYỆT (lời tạm do AI viết) */
const TALK_RETELL = [
  ['Trong truyện «{s}» có những ai?', 'Who is in "{s}"?'],
  ['Bạn ấy trong truyện «{s}» gặp chuyện gì?', 'What happened in "{s}"?'],
  ['Rồi bạn ấy làm gì?', 'Then what did they do?'],
  ['Cuối cùng truyện «{s}» thế nào?', 'How did "{s}" end?'],
  ['Nếu là con, con làm gì?', 'What would you do?'],
  ['Lúc đầu truyện «{s}» có chuyện gì?', 'What happened at the start of "{s}"?'],
  ['Bạn ấy thấy thế nào khi gặp chuyện đó?', 'How did they feel about it?'],
  ['Con kể lại truyện «{s}» bằng ba câu: đầu tiên, sau đó, cuối cùng nhé!', 'Tell "{s}" in three parts: first, then, finally!'],
  ['Ai giúp bạn ấy trong truyện «{s}»?', 'Who helped in "{s}"?'],
  ['Con đặt một cái tên khác cho truyện «{s}» nhé!', 'Give "{s}" a new name!']];
const TALK_EXP = [
  ['Lúc chơi {g}, con thấy thế nào?', 'How did you feel playing {g}?'],
  ['Con đã làm gì đầu tiên trong {g}? Rồi sao nữa?', 'What did you do first in {g}? Then what?'],
  ['Con đã từng làm việc giống {g} ở ngoài đời chưa? Kể bố mẹ nghe nhé!', 'Have you done something like {g} in real life? Tell me!'],
  ['Trong {g}, chỗ nào con phải nghĩ lâu nhất?', 'Which part of {g} made you think the most?'],
  ['Nếu bạn con chơi {g}, con sẽ chỉ bạn thế nào?', 'How would you show a friend how to play {g}?'],
  ['Con kể bố mẹ nghe một chuyện xảy ra trong {g} nhé!', 'Tell me one thing that happened in {g}!'],
  ['Lần sau chơi {g}, con muốn thử gì mới?', 'What new thing will you try next time in {g}?'],
  ['Trong {g}, con thích nhất lúc nào? Vì sao?', 'What was your favourite moment in {g}? Why?'],
  ['Con có gặp gì khó trong {g} không? Con làm sao?', 'Was anything tricky in {g}? What did you do?'],
  ['Con vẽ hay kể lại {g} cho ông bà nghe nhé!', 'Tell grandma and grandpa about {g}!']];
/* MT3 (bản 364): câu cho Phòng vẽ. CHỜ DUYỆT */
const TALK_ART = [['Con kể bố mẹ nghe về bức tranh con vừa vẽ nhé!','Tell me about the picture you just made!'],['Mình cùng tìm trong nhà một đồ vật có màu con vừa dùng nhé!','Let\'s find something at home in a colour you just used!']];
/* KN1 (bản 368): câu theo tab của Kỹ năng sống. CHỜ DUYỆT */
const TALK_LIFE = {
  seq:[['Sáng nay con đã làm những việc gì, theo thứ tự nào?','What did you do this morning, in what order?'],['Con chỉ cho bố mẹ cách rửa tay thật sạch nhé!','Show me how to wash hands really well!']],
  feel:[['Hôm nay lúc nào con thấy vui nhất? Lúc nào con thấy giận?','When were you happiest today? When did you feel angry?'],['Hôm nay bố mẹ cũng có lúc thấy mệt. Con thì sao?','I felt tired at one point today. How about you?']],
  breath:[['Bố mẹ và con cùng thở 3 hơi như bạn rùa nhé!','Let\'s take 3 turtle breaths together!'],['Lúc nào trong ngày mình nên thở như bạn rùa?','When could we use turtle breathing?']],
  safe:[['Nếu lạc bố mẹ ở chợ, con sẽ làm gì?','If you lost me at the market, what would you do?'],['Trong nhà mình, chỗ nào con cần cẩn thận?','Where at home should you be careful?']],
  solve:[['Hôm nay ở lớp có chuyện gì khó không? Con đã làm gì?','Was anything tricky at school today? What did you do?'],['Khi hai bạn cùng muốn một món đồ chơi, mình làm thế nào nhỉ?','When two friends want the same toy, what can we do?']]
};
const Talk = {
  lifeTab:'',     // tab Kỹ năng sống đang mở (lifeskills.js đặt)
  story:null,     // truyện vừa đọc xong (stories.js đặt trước khi mở rương)
  on(){ return settings.talkTips!==false; },
  _pick(list){ const n=(+store.get('talkN',0)||0); store.set('talkN', n+1); return list[n%list.length]; },
  fill(t, m){ return t.replace(/\{(\w)\}/g, (_,k)=>m[k]||''); },
  /* câu cho trò / truyện vừa xong; null nếu không có gì hợp */
  now:null,       // bản 355 (TR1): câu riêng của phần vừa chơi {game, q:[vi,en]}, dùng một lần
  text(game){
    { const w=this.now; this.now=null; if(w && w.game===game && !this.story) return tr(w.q[0],w.q[1]); }
    const s=this.story;
    if(s){ const L=s.grp==='rhyme' ? TALK_STORY.rhyme : TALK_RETELL, q=this._pick(L), nm=tr(s.vi,s.en); return this.fill(tr(q[0],q[1]), {s:nm}); }   // bản 284 (KC1): sau truyện hỏi gợi kể lại
    const G=game && GAMES[game]; if(!G) return null;
    if(game==='life' && TALK_LIFE[this.lifeTab]){ const q=this._pick(TALK_LIFE[this.lifeTab]); return tr(q[0],q[1]); }
    if(game==='color'){ const q=this._pick(TALK_ART); return tr(q[0],q[1]); }
    const nm=tr(G.vi,G.en);
    let topic=null; try{ if(typeof Path!=='undefined' && Path.active && typeof Review!=='undefined' && Review.focus) topic=Review.focus.topic; }catch(e){}
    if(topic){ const q=this._pick(TALK_TOPIC); return this.fill(tr(q[0],q[1]), {t:topic, g:nm}); }
    let learn=false; try{ learn=homeLayout().some(d=>d.quest==='learn' && d.ids.includes(game)); }catch(e){}
    const q=this._pick(learn ? TALK_LEARN : TALK_PLAY.concat(TALK_EXP)); return this.fill(tr(q[0],q[1]), {g:nm});   // bản 284: trò chơi thêm câu hỏi gợi mở về trải nghiệm
  },
  /* dòng gợi ý cho bố mẹ */
  card(game){
    if(!this.on()) return null;
    const t=this.text(game); this.story=null; if(!t) return null;
    const c=el('div','talkcard'), b=el('button','talksay','🔊');
    c.innerHTML=`<span class="talkh">👪 ${tr('Bố mẹ hỏi bé:','Ask your child:')}</span> <span class="talkt"></span>`;
    c.querySelector('.talkt').textContent=t;
    b.setAttribute('aria-label', tr('Đọc to câu hỏi','Read the question aloud'));
    b.onclick=e=>{ e.stopPropagation(); sfx.tap(); say(t); }; c.appendChild(b);
    return c;
  }
};
