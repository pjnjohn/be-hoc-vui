'use strict';
/* Tranh công chúa: dress */
(()=>{
const CX=400, P=Math.PI;
/* chân váy: eo (yw, nửa rộng ww) -> gấu (yh, nửa rộng hw), gấu cong (sag), n vỏ sò sâu d */
const sk=o=>c=>{ const {yw,ww,yh,hw,sag=25,n=9,d=12,a=0.6,b=0.12,e=0.45,zig=false}=o; const L=yh-yw;
  const hy=x=>{ const t=(x-CX)/hw; return yh-sag*t*t; };
  c.moveTo(CX-ww,yw);
  c.bezierCurveTo(CX-ww-(hw-ww)*a, yw+L*b, CX-hw, yh-sag-L*e, CX-hw, yh-sag);
  for(let i=0;i<n;i++){ const x1=CX-hw+2*hw*i/n, x2=CX-hw+2*hw*(i+1)/n, xm=(x1+x2)/2;
    if(zig){ c.lineTo(xm,hy(xm)+d); c.lineTo(x2,hy(x2)); } else c.quadraticCurveTo(xm,hy(xm)+2*d,x2,hy(x2)); }
  c.bezierCurveTo(CX+hw, yh-sag-L*e, CX+ww+(hw-ww)*a, yw+L*b, CX+ww, yw);
  c.closePath(); };
const hemAt=(o,x)=>{ const t=(x-CX)/o.hw; return o.yh-(o.sag??25)*t*t; };
/* thân áo */
const bod=(yt,yw,wt,ww,neck)=>c=>{
  c.moveTo(CX-ww,yw); c.quadraticCurveTo(CX-wt+2,(yt+yw)/2+12,CX-wt,yt);
  if(neck==='sweet'){ c.bezierCurveTo(CX-wt*0.75,yt-36,CX-wt*0.15,yt-34,CX,yt+6); c.bezierCurveTo(CX+wt*0.15,yt-34,CX+wt*0.75,yt-36,CX+wt,yt); }
  else if(neck==='scoop'){ c.lineTo(CX-wt*0.5,yt); c.quadraticCurveTo(CX,yt+70,CX+wt*0.5,yt); c.lineTo(CX+wt,yt); }
  else if(neck==='high'){ c.quadraticCurveTo(CX,yt+16,CX+wt,yt); }
  else c.quadraticCurveTo(CX,yt-12,CX+wt,yt);
  c.quadraticCurveTo(CX+wt-2,(yt+yw)/2+12,CX+ww,yw); c.quadraticCurveTo(CX,yw+16,CX-ww,yw); c.closePath(); };
const belt=(c,y,w,h)=>shape(c, c=>{ c.moveTo(CX-w,y-h/2); c.quadraticCurveTo(CX,y-h/2+14,CX+w,y-h/2); c.lineTo(CX+w,y+h/2); c.quadraticCurveTo(CX,y+h/2+14,CX-w,y+h/2); c.closePath(); });
const bow=(c,x,y,s,tl=1.2)=>{
  if(tl){ for(const k of [-1,1]) shape(c, poly(x-0.05*s*k,y, x+k*0.62*s,y+tl*s, x+k*0.42*s,y+(tl-0.14)*s, x+k*0.2*s,y+(tl+0.1)*s, x+k*0.18*s,y)); }
  for(const k of [-1,1]) shape(c, c=>{ c.moveTo(x,y); c.bezierCurveTo(x+k*0.5*s,y-0.8*s, x+k*1.12*s,y-0.5*s, x+k*1.02*s,y); c.bezierCurveTo(x+k*1.08*s,y+0.5*s, x+k*0.5*s,y+0.72*s, x,y); c.closePath(); });
  shape(c, ell(x,y,0.26*s,0.32*s)); };
const hanger=(c,y,w=175)=>{
  arcLine(CX,y-42,22,0.5*P,2.2*P)(c); line(c,CX,y-20,CX,y-4);
  shape(c, c=>{ c.moveTo(CX-w,y+56); c.quadraticCurveTo(CX-w*0.45,y+6,CX,y-6); c.quadraticCurveTo(CX+w*0.45,y+6,CX+w,y+56);
    c.quadraticCurveTo(CX+w+12,y+74,CX+w-10,y+76); c.quadraticCurveTo(CX+w*0.45,y+30,CX,y+16); c.quadraticCurveTo(CX-w*0.45,y+30,CX-w+10,y+76);
    c.quadraticCurveTo(CX-w-12,y+74,CX-w,y+56); c.closePath(); }); };
/* ma-nơ-canh: cổ + vai */
const form=(c,yt,sw=120)=>{
  shape(c, c=>{ c.moveTo(CX-26,yt-78); c.lineTo(CX-26,yt-50); c.bezierCurveTo(CX-60,yt-44,CX-sw,yt-42,CX-sw,yt);
    c.quadraticCurveTo(CX-sw,yt+30,CX-sw*0.8,yt+60); c.lineTo(CX+sw*0.8,yt+60); c.quadraticCurveTo(CX+sw,yt+30,CX+sw,yt);
    c.bezierCurveTo(CX+sw,yt-42,CX+60,yt-44,CX+26,yt-50); c.lineTo(CX+26,yt-78); c.closePath(); });
  shape(c, ell(CX,yt-78,36,12)); shape(c, circ(CX,yt-104,14)); };
const inside=(c,fn,x,y,m)=>{ const p=new Path2D(); fn(p); if(!c.isPointInPath(p,x,y)) return false;
  for(let k=0;k<12;k++){ const a=k*P/6; if(!c.isPointInPath(p,x+Math.cos(a)*m,y+Math.sin(a)*m)) return false; } return true; };
/* rải hoa văn đối xứng trong một vùng */
const sprinkle=(c,fn,y0,y1,dx,dy,m,draw,odd=0)=>{ let row=0;
  for(let y=y0;y<=y1;y+=dy,row++){ const off=(row+odd)%2?dx/2:0;
    for(let k=-8;k<=8;k++){ const x=CX+k*dx+off; if(off && k>=0 && x-CX>dx*8) continue; if(inside(c,fn,x,y,m)) draw(x,y); } } };
const crescent=(x,y,r)=>c=>{ c.arc(x,y,r,0.3*P,1.7*P); c.arc(x+r*0.62,y,r*0.8,1.5*P,0.5*P,true); c.closePath(); };
const fly=(c,x,y,s)=>{ for(const k of [-1,1]){ shape(c, ell(x+k*0.55*s,y-0.35*s,0.55*s,0.42*s,k*0.5)); shape(c, ell(x+k*0.45*s,y+0.4*s,0.4*s,0.32*s,-k*0.5)); }
  shape(c, ell(x,y,0.14*s,0.6*s)); curve(c,x-4,y-0.55*s,x-0.2*s,y-0.95*s,x-0.38*s,y-1.0*s); curve(c,x+4,y-0.55*s,x+0.2*s,y-0.95*s,x+0.38*s,y-1.0*s); };
const rot=(x,y,a,fn)=>c=>{ c.save(); c.translate(x,y); c.rotate(a); fn(c); c.restore(); };

PICS.push(
  {cat:'dress', vi:'váy dạ hội bồng bềnh', en:'the ruffled ball gown', draw(c){
    hanger(c,100);
    shape(c, rrect(CX-98,140,22,90,10)); shape(c, rrect(CX+76,140,22,90,10));
    const t3={yw:322,ww:80,yh:735,hw:315,sag:42,n:11,d:13,a:0.55,b:0.12,e:0.5};
    const t2={yw:322,ww:80,yh:612,hw:255,sag:36,n:9,d:13,a:0.55,b:0.12,e:0.5};
    const t1={yw:322,ww:80,yh:488,hw:190,sag:30,n:7,d:12,a:0.55,b:0.12,e:0.45};
    shape(c, sk(t3)); shape(c, sk(t2)); shape(c, sk(t1));
    for(const x of [CX-170,CX,CX+170]) flower5(c,x,hemAt(t2,x)-18,15);
    for(const x of [CX-215,CX-75,CX+75,CX+215]) flower5(c,x,hemAt(t3,x)-22,13);
    shape(c, bod(200,330,112,80,'sweet'));
    shape(c, heart(CX,262,22));
    belt(c,330,84,30); bow(c,CX,330,52,0);
  }},
  {cat:'dress', vi:'váy tầng bánh kem', en:'the layered cake dress', draw(c){
    shape(c, blob(CX-128,205,46,7,5)); shape(c, blob(CX+128,205,46,7,5));
    const T=[{yw:600,ww:255,yh:735,hw:305,sag:16,n:10,d:12,a:0.3,b:0.3,e:0.3},
             {yw:490,ww:200,yh:630,hw:258,sag:16,n:9,d:12,a:0.3,b:0.3,e:0.3},
             {yw:390,ww:145,yh:520,hw:205,sag:14,n:8,d:12,a:0.3,b:0.3,e:0.3},
             {yw:310,ww:86,yh:420,hw:150,sag:12,n:6,d:12,a:0.3,b:0.3,e:0.3}];
    T.forEach(t=>shape(c, sk(t)));
    const ys=[672,568,462], ws=[268,218,165];
    ys.forEach((y,i)=>{ const n=[6,5,4][i], sp=ws[i]*2/(n); for(let k=0;k<n;k++){ const x=CX-ws[i]+sp*(k+0.5); if(i===1) shape(c, heart(x,y-4,15)); else shape(c, circ(x,y,13)); } });
    shape(c, bod(175,318,108,84,'scoop'));
    shape(c, c=>{ c.moveTo(CX-54,175); c.quadraticCurveTo(CX,262,CX+54,175); c.lineTo(CX+40,175); c.quadraticCurveTo(CX,238,CX-40,175); c.closePath(); });
    shape(c, circ(CX,268,16));
    belt(c,318,88,26); bow(c,CX,318,44,0);
    shape(c, circ(CX-60,250,13)); shape(c, circ(CX+60,250,13));
  }},
  {cat:'dress', vi:'váy trễ vai', en:'the off-shoulder gown', draw(c){
    form(c,205,128);
    const u={yw:340,ww:76,yh:738,hw:265,sag:30,n:12,d:10,a:0.5,b:0.15,e:0.5};
    shape(c, sk(u));
    for(const yy of [690,630,570,510]) shape(c, sk({yw:340,ww:76,yh:yy,hw:265-(738-yy)*0.42,sag:30,n:5,d:10,a:0.5,b:0.15,e:0.5}));
    shape(c, c=>{ const hw=280, yh=722, hy=x=>{ const t=(x-CX)/hw; return yh-34*t*t; };
      c.moveTo(CX-76,340); c.bezierCurveTo(CX-190,392,CX-hw,500,CX-hw,hy(CX-hw));
      c.quadraticCurveTo(CX-175,hy(CX-175)+26,CX-85,hy(CX-85)); c.bezierCurveTo(CX-55,560,CX-25,420,CX,360);
      c.bezierCurveTo(CX+25,420,CX+55,560,CX+85,hy(CX+85)); c.quadraticCurveTo(CX+175,hy(CX+175)+26,CX+hw,hy(CX+hw));
      c.bezierCurveTo(CX+hw,500,CX+190,392,CX+76,340); c.closePath(); });
    for(const k of [-1,1]) flower5(c,CX+k*180,560,16);
    shape(c, bod(238,345,100,76,'straight'));
    shape(c, c=>{ c.moveTo(CX-165,215); c.quadraticCurveTo(CX,232,CX+165,215); c.lineTo(CX+160,250);
      for(let i=8;i>0;i--){ const x2=CX-160+320*(i-1)/8, xm=x2+20; c.quadraticCurveTo(xm,276,x2,250); } c.closePath(); });
    belt(c,345,80,24); flower5(c,CX,345,17);
  }},
  {cat:'dress', vi:'váy tay phồng', en:'the puff sleeve dress', draw(c){
    hanger(c,100);
    const r={yw:560,ww:210,yh:705,hw:262,sag:26,n:12,d:11,a:0.3,b:0.3,e:0.3}; shape(c, sk(r));
    const s={yw:325,ww:86,yh:640,hw:240,sag:28,n:6,d:7,a:0.5,b:0.2,e:0.45}; const S=sk(s); shape(c, S);
    sprinkle(c,S,420,600,80,62,26,(x,y)=>shape(c, circ(x,y,14)));
    for(const k of [-1,1]){ shape(c, blob(CX+k*140,205,56,9,5)); shape(c, rrect(CX+k*150-40,248,80,24,12)); }
    shape(c, bod(160,330,112,86,'high'));
    for(const k of [-1,1]) shape(c, c=>{ c.moveTo(CX,170); c.bezierCurveTo(CX+k*30,162,CX+k*92,160,CX+k*86,195); c.bezierCurveTo(CX+k*80,232,CX+k*18,232,CX,196); c.closePath(); });
    shape(c, circ(CX,258,13)); shape(c, circ(CX,298,13));
    belt(c,330,88,26); shape(c, rrect(CX-24,316,48,30,8));
  }},
  {cat:'dress', vi:'váy đuôi cá', en:'the mermaid gown', draw(c){
    form(c,205,130);
    const f={yw:560,ww:98,yh:738,hw:300,sag:24,n:8,d:16,a:0,b:0.55,e:0.18}; shape(c, sk(f));
    for(const i of [2,4,6]){ const x=CX-300+75*i, k=(x-CX)/150; curve(c,CX+k*50,560,CX+k*75,660,x,hemAt(f,x)); }
    shape(c, c=>{ c.moveTo(CX-86,335); c.bezierCurveTo(CX-150,410,CX-140,490,CX-98,590); c.quadraticCurveTo(CX,618,CX+98,590);
      c.bezierCurveTo(CX+140,490,CX+150,410,CX+86,335); c.closePath(); });
    shape(c, c=>{ c.moveTo(CX-130,440); c.quadraticCurveTo(CX,468,CX+130,440); c.lineTo(CX+127,480);
      for(let i=6;i>0;i--){ const x2=CX-127+254*(i-1)/6; c.quadraticCurveTo(x2+21,526,x2,480); } c.closePath(); });
    shape(c, bod(232,340,112,86,'sweet'));
    shape(c, c=>{ c.moveTo(CX-42,372); c.arc(CX,372,42,P,2*P); c.closePath(); });
    for(const k of [-0.6,-0.2,0.2,0.6]){ line(c,CX,372,CX+Math.sin(k)*42,372-Math.cos(k)*42); }
    shape(c, ell(CX,380,26,12));
    for(let i=-2;i<=2;i++) shape(c, circ(CX+i*24,168+Math.abs(i)*3,12));
  }},
  {cat:'dress', vi:'váy múa ba lê', en:'the tutu dress', draw(c){
    shape(c, c=>{ c.moveTo(CX-140,735); c.quadraticCurveTo(CX,640,CX+140,735); c.closePath(); });
    shape(c, rrect(CX-13,520,26,180,8));
    form(c,215,112);
    shape(c, sk({yw:380,ww:86,yh:575,hw:305,sag:46,n:14,d:14,a:1.4,b:0,e:0.25,zig:true}));
    shape(c, sk({yw:380,ww:86,yh:535,hw:250,sag:40,n:12,d:14,a:1.4,b:0,e:0.25,zig:true}));
    const t={yw:380,ww:86,yh:485,hw:190,sag:30,n:9,d:14,a:1.4,b:0,e:0.25,zig:true}; shape(c, sk(t));
    for(const k of [-1,1]) shape(c, rrect(CX+k*70-10,176,20,90,10));
    shape(c, bod(255,385,96,84,'sweet'));
    for(const x of [CX-110,CX,CX+110]) shape(c, starP(x,hemAt(t,x)-36,24,11));
    shape(c, starP(CX-212,hemAt({yh:535,hw:250,sag:40},CX-212)-24,20,9)); shape(c, starP(CX+212,hemAt({yh:535,hw:250,sag:40},CX+212)-24,20,9));
    belt(c,385,88,26); flower5(c,CX,385,17);
    shape(c, heart(CX,300,20));
  }},
  {cat:'dress', vi:'váy nơ lưng to', en:'the big bow dress', draw(c){
    hanger(c,100);
    const s={yw:328,ww:86,yh:725,hw:265,sag:30,n:8,d:9,a:0.55,b:0.15,e:0.5}; shape(c, sk(s));
    for(const t of [-0.75,-0.25,0.25,0.75]){ const x=CX+t*s.hw; curve(c,CX+t*86,330,CX+t*200,500,x,hemAt(s,x)-2); }
    for(const k of [-1,1]) shape(c, c=>{ c.moveTo(CX+k*72,180); c.quadraticCurveTo(CX+k*138,178,CX+k*142,232); c.quadraticCurveTo(CX+k*112,240,CX+k*96,226); c.closePath(); });
    shape(c, bod(172,332,112,86,'high'));
    shape(c, c=>{ c.moveTo(CX-60,186); c.quadraticCurveTo(CX,180,CX+60,186); c.lineTo(CX,292); c.closePath(); });
    belt(c,332,90,32);
    for(const k of [-1,1]) shape(c, poly(CX+k*10,340, CX+k*120,600, CX+k*82,580, CX+k*58,618, CX+k*24,350));
    for(const k of [-1,1]) shape(c, c=>{ c.moveTo(CX,332); c.bezierCurveTo(CX+k*60,230,CX+k*180,250,CX+k*172,332); c.bezierCurveTo(CX+k*180,410,CX+k*60,420,CX,332); c.closePath(); });
    for(const k of [-1,1]) curve(c,CX+k*36,332,CX+k*100,300,CX+k*150,312);
    shape(c, rrect(CX-30,300,60,64,18));
  }},
  {cat:'dress', vi:'váy dạ hội ngàn sao', en:'the starry night gown', draw(c){
    for(const k of [-1,1]){ shape(c, blob(CX+k*132,212,48,6,7,P/2)); shape(c, starP(CX+k*136,214,22,10)); }
    const s={yw:282,ww:92,yh:738,hw:285,sag:36,n:6,d:9,a:0.35,b:0.2,e:0.6}; const S=sk(s); shape(c, S);
    sprinkle(c,S,360,690,92,78,34,(x,y)=>shape(c, starP(x,y,26,11)));
    shape(c, bod(180,285,104,92,'sweet'));
    shape(c, c=>{ c.moveTo(CX-96,270); c.quadraticCurveTo(CX,290,CX+96,270); c.lineTo(CX+96,302); c.quadraticCurveTo(CX,322,CX-96,302); c.closePath(); });
    shape(c, starP(CX,296,30,13));
    shape(c, crescent(CX-6,226,26));
  }},
  {cat:'dress', vi:'váy hoa mùa hè', en:'the flowery summer dress', draw(c){
    hanger(c,100);
    for(const k of [-1,1]) shape(c, rrect(CX+k*82-8,146,16,90,8));
    const s={yw:325,ww:86,yh:695,hw:262,sag:30,n:7,d:10,a:0.5,b:0.15,e:0.45}; const S=sk(s); shape(c, S);
    sprinkle(c,S,425,640,96,84,34,(x,y)=>flower5(c,x,y,15));
    shape(c, bod(215,330,106,84,'straight'));
    for(const k of [-1,1]) bow(c,CX+k*82,160,26,0);
    belt(c,330,88,22);
    shape(c, c=>{ c.moveTo(CX-70,240); c.quadraticCurveTo(CX,262,CX+70,240); c.lineTo(CX+66,264); c.quadraticCurveTo(CX,286,CX-66,264); c.closePath(); });
    flower5(c,CX,330,18);
  }},
  {cat:'dress', vi:'váy tiệc trái tim', en:'the heart party dress', draw(c){
    const r={yw:600,ww:220,yh:725,hw:248,sag:20,n:11,d:11,a:0.3,b:0.3,e:0.3}; shape(c, sk(r));
    const B=c=>{ c.moveTo(CX-82,322); c.bezierCurveTo(CX-230,380,CX-330,560,CX-210,660); c.quadraticCurveTo(CX,700,CX+210,660);
      c.bezierCurveTo(CX+330,560,CX+230,380,CX+82,322); c.closePath(); };
    shape(c, B);
    sprinkle(c,B,420,620,92,70,30,(x,y)=>shape(c, heart(x,y,18)));
    for(const k of [-1,1]) shape(c, rot(CX+k*128,205,k*0.45,heart(0,0,42)));
    shape(c, bod(178,326,110,84,'sweet'));
    belt(c,326,86,28); shape(c, heart(CX,330,30));
    for(const k of [-1,1]) shape(c, circ(CX+k*52,250,13));
  }},
  {cat:'dress', vi:'váy có áo choàng', en:'the caped dress', draw(c){
    for(let i=0;i<9;i++){ const a=P+i*P/8; shape(c, circ(CX+Math.cos(a)*92,170+Math.sin(a)*72,24)); }
    shape(c, c=>{ c.moveTo(CX-92,170); c.bezierCurveTo(CX-92,90,CX+92,90,CX+92,170); c.closePath(); });
    form(c,205,120);
    const hw=320, yh=740, hy=x=>{ const t=(x-CX)/hw; return yh-30*t*t; };
    shape(c, c=>{ c.moveTo(CX-118,212); c.bezierCurveTo(CX-180,320,CX-hw,600,CX-hw,hy(CX-hw));
      for(let i=0;i<8;i++){ const x1=CX-hw+80*i, x2=x1+80; c.quadraticCurveTo(x1+40,hy(x1+40)-22,x2,hy(x2)); }
      c.bezierCurveTo(CX+hw,600,CX+180,320,CX+118,212); c.closePath(); });
    const s={yw:352,ww:78,yh:712,hw:220,sag:26,n:8,d:11,a:0.5,b:0.15,e:0.5}; shape(c, sk(s));
    shape(c, c=>{ c.moveTo(CX-30,360); c.lineTo(CX+30,360); c.lineTo(CX+62,hemAt(s,CX+62)-6); c.quadraticCurveTo(CX,hemAt(s,CX)+8,CX-62,hemAt(s,CX-62)-6); c.closePath(); });
    for(const [y,w] of [[450,22],[540,26],[630,30]]) shape(c, poly(CX,y-w*1.3, CX+w,y, CX,y+w*1.3, CX-w,y));
    shape(c, bod(242,355,98,78,'sweet'));
    belt(c,355,80,24);
    for(const k of [-1,1]){ shape(c, circ(CX+k*110,222,19)); }
    shape(c, poly(CX,330, CX+22,355, CX,380, CX-22,355));
  }},
  {cat:'dress', vi:'váy cưới có voan', en:'the wedding gown with veil', draw(c){
    shape(c, c=>{ c.moveTo(CX-30,100); c.bezierCurveTo(CX-150,180,CX-330,500,CX-330,720);
      for(let i=0;i<10;i++){ const x1=CX-330+66*i; c.quadraticCurveTo(x1+33,748,x1+66,720); }
      c.bezierCurveTo(CX+330,500,CX+150,180,CX+30,100); c.closePath(); });
    form(c,215,112);
    shape(c, poly(CX-40,96, CX-46,56, CX-22,76, CX,46, CX+22,76, CX+46,56, CX+40,96));
    shape(c, circ(CX,78,10));
    const b={yw:370,ww:74,yh:738,hw:290,sag:36,n:14,d:9,a:0.55,b:0.12,e:0.5}; shape(c, sk(b));
    const f={yw:370,ww:74,yh:700,hw:262,sag:34,n:7,d:18,a:0.55,b:0.12,e:0.5}; shape(c, sk(f));
    for(let i=0;i<7;i++){ const x=CX-262+262*2*(i+0.5)/7; flower5(c,x,hemAt(f,x)-10,11); }
    shape(c, bod(250,372,96,74,'sweet'));
    for(let i=-2;i<=2;i++) shape(c, circ(CX+i*24,180+Math.abs(i)*3,12));
    belt(c,372,76,22); flower5(c,CX,372,16);
  }},
  {cat:'dress', vi:'áo dài thêu hoa', en:'the embroidered ao dai', draw(c){
    hanger(c,100);
    for(const k of [-1,1]){ shape(c, c=>{ c.moveTo(CX+k*96,188); c.quadraticCurveTo(CX+k*160,196,CX+k*172,262); c.lineTo(CX+k*205,520);
      c.lineTo(CX+k*150,526); c.lineTo(CX+k*120,300); c.closePath(); }); shape(c, poly(CX+k*205,520, CX+k*150,526, CX+k*147,556, CX+k*209,550)); }
    shape(c, c=>{ c.moveTo(CX-118,420); c.lineTo(CX-142,725); c.quadraticCurveTo(CX,745,CX+142,725); c.lineTo(CX+118,420); c.closePath(); });
    shape(c, c=>{ c.moveTo(CX-30,175); c.quadraticCurveTo(CX-80,176,CX-100,190); c.quadraticCurveTo(CX-118,240,CX-120,300);
      c.quadraticCurveTo(CX-90,340,CX-88,400); c.lineTo(CX-112,738); c.quadraticCurveTo(CX,758,CX+112,738); c.lineTo(CX+88,400);
      c.quadraticCurveTo(CX+90,340,CX+120,300); c.quadraticCurveTo(CX+118,240,CX+100,190); c.quadraticCurveTo(CX+80,176,CX+30,175); c.closePath(); });
    curve(c,CX+14,190,CX+70,200,CX+104,262);
    shape(c, circ(CX+62,212,11));
    shape(c, rrect(CX-34,146,68,36,10));
    for(const k of [-1,1]){ shape(c, drop(CX+k*48,600,22)); }
    for(const k of [-1,1]) shape(c, rot(CX+k*58,512,k*0.9,drop(0,0,20)));
    curve(c,CX,560,CX-4,620,CX,690);
    flower5(c,CX,545,20); flower5(c,CX-58,640,15); flower5(c,CX+58,640,15);
    flower5(c,CX-50,300,12); flower5(c,CX+40,330,12);
  }},
  {cat:'dress', vi:'váy cổ ren thắt đai', en:'the lace collar dress', draw(c){
    hanger(c,100);
    const r={yw:560,ww:210,yh:690,hw:250,sag:24,n:10,d:13,a:0.3,b:0.3,e:0.3}; shape(c, sk(r));
    for(let i=0;i<10;i++){ const x=CX-250+50*(i+0.5); shape(c, circ(x,hemAt(r,x)-2,12)); }
    const s={yw:328,ww:86,yh:635,hw:232,sag:26,n:1,d:0,a:0.5,b:0.2,e:0.45}; shape(c, sk(s));
    for(const t of [-0.66,-0.33,0,0.33,0.66]){ const x=CX+t*s.hw; line(c,CX+t*86,340,x,hemAt(s,x)-4); }
    for(const k of [-1,1]) shape(c, c=>{ c.moveTo(CX+k*96,188); c.quadraticCurveTo(CX+k*160,192,CX+k*176,262); c.quadraticCurveTo(CX+k*140,280,CX+k*112,262); c.closePath(); });
    shape(c, bod(170,332,112,86,'high'));
    shape(c, c=>{ const n=7, R=128, Q=92; c.moveTo(CX+44,176); c.lineTo(CX+R,176);
      for(let i=0;i<n;i++){ const a1=i*P/n, a2=(i+1)*P/n, am=(a1+a2)/2;
        c.quadraticCurveTo(CX+Math.cos(am)*(R+34),176+Math.sin(am)*(Q+34),CX+Math.cos(a2)*R,176+Math.sin(a2)*Q); }
      c.lineTo(CX-44,176); c.quadraticCurveTo(CX,240,CX+44,176); c.closePath(); });
    for(let i=0;i<7;i++){ const am=(i+0.5)*P/7; shape(c, circ(CX+Math.cos(am)*110,176+Math.sin(am)*80,12)); }
    belt(c,334,92,40); bow(c,CX,334,58,1.9);
  }},
  {cat:'dress', vi:'váy tay cánh bướm', en:'the butterfly sleeve dress', draw(c){
    for(const k of [-1,1]){
      shape(c, c=>{ c.moveTo(CX+k*100,235); c.bezierCurveTo(CX+k*160,250,CX+k*240,300,CX+k*205,345); c.bezierCurveTo(CX+k*170,380,CX+k*118,320,CX+k*100,272); c.closePath(); });
      shape(c, c=>{ c.moveTo(CX+k*92,200); c.bezierCurveTo(CX+k*140,110,CX+k*265,110,CX+k*250,195); c.bezierCurveTo(CX+k*240,262,CX+k*150,262,CX+k*100,245); c.closePath(); });
      shape(c, circ(CX+k*190,182,22)); shape(c, circ(CX+k*180,318,15)); }
    const b={yw:330,ww:86,yh:735,hw:270,sag:30,n:8,d:22,a:0.5,b:0.15,e:0.5,zig:true}; shape(c, sk(b));
    const s={yw:330,ww:86,yh:690,hw:245,sag:28,n:5,d:22,a:0.5,b:0.15,e:0.5}; const S=sk(s); shape(c, S);
    fly(c,CX-110,520,62); fly(c,CX+110,520,62); fly(c,CX,620,52);
    shape(c, bod(190,332,108,86,'scoop'));
    belt(c,332,88,26); fly(c,CX,328,52);
  }}
);
})();
