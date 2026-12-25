'use strict';
/* =========================================================
   📏 THANG TRỤC SỐ CHO PHÂN SỐ (bản 381, GC4d) – kiểu bài FORMATS.fline trong ➗ Toán theo lớp, lớp 3–5
   2–3 trục cùng chiều dài xếp chồng, mỗi trục chia theo một mẫu số. Thước dọc kéo ngang để thấy các điểm thẳng hàng.
   - kind 'tap': đặt cọc lên đúng vạch của trục được hỏi rồi bấm ✅ (đặt phân số, phân số bằng nhau, cộng thành hai bước nhảy, hỗn số, số thập phân một chữ số).
   - kind 'card': so sánh hai phân số, chọn thẻ. Thẻ sai theo lỗi hay gặp: mẫu lớn hơn thì lớn hơn; "đều thiếu một phần nên bằng nhau".
   Hình trước, vạch sau: 2 bài đầu có băng giấy, 2 bài tiếp băng mờ, rồi chỉ còn vạch; sai 2 lần thì bài sau có băng lại (khoá fracLine, riêng từng bé).
   sp:'flx' + key 'fl<lớp>:<kỹ năng>': ôn giãn cách 1 – 3 – 7 ngày, lần nào cũng là bài mới cùng kỹ năng (Review.FRESH.flx).
   Lời dùng chung lớp 3–5, không gọi "Bé". Không đồng hồ, không âm báo sai. Tiền tố CSS flx-. Mọi lời: CHỜ DUYỆT.
   ========================================================= */
const FracLine = {
  SETS:{'eq:2-4-8':[[2,4,8],[4,8],[2,4]], 'eq:3-6':[[3,6,12],[2,3,6]], 'eq:5-10':[[5,10]]},
  SKILLS:{3:['place:unit','cmp:unit'], 4:['place','big','cmp:same-num','cmp:near','eq:2-4-8','eq:3-6','eq:5-10','add'], 5:['cmp:diff-den','cmp:near','eq:2-4-8','eq:3-6','eq:5-10','mixed','dec']},
  TOPIC:{3:['Một phần mấy','Unit fractions'], 4:['Phân số','Fractions'], 5:['Phân số thập phân, hỗn số','Decimal fractions and mixed numbers']},
  fr:(n,d)=>`<span class="flx-fr"><b>${n}</b><i>${d}</i></span>`,
  sp:(n,d)=>tr(`${n} phần ${d}`, `${n} over ${d}`),
  /* mức băng giấy: 2 rõ, 1 mờ, 0 không */
  _n(){ const s=store.get('fracLine', null); return s && Number.isFinite(s.n) ? Math.max(0, s.n|0) : 0; },
  tape(){ const n=this._n(); return n<2 ? 2 : n<4 ? 1 : 0; },
  done(miss){ store.set('fracLine', {n:miss>=2 ? 1 : Math.min(99, this._n()+1)}); },
  make(g, want){ const t=this._make(g, want); t.show=`<span class="flx-q">${t.show}</span>`; return t; },
  _make(g, want){
    const sk=want||pick(this.SKILLS[g]), fr=this.fr, sp=this.sp, base={fmt:'fline', sp:'flx', key:`fl${g}:${sk}`, g, topic:tr(...this.TOPIC[g]), max:1};
    const tap=(L, at, n, x)=>Object.assign(base, {kind:'tap', L, at, n}, x), other=(d, S)=>{ const o=pick(S.filter(x=>x!==d)); return [d,o].sort((a,b)=>a-b); };
    const place=(d, n, L, html, said, x)=>tap(L, L.indexOf(d), n, Object.assign({
      show:tr(`${html} nằm ở đâu trên trục chia ${d}?`, `Where is ${html} on the line cut into ${d}?`), ask:tr(`${said} nằm ở đâu trên trục chia ${d} phần? Chạm vào trục để đặt cọc nhé!`, `Where is ${said} on the line cut into ${d} parts? Tap the line to put the peg!`),
      tip:tr(`Từ 0 đến 1 chia thành ${d} phần bằng nhau. Mình đếm ${n} phần, bắt đầu từ số 0.`, `From 0 to 1 there are ${d} equal parts. Count ${n} parts from 0.`), note:tr(`${html} là ${n} phần, mỗi phần là ${fr(1,d)}.`, `${html} is ${n} parts of ${fr(1,d)}.`), rightSay:tr(`${said} là ${n} phần, mỗi phần là ${sp(1,d)}.`, `${said} is ${n} parts of ${sp(1,d)}.`)}, x));
    /* so sánh: a, b = [tử, mẫu]; near = hỏi "gần 1 hơn" */
    const cmp=(a, b, near)=>{ const M=shuffle([a,b]), L=[a[1],b[1]].sort((x,y)=>x-y), big=a[0]/a[1]>b[0]/b[1] ? a : b, small=big===a ? b : a, ans=M.indexOf(big), [p,q]=M;
      return Object.assign(base, {kind:'card', L, near:!!near, cards:M, ans, marks:M.map(m=>({r:L.indexOf(m[1]), n:m[0]})),
        show:near ? tr(`Phân số nào gần 1 hơn: ${fr(...p)} hay ${fr(...q)}?`, `Which is nearer to 1: ${fr(...p)} or ${fr(...q)}?`) : tr(`Phân số nào lớn hơn: ${fr(...p)} hay ${fr(...q)}?`, `Which is bigger: ${fr(...p)} or ${fr(...q)}?`),
        ask:near ? tr(`Phân số nào gần 1 hơn: ${sp(...p)} hay ${sp(...q)}?`, `Which is nearer to 1: ${sp(...p)} or ${sp(...q)}?`) : tr(`Phân số nào lớn hơn: ${sp(...p)} hay ${sp(...q)}?`, `Which is bigger: ${sp(...p)} or ${sp(...q)}?`),
        tip:tr('Nhìn trên trục: phân số nào nằm xa số 0 hơn thì lớn hơn.', 'Look at the lines: the one farther from 0 is bigger.'),
        tipDen:tr(`Chia thành ${small[1]} phần thì mỗi phần nhỏ hơn hay lớn hơn khi chia ${big[1]} phần? Kéo thước dọc để so nhé.`, `Cut into ${small[1]} parts: is each part smaller or bigger than when cut into ${big[1]}? Drag the ruler to compare.`),
        tipEq:a[1]-a[0]===1 && b[1]-b[0]===1 ? tr(`Cả hai đều còn thiếu một phần mới tới 1. Phần ${sp(1,a[1])} và phần ${sp(1,b[1])}, phần nào nhỏ hơn?`, `Both need one more part to reach 1. Which part is smaller, ${sp(1,a[1])} or ${sp(1,b[1])}?`) : tr('Kéo thước dọc xem hai điểm có thẳng hàng không nhé.', 'Drag the ruler. Do the two points line up?'),
        note:tr(`${fr(...big)} nằm xa số 0 hơn, nên ${fr(...big)} &gt; ${fr(...small)}.`, `${fr(...big)} is farther from 0, so ${fr(...big)} &gt; ${fr(...small)}.`), rightSay:near ? tr(`${sp(...big)} chỉ còn thiếu ${sp(big[1]-big[0],big[1])}, nên gần 1 hơn.`, `${sp(...big)} needs only ${sp(big[1]-big[0],big[1])} more, so it is nearer to 1.`) : tr(`${sp(...big)} nằm xa số 0 hơn, nên lớn hơn.`, `${sp(...big)} is farther from 0, so it is bigger.`)}); };
    const two=S=>shuffle(S.slice()).slice(0,2);
    if(sk==='place:unit'){ const S=[2,3,4,5,6,8], d=pick(S); return place(d, 1, other(d, S), fr(1,d), sp(1,d)); }
    if(sk==='cmp:unit'){ const [a,b]=two([2,3,4,5,6,8]); return cmp([1,a],[1,b]); }
    if(sk==='place'){ const L=pick([[2,4,8],[3,6,12],[2,3,6],[5,10],[4,8]]), d=pick(L.filter(x=>x>2)), n=randInt(1,d-1); return place(d, n, L, fr(n,d), sp(n,d)); }
    if(sk==='big' || sk==='mixed'){ const d=pick([2,3,4,5,6]), m=randInt(1,d-1), n=d+m, L=other(d,[2,3,4]), mix=sk==='mixed', h=mix ? `<span class="flx-mix">1${fr(m,d)}</span>` : fr(n,d), s=mix ? tr(`Một và ${sp(m,d)}`, `one and ${sp(m,d)}`) : sp(n,d);
      return place(d, n, L, h, s, Object.assign({max:2, tip:tr(`Đi hết ${d} phần là tới số 1. Sau đó đi thêm ${m} phần nữa.`, `${d} parts take you to 1. Then go ${m} more.`)}, {note:tr(`Tới số 1 rồi thêm ${fr(m,d)}: ${fr(n,d)} = <span class="flx-mix">1${fr(m,d)}</span>.`, `Reach 1, then ${fr(m,d)} more: ${fr(n,d)} = <span class="flx-mix">1${fr(m,d)}</span>.`), rightSay:tr(`Tới số 1 rồi thêm ${sp(m,d)}.`, `Reach 1, then ${sp(m,d)} more.`)})); }
    if(sk==='dec'){ const n=randInt(1,9), v=tr('0,','0.')+n, L=pick([[2,10],[5,10]]); return place(10, n, L, `<b>${v}</b>`, tr(`0 phẩy ${n}`, `0 point ${n}`), {note:tr(`${v} là ${n} phần mười: ${v} = ${fr(n,10)}.`, `${v} is ${n} tenths: ${v} = ${fr(n,10)}.`), rightSay:tr(`0 phẩy ${n} là ${n} phần mười.`, `0 point ${n} is ${n} tenths.`)}); }
    if(sk==='add'){ const d=pick([3,4,5,6]), a=randInt(1,d-1), b=randInt(1,d-1), s=a+b, L=[d, d*2];
      return tap(L, 0, s, {max:s>d ? 2 : 1, jumps:[a,b], show:`${fr(a,d)} + ${fr(b,d)} = ?`, ask:tr(`${sp(a,d)} cộng ${sp(b,d)} dừng ở đâu trên trục chia ${d} phần?`, `${sp(a,d)} plus ${sp(b,d)}: where does it stop on the line cut into ${d}?`),
        tip:tr(`Mỗi phần vẫn là ${sp(1,d)}. Nhảy ${a} phần rồi nhảy tiếp ${b} phần. Mẫu số giữ nguyên.`, `Each part is still ${sp(1,d)}. Jump ${a}, then ${b} more. The bottom number stays the same.`), note:`${fr(a,d)} + ${fr(b,d)} = ${fr(s,d)}`, rightSay:tr(`${a} phần thêm ${b} phần là ${s} phần. Được ${sp(s,d)}.`, `${a} parts and ${b} parts make ${s} parts: ${sp(s,d)}.`)}); }
    if(sk==='cmp:same-num'){ const [a,b]=two([3,4,5,6,8,10]), n=randInt(1, Math.min(a,b)-1); return cmp([n,a],[n,b]); }
    if(sk==='cmp:near'){ const [a,b]=two([3,4,5,6,8,10]); return cmp([a-1,a],[b-1,b], Math.random()<.6); }
    if(sk==='cmp:diff-den'){ for(;;){ const [a,b]=two([2,3,4,5,6,8,10]).sort((x,y)=>x-y), n=randInt(1,a-1), m=randInt(1,b-1); if(m!==n && m>1 && n/a-m/b>.04) return cmp([n,a],[m,b]); } }   // mẫu lớn, tử cũng có thể lớn hơn, mà phân số bé hơn
    const S=this.SETS[sk], L=pick(S), pr=[]; L.forEach((d,i)=>L.forEach((e,j)=>{ if(e>d && e%d===0) pr.push([i,j]); })); const [i,j]=pick(pr), d=L[i], e=L[j], n=randInt(1,d-1), k=e/d;
    return tap(L, j, n*k, {mark:{r:i, n}, show:`${fr(n,d)} = ${fr('?',e)}`, ask:tr(`Trên trục chia ${e} phần, phân số nào nằm cùng chỗ với ${sp(n,d)}?`, `On the line cut into ${e} parts, what sits at the same place as ${sp(n,d)}?`),
      tip:tr(`Kéo thước dọc tới ${sp(n,d)}, rồi nhìn xuống trục chia ${e} xem thước chạm vạch nào.`, `Drag the ruler to ${sp(n,d)}, then see which mark it touches on the line cut into ${e}.`), note:tr(`Cùng một chỗ nên ${fr(n,d)} = ${fr(n*k,e)}.`, `Same place, so ${fr(n,d)} = ${fr(n*k,e)}.`), rightSay:tr(`${sp(n,d)} và ${sp(n*k,e)} nằm cùng một chỗ, nên bằng nhau.`, `${sp(n,d)} and ${sp(n*k,e)} sit at the same place, so they are equal.`)}); },
  fresh(k){ const m=/^fl([345]):(.+)$/.exec(String(k)); return m && this.SKILLS[m[1]].includes(m[2]) ? this.make(+m[1], m[2]) : null; },
  /* lớp 3: câu "một phần mấy" có hình – băng giấy tô một phần, hoặc nhóm đồ vật chia đều ra đĩa */
  pic3(){ const d=randInt(2,6), T=tr(...this.TOPIC[3]), wr=[`1/${d+1}`, `${d}/1`, `1/${d===2 ? 4 : d-1}`];
    if(Math.random()<.5){ const at=rnd(d); return G3(T, `<span class="flx-bar" aria-hidden="true">${Array.from({length:d}, (_,i)=>`<i${i===at ? ' class="on"' : ''}></i>`).join('')}</span>`+T2('Đã tô màu một phần mấy băng giấy?','What part of the strip is coloured?'), opt(`1/${d}`, wr), T2('Đã tô màu một phần mấy băng giấy?','What part of the strip is coloured?'), {ex:T2(`${d} phần bằng nhau, tô 1 phần`,`${d} equal parts, 1 coloured`)}); }
    const k=randInt(2,4), e=pick(['🍎','🍓','🍪','🐟']), q=T2(`Có ${d*k} cái, chia đều vào ${d} đĩa. Một đĩa có một phần mấy số đó?`,`${d*k} things are shared equally onto ${d} plates. What part is on one plate?`);
    return G3(T, `<span class="flx-plates" aria-hidden="true">${`<i>${e.repeat(k)}</i>`.repeat(d)}</span>${q}`, opt(`1/${d}`, wr), q, {ex:T2(`${d} đĩa bằng nhau, lấy 1 đĩa`,`${d} equal plates, 1 plate`)}); }
};
Review.FRESH.flx = k => FracLine.fresh(k);
MATH_TASKS[3].push(()=>FracLine.make(3));
MATH_TASKS[4].splice(0, 1, ()=>FracLine.make(4), ()=>FracLine.make(4));   // thay bài xếp phân số cùng mẫu
MATH_TASKS[5].push(()=>FracLine.make(5), ()=>FracLine.make(5));

FORMATS.fline = function(box, t, api){
  const tape=FracLine.tape(), W=el('div','flx t'+tape+(t.L.length>2 ? ' three' : '')), rows=[], pct=v=>v/t.max*100; let miss=0, peg=null, over=false; W.dataset.tape=tape;
  const stack=el('div','flx-stack'), area=el('div','flx-area'), rule=el('div','flx-rule','<span></span>'); rule.setAttribute('aria-hidden','true');
  const COL=['#4f86cf','#e58a3a'];
  t.L.forEach((d,r)=>{ const row=el('div','flx-row'), tk=el('div','flx-tr'); row.appendChild(el('span','flx-lab', tr(`chia ${d}`,`${d} parts`))); row.appendChild(tk);
    const M=t.marks ? t.marks.map((m,i)=>[m,i]).filter(([m])=>m.r===r) : t.mark && t.mark.r===r ? [[t.mark,0]] : [];
    const st=el('div','flx-tape'); for(let i=0;i<d*t.max;i++){ const c=el('i', M.length && i<M[0][0].n ? 'on' : ''); if(c.className) c.style.setProperty('--c', COL[M[0][1]]); st.appendChild(c); } tk.append(st, el('div','flx-line'));
    for(let i=0;i<=d*t.max;i++){ const k=el('span','flx-tick'+(i%d===0 ? ' big' : '')); k.style.left=pct(i/d)+'%'; k.dataset.n=i; if(i%d===0) k.appendChild(el('b', null, String(i/d))); tk.appendChild(k); }
    M.forEach(([m,i])=>{ const f=el('span','flx-flag', FracLine.fr(m.n, d)); f.style.left=pct(m.n/d)+'%'; f.style.setProperty('--c', COL[i]); tk.appendChild(f); });
    stack.appendChild(row); rows.push(tk); });
  area.appendChild(rule); stack.appendChild(area); W.appendChild(stack); const ans=t.kind==='tap' ? rows[t.at] : null, note=el('div','flx-note'); note.setAttribute('role','status');
  const setRule=v=>{ rule.style.left=Math.max(0, Math.min(100, pct(v)))+'%'; }; setRule(0);
  const X=e=>{ const r=rows[0].getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX-r.left)/r.width))*t.max; };
  /* cọc: chạm hay kéo trên trục được hỏi, cọc bắt vào vạch gần nhất */
  let pegEl=null; const ok=el('button','fok','✅'); ok.setAttribute('aria-label', tr('Xong','Done')); ok.disabled=true;
  const setPeg=n=>{ const d=t.L[t.at]; n=Math.max(0, Math.min(d*t.max, n)); if(n!==peg) sfx.tap(); peg=n; if(!pegEl){ pegEl=el('span','flx-peg'); ans.appendChild(pegEl); } pegEl.style.left=pct(n/d)+'%'; setRule(n/d); ok.disabled=false; ans.setAttribute('aria-valuenow', n); ans.setAttribute('aria-valuetext', FracLine.sp(n, d)); };
  if(ans){ ans.classList.add('ask'); ans.parentNode.classList.add('ask'); ans.tabIndex=0; ans.setAttribute('role','slider'); ans.setAttribute('aria-label', tr(`Trục chia ${t.L[t.at]} phần`,`Line cut into ${t.L[t.at]}`)); ans.setAttribute('aria-valuemin', 0); ans.setAttribute('aria-valuemax', t.L[t.at]*t.max); ans.setAttribute('aria-valuenow', 0);
    ans.onkeydown=e=>{ const s=e.key==='ArrowRight' ? 1 : e.key==='ArrowLeft' ? -1 : 0; if(s && !over){ e.preventDefault(); setPeg((peg||0)+s); } }; }
  let mode=null; const move=e=>{ if(!mode || over) return; if(mode==='peg') setPeg(Math.round(X(e)*t.L[t.at])); else setRule(X(e)); };
  stack.addEventListener('pointerdown', e=>{ if(over) return; const r=ans && ans.parentNode.getBoundingClientRect(); mode=r && e.clientY>=r.top && e.clientY<=r.bottom ? 'peg' : 'rule'; try{ stack.setPointerCapture(e.pointerId); }catch(x){} move(e); });
  stack.addEventListener('pointermove', move); ['pointerup','pointercancel'].forEach(k=>stack.addEventListener(k, ()=>{ mode=null; }));
  const jump=()=>{ if(!t.jumps || ans.querySelector('.flx-hop')) return; let at=0; t.jumps.forEach((n,i)=>{ const h=el('span','flx-hop h'+i, `<b>${n}</b>`); h.style.left=pct(at/t.L[0])+'%'; h.style.width=pct(n/t.L[0])+'%'; ans.appendChild(h); at+=n; }); };
  /* gợi ý nói đúng chỗ nhầm; lần đầu băng giấy hiện lại, lần hai có vòng nhảy */
  const wrong=tip=>{ miss++; W.classList.remove('t0','t1'); W.classList.add('t2'); W.dataset.tape=2; t.tip=t.why=tip; t.wrongSay=tip; if(miss>=2) jump(); api.miss(); };
  const right=()=>{ over=true; ok.hidden=true; FracLine.done(miss); jump(); note.innerHTML=t.note; note.classList.add('on'); if(t.kind==='tap') setRule(t.n/t.L[t.at]); api.solve(); };
  if(t.kind==='tap'){ ok.onclick=()=>{ if(over || peg==null) return; if(peg===t.n) right(); else wrong(t.tip0||(t.tip0=t.tip)); };
    box.append(W, note, ok); box.__hint=()=>peg===t.n ? {a:ok} : {a:ans.querySelector(`.flx-tick[data-n="${t.n}"]`)};
    box.__auto=async()=>{ await fwait(420); setPeg(t.n); await fwait(120); ok.click(); }; box.__peg=setPeg; }
  else { const T=[t.tip, t.tipDen, t.tipEq], cr=el('div','flx-cards'), B=t.cards.map((c,i)=>{ const b=el('button','ftile flx-card', FracLine.fr(...c)); b.style.setProperty('--c', COL[i]); b.setAttribute('aria-label', FracLine.sp(...c)); b.onclick=()=>{ if(over || b.disabled) return; if(i===t.ans){ b.classList.add('ok'); right(); } else { b.disabled=true; wrong(c[1]>t.cards[t.ans][1] ? T[1] : T[0]); } }; return b; }), e=el('button','ftile flx-card eq', tr('bằng nhau','equal'));
    e.onclick=()=>{ if(over || e.disabled) return; e.disabled=true; wrong(T[2]); }; cr.append(...B, e); box.append(W, cr, note); box.__hint=()=>({a:B[t.ans]}); box.__auto=async()=>{ await fwait(420); B[t.ans].click(); }; }
};
FORMATS.fline.valid = t => { const V=(r,n)=>n/t.L[r]; if(!Array.isArray(t.L) || t.L.length<2 || t.L.length>4 || new Set(t.L).size!==t.L.length || t.L.some(d=>!Number.isInteger(d) || d<2 || d>12)) return 'trục sai'; if(t.max!==1 && t.max!==2) return 'chiều dài trục sai';
  if(t.kind==='tap'){ if(!t.L[t.at] || !(t.n>=1 && V(t.at,t.n)<=t.max)) return 'đáp án ngoài trục'; if(t.mark && Math.abs(V(t.mark.r,t.mark.n)-V(t.at,t.n))>1e-9) return 'không cùng chỗ'; return t.jumps && t.jumps[0]+t.jumps[1]!==t.n ? 'cộng sai' : null; }
  if(t.kind!=='card' || !t.cards || t.cards.length!==2) return 'thẻ sai'; const [a,b]=t.cards.map(c=>c[0]/c[1]); return a===b ? 'hai phân số bằng nhau' : t.ans===(a>b ? 0 : 1) ? null : 'đáp án so sánh sai'; };
