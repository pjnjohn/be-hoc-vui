'use strict';
/* Tranh công chúa: beauty */
(()=>{
const PI=Math.PI;
// nơ nhỏ: 2 cánh, 2 đuôi, nút giữa
const bow=(c,x,y,s)=>{
  shape(c, poly(x,y+0.15*s, x-0.8*s,y+1.2*s, x-0.5*s,y+1.05*s, x-0.35*s,y+1.35*s));
  shape(c, poly(x,y+0.15*s, x+0.8*s,y+1.2*s, x+0.5*s,y+1.05*s, x+0.35*s,y+1.35*s));
  [-1,1].forEach(k=>shape(c, cc=>{ cc.moveTo(x,y); cc.bezierCurveTo(x+k*0.6*s,y-0.95*s, x+k*1.6*s,y-0.75*s, x+k*1.5*s,y); cc.bezierCurveTo(x+k*1.6*s,y+0.75*s, x+k*0.6*s,y+0.95*s, x,y); cc.closePath(); }));
  shape(c, rrect(x-0.3*s,y-0.36*s,0.6*s,0.72*s,0.22*s));
};
const dots=(c,pts,r)=>pts.forEach(([x,y])=>shape(c, circ(x,y,r)));
const bz=(a,b,cc,d,t)=>(1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*cc+t**3*d;
// điểm trên nửa trái/phải của trái tim heart(x,y,s)
const heartPt=(x,y,s,t,k)=>[x+k*bz(0,-1.5*s,-0.7*s,0,t), bz(y+s,y-0.1*s,y-1.25*s,y-0.45*s,t)];
const spark=(c,x,y,R)=>shape(c, starP(x,y,R,R*0.45));

PICS.push(
  {cat:'beauty', vi:'nơ cài tóc to', en:'the big hair bow', draw(c){
    [-1,1].forEach(k=>{ const X=x=>400+k*(x-400);
      shape(c, cc=>{ cc.moveTo(X(380),420); cc.quadraticCurveTo(X(300),550,X(215),690); cc.lineTo(X(275),672); cc.lineTo(X(300),735); cc.quadraticCurveTo(X(360),600,X(425),440); cc.closePath(); });
    });
    [-1,1].forEach(k=>{ const X=x=>400+k*(x-400);
      shape(c, cc=>{ cc.moveTo(400,400); cc.bezierCurveTo(X(280),160, X(70),190, X(95),400); cc.bezierCurveTo(X(70),610, X(280),640, 400,400); cc.closePath(); });
      shape(c, cc=>{ cc.moveTo(400,400); cc.bezierCurveTo(X(320),300, X(210),300, X(205),400); cc.bezierCurveTo(X(210),500, X(320),500, 400,400); cc.closePath(); });
      dots(c, [[X(145),400],[X(165),305],[X(165),495],[X(240),262],[X(240),538]], 18);
      shape(c, heart(X(282),405,30));
    });
    shape(c, rrect(345,340,110,120,36)); shape(c, heart(400,405,30));
    spark(c,150,150,40); spark(c,650,150,40); shape(c, heart(150,720,30)); shape(c, heart(650,720,30));
  }},
  {cat:'beauty', vi:'bộ kẹp tóc xinh', en:'the hair clips', draw(c){
    shape(c, rrect(90,232,300,48,24)); shape(c, rrect(410,232,300,48,24)); shape(c, rrect(200,556,400,56,28));
    shape(c, heart(240,265,105)); shape(c, heart(240,268,55)); shape(c, circ(240,250,15));
    shape(c, starP(560,265,112,55)); shape(c, circ(560,272,34));
    flower5(c,400,584,82); shape(c, circ(400,584,24));
    shape(c, heart(110,520,28)); shape(c, heart(690,520,28)); spark(c,130,720,34); spark(c,670,720,34); spark(c,400,130,32);
    dots(c, [[240,700],[560,700]], 22);
  }},
  {cat:'beauty', vi:'lược và bàn chải tóc', en:'the hairbrush and comb', draw(c){
    c.save(); c.translate(270,300); c.rotate(-0.22);
    shape(c, rrect(-32,110,64,310,32)); shape(c, heart(0,320,24)); shape(c, circ(0,385,14));
    shape(c, ell(0,0,128,150)); shape(c, ell(0,0,96,118));
    for(let y=-90;y<=90;y+=30) for(let x=-75;x<=75;x+=30) if((x/80)**2+(y/104)**2<1) dot(c,x,y,6);
    c.restore();
    c.save(); c.translate(590,410); c.rotate(0.22);
    for(let y=-235;y<=215;y+=45) shape(c, rrect(-100,y,135,27,12));
    shape(c, rrect(10,-265,84,530,36));
    [-170,0,170].forEach(y=>shape(c, heart(52,y,24)));
    dots(c, [[52,-85],[52,85]], 13);
    c.restore();
    spark(c,620,110,34); shape(c, heart(130,640,30)); spark(c,700,730,28); spark(c,480,720,26);
  }},
  {cat:'beauty', vi:'chiếc quạt xếp', en:'the folding fan', draw(c){
    const cx=400, cy=560, R=320, r1=100, n=8, a0=PI+0.15, da=(PI-0.3)/n;
    const P=(r,a)=>[cx+r*Math.cos(a), cy+r*Math.sin(a)];
    shape(c, cc=>{ cc.moveTo(cx,cy); cc.arc(cx,cy,r1+6,a0,a0+n*da); cc.closePath(); });
    for(let i=0;i<n;i++){ const a=a0+i*da, b=a+da, m=a+da/2;
      shape(c, cc=>{ cc.moveTo(...P(r1,a)); cc.lineTo(...P(R,a)); cc.quadraticCurveTo(...P(R+55,m), ...P(R,b)); cc.lineTo(...P(r1,b)); cc.arc(cx,cy,r1,b,a,true); cc.closePath(); });
      const [hx,hy]=P(245,m); shape(c, heart(hx,hy,24));
      const [dx,dy]=P(165,m); shape(c, circ(dx,dy,14));
    }
    shape(c, cc=>{ cc.moveTo(386,600); cc.lineTo(414,600); cc.lineTo(440,740); cc.quadraticCurveTo(400,760,360,740); cc.closePath(); });
    shape(c, circ(400,600,18));
    shape(c, circ(cx,cy,34));
    spark(c,120,640,32); spark(c,680,640,32); shape(c, heart(150,150,28)); shape(c, heart(650,150,28));
  }},
  {cat:'beauty', vi:'chiếc dù ren', en:'the lace parasol', draw(c){
    shape(c, rrect(387,380,26,320,13));
    shape(c, cc=>{ cc.arc(345,700,68,0,PI,false); cc.lineTo(303,700); cc.arc(345,700,42,PI,0,true); cc.closePath(); });
    shape(c, cc=>{ cc.moveTo(120,390); cc.lineTo(120,470); for(let i=0;i<10;i++){ const x=120+i*56; cc.quadraticCurveTo(x+28,525,x+56,470); } cc.lineTo(680,390); cc.closePath(); });
    for(let i=0;i<10;i++) shape(c, circ(148+i*56,470,12));
    shape(c, cc=>{ cc.moveTo(130,400); cc.bezierCurveTo(130,200,260,125,400,125); cc.bezierCurveTo(540,125,670,200,670,400); for(let i=0;i<6;i++){ const x=670-i*90; cc.quadraticCurveTo(x-45,440,x-90,400); } cc.closePath(); });
    [[220,250],[310,215],[490,215],[580,250]].forEach(([x,y])=>curve(c,400,128,x+(400-x)*0.25,y,x,400));
    line(c,400,128,400,400);
    [[175,330],[265,320],[355,310],[445,310],[535,320],[625,330]].forEach(([x,y],i)=>i%2?shape(c, circ(x,y,16)):shape(c, heart(x,y,20)));
    shape(c, circ(400,105,22));
    bow(c,400,545,42);
    spark(c,140,170,32); spark(c,660,170,32); shape(c, heart(600,680,30));
  }},
  {cat:'beauty', vi:'lọ nước hoa', en:'the perfume bottle', draw(c){
    shape(c, rect(355,260,90,80));
    shape(c, heart(400,170,92)); shape(c, heart(400,175,48));
    shape(c, rrect(320,235,160,44,18));
    shape(c, ell(400,525,215,200));
    shape(c, ell(400,540,125,110)); shape(c, heart(400,540,56));
    [180,218,322,0,40,80,100,140].forEach(d=>{ const a=d*PI/180; shape(c, circ(400+172*Math.cos(a),525+160*Math.sin(a),17)); });
    bow(c,400,305,40);
    spark(c,150,200,36); spark(c,650,200,36); shape(c, heart(130,660,28)); shape(c, heart(670,660,28));
  }},
  {cat:'beauty', vi:'bàn trang điểm', en:'the vanity table', draw(c){
    [-1,1].forEach(k=>{ const X=x=>400+k*(x-400);
      shape(c, cc=>{ cc.moveTo(X(178),600); cc.lineTo(X(222),600); cc.quadraticCurveTo(X(208),690,X(232),730); cc.lineTo(X(186),735); cc.quadraticCurveTo(X(166),680,X(178),600); cc.closePath(); });
      shape(c, ell(X(205),740,34,14));
    });
    shape(c, cc=>{ cc.moveTo(150,515); cc.lineTo(650,515); cc.lineTo(650,630); for(let i=0;i<5;i++){ const x=650-i*100; cc.quadraticCurveTo(x-50,680,x-100,630); } cc.closePath(); });
    shape(c, rrect(180,540,200,76,16)); shape(c, rrect(420,540,200,76,16));
    shape(c, heart(280,580,20)); shape(c, heart(520,580,20));
    shape(c, ell(400,270,155,188)); shape(c, ell(400,270,112,145));
    for(let i=0;i<10;i++){ const a=PI*0.3+i*PI*1.4/9+PI/2; if(i===0||i===9) continue; shape(c, circ(400+133*Math.cos(a+PI),270+166*Math.sin(a+PI),13)); }
    shape(c, ell(345,205,14,38,0.5)); shape(c, ell(375,255,10,20,0.5));
    shape(c, heart(400,92,46));
    shape(c, rrect(330,438,140,50,18));
    shape(c, rrect(115,478,570,46,22));
    shape(c, rrect(180,400,70,80,26)); shape(c, rect(200,382,30,22)); flower5(c,215,335,24);
    shape(c, rect(577,385,26,30)); shape(c, ell(590,440,46,40)); shape(c, heart(590,370,24)); shape(c, heart(590,442,18));
  }},
  {cat:'beauty', vi:'hộp nhạc múa ba lê', en:'the ballerina music box', draw(c){
    shape(c, rrect(195,95,410,330,30)); shape(c, rrect(232,132,336,270,20));
    shape(c, poly(160,470, 215,415, 585,415, 640,470));
    shape(c, rect(640,568,40,26)); shape(c, ell(705,581,26,44));
    shape(c, rrect(160,465,480,240,18));
    shape(c, circ(200,722,22)); shape(c, circ(600,722,22));
    shape(c, rrect(160,465,480,240,18));
    shape(c, rrect(198,500,404,170,20)); shape(c, heart(400,588,58));
    flower5(c,270,585,24); flower5(c,530,585,24);
    shape(c, ell(400,428,60,17));
    shape(c, rrect(376,330,22,100,10)); shape(c, rrect(402,330,22,100,10));
    curve(c,384,255,300,190,400,150); curve(c,416,255,500,190,400,150);
    shape(c, poly(375,252, 425,252, 437,318, 363,318));
    shape(c, cc=>{ for(let i=0;i<=28;i++){ const a=i/28*PI*2, r=i%2?90:118, x=400+Math.cos(a)*r, y=330+Math.sin(a)*r*0.26; i?cc.lineTo(x,y):cc.moveTo(x,y); } cc.closePath(); });
    shape(c, circ(400,180,16));
    shape(c, circ(400,220,36));
    eyes(c,400,222,13,6); smile(c,400,230,13);
    [[100,250],[700,250]].forEach(([x,y])=>{ line(c,x+16,y,x+16,y-80); line(c,x+16,y-80,x+42,y-60); shape(c, ell(x,y,22,16,-0.4)); });
    spark(c,110,420,30); spark(c,700,420,30);
  }},
  {cat:'beauty', vi:'lọ sơn móng tay', en:'the nail polish', draw(c){
    [-1,1].forEach(k=>{ const X=x=>400+k*(x-400);
      shape(c, rrect(X(185)-38,448,76,40,10));
      shape(c, rrect(X(185)-30,295,60,165,24));
      shape(c, rrect(X(185)-90,480,180,220,55));
    });
    shape(c, rrect(355,455,90,42,10));
    shape(c, rrect(366,240,68,225,26));
    shape(c, ell(400,600,113,108));
    shape(c, heart(185,590,48)); dots(c, [[140,520],[230,520],[140,660],[230,660]], 14);
    flower5(c,400,600,36);
    spark(c,615,590,60); dots(c, [[570,520],[660,520],[570,660],[660,660]], 14);
    shape(c, drop(160,200,34)); shape(c, drop(640,200,34)); spark(c,400,150,34);
    shape(c, ell(400,740,300,22));
  }},
  {cat:'beauty', vi:'cài tóc hoa', en:'the flower headband', draw(c){
    const cx=400, cy=520, R=292, r=252, rm=272, w=40, a1=PI-0.35, a2=2*PI+0.35;
    shape(c, cc=>{ cc.arc(cx,cy,R,a1,a2); cc.arc(cx+rm*Math.cos(a2),cy+rm*Math.sin(a2),w/2,a2,a2+PI); cc.arc(cx,cy,r,a2,a1,true); cc.arc(cx+rm*Math.cos(a1),cy+rm*Math.sin(a1),w/2,a1+PI,a1+2*PI); cc.closePath(); });
    const at=(deg,rr=rm)=>{ const a=deg*PI/180; return [cx+rr*Math.cos(a), cy+rr*Math.sin(a)]; };
    [-73,-107,-40,-140,-10,-170].forEach(d=>{ const [x,y]=at(d,300); shape(c, ell(x,y,40,20,d*PI/180+PI/2)); });
    [[-90,52],[-55,40],[-125,40],[-25,30],[-155,30]].forEach(([d,s])=>{ const [x,y]=at(d); flower5(c,x,y,s); });
    shape(c, heart(400,480,58)); spark(c,300,600,30); spark(c,500,600,30); spark(c,400,640,24);
  }},
  {cat:'beauty', vi:'mũ rộng vành', en:'the sun hat', draw(c){
    shape(c, cc=>{ for(let i=0;i<=240;i++){ const t=i/240*PI*2, d=10*Math.sin(28*t); const x=400+Math.cos(t)*(345+d), y=520+Math.sin(t)*(150+d*0.5); i?cc.lineTo(x,y):cc.moveTo(x,y); } cc.closePath(); });
    shape(c, ell(400,520,260,100));
    const C=[230,225,575,570], Y=[515,190,190,515];
    shape(c, cc=>{ cc.moveTo(230,515); cc.bezierCurveTo(225,190,575,190,570,515); cc.quadraticCurveTo(400,585,230,515); cc.closePath(); });
    const t0=0.12, bx=bz(...C,t0), by=bz(...Y,t0);
    shape(c, cc=>{ cc.moveTo(bx,by); cc.quadraticCurveTo(400,by+62,800-bx,by); cc.lineTo(570,515); cc.quadraticCurveTo(400,585,230,515); cc.closePath(); });
    dots(c, [[320,345],[400,310],[480,345],[363,395],[437,395]], 17);
    flower5(c,300,480,30); flower5(c,368,500,20); shape(c, ell(250,505,30,15,0.3));
    bow(c,505,495,46);
    dots(c, [[130,560],[670,560],[245,620],[555,620]], 16);
    spark(c,130,170,36); spark(c,670,170,36); shape(c, heart(400,720,28));
  }},
  {cat:'beauty', vi:'kính râm trái tim', en:'the heart sunglasses', draw(c){
    shape(c, rrect(36,328,110,34,17)); shape(c, rrect(654,328,110,34,17));
    shape(c, cc=>{ cc.moveTo(345,365); cc.quadraticCurveTo(400,320,455,365); cc.lineTo(455,400); cc.quadraticCurveTo(400,360,345,400); cc.closePath(); });
    [230,570].forEach(x=>{
      shape(c, heart(x,430,165)); shape(c, heart(x,442,112));
      [0.2,0.45,0.72].forEach(t=>[-1,1].forEach(k=>{ const [px,py]=heartPt(x,436,140,t,k); shape(c, circ(px,py,13)); }));
      shape(c, ell(x-48,420,13,30,0.5)); shape(c, circ(x-25,385,10));
    });
    bow(c,400,345,36);
    spark(c,400,170,40); shape(c, heart(190,175,30)); shape(c, heart(610,175,30));
    spark(c,150,690,30); spark(c,650,690,30); flower5(c,400,680,30);
  }},
  {cat:'beauty', vi:'thỏi son xinh', en:'the lipstick', draw(c){
    shape(c, cc=>{ cc.moveTo(345,330); cc.lineTo(345,240); cc.lineTo(428,165); cc.quadraticCurveTo(455,145,455,178); cc.lineTo(455,330); cc.closePath(); });
    shape(c, rrect(330,315,140,115,12));
    shape(c, rrect(295,418,210,50,18));
    shape(c, rrect(310,460,180,275,28));
    shape(c, heart(400,595,50)); dots(c, [[350,505],[450,505],[350,690],[450,690]], 17);
    shape(c, rrect(560,430,120,250,34)); shape(c, rrect(552,640,136,44,16)); spark(c,620,530,42);
    shape(c, cc=>{ cc.moveTo(105,580); cc.lineTo(265,580); cc.lineTo(265,665); cc.quadraticCurveTo(185,712,105,665); cc.closePath(); });
    shape(c, ell(185,580,82,30)); shape(c, heart(185,650,24));
    spark(c,170,250,38); shape(c, heart(620,250,34)); dots(c, [[230,400],[560,360]], 15);
  }},
  {cat:'beauty', vi:'hộp quà phụ kiện', en:'the gift of accessories', draw(c){
    c.save(); c.translate(410,300); c.rotate(0.2);
    shape(c, rrect(-17,40,34,140,14)); shape(c, circ(0,-40,85)); shape(c, circ(0,-40,60)); shape(c, heart(0,-38,26));
    c.restore();
    line(c,590,330,590,420); shape(c, ell(620,390,30,14,-0.5));
    flower5(c,590,290,40);
    bow(c,230,330,58);
    shape(c, rrect(150,410,500,70,16));
    shape(c, rrect(178,478,444,262,14));
    shape(c, rect(372,410,56,330)); shape(c, rect(178,590,444,54));
    [[275,535],[525,535],[275,692],[525,692]].forEach(([x,y])=>shape(c, heart(x,y,28)));
    dots(c, [[205,445],[260,445],[315,445],[485,445],[540,445],[595,445]], 13);
    bow(c,400,610,52);
    spark(c,130,170,34); spark(c,680,170,34);
  }}
);
})();
