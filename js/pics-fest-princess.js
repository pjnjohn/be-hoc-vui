'use strict';
/* Tranh thêm: fest-princess */
(()=>{
// hình chuông (toạ độ gốc ở tâm, s = cỡ, a = góc nghiêng)
const bellP=(x,y,s,a)=>c=>{ c.save(); c.translate(x,y); c.rotate(a);
  c.moveTo(0,-s*0.95); c.bezierCurveTo(s*0.6,-s*0.95, s*0.55,-s*0.2, s*0.6,s*0.35); c.quadraticCurveTo(s*0.65,s*0.62, s*0.9,s*0.72);
  c.lineTo(-s*0.9,s*0.72); c.quadraticCurveTo(-s*0.65,s*0.62, -s*0.6,s*0.35); c.bezierCurveTo(-s*0.55,-s*0.2, -s*0.6,-s*0.95, 0,-s*0.95); c.closePath(); c.restore(); };
// nơ: hai tai + nút giữa
const bow=(c,x,y,s)=>{ shape(c, poly(x,y, x-s*1.6,y-s, x-s*1.6,y+s)); shape(c, poly(x,y, x+s*1.6,y-s, x+s*1.6,y+s)); shape(c, circ(x,y,s*0.5)); };
// vương miện nhỏ
const crownP=(x,y,w,h)=>poly(x-w/2,y, x-w/2,y-h, x-w/4,y-h*0.55, x,y-h*1.1, x+w/4,y-h*0.55, x+w/2,y-h, x+w/2,y);

PICS.push(
  /* 🏮 lễ hội */
  {cat:'fest', vi:'bao lì xì', en:'the red envelope', draw(c){
    shape(c, rrect(200,120,400,580,34));
    shape(c, c=>{ c.moveTo(212,140); c.lineTo(588,140); c.quadraticCurveTo(570,300,400,350); c.quadraticCurveTo(230,300,212,140); c.closePath(); });
    shape(c, circ(400,350,55)); shape(c, heart(400,352,28));
    flower5(c,400,540,50);
    shape(c, starP(270,640,26,11)); shape(c, starP(530,640,26,11));
    [[120,640],[680,560],[110,230]].forEach(([x,y])=>{ shape(c, circ(x,y,45)); shape(c, rect(x-13,y-13,26,26)); });
    shape(c, starP(690,200,30,13));
  }},
  {cat:'fest', vi:'cây quất', en:'the kumquat tree', draw(c){
    shape(c, rect(380,420,40,170));
    shape(c, blob(400,290,230,9,22));
    [[300,220],[400,160],[500,220],[250,320],[350,300],[460,310],[560,330],[300,420],[420,400],[530,430],[200,240],[600,230]].forEach(([x,y])=>shape(c, circ(x,y,26)));
    [[255,520],[560,150]].forEach(([x,y])=>{ line(c,x+20,y-60,x+20,y-35); shape(c, rrect(x,y-35,40,58,6)); });
    shape(c, poly(270,610, 530,610, 500,770, 300,770));
    shape(c, rrect(240,570,320,55,18));
    flower5(c,400,695,26);
  }},
  {cat:'fest', vi:'đầu lân', en:'the lion dance head', draw(c){
    shape(c, blob(400,460,300,14,24));
    shape(c, poly(365,280, 400,90, 435,280));
    shape(c, ell(400,470,240,205));
    shape(c, circ(400,305,26));
    shape(c, ell(290,330,85,28,-0.2)); shape(c, ell(510,330,85,28,0.2));
    shape(c, circ(295,410,70)); shape(c, circ(505,410,70));
    shape(c, circ(305,420,32)); shape(c, circ(495,420,32)); dot(c,305,420,16); dot(c,495,420,16);
    shape(c, heart(400,490,40));
    shape(c, c=>{ c.moveTo(260,560); c.quadraticCurveTo(400,720,540,560); c.quadraticCurveTo(400,610,260,560); c.closePath(); });
    shape(c, circ(230,520,26)); shape(c, circ(570,520,26));
  }},
  {cat:'fest', vi:'mâm ngũ quả', en:'the five-fruit tray', draw(c){
    shape(c, poly(310,690, 490,690, 540,770, 260,770));
    [[215,470,-0.95],[295,410,-0.5],[505,410,0.5],[585,470,0.95]].forEach(([x,y,a])=>shape(c, ell(x,y,42,150,a)));
    shape(c, ell(400,250,22,45,0.5)); shape(c, rect(392,240,16,40));
    shape(c, circ(400,400,135));
    shape(c, ell(400,680,330,55));
    shape(c, circ(225,590,75)); shape(c, circ(575,590,75));
    shape(c, ell(400,600,95,70));
    [[225,515],[575,515]].forEach(([x,y])=>shape(c, ell(x+18,y-6,22,11,-0.4)));
  }},
  {cat:'fest', vi:'áo dài', en:'the ao dai', draw(c){
    shape(c, poly(400,72, 250,150, 550,150)); arcLine(400,48,22,Math.PI*0.95,Math.PI*2.5)(c);
    shape(c, poly(330,440, 470,440, 535,775, 425,775, 400,600, 375,775, 265,775));
    shape(c, poly(312,170, 245,195, 175,530, 235,545, 290,320)); shape(c, poly(488,170, 555,195, 625,530, 565,545, 510,320));
    shape(c, c=>{ c.moveTo(350,125); c.lineTo(450,125); c.lineTo(500,175); c.quadraticCurveTo(490,300,475,420); c.lineTo(465,760); c.lineTo(335,760); c.lineTo(325,420); c.quadraticCurveTo(310,300,300,175); c.closePath(); });
    shape(c, rrect(360,95,80,50,14));
    curve(c,350,140,400,200,450,140);
    flower5(c,400,330,30); flower5(c,375,560,20); flower5(c,425,670,20);
    shape(c, ell(205,560,30,18)); shape(c, ell(595,560,30,18));
  }},
  {cat:'fest', vi:'chiếc tất Noel', en:'the Christmas stocking', draw(c){
    shape(c, rect(470,40,30,140)); shape(c, ell(485,40,40,22));
    shape(c, rect(300,60,120,120)); line(c,360,60,360,180); bow(c,360,60,20);
    shape(c, c=>{ c.moveTo(300,200); c.lineTo(500,200); c.lineTo(500,500); c.quadraticCurveTo(500,560,560,580); c.lineTo(620,600); c.quadraticCurveTo(710,640,665,710); c.quadraticCurveTo(630,765,555,740); c.lineTo(360,665); c.quadraticCurveTo(285,630,300,555); c.closePath(); });
    curve(c,590,605,560,680,615,750);
    curve(c,300,560,370,520,380,660);
    shape(c, rrect(270,130,260,110,34));
    arcLine(285,110,30,Math.PI*0.5,Math.PI*1.7)(c);
    shape(c, starP(410,400,60,26));
    [[330,185],[400,185],[470,185]].forEach(([x,y])=>shape(c, circ(x,y,14)));
  }},
  {cat:'fest', vi:'bánh quy người gừng', en:'the gingerbread man', draw(c){
    shape(c, ell(320,630,72,125,0.4)); shape(c, ell(480,630,72,125,-0.4));
    shape(c, ell(235,390,125,62,-0.3)); shape(c, ell(565,390,125,62,0.3));
    shape(c, ell(400,470,150,190));
    shape(c, circ(400,210,115));
    curve(c,170,370,200,410,180,455); curve(c,630,370,600,410,620,455);
    curve(c,245,700,275,740,320,725); curve(c,555,700,525,740,480,725);
    eyes(c,400,195,40,14); smile(c,400,215,50); shape(c, circ(325,250,18)); shape(c, circ(475,250,18));
    bow(c,400,335,24);
    [420,500,580].forEach(y=>shape(c, circ(400,y,20)));
  }},
  {cat:'fest', vi:'kẹo gậy Noel', en:'the candy cane', draw(c){
    const cane=c=>{ c.moveTo(290,730); c.lineTo(290,300); c.arc(440,300,150,Math.PI,0,false); c.lineTo(590,390); c.arc(550,390,40,0,Math.PI,false); c.lineTo(510,300); c.arc(440,300,70,0,Math.PI,true); c.lineTo(370,730); c.arc(330,730,40,0,Math.PI,false); c.closePath(); };
    shape(c, cane);
    c.save(); c.beginPath(); cane(c); c.clip();
    for(let k=-200;k<1400;k+=80) line(c,0,k,800,k-800);
    c.restore();
    shape(c, ell(250,560,80,40,-0.5)); shape(c, ell(410,560,80,40,0.5));
    shape(c, circ(310,610,24)); shape(c, circ(350,625,24)); shape(c, circ(330,585,24));
    shape(c, starP(150,180,40,17)); shape(c, starP(680,560,34,14)); shape(c, starP(600,720,26,11));
  }},
  {cat:'fest', vi:'chuông Noel', en:'the Christmas bells', draw(c){
    line(c,400,220,300,300); line(c,400,220,500,300);
    shape(c, circ(275,610,32)); shape(c, circ(525,610,32));
    shape(c, bellP(290,450,190,0.3)); shape(c, bellP(510,450,190,-0.3));
    c.save(); c.translate(290,450); c.rotate(0.3); curve(c,-108,40,0,75,108,40); c.restore();
    c.save(); c.translate(510,450); c.rotate(-0.3); curve(c,-108,40,0,75,108,40); c.restore();
    shape(c, ell(320,170,80,40,0.4)); shape(c, ell(480,170,80,40,-0.4));
    bow(c,400,210,40);
    shape(c, starP(130,160,34,14)); shape(c, starP(680,140,34,14)); shape(c, starP(400,720,30,13));
    shape(c, circ(140,720,18)); shape(c, circ(660,720,18));
  }},
  {cat:'fest', vi:'thỏ ngọc', en:'the moon rabbit', draw(c){
    shape(c, circ(400,350,300));
    [[200,230,38],[610,250,32],[620,470,26],[170,420,24]].forEach(([x,y,r])=>shape(c, circ(x,y,r)));
    shape(c, ell(345,220,36,100,-0.2)); shape(c, ell(455,220,36,100,0.2));
    shape(c, ell(345,225,15,65,-0.2)); shape(c, ell(455,225,15,65,0.2));
    shape(c, ell(400,580,150,140));
    shape(c, circ(400,390,110));
    eyes(c,400,380,40,13); shape(c, ell(400,415,14,10)); smile(c,385,420,16); smile(c,415,420,16);
    shape(c, circ(325,430,18)); shape(c, circ(475,430,18));
    shape(c, ell(330,705,55,30)); shape(c, ell(470,705,55,30));
    shape(c, ell(400,580,70,45)); shape(c, circ(400,580,25));
    shape(c, ell(320,560,30,40,0.3)); shape(c, ell(480,560,30,40,-0.3));
    cloud(c,130,720,85); cloud(c,680,710,80);
    shape(c, starP(80,90,26,11)); shape(c, starP(730,90,26,11));
  }},
  {cat:'fest', vi:'bé ma vui vẻ', en:'the friendly ghost', draw(c){
    shape(c, ell(195,470,60,35,-0.6)); shape(c, ell(605,470,60,35,0.6));
    shape(c, c=>{ c.moveTo(210,680); c.lineTo(210,360); c.arc(400,360,190,Math.PI,0); c.lineTo(590,680); for(let i=0;i<4;i++){ const x=590-i*95; c.quadraticCurveTo(x-47,760,x-95,680); } c.closePath(); });
    shape(c, ell(340,350,32,45)); shape(c, ell(460,350,32,45)); dot(c,348,360,14); dot(c,468,360,14);
    shape(c, ell(400,450,35,45));
    shape(c, circ(300,420,22)); shape(c, circ(500,420,22));
    bow(c,400,185,24);
    [[120,700],[690,700]].forEach(([x,y])=>{ shape(c, poly(x-35,y, x-75,y-30, x-75,y+30)); shape(c, poly(x+35,y, x+75,y-30, x+75,y+30)); shape(c, ell(x,y,45,32)); });
    shape(c, starP(120,140,34,14)); shape(c, starP(690,130,30,13)); shape(c, starP(700,330,22,9));
  }},

  /* 👑 công chúa */
  {cat:'princess', vi:'mèo con đội vương miện', en:'the kitten with a tiara', draw(c){
    shape(c, ell(400,700,210,100));
    shape(c, poly(195,350, 220,140, 340,260)); shape(c, poly(605,350, 580,140, 460,260));
    shape(c, poly(225,300, 235,195, 300,255)); shape(c, poly(575,300, 565,195, 500,255));
    shape(c, ell(400,440,240,200));
    shape(c, crownP(400,260,170,110)); [330,400,470].forEach(x=>shape(c, circ(x,230,13)));
    shape(c, ell(320,420,38,48)); shape(c, ell(480,420,38,48)); dot(c,325,430,18); dot(c,485,430,18);
    shape(c, poly(380,490, 420,490, 400,515)); smile(c,380,515,20); smile(c,420,515,20);
    line(c,280,500,160,480); line(c,280,520,160,540); line(c,520,500,640,480); line(c,520,520,640,540);
    shape(c, circ(270,560,22)); shape(c, circ(530,560,22));
    shape(c, ell(320,655,58,36)); shape(c, ell(480,655,58,36));
    shape(c, heart(120,200,30)); shape(c, heart(690,640,28)); shape(c, starP(680,150,30,13));
  }},
  {cat:'princess', vi:'giường công chúa', en:'the princess bed', draw(c){
    shape(c, c=>{ c.moveTo(260,580); c.lineTo(260,330); c.quadraticCurveTo(400,210,540,330); c.lineTo(540,580); c.closePath(); });
    shape(c, heart(400,320,40));
    shape(c, rect(255,690,26,60)); shape(c, rect(519,690,26,60));
    shape(c, ell(330,460,80,40)); shape(c, ell(470,460,80,40));
    shape(c, rrect(240,500,320,200,30));
    c.beginPath(); c.moveTo(240,560); for(let i=0;i<5;i++) c.quadraticCurveTo(272+i*64,600,304+i*64,560); c.stroke();
    shape(c, heart(330,640,24)); shape(c, heart(470,640,24)); shape(c, starP(400,640,24,10));
    shape(c, c=>{ c.moveTo(150,150); c.lineTo(255,150); c.quadraticCurveTo(220,330,200,420); c.quadraticCurveTo(230,580,240,760); c.lineTo(130,760); c.quadraticCurveTo(165,580,170,420); c.quadraticCurveTo(140,300,150,150); c.closePath(); });
    shape(c, c=>{ c.moveTo(650,150); c.lineTo(545,150); c.quadraticCurveTo(580,330,600,420); c.quadraticCurveTo(570,580,560,760); c.lineTo(670,760); c.quadraticCurveTo(635,580,630,420); c.quadraticCurveTo(660,300,650,150); c.closePath(); });
    shape(c, ell(190,420,38,20)); shape(c, ell(610,420,38,20));
    shape(c, c=>{ c.moveTo(130,110); c.lineTo(670,110); c.lineTo(670,150); for(let i=0;i<6;i++) c.quadraticCurveTo(625-i*90,215,580-i*90,150); c.lineTo(130,150); c.closePath(); });
    shape(c, crownP(400,110,150,80));
    line(c,0,760,800,760);
  }},
  {cat:'princess', vi:'thiên nga', en:'the swan', draw(c){
    waves(c,640,16,6);
    shape(c, c=>{ // cổ cong chữ S
      const P=t=>{ const u=1-t; return [u*u*u*270+3*u*u*t*150+3*u*t*t*340+t*t*t*245, u*u*u*540+3*u*u*t*420+3*u*t*t*330+t*t*t*215]; };
      const L=[], R=[]; for(let i=0;i<=30;i++){ const t=i/30, [x,y]=P(t), [x2,y2]=P(Math.min(1,t+0.01)), [x1,y1]=P(Math.max(0,t-0.01)); let nx=-(y2-y1), ny=x2-x1; const d=Math.hypot(nx,ny); nx/=d; ny/=d; const w=34-t*8; L.push([x+nx*w,y+ny*w]); R.push([x-nx*w,y-ny*w]); }
      L.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y)); R.reverse().forEach(([x,y])=>c.lineTo(x,y)); c.closePath(); });
    shape(c, c=>{ c.moveTo(210,520); c.bezierCurveTo(210,690, 600,700, 680,540); c.lineTo(705,430); c.lineTo(620,500); c.quadraticCurveTo(400,470,210,520); c.closePath(); });
    shape(c, c=>{ c.moveTo(340,545); c.quadraticCurveTo(420,390,600,440); c.quadraticCurveTo(540,470,570,495); c.quadraticCurveTo(510,505,530,540); c.quadraticCurveTo(440,590,340,545); c.closePath(); });
    shape(c, poly(195,175, 110,205, 195,220));
    shape(c, circ(240,190,52));
    dot(c,225,180,10); shape(c, circ(255,215,12));
    shape(c, crownP(245,140,70,40));
    flower5(c,640,720,24); shape(c, ell(150,730,70,22));
    shape(c, heart(520,170,32)); shape(c, heart(650,250,22)); shape(c, starP(400,110,26,11));
  }},
  {cat:'princess', vi:'nhà nấm tiên', en:'the fairy mushroom house', draw(c){
    grass(c,720);
    shape(c, rrect(250,340,300,400,50));
    shape(c, c=>{ c.moveTo(310,740); c.lineTo(310,560); c.arc(380,560,70,Math.PI,0); c.lineTo(450,740); c.closePath(); });
    shape(c, circ(430,650,10));
    shape(c, circ(500,480,38)); line(c,462,480,538,480); line(c,500,442,500,518);
    shape(c, c=>{ c.moveTo(120,400); c.quadraticCurveTo(120,110,400,100); c.quadraticCurveTo(680,110,680,400); c.quadraticCurveTo(400,450,120,400); c.closePath(); });
    [[260,260,40],[400,180,35],[540,270,42],[400,330,28],[180,350,22],[620,360,22]].forEach(([x,y,r])=>shape(c, circ(x,y,r)));
    [[380,770],[330,790]].forEach(([x,y])=>shape(c, ell(x,y,30,12)));
    flower5(c,130,620,26); flower5(c,670,620,26); shape(c, heart(650,90,26)); shape(c, starP(140,100,28,12));
  }},
  {cat:'princess', vi:'chiếc giày thủy tinh', en:'the glass slipper', draw(c){
    shape(c, ell(400,720,340,55));
    [[80,720],[720,720]].forEach(([x,y])=>shape(c, circ(x,y,18)));
    shape(c, poly(185,460, 250,460, 238,690, 210,690));
    shape(c, rrect(200,680,48,20,6));
    shape(c, c=>{ c.moveTo(170,450); c.quadraticCurveTo(175,330,265,350); c.quadraticCurveTo(330,440,420,470); c.quadraticCurveTo(570,430,670,570); c.quadraticCurveTo(700,650,620,645); c.lineTo(470,645); c.quadraticCurveTo(330,625,255,475); c.lineTo(170,475); c.closePath(); });
    bow(c,520,480,28);
    line(c,230,390,260,430); line(c,580,560,620,600);
    shape(c, starP(140,200,40,17)); shape(c, starP(640,250,46,19)); shape(c, starP(400,220,26,11)); shape(c, heart(520,120,26));
  }},
  {cat:'princess', vi:'hộp trang sức', en:'the jewelry box', draw(c){
    shape(c, c=>{ c.moveTo(200,430); c.lineTo(240,190); c.quadraticCurveTo(400,150,560,190); c.lineTo(600,430); c.closePath(); });
    shape(c, ell(400,310,110,80));
    shape(c, ell(230,725,38,20)); shape(c, ell(570,725,38,20));
    shape(c, rrect(180,400,440,70,20));
    shape(c, circ(290,420,42)); shape(c, circ(290,420,24)); shape(c, poly(290,340, 315,370, 290,392, 265,370));
    shape(c, rrect(170,440,460,280,30));
    shape(c, heart(400,595,36));
    for(let i=0;i<=10;i++){ const t=i/10, x=(1-t)*(1-t)*450+2*(1-t)*t*680+t*t*560, y=(1-t)*(1-t)*430+2*(1-t)*t*520+t*t*650; shape(c, circ(x,y,i===10?24:16)); }
    shape(c, starP(120,180,34,14)); shape(c, starP(690,150,30,13)); shape(c, starP(120,560,24,10));
  }}
);
})();
