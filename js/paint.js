'use strict';
/* =========================================================
   PHÒNG VẼ: tô màu tranh, vẽ tự do bằng cọ, dán hình, tải tranh về
   ========================================================= */
const N=800;
function shape(c, build){ c.beginPath(); build(c); c.save(); c.globalCompositeOperation='destination-out'; c.fill(); c.restore(); c.stroke(); }
function line(c,x1,y1,x2,y2){ c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke(); }
function dot(c,x,y,r){ c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fillStyle='#2d2d3a'; c.fill(); }
const circ=(x,y,r)=>c=>c.arc(x,y,r,0,Math.PI*2);
const ell=(x,y,rx,ry,rot=0)=>c=>c.ellipse(x,y,rx,ry,rot,0,Math.PI*2);
const poly=(...p)=>c=>{ c.moveTo(p[0],p[1]); for(let i=2;i<p.length;i+=2) c.lineTo(p[i],p[i+1]); c.closePath(); };
const rrect=(x,y,w,h,r)=>c=>{ c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); };
const rect=(x,y,w,h)=>c=>c.rect(x,y,w,h);
const starP=(cx,cy,R,r)=>c=>{ for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, d=i%2?r:R; i?c.lineTo(cx+Math.cos(a)*d,cy+Math.sin(a)*d):c.moveTo(cx+Math.cos(a)*d,cy+Math.sin(a)*d); } c.closePath(); };
const arcLine=(x,y,r,a1,a2)=>c=>{ c.beginPath(); c.arc(x,y,r,a1,a2); c.stroke(); };

const PICS = [
  {vi:'trang trắng', en:'a blank page', blank:true, draw(){}},
  {vi:'công chúa', en:'the princess', draw(c){
    shape(c, ell(400,240,108,115));
    shape(c, ell(300,410,24,85,0.5)); shape(c, ell(500,410,24,85,-0.5));
    line(c,535,470,585,330); shape(c, starP(590,315,38,16));
    shape(c, poly(335,365, 465,365, 615,725, 185,725));
    c.beginPath(); c.moveTo(262,545); c.quadraticCurveTo(400,600,538,545); c.stroke();
    shape(c, circ(300,670,18)); shape(c, circ(400,690,18)); shape(c, circ(500,670,18));
    shape(c, poly(345,295, 455,295, 470,370, 330,370));
    shape(c, rect(380,262,40,38));
    shape(c, circ(400,205,75));
    shape(c, poly(343,152, 358,92, 383,128, 400,76, 417,128, 442,92, 457,152));
    dot(c,372,205,8); dot(c,428,205,8);
    arcLine(400,225,24,0.2*Math.PI,0.8*Math.PI)(c);
  }},
  {vi:'lâu đài', en:'the castle', draw(c){
    shape(c, rect(115,300,125,425)); shape(c, rect(560,300,125,425));
    shape(c, poly(100,302, 178,165, 255,302)); shape(c, poly(545,302, 622,165, 700,302));
    for(let x=225;x<=545;x+=64) shape(c, rect(x,350,32,34));
    shape(c, rect(225,380,350,345));
    shape(c, rect(340,235,120,150)); shape(c, poly(322,237, 400,110, 478,237));
    shape(c, c=>{ c.moveTo(350,725); c.lineTo(350,610); c.arc(400,610,50,Math.PI,0); c.lineTo(450,725); c.closePath(); });
    shape(c, c=>{ c.moveTo(160,470); c.lineTo(160,420); c.arc(178,420,18,Math.PI,0); c.lineTo(196,470); c.closePath(); });
    shape(c, c=>{ c.moveTo(604,470); c.lineTo(604,420); c.arc(622,420,18,Math.PI,0); c.lineTo(640,470); c.closePath(); });
    shape(c, circ(400,305,24));
    [[178,165],[622,165],[400,110]].forEach(([x,y])=>{ line(c,x,y,x,y-58); shape(c, poly(x,y-58, x+50,y-44, x,y-30)); });
  }},
  {vi:'công viên', en:'the park', draw(c){
    shape(c, c=>{ c.moveTo(0,600); c.quadraticCurveTo(400,550,800,600); c.lineTo(800,800); c.lineTo(0,800); c.closePath(); });
    shape(c, circ(680,120,55));
    shape(c, circ(160,135,42)); shape(c, circ(260,140,40)); shape(c, circ(210,112,52));
    shape(c, rect(128,420,44,200));
    shape(c, circ(100,430,58)); shape(c, circ(200,430,58)); shape(c, circ(150,370,82));
    shape(c, rect(448,582,14,52)); shape(c, rect(628,582,14,52));
    shape(c, rect(430,510,230,22)); shape(c, rect(430,560,230,24));
    line(c,560,380,540,470); shape(c, ell(560,330,40,50));
    shape(c, circ(330,690,36)); c.beginPath(); c.moveTo(296,680); c.quadraticCurveTo(330,700,364,680); c.stroke();
    [[70,700],[720,690],[560,730]].forEach(([x,y])=>{ line(c,x,y+16,x,y+50); for(let i=0;i<5;i++){ const a=i*Math.PI*2/5; shape(c, circ(x+Math.cos(a)*16,y+Math.sin(a)*16,11)); } shape(c, circ(x,y,9)); });
  }},
  {vi:'chiếc váy', en:'the dress', draw(c){
    arcLine(400,98,22,Math.PI*0.9,Math.PI*2.25)(c);
    line(c,400,120,400,140); line(c,255,192,400,140); line(c,545,192,400,140); line(c,255,192,545,192);
    shape(c, rect(330,192,24,62)); shape(c, rect(446,192,24,62));
    shape(c, poly(340,405, 460,405, 645,725, 155,725));
    c.beginPath(); c.moveTo(253,560); c.quadraticCurveTo(400,615,547,560); c.stroke();
    shape(c, circ(330,660,17)); shape(c, circ(430,640,17)); shape(c, circ(530,675,17)); shape(c, circ(260,700,12)); shape(c, circ(390,705,13));
    shape(c, poly(318,250, 482,250, 462,410, 338,410));
    shape(c, c=>{ c.moveTo(400,345); c.bezierCurveTo(370,315,345,335,375,360); c.lineTo(400,380); c.lineTo(425,360); c.bezierCurveTo(455,335,430,315,400,345); c.closePath(); });
    shape(c, poly(400,410, 345,380, 345,442)); shape(c, poly(400,410, 455,380, 455,442)); shape(c, circ(400,410,15));
  }},
  {vi:'vương miện', en:'the crown', draw(c){
    shape(c, poly(195,485, 160,235, 290,365, 400,175, 510,365, 640,235, 605,485));
    shape(c, poly(400,295, 432,350, 400,405, 368,350));
    shape(c, rrect(185,470,430,95,22));
    shape(c, circ(160,222,28)); shape(c, circ(400,160,32)); shape(c, circ(640,222,28));
    shape(c, circ(280,517,22)); shape(c, ell(400,517,36,27)); shape(c, circ(520,517,22));
  }},
  {vi:'cầu vồng', en:'the rainbow', draw(c){
    [335,285,235,185,135].forEach(r=>shape(c, c=>{ c.moveTo(400-r,600); c.arc(400,600,r,Math.PI,0); c.closePath(); }));
    shape(c, circ(70,640,46)); shape(c, circ(200,645,55)); shape(c, circ(130,600,62));
    shape(c, circ(730,640,46)); shape(c, circ(600,645,55)); shape(c, circ(670,600,62));
    shape(c, circ(660,130,48));
  }},
  {vi:'tên lửa', en:'the rocket', draw(c){
    shape(c, starP(150,190,40,17)); shape(c, starP(660,260,34,14)); shape(c, starP(170,520,30,13)); shape(c, starP(640,560,40,17));
    shape(c, poly(360,615, 400,765, 440,615)); shape(c, poly(380,615, 400,705, 420,615));
    shape(c, poly(335,470, 250,630, 345,605)); shape(c, poly(465,470, 550,630, 455,605));
    shape(c, c=>{ c.moveTo(400,110); c.quadraticCurveTo(505,250,470,610); c.lineTo(330,610); c.quadraticCurveTo(295,250,400,110); c.closePath(); });
    shape(c, circ(400,340,58)); shape(c, circ(400,340,36));
    line(c,343,470,457,470);
  }},
  {vi:'bánh cupcake', en:'the cupcake', draw(c){
    shape(c, poly(245,480, 555,480, 512,725, 288,725));
    line(c,315,480,330,725); line(c,370,480,378,725); line(c,430,480,422,725); line(c,485,480,470,725);
    shape(c, circ(290,450,72)); shape(c, circ(510,450,72)); shape(c, circ(400,440,85));
    shape(c, circ(345,360,72)); shape(c, circ(455,360,72)); shape(c, circ(400,288,66));
    shape(c, circ(400,212,30)); c.beginPath(); c.moveTo(400,184); c.quadraticCurveTo(405,145,440,135); c.stroke();
  }},
  {vi:'ông mặt trời', en:'the sun', draw(c){
    for(let i=0;i<12;i++){ const a=i*Math.PI/6;
      shape(c, poly(400+Math.cos(a-0.13)*190,400+Math.sin(a-0.13)*190, 400+Math.cos(a)*335,400+Math.sin(a)*335, 400+Math.cos(a+0.13)*190,400+Math.sin(a+0.13)*190)); }
    shape(c, circ(400,400,180)); dot(c,340,365,18); dot(c,460,365,18);
    arcLine(400,410,85,0.2*Math.PI,0.8*Math.PI)(c);
  }},
  {vi:'ngôi nhà', en:'the house', draw(c){
    shape(c, rect(510,190,65,150)); shape(c, rect(190,380,420,320)); shape(c, poly(130,395, 400,160, 670,395));
    shape(c, rect(350,540,100,160));
    shape(c, rect(230,450,90,90)); line(c,275,450,275,540); line(c,230,495,320,495);
    shape(c, rect(480,450,90,90)); line(c,525,450,525,540); line(c,480,495,570,495);
  }},
  {vi:'con cá', en:'the fish', draw(c){
    shape(c, circ(140,200,26)); shape(c, circ(95,125,18));
    shape(c, poly(560,400, 725,265, 725,535)); shape(c, ell(360,400,230,150));
    c.beginPath(); c.moveTo(330,250); c.quadraticCurveTo(395,400,330,550); c.stroke();
    c.beginPath(); c.moveTo(430,256); c.quadraticCurveTo(495,400,430,544); c.stroke();
    dot(c,220,370,22);
  }},
  {vi:'bông hoa', en:'the flower', draw(c){
    shape(c, rect(385,380,30,370)); shape(c, ell(480,610,85,34,-0.5)); shape(c, ell(320,660,85,34,0.5));
    for(let i=0;i<6;i++){ const a=i*Math.PI/3-Math.PI/2; shape(c, ell(400+Math.cos(a)*125,320+Math.sin(a)*125,78,50,a)); }
    shape(c, circ(400,320,72));
  }},
  {vi:'chiếc ô tô', en:'the car', draw(c){
    shape(c, poly(240,410, 300,270, 500,270, 575,410)); shape(c, rrect(110,400,580,170,40));
    shape(c, poly(282,396, 318,288, 392,288, 392,396)); shape(c, poly(412,396, 412,288, 488,288, 540,396));
    shape(c, circ(660,450,18));
    shape(c, circ(260,580,64)); shape(c, circ(260,580,22)); shape(c, circ(540,580,64)); shape(c, circ(540,580,22));
  }},
  {vi:'cây kem', en:'the ice cream', draw(c){
    shape(c, poly(290,430, 510,430, 400,755)); line(c,340,500,420,640); line(c,460,500,380,640);
    shape(c, circ(330,385,88)); shape(c, circ(470,385,88)); shape(c, circ(400,275,98)); shape(c, circ(400,155,28));
    c.beginPath(); c.moveTo(400,128); c.quadraticCurveTo(405,90,440,80); c.stroke();
  }},
  {vi:'chú mèo', en:'the cat', draw(c){
    shape(c, poly(235,340, 245,140, 380,250)); shape(c, poly(565,340, 555,140, 420,250)); shape(c, circ(400,440,215));
    shape(c, ell(325,410,32,44)); shape(c, ell(475,410,32,44)); shape(c, poly(375,480, 425,480, 400,510));
    arcLine(375,520,25,0,Math.PI)(c); arcLine(425,520,25,0,Math.PI)(c);
    line(c,300,500,170,470); line(c,300,520,170,535); line(c,500,500,630,470); line(c,500,520,630,535);
  }},
  {vi:'con bướm', en:'the butterfly', draw(c){
    shape(c, ell(270,300,150,120,-0.4)); shape(c, ell(530,300,150,120,0.4));
    shape(c, ell(290,520,110,95,0.4)); shape(c, ell(510,520,110,95,-0.4));
    shape(c, circ(250,300,45)); shape(c, circ(550,300,45)); shape(c, ell(400,420,32,190));
    c.beginPath(); c.moveTo(390,240); c.quadraticCurveTo(360,160,320,140); c.stroke();
    c.beginPath(); c.moveTo(410,240); c.quadraticCurveTo(440,160,480,140); c.stroke();
    shape(c, circ(320,140,14)); shape(c, circ(480,140,14));
  }}
];
const PAINT = [
  ['#ff3b30','đỏ','red'],['#ff9500','cam','orange'],['#ffd60a','vàng','yellow'],['#34c759','xanh lá','green'],
  ['#5ac8fa','xanh da trời','sky blue'],['#0a5bd8','xanh dương','blue'],['#af52de','tím','purple'],['#ff6fb5','hồng','pink'],
  ['#ffc2dc','hồng phấn','light pink'],['#f5c9a6','be','beige'],['#9a5b2e','nâu','brown'],['#1f7a3a','xanh rêu','dark green'],
  ['#e8b923','vàng kim','gold'],['#40e0d0','ngọc lam','turquoise'],['#8e8e93','xám','gray'],['#1c1c1e','đen','black']
];
const STICKERS = ['⭐','💖','🌸','🦋','👑','💎','🎀','🌈','☁️','🐱','🐶','🦄','🍓','🎈','✨','🌙'];

function startPaint(stage){
  stage.innerHTML='';
  const wrap=el('div','cwrap'), box=el('div','canvasbox'), panel=el('div','cpanel');
  const cc=document.createElement('canvas'), lc=document.createElement('canvas');
  cc.width=cc.height=lc.width=lc.height=N; lc.className='lines';
  box.append(cc, lc); wrap.append(box, panel); stage.appendChild(wrap);
  const cctx=cc.getContext('2d'), lctx=lc.getContext('2d');
  let pi=Math.max(0,PICS.findIndex(p=>p.cat==='princess')), color=PAINT[0][0], lineData=null, mode='fill', bsize=24, sticker='⭐', hue=0;
  const undo=[]; let lastPi=pi;
  const pname = () => tr(PICS[pi].vi, PICS[pi].en);
  /* ----- tự lưu vào bộ sưu tập ----- */
  let artId=null, saveT=null, dirtyFlag=false;
  function saveNow(){
    clearTimeout(saveT); if(!dirtyFlag || !artId) return; dirtyFlag=false;
    const a=document.createElement('canvas'), b=document.createElement('canvas'); a.width=a.height=b.width=b.height=N;
    a.getContext('2d').drawImage(cc,0,0); b.getContext('2d').drawImage(lc,0,0);
    Art.save(artId, PICS[pi].blank?'':PICS[pi].en, a, b);
  }
  function dirty(){ dirtyFlag=true; clearTimeout(saveT); saveT=setTimeout(saveNow, 1500); }

  /* MT1b: rời tranh đã vẽ ≥ 20 giây thì mời kể một lần */
  let t0=0; const asked=new Set(); const talkOf=(id, pic, colors)=>ArtTalk.open(box, {pic, colors, save:t=>Art.setTitle(id, t)});
  let ownIdea=null;
  /* MT3: xem tranh, tranh in */
  const blankNow=id=>{ saveNow(); pi=PICS.findIndex(x=>x.blank); load(id); };
  function look(a){ closeTray(); ArtTalk.close(box); ArtTalk.unhint(box); PaintMix.close(box); ArtLook.open(box, a, {draw:v=>{ ownIdea=v; blankNow(); }, more:()=>{ gcat='__look'; gallery(); }}); }
  function print(a){ closeTray(); ArtTalk.close(box); ArtTalk.unhint(box); PaintMix.close(box); ArtPrint.open(box, a, {done:async(cv,name)=>{ const id='free-'+Date.now(); blankNow(id); snapshot(); cctx.drawImage(cv,0,0); cv.width=0; saveNow(); sfx.win(); burstAt(box,16); say(tr('Tranh in của bé đã cất vào Tranh của bé rồi. Bé vẽ thêm lên cũng được!','Your print is in My pictures. You can draw on it too!')); await Art.setTitle(id, name); }}); }
  function load(id){
    const left=t0 && artId && Date.now()-t0>=20000 && !asked.has(artId) ? {id:artId, pic:PICS[lastPi], colors:ArtTalk.colors(cc)} : null; t0=0;
    saveNow(); ArtTalk.close(box); ArtTalk.unhint(box); closeTray(); PaintMix.close(box); ArtLook.close(box); lastPi=pi;
    if(left && left.colors.length){ asked.add(left.id); ArtTalk.invite(box, ()=>talkOf(left.id, left.pic, left.colors)); }
    cctx.fillStyle='#fff'; cctx.fillRect(0,0,N,N); undo.length=0;
    lctx.clearRect(0,0,N,N);
    lctx.lineWidth=9; lctx.lineCap='round'; lctx.lineJoin='round'; lctx.strokeStyle='#2d2d3a';
    PICS[pi].draw(lctx);
    lineData=lctx.getImageData(0,0,N,N).data;
    animateOnce(box,'pulse1');
    artId = id || (PICS[pi].blank ? 'free-'+Date.now() : PICS[pi].en); dirtyFlag=false;
    const myId=artId;
    Art.get(myId).then(r=>{ if(r && artId===myId && !undo.length) Art.restore(r, cctx); });
    if(PICS[pi].blank){ setMode('brush'); if(id) say(tr('Bé vẽ tiếp tranh này nhé!','Keep drawing this one!')); else { ArtTalk.hint(box, ownIdea); ownIdea=null; } }
    else if(PICS[pi].half){ setMode('brush'); say(tr(`Đây là ${pname()}. Bé vẽ tiếp phần còn lại nhé!`, `This is ${pname()}. Draw the rest!`)); }
    else say(tr(`Bé tô màu ${pname()} nhé!`, `Let's color ${pname()}!`));
  }
  function snapshot(){ undo.push(cctx.getImageData(0,0,N,N)); if(undo.length>8) undo.shift(); dirty(); if(!t0) t0=Date.now(); }
  function fill(x,y){
    x|=0; y|=0; if(x<0||y<0||x>=N||y>=N) return false;
    const L=lineData; if(L[(y*N+x)*4+3]>=100) return false;
    const img=cctx.getImageData(0,0,N,N), d=img.data;
    const r=parseInt(color.slice(1,3),16), g=parseInt(color.slice(3,5),16), b=parseInt(color.slice(5,7),16);
    // vùng tô = cùng màu với điểm chạm và không phải nét viền (tô được cả trên nét cọ)
    const si=(y*N+x)*4, sr=d[si], sg=d[si+1], sb=d[si+2];
    if(sr===r && sg===g && sb===b) return false;
    const same=q=>{ const i=q*4; return L[i+3]<100 && Math.abs(d[i]-sr)+Math.abs(d[i+1]-sg)+Math.abs(d[i+2]-sb)<60; };
    const seen=new Uint8Array(N*N), stack=new Int32Array(N*N); let sp=0;
    const start=y*N+x; seen[start]=1; stack[sp++]=start;
    while(sp){
      const p=stack[--sp], px=p%N; let q;
      if(px>0){ q=p-1; if(!seen[q] && same(q)){ seen[q]=1; stack[sp++]=q; } }
      if(px<N-1){ q=p+1; if(!seen[q] && same(q)){ seen[q]=1; stack[sp++]=q; } }
      if(p>=N){ q=p-N; if(!seen[q] && same(q)){ seen[q]=1; stack[sp++]=q; } }
      if(p<N*N-N){ q=p+N; if(!seen[q] && same(q)){ seen[q]=1; stack[sp++]=q; } }
    }
    for(let pass=0;pass<3;pass++){       // lan nhẹ xuống dưới nét viền để không hở trắng
      const add=[];
      for(let p=0;p<N*N;p++){
        if(seen[p] || L[p*4+3]<100) continue;
        const px=p%N;
        if((px>0&&seen[p-1]===1)||(px<N-1&&seen[p+1]===1)||(p>=N&&seen[p-N]===1)||(p<N*N-N&&seen[p+N]===1)) add.push(p);
      }
      for(const p of add) seen[p]=1;
    }
    for(let p=0;p<N*N;p++) if(seen[p]){ const i=p*4; d[i]=r; d[i+1]=g; d[i+2]=b; d[i+3]=255; }
    cctx.putImageData(img,0,0);
    return true;
  }
  const pos=e=>{ const rc=cc.getBoundingClientRect(); return [(e.clientX-rc.left)*N/rc.width, (e.clientY-rc.top)*N/rc.height]; };
  let drawing=false, lx=0, ly=0, lastSnd=0;
  /* MT2: vẽ gương và kiểu nét */
  let symK=0, mats=PaintSym.M(0,N), ln=null, color2='#ffd60a'; const sym=f=>{ if(mats.length===1) return f(); mats.forEach(m=>{ cctx.save(); cctx.transform(...m); f(); cctx.restore(); }); };
  function dab(x1,y1,x2,y2){
    if(mode==='rainbow'){ hue=(hue+6)%360; cctx.strokeStyle=`hsl(${hue},90%,55%)`; }
    else cctx.strokeStyle = mode==='eraser' ? '#ffffff' : color;
    cctx.lineWidth = mode==='eraser' ? bsize*1.6 : bsize; cctx.lineCap='round'; cctx.lineJoin='round';
    sym(()=>{ cctx.beginPath(); cctx.moveTo(x1,y1); cctx.lineTo(x2+(x1===x2 && y1===y2 ? .01 : 0),y2); cctx.stroke(); });   // nét dài 0 thì canvas không vẽ gì: thêm 0,01 để chạm một cái ra một chấm
  }
  cc.addEventListener('pointerdown', e=>{
    e.preventDefault(); ArtTalk.unhint(box); closeTray();
    const [x,y]=pos(e);
    if(mode==='fill'){ snapshot(); if(fill(x,y)){ sfx.sparkle(); burst(e.clientX,e.clientY,8,['✨','💧','🌟']); } else undo.pop(); return; }
    if(mode==='stamp'){
      snapshot(); cctx.font=`${bsize*3.2}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
      cctx.textAlign='center'; cctx.textBaseline='middle'; sym(()=>cctx.fillText(sticker,x,y)); sfx.pop(); burst(e.clientX,e.clientY,6); return;
    }
    snapshot(); try{ cc.setPointerCapture(e.pointerId); }catch(_){}
    drawing=true; lx=x; ly=y; if(PaintLine.is(mode)) ln=PaintLine.start(cctx,mode,bsize,color,color2,sym,x,y); else dab(x,y,x,y);
  });
  cc.addEventListener('pointermove', e=>{
    if(!drawing) return;
    const [x,y]=pos(e); if(ln) ln.to(x,y); else dab(lx,ly,x,y); lx=x; ly=y;
    const now=performance.now(); if(now-lastSnd>90){ lastSnd=now; tone(mode==='eraser'?200:350+(1-y/N)*600,0.06,'sine',0,0.05); }
  });
  const end=()=>{ if(drawing) dirty(); drawing=false; if(ln){ box.dataset.beats=ln.n; ln=null; } };
  cc.addEventListener('pointerup', end); cc.addEventListener('pointercancel', end);

  /* ----- thanh công cụ ----- */
  const toolBtns={};
  function setMode(m){ mode=m; const g=PaintLine.is(m) ? 'kind' : m; Object.entries(toolBtns).forEach(([k,b])=>b.classList.toggle('on',k===g)); }
  /* khay nhỏ trong khung tranh để chọn kiểu nét, gương */
  function closeTray(){ box.querySelectorAll('.px-tray').forEach(x=>x.remove()); }
  function tray(id, L){ const was=box.querySelector('.px-tray'), same=was && was.dataset.t===id; closeTray(); if(same) return; ArtTalk.close(box); ArtTalk.unhint(box); PaintMix.close(box); ArtLook.close(box); const t=el('div','px-tray'); t.dataset.t=id; L.forEach(([h,label,on,f,k])=>{ const b=el('button','px-k'+(on ? ' on' : ''),h); b.dataset.k=k; b.setAttribute('aria-label',label); b.setAttribute('aria-pressed',String(on)); b.onclick=()=>{ sfx.tap(); closeTray(); f(); say(label); }; t.appendChild(b); }); box.appendChild(t); }
  const lineIcon=m=>{ const c=document.createElement('canvas'); c.width=112; c.height=72; const g=c.getContext('2d'), s=m==='dots' ? 13 : m[0]==='b' ? 15 : 9, a=m==='wave' ? 14 : 18, l=PaintLine.start(g,m,s,'#7e57c2','#fb8c00',f=>f(),a,36); l.to(112-a+2,36); c.className='px-lc'; return c; };
  const T=[
    ['fill','🎨',tr('Tô vùng','Fill')],['brush','🖌️',tr('Cọ vẽ','Brush')],['rainbow','🌈',tr('Cọ cầu vồng','Rainbow brush')],
    ['kind','',tr('Kiểu nét','Line styles')],['stamp','⭐',tr('Dán hình','Stickers')],['eraser','🧽',tr('Cục tẩy','Eraser')]
  ];
  T.forEach(([m,ic,label])=>{
    const b=el('button','tool',ic); b.title=label; b.setAttribute('aria-label',label); if(m==='kind') b.appendChild(lineIcon('dash'));
    b.onclick=()=>{
      sfx.tap(); animateOnce(b,'tapjump');
      if(m==='kind'){ tray('kind', PaintLine.K.map(k=>['',tr(k[1],k[2]),mode===k[0],()=>{ setMode(k[0]); b.innerHTML=''; b.appendChild(lineIcon(k[0])); },k[0]])); box.querySelectorAll('.px-tray .px-k').forEach(x=>x.appendChild(lineIcon(x.dataset.k))); if(!mode || !PaintLine.is(mode)) say(label); return; }
      if(m==='stamp' && mode==='stamp') return pickSticker(b);
      setMode(m); say(label);
      if(m==='stamp') pickSticker(b);
    };
    toolBtns[m]=b; panel.appendChild(b);
  });
  const sizeBtns=[[12,'•'],[24,'●'],[48,'⬤']].map(([s,ic])=>{
    const b=el('button','tool'+(s===bsize?' on':''),ic); b.style.fontSize=s===12?'18px':s===24?'26px':'36px';
    b.onclick=()=>{ bsize=s; sizeBtns.forEach(x=>x.classList.toggle('on',x===b)); sfx.tap(); if(mode==='fill') setMode('brush'); };
    panel.appendChild(b); return b;
  });
  { const b=el('button','tool px-sym',PaintSym.icon(0)); b.title=tr('Vẽ gương','Mirror drawing'); b.setAttribute('aria-label',b.title); const ax=el('div','px-axis'); box.appendChild(ax);
    b.onclick=()=>{ sfx.tap(); tray('sym', PaintSym.K.map(k=>[PaintSym.icon(k[0]),tr(k[1],k[2]),symK===k[0],()=>{ symK=k[0]; mats=PaintSym.M(symK,N); ax.innerHTML=PaintSym.lines(symK); b.innerHTML=PaintSym.icon(symK); b.classList.toggle('on',!!symK); if(symK && mode==='fill') setMode('brush'); },String(k[0])])); }; panel.appendChild(b); }
  { const b=el('button','tool','🧪'); b.title=tr('Pha màu','Mix colours'); b.setAttribute('aria-label',b.title); b.onclick=()=>{ sfx.tap(); if(box.querySelector('.px-mix')){ stopSpeech(); PaintMix.close(box); return; } closeTray(); ArtLook.close(box); ArtTalk.close(box); ArtTalk.unhint(box); PaintMix.open(box,{terms:/[3-9]|1[0-2]/.test(String(settings.level)), use:c=>{ drawMine(); const s=mineBox.find(x=>x.dataset.c===c.hex); if(s) s.click(); }}); }; panel.appendChild(b); }
  function pickSticker(btn){
    const p=el('div','pop'), c=el('div','card'), g=el('div','grid');
    STICKERS.forEach(s=>{ const b=el('button','cell',s); b.onclick=()=>{ sticker=s; btn.textContent=s; p.remove(); sfx.pop(); }; g.appendChild(b); });
    c.append(el('div','word','⭐ '+tr('Chọn hình dán','Pick a sticker')), g); p.appendChild(c); p.onclick=e=>{ if(e.target===p) p.remove(); };
    document.body.appendChild(p);
  }
  [['↩️',tr('Hoàn tác','Undo'),()=>{ const im=undo.pop(); if(im){ cctx.putImageData(im,0,0); sfx.whoosh(); dirty(); } }],
   ['🖼️',tr('Chọn tranh','Pictures'),()=>gallery()],
   ['💬',tr('Kể về tranh','Tell me about it'),()=>{ sfx.tap(); if(box.querySelector('.pt-talk')){ stopSpeech(); ArtTalk.close(box); return; } const C=ArtTalk.colors(cc); if(!C.length){ say(tr('Cậu vẽ một chút rồi kể cho tớ nghe nhé!','Draw a little, then tell me about it!')); return; } ArtTalk.unhint(box); closeTray(); PaintMix.close(box); ArtLook.close(box); saveNow(); asked.add(artId); talkOf(artId, PICS[pi], C); }],
   ['💾',tr('Tải tranh về','Save picture'),()=>{ say(tr('Nhờ bố mẹ lưu tranh giúp nhé!','Ask a grown-up to save your picture!')); parentGate(download); }],   // bản 234 (MT1a): bảng chia sẻ iOS chỉ mở sau khoá bố mẹ
   ['🗑️',tr('Xoá hết','Clear'),()=>{ snapshot(); cctx.fillStyle='#fff'; cctx.fillRect(0,0,N,N); sfx.whoosh(); }],
   ['✅',tr('Xong','Done'),()=>{ addStar(); sfx.win(); track(true,null); animateOnce(box,'win'); burstAt(box,24);
       say(tr(`${praise()} Bé vẽ đẹp quá!`, `${praise()} What a beautiful picture!`)); }]
  ].forEach(([ic,label,fn])=>{ const b=el('button','tool',ic); b.title=label; b.setAttribute('aria-label',label); b.onclick=fn; panel.appendChild(b); });
  /* chạm giữ một màu: hiện dấu ấm ☀️ / mát ❄️ trên các ô; từ lớp 4 dấu hiện sẵn */
  if(/[4-9]|1[0-2]/.test(String(settings.level))) panel.classList.add('px-warm');
  let holdT=null, held=false, warmT=null; const hold=(s,vi,en)=>{ const w=PAINT_WARM[vi]; if(w) s.dataset.w=w; s.addEventListener('pointerdown',()=>{ held=false; clearTimeout(holdT); holdT=setTimeout(()=>{ held=true; const keep=panel.classList.contains('px-warm') && !warmT; panel.classList.add('px-warm'); if(!keep){ clearTimeout(warmT); warmT=setTimeout(()=>{ panel.classList.remove('px-warm'); warmT=null; },4000); } say(!w ? tr('Màu '+vi+' không ấm cũng không mát.', en+' is neither warm nor cool.') : w==='a' ? tr('Màu '+vi+' là màu ấm.', en+' is a warm colour.') : tr('Màu '+vi+' là màu mát.', en+' is a cool colour.')); },550); }); ['pointerup','pointercancel','pointerleave'].forEach(v=>s.addEventListener(v,()=>clearTimeout(holdT))); s.addEventListener('contextmenu',e=>e.preventDefault()); };
  const swatch=(hex,vi,en,i)=>{
    const s=el('button','sw'+(i===0?' on':'')); s.style.background=hex; s.dataset.c=hex; s.setAttribute('aria-label',tr('Màu '+vi,en)); hold(s,vi,en);
    s.onclick=()=>{ if(held){ held=false; return; } if(color!==hex) color2=color; color=hex; sws.forEach(x=>x.classList.toggle('on',x===s)); animateOnce(s,'tapjump'); sfx.pop();
      if(mode==='eraser'||mode==='rainbow') setMode('brush'); say(tr('Màu '+vi, en)); };
    panel.appendChild(s); return s;
  };
  const sws=PAINT.map(([hex,vi,en],i)=>swatch(hex,vi,en,i)); let mineBox=[];
  /* màu bé tự pha: thêm sau bảng màu */
  function drawMine(){ mineBox.forEach(s=>{ s.remove(); const i=sws.indexOf(s); if(i>=0) sws.splice(i,1); }); mineBox=PaintMix.mine().map(c=>{ const s=swatch(c[0],c[1],c[2],-1); s.classList.add('px-mine'); sws.push(s); return s; }); if(box.isConnected && panel.style.gridTemplateColumns) size(); }
  drawMine(); setMode('fill');

  let gcat=null;
  function gallery(){
    const p=el('div','pop'), c=el('div','card gallery'), groups=el('div','ggroups'), chips=el('div','chips gcats'), g=el('div','grid pics');
    if(!gcat) gcat=PICS[pi].cat||PIC_CATS[0].id;
    const pick=(i,id)=>{ p.remove(); sfx.whoosh(); saveNow(); pi=i; load(id); };
    const blank=el('button','chip','📄 '+tr('Trang trắng','Blank page')); blank.onclick=()=>pick(PICS.findIndex(x=>x.blank));
    const special=()=>gcat==='__look' || gcat==='__print';
    function showLook(){ chips.innerHTML=''; g.innerHTML=''; g.scrollTop=0; [['__look','👀 '+tr('Xem tranh','Look at art')],['__print','🖨️ '+tr('Tranh in','Printing')]].forEach(([k,t])=>{ const b=el('button','chip'+(gcat===k ? ' on' : ''),t); b.dataset.c=k; b.onclick=()=>{ gcat=k; sfx.tap(); showLook(); }; chips.appendChild(b); }); ArtLook.grid(g, gcat==='__print', a=>{ const f=gcat==='__print' ? print : look; p.remove(); sfx.whoosh(); f(a); }); }
    async function showMine(){
      g.innerHTML=''; chips.innerHTML='';
      const recs=await Art.list();
      if(!recs.length){ g.appendChild(el('div','empty',tr('Bé chưa có tranh nào. Tô màu xong, tranh sẽ tự lưu ở đây!','No pictures yet. Your colored pictures are saved here automatically!'))); return; }
      recs.forEach(r=>{
        const i = r.pic ? PICS.findIndex(x=>x.en===r.pic) : PICS.findIndex(x=>x.blank); if(i<0) return;
        const im=new Image(); im.src=URL.createObjectURL(r.thumb); im.style.cssText='width:80%;border-radius:12px'; im.onload=()=>URL.revokeObjectURL(im.src);
        const d=new Date(r.ts), b=el('button','cell mine');
        b.append(im, el('span','pn', ''), el('small','pdate', d.getDate()+'/'+(d.getMonth()+1)));
        b.querySelector('.pn').textContent=r.title || (r.pic ? tr(PICS[i].vi,PICS[i].en) : tr('Tranh tự vẽ','Free drawing'));
        const x=el('span','pdel','✕'); x.title=tr('Xoá tranh','Delete');
        x.onclick=e=>{ e.stopPropagation(); parentGate(async()=>{ await Art.del(r.id); if(r.id===artId){ artId=null; } showMine(); }); };   // bản 234 (MT1a): xoá qua khoá bố mẹ, không hộp hỏi
        const fv=el('span','pfav'+(r.fav ? ' on' : ''), r.fav ? '❤️' : '♡'); fv.title=tr('Tranh bé thích (không bị gỡ khi kho đầy)','Favourite (kept when full)');
        fv.onclick=async e=>{ e.stopPropagation(); sfx.tap(); r.fav=!r.fav; fv.classList.toggle('on', r.fav); fv.textContent=r.fav ? '❤️' : '♡'; await Art.setFav(r.id, r.fav); };
        b.append(x, fv); b.onclick=()=>pick(i, r.id); g.appendChild(b);
      });
    }
    function show(){
      if(gcat==='__mine') return showMine();
      chips.querySelectorAll('.chip[data-c]').forEach(b=>b.classList.toggle('on', b.dataset.c===gcat));
      g.innerHTML=''; g.scrollTop=0;
      PICS.forEach((pc,i)=>{ if(pc.cat!==gcat) return;
        const t=document.createElement('canvas'); t.width=t.height=160; const x=t.getContext('2d');
        x.fillStyle='#fff'; x.fillRect(0,0,160,160); x.scale(0.2,0.2); x.lineWidth=14; x.lineCap='round'; x.lineJoin='round'; x.strokeStyle='#2d2d3a'; x.save(); pc.draw(x); x.restore();
        // tranh kiểu mới đục lỗ trong suốt bên trong nét (shape) → lót giấy trắng phía dưới, không thì giao diện tối lộ nền nút thành khối đen
        x.setTransform(1,0,0,1,0,0); x.globalCompositeOperation='destination-over'; x.fillStyle='#fff'; x.fillRect(0,0,160,160);
        t.style.cssText='width:70%;border-radius:12px';
        const b=el('button','cell'+(i===pi?' cur':'')); b.append(t, el('span','pn',tr(pc.vi,pc.en)));
        b.onclick=()=>pick(i); g.appendChild(b);
      });
    }
    const grpOf=cid=>PIC_GROUPS.find(G=>G.cats.includes(cid))||PIC_GROUPS[0];
    function renderChips(){
      if(special()){ groups.querySelectorAll('.gbtn').forEach(b=>b.classList.toggle('on', b.dataset.g==='__look')); return showLook(); }
      if(gcat==='__mine'){ groups.querySelectorAll('.gbtn').forEach(b=>b.classList.toggle('on', b.dataset.g==='__mine')); return showMine(); }
      const G=grpOf(gcat);
      groups.querySelectorAll('.gbtn').forEach(b=>b.classList.toggle('on', b.dataset.g===G.id));
      chips.innerHTML='';
      PIC_CATS.filter(k=>G.cats.includes(k.id)).forEach(k=>{ const n=PICS.filter(x=>x.cat===k.id).length;
        const b=el('button','chip',`${k.ic} ${tr(k.vi,k.en)} <small>${n}</small>`); b.dataset.c=k.id;
        b.onclick=()=>{ gcat=k.id; sfx.tap(); show(); say(tr(k.vi,k.en)); }; chips.appendChild(b); });
      chips.appendChild(blank); show();
    }
    { const b=el('button','gbtn mine',`⭐ ${tr('Tranh của bé','My pictures')}`); b.dataset.g='__mine';
      b.onclick=()=>{ saveNow(); gcat='__mine'; sfx.tap(); renderChips(); say(tr('Tranh của bé','My pictures')); }; groups.appendChild(b); }
    PIC_GROUPS.forEach(G=>{ const b=el('button','gbtn',`${G.ic} ${tr(G.vi,G.en)}`); b.dataset.g=G.id;
      b.onclick=()=>{ gcat=G.cats[0]; sfx.tap(); renderChips(); say(tr(G.vi,G.en)); }; groups.appendChild(b); });
    { const b=el('button','gbtn',`👀 ${tr('Xem và in','Look & print')}`); b.dataset.g='__look'; b.onclick=()=>{ gcat='__look'; sfx.tap(); renderChips(); say(tr('Xem tranh, in tranh','Look at art and print')); }; groups.appendChild(b); }
    renderChips();
    c.append(el('div','word','🖼️ '+tr('Chọn tranh','Choose a picture')), groups, chips, g); p.appendChild(c);
    p.onclick=e=>{ if(e.target===p) p.remove(); };
    c.style.width='min(92vw,900px)';
    document.body.appendChild(p);
  }
  function download(){
    const out=document.createElement('canvas'); out.width=out.height=N; const o=out.getContext('2d');
    o.fillStyle='#fff'; o.fillRect(0,0,N,N); o.drawImage(cc,0,0); o.drawImage(lc,0,0);
    const d=new Date(), name=`be-hoc-vui-${PICS[pi].en.replace(/^(the|a) /,'').replace(/\s+/g,'-')}-${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}-${d.getHours()}${d.getMinutes()}.png`;
    out.toBlob(async blob=>{
      if(!blob) return;
      const file=new File([blob], name, {type:'image/png'});
      try{
        if(navigator.canShare && navigator.canShare({files:[file]})){ await navigator.share({files:[file], title:'Bé Học Vui'}); sfx.good(); return; }
      }catch(e){ if(e && e.name==='AbortError') return; }
      const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click();
      setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); }, 4000); sfx.good();
      say(tr('Đã lưu tranh của bé!','Your picture is saved!'));
    }, 'image/png');
  }
  /* ----- bố cục: tự tính cỡ nút và cỡ tranh ----- */
  function size(){
    const r=stage.getBoundingClientRect(), land=r.width>=r.height, n=panel.children.length, gap=!land && r.width<400 ? 6 : 8; panel.style.gap=gap+'px';
    let sw, cols;
    if(land){
      for(cols=2; cols<=8; cols++){ const rows=Math.ceil(n/cols); sw=Math.min(58,(r.height-22-(rows-1)*gap)/rows); if(sw>=44) break; }
    } else {
      sw=Math.max(36, Math.min(54, (r.width-12)/9 - gap)); cols=Math.floor((r.width-12+gap)/(sw+gap));
    }
    sw=Math.floor(Math.max(34,sw));
    panel.style.setProperty('--sw', sw+'px'); panel.style.gridTemplateColumns=`repeat(${cols}, ${sw}px)`;
    if(!land){ /* bản 234 (MT1a): nút thật có thể rộng hơn --sw (cỡ tối thiểu chung của nút) – đo rồi tính lại số cột để không cắt mép phải / cuộn ngang (trừ cả lề trong 2×4 px) */
      const real=Math.max(sw, ...[...panel.children].map(b=>b.offsetWidth)), c2=Math.max(1, Math.floor((r.width-12-8+gap)/(real+gap)));
      if(real>sw || c2<cols){ cols=c2; panel.style.gridTemplateColumns=`repeat(${cols}, ${real}px)`; } }
    const pr=panel.getBoundingClientRect();
    const s = land ? Math.min(r.height-12, r.width-pr.width-30) : Math.min(r.width-12, r.height-pr.height-24);
    box.style.width=box.style.height=Math.max(180,s)+'px';
  }
  window.addEventListener('resize', size);
  /* mở từ Góc của bé: vào thẳng tranh bé chạm (tô tiếp) hoặc tranh gấu nhờ */
  const want=Corner.take(); let wantId;
  if(want){ const i = want.pic ? PICS.findIndex(x=>x.en===want.pic) : PICS.findIndex(x=>x.blank); if(i>=0){ pi=i; wantId=want.id; } }
  size(); load(wantId);
  return ()=>{ window.removeEventListener('resize', size); saveNow(); };
}
GAMES.color = {ic:'🎨', vi:'Phòng vẽ', en:'Art Studio', bg:'#ba68c8', start:startPaint, mascot:false};
