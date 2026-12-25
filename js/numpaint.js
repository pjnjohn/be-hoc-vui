'use strict';
/* =========================================================
   TÔ MÀU THEO SỐ (dùng lại kho tranh PICS) và NỐI ĐIỂM
   ========================================================= */
const numW = n => n<=10 ? num(n) : tr(['mười một','mười hai','mười ba','mười bốn','mười lăm'][n-11], ['eleven','twelve','thirteen','fourteen','fifteen'][n-11]);
const NP_COLORS = ['#ff6b8b','#ffb74d','#ffe066','#7ed957','#4fc3f7','#b388ff','#a1887f','#f48fb1'];

/* tìm các vùng kín của một tranh: nhãn cho từng điểm ảnh, bỏ nền ngoài và vùng quá nhỏ */
function npRegions(pic, N){
  const c=document.createElement('canvas'); c.width=c.height=N; const x=c.getContext('2d');
  x.lineWidth=9*N/800; x.lineCap='round'; x.lineJoin='round'; x.strokeStyle='#000';
  x.save(); x.scale(N/800,N/800); x.lineWidth=9; pic.draw(x); x.restore();
  const L=x.getImageData(0,0,N,N).data, lab=new Int32Array(N*N).fill(-1), st=new Int32Array(N*N);
  const regs=[]; let id=0;
  for(let p=0;p<N*N;p++){
    if(lab[p]!==-1 || L[p*4+3]>=100) continue;
    let sp=0, n=0, sx=0, sy=0, edge=false; st[sp++]=p; lab[p]=id;
    while(sp){ const q=st[--sp], qx=q%N, qy=(q/N)|0; n++; sx+=qx; sy+=qy;
      if(qx===0||qy===0||qx===N-1||qy===N-1) edge=true;
      const nb=[qx>0?q-1:-1, qx<N-1?q+1:-1, qy>0?q-N:-1, qy<N-1?q+N:-1];
      for(const r of nb){ if(r>=0 && lab[r]===-1 && L[r*4+3]<100){ lab[r]=id; st[sp++]=r; } } }
    regs.push({id, n, edge}); id++;
  }
  // khoảng cách tới biên (chamfer) để đặt số vào chỗ rộng nhất của vùng
  const D=new Float32Array(N*N);
  for(let p=0;p<N*N;p++) D[p]=lab[p]<0?0:1e9;
  const same=(a,b)=>lab[a]===lab[b];
  for(let y=0;y<N;y++) for(let xx=0;xx<N;xx++){ const p=y*N+xx; if(!D[p]) continue;
    if(xx>0) D[p]=Math.min(D[p], same(p,p-1)?D[p-1]+1:0); else D[p]=0;
    if(y>0) D[p]=Math.min(D[p], same(p,p-N)?D[p-N]+1:0); else D[p]=0; }
  for(let y=N-1;y>=0;y--) for(let xx=N-1;xx>=0;xx--){ const p=y*N+xx; if(!D[p]) continue;
    if(xx<N-1) D[p]=Math.min(D[p], same(p,p+1)?D[p+1]+1:0); else D[p]=0;
    if(y<N-1) D[p]=Math.min(D[p], same(p,p+N)?D[p+N]+1:0); else D[p]=0; }
  const best=regs.map(()=>({d:-1,p:0}));
  for(let p=0;p<N*N;p++){ const l=lab[p]; if(l>=0 && D[p]>best[l].d){ best[l].d=D[p]; best[l].p=p; } }
  regs.forEach(r=>{ r.cx=best[r.id].p%N; r.cy=(best[r.id].p/N)|0; r.room=best[r.id].d; });
  const minN=N*N*0.0025;
  const use=regs.filter(r=>!r.edge && r.n>=minN && r.room>=N*0.012);
  return {lab, regs:use, L};
}

function startNumPaint(stage){
  stage.innerHTML='';
  const N=600;
  const wrap=el('div','cwrap npwrap'), box=el('div','canvasbox'), panel=el('div','cpanel nppanel');
  const cv=document.createElement('canvas'); cv.width=cv.height=N; box.appendChild(cv); wrap.append(box,panel); stage.appendChild(wrap);
  const ctx=cv.getContext('2d');
  const pool=PICS.filter(p=>!p.blank && !p.half);
  let reg=null, pic=null, ncol=0, sel=1, done=new Set(), base=null, maxColors=()=> levelNum()<1 ? 4 : 6;

  function newPic(){
    for(let t=0;t<12;t++){
      pic=pick(pool); reg=npRegions(pic,N);
      if(reg.regs.length>=4 && reg.regs.length<=(levelNum()<1?14:24)) break;
    }
    ncol=Math.min(maxColors(), reg.regs.length);
    // gán số: xoay vòng, xáo trộn nhẹ để các vùng cạnh nhau ít trùng số
    const order=reg.regs.map((r,i)=>i).sort(()=>Math.random()-.5);
    order.forEach((ri,k)=>{ reg.regs[ri].num=(k%ncol)+1; });
    reg.byId=new Map(reg.regs.map(r=>[r.id,r]));
    done=new Set(); sel=1;
    base=ctx.createImageData(N,N); const d=base.data;
    for(let p=0;p<N*N;p++){ const a=reg.L[p*4+3]; const v=255-Math.round(a*0.82); d[p*4]=d[p*4+1]=d[p*4+2]=v; d[p*4+3]=255; }
    renderPanel(); draw();
    say(tr(`Bé tô màu theo số nhé! Tranh ${pic.vi}.`, `Color by number! ${pic.en}.`));
  }
  function draw(){
    const img=new ImageData(new Uint8ClampedArray(base.data), N, N), d=img.data, lab=reg.lab;
    const rgb=NP_COLORS.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
    for(let p=0;p<N*N;p++){ const l=lab[p]; if(l<0||!done.has(l)) continue; const r=reg.byId.get(l); if(!r) continue;
      const c=rgb[r.num-1], a=reg.L[p*4+3]/255; d[p*4]=c[0]*(1-a)+45*a; d[p*4+1]=c[1]*(1-a)+45*a; d[p*4+2]=c[2]*(1-a)+58*a; }
    ctx.putImageData(img,0,0);
    ctx.textAlign='center'; ctx.textBaseline='middle';
    reg.regs.forEach(r=>{ if(done.has(r.id)) return;
      const fs=Math.max(14, Math.min(34, r.room*1.3));
      ctx.font=`900 ${fs}px system-ui, sans-serif`;
      if(r.num===sel){ ctx.fillStyle=NP_COLORS[r.num-1]; ctx.beginPath(); ctx.arc(r.cx,r.cy,fs*0.72,0,7); ctx.fill(); }
      ctx.fillStyle='#2d2d3a'; ctx.fillText(r.num, r.cx, r.cy+1); });
  }
  function renderPanel(){
    panel.innerHTML='';
    for(let k=1;k<=ncol;k++){
      const left=reg.regs.filter(r=>r.num===k && !done.has(r.id)).length;
      const b=el('button','npcol'+(k===sel?' on':'')+(left?'':' fin'), left?String(k):'✓');
      b.style.background=NP_COLORS[k-1];
      b.onclick=()=>{ sel=k; sfx.tap(); say(num(k)); renderPanel(); draw(); };
      panel.appendChild(b);
    }
    const nb=el('button','tool','🔄'); nb.title=tr('Tranh khác','Another picture'); nb.onclick=()=>{ sfx.whoosh(); newPic(); };
    panel.appendChild(nb);
  }
  cv.addEventListener('pointerdown', e=>{
    const r=cv.getBoundingClientRect(), x=((e.clientX-r.left)/r.width*N)|0, y=((e.clientY-r.top)/r.height*N)|0;
    if(x<0||y<0||x>=N||y>=N) return;
    let l=reg.lab[y*N+x];
    if(l<0){ // chạm trúng nét: lấy vùng gần nhất
      for(let rr=1;rr<8 && l<0;rr++) for(const [dx,dy] of [[rr,0],[-rr,0],[0,rr],[0,-rr]]){ const q=(y+dy)*N+(x+dx); if(q>=0&&q<N*N&&reg.lab[q]>=0){ l=reg.lab[q]; break; } }
    }
    const R=reg.byId.get(l); if(!R || done.has(l)) return;
    if(R.num!==sel){ sfx.no ? sfx.no() : sfx.tap(); animateOnce(box,'shake1'); say(tr(`Chỗ này là số ${num(R.num)} cơ!`, `This one is number ${R.num}!`)); return; }
    done.add(l); sfx.sparkle(); burst(e.clientX,e.clientY,6,['✨','🌟']);
    draw(); renderPanel();
    if(!reg.regs.some(r=>r.num===sel && !done.has(r.id))){
      const nx=[...Array(ncol)].map((_,i)=>i+1).find(k=>reg.regs.some(r=>r.num===k && !done.has(r.id)));
      if(nx){ sel=nx; renderPanel(); draw(); say(tr(`Xong màu số ${num(R.num)}! Giờ tô số ${num(nx)} nhé.`, `Number ${R.num} done! Now number ${nx}.`)); }
    }
    if(done.size===reg.regs.length){ addStar(); markToday && markToday('numpaint');
      afterSay(tr(`Con tô xong cả bức tranh ${pic.vi} rồi!`, `You painted the whole ${pic.en}!`), ()=>setTimeout(newPic, 800)); }
  });
  function size(){ const s=Math.min(stage.clientWidth-(stage.clientWidth>stage.clientHeight?130:20), stage.clientHeight-(stage.clientWidth>stage.clientHeight?20:110)); box.style.width=box.style.height=Math.max(240,s)+'px'; }
  window.addEventListener('resize', size); size(); newPic();
  return ()=>window.removeEventListener('resize', size);
}

/* ----- NỐI ĐIỂM: điểm trong khung 0..100, hình hiện ra khi nối xong ----- */
const DOTS = [
  {e:'⭐', vi:'ngôi sao', en:'a star', c:'#ffd54f', p:[[50,8],[61,38],[93,38],[67,57],[77,90],[50,70],[23,90],[33,57],[7,38],[39,38]]},
  {e:'🏠', vi:'ngôi nhà', en:'a house', c:'#ff8a65', p:[[50,10],[88,45],[80,45],[80,90],[20,90],[20,45],[12,45]]},
  {e:'💖', vi:'trái tim', en:'a heart', c:'#f06292', p:[[50,30],[62,14],[80,12],[92,28],[88,48],[50,88],[12,48],[8,28],[20,12],[38,14]]},
  {e:'🐟', vi:'con cá', en:'a fish', c:'#4fc3f7', p:[[10,50],[30,28],[58,24],[78,40],[94,24],[90,50],[94,76],[78,60],[58,76],[30,72]]},
  {e:'⛵', vi:'thuyền buồm', en:'a sailboat', c:'#90caf9', p:[[50,8],[80,62],[95,62],[82,85],[18,85],[5,62],[50,62]]},
  {e:'💎', vi:'viên kim cương', en:'a diamond', c:'#80deea', p:[[28,20],[72,20],[92,40],[50,90],[8,40]]},
  {e:'🌲', vi:'cây thông', en:'a pine tree', c:'#66bb6a', p:[[50,6],[74,34],[62,34],[84,60],[56,60],[56,90],[44,90],[44,60],[16,60],[38,34],[26,34]]},
  {e:'🚀', vi:'tên lửa', en:'a rocket', c:'#b0bec5', p:[[50,5],[66,28],[66,66],[82,86],[60,78],[40,78],[18,86],[34,66],[34,28]]},
  {e:'🐱', vi:'chú mèo', en:'a cat', c:'#ffcc80', p:[[18,10],[38,30],[62,30],[82,10],[86,50],[74,80],[50,90],[26,80],[14,50]]},
  {e:'☂️', vi:'cái ô', en:'an umbrella', c:'#ce93d8', p:[[50,10],[78,20],[94,48],[76,44],[52,48],[52,84],[42,90],[36,82],[48,82],[48,48],[24,44],[6,48],[22,20]]},
  {e:'👑', vi:'vương miện', en:'a crown', c:'#ffd54f', p:[[10,30],[30,55],[50,20],[70,55],[90,30],[82,85],[18,85]]},
  {e:'🍎', vi:'quả táo', en:'an apple', c:'#ef5350', p:[[50,24],[76,16],[92,38],[86,72],[66,92],[50,86],[34,92],[14,72],[8,38],[24,16]]}
];
function startDots(stage){
  stage.innerHTML='';
  const box=el('div','dotbox'); stage.appendChild(box);
  const svgNS='http://www.w3.org/2000/svg';
  let shape=null, nextI=0, last=-1;
  function newShape(){
    let s; do{ s=pick(DOTS); }while(s===shape && DOTS.length>1); shape=s; nextI=0;
    box.innerHTML='';
    const svg=document.createElementNS(svgNS,'svg'); svg.setAttribute('viewBox','-6 -6 112 112'); svg.classList.add('dotsvg');
    const poly=document.createElementNS(svgNS,'polygon'); poly.setAttribute('points', shape.p.map(q=>q.join(',')).join(' '));
    poly.setAttribute('fill', shape.c); poly.classList.add('dotfill'); svg.appendChild(poly);
    const path=document.createElementNS(svgNS,'polyline'); path.classList.add('dotline'); svg.appendChild(path);
    shape.p.forEach(([x,y],i)=>{
      const g=document.createElementNS(svgNS,'g'); g.classList.add('dot'); g.dataset.i=i;
      const c=document.createElementNS(svgNS,'circle'); c.setAttribute('cx',x); c.setAttribute('cy',y); c.setAttribute('r',3.2);
      const hit=document.createElementNS(svgNS,'circle'); hit.setAttribute('cx',x); hit.setAttribute('cy',y); hit.setAttribute('r',8); hit.setAttribute('class','hit');
      const t=document.createElementNS(svgNS,'text'); t.setAttribute('x',x+(x<50?-6:6)); t.setAttribute('y',y-4.5); t.textContent=i+1;
      t.setAttribute('text-anchor','middle');
      g.append(c,t,hit); g.addEventListener('pointerdown',ev=>{ ev.preventDefault(); tap(i); }); svg.appendChild(g);
    });
    svg.setAttribute('width','100'); svg.setAttribute('height','100');   // Safari cũ không hiểu aspect-ratio → tự đặt cỡ
    box.appendChild(svg); fit(); mark();
    say(tr('Bé nối các điểm theo số từ một nhé!','Connect the dots, starting from one!'));
  }
  function fit(){
    const svg=box.querySelector('svg'); if(!svg || !box.isConnected) return;
    const r=stage.getBoundingClientRect(), z=Math.max(200, Math.floor(Math.min(r.width-24, r.height-24)));
    svg.style.width=svg.style.height=z+'px';
  }
  const onRs=()=>fit(); window.addEventListener('resize', onRs);
  new MutationObserver((m,o)=>{ if(!box.isConnected){ window.removeEventListener('resize', onRs); o.disconnect(); } }).observe(stage,{childList:true});
  function mark(){ box.querySelectorAll('.dot').forEach(g=>{ const i=+g.dataset.i; g.classList.toggle('next', i===nextI); g.classList.toggle('done', i<nextI); }); }
  function tap(i){
    if(i!==nextI){ if(i>nextI){ sfx.tap(); say(tr(`Tìm số ${numW(nextI+1)} trước nhé!`, `Find number ${nextI+1} first!`)); } return; }
    nextI++; tone(400+nextI*40,0.12,'triangle',0,0.08);
    const pts=shape.p.slice(0,nextI); if(nextI===shape.p.length) pts.push(shape.p[0]);
    box.querySelector('.dotline').setAttribute('points', pts.map(q=>q.join(',')).join(' '));
    mark(); say(numW(nextI));
    if(nextI===shape.p.length){
      const svg=box.querySelector('svg'); svg.classList.add('complete');
      const big=el('div','dotreveal',shape.e); box.appendChild(big);
      addStar(); markToday && markToday('dots');
      afterSay(tr(`A! Là ${shape.vi}!`, `Look! It's ${shape.en}!`), ()=>setTimeout(newShape, 1500));
    }
  }
  const nb=el('button','pbtn dotnew','🔄'); nb.onclick=()=>{ sfx.whoosh(); newShape(); };
  stage.appendChild(nb);
  newShape();
}
GAMES.numpaint = {ic:'🖍️', vi:'Tô theo số', en:'Color by number', bg:'#ec407a', start:startNumPaint, mascot:false};
GAMES.dots     = {ic:'🔗', vi:'Nối điểm',   en:'Connect the dots', bg:'#26c6da', start:startDots, mascot:false};
