'use strict';
/* Tranh thêm: dino */
(()=>{
// vẽ một hình mẫu (thiết kế quanh tâm 400,400) tại (ox,oy), phóng s, lật ngang khi f=-1
const at=(c,ox,oy,s,f,fn)=>{ c.save(); c.translate(ox,oy); c.scale(s*f,s); c.translate(-400,-400); c.lineWidth=c.lineWidth/s; fn(); c.restore(); };
// khủng long bạo chúa dễ thương, quay phải, chân chạm đất ở y≈755
const rex=c=>{
  shape(c, c=>{ c.moveTo(300,470); c.quadraticCurveTo(150,560,60,690); c.quadraticCurveTo(220,650,340,590); c.closePath(); });
  shape(c, rrect(420,580,75,140,25)); shape(c, ell(465,725,55,24));
  shape(c, ell(480,350,80,120,0.35));
  shape(c, ell(380,480,165,150,-0.35));
  shape(c, ell(430,520,70,100,-0.35));
  shape(c, rrect(290,560,80,170,25)); shape(c, ell(335,732,60,25));
  shape(c, rrect(410,150,290,190,80));
  dot(c,560,220,16); dot(c,665,205,6);
  curve(c,520,280,610,330,690,275);
  shape(c, ell(545,445,40,17,0.6));
  shape(c, circ(300,400,22)); shape(c, circ(250,470,16)); shape(c, circ(340,340,14));
};
// khủng long cổ dài, quay trái, chân chạm đất ở y≈740
const sau=c=>{
  shape(c, c=>{ c.moveTo(600,470); c.quadraticCurveTo(720,520,790,650); c.quadraticCurveTo(680,600,600,590); c.closePath(); });
  shape(c, rrect(290,580,70,160,25)); shape(c, rrect(560,580,70,150,25));
  shape(c, ell(440,520,210,140));
  shape(c, c=>{ c.moveTo(260,490); c.quadraticCurveTo(170,320,215,170); c.lineTo(305,170); c.quadraticCurveTo(275,330,350,450); c.closePath(); });
  shape(c, ell(255,150,92,58));
  shape(c, rrect(350,600,70,140,25)); shape(c, rrect(500,600,70,140,25));
  dot(c,232,130,12); arcLine(230,150,38,0.2*Math.PI,0.75*Math.PI)(c);
  [[420,470,30],[520,500,26],[600,560,18],[470,560,20]].forEach(([x,y,r])=>shape(c, circ(x,y,r)));
};
const zz=(c,x,y,s)=>{ c.beginPath(); c.moveTo(x,y); c.lineTo(x+s,y); c.lineTo(x,y+s); c.lineTo(x+s,y+s); c.stroke(); };

PICS.push(
  {cat:'dino', vi:'khủng long bạo chúa', en:'the T-rex', draw(c){
    grass(c,740);
    shape(c, circ(150,140,60)); for(let i=0;i<8;i++){ const a=i*Math.PI/4; line(c,150+Math.cos(a)*80,140+Math.sin(a)*80,150+Math.cos(a)*110,140+Math.sin(a)*110); }
    at(c,410,390,1,1,()=>rex(c));
    flower5(c,640,700,22);
  }},
  {cat:'dino', vi:'khủng long ba sừng', en:'the triceratops', draw(c){
    grass(c,740);
    shape(c, poly(640,450, 790,540, 650,570));
    shape(c, rrect(440,560,65,160,25)); shape(c, rrect(620,550,65,165,25));
    shape(c, ell(480,480,210,130));
    shape(c, blob(280,380,135,9,12));
    shape(c, ell(230,455,110,85));
    shape(c, poly(185,400, 140,275, 230,385)); shape(c, poly(270,385, 285,265, 315,405));
    shape(c, poly(128,440, 85,375, 160,418));
    dot(c,215,440,13); smile(c,185,470,38);
    shape(c, rrect(350,580,70,150,25)); shape(c, rrect(540,590,70,140,25));
    [[480,430,28],[570,470,22],[420,510,18],[640,500,16]].forEach(([x,y,r])=>shape(c, circ(x,y,r)));
  }},
  {cat:'dino', vi:'khủng long bay', en:'the pterodactyl', draw(c){
    cloud(c,150,640,90); cloud(c,640,680,80); cloud(c,660,150,60);
    shape(c, c=>{ c.moveTo(380,370); c.quadraticCurveTo(220,250,50,290); c.quadraticCurveTo(150,380,140,480); c.quadraticCurveTo(260,430,390,470); c.closePath(); });
    shape(c, c=>{ c.moveTo(420,370); c.quadraticCurveTo(580,250,750,290); c.quadraticCurveTo(650,380,660,480); c.quadraticCurveTo(540,430,410,470); c.closePath(); });
    line(c,380,520,360,580); line(c,420,520,440,580);
    shape(c, ell(400,430,65,110));
    shape(c, poly(375,250, 250,190, 390,215));
    shape(c, poly(440,265, 610,300, 440,320));
    shape(c, circ(400,285,70));
    dot(c,415,270,13); smile(c,400,290,40);
    shape(c, ell(400,460,35,55));
  }},
  {cat:'dino', vi:'khủng long bọc giáp', en:'the ankylosaurus', draw(c){
    grass(c,740);
    shape(c, poly(600,520, 720,470, 735,505, 620,570));
    shape(c, ell(745,480,48,38));
    shape(c, rrect(250,560,70,170,25)); shape(c, rrect(530,560,70,170,25));
    shape(c, c=>{ c.moveTo(180,580); c.bezierCurveTo(180,280,640,280,640,580); c.quadraticCurveTo(410,620,180,580); c.closePath(); });
    [[410,400],[310,450],[510,450],[260,530],[370,520],[450,520],[560,530]].forEach(([x,y])=>shape(c, circ(x,y,30)));
    shape(c, ell(150,560,82,60));
    dot(c,130,540,12); smile(c,120,555,30);
    shape(c, rrect(310,590,70,140,25)); shape(c, rrect(470,590,70,140,25));
  }},
  {cat:'dino', vi:'khủng long con nở', en:'the hatching baby dinosaur', draw(c){
    shape(c, ell(400,700,320,60));
    shape(c, ell(400,340,145,125));
    shape(c, c=>{ c.moveTo(210,440); for(let i=1;i<=8;i++) c.lineTo(210+i*47.5, i%2?395:440);
      c.bezierCurveTo(620,620,520,710,400,710); c.bezierCurveTo(280,710,180,620,210,440); c.closePath(); });
    shape(c, c=>{ c.moveTo(295,265); c.bezierCurveTo(300,140,500,140,505,265); [[480,235],[455,265],[430,235],[400,265],[370,235],[345,265],[320,235]].forEach(([x,y])=>c.lineTo(x,y)); c.closePath(); });
    eyes(c,400,320,55,16); smile(c,400,340,45);
    shape(c, circ(310,370,18)); shape(c, circ(490,370,18));
    shape(c, ell(250,420,45,26,-0.4)); shape(c, ell(550,420,45,26,0.4));
    shape(c, circ(330,560,28)); shape(c, circ(470,610,32)); shape(c, circ(440,510,18));
    shape(c, poly(120,690, 160,630, 200,690)); shape(c, poly(600,690, 650,640, 690,690));
  }},
  {cat:'dino', vi:'mẹ con khủng long', en:'the mother and baby dinosaur', draw(c){
    grass(c,700);
    at(c,400,410,0.8,-1,()=>sau(c));
    at(c,620,565,0.4,1,()=>sau(c));
    shape(c, heart(620,330,32));
    shape(c, circ(130,120,50));
  }},
  {cat:'dino', vi:'khủng long và núi lửa', en:'the dinosaur and the volcano', draw(c){
    shape(c, circ(560,90,40)); shape(c, circ(630,60,30)); shape(c, circ(500,60,28));
    shape(c, c=>{ c.moveTo(360,740); c.lineTo(510,300); c.lineTo(650,300); c.lineTo(790,740); c.closePath(); });
    shape(c, c=>{ c.moveTo(505,300); c.lineTo(655,300); c.lineTo(640,350); c.quadraticCurveTo(625,420,605,360); c.quadraticCurveTo(580,460,555,360); c.quadraticCurveTo(535,410,520,350); c.closePath(); });
    shape(c, drop(560,200,30)); shape(c, drop(620,230,22)); shape(c, drop(500,240,20));
    grass(c,740);
    at(c,230,520,0.5,-1,()=>sau(c));
    shape(c, ell(420,720,40,22)); shape(c, ell(720,720,30,18));
  }},
  {cat:'dino', vi:'khủng long bơi', en:'the swimming plesiosaur', draw(c){
    shape(c, circ(670,120,60));
    waves(c,350,25,5);
    shape(c, poly(630,500, 770,520, 640,560));
    shape(c, ell(600,600,80,30,-0.5));
    shape(c, ell(450,520,200,95));
    shape(c, c=>{ c.moveTo(290,480); c.quadraticCurveTo(210,300,250,170); c.lineTo(330,170); c.quadraticCurveTo(300,320,380,450); c.closePath(); });
    shape(c, ell(275,160,85,52));
    dot(c,250,145,12); arcLine(240,160,36,0.2*Math.PI,0.75*Math.PI)(c);
    shape(c, ell(380,600,85,30,0.5));
    [[470,480,26],[560,520,20],[400,530,18]].forEach(([x,y,r])=>shape(c, circ(x,y,r)));
    shape(c, ell(160,650,45,25)); shape(c, poly(200,650, 240,625, 240,675)); dot(c,145,645,6);
    shape(c, circ(120,520,18)); shape(c, circ(150,470,12)); shape(c, circ(700,660,16));
  }},
  {cat:'dino', vi:'khủng long mỏ vịt', en:'the parasaurolophus', draw(c){
    grass(c,750);
    shape(c, c=>{ c.moveTo(580,410); c.quadraticCurveTo(700,380,790,330); c.quadraticCurveTo(740,470,600,540); c.closePath(); });
    shape(c, rrect(510,540,75,180,25)); shape(c, ell(555,725,55,22));
    shape(c, ell(320,370,60,110,-0.5));
    shape(c, ell(450,470,180,125,0.2));
    shape(c, rrect(390,540,75,180,25)); shape(c, ell(420,728,60,24));
    shape(c, ell(345,195,120,30,-0.45));
    shape(c, ell(150,305,60,32));
    shape(c, ell(245,280,95,65,-0.1));
    dot(c,250,262,13); curve(c,110,315,150,335,200,320);
    shape(c, ell(320,480,38,15,0.7));
    [[470,420,28],[560,470,20],[420,500,18]].forEach(([x,y,r])=>shape(c, circ(x,y,r)));
  }},
  {cat:'dino', vi:'khủng long vây lưng', en:'the spinosaurus', draw(c){
    grass(c,740);
    shape(c, c=>{ c.moveTo(250,450); c.bezierCurveTo(260,130,630,130,650,450); c.closePath(); });
    line(c,330,420,320,250); line(c,410,410,410,205); line(c,490,410,500,210); line(c,570,420,585,270);
    shape(c, c=>{ c.moveTo(620,440); c.quadraticCurveTo(760,460,790,580); c.quadraticCurveTo(700,520,620,530); c.closePath(); });
    shape(c, rrect(540,530,70,190,25));
    shape(c, ell(440,480,210,110));
    shape(c, rrect(60,405,170,55,27));
    shape(c, ell(215,400,80,62));
    dot(c,215,385,13); dot(c,80,420,6); curve(c,95,445,160,465,235,440);
    shape(c, rrect(330,540,70,190,25));
    shape(c, ell(300,520,40,16,0.8));
    [[460,450,26],[550,480,20],[390,500,18]].forEach(([x,y,r])=>shape(c, circ(x,y,r)));
  }},
  {cat:'dino', vi:'dấu chân khủng long', en:'the dinosaur footprints', draw(c){
    const foot=(x,y,s,r)=>{ c.save(); c.translate(x,y); c.rotate(r); c.scale(s,s); c.lineWidth=9/s;
      shape(c, ell(0,40,58,62)); shape(c, ell(-62,-45,24,58,-0.5)); shape(c, ell(0,-75,26,62)); shape(c, ell(62,-45,24,58,0.5)); c.restore(); };
    foot(250,640,0.95,-0.2); foot(520,500,0.9,0.15); foot(280,330,0.85,-0.2); foot(540,160,0.8,0.15);
    [[110,170],[690,330],[120,470],[700,640],[410,740],[660,760]].forEach(([x,y])=>shape(c, circ(x,y,14)));
    shape(c, ell(700,90,40,25)); shape(c, ell(100,720,50,28));
  }},
  {cat:'dino', vi:'hoá thạch khủng long', en:'the dinosaur fossil', draw(c){
    shape(c, rrect(50,130,700,560,60));
    [[110,190],[690,640],[700,200],[120,640]].forEach(([x,y])=>shape(c, circ(x,y,16)));
    [[300,345],[350,335],[400,330],[450,330],[500,335],[550,345],[600,360],[645,385],[685,420]].forEach(([x,y])=>shape(c, circ(x,y,22)));
    [350,400,450,500,550].forEach(x=>shape(c, ell(x,430,14,62)));
    [[370,480],[560,490]].forEach(([x,y])=>{ shape(c, circ(x-12,y,16)); shape(c, circ(x+12,y,16)); shape(c, circ(x-12,y+150,16)); shape(c, circ(x+12,y+150,16)); shape(c, rect(x-12,y,24,150)); });
    shape(c, ell(195,330,100,65));
    shape(c, circ(190,310,22));
    c.beginPath(); c.moveTo(110,350); [[130,375],[150,350],[170,375],[190,350],[210,375],[230,350]].forEach(([x,y])=>c.lineTo(x,y)); c.stroke();
  }},
  {cat:'dino', vi:'khủng long ăn lá', en:'the dinosaur eating leaves', draw(c){
    grass(c,730);
    shape(c, rrect(115,330,70,410,20));
    shape(c, blob(160,220,140,7,16));
    [[100,180],[210,160],[150,270],[240,260]].forEach(([x,y])=>shape(c, ell(x,y,26,14,0.5)));
    at(c,480,450,0.85,1,()=>sau(c));
    shape(c, ell(280,255,28,14,-0.4));
  }},
  {cat:'dino', vi:'khủng long sinh nhật', en:'the birthday dinosaur', draw(c){
    grass(c,750);
    [[120,140,55],[230,110,50]].forEach(([x,y,r],i)=>{ curve(c,x,y+r,x+(i?20:-20),y+r+120,x,y+r+230); shape(c, ell(x,y,r,r*1.15)); shape(c, poly(x-10,y+r*1.15+12, x,y+r*1.15-2, x+10,y+r*1.15+12)); });
    at(c,330,395,0.85,1,()=>{ rex(c); shape(c, poly(500,165, 570,15, 640,165)); line(c,520,120,600,95); line(c,545,70,590,60); shape(c, circ(570,15,22)); });
    shape(c, ell(655,715,120,24));
    shape(c, rrect(565,560,180,150,20)); curve(c,565,610,655,650,745,610);
    shape(c, rect(645,490,20,70)); shape(c, drop(655,462,20));
  }},
  {cat:'dino', vi:'khủng long ngủ', en:'the sleeping dinosaur', draw(c){
    shape(c, circ(640,140,70)); shape(c, starP(120,110,35,15)); shape(c, starP(420,90,28,12)); shape(c, starP(740,330,26,11));
    grass(c,700);
    [[320,450],[400,435],[480,440],[560,460]].forEach(([x,y])=>shape(c, poly(x-35,y+40, x,y-30, x+35,y+40)));
    shape(c, c=>{ c.moveTo(610,560); c.quadraticCurveTo(760,600,700,700); c.quadraticCurveTo(620,740,470,710); c.quadraticCurveTo(640,690,600,600); c.closePath(); });
    shape(c, ell(440,580,220,120));
    shape(c, ell(200,620,105,72));
    arcLine(195,595,20,0.1*Math.PI,0.9*Math.PI)(c); smile(c,160,620,35);
    shape(c, ell(320,690,55,25)); shape(c, ell(470,700,55,25));
    [[440,540,26],[530,580,20],[360,600,18]].forEach(([x,y,r])=>shape(c, circ(x,y,r)));
    zz(c,250,440,40); zz(c,300,350,55); zz(c,370,240,70);
  }},
  {cat:'dino', vi:'khủng long đọc sách', en:'the dinosaur reading a book', draw(c){
    grass(c,750);
    shape(c, rrect(590,680,170,45,10)); shape(c, rrect(610,635,140,45,10)); shape(c, rrect(625,590,120,45,10));
    at(c,370,390,0.9,1,()=>{ rex(c);
      shape(c, circ(560,220,36)); dot(c,560,220,14); line(c,524,215,470,200);
      shape(c, poly(430,450, 540,480, 540,620, 430,590)); shape(c, poly(540,480, 650,450, 650,590, 540,620));
      [500,530,560].forEach((y,i)=>{ line(c,450,y-30+i*5,520,y-10+i*5); line(c,560,y-10+i*5,630,y-30+i*5); });
    });
  }},
  {cat:'dino', vi:'khủng long trượt ván', en:'the dinosaur on a skateboard', draw(c){
    line(c,40,520,140,520); line(c,20,580,120,580); line(c,50,640,130,640);
    at(c,420,360,0.8,1,()=>rex(c));
    shape(c, c=>{ c.moveTo(150,650); c.lineTo(650,650); c.quadraticCurveTo(690,650,700,620); c.lineTo(700,665); c.quadraticCurveTo(690,685,650,685); c.lineTo(150,685); c.quadraticCurveTo(110,685,100,665); c.lineTo(100,620); c.quadraticCurveTo(110,650,150,650); c.closePath(); });
    shape(c, circ(230,725,30)); shape(c, circ(570,725,30));
    line(c,30,765,770,765);
    shape(c, circ(130,130,55));
  }}
);
})();
