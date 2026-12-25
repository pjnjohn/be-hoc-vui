'use strict';
/* Tranh thêm: vehicle-toy */
(()=>{
const wheel=(c,x,y,r)=>{ shape(c, circ(x,y,r)); shape(c, circ(x,y,r*0.36)); };
// vẽ nét bên trong một hình (cắt gọn theo viền)
const inside=(c,path,fn)=>{ c.save(); c.beginPath(); path(c); c.clip(); fn(); c.restore(); };
const cube=(c,x,y,s)=>{ const d=s*0.35;
  shape(c, poly(x,y, x+d,y-d, x+s+d,y-d, x+s,y));
  shape(c, poly(x+s,y, x+s+d,y-d, x+s+d,y+s-d, x+s,y+s));
  shape(c, rect(x,y,s,s)); };
// trăng khuyết: hình tròn (x,y,r) bị khoét bởi hình tròn lệch (dx,dy) bán kính r2
const crescent=(x,y,r,dx,dy,r2)=>c=>{ const d=Math.hypot(dx,dy), a=(r*r-r2*r2+d*d)/(2*d), base=Math.atan2(dy,dx), t=Math.acos(a/r);
  const ang=s=>Math.atan2(y+r*Math.sin(base+s*t)-(y+dy), x+r*Math.cos(base+s*t)-(x+dx));
  c.arc(x,y,r,base+t,base-t+Math.PI*2,false); c.arc(x+dx,y+dy,r2,ang(-1),ang(1),true); c.closePath(); };
PICS.push(
  /* 🚗 xe cộ */
  {cat:'vehicle', vi:'xe cứu hoả', en:'the fire truck', draw(c){
    shape(c, rrect(570,215,70,50,14));
    shape(c, rect(150,340,24,30)); shape(c, rect(430,340,24,30));
    shape(c, rect(100,296,400,46)); for(let x=150;x<500;x+=50) line(c,x,296,x+0,342);
    shape(c, rrect(80,360,440,210,20));
    shape(c, rrect(505,255,210,315,30));
    shape(c, rrect(535,290,150,110,14));
    shape(c, circ(200,455,55)); shape(c, circ(200,455,20));
    shape(c, rrect(310,400,170,120,14)); line(c,395,400,395,520);
    shape(c, circ(690,470,16)); shape(c, rrect(690,520,45,40,10));
    wheel(c,220,580,64); wheel(c,610,580,64);
    line(c,40,650,760,650);
  }},
  {cat:'vehicle', vi:'xe cảnh sát', en:'the police car', draw(c){
    shape(c, rrect(335,232,130,46,16)); line(c,400,232,400,278);
    shape(c, poly(210,410, 285,280, 520,280, 610,410));
    shape(c, poly(250,405, 305,300, 390,300, 390,405));
    shape(c, poly(410,405, 410,300, 505,300, 565,405));
    shape(c, rrect(90,400,620,160,50));
    line(c,90,455,710,455); line(c,90,495,710,495);
    shape(c, starP(400,475,34,15));
    shape(c, ell(690,425,14,18)); shape(c, rrect(70,425,30,22,8));
    wheel(c,230,565,62); wheel(c,570,565,62);
    line(c,40,635,760,635);
  }},
  {cat:'vehicle', vi:'xe cứu thương', en:'the ambulance', draw(c){
    shape(c, rrect(275,195,70,50,14));
    shape(c, rrect(80,240,470,330,30));
    shape(c, poly(275,300, 345,300, 345,355, 400,355, 400,425, 345,425, 345,480, 275,480, 275,425, 220,425, 220,355, 275,355));
    shape(c, c=>{ c.moveTo(530,300); c.lineTo(630,300); c.quadraticCurveTo(650,300,665,320); c.lineTo(720,420); c.lineTo(720,570); c.lineTo(530,570); c.closePath(); });
    shape(c, poly(560,330, 620,330, 685,425, 560,425));
    shape(c, circ(695,480,15)); line(c,560,450,600,450);
    wheel(c,200,580,62); wheel(c,610,580,62);
    line(c,40,650,760,650);
  }},
  {cat:'vehicle', vi:'máy cày', en:'the tractor', draw(c){
    shape(c, rrect(600,240,28,150,10)); shape(c, ell(614,232,26,12));
    shape(c, rrect(150,160,290,44,18));
    shape(c, rrect(180,190,230,300,20));
    shape(c, rrect(215,225,160,140,14));
    shape(c, rrect(390,360,310,150,26));
    for(let x=640;x<=670;x+=30) line(c,x,375,x,495);
    shape(c, circ(270,530,140)); shape(c, circ(270,530,85)); shape(c, circ(270,530,32));
    wheel(c,610,585,85);
    line(c,30,675,770,675);
  }},
  {cat:'vehicle', vi:'máy xúc', en:'the excavator', draw(c){
    shape(c, poly(420,430, 465,455, 650,235, 605,195));
    shape(c, poly(600,215, 650,195, 725,440, 680,455));
    shape(c, poly(645,440, 760,425, 745,540, 640,500));
    for(let x=652;x<745;x+=30) shape(c, poly(x,505+(x-650)*0.35, x+22,512+(x-650)*0.35, x+10,545+(x-650)*0.3));
    shape(c, circ(628,207,20)); shape(c, circ(700,450,16));
    shape(c, rrect(110,395,370,150,20));
    shape(c, rrect(140,240,180,175,20));
    shape(c, rrect(165,265,130,105,12));
    shape(c, rect(380,330,24,70));
    shape(c, rrect(90,545,430,110,55));
    [155,305,455].forEach(x=>{ shape(c, circ(x,600,32)); dot(c,x,600,9); });
    line(c,30,665,770,665);
  }},
  {cat:'vehicle', vi:'xe máy', en:'the motorbike', draw(c){
    shape(c, poly(575,575, 605,575, 585,250, 555,250));
    shape(c, c=>{ c.moveTo(110,540); c.quadraticCurveTo(110,400,260,395); c.lineTo(400,395); c.quadraticCurveTo(430,395,430,430); c.lineTo(430,540); c.closePath(); });
    shape(c, rrect(400,480,150,50,16));
    shape(c, poly(470,520, 535,265, 600,265, 615,500, 560,525));
    shape(c, rrect(150,350,240,55,27));
    shape(c, rrect(500,225,150,30,15));
    shape(c, circ(570,320,24));
    shape(c, rrect(70,460,50,30,10));
    wheel(c,220,575,85); wheel(c,600,575,85);
    line(c,30,665,770,665);
  }},
  {cat:'vehicle', vi:'xích lô', en:'the cyclo', draw(c){
    shape(c, c=>{ c.moveTo(385,360); c.quadraticCurveTo(390,165,150,175); c.lineTo(140,230); c.quadraticCurveTo(320,225,325,360); c.closePath(); });
    shape(c, poly(380,470, 395,505, 620,600, 630,570));
    shape(c, poly(540,590, 565,590, 560,350, 535,350));
    shape(c, poly(380,375, 395,395, 470,330, 455,312));
    shape(c, rrect(100,330,280,190,40));
    shape(c, rrect(130,360,220,60,20));
    shape(c, rrect(490,325,120,34,17));
    shape(c, circ(480,560,26)); line(c,480,560,505,610); shape(c, rrect(490,605,40,16,6));
    shape(c, circ(210,600,80)); shape(c, circ(210,600,22)); line(c,210,520,210,578); line(c,210,622,210,680); line(c,130,600,188,600); line(c,232,600,290,600);
    shape(c, circ(630,590,90)); shape(c, circ(630,590,24)); line(c,630,500,630,566); line(c,630,614,630,680); line(c,540,590,606,590); line(c,654,590,720,590);
    line(c,30,690,770,690);
  }},
  {cat:'vehicle', vi:'tàu thuỷ', en:'the ship', draw(c){
    cloud(c,600,110,55);
    shape(c, poly(430,170, 510,170, 500,270, 440,270)); line(c,434,210,506,210);
    shape(c, rect(290,260,230,90));
    [320,390,460].forEach(x=>shape(c, rrect(x,280,45,45,10)));
    shape(c, rect(200,345,400,105));
    [230,330,430,520].forEach(x=>shape(c, rrect(x,370,60,55,12)));
    shape(c, poly(70,445, 730,445, 640,610, 160,610));
    [220,320,420,520].forEach(x=>shape(c, circ(x,520,24)));
    line(c,110,480,690,480);
    waves(c,600,22,6);
  }},
  {cat:'vehicle', vi:'xe đua', en:'the race car', draw(c){
    shape(c, rect(112,380,22,70));
    shape(c, rrect(60,345,120,38,10));
    shape(c, circ(430,345,48)); shape(c, c=>{ c.moveTo(430,325); c.lineTo(478,325); c.quadraticCurveTo(482,355,465,362); c.lineTo(430,362); c.closePath(); });
    shape(c, c=>{ c.moveTo(80,530); c.lineTo(110,440); c.lineTo(330,425); c.lineTo(370,375); c.lineTo(490,375); c.lineTo(530,425); c.lineTo(700,450); c.quadraticCurveTo(745,470,735,530); c.closePath(); });
    line(c,95,485,720,485);
    shape(c, circ(270,480,36)); line(c,270,460,270,500); line(c,270,460,260,468);
    wheel(c,210,545,72); wheel(c,610,545,72);
    line(c,30,625,770,625);
    line(c,20,420,70,420); line(c,10,470,60,470);
  }},
  {cat:'vehicle', vi:'cáp treo', en:'the cable car', draw(c){
    shape(c, poly(0,800, 0,600, 170,420, 340,640, 540,460, 800,690, 800,800));
    cloud(c,140,230,55);
    line(c,0,140,800,80);
    shape(c, rect(392,120,16,130));
    shape(c, rrect(345,90,110,42,18)); dot(c,375,111,8); dot(c,425,111,8);
    shape(c, rrect(220,240,360,330,40));
    shape(c, rrect(250,280,135,135,16)); shape(c, rrect(415,280,135,135,16));
    line(c,220,450,580,450);
  }},

  /* 🧸 đồ chơi & nhà */
  {cat:'toy', vi:'ngựa bập bênh', en:'the rocking horse', draw(c){
    shape(c, ell(185,420,32,80,0.5));
    shape(c, ell(535,300,40,120,0.33));
    shape(c, rect(250,450,42,220)); shape(c, rect(500,450,42,220));
    shape(c, ell(390,420,190,85));
    shape(c, poly(500,395, 555,225, 625,250, 590,420));
    shape(c, poly(560,205, 572,135, 612,190));
    shape(c, ell(635,245,95,52,0.35));
    dot(c,620,222,11); dot(c,690,268,7);
    shape(c, c=>{ c.moveTo(310,345); c.quadraticCurveTo(390,300,470,345); c.quadraticCurveTo(390,395,310,345); c.closePath(); });
    shape(c, c=>{ c.moveTo(90,590); c.quadraticCurveTo(400,770,710,590); c.lineTo(715,628); c.quadraticCurveTo(400,815,85,628); c.closePath(); });
  }},
  {cat:'toy', vi:'con quay', en:'the spinning top', draw(c){
    shape(c, ell(400,705,140,22));
    shape(c, rrect(372,120,56,140,18));
    const top=c=>{ c.moveTo(400,690); c.lineTo(165,410); c.quadraticCurveTo(150,250,400,240); c.quadraticCurveTo(650,250,635,410); c.closePath(); };
    shape(c, top);
    inside(c, top, ()=>{ c.beginPath(); c.moveTo(120,390); for(let i=1;i<=12;i++) c.lineTo(120+i*48, i%2?350:390); c.stroke();
      c.beginPath(); c.moveTo(120,470); for(let i=1;i<=12;i++) c.lineTo(120+i*48, i%2?430:470); c.stroke(); });
    curve(c,120,560,90,620,140,670); curve(c,680,560,710,620,660,670);
  }},
  {cat:'toy', vi:'khối xếp hình', en:'the building blocks', draw(c){
    cube(c,110,440,210); cube(c,410,440,210);
    cube(c,255,230,210);
    shape(c, starP(215,545,70,30));
    shape(c, heart(515,540,60));
    shape(c, circ(360,335,62));
  }},
  {cat:'toy', vi:'vịt cao su', en:'the rubber duck', draw(c){
    shape(c, poly(170,470, 120,370, 250,430));
    shape(c, ell(400,520,255,135));
    shape(c, c=>{ c.moveTo(270,480); c.quadraticCurveTo(380,440,460,520); c.quadraticCurveTo(360,600,270,480); c.closePath(); });
    shape(c, circ(520,315,115));
    shape(c, c=>{ c.moveTo(605,300); c.quadraticCurveTo(700,285,715,335); c.quadraticCurveTo(690,385,600,365); c.closePath(); });
    line(c,610,335,700,335);
    dot(c,545,280,15);
    waves(c,615,22,6);
  }},
  {cat:'toy', vi:'yo-yo', en:'the yo-yo', draw(c){
    line(c,400,115,400,470);
    shape(c, circ(400,90,28)); shape(c, circ(400,90,12));
    shape(c, circ(400,470,215));
    shape(c, circ(400,470,165));
    shape(c, starP(400,470,125,58));
    shape(c, circ(400,470,32));
    curve(c,120,340,90,470,120,600); curve(c,680,340,710,470,680,600);
  }},
  {cat:'toy', vi:'đàn xylophone', en:'the xylophone', draw(c){
    shape(c, poly(100,263, 700,351, 700,377, 100,289));
    shape(c, poly(100,571, 700,483, 700,509, 100,597));
    for(let i=0;i<7;i++){ const h=360-i*140/6, x=130+i*80; shape(c, rrect(x,430-h/2,60,h,14)); dot(c,x+30,430-h/2+30,7); dot(c,x+30,430+h/2-30,7); }
    shape(c, poly(160,760, 172,776, 340,672, 328,656)); shape(c, circ(348,652,30));
    shape(c, poly(640,760, 628,776, 460,672, 472,656)); shape(c, circ(452,652,30));
  }},
  {cat:'toy', vi:'cái giường', en:'the bed', draw(c){
    shape(c, starP(560,140,50,22)); shape(c, starP(680,230,28,12));
    shape(c, crescent(300,170,62,30,-25,55));
    shape(c, rrect(90,240,100,440,40));
    shape(c, rrect(640,380,90,300,30));
    shape(c, rrect(170,430,480,100,20));
    shape(c, rect(170,530,480,50));
    shape(c, ell(275,415,80,40));
    shape(c, rrect(370,405,290,195,26));
    shape(c, heart(515,500,32));
  }},
  {cat:'toy', vi:'đèn bàn', en:'the table lamp', draw(c){
    shape(c, rect(385,380,30,230));
    shape(c, rrect(240,590,320,62,30));
    shape(c, poly(260,170, 540,170, 640,400, 160,400));
    [300,400,500].forEach(x=>shape(c, circ(x,290,24)));
    line(c,525,400,525,470); shape(c, circ(525,485,14));
    line(c,190,440,150,490); line(c,610,440,650,490); line(c,300,450,280,510);
    line(c,60,652,740,652);
  }},
  {cat:'toy', vi:'đồng hồ báo thức', en:'the alarm clock', draw(c){
    shape(c, poly(250,600, 205,700, 255,700, 300,630));
    shape(c, poly(550,600, 595,700, 545,700, 500,630));
    shape(c, rect(390,150,20,60)); shape(c, rrect(350,130,100,30,12));
    shape(c, circ(235,210,68)); shape(c, circ(565,210,68));
    shape(c, circ(400,440,230));
    shape(c, circ(400,440,180));
    [[400,300],[540,440],[400,580],[260,440]].forEach(([x,y])=>dot(c,x,y,12));
    line(c,400,440,400,335); line(c,400,440,485,485); dot(c,400,440,16);
  }},
  {cat:'toy', vi:'cái ba lô', en:'the backpack', draw(c){
    shape(c, rrect(320,120,160,110,50)); shape(c, rrect(355,150,90,70,30));
    shape(c, rrect(190,190,420,510,90));
    shape(c, c=>{ c.moveTo(186,290); c.quadraticCurveTo(400,240,614,290); c.lineTo(614,360); c.quadraticCurveTo(400,420,186,360); c.closePath(); });
    shape(c, rrect(372,355,56,62,10));
    shape(c, rrect(260,470,280,190,40));
    line(c,260,530,540,530);
    shape(c, circ(400,595,26));
  }}
);
})();
