'use strict';
/* =========================================================
   🧸 EW3 (bản 209): NHÂN VẬT RỐI GIẤY VẼ BẰNG CODE cho phim tiếng Anh (mầm non – lớp 5)
   - Mỗi nhân vật là một bộ khớp 2D: đầu, thân, hai tay, hai chân (+ tai, đuôi, tóc, áo tuỳ nhân vật), viền nâu sẫm, màu pastel.
   - Tư thế theo động tác của phim (ACTS): idle, wave, hold, show, point, hug, eat, jump, run, walk, dance, clap, sleep,
     touch:<bộ phận>, listen, think, give, happy; tâm trạng feel:sad|surprised|sleepy|think.
   - Đổi tư thế mượt (~300 ms), nháy mắt ngẫu nhiên 3–6 giây, miệng mở theo mức tiếng (EnScene truyền vào 0..1).
   - Không tệp ảnh, không bộ lọc canvas, không đổ bóng mờ: chỉ hình cơ bản → nhẹ, chạy offline.
   Dùng: EnFig.has('fox'); EnFig.draw(ctx, 'fox', {x, y, h, facing, pose, arg, t, mouth, mood, st, alpha}) → {hand:[x,y], hands:[[x,y],[x,y]]}
   ========================================================= */
const EnFig = {
  INK:'#5b3a2e', EYE:'#3b2a22', W:0.026,
  DEF:{
    fox:   {k:'animal', fur:'#f29a5b', belly:'#fff1dc', ear:'pointy', earIn:'#fff1dc', earTip:'#6b4030', tail:'fox', snout:'#fff1dc', nose:'#4a2f25', feet:'#6b4030', socks:'#6b4030', muzzle:'long', slant:true},
    bear:  {k:'animal', fur:'#b7835a', belly:'#e7c9a6', ear:'round', earIn:'#e7c9a6', tail:'stub', snout:'#e7c9a6', nose:'#4a2f25'},
    bunny: {k:'animal', fur:'#fbf6ef', belly:'#ffffff', ear:'long', earIn:'#f7b7c8', tail:'puff', snout:'#ffffff', nose:'#f08fa8'},
    cat:   {k:'animal', fur:'#f3b562', belly:'#fff3df', ear:'pointy', earIn:'#f7c6c6', tail:'cat', nose:'#e88a9a', whisk:true, stripes:'#d98b3a'},
    dog:   {k:'animal', fur:'#d9a46c', belly:'#fff3df', ear:'floppy', earIn:'#9c6a43', tail:'dog', snout:'#fff3df', nose:'#3e2a22'},
    monkey:{k:'animal', fur:'#9a6a4a', belly:'#f1d2b0', ear:'side', earIn:'#f1d2b0', tail:'monkey', face:'#f1d2b0', nose:'#6b4430'},
    frog:  {k:'animal', fur:'#7cc96b', belly:'#d8f0b8', ear:'frog', tail:'', nose:'', wide:true},
    duck:  {k:'bird', fur:'#ffe27a', belly:'#fff3b0', beak:'#f59a3a', feet:'#f59a3a'},
    bird:  {k:'bird', fur:'#7ec8f0', belly:'#fff3df', beak:'#f5b13a', feet:'#f59a3a', small:true},
    nam:   {k:'kid', skin:'#f6d2b0', hair:'#4a3020', hairStyle:'boy', shirt:'#6fb3e8', pants:'#4f6fa8', shoe:'#5a4a40'},
    mai:   {k:'kid', skin:'#f6d2b0', hair:'#2e2420', hairStyle:'pigtails', shirt:'#f49ac1', pants:'#f7d36a', bow:'#ff7aa8', skirt:true, shoe:'#d0607e'},
    mom:   {k:'adult', skin:'#f3cba7', hair:'#3a2a22', hairStyle:'long', shirt:'#c79be0', pants:'#8a6fb3', skirt:true, shoe:'#6b4a6a'},
    dad:   {k:'adult', skin:'#eec29c', hair:'#2a211c', hairStyle:'short', shirt:'#7cc6a4', pants:'#556b8a', shoe:'#4a3a30'},
    baby:  {k:'baby', skin:'#f8d8bb', hair:'#6b4a30', hairStyle:'tuft', shirt:'#fff1a8', pants:'#fff1a8', shoe:'#f2c46a'},
    grandma:{k:'adult', skin:'#f0c8a4', hair:'#d8d4d0', hairStyle:'bun', shirt:'#e79a8c', pants:'#9c7a6a', skirt:true, glasses:true, shoe:'#6b4a3a'},
    grandpa:{k:'adult', skin:'#eec29c', hair:'#d8d4d0', hairStyle:'bald', shirt:'#a3b8d8', pants:'#6a6a7a', glasses:true, shoe:'#4a3a30'} },
  /* khung xương theo dáng: đơn vị = chiều cao nhân vật, gốc ở giữa hai bàn chân, y âm là lên trên */
  RIG:{
    animal:{hr:.21, hy:-.73, by:-.40, bx:.16, bry:.17, sy:-.50, sx:.13, py:-.26, px:.075, at:.075, lt:.09, al:.25},
    kid:   {hr:.20, hy:-.76, by:-.42, bx:.14, bry:.17, sy:-.53, sx:.13, py:-.27, px:.07, at:.065, lt:.085, al:.26},
    adult: {hr:.155, hy:-.835, by:-.52, bx:.14, bry:.21, sy:-.66, sx:.135, py:-.32, px:.07, at:.06, lt:.08, al:.31},
    baby:  {hr:.25, hy:-.68, by:-.33, bx:.17, bry:.15, sy:-.42, sx:.13, py:-.2, px:.075, at:.075, lt:.09, al:.2},
    bird:  {hr:.18, hy:-.72, by:-.38, bx:.2, bry:.21, sy:-.47, sx:.17, py:-.18, px:.06, at:.1, lt:.03, al:.2} },
  has(n){ return !!this.DEF[n]; },
  /* bản 220: ảnh nhỏ dạng CANVAS (không mã hoá PNG – toDataURL/toBlob tốn ~350 ms ở máy chậm): vẽ một lần vào bản gốc, mỗi chỗ dùng chép lại bằng drawImage */
  masters:{},
  iconCanvas(n, px=128, full=false){ const k=n+px+(full?'f':''); let m=this.masters[k];
    if(!m){ m=document.createElement('canvas'); m.width=m.height=px; try{ const x=m.getContext('2d'), D=this.DEF[n], R=this.RIG[D.k], h=px*0.5/(R.hr*1.25+0.02);
      if(full) this.draw(x, n, {x:px*0.5, y:px*0.97, h:px*(D.ear==='long' ? 0.72 : 0.84), facing:1, pose:'idle', t:0.4, st:{bn:99}});   // cả người (thẻ từ)
      else this.draw(x, n, {x:px/2, y:px*0.5-(R.hy*h), h:h*0.9, facing:1, pose:'idle', t:0.4, st:{bn:99}}); }catch(e){} this.masters[k]=m; }
    const c=document.createElement('canvas'); c.width=c.height=px; try{ c.getContext('2d').drawImage(m, 0, 0); }catch(e){} return c; },
  names(){ return Object.keys(this.DEF); },
  stats:{draws:0, mouthMax:{}, blinks:0},
  /* tư thế → vị trí hai bàn tay, hai bàn chân, độ nhún, nghiêng đầu, mắt */
  pose(R, p, arg, t){ const sx=R.sx, sy=R.sy, al=R.al, hy=R.hy, hr=R.hr;
    const o={L:[-sx-.05, sy+al*.92], Rr:[sx+.05, sy+al*.92], lf:[-R.px-.02, 0], rf:[R.px+.02, 0], dy:Math.sin(t*2)*.004, tilt:0, eyes:'', prop:null};
    const sw=(f, a)=>Math.sin(t*f)*a;
    switch(p){
      case 'wave': o.Rr=[sx+.13+sw(8, .04), sy-.2]; break;
      case 'hold': o.Rr=[sx+.19, sy+.05]; break;
      case 'give': o.Rr=[sx+.27, sy+.02]; break;
      case 'show': o.L=[-.08, sy+.08]; o.Rr=[.08, sy+.08]; o.prop=[0, sy+.02]; break;
      case 'point': o.Rr=[sx+.27, sy-.04]; break;
      case 'fly': o.Rr=[sx+.12, sy-.24]; break;
      case 'hug': o.L=[.07, sy+.11]; o.Rr=[-.07, sy+.11]; o.prop=[0, sy+.05]; break;
      case 'eat': o.Rr=[.07, hy+hr*.75]; break;
      case 'jump': case 'happy': { const j=Math.abs(Math.sin(t*6)); o.L=[-sx-.1, sy-.2]; o.Rr=[sx+.1, sy-.2]; o.dy=-j*(p==='jump' ? .12 : .05); o.lf=[-R.px-.05, -j*.03]; o.rf=[R.px+.05, -j*.03]; break; }
      case 'run': case 'walk': case 'enter': case 'exit': { const f=p==='run' ? 11 : 6, s=Math.sin(t*f), a=p==='run' ? .1 : .06;
        o.L=[-sx-.04+s*a, sy+al*.85]; o.Rr=[sx+.04-s*a, sy+al*.85]; o.lf=[-R.px-s*a, -Math.max(0, s)*.05]; o.rf=[R.px+s*a, -Math.max(0, -s)*.05]; o.dy=-Math.abs(s)*.02; break; }
      case 'dance': { const s=Math.sin(t*5); o.L=[-sx-.1, sy-(s>0 ? .2 : -.02)]; o.Rr=[sx+.1, sy-(s>0 ? -.02 : .2)]; o.tilt=s*.1; o.dy=-Math.abs(s)*.04; break; }
      case 'clap': { const c=Math.abs(Math.sin(t*7)); o.L=[-.03-c*.07, sy+.04]; o.Rr=[.03+c*.07, sy+.04]; break; }
      case 'sit': o.L=[-sx+.03, sy+al*.62]; o.Rr=[sx-.03, sy+al*.62]; o.lf=[-R.px-.07, 0]; o.rf=[R.px+.07, 0]; break;   // bản 219: ngồi thả chân (Nhà của bé)
      case 'sleep': o.tilt=.25; o.eyes='closed'; break;
      case 'listen': o.Rr=[hr*1.05, hy+.01]; o.tilt=-.14; break;
      case 'think': o.Rr=[.05, hy+hr*1.1]; o.eyes='up'; o.tilt=.06; break;
      case 'touch': { const T={head:[.06, hy-hr*1.02], hair:[.05, hy-hr*1.02], face:[hr*.78, hy+.01], nose:[.03, hy+hr*.38], ear:[hr*1.0, hy-hr*.15], ears:[hr*1.0, hy-hr*.15],
          eye:[hr*.42, hy-.01], eyes:[hr*.42, hy-.01], mouth:[.03, hy+hr*.62], hand:[.05, sy+.1], hands:[.05, sy+.1], foot:[sx+.04, -.06], feet:[sx+.04, -.06], tummy:[.04, R.by]};
        o.Rr=T[arg] || [sx+.12, sy]; if(arg==='hand' || arg==='hands') o.L=[-.02, sy+.1]; if(arg==='foot' || arg==='feet') o.dy=.02; break; }
    }
    return o; },
  /* hình cơ bản – mọi nét viền cùng màu nâu sẫm */
  cap(x, a, b, c, d, th, col){ x.lineCap='round'; x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.strokeStyle=this.INK; x.lineWidth=th+this.W*1.6; x.stroke(); x.strokeStyle=col; x.lineWidth=th; x.stroke(); },
  ell(x, cx, cy, rx, ry, col, rot=0, line=true){ x.beginPath(); x.ellipse(cx, cy, Math.max(.001, rx), Math.max(.001, ry), rot, 0, Math.PI*2); x.fillStyle=col; x.fill(); if(line){ x.strokeStyle=this.INK; x.lineWidth=this.W; x.stroke(); } },
  tri(x, pts, col, line=true){ x.beginPath(); x.moveTo(pts[0], pts[1]); for(let i=2;i<pts.length;i+=2) x.lineTo(pts[i], pts[i+1]); x.closePath(); x.fillStyle=col; x.fill(); if(line){ x.strokeStyle=this.INK; x.lineWidth=this.W; x.lineJoin='round'; x.stroke(); } },
  lerp(a, b, k){ return [a[0]+(b[0]-a[0])*k, a[1]+(b[1]-a[1])*k]; },
  /* vẽ một nhân vật; st giữ trạng thái riêng (vị trí tay đang chuyển, lần nháy mắt tới) */
  draw(ctx, name, o){
    const D=this.DEF[name]; if(!D) return null; const R=this.RIG[D.k], t=o.t || 0, st=o.st || {}, h=o.h, f=o.facing<0 ? -1 : 1;
    const P=this.pose(R, o.pose || 'idle', o.arg, t);
    /* chuyển tư thế mượt (~300 ms) */
    const dt=Math.min(.1, Math.max(0, t-(st.lt==null ? t : st.lt))); st.lt=t; const k=st.L ? 1-Math.exp(-dt/.09) : 1;
    for(const n of ['L', 'Rr', 'lf', 'rf']) st[n]=st[n] ? this.lerp(st[n], P[n], k) : P[n].slice();
    st.tilt=(st.tilt==null ? P.tilt : st.tilt+(P.tilt-st.tilt)*k); st.dy=(st.dy==null ? P.dy : st.dy+(P.dy-st.dy)*Math.min(1, k*2));
    /* nháy mắt 3–6 giây một lần, 120 ms */
    if(st.bn==null) st.bn=t+1+Math.random()*3;
    let blink=false; if(t>=st.bn){ blink=true; if(t>st.bn+.12){ st.bn=t+3+Math.random()*3; this.stats.blinks++; } }
    st.blinkOn=blink;
    const m=Math.max(0, Math.min(1, o.mouth || 0)); this.stats.draws++; if(m>(this.stats.mouthMax[name] || 0)) this.stats.mouthMax[name]=m;
    const x=ctx; x.save(); x.globalAlpha=o.alpha==null ? 1 : o.alpha; x.translate(o.x, o.y+st.dy*h); x.scale(h*f, h);
    if(o.rot) x.rotate(o.rot*f);
    const hy=R.hy, hr=R.hr, skin=D.skin || D.fur, isH=!!D.skin, bird=D.k==='bird';
    /* đuôi (sau thân) */
    if(D.tail==='fox'){ x.save(); x.translate(-R.bx-.08, R.by+.05); x.rotate(-.75); this.ell(x, 0, 0, .19, .085, D.fur); this.ell(x, -.13, 0, .065, .06, '#fff8ee', 0, false); x.restore(); }
    else if(D.tail==='cat' || D.tail==='monkey'){ x.lineCap='round'; x.beginPath(); x.moveTo(-R.bx+.02, R.by+.1); x.quadraticCurveTo(-R.bx-.2, R.by+.05, -R.bx-.12, R.by-(D.tail==='monkey' ? .25 : .18)); x.strokeStyle=this.INK; x.lineWidth=.05; x.stroke(); x.strokeStyle=D.fur; x.lineWidth=.03; x.stroke(); }
    else if(D.tail==='dog'){ this.cap(x, -R.bx+.02, R.by+.06, -R.bx-.08, R.by-.06, .04, D.fur); }
    else if(D.tail==='puff') this.ell(x, -R.bx-.01, R.by+.09, .055, .055, '#ffffff');
    else if(D.tail==='stub') this.ell(x, -R.bx-.01, R.by+.1, .04, .035, D.fur);
    /* tóc dài phía sau đầu */
    if(D.hairStyle==='long'){ x.save(); x.translate(0, hy+hr); x.rotate(st.tilt); x.translate(0, -hy-hr); this.ell(x, 0, hy+hr*.5, hr*1.15, hr*1.45, D.hair); x.restore(); }
    /* chân */
    const legCol=isH ? D.pants : bird ? D.feet : D.fur;
    for(const [hx, ft] of [[-R.px, st.lf], [R.px, st.rf]]){ this.cap(x, hx, R.py, ft[0], ft[1]-(bird ? .03 : .045), R.lt, legCol);
      if(D.socks){ const k=.45, sx2=hx+(ft[0]-hx)*k, sy2=R.py+(ft[1]-.045-R.py)*k; this.cap(x, sx2, sy2, ft[0], ft[1]-.045, R.lt, D.socks); }
      this.ell(x, ft[0]+(ft[0]<0 ? -.02 : .02), ft[1]-.02, bird ? .05 : .055, .03, isH ? D.shoe : bird ? D.feet : D.feet || D.fur); }
    /* thân */
    this.ell(x, 0, R.by, R.bx, R.bry, isH ? D.shirt : D.fur);
    if(D.skirt) this.tri(x, [-R.bx*.85, R.py+.02, R.bx*.85, R.py+.02, R.bx*1.15, R.py+.12, -R.bx*1.15, R.py+.12], D.pants);
    if(!isH && D.belly) this.ell(x, 0, R.by+R.bry*.15, R.bx*.62, R.bry*.7, D.belly, 0, false);
    if(D.stripes){ x.strokeStyle=D.stripes; x.lineWidth=.018; for(const s of [-1, 1]){ x.beginPath(); x.moveTo(s*R.bx*.95, R.by-.05); x.lineTo(s*R.bx*.6, R.by-.03); x.stroke(); } }
    /* tay (cánh với chim) */
    const armCol=isH ? D.shirt : D.fur, hands=[];
    for(const [s, hd] of [[-1, st.L], [1, st.Rr]]){ const sh=[s*R.sx, R.sy];
      if(bird){ x.save(); x.translate(sh[0], sh[1]); const ang=Math.atan2(hd[1]-sh[1], hd[0]-sh[0]); x.rotate(ang); this.ell(x, R.al*.5, 0, R.al*.55, .055, D.fur); x.restore(); }
      else { this.cap(x, sh[0], sh[1], hd[0], hd[1], R.at, armCol); this.ell(x, hd[0], hd[1], R.at*.62, R.at*.62, skin); }
      hands.push(hd); }
    /* đầu (nghiêng quanh cổ) */
    x.save(); x.translate(0, hy+hr); x.rotate(st.tilt); x.translate(0, -hy-hr);
    const ear=D.ear;
    if(ear==='pointy') for(const s of [-1, 1]){ this.tri(x, [s*hr*.25, hy-hr*.75, s*hr*.95, hy-hr*.35, s*hr*.82, hy-hr*1.35], D.fur); this.tri(x, [s*hr*.42, hy-hr*.8, s*hr*.82, hy-hr*.55, s*hr*.78, hy-hr*1.12], D.earIn, false);
      if(D.earTip) this.tri(x, [s*hr*.62, hy-hr*1.08, s*hr*.89, hy-hr*.98, s*hr*.82, hy-hr*1.35], D.earTip, false); }
    else if(ear==='round') for(const s of [-1, 1]){ this.ell(x, s*hr*.78, hy-hr*.78, hr*.34, hr*.34, D.fur); this.ell(x, s*hr*.78, hy-hr*.78, hr*.18, hr*.18, D.earIn, 0, false); }
    else if(ear==='long') for(const s of [-1, 1]){ this.ell(x, s*hr*.38, hy-hr*1.45, hr*.24, hr*.7, D.fur, s*.12); this.ell(x, s*hr*.38, hy-hr*1.42, hr*.11, hr*.5, D.earIn, s*.12, false); }
    else if(ear==='side') for(const s of [-1, 1]){ this.ell(x, s*hr*1.02, hy, hr*.3, hr*.3, D.fur); this.ell(x, s*hr*1.02, hy, hr*.17, hr*.17, D.earIn, 0, false); }
    if(bird && !D.small) this.ell(x, 0, hy-hr*1.0, hr*.12, hr*.2, D.fur, .3);   // chỏm lông vịt
    this.ell(x, 0, hy, hr*(D.wide ? 1.18 : 1), hr*(D.wide ? .86 : 1), isH ? skin : D.fur);
    if(ear==='floppy') for(const s of [-1, 1]) this.ell(x, s*hr*.92, hy+hr*.1, hr*.26, hr*.55, D.earIn, s*.35);
    if(D.face) this.ell(x, 0, hy+hr*.25, hr*.7, hr*.62, D.face, 0, false);
    /* tóc */
    if(isH) this.hair(x, D, hr, hy);
    /* mắt */
    const mood=o.mood || '', ey=hy-hr*(D.ear==='frog' ? .55 : .05), ex=hr*(D.wide ? .5 : .38), er=hr*(mood==='surprised' ? .19 : .15);
    if(ear==='frog') for(const s of [-1, 1]) this.ell(x, s*ex, ey, hr*.3, hr*.3, D.fur);
    const closed=blink || P.eyes==='closed' || mood==='sleepy';
    for(const s of [-1, 1]){ const cx=s*ex;
      if(closed){ x.beginPath(); x.arc(cx, ey, er*.8, .2, Math.PI-.2); x.strokeStyle=this.EYE; x.lineWidth=this.W*.9; x.stroke(); }
      else if(mood==='happy'){ x.beginPath(); x.arc(cx, ey+er*.4, er*.8, Math.PI+.25, -.25); x.strokeStyle=this.EYE; x.lineWidth=this.W; x.stroke(); }
      else { if(mood==='surprised' || ear==='frog') this.ell(x, cx, ey, er*1.15, er*1.15, '#ffffff', 0, false);
        const up=P.eyes==='up' ? -er*.35 : 0; this.ell(x, cx, ey+up, er*(D.slant ? .82 : .72), er*(mood==='surprised' ? .72 : D.slant ? .62 : .85), this.EYE, D.slant ? -s*.35 : 0, false); this.ell(x, cx+er*.25, ey+up-er*.3, er*.26, er*.26, '#ffffff', 0, false); }
      if(mood==='sad'){ x.beginPath(); x.moveTo(cx-s*er*.9, ey-er*2.0); x.lineTo(cx+s*er*.8, ey-er*1.55); x.strokeStyle=this.EYE; x.lineWidth=this.W*.8; x.stroke(); } }
    if(D.glasses) for(const s of [-1, 1]){ x.beginPath(); x.arc(s*ex, ey, er*1.45, 0, Math.PI*2); x.strokeStyle=this.INK; x.lineWidth=this.W*.7; x.stroke(); }
    /* má hồng */
    if(!bird && ear!=='frog') for(const s of [-1, 1]) this.ell(x, s*hr*.62, ey+hr*.38, hr*.15, hr*.09, 'rgba(244,143,177,.45)', 0, false);
    /* mõm, mũi, miệng / mỏ */
    const sad=mood==='sad', oh=mood==='surprised';
    if(bird){ const by=hy+hr*.22, op=m*.12*hr*2;
      if(!D.small){ this.ell(x, 0, by+hr*.04, hr*.46, hr*.17, D.beak); if(op>.004) this.ell(x, 0, by+hr*.2+op, hr*.36, hr*.1, D.beak); }   // vịt: mỏ dẹt, rộng
      else { this.tri(x, [-hr*.32, by-hr*.06, hr*.32, by-hr*.06, 0, by+hr*.2], D.beak); if(op>.004) this.tri(x, [-hr*.24, by+hr*.02+op, hr*.24, by+hr*.02+op, 0, by+hr*.28+op], D.beak); } }
    else { const sn=D.snout && !isH;
      if(D.muzzle==='long'){ this.tri(x, [-hr*.95, hy+hr*.05, hr*.95, hy+hr*.05, hr*.35, hy+hr*.75, 0, hy+hr*.92, -hr*.35, hy+hr*.75], D.snout, false); this.ell(x, 0, hy+hr*1.05, hr*.38, hr*.2, D.snout, 0, false); }   // má trắng chạy xuống cổ
      else if(sn) this.ell(x, 0, hy+hr*.42, hr*.42, hr*.3, D.snout, 0, false);
      const lm=D.muzzle==='long'; if(D.nose) this.ell(x, 0, hy+hr*(lm ? .6 : sn ? .28 : .3), hr*(lm ? .13 : .11), hr*.09, D.nose, 0, false);
      if(isH){ x.beginPath(); x.arc(0, hy+hr*.25, hr*.05, .3, Math.PI-.3); x.strokeStyle='rgba(91,58,46,.5)'; x.lineWidth=this.W*.6; x.stroke(); }
      const my=hy+hr*(lm ? .76 : sn ? .56 : isH ? .5 : .45), mw=hr*(ear==='frog' ? .5 : .24);
      if(m>.08 || oh){ const mh=oh ? hr*.14 : hr*.06+m*hr*.2; this.ell(x, 0, my+mh*.4, oh ? mh*.8 : mw*.75, mh, '#8a3b3b', 0, false); if(!oh && m>.3) this.ell(x, 0, my+mh*.85, mw*.4, mh*.35, '#f28b9a', 0, false); }
      else { x.beginPath(); if(sad) x.arc(0, my+mw*.7, mw*.6, Math.PI+.5, -.5); else x.arc(0, my-mw*.35, mw*.7, .45, Math.PI-.45); x.strokeStyle=this.EYE; x.lineWidth=this.W*.85; x.stroke(); }
      if(D.whisk){ x.strokeStyle='rgba(91,58,46,.6)'; x.lineWidth=this.W*.5; for(const s of [-1, 1]) for(const d of [-.06, .04]){ x.beginPath(); x.moveTo(s*hr*.35, hy+hr*.38); x.lineTo(s*hr*.95, hy+hr*.38+d*hr*3); x.stroke(); } } }
    x.restore();
    x.restore();
    /* vị trí bàn tay theo toạ độ màn hình (để đặt đồ vật) */
    const scr=p=>[o.x+p[0]*h*f, o.y+(p[1]+st.dy)*h];
    return {hand:scr(st.Rr), hands:[scr(st.L), scr(st.Rr)], prop:P.prop ? scr(P.prop) : null, head:scr([0, hy]), top:o.y+(hy-hr*1.2+st.dy)*h, size:h}; },
  hair(x, D, hr, hy){ const c=D.hair, s=D.hairStyle;
    if(s==='bald'){ for(const k of [-1, 1]) this.ell(x, k*hr*.9, hy-hr*.15, hr*.2, hr*.32, c); return; }
    if(s==='tuft'){ x.beginPath(); x.moveTo(-hr*.1, hy-hr*.95); x.quadraticCurveTo(hr*.1, hy-hr*1.35, hr*.22, hy-hr*1.05); x.strokeStyle=this.INK; x.lineWidth=.03; x.stroke(); x.strokeStyle=c; x.lineWidth=.018; x.stroke(); return; }
    x.beginPath(); x.arc(0, hy, hr*1.04, Math.PI*1.05, Math.PI*1.95); x.quadraticCurveTo(hr*.5, hy-hr*.45, 0, hy-hr*.55); x.quadraticCurveTo(-hr*.6, hy-hr*.4, -hr*1.02, hy-hr*.15); x.closePath(); x.fillStyle=c; x.fill(); x.strokeStyle=this.INK; x.lineWidth=this.W; x.stroke();
    if(s==='boy') this.tri(x, [-hr*.1, hy-hr*.95, hr*.25, hy-hr*1.25, hr*.3, hy-hr*.9], c);
    if(s==='pigtails'){ for(const k of [-1, 1]) this.ell(x, k*hr*1.12, hy+hr*.1, hr*.28, hr*.4, c); this.tri(x, [hr*.55, hy-hr*.85, hr*.95, hy-hr*1.05, hr*.95, hy-hr*.65], D.bow); this.tri(x, [hr*.55, hy-hr*.85, hr*.2, hy-hr*1.08, hr*.2, hy-hr*.62], D.bow); }
    if(s==='bun') this.ell(x, 0, hy-hr*1.12, hr*.34, hr*.28, c); }
};
