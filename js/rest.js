'use strict';
/* =========================================================
   🌿 LỜI CHÀO DỪNG ÊM (bản 80)
   Bé chơi liền được một khoảng (bố mẹ chọn; từ bản 159 mặc định tắt) thì gấu gợi ý nghỉ và một việc ngoài màn hình.
   Hiện ở điểm dừng tự nhiên: lúc mở rương cuối lượt, lúc hết truyện, lúc về màn chính. Trò chơi tự do không có điểm dừng
   thì hiện sau thêm 5 phút. Không chặn, không đếm ngược, không mất gì: bé chọn "Nghỉ thôi" hoặc "Chơi thêm một chút".
   Chỉ đếm thời gian đang chơi (timeTick 10 giây/lần); máy tắt màn hình quá 10 phút thì đếm lại từ đầu.
   ========================================================= */
const REST_IDEAS = [
  ['💧','Bé uống một cốc nước nhé!','Drink a glass of water!'],
  ['👀','Bé nhìn ra cửa sổ, tìm ba thứ màu xanh nhé!','Look out of the window and find three green things!'],
  ['🖍️','Bé lấy giấy bút vẽ con vật bé thích nhé!','Draw your favourite animal on paper!'],
  ['🗣️','Bé kể cho bố mẹ nghe trò bé vừa chơi nhé!','Tell mum or dad about the game you just played!'],
  ['🦘','Bé nhảy lò cò mười cái nào!','Hop ten times!'],
  ['🧸','Bé xếp gọn đồ chơi giúp mẹ nhé!','Help tidy up your toys!'],
  ['🙆','Bé vươn vai thật cao, rồi cúi chạm ngón chân nhé!','Stretch up high, then touch your toes!'],
  ['🌱','Bé ra tưới cây cùng bố mẹ nhé!','Water the plants with mum or dad!'],
  /* MA1 (bản 252): việc nghỉ cho mắt – CHỜ DUYỆT. day:true = chỉ gợi ý ban ngày (6–18 giờ) */
  ['👀','Bé nhìn thật xa, tìm ba thứ ở xa nhất nhé!','Look far away and find the three farthest things!'],
  ['😌','Bé chớp mắt thật chậm mười lần nhé!','Blink very slowly ten times!'],
  ['🎵','Bé nhắm mắt, nghe gấu đếm tới hai mươi nhé!','Close your eyes while Bear counts to twenty!'],
  ['🍃','Bé ra sân hay ban công tìm một chiếc lá nhé!','Go out to the yard or balcony and find a leaf!', {day:true}],
  ['⚽','Bé ra sân chơi cùng bố mẹ nhé!','Go outside and play with mum or dad!', {day:true}]   // VD1 (bản 350) – CHỜ DUYỆT
];
/* MA1: lọc việc nghỉ theo giờ – việc ra ngoài chỉ gợi ý ban ngày */
function restIdeasNow(d){ const h=(d||new Date()).getHours(); return REST_IDEAS.filter(x=>!(x[3] && x[3].day) || (h>=6 && h<18)); }
const Rest = {
  sec:0, last:0, open:false, n:0,
  mins(){ const v=settings.breakMin; return v===undefined || v===null || v==='' ? 0 : Math.max(0, +v||0); },   // bản 159: mặc định Không nhắc (bố mẹ chọn số phút trong trang bố mẹ)
  /* gọi mỗi 10 giây khi bé đang trong một trò */
  tick(){
    const now=Date.now(); if(this.last && now-this.last>10*60*1000) this.sec=0;
    this.last=now; this.sec+=10;
    const m=this.mins(); if(m && this.sec>=m*60+300) this.maybe(true);   // trò chơi tự do: không có điểm dừng thì nhắc sau thêm 5 phút
  },
  due(){ const m=this.mins(); return !!m && this.sec>=m*60; },
  /* điểm dừng tự nhiên: hiện nếu đã tới giờ */
  maybe(now){
    if(this.open || !this.due()) return false;
    if($('.timeup') || $('#start') || ($('#parent') && !$('#parent').hidden) || document.querySelector('.pop:not(#start):not(.restpop)')) return false;
    if(now) this.show(); else setTimeout(()=>{ if(!this.open && this.due()) this.show(); }, 1800);
    return true;
  },
  show(){
    if(this.open) return; this.open=true;
    const IDS=restIdeasNow(), idea=IDS[(this.n++)%IDS.length], mins=Math.max(1, Math.round(this.sec/60));
    /* bản 213: bong bóng nhỏ của gấu ở góc màn (không phủ màn, bé vẫn chơi được), tự ẩn sau 8 giây */
    const p=el('div','restpop restnote'), c=el('div','card restcard');
    c.innerHTML=`<div class="restbear">🐻<span>😴</span></div><div class="word">${tr(`Bé chơi được ${mins} phút rồi!`, `You have played for ${mins} minutes!`)}</div>`
      +`<p class="restline">${tr('Mình nghỉ mắt một chút nhé.','Let\'s rest our eyes for a bit.')}</p><p class="restidea"><span>${idea[0]}</span> ${tr(idea[1], idea[2])}</p>`;
    const btns=el('div','restbtns'), stop=el('button','btn restok', tr('🌿 Nghỉ thôi','🌿 Take a break')), more=el('button','btn restmore', tr('▶️ Chơi thêm một chút','▶️ A little more'));
    let shut=false; const close=()=>{ if(shut) return; shut=true; clearTimeout(auto); p.classList.remove('restpop'); p.classList.add('out'); setTimeout(()=>p.remove(), 300); this.open=false; };
    stop.onclick=()=>{ sfx.tap(); stopSpeech(); close(); this.sec=0; if(typeof Metrics!=='undefined') Metrics.mark(); if(typeof goHome==='function' && currentGame) goHome(); say(tr('Con dừng đúng lúc rồi! Lát nữa mình chơi tiếp nhé!','Good time to stop! See you in a bit!')); };
    more.onclick=e=>{ if(e){ sfx.tap(); stopSpeech(); } close(); const m=this.mins()*60; this.sec=Math.max(0, m-Math.min(600, Math.round(m/2))); };   // nhắc lại sau nửa khoảng (tối đa 10 phút)
    /* VD1 (bản 350): nghỉ bằng cách vận động; bố mẹ tắt được. Đang ở trong bài vận động thì không cần */
    if(typeof VdMove==='object' && VdMove.hint() && currentGame!=='move'){ const mv=el('button','btn restmove', tr('🏃 Vận động 2 phút','🏃 Move for 2 minutes')); mv.onclick=()=>{ sfx.tap(); stopSpeech(); close(); this.sec=0; if(typeof Metrics!=='undefined') Metrics.mark(); if(currentGame) goHome(); VdMove.open(); }; btns.append(stop, mv, more); }
    else btns.append(stop, more);
    c.appendChild(btns); p.appendChild(c); document.body.appendChild(p);
    const auto=setTimeout(()=>more.onclick(), 8000);   // bé không chọn: coi như chơi thêm, nhắc lại sau nửa khoảng
    sfx.whoosh && sfx.whoosh();
    say([tr(`Bé chơi được ${mins} phút rồi! Mình nghỉ mắt một chút nhé.`, `You have played for ${mins} minutes! Let's rest our eyes.`), tr(idea[1], idea[2])]);
  }
};

/* ============ MA2 (bản 255): lần nhìn liền lâu nhất & buổi tối dịu ============
   EyeRun: mỗi tick 10 giây (timeTick) cộng vào lần nhìn đang chạy; màn tắt / không chơi quá 2 phút thì tính lần mới.
   Lưu lần dài nhất mỗi ngày (giây) theo bé, chỉ giữ 14 ngày. Chỉ bố mẹ thấy (một dòng trung tính trong thẻ ✨ Tuần này).
   Eve: bố mẹ bật "Buổi tối dịu" và đặt giờ ngủ (theo bé). Từ 1 giờ trước giờ ngủ tới 6 giờ sáng: body có lớp eve (màu ấm),
   tắt nhạc nền, ô 🌙 Giờ đi ngủ có dấu gợi ý. Không khoá trò nào, không popup. CHỜ DUYỆT. */
const EyeRun = {
  GAP:120e3, KEEP:14, cur:0, last:0,
  all(){ const o=store.get('eyeRun', null); return o && typeof o==='object' && !Array.isArray(o) ? o : {}; },
  tick(now){ now=now||Date.now(); if(now-this.last>this.GAP) this.cur=0; this.cur+=10; this.last=now;
    const k=todayKey(new Date(now)), o=this.all();
    if((+o[k]||0)<this.cur){ o[k]=this.cur; const ks=Object.keys(o).sort(); while(ks.length>this.KEEP) delete o[ks.shift()]; store.set('eyeRun', o); } },
  day(off){ const d=new Date(); d.setDate(d.getDate()-(off||0)); return +this.all()[todayKey(d)]||0; }
};
const Eve = {
  active:false,
  on(){ return store.get('eveOn', false)===true; },
  bed(){ const b=store.get('bedTime', '20:30'); return /^\d{1,2}:\d{2}$/.test(b) ? b : '20:30'; },
  /* đang trong khoảng dịu: từ (giờ ngủ − 60 phút) tới 6 giờ sáng hôm sau */
  inWindow(d){ d=d||(window.__eveNow ? new Date(window.__eveNow) : new Date()); const [h,m]=this.bed().split(':').map(Number), t=d.getHours()*60+d.getMinutes(), start=h*60+m-60;
    return start>=0 ? (t>=start || t<360) : (t>=start+1440 || t<360); },
  apply(){ const a=this.on() && this.inWindow(); const was=this.active; this.active=a; document.body.classList.toggle('eve', a);
    if(a!==was && typeof Music==='object'){ try{ Music.sync(); }catch(e){} } return a; }
};
setInterval(()=>Eve.apply(), 60000);
