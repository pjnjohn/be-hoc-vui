'use strict';
/* Tranh lễ hội: bday */
(()=>{
const P2=Math.PI*2;
// mắt có chấm sáng
const hl=(c,x,y,r)=>{ dot(c,x,y,r); c.beginPath(); c.arc(x-r*0.35,y-r*0.38,r*0.36,0,P2); c.fillStyle='#fff'; c.fill(); };
// mặt dễ thương: mắt, má hồng, miệng
const face=(c,x,y,R,mouth)=>{
  const er=Math.max(8,0.12*R);
  hl(c,x-0.36*R,y+0.06*R,er); hl(c,x+0.36*R,y+0.06*R,er);
  const bx=Math.max(16,0.18*R), by=Math.max(11,0.11*R);
  shape(c, ell(x-0.62*R,y+0.36*R,bx,by)); shape(c, ell(x+0.62*R,y+0.36*R,bx,by));
  if(mouth==='o') shape(c, ell(x,y+0.42*R,Math.max(13,0.12*R),Math.max(15,0.15*R)));
  else smile(c,x,y+0.2*R,0.24*R);
};
// vẽ bên trong một hình (cắt theo viền), rồi vẽ lại viền
const inside=(c,pf,fn)=>{ c.save(); c.beginPath(); pf(c); c.clip(); fn(); c.restore(); c.beginPath(); pf(c); c.stroke(); };
// tay/chân dạng thanh bo tròn
const limb=(x1,y1,x2,y2,w)=>c=>{ const a=Math.atan2(y2-y1,x2-x1), nx=-Math.sin(a)*w, ny=Math.cos(a)*w;
  c.moveTo(x1+nx,y1+ny); c.lineTo(x2+nx,y2+ny); c.arc(x2,y2,w,a+Math.PI/2,a-Math.PI/2,true); c.lineTo(x1-nx,y1-ny); c.arc(x1,y1,w,a-Math.PI/2,a+Math.PI/2,true); c.closePath(); };
// dải ruy băng lượn sóng
const ribbon=(x,y,len,a,amp=22,w=16,waves=2.5)=>c=>{ const n=40, L=[], R=[], nx=-Math.sin(a), ny=Math.cos(a);
  for(let i=0;i<=n;i++){ const t=i/n, s=t*len, o=Math.sin(t*Math.PI*2*waves/2)*amp, px=x+Math.cos(a)*s+nx*o, py=y+Math.sin(a)*s+ny*o; L.push([px+nx*w,py+ny*w]); R.push([px-nx*w,py-ny*w]); }
  c.moveTo(L[0][0],L[0][1]); L.forEach(p=>c.lineTo(p[0],p[1])); for(let i=n;i>=0;i--) c.lineTo(R[i][0],R[i][1]); c.closePath(); };
// mũ sinh nhật hình nón
const hat=(c,x,y,w,h,rot=0)=>{ c.save(); c.translate(x,y); c.rotate(rot);
  const cone=poly(-w/2,0, w/2,0, 0,-h);
  shape(c, cone);
  inside(c, cone, ()=>{ const zig=(yy)=>{ c.beginPath(); for(let i=0;i<=8;i++){ const xx=-w/2+i*w/8; i?c.lineTo(xx,yy+(i%2?-10:10)):c.moveTo(xx,yy+10); } c.stroke(); }; zig(-h*0.3); zig(-h*0.58); });
  shape(c, blob(0,-h,Math.max(22,w*0.2),8,4)); c.restore(); };
// tóc mái (cắt theo khuôn mặt)
const bangs=(c,x,fy,R)=>inside(c, circ(x,fy,R), ()=>shape(c, c=>{ c.moveTo(x-R-30,fy-R-30); c.lineTo(x+R+30,fy-R-30); c.lineTo(x+R+30,fy-0.05*R);
  c.quadraticCurveTo(x+0.55*R,fy-0.1*R,x+0.12*R,fy-0.48*R); c.quadraticCurveTo(x-0.3*R,fy-0.02*R,x-R-30,fy-0.02*R); c.closePath(); }));
// em bé: y = tâm đầu, k = tỉ lệ
const kid=(c,x,y,k,o={})=>{
  const R=70*k, fy=y, girl=o.girl;
  const ly=girl? y+175*k : y+192*k, fy2=y+258*k;
  if(o.legs!==false){
    shape(c, rect(x-38*k,ly,32*k,fy2-ly)); shape(c, rect(x+6*k,ly,32*k,fy2-ly));
    shape(c, ell(x-30*k,fy2+6*k,34*k,17*k)); shape(c, ell(x+30*k,fy2+6*k,34*k,17*k));
  }
  if(girl) shape(c, c=>{ c.moveTo(x-38*k,y+62*k); c.lineTo(x+38*k,y+62*k); c.lineTo(x+95*k,y+185*k); c.quadraticCurveTo(x,y+205*k,x-95*k,y+185*k); c.closePath(); });
  else { shape(c, rrect(x-52*k,y+150*k,104*k,48*k,8*k)); shape(c, rrect(x-52*k,y+60*k,104*k,100*k,26*k)); }
  if(o.deco!==false){ if(girl) shape(c, heart(x,y+125*k,20*k)); else shape(c, starP(x,y+108*k,26*k,12*k)); }
  (o.hands||[]).forEach(h=>{ if(!h) return; const sx=x+(h[0]<x?-32:32)*k, sy=y+90*k; shape(c, limb(sx,sy,h[0],h[1],15*k)); shape(c, circ(h[0],h[1],20*k)); });
  if(girl){
    shape(c, circ(x-R-26*k,y+0.35*R,30*k)); shape(c, circ(x+R+26*k,y+0.35*R,30*k));
    shape(c, rrect(x-R-18*k,y-R-24*k,2*R+36*k,1.7*R+24*k,R*0.95));
  } else {
    shape(c, ell(x,y-0.42*R,R+12*k,R*0.78));
    shape(c, circ(x-R,y+0.2*R,17*k)); shape(c, circ(x+R,y+0.2*R,17*k));
  }
  shape(c, circ(x,fy,R));
  bangs(c,x,fy,R);
  face(c,x,fy+0.12*R,R,o.mouth);
  if(o.hat) hat(c,x+0.12*R,fy-0.82*R-14*k,0.95*R,1.35*R,0.2);
  if(girl && !o.hat) shape(c, heart(x+0.55*R,fy-0.95*R,20*k));
};
// gấu
const bearHead=(c,x,y,R)=>{
  [-1,1].forEach(s=>{ shape(c, circ(x+s*0.78*R,y-0.72*R,0.36*R)); shape(c, circ(x+s*0.78*R,y-0.72*R,0.19*R)); });
  shape(c, ell(x,y,R,R*0.92));
  shape(c, ell(x,y+0.38*R,0.4*R,0.29*R));
  shape(c, ell(x,y+0.24*R,0.14*R,0.1*R));
  smile(c,x,y+0.34*R,0.15*R);
  hl(c,x-0.4*R,y-0.08*R,0.1*R); hl(c,x+0.4*R,y-0.08*R,0.1*R);
  shape(c, ell(x-0.66*R,y+0.3*R,0.15*R,0.09*R)); shape(c, ell(x+0.66*R,y+0.3*R,0.15*R,0.09*R));
};
const balloon=(c,x,y,rx,ry,sx,sy)=>{ c.beginPath(); c.moveTo(x,y+ry+14); c.bezierCurveTo(x-30,(y+ry+sy)/2,x+30,(y+ry+sy)/2,sx,sy); c.stroke();
  shape(c, ell(x,y,rx,ry)); shape(c, poly(x-14,y+ry+16, x,y+ry-4, x+14,y+ry+16)); shape(c, ell(x-rx*0.4,y-ry*0.4,rx*0.18,ry*0.26,0.5)); };
const gift=(c,x,y,w,h)=>{ shape(c, rect(x,y+30,w,h-30)); shape(c, rect(x-10,y,w+20,34)); shape(c, rect(x+w/2-16,y,32,h));
  shape(c, ell(x+w/2-30,y-18,32,20,0.4)); shape(c, ell(x+w/2+30,y-18,32,20,-0.4)); shape(c, circ(x+w/2,y-8,16)); };
const candy=(c,x,y,s)=>{ shape(c, poly(x-s*1.6,y-s*0.7, x-s*0.8,y, x-s*1.6,y+s*0.7)); shape(c, poly(x+s*1.6,y-s*0.7, x+s*0.8,y, x+s*1.6,y+s*0.7)); shape(c, ell(x,y,s,s*0.72)); };
const note=(c,x,y,s)=>{ c.save(); c.lineWidth=c.lineWidth*1.3; line(c,x+s*0.85,y-s*0.1,x+s*0.85,y-s*3); curve(c,x+s*0.85,y-s*3,x+s*1.6,y-s*2.4,x+s*1.5,y-s*1.6); c.restore(); shape(c, ell(x,y,s,s*0.72,-0.4)); };
const cup=(c,x,y,s)=>{ // cupcake, đáy tại y
  shape(c, poly(x-55*s,y-75*s, x+55*s,y-75*s, x+40*s,y, x-40*s,y));
  inside(c, poly(x-55*s,y-75*s, x+55*s,y-75*s, x+40*s,y, x-40*s,y), ()=>{ [-24,0,24].forEach(d=>line(c,x+d*s*1.2,y-80*s,x+d*s,y+5)); });
  shape(c, c=>{ c.moveTo(x-66*s,y-70*s); c.quadraticCurveTo(x-70*s,y-115*s,x-30*s,y-120*s); c.quadraticCurveTo(x-20*s,y-160*s,x+10*s,y-150*s); c.quadraticCurveTo(x+45*s,y-150*s,x+35*s,y-118*s); c.quadraticCurveTo(x+72*s,y-112*s,x+66*s,y-70*s); c.quadraticCurveTo(x,y-58*s,x-66*s,y-70*s); c.closePath(); });
  shape(c, circ(x+6*s,y-165*s,17*s));
};

PICS.push(
  {cat:'bday', vi:'cô bé thổi nến', en:'the birthday girl', draw(c){
    balloon(c,115,200,68,84,175,500); balloon(c,685,200,68,84,625,500);
    kid(c,400,280,1.4,{girl:1, hat:1, mouth:'o', legs:false, deco:false});
    shape(c, rrect(50,660,700,46,20));
    shape(c, ell(400,660,250,28));
    const ck=rrect(190,520,420,140,26);
    shape(c, ck);
    inside(c, ck, ()=>shape(c, c=>{ c.moveTo(180,470); c.lineTo(620,470); c.lineTo(620,555); for(let i=0;i<6;i++){ const x=610-i*420/6; c.quadraticCurveTo(x-420/12,612,x-420/6,555); } c.closePath(); }));
    [[290,620],[400,620],[510,620]].forEach(([x,y])=>shape(c, heart(x,y,20)));
    [300,367,433,500].forEach((x,i)=>{ shape(c, rect(x-12,445,24,77)); c.save(); c.translate(x,412); c.rotate(0.4); shape(c, drop(0,0,24)); c.restore(); });
    shape(c, starP(80,440,30,13)); shape(c, starP(720,440,30,13)); shape(c, starP(400,755,24,10));
    shape(c, circ(140,755,16)); shape(c, circ(660,755,16));
  }},
  {cat:'bday', vi:'bánh kem ba tầng', en:'the three-tier cake', draw(c){
    shape(c, ell(400,725,320,42));
    const tier=(x,y,w,h,d,n)=>{ const p=rrect(x,y,w,h,24); shape(c, p);
      inside(c, p, ()=>shape(c, c=>{ c.moveTo(x-10,y-40); c.lineTo(x+w+10,y-40); c.lineTo(x+w+10,y+d*0.45); for(let i=0;i<n;i++){ const xx=x+w-i*w/n; c.quadraticCurveTo(xx-w/n/2,y+d*1.6,xx-w/n,y+d*0.45); } c.closePath(); })); };
    tier(140,555,520,165,40,7);
    tier(215,415,370,150,38,5);
    tier(290,285,220,140,36,3);
    [[230,665],[340,675],[460,675],[570,665]].forEach(([x,y])=>shape(c, heart(x,y,24)));
    [[290,525],[400,530],[510,525]].forEach(([x,y])=>shape(c, circ(x,y,20)));
    [[350,385],[450,385]].forEach(([x,y])=>shape(c, starP(x,y,24,10)));
    c.save(); c.font='bold 200px Arial, sans-serif'; c.textAlign='center';
    c.globalCompositeOperation='destination-out'; c.fillText('3',400,285); c.restore();
    c.save(); c.font='bold 200px Arial, sans-serif'; c.textAlign='center'; c.strokeText('3',400,285); c.restore();
    line(c,400,138,400,122); shape(c, drop(400,92,28));
    shape(c, starP(140,220,40,17)); shape(c, starP(660,200,34,14)); shape(c, heart(180,400,26)); shape(c, heart(630,380,24));
  }},
  {cat:'bday', vi:'mũ và kèn sinh nhật', en:'the party hat and blower', draw(c){
    const cone=poly(330,110, 150,600, 510,600);
    shape(c, cone);
    inside(c, cone, ()=>{ [[180,290,480,190],[150,420,520,300],[150,540,530,420]].forEach(([a,b,d,e])=>line(c,a,b,d,e)); });
    [[330,300,20],[300,432,22],[400,405,20],[255,548,18],[405,528,18]].forEach(([x,y,r])=>shape(c, circ(x,y,r)));
    shape(c, rrect(120,585,420,64,32));
    [[190,617],[275,617],[360,617],[445,617]].forEach(([x,y])=>shape(c, circ(x,y,17)));
    shape(c, blob(330,95,58,9,9));
    // kèn giấy cuộn
    const pts=[]; for(let x=540;x<690;x+=10) pts.push([x,690]);
    for(let i=0;i<=60;i++){ const t=i/60, a=Math.PI/2-t*1.6*Math.PI, r=70-t*40; pts.push([690+Math.cos(a)*r,620+Math.sin(a)*r]); }
    const W=17, L=[], R=[];
    pts.forEach((p,i)=>{ const q=pts[Math.min(i+1,pts.length-1)], o=pts[Math.max(i-1,0)], a=Math.atan2(q[1]-o[1],q[0]-o[0]), nx=-Math.sin(a), ny=Math.cos(a); L.push([p[0]+nx*W,p[1]+ny*W]); R.push([p[0]-nx*W,p[1]-ny*W]); });
    shape(c, c=>{ c.moveTo(L[0][0],L[0][1]); L.forEach(p=>c.lineTo(p[0],p[1])); for(let i=R.length-1;i>=0;i--) c.lineTo(R[i][0],R[i][1]); c.closePath(); });
    shape(c, rrect(455,667,100,46,20));
    shape(c, starP(640,140,40,17)); shape(c, starP(720,320,30,13)); shape(c, heart(560,300,26)); shape(c, circ(600,440,18)); shape(c, circ(90,260,18)); shape(c, starP(90,420,28,12));
  }},
  {cat:'bday', vi:'tháp bánh cupcake', en:'the cupcake tower', draw(c){
    shape(c, ell(400,745,110,24));
    shape(c, rect(385,250,30,495));
    [[700,300,30],[490,220,26],[280,140,22]].forEach(([y,w,h])=>shape(c, ell(400,y,w,h)));
    [230,400,570].forEach(x=>cup(c,x,690,0.95));
    [315,485].forEach(x=>cup(c,x,480,0.9));
    cup(c,400,270,0.95);
    shape(c, starP(110,160,38,16)); shape(c, starP(690,150,32,14)); shape(c, heart(120,420,26)); shape(c, heart(680,400,26));
  }},
  {cat:'bday', vi:'piñata ngôi sao', en:'the star piñata', draw(c){
    shape(c, rrect(220,40,360,34,17)); line(c,400,74,400,150);
    const st=starP(400,440,290,150);
    shape(c, ribbon(230,670,110,Math.PI/2+0.25,14,17,2)); shape(c, ribbon(570,670,110,Math.PI/2-0.25,14,17,2));
    shape(c, st);
    inside(c, st, ()=>{ const vz=(xx)=>{ c.beginPath(); for(let i=0;i<=10;i++){ const yy=280+i*14; i?c.lineTo(xx+(i%2?-10:10),yy):c.moveTo(xx+10,yy); } c.stroke(); };
      vz(205); vz(595);
      c.beginPath(); for(let i=0;i<=8;i++){ const xx=330+i*17.5; i?c.lineTo(xx,250+(i%2?-10:10)):c.moveTo(xx,260); } c.stroke(); });
    face(c,400,430,140);
    candy(c,400,725,30); shape(c, starP(110,170,36,15)); shape(c, starP(690,170,36,15)); shape(c, circ(110,560,20)); shape(c, circ(690,560,20)); shape(c, heart(110,720,26)); shape(c, heart(690,720,26));
  }},
  {cat:'bday', vi:'bàn tiệc sinh nhật', en:'the party table', draw(c){
    const flags=(x1,x2,yTop,sag,n)=>{ const P=t=>[x1+(x2-x1)*t, yTop+4*sag*t*(1-t)]; curve(c,x1,yTop,(x1+x2)/2,yTop+2*sag,x2,yTop);
      for(let i=0;i<n;i++){ const a=P((i+0.15)/n), b=P((i+0.85)/n), m=P((i+0.5)/n); shape(c, poly(a[0],a[1], b[0],b[1], m[0],m[1]+75)); } };
    flags(30,770,60,90,7);
    balloon(c,110,300,62,78,135,520); balloon(c,690,300,62,78,665,520);
    shape(c, rect(130,640,32,120)); shape(c, rect(638,640,32,120));
    shape(c, c=>{ c.moveTo(70,520); c.lineTo(730,520); c.lineTo(730,620); for(let i=0;i<8;i++){ const x=730-i*660/8; c.quadraticCurveTo(x-660/16,680,x-660/8,620); } c.closePath(); });
    [[180,590],[620,590]].forEach(([x,y])=>shape(c, heart(x,y,22))); shape(c, starP(400,590,26,11));
    // cốc nước
    shape(c, limb(215,430,250,330,12)); shape(c, poly(160,405, 250,405, 236,520, 174,520)); shape(c, heart(205,465,20));
    // bánh
    shape(c, ell(400,520,120,18));
    shape(c, rrect(310,390,180,128,20));
    shape(c, c=>{ c.moveTo(310,410); c.lineTo(490,410); c.lineTo(490,425); for(let i=0;i<4;i++){ const x=490-i*45; c.quadraticCurveTo(x-22,470,x-45,425); } c.closePath(); });
    shape(c, rect(388,320,24,72)); shape(c, drop(400,290,24));
    // đĩa bánh quy
    shape(c, ell(600,515,95,18));
    [[560,470],[640,470],[600,428]].forEach(([x,y])=>shape(c, circ(x,y,38)));
    [[550,462],[572,482],[630,460],[650,484],[592,420],[612,440]].forEach(([x,y])=>dot(c,x,y,6));
  }},
  {cat:'bday', vi:'bó hoa tặng cô', en:"the teacher's bouquet", draw(c){
    [[215,330,-0.95],[585,330,0.95],[300,130,-0.45],[500,130,0.45]].forEach(([x,y,a])=>shape(c, ell(x,y,30,82,a)));
    flower5(c,175,215,26); flower5(c,625,215,26);
    flower5(c,400,165,44);
    flower5(c,268,272,44); flower5(c,532,272,44);
    shape(c, blob(400,325,66,6,8)); shape(c, circ(400,325,30));
    shape(c, poly(185,385, 615,385, 432,745, 368,745));
    shape(c, poly(185,385, 432,475, 400,745, 368,745));
    shape(c, poly(385,615, 340,720, 376,708)); shape(c, poly(415,615, 460,720, 424,708));
    shape(c, ell(343,605,58,32,0.35)); shape(c, ell(457,605,58,32,-0.35));
    shape(c, circ(400,610,24));
    shape(c, heart(620,560,40));
    shape(c, starP(120,520,32,14)); shape(c, starP(690,90,30,13)); shape(c, heart(110,100,26));
  }},
  {cat:'bday', vi:'tiệc của gấu bông', en:'the teddy bear party', draw(c){
    balloon(c,170,180,75,92,240,415);
    shape(c, ell(290,700,72,52)); shape(c, ell(510,700,72,52));
    shape(c, ell(290,708,38,30)); shape(c, ell(510,708,38,30));
    shape(c, ell(400,530,150,165));
    shape(c, ell(400,560,90,100));
    shape(c, limb(300,440,248,425,32)); shape(c, limb(500,440,560,560,32));
    bearHead(c,400,290,118);
    hat(c,425,190,110,150,0.25);
    gift(c,600,610,140,140);
    cup(c,150,755,0.95);
    shape(c, starP(680,140,36,15)); shape(c, starP(560,90,24,10)); shape(c, heart(700,330,24));
  }},
  {cat:'bday', vi:'pháo giấy', en:'the party popper', draw(c){
    shape(c, ribbon(360,470,300,-0.55,22,16,2.5)); shape(c, ribbon(380,420,260,-1.1,20,16,2)); shape(c, ribbon(400,500,300,-0.05,22,16,2.5));
    [[590,150,40,'s'],[710,250,34,'c'],[690,80,26,'h'],[420,130,30,'h'],[730,390,30,'s'],[300,280,26,'c'],[660,590,30,'h'],[540,640,24,'c'],[745,680,24,'s'],[250,130,30,'s']].forEach(([x,y,r,t])=>
      shape(c, t==='s'?starP(x,y,r,r*0.45):t==='c'?circ(x,y,r):heart(x,y,r)));
    c.save(); c.translate(250,610); c.rotate(0.75);
    const cone=poly(-42,170, 42,170, 105,-110, -105,-110);
    shape(c, cone);
    inside(c, cone, ()=>{ [-40,40,110].forEach(yy=>{ c.beginPath(); for(let i=0;i<=10;i++){ const xx=-120+i*24; i?c.lineTo(xx,yy+(i%2?-12:12)):c.moveTo(xx,yy+12); } c.stroke(); }); });
    shape(c, ell(0,-110,105,30));
    shape(c, rrect(-50,160,100,34,12));
    c.restore();
  }},
  {cat:'bday', vi:'các bạn nhảy múa', en:'the dancing kids', draw(c){
    const flags=(x1,x2,yTop,sag,n)=>{ const P=t=>[x1+(x2-x1)*t, yTop+4*sag*t*(1-t)]; curve(c,x1,yTop,(x1+x2)/2,yTop+2*sag,x2,yTop);
      for(let i=0;i<n;i++){ const a=P((i+0.15)/n), b=P((i+0.85)/n), m=P((i+0.5)/n); shape(c, poly(a[0],a[1], b[0],b[1], m[0],m[1]+60)); } };
    flags(20,780,40,50,8);
    grass(c,695);
    c.save(); c.translate(235,335); c.rotate(-0.06); kid(c,0,0,1.2,{girl:1, hands:[[-165,95],[165,95]]}); c.restore();
    c.save(); c.translate(575,340); c.rotate(0.06); kid(c,0,0,1.2,{hat:1, hands:[[-130,-50],[150,170]]}); c.restore();
    note(c,80,250,24); note(c,712,650,24); note(c,400,210,22); shape(c, starP(70,560,28,12)); shape(c, starP(735,250,28,12)); flower5(c,400,745,22);
  }},
  {cat:'bday', vi:'thỏ Phục Sinh', en:'the Easter bunny', draw(c){
    grass(c,720);
    shape(c, ell(320,165,40,115,-0.18)); shape(c, ell(320,170,18,80,-0.18));
    shape(c, ell(480,165,40,115,0.18)); shape(c, ell(480,170,18,80,0.18));
    shape(c, ell(300,712,72,36)); shape(c, ell(500,712,72,36));
    shape(c, ell(400,540,155,165));
    shape(c, ell(400,310,125,108));
    hl(c,355,300,12); hl(c,445,300,12);
    shape(c, ell(320,345,18,11)); shape(c, ell(480,345,18,11));
    shape(c, heart(400,333,13));
    arcLine(385,350,15,0.1*Math.PI,0.9*Math.PI)(c); arcLine(415,350,15,0.1*Math.PI,0.9*Math.PI)(c);
    const egg=(x,y,rx,ry,k)=>{ const e=ell(x,y,rx,ry); shape(c, e); inside(c, e, ()=>{ c.beginPath(); for(let i=0;i<=8;i++){ const xx=x-rx+i*rx/4; i?c.lineTo(xx,y+(i%2?-12:12)-k):c.moveTo(xx,y+12-k); } c.stroke(); }); };
    egg(320,535,42,56,10); egg(480,535,42,56,10); egg(400,515,46,62,0);
    const bk=c=>{ c.moveTo(225,560); c.lineTo(575,560); c.quadraticCurveTo(560,720,400,720); c.quadraticCurveTo(240,720,225,560); c.closePath(); };
    shape(c, bk);
    inside(c, bk, ()=>{ curve(c,220,615,400,640,580,615); curve(c,220,670,400,695,580,670); });
    shape(c, circ(232,568,28)); shape(c, circ(568,568,28));
    flower5(c,110,700,26); flower5(c,690,700,26);
  }},
  {cat:'bday', vi:'gấu ôm trái tim', en:'the Valentine bear', draw(c){
    shape(c, ell(290,690,75,52)); shape(c, ell(510,690,75,52));
    shape(c, ell(290,698,40,30)); shape(c, ell(510,698,40,30));
    shape(c, ell(400,520,160,170));
    bearHead(c,400,265,125);
    shape(c, heart(400,500,140));
    shape(c, heart(400,495,70));
    shape(c, circ(250,450,36)); shape(c, circ(550,450,36));
    shape(c, heart(110,180,32)); shape(c, heart(690,170,38)); shape(c, heart(120,420,24)); shape(c, heart(680,420,28)); shape(c, heart(660,620,22)); shape(c, heart(130,600,22));
  }},
  {cat:'bday', vi:'ngày Quốc tế thiếu nhi', en:"the Children's Day", draw(c){
    [420,365,310,255].forEach(r=>shape(c, circ(400,650,r)));
    shape(c, circ(110,110,55)); [0,1,2,3,4,5,6,7].forEach(i=>{ const a=i*Math.PI/4; line(c,110+Math.cos(a)*72,110+Math.sin(a)*72,110+Math.cos(a)*98,110+Math.sin(a)*98); });
    cloud(c,640,120,70);
    grass(c,680);
    kid(c,170,410,1.1,{girl:1, hands:[[70,545],[285,570]]});
    kid(c,400,405,1.1,{hands:[[285,570],[515,570]]});
    kid(c,630,410,1.1,{girl:1, hands:[[515,570],[730,545]]});
  }},
  {cat:'bday', vi:'thiệp tặng mẹ', en:"the Mother's Day card", draw(c){
    shape(c, ell(400,715,320,34));
    shape(c, poly(110,180, 400,235, 400,700, 110,650));
    shape(c, poly(400,235, 690,180, 690,650, 400,700));
    shape(c, heart(545,430,110));
    shape(c, heart(545,425,50));
    [[205,330],[300,420],[205,500]].forEach(([x,y],i)=>{ line(c,x,y+40,x+30,610); });
    shape(c, ell(270,560,30,15,-0.6)); shape(c, ell(225,590,28,14,0.6));
    flower5(c,205,330,34); flower5(c,300,420,34); flower5(c,205,500,30);
    shape(c, heart(180,90,28)); shape(c, heart(620,90,34)); shape(c, heart(400,110,22)); shape(c, starP(735,420,26,11)); shape(c, starP(65,420,26,11));
  }}
);
})();
