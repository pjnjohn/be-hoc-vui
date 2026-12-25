'use strict';
/* =========================================================
   🌻 VƯỜN RÀO SỐ (cửa Trò chơi, bản 136) – theo báo cáo "Mini game thịnh hành có ích cho bé", ưu tiên 5.
   Mỗi hàng, mỗi cột có đủ các số 1…N, mỗi số một lần. Vườn chia thành các luống có rào; mỗi luống ghi số đích và phép tính:
   các số trong luống cộng (+), trừ (−, số lớn trừ số bé), nhân (×) hay chia (:) ra đúng số đích. Rèn tính nhẩm trong suy luận.
   - 40 màn: 1–8 lưới 4×4 chỉ cộng; 9–16 4×4 cộng trừ; 17–24 5×5 thêm nhân; 25–32 5×5 đủ bốn phép; 33–40 6×6.
   - Mở đầu theo lớp: lớp 3 trở xuống màn 1, lớp 4 màn 9, lớp 5 màn 17, lớp 6 trở lên màn 25 (màn trước vẫn chơi được).
   - Màn sinh từ hạt cố định theo số màn, được bộ giải kiểm: chỉ có đúng một lời giải.
   - Chạm ô rồi chạm số (hay 🧹 xoá). Số trùng trong hàng/cột tô cam nhẹ; luống đúng thì nảy mầm 🌱. Không đồng hồ, không trừ.
   - 💡 điền giúp một ô (chọn ô ở luống ít ô nhất); ↩️ xoá hết. Lưu màn đang làm dở; xong màn vườn nở hoa, tự sang màn sau.
   ========================================================= */
const FG_N = 40;
const fgSpec = n => n<=8 ? {N:4, ops:['+'], max:3} : n<=16 ? {N:4, ops:['+','−'], max:3} : n<=24 ? {N:5, ops:['+','−','×'], max:3}
  : n<=32 ? {N:5, ops:['+','−','×',':'], max:3} : {N:6, ops:['+','−','×',':'], max:3};
const fgMix = (a, R) => { for(let i=a.length-1;i>0;i--){ const j=Math.floor(R()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
// giá trị của luống với phép op (null nếu không áp dụng được)
function fgVal(op, vs){
  if(op==='=') return vs[0];
  if(op==='+') return vs.reduce((a,b)=>a+b,0);
  if(op==='×') return vs.reduce((a,b)=>a*b,1);
  if(vs.length!==2) return null; const [a,b]=vs[0]>vs[1] ? vs : [vs[1],vs[0]];
  if(op==='−') return a-b; if(op===':') return a%b ? null : a/b; return null;
}
// đếm số lời giải (dừng ở 2)
function fgCount(P, limit=2){
  const N=P.N, g=Array(N*N).fill(0), cageOf=P.cageOf, row=Array.from({length:N},()=>0), col=Array.from({length:N},()=>0);
  // thứ tự ô: theo luống nhỏ trước
  const order=[...Array(N*N).keys()].sort((a,b)=>P.cages[cageOf[a]].cells.length-P.cages[cageOf[b]].cells.length || a-b);
  let count=0, nodes=0;
  const cageOk=ci=>{ const C=P.cages[ci], vs=C.cells.map(i=>g[i]); if(vs.some(v=>!v)){
      // còn ô trống: chỉ cắt nhánh cho phép cộng / nhân
      const f=vs.filter(Boolean); if(C.op==='+' ) return f.reduce((a,b)=>a+b,0) + (vs.length-f.length) <= C.t && f.reduce((a,b)=>a+b,0) + (vs.length-f.length)*N >= C.t;
      if(C.op==='×') return C.t % f.reduce((a,b)=>a*b,1)===0; return true; }
    return fgVal(C.op, vs)===C.t; };
  const rec=k=>{ if(count>=limit || ++nodes>200000) return; if(k===order.length){ count++; return; }
    const i=order[k], r=Math.floor(i/N), c=i%N;
    for(let v=1; v<=N; v++){ const bit=1<<v; if(row[r]&bit || col[c]&bit) continue; g[i]=v; row[r]|=bit; col[c]|=bit;
      if(cageOk(cageOf[i])) rec(k+1); g[i]=0; row[r]&=~bit; col[c]&=~bit; } };
  rec(0); return nodes>200000 ? limit : count;
}
function fgTry(n, s){
  const sp=fgSpec(n), N=sp.N, R=ppRng(n*92821+s*7919+5);
  // hình vuông Latin: dời vòng rồi xáo hàng, cột, ký hiệu
  const rows=fgMix([...Array(N).keys()], R), cols=fgMix([...Array(N).keys()], R), sym=fgMix([...Array(N).keys()].map(v=>v+1), R);
  const sol=[]; for(let r=0;r<N;r++) for(let c=0;c<N;c++) sol.push(sym[(rows[r]+cols[c])%N]);
  // chia luống: lớn dần từ ô chưa có luống
  const cageOf=Array(N*N).fill(-1), cages=[];
  for(const start of fgMix([...Array(N*N).keys()], R)){ if(cageOf[start]>=0) continue;
    const want = R()<.12 ? 1 : R()<.6 ? 2 : sp.max, cells=[start]; cageOf[start]=cages.length;
    while(cells.length<want){ const nb=[]; for(const i of cells){ const r=Math.floor(i/N), c=i%N; for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){ const rr=r+dr, cc=c+dc; if(rr<0||cc<0||rr>=N||cc>=N) continue; const j=rr*N+cc; if(cageOf[j]<0 && !nb.includes(j)) nb.push(j); } }
      if(!nb.length) break; const j=nb[Math.floor(R()*nb.length)]; cageOf[j]=cages.length; cells.push(j); }
    cages.push({cells}); }
  for(const C of cages){ const vs=C.cells.map(i=>sol[i]);
    if(vs.length===1){ C.op='='; C.t=vs[0]; continue; }
    const ok=sp.ops.filter(op=>fgVal(op, vs)!==null && !(op==='×' && vs.length===2 && fgVal(op,vs)>30));
    // ưu tiên phép mới của tầng màn đó
    const pref = ok.includes(':') && R()<.6 ? ':' : ok.includes('×') && R()<.45 ? '×' : ok.includes('−') && R()<.5 ? '−' : ok.includes('+') ? '+' : ok[0];
    C.op=pref; C.t=fgVal(pref, vs); }
  // luống 1 ô quá nhiều thì bỏ
  if(cages.filter(C=>C.op==='=').length > Math.ceil(N/2)) return null;
  const P={n, N, sol, cages, cageOf}; return fgCount(P)===1 ? P : null;
}
const fgCache={};
function fgGen(n){ n=Math.max(1, Math.min(FG_N, n|0)); if(fgCache[n]) return fgCache[n]; for(let s=0;s<60;s++){ const P=fgTry(n, s); if(P) return fgCache[n]=P; } return null; }
const fgData = () => { const d=store.get('fgMap', null); return d && typeof d==='object' && d.done && typeof d.done==='object' ? d : {done:{}, cur:null}; };
const FG_FLOWERS = ['🌷','🌻','🌼','🌸','🌹','🌺'];
function startFence(stage){
  let P=null, v=[], sel=-1, busy=true, dead=false, ov=null, autoT=0, first=true, c=60;
  stage.innerHTML='';
  const root=el('div','fg'), top=el('div','fg-top'), mapB=el('button','fg-btn','🗺️'), title=el('div','fg-title'), hintB=el('button','fg-btn','💡'), resetB=el('button','fg-btn','↩️');
  mapB.setAttribute('aria-label', tr('Bản đồ các màn','Level map')); hintB.setAttribute('aria-label', tr('Gợi ý','Hint')); resetB.setAttribute('aria-label', tr('Xoá làm lại','Clear'));
  const pal=el('div','fg-pal','<span class="fg-buddy">🐝</span>'), bubble=el('div','fg-bubble'), main=el('div','fg-main'), wrap=el('div','fg-wrap'), board=el('div','fg-board'), pad=el('div','fg-pad');
  pal.appendChild(bubble); top.append(mapB, title, hintB, resetB); wrap.appendChild(board); main.append(wrap, pad); root.append(top, pal, main); stage.appendChild(root);
  const buddy=(vi,en,speak=true)=>{ bubble.textContent=tr(vi,en); animateOnce(bubble,'mg-pop'); if(speak && !Grown.on()) say(tr(vi,en)); };
  let cells=[], labels=[];
  function fit(){
    if(!P) return; const r=stage.getBoundingClientRect(), land=r.width>r.height*1.1; root.classList.toggle('land', land); root.classList.toggle('short', land && r.height<520);
    const m=main.getBoundingClientRect(), padW = land ? Math.min(150, m.width*.22) : 0, padH = land ? 0 : 84;
    const pad0 = root.classList.contains('short') ? 14 : 30; c=Math.floor(Math.min((m.width-padW-pad0)/P.N, (m.height-padH-pad0)/P.N, 96)); c=Math.max(40, c);
    root.style.setProperty('--c', c+'px');
  }
  const opTxt = C => C.op==='=' ? String(C.t) : `${C.t}${C.op}`;
  function build(){
    board.innerHTML=''; cells=[]; labels=[]; const N=P.N; board.style.gridTemplateColumns=`repeat(${N}, var(--c))`;
    for(let i=0;i<N*N;i++){ const r=Math.floor(i/N), col=i%N, ci=P.cageOf[i], same=j=>j>=0 && j<N*N && P.cageOf[j]===ci;
      const d=el('div','fg-cell'); d.dataset.i=i;
      // rào: viền dày khi ô bên cạnh thuộc luống khác
      if(r===0 || !same(i-N)) d.classList.add('bt'); if(r===N-1 || !same(i+N)) d.classList.add('bb');
      if(col===0 || !same(i-1)) d.classList.add('bl'); if(col===N-1 || !same(i+1)) d.classList.add('br');
      d.dataset.cage=ci%6;
      const first=P.cages[ci].cells.slice().sort((a,b)=>a-b)[0];
      if(first===i){ const L=el('span','fg-lab', opTxt(P.cages[ci])); labels[ci]=L; d.appendChild(L); }
      d.appendChild(el('span','fg-v'));
      d.addEventListener('pointerdown', e=>{ e.preventDefault(); if(busy || ov) return; select(i); });
      cells.push(d); board.appendChild(d); }
    pad.innerHTML='';
    for(let k=1;k<=N;k++){ const b=el('button','fg-key', String(k)); b.dataset.k=k; b.onclick=()=>put(k); pad.appendChild(b); }
    const er=el('button','fg-key fg-er','🧹'); er.setAttribute('aria-label', tr('Xoá ô','Erase')); er.onclick=()=>put(0); pad.appendChild(er);
    paint();
  }
  function select(i){ sel=i; sfx.tap && sfx.tap(); cells.forEach((d,j)=>d.classList.toggle('sel', j===i)); Hand.clear(); }
  function put(k){
    if(busy || ov) return; if(sel<0){ buddy('Bé chạm một ô trong vườn trước nhé!','Tap a garden square first!'); return; }
    v[sel]=k; sfx.pop && sfx.pop(); animateOnce(cells[sel].querySelector('.fg-v'),'fg-pop'); paint(); save();
    // nhảy sang ô trống kế tiếp trong cùng luống
    if(k){ const C=P.cages[P.cageOf[sel]].cells, nx=C.find(j=>!v[j]); if(nx!==undefined) select(nx); }
    check();
  }
  function paint(){
    const N=P.N;
    cells.forEach((d,i)=>{ d.querySelector('.fg-v').textContent = v[i] || '';
      const r=Math.floor(i/N), col=i%N; let dup=false;
      if(v[i]) for(let k=0;k<N;k++){ if(k!==col && v[r*N+k]===v[i]) dup=true; if(k!==r && v[k*N+col]===v[i]) dup=true; }
      d.classList.toggle('dup', dup); });
    P.cages.forEach((C,ci)=>{ const vs=C.cells.map(i=>v[i]), full=vs.every(Boolean), ok=full && fgVal(C.op, vs)===C.t;
      C.cells.forEach(i=>cells[i].classList.toggle('sprout', ok)); if(labels[ci]) labels[ci].classList.toggle('ok', ok); });
  }
  const save=()=>{ const D=fgData(); D.cur={n:P.n, v}; store.set('fgMap', D); };
  function check(){ if(v.every((x,i)=>x===P.sol[i])) win(); }
  hintB.onclick=()=>{ if(busy || ov || !P) return; try{ Measure.hint(); }catch(e){} sfx.tap && sfx.tap();
    // ô sai trước, rồi ô trống ở luống ít ô trống nhất
    let i=v.findIndex((x,j)=>x && x!==P.sol[j]);
    if(i>=0){ select(i); cells[i].classList.add('hint'); setTimeout(()=>cells[i] && cells[i].classList.remove('hint'), 2500);
      buddy('Ô này chưa đúng. Bé xem lại hàng, cột và luống của nó nhé!','This one is not right yet. Check its row, column and bed!'); return; }
    const empty=P.cages.map((C,ci)=>({ci, e:C.cells.filter(j=>!v[j])})).filter(o=>o.e.length).sort((a,b)=>a.e.length-b.e.length)[0];
    if(!empty) return; i=empty.e[0]; select(i); v[i]=P.sol[i]; paint(); save(); cells[i].classList.add('hint'); setTimeout(()=>cells[i] && cells[i].classList.remove('hint'), 2500);
    const C=P.cages[empty.ci];
    buddy(C.op==='=' ? `Luống này chỉ có một ô: đúng số ${C.t}.` : `Luống ${opTxt(C)}: ô này là ${P.sol[i]}.`, C.op==='=' ? `This bed has one square: it is ${C.t}.` : `Bed ${opTxt(C)}: this square is ${P.sol[i]}.`);
    check(); };
  resetB.onclick=()=>{ if(busy || ov || !P) return; sfx.tap && sfx.tap(); v=v.map(()=>0); paint(); save(); };
  function play(n, keep){
    n=Math.max(1, Math.min(FG_N, n|0)); closeOv(); Hand.clear(); P=fgGen(n); try{ Measure.lv('fence', n); }catch(e){} busy=false; sel=-1; root.classList.remove('won');
    const D=fgData(); v = keep && D.cur && D.cur.n===n && Array.isArray(D.cur.v) && D.cur.v.length===P.N*P.N ? D.cur.v : Array(P.N*P.N).fill(0);
    title.innerHTML=`<b>${tr('Màn','Level')} ${n}</b><small>${P.N}×${P.N} · ${[...new Set(P.cages.map(C=>C.op).filter(o=>o!=='='))].join(' ')}</small>`;
    fit(); build(); save();
    const newOp = n===9 ? ['Từ màn này có luống trừ: số lớn trừ số bé.','Now with minus beds: big number minus small.'] : n===17 ? ['Vườn 5×5 và có luống nhân!','A 5×5 garden with times beds!'] : n===25 ? ['Có cả luống chia: số lớn chia số bé.','Now with divide beds: big divided by small.'] : n===33 ? ['Vườn 6×6 rồi đấy!','A 6×6 garden!'] : null;
    if(first){ first=false; Mini.steps(buddy, [[`Mỗi hàng có đủ số 1 đến ${P.N}, không trùng.`, `Each row has 1 to ${P.N} once.`],['Mỗi cột cũng vậy.','Each column does too.'],['Số ở góc luống là kết quả của các ô.','The corner number is what the squares make.'],['Con bắt đầu từ luống có một ô nhé!','Start with a one-square bed!']], root); }
    else if(newOp) buddy(...newOp); else buddy(`Màn ${n}. Bé bắt đầu từ luống một ô nhé!`, `Level ${n}. Start with one-square beds!`, false);
  }
  function win(){
    busy=true; try{ Measure.win('fence', P.n); }catch(e){} const n=P.n, D=fgData(), firstTime=!D.done[n]; D.done[n]=1; D.cur=null; store.set('fgMap', D); if(firstTime) addStar();
    track(true, null); sfx.win && sfx.win(); root.classList.add('won');
    cells.forEach((d,i)=>{ const f=el('span','fg-fl', FG_FLOWERS[(P.cageOf[i]+i)%FG_FLOWERS.length]); f.style.animationDelay=(i*25)+'ms'; d.appendChild(f); });
    burstAt(board, 12, ['🌸','✨','🐝']); buddy('Vườn nở hoa rồi! Con điền đúng hết các ô.','The garden is in bloom!');
    later(()=>{ if(dead || !P || P.n!==n) return; donePanel(firstTime); }, 1800);
  }
  const closeOv=()=>{ clearTimeout(autoT); if(ov){ ov.remove(); ov=null; } };
  function donePanel(){
    closeOv(); ov=el('div','fg-ov'); const card=el('div','fg-card'), btns=el('div','fg-btns'), n=P.n, cnt=Object.keys(fgData().done).length;
    card.append(el('div','fg-big','🌻'), el('div','fg-line', tr(`Xong màn ${n}!`, `Level ${n} done!`)), el('div','fg-line2', tr(`Vườn đã trồng: ${cnt}/${FG_N}`, `Gardens grown: ${cnt}/${FG_N}`)), btns);
    const add=(t,cls,fn)=>{ const b=el('button','btn '+cls, t); b.onclick=()=>{ sfx.tap && sfx.tap(); stopSpeech(); fn(); }; btns.appendChild(b); };
    if(n<FG_N) add(tr('▶️ Màn tiếp','▶️ Next level'), 'fg-next', ()=>play(n+1));
    add(tr('🗺️ Bản đồ','🗺️ Map'), 'fg-tomap', openMap);
    ov.appendChild(card); root.appendChild(ov); say([praise()]);
    if(n<FG_N){ const bar=el('div','pp-auto'); card.appendChild(bar); autoT=setTimeout(()=>{ if(!dead && ov) play(n+1); }, Mini.AUTO_NEXT || 2500);
      ov.addEventListener('pointerdown', ()=>{ clearTimeout(autoT); bar.remove(); }, {once:true}); }
  }
  const fgStart=()=>{ const g=levelNum(); return g<=3 ? 1 : g===4 ? 9 : g===5 ? 17 : 25; };
  function openMap(){
    closeOv(); stopSpeech(); Hand.clear(); const D=fgData(), st=fgStart(); ov=el('div','fg-ov fg-map');
    const head=el('div','fg-ovh'), x=el('button','fg-x','✖'), nodes=el('div','fg-nodes');
    x.setAttribute('aria-label', tr('Đóng','Close')); x.onclick=()=>{ sfx.tap && sfx.tap(); closeOv(); };
    head.append(el('span','fg-ovt', `🗺️ ${tr('Vườn rào số','Number garden')} · 🌻 ${Object.keys(D.done).length}/${FG_N}`), x);
    let nx=st; while(D.done[nx]) nx++;
    for(let n=1;n<=FG_N;n++){ const done=!!D.done[n], sp=fgSpec(n);
      const b=el('button','fg-node'+(done?' done':n===nx?' next':''), `<b>${n}</b><small>${done ? '🌻' : sp.N+'×'+sp.N}</small>`);
      b.dataset.n=n; b.setAttribute('aria-label', tr(`Màn ${n}`, `Level ${n}`));
      b.onclick=()=>{ sfx.boing && sfx.boing(); play(n, true); };
      nodes.appendChild(b); }
    ov.append(head, nodes); root.appendChild(ov); Mini.levels(nodes, [16,28]);
  }
  mapB.onclick=()=>{ sfx.tap && sfx.tap(); openMap(); };
  let rt=0; const onResize=()=>{ clearTimeout(rt); rt=setTimeout(()=>{ if(!dead && root.isConnected && P) fit(); }, 120); };
  window.addEventListener('resize', onResize);
  const D0=fgData(); let start=fgStart(); while(start<FG_N && D0.done[start]) start++;
  if(D0.cur && D0.cur.n && !D0.done[D0.cur.n]) start=D0.cur.n;
  play(start, true);
  stage.__fg={P:()=>P, v:()=>v, sel:()=>sel, play, openMap, ov:()=>!!ov, put, select,
    solve(){ if(!P || busy) return; v=P.sol.slice(); paint(); save(); check(); }};
  stage.__auto=()=>{ if(ov){ const b=ov.querySelector('.fg-next') || ov.querySelector('.fg-tomap'); b && b.click(); return; } stage.__fg.solve(); };
  return ()=>{ dead=true; closeOv(); clearTimeout(rt); window.removeEventListener('resize', onResize); };
}
GAMES.fence = {ic:'🌻', vi:'Vườn rào số', en:'Number garden', bg:'#b9d3a1', mascot:false, minLevel:1, start:startFence};
