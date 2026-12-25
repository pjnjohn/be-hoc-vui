'use strict';
/* =========================================================
   🧱 THỢ LÁT GẠCH (cửa Đóng vai, bản 123) – bé làm thợ lát nền nhà: chạm để đặt gạch kín căn phòng rồi trả lời câu hỏi.
   - Mầm non ('lay'): phòng nhỏ 3–6 ô, chạm từng ô đặt gạch, gấu đếm theo từng viên.
   - Lớp 1 ('count'): phòng chữ nhật hay chữ L tới 10 ô, lát xong hỏi "bé đã lát mấy viên?".
   - Lớp 2 ('mul'): phòng r hàng × c cột, chạm một ô là lát cả hàng; hỏi "r hàng, mỗi hàng c viên: r × c = ?".
   - Lớp 3 ('cm'): mỗi viên 1 cm², cạnh ghi cm; lát xong hỏi diện tích (cm²) rồi chu vi (cm).
   - Lớp 4 ('m'): cạnh ghi m, hỏi diện tích m² trước (đúng thì gạch tự lát kín) rồi chu vi.
   - Lớp 5 ('tile'): gạch 50 cm × 50 cm (1 m² cần 4 viên): hỏi diện tích rồi số viên gạch.
   - Lớp 6–7 ('L'): phòng chữ L = hình lớn bỏ góc nhỏ; hỏi diện tích; lớp 7 hỏi thêm tiền gạch (giá mỗi m²).
   - Lớp 8+ ('pyth'): phòng chữ nhật, hỏi diện tích rồi đường chéo (định lý Pythagore, bộ 3-4-5, 6-8-10).
   - Sai không phạt: gấu nhắc cách tính (nhầm chu vi với diện tích thì nói rõ); sai 2 lần bàn tay chỉ.
   - Mỗi nhà 4 phòng; chơi tự do theo Mini.run, lưu chỗ làm dở.
   ========================================================= */
const TL_HOUSES = [
  {id:'bath', ic:'🛁', vi:'Phòng tắm', en:'Bathroom', tile:'#9ad0ec', tile2:'#c9e8f7', deco:'🛁🧴'},
  {id:'kitchen', ic:'🍳', vi:'Nhà bếp', en:'Kitchen', tile:'#f4b183', tile2:'#f9d5b8', deco:'🍳🥄'},
  {id:'bed', ic:'🛏️', vi:'Phòng ngủ', en:'Bedroom', tile:'#c5a3e0', tile2:'#e3d2f2', deco:'🛏️🧸'},
  {id:'path', ic:'🌷', vi:'Lối đi trong vườn', en:'Garden path', tile:'#b7b0a3', tile2:'#d8d3c8', deco:'🌷🌳'},
  {id:'pool', ic:'🏊', vi:'Bể bơi', en:'Swimming pool', tile:'#6cc3d5', tile2:'#a9e1ec', deco:'🏊⛱️'}
];
const TL_N = 4;
const tlMode = lv => ['lay','count','mul','cm','m','tile','L','L'][lv] || 'pyth';
// một phòng: {m, r, c, cut:[nr,nc] (góc phải dưới bị bỏ, chữ L) hoặc null, price}
function tlTask(lv){
  const m=tlMode(lv);
  if(m==='lay'){ const r=randInt(1,2), c=randInt(3, r===1 ? 5 : 3); return {m, r, c, cut:null}; }
  if(m==='count'){ if(Math.random()<.5){ const r=randInt(2,3), c=randInt(2, r===2 ? 5 : 3); return {m, r, c, cut:null}; }
    const r=3, c=randInt(3,4); return {m, r, c, cut: c===4 ? [2, randInt(1,2)] : [randInt(1,2), 1]}; }
  if(m==='mul'){ return {m, r:randInt(2,5), c:randInt(2,5), cut:null}; }
  if(m==='cm' || m==='m' || m==='tile'){ return {m, r:randInt(2, 5), c:randInt(3, 7), cut:null}; }
  if(m==='L'){ const r=randInt(4,6), c=randInt(5,8), nr=randInt(1,r-2), nc=randInt(1,c-2); return {m, r, c, cut:[nr,nc], price: lv>=7 ? pick([50,80,100,120,150]) : 0}; }
  const [a,b]=pick([[3,4],[4,3],[6,8],[3,4],[4,3]]); return {m, r:a, c:b, cut:null};
}
const tlIn = (T, i, j) => !(T.cut && i>=T.r-T.cut[0] && j>=T.c-T.cut[1]);
const tlArea = T => T.r*T.c - (T.cut ? T.cut[0]*T.cut[1] : 0);
const tlPerim = T => 2*(T.r+T.c);          // chữ L cũng có chu vi bằng chữ nhật bao ngoài
const tlUnit = T => T.m==='cm' ? 'cm' : 'm';
function startTiles(stage){
  return Mini.run(stage, 'tiles', TL_HOUSES, ctx=>{
    const st=ctx.sc, lv=Mini.lv('tiles'), mode=tlMode(lv);
    const root=el('div','mg tl'), wrap=el('div','mg-wrap'), board=el('div',`mg-board tl-board tl-${st.id}`);
    board.style.setProperty('--t1', st.tile); board.style.setProperty('--t2', st.tile2);
    root.append(Mini.head(ctx, `${st.ic} ${tr(st.vi, st.en)}`), wrap); wrap.appendChild(board); stage.appendChild(root);
    const prog=ctx.prog||{};
    let tasks=prog.tasks || Array.from({length:TL_N}, ()=>tlTask(lv)), k=Math.max(0,(prog.step||1)-1);
    const save=()=>ctx.save({step:k+1, tasks});
    const room=el('div','tl-room'), floor=el('div','tl-floor'), labTop=el('div','tl-lab tl-top'), labLeft=el('div','tl-lab tl-left'), labCut=el('div','tl-lab tl-cut');
    room.append(floor);
    const side=el('div','tl-side'), queue=el('div','tl-queue'), card=el('div','tl-card'), area=el('div','tl-area'), msg=el('div','tl-msg');
    side.append(queue, card, area, msg); board.append(room, side);
    let T, cells=[], laid=0, miss=0, busy=false, qi=0, Q=[];
    // bố cục 2026-12-14: bảng giãn theo màn; ô gạch to theo vùng phòng thật (không theo khung 4:3 cũ)
    let BW=100, BH=75; const tlSize=()=>{ if(!T) return; const tall=BH>BW, rw=tall ? .94*75-8 : .62*BW-12, rh=tall ? .5*BH-8 : .92*75-10;
      floor.style.setProperty('--s', Math.min(rw/T.c, rh/T.r, 24)); };
    ctx.off.push(Mini.fitStretch(wrap, board, {onFit:(w,h,u)=>{ BW=w/u; BH=h/u; tlSize(); }}));
    const U=()=>tlUnit(T);
    const rowTap = () => mode==='mul' || mode==='cm';
    const needLay = () => ['lay','count','mul','cm'].includes(mode);
    function drawRoom(){
      floor.innerHTML=''; cells=[]; floor.style.setProperty('--r', T.r); floor.style.setProperty('--c', T.c);
      tlSize();
      for(let i=0;i<T.r;i++) for(let j=0;j<T.c;j++){ if(!tlIn(T,i,j)) continue; const d=el('button','tl-cell'); d.dataset.i=i; d.dataset.j=j; d.style.gridRow=i+1; d.style.gridColumn=j+1;
        d.onclick=()=>tapCell(i,j); cells.push(d); floor.appendChild(d); }
      floor.append(labTop, labLeft, labCut);
      const showLab = mode!=='lay' && mode!=='count';
      labTop.textContent = showLab && mode!=='mul' ? `${T.c} ${U()}` : mode==='mul' ? tr(`${T.c} viên`, `${T.c} tiles`) : '';
      labLeft.textContent = showLab && mode!=='mul' ? `${T.r} ${U()}` : mode==='mul' ? tr(`${T.r} hàng`, `${T.r} rows`) : '';
      labCut.textContent = T.cut && mode==='L' ? `${T.cut[1]} ${U()} × ${T.cut[0]} ${U()}` : '';
      labCut.style.display = labCut.textContent ? '' : 'none';
      if(T.cut){ labCut.style.gridRow=`${T.r-T.cut[0]+1} / span ${T.cut[0]}`; labCut.style.gridColumn=`${T.c-T.cut[1]+1} / span ${T.cut[1]}`; }
    }
    function start(){
      T=tasks[k]; laid=0; miss=0; busy=false; qi=0; Hand.clear(); msg.textContent=''; area.innerHTML='';
      queue.innerHTML=''; tasks.forEach((_,i)=>queue.appendChild(el('span', i<k?'done':i===k?'cur':'', i<k?'✅':'🧱')));
      drawRoom(); Q=questions(); save();
      if(needLay()){ card.innerHTML=`<div class="tl-ask">${rowTap() ? tr('Chạm vào một ô để lát cả hàng nhé!','Tap a square to tile the whole row!') : tr('Chạm vào từng ô để lát gạch nhé!','Tap each square to lay a tile!')}</div>`;
        say(LANG==='en' ? ['Let\'s tile the floor!'] : ['Mình cùng lát gạch nền nhà nhé!']); return; }
      card.innerHTML=`<div class="tl-ask">${tr('Thợ cần tính trước khi lát','Work it out before tiling')}</div>`; nextQ();
    }
    function tapCell(i,j){
      if(busy || !needLay()) return; Hand.clear();
      const todo = rowTap() ? cells.filter(c=>+c.dataset.i===i && !c.classList.contains('on')) : cells.filter(c=>+c.dataset.i===i && +c.dataset.j===j && !c.classList.contains('on'));
      if(!todo.length) return;
      todo.forEach((c,n)=>{ c.style.animationDelay=(n*60)+'ms'; c.classList.add('on'); }); laid+=todo.length; sfx.pop();
      if(mode==='lay' || mode==='count') say(num(laid) || String(laid)); else say(LANG==='en' ? `${laid}` : `${num(laid)||laid} viên`);
      if(laid>=cells.length){ busy=true; later(()=>{ burstAt(floor, 8); sfx.good && sfx.good();
        if(mode==='lay'){ msg.textContent=tr(`Lát xong ${laid} viên gạch!`, `${laid} tiles done!`); say(LANG==='en' ? [`All done! ${laid} tiles!`] : [`Lát xong rồi! ${num(laid)||laid} viên gạch.`]); finish(); return; }
        busy=false; card.innerHTML=''; nextQ(); }, todo.length*60+300); }
    }
    // danh sách câu hỏi cho phòng này
    function questions(){
      const A=tlArea(T), P=tlPerim(T), u=U(), q=[];
      const areaQ = {q:tr(`Diện tích phòng là bao nhiêu?`, `What is the area?`), want:A, fmt:v=>`${v} ${u}²`, cands:[P, A+T.c, A-T.r, T.r+T.c, A+1],
        hint:()=> T.cut ? tr(`Lấy hình chữ nhật lớn ${T.c} × ${T.r} rồi trừ góc nhỏ ${T.cut[1]} × ${T.cut[0]} nhé!`, `Big rectangle ${T.c} × ${T.r}, minus the small corner ${T.cut[1]} × ${T.cut[0]}!`)
          : tr(`Diện tích = chiều dài × chiều rộng: ${T.c} × ${T.r}. Chu vi mới là đi vòng quanh nhé!`, `Area = length × width: ${T.c} × ${T.r}.`), after:'fill'};
      const perimQ = {q:tr('Chu vi phòng là bao nhiêu?','What is the perimeter?'), want:P, fmt:v=>`${v} ${u}`, cands:[A, T.r+T.c, P+2, P-2, 2*T.c+T.r],
        hint:()=>tr(`Chu vi là đi vòng quanh: (${T.c} + ${T.r}) × 2. Diện tích mới là phần bên trong.`, `Perimeter goes all the way round: (${T.c} + ${T.r}) × 2.`)};
      if(mode==='count') q.push({q:tr('Bé đã lát mấy viên gạch?','How many tiles did you lay?'), want:A, fmt:v=>String(v), cands:[A+1, A-1, A+2, A-2], hint:()=>tr('Bé đếm lại từng viên nhé!','Count them one by one!')});
      if(mode==='mul') q.push({q:tr(`${T.r} hàng, mỗi hàng ${T.c} viên: ${T.r} × ${T.c} = ?`, `${T.r} rows of ${T.c}: ${T.r} × ${T.c} = ?`), want:A, fmt:v=>String(v), cands:[A+T.c, A-T.c, T.r+T.c, A+1, A+T.r],
        hint:()=>tr(`Bé đếm thêm ${T.c} cho mỗi hàng: ${Array.from({length:T.r},(_,i)=>(i+1)*T.c).join(', ')}.`, `Count by ${T.c}s for each row!`)});
      if(mode==='cm' || mode==='m'){ q.push(areaQ, perimQ); }
      if(mode==='tile'){ q.push(areaQ, {q:tr('Mỗi m² cần 4 viên gạch 50 cm. Cần mấy viên?','Each m² needs 4 tiles (50 cm). How many tiles?'), want:A*4, fmt:v=>tr(`${v} viên`, `${v} tiles`), cands:[A, A*2, A*4+4, A*8, A*4-4],
        hint:()=>tr(`Lấy diện tích ${A} m² nhân 4 nhé!`, `Multiply ${A} m² by 4!`)}); }
      if(mode==='L'){ q.push(areaQ); if(T.price) q.push({q:tr(`Gạch giá ${T.price} nghìn đồng mỗi m². Hết bao nhiêu tiền?`, `Tiles cost ${T.price} thousand dong per m². Total?`), want:A*T.price, fmt:v=>tr(`${v.toLocaleString('vi-VN')} nghìn đồng`, `${v.toLocaleString('en-US')} thousand`),
        cands:[T.r*T.c*T.price, A*T.price+T.price, P*T.price, A*T.price-T.price], hint:()=>tr(`Diện tích ${A} m² nhân giá ${T.price} nghìn nhé!`, `${A} m² times ${T.price}!`)}); }
      if(mode==='pyth'){ const d=Math.round(Math.hypot(T.r, T.c)); q.push(areaQ, {q:tr('Kéo dây đèn theo đường chéo phòng. Dây dài bao nhiêu?','A light string runs along the diagonal. How long is it?'), want:d, fmt:v=>`${v} m`, cands:[T.r+T.c, d+1, d-1, d+2],
        hint:()=>tr(`Định lý Pythagore: ${T.c}² + ${T.r}² = ${T.c*T.c+T.r*T.r}, rồi lấy căn bậc hai.`, `Pythagoras: ${T.c}² + ${T.r}² = ${T.c*T.c+T.r*T.r}, then take the square root.`), diag:true}); }
      return q;
    }
    function nextQ(){
      if(qi>=Q.length){ finish(); return; }
      const x=Q[qi]; miss=0; area.innerHTML='';
      const box=el('div','tl-q', x.q), row=el('div','tl-opts'); area.append(box, row);
      const opts=[x.want]; for(const v of [x.cands[0]].concat(shuffle(x.cands.slice(1)))) if(opts.length<3 && v>0 && !opts.includes(v)) opts.push(v);
      let e=2; while(opts.length<3){ if(!opts.includes(x.want+e)) opts.push(x.want+e); e++; }
      shuffle(opts).forEach(v=>{ const b=el('button','tl-opt', x.fmt(v)); b.dataset.v=v; row.appendChild(b); b.onclick=()=>answer(x, v, b); });
      say(x.q.replace(/×/g, LANG==='en' ? 'times' : 'nhân').replace(/m²/g, LANG==='en' ? 'square metres' : 'mét vuông').replace(/cm²/g, LANG==='en' ? 'square centimetres' : 'xăng-ti-mét vuông'));
    }
    function answer(x, v, b){
      if(busy) return;
      if(v===x.want){ b.classList.add('right'); Hand.clear(); sfx.good && sfx.good(); msg.textContent=x.fmt(x.want);
        if(x.after==='fill' && !needLay()) cells.forEach((c,n)=>{ c.style.animationDelay=(n*30)+'ms'; c.classList.add('on'); });
        if(x.diag) floor.insertAdjacentHTML('beforeend','<svg class="tl-diag" viewBox="0 0 100 100" preserveAspectRatio="none"><line x1="0" y1="0" x2="100" y2="100"/></svg>');
        busy=true; later(()=>{ busy=false; qi++; nextQ(); }, 1300); return; }
      miss++; sfx.tap(); animateOnce(b,'mg-no'); say(x.hint());
      if(miss>=2){ const ok=area.querySelector(`.tl-opt[data-v="${x.want}"]`); ok.classList.add('fe-hint'); Hand.tap(ok, {ms:2000}); }
    }
    function finish(){
      busy=true; k++; save(); burstAt(room, 10);
      later(()=>{ if(k>=TL_N){ ctx.done(tr('Cả nhà đã lát gạch xong! Bé là thợ giỏi!','The whole house is tiled! Great job!')); return; } start(); }, 2200);
    }
    start();
    // kiểm thử
    stage.__auto=()=>{ if(busy) return;
      if(needLay() && laid<cells.length){ const c=cells.find(c=>!c.classList.contains('on')); tapCell(+c.dataset.i, +c.dataset.j); return; }
      const b=area.querySelector(`.tl-opt[data-v="${Q[qi] ? Q[qi].want : ''}"]`); b && b.click(); };
    stage.__tl=()=>({k, mode, busy, laid, n:cells.length, qi, nq:Q.length, task:JSON.parse(JSON.stringify(T)), want: Q[qi] ? Q[qi].want : null});
  });
}
GAMES.tiles = {ic:'🧱', vi:'Thợ lát gạch', en:'Tile the floor', bg:'#e0b48a', start:startTiles, mascot:false};
