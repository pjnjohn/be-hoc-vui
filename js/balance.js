'use strict';
/* =========================================================
   ⚖️ CÂN THĂNG BẰNG (cửa Đóng vai, bản 119) – quầy cân ở chợ: đòn cân nghiêng theo bên nặng hơn, bé làm cho cân thăng bằng.
   - Mầm non – lớp 1 ('units'): món hàng nặng bằng mấy khối? Bé chạm khay để đặt khối lên đĩa phải (chạm khối trên đĩa để bỏ ra),
     cân thăng bằng thì gấu đếm số khối (đo bằng đơn vị tự chọn). Lớp 1 hỏi lại "nặng bằng mấy khối?".
   - Lớp 2 ('kg'): quả cân 1 kg, 2 kg, 5 kg; món hàng 3–15 kg; thăng bằng rồi hỏi "nặng mấy ki-lô-gam?".
   - Lớp 3–5 ('g'): quả cân 100 g, 200 g, 500 g, 1 kg; món hàng 300 g – 2 kg 500 g; hỏi số gam (lớp 4–5 đổi 1 kg 300 g = 1300 g).
   - Lớp 6 ('eq'): phương trình trên cân: hộp x + vài khối 1 bên trái, khối 1 bên phải. Bé chạm bỏ khối – bỏ một bên
     thì cân nghiêng, phải bỏ bằng bên kia để cân lại thăng bằng; còn lại hộp thì trả lời x.
   - Bản 134, tầng đại số (báo cáo "Mini game thịnh hành có ích cho bé", ưu tiên 3):
     · Lớp 7 ('eq2'): hộp x ở CẢ HAI đĩa: ax + b = cx + d. Bỏ hộp x / khối ở hai bên bằng nhau.
     · Lớp 8 ('neg'): bóng bay 🎈 kéo đĩa lên = −1: ax − b = cx + d. Nút "➕ 1 khối vào hai đĩa": khối gặp bóng thì triệt tiêu.
     · Lớp 9 ('sys'): hệ hai cân: ax + y = s1 và x + y = s2; bớt cân B khỏi cân A để tìm x, rồi tìm y.
     · Giải xong trên cân, bé chọn dòng ký hiệu đúng (vd "2x = 6") rồi mới tìm x: nối hình với ký hiệu.
   - Mỗi quầy 4 món; sai không phạt, gấu nhắc; sai 2 lần bàn tay chỉ. Chơi tự do theo Mini.run, lưu chỗ làm dở.
   ========================================================= */
const BL_STALLS = [
  {id:'fruit', ic:'🍉', vi:'Quầy trái cây', en:'Fruit stall', items:[['🍉','quả dưa hấu','watermelon'],['🍍','quả dứa','pineapple'],['🎃','quả bí ngô','pumpkin'],['🥥','quả dừa','coconut'],['🍈','quả dưa lưới','melon']]},
  {id:'veg', ic:'🥕', vi:'Quầy rau củ', en:'Veggie stall', items:[['🥬','bắp cải','cabbage'],['🥔','khoai tây','potatoes'],['🌽','bắp ngô','corn'],['🥕','cà rốt','carrots'],['🥒','dưa chuột','cucumbers']]},
  {id:'toys', ic:'🧸', vi:'Quầy đồ chơi', en:'Toy stall', items:[['🧸','gấu bông','teddy bear'],['🚂','tàu hỏa','toy train'],['⚽','quả bóng','ball'],['📚','chồng sách','books'],['🎁','hộp quà','gift box']]},
  {id:'pets', ic:'🐶', vi:'Cân thú cưng', en:'Pet scale', items:[['🐶','cún con','puppy'],['🐱','mèo con','kitten'],['🐰','thỏ con','bunny'],['🐢','rùa','turtle'],['🐹','chuột hamster','hamster']]},
  {id:'bakery', ic:'🍞', vi:'Tiệm bánh', en:'Bakery', items:[['🍞','ổ bánh mì','bread'],['🎂','bánh kem','cake'],['🥐','bánh sừng bò','croissants'],['🧁','bánh cupcake','cupcakes'],['🍰','bánh ngọt','pastry']]}
];
const BL_N = 4;
const blMode = lv => lv<=1 ? 'units' : lv===2 ? 'kg' : lv<=5 ? 'g' : lv===6 ? 'eq' : lv===7 ? 'eq2' : lv===8 ? 'neg' : 'sys';
// cách viết hạng tử: 1x → x, 0 → bỏ
const blT = (k, v) => k===0 ? '' : (k===1 ? '' : k) + v;
const blSide = (k, v, n) => { const t=blT(k, v); return t && n ? `${t} ${n<0?'−':'+'} ${Math.abs(n)}` : t || (n<0 ? '−'+(-n) : String(n)); };
const BL_W = {units:[1], kg:[1,2,5], g:[100,200,500,1000]};
const blFmt = (m, v) => m==='kg' ? `${v} kg` : m==='g' ? (v>=1000 ? (v%1000 ? `${Math.floor(v/1000)} kg ${v%1000} g` : `${v/1000} kg`) : `${v} g`) : String(v);
function blTask(lv){
  const m=blMode(lv);
  if(m==='units') return {m, w: lv===0 ? randInt(2,5) : randInt(3,9)};
  if(m==='kg') return {m, w: randInt(3,15)};
  if(m==='g') return {m, w: 100*randInt(3, lv===3 ? 15 : 25)};
  if(m==='eq'){ const a=1, x=randInt(2,7), b=randInt(1,4), c=a*x+b; return {m, a, x, b, c}; }
  // lớp 8 xen bài lớp 7; lớp 9 xen bài bóng bay
  const mm = m==='neg' && Math.random()<.3 ? 'eq2' : m==='sys' && Math.random()<.4 ? 'neg' : m;
  for(let g=0; g<200; g++){
    if(mm==='eq2'){ const x=randInt(2,6), c=pick([0,1,1,2]), a=c+randInt(1, c ? 2 : 3), b=randInt(0,4), d=(a-c)*x+b;
      if(d<1 || a*x+b>20 || a+b>8 || c+d>12 || (c===0 && a===1)) continue; return {m:'eq2', a, b, c, d, x}; }
    if(mm==='neg'){ const x=randInt(2,6), c=pick([0,1]), a=c+randInt(1,2), b=randInt(1,4), d=(a-c)*x-b;
      if(d<1 || c+d>12 || a+b>8) continue; return {m:'neg', a, b, c, d, x}; }
    const x=randInt(1,6), y=randInt(1,6), a=pick([2,3]), s1=a*x+y, s2=x+y; if(s1>14) continue; return {m:'sys', a, x, y, s1, s2};
  }
  return {m:'eq2', a:2, b:1, c:1, d:4, x:3};
}
function startBalance(stage){
  return Mini.run(stage, 'balance', BL_STALLS, ctx=>{
    if(ctx.sc.kitchen) return startKitchen(ctx, stage);   // HD2 (bản 291): js/kitchen.js
    const st=ctx.sc, lv=Mini.lv('balance'), mode=blMode(lv);
    const root=el('div','mg bal'), wrap=el('div','mg-wrap'), board=el('div','mg-board bal-board');
    root.append(Mini.head(ctx, `${st.ic} ${tr(st.vi, st.en)}`), wrap); wrap.appendChild(board); stage.appendChild(root);
    ctx.off.push(Mini.fitStretch(wrap, board));   // bố cục 2026-12-14: bảng giãn theo màn
    const prog=ctx.prog||{};
    let tasks=prog.tasks || Array.from({length:BL_N}, ()=>blTask(lv)), k=Math.max(0,(prog.step||1)-1), items=prog.items || shuffle(st.items.map((_,i)=>i));
    const save=()=>ctx.save({step:k+1, tasks, items});
    const scale=el('div','bal-scale'), beam=el('div','bal-beam'), post=el('div','bal-post'), panL=el('div','bal-pan bal-l'), panR=el('div','bal-pan bal-r');
    beam.append(panL, panR); scale.append(post, beam);
    const side=el('div','bal-side'), queue=el('div','bal-queue'), card=el('div','bal-card'), tray=el('div','bal-tray'), msg=el('div','bal-msg');
    side.append(queue, card, tray, msg); board.append(scale, side);
    let T, L, R, miss=0, busy=false, asked=false;   // L, R: danh sách vật trên đĩa trái / phải {kind, v}
    const item=()=>st.items[items[k % items.length]];
    const sum=a=>a.reduce((s,o)=>s+(o.kind==='x' ? T.x : o.kind==='y' ? T.y : o.kind==='item' ? T.w : o.v),0);
    const ALG=['eq2','neg','sys'], cnt=(a,k)=>a.filter(o=>o.kind===k).length;
    function tilt(){ const d=sum(L)-sum(R), unit = mode==='g' ? 100 : 1, ang=Math.max(-14, Math.min(14, -d/unit*3.5));
      beam.style.setProperty('--a', ang+'deg'); scale.classList.toggle('level', d===0); return d; }
    const blockHTML=o=> o.kind==='item' ? `<span class="bal-item">${item()[0]}</span>` : o.kind==='x' ? `<span class="bal-x">x</span>` : o.kind==='y' ? `<span class="bal-x bal-y">y</span>`
      : o.kind==='n' ? `<span class="bal-ball">🎈<b>−1</b></span>`
      : mode==='units' || mode==='eq' || ALG.includes(mode) ? `<span class="bal-cube">${mode==='units'?'':'1'}</span>` : `<span class="bal-wt w${o.v}">${blFmt(mode,o.v)}</span>`;
    function draw(){
      panL.innerHTML=''; panR.innerHTML='';
      [[L,panL,'L'],[R,panR,'R']].forEach(([arr,pan,s])=>arr.forEach((o,i)=>{ const b=el('button','bal-o', blockHTML(o)); b.dataset.s=s; b.dataset.i=i; b.dataset.kind=o.kind; b.dataset.v=o.v||0;
        b.onclick=()=>tapPan(s, i, b); pan.appendChild(b); }));
      tilt();
    }
    function start(){
      T=tasks[k]; miss=0; busy=false; asked=false; Hand.clear(); msg.textContent=''; tray.innerHTML='';
      queue.innerHTML=''; tasks.forEach((_,i)=>queue.appendChild(el('span', i<k?'done':i===k?'cur':'', i<k?'✅':st.items[items[i % items.length]][0])));
      const it=item();
      if(ALG.includes(T.m)){ startAlg(); return; }
      if(T.m==='eq'){ L=Array(T.a).fill(0).map(()=>({kind:'x'})).concat(Array(T.b).fill(0).map(()=>({kind:'u', v:1}))); R=Array(T.c).fill(0).map(()=>({kind:'u', v:1}));
        card.innerHTML=`<div class="bal-eq">${T.a>1?T.a:''}x + ${T.b} = ${T.c}</div><div class="bal-hint">${tr('Bỏ khối ở cả hai bên cho cân vẫn thăng bằng, đến khi bên trái chỉ còn hộp x.','Remove blocks from both sides to keep it level until only x is left.')}</div>`;
        draw(); say(LANG==='en' ? [`Each box weighs x. The scale is level. Take away the same blocks from both sides to find x!`] : [`Mỗi hộp nặng x. Cân đang thăng bằng.`, `Bé bỏ khối ở hai bên bằng nhau, để tìm x nhé!`]); return; }
      L=[{kind:'item'}]; R=[];
      card.innerHTML=`<div class="bal-ask">${it[0]} ${tr(`${it[1][0].toUpperCase()+it[1].slice(1)} nặng bao nhiêu?`, `How heavy is the ${it[2]}?`)}</div>`;
      BL_W[T.m].forEach(v=>{ const b=el('button','bal-pick', blockHTML({kind:'w', v})); b.dataset.v=v; b.setAttribute('aria-label', blFmt(T.m, v)); b.onclick=()=>add(v); tray.appendChild(b); });
      draw();
      say(T.m==='units' ? (LANG==='en' ? [`How many blocks does the ${it[2]} weigh? Tap the blocks to put them on the scale.`] : [`${it[1]} nặng bằng mấy khối nhỉ? Bé chạm khối để đặt lên cân nhé!`])
        : (LANG==='en' ? [`Put weights on the scale until it is level.`] : [`Bé đặt quả cân lên đĩa bên phải cho đến khi cân thăng bằng nhé!`]));
    }
    function add(v){ if(busy || asked) return; Hand.clear(); R.push({kind:'w', v}); sfx.pop(); draw(); check(); }
    function check(){
      const d=tilt();
      if(d<0){ miss++; say(tr('Bên phải nặng hơn rồi! Bé bỏ bớt quả cân ra nhé.','Too heavy! Take some off.'));
        if(miss>=2){ const b=panR.querySelector('.bal-o'); if(b){ b.classList.add('fe-hint'); Hand.tap(b, {ms:2000}); } } return; }
      if(d>0){ if(T.m==='units') say(num(R.length) || String(R.length)); return; }
      level();
    }
    function tapPan(s, i, b){
      if(busy || asked) return; Hand.clear(); const arr = s==='L' ? L : R, o=arr[i];
      if(ALG.includes(T.m)){ tapAlg(s, i, b, o); return; }
      if(T.m!=='eq'){ if(s==='L') { say(tr(`Đây là ${item()[1]}.`, `That's the ${item()[2]}.`)); return; } arr.splice(i,1); sfx.tap(); draw(); if(tilt()===0 && R.length) level(); return; }
      // phương trình: bỏ khối (hộp x không bỏ được)
      if(o.kind==='x'){ animateOnce(b,'mg-no'); say(tr('Hộp x giữ lại để tìm x nhé!','Keep the x box!')); return; }
      arr.splice(i,1); sfx.tap(); draw();
      const d=tilt();
      if(d!==0){ say(tr(s==='L' ? 'Cân nghiêng rồi! Bé bỏ một khối bên phải nữa nhé.' : 'Cân nghiêng rồi! Bé bỏ một khối bên trái nữa nhé.', 'Now remove one from the other side!'));
        if(++miss>=3){ const other = s==='L' ? panR : panL; const t=[...other.querySelectorAll('.bal-o[data-kind="u"]')].pop(); if(t){ t.classList.add('fe-hint'); Hand.tap(t, {ms:2000}); } } return; }
      miss=0;
      if(L.every(o=>o.kind==='x')) askX(); else say(tr('Vẫn thăng bằng! Bỏ tiếp nhé.','Still level! Keep going.'));
    }
    function level(){
      asked=true; sfx.win && sfx.win(); burstAt(scale, 10);
      const w=sum(R), it=item();
      if(T.m==='units' && lv===0){ msg.textContent=tr(`${it[1]} nặng bằng ${w} khối`, `The ${it[2]} weighs ${w} blocks`); say(LANG==='en' ? [`Level! ${w} blocks!`] : [`Thăng bằng rồi! ${it[1]} nặng bằng ${num(w)||w} khối.`]); next(); return; }
      say(tr('Thăng bằng rồi!','It\'s level!'));
      ask(tr(T.m==='units' ? `${it[1]} nặng bằng mấy khối?` : `${it[1]} nặng bao nhiêu?`, T.m==='units' ? `How many blocks?` : `How heavy is it?`), T.w,
        v=> T.m==='units' ? String(v) : T.m==='g' && lv>=4 ? `${v} g` : blFmt(T.m, v), T.m==='g' ? 100 : 1);
    }
    function askX(){
      asked=true; sfx.good && sfx.good();
      const r=sum(R);
      card.querySelector('.bal-eq').textContent = `${T.a>1?T.a:''}x = ${r}`;
      say(T.a>1 ? (LANG==='en' ? [`${T.a} boxes weigh ${r}. How much is one box?`] : [`${T.a} hộp nặng ${r}. Một hộp nặng bao nhiêu?`]) : (LANG==='en' ? [`x equals ${r}!`, 'So x is…?'] : [`Còn lại hộp x bằng ${r} khối.`, 'Vậy x bằng mấy?']));
      ask(tr('x = ?','x = ?'), T.x, v=>String(v), 1);
    }
    function ask(q, want, fmt, step, onRight){
      const box=el('div','bal-q'), row=el('div','bal-opts'); box.append(el('div','', q), row); card.appendChild(box);
      card.querySelectorAll('.bal-q').forEach(q0=>{ if(q0!==box) q0.classList.add('old'); });
      const opts=[want]; for(const v of shuffle([want+step, want-step, want+2*step, want*2])) if(v>0 && opts.length<3 && !opts.includes(v)) opts.push(v);
      shuffle(opts).forEach(v=>{ const b=el('button','bal-opt', fmt(v)); b.dataset.v=v; row.appendChild(b);
        b.dataset.ok = v===want ? '1' : '';
        b.onclick=()=>{ if(busy || box.dataset.done) return; if(v===want){ box.dataset.done='1'; b.classList.add('right'); if(onRight){ sfx.good && sfx.good(); onRight(); return; } msg.textContent = T.m==='eq' ? `x = ${T.x}` : `${item()[1]} = ${fmt(want)}`; next(); return; }
          miss++; sfx.tap(); animateOnce(b,'mg-no'); say(ALG.includes(T.m) ? tr('Bé nhìn lại cân nhé: chia đều số khối cho các hộp.','Look at the scale: share the blocks among the boxes.') : T.m==='eq' && T.a>1 ? tr(`Chia đều ${sum(R)} cho ${T.a} hộp nhé!`, `Share ${sum(R)} among ${T.a} boxes!`) : tr('Bé cộng các quả cân trên đĩa phải nhé!','Add up the weights on the right!'));
          if(miss>=2){ const ok=row.querySelector(`.bal-opt[data-v="${want}"]`); ok.classList.add('fe-hint'); Hand.tap(ok, {ms:2000}); } }; });
    }
    /* ---------- tầng đại số (bản 134) ---------- */
    const mk=(k,n,v)=>Array.from({length:n}, ()=>({kind:k, v}));
    const eqStr=()=> T.m==='sys' ? `${blT(T.a,'x')} + y = ${T.s1}` : `${blSide(T.a,'x', T.m==='neg' ? -T.b : T.b)} = ${blSide(T.c,'x',T.d)}`;
    let stage2=0;   // sys: 0 = chưa bớt cân B, 1 = đã bớt
    function startAlg(){
      stage2=0; algLast=null; algKind=null;
      if(T.m==='sys'){ L=mk('x',T.a).concat(mk('y',1)); R=mk('u',T.s1,1); }
      else { L=mk('x',T.a).concat(T.m==='neg' ? mk('n',T.b,-1) : mk('u',T.b,1)); R=mk('x',T.c).concat(mk('u',T.d,1)); }
      const hint = T.m==='sys' ? tr('Cân B cho biết x + y nặng bằng mấy khối. Bớt đúng chừng đó khỏi cân A thì còn lại gì?','Scale B shows x + y. Take that off scale A – what is left?')
        : T.m==='neg' ? tr('🎈 kéo đĩa lên (−1). Thêm khối vào cả hai đĩa để khử bóng, bỏ hộp x và khối ở hai bên bằng nhau.','🎈 pulls up (−1). Add a block to both pans to cancel a balloon; remove the same from both sides.')
        : tr('Bỏ hộp x hay khối ở hai bên bằng nhau, đến khi một bên chỉ còn hộp x.','Remove the same from both sides until one side has only x boxes.');
      card.innerHTML=`<div class="bal-eq">${T.m==='sys' ? 'A: ' : ''}${eqStr()}</div>`+(T.m==='sys' ? `<div class="bal-eq bal-eqb">B: x + y = ${T.s2} <span class="bal-mini"><span class="bal-x">x</span><span class="bal-x bal-y">y</span> ⚖️ ${T.s2}</span></div>` : '')+`<div class="bal-hint">${hint}</div>`;
      if(T.m==='neg'){ const b=el('button','bal-pick bal-both', `➕ <span class="bal-cube">1</span> ${tr('vào hai đĩa','to both')}`); b.onclick=addBoth; tray.appendChild(b); }
      if(T.m==='sys'){ const b=el('button','bal-pick bal-both', `➖ ${tr('Bớt cân B','Take off B')}`); b.onclick=takeB; tray.appendChild(b); }
      draw();
      say(T.m==='sys' ? (LANG==='en' ? ['Two scales. Use scale B to make scale A simpler!'] : ['Có hai cân. Bé dùng cân B để làm cân A gọn lại nhé!'])
        : T.m==='neg' ? (LANG==='en' ? ['Balloons pull the pan up. Add blocks to both pans to cancel them!'] : ['Bóng bay kéo đĩa lên. Bé thêm khối vào cả hai đĩa để khử bóng nhé!'])
        : (LANG==='en' ? ['There are x boxes on both sides. Remove the same from both sides!'] : ['Hai bên đều có hộp x. Bé bỏ ở hai bên bằng nhau nhé!']));
      if(T.m!=='sys' && L.every(o=>o.kind==='x') && !cnt(R,'x')) later(algCheck, 1200);
    }
    // còn một khối gặp bóng bay trên cùng đĩa thì triệt tiêu (khối + bóng = 0)
    function cancelPairs(arr, pan){ let n=0; while(cnt(arr,'n') && cnt(arr,'u')){ arr.splice(arr.findIndex(o=>o.kind==='n'),1); arr.splice(arr.findIndex(o=>o.kind==='u'),1); n++; } if(n){ burstAt(pan, 6, ['💨']); sfx.pop && sfx.pop(); } return n; }
    function addBoth(){ if(busy || asked) return; Hand.clear(); if(tilt()!==0){ say(tr('Bé cho cân thăng bằng lại trước đã nhé!','Level the scale first!')); return; } L.push({kind:'u', v:1}); R.push({kind:'u', v:1}); sfx.pop && sfx.pop();
      const c1=cancelPairs(L, panL)+cancelPairs(R, panR); draw();
      if(c1) say(tr('Bùm! Khối và bóng bay khử nhau, cân vẫn thăng bằng.','Pop! Block and balloon cancel out, still level.')); algCheck(); }
    function takeB(){ if(busy || asked || stage2) return; stage2=1; Hand.clear();
      // bớt x + y bên trái, s2 khối bên phải
      L.splice(L.findIndex(o=>o.kind==='x'),1); L.splice(L.findIndex(o=>o.kind==='y'),1); R.splice(0, T.s2);
      burstAt(beam, 8, ['✨']); sfx.whoosh && sfx.whoosh(); draw(); tray.innerHTML='';
      say(tr(`Bớt x + y và ${T.s2} khối. Cân A vẫn thăng bằng!`, `Took off x + y and ${T.s2} blocks. Still level!`)); later(algCheck, 500); }
    function tapAlg(s, i, b, o){
      const arr = s==='L' ? L : R, other = s==='L' ? R : L, d0=tilt();
      if(T.m==='sys'){ animateOnce(b,'mg-no'); say(tr('Bé bấm "Bớt cân B" nhé!','Tap "Take off B"!')); const t=tray.querySelector('.bal-both'); if(t) Hand.tap(t,{ms:2000}); return; }
      if(o.kind==='n'){ animateOnce(b,'mg-no'); say(tr('Bóng bay không bỏ được. Bé thêm khối vào cả hai đĩa để khử bóng nhé!','Add a block to both pans to cancel the balloon!')); const t=tray.querySelector('.bal-both'); if(t){ t.classList.add('fe-hint'); Hand.tap(t,{ms:2000}); } return; }
      // cân đang thăng bằng: chỉ bỏ được nếu bên kia cũng có đúng loại đó (để bỏ cùng)
      if(d0===0 && !cnt(other, o.kind)){ animateOnce(b,'mg-no');
        say(o.kind==='x' ? tr('Bên kia hết hộp x rồi, giữ hộp này lại nhé!','No x box on the other side – keep this one!') : tr('Bên kia không còn khối để bỏ cùng, giữ lại nhé!','Nothing to match on the other side – keep it!')); return; }
      // cân đang nghiêng: chỉ bỏ ở bên kia để cân lại (không bỏ thêm cùng bên)
      if(d0!==0 && (s===algLast || o.kind!==algKind)){ animateOnce(b,'mg-no'); say(algKind==='x' ? tr('Bé bỏ một hộp x ở bên kia cho cân lại thăng bằng nhé!','Remove an x box on the other side!') : tr('Bé bỏ một khối ở bên kia cho cân lại thăng bằng nhé!','Remove a block on the other side!')); return; }
      arr.splice(i,1); sfx.tap(); draw(); const d=tilt();
      if(d!==0){ algLast=s; algKind=o.kind; say(o.kind==='x' ? tr('Cân nghiêng rồi! Bỏ một hộp x ở bên kia nữa nhé.','It tips! Remove an x box from the other side.') : tr('Cân nghiêng rồi! Bỏ một khối ở bên kia nữa nhé.','It tips! Remove a block from the other side.'));
        if(++miss>=3){ const t=[...(s==='L' ? panR : panL).querySelectorAll(`.bal-o[data-kind="${o.kind}"]`)].pop(); if(t){ t.classList.add('fe-hint'); Hand.tap(t,{ms:2000}); } } return; }
      algLast=null; miss=0; algCheck();
    }
    let algLast=null, algKind=null;
    // xong khi: cân thăng bằng, trái chỉ còn hộp x, phải chỉ còn khối
    function algCheck(){
      if(tilt()!==0) return;
      const done = L.length && L.every(o=>o.kind==='x') && R.every(o=>o.kind==='u') && !cnt(R,'x');
      if(!done){ if(T.m!=='sys') say(tr('Vẫn thăng bằng! Làm tiếp nhé.','Still level! Keep going.')); return; }
      asked=true; sfx.good && sfx.good(); tray.innerHTML='';
      const k=cnt(L,'x'), r=R.length, want=`${blT(k,'x')} = ${r}`;
      // dòng ký hiệu: đúng, sai dấu, quên bớt
      const wrong = T.m==='sys' ? [`${blT(k,'x')} = ${T.s1}`, `${blT(k+1,'x')} = ${r}`, `x + y = ${r}`]
        : T.m==='neg' ? [`${blT(k,'x')} = ${Math.abs(T.d-T.b)}`, `${blT(T.a,'x')} = ${r}`, `${blT(k,'x')} = ${r+2}`]
        : [`${blT(k,'x')} = ${T.d+T.b}`, `${blT(T.a,'x')} = ${r}`, `${blT(k,'x')} = ${r+1}`];
      askChoice(tr('Cân bây giờ viết bằng ký hiệu là:','Write the scale now in symbols:'), want, wrong, ()=>{
        card.querySelector('.bal-eq').textContent=want;
        later(()=>{ say(k>1 ? tr(`${k} hộp nặng ${r}. Một hộp nặng bao nhiêu?`, `${k} boxes weigh ${r}. One box?`) : tr('Vậy x bằng mấy?','So x is?'));
          ask(tr('x = ?','x = ?'), T.x, v=>String(v), 1, ()=>{
            if(T.m!=='sys'){ msg.textContent=`x = ${T.x}`; next(); return; }
            later(()=>{ say(tr(`Cân B: x + y = ${T.s2}. Vậy y bằng mấy?`, `Scale B: x + y = ${T.s2}. So y is?`));
              ask(tr(`y = ${T.s2} − ${T.x} = ?`, `y = ${T.s2} − ${T.x} = ?`), T.y, v=>String(v), 1, ()=>{ msg.textContent=`x = ${T.x}, y = ${T.y}`; next(); }); }, 600); }); }, 600); });
    }
    function askChoice(q, want, wrongs, onRight){
      const box=el('div','bal-q bal-sym'), row=el('div','bal-opts'); box.append(el('div','', q), row); card.appendChild(box); let m2=0;
      const opts=[want]; for(const w of wrongs) if(opts.length<3 && !opts.includes(w)) opts.push(w);
      shuffle(opts).forEach(v=>{ const b=el('button','bal-opt bal-sopt', v); b.dataset.v=v; if(v===want) b.dataset.ok='1'; row.appendChild(b);
        b.onclick=()=>{ if(busy || box.dataset.done) return; if(v===want){ box.dataset.done='1'; b.classList.add('right'); sfx.good && sfx.good(); onRight(); return; }
          m2++; sfx.tap(); animateOnce(b,'mg-no'); say(tr('Bé đếm lại hộp x và khối còn trên cân nhé!','Count the x boxes and blocks left on the scale!'));
          if(m2>=2){ const ok=row.querySelector('[data-ok="1"]'); ok.classList.add('fe-hint'); Hand.tap(ok,{ms:2000}); } }; });
    }
    function next(){
      busy=true; k++; save();
      later(()=>{ if(k>=BL_N){ ctx.done(tr('Con cân xong hết các món rồi!','All weighed! Well done!')); return; } start(); }, 2200);
    }
    start();
    // kiểm thử
    stage.__auto=async()=>{ if(busy) return;
      if(ALG.includes(T.m)){
        if(!asked){ if(T.m==='sys'){ takeB(); await mwait(600); } else { L=mk('x',T.a-T.c); R=mk('u', T.m==='neg' ? T.d+T.b : T.d-T.b, 1); draw(); algCheck(); } }
        for(let g=0; g<6 && !busy; g++){ const qs=[...card.querySelectorAll('.bal-q:not([data-done])')].pop(); const b=qs && qs.querySelector('[data-ok="1"]'); if(b) b.click(); await mwait(800); }
        return; }
      if(T.m==='eq'){ if(!asked){ while(L.some(o=>o.kind==='u')){ const i=L.findIndex(o=>o.kind==='u'); tapPanRaw('L', i); tapPanRaw('R', R.length-1); await mwait(20); } draw(); if(!asked) askX(); } }
      else if(!asked){ R=[]; let w=T.w; for(const v of BL_W[T.m].slice().reverse()) while(w>=v){ R.push({kind:'w', v}); w-=v; } draw(); level(); }
      const want = T.m==='eq' ? T.x : T.w; const b=card.querySelector(`.bal-opt[data-v="${want}"]`); b && b.click(); };
    const tapPanRaw=(s,i)=>{ (s==='L'?L:R).splice(i,1); };
    stage.__bal=()=>({k, mode, task:Object.assign({}, T), L:sum(L), R:sum(R), asked, nL:L.length, nR:R.length});
  });
}
GAMES.balance = {ic:'⚖️', vi:'Cân thăng bằng', en:'Balance scale', bg:'#a9c3a0', start:startBalance, mascot:false};
