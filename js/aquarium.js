'use strict';
/* =========================================================
   🐠 BỂ CÁ CỦA BÉ (cửa Đóng vai, bản 125) – bể cá "sống": cá bơi qua lại, quay đầu, rong rêu đung đưa, bong bóng nổi.
   Bé chạm cá để đếm (cá hiện số và dừng lại một chút), trả lời câu hỏi, rồi TỰ CHỌN một món trang trí cho bể (giữ mãi).
   - Mầm non ('count'): có mấy bạn cá vàng? (2 loại cá, 1–4 con).
   - Lớp 1 ('join'): vài bạn cá bơi vào / bơi ra → phép cộng, trừ trong 10.
   - Lớp 2 ('mul'): cá bơi theo đàn bằng nhau → 3 đàn, mỗi đàn 4 con: 3 × 4.
   - Lớp 3 ('div'): chia cá vào các bể nhỏ, có dư: 17 : 5 = 3 dư 2 (hỏi thương rồi số dư).
   - Lớp 4–5 ('frac'): 2/3 số cá là cá vàng, có 12 con → bao nhiêu cá vàng? (đúng thì cá vàng hiện màu).
   - Lớp 6–7 ('ratio'): tỉ số cá vàng : cá xanh tối giản; lớp 7 phần trăm.
   - Lớp 8+ ('prob'): bắt ngẫu nhiên một con, xác suất là cá đỏ.
   - Bạn rùa 🐢 đồng hành nói lời nhắc. Sai không phạt, sai 2 lần bàn tay chỉ. Mỗi bể 5 câu, lưu chỗ làm dở và đồ trang trí.
   ========================================================= */
const AQ_TANKS = [
  {id:'reef', ic:'🐠', vi:'Rạn san hô', en:'Coral reef', fish:[['🐠','cá vàng','yellow fish'],['🐟','cá xanh','blue fish'],['🐡','cá nóc','pufferfish']]},
  {id:'pond', ic:'🌸', vi:'Ao hoa súng', en:'Lily pond', fish:[['🐠','cá vàng','goldfish'],['🐟','cá chép xanh','blue carp'],['🐸','ếch con','froglet']]},
  {id:'river', ic:'💧', vi:'Suối mát', en:'Cool stream', fish:[['🐟','cá suối','stream fish'],['🐠','cá vàng','yellow fish'],['🦀','cua','crab']]},
  {id:'deep', ic:'🐋', vi:'Biển sâu', en:'Deep sea', fish:[['🐡','cá nóc','pufferfish'],['🦑','mực','squid'],['🐙','bạch tuộc','octopus']]},
  {id:'tank', ic:'🏠', vi:'Bể kính ở nhà', en:'Home tank', fish:[['🐠','cá vàng','goldfish'],['🐟','cá xanh','blue fish'],['🐢','rùa con','baby turtle']]}
];
const AQ_DECOR = ['🌿','🐚','⭐','🏰','💎','🦀','🐌','🍄','⚓','🌺','🎈','🌱'];
const AQ_N = 5;
const aqMode = lv => lv===0 ? 'count' : lv===1 ? 'join' : lv===2 ? 'mul' : lv===3 ? 'div' : lv<=5 ? 'frac' : lv<=7 ? 'ratio' : 'prob';
const aqGcd = (a,b) => b ? aqGcd(b, a%b) : a;
function aqTask(lv){
  const m=aqMode(lv);
  if(m==='count'){ const a=randInt(1,4), b=randInt(1,3); return {m, a, b, want:a}; }
  if(m==='join'){ const op=pick(['+','-']), n=randInt(2,6), k=randInt(1, Math.min(4, 10-n)); return op==='+' ? {m, op, n, k, want:n+k} : {m, op, n:n+k, k, want:n}; }
  if(m==='mul'){ const g=randInt(2,4), s=randInt(2,5); return {m, g, s, want:g*s}; }
  if(m==='div'){ let t, k; do { k=randInt(2,5); t=randInt(k+2, 20); } while(t%k===0 && Math.random()<.8); return {m, t, k, q:Math.floor(t/k), r:t%k, want:Math.floor(t/k)}; }
  if(m==='frac'){ const d=pick([2,3,4,5]), n=randInt(1,d-1), t=d*randInt(2, d===5 ? 3 : 4); return {m, n, d, t, want:t*n/d}; }
  if(m==='ratio'){ if(lv===7 && Math.random()<.5){ const t=pick([4,5,10,20]), a=randInt(1,t-1); return {m, pct:true, a, b:t-a, want:Math.round(a*100/t)}; }
    let a, b; do { const g=randInt(1,3); a=g*randInt(1,5); b=g*randInt(1,5); } while(a===b || a+b>18); return {m, a, b, want:`${a/aqGcd(a,b)}:${b/aqGcd(a,b)}`}; }
  let r, t; do { t=randInt(4,16); r=randInt(1,t-1); } while(aqGcd(r,t)===1 && Math.random()<.5); return {m, r, t, want:`${r/aqGcd(r,t)}/${t/aqGcd(r,t)}`};
}
function startAquarium(stage){
  return Mini.run(stage, 'aquarium', AQ_TANKS, ctx=>{
    const st=ctx.sc, lv=Mini.lv('aquarium'), mode=aqMode(lv);
    const root=el('div','mg aq'), wrap=el('div','mg-wrap'), board=el('div',`mg-board aq-board aq-s-${st.id}`);
    root.append(Mini.head(ctx, `${st.ic} ${tr(st.vi, st.en)}`), wrap); wrap.appendChild(board); stage.appendChild(root);
    ctx.off.push(Mini.fitStretch(wrap, board));   // bố cục 2026-12-14: bảng giãn theo màn
    const prog=ctx.prog||{};
    let tasks=prog.tasks || Array.from({length:AQ_N}, ()=>aqTask(lv)), k=Math.max(0,(prog.step||1)-1);
    let decor=Mini.get('aq_'+st.id, []) || [];
    const save=()=>ctx.save({step:k+1, tasks});
    const tank=el('div','aq-tank'), sand=el('div','aq-sand'), deco=el('div','aq-deco'), swim=el('div','aq-swim'), weeds=el('div','aq-weeds');
    for(let i=0;i<4;i++){ const w=el('span','aq-weed'); w.style.setProperty('--x', (6+i*27+Math.random()*8)+'%'); w.style.setProperty('--d', (3+Math.random()*2)+'s'); w.style.setProperty('--h', (14+Math.random()*10)); weeds.appendChild(w); }
    tank.append(weeds, sand, deco, swim);
    const side=el('div','aq-side'), pal=el('div','aq-pal','<span class="aq-buddy">🐢</span>'), bubble=el('div','aq-bubble'), queue=el('div','aq-queue'), card=el('div','aq-card'), area=el('div','aq-area'), msg=el('div','aq-msg');
    pal.appendChild(bubble); side.append(queue, pal, card, area, msg); board.append(tank, side);
    let T, fish=[], miss=0, busy=false, phase='ask', step=0, counted=0;
    const F=st.fish, nm=i=>tr(F[i][1], F[i][2]);
    const buddy=(vi,en,speak=true)=>{ bubble.textContent=tr(vi,en); animateOnce(bubble,'mg-pop'); if(speak && !Grown.on()) say(tr(vi,en)); };
    function drawDecor(){ deco.innerHTML=''; decor.slice(-10).forEach((d,i)=>{ const e=el('span','aq-dec', d.e); e.style.left=d.x+'%'; e.style.animationDelay=(-i*0.7)+'s'; deco.appendChild(e); }); }
    // một con cá bơi: lớp ngoài trôi ngang (alternate), lớp trong quay đầu theo hướng bơi
    function addFish(kind, opt={}){
      const f=el('button','aq-fish'), body=el('span','aq-body', F[kind][0]); f.appendChild(body); f.dataset.kind=kind;
      const y = opt.y!=null ? opt.y : 8+Math.random()*58, x0 = opt.x!=null ? opt.x : Math.random()*50, dx = 10+Math.random()*16, d=6+Math.random()*5;
      f.style.setProperty('--y', y+'%'); f.style.setProperty('--x', x0+'%'); f.style.setProperty('--dx', dx+'%'); f.style.setProperty('--d', d+'s'); f.style.setProperty('--dl', -(Math.random()*d)+'s');
      if(opt.enter) f.classList.add('enter'); f.onclick=()=>tapFish(f); swim.appendChild(f); fish.push(f); return f;
    }
    function tapFish(f){
      if(f.classList.contains('counted') || f.classList.contains('leave')) { animateOnce(f,'mg-pop'); return; }
      counted++; f.classList.add('counted'); f.dataset.n=counted; sfx.pop(); say(num(counted)||String(counted));
    }
    function clearCount(){ counted=0; fish.forEach(f=>{ f.classList.remove('counted'); delete f.dataset.n; }); }
    function start(){
      T=tasks[k]; miss=0; busy=false; step=0; phase='ask'; counted=0; Hand.clear(); msg.textContent=''; area.innerHTML=''; swim.innerHTML=''; fish=[]; tank.classList.remove('groups');
      queue.innerHTML=''; tasks.forEach((_,i)=>queue.appendChild(el('span', i<k?'done':i===k?'cur':'', i<k?'✅':'🐟')));
      drawDecor(); save();
      const m=T.m;
      if(m==='count'){ for(let i=0;i<T.a;i++) addFish(0); for(let i=0;i<T.b;i++) addFish(1); shuffleFish();
        card.innerHTML=`<div class="aq-q">${F[0][0]} ${tr(`Có mấy bạn ${F[0][1]}?`, `How many ${F[0][2]}?`)}</div>`;
        buddy(`Bé chạm từng bạn ${F[0][1]} để đếm nhé!`, `Tap each ${F[0][2]} to count!`); later(()=>ask(T.want, v=>String(v), [T.want+1, T.want-1, T.want+2]), 300); return; }
      if(m==='join'){ for(let i=0;i<T.n;i++) addFish(0);
        card.innerHTML=`<div class="aq-q">${F[0][0]} ${T.n}</div>`;
        buddy(`Trong bể có ${T.n} bạn cá. Bé xem nhé!`, `There are ${T.n} fish. Watch!`);
        later(()=>{ if(T.op==='+'){ for(let i=0;i<T.k;i++) addFish(0, {enter:true, x:70}); buddy(`Có thêm ${T.k} bạn bơi vào!`, `${T.k} more swim in!`); }
          else { fish.slice(0,T.k).forEach(f=>f.classList.add('leave')); buddy(`${T.k} bạn bơi đi chơi rồi!`, `${T.k} swim away!`); }
          card.innerHTML=`<div class="aq-q">${T.n} ${T.op==='+'?'+':'−'} ${T.k} = ?</div>`;
          later(()=>ask(T.want, v=>String(v), [T.want+1, T.want-1, T.op==='+'?T.n:T.n+T.k]), 900); }, 1800); return; }
      if(m==='mul'){ tank.classList.add('groups'); for(let g=0;g<T.g;g++){ const y=10+g*(60/Math.max(1,T.g-1||1)); for(let i=0;i<T.s;i++) addFish(g%2, {y:Math.min(68, y + (i%2)*4), x:5+i*7}).classList.add('school'); }
        card.innerHTML=`<div class="aq-q">${tr(`${T.g} đàn cá, mỗi đàn ${T.s} con`, `${T.g} schools of ${T.s} fish`)}</div><div class="aq-eq">${T.g} × ${T.s} = ?</div>`;
        buddy('Cá bơi theo đàn đều nhau. Cả bể có mấy con?','Equal schools! How many fish in all?'); later(()=>ask(T.want, v=>String(v), [T.want+T.s, T.want-T.s, T.g+T.s]), 300); return; }
      if(m==='div'){ for(let i=0;i<T.t;i++) addFish(i%2);
        card.innerHTML=`<div class="aq-q">${tr(`${T.t} con cá chia đều vào ${T.k} bể nhỏ`, `${T.t} fish shared into ${T.k} small tanks`)}</div><div class="aq-eq">${T.t} : ${T.k} = ?</div>`;
        buddy('Mỗi bể nhỏ được mấy con?','How many in each small tank?'); later(()=>ask(T.q, v=>String(v), [T.q+1, T.q-1, T.k]), 300); return; }
      if(m==='frac'){ for(let i=0;i<T.t;i++) addFish(1);
        card.innerHTML=`<div class="aq-q">${tr(`Bể có ${T.t} con. <b>${T.n}/${T.d}</b> số cá là ${F[0][1]}.`, `${T.t} fish. <b>${T.n}/${T.d}</b> of them are ${F[0][2]}.`)}</div><div class="aq-eq">${tr(`Có mấy con ${F[0][1]}?`, `How many ${F[0][2]}?`)}</div>`;
        buddy(`Chia ${T.t} thành ${T.d} phần bằng nhau, lấy ${T.n} phần nhé!`, `Split ${T.t} into ${T.d} equal parts, take ${T.n}!`); later(()=>ask(T.want, v=>String(v), [T.t/T.d, T.want+T.t/T.d, T.t-T.want]), 300); return; }
      if(m==='ratio'){ for(let i=0;i<T.a;i++) addFish(0); for(let i=0;i<T.b;i++) addFish(1); shuffleFish();
        if(T.pct){ card.innerHTML=`<div class="aq-q">${tr(`${F[0][1]} chiếm bao nhiêu phần trăm?`, `What percent are ${F[0][2]}?`)}</div><div class="aq-eq">${T.a} / ${T.a+T.b} = ?%</div>`;
          buddy('Đếm cá vàng, chia cho cả bể rồi nhân 100 nhé!','Count, divide by the total, times 100!'); later(()=>ask(T.want, v=>v+'%', [Math.round(T.b*100/(T.a+T.b)), T.want+10, T.a*10]), 300); return; }
        const g=aqGcd(T.a,T.b), A=T.a/g, B=T.b/g;
        card.innerHTML=`<div class="aq-q">${tr(`Tỉ số ${F[0][1]} : ${F[1][1]} (tối giản)`, `Ratio ${F[0][2]} : ${F[1][2]} (simplest)`)}</div>`;
        buddy('Bé đếm từng loại rồi rút gọn nhé!','Count each kind, then simplify!');
        later(()=>ask(T.want, v=>v, [`${B}:${A}`, `${A}:${A+B}`, `${A+1}:${B}`, `${A}:${B+1}`].filter(x=>x!==T.want)), 300); return; }
      for(let i=0;i<T.r;i++) addFish(2); for(let i=0;i<T.t-T.r;i++) addFish(i%2); shuffleFish();
      const g=aqGcd(T.r,T.t), R=T.r/g, TT=T.t/g;
      card.innerHTML=`<div class="aq-q">${tr(`Bắt ngẫu nhiên 1 con. Xác suất bắt được ${F[2][1]} ${F[2][0]}?`, `Catch one at random. Chance it is a ${F[2][2]} ${F[2][0]}?`)}</div>`;
      buddy(`Có bao nhiêu ${F[2][1]} trên tổng số con trong bể?`, `How many ${F[2][2]} out of all?`);
      later(()=>ask(T.want, v=>v, [`${TT-R}/${TT}`, `${T.r}/${T.t-T.r}`, `1/${T.t}`, `${R}/${TT+1}`].filter(x=>x!==T.want)), 300);
    }
    function shuffleFish(){ fish.forEach(f=>f.style.setProperty('--y', (8+Math.random()*58)+'%')); }
    function ask(want, fmt, cands, after){
      area.innerHTML=''; miss=0; const row=el('div','aq-opts'); area.appendChild(row);
      const opts=[want]; for(const v of cands) if(opts.length<3 && v!==want && (typeof v!=='number' || v>=0) && !opts.includes(v)) opts.push(v);
      let e=2; while(opts.length<3){ const v = typeof want==='number' ? want+e : `${e}:${e+1}`; if(!opts.includes(v)) opts.push(v); e++; }
      shuffle(opts).forEach(v=>{ const b=el('button','aq-opt', fmt(v)); b.dataset.v=v; row.appendChild(b);
        b.onclick=()=>{ if(busy) return; if(String(v)===String(want)){ b.classList.add('right'); Hand.clear(); sfx.good && sfx.good(); (after||right)(); return; }
          miss++; sfx.tap(); animateOnce(b,'mg-no'); buddy(...hintText());
          if(miss>=2){ const ok=row.querySelector(`.aq-opt[data-v="${want}"]`); ok.classList.add('fe-hint'); Hand.tap(ok, {ms:2000}); } }; });
    }
    function hintText(){
      const m=T.m;
      if(m==='count'){ clearCount(); return [`Mình đếm lại nhé: chạm từng bạn ${F[0][1]}.`, `Let's count again: tap each ${F[0][2]}.`]; }
      if(m==='join') return T.op==='+' ? [`${T.n} thêm ${T.k} nữa là mấy?`, `${T.n} and ${T.k} more?`] : [`${T.n} bớt ${T.k} còn mấy?`, `${T.n} take away ${T.k}?`];
      if(m==='mul') return [`Đếm thêm ${T.s}: ${Array.from({length:T.g},(_,i)=>(i+1)*T.s).join(', ')}.`, `Count by ${T.s}s!`];
      if(m==='div') return step===0 ? [`${T.k} nhân mấy gần bằng ${T.t} mà không vượt quá?`, `${T.k} times what is close to ${T.t}?`] : [`${T.t} trừ ${T.q} × ${T.k} = ${T.q*T.k} thì còn dư mấy?`, `${T.t} minus ${T.q*T.k} leaves?`];
      if(m==='frac') return [`${T.t} : ${T.d} = ${T.t/T.d}, rồi nhân ${T.n} nhé!`, `${T.t} ÷ ${T.d} = ${T.t/T.d}, times ${T.n}!`];
      if(m==='ratio') return T.pct ? [`${T.a} chia ${T.a+T.b} rồi nhân 100.`, `${T.a} ÷ ${T.a+T.b} × 100.`] : [`${F[0][1]}: ${T.a} con, ${F[1][1]}: ${T.b} con. Chia cả hai cho ${aqGcd(T.a,T.b)}.`, `${T.a} and ${T.b}: divide both by ${aqGcd(T.a,T.b)}.`];
      return [`${F[2][1]}: ${T.r} con trên tổng ${T.t} con, rồi rút gọn.`, `${T.r} out of ${T.t}, then simplify.`];
    }
    function right(){
      if(T.m==='div' && step===0){ step=1; msg.textContent=`${T.t} : ${T.k} = ${T.q} …`; buddy('Đúng rồi! Còn dư mấy con?','Right! How many are left over?');
        ask(T.r, v=>String(v), [T.r+1, T.r-1, T.k], ()=>{ msg.textContent=`${T.t} : ${T.k} = ${T.q} ${tr('dư','R')} ${T.r}`; won(); }); return; }
      if(T.m==='frac'){ let n=0; fish.forEach(f=>{ if(n<T.want){ f.querySelector('.aq-body').textContent=F[0][0]; f.classList.add('glow'); n++; } }); }
      msg.textContent = T.m==='join' ? `${T.n} ${T.op==='+'?'+':'−'} ${T.k} = ${T.want}` : T.m==='mul' ? `${T.g} × ${T.s} = ${T.want}` : T.m==='ratio' ? (T.pct ? `${T.want}%` : T.want) : T.m==='prob' ? `P = ${T.want}` : T.m==='frac' ? `${T.n}/${T.d} × ${T.t} = ${T.want}` : `${T.want} ${F[0][0]}`;
      won();
    }
    function won(){
      busy=true; burstAt(tank, 10); fish.forEach(f=>f.classList.add('happy'));
      say(LANG==='en' ? ['Yay! Pick a decoration for the tank!'] : ['Giỏi quá! Bé chọn một món trang trí cho bể nhé!']);
      later(()=>{ busy=false; phase='decor'; area.innerHTML=''; const row=el('div','aq-opts aq-decs'); area.appendChild(row);
        shuffle(AQ_DECOR).slice(0,3).forEach(d=>{ const b=el('button','aq-opt aq-decopt', d); b.dataset.d=d; b.onclick=()=>placeDecor(d); row.appendChild(b); });
        buddy('Bé thích món nào?','Which one do you like?', false); }, 900);
    }
    function placeDecor(d){
      if(busy || phase!=='decor') return; busy=true; Hand.clear();
      decor.push({e:d, x:Math.round(4+Math.random()*82)}); decor=decor.slice(-10); Mini.set('aq_'+st.id, decor); drawDecor();
      const last=deco.lastChild; if(last){ last.classList.add('new'); burstAt(last, 6); } sfx.win && sfx.win();
      k++; save();
      later(()=>{ if(k>=AQ_N){ ctx.done(tr('Bể cá đẹp quá! Các bạn cá cảm ơn bé!','What a lovely tank! The fish say thank you!')); return; } start(); }, 1500);
    }
    start();
    // kiểm thử
    stage.__auto=()=>{ if(busy) return;
      if(phase==='decor'){ const b=area.querySelector('.aq-decopt'); b && b.click(); return; }
      const want = T.m==='div' && step===1 ? T.r : T.m==='div' ? T.q : T.want; const b=area.querySelector(`.aq-opt[data-v="${want}"]`); b && b.click(); };
    stage.__aq=()=>({k, phase, busy, step, counted, nFish:fish.filter(f=>!f.classList.contains('leave')).length, decor:decor.length, task:JSON.parse(JSON.stringify(T))});
  });
}
GAMES.aquarium = {ic:'🐠', vi:'Bể cá của bé', en:'My aquarium', bg:'#a6d4e0', start:startAquarium, mascot:false};
