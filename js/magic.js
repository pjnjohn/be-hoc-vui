'use strict';
/* =========================================================
   🎩 MŨ ẢO THUẬT (cửa Đóng vai, bản 127) – sân khấu có rèm, đèn rọi lia qua lại, chiếc mũ phép.
   Bỏ một thẻ vào mũ, vẫy đũa, mũ biến ra thứ khác: "máy biến số" theo quy luật.
   - Mầm non: 'shape' tìm đồ vật có hình giống hình trên mũ (tròn, vuông, tam giác, sao, tim, chữ nhật);
              'count' mũ biến ra 1–5 bạn thỏ, bé chạm từng bạn để đếm.
   - Lớp 1 ('bond'): trong mũ có 7 bông hoa, 3 bông bay ra, trong mũ còn mấy? / bỏ vào 4 rồi thêm 3 (trong 10).
   - Lớp 2 ('rule'): mũ ghi phép "+3" hay "×2", bỏ 5 vào thì ra mấy?
   - Lớp 3 ('hidden'): phép bị giấu, xem 2 lần biến rồi đoán (+ − × :); thỉnh thoảng hỏi ngược "bỏ vào số mấy?".
   - Lớp 4–5 ('two'): phép hai bước "×3 rồi +2"; lớp 5 có câu hỏi ngược.
   - Lớp 6–7 ('find'): xem 3 lần biến, chọn đúng phép của mũ; lớp 7 có số âm.
   - Lớp 8+ ('lin'): hàm số y = ax + b: chọn công thức từ hai cặp số, hay tính y; lớp 9 tính ngược x.
   - Bạn thỏ 🐰 đồng hành. Đúng thì bé TỰ CHỌN thứ mũ biến ra (bồ câu, bóng bay, hoa…), các món ở lại trên sân khấu.
   - Sai không phạt, sai 2 lần bàn tay chỉ. 5 màn mỗi sân khấu, lưu chỗ làm dở và đồ trên sân khấu.
   ========================================================= */
const MH_STAGES = [
  {id:'circus', ic:'🎪', vi:'Rạp xiếc', en:'Circus tent'},
  {id:'night', ic:'🌙', vi:'Sân khấu đêm sao', en:'Starry night stage'},
  {id:'castle', ic:'🏰', vi:'Lâu đài', en:'Castle hall'},
  {id:'garden', ic:'🌷', vi:'Vườn hoa', en:'Flower garden'},
  {id:'snow', ic:'⛄', vi:'Xứ tuyết', en:'Snow land'}
];
const MH_POPS = ['🐰','🕊','💐','🎈','🦋','🌈','⭐','🎀','🐥','🌸','🍭','🎁'];
const MH_SHAPES = [['circle','hình tròn','circle'],['square','hình vuông','square'],['tri','hình tam giác','triangle'],['star','ngôi sao','star'],['heart','trái tim','heart'],['rect','hình chữ nhật','rectangle']];
const MH_COLORS = ['#f4a6a6','#9fc9ef','#a8d8a8','#f7d58b','#c9b2e8','#f5b98e'];
const MH_N = 5;
const mhMode = lv => lv===0 ? 'mn' : lv===1 ? 'bond' : lv===2 ? 'rule' : lv===3 ? 'hidden' : lv<=5 ? 'two' : lv<=7 ? 'find' : 'lin';
function mhShape(kind, color, outline){
  const f = outline ? 'none' : color, s = outline ? 'rgba(255,255,255,.95)' : 'rgba(0,0,0,.12)', w = outline ? 4 : 2, da = outline ? ' stroke-dasharray="7 5"' : '';
  const a = `fill="${f}" stroke="${s}" stroke-width="${w}"${da} stroke-linejoin="round"`;
  const p = {circle:`<circle cx="50" cy="50" r="38" ${a}/>`, square:`<rect x="14" y="14" width="72" height="72" rx="6" ${a}/>`,
    tri:`<path d="M50 10 L90 86 L10 86 Z" ${a}/>`, rect:`<rect x="6" y="26" width="88" height="48" rx="6" ${a}/>`,
    star:`<path d="M50 6 L61 38 L95 38 L67 58 L78 92 L50 71 L22 92 L33 58 L5 38 L39 38 Z" ${a}/>`,
    heart:`<path d="M50 88 C20 66 6 50 6 32 C6 18 17 8 30 8 C40 8 46 14 50 22 C54 14 60 8 70 8 C83 8 94 18 94 32 C94 50 80 66 50 88 Z" ${a}/>`}[kind];
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${p}</svg>`;
}
// phép của mũ: danh sách [phép, số]
const mhApply = (ops, x) => ops.reduce((v,[o,k]) => o==='+' ? v+k : o==='-' ? v-k : o==='×' ? v*k : v/k, x);
const mhSig = n => n<0 ? `(−${-n})` : String(n);
const mhLabel = ops => ops.map(([o,k]) => (o==='-' ? '−' : o) + mhSig(k)).join(' ');
const mhLin = ([a,b]) => `y = ${a===1?'':a===-1?'−':a<0?'−'+(-a):a}x ${b<0?'−':'+'} ${Math.abs(b)}`;
const mhFmt = v => v<0 ? '−'+(-v) : String(v);
function mhTask(lv, i){
  const m = mhMode(lv);
  if(m==='mn'){
    if(i%2===0){ const sh=shuffle(MH_SHAPES.slice()).slice(0,3); return {m:'shape', want:sh[0][0], opts:shuffle(sh.map(s=>s[0])), colors:shuffle(MH_COLORS.slice()).slice(0,3)}; }
    const n=randInt(1,5); return {m:'count', n, want:n};
  }
  if(m==='bond'){ if(Math.random()<.5){ const t=randInt(4,10), o=randInt(1,t-1); return {m, kind:'out', t, o, want:t-o}; }
    const a=randInt(1,7), b=randInt(1, 10-a); return {m, kind:'in', a, b, want:a+b}; }
  const xs = (n, lo, hi, ok=()=>true) => { const s=new Set(); let g=0; while(s.size<n && g++<500){ const x=randInt(lo,hi); if(ok(x)) s.add(x); } return [...s]; };
  if(m==='rule'){ const o=pick(['+','×']), k = o==='+' ? randInt(2,9) : randInt(2,5), ops=[[o,k]], X=xs(2,1,9);
    return {m, ops, show:true, ex:[[X[0], mhApply(ops,X[0])]], x:X[1], ask:'out', want:mhApply(ops,X[1])}; }
  if(m==='hidden'){ const o=pick(['+','-','×',':']), k = o==='+'||o==='-' ? randInt(2,12) : randInt(2,6), ops=[[o,k]];
    const X = o===':' ? xs(3,1,10).map(v=>v*k) : o==='-' ? xs(3,k,k+20) : xs(3,1,o==='×'?10:30);
    const ask = Math.random()<.25 ? 'in' : 'out', ex=X.slice(0,2).map(x=>[x, mhApply(ops,x)]);
    return {m, ops, show:false, ex, x:X[2], ask, want: ask==='out' ? mhApply(ops,X[2]) : X[2], y:mhApply(ops,X[2])}; }
  if(m==='two'){ const k1=randInt(2,5), o2=pick(['+','-']), k2=randInt(1,9), ops=[['×',k1],[o2,k2]];
    const X=xs(2,1,10,x=>mhApply(ops,x)>=0), ask = lv===5 && Math.random()<.5 ? 'in' : 'out';
    return {m, ops, show:true, ex:[[X[0], mhApply(ops,X[0])]], x:X[1], ask, want: ask==='out' ? mhApply(ops,X[1]) : X[1], y:mhApply(ops,X[1])}; }
  if(m==='find'){ const neg = lv===7, k1=randInt(2,5), o2=pick(['+','-']), k2=randInt(1,9), ops=[['×',k1],[o2,k2]];
    const X = xs(3, neg?-5:0, 9).sort((a,b)=>a-b), ex=X.map(x=>[x, mhApply(ops,x)]);
    // phép nhử: khớp lần biến đầu tiên nhưng sai các lần sau
    const fake=[]; for(const d of [1,-1,2]){ const a=k1+d; if(a<2) continue; const b=ex[0][1]-a*ex[0][0]; fake.push(b>=0 ? [['×',a],['+',b]] : [['×',a],['-',-b]]); }
    fake.push([[o2==='+'?'-':'+', k2],['×',k1]].reverse());
    const want=mhLabel(ops), opts=[want]; fake.map(mhLabel).forEach(l=>{ if(opts.length<3 && !opts.includes(l)) opts.push(l); });
    return {m, ops, show:false, ex, want, opts:shuffle(opts)}; }
  // lớp 8+: hàm số bậc nhất
  let a=randInt(2,5); if(lv>=9 && Math.random()<.4) a=-randInt(2,3); let b=randInt(-9,9); if(!b) b=4;
  const f=x=>a*x+b, X=xs(3,-4,6), kind = Math.random()<.5 ? 'formula' : lv>=9 && Math.random()<.5 ? 'inv' : 'val';
  if(kind==='formula'){ const want=mhLin([a,b]), opts=[want]; [[a+1, f(X[0])-(a+1)*X[0]],[a-1 || a+2, f(X[0])-(a-1 || a+2)*X[0]],[b, a], [a, -b], [-a, b]].forEach(p=>{ const l=mhLin(p); if(opts.length<3 && !opts.includes(l)) opts.push(l); });
    return {m, kind, a, b, ex:X.slice(0,2).map(x=>[x,f(x)]), want, opts:shuffle(opts)}; }
  return {m, kind, a, b, ex:[], x:X[0], y:f(X[0]), want: kind==='val' ? f(X[0]) : X[0]};
}
function startMagic(stage){
  return Mini.run(stage, 'magic', MH_STAGES, ctx=>{
    const st=ctx.sc, lv=Mini.lv('magic');
    const root=el('div','mg mh'), wrap=el('div','mg-wrap'), board=el('div',`mg-board mh-board mh-s-${st.id}`);
    root.append(Mini.head(ctx, `${st.ic} ${tr(st.vi, st.en)}`), wrap); wrap.appendChild(board); stage.appendChild(root);
    ctx.off.push(Mini.fitStretch(wrap, board));   // bố cục 2026-12-14: bảng giãn theo màn
    const prog=ctx.prog||{};
    let tasks=prog.tasks || Array.from({length:MH_N}, (_,i)=>mhTask(lv,i)), k=Math.max(0,(prog.step||1)-1);
    let pops=Mini.get('mh_'+st.id, []) || [];
    const save=()=>ctx.save({step:k+1, tasks});
    // sân khấu: rèm hai bên, diềm rèm, đèn rọi, sàn gỗ, mũ phép ở giữa
    const scene=el('div','mh-scene'), spot=el('div','mh-spot'), floor=el('div','mh-floor'), shelf=el('div','mh-shelf'), outs=el('div','mh-outs');
    const hat=el('div','mh-hat','<div class="mh-hatbody"><span class="mh-band"></span></div><div class="mh-brim"></div>'), wand=el('div','mh-wand','✨');
    const cin=el('div','mh-cardin'), cout=el('div','mh-cardout');
    scene.append(spot, el('div','mh-curtain l'), el('div','mh-curtain r'), el('div','mh-valance'), floor, shelf, outs, cin, hat, cout, wand);
    const band=hat.querySelector('.mh-band');
    const side=el('div','mh-side'), pal=el('div','mh-pal','<span class="mh-buddy">🐰</span>'), bubble=el('div','mh-bubble'), queue=el('div','mh-queue'), card=el('div','mh-card'), area=el('div','mh-area'), msg=el('div','mh-msg');
    pal.appendChild(bubble); side.append(queue, pal, card, area, msg); board.append(scene, side);
    let T, miss=0, busy=false, phase='ask', counted=0;
    const buddy=(vi,en,speak=true)=>{ bubble.textContent=tr(vi,en); animateOnce(bubble,'mg-pop'); if(speak && !Grown.on()) say(tr(vi,en)); };
    function drawShelf(){ shelf.innerHTML=''; pops.slice(-10).forEach((p,i)=>{ const e=el('span','mh-pop', p.e); e.style.left=p.x+'%'; e.style.animationDelay=(-i*0.6)+'s'; shelf.appendChild(e); }); }
    const exTable = (rows, head) => `<table class="mh-tab"><tr><th>${head?head[0]:tr('Vào','In')}</th><th>🎩</th><th>${head?head[1]:tr('Ra','Out')}</th></tr>${rows.map(([x,y])=>`<tr><td>${mhFmt(x)}</td><td>→</td><td>${mhFmt(y)}</td></tr>`).join('')}</table>`;
    // một lần biến phép: thẻ rơi vào mũ, mũ rung, thẻ mới bật ra
    function magic(inTxt, outTxt, done){
      cin.innerHTML=inTxt; cout.innerHTML=''; cin.className='mh-cardin show'; cout.className='mh-cardout';
      later(()=>{ cin.classList.add('drop'); }, 450);
      later(()=>{ hat.classList.add('shake'); wand.classList.add('wave'); sfx.pop && sfx.pop(); }, 1050);
      later(()=>{ hat.classList.remove('shake'); wand.classList.remove('wave'); cout.innerHTML=outTxt; cout.classList.add('show'); burstAt(hat, 6); done && done(); }, 1900);
    }
    function start(){
      T=tasks[k]; miss=0; busy=false; phase='ask'; counted=0; Hand.clear(); msg.textContent=''; area.innerHTML=''; outs.innerHTML='';
      cin.className='mh-cardin'; cout.className='mh-cardout'; cin.innerHTML=''; cout.innerHTML=''; band.innerHTML=''; hat.classList.remove('shape');
      queue.innerHTML=''; tasks.forEach((_,i)=>queue.appendChild(el('span', i<k?'done':i===k?'cur':'', i<k?'✅':'🎩')));
      drawShelf(); save();
      const m=T.m;
      if(m==='shape'){ const S=MH_SHAPES.find(s=>s[0]===T.want); hat.classList.add('shape'); band.innerHTML=mhShape(T.want, '', true);
        card.innerHTML=`<div class="mh-q">${tr('Mũ muốn hình gì?','Which shape does the hat want?')}</div>`;
        buddy(`Mũ đói rồi! Bé tìm ${S[1]} cho mũ nhé!`, `The hat is hungry! Find the ${S[2]}!`);
        ask(T.want, v=>mhShape(v, T.colors[T.opts.indexOf(v)]), T.opts, null, true); return; }
      if(m==='count'){ card.innerHTML=`<div class="mh-q">${tr('Mũ biến ra mấy bạn thỏ?','How many bunnies came out?')}</div>`;
        buddy('Xem này! Một, hai, ba… biến!','Watch! One, two, three… magic!');
        hat.classList.add('shake'); wand.classList.add('wave');
        later(()=>{ hat.classList.remove('shake'); wand.classList.remove('wave');
          for(let i=0;i<T.n;i++){ const b=el('button','mh-bun','🐰'); b.style.setProperty('--x', (8+i*18+Math.random()*4)+'%'); b.style.setProperty('--dl', (i*0.15)+'s');
            b.onclick=()=>{ if(b.classList.contains('counted')){ animateOnce(b,'mg-pop'); return; } counted++; b.classList.add('counted'); b.dataset.n=counted; sfx.pop(); say(num(counted)||String(counted)); }; outs.appendChild(b); }
          buddy('Bé chạm từng bạn thỏ để đếm nhé!','Tap each bunny to count!');
          ask(T.want, v=>String(v), [T.n+1, T.n-1, T.n+2]); }, 1100); return; }
      if(m==='bond'){ const fl='🌸';
        if(T.kind==='out'){ band.textContent=T.t; card.innerHTML=`<div class="mh-q">${tr(`Trong mũ có ${T.t} bông hoa. ${T.o} bông bay ra.`, `${T.t} flowers in the hat. ${T.o} fly out.`)}</div><div class="mh-eq">${T.t} − ${T.o} = ?</div>`;
          buddy(`Trong mũ còn mấy bông hoa?`, `How many are still in the hat?`);
          hat.classList.add('shake'); later(()=>{ hat.classList.remove('shake'); for(let i=0;i<T.o;i++){ const b=el('span','mh-bun', fl); b.style.setProperty('--x', (6+i*11)+'%'); b.style.setProperty('--dl', (i*0.12)+'s'); outs.appendChild(b); } ask(T.want, v=>String(v), [T.want+1, T.want-1, T.t]); }, 900); return; }
        card.innerHTML=`<div class="mh-q">${tr(`Bỏ ${T.a} bông hoa vào mũ, thêm ${T.b} bông nữa.`, `Put ${T.a} flowers in, then ${T.b} more.`)}</div><div class="mh-eq">${T.a} + ${T.b} = ?</div>`;
        buddy('Lát nữa mũ biến ra mấy bông hoa?','How many will come out?');
        magic(`${fl} ${T.a} + ${T.b}`, '?', ()=>ask(T.want, v=>String(v), [T.want+1, T.want-1, T.a])); return; }
      if(m==='rule' || m==='hidden' || m==='two'){
        band.textContent = T.show ? mhLabel(T.ops) : '?';
        const qIn = T.ask==='in';
        card.innerHTML = exTable(T.ex) + `<div class="mh-eq">${qIn ? `? → 🎩 → ${mhFmt(T.y)}` : `${mhFmt(T.x)} → 🎩 → ?`}</div>`;
        if(T.show) buddy(qIn ? `Mũ làm phép ${mhLabel(T.ops)}. Ra ${T.y} thì bỏ vào số mấy?` : `Mũ làm phép ${mhLabel(T.ops)}. Bỏ ${T.x} vào thì ra mấy?`, qIn ? `The hat does ${mhLabel(T.ops)}. What went in to get ${T.y}?` : `The hat does ${mhLabel(T.ops)}. Put in ${T.x}, what comes out?`);
        else buddy('Phép của mũ bị giấu! Bé xem mũ biến rồi đoán nhé.','The magic is hidden! Watch and guess.');
        const e0=T.ex[0];
        magic(mhFmt(e0[0]), mhFmt(e0[1]), ()=>{
          const w=T.want, alt = qIn ? [w+1, w-1, T.y, w+2] : [w+1, w-1, T.x, w+(T.ops[0][1]||2), w-2];
          ask(w, mhFmt, alt.filter(v=>v!==w)); });
        return; }
      if(m==='find'){ band.textContent='?';
        card.innerHTML = exTable(T.ex) + `<div class="mh-eq">${tr('Mũ làm phép gì?','What does the hat do?')}</div>`;
        buddy('Bé thử từng phép với cả ba lần biến nhé!','Try each rule on all three!');
        magic(mhFmt(T.ex[0][0]), mhFmt(T.ex[0][1]), ()=>ask(T.want, v=>v, T.opts)); return; }
      // lin
      if(T.kind==='formula'){ band.textContent='f(x)';
        card.innerHTML = exTable(T.ex, ['x','y']) + `<div class="mh-eq">${tr('Công thức của mũ?','The hat\'s formula?')}</div>`;
        buddy('Thay x vào từng công thức, xem có ra đúng y không.','Plug each x in and check y.');
        magic(`x = ${mhFmt(T.ex[0][0])}`, `y = ${mhFmt(T.ex[0][1])}`, ()=>ask(T.want, v=>v, T.opts)); return; }
      band.textContent = mhLin([T.a,T.b]).replace('y = ','');
      card.innerHTML = `<div class="mh-q">${mhLin([T.a,T.b])}</div><div class="mh-eq">${T.kind==='val' ? `x = ${mhFmt(T.x)} → y = ?` : `y = ${mhFmt(T.y)} → x = ?`}</div>`;
      buddy(T.kind==='val' ? 'Thay x vào công thức nhé!' : 'Giải phương trình để tìm x nhé!', T.kind==='val' ? 'Plug x into the formula!' : 'Solve for x!');
      magic(T.kind==='val' ? `x = ${mhFmt(T.x)}` : '?', T.kind==='val' ? '?' : `y = ${mhFmt(T.y)}`, ()=>{ const w=T.want; ask(w, mhFmt, [w+1, w-1, -w, T.kind==='val' ? T.a*T.x : T.y-T.b].filter(v=>v!==w)); });
    }
    function ask(want, fmt, cands, after, shape){
      area.innerHTML=''; miss=0; const row=el('div','mh-opts'+(shape?' shapes':'')); area.appendChild(row);
      const opts=[want]; for(const v of cands) if(opts.length<3 && v!==want && (typeof v!=='number' || T.m==='lin' || T.m==='find' || v>=0) && !opts.includes(v)) opts.push(v);
      let e=2; while(opts.length<3){ const v = typeof want==='number' ? want+e : want+' '.repeat(e); if(!opts.includes(v)) opts.push(v); e++; }
      (shape ? opts.sort((a,b)=>T.opts.indexOf(a)-T.opts.indexOf(b)) : shuffle(opts)).forEach(v=>{ const b=el('button','mh-opt', fmt(v)); b.dataset.v=v; row.appendChild(b);
        b.onclick=()=>{ if(busy) return; if(String(v)===String(want)){ b.classList.add('right'); Hand.clear(); sfx.good && sfx.good(); (after||right)(b); return; }
          miss++; sfx.tap(); animateOnce(b,'mg-no'); buddy(...hintText());
          if(miss>=2){ const ok=[...row.querySelectorAll('.mh-opt')].find(o=>o.dataset.v===String(want)); ok.classList.add('fe-hint'); Hand.tap(ok, {ms:2000}); } }; });
    }
    function hintText(){
      const m=T.m;
      if(m==='shape'){ const S=MH_SHAPES.find(s=>s[0]===T.want); return [`Nhìn đường viền trên mũ: đó là ${S[1]}.`, `Look at the outline: it is a ${S[2]}.`]; }
      if(m==='count'){ counted=0; outs.querySelectorAll('.mh-bun').forEach(b=>{ b.classList.remove('counted'); delete b.dataset.n; }); return ['Mình đếm lại nhé: chạm từng bạn thỏ.', 'Count again: tap each bunny.']; }
      if(m==='bond') return T.kind==='out' ? [`${T.t} bớt ${T.o} còn mấy?`, `${T.t} take away ${T.o}?`] : [`${T.a} thêm ${T.b} nữa là mấy?`, `${T.a} and ${T.b} more?`];
      if(m==='find') return [`Thử với ${mhFmt(T.ex[1][0])}: phải ra ${mhFmt(T.ex[1][1])}.`, `Try ${mhFmt(T.ex[1][0])}: it must give ${mhFmt(T.ex[1][1])}.`];
      if(m==='lin') return T.kind==='formula' ? [`Thử x = ${mhFmt(T.ex[1][0])}: phải ra y = ${mhFmt(T.ex[1][1])}.`, `Try x = ${mhFmt(T.ex[1][0])}: y must be ${mhFmt(T.ex[1][1])}.`]
        : T.kind==='val' ? [`${T.a} × ${mhFmt(T.x)} rồi ${T.b<0?'trừ':'cộng'} ${Math.abs(T.b)}.`, `${T.a} × ${mhFmt(T.x)}, then ${T.b<0?'minus':'plus'} ${Math.abs(T.b)}.`]
        : [`Chuyển ${mhFmt(T.b)} sang vế kia rồi chia cho ${T.a}.`, `Move ${mhFmt(T.b)} across, then divide by ${T.a}.`];
      const L=mhLabel(T.ops), e=T.ex[0];
      if(!T.show) return [`${mhFmt(e[0])} biến thành ${mhFmt(e[1])}: mũ đã cộng, trừ, nhân hay chia?`, `${mhFmt(e[0])} became ${mhFmt(e[1])}: add, subtract, multiply or divide?`];
      return T.ask==='in' ? [`Làm ngược lại phép ${L} nhé.`, `Undo ${L} backwards.`] : [`Lấy ${T.x} rồi làm ${L}.`, `Take ${T.x}, then do ${L}.`];
    }
    function right(){
      if(T.m==='shape'){ const b=area.querySelector('.mh-opt.right'); if(b){ b.classList.add('fly'); } band.innerHTML=mhShape(T.want, T.colors[T.opts.indexOf(T.want)]); hat.classList.add('shake'); later(()=>hat.classList.remove('shake'), 700); }
      const m=T.m;
      if(m==='rule'||m==='hidden'||m==='two'){ band.textContent=mhLabel(T.ops); const qIn=T.ask==='in'; magic(mhFmt(qIn?T.want:T.x), mhFmt(qIn?T.y:T.want)); msg.textContent=`${mhFmt(qIn?T.want:T.x)} ${mhLabel(T.ops)} = ${mhFmt(qIn?T.y:T.want)}`; }
      else if(m==='find'){ band.textContent=mhLabel(T.ops); msg.textContent=`🎩 ${mhLabel(T.ops)}`; }
      else if(m==='lin'){ band.textContent=mhLin([T.a,T.b]).replace('y = ',''); msg.textContent = T.kind==='formula' ? T.want : T.kind==='val' ? `y = ${mhFmt(T.want)}` : `x = ${mhFmt(T.want)}`; }
      else if(m==='bond'){ msg.textContent = T.kind==='out' ? `${T.t} − ${T.o} = ${T.want}` : `${T.a} + ${T.b} = ${T.want}`; if(T.kind==='in'){ cout.innerHTML=`🌸 ${T.want}`; cout.classList.add('show'); } }
      else if(m==='count') msg.textContent=`${T.n} 🐰`;
      won(m==='rule'||m==='hidden'||m==='two' ? 2000 : 900);
    }
    function won(wait){
      busy=true; burstAt(scene, 10); scene.classList.add('clap');
      say(LANG==='en' ? ['Ta-da! What should the hat make?'] : ['Ta-đa! Bé muốn mũ biến ra gì nào?']);
      later(()=>{ scene.classList.remove('clap'); busy=false; phase='pop'; area.innerHTML=''; const row=el('div','mh-opts mh-pops'); area.appendChild(row);
        shuffle(MH_POPS.slice()).slice(0,3).forEach(d=>{ const b=el('button','mh-opt mh-popopt', d); b.dataset.d=d; b.onclick=()=>choosePop(d); row.appendChild(b); });
        buddy('Bé chọn đi, mũ sẽ biến ra liền!','You choose, the hat will make it!', false); }, wait);
    }
    function choosePop(d){
      if(busy || phase!=='pop') return; busy=true; Hand.clear();
      hat.classList.add('shake'); wand.classList.add('wave');
      later(()=>{ hat.classList.remove('shake'); wand.classList.remove('wave');
        pops.push({e:d, x:Math.round(4+Math.random()*86)}); pops=pops.slice(-10); Mini.set('mh_'+st.id, pops); drawShelf();
        const last=shelf.lastChild; if(last){ last.classList.add('new'); burstAt(hat, 8); } sfx.win && sfx.win();
        k++; save();
        later(()=>{ if(k>=MH_N){ ctx.done(tr('Buổi diễn thật tuyệt! Khán giả vỗ tay cho bé!','What a show! Everyone claps for you!')); return; } start(); }, 1300); }, 600);
    }
    start();
    // kiểm thử
    stage.__auto=()=>{ if(busy) return;
      if(phase==='pop'){ const b=area.querySelector('.mh-popopt'); b && b.click(); return; }
      const b=[...area.querySelectorAll('.mh-opt')].find(o=>o.dataset.v===String(T.want)); b && b.click(); };
    stage.__mh=()=>({k, phase, busy, counted, pops:pops.length, nOpts:area.querySelectorAll('.mh-opt').length, task:JSON.parse(JSON.stringify(T))});
  });
}
GAMES.magic = {ic:'🎩', vi:'Mũ ảo thuật', en:'Magic hat', bg:'#c9b2d6', start:startMagic, mascot:false};
