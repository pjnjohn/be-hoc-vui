'use strict';
/* =========================================================
   🍕 TIỆM PIZZA (cửa Đóng vai, bản 118) – bánh tròn chia miếng, mỗi tiệm 4 khách.
   - Mầm non – lớp 2: CHIA ĐỀU. Có vài bạn ngồi quanh bàn; bé chạm đĩa của bạn nào thì một miếng bánh bay sang đĩa đó
     (chạm miếng trong đĩa để lấy lại). Hết bánh mà các bạn bằng nhau là xong. Lớp 1–2 hỏi thêm "Mỗi bạn được mấy miếng?".
   - Lớp 3: "một phần mấy": khách xin 1/n cái bánh → bé chọn cắt thành n phần bằng nhau rồi chạm 1 miếng.
   - Lớp 4: phân số a/b: chọn cắt b phần, chạm a miếng.
   - Lớp 5: phân số bằng nhau: bánh đã cắt sẵn (vd 8 miếng), khách xin 1/2, 3/4 → chạm 4, 6 miếng.
   - Lớp 6+: phần trăm và phân số của một số: bánh 8 / 10 / 12 miếng, khách xin 25%, 50%, 75%, 2/3 cái bánh…
   - Sai: không phạt, gấu giải thích; sai 2 lần bàn tay chỉ. Chơi tự do theo Mini.run, lưu chỗ làm dở.
   - MG3 (bản 296): 🥦 Pizza rau củ khách gọi HAI PHẦN khác nhau trên một bánh (m:'half', đếm số miếng, đặt ở đâu cũng được);
     🍍 Pizza trái cây (mầm non → lớp 5) bé TỰ LÀM (m:'free'): rắc gì cũng được rồi đặt tên bằng hình; bánh nằm trên kệ "Bé làm".
   ========================================================= */
const PI_SHOPS = [
  {id:'cheese', ic:'🧀', vi:'Pizza phô mai', en:'Cheese pizza', top:['🧀'], crust:'#f2c46d', sauce:'#ffe08a'},
  {id:'tomato', ic:'🍅', vi:'Pizza cà chua', en:'Tomato pizza', top:['🍅','🌿'], crust:'#eab866', sauce:'#ef6c4c'},
  {id:'mushroom', ic:'🍄', vi:'Pizza nấm', en:'Mushroom pizza', top:['🍄','🧀'], crust:'#e9b765', sauce:'#f4a261'},
  {id:'veggie', ic:'🥦', vi:'Pizza rau củ', en:'Veggie pizza', top:['🥦','🌽'], crust:'#efc06a', sauce:'#f08a5d', tw:()=>true},
  {id:'fruit', ic:'🍍', vi:'Pizza trái cây', en:'Fruit pizza', top:['🍍','🍓'], crust:'#f3cf86', sauce:'#ffd6e0', tw:lv=>lv<=5}
];
const PI_GUESTS = ['🐶','🐱','🐰','🐻','🐼','🦊','🐯','🐨','🐷','🐵','🐸','🐧'];
const PI_N = 4;
const piMode = lv => lv<=2 ? 'share' : lv===3 ? 'unit' : lv===4 ? 'frac' : lv===5 ? 'equiv' : 'pct';
/* đơn của khách */
function piOrder(lv){
  const m=piMode(lv);
  if(m==='share'){ const f = lv===0 ? randInt(2,3) : randInt(2,4), each = lv===0 ? randInt(1,2) : randInt(1, Math.floor(12/f)); return {m, friends:f, slices:f*each, each}; }
  if(m==='unit'){ const n=pick([2,3,4,6,8]); return {m, a:1, b:n, cut:null, want:1}; }
  if(m==='frac'){ const b=pick([3,4,5,6,8]), a=randInt(1,b-1); return {m, a, b, cut:null, want:a}; }
  if(m==='equiv'){ const [a,b,c]=pick([[1,2,4],[1,2,6],[1,2,8],[1,3,6],[2,3,6],[1,4,8],[3,4,8],[1,2,10],[2,5,10],[1,3,12],[3,4,12],[5,6,12]]); return {m, a, b, cut:c, want:a*c/b}; }
  const [txt,num,den,cut]=pick([['25%',1,4,8],['50%',1,2,8],['75%',3,4,8],['50%',1,2,10],['20%',1,5,10],['40%',2,5,10],['60%',3,5,10],['25%',1,4,12],['2/3',2,3,12],['5/6',5,6,12],['3/4',3,4,12],['30%',3,10,10]]);
  return {m, txt, a:num, b:den, cut, want:num*cut/den};
}
const PI_VEG = [['🥦','bông cải','broccoli'],['🌽','bắp','corn'],['🍅','cà chua','tomato'],['🍄','nấm','mushroom']];
const PI_FRU = [['🍍','thơm','pineapple'],['🍓','dâu','strawberry'],['🍌','chuối','banana'],['🍇','nho','grapes'],['🍒','anh đào','cherries'],['🥝','kiwi','kiwi']];
const PI_NAMES = [['🌈','Cầu Vồng','Rainbow'],['⭐','Ngôi Sao','Star'],['☀️','Mặt Trời','Sunny'],['🌸','Hoa Xinh','Flower'],['🚀','Tên Lửa','Rocket'],['🐻','Gấu Con','Little Bear']];
/* đơn hai phần: a/b bánh món thứ nhất, còn lại món thứ hai */
function piHalf(lv){
  const [a,b,cut,la,lb]=pick(lv===0 ? [[1,2,2],[1,2,4],[1,2,4]] : lv<=2 ? [[1,2,4],[1,2,6],[1,2,8]] : lv===3 ? [[1,2,6],[1,2,8],[1,4,4],[1,3,3],[1,4,8]] : lv<=5 ? [[1,4,8],[3,4,8],[1,3,6],[2,3,6],[2,5,10],[1,6,12],[3,8,8]] : [[1,4,8,'25%','75%'],[1,2,10,'50%','50%'],[1,5,10,'20%','80%'],[2,5,10,'40%','60%'],[3,10,10,'30%','70%']]);
  const [x,y]=shuffle([0,1,2,3]); return {m:'half', a, b, cut, la, lb, x, y, nx:a*cut/b, ny:cut-a*cut/b};
}
const PI_FREE = 3;
const piOrders = (sid, lv) => sid==='veggie' ? Array.from({length:PI_N}, ()=>piHalf(lv)) : sid==='fruit' && lv<=5 ? Array.from({length:PI_FREE}, ()=>({m:'free', cut:8, t:Array(8).fill(-1)})) : Array.from({length:PI_N}, ()=>piOrder(lv));
function piSVG(n, shop, sel, gone, tops){
  // bánh tròn n miếng; sel: tập miếng đang chọn; gone: miếng đã lấy đi
  const R=100, parts=[];
  for(let i=0;i<n;i++){ const a0=-Math.PI/2+i*2*Math.PI/n, a1=a0+2*Math.PI/n, big=n===1?1:0;
    const p = n===1 ? `M${R} ${R-92}A92 92 0 1 1 ${R-0.01} ${R-92}Z` : `M${R} ${R}L${R+92*Math.cos(a0)} ${R+92*Math.sin(a0)}A92 92 0 ${big} 1 ${R+92*Math.cos(a1)} ${R+92*Math.sin(a1)}Z`;
    const mid=(a0+a1)/2, cx=R+55*Math.cos(mid), cy=R+55*Math.sin(mid);
    parts.push(`<g class="pi-sl${sel&&sel.has(i)?' on':''}${gone&&gone.has(i)?' gone':''}" data-i="${i}"><path d="${p}" fill="${shop.crust}" stroke="#b07a2e" stroke-width="3"/>`+
      `<path d="${p}" fill="${shop.sauce}" transform="translate(${R} ${R}) scale(.84) translate(${-R} ${-R})"/>`+
      `<text x="${cx}" y="${cy}" font-size="${n>8?18:24}" text-anchor="middle" dominant-baseline="central">${tops ? tops[i]||'' : shop.top[i%shop.top.length]}</text></g>`); }
  return `<svg viewBox="0 0 200 200" class="pi-svg">${parts.join('')}</svg>`;
}
const fracHTML = (a,b) => `<span class="pi-fr"><b>${a}</b><i></i><b>${b}</b></span>`;
function startPizza(stage){
  return Mini.run(stage, 'pizza', PI_SHOPS, ctx=>{
    const shop=ctx.sc, lv=Mini.lv('pizza'), mode=piMode(lv);
    const root=el('div','mg pi'), wrap=el('div','mg-wrap'), board=el('div','mg-board pi-board');
    root.append(Mini.head(ctx, `${shop.ic} ${tr(shop.vi, shop.en)}`), wrap); wrap.appendChild(board); stage.appendChild(root);
    ctx.off.push(Mini.fitStretch(wrap, board));   // bố cục 2026-12-14: bảng giãn theo màn
    const prog=ctx.prog||{};
    let orders=prog.orders || piOrders(shop.id, lv), k=Math.max(0,(prog.step||1)-1), guests=prog.guests || shuffle(PI_GUESTS.slice());
    const save=()=>ctx.save({step:k+1, orders, guests});
    const pie=el('div','pi-pie'), side=el('div','pi-side'), card=el('div','pi-card'), tools=el('div','pi-tools'), table=el('div','pi-table'), msg=el('div','pi-msg'), queue=el('div','pi-queue');
    side.append(queue, card, tools, msg); board.append(pie, table, side);
    let O, cut, sel, gone, plates, miss=0, busy=false, cur=0;
    const two=()=>O.m==='half' || O.m==='free', SET=()=>O.m==='free' ? PI_FRU : PI_VEG, count=v=>O.t.filter(x=>x===v).length;
    const ord=()=>orders[k];
    function drawPie(){ if(two()){ pie.innerHTML=piSVG(cut, shop, null, gone, O.t.map(v=>v<0 ? '' : SET()[v][0])); return; } pie.innerHTML = cut ? piSVG(cut, shop, sel, gone) : piSVG(1, shop); }
    function start(){
      O=ord(); miss=0; busy=false; Hand.clear(); msg.textContent=''; tools.innerHTML=''; table.innerHTML=''; sel=new Set(); gone=new Set(); plates=[];
      queue.innerHTML=''; orders.forEach((_,i)=>queue.appendChild(el('span', i<k?'done':i===k?'cur':'', i<k?'😋':guests[i % guests.length])));
      board.classList.toggle('share', O.m==='share');
      if(O.m==='share'){
        cut=O.slices; drawPie();
        const who=guests.slice(k, k+O.friends).concat(guests).slice(0, O.friends);
        card.innerHTML=`<div class="pi-ask">${tr(`Chia đều cho ${O.friends} bạn`, `Share fairly with ${O.friends} friends`)}</div>`;
        who.forEach((g,i)=>{ const p=el('button','pi-plate', `<span class="pi-g">${g}</span><span class="pi-on"></span>`); p.dataset.i=i; p.onclick=e=>{ if(e.target.closest('.pi-bit')) return; give(i); }; table.appendChild(p); plates.push({el:p, n:0}); });
        say(LANG==='en' ? [`Share the pizza fairly with ${O.friends} friends! Tap a plate to give a slice.`] : [`Có ${O.friends} bạn. Bé chia đều bánh cho các bạn nhé! Chạm vào đĩa để đưa bánh.`]);
        return; }
      if(two()){ cut=O.cut; if(!O.t) O.t=Array(cut).fill(-1); tops(); return; }
      cut = O.cut || null; drawPie();
      const ask = O.m==='pct' ? `<b class="pi-big">${O.txt}</b>` : fracHTML(O.a, O.b);
      card.innerHTML=`<div class="pi-ask">${tr('Cho mình','I want')} ${ask} ${tr('cái bánh','of the pizza')}</div>`;
      if(cut) card.insertAdjacentHTML('beforeend', `<div class="pi-note">${tr(`Bánh có ${cut} miếng bằng nhau`, `The pizza has ${cut} equal slices`)}</div>`);
      if(!cut){ // lớp 3–4: tự chọn cắt
        const opts=shuffle([O.b].concat(shuffle([2,3,4,5,6,8].filter(n=>n!==O.b)).slice(0,3)));
        opts.forEach(n=>{ const b=el('button','pi-cut', `🔪 ${n}`); b.dataset.n=n; b.setAttribute('aria-label', tr(`cắt ${n} phần`, `cut ${n}`)); b.onclick=()=>chooseCut(n, b); tools.appendChild(b); });
        say(LANG==='en' ? [`I'd like ${O.a} ${O.a>1?'pieces':'piece'} out of ${O.b} equal pieces. How many pieces should we cut?`] : [`Cho mình ${O.a} phần ${O.b} cái bánh.`, `Bé cắt bánh thành mấy phần bằng nhau nhỉ?`]);
      } else { addServe(); say(O.m==='pct' ? (LANG==='en' ? [`${O.txt} of the pizza, please!`] : [`Cho mình ${O.txt.includes('%') ? O.txt.replace('%',' phần trăm') : O.txt.replace('/',' phần ')} cái bánh.`, 'Bé chạm chọn số miếng nhé!'])
        : (LANG==='en' ? [`${O.a} out of ${O.b}, please! The pizza has ${cut} pieces.`] : [`Cho mình ${O.a} phần ${O.b} cái bánh.`, `Bánh có ${cut} miếng, bé chọn mấy miếng nhỉ?`])); }
    }
    /* rắc món lên từng miếng (hai phần / bé tự làm). Lời: CHỜ DUYỆT */
    function tops(){
      const free=O.m==='free', S=SET(), L=free ? S.map((_,i)=>i) : [O.x, O.y]; cur=L[0]; drawPie();
      const lab=t=>typeof t==='string' ? `<b class="pi-big">${t}</b>` : t;
      card.innerHTML = free ? `<div class="pi-ask">${tr('Pizza của bé','My own pizza')}</div>` : `<div class="pi-ask pi-2">${lab(O.la || fracHTML(O.a,O.b))} ${S[O.x][0]} <i>+</i> ${lab(O.lb || fracHTML(O.b-O.a,O.b))} ${S[O.y][0]}</div>`;
      const row=el('div','pi-tops'); L.forEach(i=>{ const b=el('button','pi-top'+(i===cur?' on':''), S[i][0]); b.dataset.v=i; b.setAttribute('aria-label', tr(S[i][1],S[i][2])); b.onclick=()=>{ if(busy) return; cur=i; sfx.tap(); Hand.clear(); row.querySelectorAll('.pi-top').forEach(x=>x.classList.toggle('on', x===b)); say(biSay(S[i][1], S[i][2])); }; row.appendChild(b); }); tools.appendChild(row);
      const s=el('button','pi-serve', free ? tr('✅ Xong','✅ Done') : `✅ ${tr('Giao bánh','Serve')}`); s.onclick=free ? nameIt : serve2; tools.appendChild(s);
      if(free) say(tr('Con làm pizza theo ý mình nhé! Chọn trái cây rồi chạm vào từng miếng.','Make your own pizza! Pick a fruit, then tap the slices.'));
      else { const half=O.a*2===O.b && !O.la, w=t=>t.replace('%',' phần trăm'); say(LANG==='en' ? [half ? `Half ${S[O.x][2]}, half ${S[O.y][2]}, please!` : `${O.la || O.a+' out of '+O.b} ${S[O.x][2]}, the rest ${S[O.y][2]}, please!`] : [half ? `Cho mình một nửa ${S[O.x][1]}, một nửa ${S[O.y][1]} nhé!` : `Cho mình ${O.la ? w(O.la) : O.a+' phần '+O.b} ${S[O.x][1]}, còn lại là ${S[O.y][1]} nhé!`]); }
    }
    function sprinkle(i){ O.t[i] = O.t[i]===cur ? -1 : cur; sfx.pop(); drawPie(); save(); msg.textContent = O.m==='free' ? '' : [O.x, O.y].map(v=>`${SET()[v][0]} ${count(v)}`).join('   '); }
    function serve2(){
      if(busy) return; Hand.clear(); const S=SET(), nx=count(O.x), ny=count(O.y);
      if(nx===O.nx && ny===O.ny){ done(); return; }
      miss++; sfx.tap(); animateOnce(pie,'mg-no'); const why=tr(`Bánh có ${cut} miếng: ${O.nx} miếng ${S[O.x][1]}, ${O.ny} miếng ${S[O.y][1]}.`, `${cut} slices: ${O.nx} ${S[O.x][2]}, ${O.ny} ${S[O.y][2]}.`);
      say(miss>=2 ? why : nx+ny<cut ? tr('Còn miếng chưa có gì. Bé rắc thêm nhé!','Some slices are empty. Add more!') : tr('Hai phần chưa đúng lời khách. Bé đếm lại nhé!','Not quite what the guest asked. Count again!'));
      if(miss>=2){ msg.textContent=why; const b=tools.querySelector(`.pi-top[data-v="${nx<O.nx ? O.x : O.y}"]`); if(b) Hand.tap(b, {ms:2200}); }
    }
    function nameIt(){
      if(busy) return; if(O.t.every(v=>v<0)){ say(tr('Con rắc ít nhất một miếng nhé!','Put fruit on at least one slice!')); return; }
      sfx.tap(); tools.innerHTML=''; const row=el('div','pi-tops'); card.innerHTML=`<div class="pi-ask">${tr('Đặt tên cho bánh','Name your pizza')}</div>`; say(tr('Con đặt tên bánh là gì? Chọn một hình nhé!','What is it called? Pick a picture!'));
      PI_NAMES.forEach((n,i)=>{ const b=el('button','pi-top nm', n[0]); b.dataset.n=i; b.setAttribute('aria-label', tr(n[1],n[2])); b.onclick=()=>{ if(busy) return; O.n=i; O.mid=Mini.keep('pizza', {id:O.mid, sc:'fruit', d:{t:O.t.slice(), n:i}}); tools.innerHTML='';
        card.innerHTML=`<div class="pi-ask">${n[0]} Pizza ${tr(n[1],n[2])}</div>`; const S=SET(), have=S.map((s,v)=>[count(v), s]).filter(x=>x[0]);
        done(LANG==='en' ? [`${n[2]} pizza! ${have.map(x=>`${x[0]} ${x[1][2]}`).join(', ')}.`, 'Yummy! May I have a slice?'] : [`Pizza ${n[1]}! Có ${have.map(x=>`${x[0]} miếng ${x[1][1]}`).join(', ')}.`, 'Ngon quá, cho mình xin một miếng nhé!'], 5200); }; row.appendChild(b); }); tools.appendChild(row);
    }
    function addServe(){ tools.innerHTML=''; const s=el('button','pi-serve', `✅ ${tr('Giao bánh','Serve')}`); s.onclick=serve; tools.appendChild(s); }
    function chooseCut(n, b){
      if(busy) return; Hand.clear();
      if(n!==O.b){ miss++; sfx.tap(); animateOnce(b,'mg-no'); say(LANG==='en' ? [`${O.a} out of ${O.b} means cut into ${O.b} equal pieces.`] : [`${O.a} phần ${O.b} là cắt bánh thành ${O.b} phần bằng nhau.`]);
        if(miss>=2){ const ok=tools.querySelector(`.pi-cut[data-n="${O.b}"]`); ok.classList.add('fe-hint'); Hand.tap(ok, {ms:2200}); } return; }
      miss=0; sfx.pop(); cut=n; drawPie(); animateOnce(pie,'mg-pop'); addServe();
      say(LANG==='en' ? [`${n} equal pieces! Now pick ${O.a}.`] : [`Bánh có ${n} phần bằng nhau rồi! Bé chạm chọn ${O.a} miếng nhé.`]);
    }
    pie.addEventListener('click', e=>{ const g=e.target.closest('.pi-sl'); if(!g || busy || O.m==='share' || !cut) return; const i=+g.dataset.i; if(two()){ if(tools.querySelector('.pi-serve')) sprinkle(i); return; }
      if(sel.has(i)) sel.delete(i); else sel.add(i); sfx.tap(); drawPie(); msg.innerHTML = cut ? `${fracHTML(sel.size, cut)}` : ''; });
    function serve(){
      if(busy) return; Hand.clear(); const n=sel.size;
      if(n!==O.want){ miss++; sfx.tap(); animateOnce(pie,'mg-no');
        const why = O.m==='equiv' ? tr(`${O.a}/${O.b} cái bánh bằng ${O.want}/${cut}: bé chọn ${O.want} miếng.`, `${O.a}/${O.b} equals ${O.want}/${cut}.`)
          : O.m==='pct' ? tr(`${O.txt} của ${cut} miếng là ${O.want} miếng.`, `${O.txt} of ${cut} is ${O.want}.`) : tr(`Khách cần ${O.a} miếng.`, `${O.a} pieces, please.`);
        say(miss>=2 ? why : tr(n>O.want ? 'Nhiều quá rồi! Bé đếm lại nhé.' : 'Chưa đủ đâu! Bé đếm lại nhé.', n>O.want ? 'Too much!' : 'Not enough!'));
        if(miss>=2){ msg.textContent=why; const s=tools.querySelector('.pi-serve'); s && s.classList.add('fe-hint'); } return; }
      done();
    }
    function give(i){
      if(busy) return; Hand.clear();
      const left=[...Array(cut).keys()].filter(j=>!gone.has(j)); if(!left.length) return;
      const j=left[left.length-1]; gone.add(j); drawPie(); const p=plates[i]; p.n++; sfx.pop();
      const bit=el('span','pi-bit','🍕'); bit.onclick=e=>{ e.stopPropagation(); if(busy) return; bit.remove(); p.n--; gone.delete([...gone].pop()); drawPie(); sfx.tap(); };
      p.el.querySelector('.pi-on').appendChild(bit); say(rcNumPi(p.n));
      if(gone.size===cut){ const ns=plates.map(p=>p.n);
        if(ns.every(v=>v===ns[0])){ if(lv===0) done(); else askEach(); }
        else { miss++; sfx.tap(); const lo=plates.reduce((a,b)=>b.n<a.n?b:a), hi=plates.reduce((a,b)=>b.n>a.n?b:a); animateOnce(lo.el,'mg-no');
          say(LANG==='en' ? ['Not fair! Some friends have more. Tap a slice on a plate to take it back.'] : ['Chưa đều rồi! Có bạn nhiều, có bạn ít.', 'Bé chạm miếng bánh trong đĩa để lấy lại nhé.']);
          if(miss>=2){ const b=hi.el.querySelector('.pi-bit'); if(b){ b.classList.add('fe-hint'); Hand.tap(b, {ms:2200}); } } } }
    }
    const rcNumPi = n => (num(n) || String(n));
    function askEach(){
      busy=true; const ask=el('div','pi-q'), row=el('div','pi-opts');
      ask.append(el('div','', tr(`${cut} miếng chia đều cho ${O.friends} bạn. Mỗi bạn được mấy miếng?`, `${cut} slices shared by ${O.friends}. How many each?`)), row); card.appendChild(ask);
      say(LANG==='en' ? [`How many slices does each friend get?`] : [`Mỗi bạn được mấy miếng nhỉ?`]);
      const opts=[O.each]; for(const v of shuffle([O.each+1, O.each-1, O.each+2])) if(v>=1 && opts.length<3 && !opts.includes(v)) opts.push(v);
      shuffle(opts).forEach(v=>{ const b=el('button','pi-opt', String(v)); b.dataset.v=v; row.appendChild(b);
        b.onclick=()=>{ if(v===O.each){ b.classList.add('right'); msg.textContent=`${cut} : ${O.friends} = ${O.each}`; busy=false; done(); }
          else { sfx.tap(); animateOnce(b,'mg-no'); say(tr('Bé đếm số miếng trong một đĩa nhé!','Count the slices on one plate!')); } }; });
    }
    function done(line, ms){
      busy=true; sfx.win && sfx.win(); burstAt(pie, 14);
      if(O.m!=='share' && !two()){ sel.forEach(i=>gone.add(i)); sel=new Set(); drawPie(); }
      say(line ? line : LANG==='en' ? ['Yummy! Thank you!'] : ['Đúng rồi! Ngon quá, cảm ơn bé!']);
      k++; save();
      later(()=>{ if(k>=orders.length){ ctx.done(orders[0].m==='free' ? tr('Con tự làm được mấy chiếc pizza rồi!','You made your very own pizzas!') : tr('Tiệm pizza phục vụ xong hết khách rồi!','Every customer is happy!')); return; } start(); }, ms||2200);
    }
    start();
    // kiểm thử
    stage.__auto=async()=>{ if(busy) return;
      if(two()){ const nm=tools.querySelector('.pi-top.nm'); if(nm){ nm.click(); return; } O.t=O.t.map((_,i)=>O.m==='free' ? i%3 : i<O.nx ? O.x : O.y); drawPie(); tools.querySelector('.pi-serve').click(); return; }
      if(O.m==='share'){ while(gone.size<cut){ give(gone.size % O.friends); await mwait(30); } const b=card.querySelector(`.pi-opt[data-v="${O.each}"]`); b && b.click(); return; }
      if(!cut){ tools.querySelector(`.pi-cut[data-n="${O.b}"]`).click(); await mwait(50); }
      sel=new Set([...Array(O.want).keys()]); drawPie(); tools.querySelector('.pi-serve').click(); };
    stage.__pizza=()=>({k, mode, order:Object.assign({}, ord()), cut, sel:sel?sel.size:0, gone:gone?gone.size:0});
  });
}
Mini.shelf.pizza = {ic:it=>'🍕'+PI_NAMES[it.d.n][0], prog:it=>({orders:[{m:'free', cut:8, t:it.d.t.slice(), mid:it.id}].concat(Array.from({length:PI_FREE-1}, ()=>({m:'free', cut:8, t:Array(8).fill(-1)})))})};
GAMES.pizza = {ic:'🍕', vi:'Tiệm pizza', en:'Pizza shop', bg:'#e9a66b', start:startPizza, mascot:false};
