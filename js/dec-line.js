'use strict';
/* =========================================================
   🔎 SỐ THẬP PHÂN VÀ PHẦN TRĂM LỚP 5 (bản 382, GC4e) – sáu kiểu bài trong ➗ Toán theo lớp
   - zoom: trục 0–1 chia 10; chạm một đoạn thì đoạn đó phóng to thành 10 phần nhỏ, rồi đặt cọc.
   - dplace: bảng hàng – đưa chữ số vào cột đơn vị, phần mười, phần trăm, phần nghìn.
   - dcmp: ba cặp số, mỗi cặp bẫy một kiểu hiểu sai (dài hơn, ngắn hơn, số 0). Nhầm cặp nào thì sổ ôn ghi đúng kiểu đó.
   - dbear: Gấu làm ba bài, đúng một bài nhầm (khoảng 1/6 số bài so sánh).
   - pgrid: tô lưới 100 ô. pbar: trục kép phần trăm – số lượng. Chỉ hai dạng của lớp 5: tỉ số phần trăm của hai số, giá trị phần trăm của một số.
   Phần trăm tới sau khi đã làm 2 bài số thập phân (khoá decLine, riêng từng bé); đây là thứ tự, không phải khoá.
   sp:'dec' + key 'dec:…' / 'pct:…': ôn giãn cách 1 – 3 – 7 ngày bằng bài mới. Không đồng hồ, không âm báo sai, lời không gọi "Bé". Tiền tố CSS dl-. Mọi lời: CHỜ DUYỆT.
   ========================================================= */
const DecLab = {
  DEC:['zoom','place','cmp','zoom','cmp','place'], PCT:['grid','bar'], TRAPS:['longer','shorter','zero'],
  n(){ const s=store.get('decLine', null); return s && Number.isFinite(s.n) ? Math.max(0, s.n|0) : 0; },
  done(){ store.set('decLine', {n:Math.min(99, this.n()+1)}); },
  T:{zoom:['Số thập phân trên trục số','Decimals on a number line'], place:['Hàng của số thập phân','Decimal place value'], cmp:['So sánh, sắp xếp số thập phân','Comparing decimals'], grid:['Tỉ số, tỉ số phần trăm','Ratios and percentages'], bar:['Giải toán về tỉ số phần trăm','Percentage problems']},
  say:x=>decSay(String(r3(x))),
  /* cặp bẫy: big > small; longer = số ngắn lớn hơn, shorter = số dài lớn hơn, zero = có số 0 ngay sau dấu phẩy */
  pair(k){ const w=Math.random()<.5 ? 0 : randInt(1,9);
    if(k==='longer'){ const d=randInt(2,9), e=randInt(1,d-1); return {k, big:r3(w+d/10), small:r3(w+e/10+randInt(1,9)/100)}; }
    if(k==='shorter'){ const d=randInt(1,9), h=randInt(1,9); return {k, big:r3(w+d/10+h/100), small:r3(w+d/10)}; }
    const d=randInt(1,9); return {k:'zero', big:r3(w+d/10), small:r3(w+d/100)}; },
  dg:(x,i)=>Math.floor(Math.round(x*1000)/(i===1 ? 100 : 10))%10,
  tip(p){ const a=this.dg(p.big,1), b=this.dg(p.small,1);
    return p.k==='shorter' ? tr(`Hai số cùng có ${a} phần mười. ${dec(p.big)} còn thêm ${this.dg(p.big,2)} phần trăm.`, `Both have ${a} tenths. ${dec(p.big)} has ${this.dg(p.big,2)} hundredths more.`)
      : tr(`So hàng phần mười trước: ${dec(p.big)} có ${a} phần mười, ${dec(p.small)} có ${b} phần mười.`, `Compare the tenths first: ${dec(p.big)} has ${a}, ${dec(p.small)} has ${b}.`); },
  /* một dòng lời giải của Gấu: ok = đúng */
  line(k, ok){ const p=this.pair(k), a=dec(p.big), b=dec(p.small), t=this.dg(p.big,1), s=this.dg(p.small,1);
    if(ok) return {k, ok, x:p.big, y:p.small, s:'>', why:k==='shorter' ? tr(`có thêm ${this.dg(p.big,2)} phần trăm`,`it has ${this.dg(p.big,2)} more hundredths`) : tr(`${t} phần mười lớn hơn ${s} phần mười`,`${t} tenths is more than ${s} tenths`), tip:this.tip(p)};
    const f=x=>String(r3(x)).split('.')[1];
    return k==='zero' ? {k, ok, x:p.small, y:p.big, s:'=', why:tr('số 0 không có giá trị','the 0 does not count'), tip:this.tip(p)} : {k, ok, x:p.small, y:p.big, s:'>', why:k==='longer' ? `${+f(p.small)} > ${+f(p.big)}` : tr('số ngắn hơn thì lớn hơn','the shorter number is bigger'), tip:this.tip(p)}; },
  make(sk){ const q=h=>`<span class="flx-q">${h}</span>`, base=(fmt, key, T, x)=>Object.assign({fmt, sp:'dec', key, topic:tr(...this.T[T])}, x);
    if(sk==='zoom'){ const one=Math.random()<.2; let v; do{ v=one ? randInt(1,9)*10 : randInt(1,99); }while(!one && v%10===0); const x=v/100, t=Math.floor(v/10), d=dec(x);
      return base('zoom', 'dec:zoom', 'zoom', {v, dig:one ? 1 : 2, show:q(tr(`<b>${d}</b> nằm ở đâu?`,`Where is <b>${d}</b>?`)),
        ask:one ? tr(`${this.say(x)} nằm ở đâu trên trục? Chạm vào trục để đặt cọc nhé!`,`Where is ${this.say(x)}? Tap the line to put the peg!`) : tr(`${this.say(x)} nằm trong đoạn nào? Chạm vào đoạn đó để phóng to, rồi đặt cọc nhé!`,`Which part holds ${this.say(x)}? Tap that part to zoom in, then put the peg!`),
        tip:one ? tr(`Từ 0 đến 1 có 10 phần, mỗi phần là một phần mười. Đếm ${t} phần.`,`From 0 to 1 there are 10 tenths. Count ${t}.`) : tr(`${d} có ${t} phần mười, nên nằm giữa ${dec(t/10)} và ${dec((t+1)/10)}.`,`${d} has ${t} tenths, so it is between ${dec(t/10)} and ${dec((t+1)/10)}.`), tip2:tr(`Từ ${dec(t/10)} đếm thêm ${v%10} vạch nhỏ.`,`From ${dec(t/10)}, count ${v%10} small marks.`),
        note:one ? tr(`${d} là ${t} phần mười.`,`${d} is ${t} tenths.`) : tr(`${dec(t/10)} &lt; ${d} &lt; ${dec((t+1)/10)}`,`${dec(t/10)} &lt; ${d} &lt; ${dec((t+1)/10)}`), rightSay:one ? tr(`${this.say(x)} là ${t} phần mười.`,`${this.say(x)} is ${t} tenths.`) : tr(`${this.say(x)} là ${t} phần mười và ${v%10} phần trăm.`,`${this.say(x)} is ${t} tenths and ${v%10} hundredths.`)}); }
    if(sk==='place'){ const D=shuffle([1,2,3,4,5,6,7,8,9]).slice(0,4), z=pick([1,2,-1]); if(z>0) D[z]=0; const U=this.cols(), L=shuffle(D.map((d,i)=>[d,i]).filter(x=>x[0])).map(([d,i])=>`${d} ${U[i]}`), v=+`${D[0]}.${D.slice(1).join('')}`;
      return base('dplace', 'dec:place', 'place', {D, show:q(tr(`Số gồm ${L.join(', ')}`,`The number has ${L.join(', ')}`)), ask:tr(`Số gồm ${L.join(', ')}. Đưa mỗi chữ số vào đúng cột nhé!`,`The number has ${L.join(', ')}. Put each digit in its column!`),
        tip:tr('Sau dấu phẩy lần lượt là phần mười, phần trăm, phần nghìn. Hàng nào không có thì viết số 0.','After the point come tenths, hundredths, thousandths. Write 0 for a missing place.'), note:`${dec(v)}`, rightSay:tr(`Số đó là ${this.say(v)}.`,`The number is ${this.say(v)}.`)}); }
    if(sk==='bear'){ const bad=rnd(3), L=shuffle(shuffle(this.TRAPS).map((k,i)=>this.line(k, i!==bad))), w=L.find(x=>!x.ok);
      return base('dbear', 'dec:bear', 'cmp', {L, show:q(tr('🐻 Gấu làm 3 bài, có 1 bài nhầm','🐻 Bear did 3 sums. One is wrong')), ask:tr('Gấu làm ba bài so sánh, có một bài nhầm. Bài nào nhầm nhỉ?','Bear compared three pairs. One is wrong. Which one?'),
        tip:tr('Xem hàng phần mười của từng cặp số trước.','Look at the tenths in each pair first.'), note:w.tip, rightSay:w.tip}); }
    if(sk==='cmp' || this.TRAPS.includes(sk)){ const one=sk!=='cmp', K=one ? [sk,sk,sk] : shuffle(this.TRAPS), P=[], S=new Set(); K.forEach(k=>{ let p; do p=this.pair(k); while(S.has(p.big+'|'+p.small)); S.add(p.big+'|'+p.small); P.push(Object.assign(p, {f:rnd(2)})); });
      return base('dcmp', 'dec:'+sk, 'cmp', {P, show:q(tr('Chạm số lớn hơn','Tap the bigger number')), ask:tr('Trong mỗi cặp, chạm vào số lớn hơn nhé!','In each pair, tap the bigger number!'), tip:tr('So hàng phần mười trước, rồi mới tới hàng phần trăm.','Compare the tenths first, then the hundredths.'), rightSay:tr('So từ hàng lớn tới hàng nhỏ, không so số nào dài hơn.','Compare from the biggest place. Length does not matter.')}); }
    if(sk==='grid'){ if(Math.random()<.4){ const p=randInt(1,19)*5; return base('pgrid', 'pct:grid', 'grid', {p, show:q(tr(`Tô <b>${p}%</b> của lưới`,`Colour <b>${p}%</b> of the grid`)), ask:tr(`Lưới có 100 ô. Tô ${p} phần trăm của lưới nhé!`,`The grid has 100 squares. Colour ${p} percent!`), tip:tr(`${p}% là ${p} ô trong 100 ô. Mỗi hàng có 10 ô.`,`${p}% is ${p} out of 100 squares. Each row has 10.`), note:tr(`${p}% = ${dec(p/100)}`,`${p}% = ${dec(p/100)}`), rightSay:tr(`${p} ô trong 100 ô là ${p} phần trăm.`,`${p} out of 100 is ${p} percent.`)}); }
      const b=pick([10,20]), a=randInt(1,b-1), k=100/b, p=a*k; return base('pgrid', 'pct:grid', 'grid', {p, show:q(tr(`${b} viên bi, ${a} viên đỏ. Bi đỏ chiếm mấy phần trăm?`,`${b} marbles, ${a} red. What percent are red?`)), ask:tr(`Có ${b} viên bi, trong đó ${a} viên đỏ. Bi đỏ chiếm bao nhiêu phần trăm? Tô số ô đó trên lưới nhé!`,`There are ${b} marbles and ${a} are red. What percent are red? Colour that many squares!`),
        tip:tr(`100 gấp ${k} lần ${b}. Vậy mỗi viên bi ứng với ${k} ô.`,`100 is ${k} times ${b}, so each marble is ${k} squares.`), note:`${a} : ${b} = ${dec(a/b)} = ${p}%`, rightSay:tr(`Bi đỏ chiếm ${p} phần trăm.`,`${p} percent are red.`)}); }
    const N=pick([40,60,80,120,160,200]), p=pick([10,20,25,30,40,50,60,75]), v=N*p/100, val=Math.random()<.6, [ic,vi,en]=pick([['🍎','quả táo','apples'],['🍪','cái bánh','cookies'],['📚','quyển sách','books']]), u=tr(vi,en);
    const w=uniq((val ? [p, N-v, v+N/10, v/2, v+N/20] : [v, 100-p, p+10, p/2, p+5]).filter(x=>Number.isInteger(x) && x>0 && x!==(val ? v : p) && (val ? x<=N : x<100))).slice(0,2), cards=shuffle([val ? v : p, ...w]);
    const part={25:['một phần tư',4,1],50:['một nửa',2,1],75:['ba phần tư',4,3]}[p], how=part ? tr(`${p}% là ${part[0]}. ${N} : ${part[1]}${part[2]>1 ? ' × 3' : ''} = ${v}.`,`${p}% is ${part[2]} out of ${part[1]}. ${N} : ${part[1]}${part[2]>1 ? ' × 3' : ''} = ${v}.`) : tr(`10% của ${N} là ${N/10}. ${p}% là ${p/10} lần như thế.`,`10% of ${N} is ${N/10}. ${p}% is ${p/10} of those.`);
    return base('pbar', 'pct:bar', val ? 'bar' : 'grid', {N, p, v, val, u, cards, ans:cards.indexOf(val ? v : p), show:q(val ? tr(`${ic} <b>${p}%</b> của ${N} ${u} là bao nhiêu?`,`${ic} What is <b>${p}%</b> of ${N} ${u}?`) : tr(`${ic} <b>${v}</b> trong ${N} ${u} là mấy phần trăm?`,`${ic} <b>${v}</b> of ${N} ${u} is what percent?`)),
      ask:val ? tr(`${p} phần trăm của ${N} ${u} là bao nhiêu? Kéo vạch tới ${p} phần trăm rồi xem trục dưới nhé!`,`What is ${p} percent of ${N} ${u}? Drag the line to ${p} percent and look below!`) : tr(`${v} trong ${N} ${u} là bao nhiêu phần trăm? Kéo vạch tới ${v} ở trục dưới rồi xem trục trên nhé!`,`${v} of ${N} ${u} is what percent? Drag the line to ${v} below and look above!`),
      tip:val ? how : tr(`10% của ${N} là ${N/10}. Xem ${v} gồm mấy lần như thế.`,`10% of ${N} is ${N/10}. How many of those make ${v}?`), note:val ? `${N} × ${p} : 100 = ${v}` : `${v} : ${N} = ${dec(v/N)} = ${p}%`, rightSay:tr(`${p} phần trăm của ${N} là ${v}.`,`${p} percent of ${N} is ${v}.`)}); },
  cols:()=>[tr('đơn vị','ones'), tr('phần mười','tenths'), tr('phần trăm','hundredths'), tr('phần nghìn','thousandths')],
  dec5(){ const k=pick(this.DEC); return this.make(k==='cmp' && Math.random()<1/6 ? 'bear' : k); },
  pct5(){ return this.n()<2 ? this.dec5() : this.make(pick(this.PCT)); },
  fresh(k){ const m=/^(dec|pct):(.+)$/.exec(String(k)); return m && (m[1]==='dec' ? ['zoom','place','cmp','bear',...this.TRAPS] : this.PCT).includes(m[2]) ? this.make(m[2]) : null; },
  /* phần chung: dòng lời giải, ✅, nhầm (gợi ý hiện dưới đề), đúng */
  ui(box, t, api){ const note=el('div','flx-note'), ok=el('button','fok','✅'); note.setAttribute('role','status'); ok.setAttribute('aria-label', tr('Xong','Done')); ok.disabled=true; const S={over:false, miss:0, note, ok,
      wrong:tip=>{ S.miss++; t.tip=t.why=t.wrongSay=tip; api.miss(); }, right:()=>{ S.over=true; ok.hidden=true; DecLab.done(); if(t.note){ note.innerHTML=t.note; note.classList.add('on'); } api.solve(); }}; return S; },
  track(lab, n, name){ const row=el('div','flx-row'), tk=el('div','flx-tr'); row.append(el('span','flx-lab', lab), tk); tk.appendChild(el('div','flx-line')); for(let i=0;i<=n;i++){ const k=el('span','flx-tick'+(i%n ? '' : ' big')); k.style.left=i/n*100+'%'; k.dataset.n=i; const s=name(i); if(s!=='') k.appendChild(el('b', null, s)); tk.appendChild(k); } return [row, tk]; },
  drag(node, tk, on, end){ let d=false; const X=e=>{ const r=tk.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX-r.left)/r.width)); };
    node.addEventListener('pointerdown', e=>{ d=true; try{ node.setPointerCapture(e.pointerId); }catch(x){} on(X(e)); }); node.addEventListener('pointermove', e=>{ if(d) on(X(e)); });
    node.addEventListener('pointerup', e=>{ if(d && end) end(X(e)); d=false; }); node.addEventListener('pointercancel', ()=>{ d=false; }); },
  keys(tk, name, max, get, set){ tk.tabIndex=0; tk.setAttribute('role','slider'); tk.setAttribute('aria-label', name); tk.setAttribute('aria-valuemin', 0); tk.setAttribute('aria-valuemax', max); tk.setAttribute('aria-valuenow', 0);
    tk.onkeydown=e=>{ const s=e.key==='ArrowRight' ? 1 : e.key==='ArrowLeft' ? -1 : 0; if(s){ e.preventDefault(); set(Math.max(0, Math.min(max, (get()||0)+s))); } }; }
};
Review.FRESH.dec = k => DecLab.fresh(k);
MATH_TASKS[5].push(()=>DecLab.dec5(), ()=>DecLab.dec5(), ()=>DecLab.pct5());

FORMATS.zoom = function(box, t, api){
  const S=DecLab.ui(box, t, api), W=el('div','flx dl-zoom'), st=el('div','flx-stack'), [r1,A]=DecLab.track('', 10, i=>i===0 ? '0' : i===10 ? '1' : dec(i/10)), seg=el('i','dl-seg'), beam=el('div','dl-beam'), [r2,B]=DecLab.track('🔎', 10, i=>i%5 ? '' : ' '); let sg=null, peg=null, pin=null;
  A.prepend(seg); beam.appendChild(el('i')); st.append(r1, beam, r2); W.appendChild(st); const two=t.dig===2; W.classList.toggle('one', !two);
  const lab=[0,5,10].map(i=>B.querySelector(`.flx-tick[data-n="${i}"] b`)), f2=v=>{ const s=(v/100).toFixed(2); return LANG==='vi' ? s.replace('.',',') : s; };
  const put=v=>{ if(S.over) return; const T=two ? B : A; if(v!==peg) sfx.tap(); peg=v; if(!pin) pin=el('span','flx-peg'); T.appendChild(pin); pin.style.left=(two ? (v-sg*10)*10 : v)+'%'; S.ok.disabled=false; T.setAttribute('aria-valuenow', two ? v-sg*10 : v/10); T.setAttribute('aria-valuetext', DecLab.say(v/100)); };
  /* phóng to: trục dưới nở ra từ đúng đoạn vừa chạm */
  const zoom=s=>{ if(S.over || s===sg) return; sg=s; peg=null; S.ok.disabled=true; if(pin) pin.remove(); sfx.tap(); W.classList.add('open'); seg.style.left=s*10+'%'; beam.firstChild.style.clipPath=`polygon(${s*10}% 0,${s*10+10}% 0,100% 100%,0 100%)`; lab.forEach((b,i)=>{ b.textContent=f2(s*10+i*5); });
    B.style.transition='none'; B.style.transform=`translateX(${s*10}%) scaleX(.1)`; void B.offsetWidth; B.style.transition=''; B.style.transform=''; A.setAttribute('aria-valuenow', s); };
  if(two){ DecLab.drag(r1, A, ()=>{}, x=>zoom(Math.min(9, Math.floor(x*10)))); DecLab.drag(r2, B, x=>{ if(sg!=null) put(sg*10+Math.round(x*10)); }); DecLab.keys(A, tr('Trục từ 0 đến 1','Line from 0 to 1'), 9, ()=>sg, zoom); DecLab.keys(B, tr('Đoạn phóng to','Zoomed part'), 10, ()=>peg==null ? 0 : peg-sg*10, n=>{ if(sg!=null) put(sg*10+n); }); }
  else { DecLab.drag(r1, A, x=>put(Math.round(x*10)*10)); DecLab.keys(A, tr('Trục từ 0 đến 1','Line from 0 to 1'), 10, ()=>peg/10, n=>put(n*10)); }
  const T1=t.tip0||(t.tip0=t.tip); S.ok.onclick=()=>{ if(S.over || peg==null) return; if(peg===t.v) S.right(); else S.wrong(two && sg===Math.floor(t.v/10) ? t.tip2 : T1); };
  box.append(W, S.note, S.ok); const tick=()=>two ? (sg===Math.floor(t.v/10) ? B.querySelector(`.flx-tick[data-n="${t.v%10}"]`) : seg) : A.querySelector(`.flx-tick[data-n="${t.v/10}"]`);
  box.__hint=()=>{ if(peg===t.v) return {a:S.ok}; if(two && sg!==Math.floor(t.v/10)) seg.style.left=Math.floor(t.v/10)*10+'%'; return {a:tick()}; };
  box.__auto=async()=>{ await fwait(420); if(two){ zoom(Math.floor(t.v/10)); await fwait(200); } put(t.v); await fwait(120); S.ok.click(); };
};
FORMATS.zoom.valid = t => Number.isInteger(t.v) && t.v>0 && t.v<100 && (t.dig===1 ? t.v%10===0 : t.dig===2 && t.v%10!==0) ? null : 'số ngoài trục';

FORMATS.dplace = function(box, t, api){
  const S=DecLab.ui(box, t, api), tb=el('div','dl-tab'), tray=el('div','dl-tray'), U=DecLab.cols(), C=[], TT=[]; let sel=null, left=4;
  U.forEach((u,i)=>{ if(i===1) tb.appendChild(el('span','dl-comma', LANG==='vi' ? ',' : '.')); const c=el('button','dl-col', `<small>${u}</small><b></b>`); c.setAttribute('aria-label', u); c.onclick=()=>{ if(sel) drop(sel, c); }; tb.appendChild(c); C.push(c); });
  const mark=x=>{ sel=x; TT.forEach(b=>b.classList.toggle('sel', b===x)); };
  const drop=(b, c)=>{ const i=C.indexOf(c); if(S.over || b.__put || c.dataset.d) return; mark(null); if(t.D[i]===b.__v){ b.__put=true; b.classList.add('gone'); b.disabled=true; c.dataset.d=b.__v; c.lastChild.textContent=b.__v; sfx.pop(); if(!--left) S.right(); } else { fshake(b); S.wrong(t.tip); } };
  shuffle(t.D.slice()).forEach(d=>{ const b=ftile(d); b.onclick=()=>{ if(!b.__put){ sfx.tap(); mark(b); } }; fdraggable(b, ()=>C.filter(c=>!c.dataset.d), c=>drop(b, c)); TT.push(b); tray.appendChild(b); });
  box.append(tb, tray, S.note); const next=()=>{ const i=C.findIndex(c=>!c.dataset.d); return i<0 ? null : [TT.find(b=>!b.__put && b.__v===t.D[i]), C[i]]; };
  box.__hint=()=>{ const n=next(); return n && {a:n[0], b:n[1]}; }; box.__auto=async()=>{ for(let n;(n=next());){ await fwait(420); drop(...n); } };
};
FORMATS.dplace.valid = t => Array.isArray(t.D) && t.D.length===4 && new Set(t.D).size===4 && t.D.every(d=>Number.isInteger(d) && d>=0 && d<=9) && t.D[0] && t.D[3] ? null : 'chữ số sai';

FORMATS.dcmp = function(box, t, api){
  const S=DecLab.ui(box, t, api), W=el('div','dl-cmp'); let left=t.P.length; const R=[];
  t.P.forEach(p=>{ const row=el('div','dl-pair'), sg=el('span','dl-sg','…'), L=p.f ? [p.big,p.small] : [p.small,p.big]; let fin=false;
    const B=L.map(v=>{ const b=ftile(v, dec(v), 'ftile dl-num'); b.setAttribute('aria-label', DecLab.say(v)); b.onclick=()=>{ if(S.over || fin || b.disabled) return; if(v===p.big){ fin=true; b.classList.add('ok'); sg.textContent=p.f ? '>' : '<'; row.dataset.ok=1; sfx.pop(); if(!--left) S.right(); } else { b.disabled=true; if(!S.miss) t.key='dec:'+p.k; S.wrong(DecLab.tip(p)); } }; return b; });
    row.append(B[0], sg, B[1]); W.appendChild(row); R.push([row, B[p.f ? 0 : 1]]); });
  box.append(W, S.note); box.__hint=()=>{ const r=R.find(x=>!x[0].dataset.ok); return r ? {a:r[1]} : null; }; box.__auto=async()=>{ for(const r of R){ await fwait(420); r[1].click(); } };
};
FORMATS.dcmp.valid = t => Array.isArray(t.P) && t.P.length===3 && t.P.every(p=>p.big>p.small && p.small>0 && DecLab.TRAPS.includes(p.k)) ? null : 'cặp số sai';

FORMATS.dbear = function(box, t, api){
  const S=DecLab.ui(box, t, api), W=el('div','dl-bear'), B=t.L.map(l=>{ const b=el('button','ftile dl-line', `<b>${dec(l.x)} ${l.s==='>' ? '&gt;' : '='} ${dec(l.y)}</b><small>${tr('vì','because')} ${l.why.replace('>','&gt;')}</small>`); b.onclick=()=>{ if(S.over || b.disabled) return; if(!l.ok){ b.classList.add('ok'); S.right(); } else { b.disabled=true; S.wrong(tr('Bài này Gấu làm đúng rồi. ','Bear got this one right. ')+l.tip); } }; W.appendChild(b); return b; });
  box.append(W, S.note); const k=t.L.findIndex(l=>!l.ok); box.__hint=()=>({a:B[k]}); box.__auto=async()=>{ await fwait(420); B[k].click(); };
};
FORMATS.dbear.valid = t => { if(!Array.isArray(t.L) || t.L.length!==3) return 'thiếu bài của Gấu'; const T=t.L.map(l=>l.s==='>' ? l.x>l.y : l.x===l.y); return T.filter(x=>!x).length===1 && T.every((x,i)=>x===t.L[i].ok) ? null : 'phải có đúng một bài nhầm'; };

FORMATS.pgrid = function(box, t, api){
  const S=DecLab.ui(box, t, api), G=el('div','dl-grid'), out=el('div','dl-out'), side=el('div','dl-side'), C=[]; let n=0; for(let i=0;i<100;i++){ const c=el('i'); C.push(c); G.appendChild(c); }
  const set=v=>{ if(S.over) return; if(v!==n) sfx.tap(); n=v; C.forEach((c,i)=>c.classList.toggle('on', i<n)); out.textContent=tr(`Đã tô ${n} ô`,`${n} coloured`); S.ok.disabled=!n; G.setAttribute('aria-valuenow', n/5); G.setAttribute('aria-valuetext', out.textContent); };
  /* mỗi lần chạm tô tới nửa hàng hoặc hết hàng (5 ô một) */
  const at=e=>{ const r=G.getBoundingClientRect(), x=Math.max(0, Math.min(.999, (e.clientX-r.left)/r.width)), y=Math.max(0, Math.min(.999, (e.clientY-r.top)/r.height)); return Math.floor(y*10)*10+(x<.5 ? 5 : 10); }; let d=false;
  G.addEventListener('pointerdown', e=>{ d=true; try{ G.setPointerCapture(e.pointerId); }catch(x){} set(at(e)); }); G.addEventListener('pointermove', e=>{ if(d) set(at(e)); }); ['pointerup','pointercancel'].forEach(k=>G.addEventListener(k, ()=>{ d=false; }));
  DecLab.keys(G, tr('Lưới 100 ô, mỗi bước 5 ô','Grid of 100, 5 at a time'), 20, ()=>n/5, v=>set(v*5)); S.ok.onclick=()=>{ if(S.over || !n) return; if(n===t.p) S.right(); else S.wrong(t.tip); };
  out.textContent=tr('Chạm vào lưới để tô','Tap the grid to colour'); side.append(out, S.note, S.ok); box.append(G, side); box.__hint=()=>n===t.p ? {a:S.ok} : {a:C[t.p-1]}; box.__auto=async()=>{ await fwait(420); set(t.p); await fwait(120); S.ok.click(); };
};
FORMATS.pgrid.valid = t => Number.isInteger(t.p) && t.p%5===0 && t.p>0 && t.p<100 ? null : 'phần trăm sai';

FORMATS.pbar = function(box, t, api){
  const S=DecLab.ui(box, t, api), W=el('div','flx dl-bar'), st=el('div','flx-stack'), nm=f=>i=>[0,1,5,10].includes(i) ? f(i) : '', [r1,A]=DecLab.track('%', 10, nm(i=>i*10+'%')), [r2,B]=DecLab.track(t.u, 10, nm(i=>String(t.N*i/10))), area=el('div','flx-area'), ln=el('div','flx-rule','<span></span>'), top=el('em','dl-r top'), low=el('em','dl-r low'); let p=0, show=false;
  ln.append(top, low); area.appendChild(ln); st.append(r1, r2, area); W.appendChild(st);
  const set=v=>{ if(S.over && v!==t.p) return; p=v; ln.style.left=p+'%'; top.textContent=t.val || show ? p+'%' : '?%'; low.textContent=!t.val || show ? dec(t.N*p/100) : '?'; A.setAttribute('aria-valuenow', p/5); A.setAttribute('aria-valuetext', p+'%'); }; set(0);
  DecLab.drag(st, A, x=>set(Math.round(x*20)*5)); DecLab.keys(A, tr('Vạch trên trục kép','Line on the double scale'), 20, ()=>p/5, v=>set(v*5));
  const cr=el('div','flx-cards'), B2=t.cards.map((c,i)=>{ const b=ftile(c, t.val ? String(c) : c+'%', 'ftile flx-card'); b.onclick=()=>{ if(S.over || b.disabled) return; if(i===t.ans){ b.classList.add('ok'); show=true; set(t.p); S.right(); } else { b.disabled=true; if(S.miss){ show=true; set(t.p); } S.wrong(t.tip); } }; cr.appendChild(b); return b; });
  box.append(W, cr, S.note); box.__hint=()=>({a:B2[t.ans]}); box.__auto=async()=>{ await fwait(420); B2[t.ans].click(); };
};
FORMATS.pbar.valid = t => t.N*t.p/100===t.v && Number.isInteger(t.v) && t.cards.length===3 && new Set(t.cards).size===3 && t.cards[t.ans]===(t.val ? t.v : t.p) ? null : 'trục kép sai';
