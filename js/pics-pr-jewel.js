'use strict';
/* Tranh công chúa: jewel */
(()=>{
// ---- trợ giúp cục bộ ----
const inside=(c,p,fn)=>{ c.save(); c.beginPath(); p(c); c.clip(); fn(); c.restore(); };
// viên kim cương giác cắt (đỉnh phẳng, đáy nhọn)
const brill=(c,x,top,w,h)=>{
  const yG=top+0.3*h, bot=top+h, T=k=>x+k*w;
  const out=poly(x-0.5*w,top, x+0.5*w,top, x+w,yG, x,bot, x-w,yG);
  shape(c,out); line(c,x-w,yG,x+w,yG);
  inside(c,out,()=>{
    if(w>=150){
      c.beginPath(); c.moveTo(T(-.5),top); c.lineTo(T(-.33),yG); c.lineTo(T(-.17),top); c.lineTo(T(0),yG); c.lineTo(T(.17),top); c.lineTo(T(.33),yG); c.lineTo(T(.5),top); c.stroke();
      const my=yG+0.5*(bot-yG);
      c.beginPath(); c.moveTo(T(-.33),yG); c.lineTo(x,my); c.lineTo(T(.33),yG); c.stroke();
      line(c,x,my,x,bot); line(c,T(-.75),yG,x,bot); line(c,T(.75),yG,x,bot);
    } else {
      c.beginPath(); c.moveTo(T(-.5),top); c.lineTo(x,yG); c.lineTo(T(.5),top); c.stroke();
      line(c,T(-.4),yG,x,bot); line(c,T(.4),yG,x,bot);
    }
  });
};
// đá oval có giác
const ovalGem=(c,x,y,rx,ry,k=0.5,n=8)=>{
  const out=ell(x,y,rx,ry); shape(c,out);
  inside(c,out,()=>{ for(let i=0;i<n;i++){ const a=i*Math.PI*2/n+Math.PI/n; line(c,x,y,x+Math.cos(a)*rx*1.2,y+Math.sin(a)*ry*1.2); } });
  shape(c, ell(x,y,rx*k,ry*k));
};
// đá hình thoi
const rhomb=(c,x,y,w,h,inner=true)=>{
  shape(c, poly(x,y-h, x+w,y, x,y+h, x-w,y));
  if(inner){ const k=0.42; shape(c, poly(x,y-h*k, x+w*k,y, x,y+h*k, x-w*k,y));
    line(c,x,y-h,x,y-h*k); line(c,x,y+h,x,y+h*k); line(c,x-w,y,x-w*k,y); line(c,x+w,y,x+w*k,y); }
  else if(inner===false) line(c,x-w,y,x+w,y);
};
// ngôi sao lấp lánh 4 cánh
const sparkle=(c,x,y,s)=>{ const q=0.3*s; shape(c, poly(x,y-s, x+q,y-q, x+s,y, x+q,y+q, x,y+s, x-q,y+q, x-s,y, x-q,y-q)); };
// điểm trên đường cong bậc 2
const qpt=(x0,y0,cx,cy,x1,y1,t)=>[(1-t)*(1-t)*x0+2*(1-t)*t*cx+t*t*x1, (1-t)*(1-t)*y0+2*(1-t)*t*cy+t*t*y1];
// rải hạt đều theo đường cong tham số f(t) -> [x,y]
const beads=(f,gap)=>{ const pts=[]; let last=null, acc=0; const N=600; for(let i=0;i<=N;i++){ const p=f(i/N); if(!last){ pts.push(p); last=p; continue; } acc+=Math.hypot(p[0]-last[0],p[1]-last[1]); last=p; if(acc>=gap){ pts.push(p); acc=0; } } return pts; };
// bông tuyết từ 6 cánh hình thoi
const snowflake=(c,x,y,L,W)=>{
  for(let i=0;i<6;i++){ const a=-Math.PI/2+i*Math.PI/3, ca=Math.cos(a), sa=Math.sin(a), px=-sa, py=ca, m=L*0.5;
    shape(c, poly(x+ca*L*0.2,y+sa*L*0.2, x+ca*m+px*W,y+sa*m+py*W, x+ca*L,y+sa*L, x+ca*m-px*W,y+sa*m-py*W)); }
  shape(c, c=>{ for(let i=0;i<6;i++){ const a=i*Math.PI/3, r=L*0.3; i?c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r):c.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r); } c.closePath(); });
};
// dải băng tiara (cong như nụ cười)
const tiaraBand=(c)=>{
  shape(c, c=>{ c.moveTo(135,505); c.quadraticCurveTo(400,640,665,505); c.lineTo(665,555); c.quadraticCurveTo(400,690,135,555); c.closePath(); });
  shape(c, circ(132,530,30)); shape(c, circ(668,530,30));
};
// khung tiara: các đỉnh nhọn; curvy=true thì cạnh phình như mái vòm
const tiaraFrame=(c,pts,curvy)=>shape(c, c=>{ c.moveTo(pts[0][0],pts[0][1]);
  for(let i=1;i<pts.length;i++){ const a=pts[i-1], b=pts[i];
    if(!curvy){ c.lineTo(b[0],b[1]); continue; }
    const up=b[1]<a[1], v=up?a:b, pk=up?b:a; const cx=v[0]+(pk[0]-v[0])*0.08, cy=pk[1]+(v[1]-pk[1])*0.25;
    c.quadraticCurveTo(cx,cy,b[0],b[1]); }
  c.quadraticCurveTo(400,650,pts[0][0],pts[0][1]); c.closePath(); });
const bandGems=(c)=>{ [0.18,0.34,0.5,0.66,0.82].forEach((t,i)=>{ const [x,y]=qpt(135,530,400,665,665,530,t); if(i%2) shape(c, circ(x,y,15)); else rhomb(c,x,y,17,21,0); }); };

PICS.push(
  {cat:'jewel', vi:'vương miện hoàng gia', en:'the royal crown', draw(c){
    const P=[[150,300],[272,240],[400,170],[528,240],[650,300]], V=[[228,430],[340,400],[460,400],[572,430]];
    shape(c, c=>{ c.moveTo(185,570); c.lineTo(P[0][0],P[0][1]);
      for(let i=0;i<4;i++){ const a=P[i], v=V[i], b=P[i+1];
        c.quadraticCurveTo((a[0]+v[0])/2+12,(a[1]+v[1])/2+30, v[0],v[1]);
        c.quadraticCurveTo((v[0]+b[0])/2-12,(v[1]+b[1])/2+30, b[0],b[1]); }
      c.lineTo(615,570); c.closePath(); });
    rhomb(c,400,305,38,62); rhomb(c,272,345,24,40,false); rhomb(c,528,345,24,40,false);
    shape(c, heart(400,478,34)); shape(c, circ(270,482,20)); shape(c, circ(530,482,20));
    shape(c, circ(150,288,26)); shape(c, circ(272,226,26)); shape(c, circ(528,226,26)); shape(c, circ(650,288,26));
    shape(c, starP(400,140,42,19));
    shape(c, rrect(165,540,470,110,26));
    rhomb(c,400,595,52,40); rhomb(c,275,595,34,32,false); rhomb(c,525,595,34,32,false);
    [195,340,460,605].forEach(x=>shape(c, circ(x,595,17)));
    shape(c, rrect(190,650,420,44,20));
    sparkle(c,110,170,34); sparkle(c,690,170,34); sparkle(c,95,610,24); sparkle(c,705,610,24);
  }},
  {cat:'jewel', vi:'vương miện trái tim', en:'the heart tiara', draw(c){
    const pk=[[145,512],[185,395],[240,445],[290,290],[345,350],[400,165],[455,350],[510,290],[560,445],[615,395],[655,512]];
    tiaraFrame(c,pk,true);
    shape(c, heart(400,300,82)); shape(c, heart(400,306,42));
    shape(c, heart(292,405,40)); shape(c, heart(508,405,40));
    shape(c, heart(190,468,22)); shape(c, heart(610,468,22));
    shape(c, circ(400,160,26)); [[290,284],[510,284]].forEach(([x,y])=>shape(c, circ(x,y,20))); [[185,388],[615,388]].forEach(([x,y])=>shape(c, circ(x,y,17)));
    tiaraBand(c); bandGems(c);
    sparkle(c,150,220,38); sparkle(c,650,220,38);
  }},
  {cat:'jewel', vi:'vòng hoa đội đầu', en:'the flower crown', draw(c){
    const X=400, Y=380, RX=262, RY=128;
    shape(c, poly(380,500, 300,720, 345,700, 370,735, 400,520));
    shape(c, poly(420,500, 500,720, 455,700, 430,735, 400,520));
    shape(c, ell(X,Y,300,165)); shape(c, ell(X,Y,222,92));
    const at=a=>[X+Math.cos(a)*RX, Y+Math.sin(a)*RY];
    // lá
    for(let i=0;i<8;i++){ const a=(i+0.5)*Math.PI*2/8+Math.PI/2, [x,y]=at(a), tg=Math.atan2(Math.cos(a)*RY,-Math.sin(a)*RX);
      shape(c, ell(x+Math.cos(a)*22,y+Math.sin(a)*16,44,20,tg+0.5)); }
    // hoa: phía sau trước, phía trước sau
    const fl=[]; for(let i=0;i<8;i++) fl.push(i*Math.PI*2/8+Math.PI/2);
    fl.sort((a,b)=>Math.sin(a)-Math.sin(b));
    fl.forEach(a=>{ const [x,y]=at(a); if(Math.abs(Math.sin(a)-1)<1e-6) return; flower5(c,x,y,Math.sin(a)>0?36:31); });
    flower5(c,X,Y+RY+5,50);
    sparkle(c,110,130,32); sparkle(c,690,130,32); sparkle(c,400,150,26);
  }},
  {cat:'jewel', vi:'vương miện trên gối', en:'the crown on a cushion', draw(c){
    const tassel=(x,y,ang)=>{ c.save(); c.translate(x,y); c.rotate(ang);
      shape(c, c2=>{ c2.moveTo(-10,20); c2.lineTo(10,20); c2.lineTo(30,82); c2.quadraticCurveTo(0,100,-30,82); c2.closePath(); }); shape(c, circ(0,12,20)); c.restore(); };
    tassel(150,500,Math.PI*0.75); tassel(650,500,-Math.PI*0.75); tassel(130,690,Math.PI*0.25); tassel(670,690,-Math.PI*0.25);
    shape(c, c=>{ c.moveTo(150,500); c.quadraticCurveTo(400,470,650,500); c.quadraticCurveTo(705,595,670,690); c.quadraticCurveTo(400,720,130,690); c.quadraticCurveTo(95,595,150,500); c.closePath(); });
    dot(c,255,620,9); dot(c,545,620,9); dot(c,400,625,9);
    shape(c, c=>{ c.moveTo(265,455); c.bezierCurveTo(255,300, 330,255, 400,255); c.bezierCurveTo(470,255, 545,300, 535,455); c.closePath(); });
    curve(c,318,455,322,320,400,258); curve(c,482,455,478,320,400,258);
    line(c,400,258,400,455);
    shape(c, circ(400,238,30)); shape(c, starP(400,180,40,18));
    shape(c, rrect(250,445,300,78,22));
    rhomb(c,400,484,42,30); shape(c, circ(310,484,18)); shape(c, circ(490,484,18));
    sparkle(c,190,250,36); sparkle(c,610,250,36); sparkle(c,120,380,22); sparkle(c,680,380,22);
  }},
  {cat:'jewel', vi:'vương miện bông tuyết', en:'the snowflake tiara', draw(c){
    const pk=[[145,512],[168,380],[215,440],[262,285],[322,385],[400,140],[478,385],[538,285],[585,440],[632,380],[655,512]];
    tiaraFrame(c,pk,false);
    shape(c, circ(262,430,74)); shape(c, circ(538,430,74));
    snowflake(c,262,430,60,15); snowflake(c,538,430,60,15);
    shape(c, circ(400,330,118));
    snowflake(c,400,330,100,22);
    rhomb(c,168,392,16,26,0); rhomb(c,632,392,16,26,0);
    tiaraBand(c); bandGems(c);
    sparkle(c,140,210,36); sparkle(c,660,210,36); sparkle(c,400,85,22);
  }},
  {cat:'jewel', vi:'nhẫn kim cương', en:'the diamond ring', draw(c){
    shape(c, rrect(185,150,430,320,44)); shape(c, rrect(220,185,360,250,30));
    shape(c, rrect(200,420,400,100,44));
    shape(c, ell(400,368,88,100)); shape(c, ell(400,368,60,72));
    shape(c, ell(400,462,105,20));
    shape(c, poly(368,272, 432,272, 418,250, 382,250));
    brill(c,400,182,78,82);
    shape(c, rrect(170,480,460,210,32));
    curve(c,170,545,400,560,630,545);
    shape(c, rrect(375,520,50,34,10));
    sparkle(c,110,190,34); sparkle(c,690,190,34); sparkle(c,110,640,24); sparkle(c,690,640,24);
  }},
  {cat:'jewel', vi:'vòng ngọc trai', en:'the pearl necklace', draw(c){
    const X=400, Y=110, RX=245, RY=410;
    const pts=beads(t=>{ const a=(0.5-0.42*t)*Math.PI; return [X+Math.cos(a)*RX, Y+Math.sin(a)*RY]; },47).slice(1);
    pts.forEach(([x,y])=>{ shape(c, circ(x,y,22)); shape(c, circ(2*X-x,y,22)); });
    shape(c, rrect(382,500,36,48,12));
    shape(c, ell(400,640,94,108));
    ovalGem(c,400,640,66,80);
    shape(c, circ(400,515,22));
    sparkle(c,240,630,30); sparkle(c,560,630,30); sparkle(c,400,250,40);
  }},
  {cat:'jewel', vi:'bông tai', en:'the earrings', draw(c){
    [250,550].forEach(x=>{
      c.beginPath(); c.moveTo(x,190); c.bezierCurveTo(x-4,120,x+66,112,x+58,178); c.stroke();
      shape(c, circ(x,282,17));
      const top=300, s=150, y0=top+s, out=drop(x,y0,s);
      shape(c,out);
      inside(c,out,()=>{ for(let i=0;i<8;i++){ const a=i*Math.PI/4+Math.PI/8; line(c,x,y0+20,x+Math.cos(a)*200,y0+20+Math.sin(a)*200); } });
      shape(c, drop(x,y0+28,s*0.5));
      shape(c, circ(x,y0+0.9*s+30,30));
      shape(c, heart(x,232,40));
    });
    sparkle(c,400,240,36); sparkle(c,400,520,30); sparkle(c,110,190,26); sparkle(c,690,190,26);
  }},
  {cat:'jewel', vi:'vòng tay', en:'the charm bracelet', draw(c){
    const X=400, Y=300, RX=290, RY=150;
    const out=c2=>{ c2.ellipse(X,Y,RX,RY,0,0,Math.PI*2); c2.moveTo(X+RX-52,Y); c2.ellipse(X,Y,RX-52,RY-46,0,0,Math.PI*2,true); };
    shape(c, ell(X,Y,RX,RY)); shape(c, ell(X,Y,RX-52,RY-46));
    inside(c,out,()=>{ for(let i=0;i<18;i++){ const a=i*Math.PI*2/18; line(c,X,Y,X+Math.cos(a)*RX*1.2,Y+Math.sin(a)*RY*1.2); } });
    const ch=[[40,'h'],[65,'s'],[90,'H'],[115,'s'],[140,'h']];
    ch.forEach(([deg,k])=>{ const a=deg*Math.PI/180, x=X+Math.cos(a)*RX, y=Y+Math.sin(a)*RY;
      line(c,x,y,x,y+40); dot(c,x,y+40,9);
      if(k==='h') shape(c, heart(x,y+100,44));
      else if(k==='s') shape(c, starP(x,y+108,52,24));
      else { shape(c, heart(x,y+118,70)); shape(c, heart(x,y+122,34)); } });
    sparkle(c,120,140,30); sparkle(c,680,140,30);
  }},
  {cat:'jewel', vi:'viên kim cương', en:'the diamond', draw(c){
    brill(c,400,180,290,520);
   
    sparkle(c,120,150,42); sparkle(c,680,150,42); sparkle(c,150,560,30); sparkle(c,650,560,30); sparkle(c,400,100,26);
  }},
  {cat:'jewel', vi:'quyền trượng', en:'the scepter', draw(c){
    shape(c, rrect(378,350,44,350,20));
    shape(c, rrect(360,590,80,30,14));
    shape(c, poly(380,480, 300,600, 335,590, 350,625, 395,490));
    shape(c, poly(420,480, 500,600, 465,590, 450,625, 405,490));
    shape(c, ell(338,452,58,30,0.4)); shape(c, ell(462,452,58,30,-0.4));
    shape(c, circ(400,470,22));
    shape(c, circ(400,712,30));
    [-1,1].forEach(k=>{ [[150,282,52,21],[160,245,66,25],[150,205,80,30]].forEach(([dx,y,rx,ry])=>shape(c, ell(400+k*dx,y,rx,ry,-k*0.45))); });
    shape(c, starP(400,150,42,19));
    shape(c, heart(400,240,105)); shape(c, heart(400,250,55));
    shape(c, poly(318,340, 482,340, 445,390, 355,390));
    [350,400,450].forEach(x=>shape(c, circ(x,365,14)));
    sparkle(c,190,360,34); sparkle(c,610,360,34); sparkle(c,230,640,26); sparkle(c,570,640,26);
  }},
  {cat:'jewel', vi:'đống châu báu', en:'the treasure pile', draw(c){
    const coin=(x,y,rx=62,ry=20,t=32)=>{ shape(c, c2=>{ c2.ellipse(x,y,rx,ry,0,Math.PI,0); c2.lineTo(x+rx,y+t); c2.ellipse(x,y+t,rx,ry,0,0,Math.PI); c2.closePath(); });
      c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI); c.stroke(); };
    shape(c, c2=>{ c2.moveTo(90,712); c2.bezierCurveTo(140,370, 660,370, 710,712); c2.closePath(); });
    brill(c,400,235,125,260);
    shape(c, ell(255,540,42,17,-0.3)); shape(c, ell(545,540,42,17,0.3));
    rhomb(c,300,600,30,40); rhomb(c,500,600,30,40);
    for(let i=0;i<4;i++) coin(170,640-i*32);
    for(let i=0;i<4;i++) coin(630,640-i*32);
    shape(c, circ(290,670,44)); shape(c, circ(290,670,27));
    shape(c, circ(510,670,44)); shape(c, circ(510,670,27));
    ovalGem(c,400,640,62,50);
    sparkle(c,170,280,38); sparkle(c,630,280,38); sparkle(c,110,450,24); sparkle(c,690,450,24);
  }},
  {cat:'jewel', vi:'mặt dây chuyền', en:'the locket', draw(c){
    const pts=beads(t=>{ const a=Math.PI*(1+t); return [400+Math.cos(a)*142, 330+Math.sin(a)*235]; },26);
    pts.forEach(([x,y])=>{ if(y<310) dot(c,x,y,8); });
    shape(c, circ(258,318,16)); shape(c, circ(542,318,16));
    shape(c, circ(258,470,142)); shape(c, circ(258,470,108));
    shape(c, circ(542,470,142)); shape(c, circ(542,470,108));
    shape(c, rrect(382,430,36,80,12));
    shape(c, heart(258,475,72)); shape(c, heart(258,480,34));
    shape(c, starP(542,478,82,38)); shape(c, circ(542,478,22));
    [258,542].forEach(cx=>{ for(let i=0;i<12;i++){ const a=i*Math.PI/6+Math.PI/12; dot(c,cx+Math.cos(a)*125,470+Math.sin(a)*125,6); } });
    sparkle(c,120,160,30); sparkle(c,680,160,30); sparkle(c,110,700,24); sparkle(c,690,700,24);
  }}
);
})();
