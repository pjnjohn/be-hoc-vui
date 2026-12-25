'use strict';
/* Tranh lâu đài nét mảnh (bản 86) – nhóm "Lâu đài & phép thuật": lâu đài trên đồi, phòng ngai vàng, lâu đài trên mây.
   Nhiều vùng khép kín nhỏ để bé tô (tháp, mái, cửa sổ, cờ, cầu, hào nước, cây, hoa); vạch gạch đá là nét ngắn, không cắt vùng. */
(()=>{
const TAU=Math.PI*2;
function kit(c){
  const base=c.lineWidth, lw=base*0.6; c.lineWidth=lw;
  const S=f=>shape(c, f);
  const L=(f,w=1)=>{ c.beginPath(); f(c); c.save(); c.lineWidth=lw*w; c.stroke(); c.restore(); };
  return {S, L, done:()=>{ c.lineWidth=base; }};
}
const ell=(x,y,rx,ry,r=0)=>c=>c.ellipse(x,y,rx,ry,r,0,TAU);
const rect=(x,y,w,h)=>c=>c.rect(x,y,w,h);
const poly=(...p)=>c=>{ c.moveTo(p[0],p[1]); for(let i=2;i<p.length;i+=2) c.lineTo(p[i],p[i+1]); c.closePath(); };
/* cửa sổ / cửa vòm: đáy (x,y), rộng w, cao h */
const arch=(x,y,w,h)=>c=>{ c.moveTo(x-w/2,y); c.lineTo(x-w/2,y-h+w/2); c.arc(x,y-h+w/2,w/2,Math.PI,0); c.lineTo(x+w/2,y); c.closePath(); };
/* tường có răng cưa phía trên */
const crenWall=(x,y,w,h,n)=>c=>{ const bw=w/(2*n-1), bh=bw*0.8; c.moveTo(x,y+h); c.lineTo(x,y-bh);
  for(let i=0;i<n;i++){ const a=x+i*2*bw; c.lineTo(a+bw,y-bh); if(i<n-1){ c.lineTo(a+bw,y); c.lineTo(a+2*bw,y); c.lineTo(a+2*bw,y-bh); } }
  c.lineTo(x+w,y+h); c.closePath(); };
/* mái nón hơi cong */
const cone=(x,y,w,h)=>c=>{ c.moveTo(x-w/2,y); c.quadraticCurveTo(x-w*0.12,y-h*0.45,x,y-h); c.quadraticCurveTo(x+w*0.12,y-h*0.45,x+w/2,y); c.closePath(); };
const flag=(K,x,y,s=1)=>{ K.L(c=>{ c.moveTo(x,y); c.lineTo(x,y-34*s); }); K.S(c=>{ c.moveTo(x,y-34*s); c.quadraticCurveTo(x+16*s,y-36*s,x+30*s,y-28*s); c.quadraticCurveTo(x+16*s,y-22*s,x,y-20*s); c.closePath(); }); };
const bricks=(K,x,y,w,h,step=22)=>K.L(c=>{ let row=0; for(let yy=y+step*0.6; yy<y+h-6; yy+=step, row++){ for(let xx=x+10+(row%2)*step*0.7; xx<x+w-16; xx+=step*1.6){ c.moveTo(xx,yy); c.lineTo(xx+step*0.7,yy); } } },0.5);
const cloud=(x,y,s)=>c=>{ c.moveTo(x-60*s,y+18*s); c.bezierCurveTo(x-86*s,y+16*s,x-80*s,y-20*s,x-50*s,y-14*s); c.bezierCurveTo(x-44*s,y-46*s,x-2*s,y-50*s,x+8*s,y-24*s);
  c.bezierCurveTo(x+30*s,y-44*s,x+70*s,y-30*s,x+62*s,y-4*s); c.bezierCurveTo(x+90*s,y,x+84*s,y+24*s,x+56*s,y+18*s); c.closePath(); };
const tree=(K,x,y,s)=>{ K.S(poly(x-9*s,y,x-7*s,y-40*s,x+7*s,y-40*s,x+9*s,y)); K.S(c=>{ const R=[[0,-92],[30,-82],[42,-56],[30,-34],[0,-30],[-30,-34],[-42,-56],[-30,-82]];
  c.moveTo(x+R[0][0]*s,y+R[0][1]*s); for(let i=1;i<=R.length;i++){ const [ax,ay]=R[i-1],[bx,by]=R[i%R.length]; c.quadraticCurveTo(x+((ax+bx)/2+(by-ay)*0.35)*s, y+((ay+by)/2-(bx-ax)*0.35)*s, x+bx*s, y+by*s); } c.closePath(); }); };
const flower=(K,x,y,r)=>{ for(let i=0;i<5;i++){ const a=i*TAU/5-Math.PI/2; K.S(ell(x+Math.cos(a)*r*0.7,y+Math.sin(a)*r*0.7,r*0.45,r*0.38,a)); } K.S(ell(x,y,r*0.38,r*0.38)); };
/* tháp tròn: thân + mái + cửa sổ + gạch + cờ */
function tower(K, x, base, w, h, o={}){
  K.S(rect(x-w/2,base-h,w,h)); bricks(K,x-w/2,base-h,w,h);
  if(o.cren){ K.S(crenWall(x-w/2-6,base-h-4,w+12,16,3)); }
  else { K.S(c=>{ c.moveTo(x-w/2-8,base-h); c.lineTo(x+w/2+8,base-h); c.lineTo(x+w/2+2,base-h+14); c.lineTo(x-w/2-2,base-h+14); c.closePath(); });
    K.S(cone(x,base-h,w+14,o.roof||w*1.5)); flag(K,x,base-h-(o.roof||w*1.5),o.fs||1); }
  (o.wins||[0.35]).forEach(t=>{ const wy=base-h+h*t; K.S(arch(x,wy+w*0.28,w*0.3,w*0.56)); K.L(c=>{ c.moveTo(x,wy+w*0.28); c.lineTo(x,wy-w*0.18); },0.6); });
}

PICS.push(
  {cat:'fairy', v2:true, fine:true, vi:'lâu đài trên đồi', en:'castle on the hill', draw(c){
    const K=kit(c);
    K.S(ell(660,120,46,46)); K.L(c=>{ for(let i=0;i<10;i++){ const a=i*TAU/10; c.moveTo(660+Math.cos(a)*60,120+Math.sin(a)*60); c.lineTo(660+Math.cos(a)*84,120+Math.sin(a)*84); } },0.8);
    K.S(cloud(150,110,1)); K.S(cloud(470,70,0.7));
    K.S(c=>{ c.moveTo(0,470); c.bezierCurveTo(120,400,230,430,330,455); c.bezierCurveTo(450,420,600,380,800,440); c.lineTo(800,560); c.lineTo(0,560); c.closePath(); });   // đồi xa
    K.S(c=>{ c.moveTo(0,800); c.lineTo(0,600); c.bezierCurveTo(150,540,260,555,400,560); c.bezierCurveTo(560,555,680,540,800,590); c.lineTo(800,800); c.closePath(); });   // đồi gần
    // lâu đài
    K.S(crenWall(250,350,300,210,7)); bricks(K,250,350,300,210,24);
    tower(K,400,350,96,170,{wins:[0.3,0.68],roof:130,fs:1.2});
    tower(K,230,560,74,270,{wins:[0.25,0.55]}); tower(K,570,560,74,270,{wins:[0.25,0.55]});
    tower(K,140,560,52,170,{cren:true,wins:[0.4]}); tower(K,660,560,52,170,{cren:true,wins:[0.4]});
    [320,480].forEach(x=>{ K.S(arch(x,460,34,60)); K.L(c=>{ c.moveTo(x-17,440); c.lineTo(x+17,440); },0.6); });
    K.S(arch(400,560,84,120)); K.L(c=>{ for(let x=372;x<=428;x+=14){ c.moveTo(x,470); c.lineTo(x,560); } for(let y=490;y<560;y+=18){ c.moveTo(360,y); c.lineTo(440,y); } },0.6);   // cửa cổng có song sắt
    // hào nước + cầu kéo + đường
    K.S(c=>{ c.moveTo(80,580); c.bezierCurveTo(250,600,550,600,720,580); c.lineTo(740,615); c.bezierCurveTo(550,640,250,640,60,615); c.closePath(); });
    K.L(c=>{ c.moveTo(150,600); c.quadraticCurveTo(170,594,190,600); c.moveTo(560,606); c.quadraticCurveTo(580,600,600,606); c.moveTo(660,598); c.quadraticCurveTo(680,592,700,598); },0.6);
    K.S(poly(358,560,442,560,452,640,348,640)); K.L(c=>{ for(let y=578;y<640;y+=16){ c.moveTo(354,y); c.lineTo(446,y); } },0.5);
    K.S(c=>{ c.moveTo(348,640); c.bezierCurveTo(330,700,250,740,230,800); c.lineTo(390,800); c.bezierCurveTo(400,740,440,700,452,640); c.closePath(); });
    tree(K,70,700,1.1); tree(K,730,690,1.2); tree(K,600,770,0.8);
    flower(K,170,720,14); flower(K,480,740,12); flower(K,540,690,10); flower(K,120,770,11);
    K.done(); }},
  {cat:'fairy', v2:true, fine:true, vi:'phòng ngai vàng', en:'the throne room', draw(c){
    const K=kit(c);
    K.S(poly(0,560,800,560,800,800,0,800));                                                                  // sàn
    K.L(c=>{ for(let x=-400;x<=1200;x+=100){ c.moveTo(400+(x-400)*0.35,560); c.lineTo(x,800); } for(const y of [600,650,715]){ c.moveTo(0,y); c.lineTo(800,y); } },0.6);
    K.S(poly(330,560,470,560,560,800,240,800)); K.L(c=>{ c.moveTo(345,575); c.lineTo(268,790); c.moveTo(455,575); c.lineTo(532,790); },0.6);   // thảm đỏ có viền
    K.S(arch(400,430,220,330)); K.L(c=>{ c.moveTo(400,430); c.lineTo(400,100); c.moveTo(290,300); c.lineTo(510,300); c.moveTo(290,200); c.lineTo(510,200); },0.7);   // cửa sổ lớn
    K.S(c=>{ c.arc(400,210,60,Math.PI,0); c.closePath(); });
    for(const x of [120,680]){ K.S(rect(x-36,130,72,430)); K.S(rect(x-50,100,100,30)); K.S(rect(x-50,530,100,30)); K.L(c=>{ for(let i=1;i<4;i++){ c.moveTo(x-36+i*18,140); c.lineTo(x-36+i*18,520); } },0.5); }
    for(const x of [230,570]){ K.S(c=>{ c.moveTo(x-40,120); c.lineTo(x+40,120); c.lineTo(x+40,330); c.lineTo(x,300); c.lineTo(x-40,330); c.closePath(); });   // cờ treo tường
      K.S(c=>{ const s=20, hy=215; c.moveTo(x,hy+s); c.bezierCurveTo(x-1.5*s,hy-0.1*s,x-0.7*s,hy-1.25*s,x,hy-0.45*s); c.bezierCurveTo(x+0.7*s,hy-1.25*s,x+1.5*s,hy-0.1*s,x,hy+s); c.closePath(); });
      K.S(rect(x-46,112,92,10)); }
    // ngai vàng
    K.S(c=>{ c.moveTo(330,540); c.lineTo(330,330); c.bezierCurveTo(330,270,370,250,400,230); c.bezierCurveTo(430,250,470,270,470,330); c.lineTo(470,540); c.closePath(); });
    K.S(c=>{ c.moveTo(350,520); c.lineTo(350,340); c.bezierCurveTo(350,295,380,280,400,268); c.bezierCurveTo(420,280,450,295,450,340); c.lineTo(450,520); c.closePath(); });
    K.S(poly(372,262,385,228,400,248,415,228,428,262)); K.S(ell(400,222,9,9));
    K.S(c=>{ c.moveTo(310,520); c.lineTo(490,520); c.quadraticCurveTo(500,545,480,560); c.lineTo(320,560); c.quadraticCurveTo(300,545,310,520); c.closePath(); });   // nệm
    for(const m of [-1,1]){ const x=400+m*95; K.S(c=>{ c.moveTo(x-16,470); c.quadraticCurveTo(x,452,x+16,470); c.lineTo(x+16,540); c.lineTo(x-16,540); c.closePath(); }); K.S(ell(x,466,14,10)); }
    K.S(rect(318,560,24,40)); K.S(rect(458,560,24,40));
    // đèn chùm
    K.L(c=>{ c.moveTo(400,0); c.lineTo(400,40); },0.8); K.S(ell(400,62,46,16));
    for(const x of [340,370,400,430,460]){ K.L(c=>{ c.moveTo(400,66); c.quadraticCurveTo(x,96,x,74); },0.6); K.S(rect(x-5,56,10,18)); K.S(c=>{ c.moveTo(x,36); c.quadraticCurveTo(x+8,48,x,56); c.quadraticCurveTo(x-8,48,x,36); c.closePath(); }); }
    flower(K,40,600,16); flower(K,760,600,16);
    K.done(); }},
  {cat:'fairy', v2:true, fine:true, vi:'lâu đài trên mây có cầu vồng', en:'castle in the clouds', draw(c){
    const K=kit(c);
    for(let i=0;i<5;i++){ const r=360-i*34; K.S(c=>{ c.arc(400,520,r,Math.PI,0); c.lineTo(400+r-34,520); c.arc(400,520,r-34,0,Math.PI,true); c.closePath(); }); }   // cầu vồng 5 dải
    K.S(cloud(120,500,1.5)); K.S(cloud(690,500,1.5));
    K.S(c=>{ c.moveTo(150,640); c.bezierCurveTo(120,560,220,540,260,570); c.bezierCurveTo(290,520,380,510,410,560); c.bezierCurveTo(450,520,560,530,570,580); c.bezierCurveTo(640,560,690,610,650,650);
      c.bezierCurveTo(600,690,220,690,150,640); c.closePath(); });   // đám mây đỡ lâu đài
    K.S(crenWall(300,470,200,110,5)); bricks(K,300,470,200,100,22);
    tower(K,400,470,70,130,{wins:[0.35,0.75],roof:100});
    tower(K,290,580,56,190,{wins:[0.3,0.62]}); tower(K,510,580,56,190,{wins:[0.3,0.62]});
    K.S(arch(400,580,60,80));
    for(const [x,y,s] of [[110,150,0.8],[690,180,0.7],[400,90,0.6]]) K.S(cloud(x,y,s));
    for(const [x,y,s] of [[220,90,16],[600,80,12],[80,300,12],[720,320,14],[520,200,10]]){ K.S(c=>{ c.moveTo(x,y-s); for(let i=1;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, r=i%2?s*0.45:s; c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r); } c.closePath(); }); }
    // chim bồ câu nhỏ
    for(const [x,y] of [[170,250],[640,260]]){ K.L(c=>{ c.moveTo(x-22,y); c.quadraticCurveTo(x-10,y-16,x,y); c.quadraticCurveTo(x+10,y-16,x+22,y); },0.9); }
    K.S(cloud(220,740,1.1)); K.S(cloud(600,750,1.2));
    K.done(); }}
);
})();
