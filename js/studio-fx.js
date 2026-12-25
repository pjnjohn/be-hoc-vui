'use strict';
/* =========================================================
   🎬 STUDIO – CAMERA AI (bản 166)
   - Đồ bám đúng chỗ trên mặt (at: 'nose' | 'lipTop' | 'mouth' | ['cheekL','cheekR'] …, dùng pts từ js/studio-face-calc.js),
     xoay theo đầu (yaw: quay trái/phải thì đồ hẹp lại như thật).
   - Đồ mới vẽ bằng code (sắc nét, không cần hình AI): mũi heo, mũi cún (há miệng thì thè lưỡi), ria mép.
   - ✨ Phép màu theo nét mặt (nhóm 'fx', thẻ ✨ từ bản 168): há miệng ra tim / cầu vồng, nháy mắt ra lấp lánh, cười tươi ra pháo giấy.
     Hạt vẽ lên canvas nên có trong clip. Tối đa FX_MAX hạt. Không nhận diện được mặt (kéo tay) thì thỉnh thoảng tự bắn nhẹ.
   Mọi thứ chạy trên máy, không gửi hình đi đâu.
   ========================================================= */
const STUDIO_ITEMS2 = [
  {id:'nose-pig',    group:'nose', tab:'face', at:'nose',   w:0.36, dy:0.02,  vi:'mũi heo',   en:'pig nose',   ipa:'/pɪɡ noʊz/',     ic:'🐷', c:'#f7a8b8'},
  {id:'nose-puppy',  group:'nose', tab:'face', at:'nose',   w:0.32, dy:0,     vi:'mũi cún',   en:'puppy nose', ipa:'/ˈpʌpi noʊz/',   ic:'🐶', c:'#3a2c2c', tongue:true},
  {id:'mustache',    group:'nose', tab:'face', at:'lipTop', w:0.6,  dy:-0.04, vi:'ria mép',   en:'mustache',   ipa:'/ˈmʌstæʃ/',      ic:'👨', c:'#5a3b2a'},
  {id:'fx-hearts',   group:'fx', tab:'magic', trig:'mouth', vi:'há miệng ra trái tim', en:'open your mouth for hearts',  ipa:'/hɑːrts/',    ic:'💖', c:'#ffd3e2'},
  {id:'fx-rainbow',  group:'fx', tab:'magic', trig:'mouth', vi:'há miệng ra cầu vồng', en:'open your mouth for a rainbow', ipa:'/ˈreɪnboʊ/', ic:'🌈', c:'#d8ecff'},
  {id:'fx-sparkle',  group:'fx', tab:'magic', trig:'blink', vi:'nháy mắt ra lấp lánh', en:'blink for sparkles',          ipa:'/ˈspɑːrkəlz/', ic:'🌟', c:'#fff3c4'},
  {id:'fx-confetti', group:'fx', tab:'magic', trig:'smile', vi:'cười tươi ra pháo giấy', en:'smile for confetti',       ipa:'/kənˈfeti/',  ic:'🎊', c:'#e6dcff'},
  {id:'hand-magic',  group:'hand', tab:'magic', vi:'phép tay', en:'hand magic', ipa:'/hænd ˈmædʒɪk/', ic:'✋', c:'#ffe3c9',
    hint:['Bé giơ ngón cái, giơ hai ngón chữ V, hay vẫy tay thử xem!','Try a thumbs up, a peace sign, or wave your hand!']}
];
const STUDIO_DRAG0_2 = {nose:{x:0.5, y:0.5, s:0.14}};

/* hình vẽ bằng code: trả canvas (nền trong suốt) */
const STUDIO_DRAWN = {
  'nose-pig'(){ const c=studioCanvas(256, 190), x=c.getContext('2d');
    const g=x.createRadialGradient(110, 70, 10, 128, 95, 130); g.addColorStop(0, '#ffd0da'); g.addColorStop(1, '#f28aa3');
    x.fillStyle=g; x.strokeStyle='#d86a86'; x.lineWidth=8; x.beginPath(); x.ellipse(128, 95, 118, 85, 0, 0, Math.PI*2); x.fill(); x.stroke();
    x.fillStyle='#b9476a'; [[88, 1],[168, -1]].forEach(([cx, k])=>{ x.beginPath(); x.ellipse(cx, 98, 20, 34, k*0.18, 0, Math.PI*2); x.fill(); });
    x.fillStyle='rgba(255,255,255,.6)'; x.beginPath(); x.ellipse(92, 52, 30, 12, -0.3, 0, Math.PI*2); x.fill(); return c; },
  'nose-puppy'(){ const c=studioCanvas(256, 200), x=c.getContext('2d');
    x.fillStyle='#2d2226'; x.beginPath(); x.moveTo(128, 186); x.bezierCurveTo(60, 160, 8, 96, 22, 50); x.bezierCurveTo(40, 6, 216, 6, 234, 50); x.bezierCurveTo(248, 96, 196, 160, 128, 186); x.fill();
    x.fillStyle='rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(96, 50, 38, 16, -0.2, 0, Math.PI*2); x.fill();
    x.fillStyle='rgba(255,255,255,.3)'; x.beginPath(); x.ellipse(170, 58, 16, 8, 0.3, 0, Math.PI*2); x.fill(); return c; },
  'mustache'(){ const c=studioCanvas(320, 130), x=c.getContext('2d');
    x.fillStyle='#5a3b2a'; x.beginPath(); x.moveTo(160, 40);
    x.bezierCurveTo(130, 10, 70, 20, 50, 60); x.bezierCurveTo(34, 92, 6, 96, 4, 70); x.bezierCurveTo(0, 116, 70, 124, 110, 96); x.bezierCurveTo(132, 82, 150, 74, 160, 70);
    x.bezierCurveTo(170, 74, 188, 82, 210, 96); x.bezierCurveTo(250, 124, 320, 116, 316, 70); x.bezierCurveTo(314, 96, 286, 92, 270, 60); x.bezierCurveTo(250, 20, 190, 10, 160, 40); x.fill();
    x.strokeStyle='rgba(255,255,255,.25)'; x.lineWidth=5; x.beginPath(); x.moveTo(140, 44); x.quadraticCurveTo(100, 34, 72, 56); x.moveTo(180, 44); x.quadraticCurveTo(220, 34, 248, 56); x.stroke(); return c; }
};
function studioCanvas(w, h){ const c=document.createElement('canvas'); c.width=w; c.height=h; return c; }

/* vị trí một món theo điểm trên mặt (bản 166). Mặt cũ (không có pts) hay món không khai at thì dùng studioAnchor như trước.
   Trả mảng vị trí (gò má: hai chỗ); mỗi vị trí {x, y, s, rot, sx} – sx: quay đầu thì hẹp lại */
function studioAnchors(item, face, W, H){
  const sx=face.yaw!=null ? Math.max(0.35, Math.cos(face.yaw)) : 1;
  const ats=item.at ? [].concat(item.at) : null;
  if(!ats || !face.pts || !ats.every(k=>face.pts[k])) return [Object.assign(studioAnchor(item, face, W, H), {sx})];
  const fw=face.w*W, rot=face.rot||0, off=(item.ady!=null ? item.ady : STUDIO_ITEMS2.includes(item) ? (item.dy||0) : 0)*fw, w=item.aw||item.w||1;   // món cũ: dy tính từ mắt nên bỏ khi đã bám điểm
  return ats.map(k=>{ const p=face.pts[k]; return {x:p.x*W - Math.sin(rot)*off, y:p.y*H + Math.cos(rot)*off, s:w*fw, rot, sx}; });
}

/* ---------- ✨ phép màu: hạt bay ---------- */
const FX_MAX = 160;
const StudioFx = {
  parts:[], last:0, prev:[], idle:0,
  reset(){ this.parts=[]; this.last=0; this.prev=[]; this.idle=0; },
  // mỗi khung: faces = các mặt (đã lên toạ độ canvas 0–1, có ex) hoặc rỗng; drag = vị trí mặt khi kéo tay
  step(ctx, W, H, id, faces, drag, tongue){
    const now=performance.now(), dt=this.last ? Math.min(0.05, (now-this.last)/1000) : 0.016; this.last=now;
    const calm=isCalm(), rate=calm ? 0.5 : 1;
    const it=id && STUDIO_ITEMS2.find(x=>x.id===id);
    if(it){
      if(faces.length) faces.forEach((f, i)=>this.trigger(it, f, this.prev[i], W, H, dt*rate));
      else if(drag){ this.idle+=dt; if(this.idle>1.6){ this.idle=0; this.burst(it, drag, W, H, calm ? 4 : 8); } }
    }
    this.prev=faces.map(f=>f.ex || null);
    if(tongue) faces.forEach(f=>this.tongue(ctx, f, W, H, now));
    // cập nhật + vẽ hạt
    const P=this.parts; let j=0;
    for(let i=0;i<P.length;i++){ const p=P[i]; p.t+=dt; if(p.t>=p.life) continue;
      p.vy+=p.g*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.r+=p.spin*dt; this.drawPart(ctx, p); P[j++]=p; }
    P.length=j;
  },
  add(p){ if(this.parts.length>=FX_MAX) this.parts.shift(); this.parts.push(Object.assign({t:0, g:0, spin:0, r:0}, p)); },
  // nét mặt → bắn hạt. Há miệng: bắn liên tục khi đang há; nháy mắt / cười: bắn một chùm khi vừa bắt đầu
  trigger(it, f, prev, W, H, dt){
    const e=f.ex; if(!e || !f.pts) return; const fw=f.w*W, pe=prev || {mouth:0, blink:0, smile:0};
    const on=e.on || {mouth:e.mouth>0.35, blink:e.blink>0.55, smile:e.smile>0.6}, pon=(prev && prev.on) || {mouth:pe.mouth>0.35, blink:pe.blink>0.55, smile:pe.smile>0.6};   // bản 173: bật/tắt có khoảng đệm (StudioExpr)
    if(it.trig==='mouth' && on.mouth){ this._acc=(this._acc||0)+dt*(it.id==='fx-rainbow' ? 30 : 9)*(0.6+e.mouth);
      while(this._acc>=1){ this._acc--; this.emit(it.id, f.pts.mouth.x*W, f.pts.mouth.y*H, fw, f); } }
    if(it.trig==='blink' && on.blink && !pon.blink){ [f.pts.eyeL, f.pts.eyeR].forEach(p=>{ for(let k=0;k<7;k++) this.emit(it.id, p.x*W, p.y*H, fw, f); }); }
    if(it.trig==='smile' && on.smile && !pon.smile){ for(let k=0;k<26;k++) this.emit(it.id, f.pts.top.x*W, f.pts.top.y*H, fw, f); }
    if(it.trig==='smile' && on.smile){ this._acc2=(this._acc2||0)+dt*10; while(this._acc2>=1){ this._acc2--; this.emit(it.id, f.pts.top.x*W, f.pts.top.y*H, fw, f); } }
  },
  // kéo tay: không đọc được nét mặt, thỉnh thoảng bắn một chùm nhẹ quanh chỗ mặt
  burst(it, pos, W, H, n){ const fw=pos.s*W*1.6; for(let k=0;k<n;k++) this.emit(it.id, pos.x*W, pos.y*H+fw*0.3, fw, null); },
  emit(id, x, y, fw, f){
    const R=Math.random, dir=f && f.yaw ? Math.sin(f.yaw) : 0;
    if(id==='fx-hearts') this.add({kind:'heart', x, y, vx:(R()-0.5)*fw*0.9+dir*fw*0.6, vy:-fw*(0.5+R()*0.7), g:-fw*0.15, s:fw*(0.08+R()*0.07), life:1.6+R()*0.6, c:['#ff5c8a','#ff8fb1','#ff3d6e','#ffb3c9'][R()*4|0], spin:(R()-0.5)*1.5});
    else if(id==='fx-rainbow'){ this._hue=((this._hue||0)+1)%6; this.add({kind:'dot', x, y, vx:dir*fw*1.2+(R()-0.5)*fw*0.15, vy:fw*(0.9+R()*0.2), g:fw*0.6, s:fw*0.09, grow:fw*0.08, life:1.1, c:['#ff5a5a','#ffa64d','#ffe14d','#5fd068','#4da6ff','#9b6bff'][this._hue]}); }
    else if(id==='fx-sparkle') this.add({kind:'star', x:x+(R()-0.5)*fw*0.3, y:y+(R()-0.5)*fw*0.2, vx:(R()-0.5)*fw*1.4, vy:(R()-0.5)*fw*1.4-fw*0.3, g:fw*0.4, s:fw*(0.05+R()*0.05), life:0.9+R()*0.4, c:['#fff3a6','#ffffff','#ffd84d','#bfe8ff'][R()*4|0], spin:(R()-0.5)*6});
    else if(id==='fx-confetti') this.add({kind:'paper', x:x+(R()-0.5)*fw*2.2, y:y-fw*0.2, vx:(R()-0.5)*fw*1.6, vy:-fw*(0.4+R()*0.9), g:fw*1.6, s:fw*(0.05+R()*0.04), life:1.8+R()*0.6, c:['#ff6b9a','#ffd23f','#5ecbf2','#7ed957','#b388ff','#ff9f43'][R()*6|0], spin:(R()-0.5)*12});
  },
  drawPart(ctx, p){
    const k=p.t/p.life, a=k<0.15 ? k/0.15 : 1-Math.max(0, (k-0.6)/0.4), s=p.s+(p.grow||0)*k;
    ctx.save(); ctx.globalAlpha=Math.max(0, a); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle=p.c;
    if(p.kind==='heart'){ ctx.beginPath(); ctx.moveTo(0, s*0.35); ctx.bezierCurveTo(-s*1.1, -s*0.35, -s*0.5, -s*1.15, 0, -s*0.5); ctx.bezierCurveTo(s*0.5, -s*1.15, s*1.1, -s*0.35, 0, s*0.35); ctx.fill(); }
    else if(p.kind==='dot'){ ctx.beginPath(); ctx.arc(0, 0, s, 0, Math.PI*2); ctx.fill(); }
    else if(p.kind==='star'){ ctx.beginPath(); for(let i=0;i<8;i++){ const r=i%2 ? s*0.3 : s, an=i*Math.PI/4; ctx.lineTo(Math.cos(an)*r, Math.sin(an)*r); } ctx.closePath(); ctx.fill(); }
    else if(p.kind==='bubble'){ ctx.strokeStyle='rgba(255,255,255,.9)'; ctx.lineWidth=Math.max(1.5, s*0.12); ctx.beginPath(); ctx.arc(0, 0, s, 0, Math.PI*2); ctx.stroke(); ctx.fillStyle='rgba(200,235,255,.25)'; ctx.fill(); ctx.fillStyle='rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(-s*0.35, -s*0.35, s*0.22, 0, Math.PI*2); ctx.fill(); }
    else if(p.kind==='flower'){ for(let i=0;i<5;i++){ const an=i*Math.PI*2/5; ctx.beginPath(); ctx.arc(Math.cos(an)*s*0.55, Math.sin(an)*s*0.55, s*0.45, 0, Math.PI*2); ctx.fill(); } ctx.fillStyle='#ffd84d'; ctx.beginPath(); ctx.arc(0, 0, s*0.38, 0, Math.PI*2); ctx.fill(); }
    else { ctx.fillRect(-s, -s*0.45, s*2, s*0.9); }
    ctx.restore();
  },
  // mũi cún: há miệng thì thè lưỡi (to dần theo độ há, ve vẩy nhẹ)
  tongue(ctx, f, W, H, now){
    if(!f.ex || !f.pts || f.ex.mouth<0.3) return; const fw=f.w*W, m=f.pts.mouth, k=Math.min(1, (f.ex.mouth-0.3)/0.4), L=fw*(0.12+0.22*k), w=fw*0.16;
    ctx.save(); ctx.translate(m.x*W, m.y*H); ctx.rotate((f.rot||0)+0.12*Math.sin(now/180)); ctx.scale(f.yaw!=null ? Math.max(0.35, Math.cos(f.yaw)) : 1, 1);
    ctx.fillStyle='#ff7d9c'; ctx.strokeStyle='#e0577b'; ctx.lineWidth=Math.max(1.5, fw*0.012);
    ctx.beginPath(); ctx.moveTo(-w, 0); ctx.lineTo(-w, L*0.6); ctx.quadraticCurveTo(-w, L, 0, L); ctx.quadraticCurveTo(w, L, w, L*0.6); ctx.lineTo(w, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, L*0.15); ctx.lineTo(0, L*0.7); ctx.stroke(); ctx.restore();
  }
};

/* ---------- ✋ phép tay (bản 168): cử chỉ từ MediaPipe Gesture Recognizer → hạt bay ----------
   👍 ngón cái: sao vàng · ✌️ chữ V: hoa · 🤟 yêu thương: trái tim · ☝️ chỉ tay: vệt lấp lánh theo đầu ngón
   ✋ vẫy tay: bong bóng · ✊ rồi ✋ (nắm rồi xòe trong 1,2 giây): pháo hoa.
   Cử chỉ phải giữ 2 lần đọc liền mới tính (khỏi nhấp nháy). Tay không thấy quá 0,5 giây thì thôi. */
const StudioHand = {
  hands:[], at:0, status:'off', off:null, err:'', st:[],
  reset(){ this.hands=[]; this.at=0; this.status='off'; this.off=null; this.err=''; this.st=[]; },
  // hands: [{g, s, pts:{wrist, thumb, index, middle, palm}}] đã lên toạ độ canvas 0–1
  set(hands, W, H){
    const now=performance.now(); this.hands=hands; this.at=now;
    hands.forEach((h, i)=>{ const S=this.st[i] || (this.st[i]={g:'None', cand:'None', n:0, fistAt:0, xs:[]}), g=h.s>=0.5 ? h.g : 'None';
      if(g===S.cand) S.n++; else { S.cand=g; S.n=1; }
      if(S.n===2 && g!==S.g){ const old=S.g; S.g=g; this.start(g, old, h, S, W, H, now); }
      S.xs.push([now, h.pts.palm.x]); while(S.xs.length && now-S.xs[0][0]>900) S.xs.shift(); });
  },
  size(h, W, H){ const a=h.pts.wrist, b=h.pts.middle; return Math.max(20, Math.min(Math.min(W, H)*0.14, Math.hypot((a.x-b.x)*W, (a.y-b.y)*H))); },   // tay sát camera: hạt không quá to
  // cử chỉ vừa bắt đầu: bắn một chùm
  start(g, old, h, S, W, H, now){
    const hs=this.size(h, W, H), P=k=>({x:h.pts[k].x*W, y:h.pts[k].y*H}), R=Math.random, add=p=>StudioFx.add(p);
    if(g==='Closed_Fist'){ S.fistAt=now; return; }
    if(g==='Thumb_Up'){ const p=P('thumb'); for(let k=0;k<14;k++){ const an=k*Math.PI*2/14; add({kind:'star', x:p.x, y:p.y, vx:Math.cos(an)*hs*1.4, vy:Math.sin(an)*hs*1.4-hs*0.3, g:hs*0.8, s:hs*(0.1+R()*0.06), life:1.1, c:['#ffd84d','#fff3a6','#ffb800'][k%3], spin:(R()-0.5)*6}); } }
    else if(g==='Victory'){ ['index','middle'].forEach(k=>{ const p=P(k); for(let j=0;j<9;j++) add({kind:'flower', x:p.x, y:p.y, vx:(R()-0.5)*hs*2, vy:-hs*(0.6+R()*1.2), g:hs*1.6, s:hs*(0.1+R()*0.06), life:1.6, c:['#ff8fb1','#c9a4ff','#ffffff','#ff9f6b'][j%4], spin:(R()-0.5)*4}); }); }
    else if(g==='ILoveYou'){ const p=P('palm'); for(let k=0;k<12;k++) add({kind:'heart', x:p.x, y:p.y, vx:(R()-0.5)*hs*1.6, vy:-hs*(0.6+R()*0.9), g:-hs*0.2, s:hs*(0.12+R()*0.08), life:1.7, c:['#ff5c8a','#ff8fb1','#ff3d6e'][k%3], spin:(R()-0.5)*1.5}); }
    else if(g==='Open_Palm' && old==='Closed_Fist' && now-S.fistAt<1200){ const p=P('palm'); for(let k=0;k<32;k++){ const an=k*Math.PI*2/32, v=hs*(2+R()*0.8);   // pháo hoa
      add({kind:'dot', x:p.x, y:p.y, vx:Math.cos(an)*v, vy:Math.sin(an)*v, g:hs*0.9, s:hs*0.07, life:1.2, c:['#ff5a5a','#ffa64d','#ffe14d','#5fd068','#4da6ff','#9b6bff'][k%6]}); } }
  },
  // mỗi khung: cử chỉ giữ liền (chỉ tay → vệt lấp lánh, vẫy tay → bong bóng)
  step(W, H){
    const now=performance.now(), dt=this._last ? Math.min(0.05, (now-this._last)/1000) : 0.016; this._last=now;
    if(!this.hands.length || now-this.at>500) return; const R=Math.random;
    this.hands.forEach((h, i)=>{ const S=this.st[i]; if(!S) return; const hs=this.size(h, W, H);
      if(S.g==='Pointing_Up'){ const p=h.pts.index; for(let k=0;k<2;k++) StudioFx.add({kind:'star', x:p.x*W+(R()-0.5)*hs*0.2, y:p.y*H+(R()-0.5)*hs*0.2, vx:(R()-0.5)*hs*0.4, vy:hs*0.2, g:hs*0.3, s:hs*(0.05+R()*0.05), life:0.6, c:['#fff3a6','#ffffff','#bfe8ff','#ffd3f0'][R()*4|0], spin:4}); }
      if(S.g==='Open_Palm' && S.xs.length>3){ const xs=S.xs.map(q=>q[1]), amp=(Math.max(...xs)-Math.min(...xs))*W;   // vẫy: lòng bàn tay qua lại đủ xa
        if(amp>hs*0.5){ S.acc=(S.acc||0)+dt*14; while(S.acc>=1){ S.acc--; const p=h.pts.palm; StudioFx.add({kind:'bubble', x:p.x*W+(R()-0.5)*hs*0.6, y:p.y*H, vx:(R()-0.5)*hs*0.6, vy:-hs*(0.4+R()*0.6), g:-hs*0.1, s:hs*(0.1+R()*0.12), life:2+R()}); } } }
    });
  }
};

/* ---------- 😮 nét mặt theo mức nền của từng bé (bản 173) ----------
   Mặt trẻ khác mặt người lớn: có bé lúc thường đã hơi há miệng hay cười. Mỗi kênh (há miệng, nháy mắt, cười) được:
   1) làm mượt bằng bộ lọc One Euro (đứng yên thì mượt, đổi nhanh thì bám kịp);
   2) trừ mức nền của chính bé đó (mức nền hạ nhanh, lên rất chậm, có trần để bé cười suốt vẫn bật được);
   3) bật/tắt có khoảng đệm (hysteresis): vượt ngưỡng trên mới bật, xuống dưới ngưỡng dưới mới tắt – không nhấp nháy.
   Mức nền chỉ nằm trong bộ nhớ lúc đang mở Studio, KHÔNG lưu lại (QUY-TAC 5b: không lưu dữ liệu khuôn mặt). */
function OneEuro(minCut, beta, dCut){ this.mc=minCut; this.b=beta; this.dc=dCut; this.x=null; this.dx=0; this.t=0; }
OneEuro.prototype.f=function(x, t){
  if(this.x==null){ this.x=x; this.t=t; return x; }
  const dt=Math.max(1e-3, (t-this.t)/1000); this.t=t; const a=c=>1/(1+1/(2*Math.PI*c*dt));
  const dx=(x-this.x)/dt; this.dx+= a(this.dc)*(dx-this.dx);
  const cut=this.mc+this.b*Math.abs(this.dx); this.x+= a(cut)*(x-this.x); return this.x;
};
const StudioExpr = {
  CH:{ mouth:{on:0.30, off:0.15, cap:0.30}, blink:{on:0.50, off:0.25, cap:0.40}, smile:{on:0.45, off:0.25, cap:0.45},
    // bản 176: 16 kênh ARKit (giá trị thô từ js/studio-face-calc.js) – cùng cách: mức nền từng bé, One Euro, khoảng đệm bật/tắt
    jawOpen:{on:0.30, off:0.15, cap:0.30}, eyeBlinkLeft:{on:0.50, off:0.25, cap:0.45}, eyeBlinkRight:{on:0.50, off:0.25, cap:0.45},
    mouthSmileLeft:{on:0.45, off:0.25, cap:0.45}, mouthSmileRight:{on:0.45, off:0.25, cap:0.45}, browInnerUp:{on:0.35, off:0.18, cap:0.40},
    browOuterUpLeft:{on:0.35, off:0.18, cap:0.40}, browOuterUpRight:{on:0.35, off:0.18, cap:0.40}, mouthPucker:{on:0.40, off:0.20, cap:0.40},
    cheekPuff:{on:0.35, off:0.18, cap:0.30}, eyeLookUpLeft:{on:0.40, off:0.20, cap:0.35}, eyeLookUpRight:{on:0.40, off:0.20, cap:0.35},
    eyeLookDownLeft:{on:0.40, off:0.20, cap:0.35}, eyeLookDownRight:{on:0.40, off:0.20, cap:0.35}, eyeLookOutLeft:{on:0.40, off:0.20, cap:0.35},
    eyeLookOutRight:{on:0.40, off:0.20, cap:0.35} },
  /* soi gương: nhân vật đối diện bé – mắt trái của bé (hiện bên trái màn) là mắt PHẢI của nhân vật → đổi chéo các kênh Left/Right khi vẽ */
  mirror(ex){ if(!ex) return ex; const o={}, sw=k=>/Left$/.test(k) ? k.replace(/Left$/, 'Right') : /Right$/.test(k) ? k.replace(/Right$/, 'Left') : k;
    for(const k in ex){ if(k==='on' || k==='raw') continue; o[sw(k)]=ex[k]; }
    if(ex.on){ o.on={}; for(const k in ex.on) o.on[sw(k)]=ex.on[k]; } return o; },
  st:[], seen:0,
  reset(){ this.st=[]; this.seen=0; },
  apply(faces, t){
    if(t-this.seen>1000) this.st=[];   // mất mặt hơn 1 giây: bé khác có thể vừa vào khung – học lại mức nền
    this.seen=t;
    return faces.map((f, i)=>{ const raw=f.ex; if(!raw) return f;
      const S=this.st[i] || (this.st[i]={});
      const ex={on:{}, raw};
      for(const k in this.CH){ if(!(k in raw)) continue; const C=this.CH[k], s=S[k] || (S[k]={f:new OneEuro(1.2, 0.35, 1), b:null, on:false});
        const x=s.f.f(+raw[k]||0, t);
        if(s.b==null) s.b=Math.min(C.cap, x); else s.b+= (x<s.b ? 0.3 : 0.004)*(x-s.b);
        s.b=Math.min(C.cap, Math.max(0, s.b));
        const v=Math.max(0, Math.min(1, (x-s.b)/Math.max(0.25, 1-s.b)));
        if(!s.on && v>C.on) s.on=true; else if(s.on && v<C.off) s.on=false;
        ex[k]=v; ex.on[k]=s.on; }
      return Object.assign({}, f, {ex}); });
  }
};
