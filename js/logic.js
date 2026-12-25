'use strict';
/* =========================================================
   ⛸️ TRƯỢT VỀ ĐÍCH (cửa Trò chơi, lớp 2 trở lên) – trò suy luận
   Bạn chim cánh cụt đứng trên sân băng: vuốt hoặc bấm mũi tên thì bạn trượt thẳng tới khi chạm tường. Bé đưa bạn dừng đúng ô có con cá.
   Mỗi lượt 4 màn khó dần. Mỗi màn 1–3 sao nhỏ: 3 sao khi đi ít bước nhất, 2 sao khi thừa tối đa 2 bước. Không đồng hồ, 💡 gợi ý không mất gì.
   Sinh màn + tìm gợi ý chạy ở luồng riêng (js/logic-worker.js). Không tạo được luồng riêng thì dùng 12 màn dựng sẵn bên dưới.
   ========================================================= */
const LG_LEVELS = (raw=>{ const o={}; for(const size in raw) o[size]=raw[size].map(([w,start,goal,best])=>({size:+size, walls:w.split(' ').map(Number), start, goal, best})); return o; })({
  5:[['1 10 14 21',6,19,2],['0 6 14 15 22',4,2,3],['2 3 18',9,21,4],['0 17 21 22',15,3,5]],
  6:[['1 6 20 27 29 31 35',7,21,3],['0 19 20 23 26 29 33',1,11,4],['9 12 20 23 24 26',4,15,5],['3 6 9 12 16 32 35',33,10,6]],
  7:[['6 34 35 38 42 45 46 48',10,47,3],['9 17 19 20 39 40',6,27,4],['5 10 11 15 22 30 41 47',28,23,5],['6 10 20 23 30 32 39',16,45,6]]});
const LG_RANGE = {5:[[2,2],[3,3],[4,4],[4,5]], 6:[[3,3],[4,4],[5,5],[5,6]], 7:[[3,3],[4,4],[5,5],[6,7]]};   // số bước ít nhất của từng màn trong lượt
/* 🗺️ BẢN ĐỒ: 36 màn khó dần (12 màn sân 5×5, 12 màn 6×6, 12 màn 7×7). Màn nào bé mở lần đầu thì luồng riêng sinh ra rồi lưu lại, lần sau vẫn đúng màn đó.
   Mỗi màn ghi số bước ít nhất bé từng đi (kỷ lục của chính bé, không so với ai). 🧱 Màn của bé: bé tự đặt tường, chim, cá; luồng riêng kiểm tra có đường về đích mới cho lưu (giữ 6 màn mới nhất).
   Lưu riêng từng bé: store 'logicMap' = {lv:{n:[tường,xuất phát,đích,ít nhất,cỡ]}, best:{n:số bước}}, 'logicMine' = [{id, l:[...], pb}] */
const LG_MAP_N = 36, LG_MINE_MAX = 6;
const lgMapSpec = n => { const size = n<=12 ? 5 : n<=24 ? 6 : 7, [min,max]=LG_RANGE[size][Math.min(3, Math.floor(((n-1)%12)/3))]; return {size, min, max}; };
const lgPack = lv => [lv.walls.join(' '), lv.start, lv.goal, lv.best, lv.size];
const lgUnpack = a => { try{ const [w,start,goal,best,size]=a, N=size*size, walls=String(w).split(' ').filter(x=>x!=='').map(Number);
  if(![5,6,7].includes(size) || walls.some(x=>!(Number.isInteger(x) && x>=0 && x<N)) || !(Number.isInteger(start) && start>=0 && start<N) || !(Number.isInteger(goal) && goal>=0 && goal<N) || start===goal || walls.includes(start) || walls.includes(goal)) return null;
  return {size, walls, start, goal, best:Math.max(1, +best||1)}; }catch(e){ return null; } };
const lgMapData = () => { const d=store.get('logicMap', null), ok=x=>x && typeof x==='object' && !Array.isArray(x); return ok(d) ? {lv:ok(d.lv)?d.lv:{}, best:ok(d.best)?d.best:{}} : {lv:{}, best:{}}; };
const lgMine = () => { const a=store.get('logicMine', []); return (Array.isArray(a) ? a : []).filter(x=>x && typeof x.id==='string' && lgUnpack(x.l)).slice(0, LG_MINE_MAX); };
const lgStars = (moves, best) => moves<=best ? 3 : moves<=best+2 ? 2 : 1;
/* hình thu nhỏ của một màn (bản đồ, Góc của bé) */
function lgMini(lv){ const g=el('span','lg-mini'), W=new Set(lv.walls); g.style.gridTemplateColumns=`repeat(${lv.size},1fr)`;
  for(let i=0;i<lv.size*lv.size;i++) g.appendChild(el('i', W.has(i) ? 'w' : i===lv.start ? 's' : i===lv.goal ? 'g' : '')); return g; }
/* luồng riêng: mở khi vào trò, đóng khi thoát; hỏi quá 1,5 giây không trả lời thì coi như không có */
const LG = { live:0, w:null, seq:0, wait:new Map(), want:null,   // want: Góc của bé nhờ mở thẳng một màn của bé {mine:id}
  open(){ if(this.w || window.__noWorker || typeof Worker==='undefined') return;
    try{ const w=new Worker('js/logic-worker.js'); this.w=w; this.live++;
      w.onmessage=e=>{ const m=e.data||{}, r=this.wait.get(m.id); if(r){ this.wait.delete(m.id); r(m); } };
      w.onerror=()=>{ if(this.w===w) this.close(); };
    }catch(e){ this.w=null; } },
  close(){ if(this.w){ this.w.terminate(); this.w=null; this.live--; } for(const r of [...this.wait.values()]) r(null); this.wait.clear(); },
  ask(msg, ms=1500){ return new Promise(res=>{ if(!this.w) return res(null); const id=++this.seq, t=setTimeout(()=>{ this.wait.delete(id); res(null); }, ms);
    this.wait.set(id, m=>{ clearTimeout(t); res(m); }); try{ this.w.postMessage(Object.assign({id}, msg)); }catch(e){ clearTimeout(t); this.wait.delete(id); res(null); } }); }
};

function startLogic(stage){
  const ROUND=4, lvN=levelNum(), roundSize = lvN>=6 ? 7 : lvN>=4 ? 6 : 5, ARROW={U:'⬆️', D:'⬇️', L:'⬅️', R:'➡️'};
  let idx=0, lv=null, pos=0, moves=0, total=0, busy=true, dead=false, viaWorker=false, last=null, first=true;
  let size=roundSize, mode='round', mapN=0, mineId=null, job=0, ov=null;   // mode: 'round' lượt 4 màn · 'map' một màn trên bản đồ · 'mine' màn bé tự dựng
  stage.innerHTML='';
  const root=el('div','lg'), top=el('div','lg-top'), dots=el('div','lg-dots','<i></i>'.repeat(ROUND)), info=el('div','lg-info',''), main=el('div','lg-main'), board=el('div','lg-board'), ball=el('div','lg-ball','🐧'), pad=el('div','lg-pad');
  const arrows={};
  for(const d of ['U','L','R','D']){ const b=el('button','lg-arrow lg-'+d, ARROW[d]); b.dataset.d=d; b.setAttribute('aria-label', {U:tr('Lên','Up'), D:tr('Xuống','Down'), L:tr('Trái','Left'), R:tr('Phải','Right')}[d]); b.onclick=()=>go(d); arrows[d]=b; pad.appendChild(b); }
  const hintB=el('button','lg-hint','💡'), resetB=el('button','lg-reset','↩️');
  hintB.setAttribute('aria-label', tr('Gợi ý','Hint')); resetB.setAttribute('aria-label', tr('Làm lại màn này','Restart this level'));
  const mapB=el('button','lg-mapb','🗺️'); mapB.setAttribute('aria-label', tr('Bản đồ các màn','Level map')); mapB.onclick=()=>{ sfx.tap(); openMap(); };
  pad.append(hintB, resetB); top.append(mapB, dots, info); main.append(board, pad); root.append(top, main); stage.appendChild(root);

  const xy=p=>[p%size, Math.floor(p/size)];
  const putBall=(ms=0)=>{ const [x,y]=xy(pos); ball.style.transitionDuration=ms+'ms'; ball.style.left=(x*100/size)+'%'; ball.style.top=(y*100/size)+'%'; };
  const myBest=()=> mode==='map' ? +lgMapData().best[mapN]||0 : mode==='mine' ? +((lgMine().find(x=>x.id===mineId)||{}).pb)||0 : 0;
  const showInfo=()=>{ const pb=lv ? myBest() : 0; info.innerHTML = lv ? (mode==='map' ? `<span>🗺️ ${mapN}</span>` : mode==='mine' ? '<span>🧱</span>' : '')+`<span>👣 ${moves}</span><span>🎯 ${lv.best}</span>`+(pb ? `<span class="lg-pb">🏅 ${pb}</span>` : '') : ''; info.setAttribute('aria-label', lv ? tr(`Đã đi ${moves} bước, ít nhất ${lv.best} bước`, `${moves} moves, best is ${lv.best}`) : ''); };
  const clearHint=()=>{ Hand.clear(); for(const d in arrows) arrows[d].classList.remove('hint'); };
  function fit(){
    const r=stage.getBoundingClientRect(), W=r.width, H=r.height-top.offsetHeight-10, land=W>H*1.1;
    root.classList.toggle('land', land);
    const B=Math.max(140, Math.floor(land ? Math.min(H-8, W-236) : Math.min(W-16, H-236)));
    board.style.width=board.style.height=B+'px'; board.style.setProperty('--c', (B/size)+'px');
  }
  function draw(){
    board.innerHTML=''; board.style.gridTemplateColumns=board.style.gridTemplateRows=`repeat(${size},1fr)`; const W=new Set(lv.walls);
    for(let i=0;i<size*size;i++){ const c=el('div','lg-cell'+(W.has(i)?' wall':'')+(i===lv.goal?' goal':''), i===lv.goal?'🐟':''); board.appendChild(c); }
    ball.style.width=ball.style.height=(100/size)+'%'; ball.classList.remove('win'); board.appendChild(ball); putBall(0); showInfo();
    [...dots.children].forEach((d,i)=>d.classList.toggle('now', i===idx));
  }
  async function load(){
    const my=++job; lv=null; busy=true; clearHint(); size=roundSize; const [a,b]=LG_RANGE[size][idx];
    LG.open(); const m=await LG.ask({op:'gen', size, min:a, max:b}); if(dead || my!==job) return;
    if(m && m.level && m.level.size===size){ lv=m.level; viaWorker=true; }
    else { const p=LG_LEVELS[size][idx % LG_LEVELS[size].length]; lv={size, walls:p.walls.slice(), start:p.start, goal:p.goal, best:p.best}; viaWorker=false; }
    pos=lv.start; moves=0; fit(); draw(); busy=false;
    if(first){ first=false; say(tr('Bạn chim cánh cụt trượt thẳng tới khi chạm tường. Bé đưa bạn ấy dừng đúng chỗ con cá nhé!', 'The penguin slides until it hits a wall. Help it stop on the fish!')); }
  }
  function go(d){
    return new Promise(res=>{
      if(busy || dead || ov || !lv || !LogicCore.DIRS[d]) return res(false);
      clearHint(); const t=LogicCore.slide(lv, pos, d);
      if(t===pos){ animateOnce(ball,'no'); sfx.boing(); return res(false); }
      const [x0,y0]=xy(pos), [x1,y1]=xy(t), ms=90+70*(Math.abs(x1-x0)+Math.abs(y1-y0));
      busy=true; moves++; pos=t; sfx.whoosh(); putBall(ms); showInfo();
      setTimeout(()=>{ if(dead) return res(false); if(pos===lv.goal) win(); else busy=false; res(true); }, ms+30);
    });
  }
  function win(){
    const s = lgStars(moves, lv.best); last={stars:s, moves, best:lv.best};
    if(mode!=='round') return winSolo(s);
    total+=s;
    const d=dots.children[idx]; d.classList.remove('now'); d.classList.add('done'); d.textContent='✓';   // LINT (sao phương án B): xong là xong, không chấm sao
    ball.classList.add('win'); sfx.win(); burstAt(ball, 16); track(true, null);
    say(s===3 ? tr(`${praise()} Ít bước nhất luôn!`, `${praise()} The fewest moves!`) : tr(`${praise()} Bé đi ${moves} bước, ít nhất là ${lv.best} bước.`, `${praise()} You used ${moves} moves. The best is ${lv.best}.`));
    later(()=>{ if(dead) return; idx++; if(idx>=ROUND) end(); else load(); }, 1500);
  }
  /* ----- bản đồ và màn của bé ----- */
  const closeOv=()=>{ if(ov){ ov.remove(); ov=null; } };
  function begin(L){ lv={size:L.size, walls:L.walls.slice(), start:L.start, goal:L.goal, best:L.best}; size=lv.size; pos=lv.start; moves=0; last=null; fit(); draw(); busy=false; }
  function startRound(){ closeOv(); mode='round'; mapN=0; mineId=null; root.classList.remove('solo'); idx=0; total=0; last=null; [...dots.children].forEach(d=>{ d.className=''; d.textContent=''; }); load(); }
  async function playMap(n){
    n=Math.max(1, Math.min(LG_MAP_N, n|0)); closeOv(); const my=++job; mode='map'; mapN=n; mineId=null; lv=null; busy=true; clearHint(); root.classList.add('solo'); showInfo();
    const sp=lgMapSpec(n); let L=lgUnpack(lgMapData().lv[n]);
    if(!L){ board.innerHTML='<div class="lg-wait">🐧</div>'; LG.open(); const m=await LG.ask({op:'gen', size:sp.size, min:sp.min, max:sp.max}); if(dead || my!==job) return;
      if(m && m.level && m.level.size===sp.size){ L=m.level; viaWorker=true; const D=lgMapData(); D.lv[n]=lgPack(L); store.set('logicMap', D); }   // chỉ lưu màn do luồng riêng sinh; màn dự phòng thì lần sau thử sinh lại
      else { const p=LG_LEVELS[sp.size][(n-1)%LG_LEVELS[sp.size].length]; L={size:sp.size, walls:p.walls.slice(), start:p.start, goal:p.goal, best:p.best}; viaWorker=false; } }
    begin(L);
  }
  function playMine(id){ const it=lgMine().find(x=>x.id===id); if(!it) return false; closeOv(); job++; mode='mine'; mineId=id; mapN=0; clearHint(); root.classList.add('solo'); begin(lgUnpack(it.l)); return true; }
  function winSolo(s){
    const mv=moves; let old=0, rec=false;
    if(mode==='map'){ const D=lgMapData(); old=+D.best[mapN]||0; if(!old || mv<old){ D.best[mapN]=mv; store.set('logicMap', D); rec=true; } if(!old) addStar(); }
    else { const a=lgMine(), it=a.find(x=>x.id===mineId); if(it){ old=+it.pb||0; if(!old || mv<old){ it.pb=mv; store.set('logicMine', a); rec=true; } } }
    ball.classList.add('win'); sfx.win(); burstAt(ball, 16); track(true, null); showInfo();
    later(()=>{ if(dead || mode==='round') return; donePanel(s, mv, old, rec); }, 900);
  }
  function donePanel(s, mv, old, rec){
    closeOv(); ov=el('div','lg-ov lg-done'); const card=el('div','lg-card'), row=el('div','lg-stars'), btns=el('div','lg-btns');
    for(let i=0;i<3;i++) row.appendChild(el('span','lg-star'+(i<s?' on':''),'⭐'));
    const l1=tr(`Bé đi ${mv} bước.`, `You used ${mv} moves.`);
    if(!recordsOn()){ rec=false; old=0; }   // bố mẹ tắt kỷ lục: chỉ nói số bước ít nhất của màn
    const l2 = s===3 ? tr('Ít bước nhất luôn!','The fewest moves!') : rec && old ? tr(`Kỷ lục mới của bé! Lần trước là ${old} bước.`, `Your new best! Last time it was ${old}.`) : old ? tr(`Kỷ lục của bé là ${old} bước.`, `Your best is ${old} moves.`) : tr(`Ít nhất là ${lv.best} bước. Bé thử lại xem!`, `The best is ${lv.best}. Try again!`);
    card.append(row, el('div','lg-line', '👣 '+l1), el('div','lg-line2'+(rec && old ? ' rec' : ''), (rec && old ? '🏅 ' : '')+l2), btns);
    const add=(t,cls,fn)=>{ const b=el('button','btn '+cls, t); b.onclick=()=>{ sfx.tap(); stopSpeech(); fn(); }; btns.appendChild(b); return b; };
    const again=()=>{ closeOv(); clearHint(); pos=lv.start; moves=0; ball.classList.remove('win'); putBall(0); showInfo(); busy=false; };
    if(mode==='map' && mapN<LG_MAP_N) add(tr('▶️ Màn tiếp','▶️ Next level'), 'lg-next', ()=>playMap(mapN+1));
    add(tr('🔁 Chơi lại','🔁 Play again'), 'lg-again', again);
    if(mode==='mine') add(tr('🧱 Dựng màn khác','🧱 Build another'), 'lg-build', openEditor);
    add(tr('🗺️ Bản đồ','🗺️ Map'), 'lg-tomap', openMap);
    ov.appendChild(card); root.appendChild(ov); say([praise(), l1, l2]);
  }
  function openMap(){
    closeOv(); stopSpeech(); clearHint(); const D=lgMapData(); ov=el('div','lg-ov lg-map');
    const head=el('div','lg-ovh'), x=el('button','lg-x','✖'), nodes=el('div','lg-nodes'), mineT=el('div','lg-ovt2','🧱 '+tr('Màn của bé','My levels')), mineR=el('div','lg-mine'), rb=el('button','btn lg-round', tr('🎲 Lượt 4 màn','🎲 A round of 4'));
    x.setAttribute('aria-label', tr('Đóng','Close')); x.onclick=()=>{ sfx.tap(); closeOv(); };
    rb.onclick=()=>{ sfx.tap(); startRound(); };
    head.append(el('span','lg-ovt','🗺️ '+tr('Bản đồ sân băng','Ice map')), rb, x);
    let nx=1; while(D.best[nx]) nx++;
    for(let n=1;n<=LG_MAP_N;n++){ const pb=+D.best[n]||0;
      const b=el('button','lg-node'+(pb?' done':n===nx?' next':''), `<b>${n}</b><small>${pb ? '✓' : '▶️'}</small>`+(pb && recordsOn() ? `<em>👣 ${pb}</em>` : ''));
      b.dataset.n=n; b.setAttribute('aria-label', tr(`Màn ${n}`, `Level ${n}`)+(pb ? tr(`, kỷ lục ${pb} bước`, `, best ${pb} moves`) : ''));
      b.onclick=()=>{ sfx.boing(); playMap(n); };
      nodes.appendChild(b); }
    lgMine().forEach(it=>{ const b=el('button','lg-mineb',''); b.dataset.id=it.id; b.appendChild(lgMini(lgUnpack(it.l))); if(it.pb) b.appendChild(el('em','', '👣 '+it.pb)); b.setAttribute('aria-label', tr('Màn bé tự dựng','A level you built')); b.onclick=()=>{ sfx.boing(); playMine(it.id); }; mineR.appendChild(b); });
    const nb=el('button','lg-mineb lg-new','➕'); nb.setAttribute('aria-label', tr('Tự dựng một màn','Build a level')); nb.onclick=()=>{ sfx.tap(); openEditor(); }; mineR.appendChild(nb);
    ov.append(head, nodes, mineT, mineR); root.appendChild(ov);
    Mini.levels(nodes, [12,24]);
    say(tr('Bé chọn một màn nhé!','Pick a level!'));
  }
  /* bé tự dựng màn: sân 5×5, chạm ô để đặt tường / chim / cá; có đường về đích mới lưu */
  function openEditor(){
    closeOv(); stopSpeech(); const n=5, walls=new Set(); let st=-1, gl=-1, tool='wall', checking=false; ov=el('div','lg-ov lg-edit');
    const head=el('div','lg-ovh'), x=el('button','lg-x','✖'), bd=el('div','lg-eboard'), tools=el('div','lg-tools'), msg=el('div','lg-emsg', tr('Bé đặt tường, bạn chim và con cá nhé!','Place walls, the penguin and the fish!')), okB=el('button','btn lg-ok', tr('✅ Chơi thử','✅ Play it'));
    x.setAttribute('aria-label', tr('Đóng','Close')); x.onclick=()=>{ sfx.tap(); openMap(); };
    head.append(el('span','lg-ovt','🧱 '+tr('Bé dựng màn','Build a level')), x);
    bd.style.gridTemplateColumns=bd.style.gridTemplateRows=`repeat(${n},1fr)`;
    const paint=()=>[...bd.children].forEach((c,i)=>{ c.className='lg-ecell'+(walls.has(i)?' wall':''); c.textContent = i===st ? '🐧' : i===gl ? '🐟' : ''; });
    for(let i=0;i<n*n;i++){ const c=el('button','lg-ecell',''); c.onclick=()=>{ sfx.tap();
        if(tool==='wall'){ if(i===st || i===gl) return; walls.has(i) ? walls.delete(i) : walls.add(i); }
        else if(tool==='start'){ walls.delete(i); if(gl===i) gl=-1; st=i; }
        else { walls.delete(i); if(st===i) st=-1; gl=i; }
        paint(); }; bd.appendChild(c); }
    [['wall','🧱',tr('Tường','Wall')],['start','🐧',tr('Bạn chim','Penguin')],['goal','🐟',tr('Con cá','Fish')]].forEach(([id,ic,name])=>{ const b=el('button','lg-tool'+(id===tool?' on':''), ic); b.dataset.t=id; b.setAttribute('aria-label', name);
      b.onclick=()=>{ tool=id; sfx.tap(); say(name); [...tools.children].forEach(k=>k.classList.toggle('on', k===b)); }; tools.appendChild(b); });
    const tell=(t)=>{ msg.textContent=t; animateOnce(msg,'pulse1'); sfx.boing(); say(t); };
    okB.onclick=async()=>{
      if(checking) return;
      if(st<0) return tell(tr('Bé đặt bạn chim vào sân đã nhé!','Place the penguin first!'));
      if(gl<0) return tell(tr('Bé đặt con cá vào sân đã nhé!','Place the fish first!'));
      const L={size:n, walls:[...walls].sort((a,b)=>a-b), start:st, goal:gl, best:0}, mine=ov; checking=true;
      LG.open(); let r=await LG.ask({op:'check', level:L}, 800); checking=false; if(dead || ov!==mine) return;
      if(!r || typeof r.dist!=='number') r=LogicCore.hint(L, st);
      if(!(r.dist>=1)) return tell(tr('Bạn chim chưa trượt tới được chỗ con cá. Bé thêm bớt tường hoặc đổi chỗ nhé!','The penguin cannot reach the fish yet. Change the walls or move something!'));
      L.best=r.dist; const a=lgMine(), id='m'+Date.now().toString(36)+a.length; a.unshift({id, l:lgPack(L), pb:0}); store.set('logicMine', a.slice(0, LG_MINE_MAX));
      sfx.good(); playMine(id); say(tr('Màn của bé đây! Bé chơi thử nhé!','Here is your level! Try it!'));
    };
    ov.append(head, bd, tools, msg, okB); root.appendChild(ov); paint(); say(msg.textContent);
  }
  function end(){
    lv=null; const old=+store.get('logicBest', 0)||0, isBest=total>old; if(isBest) store.set('logicBest', total);
    addStar();
    const line=tr(`Bé được ${total}/${ROUND*3} sao nhỏ!`, `You got ${total}/${ROUND*3} little stars!`) + (isBest && old && recordsOn() ? tr(' Kỷ lục mới!',' New record!') : '');
    Reward.showChest(stage, {again(){ if(dead) return; stage.innerHTML=''; stage.appendChild(root); idx=0; total=0; last=null; [...dots.children].forEach(d=>{ d.className=''; d.textContent=''; }); fit(); load(); }, home: goHome, info: line});
  }
  hintB.onclick=async()=>{
    if(busy || !lv) return; sfx.tap(); const at=pos, cur=lv;
    let h=await LG.ask({op:'hint', level:{size:cur.size, walls:cur.walls, start:cur.start, goal:cur.goal, best:cur.best}, pos:at}, 800);
    if(dead || lv!==cur || pos!==at) return;
    if(!h || !h.dir) h=LogicCore.hint(cur, at);
    if(!h.dir) return;
    clearHint(); arrows[h.dir].classList.add('hint'); Hand.tap(arrows[h.dir], {ms:2600}); say(tr('Bé thử đi hướng này nhé!','Try this way!'));
  };
  resetB.onclick=()=>{ if(busy || !lv) return; sfx.tap(); clearHint(); pos=lv.start; moves=0; putBall(160); showInfo(); };
  // vuốt trên sân
  let sx=0, sy=0, down=false;
  board.addEventListener('pointerdown', e=>{ down=true; sx=e.clientX; sy=e.clientY; });
  board.addEventListener('pointerup', e=>{ if(!down) return; down=false; const dx=e.clientX-sx, dy=e.clientY-sy; if(Math.max(Math.abs(dx),Math.abs(dy))<24) return; go(Math.abs(dx)>Math.abs(dy) ? (dx>0?'R':'L') : (dy>0?'D':'U')); });
  board.addEventListener('pointercancel', ()=>{ down=false; });
  const onKey=e=>{ const d={ArrowUp:'U',ArrowDown:'D',ArrowLeft:'L',ArrowRight:'R'}[e.key]; if(d && root.isConnected){ e.preventDefault(); go(d); } };
  let rt=0; const onResize=()=>{ clearTimeout(rt); rt=setTimeout(()=>{ if(!dead && root.isConnected) fit(); }, 120); };
  window.addEventListener('keydown', onKey); window.addEventListener('resize', onResize);
  stage.__logic={level:()=>lv, pos:()=>pos, moves:()=>moves, index:()=>idx, last:()=>last, go, viaWorker:()=>viaWorker, mode:()=>mode, mapN:()=>mapN, mineId:()=>mineId, openMap, playMap, playMine, openEditor};
  const want=LG.want; LG.want=null;
  fit(); if(!(want && want.mine && playMine(want.mine))) load();
  return ()=>{ dead=true; closeOv(); clearTimeout(rt); window.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize); LG.close(); };
}
GAMES.logic = {ic:'⛸️', vi:'Trượt về đích', en:'Slide home', bg:'#6fa8c9', mascot:false, minLevel:2, start:startLogic};
