'use strict';
/* =========================================================
   🎭 MẶT NẠ DO MẶT BÉ ĐIỀU KHIỂN (bản 174, việc 10 trong reports/Camera quay clip cho bé.md)
   Nhân vật vẽ bằng code che kín mặt bé: bé nháy mắt thì nhân vật nhắm mắt, há miệng thì nhân vật há miệng, cười thì nhân vật cười.
   Dùng cho bé ngại lộ mặt, hoặc muốn quay mà không lộ mặt. Dùng nét mặt đã qua StudioExpr (mức nền từng bé), không lưu gì.
   Không nhận camera / không thấy mặt: mặt nạ đứng ở chỗ bé kéo, tự chớp mắt và nhún theo nhạc.
   ========================================================= */
const STUDIO_MASKS = [
  {id:'mask-cat',   group:'mask', tab:'face', vi:'mặt nạ mèo',    en:'cat mask',   ipa:'/kæt mæsk/',   ic:'🐱', c:'#ffd9b0'},
  {id:'mask-bear',  group:'mask', tab:'face', vi:'mặt nạ gấu',    en:'bear mask',  ipa:'/ber mæsk/',   ic:'🐻', c:'#e8cfb4'},
  {id:'mask-robot', group:'mask', tab:'face', vi:'mặt nạ rô-bốt', en:'robot mask', ipa:'/ˈroʊbɑːt mæsk/', ic:'🤖', c:'#d6e4f0'},
  // bản 273 (SD6): 6 mặt nạ thú vẽ bằng mã + 2 nửa mặt nạ che mắt (để lộ miệng thật)
  {id:'mask-fox',    group:'mask', tab:'face', vi:'mặt nạ cáo',        en:'fox mask',      ipa:'/fɑːks mæsk/',       ic:'🦊', c:'#ffc89a'},
  {id:'mask-rabbit', group:'mask', tab:'face', vi:'mặt nạ thỏ',        en:'rabbit mask',   ipa:'/ˈræbɪt mæsk/',      ic:'🐰', c:'#f4eef8'},
  {id:'mask-tiger',  group:'mask', tab:'face', vi:'mặt nạ hổ',         en:'tiger mask',    ipa:'/ˈtaɪɡər mæsk/',     ic:'🐯', c:'#ffd08a'},
  {id:'mask-panda',  group:'mask', tab:'face', vi:'mặt nạ gấu trúc',   en:'panda mask',    ipa:'/ˈpændə mæsk/',      ic:'🐼', c:'#ececec'},
  {id:'mask-lion',   group:'mask', tab:'face', vi:'mặt nạ sư tử',      en:'lion mask',     ipa:'/ˈlaɪən mæsk/',      ic:'🦁', c:'#ffe0a0'},
  {id:'mask-dino',   group:'mask', tab:'face', vi:'mặt nạ khủng long', en:'dinosaur mask', ipa:'/ˈdaɪnəsɔːr mæsk/',  ic:'🦖', c:'#bdf0b8'},
  {id:'mask-ball',   group:'mask', tab:'face', vi:'mặt nạ dạ hội',     en:'party mask',    ipa:'/ˈpɑːrti mæsk/',     ic:'🎭', c:'#e6d0ff', half:true},
  {id:'mask-hero',   group:'mask', tab:'face', vi:'mặt nạ siêu nhân',  en:'hero mask',     ipa:'/ˈhɪroʊ mæsk/',      ic:'🦸', c:'#ffc4c4', half:true}
];
if(typeof STUDIO_ITEMS2==='object') STUDIO_ITEMS2.push(...STUDIO_MASKS);
if(typeof STUDIO_DRAG0_2==='object') STUDIO_DRAG0_2.mask={x:0.5, y:0.42, s:0.42};

const StudioMask = {
  /* ex: {mouth, blink, smile} 0–1. Vẽ tại tâm (cx, cy), rộng w, nghiêng rot, co ngang sx (quay đầu) */
  /* bản 273 (SD6): vẽ vào canvas đệm rồi mới dán lên khung – co dọc theo cúi/ngẩng (sy), tô sáng/tối theo ánh đèn quanh mặt bé (lum, ±12 %),
     bóng mềm dưới mép làm sẵn một lần (không shadowBlur mỗi khung) */
  half(id){ const m=STUDIO_MASKS.find(x=>x.id===id); return !!(m && m.half); },
  draw(ctx, id, cx, cy, w, rot, sx, ex, sy, lum){
    ex=this.ch(ex || {mouth:0, blink:0, smile:0}); sx=sx||1; sy=sy||1;
    const S0=Math.ceil(w*1.7), k=Math.min(1, 1024/S0), S=Math.ceil(S0*k);
    let B=this._buf; if(!B){ B=this._buf=document.createElement('canvas'); } if(B.width<S || B.height<S){ B.width=B.height=Math.max(S, 256); }
    const b=B.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation='source-over'; b.clearRect(0, 0, S, S);
    b.save(); b.translate(S/2, S/2); b.scale(sx*w*k, sy*w*k); b.lineJoin='round'; b.lineCap='round';
    const h=this.half(id); b.globalAlpha=0.5; b.drawImage(this.shadow(), -0.55, (h ? -0.16 : -0.42)+0.04, 1.1, h ? 0.42 : 0.96); b.globalAlpha=1;   // bóng nằm trong đệm: lỗ mắt khoét cả bóng
    if(id==='mask-robot') this.robot(b, ex); else if(id==='mask-ball' || id==='mask-hero') this.halfMask(b, id); else if(this.BEASTS[id]) this.beast(b, this.BEASTS[id], ex); else this.animal(b, id, ex);
    b.restore();
    if(typeof lum==='number'){ const d=Math.max(-0.12, Math.min(0.12, (lum-0.5)*0.4)); if(Math.abs(d)>0.01){ b.globalCompositeOperation='source-atop'; b.fillStyle=d<0 ? 'rgba(20,10,30,'+(-d)+')' : 'rgba(255,255,255,'+d+')'; b.fillRect(0, 0, S, S); b.globalCompositeOperation='source-over'; } }
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot||0);
    ctx.drawImage(B, 0, 0, S, S, -S0/2, -S0/2, S0, S0); ctx.restore();
  },
  shadow(){ let c=this._sh; if(c) return c; c=this._sh=document.createElement('canvas'); c.width=c.height=128; const x=c.getContext('2d');
    const g=x.createRadialGradient(64, 64, 20, 64, 64, 64); g.addColorStop(0, 'rgba(30,20,40,.55)'); g.addColorStop(0.7, 'rgba(30,20,40,.25)'); g.addColorStop(1, 'rgba(30,20,40,0)'); x.fillStyle=g; x.fillRect(0, 0, 128, 128); return c; },
  /* độ sáng quanh mặt bé: thu camera về 8×8 (rẻ), mỗi 10 khung gọi một lần */
  light(v, f){ if(!v || !v.videoWidth || !f) return this._lum; let c=this._l8; if(!c){ c=this._l8=document.createElement('canvas'); c.width=c.height=8; }
    try{ const x=c.getContext('2d', {willReadFrequently:true}); x.drawImage(v, 0, 0, 8, 8); const d=x.getImageData(0, 0, 8, 8).data, cx=Math.round((1-f.x)*7), cy=Math.round((f.y+f.w*0.2)*7); let s=0, n=0;
      for(let j=cy-1;j<=cy+1;j++) for(let i=cx-1;i<=cx+1;i++){ if(i<0 || j<0 || i>7 || j>7) continue; const o=(j*8+i)*4; s+=(0.299*d[o]+0.587*d[o+1]+0.114*d[o+2])/255; n++; }
      if(n) this._lum=s/n; }catch(e){}
    return this._lum; },
  BEASTS:{
    'mask-fox':{fur:'#f2802e', dark:'#c25a14', inner:'#3a2420', muz:'#fff6ee', nose:'#3a2a2a', ears:'point', cheeksW:true, whisk:true},
    'mask-rabbit':{fur:'#f6f3fa', dark:'#c9c3d8', inner:'#ffc3d2', muz:'#ffffff', nose:'#ff8aa4', ears:'long', teeth:true},
    'mask-tiger':{fur:'#f7962e', dark:'#c96a14', inner:'#fff1de', muz:'#fff6ea', nose:'#e0707a', ears:'round', stripes:'#2a1a10', whisk:true},
    'mask-panda':{fur:'#ffffff', dark:'#9a9aa4', inner:'#1e1e24', earFur:'#1e1e24', muz:'#ffffff', nose:'#1d1d22', ears:'round', patches:'#26262c', eye:'#ffffff'},
    'mask-lion':{fur:'#f0b84a', dark:'#b8781c', inner:'#ffe0b0', muz:'#fff3dc', nose:'#7a4a2a', ears:'small', mane:['#c8701c','#e08a28'], whisk:true},
    'mask-dino':{fur:'#6cc98a', dark:'#2f8a4e', inner:'#e8f8c8', muz:'#9fe0a8', nose:'#2f6a3a', ears:'none', spikes:'#ffc04a', nostrils:true}
  },
  beast(ctx, B, ex){
    if(B.mane) for(let i=0;i<18;i++){ const a=i/18*Math.PI*2; this.ell(ctx, Math.cos(a)*0.5, Math.sin(a)*0.47, 0.14, 0.1, B.mane[i%2]); }
    if(B.spikes) for(let i=0;i<5;i++){ const a=-Math.PI/2+(i-2)*0.42, x=Math.cos(a)*0.46, y=Math.sin(a)*0.43; ctx.save(); ctx.translate(x, y); ctx.rotate(a+Math.PI/2); ctx.beginPath(); ctx.moveTo(-0.07, 0.02); ctx.lineTo(0, -0.13); ctx.lineTo(0.07, 0.02); ctx.closePath(); ctx.fillStyle=B.spikes; ctx.fill(); ctx.restore(); }
    const ef=B.earFur||B.fur;
    [-1, 1].forEach(k=>{
      if(B.ears==='point'){ ctx.beginPath(); ctx.moveTo(k*0.44, -0.16); ctx.lineTo(k*0.4, -0.66); ctx.lineTo(k*0.08, -0.4); ctx.closePath(); ctx.fillStyle=ef; ctx.fill(); ctx.beginPath(); ctx.moveTo(k*0.38, -0.24); ctx.lineTo(k*0.36, -0.54); ctx.lineTo(k*0.18, -0.38); ctx.closePath(); ctx.fillStyle=B.inner; ctx.fill(); }
      else if(B.ears==='long'){ ctx.save(); ctx.translate(k*0.17, -0.42); ctx.rotate(k*0.12); this.ell(ctx, 0, -0.2, 0.1, 0.27, ef); this.ell(ctx, 0, -0.2, 0.05, 0.2, B.inner); ctx.restore(); }
      else if(B.ears==='round'){ this.ell(ctx, k*0.35, -0.36, 0.15, 0.15, ef); this.ell(ctx, k*0.35, -0.36, 0.085, 0.085, B.inner); }
      else if(B.ears==='small'){ this.ell(ctx, k*0.32, -0.38, 0.1, 0.1, ef); this.ell(ctx, k*0.32, -0.38, 0.055, 0.055, B.inner); } });
    ctx.beginPath(); ctx.ellipse(0, 0, 0.5, 0.46, 0, 0, Math.PI*2); ctx.fillStyle=B.fur; ctx.fill(); ctx.strokeStyle=B.dark; ctx.lineWidth=0.018; ctx.stroke();
    if(B.stripes){ ctx.strokeStyle=B.stripes; ctx.lineWidth=0.035; [[-0.08,-0.44,-0.05,-0.3],[0.08,-0.44,0.05,-0.3],[0,-0.46,0,-0.32]].forEach(([a,b,c,d])=>{ ctx.beginPath(); ctx.moveTo(a,b); ctx.lineTo(c,d); ctx.stroke(); });
      [-1, 1].forEach(k=>[0, 0.09].forEach(dy=>{ ctx.beginPath(); ctx.moveTo(k*0.5, -0.04+dy); ctx.quadraticCurveTo(k*0.42, -0.02+dy, k*0.36, 0.0+dy); ctx.stroke(); })); }
    if(B.patches) [-1, 1].forEach(k=>{ ctx.save(); ctx.translate(k*0.19, -0.06); ctx.rotate(k*0.5); this.ell(ctx, 0, 0, 0.11, 0.14, B.patches); ctx.restore(); });
    if(B.cheeksW) [-1, 1].forEach(k=>{ ctx.beginPath(); ctx.moveTo(k*0.5, 0.0); ctx.quadraticCurveTo(k*0.36, 0.38, 0, 0.44); ctx.quadraticCurveTo(k*0.2, 0.2, k*0.12, 0.06); ctx.closePath(); ctx.fillStyle=B.muz; ctx.fill(); });
    else { this.ell(ctx, -0.3, 0.12, 0.09, 0.055, 'rgba(255,120,140,.35)'); this.ell(ctx, 0.3, 0.12, 0.09, 0.055, 'rgba(255,120,140,.35)'); }
    this.ell(ctx, 0, 0.17, B.nostrils ? 0.3 : 0.25, B.nostrils ? 0.21 : 0.19, B.muz);
    this.eyes(ctx, -0.07, 0.19, ex, B.eye||'#2d2433'); if(!B.patches) this.brows(ctx, -0.17, 0.19, ex, B.dark);
    if(B.nostrils){ this.ell(ctx, -0.06, 0.08, 0.025, 0.018, B.nose); this.ell(ctx, 0.06, 0.08, 0.025, 0.018, B.nose); }
    else { ctx.beginPath(); ctx.moveTo(-0.055, 0.06); ctx.lineTo(0.055, 0.06); ctx.lineTo(0, 0.115); ctx.closePath(); ctx.fillStyle=B.nose; ctx.fill(); }
    this.mouth(ctx, 0.16, ex, 0.09);
    if(B.teeth && ex.mouth<=0.12){ ctx.fillStyle='#fff'; ctx.strokeStyle='#c9c3d8'; ctx.lineWidth=0.008; ctx.beginPath(); ctx.rect(-0.035, 0.165, 0.033, 0.05); ctx.rect(0.002, 0.165, 0.033, 0.05); ctx.fill(); ctx.stroke(); }
    if(B.whisk){ ctx.strokeStyle='rgba(70,45,30,.55)'; ctx.lineWidth=0.012; [-1, 1].forEach(k=>[0.1, 0.16].forEach((y, j)=>{ ctx.beginPath(); ctx.moveTo(k*0.17, y); ctx.lineTo(k*0.44, y-0.04+j*0.07); ctx.stroke(); })); }
  },
  /* nửa mặt nạ: tâm ở giữa hai mắt, lỗ mắt để lộ mắt thật của bé, miệng thật luôn thấy */
  halfMask(ctx, id){
    const hole=new Path2D(); [-1, 1].forEach(k=>{ hole.moveTo(k*0.16+0.085, 0); hole.ellipse(k*0.16, 0, 0.085, 0.06, 0, 0, Math.PI*2); });
    const body=new Path2D();
    if(id==='mask-hero'){ body.moveTo(-0.5, -0.04); body.quadraticCurveTo(-0.3, -0.16, 0, -0.12); body.quadraticCurveTo(0.3, -0.16, 0.5, -0.04); body.lineTo(0.44, 0.06); body.quadraticCurveTo(0.3, 0.14, 0.06, 0.1); body.lineTo(0, 0.06); body.lineTo(-0.06, 0.1); body.quadraticCurveTo(-0.3, 0.14, -0.44, 0.06); body.closePath(); }
    else { body.moveTo(0, -0.06); body.bezierCurveTo(-0.12, -0.2, -0.38, -0.22, -0.46, -0.1); body.quadraticCurveTo(-0.5, 0.04, -0.36, 0.12); body.quadraticCurveTo(-0.16, 0.16, -0.04, 0.08); body.lineTo(0, 0.04); body.lineTo(0.04, 0.08);
      body.quadraticCurveTo(0.16, 0.16, 0.36, 0.12); body.quadraticCurveTo(0.5, 0.04, 0.46, -0.1); body.bezierCurveTo(0.38, -0.22, 0.12, -0.2, 0, -0.06); body.closePath(); }
    if(id==='mask-ball'){ [[-0.36,-0.2,-0.6,'#c08cff'],[-0.3,-0.22,-0.35,'#ff9ad0'],[-0.4,-0.16,-0.85,'#8fd0ff']].forEach(([x,y,a,c])=>{ ctx.save(); ctx.translate(x, y); ctx.rotate(a); this.ell(ctx, 0, -0.12, 0.035, 0.13, c); ctx.strokeStyle='rgba(255,255,255,.7)'; ctx.lineWidth=0.006; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -0.24); ctx.stroke(); ctx.restore(); }); }
    const g=ctx.createLinearGradient(0, -0.2, 0, 0.15); if(id==='mask-hero'){ g.addColorStop(0, '#ff5a5a'); g.addColorStop(1, '#c42a3a'); } else { g.addColorStop(0, '#d9b8ff'); g.addColorStop(1, '#9b6be0'); }
    ctx.save(); ctx.fillStyle=g; ctx.fill(body); ctx.globalCompositeOperation='destination-out'; ctx.fill(hole); ctx.restore();
    ctx.strokeStyle=id==='mask-hero' ? '#8a1a2a' : '#6a3fb0'; ctx.lineWidth=0.014; ctx.stroke(body); ctx.stroke(hole);
    if(id==='mask-ball'){ ctx.fillStyle='#ffd84d'; [[-0.3,-0.1],[0.3,-0.1],[-0.36,0.06],[0.36,0.06],[-0.22,0.1],[0.22,0.1]].forEach(([x,y])=>{ ctx.beginPath(); ctx.arc(x, y, 0.013, 0, Math.PI*2); ctx.fill(); });
      ctx.save(); ctx.translate(0, -0.08); ctx.rotate(Math.PI/4); ctx.fillStyle='#7fe0ff'; ctx.fillRect(-0.028, -0.028, 0.056, 0.056); ctx.strokeStyle='#fff'; ctx.lineWidth=0.008; ctx.strokeRect(-0.028, -0.028, 0.056, 0.056); ctx.restore(); }
    else { ctx.fillStyle='rgba(255,255,255,.35)'; this.ell(ctx, -0.32, -0.06, 0.06, 0.02, 'rgba(255,255,255,.35)'); }
  },
  /* bản 176: đọc 16 kênh ARKit (đã qua StudioExpr) theo kiểu soi gương – bên trái màn hình là mắt PHẢI của nhân vật.
     Thiếu kênh (không camera, máy cũ) thì dùng 3 mức chung mouth/blink/smile. */
  ch(ex){ const m=typeof StudioExpr==='object' && StudioExpr.mirror ? StudioExpr.mirror(ex) : ex, n=(v, d)=>typeof v==='number' ? v : d;
    const o=Object.assign({}, ex);
    o.bl=n(m.eyeBlinkRight, ex.blink||0); o.br=n(m.eyeBlinkLeft, ex.blink||0);   // mắt bên trái / bên phải màn hình
    o.sl=n(m.mouthSmileRight, ex.smile||0); o.sr=n(m.mouthSmileLeft, ex.smile||0);
    o.gx=Math.max(-1, Math.min(1, n(m.eyeLookOutLeft, 0)-n(m.eyeLookOutRight, 0)));   // nhìn sang phải màn hình: dương
    o.gy=Math.max(-1, Math.min(1, (n(m.eyeLookDownLeft, 0)+n(m.eyeLookDownRight, 0)-n(m.eyeLookUpLeft, 0)-n(m.eyeLookUpRight, 0))/2));
    o.bi=n(ex.browInnerUp, 0); o.bol=n(m.browOuterUpRight, 0); o.bor=n(m.browOuterUpLeft, 0); o.pk=n(ex.mouthPucker, 0); o.puff=n(ex.cheekPuff, 0);
    return o; },
  brows(ctx, y, gap, ex, col){ ctx.strokeStyle=col; ctx.lineWidth=0.026;
    [[-gap, ex.bol], [gap, ex.bor]].forEach(([x, o])=>{ const up=0.05*Math.max(ex.bi, o), k=Math.sign(x); ctx.beginPath(); ctx.moveTo(x-k*0.06, y-0.02*o-up); ctx.quadraticCurveTo(x, y-0.04-up-0.02*ex.bi, x+k*0.06, y+0.01-up*0.6); ctx.stroke(); }); },
  ell(ctx, x, y, rx, ry, fill){ ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI*2); ctx.fillStyle=fill; ctx.fill(); },
  eyes(ctx, y, gap, ex, col){
    [[-gap, ex.bl], [gap, ex.br]].forEach(([x, b])=>{ const open=Math.max(0, 1-b*1.15), px=x+0.022*ex.gx, py=y+0.025*ex.gy*open;   // từng mắt nhắm riêng, con ngươi nhìn theo bé
      if(open<0.18){ ctx.strokeStyle=col; ctx.lineWidth=0.028; ctx.beginPath(); ctx.arc(x, y-0.02, 0.055, 0.15*Math.PI, 0.85*Math.PI); ctx.stroke(); return; }   // nhắm: một vòng cung
      this.ell(ctx, px, py, 0.055, 0.075*open, col);
      this.ell(ctx, px+0.018, py-0.03*open, 0.016, 0.02*open, '#fff');
    });
  },
  mouth(ctx, y, ex, w){
    const m=ex.mouth, s=ex.smile;
    if(m<=0.12 && ex.pk>0.5){ ctx.strokeStyle='#5a2a35'; ctx.lineWidth=0.026; ctx.beginPath(); ctx.ellipse(0, y+0.01, w*0.35, w*0.42, 0, 0, Math.PI*2); ctx.stroke(); return; }   // chu môi
    if(m>0.12){ const h=0.03+0.16*m;   // há miệng: hình bầu dục tối, có lưỡi
      ctx.beginPath(); ctx.ellipse(0, y+h*0.5, w*(0.9-0.25*m), h, 0, 0, Math.PI*2); ctx.fillStyle='#5a2a35'; ctx.fill();
      ctx.save(); ctx.clip(); this.ell(ctx, 0, y+h*1.25, w*0.6, h*0.6, '#ff8fa3'); ctx.restore(); return; }
    ctx.strokeStyle='#5a2a35'; ctx.lineWidth=0.026; const ul=0.025+0.07*(typeof ex.sl==='number' ? ex.sl : s), ur=0.025+0.07*(typeof ex.sr==='number' ? ex.sr : s);   // khép: miệng chữ W, mỗi khoé cười riêng
    ctx.beginPath(); ctx.moveTo(-w, y-ul*0.6); ctx.quadraticCurveTo(-w*0.5, y+ul, 0, y); ctx.quadraticCurveTo(w*0.5, y+ur, w, y-ur*0.6); ctx.stroke();
  },
  animal(ctx, id, ex){
    const cat=id==='mask-cat', fur=cat ? '#f4a259' : '#a8754d', dark=cat ? '#d9823b' : '#8a5a36', inner=cat ? '#ffc2cf' : '#e9b99a', muz=cat ? '#fff4e6' : '#e8cba8';
    // tai
    if(cat){ [-1, 1].forEach(k=>{ ctx.beginPath(); ctx.moveTo(k*0.42, -0.2); ctx.lineTo(k*0.36, -0.58); ctx.lineTo(k*0.1, -0.38); ctx.closePath(); ctx.fillStyle=fur; ctx.fill();
      ctx.beginPath(); ctx.moveTo(k*0.36, -0.26); ctx.lineTo(k*0.33, -0.48); ctx.lineTo(k*0.17, -0.36); ctx.closePath(); ctx.fillStyle=inner; ctx.fill(); }); }
    else [-1, 1].forEach(k=>{ this.ell(ctx, k*0.34, -0.36, 0.15, 0.15, fur); this.ell(ctx, k*0.34, -0.36, 0.085, 0.085, inner); });
    // đầu
    ctx.beginPath(); ctx.ellipse(0, 0, 0.5, 0.46, 0, 0, Math.PI*2); ctx.fillStyle=fur; ctx.fill(); ctx.strokeStyle=dark; ctx.lineWidth=0.018; ctx.stroke();
    if(cat){ ctx.strokeStyle=dark; ctx.lineWidth=0.03; [[-0.06,-0.42,-0.04,-0.3],[0.06,-0.42,0.04,-0.3],[0,-0.44,0,-0.31]].forEach(([a,b,c,d])=>{ ctx.beginPath(); ctx.moveTo(a,b); ctx.lineTo(c,d); ctx.stroke(); }); }   // vằn trán
    this.ell(ctx, -0.3, 0.12, 0.09, 0.055, 'rgba(255,120,140,.35)'); this.ell(ctx, 0.3, 0.12, 0.09, 0.055, 'rgba(255,120,140,.35)');   // má hồng
    this.ell(ctx, 0, 0.16, 0.25, 0.19, muz);   // mõm
    this.eyes(ctx, -0.07, 0.19, ex, '#2d2433'); this.brows(ctx, -0.17, 0.19, ex, dark);
    ctx.beginPath(); ctx.moveTo(-0.05, 0.06); ctx.lineTo(0.05, 0.06); ctx.lineTo(0, 0.11); ctx.closePath(); ctx.fillStyle=cat ? '#ff7a95' : '#4a3226'; ctx.fill();   // mũi
    this.mouth(ctx, 0.15, ex, 0.09);
    if(cat){ ctx.strokeStyle='rgba(90,60,40,.55)'; ctx.lineWidth=0.012; [-1, 1].forEach(k=>[0.1, 0.15].forEach((y, j)=>{ ctx.beginPath(); ctx.moveTo(k*0.16, y); ctx.lineTo(k*0.42, y-0.04+j*0.06); ctx.stroke(); })); }   // râu
  },
  robot(ctx, ex){
    const t=performance.now()/1000;
    ctx.strokeStyle='#7d8ea3'; ctx.lineWidth=0.025; ctx.beginPath(); ctx.moveTo(0, -0.44); ctx.lineTo(0, -0.58); ctx.stroke();
    this.ell(ctx, 0, -0.6, 0.05, 0.05, (Math.sin(t*4)>0) ? '#ff6b8b' : '#ffb3c2');   // ăng-ten nhấp nháy
    [-1, 1].forEach(k=>{ ctx.fillStyle='#9fb2c6'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(k*0.5-0.06, -0.12, 0.12, 0.22, 0.04) : ctx.rect(k*0.5-0.06, -0.12, 0.12, 0.22); ctx.fill(); });   // tai
    ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(-0.46, -0.44, 0.92, 0.86, 0.16); else ctx.rect(-0.46, -0.44, 0.92, 0.86);
    ctx.fillStyle='#c9d6e3'; ctx.fill(); ctx.strokeStyle='#7d8ea3'; ctx.lineWidth=0.02; ctx.stroke();
    ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(-0.36, -0.3, 0.72, 0.36, 0.08); else ctx.rect(-0.36, -0.3, 0.72, 0.36); ctx.fillStyle='#2f3d52'; ctx.fill();   // màn mặt
    [[-0.16, ex.bl], [0.16, ex.br]].forEach(([x, bk])=>{ const open=Math.max(0.08, 1-bk*1.15), px=x+0.03*ex.gx, py=0.03*ex.gy; ctx.fillStyle='#5ff0ff'; ctx.shadowColor='#5ff0ff'; ctx.shadowBlur=0.05; ctx.fillRect(px-0.07, py-0.12-0.06*open, 0.14, 0.12*open); ctx.shadowBlur=0; });   // mắt đèn: từng mắt riêng, nhìn theo bé
    const m=ex.mouth, s=ex.smile, n=7;
    for(let i=0;i<n;i++){ const x=-0.24+i*0.08, k=(i-(n-1)/2)/((n-1)/2), lift=s*0.06*k*k, h=0.03+0.13*m*(1-Math.abs(k)*0.5);   // miệng đèn: há thì cao, cười thì hai bên cong lên
      ctx.fillStyle=m>0.12 ? '#ffd84d' : '#8fe3a0'; ctx.fillRect(x-0.028, 0.22-lift-h/2, 0.056, h); }
  },
  /* ảnh nhỏ cho khay (vẽ một lần) */
  thumb(id){ const c=document.createElement('canvas'); c.width=c.height=256; const x=c.getContext('2d'); if(this.half(id)){ x.fillStyle='#ffe3d0'; x.beginPath(); x.ellipse(128, 140, 80, 98, 0, 0, Math.PI*2); x.fill(); this.draw(x, id, 128, 112, 220, 0, 1, {}); return c; }   // nửa mặt nạ: vẽ trên mặt tròn nhạt để thấy lỗ mắt
    this.draw(x, id, 128, 140, 190, 0, 1, {mouth:0, blink:0, smile:0.6}); return c; }
};
if(typeof STUDIO_DRAWN==='object') STUDIO_MASKS.forEach(m=>{ STUDIO_DRAWN[m.id]=()=>StudioMask.thumb(m.id); });
