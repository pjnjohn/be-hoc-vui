'use strict';
/* =========================================================
   🌳 CÂY TỪ CỦA BÉ (bản 290, VT2–VT3). Kho từ ở js/vi-vocab.js. Mỗi từ bé đã gặp là một chiếc lá; không hiện số lá, không chấm điểm, không âm báo sai.
   Cảnh: 🌳 xem cây · 🌱 chơi trộn (6 câu) · 🎭 chọn cảnh · 👍 đúng hay chưa · 🔁 từ ngược · 💬 dùng thử · 🕸️ mạng từ · 📶 thang mức độ
   Lời CHỜ DUYỆT. Tiền tố CSS: cw-
   ========================================================= */
const CW_SCENES = [
  {id:'tree', ic:'🌳', vi:'Cây của con', en:'My tree'}, {id:'mix', ic:'🌱', vi:'Chơi với từ', en:'Word play', rec:()=>true},
  {id:'who', ic:'🎭', vi:'Ai đang…?', en:'Who is…?'}, {id:'yes', ic:'👍', vi:'Đúng hay chưa', en:'True or not'}, {id:'anti', ic:'🔁', vi:'Từ ngược', en:'Opposites'}, {id:'use', ic:'💬', vi:'Con dùng thử', en:'Use it'},
  {id:'web', ic:'🕸️', vi:'Mạng từ', en:'Word web', rec:()=>levelNum()>=2}, {id:'scale', ic:'📶', vi:'Thang mức độ', en:'Word ladder', rec:()=>levelNum()>=2}
];
const CW_WEB = [   // mỗi hàng: tiếng gốc, hình, các cặp (tiếng ghép, từ), tiếng không ghép được, nghĩa chung
  ['hoa','🌸',[['hồng','hoa hồng'],['sen','hoa sen'],['quả','hoa quả'],['vườn','vườn hoa']],['chạy','ghế'],'Các từ này đều nói về cây cối, hoa trái.'],
  ['xe','🚗',[['đạp','xe đạp'],['máy','xe máy'],['buýt','xe buýt'],['bến','bến xe']],['sen','cười'],'Các từ này đều nói về xe để đi lại.'],
  ['học','📖',[['sinh','học sinh'],['bài','học bài'],['trường','trường học'],['lớp','lớp học']],['gió','quả'],'Các từ này đều nói về việc học.'],
  ['nước','💧',[['mắm','nước mắm'],['mưa','nước mưa'],['giếng','giếng nước'],['suối','nước suối']],['ghế','sách'],'Các từ này đều nói về nước.']
];
const CW_SCALE = [['ấm','nóng','nóng rực'],['vui','vui sướng','sung sướng vô cùng'],['to','to lớn','khổng lồ'],['nhỏ','bé xíu','tí hon'],['buồn','buồn bã','đau khổ']];
const WordTree = {
  kinds(){ return levelNum()<=1 ? ['who','yes','use'] : ['who','yes','anti','use']; },
  /* 6 câu {w, k, t: dạy trước}: 4 từ tới hạn + 2 từ mới; chưa có từ tới hạn thì 3 từ mới, mỗi từ gặp 2 lần */
  round(kind){ const has=x=>kind!=='anti' || x.nguoc, met=ViVocab.met(), lv=levelNum(), fresh=shuffle(VI_VOCAB.filter(x=>!met.includes(x.w) && has(x))).sort((a, b)=>(a.lop<=lv ? 0 : a.lop)-(b.lop<=lv ? 0 : b.lop)).map(x=>x.w);
    const due=ViVocab.due().filter(w=>has(ViVocab.of(w))).slice(0, 4), old=shuffle(met.filter(w=>has(ViVocab.of(w)) && !due.includes(w))), nw=fresh.slice(0, due.length ? 2 : 3); let W=nw.concat(due); if(W.length<3) W=W.concat(old.slice(0, 3-W.length));
    const seq=shuffle(W.slice()); while(seq.length<6) seq.push(seq[seq.length-W.length]); const seen=new Set(); let last='', uses=0;
    return seq.map(w=>{ const x=ViVocab.of(w); let k=kind; if(!k){ const K=this.kinds().filter(k=>k!==last && (k!=='anti' || x.nguoc) && (k!=='use' || uses<2)); k=pick(K); if(k==='use') uses++; last=k; } const t=nw.includes(w) && !seen.has(w); seen.add(w); return {w, k, t}; }); }
};
function startWordTree(stage){
  return Mini.run(stage, 'wordtree', CW_SCENES, ctx=>{
    const sc=ctx.sc, root=el('div','mg cw'), body=el('div','cw-body'); root.append(Mini.head(ctx, `${sc.ic} ${tr(sc.vi, sc.en)}`), body); stage.appendChild(root); const s0=session, alive=()=>session===s0 && root.isConnected;
    const end=line=>{ Mini.set('prog_wordtree', null); const d=Mini.get('done_wordtree', []); if(!d.includes(sc.id)){ d.push(sc.id); Mini.set('done_wordtree', d); } Mini.finish(stage, {line, again:ctx.again, menu:ctx.menu, next:ctx.again}); };
    if(sc.id==='tree') return cwTree(ctx, body); if(sc.id==='web') return cwWeb(ctx, body, alive, end); if(sc.id==='scale') return cwScale(ctx, body, alive, end);
    const p=ctx.prog && Array.isArray(ctx.prog.Q) && ctx.prog.Q.length===6 && ctx.prog.Q.every(q=>ViVocab.of(q.w)) ? ctx.prog : null, Q=p ? p.Q : WordTree.round(sc.id==='mix' ? null : sc.id); let i=p ? Math.min(5, p.step-1) : 0;
    const dots=()=>`<div class="cw-dots">${Q.map((_, j)=>`<i class="${j<i ? 'on' : ''}"></i>`).join('')}</div>`;
    const go=()=>{ if(!alive()) return; if(i>=Q.length){ const ws=[...new Set(Q.map(q=>q.w))]; body.innerHTML=`<div class="cw-fin">${ws.map(w=>`<span class="cw-leaf shake">${ViVocab.of(w).ic}<small>${w}</small></span>`).join('')}</div>`; say('Cây của con xanh thêm rồi!'); later(()=>{ if(alive()) end('Cây của con xanh thêm rồi!'); }, 1500); return; }
      ctx.save({step:i+1, Q}); const q=Q[i], x=ViVocab.of(q.w); stage.__cw={q, x, i}; if(q.t) teach(q, x); else askQ(q, x); };
    const teach=(q, x)=>{ body.innerHTML=dots(); const c=el('div','cw-card cw-teach', `<div class="cw-big">${x.ic}</div><div class="cw-w">${x.w}</div><div class="cw-m">${x.nghia}</div><div class="cw-ex">${x.vd}</div>`), row=el('div','cw-row'), h=el('button','cw-btn','🔊'), n=el('button','cw-btn cw-next','▶️ Con hiểu rồi'); h.setAttribute('aria-label','Nghe lại'); const T=()=>say([x.w+'.', x.w+' là '+x.nghia+'.', x.vd]);
      h.onclick=()=>{ sfx.tap(); T(); }; n.onclick=()=>{ sfx.tap(); stopSpeech(); ViVocab.meet(x.w); q.t=false; ctx.save({step:i+1, Q}); askQ(q, x); }; row.append(h, n); c.appendChild(row); body.appendChild(c); T(); };
    const askQ=(q, x)=>{ body.innerHTML=dots(); const c=el('div','cw-card'), opts=el('div','cw-opts o-'+q.k); let miss=0, done=false, T; const ask=t=>{ c.appendChild(el('div','cw-q', t)); };
      const fin=ok=>{ if(done) return; done=true; ViVocab.hit(x.w, ok); i++; ctx.save({step:Math.min(6, i+1), Q}); };
      const right=b=>{ if(done) return; b.classList.add('ok'); opts.querySelectorAll('.glow').forEach(y=>y.classList.remove('glow')); sfx.good(); burstAt(b, 8); fin(!miss); afterSay(praise(), ()=>later(go, 500)); };
      const wrong=(b, good)=>{ if(done) return; miss++; sfx.tap(); animateOnce(b, 'mg-pop'); good.classList.add('glow'); note.innerHTML=`💡 <b>${x.w}</b>: ${x.nghia}`; say([`${x.w} là ${x.nghia}.`, 'Con xem chỗ đang sáng nhé!']); };
      const note=el('div','cw-note');
      if(q.k==='who'){ ask(x.q); const R=shuffle([x.ok, x.no]); const bs=R.map(o=>{ const b=el('button','cw-opt', `<span>${o[0]}</span><small>${o[1]}</small>`); b.__ok=o===x.ok; opts.appendChild(b); return b; }); const g=bs.find(b=>b.__ok); bs.forEach(b=>b.onclick=()=>b.__ok ? right(b) : wrong(b, g)); T=[x.q, R[0][1], 'Hay là:', R[1][1]]; }
      else if(q.k==='yes'){ const yes=Math.random()<.5, st=yes ? x.dung : x.sai; ask(`${x.ic} ${st}`); const bs=[['👍','Đúng',true],['🤔','Chưa đúng',false]].map(o=>{ const b=el('button','cw-opt', `<span>${o[0]}</span><small>${o[1]}</small>`); b.__ok=o[2]===yes; opts.appendChild(b); return b; }); const g=bs.find(b=>b.__ok); bs.forEach(b=>b.onclick=()=>b.__ok ? right(b) : wrong(b, g)); T=[st, 'Đúng hay chưa đúng?']; }
      else if(q.k==='anti'){ const t=`Từ nào ngược với “${x.w}”?`; ask(t); const oth=shuffle([...new Set(VI_VOCAB.filter(y=>y.nguoc && y.w!==x.w && y.w!==x.nguoc && y.nguoc!==x.nguoc && y.nguoc!==x.w).map(y=>y.nguoc))]).slice(0, 2), R=shuffle([x.nguoc, ...oth]); const bs=R.map(o=>{ const b=el('button','cw-opt', `<b>${o}</b>`); b.__ok=o===x.nguoc; opts.appendChild(b); return b; }); const g=bs.find(b=>b.__ok); bs.forEach(b=>b.onclick=()=>b.__ok ? right(b) : wrong(b, g)); T=[t, ...R.map(o=>o+'.')]; }
      else { const t=`Con kể nhé! ${x.hoi}`; ask(`${x.ic} ${t}`); const b=el('button','cw-opt cw-said','<span>💬</span><small>Con nói rồi</small>'); b.__ok=true; b.onclick=()=>{ if(done) return; b.classList.add('ok'); sfx.sparkle && sfx.sparkle(); fin(null); afterSay('Con dùng từ hay lắm!', ()=>later(go, 400)); }; opts.appendChild(b); T=[t]; }
      const rep=el('button','cw-btn','🔊'); rep.setAttribute('aria-label','Nghe lại'); rep.onclick=()=>{ sfx.tap(); say(T); }; c.append(opts, note, rep); body.appendChild(c); say(T); };
    go();
  });
}
/* 🌳 xem cây: 24 lá một cành, lá mới nhất ở cành đầu */
function cwTree(ctx, body){
  const L=ViVocab.met().reverse(); let pg=0; const n=Math.max(1, Math.ceil(L.length/24)); body.classList.add('cw-treebody'); Mini.set('prog_wordtree', null);
  const tree=el('div','cw-tree'), info=el('div','cw-info'); tree.innerHTML='<svg class="cw-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M46 100C48 84 47 74 44 62L52 70L58 60C54 76 55 86 57 100Z" fill="#a9825f"/><ellipse cx="50" cy="42" rx="49" ry="41" fill="#a8d59a"/><ellipse cx="34" cy="34" rx="28" ry="26" fill="#b9e0a9"/><ellipse cx="68" cy="50" rx="27" ry="25" fill="#9ccb8d"/></svg>';
  const grid=el('div','cw-leaves'); tree.appendChild(grid); body.append(tree, info);
  const paint=()=>{ grid.innerHTML=''; L.slice(pg*24, pg*24+24).forEach(w=>{ const x=ViVocab.of(w), b=el('button','cw-leaf', `${x.ic}<small>${w}</small>`); b.onclick=()=>{ sfx.tap(); animateOnce(b, 'mg-pop'); info.innerHTML=`<b>${x.ic} ${w}</b> ${x.nghia}.<br><i>${x.vd}</i>`; say([w+'.', x.nghia+'.', x.vd]); }; grid.appendChild(b); });
    info.innerHTML=''; if(!L.length){ info.innerHTML='Cây đang chờ chiếc lá đầu tiên. '; const b=el('button','cw-btn cw-next','🌱 Tìm lá'); b.onclick=()=>{ sfx.tap(); document.getElementById('stage').__open('mix'); }; info.appendChild(b); }
    else { info.appendChild(el('span', null, 'Chạm một chiếc lá để nghe nhé! ')); if(n>1){ const b=el('button','cw-btn cw-branch','🌿 Cành khác'); b.onclick=()=>{ sfx.tap(); pg=(pg+1)%n; paint(); }; info.appendChild(b); } } };
  paint(); say(L.length ? 'Đây là cây từ của con. Con chạm một chiếc lá nhé!' : 'Cây đang chờ chiếc lá đầu tiên. Mình đi tìm lá nhé!');
}
/* kéo một thẻ chữ vào ô; chạm thẻ rồi chạm ô cũng được */
function cwChip(t, tray, onDrop){ const b=el('div','cw-chip', t); b.dataset.t=t; draggable(b, {onStart(){ b.classList.add('drag'); say(t); }, onMove(dx, dy){ b.style.transform=`translate(${dx}px,${dy}px)`; }, onDrop(x, y, ev){ b.classList.remove('drag'); b.style.transform=''; onDrop(b, ev && ev.clientX!=null ? ev.clientX : x, ev && ev.clientY!=null ? ev.clientY : y); }}); tray.appendChild(b); return b; }
const cwIn=(n, x, y)=>{ const r=n.getBoundingClientRect(); return x>=r.left && x<=r.right && y>=r.top && y<=r.bottom; };
function cwWeb(ctx, body, alive, end){
  const p=ctx.prog && CW_WEB[ctx.prog.k] ? ctx.prog : null, k=p ? p.k : Mini.get('cwWeb', 0)%CW_WEB.length, [g, ic, good, bad, mean]=CW_WEB[k], got=p ? p.got : []; if(!p) Mini.set('cwWeb', k+1);
  const web=el('div','cw-web', `<div class="cw-root">${ic}<b>${g}</b></div>`), tray=el('div','cw-tray'), note=el('div','cw-note', `Tiếng nào ghép được với <b>${g}</b>?`), slots=good.map((_, i)=>{ const s=el('div','cw-slot s'+i); web.appendChild(s); return s; }); body.classList.add('cw-col'); body.append(web, note, tray);
  const save=()=>ctx.save({step:got.length+1, k, got}), paint=()=>slots.forEach((s, i)=>{ const w=got[i]; s.textContent=w ? good.find(x=>x[0]===w)[1] : ''; s.classList.toggle('on', !!w); }); paint(); save();
  shuffle(good.map(x=>x[0]).concat(bad)).filter(t=>!got.includes(t)).forEach(t=>cwChip(t, tray, (b, x, y)=>{ if(b.locked || !cwIn(web, x, y)) return; const w=good.find(z=>z[0]===t);
    if(!w){ sfx.tap(); animateOnce(b, 'mg-pop'); note.innerHTML=`“${t}” chưa ghép được với <b>${g}</b>. Con thử tiếng khác nhé!`; say(`${t} chưa ghép được với ${g}. Con thử tiếng khác nhé!`); return; }
    b.locked=true; b.remove(); got.push(t); sfx.drop(); paint(); burstAt(slots[got.length-1], 6); note.textContent=w[1]; save(); if(got.length<good.length){ say(w[1]); return; } note.textContent=mean; afterSay([...got.map(z=>good.find(v=>v[0]===z)[1]+'.'), mean], ()=>later(()=>{ if(alive()) end(''); }, 500)); }));
  if(!p) say(`Tiếng nào ghép được với ${g}? Con kéo vào mạng nhé!`);
}
function cwScale(ctx, body, alive, end){
  const p=ctx.prog && CW_SCALE[ctx.prog.k] ? ctx.prog : null, k=p ? p.k : Mini.get('cwScale', 0)%CW_SCALE.length, S=CW_SCALE[k], got=p ? p.got : []; if(!p) Mini.set('cwScale', k+1);
  const lad=el('div','cw-lad'), note=el('div','cw-note','Xếp từ nhẹ nhất tới mạnh nhất nhé!'), tray=el('div','cw-tray'), slots=S.map((_, i)=>{ const s=el('div','cw-step h'+i); lad.appendChild(s); return s; }); body.classList.add('cw-col'); body.append(lad, note, tray);
  const save=()=>ctx.save({step:got.length+1, k, got}), paint=()=>slots.forEach((s, i)=>{ const on=got.includes(i); s.textContent=on ? S[i] : ''; s.classList.toggle('on', on); }); paint(); save();
  shuffle([0,1,2]).filter(i=>!got.includes(i)).forEach(i=>cwChip(S[i], tray, (b, x, y)=>{ if(b.locked) return; const j=slots.findIndex(s=>cwIn(s, x, y)); if(j<0 || got.includes(j)) return;
    if(j!==i){ sfx.tap(); animateOnce(b, 'mg-pop'); const t=`“${S[i]}” ${i>j ? 'mạnh hơn' : 'nhẹ hơn'} một chút. Con thử bậc khác nhé!`; note.textContent=t; say(t.replace(/[“”]/g, '')); return; }
    b.locked=true; b.remove(); got.push(i); sfx.drop(); paint(); burstAt(slots[i], 6); save(); if(got.length<3){ say(S[i]); return; } note.textContent=S.join(' → '); afterSay(S.map(t=>t+'.'), ()=>later(()=>{ if(alive()) end(''); }, 500)); }));
  if(!p) say(`Con xếp từ nhẹ nhất tới mạnh nhất nhé!`);
}
GAMES.wordtree = {ic:'🌳', vi:'Cây từ của bé', en:'Word tree', bg:'#8fc48a', start:startWordTree, mascot:false};
