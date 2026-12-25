'use strict';
/* =========================================================
   🌰 Ô ĂN QUAN (cửa Trò chơi, kệ Cờ và dân gian; bản 337, CO1). Khung chung: boardgame.js. Lời CHỜ DUYỆT.
   - Bàn nhỏ (mầm non – lớp 1 mặc định): 5 ô × 3 dân, quan = 5, tổng 40. Bàn chuẩn (lớp 2 trở lên): 5 ô × 5 dân, quan = 10, tổng 70. Không khoá.
   - Ô 0..4 của bé, 5 = quan, 6..10 của Gấu, 11 = quan. Hướng +1 là đi từ ô 0 tới ô 4 rồi sang quan 5.
   - Rải hết tay: ô kế có dân → bốc rải tiếp; ô kế trống, ô sau có quân → ăn (rồi xét ăn liên tiếp); ô kế là quan, hoặc hai ô trống → hết lượt.
   - Năm ô của mình trống → lấy 5 quân đã ăn rải lại (thiếu thì giỏ ghi nợ). Hết hai quan → mỗi bên thu quân bên mình. Không dùng luật "quan non".
   - Cả lượt ≤ 12 giây: 6 viên đầu 0,4 giây, sau nhanh dần tới 0,1 giây; chạm bàn thì rải nhanh.
   ========================================================= */
const OQ_N = 12, OQ_SIZE = {nho:{d:3, q:5}, chuan:{d:5, q:10}}, OQ_MAX = 11500;
const oqW = i => (i+OQ_N*4)%OQ_N, oqQ = i => i===5 || i===11, oqMine = p => [0,1,2,3,4].map(i=>i+(p ? 6 : 0)), oqEmp = (s,i) => !s.b[i] && !s.Q[i];
function oqInit(size, first){ const z=OQ_SIZE[size]; return {z:size, q:z.q, b:Array.from({length:OQ_N}, (_,i)=>oqQ(i) ? 0 : z.d), Q:Array.from({length:OQ_N}, (_,i)=>oqQ(i) ? 1 : 0), got:[0,0], p:first ? 1 : 0}; }
const oqCl = s => ({...s, b:s.b.slice(), Q:s.Q.slice(), got:s.got.slice()});
const oqTotal = s => s.b.reduce((a,b)=>a+b,0)+s.Q.reduce((a,b)=>a+b,0)*s.q+s.got[0]+s.got[1];
const oqOver = s => oqEmp(s,5) && oqEmp(s,11);
const oqMoves = s => oqMine(s.p).filter(i=>s.b[i]).flatMap(i=>[[i,1],[i,-1]]);
const oqDry = s => !oqOver(s) && oqMine(s.p).every(i=>!s.b[i]);
function oqRefill(s){ s=oqCl(s); s.got[s.p]-=5; oqMine(s.p).forEach(i=>{ s.b[i]=1; }); return s; }
/* đi một nước: trả {s, steps, gain}. steps: ['take',ô,số] · ['sow',ô] · ['cap',ô,giá trị] */
function oqPlay(s0, [i,d]){ const s=oqCl(s0), steps=[]; let k=i, h=s.b[i], gain=0, sow=0; s.b[i]=0; steps.push(['take',i,h]);
  for(;;){ while(h){ k=oqW(k+d); s.b[k]++; h--; sow++; steps.push(['sow',k]); }
    let x=oqW(k+d); if(!oqEmp(s,x)){ if(oqQ(x) || sow>400) break; h=s.b[x]; s.b[x]=0; k=x; steps.push(['take',x,h]); continue; }
    while(oqEmp(s,x)){ const y=oqW(x+d); if(oqEmp(s,y)) break; const g=s.b[y]+s.Q[y]*s.q; s.got[s.p]+=g; gain+=g; s.b[y]=0; s.Q[y]=0; steps.push(['cap',y,g]); x=oqW(y+d); }
    break; }
  s.p=1-s.p; if(oqOver(s)) [0,1].forEach(p=>oqMine(p).forEach(j=>{ s.got[p]+=s.b[j]; s.b[j]=0; }));
  return {s, steps, gain}; }
function oqBest(s, f){ let m=-1e9, o=[]; for(const v of oqMoves(s)){ const x=f(v); if(x>m){ m=x; o=[v]; } else if(x===m) o.push(v); } return pick(o); }
const oqGreedy = s => oqBest(s, v=>oqPlay(s,v).gain);
const oqAI = (s, q) => Math.random()<q ? oqGreedy(s) : pick(oqMoves(s));
/* 💡 nước hay: ăn nhiều, mà lượt sau Gấu ăn được ít */
const oqHint = s => oqBest(s, v=>{ const r=oqPlay(s,v), g=r.s.got[s.p]-r.s.got[1-s.p]; if(oqOver(r.s)) return g; const t=oqDry(r.s) ? oqRefill(r.s) : r.s; return g-Math.max(...oqMoves(t).map(u=>oqPlay(t,u).gain)); });
/* nhịp từng bước (ms), cả lượt không quá OQ_MAX */
function oqPace(steps){ let n=0; const t=steps.map(([k])=>k==='sow' ? (n++<6 ? 400 : Math.max(100, 400*Math.pow(.8, n-6))) : k==='take' ? (n ? 150 : 350) : 600), sum=t.reduce((a,b)=>a+b,0);
  if(sum<=OQ_MAX) return t; let m=0, head=0; t.forEach((x,i)=>{ if(m<6) head+=x; if(steps[i][0]==='sow') m++; }); const k=(OQ_MAX-head)/(sum-head); m=0; return t.map((x,i)=>{ const y=m<6 ? x : x*k; if(steps[i][0]==='sow') m++; return y; }); }
/* chỗ từng ô [x,y,w,h] %, máy ngang và máy dọc (quay ngược kim đồng hồ: ô của bé thành cột phải, quan ở trên và dưới) */
function oqPos(i, tall){ const c=100/7;
  if(oqQ(i)){ const far=i===5; return tall ? [0, far ? 0 : 100-c, 100, c] : [far ? 100-c : 0, 0, c, 100]; }
  const mine=i<5, j=mine ? i : 10-i, a=c*(j+1); return tall ? [mine ? 50 : 0, 100-a-c, 50, c] : [a, mine ? 50 : 0, c, 50]; }
/* giỏ: xếp hạt thành từng chục */
function oqBasket(n){ if(n<0) return `<b>${n}</b><small>${tr('nợ','owes')} ${-n}</small>`; let h=''; for(let k=0;k<n;k+=10) h+=`<span class="oq-ten">${'<i></i>'.repeat(Math.min(10, n-k))}</span>`; return `<b>${n}</b><span class="oq-tens">${h}</span>`; }
const oqPic = body => `<svg viewBox="0 0 120 70" aria-hidden="true">${body}</svg>`, oqBox = (x, c, n) => `<rect x="${x}" y="18" width="34" height="34" rx="7" fill="${c}" stroke="#8d6e63" stroke-width="2"/>`+[[-7,-7],[7,-7],[0,0],[-7,7],[7,7]].slice(0,n).map(([a,b])=>`<circle cx="${x+17+a}" cy="${35+b}" r="4.5" fill="#7a5c4d"/>`).join('');
const OQ_HOW = [
  [oqPic(oqBox(4,'#fff','')+oqBox(43,'#ffe0a3',5)+oqBox(82,'#fff','')+'<path d="M84 9H106M99 3l8 6-8 6M36 9H14M21 3l-8 6 8 6" fill="none" stroke="#ef6c00" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'), 'Chạm một ô của con, rồi chọn mũi tên. Hạt được rải mỗi ô một viên.','Tap one of your squares, then pick an arrow. Drop one seed in each square.'],
  [oqPic(oqBox(4,'#ffe0a3',1)+oqBox(43,'#fff',3)+oqBox(82,'#fff',2)+'<path d="M22 12Q40 0 58 12M53 5l6 8-9 1" fill="none" stroke="#ef6c00" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'), 'Rải hết mà ô kế còn hạt thì bốc lên rải tiếp.','If the next square has seeds, pick them up and keep going.'],
  [oqPic(oqBox(4,'#ffe0a3',1)+oqBox(43,'#fff',0)+oqBox(82,'#c8e6c9',4)+'<path d="M22 12Q60 -6 98 12M92 5l7 8-9 1" fill="none" stroke="#2e7d32" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'), 'Ô kế trống thì con được lấy hết hạt ở ô sau đó. Hết hai ô quan là đếm hạt.','If the next square is empty, you take the seeds after it. When both big squares are empty, count!']];
/* đồng dao (lời dân gian) hiện khi xếp bàn */
const OQ_RHYME = 'Hàng trầu hàng cau, là hàng con gái.';

function oqMount(board, api){
  board.classList.add('oq-board'); const cells=[]; let sel=null, shown=null;
  for(let i=0;i<OQ_N;i++){ const c=el(oqQ(i) ? 'div' : 'button', 'oq-c '+(oqQ(i) ? 'q' : i<5 ? 'me' : 'you')); c.dataset.i=i; c.innerHTML='<span class="oq-st"></span><span class="oq-s"></span><em></em>'; board.appendChild(c); cells.push(c); if(!oqQ(i)) c.onclick=()=>tap(i); }
  const arr=[1,-1].map(d=>{ const a=el('button','oq-a','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12H19M12 4l8 8-8 8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>'); a.dataset.d=d; a.hidden=true; a.setAttribute('aria-label', d>0 ? tr('Rải về phía quan bên phải','Sow forward') : tr('Rải về phía quan bên trái','Sow backward')); board.appendChild(a);
    const peek=on=>{ cells.forEach(c=>c.classList.remove('oq-end')); if(on && sel!=null) cells[oqW(sel+d*shown.b[sel])].classList.add('oq-end'); };   // giữ tay: hiện ô cuối của lượt rải đầu
    a.addEventListener('pointerdown', ()=>peek(true)); ['pointerup','pointerleave','pointercancel'].forEach(e=>a.addEventListener(e, ()=>peek(false)));
    a.onclick=()=>{ if(sel==null) return; const m=[sel,d]; unsel(); sfx.pop(); api.go(m); }; return a; });
  let tall=false; const place=()=>{ cells.forEach((c,i)=>{ const [x,y,w,h]=oqPos(i, tall); c.style.left=x+'%'; c.style.top=y+'%'; c.style.width=w+'%'; c.style.height=h+'%'; }); if(sel!=null) aim(sel); };
  /* hai mũi tên hai bên ô đang chọn */
  function aim(i){ const [x,y,w,h]=oqPos(i, tall); arr.forEach((a,k)=>{ const d=k ? -1 : 1, up=(i<5 ? 1 : -1)*d, cx=x+w/2, cy=y+h/2; a.hidden=false; a.style.left=(tall ? cx : cx+up*w*.92)+'%'; a.style.top=(tall ? cy-up*h*.92 : cy)+'%'; a.style.setProperty('--r', (tall ? (up>0 ? -90 : 90) : (up>0 ? 0 : 180))+'deg'); }); }
  function unsel(){ sel=null; arr.forEach(a=>{ a.hidden=true; }); cells.forEach(c=>c.classList.remove('sel','oq-end')); }
  function select(i){ unsel(); sel=i; cells[i].classList.add('sel'); aim(i); }
  let open=false; function tap(i){ if(!open || !cells[i].classList.contains('can')){ if(open) sfx.tap(); return; } Hand.clear(); sfx.tap(); if(sel===i) return unsel(); select(i); }
  const seeds=n=>{ let h=''; for(let k=0;k<Math.min(n,20);k+=5) h+=`<span class="oq-5">${'<i></i>'.repeat(Math.min(5, n-k, 20-k))}</span>`; return h; };
  const cell=(s,i)=>{ const c=cells[i], n=s.b[i]; if(c.__n!==n){ c.__n=n; c.querySelector('.oq-s').innerHTML=seeds(n); } c.querySelector('em').textContent=n || (oqQ(i) ? '' : '0'); c.classList.toggle('zero', !n); c.classList.toggle('many', n>10);
    if(oqQ(i)) c.querySelector('.oq-st').textContent=s.Q[i] ? s.q : ''; c.classList.toggle('noq', oqQ(i) && !s.Q[i]);
    c.setAttribute('aria-label', oqQ(i) ? tr(`Ô quan${s.Q[i] ? ' '+s.q : ''}, ${n} hạt`,`Big square, ${n} seeds`) : tr(`${i<5 ? 'Ô của con' : 'Ô của bạn'}, ${n} hạt`,`${i<5 ? 'Your' : 'Their'} square, ${n} seeds`)); };
  const draw=s=>{ shown=s; cells.forEach((c,i)=>cell(s,i)); };
  const lit=(i, k)=>{ cells.forEach(c=>c.classList.remove('on')); if(i!=null){ cells[i].classList.add('on'); if(k && !isCalm()) animateOnce(cells[i], 'oq-hop'); } };
  /* diễn từng bước trên bản sao; q=im thì không nói */
  async function run(s0, m, quiet){ const ok=api.alive(), r=oqPlay(s0, m), T=oqPace(r.steps), w=oqCl(s0), small=s0.z==='nho'; let hand=0, first=true;
    for(let k=0;k<r.steps.length;k++){ const [a,i,n]=r.steps[k];
      if(a==='take'){ hand=n; w.b[i]=0; sfx.flip(); if(first && small && !quiet && !api.two()) say(Array.from({length:Math.min(6,n)}, (_,j)=>num(j+1)).join(', ')); first=false; lit(i); }
      else if(a==='sow'){ hand--; w.b[i]++; sfx.tap(); lit(i, true); }
      else { w.b[i]=0; w.Q[i]=0; w.got[s0.p]+=n; sfx.sparkle(); lit(i, true); api.basket(w); }
      cell(w,i); board.dataset.hand=hand||''; await api.wait(api.isFast() ? Math.min(45, T[k]) : T[k]); if(!ok()) return null; }
    lit(null); board.dataset.hand=''; return r; }
  Mini.onTall(board, on=>{ tall=on; place(); });
  return { draw, basket:(n,p,s)=>{ n.innerHTML=oqBasket(s.got[p]); },
    choose:(s,on)=>{ open=on; unsel(); const L=on ? oqMine(s.p).filter(i=>s.b[i]) : []; cells.forEach((c,i)=>{ c.classList.toggle('can', L.includes(i)); if(!oqQ(i)) c.tabIndex=L.includes(i) ? 0 : -1; }); },
    pick:async (s,[i,d])=>{ const ok=api.alive(); select(i); arr[d>0 ? 1 : 0].hidden=true; await api.wait(700); if(ok()) unsel(); },
    play:async (s,m)=>{ const r=await run(s,m); if(!r) return {s, gain:0}; let said=false; if(r.gain){ said=true; api.talk(api.two() ? tr(`${api.who(s.p)} lấy được ${r.gain} hạt!`,`${api.who(s.p)} took ${r.gain} seeds!`) : s.p===0 ? tr(`Con lấy được ${r.gain} hạt!`,`You took ${r.gain} seeds!`) : tr(`Tớ lấy được ${r.gain} hạt. Tới lượt con!`,`I took ${r.gain} seeds. Your turn!`)); await api.wait(500); } return {s:r.s, gain:r.gain, said}; },
    hint:(s,[i,d],soft)=>{ if(!soft || sel==null) select(i); const a=arr[d>0 ? 0 : 1]; Hand.tap(soft && sel!==i ? cells[i] : a, {ms:3000}); if(!soft){ const g=oqPlay(s,[i,d]).gain; api.talk(g ? tr(`Bốc ô này thì lấy được ${g} hạt.`,`This one takes ${g} seeds.`) : tr('Con thử bốc ô này nhé.','Try this square.')); } },
    pre:async s=>{ if(!oqDry(s)) return null; const ok=api.alive(); api.talk(api.two() ? tr(`${api.who(s.p)} hết hạt trên bàn, lấy 5 hạt trong giỏ rải lại.`,`${api.who(s.p)} puts 5 seeds back.`) : s.p===0 ? tr('Các ô của con trống rồi. Mình lấy 5 hạt trong giỏ rải lại nhé!','Your squares are empty. Put 5 seeds back!') : tr('Các ô của tớ trống rồi. Tớ rải lại 5 hạt nhé!','My squares are empty. I put 5 seeds back!')); await api.wait(1400); return ok() ? oqRefill(s) : null; },
    /* lần đầu: Gấu đi mẫu một lượt ngắn */
    demo:async s=>{ const ok=api.alive(), m=oqMoves(s).sort((a,b)=>oqPlay(s,a).steps.length-oqPlay(s,b).steps.length)[0]; api.talk(tr('Tớ đi mẫu nhé! Bốc ô này, rải mỗi ô một viên.','Watch me! Pick this square, drop one seed in each.')); Hand.tap(cells[m[0]]); await api.wait(1600); if(!ok()) return; select(m[0]); Hand.tap(arr[m[1]>0 ? 0 : 1]); await api.wait(1500); if(!ok()) return; Hand.clear(); unsel(); await run(s, m, true); if(!ok()) return; await api.wait(900); } };
}
GAMES.oanquan = {ic:'🌰', vi:'Ô ăn quan', en:'Mandarin squares', bg:'#d9b88f', mascot:false, start:stage=>Board.run(stage, {
  key:'oanquan', ic:'🌰', vi:'Ô ăn quan', en:'Mandarin squares', ratio:2.35, tall:.62,
  sizes:[{id:'nho', vi:'Bàn nhỏ: 3 hạt', en:'Small: 3 seeds'}, {id:'chuan', vi:'Bàn chuẩn: 5 hạt', en:'Standard: 5 seeds'}], size0:()=>Mini.lv()<=1 ? 'nho' : 'chuan',
  init:oqInit, ok:s=>!!OQ_SIZE[s.z] && s.b.length===OQ_N && oqTotal(s)===(s.z==='nho' ? 40 : 70), over:oqOver, score:s=>s.got, ai:oqAI, hint:oqHint, how:OQ_HOW, mount:oqMount,
  hello:()=>LANG==='en' ? '' : OQ_RHYME, praise:n=>tr(`Con rải một lần mà lấy được ${n} hạt!`, `One of your moves took ${n} seeds!`) })};
