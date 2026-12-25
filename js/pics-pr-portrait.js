'use strict';
/* Tranh công chúa: chân dung (bản 67) – nét mảnh, nhiều chi tiết hơn: mắt có tròng và mi, môi, tóc từng lọn, vương miện đính đá, vòng cổ, váy bèo.
   Vẽ bằng đường cong trong khung đơn vị quanh tâm khuôn mặt (1 đơn vị = R px). Mọi vùng tô được đều là đường khép kín (shape). */
(()=>{
const U=(x,y,R,f,m=1)=>c=>{ c.save(); c.translate(x,y); c.scale(R*m,R); f(c); c.restore(); };
const DARK='#2d2d3a';
/* chế độ có màu (trò Trang điểm công chúa): PAL = bảng màu theo tên vùng, T(tên) đặt vùng sắp vẽ. Tranh tô màu thì PAL = null: vùng được để trống. */
let PAL=null, TONE='', PAINT=false;
const T=t=>{ TONE=t; };
/* bản 85: vẽ "như tranh sơn" cho trò Trang điểm công chúa – mỗi vùng tô bằng dải chuyển màu (sáng từ trên trái), viền cùng tông đậm hơn thay cho nét đen,
   thêm bóng dưới cằm, ánh trên tóc, bóng môi, ánh mắt, nếp váy satin. Tranh tô màu (PAL = null) không đổi. Toạ độ tuyệt đối: tâm mặt (400,290), 1 đơn vị = 120px. */
const PX0=400, PY0=290, PR=120;
const hx=h=>{ const m=/^#([0-9a-f]{6})$/i.exec(h||''); if(!m) return null; const n=parseInt(m[1],16); return [n>>16&255,n>>8&255,n&255]; };
const mix=(h,t,k)=>{ const a=hx(h); if(!a) return h; const b=t==='w'?[255,255,255]:t==='k'?[28,12,30]:hx(t);
  return '#'+a.map((v,i)=>Math.max(0,Math.min(255,Math.round(v+(b[i]-v)*k))).toString(16).padStart(2,'0')).join(''); };
const lin=(c,x0,y0,x1,y1,stops)=>{ const g=c.createLinearGradient(x0,y0,x1,y1); stops.forEach(([t,col])=>g.addColorStop(t,col)); return g; };
const GRAD={
  skin:(c,b)=>{ const g=c.createRadialGradient(PX0-0.32*PR,PY0-0.4*PR,0.08*PR,PX0,PY0+0.3*PR,3.4*PR);
    g.addColorStop(0,mix(b,'w',.32)); g.addColorStop(.3,b); g.addColorStop(.62,mix(b,'k',.07)); g.addColorStop(1,mix(b,'k',.2)); return g; },
  hair:(c,b)=>lin(c,PX0-1.2*PR,PY0-1.9*PR,PX0+0.6*PR,PY0+4.8*PR,[[0,mix(b,'w',.24)],[.2,b],[.55,mix(b,'k',.12)],[.8,b],[1,mix(b,'k',.3)]]),
  dress:(c,b)=>lin(c,PX0-2.7*PR,0,PX0+2.7*PR,0,[[0,mix(b,'k',.25)],[.28,b],[.43,mix(b,'w',.2)],[.58,b],[.8,mix(b,'k',.1)],[1,mix(b,'k',.3)]]),
  frill:(c,b)=>lin(c,0,PY0+1.9*PR,0,PY0+3.8*PR,[[0,mix(b,'w',.5)],[.5,b],[1,mix(b,'k',.14)]]),
  gold:(c,b)=>lin(c,PX0-0.9*PR,PY0-2.4*PR,PX0+0.9*PR,PY0-0.8*PR,[[0,mix(b,'w',.55)],[.3,b],[.48,mix(b,'k',.3)],[.62,mix(b,'w',.4)],[1,mix(b,'k',.2)]]),
  jewel:(c,b)=>lin(c,0,PY0-2.4*PR,0,PY0+2.6*PR,[[0,mix(b,'w',.45)],[.5,b],[1,mix(b,'k',.2)]]),
  white:()=>'#fbfafd'
};
const fillOf=c=>{ const b=PAL[TONE]||'#fff'; return PAINT && GRAD[TONE] && hx(b) ? GRAD[TONE](c,b) : b; };
const lineOf=w=>w>=1.5 ? 'rgba(45,20,35,.9)' : 'rgba(90,45,60,.5)';
/* đường khép kín đối xứng qua trục dọc: nửa phải từ (x0,y0); đoạn [x,y] | [qx,qy,x,y] | [c1x,c1y,c2x,c2y,x,y]; nửa trái tự lật gương */
const sp=(x0,y0,segs)=>c=>{ const C=[]; let px=x0,py=y0; c.moveTo(x0,y0);
  for(const s of segs){ let a; if(s.length===2) a=[px,py,s[0],s[1],s[0],s[1]];
    else if(s.length===4){ const [qx,qy,x,y]=s; a=[px+2/3*(qx-px),py+2/3*(qy-py),x+2/3*(qx-x),y+2/3*(qy-y),x,y]; } else a=s;
    C.push([px,py,...a]); c.bezierCurveTo(...a); px=a[4]; py=a[5]; }
  c.lineTo(-px,py);
  for(let i=C.length-1;i>=0;i--){ const [p0x,p0y,c1x,c1y,c2x,c2y]=C[i]; c.bezierCurveTo(-c2x,c2y,-c1x,c1y,-p0x,p0y); }
  c.closePath(); };
const bumps=(pts,k)=>c=>{ c.moveTo(...pts[0]); for(let i=1;i<pts.length;i++){ const [ax,ay]=pts[i-1],[bx,by]=pts[i], dx=bx-ax, dy=by-ay; c.quadraticCurveTo((ax+bx)/2+dy*k,(ay+by)/2-dx*k,bx,by); } };

/* bộ bút cho một bức: K.S = vùng khép kín (tô được), K.L = nét chi tiết, K.F = tô đặc */
function kit(c, x, y, R){
  const base=c.lineWidth, lw=base*0.6;          // nét mảnh hơn tranh thường; ảnh thu nhỏ (nét 14) vẫn theo tỉ lệ
  c.lineWidth=lw;
  const S=(f,m=1)=>{ if(!PAL) return shape(c, U(x,y,R,f,m)); c.beginPath(); U(x,y,R,f,m)(c); c.fillStyle=fillOf(c); c.fill();
    if(PAINT){ const b=PAL[TONE]; c.save(); c.strokeStyle=hx(b) ? mix(b,'k',.42) : 'rgba(90,45,60,.5)'; c.lineWidth=lw*0.55; c.stroke(); c.restore(); } else c.stroke(); };
  const L=(f,w=1,m=1)=>{ c.beginPath(); U(x,y,R,f,m)(c); c.save(); c.lineWidth=lw*w*(PAINT?0.75:1); if(PAINT) c.strokeStyle=lineOf(w); c.stroke(); c.restore(); };
  const F=(f,col,m=1)=>{ c.beginPath(); U(x,y,R,f,m)(c); c.fillStyle=col; c.fill(); };
  const K={S, L, F, c, both:fn=>{ fn(1); fn(-1); }, done:()=>{ c.lineWidth=base; }};
  /* bản sao của bộ bút, mọi nét dịch xuống dy đơn vị và phóng s lần quanh trục giữa */
  K.at=(dy,s=1)=>{ const w=f=>c2=>{ c2.translate(0,dy); c2.scale(s,s); f(c2); }; const K2={S:(f,m)=>S(w(f),m), L:(f,ww,m)=>L(w(f),ww,m), F:(f,col,m)=>F(w(f),col,m), both:K.both}; return K2; };
  return K;
}
const ell=(x,y,rx,ry,rot=0)=>c=>c.ellipse(x,y,rx,ry,rot,0,Math.PI*2);
const gem=(K,x,y,s)=>{ T('gem'); K.S(c=>{ c.moveTo(x,y-s); c.lineTo(x+s*0.7,y); c.lineTo(x,y+s); c.lineTo(x-s*0.7,y); c.closePath(); });
  if(PAINT){ K.F(c=>{ c.moveTo(x,y-s*0.85); c.lineTo(x+s*0.32,y-s*0.1); c.lineTo(x-s*0.32,y-s*0.1); c.closePath(); },'rgba(255,255,255,.55)'); K.F(ell(x-s*0.2,y+s*0.35,s*0.09,s*0.09),'rgba(255,255,255,.8)'); } };
const spark=(K,x,y,s)=>{ T('spark'); K.S(c=>{ c.moveTo(x,y-s); c.quadraticCurveTo(x+s*0.15,y-s*0.15,x+s,y); c.quadraticCurveTo(x+s*0.15,y+s*0.15,x,y+s); c.quadraticCurveTo(x-s*0.15,y+s*0.15,x-s,y); c.quadraticCurveTo(x-s*0.15,y-s*0.15,x,y-s); c.closePath(); }); };
const rose=(K,x,y,r)=>{ T('flower'); for(let i=0;i<5;i++){ const a=i*Math.PI*2/5-Math.PI/2; K.S(ell(x+Math.cos(a)*r*0.62,y+Math.sin(a)*r*0.62,r*0.52,r*0.44,a)); }
  T('flowerc'); K.S(ell(x,y,r*0.42,r*0.42)); K.L(c=>{ c.arc(x,y,r*0.2,0.3,Math.PI*1.7); },0.8); };
const leaf=(K,x,y,s,rot)=>{ T('leaf'); K.S(c=>{ c.translate(x,y); c.rotate(rot); c.moveTo(0,0); c.quadraticCurveTo(s*0.55,-s*0.45,s,0); c.quadraticCurveTo(s*0.55,s*0.45,0,0); c.closePath(); }); };

/* ---------- khuôn mặt: mắt to có tròng, mi cong, mày, mũi, môi ---------- */
function face(K, o={}){
  T('skin'); K.S(sp(0,-1.25,[[0.66,-1.27,1.07,-0.8,1.06,-0.15],[1.05,0.55,0.76,1.0,0.3,1.2],[0.13,1.28,0,1.28]]));
  const ex=0.47, ey=0.2;
  K.both(m=>{
    if(PAL && PAL.blush){ if(PAINT){ const g=K.c.createRadialGradient(PX0+m*(ex+0.2)*PR,PY0+(ey+0.52)*PR,0,PX0+m*(ex+0.2)*PR,PY0+(ey+0.52)*PR,0.34*PR);
        g.addColorStop(0,PAL.blush); g.addColorStop(1,PAL.blush.replace(/[\d.]+\)$/,'0)')); K.F(ell(ex+0.2,ey+0.52,0.36,0.24), g, m); } else K.F(ell(ex+0.2,ey+0.52,0.26,0.15), PAL.blush, m); }
    T('white'); K.S(c=>{ c.moveTo(ex-0.31,ey+0.05); c.quadraticCurveTo(ex-0.03,ey-0.42,ex+0.32,ey-0.02); c.quadraticCurveTo(ex+0.03,ey+0.32,ex-0.31,ey+0.05); c.closePath(); },m);   // lòng trắng
    T('eye'); K.S(ell(ex,ey-0.02,0.19,0.215),m);                                                                                            // tròng mắt (tô được)
    if(PAINT){ K.F(ell(ex,ey+0.06,0.15,0.11),'rgba(255,255,255,.28)',m); K.F(ell(ex,ey-0.12,0.19,0.1),'rgba(30,15,40,.22)',m); }        // tròng sáng dần xuống dưới, mí trên đổ bóng
    K.F(ell(ex,ey-0.02,0.095,0.115),DARK,m); K.F(ell(ex+0.07,ey-0.11,0.06,0.06),'#fff',m); K.F(ell(ex-0.075,ey+0.08,0.03,0.03),'#fff',m);
    K.L(c=>{ c.moveTo(ex-0.33,ey+0.06); c.quadraticCurveTo(ex-0.03,ey-0.46,ex+0.34,ey-0.05); c.quadraticCurveTo(ex+0.4,ey-0.02,ex+0.46,ey-0.12); },2.0,m);       // mí trên đậm + đuôi mắt
    K.L(c=>{ c.moveTo(ex+0.3,ey-0.14); c.quadraticCurveTo(ex+0.4,ey-0.2,ex+0.45,ey-0.3); c.moveTo(ex+0.2,ey-0.23); c.quadraticCurveTo(ex+0.28,ey-0.32,ex+0.3,ey-0.42); },1.1,m);   // mi cong
    K.L(c=>{ c.moveTo(ex-0.18,ey+0.21); c.quadraticCurveTo(ex+0.06,ey+0.3,ex+0.27,ey+0.13); },0.7,m);                                               // mí dưới
    K.L(c=>{ c.moveTo(ex-0.27,ey-0.6); c.quadraticCurveTo(ex+0.06,ey-0.72,ex+0.38,ey-0.53); },0.9,m);                                               // lông mày mềm
    if(o.blush!==false && !PAL) K.L(c=>{ c.moveTo(ex+0.1,ey+0.46); c.lineTo(ex+0.05,ey+0.54); c.moveTo(ex+0.21,ey+0.46); c.lineTo(ex+0.16,ey+0.54); c.moveTo(ex+0.32,ey+0.46); c.lineTo(ex+0.27,ey+0.54); },0.6,m);
  });
  K.L(c=>{ c.moveTo(-0.02,0.6); c.quadraticCurveTo(0.05,0.68,-0.03,0.7); },0.8);                                                                    // mũi
  T('lip'); K.S(c=>{ c.moveTo(-0.22,0.9); c.quadraticCurveTo(-0.1,0.85,0,0.89); c.quadraticCurveTo(0.1,0.85,0.22,0.9); c.quadraticCurveTo(0,1.22,-0.22,0.9); c.closePath(); });   // môi cười
  K.L(c=>{ c.moveTo(-0.22,0.9); c.quadraticCurveTo(0,0.97,0.22,0.9); },0.7);
  if(PAINT){ K.F(ell(0.1,0.99,0.065,0.025,-0.15),'rgba(255,255,255,.55)');                                              // bóng môi
    K.F(ell(0.05,0.66,0.06,0.03),'rgba(120,60,50,.14)'); K.F(ell(-0.02,0.52,0.035,0.1),'rgba(255,255,255,.22)'); }   // cánh mũi, sống mũi sáng
}
/* ---------- cổ, vai, váy trễ vai có bèo, tay phồng, vòng cổ ---------- */
function bust(K0, o={}){
  const K=K0.at(-0.3);
  // da: cổ + vai + ngực
  T('skin'); K.S(c=>{ c.moveTo(-0.3,1.0); c.lineTo(-0.33,1.7); c.bezierCurveTo(-0.8,2.05,-1.7,2.0,-2.05,2.55); c.lineTo(-2.2,5.0); c.lineTo(2.2,5.0); c.lineTo(2.05,2.55);
    c.bezierCurveTo(1.7,2.0,0.8,2.05,0.33,1.7); c.lineTo(0.3,1.0); c.closePath(); });
  if(PAINT) K.F(ell(0,1.32,0.46,0.24),'rgba(110,45,40,.16)');                                                                // bóng dưới cằm
  K.both(m=>K.L(c=>{ c.moveTo(0.34,1.98); c.quadraticCurveTo(0.8,2.12,1.15,2.1); },0.7,m));                                // xương quai xanh
  // thân váy
  T('dress'); K.S(c=>{ c.moveTo(-1.62,2.78); c.quadraticCurveTo(-0.8,3.2,0,2.92); c.quadraticCurveTo(0.8,3.2,1.62,2.78); c.lineTo(1.5,5.0); c.lineTo(-1.5,5.0); c.closePath(); });
  K.L(c=>{ c.moveTo(0,2.98); c.lineTo(0,5.0); },0.8);
  K.both(m=>K.L(c=>{ c.moveTo(0.55,3.1); c.quadraticCurveTo(0.7,4.0,0.6,5.0); },0.7,m));
  if(PAINT) K.both(m=>{ K.F(c=>{ c.moveTo(0.9,3.0); c.quadraticCurveTo(1.05,4.0,0.95,5.0); c.lineTo(1.12,5.0); c.quadraticCurveTo(1.2,4.0,1.02,3.0); c.closePath(); },'rgba(255,255,255,.16)',m);   // nếp satin
    K.F(c=>{ c.moveTo(0.28,3.05); c.quadraticCurveTo(0.4,4.0,0.3,5.0); c.lineTo(0.42,5.0); c.quadraticCurveTo(0.5,4.0,0.36,3.02); c.closePath(); },'rgba(40,10,30,.12)',m); });
  if(o.bodice==='gems'){ [3.45,3.95,4.45].forEach(v=>gem(K,0,v,0.12)); }
  if(o.bodice==='bow'){ T('bow'); K.both(m=>K.S(c=>{ c.moveTo(0,3.3); c.bezierCurveTo(0.2,3.0,0.62,3.05,0.6,3.32); c.bezierCurveTo(0.62,3.6,0.2,3.62,0,3.3); c.closePath(); },m)); K.S(ell(0,3.3,0.11,0.13)); }
  // bèo cổ váy
  { const p=[]; for(let i=0;i<=10;i++){ const t=i/10, xx=-1.68+3.36*t; p.push([xx, 2.72+0.42*Math.sin(Math.PI*t)*(0.75+0.25*Math.cos(Math.PI*2*t))]); }
    T('frill'); K.S(c=>{ bumps(p,-0.28)(c); c.lineTo(1.62,2.5); c.quadraticCurveTo(0.8,2.86,0,2.62); c.quadraticCurveTo(-0.8,2.86,-1.62,2.5); c.closePath(); }); }
  // tay phồng
  K.both(m=>{ T('dress'); K.S(c=>{ c.moveTo(1.5,2.45); c.bezierCurveTo(1.75,2.0,2.55,2.15,2.6,2.85); c.bezierCurveTo(2.65,3.45,2.2,3.75,1.75,3.6); c.bezierCurveTo(1.55,3.3,1.5,2.9,1.5,2.45); c.closePath(); },m);
    K.L(c=>{ c.moveTo(1.85,2.35); c.quadraticCurveTo(2.0,2.9,1.95,3.55); c.moveTo(2.2,2.4); c.quadraticCurveTo(2.38,2.95,2.25,3.55); },0.7,m);
    T('frill'); K.S(c=>{ c.moveTo(1.72,3.58); c.quadraticCurveTo(2.05,3.86,2.45,3.56); c.lineTo(2.5,3.82); c.quadraticCurveTo(2.08,4.1,1.7,3.84); c.closePath(); },m); });
  // vòng cổ
  if(o.neck!==false){ K.L(c=>{ c.moveTo(-0.34,1.72); c.quadraticCurveTo(0,2.3,0.34,1.72); },0.9);
    for(let i=1;i<6;i++){ const t=i/6, xx=-0.34+0.68*t, yy=1.72+2*(1-t)*t*0.58; if(i!==3){ T('jewel'); K.S(ell(xx,yy,0.05,0.05)); } }
    T('gem'); if(o.neck==='heart') K.S(c=>{ const s=0.13, hx=0, hy=2.16; c.moveTo(hx,hy+s); c.bezierCurveTo(hx-1.5*s,hy-0.1*s,hx-0.7*s,hy-1.25*s,hx,hy-0.45*s); c.bezierCurveTo(hx+0.7*s,hy-1.25*s,hx+1.5*s,hy-0.1*s,hx,hy+s); c.closePath(); });
    else gem(K,0,2.14,0.14); }
}
/* ---------- vương miện đính đá ---------- */
function tiara(K0, y=-1.2){
  const K=K0.at(y*(1-1.3), 1.3);   // to hơn 1,3 lần, chân vẫn ở y
  T('gold'); K.S(c=>{ c.moveTo(-0.78,y+0.22); c.quadraticCurveTo(0,y-0.08,0.78,y+0.22); c.lineTo(0.72,y+0.08); c.lineTo(0.52,y-0.22); c.lineTo(0.38,y-0.02); c.lineTo(0.2,y-0.42); c.lineTo(0.1,y-0.12);
    c.lineTo(0,y-0.62); c.lineTo(-0.1,y-0.12); c.lineTo(-0.2,y-0.42); c.lineTo(-0.38,y-0.02); c.lineTo(-0.52,y-0.22); c.lineTo(-0.72,y+0.08); c.closePath(); });
  T('jewel'); K.S(ell(0,y-0.68,0.07,0.07)); K.both(m=>{ K.S(ell(0.2,y-0.47,0.055,0.055),m); K.S(ell(0.52,y-0.27,0.05,0.05),m); });
  gem(K,0,y-0.22,0.11); T('jewel'); K.both(m=>K.S(ell(0.36,y+0.02,0.055,0.055),m));
}
const earring=(K)=>K.both(m=>{ T('jewel'); K.S(ell(1.0,0.72,0.06,0.06),m); K.S(c=>{ c.moveTo(1.0,0.8); c.quadraticCurveTo(1.13,1.02,1.0,1.1); c.quadraticCurveTo(0.87,1.02,1.0,0.8); c.closePath(); },m); });

/* ---------- các kiểu tóc ---------- */
const HAIR = {
  /* tóc dài buông, rẽ ngôi giữa */
  flow:{
    back(K){ K.S(sp(0,-1.62,[[0.9,-1.68,1.52,-1.12,1.52,-0.2],[1.52,0.5,1.98,0.9,1.88,1.6],[1.8,2.2,2.32,2.55,2.18,3.25],[2.1,3.65,2.4,3.9,2.32,4.2],[0,4.2]]));
      K.both(m=>K.L(c=>{ c.moveTo(1.3,0.3); c.bezierCurveTo(1.32,0.9,1.72,1.2,1.66,1.8); c.bezierCurveTo(1.6,2.4,2.02,2.7,1.94,3.3); c.bezierCurveTo(1.9,3.7,2.1,3.9,2.08,4.2);
        c.moveTo(1.12,1.0); c.bezierCurveTo(1.15,1.5,1.42,1.7,1.42,2.2); c.bezierCurveTo(1.42,2.7,1.7,2.9,1.68,3.4);
        c.moveTo(1.3,-0.9); c.bezierCurveTo(1.4,-0.5,1.38,-0.1,1.4,0.2); },0.7,m)); },
    front(K){ K.both(m=>{ K.S(c=>{ c.moveTo(0,-1.34); c.bezierCurveTo(0.62,-1.42,1.18,-1.02,1.18,-0.35); c.bezierCurveTo(1.18,0.15,1.34,0.55,1.2,1.0); c.bezierCurveTo(1.16,1.18,1.26,1.3,1.4,1.3);
        c.bezierCurveTo(1.2,1.46,0.98,1.34,0.98,1.05); c.bezierCurveTo(1.0,0.7,0.98,0.45,0.94,0.2); c.bezierCurveTo(0.9,-0.2,0.6,-0.55,0,-1.02); c.closePath(); },m);
      K.L(c=>{ c.moveTo(0.18,-1.22); c.bezierCurveTo(0.62,-1.12,0.98,-0.78,1.03,-0.2); c.moveTo(0.4,-1.0); c.bezierCurveTo(0.74,-0.82,0.96,-0.45,1.02,0.35); c.moveTo(1.08,0.3); c.bezierCurveTo(1.14,0.6,1.14,0.85,1.1,1.1); },0.7,m); }); }
  },
  /* búi cao, hai lọn xoăn buông */
  updo:{
    back(K){ K.S(ell(0,-1.72,0.62,0.5)); K.L(c=>{ c.moveTo(-0.4,-1.9); c.quadraticCurveTo(0,-1.5,0.4,-1.9); c.moveTo(-0.5,-1.65); c.quadraticCurveTo(0,-1.3,0.5,-1.65); },0.7);
      K.S(sp(0,-1.42,[[0.8,-1.46,1.32,-1.0,1.3,-0.2],[1.3,0.3,1.2,0.6,1.1,0.8],[0,0.8]])); },
    front(K){ K.both(m=>{ K.S(c=>{ c.moveTo(0,-1.32); c.bezierCurveTo(0.6,-1.4,1.15,-1.0,1.14,-0.3); c.bezierCurveTo(1.13,0.0,1.1,0.25,1.02,0.42);
        c.bezierCurveTo(0.95,0.05,0.85,-0.45,0.5,-0.7); c.bezierCurveTo(0.3,-0.82,0.12,-0.9,0,-0.92); c.closePath(); },m);
      K.L(c=>{ c.moveTo(0.25,-1.2); c.bezierCurveTo(0.65,-1.1,0.95,-0.7,1.02,-0.1); },0.7,m);
      // lọn xoăn buông trước tai
      K.S(c=>{ c.moveTo(1.02,0.3); c.bezierCurveTo(1.32,0.6,0.92,0.9,1.14,1.2); c.bezierCurveTo(1.36,1.5,0.98,1.8,1.16,2.12); c.bezierCurveTo(1.36,1.92,1.44,1.7,1.32,1.45);
        c.bezierCurveTo(1.2,1.2,1.5,0.95,1.36,0.62); c.bezierCurveTo(1.3,0.42,1.18,0.3,1.02,0.3); c.closePath(); },m); }); }
  },
  /* tóc tết một bên vắt qua vai, mái bằng thưa */
  braid:{
    back(K){ K.S(sp(0,-1.6,[[0.9,-1.66,1.44,-1.1,1.42,-0.2],[1.4,0.4,1.34,0.8,1.12,1.02],[0,1.02]])); },
    front(K){ K.S(sp(0,-1.32,[[0.6,-1.4,1.15,-1.0,1.14,-0.3],[1.13,0.1,1.1,0.4,1.02,0.55],[0.98,0.2,0.94,-0.1,0.86,-0.3],[0.7,-0.52,0.56,-0.3],[0.42,-0.56,0.28,-0.32],[0.14,-0.58,0,-0.34]]));
      K.both(m=>K.L(c=>{ c.moveTo(0.2,-1.2); c.quadraticCurveTo(0.3,-0.8,0.28,-0.4); c.moveTo(0.55,-1.12); c.quadraticCurveTo(0.62,-0.8,0.56,-0.38); c.moveTo(0.85,-0.95); c.quadraticCurveTo(0.92,-0.6,0.86,-0.36); },0.7,m));
      // bím tóc vắt qua vai, nằm trước váy
      const seg=[[1.22,1.12],[1.36,1.52],[1.28,1.94],[1.42,2.36],[1.34,2.78],[1.46,3.2]];
      seg.forEach(([bx,by],i)=>{ K.S(c=>{ c.translate(bx,by); c.rotate(i%2?0.4:-0.4); c.ellipse(0,0,0.34,0.27,0,0,Math.PI*2); }); K.L(c=>{ c.translate(bx,by); c.rotate(i%2?0.4:-0.4); c.moveTo(-0.2,0); c.quadraticCurveTo(0,0.1,0.2,0); },0.6); });
      K.S(c=>{ c.moveTo(1.26,3.5); c.quadraticCurveTo(1.44,3.9,1.2,4.2); c.lineTo(1.72,4.2); c.quadraticCurveTo(1.5,3.9,1.64,3.5); c.closePath(); });
      T('bow'); K.S(c=>{ c.moveTo(1.44,3.5); c.bezierCurveTo(1.66,3.22,2.04,3.3,2.0,3.53); c.bezierCurveTo(2.04,3.76,1.66,3.78,1.44,3.5); c.closePath(); });
      K.S(c=>{ c.moveTo(1.44,3.5); c.bezierCurveTo(1.22,3.22,0.84,3.3,0.88,3.53); c.bezierCurveTo(0.84,3.76,1.22,3.78,1.44,3.5); c.closePath(); }); K.S(ell(1.44,3.5,0.1,0.11)); }
  },
  /* tóc xoăn sóng bồng bềnh */
  wavy:{
    back(K){ const R=[[0,-1.7],[0.62,-1.64],[1.16,-1.32],[1.52,-0.82],[1.66,-0.2],[1.62,0.45],[1.86,1.0],[1.78,1.62],[2.06,2.2],[1.94,2.82],[2.22,3.4],[2.1,4.0],[2.3,4.8]];
      K.S(c=>{ bumps(R,0.22)(c); c.lineTo(-2.3,4.8); const Lp=R.slice().reverse().map(([a,b])=>[-a,b]); for(let i=1;i<Lp.length;i++){ const [ax,ay]=Lp[i-1],[bx,by]=Lp[i], dx=bx-ax, dy=by-ay; c.quadraticCurveTo((ax+bx)/2+dy*0.22,(ay+by)/2-dx*0.22,bx,by); } c.closePath(); });
      K.both(m=>K.L(c=>{ c.moveTo(1.5,0.3); c.bezierCurveTo(1.3,0.9,1.9,1.2,1.6,1.9); c.bezierCurveTo(1.4,2.5,2.0,2.8,1.8,3.5); c.bezierCurveTo(1.7,4.0,2.0,4.3,1.9,4.7); },0.7,m)); },
    front(K){ K.both(m=>{ K.S(c=>{ c.moveTo(0,-1.32); c.bezierCurveTo(0.6,-1.4,1.15,-1.0,1.16,-0.3); c.bezierCurveTo(1.3,0.0,1.05,0.3,1.22,0.6); c.bezierCurveTo(1.36,0.9,1.1,1.1,1.2,1.4);
        c.bezierCurveTo(0.95,1.15,1.08,0.85,0.95,0.6); c.bezierCurveTo(0.8,0.3,1.0,0.0,0.86,-0.3); c.bezierCurveTo(0.7,-0.65,0.35,-0.82,0,-0.95); c.closePath(); },m);
      K.L(c=>{ c.moveTo(0.22,-1.2); c.bezierCurveTo(0.62,-1.1,0.95,-0.75,1.0,-0.25); },0.7,m); }); }
  }
};

/* một bức chân dung: tóc sau → vai váy → mặt → tóc trước → vương miện → trang sức → nền */
function portrait(c, o){
  const K=kit(c, 400, 290, 120), H=HAIR[o.hair];
  T('hair'); H.back(K); bust(K, o); face(K, o);
  if(PAINT) K.F(c=>{ c.moveTo(-0.95,-0.7); c.bezierCurveTo(-0.6,-1.05,0.6,-1.05,0.95,-0.7); c.lineTo(0.95,-0.45); c.bezierCurveTo(0.6,-0.8,-0.6,-0.8,-0.95,-0.45); c.closePath(); },'rgba(90,40,40,.13)');   // tóc đổ bóng lên trán
  T('hair'); H.front(K);
  if(PAINT && PAL.hair){ c.save(); c.globalAlpha=.32; c.strokeStyle=mix(PAL.hair,'w',.7); c.lineCap='round';                                   // ánh sáng trên tóc
    [[0.98,-2.45,-1.4,0.07],[0.86,-2.3,-1.55,0.045]].forEach(([r,a0,a1,w])=>{ c.lineWidth=w*PR; c.beginPath(); c.ellipse(PX0,PY0-0.42*PR,r*PR*1.08,r*PR,0,a0,a1); c.stroke(); });
    c.restore(); }
  if(o.tiara!==false) tiara(K, o.hair==='updo' ? -1.22 : -1.2);
  if(o.ear!==false) earring(K);
  if(o.extra) o.extra(K);
  K.done();
}
const snow=(K,x,y,s)=>{ for(let i=0;i<3;i++) K.L(c=>{ c.translate(x,y); c.rotate(i*Math.PI/3); c.moveTo(-s,0); c.lineTo(s,0); c.moveTo(s*0.55,0); c.lineTo(s*0.8,-s*0.25); c.moveTo(s*0.55,0); c.lineTo(s*0.8,s*0.25);
  c.moveTo(-s*0.55,0); c.lineTo(-s*0.8,-s*0.25); c.moveTo(-s*0.55,0); c.lineTo(-s*0.8,s*0.25); },0.8); };

/* cho trò Trang điểm công chúa (js/princess.js): vẽ có màu theo bảng pal; o = {hair, tiara, flowers, ear, neck, bodice, decor} */
const DECOR = {
  spark:K=>{ spark(K,-2.85,-1.85,0.3); spark(K,2.85,-1.85,0.3); spark(K,-2.9,0.2,0.2); spark(K,2.9,0.2,0.2); spark(K,-2.9,-1.2,0.14); spark(K,2.9,-1.2,0.14); },
  rose:K=>{ rose(K,-2.9,-1.9,0.34); leaf(K,-2.5,-1.5,0.45,0.6); rose(K,2.9,-1.9,0.34); leaf(K,2.5,-1.5,0.45,2.5); rose(K,-2.95,0.5,0.24); rose(K,2.95,0.5,0.24); },
  snow:K=>{ snow(K,-2.85,-1.85,0.34); snow(K,2.85,-1.85,0.34); snow(K,-2.9,0.3,0.26); snow(K,2.9,0.3,0.26); snow(K,-2.7,-0.9,0.18); snow(K,2.7,-0.9,0.18); }
};
window.PrPortrait = { hairs:Object.keys(HAIR), decors:Object.keys(DECOR),
  draw(c, o, pal){ PAL=pal||null; PAINT=!!(pal && o.paint);
    try{ portrait(c, Object.assign({}, o, {extra:K=>{ if(o.flowers){ rose(K,-1.0,-1.25,0.26); rose(K,1.0,-1.25,0.26); } if(DECOR[o.decor]) DECOR[o.decor](K); }})); }
    finally{ PAL=null; TONE=''; PAINT=false; } } };

PICS.push(
  {cat:'princess', v2:true, fine:true, vi:'chân dung công chúa tóc mây', en:'portrait: flowing hair', draw(c){
    portrait(c, {hair:'flow', bodice:'gems', neck:'gem', extra:K=>{ spark(K,-2.85,-1.85,0.3); spark(K,2.85,-1.85,0.3); spark(K,-2.9,0.2,0.2); spark(K,2.9,0.2,0.2); spark(K,-2.9,-1.2,0.14); spark(K,2.9,-1.2,0.14); }}); }},
  {cat:'princess', v2:true, fine:true, vi:'chân dung công chúa búi tóc', en:'portrait: ballroom bun', draw(c){
    portrait(c, {hair:'updo', bodice:'bow', neck:'heart', extra:K=>{ rose(K,-2.9,-1.9,0.34); leaf(K,-2.5,-1.5,0.45,0.6); rose(K,2.9,-1.9,0.34); leaf(K,2.5,-1.5,0.45,2.5); spark(K,-2.9,0.4,0.22); spark(K,2.9,0.4,0.22); }}); }},
  {cat:'princess', v2:true, fine:true, vi:'chân dung công chúa tóc tết', en:'portrait: side braid', draw(c){
    portrait(c, {hair:'braid', bodice:'gems', neck:'heart', extra:K=>{ rose(K,-1.0,-1.25,0.26); rose(K,1.0,-1.25,0.26); spark(K,-2.85,-1.85,0.28); spark(K,2.85,-1.85,0.28); spark(K,-2.9,1.0,0.2); }, tiara:false}); }},
  {cat:'princess', v2:true, fine:true, vi:'chân dung công chúa tóc xoăn', en:'portrait: wavy hair', draw(c){
    portrait(c, {hair:'wavy', bodice:'bow', neck:'gem', extra:K=>{ spark(K,-2.85,-1.85,0.3); spark(K,2.85,-1.85,0.3); }}); }},
  {cat:'princess', v2:true, fine:true, vi:'chân dung công chúa mùa đông', en:'portrait: winter', draw(c){
    portrait(c, {hair:'flow', bodice:'gems', neck:'gem', extra:K=>{ snow(K,-2.85,-1.85,0.34); snow(K,2.85,-1.85,0.34); snow(K,-2.9,0.3,0.26); snow(K,2.9,0.3,0.26); snow(K,-2.7,-0.9,0.18); snow(K,2.7,-0.9,0.18); }}); }}
);
/* ---------- bản 103: CÔNG CHÚA TOÀN THÂN – cùng khuôn mặt, kiểu tóc của tranh chân dung; nhiều kiểu váy, tay áo, cách cầm hoa và khung cảnh ----------
   Toạ độ đơn vị quanh tâm mặt (400,140), 1 đơn vị = 54px: vương miện ~y -2, gấu váy ~y 11.8. Thứ tự vẽ từ sau ra trước (shape xoá nét bên dưới). */
const GBG = {
  // phòng khiêu vũ: cột hai bên, rèm, sàn lát ô, đèn chùm nhỏ hai góc
  ballroom(c){ const col=x=>{ shape(c, rect(x,150,70,560)); shape(c, rect(x-14,128,98,26)); shape(c, rect(x-14,706,98,24)); for(let k=1;k<4;k++) curve(c,x+k*17.5,160,x+k*17.5+3,430,x+k*17.5,700); };
    col(30); col(700);
    shape(c, c=>{ c.moveTo(0,0); c.lineTo(250,0); c.bezierCurveTo(200,90,110,120,0,110); c.closePath(); }); shape(c, c=>{ c.moveTo(800,0); c.lineTo(550,0); c.bezierCurveTo(600,90,690,120,800,110); c.closePath(); });
    curve(c,60,0,90,60,40,105); curve(c,150,0,160,70,120,112); curve(c,740,0,710,60,760,105); curve(c,650,0,640,70,680,112);
    shape(c, c=>{ c.moveTo(0,730); c.lineTo(800,730); c.lineTo(800,800); c.lineTo(0,800); c.closePath(); });
    for(let x=-200;x<=1000;x+=100){ c.beginPath(); c.moveTo(400+(x-400)*0.55,730); c.lineTo(x,800); c.stroke(); } curve(c,0,765,400,762,800,765); },
  // ban công lâu đài: tháp hai bên có cờ, trăng sao, lan can
  balcony(c, night){ const tower=(x,w,h)=>{ shape(c, rect(x,800-h,w,h)); shape(c, c=>{ c.moveTo(x-12,800-h); c.lineTo(x+w/2,800-h-w*1.1); c.lineTo(x+w+12,800-h); c.closePath(); });
      shape(c, c=>{ c.moveTo(x+w/2,800-h-w*1.1); c.lineTo(x+w/2,800-h-w*1.1-46); c.lineTo(x+w/2+36,800-h-w*1.1-34); c.lineTo(x+w/2,800-h-w*1.1-22); });
      shape(c, c=>{ c.moveTo(x+w/2-12,800-h+90); c.lineTo(x+w/2-12,800-h+60); c.arc(x+w/2,800-h+60,12,Math.PI,0); c.lineTo(x+w/2+12,800-h+90); c.closePath(); }); };
    tower(20,110,470); tower(670,110,420);
    if(night){ shape(c, c=>{ c.arc(640,95,46,0.6,5.7); c.arc(668,82,40,5.2,1.0,true); c.closePath(); }); for(const [x,y,s] of [[160,70,14],[250,40,9],[560,40,10],[740,200,9],[60,180,8]]) spark0(c,x,y,s); }
    else { cloud(c,190,80,44); cloud(c,620,60,38); }
    shape(c, rect(0,628,800,24)); shape(c, rect(0,770,800,30));
    for(let x=14;x<800;x+=52) shape(c, c=>{ c.moveTo(x,652); c.bezierCurveTo(x-10,690,x+30,700,x+10,720); c.lineTo(x+10,770); c.lineTo(x+22,770); c.lineTo(x+22,720); c.bezierCurveTo(x+2,700,x+42,690,x+32,652); c.closePath(); }); },
  // vườn hồng: bụi hồng hai bên, lối đi, bướm
  garden(c){ cloud(c,150,90,46); cloud(c,660,70,40);
    shape(c, c=>{ c.moveTo(0,600); c.quadraticCurveTo(400,560,800,600); c.lineTo(800,800); c.lineTo(0,800); c.closePath(); });
    shape(c, c=>{ c.moveTo(300,800); c.quadraticCurveTo(360,640,400,600); c.quadraticCurveTo(440,640,500,800); c.closePath(); });
    for(const [x,y] of [[70,560],[730,560]]){ shape(c, blob(x,y,105,7,10)); for(let i=0;i<5;i++){ const a=i*1.25; flower5(c, x+Math.cos(a)*58, y+Math.sin(a)*52, 13); } }
    for(const [x,y,s] of [[150,330,1],[660,300,-1]]){ shape(c, c=>{ c.ellipse(x-16*s,y,18,24,-0.5*s,0,7); }); shape(c, c=>{ c.ellipse(x+16*s,y,18,24,0.5*s,0,7); }); shape(c, c=>{ c.ellipse(x,y+4,5,18,0,0,7); }); } },
  // trời tuyết: đồi, thông phủ tuyết, bông tuyết
  snow(c){ shape(c, c=>{ c.moveTo(0,620); c.quadraticCurveTo(200,560,420,610); c.quadraticCurveTo(620,650,800,590); c.lineTo(800,800); c.lineTo(0,800); c.closePath(); });
    for(const [x,y,s] of [[80,600,1],[720,590,0.9],[170,640,0.7]]){ shape(c, rect(x-10*s,y,20*s,40*s)); for(let k=0;k<3;k++){ const w=(90-k*22)*s, yy=y-k*60*s; shape(c, c=>{ c.moveTo(x-w,yy); c.lineTo(x,yy-90*s); c.lineTo(x+w,yy); c.closePath(); }); } }
    for(const [x,y,s] of [[110,120,22],[690,140,26],[220,260,14],[600,330,16],[60,400,14],[750,430,18]]) flake0(c,x,y,s); },
  // đêm trăng sao
  stars(c){ shape(c, c=>{ c.arc(140,120,58,0.6,5.7); c.arc(168,107,50,5.2,1.0,true); c.closePath(); });
    for(const [x,y,s] of [[300,60,12],[520,40,10],[690,110,16],[740,300,10],[60,330,12],[640,230,8],[250,180,8]]) spark0(c,x,y,s);
    shape(c, c=>{ c.moveTo(0,690); c.quadraticCurveTo(260,640,520,690); c.quadraticCurveTo(680,720,800,680); c.lineTo(800,800); c.lineTo(0,800); c.closePath(); }); }
};
const spark0=(c,x,y,s)=>shape(c, c=>{ c.moveTo(x,y-s); c.quadraticCurveTo(x+s*0.15,y-s*0.15,x+s,y); c.quadraticCurveTo(x+s*0.15,y+s*0.15,x,y+s); c.quadraticCurveTo(x-s*0.15,y+s*0.15,x-s,y); c.quadraticCurveTo(x-s*0.15,y-s*0.15,x,y-s); c.closePath(); });
const flake0=(c,x,y,s)=>{ for(let i=0;i<3;i++){ c.save(); c.translate(x,y); c.rotate(i*Math.PI/3); c.beginPath(); c.moveTo(-s,0); c.lineTo(s,0); c.moveTo(s*0.55,0); c.lineTo(s*0.8,-s*0.25); c.moveTo(s*0.55,0); c.lineTo(s*0.8,s*0.25);
  c.moveTo(-s*0.55,0); c.lineTo(-s*0.8,-s*0.25); c.moveTo(-s*0.55,0); c.lineTo(-s*0.8,s*0.25); c.stroke(); c.restore(); } };
/* gấu váy lượn sóng nối (x0,y) → (x1,y), n vòng; up = cong lên hay xuống */
const bumpsTo=(pts,k)=>c=>{ c.lineTo(...pts[0]); for(let i=1;i<pts.length;i++){ const [ax,ay]=pts[i-1],[bx,by]=pts[i], dx=bx-ax, dy=by-ay; c.quadraticCurveTo((ax+bx)/2+dy*k,(ay+by)/2-dx*k,bx,by); } };
const hemPts=(x0,x1,y,n,dip)=>{ const p=[]; for(let i=0;i<=n;i++){ const t=i/n; p.push([x0+(x1-x0)*t, y+dip*Math.sin(Math.PI*t)]); } return p; };
const SKIRT = {
  ball(K){ T('dress'); K.S(sp(0,4.55,[[0.72,4.55],[1.7,5.6,3.4,8.6,4.05,11.2],[3.0,11.55,1.5,11.65,0,11.65]]));
    K.both(m=>K.L(c=>{ c.moveTo(0.5,4.9); c.bezierCurveTo(0.9,7,1.2,9,1.4,11.5); c.moveTo(0.9,4.8); c.bezierCurveTo(1.8,7,2.6,9,2.9,11.3); },0.7,m));
    // vạt váy ngoài vén thành ba nếp, đính hồng
    T('frill'); for(const [a,b] of [[-2.45,-0.05],[0.05,2.45]]) K.S(c=>{ c.moveTo(a,a<0?7.4:6.6); c.bezierCurveTo((a*2+b)/3,8.6,(a+2*b)/3,8.6,b,b>0?7.4:6.6); c.bezierCurveTo((a+2*b)/3,7.6,(a*2+b)/3,7.6,a,a<0?7.4:6.6); c.closePath(); });
    rose(K,0,6.6,0.32); rose(K,-2.5,7.45,0.3); rose(K,2.5,7.45,0.3);
    T('frill'); { const top=hemPts(-4.05,4.05,11.05,1,0.35), bot=hemPts(4.25,-4.25,11.7,12,0); K.S(c=>{ c.moveTo(...top[0]); c.quadraticCurveTo(0,11.5,4.05,11.05); c.lineTo(4.25,11.7); bumpsTo(bot,0.3)(c); c.closePath(); }); } },
  mermaid(K){ T('dress'); K.S(sp(0,4.55,[[0.72,4.55],[1.05,5.8,1.18,7.1,0.95,8.4],[0.95,8.4],[0,8.4]]));
    K.both(m=>K.L(c=>{ c.moveTo(0.45,4.9); c.bezierCurveTo(0.65,6.2,0.7,7.3,0.55,8.4); },0.7,m));
    T('frill'); const tier=(y0,y1,w0,w1)=>{ K.S(c=>{ c.moveTo(-w0,y0); c.quadraticCurveTo(0,y0+0.25,w0,y0); c.lineTo(w1,y1); bumpsTo(hemPts(w1,-w1,y1,Math.round(w1*3),0),0.3)(c); c.closePath(); }); };
    tier(8.3,9.5,0.95,1.9); tier(9.3,10.55,1.8,2.7); tier(10.4,11.65,2.6,3.5);
    T('bow'); K.S(c=>{ c.moveTo(-0.95,8.25); c.quadraticCurveTo(0,8.55,0.95,8.25); c.lineTo(0.98,8.5); c.quadraticCurveTo(0,8.8,-0.98,8.5); c.closePath(); }); rose(K,0.62,8.55,0.22); },
  tier(K){ T('dress'); const tier=(y0,y1,w0,w1,n)=>{ K.S(c=>{ c.moveTo(-w0,y0); c.quadraticCurveTo(0,y0+0.2,w0,y0); c.lineTo(w1,y1); bumpsTo(hemPts(w1,-w1,y1,n,0),0.32)(c); c.closePath(); });
      K.both(m=>K.L(c=>{ c.moveTo(w0*0.4,y0+0.25); c.quadraticCurveTo(w1*0.45,(y0+y1)/2,w1*0.5,y1-0.15); },0.6,m)); };
    tier(9.0,11.7,3.0,4.1,13); T('frill'); tier(6.8,9.35,2.1,3.2,10); T('dress'); tier(4.55,7.15,0.72,2.3,7);
    for(const [x,y] of [[-1.6,7.05],[0,7.25],[1.6,7.05],[-2.4,9.3],[0,9.5],[2.4,9.3]]) gem(K,x,y,0.13); },
  cape(K){ T('dress'); K.S(sp(0,4.55,[[0.72,4.55],[1.4,6.4,2.6,9.2,3.1,11.5],[2.0,11.7,1.0,11.75,0,11.75]]));
    K.both(m=>K.L(c=>{ c.moveTo(0.5,4.9); c.quadraticCurveTo(1.0,8,1.3,11.6); c.moveTo(0.95,4.8); c.quadraticCurveTo(1.8,8,2.35,11.5); },0.7,m));
    T('frill'); K.S(c=>{ c.moveTo(-3.1,11.35); c.quadraticCurveTo(0,11.85,3.1,11.35); c.lineTo(3.25,11.75); bumpsTo(hemPts(3.25,-3.25,11.85,10,0),0.28)(c); c.closePath(); });
    for(let i=0;i<5;i++) gem(K,0,5.4+i*1.2,0.12); },
  winter(K){ SKIRT.cape(K); }
};
/* áo choàng sau lưng (cape, winter): vẽ trước váy */
const CAPE=K=>{ T('cape'); K.S(sp(0,1.9,[[1.2,1.9],[1.7,2.1,1.9,2.4,1.95,2.8],[3.2,6.0,4.3,9.0,4.55,11.85],[3,11.95,1.5,11.95,0,11.95]]));
  K.both(m=>K.L(c=>{ c.moveTo(2.4,4.2); c.quadraticCurveTo(3.4,8,3.7,11.85); c.moveTo(2.0,5.4); c.quadraticCurveTo(2.5,8.5,2.75,11.85); },0.7,m));
};
const ARMS = {
  // hai tay chụm trước bụng (cầm bó hoa / bông hồng)
  hold(K,sleeve){ K.both(m=>{ T(sleeve==='long'?'dress':'skin'); K.S(c=>{ c.moveTo(1.62,2.45); c.bezierCurveTo(1.9,3.0,2.05,3.6,1.98,4.05); c.bezierCurveTo(1.6,4.6,1.0,4.95,0.5,5.15); c.lineTo(0.36,4.88);
        c.bezierCurveTo(0.85,4.68,1.35,4.35,1.58,3.95); c.bezierCurveTo(1.55,3.4,1.42,2.95,1.3,2.62); c.closePath(); },m);
      if(sleeve==='long'){ T('frill'); K.S(c=>{ c.moveTo(0.62,5.12); c.lineTo(0.42,4.78); c.quadraticCurveTo(0.6,4.62,0.78,4.66); c.lineTo(0.95,5.0); c.closePath(); },m); } }); },
  // hai tay buông, nâng nhẹ vạt váy
  down(K,sleeve){ K.both(m=>{ T(sleeve==='long'?'dress':'skin'); K.S(c=>{ c.moveTo(1.62,2.45); c.bezierCurveTo(1.92,3.1,2.0,3.7,1.98,4.1); c.bezierCurveTo(2.1,4.6,2.3,5.1,2.38,5.45); c.lineTo(2.05,5.5);
        c.bezierCurveTo(1.92,5.1,1.7,4.6,1.6,4.1); c.bezierCurveTo(1.58,3.6,1.45,3.0,1.3,2.62); c.closePath(); },m);
      if(sleeve==='long'){ T('frill'); K.S(c=>{ c.moveTo(1.98,5.15); c.lineTo(2.4,5.08); c.lineTo(2.46,5.35); c.lineTo(2.0,5.42); c.closePath(); },m); }
      T('skin'); K.S(ell(2.24,5.72,0.2,0.27,-0.3),m); }); }
};
function gownBody(K, o){
  // cổ, vai
  T('skin'); K.S(c=>{ c.moveTo(-0.3,1.0); c.lineTo(-0.32,1.62); c.bezierCurveTo(-0.7,1.92,-1.3,1.9,-1.62,2.3); c.lineTo(-1.62,3.1); c.lineTo(1.62,3.1); c.lineTo(1.62,2.3); c.bezierCurveTo(1.3,1.9,0.7,1.92,0.32,1.62); c.lineTo(0.3,1.0); c.closePath(); });
  K.both(m=>K.L(c=>{ c.moveTo(0.34,1.88); c.quadraticCurveTo(0.75,2.0,1.08,1.98); },0.6,m));
  SKIRT[o.skirt](K);
  // thân váy ôm, eo nhọn
  T('dress'); K.S(c=>{ c.moveTo(-1.5,2.55); c.quadraticCurveTo(-0.75,3.0,0,2.78); c.quadraticCurveTo(0.75,3.0,1.5,2.55); c.bezierCurveTo(1.3,3.4,0.85,4.0,0.74,4.6); c.lineTo(0,4.95); c.lineTo(-0.74,4.6); c.bezierCurveTo(-0.85,4.0,-1.3,3.4,-1.5,2.55); c.closePath(); });
  K.L(c=>{ c.moveTo(0,2.85); c.lineTo(0,4.9); },0.6); K.both(m=>K.L(c=>{ c.moveTo(0.55,2.95); c.quadraticCurveTo(0.5,3.9,0.42,4.75); },0.6,m));
  if(o.gems) [3.3,3.8,4.3].forEach(v=>gem(K,0,v,0.1));
  // bèo cổ váy
  { const p=hemPts(-1.55,1.55,2.58,10,0.42); T('frill'); K.S(c=>{ bumps(p,-0.26)(c); c.lineTo(1.5,2.4); c.quadraticCurveTo(0.75,2.78,0,2.56); c.quadraticCurveTo(-0.75,2.78,-1.5,2.4); c.closePath(); }); }
  ARMS[o.hold==='none'?'down':'hold'](K, o.sleeve);
  // tay áo
  if(o.sleeve==='puff') K.both(m=>{ T('dress'); K.S(c=>{ c.moveTo(1.3,2.35); c.bezierCurveTo(1.55,1.95,2.3,2.05,2.35,2.7); c.bezierCurveTo(2.4,3.2,2.0,3.42,1.66,3.28); c.bezierCurveTo(1.46,3.02,1.36,2.72,1.3,2.35); c.closePath(); },m);
    K.L(c=>{ c.moveTo(1.6,2.2); c.quadraticCurveTo(1.75,2.7,1.72,3.22); c.moveTo(1.95,2.22); c.quadraticCurveTo(2.12,2.7,2.02,3.25); },0.6,m);
    T('frill'); K.S(c=>{ c.moveTo(1.6,3.24); c.quadraticCurveTo(1.95,3.5,2.3,3.2); c.lineTo(2.34,3.42); c.quadraticCurveTo(1.95,3.72,1.58,3.46); c.closePath(); },m); });
  if(o.sleeve==='off') K.both(m=>{ T('frill'); K.S(c=>{ c.moveTo(1.4,2.62); c.bezierCurveTo(1.7,2.5,1.95,2.55,2.06,2.7); c.lineTo(2.1,3.0); c.bezierCurveTo(1.9,2.85,1.65,2.85,1.45,2.95); c.closePath(); },m); });
  if(o.sleeve==='long') K.both(m=>{ T('dress'); K.S(c=>{ c.moveTo(1.3,2.4); c.bezierCurveTo(1.6,2.1,2.1,2.25,2.05,2.8); c.bezierCurveTo(1.95,3.0,1.6,3.0,1.42,2.85); c.closePath(); },m); });
  // đai eo
  T('bow'); K.S(c=>{ c.moveTo(-0.76,4.48); c.quadraticCurveTo(0,4.72,0.76,4.48); c.lineTo(0.74,4.66); c.quadraticCurveTo(0,4.9,-0.74,4.66); c.closePath(); });
  // hoa trên tay
  if(o.hold==='bouquet'){ leaf(K,-0.75,5.2,0.55,2.6); leaf(K,0.75,5.2,0.55,0.55); leaf(K,-0.3,5.6,0.5,2.0); leaf(K,0.3,5.6,0.5,1.1);
    T('bow'); K.S(c=>{ c.moveTo(-0.08,5.55); c.quadraticCurveTo(-0.35,6.1,-0.3,6.55); c.lineTo(-0.12,6.5); c.quadraticCurveTo(-0.12,6.0,0.04,5.6); c.closePath(); }); K.S(c=>{ c.moveTo(0.08,5.55); c.quadraticCurveTo(0.35,6.1,0.32,6.5); c.lineTo(0.14,6.5); c.quadraticCurveTo(0.12,6.0,-0.04,5.6); c.closePath(); });
    rose(K,-0.45,5.25,0.27); rose(K,0.45,5.25,0.27); rose(K,0,5.5,0.25); rose(K,0,4.98,0.3); }
  if(o.hold==='rose'){ leaf(K,0.15,5.4,0.45,0.9); T('leaf'); K.S(c=>{ c.moveTo(-0.04,5.1); c.lineTo(-0.1,6.4); c.lineTo(0.0,6.4); c.lineTo(0.05,5.1); c.closePath(); }); rose(K,0,4.98,0.3); }
  // vòng cổ
  K.L(c=>{ c.moveTo(-0.33,1.45); c.quadraticCurveTo(0,2.0,0.33,1.45); },0.8);
  T('gem'); if(o.neck==='heart') K.S(heart(0,1.85,0.12)); else gem(K,0,1.86,0.13);
}
function gownPrincess(c, o){
  const K=kit(c, 400, 140, 54), H=HAIR[o.hair];
  if(GBG[o.bg]) GBG[o.bg](c, o.night);
  if(o.skirt==='cape' || o.skirt==='winter') CAPE(K);
  T('hair'); H.back(K); gownBody(K, o); face(K, o); T('hair'); H.front(K);
  tiara(K, o.hair==='updo' ? -1.22 : -1.2); earring(K);
  if(o.skirt==='winter'){ T('fur'); K.S(c=>{ c.moveTo(-1.95,2.75); bumpsTo(hemPts(-1.95,1.95,2.55,9,0.2).slice(0),0.35)(c); c.quadraticCurveTo(0,3.2,-1.95,2.75); c.closePath(); }); }
  K.done();
}
PICS.push(...[
  ['công chúa váy xòe dạ hội','gown: ball gown on the stairs',{hair:'flow', skirt:'ball', sleeve:'puff', hold:'bouquet', bg:'ballroom', gems:true}],
  ['công chúa váy đuôi cá','gown: mermaid dress on the balcony',{hair:'wavy', skirt:'mermaid', sleeve:'off', hold:'none', bg:'balcony'}],
  ['công chúa váy tầng bèo','gown: tiered dress in the rose garden',{hair:'braid', skirt:'tier', sleeve:'puff', hold:'rose', bg:'garden'}],
  ['công chúa áo choàng dưới trăng','gown: cape under the moon',{hair:'updo', skirt:'cape', sleeve:'long', hold:'bouquet', bg:'balcony', night:true, neck:'heart'}],
  ['công chúa mùa đông','gown: winter princess',{hair:'flow', skirt:'winter', sleeve:'long', hold:'none', bg:'snow', gems:true}],
  ['công chúa vườn hồng','gown: princess in the garden',{hair:'wavy', skirt:'ball', sleeve:'off', hold:'none', bg:'garden', neck:'heart'}],
  ['công chúa khiêu vũ','gown: ballroom dance',{hair:'updo', skirt:'tier', sleeve:'puff', hold:'none', bg:'ballroom'}],
  ['công chúa đêm sao','gown: starry night',{hair:'braid', skirt:'mermaid', sleeve:'long', hold:'rose', bg:'stars', gems:true}]
].map(([vi,en,o])=>({cat:'princess', v2:true, fine:true, vi, en, draw(c){ gownPrincess(c, o); }})));
})();
