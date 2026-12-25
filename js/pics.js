'use strict';
/* =========================================================
   KHO TRANH TÔ MÀU: thêm tranh mới + chia thể loại
   Tranh vẽ trên khung 800×800. shape() xoá nét bên dưới rồi vẽ viền → hình vẽ sau nằm đè hình vẽ trước.
   ========================================================= */
const PIC_CATS = [
  {id:'princess', ic:'👑', vi:'Công chúa',  en:'Princess'},
  {id:'animal',   ic:'🐶', vi:'Động vật',   en:'Animals'},
  {id:'sea',      ic:'🐠', vi:'Dưới biển',  en:'Under the sea'},
  {id:'dino',     ic:'🦕', vi:'Khủng long', en:'Dinosaurs'},
  {id:'vehicle',  ic:'🚗', vi:'Xe cộ',      en:'Vehicles'},
  {id:'food',     ic:'🍓', vi:'Đồ ăn',      en:'Food'},
  {id:'nature',   ic:'🌳', vi:'Thiên nhiên', en:'Nature'},
  {id:'toy',      ic:'🧸', vi:'Đồ chơi & nhà', en:'Toys & home'},
  {id:'fest',     ic:'🏮', vi:'Lễ hội',     en:'Festivals'}
];
// thể loại của các tranh có sẵn
const OLD_CAT = {'the princess':'princess','the castle':'princess','the dress':'princess','the crown':'princess',
  'the park':'nature','the rainbow':'nature','the sun':'nature','the flower':'nature',
  'the rocket':'vehicle','the car':'vehicle','the cupcake':'food','the ice cream':'food',
  'the house':'toy','the fish':'sea','the cat':'animal','the butterfly':'animal'};
PICS.forEach(p=>{ if(!p.blank) p.cat=OLD_CAT[p.en]||'toy'; });

/* ---- nét vẽ phụ ---- */
const curve=(c,x1,y1,cx,cy,x2,y2)=>{ c.beginPath(); c.moveTo(x1,y1); c.quadraticCurveTo(cx,cy,x2,y2); c.stroke(); };
const eyes=(c,x,y,dx,r=14)=>{ dot(c,x-dx,y,r); dot(c,x+dx,y,r); };
const smile=(c,x,y,r)=>arcLine(x,y,r,0.18*Math.PI,0.82*Math.PI)(c);
const heart=(x,y,s)=>c=>{ c.moveTo(x,y+s); c.bezierCurveTo(x-1.5*s,y-0.1*s, x-0.7*s,y-1.25*s, x,y-0.45*s); c.bezierCurveTo(x+0.7*s,y-1.25*s, x+1.5*s,y-0.1*s, x,y+s); c.closePath(); };
const blob=(x,y,r,k,a,rot=0)=>c=>{ for(let i=0;i<=120;i++){ const t=i/120*Math.PI*2, d=r+a*Math.sin(k*t+rot); i?c.lineTo(x+Math.cos(t)*d,y+Math.sin(t)*d):c.moveTo(x+Math.cos(t)*d,y+Math.sin(t)*d); } c.closePath(); };
const drop=(x,y,s)=>c=>{ c.moveTo(x,y-s); c.bezierCurveTo(x+s*0.9,y, x+s*0.75,y+s*0.9, x,y+s*0.9); c.bezierCurveTo(x-s*0.75,y+s*0.9, x-s*0.9,y, x,y-s); c.closePath(); };
const flower5=(c,x,y,r)=>{ for(let i=0;i<5;i++){ const a=i*Math.PI*2/5-Math.PI/2; shape(c, circ(x+Math.cos(a)*r,y+Math.sin(a)*r,r*0.75)); } shape(c, circ(x,y,r*0.55)); };
const cloud=(c,x,y,s)=>shape(c, c=>{ c.moveTo(x-s,y+.4*s); c.lineTo(x+s,y+.4*s); c.bezierCurveTo(x+1.45*s,y+.4*s,x+1.35*s,y-.35*s,x+.8*s,y-.2*s); c.bezierCurveTo(x+.8*s,y-.85*s,x-.05*s,y-.95*s,x-.2*s,y-.45*s); c.bezierCurveTo(x-.5*s,y-.75*s,x-1.05*s,y-.55*s,x-.85*s,y-.1*s); c.bezierCurveTo(x-1.4*s,y-.05*s,x-1.4*s,y+.4*s,x-s,y+.4*s); c.closePath(); });
const waves=(c,y,h=30,n=5)=>shape(c, c=>{ c.moveTo(0,y); const w=800/n; for(let i=0;i<n;i++) c.quadraticCurveTo(i*w+w/2,y-h*(i%2?-1:1),(i+1)*w,y); c.lineTo(800,800); c.lineTo(0,800); c.closePath(); });
const grass=(c,y=700)=>shape(c, c=>{ c.moveTo(0,y); c.quadraticCurveTo(400,y-40,800,y); c.lineTo(800,800); c.lineTo(0,800); c.closePath(); });

const NEW_PICS = [
  /* 👑 công chúa */
  {cat:'princess', vi:'kỳ lân', en:'the unicorn', draw(c){
    [[300,250,60],[250,350,62],[235,460,60],[255,570,58],[300,670,52]].forEach(([x,y,r])=>shape(c, circ(x,y,r)));
    shape(c, poly(330,250, 345,120, 405,215));
    shape(c, ell(420,420,150,200));
    shape(c, ell(470,590,120,85));
    shape(c, poly(400,240, 470,240, 470,40));
    line(c,412,205,462,190); line(c,425,150,465,140); line(c,440,100,468,92);
    dot(c,440,590,12); dot(c,510,580,12);
    arcLine(420,390,30,0.15*Math.PI,0.85*Math.PI)(c); line(c,400,415,390,435); line(c,420,420,420,442); line(c,440,415,450,435);
    shape(c, heart(330,500,30)); shape(c, starP(620,200,45,19)); shape(c, starP(680,380,30,13));
  }},
  {cat:'princess', vi:'cây đũa thần', en:'the magic wand', draw(c){
    shape(c, poly(150,730, 185,765, 470,480, 435,445));
    shape(c, starP(500,370,190,85)); shape(c, starP(500,380,80,36));
    shape(c, starP(170,220,45,19)); shape(c, starP(690,640,40,17)); shape(c, starP(700,130,32,14)); shape(c, starP(260,540,28,12));
    shape(c, poly(470,480, 520,560, 470,560, 520,640)); dot(c,520,640,1);
    shape(c, heart(140,420,32)); shape(c, heart(640,470,26));
  }},
  {cat:'princess', vi:'ấm trà công chúa', en:'the teapot', draw(c){
    shape(c, ell(175,470,100,120)); shape(c, ell(175,470,55,75));
    shape(c, poly(560,480, 715,330, 755,350, 640,560));
    shape(c, ell(400,480,230,190));
    shape(c, ell(400,300,130,36)); shape(c, circ(400,258,28));
    shape(c, ell(400,680,170,36));
    shape(c, heart(400,470,55)); shape(c, circ(270,430,25)); shape(c, circ(530,430,25)); shape(c, circ(300,560,20)); shape(c, circ(500,560,20));
  }},
  {cat:'princess', vi:'chiếc gương thần', en:'the magic mirror', draw(c){
    shape(c, rrect(360,560,80,210,30)); shape(c, ell(400,770,60,18));
    shape(c, ell(400,340,230,270)); shape(c, ell(400,340,175,215));
    shape(c, heart(400,80,45)); shape(c, circ(185,340,26)); shape(c, circ(615,340,26)); shape(c, circ(400,615,22));
    line(c,330,230,280,320); line(c,370,230,300,370);
    shape(c, starP(520,450,34,14));
  }},
  {cat:'princess', vi:'túi xách xinh', en:'the handbag', draw(c){
    shape(c, c=>{ c.moveTo(270,330); c.bezierCurveTo(270,120,530,120,530,330); c.lineTo(490,330); c.bezierCurveTo(490,170,310,170,310,330); c.closePath(); });
    shape(c, c=>{ c.moveTo(200,330); c.lineTo(600,330); c.quadraticCurveTo(690,700,600,700); c.lineTo(200,700); c.quadraticCurveTo(110,700,200,330); c.closePath(); });
    shape(c, c=>{ c.moveTo(195,330); c.lineTo(605,330); c.lineTo(620,420); c.quadraticCurveTo(400,500,180,420); c.closePath(); });
    shape(c, poly(400,450, 320,410, 320,500)); shape(c, poly(400,450, 480,410, 480,500)); shape(c, circ(400,450,22));
    shape(c, heart(280,600,30)); shape(c, heart(520,600,30)); shape(c, starP(400,610,34,14));
  }},
  {cat:'princess', vi:'chân dung công chúa', en:'the princess portrait', draw(c){
    shape(c, ell(400,430,250,310));
    shape(c, c=>{ c.moveTo(170,800); c.bezierCurveTo(180,630,300,590,400,590); c.bezierCurveTo(500,590,620,630,630,800); c.closePath(); });
    shape(c, rect(365,490,70,110));
    shape(c, circ(400,370,145));
    shape(c, c=>{ c.moveTo(255,370); c.bezierCurveTo(255,190,545,190,545,370); c.quadraticCurveTo(470,270,400,300); c.quadraticCurveTo(330,270,255,370); c.closePath(); });
    shape(c, poly(320,245, 335,165, 365,212, 400,140, 435,212, 465,165, 480,245)); shape(c, circ(400,200,14));
    eyes(c,400,390,55,14); line(c,330,375,318,362); line(c,470,375,482,362); smile(c,400,420,45);
    shape(c, circ(318,440,22)); shape(c, circ(482,440,22));
    curve(c,330,600,400,660,470,600); shape(c, heart(400,690,26));
    shape(c, circ(255,455,14)); shape(c, circ(545,455,14));
  }},
  {cat:'princess', vi:'công chúa tóc dài', en:'the long-haired princess', draw(c){
    grass(c,740);
    shape(c, rect(430,300,250,460));
    shape(c, poly(405,310, 555,110, 705,310)); shape(c, poly(555,110, 600,80, 555,95));
    for(let y=560;y<760;y+=50) line(c,430,y,680,y);
    shape(c, c=>{ c.moveTo(480,490); c.lineTo(480,410); c.arc(555,410,75,Math.PI,0); c.lineTo(630,490); c.closePath(); });
    shape(c, circ(555,420,42)); eyes(c,555,418,15,7); smile(c,555,428,16);
    shape(c, poly(525,385, 530,350, 545,370, 555,340, 565,370, 580,350, 585,385));
    for(let i=0;i<11;i++){ const t=i/10, x=500-t*260+Math.sin(t*6)*30, y=470+t*270; shape(c, ell(x,y,34,22,-0.6)); }
    shape(c, poly(240,740, 215,780, 265,780)); flower5(c,140,700,26); flower5(c,320,720,22);
  }},
  {cat:'princess', vi:'nàng tiên cá', en:'the mermaid', draw(c){
    shape(c, ell(400,300,150,200));
    shape(c, c=>{ c.moveTo(405,660); c.bezierCurveTo(300,690,250,780,330,780); c.quadraticCurveTo(390,745,405,700); c.quadraticCurveTo(420,745,480,780); c.bezierCurveTo(560,780,510,690,405,660); c.closePath(); });
    shape(c, c=>{ c.moveTo(320,440); c.lineTo(480,440); c.bezierCurveTo(495,560,470,630,425,675); c.lineTo(385,675); c.bezierCurveTo(335,620,305,560,320,440); c.closePath(); });
    [[370,500],[430,500],[400,550],[370,600],[430,600]].forEach(([x,y])=>arcLine(x,y,22,0.1*Math.PI,0.9*Math.PI)(c));
    shape(c, poly(350,330, 450,330, 480,445, 320,445));
    shape(c, circ(372,375,24)); shape(c, circ(428,375,24));
    shape(c, circ(400,255,80));
    shape(c, c=>{ c.moveTo(320,260); c.bezierCurveTo(320,150,480,150,480,260); c.quadraticCurveTo(440,200,400,215); c.quadraticCurveTo(360,200,320,260); c.closePath(); });
    eyes(c,400,268,28,11); smile(c,400,285,28); shape(c, starP(470,180,34,14));
    shape(c, circ(150,250,26)); shape(c, circ(200,170,18)); shape(c, circ(640,380,24)); shape(c, circ(670,300,15));
    waves(c,770,12,6);
  }},
  {cat:'princess', vi:'cô tiên nhỏ', en:'the fairy', draw(c){
    shape(c, ell(275,320,125,80,-0.5)); shape(c, ell(525,320,125,80,0.5));
    shape(c, ell(295,470,90,55,0.5)); shape(c, ell(505,470,90,55,-0.5));
    line(c,375,640,370,740); line(c,425,640,430,740); shape(c, ell(360,745,26,14)); shape(c, ell(440,745,26,14));
    line(c,450,420,600,330);
    shape(c, c=>{ c.moveTo(355,350); c.lineTo(445,350); c.lineTo(560,640); for(let i=0;i<5;i++){ const x=560-i*64; c.quadraticCurveTo(x-32,680,x-64,640); } c.closePath(); });
    shape(c, circ(400,180,38));
    shape(c, circ(400,265,78));
    eyes(c,400,270,28,11); smile(c,400,285,28); shape(c, circ(352,300,15)); shape(c, circ(448,300,15));
    shape(c, starP(620,315,50,21));
    shape(c, starP(160,600,26,11)); shape(c, starP(650,560,30,13)); shape(c, starP(170,140,22,9)); shape(c, heart(400,470,30));
  }},
  {cat:'princess', vi:'cô bé múa ba lê', en:'the ballerina', draw(c){
    curve(c,378,245,280,200,330,90); curve(c,422,245,520,200,470,90);
    shape(c, rect(372,420,24,280)); shape(c, rect(404,420,24,280));
    shape(c, ell(380,712,30,15)); shape(c, ell(420,712,30,15));
    shape(c, poly(365,225, 435,225, 450,390, 350,390));
    shape(c, c=>{ for(let i=0;i<=28;i++){ const a=i/28*Math.PI*2, r=i%2?165:205, x=400+Math.cos(a)*r, y=405+Math.sin(a)*r*0.28; i?c.lineTo(x,y):c.moveTo(x,y); } c.closePath(); });
    shape(c, circ(400,105,30));
    shape(c, circ(400,165,62));
    eyes(c,400,168,22,10); smile(c,400,182,22);
    shape(c, heart(400,300,26));
    grass(c,740);
    shape(c, starP(170,200,34,14)); shape(c, starP(640,240,28,12)); shape(c, heart(180,520,26)); shape(c, heart(630,520,26));
  }},
  {cat:'princess', vi:'cỗ xe bí ngô', en:'the pumpkin carriage', draw(c){
    shape(c, circ(250,600,85)); shape(c, circ(610,600,85));
    shape(c, rrect(220,540,420,34,17));
    shape(c, ell(430,390,240,190));
    curve(c,330,215,250,390,330,565); curve(c,530,215,610,390,530,565);
    shape(c, c=>{ c.moveTo(370,500); c.lineTo(370,390); c.arc(430,390,60,Math.PI,0); c.lineTo(490,500); c.closePath(); });
    shape(c, circ(475,450,10));
    shape(c, poly(380,215, 385,150, 410,185, 430,130, 450,185, 475,150, 480,215));
    [250,610].forEach(x=>{ shape(c, circ(x,600,22)); for(let i=0;i<4;i++){ const a=i*Math.PI/4; line(c,x+Math.cos(a)*22,600+Math.sin(a)*22,x+Math.cos(a)*80,600+Math.sin(a)*80); line(c,x-Math.cos(a)*22,600-Math.sin(a)*22,x-Math.cos(a)*80,600-Math.sin(a)*80); } });
    shape(c, starP(130,170,34,14)); shape(c, starP(700,150,40,17)); shape(c, starP(720,420,24,10));
    line(c,0,690,800,690);
  }},
  {cat:'princess', vi:'ngai vàng', en:'the throne', draw(c){
    shape(c, rect(215,590,50,180)); shape(c, rect(535,590,50,180));
    shape(c, c=>{ c.moveTo(230,560); c.lineTo(230,260); c.bezierCurveTo(230,130,570,130,570,260); c.lineTo(570,560); c.closePath(); });
    shape(c, c=>{ c.moveTo(285,520); c.lineTo(285,280); c.bezierCurveTo(285,190,515,190,515,280); c.lineTo(515,520); c.closePath(); });
    shape(c, heart(400,350,60));
    shape(c, poly(330,170, 340,90, 372,130, 400,70, 428,130, 460,90, 470,170));
    shape(c, rrect(150,420,95,150,30)); shape(c, rrect(555,420,95,150,30));
    shape(c, rrect(180,520,440,90,22));
    shape(c, circ(197,435,22)); shape(c, circ(603,435,22));
    [300,400,500].forEach(x=>shape(c, circ(x,565,14)));
  }},
  {cat:'princess', vi:'ếch hoàng tử', en:'the frog prince', draw(c){
    shape(c, ell(400,700,330,75)); shape(c, poly(400,700, 560,640, 600,670));
    shape(c, ell(400,620,180,90));
    shape(c, poly(330,320, 325,180, 365,235, 400,160, 435,235, 475,180, 470,320));
    shape(c, ell(400,450,250,160));
    shape(c, circ(270,300,78)); shape(c, circ(530,300,78)); shape(c, circ(270,300,38)); shape(c, circ(530,300,38)); dot(c,270,300,17); dot(c,530,300,17);
    shape(c, circ(400,215,16));
    smile(c,400,410,170); shape(c, circ(225,510,24)); shape(c, circ(575,510,24));
    shape(c, heart(400,620,34));
  }},
  {cat:'princess', vi:'vòng cổ trái tim', en:'the heart necklace', draw(c){
    for(let i=0;i<=22;i++){ const t=i/22, x=(1-t)*(1-t)*150+2*(1-t)*t*400+t*t*650, y=(1-t)*(1-t)*100+2*(1-t)*t*900+t*t*100; if(Math.abs(t-0.5)>0.03) shape(c, circ(x,y,i%3?14:22)); }
    shape(c, circ(400,525,24)); shape(c, circ(400,525,9));
    shape(c, heart(400,600,105)); shape(c, heart(400,590,46));
    shape(c, starP(170,560,40,17)); shape(c, starP(640,560,40,17)); shape(c, starP(400,170,30,13));
  }},
  {cat:'princess', vi:'bông hồng', en:'the rose', draw(c){
    shape(c, rect(388,420,24,340));
    shape(c, ell(490,580,85,32,-0.5)); shape(c, ell(310,650,85,32,0.5));
    shape(c, poly(412,500, 445,485, 412,475)); shape(c, poly(388,700, 355,690, 388,675));
    shape(c, c=>{ c.moveTo(220,240); c.bezierCurveTo(210,480,590,480,580,240); c.quadraticCurveTo(520,300,490,210); c.quadraticCurveTo(440,290,400,190); c.quadraticCurveTo(360,290,310,210); c.quadraticCurveTo(280,300,220,240); c.closePath(); });
    shape(c, ell(400,280,90,60));
    c.beginPath(); for(let i=0;i<=120;i++){ const t=i/120*Math.PI*4, r=6+t*5.5; i?c.lineTo(400+Math.cos(t)*r*1.4,280+Math.sin(t)*r):c.moveTo(406,280); } c.stroke();
    curve(c,260,330,330,400,400,410); curve(c,540,330,470,400,400,410);
  }},

  /* 🐶 động vật */
  {cat:'animal', vi:'chú chó', en:'the dog', draw(c){
    shape(c, ell(245,330,62,135,0.35)); shape(c, ell(555,330,62,135,-0.35));
    shape(c, circ(400,390,190));
    shape(c, ell(400,580,26,34));
    shape(c, ell(400,490,100,72));
    shape(c, ell(400,445,36,25)); eyes(c,400,345,72,20);
    line(c,400,470,400,515); arcLine(372,505,28,0.1*Math.PI,Math.PI)(c); arcLine(428,505,28,0,0.9*Math.PI)(c);
    shape(c, circ(470,330,48)); dot(c,472,345,20);
  }},
  {cat:'animal', vi:'chú thỏ', en:'the rabbit', draw(c){
    shape(c, ell(400,640,165,135)); shape(c, ell(300,760,65,32)); shape(c, ell(500,760,65,32));
    shape(c, ell(330,200,48,150,-0.15)); shape(c, ell(330,210,22,105,-0.15));
    shape(c, ell(470,200,48,150,0.15)); shape(c, ell(470,210,22,105,0.15));
    shape(c, circ(400,420,150)); eyes(c,400,395,55,17);
    shape(c, poly(385,445, 415,445, 400,465)); arcLine(385,470,16,0,Math.PI)(c); arcLine(415,470,16,0,Math.PI)(c);
    shape(c, circ(300,465,24)); shape(c, circ(500,465,24));
    line(c,320,450,230,430); line(c,320,470,230,480); line(c,480,450,570,430); line(c,480,470,570,480);
    shape(c, ell(400,640,80,70));
  }},
  {cat:'animal', vi:'bạn gấu', en:'the bear', draw(c){
    shape(c, circ(250,230,72)); shape(c, circ(250,230,36)); shape(c, circ(550,230,72)); shape(c, circ(550,230,36));
    shape(c, circ(400,410,215));
    shape(c, ell(400,490,95,72)); shape(c, ell(400,455,34,22)); eyes(c,400,375,80,19);
    line(c,400,477,400,505); arcLine(375,500,25,0.1*Math.PI,Math.PI)(c); arcLine(425,500,25,0,0.9*Math.PI)(c);
  }},
  {cat:'animal', vi:'chú heo', en:'the pig', draw(c){
    shape(c, poly(240,300, 230,150, 360,230)); shape(c, poly(560,300, 570,150, 440,230));
    shape(c, circ(400,430,215));
    shape(c, ell(400,480,95,65)); shape(c, ell(370,480,14,22)); shape(c, ell(430,480,14,22));
    eyes(c,400,375,85,18); smile(c,400,520,70);
    shape(c, circ(260,490,26)); shape(c, circ(540,490,26));
  }},
  {cat:'animal', vi:'chú voi', en:'the elephant', draw(c){
    shape(c, rect(270,660,80,110)); shape(c, rect(450,660,80,110)); shape(c, ell(400,620,200,110));
    shape(c, ell(220,370,140,170)); shape(c, ell(220,370,90,115));
    shape(c, ell(580,370,140,170)); shape(c, ell(580,370,90,115));
    shape(c, circ(400,350,165));
    shape(c, c=>{ c.moveTo(355,430); c.quadraticCurveTo(350,610,280,665); c.lineTo(320,700); c.quadraticCurveTo(450,620,445,430); c.closePath(); });
    eyes(c,400,320,70,17); line(c,340,560,345,575);
    curve(c,320,280,340,260,365,275); curve(c,435,275,460,260,480,280);
  }},
  {cat:'animal', vi:'cú mèo', en:'the owl', draw(c){
    shape(c, poly(255,250, 235,130, 340,200)); shape(c, poly(545,250, 565,130, 460,200));
    shape(c, ell(400,450,210,265));
    shape(c, ell(400,575,125,125));
    shape(c, ell(205,480,55,160,0.15)); shape(c, ell(595,480,55,160,-0.15));
    shape(c, circ(320,340,78)); shape(c, circ(480,340,78)); shape(c, circ(320,340,34)); shape(c, circ(480,340,34)); dot(c,320,340,15); dot(c,480,340,15);
    shape(c, poly(375,410, 425,410, 400,460));
    arcLine(360,560,26,0.15*Math.PI,0.85*Math.PI)(c); arcLine(440,560,26,0.15*Math.PI,0.85*Math.PI)(c); arcLine(400,620,26,0.15*Math.PI,0.85*Math.PI)(c);
    shape(c, rrect(100,715,600,34,17)); shape(c, ell(340,712,42,22)); shape(c, ell(460,712,42,22));
  }},
  {cat:'animal', vi:'gà con', en:'the chick', draw(c){
    shape(c, ell(400,430,200,215));
    curve(c,400,218,380,160,350,150); curve(c,400,218,420,150,455,150);
    shape(c, ell(560,450,55,95,-0.4)); shape(c, ell(240,450,55,95,0.4));
    eyes(c,400,370,62,17); shape(c, poly(370,410, 430,410, 400,455));
    shape(c, circ(300,430,22)); shape(c, circ(500,430,22));
    shape(c, c=>{ c.moveTo(180,520); [[240,470],[290,530],[345,470],[400,530],[455,470],[510,530],[560,470],[620,520]].forEach(([x,y])=>c.lineTo(x,y)); c.bezierCurveTo(640,780,160,780,180,520); c.closePath(); });
  }},
  {cat:'animal', vi:'chú rùa', en:'the turtle', draw(c){
    shape(c, ell(260,580,55,45)); shape(c, ell(540,580,55,45)); shape(c, poly(160,520, 95,545, 165,555));
    shape(c, c=>{ c.moveTo(620,500); c.quadraticCurveTo(650,420,700,420); c.arc(700,460,62,-Math.PI/2,Math.PI*0.6); c.closePath(); });
    shape(c, c=>{ c.moveTo(160,540); c.bezierCurveTo(160,210,640,210,640,540); c.closePath(); });
    shape(c, rrect(140,520,520,46,23));
    shape(c, poly(340,330, 460,330, 510,420, 460,500, 340,500, 290,420));
    line(c,340,330,290,260); line(c,460,330,510,260); line(c,290,420,175,420); line(c,510,420,625,420); line(c,340,500,320,520); line(c,460,500,480,520);
    dot(c,712,445,11); arcLine(705,470,25,0.2*Math.PI,0.8*Math.PI)(c);
  }},
  {cat:'animal', vi:'ốc sên', en:'the snail', draw(c){
    shape(c, rrect(110,580,580,80,40));
    shape(c, ell(630,470,58,140));
    line(c,610,345,575,240); line(c,650,345,690,240); shape(c, circ(575,232,20)); shape(c, circ(690,232,20));
    shape(c, circ(370,420,190));
    c.beginPath(); for(let i=0;i<=200;i++){ const t=i/200*Math.PI*5, r=8+t*10.5; i?c.lineTo(370+Math.cos(t)*r,420+Math.sin(t)*r):c.moveTo(370+r,420); } c.stroke();
    dot(c,615,430,11); dot(c,660,430,11); arcLine(637,465,22,0.2*Math.PI,0.8*Math.PI)(c);
    grass(c,740);
  }},
  {cat:'animal', vi:'bọ rùa', en:'the ladybug', draw(c){
    curve(c,370,170,330,90,280,80); curve(c,430,170,470,90,520,80); shape(c, circ(280,80,18)); shape(c, circ(520,80,18));
    shape(c, ell(400,240,110,90));
    shape(c, circ(400,460,240));
    line(c,400,222,400,700);
    [[300,380,42],[500,380,42],[270,520,36],[530,520,36],[330,630,30],[470,630,30]].forEach(([x,y,r])=>shape(c, circ(x,y,r)));
    shape(c, circ(360,200,20)); shape(c, circ(440,200,20)); dot(c,360,203,9); dot(c,440,203,9);
  }},
  {cat:'animal', vi:'chú ong', en:'the bee', draw(c){
    shape(c, ell(340,240,80,125,-0.35)); shape(c, ell(480,240,80,125,0.35));
    shape(c, poly(605,430, 680,450, 605,470));
    shape(c, ell(410,450,210,150));
    line(c,340,309,340,591); line(c,450,303,450,597); line(c,540,332,540,568);
    shape(c, circ(220,440,100));
    eyes(c,220,415,35,13); smile(c,220,445,40);
    curve(c,190,345,170,270,130,250); curve(c,250,345,260,270,300,240); shape(c, circ(128,248,16)); shape(c, circ(302,238,16));
  }},
  {cat:'animal', vi:'chú sư tử', en:'the lion', draw(c){
    for(let i=0;i<14;i++){ const a=i*Math.PI*2/14; shape(c, circ(400+Math.cos(a)*215,410+Math.sin(a)*215,78)); }
    shape(c, circ(290,265,42)); shape(c, circ(510,265,42));
    shape(c, circ(400,410,180));
    eyes(c,400,370,65,18); shape(c, poly(370,430, 430,430, 400,465));
    line(c,400,465,400,490); arcLine(375,490,25,0,Math.PI)(c); arcLine(425,490,25,0,Math.PI)(c);
    line(c,330,460,250,440); line(c,330,480,250,495); line(c,470,460,550,440); line(c,470,480,550,495);
  }},
  {cat:'animal', vi:'chú ếch', en:'the frog', draw(c){
    shape(c, ell(250,700,100,40)); shape(c, ell(550,700,100,40));
    shape(c, ell(400,640,180,110));
    shape(c, ell(400,440,250,170));
    shape(c, circ(270,290,80)); shape(c, circ(530,290,80)); shape(c, circ(270,290,40)); shape(c, circ(530,290,40)); dot(c,270,290,18); dot(c,530,290,18);
    smile(c,400,400,180); shape(c, circ(220,500,26)); shape(c, circ(580,500,26));
    shape(c, ell(400,650,95,60));
  }},

  /* 🐠 dưới biển */
  {cat:'sea', vi:'cá voi', en:'the whale', draw(c){
    curve(c,320,260,300,170,250,130); curve(c,330,260,330,160,330,110); curve(c,340,260,360,170,410,130);
    shape(c, drop(250,120,22)); shape(c, drop(330,98,22)); shape(c, drop(410,120,22));
    shape(c, poly(580,470, 730,350, 700,470, 740,590));
    shape(c, ell(370,470,250,175));
    curve(c,140,520,370,650,590,520);
    dot(c,230,430,16); smile(c,200,450,60);
    waves(c,650,30,5);
  }},
  {cat:'sea', vi:'bạch tuộc', en:'the octopus', draw(c){
    for(let i=0;i<6;i++){ const x=170+i*92; shape(c, ell(x,580,42,150,(i-2.5)*0.18)); shape(c, circ(x+(i-2.5)*14,660,13)); shape(c, circ(x+(i-2.5)*9,600,11)); }
    shape(c, ell(400,310,190,190));
    shape(c, circ(330,310,48)); shape(c, circ(470,310,48)); dot(c,335,318,22); dot(c,475,318,22);
    smile(c,400,370,60); shape(c, circ(270,385,24)); shape(c, circ(530,385,24));
    shape(c, circ(600,140,22)); shape(c, circ(650,90,15)); shape(c, circ(170,140,18));
  }},
  {cat:'sea', vi:'bạn cua', en:'the crab', draw(c){
    line(c,250,440,190,330); line(c,550,440,610,330);
    shape(c, c=>{ c.moveTo(180,270); c.arc(180,270,85,-0.38*Math.PI,1.38*Math.PI); c.closePath(); });
    shape(c, c=>{ c.moveTo(620,270); c.arc(620,270,85,-0.38*Math.PI,1.38*Math.PI); c.closePath(); });
    [500,555,610].forEach((y,i)=>{ c.beginPath(); c.moveTo(250,y-30); c.lineTo(130,y-10+i*15); c.lineTo(110,y+50+i*15); c.stroke();
      c.beginPath(); c.moveTo(550,y-30); c.lineTo(670,y-10+i*15); c.lineTo(690,y+50+i*15); c.stroke(); });
    line(c,350,400,335,300); line(c,450,400,465,300);
    shape(c, ell(400,500,210,135));
    shape(c, circ(335,285,34)); shape(c, circ(465,285,34)); dot(c,335,290,15); dot(c,465,290,15);
    smile(c,400,500,70);
    waves(c,700,20,4);
  }},
  {cat:'sea', vi:'sao biển', en:'the starfish', draw(c){
    shape(c, starP(400,430,330,150));
    eyes(c,400,400,45,18); smile(c,400,430,50);
    [[400,190],[220,370],[580,370],[290,600],[510,600]].forEach(([x,y])=>shape(c, circ(x,y,16)));
    shape(c, circ(120,140,30)); shape(c, circ(680,140,22));
  }},
  {cat:'sea', vi:'con sứa', en:'the jellyfish', draw(c){
    [210,300,400,500,590].forEach((x,i)=>{ c.beginPath(); c.moveTo(x,430); for(let y=430;y<=760;y+=10) c.lineTo(x+Math.sin((y+i*40)/40)*24,y); c.stroke(); });
    shape(c, c=>{ c.moveTo(160,440); c.bezierCurveTo(160,110,640,110,640,440);
      for(let i=0;i<6;i++){ const x1=640-i*80; c.quadraticCurveTo(x1-40,480,x1-80,440); } c.closePath(); });
    eyes(c,400,330,60,17); smile(c,400,350,45); shape(c, circ(300,380,22)); shape(c, circ(500,380,22));
    shape(c, ell(270,250,25,45,0.6));
  }},
  {cat:'sea', vi:'vỏ sò', en:'the seashell', draw(c){
    shape(c, poly(340,640, 460,640, 480,720, 320,720));
    shape(c, c=>{ c.moveTo(400,650); c.lineTo(140,360); c.quadraticCurveTo(400,30,660,360); c.closePath(); });
    for(let i=1;i<6;i++){ const t=i/6, x=140+t*520, y=360-Math.sin(t*Math.PI)*170; line(c,400,650,x,y); }
    shape(c, circ(150,640,40)); shape(c, circ(660,620,30));
  }},
  {cat:'sea', vi:'tàu ngầm', en:'the submarine', draw(c){
    shape(c, rect(470,130,22,130)); shape(c, rect(470,130,90,22)); shape(c, rrect(550,120,30,42,8));
    shape(c, rrect(330,240,200,130,30));
    shape(c, poly(670,420, 750,350, 750,530));
    shape(c, ell(400,440,290,130));
    [260,400,540].forEach(x=>{ shape(c, circ(x,440,44)); shape(c, circ(x,440,28)); });
    shape(c, circ(140,240,24)); shape(c, circ(190,170,17)); shape(c, circ(230,110,12));
    shape(c, ell(160,700,60,22,-0.2)); shape(c, ell(640,700,50,20,0.2));
    waves(c,640,18,5);
  }},
  /* 🦕 khủng long */
  {cat:'dino', vi:'khủng long cổ dài', en:'the long-neck dinosaur', draw(c){
    shape(c, poly(610,500, 790,640, 630,600));
    shape(c, rect(290,580,70,160)); shape(c, rect(380,600,70,140)); shape(c, rect(500,600,70,140)); shape(c, rect(585,580,60,150));
    shape(c, ell(440,520,220,140));
    shape(c, c=>{ c.moveTo(260,490); c.quadraticCurveTo(170,320,215,170); c.lineTo(305,170); c.quadraticCurveTo(275,330,350,450); c.closePath(); });
    shape(c, ell(255,150,92,58));
    [[420,470,30],[520,500,26],[380,570,22],[560,580,20]].forEach(([x,y,r])=>shape(c, circ(x,y,r)));
    dot(c,232,130,12); arcLine(250,150,40,0.2*Math.PI,0.75*Math.PI)(c);
    grass(c,740);
  }},
  {cat:'dino', vi:'khủng long gai', en:'the stegosaurus', draw(c){
    [[260,420],[340,360],[430,340],[520,360],[600,420]].forEach(([x,y])=>shape(c, poly(x-45,y+60, x,y-70, x+45,y+60)));
    shape(c, poly(660,520, 790,470, 690,580));
    shape(c, poly(770,470, 760,420, 790,465)); shape(c, poly(740,485, 720,440, 755,480));
    shape(c, rect(270,590,70,140)); shape(c, rect(530,590,70,140));
    shape(c, ell(440,520,240,130));
    shape(c, ell(150,540,95,60));
    dot(c,130,525,12); smile(c,120,550,30);
    shape(c, rect(330,600,70,130)); shape(c, rect(460,600,70,130));
    grass(c,730);
  }},
  {cat:'dino', vi:'trứng khủng long', en:'the dinosaur egg', draw(c){
    shape(c, ell(400,560,320,90));
    shape(c, c=>{ c.moveTo(400,140); c.bezierCurveTo(600,140,640,420,620,520); c.bezierCurveTo(600,650,200,650,180,520); c.bezierCurveTo(160,420,200,140,400,140); c.closePath(); });
    c.beginPath(); c.moveTo(250,320); [[300,370],[340,310],[390,370],[440,300],[480,360],[530,310],[570,340]].forEach(([x,y])=>c.lineTo(x,y)); c.stroke();
    [[300,450,30],[420,500,38],[530,440,26],[350,560,22],[500,580,24],[400,220,28]].forEach(([x,y,r])=>shape(c, circ(x,y,r)));
    shape(c, ell(150,700,40,25)); shape(c, ell(650,700,40,25));
  }},

  /* 🚗 xe cộ */
  {cat:'vehicle', vi:'xe buýt', en:'the bus', draw(c){
    shape(c, rrect(90,240,620,340,40));
    [140,265,390].forEach(x=>shape(c, rrect(x,285,105,115,14))); shape(c, rrect(530,285,140,230,14)); line(c,600,285,600,515);
    line(c,90,450,530,450); shape(c, circ(680,540,18)); shape(c, rrect(70,520,40,30,8));
    shape(c, circ(230,590,62)); shape(c, circ(230,590,22)); shape(c, circ(570,590,62)); shape(c, circ(570,590,22));
    line(c,40,655,760,655);
  }},
  {cat:'vehicle', vi:'tàu hoả', en:'the train', draw(c){
    shape(c, circ(240,150,42)); shape(c, circ(310,95,52)); shape(c, circ(400,60,40));
    shape(c, poly(185,330, 275,330, 295,215, 165,215));
    shape(c, rect(140,330,330,170));
    shape(c, rect(450,220,230,280)); shape(c, rect(425,190,280,40));
    shape(c, rrect(500,265,130,110,14));
    shape(c, poly(140,450, 75,540, 140,540));
    shape(c, circ(220,545,58)); shape(c, circ(220,545,18)); shape(c, circ(370,545,58)); shape(c, circ(370,545,18)); shape(c, circ(570,530,74)); shape(c, circ(570,530,22));
    line(c,220,545,570,530);
    line(c,40,610,760,610); for(let x=60;x<760;x+=70) line(c,x,610,x+20,650);
  }},
  {cat:'vehicle', vi:'thuyền buồm', en:'the sailboat', draw(c){
    shape(c, circ(660,130,55));
    shape(c, rect(390,130,18,400));
    shape(c, poly(408,130, 490,155, 408,180));
    shape(c, poly(380,180, 380,490, 165,490));
    shape(c, poly(420,200, 420,490, 620,490));
    shape(c, poly(110,520, 690,520, 590,650, 210,650));
    [260,400,540].forEach(x=>shape(c, circ(x,585,22)));
    waves(c,670,25,6);
  }},
  {cat:'vehicle', vi:'máy bay', en:'the airplane', draw(c){
    cloud(c,170,150,110); cloud(c,620,640,100);
    shape(c, poly(350,390, 470,390, 420,220, 360,220));
    shape(c, poly(620,380, 690,210, 750,210, 720,390));
    shape(c, ell(400,410,310,80));
    shape(c, poly(330,420, 470,420, 390,630, 300,630));
    shape(c, c=>{ c.moveTo(150,350); c.quadraticCurveTo(110,370,95,410); c.lineTo(170,410); c.closePath(); });
    [240,310,520,590].forEach(x=>shape(c, circ(x,395,20)));
  }},
  {cat:'vehicle', vi:'xe đạp', en:'the bicycle', draw(c){
    shape(c, circ(210,540,135)); shape(c, circ(210,540,22)); shape(c, circ(590,540,135)); shape(c, circ(590,540,22));
    c.beginPath(); c.moveTo(210,540); c.lineTo(390,540); c.lineTo(320,360); c.lineTo(540,360); c.lineTo(390,540); c.stroke();
    line(c,210,540,320,360); line(c,590,540,530,300); line(c,530,300,600,280); line(c,530,300,480,310); line(c,320,360,300,320);
    shape(c, ell(300,312,58,20)); shape(c, circ(390,540,30));
    line(c,40,680,760,680);
  }},
  {cat:'vehicle', vi:'xe tải', en:'the truck', draw(c){
    shape(c, rect(90,250,420,290));
    shape(c, poly(510,320, 630,320, 720,440, 720,540, 510,540));
    shape(c, poly(535,345, 615,345, 680,435, 535,435));
    shape(c, rrect(700,480,40,30,8)); line(c,90,450,510,450);
    shape(c, circ(210,560,62)); shape(c, circ(210,560,22)); shape(c, circ(400,560,62)); shape(c, circ(400,560,22)); shape(c, circ(620,560,62)); shape(c, circ(620,560,22));
    line(c,40,625,760,625);
    shape(c, rect(150,300,100,100)); shape(c, rect(290,300,100,100));
  }},
  {cat:'vehicle', vi:'trực thăng', en:'the helicopter', draw(c){
    shape(c, rrect(130,200,500,28,14)); shape(c, rect(368,225,24,70));
    shape(c, rect(520,400,220,40)); shape(c, ell(745,420,20,80));
    shape(c, ell(380,430,200,140));
    shape(c, c=>{ c.moveTo(380,330); c.lineTo(380,440); c.lineTo(205,440); c.quadraticCurveTo(220,330,380,330); c.closePath(); });
    line(c,300,570,280,650); line(c,460,570,480,650); shape(c, rrect(180,645,420,24,12));
    shape(c, circ(470,410,30));
  }},
  {cat:'vehicle', vi:'khinh khí cầu', en:'the hot-air balloon', draw(c){
    cloud(c,140,580,90); cloud(c,660,180,80);
    shape(c, c=>{ c.moveTo(320,520); c.bezierCurveTo(140,400,170,80,400,80); c.bezierCurveTo(630,80,660,400,480,520); c.closePath(); });
    curve(c,400,80,300,300,350,520); curve(c,400,80,500,300,450,520); curve(c,190,270,400,330,610,270);
    line(c,335,525,355,610); line(c,465,525,445,610);
    shape(c, rrect(340,600,120,90,12)); line(c,340,640,460,640);
  }},

  /* 🍓 đồ ăn */
  {cat:'food', vi:'quả táo', en:'the apple', draw(c){
    shape(c, rect(388,140,24,120));
    shape(c, ell(490,165,75,32,-0.4));
    shape(c, c=>{ c.moveTo(400,260); c.bezierCurveTo(250,170,110,300,160,490); c.bezierCurveTo(200,680,330,730,400,680); c.bezierCurveTo(470,730,600,680,640,490); c.bezierCurveTo(690,300,550,170,400,260); c.closePath(); });
    shape(c, ell(255,400,26,60,0.3));
  }},
  {cat:'food', vi:'quả dâu tây', en:'the strawberry', draw(c){
    shape(c, c=>{ c.moveTo(400,730); c.bezierCurveTo(190,630,120,330,250,280); c.quadraticCurveTo(400,240,550,280); c.bezierCurveTo(680,330,610,630,400,730); c.closePath(); });
    shape(c, poly(250,280, 320,330, 360,280, 400,340, 440,280, 480,330, 550,280, 470,230, 400,250, 330,230));
    shape(c, rect(390,150,20,100));
    [[300,400],[400,390],[500,400],[350,480],[450,480],[300,560],[400,570],[500,560],[400,650],[250,470],[550,470]].forEach(([x,y])=>shape(c, ell(x,y,9,15)));
  }},
  {cat:'food', vi:'miếng dưa hấu', en:'the watermelon', draw(c){
    shape(c, c=>{ c.moveTo(80,300); c.arc(400,300,320,0,Math.PI); c.closePath(); });
    shape(c, c=>{ c.moveTo(130,300); c.arc(400,300,270,0,Math.PI); c.closePath(); });
    [[260,360],[340,420],[420,370],[500,430],[560,350],[400,500],[300,470],[480,520]].forEach(([x,y])=>shape(c, drop(x,y,18)));
  }},
  {cat:'food', vi:'bánh sinh nhật', en:'the birthday cake', draw(c){
    shape(c, ell(400,710,300,45));
    shape(c, rrect(170,470,460,230,22));
    shape(c, rrect(250,320,300,160,20));
    shape(c, c=>{ c.moveTo(250,340); for(let i=0;i<5;i++){ const x=250+i*60; c.quadraticCurveTo(x+30,410,x+60,340); } c.lineTo(550,330); c.lineTo(250,330); c.closePath(); });
    shape(c, c=>{ c.moveTo(170,490); for(let i=0;i<7;i++){ const x=170+i*460/7; c.quadraticCurveTo(x+33,570,x+460/7,490); } c.lineTo(630,480); c.lineTo(170,480); c.closePath(); });
    [320,388,456].forEach(x=>{ shape(c, rect(x,220,24,100)); shape(c, drop(x+12,180,26)); });
    [[250,630],[400,620],[550,630]].forEach(([x,y])=>shape(c, heart(x,y,26)));
  }},
  {cat:'food', vi:'bánh donut', en:'the donut', draw(c){
    shape(c, circ(400,420,280));
    shape(c, blob(400,410,225,12,22));
    shape(c, circ(400,410,90));
    [[300,250,0.3],[480,240,-0.5],[560,350,0.9],[250,420,-0.9],[560,500,0.2],[330,560,0.7],[450,580,-0.3],[230,320,1.2],[600,420,1.5]].forEach(([x,y,a])=>{ const dx=Math.cos(a)*24, dy=Math.sin(a)*24; c.save(); c.lineWidth=c.lineWidth*2.2; line(c,x-dx,y-dy,x+dx,y+dy); c.restore(); });
  }},
  {cat:'food', vi:'miếng pizza', en:'the pizza', draw(c){
    shape(c, poly(400,750, 150,220, 650,220));
    shape(c, rrect(130,150,540,90,45));
    [[320,330,40],[470,330,40],[400,450,38],[460,560,30],[400,640,24]].forEach(([x,y,r])=>shape(c, circ(x,y,r)));
    shape(c, ell(300,430,18,12)); shape(c, ell(500,450,18,12)); shape(c, ell(360,600,16,11));
    shape(c, c=>{ c.moveTo(560,240); c.quadraticCurveTo(570,300,545,320); c.quadraticCurveTo(530,280,540,240); c.closePath(); });
  }},
  {cat:'food', vi:'cây kẹo mút', en:'the lollipop', draw(c){
    shape(c, rect(385,470,30,310));
    shape(c, circ(400,290,210));
    c.beginPath(); for(let i=0;i<=200;i++){ const t=i/200*Math.PI*6, r=6+t*10; i?c.lineTo(400+Math.cos(t)*r,290+Math.sin(t)*r):c.moveTo(406,290); } c.stroke();
    shape(c, poly(400,520, 320,475, 320,565)); shape(c, poly(400,520, 480,475, 480,565)); shape(c, circ(400,520,18));
  }},
  {cat:'food', vi:'quả chuối', en:'the banana', draw(c){
    shape(c, c=>{ c.moveTo(230,240); c.quadraticCurveTo(180,560,520,640); c.quadraticCurveTo(640,660,690,600); c.quadraticCurveTo(420,600,300,250); c.closePath(); });
    curve(c,260,280,250,520,560,610);
    shape(c, poly(215,250, 225,180, 270,190, 300,250));
    shape(c, ell(690,600,16,12));
  }},
  {cat:'food', vi:'quả lê', en:'the pear', draw(c){
    shape(c, rect(390,120,20,100));
    shape(c, ell(470,150,70,28,-0.5));
    shape(c, c=>{ c.moveTo(400,210); c.bezierCurveTo(310,210,320,360,270,430); c.bezierCurveTo(170,560,220,730,400,730); c.bezierCurveTo(580,730,630,560,530,430); c.bezierCurveTo(480,360,490,210,400,210); c.closePath(); });
    shape(c, ell(320,540,24,55,0.2));
  }},

  /* 🌳 thiên nhiên */
  {cat:'nature', vi:'cái cây', en:'the tree', draw(c){
    grass(c,710);
    shape(c, c=>{ c.moveTo(340,720); c.quadraticCurveTo(370,600,360,420); c.lineTo(440,420); c.quadraticCurveTo(430,600,460,720); c.closePath(); });
    shape(c, blob(400,320,215,8,22,1));
    [[320,280],[470,230],[540,380],[270,420],[420,370],[400,470]].forEach(([x,y])=>shape(c, circ(x,y,24)));
  }},
  {cat:'nature', vi:'trăng và sao', en:'the moon and stars', draw(c){
    shape(c, c=>{ c.moveTo(470,130); c.bezierCurveTo(140,130,130,670,470,670); c.bezierCurveTo(300,590,270,240,470,130); c.closePath(); });
    curve(c,265,350,285,370,305,350); smile(c,290,430,40);
    shape(c, starP(560,240,70,30)); shape(c, starP(640,480,55,24)); shape(c, starP(520,640,40,17)); shape(c, starP(150,170,35,15)); shape(c, starP(690,120,30,13));
    shape(c, circ(150,650,14)); shape(c, circ(700,320,12));
  }},
  {cat:'nature', vi:'mây và mưa', en:'the rain cloud', draw(c){
    cloud(c,400,300,300);
    eyes(c,400,330,70,16); smile(c,400,345,55);
    [[220,530],[330,600],[450,540],[570,610],[270,690],[520,700],[400,700]].forEach(([x,y])=>shape(c, drop(x,y,36)));
  }},
  {cat:'nature', vi:'cây nấm', en:'the mushroom', draw(c){
    grass(c,700);
    shape(c, rrect(310,400,180,320,50));
    shape(c, c=>{ c.moveTo(120,450); c.bezierCurveTo(120,110,680,110,680,450); c.quadraticCurveTo(400,500,120,450); c.closePath(); });
    [[250,350,40],[400,240,50],[550,350,40],[400,400,30],[300,250,24],[510,250,24]].forEach(([x,y,r])=>shape(c, circ(x,y,r)));
    eyes(c,400,560,30,12); smile(c,400,580,30);
    flower5(c,130,700,26); flower5(c,680,720,22);
  }},
  {cat:'nature', vi:'cây xương rồng', en:'the cactus', draw(c){
    shape(c, rrect(170,320,90,230,45)); shape(c, rrect(200,480,160,70,0));
    shape(c, rrect(540,250,90,220,45)); shape(c, rrect(440,400,150,70,0));
    shape(c, rrect(320,170,160,560,80));
    line(c,400,210,400,690);
    flower5(c,400,155,32);
    shape(c, poly(250,690, 550,690, 510,790, 290,790)); shape(c, rect(230,660,340,40));
  }},
  {cat:'nature', vi:'núi non', en:'the mountains', draw(c){
    shape(c, circ(650,150,60));
    shape(c, poly(280,700, 540,200, 800,620, 800,700));
    shape(c, poly(0,700, 250,270, 500,700));
    shape(c, poly(250,270, 310,370, 270,350, 240,390, 210,350, 190,370));
    shape(c, poly(540,200, 600,315, 560,290, 530,330, 500,290, 480,315));
    grass(c,690);
    cloud(c,140,140,60);
  }},
  {cat:'nature', vi:'đảo dừa', en:'the palm island', draw(c){
    shape(c, circ(150,150,55));
    shape(c, c=>{ c.moveTo(420,620); c.quadraticCurveTo(450,430,520,260); c.lineTo(560,270); c.quadraticCurveTo(495,440,480,620); c.closePath(); });
    [[-2.6],[-1.9],[-1.1],[-0.4],[0.4]].forEach(([a])=>shape(c, ell(540+Math.cos(a)*120,255+Math.sin(a)*90,130,36,a)));
    shape(c, circ(515,295,26)); shape(c, circ(565,300,26));
    shape(c, ell(420,660,300,70));
    waves(c,700,20,5);
  }},

  /* 🧸 đồ chơi & nhà */
  {cat:'toy', vi:'gấu bông', en:'the teddy bear', draw(c){
    shape(c, ell(250,700,70,55)); shape(c, ell(550,700,70,55));
    shape(c, ell(210,500,55,90,0.6)); shape(c, ell(590,500,55,90,-0.6));
    shape(c, ell(400,560,170,180)); shape(c, ell(400,590,100,110));
    shape(c, circ(280,130,52)); shape(c, circ(520,130,52));
    shape(c, circ(400,250,160));
    shape(c, ell(400,310,70,52)); shape(c, ell(400,290,26,18)); eyes(c,400,225,60,15);
    arcLine(380,320,20,0,Math.PI)(c); arcLine(420,320,20,0,Math.PI)(c);
    shape(c, poly(400,405, 330,375, 330,445)); shape(c, poly(400,405, 470,375, 470,445)); shape(c, circ(400,405,16));
  }},
  {cat:'toy', vi:'quả bóng', en:'the beach ball', draw(c){
    shape(c, circ(400,400,290));
    curve(c,400,110,230,400,400,690); curve(c,400,110,570,400,400,690);
    curve(c,400,110,100,300,140,520); curve(c,400,110,700,300,660,520);
    shape(c, circ(400,250,40));
    shape(c, ell(400,740,180,22));
  }},
  {cat:'toy', vi:'con diều', en:'the kite', draw(c){
    cloud(c,640,640,90);
    c.beginPath(); c.moveTo(400,600); c.bezierCurveTo(300,680,250,600,170,720); c.stroke();
    shape(c, poly(300,650, 260,620, 260,680)); shape(c, poly(300,650, 340,620, 340,680));
    shape(c, poly(220,690, 180,660, 180,720)); shape(c, poly(220,690, 260,660, 260,720));
    shape(c, poly(400,90, 610,340, 400,600, 190,340));
    line(c,400,90,400,600); line(c,190,340,610,340);
    shape(c, heart(300,260,24)); shape(c, starP(500,450,30,13));
  }},
  {cat:'toy', vi:'chùm bóng bay', en:'the balloons', draw(c){
    curve(c,260,420,330,560,400,700); curve(c,400,400,390,560,400,700); curve(c,550,430,470,560,400,700);
    shape(c, ell(260,300,110,135)); shape(c, poly(260,435, 245,455, 275,455));
    shape(c, ell(550,310,110,135)); shape(c, poly(550,445, 535,465, 565,465));
    shape(c, ell(400,230,115,140)); shape(c, poly(400,370, 385,392, 415,392));
    shape(c, poly(400,700, 360,670, 360,730)); shape(c, poly(400,700, 440,670, 440,730)); shape(c, circ(400,700,14));
    shape(c, ell(370,180,16,34,0.4)); shape(c, ell(230,250,15,32,0.4)); shape(c, ell(520,260,15,32,0.4));
  }},
  {cat:'toy', vi:'chú rô-bốt', en:'the robot', draw(c){
    line(c,400,90,400,150); shape(c, circ(400,80,22));
    shape(c, rrect(270,150,260,200,30));
    shape(c, rrect(250,200,22,90,10)); shape(c, rrect(528,200,22,90,10));
    shape(c, circ(345,230,34)); shape(c, circ(455,230,34)); dot(c,345,230,14); dot(c,455,230,14);
    shape(c, rrect(330,285,140,40,10)); [365,400,435].forEach(x=>line(c,x,285,x,325));
    shape(c, rect(370,350,60,30));
    shape(c, rrect(160,400,90,220,40)); shape(c, rrect(550,400,90,220,40));
    shape(c, rrect(240,380,320,280,30));
    shape(c, rrect(300,430,200,120,16)); shape(c, circ(345,490,20)); shape(c, circ(400,490,20)); shape(c, circ(455,490,20));
    shape(c, heart(400,600,28));
    shape(c, rect(290,660,80,90)); shape(c, rect(430,660,80,90)); shape(c, rrect(270,740,120,40,16)); shape(c, rrect(410,740,120,40,16));
  }},
  {cat:'toy', vi:'hộp quà', en:'the gift box', draw(c){
    shape(c, ell(320,240,90,50,0.45)); shape(c, ell(480,240,90,50,-0.45));
    shape(c, rect(180,380,440,330));
    shape(c, rect(150,300,500,90));
    shape(c, rect(370,300,60,410));
    shape(c, circ(400,280,30));
    shape(c, starP(270,540,40,17)); shape(c, starP(530,540,40,17)); shape(c, circ(270,650,18)); shape(c, circ(530,650,18));
  }},
  {cat:'toy', vi:'cái ô', en:'the umbrella', draw(c){
    shape(c, c=>{ c.moveTo(390,420); c.lineTo(390,650); c.arc(450,650,60,Math.PI,0,true); c.lineTo(510,640); c.lineTo(490,640); c.lineTo(490,650); c.arc(450,650,40,0,Math.PI); c.lineTo(410,420); c.closePath(); });
    shape(c, c=>{ c.moveTo(100,430); c.bezierCurveTo(110,170,690,170,700,430); for(let i=0;i<4;i++){ const x=700-i*150; c.quadraticCurveTo(x-75,380,x-150,430); } c.closePath(); });
    curve(c,400,195,320,300,250,412); curve(c,400,195,480,300,550,412);
    shape(c, circ(400,185,18));
    [[180,600],[620,560],[260,720],[640,720]].forEach(([x,y])=>shape(c, drop(x,y,26)));
  }},
  {cat:'toy', vi:'cái trống', en:'the drum', draw(c){
    line(c,250,140,370,330); line(c,550,140,430,330); shape(c, circ(245,130,26)); shape(c, circ(555,130,26));
    shape(c, c=>{ c.moveTo(160,380); c.lineTo(160,620); c.ellipse(400,620,240,80,0,Math.PI,0,true); c.lineTo(640,380); c.closePath(); });
    shape(c, ell(400,380,240,80));
    c.beginPath(); c.moveTo(160,420); [[240,600],[320,430],[400,620],[480,430],[560,600],[640,420]].forEach(([x,y])=>c.lineTo(x,y)); c.stroke();
  }},
  {cat:'toy', vi:'cầu trượt', en:'the slide', draw(c){
    grass(c,700);
    shape(c, rect(470,200,24,500)); shape(c, rect(620,200,24,500));
    [280,360,440,520,600].forEach(y=>line(c,494,y,620,y));
    shape(c, rect(450,180,215,30));
    shape(c, c=>{ c.moveTo(460,210); c.bezierCurveTo(330,330,250,560,90,640); c.lineTo(90,690); c.bezierCurveTo(300,620,380,380,500,240); c.closePath(); });
    shape(c, circ(150,200,55));
  }},

  /* 🏮 lễ hội */
  {cat:'fest', vi:'đèn ông sao', en:'the star lantern', draw(c){
    line(c,560,530,720,770);
    shape(c, starP(400,380,300,135)); shape(c, starP(400,390,140,62));
    [[400,80],[115,290],[685,290],[225,620],[575,620]].forEach(([x,y],i)=>{ if(i){ line(c,x,y,x,y+70); shape(c, ell(x,y+85,12,20)); } });
    shape(c, circ(400,390,30));
  }},
  {cat:'fest', vi:'đèn lồng', en:'the lantern', draw(c){
    line(c,400,60,400,190);
    shape(c, ell(400,420,230,215));
    curve(c,400,205,250,420,400,635); curve(c,400,205,550,420,400,635); curve(c,330,210,160,420,330,630); curve(c,470,210,640,420,470,630);
    shape(c, rrect(310,180,180,50,12)); shape(c, rrect(310,610,180,50,12));
    [350,400,450].forEach(x=>line(c,x,660,x,770));
    shape(c, circ(400,420,55));
  }},
  {cat:'fest', vi:'bánh chưng', en:'the chung cake', draw(c){
    shape(c, poly(230,690, 610,690, 670,740, 170,740));
    shape(c, rrect(170,170,460,520,18));
    shape(c, rect(230,240,340,380));
    line(c,330,170,330,690); line(c,470,170,470,690); line(c,170,340,630,340); line(c,170,520,630,520);
    shape(c, poly(400,430, 340,380, 340,480)); shape(c, poly(400,430, 460,380, 460,480)); shape(c, circ(400,430,16));
  }},
  {cat:'fest', vi:'cành hoa mai', en:'the apricot blossom', draw(c){
    shape(c, poly(150,800, 180,800, 330,500, 310,490));
    c.save(); c.lineWidth*=2.2;
    c.beginPath(); c.moveTo(320,495); c.quadraticCurveTo(420,330,620,250); c.stroke();
    c.beginPath(); c.moveTo(380,420); c.quadraticCurveTo(300,250,200,200); c.stroke();
    c.beginPath(); c.moveTo(500,320); c.quadraticCurveTo(560,420,680,450); c.stroke();
    c.restore();
    [[620,250,44],[200,200,44],[680,450,40],[440,330,40],[290,290,36],[560,400,34],[520,180,30],[360,180,28]].forEach(([x,y,r])=>flower5(c,x,y,r));
    shape(c, ell(250,700,14,22)); shape(c, ell(620,600,12,20));
  }},
  {cat:'fest', vi:'bánh trung thu', en:'the mooncake', draw(c){
    shape(c, ell(400,660,310,60));
    shape(c, blob(400,400,280,12,22));
    shape(c, circ(400,400,180));
    flower5(c,400,400,55);
    for(let i=0;i<8;i++){ const a=i*Math.PI/4; line(c,400+Math.cos(a)*120,400+Math.sin(a)*120,400+Math.cos(a)*170,400+Math.sin(a)*170); }
  }},
  {cat:'fest', vi:'cây thông Noel', en:'the Christmas tree', draw(c){
    shape(c, rect(350,640,100,110));
    shape(c, poly(400,420, 640,660, 160,660));
    shape(c, poly(400,290, 600,520, 200,520));
    shape(c, poly(400,160, 550,380, 250,380));
    shape(c, starP(400,140,70,30));
    [[340,330],[450,320],[300,460],[430,470],[520,470],[260,600],[380,610],[500,590],[580,620]].forEach(([x,y])=>shape(c, circ(x,y,22)));
    shape(c, poly(150,720, 650,720, 610,790, 190,790));
  }},
  {cat:'fest', vi:'người tuyết', en:'the snowman', draw(c){
    line(c,250,420,130,300); line(c,170,340,130,350); line(c,550,420,670,300); line(c,630,340,670,350);
    shape(c, circ(400,610,175)); shape(c, circ(400,390,125));
    shape(c, circ(400,215,100));
    shape(c, rect(310,80,180,60)); shape(c, rect(270,130,260,30)); shape(c, rect(310,105,180,15));
    eyes(c,400,200,35,13); shape(c, poly(400,225, 480,245, 400,255)); smile(c,400,235,45);
    shape(c, rrect(290,295,220,40,18)); shape(c, rrect(440,300,50,120,18));
    [390,450,560,640].forEach(y=>dot(c,400,y,15));
    shape(c, circ(130,160,14)); shape(c, circ(680,180,16)); shape(c, circ(620,90,12)); shape(c, circ(170,540,12));
  }},
  {cat:'fest', vi:'trứng Phục Sinh', en:'the Easter egg', draw(c){
    shape(c, c=>{ c.moveTo(400,100); c.bezierCurveTo(620,100,660,430,640,540); c.bezierCurveTo(610,700,190,700,160,540); c.bezierCurveTo(140,430,180,100,400,100); c.closePath(); });
    c.beginPath(); c.moveTo(195,300); for(let i=0;i<=8;i++) c.lineTo(195+i*51.25,i%2?340:300); c.stroke();
    c.beginPath(); c.moveTo(165,480); for(let i=0;i<=8;i++) c.lineTo(165+i*58.75,i%2?520:480); c.stroke();
    [[300,200],[400,170],[500,200]].forEach(([x,y])=>shape(c, circ(x,y,20)));
    [[260,410],[400,420],[540,410]].forEach(([x,y])=>shape(c, heart(x,y,26)));
    [[290,600],[400,620],[510,600]].forEach(([x,y])=>shape(c, starP(x,y,28,12)));
  }},
  {cat:'fest', vi:'quả bí ngô', en:'the pumpkin', draw(c){
    shape(c, rect(380,140,40,90)); shape(c, ell(480,170,70,28,-0.4));
    shape(c, ell(250,450,150,210)); shape(c, ell(550,450,150,210)); shape(c, ell(400,450,150,225));
    shape(c, poly(320,380, 360,440, 280,440)); shape(c, poly(480,380, 520,440, 440,440));
    shape(c, c=>{ c.moveTo(280,520); c.quadraticCurveTo(400,640,520,520); c.lineTo(470,540); c.lineTo(450,510); c.lineTo(420,550); c.lineTo(400,520); c.lineTo(380,550); c.lineTo(350,510); c.lineTo(330,540); c.closePath(); });
  }}
];
PICS.push(...NEW_PICS);
