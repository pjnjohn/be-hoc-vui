'use strict';
/* ==========================================================================
   🏺 KHOẢNG BAO NHIÊU? (bản 308, UL2) – cửa Đóng vai, tiền tố CSS gss- (dùng chung khung dòng chữ, khay của .cht)
   Lọ kẹo · Đàn chim · Rổ quả · Bát đậu · Sân vận động. Bé đoán, thấy một nhóm 10 thì đổi được một lần, rồi đồ tự gom thành từng chục.
   Mọi hình vẽ trên một canvas (hình mẫu vẽ sẵn một lần) nên tới 999 hình vẫn nhẹ. Đoán xa không phải là sai, không chấm điểm. Lời: CHỜ DUYỆT.
   ========================================================================== */
const GSS_SCENES = [
  {id:'jar',   ic:'🍬', vi:'Lọ kẹo',        en:'Candy jar',  one:['cái kẹo','candies'], e:'🍬'},
  {id:'birds', ic:'🐦', vi:'Đàn chim',      en:'Bird flock', one:['con chim','birds'], e:'🐦'},
  {id:'fruit', ic:'🧺', vi:'Rổ quả',        en:'Fruit basket', one:['quả cam','oranges'], e:'🍊'},
  {id:'beans', ic:'🍚', vi:'Bát đậu',       en:'Bowl of beans', one:['hạt đậu','beans'], c:['#a8643c','#8f5230']},
  {id:'arena', ic:'🏟️', vi:'Sân vận động', en:'Stadium',    one:['chỗ ngồi','seats'], c:['#4f86cf','#e58a3a','#5aa873','#c56a9b']}
];
/* đề: n số thật, U một nhóm (10 hoặc 100), opts các lựa chọn, a lựa chọn gần nhất. Hai lựa chọn bất kì cách nhau, và cách số thật, từ 40 % số thật trở lên */
function gssTask(id, lv){
  const m=lv>=3 ? 2 : lv>=2 ? 1 : 0, U=m===2 ? 100 : 10, hi=[29,99,999][m]; let n;
  if(id==='birds'){ const B=[10,50,500][m], lo=m===0 ? 4 : B*.3; n=Math.random()<.5 ? randInt(Math.ceil(lo), Math.floor(B*.6)) : randInt(Math.ceil(B*1.4), hi); return {n, U, B, opts:[-1,1], a:n>B ? 1 : -1}; }
  n=id==='beans' ? U*(m===0 ? 2 : randInt(3,9)) : randInt(Math.ceil(U*(m===0 ? 1.2 : 2.1)), hi);
  const gap=.4*n, a=Math.max(U, Math.round(n/U)*U), L=[]; for(let x=U;x<=n*3+U;x+=U) if(Math.abs(x-n)>=gap && Math.abs(x-a)>=gap) L.push(x);
  const low=L.filter(x=>x<a), high=L.filter(x=>x>a), o=[a], put=x=>{ if(x!==undefined && o.length<3 && o.every(y=>Math.abs(x-y)>=gap)) o.push(x); };
  if(low.length && Math.random()<.65) put(pick(low)); shuffle(high.slice(0,4)).forEach(put); high.forEach(put); shuffle(low).forEach(put);
  return {n, U, opts:o.sort((x,y)=>x-y), a};
}
const gssEase = t => t<=0 ? 0 : t>=1 ? 1 : t*t*(3-2*t);

function startGuess(stage){
  return Mini.run(stage, 'guess', GSS_SCENES, ctx=>{
    const sc=ctx.sc, s0=session, id=sc.id, root=el('div','mg cht gss'), line=el('div','cht-line'), host=el('div','cht-host gss-host'), cv=el('canvas','gss-cv'), nl=el('div','gss-nl'), big=el('div','gss-big'), tray=el('div','mg-tray cht-tray');
    host.append(cv, big, nl); root.append(Mini.head(ctx, `${sc.ic} ${tr(sc.vi, sc.en)}`), line, host, tray); stage.appendChild(root);
    const g2=cv.getContext('2d'), ROUNDS=2; let step=(ctx.prog && +ctx.prog.step) || 0, gen=0, hand=null, T=null, guess=null, W=0, H=0;
    let items=[], prog=[], L=null, seen=0, mark=0, fly=1, got=null, raf=0;
    const wait=(ms, fn)=>{ const g=gen; later(()=>{ if(g===gen && session===s0 && stage.isConnected) fn(); }, ms); };
    const tell=t=>{ line.textContent=t; say(t); }, talk=(vi, en)=>tell(tr(vi, en)), what=()=>tr(sc.one[0], sc.one[1]);
    const btn=(cls, html, fn)=>{ const b=el('button', cls, html); b.onclick=()=>fn(b); return b; };
    const X=stage.__gss={task:()=>T, auto:null, guess:()=>guess, total:0, busy:()=>!!raf, ch:0};

    /* ---- hình mẫu: vẽ một lần, sau đó chỉ sao lại ---- */
    const sprites=(sc.c || [null]).map(c=>{ const k=document.createElement('canvas'); k.width=k.height=96; const q=k.getContext('2d'); if(c){ q.fillStyle=c; q.beginPath(); if(id==='arena') q.rect(12,18,72,64); else q.ellipse(48,48,42,32,.5,0,7); q.fill(); } else { q.font='76px '+EMOJI_FONT; q.textAlign='center'; q.textBaseline='middle'; q.fillText(sc.e,48,52); } return k; });
    /* ---- chỗ của từng món: h = lúc đầu, g = khi gom nhóm ---- */
    const layout=()=>{ const n=T.n, U=T.U, jit=(k,s)=>((k*7919)%100/100-.5)*s; L={boxes:[], labels:[]};
      const fill=(x,y,w,h,m,s,up)=>{ const c=Math.max(1, Math.floor(w/s)); return Array.from({length:m},(_,i)=>{ const r=Math.floor(i/c); return [x+(w-c*s)/2+(i%c+.5)*s+jit(i+1,s*.25), up ? y+h-(r+.5)*s+jit(i+5,s*.2) : y+(r+.5)*s]; }); };
      const best=(w,h,m,cap)=>{ let s=Math.min(cap, Math.sqrt(w*h/m)); while(s>2 && Math.floor(w/s)*Math.floor(h/s)<m) s-=.25; return s; };
      let P, s;
      if(id==='jar'){ const jw=W*.44, jh=H*.84, y=H*.13; s=best(jw-16, jh-14, n, Math.min(46, jw/5)); P=fill(W*.53+8, y, jw-16, jh-6, n, s, true); L.sample=fill(W*.03+8, y, jw-16, jh-6, U, s, true); L.boxes.push(['jar',W*.03,y,jw,jh],['jar',W*.53,y,jw,jh]); L.labels.push([String(U),W*.03+jw/2,y-H*.055],['?',W*.53+jw/2,y-H*.055]); }
      else if(id==='beans'){ const bw=Math.min(W*.7, H*1.3), bh=H*.78, x=(W-bw)/2, y=H*.16; s=best(bw-56, bh-20, n, 34); P=fill(x+28, y, bw-56, bh-12, n, s, true); L.boxes.push(['bowl',x,y,bw,bh]); }
      else if(id==='arena'){ const per=U===100 ? 50 : 10, ln=U/per, rows=Math.ceil(n/U), lh=(H-6)/rows; s=Math.min((W-64)/per, (lh-4)/ln, 46); const x0=(W-54-per*s)/2+54, y0=(H-rows*lh)/2; P=Array.from({length:n},(_,i)=>{ const r=Math.floor(i/U), k=i%U; return [x0+(k%per+.5)*s, y0+r*lh+(lh-ln*s)/2+(Math.floor(k/per)+.5)*s]; }); L.labels.push([String(U), x0-28, y0+lh/2]); }
      else { const area=[W*.03, H*.05, W*.94, H*.9]; let c=Math.max(2, Math.ceil(Math.sqrt(n*1.35*area[2]/area[3]))), r=Math.ceil(n*1.35/c); s=Math.min(area[2]/c, area[3]/r); const cells=[...Array(c*r).keys()]; if(!T.cells || T.cells.length!==cells.length) T.cells=shuffle(cells); P=T.cells.slice(0,n).map((k,i)=>[area[0]+(k%c+.5)*area[2]/c+jit(i+3,s*.2), area[1]+(Math.floor(k/c)+.5)*area[3]/r+jit(i+9,s*.2)]); s=Math.min(s*.98, 54);
        const p0=P.reduce((a,b)=>a[0]+a[1]<b[0]+b[1] ? a : b); P.sort((a,b)=>Math.hypot(a[0]-p0[0],a[1]-p0[1])-Math.hypot(b[0]-p0[0],b[1]-p0[1])); if(id==='fruit') L.boxes.push(['tray',W*.01,H*.01,W*.98,H*.98]); }
      if(id==='fruit' && got && got.order){ P=got.order.map(i=>P[i]); }
      const G=Math.ceil(n/U), gc=U===100 ? 20 : 5, gr=U===100 ? 5 : 2; let b=null; for(let c=1;c<=G;c++){ const r=Math.ceil(G/c), w=(W-8)/c, h=(H-8)/r, k=Math.min((w-14)/gc, (h-14)/gr, 46); if(!b || k>b.k) b={k,c,r,w,h}; }
      L.gs=b.k; L.G=Array.from({length:G},(_,i)=>{ const row=Math.floor(i/b.c), inRow=Math.min(b.c, G-row*b.c), x=4+(W-8-inRow*b.w)/2+(i%b.c)*b.w, y=4+row*b.h; return [x+(b.w-gc*b.k)/2, y+(b.h-gr*b.k)/2, gc*b.k, gr*b.k]; }); L.s=s;
      items=P.map((p,i)=>{ const g=L.G[Math.floor(i/U)], k=i%U; return [p[0], p[1], g[0]+(k%gc+.5)*b.k, g[1]+(Math.floor(k/gc)+.5)*b.k]; }); };
    const rr=(x,y,w,h,r)=>{ r=Math.min(r,w/2,h/2); g2.beginPath(); g2.moveTo(x+r,y); g2.arcTo(x+w,y,x+w,y+h,r); g2.arcTo(x+w,y+h,x,y+h,r); g2.arcTo(x,y+h,x,y,r); g2.arcTo(x,y,x+w,y,r); g2.closePath(); };
    const draw=()=>{ if(!L || !W) return; g2.clearRect(0,0,W,H); const p0=Math.min(1, prog.reduce((a,b)=>a+b,0)), fade=1-p0; if(fade>0){ g2.globalAlpha=fade; L.boxes.forEach(([k,x,y,w,h])=>{ if(k==='bowl'){ const r=Math.min(64,h*.35); g2.beginPath(); g2.moveTo(x-8,y); g2.lineTo(x+w+8,y); g2.lineTo(x+w,y+h-r); g2.quadraticCurveTo(x+w-6,y+h,x+w-r,y+h); g2.lineTo(x+r,y+h); g2.quadraticCurveTo(x+6,y+h,x,y+h-r); g2.closePath(); } else rr(x,y,w,h,k==='tray' ? 26 : 30); g2.fillStyle=k==='tray' ? '#f3e2c4' : k==='bowl' ? '#fffdf7' : 'rgba(214,232,246,.6)'; g2.fill(); g2.lineWidth=4; g2.strokeStyle=k==='tray' ? '#cfa66b' : '#9db7cf'; g2.stroke(); });
        g2.fillStyle='#2b3050'; g2.font=`900 ${Math.round(Math.max(18, Math.min(30, H*.085)))}px system-ui,sans-serif`; g2.textAlign='center'; g2.textBaseline='middle'; L.labels.forEach(([t,x,y])=>g2.fillText(t,x,y)); if(L.sample) L.sample.forEach((p,i)=>g2.drawImage(sprites[i%sprites.length], p[0]-L.s/2, p[1]-L.s/2, L.s, L.s)); g2.globalAlpha=1; }
      L.G.forEach((g,i)=>{ if(prog[i]>.6){ rr(g[0]-5,g[1]-5,g[2]+10,g[3]+10,12); g2.fillStyle='#fffdf7'; g2.fill(); g2.lineWidth=2; g2.strokeStyle='#b9b4d6'; g2.stroke(); } });
      const dx=-(1-gssEase(fly))*W*1.05; for(let i=0;i<Math.min(seen, items.length);i++){ const it=items[i], e=gssEase(prog[Math.floor(i/T.U)]), s=L.s+(L.gs-L.s)*e, x=it[0]+(it[2]-it[0])*e+dx, y=it[1]+(it[3]-it[1])*e;
        if((i<mark || (got && got.set.has(i))) && e<.5){ g2.fillStyle='#ffd86b'; g2.beginPath(); g2.arc(x,y,s*.56,0,7); g2.fill(); } const c=sprites.length>1 ? (id==='arena' ? (i*13+i%7)%4 : i%2) : 0; g2.drawImage(sprites[c], x-s/2, y-s/2, s, s); } };
    const fit=()=>{ const r=cv.getBoundingClientRect(), d=Math.min(2, window.devicePixelRatio||1); if(!r.width || !r.height || !T) return; W=r.width; H=r.height; const w=Math.round(W*d), h=Math.round(H*d); if(cv.width!==w || cv.height!==h){ cv.width=w; cv.height=h; } g2.setTransform(d,0,0,d,0,0); layout(); draw(); };
    const ro=typeof ResizeObserver!=='undefined' ? new ResizeObserver(()=>fit()) : null; if(ro) ro.observe(cv); const rs=()=>fit(); window.addEventListener('resize', rs);
    ctx.off.push(()=>{ gen++; cancelAnimationFrame(raf); raf=0; if(ro) ro.disconnect(); window.removeEventListener('resize', rs); Hand.clear(); });
    /* chạy một chuyển động ms; bé chạm vào khung thì xong luôn */
    const anim=(ms, f, then)=>{ cancelAnimationFrame(raf); const t0=performance.now(), g=gen; let skip=false; const tap=()=>{ skip=true; }; wait(300, ()=>host.addEventListener('pointerdown', tap)); const tick=now=>{ if(g!==gen || !cv.isConnected){ raf=0; return; } const t=skip ? 1 : Math.min(1, Math.max(0, now-t0)/ms); f(t); draw(); if(t<1){ raf=requestAnimationFrame(tick); return; } raf=0; host.removeEventListener('pointerdown', tap); then && then(); }; raf=requestAnimationFrame(tick); };

    const label=x=>id==='birds' ? (x>0 ? '⬆️ '+tr(`Nhiều hơn ${T.B}`, `More than ${T.B}`) : '⬇️ '+tr(`Ít hơn ${T.B}`, `Fewer than ${T.B}`)) : id==='beans' ? tr(`${x/T.U} thìa`, `${x/T.U} spoons`) : tr(`khoảng ${x}`, `about ${x}`);
    const choices=(cur, fn)=>{ tray.innerHTML=''; T.opts.forEach(x=>{ const b=btn('lb-opt gss-o'+(x===cur ? ' on' : ''), label(x), ()=>fn(x)); b.dataset.x=x; tray.appendChild(b); }); };
    const ask=()=>{ X.auto=async()=>tray.querySelector('.gss-o').click(); hand=()=>tray.querySelector('.gss-o'); choices(null, x=>{ sfx.tap(); guess=x; second(); }); };
    /* thấy nhóm 10 đầu tiên: giữ hay đổi, chỉ một lần */
    const second=()=>{ mark=Math.min(T.U, T.n); draw(); const few=T.n<=T.U; choices(guess, x=>{ sfx.tap(); guess=x; check(); }); tray.appendChild(btn('lb-opt lb-next', '✅ '+tr('Giữ nguyên','Keep it'), ()=>{ sfx.tap(); check(); })); hand=()=>tray.lastChild; X.auto=async()=>tray.lastChild.click();
      few ? talk('Các hình sáng lên rồi. Con giữ hay đổi lời đoán?', 'Look at the glowing ones. Keep your guess or change it?') : talk(`Nhóm sáng lên có ${T.U}. Con giữ hay đổi lời đoán?`, `The glowing group is ${T.U}. Keep your guess or change it?`); };
    const check=()=>{ gen++; tray.innerHTML=''; hand=null; X.auto=null; mark=0; seen=T.n; const G=Math.ceil(T.n/T.U), full=Math.floor(T.n/T.U), rest=T.n%T.U, ms=Math.min(5200, 700+G*480), cs=Array.from({length:full},(_,i)=>(i+1)*T.U); tell((cs.length ? tr('Mình đếm theo nhóm nhé: ','Let us count in groups: ')+cs.join(', ') : tr('Mình đếm nhé','Let us count'))+(rest && full ? tr(`, thêm ${rest}`, `, and ${rest} more`) : '')+'.');
      let last=-1; anim(ms, t=>{ for(let i=0;i<G;i++) prog[i]=Math.max(0, Math.min(1, (t*(G+1)-i)/2)); const d=t>=1 ? G : prog.filter(p=>p>=1).length; if(d!==last){ last=d; const v=Math.min(T.n, d*T.U); big.textContent=v||''; X.total=v; if(d) sfx.pop(); } }, result); };
    /* trục số có mốc: chỗ bé đoán và chỗ thật */
    const axis=()=>{ const g=id==='birds' ? T.B : guess, top0=Math.max(T.n, g), st=[1,2,5,10,20,50,100].map(k=>k*T.U/10).find(k=>k>=T.U/2 && top0/k<=6) || T.U*10, top=Math.ceil(top0*1.02/st)*st, at=v=>4+v/top*92; let h='<i class="gss-ax"></i>'; for(let v=0;v<=top;v+=st) h+=`<span class="gss-t" style="left:${at(v)}%">${v}</span>`; h+=`<b class="gss-m me" style="left:${at(g)}%" aria-label="${id==='birds' ? tr('Mốc','Mark') : tr('Con đoán','Your guess')}">${id==='birds' ? '🚩' : '💭'}</b><b class="gss-m real" style="left:${at(T.n)}%" aria-label="${tr('Số thật','The real number')}">📍</b>`; nl.innerHTML=h; nl.classList.add('on'); };
    const result=()=>{ X.total=T.n; big.textContent=''; axis(); let t; const have=tr(`Có ${T.n} ${what()}. `, `${T.n} ${what()}. `), next10=tr('Mình nhìn một nhóm rồi đoán tiếp nhé.','Look at one group, then guess again.');
      if(id==='birds') t=have+(guess===T.a ? tr(`Đúng là ${T.a>0 ? 'nhiều' : 'ít'} hơn ${T.B}!`, `Yes, ${T.a>0 ? 'more' : 'fewer'} than ${T.B}!`) : tr(`${T.a>0 ? 'Nhiều' : 'Ít'} hơn mình tưởng nhỉ! `, `${T.a>0 ? 'More' : 'Fewer'} than we thought! `)+next10);
      else t=(id==='beans' ? tr(`Đầy bát là ${T.n/T.U} thìa. `, `${T.n/T.U} spoons fill the bowl. `) : '')+have+(guess===T.a ? tr('Sát quá!','So close!') : tr(`${T.n>guess ? 'Nhiều' : 'Ít'} hơn mình tưởng nhỉ! `, `${T.n>guess ? 'More' : 'Fewer'} than we thought! `)+next10);
      tell(t); const b=btn('lb-opt lb-next', '➡️ '+tr('Tiếp','Next'), ()=>{ sfx.tap(); step++; ctx.save({step}); if(step<ROUNDS){ round(); return; } gen++; hand=null; X.auto=null; tray.innerHTML=''; ctx.done(tr('Con nhìn nhóm rồi đoán cả đống!','You used one group to guess them all!')); }); tray.appendChild(b); hand=()=>b; X.auto=async()=>b.click(); };

    const round=()=>{ gen++; cancelAnimationFrame(raf); raf=0; Hand.clear(); stopSpeech(); tray.innerHTML=''; nl.innerHTML=''; nl.classList.remove('on'); big.textContent=''; hand=null; X.auto=null; X.total=0; guess=null; mark=0; got=null; fly=1; cv.onpointerdown=cv.onpointermove=null; T=gssTask(id, ctx.lv); prog=Array(Math.ceil(T.n/T.U)).fill(0); seen=id==='beans' ? 0 : T.n; fit(); START[id](); };
    const START={
      jar(){ talk(`Lọ bên trái có ${T.U} cái kẹo. Lọ kia có khoảng bao nhiêu?`, `The left jar has ${T.U} candies. About how many are in the other one?`); ask(); },
      birds(){ fly=0; draw(); talk(`Đàn chim bay tới kìa! Nhiều hơn hay ít hơn ${T.B} con?`, `Here come the birds! More or fewer than ${T.B}?`); anim(3200, t=>{ fly=t; }); ask(); },
      arena(){ talk(`Một hàng có ${T.U} chỗ ngồi. Cả sân có khoảng bao nhiêu chỗ?`, `One row has ${T.U} seats. About how many seats in all?`); ask(); },
      beans(){ talk('Con đổ một thìa đậu vào bát xem nhé!','Pour one spoon of beans into the bowl!'); const b=btn('lb-opt lb-next', '🥄 '+tr('Đổ một thìa','Pour one spoon'), ()=>{ sfx.pop(); tray.innerHTML=''; hand=null; X.auto=null; anim(500, t=>{ seen=Math.round(T.U*t); }, ()=>{ talk(`Một thìa có khoảng ${T.U} hạt. Cần mấy thìa thì đầy bát?`, `One spoon is about ${T.U} beans. How many spoons fill the bowl?`); ask(); }); }); tray.appendChild(b); hand=()=>b; X.auto=async()=>b.click(); },
      /* lướt ngón tay gom đủ một nhóm; nhóm 100 thì mỗi lần chạm gom 10 quả gần nhất */
      fruit(){ const U=T.U, per=U/10; got={set:new Set()}; talk(U===10 ? 'Con lướt ngón tay gom đủ 10 quả nhé!' : 'Con lướt ngón tay gom đủ 100 quả nhé!', `Slide your finger to gather ${U}!`);
        const take=(x,y,free)=>{ if(got.set.size>=U) return; const near=items.map((p,i)=>[Math.hypot(p[0]-x,p[1]-y),i]).filter(q=>!got.set.has(q[1])).sort((a,b)=>a[0]-b[0]); if(!free && (!near.length || near[0][0]>Math.max(26, L.s*.7))) return; near.slice(0, per).forEach(q=>{ if(got.set.size<U) got.set.add(q[1]); }); big.textContent=got.set.size; sfx.pop(); draw();
          if(got.set.size>=U){ cv.onpointerdown=cv.onpointermove=null; hand=null; X.auto=null; const a=[...got.set], rest=items.map((_,i)=>i).filter(i=>!got.set.has(i)), sm=x=>x; got={set:new Set(a.map((_,i)=>i)), order:a.concat(rest).map(sm)}; layout(); draw(); talk(`Đủ ${U} quả rồi! Cả rổ có khoảng bao nhiêu quả?`, `That is ${U}! About how many in the whole basket?`); wait(500, ()=>{ big.textContent=''; ask(); }); } };
        const xy=e=>{ const r=cv.getBoundingClientRect(); return [e.clientX-r.left, e.clientY-r.top]; }; cv.onpointerdown=e=>{ e.preventDefault(); take(...xy(e)); }; cv.onpointermove=e=>{ if(e.buttons || e.pointerType==='touch') take(...xy(e)); };
        hand=()=>cv; X.take=take; X.auto=async()=>{ while(got && !got.order) take(0,0,true); }; }
    };
    Mini.idle(ctx, n=>{ if(!hand || raf) return false; if(n===1){ if(line.textContent) say(line.textContent); return; } const h=hand(); if(h && h.isConnected) Hand.tap(h, {ms:3000}); });
    round();
  });
}
GAMES.guess = {ic:'🍬', vi:'Khoảng bao nhiêu?', en:'About how many?', bg:'#7fa3b8', start:startGuess, mascot:false};
