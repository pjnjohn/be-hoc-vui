'use strict';
/* =========================================================
   ♟️ BÀN CỜ CHUNG (bản 337, CO1) – khung của kệ "Cờ và dân gian": Ô ăn quan (oanquan.js), Thả hoa, Cờ gánh.
   Báo cáo: "Cờ và trò dân gian nghĩ trước một bước". Mọi lời: CHỜ DUYỆT.
   - Chạm trò là vào bàn ngay, chơi với Gấu, làm tiếp ván dở. ☰ mở bảng chọn: Gấu / Hai người, cỡ bàn, ván mới, cách chơi.
   - Gấu tự chỉnh sức: q = xác suất chọn nước tốt nhất, bắt đầu 0,25; bé hơn thì +0,15, bé kém thì −0,15 (0–0,9). Bé không thấy.
   - Đổi người đi trước mỗi ván. ↩️ đi lại không giới hạn. 💡 chỉ một nước hay. Không "thắng / thua", không lưu số ván.
   - Lưu theo bé trong kho mini: bg_<trò> = {size, two, q, first, st, best}.
   Trò đưa vào G: {key, ic, vi, en, ratio, tall, sizes:[{id,vi,en}], size0(), init(size, first)→s, ok(s), over(s), score(s)→[bé, bạn], ai(s,q), hint(s),
     how:[[svg,vi,en]…], hello(), praise(best), endLine?(s, chênh), puz?(i, cỡ)→{s, ask, good:[nước đúng], yes, no} (12 thế cờ một nước, ☰ → 🧩), mount(board, api)→{draw(s), basket(el,p,s), choose(s,on), pick(s,m), play(s,m)→{s,gain}, hint(s,m), pre?(s), demo?(s)}}
   ========================================================= */
const bgT = () => window.__bgFast || 1;   // chỉ test chỉnh để chạy nhanh
const Board = {
  Q0: .25,
  get(key){ const v=Mini.get('bg_'+key, null); return v && typeof v==='object' ? v : {}; },
  tune(q, diff){ return Math.round(Math.max(0, Math.min(.9, q+(diff>0 ? .15 : diff<0 ? -.15 : 0)))*100)/100; },
  run(stage, G){
    const D=Object.assign({size:null, two:false, q:Board.Q0, first:0, st:null, best:null}, Board.get(G.key)), off=[];
    if(!G.sizes.some(z=>z.id===D.size)) D.size=null;
    const size=()=>D.size || G.size0(), save=()=>Mini.set('bg_'+G.key, D);
    let dead=false, tok=0, busy=false, hist=[], s=null, fast=false, lineSay='', pz=null;
    const root=el('div','mg bcg bcg-'+G.key), top=el('div','bcg-top'), side=[1,0].map(p=>{ const b=el('div','bcg-side p'+p); b.innerHTML='<span class="bcg-av"></span><div class="bcg-bk"></div>'; return b; });
    const ask=el('div','bcg-ask'), line=el('div','bcg-line'), sayB=el('button','mg-say','🔊'), wrap=el('div','mg-wrap'), board=el('div','mg-board bcg-board'), bar=el('div','bcg-bar');
    line.setAttribute('aria-live','polite'); sayB.setAttribute('aria-label', tr('Nghe lại','Listen again')); sayB.onclick=()=>say(lineSay);
    ask.append(line, sayB); top.append(side[0], ask, side[1]);
    const back=el('button','bcg-b bcg-back','↩️'), tip=el('button','bcg-b bcg-tip','💡'); back.setAttribute('aria-label', tr('Đi lại','Undo')); tip.setAttribute('aria-label', tr('Gợi ý','Hint')); bar.append(back, tip);
    root.append(Mini.head({menu:()=>menu()}, `${G.ic} ${tr(G.vi, G.en)}`), top, wrap, bar); wrap.appendChild(board); stage.appendChild(root); off.push(Mini.fit(wrap, board, G.ratio, {tall:G.tall}));
    const alive=t=>!dead && t===tok && root.isConnected, wait=ms=>mwait(ms*bgT());
    /* t = chữ, voice = lời đọc (mặc định như chữ). Hai người chơi: chỉ đọc khi chạm 🔊 */
    const talk=(t, voice)=>{ line.textContent=t; lineSay=voice||t; if(!api.two()) say(lineSay); };
    const api={ board, stage, isFast:()=>fast, alive:()=>{ const t=tok; return ()=>alive(t); }, wait, talk, two:()=>D.two && !pz, puz:()=>!!pz, go:m=>{ if(!busy) move(m); }, who:p=>p ? (D.two && !pz ? '👤' : '🐻') : '🧒',
      basket:st=>[0,1].forEach(p=>V.basket(side[1-p].querySelector('.bcg-bk'), p, st)) };
    const V=G.mount(board, api); if(V.off) off.push(V.off);
    const face=()=>{ [0,1].forEach(p=>{ const n=side[1-p]; n.querySelector('.bcg-av').textContent=api.who(p); n.classList.toggle('on', !!s && !G.over(s) && s.p===p); }); back.disabled=busy || !!pz || !hist.some(h=>D.two || h.p===0); tip.disabled=busy; };
    const show=()=>{ V.draw(s); api.basket(s); face(); };
    const myTurn=()=>s.p===0 || D.two;
    const turnLine=()=>D.two ? tr(`Tới lượt ${api.who(s.p)}`, `${api.who(s.p)} to move`) : tr('Tới lượt con!','Your turn!');
    async function turn(intro){ const t=tok; busy=true; fast=false; face(); V.choose(s, false);
      if(G.over(s)) return end();
      if(V.pre){ const r=await V.pre(s); if(!alive(t)) return; if(r){ s=r; D.st=s; save(); show(); if(G.over(s)) return end(); } }
      if(myTurn()){ busy=false; face(); V.choose(s, true); if(intro!==false && (D.two || !lineKeep)) talk(turnLine()); lineKeep=false; return; }
      await wait(800); if(!alive(t)) return; const m=G.ai(s, D.q); await V.pick(s, m); if(!alive(t)) return; await move(m); }
    let lineKeep=false;   // câu Gấu vừa nói còn trên màn thì không đè bằng "Tới lượt con"
    async function move(m){ if(pz) return pzMove(m); const t=tok, p=s.p; busy=true; Hand.clear(); hist.push(JSON.parse(JSON.stringify(s))); if(hist.length>300) hist.shift(); face(); V.choose(s, false);
      const r=await V.play(s, m); if(!alive(t)) return; s=r.s; if(p===0 && r.gain>0 && (!D.best || r.gain>D.best)) D.best=r.gain; D.st=s; save(); show(); lineKeep=!!r.said; await turn(); }
    function fresh(first){ tok++; pz=null; stopSpeech(); Hand.clear(); hist=[]; if(first!=null) D.first=first; D.best=null; s=G.init(size(), D.first); D.st=s; save(); const o=stage.querySelector('.bcg-end'); if(o) o.remove(); show(); hello(); }
    /* 🧩 thế cờ một nước: chưa đúng thì trả bàn về như cũ, sai 2 lần thì chỉ chỗ; hết 12 thế quay về ván đang chơi */
    function puzzle(i){ tok++; stopSpeech(); Hand.clear(); const e=stage.querySelector('.bcg-end'); if(e) e.remove(); pz={i, miss:0, P:G.puz(i, size())}; s=pz.P.s; busy=false; fast=false; show(); V.choose(s, true); line.textContent=`🧩 ${i+1}/12. ${pz.P.ask}`; lineSay=pz.P.ask; say(lineSay); }
    async function pzMove(m){ const t=tok, P=pz.P, good=P.good.some(g=>JSON.stringify(g)===JSON.stringify(m)); busy=true; Hand.clear(); face(); V.choose(s, false); const r=await V.play(s, m); if(!alive(t)) return;
      if(good){ sfx.good(); talk(P.yes); const i=pz.i+1; D.pz=i%12; save(); await wait(2200); if(!alive(t)) return; if(i<12) return puzzle(i); talk(tr('Con giải hết 12 thế rồi!','You solved all 12!')); await wait(2200); if(alive(t)) resume(); return; }
      talk(P.no); await wait(1300); if(!alive(t)) return; pz.miss++; busy=false; show(); V.choose(s, true); if(pz.miss>=2) V.hint(s, P.good[0]); }
    function resume(){ if(!D.st) return fresh(); tok++; stopSpeech(); pz=null; s=D.st; hist=[]; lineKeep=false; show(); turn(); }
    async function hello(){ const t=tok; busy=true; face(); V.choose(s, false);
      if(V.demo && !D.two && !Mini.get('bg_tip_'+G.key, 0) && s.p===0){ await V.demo(s); if(!alive(t)) return; Mini.set('bg_tip_'+G.key, 1); show(); talk(tr('Tớ xếp lại bàn rồi. Con đi trước nhé!','I reset the board. You go first!')); lineKeep=true; }
      else { const h=G.hello ? G.hello() : '', f=D.two ? turnLine() : s.p===0 ? tr('Con đi trước nhé!','You go first!') : tr('Ván này tớ đi trước nhé!','I go first this time!'); talk(h ? h+' '+f : f, f); if(h) lineSay=h+' '+f; lineKeep=true; }
      turn(); }
    /* hết ván: hai bên cùng đếm, một câu về nước hay nhất của bé, rồi tự sang ván mới */
    async function end(){ const t=tok; busy=true; face(); const [a,b]=G.score(s), d=a-b; if(!D.two) D.q=Board.tune(D.q, d); D.first=1-D.first; D.st=null; save(); const best=D.best;
      await wait(700); if(!alive(t)) return; const o=el('div','mg-done bcg-end'), c=el('div','mg-donecard');
      const l = D.two ? (G.endLine ? G.endLine(s, d, api) : tr('Hai bên cùng đếm nào!','Let\'s count together!')) : [G.endLine ? G.endLine(s, d, api) : d>0 ? tr('Con gom được nhiều hơn tớ!','You gathered more than me!') : d<0 ? tr('Ván này Gấu gom nhiều hơn. Tiếc nhỉ! Mình thử lại nhé.','I gathered more this time. Aw! Let\'s try again.') : tr('Hai bên bằng nhau!','We are even!'), best ? G.praise(best) : ''].filter(Boolean).join(' ');
      const row=el('div','bcg-cnt'); [0,1].forEach(p=>{ const x=el('div','bcg-cs p'+p), k=el('div','bcg-bk'); x.append(el('span','bcg-av', api.who(p)), k); V.basket(k, p, s); row.appendChild(x); });
      const nx=el('button','btn mg-next', tr('▶️ Ván mới','▶️ New game')), hm=el('button','btn', tr('🏠 Về','🏠 Home')); let gone=false; const go=f=>()=>{ if(gone || !alive(t)) return; gone=true; sfx.tap(); f(); }; nx.onclick=go(()=>fresh()); hm.onclick=go(goHome);
      c.append(row, el('div','mg-doneline', l), nx, hm); o.appendChild(c); stage.appendChild(o); sfx.sparkle(); lineSay=l; line.textContent='';
      let held=false; o.addEventListener('pointerdown', e=>{ if(!e.target.closest('.mg-next')){ held=true; o.classList.add('held'); } }, true);
      if(!D.two){ await Promise.race([Promise.resolve(say(l)).catch(()=>{}), wait(9000)]); if(!alive(t)) return; }
      if(!held){ o.style.setProperty('--auto', Mini.AUTO_NEXT*bgT()/1000+'s'); nx.classList.add('autogo'); await wait(Mini.AUTO_NEXT); if(alive(t) && !held) nx.click(); } }
    back.onclick=()=>{ if(busy) return; while(hist.length){ const h=hist.pop(); if(D.two || h.p===0){ sfx.flip(); tok++; s=h; D.st=s; save(); show(); lineKeep=false; turn(); return; } } };
    tip.onclick=()=>{ if(busy) return; sfx.tap(); if(typeof Measure!=='undefined' && Measure.hint) try{ Measure.hint(); }catch(e){} V.hint(s, pz ? pz.P.good[0] : G.hint(s)); };
    /* bé chạm bàn khi đang rải / Gấu đang đi: rải nhanh, đáp nhẹ, không mất gì */
    board.addEventListener('pointerdown', ()=>{ if(!busy) return; fast=true; sfx.tap(); if(!isCalm()) animateOnce(side[0], 'bcg-nod'); });
    /* ☰: bảng chọn trong trò */
    function menu(){ const old=root.querySelector('.bcg-menu'); if(old){ old.remove(); return; } const o=el('div','bcg-menu'), c=el('div','bcg-mcard'), close=()=>o.remove();
      const grp=(name, L)=>{ const r=el('div','bcg-mrow'); r.setAttribute('role','group'); r.setAttribute('aria-label', name); L.forEach(([t,on,f,cls])=>{ const b=el('button','bcg-m'+(on ? ' on' : '')+(cls ? ' '+cls : ''), t); if(on!=null) b.setAttribute('aria-pressed', String(!!on)); b.onclick=()=>{ sfx.tap(); f(); }; r.appendChild(b); }); c.appendChild(r); };
      const two=v=>{ if(pz){ D.two=v; save(); close(); return resume(); } if(D.two!==v){ D.two=v; save(); tok++; stopSpeech(); lineKeep=false; const e=stage.querySelector('.bcg-end'); if(e || !D.st) { if(e) e.remove(); close(); return fresh(); } show(); turn(); } close(); };
      grp(tr('Chơi với ai','Who plays'), [['🐻 '+tr('Chơi với Gấu','Play with Bear'), !D.two && !pz, ()=>two(false), 'one'], ['👨‍👧 '+tr('Hai người','Two players'), D.two && !pz, ()=>two(true), 'two']]);
      if(G.sizes.length>1) grp(tr('Cỡ bàn','Board size'), G.sizes.map(z=>[tr(z.vi, z.en), size()===z.id, ()=>{ close(); if(size()===z.id) return; D.size=z.id; fresh(0); }, 'z-'+z.id]));
      grp('', [...(G.puz ? [['🧩 '+tr('Câu đố một nước','One-move puzzles'), !!pz, ()=>{ close(); puzzle(D.pz||0); }, 'puz']] : []), ['❓ '+tr('Cách chơi','How to play'), null, ()=>how(c, close), 'how'], ['🔄 '+tr('Ván mới','New game'), null, ()=>{ close(); fresh(); }, 'new']]);
      grp('', [['▶️ '+tr('Chơi tiếp','Keep playing'), null, close, 'go']]);
      o.onclick=e=>{ if(e.target===o) close(); }; o.appendChild(c); root.appendChild(o); }
    function how(c, close){ c.innerHTML=''; c.classList.add('wide'); const r=el('div','bcg-how'); G.how.forEach(([pic,vi,en],i)=>{ const b=el('button','bcg-hw', `<span class="bcg-hp">${pic}</span><span>${i+1}. ${tr(vi,en)}</span>`); b.onclick=()=>say(tr(vi,en)); r.appendChild(b); }); const k=el('button','bcg-m go','▶️ '+tr('Chơi tiếp','Keep playing')); k.onclick=()=>{ sfx.tap(); stopSpeech(); close(); }; c.append(r, k); say(G.how.map(h=>tr(h[1],h[2])).join(' ')); }
    Mini.idle({stage, off}, n=>{ if(busy || D.two || root.querySelector('.bcg-menu')) return false; if(n===1) say(pz ? lineSay : turnLine()); else V.hint(s, pz ? pz.P.good[0] : G.hint(s), true); });
    let ok=false; try{ ok=!!D.st && G.ok(D.st) && !G.over(D.st); }catch(e){}
    if(ok){ s=D.st; show(); turn(); } else fresh();
    Mini.lift(stage);
    stage.__bg={s:()=>s, D, G, V, api, busy:()=>busy, move, set:st=>{ tok++; hist=[]; s=st; D.st=s; save(); const e=stage.querySelector('.bcg-end'); if(e) e.remove(); show(); lineKeep=false; return turn(); }, fresh, menu, puzzle, pz:()=>pz, speed:()=>{ fast=true; }};
    return ()=>{ dead=true; tok++; Hand.clear(); off.forEach(f=>{ try{ f(); }catch(e){} }); stage.__bg=null; Mini.unlift(); };
  }
};
