'use strict';
/* =========================================================
   🎬 STUDIO – 20 món đồ vẽ bằng code (bản SV)
   Trước đây STUDIO_ART rỗng nên các món này đi qua placeholder() → bong bóng tròn có emoji (che mặt bé, sai nghĩa).
   Mỗi hàm trả canvas nền trong suốt: gradient mềm, viền đậm hơn một tông, một vệt sáng. Chỉ dùng canvas 2D cơ bản (Safari cũ:
   không roundRect, không filter). Hình AI sau này (STUDIO_ART) vẫn thắng hình vẽ (js/studio.js img()).
   Khung (frame-*) vẽ theo đúng W×H của canvas Studio: studioFrame(id, W, H) – không kéo căng khi iPad nằm ngang.
   ========================================================= */
(function(){
  const C=(w, h)=>studioCanvas(w, h), TAU=Math.PI*2;
  const shine=(x, cx, cy, rx, ry, rot)=>{ x.fillStyle='rgba(255,255,255,.6)'; x.beginPath(); x.ellipse(cx, cy, rx, ry, rot||0, 0, TAU); x.fill(); };
  const lin=(x, y0, y1, stops)=>{ const g=x.createLinearGradient(0, y0, 0, y1); stops.forEach((s, i)=>g.addColorStop(i/(stops.length-1), s)); return g; };
  const star=(x, cx, cy, R, r, n)=>{ n=n||5; x.beginPath(); for(let i=0;i<n*2;i++){ const a=-Math.PI/2+i*Math.PI/n, d=i%2 ? r : R; x.lineTo(cx+Math.cos(a)*d, cy+Math.sin(a)*d); } x.closePath(); };
  const heart=(x, cx, cy, s)=>{ x.beginPath(); x.moveTo(cx, cy+s*0.9); x.bezierCurveTo(cx-s*1.5, cy-s*0.1, cx-s*0.9, cy-s*1.2, cx, cy-s*0.45); x.bezierCurveTo(cx+s*0.9, cy-s*1.2, cx+s*1.5, cy-s*0.1, cx, cy+s*0.9); x.closePath(); };
  const flower=(x, cx, cy, r, col, mid)=>{ x.fillStyle=col; for(let i=0;i<5;i++){ const a=i*TAU/5; x.beginPath(); x.ellipse(cx+Math.cos(a)*r*0.62, cy+Math.sin(a)*r*0.62, r*0.5, r*0.36, a, 0, TAU); x.fill(); }
    x.fillStyle=mid||'#ffd54f'; x.beginPath(); x.arc(cx, cy, r*0.32, 0, TAU); x.fill(); };
  const leaf=(x, cx, cy, l, a, col)=>{ x.save(); x.translate(cx, cy); x.rotate(a); x.fillStyle=col||'#7cc47a'; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l*0.5, -l*0.4, l, 0); x.quadraticCurveTo(l*0.5, l*0.4, 0, 0); x.fill(); x.restore(); };
  const pearl=(x, px, py, r)=>{ const g=x.createRadialGradient(px-r*0.3, py-r*0.3, 1, px, py, r); g.addColorStop(0, '#fff'); g.addColorStop(1, '#e3d9ee'); x.fillStyle=g; x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); };
  const gem=(x, cx, cy, rx, ry, col)=>{ x.fillStyle=col; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, TAU); x.fill(); x.fillStyle='rgba(255,255,255,.7)'; x.beginPath(); x.ellipse(cx-rx*0.35, cy-ry*0.4, rx*0.35, ry*0.25, -0.4, 0, TAU); x.fill(); };
  const D={
    /* ---------- đồ đội đầu (đáy món gần đáy canvas = chân tóc) ---------- */
    'crown-gold'(){ const c=C(320, 220), x=c.getContext('2d'); x.lineJoin='round';
      x.beginPath(); x.moveTo(30, 190); x.lineTo(18, 70); x.lineTo(90, 125); x.lineTo(120, 40); x.lineTo(160, 112); x.lineTo(200, 40); x.lineTo(230, 125); x.lineTo(302, 70); x.lineTo(290, 190); x.closePath();
      x.fillStyle=lin(x, 30, 200, ['#fff2a8', '#f6c945', '#d99a1e']); x.fill(); x.strokeStyle='#b57a12'; x.lineWidth=6; x.stroke();
      x.fillStyle='#e9ad2c'; x.beginPath(); x.rect(26, 158, 268, 36); x.fill(); x.stroke();
      [[80, '#e5484d'], [160, '#3fa7e8'], [240, '#e5484d']].forEach(([cx, col])=>gem(x, cx, 176, 15, 12, col));
      [[18, 70], [120, 40], [200, 40], [302, 70], [160, 112]].forEach(([px, py], i)=>pearl(x, px, py, i===4 ? 9 : 13));
      shine(x, 70, 120, 16, 6, -0.5); return c; },
    'tiara-silver'(){ const c=C(320, 170), x=c.getContext('2d'); x.lineJoin='round';
      x.beginPath(); x.moveTo(24, 160); x.quadraticCurveTo(60, 110, 100, 96); x.lineTo(128, 60); x.lineTo(160, 18); x.lineTo(192, 60); x.lineTo(220, 96); x.quadraticCurveTo(260, 110, 296, 160);
      x.quadraticCurveTo(160, 120, 24, 160); x.closePath(); x.fillStyle=lin(x, 18, 160, ['#ffffff', '#dfe6f2', '#aeb9cc']); x.fill(); x.strokeStyle='#8c98ad'; x.lineWidth=5; x.stroke();
      x.strokeStyle='rgba(140,152,173,.7)'; x.lineWidth=3; [[100, 96, 160, 132], [220, 96, 160, 132], [128, 60, 160, 128], [192, 60, 160, 128]].forEach(([a, b, c2, d])=>{ x.beginPath(); x.moveTo(a, b); x.lineTo(c2, d); x.stroke(); });
      gem(x, 160, 70, 14, 18, '#7fd3f0'); gem(x, 104, 112, 9, 9, '#b7e6f7'); gem(x, 216, 112, 9, 9, '#b7e6f7');
      [[160, 18], [60, 134], [260, 134]].forEach(([px, py])=>pearl(x, px, py, 8)); shine(x, 140, 40, 8, 3, -0.6); return c; },
    'flower-wreath'(){ const c=C(380, 200), x=c.getContext('2d');
      x.strokeStyle='#6aa86a'; x.lineWidth=10; x.lineCap='round'; x.beginPath(); x.moveTo(20, 170); x.quadraticCurveTo(190, 40, 360, 170); x.stroke();
      const P=t=>{ const u=1-t; return [u*u*20+2*u*t*190+t*t*360, u*u*170+2*u*t*40+t*t*170]; };
      for(let i=0;i<10;i++){ const [px, py]=P((i+0.5)/10); leaf(x, px, py, 34, -Math.PI/2+(i%2 ? 0.9 : -0.9)); }
      const cols=['#f7a8c4', '#ffe082', '#ffffff', '#f48fb1', '#ce93d8', '#ffffff', '#f7a8c4', '#ffe082', '#f48fb1'];
      cols.forEach((col, i)=>{ const [px, py]=P(i/8); flower(x, px, py, i%2 ? 24 : 30, col, i%3===2 ? '#f6a623' : '#ffd54f'); });
      return c; },
    'party-hat'(){ const c=C(240, 280), x=c.getContext('2d'); x.lineJoin='round';
      x.save(); x.translate(120, 260); x.rotate(0.12);
      x.beginPath(); x.moveTo(-80, 0); x.lineTo(0, -220); x.lineTo(80, 0); x.closePath(); x.fillStyle=lin(x, -220, 0, ['#bde3fb', '#8ecdf2', '#5fb2e3']); x.fill();
      x.save(); x.clip(); x.strokeStyle='#ffd1e1'; x.lineWidth=18; for(let k=-4;k<6;k++){ x.beginPath(); x.moveTo(-120, -40*k); x.lineTo(120, -40*k-90); x.stroke(); }
      x.fillStyle='#fff6a8'; [[-30, -40], [20, -90], [-5, -150], [40, -30]].forEach(([a, b])=>{ x.beginPath(); x.arc(a, b, 7, 0, TAU); x.fill(); }); x.restore();
      x.strokeStyle='#3d8cc2'; x.lineWidth=5; x.beginPath(); x.moveTo(-80, 0); x.lineTo(0, -220); x.lineTo(80, 0); x.closePath(); x.stroke();
      x.fillStyle='#ffffff'; x.strokeStyle='#d8d8e8'; x.lineWidth=4; for(let i=-3;i<=3;i++){ x.beginPath(); x.arc(i*24, 0, 14, 0, TAU); x.fill(); x.stroke(); }
      const g=x.createRadialGradient(-6, -232, 2, 0, -226, 22); g.addColorStop(0, '#ffe3ee'); g.addColorStop(1, '#f06292'); x.fillStyle=g; x.beginPath(); x.arc(0, -226, 20, 0, TAU); x.fill();
      x.restore(); return c; },
    'witch-hat'(){ const c=C(380, 300), x=c.getContext('2d'); x.lineJoin='round';
      x.fillStyle=lin(x, 230, 290, ['#9c7fd0', '#6f53a8']); x.strokeStyle='#4e3a7d'; x.lineWidth=6; x.beginPath(); x.ellipse(190, 262, 178, 32, 0, 0, TAU); x.fill(); x.stroke();
      x.beginPath(); x.moveTo(96, 258); x.quadraticCurveTo(140, 160, 170, 90); x.quadraticCurveTo(200, 30, 268, 24); x.quadraticCurveTo(226, 60, 222, 120); x.quadraticCurveTo(232, 200, 284, 258); x.closePath();
      x.fillStyle=lin(x, 24, 258, ['#c2a8ee', '#a98ad8', '#7e61b8']); x.fill(); x.stroke();
      x.fillStyle='#f6c945'; x.strokeStyle='#c9971c'; x.lineWidth=4; x.beginPath(); x.moveTo(104, 238); x.quadraticCurveTo(190, 222, 278, 238); x.lineTo(282, 258); x.quadraticCurveTo(190, 244, 100, 258); x.closePath(); x.fill(); x.stroke();
      x.fillStyle='#fff3a8'; star(x, 190, 160, 26, 11); x.fill(); x.strokeStyle='#e0b43a'; x.lineWidth=3; x.stroke(); shine(x, 160, 140, 10, 26, 0.3); return c; },
    'big-bow'(){ const c=C(320, 200), x=c.getContext('2d'); x.lineJoin='round';
      const wing=k=>{ x.save(); x.translate(160, 100); x.scale(k, 1); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-40, -80, -140, -90, -150, -30); x.bezierCurveTo(-158, 20, -120, 80, 0, 0); x.closePath();
        x.fillStyle=lin(x, -90, 80, ['#ffd0e0', '#f59ab8', '#e06c96']); x.fill(); x.strokeStyle='#c44f7c'; x.lineWidth=6; x.stroke();
        x.strokeStyle='rgba(196,79,124,.5)'; x.lineWidth=4; x.beginPath(); x.moveTo(-20, -6); x.quadraticCurveTo(-80, -40, -128, -36); x.moveTo(-20, 6); x.quadraticCurveTo(-80, 30, -124, 22); x.stroke();
        shine(x, -104, -44, 18, 7, -0.3); x.restore(); };
      wing(1); wing(-1);
      x.fillStyle='#e06c96'; x.strokeStyle='#c44f7c'; x.lineWidth=6; x.beginPath(); x.ellipse(160, 100, 30, 36, 0, 0, TAU); x.fill(); x.stroke(); shine(x, 152, 88, 9, 5, -0.4); return c; },
    /* ---------- tai thú: hai tai rời ---------- */
    'ears-cat'(){ const c=C(360, 170), x=c.getContext('2d'); x.lineJoin='round';
      [[1, 70], [-1, 290]].forEach(([k, cx])=>{ x.save(); x.translate(cx, 160); x.scale(k, 1); x.rotate(-0.18);
        x.fillStyle='#f3a35b'; x.strokeStyle='#c9773a'; x.lineWidth=6; x.beginPath(); x.moveTo(-58, 0); x.quadraticCurveTo(-46, -110, -8, -150); x.quadraticCurveTo(30, -100, 58, 0); x.closePath(); x.fill(); x.stroke();
        x.fillStyle='#ffc6d3'; x.beginPath(); x.moveTo(-32, -6); x.quadraticCurveTo(-26, -86, -8, -116); x.quadraticCurveTo(14, -80, 32, -6); x.closePath(); x.fill(); x.restore(); });
      return c; },
    'ears-bunny'(){ const c=C(320, 300), x=c.getContext('2d'); x.lineJoin='round';
      [[1, 100, -0.12, false], [-1, 220, -0.12, true]].forEach(([k, cx, r, flop])=>{ x.save(); x.translate(cx, 290); x.scale(k, 1); x.rotate(r);
        x.beginPath(); x.moveTo(-34, 0); x.quadraticCurveTo(-50, -170, -6, flop ? -200 : -270); if(flop){ x.quadraticCurveTo(30, -230, 70, -190); x.quadraticCurveTo(30, -150, 34, 0); } else x.quadraticCurveTo(44, -170, 34, 0); x.closePath();
        x.fillStyle=lin(x, -270, 0, ['#ffffff', '#fbeef3']); x.fill(); x.strokeStyle='#d9b9c6'; x.lineWidth=6; x.stroke();
        x.beginPath(); x.moveTo(-16, -10); x.quadraticCurveTo(-26, -150, -4, flop ? -176 : -236); if(flop) x.quadraticCurveTo(10, -170, 16, -10); else x.quadraticCurveTo(22, -150, 16, -10); x.closePath(); x.fillStyle='#ffc6d3'; x.fill(); x.restore(); });
      return c; },
    'ears-bear'(){ const c=C(360, 150), x=c.getContext('2d');
      [80, 280].forEach(cx=>{ const g=x.createRadialGradient(cx-14, 62, 6, cx, 80, 70); g.addColorStop(0, '#dcb48c'); g.addColorStop(1, '#b07f52'); x.fillStyle=g; x.strokeStyle='#8a5f38'; x.lineWidth=6;
        x.beginPath(); x.arc(cx, 84, 62, 0, TAU); x.fill(); x.stroke(); x.fillStyle='#f0d2b0'; x.beginPath(); x.arc(cx, 90, 34, 0, TAU); x.fill(); shine(x, cx-26, 50, 12, 6, -0.5); });
      return c; },
    'horn-unicorn'(){ const c=C(180, 260), x=c.getContext('2d'); x.lineJoin='round';
      x.beginPath(); x.moveTo(60, 210); x.lineTo(90, 14); x.lineTo(120, 210); x.closePath(); x.fillStyle=lin(x, 14, 210, ['#fff6d8', '#f7e3a8', '#f3c3df']); x.fill(); x.strokeStyle='#cf9fbf'; x.lineWidth=5; x.stroke();
      x.save(); x.clip(); x.strokeStyle='rgba(214,140,190,.75)'; x.lineWidth=7; for(let i=0;i<7;i++){ const y=200-i*28; x.beginPath(); x.moveTo(50, y); x.quadraticCurveTo(90, y-30, 130, y-14); x.stroke(); } x.restore();
      flower(x, 52, 222, 22, '#f7a8c4'); flower(x, 128, 222, 22, '#ce93d8'); flower(x, 90, 236, 20, '#ffffff', '#f6a623'); leaf(x, 70, 236, 28, 2.6); leaf(x, 112, 236, 28, 0.5); return c; },
    'ears-fox'(){ const c=C(360, 180), x=c.getContext('2d'); x.lineJoin='round';
      [[1, 72], [-1, 288]].forEach(([k, cx])=>{ x.save(); x.translate(cx, 172); x.scale(k, 1); x.rotate(-0.22);
        x.beginPath(); x.moveTo(-56, 0); x.lineTo(-2, -164); x.lineTo(56, 0); x.closePath(); x.fillStyle=lin(x, -164, 0, ['#ffb97a', '#f2a35e', '#de8236']); x.fill(); x.strokeStyle='#b8642a'; x.lineWidth=6; x.stroke();
        x.save(); x.clip(); x.fillStyle='#3a2a28'; x.beginPath(); x.moveTo(-40, -120); x.lineTo(-2, -170); x.lineTo(40, -120); x.closePath(); x.fill(); x.restore();
        x.fillStyle='#fff7ee'; x.beginPath(); x.moveTo(-30, -6); x.lineTo(-4, -104); x.lineTo(30, -6); x.closePath(); x.fill(); x.restore(); });
      return c; },
    /* ---------- trên mặt: kính tròng trong để lộ mắt bé ---------- */
    'glasses-heart'(){ const c=C(360, 150), x=c.getContext('2d');
      x.strokeStyle='#d6336c'; x.lineWidth=9; x.lineCap='round'; x.beginPath(); x.moveTo(150, 62); x.quadraticCurveTo(180, 44, 210, 62); x.moveTo(30, 56); x.lineTo(6, 46); x.moveTo(330, 56); x.lineTo(354, 46); x.stroke();
      [95, 265].forEach(cx=>{ heart(x, cx, 78, 64); x.fillStyle='rgba(255,140,185,.22)'; x.fill(); x.lineWidth=11; x.strokeStyle='#e64980'; x.stroke(); shine(x, cx-30, 50, 13, 6, -0.6); });
      return c; },
    'glasses-star'(){ const c=C(380, 170), x=c.getContext('2d'); x.lineJoin='round';
      x.strokeStyle='#d9a21c'; x.lineWidth=9; x.lineCap='round'; x.beginPath(); x.moveTo(160, 80); x.quadraticCurveTo(190, 62, 220, 80); x.moveTo(36, 72); x.lineTo(8, 60); x.moveTo(344, 72); x.lineTo(372, 60); x.stroke();
      [100, 280].forEach(cx=>{ star(x, cx, 88, 78, 36); x.fillStyle='rgba(255,226,120,.22)'; x.fill(); x.lineWidth=11; x.strokeStyle='#f2b81d'; x.stroke(); shine(x, cx-18, 46, 10, 5, -0.6); });
      return c; },
    'nose-clown'(){ const c=C(200, 200), x=c.getContext('2d');
      const g=x.createRadialGradient(80, 76, 8, 100, 100, 96); g.addColorStop(0, '#ff9a96'); g.addColorStop(0.55, '#ef5350'); g.addColorStop(1, '#b8302d'); x.fillStyle=g; x.beginPath(); x.arc(100, 100, 92, 0, TAU); x.fill();
      shine(x, 72, 64, 24, 14, -0.6); x.fillStyle='rgba(255,255,255,.9)'; x.beginPath(); x.arc(126, 54, 7, 0, TAU); x.fill(); return c; },
    'whiskers-cat'(){ const c=C(360, 160), x=c.getContext('2d');
      x.strokeStyle='#4a3a3a'; x.lineWidth=5; x.lineCap='round';
      [[1], [-1]].forEach(([k])=>{ [[-10, -26], [0, 0], [10, 26]].forEach(([dy, ey])=>{ x.beginPath(); x.moveTo(180+k*46, 86+dy*0.6); x.quadraticCurveTo(180+k*110, 80+dy+ey*0.3, 180+k*170, 76+ey*1.3); x.stroke(); }); });
      x.fillStyle='#f48fb1'; x.strokeStyle='#d86a8e'; x.lineWidth=4; x.beginPath(); x.moveTo(160, 70); x.lineTo(200, 70); x.lineTo(180, 94); x.closePath(); x.fill(); x.stroke(); return c; },
    'cheeks-sparkle'(){ const c=C(200, 160), x=c.getContext('2d');
      const g=x.createRadialGradient(100, 86, 4, 100, 86, 70); g.addColorStop(0, 'rgba(249,140,170,.75)'); g.addColorStop(1, 'rgba(249,140,170,0)'); x.fillStyle=g; x.beginPath(); x.ellipse(100, 86, 78, 56, 0, 0, TAU); x.fill();
      x.fillStyle='#fff6c4'; x.strokeStyle='#f2c94c'; x.lineWidth=2; [[52, 40, 14], [150, 56, 10], [128, 26, 7]].forEach(([a, b, r])=>{ star(x, a, b, r, r*0.4, 4); x.fill(); x.stroke(); }); return c; },
    /* ---------- khung: cỡ mặc định cho ô khay; trong Studio vẽ đúng W×H (studioFrame) ---------- */
    'frame-castle'(){ return studioFrame('frame-castle', 300, 400); },
    'frame-flowers'(){ return studioFrame('frame-flowers', 300, 400); },
    'frame-stars'(){ return studioFrame('frame-stars', 300, 400); },
    'frame-sea'(){ return studioFrame('frame-sea', 300, 400); }
  };
  if(typeof STUDIO_DRAWN==='object') Object.keys(D).forEach(k=>{ STUDIO_DRAWN[k]=D[k]; });

  /* khung vẽ theo W×H; b = bề dày viền theo cạnh ngắn */
  const FR={
    'frame-castle'(x, W, H, b){ x.fillStyle=lin(x, 0, H, ['#f8d3e6', '#f4c6de', '#eeb0d0']);
      x.beginPath(); x.rect(0, 0, W, H); x.rect(b, b*1.3, W-2*b, H-2.3*b); x.fill('evenodd');
      x.strokeStyle='rgba(196,120,160,.35)'; x.lineWidth=Math.max(2, b*0.05); const bh=b*0.34;
      for(let y=0;y<H;y+=bh){ x.beginPath(); x.moveTo(0, y); x.lineTo(b, y); x.moveTo(W-b, y); x.lineTo(W, y); x.stroke(); }
      for(let y=H-b;y<H;y+=bh){ x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
      const merl=b*0.42; x.fillStyle='#f4c6de'; for(let px=0;px<W;px+=merl*2){ x.fillRect(px, b*1.3-merl*0.1, merl, merl*0.9); }
      [[b*0.5, 0], [W-b*0.5, 0]].forEach(([cx])=>{ const tw=b*1.2, ty=b*0.2; x.fillStyle='#f0b6d2'; x.fillRect(cx-tw/2, ty+b*0.6, tw, b*1.6); x.strokeStyle='#c978a3'; x.lineWidth=b*0.06; x.strokeRect(cx-tw/2, ty+b*0.6, tw, b*1.6);
        x.fillStyle='#b48ad8'; x.beginPath(); x.moveTo(cx-tw*0.65, ty+b*0.62); x.lineTo(cx, ty-b*0.55); x.lineTo(cx+tw*0.65, ty+b*0.62); x.closePath(); x.fill(); x.stroke();
        x.strokeStyle='#8a6a9e'; x.lineWidth=b*0.05; x.beginPath(); x.moveTo(cx, ty-b*0.55); x.lineTo(cx, ty-b*0.95); x.stroke(); x.fillStyle='#ffd54f'; x.beginPath(); x.moveTo(cx, ty-b*0.95); x.lineTo(cx+b*0.45, ty-b*0.82); x.lineTo(cx, ty-b*0.68); x.closePath(); x.fill();
        x.fillStyle='#7a5aa0'; x.beginPath(); x.ellipse(cx, ty+b*1.3, tw*0.16, b*0.24, 0, 0, TAU); x.fill(); }); },
    'frame-flowers'(x, W, H, b){ x.fillStyle='rgba(191,227,176,.92)'; x.beginPath(); x.rect(0, 0, W, H); x.rect(b, b, W-2*b, H-2*b); x.fill('evenodd');
      const cols=['#f7a8c4', '#ffe082', '#ffffff', '#ce93d8', '#f48fb1'], r=b*0.34; let i=0;
      const at=(px, py)=>{ leaf(x, px, py, r*1.6, (i*1.7)%TAU); flower(x, px, py, r, cols[i%cols.length], i%3 ? '#ffd54f' : '#f6a623'); i++; };
      const step=b*0.95; for(let px=b/2;px<W;px+=step){ at(px, b/2); at(W-px, H-b/2); } for(let py=b*1.4;py<H-b;py+=step){ at(b/2, py); at(W-b/2, H-py); } },
    'frame-stars'(x, W, H, b){ x.fillStyle=lin(x, 0, H, ['#4c418f', '#6f63b8', '#4c418f']); x.beginPath(); x.rect(0, 0, W, H); x.rect(b, b, W-2*b, H-2*b); x.fill('evenodd');
      let s=7; const R=()=>{ s=(s*9301+49297)%233280; return s/233280; };
      for(let k=0;k<Math.round((W+H)/18);k++){ const side=R(), t=R(), p=side<0.25 ? [t*W, R()*b] : side<0.5 ? [t*W, H-R()*b] : side<0.75 ? [R()*b, t*H] : [W-R()*b, t*H];
        x.fillStyle=R()<0.3 ? '#fff3a8' : '#ffffff'; const r=b*(0.06+R()*0.12); star(x, p[0], p[1], r, r*0.45); x.fill(); }
      x.fillStyle='#fff6c4'; x.beginPath(); x.arc(W-b*0.5, b*0.55, b*0.36, 0, TAU); x.fill(); x.fillStyle='#4c418f'; x.beginPath(); x.arc(W-b*0.36, b*0.46, b*0.3, 0, TAU); x.fill(); },
    'frame-sea'(x, W, H, b){ x.fillStyle=lin(x, 0, H, ['#a9daf0', '#86c6e6', '#5aa9d6']); x.beginPath(); x.rect(0, 0, W, H); x.rect(b, b, W-2*b, H-2*b); x.fill('evenodd');
      x.strokeStyle='rgba(255,255,255,.8)'; x.lineWidth=b*0.08; x.beginPath(); for(let px=0;px<=W;px+=b*0.5){ x.quadraticCurveTo(px-b*0.25, b*0.62, px, b*0.82); } x.stroke();
      x.fillStyle='#69b36a'; for(let px=b*0.6;px<W;px+=b*1.4){ x.beginPath(); x.moveTo(px, H); x.quadraticCurveTo(px-b*0.3, H-b*0.5, px, H-b*0.95); x.quadraticCurveTo(px+b*0.3, H-b*0.5, px+b*0.16, H); x.fill(); }
      const fish=(cx, cy, s, col, k)=>{ x.save(); x.translate(cx, cy); x.scale(k*s, s); x.fillStyle=col; x.beginPath(); x.ellipse(0, 0, 1, 0.6, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-0.85, 0); x.lineTo(-1.5, -0.5); x.lineTo(-1.5, 0.5); x.closePath(); x.fill();
        x.fillStyle='#fff'; x.beginPath(); x.arc(0.5, -0.12, 0.18, 0, TAU); x.fill(); x.fillStyle='#333'; x.beginPath(); x.arc(0.55, -0.12, 0.09, 0, TAU); x.fill(); x.restore(); };
      fish(b*0.5, H*0.3, b*0.28, '#ffb74d', 1); fish(W-b*0.5, H*0.55, b*0.28, '#f48fb1', -1); fish(b*0.5, H*0.75, b*0.24, '#ffe082', 1); fish(W-b*0.5, H*0.2, b*0.22, '#ce93d8', -1);
      x.strokeStyle='rgba(255,255,255,.85)'; x.lineWidth=Math.max(2, b*0.04); [[b*0.7, H*0.45, 0.12], [b*0.35, H*0.5, 0.08], [W-b*0.3, H*0.4, 0.1], [W-b*0.65, H*0.7, 0.07]].forEach(([a, c2, r])=>{ x.beginPath(); x.arc(a, c2, b*r, 0, TAU); x.stroke(); }); }
  };
  const fcache={};
  window.studioFrame=function(id, W, H){ W=Math.max(1, Math.round(W)); H=Math.max(1, Math.round(H)); const k=id+':'+W+'x'+H; if(fcache[k]) return fcache[k];
    Object.keys(fcache).forEach(o=>{ if(o.indexOf(id+':')===0) delete fcache[o]; });   // chỉ giữ một cỡ mỗi khung (đổi hướng máy thì vẽ lại)
    const c=C(W, H), x=c.getContext('2d'), b=Math.round(Math.min(W, H)*0.12); if(FR[id]) FR[id](x, W, H, b); return (fcache[k]=c); };
  window.studioFrameDrawn=id=>!!FR[id];

  /* ô khay ✨ phép màu và rô-bốt 3D chưa tải: biểu tượng vẽ bằng code */
  window.STUDIO_TRAY_ICON={
    'fx-hearts'(x, S){ ['#f48fb1', '#e64980', '#f7a8c4'].forEach((col, i)=>{ heart(x, S*(0.3+i*0.2), S*(0.62-i*0.12), S*(0.16-i*0.02)); x.fillStyle=col; x.fill(); }); },
    'fx-rainbow'(x, S){ ['#ef5350', '#ffb74d', '#ffe082', '#81c784', '#64b5f6', '#9575cd'].forEach((col, i)=>{ x.strokeStyle=col; x.lineWidth=S*0.06; x.beginPath(); x.arc(S/2, S*0.72, S*(0.4-i*0.06), Math.PI, 0); x.stroke(); }); },
    'fx-sparkle'(x, S){ x.fillStyle='#ffd54f'; star(x, S*0.45, S*0.5, S*0.3, S*0.1, 4); x.fill(); x.fillStyle='#fff3a8'; star(x, S*0.76, S*0.26, S*0.13, S*0.05, 4); x.fill(); star(x, S*0.22, S*0.22, S*0.09, S*0.035, 4); x.fill(); },
    'fx-confetti'(x, S){ const cols=['#f48fb1', '#64b5f6', '#ffd54f', '#81c784', '#ce93d8']; for(let i=0;i<14;i++){ x.save(); x.translate(S*(0.15+((i*37)%70)/100), S*(0.15+((i*53)%70)/100)); x.rotate(i); x.fillStyle=cols[i%5]; x.fillRect(-S*0.04, -S*0.02, S*0.08, S*0.04); x.restore(); } },
    'hand-magic'(x, S){ x.fillStyle='#ffd9b8'; x.strokeStyle='#d9a27a'; x.lineWidth=S*0.025; x.beginPath(); x.ellipse(S*0.48, S*0.64, S*0.2, S*0.2, 0, 0, TAU); x.fill(); x.stroke();
      [[-0.12, 0.32], [-0.04, 0.26], [0.04, 0.27], [0.12, 0.33]].forEach(([dx, h])=>{ x.beginPath(); x.ellipse(S*(0.48+dx), S*(0.64-h), S*0.045, S*0.14, 0, 0, TAU); x.fill(); x.stroke(); });
      x.beginPath(); x.ellipse(S*0.27, S*0.6, S*0.12, S*0.05, -0.6, 0, TAU); x.fill(); x.stroke(); x.fillStyle='#ffd54f'; star(x, S*0.8, S*0.24, S*0.1, S*0.04, 4); x.fill(); },
    'buddy-robot'(x, S){ x.fillStyle='#b9d3e8'; x.strokeStyle='#6f8fac'; x.lineWidth=S*0.03; x.fillRect(S*0.28, S*0.2, S*0.44, S*0.34); x.strokeRect(S*0.28, S*0.2, S*0.44, S*0.34); x.fillRect(S*0.32, S*0.58, S*0.36, S*0.3); x.strokeRect(S*0.32, S*0.58, S*0.36, S*0.3);
      x.fillStyle='#3a5a78'; x.beginPath(); x.arc(S*0.41, S*0.36, S*0.05, 0, TAU); x.arc(S*0.59, S*0.36, S*0.05, 0, TAU); x.fill(); x.beginPath(); x.moveTo(S/2, S*0.2); x.lineTo(S/2, S*0.1); x.stroke(); x.fillStyle='#f48fb1'; x.beginPath(); x.arc(S/2, S*0.09, S*0.04, 0, TAU); x.fill(); }
  };
})();
