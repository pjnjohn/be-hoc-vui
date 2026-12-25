'use strict';
/* =========================================================
   🐻🦆 HAI BẠN QUA SUỐI (cửa Trò chơi, bản 137) – theo báo cáo "Mini game thịnh hành có ích cho bé", ưu tiên 6:
   chế độ hai người trên một iPad, chỉ qua màn khi phối hợp.
   - 🐻 Gấu đi trên bờ, đẩy được thùng 📦; đẩy thùng xuống suối thì thùng thành cầu gỗ. Gấu không bơi được.
   - 🦆 Vịt đi trên bờ và bơi qua suối, nhưng không đẩy được thùng.
   - 🔘 Nút mở 🚧 cổng khi có bạn hay thùng đè lên nút. Thắng khi cả hai bạn đứng trên 🏡.
   - Mỗi bạn một bàn phím mũi tên ở nửa màn hình của mình (bé chơi một mình thì dùng cả hai). Bàn phím: Gấu W A S D, Vịt các phím mũi tên.
   - 20 màn: 8 màn đầu dạy từng luật, từ màn 9 hai bạn phải cần nhau (bộ giải đã kiểm: đi riêng không về được nhà).
   - Không đồng hồ, không trừ: ↶ lùi một bước, ↩️ làm lại, 💡 bộ giải tìm bước tiếp theo và chỉ đúng nút bạn nào cần bấm.
   ========================================================= */
const QS_LV = [
  ['B....g','~~~~~.','D~~~~g'],
  ['B.c~..g','...~...','D..~..g'],
  ['B.#..g','..x..g','###~##','o~~~.D'],
  ['###.###','D..c..g','###.###','B.....g'],
  ['D.#..g','..x..#','##.#.#','B.co.g'],
  ['B..x..g','###.###','o~~~~~D','##..#.g'],
  ['D..x...g','####.###','B.c.~.og'],
  ['B.c.~~.g','..c.~~..','D...~~.g'],
  ['#o.#g.','~..Dc.','#Bx##.','.#..g#'],
  ['B###.#','D..#g#','x~..c~','#~o~#g'],
  ['..#..#','.oB.~#','x#~~##','Dcgg..'],
  ['#..D..','##B##c','g~~.og','#x#.~.','#~####'],
  ['~cDBc.~','.#.~~#.','g##..~.','~g##.##'],
  ['.~~.B.','.~..#D','g.~#.c','...g..'],
  ['~g#.o.','.g#D#.','~.#.#B','~.~cx.'],
  ['~....x','g~g.#B','##cc~.','oD.~..'],
  ['~~~...~.','g#.B#..o','~##D##x~','##~~##gc'],
  ['~.~~.o','~.~.#.','#.xcgg','~B##..','D#...#'],
  ['ggc.#D','.#.cx.','~B.o.#','~.#~.~'],
  ['B..x..g','#####.#','g....cD','#####.~','o~~~~~~'],
];
const QS_N = QS_LV.length;
const QS_DIRS = [[1,0],[-1,0],[0,1],[0,-1]];   // phải, trái, xuống, lên
function qsParse(n){
  const rows=QS_LV[n-1], H=rows.length, W=rows[0].length, t=[]; let b=0, d=0; const cr=[];
  rows.forEach((r,y)=>[...r].forEach((ch,x)=>{ const i=y*W+x; let k=ch;
    if(ch==='B'){ b=i; k='.'; } if(ch==='D'){ d=i; k='.'; } if(ch==='c'){ cr.push(i); k='.'; } t[i]=k; }));
  return {n, W, H, t, s0:{b, d, cr:cr.sort((p,q)=>p-q), br:[]}};
}
const qsPressed = (L,s) => L.t.some((k,i)=>k==='o' && (i===s.b || i===s.d || s.cr.includes(i)));
const qsTile = (L,s,i) => s.br.includes(i) ? '.' : L.t[i];
// một bước: who 0 = Gấu, 1 = Vịt. Trả về {s, why} – s null khi không đi được, why là lý do để bạn đồng hành nói
function qsStep(L, s, who, dir){
  const {W,H}=L, [dx,dy]=QS_DIRS[dir], me=who?s.d:s.b, other=who?s.b:s.d, x=me%W+dx, y=Math.floor(me/W)+dy;
  if(x<0||y<0||x>=W||y>=H) return {s:null, why:'edge'};
  const n=y*W+x, open=qsPressed(L,s);
  if(n===other) return {s:null, why:'friend'};
  if(s.cr.includes(n)){
    if(who) return {s:null, why:'duckpush'};
    const x2=x+dx, y2=y+dy; if(x2<0||y2<0||x2>=W||y2>=H) return {s:null, why:'heavy'};
    const n2=y2*W+x2; if(n2===other || s.cr.includes(n2)) return {s:null, why:'heavy'};
    const k=qsTile(L,s,n2); if(k==='#' || (k==='x' && !open)) return {s:null, why:'heavy'};
    const cr=s.cr.filter(c=>c!==n), br=s.br.slice(); let made=false;
    if(k==='~'){ br.push(n2); made=true; } else cr.push(n2);
    return {s:{b:n, d:s.d, cr:cr.sort((p,q)=>p-q), br:br.sort((p,q)=>p-q)}, push:[n,n2], bridge:made?n2:-1};
  }
  const k=qsTile(L,s,n);
  if(k==='#') return {s:null, why:'tree'};
  if(k==='x' && !open) return {s:null, why:'gate'};
  if(k==='~' && !who) return {s:null, why:'water'};
  return {s: who ? {b:s.b, d:n, cr:s.cr, br:s.br} : {b:n, d:s.d, cr:s.cr, br:s.br}};
}
const qsKey = s => s.b+','+s.d+'|'+s.cr.join('.')+'|'+s.br.join('.');
const qsWon = (L,s) => L.t[s.b]==='g' && L.t[s.d]==='g';
// tìm đường ngắn nhất (BFS); trả về danh sách [who,dir] hoặc null (kẹt) – giới hạn nút để không treo máy
function qsSolve(L, s0, limit=120000){
  const q=[s0], prev=new Map([[qsKey(s0), null]]); let h=0;
  while(h<q.length){ const s=q[h++];
    if(qsWon(L,s)){ const path=[]; let k=qsKey(s); while(prev.get(k)){ const p=prev.get(k); path.unshift(p.m); k=p.k; } return path; }
    if(prev.size>limit) return null;
    for(let w=0;w<2;w++) for(let d=0;d<4;d++){ const r=qsStep(L,s,w,d); if(!r.s) continue; const k=qsKey(r.s); if(prev.has(k)) continue; prev.set(k,{k:qsKey(s), m:[w,d]}); q.push(r.s); } }
  return null;
}
// đi một mình (bạn kia đứng yên) có về được nhà không
function qsSolo(L, s0, who){
  const q=[s0], seen=new Set([qsKey(s0)]); let h=0;
  while(h<q.length){ const s=q[h++]; if(L.t[who?s.d:s.b]==='g') return true;
    for(let d=0;d<4;d++){ const r=qsStep(L,s,who,d); if(!r.s) continue; const k=qsKey(r.s); if(!seen.has(k)){ seen.add(k); q.push(r.s); } } }
  return false;
}
const qsData = () => { const d=store.get('qsMap', null); return d && typeof d==='object' && d.done && typeof d.done==='object' ? d : {done:{}, cur:null}; };
const QS_WHO = [{e:'🐻', vi:'Gấu', en:'Bear'}, {e:'🦆', vi:'Vịt', en:'Duck'}];
const QS_DV = [['sang phải','right'],['sang trái','left'],['xuống','down'],['lên','up']];
const QS_ARROW = ['▶','◀','▼','▲'];

function startCreek(stage){
  let L=null, s=null, hist=[], busy=true, dead=false, ov=null, autoT=0, first=true, c=60, lastWhy='', whyT=0;
  stage.innerHTML='';
  const root=el('div','qs'), top=el('div','qs-top'), mapB=el('button','qs-btn','🗺️'), title=el('div','qs-title'),
    hintB=el('button','qs-btn','💡'), undoB=el('button','qs-btn qs-undo','↶'), resetB=el('button','qs-btn','↩️');
  mapB.setAttribute('aria-label', tr('Bản đồ các màn','Level map')); hintB.setAttribute('aria-label', tr('Gợi ý','Hint'));
  undoB.setAttribute('aria-label', tr('Lùi một bước','Undo')); resetB.setAttribute('aria-label', tr('Làm lại màn','Restart'));
  const bubble=el('div','qs-bubble'), main=el('div','qs-main'), wrap=el('div','qs-wrap'), board=el('div','qs-board'), toks=el('div','qs-toks');
  top.append(mapB, title, hintB, undoB, resetB); wrap.append(board, toks);
  const pads=[0,1].map(w=>{ const p=el('div','qs-pad qs-pad'+w), face=el('div','qs-face', QS_WHO[w].e);
    p.setAttribute('aria-label', tr(`Nút của ${QS_WHO[w].vi}`, `${QS_WHO[w].en}'s buttons`));
    const btns=[3,1,0,2].map(d=>{ const b=el('button','qs-key qs-k'+d, QS_ARROW[d]); b.dataset.who=w; b.dataset.dir=d;
      b.setAttribute('aria-label', tr(`${QS_WHO[w].vi} đi ${QS_DV[d][0]}`, `${QS_WHO[w].en} ${QS_DV[d][1]}`));
      b.addEventListener('pointerdown', e=>{ e.preventDefault(); move(w,d); }); return b; });
    p.append(btns[0], btns[1], face, btns[2], btns[3]); return p; });
  main.append(pads[0], wrap, pads[1]); root.append(top, bubble, main); stage.appendChild(root);
  const buddy=(vi,en,speak=true)=>{ bubble.textContent=tr(vi,en); animateOnce(bubble,'mg-pop'); if(speak && !Grown.on()) say(tr(vi,en)); };
  let tiles=[], tok=[], crates=new Map();
  function fit(){
    if(!L) return; const r=stage.getBoundingClientRect(), land=r.width>r.height*1.15;
    root.classList.toggle('land', land); root.classList.toggle('short', r.height<520);
    const m=main.getBoundingClientRect(), pr=pads[0].getBoundingClientRect(), pw = land ? 2*pr.width+30 : 0, ph = land ? 0 : pr.height+14;
    c=Math.floor(Math.min((m.width-pw-24)/L.W, (m.height-ph-24)/L.H, 110)); c=Math.max(36, c);
    root.style.setProperty('--c', c+'px'); place(false);
  }
  const xy = i => [i%L.W, Math.floor(i/L.W)];
  function build(){
    board.innerHTML=''; toks.innerHTML=''; tiles=[]; crates=new Map(); board.style.gridTemplateColumns=`repeat(${L.W}, var(--c))`;
    L.t.forEach((k,i)=>{ const d=el('div','qs-t qs-'+({'.':'land','~':'water','#':'tree','g':'home','o':'push','x':'gate'}[k]));
      if(k==='#') d.textContent='🌳'; if(k==='g') d.textContent='🏡'; if(k==='x') d.textContent='🚧';
      if(k==='o') d.appendChild(el('span','qs-knob'));
      tiles.push(d); board.appendChild(d); });
    tok=[0,1].map(w=>{ const t=el('div','qs-tok qs-who'+w, QS_WHO[w].e); toks.appendChild(t); return t; });
  }
  function place(anim=true){
    if(!s) return;
    root.classList.toggle('noanim', !anim);
    const open=qsPressed(L,s);
    tiles.forEach((d,i)=>{ const k=L.t[i];
      d.classList.toggle('bridge', s.br.includes(i));
      if(k==='x') d.classList.toggle('open', open);
      if(k==='o') d.classList.toggle('on', i===s.b || i===s.d || s.cr.includes(i)); });
    const pos=(node,i)=>{ const [x,y]=xy(i); node.style.transform=`translate(${x*c}px,${y*c}px)`; };
    // thùng: giữ đúng nút cũ để trượt mượt
    const want=new Set(s.cr);
    for(const [i,n] of crates) if(!want.has(i)){ n.remove(); crates.delete(i); }
    for(const i of s.cr) if(!crates.has(i)){ const n=el('div','qs-tok qs-crate','📦'); toks.appendChild(n); crates.set(i,n); }
    for(const [i,n] of crates) pos(n,i);
    pos(tok[0], s.b); pos(tok[1], s.d);
    tok[1].classList.toggle('swim', L.t[s.d]==='~' && !s.br.includes(s.d));
    tok.forEach((t,w)=>t.classList.toggle('home', L.t[w?s.d:s.b]==='g'));
    if(!anim) requestAnimationFrame(()=>root.classList.remove('noanim'));
  }
  const WHY = {
    water:['Gấu không bơi được. Nhờ Vịt, hoặc đẩy thùng xuống suối làm cầu nhé!','Bear can\'t swim. Ask Duck, or push a box in to make a bridge!'],
    duckpush:['Vịt không đẩy được thùng. Nhờ Gấu đẩy giúp nhé!','Duck can\'t push boxes. Ask Bear to help!'],
    gate:['Cổng đang đóng. Cần ai đó đứng lên nút 🔘 để mở.','The gate is shut. Someone must stand on the 🔘 button.'],
    heavy:['Thùng bị kẹt, không đẩy tiếp được.','The box is stuck, it can\'t go that way.'],
    friend:['Bạn đang đứng đó rồi, mình đi đường khác nhé.','Your friend is there, try another way.'],
    tree:null, edge:null };
  function move(w,d){
    if(busy || ov || !L) return; Hand.clear(); board.querySelectorAll('.qs-hintc').forEach(n=>n.classList.remove('qs-hintc'));
    root.querySelectorAll('.qs-key.hint').forEach(n=>n.classList.remove('hint'));
    const r=qsStep(L,s,w,d);
    if(!r.s){ sfx.boing && sfx.boing(); animateOnce(tok[w],'qs-bump');
      const m=WHY[r.why]; if(m && (r.why!==lastWhy || Date.now()-whyT>6000)){ lastWhy=r.why; whyT=Date.now(); buddy(m[0], m[1]); }
      return; }
    hist.push(s); s=r.s; sfx.tap && sfx.tap();
    if(r.push){ const n=crates.get(r.push[0]); crates.delete(r.push[0]);
      if(n){ if(r.bridge>=0){ const [x,y]=xy(r.bridge); n.style.transform=`translate(${x*c}px,${y*c}px)`; n.classList.add('sink'); later(()=>n.remove(), 400);
          sfx.drop && sfx.drop(); later(()=>{ tiles[r.bridge] && animateOnce(tiles[r.bridge],'qs-pop'); }, 300);
          if(!root.dataset.bridgeTold){ root.dataset.bridgeTold=1; buddy('Thùng thành cầu rồi! Gấu đi qua được.','The box made a bridge!'); } }
        else crates.set(r.push[1], n); } sfx.whoosh && sfx.whoosh(); }
    const wasOpen = hist.length && qsPressed(L, hist[hist.length-1]), open=qsPressed(L,s);
    if(open!==wasOpen){ sfx.flip && sfx.flip(); if(open && !root.dataset.gateTold){ root.dataset.gateTold=1; buddy('Cổng mở rồi!','The gate is open!'); } }
    place(); save();
    if(qsWon(L,s)) win();
  }
  const save=()=>{ const D=qsData(); D.cur={n:L.n, s, hist:hist.slice(-200)}; store.set('qsMap', D); };
  undoB.onclick=()=>{ if(busy || ov || !hist.length) return; sfx.tap && sfx.tap(); s=hist.pop();
    // thùng/cầu đổi: dựng lại thùng cho khớp
    for(const [,n] of crates) n.remove(); crates.clear(); place(); save(); };
  resetB.onclick=()=>{ if(busy || ov || !L) return; sfx.tap && sfx.tap(); s=L.s0; hist=[]; for(const [,n] of crates) n.remove(); crates.clear(); place(); save(); };
  hintB.onclick=()=>{ if(busy || ov || !L) return; try{ Measure.hint(); }catch(e){} sfx.tap && sfx.tap();
    const p=qsSolve(L,s);
    if(!p){ buddy('Đường này bị kẹt rồi. Bé bấm ↶ lùi lại vài bước nhé!','Stuck! Tap ↶ to go back a few steps.'); animateOnce(undoB,'qs-bump'); undoB.classList.add('hint'); setTimeout(()=>undoB.classList.remove('hint'), 2500); return; }
    if(!p.length) return; const [w,d]=p[0], k=pads[w].querySelector('.qs-k'+d); k.classList.add('hint'); setTimeout(()=>k.classList.remove('hint'), 3000);
    buddy(`${QS_WHO[w].vi} đi ${QS_DV[d][0]} nhé! Còn khoảng ${p.length} bước.`, `${QS_WHO[w].en} goes ${QS_DV[d][1]}! About ${p.length} steps to go.`); };
  function play(n, keep){
    n=Math.max(1, Math.min(QS_N, n|0)); closeOv(); Hand.clear(); L=qsParse(n); try{ Measure.lv('creek', n); }catch(e){} busy=false; root.classList.remove('won');
    const D=qsData(); const cur=keep && D.cur && D.cur.n===n && D.cur.s ? D.cur : null;
    s = cur ? cur.s : L.s0; hist = cur && Array.isArray(cur.hist) ? cur.hist : [];
    title.innerHTML=`<b>${tr('Màn','Level')} ${n}</b><small>${L.W}×${L.H}</small>`;
    build(); fit(); place(false); save();
    const tips=[];
    if(first){ first=false;
      Mini.steps(buddy, [['Đưa hai bạn cùng về nhà 🏡 nhé!','Bring both friends home 🏡!'],['🐻 Gấu đẩy được thùng, nhưng không biết bơi.','🐻 Bear pushes boxes but can\'t swim.'],['🦆 Vịt biết bơi, nhưng không đẩy được thùng.','🦆 Duck swims but can\'t push boxes.'],['Mỗi người giữ một bàn nút nhé!','One player on each side!']], root); return; }
    if(n===2) tips.push(['Gấu đẩy thùng 📦 xuống suối để làm cầu.','Bear can push a box into the water to make a bridge.']);
    else if(n===3) tips.push(['Có ai đứng lên nút 🔘 thì cổng 🚧 mở.','Stand on the 🔘 button to open the 🚧 gate.']);
    else if(n===5) tips.push(['Thùng đè lên nút cũng mở được cổng đấy!','A box on the button opens the gate too!']);
    else if(n===9) tips.push(['Từ màn này, hai bạn phải giúp nhau mới về được nhà.','From here on, the friends must help each other.']);
    if(tips.length) buddy(...tips[0]); else buddy(`Màn ${n}. Hai bạn bàn nhau nhé!`, `Level ${n}. Plan together!`, false);
  }
  function win(){
    busy=true; try{ Measure.win('creek', L.n); }catch(e){} const n=L.n, D=qsData(), firstTime=!D.done[n]; D.done[n]=1; D.cur=null; store.set('qsMap', D); if(firstTime) addStar();
    track(true, null); sfx.win && sfx.win(); root.classList.add('won');
    burstAt(wrap, 14, ['💛','✨','🎉']); buddy('Con đưa hai bạn về nhà rồi!','Both friends are home!');
    later(()=>{ if(dead || !L || L.n!==n) return; donePanel(); }, 1600);
  }
  const closeOv=()=>{ clearTimeout(autoT); if(ov){ ov.remove(); ov=null; } };
  function donePanel(){
    closeOv(); ov=el('div','qs-ov'); const card=el('div','qs-card'), btns=el('div','qs-btns'), n=L.n, cnt=Object.keys(qsData().done).length;
    card.append(el('div','qs-big','🐻🤝🦆'), el('div','qs-line', tr(`Xong màn ${n}!`, `Level ${n} done!`)), el('div','qs-line2', tr(`Đã qua: ${cnt}/${QS_N} màn · ${hist.length} bước`, `Done: ${cnt}/${QS_N} · ${hist.length} steps`)), btns);
    const add=(t,cls,fn)=>{ const b=el('button','btn '+cls, t); b.onclick=()=>{ sfx.tap && sfx.tap(); stopSpeech(); fn(); }; btns.appendChild(b); };
    if(n<QS_N) add(tr('▶️ Màn tiếp','▶️ Next level'), 'qs-next', ()=>play(n+1));
    add(tr('🗺️ Bản đồ','🗺️ Map'), 'qs-tomap', openMap);
    ov.appendChild(card); root.appendChild(ov); say([praise()]);
    if(n<QS_N){ const bar=el('div','pp-auto'); card.appendChild(bar); autoT=setTimeout(()=>{ if(!dead && ov) play(n+1); }, Mini.AUTO_NEXT || 2500);
      ov.addEventListener('pointerdown', ()=>{ clearTimeout(autoT); bar.remove(); }, {once:true}); }
  }
  function openMap(){
    closeOv(); stopSpeech(); Hand.clear(); const D=qsData(); ov=el('div','qs-ov qs-map');
    const head=el('div','qs-ovh'), x=el('button','qs-x','✖'), nodes=el('div','qs-nodes');
    x.setAttribute('aria-label', tr('Đóng','Close')); x.onclick=()=>{ sfx.tap && sfx.tap(); closeOv(); };
    head.append(el('span','qs-ovt', `🗺️ ${tr('Hai bạn qua suối','Two friends')} · ⭐ ${Object.keys(D.done).length}/${QS_N}`), x);
    let nx=1; while(D.done[nx]) nx++;
    for(let n=1;n<=QS_N;n++){ const done=!!D.done[n];
      const b=el('button','qs-node'+(done?' done':n===nx?' next':''), `<b>${n}</b><small>${done ? '🏡' : '🐻🦆'}</small>`);
      b.dataset.n=n; b.setAttribute('aria-label', tr(`Màn ${n}`, `Level ${n}`));
      b.onclick=()=>{ sfx.boing && sfx.boing(); play(n, true); };
      nodes.appendChild(b); }
    ov.append(head, nodes); root.appendChild(ov); Mini.levels(nodes, [7,14]);
  }
  mapB.onclick=()=>{ sfx.tap && sfx.tap(); openMap(); };
  const KEYS = {KeyD:[0,0], KeyA:[0,1], KeyS:[0,2], KeyW:[0,3], ArrowRight:[1,0], ArrowLeft:[1,1], ArrowDown:[1,2], ArrowUp:[1,3]};
  const onKey=e=>{ if(!root.isConnected) return; const k=KEYS[e.code]; if(!k) return; e.preventDefault(); move(k[0], k[1]); };
  window.addEventListener('keydown', onKey);
  let rt=0; const onResize=()=>{ clearTimeout(rt); rt=setTimeout(()=>{ if(!dead && root.isConnected && L) fit(); }, 120); };
  window.addEventListener('resize', onResize);
  const D0=qsData(); let start=1; while(start<QS_N && D0.done[start]) start++;
  if(D0.cur && D0.cur.n && !D0.done[D0.cur.n]) start=D0.cur.n;
  play(start, true);
  stage.__qs={L:()=>L, s:()=>s, hist:()=>hist, play, openMap, ov:()=>!!ov, move,
    solve(){ if(!L || busy) return; const p=qsSolve(L,s); if(p) for(const [w,d] of p) move(w,d); }};
  stage.__auto=()=>{ if(ov){ const b=ov.querySelector('.qs-next') || ov.querySelector('.qs-tomap'); b && b.click(); return; } stage.__qs.solve(); };
  return ()=>{ dead=true; closeOv(); clearTimeout(rt); window.removeEventListener('resize', onResize); window.removeEventListener('keydown', onKey); };
}
GAMES.creek = {ic:'🦆', vi:'Hai bạn qua suối', en:'Two friends', bg:'#a9d4c9', mascot:false, minLevel:1,   /* MN0: luật hai nhân vật quá khó cho mầm non */ start:startCreek};
