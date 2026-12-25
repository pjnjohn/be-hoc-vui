'use strict';
/* Tranh công chúa: shoes */
(()=>{
/* ---- local helpers ---- */
const bandC=(x1,y1,a1,b1,a2,b2,x2,y2,w,notch)=>c=>{ const P=[],Q=[]; let ex=0,ey=0,tx=0,ty=0;
  for(let i=0;i<=40;i++){ const t=i/40, u=1-t;
    const x=u*u*u*x1+3*u*u*t*a1+3*u*t*t*a2+t*t*t*x2, y=u*u*u*y1+3*u*u*t*b1+3*u*t*t*b2+t*t*t*y2;
    let dx=3*u*u*(a1-x1)+6*u*t*(a2-a1)+3*t*t*(x2-a2), dy=3*u*u*(b1-y1)+6*u*t*(b2-b1)+3*t*t*(y2-b2); const L=Math.hypot(dx,dy)||1; dx/=L; dy/=L;
    P.push([x-dy*w/2,y+dx*w/2]); Q.push([x+dy*w/2,y-dx*w/2]); ex=x; ey=y; tx=dx; ty=dy; }
  c.moveTo(P[0][0],P[0][1]); P.forEach(p=>c.lineTo(p[0],p[1])); if(notch) c.lineTo(ex-tx*w*0.7,ey-ty*w*0.7); Q.reverse().forEach(p=>c.lineTo(p[0],p[1])); c.closePath(); };
const band=(x1,y1,cx,cy,x2,y2,w,notch)=>bandC(x1,y1,x1+2/3*(cx-x1),y1+2/3*(cy-y1),x2+2/3*(cx-x2),y2+2/3*(cy-y2),x2,y2,w,notch);
const sparkle=(x,y,s)=>c=>{ const k=0.18*s; c.moveTo(x,y-s); c.quadraticCurveTo(x+k,y-k,x+s,y); c.quadraticCurveTo(x+k,y+k,x,y+s); c.quadraticCurveTo(x-k,y+k,x-s,y); c.quadraticCurveTo(x-k,y-k,x,y-s); c.closePath(); };
const gem=(x,y,s)=>poly(x,y-s, x+0.75*s,y, x,y+s, x-0.75*s,y);
const bow=(c,x,y,s)=>{
  shape(c, poly(x-0.15*s,y+0.1*s, x-0.75*s,y+1.15*s, x-0.45*s,y+1.0*s, x-0.3*s,y+1.25*s, x+0.15*s,y+0.2*s));
  shape(c, poly(x+0.15*s,y+0.1*s, x+0.75*s,y+1.15*s, x+0.45*s,y+1.0*s, x+0.3*s,y+1.25*s, x-0.15*s,y+0.2*s));
  shape(c, c=>{ c.moveTo(x,y); c.bezierCurveTo(x-0.5*s,y-0.95*s, x-1.35*s,y-0.75*s, x-1.25*s,y); c.bezierCurveTo(x-1.35*s,y+0.75*s, x-0.5*s,y+0.8*s, x,y); c.closePath(); });
  shape(c, c=>{ c.moveTo(x,y); c.bezierCurveTo(x+0.5*s,y-0.95*s, x+1.35*s,y-0.75*s, x+1.25*s,y); c.bezierCurveTo(x+1.35*s,y+0.75*s, x+0.5*s,y+0.8*s, x,y); c.closePath(); });
  shape(c, ell(x,y,0.32*s,0.36*s));
};
const dash=(c,f)=>{ c.save(); c.setLineDash([16,16]); c.lineWidth=6; c.beginPath(); f(c); c.stroke(); c.restore(); };
const tr=(c,x,y,s,r,f)=>{ c.save(); c.translate(x,y); if(r) c.rotate(r); c.scale(s,s); const lw=c.lineWidth; c.lineWidth=lw/s; f(c); c.restore(); };
/* high heel in 800-space, pointing right */
const heelShoe=(c,deco)=>{
  shape(c, c=>{ c.moveTo(172,500); c.lineTo(272,550); c.bezierCurveTo(240,590,228,640,240,694); c.lineTo(208,696); c.bezierCurveTo(206,620,196,560,172,500); c.closePath(); });
  shape(c, rrect(198,686,50,28,10));
  shape(c, c=>{ c.moveTo(180,348); c.bezierCurveTo(150,390,150,470,180,528); c.bezierCurveTo(290,556,400,616,486,640); c.lineTo(650,644); c.bezierCurveTo(726,646,752,616,728,590); c.bezierCurveTo(700,548,610,512,520,494); c.bezierCurveTo(420,455,260,360,180,348); c.closePath(); });
  shape(c, c=>{ c.moveTo(180,348); c.bezierCurveTo(260,360,420,455,520,494); c.bezierCurveTo(420,500,260,450,180,348); c.closePath(); });
  deco(c);
};
const rainBoot=(c,dots)=>{
  shape(c, rrect(-8,-22,412,48,22));
  shape(c, c=>{ c.moveTo(12,-420); c.lineTo(200,-420); c.lineTo(205,-185); c.quadraticCurveTo(212,-128,300,-120); c.quadraticCurveTo(396,-110,394,-34); c.quadraticCurveTo(392,0,358,0); c.lineTo(28,0); c.quadraticCurveTo(0,0,2,-30); c.closePath(); });
  dots.forEach(([x,y])=>shape(c, circ(x,y,22)));
  shape(c, rrect(-4,-460,220,66,24));
};

PICS.push(
  {cat:'shoes', vi:'giày cao gót nơ hồng', en:'the bow high heel', draw(c){
    heelShoe(c, c=>{
      bow(c,548,478,50);
      shape(c, heart(350,545,26)); shape(c, gem(650,606,20)); shape(c, circ(430,585,14)); shape(c, circ(270,500,14));
      dash(c, c=>{ c.moveTo(196,520); c.bezierCurveTo(300,550,400,600,486,622); c.lineTo(640,626); });
    });
    shape(c, sparkle(150,170,48)); shape(c, sparkle(650,200,40)); shape(c, heart(400,180,34));
  }},
  {cat:'shoes', vi:'đôi giày múa ba lê', en:'the ballet flats', draw(c){
    shape(c, bandC(225,520, 110,560, 210,680, 115,765, 36, true)); shape(c, bandC(575,520, 690,560, 590,680, 685,765, 36, true));
    shape(c, band(345,540, 350,660, 392,705, 36)); shape(c, band(455,540, 450,660, 408,705, 36));
    const flat=c=>{
      shape(c, c=>{ c.moveTo(0,-255); c.bezierCurveTo(115,-255,112,-60,100,60); c.bezierCurveTo(92,190,72,245,0,245); c.bezierCurveTo(-72,245,-92,190,-100,60); c.bezierCurveTo(-112,-60,-115,-255,0,-255); c.closePath(); });
      shape(c, c=>{ c.moveTo(0,-55); c.bezierCurveTo(66,-55,72,50,68,110); c.bezierCurveTo(64,180,40,205,0,205); c.bezierCurveTo(-40,205,-64,180,-68,110); c.bezierCurveTo(-72,50,-66,-55,0,-55); c.closePath(); });
      bow(c,0,-78,30);
    };
    tr(c,280,370,1,-0.12,flat); tr(c,520,370,1,0.12,flat);
    bow(c,400,705,46);
  }},
  {cat:'shoes', vi:'giày quai tim', en:'the mary jane shoe', draw(c){
    shape(c, rrect(176,590,96,62,12));
    shape(c, c=>{ c.moveTo(150,560); c.lineTo(150,598); c.quadraticCurveTo(150,622,176,622); c.lineTo(660,622); c.bezierCurveTo(735,622,765,590,752,548); c.lineTo(150,560); c.closePath(); });
    shape(c, band(318,500, 380,250, 452,452, 36));
    shape(c, c=>{ c.moveTo(165,430); c.bezierCurveTo(140,480,140,560,160,598); c.lineTo(660,598); c.bezierCurveTo(740,598,760,540,730,500); c.bezierCurveTo(700,462,600,440,520,446); c.bezierCurveTo(400,420,250,405,165,430); c.closePath(); });
    shape(c, c=>{ c.moveTo(165,430); c.bezierCurveTo(250,405,400,420,520,446); c.bezierCurveTo(420,500,250,490,165,430); c.closePath(); });
    shape(c, heart(318,492,30));
    flower5(c,620,520,22); shape(c, circ(250,540,15)); shape(c, circ(420,540,15)); shape(c, circ(335,560,15)); shape(c, circ(505,545,15));
    shape(c, sparkle(150,250,46)); shape(c, sparkle(650,260,40)); shape(c, heart(540,190,30));
  }},
  {cat:'shoes', vi:'đôi bốt lấp lánh', en:'the sparkly boot', draw(c){
    shape(c, rrect(232,600,95,90,12));
    shape(c, rrect(220,588,492,52,24));
    shape(c, c=>{ c.moveTo(232,170); c.quadraticCurveTo(212,400,236,612); c.lineTo(660,612); c.quadraticCurveTo(722,606,702,545); c.quadraticCurveTo(682,478,562,470); c.quadraticCurveTo(468,460,452,400); c.lineTo(442,170); c.closePath(); });
    shape(c, rrect(205,110,265,90,42));
    shape(c, starP(337,320,62,27)); shape(c, gem(290,460,30)); shape(c, gem(385,460,30)); shape(c, heart(600,540,26));
    shape(c, sparkle(600,180,50)); shape(c, sparkle(120,400,36)); shape(c, starP(660,370,32,14));
  }},
  {cat:'shoes', vi:'đôi dép hoa', en:'the flower sandals', draw(c){
    const sandal=c=>{
      shape(c, c=>{ c.moveTo(0,-270); c.bezierCurveTo(82,-270,114,-200,110,-110); c.bezierCurveTo(105,-20,80,40,82,120); c.bezierCurveTo(84,220,60,265,0,265); c.bezierCurveTo(-60,265,-84,220,-82,120); c.bezierCurveTo(-80,40,-105,-20,-110,-110); c.bezierCurveTo(-114,-200,-82,-270,0,-270); c.closePath(); });
      shape(c, rrect(-19,-150,38,300,16));
      shape(c, rrect(-126,-178,252,54,27));
      shape(c, rrect(-100,124,200,46,23));
      flower5(c,0,-151,30); flower5(c,0,147,20);
    };
    tr(c,285,405,1,-0.08,sandal); tr(c,515,405,1,0.08,sandal);
  }},
  {cat:'shoes', vi:'dép lê trái tim', en:'the heart slippers', draw(c){
    const slip=c=>{
      shape(c, ell(0,0,118,278));
      shape(c, ell(0,110,78,130));
      shape(c, c=>{ c.moveTo(-117,-30); c.bezierCurveTo(-122,-180,-80,-276,0,-276); c.bezierCurveTo(80,-276,122,-180,117,-30); c.quadraticCurveTo(0,30,-117,-30); c.closePath(); });
      shape(c, heart(0,-140,58));
    };
    tr(c,272,400,1,-0.06,slip); tr(c,528,400,1,0.06,slip);
  }},
  {cat:'shoes', vi:'dép con thỏ', en:'the bunny slipper', draw(c){
    shape(c, c=>{ c.moveTo(120,600); c.lineTo(120,630); c.quadraticCurveTo(120,656,148,656); c.lineTo(670,656); c.bezierCurveTo(740,656,770,620,760,580); c.lineTo(120,600); c.closePath(); });
    shape(c, c=>{ c.moveTo(150,470); c.bezierCurveTo(115,520,115,600,150,628); c.lineTo(660,628); c.bezierCurveTo(750,628,775,540,720,490); c.bezierCurveTo(660,440,540,450,470,470); c.bezierCurveTo(360,445,230,440,150,470); c.closePath(); });
    shape(c, c=>{ c.moveTo(150,470); c.bezierCurveTo(230,440,360,445,470,470); c.bezierCurveTo(380,515,230,515,150,470); c.closePath(); });
    dash(c, c=>{ c.moveTo(150,600); c.lineTo(640,600); });
    shape(c, ell(530,250,44,120,-0.18)); shape(c, ell(650,250,44,120,0.18));
    shape(c, ell(533,262,20,84,-0.18)); shape(c, ell(647,262,20,84,0.18));
    shape(c, circ(590,440,110));
    bow(c,590,330,30);
    eyes(c,590,430,42,13); shape(c, heart(590,468,16));
    shape(c, circ(522,478,20)); shape(c, circ(658,478,20));
    curve(c,570,500,590,520,610,500);
    shape(c, heart(260,560,26)); shape(c, heart(380,560,26));
    shape(c, sparkle(170,250,48)); shape(c, heart(330,170,30)); shape(c, sparkle(760,160,30));
  }},
  {cat:'shoes', vi:'đôi ủng đi mưa', en:'the rain boots', draw(c){
    shape(c, ell(420,712,330,48));
    tr(c,290,670,1.0,0,c=>rainBoot(c,[[60,-340],[150,-270],[70,-190],[160,-110],[270,-60]]));
    tr(c,180,700,1.0,0,c=>rainBoot(c,[[60,-340],[150,-270],[70,-190],[160,-110],[270,-60]]));
    cloud(c,600,140,90); shape(c, drop(560,290,26)); shape(c, drop(660,300,26)); shape(c, drop(720,250,22));
  }},
  {cat:'shoes', vi:'giày trên gối nhung', en:'the shoe on a cushion', draw(c){
    [[110,690],[690,690]].forEach(([x,y])=>{ shape(c, c=>{ c.moveTo(x-20,y+12); c.lineTo(x+20,y+12); c.lineTo(x+34,y+86); c.quadraticCurveTo(x,y+100,x-34,y+86); c.closePath(); }); shape(c, circ(x,y,24)); });
    shape(c, c=>{ c.moveTo(130,530); c.quadraticCurveTo(400,490,670,530); c.quadraticCurveTo(650,610,690,690); c.quadraticCurveTo(400,730,110,690); c.quadraticCurveTo(150,610,130,530); c.closePath(); });
    shape(c, circ(130,530,22)); shape(c, circ(670,530,22));
    shape(c, gem(400,625,32)); shape(c, heart(260,625,24)); shape(c, heart(540,625,24));
    tr(c,95,20,0.75,0,c=>heelShoe(c, c=>{ bow(c,548,478,48); shape(c, heart(350,545,26)); }));
    shape(c, sparkle(140,180,46)); shape(c, sparkle(680,200,40)); shape(c, starP(430,110,34,14));
  }},
  {cat:'shoes', vi:'túi trái tim', en:'the heart purse', draw(c){
    shape(c, band(275,300, 400,30, 525,300, 36));
    shape(c, heart(400,450,240));
    shape(c, heart(400,520,90));
    bow(c,400,345,40);
    shape(c, gem(250,450,26)); shape(c, gem(550,450,26)); shape(c, circ(400,650,18));
    shape(c, sparkle(120,180,40)); shape(c, sparkle(690,170,36));
  }},
  {cat:'shoes', vi:'túi tròn dây xích', en:'the round chain purse', draw(c){
    for(let i=0;i<=12;i++){ const a=Math.PI+i/12*Math.PI, x=400+190*Math.cos(a), y=430+320*Math.sin(a);
      const r=Math.atan2(320*Math.cos(a), -190*Math.sin(a)); shape(c, ell(x,y,27,18,r)); }
    shape(c, circ(400,500,210));
    shape(c, circ(400,500,176));
    shape(c, c=>{ c.arc(400,500,210,Math.PI+0.3,-0.3); c.quadraticCurveTo(400,610,199.4,437.9); c.closePath(); });
    shape(c, heart(400,525,30));
    flower5(c,400,620,32);
    shape(c, gem(285,580,24)); shape(c, gem(515,580,24));
  }},
  {cat:'shoes', vi:'ba lô tai thỏ', en:'the bunny backpack', draw(c){
    shape(c, band(250,300, 130,470, 240,660, 36)); shape(c, band(550,300, 670,470, 560,660, 36));
    shape(c, ell(320,170,50,120,-0.2)); shape(c, ell(480,170,50,120,0.2));
    shape(c, ell(322,180,24,84,-0.2)); shape(c, ell(478,180,24,84,0.2));
    shape(c, rrect(200,230,400,490,110));
    eyes(c,400,350,60,13); shape(c, heart(400,388,16));
    shape(c, circ(310,395,22)); shape(c, circ(490,395,22));
    shape(c, rrect(260,470,280,200,50));
    shape(c, c=>{ c.moveTo(260,540); c.lineTo(260,520); c.quadraticCurveTo(260,470,310,470); c.lineTo(490,470); c.quadraticCurveTo(540,470,540,520); c.lineTo(540,540); c.quadraticCurveTo(400,580,260,540); c.closePath(); });
    shape(c, heart(400,610,32));
    bow(c,455,245,30);
  }},
  {cat:'shoes', vi:'ví cầm tay nơ to', en:'the bow clutch', draw(c){
    shape(c, rrect(110,270,580,380,50));
    shape(c, c=>{ c.moveTo(160,270); c.lineTo(640,270); c.quadraticCurveTo(690,270,690,320); c.quadraticCurveTo(560,480,400,520); c.quadraticCurveTo(240,480,110,320); c.quadraticCurveTo(110,270,160,270); c.closePath(); });
    bow(c,400,510,85);
    shape(c, gem(190,580,26)); shape(c, gem(610,580,26)); shape(c, heart(200,340,24)); shape(c, heart(600,340,24));
    shape(c, sparkle(140,160,40)); shape(c, sparkle(660,160,40)); shape(c, starP(400,170,34,14));
  }},
  {cat:'shoes', vi:'giỏ xách hoa', en:'the flower basket bag', draw(c){
    shape(c, band(240,380, 400,20, 560,380, 40));
    const body=c=>{ c.moveTo(170,380); c.lineTo(630,380); c.lineTo(582,690); c.quadraticCurveTo(576,722,545,722); c.lineTo(255,722); c.quadraticCurveTo(224,722,218,690); c.closePath(); };
    shape(c, body);
    c.save(); c.beginPath(); body(c); c.clip();
    [490,560,630].forEach(y=>line(c,100,y,700,y));
    [[420,490,0],[490,560,35],[560,630,0],[630,730,35]].forEach(([y1,y2,o])=>{ for(let x=150+o;x<680;x+=70) line(c,x,y1,x,y2); });
    c.restore();
    shape(c, rrect(150,352,500,68,32));
    shape(c, ell(195,330,46,22,-0.5)); shape(c, ell(605,330,46,22,0.5)); shape(c, ell(330,300,44,20,-0.7)); shape(c, ell(470,300,44,20,0.7));
    flower5(c,265,360,32); flower5(c,535,360,32); flower5(c,400,335,40);
  }}
);
})();
