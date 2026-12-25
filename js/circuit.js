'use strict';
/* =========================================================
   💡 THẮP ĐÈN CẢ XÓM (cửa Khám phá, bản 138) – theo báo cáo "Mini game thịnh hành có ích cho bé", ưu tiên 7.
   Mạch điện cho lớp 7–9 (KHTN 8: mạch kín, công tắc; KHTN 9: nối tiếp, song song) và logic VÀ / HOẶC.
   - Xóm về đêm: pin, dây, công tắc, nhà có bóng đèn. Bé kéo mảnh dây (thẳng, góc, chữ T) vào ô trống, chạm để xoay.
   - Điện tính thật: dây nối điểm, bóng là điện trở như nhau, pin 1 V; giải điện thế các nút (định luật Ôm + Kirchhoff).
     Độ sáng = hiệu điện thế trên bóng: nối tiếp 2 bóng sáng một nửa, song song sáng rực. Nối thẳng hai cực pin = đoản mạch.
   - Mục tiêu: thắp các nhà được yêu cầu (có màn đòi "sáng rực" → phải song song, có màn đòi nhà khác tắt);
     màn công tắc kiểm cả bảng chân lý: mọi cách bật/tắt công tắc đều phải đúng (VÀ, HOẶC, mỗi đèn một công tắc…).
   - 🧪 Xưởng tự do: lưới trống, mảnh dây, bóng, công tắc không giới hạn.
   - Không đồng hồ, không trừ: đoản mạch chỉ làm pin nóng ⚠️ và bạn đồng hành giải thích; 💡 đặt giúp một mảnh đúng.
   ========================================================= */
// cạnh: 0 phải (1), 1 dưới (2), 2 trái (4), 3 trên (8)
const CT_D = [[1,0],[0,1],[-1,0],[0,-1]];
const CT_BOX = {'─':5,'│':10,'┌':3,'┐':6,'┘':12,'└':9,'├':11,'┤':14,'┬':7,'┴':13,'┼':15};
const CT_ROT = m => ((m<<1)|(m>>3))&15;
const CT_KIND = m => { const n=[1,2,4,8].filter(b=>m&b).length; return n===4 ? 'X' : n===3 ? 'T' : n===2 ? ((m===5||m===10) ? 'I' : 'L') : null; };
const CT_BASE = {I:10, L:3, T:7, X:15};
/* Màn: rows = lời giải đầy đủ; P/p pin (ngang: trái −, phải + · dọc: trên +, dưới −); A–E / a–e nhà (ngang / dọc);
   S,T ngang · s,t dọc = công tắc 1, 2. holes = ô bé phải lắp (o: có mảnh trong lời giải, x: ô mồi, để trống).
   goal: {on:'AB'} sáng · {full:'AB'} sáng rực · nhà không ghi phải tắt · {tt:{'00':'','01':'A',...}} bảng chân lý (công tắc 1 là chữ số đầu). */
const CT_LV = [
  {rows:['┌─P─┐','│   │','└─A─┘'], holes:['     ','    o','     '], goal:{on:'A'}, pre:1,
   say:['Nối kín vòng dây để điện chạy từ pin qua bóng đèn rồi về pin.','Close the loop so current flows from the battery through the lamp and back.']},
  {rows:['┌─P─┐','│   s','└─A─┘'], holes:['     ','     ',' o   '], goal:{on:'A'}, pre:1, sw:[0],
   say:['Mạch có công tắc. Lắp dây xong, chạm công tắc để đóng mạch.','This circuit has a switch. Fix the wire, then tap the switch to close it.']},
  {rows:['┌─P─┐','│   │','└─A─┘'], holes:['o    ','o    ','    o'], goal:{on:'A'},
   say:['Chạm vào mảnh dây đã đặt để xoay nó.','Tap a placed wire to turn it.']},
  {rows:['┌──P──┐','│     │','└─A─B─┘'], holes:['      o','o      ','   o   '], goal:{on:'AB'},
   say:['Hai nhà mắc nối tiếp: chung một đường điện, đèn sáng yếu hơn.','Two houses in series share one path, so the lamps are dimmer.']},
  {rows:['┌──P──┐','│     │','├──A──┤','│     │','└──B──┘'], holes:['       ','       ','o     o','       ','      o'], goal:{full:'AB'},
   say:['Mắc song song: mỗi nhà một nhánh riêng nên đèn sáng rực.','In parallel each house has its own branch, so both glow brightly.']},
  {rows:['┌──P──┐','│     │','└──A──┘','│     │','└──B──┘'], holes:['       ','       ','o     o','       ','o     o'], goal:{on:'A'},
   say:['Chỉ thắp nhà A, nhà B phải tắt.','Light house A only. House B must stay dark.']},
  {rows:['┌──P──┐','│     │','├─────┤','│     │','└──A──┘'], holes:['       ','       ','   x   ','       ','      o'], goal:{full:'A'},
   say:['Cẩn thận: nối thẳng hai cực pin là đoản mạch!','Careful: joining the two ends of the battery directly is a short circuit!']},
  {rows:['┌───P───┐','│       │','└─A─B─C─┘'], holes:['o        ','        o','   o   o '], goal:{on:'ABC'},
   say:['Ba nhà nối tiếp: mỗi đèn chỉ được một phần ba.','Three houses in series: each lamp gets only a third.']},
  {rows:['┌──P──┐','│     │','├──A──┤','│     │','├──B──┤','│     │','└──C──┘'], holes:['       ','       ','o      ','       ','      o','       ','o     o'], goal:{full:'ABC'},
   say:['Ba nhà đều sáng rực: mắc song song nhé.','All three bright: wire them in parallel.']},
  {rows:['┌──P──┐','│     │','├──A──┤','│     │','└─B─C─┘'], holes:['       ','       ','o     o','       ','   o  o'], goal:{full:'A', on:'BC'},
   say:['Nhà A sáng rực, B và C nối tiếp ở nhánh dưới.','A glows bright; B and C share the lower branch in series.']},
  {rows:['┌───P───┐','│       │','├─S─A───┤','│       │','└─T─B───┘'], holes:['         ','         ','o       o','         ',' o     o '], goal:{tt:{'00':'','10':'A','01':'B','11':'AB'}}, sw:[0,0],
   say:['Mỗi nhà một công tắc: công tắc 1 bật nhà A, công tắc 2 bật nhà B.','One switch per house: switch 1 for A, switch 2 for B.']},
  {rows:['┌──P──┐','│     │','└S─T─A┘'], holes:['      o','       ','  o o  '], goal:{tt:{'00':'','10':'','01':'','11':'A'}}, sw:[0,0],
   say:['Phép VÀ: chỉ khi bật cả hai công tắc đèn mới sáng. Hai công tắc nối tiếp.','AND: the lamp lights only when both switches are on. Switches in series.']},
  {rows:['┌──P──┐','│     │','├─S─┐ │','│   │ │','└─T─┴A┘'], holes:['       ','       ','o   o  ','       ','    o  '], goal:{tt:{'00':'','10':'A','01':'A','11':'A'}}, sw:[0,0],
   say:['Phép HOẶC: bật công tắc nào đèn cũng sáng. Hai công tắc song song.','OR: either switch lights the lamp. Switches in parallel.']},
  {rows:['┌───P───┐','│       │','└─S─┬─A─┤','    │   │','    └T─B┘'], holes:['         ','o        ','    o    ','        o','      o  '], goal:{tt:{'00':'','10':'A','01':'','11':'AB'}}, sw:[0,0],
   say:['Công tắc 1 là công tắc chính: tắt nó thì cả xóm tắt.','Switch 1 is the main switch: turn it off and the whole street goes dark.']},
  {rows:['┌──P──┐','│     │','├──A──┤','│     │','├──B──┤','│     │','└─S─C─┘'], holes:['       ','       ','o      ','       ','      o','       ','o  o   '], goal:{tt:{'0':'AB','1':'ABC'}}, sw:[0],
   say:['Hai nhà luôn sáng, nhà C có công tắc riêng.','Two houses always lit; house C has its own switch.']},
];
const CT_N = CT_LV.length;
function ctParse(n){
  const V=CT_LV[n-1], H=V.rows.length, W=Math.max(...V.rows.map(r=>[...r].length)), cells=[], holes=[], sol={};
  let swi=0;
  for(let y=0;y<H;y++){ const r=[...V.rows[y]], h=V.holes ? [...(V.holes[y]||'')] : [];
    for(let x=0;x<W;x++){ const ch=r[x]||' ', i=y*W+x; let c={k:'empty'};
      if(CT_BOX[ch]) c={k:'wire', m:CT_BOX[ch]};
      else if(ch==='P') c={k:'bat', v:0}; else if(ch==='p') c={k:'bat', v:1};
      else if(/[A-E]/.test(ch)) c={k:'bulb', id:ch, v:0}; else if(/[a-e]/.test(ch)) c={k:'bulb', id:ch.toUpperCase(), v:1};
      else if(ch==='S'||ch==='T') c={k:'sw', id:ch==='S'?0:1, v:0}; else if(ch==='s'||ch==='t') c={k:'sw', id:ch==='s'?0:1, v:1};
      if(h[x]==='o' || h[x]==='x'){ holes.push(i); sol[i]= h[x]==='o' ? c.m : 0; c={k:'hole', p:null}; }
      cells.push(c); } }
  const tray=[]; holes.forEach(i=>{ if(sol[i]) tray.push(CT_KIND(sol[i])); else tray.push('I'); });
  return {n, W, H, cells, holes, sol, tray:tray.sort(), goal:V.goal, pre:!!V.pre, sw:(V.sw||[]).slice(), say:V.say};
}
// mặt nạ cạnh của một ô (mảnh đặt trong lỗ: {t:'I'|'L'|'T'|'X'|'B'|'S', m} – bóng/công tắc do bé đặt ở xưởng tự do có m = 5 hoặc 10)
function ctMask(c){ if(!c) return 0; if(c.k==='wire') return c.m; if(c.k==='hole') return c.p ? c.p.m : 0;
  if(c.k==='bat'||c.k==='bulb'||c.k==='sw') return c.v ? 10 : 5; return 0; }
const ctElem = c => c && (c.k==='hole' && c.p && (c.p.t==='B'||c.p.t==='S') ? {k:c.p.t==='B'?'bulb':'sw', id:c.p.id, v:c.p.m===10?1:0} : c);
// giải mạch: trả về {short, b:{A:độ sáng 0..1}, live:Set cổng có điện}
function ctEval(L, cells, sw){
  const {W,H}=L, N=W*H*4, par=new Int32Array(N).map((_,i)=>i), f=a=>{ while(par[a]!==a){ par[a]=par[par[a]]; a=par[a]; } return a; }, u=(a,b)=>{ par[f(a)]=f(b); };
  const masks=cells.map(ctMask);
  for(let i=0;i<W*H;i++){ const m=masks[i]; if(!m) continue; const x=i%W, y=(i-x)/W;
    for(let k=0;k<4;k++){ if(!(m&(1<<k))) continue; const xx=x+CT_D[k][0], yy=y+CT_D[k][1]; if(xx<0||yy<0||xx>=W||yy>=H) continue;
      const j=yy*W+xx, o=(k+2)%4; if(masks[j]&(1<<o)) u(i*4+k, j*4+o); }
    const e=ctElem(cells[i]); const sides=[0,1,2,3].filter(k=>m&(1<<k));
    if(e.k==='wire' || e.k==='hole' || (e.k==='sw' && sw[e.id])) for(let q=1;q<sides.length;q++) u(i*4+sides[0], i*4+sides[q]); }
  let P=-1, M=-1; const bulbs=[];
  for(let i=0;i<W*H;i++){ const e=ctElem(cells[i]); if(!e) continue;
    if(e.k==='bat'){ P=f(i*4+(e.v?3:0)); M=f(i*4+(e.v?1:2)); }
    if(e.k==='bulb') bulbs.push({id:e.id, i, a:f(i*4+(e.v?3:2)), b:f(i*4+(e.v?1:0))}); }
  const out={short:false, b:{}, nodeV:new Map(), f};
  bulbs.forEach(B=>out.b[B.id]=0);
  if(P<0) return out;
  out.P=P; out.M=M; out.bulbs=bulbs;
  if(P===M){ out.short=true; return out; }
  // nút nối với pin qua các bóng
  const adj=new Map(), add=(a,b,k)=>{ if(!adj.has(a)) adj.set(a,[]); adj.get(a).push([b,k]); };
  bulbs.forEach((B,k)=>{ if(B.a===B.b) return; add(B.a,B.b,k); add(B.b,B.a,k); });
  const seen=new Set([P,M]), q=[P,M]; while(q.length){ const a=q.pop(); for(const [b] of adj.get(a)||[]) if(!seen.has(b)){ seen.add(b); q.push(b); } }
  const unk=[...seen].filter(a=>a!==P && a!==M), idx=new Map(unk.map((a,i)=>[a,i])), n=unk.length;
  const A=Array.from({length:n},()=>new Float64Array(n+1));
  const val=a => a===P ? 1 : a===M ? 0 : null;
  bulbs.forEach(B=>{ if(B.a===B.b || !seen.has(B.a) || !seen.has(B.b)) return;
    for(const [p,q2] of [[B.a,B.b],[B.b,B.a]]){ if(!idx.has(p)) continue; const r=A[idx.get(p)]; r[idx.get(p)]+=1;
      if(idx.has(q2)) r[idx.get(q2)]-=1; else r[n]+=val(q2); } });
  // khử Gauss
  for(let c=0;c<n;c++){ let piv=c; for(let r=c+1;r<n;r++) if(Math.abs(A[r][c])>Math.abs(A[piv][c])) piv=r;
    if(Math.abs(A[piv][c])<1e-9) continue; [A[c],A[piv]]=[A[piv],A[c]];
    for(let r=0;r<n;r++){ if(r===c) continue; const t=A[r][c]/A[c][c]; if(t) for(let k=c;k<=n;k++) A[r][k]-=t*A[c][k]; } }
  const V=new Map([[P,1],[M,0]]); unk.forEach((a,i)=>V.set(a, Math.abs(A[i][i])>1e-9 ? A[i][n]/A[i][i] : null));
  bulbs.forEach(B=>{ const va=V.get(B.a), vb=V.get(B.b); out.b[B.id] = (va==null||vb==null) ? 0 : Math.round(Math.abs(va-vb)*1000)/1000; });
  out.nodeV=V; out.bulbs=bulbs; return out;
}
const CT_ON=.25, CT_FULL=.99;
// đạt mục tiêu chưa (với trạng thái công tắc hiện tại, hoặc mọi tổ hợp khi có bảng chân lý)
function ctCheck(L, cells, sw){
  const G=L.goal; if(!G) return {ok:false};
  const ids=[...new Set(cells.map(ctElem).filter(e=>e&&e.k==='bulb').map(e=>e.id))];
  const match=(r, onSet, fullSet)=> !r.short && ids.every(id=>{ const b=r.b[id]||0; if(fullSet.includes(id)) return b>=CT_FULL; if(onSet.includes(id)) return b>=CT_ON; return b<CT_ON; });
  if(G.tt){ const rows=Object.keys(G.tt); const res=rows.map(k=>{ const s=[...k].map(Number); const r=ctEval(L,cells,s); return {k, ok:match(r, G.tt[k], ''), short:r.short}; });
    return {ok:res.every(r=>r.ok), rows:res}; }
  const r=ctEval(L,cells,sw); return {ok:match(r, G.on||'', G.full||''), r};
}
// lời giải đầy đủ của màn (đặt đúng mảnh vào mọi lỗ)
function ctSolved(L){ return L.cells.map((c,i)=> c.k==='hole' ? {k:'hole', p: L.sol[i] ? {t:CT_KIND(L.sol[i]), m:L.sol[i]} : null} : c); }
const ctData = () => { const d=store.get('ctMap', null); return d && typeof d==='object' && d.done && typeof d.done==='object' ? d : {done:{}, cur:null}; };
// phòng thí nghiệm: lưới 7×5, pin ở giữa hàng trên, còn lại là ô trống
function ctLab(){ const W=7, H=5, cells=[], holes=[];
  for(let i=0;i<W*H;i++){ if(i===3){ cells.push({k:'bat', v:0}); continue; } cells.push({k:'hole', p:null}); holes.push(i); }
  return {n:0, lab:true, W, H, cells, holes, sol:{}, tray:[], goal:null, pre:false, sw:[0,0,0,0], say:['Xưởng tự do: lắp mạch tuỳ thích, thử nối tiếp, song song, công tắc.','Free workshop: build any circuit you like.']}; }
const CT_SIDE = [[100,50],[50,100],[0,50],[50,0]];
function ctSvg(m, extra=''){ let d=''; for(let k=0;k<4;k++) if(m&(1<<k)) d+=`<line x1="50" y1="50" x2="${CT_SIDE[k][0]}" y2="${CT_SIDE[k][1]}"/>`;
  return `<svg viewBox="0 0 100 100" class="ct-svg">${d}${m && CT_KIND(m)!=='I' ? '<circle cx="50" cy="50" r="9"/>' : ''}${extra}</svg>`; }
// mặt của bóng / công tắc / pin: dây hai đầu + hình ở giữa
function ctStub(v){ return v ? '<line x1="50" y1="0" x2="50" y2="22"/><line x1="50" y1="78" x2="50" y2="100"/>' : '<line x1="0" y1="50" x2="22" y2="50"/><line x1="78" y1="50" x2="100" y2="50"/>'; }
function ctSwSvg(v, on){ const lever = v ? (on ? '<line x1="50" y1="22" x2="50" y2="78" class="lev"/>' : '<line x1="50" y1="78" x2="78" y2="30" class="lev"/>')
    : (on ? '<line x1="22" y1="50" x2="78" y2="50" class="lev"/>' : '<line x1="22" y1="50" x2="70" y2="22" class="lev"/>');
  return `<svg viewBox="0 0 100 100" class="ct-svg">${ctStub(v)}<circle cx="${v?50:22}" cy="${v?22:50}" r="7" class="pin"/><circle cx="${v?50:78}" cy="${v?78:50}" r="7" class="pin"/>${lever}</svg>`; }

function startCircuit(stage){
  let L=null, cells=[], sw=[], busy=true, dead=false, ov=null, autoT=0, first=true, c=60, sel=null, drag=null, wasShort=false;
  stage.innerHTML='';
  const root=el('div','ct'), top=el('div','ct-top'), mapB=el('button','ct-btn','🗺️'), title=el('div','ct-title'), hintB=el('button','ct-btn','💡'), resetB=el('button','ct-btn','↩️');
  mapB.setAttribute('aria-label', tr('Bản đồ các màn','Level map')); hintB.setAttribute('aria-label', tr('Gợi ý','Hint')); resetB.setAttribute('aria-label', tr('Làm lại','Restart'));
  const bubble=el('div','ct-bubble'), main=el('div','ct-main'), goalBox=el('div','ct-goal'), wrap=el('div','ct-wrap'), board=el('div','ct-board'), tray=el('div','ct-tray');
  top.append(mapB, title, hintB, resetB); wrap.appendChild(board); main.append(goalBox, wrap, tray); root.append(top, bubble, main); stage.appendChild(root);
  const buddy=(vi,en,speak=true)=>{ bubble.textContent=tr(vi,en); animateOnce(bubble,'mg-pop'); if(speak && !Grown.on()) say(tr(vi,en)); };
  let tiles=[], stock={};
  function fit(){
    if(!L) return; const r=stage.getBoundingClientRect(), land=r.width>r.height*1.15;
    root.classList.toggle('land', land); root.classList.toggle('short', r.height<520);
    const m=main.getBoundingClientRect(), g=goalBox.getBoundingClientRect(), t=tray.getBoundingClientRect();
    const aw = land ? m.width-g.width-t.width-48 : m.width-20, ah = land ? m.height-20 : m.height-g.height-t.height-36;
    c=Math.floor(Math.min(aw/L.W, ah/L.H, 104)); c=Math.max(34, c); root.style.setProperty('--c', c+'px');
  }
  // ---------- vẽ ----------
  function build(){
    board.innerHTML=''; tiles=[]; board.style.gridTemplateColumns=`repeat(${L.W}, var(--c))`;
    cells.forEach((cl,i)=>{ const d=el('div','ct-t'); d.dataset.i=i; tiles.push(d); board.appendChild(d);
      d.addEventListener('pointerdown', e=>down(e,i)); });
    buildTray(); draw();
  }
  function buildTray(){
    tray.innerHTML='';
    const kinds = L.lab ? ['I','L','T','X','B','S'] : ['I','L','T'].filter(k=>L.tray.includes(k));
    stock={}; if(!L.lab) L.tray.forEach(k=>stock[k]=(stock[k]||0)+1);
    if(!L.lab) cells.forEach(cl=>{ if(cl.k==='hole' && cl.p) stock[cl.p.t]--; });
    kinds.forEach(k=>{ const b=el('button','ct-piece'); b.dataset.t=k;
      b.innerHTML = k==='B' ? `<span class="ct-house">🏠</span>` : k==='S' ? ctSwSvg(0,false) : ctSvg(CT_BASE[k]);
      if(!L.lab) b.appendChild(el('b','ct-cnt',''));
      b.setAttribute('aria-label', ({I:tr('Dây thẳng','Straight wire'),L:tr('Dây góc','Corner wire'),T:tr('Dây chữ T','T wire'),X:tr('Dây chữ thập','Cross wire'),B:tr('Nhà có đèn','House with lamp'),S:tr('Công tắc','Switch')})[k]);
      b.addEventListener('pointerdown', e=>downTray(e,k)); tray.appendChild(b); });
    drawTray();
  }
  function drawTray(){ tray.querySelectorAll('.ct-piece').forEach(b=>{ const k=b.dataset.t, n=L.lab ? 1 : (stock[k]||0);
    b.classList.toggle('empty', n<=0); b.classList.toggle('sel', sel===k); const cn=b.querySelector('.ct-cnt'); if(cn) cn.textContent='×'+Math.max(0,n); }); }
  function draw(){
    const r=ctEval(L, cells, sw), lit=new Set(), litB={};
    (r.bulbs||[]).forEach(B=>{ const v=r.b[B.id]||0; litB[B.i]=v; if(v>=CT_ON){ lit.add(B.a); lit.add(B.b); } });
    const node=(i,k)=>r.f ? r.f(i*4+k) : -1, hot=k=>r.short && r.P!=null && node(...k)===r.P;
    cells.forEach((cl,i)=>{ const d=tiles[i], e=ctElem(cl), m=ctMask(cl); d.className='ct-t';
      const sides=[0,1,2,3].filter(k=>m&(1<<k)), live=sides.some(k=>lit.has(node(i,k))), sh=sides.some(k=>hot([i,k]));
      if(cl.k==='hole'){ d.classList.add('hole'); if(cl.p) d.classList.add('placed'); }
      if(cl.k==='empty'){ d.innerHTML=''; return; }
      if(e.k==='wire' || (cl.k==='hole' && cl.p && /[ILTX]/.test(cl.p.t))) d.innerHTML=ctSvg(m);
      else if(cl.k==='hole' && !cl.p) d.innerHTML='';
      else if(e.k==='bat') d.innerHTML=`<svg viewBox="0 0 100 100" class="ct-svg">${ctStub(e.v)}</svg><span class="ct-bat${e.v?' v':''}">🔋</span><i class="ct-pl">+</i><i class="ct-mi">−</i>`;
      else if(e.k==='bulb'){ const v=litB[i]||0; d.innerHTML=`<svg viewBox="0 0 100 100" class="ct-svg">${ctStub(e.v)}</svg><span class="ct-glow" style="opacity:${Math.min(1,v*1.1)}"></span><span class="ct-house">🏠</span><b class="ct-id">${e.id}</b>`;
        d.classList.toggle('on', v>=CT_ON); d.classList.toggle('full', v>=CT_FULL); d.style.setProperty('--b', v); }
      else if(e.k==='sw'){ d.innerHTML=ctSwSvg(e.v, !!sw[e.id])+`<b class="ct-id">${e.id+1}</b>`; d.classList.add('sw'); d.classList.toggle('closed', !!sw[e.id]); }
      d.classList.toggle('live', live); d.classList.toggle('hot', sh);
      if(e.k==='bat') d.classList.add('bat'); if(e.k==='bulb') d.classList.add('bulb'); });
    root.classList.toggle('shorted', r.short);
    if(r.short && !wasShort){ sfx.tap(); buddy('⚠️ Đoản mạch! Dây nối thẳng hai cực pin nên điện không qua đèn, pin nóng lên. Bé gỡ dây đó ra nhé.','⚠️ Short circuit! The wire joins both ends of the battery, so no current goes through the lamps.'); }
    wasShort=r.short; drawGoal(r); drawTray();
    return r;
  }
  function drawGoal(r){
    goalBox.innerHTML=''; const G=L.goal;
    if(L.lab){ goalBox.appendChild(el('div','ct-gt', tr('🧪 Xưởng tự do','🧪 Free workshop')));
      const ids=Object.keys(r.b).sort(); ids.forEach(id=>goalBox.appendChild(el('div','ct-chip'+(r.b[id]>=CT_ON?' ok':''), `🏠${id} ${Math.round(r.b[id]*100)}%`))); return; }
    if(G.tt){ const chk=ctCheck(L, cells, sw); goalBox.appendChild(el('div','ct-gt', tr('Bảng bật tắt','Switch table')));
      const tb=el('div','ct-tt'); const nsw=Object.keys(G.tt)[0].length, cur=sw.slice(0,nsw).join('');
      Object.keys(G.tt).forEach((k,ri)=>{ const row=el('div','ct-row'+(k===cur?' cur':'')+(chk.rows[ri].ok?' ok':''));
        row.innerHTML=[...k].map((v,j)=>`<span class="ct-s${+v?' on':''}">${j+1} ${+v?tr('bật','on'):tr('tắt','off')}</span>`).join('')+`<span class="ct-arrow">→</span><span class="ct-need">${G.tt[k] ? [...G.tt[k]].map(x=>'💡'+x).join(' ') : tr('tắt hết','all off')}</span><span class="ct-ok">${chk.rows[ri].ok?'✓':''}</span>`;
        tb.appendChild(row); }); goalBox.appendChild(tb); return; }
    goalBox.appendChild(el('div','ct-gt', tr('Cần làm','Goal')));
    const ids=[...new Set(cells.map(ctElem).filter(e=>e&&e.k==='bulb').map(e=>e.id))].sort();
    ids.forEach(id=>{ const want = (G.full||'').includes(id) ? 'full' : (G.on||'').includes(id) ? 'on' : 'off', b=r.b[id]||0;
      const ok = !r.short && (want==='full' ? b>=CT_FULL : want==='on' ? b>=CT_ON : b<CT_ON);
      goalBox.appendChild(el('div','ct-chip'+(ok?' ok':''), `🏠${id} ${want==='full'?tr('sáng rực','bright'):want==='on'?tr('sáng','lit'):tr('tắt','dark')} ${ok?'✓':''}`)); });
  }
  // ---------- thao tác ----------
  const idxAt=(x,y)=>{ const n=document.elementFromPoint(x,y); const t=n && n.closest && n.closest('.ct-t'); return t && board.contains(t) ? +t.dataset.i : -1; };
  function orientFor(i, t){ // bóng / công tắc ở xưởng: quay theo dây bên cạnh
    const x=i%L.W, y=(i-x)/L.W, has=k=>{ const xx=x+CT_D[k][0], yy=y+CT_D[k][1]; if(xx<0||yy<0||xx>=L.W||yy>=L.H) return false; return !!(ctMask(cells[yy*L.W+xx])&(1<<((k+2)%4))); };
    return (has(1)||has(3)) && !(has(0)||has(2)) ? 10 : 5; }
  function placeAt(i, t, m){
    const cl=cells[i]; if(!cl || cl.k!=='hole' || cl.p) return false;
    if(!L.lab && !(stock[t]>0)) return false;
    let id;
    if(t==='B'){ const used=new Set(cells.filter(x=>x.k==='hole'&&x.p&&x.p.t==='B').map(x=>x.p.id)); id='ABCDE'.split('').find(z=>!used.has(z)); if(!id){ buddy('Xưởng đủ 5 nhà rồi.','That\'s 5 houses already.'); return false; } m=orientFor(i,t); }
    if(t==='S'){ const used=new Set(cells.filter(x=>x.k==='hole'&&x.p&&x.p.t==='S').map(x=>x.p.id)); id=[0,1,2,3].find(z=>!used.has(z)); if(id==null){ buddy('Xưởng đủ 4 công tắc rồi.','4 switches already.'); return false; } m=orientFor(i,t); sw[id]=0; }
    if(m==null) m = L.pre && L.sol[i] && CT_KIND(L.sol[i])===t ? L.sol[i] : CT_BASE[t];
    cl.p={t, m}; if(id!=null) cl.p.id=id; if(!L.lab) stock[t]--; sfx.pop && sfx.pop(); animateOnce(tiles[i],'ct-pop'); return true;
  }
  function takeAt(i){ const cl=cells[i]; if(!cl || cl.k!=='hole' || !cl.p) return null; const p=cl.p; cl.p=null; if(!L.lab) stock[p.t]++; return p; }
  function changed(){ const r=draw(); save(); if(!L.lab && ctCheck(L, cells, sw).ok) win(); return r; }
  function down(e, i){
    e.preventDefault(); if(busy || ov) return; Hand.clear(); const cl=cells[i], el2=ctElem(cl);
    tiles.forEach(t=>t.classList.remove('hint'));
    if(el2 && el2.k==='sw' && cl.k!=='hole'){ sw[el2.id]=sw[el2.id]?0:1; sfx.flip && sfx.flip(); changed(); return; }
    if(cl.k!=='hole') return;
    if(!cl.p){ if(sel && placeAt(i, sel)){ if(!L.lab && !(stock[sel]>0)) sel=null; changed(); }
      else if(!sel) buddy('Bé chọn một mảnh dây ở khay rồi chạm vào ô trống, hoặc kéo mảnh dây vào nhé.','Pick a piece from the tray, then tap an empty spot, or drag it in.', false); return; }
    drag={from:i, x:e.clientX, y:e.clientY, moved:false, ghost:null}; board.setPointerCapture && board.setPointerCapture(e.pointerId);
  }
  function downTray(e, k){
    e.preventDefault(); if(busy || ov) return; if(!L.lab && !(stock[k]>0)){ animateOnce(e.currentTarget,'qs-bump'); return; }
    sel = sel===k ? null : k; sfx.tap && sfx.tap(); drawTray();
    drag={tray:k, x:e.clientX, y:e.clientY, moved:false, ghost:null};
  }
  function moveDrag(e){ if(!drag) return; const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if(!drag.moved && Math.hypot(dx,dy)<12) return;
    if(!drag.moved){ drag.moved=true; const t=drag.tray || cells[drag.from].p.t, m = drag.tray ? CT_BASE[t] || 5 : cells[drag.from].p.m;
      drag.ghost=el('div','ct-ghost', t==='B' ? '<span class="ct-house">🏠</span>' : t==='S' ? ctSwSvg(0,false) : ctSvg(m)); root.appendChild(drag.ghost);
      if(drag.from!=null) tiles[drag.from].classList.add('lift'); }
    const rr=root.getBoundingClientRect(); drag.ghost.style.transform=`translate(${e.clientX-rr.left-c/2}px,${e.clientY-rr.top-c/2}px)`; }
  function upDrag(e){ if(!drag) return; const d=drag; drag=null; if(d.ghost) d.ghost.remove(); if(d.from!=null) tiles[d.from].classList.remove('lift');
    if(busy || ov) return;
    const i=idxAt(e.clientX, e.clientY);
    if(d.tray){ if(d.moved && i>=0 && placeAt(i, d.tray)){ if(!L.lab && !(stock[d.tray]>0)) sel=null; changed(); } return; }
    const cl=cells[d.from];
    if(!d.moved){ // chạm: xoay (bóng ở xưởng cũng xoay, công tắc ở xưởng thì bật/tắt)
      if(cl.p.t==='S'){ sw[cl.p.id]=sw[cl.p.id]?0:1; sfx.flip && sfx.flip(); }
      else { cl.p.m = cl.p.t==='B' ? (cl.p.m===5?10:5) : CT_ROT(cl.p.m); sfx.tap && sfx.tap(); animateOnce(tiles[d.from],'ct-turn'); }
      changed(); return; }
    if(i===d.from) return;
    const p=takeAt(d.from);
    if(i>=0 && cells[i].k==='hole' && !cells[i].p){ if(!L.lab) stock[p.t]--; cells[i].p=p; sfx.pop && sfx.pop(); }
    else { sfx.whoosh && sfx.whoosh(); if(p.t==='S') sw[p.id]=0; }
    changed(); }
  root.addEventListener('pointermove', moveDrag); root.addEventListener('pointerup', upDrag); root.addEventListener('pointercancel', ()=>{ if(drag && drag.ghost) drag.ghost.remove(); if(drag && drag.from!=null && tiles[drag.from]) tiles[drag.from].classList.remove('lift'); drag=null; });
  // ---------- gợi ý ----------
  hintB.onclick=()=>{ if(busy || ov || !L || L.lab) return; try{ Measure.hint(); }catch(e){} sfx.tap && sfx.tap();
    const show=i=>{ tiles[i].classList.add('hint'); setTimeout(()=>tiles[i] && tiles[i].classList.remove('hint'), 2500); };
    const same=(p,m)=> p && (CT_KIND(m)==='I' ? CT_KIND(p.m)==='I' && (p.m===m) : p.m===m);
    let i=L.holes.find(h=>cells[h].p && !same(cells[h].p, L.sol[h]));
    if(i!=null){ takeAt(i); show(i); changed(); buddy(L.sol[i] ? 'Mảnh này chưa đúng, mình lấy ra lắp lại nhé.' : 'Ô này nên để trống.', L.sol[i] ? 'This piece is not right yet.' : 'Leave this spot empty.'); return; }
    i=L.holes.find(h=>L.sol[h] && !cells[h].p);
    if(i!=null){ const t=CT_KIND(L.sol[i]); if(placeAt(i, t, L.sol[i])){ show(i); changed(); buddy('Mảnh này lắp ở đây, quay đúng hướng rồi.','This piece goes here.'); } return; }
    const k=cells.findIndex(cl=>cl.k==='sw'); if(k>=0){ show(k); buddy('Dây đủ rồi. Bé thử bật tắt công tắc xem đèn thế nào.','Wires are done. Try the switches.'); } };
  resetB.onclick=()=>{ if(busy || ov || !L) return; sfx.tap && sfx.tap(); cells.forEach(cl=>{ if(cl.k==='hole') cl.p=null; }); sw=sw.map(()=>0); sel=null; buildTray(); changed(); };
  const save=()=>{ const D=ctData(), st={placed:{}, sw}; cells.forEach((cl,i)=>{ if(cl.k==='hole' && cl.p) st.placed[i]=cl.p; });
    if(L.lab) store.set('ctLab', st); else { D.cur={n:L.n, ...st}; store.set('ctMap', D); } };
  function load(n, keep){
    closeOv(); Hand.clear(); L = n ? ctParse(n) : ctLab(); if(n) try{ Measure.lv('circuit', n); }catch(e){} else try{ Measure.end(); }catch(e){} busy=false; sel=null; wasShort=false; root.classList.remove('won');
    cells=L.cells.map(x=>({...x})); sw=L.sw.slice();
    const D=ctData(), st = !n ? store.get('ctLab', null) : (keep && D.cur && D.cur.n===n ? D.cur : null);
    if(st && st.placed){ for(const [i,p] of Object.entries(st.placed)) if(cells[i] && cells[i].k==='hole' && p && p.t) cells[i].p=p; if(Array.isArray(st.sw)) sw=sw.map((v,j)=>st.sw[j]?1:0); }
    title.innerHTML = n ? `<b>${tr('Màn','Level')} ${n}</b><small>${L.W}×${L.H}</small>` : `<b>🧪 ${tr('Xưởng tự do','Workshop')}</b>`;
    build(); fit(); draw(); save();
    if(first && n){ first=false; buddy('Xóm tối rồi! Bé kéo mảnh dây vào ô trống, chạm để xoay, nối kín mạch từ pin 🔋 qua nhà rồi về pin để thắp đèn.','Night has come! Drag wires into the gaps, tap to turn, and close the circuit to light the houses.'); return; }
    buddy(L.say[0], L.say[1]);
  }
  const play = (n, keep) => load(Math.max(1, Math.min(CT_N, n|0)), keep);
  function win(){
    busy=true; try{ Measure.win('circuit', L.n); }catch(e){} const n=L.n, D=ctData(), firstTime=!D.done[n]; D.done[n]=1; D.cur=null; store.set('ctMap', D); if(firstTime) addStar();
    track(true, null); sfx.win && sfx.win(); root.classList.add('won');
    burstAt(wrap, 12, ['✨','💡','⭐']); buddy('Cả xóm sáng đèn rồi!','The whole street is lit!');
    later(()=>{ if(dead || !L || L.n!==n) return; donePanel(); }, 1700);
  }
  const closeOv=()=>{ clearTimeout(autoT); if(ov){ ov.remove(); ov=null; } };
  function donePanel(){
    closeOv(); ov=el('div','ct-ov'); const card=el('div','ct-card'), btns=el('div','ct-btns'), n=L.n, cnt=Object.keys(ctData().done).length;
    card.append(el('div','ct-big','🏘️💡'), el('div','ct-line', tr(`Xong màn ${n}!`, `Level ${n} done!`)), el('div','ct-line2', tr(`Đã thắp: ${cnt}/${CT_N} xóm`, `Streets lit: ${cnt}/${CT_N}`)), btns);
    const add=(t,cls,fn)=>{ const b=el('button','btn '+cls, t); b.onclick=()=>{ sfx.tap && sfx.tap(); stopSpeech(); fn(); }; btns.appendChild(b); };
    if(n<CT_N) add(tr('▶️ Màn tiếp','▶️ Next level'), 'ct-next', ()=>play(n+1));
    add(tr('🧪 Xưởng tự do','🧪 Workshop'), 'ct-tolab', ()=>load(0));
    add(tr('🗺️ Bản đồ','🗺️ Map'), 'ct-tomap', openMap);
    ov.appendChild(card); root.appendChild(ov); say([praise()]);
    if(n<CT_N){ const bar=el('div','pp-auto'); card.appendChild(bar); autoT=setTimeout(()=>{ if(!dead && ov) play(n+1); }, Mini.AUTO_NEXT || 2500);
      ov.addEventListener('pointerdown', ()=>{ clearTimeout(autoT); bar.remove(); }, {once:true}); }
  }
  function openMap(){
    closeOv(); stopSpeech(); Hand.clear(); const D=ctData(); ov=el('div','ct-ov ct-map');
    const head=el('div','ct-ovh'), x=el('button','ct-x','✖'), nodes=el('div','ct-nodes');
    x.setAttribute('aria-label', tr('Đóng','Close')); x.onclick=()=>{ sfx.tap && sfx.tap(); closeOv(); };
    head.append(el('span','ct-ovt', `🗺️ ${tr('Thắp đèn cả xóm','Light up the street')} · 💡 ${Object.keys(D.done).length}/${CT_N}`), x);
    const topic=n=> n<=3 ? tr('Mạch kín','Closed loop') : n<=10 ? tr('Nối tiếp · song song','Series · parallel') : tr('Công tắc','Switches');
    let nx=1; while(D.done[nx]) nx++;
    for(let n=1;n<=CT_N;n++){ const done=!!D.done[n];
      const b=el('button','ct-node'+(done?' done':n===nx?' next':''), `<b>${n}</b><small>${done ? '💡' : topic(n)}</small>`);
      b.dataset.n=n; b.setAttribute('aria-label', tr(`Màn ${n}`, `Level ${n}`));
      b.onclick=()=>{ sfx.boing && sfx.boing(); play(n, true); };
      nodes.appendChild(b); }
    const lab=el('button','ct-node ct-labn', `<b>🧪</b><small>${tr('Xưởng tự do','Workshop')}</small>`); lab.onclick=()=>{ sfx.boing && sfx.boing(); load(0); }; nodes.appendChild(lab);
    ov.append(head, nodes); root.appendChild(ov); Mini.levels(nodes, [3,10]);
  }
  mapB.onclick=()=>{ sfx.tap && sfx.tap(); openMap(); };
  let rt=0; const onResize=()=>{ clearTimeout(rt); rt=setTimeout(()=>{ if(!dead && root.isConnected && L) fit(); }, 120); };
  window.addEventListener('resize', onResize);
  const D0=ctData(); let start=1; while(start<CT_N && D0.done[start]) start++;
  if(D0.cur && D0.cur.n && !D0.done[D0.cur.n]) start=D0.cur.n;
  play(start, true);
  stage.__ct={L:()=>L, cells:()=>cells, sw:()=>sw, play, lab:()=>load(0), openMap, ov:()=>!!ov, stock:()=>stock, ev:()=>ctEval(L,cells,sw),
    solve(){ if(!L || busy || L.lab) return; L.holes.forEach(h=>{ cells[h].p = L.sol[h] ? {t:CT_KIND(L.sol[h]), m:L.sol[h]} : null; }); buildTray();
      if(L.goal.tt) changed(); else { const ids=[...new Set(cells.filter(c=>c.k==='sw').map(c=>c.id))]; ids.forEach(id=>sw[id]=1); changed(); } }};
  stage.__auto=()=>{ if(ov){ const b=ov.querySelector('.ct-next') || ov.querySelector('.ct-tomap'); b && b.click(); return; } stage.__ct.solve(); };
  return ()=>{ dead=true; closeOv(); clearTimeout(rt); window.removeEventListener('resize', onResize); };
}
GAMES.circuit = {ic:'💡', vi:'Thắp đèn cả xóm', en:'Light up the street', bg:'#9aa6d6', mascot:false, minLevel:3, start:startCircuit};
