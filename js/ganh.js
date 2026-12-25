'use strict';
/* =========================================================
   🐚 CỜ GÁNH (cửa Trò chơi, kệ Cờ và dân gian; bản 339, CO3). Khung chung: boardgame.js. Lời CHỜ DUYỆT.
   - Bàn 25 điểm (5×5), đường chéo ở điểm có (hàng + cột) chẵn. Mỗi bên 8 vỏ sò. Gợi ý từ lớp 2, không khoá.
   - Gánh: đi vào giữa hai quân bạn thẳng hàng thì hai quân lật sang màu mình (2, 4, 6… quân). Vây: nhóm quân bạn hết chỗ đi thì lật cả nhóm.
     Chỉ quân vừa đi mới gánh: bạn tự đi tới, kẹp hai bên một quân đang đứng yên, thì không ai bị lật. Bỏ luật "bắt buộc gánh" khi bạn mở (ghi trong Cách chơi).
   - Hết ván: một bên có 12 quân, hoặc 60 lượt, hoặc bên tới lượt không đi được → đếm quân.
   - ☰ → 🧩 12 thế cờ một nước, sinh từ hạt cố định, đúng một nước tốt nhất.
   - Xếp đầu ván (nhìn từ phía người chơi): hàng cuối 5 quân, hai mép hàng hai 2 quân, mép TRÁI hàng ba 1 quân – theo hình bàn cờ ở vi.wikipedia.org/wiki/Cờ_gánh (sửa ở bản 341).
   ========================================================= */
const GH_NB = Array.from({length:25}, (_,i)=>{ const r=Math.floor(i/5), c=i%5, L=[]; for(const [a,b] of [[0,1],[1,0],[0,-1],[-1,0],...((r+c)%2 ? [] : [[1,1],[1,-1],[-1,1],[-1,-1]])]){ const y=r+a, x=c+b; if(y>=0 && x>=0 && y<5 && x<5) L.push(y*5+x); } return L; });
const GH_GOAL = 12, GH_TURNS = 60;
/* b: 0 trống · 1 bé (dưới) · 2 bạn (trên) */
const ghInit = (z, first) => ({b:[2,2,2,2,2, 2,0,0,0,2, 1,0,0,0,2, 1,0,0,0,1, 1,1,1,1,1], p:first ? 1 : 0, t:0});
const ghCount = (s, p) => s.b.filter(v=>v===p+1).length;
const ghFrom = (s, i) => GH_NB[i].filter(j=>!s.b[j]);
const ghMoves = s => s.b.flatMap((v,i)=>v===s.p+1 ? ghFrom(s,i).map(j=>[i,j]) : []);
const ghOver = s => ghCount(s,0)>=GH_GOAL || ghCount(s,1)>=GH_GOAL || s.t>=GH_TURNS || !ghMoves(s).length;
/* đi một nước: trả {s, ganh:[ô bị gánh], vay:[ô bị vây]} */
function ghPlay(s, [i,j]){ const b=s.b.slice(), me=b[i], op=3-me, ganh=[], vay=[]; b[i]=0; b[j]=me;
  for(const k of GH_NB[j]){ const o=2*j-k; if(k<o && GH_NB[j].includes(o) && b[k]===op && b[o]===op) ganh.push(k,o); } ganh.forEach(k=>{ b[k]=me; });
  const seen=new Set(); for(let a=0;a<25;a++) if(b[a]===op && !seen.has(a)){ const G=[a]; let free=false; seen.add(a); for(const x of G) for(const y of GH_NB[x]){ if(!b[y]) free=true; else if(b[y]===op && !seen.has(y)){ seen.add(y); G.push(y); } } if(!free) vay.push(...G); } vay.forEach(k=>{ b[k]=me; });
  return {s:{...s, b, p:1-s.p, t:s.t+1}, ganh, vay}; }
const ghGain = (s, m) => { const r=ghPlay(s,m); return r.ganh.length+r.vay.length; };
function ghBest(s, f){ let v=-1e9, o=[]; for(const m of ghMoves(s)){ const x=f(m); if(x>v){ v=x; o=[m]; } else if(x===v) o.push(m); } return pick(o); }
const ghAI = (s, q) => Math.random()<q ? ghBest(s, m=>ghGain(s,m)) : pick(ghMoves(s));
const ghHint = s => ghBest(s, m=>{ const r=ghPlay(s,m), M=ghMoves(r.s); return r.ganh.length+r.vay.length-(M.length ? Math.max(...M.map(x=>ghGain(r.s,x))) : 0); });
/* 12 thế: 4 thế gánh 2, 4 thế gánh 4, 4 thế gánh 6 (dễ trước); đúng một nước lật nhiều quân nhất, không tính vây */
const GH_PUZ = {};
function ghPuz(i){ if(GH_PUZ[i]) return GH_PUZ[i]; const R=ppRng(i*6151+77), want=[2,4,6][i>>2], sh=()=>{ const a=[...Array(25).keys()]; for(let k=24;k>0;k--){ const j=Math.floor(R()*(k+1)); [a[k],a[j]]=[a[j],a[k]]; } return a; }; let s, best;
  for(let n=0;n<60000;n++){ const a=sh(), me=want===6 ? 5 : 6; s={b:Array(25).fill(0), p:0, t:0}; a.slice(0,me).forEach(k=>{ s.b[k]=1; }); a.slice(me,me+(want===2 ? 5 : 8)).forEach(k=>{ s.b[k]=2; });
    const M=ghMoves(s).map(m=>[m,ghPlay(s,m)]), g=M.map(([,r])=>r.ganh.length+r.vay.length), mx=Math.max(...g); if(mx!==want || g.filter(x=>x===mx).length!==1) continue; const k=g.indexOf(mx); if(M[k][1].vay.length) continue;
    if(s.b.some((v,k)=>v && !ghFrom(s,k).length && GH_NB[k].every(j=>s.b[j]===3-v))) continue; best=M[k][0]; break; }
  return GH_PUZ[i]={s, good:[best], want, ask:tr(`Đi nước nào gánh được ${want} quân?`,`Which move flips ${want} shells?`), yes:tr(`Đúng rồi, con gánh được ${want} quân!`,`Yes, you flipped ${want}!`), no:tr('Còn nước gánh được nhiều hơn. Con thử lại nhé.','There is a better move. Try again.')}; }
/* vỏ sò: bé = sò quạt cam có gân, bạn = ốc xoắn xanh; khác cả màu và hình */
const ghPic = p => p ? '<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="40" fill="#5b8fd6" stroke="#27508f" stroke-width="5"/><path d="M4 4C-4 -2 -12 6 -6 14C2 24 22 16 20 -2C18 -22 -10 -28 -22 -12C-32 4 -22 26 -4 30" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></svg>'
  : '<svg viewBox="-50 -50 100 100" aria-hidden="true"><path d="M-12 40H12L16 28C40 20 50 -4 38 -22C30 -38 12 -44 0 -44C-12 -44 -30 -38 -38 -22C-50 -4 -40 20 -16 28Z" fill="#f59a5a" stroke="#a24a12" stroke-width="5" stroke-linejoin="round"/><path d="M0 26V-36M-8 26L-24 -28M8 26L24 -28" stroke="#a24a12" stroke-width="4" stroke-linecap="round"/></svg>';
const ghDot = (x,y,p) => `<circle cx="${x}" cy="${y}" r="11" fill="${p==='a' ? '#f59a5a' : p==='b' ? '#5b8fd6' : '#fff'}" stroke="${p==='a' ? '#a24a12' : p==='b' ? '#27508f' : '#9a7b56'}" stroke-width="3"/>`, ghFig = body => `<svg viewBox="0 0 120 80" aria-hidden="true"><rect width="120" height="80" rx="10" fill="#f0dfc0"/><path d="M20 20H100M20 60H100M20 20V60M60 20V60M100 20V60M20 20L60 60L100 20" stroke="#9a7b56" stroke-width="3" fill="none"/>${body}</svg>`;
const GH_AR = 'fill="none" stroke="#7b2fb5" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"';
const GH_HOW = [
  [ghFig(ghDot(60,60,'a')+`<path d="M60 46V30M53 37l7-8 7 8" ${GH_AR}/>`), 'Chạm quân của con, rồi chạm điểm sáng cạnh nó để đi theo đường kẻ.','Tap your shell, then a glowing spot next to it.'],
  [ghFig(ghDot(20,20,'b')+ghDot(100,20,'b')+ghDot(60,60,'a')+`<path d="M60 46V30M53 37l7-8 7 8" ${GH_AR}/>`), 'Gánh: đi vào giữa hai quân của bạn thì hai quân đó đổi sang màu của con. Không bắt buộc phải gánh.','Carry: move between two of their shells and both turn your colour. You do not have to.'],
  [ghFig(ghDot(20,20,'b')+ghDot(60,20,'a')+ghDot(20,60,'a')+ghDot(60,60,'a')), 'Vây: quân của bạn hết chỗ đi thì cũng đổi màu. Ai có 12 quân, hoặc sau 60 lượt, thì đếm quân.','Surround: shells with nowhere to go change colour too. At 12 shells or 60 turns, count!']];

function ghMount(board, api){
  board.classList.add('gh-board'); const X=i=>10+20*(i%5), Y=i=>10+20*Math.floor(i/5); let ln='';
  GH_NB.forEach((L,i)=>L.forEach(j=>{ if(j>i) ln+=`M${X(i)} ${Y(i)}L${X(j)} ${Y(j)}`; }));
  board.insertAdjacentHTML('beforeend', `<svg class="gh-ln" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${ln}"/></svg>`);
  let shown=null, open=false, sel=null; const pts=[]; for(let i=0;i<25;i++){ const b=el('button','gh-p'); b.dataset.i=i; b.style.left=X(i)+'%'; b.style.top=Y(i)+'%'; board.appendChild(b); pts.push(b); b.onclick=()=>{ if(b.__drag){ b.__drag=false; return; } tap(i); }; }
  const unsel=()=>{ sel=null; pts.forEach(p=>p.classList.remove('sel','to')); };
  const select=i=>{ unsel(); sel=i; pts[i].classList.add('sel'); ghFrom(shown,i).forEach(j=>pts[j].classList.add('to')); };
  function tap(i){ if(!open) return; Hand.clear(); if(sel!=null && pts[i].classList.contains('to')){ const m=[sel,i]; unsel(); sfx.pop(); return api.go(m); }
    sfx.tap(); if(shown.b[i]===shown.p+1 && i!==sel){ if(ghFrom(shown,i).length) return select(i); if(!isCalm()) animateOnce(pts[i],'hoa-full'); } unsel(); }
  /* kéo quân cũng được: thả gần điểm sáng nào thì đi tới đó */
  let dr=null; board.addEventListener('pointerdown', e=>{ const p=e.target.closest('.gh-p'); if(!open || !p) return; const i=+p.dataset.i; if(shown.b[i]===shown.p+1 && ghFrom(shown,i).length) dr={i, id:e.pointerId, x:e.clientX, y:e.clientY, on:false}; });
  const mv=e=>{ if(!dr || e.pointerId!==dr.id) return; const dx=e.clientX-dr.x, dy=e.clientY-dr.y; if(!dr.on && Math.hypot(dx,dy)<12) return; if(!dr.on){ dr.on=true; select(dr.i); } const g=pts[dr.i].firstChild; if(g) g.style.transform=`translate(${dx}px,${dy}px) scale(1.1)`; };
  const up=e=>{ if(!dr || e.pointerId!==dr.id) return; const d=dr; dr=null; if(!d.on) return; const g=pts[d.i].firstChild; if(g) g.style.transform=''; pts[d.i].__drag=true; setTimeout(()=>{ pts[d.i].__drag=false; }, 60); if(!open || e.type==='pointercancel') return unsel(); const R=board.getBoundingClientRect(), t=ghFrom(shown,d.i).find(j=>Math.hypot(e.clientX-R.left-R.width*X(j)/100, e.clientY-R.top-R.height*Y(j)/100)<R.width*.11); unsel(); if(t!=null){ sfx.pop(); api.go([d.i,t]); } };
  window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  const label=(s,i)=>pts[i].setAttribute('aria-label', `${tr('Hàng','Row')} ${Math.floor(i/5)+1}, ${tr('cột','column')} ${i%5+1}: ${s.b[i] ? (s.b[i]===1 ? tr('quân của con','your shell') : tr('quân của bạn','their shell')) : tr('trống','empty')}`);
  const draw=s=>{ shown=s; pts.forEach((p,i)=>{ if(p.__v!==s.b[i]){ p.__v=s.b[i]; p.innerHTML=s.b[i] ? `<span>${ghPic(s.b[i]-1)}</span>` : ''; } label(s,i); }); };
  return { draw, off:()=>{ window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); },
    basket:(n,p,s)=>{ n.innerHTML=`<span class="gh-ic">${ghPic(p)}</span><b>${ghCount(s,p)}</b>`; },
    choose:(s,on)=>{ open=on; unsel(); pts.forEach((p,i)=>p.classList.toggle('can', on && s.b[i]===s.p+1 && ghFrom(s,i).length>0)); },
    pick:async (s,[i,j])=>{ const ok=api.alive(); shown=s; select(i); await api.wait(650); if(ok()) unsel(); },
    play:async (s,m)=>{ const ok=api.alive(), r=ghPlay(s,m), [i,j]=m, mid={...s, b:s.b.slice()}; mid.b[i]=0; mid.b[j]=s.p+1; draw(mid); const T=isCalm() ? 60 : 320, g=pts[j].firstChild;
      if(!isCalm() && g.animate){ const w=board.clientWidth/100, h=board.clientHeight/100; g.animate([{transform:`translate(${(X(i)-X(j))*w}px,${(Y(i)-Y(j))*h}px)`},{transform:'none'}], {duration:T*bgT(), easing:'ease-in-out'}); }
      await api.wait(T+80); if(!ok()) return {s:r.s, gain:0}; let said=false;
      for(const [L,k] of [[r.ganh,'g'],[r.vay,'v']]) if(L.length){ L.forEach(x=>pts[x].classList.add('flip')); sfx.flip(); await api.wait(420); if(!ok()) return {s:r.s, gain:0}; L.forEach(x=>{ mid.b[x]=s.p+1; }); draw({...mid}); sfx.sparkle(); await api.wait(420); if(!ok()) return {s:r.s, gain:0}; pts.forEach(p=>p.classList.remove('flip')); }
      const n=r.ganh.length+r.vay.length; draw(r.s);
      if(n && !api.puz()){ said=true; const act=r.ganh.length ? tr('gánh được','flipped') : tr('vây được','surrounded'), w=api.two() ? api.who(s.p) : s.p ? tr('Tớ','I') : tr('Con','You'); api.talk(`${w} ${act} ${n} ${tr('quân!','shells!')}`); await api.wait(700); }
      return {s:r.s, gain:n, said}; },
    hint:(s,[i,j],soft)=>{ if(!open) return; select(i); Hand.drag(pts[i], pts[j], {loops:2}); if(!soft && !api.puz()){ const n=ghGain(s,[i,j]); api.talk(n ? tr(`Đi nước này thì lật được ${n} quân.`,`This move flips ${n}.`) : tr('Con thử nước này nhé.','Try this move.')); } },
    demo:async s=>{ api.talk(tr('Chạm quân của con, rồi chạm điểm sáng. Đi vào giữa hai quân của tớ là gánh được!','Tap your shell, then a glowing spot. Move between two of mine to flip them!')); const m=ghMoves(s)[0]; select(m[0]); Hand.drag(pts[m[0]], pts[m[1]], {loops:2}); await api.wait(3600); unsel(); Hand.clear(); } };
}
GAMES.ganh = {ic:'🐚', vi:'Cờ gánh', en:'Carry chess', bg:'#e0b98a', mascot:false, start:stage=>Board.run(stage, {
  key:'ganh', ic:'🐚', vi:'Cờ gánh', en:'Carry chess', ratio:1, tall:.95, sizes:[{id:'5', vi:'Bàn 5 × 5', en:'5 × 5 board'}], size0:()=>'5',
  init:ghInit, ok:s=>s.b.length===25 && ghCount(s,0)+ghCount(s,1)===16, over:ghOver, score:s=>[ghCount(s,0), ghCount(s,1)], ai:ghAI, hint:ghHint, how:GH_HOW, mount:ghMount, puz:ghPuz,
  endLine:(s,d,api)=>api.two() ? tr('Hai bên cùng đếm quân nào!','Let\'s count the shells!') : d>0 ? tr('Con có nhiều quân hơn tớ!','You have more shells than me!') : d<0 ? tr('Ván này tớ có nhiều quân hơn. Tiếc nhỉ! Mình thử lại nhé.','I have more shells this time. Aw! Let\'s try again.') : tr('Hai bên bằng nhau!','We are even!'),
  praise:n=>tr(`Con đi một nước mà lật được ${n} quân!`,`One of your moves flipped ${n}!`) })};
