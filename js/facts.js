'use strict';
/* =========================================================
   🔢 NHỚ BẢNG TÍNH (bản 288, BT1–BT3 – docs/superpowers/plans/2026-12-22-bt-bang-tinh.md; báo cáo reports/Thuộc bảng tính bằng mẹo nhớ.md)
   - Facts: sổ phép tính 'factBook' (theo bé, KID_KEYS). Khoá gộp cặp đổi chỗ: 'x:3:7' = 3×7 = 7×3 = 21:3; 'p:5:8' = 5+8 = 13−5.
     Mỗi mục {r: số lần đúng nhanh liền nhau, st: 1 đang nhớ | 2 đã nhớ, box, due}. Thời gian chỉ đo ngầm (≤ 3 giây tới phím đầu tiên), không hiện cho bé.
   - Trò: 11 bảng (bàn phím số; mầm non chọn 1 trong 3), chờ 4 giây hoặc sai thì hiện thẻ mẹo có hình.
   - 🃏 Góp đủ 10 và 🎲 Xúc xắc gấp đôi: chơi chung, chỉ đếm tổng của cả nhà.
   Không đồng hồ, không âm báo sai, không xếp hạng. Lời mẹo CHỜ DUYỆT. Tiền tố CSS: fx-
   ========================================================= */
const Facts = {
  FAST:3000, DAYS:[0,1,2,4,7,14], MAX:300,
  book(){ const b=store.get('factBook', {}); return b && typeof b==='object' && !Array.isArray(b) ? b : {}; },
  /* op: '+', '−', '×', ':' ; a, b là hai số trong đề */
  key(op, a, b){ a=+a; b=+b; let k='p', x=a, y=b;
    if(op==='−' || op==='-') y=a-b, x=b; else if(op==='×' || op==='x') k='x'; else if(op===':'){ k='x'; if(!b || a%b) return null; x=b; y=a/b; } else if(op!=='+') return null;
    if(![x, y].every(v=>Number.isInteger(v) && v>=1 && v<=10)) return null; return k+':'+Math.min(x, y)+':'+Math.max(x, y); },
  st(key){ const r=this.book()[key]; return r ? r.st : 0; },   // 0 mới · 1 đang nhớ · 2 đã nhớ
  /* ghi một lần trả lời ĐẦU TIÊN; trả về true nếu phép này vừa chuyển sang đã nhớ */
  note(op, a, b, ok, ms){ const k=this.key(op, a, b); if(!k) return false; const B=this.book(), old=B[k], r=old || {r:0, st:1, box:0, due:0}, now=Date.now(), was=r.st;
    if(ok){ if(ms<=this.FAST) r.r=Math.min(3, r.r+1); else if(r.st<2) r.r=0; if(!r.due || r.due<=now+3600e3) r.box=Math.min(5, r.box+1); if(r.r>=3) r.st=2; }
    else { r.r=0; r.st=1; r.box=0; }
    r.due=now+this.DAYS[r.box]*86400e3; B[k]=r; const ks=Object.keys(B); if(ks.length>this.MAX) ks.sort((x, y)=>B[x].due-B[y].due).slice(0, ks.length-this.MAX).forEach(x=>delete B[x]);
    store.set('factBook', B); return was<2 && r.st===2; },
  ans(q){ return q.op==='+' ? q.a+q.b : q.op==='−' ? q.a-q.b : q.op==='×' ? q.a*q.b : q.a/q.b; },
  /* mọi phép của một bảng: {op,a,b,t (bảng), k (thứ tự trong bảng)} */
  table(id){ const L=[], add=(op, a, b, t, k)=>L.push({op, a, b, t, k});
    if(id==='add10') for(let a=1;a<=9;a++) for(let b=1;a+b<=10;b++) add('+', a, b, 'p'+a, b);
    else if(id==='add20') for(let a=2;a<=10;a++) for(let b=2;b<=10;b++){ if(a+b>10) add('+', a, b, 'p'+a, b); }
    else if(id==='sub20') for(let b=2;b<=9;b++) for(let c=2;c<=9;c++){ if(b+c>10) add('−', b+c, b, 's'+b, c); }
    else if(id==='div') for(let m=2;m<=9;m++) for(let k=1;k<=10;k++) add(':', m*k, m, 'd'+m, k);
    else { const m=+id.slice(1); for(let k=1;k<=10;k++) add('×', m, k, 'x'+m, k); }
    return L; },
  TABLES:['add10','add20','sub20','x2','x5','x3','x4','x6','x7','x8','x9','div'],
  /* một lượt n câu: ≤ 4 phép mới (chỉ thêm khi đang nhớ < 6), phép đang nhớ tới hạn, xen phép đã nhớ của bảng khác; không theo thứ tự 1, 2, 3 */
  round(id, n=10){ const B=this.book(), now=Date.now(), K=q=>this.key(q.op, q.a, q.b), uniq=L=>{ const s=new Set(); return L.filter(q=>{ const k=K(q); if(s.has(k)) return false; s.add(k); return true; }); };
    const all=uniq(shuffle(this.table(id))), S=q=>(B[K(q)]||{st:0}).st, learn=all.filter(q=>S(q)===1), due=learn.filter(q=>B[K(q)].due<=now), rest=learn.filter(q=>B[K(q)].due>now), known=all.filter(q=>S(q)===2);
    const news=all.filter(q=>S(q)===0).slice(0, learn.length<6 ? 4 : 0), mine=new Set(all.map(K));
    const other=uniq(shuffle(this.TABLES.filter(t=>t!==id).flatMap(t=>this.table(t)))).filter(q=>S(q)===2 && !mine.has(K(q))).slice(0, 3);
    let L=news.concat(other, due, rest, known).slice(0, n); const base=news.concat(due, rest).length ? news.concat(due, rest) : L.slice(); for(let i=0;L.length<n && base.length;i++) L.push(Object.assign({}, base[i%base.length]));
    /* xếp thứ tự bằng dò có quay lui: không lặp phép sát nhau, không đi theo thứ tự bảng (lần 1 tránh cả xuôi lẫn ngược, không được thì chỉ tránh xuôi) */
    let best=shuffle(L.slice()); for(const both of [true, false]){ let left=4000; const out=[], pool=shuffle(L.slice()), ok=(p, q)=>!p || (K(p)!==K(q) && !(p.t===q.t && (q.k-p.k===1 || (both && p.k-q.k===1))));
      const go=()=>{ if(!pool.length) return true; if(--left<0) return false; for(let i=0;i<pool.length;i++){ const q=pool[i]; if(!ok(out[out.length-1], q)) continue; pool.splice(i, 1); out.push(q); if(go()) return true; out.pop(); pool.splice(i, 0, q); } return false; };
      if(go()){ best=out; break; } }
    return best; },
  /* 💡 thẻ mẹo: {kind, vi, en, pic} – CHỜ DUYỆT */
  hint(op, a, b){
    if(op==='+'){ const big=Math.max(a, b), sm=Math.min(a, b), s=a+b, pic=this.frame(big, sm);
      if(a===b) return {kind:'double', pic, vi:`${a} + ${b} là gấp đôi ${a}: ${s}.`, en:`${a} + ${b} is double ${a}: ${s}.`};
      if(big===10) return {kind:'ten', pic, vi:`10 và ${sm} là ${s}.`, en:`10 and ${sm} make ${s}.`};
      if(big-sm===1 && s>10 && big<=7) return {kind:'near', pic, vi:`${sm} + ${big} là ${sm} + ${sm} rồi thêm 1: ${2*sm} + 1 = ${s}.`, en:`${sm} + ${big} is ${sm} + ${sm} and 1 more: ${2*sm} + 1 = ${s}.`};
      if(s>10){ const t=10-big; return {kind:'ten', pic, vi:`Tách ${sm} thành ${t} và ${sm-t}: ${big} + ${t} = 10, 10 + ${sm-t} = ${s}.`, en:`Split ${sm} into ${t} and ${sm-t}: ${big} + ${t} = 10, 10 + ${sm-t} = ${s}.`}; }
      return {kind:'count', pic, vi:`Bắt đầu từ ${big}, đếm thêm ${sm}.`, en:`Start at ${big} and count on ${sm}.`}; }
    if(op==='−') return {kind:'think', pic:this.frame(b, a-b, true), vi:`Nghĩ cộng: ${b} cộng mấy bằng ${a}?`, en:`Think addition: ${b} plus what makes ${a}?`};
    if(op===':') return {kind:'mul', pic:this.dots(Math.min(b, 10), Math.min(a/b, 10)), vi:`Nghĩ nhân: ${b} nhân mấy bằng ${a}?`, en:`Think multiplication: ${b} times what makes ${a}?`};
    const s=a*b, has=m=>a===m || b===m, o=m=>a===m ? b : a, P=(m, hl)=>this.dots(m, o(m), hl), sw=a>b ? [` ${a} × ${b} cũng là ${b} × ${a}.`, ` ${a} × ${b} is also ${b} × ${a}.`] : ['', ''], R=(kind, m, hl, vi, en)=>({kind, pic:P(m, hl), vi:vi+sw[0], en:en+sw[1]});
    let k; if(has(10)){ k=o(10); return R('x10', 10, 0, `${k} nhân 10 là ${k} chục: ${s}.`, `${k} times 10 is ${k} tens: ${s}.`); }
    if(has(1)){ k=o(1); return R('x1', 1, 0, `Một nhóm ${k} là ${k}.`, `One group of ${k} is ${k}.`); }
    if(has(9)){ k=o(9); return Object.assign(R('x9', 9, 0, `${k} × 10 = ${k*10}, bớt một nhóm ${k} còn ${s}.`, `${k} × 10 = ${k*10}, take away one ${k}: ${s}.`), {pic:this.dots(10, k, 1, true)}); }
    if(has(2)){ k=o(2); return R('x2', 2, 1, `Nhân 2 là gấp đôi: ${k} + ${k} = ${s}.`, `Times 2 is double: ${k} + ${k} = ${s}.`); }
    if(has(5)){ k=o(5); return R('x5', 5, 0, `Nhân 5 là một nửa của nhân 10: một nửa của ${k*10} là ${s}.`, `Times 5 is half of times 10: half of ${k*10} is ${s}.`); }
    if(has(4)){ k=o(4); return R('x4', 4, 2, `Gấp đôi hai lần: ${k} → ${k*2} → ${s}.`, `Double, then double again: ${k} → ${k*2} → ${s}.`); }
    if(has(3)){ k=o(3); return R('x3', 3, 1, `${k} × 2 = ${k*2}, thêm một nhóm ${k} là ${s}.`, `${k} × 2 = ${k*2}, add one more ${k}: ${s}.`); }
    if(has(8)){ k=o(8); return R('x8', 8, 4, `Gấp đôi của ${k} × 4: ${k*4} + ${k*4} = ${s}.`, `Double ${k} × 4: ${k*4} + ${k*4} = ${s}.`); }
    if(has(6)){ k=o(6); return R('x6', 6, 1, `${k} × 5 = ${k*5}, thêm một nhóm ${k} là ${s}.`, `${k} × 5 = ${k*5}, add one more ${k}: ${s}.`); }
    k=o(7); return R('x7', 7, 2, `${k} × 5 = ${k*5}, ${k} × 2 = ${k*2}, cộng lại là ${s}.`, `${k} × 5 = ${k*5}, ${k} × 2 = ${k*2}, together ${s}.`); },
  /* khung 10 ô: a chấm xanh, thêm b chấm cam (lấp đầy khung trước); q=true thì b là vòng trống (nghĩ cộng) */
  frame(a, b, q){ const n=a+b>10 ? 2 : 1, c=20, W=n*5*c+(n-1)*12; let o=''; for(let i=0;i<n*10;i++){ const f=Math.floor(i/10), x=f*(5*c+12)+(i%5)*c, y=Math.floor(i%10/5)*c; o+=`<rect x="${x+1}" y="${y+1}" width="${c-2}" height="${c-2}" rx="4" fill="#fff" stroke="#8d95bd"/>`;
      if(i<a) o+=`<circle cx="${x+c/2}" cy="${y+c/2}" r="6.5" fill="#3f7fd0"/>`; else if(i<a+b) o+=q ? `<circle cx="${x+c/2}" cy="${y+c/2}" r="6" fill="none" stroke="#c25b10" stroke-width="2" stroke-dasharray="3 2"/>` : `<circle cx="${x+c/2}" cy="${y+c/2}" r="6.5" fill="#f08a2c"/>`; }
    return `<svg class="fx-frame" data-n="${n}" viewBox="0 0 ${W} ${2*c}" aria-hidden="true">${o}</svg>`; },
  /* mảng chấm r hàng × c cột; hl hàng cuối khác màu (cut: hàng bớt đi, gạch mờ) */
  dots(r, c, hl=0, cut){ const s=14; let o=''; for(let i=0;i<r;i++) for(let j=0;j<c;j++){ const h=i>=r-hl; o+=`<circle cx="${j*s+s/2}" cy="${i*s+s/2}" r="5" ${h && cut ? 'fill="none" stroke="#c25b10" stroke-width="1.6" stroke-dasharray="2 2"' : `fill="${h ? '#f08a2c' : '#3f7fd0'}"`}/>`; }
    return `<svg class="fx-dots" viewBox="0 0 ${c*s} ${r*s}" aria-hidden="true">${o}</svg>`; },
  rec(id){ const l=levelNum(); return l<=1 ? id==='add10' : l===2 ? ['add20','sub20','x2','x5'].includes(id) : /^x|^div/.test(id); },
  /* lưới cho bố mẹ */
  parent(box){ const B=this.book(), lab=[tr('chưa gặp','not met'), tr('đang nhớ','learning'), tr('đã nhớ','knows it')], sym=['', '~', '✓'];
    const grid=(k, sign, from, to, ttl)=>{ const w=el('div','fx-pgw'); w.appendChild(el('b', null, ttl)); let h='<tr><th>'+sign+'</th>'; for(let j=from;j<=to;j++) h+=`<th>${j}</th>`; h+='</tr>';
      for(let i=from;i<=to;i++){ h+=`<tr><th>${i}</th>`; for(let j=from;j<=to;j++){ const s=(B[k+':'+Math.min(i, j)+':'+Math.max(i, j)]||{st:0}).st; h+=`<td class="fx-s${s}" data-k="${k}:${i}:${j}" title="${i} ${sign} ${j}: ${lab[s]}">${sym[s]}</td>`; } h+='</tr>'; }
      w.appendChild(el('table','fx-pgrid', h)); return w; };
    const g=el('div','fx-pgs'); g.append(grid('p', '+', 1, 10, tr('Cộng, trừ','Add, subtract')), grid('x', '×', 2, 9, tr('Nhân, chia','Multiply, divide')));
    box.append(el('p', null, tr('Không cần kèm con học thuộc. Chơi trò “góp đủ 10” cùng con là đủ.','No need to drill. Playing “make 10” together is enough.')), el('p','phint fx-legend', [0,1,2].map(s=>`<span class="fx-s${s}">${sym[s]||'&nbsp;'}</span> ${lab[s]}`).join(' · ')), g); }
};
const FX_SCENES = [
  {id:'add10', ic:'➕', vi:'Cộng trong 10', en:'Add to 10'}, {id:'add20', ic:'🔟', vi:'Cộng trong 20', en:'Add to 20'}, {id:'sub20', ic:'➖', vi:'Trừ trong 20', en:'Subtract to 20'},
  ...[2,3,4,5,6,7,8,9].map(m=>({id:'x'+m, ic:'×'+m, vi:'Bảng nhân '+m, en:'Times '+m})), {id:'div', ic:'➗', vi:'Bảng chia', en:'Division'},
  {id:'ten', ic:'🃏', vi:'Góp đủ 10', en:'Make 10'}, {id:'dice', ic:'🎲', vi:'Xúc xắc gấp đôi', en:'Double dice'}
].map(s=>Object.assign(s, {rec:()=>Facts.rec(s.id)}));
const FX_ASK=[['Con tính thế nào?','How did you work it out?'],['Có cách nào khác không con?','Is there another way?'],['Con đố lại bố mẹ một phép nhé.','Ask me one!']];   // CHỜ DUYỆT

function startFacts(stage){
  return Mini.run(stage, 'facts', FX_SCENES, ctx=>{
    const sc=ctx.sc, root=el('div','mg fx'), body=el('div','fx-body'), ask=el('div','fx-ask'); root.append(Mini.head(ctx, `${sc.ic} ${tr(sc.vi, sc.en)}`), body, ask); stage.appendChild(root); let turnN=0;
    const coplay=()=>{ const on=typeof CoPlay==='object' && CoPlay.on(), q=FX_ASK[turnN%FX_ASK.length]; ask.hidden=!on; ask.textContent=on ? '👪 '+tr(q[0], q[1]) : ''; }; stage.__coplay=coplay; ctx.off.push(()=>{ delete stage.__coplay; }); coplay();
    const s0=session, alive=()=>session===s0 && root.isConnected;
    if(sc.id==='ten') return fxTen(ctx, body, alive, ()=>{ turnN++; coplay(); });
    if(sc.id==='dice') return fxDice(ctx, body, alive, ()=>{ turnN++; coplay(); });
    /* ---- một bảng ---- */
    const p=ctx.prog && Array.isArray(ctx.prog.L) && ctx.prog.L.length ? ctx.prog : null; let L=p ? p.L.slice() : Facts.round(sc.id), done=p ? p.step||0 : 0, won=p ? p.won||0 : 0; const total=p ? p.total : L.length, mn=levelNum()===0;
    const main=el('div','fx-main'), trail=el('div','fx-trail'), qbox=el('div','fx-q'), hbox=el('div','fx-h'), pad=el('div','fx-pad'+(mn ? ' fx-pick' : '')); main.append(trail, qbox, hbox); body.append(main, pad); let qid=0;
    const next=()=>{ if(!alive()) return; if(!L.length){ ctx.done(won ? tr(`Hôm nay con nhớ thêm ${won} phép 🌱`, `You now remember ${won} more 🌱`) : tr('Con vừa luyện một lượt bảng tính 🌱','A round of facts done 🌱')); return; }
      ctx.save({step:done, L, won, total}); const q=L[0], A=Facts.ans(q), my=++qid, t0=performance.now(); let val='', miss=0, first=0, busy=false; stage.__q=q; turnN++; coplay();
      trail.innerHTML=Array.from({length:total}, (_, i)=>`<i class="${i<done ? 'on' : ''}"></i>`).join(''); hbox.innerHTML='';
      const paint=()=>{ qbox.innerHTML=`${q.a} ${q.op} ${q.b} = <span class="fx-ans${val!=='' ? ' on' : ''}">${val!=='' ? val : '?'}</span>`; }; paint();
      const words={'+':['cộng','plus'],'−':['trừ','minus'],'×':['nhân','times'],':':['chia','divided by']}[q.op]; say(tr(`${q.a} ${words[0]} ${q.b}`, `${q.a} ${words[1]} ${q.b}`));
      const hint=()=>{ if(hbox.firstChild) return; const H=Facts.hint(q.op, q.a, q.b), c=el('div','fx-hint', `${H.pic}<span>💡 ${tr(H.vi, H.en).replace(/ ([+×]) /g, '\u00a0$1\u00a0')}</span>`), sp=el('button','fx-say','🔊'); c.dataset.kind=H.kind; sp.setAttribute('aria-label', tr('Nghe mẹo','Hear the tip')); sp.onclick=()=>say(tr(H.vi, H.en).replace(/→/g, ', ')); c.appendChild(sp); hbox.appendChild(c); };
      later(()=>{ if(alive() && my===qid && !busy) hint(); }, 4000);
      const check=v=>{ if(busy || v==='') return; const ok=+v===A; if(!miss && Facts.note(q.op, q.a, q.b, ok, first || performance.now()-t0)) won++;
        if(ok){ busy=true; val=v; paint(); qbox.classList.add('fx-ok'); sfx.good && sfx.good(); L.shift(); if(!q.re) done++; say(miss ? tr(`Đúng rồi, bằng ${A}`, `Yes, ${A}`) : praise()); later(()=>{ qbox.classList.remove('fx-ok'); next(); }, 1000); }
        else { miss++; val=''; paint(); hint(); const w=qbox.querySelector('.fx-ans'); w.textContent=A; w.classList.add('fx-show'); say(tr(`${q.a} ${words[0]} ${q.b} bằng ${A}`, `${q.a} ${words[1]} ${q.b} is ${A}`)); busy=true;
          L.shift(); if(!q.re) done++; if((q.re||0)<2) L.splice(Math.min(2, L.length), 0, Object.assign({}, q, {re:(q.re||0)+1})); ctx.save({step:done, L, won, total}); later(next, 3200); } };
      pad.innerHTML=''; const key=(t, fn, c)=>{ const b=el('button','fx-key'+(c ? ' '+c : ''), t); b.onclick=()=>{ if(!busy) fn(); }; pad.appendChild(b); return b; };
      if(mn){ const o=new Set([A]); while(o.size<3){ const v=A+randInt(-2, 2); if(v>0) o.add(v); } shuffle([...o]).forEach(v=>key(String(v), ()=>check(String(v)))); }
      else { const dg=d=>()=>{ sfx.tap(); if(!first) first=performance.now()-t0; if(val.length<3){ val+=d; paint(); } }; [1,2,3,4,5,6,7,8,9].forEach(d=>key(String(d), dg(d)));
        key('⌫', ()=>{ sfx.tap(); val=val.slice(0, -1); paint(); }, 'fx-del').setAttribute('aria-label', tr('Xoá','Delete')); key('0', dg(0)); key('✓', ()=>check(val), 'fx-go').setAttribute('aria-label', tr('Xong','Done')); }
      stage.__answer=v=>check(String(v)); };
    next();
  });
}
/* 🃏 Góp đủ 10: hai người lần lượt lật 2 lá; đủ 10 thì cả nhà giữ cặp. Chỉ có một tổng chung */
function fxTen(ctx, body, alive, turned){
  const p=ctx.prog && Array.isArray(ctx.prog.C) ? ctx.prog : null, C=p ? p.C : shuffle([1,2,3,4,5].concat(randInt(1, 5)).flatMap(v=>[v, 10-v])), got=new Set(p ? p.got : []); let turn=p ? p.turn||0 : 0, open=[], busy=false;
  const info=el('div','fx-info'), grid=el('div','fx-cards'); body.classList.add('fx-col'); body.append(info, grid);
  const paint=()=>{ info.innerHTML=`<span class="fx-turn">${turn%2 ? '👪' : '🧒'} ${tr('Tới lượt','Your turn')}</span><span class="fx-sum">🧺 ${tr('Cả nhà góp được','Together')}: <b>${got.size/2}</b></span>`; };
  const bs=C.map((v, i)=>{ const b=el('button','fx-card'+(got.has(i) ? ' got' : ''), got.has(i) ? String(v) : '🃏'); b.dataset.v=v; b.onclick=()=>{ if(busy || got.has(i) || open.includes(i)) return; sfx.tap(); b.textContent=v; b.classList.add('up'); open.push(i); if(open.length<2){ say(String(v)); return; }
      busy=true; const [x, y]=open, s=C[x]+C[y];
      if(s===10){ got.add(x); got.add(y); say(tr(`${C[x]} và ${C[y]} là 10. Góp được rồi!`, `${C[x]} and ${C[y]} make 10!`)); later(()=>{ if(!alive()) return; open.forEach(k=>bs[k].classList.add('got')); end(); }, 700); }
      else { say(tr(`${C[x]} và ${C[y]} là ${s}. Mình úp lại nhé.`, `${C[x]} and ${C[y]} make ${s}. Turn them back.`)); later(()=>{ if(!alive()) return; open.forEach(k=>{ bs[k].textContent='🃏'; bs[k].classList.remove('up'); }); end(); }, 1800); } }; grid.appendChild(b); return b; });
  const end=()=>{ open=[]; busy=false; turn++; ctx.save({step:got.size+1, C, got:[...got], turn}); paint(); turned(); if(got.size===C.length) ctx.done(tr(`Cả nhà góp được ${C.length/2} cặp 10!`, `Together you made ${C.length/2} tens!`)); };
  paint(); if(!p) say(tr('Lật hai lá, góp đủ 10 thì cả nhà giữ nhé!','Turn two cards. If they make 10, keep them!'));
}
/* 🎲 Xúc xắc gấp đôi: gieo n, tìm ô 2n trên bảng chung, tô tới khi kín */
function fxDice(ctx, body, alive, turned){
  const p=ctx.prog && Array.isArray(ctx.prog.C) ? ctx.prog : null, C=p ? p.C : shuffle([2,4,6,8,10,12,2,4,6,8,10,12]), got=new Set(p ? p.got : []); let turn=p ? p.turn||0 : 0, n=0, miss=0;
  const PIP={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]}, face=v=>`<svg viewBox="0 0 60 60" aria-hidden="true"><rect x="3" y="3" width="54" height="54" rx="12" fill="#fff" stroke="#8d95bd" stroke-width="3"/>${(PIP[v]||[]).map(i=>`<circle cx="${15+i%3*15}" cy="${15+Math.floor(i/3)*15}" r="5" fill="#2f3250"/>`).join('')}${v ? '' : '<text x="30" y="40" text-anchor="middle" font-size="28" font-weight="800" fill="#2f3250">?</text>'}</svg>`;
  const info=el('div','fx-info'), die=el('button','fx-die'), grid=el('div','fx-cards'); die.setAttribute('aria-label', tr('Gieo xúc xắc','Roll the dice')); body.classList.add('fx-col'); body.append(info, die, grid);
  const paint=()=>{ info.innerHTML=`<span class="fx-turn">${turn%2 ? '👪' : '🧒'} ${tr('Tới lượt','Your turn')}</span><span class="fx-sum">🎨 ${tr('Cả nhà tô được','Together')}: <b>${got.size}</b></span>`; die.innerHTML=face(n); die.classList.toggle('fx-wait', !n); };
  die.onclick=()=>{ if(n) return; sfx.tap(); const left=C.filter((_, i)=>!got.has(i)); if(!left.length) return; n=pick(left)/2; miss=0; paint(); say(tr(`${n}. Gấp đôi ${n} là mấy?`, `${n}. What is double ${n}?`)); };
  const bs=C.map((v, i)=>{ const b=el('button','fx-card up'+(got.has(i) ? ' got' : ''), String(v)); b.dataset.v=v; b.onclick=()=>{ if(got.has(i)) return; if(!n){ say(tr('Gieo xúc xắc trước nhé!','Roll the dice first!')); return; } sfx.tap();
      if(v===2*n){ got.add(i); b.classList.add('got'); bs.forEach(x=>x.classList.remove('fx-glow')); say(tr(`Gấp đôi ${n} là ${v}!`, `Double ${n} is ${v}!`)); Facts.note('+', n, n, !miss, 9999); n=0; turn++; ctx.save({step:got.size+1, C, got:[...got], turn}); paint(); turned(); if(got.size===C.length) later(()=>{ if(alive()) ctx.done(tr('Cả nhà tô kín bảng rồi!','The whole board is full!')); }, 900); }
      else { miss++; say(tr(`${n} cộng ${n} là mấy nhỉ?`, `What is ${n} plus ${n}?`)); if(miss>=2) bs.forEach((x, k)=>x.classList.toggle('fx-glow', C[k]===2*n && !got.has(k))); } }; grid.appendChild(b); return b; });
  paint(); if(!p) say(tr('Gieo xúc xắc rồi tìm số gấp đôi nhé!','Roll, then find the double!'));
}
GAMES.facts = {ic:'🔢', vi:'Nhớ bảng tính', en:'Number facts', bg:'#7fa8d9', start:startFacts, mascot:false};
