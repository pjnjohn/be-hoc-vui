'use strict';
/* ==========================================================================
   📊 BÉ LÀM BIỂU ĐỒ (bản 304, DL1) – cửa Khám phá, tiền tố CSS cht-
   Bé tự đếm rồi dựng biểu đồ: đếm rồi xếp · gạch kiểm đếm · kéo cột · một hình là hai · chia bánh.
   Dựng xong hỏi 3 câu, đọc to: có mấy → hơn kém mấy → nếu có thêm một nữa thì sao (câu cuối mọi lựa chọn đều hợp lí).
   Không chấm, không âm báo sai, không khoá lớp. Lời: CHỜ DUYỆT.
   ========================================================================== */
/* chủ đề số liệu bé tự chọn: [hình, tên, một (Anh), nhiều (Anh)] */
const CHT_TH = {
  animal: ['🐶','Con vật','Animals',[['🐱','con mèo','cat','cats'],['🐶','con chó','dog','dogs'],['🐰','con thỏ','rabbit','rabbits'],['🐟','con cá','fish','fish']]],
  fruit: ['🍎','Trái cây','Fruit',[['🍎','quả táo','apple','apples'],['🍌','quả chuối','banana','bananas'],['🍊','quả cam','orange','oranges'],['🍓','quả dâu','strawberry','strawberries']]],
  car: ['🚗','Xe','Vehicles',[['🚗','xe ô tô','car','cars'],['🚌','xe buýt','bus','buses'],['🚲','xe đạp','bike','bikes'],['🚚','xe tải','truck','trucks']]],
  sky: ['☀️','Thời tiết','Weather',[['☀️','ngày nắng','sunny day','sunny days'],['🌧️','ngày mưa','rainy day','rainy days'],['☁️','ngày nhiều mây','cloudy day','cloudy days'],['🌈','ngày có cầu vồng','rainbow day','rainbow days']]]
};
const CHT_SCENES = [
  {id:'sort',  ic:'🧺', vi:'Đếm rồi xếp',     en:'Count and sort',  rec:()=>Mini.lv()<=1},
  {id:'tally', ic:'✋', vi:'Gạch kiểm đếm',   en:'Tally marks',     rec:()=>Mini.lv()===2},
  {id:'bars',  ic:'📊', vi:'Kéo cột',         en:'Drag the bars',   rec:()=>Mini.lv()===3 || Mini.lv()===4},
  {id:'pair',  ic:'🔍', vi:'Một hình là hai', en:'One means two',   rec:()=>Mini.lv()===2 || Mini.lv()===3},
  {id:'pie',   ic:'🥧', vi:'Chia bánh',       en:'Pie chart',       rec:()=>Mini.lv()>=5},
  {id:'family', ic:'👨‍👩‍👧', vi:'Hỏi cả nhà',   en:'Ask the family'}
];
/* DL3 (bản 306): khảo sát cả nhà – [câu hỏi, đáp án]; đáp án = [hình, nhãn, nhãn Anh, cụm đếm, one (Anh), many (Anh)]. Không hỏi tên ai; giữ 4 khảo sát gần nhất ở 'cht_ask' = [{q, a:[đáp án], n:[số người]}] */
const chtPick = L => L.map(t=>[t[0], t[1], t[2], 'người chọn '+t[1], 'person who picked '+t[3], 'people who picked '+t[3]]);
const CHT_ASK = [
  ['Nhà mình thích quả gì?','Which fruit do we like?', chtPick(CHT_TH.fruit[3])],
  ['Nhà mình thích con vật nào?','Which animal do we like?', chtPick(CHT_TH.animal[3])],
  ['Hôm nay ai uống sữa?','Who drank milk today?', [['🥛','uống rồi','yes','người uống sữa rồi','person who drank milk','people who drank milk'],['⏰','chưa uống','not yet','người chưa uống sữa','person who has not yet','people who have not yet']]],
  ['Tối nay nhà mình ăn gì?','What shall we have for dinner?', chtPick([['🍚','cơm','rice','rice'],['🍜','mì','noodles','noodles'],['🍕','pizza','pizza','pizza'],['🍲','lẩu','hotpot','hotpot']])]
];
const CHT_ASK_MAX = 4;
function chtAsks(){ const L=Mini.get('cht_ask', []); return (Array.isArray(L) ? L : []).filter(s=>s && CHT_ASK[s.q] && Array.isArray(s.a) && Array.isArray(s.n) && s.a.length===s.n.length && s.a.length>1 && s.a.every(i=>CHT_ASK[s.q][2][i])).slice(-CHT_ASK_MAX); }
const chtAskData = s => s.a.map((i,k)=>{ const t=CHT_ASK[s.q][2][i]; return {e:t[0], lb:t[1], lbe:t[2], vi:t[3], en:t[4], ens:t[5], n:s.n[k]}; });
const CHT_COL = ['#f7a99b','#ffd37a','#9fd3a8','#a5bdea'];
const chtNm = d => tr(d.lb||d.vi, d.lbe||d.en), chtNms = d => tr(d.vi, d.ens);
/* số liệu một ván: các loại khác nhau, có ít nhất hai số khác nhau để hỏi hơn kém */
function chtData(sid, th, lv, step){
  const T=CHT_TH[th][3], mn=lv===0; let ns;
  if(sid==='tally') ns=mn ? [5, randInt(2,3)] : [randInt(5,7), randInt(3,4), randInt(1,2)];
  else if(sid==='pair') ns=distinct(3, ()=>2*randInt(2, lv<=2 ? 5 : 8));
  else if(sid==='pie') ns=(step%2 ? [4,2,1,1] : [5,2,1]);   // 8 bạn: một nửa là 4, một phần tư là 2
  else { const k=mn ? randInt(2,3) : randInt(3,4), hi=mn ? 5 : sid==='sort' ? 7 : 9; do{ ns=Array.from({length:k}, ()=>randInt(1,hi)); }while(new Set(ns).size<2 || (sid==='sort' && ns.reduce((a,b)=>a+b)>(mn ? 10 : 18))); if(sid==='bars' && lv>=4) ns=ns.map(n=>n*10); }
  ns=shuffle(ns.slice()); return shuffle(T.slice()).slice(0, ns.length).map((t,i)=>({e:t[0], vi:t[1], en:t[2], ens:t[3], n:ns[i]}));
}
/* vạch kiểm đếm: cứ 5 vạch là một bó, vạch thứ 5 gạch chéo */
function chtMarks(n){ let s=''; for(let i=0;i<n;i++){ const g=Math.floor(i/5)*60, k=i%5; s+=k<4 ? `<line x1="${g+8+k*11}" y1="6" x2="${g+8+k*11}" y2="42"/>` : `<line x1="${g+1}" y1="38" x2="${g+48}" y2="10"/>`; } const w=Math.max(60, Math.ceil(n/5)*60); return `<svg class="cht-marks" viewBox="0 0 ${w} 48" style="aspect-ratio:${w}/48" aria-hidden="true">${s}</svg>`; }
/* dải 8 ô uốn dần thành hình tròn: t = 0 là dải thẳng, 1 là cái bánh. Trả các điểm của ô s0–s1 */
function chtBend(s0, s1, t){ const L=420, A=Math.max(.02, 2*Math.PI*t), R=L/A, Re=L/(2*Math.PI), th=44+(2*Re-44)*t, cy=150-Re*t+R, P=[], at=(s,r)=>{ const f=(s-.5)*A-Math.PI/2; return [240+r*Math.cos(f), cy+r*Math.sin(f)]; };
  const n=Math.max(2, Math.ceil((s1-s0)*48)); for(let i=0;i<=n;i++) P.push(at(s0+(s1-s0)*i/n, R+th/2)); for(let i=n;i>=0;i--) P.push(at(s0+(s1-s0)*i/n, Math.max(0, R-th/2))); return {p:P.map(q=>q.map(v=>v.toFixed(1)).join()).join(' '), c:at((s0+s1)/2, R+th*.12)}; }

function startChart(stage){
  return Mini.run(stage, 'chart', CHT_SCENES, ctx=>{
    const sc=ctx.sc, lv=ctx.lv, s0=session, root=el('div','mg cht'), ths=el('div','cht-ths'), line=el('div','cht-line'), host=el('div','cht-host'), tray=el('div','mg-tray cht-tray');
    root.append(Mini.head(ctx, `${sc.ic} ${tr(sc.vi, sc.en)}`), ths, line, host, tray); stage.appendChild(root);
    let step=(ctx.prog && +ctx.prog.step) || 0, gen=0, fit=()=>{}, hand=null, D=[], V=null; const ROUNDS=sc.id==='family' ? 1 : 2, ids=Object.keys(CHT_TH).filter(k=>sc.id!=='tally' || k!=='sky');
    const theme=()=>{ const k=Mini.get('cht_th','animal'); return ids.includes(k) ? k : 'animal'; };
    const wait=(ms, fn)=>{ const g=gen; later(()=>{ if(g===gen && session===s0 && stage.isConnected) fn(); }, ms); };
    const talk=(vi, en)=>{ line.textContent=tr(vi, en); say(tr(vi, en)); };
    const C=stage.__cht={scene:sc.id, data:()=>D, q:()=>C.ask, shown:()=>V && V.count ? V.count() : null, fast:false, auto:null, ask:null};
    const ro=typeof ResizeObserver!=='undefined' ? new ResizeObserver(()=>fit()) : null; if(ro) ro.observe(host); const rs=()=>fit(); window.addEventListener('resize', rs);
    ctx.off.push(()=>{ gen++; if(ro) ro.disconnect(); window.removeEventListener('resize', rs); Hand.clear(); });
    const btn=(cls, html, fn)=>{ const b=el('button', cls, html); b.onclick=()=>fn(b); return b; };
    const drawTh=()=>{ ths.innerHTML=''; if(sc.id==='family') return; ids.forEach(k=>{ const t=CHT_TH[k], b=btn('cht-th'+(k===theme() ? ' on' : ''), t[0], ()=>{ sfx.tap(); if(k===theme()) return; Mini.set('cht_th', k); round(); }); b.dataset.k=k; b.setAttribute('aria-label', tr(t[1],t[2])); ths.appendChild(b); }); };

    /* ---- biểu đồ tranh: mỗi hàng một tên, mỗi hình một ô vuông bằng nhau ---- */
    const pict=(max, per, over)=>{ const p=el('div','cht-pic'), key=el('div','cht-key'), rows=D.map(d=>{ const r=el('div','cht-r', `<span class="cht-n"><i>${d.e}</i><b>${chtNm(d)}</b></span><span class="cht-cs"></span>`); p.appendChild(r); return {r, cs:r.lastChild, n:0}; });
      const legend=k=>{ per=k; key.textContent=tr(`1 hình = ${k}`, `1 picture = ${k}`); }; legend(per); p.appendChild(key);
      const cell=(i, half)=>{ const c=el('i','cht-c'+(half ? ' half' : ''), `<span>${D[i].e}</span>`); rows[i].cs.appendChild(c); rows[i].n+=half ? .5 : 1; return c; };
      const size=()=>{ const W=p.clientWidth, H=p.clientHeight; if(!W) return; const nw=W<520 ? 92 : 150, room=W-nw-14, rh=(H-30)/D.length-8, c=Math.floor(Math.max(18, Math.min(rh, over ? Math.max(30, room/(max*.8)) : room/max, over ? 96 : 68))); p.style.setProperty('--nw', nw+'px'); p.style.setProperty('--c', c+'px'); };
      return {p, rows, cell, legend, size, count:()=>rows.map(r=>r.n*per), hl:(i, from=0)=>rows.forEach((r,k)=>[...r.cs.children].forEach((c,j)=>c.classList.toggle('hl', k===i && j>=from))), add:i=>cell(i, per===2).classList.add('new'), per:()=>per}; };

    /* ---- 3 câu hỏi sau khi dựng xong ---- */
    const opts=(o, pickd)=>{ tray.innerHTML=''; return o.map(x=>{ const b=btn('lb-opt cht-o', x, ()=>pickd(x,b)); tray.appendChild(b); return b; }); };
    const num2=(ask, n, spread, help, then)=>{ const o=numOpts(n, spread); let miss=0, done=false; talk(...ask); C.ask={type:'num', a:o.a}; const bs=opts(o.opts, (x,b)=>{ if(done) return;
        if(String(x)===String(o.a)){ done=true; sfx.good(); b.classList.add('lb-done'); V.hl(-1); track(true, null); wait(700, then); return; }
        miss++; b.classList.add('cht-out'); b.disabled=true; help(); if(miss>=2) bs.forEach(k=>{ if(k.textContent===String(o.a)) k.classList.add('hintok'); }); });
      hand=()=>bs.find(b=>b.textContent===String(o.a)); C.auto=async()=>hand().click(); };
    const askAll=()=>{ const i=rnd(D.length); num2([`Có mấy ${D[i].vi}?`, `How many ${D[i].ens}?`], D[i].n, D[i].n>=10 ? 10 : 3, ()=>{ V.hl(i); say(V.per && V.per()===2 ? tr('Mỗi hình là hai. Mình đếm thêm hai nhé!','Each picture means two. Count by twos!') : tr('Mình cùng đếm lại chỗ sáng lên nhé!','Let’s count the bright ones together!')); }, askMore); };
    const askMore=()=>{ if(D.every(d=>d.n===D[0].n)){ talk('Các hàng dài bằng nhau!','All the rows are the same length!'); C.ask=null; C.auto=null; hand=null; tray.innerHTML=''; wait(1800, askWhat); return; } let a, b; do{ a=rnd(D.length); b=rnd(D.length); }while(D[a].n<=D[b].n); num2([`Số ${D[a].vi} nhiều hơn số ${D[b].vi} là mấy?`, `How many more ${D[a].ens} than ${D[b].ens}?`], D[a].n-D[b].n, D[a].n>=10 ? 10 : 3, ()=>{ V.hl(a, V.per ? D[b].n/V.per() : 0); say(tr('Con nhìn phần dài hơn nhé!','Look at the part that sticks out!')); }, askWhat); };
    const askWhat=()=>{ const i=rnd(D.length), d=D[i], tot=D.reduce((s,x)=>s+x.n, 0), k=sc.id; talk(`Nếu có thêm một ${d.vi} nữa thì sao?`, `What if there is one more ${d.en}?`);
      const o=k==='bars' ? [tr(`Cột ${d.vi} cao thêm`,`The ${d.en} bar gets taller`), tr(`Có ${d.n+1} ${d.vi}`,`There are ${d.n+1} ${d.ens}`), tr(`Có tất cả ${tot+1}`,`${tot+1} in all`)]
        : k==='pie' ? [tr(`Phần ${d.vi} to ra`,`The ${d.en} part grows`), tr('Các phần khác nhỏ lại','The other parts shrink'), tr(`Có ${tot+1} bạn`,`There are ${tot+1} friends`)]
        : [V.per()===2 ? tr(`Hàng ${d.vi} thêm nửa hình`,`Half a picture more for ${d.ens}`) : tr(`Hàng ${d.vi} dài thêm`,`The ${d.en} row gets longer`), tr(`Có ${d.n+1} ${d.vi}`,`There are ${d.n+1} ${d.ens}`), tr(`Có tất cả ${tot+1}`,`${tot+1} in all`)];
      let done=false; C.ask={type:'what', o}; const bs=opts(o, (x,b)=>{ if(done) return; done=true; C.ask=null; sfx.good(); b.classList.add('lb-done'); V.add(i); talk(`${x}. Đúng thế! Hai câu kia cũng đúng đấy.`, `${x}. Yes! The other two are true as well.`); hand=null; C.auto=async()=>nx.click();
        const nx=btn('lb-opt lb-next', '➡️ '+tr('Tiếp','Next'), ()=>{ sfx.tap(); next(); }); tray.innerHTML=''; tray.append(b, nx); hand=()=>nx; }); hand=()=>bs[0]; C.auto=async()=>bs[rnd(3)].click(); };
    const next=()=>{ step++; ctx.save({step}); if(step>=ROUNDS){ gen++; C.auto=null; tray.innerHTML=''; hand=null; ctx.done({sort:tr('Con đếm từng thứ rồi xếp thành biểu đồ!','You counted and made a chart!'), tally:tr('Con gạch đủ từng vạch!','You tallied every one!'), bars:tr('Con kéo cột đúng theo bảng!','Your bars match the table!'), pair:tr('Con gộp hai thành một mà vẫn đọc đúng!','You read a chart where one means two!'), pie:tr('Con tìm ra từng phần của cái bánh!','You found the parts of the pie!'), family:tr('Con hỏi cả nhà rồi làm thành biểu đồ!','You asked the family and made a chart!')}[sc.id]); } else round(); };

    const G={
      /* chọn câu → chọn 2–4 đáp án → mỗi người chạm một lần → biểu đồ mọc lên */
      family(){ const intro=()=>{ host.innerHTML=''; tray.innerHTML=''; const box=el('div','cht-fam'); CHT_ASK.forEach((q,i)=>{ const b=btn('lb-opt cht-q', `<i>${q[2].slice(0,2).map(t=>t[0]).join('')}</i> ${tr(q[0],q[1])}`, ()=>{ sfx.tap(); answers(i); }); box.appendChild(b); }); host.appendChild(box);
          chtAsks().slice().reverse().forEach(s=>{ const b=btn('lb-opt cht-old', '📊 '+chtAskData(s).map(d=>d.e+d.n).join(' '), ()=>{ sfx.tap(); D=chtAskData(s); grow(true); }); b.setAttribute('aria-label', tr('Xem lại: ','See again: ')+tr(CHT_ASK[s.q][0], CHT_ASK[s.q][1])); tray.appendChild(b); });
          hand=()=>box.firstChild; C.auto=async()=>box.firstChild.click(); talk('Con muốn hỏi cả nhà câu nào?','What would you like to ask your family?'); };
        const answers=q=>{ const T=CHT_ASK[q][2], on=new Set(T.length===2 ? [0,1] : []); host.innerHTML=''; tray.innerHTML=''; const box=el('div','cht-ans'); host.appendChild(box); T.forEach((t,i)=>{ const b=btn('cht-a'+(on.has(i) ? ' on' : ''), `<i>${t[0]}</i><b>${tr(t[1],t[2])}</b>`, ()=>{ sfx.tap(); on.has(i) ? on.delete(i) : on.add(i); b.classList.toggle('on', on.has(i)); b.setAttribute('aria-pressed', on.has(i)); say(tr(t[1],t[2])); }); b.setAttribute('aria-pressed', on.has(i)); box.appendChild(b); });
          const ok=btn('lb-opt lb-next', '➡️ '+tr('Bắt đầu hỏi','Start asking'), ()=>{ sfx.tap(); if(on.size<2){ talk('Con chọn ít nhất hai đáp án nhé!','Pick at least two answers!'); return; } vote(q, [...on].sort()); }); tray.appendChild(ok); hand=()=>on.size<2 ? [...box.children].find(b=>!b.classList.contains('on')) : ok; C.auto=async()=>hand().click(); talk('Con chọn từ hai đến bốn đáp án nhé!','Pick two to four answers!'); };
        const vote=(q, a)=>{ const n=a.map(()=>0), his=[]; let lock=false; host.innerHTML=''; tray.innerHTML=''; const box=el('div','cht-ans vote'), cnt=el('span','cht-ppl'); host.appendChild(box); const ask=()=>{ line.textContent=tr(CHT_ASK[q][0], CHT_ASK[q][1]); }, show=()=>{ cnt.textContent='🙋 '+his.length; un.disabled=ok.disabled=!his.length; };
          a.forEach((i,k)=>{ const t=CHT_ASK[q][2][i], b=btn('cht-a', `<i>${t[0]}</i><b>${tr(t[1],t[2])}</b>`, ()=>{ if(lock || his.length>=20) return; lock=true; n[k]++; his.push(k); sfx.pop(); show(); box.classList.add('pass'); talk('Đã ghi! Đưa máy cho người kế tiếp nhé.','Got it! Pass it to the next person.'); wait(C.fast ? 60 : 1300, ()=>{ lock=false; box.classList.remove('pass'); ask(); }); }); box.appendChild(b); });   // khoá ngắn để một người không chạm hai lần
          const un=btn('lb-opt','↶', ()=>{ if(!his.length) return; sfx.tap(); n[his.pop()]--; show(); }); un.setAttribute('aria-label', tr('Bỏ lần chạm vừa rồi','Undo the last tap'));
          const ok=btn('lb-opt lb-next', '📊 '+tr('Xong, vẽ biểu đồ','Done, make the chart'), ()=>{ if(!his.length) return; sfx.tap(); Mini.set('cht_ask', chtAsks().concat([{q, a, n}]).slice(-CHT_ASK_MAX)); D=chtAskData({q, a, n}); grow(); }); tray.append(cnt, un, ok); show(); hand=()=>his.length ? ok : box.firstChild; C.votes=()=>his.length; C.auto=async()=>{ if(lock) return; if(his.length<3) box.children[his.length%2].click(); else ok.click(); };
          talk(CHT_ASK[q][0]+' Mỗi người chạm một lần nhé!', CHT_ASK[q][1]+' One tap each!'); };
        const grow=old=>{ host.innerHTML=''; tray.innerHTML=''; hand=null; C.auto=null; V=pict(Math.max(...D.map(d=>d.n))+1, 1); host.appendChild(V.p); fit=V.size; fit(); const seq=D.flatMap((d,i)=>Array(d.n).fill(i)); talk('Biểu đồ của nhà mình đây!','Here is our family chart!'); seq.forEach((i,k)=>wait(250+k*170, ()=>{ V.cell(i).classList.add('x2'); sfx.pop(); })); wait(900+seq.length*170, ()=>{ if(!old){ askAll(); return; } const b=btn('lb-opt lb-next', '↩️ '+tr('Hỏi câu mới','Ask something new'), ()=>{ sfx.tap(); round(); }); tray.appendChild(b); hand=()=>b; }); };
        intro(); },

      sort(){ const box=el('div','cht-two'), f=el('div','cht-field'); D=chtData('sort', theme(), lv, step); V=pict(Math.max(...D.map(d=>d.n))+1, 1); box.append(f, V.p); host.appendChild(box);
        let left=D.reduce((s,d)=>s+d.n, 0); const all=left, its=shuffle(D.flatMap((d,i)=>Array.from({length:d.n}, ()=>i))).map(i=>{ const b=btn('cht-it', D[i].e, ()=>{ if(b.gone) return; b.gone=true; sfx.pop(); left--; const c=V.cell(i), n=V.rows[i].n, a=b.getBoundingClientRect(), z=c.getBoundingClientRect(); c.classList.add('wait');
            const g=el('div','cht-fly', D[i].e); g.style.cssText=`left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`; document.body.appendChild(g); requestAnimationFrame(()=>{ g.style.transform=`translate(${z.left+z.width/2-a.left-a.width/2}px,${z.top+z.height/2-a.top-a.height/2}px) scale(${Math.max(.3, z.width/a.width)})`; }); b.classList.add('gone'); setTimeout(()=>{ g.remove(); c.classList.remove('wait'); }, 380);
            say(num(n)||String(n)); if(!left){ C.auto=null; hand=null; wait(1100, ()=>{ box.classList.add('full'); fit(); askAll(); }); } }); b.i=i; b.setAttribute('aria-label', chtNm(D[i])); f.appendChild(b); return b; });
        fit=()=>{ const W=f.clientWidth, H=f.clientHeight; if(W && H){ let s=30; for(let c=1;c<=all;c++) s=Math.max(s, Math.min(W/c, H/Math.ceil(all/c), 88)); f.style.setProperty('--it', Math.floor(s-6)+'px'); } V.size(); }; fit();
        talk('Chạm từng thứ để xếp vào hàng của nó nhé!', 'Tap each one to put it in its row!'); hand=()=>its.find(b=>!b.gone); C.auto=async()=>{ const b=its.find(b=>!b.gone); if(b) b.click(); }; },

      tally(){ D=chtData('tally', theme(), lv, step); const seq=shuffle(D.flatMap((d,i)=>Array.from({length:d.n}, ()=>i))), mine=D.map(()=>0), box=el('div','cht-tl'), lane=el('div','cht-lane'), run=el('div','cht-run'), rows=el('div','cht-rows'); lane.appendChild(run); box.append(lane, rows); host.appendChild(box);
        const mk=D.map((d,i)=>{ const r=el('div','cht-tr'), m=el('span','cht-mk', chtMarks(0)), put=k=>{ mine[i]=Math.max(0, Math.min(15, mine[i]+k)); m.innerHTML=chtMarks(mine[i]); }, a=btn('cht-tb', `${d.e}<b>${chtNm(d)}</b>`, ()=>{ sfx.tap(); put(1); }), u=btn('cht-u','↶', ()=>{ sfx.tap(); put(-1); }); u.setAttribute('aria-label', tr('Bỏ một vạch','Take one mark away')); r.append(a, m, u); rows.appendChild(r); return {a, put}; });
        let k=0, x=0, last=0, paused=false, going=true; const g=gen, dur=()=>C.fast ? 120 : lv<=1 ? 4400 : 3400;
        const pause=btn('lb-opt cht-pause','⏸', ()=>{ sfx.tap(); paused=!paused; pause.textContent=paused ? '▶️' : '⏸'; pause.setAttribute('aria-label', paused ? tr('Đi tiếp','Go on') : tr('Dừng lại','Pause')); }); pause.setAttribute('aria-label', tr('Dừng lại','Pause'));
        const go=()=>{ k=0; x=0; going=true; paused=false; pause.textContent='⏸'; last=performance.now(); lane.classList.remove('all'); run.hidden=false; lane.querySelectorAll('.cht-line2').forEach(n=>n.remove()); run.textContent=D[seq[0]].e; tray.innerHTML=''; tray.append(pause); requestAnimationFrame(tick); };
        const tick=t=>{ if(g!==gen || session!==s0 || !lane.isConnected || !going) return; if(!paused) x+=Math.min(60, Math.max(0, t-last))/dur(); last=t; if(x>=1){ x=0; k++; if(k>=seq.length){ stop(); return; } run.textContent=D[seq[k]].e; } run.style.transform=`translateX(${(x*(lane.clientWidth+run.offsetWidth)-run.offsetWidth).toFixed(1)}px)`; C.at=k; requestAnimationFrame(tick); };
        const stop=()=>{ going=false; run.hidden=true; tray.innerHTML=''; const again=btn('lb-opt', '🔁 '+tr('Xem lại','Watch again'), ()=>{ sfx.tap(); go(); talk('Xem lại rồi đếm kiểm tra nhé!','Watch again and check!'); }), ok=btn('lb-opt lb-next', '✅ '+tr('Con gạch xong','I am done'), check); tray.append(again, ok); hand=()=>ok; talk('Hết rồi! Con gạch đủ chưa?','That’s all! Did you mark every one?'); };
        const check=()=>{ sfx.tap(); const i=D.findIndex((d,j)=>d.n!==mine[j]); if(i<0){ hand=null; host.innerHTML=''; V=pict(Math.max(...D.map(d=>d.n))+1, 1); host.appendChild(V.p); D.forEach((d,j)=>{ for(let q=0;q<mine[j];q++) V.cell(j); }); fit=V.size; fit(); C.auto=null; sfx.good(); say(tr('Vạch của con thành biểu đồ rồi này!','Your marks became a chart!')); wait(1500, askAll); return; }
          lane.classList.add('all'); lane.querySelectorAll('.cht-line2').forEach(n=>n.remove()); lane.appendChild(el('div','cht-line2', Array(D[i].n).fill(`<i>${D[i].e}</i>`).join(''))); hand=()=>mk[i].a; talk(`Đây là tất cả ${D[i].vi}. Con đếm rồi sửa vạch cho khớp nhé!`, `Here are all the ${D[i].ens}. Count them and fix your marks!`); };
        fit=()=>{}; go(); talk('Cái gì đi qua thì con gạch một vạch cho nó nhé!', 'Make one mark for each one that goes by!'); hand=()=>mk[seq[Math.min(k, seq.length-1)]].a; C.mine=mine; C.stop=()=>{ if(going) stop(); }; C.pause=()=>pause.click(); C.auto=async()=>{ if(going) stop(); D.forEach((d,i)=>{ while(mine[i]<d.n) mk[i].put(1); while(mine[i]>d.n) mk[i].put(-1); }); check(); }; },

      bars(){ D=chtData('bars', theme(), lv, step); const u=lv>=4 ? 10 : 1, top=10*u, val=D.map(()=>0), box=el('div','cht-bx'), tb=el('div','cht-tab', D.map(d=>`<span><i>${d.e}</i><b>${d.n}</b></span>`).join('')), ch=el('div','cht-bars'), ax=el('div','cht-ax', Array.from({length:11}, (_,i)=>`<u style="bottom:${i*10}%"${i%2 ? ' class="odd"' : ''}>${i*u}</u>`).join('')); ch.appendChild(ax); box.append(tb, ch); host.appendChild(box); let locked=false;
        const cols=D.map((d,i)=>{ const c=el('div','cht-col', `<div class="cht-tk"><i style="background:${CHT_COL[i]}"><b>0</b></i></div><span class="cht-cn"><i>${d.e}</i></span>`), t=c.firstChild, b=t.firstChild; ch.appendChild(c);
          const set=v=>{ v=Math.max(0, Math.min(10, v)); if(v*u!==val[i]) sfx.tap(); val[i]=v*u; b.style.height=v*10+'%'; b.firstChild.textContent=val[i]; c.classList.toggle('ok', val[i]===d.n); };
          t.setAttribute('role','slider'); t.tabIndex=0; t.setAttribute('aria-label', chtNm(d)); const at=e=>{ const r=t.getBoundingClientRect(); set(Math.round((r.bottom-e.clientY)/r.height*10)); };
          const end=()=>{ if(locked) return; if(D.every((q,j)=>q.n===val[j])){ locked=true; C.auto=null; hand=null; sfx.good(); wait(900, askAll); } else if(val[i]!==d.n) talk(`Cột ${d.vi} đang ở ${val[i]}. Bảng ghi ${d.n}.`, `The ${d.en} bar is at ${val[i]}. The table says ${d.n}.`); else say(`${val[i]} ${chtNms(d)}`); };
          t.onpointerdown=e=>{ if(locked) return; e.preventDefault(); try{ t.setPointerCapture(e.pointerId); }catch(_){} at(e); t.onpointermove=at; t.onpointerup=t.onpointercancel=()=>{ t.onpointermove=t.onpointerup=t.onpointercancel=null; end(); }; };
          t.onkeydown=e=>{ const k={ArrowUp:1, ArrowDown:-1}[e.key]; if(!k || locked) return; e.preventDefault(); set(val[i]/u+k); end(); }; return {c, t, set, end}; });
        V={count:()=>val.slice(), hl:i=>cols.forEach((c,j)=>c.c.classList.toggle('hl', j===i)), add:i=>{ cols[i].t.firstChild.style.height=Math.min(100, (val[i]+1)/top*100)+'%'; cols[i].t.firstChild.firstChild.textContent=val[i]+1; }}; fit=()=>{}; C.cols=cols;
        talk('Kéo từng cột lên cho đúng số trong bảng nhé!', 'Drag each bar up to the number in the table!'); hand=()=>{ const i=D.findIndex((d,j)=>d.n!==val[j]); return i<0 ? null : cols[i].t; }; C.auto=async()=>{ const i=D.findIndex((d,j)=>d.n!==val[j]); if(i>=0){ cols[i].set(D[i].n/u); cols[i].end(); } }; },

      pair(){ D=chtData('pair', theme(), lv, step); const mx=Math.max(...D.map(d=>d.n)); V=pict(mx, 1, true); host.appendChild(V.p); D.forEach((d,i)=>{ for(let k=0;k<d.n;k++) V.cell(i); }); fit=V.size; fit(); let left=D.length;
        V.rows.forEach((r,i)=>{ r.r.classList.add('tap'); r.r.setAttribute('role','button'); r.r.tabIndex=0; r.r.setAttribute('aria-label', tr('Gộp hàng ','Pair up ')+chtNms(D[i])); const go=()=>{ if(r.done) return; r.done=true; sfx.pop(); r.r.classList.remove('tap'); [...r.cs.children].forEach((c,j)=>{ if(j%2) c.remove(); else c.classList.add('x2'); }); r.n=D[i].n/2; left--; if(left) say(tr('Hai hình thành một!','Two become one!')); else { V.legend(2); V.p.classList.add('two'); C.auto=null; hand=null; talk('Biểu đồ ngắn lại rồi! Bây giờ một hình là hai.','The chart is shorter! Now one picture means two.'); wait(2600, askAll); } }; r.r.onclick=go; r.r.onkeydown=e=>{ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); go(); } }; });
        talk('Biểu đồ dài quá màn rồi! Chạm từng hàng để gộp hai hình thành một nhé!', 'The chart is too long! Tap each row to turn two pictures into one!'); hand=()=>{ const r=V.rows.find(r=>!r.done); return r && r.r; }; C.auto=async()=>{ const r=V.rows.find(r=>!r.done); if(r) r.r.click(); }; },

      pie(){ D=chtData('pie', theme(), lv, step); D.sort((a,b)=>b.n-a.n); const NS='http://www.w3.org/2000/svg', svg=document.createElementNS(NS,'svg'); svg.setAttribute('viewBox','0 0 480 300'); svg.setAttribute('class','cht-pie'); host.appendChild(svg); let T=0, ready=false, want=null;
        const draw=t=>{ T=t; let s=0; const tot=D.reduce((a,d)=>a+d.n, 0); svg.innerHTML=D.map((d,i)=>{ const a=s, z=s+d.n/tot; s=z; const w=chtBend(a, z, t); let l=''; for(let k=1;k<d.n;k++){ const q=chtBend(a+k/tot, a+k/tot+.0001, t).p.split(' '); l+=`<line x1="${q[0].split(',')[0]}" y1="${q[0].split(',')[1]}" x2="${q[q.length-1].split(',')[0]}" y2="${q[q.length-1].split(',')[1]}"/>`; } return `<g class="cht-sl" data-i="${i}" role="button" aria-label="${chtNm(d)}"><polygon points="${w.p}" fill="${CHT_COL[i]}"/>${l}<text x="${w.c[0].toFixed(1)}" y="${w.c[1].toFixed(1)}">${d.e}</text></g>`; }).join(''); };
        draw(0); fit=()=>{}; const go=btn('lb-opt lb-next', '🥧 '+tr('Uốn thành cái bánh','Bend it into a pie'), ()=>{ sfx.whoosh(); tray.innerHTML=''; hand=null; C.auto=null; const g=gen, t0=performance.now(); const f=now=>{ if(g!==gen || !svg.isConnected) return; const t=Math.min(1, (now-t0)/1200); draw(t*t*(3-2*t)); if(t<1) requestAnimationFrame(f); else { ready=true; wait(300, ()=>askPart(0)); } }; requestAnimationFrame(f); }); tray.appendChild(go); hand=()=>go; C.auto=async()=>go.click();
        talk('8 bạn chọn thứ mình thích, mỗi bạn một ô. Uốn dải này thành cái bánh nhé!', '8 friends each picked a favourite. Bend the strip into a pie!');
        const Q=(step%2 ? [[4,'Phần nào bằng một nửa cái bánh?','Which part is one half of the pie?'],[2,'Phần nào bằng một phần tư cái bánh?','Which part is one quarter of the pie?']] : [[5,'Phần nào lớn nhất?','Which part is the biggest?'],[2,'Phần nào bằng một phần tư cái bánh?','Which part is one quarter of the pie?']]);
        const askPart=k=>{ if(k>=Q.length){ want=null; askWhat(); return; } want=[k, Q[k][0], 0]; talk(Q[k][1], Q[k][2]); hand=()=>svg.querySelector(`[data-i="${D.findIndex(d=>d.n===Q[k][0])}"]`); C.auto=async()=>hand().dispatchEvent(new MouseEvent('click',{bubbles:true})); };
        svg.onclick=e=>{ const g=e.target.closest('.cht-sl'); if(!g || !ready) return; const d=D[+g.dataset.i]; if(!want){ say(chtNm(d)); return; } if(d.n===want[1]){ const k=want[0]; want=null; sfx.good(); V.hl(+g.dataset.i); say(tr(`${d.n} trên 8 bạn chọn ${d.vi}.`, `${d.n} of 8 friends picked ${d.ens}.`)); C.auto=null; wait(1800, ()=>{ V.hl(-1); askPart(k+1); }); return; }
          say(tr(`Phần này có ${d.n} bạn. Cái bánh có 8 bạn. Con tìm tiếp nhé!`, `This part has ${d.n}. The pie has 8. Keep looking!`)); if(++want[2]>=2) V.hl(D.findIndex(x=>x.n===want[1])); };
        V={count:()=>D.map(d=>d.n), hl:i=>svg.querySelectorAll('.cht-sl').forEach((g,j)=>g.classList.toggle('hl', j===i)), add:i=>{ D[i].n++; draw(T); }}; }
    };
    const round=()=>{ gen++; Hand.clear(); stopSpeech(); host.innerHTML=''; tray.innerHTML=''; C.auto=null; C.ask=null; V=null; hand=null; drawTh(); G[sc.id](); requestAnimationFrame(()=>fit()); };
    Mini.idle(ctx, n=>{ if(!hand) return false; if(n===1){ if(line.textContent) say(line.textContent); return; } const h=hand(); if(h && h.isConnected) Hand.tap(h, {ms:3000}); });
    round();
  });
}
GAMES.chart = {ic:'📊', vi:'Bé làm biểu đồ', en:'My charts', bg:'#5c9ead', start:startChart, mascot:false};
