'use strict';
/* Tranh công chúa: figures (vẽ lại: mặt cô bé đồng nhất, váy xoè đẹp) */
(()=>{
/* ---- khung đơn vị: vẽ đường theo toạ độ (u,v) quanh tâm (x,y), 1 đơn vị = R px; m=-1 để lật gương ---- */
const U=(x,y,R,f,m=1)=>c=>{ c.save(); c.translate(x,y); c.scale(R*m,R); f(c); c.restore(); };
const S=(c,x,y,R,f,m=1)=>shape(c,U(x,y,R,f,m));
const L=(c,x,y,R,f,lw,m=1)=>{ c.beginPath(); U(x,y,R,f,m)(c); c.save(); if(lw) c.lineWidth=lw; c.stroke(); c.restore(); };
const F=(c,x,y,R,f,col,m=1)=>{ c.beginPath(); U(x,y,R,f,m)(c); c.fillStyle=col; c.fill(); };
/* đường khép kín đối xứng: nửa phải từ (x0,y0), đoạn [x,y] | [qx,qy,x,y] | [c1x,c1y,c2x,c2y,x,y]; nửa trái tự lật gương */
const sp=(x0,y0,segs)=>c=>{ const C=[]; let px=x0,py=y0; c.moveTo(x0,y0);
  for(const s of segs){ let a; if(s.length===2) a=[px,py,s[0],s[1],s[0],s[1]];
    else if(s.length===4){ const [qx,qy,x,y]=s; a=[px+2/3*(qx-px),py+2/3*(qy-py),x+2/3*(qx-x),y+2/3*(qy-y),x,y]; } else a=s;
    C.push([px,py,...a]); c.bezierCurveTo(...a); px=a[4]; py=a[5]; }
  c.lineTo(-px,py);
  for(let i=C.length-1;i>=0;i--){ const [p0x,p0y,c1x,c1y,c2x,c2y]=C[i]; c.bezierCurveTo(-c2x,c2y,-c1x,c1y,-p0x,p0y); }
  c.closePath(); };
/* chuỗi vòng cung (mép váy, tóc xoăn) */
const bumpSegs=(pts,k)=>{ const out=[]; for(let i=1;i<pts.length;i++){ const [ax,ay]=pts[i-1],[bx,by]=pts[i], dx=bx-ax, dy=by-ay; out.push([(ax+bx)/2+dy*k,(ay+by)/2-dx*k,bx,by]); } return out; };
const hemPts=(x1,x2,y,n,sag)=>{ const p=[]; for(let i=0;i<=n;i++){ const x=x1+(x2-x1)*i/n, t=x/Math.max(Math.abs(x1),Math.abs(x2)); p.push([x,y+sag*(1-t*t)]); } return p; };
/* tay/chân cong mềm: đường cong bậc 2 (x1,y1)→(bx,by)→(x2,y2), bề rộng w1→w2 */
const bent=(x1,y1,bx,by,x2,y2,w1,w2)=>c=>{ const N=20, A=[], B=[];
  for(let i=0;i<=N;i++){ const t=i/N, u=1-t, px=u*u*x1+2*u*t*bx+t*t*x2, py=u*u*y1+2*u*t*by+t*t*y2;
    const dx=2*u*(bx-x1)+2*t*(x2-bx), dy=2*u*(by-y1)+2*t*(y2-by), l=Math.hypot(dx,dy)||1, w=w1+(w2-w1)*t;
    A.push([px-dy/l*w,py+dx/l*w]); B.push([px+dy/l*w,py-dx/l*w]); }
  c.moveTo(...A[0]); A.forEach(p=>c.lineTo(...p));
  const a2=Math.atan2(y2-by,x2-bx); c.arc(x2,y2,w2,a2+Math.PI/2,a2-Math.PI/2,true);
  for(let i=N;i>=0;i--) c.lineTo(...B[i]);
  const a1=Math.atan2(by-y1,bx-x1); c.arc(x1,y1,w1,a1-Math.PI/2,a1+Math.PI/2,true); c.closePath(); };
const bowP=c=>{ c.moveTo(0,0); c.bezierCurveTo(0.35,-0.6,1,-0.55,1,0); c.bezierCurveTo(1,0.55,0.35,0.6,0,0); c.closePath();
  c.moveTo(0,0); c.bezierCurveTo(-0.35,-0.6,-1,-0.55,-1,0); c.bezierCurveTo(-1,0.55,-0.35,0.6,0,0); c.closePath(); };
const bow=(c,x,y,s,rot=0,tails=true)=>{
  if(tails) S(c,x,y,s,c=>{ c.rotate(rot); c.moveTo(-0.1,0.1); c.lineTo(-0.5,0.95); c.lineTo(-0.15,0.8); c.lineTo(0,1.0); c.lineTo(0,0.1); c.closePath(); c.moveTo(0.1,0.1); c.lineTo(0.5,0.95); c.lineTo(0.15,0.8); c.lineTo(0,1.0); c.lineTo(0,0.1); c.closePath(); });
  S(c,x,y,s,c=>{ c.rotate(rot); bowP(c); }); S(c,x,y,s,c=>{ c.rotate(rot); c.ellipse(0,0,0.24,0.3,0,0,Math.PI*2); }); };
const sparkle=(c,x,y,s)=>shape(c, c=>{ c.moveTo(x,y-s); c.quadraticCurveTo(x+s*0.15,y-s*0.15,x+s,y); c.quadraticCurveTo(x+s*0.15,y+s*0.15,x,y+s); c.quadraticCurveTo(x-s*0.15,y+s*0.15,x-s,y); c.quadraticCurveTo(x-s*0.15,y-s*0.15,x,y-s); c.closePath(); });
const corners=(c,a)=>{ a.forEach(([x,y,s,t])=>t==='h'?shape(c,heart(x,y,s)):t==='s'?shape(c,starP(x,y,s,s*0.45)):sparkle(c,x,y,s)); };
const DARK='#2d2d3a';

/* ---------- cô bé: tóc sau → thân (o.body) → mặt → tóc trước → mái → vương miện ---------- */
function girl(c,x,y,R,o={}){
  const hair=o.hair||'long', lw=Math.max(5,Math.min(9,R*0.065));
  const H=(f,m=1)=>S(c,x,y,R,f,m);
  /* tóc phía sau */
  if(hair==='long') H(sp(0,-1.22,[[0.75,-1.24,1.3,-0.7,1.3,0.1],[1.3,0.8,1.6,1.3,1.5,1.9],[1.42,2.3,1.68,2.55,1.48,2.85],[1.22,3.05,1.0,2.8],[0.75,3.02,0.5,2.75],[0,2.75]]));
  if(hair==='curly'){ const p=[]; for(let i=0;i<=13;i++){ const a=Math.PI*(0.72+1.56*i/13); p.push([1.45*Math.cos(a),0.1+1.38*Math.sin(a)]); }
    H(c=>{ c.moveTo(...p[0]); bumpSegs(p,0.32).forEach(s=>c.quadraticCurveTo(...s)); c.closePath(); }); }
  if(hair==='bob') H(sp(0,-1.22,[[0.75,-1.24,1.25,-0.75,1.22,0.0],[1.2,0.4,1.22,0.62,1.42,0.82],[1.12,1.0,0.85,0.8],[0,0.8]]));
  if(hair==='bun') H(circ(0,-1.55,0.38));
  if(hair==='pony') H(c=>{ c.moveTo(0.7,-0.95); c.bezierCurveTo(1.35,-1.6,2.0,-1.0,1.8,-0.2); c.bezierCurveTo(1.68,0.4,1.95,0.95,1.62,1.55);
    c.bezierCurveTo(1.55,1.1,1.28,0.8,1.33,0.3); c.bezierCurveTo(1.38,-0.3,1.2,-0.65,0.8,-0.55); c.closePath(); });
  if(o.body) o.body();
  /* mặt */
  H(ell(0,0,1,0.95));
  const ex=0.37, ey=0.14;
  for(const m of [1,-1]){
    if(o.closed){ L(c,x,y,R,c=>{ c.arc(ex,ey-0.06,0.14,0.15*Math.PI,0.85*Math.PI); },lw,m);
      L(c,x,y,R,c=>{ c.moveTo(ex+0.12,ey+0.01); c.lineTo(ex+0.21,ey+0.08); c.moveTo(ex+0.05,ey+0.07); c.lineTo(ex+0.1,ey+0.16); },lw*0.8,m); }
    else { F(c,x,y,R,ell(ex,ey,0.13,0.17),DARK,m); F(c,x,y,R,circ(ex+0.045,ey-0.065,0.05),'#fff',m); F(c,x,y,R,circ(ex-0.04,ey+0.07,0.022),'#fff',m);
      L(c,x,y,R,c=>{ c.moveTo(ex+0.07,ey-0.14); c.lineTo(ex+0.13,ey-0.24); c.moveTo(ex+0.12,ey-0.07); c.lineTo(ex+0.22,ey-0.13); },lw*0.85,m); }
    H(ell(0.6,0.46,0.13,0.08),m);
  }
  L(c,x,y,R,c=>c.arc(0,0.3,0.05,0.15*Math.PI,0.85*Math.PI),lw*0.8);
  L(c,x,y,R,c=>c.arc(0,0.44,0.16,0.2*Math.PI,0.8*Math.PI),lw);
  /* tóc phía trước */
  if(hair==='long' && o.locks) for(const m of [1,-1]) H(c=>{ c.moveTo(0.92,0.0); c.bezierCurveTo(1.1,0.5,0.95,0.95,1.1,1.4); c.bezierCurveTo(1.25,1.8,1.05,2.1,1.2,2.5);
    c.bezierCurveTo(1.6,2.25,1.55,1.85,1.45,1.5); c.bezierCurveTo(1.35,1.1,1.55,0.6,1.25,-0.1); c.closePath(); },m);
  if(hair==='braids') for(const m of [1,-1]){
    H(c=>{ c.moveTo(1.12,1.85); c.lineTo(0.96,2.2); c.quadraticCurveTo(1.12,2.3,1.28,2.2); c.closePath(); },m);
    [1.55,1.25,0.95,0.65].forEach((v,i)=>H(ell(1.1,v,0.21,0.19,(i%2?0.25:-0.25)),m));
    bow(c,x+m*1.1*R,y+1.8*R,R*0.22);
  }
  /* mái tóc */
  H(sp(0,-1.22,[[0.7,-1.22,1.15,-0.8,1.14,-0.1],[1.13,0.15,1.1,0.3,1.05,0.36],[0.98,0.38,0.93,0.3],[0.92,0.0,0.85,-0.3,0.66,-0.44],[0.495,-0.19,0.33,-0.46],[0.165,-0.2,0,-0.48]]));
  if(hair==='pony') bow(c,x+0.78*R,y-1.0*R,R*0.32,0.5);
  const cr=o.crown||'crown';
  if(hair==='bob' && cr==='none'){ H(c=>{ c.ellipse(0,-0.05,1.24,1.26,0,-0.93*Math.PI,-0.07*Math.PI); c.ellipse(0,-0.05,1.06,1.08,0,-0.07*Math.PI,-0.93*Math.PI,true); c.closePath(); });
    bow(c,x+0.62*R,y-1.08*R,R*0.34,0.35); }
  /* vương miện / vòng tiara */
  if(cr==='crown'){ H(c=>{ c.moveTo(-0.5,-1.0); c.lineTo(-0.62,-1.55); c.lineTo(-0.3,-1.3); c.lineTo(0,-1.7); c.lineTo(0.3,-1.3); c.lineTo(0.62,-1.55); c.lineTo(0.5,-1.0); c.quadraticCurveTo(0,-1.12,-0.5,-1.0); c.closePath(); });
    for(const [u,v,r] of [[-0.62,-1.57,0.08],[0.62,-1.57,0.08],[0,-1.74,0.09]]) H(circ(u,v,r));
    if(R>60) H(heart(0,-1.28,0.11)); }
  if(cr==='tiara'){ const t=o.tiaraY||0; H(sp(0,-1.52+t,[[0.1,-1.28+t,0.22,-1.2+t],[0.32,-1.38+t,0.45,-1.16+t],[0.56,-1.05+t,0.64,-0.96+t],[0.3,-1.12+t,0,-1.12+t]]));
    if(R>60) H(heart(0,-1.28+t,0.1)); }
}

/* ---------- váy dạ hội (toạ độ theo mặt; R = bán kính mặt) ---------- */
const WY=2.6;
function gown(c,x,y,R,o={}){
  const w=o.w||2.95, h=o.h||5.3, P=(f,m=1)=>S(c,x,y,R,f,m);
  if(o.legs) o.legs(P);
  if(o.shoes!==false) for(const m of [1,-1]) P(ell(0.42,h+0.4,0.34,0.2),m);
  P(c=>{ c.moveTo(-0.2,0.7); c.quadraticCurveTo(-0.14,1.0,-0.19,1.45); c.lineTo(0.19,1.45); c.quadraticCurveTo(0.14,1.0,0.2,0.7); c.closePath(); });
  const side=o.wide?[1.9,WY,w-0.3,3.2,w,h]:[1.05,3.2,w-0.25,h-1.6,w,h];
  P(sp(0,WY,[[0.5,WY],side,...bumpSegs(hemPts(w,0,h,o.n||6,0.18),0.32)]));
  if(o.over!==false){ const ow=w*0.74, oh=WY+(h-WY)*0.56, os=o.wide?[1.6,WY,ow-0.4,3.0,ow,oh]:[0.95,3.0,ow-0.25,oh-1.0,ow,oh];
    P(sp(0,WY,[[0.5,WY],os,...bumpSegs(hemPts(ow,0,oh,o.on||5,0.12),0.34)]));
    if(o.decor!==false){ const yb=(oh+h)/2+0.12, hs=Math.min(0.24,(h-oh)*0.18);
      [[0,'h'],[0.8,'s'],[-0.8,'s'],[1.6,'h'],[-1.6,'h']].forEach(([u,t])=>{ if(Math.abs(u)<w*0.6){ const X=u*Math.max(w/2.95,0.9); t==='h'?P(heart(X,yb,hs)):P(starP(X,yb+0.03,hs*1.15,hs*0.5)); } });
      for(const m of [1,-1]) P(heart(0.5*ow,WY+(oh-WY)*0.6,0.17),m); }
  } else if(o.decor!==false) for(const u of [-0.55,0,0.55]) P(heart(u*w/1.6,h-0.55,0.17));
  P(sp(0,1.36,[[0.2,1.36,0.3,1.08],[0.78,1.16],[0.84,1.65,0.66,2.15,0.56,2.65],[0,2.65]]));
  if(o.heart!==false) P(heart(0,1.85,0.2));
  P(rrect(-0.56,2.4,1.12,0.32,0.12));
  bow(c,x,y+2.56*R,R*0.32);
  if(o.arms) o.arms(P);
  for(const m of [1,-1]) P(ell(0.86,1.28,0.4,0.32,0.45),m);
  if(o.after) o.after(P);
}
/* tay mềm + bàn tay tròn */
const arm=(P,a,m=1,w1=0.26,w2=0.19)=>{ P(bent(a[0],a[1],a[2],a[3],a[4],a[5],w1,w2),m); P(ell(a[4],a[5],w2*1.25,w2*1.05,Math.atan2(a[5]-a[3],a[4]-a[2])),m); };
const DOWN=[0.98,1.42,1.38,2.1,1.3,2.78];

/* tranh chân dung: thân trên + tay áo bồng */
function bust(c,x,y,R,o={}){ const Y=y+2.62*R, P=(f,m=1)=>S(c,x,y,R,f,m);
  c.save(); c.beginPath(); c.rect(0,0,800,Y+5); c.clip();
  P(c=>{ c.moveTo(-0.2,0.7); c.quadraticCurveTo(-0.14,1.0,-0.19,1.45); c.lineTo(0.19,1.45); c.quadraticCurveTo(0.14,1.0,0.2,0.7); c.closePath(); });
  for(const m of [1,-1]) P(bent(1.25,1.5,1.45,2.2,1.42,2.95,0.34,0.32),m);
  P(sp(0,1.4,[[0.26,1.38,0.36,1.1],[0.95,1.22],[1.12,1.7,1.08,2.2,1.08,2.8],[0,2.8]]));
  for(const m of [1,-1]) P(ell(1.12,1.4,0.5,0.4,0.3),m);
  c.restore(); line(c,x-1.78*R,Y,x+1.78*R,Y);
  if(o.neck==='bow') bow(c,x,y+1.52*R,R*0.32);
  else P(heart(0,1.8,0.2));
  if(o.decor) for(const m of [1,-1]) P(starP(0.62,2.28,0.17,0.075),m);
}

const portrait=(c,x,y,R,o,bo={})=>{ c.save(); c.beginPath(); c.rect(0,0,800,y+2.62*R+5); c.clip(); girl(c,x,y,R,{...o,body:()=>bust(c,x,y,R,bo)}); c.restore(); line(c,x-1.78*R,y+2.62*R,x+1.78*R,y+2.62*R); };
/* ---------- cún con ---------- */
function puppy(c,x,y,k){
  shape(c, ell(x+64*k,y+74*k,36*k,17*k,-0.7));
  shape(c, ell(x,y+76*k,74*k,76*k));
  for(const m of [1,-1]) shape(c, ell(x+m*60*k,y+132*k,40*k,22*k));
  for(const m of [1,-1]){ shape(c, bent(x+m*26*k,y+60*k,x+m*27*k,y+95*k,x+m*26*k,y+128*k,24*k,24*k)); shape(c, ell(x+m*28*k,y+140*k,30*k,17*k)); }
  shape(c, ell(x,y-40*k,74*k,62*k));
  for(const m of [1,-1]) shape(c, ell(x+m*68*k,y-24*k,26*k,48*k,m*0.35));
  shape(c, ell(x,y-2*k,34*k,24*k));
  c.beginPath(); c.ellipse(x,y-16*k,12*k,9*k,0,0,Math.PI*2); c.fillStyle=DARK; c.fill();
  line(c,x,y-8*k,x,y+4*k); arcLine(x-10*k,y+2*k,10*k,0.1*Math.PI,0.9*Math.PI)(c); arcLine(x+10*k,y+2*k,10*k,0.1*Math.PI,0.9*Math.PI)(c);
  for(const m of [1,-1]){ dot(c,x+m*30*k,y-48*k,11*k); c.beginPath(); c.arc(x+m*30*k+4*k,y-53*k,4*k,0,Math.PI*2); c.fillStyle='#fff'; c.fill(); }
  shape(c, c=>{ c.moveTo(x-48*k,y+20*k); c.quadraticCurveTo(x,y+40*k,x+48*k,y+20*k); c.lineTo(x+50*k,y+40*k); c.quadraticCurveTo(x,y+62*k,x-50*k,y+40*k); c.closePath(); });
  shape(c, heart(x,y+66*k,16*k));
}

/* ======================= TRANH ======================= */
PICS.push(
  {cat:'princess', v2:true, vi:'công chúa tóc dài', en:'the long-haired princess', draw(c){
    portrait(c,400,300,148,{hair:'long',locks:true,crown:'crown'},{decor:true});
    corners(c,[[95,120,40,'h'],[705,120,32,'s'],[90,560,30,'x'],[710,560,40,'h']]);
  }},
  {cat:'princess', v2:true, vi:'công chúa tóc tết', en:'the princess with braids', draw(c){
    portrait(c,400,300,148,{hair:'braids',crown:'tiara'},{neck:'bow'});
    corners(c,[[100,130,34,'s'],[700,130,40,'h'],[95,600,40,'h'],[705,600,30,'x']]);
  }},
  {cat:'princess', v2:true, vi:'công chúa búi tóc cao', en:'the princess with a bun', draw(c){
    portrait(c,400,330,140,{hair:'bun',crown:'tiara',tiaraY:0.2},{decor:true});
    corners(c,[[100,140,30,'x'],[700,140,38,'h'],[100,600,38,'s'],[700,600,30,'x']]);
  }},
  {cat:'princess', v2:true, vi:'công chúa tóc xoăn', en:'the curly-haired princess', draw(c){
    portrait(c,400,310,140,{hair:'curly',crown:'crown'},{neck:'bow'});
    corners(c,[[90,110,30,'s'],[710,110,30,'s'],[85,640,30,'h'],[715,640,30,'h']]);
  }},
  {cat:'princess', v2:true, vi:'công chúa buộc tóc đuôi ngựa', en:'the princess with a ponytail', draw(c){
    portrait(c,370,305,145,{hair:'pony',crown:'tiara'},{decor:true});
    corners(c,[[90,120,38,'h'],[700,640,30,'x'],[95,620,30,'s']]);
  }},
  {cat:'princess', v2:true, vi:'công chúa tóc ngắn', en:'the princess with a bob', draw(c){
    portrait(c,400,300,148,{hair:'bob',crown:'none'},{neck:'bow',decor:true});
    corners(c,[[100,120,34,'s'],[700,120,34,'s'],[95,600,36,'h'],[705,600,36,'h']]);
  }},
  {cat:'princess', v2:true, vi:'công chúa', en:'the princess', draw(c){
    const x=400,y=225,R=84;
    girl(c,x,y,R,{hair:'long',crown:'crown',body:()=>gown(c,x,y,R,{heart:false,arms:P=>{
      for(const m of [1,-1]) P(bent(0.98,1.42,1.3,2.55,0.3,2.5,0.26,0.19),m);
    },after:P=>{
      L(c,x,y,R,c=>{ c.moveTo(0,1.9); c.lineTo(0,2.45); },0);
      for(const m of [1,-1]) P(c=>{ c.moveTo(0.05,2.25); c.bezierCurveTo(0.2,1.95,0.55,1.95,0.68,2.05); c.bezierCurveTo(0.55,2.3,0.25,2.35,0.05,2.25); c.closePath(); },m);
      flower5(c,x,y+1.72*R,0.3*R);
      for(const m of [1,-1]) P(ell(0.3,2.5,0.24,0.2,0),m);
    }})});
    corners(c,[[110,140,34,'h'],[690,140,30,'s'],[110,600,28,'x'],[690,600,28,'x']]);
  }},
  {cat:'princess', v2:true, vi:'công chúa nhún chào', en:'the curtsying princess', draw(c){
    const x=400,y=225,R=84;
    girl(c,x,y,R,{hair:'bun',crown:'tiara',tiaraY:0.2,closed:true,body:()=>gown(c,x,y,R,{w:3.1,wide:true,n:6,on:5,arms:P=>{ for(const m of [1,-1]) arm(P,[0.98,1.42,1.6,1.8,1.9,2.52],m); }})});
    corners(c,[[110,140,34,'h'],[690,140,34,'h'],[100,380,24,'x'],[700,380,24,'x']]);
  }},
  {cat:'princess', v2:true, vi:'công chúa và cún con', en:'the princess and her puppy', draw(c){
    const x=300,y=225,R=82;
    girl(c,x,y,R,{hair:'curly',crown:'crown',body:()=>gown(c,x,y,R,{w:2.7,arms:P=>{ for(const m of [1,-1]) arm(P,DOWN,m); }})});
    puppy(c,630,560,1);
    corners(c,[[630,160,36,'h'],[710,290,26,'h'],[560,270,24,'x']]);
  }},
  {cat:'princess', v2:true, vi:'công chúa tiên bướm', en:'the fairy princess', draw(c){
    const x=400,y=205,R=82;
    for(const m of [1,-1]){
      S(c,x,y,R,c=>{ c.moveTo(0.3,1.7); c.bezierCurveTo(0.9,0.2,2.6,-0.9,3.3,-0.3); c.bezierCurveTo(3.9,0.4,3.0,1.6,0.4,2.1); c.closePath(); },m);
      S(c,x,y,R,c=>{ c.moveTo(0.35,2.0); c.bezierCurveTo(2.0,1.9,3.2,2.6,2.8,3.6); c.bezierCurveTo(2.4,4.4,1.0,3.6,0.4,2.4); c.closePath(); },m);
      S(c,x,y,R,c=>c.ellipse(2.5,0.35,0.45,0.32,-0.5,0,Math.PI*2),m);
      S(c,x,y,R,circ(2.05,2.85,0.33),m); S(c,x,y,R,circ(1.7,0.95,0.2),m);
    }
    girl(c,x,y,R,{hair:'bun',crown:'tiara',tiaraY:0.2,body:()=>{
      gown(c,x,y,R,{w:1.9,h:4.25,n:4,over:false,shoes:false,legs:P=>{ for(const m of [1,-1]){ P(ell(0.33,5.3,0.3,0.18),m); P(bent(0.32,4.0,0.34,4.6,0.32,5.15,0.2,0.15),m); } },arms:P=>{
        arm(P,DOWN,-1);
        line(c,x+1.55*R,y+1.4*R,x+1.75*R,y+0.1*R); shape(c,starP(x+1.77*R,y-0.15*R,0.46*R,0.2*R));
        arm(P,[0.9,1.5,1.55,1.95,1.55,1.25]);
      }});
    }});
    corners(c,[[90,650,28,'x'],[710,650,28,'x']]);
  }},
  {cat:'princess', v2:true, vi:'nàng tiên cá', en:'the mermaid', draw(c){
    const x=360,y=190,R=78;
    shape(c, c=>{ c.moveTo(110,720); c.bezierCurveTo(90,560,210,470,380,470); c.bezierCurveTo(560,470,690,560,680,720); c.closePath(); });
    waves(c,700,22,6);
    girl(c,x,y,R,{hair:'long',locks:true,crown:'tiara',body:()=>{
      const P=(f,m=1)=>S(c,x,y,R,f,m);
      P(c=>{ c.moveTo(2.0,4.15); c.bezierCurveTo(2.5,3.4,3.3,3.4,3.5,3.6); c.bezierCurveTo(3.1,3.9,3.0,4.1,3.1,4.3); c.bezierCurveTo(3.5,4.6,3.4,5.1,3.1,5.3); c.bezierCurveTo(2.7,4.8,2.3,4.6,2.0,4.6); c.closePath(); });
      P(c=>{ c.moveTo(-0.62,2.7); c.lineTo(0.62,2.7); c.bezierCurveTo(0.8,3.3,0.9,3.8,1.4,4.0); c.bezierCurveTo(1.7,4.1,1.9,4.05,2.15,3.95);
        c.lineTo(2.2,4.7); c.bezierCurveTo(1.6,5.0,0.6,5.0,0.0,4.6); c.bezierCurveTo(-0.55,4.2,-0.8,3.5,-0.62,2.7); c.closePath(); });
      for(const [u,v] of [[-0.3,3.3],[0.2,3.3],[-0.1,3.75],[0.45,3.8],[0.25,4.25],[0.85,4.35],[1.4,4.45]]) L(c,x,y,R,c=>c.arc(u,v,0.2,0.15*Math.PI,0.85*Math.PI),6);
      P(rect(-0.2,0.7,0.4,0.7));
      P(sp(0,1.25,[[0.35,1.2],[0.62,1.25,0.6,1.5,0.55,1.85],[0.48,2.2,0.5,2.45,0.62,2.75],[0,2.75]]));
      P(sp(0,2.62,[[0.62,2.62],[0.66,2.9],...bumpSegs(hemPts(0.66,0,2.9,3,0.08),0.4)]));
      for(const m of [1,-1]){ P(c=>{ c.moveTo(0.02,1.95); c.bezierCurveTo(0.0,1.5,0.5,1.5,0.52,1.85); c.quadraticCurveTo(0.3,2.05,0.02,1.95); c.closePath(); },m);
        L(c,x,y,R,c=>{ c.moveTo(0.27,1.97); c.lineTo(0.27,1.63); },6,m); }
      for(const m of [1,-1]) arm(P,[0.5,1.4,0.9,2.1,1.12,2.62],m,0.23,0.17);
    }});
    shape(c, starP(560,640,40,18)); shape(c, circ(620,300,22)); shape(c, circ(660,230,15)); shape(c, circ(600,180,28));
    flower5(c,180,520,22);
  }},
  {cat:'princess', v2:true, vi:'cô bé múa ba lê', en:'the ballerina', draw(c){
    const x=400,y=195,R=84;
    girl(c,x,y,R,{hair:'bun',crown:'tiara',tiaraY:0.2,closed:true,body:()=>{
      const P=(f,m=1)=>S(c,x,y,R,f,m);
      for(const m of [1,-1]){ P(bent(0.3,2.8,0.38,4.0,0.25,5.0,0.31,0.16),m);
        P(c=>{ c.moveTo(0.1,4.95); c.lineTo(0.4,4.95); c.quadraticCurveTo(0.42,5.45,0.25,5.52); c.quadraticCurveTo(0.08,5.45,0.1,4.95); c.closePath(); },m);
        L(c,x,y,R,c=>{ c.moveTo(0.12,4.62); c.lineTo(0.38,4.9); c.moveTo(0.38,4.62); c.lineTo(0.12,4.9); },6,m); }
      P(rect(-0.2,0.7,0.4,0.7));
      for(const m of [1,-1]) arm(P,[0.62,1.4,1.4,1.95,2.1,1.55],m,0.23,0.17);
      P(sp(0,1.5,[[0.2,1.5,0.3,1.15],[0.6,1.2],[0.64,1.65,0.5,2.05,0.44,2.5],[0,2.5]]));
      P(heart(0,1.88,0.18));
      P(sp(0,2.3,[[0.44,2.3],[1.4,2.3,2.3,2.5,2.45,2.95],...bumpSegs(hemPts(2.45,0,2.95,6,0.25),0.35)]));
      P(sp(0,2.3,[[0.44,2.3],[1.1,2.3,1.8,2.45,1.95,2.75],...bumpSegs(hemPts(1.95,0,2.75,5,0.15),0.35)]));
      for(const u of [-1.2,1.2]) P(starP(u,2.6,0.16,0.07));
      bow(c,x,y+2.36*R,R*0.28);
    }});
    corners(c,[[110,130,34,'h'],[690,130,34,'h'],[150,620,30,'x'],[650,620,30,'x'],[110,430,22,'s'],[690,430,22,'s']]);
  }},
  {cat:'princess', v2:true, vi:'công chúa trên tháp', en:'the princess in the tower', draw(c){
    const x=400,y=275,R=86;
    shape(c, rect(140,-20,520,840));
    for(const [bx,by] of [[160,70],[200,190],[160,310],[590,60],[560,180],[595,300],[170,640],[230,720],[560,650],[500,730]]) shape(c, rrect(bx,by,66,36,8));
    shape(c, c=>{ c.moveTo(255,520); c.lineTo(255,245); c.arc(400,245,145,Math.PI,0); c.lineTo(545,520); c.closePath(); });
    girl(c,x,y,R,{hair:'curly',crown:'crown',body:()=>gown(c,x,y,R,{shoes:false,decor:false,over:false,w:2.2,h:4})});
    { const P=(f,m=1)=>S(c,x,y,R,f,m); P(bent(-0.98,1.42,-2.05,1.5,-1.98,0.45,0.26,0.2)); P(ell(-2.2,0.28,0.09,0.15,-0.5)); P(ell(-1.98,0.2,0.27,0.31,0)); P(ell(0.86,1.28,0.4,0.32,0.45),-1); }
    shape(c, rrect(185,478,430,130,14)); shape(c, rrect(165,455,470,40,16));
    for(const u of [260,400,540]) shape(c, heart(u,550,26));
    shape(c, c=>{ c.moveTo(200,608); c.lineTo(600,608); c.quadraticCurveTo(560,640,520,640); c.lineTo(280,640); c.quadraticCurveTo(240,640,200,608); c.closePath(); });
    flower5(c,190,430,24); flower5(c,610,430,24);
    sparkle(c,75,150,34); sparkle(c,725,150,30); shape(c, heart(75,430,30)); shape(c, heart(725,430,30));
  }},
  {cat:'princess', v2:true, vi:'đôi bạn công chúa', en:'the princess friends', draw(c){
    const y=215,R=70, A=262, B=538;
    girl(c,A,y,R,{hair:'braids',crown:'tiara',body:()=>gown(c,A,y,R,{w:2.0,h:5.6,n:4,on:3,arms:P=>{ arm(P,DOWN,-1); arm(P,[0.9,1.5,1.35,2.35,1.97,2.3]); }})});
    girl(c,B,y,R,{hair:'curly',crown:'crown',body:()=>gown(c,B,y,R,{w:2.0,h:5.6,n:4,on:3,arms:P=>{ arm(P,DOWN,1); arm(P,[0.9,1.5,1.35,2.35,1.97,2.3],-1); }})});
    shape(c, heart(400,110,36));
    corners(c,[[70,110,26,'x'],[730,110,26,'x']]);
  }},
  {cat:'princess', v2:true, vi:'công chúa nhỏ', en:'the little princess', draw(c){
    const x=400,y=235,R=100;
    girl(c,x,y,R,{hair:'bob',crown:'crown',body:()=>{
      const P=(f,m=1)=>S(c,x,y,R,f,m);
      P(sp(0,1.0,[[0.45,1.0],[1.2,1.6,2.1,3.2,2.35,4.35],...bumpSegs(hemPts(2.35,0,4.35,4,0.12),0.3)]));
      for(const m of [1,-1]) L(c,x,y,R,c=>{ c.moveTo(1.2,2.6); c.quadraticCurveTo(1.45,3.4,1.5,4.25); },0,m);
      gown(c,x,y,R,{w:1.5,h:3.7,n:4,over:false,shoes:false,legs:P=>{ for(const m of [1,-1]){ P(ell(0.36,4.32,0.3,0.18),m); P(bent(0.3,3.5,0.33,3.8,0.33,4.15,0.2,0.16),m); } },arms:P=>{
        arm(P,DOWN,-1);
        line(c,x+1.3*R,y+3.0*R,x+1.6*R,y+1.2*R); shape(c,starP(x+1.65*R,y+0.95*R,0.36*R,0.16*R));
        arm(P,[0.98,1.42,1.5,1.7,1.4,2.25]);
      }});
      P(c=>{ const p=[]; for(let i=0;i<=8;i++){ const a=Math.PI*(1.05-1.1*i/8); p.push([0.78*Math.cos(a),1.08+0.42*Math.sin(a)]); }
        c.moveTo(-0.3,1.12); c.lineTo(...p[0]); bumpSegs(p,-0.35).forEach(s=>c.quadraticCurveTo(...s)); c.lineTo(0.3,1.12); c.quadraticCurveTo(0,1.32,-0.3,1.12); c.closePath(); });
    }});
    corners(c,[[110,120,34,'h'],[690,120,34,'h'],[95,690,26,'x'],[705,690,26,'x']]);
  }}
);
})();
