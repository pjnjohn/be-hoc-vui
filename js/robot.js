'use strict';
/* =========================================================
   🤖 RÔ-BỐT GIAO HÀNG (cửa Đóng vai, bản 128) – bé điều khiển rô-bốt đi trên lưới để mang quà tới đúng chỗ.
   Tư duy lập trình (mầm non → lớp 3) và hệ toạ độ (lớp 4 → 9).
   - Mầm non ('step'): chạm mũi tên, rô-bốt đi ngay một bước; tới chỗ món quà là xong (2–4 bước).
   - Lớp 1 ('plan'): xếp chuỗi mũi tên trước rồi bấm ▶️ Chạy; vướng cây thì rô-bốt quay về, bé sửa chuỗi.
   - Lớp 2–3 ('loop'): có khối lặp ×2 ×3 (➡️×3 nghĩa là đi sang phải 3 bước); đường dài, ít khối.
   - Lớp 4–5 ('coord'): lưới có cột A–F, hàng 1–6: chạm ô C4 / món quà ở ô nào?
   - Lớp 6–7 ('plane'): mặt phẳng toạ độ có số âm: tới điểm (−2; 1) / món quà ở điểm nào?
   - Lớp 8+ ('trans'): tịnh tiến theo véc-tơ (lớp 9 thêm đối xứng qua trục Ox, Oy): rô-bốt tới điểm nào?
   - Bạn cú 🦉 đồng hành. Sai không phạt: sai 2 lần thì hiện đường đi gợi ý / bàn tay chỉ.
   - Đúng thì bé tự chọn một món trang trí cho hàng rào (giữ lại). 5 lượt mỗi nơi, lưu chỗ làm dở.
   - MG2 (bản 295): ⛄ Xứ tuyết nhặt đủ 2 🎁 rồi mới về 🏠 (thứ tự nào cũng được); 🚀 Trạm vũ trụ có hai cổng 🌀, vào cổng này ra cổng kia.
     Chỉ ở ba kiểu đi theo mũi tên (step, plan, loop); luật nằm trong đề (T.gifts, T.gates) nên ván cũ đang dở vẫn chạy.
   ========================================================= */
const RB_PLACES = [
  {id:'garden', ic:'🥕', vi:'Vườn rau', en:'Veggie garden', goal:'🥕', block:['🌳','🌻']},
  {id:'farm', ic:'🐄', vi:'Nông trại', en:'Farm', goal:'🥚', block:['🐄','🌾']},
  {id:'beach', ic:'🐚', vi:'Bãi biển', en:'Beach', goal:'🐚', block:['🌴','🦀']},
  {id:'snow', ic:'⛄', vi:'Xứ tuyết', en:'Snow land', goal:'🎁', block:['⛄','🌲'], tw:lv=>lv<=3},
  {id:'space', ic:'🚀', vi:'Trạm vũ trụ', en:'Space station', goal:'⭐', block:['🌑','🛸'], tw:lv=>lv<=3}
];
const RB_DECOR = ['🌷','🌼','🍄','🎈','🦋','🐞','🏮','🎀','🌸','🐌','⭐','🍀'];
const RB_N = 5;
const RB_DIR = {U:[0,-1,'⬆️'], D:[0,1,'⬇️'], L:[-1,0,'⬅️'], R:[1,0,'➡️']};
const rbMode = lv => lv===0 ? 'step' : lv===1 ? 'plan' : lv<=3 ? 'loop' : lv<=5 ? 'coord' : lv<=7 ? 'plane' : 'trans';
/* TH3 (bản 332): thứ tự kiểu chơi trong 5 lượt. debug = 🔧 Sửa giúp (một khối lệnh sai), cond = Nếu… thì… */
const RB_MIX = {2:['loop','debug','loop','debug','loop'], 3:['loop','debug','cond','loop','debug'], 4:['coord','cond','debug','coord','cond'], 5:['coord','cond','debug','coord','cond']};
const rbKey = (c,r) => c+','+r;
const rbSame = (a,b) => a[0]===b[0] && a[1]===b[1];
// bước vào ô cổng 🌀 thì ra ở cổng kia
const rbLand = (gates, c) => { const i=gates ? gates.findIndex(g=>rbSame(g,c)) : -1; return i<0 ? c : gates[1-i]; };
const rbTake = (gifts, got, c) => gifts ? gifts.reduce((m,g,i)=>rbSame(g,c) ? m|(1<<i) : m, got) : 0;
// đường ngắn nhất tránh vật cản (BFS), trả về danh sách hướng. X = {gates, gifts, got}: tính cả cổng và quà còn phải nhặt
function rbPath(N, from, to, blocks, X){
  const {gates, gifts, got=0}=X||{}, all=gifts ? (1<<gifts.length)-1 : 0, bl=new Set(blocks.map(([c,r])=>rbKey(c,r))), prev={};
  const key=(c,m)=>rbKey(...c)+'/'+m, m0=rbTake(gifts, got, from), k0=key(from, m0), q=[[from, m0]], seen=new Set([k0]); let end=null;
  while(q.length){ const [p,m]=q.shift(), kp=key(p,m); if(rbSame(p,to) && m===all){ end=kp; break; }
    for(const d of ['R','L','D','U']){ const n=[p[0]+RB_DIR[d][0], p[1]+RB_DIR[d][1]];
      if(n[0]<0||n[1]<0||n[0]>=N||n[1]>=N||bl.has(rbKey(...n))) continue; const l=rbLand(gates, n), m2=rbTake(gifts, m, l), k=key(l, m2);
      if(seen.has(k)) continue; seen.add(k); prev[k]=[kp,d]; q.push([l,m2]); } }
  if(!end) return null;
  const out=[]; let cur=end; while(cur!==k0){ const p=prev[cur]; out.unshift(p[1]); cur=p[0]; } return out;
}
// đề có luật riêng: 2 món quà (Xứ tuyết) hoặc 2 cổng (Trạm vũ trụ – đi qua cổng phải ngắn hơn ít nhất 2 bước)
function rbTwist(m, kind){
  const N = m==='step' ? 4 : m==='plan' ? 5 : 6, [lo,hi] = m==='step' ? [3,6] : m==='plan' ? [4,7] : [6,12];
  for(let g=0; g<3000; g++){
    const cells=[]; for(let i=0;i<40 && cells.length<6;i++){ const c=[randInt(0,N-1), randInt(0,N-1)]; if(!cells.some(x=>rbSame(x,c))) cells.push(c); }
    const [s,t,a,b]=cells, blocks=cells.slice(4, 4+(m==='step' ? randInt(0,1) : randInt(1,2))); if(cells.length<6) continue;
    const X = kind==='gifts' ? {gifts:[a,b]} : {gates:[a,b]}, p=rbPath(N, s, t, blocks, X); if(!p || p.length<lo || p.length>hi || m==='loop' && rbBlocks(p).length>6) continue;
    if(kind==='gates'){ const far=rbPath(N, s, t, blocks.concat([a,b])); if(far && far.length<p.length+2) continue; }
    return Object.assign({m, N, s, t, blocks:blocks.map(x=>[...x, randInt(0,1)]), best:p.length}, X);
  }
  return null;
}
const rbBlocks = path => { const b=[]; path.forEach(d=>{ const l=b[b.length-1]; if(l && l.d===d && l.n<3) l.n++; else b.push({d, n:1}); }); return b; };
const rbPt = (x,y) => `(${x<0?'−'+(-x):x}; ${y<0?'−'+(-y):y})`;
/* chạy thử một chuỗi khối: tới đích chưa, hỏng ở khối nào */
function rbSim(T, prog){
  let p=T.s.slice(); for(let i=0;i<prog.length;i++) for(let j=0;j<prog[i].n;j++){ const D=RB_DIR[prog[i].d]; p=[p[0]+D[0], p[1]+D[1]];
    if(p[0]<0||p[1]<0||p[0]>=T.N||p[1]>=T.N||T.blocks.some(b=>rbSame(b,p))) return {ok:false, at:i}; if(rbSame(p, T.t)) return {ok:true, at:i}; }
  return {ok:false, at:prog.length-1};
}
/* 🔧 Sửa giúp: đúng một khối sai hướng, và chỉ sửa khối đó mới tới đích */
function rbDebug(lv){
  for(let g=0; g<3000; g++){
    const B=rbTask(lv<=1 ? 1 : 2), good=rbBlocks(rbPath(B.N, B.s, B.t, B.blocks)); if(good.length<(lv<=0 ? 2 : 3) || good.length>6) continue;
    const bad=randInt(0, good.length-1), d=pick(['U','D','L','R'].filter(x=>x!==good[bad].d)), prog=good.map((b,i)=>i===bad ? {d, n:b.n} : {...b}); if(rbSim(B, prog).ok) continue;
    let fixes=0; prog.forEach((b,i)=>{ for(const x of ['U','D','L','R']) if(x!==b.d && rbSim(B, prog.map((y,j)=>j===i ? {d:x, n:y.n} : y)).ok) fixes++; }); if(fixes!==1) continue;
    return Object.assign(B, {m:'debug', prog, bad, fix:good[bad].d});
  }
  return {m:'debug', N:5, s:[0,4], t:[2,2], blocks:[], best:4, prog:[{d:'R',n:2},{d:'D',n:2}], bad:1, fix:'U'};
}
/* Nếu… thì…: rô-bốt cứ đi thẳng, gặp 🚩 thì rẽ, gặp mưa nắng thì lấy đúng đồ. Bé chọn phần "thì" của từng luật */
const RB_TURN = 'URDL', rbTurn = (d, w) => RB_TURN[(RB_TURN.indexOf(d)+(w==='R' ? 1 : 3))%4];
const RB_SKY = {earth:[['🌧️','☂️'],['☀️','👒']], space:[['☄️','🛡️'],['☀️','🕶️']]};
function rbCondRun(T, ans){
  let p=T.s.slice(), d=T.dir; const path=[];
  for(let i=0;i<40;i++){ const D=RB_DIR[d]; p=[p[0]+D[0], p[1]+D[1]]; if(p[0]<0||p[1]<0||p[0]>=T.N||p[1]>=T.N) return {ok:false, path, rule:0};
    const it=T.items.find(x=>rbSame(x,p)), r=it ? T.rules.findIndex(x=>x.if===it[2]) : -1; path.push({p, r});
    if(r>0 && ans[r]!==T.rules[r].ok) return {ok:false, path, rule:r}; if(r===0) d=rbTurn(d, ans[0]); if(rbSame(p, T.t)) return {ok:true, path}; }
  return {ok:false, path, rule:0};
}
function rbCond(lv, sid){
  const N=6, SK=RB_SKY[sid==='space' ? 'space' : 'earth'], nf=lv<=3 ? 1 : 2, use=lv<=3 ? [pick(SK)] : SK;
  for(let g=0; g<4000; g++){
    const s=[randInt(0,N-1), randInt(0,N-1)], dir=pick(['U','D','L','R']), w=pick(['L','R']); let p=s.slice(), d=dir, bad=false; const flags=[], mids=[], all=[rbKey(...s)];
    for(let k=0;k<=nf && !bad;k++){ const n=randInt(2, 4); for(let i=1;i<=n;i++){ p=[p[0]+RB_DIR[d][0], p[1]+RB_DIR[d][1]]; if(p[0]<0||p[1]<0||p[0]>=N||p[1]>=N||all.includes(rbKey(...p))){ bad=true; break; } all.push(rbKey(...p)); if(i<n) mids.push(p); else if(k<nf) flags.push(p); } d=rbTurn(d, w); }
    if(bad || mids.length<use.length) continue; const M=shuffle(mids);
    const T={m:'cond', N, s, t:p, dir, blocks:[], best:all.length-1, items:[...flags.map(f=>[...f,'🚩']), ...use.map((u,i)=>[...M[i], u[0]])], rules:[{if:'🚩', opts:['L','R'], ok:w}, ...use.map(u=>({if:u[0], opts:shuffle(SK.map(x=>x[1])), ok:u[1]}))]};
    const A=T.rules.map(r=>r.ok); if(!rbCondRun(T, A).ok || rbCondRun(T, [w==='L' ? 'R' : 'L', ...A.slice(1)]).ok) continue; return T;
  }
  return {m:'cond', N, s:[0,5], t:[3,3], dir:'U', blocks:[], best:5, items:[[0,3,'🚩'],[0,4,SK[0][0]]], rules:[{if:'🚩', opts:['L','R'], ok:'R'},{if:SK[0][0], opts:SK.map(x=>x[1]), ok:SK[0][1]}]};
}
function rbTask(lv, sid, i){
  const mix=i!=null && RB_MIX[lv] && RB_MIX[lv][i%5]; if(mix==='debug') return rbDebug(lv); if(mix==='cond') return rbCond(lv, sid);
  const m=rbMode(lv);
  if((sid==='snow' || sid==='space') && ['step','plan','loop'].includes(m)){ const T=rbTwist(m, sid==='snow' ? 'gifts' : 'gates'); if(T) return T; }
  if(m==='step' || m==='plan' || m==='loop'){
    const N = m==='step' ? 4 : m==='plan' ? 5 : 6;
    for(let g=0; g<400; g++){
      const s=[randInt(0,N-1), randInt(0,N-1)], t=[randInt(0,N-1), randInt(0,N-1)], dist=Math.abs(s[0]-t[0])+Math.abs(s[1]-t[1]);
      if(m==='step' && (dist<2 || dist>4)) continue;
      if(m==='plan' && (dist<3 || dist>6)) continue;
      if(m==='loop' && (dist<6 || s[0]===t[0] || s[1]===t[1])) continue;
      const nb = m==='step' ? randInt(0,1) : m==='plan' ? randInt(1,3) : randInt(2,4), blocks=[];
      for(let i=0;i<nb*6 && blocks.length<nb;i++){ const b=[randInt(0,N-1), randInt(0,N-1)]; if(rbKey(...b)===rbKey(...s) || rbKey(...b)===rbKey(...t) || blocks.some(x=>rbKey(...x)===rbKey(...b))) continue; blocks.push(b); }
      const p=rbPath(N, s, t, blocks); if(!p) continue;
      if(m==='plan' && p.length>7) continue;
      if(m==='loop' && (p.length>dist || rbBlocks(p).length>5)) continue;
      return {m, N, s, t, blocks:blocks.map(b=>[...b, randInt(0,1)]), best:p.length};
    }
    return {m, N, s:[0,N-1], t:[N-1,0], blocks:[], best:2*(N-1)};
  }
  if(m==='coord'){ const N=6, t=[randInt(0,N-1), randInt(0,N-1)]; let s; do { s=[randInt(0,N-1), randInt(0,N-1)]; } while(rbKey(...s)===rbKey(...t));
    return {m, N, s, t, ask: Math.random()<.5 ? 'go' : 'name', blocks:[]}; }
  const N=7, O=3, P=()=>[randInt(-3,3), randInt(-3,3)];
  if(m==='plane'){ let t; do { t=P(); } while(t[0]===0 || t[1]===0 || (lv===6 && Math.random()<.3 && t[0]>0 && t[1]>0));
    let s; do { s=P(); } while(s[0]===t[0] && s[1]===t[1]);
    return {m, N, O, sp:s, tp:t, ask: Math.random()<.5 ? 'go' : 'name', blocks:[]}; }
  for(let g=0; g<200; g++){
    const s=P(), kind = lv>=9 && Math.random()<.5 ? pick(['ox','oy']) : 'vec';
    if(kind==='vec'){ const v=[randInt(-3,3), randInt(-3,3)]; if(!v[0] && !v[1]) continue; const t=[s[0]+v[0], s[1]+v[1]]; if(Math.abs(t[0])>3 || Math.abs(t[1])>3) continue; return {m, N, O, sp:s, tp:t, kind, v, blocks:[]}; }
    if((kind==='ox' && !s[1]) || (kind==='oy' && !s[0])) continue;
    return {m, N, O, sp:s, tp: kind==='ox' ? [s[0], -s[1]] : [-s[0], s[1]], kind, blocks:[]};
  }
  return {m, N, O, sp:[1,1], tp:[2,-1], kind:'vec', v:[1,-2], blocks:[]};
}
function startRobot(stage){
  return Mini.run(stage, 'robot', RB_PLACES, ctx=>{
    const st=ctx.sc, lv=Mini.lv('robot');
    const root=el('div','mg rb'), wrap=el('div','mg-wrap'), board=el('div',`mg-board rb-board rb-s-${st.id}`);
    root.append(Mini.head(ctx, `${st.ic} ${tr(st.vi, st.en)}`), wrap); wrap.appendChild(board); stage.appendChild(root);
    const scene=el('div','rb-scene'), field=el('div','rb-field'), grid=el('div','rb-grid'), fence=el('div','rb-fence');
    field.appendChild(grid); scene.append(field, fence);
    const side=el('div','rb-side'), pal=el('div','rb-pal','<span class="rb-buddy">🦉</span>'), bubble=el('div','rb-bubble'), queue=el('div','rb-queue'), card=el('div','rb-card'), prog=el('div','rb-prog'), pad=el('div','rb-pad'), area=el('div','rb-area'), msg=el('div','rb-msg');
    const top=el('div','rb-top'); top.appendChild(queue); pal.appendChild(bubble); side.append(top, pal, card, prog, pad, area, msg); board.append(scene, side);
    ctx.off.push(Mini.fitStretch(wrap, board, {onFit:(w,h)=>{ const tall=h>w;   // bố cục 2026-12-14: bảng giãn theo màn
      const sw = tall ? w*.92 : w*.59, sh = tall ? h*.5 : h*.92, g=Math.min(sw*.86, sh*.8);
      field.style.width=g+'px'; field.style.height=g+'px'; field.style.setProperty('--g', g+'px'); }}));
    const pr=ctx.prog||{};
    let dbg=!!Mini.get('rb_dbg', false); const mk=i=>dbg ? rbDebug(lv) : rbTask(lv, st.id, i);
    let tasks=pr.tasks || Array.from({length:RB_N}, (_,i)=>mk(i)), k=Math.max(0,(pr.step||1)-1);
    let decor=Mini.get('rb_'+st.id, []) || [];
    const save=()=>ctx.save({step:k+1, tasks});
    /* 🔧 đổi sang Sửa giúp ở lớp nào cũng được, các lượt còn lại đổi theo */
    const bDbg=el('button','rb-dbg','🔧'); bDbg.setAttribute('aria-label', tr('Sửa giúp rô-bốt','Fix the robot')); const setDbg=()=>{ bDbg.classList.toggle('on', dbg); bDbg.setAttribute('aria-pressed', dbg); }; setDbg();
    bDbg.onclick=()=>{ if(busy || phase!=='play') return; sfx.tap(); dbg=!dbg; Mini.set('rb_dbg', dbg); setDbg(); for(let i=k;i<RB_N;i++) tasks[i]=mk(i); start(); }; top.appendChild(bDbg);
    let sel=-1, ans=[];
    let T, miss=0, busy=false, phase='play', pos=[0,0], code=[], robot=null, goal=null, gen=0, got=0, gifts=[];
    const X=()=>({gates:T.gates, gifts:T.gifts, got}), goalIc=()=>T.gifts ? '🏠' : st.goal;
    const buddy=(vi,en,speak=true)=>{ bubble.textContent=tr(vi,en); animateOnce(bubble,'mg-pop'); if(speak && !Grown.on()) say(tr(vi,en)); };
    // toạ độ ô ↔ điểm (mặt phẳng toạ độ: gốc ở ô giữa)
    const toCell = p => T.O!=null ? [p[0]+T.O, T.O-p[1]] : p;
    const colName = c => 'ABCDEFGH'[c], rowName = r => T.N-r, cellName = ([c,r]) => colName(c)+rowName(r);
    function drawFence(){ fence.innerHTML=''; decor.slice(-10).forEach((d,i)=>{ const e=el('span','rb-dec', d.e); e.style.left=d.x+'%'; e.style.animationDelay=(-i*0.5)+'s'; fence.appendChild(e); }); }
    function place(e, [c,r]){ e.style.left=((c+.5)/T.N*100)+'%'; e.style.top=((r+.5)/T.N*100)+'%'; }
    function build(){
      grid.innerHTML=''; field.className='rb-field rb-'+T.m; grid.style.setProperty('--n', T.N); field.style.setProperty('--n', T.N);
      for(let r=0;r<T.N;r++) for(let c=0;c<T.N;c++){ const b=el('button','rb-cell'); b.dataset.c=c; b.dataset.r=r; b.style.left=(c/T.N*100)+'%'; b.style.top=(r/T.N*100)+'%'; b.onclick=()=>tapCell(c,r,b); grid.appendChild(b); }
      if(T.m==='coord'){ for(let i=0;i<T.N;i++){ const a=el('span','rb-lab col', colName(i)); a.style.left=((i+.5)/T.N*100)+'%'; grid.appendChild(a); const b=el('span','rb-lab row', String(T.N-i)); b.style.top=((i+.5)/T.N*100)+'%'; grid.appendChild(b); } }
      if(T.O!=null){ const ax=el('div','rb-axis x'), ay=el('div','rb-axis y'); ax.style.top=((T.O+.5)/T.N*100)+'%'; ay.style.left=((T.O+.5)/T.N*100)+'%'; grid.append(ax, ay);
        for(let i=-T.O;i<=T.O;i++){ if(!i) continue; const a=el('span','rb-tick', i<0?'−'+(-i):String(i)); place(a, toCell([i,0])); a.classList.add('tx'); grid.appendChild(a); const b=el('span','rb-tick', i<0?'−'+(-i):String(i)); place(b, toCell([0,i])); b.classList.add('ty'); grid.appendChild(b); }
        const o=el('span','rb-tick', 'O'); place(o, toCell([0,0])); o.classList.add('to'); grid.appendChild(o);
        grid.appendChild(Object.assign(el('span','rb-axlab ax','x'))); grid.appendChild(el('span','rb-axlab ay','y')); }
      T.blocks.forEach(([c,r,i])=>{ const e=el('span','rb-block', st.block[i||0]); place(e,[c,r]); grid.appendChild(e); });
      (T.items||[]).forEach(([c,r,ic])=>{ const e=el('span','rb-block', ic); place(e,[c,r]); grid.appendChild(e); });
      (T.gates||[]).forEach(c=>{ const e=el('span','rb-block rb-gate','🌀'); place(e,c); grid.appendChild(e); });
      gifts=(T.gifts||[]).map(c=>{ const e=el('span','rb-goal rb-gift','🎁'); place(e,c); grid.appendChild(e); return e; });
      const tc = T.t || toCell(T.tp), sc = T.s || toCell(T.sp);
      goal=el('span','rb-goal', goalIc()); place(goal, tc); grid.appendChild(goal);
      if(T.m==='coord' && T.ask==='go' || T.m==='plane' && T.ask==='go' || T.m==='trans') goal.classList.add('hidden');
      robot=el('span','rb-bot','🤖'); grid.appendChild(robot); pos=sc.slice(); place(robot, pos);
    }
    function start(){
      T=tasks[k]; miss=0; busy=false; phase='play'; code=[]; got=0; gen++; Hand.clear(); msg.textContent=''; area.innerHTML=''; pad.innerHTML=''; prog.innerHTML=''; prog.style.display='none';
      queue.innerHTML=''; tasks.forEach((_,i)=>queue.appendChild(el('span', i<k?'done':i===k?'cur':'', i<k?'✅':'📦')));
      drawFence(); build(); save();
      const m=T.m, G=goalIc(); board.classList.toggle('m-cond', m==='cond');
      const newQ = T.gifts ? tr('Nhặt đủ 2 🎁 rồi về 🏠','Pick up both 🎁, then go 🏠') : T.gates ? tr(`Tới ${G}. Vào 🌀 này, ra 🌀 kia`, `Reach ${G}. In one 🌀, out the other`) : '';
      const newSay = T.gifts ? ['Nhặt đủ hai món quà rồi về nhà nhé!','Pick up both gifts, then go home!'] : T.gates ? ['Vào cổng này là ra cổng kia đó!','Go in one gate, come out the other!'] : null;   // CHỜ DUYỆT
      /* TH3 – lời CHỜ DUYỆT */
      if(m==='debug'){ prog.style.display=''; code=T.prog.map(b=>({...b})); sel=-1; card.innerHTML=`<div class="rb-q">🔧 ${tr(`Có một khối sai. Sửa để rô-bốt tới ${G}`, `One block is wrong. Fix it to reach ${G}`)}</div>`;
        buddy('Bấm ▶️ xem rô-bốt đi lệch ở đâu, rồi chạm khối sai để đổi nhé!','Press ▶️ to see where it goes wrong, then tap that block to change it!'); arrows(true); drawProg(); return; }
      if(m==='cond'){ ans=T.rules.map(()=>null); card.innerHTML=`<div class="rb-q">${tr(`Rô-bốt cứ đi thẳng ${RB_DIR[T.dir][2]} tới ${G}`, `The robot keeps going ${RB_DIR[T.dir][2]} to ${G}`)}</div>`; buddy('Nếu gặp hình này thì rô-bốt làm gì? Bé chọn rồi bấm ▶️ nhé!','If the robot meets this, then what? Choose, then press ▶️!'); rules(); return; }
      if(m==='step'){ card.innerHTML=`<div class="rb-q">${newQ || tr(`Đưa rô-bốt tới ${G}`, `Take the robot to ${G}`)}</div>`; buddy(...(newSay || ['Bé chạm mũi tên để rô-bốt đi nhé!','Tap the arrows to move the robot!'])); arrows(false); return; }
      if(m==='plan' || m==='loop'){ prog.style.display='';
        card.innerHTML=`<div class="rb-q">${newQ || tr(`Xếp mũi tên rồi bấm ▶️ để rô-bốt tới ${G}`, `Line up arrows, then press ▶️ to reach ${G}`)}</div>`;
        if(newSay) buddy(...newSay); else buddy(m==='loop' ? 'Dùng ×2, ×3 để đi nhiều bước bằng một khối nhé!' : 'Bé xếp đường đi trước, rồi cho rô-bốt chạy!', m==='loop' ? 'Use ×2, ×3 to repeat a step!' : 'Plan the path, then run it!'); arrows(true); drawProg(); return; }
      if(m==='coord'){
        if(T.ask==='go'){ card.innerHTML=`<div class="rb-q">${tr('Giao quà tới ô','Deliver to square')}</div><div class="rb-eq">${cellName(T.t)}</div>`; buddy('Tìm cột trước (chữ), rồi tới hàng (số). Bé chạm vào ô đó nhé!','Find the column letter, then the row number. Tap it!'); return; }
        card.innerHTML=`<div class="rb-q">${tr(`${G} ở ô nào?`, `Which square is ${G} on?`)}</div>`; buddy('Nhìn chữ ở dưới và số bên trái nhé!','Look at the letter below and the number on the left!');
        const w=cellName(T.t), [c,r]=T.t; options(w, [colName(T.N-1-r)+String(c+1), colName((c+1)%T.N)+rowName(r), colName(c)+rowName((r+1)%T.N), colName((c+T.N-1)%T.N)+rowName(r)]); return; }
      if(m==='plane'){
        if(T.ask==='go'){ card.innerHTML=`<div class="rb-q">${tr('Đưa rô-bốt tới điểm','Move the robot to point')}</div><div class="rb-eq">${rbPt(...T.tp)}</div>`; buddy('Số đầu là x (sang trái, phải), số sau là y (lên, xuống).','First number is x (left/right), second is y (up/down).'); return; }
        card.innerHTML=`<div class="rb-q">${tr(`${G} ở điểm nào?`, `Which point is ${G} at?`)}</div>`; buddy('Đọc x trước, y sau nhé!','Read x first, then y!');
        const [x,y]=T.tp; options(rbPt(x,y), [rbPt(y,x), rbPt(-x,y), rbPt(x,-y), rbPt(-x,-y)]); return; }
      const v=T.v;
      card.innerHTML = T.kind==='vec' ? `<div class="rb-q">${tr(`Rô-bốt ở ${rbPt(...T.sp)}, đi theo véc-tơ`, `Robot at ${rbPt(...T.sp)} moves by vector`)}</div><div class="rb-eq">(${v[0]<0?'−'+(-v[0]):v[0]}; ${v[1]<0?'−'+(-v[1]):v[1]})</div>`
        : `<div class="rb-q">${tr(`Rô-bốt ở ${rbPt(...T.sp)}. Điểm đối xứng qua trục`, `Robot at ${rbPt(...T.sp)}. Reflect over axis`)}</div><div class="rb-eq">${T.kind==='ox'?'Ox':'Oy'}</div>`;
      buddy(T.kind==='vec' ? 'Cộng x với x, y với y. Bé chạm điểm rô-bốt tới nhé!' : T.kind==='ox' ? 'Qua trục Ox: giữ x, đổi dấu y.' : 'Qua trục Oy: đổi dấu x, giữ y.', T.kind==='vec' ? 'Add x to x and y to y. Tap where it lands!' : T.kind==='ox' ? 'Over Ox: keep x, flip y.' : 'Over Oy: flip x, keep y.');
    }
    // nút mũi tên (mầm non đi ngay; lớp 1–3 xếp vào chuỗi)
    function arrows(plan){
      const row=el('div','rb-arrows'); ['U','L','D','R'].forEach(d=>{ const b=el('button','rb-key k'+d, RB_DIR[d][2]); b.dataset.d=d; b.onclick=()=>T.m==='debug' ? setBlk(d) : plan ? addCode(d) : stepGo(d); row.appendChild(b); }); pad.appendChild(row);
      if(!plan) return;
      if(T.m==='debug'){ const run=el('button','rb-key run','▶️'); run.onclick=runCode; const r2=el('div','rb-arrows ctl'); r2.appendChild(run); pad.appendChild(r2); return; }
      const row2=el('div','rb-arrows ctl');
      if(T.m==='loop') [2,3].forEach(n=>{ const b=el('button','rb-key rep', '×'+n); b.dataset.rep=n; b.onclick=()=>{ if(busy || !code.length) return; code[code.length-1].n=n; sfx.tap(); drawProg(); }; row2.appendChild(b); });
      const del=el('button','rb-key del','⌫'); del.onclick=()=>{ if(busy) return; code.pop(); sfx.tap(); drawProg(); };
      const run=el('button','rb-key run','▶️'); run.onclick=runCode;
      row2.append(del, run); pad.appendChild(row2);
    }
    function addCode(d){ if(busy || code.length>=8) return; sfx.tap(); code.push({d, n:1}); drawProg(); }
    function drawProg(){ prog.innerHTML=''; if(!code.length){ prog.appendChild(el('span','rb-empty', tr('Chuỗi lệnh trống','No steps yet'))); return; }
      code.forEach((b,i)=>{ const fix=T.m==='debug', e=el(fix ? 'button' : 'span','rb-blk'+(fix ? ' fix'+(i===sel ? ' sel' : '') : ''), RB_DIR[b.d][2]+(b.n>1?`<b>×${b.n}</b>`:'')); if(fix) e.onclick=()=>{ if(busy || phase!=='play') return; sfx.tap(); sel=i; drawProg(); buddy('Giờ bé chạm mũi tên đúng nhé!','Now tap the right arrow!', false); }; prog.appendChild(e); }); }
    const litBlk = i => prog.querySelectorAll('.rb-blk').forEach((e,j)=>e.classList.toggle('run', j===i));   // khối đang chạy sáng lên
    function setBlk(d){ if(busy) return; sfx.tap(); if(sel<0){ buddy('Bé chạm vào khối cần sửa trước nhé!','Tap the block you want to change first!'); prog.querySelectorAll('.rb-blk').forEach(e=>animateOnce(e,'mg-pop')); return; } code[sel].d=d; drawProg(); }
    /* bảng luật Nếu… thì… */
    function rules(){
      const L={L:'⬅️ '+tr('trái','left'), R:'➡️ '+tr('phải','right')};
      T.rules.forEach((r,i)=>{ const row=el('div','rb-rule', `<b>${tr('Nếu','If')} ${r.if} ${i ? tr('thì','then') : tr('thì rẽ','turn')}</b>`); row.dataset.i=i;
        r.opts.forEach(o=>{ const b=el('button','rb-opt rb-then', L[o]||o); b.dataset.v=o; b.onclick=()=>{ if(busy || phase!=='play') return; sfx.tap(); ans[i]=o; row.querySelectorAll('.rb-then').forEach(x=>{ x.classList.toggle('sel', x===b); x.classList.remove('fe-hint'); x.setAttribute('aria-pressed', x===b); }); }; row.appendChild(b); }); area.appendChild(row); });
      const run=el('button','rb-key run','▶️'), r2=el('div','rb-arrows ctl'); run.onclick=runCond; r2.appendChild(run); pad.appendChild(r2);
    }
    function runCond(){
      if(busy) return; if(ans.some(a=>!a)){ sfx.tap(); buddy('Bé chọn đủ các luật "thì" nhé!','Pick a "then" for every rule!'); return; }
      busy=true; Hand.clear(); const my=gen, R=rbCondRun(T, ans); let i=0;
      const lit=r=>area.querySelectorAll('.rb-rule').forEach(e=>e.classList.toggle('run', +e.dataset.i===r));
      const tick=()=>{ if(my!==gen) return;
        if(i>=R.path.length){ lit(-1); if(R.ok){ busy=false; msg.textContent=tr('Nếu… thì… đúng rồi!','If… then… it works!'); won(); return; }
          animateOnce(robot,'mg-no'); const r=R.rule; if(r===0) fail('Ối, rẽ lệch đường rồi! Mình đổi hướng rẽ nhé.','Oops, wrong turn! Try the other way.'); else fail(`Gặp ${T.rules[r].if} thì cần đồ khác. Mình chọn lại nhé!`, `${T.rules[r].if} needs something else. Choose again!`);
          later(()=>{ if(my!==gen) return; robot.textContent='🤖'; if(miss>=2){ const b=area.querySelector(`.rb-rule[data-i="${r}"] [data-v="${T.rules[r].ok}"]`); if(b){ b.classList.add('fe-hint'); Hand.tap(b, {ms:2000}); } } }, 950); return; }
        const x=R.path[i++]; pos=x.p.slice(); place(robot, pos); sfx.tap(); lit(x.r); robot.textContent='🤖'; if(x.r>0) robot.appendChild(el('i','rb-umb', ans[x.r])); later(tick, x.r>=0 ? 620 : 360); };
      later(tick, 200);
    }
    const blocked = ([c,r]) => c<0||r<0||c>=T.N||r>=T.N || T.blocks.some(b=>b[0]===c && b[1]===r);
    const atGoal = () => rbSame(pos, T.t) && (!T.gifts || got===(1<<T.gifts.length)-1);
    const paintGifts = () => gifts.forEach((e,i)=>e.classList.toggle('gone', !!(got>>i&1)));
    // đi vào một ô: qua cổng thì hiện ra ở cổng kia, có quà thì nhặt
    function enter(c){
      place(robot, c); const land=rbLand(T.gates, c); pos=land.slice();
      if(land!==c){ const my=gen; later(()=>{ if(my!==gen) return; robot.classList.add('warp'); place(robot, pos); void robot.offsetWidth; robot.classList.remove('warp'); burstAt(robot, 4); }, 190); }
      const g2=rbTake(T.gifts, got, pos); if(g2!==got){ got=g2; paintGifts(); sfx.pop(); } else sfx.tap();
    }
    function stepGo(d){
      if(busy) return; const [dc,dr]=RB_DIR[d], nx=[pos[0]+dc, pos[1]+dr];
      if(blocked(nx)){ sfx.tap(); animateOnce(robot,'mg-no'); miss++; buddy('Ối, đường này không đi được. Thử hướng khác nhé!','Oops, can\'t go that way. Try another!'); if(miss>=2) showHint(); return; }
      enter(nx); Hand.clear(); clearHint();
      if(atGoal()){ msg.textContent=`🤖 → ${goalIc()}`; won(); }
      else if(T.gifts && rbSame(pos, T.t)) buddy('Còn quà chưa nhặt kìa!','There is still a gift to pick up!');
      else if(miss>=2) showHint();
    }
    function runCode(){
      if(busy || !code.length) return; busy=true; Hand.clear(); clearHint(); const my=gen;
      const steps=[], own=[]; code.forEach((b,j)=>{ for(let i=0;i<b.n;i++){ steps.push(b.d); own.push(j); } });
      let i=0; sel=-1; prog.querySelectorAll('.sel').forEach(e=>e.classList.remove('sel'));
      const tick=()=>{ if(my!==gen) return;
        if(atGoal()){ busy=false; msg.textContent=`${code.length} ${tr('khối lệnh','blocks')} · ${steps.length} ${tr('bước','steps')}`; won(); return; }
        if(i>=steps.length && T.gifts && rbSame(pos, T.t)){ fail('Tới nhà rồi, mà còn quà chưa nhặt kìa!','Home! But a gift is still out there!'); return; }
        if(i>=steps.length){ fail(tr('Chưa tới nơi, bé thêm bước nữa nhé!','Not there yet, add more steps!'), 'Not there yet, add more steps!'); return; }
        litBlk(own[i]); const d=steps[i++], [dc,dr]=RB_DIR[d], nx=[pos[0]+dc, pos[1]+dr];
        if(blocked(nx)){ animateOnce(robot,'mg-no'); fail('Ối, vướng rồi! Bé sửa chuỗi lệnh nhé.','Oops, bumped! Fix the steps.'); return; }
        enter(nx); later(tick, T.gates ? 480 : 360); };
      later(tick, 200);
    }
    function fail(vi,en){
      sfx.tap(); miss++; if(T.m==='debug'){ vi='Rô-bốt đi lệch rồi! Khối nào sai nhỉ?'; en='It went off track! Which block is wrong?'; } buddy(vi,en); const my=gen;
      later(()=>{ if(my!==gen) return; pos=T.s.slice(); got=0; paintGifts(); place(robot,pos); busy=false; litBlk(-1); if(miss>=2) showHint(); }, 900);
    }
    function showHint(){
      if(T.m==='cond') return;
      if(T.m==='debug'){ clearHint(); code=T.prog.map(b=>({...b})); sel=-1; drawProg(); let c=T.s.slice(); code.slice(0, T.bad).forEach(b=>{ for(let j=0;j<b.n;j++) c=[c[0]+RB_DIR[b.d][0], c[1]+RB_DIR[b.d][1]]; });   // chỗ rô-bốt bắt đầu đi lệch
        const e=el('span','rb-dot off'); place(e, c); grid.appendChild(e); const b=prog.children[T.bad]; b.classList.add('fe-hint'); Hand.tap(b, {ms:2000}); buddy('Rô-bốt bắt đầu đi lệch ở chấm vàng. Bé sửa khối đang sáng nhé!','It goes wrong at the yellow dot. Fix the glowing block!'); return; }
      clearHint(); const p=rbPath(T.N, pos, T.t, T.blocks, X()); if(!p) return; let c=pos.slice();
      p.forEach(d=>{ c=[c[0]+RB_DIR[d][0], c[1]+RB_DIR[d][1]]; const e=el('span','rb-dot'); place(e,c); grid.appendChild(e); c=rbLand(T.gates, c); });
      if(T.m==='step'){ const b=pad.querySelector(`.rb-key[data-d="${p[0]}"]`); if(b) Hand.tap(b, {ms:2000}); }
      else { code=[]; drawProg(); const b=pad.querySelector(`.rb-key[data-d="${p[0]}"]`); if(b) Hand.tap(b, {ms:2000}); }
    }
    function clearHint(){ grid.querySelectorAll('.rb-dot').forEach(e=>e.remove()); }
    // MK1: ô nháy, rô-bốt ngó về phía đó, mũi tên cùng hướng sáng lên
    function look(c,r,b){
      const dc=c-pos[0], dr=r-pos[1], d=!dc && !dr ? '' : Math.abs(dc)>=Math.abs(dr) ? (dc>0?'R':'L') : (dr>0?'D':'U');
      sfx.tap(); animateOnce(b,'tapped'); robot.style.setProperty('--lx', d ? RB_DIR[d][0] : 0); robot.style.setProperty('--ly', d ? RB_DIR[d][1] : -1); animateOnce(robot,'look');
      const key=d && pad.querySelector(`.rb-key[data-d="${d}"]`); if(key) animateOnce(key,'lit');
    }
    // lớp 4+: chạm ô
    function tapCell(c,r,b){
      if(busy || phase!=='play') return;
      if(!T.ask && T.m!=='trans' || T.ask && T.ask!=='go'){ look(c, r, b); return; }   // MK1: chạm ô nào cũng có đáp
      if(!(T.m==='coord' && T.ask==='go' || T.m==='plane' && T.ask==='go' || T.m==='trans')) return;
      const tc = T.t || toCell(T.tp);
      if(c===tc[0] && r===tc[1]){ b.classList.add('right'); Hand.clear(); walkTo(tc, ()=>{ goal.classList.remove('hidden'); msg.textContent = T.m==='coord' ? cellName(tc) : rbPt(...T.tp); won(); }); return; }
      miss++; sfx.tap(); animateOnce(b,'mg-no'); buddy(...hintText(c,r));
      if(miss>=2){ const ok=grid.querySelector(`.rb-cell[data-c="${tc[0]}"][data-r="${tc[1]}"]`); ok.classList.add('fe-hint'); Hand.tap(ok, {ms:2000}); }
    }
    function hintText(c,r){
      if(T.m==='coord') return [`Ô bé chạm là ${cellName([c,r])}. Mình cần ô ${cellName(T.t)}.`, `You tapped ${cellName([c,r])}. We need ${cellName(T.t)}.`];
      const x=c-T.O, y=T.O-r;
      if(T.m==='plane') return [`Điểm bé chạm là ${rbPt(x,y)}. Mình cần ${rbPt(...T.tp)}: x trước, y sau.`, `You tapped ${rbPt(x,y)}. We need ${rbPt(...T.tp)}: x first.`];
      if(T.kind==='vec') return [`x: ${T.sp[0]} + (${T.v[0]}) = ${T.tp[0]}, y: ${T.sp[1]} + (${T.v[1]}) = ${T.tp[1]}.`, `x: ${T.sp[0]} + (${T.v[0]}), y: ${T.sp[1]} + (${T.v[1]}).`];
      return T.kind==='ox' ? ['Giữ nguyên x, đổi dấu y nhé.','Keep x, change the sign of y.'] : ['Đổi dấu x, giữ nguyên y nhé.','Change the sign of x, keep y.'];
    }
    function walkTo(tc, done){
      busy=true; const p=rbPath(T.N, pos, tc, T.blocks) || []; let i=0; const my=gen;
      const tick=()=>{ if(my!==gen) return; if(i>=p.length){ busy=false; done(); return; } const [dc,dr]=RB_DIR[p[i++]]; pos=[pos[0]+dc, pos[1]+dr]; place(robot,pos); later(tick, 220); };
      tick();
    }
    function options(want, cands){
      const row=el('div','rb-opts'); area.appendChild(row); miss=0;
      const opts=[want]; cands.forEach(v=>{ if(opts.length<3 && v!==want && !opts.includes(v)) opts.push(v); });
      shuffle(opts).forEach(v=>{ const b=el('button','rb-opt', v); b.dataset.v=v; row.appendChild(b);
        b.onclick=()=>{ if(busy) return; if(v===want){ b.classList.add('right'); Hand.clear(); const tc=T.t || toCell(T.tp); walkTo(tc, ()=>{ msg.textContent=v; won(); }); return; }
          miss++; sfx.tap(); animateOnce(b,'mg-no'); buddy(...(T.m==='coord' ? ['Chữ là cột ở dưới, số là hàng bên trái.','Letter = column below, number = row on the left.'] : ['Đi theo trục x trước, rồi theo trục y.','Go along x first, then y.']));
          if(miss>=2){ const ok=row.querySelector(`.rb-opt[data-v="${want}"]`); ok.classList.add('fe-hint'); Hand.tap(ok, {ms:2000}); } }; });
    }
    function won(){
      busy=true; phase='won'; clearHint(); goal.classList.remove('hidden'); goal.classList.add('got'); robot.classList.add('happy'); burstAt(robot, 10);
      say(LANG==='en' ? ['Delivered! Pick a decoration for the fence!'] : ['Giao hàng xong! Bé chọn một món trang trí cho hàng rào nhé!']);
      later(()=>{ busy=false; phase='decor'; pad.innerHTML=''; area.innerHTML=''; prog.style.display='none'; const row=el('div','rb-opts rb-decs'); area.appendChild(row);
        shuffle(RB_DECOR.slice()).slice(0,3).forEach(d=>{ const b=el('button','rb-opt rb-decopt', d); b.dataset.d=d; b.onclick=()=>placeDecor(d); row.appendChild(b); });
        buddy('Bé thích món nào?','Which one do you like?', false); }, 1000);
    }
    function placeDecor(d){
      if(busy || phase!=='decor') return; busy=true; Hand.clear();
      decor.push({e:d, x:Math.round(3+Math.random()*88)}); decor=decor.slice(-10); Mini.set('rb_'+st.id, decor); drawFence();
      const last=fence.lastChild; if(last){ last.classList.add('new'); burstAt(last, 6); } sfx.win && sfx.win();
      k++; save();
      later(()=>{ if(k>=RB_N){ ctx.done(tr('Rô-bốt giao hết quà rồi! Cảm ơn bé!','All delivered! Thank you!')); return; } start(); }, 1300);
    }
    ctx.off.push(()=>{ gen++; });
    start();
    // kiểm thử: đi theo đường ngắn nhất
    stage.__auto=()=>{ if(busy) return;
      if(phase==='decor'){ const b=area.querySelector('.rb-decopt'); b && b.click(); return; }
      if(phase!=='play') return;
      if(T.m==='step'){ const p=rbPath(T.N, pos, T.t, T.blocks, X()); if(p && p.length) stepGo(p[0]); return; }
      if(T.m==='plan' || T.m==='loop'){ code=rbBlocks(rbPath(T.N, T.s, T.t, T.blocks, {gates:T.gates, gifts:T.gifts})); pos=T.s.slice(); drawProg(); runCode(); return; }
      if(T.m==='debug'){ prog.children[T.bad].click(); setBlk(T.fix); runCode(); return; }
      if(T.m==='cond'){ T.rules.forEach((r,i)=>area.querySelector(`.rb-rule[data-i="${i}"] [data-v="${r.ok}"]`).click()); runCond(); return; }
      const o=area.querySelector('.rb-opt'); if(o){ const want=T.m==='coord' ? cellName(T.t) : rbPt(...T.tp); const b=area.querySelector(`.rb-opt[data-v="${want}"]`); b && b.click(); return; }
      const tc=T.t || toCell(T.tp); tapCell(tc[0], tc[1], grid.querySelector(`.rb-cell[data-c="${tc[0]}"][data-r="${tc[1]}"]`)); };
    stage.__rb=()=>({k, phase, busy, got, pos:pos.slice(), code:code.length, miss, decor:decor.length, dots:grid.querySelectorAll('.rb-dot').length, task:JSON.parse(JSON.stringify(T))});
  });
}
GAMES.robot = {ic:'🤖', vi:'Rô-bốt giao hàng', en:'Delivery robot', bg:'#b8cfe0', start:startRobot, mascot:false};
