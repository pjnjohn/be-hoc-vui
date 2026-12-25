'use strict';
/* Tranh lễ hội: xmas-halloween */
(()=>{
const PI=Math.PI;
// mắt tròn có chấm sáng
const E=(c,x,y,r=15)=>{ dot(c,x,y,r); c.save(); c.globalCompositeOperation='destination-out'; c.beginPath(); c.arc(x+r*.35,y-r*.38,r*.36,0,PI*2); c.fill(); c.restore(); };
const blush=(c,x,y,s=1)=>shape(c, ell(x,y,24*s,16*s));
// nét ống: vẽ một đường dày rồi khoét ruột → hình khép kín có thể tô
const tube=(c,w,build)=>{ c.save(); c.lineCap='round'; c.lineJoin='round'; c.lineWidth=w+18; c.beginPath(); build(c); c.stroke(); c.globalCompositeOperation='destination-out'; c.lineWidth=w; c.stroke(); c.restore(); };
// vẽ bên trong một hình (cắt gọn nét)
const inside=(c,path,fn)=>{ c.save(); c.beginPath(); path(c); c.clip(); fn(); c.restore(); };
// xoay/dời một hình
const T=(x,y,a,f)=>c=>{ c.save(); c.translate(x,y); c.rotate(a); f(c); c.restore(); };
const bow=(c,x,y,s)=>{ shape(c, poly(x,y, x-s*1.6,y-s, x-s*1.6,y+s)); shape(c, poly(x,y, x+s*1.6,y-s, x+s*1.6,y+s)); shape(c, circ(x,y,s*0.5)); };
const flake=(c,x,y,r)=>tube(c,16, c=>{ for(let i=0;i<3;i++){ const a=i*PI/3+PI/2; c.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r); c.lineTo(x-Math.cos(a)*r,y-Math.sin(a)*r); } });
const moonP=(x,y,r)=>c=>{ c.moveTo(x,y-r); c.bezierCurveTo(x-1.33*r,y-r, x-1.33*r,y+r, x,y+r); c.bezierCurveTo(x-0.62*r,y+r*0.72, x-0.62*r,y-r*0.72, x,y-r); c.closePath(); };
const leafP=(x,y,l,w,a)=>c=>{ const dx=Math.cos(a),dy=Math.sin(a), p=(u,v)=>[x+dx*u-dy*v, y+dy*u+dx*v];
  const A=p(-l,0),B=p(l,0),C1=p(0,w*2),C2=p(0,-w*2); c.moveTo(A[0],A[1]); c.quadraticCurveTo(C1[0],C1[1],B[0],B[1]); c.quadraticCurveTo(C2[0],C2[1],A[0],A[1]); c.closePath(); };
const pumpkin=(c,x,y,rx,ry)=>{ shape(c, rrect(x-rx*0.09,y-ry-ry*0.32,rx*0.18,ry*0.45,8));
  shape(c, ell(x-rx*0.42,y,rx*0.58,ry)); shape(c, ell(x+rx*0.42,y,rx*0.58,ry)); shape(c, ell(x,y,rx*0.5,ry*1.03)); };
const lolli=(c,x,y,r)=>{ shape(c, circ(x,y,r)); for(let i=0;i<6;i++){ const a=i*PI/3; curve(c,x,y, x+Math.cos(a+0.7)*r*0.62,y+Math.sin(a+0.7)*r*0.62, x+Math.cos(a)*r,y+Math.sin(a)*r); } shape(c, circ(x,y,r*0.2)); };
const wrapped=(c,x,y,s,a)=>{ shape(c, T(x,y,a, poly(-s*0.85,0, -s*1.6,-s*0.6, -s*1.6,s*0.6))); shape(c, T(x,y,a, poly(s*0.85,0, s*1.6,-s*0.6, s*1.6,s*0.6)));
  const body=T(x,y,a, ell(0,0,s,s*0.68)); shape(c, body);
  inside(c, body, ()=>{ c.save(); c.translate(x,y); c.rotate(a); for(let k=-1;k<=1;k++){ c.beginPath(); c.moveTo(k*s*0.55-s*0.25,-s); c.lineTo(k*s*0.55+s*0.25,s); c.stroke(); } c.restore(); }); };
const corn=(c,x,y,s,a)=>{ const p=T(x,y,a, c=>{ c.moveTo(0,-s); c.quadraticCurveTo(s*0.25,-s, s*0.8,s*0.55); c.quadraticCurveTo(s*0.85,s*0.8, s*0.5,s*0.8); c.lineTo(-s*0.5,s*0.8); c.quadraticCurveTo(-s*0.85,s*0.8, -s*0.8,s*0.55); c.quadraticCurveTo(-s*0.25,-s, 0,-s); c.closePath(); });
  shape(c, p); inside(c, p, ()=>{ c.save(); c.translate(x,y); c.rotate(a); c.beginPath(); c.moveTo(-s,-s*0.05); c.lineTo(s,-s*0.05); c.moveTo(-s,s*0.4); c.lineTo(s,s*0.4); c.stroke(); c.restore(); }); };
const scallop=(c,cx,cy,rx,ry,a0,a1,n,amp)=>{ const N=160; for(let i=0;i<=N;i++){ const t=a0+(a1-a0)*i/N, b=amp*Math.abs(Math.sin(n*PI*i/N)); c.lineTo(cx+Math.cos(t)*(rx+b), cy+Math.sin(t)*(ry+b)); } };
const sock=(c,x,y)=>{ shape(c, c=>{ c.moveTo(x-40,y+30); c.lineTo(x+40,y+30); c.lineTo(x+40,y+115); c.quadraticCurveTo(x+45,y+138,x+75,y+148); c.quadraticCurveTo(x+118,y+162,x+102,y+200); c.quadraticCurveTo(x+88,y+226,x+42,y+214); c.lineTo(x-8,y+200); c.quadraticCurveTo(x-46,y+186,x-40,y+148); c.closePath(); });
  shape(c, rrect(x-52,y,104,46,20)); shape(c, starP(x,y+112,28,12)); };

PICS.push(
  /* 🎄 Giáng sinh */
  {cat:'xmas', vi:'ông già Noel', en:'the Santa Claus', draw(c){
    const hy=270;
    shape(c, ell(615,535,135,160));
    shape(c, c=>{ c.moveTo(572,390); c.quadraticCurveTo(532,322,578,302); c.lineTo(652,302); c.quadraticCurveTo(698,322,658,390); c.closePath(); });
    shape(c, rrect(562,370,106,34,15));
    shape(c, starP(625,560,48,20));
    shape(c, rrect(282,655,112,78,30)); shape(c, rrect(406,655,112,78,30));
    shape(c, c=>{ c.moveTo(320,335); c.quadraticCurveTo(230,470,225,670); c.lineTo(575,670); c.quadraticCurveTo(570,470,480,335); c.closePath(); });
    shape(c, rrect(376,350,48,290,12));
    shape(c, rrect(205,638,390,54,27));
    shape(c, rect(234,500,332,50)); shape(c, rrect(360,490,80,70,12)); shape(c, rrect(382,508,36,34,6));
    shape(c, ell(272,440,48,105,0.49)); shape(c, circ(226,540,40));
    shape(c, ell(530,378,48,92,-1.45)); shape(c, circ(615,386,40));
    shape(c, circ(400,hy,85));
    shape(c, c=>{ c.moveTo(312,hy-15); c.quadraticCurveTo(292,hy+150,400,hy+168); c.quadraticCurveTo(508,hy+150,488,hy-15); c.quadraticCurveTo(400,hy+85,312,hy-15); c.closePath(); });
    shape(c, ell(366,hy+42,38,19,0.25)); shape(c, ell(434,hy+42,38,19,-0.25)); shape(c, circ(400,hy+24,19));
    smile(c,400,hy+70,18);
    E(c,368,hy-8,12); E(c,432,hy-8,12);
    shape(c, c=>{ c.moveTo(325,hy-80); c.bezierCurveTo(335,hy-205,485,hy-220,565,hy-125); c.lineTo(585,hy-100); c.quadraticCurveTo(520,hy-150,478,hy-80); c.closePath(); });
    shape(c, rrect(302,hy-100,196,52,26));
    shape(c, circ(585,hy-98,32));
  }},
  {cat:'xmas', vi:'mặt ông già Noel', en:'the Santa face', draw(c){
    shape(c, circ(400,400,160));
    shape(c, c=>{ c.moveTo(238,392); c.quadraticCurveTo(400,595,562,392); scallop(c,400,455,178,272,-0.08*PI,1.08*PI,8,20); c.closePath(); });
    shape(c, ell(400,530,32,24));
    shape(c, ell(342,482,64,30,0.25)); shape(c, ell(458,482,64,30,-0.25));
    shape(c, circ(400,455,30));
    E(c,335,388,18); E(c,465,388,18);
    blush(c,292,428,1); blush(c,508,428,1);
    shape(c, c=>{ c.moveTo(255,280); c.bezierCurveTo(270,105,505,55,615,185); c.lineTo(655,268); c.quadraticCurveTo(570,205,545,280); c.closePath(); });
    shape(c, rrect(210,235,380,86,43));
    shape(c, circ(660,278,42));
    shape(c, leafP(265,275,40,20,-0.5)); shape(c, leafP(330,262,40,20,0.4)); shape(c, circ(298,290,18));
  }},
  {cat:'xmas', vi:'chú tuần lộc', en:'the reindeer', draw(c){
    tube(c,24, c=>{ [1,-1].forEach(s=>{ const X=x=>400+s*(x-400);
      c.moveTo(X(340),300); c.quadraticCurveTo(X(300),195,X(240),118);
      c.moveTo(X(312),225); c.quadraticCurveTo(X(255),222,X(210),190);
      c.moveTo(X(277),168); c.lineTo(X(300),110); }); });
    shape(c, ell(245,335,64,28,-0.45)); shape(c, ell(555,335,64,28,0.45));
    shape(c, ell(400,640,150,115));
    shape(c, rrect(322,640,62,120,30)); shape(c, rrect(416,640,62,120,30));
    line(c,322,722,384,722); line(c,416,722,478,722);
    shape(c, rrect(445,505,58,130,22)); line(c,445,560,503,560); line(c,445,600,503,600);
    shape(c, rrect(282,492,236,54,27));
    shape(c, ell(400,390,140,125));
    shape(c, ell(400,457,92,58));
    shape(c, circ(400,420,34));
    E(c,345,352,17); E(c,455,352,17);
    blush(c,296,398,0.9); blush(c,504,398,0.9);
    arcLine(400,452,30,0.22*PI,0.78*PI)(c);
    flake(c,120,560,42); flake(c,682,560,38); shape(c, starP(120,150,30,13)); shape(c, starP(690,150,28,12));
  }},
  {cat:'xmas', vi:'xe trượt tuyết', en:'the Santa sleigh', draw(c){
    shape(c, rrect(170,240,150,160,8)); shape(c, rect(226,240,40,160)); bow(c,246,238,22);
    shape(c, rrect(470,260,110,140,8)); shape(c, rect(470,300,110,38));
    shape(c, rrect(320,170,150,230,8)); shape(c, rect(375,170,40,230)); shape(c, rect(320,260,150,40)); bow(c,395,168,26);
    tube(c,14, c=>{ c.moveTo(210,590); c.lineTo(210,665); c.moveTo(540,590); c.lineTo(540,665); c.moveTo(110,665); c.lineTo(620,665); c.quadraticCurveTo(705,665,705,610); c.quadraticCurveTo(705,568,665,578); });
    shape(c, c=>{ c.moveTo(120,370); c.lineTo(560,370); c.quadraticCurveTo(600,370,620,330); c.quadraticCurveTo(650,280,700,300); c.quadraticCurveTo(745,320,700,365); c.quadraticCurveTo(680,600,560,600); c.lineTo(230,600); c.quadraticCurveTo(140,600,120,370); c.closePath(); });
    shape(c, rrect(165,405,440,40,20));
    shape(c, starP(300,520,52,22)); shape(c, heart(470,515,40));
    shape(c, starP(110,170,32,14)); shape(c, starP(690,180,30,13)); flake(c,640,80,34); flake(c,110,720,30); flake(c,700,730,26);
  }},
  {cat:'xmas', vi:'nhà bánh gừng', en:'the gingerbread house', draw(c){
    shape(c, rect(510,170,60,140)); shape(c, rrect(500,150,80,36,12));
    shape(c, rect(180,395,440,315));
    shape(c, c=>{ c.moveTo(400,135); c.lineTo(680,400); for(let i=0;i<7;i++){ const x=680-i*80; c.quadraticCurveTo(x-40,460,x-80,400); } c.lineTo(400,135); c.closePath(); });
    [[300,340],[400,270],[500,340]].forEach(([x,y])=>shape(c, circ(x,y,24)));
    shape(c, c=>{ c.moveTo(345,710); c.lineTo(345,600); c.arc(400,600,55,PI,0); c.lineTo(455,710); c.closePath(); }); dot(c,435,660,9);
    [220,490].forEach(x=>{ shape(c, rrect(x,470,90,90,12)); line(c,x+45,470,x+45,560); line(c,x,515,x+90,515); });
    shape(c, heart(400,490,26));
    tube(c,14, c=>{ c.moveTo(105,560); c.lineTo(105,705); c.moveTo(695,560); c.lineTo(695,705); });
    lolli(c,105,505,52); lolli(c,695,505,52);
    shape(c, rrect(70,698,660,56,28));
    [[260,725],[400,725],[540,725]].forEach(([x,y])=>shape(c, circ(x,y,16)));
  }},
  {cat:'xmas', vi:'vòng hoa Giáng sinh', en:'the Christmas wreath', draw(c){
    shape(c, blob(400,380,285,18,14)); shape(c, blob(400,380,135,12,10));
    [-150,-90,-30,30,150].forEach(d=>{ const a=d*PI/180, px=400+Math.cos(a)*210, py=380+Math.sin(a)*210, tx=-Math.sin(a), ty=Math.cos(a);
      shape(c, leafP(px+tx*56,py+ty*56,44,22,Math.atan2(ty,tx))); shape(c, leafP(px-tx*56,py-ty*56,44,22,Math.atan2(ty,tx)));
      shape(c, circ(px,py-12,19)); shape(c, circ(px-20,py+20,19)); shape(c, circ(px+20,py+20,19)); });
    shape(c, poly(370,630, 290,752, 330,740, 350,774, 398,642)); shape(c, poly(430,630, 510,752, 470,740, 450,774, 402,642));
    shape(c, ell(318,598,88,50,-0.25)); shape(c, ell(482,598,88,50,0.25));
    shape(c, rrect(366,568,68,78,24));
  }},
  {cat:'xmas', vi:'chim cánh cụt quàng khăn', en:'the penguin with a scarf', draw(c){
    shape(c, ell(335,738,62,24)); shape(c, ell(465,738,62,24));
    shape(c, ell(216,505,42,110,0.35)); shape(c, ell(584,505,42,110,-0.35));
    shape(c, ell(400,480,190,255));
    shape(c, ell(400,545,130,180));
    shape(c, ell(400,335,118,82));
    shape(c, rrect(440,440,66,175,22)); line(c,440,505,506,505); line(c,440,560,506,560);
    shape(c, rrect(240,405,320,62,31));
    shape(c, poly(374,358, 426,358, 400,396));
    E(c,352,322,17); E(c,448,322,17);
    blush(c,318,368,0.9); blush(c,482,368,0.9);
    shape(c, c=>{ c.moveTo(282,262); c.quadraticCurveTo(288,105,400,102); c.quadraticCurveTo(512,105,518,262); c.closePath(); });
    shape(c, rrect(262,235,276,54,27));
    shape(c, circ(400,98,36));
    flake(c,115,190,42); flake(c,690,215,36); flake(c,105,600,32); flake(c,700,620,40);
  }},
  {cat:'xmas', vi:'quả châu Noel', en:'the Christmas baubles', draw(c){
    line(c,190,104,190,252); line(c,400,106,400,302); line(c,610,104,610,232);
    tube(c,26, c=>{ c.moveTo(40,110); c.quadraticCurveTo(400,30,760,110); });
    shape(c, leafP(352,78,46,22,-0.25)); shape(c, leafP(448,78,46,22,0.25)); shape(c, circ(400,88,22));
    // trái
    shape(c, rrect(162,248,56,34,8));
    const L=circ(190,390,110); shape(c, L);
    inside(c, L, ()=>{ curve(c,60,345,190,315,320,345); curve(c,60,445,190,475,320,445); });
    shape(c, heart(190,395,26));
    // giữa
    shape(c, rrect(368,298,64,36,8));
    const M=circ(400,475,150); shape(c, M);
    inside(c, M, ()=>{ for(const y of [425,525]){ c.beginPath(); for(let i=0;i<=8;i++) c.lineTo(240+i*40, y+(i%2?-22:22)); c.stroke(); } });
    shape(c, starP(400,375,38,16));
    [[335,575],[400,585],[465,575]].forEach(([x,y])=>shape(c, circ(x,y,20)));
    // phải
    shape(c, rrect(582,228,56,34,8));
    const R=c=>{ c.moveTo(610,260); c.bezierCurveTo(760,262,745,480,610,640); c.bezierCurveTo(475,480,460,262,610,260); c.closePath(); };
    shape(c, R);
    inside(c, R, ()=>{ line(c,450,355,770,355); line(c,450,450,770,450); });
    [[562,402],[610,402],[658,402]].forEach(([x,y])=>shape(c, circ(x,y,18)));
    shape(c, starP(120,620,34,14)); shape(c, starP(700,700,30,13)); shape(c, starP(330,700,26,11));
  }},
  {cat:'xmas', vi:'lò sưởi Giáng sinh', en:'the Christmas fireplace', draw(c){
    shape(c, rect(140,290,520,440));
    [[160,420],[160,560],[570,420],[570,560],[300,340],[430,340]].forEach(([x,y])=>shape(c, rrect(x,y,70,38,8)));
    shape(c, c=>{ c.moveTo(250,730); c.lineTo(250,500); c.quadraticCurveTo(250,420,330,420); c.lineTo(470,420); c.quadraticCurveTo(550,420,550,500); c.lineTo(550,730); c.closePath(); });
    shape(c, c=>{ c.moveTo(320,685); c.quadraticCurveTo(290,595,340,535); c.quadraticCurveTo(355,585,375,578); c.quadraticCurveTo(365,485,405,445); c.quadraticCurveTo(440,525,452,560); c.quadraticCurveTo(472,532,482,508); c.quadraticCurveTo(532,600,485,685); c.closePath(); });
    shape(c, c=>{ c.moveTo(365,680); c.quadraticCurveTo(355,615,400,572); c.quadraticCurveTo(445,615,435,680); c.closePath(); });
    shape(c, rrect(285,668,230,46,23));
    shape(c, rrect(95,718,610,46,16));
    shape(c, rrect(105,250,590,64,14));
    sock(c,205,305); sock(c,530,305);
    shape(c, rrect(165,155,46,95,8)); shape(c, drop(188,122,24));
    shape(c, rrect(555,180,104,70,8)); shape(c, rect(592,180,30,70)); bow(c,607,178,18);
    shape(c, starP(400,190,52,22));
  }},

  /* 🎃 Halloween */
  {cat:'halloween', vi:'mũ phù thủy', en:'the witch hat', draw(c){
    shape(c, ell(400,620,340,90));
    const cone=c=>{ c.moveTo(245,625); c.bezierCurveTo(290,480,320,330,400,232); c.quadraticCurveTo(470,140,592,150); c.lineTo(612,192); c.quadraticCurveTo(530,190,492,258); c.bezierCurveTo(522,380,540,500,555,625); c.quadraticCurveTo(400,662,245,625); c.closePath(); };
    shape(c, cone);
    inside(c, cone, ()=>shape(c, rect(150,520,500,78)));
    shape(c, rrect(355,505,90,108,14)); shape(c, rrect(381,532,38,54,6));
    shape(c, starP(400,410,42,18)); shape(c, circ(450,330,18)); shape(c, circ(360,470,16));
    shape(c, moonP(180,190,95)); shape(c, starP(680,320,36,15)); shape(c, starP(130,420,30,13)); shape(c, starP(700,90,30,13));
  }},
  {cat:'halloween', vi:'cô bé phù thủy', en:'the little witch', draw(c){
    shape(c, moonP(700,190,70)); shape(c, starP(110,130,32,14)); shape(c, starP(600,90,26,11)); shape(c, starP(130,350,26,11)); shape(c, starP(690,690,32,14)); shape(c, starP(560,760,24,10));
    tube(c,20, c=>{ c.moveTo(120,655); c.lineTo(760,500); });
    const br=c=>{ c.moveTo(245,600); c.lineTo(90,540); c.quadraticCurveTo(20,660,90,775); c.lineTo(255,690); c.closePath(); };
    shape(c, br); inside(c, br, ()=>{ line(c,250,628,30,590); line(c,250,655,30,700); });
    shape(c, poly(228,592, 268,584, 284,690, 244,698));
    [[355,600],[425,590]].forEach(([x,y])=>{ const L=rrect(x,y,44,130,20); shape(c, L); inside(c, L, ()=>{ for(let k=1;k<4;k++) line(c,x-5,y+k*34,x+50,y+k*34); }); });
    shape(c, ell(372,738,52,25)); shape(c, ell(452,728,52,25));
    shape(c, circ(285,372,40)); shape(c, circ(515,372,40));
    shape(c, ell(400,300,125,115));
    shape(c, c=>{ c.moveTo(360,385); c.lineTo(440,385); c.quadraticCurveTo(520,500,560,622); c.quadraticCurveTo(420,665,248,628); c.quadraticCurveTo(300,500,360,385); c.closePath(); });
    shape(c, starP(405,530,40,17));
    shape(c, circ(400,272,95));
    E(c,363,288,14); E(c,437,288,14); blush(c,332,322,0.8); blush(c,468,322,0.8); smile(c,400,302,20);
    const cone=c=>{ c.moveTo(315,205); c.quadraticCurveTo(345,92,410,48); c.quadraticCurveTo(452,18,522,32); c.lineTo(532,64); c.quadraticCurveTo(482,62,470,102); c.quadraticCurveTo(482,160,492,200); c.closePath(); };
    shape(c, cone); inside(c, cone, ()=>shape(c, rect(280,150,240,40)));
    shape(c, ell(402,207,172,36,-0.05));
    shape(c, ell(482,475,26,80,-0.51)); shape(c, circ(525,555,28));
    shape(c, ell(307,357,26,72,-0.785)); shape(c, circ(254,304,28));
    tube(c,16, c=>{ c.moveTo(622,505); c.quadraticCurveTo(575,490,592,445); });
    shape(c, ell(662,488,46,42));
    shape(c, poly(640,410, 632,358, 670,392)); shape(c, poly(700,410, 712,358, 674,392));
    shape(c, circ(670,428,42));
    dot(c,655,425,7); dot(c,685,425,7); smile(c,670,432,11);
  }},
  {cat:'halloween', vi:'mèo đen thắt nơ', en:'the black cat', draw(c){
    tube(c,36, c=>{ c.moveTo(520,700); c.quadraticCurveTo(690,690,655,530); c.quadraticCurveTo(640,455,700,430); });
    shape(c, ell(400,592,155,168));
    shape(c, ell(400,615,82,100));
    shape(c, ell(338,738,54,30)); shape(c, ell(462,738,54,30));
    shape(c, poly(278,262, 262,118, 362,208)); shape(c, poly(522,262, 538,118, 438,208));
    shape(c, poly(292,236, 284,162, 338,210)); shape(c, poly(508,236, 516,162, 462,210));
    shape(c, circ(400,330,145));
    shape(c, ell(345,318,40,46)); shape(c, ell(455,318,40,46));
    E(c,350,328,21); E(c,450,328,21);
    c.beginPath(); poly(386,372, 414,372, 400,388)(c); c.fillStyle='#2d2d3a'; c.fill();
    arcLine(386,388,14,0.05*PI,0.95*PI)(c); arcLine(414,388,14,0.05*PI,0.95*PI)(c);
    blush(c,300,390,1); blush(c,500,390,1);
    bow(c,400,480,32);
    pumpkin(c,150,680,85,66); E(c,128,680,9); E(c,172,680,9); smile(c,150,692,16);
    shape(c, moonP(150,170,75)); shape(c, starP(650,130,34,14)); shape(c, starP(720,300,24,10));
  }},
  {cat:'halloween', vi:'chú dơi vui vẻ', en:'the smiling bat', draw(c){
    shape(c, circ(400,410,300));
    [1,-1].forEach(s=>{ const X=x=>400+s*(x-400); shape(c, c=>{ c.moveTo(X(470),380); c.quadraticCurveTo(X(600),228,X(765),290); c.quadraticCurveTo(X(690),350,X(718),445); c.quadraticCurveTo(X(652),410,X(612),488); c.quadraticCurveTo(X(565),425,X(500),480); c.closePath(); }); });
    shape(c, poly(318,360, 300,238, 378,322)); shape(c, poly(482,360, 500,238, 422,322));
    shape(c, ell(400,445,118,128));
    E(c,358,420,18); E(c,442,420,18);
    blush(c,325,462,0.9); blush(c,475,462,0.9);
    arcLine(400,438,26,0.2*PI,0.8*PI)(c);
    shape(c, ell(365,575,22,16)); shape(c, ell(435,575,22,16));
    shape(c, starP(95,110,34,14)); shape(c, starP(705,105,30,13)); shape(c, starP(100,700,28,12)); shape(c, starP(700,710,32,14));
  }},
  {cat:'halloween', vi:'xô kẹo bí ngô', en:'the candy bucket', draw(c){
    tube(c,14, c=>{ c.moveTo(196,372); c.bezierCurveTo(196,70,604,70,604,372); });
    tube(c,12, c=>{ c.moveTo(300,320); c.lineTo(310,400); });
    lolli(c,290,265,68);
    corn(c,420,250,70,0.15);
    wrapped(c,535,305,52,-0.5);
    const body=c=>{ c.moveTo(190,372); c.quadraticCurveTo(400,432,610,372); c.bezierCurveTo(725,455,725,725,520,738); c.lineTo(280,738); c.bezierCurveTo(75,725,75,455,190,372); c.closePath(); };
    shape(c, body);
    inside(c, body, ()=>{ curve(c,300,395,215,560,300,745); curve(c,500,395,585,560,500,745); });
    shape(c, circ(335,500,42)); shape(c, circ(465,500,42));
    E(c,340,506,22); E(c,460,506,22);
    shape(c, c=>{ c.moveTo(318,585); c.quadraticCurveTo(400,605,482,585); c.quadraticCurveTo(470,682,400,682); c.quadraticCurveTo(330,682,318,585); c.closePath(); });
    blush(c,250,578,1); blush(c,550,578,1);
    shape(c, starP(100,140,30,13)); shape(c, starP(700,150,32,14)); shape(c, starP(690,700,26,11)); shape(c, starP(110,690,26,11));
  }},
  {cat:'halloween', vi:'kẹo Halloween', en:'the Halloween candies', draw(c){
    tube(c,16, c=>{ c.moveTo(300,350); c.lineTo(380,640); c.moveTo(520,340); c.lineTo(430,640); });
    lolli(c,265,255,118); lolli(c,560,250,106);
    wrapped(c,400,610,92,0);
    corn(c,145,615,72,-0.3); corn(c,660,615,72,0.3);
    shape(c, starP(690,470,30,13)); shape(c, starP(110,440,30,13)); shape(c, heart(400,410,34)); shape(c, heart(720,80,24)); shape(c, heart(90,90,24));
  }},
  {cat:'halloween', vi:'ngôi nhà ma đáng yêu', en:'the haunted house', draw(c){
    shape(c, circ(625,165,100));
    arcLine(592,160,16,1.1*PI,1.9*PI)(c); arcLine(658,160,16,1.1*PI,1.9*PI)(c); smile(c,625,180,22); blush(c,575,195,0.75); blush(c,675,195,0.75);
    shape(c, rect(160,300,140,420)); shape(c, poly(132,312, 230,115, 328,312));
    shape(c, rect(280,400,300,320)); shape(c, poly(252,412, 430,232, 608,412));
    shape(c, circ(430,340,34)); line(c,396,340,464,340); line(c,430,306,430,374);
    shape(c, c=>{ c.moveTo(195,470); c.lineTo(195,400); c.arc(230,400,35,PI,0); c.lineTo(265,470); c.closePath(); }); line(c,230,365,230,470);
    [[310,440],[470,440]].forEach(([x,y])=>{ shape(c, c=>{ c.moveTo(x,y+110); c.lineTo(x,y+40); c.arc(x+40,y+40,40,PI,0); c.lineTo(x+80,y+110); c.closePath(); }); line(c,x+40,y,x+40,y+110); line(c,x,y+60,x+80,y+60); });
    shape(c, c=>{ c.moveTo(390,720); c.lineTo(390,630); c.arc(430,630,40,PI,0); c.lineTo(470,720); c.closePath(); }); dot(c,455,680,8);
    shape(c, c=>{ c.moveTo(185,555); c.quadraticCurveTo(185,520,230,520); c.quadraticCurveTo(275,520,275,555); c.lineTo(275,610); c.quadraticCurveTo(252,595,230,612); c.quadraticCurveTo(208,595,185,610); c.closePath(); }); dot(c,215,555,7); dot(c,245,555,7);
    shape(c, c=>{ c.moveTo(50,725); c.quadraticCurveTo(400,680,750,725); c.lineTo(750,765); c.quadraticCurveTo(400,785,50,765); c.closePath(); });
    pumpkin(c,630,690,62,46); E(c,615,692,8); E(c,645,692,8);
    shape(c, starP(110,140,30,13)); shape(c, starP(380,130,26,11)); shape(c, starP(720,330,28,12)); shape(c, starP(80,450,24,10));
  }},
  {cat:'halloween', vi:'mạng nhện', en:'the spider web', draw(c){
    const cx=400, cy=300, rs=[75,140,205,262];
    for(let k=0;k<8;k++){ const a=k*PI/4; line(c,cx+Math.cos(a)*30,cy+Math.sin(a)*30,cx+Math.cos(a)*262,cy+Math.sin(a)*262); }
    rs.forEach(r=>{ c.beginPath(); for(let k=0;k<8;k++){ const a=k*PI/4, b=a+PI/4, m=a+PI/8;
      if(!k) c.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r); c.quadraticCurveTo(cx+Math.cos(m)*r*0.86,cy+Math.sin(m)*r*0.86,cx+Math.cos(b)*r,cy+Math.sin(b)*r); } c.stroke(); });
    shape(c, circ(cx,cy,30));
    line(c,400,562,400,610);
    tube(c,12, c=>{ [1,-1].forEach(s=>{ const X=x=>400+s*(x-400);
      [[[400,660],[305,610],[270,650]],[[400,675],[290,668],[262,722]],[[400,690],[305,725],[290,772]],[[400,700],[340,745],[345,785]]].forEach(L=>{ c.moveTo(X(L[0][0]),L[0][1]); c.lineTo(X(L[1][0]),L[1][1]); c.lineTo(X(L[2][0]),L[2][1]); }); }); });
    shape(c, circ(400,680,80));
    E(c,370,668,15); E(c,430,668,15);
    blush(c,346,700,0.8); blush(c,454,700,0.8);
    smile(c,400,690,22);
    shape(c, starP(100,640,30,13)); shape(c, starP(700,640,30,13));
  }},
  {cat:'halloween', vi:'xác ướp tí hon', en:'the little mummy', draw(c){
    const band=(p,x0,x1,y0,y1,st=44)=>{ shape(c, p); inside(c, p, ()=>{ for(let y=y0;y<=y1;y+=st) line(c,x0,y,x1,y+18); }); };
    band(rrect(325,560,70,182,32),300,420,600,740);
    band(rrect(405,560,70,182,32),380,500,610,740);
    band(ell(255,450,42,82,0.71),170,340,370,540,40);
    band(ell(545,450,42,82,-0.71),460,630,370,540,40);
    band(rrect(290,350,220,240,60),270,530,385,580);
    band(circ(400,230,125),260,540,135,350,42);
    shape(c, ell(400,240,108,56));
    E(c,360,230,16); E(c,440,230,16);
    blush(c,325,260,0.75); blush(c,475,260,0.75);
    smile(c,400,245,18);
    shape(c, starP(120,130,32,14)); shape(c, starP(690,130,30,13)); shape(c, starP(120,640,28,12)); shape(c, starP(690,640,28,12));
  }},
  {cat:'halloween', vi:'ma cà rồng tí hon', en:'the little vampire', draw(c){
    shape(c, c=>{ c.moveTo(330,372); c.lineTo(220,420); c.lineTo(130,720); const xs=[130,238,346,454,562,670]; for(let i=1;i<xs.length;i++) c.quadraticCurveTo((xs[i-1]+xs[i])/2,690,xs[i],720); c.lineTo(580,420); c.lineTo(470,372); c.closePath(); });
    shape(c, poly(335,372, 215,200, 300,215, 362,300)); shape(c, poly(465,372, 585,200, 500,215, 438,300));
    shape(c, rrect(345,600,50,118,20)); shape(c, rrect(405,600,50,118,20));
    shape(c, ell(365,728,46,22)); shape(c, ell(435,728,46,22));
    shape(c, rrect(318,375,164,245,44));
    shape(c, poly(355,380, 445,380, 400,490));
    bow(c,400,392,22);
    shape(c, circ(400,525,26));
    shape(c, ell(300,478,30,85,0.3)); shape(c, circ(276,558,28));
    shape(c, ell(500,478,30,85,-0.3)); shape(c, circ(524,558,28));
    shape(c, circ(400,262,112));
    shape(c, c=>{ c.moveTo(287,262); c.quadraticCurveTo(290,142,400,140); c.quadraticCurveTo(510,142,513,262); c.quadraticCurveTo(482,198,440,208); c.lineTo(400,255); c.lineTo(360,208); c.quadraticCurveTo(318,198,287,262); c.closePath(); });
    E(c,360,282,15); E(c,440,282,15);
    blush(c,326,318,0.85); blush(c,474,318,0.85);
    shape(c, c=>{ c.moveTo(365,312); c.quadraticCurveTo(400,322,435,312); c.quadraticCurveTo(430,352,400,352); c.quadraticCurveTo(370,352,365,312); c.closePath(); });
    shape(c, poly(375,316, 393,319, 384,338)); shape(c, poly(425,316, 407,319, 416,338));
    shape(c, starP(110,140,32,14)); shape(c, starP(690,140,32,14)); shape(c, moonP(715,500,55)); shape(c, starP(110,600,26,11));
  }},
  {cat:'halloween', vi:'cú mèo đêm trăng', en:'the night owl', draw(c){
    shape(c, circ(400,330,275));
    tube(c,30, c=>{ c.moveTo(55,662); c.quadraticCurveTo(400,612,745,652); });
    shape(c, leafP(110,610,48,24,-0.6)); shape(c, leafP(690,605,48,24,0.6));
    shape(c, poly(278,305, 262,198, 342,262)); shape(c, poly(522,305, 538,198, 458,262));
    shape(c, ell(400,440,150,190));
    shape(c, ell(400,510,92,105));
    [[370,470],[430,470],[340,525],[400,525],[460,525],[370,580],[430,580]].forEach(([x,y])=>arcLine(x,y,16,0.15*PI,0.85*PI)(c));
    shape(c, ell(268,470,50,112,0.22)); shape(c, ell(532,470,50,112,-0.22));
    shape(c, circ(339,365,60)); shape(c, circ(461,365,60));
    E(c,345,370,27); E(c,455,370,27);
    shape(c, poly(384,412, 416,412, 400,448));
    blush(c,300,430,0.8); blush(c,500,430,0.8);
    shape(c, ell(360,630,34,20)); shape(c, ell(440,630,34,20));
    shape(c, starP(90,100,32,14)); shape(c, starP(710,100,28,12)); shape(c, starP(80,420,24,10)); shape(c, starP(720,430,26,11));
  }},
  {cat:'halloween', vi:'nồi phép thuật', en:'the magic cauldron', draw(c){
    tube(c,16, c=>{ c.moveTo(540,330); c.lineTo(625,165); }); shape(c, circ(630,150,26));
    shape(c, ell(400,520,250,195));
    shape(c, c=>{ c.moveTo(170,350); c.quadraticCurveTo(195,290,258,302); c.quadraticCurveTo(300,262,360,286); c.quadraticCurveTo(420,250,480,286); c.quadraticCurveTo(540,262,580,302); c.quadraticCurveTo(632,300,630,350); c.closePath(); });
    [[260,440],[520,455]].forEach(([x,y])=>shape(c, c=>{ c.moveTo(x-24,380); c.lineTo(x-24,y); c.arc(x,y,24,PI,0,true); c.lineTo(x+24,380); c.closePath(); }));
    shape(c, rrect(140,330,520,62,31));
    shape(c, drop(300,668,52)); shape(c, drop(500,668,52)); shape(c, drop(400,650,68));
    shape(c, rrect(220,712,360,40,20));
    E(c,330,515,18); E(c,470,515,18);
    blush(c,285,560,1); blush(c,515,560,1);
    smile(c,400,530,36);
    shape(c, circ(290,225,32)); shape(c, circ(415,175,46)); shape(c, circ(520,225,26)); shape(c, circ(345,95,26)); shape(c, circ(470,80,32));
    shape(c, starP(120,180,32,14)); shape(c, starP(690,300,30,13)); shape(c, starP(110,420,26,11));
  }},
  {cat:'halloween', vi:'vườn bí ngô', en:'the pumpkin patch', draw(c){
    shape(c, moonP(660,140,80)); shape(c, starP(420,90,30,13)); shape(c, starP(140,120,34,14));
    shape(c, rect(50,350,700,36)); shape(c, rect(50,450,700,36));
    [80,240,400,560,720].forEach(x=>shape(c, poly(x-25,560, x-25,290, x,262, x+25,290, x+25,560)));
    shape(c, rrect(30,690,740,70,35));
    tube(c,12, c=>{ c.moveTo(250,640); c.bezierCurveTo(300,560,380,620,350,470); c.moveTo(560,660); c.bezierCurveTo(500,600,470,560,455,470); });
    shape(c, leafP(260,575,40,22,-0.7)); shape(c, leafP(520,595,40,22,0.6));
    pumpkin(c,400,520,175,140);
    E(c,355,500,20); E(c,445,500,20); blush(c,310,545,1); blush(c,490,545,1); smile(c,400,520,40);
    pumpkin(c,160,640,105,82); E(c,135,632,12); E(c,185,632,12); smile(c,160,645,20);
    pumpkin(c,645,655,95,74); E(c,622,648,11); E(c,668,648,11); smile(c,645,660,18);
  }}
);
})();
