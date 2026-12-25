'use strict';
/* =========================================================
   RƯƠNG CUỐI LƯỢT
   Sticker chỉ đến từ rương: mỗi lượt chơi xong rót 1 phần vào rương,
   đầy (NEED lượt) thì ra 1 sticker, tối đa DAILY sticker/ngày cho mỗi bé.
   Đã đủ trong ngày: rương dừng ở mức đầy, hôm sau lượt đầu tiên ra sticker ngay.
   ========================================================= */
const Reward = {
  NEED: 3,
  DAILY: 3,
  /* bản 157: rương sticker và rương vàng mặc định TẮT (bố mẹ: bảng chờ bé chạm sau vài lượt gây bất tiện).
     Tắt: hết lượt chỉ khen ngắn rồi tự chơi tiếp, không ra sticker, không rương vàng. Bố mẹ bật lại trong trang bố mẹ.
     Bài test tự động (BHV_TEST) giữ kiểu cũ khi chưa đặt, để các bài về sticker vẫn chạy. */
  on(){ return settings.stickers===true || (settings.stickers===undefined && !!window.BHV_TEST); },
  state(){
    const s = Object.assign({fill:0, day:todayKey(), today:0}, store.get('chest', {}));
    if(s.day !== todayKey()){ s.day = todayKey(); s.today = 0; }
    return s;
  },
  grant(){
    if(!this.on()){ if(typeof Quest!=='undefined') Quest.mark(currentGame); return {sticker:null, completedSet:null, fill:0, capped:false, full:false, off:true}; }
    const s = this.state();
    s.fill = Math.min(this.NEED, s.fill + 1);
    let full = stickerCount() >= REWARD_STK.length, sticker = null, completedSet = null;
    if(s.fill === this.NEED && s.today < this.DAILY && !full){
      const r = Stk.next(); s.today++; s.fill = 0; sticker = r.sticker; completedSet = r.completedSet; full = r.full;
    }
    store.set('chest', s);
    if(typeof Quest!=='undefined') Quest.mark(currentGame);   // xong lượt = xong việc của nhiệm vụ hôm nay
    return {sticker, completedSet, fill:s.fill, capped: s.fill === this.NEED && s.today >= this.DAILY, full};
  },
  roundsToNext(){ const s = this.state(); return Math.max(1, this.NEED - s.fill); },
  /* lần đầu dùng rương: giữ số sticker bé đã có theo cách tính cũ (theo sao) */
  migrate(){
    if(store.get('chest', null)) return;
    let n = 0; while(n < REWARD_STK.length && starsForStickers(n+1) <= stars) n++;
    store.set('stickerSeen', Math.max(+store.get('stickerSeen', 0) || 0, n));
    store.set('chest', {fill:0, day:todayKey(), today:0});
  }
};
Reward.migrate();

/* màn rương: hiện sau câu cuối của lượt, phủ lên vùng chơi (không bật giữa lượt) */
Reward.showChest = function(stage, {again, home, againLabel, homeLabel, info}){
  const old = stage.querySelector('.chestwrap'); if(old) old.remove();
  const wrap = el('div','chestwrap'), box = el('div','chestbox');
  const chest = el('button','chest','🎁'), msg = el('div','chestmsg', tr('Bé chạm vào rương nhé!','Tap the chest!'));
  const meter = el('div','chestmeter'), btns = el('div','chestbtns');
  const drawMeter = f => { meter.innerHTML=''; for(let i=0;i<Reward.NEED;i++) meter.appendChild(el('span','cm'+(i<f?' on':''))); };
  drawMeter(Reward.state().fill); if(!Reward.on()) meter.hidden = true;
  if(info) box.appendChild(el('div','chestinfo', info));   // điều bé vừa làm được (vd. "Bé đúng ngay 4 trên 5 câu!")
  const cando = typeof CanDo!=='undefined' ? CanDo.card(currentGame) : null;   // 🌟 chủ đề vừa vững: "Bé làm được: …!"
  if(cando) box.appendChild(cando);
  const chap = typeof Chapter!=='undefined' ? Chapter.card(currentGame) : null;   // 🗺️ qua hết một chương (bản 90)
  if(chap) box.appendChild(chap);
  if(typeof Metrics!=='undefined') Metrics.mark();   // 📊 hết lượt là chỗ dừng tự nhiên
  box.append(chest, msg, meter, btns); wrap.appendChild(box); stage.appendChild(wrap);
  /* bản 112 – lượt "thường" (lượt này chưa ra sticker, không có thẻ Bé làm được / chương / Học tiếp / rương vàng):
     không bắt bé chạm rương, không nhắc "còn mấy lượt nữa có sticker"; rương tự mở, khen ngắn rồi tự chơi tiếp sau vài giây.
     Bé chạm vào màn rương (hay có lời gợi ý nghỉ hiện ra) thì dừng tự chạy, bé tự chọn. Bài test tự động giữ kiểu cũ trừ khi bật BHV_QUICK. */
  const s0 = Reward.state(), willStk = Reward.on() && s0.fill + 1 >= Reward.NEED && s0.today < Reward.DAILY && stickerCount() < REWARD_STK.length;
  const quick = !willStk && (!Reward.on() || (!cando && !chap)) && !(typeof Path!=='undefined' && Path.active && Path.plan()) && !(Reward.on() && Quest.goldReady()) && (!window.BHV_TEST || window.BHV_QUICK);
  wrap.classList.toggle('quick', quick);
  sfx.whoosh && sfx.whoosh();
  if(!quick) say([info, cando ? cando.__say : '', chap ? chap.__say : '', Reward.on() ? tr('Hết lượt rồi! Bé mở rương xem có gì nào!','Round complete! Open the chest!') : ''].filter(Boolean));
  if(!Reward.on()) msg.textContent = '';
  let opened = false, held = false;
  wrap.addEventListener('pointerdown', e=>{ if(quick && !e.target.closest('.autogo')) { held = true; wrap.classList.add('held'); } }, true);
  chest.onclick = () => {
    if(opened) return; opened = true;
    const g = Reward.grant(); stopSpeech(); const gold = Reward.on() && Quest.goldReady();
    const kind = typeof Surprise!=='undefined' ? Surprise.chest() : ['', null];   // mỗi lần mở một kiểu hoạt cảnh (thưởng vẫn theo luật cũ)
    chest.classList.add('open'); if(kind[0]) chest.classList.add(kind[0]); chest.disabled = true;
    burstAt(chest, 24, kind[1] || undefined); confetti(); Mascot.cheer(); sfx.sparkle && sfx.sparkle();
    let talk;
    if(g.sticker){
      chest.innerHTML = `<span class="stk-new">${g.sticker}</span>`;
      msg.textContent = tr('Sticker mới!','New sticker!'); drawMeter(0);
      talk = tr('Bé được một sticker mới!','You got a new sticker!');
      if(g.completedSet){ const cs=g.completedSet; msg.textContent = tr(`Đủ bộ ${cs.vi}!`, `${cs.en} set complete!`); box.insertBefore(setBadge(cs), meter);
        talk = tr(`Bé sưu tập đủ bộ ${cs.vi} rồi! Có nền trang mới nữa!`, `You completed the ${cs.en} set! New page background!`); }
      const book = el('button','btn',tr('📒 Xem sổ','📒 Open book'));
      book.onclick = () => { sfx.tap(); openStickerBook(); }; btns.appendChild(book);
    } else {
      chest.textContent = pick(['🎉','🌈','🎆','🦄','🎊']); drawMeter(g.fill);
      const n = Reward.roundsToNext();
      talk = g.off ? praise() : g.full ? tr('Bé đã sưu tập đủ sticker rồi, giỏi quá!','You collected every sticker, amazing!')
           : g.capped ? tr('Hôm nay bé nhận đủ sticker rồi, giỏi quá!','That\'s all the stickers for today, well done!')   // bản 89: không hẹn trẻ quay lại
           : tr(`Còn ${n} lượt nữa là có sticker!`, `${n} more rounds for a sticker!`);
      msg.textContent = talk;
    }
    if(quick){ msg.textContent = ''; say([info || praise(), cando ? cando.__say : '', chap ? chap.__say : ''].filter(Boolean)); } else say(talk);   // tắt sticker: thẻ Bé làm được / chương vẫn hiện và đọc, nhưng không bắt bé chạm
    const a = el('button','btn'+(quick?' autogo':''),againLabel||tr('🔁 Chơi lượt nữa','🔁 Play again')), h = el('button','btn',homeLabel||tr('🏠 Về','🏠 Home'));
    a.onclick = () => { sfx.tap(); stopSpeech(); wrap.remove(); again(); };
    h.onclick = () => { sfx.tap(); stopSpeech(); wrap.remove(); home(); };
    btns.append(a, h);
    if(!quick && typeof Jokes!=='undefined') Jokes.attach(box, btns);   // lớp 1–5: gấu đố vui, nghe hay bỏ qua tuỳ bé
    if(!quick && typeof Talk!=='undefined'){ const tc=Talk.card(currentGame); if(tc) box.appendChild(tc); }   // 👪 một câu bố mẹ hỏi bé về lượt vừa xong
    if(typeof Rest!=='undefined') Rest.maybe();                                                      // 🌿 hết lượt: chỗ dừng tự nhiên để gợi ý nghỉ
    // bài mở từ nút Học tiếp: mời đi tiếp lộ trình
    if(typeof Path!=='undefined' && Path.active && Path.plan()){ const nx = el('button','btn pathnext',tr('▶️ Bài tiếp theo','▶️ Next lesson'));
      nx.onclick = () => { if(Path.busy) return; sfx.tap(); stopSpeech(); Path.go(true); }; btns.prepend(nx); }
    if(gold){ const gb = el('button','btn gold',tr('🏆 Rương vàng','🏆 Golden chest')); gb.onclick = () => { sfx.tap(); stopSpeech(); Reward.showGold(); }; btns.prepend(gb); }
    if(quick && !gold) later(()=>{ if(wrap.isConnected && !held && !document.querySelector('.pop') && !(box.querySelector('.chestjoke.open'))) a.click(); }, 2500);   // bản 114: 2,5 giây (bố mẹ chốt)
  };
  if(quick || !Reward.on()) later(()=>{ if(!opened) chest.onclick(); }, 500);   // tắt sticker: không bắt bé chạm rương
};

/* đếm lượt cho các trò tự làm vòng chơi: step(next) sau mỗi câu đúng, đủ len câu thì mở rương */
Reward.tracker = function(stage, len){
  let n = 0;
  return { len: len || roundLen(), step(next){ if(++n >= (len || roundLen())){ n = 0; Reward.showChest(stage, {again: next, home: goHome}); } else next(); } };
};
