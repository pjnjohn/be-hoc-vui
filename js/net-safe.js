'use strict';
/* =========================================================
   🌐 TH5 (bản 333): AN TOÀN TRÊN MẠNG – 10 truyện ngắn chọn cách làm, nằm trong Kỹ năng sống. Lời CHỜ DUYỆT.
   Năm ý, mỗi ý hai truyện: chia sẻ có suy nghĩ · nhận ra lừa đảo · giữ mật khẩu · tử tế khi nhắn tin · thấy lạ thì hỏi người lớn.
   Mỗi truyện: 2 trang kể → chọn 1 trong 2–3 cách → chuyện xảy ra → trang kết luôn có người lớn tin cậy.
   Chọn chưa tốt thì bạn nhỏ trong truyện hỏi lại người lớn, rồi cũng tới trang kết: không phạt, không âm sai, không hình đáng sợ.
   Chưa ghi số tổng đài nào: chờ chủ dự án xác nhận. Lưu theo bé: netDone (KID_KEYS), tối đa 10 mã truyện.
   netStory() là khung truyện chọn đường dùng chung: truyện = {id, ic, vi, en, pages, ask, opts, end}
   trang = [hình, câu vi, câu en]; lựa chọn = [hình, vi, en, tốt?, trang kết quả]
   ========================================================= */
const NET_STORIES = [
  {id:'home', ic:'🏠', vi:'Bức ảnh trước nhà', en:'The photo by the house',
    pages:[['👧📷','Na chụp một bức ảnh thật đẹp trước cửa nhà.','Na takes a lovely photo in front of her house.'],['📷🏠','Trong ảnh thấy rõ số nhà và tên phố. Na muốn đăng cho mọi người xem.','The photo shows the house number and the street name. Na wants to post it for everyone.']],
    ask:['Na nên làm gì?','What should Na do?'],
    opts:[['👩','Hỏi mẹ trước khi đăng','Ask Mum before posting',1,['👧👩','Mẹ và Na chọn một bức ảnh khác, không thấy số nhà.','Mum and Na choose another photo, without the house number.']],
          ['📤','Đăng luôn','Post it right away',0,['👧🤔','Na thấy băn khoăn: người lạ có thể biết nhà mình. Na chạy đi hỏi mẹ, và mẹ giúp gỡ ảnh.','Na wonders: strangers could learn where we live. She asks Mum, and Mum helps take the photo down.']]],
    end:['🏠💛','Trước khi chia sẻ ảnh, mình hỏi người lớn tin cậy nhé.','Before sharing a photo, ask a grown-up you trust.']},
  {id:'school', ic:'🏫', vi:'Bạn mới trong trò chơi', en:'A new friend in the game',
    pages:[['👦🎮','Bi chơi trò xếp gạch trên mạng. Có một người bạn mới nhắn tin.','Bi plays a block game online. Someone new sends a message.'],['💬🏫','Người đó hỏi: "Bạn học trường nào, lớp nào thế?"','They ask: "Which school and class are you in?"']],
    ask:['Bi nên làm gì?','What should Bi do?'],
    opts:[['🙅','Không trả lời câu đó','Do not answer that',1,['👦👨','Bi để máy xuống và kể với bố. Bố bảo: "Con làm đúng rồi."','Bi puts the tablet down and tells Dad. Dad says: "You did the right thing."']],
          ['💬','Kể tên trường, tên lớp','Tell them the school and class',0,['👦👨','Bi thấy hơi lo nên hỏi bố. Bố xem tin nhắn và giúp Bi chặn người đó.','Bi feels a bit worried and asks Dad. Dad reads the message and helps Bi block that person.']]],
    end:['🏫🔒','Tên trường, tên lớp là chuyện riêng. Ai hỏi thì mình kể với người lớn.','Your school and class are private. If someone asks, tell a grown-up.']},
  {id:'gift', ic:'🎁', vi:'Bạn đã trúng quà!', en:'You won a prize!',
    pages:[['👧📱','Na đang xem tranh con vật trên máy của mẹ.','Na is looking at animal pictures on Mum\'s tablet.'],['🎁✨','Một dòng chữ hiện ra: "Bạn đã trúng quà! Bấm vào đây ngay!"','Words pop up: "You won a prize! Tap here now!"']],
    ask:['Na nên làm gì?','What should Na do?'],
    opts:[['👩','Không bấm, đưa mẹ xem','Do not tap, show Mum',1,['👩📱','Mẹ bảo: "Quà này không có thật." Mẹ đóng nó lại.','Mum says: "This prize is not real." She closes it.']],
          ['👆','Bấm vào xem có gì','Tap to see what it is',0,['👧👩','Trang lạ hỏi tên và số điện thoại. Na dừng lại và gọi mẹ. Mẹ đóng trang đó giúp Na.','A strange page asks for a name and phone number. Na stops and calls Mum. Mum closes the page.']]],
    end:['🎁🤔','Quà tự nhiên hiện ra thường không có thật. Mình đưa người lớn xem nhé.','Surprise prizes are often not real. Show a grown-up.']},
  {id:'coins', ic:'💎', vi:'Kim cương miễn phí', en:'Free diamonds',
    pages:[['👦🎮','Tí rất thích một trò chơi có nhiều viên kim cương.','Ti loves a game with lots of diamonds.'],['💬💎','Có người nhắn: "Cho tớ mượn máy của mẹ bạn, tớ tặng một nghìn kim cương."','Someone writes: "Use your mum\'s phone for me and I will give you a thousand diamonds."']],
    ask:['Tí nên làm gì?','What should Ti do?'],
    opts:[['🙅','Nói không và kể với mẹ','Say no and tell Mum',1,['👦👩','Mẹ khen Tí đã kể ngay. Hai mẹ con chặn tin nhắn đó.','Mum is glad Ti told her at once. They block the message together.']],
          ['📱','Lấy máy của mẹ','Take Mum\'s phone',0,['👦👩','Tí cầm máy lên rồi thấy không ổn. Tí hỏi mẹ, và mẹ giải thích: họ muốn lấy tiền trong máy.','Ti picks up the phone, but it feels wrong. He asks Mum, and she explains: they want the money on the phone.']]],
    end:['💎🔍','Ai hứa cho nhiều thứ quá dễ, mình dừng lại và hỏi người lớn.','If someone promises too much too easily, stop and ask a grown-up.']},
  {id:'pass', ic:'🔑', vi:'Mật khẩu của Lan', en:'Lan\'s password',
    pages:[['👧🔑','Lan có một mật khẩu để vào lớp học trên mạng.','Lan has a password for her online class.'],['👧👧','Bạn thân của Lan bảo: "Cho tớ biết mật khẩu đi, tụi mình là bạn mà."','Lan\'s best friend says: "Tell me your password, we are friends."']],
    ask:['Lan nên làm gì?','What should Lan do?'],
    opts:[['🤝','Nói: "Mật khẩu chỉ bố mẹ tớ biết thôi"','Say: "Only my parents know it"',1,['👧👧','Bạn gật đầu: "Ừ nhỉ!" Hai bạn vẫn chơi vui với nhau.','Her friend nods: "Oh, right!" They keep playing happily.']],
          ['🔑','Cho bạn mượn mật khẩu','Share the password',0,['👧👨','Hôm sau bài của Lan bị đổi lung tung. Lan kể với bố, và bố giúp Lan đặt mật khẩu mới.','The next day Lan\'s work is all mixed up. She tells Dad, and he helps her make a new password.']]],
    end:['🔑🏠','Mật khẩu chỉ mình và người lớn trong nhà biết.','Only you and the grown-ups at home know your password.']},
  {id:'code', ic:'🔢', vi:'Mã số trên máy bà', en:'The code on Grandma\'s phone',
    pages:[['👵📱','Máy của bà kêu "ting". Có một dãy số vừa được gửi tới.','Grandma\'s phone goes "ding". A row of numbers has arrived.'],['📞🔢','Có người gọi tới, bảo Mây: "Cháu đọc dãy số đó cho chú nhé."','Someone calls and tells May: "Read me those numbers, please."']],
    ask:['Mây nên làm gì?','What should May do?'],
    opts:[['👵','Không đọc, đưa máy cho bà','Do not read them, give Grandma the phone',1,['👵👧','Bà cúp máy và bảo: "Dãy số này là chìa khoá, không đọc cho ai cả."','Grandma hangs up and says: "Those numbers are like a key. We never read them out."']],
          ['🔢','Đọc dãy số','Read out the numbers',0,['👧👵','Mây đọc được hai số thì dừng lại hỏi bà. Bà cúp máy, rồi gọi bố mẹ Mây để kiểm tra.','May reads two numbers, then stops and asks Grandma. Grandma hangs up and calls May\'s parents to check.']]],
    end:['🔢🔒','Mã số gửi tới máy cũng là bí mật. Mình đưa máy cho người lớn.','Codes sent to a phone are secret too. Hand the phone to a grown-up.']},
  {id:'joke', ic:'🖼️', vi:'Bức ảnh chế giễu', en:'The unkind picture',
    pages:[['📱🖼️','Trong nhóm lớp, có bạn gửi một bức ảnh chế giễu Nam.','In the class chat, someone sends a picture making fun of Nam.'],['💬😄','Vài bạn cười và bảo Bi: "Gửi tiếp đi!"','Some friends laugh and tell Bi: "Pass it on!"']],
    ask:['Bi nên làm gì?','What should Bi do?'],
    opts:[['🛑','Không gửi, kể với cô giáo','Do not send it, tell the teacher',1,['👩‍🏫👦','Cô giáo nói chuyện với cả lớp. Bức ảnh được xoá đi.','The teacher talks with the class. The picture is deleted.']],
          ['💛','Nhắn hỏi thăm Nam','Send Nam a kind message',1,['👦👦','Nam thấy đỡ buồn. Hai bạn cùng đi kể với cô giáo.','Nam feels better. They go and tell the teacher together.']],
          ['📤','Gửi tiếp cho vui','Pass it on for fun',0,['👦👩‍🏫','Bi thấy Nam ngồi một mình. Bi xin lỗi Nam, rồi nhờ cô giáo giúp xoá ảnh.','Bi sees Nam sitting alone. He says sorry and asks the teacher to help delete it.']]],
    end:['💛💬','Ảnh làm bạn buồn thì mình không gửi tiếp, và kể với người lớn.','If a picture hurts someone, do not pass it on. Tell a grown-up.']},
  {id:'angry', ic:'💬', vi:'Tin nhắn lúc đang giận', en:'An angry message',
    pages:[['👧😠','Na và Lan cãi nhau vì một trò chơi. Na đang rất giận.','Na and Lan argue about a game. Na is very angry.'],['📱💬','Na gõ một câu thật khó nghe để gửi cho Lan.','Na types something unkind to send to Lan.']],
    ask:['Na nên làm gì?','What should Na do?'],
    opts:[['🌬️','Hít thở sâu, chưa gửi vội','Take a deep breath, do not send it yet',1,['👧👩','Na xoá câu đó và kể với mẹ. Một lúc sau Na hết giận.','Na deletes it and tells Mum. After a while she is not angry any more.']],
          ['📤','Gửi luôn','Send it',0,['👧👩','Gửi xong Na thấy khó chịu trong lòng. Na kể với mẹ, rồi nhắn xin lỗi Lan.','After sending it, Na feels bad inside. She tells Mum, then says sorry to Lan.']]],
    end:['🌬️💛','Lúc giận, mình chờ một chút rồi hãy nhắn. Khó quá thì nhờ người lớn giúp.','When you are angry, wait before you type. If it is hard, ask a grown-up to help.']},
  {id:'meet', ic:'🌳', vi:'Lời rủ ra công viên', en:'An invitation to the park',
    pages:[['👦🎮','Một người Tí chỉ quen trên mạng nhắn: "Tớ cũng thích khủng long đấy!"','Someone Ti only knows online writes: "I like dinosaurs too!"'],['💬🌳','Rồi người đó rủ: "Chiều nay ra công viên gặp tớ nhé. Đừng nói với ai."','Then they write: "Meet me at the park this afternoon. Do not tell anyone."']],
    ask:['Tí nên làm gì?','What should Ti do?'],
    opts:[['👨','Không đi, kể ngay với bố','Do not go, tell Dad at once',1,['👦👨','Bố ôm Tí: "Con kể với bố là rất đúng." Bố lo việc còn lại.','Dad hugs Ti: "Telling me was just right." Dad takes care of the rest.']],
          ['🌳','Trả lời: "Ừ, tớ sẽ ra"','Reply: "OK, I will come"',0,['👦👨','Tí nhớ câu "đừng nói với ai" và thấy lạ. Tí kể với bố trước khi đi. Bố giữ Tí ở nhà và lo việc còn lại.','Ti remembers "do not tell anyone" and it feels strange. He tells Dad first. Dad keeps him home and takes care of the rest.']]],
    end:['👨👦','Ai dặn "đừng nói với ai" thì mình càng cần kể với người lớn tin cậy.','If someone says "do not tell anyone", that is when to tell a grown-up you trust.']},
  {id:'scary', ic:'📺', vi:'Đoạn phim lạ', en:'A strange video',
    pages:[['👧📺','Mây đang xem phim hoạt hình thì máy tự chuyển sang phim khác.','May is watching a cartoon when another video starts by itself.'],['👧😟','Phim này làm Mây thấy sợ và khó chịu.','This video makes May feel scared and uneasy.']],
    ask:['Mây nên làm gì?','What should May do?'],
    opts:[['⏹️','Tắt đi và gọi mẹ','Turn it off and call Mum',1,['👧👩','Mẹ ngồi cạnh Mây, hai mẹ con chọn phim khác để xem cùng nhau.','Mum sits with May and they choose another film to watch together.']],
          ['🙈','Úp máy xuống, chạy đi tìm bà','Put it face down and find Grandma',1,['👧👵','Bà ôm Mây và tắt máy giúp. Mây kể cho bà nghe mình đã thấy gì.','Grandma hugs May and turns it off. May tells her what she saw.']],
          ['📺','Cố xem tiếp','Keep watching',0,['👧👩','Xem thêm một chút, Mây càng thấy khó chịu. Mây gọi mẹ, và mẹ tắt phim ngay.','After a bit more, May feels even worse. She calls Mum, and Mum turns it off right away.']]],
    end:['👩👧','Thấy gì làm mình sợ, mình tắt đi và kể với người lớn. Đó không phải lỗi của mình.','If something scares you, turn it off and tell a grown-up. It is not your fault.']}
];
const NetSafe = {
  done(){ const l=store.get('netDone', []); return Array.isArray(l) ? l.filter(x=>NET_STORIES.some(s=>s.id===x)) : []; },
  mark(id){ const l=this.done(); if(!l.includes(id)) store.set('netDone', l.concat(id)); },
  /* mở là vào ngay truyện chưa đọc đầu tiên; hàng hình trên cùng để đổi truyện */
  tab(area){
    const row=el('div','ns-row'), box=el('div','ns-box'); area.append(row, box); let stop=null;
    const bar=area.parentNode && area.parentNode.querySelector('.tabs'), cur=bar && bar.querySelector('.tab.on, .tab.active'); if(cur) bar.scrollLeft+=cur.getBoundingClientRect().left-bar.getBoundingClientRect().left-20;   // máy hẹp: đưa tab đang mở vào tầm nhìn
    const open=s=>{ if(stop) stop(); row.innerHTML=''; const D=NetSafe.done();
      NET_STORIES.forEach(x=>{ const b=el('button','ns-pick'+(x===s?' on':''), `<span>${x.ic}</span>${D.includes(x.id)?'<i>✓</i>':''}`); b.dataset.id=x.id; b.setAttribute('aria-label', tr(x.vi, x.en)); b.onclick=()=>{ sfx.tap(); open(x); }; row.appendChild(b); });
      const on=row.querySelector('.on'); row.scrollLeft=on.offsetLeft-row.clientWidth/2+30;
      stop=netStory(box, s, ()=>{ NetSafe.mark(s.id); const D2=NetSafe.done(); return NET_STORIES.find(x=>!D2.includes(x.id)); }, open); };
    const D=this.done(); open(NET_STORIES.find(x=>!D.includes(x.id)) || NET_STORIES[0]);
    return ()=>{ if(stop) stop(); };
  }
};
/* onEnd() được gọi khi tới trang kết, trả về truyện kế (hoặc không có); go(truyện) mở truyện đó. Trả về hàm dừng. */
function netStory(box, s, onEnd, go){
  let p=0, tm=0, live=true; const P=()=>s.pages.length;
  const page=([pic, vi, en], btns)=>{ clearTimeout(tm); box.innerHTML=''; const c=el('div','slp ns'), r=el('div','slprow'); c.append(el('div','ns-title', tr(s.vi, s.en)), el('div','slpic', pic), el('div','slptx', tr(vi, en)));
    btns.forEach(b=>r.appendChild(b)); const re=el('button','pbtn','🔊'); re.onclick=()=>say(tr(vi, en)); r.appendChild(re); c.appendChild(r); box.appendChild(c); return tr(vi, en); };
  const btn=(t, label, f)=>{ const b=el('button','pbtn', t); b.setAttribute('aria-label', label); b.onclick=()=>{ sfx.tap(); f(); }; return b; };
  const next=f=>{ const b=btn('➡️', tr('Trang sau','Next page'), f); b.classList.add('ns-next'); return b; }, back=f=>btn('⬅️', tr('Trang trước','Previous page'), f);
  const show=()=>{ say(page(s.pages[p], [...(p ? [back(()=>{ p--; show(); })] : []), next(()=>{ p++; p<P() ? show() : choose(); })])); };
  const choose=()=>{ clearTimeout(tm); box.innerHTML=''; const c=el('div','slp ns'), g=el('div','ns-opts'); c.append(el('div','ns-title', tr(s.vi, s.en)), el('div','slptx', '🤔 '+tr(s.ask[0], s.ask[1])));
    s.opts.forEach((o,i)=>{ const b=el('button','ns-opt', `<span>${o[0]}</span><b>${tr(o[1], o[2])}</b>`); b.dataset.i=i; b.onclick=()=>{ sfx.tap(); result(o); }; g.appendChild(b); });
    const r=el('div','slprow'); r.appendChild(back(()=>{ p=P()-1; show(); })); const ask=()=>say([tr(s.ask[0], s.ask[1]), ...s.opts.map(o=>tr(o[1], o[2]))]); const re=el('button','pbtn','🔊'); re.onclick=ask; r.appendChild(re);
    c.append(g, r); box.appendChild(c); ask(); };
  const result=o=>{ say(page(o[4], [back(choose), next(end)])); };
  const end=()=>{ const nx=onEnd(), b=nx && next(()=>go(nx)); const again=btn('🔁', tr('Đọc lại','Read again'), ()=>{ p=0; show(); }); const t=page(s.end, [again, ...(b ? [b] : [])]); box.firstChild.classList.add('ns-end');
    const my=box.firstChild; afterSay(t, ()=>{ if(!live || my!==box.firstChild || !nx) return; b.classList.add('autogo'); tm=setTimeout(()=>{ if(live && my===box.firstChild && box.isConnected) go(nx); }, 2500); }); };
  show(); return ()=>{ live=false; clearTimeout(tm); stopSpeech(); };
}
