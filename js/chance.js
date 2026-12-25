'use strict';
/* ==========================================================================
   🎒 ĐOÁN RỒI THỬ (bản 305, DL2) – cửa Khám phá, tiền tố CSS chn- (dùng chung khung dòng chữ, khay của .cht)
   Túi trong suốt · Bé xếp túi · Một lần thử · Thử nhiều lần · Viết tỉ số.
   Kết quả là ngẫu nhiên thật (Math.random), lấy xong luôn bỏ lại túi, mọi kết quả cùng một hiệu ứng: không cược, không thưởng, không màu "thắng".
   Đoán khác kết quả không phải là sai. Không khoá lớp. Lời: CHỜ DUYỆT.
   ========================================================================== */
const CHN_C = {red:['đỏ','red','#e8756b'], blue:['xanh','blue','#6f9fe0'], yellow:['vàng','yellow','#f3cf5a'], up:['mặt ngửa','heads','#f0c860'], down:['mặt sấp','tails','#d9b04a']};
const CHN_SCENES = [
  {id:'see',   ic:'👀', vi:'Túi trong suốt', en:'See-through bag', rec:()=>Mini.lv()<=1},
  {id:'make',  ic:'🎨', vi:'Bé xếp túi',     en:'Fill the bag',    rec:()=>Mini.lv()===2},
  {id:'once',  ic:'☝️', vi:'Một lần thử',    en:'One try',         rec:()=>Mini.lv()===3},
  {id:'many',  ic:'📈', vi:'Thử nhiều lần',  en:'Try many times',  rec:()=>Mini.lv()===4},
  {id:'ratio', ic:'➗', vi:'Viết tỉ số',     en:'Write the ratio', rec:()=>Mini.lv()>=5},
  {id:'real',  ic:'✋', vi:'Tung đồ thật',   en:'Real things'}   // DL3 (bản 306)
];
const chnNm = k => tr(CHN_C[k][0], CHN_C[k][1]);
const chnBag = o => Object.entries(o).flatMap(([k,n])=>Array(n).fill(k));
const chnDraw = bag => bag[Math.floor(Math.random()*bag.length)];   // chỉ nhìn rồi bỏ lại: túi không đổi
const chnHas = (bag, k) => bag.filter(x=>x===k).length;
/* túi bé xếp có đúng đề không: '' là đúng, không thì là lời gợi ý */
function chnCheck(task, bag){
  if(!bag.length) return tr('Túi còn trống. Con bỏ bi vào nhé!','The bag is empty. Put some marbles in!');
  if(task==='sure') return bag.every(x=>x==='red') ? '' : tr(`Túi còn bi ${chnNm(bag.find(x=>x!=='red'))}, nên có thể ra màu đó. Con bỏ ra nhé!`, `There is still a ${chnNm(bag.find(x=>x!=='red'))} one, so it could come out. Take it away!`);
  if(task==='can') return !chnHas(bag,'blue') ? tr('Túi chưa có bi xanh, nên không thể ra xanh. Con thêm vào nhé!','No blue marbles yet, so blue cannot come out. Add one!') : bag.every(x=>x==='blue') ? tr('Túi toàn bi xanh thì chắc chắn ra xanh. Con thêm một màu khác nhé!','All blue means certainly blue. Add another colour!') : '';
  return chnHas(bag,'yellow') ? tr('Túi còn bi vàng, nên vẫn có thể ra vàng. Con bỏ ra nhé!','There is still a yellow one, so yellow could come out. Take it away!') : '';
}
const CHN_TASK = {sure:['Con xếp túi chắc chắn ra bi đỏ nhé!','Fill the bag so red is certain!'], can:['Con xếp túi có thể ra bi xanh, nhưng không chắc chắn nhé!','Fill the bag so blue is possible, but not certain!'], never:['Con xếp túi không thể ra bi vàng nhé!','Fill the bag so yellow is impossible!']};

function startChance(stage){
  return Mini.run(stage, 'chance', CHN_SCENES, ctx=>{
    const sc=ctx.sc, lv=ctx.lv, s0=session, root=el('div','mg cht chn'), line=el('div','cht-line'), host=el('div','cht-host chn-host'), tray=el('div','mg-tray cht-tray');
    root.append(Mini.head(ctx, `${sc.ic} ${tr(sc.vi, sc.en)}`), line, host, tray); stage.appendChild(root);
    let step=(ctx.prog && +ctx.prog.step) || 0, gen=0, hand=null; const ROUNDS=sc.id==='real' ? 1 : sc.id==='make' || sc.id==='once' ? 3 : 2;
    const wait=(ms, fn)=>{ const g=gen; later(()=>{ if(g===gen && session===s0 && stage.isConnected) fn(); }, ms); };
    const talk=(vi, en)=>{ line.textContent=tr(vi, en); say(tr(vi, en)); }, tell=t=>{ line.textContent=t; say(t); };
    const X=stage.__chn={scene:sc.id, bag:()=>bag, cnt:()=>Object.assign({}, cnt), tries:()=>tries, busy:()=>busy, auto:null};
    let bag=[], cnt={}, tries=0, busy=false, keys=[], guess=null, cols=null, B=null;
    ctx.off.push(()=>{ gen++; Hand.clear(); });
    const btn=(cls, html, fn)=>{ const b=el('button', cls, html); b.onclick=()=>fn(b); return b; };
    const ball=k=>`<i class="chn-b ${k}" style="--k:${CHN_C[k][2]}">${k==='up' ? '🙂' : k==='down' ? '⭐' : ''}</i>`;
    const face=k=>`${ball(k)}<b>${chnNm(k)}</b>`;
    const choose=(list, fn)=>{ tray.innerHTML=''; const bs=list.map(([k, h])=>{ const b=btn('lb-opt chn-o', h, ()=>fn(k, b)); b.dataset.k=k; tray.appendChild(b); return b; }); hand=()=>bs.find(b=>!b.disabled); return bs; };
    const nextBtn=()=>{ const b=btn('lb-opt lb-next', '➡️ '+tr('Tiếp','Next'), ()=>{ sfx.tap(); next(); }); tray.appendChild(b); hand=()=>b; X.auto=async()=>b.click(); return b; };
    const next=()=>{ step++; ctx.save({step}); if(step<ROUNDS){ round(); return; } gen++; X.auto=null; hand=null; tray.innerHTML=''; ctx.done({see:tr('Con nhìn túi rồi đoán, rồi tự thử!','You looked, guessed and tried!'), make:tr('Con xếp được ba cái túi khác nhau!','You filled three different bags!'), once:tr('Con tìm đủ mọi khả năng!','You found every possible result!'), many:tr('Con thử nhiều lần rồi nhìn cột!','You tried many times and read the bars!'), ratio:tr('Con viết kết quả thành tỉ số!','You wrote your results as a ratio!'), real:tr('Con thử bằng đồ thật rồi ghi thành cột!','You tried with real things and made a chart!')}[sc.id]); };
    /* dụng cụ: túi trong suốt hoặc đồng xu, và chỗ hiện viên vừa lấy */
    const tool=()=>{ const coin=bag[0]==='up' || bag[0]==='down', w=el('div','chn-tool'), t=el('div', coin ? 'chn-coin' : 'chn-bag', coin ? ball('up') : ''), out=el('div','chn-out'); w.append(t, out); const paint=()=>{ if(!coin) t.innerHTML=bag.map((k,i)=>ball(k).replace('<i ',`<i data-i="${i}" `)).join(''); }; paint();
      return {w, t, coin, paint, show:k=>{ out.innerHTML=ball(k); if(coin) t.innerHTML=ball(k); animateOnce(out.firstChild,'chn-pop'); }, clear:()=>{ out.innerHTML=''; }}; };
    /* cột số lần: cao theo số lần ra, chung một thang */
    const columns=()=>{ const c=el('div','chn-cols'), M=keys.map(k=>{ const d=el('div','chn-col', `<div class="chn-tk"><i style="background:${CHN_C[k][2]}"><b>0</b></i></div><span>${face(k)}</span><em></em>`); d.dataset.k=k; c.appendChild(d); return d; });
      return {c, draw(){ const top=Math.max(10, ...keys.map(k=>cnt[k])); keys.forEach((k,i)=>{ const b=M[i].querySelector('.chn-tk i'); b.style.height=cnt[k]/top*100+'%'; b.firstChild.textContent=cnt[k]; M[i].querySelector('em').textContent=guess===k ? '💭 '+tr('con đoán','your guess') : ''; }); }}; };
    const setup=(o)=>{ bag=chnBag(o); keys=Object.keys(o); cnt={}; keys.forEach(k=>cnt[k]=0); tries=0; guess=null; host.innerHTML=''; B=tool(); host.appendChild(B.w); };
    const one=()=>{ const k=chnDraw(bag); cnt[k]++; tries++; return k; };
    /* thử n lần: 1 lần thì thấy từng viên; nhiều lần chạy nhanh, bé chạm vào khung thì hiện luôn */
    const run=(n, ms, then)=>{ if(busy) return; busy=true; hand=null; tray.querySelectorAll('button').forEach(b=>b.disabled=true); const g=gen, t0=performance.now(); let k=null, left=n, skip=false; const tap=()=>{ skip=true; }; host.addEventListener('pointerdown', tap);
      const f=now=>{ if(g!==gen || session!==s0 || !host.isConnected){ busy=false; host.removeEventListener('pointerdown', tap); return; } const due=skip ? n : Math.min(n, Math.ceil(Math.max(0, now-t0)/ms*n)); while(n-left<due){ k=one(); left--; } if(k){ if(n===1) sfx.pop(); B.show(k); } if(cols) cols.draw(); if(left>0){ requestAnimationFrame(f); return; } host.removeEventListener('pointerdown', tap); busy=false; tray.querySelectorAll('button').forEach(b=>b.disabled=false); then(k); }; requestAnimationFrame(f); };
    const back=()=>B.coin ? '' : tr(' Mình bỏ lại vào túi nhé.',' Back into the bag it goes.');

    const G={
      /* DL3: tung đồng xu hay lấy bóng thật, bé chạm kết quả, app vẽ cột; đang dở thì nhớ ở 'chn_real' */
      real(){ const T=[['up','down'],['red','blue'],['red','blue','yellow']], saved=Mini.get('chn_real', null); const start=(i, his)=>{ keys=T[i]; bag=[]; cnt={}; keys.forEach(k=>cnt[k]=0); his=his.filter(k=>keys.includes(k)).slice(0,100); his.forEach(k=>cnt[k]++); tries=his.length; guess=null; host.innerHTML=''; tray.innerHTML=''; cols=columns(); host.appendChild(cols.c); cols.draw(); const keep=()=>{ Mini.set('chn_real', {t:i, h:his}); tries=his.length; cols.draw(); ok.disabled=un.disabled=!his.length; };
          keys.forEach(k=>{ const b=btn('lb-opt chn-o', face(k), ()=>{ if(his.length>=100){ tell(tr('Nhiều lắm rồi! Mình xem cột nhé.','That is plenty! Let us look at the bars.')); return; } sfx.pop(); his.push(k); cnt[k]++; keep(); say(`${cnt[k]} ${tr('lần','')} ${chnNm(k)}`); }); b.dataset.k=k; tray.appendChild(b); });
          const un=btn('lb-opt','↶', ()=>{ if(!his.length) return; sfx.tap(); cnt[his.pop()]--; keep(); }), ok=btn('lb-opt lb-next', '✅ '+tr('Xong','Done'), ()=>{ if(!his.length) return; sfx.tap(); Mini.set('chn_real', null); tray.innerHTML=''; tell(tr(`Con thử ${his.length} lần: ${keys.map(k=>`${cnt[k]} lần ${chnNm(k)}`).join(', ')}.`, `${his.length} tries: ${keys.map(k=>`${cnt[k]} ${chnNm(k)}`).join(', ')}.`)); nextBtn(); }); un.setAttribute('aria-label', tr('Bỏ lần vừa ghi','Undo the last one')); tray.append(un, ok); keep(); hand=()=>his.length>=5 ? ok : tray.firstChild; X.auto=async()=>(his.length<5 ? tray.children[his.length%2] : ok).click();
          talk(i===0 ? 'Con tung đồng xu thật, rồi chạm mặt vừa ra nhé!' : 'Con nhắm mắt lấy một quả bóng thật, chạm màu vừa ra, rồi bỏ lại nhé!', i===0 ? 'Toss a real coin, then tap the side you got!' : 'Take a real ball without looking, tap its colour, then put it back!'); };
        if(saved && T[saved.t] && Array.isArray(saved.h) && saved.h.length){ start(saved.t, saved.h); return; }
        const box=el('div','cht-fam'); T.forEach((ks,i)=>box.appendChild(btn('lb-opt cht-q chn-o', ks.map(ball).join('')+' '+(i===0 ? tr('Đồng xu thật','A real coin') : tr(`Bóng ${ks.length} màu`, `Balls in ${ks.length} colours`)), ()=>{ sfx.tap(); start(i, []); }))); host.appendChild(box); hand=()=>box.firstChild; X.auto=async()=>box.firstChild.click(); talk('Con có đồ thật nào? Nhờ bố mẹ lấy giúp nhé!','What real things do you have? Ask a grown-up to help!'); },

      see(){ const a=shuffle(['red','blue','yellow']).slice(0, lv===0 || step===0 ? 2 : 3), ns=a.length===2 ? pick([[4,1],[5,1],[5,2]]) : [5,2,1]; const o={}; shuffle(a.map((k,i)=>[k,ns[i]])).forEach(([k,n])=>o[k]=n); setup(o); bag=shuffle(bag); B.paint(); const log=el('div','chn-log'); host.appendChild(log);
        const many=keys.slice().sort((p,q)=>o[q]-o[p]); talk('Con nhìn vào túi. Lấy một viên thì dễ ra màu nào hơn?','Look in the bag. Which colour is more likely?'); let n=0;
        choose(keys.map(k=>[k, face(k)]), k=>{ sfx.tap(); guess=k; tray.innerHTML=''; const d=btn('lb-opt lb-next chn-draw', '✋ '+tr('Lấy một viên','Take one'), ()=>run(1, 1, r=>{ n++; log.innerHTML+=ball(r); const same=r===guess; if(n<3){ tell(tr(same ? `Ra bi ${chnNm(r)}, giống con đoán.` : `Lần này ra bi ${chnNm(r)}, khác con đoán. Thử nữa xem nhé!`, same ? `${chnNm(r)}, just as you guessed.` : `This time it is ${chnNm(r)}, not your guess. Try again!`)+back()); hand=()=>d; return; }
            tray.innerHTML=''; tell(tr(`Túi có ${many.map(q=>`${o[q]} viên ${chnNm(q)}`).join(', ')}. Màu ${chnNm(many[0])} nhiều nhất nên dễ ra hơn, nhưng màu khác vẫn có thể ra.`, `The bag has ${many.map(q=>`${o[q]} ${chnNm(q)}`).join(', ')}. There is most ${chnNm(many[0])}, so it is more likely, but the others can still come out.`)); nextBtn(); })); tray.appendChild(d); hand=()=>d; X.auto=async()=>{ if(!busy) d.click(); }; talk(`Con đoán màu ${CHN_C[k][0]}. Giờ mình lấy thử nhé!`, `You guess ${CHN_C[k][1]}. Now let us try!`); }); X.auto=async()=>tray.querySelector('button').click(); },

      make(){ const task=['sure','can','never'][step%3]; X.task=task; bag=[]; keys=['red','blue','yellow']; host.innerHTML=''; B=tool(); host.appendChild(B.w); B.t.classList.add('open'); talk(...CHN_TASK[task]); let done=false;
        const put=k=>{ if(done) return; if(bag.length>=10){ tell(tr('Túi đầy rồi!','The bag is full!')); return; } sfx.pop(); bag.push(k); B.paint(); }; B.t.onclick=e=>{ const i=e.target.closest('[data-i]'); if(!i || done) return; sfx.tap(); bag.splice(+i.dataset.i,1); B.paint(); };
        keys.forEach(k=>{ const b=btn('lb-opt chn-o', '➕ '+face(k), ()=>put(k)); b.dataset.k=k; b.setAttribute('aria-label', tr('Thêm bi ','Add ')+chnNm(k)); tray.appendChild(b); });
        const ok=btn('lb-opt lb-next', '✅ '+tr('Xong','Done'), ()=>{ sfx.tap(); if(done) return; const m=chnCheck(task, bag); if(m){ tell(m); return; } done=true; hand=null; X.auto=null; tray.innerHTML=''; const k=chnDraw(bag); cnt={}; wait(300, ()=>{ B.show(k); sfx.pop(); tell(({sure:tr('Túi toàn bi đỏ nên chắc chắn ra đỏ!','All red, so red is certain!'), can:tr(`Lần này ra bi ${chnNm(k)}. Túi này có thể ra xanh, cũng có thể ra màu khác.`,`This time ${chnNm(k)}. Blue is possible, and so are the others.`), never:tr(`Ra bi ${chnNm(k)}. Túi không có bi vàng nên không thể ra vàng!`,`${chnNm(k)}. No yellow in the bag, so yellow is impossible!`)})[task]); nextBtn(); }); }); tray.appendChild(ok); hand=()=>bag.length ? ok : tray.firstChild;
        X.put=put; X.auto=async()=>{ if(!bag.length) (task==='can' ? ['blue','red'] : ['red']).forEach(put); ok.click(); }; },

      once(){ const T=[{up:1,down:1},{red:1,blue:1},{red:2,blue:1,yellow:1}][step%3], coin=!!T.up; setup(T); const pool=coin ? ['up','down'] : ['red','blue','yellow'], on=new Set(); let done=false; talk(coin ? 'Tung đồng xu một lần. Có thể ra mặt nào? Con chọn hết nhé!' : 'Lấy một viên bi. Có thể ra màu nào? Con chọn hết nhé!', coin ? 'Toss the coin once. Which sides are possible? Pick them all!' : 'Take one marble. Which colours are possible? Pick them all!');
        pool.forEach(k=>{ const b=btn('lb-opt chn-o', face(k), ()=>{ if(done) return; sfx.tap(); on.has(k) ? on.delete(k) : on.add(k); b.classList.toggle('on', on.has(k)); b.setAttribute('aria-pressed', on.has(k)); say(chnNm(k)); }); b.dataset.k=k; b.setAttribute('aria-pressed', 'false'); tray.appendChild(b); });
        const ok=btn('lb-opt lb-next', '✅ '+tr('Xong','Done'), ()=>{ sfx.tap(); if(done) return; const no=[...on].find(k=>!T[k]), miss=keys.find(k=>!on.has(k)); if(no){ tell(tr(`Túi không có bi ${chnNm(no)}, nên không thể ra ${chnNm(no)}.`, `There is no ${chnNm(no)} in the bag, so it is impossible.`)); return; } if(miss){ tell(on.size ? tr('Vẫn còn khả năng nữa đấy. Con nhìn lại xem!','There is one more possibility. Look again!') : tr('Con chọn những khả năng có thể ra nhé!','Pick what could come out!')); return; }
          done=true; X.auto=null; tray.innerHTML=''; tell(tr(`Đúng rồi, có ${keys.length} khả năng: ${keys.map(chnNm).join(', ')}. Mình thử một lần nhé!`, `Yes, ${keys.length} possibilities: ${keys.map(chnNm).join(', ')}. Let us try once!`)); const d=btn('lb-opt lb-next', coin ? '☝️ '+tr('Tung một lần','Toss once') : '✋ '+tr('Lấy một viên','Take one'), ()=>run(1, 1, r=>{ tray.innerHTML=''; tell(tr(`Ra ${chnNm(r)}. Đó là một trong ${keys.length} khả năng.`, `${chnNm(r)}. That is one of the ${keys.length} possibilities.`)); nextBtn(); })); tray.appendChild(d); hand=()=>d; X.auto=async()=>{ if(!busy) d.click(); }; }); tray.appendChild(ok); hand=()=>{ const k=keys.find(k=>!on.has(k)); return k ? tray.querySelector(`[data-k="${k}"]`) : ok; }; X.auto=async()=>hand().click(); },

      many(){ const T=step===0 ? {up:1,down:1} : {red:3,blue:1}, coin=!!T.up; setup(T); cols=columns(); host.appendChild(cols.c); cols.draw(); talk(coin ? 'Tung đồng xu nhiều lần thì mặt nào ra nhiều hơn? Con đoán nhé!' : 'Túi có 3 bi đỏ, 1 bi xanh. Lấy nhiều lần thì màu nào ra nhiều hơn?', coin ? 'If we toss many times, which side comes up more? Guess!' : '3 red and 1 blue. If we try many times, which comes out more?');
        const bs=choose(keys.map(k=>[k, face(k)]).concat([['same', tr('Gần bằng nhau','About the same')]]), k=>{ sfx.tap(); guess=k; cols.draw(); go(); }); X.auto=async()=>bs[0].click();
        const go=()=>{ tray.innerHTML=''; hand=null; const mk=(n, ms, h)=>btn('lb-opt chn-n', h, ()=>run(n, ms, after)), a=mk(1, 1, tr('Thử 1 lần','Try once')), b=mk(10, 900, tr('Thử 10 lần','Try 10 times')), c=mk(50, 1800, '⏩ '+tr('Thử nhanh 50 lần','Quick 50')); tray.append(a, b, c); hand=()=>tries<10 ? b : c; X.auto=async()=>{ if(!busy) (tries<10 ? b : c).click(); }; tell(tr('Giờ mình thử xem. Mỗi lần xong đều bỏ lại như cũ.','Now let us try. Everything goes back after each try.')); };
        let nx=false; const after=k=>{ hand=()=>tray.lastChild; const [p,q]=keys, gap=Math.abs(cnt[p]-cnt[q])/tries; if(tries<5){ tell(tr(`Ra ${chnNm(k)}. Thử thêm nữa nhé!`, `${chnNm(k)}. Try some more!`)); }
          else tell(tr(`${tries} lần: ${cnt[p]} lần ${chnNm(p)}, ${cnt[q]} lần ${chnNm(q)}. `, `${tries} tries: ${cnt[p]} ${chnNm(p)}, ${cnt[q]} ${chnNm(q)}. `)+(coin ? (tries<50 && gap>.15 ? tr('Tung ít lần thì hay lệch. Mình thử thêm xem.','A few tosses are often uneven. Let us try more.') : gap<=.2 ? tr('Hai cột gần bằng nhau.','The two bars are close.') : tr('Lần này vẫn hơi lệch. Thử thêm nữa cũng được!','Still a bit uneven. You can try more!')) : cnt.red>cnt.blue ? tr('Bi đỏ nhiều hơn trong túi nên thường ra nhiều hơn.','There is more red in the bag, so it usually comes out more.') : tr('Lần này ra khác. Mình thử thêm xem.','This time it is different. Let us try more.')));
          if(tries>=50 && !nx){ nx=true; nextBtn(); } }; },

      ratio(){ const T=step===0 ? {red:2,blue:3} : {up:1,down:1}; setup(T); const N=20, me=step===0 ? 'red' : 'down', res=[]; cols=columns(); host.appendChild(cols.c); cols.draw(); const nm=CHN_C[me];
        const part=()=>{ keys.forEach(k=>cnt[k]=0); tries=0; cols.draw(); B.clear(); talk(res.length ? `Thử lại 20 lần nữa. Lần này có bao nhiêu lần ra ${nm[0]}?` : `Thử 20 lần, rồi đếm số lần ra ${nm[0]} nhé!`, res.length ? `Try 20 more. How many ${nm[1]} this time?` : `Try 20 times and count the ${nm[1]}!`); tray.innerHTML=''; const d=btn('lb-opt lb-next', '⏩ '+tr('Thử 20 lần','Try 20 times'), ()=>run(N, 1500, ask)); tray.appendChild(d); hand=()=>d; X.auto=async()=>{ if(!busy) d.click(); }; };
        const pickOk=(list, a, no, then)=>{ let miss=0, ok=false; const bs=choose(shuffle(list).map(x=>[x, x]), (k,b)=>{ if(ok) return; if(k===a){ ok=true; X.auto=null; hand=null; sfx.good(); b.classList.add('lb-done'); wait(900, then); return; } b.disabled=true; b.classList.add('cht-out'); say(no); if(++miss>=2) bs.find(x=>x.dataset.k===a).classList.add('hintok'); }); hand=()=>bs.find(x=>x.dataset.k===a); X.auto=async()=>hand().click(); };
        const ask=()=>{ const h=cnt[me], a=`${h}/${N}`; X.ans=a; talk(`Có ${h} lần ra ${nm[0]} trên 20 lần thử. Con viết thành tỉ số nào?`, `${h} ${nm[1]} out of 20 tries. Which ratio is that?`); pickOk([...new Set([a, `${N}/${h||1}`, h===10 ? '10/10' : `${N-h}/${N}`, `${h}/${N-h||1}`])].slice(0,4), a, tr('Số lần ra viết trên, tổng số lần thử viết dưới.','The count goes on top, all the tries go below.'), ()=>{ res.push(h); if(res.length<2) part(); else cmp(); }); };
        const cmp=()=>{ const L=[tr('Lượt 1','Set 1'), tr('Lượt 2','Set 2'), tr('Bằng nhau','The same')], a=res[0]>res[1] ? L[0] : res[0]<res[1] ? L[1] : L[2]; talk(`Lượt 1 là ${res[0]}/20, lượt 2 là ${res[1]}/20. Lượt nào ra ${nm[0]} nhiều hơn?`, `Set 1 is ${res[0]}/20, set 2 is ${res[1]}/20. Which has more ${nm[1]}?`); pickOk(L, a, tr('Con so hai số ở trên nhé!','Compare the two top numbers!'), ()=>{ tray.innerHTML=''; tell(res[0]===res[1] ? tr('Hai lượt bằng nhau. Thử lần nữa thì có thể khác.','Both the same. Another set might differ.') : tr('Cùng một cái túi, cùng 20 lần, mà hai lượt vẫn có thể khác nhau.','Same thing, same 20 tries, and the two sets can still differ.')); nextBtn(); }); };
        part(); }
    };
    const round=()=>{ gen++; busy=false; Hand.clear(); stopSpeech(); host.innerHTML=''; tray.innerHTML=''; X.auto=null; hand=null; cols=null; G[sc.id](); };
    Mini.idle(ctx, n=>{ if(!hand || busy) return false; if(n===1){ if(line.textContent) say(line.textContent); return; } const h=hand(); if(h && h.isConnected) Hand.tap(h, {ms:3000}); });
    round();
  });
}
GAMES.chance = {ic:'🎒', vi:'Đoán rồi thử', en:'Guess and try', bg:'#8a7fb8', start:startChance, mascot:false};
