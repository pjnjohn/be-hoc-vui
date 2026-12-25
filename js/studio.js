'use strict';
/* =========================================================
   🎬 STUDIO CỦA BÉ (bản 153, đang ẩn – bố mẹ bật trong danh sách trò)
   Bé quay clip 15 giây bằng camera trước: đội đồ như thật (tự bám đầu), có bạn nhảy nhún theo nhạc.
   Thiết kế: docs/superpowers/specs/2026-12-15-studio-quay-clip-design.md
   - Không gửi hình hay clip đi đâu. Camera tắt ngay khi rời Studio hay ẩn trang.
   - Bố mẹ tắt camera (settings.studioCam=false) hoặc bé từ chối quyền → phông vẽ sẵn.
   ========================================================= */
const STUDIO_BACKDROPS = [
  {id:'castle', c:['#fbe3f0','#d9c8f5'], dots:'#ffffffaa'},
  {id:'garden', c:['#e3f5da','#fff4cf'], dots:'#ffd9e8'},
  {id:'stars',  c:['#33386b','#7466b5'], dots:'#fff6c2'},
  {id:'sea',    c:['#cdeef8','#78b8de'], dots:'#ffffffb0'}
];
// vị trí vẽ một món theo khuôn mặt (toạ độ chuẩn hoá theo canvas W×H): tâm, bề rộng s (px), góc
function studioAnchor(item, face, W, H){
  const fw=face.w*W, off=(item.dy||0)*fw, rot=face.rot||0;
  return {x:face.x*W - Math.sin(rot)*off, y:face.y*H + Math.cos(rot)*off, s:(item.w||1)*fw, rot};
}
const STUDIO_TUNES = ['bouncy','party','disco','adventure','sea','forest','snow','night'];
const STUDIO_TUNE_NAME = {bouncy:['Vui nhộn','Bouncy','🎈'], party:['Tiệc tùng','Party','🎉'], disco:['Sàn nhảy','Disco','💃'], adventure:['Phiêu lưu','Adventure','🗺️'],
  sea:['Biển xanh','Ocean','🌊'], forest:['Khu rừng','Forest','🌳'], snow:['Tuyết rơi','Snow','❄️'], night:['Đêm sao','Starry night','🌙']};
const STUDIO_DRAG0 = {head:{x:0.5,y:0.2,s:0.28}, ears:{x:0.5,y:0.27,s:0.32}, eyes:{x:0.5,y:0.44,s:0.24}, cheek:{x:0.5,y:0.53,s:0.24}};   // bản SV: cỡ vừa, xếp gọn khi không thấy mặt
/* bản 188: lỗi trong Studio ghi vào sổ lỗi trên máy (ErrLog, telemetry.js) – không gửi đi */
function studioErr(e, where){ try{ ErrLog.add({msg:(e && e.name ? e.name+': ' : '')+((e && e.message) || e), where}); }catch(x){} }
/* bản 268 (SD3): sd_pick cũ có nhóm 'face' (một món trên mặt) – chuyển sang chỗ mới (eyes / nose / cheek) */
function studioMigratePick(p){ const o=(p && typeof p==='object') ? Object.assign({}, p) : {};
  if(o.face){ const it=(typeof STUDIO_ITEMS==='object' ? STUDIO_ITEMS : []).find(x=>x.id===o.face); if(it && it.group!=='face' && !o[it.group]) o[it.group]=o.face; delete o.face; }
  Object.keys(o).forEach(g=>{ if(!o[g]) delete o[g]; }); return o; }
const Studio = {
  state:{mode:'camera', video:null, stream:null, canvas:null, ctx:null, landscape:false, backdrop:'castle'},
  root:null, live:false, raf:0, _gen:0, _duck:null,
  /* bản 230 (SD1, L1): mỗi lúc một chế độ – free | card | dance | review | lib | cinema. Đọc thẳng từ trạng thái nên luôn đúng. */
  get mode(){ const R=this.root; if(!R) return 'free';
    if(R.querySelector('.sd-cinema')) return 'cinema';
    if(this.rec && this.rec.state==='review') return 'review';
    if(R.querySelector('.sd-review') || R.querySelector('.sd-libv:not(.sd-cardpick)')) return 'lib';
    if(typeof StudioDance==='object' && StudioDance.live) return 'dance';
    if((typeof StudioCards==='object' && StudioCards.cur) || R.querySelector('.sd-cardpick')) return 'card';
    return 'free'; },
  /* vào chế độ m: đóng chế độ cũ (thẻ, nhảy, lớp phủ) rồi mới mở cái mới. Xem clip / rạp phim mở từ thư viện thì giữ danh sách thư viện ở dưới.
     Xem lại clip vừa quay (review) không tắt thẻ hay điệu nhảy đang chạy – clip vẫn mang nhãn thẻ / nhảy. */
  enter(m){
    const R=this.root; if(!R) return;
    const inLib=m==='cinema' || m==='libview';
    if(this._cineEnd){ const f=this._cineEnd; this._cineEnd=null; f(); }
    if(this._lvEnd){ const f=this._lvEnd; this._lvEnd=null; f(); }
    if(m!=='review' && this.rec && this.rec.state==='review'){ const mm=this.rec.mime; this.reviewClose(); this.rec={state:'idle', mime:mm}; }
    R.querySelectorAll('.sd-libv').forEach(x=>{ if(!(inLib && !x.classList.contains('sd-cardpick'))) x.remove(); });
    const D=typeof StudioDance==='object' ? StudioDance : null, C=typeof StudioCards==='object' ? StudioCards : null;
    if(D && D.live && (m==='card' || m==='free' || m==='dance' || D.phase==='safe')) D.close();   // 📚 lúc đang nhảy: dừng nhảy (nhạc, bạn nhảy, thanh nhảy)
    R.querySelectorAll('.sdd-safe').forEach(x=>x.remove());
    if(C && C.cur && (m==='dance' || m==='free' || m==='chal')) C.stop(this);
    const Ch=typeof StudioChallenge==='object' ? StudioChallenge : null; if(Ch && Ch.cur && (m==='card' || m==='dance')) Ch.close(this);   // bản 274 (TK2): mỗi lúc một chế độ
    if(typeof StudioDuet==='object' && StudioDuet.cur && (m==='card' || m==='dance' || m==='chal' || m==='talk' || m==='cinema')) StudioDuet.stop(this);   // bản 282: song ca cũng là một chế độ
  },
  /* bản 230 (SD1, L3): xem lại thì vòng nhạc sống của Studio im (về 0 trong ~150 ms), đóng thì trả lại mức cũ */
  duckLoop(on){
    const A=this.audio; if(!A || !A.gain){ if(!on) this._duck=null; return; }
    const g=A.gain.gain, run=A.ctx.state==='running', t=A.ctx.currentTime, to=v=>{ try{ g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); if(run) g.setTargetAtTime(v, t, 0.05); else g.value=v; }catch(e){ g.value=v; } };
    if(on){ if(this._duck) return; this._duck={v:g.value}; to(0); }
    else { const d=this._duck; if(!d) return; this._duck=null; to(d.v); }
  },
  /* đặt mức vòng nhạc; đang im vì xem lại thì chỉ nhớ mức để trả lại sau */
  loopVol(v){ if(this._duck){ this._duck.v=v; return true; } return false; },
  /* bản 230 (SD1): đang quay thì 📚 💃 🎞️ tắt và mờ; đang nhảy thì 💃 🎞️ tắt, 📚 mờ nhưng vẫn chạm được để đổi sang thẻ học */
  ctlSync(){ const c=this._ctl; if(!c) return;   // gọi mỗi khung hình (loopBody) và ngay khi đổi trạng thái quay
    this.chipSync();
    const r=this.rec, busy=!!(r && (r.state==='count' || r.state==='rec' || r.state==='saving')), dz=typeof StudioDance==='object' && StudioDance.live, k=(busy ? 1 : 0)+(dz ? 2 : 0);
    if(k===this._ctlK) return; this._ctlK=k; if(this.root) this.root.classList.toggle('sd-busy', busy); if(busy) this.optsClose();   // bản 324: đang quay chỉ còn nút dừng, số giây còn lại, 🎤
    const set=(sel, off, dim)=>{ const b=c.querySelector(sel) || (this.root && this.root.querySelector(sel)); if(b){ b.disabled=off; b.classList.toggle('sd-dim', off || dim); } };
    set('.sd-cards', busy, dz); set('.sd-chal', busy, dz); set('.sd-dance', busy || dz, false); set('.sd-lib', busy || dz, false); },
  camAllowed(){ return settings.studioCam!==false && window.isSecureContext && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia); },
  sess(t){ try{ if(navigator.audioSession) navigator.audioSession.type=t; }catch(e){} },
  /* bản 188 (A): nút không bao giờ thoát im lặng vì clip kẹt ở 'count' / 'saving' – quá giờ thì tự gỡ */
  unstick(){ const r=this.rec; if(!r) return; const now=performance.now();
    if((r.state==='count' && now-(r.cs||now)>Math.max(5000, (r.cdTotal||this.cdMs())+2000)) || (r.state==='saving' && now-(r.ss||now)>6000)){ studioErr('kẹt '+r.state, 'studio.rec'); this.recCancel(); } },
  micAllowed(){ return settings.studioMic!==false && !!this.recMime(); },
  /* bản 188 (S3): đánh thức âm thanh ngay trong cú chạm – context đã đóng thì tạo mới, micro nối lại */
  wake(){ try{ let A=this.audio; if(A && A.ctx.state==='closed'){ this.audio=null; this._micSrc=null; A=null; }
      if(!A){ A=this.audioOn(); if(A && this._micWant) this.micAttach(); }
      if(A && A.ctx.state!=='running') A.ctx.resume().catch(e=>studioErr(e, 'studio.resume')); }catch(e){ studioErr(e, 'studio.wake'); } },
  /* bản 188 (S4): mọi nút – đánh thức âm thanh, chạy việc chính trong try/catch; một nút lỗi không kéo các nút khác */
  safe(fn, name){ const self=this; if(!fn || fn.__safe) return fn; const h=function(ev){ self.wake(); self.diag('▶ '+name);
      try{ const r=fn.call(this, ev); if(r && typeof r.catch==='function') r.catch(e=>{ studioErr(e, 'studio.'+name); self.note('Có chút trục trặc, bé bấm lại nhé!','Something went wrong, tap again!'); }); return r; }
      catch(e){ studioErr(e, 'studio.'+name); self.note('Có chút trục trặc, bé bấm lại nhé!','Something went wrong, tap again!'); } }; h.__safe=true; return h; },
  /* bản 188: chế độ chẩn đoán (bố mẹ bật) – in phần tử trên cùng tại điểm chạm và nút nào đã chạy */
  diag(t){ if(!settings.studioDiag || !this.root) return; let d=this.root.querySelector('.sd-diag'); if(!d){ d=el('div','sd-diag'); this.root.appendChild(d); } d.textContent=t+' · '+(d.textContent||'').slice(0, 90); },
  note(vi, en){ const n=this.root && this.root.querySelector('.sd-note'); if(!n) return; n.textContent=vi ? tr(vi,en) : ''; n.hidden=!vi; const pal=this.root.querySelector('.sd-pal'); if(pal && vi) pal.hidden=true; },   // có dòng báo thì ẩn bóng nói của cáo cho khỏi đè
  async camOn(){
    const st=this.state, gen=++this._gen;
    if(!this.camAllowed()){
      st.mode='backdrop';
      if(settings.studioCam===false) this.note('Bố mẹ đã tắt camera trong Studio. Bé dùng phông vẽ sẵn nhé!','Camera is turned off by a parent. Use a painted backdrop!');
      else this.note('Máy này chưa mở được camera. Bé dùng phông vẽ sẵn nhé!','The camera is not available. Use a painted backdrop!');
      return false;
    }
    try{
      /* bản 188: xin camera và micro trong MỘT lần (PWA iOS hay hỏng khi xin micro riêng sau camera). Track tiếng tắt cho tới khi bé bật 🎤.
         Micro bị từ chối / không có: xin lại chỉ camera để camera vẫn chạy, nhớ lý do để nút 🎤 báo nhẹ. */
      const V={facingMode:'user', width:{ideal:960}, height:{ideal:960}}, wantA=this.micAllowed();
      let s=null;
      if(wantA){ this.sess('play-and-record'); try{ s=await navigator.mediaDevices.getUserMedia({video:V, audio:{echoCancellation:true, noiseSuppression:true}}); this._micErr=''; }catch(e){ if(gen!==this._gen) return false; this._micErr=(e && e.name) || 'Error'; studioErr(e, 'studio.cam+mic'); } }
      if(!s){ this.sess('playback'); s=await navigator.mediaDevices.getUserMedia({video:V, audio:false}); }
      if(!this.live || gen!==this._gen || document.hidden){ s.getTracks().forEach(t=>t.stop()); return false; }
      st.stream=s; st.video.srcObject=s; st.mode='camera'; this.note('');
      s.getAudioTracks().forEach(t=>{ t.enabled=!!this._micWant; }); this._micSrc=null; if(this._micWant) this.micAttach();
      this.wake();
      this.camWatch(s); this.camWait(false); this._camTry=0;
      try{ await st.video.play(); }catch(e){}
      return true;
    }catch(e){
      if(gen!==this._gen) return false;
      st.mode='backdrop';
      this.note('Chưa mở được camera. Bố mẹ vào Cài đặt → Safari → Camera → Cho phép, rồi mở lại Studio. Bây giờ bé dùng phông vẽ sẵn nhé!',
        'Could not open the camera. A parent can allow it in Settings → Safari → Camera, then reopen Studio. For now, use a painted backdrop!');
      return false;
    }
  },
  /* bản 173: iOS có lúc tắt tiếng (mute) hoặc ngắt (ended) camera giữa chừng – có cuộc gọi, Siri, máy nóng…
     Hiện màn chờ thân thiện; tắt tiếng thì chờ 1,5 giây xem có tự trở lại, không thì mở lại camera (tối đa 3 lần: 1 – 2 – 4 giây). */
  camWatch(s){
    const vt=s.getVideoTracks()[0]; if(!vt) return;
    vt.onended=()=>this.camLost(s, 'ended'); vt.onmute=()=>this.camLost(s, 'mute');
    vt.onunmute=()=>{ if(this.state.stream===s){ clearTimeout(this._camT); this.camWait(false); } };
  },
  camLost(s, why){
    if(!this.live || this.state.stream!==s || document.hidden) return;
    if(why==='mute' && Date.now()-(this._micAt||0)<3000) return;   // bản 188: iOS có lúc tắt hình chốc lát khi micro vừa bật
    if(this.rec && (this.rec.state==='rec' || this.rec.state==='count')) this.recCancel();   // clip đang quay mất hình: bỏ, không lưu clip đen
    this.camWait(true); clearTimeout(this._camT);
    const retry=()=>{ if(!this.live || this.state.stream!==s) return;
      const vt=s.getVideoTracks()[0]; if(why==='mute' && vt && !vt.muted && vt.readyState==='live'){ this.camWait(false); return; }
      const n=this._camTry=(this._camTry||0)+1;
      if(n>3){ this.camOff(); this.camWait(false); this.state.mode='backdrop'; this.note('Camera đang bận. Bé dùng phông vẽ sẵn nhé, lát nữa mở lại Studio thử xem!','The camera is busy. Use a painted backdrop for now and try again later!'); return; }
      this.camOff(); this.camOn().then(ok=>{ if(!ok && this.live && this.state.mode!=='backdrop') this._camT=setTimeout(()=>this.camLost2(), 1000*Math.pow(2, n-1)); }); };
    this._camT=setTimeout(retry, why==='mute' ? 1500 : 300);
  },
  camLost2(){ const s=this.state.stream; if(s) this.camLost(s, 'ended'); else { this.camOn(); } },
  camWait(on){ const r=this.root; if(!r) return; let w=r.querySelector('.sd-wait');
    if(on && !w){ w=el('div','sd-wait', `<span>📷</span><b>${tr('Camera nghỉ một chút… Bé chờ xíu nhé!','The camera is taking a little break… one moment!')}</b>`); r.appendChild(w); }
    else if(!on && w) w.remove(); },
  camOff(){
    const st=this.state; this._gen++;
    if(st.stream) st.stream.getTracks().forEach(t=>{ t.onended=t.onmute=t.onunmute=null; t.stop(); });
    st.stream=null; if(st.video) st.video.srcObject=null;
  },
  size(){
    const st=this.state, c=st.canvas; if(!c || !this.root) return;
    const R=this.root.getBoundingClientRect(), dpr=Math.min(2, window.devicePixelRatio||1);
    /* bản 270 (TK1): khung dọc 9:16 (điện thoại, iPad dọc; iPad ngang thì bé chọn 📱) – canvas đứng giữa, hai bên nền pastel */
    const tall=this.frameMode()==='tall'; this.layout(tall); let r={width:R.width, height:R.height}, fx=0, fy=0;
    if(tall){ let h=R.height, w=h*9/16; if(w>R.width){ w=R.width; h=w*16/9; } fx=(R.width-w)/2; fy=(R.height-h)/2; r={width:w, height:h}; }
    Object.assign(c.style, tall ? {left:fx+'px', top:fy+'px', width:r.width+'px', height:r.height+'px'} : {left:'', top:'', width:'', height:''});
    this.root.style.setProperty('--sd-fx', fx+'px'); this.root.style.setProperty('--sd-fy', fy+'px'); this._fy=fy;
    this.dock();
    st.landscape = r.width>r.height;
    const k = this.rec && this.rec.big ? 960/Math.max(r.width, r.height, 1) : dpr;   // khi quay: cạnh dài 960 px, giữ đúng tỉ lệ khung
    c.width=Math.max(2, Math.round(r.width*k)); c.height=Math.max(2, Math.round(r.height*k));
  },
  /* bản 323 (SB1): chỗ đứng của nút quay, 🎞️ và các thanh nhắc theo chiều cao khay. Gọi mỗi khi khay đổi; không vẽ lại cỡ canvas */
  dock(){ const t=this._tray, R=this.root; if(!t || !R) return; const tl=R.classList.contains('sd-tall'), open=tl && t.classList.contains('sd-open'), css=(k, v)=>R.style.setProperty(k, v+'px'); R.classList.toggle('sd-topen', open);
    const tb=this._ctl && this._ctl.querySelector('.sd-traybtn'); if(tb) tb.classList.toggle('on', open);
    this.tabFit(); const th=t.offsetHeight, b=open && th ? th+14 : 14;
    if(tl){ css('--sd-dock-b', b); css('--sd-tray-h', Math.round(this._fy||0)+b+(open ? 76 : 96)); }
    else css('--sd-tray-h', t.offsetWidth>R.clientWidth*0.6 && th ? th+18 : 12); },   // khay nằm dưới thì đứng trên khay; khay dọc bên cạnh thì sát đáy
  /* hàng thẻ trượt ngang: bề rộng thẻ tính sao cho thẻ cuối lộ một nửa; đổi thẻ hay mở khay thì thẻ đang chọn về giữa */
  tabFit(){ const s=this._tray.querySelector('.sd-tabs'), W=s.clientWidth; if(!W || getComputedStyle(s).overflowX!=='auto'){ this._tabK=''; return; }
    const n=s.querySelectorAll('.sd-tab').length, full=n*62, k=Math.max(2, Math.floor((W-3)/62-0.5)), w=full<=W ? 56 : (W-3-k*6)/(k+0.5); this._tray.style.setProperty('--sd-tabw', w.toFixed(1)+'px');
    const key=this._tab+'|'+W; if(key===this._tabK) return; this._tabK=key; const on=s.querySelector('.sd-tab.on'); if(!on) return;
    const a=on.getBoundingClientRect(), b=s.getBoundingClientRect(); s.scrollLeft+=a.left+a.width/2-(b.left+b.width/2); },
  trayClose(){ if(this.root && this.root.classList.contains('sd-topen')){ this._tray.classList.remove('sd-open'); this.dock(); return true; } return false; },
  recBtn(){ return (this.root && this.root.querySelector('.sd-rec')) || (this._ctl && this._ctl.querySelector('.sd-rec')); },
  frameMode(){ const r=this.root && this.root.getBoundingClientRect(); if(!r || r.height>=r.width) return 'tall'; return r.height>=440 && store.get('studioFrame', 'wide')==='tall' ? 'tall' : 'wide'; },
  frameCan(){ const r=this.root && this.root.getBoundingClientRect(); return !!r && r.width>r.height && r.height>=440; },   // nút 📱/🖥️ chỉ ở iPad ngang
  frameToggle(){ if(this.rec && this.rec.state!=='idle') return; sfx.tap(); store.set('studioFrame', this.frameMode()==='tall' ? 'wide' : 'tall'); this.size();
    say(this.frameMode()==='tall' ? tr('Khung dọc','Tall frame') : tr('Khung ngang','Wide frame')); },
  /* khung dọc: nút quay ra giữa dưới, 🎞️ góc dưới trái, khay thành ngăn kéo (👑 mở / đóng); khung ngang: như cũ */
  layout(tall){ const R=this.root, c=this._ctl; if(!R || !c) return; const fb=R.querySelector('.sd-frame'); if(fb){ fb.hidden=!this.frameCan(); fb.textContent=tall ? '🖥️' : '📱'; fb.setAttribute('aria-label', tall ? tr('Khung ngang','Wide frame') : tr('Khung dọc','Tall frame')); }
    const short=!tall && innerHeight<=500 && innerWidth>innerHeight;   // bản 274: điện thoại ngang – cột nút quá cao, 🎞️ xuống góc dưới trái
    if(this._tall===tall && this._short===short) return; this._tall=tall; this._short=short; R.classList.toggle('sd-tall', tall); R.classList.toggle('sd-short', short);
    const rec=c.querySelector('.sd-rec') || R.querySelector('.sd-recdock .sd-rec'), lib=c.querySelector('.sd-lib') || R.querySelector('.sd-libdock .sd-lib'), tb=c.querySelector('.sd-traybtn');
    let dk=R.querySelector('.sd-recdock'), lk=R.querySelector('.sd-libdock'); if(!dk){ dk=el('div','sd-recdock'); lk=el('div','sd-libdock'); R.append(dk, lk); }
    if(tall){ if(rec) dk.appendChild(rec); if(lib) lk.appendChild(lib); } else { if(rec) c.insertBefore(rec, c.firstChild); if(lib){ if(short) lk.appendChild(lib); else c.appendChild(lib); } }
    if(tb) tb.hidden=!tall; this.optsClose(); if(fb){ if(tall) R.appendChild(fb); else c.insertBefore(fb, c.querySelector('.sd-lib')); } if(this._tray){ this._tray.classList.toggle('sd-drawer', tall); this._tray.classList.remove('sd-open'); } },
  trayToggle(){ const t=this._tray; if(!t) return; sfx.tap(); t.classList.toggle('sd-open'); this.dock(); },
  drawBackdrop(ctx, W, H){
    if(this.chosen && this.chosen.bg && typeof StudioBg==='object'){ ctx.drawImage(StudioBg.scene(this.chosen.bg, W, H), 0, 0); StudioBg.motes(ctx, this.chosen.bg, W, H, this.time()); return; }   // bản 167: phông bé chọn
    const b=STUDIO_BACKDROPS.find(x=>x.id===this.state.backdrop) || STUDIO_BACKDROPS[0];
    const g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,b.c[0]); g.addColorStop(1,b.c[1]); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    ctx.fillStyle=b.dots; for(let i=0;i<40;i++){ const x=(i*97%100)/100*W, y=(i*61%100)/100*H, r=(2+i%4)*W/400; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); }
  },
  // vẽ một khung: camera lật gương phủ kín (hoặc phông vẽ sẵn)
  drawBase(ctx, W, H){
    const v=this.state.video;
    if(this.state.mode==='camera' && v && v.readyState>=2 && v.videoWidth){
      if(this.chosen.shape && typeof StudioShape==='object' && StudioShape.draw(ctx, this, this.chosen.shape, W, H, v, this.time())) return;   // bản 272 (SD5): khuôn hình
      if(this.chosen.bg && typeof StudioBg==='object') return StudioBg.draw(ctx, this.chosen.bg, W, H, v, this.time());   // bản 167: thay phông nền
      const s=Math.max(W/v.videoWidth, H/v.videoHeight), w=v.videoWidth*s, h=v.videoHeight*s;
      ctx.save(); ctx.translate(W,0); ctx.scale(-1,1); ctx.drawImage(v, (W-w)/2, (H-h)/2, w, h); ctx.restore();
      if(this.chosen.warp && typeof StudioMesh==='object') StudioMesh.warp(ctx, this, W, H, v);   /* bản 280 (SD7): 🤪 mặt vui */
    } else this.drawBackdrop(ctx, W, H);
  },
  /* ---- đồ gắn: hình thật nếu có, không thì hình tạm vẽ một lần ---- */
  chosen:{}, _cache:{}, _tab:'head', _tray:null,
  _src(id){ if(STUDIO_ART.includes(id)) return 'img/studio/'+id+'.webp';
    const e=typeof STUDIO_3D==='object' && STUDIO_3D[id]; return e && e.pic ? 'img/studio/3d/'+id+'.webp' : ''; },   // bạn nhảy 3D có ảnh chụp sẵn (pic:true)
  allItems(){ return STUDIO_ITEMS.concat(typeof STUDIO_ANIMAL_ITEMS==='object' ? STUDIO_ANIMAL_ITEMS : [], typeof STUDIO_SHAPE_ITEMS==='object' ? STUDIO_SHAPE_ITEMS : [], typeof STUDIO_ITEMS2==='object' ? STUDIO_ITEMS2 : [], typeof STUDIO_BG_ITEMS==='object' ? STUDIO_BG_ITEMS : [], typeof STUDIO_STICKER_ITEMS==='object' ? STUDIO_STICKER_ITEMS : [], typeof STUDIO_MESH_ITEMS==='object' ? STUDIO_MESH_ITEMS : []).map(studioNorm); },   /* bản 279: 🌟 nhãn dán */
  item(id){ return studioNorm(this.item0(id)); },
  item0(id){ return STUDIO_ITEMS.find(x=>x.id===id) || (typeof STUDIO_ANIMAL_ITEMS==='object' && STUDIO_ANIMAL_ITEMS.find(x=>x.id===id)) || (typeof STUDIO_SHAPE_ITEMS==='object' && STUDIO_SHAPE_ITEMS.find(x=>x.id===id)) || (typeof STUDIO_ITEMS2==='object' && STUDIO_ITEMS2.find(x=>x.id===id)) || (typeof STUDIO_BG_ITEMS==='object' && STUDIO_BG_ITEMS.find(x=>x.id===id)) || (typeof STUDIO_STICKER_ITEMS==='object' && STUDIO_STICKER_ITEMS.find(x=>x.id===id)) || (typeof STUDIO_MESH_ITEMS==='object' && STUDIO_MESH_ITEMS.find(x=>x.id===id)) || (typeof StudioArt==='object' && /^art:/.test(id) ? StudioArt.item(id) : undefined); },   // bản 165: tranh của bé (js/studio-art.js)
  placeholder(it){
    const fr=it.group==='frame', bd=it.group==='buddy', W=fr?540:256, H=fr?960:bd?384:256;
    const c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d');
    const ch=bd && typeof STUDIO_CHARS==='object' && STUDIO_CHARS[it.id];
    if(ch){ x.translate(W/2, H-6); ch.draw(x, H-14, 0.3, 0.5); return c; }
    const ic=typeof STUDIO_TRAY_ICON==='object' && STUDIO_TRAY_ICON[it.id];   // bản SV: ô ✨ phép màu, rô-bốt 3D chưa tải – vẽ bằng code
    if(ic){ c.width=c.height=256; ic(c.getContext('2d'), 256); return c; }
    this._phN=(this._phN||0)+1; this._phIds=(this._phIds||[]).concat(it.id);
    x.textAlign='center'; x.textBaseline='middle';
    if(fr){ x.lineWidth=70; x.strokeStyle=it.c; x.globalAlpha=0.85; x.strokeRect(35,35,W-70,H-70); x.globalAlpha=1; x.font='64px sans-serif';
      for(let i=0;i<10;i++){ const t=i/10, p=i<5 ? [35+t*2*(W-70), 35] : [W-35-(t-0.5)*2*(W-70), H-35]; x.fillText(it.ic, p[0], p[1]); }
      for(let i=1;i<6;i++){ x.fillText(it.ic, 35, i*H/6); x.fillText(it.ic, W-35, i*H/6); } return c; }
    const g=x.createRadialGradient(W*0.4,H*0.35,10,W/2,H/2,W*0.6); g.addColorStop(0,'#ffffff'); g.addColorStop(1,it.c);
    x.fillStyle=g; x.beginPath(); if(bd){ x.ellipse(W/2,H*0.62,W*0.42,H*0.36,0,0,Math.PI*2); x.moveTo(W/2+W*0.26,H*0.22); x.arc(W/2,H*0.22,W*0.26,0,Math.PI*2); } else x.ellipse(W/2,H/2,W*0.46,H*0.4,0,0,Math.PI*2); x.fill();
    x.font=(bd?150:150)+'px sans-serif'; x.fillText(it.ic, W/2, bd?H*0.5:H/2+6); return c;
  },
  img(id){
    if(/^art:/.test(id)){ const it=this.item(id); if(!it) return null; const done=()=>this.refreshThumb(id), cut=this.chosen.buddy===id ? StudioArt.img(id, done) : StudioArt.cut[id] && StudioArt.cut[id].el;
      return cut || StudioArt.thumb(id, done) || this._artPh || (this._artPh=this.placeholder(it)); }
    const k=this._cache[id]; if(k) return k.el;
    const it=this.item(id); if(!it) return null;
    if(it.group==='bg' && typeof StudioBg==='object') return (this._cache[id]={el:StudioBg.thumb(id)}).el;   // bản 167: ảnh nhỏ của phông
    if(typeof STUDIO_DRAWN==='object' && STUDIO_DRAWN[id] && !STUDIO_ART.includes(id)) return (this._cache[id]={el:STUDIO_DRAWN[id]()}).el;   // bản 166: món vẽ bằng code
    const rec=this._cache[id]={el:this.placeholder(it)}, src=this._src(id);
    if(src){ const im=new Image(); im.onload=()=>{ if(this._cache[id]===rec){ rec.el=im; this.refreshThumb(id); } }; im.src=src; }
    return rec.el;
  },
  refreshThumb(id){ const t=this._tray && this._tray.querySelector('.sd-item[data-id="'+id+'"] canvas'); if(t) this.paintThumb(t, id); },
  paintThumb(cv, id){ const im=this.img(id), x=cv.getContext('2d'), W=cv.width, H=cv.height, w=im.width||im.naturalWidth, h=im.height||im.naturalHeight, s=Math.min(W/w, H/h)*0.92;
    x.clearRect(0,0,W,H); x.drawImage(im, (W-w*s)/2, (H-h*s)/2, w*s, h*s); },
  loadPick(){ const p=Mini.get('sd_pick', null); this.chosen = studioMigratePick(p);
    if(this.chosen.buddy && this.no3D(this.chosen.buddy)) delete this.chosen.buddy; },   // máy không có 3D: bạn nhảy chỉ có 3D thì thôi
  // bạn nhảy chỉ có bản 3D (không vẽ 2D, không có ảnh pic) trên máy không có WebGL2: ẩn khỏi khay, khỏi hiện emoji tạm
  no3D(id){ if(typeof StudioMesh==='object' && StudioMesh.hide(id)) return true;   /* bản 280: máy không có WebGL2 thì ẩn món cần lưới */
    const e=typeof STUDIO_3D==='object' && STUDIO_3D[id];
    return !!(e && !e.pic && !(typeof STUDIO_CHARS==='object' && STUDIO_CHARS[id]) && !(typeof Buddy3D==='object' && Buddy3D.supported())); },
  worn(){ return Object.keys(this.chosen).filter(g=>this.chosen[g] && STUDIO_SEL[g]==='many'); },
  unpick(g){ if(!this.chosen[g]) return; delete this.chosen[g]; Mini.set('sd_pick', this.chosen); sfx.tap(); this.renderTray(); },
  noneOf(tab){ const g=tab; if(g==='buddy'){ this.buddySwap(this.chosen.buddy, null); if(typeof StudioCrew==='object') StudioCrew.clear(); } if(this.chosen[g]){ delete this.chosen[g]; Mini.set('sd_pick', this.chosen); } sfx.tap(); this.renderTray(); },
  clearWorn(){ this.worn().forEach(g=>delete this.chosen[g]); if(typeof StudioStickers==='object') StudioStickers.clear(this); Mini.set('sd_pick', this.chosen); sfx.tap(); this.renderTray(); say(tr('Con bỏ hết đồ rồi','All taken off')); },
  pick(id){
    const it=this.item(id); if(!it || this.no3D(id)) return; const bd0=this.chosen.buddy;
    if(it.group==='sticker'){ if(typeof StudioStickers==='object') StudioStickers.add(this, id); return; }   /* bản 279 (SD9b): mỗi lần chạm dán thêm một nhãn */
    if(it.group==='buddy' && typeof StudioCrew==='object' && StudioCrew.pick(this, it)) return;   /* bản 283 (TN4): tối đa 3 bạn nhảy */
    if(it.sel==='many' && this.chosen[it.group]!==id && !this.chosen[it.group] && this.worn().length>=STUDIO_MAX_WORN){ this.note('Bé đeo nhiều quá rồi! Bỏ bớt một món nhé.','That is a lot! Take one thing off first.'); return; }
    if(this.chosen[it.group]===id) delete this.chosen[it.group]; else { if(this.drag0(it.group)){ this._active=it.group; this._touchAt=performance.now(); } this.chosen[it.group]=id; this._pickAt=performance.now(); if(this.rec==null || this.rec.state!=='rec') say(it.hint ? tr(it.hint[0], it.hint[1]) : biSay(it.vi, it.en));
      if(it.group==='hand' && this.face.mode!=='track' && this.face.status!=='loading') this.note('Máy này chưa nhận ra tay. Bé thử phép màu khác nhé!','This device cannot see hands yet. Try another magic!'); }
    if(this.chosen[it.group]===id && (it.group==='shape' || it.group==='frame')) delete this.chosen[it.group==='shape' ? 'frame' : 'shape'];
    if(this.chosen[it.group]===id){ if(it.group==='warp') ['mask','bg','shape','makeup'].forEach(g=>delete this.chosen[g]); else if(it.group==='makeup') ['mask','warp'].forEach(g=>delete this.chosen[g]); else if(['mask','bg','shape'].includes(it.group)){ delete this.chosen.warp; if(it.group==='mask') delete this.chosen.makeup; } }   /* bản 281: hoá trang không chung mặt nạ, mặt vui */   /* bản 280 (SD7): mặt vui đứng một mình (không chung mặt nạ, phông, khuôn) */   // bản 272 (SD5): khuôn và khung loại trừ nhau
    Mini.set('sd_pick', this.chosen); sfx.tap(); this.renderTray();
    if(it.group==='buddy' && this.chosen.buddy===id) this.load3D(id);
    if(it.group==='buddy') this.buddySwap(bd0, this.chosen.buddy);
  },
  tab(g){ if(g==='art') g='buddy'; if(g==='face') g='eyes'; if(g==='music'){ this.soundOpen(); return; } if(STUDIO_TABS_MANY.includes(g) || STUDIO_TABS_ONE.includes(g)){ this._tab=g; this._wornOn=false; this.renderTray(); } },
  buildTray(root){
    const tray=el('div','sd-tray'+(typeof levelNum==='function' && levelNum()<=0 ? ' sd-mn' : '')), tabs=el('div','sd-tabs'), row=el('div','sd-items');
    /* bản 268 (SD3): hai hàng thẻ – Đeo nhiều (xanh bạc hà) và Chọn 1 (tím nhạt); chữ ngắn dưới emoji. Mầm non thấy đủ mọi thẻ, chỉ ô to hơn. */
    [['many', STUDIO_TABS_MANY, ['Đeo nhiều','Wear many']], ['one', STUDIO_TABS_ONE, ['Chọn 1','Pick one']]].forEach(([k, L, nm])=>{ const r=el('div','sd-tabrow sd-'+k); r.setAttribute('aria-label', tr(nm[0], nm[1]));
      L.filter(g=>g!=='makeup' || (typeof StudioMesh==='object' && StudioMesh.makeupOn() && StudioMesh.supported())).forEach(g=>{ const n=STUDIO_GROUP_NAME[g], b=el('button','sd-tab', `<span>${n[2]}</span><b>${tr(n[0],n[1])}</b>`); b.dataset.g=g; b.setAttribute('aria-label', tr(n[0],n[1])); b.onclick=()=>{ sfx.tap(); this.tab(g); }; r.appendChild(b); }); tabs.appendChild(r); });
    this._wornOn=false; tray.append(tabs, row); root.appendChild(tray); this._tray=tray; this.renderTray();
  },
  renderTray(){
    const tray=this._tray; if(!tray) return; const row=tray.querySelector('.sd-items'), rk=this._tab+'|'+!!this._wornOn, sx=row.scrollLeft, sy=row.scrollTop; row.innerHTML='';
    if(this.renderWorn(row)){ this.safeAll(tray); this._rowK=''; this.dock(); return; }
    tray.querySelectorAll('.sd-tab').forEach(b=>b.classList.toggle('on', b.dataset.g===this._tab));
    let list=this.allItems().filter(x=>x.tab===this._tab && !this.no3D(x.id));
    const one=STUDIO_TABS_ONE.includes(this._tab);
    if(one){ const no=el('button','sd-item sd-none'+(this.chosen[this._tab] ? '' : ' on'), `<span>🚫</span><b>${tr('Không','None')}</b>`); no.dataset.id=''; no.setAttribute('aria-label', tr('Không','None')); no.onclick=()=>this.noneOf(this._tab); row.appendChild(no); }
    const artTab=this._tab==='buddy' && typeof StudioArt==='object';
    if(artTab) list=list.concat(StudioArt.items);   // 🎨 tranh của bé (js/studio-art.js) đứng sau các bạn nhảy
    list.forEach(it=>{
      const b=el('button','sd-item'+(studioNorm(it).sel==='many' ? ' sd-many' : '')+(this.chosen[it.group]===it.id || (it.group==='buddy' && typeof StudioCrew==='object' && StudioCrew.list().includes(it.id)) ?' on':'')), cv=document.createElement('canvas'); cv.className='sd-thumb'; cv.width=cv.height=112;
      b.dataset.id=it.id; b.setAttribute('aria-label', tr(it.vi, it.en)); b.title=it.vi+' · '+it.en; b.appendChild(cv); this.paintThumb(cv, it.id);
      if(typeof STUDIO_3D==='object' && STUDIO_3D[it.id]) b.appendChild(el('span','sd-3d','3D'));
      b.onclick=()=>this.pick(it.id); row.appendChild(b); });
    if(artTab && StudioArt.loaded && !StudioArt.items.length){   // bé chưa vẽ tranh nào: mời sang Phòng vẽ
      const e=el('button','sd-artnone', `<span>🎨</span><b>${tr('Bé vẽ một tranh ở Phòng vẽ, tranh sẽ nhảy ở đây!','Draw a picture in the Art Studio and it will dance here!')}</b>`);
      e.onclick=()=>{ sfx.tap(); openGame('color'); }; row.appendChild(e); }
    this.safeAll(tray); if(this._rowK===rk){ row.scrollLeft=sx; row.scrollTop=sy; } else row.scrollLeft=row.scrollTop=0; this._rowK=rk; this.dock();
  },
  /* bản 323 (SB1): không còn hàng "đang đeo" riêng. Nút 👑 kèm số món đứng đầu hàng đồ (chỉ khi đang đeo); chạm thì hàng đồ đổi thành các món đang đeo (chạm để bỏ) và 🧽 Bỏ hết; chạm lại thì về. Trả true nếu đang xem món đang đeo */
  renderWorn(row){ const L=this.worn().filter(g=>this.item(this.chosen[g])), nk=typeof StudioStickers==='object' ? StudioStickers.n() : 0, n=L.length+nk; if(!n) this._wornOn=false; if(!n) return false; const on=!!this._wornOn;
    const t=el('button','sd-wtog'+(on ? ' on' : ''), on ? '<span>↩️</span>' : `<span>👑</span><b>${n}</b>`); t.setAttribute('aria-label', on ? tr('Quay lại chọn đồ','Back to choosing') : tr('Đồ đang đeo','Wearing now')+': '+n); t.setAttribute('aria-pressed', String(on));
    t.onclick=()=>{ sfx.tap(); this._wornOn=!on; this.renderTray(); }; row.appendChild(t); if(!on) return false;
    this._tray.querySelectorAll('.sd-tab').forEach(b=>b.classList.remove('on'));
    const all=el('button','sd-item sd-wclear', `<span>🧽</span><b>${tr('Bỏ hết','Clear')}</b>`); all.onclick=()=>this.clearWorn(); row.appendChild(all);
    const chip=(cls, g, face, lb, fn)=>{ const c=el('button','sd-item sd-wchip '+cls); if(typeof face==='string') c.appendChild(el('span','',face)); else c.appendChild(face); c.appendChild(el('i','','×')); c.dataset.g=g; c.setAttribute('aria-label', lb); c.onclick=fn; row.appendChild(c); };
    L.forEach(g=>{ const it=this.item(this.chosen[g]), cv=document.createElement('canvas'); cv.width=cv.height=112; this.paintThumb(cv, it.id); chip('', g, cv, tr('Bỏ ','Take off ')+tr(it.vi, it.en), ()=>this.unpick(g)); });
    if(nk) chip('sdk-chip', 'sticker', '🌟', tr('Bỏ nhãn dán','Remove stickers'), ()=>{ StudioStickers.clear(this); sfx.tap(); this.renderTray(); });   /* bản 279 */
    return true; },
  safeAll(box){ if(box) box.querySelectorAll('button').forEach(b=>{ if(b.onclick && !b.onclick.__safe) b.onclick=this.safe(b.onclick, b.className.split(' ')[0]); }); },
  /* ---- nhận diện khuôn mặt (Worker) ---- */
  face:{mode:'drag', status:'off', fps:0, faces:[], worker:null, busy:false, last:0, seenAt:0, readyAt:0, count:0},
  faceStart(){
    const F=this.face; Object.assign(F, {mode:'drag', status:'off', fps:0, faces:[], busy:false, last:0, seenAt:0, readyAt:0, count:0});
    if(window.STUDIO_NO_FACE || typeof Worker==='undefined' || typeof createImageBitmap==='undefined') return;
    let w; try{ w=new Worker('js/studio-face-worker.js', {type:'module'}); }catch(e){ F.status='error'; return; }
    F.worker=w; F.status='loading';
    w.onerror=()=>{ F.status='error'; this.faceStop(); };
    w.onmessage=e=>{ const m=e.data||{};
      if(m.type==='ready'){ F.status='ready'; F.mode='track'; F.readyAt=performance.now(); F.count=0; }
      else if(m.type==='error'){ F.status='error'; F.err=m.msg; this.faceStop(); }
      else if(m.type==='seg-error'){ if(typeof StudioBg==='object'){ StudioBg.off='error'; StudioBg.err=m.msg; } }
      else if(m.type==='hand-ready'){ if(typeof StudioHand==='object') StudioHand.status='ready'; if(!F.fps){ F.readyAt=performance.now(); F.count=0; } }   // nạp mô hình tay làm Worker khựng: đo tốc độ lại từ đầu
      else if(m.type==='hand-error'){ if(typeof StudioHand==='object'){ StudioHand.off='error'; StudioHand.err=m.msg; } }
      else if(m.type==='faces'){ F.busy=false; F.count++; if(typeof StudioMesh==='object') StudioMesh.setRaw(this, m.mesh || null);   /* bản 280: chỉ giữ lưới của khung đang vẽ */
        if(m.hands && typeof StudioHand==='object'){ const c=this.state.canvas; if(c) StudioHand.set(m.hands.map(h=>({g:h.g, s:h.s, pts:this.mapPts(h.pts)})), c.width, c.height); }
        if(typeof StudioBg==='object'){ if(m.mask) StudioBg.setMask(m.mask); StudioBg.timing(m.segMs); }
        const now=performance.now(), el=now-F.readyAt;
        if(el>=3000 && !F.fps){ F.fps=F.count*1000/el; if(F.fps<6){ F.status='slow'; this.faceStop(); return; } }
        if(m.faces.length){ F.seenAt=now; F.faces=this.smooth(F.faces, m.faces.map(f=>this.mapFace(f))); if(typeof StudioExpr==='object') F.faces=StudioExpr.apply(F.faces, now); } } };
    w.postMessage({type:'init', base:new URL('vendor/mediapipe/', location.href).href});
  },
  faceStop(){ if(typeof StudioMesh==='object'){ StudioMesh.cur=null; StudioMesh._hold=false; } const F=this.face; if(F.worker){ try{ F.worker.terminate(); }catch(e){} } F.worker=null; F.busy=false; F.mode='drag'; F.faces=[]; },
  facePump(){
    const F=this.face, v=this.state.video, now=performance.now();
    if(F.status!=='ready' || F.busy || !F.worker || this.state.mode!=='camera' || !v || v.readyState<2 || now-F.last<66) return;
    F.busy=true; F.last=now;
    const seg=!!this.chosen.bg && typeof StudioBg==='object' && !StudioBg.off;   // bản 167: có phông thì tách nền luôn
    const hand=!!this.chosen.hand && typeof StudioHand==='object' && !StudioHand.off;   // bản 168: phép tay
    const mesh=typeof StudioMesh==='object' && StudioMesh.want(this);   // bản 280: lưới 468 điểm chỉ khi bé chọn món cần lưới
    createImageBitmap(v).then(bmp=>{ if(F.worker) F.worker.postMessage({type:'frame', bmp, t:now, seg, hand, mesh, mat:!F.fps || F.fps>=12}, [bmp]); else { bmp.close(); F.busy=false; } }).catch(()=>{ F.busy=false; });
  },
  // toạ độ khung camera (đã lật) → toạ độ chuẩn hoá trên canvas (camera phủ kín, cắt giữa)
  mapFace(f){
    const v=this.state.video, c=this.state.canvas; if(!v || !v.videoWidth || !c) return f;
    const W=c.width, H=c.height, k=Math.max(W/v.videoWidth, H/v.videoHeight), dx=(W-v.videoWidth*k)/2, dy=(H-v.videoHeight*k)/2;
    const mp=p=>({x:(dx+p.x*v.videoWidth*k)/W, y:(dy+p.y*v.videoHeight*k)/H}), o=Object.assign(mp(f), {w:f.w*v.videoWidth*k/W, rot:f.rot, yaw:f.yaw, pitch:f.pitch, pose:f.pose, ex:f.ex});
    if(f.pts){ o.pts={}; for(const n in f.pts) o.pts[n]=mp(f.pts[n]); }   // bản 166: điểm trên mặt
    return o;
  },
  smooth(old, nw){ return nw.map((f,i)=>{ const o=old[i]; if(!o || Math.abs(o.x-f.x)>0.2) return f; const m=(a,b)=>a+(b-a)*0.55;
    const r={x:m(o.x,f.x), y:m(o.y,f.y), w:m(o.w,f.w), rot:m(o.rot,f.rot), ex:f.ex};
    if(f.yaw!=null) r.yaw=o.yaw!=null ? m(o.yaw,f.yaw) : f.yaw; if(f.pitch!=null) r.pitch=f.pitch;
    if(f.pts){ r.pts={}; for(const n in f.pts){ const a=o.pts && o.pts[n], b=f.pts[n]; r.pts[n]=a ? {x:m(a.x,b.x), y:m(a.y,b.y)} : b; } }
    return r; }); },
  mapPts(pts){ const o={}; for(const n in pts) o[n]=this.mapFace({x:pts[n].x, y:pts[n].y, w:0, rot:0}); return o; },   // điểm tay → toạ độ canvas
  drawSlots(){ const m=this.chosen.mask; return m ? (typeof StudioMask==='object' && StudioMask.half(m) ? ['ears','head','cheek','nose'] : ['ears','head']) : ['ears','head','eyes','cheek','nose']; },   // bản 268: có mặt nạ thì mắt, mũi, má tạm ẩn; bản 273: nửa mặt nạ chỉ ẩn mắt   // bản 268: có mặt nạ thì mắt, mũi, má tạm ẩn
  drag0(g){ return STUDIO_DRAG0[g] || (typeof STUDIO_DRAG0_2==='object' && STUDIO_DRAG0_2[g]) || null; },
  /* ---- vẽ đồ ---- */
  dragPos:{}, _active:'head',
  pos(group){ if(!this.dragPos[group]) this.dragPos[group]=Object.assign({}, this.drag0(group)); return this.dragPos[group]; },
  dpr(){ const c=this.state.canvas; return c && c.clientWidth ? c.width/c.clientWidth : 1; },
  dragRect(group){ const c=this.state.canvas, id=this.chosen[group]; if(!c || !id) return null; const p=this.pos(group), im=this.img(id), d=this.dpr();
    const w=p.s*c.width, h=w*((im.height||im.naturalHeight)/(im.width||im.naturalWidth)); return {x:(p.x*c.width-w/2)/d, y:(p.y*c.height-h/2)/d, w:w/d, h:h/d}; },
  /* bản 230 (L8): tay nắm ↘ chỉ hiện 3 giây sau khi bé chạm một món; không vẽ vào ảnh nhỏ, ảnh chụp, clip */
  handleOn(){ return !this._noHandle && this.face.mode==='drag' && !!this.chosen[this._active] && !!this.drag0(this._active) && !(this.rec && this.rec.state==='rec') && performance.now()-(this._touchAt||-1e9)<3000; },
  handleRect(group){ const r=this.dragRect(group); if(!r) return null; return {x:r.x+r.w-26, y:r.y+r.h-26, w:52, h:52}; },
  drawItem(ctx, id, x, y, w, rot, sx){ const im=this.img(id); if(!im) return; const h=w*((im.height||im.naturalHeight)/(im.width||im.naturalWidth));
    ctx.save(); ctx.translate(x,y); if(rot) ctx.rotate(rot); if(sx && sx!==1) ctx.scale(sx, 1); ctx.drawImage(im, -w/2, -h/2, w, h); ctx.restore(); },
  /* bản 238 (TN1): máy đang nhận mặt được (hay đang tải mô hình) – không thấy mặt thì KHÔNG vẽ đồ ở chỗ cố định.
     Chỉ máy không nhận được mặt (STUDIO_NO_FACE, error, slow, off) mới kéo đồ bằng tay như cũ. */
  faceLive(){ const F=this.face; return (F.status==='ready' && F.mode==='track') || F.status==='loading'; },
  /* viền mặt mờ (chỉ ở lớp giao diện: không vẽ khi đang quay vì chỉ có một canvas) + nhắc nhẹ tối đa mỗi 6 giây */
  faceGhost(ctx, W, H){
    const now=performance.now(), rec=this.rec && this.rec.state==='rec'; this._lostAt=this._lostAt||now;
    if(!rec){ const t=now/1000, blink=now-(this._pickAt||-1e9)<600, a=blink ? 0.85 : 0.32+0.12*Math.sin(t*Math.PI*0.8), d=this.dpr();
      ctx.save(); ctx.globalAlpha=a; ctx.strokeStyle='#ffffff'; ctx.lineWidth=(blink ? 6 : 4)*d; ctx.setLineDash([14*d, 10*d]);
      ctx.beginPath(); ctx.ellipse(W*0.5, H*0.46, Math.min(W,H)*0.22, Math.min(W,H)*0.29, 0, 0, Math.PI*2); ctx.stroke(); ctx.restore(); this._ghostDrawn=(this._ghostDrawn||0)+1; }
    if(!rec && now-(this._noteAt||-1e9)>6000){ this._noteAt=now; this._faceNote=true; this.note('Đưa mặt vào khung nhé','Bring your face into the frame'); }
  },
  drawItems(ctx, W, H){
    const F=this.face, track=F.mode==='track' && F.faces.length && performance.now()-F.seenAt<800, live=!track && this.faceLive(), now=performance.now();
    const want=['mask','ears','head','eyes','cheek','nose'].some(g=>this.chosen[g]);
    // mặt quay lại: đồ hiện dần 150 ms + pop nhẹ (tối đa mỗi 2 giây)
    if(track && this._wasLost){ this._wasLost=false; this._backAt=now; this._lostAt=0; if(this._faceNote){ this._faceNote=false; this.note(''); } if(want && now-(this._popAt||-1e9)>2000){ this._popAt=now; try{ sfx.pop(); }catch(e){} } }
    if(live){ this._wasLost=true; if(want) this.faceGhost(ctx, W, H); }
    const fadeA=track ? Math.min(1, (now-(this._backAt||-1e9))/150) : 1; ctx.save(); if(fadeA<1) ctx.globalAlpha=fadeA;
    // 🎭 bản 174: mặt nạ che kín mặt bé, nhắm/há/cười theo bé (js/studio-mask.js); vẽ trước để mũ, tai đội lên trên
    if(this.chosen.makeup && !this.chosen.mask && typeof StudioMesh==='object' && StudioMesh.makeupOn()) StudioMesh.mask(ctx, this, W, H, this.chosen.makeup);   /* bản 281 (SD8): 💄 hoá trang (bố mẹ bật) */
    let mk=this.chosen.mask; if(mk && typeof StudioMesh==='object' && StudioMesh.isMesh(mk)){ if(track && this.state.video && typeof StudioMask==='object' && (this._mkN=(this._mkN||0)+1)%10===1) StudioMask.light(this.state.video, F.faces[0]);
      mk=StudioMesh.mask(ctx, this, W, H, mk); }   /* bản 280 (SD7): mặt nạ ôm mặt; không vẽ được thì mặt nạ thường thay */
    if(mk && typeof StudioMask==='object'){
      const hm=StudioMask.half && StudioMask.half(mk); if(track && this.state.video && (this._mkN=(this._mkN||0)+1)%10===1) StudioMask.light(this.state.video, F.faces[0]);   // bản 273 (SD6): ánh đèn quanh mặt, mỗi 10 khung
      if(track) F.faces.forEach(f=>{ const P=f.pts||{}, c=hm ? (P.eyeL && P.eyeR ? {x:(P.eyeL.x+P.eyeR.x)/2, y:(P.eyeL.y+P.eyeR.y)/2} : {x:f.x, y:f.y}) : (P.nose ? P.nose : {x:f.x, y:f.y+f.w*0.25});
        StudioMask.draw(ctx, mk, c.x*W, c.y*H, f.w*W*(hm ? 1.25 : 1.6), f.rot||0, Math.max(0.35, Math.cos(f.yaw||0)), f.ex, Math.max(0.6, Math.cos((f.pitch||0)*0.8)), StudioMask._lum); });
      else if(!live){ const p=this.pos('mask'), t=performance.now()/1000, b=this.beat||0.5, ph=(t%b)/b;   // không thấy mặt: tự chớp mắt, nhún miệng theo nhịp
        StudioMask.draw(ctx, mk, p.x*W, p.y*H, p.s*W, 0, 1, {blink:(t%3.6)<0.14 ? 1 : 0, mouth:0, smile:0.5+0.3*Math.sin(ph*Math.PI*2)}); } }
    this.drawSlots().forEach(g=>{ const id=this.chosen[g]; if(!id) return; const it=this.item(id); if(!it) return;
      if(track) F.faces.forEach(f=>{ (typeof studioAnchors==='function' ? studioAnchors(it, f, W, H) : [studioAnchor(it, f, W, H)]).forEach(a=>this.drawItem(ctx, id, a.x, a.y, a.s, a.rot, a.sx)); });
      else if(!live){ const p=this.pos(g); this.drawItem(ctx, id, p.x*W, p.y*H, p.s*W, 0); } });
    ctx.restore();
    // ✨ phép màu theo nét mặt + lưỡi cún (js/studio-fx.js)
    if(this.chosen.hand && typeof StudioHand==='object') StudioHand.step(W, H);
    if(typeof StudioFx==='object') StudioFx.step(ctx, W, H, this.chosen.fx, track ? F.faces : [], null, track && this.chosen.nose==='nose-puppy' && !this.chosen.mask);   // bản 230 (L8): không thấy mặt thì không phun ở chỗ cố định
    if(!track && !live && this.handleOn()){
      const h=this.handleRect(this._active), d=this.dpr(); if(h){ ctx.save(); ctx.fillStyle='#ffffffee'; ctx.strokeStyle='#c79bd8'; ctx.lineWidth=4*d;
        ctx.beginPath(); ctx.arc((h.x+h.w/2)*d, (h.y+h.h/2)*d, 18*d, 0, Math.PI*2); ctx.fill(); ctx.stroke();
        ctx.fillStyle='#7a5aa0'; ctx.font=(22*d)+'px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('↘', (h.x+h.w/2)*d, (h.y+h.h/2)*d); ctx.restore(); }
    }
  },
  onDown(e){
    if(typeof StudioStickers==='object' && StudioStickers.down(this, e)) return;   /* bản 279 (SD9b): nhãn dán kéo được cả khi máy nhận mặt */
    const c=this.state.canvas, b=c.getBoundingClientRect(), px=e.clientX-b.left, py=e.clientY-b.top, inR=r=>r && px>=r.x && px<=r.x+r.w && py>=r.y && py<=r.y+r.h;
    const canDrag=!this.faceLive();   // bản 238 (TN1): máy nhận được mặt thì đồ đi theo mặt, không kéo
    let g=null, mode='move';
    if(canDrag){ if(this.handleOn() && inR(this.handleRect(this._active))){ g=this._active; mode='size'; } else g=this.drawSlots().reverse().concat('mask').find(x=>this.chosen[x] && inR(this.dragRect(x))); }
    if(!g){ if(inR(this.buddyRect())){ this.buddySide = this.buddySide==='left' ? 'right' : 'left'; sfx.tap(); } else this.trayClose(); return; }   /* bản 323: chạm vào hình thì khay đóng */
    this._active=g; this._touchAt=performance.now(); e.preventDefault();
    const p=this.pos(g), x0=e.clientX, y0=e.clientY, p0=Object.assign({}, p), cw=b.width, ch=b.height;
    const mv=ev=>{ const dx=ev.clientX-x0, dy=ev.clientY-y0;
      this._touchAt=performance.now(); if(mode==='move'){ p.x=Math.max(0, Math.min(1, p0.x+dx/cw)); p.y=Math.max(0, Math.min(1, p0.y+dy/ch)); }
      else p.s=Math.max(0.08, Math.min(1.2, p0.s+(dx+dy)/cw)); };
    const up=()=>{ window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  },
  /* ---- nhạc của Studio (Web Audio: phát ra loa và vào clip) ---- */
  audio:null, _tune:'bouncy', _bufs:{},
  /* bản 164: nhạc nhảy sôi động dựng trong js/music-worker.js (renderDance). Chưa xong thì phát đoạn lặp cũ, xong thì đổi vào đúng phách.
     Giữ tối đa DANCE_CAP bài đã giải mã (~12 MB mỗi bài ở 48 kHz). Bài test tự động dùng đoạn lặp cũ trừ khi bật BHV_SONGS. */
  DANCE_CAP:3, _dance:{}, _danceOrder:[], _dw:null, _dwId:0, _dwWait:{}, _playing:null,
  get beat(){ const p=this._playing; if(p && p.beat) return p.beat; return (Music.THEMES[this._tune] || Music.THEMES.bouncy).step*2; },
  danceOn(){ return typeof Worker!=='undefined' && (!window.BHV_TEST || !!window.BHV_SONGS) && this._dw!==false; },
  danceAsk(name){
    if(this._dwWait[name]) return this._dwWait[name].p;
    if(!this.danceOn()) return Promise.resolve(null);
    if(!this._dw){ try{ this._dw=new Worker('js/music-worker.js'); this._dw.onmessage=e=>this.danceDone(e.data||{}); this._dw.onerror=()=>this.danceStop(true); }
      catch(e){ this._dw=false; return Promise.resolve(null); } }
    let res; const p=new Promise(r=>res=r), id=++this._dwId; this._dwWait[name]={p, res, id};
    this._dw.postMessage({type:'dance', id, style:name, v:0, level:0.32});
    return p;
  },
  danceDone(m){
    const name=Object.keys(this._dwWait).find(x=>this._dwWait[x].id===m.id); if(!name) return; const w=this._dwWait[name]; delete this._dwWait[name];
    w.res(m.buf ? {buf:m.buf, bpm:m.bpm, ms:m.ms} : null);
  },
  // rời Studio: dừng Worker (bài đang dựng bỏ đi); broken = Worker lỗi thì thôi không dùng nữa
  danceStop(broken){ const w=this._dw; this._dw=broken ? false : null; if(w) try{ w.terminate(); }catch(e){} Object.values(this._dwWait).forEach(x=>x.res(null)); this._dwWait={}; },
  danceKeep(name, item){
    this._dance[name]=item; this._danceOrder=this._danceOrder.filter(x=>x!==name).concat(name);
    while(this._danceOrder.length>this.DANCE_CAP){ const i=this._danceOrder.findIndex(x=>x!==this._tune); if(i<0) break; delete this._dance[this._danceOrder.splice(i,1)[0]]; }
  },
  // phát buf trên A; at = lúc bắt đầu (đúng phách của bài cũ để bạn nhảy không khựng)
  play(A, buf, beat, kind, at){
    const old=A.src, src=A.ctx.createBufferSource(), t=Math.max(A.ctx.currentTime, at||0); src.buffer=buf; src.loop=true; src.connect(A.gain);
    try{ old && old.stop(t); }catch(e){} src.start(t); A.src=src; A.t0=t; this._playing={name:this._tune, beat, kind};   // bản 269: dừng bài cũ rồi mới phát bài mới (cùng thời điểm t) – không bao giờ hai vòng nhạc
  },
  audioOn(){
    if(this.audio) return this.audio; const AC=window.AudioContext || window.webkitAudioContext; if(!AC) return null;
    const ctx=new AC(), gain=ctx.createGain(), dest=ctx.createMediaStreamDestination ? ctx.createMediaStreamDestination() : null;
    gain.connect(ctx.destination); if(dest) gain.connect(dest);
    ctx.onstatechange=()=>{ if(this.diag) this.diag('🔊 '+ctx.state); };   // bản 188: 'interrupted' sẽ được đánh thức ở cú chạm kế tiếp (wake)
    return (this.audio={ctx, gain, dest, src:null, t0:0});
  },
  audioOff(){ const A=this.audio; this.audio=null; this._duck=null; this._playing=null; this.danceStop(); if(!A) return; try{ A.src && A.src.stop(); }catch(e){} try{ A.ctx.close(); }catch(e){} },
  /* bản 269 (SD4): âm thanh một chỗ – tấm 🎵 (Không nhạc, 8 bài, Nhỏ / Vừa), lưu theo bé (sd_tune, sd_vol) */
  musVol(){ return settings.bgm===false ? 0 : (+Mini.get('sd_vol', 0.9)===0.45 ? 0.45 : 0.9); },
  tuneNone(){ this._tune='none'; const A=this.audio; if(A && A.src){ try{ A.src.stop(); }catch(e){} A.src=null; } this._playing=null; this._chipK=''; this.soundPaint(); },
  soundOpen(){ if(this._sound || !this.root) return; if(typeof StudioDance==='object' && StudioDance.live) return;
    const p=el('div','sd-sound'), h=el('div','sd-shead', '🎵 '+tr('Nhạc khi quay','Music for your clip')), g=el('div','sd-sgrid'), v=el('div','sd-svol');
    const none=el('button','sd-tnone', `<span>🚫</span><b>${tr('Không nhạc','No music')}</b>`); none.dataset.t='none'; none.onclick=()=>{ sfx.tap(); Mini.set('sd_tune', 'none'); this.tuneNone(); }; g.appendChild(none);
    STUDIO_TUNES.forEach(t=>{ const n=STUDIO_TUNE_NAME[t], b=el('button','sd-tune', `<span>${n[2]}</span><b>${tr(n[0],n[1])}</b>`); b.dataset.t=t; b.onclick=()=>{ sfx.tap(); Mini.set('sd_tune', t); this.tune(t); }; g.appendChild(b); });
    [[0.45, '🔉', ['Nhỏ','Soft']], [0.9, '🔊', ['Vừa','Normal']]].forEach(([x, ic, nm])=>{ const b=el('button','sd-vb', `${ic} ${tr(nm[0], nm[1])}`); b.dataset.v=x;
      b.onclick=()=>{ sfx.tap(); Mini.set('sd_vol', x); const A=this.audio; if(A && A.gain && !this.loopVol(this.musVol())) A.gain.gain.value=this.musVol(); this.soundPaint(); }; v.appendChild(b); });
    const x=el('button','sd-sclose','✕'); x.setAttribute('aria-label', tr('Đóng','Close')); x.onclick=()=>{ sfx.tap(); this.soundClose(); };
    p.append(x, h, g, v); this.root.appendChild(p); this._sound=p; this.safeAll(p); this.soundPaint();
    this._soundOut=e=>{ if(this._sound && !this._sound.contains(e.target) && !(e.target.closest && e.target.closest('.sd-music'))) this.soundClose(); };   // chạm ra ngoài thì đóng
    setTimeout(()=>{ if(this._sound===p) this.root.addEventListener('pointerdown', this._soundOut, true); }, 0); },
  soundClose(){ const p=this._sound; this._sound=null; if(p) p.remove(); if(this._soundOut && this.root) this.root.removeEventListener('pointerdown', this._soundOut, true); this._soundOut=null; },
  soundPaint(){ const p=this._sound; if(!p) return; p.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on', b.dataset.t===this._tune)); const v=this.musVol()||0.9; p.querySelectorAll('.sd-vb').forEach(b=>b.classList.toggle('on', +b.dataset.v===v)); },
  async tune(name){
    if(name==='none') return this.tuneNone();
    if(!Music.THEMES[name]) return; this._tune=name; this._chipK=''; this.soundPaint();
    const A=this.audioOn(); if(!A) return;
    const lv=this.musVol(); if(!this.loopVol(lv)) A.gain.gain.value=lv;
    try{ if(A.ctx.state!=='running') await A.ctx.resume(); }catch(e){}
    if(this._tune!==name || this.audio!==A) return;
    // bài nhảy đã dựng: phát ngay
    const ready=this._dance[name];
    if(ready){ this.play(A, ready.buf, ready.beat, 'dance'); this.danceKeep(name, ready); return; }
    // bố mẹ tắt nhạc thì không dựng bài mới (clip quay ra không có nhạc), chỉ giữ đoạn lặp cũ cho nhịp bạn nhảy
    const wantDance=settings.bgm!==false && this.danceOn();
    let buf=this._bufs[name];
    if(!buf){ try{ const url=Music.make(name, 0.32), ab=await (await fetch(url)).arrayBuffer(); URL.revokeObjectURL(url);
      buf=this._bufs[name]=await new Promise((res,rej)=>A.ctx.decodeAudioData(ab, res, rej)); }catch(e){ return; } }
    if(this._tune!==name || this.audio!==A) return;
    this.play(A, buf, Music.THEMES[name].step*2, 'loop');
    if(!wantDance) return;
    const got=await this.danceAsk(name); if(!got || this.audio!==A) return;
    let dec; try{ dec=await new Promise((res,rej)=>A.ctx.decodeAudioData(got.buf, res, rej)); }catch(e){ return; }
    const item={buf:dec, beat:60/got.bpm, ms:got.ms}; this.danceKeep(name, item);
    if(this._tune!==name || this.audio!==A || !this._playing || this._playing.kind!=='loop') return;
    // đổi vào phách kế tiếp của đoạn lặp đang phát
    const ob=this._playing.beat, now=A.ctx.currentTime, next=A.t0+Math.ceil((now-A.t0)/ob+0.05)*ob;
    this.play(A, dec, item.beat, 'dance', next);
  },
  time(){ const A=this.audio; return A && A.src ? A.ctx.currentTime-A.t0 : performance.now()/1000; },
  /* ---- bạn nhảy ---- */
  buddySide:'left',
  buddyPose(t){
    const b=this.beat, ph=((t%b)+b)%b/b, calm=isCalm(), k=calm ? 0.3 : 1;
    return {dy:calm ? 0 : -Math.abs(Math.sin(Math.PI*ph))*0.05, rot:calm ? 0 : 0.08*Math.sin(Math.PI*t/b), sx:1+0.03*k*Math.cos(2*Math.PI*ph), sy:1-0.03*k*Math.cos(2*Math.PI*ph), arm:0.6*Math.sin(2*Math.PI*t/b)};
  },
  buddyRect(){
    const id=this.chosen.buddy, c=this.state.canvas; if(!id || !c) return null;
    const cr=c.getBoundingClientRect(), Wc=cr.width, Hc=cr.height; let r=Wc, b=Hc;
    if(this._tray && !this._tray.hidden){ const t=this._tray.getBoundingClientRect(); if(t.top-cr.top > Hc*0.5) b=t.top-cr.top-6; else if(t.left-cr.left > Wc*0.5) r=t.left-cr.left-6; }
    if(this._tall){ const dk=this.root && this.root.querySelector('.sd-recdock'), q=dk && dk.getBoundingClientRect(); if(q && q.height) b=Math.min(b, q.top-cr.top-6); }   // bản 270: khung dọc – bạn nhảy đứng trên nút quay ở giữa dưới
    const im=this.img(id); if(!im) return null; const ar=(im.width||im.naturalWidth)/(im.height||im.naturalHeight), h=Math.min(b*0.6, (r*0.42)/ar), w=h*ar, m=Math.max(8, r*0.03);
    return {x:this.buddySide==='left' ? m : r-w-m, y:b-h, w, h};
  },
  /* ---- bạn nhảy 3D (js/studio-3d.js): tải ở nền, chưa xong hay lui về 2D thì vẽ 2D như cũ ---- */
  _3dId:null, _3dAt:0,
  buddy3D(){ const id=this.chosen.buddy; return !!(id && typeof STUDIO_3D==='object' && STUDIO_3D[id] && typeof Buddy3D==='object' && Buddy3D.active(id)); },
  load3D(id){
    if(typeof STUDIO_3D!=='object' || !STUDIO_3D[id] || typeof Buddy3D!=='object' || !Buddy3D.supported()) return;
    Buddy3D.load(id).then(ok=>{ if(!ok || !this.live || !Buddy3D.ready(id)) return; this.shot3D(id); Buddy3D.prune(id); }).catch(()=>{});
  },
  // chưa có ảnh chụp sẵn: chụp một khung 3D làm hình trong khay và ảnh tạm cho đường lui 2D
  shot3D(id){
    const e=STUDIO_3D[id], k=this._cache[id]; if(e.pic || (k && k.shot)) return;
    const W=256, H=384, c3=Buddy3D.render(id, W, H, 0.6, this.beat); if(!c3) return;
    const c=document.createElement('canvas'); c.width=W; c.height=H; c.getContext('2d').drawImage(c3, 0, 0, W, H);
    this._cache[id]={el:c, shot:true}; this.refreshThumb(id);
  },
  /* bản 271 (TN2): bạn nhảy vẽ bằng code bật từ cạnh khung vào chỗ đứng trong 2 phách, bụi nhẹ khi chạm đất, kêu một tiếng (Web Audio); bỏ chọn thì nhảy ra */
  buddySwap(a, b){ const now=performance.now(), ch=id=>!!(id && typeof STUDIO_CHARS==='object' && STUDIO_CHARS[id]);
    if(a && a!==b && ch(a) && this._lastBR) this._exit={id:a, t0:now, r:this._lastBR, side:this.buddySide};
    if(b && b!==a && ch(b)) this._enter={id:b, t0:now, landed:false}; },
  buddyCall(id){ const C=typeof STUDIO_ANIMALS==='object' && STUDIO_ANIMALS[id], A=this.audioOn(); if(!C || !C.call || !A || settings.studioMute) return;
    try{ if(A.ctx.state!=='running') A.ctx.resume().catch(()=>{}); const g=A.ctx.createGain(); g.gain.value=1; g.connect(A.ctx.destination); if(A.dest) g.connect(A.dest); STUDIO_ANIMALS._call(A.ctx, g, C.call, 0.16); this._calls=(this._calls||0)+1; }catch(e){} },
  enterOff(r, Wc){ const E=this._enter, now=performance.now(); if(!E || E.id!==this.chosen.buddy) return null; const dur=2*this.beat*1000, p=Math.min(1, (now-E.t0)/dur), q=1-(1-p)*(1-p);
    const off=this.buddySide==='left' ? -(r.x+r.w+10) : (Wc-r.x+10); if(p>=1 && !E.landed){ E.landed=true; E.at=now; E.ms=now-E.t0; this.buddyCall(E.id); }
    if(E.landed && now-E.at>500){ this._enter=null; return null; } return {ox:(1-q)*off, oy:-Math.sin(Math.PI*p)*r.h*0.3, dust:E.landed ? (now-E.at)/500 : -1}; },
  drawDust(ctx, x, y, w, k, d){ ctx.save(); ctx.globalAlpha=0.45*(1-k); ctx.fillStyle='#f3ead8'; for(let i=0;i<6;i++){ const s=i<3 ? -1 : 1, j=i%3; ctx.beginPath(); ctx.arc(x+s*(w*0.25+k*w*0.35+j*w*0.08)*d, y-(j*6+k*10)*d, (6+j*3)*(0.6+k)*d, 0, Math.PI*2); ctx.fill(); } ctx.restore(); },
  drawExit(ctx){ const X=this._exit; if(!X) return; const d=this.dpr(), p=Math.min(1, (performance.now()-X.t0)/(this.beat*1000)), r=X.r, Wc=this.state.canvas.width/d; if(p>=1){ this._exit=null; return; }
    const off=X.side==='left' ? -(r.x+r.w+10) : (Wc-r.x+10), C=STUDIO_CHARS[X.id]; if(!C) return;
    ctx.save(); ctx.translate((r.x+r.w/2+off*p*p)*d, (r.y+r.h-Math.sin(Math.PI*p)*r.h*0.3)*d); C.draw(ctx, r.h*d*0.97, this.time(), this.beat); ctx.restore(); },
  buddyIsChar(){ const id=this.chosen.buddy; return !!(id && typeof STUDIO_CHARS==='object' && STUDIO_CHARS[id]); },
  drawBuddy(ctx){
    this.drawExit(ctx);
    const r=this.buddyRect(); if(r) this._lastBR=r; if(r && typeof StudioCrew==='object') StudioCrew.draw(ctx, this, r); if(!r){ if(typeof Buddy3D==='object') Buddy3D.pauseFps(); return; } const d=this.dpr(), id=this.chosen.buddy;
    const c3=this.buddy3D() ? Buddy3D.render(id, r.w*d, r.h*d, this.time(), this.beat) : null;
    if(!c3){ this._3dId=null; if(typeof Buddy3D==='object') Buddy3D.pauseFps(); return this.drawBuddy2D(ctx, r, d); }
    const now=performance.now(); Buddy3D.tick(now);
    if(this._3dId!==id){ this._3dId=id; this._3dAt=now; }
    const a=Math.min(1, (now-this._3dAt)/300);   // 300 ms đầu: hình 3D hiện dần, hình 2D mờ đi
    if(a<1){ ctx.save(); ctx.globalAlpha=1-a; this.drawBuddy2D(ctx, r, d); ctx.restore(); }
    ctx.save(); ctx.globalAlpha=a; ctx.drawImage(c3, r.x*d, r.y*d, r.w*d, r.h*d); ctx.restore();
  },
  drawBuddy2D(ctx, r, d){
    if(this.buddyIsChar()){   // bạn nhảy vẽ bằng code: tự chớp mắt, vẫy tay, nhún theo nhịp (máy bật giảm chuyển động thì chậm lại)
      const calm=isCalm(), t=this.time()*(calm ? 0.35 : 1);
      const E=this.enterOff(r, this.state.canvas.width/d), ox=E ? E.ox : 0, oy=E ? E.oy : 0;
      ctx.save(); ctx.translate((r.x+r.w/2+ox)*d, (r.y+r.h+oy)*d); STUDIO_CHARS[this.chosen.buddy].draw(ctx, r.h*d*0.97, t, this.beat*(calm ? 2 : 1)); ctx.restore();
      if(E && E.dust>=0) this.drawDust(ctx, (r.x+r.w/2)*d, (r.y+r.h)*d, r.w, E.dust, d); return;
    }
    const art=/^art:/.test(this.chosen.buddy) && StudioArt.img(this.chosen.buddy);
    if(art){ const calm=isCalm();   // tranh của bé: uốn như thạch theo nhịp
      studioJelly(ctx, art, (r.x+r.w/2)*d, (r.y+r.h)*d, r.w*d, r.h*d, this.time(), this.beat, calm ? 0.3 : 1); return; }
    const p=this.buddyPose(this.time()), im=this.img(this.chosen.buddy);
    ctx.save(); ctx.translate((r.x+r.w/2)*d, (r.y+r.h)*d + p.dy*r.h*d); ctx.rotate(p.rot); ctx.scale(p.sx, p.sy);
    ctx.drawImage(im, -r.w/2*d, -r.h*d, r.w*d, r.h*d); ctx.restore();
  },
  drawFrame(ctx, W, H){ const id=this.chosen.frame; if(!id) return;
    if(typeof studioFrameDrawn==='function' && studioFrameDrawn(id) && !STUDIO_ART.includes(id)) ctx.drawImage(studioFrame(id, W, H), 0, 0, W, H);   // bản SV: vẽ đúng khổ, không kéo căng khi iPad nằm ngang
    else ctx.drawImage(this.img(id), 0, 0, W, H); },
  draw(){ const st=this.state, c=st.canvas; if(!c) return; this.facePump(); this.drawBase(st.ctx, c.width, c.height); if(typeof StudioDuet==='object' && StudioDuet.cur) StudioDuet.draw(st.ctx, c.width, c.height); if(typeof StudioCards==='object' && StudioCards.voiceOn()) StudioCards.drawVoice(st.ctx, c.width, c.height); this.drawFrame(st.ctx, c.width, c.height); if(typeof StudioDance==='object' && StudioDance.live) StudioDance.draw(st.ctx, c.width, c.height); else this.drawBuddy(st.ctx); this.drawItems(st.ctx, c.width, c.height); if(typeof StudioStickers==='object') StudioStickers.draw(st.ctx, c.width, c.height, !!(this.rec && this.rec.state==='rec')); if(typeof StudioChallenge==='object' && StudioChallenge.cur) StudioChallenge.draw(st.ctx, c.width, c.height, this); if(typeof StudioSegs==='object') StudioSegs.draw(st.ctx, c.width, c.height, this); },   // bản 274 (TK2): chữ thử thách vẽ trên cùng (có trong clip); bản 177: lúc nhảy, bạn nhảy thay cho bạn đồng hành
  loop(){ if(!this.live) return; try{ this.loopBody(); }catch(e){ if(!this._loopErr){ this._loopErr=1; studioErr(e, 'studio.loop'); } } this.raf=requestAnimationFrame(()=>this.loop()); },   // bản 188: lỗi khi vẽ không làm treo Studio
  loopBody(){ this.unstick(); this.ctlSync(); if(this.root){ const on=!!(this.rec && this.rec.state==='rec'); if(this._recCls!==on){ this._recCls=on; this.root.classList.toggle('recording', on); } }   // bản 276: viền đỏ nhịp chậm lúc quay
    if(!document.hidden) this.draw(); else if(typeof Buddy3D==='object') Buddy3D.pauseFps();
    const r=this.rec; if(r && r.state==='rec' && this._ctl){ const now=performance.now(); this.recBtn().style.setProperty('--p', Math.min(1,(now-r.t0)/(r.max||this.durMs())).toFixed(3));
      const n=typeof StudioFx==='object' ? StudioFx.parts.length : 0; if(n>(r.peak ? r.peak.n : 0)) r.peak={n, t:(now-r.t0)/1000};
      if(typeof StudioCards==='object') StudioCards.tick(this, (now-r.t0)/(r.max||this.durMs())); }   // bản 173: lúc phép màu nhiều nhất = đoạn hay nhất
    if(typeof StudioCards==='object' && StudioCards.frame) StudioCards.frame(this, performance.now());
    if(typeof StudioDance==='object') StudioDance.tick(this, performance.now()); }   // bản 177: 💃 Nhảy cùng bạn   // bản 175: thẻ học (thanh âm lượng, bước quay)
};

/* =========================================================
   🎞️ Quay clip của Studio: đếm 3-2-1 → quay tối đa 15 giây (hình canvas + nhạc + micro nếu bật) → xem lại → giữ / quay lại.
   Thư viện trên IndexedDB 'behocvui-studio', mỗi bé tối đa 8 clip, cả máy 24; chia sẻ và xoá qua cổng bố mẹ.
   Máy không quay được (không có MediaRecorder) thì nút thành 📸 chụp ảnh.
   ========================================================= */
const STUDIO_KID_MAX = 8, STUDIO_ALL_MAX = 24;
// bản 175: clip đầu tiên của mỗi loại thẻ học (rec.card.first) được giữ để so "Con lớn lên thế nào" – không tính vào giới hạn, không bị dọn. Đổi false để tính như clip thường.
const STUDIO_KEEP_FIRST = true;
// câu gợi chuyện cho bố mẹ trong Rạp phim nhà mình (bản 173): hỏi về ý nghĩ và cố gắng của con, không chấm điểm clip
const STUDIO_CINEMA_TIPS = [
  ['Hỏi con: Đoạn nào con thích nhất? Vì sao?','Ask: Which part do you like best? Why?'],
  ['Hỏi con: Lúc quay clip này con đang nghĩ gì?','Ask: What were you thinking about when you made this?'],
  ['Cùng con đặt tên cho clip này nhé.','Give this clip a name together.'],
  ['Hỏi con: Lần sau con muốn quay gì?','Ask: What would you like to film next time?'],
  ['Khen điều con đã cố gắng, không chỉ khen kết quả.','Praise the effort, not just the result.']
];
/* bản 173: chỗ trống còn lại (byte) – trình duyệt không cho biết thì coi như đủ */
function studioRoom(){ try{ if(navigator.storage && navigator.storage.estimate) return navigator.storage.estimate().then(e=>e && e.quota ? e.quota-(e.usage||0) : Infinity, ()=>Infinity); }catch(e){} return Promise.resolve(Infinity); }
/* xin giữ bộ nhớ một lần trên máy (Safari xoá dữ liệu trang ít dùng khi máy đầy) */
function studioPersist(){ bhvPersist(); }   // BD1: gộp vào bhvPersist (core.js)
function studioEvict(list, kid){
  if(STUDIO_KEEP_FIRST) list=list.filter(r=>!(r.card && r.card.first));
  /* bản 275 (TK3): clip có ❤️ vẫn tính vào trần nhưng không bị chọn để dọn; không còn clip nào dọn được thì trả [] (add() báo ShelfFull) */
  const old=a=>a.slice().sort((x,y)=>x.ts-y.ts)[0].id, free=a=>a.filter(r=>!r.heart), mine=list.filter(r=>r.kid===kid);
  if(mine.length>=STUDIO_KID_MAX){ const f=free(mine); return f.length ? [old(f)] : []; }
  if(list.length>=STUDIO_ALL_MAX){ const n={}; free(list).forEach(r=>{ n[r.kid]=(n[r.kid]||0)+1; }); const top=Object.keys(n).sort((a,b)=>n[b]-n[a])[0]; return top ? [old(free(list).filter(r=>r.kid===top))] : []; }
  return [];
}
const StudioLib = {
  _db:null,
  open(){
    if(!this._db){ this._db=new Promise((ok,no)=>{ if(!window.indexedDB) return no(new Error('no indexedDB'));
      const q=indexedDB.open('behocvui-studio', 1);
      q.onupgradeneeded=()=>{ const s=q.result.createObjectStore('clips', {keyPath:'id'}); s.createIndex('kid', 'kid'); };
      q.onsuccess=()=>ok(q.result); q.onerror=()=>no(q.error); }); this._db.catch(()=>{ this._db=null; }); }
    return this._db;
  },
  req(mode, fn){ return this.open().then(db=>new Promise((ok,no)=>{ const t=db.transaction('clips', mode), s=t.objectStore('clips'); let out; const r=fn(s);
    if(r) r.onsuccess=()=>{ out=r.result; }; t.oncomplete=()=>ok(out); t.onerror=()=>no(t.error); t.onabort=()=>no(t.error || new DOMException('abort','AbortError')); })); },
  all(){ return this.req('readonly', s=>s.getAll()).then(a=>a||[]); },
  list(kid){ return this.all().then(a=>a.filter(r=>r.kid===kid).sort((x,y)=>y.ts-x.ts).map(r=>{ const o=Object.assign({}, r); delete o.blob; delete o.parts; o.hasVoice=!!(r.voice || (r.voices && r.voices.length)); delete o.voice; delete o.voices; return o; })); },
  get(id){ return this.req('readonly', s=>s.get(id)); },
  del(id){ ThumbURL.drop(id); return this.req('readwrite', s=>s.delete(id)); },
  patch(id, f){ return this.req('readwrite', s=>{ const q=s.get(id); q.onsuccess=()=>{ const r=q.result; if(r) s.put(Object.assign(r, f)); }; }); },   // bản 178: lưu voiceFx (không thêm tệp)
  // xoá hồ sơ bé = rút lại đồng ý: xoá mọi clip của bé (chạy ngầm). Máy chưa từng có thư viện thì không tạo mới.
  delKid(kid){
    const has=window.indexedDB && indexedDB.databases ? indexedDB.databases().then(L=>L.some(x=>x.name==='behocvui-studio'), ()=>true) : Promise.resolve(true);
    return has.then(ok=>!ok ? 0 : this.req('readwrite', s=>{ const q=s.index('kid').openCursor(IDBKeyRange.only(kid)); q.onsuccess=()=>{ const c=q.result; if(c){ c.delete(); c.continue(); } }; }));
  },
  add(rec){ return this.all().then(a=>{ const ev=studioEvict(a, rec.kid), mine=a.filter(r=>r.kid===rec.kid && !(STUDIO_KEEP_FIRST && r.card && r.card.first));
    if(!ev.length && mine.length>=STUDIO_KID_MAX){ const e=new Error('shelf full'); e.name='ShelfFull'; throw e; }   // bản 275: mọi clip đều có ❤️ – bé nhờ bố mẹ chọn clip để xoá
    return this.req('readwrite', s=>{ ev.forEach(id=>s.delete(id)); return s.put(rec); }).then(()=>({evicted:ev})); }); },
};
Object.assign(Studio, {
  rec:null, mic:null, _micSrc:null, _countMs:null, _maxMs:null,   // _countMs/_maxMs: chỉ test đặt; bình thường đọc cdMs()/durMs()
  /* bản 267 (SD2): bé chọn số giây (5, 10, 15, 30, 60 – mọi bé, không khoá theo tuổi) và đếm ngược 3 hay 10 giây; lưu theo bé qua Mini */
  DURS:[5, 10, 15, 30, 60],
  durMs(){ if(this._maxMs) return this._maxMs; if(typeof StudioChallenge==='object' && StudioChallenge.cur) return StudioChallenge.lenMs(this)+Math.round(this.beat*1000);   // bản 274: hết kịch bản thì dừng
    const v=+Mini.get('sd_dur', 0); if(this.DURS.includes(v)) return v*1000; return (typeof levelNum==='function' && levelNum()<=0) ? 10000 : 15000; },
  cdMs(){ if(this._countMs) return this._countMs; if(typeof StudioChallenge==='object' && StudioChallenge.cur) return Math.round(4*this.beat*1000);   // bản 274 (TK2): đếm nhịp vào đúng 4 phách
    if(typeof StudioSegs==='object' && StudioSegs.on() && !(typeof StudioCards==='object' && StudioCards.cur) && !(typeof StudioChallenge==='object' && StudioChallenge.cur) && StudioSegs.parts.length) return 900;   // bản 276: đoạn sau đếm nhanh
    return +Mini.get('sd_cd', 3)===10 ? 10000 : 3000; },
  secWords(n){ const vi={3:'ba', 5:'năm', 10:'mười', 15:'mười lăm', 30:'ba mươi', 60:'sáu mươi'}, en={3:'three', 5:'five', 10:'ten', 15:'fifteen', 30:'thirty', 60:'sixty'}; return [(vi[n]||n)+' giây', (en[n]||n)+' seconds']; },
  chipDur(){ if(this.rec && this.rec.state!=='idle') return; if(typeof StudioCards==='object' && StudioCards.cur) return; sfx.tap();
    const cur=Math.round(this.durMs()/1000), i=this.DURS.indexOf(cur), n=this.DURS[(i+1)%this.DURS.length]; Mini.set('sd_dur', n); this._chipK=''; this.chipSync();
    const w=this.secWords(n); say(biSay(w[0], w[1])); },
  chipCd(){ if(this.rec && this.rec.state!=='idle') return; sfx.tap(); const n=this.cdMs()===10000 ? 3 : 10; Mini.set('sd_cd', n); this._chipK=''; this.chipSync();
    const w=this.secWords(n); say(biSay('Đếm ngược '+w[0], 'Countdown '+w[1])); },
  /* nút gộp: chạm thì ba nút trượt ra bên trái; chạm chỗ khác thì thu ngay, chọn xong 2,5 giây thì tự thu (số giây đổi vòng nên không thu ngay sau một chạm) */
  optsOpen(){ const c=this._ctl; if(!c || (this.rec && this.rec.state!=='idle')) return; this._opts=true; c.querySelector('.sd-optbox').classList.add('open'); c.querySelector('.sd-opts').setAttribute('aria-expanded', 'true');
    this._optsOut=e=>{ if(!(e.target.closest && e.target.closest('.sd-optbox,.sd-opts'))) this.optsClose(); }; this.root.addEventListener('pointerdown', this._optsOut, true); },
  optsClose(){ clearTimeout(this._optsT); if(this._optsOut && this.root) this.root.removeEventListener('pointerdown', this._optsOut, true); this._optsOut=null; this._opts=false; const c=this._ctl; if(!c) return;
    c.querySelector('.sd-optbox').classList.remove('open'); c.querySelector('.sd-opts').setAttribute('aria-expanded', 'false'); },
  optsSoon(){ if(!this._opts) return; clearTimeout(this._optsT); this._optsT=setTimeout(()=>this.optsClose(), 2500); },
  /* chip dưới nút quay: số giây (thẻ học đang mở thì hiện số của thẻ và khoá), lúc quay hiện số giây còn lại (.sd-left) */
  chipSync(){ const c=this._ctl; if(!c) return; const d=c.querySelector('.sd-dur'), k=c.querySelector('.sd-cd'); if(!d || !k) return;
    const r=this.rec, card=typeof StudioCards==='object' && !!StudioCards.cur, ch=typeof StudioChallenge==='object' && !!StudioChallenge.cur, rec=!!(r && r.state==='rec'), busy=!!(r && r.state!=='idle' && r.state!=='review');
    const ms=rec ? (r.max||this.durMs()) : card ? StudioCards.maxMs(this) : this.durMs(), left=rec ? Math.max(0, Math.ceil((ms-(performance.now()-r.t0))/1000)) : 0;
    const key=[rec, card, busy, Math.round(ms/1000), left, this.cdMs(), this._tune, ch, typeof StudioDance==='object' && StudioDance.live, typeof StudioSegs==='object' && StudioSegs.on()].join('|'); if(key===this._chipK) return; this._chipK=key;
    d.innerHTML=rec ? `<span class="sd-left">⏱ ${left}s</span>` : `${Math.round(ms/1000)}s`; d.disabled=card || ch || busy; d.classList.toggle('sd-live', rec);
    const op=c.querySelector('.sd-opts'); if(op){ op.innerHTML=d.innerHTML; op.disabled=ch || busy; op.classList.toggle('sd-live', rec); op.classList.toggle('seg', typeof StudioSegs==='object' && StudioSegs.on()); op.setAttribute('aria-label', tr('Số giây, đếm ngược, quay từng đoạn','Length, countdown, clip by clip')+': '+Math.round(ms/1000)); }
    d.setAttribute('aria-label', tr('Số giây quay','Clip length')+' '+Math.round(ms/1000));
    const m=c.querySelector('.sd-music'), dz=typeof StudioDance==='object' && StudioDance.live; if(m){ m.textContent=dz ? '💃' : (this._tune==='none' ? '🔇' : '🎵'); m.disabled=dz || busy; }
    const sg=c.querySelector('.sdg-chip'); if(sg){ sg.disabled=busy || card || ch; if(typeof StudioSegs==='object') StudioSegs.paint(this); }
    k.textContent='⏳'+Math.round(this.cdMs()/1000); k.disabled=busy || ch; k.setAttribute('aria-label', tr('Đếm ngược','Countdown')+' '+Math.round(this.cdMs()/1000)); },
  recMime(){ const MR=window.MediaRecorder; if(!MR || !HTMLCanvasElement.prototype.captureStream) return '';
    for(const m of ['video/mp4','video/webm;codecs=vp8,opus','video/webm']){ try{ if(MR.isTypeSupported(m)) return m; }catch(e){} } return ''; },
  recTracks(){ const r=this.rec; return r && r.stream ? r.stream.getTracks() : []; },
  buildCtl(root){
    const ctl=el('div','sd-ctl'), lib=el('button','sd-lib','🎞️'), mic=el('button','sd-mic','🎤'), rec=el('button','sd-rec', this.recMime() ? '<i></i>' : '📸');
    lib.setAttribute('aria-label', tr('Thư viện clip','Clip library')); mic.setAttribute('aria-label', tr('Micro','Microphone')); rec.setAttribute('aria-label', this.recMime() ? tr('Quay clip','Record') : tr('Chụp ảnh','Take photo'));
    if(this.recMime()) rec.classList.add('vid');
    mic.hidden = !this.camAllowed() || !this.recMime() || settings.studioMic===false;   // bản 178: bố mẹ tắt micro
    lib.onclick=()=>{ sfx.tap(); if(typeof StudioShelf==='object') StudioShelf.open(this); else this.libOpen(); };   // bản 275 (TK3): 🎞️ mở kệ Nhà mình
    mic.onclick=()=>{ sfx.tap(); this.mic ? this.micOff() : this.micOn(true); }; rec.onclick=()=>this.recPress();
    const count=el('div','sd-count'); count.hidden=true;
    const cards=el('button','sd-cards','📚'); cards.setAttribute('aria-label', tr('Thẻ học','Learning cards')); cards.onclick=()=>{ sfx.tap(); if(typeof StudioCards==='object'){ this.unstick(); if(this.rec && this.rec.state!=='idle') return; this.enter('card'); StudioCards.pick(this); } };   // bản 174
    const dance=el('button','sd-dance','💃'); dance.setAttribute('aria-label', tr('Nhảy cùng bạn','Dance with me')); dance.onclick=()=>{ sfx.tap(); if(typeof StudioDance==='object'){ this.unstick(); if(this.rec && this.rec.state!=='idle') return; this.enter('dance'); StudioDance.open(this); } };   // bản 177
    const chal=el('button','sd-chal','🎯'); chal.setAttribute('aria-label', tr('Thử thách','Challenges')); chal.onclick=()=>{ sfx.tap(); if(typeof StudioChallenge==='object'){ this.unstick(); if(this.rec && this.rec.state!=='idle') return; StudioChallenge.open(this); } };   // bản 274 (TK2)
    [[rec,'rec'],[cards,'cards'],[chal,'chal'],[dance,'dance'],[mic,'mic'],[lib,'lib']].forEach(([b, n])=>{ b.onclick=this.safe(b.onclick, n); });   // bản 188
    const chips=el('div','sd-chips'), dur=el('button','sd-chip sd-dur'), cd=el('button','sd-chip sd-cd'), mus=el('button','sd-chip sd-music','🎵'), seg=el('button','sd-chip sdg-chip','✂️');
    seg.setAttribute('aria-label', tr('Quay từng đoạn','Clip by clip')); seg.onclick=this.safe(()=>{ sfx.tap(); if(typeof StudioSegs==='object') StudioSegs.toggle(this); }, 'seg');   // bản 276 (SD9a)
    mus.setAttribute('aria-label', tr('Âm thanh','Sound'));
    dur.onclick=()=>this.chipDur(); cd.onclick=()=>this.chipCd(); mus.onclick=()=>{ sfx.tap(); this._sound ? this.soundClose() : this.soundOpen(); }; 
    /* bản 324 (SB2): khung dọc và điện thoại ngang gộp số giây, đếm ngược, ✂️ vào một nút (.sd-opts); iPad ngang thì .sd-optbox là display:contents nên hàng chip như cũ */
    const opts=el('button','sd-chip sd-opts'), box=el('div','sd-optbox'); opts.setAttribute('aria-expanded', 'false'); opts.onclick=this.safe(()=>{ sfx.tap(); this._opts ? this.optsClose() : this.optsOpen(); }, 'opts');
    box.append(dur, cd, seg); box.addEventListener('click', ()=>this.optsSoon()); chips.append(opts, box, mus);
    [[dur,'dur'],[cd,'cd'],[mus,'music']].forEach(([b, n])=>{ b.onclick=this.safe(b.onclick, n); });
    const tb=el('button','sd-traybtn','👑'), fr=el('button','sd-frame','📱'); tb.hidden=true; fr.hidden=true; tb.setAttribute('aria-label', tr('Đồ đeo','Dress-up')); tb.onclick=this.safe(()=>this.trayToggle(), 'traybtn'); fr.onclick=this.safe(()=>this.frameToggle(), 'frame');
    ctl.append(rec, chips, tb, cards, chal, dance, mic, fr, lib); root.append(ctl, count); this._chipK=''; this._tall=null; this._ctl=ctl; this._ctlK=-1; this.rec={state:'idle', mime:this.recMime()}; this.chipSync();
  },
  /* bản 188 (S2): micro là track tiếng của stream camera (xin một lần khi mở camera). 🎤 chỉ bật / tắt track.enabled – không xin quyền lần nữa.
     Chưa có track tiếng: mở lại camera kèm micro trong chính cú bấm (vẫn một lần xin {video, audio}). Mọi nhánh lỗi đều báo nhẹ. */
  micTrack(){ const s=this.state.stream; return s ? s.getAudioTracks()[0] || null : null; },
  micAttach(){ const t=this.micTrack(), A=this.audio || this.audioOn(); if(!t || !A || !A.dest) return false;
    if(!this._micSrc){ try{ this._micSrc=A.ctx.createMediaStreamSource(new MediaStream([t])); this._micSrc.connect(A.dest); }catch(e){ studioErr(e, 'studio.micAttach'); this._micSrc=null; return false; } }   // chỉ vào clip, không ra loa (tránh hú)
    t.enabled=true; this.mic=this.state.stream; this._micAt=Date.now(); this.sess('play-and-record');
    t.onended=()=>{ if(this.micTrack()===t){ this.micOff(true); this.note('Micro vừa tắt. Bé bấm 🎤 để bật lại nhé!','The microphone stopped. Tap 🎤 to turn it on again!'); } }; this._ctl && this._ctl.querySelector('.sd-mic').classList.add('on'); return true; },
  micHelp(){ this.note('Chưa mở được micro. Clip vẫn có nhạc nhé! Bố mẹ: Cài đặt → Quyền riêng tư → Micro (hoặc Cài đặt → Safari → Micro) → Cho phép; nếu vẫn chưa được, xoá biểu tượng app rồi thêm lại vào màn hình chính.',
      'Could not open the microphone. The clip still has music! Parents: Settings → Privacy → Microphone (or Settings → Safari → Microphone) → Allow; if it still fails, remove the app icon and add it to the Home Screen again.'); },
  async micOn(user){
    if(this.mic) return;
    if(!this.camAllowed() || settings.studioMic===false){ if(user) this.note('Bố mẹ chưa bật micro cho Studio.','Microphone is off in the parent area.'); return; }
    const A=this.audioOn(); if(!A || !A.dest || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){ if(user) this.note('Máy này chưa thu được tiếng vào clip. Clip vẫn có nhạc nhé!','This device cannot record sound into clips. The clip still has music!'); return; }
    const hint=()=>{ if(user && !store.get('studioMicHint', false)){ store.set('studioMicHint', true); this.note('🎤 Micro bật: clip sẽ có tiếng con nói. Bấm lần nữa để tắt.','🎤 Mic on: your clip will have your voice. Tap again to turn it off.'); } };
    this._micWant=true;
    if(this.micAttach()){ hint(); return; }
    // chưa có track tiếng: mở lại camera kèm micro một lần
    if(this._micErr==='NotAllowedError'){ this._micWant=false; this.micHelp(); return; }   // đã bị từ chối: không mở lại camera (tránh nháy hình), chỉ hướng dẫn bố mẹ
    try{ const ok=await this.camReopen(); if(ok && this.micAttach()){ hint(); return; } }catch(e){ studioErr(e, 'studio.micOn'); }
    this._micWant=false; this.micHelp();
  },
  async camReopen(){ if(this.rec && (this.rec.state==='rec' || this.rec.state==='count')) return false; this.camOff(); return this.camOn(); },
  micOff(stop){ const t=this.micTrack(); if(t) t.enabled=false; this._micWant=false; this.mic=null; if(stop) this.sess('playback');
    if(stop){ if(this._micSrc){ try{ this._micSrc.disconnect(); }catch(e){} } this._micSrc=null; }
    this._ctl && this._ctl.querySelector('.sd-mic').classList.remove('on'); },
  recPress(){
    this.unstick(); const r=this.rec; if(!r) return; sfx.tap();
    if(r.state==='rec') return this.recStop();
    if(r.state!=='idle') return;
    if(this.mode==='lib' || this.mode==='cinema') return;   // bản 230 (SD1): thư viện, rạp phim đang mở thì không đếm
    this.trayClose(); if(!r.mime) return this.snap();   // bản 323: quay thì khay tự đóng
    StudioLib.list(KID).then(a=>{ if(a.length>=STUDIO_KID_MAX && this.rec===r && r.state!=='idle') this.note('Bé đã có 8 clip – clip cũ nhất sẽ được thay khi giữ clip mới.','You have 8 clips – the oldest one will be replaced when you keep a new one.'); }).catch(()=>{});
    r.state='count'; r.cs=performance.now(); this.ctlSync(); const cnt=this.root.querySelector('.sd-count'), total=this.cdMs(), pre=total>3500 ? total-3000 : 0, step=(total-pre)/3; let n=3; r.cdTotal=total;
    /* bản 267 (SD2): clip ≥ 30 giây – xem chỗ trống trước (không chặn đếm); thiếu chỗ thì báo nhẹ và quay 15 giây */
    const want=typeof StudioCards==='object' && StudioCards.cur ? 0 : this.durMs();
    if(want>=30000) studioRoom().then(room=>{ if(this.rec!==r || room>=want/1000*200e3+20e6) return; r.capMs=15000; this.note('Máy gần đầy chỗ, lần này mình quay 15 giây nhé.','The device is nearly full, so this clip will be 15 seconds.'); }).catch(()=>{});
    const tick=()=>{ if(this.rec!==r || r.state!=='count') return; if(n===0){ cnt.hidden=true; return this.recBegin(); } cnt.hidden=false; cnt.classList.remove('sd-small'); cnt.textContent=n; animateOnce(cnt,'mg-pop'); sfx.pop(); n--; r.timer=setTimeout(tick, step); };
    if(pre){ const t0=performance.now(), slow=()=>{ if(this.rec!==r || r.state!=='count') return; const left=pre-(performance.now()-t0); if(left<=0) return tick();
        cnt.hidden=false; cnt.classList.add('sd-small'); cnt.textContent=Math.ceil((left+3000)/1000); r.timer=setTimeout(slow, Math.min(250, left)); }; slow(); }   // 7 giây đầu: số nhỏ trong vòng, 3 giây cuối số to
    else tick();
  },
  /* bản 188 (A): recBegin bọc try – iPad ném lỗi ở captureStream / addTrack / start() thì về 'idle', chụp ảnh thay và báo nhẹ (không kẹt 'count') */
  recBegin(){ const r=this.rec; try{ return this.recBegin0(); }catch(e){ studioErr(e, 'studio.recBegin'); if(!r || this.rec!==r) return;
      try{ if(r.stream) r.stream.getTracks().forEach(t=>t.stop()); }catch(x){} clearTimeout(r.stop); r.big=false; this.size(); if(this._ctl) this.recBtn().classList.remove('rec');
      this.rec={state:'idle', mime:''}; this.note('Máy chưa quay clip được – bé chụp ảnh nhé!','This device could not record a clip – take a photo instead!'); try{ this.snap(); }catch(x){ this.rec={state:'idle', mime:''}; } } },
  recBegin0(){
    const r=this.rec, st=this.state; if(!this.live || !r || r.state!=='count') return;
    r.big=true; this.size();   // quay ở cỡ vừa đủ (cạnh dài 960) cho nhẹ máy
    const stream=st.canvas.captureStream(30), A=this.audio;
    r.stream=stream;
    if(A && A.dest && A.ctx.state==='running') A.dest.stream.getAudioTracks().forEach(t=>stream.addTrack(t.clone()));
    else { const mt=this.micTrack(); if(mt && mt.enabled) stream.addTrack(mt.clone()); else if(!this._noSoundNote){ this._noSoundNote=1; this.note('Clip lần này chưa có tiếng – hình vẫn quay bình thường nhé!','This clip has no sound this time – the video still records!'); } }   // bản 188 (C, S3): âm thanh chưa chạy thì đưa thẳng micro vào clip (vẫn không ra loa)
    let mr; try{ mr=new MediaRecorder(stream, {mimeType:r.mime, videoBitsPerSecond:1500000}); }catch(e){ try{ mr=new MediaRecorder(stream); }catch(e2){ stream.getTracks().forEach(t=>t.stop()); r.big=false; this.size(); r.state='idle'; r.mime=''; return this.snap(); } }
    /* ghép clip một lần duy nhất: khi onstop đến, khi có đoạn dữ liệu cuối sau lúc dừng, hoặc sau 1,5 giây kể từ lúc dừng.
       Safari có lúc không gọi onstop (WebKit 232981) – không chờ mỗi onstop nữa. */
    const chunks=[]; let done=false;
    const finish=()=>{ if(done) return; done=true; clearTimeout(r.fin); stream.getTracks().forEach(t=>t.stop()); if(r.cancel || this.rec!==r) return;
      if(!chunks.length){ this.rec={state:'idle', mime:r.mime}; this.note('Chưa quay được clip. Bé thử lại nhé!','The clip did not record. Try again!'); return; }
      const blob=new Blob(chunks, {type:(mr.mimeType||r.mime).split(';')[0]}), clip={kind:'video', mime:blob.type, dur:r.dur, blob, thumb:null};
      const go=()=>{ if(r.cancel || this.rec!==r) return; if(typeof StudioSegs==='object' && StudioSegs.on() && !(typeof StudioCards==='object' && StudioCards.cur) && !(typeof StudioChallenge==='object' && StudioChallenge.cur) && StudioSegs.onClip(this, clip, r)) return;   // bản 276: còn đoạn thì chờ đoạn sau
        if(typeof StudioCards==='object' && StudioCards.onClip && StudioCards.onClip(this, clip, r)) return;   // bản 175: Bé giới thiệu quay từng đoạn
        this.review(clip); };
      Promise.resolve(r.thumb).then(th=>{ clip.thumb=th; if(typeof StudioVoice==='object') StudioVoice.attach(r, clip).then(go); else go(); }); };   // bản 178: gắn tệp tiếng riêng của bé (nếu có)
    mr.ondataavailable=e=>{ if(e.data && e.data.size) chunks.push(e.data); if(r.state==='saving' && mr.state==='inactive') setTimeout(finish, 60); };   // đoạn cuối sau khi dừng
    mr.onstop=finish; r.finish=finish;
    let max=typeof StudioCards==='object' && StudioCards.cur ? StudioCards.maxMs(this) : this.durMs();   // thời lượng theo thẻ, không thì bé chọn (SD2)
    if(r.capMs) max=Math.min(max, r.capMs);   // máy thiếu chỗ: quay 15 giây
    if(typeof StudioSegs==='object' && StudioSegs.on() && !(typeof StudioCards==='object' && StudioCards.cur) && !(typeof StudioChallenge==='object' && StudioChallenge.cur)) max=StudioSegs.segMs(this);   // bản 276 (SD9a): quay từng đoạn 2 giây
    mr.start(500);   // bản 188: start() chạy được rồi mới coi là đang quay
    Object.assign(r, {state:'rec', stream, mr, t0:performance.now(), cancel:false, peak:null, max, frame:this._tall ? 'tall' : 'wide', wore:Object.keys(this.chosen).filter(g=>this.chosen[g]).length}); if(typeof StudioMesh==='object') StudioMesh.onRec(this, r);   /* bản 280: mặt vui → ảnh nhỏ không hiệu ứng */ if(typeof StudioDuet==='object') StudioDuet.onRec(this, r);   /* bản 282: song ca phát lại từ đầu */
    this.recBtn().classList.add('rec'); this.ctlSync();
    r.mask=this.chosen.mask || null; if(typeof StudioVoice==='object') StudioVoice.recStart(this, r);   // bản 178: rãnh tiếng riêng (micro | nhạc), bắt đầu cùng lúc với clip
    r.stop=setTimeout(()=>this.recStop(), max);
    if(typeof StudioCards==='object' && StudioCards.cur && StudioCards.onRec) StudioCards.onRec(this, r);   // bản 175: thẻ học bắt đầu bước 1
  },
  /* bản 230 (L8): vẽ lại một khung không có tay nắm trước khi lấy ảnh nhỏ / ảnh chụp */
  cleanFrame(){ this._noHandle=true; try{ this.draw(); }catch(e){} this._noHandle=false; },
  thumb(){ this.cleanFrame(); const c=this.state.canvas, k=200/Math.max(c.width, c.height), t=document.createElement('canvas'); t.width=Math.round(c.width*k); t.height=Math.round(c.height*k);
    t.getContext('2d').drawImage(c, 0, 0, t.width, t.height);   // PF2 (bản 261): Blob (toBlob không đồng bộ), không mã hoá đồng bộ trên luồng chính
    return new Promise(res=>{ try{ t.toBlob(b=>{ t.width=0; res(b || null); }, 'image/jpeg', 0.7); }catch(e){ res(null); } }); },
  recStop(){
    const r=this.rec; if(!r || r.state!=='rec') return; clearTimeout(r.stop);
    r.dur=Math.round((performance.now()-r.t0)/100)/10; r.thumb=this.thumb(); r.state='saving'; r.ss=performance.now();
    this.recBtn().classList.remove('rec'); this.recBtn().style.removeProperty('--p');
    r.big=false; this.size(); try{ r.mr.stop(); }catch(e){} if(typeof StudioVoice==='object') StudioVoice.recStop(r);
    r.fin=setTimeout(()=>{ if(r.finish) r.finish(); }, 1500);   // onstop không đến: tự ghép
  },
  recCancel(){
    const r=this.rec; if(!r) return; clearTimeout(r.timer); clearTimeout(r.stop); clearTimeout(r.fin); r.cancel=true;
    if(r.mr && r.mr.state!=='inactive'){ try{ r.mr.stop(); }catch(e){} } if(r.vr && r.vr.state!=='inactive'){ try{ r.vr.stop(); }catch(e){} }
    if(r.stream) r.stream.getTracks().forEach(t=>t.stop());
    const cnt=this.root && this.root.querySelector('.sd-count'); if(cnt) cnt.hidden=true;
    if(this._ctl){ const b=this.recBtn(); b.classList.remove('rec'); b.style.removeProperty('--p'); }
    this.reviewClose(); this.rec={state:'idle', mime:r.mime}; if(r.big){ r.big=false; this.size(); } this.ctlSync();
  },
  snap(){
    const r=this.rec, c=this.state.canvas; r.state='saving'; const fl=el('div','sd-flash'); this.root.appendChild(fl); setTimeout(()=>fl.remove(), 400);
    this.thumb().then(th=>c.toBlob(b=>{ if(this.rec!==r) return; if(!b){ r.state='idle'; return; } this.review({kind:'photo', mime:'image/jpeg', dur:0, blob:b, thumb:th}); }, 'image/jpeg', 0.9));
  },
  /* bản 230 (SD1, L2): video phủ kín lớp xem lại (object-fit:contain), không có controls mặc định – chạm video để dừng / phát, thanh tiến độ mảnh.
     Lời khen nổi ở mép trên; dải giọng và hàng nút là thanh trong mờ đè mép dưới (CSS .sd-rbox). */
  playUi(m, box, dur){
    if(!m || m.tagName!=='VIDEO') return; m.controls=false; m.loop=false;
    const old=[].find.call(box.children, x=>x.classList.contains('sd-prog')), pg=old || el('div','sd-prog','<i></i>'), bar=pg.firstChild, D=()=>{ const d=m.duration; return d && isFinite(d) ? d : (dur||0); };
    m.addEventListener('timeupdate', ()=>{ const d=D(); bar.style.width=(d ? Math.min(100, m.currentTime/d*100) : 0).toFixed(1)+'%'; });
    const st=()=>box.classList.toggle('sd-paused', m.paused && !m.ended); m.addEventListener('play', st); m.addEventListener('pause', st);
    m.addEventListener('click', ()=>{ if(m.paused) m.play().catch(()=>{}); else m.pause(); });
    bar.style.width='0%'; if(!old) box.insertBefore(pg, box.querySelector('.sd-rrow'));   // rạp phim: mỗi clip dùng lại một thanh tiến độ
  },
  review(clip){
    const r=this.rec; if(!this.root) return; this.enter('review'); r.state='review'; r.clip=clip; this.note(''); this.ctlSync();
    const ov=el('div','sd-review'), url=URL.createObjectURL(clip.blob), box=el('div','sd-rbox');
    const media = clip.kind==='video' ? el('video') : el('img'); media.src=url;
    if(clip.kind==='video'){ media.playsInline=true; media.setAttribute('playsinline',''); media.play().catch(()=>{}); }
    const keep=el('button','sd-keep', '💾 <b>'+tr('Giữ lại','Keep')+'</b>'), redo=el('button','sd-redo', '🔁 <b>'+(clip.kind==='video' ? tr('Quay lại','Redo') : tr('Chụp lại','Retake'))+'</b>');
    keep.onclick=()=>this.keep(); redo.onclick=()=>{ sfx.tap(); this.reviewClose(); this.rec={state:'idle', mime:r.mime}; };
    const row=el('div','sd-rrow'); row.append(redo, keep); box.append(media, row); this.playUi(media, box, clip.dur); ov.appendChild(box);
    if(clip.parts && clip.parts.length>1 && !(typeof StudioCards==='object' && StudioCards.cur) && typeof StudioCards==='object'){ media.removeAttribute('src'); r.unchain=StudioCards.chain(media, clip.parts, true); }   // bản 276: nhiều đoạn phát nối tiếp
    if(typeof StudioSegs==='object') StudioSegs.speed(box, media);   /* bản 276: 🐢 1× 🐇 khi xem lại */ if(typeof StudioMesh==='object') StudioMesh.reviewBtn(this, r, box);   /* bản 280: 👀 Mặt thật */ this.root.appendChild(ov); r.url=url; r.ov=ov;
    this.duckLoop(true);   // bản 230 (L3): vòng nhạc Studio im khi xem lại
    this.praise(r, clip, media, box);
    if(typeof StudioCards==='object' && StudioCards.cur && StudioCards.review) StudioCards.review(this, r, clip, media, box);   // bản 175: thẻ mầm non – lời bình mô tả, câu hỏi mở
    if(typeof StudioVoice==='object' && clip.kind==='video'){ const cu=typeof StudioCards==='object' && StudioCards.cur, card=cu ? {id:cu.id, mn:!!cu.mn} : null;   // bản 178: 🎭 dải giọng (mặc định giọng thật)
      StudioVoice.strip(this, box, media, {kind:'video', voice:clip.voice, voices:clip.voices, mask:r.mask, card}, {hint:!!card && (card.id==='retell' || card.id==='intro'), onPick:fx=>{ clip.voiceFx=fx; }}); }
  },
  /* bản 173: xem lại xong thì khen nỗ lực (không khen "đẹp/xinh"), và nhảy tới đoạn bé làm hay nhất (tự xem mình làm mẫu) */
  praise(r, clip, media, box){
    const best=clip.kind==='video' && r.peak && r.peak.n>=8 ? Math.max(0, r.peak.t-1) : null;
    const msg = best!=null ? ['Phép màu của bé nhiều quá! Mình xem lại đoạn bé làm hay nhất nhé.','So much magic! Let\'s watch your best moment again.']
      : clip.kind==='video' && clip.dur>=0.8*(r.max||this.durMs())/1000 ? ['Bé quay trọn cả clip, kiên trì quá!','You kept going for the whole clip – great effort!']
      : r.wore>=2 ? ['Bé tự chọn đồ và quay clip luôn, giỏi quá!','You picked your own things and made a clip – well done!']
      : clip.kind==='photo' ? ['Bé chụp xong rồi! Mình xem lại nhé.','Photo done! Let\'s take a look.'] : ['Bé quay clip xong rồi! Mình cùng xem lại nhé.','Clip done! Let\'s watch it together.'];
    const chip=el('div','sd-praise', (best!=null ? '⭐ ' : '👏 ')+tr(msg[0], msg[1])); box.insertBefore(chip, box.firstChild); r.praise=msg[0];
    if(best!=null){ const go=()=>{ try{ media.currentTime=best; }catch(e){} }; if(media.readyState>=1) go(); else media.addEventListener('loadedmetadata', go, {once:true}); r.best=best; }
    /* bản 230 (L3): chữ hiện ngay; chỉ đọc to khi video đang dừng hoặc vừa hết lượt phát đầu – không đọc đè lên tiếng clip.
       Hết lượt đầu: đọc xong mới phát lại (từ đó phát vòng). */
    const chain=()=>+(media.dataset && media.dataset.parts)>1;
    if(clip.kind!=='video'){ if(!Grown.on()) setTimeout(()=>{ if(this.rec===r && r.state==='review') say(r.cardMsg || tr(msg[0], msg[1])); }, 500); return; }
    let said=false;
    const after=replay=>{ if(this.rec!==r || r.state!=='review') return; if(!chain()) media.loop=true; if(replay && media.paused) media.play().catch(()=>{}); };
    const talk=replay=>{ if(said || this.rec!==r || r.state!=='review') return; said=true;
      if(Grown.on()){ after(replay); return; }
      // nhiều đoạn nối tiếp: đoạn sau tự chạy – giữ dừng cho tới khi đọc xong. Một đoạn: bé tự chạm phát thì thôi đọc (chỉ một tiếng)
      let done=false; const many=chain(), hold=()=>{ if(done || media.paused) return; if(many) media.pause(); else { done=true; try{ stopSpeech(); }catch(e){} } };
      media.addEventListener('play', hold); if(many) hold();
      Promise.race([Promise.resolve(say(r.cardMsg || tr(msg[0], msg[1]))).catch(()=>{}), new Promise(ok=>setTimeout(ok, 9000))]).then(()=>{ done=true; media.removeEventListener('play', hold); after(replay); }); };
    media.addEventListener('ended', ()=>talk(true));
    media.addEventListener('pause', ()=>{ if(media.ended || (chain() && !said)) return; talk(false); });
    setTimeout(()=>{ if(media.paused && !media.ended) talk(false); }, 500);   // không tự phát được (máy chặn) thì đọc luôn
  },
  reviewClose(){ const r=this.rec; if(!r) return; if(r.ov) this.duckLoop(false); if(r.unchain){ r.unchain(); r.unchain=null; } if(r.ov && typeof StudioVoice==='object') StudioVoice.endIn(r.ov); if(r.ov){ r.ov.querySelectorAll('video,img').forEach(m=>{ m.onerror=null; if(m.pause) m.pause(); m.removeAttribute('src'); if(m.load) m.load(); }); r.ov.remove(); } if(r.url){ const u=r.url; setTimeout(()=>URL.revokeObjectURL(u), 300); } r.ov=null; r.url=null; },   // gỡ nguồn rồi mới thu hồi blob
  keep(){
    const r=this.rec; if(!r || r.state!=='review' || r.busy) return; r.busy=true; const c=r.clip;
    const rec={id:'c'+Date.now()+'-'+Math.random().toString(36).slice(2,7), kid:KID, ts:Date.now(), kind:c.kind, mime:c.mime, dur:c.dur, blob:c.blob, thumb:c.thumb};
    if(c.parts) rec.parts=c.parts;   // bản 175: nhiều đoạn, phát nối tiếp
    if(c.voice) rec.voice=c.voice; if(c.voices) rec.voices=c.voices; if(c.voiceFx) rec.voiceFx=c.voiceFx; if(r.mask) rec.mask=r.mask; if(r.frame) rec.frame=r.frame; if(r.warp){ rec.warp=r.warp; if(r.plainBlob) rec.plain=r.plainBlob; }   /* bản 280 */ if(r.duet) rec.duet=r.duet;   // bản 270: khung dọc / ngang; bản 178: tệp tiếng riêng, giọng đã chọn, mặt nạ lúc quay
    if(typeof StudioDance==='object' && StudioDance.live) rec.dance=true;   // bản 177: nhãn "Nhảy cùng bạn"
    const card=typeof StudioCards==='object' && StudioCards.cur ? {id:StudioCards.cur.id, key:StudioCards.cur.key} : null; if(card) rec.card=card;   // bản 174: nhãn thẻ học
    // bản 173: kiểm chỗ trống trước khi lưu (chừa 20 MB cho dữ liệu học); lần đầu lưu thì xin trình duyệt giữ bộ nhớ (không bị xoá khi máy đầy)
    studioRoom().then(room=>{ const sz=(c.parts || [c.blob]).concat(c.voices || (c.voice ? [c.voice] : [])).reduce((a, b)=>a+b.size, 0); if(room < sz+20e6){ const e=new Error('quota'); e.name='QuotaExceededError'; throw e; } return card ? StudioCards.label(rec) : null; }).then(()=>StudioLib.add(rec)).then(()=>{ studioPersist(); if(rec.card) StudioCards.after(this, rec.card); if(this.rec!==r) return; this.reviewClose(); this.rec={state:'idle', mime:r.mime}; sfx.ok && sfx.ok(); say(biSay('Đã lưu vào thư viện','Saved')); },
      e=>{ r.busy=false; if(this.rec!==r) return;
        if(e && e.name==='ShelfFull') this.note('Kệ đầy rồi! Nhờ bố mẹ chọn một clip để xoá trong ▦ nhé.','Your shelf is full! Ask a parent to pick a clip to delete in ▦.');
        else if(e && (e.name==='QuotaExceededError' || /quota/i.test(e.message||''))) this.note('Bộ nhớ của máy đã đầy. Bố mẹ xoá bớt clip trong thư viện 🎞️ rồi bé giữ lại nhé.','The device storage is full. A parent can delete clips in the 🎞️ library, then keep this one.');
        else this.note('Chưa lưu được clip. Bé thử giữ lại lần nữa nhé.','Could not save the clip. Try again.'); });
  },
  libOpen(){
    this.unstick(); if(!this.root || (this.rec && this.rec.state!=='idle')) return; this.enter('lib'); const ov=el('div','sd-libv'), head=el('div','sd-lhead', '<b>🎞️ '+tr('Clip của bé','My clips')+'</b>'), close=el('button','sd-close','✖'), grid=el('div','sd-grid');
    close.setAttribute('aria-label', tr('Đóng','Close')); close.onclick=()=>{ sfx.tap(); ov.remove(); ThumbURL.clear(); };
    const cine=el('button','sd-cine', '🍿 '+tr('Rạp phim nhà mình','Family cinema')); cine.onclick=()=>{ sfx.tap(); this.cinema(); };
    head.append(cine, close); ov.append(head, grid); this.root.appendChild(ov);
    const fill=()=>StudioLib.list(KID).then(a=>{ grid.innerHTML='';
      if(!a.length){ grid.appendChild(el('div','sd-empty', tr('Chưa có clip nào. Bấm nút đỏ để quay nhé!','No clips yet. Press the red button to record!'))); return; }
      a.forEach(r=>{ const cd=r.card && typeof StudioCards==='object' ? StudioCards.card(r.card.id) : null, it=el('div','sd-clip'), pv=el('button','sd-pv', (r.thumb ? `<img src="${ThumbURL.get(r.thumb, r.id)}" alt="">` : '')+`<span>${r.kind==='video' ? '▶' : r.kind==='talk' ? '🗣️' : '📸'}</span>`+(cd ? `<i class="sd-ctag">${cd.ic}${r.card.n ? ' '+r.card.n : ''}</i>` : r.dance ? '<i class="sd-ctag">💃</i>' : '')+(r.voiceFx && r.voiceFx.id ? '<i class="sd-ctag sdv-tag">🎭</i>' : ''));
        pv.setAttribute('aria-label', r.kind==='video' ? tr('Xem clip','Play clip') : tr('Xem ảnh','View photo'));
        pv.onclick=()=>{ sfx.tap(); this.libView(r.id); };
        const sh=el('button','sd-share','📤'), dl=el('button','sd-del','🗑️'); sh.setAttribute('aria-label', tr('Gửi cho người thân','Share')); dl.setAttribute('aria-label', tr('Xoá','Delete'));
        sh.onclick=()=>{ sfx.tap(); parentGate(()=>this.share(r.id), {note:tr('Cân nhắc trước khi đăng clip của con lên mạng công khai.','Think twice before posting your child\'s clip publicly online.')+' '+tr('Giọng vui chỉ có khi xem trong app, và không che được danh tính của con.','Fun voices only play inside the app, and they do not hide who your child is.')}); };
        dl.onclick=()=>{ sfx.tap(); parentGate(()=>StudioLib.del(r.id).then(fill)); };
        const bar=el('div','sd-cbar'); bar.append(sh, dl); it.append(pv, bar); grid.appendChild(it); });
    }).catch(()=>{ grid.innerHTML=''; grid.appendChild(el('div','sd-empty', tr('Máy này chưa lưu được clip.','This device cannot store clips.'))); });
    fill();
  },
  /* 🍿 bản 173: Rạp phim nhà mình – phát lần lượt các clip của bé (cũ trước, mới sau) để cả nhà cùng xem; dưới màn có câu gợi chuyện cho bố mẹ */
  cinema(ids, labels){   // ids: chỉ phát các clip này theo đúng thứ tự (vd. 📢 lần 1 và lần 3), labels: nhãn từng clip
    if(!this.root) return;
    StudioLib.list(KID).then(L=>{ if(!this.root) return; L=(ids ? ids.map(id=>L.find(r=>r.id===id)).filter(Boolean) : L.slice().reverse()).filter(r=>r.kind!=='talk'); if(!L.length){ this.note('Chưa có clip nào. Bé quay một clip trước nhé!','No clips yet. Record one first!'); return; }
      if(this.rec && this.rec.state!=='idle') return; this.enter('cinema');
      const ov=el('div','sd-review sd-cinema'), box=el('div','sd-rbox'), stage=el('div','sd-cstage'), cap=el('div','sd-ccap'), tip=el('div','sd-ctip');
      const prev=el('button','sd-redo','⏮'), next=el('button','sd-redo','⏭'), close=el('button','sd-keep','✖ <b>'+tr('Đóng','Close')+'</b>'), row=el('div','sd-rrow');
      prev.setAttribute('aria-label', tr('Clip trước','Previous')); next.setAttribute('aria-label', tr('Clip sau','Next'));
      row.append(prev, close, next); box.append(stage, cap, tip, row); ov.appendChild(box); this.root.appendChild(ov);
      let i=0, url=null, tm=0, alive=true;
      let un=null; const drop=()=>{ if(typeof StudioVoice==='object') StudioVoice.endIn(box); if(un){ un(); un=null; } stage.querySelectorAll('video,img').forEach(m=>{ m.onerror=null; m.onended=null; if(m.pause) m.pause(); m.removeAttribute('src'); if(m.load) m.load(); }); if(url){ const u=url; url=null; setTimeout(()=>URL.revokeObjectURL(u), 300); } };   // gỡ nguồn trước rồi mới thu hồi blob (tránh lỗi tải blob đã huỷ)
      const end=()=>{ if(!alive) return; alive=false; clearTimeout(tm); drop(); ov.remove(); if(this._cineEnd===end) this._cineEnd=null; this.duckLoop(false); };
      const show=k=>{ if(!alive) return; i=(k+L.length)%L.length; clearTimeout(tm); drop(); stage.innerHTML='';
        cap.textContent=(labels && labels[i] ? labels[i] : tr(`Clip ${i+1}/${L.length}`, `Clip ${i+1} of ${L.length}`))+' · '+new Date(L[i].ts).toLocaleDateString(LANG==='en' ? 'en-GB' : 'vi-VN');
        const CT=L[i].card && typeof STUDIO_CARD_TIPS==='object' && STUDIO_CARD_TIPS[L[i].card.id], P=CT ? CT[i % CT.length] : STUDIO_CINEMA_TIPS[i % STUDIO_CINEMA_TIPS.length]; tip.textContent='💬 '+tr(P[0], P[1]);   // thẻ học: câu gợi chuyện theo loại thẻ
        StudioLib.get(L[i].id).then(r=>{ if(!alive || !r || !r.blob) return; url=URL.createObjectURL(r.blob);
          const m=r.kind==='video' ? el('video') : el('img'); m.src=url; stage.appendChild(m); ov.dataset.at=i;
          const later=ms=>{ clearTimeout(tm); tm=setTimeout(()=>{ if(i<L.length-1) show(i+1); }, ms); };
          if(r.kind==='video'){ m.playsInline=true; m.setAttribute('playsinline',''); this.playUi(m, box, r.dur); m.onended=()=>later(1200); m.onerror=()=>later(2500); m.play().catch(()=>{});
            if(r.parts && r.parts.length>1 && typeof StudioCards==='object'){ m.removeAttribute('src'); un=StudioCards.chain(m, r.parts, false, ()=>later(1200)); }
            if(typeof StudioVoice==='object') StudioVoice.strip(this, box, m, r, {compare:!!ids, onPick:fx=>{ StudioLib.patch(r.id, {voiceFx:fx}).catch(()=>{}); r.voiceFx=fx; }}); }   // bản 178: màn so sánh (lần 1 và lần 3) không đổi giọng
          else later(4000); }).catch(()=>{}); };
      prev.onclick=()=>{ sfx.tap(); show(i-1); }; next.onclick=()=>{ sfx.tap(); show(i+1); }; close.onclick=()=>{ sfx.tap(); end(); };
      this._cineEnd=end; this.duckLoop(true); show(0); }).catch(()=>{});
  },
  libView(id){
    StudioLib.get(id).then(r=>{ if(!r || !this.root || (this.rec && this.rec.state!=='idle')) return; this.enter('libview');
      if(r.kind==='talk' && typeof StudioTalk==='object'){ const ov=el('div','sd-review'), box=el('div','sd-rbox'), close=el('button','sd-redo', '✖ <b>'+tr('Đóng','Close')+'</b>'), row=el('div','sd-rrow'); row.appendChild(close); ov.appendChild(box); this.root.appendChild(ov);   /* bản 278 */
        const un=StudioTalk.player(box, r); box.appendChild(row); let open=true; const end=()=>{ if(!open) return; open=false; un(); ov.remove(); if(this._lvEnd===end) this._lvEnd=null; this.duckLoop(false); }; close.onclick=()=>{ sfx.tap(); end(); }; this._lvEnd=end; this.duckLoop(true); return; }
      const ov=el('div','sd-review'), box=el('div','sd-rbox'), url=URL.createObjectURL(r.blob), m=r.kind==='video' ? el('video') : el('img');
      m.src=url; if(r.kind==='video'){ m.playsInline=true; m.setAttribute('playsinline',''); m.play().catch(()=>{}); }
      const close=el('button','sd-redo', '✖ <b>'+tr('Đóng','Close')+'</b>'), row=el('div','sd-rrow');
      row.appendChild(close); box.append(m, row); this.playUi(m, box, r.dur);
      let un=null; if(r.parts && r.parts.length>1 && typeof StudioCards==='object'){ m.removeAttribute('src'); un=StudioCards.chain(m, r.parts, false); }   // nhiều đoạn: phát nối tiếp
      let open=true; const end=()=>{ if(!open) return; open=false; if(typeof StudioVoice==='object') StudioVoice.endIn(box); if(un) un(); m.removeAttribute('src'); setTimeout(()=>URL.revokeObjectURL(url), 300); ov.remove(); if(this._lvEnd===end) this._lvEnd=null; this.duckLoop(false); };
      close.onclick=()=>{ sfx.tap(); end(); }; this._lvEnd=end;
      ov.appendChild(box); this.root.appendChild(ov); this.duckLoop(true);
      if(typeof StudioVoice==='object') StudioVoice.strip(this, box, m, r, {hint:!!r.card && (r.card.id==='retell' || r.card.id==='intro'), onPick:fx=>{ StudioLib.patch(r.id, {voiceFx:fx}).catch(()=>{}); }}); }).catch(()=>{});   // bản 178
  },
  share(id){
    StudioLib.get(id).then(r=>{ if(!r) return; const type=r.mime.split(';')[0], ext=/mp4/.test(type) ? 'mp4' : /jpeg/.test(type) ? 'jpg' : 'webm';
      const nm='be-hoc-vui-'+new Date(r.ts).toISOString().slice(0,10), F=(r.parts && r.parts.length>1 ? r.parts : [r.blob]).map((b, i, a)=>new File([b], nm+(a.length>1 ? '-'+(i+1) : '')+'.'+ext, {type})), f=F[0];
      if(navigator.share && navigator.canShare && navigator.canShare({files:F})) return navigator.share({files:F}).catch(()=>{});
      const a=document.createElement('a'), u=URL.createObjectURL(f); a.href=u; a.download=f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u), 4000);
    }).catch(()=>{});
  },
});

function startStudio(stage){
  stage.innerHTML='';
  if(!(settings.enabled && settings.enabled.studio===true)){ window.EN_WORLD_TOPIC=null;   // bản 189: bố mẹ chưa bật Studio – không mở camera, không hỏi quyền
    stage.appendChild(el('div','sd-off', `<span>🎬</span><b>${tr('Studio đang nghỉ. Bố mẹ bật ở khu bố mẹ nhé!','Studio is resting. A parent can turn it on in the parent area.')}</b>`)); return ()=>{}; }
  const st=Studio.state;
  const root=el('div','sd'), canvas=el('canvas','sd-canvas'), video=el('video','sd-video'), note=el('div','sd-note');
  video.muted=true; video.playsInline=true; video.setAttribute('playsinline',''); video.autoplay=true; note.hidden=true;
  const pal=el('div','sd-pal','<span class="sd-buddy">🦊</span>'), bubble=el('div','sd-bubble'); pal.appendChild(bubble);
  root.append(canvas, video, pal, note); stage.appendChild(root);
  Object.assign(st, {canvas, ctx:canvas.getContext('2d'), video, mode:'camera', stream:null});
  clearTimeout(Music._sw); Music.paused=true; Music.sync();   // bản 186: chỉ một nhạc nền – nhạc chant của 🌍 (đổi giai điệu trễ 350 ms) không được phát lại trong Studio
  Studio.root=root; Studio.live=true; Studio.rec=null; Studio._duck=null; Studio._lvEnd=null; Studio._cineEnd=null; Studio.mic=null; Studio._micWant=false; Studio._micSrc=null; Studio._loopErr=0; Studio.loadPick(); Studio.buildTray(root); Studio.buildCtl(root);
  const buddy=(vi,en)=>{ bubble.textContent=tr(vi,en); animateOnce(bubble,'mg-pop'); if(!Grown.on()) say(tr(vi,en)); };
  if(!store.get('studioIntro', false)){ store.set('studioIntro', true); buddy('Mình cùng quay clip nhé! Chọn đồ đội lên đầu rồi bấm nút quay.','Let\'s make a clip! Pick something to wear, then press record.'); setTimeout(()=>{ if(Studio.root===root) pal.hidden=true; }, 6000); }   // bản 230 (L10): tự ẩn sau 6 giây
  else pal.hidden=true;
  Studio.size();
  const onResize=()=>Studio.size(), onVis=()=>{ if(document.hidden){ if(typeof Buddy3D==='object') Buddy3D.pauseFps(); if(Studio.rec && (Studio.rec.state==='rec' || Studio.rec.state==='count')) Studio.recCancel(); Studio.camOff(); } else if(Studio.live) Studio.camOn(); };
  window.addEventListener('resize', onResize); document.addEventListener('visibilitychange', onVis);
  canvas.addEventListener('pointerdown', e=>Studio.onDown(e));
  root.addEventListener('pointerdown', e=>{ Studio.wake(); if(settings.studioDiag){ const t=document.elementFromPoint(e.clientX, e.clientY); Studio.diag('👆 '+(t ? t.tagName.toLowerCase()+(t.className && typeof t.className==='string' ? '.'+t.className.split(' ')[0] : '') : '?')); } }, true);   // bản 188: không preventDefault ở đây
  Studio._mo=typeof MutationObserver==='function' ? new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{ if(n.nodeType===1 && n!==Studio._tray && !n.classList.contains('sd-diag')) Studio.safeAll(n); }))) : null; if(Studio._mo) Studio._mo.observe(root, {childList:true});   // bản 188: nút của thẻ học, dance, thư viện… cũng được bọc
  Studio.buddySide='left'; Studio.soundClose(); { const t=Mini.get('sd_tune', 'bouncy'); Studio._tune=(t==='none' || Music.THEMES[t]) ? t : 'bouncy'; } Studio.tune(Studio._tune);
  if(typeof StudioArt==='object'){ StudioArt.reset(); Studio._artPh=null; StudioArt.load().then(()=>{ if(Studio.live && Studio._tray) Studio.renderTray(); }); }
  Studio.dragPos={}; Studio.camOn(); Studio.faceStart(); Studio.loop();
  if(Studio.chosen.buddy) Studio.load3D(Studio.chosen.buddy);   // bạn nhảy 3D đã chọn lần trước: tải ở nền
  if(window.EN_WORLD_TOPIC && typeof StudioCards==='object') setTimeout(()=>{ if(Studio.live && Studio.root) StudioCards.start(Studio, 'english'); }, 300);   // bản 181: cửa 🎤 Nói của Thế giới tiếng Anh mở thẳng thẻ Bé nói tiếng Anh
  return ()=>{ window.EN_WORLD_TOPIC=null; clearTimeout(Studio._camT); if(typeof StudioChallenge==='object') StudioChallenge.reset(); if(typeof StudioSegs==='object') StudioSegs.reset(); if(typeof StudioStickers==='object') StudioStickers.reset(); if(typeof StudioMesh==='object') StudioMesh.reset(); if(typeof StudioDuet==='object') StudioDuet.stop(Studio); if(typeof StudioCrew==='object') StudioCrew.reset(); if(typeof StudioDance==='object') StudioDance.close(); if(typeof StudioCards==='object') StudioCards.stop(Studio); if(Studio._cineEnd){ Studio._cineEnd(); Studio._cineEnd=null; } if(Studio._lvEnd){ Studio._lvEnd(); Studio._lvEnd=null; } Studio.recCancel(); Studio.micOff(true); Studio.live=false; cancelAnimationFrame(Studio.raf); Studio.camOff(); Studio.faceStop(); Studio.audioOff();
    if(typeof Buddy3D==='object') Buddy3D.dispose(); Studio._3dId=null; if(typeof StudioArt==='object') StudioArt.reset(); if(typeof StudioFx==='object') StudioFx.reset(); if(typeof StudioBg==='object') StudioBg.reset(); if(typeof StudioHand==='object') StudioHand.reset(); if(typeof StudioExpr==='object') StudioExpr.reset();
    window.removeEventListener('resize', onResize); document.removeEventListener('visibilitychange', onVis); if(Studio._mo){ Studio._mo.disconnect(); Studio._mo=null; } Studio.root=null; Studio._tray=null; Studio._ctl=null; Studio.rec=null; };
}
GAMES.studio = {ic:'🎬', vi:'Studio của bé', en:'Kid studio', bg:'#c79bd8', start:startStudio, mascot:false, bgm:false};
