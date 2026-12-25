'use strict';
/* =========================================================
   NHIỆM VỤ HÔM NAY + CHUỖI NGÀY + RƯƠNG VÀNG
   - Mỗi ngày 3 việc (mỗi khu 1 trò), chốt một lần trong ngày cho từng bé.
   - Một việc "xong" khi: mở rương cuối lượt / tô xong tranh / đọc hết truyện,
     còn trò không có lượt (ROUNDLESS) thì chơi đủ playMs.
   - Xong cả 3 việc: chuỗi ngày 🔥 tăng; mỗi tuần (từ thứ Hai) được lỡ 1 ngày ❄️.
   - Xong cả 3 việc còn được mở rương vàng 1 lần/ngày (sticker thêm, vượt giới hạn 3/ngày).
   ========================================================= */
const Quest = {
  ROUNDLESS: ['color','music','bedtime','retell','facts','wordtree','together'],   // trò không có lượt/rương: chơi đủ thời gian là xong
  playMs: 60000,
  _d(s){ const [y,m,d]=s.split('-').map(Number); return new Date(y, m-1, d); },
  _key(dt){ return todayKey(dt); },
  _add(s, n){ const d=this._d(s); d.setDate(d.getDate()+n); return this._key(d); },
  _gap(a, b){ return Math.round((this._d(b)-this._d(a))/864e5); },          // số ngày từ a tới b
  _week(s){ const d=this._d(s); d.setDate(d.getDate()-((d.getDay()+6)%7)); return this._key(d); },   // thứ Hai của tuần
  today(){
    const day=todayKey(); let q=store.get('quest', null);
    const repick = q && q.day===day && Array.isArray(q.ids) && !q.ids.length;   // ngày đầu chưa có trò nào bật → chọn lại
    if(!q || q.day!==day || !Array.isArray(q.ids) || !Array.isArray(q.done) || repick){
      const ids = typeof questPicks==='function' ? questPicks() : [];
      const old=store.get('today',{});                            // dữ liệu kiểu cũ trong cùng ngày
      const done = (old && old.day===dayKey() && Array.isArray(old.done)) ? old.done.slice() : [];
      q = repick ? {...q, ids} : {day, ids, done, gold:false}; store.set('quest', q);
    }
    return q;
  },
  /* việc đang hiện: bỏ trò bố mẹ vừa tắt giữa ngày (trò đó không còn phải làm) */
  active(){ const q=this.today(), av=typeof availGames==='function' ? availGames() : null; return av ? q.ids.filter(id=>av.includes(id)) : q.ids.slice(); },
  isDone(id){ return this.today().done.includes(id); },
  complete(){ const q=this.today(), a=this.active(); return a.length>0 && a.every(id=>q.done.includes(id)); },
  goldReady(){ return this.complete() && !this.today().gold; },
  mark(id){
    if(!id) return;
    const q=this.today(); if(q.done.includes(id)) return;
    q.done.push(id); store.set('quest', q);
    if(this.complete()) this._streakUp(q.day);
  },
  /* dữ liệu chuỗi đã kiểm (dữ liệu hỏng thì coi như chưa có chuỗi) */
  _streakData(){
    const r=store.get('streak', null)||{}, ok=v=>typeof v==='string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
    return {n: Math.max(0, Math.floor(+r.n)||0), last: ok(r.last)?r.last:null, freezeWeek: ok(r.freezeWeek)?r.freezeWeek:null};
  },
  /* các ngày lỡ giữa last và day (không tính 2 đầu) có "nghỉ" được hết không: mỗi ngày lỡ phải ở một tuần riêng
     chưa dùng ngày nghỉ. Trả về tuần cuối cùng dùng ngày nghỉ (hoặc s.freezeWeek nếu không lỡ ngày nào), false nếu không được */
  _bridge(s, day){
    const gap=this._gap(s.last, day); if(gap<1) return s.freezeWeek; if(gap>8) return false;
    let used=s.freezeWeek;
    for(let k=1;k<gap;k++){ const w=this._week(this._add(s.last,k)); if(w===used) return false; used=w; }
    return used;
  },
  _streakUp(day){
    const s=this._streakData();
    if(s.last===day) return;
    const fw = s.last ? this._bridge(s, day) : false;
    if(fw===false) s.n=1; else { s.n++; s.freezeWeek=fw; }
    s.last=day; store.set('streak', s);
  },
  /* chuỗi đang hiện: còn sống nếu các ngày lỡ trước hôm nay đều nghỉ được (hôm nay chưa xong thì chưa tính lỡ) */
  streak(){
    const s=this._streakData(), day=todayKey();
    const n = (s.last && s.last<=day && this._bridge(s, day)!==false) ? s.n : 0;
    return {n, frozen: s.freezeWeek===this._week(day)};
  }
};

/* rương vàng: 1 sticker thêm khi xong cả 3 việc, mỗi ngày 1 lần */
Reward.grantGold = function(){
  if(!Quest.goldReady()) return null;
  const q=Quest.today(); q.gold=true; store.set('quest', q);
  if(stickerCount()>=REWARD_STK.length) return {sticker:null, completedSet:null, full:true};
  return Stk.next();
};
Reward.showGold = function(){
  if(!Reward.on() || !Quest.goldReady()){ if(typeof goHome==='function') goHome(); return; }   // nút còn từ hôm qua (qua nửa đêm): vẽ lại màn hình chính
  const old=document.querySelector('.goldwrap'); if(old) old.remove();
  const wrap=el('div','chestwrap goldwrap'), box=el('div','chestbox');
  const chest=el('button','chest gold','🏆'), msg=el('div','chestmsg', tr('Rương vàng! Bé chạm vào nhé!','Golden chest! Tap it!')), btns=el('div','chestbtns');
  box.append(chest, msg, btns); wrap.appendChild(box); document.body.appendChild(wrap);
  say(tr('Bé làm xong nhiệm vụ hôm nay rồi! Mở rương vàng nào!','You finished today\'s quests! Open the golden chest!'));
  let opened=false;
  chest.onclick=()=>{
    if(opened) return; opened=true; stopSpeech();
    const g=Reward.grantGold(); chest.disabled=true; chest.classList.add('open');
    burstAt(chest, 30); confetti(); Mascot.cheer(); sfx.sparkle && sfx.sparkle();
    let talk;
    if(g && g.sticker){ chest.innerHTML=`<span class="stk-new">${g.sticker}</span>`; talk=tr('Bé được sticker vàng!','You got a golden sticker!');
      if(g.completedSet){ const cs=g.completedSet; box.insertBefore(setBadge(cs), btns); talk=tr(`Bé sưu tập đủ bộ ${cs.vi} rồi!`, `You completed the ${cs.en} set!`); }
      const book=el('button','btn',tr('📒 Xem sổ','📒 Open book')); book.onclick=()=>{ sfx.tap(); wrap.remove(); openStickerBook(); }; btns.appendChild(book); }
    else { chest.textContent='🎉'; talk=tr('Con làm xong cả ba việc hôm nay rồi!','You finished all three things today!'); }
    msg.textContent=talk; say(talk);
    const h=el('button','btn',tr('👍 Xong','👍 Done')); h.onclick=()=>{ sfx.tap(); stopSpeech(); wrap.remove(); if(!$('#home').hidden) renderHome(); };
    btns.appendChild(h);
  };
};
