'use strict';
/* =========================================================
   🌱 VƯỜN CỦA BÉ (cửa Đóng vai, bản 112) – trồng cây từ hạt đến lúc thu hoạch:
   ⛏️ đào hố → 🌰 gieo hạt → 💧 tưới nước (hạt nảy mầm) → ☀️ chạm ông mặt trời (cây lớn, ra quả) → 🧺 hái quả vào giỏ, gấu đếm từng quả.
   Tập: cây cần nước và ánh nắng (Khám phá khoa học mầm non), trình tự lớn lên của cây, đếm.
   - Mầm non: 3 luống, mỗi cây 1 quả. Lớp 1–2: 4 luống, 1–2 quả. Lớp 3+: 5 luống, 1–3 quả. Hái xong, lớp 1+ trả lời "Bé hái được mấy quả?".
   - Chạm nhầm bước (vd. tưới khi chưa gieo hạt) thì gấu nhắc bước đang làm; không trừ gì.
   - Chơi tự do theo Mini.run: không lượt / sao / rương, lưu chỗ đang làm dở.
   ========================================================= */
const GD_CROPS = [
  {id:'carrot', ic:'🥕', vi:'Cà rốt', en:'Carrots', f:'🥕', n:['củ cà rốt','carrot','carrots'], root:true},
  {id:'tomato', ic:'🍅', vi:'Cà chua', en:'Tomatoes', f:'🍅', n:['quả cà chua','tomato','tomatoes']},
  {id:'straw', ic:'🍓', vi:'Dâu tây', en:'Strawberries', f:'🍓', n:['quả dâu','strawberry','strawberries']},
  {id:'corn', ic:'🌽', vi:'Ngô', en:'Corn', f:'🌽', n:['bắp ngô','ear of corn','ears of corn']},
  {id:'pumpkin', ic:'🎃', vi:'Bí ngô', en:'Pumpkins', f:'🎃', n:['quả bí ngô','pumpkin','pumpkins']},
  {id:'sunflower', ic:'🌻', vi:'Hoa hướng dương', en:'Sunflowers', f:'🌻', n:['bông hoa hướng dương','sunflower','sunflowers']},
  {id:'melon', ic:'🍉', vi:'Dưa hấu', en:'Watermelons', f:'🍉', n:['quả dưa hấu','watermelon','watermelons']},
  {id:'eggplant', ic:'🍆', vi:'Cà tím', en:'Eggplants', f:'🍆', n:['quả cà tím','eggplant','eggplants']},
  {id:'potato', ic:'🥔', vi:'Khoai tây', en:'Potatoes', f:'🥔', n:['củ khoai tây','potato','potatoes'], root:true},
  {id:'pepper', ic:'🌶️', vi:'Ớt', en:'Chillies', f:'🌶️', n:['quả ớt','chilli','chillies']},
  {id:'pot', ic:'🌱', vi:'Chậu cây của bé', en:'My plant pots', pot:true}   // GC5f (bản 254): cây lớn theo ngày thật
];
/* các bước: dig, seed, water: chạm từng luống · sun: chạm ông mặt trời · pick: chạm từng quả · count: lớp 1+ chọn số quả đã hái */
const GD_STEPS = [
  {k:'dig', ic:'⛏️', vi:'Đào hố', en:'Dig', ask:['Bé chạm vào từng luống đất để đào hố nhé!','Tap each patch of soil to dig a hole!']},
  {k:'seed', ic:'🌰', vi:'Gieo hạt', en:'Plant', ask:['Giờ bé gieo hạt vào từng hố nhé!','Now drop a seed in each hole!']},
  {k:'water', ic:'💧', vi:'Tưới nước', en:'Water', ask:['Cây cần nước để lớn. Bé tưới nước cho từng hạt nhé!','Plants need water to grow. Water each seed!']},
  {k:'sun', ic:'☀️', vi:'Nắng', en:'Sunshine', ask:['Hạt nảy mầm rồi! Cây cần ánh nắng nữa. Bé chạm vào ông mặt trời nhé!','The seeds sprouted! Plants need sunlight too. Tap the sun!']},
  {k:'pick', ic:'🧺', vi:'Thu hoạch', en:'Harvest', ask:['Cây ra quả rồi! Bé hái vào giỏ nhé!','Time to harvest! Pick them into the basket!']}
];
function startGarden(stage){
  return Mini.run(stage, 'garden', GD_CROPS, ctx=>{
    if(ctx.sc.pot) return gdPots(stage, ctx);
    const cr=ctx.sc, lv=Mini.lv(), nPlot = lv===0 ? 3 : lv<=2 ? 4 : 5;
    const cname = k => tr(cr.n[0], k===1 ? cr.n[1] : cr.n[2]);   // "3 củ cà rốt" / "3 carrots"
    const root=el('div','mg gd'), wrap=el('div','mg-wrap'), board=el('div','mg-board gd-board'), bar=el('div','mg-tray gd-bar');
    root.append(Mini.head(ctx, `${cr.ic} ${tr(cr.vi, cr.en)}`), wrap, bar); wrap.appendChild(board); stage.appendChild(root);
    ctx.off.push(Mini.fit(wrap, board, 4/3, {tall:Mini.TALL}));
    const sun=el('button','gd-sun','☀️'), basket=el('div','gd-basket','<span class="gd-bk">🧺</span><b class="gd-n">0</b>'), soil=el('div','gd-soil');
    board.append(el('div','gd-cloud c1','☁️'), el('div','gd-cloud c2','☁️'), sun, soil, basket);
    const prog=ctx.prog||{};
    const fruits = prog.fruits || Array.from({length:nPlot}, ()=> lv===0 ? 1 : lv<=2 ? randInt(1,2) : randInt(1,3));
    let step = Math.min(prog.step||0, GD_STEPS.length), st = prog.st || Array(nPlot).fill(0), picked = prog.picked || 0, busy=false, miss=0;
    const total = fruits.reduce((a,b)=>a+b, 0);
    const save=()=>ctx.save({step, st, fruits, picked});
    // thanh các bước
    const chips=GD_STEPS.map((s,i)=>{ const c=el('div','gd-step', `<span>${s.ic}</span><small>${tr(s.vi, s.en)}</small>`); bar.appendChild(c); return c; });
    const markSteps=()=>chips.forEach((c,i)=>{ c.classList.toggle('cur', i===step); c.classList.toggle('ok', i<step); });
    // luống đất: trạng thái 0 đất · 1 hố · 2 có hạt · 3 mầm · 4 cây có quả · 5 đã hái hết
    const plots=st.map((v,i)=>{ const p=el('button','gd-plot'); p.i=i; p.style.left=(8+i*(84/nPlot))+'%'; p.style.width=(84/nPlot-2)+'%'; soil.appendChild(p); return p; });
    // máy dọc (DT2): 3 luống một hàng, 4–5 luống hai hàng để cây to
    { const top=nPlot>3 ? Math.ceil(nPlot/2) : nPlot, two=nPlot>3; board.classList.toggle('gd-two', two);
      Mini.tallLay(board, plots, plots.map((p,i)=>{ const a=i<top, n=a ? top : nPlot-top, k=a ? i : i-top, w=92/n; return [4+k*w+1, two ? (a ? 0 : 52) : 0, w-2, two ? 48 : 100].map((v,j)=>j%2 ? v*1.25 : v); })); }   // toạ độ trong .gd-soil (phần trăm)
    const left=Array(nPlot).fill(0); if(prog.left) prog.left.forEach((v,i)=>left[i]=v);
    function draw(p){
      const v=st[p.i]; p.className='gd-plot s'+v; p.innerHTML='<span class="gd-dirt"></span>';
      if(v===2) p.insertAdjacentHTML('beforeend','<span class="gd-seed">🌰</span>');
      if(v===3) p.insertAdjacentHTML('beforeend','<span class="gd-sprout">🌱</span>');
      if(v>=4){ p.insertAdjacentHTML('beforeend', `<span class="gd-plant">${cr.id==='sunflower' ? '' : '🌿'}</span>`);
        const n = v===4 ? fruits[p.i]-(left[p.i]||0) : 0;
        for(let k=0;k<n;k++){ const f=el('span','gd-fruit'+(cr.root?' root':''), cr.f); f.style.setProperty('--k', k); f.style.setProperty('--b', k%2); f.style.setProperty('--n', fruits[p.i]); f.onclick=e=>{ e.stopPropagation(); pick(p, f); }; p.appendChild(f); } }
    }
    plots.forEach(draw);
    const nBk=basket.querySelector('.gd-n'); nBk.textContent=picked;
    const sayStep=()=>{ if(step<GD_STEPS.length){ const a=GD_STEPS[step].ask; say(tr(a[0], a[1])); } };
    const nextStep=()=>{ if(GD_STEPS[step].k==='pick' && Mini.basket.uses(cr.f)) Mini.basket.add(cr.f, total); step++; miss=0; Hand.clear(); markSteps(); save(); if(step<GD_STEPS.length) later(sayStep, 900); else finish(); };
    const plotStep={dig:[0,1], seed:[1,2], water:[2,3]};
    plots.forEach(p=>p.onclick=()=>{
      if(busy || step>=GD_STEPS.length) return; const k=GD_STEPS[step].k, m=plotStep[k];
      if(m && st[p.i]===m[0]){
        st[p.i]=m[1]; draw(p); animateOnce(p, 'mg-pop');
        if(k==='dig') sfx.drop && sfx.drop(); else if(k==='seed') sfx.pop(); else { sfx.whoosh && sfx.whoosh(); p.appendChild(el('span','gd-drops','💧💧')); }
        save(); if(st.every(v=>v===m[1])) nextStep(); return;
      }
      if(m && st[p.i]===m[1]) return;   // luống này làm rồi
      hintStep();
    });
    sun.onclick=()=>{
      if(busy || step>=GD_STEPS.length) return;
      if(GD_STEPS[step].k!=='sun'){ animateOnce(sun, 'mg-pop'); hintStep(); return; }
      busy=true; sun.classList.add('shine'); sfx.sparkle && sfx.sparkle();
      later(()=>{ st=st.map(()=>4); plots.forEach(p=>{ draw(p); animateOnce(p, 'gd-grow'); }); sfx.good(); }, 700);
      later(()=>{ sun.classList.remove('shine'); busy=false; nextStep(); }, 1700);
    };
    function pick(p, f){
      if(busy || GD_STEPS[step]?.k!=='pick' || f.classList.contains('gone')) return;
      f.classList.add('gone'); left[p.i]=(left[p.i]||0)+1; picked++; nBk.textContent=picked; animateOnce(basket, 'mg-pop'); sfx.pop();
      say(num(picked) || String(picked));
      if(left[p.i]>=fruits[p.i]){ st[p.i]=5; later(()=>draw(p), 400); }
      ctx.save({step, st, fruits, picked, left});
      if(picked>=total){ busy=true; later(()=>{ busy=false; nextStep(); }, 900); }
    }
    function hintStep(){
      miss++; sfx.tap(); const s=GD_STEPS[step];
      say(tr(`Mình đang ${s.vi.toLowerCase()} mà. `, `We're on: ${s.en.toLowerCase()}. `) + tr(s.ask[0], s.ask[1]));
      if(miss>=2){ const t=target(); if(t) Hand.tap(t, {ms:2500}); }
    }
    function finish(){
      const line=tr(`Bé thu hoạch được ${total} ${cname(total)}!`, `You harvested ${total} ${cname(total)}!`)+(Mini.basket.uses(cr.f) ? tr(' Mình cất vào giỏ để nấu ăn nhé!',' Into the basket for cooking!') : '');
      if(lv===0){ ctx.done(line); return; }
      // lớp 1+: hỏi lại số quả trong giỏ (che số đếm)
      basket.classList.add('hidecount');
      const q=el('div','gd-ask'), row=el('div','gd-opts');
      q.append(el('div','gd-q', tr(`Bé hái được mấy ${cname(2)}?`, `How many ${cname(2)} did you pick?`)), row); board.appendChild(q);
      say(tr(`Bé hái được mấy ${cname(2)} nhỉ?`, `How many ${cname(2)} did you pick?`));
      const opts=[total]; for(const v of shuffle([total+1, total-1, total+2])) if(v>=1 && opts.length<3 && !opts.includes(v)) opts.push(v);
      shuffle(opts).forEach(v=>{
        const b=el('button','gd-opt', String(v)); row.appendChild(b);
        b.onclick=()=>{ if(v===total){ b.classList.add('right'); q.classList.add('ok'); basket.classList.remove('hidecount'); ctx.done(line); }
          else { animateOnce(b, 'mg-no'); sfx.tap(); say(tr('Bé đếm lại số quả trong giỏ nhé!','Count again!')); basket.classList.remove('hidecount'); } }; });
    }
    markSteps();
    if(step>=GD_STEPS.length) finish(); else later(()=>say(ctx.prog ? tr('Mình làm tiếp nhé!','Let\'s keep going!') : (ctx.seen ? '' : tr(`Mình cùng trồng ${cr.vi.toLowerCase()} nhé! `, `Let's grow ${cr.en.toLowerCase()}! `))+tr(GD_STEPS[step].ask[0], GD_STEPS[step].ask[1])), 400);
    const target=()=>{ const s=GD_STEPS[step]; return s.k==='sun' ? sun : s.k==='pick' ? board.querySelector('.gd-fruit:not(.gone)') : plots.find(p=>st[p.i]===plotStep[s.k][0]); };
    Mini.idle(ctx, n=>{ if(busy) return false; if(step>=GD_STEPS.length){ if(!board.querySelector('.gd-ask:not(.ok)')) return false; if(n===1) say(tr(`Bé hái được mấy ${cname(2)} nhỉ?`, `How many ${cname(2)} did you pick?`)); else basket.classList.remove('hidecount'); return; } if(n===1) sayStep(); else Hand.tap(target(), {ms:3000}); });
    // kiểm thử: làm hết bước hiện tại
    stage.__auto=async()=>{ if(step>=GD_STEPS.length){ const o=[...board.querySelectorAll('.gd-opt')].find(b=>+b.textContent===total); o && o.click(); return; }
      const k=GD_STEPS[step].k; if(k==='sun'){ sun.click(); await mwait(1900); return; }
      if(k==='pick'){ for(const f of [...board.querySelectorAll('.gd-fruit:not(.gone)')]){ f.click(); await mwait(60); } await mwait(1000); return; }
      for(const p of plots){ p.click(); await mwait(60); } await mwait(200); };
    stage.__garden=()=>({step, st:st.slice(), fruits:fruits.slice(), picked, total});
  });
}
GAMES.garden = {ic:'🌱', vi:'Vườn của bé', en:'My garden', bg:'#9cc98a', start:startGarden, mascot:false};

/* ---------- 🌱 GC5f (bản 254): chậu cây theo NGÀY THẬT (khoá potDays, theo bé) ----------
   Bé tưới mỗi ngày một lần thì cây lớn một bậc (tối đa 7 bậc). Tưới nhiều lần trong ngày vẫn chỉ một bậc.
   Chậu thứ hai bé chọn "thiếu nắng" hoặc "thiếu nước" để so: cây chỉ còi (tối đa 4 bậc, lá nhạt), không chết, không héo đáng sợ.
   Không nhắc, không thông báo, không chuỗi ngày: bé quên vài ngày thì cây đứng yên. Thẻ "trồng hạt đậu thật" lưu cho bố mẹ (LabHome). CHỜ DUYỆT. */
const GP_MAX=7, GP_WEAK=4;
const gpDay=()=>window.__potDay || todayKey();
const Pots = {
  get(){ const o=store.get('potDays', null); const z=()=>({lv:0, last:''}); const r=o && typeof o==='object' ? o : {};
    return {a:Object.assign(z(), r.a||{}), b:Object.assign(z(), {lack:null}, r.b||{})}; },
  set(o){ store.set('potDays', o); },
  water(id){ const o=this.get(), P=o[id], d=gpDay(); if(id==='b' && !P.lack) return 'lack'; if(P.last===d) return 'done';
    P.last=d; P.lv=Math.min(id==='b' ? GP_WEAK : GP_MAX, P.lv+1); this.set(o); return 'grew'; },
  lack(x){ const o=this.get(); o.b.lack=x; this.set(o); }
};
function gpSvg(P, weak){
  const lv=P.lv, h=lv ? 22+lv*(weak ? 11 : 17) : 0, leaf=weak ? '#b8cf8a' : '#5fb35a', stem=weak ? '#a7bf7d' : '#3f9a48';
  let s=`<svg viewBox="0 0 160 220" class="gp-svg"><path d="M30 150 L130 150 L118 210 L42 210 Z" fill="#d98a5f"/><rect x="24" y="140" width="112" height="16" rx="5" fill="#c97a4f"/><ellipse cx="80" cy="146" rx="50" ry="6" fill="#6d4c3d"/>`;
  if(!lv) s+=`<ellipse cx="80" cy="142" rx="6" ry="4" fill="#8d6e63"/>`;
  else { s+=`<path d="M80 144 C78 ${144-h/2} 82 ${144-h/2} 80 ${144-h}" stroke="${stem}" stroke-width="${weak?3:5}" fill="none" stroke-linecap="round"/>`;
    const n=Math.min(lv,6);
    for(let i=1;i<=n;i++){ const y=144-i*(h/(n+1)), r=weak ? 7 : 11; s+=`<ellipse cx="${80-r-2}" cy="${y}" rx="${r}" ry="${r*0.55}" fill="${leaf}" transform="rotate(-25 ${80-r-2} ${y})"/><ellipse cx="${80+r+2}" cy="${y-4}" rx="${r}" ry="${r*0.55}" fill="${leaf}" transform="rotate(25 ${80+r+2} ${y-4})"/>`; }
    if(lv>=GP_MAX) s+=`<g transform="translate(80 ${144-h-6})">${[0,72,144,216,288].map(a=>`<circle cx="${Math.cos(a*Math.PI/180)*9}" cy="${Math.sin(a*Math.PI/180)*9}" r="7" fill="#ffb3c7"/>`).join('')}<circle r="6" fill="#ffd54f"/></g>`; }
  return s+'</svg>';
}
function gdPots(stage, ctx){
  const root=el('div','mg lb-game gp'), wrap=el('div','mg-wrap'), board=el('div','mg-board gp-board'), tray=el('div','mg-tray lb-tray');
  root.append(Mini.head(ctx, `🌱 ${tr('Chậu cây của bé','My plant pots')}`), wrap, tray); wrap.appendChild(board); stage.appendChild(root);
  ctx.off.push(Mini.fit(wrap, board, 4/3, {tall:.88}));
  const lackTxt=x=>x==='sun' ? tr('☁️ thiếu nắng','☁️ little sun') : tr('🏜️ thiếu nước','🏜️ little water');
  const draw=()=>{ const o=Pots.get(); board.innerHTML='';
    ['a','b'].forEach(id=>{ const P=o[id], weak=id==='b', c=el('div','gp-pot'+(weak?' weak':'')); c.dataset.id=id;
      c.innerHTML=`<div class="gp-name">${id==='a' ? tr('🌞 Đủ nắng, đủ nước','🌞 Sun and water') : P.lack ? lackTxt(P.lack) : tr('Chậu để so','Pot to compare')}</div>${gpSvg(P, weak)}<div class="gp-lv">${tr('Bậc','Stage')} ${P.lv}/${weak ? GP_WEAK : GP_MAX}</div>`;
      const w=el('button','lb-opt gp-water', '💧 '+tr('Tưới','Water')); w.onclick=()=>{ sfx.tap(); act(id); }; c.appendChild(w); board.appendChild(c); });
    tray.innerHTML='';
    if(!o.b.lack) ['sun','water'].forEach(x=>{ const b=el('button','lb-opt gp-lack', tr('Chậu 2: ','Pot 2: ')+lackTxt(x)); b.onclick=()=>{ sfx.tap(); Pots.lack(x);
      say(x==='sun' ? tr('Chậu hai để chỗ thiếu nắng. Mình xem cây lớn thế nào nhé!','Pot two goes somewhere dim.') : tr('Chậu hai chỉ được ít nước. Mình xem cây lớn thế nào nhé!','Pot two gets little water.')); draw(); }; tray.appendChild(b); });
    const sv=el('button','lb-opt gp-save', (typeof LabHome==='object' && LabHome.has('gd-bean') ? '✅ ' : '💾 ')+tr('Lưu cho bố mẹ: trồng hạt đậu thật','Save for my grown-up: grow a real bean'));
    sv.onclick=()=>{ sfx.pop(); if(typeof LabHome==='object') LabHome.add({id:'gd-bean', ic:'🌱', title:tr('Trồng hạt đậu thật và so','Grow real beans and compare'),
      items:[tr('2 cốc nhựa, bông hoặc đất','2 plastic cups, cotton wool or soil'), tr('Vài hạt đậu xanh','A few mung beans')],
      steps:[tr('Gieo hạt vào hai cốc, tưới ẩm.','Plant beans in both cups and water them.'), tr('Một cốc để chỗ sáng, một cốc để chỗ tối (hoặc ít nước).','One cup in the light, one in the dark (or with little water).'), tr('Mỗi ngày cùng con nhìn và so hai cốc.','Compare the cups together every day.')],
      safe:tr('Không để bé cho hạt vào miệng, mũi.','Keep beans away from mouth and nose.')}); sv.innerHTML='✅ '+tr('Đã lưu cho bố mẹ','Saved'); }; tray.appendChild(sv);   // CHỜ DUYỆT
  };
  const act=id=>{ const r=Pots.water(id), o=Pots.get(), P=o[id];
    if(r==='lack') say(tr('Bé chọn chậu hai thiếu nắng hay thiếu nước trước nhé!','Choose how pot two is different first!'));
    else if(r==='done') say(tr('Hôm nay mình tưới rồi. Ngày mai cây lớn thêm nhé!','Already watered today. It will grow more tomorrow!'));
    else { sfx.pop && sfx.pop();
      say(id==='b' ? tr('Cây thiếu '+(o.b.lack==='sun' ? 'nắng' : 'nước')+' lớn chậm hơn, nhỏ và lá nhạt hơn.','This plant grows more slowly, small and pale.')
        : P.lv>=GP_MAX ? tr('Cây ra hoa rồi!','It flowered!') : tr('Cây lớn thêm một chút!','It grew a little!')); }
    draw(); };
  stage.__pot={water:act, lack:x=>{ Pots.lack(x); draw(); }, get:()=>Pots.get()};
  draw(); say(tr('Mỗi ngày bé ghé tưới một lần, cây lớn thêm một chút nhé!','Water once a day and watch them grow!'));
  stage.__auto=async()=>{ if(!Pots.get().b.lack) stage.__pot.lack('sun'); act('a'); act('b'); };
}
