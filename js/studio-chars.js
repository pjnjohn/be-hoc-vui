'use strict';
/* =========================================================
   🎬 STUDIO – bạn nhảy vẽ bằng code, có bộ phận cử động (bản thử: công chúa).
   Tô bóng kiểu 3D bằng chuyển màu + điểm sáng; mỗi bộ phận (thân, váy, hai tay, đầu, tóc, mắt, miệng) xoay riêng
   nên nhân vật chớp mắt, vẫy tay, nghiêng đầu, cười và đung đưa theo nhịp nhạc.
   STUDIO_CHARS[id].draw(ctx, h, t, beat): vẽ nhân vật cao h px, chân ở (0,0), thân hướng lên (y âm).
   ========================================================= */
const STUDIO_CHARS = (()=>{
  const TAU=Math.PI*2;
  const lin=(c,x0,y0,x1,y1,stops)=>{ const g=c.createLinearGradient(x0,y0,x1,y1); stops.forEach(([o,col])=>g.addColorStop(o,col)); return g; };
  const rad=(c,x,y,r0,x1,y1,r1,stops)=>{ const g=c.createRadialGradient(x,y,r0,x1,y1,r1); stops.forEach(([o,col])=>g.addColorStop(o,col)); return g; };
  const ell=(c,x,y,rx,ry,rot=0)=>{ c.beginPath(); c.ellipse(x,y,Math.max(0.1,rx),Math.max(0.1,ry),rot,0,TAU); };
  // chuyển động theo thời gian t (giây) và độ dài nhịp b (giây)
  function motion(t, b){
    const ph=((t%b)+b)%b/b, beat=Math.sin(TAU*t/b), half=Math.sin(Math.PI*t/b);
    const blinkT=t%3.4, blink=blinkT<0.14 ? 1-Math.abs(blinkT-0.07)/0.07 : 0;
    return { bob:-Math.abs(Math.sin(Math.PI*ph)), sway:0.07*half, head:-0.10*half+0.04*beat,
      armR:0.2-0.95*Math.max(0, Math.sin(TAU*t/(b*4))), waveOn:Math.max(0, Math.sin(TAU*t/(b*4))), wave:0.3*Math.sin(TAU*t/(b*0.5)), armL:0.22+0.1*beat,
      blink, mouth:0.35+0.65*Math.abs(half), skirt:Math.sin(TAU*t/b+0.6), hair:Math.sin(TAU*t/b+1.2) };
  }
  // đôi mắt to long lanh: lòng trắng, tròng chuyển màu, con ngươi, 2 đốm sáng; chớp mắt theo blink (0..1)
  function eyes(c,u,ey,blink,Q,sp=0.05,k=1){
    const op=1-blink;
    for(const s of [-1,1]){ const ex=s*sp*u;
      if(op<0.15){ c.strokeStyle='#4a3030'; c.lineWidth=0.008*u*k; c.lineCap='round'; c.beginPath(); c.moveTo(ex-0.03*u*k,ey); c.quadraticCurveTo(ex,ey+0.014*u*k,ex+0.03*u*k,ey); c.stroke(); continue; }
      c.fillStyle='#fff'; ell(c,ex,ey,0.032*u*k,0.04*u*k*op); c.fill();
      c.fillStyle=rad(c,ex,ey-0.01*u*k,0.004*u*k,ex,ey,0.03*u*k,[[0,Q.eye0||'#9cd0ff'],[0.5,Q.eye],[1,Q.eye2]]); ell(c,ex,ey+0.004*u*k,0.024*u*k,0.03*u*k*op); c.fill();
      c.fillStyle='#14182a'; ell(c,ex,ey+0.006*u*k,0.012*u*k,0.015*u*k*op); c.fill();
      c.fillStyle='#fff'; ell(c,ex-0.009*u*k,ey-0.008*u*k*op,0.007*u*k,0.008*u*k*op); c.fill(); ell(c,ex+0.008*u*k,ey+0.012*u*k*op,0.0035*u*k,0.004*u*k*op); c.fill();
      c.strokeStyle='#3b2626'; c.lineWidth=0.006*u*k; c.beginPath(); c.ellipse(ex,ey,0.033*u*k,0.041*u*k*op,0,Math.PI*1.08,Math.PI*1.92); c.stroke();
      if(Q.lash) for(let j=0;j<3;j++){ const an=Math.PI*(1.15+j*0.12); c.beginPath(); c.moveTo(ex+s*Math.cos(an)*-0.03*u*k,ey+Math.sin(an)*0.04*u*k*op); c.lineTo(ex+s*Math.cos(an)*-0.045*u*k,ey+Math.sin(an)*0.05*u*k*op-0.006*u*k); c.stroke(); }
      if(Q.brow){ c.strokeStyle=Q.brow; c.lineWidth=0.007*u*k; c.beginPath(); c.moveTo(ex-0.03*u*k,ey-0.06*u*k); c.quadraticCurveTo(ex,ey-0.072*u*k,ex+0.03*u*k,ey-0.062*u*k); c.stroke(); } }
  }
  const cheeks=(c,u,x,y,r)=>{ for(const s of [-1,1]){ c.save(); c.translate(s*x,y); c.fillStyle=rad(c,0,0,0,0,0,r,[[0,'rgba(255,120,140,.45)'],[1,'rgba(255,120,140,0)']]); ell(c,0,0,r,r*0.7); c.fill(); c.restore(); } };
  const shadow=(c,u,w)=>{ c.fillStyle=rad(c,0,0,0.01*u,0,0,w*u,[[0,'rgba(60,30,70,.28)'],[1,'rgba(60,30,70,0)']]); ell(c,0,-0.005*u,w*u,0.035*u); c.fill(); };
  /* ---------- công chúa ---------- */
  const P={skin:'#ffd9c4', skin2:'#f0b493', skinD:'#d98f72', hair:'#f7cf6a', hair2:'#d9982f', hairD:'#a8661c',
    dress:'#f7a9c9', dress2:'#e36f9f', dressD:'#b9447a', gold:'#ffd75a', gold2:'#c98a12', eye:'#4b8fe0', eye2:'#1f4f9a'};
  function arm(c, u, side, ang, wave, Q){
    Q=Q||{skin:P.skin,skin2:P.skin2,sl:['#ffe1ee',P.dress,P.dress2],seam:'rgba(185,68,122,.35)'};
    // vai ở (side*0.13u, -0.70u); cánh tay trên + cẳng tay + bàn tay, tô bóng
    c.save(); c.translate(side*0.135*u, -0.705*u); c.rotate(side*ang);
    c.fillStyle=lin(c,-0.04*u,0,0.04*u,0,[[0,Q.skin2],[0.45,Q.skin],[1,Q.skin2]]);
    c.beginPath(); c.moveTo(-0.03*u,0); c.quadraticCurveTo(-0.036*u,0.09*u,-0.025*u,0.155*u); c.lineTo(0.025*u,0.155*u); c.quadraticCurveTo(0.036*u,0.09*u,0.03*u,0); c.closePath(); c.fill();
    c.translate(0,0.15*u); ell(c,0,0,0.025*u,0.025*u); c.fill(); c.rotate(side*wave);
    c.beginPath(); c.moveTo(-0.025*u,0); c.lineTo(-0.02*u,0.12*u); c.lineTo(0.02*u,0.12*u); c.lineTo(0.025*u,0); c.closePath(); c.fill();
    c.fillStyle=rad(c,-0.01*u,0.135*u,0.004*u,0,0.14*u,0.032*u,[[0,Q.skin],[1,Q.skin2]]); ell(c,0,0.145*u,0.028*u,0.033*u); c.fill();
    c.strokeStyle='rgba(217,143,114,.6)'; c.lineWidth=0.004*u; c.beginPath(); c.moveTo(-0.012*u,0.155*u); c.lineTo(-0.012*u,0.17*u); c.moveTo(0,0.158*u); c.lineTo(0,0.175*u); c.moveTo(0.012*u,0.155*u); c.lineTo(0.012*u,0.17*u); c.stroke();
    // tay áo phồng
    c.restore(); c.save(); c.translate(side*0.135*u, -0.705*u); c.rotate(side*ang*0.5);
    c.fillStyle=rad(c,-0.02*u,-0.02*u,0.01*u,0,0,0.085*u,[[0,Q.sl[0]],[0.55,Q.sl[1]],[1,Q.sl[2]]]); ell(c,side*0.01*u,0.02*u,0.075*u,0.065*u); c.fill();
    c.strokeStyle=Q.seam; c.lineWidth=0.006*u; for(let i=-1;i<=1;i++){ c.beginPath(); c.moveTo(side*0.01*u+i*0.03*u,-0.03*u); c.quadraticCurveTo(side*0.01*u+i*0.04*u,0.02*u,side*0.01*u+i*0.03*u,0.07*u); c.stroke(); }
    c.restore();
  }
  function princess(c, h, t, b){
    const u=h/1.17, m=motion(t,b);
    c.save();
    // bóng dưới chân
    c.fillStyle=rad(c,0,0,0.01*u,0,0,0.2*u,[[0,'rgba(60,30,70,.28)'],[1,'rgba(60,30,70,0)']]); ell(c,0,-0.005*u,0.2*u,0.035*u); c.fill();
    c.translate(0, m.bob*0.035*u); c.rotate(m.sway*0.4);
    // tóc sau (dài, đung đưa) – vẽ trước thân để không đè lên tay áo
    { c.save(); c.translate(0,-0.79*u); c.rotate(m.head); const hy=-0.15*u, hs=m.hair*0.014*u;
      c.fillStyle=lin(c,0,hy-0.15*u,0,0.2*u,[[0,P.hair],[0.55,P.hair2],[1,P.hairD]]);
      c.beginPath(); c.moveTo(-0.15*u,hy); c.bezierCurveTo(-0.2*u,hy+0.12*u,-0.18*u+hs,0.12*u,-0.11*u+hs,0.2*u); c.quadraticCurveTo(0,0.15*u,0.11*u+hs,0.2*u); c.bezierCurveTo(0.18*u+hs,0.12*u,0.2*u,hy+0.12*u,0.15*u,hy); c.closePath(); c.fill();
      c.strokeStyle='rgba(255,245,200,.35)'; c.lineWidth=0.006*u; for(let i=-2;i<=2;i++){ c.beginPath(); c.moveTo(i*0.05*u,hy+0.02*u); c.quadraticCurveTo(i*0.07*u+hs,0.05*u,i*0.06*u+hs,0.18*u); c.stroke(); }
      c.restore(); }
    // váy xoè: mép váy gợn theo nhịp
    const hem=-0.02*u, top=-0.56*u, sk=m.skirt*0.025*u;
    c.fillStyle=lin(c,-0.25*u,0,0.25*u,0,[[0,P.dressD],[0.25,P.dress2],[0.5,P.dress],[0.75,P.dress2],[1,P.dressD]]);
    c.beginPath(); c.moveTo(-0.08*u,top); c.bezierCurveTo(-0.16*u,-0.36*u,-0.26*u-sk,-0.16*u,-0.27*u-sk,hem);
    for(let i=0;i<=8;i++){ const x=-0.27*u-sk+i*(0.54*u+2*sk)/8; c.quadraticCurveTo(x-0.034*u, hem+(i%2?0.022:-0.004)*u, x, hem); }
    c.bezierCurveTo(0.26*u+sk,-0.16*u,0.16*u,-0.36*u,0.08*u,top); c.closePath(); c.fill();
    // nếp váy + ánh sáng
    c.strokeStyle='rgba(150,40,95,.28)'; c.lineWidth=0.007*u;
    for(let i=-3;i<=3;i++){ c.beginPath(); c.moveTo(i*0.018*u,top+0.04*u); c.quadraticCurveTo(i*0.05*u+sk*0.4,-0.25*u,i*0.075*u+sk*0.6,hem); c.stroke(); }
    c.fillStyle='rgba(255,255,255,.28)'; c.beginPath(); c.moveTo(-0.05*u,top+0.05*u); c.quadraticCurveTo(-0.14*u,-0.3*u,-0.17*u,-0.06*u); c.quadraticCurveTo(-0.12*u,-0.28*u,-0.03*u,top+0.06*u); c.fill();
    // viền ren vàng mép váy
    c.strokeStyle=P.gold; c.lineWidth=0.012*u; c.beginPath(); c.moveTo(-0.265*u-sk,hem-0.012*u); c.quadraticCurveTo(0,hem+0.01*u,0.265*u+sk,hem-0.012*u); c.stroke();
    // tay trái (sau) rồi thân áo
    arm(c,u,-1,m.armL,0.15);
    c.fillStyle=lin(c,-0.1*u,0,0.1*u,0,[[0,P.dress2],[0.5,P.dress],[1,P.dress2]]);
    c.beginPath(); c.moveTo(-0.12*u,-0.72*u); c.quadraticCurveTo(-0.13*u,-0.6*u,-0.08*u,-0.54*u); c.lineTo(0.08*u,-0.54*u); c.quadraticCurveTo(0.13*u,-0.6*u,0.12*u,-0.72*u); c.quadraticCurveTo(0,-0.69*u,-0.12*u,-0.72*u); c.fill();
    c.fillStyle=P.gold; for(let i=0;i<3;i++){ ell(c,0,-0.685*u+i*0.045*u,0.009*u,0.009*u); c.fill(); }
    // cổ
    c.fillStyle=lin(c,0,-0.78*u,0,-0.7*u,[[0,P.skin2],[1,P.skin]]); c.fillRect(-0.03*u,-0.79*u,0.06*u,0.08*u);
    // đầu (nghiêng theo nhịp)
    c.save(); c.translate(0,-0.79*u); c.rotate(m.head);
    const hy=-0.15*u;
    // mặt
    c.fillStyle=rad(c,-0.04*u,hy-0.04*u,0.02*u,0,hy,0.16*u,[[0,'#fff0e6'],[0.55,P.skin],[1,P.skin2]]); ell(c,0,hy,0.125*u,0.14*u); c.fill();
    // tai
    c.fillStyle=P.skin2; ell(c,-0.123*u,hy+0.01*u,0.018*u,0.03*u); c.fill(); ell(c,0.123*u,hy+0.01*u,0.018*u,0.03*u); c.fill();
    // má hồng
    c.fillStyle=rad(c,0,0,0,0,0,0.04*u,[[0,'rgba(255,120,140,.45)'],[1,'rgba(255,120,140,0)']]);
    c.save(); c.translate(-0.07*u,hy+0.05*u); ell(c,0,0,0.04*u,0.028*u); c.fill(); c.restore();
    c.save(); c.translate(0.07*u,hy+0.05*u); ell(c,0,0,0.04*u,0.028*u); c.fill(); c.restore();
    eyes(c,u,hy+0.005*u,m.blink,{eye:P.eye,eye2:P.eye2,brow:P.hairD,lash:true});
    // mũi
    c.strokeStyle=P.skinD; c.lineWidth=0.005*u; c.beginPath(); c.moveTo(-0.006*u,hy+0.05*u); c.quadraticCurveTo(0,hy+0.058*u,0.007*u,hy+0.05*u); c.stroke();
    // miệng cười (mở theo nhịp)
    const mo=m.mouth*0.022*u;
    c.fillStyle='#c23b5a'; c.beginPath(); c.moveTo(-0.034*u,hy+0.082*u); c.quadraticCurveTo(0,hy+0.09*u+mo,0.034*u,hy+0.082*u); c.quadraticCurveTo(0,hy+0.09*u,-0.034*u,hy+0.082*u); c.fill();
    if(mo>0.008*u){ c.fillStyle='#ff8fa6'; ell(c,0,hy+0.086*u+mo*0.6,0.014*u,mo*0.3); c.fill(); }
    // tóc trước: mái + highlight
    c.fillStyle=lin(c,-0.12*u,hy-0.16*u,0.12*u,hy,[[0,P.hair2],[0.45,P.hair],[1,P.hair2]]);
    c.beginPath(); c.moveTo(-0.14*u,hy+0.03*u); c.bezierCurveTo(-0.16*u,hy-0.13*u,-0.06*u,hy-0.19*u,0.01*u,hy-0.18*u); c.bezierCurveTo(0.1*u,hy-0.18*u,0.17*u,hy-0.11*u,0.14*u,hy+0.03*u);
    c.quadraticCurveTo(0.11*u,hy-0.06*u,0.04*u,hy-0.075*u); c.quadraticCurveTo(0.0*u,hy-0.04*u,-0.05*u,hy-0.08*u); c.quadraticCurveTo(-0.11*u,hy-0.05*u,-0.14*u,hy+0.03*u); c.fill();
    c.strokeStyle='rgba(255,250,215,.75)'; c.lineWidth=0.012*u; c.lineCap='round'; c.beginPath(); c.moveTo(-0.08*u,hy-0.14*u); c.quadraticCurveTo(-0.02*u,hy-0.17*u,0.05*u,hy-0.15*u); c.stroke();
    c.strokeStyle='rgba(168,102,28,.4)'; c.lineWidth=0.004*u; for(let i=-2;i<=2;i++){ c.beginPath(); c.moveTo(i*0.03*u,hy-0.17*u); c.quadraticCurveTo(i*0.05*u,hy-0.1*u,i*0.045*u,hy-0.07*u); c.stroke(); }
    // vương miện vàng có đá
    c.save(); c.translate(0,hy-0.165*u);
    c.fillStyle=lin(c,0,-0.06*u,0,0.01*u,[[0,'#fff3b0'],[0.4,P.gold],[1,P.gold2]]);
    c.beginPath(); c.moveTo(-0.07*u,0.01*u); c.lineTo(-0.075*u,-0.035*u); c.lineTo(-0.045*u,-0.012*u); c.lineTo(-0.022*u,-0.05*u); c.lineTo(0,-0.018*u); c.lineTo(0.022*u,-0.05*u); c.lineTo(0.045*u,-0.012*u); c.lineTo(0.075*u,-0.035*u); c.lineTo(0.07*u,0.01*u); c.closePath(); c.fill();
    c.strokeStyle='rgba(150,95,10,.6)'; c.lineWidth=0.003*u; c.stroke();
    for(const [x,col] of [[-0.04*u,'#e2304f'],[0,'#2fb6e8'],[0.04*u,'#e2304f']]){ c.fillStyle=rad(c,x-0.003*u,-0.006*u,0.001*u,x,-0.004*u,0.01*u,[[0,'#fff'],[0.3,col],[1,col]]); ell(c,x,-0.004*u,0.009*u,0.009*u); c.fill(); }
    c.restore();
    c.restore();   // đầu
    // tay phải (trước): lúc vẫy thì cẳng tay dựng lên và lắc qua lại
    arm(c,u,1,m.armR,0.15-m.waveOn*(2.3+m.wave));
    c.restore();
  }
  /* ---------- hoàng tử ---------- */
  const R={skin:'#ffd6bd', skin2:'#eeae8a', skinD:'#d08a6a', hair:'#8a5a34', hair2:'#5f3b1f', hairD:'#3e2512',
    coat:'#5b8fe0', coat2:'#3866b8', coatD:'#22427e', cape:'#d9443f', cape2:'#9e2626', pants:'#f3efe6', pants2:'#cfc6b3', boot:'#6b4226', boot2:'#3f2414', gold:'#ffd75a', gold2:'#c98a12'};
  function prince(c, h, t, b){
    const u=h/1.15, m=motion(t,b), step=Math.sin(TAU*t/b);
    c.save(); shadow(c,u,0.17);
    c.translate(0, m.bob*0.035*u); c.rotate(m.sway*0.4);
    // áo choàng đỏ phía sau, bay theo nhịp
    const cf=m.skirt*0.03*u;
    c.fillStyle=lin(c,-0.2*u,0,0.2*u,0,[[0,R.cape2],[0.5,R.cape],[1,R.cape2]]);
    c.beginPath(); c.moveTo(-0.12*u,-0.72*u); c.quadraticCurveTo(-0.22*u-cf,-0.4*u,-0.2*u-cf,-0.1*u); c.quadraticCurveTo(0,-0.06*u,0.2*u+cf,-0.1*u); c.quadraticCurveTo(0.22*u+cf,-0.4*u,0.12*u,-0.72*u); c.closePath(); c.fill();
    // chân: quần trắng + ủng nâu, nhún bước
    for(const s of [-1,1]){ const lift=Math.max(0,s*step)*0.03*u;
      c.fillStyle=lin(c,s*0.05*u-0.035*u,0,s*0.05*u+0.035*u,0,[[0,R.pants2],[0.5,R.pants],[1,R.pants2]]); c.fillRect(s*0.05*u-0.034*u,-0.36*u-lift,0.068*u,0.25*u);
      c.fillStyle=lin(c,0,-0.14*u,0,0,[[0,R.boot],[1,R.boot2]]); c.beginPath(); c.moveTo(s*0.05*u-0.038*u,-0.15*u-lift); c.lineTo(s*0.05*u+0.038*u,-0.15*u-lift); c.lineTo(s*0.05*u+0.04*u,-0.02*u-lift); c.quadraticCurveTo(s*0.05*u+s*0.07*u,-0.02*u-lift,s*0.05*u+s*0.07*u,0-lift); c.lineTo(s*0.05*u-s*0.04*u,0-lift); c.closePath(); c.fill(); }
    arm(c,u,-1,m.armL,0.15,{skin:R.skin,skin2:R.skin2,sl:['#9cc0f5',R.coat,R.coat2],seam:'rgba(34,66,126,.35)'});
    // áo khoác xanh có hàng khuy vàng và thắt lưng
    c.fillStyle=lin(c,-0.13*u,0,0.13*u,0,[[0,R.coatD],[0.25,R.coat2],[0.5,R.coat],[0.75,R.coat2],[1,R.coatD]]);
    c.beginPath(); c.moveTo(-0.12*u,-0.72*u); c.quadraticCurveTo(-0.14*u,-0.5*u,-0.13*u,-0.32*u); c.lineTo(0.13*u,-0.32*u); c.quadraticCurveTo(0.14*u,-0.5*u,0.12*u,-0.72*u); c.quadraticCurveTo(0,-0.69*u,-0.12*u,-0.72*u); c.fill();
    c.fillStyle='rgba(255,255,255,.18)'; c.beginPath(); c.moveTo(-0.08*u,-0.7*u); c.quadraticCurveTo(-0.11*u,-0.52*u,-0.1*u,-0.36*u); c.lineTo(-0.07*u,-0.36*u); c.quadraticCurveTo(-0.08*u,-0.52*u,-0.05*u,-0.7*u); c.fill();
    c.fillStyle=lin(c,0,-0.46*u,0,-0.42*u,[[0,'#7a4a24'],[1,'#4e2c12']]); c.fillRect(-0.135*u,-0.46*u,0.27*u,0.04*u);
    c.fillStyle=R.gold; c.fillRect(-0.022*u,-0.465*u,0.044*u,0.05*u); c.fillStyle=R.coatD; c.fillRect(-0.011*u,-0.452*u,0.022*u,0.024*u);
    c.fillStyle=R.gold; for(let i=0;i<3;i++){ ell(c,0,-0.67*u+i*0.06*u,0.01*u,0.01*u); c.fill(); }
    c.strokeStyle=R.gold; c.lineWidth=0.008*u; c.beginPath(); c.moveTo(-0.1*u,-0.715*u); c.quadraticCurveTo(0,-0.67*u,0.1*u,-0.715*u); c.stroke();
    c.fillStyle=lin(c,0,-0.78*u,0,-0.7*u,[[0,R.skin2],[1,R.skin]]); c.fillRect(-0.03*u,-0.79*u,0.06*u,0.08*u);
    // đầu
    c.save(); c.translate(0,-0.79*u); c.rotate(m.head); const hy=-0.15*u;
    c.fillStyle=R.hair2; ell(c,0,hy-0.02*u,0.135*u,0.14*u); c.fill();
    c.fillStyle=rad(c,-0.04*u,hy-0.04*u,0.02*u,0,hy,0.16*u,[[0,'#fff0e4'],[0.55,R.skin],[1,R.skin2]]); ell(c,0,hy,0.123*u,0.138*u); c.fill();
    c.fillStyle=R.skin2; ell(c,-0.122*u,hy+0.01*u,0.018*u,0.03*u); c.fill(); ell(c,0.122*u,hy+0.01*u,0.018*u,0.03*u); c.fill();
    cheeks(c,u,0.07*u,hy+0.05*u,0.035*u);
    eyes(c,u,hy+0.005*u,m.blink,{eye0:'#e8c08a',eye:'#9a6332',eye2:'#5a3415',brow:R.hairD});
    c.strokeStyle=R.skinD; c.lineWidth=0.005*u; c.beginPath(); c.moveTo(-0.006*u,hy+0.05*u); c.quadraticCurveTo(0,hy+0.058*u,0.007*u,hy+0.05*u); c.stroke();
    const mo=m.mouth*0.02*u; c.fillStyle='#b8455a'; c.beginPath(); c.moveTo(-0.034*u,hy+0.082*u); c.quadraticCurveTo(0,hy+0.09*u+mo,0.034*u,hy+0.082*u); c.quadraticCurveTo(0,hy+0.09*u,-0.034*u,hy+0.082*u); c.fill();
    // tóc ngắn vuốt lệch
    c.fillStyle=lin(c,-0.12*u,hy-0.16*u,0.12*u,hy,[[0,R.hair2],[0.45,R.hair],[1,R.hair2]]);
    c.beginPath(); c.moveTo(-0.135*u,hy+0.02*u); c.bezierCurveTo(-0.16*u,hy-0.14*u,-0.04*u,hy-0.2*u,0.04*u,hy-0.18*u); c.bezierCurveTo(0.13*u,hy-0.16*u,0.16*u,hy-0.08*u,0.135*u,hy+0.02*u);
    c.quadraticCurveTo(0.12*u,hy-0.06*u,0.08*u,hy-0.08*u); c.quadraticCurveTo(0.02*u,hy-0.1*u,-0.06*u,hy-0.06*u); c.quadraticCurveTo(-0.11*u,hy-0.04*u,-0.135*u,hy+0.02*u); c.fill();
    c.strokeStyle='rgba(255,230,190,.45)'; c.lineWidth=0.01*u; c.lineCap='round'; c.beginPath(); c.moveTo(-0.07*u,hy-0.14*u); c.quadraticCurveTo(0,hy-0.17*u,0.07*u,hy-0.14*u); c.stroke();
    // vương miện nhỏ
    c.save(); c.translate(0.01*u,hy-0.17*u); c.rotate(0.08);
    c.fillStyle=lin(c,0,-0.05*u,0,0.01*u,[[0,'#fff3b0'],[0.4,R.gold],[1,R.gold2]]);
    c.beginPath(); c.moveTo(-0.055*u,0.01*u); c.lineTo(-0.06*u,-0.03*u); c.lineTo(-0.03*u,-0.012*u); c.lineTo(0,-0.045*u); c.lineTo(0.03*u,-0.012*u); c.lineTo(0.06*u,-0.03*u); c.lineTo(0.055*u,0.01*u); c.closePath(); c.fill();
    c.fillStyle='#2fb6e8'; ell(c,0,-0.004*u,0.009*u,0.009*u); c.fill(); c.restore();
    c.restore();
    arm(c,u,1,m.armR,0.15-m.waveOn*(2.3+m.wave),{skin:R.skin,skin2:R.skin2,sl:['#9cc0f5',R.coat,R.coat2],seam:'rgba(34,66,126,.35)'});
    c.restore();
  }
  /* ---------- thú bông (gấu, mèo, cún, kỳ lân): chung một khung xương ---------- */
  /* ---- bản 277 (TN3): lông vẽ sẵn – thân và đầu vẽ MỘT LẦN vào canvas phụ (nét lông ngắn theo hướng, màu chuyển, viền sáng, mép lông),
     theo cỡ thật trên màn (u làm tròn 4 px); dựng trong requestIdleCallback, chưa xong thì tạm vẽ kiểu cũ. Mỗi khung chỉ drawImage.
     FUR.on=false: kiểu cũ "toy" (giữ lại tới khi chủ dự án chốt). ---- */
  const FUR={cache:new Map(), q:[], busy:false, calls:0, on:true, MAX:48};
  function furPaint(x, rx, ry, pad, F, smooth){ FUR.calls++;
    const cx=rx+pad, cy=ry+pad, L=Math.max(3, Math.min(rx, ry)*0.11); let seed=7; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
    const g=x.createRadialGradient(cx-rx*0.35, cy-ry*0.42, Math.max(rx, ry)*0.08, cx, cy, Math.max(rx, ry)); g.addColorStop(0, F[0]); g.addColorStop(0.62, F[1]); g.addColorStop(1, F[2]);
    x.fillStyle=g; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, TAU); x.fill();
    x.save(); x.clip(); x.lineCap='round';
    if(!smooth){ const n=Math.min(1600, Math.round(rx*ry/9));
      for(let i=0;i<n;i++){ const a=rnd()*TAU, k=Math.sqrt(rnd()), px=cx+Math.cos(a)*rx*k, py=cy+Math.sin(a)*ry*k, dir=Math.atan2(py-(cy-ry*1.1), (px-cx)*0.7), len=L*(0.6+rnd()*0.7), dark=rnd()<0.45;
        x.strokeStyle=dark ? F[2] : F[0]; x.globalAlpha=dark ? 0.2 : 0.32; x.lineWidth=Math.max(1, L*0.17); x.beginPath(); x.moveTo(px, py); x.lineTo(px+Math.cos(dir)*len, py+Math.sin(dir)*len); x.stroke(); }
      x.globalAlpha=1; }
    else { x.globalAlpha=0.12; x.fillStyle=F[0]; for(let i=0;i<14;i++){ const a=rnd()*TAU, k=Math.sqrt(rnd())*0.8; x.beginPath(); x.ellipse(cx+Math.cos(a)*rx*k, cy+Math.sin(a)*ry*k, L*(0.8+rnd()), L*(0.6+rnd()*0.6), 0, 0, TAU); x.fill(); } x.globalAlpha=1; }
    const s=x.createLinearGradient(0, cy, 0, cy+ry); s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(60,30,20,.18)'); x.fillStyle=s; x.fillRect(0, 0, cx*2, cy*2);
    x.restore();
    x.save(); x.strokeStyle='rgba(255,255,255,.55)'; x.lineCap='round'; x.lineWidth=Math.max(1.5, L*0.32); x.beginPath(); x.ellipse(cx, cy, rx-L*0.45, ry-L*0.45, 0, Math.PI*1.08, Math.PI*1.62); x.stroke(); x.restore();
    if(!smooth){ x.save(); x.strokeStyle=F[1]; x.lineWidth=Math.max(1, L*0.2); x.lineCap='round'; const m=Math.round((rx+ry)*0.4);
      for(let i=0;i<m;i++){ const a=i/m*TAU+rnd()*0.06, ex=cx+Math.cos(a)*rx*0.96, ey=cy+Math.sin(a)*ry*0.96, o=L*(0.3+rnd()*0.45); x.beginPath(); x.moveTo(ex, ey); x.lineTo(ex+Math.cos(a+0.25)*o, ey+Math.sin(a+0.25)*o); x.stroke(); }
      x.restore(); } }
  function furPump(){ if(FUR.busy || !FUR.q.length) return; FUR.busy=true; const run=()=>{ FUR.busy=false; const j=FUR.q.shift(); if(j){ const e=FUR.cache.get(j.key); if(e && !e.c){ const c=document.createElement('canvas'); c.width=Math.ceil(2*(j.rx+j.pad)); c.height=Math.ceil(2*(j.ry+j.pad));
        furPaint(c.getContext('2d'), j.rx, j.ry, j.pad, j.F, j.smooth); e.c=c; } } furPump(); };
    if(typeof requestIdleCallback==='function') requestIdleCallback(run, {timeout:250}); else setTimeout(run, 30); }
  // trả canvas đã vẽ sẵn (hoặc null rồi xếp hàng vẽ ở lúc rảnh)
  function furSprite(F, part, rx, ry, smooth){ if(!FUR.on || typeof document==='undefined') return null; const b=Math.max(4, Math.round(rx/2)*2), k=b/rx, key=F.join()+'|'+part+'|'+b+'|'+(smooth ? 1 : 0);
    let e=FUR.cache.get(key); if(e){ if(e.c){ FUR.cache.delete(key); FUR.cache.set(key, e); } return e.c ? {c:e.c, k} : null; }   // dùng gần đây: đưa về cuối hàng
    while(FUR.cache.size>=FUR.MAX){ const o=FUR.cache.keys().next().value, d=FUR.cache.get(o); if(d.c) d.c.width=0; FUR.cache.delete(o); }
    e={c:null}; FUR.cache.set(key, e); FUR.q.push({key, rx:b, ry:ry*k, pad:Math.ceil(b*0.12), F, smooth}); furPump(); return null; }
  function furDraw(c, F, part, x, y, rx, ry, smooth){ const s=furSprite(F, part, rx, ry, smooth); if(!s) return false; const p=s.c.width/2/s.k, q=s.c.height/2/s.k; c.drawImage(s.c, x-p, y-q, p*2, q*2); return true; }
  function plush(c, h, t, b, S){
    const u=h/(S.tall||1), m=motion(t,b), step=Math.sin(TAU*t/b), F=S.fur;
    const furG=(x,y,r)=>rad(c,x-r*0.35,y-r*0.4,r*0.1,x,y,r,[[0,F[0]],[0.6,F[1]],[1,F[2]]]);
    /* bản 271 (TN2): móc cho con vật – limb/feet (màu tay chân), hop (nhún bật), neck (cổ dài), arm (cánh), snout (mỏ, vòi), noMuzzle, eyeY */
    const mk=Q=>(x,y,r)=>rad(c,x-r*0.35,y-r*0.4,r*0.1,x,y,r,[[0,Q[0]],[0.6,Q[1]],[1,Q[2]]]), limbG=S.limb ? mk(S.limb) : furG, feetG=S.feet ? mk(S.feet) : limbG;
    c.save(); shadow(c,u,0.2);
    c.translate(0, m.bob*0.04*u*(S.hop||1)); c.rotate(m.sway*0.5);
    if(S.tail) S.tail(c,u,m,furG);
    // bàn chân nhún bước
    for(const s of [-1,1]){ const lift=Math.max(0,s*step)*0.035*u; c.fillStyle=feetG(s*0.09*u,-0.05*u-lift,0.08*u); ell(c,s*0.09*u,-0.05*u-lift,0.075*u,0.055*u); c.fill();
      if(S.pad){ c.fillStyle=S.pad; ell(c,s*0.09*u,-0.04*u-lift,0.04*u,0.028*u); c.fill(); } }
    // tay trái
    const armDraw=(side,ang)=>{ if(S.arm) return S.arm(c,u,side,ang,m,t,b); c.save(); c.translate(side*0.15*u,-0.38*u); c.rotate(side*ang); c.fillStyle=limbG(0,0.06*u,0.09*u);
      c.beginPath(); c.moveTo(-0.042*u,0); c.quadraticCurveTo(-0.05*u,0.1*u,-0.03*u,0.15*u); c.quadraticCurveTo(0,0.19*u,0.03*u,0.15*u); c.quadraticCurveTo(0.05*u,0.1*u,0.042*u,0); c.closePath(); c.fill();
      if(S.pad){ c.fillStyle=S.pad; ell(c,0,0.145*u,0.024*u,0.02*u); c.fill(); } c.restore(); };
    armDraw(-1,-0.32-0.15*Math.sin(TAU*t/b));
    // thân + bụng
    if(!furDraw(c, F, 'b', 0, -0.27*u, 0.17*u, 0.2*u, S.smooth)){ c.fillStyle=furG(0,-0.28*u,0.22*u); ell(c,0,-0.27*u,0.17*u,0.2*u); c.fill(); }   // bản 277: lông vẽ sẵn
    c.fillStyle=rad(c,-0.02*u,-0.27*u,0.01*u,0,-0.24*u,0.12*u,[[0,'#fff'],[0.3,S.belly],[1,S.belly2||S.belly]]); ell(c,0,-0.24*u,0.1*u,0.12*u); c.fill();
    if(S.body) S.body(c,u,m);
    // đầu (cổ dài: đầu đứng cao hơn và lắc theo nhịp)
    const nk=S.neck||0, lean=nk ? Math.sin(TAU*t/(b*2))*0.08 : 0; if(nk && S.neckDraw) S.neckDraw(c,u,m,furG,lean);
    c.save(); c.translate(lean*u,-(0.44+nk)*u); c.rotate(m.head*1.2); const hy=-0.2*u;
    if(S.earsBack) S.earsBack(c,u,hy,m,furG);
    if(!furDraw(c, F, 'h', 0, hy, 0.24*u, 0.21*u, S.smooth)){ c.fillStyle=furG(0,hy,0.27*u); ell(c,0,hy,0.24*u,0.21*u); c.fill(); }
    if(S.headTop) S.headTop(c,u,hy,m,furG);
    if(S.snout){ if(S.earsFront) S.earsFront(c,u,hy,m,furG); eyes(c,u,hy+(S.eyeY||-0.01)*u,m.blink,S.eyes,0.095,S.eyeK||1.15); S.snout(c,u,hy,m,furG,t,b); c.restore(); armDraw(1, -0.32-m.waveOn*(2.3+m.wave)); c.restore(); return; }
    // mõm sáng màu
    c.fillStyle=rad(c,-0.01*u,hy+0.06*u,0.005*u,0,hy+0.07*u,0.1*u,[[0,'#fff'],[0.45,S.muzzle],[1,S.muzzle2||S.muzzle]]); ell(c,0,hy+0.075*u,0.095*u,0.07*u); c.fill();
    cheeks(c,u,0.14*u,hy+0.06*u,0.045*u);
    eyes(c,u,hy-0.01*u,m.blink,S.eyes,0.095,S.eyeK||1.15);
    // mũi bóng
    c.fillStyle=rad(c,-0.008*u,hy+0.04*u,0.002*u,0,hy+0.05*u,0.03*u,[[0,'#9a7a8a'],[0.35,S.nose||'#3a2a2a'],[1,S.nose||'#3a2a2a']]); c.beginPath(); c.moveTo(-0.028*u,hy+0.04*u); c.quadraticCurveTo(0,hy+0.03*u,0.028*u,hy+0.04*u); c.quadraticCurveTo(0.02*u,hy+0.07*u,0,hy+0.072*u); c.quadraticCurveTo(-0.02*u,hy+0.07*u,-0.028*u,hy+0.04*u); c.fill();
    // miệng cười, mở theo nhịp
    const mo=m.mouth*0.03*u; c.strokeStyle='#4a2f2f'; c.lineWidth=0.007*u; c.lineCap='round';
    c.beginPath(); c.moveTo(0,hy+0.072*u); c.lineTo(0,hy+0.09*u); c.moveTo(-0.04*u,hy+0.088*u); c.quadraticCurveTo(-0.02*u,hy+0.105*u,0,hy+0.09*u); c.quadraticCurveTo(0.02*u,hy+0.105*u,0.04*u,hy+0.088*u); c.stroke();
    if(S.tongue){ c.fillStyle='#ff7f96'; c.beginPath(); c.moveTo(-0.022*u,hy+0.098*u); c.quadraticCurveTo(0,hy+0.105*u+mo,0.022*u,hy+0.098*u); c.closePath(); c.fill(); ell(c,0,hy+0.1*u+mo*0.6,0.02*u,0.012*u+mo*0.5); c.fill(); }
    if(S.whiskers){ c.strokeStyle='rgba(90,70,70,.55)'; c.lineWidth=0.004*u; for(const s of [-1,1]) for(let j=0;j<3;j++){ c.beginPath(); c.moveTo(s*0.08*u,hy+0.07*u+j*0.012*u); c.lineTo(s*0.2*u,hy+0.05*u+j*0.025*u); c.stroke(); } }
    if(S.face) S.face(c,u,hy,m);
    if(S.earsFront) S.earsFront(c,u,hy,m,furG);
    c.restore();
    // tay phải vẫy
    armDraw(1, -0.32-m.waveOn*(2.3+m.wave));
    c.restore();
  }
  const roundEars=(col)=>(c,u,hy,m,furG)=>{ for(const s of [-1,1]){ c.fillStyle=furG(s*0.17*u,hy-0.15*u,0.08*u); ell(c,s*0.17*u,hy-0.15*u,0.07*u,0.07*u); c.fill(); c.fillStyle=col; ell(c,s*0.17*u,hy-0.145*u,0.04*u,0.04*u); c.fill(); } };
  const pointEars=(col)=>(c,u,hy,m,furG)=>{ for(const s of [-1,1]){ const tw=s*m.hair*0.04; c.save(); c.translate(s*0.15*u,hy-0.12*u); c.rotate(s*0.25+tw);
      c.fillStyle=furG(0,-0.06*u,0.1*u); c.beginPath(); c.moveTo(-0.07*u,0.03*u); c.quadraticCurveTo(-0.03*u,-0.12*u,0,-0.15*u); c.quadraticCurveTo(0.03*u,-0.12*u,0.07*u,0.03*u); c.closePath(); c.fill();
      c.fillStyle=col; c.beginPath(); c.moveTo(-0.035*u,0.01*u); c.quadraticCurveTo(-0.015*u,-0.08*u,0,-0.105*u); c.quadraticCurveTo(0.015*u,-0.08*u,0.035*u,0.01*u); c.closePath(); c.fill(); c.restore(); } };
  const TEDDY={fur:['#e9c08f','#c48a52','#8e5a2c'], belly:'#f3d9b4', belly2:'#e2bb8a', muzzle:'#f4dcb8', muzzle2:'#dcb487', pad:'#f1d2a8', nose:'#4a2e22',
    eyes:{eye0:'#a07a5a',eye:'#5a3a22',eye2:'#2a1a10'}, earsBack:roundEars('#f0c9a0'),
    body:(c,u)=>{ c.fillStyle='#e2507a'; c.beginPath(); c.moveTo(-0.075*u,-0.44*u); c.lineTo(-0.012*u,-0.415*u); c.lineTo(-0.075*u,-0.39*u); c.closePath(); c.moveTo(0.075*u,-0.44*u); c.lineTo(0.012*u,-0.415*u); c.lineTo(0.075*u,-0.39*u); c.closePath(); c.fill(); c.fillStyle='#c23b62'; ell(c,0,-0.415*u,0.018*u,0.018*u); c.fill(); }};
  const KITTEN={fur:['#ffe6c4','#f6b26b','#d9823a'], belly:'#fff4e4', muzzle:'#fff6ea', pad:'#ffb3c1', nose:'#f07a92', whiskers:true,
    eyes:{eye0:'#d6f5a8',eye:'#5fb84a',eye2:'#2d6a22',lash:true}, earsBack:pointEars('#ffbccb'),
    headTop:(c,u,hy)=>{ c.strokeStyle='rgba(190,105,40,.55)'; c.lineWidth=0.012*u; c.lineCap='round'; for(const x of [-0.04,0,0.04]){ c.beginPath(); c.moveTo(x*u,hy-0.2*u); c.lineTo(x*u*0.8,hy-0.14*u); c.stroke(); } },
    tail:(c,u,m,furG)=>{ const w=m.hair*0.08*u; c.strokeStyle=furG(0.18*u,-0.3*u,0.2*u); c.lineWidth=0.05*u; c.lineCap='round'; c.beginPath(); c.moveTo(0.1*u,-0.15*u); c.bezierCurveTo(0.28*u,-0.15*u,0.24*u+w,-0.42*u,0.3*u+w,-0.52*u); c.stroke(); }};
  const PUPPY={fur:['#fbe8c8','#e6bf82','#b98a4c'], belly:'#fff6e6', muzzle:'#fff4e2', pad:'#d9a77a', nose:'#2e2220', tongue:true,
    eyes:{eye0:'#b48c66',eye:'#6b4426',eye2:'#2e1a0c'},
    headTop:(c,u,hy)=>{ c.fillStyle='rgba(150,95,45,.55)'; ell(c,0.09*u,hy-0.02*u,0.07*u,0.06*u,0.3); c.fill(); },
    earsFront:(c,u,hy,m)=>{ for(const s of [-1,1]){ const fl=s*m.hair*0.18; c.save(); c.translate(s*0.205*u,hy-0.1*u); c.rotate(-s*0.22+fl);
      c.fillStyle=lin(c,-0.05*u,0,0.05*u,0,[[0,'#7a4f2a'],[0.5,'#a36d3c'],[1,'#7a4f2a']]); c.beginPath(); c.moveTo(-0.045*u,0); c.quadraticCurveTo(-0.07*u,0.12*u,-0.02*u,0.2*u); c.quadraticCurveTo(0.03*u,0.21*u,0.05*u,0.14*u); c.quadraticCurveTo(0.05*u,0.05*u,0.035*u,0); c.closePath(); c.fill(); c.restore(); } },
    tail:(c,u,m,furG)=>{ const w=Math.sin(m.hair*3)*0.6; c.save(); c.translate(0.13*u,-0.2*u); c.rotate(-0.6+w); c.fillStyle=furG(0,-0.06*u,0.08*u); ell(c,0,-0.07*u,0.03*u,0.08*u); c.fill(); c.restore(); }};
  const MANE=['#ff8fb1','#ffc36b','#fff07a','#8fe3a4','#8fc8ff','#c49bff'];
  const UNICORN={tall:1.12, fur:['#ffffff','#f4eefb','#d6c8ec'], belly:'#fff', belly2:'#efe6fb', muzzle:'#ffe9f2', muzzle2:'#f7cfe0', pad:'#c9a7ef', nose:'#d97aa0',
    eyes:{eye0:'#f4c8ff',eye:'#a45ad8',eye2:'#5a2690',lash:true}, eyeK:1.2, earsBack:pointEars('#ffd0e2'),
    headTop:(c,u,hy,m)=>{
      // sừng xoắn vàng lấp lánh
      c.save(); c.translate(0,hy-0.18*u); c.fillStyle=lin(c,-0.03*u,0,0.03*u,0,[[0,'#e0a93a'],[0.5,'#fff1a8'],[1,'#d79a2a']]);
      c.beginPath(); c.moveTo(-0.035*u,0.02*u); c.lineTo(0,-0.16*u); c.lineTo(0.035*u,0.02*u); c.closePath(); c.fill();
      c.strokeStyle='rgba(170,110,20,.6)'; c.lineWidth=0.005*u; for(let i=0;i<4;i++){ const y=-0.01*u-i*0.035*u, w=0.03*u*(1-i*0.22); c.beginPath(); c.moveTo(-w,y+0.008*u); c.lineTo(w,y-0.008*u); c.stroke(); }
      const tw=0.5+0.5*Math.sin(m.hair*2); c.fillStyle='rgba(255,255,255,'+(0.5+0.5*tw)+')'; c.beginPath(); for(const [x,y,r] of [[0.05,-0.14,0.018],[-0.05,-0.08,0.012]]){ c.moveTo(x*u,(y-r)*u); c.lineTo((x+r*0.3)*u,(y-r*0.3)*u); c.lineTo((x+r)*u,y*u); c.lineTo((x+r*0.3)*u,(y+r*0.3)*u); c.lineTo(x*u,(y+r)*u); c.lineTo((x-r*0.3)*u,(y+r*0.3)*u); c.lineTo((x-r)*u,y*u); c.lineTo((x-r*0.3)*u,(y-r*0.3)*u); c.closePath(); } c.fill(); c.restore();
      // bờm cầu vồng
      MANE.forEach((col,i)=>{ const a=-0.9+i*0.36, sw=m.hair*0.015*u; c.fillStyle=col; ell(c,Math.sin(a)*0.19*u+sw,hy-0.18*u+Math.abs(Math.sin(a))*0.05*u,0.058*u,0.045*u,a); c.fill(); });
      c.fillStyle='rgba(255,255,255,.35)'; ell(c,-0.06*u,hy-0.17*u,0.05*u,0.02*u,-0.3); c.fill(); },
    tail:(c,u,m)=>{ const w=m.hair*0.06*u; MANE.forEach((col,i)=>{ c.strokeStyle=col; c.lineWidth=0.03*u; c.lineCap='round'; c.beginPath(); c.moveTo(0.1*u,-0.18*u+i*0.008*u); c.bezierCurveTo(0.26*u,-0.2*u+i*0.015*u,0.22*u+w,-0.36*u+i*0.02*u,0.28*u+w,-0.42*u+i*0.03*u); c.stroke(); }); }};
  const plushOf=S=>(c,h,t,b)=>plush(c,h,t,b,S);
  return { 'buddy-princess': {draw:princess, aspect:0.62, motion}, 'buddy-prince': {draw:prince, aspect:0.6, motion},
    'buddy-teddy': {draw:plushOf(TEDDY), aspect:0.62, motion}, 'buddy-kitten': {draw:plushOf(KITTEN), aspect:0.66, motion},
    'buddy-puppy': {draw:plushOf(PUPPY), aspect:0.66, motion}, 'buddy-unicorn': {draw:plushOf(UNICORN), aspect:0.66, motion},
    _kit:{plush, motion, rad, lin, ell, roundEars, pointEars, eyes, cheeks, shadow, TAU, FUR, furPaint} };
})();
Object.defineProperty(STUDIO_CHARS, '_kit', {value:STUDIO_CHARS._kit, enumerable:false});   // bản 271: bộ vẽ dùng chung cho js/studio-animals.js
