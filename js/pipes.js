'use strict';
/* =========================================================
   💧 DẪN NƯỚC (cửa Trò chơi, bản 130) – trò suy luận nhiều màn cho tuổi 6–12, bé nhỏ chơi được màn đầu.
   Bé chạm một ô ống để xoay 90°. Nối nước từ vòi 🚰 bên trái tới cây 🌱 bên phải; nước tới đâu ống xanh tới đó, cây được tưới thì nở hoa.
   - 60 màn khó dần: 3×3 → 4×4 → 5×5 → 6×6 (2 cây từ màn 31) → 7×7 (3 cây từ màn 48); từ màn 20 có ống chữ T để nhử.
   - Màn sinh từ hạt cố định theo số màn: chơi lại vẫn đúng màn đó, nên kỷ lục (số lần xoay ít nhất) của bé có nghĩa.
   - Không đồng hồ, không thua; 💡 gợi ý không mất gì, ↩️ làm lại ngay. Mỗi màn 1–3 sao nhỏ theo số lần xoay so với ít nhất.
   - Lần đầu qua màn được một sao. Màn "xong" tự sang màn tiếp sau 2,5 giây (bé chạm thì dừng).
   - Bạn ếch 🐸 nhắc ngắn. Lưu riêng từng bé: store 'pipesMap' = {best:{n: số lần xoay}}.
   Màn nhỏ (≤ 49 ô) nên sinh ngay trên luồng chính trong vài phần nghìn giây, không cần luồng riêng.
   ========================================================= */
const PP_N = 60;
const PP_DIR = [[0,-1,1],[1,0,2],[0,1,4],[-1,0,8]];   // [dx, dy, bit]: Bắc 1, Đông 2, Nam 4, Tây 8
const ppOpp = b => b===1 ? 4 : b===2 ? 8 : b===4 ? 1 : 2;
const ppRot = (b, k=1) => { for(let i=0;i<(k&3);i++) b=((b<<1)|(b>>3))&15; return b; };
const ppSpec = n => { const size = n<=6 ? 3 : n<=15 ? 4 : n<=27 ? 5 : n<=42 ? 6 : 7;
  return {size, plants: n>=48 ? 3 : n>=31 ? 2 : 1, tees: n>=20, minLen: size<=3 ? 3 : size + Math.floor(size/2) + (n%3)}; };
function ppRng(seed){ let a=seed>>>0; return ()=>{ a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^(t>>>15), t|1); t^=t+Math.imul(t^(t>>>7), t|61); return ((t^(t>>>14))>>>0)/4294967296; }; }
// đường đi ngẫu nhiên không cắt nhau từ ô đầu tới ô đích (tìm sâu, xáo hướng)
function ppWalk(N, s, t, R, cap=6000){
  const id=(x,y)=>y*N+x, seen=new Set([id(...s)]), path=[s]; let steps=0;
  const order=()=>{ const a=[0,1,2,3]; for(let i=3;i>0;i--){ const j=Math.floor(R()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  const stack=[order()];
  while(path.length && steps++<cap){
    const [x,y]=path[path.length-1];
    if(x===t[0] && y===t[1]) return path.slice();
    const ds=stack[stack.length-1]; let moved=false;
    while(ds.length){ const d=PP_DIR[ds.pop()], nx=x+d[0], ny=y+d[1];
      if(nx<0||ny<0||nx>=N||ny>=N||seen.has(id(nx,ny))) continue;
      seen.add(id(nx,ny)); path.push([nx,ny]); stack.push(order()); moved=true; break; }
    if(!moved){ path.pop(); stack.pop(); }
  }
  return null;
}
const ppLink = (bits, N, a, b) => { const dx=b[0]-a[0], dy=b[1]-a[1], d=PP_DIR.find(q=>q[0]===dx && q[1]===dy); bits[a[1]*N+a[0]] |= d[2]; bits[b[1]*N+b[0]] |= ppOpp(d[2]); };
// số lần xoay ít nhất mong muốn: tăng dần theo màn
const ppTarget = n => n<10 ? 1+n : Math.round(n*1.1);
function ppGen(n){
  const sp=ppSpec(n), R=ppRng(n*7919+13), want=ppTarget(n); let best=null, got=0;
  for(let t=0; t<60 && got<8; t++){ const lv=ppTry(n, sp, R); if(!lv) continue; got++;
    if(!best || Math.abs(lv.par-want)<Math.abs(best.par-want)) best=lv; }
  return best;
}
function ppTry(n, sp, R){
  const N=sp.size, ri=k=>Math.floor(R()*k);
  const sr=ri(N), tr=ri(N), path=ppWalk(N, [0,sr], [N-1,tr], R);
  if(!path || path.length<sp.minLen) return null;
  const bits=new Array(N*N).fill(0), sol=new Set(path.map(([x,y])=>y*N+x)), plants=[tr];
  for(let i=1;i<path.length;i++) ppLink(bits, N, path[i-1], path[i]);
  bits[sr*N] |= 8; bits[tr*N+N-1] |= 2;
  // thêm cây: nhánh ngắn nhất từ đường nước tới một ô mép phải còn trống
  for(let p=1; p<sp.plants; p++){
    const rows=[]; for(let y=0;y<N;y++) if(!plants.includes(y) && !sol.has(y*N+N-1)) rows.push(y);
    if(!rows.length) return null; const goal=rows[ri(rows.length)], prev=new Map(), q=[];
    for(const c of sol){ prev.set(c, -1); q.push(c); }
    let hit=-1;
    while(q.length && hit<0){ const c=q.shift(), x=c%N, y=(c-x)/N;
      for(const k of ppMix([0,1,2,3], R)){ const d=PP_DIR[k], nx=x+d[0], ny=y+d[1], nc=ny*N+nx;
        if(nx<0||ny<0||nx>=N||ny>=N||prev.has(nc)) continue; prev.set(nc, c); if(nx===N-1 && ny===goal){ hit=nc; break; } q.push(nc); } }
    if(hit<0) return null;
    let c=hit; while(prev.get(c)!==-1 && !sol.has(c)){ const pc=prev.get(c); ppLink(bits, N, [pc%N, (pc-pc%N)/N], [c%N, (c-c%N)/N]); sol.add(c); c=pc; }
    bits[goal*N+N-1] |= 2; plants.push(goal);
  }
  // ô nhử: ống thẳng, ống cong, từ màn 20 có ống chữ T
  for(let i=0;i<N*N;i++) if(!sol.has(i)){ const r=R(); bits[i] = sp.tees && r<.22 ? pick4([7,14,13,11], ri) : r<.55 ? pick4([5,10], ri) : pick4([3,6,12,9], ri); }
  // xoay: ô nhử xoay ngẫu nhiên; màn đầu chỉ xáo vài ô trên đường nước, từ màn 10 xáo hết
  const solA=[...sol].sort((a,b)=>a-b), rot=bits.map((_,i)=>sol.has(i) ? 0 : ri(4));
  const mix = n<10 ? ppMix(solA.slice(), R).slice(0, Math.min(solA.length, 1+Math.ceil(n/2))) : solA;
  for(const c of mix) rot[c]=ri(4);
  const lv={n, N, sr, plants:plants.slice().sort((a,b)=>a-b), base:bits, rot, sol:solA};
  let g=0; while(ppWin(lv, rot) && g++<20){ const c=mix[ri(mix.length)]; rot[c]=(rot[c]+1)&3; }
  if(ppWin(lv, rot)) return null;
  lv.par = solA.reduce((s,c)=>s+ppNeed(bits[c], rot[c]), 0);
  return lv;
}
// xáo theo hạt (không dùng sort với hàm so sánh ngẫu nhiên: mỗi trình duyệt gọi khác nhau)
function ppMix(a, R){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(R()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function pick4(a, ri){ return a[ri(a.length)]; }
// số lần chạm ít nhất để ô (đang xoay r) về đúng hình gốc
const ppNeed = (b, r) => { for(let k=0;k<4;k++) if(ppRot(b, r+k)===b) return k; return 0; };
// nước chảy từ vòi: trả về tập ô có nước
function ppFlow(lv, rot){
  const N=lv.N, cur=i=>ppRot(lv.base[i], rot[i]), s=lv.sr*N, wet=new Set();
  if(!(cur(s)&8)) return wet; wet.add(s); const q=[s];
  while(q.length){ const c=q.shift(), x=c%N, y=(c-x)/N, b=cur(c);
    for(const [dx,dy,bit] of PP_DIR){ if(!(b&bit)) continue; const nx=x+dx, ny=y+dy; if(nx<0||ny<0||nx>=N||ny>=N) continue; const nc=ny*N+nx;
      if(!wet.has(nc) && (cur(nc)&ppOpp(bit))){ wet.add(nc); q.push(nc); } } }
  return wet;
}
const ppWatered = (lv, rot, wet) => lv.plants.filter(y=>{ const c=y*lv.N+lv.N-1; return wet.has(c) && (ppRot(lv.base[c], rot[c])&2); });
const ppWin = (lv, rot) => ppWatered(lv, rot, ppFlow(lv, rot)).length===lv.plants.length;
const ppStars = (taps, par) => taps<=par ? 3 : taps<=par+3 ? 2 : 1;
const ppData = () => { const d=store.get('pipesMap', null); return d && typeof d==='object' && d.best && typeof d.best==='object' ? d : {best:{}}; };
// ống vẽ bằng SVG theo hình gốc; xoay cả hình bằng CSS
function ppSvg(b){
  const arm = {1:'M50 50 V-2', 2:'M50 50 H102', 4:'M50 50 V102', 8:'M50 50 H-2'};
  const d=[1,2,4,8].filter(k=>b&k).map(k=>arm[k]).join(' ');
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><path class="pp-pipe" d="${d}"/><path class="pp-shine" d="${d}"/><path class="pp-water" d="${d}"/><circle class="pp-joint" cx="50" cy="50" r="16"/><circle class="pp-bolt" cx="50" cy="50" r="6"/></svg>`;
}
function startPipes(stage){
  let lv=null, rot=[], ang=[], taps=0, busy=true, dead=false, ov=null, autoT=0, first=true;
  stage.innerHTML='';
  const root=el('div','pp'), top=el('div','pp-top'), mapB=el('button','pp-btn','🗺️'), title=el('div','pp-title'), info=el('div','pp-info'), hintB=el('button','pp-btn','💡'), resetB=el('button','pp-btn','↩️');
  mapB.setAttribute('aria-label', tr('Bản đồ các màn','Level map')); hintB.setAttribute('aria-label', tr('Gợi ý','Hint')); resetB.setAttribute('aria-label', tr('Làm lại màn này','Restart this level'));
  const pal=el('div','pp-pal','<span class="pp-buddy">🐸</span>'), bubble=el('div','pp-bubble'), wrap=el('div','pp-wrap'), board=el('div','pp-board');
  pal.appendChild(bubble); top.append(mapB, title, info, hintB, resetB); wrap.appendChild(board); root.append(top, pal, wrap); stage.appendChild(root);
  const buddy=(vi,en,speak=true)=>{ bubble.textContent=tr(vi,en); animateOnce(bubble,'mg-pop'); if(speak && !Grown.on()) say(tr(vi,en)); };
  const best=n=>+ppData().best[n]||0;
  const showInfo=()=>{ if(!lv) return; const pb=recordsOn() ? best(lv.n) : 0;
    title.innerHTML=`<b>${tr('Màn','Level')} ${lv.n}</b>`;
    info.innerHTML=`<span>🔄 ${taps}</span><span>🎯 ${lv.par}</span>`+(pb ? `<span class="pp-pb">🏅 ${pb}</span>` : '');
    info.setAttribute('aria-label', tr(`Đã xoay ${taps} lần, ít nhất ${lv.par} lần`, `${taps} turns, fewest is ${lv.par}`)); };
  function fit(){
    if(!lv) return; const r=stage.getBoundingClientRect(), short=r.height<460 && r.width>r.height; root.classList.toggle('short', short);
    // máy ngang thấp (điện thoại xoay ngang): nút xếp cột bên trái, sân dùng hết chiều cao
    const H = short ? r.height-12 : r.height-top.offsetHeight-pal.offsetHeight-24, W = short ? r.width-top.offsetWidth-28 : r.width-16;
    const c=Math.max(30, Math.floor(Math.min((W-8)/(lv.N+1.24), (H-8)/lv.N, 110)));
    board.style.setProperty('--c', c+'px'); board.style.gridTemplateColumns=`calc(var(--c)*.62) repeat(${lv.N}, var(--c)) calc(var(--c)*.62)`; board.style.gridTemplateRows=`repeat(${lv.N}, var(--c))`;
  }
  function draw(){
    board.innerHTML=''; const N=lv.N;
    for(let y=0;y<N;y++){
      board.appendChild(el('div','pp-side l', y===lv.sr ? '<span class="pp-tap"><i>💧</i></span>' : ''));
      for(let x=0;x<N;x++){ const i=y*N+x, b=el('button','pp-cell', ppSvg(lv.base[i])); b.dataset.i=i; b.setAttribute('aria-label', tr(`Ống ô ${x+1}, ${y+1}`, `Pipe ${x+1}, ${y+1}`));
        b.firstChild.style.transform=`rotate(${ang[i]*90}deg)`; b.onclick=()=>turn(i); board.appendChild(b); }
      board.appendChild(el('div','pp-side r', lv.plants.includes(y) ? `<span class="pp-pot"><span class="pp-plant" data-y="${y}">🌱</span></span>` : ''));
    }
    flow(false);
  }
  function flow(check=true){
    const wet=ppFlow(lv, rot), ok=ppWatered(lv, rot, wet);
    board.querySelectorAll('.pp-cell').forEach(b=>b.classList.toggle('wet', wet.has(+b.dataset.i)));
    board.querySelectorAll('.pp-plant').forEach(p=>{ const on=ok.includes(+p.dataset.y); if(on && p.textContent!=='🌻'){ p.textContent='🌻'; p.parentNode.classList.add('on'); animateOnce(p,'mg-pop'); } else if(!on){ p.textContent='🌱'; p.parentNode.classList.remove('on'); } });
    if(check && ok.length===lv.plants.length) win();
  }
  function turn(i){
    if(busy || dead || ov || !lv) return; Hand.clear(); board.querySelectorAll('.pp-cell.hint').forEach(b=>b.classList.remove('hint'));
    rot[i]=(rot[i]+1)&3; ang[i]++; taps++; sfx.tap && sfx.tap();
    const b=board.querySelector(`.pp-cell[data-i="${i}"]`); if(b) b.firstChild.style.transform=`rotate(${ang[i]*90}deg)`;
    showInfo(); flow();
  }
  function play(n){
    n=Math.max(1, Math.min(PP_N, n|0)); closeOv(); Hand.clear();
    lv=ppGen(n); if(!lv){ lv=ppGen(1); }
    rot=lv.rot.slice(); ang=rot.slice(); taps=0; busy=false; try{ Measure.lv('pipes', n); }catch(e){} fit(); draw(); showInfo();
    if(first){ first=false; buddy('Chạm vào ống để xoay. Bé nối nước từ vòi tới cây nhé!', 'Tap a pipe to turn it. Bring the water to the plant!'); }
    else buddy(lv.plants.length>1 ? `Màn ${n}: có ${lv.plants.length} cây cần nước đấy!` : `Màn ${n}. Bé thử nhé!`, lv.plants.length>1 ? `Level ${n}: ${lv.plants.length} plants need water!` : `Level ${n}. Have a go!`, lv.plants.length>1);
  }
  function win(){
    busy=true; try{ Measure.win('pipes', lv.n); }catch(e){} const n=lv.n, s=ppStars(taps, lv.par), D=ppData(), old=+D.best[n]||0; let rec=false;
    if(!old || taps<old){ D.best[n]=taps; store.set('pipesMap', D); rec=true; }
    if(!old) addStar();
    track(true, null); sfx.win && sfx.win(); board.classList.add('done'); burstAt(board, 14, ['💧','🌻','✨']);
    later(()=>{ if(dead || !lv || lv.n!==n) return; board.classList.remove('done'); donePanel(s, old, rec); }, 1100);
  }
  const closeOv=()=>{ clearTimeout(autoT); if(ov){ ov.remove(); ov=null; } };
  function donePanel(s, old, rec){
    closeOv(); ov=el('div','pp-ov'); const card=el('div','pp-card'), row=el('div','pp-stars'), btns=el('div','pp-btns');
    for(let i=0;i<3;i++) row.appendChild(el('span','pp-star'+(i<s?' on':''),'⭐'));
    if(!recordsOn()){ rec=false; old=0; }
    const l1=tr(`Bé xoay ${taps} lần.`, `You turned ${taps} times.`);
    const l2 = s===3 ? tr('Ít lần xoay nhất luôn!','The fewest turns!') : rec && old ? tr(`Kỷ lục mới của bé! Lần trước là ${old} lần.`, `Your new best! Last time: ${old}.`) : old ? tr(`Kỷ lục của bé là ${old} lần.`, `Your best is ${old}.`) : tr(`Ít nhất là ${lv.par} lần. Bé thử lại được đấy!`, `The fewest is ${lv.par}. You can try again!`);
    card.append(row, el('div','pp-line', '🔄 '+l1), el('div','pp-line2'+(rec && old ? ' rec' : ''), (rec && old ? '🏅 ' : '')+l2), btns);
    const add=(t,cls,fn)=>{ const b=el('button','btn '+cls, t); b.onclick=()=>{ sfx.tap && sfx.tap(); stopSpeech(); fn(); }; btns.appendChild(b); return b; };
    const n=lv.n;
    if(n<PP_N) add(tr('▶️ Màn tiếp','▶️ Next level'), 'pp-next', ()=>play(n+1));
    add(tr('🔁 Chơi lại','🔁 Play again'), 'pp-again', ()=>play(n));
    add(tr('🗺️ Bản đồ','🗺️ Map'), 'pp-tomap', openMap);
    ov.appendChild(card); root.appendChild(ov); say([praise(), l1, l2]);
    // bé thường chơi tiếp: 2,5 giây sau tự sang màn tiếp; chạm vào bảng thì dừng
    if(n<PP_N){ const bar=el('div','pp-auto'); card.appendChild(bar); autoT=setTimeout(()=>{ if(!dead && ov) play(n+1); }, Mini && Mini.AUTO_NEXT || 2500);
      ov.addEventListener('pointerdown', ()=>{ clearTimeout(autoT); bar.remove(); }, {once:true}); }
  }
  function openMap(){
    closeOv(); stopSpeech(); Hand.clear(); const D=ppData(); ov=el('div','pp-ov pp-map');
    const head=el('div','pp-ovh'), x=el('button','pp-x','✖'), nodes=el('div','pp-nodes'), done=Object.keys(D.best).length;
    x.setAttribute('aria-label', tr('Đóng','Close')); x.onclick=()=>{ sfx.tap && sfx.tap(); closeOv(); };
    head.append(el('span','pp-ovt', `🗺️ ${tr('Vườn của bé','Garden map')} · 🌻 ${done}/${PP_N}`), x);
    let nx=1; while(D.best[nx]) nx++;
    for(let n=1;n<=PP_N;n++){ const pb=+D.best[n]||0;
      const b=el('button','pp-node'+(pb?' done':n===nx?' next':''), `<b>${n}</b><small>${pb ? '🌻' : '▶️'}</small>`+(pb && recordsOn() ? `<em>🔄 ${pb}</em>` : ''));
      b.dataset.n=n; b.setAttribute('aria-label', tr(`Màn ${n}`, `Level ${n}`)+(pb && recordsOn() ? tr(`, kỷ lục ${pb} lần xoay`, `, best ${pb} turns`) : ''));
      b.onclick=()=>{ sfx.boing && sfx.boing(); play(n); };
      nodes.appendChild(b); }
    ov.append(head, nodes); root.appendChild(ov); Mini.levels(nodes, [15,42]);
  }
  mapB.onclick=()=>{ sfx.tap && sfx.tap(); openMap(); };
  hintB.onclick=()=>{ if(busy || !lv) return; try{ Measure.hint(); }catch(e){} const c=lv.sol.find(i=>ppRot(lv.base[i], rot[i])!==lv.base[i]); if(c===undefined) return;
    const b=board.querySelector(`.pp-cell[data-i="${c}"]`); if(!b) return; b.classList.add('hint'); Hand.tap(b, {ms:2400}); buddy('Bé thử xoay ống này xem!', 'Try turning this pipe!'); };
  resetB.onclick=()=>{ if(busy || !lv) return; sfx.tap && sfx.tap(); rot=lv.rot.slice(); ang=ang.map((a,i)=>a+((lv.rot[i]-a)%4+4)%4); taps=0; draw(); showInfo(); };
  let rt=0; const onResize=()=>{ clearTimeout(rt); rt=setTimeout(()=>{ if(!dead && root.isConnected) fit(); }, 120); };
  window.addEventListener('resize', onResize);
  // mở màn đầu tiên bé chưa qua
  const D0=ppData(); let start=1; while(start<PP_N && D0.best[start]) start++;
  play(start);
  stage.__pp={lv:()=>lv, taps:()=>taps, rot:()=>rot.slice(), play, openMap, ov:()=>!!ov,
    solve(){ if(!lv || busy) return; for(const c of lv.sol){ let g=0; while(ppRot(lv.base[c], rot[c])!==lv.base[c] && g++<4 && !busy) turn(c); } }};
  stage.__auto=()=>{ if(ov){ const b=ov.querySelector('.pp-next') || ov.querySelector('.pp-again'); b && b.click(); return; }
    if(busy || !lv) return; const c=lv.sol.find(i=>ppRot(lv.base[i], rot[i])!==lv.base[i]); if(c!==undefined) turn(c); };
  return ()=>{ dead=true; closeOv(); clearTimeout(rt); window.removeEventListener('resize', onResize); };
}
GAMES.pipes = {ic:'💧', vi:'Dẫn nước', en:'Water the garden', bg:'#7fb3a8', mascot:false, minLevel:1,   /* MN0: trò ghi 6–12 tuổi */ start:startPipes};
