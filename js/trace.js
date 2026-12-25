'use strict';
/* =========================================================
   10. TẬP TÔ CHỮ & SỐ: bé dùng ngón tay tô theo nét chấm
   ========================================================= */
function traceView(area, kind, start){
  const S=600;
  // bản 185: kind 'en' = 13 chữ cái tiếng Anh lớp 1 (EN_G1_LETTERS, js/english-world.js) – chữ thường, nói âm qua từ ví dụ, không đọc tên chữ
  const list = kind==='net' ? TRACE_NET.map(N=>({ch:N.id, NET:N})) : kind==='num' ? [...Array(10).keys()].map(n=>({ch:String(n), n})) : kind==='van' ? VAN1.map(([v,ws])=>({ch:v, V:ws[0]})) : kind==='en' ? EN_G1_LETTERS.map(E=>({ch:E[0], E})) : LETTERS().map(L=>({ch:L[0], L}));
  let idx = kind==='num' ? 1 : 0; if(start!=null){ const i=list.findIndex(x=>x.ch===start); if(i>=0) idx=i; }
  const wrap=el('div','twrap'), box=el('div','canvasbox'), side=el('div','tside');
  const gc=document.createElement('canvas'), dc=document.createElement('canvas'), ic=document.createElement('canvas');
  gc.width=gc.height=dc.width=dc.height=ic.width=ic.height=S; gc.className='lines'; gc.style.pointerEvents='none'; dc.className='lines tdemo';
  box.append(gc, dc, ic); wrap.append(box, side); area.appendChild(wrap);
  const g=gc.getContext('2d'), k=ic.getContext('2d'), dk=dc.getContext('2d');
  const ex=el('div','tex'), exw=el('div','texw'), tools=el('div','ttools');
  side.append(ex, exw, tools);
  let targets=[], zone=null, pts=0, outPts=0, done=false, hue=0, lineW=30, reach=60, path=[];
  const trk=Reward.tracker(area, 3);   // tô xong 3 chữ = 1 lượt
  const font = F => `900 ${F}px ui-rounded,"Arial Rounded MT Bold","Segoe UI",Arial,sans-serif`;
  const talkOf = it => it.NET ? 'nét '+it.NET.vi : it.E ? tr(`chữ ${it.ch} tiếng Anh`, `the letter ${it.ch}`) : it.V ? `vần ${it.ch}` : it.L ? (LANG==='en' ? `${it.L[1]}` : `chữ ${it.L[1]}`) : tr(`số ${num(it.n)}`, `number ${num(it.n)}`);
  const talkDone = it => it.NET ? `Nét ${it.NET.vi}, giống ${it.NET.like}. Con kéo nét ${it.NET.vi} rất đều tay!` : it.E ? {lang:'en', text:it.E[1].slice(0, 3).map(w=>w[1]).join(', ')} : it.V ? `vần ${it.ch}, ${it.V[1]}` : it.L ? letterTalk(it.L) : tr(`Số ${num(it.n)}`, `Number ${num(it.n)}`);

  function draw(){
    const it=list[idx]; done=false; pts=0; outPts=0; path=[];
    k.clearRect(0,0,S,S); g.clearRect(0,0,S,S);
    if(it.NET) return drawNet(it);
    // tính cỡ chữ vừa khung
    g.font=font(400); let m=g.measureText(it.ch);
    const h=(m.actualBoundingBoxAscent||300)+(m.actualBoundingBoxDescent||0), w=m.width||300;
    const F=Math.floor(400*Math.min(470/h, 470/w)); g.font=font(F); m=g.measureText(it.ch);
    const asc=m.actualBoundingBoxAscent||F*0.72, desc=m.actualBoundingBoxDescent||0;
    const y=S/2+(asc-desc)/2; g.textAlign='center'; g.textBaseline='alphabetic';
    lineW=Math.max(26, F*0.085);
    g.fillStyle='#e9ecf7'; g.fillText(it.ch,S/2,y);
    g.setLineDash([12,10]); g.lineWidth=5; g.strokeStyle='#9aa3cc'; g.lineJoin='round'; g.strokeText(it.ch,S/2,y); g.setLineDash([]);
    // điểm cần tô và vùng cho phép
    const off=document.createElement('canvas'); off.width=off.height=S; const o=off.getContext('2d');
    o.font=font(F); o.textAlign='center'; o.fillText(it.ch,S/2,y);
    const td=o.getImageData(0,0,S,S).data; targets=skeleton(td);
    glyphN=0; for(let yy=0;yy<S;yy+=6) for(let xx=0;xx<S;xx+=6) if(td[(yy*S+xx)*4+3]>128) glyphN++;
    o.lineWidth=lineW+20; o.lineJoin='round'; o.strokeText(it.ch,S/2,y);
    zone=o.getImageData(0,0,S,S).data; window.__traceT=targets;
    // hướng nét (bản 125): số thứ tự ở điểm bắt đầu, mũi tên chỉ hướng, bút mẫu chạy theo từng nét
    strokesPx=[]; const SD=!it.V && STROKES[it.ch]; window.__curTrace=it.ch;
    if(SD){ const mb=g.measureText(STROKE_BASE[it.ch]||it.ch);
      const L=S/2-(mb.actualBoundingBoxLeft||mb.width/2), R=S/2+(mb.actualBoundingBoxRight||mb.width/2), T=y-(mb.actualBoundingBoxAscent||F*0.72), B=y+(mb.actualBoundingBoxDescent||0);
      const inset=lineW*0.15, mp=([u,v])=>[L+inset+u*(R-L-2*inset), T+inset+v*(B-T-2*inset)];
      // kéo từng điểm về đường giữa nét chữ thật (xương chữ) cho khớp với font đang dùng; dấu (y<0, x>1) giữ nguyên
      const lim=(halfW*0.9)**2, snap=([u,v])=>{ const q=mp([u,v]); if(v<-.02 || u>1.02) return q; let best=null, bd=lim; for(const t of targets){ const d=(t[0]-q[0])**2+(t[1]-q[1])**2; if(d<bd){ bd=d; best=t; } } return best ? [best[0], best[1]] : q; };
      strokesPx=SD.map(st=>st.map(snap)); drawGuides(); }
    window.__curStrokes=strokesPx.length;
    demo();
    reach=halfW*0.8+lineW*0.5;
    // gợi ý bên cạnh
    if(it.E){ const w=it.E[1][0]; ex.className='tex'; ex.innerHTML=w[0][0]==='#' ? `<span style="color:${w[0]}">●</span>` : pic(w[0]); exw.textContent=it.E[1].slice(0, 3).map(x=>x[1]).join(' · '); }
    else if(it.V){ ex.className='tex'; ex.innerHTML=it.V[0]; exw.textContent=it.V[1]; ex.style.fontSize=''; }
    else if(it.L){ ex.className='tex '+animOf(it.L[3]); ex.innerHTML=pic(it.L[3]); exw.textContent=it.L[2]; }
    else { ex.className='tex'; ex.innerHTML=it.n ? '🍎'.repeat(it.n) : '🧺'; ex.style.fontSize=it.n>5?'min(4.5vh,28px)':''; exw.textContent=num(it.n); }
    animateOnce(box,'pulse1');
    say(tr(`Bé tô ${talkOf(it)} nhé!`, `Trace ${talkOf(it)}!`));
  }
  /* VL2 (bản 249): nét cơ bản – không có chữ, vẽ chính đường nét dày làm "chữ" để tô; xương, vùng cho phép, mũi tên, bút mẫu dùng chung với tô chữ */
  function drawNet(it){
    lineW=30; const W=66, mp=([u,v])=>[95+u*410, 95+v*410], P=it.NET.s.map(st=>st.map(mp));
    const trail=(c,w)=>{ c.lineCap='round'; c.lineJoin='round'; c.lineWidth=w; P.forEach(st=>{ c.beginPath(); c.moveTo(...st[0]); st.slice(1).forEach(q=>c.lineTo(...q)); c.stroke(); }); };
    g.strokeStyle='#e9ecf7'; trail(g, W); g.setLineDash([12,10]); g.strokeStyle='#9aa3cc'; trail(g, 5); g.setLineDash([]);
    const off=document.createElement('canvas'); off.width=off.height=S; const o=off.getContext('2d'); o.strokeStyle='#000'; trail(o, W);
    const td=o.getImageData(0,0,S,S).data; targets=skeleton(td);
    glyphN=0; for(let yy=0;yy<S;yy+=6) for(let xx=0;xx<S;xx+=6) if(td[(yy*S+xx)*4+3]>128) glyphN++;
    trail(o, W+40); zone=o.getImageData(0,0,S,S).data; window.__traceT=targets;
    strokesPx=P; window.__curTrace=it.ch; drawGuides(); window.__curStrokes=strokesPx.length;
    demo(); reach=halfW*0.8+lineW*0.5;
    ex.className='tex'; ex.innerHTML=it.NET.pic; ex.style.fontSize=''; exw.textContent=it.NET.vi;
    animateOnce(box,'pulse1');
    say(`Bé tô nét ${it.NET.vi} nhé! Giống ${it.NET.like}.`);
  }
  // vẽ số thứ tự nét và mũi tên lên lớp hướng dẫn
  let strokesPx=[], demoId=0;
  function drawGuides(){
    g.save(); g.lineCap='round'; g.lineJoin='round';
    strokesPx.forEach((pts, si)=>{
      // mũi tên dọc theo nét, cách nhau khoảng 110px
      let acc=0, next=70;
      for(let i=1;i<pts.length;i++){ const [x1,y1]=pts[i-1], [x2,y2]=pts[i], d=Math.hypot(x2-x1,y2-y1); if(!d) continue;
        while(acc+d>=next){ const t=(next-acc)/d, ax=x1+(x2-x1)*t, ay=y1+(y2-y1)*t, an=Math.atan2(y2-y1,x2-x1);
          g.fillStyle='rgba(255,152,80,.85)'; g.beginPath(); g.moveTo(ax+Math.cos(an)*13, ay+Math.sin(an)*13);
          g.lineTo(ax+Math.cos(an+2.5)*11, ay+Math.sin(an+2.5)*11); g.lineTo(ax+Math.cos(an-2.5)*11, ay+Math.sin(an-2.5)*11); g.closePath(); g.fill(); next+=110; }
        acc+=d; }
    });
    // số thứ tự vẽ sau cùng để nằm trên mũi tên
    const placed=[];
    strokesPx.forEach((pts, si)=>{ let [x,y]=pts[0];
      // số thứ tự trùng chỗ với số trước (VD chữ A hai nét cùng bắt đầu ở đỉnh) thì dời dọc theo nét
      if(placed.some(([a,b])=>Math.hypot(a-x,b-y)<36)){ let acc=0; for(let i=1;i<pts.length;i++){ const d=Math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1]); if(acc+d>=42){ const t=(42-acc)/d; x=pts[i-1][0]+(pts[i][0]-pts[i-1][0])*t; y=pts[i-1][1]+(pts[i][1]-pts[i-1][1])*t; break; } acc+=d; } }
      placed.push([x,y]);
      g.fillStyle='#ff8a50'; g.beginPath(); g.arc(x,y,17,0,Math.PI*2); g.fill(); g.lineWidth=4; g.strokeStyle='#fff'; g.stroke();
      g.fillStyle='#fff'; g.font='900 20px ui-rounded,"Arial Rounded MT Bold",Arial,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(String(si+1), x, y+1); });
    g.restore();
  }
  // bút mẫu: chấm tròn chạy theo từng nét đúng thứ tự (dừng khi bé bắt đầu tô)
  function demo(){
    const my=++demoId; dk.clearRect(0,0,S,S); if(!strokesPx.length) return;
    const segs=strokesPx.map(pts=>{ let len=0; const cum=[0]; for(let i=1;i<pts.length;i++){ len+=Math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1]); cum.push(len); } return {pts, cum, len}; });
    const speed=420, gap=0.35; let si=0, t0=null;
    const at=(sg, d)=>{ let i=1; while(i<sg.cum.length-1 && sg.cum[i]<d) i++; const a=sg.pts[i-1], b=sg.pts[i], l=(sg.cum[i]-sg.cum[i-1])||1, t=Math.max(0,Math.min(1,(d-sg.cum[i-1])/l)); return [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t]; };
    const frame=ts=>{ if(my!==demoId) return; if(t0==null) t0=ts;
      const sg=segs[si], d=(ts-t0)/1000*speed;
      dk.clearRect(0,0,S,S);
      // vệt mẫu của các nét đã xong và nét đang chạy
      dk.lineCap='round'; dk.lineJoin='round'; dk.lineWidth=Math.max(10, lineW*0.45); dk.strokeStyle='rgba(124,180,240,.55)';
      for(let j=0;j<=si;j++){ const s2=segs[j], dd = j<si ? s2.len : Math.min(d, s2.len); dk.beginPath(); dk.moveTo(...s2.pts[0]);
        for(let i=1;i<s2.pts.length && s2.cum[i]<=dd;i++) dk.lineTo(...s2.pts[i]); dk.lineTo(...at(s2, dd)); dk.stroke(); }
      const [x,y]=at(sg, Math.min(d, sg.len)); dk.fillStyle='#4a8fe0'; dk.beginPath(); dk.arc(x,y,Math.max(12,lineW*0.42),0,Math.PI*2); dk.fill();
      dk.font='34px sans-serif'; dk.textAlign='left'; dk.textBaseline='top'; dk.fillText('✏️', x+6, y-40);
      if(d>=sg.len+speed*gap){ si++; t0=ts; if(si>=segs.length){ later(()=>{ if(my!==demoId) return; dk.clearRect(0,0,S,S); dk.globalAlpha=.45; dk.strokeStyle='rgba(124,180,240,.55)'; segs.forEach(s2=>{ dk.beginPath(); dk.moveTo(...s2.pts[0]); s2.pts.forEach(q=>dk.lineTo(...q)); dk.stroke(); }); dk.globalAlpha=1; }, 500); return; } }
      requestAnimationFrame(frame); };
    requestAnimationFrame(frame);
  }
  function pos(e){ const r=ic.getBoundingClientRect(); return [(e.clientX-r.left)*S/r.width, (e.clientY-r.top)*S/r.height]; }
  let drawing=false, lx=0, ly=0, lastSnd=0;
  ic.addEventListener('pointerdown', e=>{
    e.preventDefault(); if(done) return;
    try{ ic.setPointerCapture(e.pointerId); }catch(_){}
    demoId++; dk.clearRect(0,0,S,S); drawing=true; [lx,ly]=pos(e); stroke(lx,ly,lx,ly);
  });
  ic.addEventListener('pointermove', e=>{
    if(!drawing) return;
    const [x,y]=pos(e); stroke(lx,ly,x,y); lx=x; ly=y;
    const now=performance.now();
    if(now-lastSnd>70){ lastSnd=now; tone(300+(1-y/S)*700,0.07,'sine',0,0.06); if(Math.random()<0.25) burst(e.clientX,e.clientY,2,['✨','⭐']); }
  });
  const end=()=>{ if(!drawing) return; drawing=false; check(); };
  ic.addEventListener('pointerup', end); ic.addEventListener('pointercancel', end);
  function stroke(x1,y1,x2,y2){
    hue=(hue+4)%360;
    k.strokeStyle=`hsl(${hue},90%,55%)`; k.lineWidth=lineW; k.lineCap='round'; k.lineJoin='round';
    k.beginPath(); k.moveTo(x1,y1); k.lineTo(x2,y2); k.stroke();
    pts++; const i=((y2|0)*S+(x2|0))*4+3; if(!(zone[i]>0)) outPts++;
    const steps=Math.max(1, Math.ceil(Math.hypot(x2-x1,y2-y1)/8));
    for(let j=1;j<=steps;j++) path.push([x1+(x2-x1)*j/steps, y1+(y2-y1)*j/steps]);
  }
  /* Xương giữa của chữ (thuật toán làm mảnh Zhang–Suen trên lưới 4px):
     bé phải đi qua gần khắp đường xương này, nên thiếu một nét (VD nét ngang chữ A) là chưa đạt,
     còn tô lệch vào mép trong hay mép ngoài của nét chữ to vẫn được tính. */
  const Q=4, M=S/Q; let halfW=20, grid=null, glyphN=1;
  function skeleton(td){
    const b=new Uint8Array(M*M);
    for(let y=0;y<M;y++) for(let x=0;x<M;x++) b[y*M+x]= td[((y*Q+2)*S+(x*Q+2))*4+3]>128 ? 1:0;
    const fill=b.slice();
    const at=(x,y)=>b[y*M+x]; let changed=true;
    while(changed){ changed=false;
      for(const pass of [0,1]){ const del=[];
        for(let y=1;y<M-1;y++) for(let x=1;x<M-1;x++){ if(!at(x,y)) continue;
          const p=[at(x,y-1),at(x+1,y-1),at(x+1,y),at(x+1,y+1),at(x,y+1),at(x-1,y+1),at(x-1,y),at(x-1,y-1)];
          const B=p[0]+p[1]+p[2]+p[3]+p[4]+p[5]+p[6]+p[7]; if(B<2||B>6) continue;
          let A=0; for(let k=0;k<8;k++) if(!p[k]&&p[(k+1)%8]) A++; if(A!==1) continue;
          if(pass===0 ? (p[0]*p[2]*p[4]||p[2]*p[4]*p[6]) : (p[0]*p[2]*p[6]||p[0]*p[4]*p[6])) continue;
          del.push(y*M+x); }
        if(del.length){ changed=true; del.forEach(i=>b[i]=0); } } }
    // nửa độ dày nét chữ = khoảng cách từ xương ra tới nền (lấy trung vị)
    const ds=[], P=[]; grid=new Int32Array(M*M).fill(-1);
    for(let y=0;y<M;y++) for(let x=0;x<M;x++) if(b[y*M+x]){
      grid[y*M+x]=P.length; P.push([x*Q+2,y*Q+2]);
      if(P.length%3===0){ let r=1;
        outer: for(;r<40;r++) for(let a=0;a<16;a++){ const xx=Math.round(x+r*Math.cos(a*Math.PI/8)), yy=Math.round(y+r*Math.sin(a*Math.PI/8)); if(xx<0||yy<0||xx>=M||yy>=M||!fill[yy*M+xx]) break outer; }
        ds.push(r*Q); }
    }
    ds.sort((a,c)=>a-c); halfW = ds.length ? ds[ds.length>>1] : 20;
    return P;
  }
  function check(){
    if(done || !targets.length) return;
    const R2=reach*reach, cov=new Uint8Array(targets.length); let hit=0;
    targets.forEach(([tx,ty],i)=>{ for(const [px,py] of path){ const dx=px-tx, dy=py-ty; if(dx*dx+dy*dy<=R2){ cov[i]=1; hit++; break; } } });
    // đoạn xương liền nhau dài nhất mà bé chưa tô qua
    let gap=0; const seen=new Uint8Array(targets.length);
    targets.forEach((t,i)=>{ if(cov[i]||seen[i]) return; let n=0; const st=[i]; seen[i]=1;
      while(st.length){ const k=st.pop(); n++; const gx=(targets[k][0]-2)/Q, gy=(targets[k][1]-2)/Q;
        for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++){ const xx=gx+dx, yy=gy+dy; if(xx<0||yy<0||xx>=M||yy>=M) continue;
          const j=grid[yy*M+xx]; if(j>=0&&!cov[j]&&!seen[j]){ seen[j]=1; st.push(j); } } }
      gap=Math.max(gap,n*Q); });
    // phần mực nằm ngoài chữ (cho phép lem nửa nét cọ + 10px)
    const ink=k.getImageData(0,0,S,S).data; let inkN=0, inkOut=0;
    for(let yy=0;yy<S;yy+=6) for(let xx=0;xx<S;xx+=6){ const i=(yy*S+xx)*4+3; if(ink[i]>100){ inkN++; if(!(zone[i]>0)) inkOut++; } }
    const cover=hit/targets.length, out=inkN?inkOut/inkN:0, maxGap=Math.max(20, halfW*0.6);
    const much=inkN/glyphN;   // tô bừa kín khung → mực nhiều hơn hẳn diện tích chữ
    window.__trace={cover, out, gap, maxGap, halfW, reach, much, strokes:strokesPx.length}; window.__tracePath=path;
    if(cover>=0.9 && gap<=maxGap && out<=0.15 && much<=0.9){
      done=true; const it=list[idx];
      addStar(); sfx.win(); animateOnce(box,'win'); burstAt(box,24);
      track(true, it.ch, (it.NET?'Nét ':it.E?tr('Chữ tiếng Anh ','English letter '):it.V?'Vần ':it.L?tr('Chữ ','Letter '):tr('Số ','Number '))+it.ch);
      afterSay([praise(), talkDone(it)], ()=>later(()=>trk.step(()=>{ idx=(idx+1)%list.length; draw(); }), 400));
    } else if((out>0.25 || much>1) && pts>30){
      say(tr('Bé tô theo nét chấm nhé!','Follow the dotted line!'));
    }
  }
  [['◀️',()=>{ sfx.whoosh(); idx=(idx+list.length-1)%list.length; draw(); }],
   ['▶️',()=>{ sfx.whoosh(); idx=(idx+1)%list.length; draw(); }],
   ['🗑️',()=>{ sfx.whoosh(); k.clearRect(0,0,S,S); pts=0; outPts=0; path=[]; done=false; }],
   ['👀',()=>{ sfx.tap && sfx.tap(); demo(); }],
   ['🔊',()=>{ say(talkDone(list[idx])); }]
  ].forEach(([t,fn])=>{ const b=el('button','tool',t); b.onclick=fn; tools.appendChild(b); });
  /* bản 239: iPad thật ngang bị cắt dưới – Safari đổi chiều cao (thanh công cụ, toàn màn hình, font tải xong) mà không phát 'resize'.
     Đo lại khi khu vẽ đổi cỡ (ResizeObserver), khi visualViewport đổi, sau fonts.ready và khi vào/ra toàn màn hình;
     và ô tô không bao giờ cao quá phần màn còn thấy được: s ≤ chiều cao khung nhìn − đỉnh ô tô − 16. */
  let sizing=0;
  function size(){
    if(!area.isConnected) return;
    const r=area.getBoundingClientRect(), land=r.width>=r.height, sr=side.getBoundingClientRect();
    let s = land ? Math.min(r.height-10, r.width-sr.width-40) : Math.min(r.width-10, r.height-sr.height-30);
    const vv=window.visualViewport, vh=vv ? vv.height+vv.offsetTop : innerHeight, top=Math.max(0, box.getBoundingClientRect().top || r.top);
    s=Math.min(s, vh-top-16);
    if(land) s=Math.min(s, vh-r.top-16);
    const v=Math.round(Math.max(200,s))+'px'; if(box.style.width!==v){ box.style.width=box.style.height=v; }
  }
  const later1=()=>{ cancelAnimationFrame(sizing); sizing=requestAnimationFrame(size); };
  const ro=typeof ResizeObserver==='function' ? new ResizeObserver(later1) : null; if(ro){ ro.observe(area); ro.observe(document.documentElement); }
  const vvp=window.visualViewport;
  window.addEventListener('resize', later1); if(vvp) vvp.addEventListener('resize', later1);
  ['fullscreenchange','webkitfullscreenchange','orientationchange'].forEach(e=>document.addEventListener(e, later1));
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(()=>later1());
  requestAnimationFrame(()=>{ size(); draw(); }); setTimeout(later1, 400);
  return ()=>{ demoId++; cancelAnimationFrame(sizing); if(ro) ro.disconnect(); window.removeEventListener('resize', later1); if(vvp) vvp.removeEventListener('resize', later1);
    ['fullscreenchange','webkitfullscreenchange','orientationchange'].forEach(e=>document.removeEventListener(e, later1)); };
}
/* VL2 (bản 249): 12 nét cơ bản theo tập viết lớp 1 – mỗi nét gắn một hình quen thuộc. Toạ độ trong khung 0–1 (y xuống dưới), mỗi nét một đường liền.
   Bé mầm non mở Tập tô thì vào tab Tô nét (làm quen cầm bút, không dạy trước chữ lớp 1); lớp 1 trở lên vào Tô số như cũ. Không khoá tab nào. */
const TRACE_NET = (()=>{ const arc=(cx,cy,rx,ry,a0,a1,n)=>{ n=n||Math.max(10, Math.round(Math.abs(a1-a0)/10)); const o=[]; for(let i=0;i<=n;i++){ const a=(a0+(a1-a0)*i/n)*Math.PI/180; o.push([cx+rx*Math.cos(a), cy+ry*Math.sin(a)]); } return o; };
  const cat=(...a)=>[].concat(...a);
  return [
    {id:'ngang',  vi:'ngang',       like:'đôi đũa',        pic:'🥢', s:[[[.05,.5],[.95,.5]]]},
    {id:'so',     vi:'sổ thẳng',    like:'cây nến',        pic:'🕯️', s:[[[.5,.02],[.5,.98]]]},
    {id:'xtrai',  vi:'xiên trái',   like:'sườn núi',       pic:'🏔️', s:[[[.78,.05],[.22,.95]]]},
    {id:'xphai',  vi:'xiên phải',   like:'dốc trượt tuyết', pic:'🏂', s:[[[.22,.05],[.78,.95]]]},
    {id:'mxuoi',  vi:'móc xuôi',    like:'cán ô',          pic:'🌂', s:[cat([[.3,.02],[.3,.62]], arc(.5,.62,.2,.32,180,0))]},
    {id:'mnguoc', vi:'móc ngược',   like:'cầu vồng',       pic:'🌈', s:[cat(arc(.5,.4,.2,.36,180,360), [[.7,.98]])]},
    {id:'mhai',   vi:'móc hai đầu', like:'con sâu',        pic:'🐛', s:[cat(arc(.3,.38,.14,.32,180,360), [[.44,.64]], arc(.6,.64,.16,.3,180,0))]},
    {id:'chphai', vi:'cong hở phải', like:'vầng trăng',    pic:'🌙', s:[arc(.55,.5,.36,.45,-50,-310)]},
    {id:'chtrai', vi:'cong hở trái', like:'cái tai',       pic:'👂', s:[arc(.45,.5,.36,.45,230,490)]},
    {id:'ckin',   vi:'cong kín',    like:'quả bóng',       pic:'⚽', s:[arc(.5,.5,.42,.45,-90,-450)]},
    {id:'ktren',  vi:'khuyết trên', like:'sợi dây bóng bay', pic:'🎈', s:[[[.28,.8],[.5,.58],[.62,.36],[.62,.16],[.52,.03],[.42,.12],[.4,.36],[.42,.98]]]},
    {id:'kduoi',  vi:'khuyết dưới', like:'lưỡi câu',       pic:'🎣', s:[[[.58,.02],[.58,.62],[.56,.86],[.48,.97],[.38,.88],[.4,.66],[.72,.42]]]}
  ]; })();
GAMES.trace = {ic:'✍️', vi:'Tập tô', en:'Tracing', bg:'#4fc3f7', mascot:false, maxLevel:2,
  start:s=>tabbed(s,[[tr('〰️ Tô nét','〰️ Strokes'),a=>traceView(a,'net')],[tr('🔢 Tô số','🔢 Numbers'),a=>traceView(a,'num')],[tr('🔤 Tô chữ','🔤 Letters'),a=>traceView(a,'abc')], ...(LANG==='vi' ? [['🔡 Tô vần',a=>traceView(a,'van')]] : [])   /* KL1: tô vần (bài lớp 1) mở cho mọi bé, không ẩn với mầm non */], settings.level==='mn' ? 0 : 1)};   // VL2: mầm non vào Tô nét, lớp 1+ vào Tô số
