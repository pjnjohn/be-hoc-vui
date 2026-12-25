'use strict';
/* Tranh thêm: sea-animal */
(()=>{
// vẽ trong vùng cắt (clip) để nét vẽ dừng đúng ở viền hình
const inClip=(c,pathFn,fn)=>{ c.save(); c.beginPath(); pathFn(c); c.clip(); fn(); c.restore(); };
const bubbles=(c,list)=>list.forEach(([x,y,r])=>shape(c, circ(x,y,r)));
const seaweed=(c,x,y,h,w=34)=>shape(c, c=>{ c.moveTo(x-w/2,y); c.bezierCurveTo(x-w*1.6,y-h*0.35,x+w*1.2,y-h*0.6,x-w*0.2,y-h);
  c.bezierCurveTo(x+w*1.8,y-h*0.6,x-w*0.6,y-h*0.35,x+w/2,y); c.closePath(); });
PICS.push(
  /* 🐠 dưới biển */
  {cat:'sea', vi:'cá heo', en:'the dolphin', draw(c){
    waves(c,660,25,5);
    shape(c, c=>{ c.moveTo(640,400); c.quadraticCurveTo(690,310,745,290); c.quadraticCurveTo(725,380,705,415); c.quadraticCurveTo(735,470,750,530); c.quadraticCurveTo(690,505,640,440); c.closePath(); });
    shape(c, c=>{ c.moveTo(360,320); c.quadraticCurveTo(410,210,480,180); c.quadraticCurveTo(455,250,485,320); c.closePath(); });
    shape(c, c=>{ c.moveTo(100,432); c.quadraticCurveTo(150,400,205,390); c.bezierCurveTo(250,295,450,270,560,335); c.quadraticCurveTo(625,375,675,410);
      c.quadraticCurveTo(625,440,560,470); c.bezierCurveTo(450,540,280,530,200,472); c.quadraticCurveTo(150,458,100,452); c.closePath(); });
    curve(c,200,462,380,520,600,440);
    shape(c, ell(380,510,58,26,0.7));
    shape(c, circ(225,400,24)); dot(c,229,404,12);
    curve(c,108,444,160,458,212,440);
    bubbles(c,[[150,300,26],[110,220,18],[180,160,13],[600,170,20]]);
  }},
  {cat:'sea', vi:'cá mập', en:'the shark', draw(c){
    shape(c, c=>{ c.moveTo(220,420); c.lineTo(80,270); c.quadraticCurveTo(140,420,80,570); c.closePath(); });
    shape(c, c=>{ c.moveTo(320,330); c.quadraticCurveTo(380,250,420,160); c.quadraticCurveTo(450,260,510,310); c.closePath(); });
    shape(c, c=>{ c.moveTo(170,430); c.bezierCurveTo(260,300,560,270,690,400); c.quadraticCurveTo(705,450,660,480); c.bezierCurveTo(540,570,280,540,170,430); c.closePath(); });
    curve(c,240,465,450,535,655,470);
    shape(c, poly(400,505, 340,610, 470,515));
    shape(c, circ(575,375,28)); dot(c,580,380,14);
    curve(c,575,455,630,480,680,440);
    curve(c,470,380,460,410,470,440); curve(c,500,375,490,405,500,435);
    bubbles(c,[[700,250,24],[660,180,16],[720,120,12]]);
    shape(c, c=>{ c.moveTo(0,700); c.quadraticCurveTo(200,660,400,700); c.quadraticCurveTo(600,740,800,690); c.lineTo(800,800); c.lineTo(0,800); c.closePath(); });
    seaweed(c,120,720,160); seaweed(c,690,720,200);
  }},
  {cat:'sea', vi:'rùa biển', en:'the sea turtle', draw(c){
    shape(c, ell(225,290,115,48,-0.6)); shape(c, ell(575,290,115,48,0.6));
    shape(c, ell(255,610,80,38,0.6)); shape(c, ell(545,610,80,38,-0.6));
    shape(c, poly(375,640, 425,640, 400,705));
    shape(c, circ(400,165,72));
    shape(c, ell(400,430,190,230));
    shape(c, ell(400,430,150,190));
    const hx=[]; for(let i=0;i<6;i++){ const a=i*Math.PI/3; hx.push(400+Math.cos(a)*80, 430+Math.sin(a)*95); }
    for(let i=0;i<6;i++){ const a=i*Math.PI/3; line(c,400+Math.cos(a)*80,430+Math.sin(a)*95,400+Math.cos(a)*150,430+Math.sin(a)*190); }
    shape(c, poly(...hx));
    eyes(c,400,150,30,12); smile(c,400,160,30);
    bubbles(c,[[640,130,26],[700,70,16],[130,520,20],[90,460,13]]);
  }},
  {cat:'sea', vi:'cá hề', en:'the clownfish', draw(c){
    shape(c, c=>{ c.moveTo(0,700); c.quadraticCurveTo(400,640,800,700); c.lineTo(800,800); c.lineTo(0,800); c.closePath(); });
    seaweed(c,90,700,220); seaweed(c,720,700,180);
    shape(c, c=>{ c.moveTo(210,420); c.quadraticCurveTo(140,300,95,300); c.quadraticCurveTo(135,420,95,540); c.quadraticCurveTo(140,540,210,420); c.closePath(); });
    shape(c, c=>{ c.moveTo(290,300); c.quadraticCurveTo(400,170,520,295); c.closePath(); });
    shape(c, ell(400,560,50,30,-0.3));
    const body=ell(410,420,230,150);
    shape(c, body);
    inClip(c, body, ()=>{
      c.beginPath(); c.moveTo(300,250); c.quadraticCurveTo(275,420,300,590); c.stroke();
      c.beginPath(); c.moveTo(355,250); c.quadraticCurveTo(330,420,355,590); c.stroke();
      c.beginPath(); c.moveTo(490,250); c.quadraticCurveTo(465,420,490,590); c.stroke();
      c.beginPath(); c.moveTo(545,250); c.quadraticCurveTo(520,420,545,590); c.stroke();
    });
    shape(c, circ(580,390,30)); dot(c,586,394,15);
    smile(c,600,430,35);
    bubbles(c,[[690,250,24],[730,180,16],[700,120,12]]);
  }},
  {cat:'sea', vi:'cá nóc', en:'the pufferfish', draw(c){
    shape(c, poly(560,420, 720,320, 690,420, 720,520));
    for(let i=0;i<16;i++){ const a=i*Math.PI*2/16+0.1, w=0.13;
      shape(c, poly(380+Math.cos(a-w)*185,420+Math.sin(a-w)*185, 380+Math.cos(a)*250,420+Math.sin(a)*250, 380+Math.cos(a+w)*185,420+Math.sin(a+w)*185)); }
    shape(c, circ(380,420,200));
    shape(c, circ(310,370,46)); shape(c, circ(450,370,46)); dot(c,315,378,22); dot(c,455,378,22);
    shape(c, ell(380,480,26,30));
    shape(c, circ(250,450,24)); shape(c, circ(510,450,24));
    [[300,560,16],[380,590,16],[460,560,16],[230,330,12],[530,330,12]].forEach(([x,y,r])=>shape(c, circ(x,y,r)));
    shape(c, ell(560,500,45,25,-0.5));
    bubbles(c,[[120,130,24],[690,130,20],[740,620,16]]);
  }},
  {cat:'sea', vi:'cá ngựa', en:'the seahorse', draw(c){
    seaweed(c,650,780,420,44);
    // đuôi cuộn tròn
    const L=[], R=[]; const n=60;
    for(let i=0;i<=n;i++){ const t=i/n, a=-0.25*Math.PI+t*1.75*Math.PI, r=100-t*70, w=42-t*30;
      const x=400+Math.cos(a)*r, y=640+Math.sin(a)*r; L.push([x+Math.cos(a)*w/2,y+Math.sin(a)*w/2]); R.push([x-Math.cos(a)*w/2,y-Math.sin(a)*w/2]); }
    shape(c, c=>{ c.moveTo(L[0][0],L[0][1]); L.forEach(p=>c.lineTo(p[0],p[1])); const e=L[n], f=R[n]; c.quadraticCurveTo((e[0]+f[0])/2-8,(e[1]+f[1])/2+8,f[0],f[1]); for(let i=n;i>=0;i--) c.lineTo(R[i][0],R[i][1]); c.closePath(); });
    shape(c, c=>{ c.moveTo(520,330); c.quadraticCurveTo(620,380,580,510); c.closePath(); });
    line(c,540,360,580,390); line(c,548,400,590,430); line(c,552,440,590,470);
    const body=ell(440,420,115,170,-0.15);
    shape(c, body);
    inClip(c, body, ()=>{ [330,380,430,480,530].forEach(y=>curve(c,300,y,370,y+25,440,y)); });
    shape(c, rrect(205,200,140,46,23));
    shape(c, poly(380,150, 395,85, 425,140, 455,90, 465,155, 490,120, 480,190));
    shape(c, circ(400,225,82));
    shape(c, circ(385,210,26)); dot(c,380,214,13);
    smile(c,330,215,22);
    shape(c, circ(430,260,18));
    bubbles(c,[[170,160,22],[130,90,15],[200,60,11]]);
  }},
  {cat:'sea', vi:'tôm hùm', en:'the lobster', draw(c){
    curve(c,370,230,320,110,200,60); curve(c,430,230,480,110,600,60);
    const claw=(s)=>{ const X=x=>s>0?x:800-x;
      line(c,X(340),340,X(240),250);
      shape(c, ell(X(285),300,60,24,s*0.75));
      shape(c, ell(X(165),130,28,80,-s*0.45)); shape(c, ell(X(250),120,28,80,s*0.25));
      shape(c, ell(X(210),220,70,80,-s*0.3));
      [400,450,500].forEach((y,i)=>{ c.beginPath(); c.moveTo(X(330),y); c.lineTo(X(220),y+20+i*10); c.lineTo(X(205),y+70+i*10); c.stroke(); });
    };
    claw(1); claw(-1);
    [[400,700,40,90,0],[340,690,36,80,0.45],[460,690,36,80,-0.45]].forEach(([x,y,rx,ry,r])=>shape(c, ell(x,y,rx,ry,r)));
    [[530,95],[575,80],[610,68]].forEach(([y,hw],i)=>shape(c, rrect(400-hw,y-6,hw*2,56,26)));
    shape(c, ell(400,370,105,175));
    line(c,300,400,500,400);
    shape(c, circ(350,250,30)); shape(c, circ(450,250,30)); dot(c,354,255,14); dot(c,454,255,14);
    smile(c,400,300,45);
    shape(c, circ(320,330,18)); shape(c, circ(480,330,18));
  }},
  {cat:'sea', vi:'cá đuối', en:'the stingray', draw(c){
    shape(c, c=>{ c.moveTo(382,560); c.quadraticCurveTo(375,700,480,775); c.quadraticCurveTo(405,690,418,560); c.closePath(); });
    shape(c, ell(340,590,40,26,0.5)); shape(c, ell(460,590,40,26,-0.5));
    shape(c, c=>{ c.moveTo(400,190); c.quadraticCurveTo(610,200,735,430); c.quadraticCurveTo(570,560,400,600); c.quadraticCurveTo(230,560,65,430); c.quadraticCurveTo(190,200,400,190); c.closePath(); });
    shape(c, circ(345,320,26)); shape(c, circ(455,320,26)); dot(c,348,325,13); dot(c,458,325,13); smile(c,400,350,40);
    [[250,380,28],[200,450,20],[290,470,22],[550,380,28],[600,450,20],[510,470,22]].forEach(([x,y,r])=>shape(c, circ(x,y,r)));
    bubbles(c,[[120,160,26],[180,90,16],[680,160,20],[640,100,12]]);
  }},
  {cat:'sea', vi:'rương kho báu', en:'the treasure chest', draw(c){
    shape(c, c=>{ c.moveTo(0,680); c.quadraticCurveTo(400,630,800,680); c.lineTo(800,800); c.lineTo(0,800); c.closePath(); });
    shape(c, c=>{ c.moveTo(165,400); c.lineTo(165,330); c.bezierCurveTo(165,190,635,190,635,330); c.lineTo(635,400); c.closePath(); });
    shape(c, rrect(165,400,470,290,18));
    line(c,165,400,635,400);
    shape(c, rrect(225,240,50,450,10)); shape(c, rrect(525,240,50,450,10));
    shape(c, rrect(355,360,90,110,16));
    shape(c, circ(400,400,15)); shape(c, poly(392,410, 408,410, 412,445, 388,445));
    [[120,740,40],[200,760,34],[650,745,38],[720,720,30]].forEach(([x,y,r])=>{ shape(c, circ(x,y,r)); shape(c, circ(x,y,r*0.55)); });
    shape(c, poly(560,720, 590,690, 620,720, 590,770));
    shape(c, starP(330,740,48,22));
    bubbles(c,[[100,140,26],[150,70,16],[700,170,22],[660,100,14]]);
  }},
  {cat:'sea', vi:'mỏ neo', en:'the anchor', draw(c){
    shape(c, c=>{ c.moveTo(0,710); c.quadraticCurveTo(400,670,800,710); c.lineTo(800,800); c.lineTo(0,800); c.closePath(); });
    seaweed(c,70,730,220); seaweed(c,740,730,190);
    shape(c, c=>{ c.arc(400,420,260,0.11*Math.PI,0.89*Math.PI); c.arc(400,420,200,0.89*Math.PI,0.11*Math.PI,true); c.closePath(); });
    shape(c, poly(668,517, 643,415, 564,479)); shape(c, poly(132,517, 157,415, 236,479));
    shape(c, circ(400,140,55)); shape(c, circ(400,140,28));
    shape(c, rrect(372,190,56,460,24));
    shape(c, rrect(260,240,280,46,23));
    shape(c, circ(260,263,30)); shape(c, circ(540,263,30));
    bubbles(c,[[560,120,24],[610,60,15],[230,110,18]]);
  }},
  {cat:'sea', vi:'ngọn hải đăng', en:'the lighthouse', draw(c){
    shape(c, poly(345,180, 110,110, 110,260)); shape(c, poly(455,180, 690,110, 690,260));
    shape(c, poly(330,140, 470,140, 400,70)); shape(c, circ(400,62,14));
    shape(c, rect(345,140,110,90));
    shape(c, rrect(370,155,60,60,10));
    shape(c, poly(300,690, 500,690, 460,255, 340,255));
    const hw=y=>60+(y-255)/435*40;
    [360,420,520,580].forEach(y=>line(c,400-hw(y),y,400+hw(y),y));
    shape(c, rrect(310,228,180,32,10));
    shape(c, c=>{ c.moveTo(370,690); c.lineTo(370,630); c.arc(400,630,30,Math.PI,0); c.lineTo(430,690); c.closePath(); });
    shape(c, circ(400,470,26));
    shape(c, ell(200,720,150,60)); shape(c, ell(600,720,160,55)); shape(c, ell(400,700,170,40));
    waves(c,730,18,6);
    cloud(c,640,370,55);
  }},
  {cat:'sea', vi:'hải cẩu', en:'the seal', draw(c){
    waves(c,760,14,6);
    shape(c, rrect(110,690,580,70,26));
    shape(c, ell(650,680,65,26,-0.5)); shape(c, ell(660,725,65,26,0.3));
    shape(c, c=>{ c.moveTo(285,350); c.bezierCurveTo(190,520,210,705,380,705); c.lineTo(610,705); c.quadraticCurveTo(570,640,500,600); c.bezierCurveTo(470,480,470,400,450,340); c.closePath(); });
    shape(c, ell(300,600,32,75,0.45));
    shape(c, circ(370,300,105));
    eyes(c,370,280,42,15);
    shape(c, ell(348,342,30,22)); shape(c, ell(392,342,30,22)); dot(c,370,322,13);
    line(c,320,345,255,330); line(c,320,358,258,365); line(c,420,345,485,330); line(c,420,358,482,365);
    shape(c, circ(380,110,85));
    inClip(c, circ(380,110,85), ()=>{ curve(c,380,25,300,110,380,195); curve(c,380,25,460,110,380,195); });
    shape(c, circ(380,45,16));
    bubbles(c,[[620,160,22],[670,100,14],[130,200,18]]);
  }}
);
PICS.push(
  /* 🐶 động vật */
  {cat:'animal', vi:'hươu cao cổ', en:'the giraffe', draw(c){
    grass(c,775);
    shape(c, rrect(330,540,44,210,16)); shape(c, rrect(400,550,44,200,16)); shape(c, rrect(510,550,44,200,16)); shape(c, rrect(580,540,44,210,16));
    line(c,630,500,690,600); shape(c, drop(692,615,22));
    const body=ell(480,510,170,90);
    shape(c, body);
    inClip(c, body, ()=>{ [[390,480,30],[470,540,32],[560,480,30],[620,550,24],[480,455,20]].forEach(([x,y,r])=>shape(c, blob(x,y,r,3,4))); });
    const neck=poly(330,520, 420,470, 340,200, 270,220);
    shape(c, neck);
    inClip(c, neck, ()=>{ [[345,440,22],[320,350,20],[305,270,16]].forEach(([x,y,r])=>shape(c, blob(x,y,r,3,3))); });
    line(c,285,145,275,90); line(c,320,140,330,85); shape(c, circ(275,82,16)); shape(c, circ(332,78,16));
    shape(c, ell(375,140,42,18,-0.5));
    shape(c, ell(285,190,100,72,-0.2));
    shape(c, ell(200,230,62,50,-0.2));
    dot(c,300,165,14); dot(c,180,220,7); dot(c,215,212,7);
    curve(c,165,250,195,270,232,255);
  }},
  {cat:'animal', vi:'chú khỉ', en:'the monkey', draw(c){
    c.beginPath(); c.moveTo(520,640); c.bezierCurveTo(700,660,720,500,640,480); c.bezierCurveTo(590,470,590,540,640,540); c.stroke();
    shape(c, ell(320,730,55,30)); shape(c, ell(480,730,55,30));
    shape(c, ell(400,620,130,120));
    shape(c, ell(400,640,75,75));
    shape(c, circ(225,330,62)); shape(c, circ(225,330,34)); shape(c, circ(575,330,62)); shape(c, circ(575,330,34));
    shape(c, circ(400,330,175));
    curve(c,390,158,370,120,340,115); curve(c,405,158,415,115,450,110);
    shape(c, c=>{ c.moveTo(400,270); c.bezierCurveTo(340,200,240,250,275,350); c.bezierCurveTo(240,460,330,495,400,492); c.bezierCurveTo(470,495,560,460,525,350); c.bezierCurveTo(560,250,460,200,400,270); c.closePath(); });
    eyes(c,400,320,55,17);
    dot(c,385,385,7); dot(c,415,385,7);
    smile(c,400,400,60);
    shape(c, circ(300,410,20)); shape(c, circ(500,410,20));
  }},
  {cat:'animal', vi:'gấu trúc', en:'the panda', draw(c){
    shape(c, rrect(620,250,44,520,12)); line(c,620,400,664,400); line(c,620,560,664,560);
    shape(c, ell(700,300,60,22,-0.5)); shape(c, ell(700,470,60,22,0.4));
    shape(c, ell(300,745,65,38)); shape(c, ell(500,745,65,38));
    shape(c, ell(300,750,28,18)); shape(c, ell(500,750,28,18));
    shape(c, ell(400,620,170,140));
    shape(c, ell(400,640,95,90));
    shape(c, ell(250,600,48,95,0.5)); shape(c, ell(590,530,48,95,-0.9));
    shape(c, circ(255,170,62)); shape(c, circ(545,170,62));
    shape(c, circ(400,320,180));
    shape(c, ell(325,310,50,64,0.5)); shape(c, ell(475,310,50,64,-0.5));
    shape(c, circ(330,305,20)); shape(c, circ(470,305,20)); dot(c,333,308,10); dot(c,467,308,10);
    shape(c, ell(400,380,30,19)); line(c,400,399,400,420); arcLine(380,420,20,0,Math.PI)(c); arcLine(420,420,20,0,Math.PI)(c);
    shape(c, circ(290,400,20)); shape(c, circ(510,400,20));
  }},
  {cat:'animal', vi:'chú cáo', en:'the fox', draw(c){
    shape(c, c=>{ c.moveTo(480,720); c.bezierCurveTo(720,760,780,560,680,420); c.bezierCurveTo(640,560,560,620,490,610); c.closePath(); });
    curve(c,640,510,690,540,740,500);
    shape(c, ell(345,760,45,26)); shape(c, ell(455,760,45,26));
    shape(c, ell(400,640,125,125));
    shape(c, ell(400,670,62,82));
    shape(c, poly(200,290, 230,70, 360,200)); shape(c, poly(240,245, 250,140, 318,205));
    shape(c, poly(600,290, 570,70, 440,200)); shape(c, poly(560,245, 550,140, 482,205));
    const face=c=>{ c.moveTo(190,270); c.quadraticCurveTo(400,150,610,270); c.quadraticCurveTo(590,400,400,545); c.quadraticCurveTo(210,400,190,270); c.closePath(); };
    shape(c, face);
    inClip(c, face, ()=>{ curve(c,170,330,300,450,400,430); curve(c,400,430,500,450,630,330); });
    eyes(c,400,320,80,18);
    dot(c,400,500,18);
    line(c,400,515,400,528);
  }},
  {cat:'animal', vi:'bò sữa', en:'the cow', draw(c){
    grass(c,770);
    flower5(c,120,720,22); flower5(c,680,730,20);
    shape(c, c=>{ c.moveTo(285,210); c.quadraticCurveTo(215,140,255,80); c.quadraticCurveTo(280,160,335,180); c.closePath(); });
    shape(c, c=>{ c.moveTo(515,210); c.quadraticCurveTo(585,140,545,80); c.quadraticCurveTo(520,160,465,180); c.closePath(); });
    shape(c, ell(185,320,85,38,0.35)); shape(c, ell(195,322,45,18,0.35));
    shape(c, ell(615,320,85,38,-0.35)); shape(c, ell(605,322,45,18,-0.35));
    const head=ell(400,360,175,205);
    shape(c, head);
    inClip(c, head, ()=>{ shape(c, blob(270,230,70,4,10)); shape(c, blob(560,420,60,5,8)); });
    eyes(c,400,320,70,18);
    shape(c, ell(400,500,150,95));
    shape(c, ell(345,490,18,26)); shape(c, ell(455,490,18,26));
    smile(c,400,510,60);
    shape(c, circ(270,410,20)); shape(c, circ(530,410,20));
  }},
  {cat:'animal', vi:'chú vịt', en:'the duck', draw(c){
    shape(c, c=>{ c.moveTo(600,460); c.quadraticCurveTo(680,400,720,350); c.quadraticCurveTo(720,460,640,520); c.closePath(); });
    shape(c, ell(420,530,240,135));
    shape(c, ell(480,510,120,60,-0.15));
    curve(c,410,520,450,545,500,530); curve(c,440,490,480,515,540,500);
    shape(c, ell(175,345,75,30,0.1));
    line(c,110,345,220,350);
    shape(c, circ(300,320,110));
    curve(c,300,212,280,160,250,155); curve(c,305,212,320,165,350,160);
    shape(c, circ(270,295,22)); dot(c,265,298,11);
    shape(c, circ(330,350,20));
    waves(c,620,25,5);
    cloud(c,620,140,60);
  }}
);
})();
