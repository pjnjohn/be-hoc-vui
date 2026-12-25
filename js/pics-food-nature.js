'use strict';
/* Tranh thêm: food-nature */
(()=>{
// điểm xoay quanh tâm (cx,cy): trả về poly đã xoay góc a
const rotPoly=(cx,cy,a,pts)=>{ const o=[]; for(let i=0;i<pts.length;i+=2){ const x=pts[i], y=pts[i+1]; o.push(cx+x*Math.cos(a)-y*Math.sin(a), cy+x*Math.sin(a)+y*Math.cos(a)); } return poly(...o); };
// cánh hoa nhọn từ gốc (bx,by) tới đỉnh (tx,ty), độ phình w
const petal=(bx,by,tx,ty,w)=>c=>{ const mx=(bx+tx)/2, my=(by+ty)/2, dx=tx-bx, dy=ty-by, L=Math.hypot(dx,dy), px=-dy/L*w, py=dx/L*w;
  c.moveTo(bx,by); c.quadraticCurveTo(mx+px,my+py,tx,ty); c.quadraticCurveTo(mx-px,my-py,bx,by); c.closePath(); };
// vẽ các nét chỉ bên trong một vùng (clip)
const inside=(c,path,fn)=>{ c.save(); c.beginPath(); path(c); c.clip(); fn(); c.restore(); };

PICS.push(
  /* 🍓 đồ ăn */
  {cat:'food', vi:'quả cam', en:'the orange', draw(c){
    shape(c, rect(388,120,24,90));
    shape(c, ell(490,150,85,36,-0.35));
    line(c,420,175,560,125);
    shape(c, circ(400,450,280));
    shape(c, ell(270,330,30,70,0.6));
    shape(c, circ(400,200,14));
    [[300,520],[500,430],[460,600],[350,640],[560,560],[300,420]].forEach(([x,y])=>dot(c,x,y,6));
  }},
  {cat:'food', vi:'chùm nho', en:'the grapes', draw(c){
    shape(c, rect(390,110,22,130));
    shape(c, ell(510,170,100,48,-0.3));
    line(c,425,200,600,140);
    const R=64;
    [[4,270],[3,370],[2,470],[1,570]].forEach(([n,y])=>{ for(let i=0;i<n;i++) shape(c, circ(400+(i-(n-1)/2)*118,y,R)); });
    [[4,270],[3,370],[2,470],[1,570]].forEach(([n,y])=>{ for(let i=0;i<n;i++) shape(c, ell(400+(i-(n-1)/2)*118-22,y-22,10,18,0.6)); });
  }},
  {cat:'food', vi:'quả anh đào', en:'the cherries', draw(c){
    c.save(); c.lineWidth=c.lineWidth*1.6;
    curve(c,290,470,330,300,440,170);
    curve(c,530,490,520,300,440,170);
    c.restore();
    shape(c, ell(530,160,100,42,-0.45));
    line(c,450,190,620,120);
    shape(c, circ(280,570,135));
    shape(c, circ(540,590,135));
    shape(c, ell(225,520,22,45,0.6));
    shape(c, ell(485,540,22,45,0.6));
  }},
  {cat:'food', vi:'quả dứa', en:'the pineapple', draw(c){
    shape(c, poly(360,320, 400,60, 440,320));
    shape(c, poly(330,320, 230,110, 410,300));
    shape(c, poly(470,320, 570,110, 390,300));
    shape(c, poly(320,330, 160,220, 380,320));
    shape(c, poly(480,330, 640,220, 420,320));
    const body=ell(400,520,200,240);
    shape(c, body);
    inside(c, body, ()=>{ for(let k=-6;k<=6;k++){ line(c,400+k*75-300,220,400+k*75+300,820); line(c,400+k*75+300,220,400+k*75-300,820); } });
    c.beginPath(); body(c); c.stroke();
  }},
  {cat:'food', vi:'củ cà rốt', en:'the carrot', draw(c){
    shape(c, ell(330,170,42,115,-0.45));
    shape(c, ell(470,170,42,115,0.45));
    shape(c, ell(400,150,45,125));
    const body=c=>{ c.moveTo(260,290); c.quadraticCurveTo(400,230,540,290); c.quadraticCurveTo(520,520,410,750); c.quadraticCurveTo(290,520,260,290); c.closePath(); };
    shape(c, body);
    [[330,370,390],[420,440,480],[350,520,390],[430,600,460],[390,670,415]].forEach(([x1,y,x2])=>line(c,x1,y,x2,y));
    dot(c,350,335,12); dot(c,450,335,12); smile(c,400,350,32);
  }},
  {cat:'food', vi:'bắp ngô', en:'the corn', draw(c){
    shape(c, rrect(370,680,60,80,14));
    const cob=ell(400,380,140,290);
    shape(c, cob);
    inside(c, cob, ()=>{ for(let x=290;x<=520;x+=56) line(c,x,60,x,700); for(let y=120;y<=680;y+=58) line(c,240,y,560,y); });
    shape(c, c=>{ c.moveTo(400,720); c.bezierCurveTo(230,700,160,520,200,300); c.quadraticCurveTo(300,520,400,720); c.closePath(); });
    shape(c, c=>{ c.moveTo(400,720); c.bezierCurveTo(570,700,640,520,600,300); c.quadraticCurveTo(500,520,400,720); c.closePath(); });
  }},
  {cat:'food', vi:'bánh mì', en:'the Vietnamese sandwich', draw(c){
    [[200,455],[320,460],[440,455],[560,460]].forEach(([x,y])=>shape(c, circ(x,y,40)));
    shape(c, c=>{ c.moveTo(70,380); c.lineTo(730,380); c.lineTo(730,410);
      for(let i=0;i<8;i++){ const x=730-i*82.5; c.quadraticCurveTo(x-41,460,x-82.5,415); } c.closePath(); });
    shape(c, c=>{ c.ellipse(400,385,320,150,0,Math.PI,2*Math.PI); c.closePath(); });
    shape(c, c=>{ c.ellipse(400,470,315,110,0,0,Math.PI); c.closePath(); });
    [[230,300],[340,275],[450,275],[560,300]].forEach(([x,y])=>curve(c,x-35,y+25,x,y-10,x+35,y-35));
  }},
  {cat:'food', vi:'tô phở', en:'the noodle soup', draw(c){
    curve(c,300,230,260,170,300,110); curve(c,400,220,360,160,400,90); curve(c,500,230,460,170,500,110);
    shape(c, rrect(290,630,220,60,20));
    shape(c, c=>{ c.ellipse(400,380,310,280,0,0,Math.PI); c.closePath(); });
    shape(c, ell(400,380,310,85));
    shape(c, ell(400,380,270,62));
    inside(c, ell(400,380,270,62), ()=>{ [355,385,415].forEach(y=>{ c.beginPath(); c.moveTo(130,y); for(let x=130;x<=670;x+=40) c.quadraticCurveTo(x+20,y-14,x+40,y); c.stroke(); }); });
    shape(c, ell(300,370,60,28,-0.1));
    shape(c, ell(470,385,60,28,0.1));
    [[380,350],[560,360],[230,395],[410,410]].forEach(([x,y])=>shape(c, ell(x,y,20,11,0.5)));
    shape(c, rotPoly(560,250,0.6,[-12,-190, 12,-190, 12,190, -12,190]));
    shape(c, rotPoly(610,260,0.75,[-12,-190, 12,-190, 12,190, -12,190]));
    shape(c, ell(250,520,24,48,0.5));
  }},
  {cat:'food', vi:'bánh hamburger', en:'the hamburger', draw(c){
    shape(c, rrect(160,570,480,120,55));
    shape(c, rrect(130,490,540,105,50));
    shape(c, poly(150,470, 650,470, 640,500, 560,570, 500,500, 330,500, 260,570, 170,500));
    shape(c, c=>{ c.moveTo(120,440); c.lineTo(680,440); c.lineTo(680,475);
      for(let i=0;i<8;i++){ const x=680-i*70; c.quadraticCurveTo(x-35,525,x-70,480); } c.closePath(); });
    shape(c, c=>{ c.moveTo(130,460); c.bezierCurveTo(130,160,670,160,670,460); c.closePath(); });
    [[300,300,0.4],[400,260,0],[500,300,-0.4],[350,370,0.2],[460,370,-0.2],[250,390,0.6],[560,390,-0.6]].forEach(([x,y,a])=>shape(c, ell(x,y,9,17,a)));
  }}
);

PICS.push(
  /* 🌳 thiên nhiên */
  {cat:'nature', vi:'hoa hướng dương', en:'the sunflower', draw(c){
    shape(c, rect(385,420,30,320));
    shape(c, ell(300,600,95,38,-0.45));
    shape(c, ell(500,630,95,38,0.45));
    grass(c,720);
    for(let i=0;i<14;i++){ const a=i*Math.PI*2/14; shape(c, ell(400+Math.cos(a)*165,320+Math.sin(a)*165,78,34,a)); }
    shape(c, circ(400,320,115));
    eyes(c,400,300,38); smile(c,400,320,45);
  }},
  {cat:'nature', vi:'hoa tulip', en:'the tulips', draw(c){
    const tulip=(x,y,s,leafDir)=>{
      shape(c, rect(x-12*s,y+120*s,24*s,560-y-120*s+150));
      shape(c, ell(x+leafDir*55*s,y+330*s,30*s,110*s,leafDir*0.4));
      shape(c, c=>{ c.moveTo(x-130*s,y); c.lineTo(x-65*s,y+70*s); c.lineTo(x,y-20*s); c.lineTo(x+65*s,y+70*s); c.lineTo(x+130*s,y);
        c.quadraticCurveTo(x+170*s,y+230*s,x,y+240*s); c.quadraticCurveTo(x-170*s,y+230*s,x-130*s,y); c.closePath(); });
    };
    tulip(180,290,0.75,1);
    tulip(620,290,0.75,-1);
    tulip(400,150,1,1);
    grass(c,700);
  }},
  {cat:'nature', vi:'hoa sen', en:'the lotus', draw(c){
    waves(c,540,26,5);
    shape(c, ell(160,640,120,40));
    shape(c, ell(640,660,120,40));
    line(c,160,640,230,620); line(c,640,660,570,640);
    shape(c, ell(400,560,250,55));
    shape(c, petal(400,530,250,250,80));
    shape(c, petal(400,530,550,250,80));
    shape(c, petal(400,530,400,170,90));
    shape(c, petal(400,535,150,400,70));
    shape(c, petal(400,535,650,400,70));
    shape(c, petal(400,540,290,320,85));
    shape(c, petal(400,540,510,320,85));
    shape(c, petal(400,545,400,330,75));
  }},
  {cat:'nature', vi:'thác nước', en:'the waterfall', draw(c){
    shape(c, circ(680,110,55));
    cloud(c,400,80,55);
    shape(c, rect(250,140,300,500));
    [320,400,480].forEach(x=>{ c.beginPath(); c.moveTo(x,150); for(let y=150;y<620;y+=60) c.quadraticCurveTo(x+18,y+30,x,y+60); c.stroke(); });
    shape(c, poly(0,170, 140,150, 290,160, 310,640, 0,660));
    shape(c, poly(800,190, 660,160, 510,170, 490,640, 800,660));
    shape(c, circ(80,140,60)); shape(c, circ(170,150,50));
    shape(c, circ(720,170,60)); shape(c, circ(630,160,48));
    waves(c,630,22,6);
    [[260,630,45],[330,610,40],[400,625,48],[470,610,40],[540,630,45]].forEach(([x,y,r])=>shape(c, circ(x,y,r)));
    shape(c, ell(140,450,60,40)); shape(c, ell(670,480,55,38));
  }},
  {cat:'nature', vi:'bông tuyết', en:'the snowflake', draw(c){
    for(let k=0;k<6;k++){ const a=k*Math.PI/3;
      shape(c, rotPoly(400,400,a,[-28,0, 28,0, 28,-280, -28,-280]));
    }
    for(let k=0;k<6;k++){ const a=k*Math.PI/3;
      shape(c, rotPoly(400,400,a,[0,-150, 80,-230, 60,-255, 0,-200, -60,-255, -80,-230]));
      shape(c, circ(400+Math.sin(a)*300,400-Math.cos(a)*300,34));
    }
    shape(c, rotPoly(400,400,0,[0,-95, 82,-47, 82,47, 0,95, -82,47, -82,-47]));
    eyes(c,400,390,28,10); smile(c,400,400,30);
  }},
  {cat:'nature', vi:'chiếc lá thu', en:'the autumn leaf', draw(c){
    const R=[0,90, 45,220, 130,170, 115,300, 245,245, 210,365, 320,395, 210,470, 250,550, 120,515, 30,600];
    const P=[]; for(let i=0;i<R.length;i+=2) P.push(400+R[i],R[i+1]);
    for(let i=R.length-4;i>=0;i-=2) P.push(400-R[i],R[i+1]);
    shape(c, rotPoly(400,400,0.2,[-14,200, 14,200, 14,340, -14,340]));
    shape(c, poly(...P));
    [[400,110],[530,185],[645,265],[715,395],[650,550],[270,185],[155,265],[85,395],[150,550]].forEach(([x,y])=>line(c,400,590,x+(400-x)*0.25,y+(590-y)*0.25));
  }},
  {cat:'nature', vi:'cỏ bốn lá', en:'the four-leaf clover', draw(c){
    shape(c, c=>{ c.moveTo(390,380); c.quadraticCurveTo(420,600,520,740); c.lineTo(550,725); c.quadraticCurveTo(450,590,420,380); c.closePath(); });
    for(let k=0;k<4;k++){ c.save(); c.translate(400,370); c.rotate(k*Math.PI/2+Math.PI/4); shape(c, heart(0,-150,140)); c.restore(); }
    shape(c, circ(400,370,26));
    grass(c,740);
  }},
  {cat:'nature', vi:'cây tre', en:'the bamboo', draw(c){
    shape(c, circ(670,130,60));
    [[170,210],[360,90],[560,250]].forEach(([x,top])=>{ for(let y=top;y<720;y+=110) shape(c, rrect(x,y,64,112,16)); });
    [[234,300,-0.5],[234,330,0.3],[170,460,Math.PI+0.5],[424,200,-0.4],[424,235,0.4],[360,420,Math.PI-0.4],[360,450,Math.PI+0.4],[624,360,-0.4],[560,540,Math.PI+0.5],[624,580,0.3]].forEach(([x,y,a])=>{
      shape(c, ell(x+Math.cos(a)*80,y+Math.sin(a)*80,85,24,a));
    });
    grass(c,710);
  }},
  {cat:'nature', vi:'bãi biển', en:'the beach', draw(c){
    shape(c, circ(150,140,70));
    for(let i=0;i<8;i++){ const a=i*Math.PI/4; line(c,150+Math.cos(a)*95,140+Math.sin(a)*95,150+Math.cos(a)*130,140+Math.sin(a)*130); }
    cloud(c,520,130,70);
    waves(c,340,20,6);
    [420,500].forEach(y=>{ c.beginPath(); c.moveTo(60+(y-420),y); for(let x=60+(y-420);x<700;x+=80) c.quadraticCurveTo(x+40,y-16,x+80,y); c.stroke(); });
    shape(c, c=>{ c.moveTo(0,560); c.quadraticCurveTo(400,500,800,580); c.lineTo(800,800); c.lineTo(0,800); c.closePath(); });
    arcLine(540,600,60,Math.PI*1.05,Math.PI*1.95)(c);
    shape(c, poly(470,600, 610,600, 590,730, 490,730));
    shape(c, starP(220,680,70,32));
    shape(c, c=>{ c.moveTo(700,720); c.lineTo(650,650); c.quadraticCurveTo(700,610,750,650); c.closePath(); });
  }}
);
})();
