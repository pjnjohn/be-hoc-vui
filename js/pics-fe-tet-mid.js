'use strict';
/* Tranh lễ hội: tet-mid */
(()=>{
const PI=Math.PI;
// mắt tròn có chấm sáng
const eye=(c,x,y,r)=>{ dot(c,x,y,r); c.beginPath(); c.arc(x+r*.35,y-r*.35,r*.36,0,PI*2); c.fillStyle='#fff'; c.fill(); };
// khuôn mặt dễ thương: mắt + miệng cười + má hồng
const face=(c,x,y,r)=>{ eye(c,x-r*.36,y+r*.06,r*.12); eye(c,x+r*.36,y+r*.06,r*.12); smile(c,x,y+r*.26,r*.2);
  shape(c, ell(x-r*.6,y+r*.36,Math.max(17,r*.16),Math.max(12,r*.1))); shape(c, ell(x+r*.6,y+r*.36,Math.max(17,r*.16),Math.max(12,r*.1))); };
// cành cây thuôn
const br=(x1,y1,x2,y2,w)=>{ const L=Math.hypot(x2-x1,y2-y1), ux=-(y2-y1)/L*w/2, uy=(x2-x1)/L*w/2; return poly(x1+ux,y1+uy, x2+ux*.55,y2+uy*.55, x2-ux*.55,y2-uy*.55, x1-ux,y1-uy); };
// nét vẽ chỉ nằm trong một hình
const clipTo=(c,p,f)=>{ c.save(); c.beginPath(); p(c); c.clip(); f(); c.restore(); };
// trăng khuyết: hình tròn (x,y,R) trừ hình tròn lệch (dx,dy,r2)
const crescent=(x,y,R,dx,dy,r2)=>c=>{ const x2=x+dx,y2=y+dy,d=Math.hypot(dx,dy), a=(R*R-r2*r2+d*d)/(2*d), h=Math.sqrt(R*R-a*a), bx=x+a*dx/d, by=y+a*dy/d;
  const p1=[bx+h*dy/d,by-h*dx/d], p2=[bx-h*dy/d,by+h*dx/d], T=PI*2, m=v=>((v%T)+T)%T, inArc=(s,e,t)=>m(t-s)<m(e-s);
  const A1=Math.atan2(p1[1]-y,p1[0]-x), A2=Math.atan2(p2[1]-y,p2[0]-x), B1=Math.atan2(p1[1]-y2,p1[0]-x2), B2=Math.atan2(p2[1]-y2,p2[0]-x2), away=Math.atan2(-dy,-dx);
  c.moveTo(p1[0],p1[1]); c.arc(x,y,R,A1,A2,!inArc(A1,A2,away)); c.arc(x2,y2,r2,B2,B1,!inArc(B2,B1,away)); c.closePath(); };
// tán cây / đám mây lượn sóng
const puff=(x,y,rx,ry,n,k=0.5)=>c=>{ for(let i=0;i<=n;i++){ const a=i*2*PI/n, px=x+Math.cos(a)*rx, py=y+Math.sin(a)*ry; if(!i){ c.moveTo(px,py); continue; } const m=a-PI/n; c.quadraticCurveTo(x+Math.cos(m)*rx*(1+k),y+Math.sin(m)*ry*(1+k),px,py); } c.closePath(); };
// dải lụa uốn lượn (đường cong bezier có bề rộng w)
const ribbon=(P,w)=>c=>{ const B=t=>{ const u=1-t; return [u*u*u*P[0]+3*u*u*t*P[2]+3*u*t*t*P[4]+t*t*t*P[6], u*u*u*P[1]+3*u*u*t*P[3]+3*u*t*t*P[5]+t*t*t*P[7]]; };
  const L=[],Rr=[]; for(let i=0;i<=40;i++){ const t=i/40, p=B(t), q=B(Math.min(1,t+.01)), o=B(Math.max(0,t-.01)), dx=q[0]-o[0], dy=q[1]-o[1], d=Math.hypot(dx,dy)||1; L.push([p[0]-dy/d*w/2,p[1]+dx/d*w/2]); Rr.push([p[0]+dy/d*w/2,p[1]-dx/d*w/2]); }
  c.moveTo(L[0][0],L[0][1]); L.forEach(p=>c.lineTo(p[0],p[1])); Rr.reverse().forEach(p=>c.lineTo(p[0],p[1])); c.closePath(); };
// pháo hoa nổ
const burst=(c,x,y,R,n=8)=>{ for(let i=0;i<n;i++){ const a=i*PI*2/n; shape(c, ell(x+Math.cos(a)*R*.55,y+Math.sin(a)*R*.55,R*.27,Math.max(15,R*.11),a));
  const b=a+PI/n; shape(c, circ(x+Math.cos(b)*R*.85,y+Math.sin(b)*R*.85,Math.max(16,R*.11))); } shape(c, circ(x,y,Math.max(20,R*.17))); };

PICS.push(
  /* 🧧 Tết */
  {cat:'tet', vi:'bình hoa đào', en:'the peach blossom vase', draw(c){
    [[392,262,290,165,16],[393,232,490,125,16],[300,347,140,335,18],[510,302,665,360,18],[605,225,655,130,15]].forEach(b=>shape(c, br(...b)));
    shape(c, br(395,445,205,255,26)); shape(c, br(398,395,605,225,26));
    shape(c, br(400,540,390,150,32));
    [[390,150],[290,165],[490,125],[205,255],[140,335],[605,225],[655,130],[665,360],[570,335],[330,425],[460,330]].forEach(([x,y])=>flower5(c,x,y,25));
    [[245,170],[560,165],[220,380]].forEach(([x,y])=>shape(c, circ(x,y,17)));
    shape(c, ell(400,650,155,125));
    shape(c, rrect(345,505,110,75,16)); shape(c, ell(400,505,78,22));
    shape(c, c=>{ c.moveTo(255,615); c.quadraticCurveTo(400,665,545,615); c.lineTo(550,650); c.quadraticCurveTo(400,700,250,650); c.closePath(); });
    flower5(c,400,720,22); shape(c, circ(290,700,18)); shape(c, circ(510,700,18));
  }},
  {cat:'tet', vi:'bánh tét', en:'the rolled sticky rice cake', draw(c){
    shape(c, ell(400,650,340,80));
    shape(c, ell(140,440,55,115)); shape(c, rect(140,325,330,230));
    [215,300,385].forEach(x=>shape(c, rect(x-18,325,36,230)));
    shape(c, ell(470,440,55,115)); shape(c, ell(470,440,28,70));
    shape(c, circ(615,520,118)); shape(c, circ(615,520,92)); shape(c, circ(615,520,52)); shape(c, ell(615,520,24,20));
  }},
  {cat:'tet', vi:'câu đối đỏ', en:'the red couplets', draw(c){
    line(c,150,140,200,75); line(c,250,140,200,75); line(c,550,140,600,75); line(c,650,140,600,75); dot(c,200,72,11); dot(c,600,72,11);
    [200,600].forEach(x=>{
      shape(c, rect(x-65,150,130,550)); shape(c, rrect(x-85,135,170,30,14)); shape(c, rrect(x-85,690,170,30,14));
      flower5(c,x,235,22); shape(c, poly(x,300, x+42,340, x,380, x-42,340)); shape(c, circ(x,445,42)); shape(c, starP(x,448,32,14));
      shape(c, poly(x,505, x+42,545, x,585, x-42,545)); flower5(c,x,635,20);
    });
    shape(c, rrect(300,115,200,90,10)); shape(c, circ(340,160,20)); flower5(c,400,160,18); shape(c, circ(460,160,20));
    line(c,400,205,400,280);
    shape(c, circ(400,390,110)); shape(c, circ(400,390,75)); flower5(c,400,390,26);
    shape(c, circ(400,520,20)); shape(c, poly(385,537, 415,537, 440,665, 360,665)); line(c,400,560,400,665);
  }},
  {cat:'tet', vi:'pháo hoa', en:'the fireworks', draw(c){
    burst(c,230,220,145); burst(c,560,190,135); burst(c,420,420,90,7);
    shape(c, starP(680,420,30,13)); shape(c, starP(100,430,28,12)); shape(c, starP(400,80,26,11));
    shape(c, rect(80,560,120,200)); shape(c, poly(70,560, 140,490, 210,560));
    shape(c, rect(200,600,110,160));
    shape(c, rect(330,640,140,120)); shape(c, rect(355,575,90,65));
    shape(c, c=>{ c.moveTo(300,640); c.quadraticCurveTo(320,615,345,612); c.lineTo(455,612); c.quadraticCurveTo(480,615,500,640); c.closePath(); });
    shape(c, c=>{ c.moveTo(330,575); c.quadraticCurveTo(345,548,370,545); c.lineTo(430,545); c.quadraticCurveTo(455,548,470,575); c.closePath(); });
    shape(c, rect(490,590,120,170)); shape(c, rect(610,540,110,220)); shape(c, poly(600,540, 665,480, 730,540));
    [[105,600],[155,600],[105,670],[155,670],[225,630],[270,630],[225,690],[270,690],[515,620],[565,620],[515,690],[565,690],[635,580],[685,580],[635,650],[685,650]].forEach(([x,y])=>shape(c, rect(x-12,y,26,34)));
    shape(c, rrect(380,690,40,70,16)); shape(c, rect(375,590,50,40));
    line(c,60,760,740,760);
  }},
  {cat:'tet', vi:'múa lân', en:'the lion dance', draw(c){
    [400,480,580,650].forEach(x=>{ shape(c, rrect(x,520,55,150,18)); shape(c, ell(x+27,685,45,24)); });
    shape(c, blob(722,300,48,7,8));
    shape(c, c=>{ c.moveTo(360,240); c.quadraticCurveTo(560,170,705,285); c.lineTo(712,520); for(let i=0;i<6;i++){ const x=712-(i+1)*58; c.quadraticCurveTo(x+29,575,x,535); } c.closePath(); });
    flower5(c,560,330,26); shape(c, circ(650,430,32)); shape(c, circ(500,440,32));
    shape(c, poly(255,200, 280,95, 305,200));
    shape(c, blob(280,345,170,14,16));
    shape(c, ell(280,355,135,122));
    shape(c, ell(225,272,48,18,-0.15)); shape(c, ell(335,272,48,18,0.15));
    shape(c, circ(225,325,40)); shape(c, circ(335,325,40)); eye(c,228,330,17); eye(c,332,330,17);
    shape(c, ell(280,385,38,24));
    shape(c, c=>{ c.moveTo(210,420); c.quadraticCurveTo(280,520,350,420); c.quadraticCurveTo(280,445,210,420); c.closePath(); });
    shape(c, ell(195,405,18,12)); shape(c, ell(365,405,18,12));
  }},
  {cat:'tet', vi:'bé chúc Tết', en:'the New Year wish', draw(c){
    flower5(c,140,200,30); flower5(c,660,200,30); flower5(c,130,600,26); flower5(c,670,600,26); shape(c, starP(150,410,26,11)); shape(c, starP(650,410,26,11));
    shape(c, poly(335,600, 465,600, 488,760, 312,760)); line(c,400,625,400,760);
    shape(c, ell(352,765,44,20)); shape(c, ell(448,765,44,20));
    shape(c, poly(335,530, 290,695, 370,690)); shape(c, poly(465,530, 510,695, 430,690));
    shape(c, c=>{ c.moveTo(352,342); c.lineTo(448,342); c.lineTo(490,392); c.lineTo(470,540); c.lineTo(462,700); c.lineTo(338,700); c.lineTo(330,540); c.lineTo(310,392); c.closePath(); });
    flower5(c,400,610,24);
    shape(c, poly(350,345, 296,390, 318,520, 368,500)); shape(c, poly(450,345, 504,390, 482,520, 432,500));
    shape(c, rrect(345,398,110,135,12)); shape(c, c=>{ c.moveTo(351,404); c.lineTo(449,404); c.quadraticCurveTo(438,455,400,465); c.quadraticCurveTo(362,455,351,404); c.closePath(); });
    shape(c, circ(400,495,18));
    shape(c, circ(350,505,22)); shape(c, circ(450,505,22));
    shape(c, rrect(372,318,56,40,10));
    shape(c, circ(400,235,100));
    shape(c, c=>{ c.arc(400,235,104,PI,PI*2); c.quadraticCurveTo(470,170,400,190); c.quadraticCurveTo(330,170,296,235); c.closePath(); });
    shape(c, ell(400,158,124,52)); clipTo(c, ell(400,158,124,52), ()=>{ line(c,305,215,350,100); line(c,378,215,423,100); line(c,451,215,496,100); });
    face(c,400,250,100);
  }},
  {cat:'tet', vi:'dưa hấu Tết', en:'the carved watermelon', draw(c){
    shape(c, ell(400,700,330,60));
    shape(c, rrect(355,200,30,50,8));
    shape(c, ell(370,440,260,210));
    clipTo(c, ell(370,440,260,210), ()=>{ [190,280,460,550].forEach(x=>{ c.beginPath(); c.moveTo(x,220); for(let y=220;y<660;y+=55) c.quadraticCurveTo(x+(((y-220)/55)%2?-22:22),y+27,x,y+55); c.stroke(); }); });
    shape(c, circ(370,440,115)); flower5(c,370,440,40);
    [0,1,2,3,4].forEach(i=>{ const a=i*PI*2/5-PI/2+PI/5; shape(c, ell(370+Math.cos(a)*92,440+Math.sin(a)*92,20,12,a)); });
    shape(c, c=>{ c.moveTo(460,575); c.arc(600,575,140,PI,0,true); c.closePath(); });
    shape(c, c=>{ c.moveTo(492,575); c.arc(600,575,108,PI,0,true); c.closePath(); });
    [[560,610],[600,630],[640,610],[580,665],[625,665],[540,640],[665,640]].forEach(([x,y])=>dot(c,x,y,7));
  }},
  {cat:'tet', vi:'khay mứt Tết', en:'the New Year candy tray', draw(c){
    shape(c, circ(400,400,330)); shape(c, circ(400,400,290));
    for(let i=0;i<6;i++){ const a=i*PI/3+PI/6; line(c,400+Math.cos(a)*110,400+Math.sin(a)*110,400+Math.cos(a)*290,400+Math.sin(a)*290); }
    shape(c, circ(400,400,110)); flower5(c,400,400,38);
    const P=(r,a)=>[400+Math.cos(a)*r,400+Math.sin(a)*r];
    for(let k=0;k<6;k++){ const a=k*PI/3; [[165,a-0.2],[165,a+0.2],[238,a]].forEach(([r,b])=>{ const [x,y]=P(r,b);
      if(k===0) shape(c, ell(x,y,24,17,b));
      else if(k===1) shape(c, ell(x,y,40,16,b+PI/2));
      else if(k===2) shape(c, circ(x,y,27));
      else if(k===3) shape(c, blob(x,y,28,5,5));
      else if(k===4){ shape(c, poly(x-22,y,x-44,y-18,x-44,y+18)); shape(c, poly(x+22,y,x+44,y-18,x+44,y+18)); shape(c, ell(x,y,28,19)); }
      else { dot(c,x-14,y-8,7); dot(c,x+14,y-6,7); dot(c,x,y+12,7); } }); }
  }},
  {cat:'tet', vi:'đôi đèn lồng đỏ', en:'the pair of red lanterns', draw(c){
    shape(c, rrect(100,90,600,40,18));
    [[260,0],[540,1]].forEach(([x,k])=>{
      line(c,x,130,x,175);
      shape(c, ell(x,330,125,150)); shape(c, ell(x,330,72,150));
      shape(c, circ(x,330,50)); k? shape(c, starP(x,333,36,16)) : shape(c, heart(x,336,26));
      shape(c, rrect(x-55,168,110,35,10)); shape(c, rrect(x-55,462,110,35,10));
      shape(c, circ(x,518,20)); shape(c, poly(x-28,535, x+28,535, x+45,680, x-45,680)); line(c,x,555,x,680);
    });
    flower5(c,400,600,32); shape(c, starP(110,620,30,13)); shape(c, starP(690,620,30,13));
  }},
  {cat:'tet', vi:'chú ngựa năm mới', en:'the New Year horse', draw(c){
    shape(c, puff(185,470,52,105,9,0.4));
    [[245,500],[320,515],[470,515],[545,500]].forEach(([x,y])=>{ shape(c, rrect(x,y,60,190,26)); shape(c, rrect(x-4,668,68,46,14)); });
    shape(c, c=>{ c.moveTo(500,240); c.quadraticCurveTo(470,360,440,430); c.lineTo(610,450); c.quadraticCurveTo(600,350,640,300); c.closePath(); });
    [[515,195],[487,255],[465,318],[450,380]].forEach(([x,y])=>shape(c, ell(x,y,40,46,0.35)));
    shape(c, ell(400,460,200,115));
    flower5(c,330,455,30);
    shape(c, poly(530,175, 538,78, 590,140)); shape(c, poly(610,140, 662,78, 670,175));
    shape(c, circ(600,235,105));
    shape(c, blob(600,140,40,5,6));
    eye(c,562,225,14); eye(c,638,225,14);
    shape(c, ell(600,298,74,46)); dot(c,575,290,8); dot(c,625,290,8); smile(c,600,302,22);
    shape(c, ell(522,268,15,10)); shape(c, ell(678,268,15,10));
  }},

  /* 🏮 Trung thu */
  {cat:'mid', vi:'đèn cá chép', en:'the carp lantern', draw(c){
    shape(c, poly(110,105, 700,58, 703,90, 113,138));
    line(c,425,122,425,300);
    shape(c, c=>{ c.moveTo(600,440); c.lineTo(745,315); c.quadraticCurveTo(695,440,745,565); c.closePath(); });
    shape(c, c=>{ c.moveTo(320,312); c.quadraticCurveTo(430,215,530,315); c.closePath(); });
    shape(c, ell(330,595,48,26,-0.5)); shape(c, ell(480,598,48,26,0.45));
    shape(c, ell(410,440,230,145));
    clipTo(c, ell(410,440,230,145), ()=>{ [380,460,540].forEach(x=>{ c.beginPath(); c.moveTo(x,280); for(let y=280;y<600;y+=52) c.quadraticCurveTo(x+34,y+26,x,y+52); c.stroke(); }); curve(c,320,300,275,440,320,580); });
    shape(c, circ(245,405,32)); eye(c,240,410,15);
    smile(c,215,452,20); shape(c, ell(268,488,17,11));
    shape(c, circ(120,330,26)); shape(c, circ(95,425,22)); shape(c, circ(125,520,30));
  }},
  {cat:'mid', vi:'đèn con thỏ', en:'the rabbit lantern', draw(c){
    shape(c, ell(335,150,52,108,-0.18)); shape(c, ell(338,165,22,72,-0.18));
    shape(c, ell(465,150,52,108,0.18)); shape(c, ell(462,165,22,72,0.18));
    shape(c, circ(605,480,36));
    shape(c, circ(280,695,52)); shape(c, circ(520,695,52)); shape(c, circ(280,695,18)); shape(c, circ(520,695,18));
    shape(c, ell(400,500,205,125));
    flower5(c,320,520,26); flower5(c,480,520,26);
    shape(c, rrect(190,612,420,40,16));
    shape(c, circ(400,300,115)); face(c,400,305,115); dot(c,400,322,8);
    curve(c,190,632,120,610,108,540); shape(c, circ(105,515,22));
    shape(c, starP(120,140,32,14)); shape(c, starP(680,150,32,14)); shape(c, starP(690,330,24,10));
  }},
  {cat:'mid', vi:'chú Cuội', en:'Cuoi under the banyan tree', draw(c){
    shape(c, circ(400,400,330));
    shape(c, circ(175,470,38)); shape(c, circ(175,590,26)); shape(c, circ(620,230,36)); shape(c, circ(455,655,32)); shape(c, circ(650,420,24));
    shape(c, c=>{ c.moveTo(298,360); c.quadraticCurveTo(312,480,282,555); c.quadraticCurveTo(262,595,228,610); c.lineTo(425,610); c.quadraticCurveTo(388,592,375,555); c.quadraticCurveTo(352,480,368,360); c.closePath(); });
    shape(c, puff(330,250,150,120,11,0.55));
    shape(c, ell(270,230,34,17,-0.5)); shape(c, ell(380,195,34,17,0.4)); shape(c, ell(350,300,34,17,-0.2)); shape(c, ell(240,320,30,15,0.5)); shape(c, ell(430,290,30,15,0.6));
    shape(c, ell(540,595,100,36));
    shape(c, rrect(478,455,124,135,42));
    shape(c, circ(478,590,22)); shape(c, circ(602,590,22));
    shape(c, circ(540,385,76)); face(c,540,395,76);
    shape(c, c=>{ c.arc(540,385,80,PI,PI*2); c.quadraticCurveTo(580,350,560,335); c.quadraticCurveTo(540,355,520,335); c.quadraticCurveTo(500,350,460,385); c.closePath(); });
    shape(c, starP(85,90,30,13)); shape(c, starP(715,90,30,13)); shape(c, starP(85,715,30,13)); shape(c, starP(715,715,30,13));
  }},
  {cat:'mid', vi:'chị Hằng', en:'the Moon Lady', draw(c){
    shape(c, crescent(630,160,105,-45,-25,88));
    shape(c, starP(120,120,32,14)); shape(c, starP(230,85,22,10)); shape(c, starP(110,265,22,10));
    shape(c, ribbon([350,360, 230,340, 260,560, 120,620],34)); shape(c, ribbon([450,360, 570,340, 540,560, 680,620],34));
    shape(c, c=>{ c.moveTo(312,250); c.quadraticCurveTo(295,420,330,480); c.lineTo(470,480); c.quadraticCurveTo(505,420,488,250); c.closePath(); });
    shape(c, circ(400,140,46)); shape(c, heart(458,152,20));
    shape(c, c=>{ c.moveTo(368,335); c.lineTo(432,335); c.quadraticCurveTo(470,440,575,700); c.lineTo(225,700); c.quadraticCurveTo(330,440,368,335); c.closePath(); });
    shape(c, rrect(340,440,120,36,10));
    flower5(c,400,532,22);
    shape(c, poly(372,342, 322,372, 298,478, 396,468)); shape(c, poly(428,342, 478,372, 502,478, 404,468));
    shape(c, circ(400,478,24));
    shape(c, circ(400,250,90));
    shape(c, c=>{ c.arc(400,250,94,PI,PI*2); c.quadraticCurveTo(460,190,400,200); c.quadraticCurveTo(340,190,306,250); c.closePath(); });
    face(c,400,262,90);
    cloud(c,390,728,140);
    shape(c, ell(588,500,18,50,-0.15)); shape(c, ell(632,500,18,50,0.15)); shape(c, ell(610,625,55,45)); shape(c, circ(610,565,45)); eye(c,594,562,7); eye(c,626,562,7); dot(c,610,580,5);
  }},
  {cat:'mid', vi:'bé rước đèn', en:'the lantern parade', draw(c){
    shape(c, crescent(130,130,60,28,-18,52)); shape(c, starP(260,90,22,10)); shape(c, starP(720,420,26,11)); shape(c, starP(110,420,24,10));
    line(c,478,378,610,190);
    shape(c, rect(285,640,36,95)); shape(c, rect(340,640,36,95)); shape(c, ell(300,742,40,20)); shape(c, ell(362,742,40,20));
    shape(c, rrect(262,565,136,85,20)); line(c,330,600,330,650);
    shape(c, rrect(250,420,160,165,42));
    shape(c, poly(258,455, 212,560, 245,572, 285,480)); shape(c, circ(228,578,22));
    shape(c, poly(392,445, 462,368, 492,392, 410,478)); shape(c, circ(480,378,25));
    flower5(c,330,505,24);
    shape(c, circ(330,320,100));
    shape(c, c=>{ c.arc(330,320,104,PI,PI*2); c.quadraticCurveTo(400,280,370,268); c.quadraticCurveTo(350,290,330,268); c.quadraticCurveTo(310,290,290,268); c.quadraticCurveTo(260,280,226,320); c.closePath(); });
    face(c,330,335,100);
    shape(c, starP(610,190,125,58)); shape(c, starP(610,198,52,24));
  }},
  {cat:'mid', vi:'hộp bánh trung thu', en:'the mooncake box', draw(c){
    shape(c, rect(140,300,380,250)); shape(c, poly(140,300, 520,300, 640,220, 260,220)); shape(c, poly(520,300, 640,220, 640,470, 520,550));
    shape(c, rect(310,300,40,250)); shape(c, poly(310,300, 350,300, 470,220, 430,220));
    flower5(c,225,410,30); flower5(c,435,410,30); shape(c, circ(580,385,30));
    shape(c, ell(340,240,48,24,-0.3)); shape(c, ell(440,240,48,24,0.3)); shape(c, circ(390,258,18));
    shape(c, blob(290,640,112,14,7)); shape(c, circ(290,640,72)); flower5(c,290,640,24);
    shape(c, blob(545,665,92,12,6)); shape(c, circ(545,665,58)); shape(c, heart(545,668,26));
  }},
  {cat:'mid', vi:'trống lân', en:'the lion dance drum', draw(c){
    shape(c, poly(225,600, 255,600, 195,760, 165,760)); shape(c, poly(545,600, 575,600, 635,760, 605,760));
    const body=c=>{ c.moveTo(170,330); c.quadraticCurveTo(140,480,170,630); c.ellipse(400,630,230,70,0,PI,0,true); c.quadraticCurveTo(660,480,630,330); c.closePath(); };
    shape(c, body);
    clipTo(c, body, ()=>{ [390,545].forEach(y=>{ c.beginPath(); c.ellipse(400,y,262,72,0,0,PI); c.stroke(); }); for(let i=0;i<7;i++){ const a=PI*(0.12+i*0.127); dot(c,400+Math.cos(a)*240,415+Math.sin(a)*72,7); dot(c,400+Math.cos(a)*240,570+Math.sin(a)*72,7); } });
    shape(c, circ(400,540,55)); shape(c, starP(400,543,38,17));
    shape(c, ell(400,330,230,70)); shape(c, ell(400,330,165,42));
    shape(c, br(215,110,505,275,26)); shape(c, circ(505,275,24));
    shape(c, br(585,110,295,275,26)); shape(c, circ(295,275,24));
  }},
  {cat:'mid', vi:'trăng rằm', en:'the full moon', draw(c){
    shape(c, circ(400,320,230)); face(c,400,325,230);
    shape(c, circ(270,190,26)); shape(c, circ(540,175,20));
    cloud(c,225,585,120); cloud(c,575,615,115);
    shape(c, starP(110,120,40,17)); shape(c, starP(690,130,34,15)); shape(c, starP(95,380,26,11)); shape(c, starP(705,380,30,13));
  }},
  {cat:'mid', vi:'mặt nạ giấy', en:'the paper mask', draw(c){
    shape(c, poly(475,560, 505,550, 605,770, 575,782));
    shape(c, poly(195,310, 225,105, 365,215)); shape(c, poly(605,310, 575,105, 435,215));
    shape(c, poly(240,265, 248,165, 318,222)); shape(c, poly(560,265, 552,165, 482,222));
    shape(c, ell(400,380,250,200));
    [300,500].forEach(x=>shape(c, c=>{ c.moveTo(x-62,350); c.quadraticCurveTo(x,285,x+62,350); c.quadraticCurveTo(x,410,x-62,350); c.closePath(); }));
    flower5(c,400,255,22);
    shape(c, heart(400,425,20));
    arcLine(381,452,19,0.1*PI,0.9*PI)(c); arcLine(419,452,19,0.1*PI,0.9*PI)(c);
    line(c,300,445,200,430); line(c,300,470,205,480); line(c,500,445,600,430); line(c,500,470,595,480);
    shape(c, circ(300,525,24)); shape(c, circ(500,525,24));
    shape(c, starP(130,650,34,15)); shape(c, starP(700,150,28,12));
  }},
  {cat:'mid', vi:'chó bưởi', en:'the pomelo dog', draw(c){
    shape(c, ell(400,690,300,50));
    [[290,520,280,660],[350,530,345,665],[450,530,455,665],[510,520,520,660]].forEach(([a,b,x,y])=>{ line(c,a,b,x,y); shape(c, circ(x,y,17)); });
    shape(c, ell(195,380,26,72,-0.5));
    [250,310,370,430,490].forEach(x=>shape(c, ell(x,450,52,92)));
    shape(c, circ(590,345,92));
    shape(c, ell(515,330,30,66,0.35)); shape(c, ell(665,330,30,66,-0.35));
    eye(c,560,335,12); eye(c,620,335,12); dot(c,590,365,10); smile(c,590,368,20);
    shape(c, ell(545,380,15,10)); shape(c, ell(635,380,15,10));
    shape(c, starP(130,150,30,13)); shape(c, starP(690,130,28,12));
  }}
);
})();
