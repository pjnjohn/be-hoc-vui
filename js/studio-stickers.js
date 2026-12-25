'use strict';
/* =========================================================
   🌟 STUDIO – NHÃN DÁN KÉO THẢ (bản 279, SD9b – docs/superpowers/plans/2026-12-21-studio-cai-tien.md mục SD9.3)
   Thẻ 🌟 Nhãn dán ở hàng "Đeo nhiều". Chạm một nhãn trong khay thì dán thêm một cái lên khung (tối đa 6, mỗi bé lưu riêng: Mini 'sd_stk').
   Nhãn không bám mặt: bé kéo đi đâu cũng được, kể cả khi máy đang nhận mặt. Chạm nhãn rồi thấy ✖ nhỏ ở góc thì chạm ✖ để bỏ.
   Vẽ thẳng lên canvas nên có trong clip và ảnh nhỏ của clip. Tiền tố CSS: sdk-
   ========================================================= */
const STUDIO_STICKER_ITEMS = [
  {id:'stk-star',    group:'sticker', vi:'ngôi sao',   en:'star',       ipa:'/stɑːr/',         ic:'⭐', c:'#ffe08a'},
  {id:'stk-heart',   group:'sticker', vi:'trái tim',   en:'heart',      ipa:'/hɑːrt/',         ic:'💖', c:'#ffc2d6'},
  {id:'stk-rainbow', group:'sticker', vi:'cầu vồng',   en:'rainbow',    ipa:'/ˈreɪnboʊ/',      ic:'🌈', c:'#d9ecff'},
  {id:'stk-sun',     group:'sticker', vi:'ông mặt trời', en:'sun',      ipa:'/sʌn/',           ic:'🌞', c:'#ffe7a8'},
  {id:'stk-flower',  group:'sticker', vi:'bông hoa',   en:'flower',     ipa:'/ˈflaʊər/',       ic:'🌼', c:'#fff2b8'},
  {id:'stk-balloon', group:'sticker', vi:'bóng bay',   en:'balloon',    ipa:'/bəˈluːn/',       ic:'🎈', c:'#ffd0d0'},
  {id:'stk-hi-vi',   group:'sticker', vi:'chữ Xin chào!', en:'Xin chào!', ipa:'/hɛˈloʊ/',     ic:'💬', c:'#e6f7ef', text:'Xin chào!'},
  {id:'stk-hi-en',   group:'sticker', vi:'chữ Hello!', en:'Hello!',     ipa:'/həˈloʊ/',        ic:'💬', c:'#e8eeff', text:'Hello!'},
  {id:'stk-wow',     group:'sticker', vi:'chữ Wow!',   en:'Wow!',       ipa:'/waʊ/',           ic:'✨', c:'#f3e6ff', text:'Wow!'}
];
const StudioStickers = {
  MAX:6, L:null, _act:-1, _actAt:0,
  list(){ if(!this.L){ const a=Mini.get('sd_stk', []); this.L=Array.isArray(a) ? a.filter(s=>s && STUDIO_STICKER_ITEMS.some(i=>i.id===s.id)).slice(0, this.MAX) : []; } return this.L; },
  save(){ Mini.set('sd_stk', this.list()); },
  reset(){ this.L=null; this._act=-1; },   // đổi bé / mở lại Studio: đọc lại theo bé
  n(){ return this.list().length; },
  /* chỗ dán mới: lần lượt quanh mép khung, không đè mặt ở giữa */
  SPOTS:[[0.17,0.2],[0.17,0.5],[0.17,0.8],[0.42,0.16],[0.42,0.84],[0.32,0.5]],   /* nửa trái: bên phải là cột nút và khay */
  add(S, id){ const L=this.list(), it=STUDIO_STICKER_ITEMS.find(i=>i.id===id); if(!it) return;
    if(L.length>=this.MAX){ S.note('Khung đầy nhãn rồi! Chạm một nhãn rồi bấm ✖ để bỏ bớt nhé.','That is a lot of stickers! Tap one and press ✖ first.'); return; }
    const sp=this.SPOTS.find(p=>!L.some(s=>Math.hypot(s.x-p[0], s.y-p[1])<0.08)) || [0.3+Math.random()*0.4, 0.3+Math.random()*0.4];
    L.push({id, x:sp[0], y:sp[1], s:it.text ? 0.24 : 0.15}); this._act=L.length-1; this._actAt=performance.now(); this.save();
    sfx.tap(); if(!S.rec || S.rec.state!=='rec') say(biSay(it.vi, it.en)); S.renderTray(); },
  remove(S, i){ const L=this.list(); if(i<0 || i>=L.length) return; L.splice(i, 1); this._act=-1; this.save(); sfx.tap(); S.renderTray(); },
  clear(S){ this.list().length=0; this._act=-1; this.save(); },
  /* hình của một nhãn (vẽ một lần, giữ trong bộ nhớ đệm) */
  _img:{},
  sprite(id){ if(this._img[id]) return this._img[id]; const it=STUDIO_STICKER_ITEMS.find(i=>i.id===id); if(!it) return null;
    const c=document.createElement('canvas'), x=c.getContext('2d');
    if(it.text){ const f=72; x.font='900 '+f+'px sans-serif'; const w=Math.ceil(x.measureText(it.text).width)+80; c.width=w; c.height=150; x.font='900 '+f+'px sans-serif';
      x.fillStyle='rgba(60,30,90,.18)'; this.bubble(x, 6, 10, w-12, 118); x.fill(); x.fillStyle='#fff'; this.bubble(x, 4, 4, w-12, 118); x.fill(); x.lineWidth=6; x.strokeStyle='#8e5bb5'; x.stroke();
      x.textAlign='center'; x.textBaseline='middle'; x.fillStyle='#6a3d9a'; x.fillText(it.text, (w-8)/2, 64); }
    else { c.width=c.height=256; this.paint(x, id, 256); }
    return (this._img[id]=c); },
  bubble(x, l, t, w, h){ const r=36; x.beginPath(); x.moveTo(l+r, t); x.lineTo(l+w-r, t); x.quadraticCurveTo(l+w, t, l+w, t+r); x.lineTo(l+w, t+h-r); x.quadraticCurveTo(l+w, t+h, l+w-r, t+h);
    x.lineTo(l+w*0.34, t+h); x.lineTo(l+w*0.22, t+h+24); x.lineTo(l+w*0.24, t+h); x.lineTo(l+r, t+h); x.quadraticCurveTo(l, t+h, l, t+h-r); x.lineTo(l, t+r); x.quadraticCurveTo(l, t, l+r, t); x.closePath(); },
  paint(x, id, S){ const cx=S/2, cy=S/2, TAU=Math.PI*2; x.lineJoin='round'; x.lineCap='round';
    const out=(w)=>{ x.lineWidth=w||S*0.035; x.strokeStyle='#fff'; x.stroke(); };
    if(id==='stk-star'){ x.beginPath(); for(let i=0;i<10;i++){ const r=i%2 ? S*0.2 : S*0.44, a=-Math.PI/2+i*Math.PI/5; x.lineTo(cx+Math.cos(a)*r, cy+Math.sin(a)*r*0.98+S*0.03); } x.closePath();
      const g=x.createRadialGradient(cx-S*0.1, cy-S*0.12, S*0.03, cx, cy, S*0.45); g.addColorStop(0, '#fff6b0'); g.addColorStop(1, '#f5b51e'); x.fillStyle=g; x.fill(); out(S*0.05); }
    else if(id==='stk-heart'){ x.beginPath(); x.moveTo(cx, S*0.84); x.bezierCurveTo(S*0.06, S*0.52, S*0.14, S*0.12, cx, S*0.3); x.bezierCurveTo(S*0.86, S*0.12, S*0.94, S*0.52, cx, S*0.84); x.closePath();
      const g=x.createRadialGradient(S*0.36, S*0.34, S*0.03, cx, cy, S*0.5); g.addColorStop(0, '#ffc6da'); g.addColorStop(1, '#f0457e'); x.fillStyle=g; x.fill(); out(S*0.05); }
    else if(id==='stk-rainbow'){ ['#ff6b6b','#ffa94d','#ffd43b','#69db7c','#4dabf7','#9775fa'].forEach((col, i)=>{ x.beginPath(); x.arc(cx, S*0.72, S*(0.42-i*0.045), Math.PI, TAU); x.lineWidth=S*0.05; x.strokeStyle=col; x.stroke(); });
      [[S*0.24, S*0.74],[S*0.76, S*0.74]].forEach(([px, py])=>{ x.fillStyle='#fff'; x.beginPath(); x.arc(px-S*0.07, py, S*0.07, 0, TAU); x.arc(px+S*0.06, py, S*0.08, 0, TAU); x.arc(px, py-S*0.05, S*0.08, 0, TAU); x.fill(); }); }
    else if(id==='stk-sun'){ x.fillStyle='#ffb52e'; for(let i=0;i<12;i++){ const a=i*TAU/12; x.beginPath(); x.moveTo(cx+Math.cos(a-0.13)*S*0.27, cy+Math.sin(a-0.13)*S*0.27); x.lineTo(cx+Math.cos(a)*S*0.45, cy+Math.sin(a)*S*0.45); x.lineTo(cx+Math.cos(a+0.13)*S*0.27, cy+Math.sin(a+0.13)*S*0.27); x.fill(); }
      const g=x.createRadialGradient(cx-S*0.08, cy-S*0.08, S*0.02, cx, cy, S*0.3); g.addColorStop(0, '#fff3a8'); g.addColorStop(1, '#ffc93c'); x.fillStyle=g; x.beginPath(); x.arc(cx, cy, S*0.28, 0, TAU); x.fill();
      x.fillStyle='#5a3b1e'; x.beginPath(); x.arc(cx-S*0.09, cy-S*0.03, S*0.03, 0, TAU); x.arc(cx+S*0.09, cy-S*0.03, S*0.03, 0, TAU); x.fill(); x.lineWidth=S*0.025; x.strokeStyle='#5a3b1e'; x.beginPath(); x.arc(cx, cy+S*0.03, S*0.1, 0.2, Math.PI-0.2); x.stroke();
      x.fillStyle='rgba(255,120,120,.5)'; x.beginPath(); x.arc(cx-S*0.16, cy+S*0.06, S*0.04, 0, TAU); x.arc(cx+S*0.16, cy+S*0.06, S*0.04, 0, TAU); x.fill(); }
    else if(id==='stk-flower'){ for(let i=0;i<8;i++){ const a=i*TAU/8; x.save(); x.translate(cx+Math.cos(a)*S*0.22, cy+Math.sin(a)*S*0.22); x.rotate(a); x.beginPath(); x.ellipse(0, 0, S*0.17, S*0.1, 0, 0, TAU); x.fillStyle='#fff'; x.fill(); x.lineWidth=S*0.012; x.strokeStyle='#f2d46b'; x.stroke(); x.restore(); }
      const g=x.createRadialGradient(cx-S*0.04, cy-S*0.04, S*0.01, cx, cy, S*0.14); g.addColorStop(0, '#ffe46b'); g.addColorStop(1, '#f5a623'); x.fillStyle=g; x.beginPath(); x.arc(cx, cy, S*0.13, 0, TAU); x.fill(); }
    else if(id==='stk-balloon'){ x.strokeStyle='#9a8bb0'; x.lineWidth=S*0.015; x.beginPath(); x.moveTo(cx, S*0.68); x.quadraticCurveTo(cx-S*0.08, S*0.82, cx+S*0.02, S*0.96); x.stroke();
      const g=x.createRadialGradient(cx-S*0.1, S*0.28, S*0.02, cx, S*0.38, S*0.34); g.addColorStop(0, '#ffb3b3'); g.addColorStop(1, '#ec4d5a'); x.fillStyle=g; x.beginPath(); x.ellipse(cx, S*0.38, S*0.25, S*0.3, 0, 0, TAU); x.fill();
      x.beginPath(); x.moveTo(cx-S*0.04, S*0.7); x.lineTo(cx+S*0.04, S*0.7); x.lineTo(cx, S*0.66); x.fill(); x.fillStyle='rgba(255,255,255,.6)'; x.beginPath(); x.ellipse(cx-S*0.1, S*0.26, S*0.04, S*0.08, -0.5, 0, TAU); x.fill(); } },
  /* ảnh cho khay (Studio.img dùng STUDIO_DRAWN) */
  thumb(id){ const s=this.sprite(id); if(!s) return null; const c=document.createElement('canvas'); c.width=c.height=256; const x=c.getContext('2d'), k=Math.min(240/s.width, 240/s.height);
    x.drawImage(s, (256-s.width*k)/2, (256-s.height*k)/2, s.width*k, s.height*k); return c; },
  rect(i, W, H){ const s=this.list()[i]; if(!s) return null; const sp=this.sprite(s.id); if(!sp) return null; const w=s.s*Math.min(W, H*1.2), h=w*sp.height/sp.width; return {x:s.x*W-w/2, y:s.y*H-h/2, w, h}; },
  /* vẽ mỗi khung (W, H: cỡ canvas) */
  draw(ctx, W, H, rec){ const L=this.list(); if(!L.length) return; const t=performance.now()/1000, d=Math.max(1, W/1000);
    L.forEach((s, i)=>{ const r=this.rect(i, W, H); if(!r) return; const bob=Math.sin(t*2.2+i*1.7)*r.h*0.025; ctx.drawImage(this.sprite(s.id), r.x, r.y+bob, r.w, r.h); });
    const a=this._act; if(!rec && a>=0 && a<L.length && performance.now()-this._actAt<3000){ const r=this.rect(a, W, H), bx=r.x+r.w, by=r.y, R=22*((Studio.dpr && Studio.dpr()) || 1);
      ctx.save(); ctx.fillStyle='#ffffffee'; ctx.strokeStyle='#e0607e'; ctx.lineWidth=3*d; ctx.beginPath(); ctx.arc(bx, by, R, 0, Math.PI*2); ctx.fill(); ctx.stroke();
      ctx.fillStyle='#d6336c'; ctx.font='900 '+Math.round(R*1.1)+'px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('✖', bx, by+1); ctx.restore(); } },
  /* chạm trên canvas: ✖ thì bỏ, trúng nhãn thì kéo – trả true nếu đã xử lý */
  down(S, e){ const L=this.list(); if(!L.length) return false; const c=S.state.canvas; if(!c) return false; const b=c.getBoundingClientRect(), k=c.width/b.width, px=(e.clientX-b.left)*k, py=(e.clientY-b.top)*k, W=c.width, H=c.height;
    const a=this._act, rec=S.rec && S.rec.state==='rec';
    if(!rec && a>=0 && a<L.length && performance.now()-this._actAt<3000){ const r=this.rect(a, W, H), R=30*k; if(Math.hypot(px-(r.x+r.w), py-r.y)<=R){ e.preventDefault(); this.remove(S, a); return true; } }
    let hit=-1; for(let i=L.length-1;i>=0;i--){ const r=this.rect(i, W, H); if(r && px>=r.x && px<=r.x+r.w && py>=r.y && py<=r.y+r.h){ hit=i; break; } }
    if(hit<0) return false; e.preventDefault();
    // nhãn được chạm lên trên cùng
    const s=L.splice(hit, 1)[0]; L.push(s); this._act=L.length-1; this._actAt=performance.now();
    const x0=e.clientX, y0=e.clientY, sx=s.x, sy=s.y;
    const mv=ev=>{ s.x=Math.max(0.03, Math.min(0.97, sx+(ev.clientX-x0)/b.width)); s.y=Math.max(0.03, Math.min(0.97, sy+(ev.clientY-y0)/b.height)); this._actAt=performance.now(); };
    const up=()=>{ window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); this._actAt=performance.now(); this.save(); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); return true; }
};
if(typeof STUDIO_DRAWN==='object') STUDIO_STICKER_ITEMS.forEach(i=>{ STUDIO_DRAWN[i.id]=()=>StudioStickers.thumb(i.id); });
