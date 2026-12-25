'use strict';
/* ==========================================================================
   🔬 KHOA HỌC LỚP 4–5, PHẦN 2 (bản 266, KH3) – cửa Khám phá, tiền tố CSS k3-.
   🍞 Nấm lớn theo ngày (labRun): ba túi bánh mì (ẩm ấm, khô, tủ lạnh) và ba chai men (đường + nước ấm, không đường, nước lạnh); tua ngày 0–7.
   🐇 Ai ăn ai: nối chuỗi thức ăn (cỏ → thỏ → cáo; lúa → chuột → rắn → đại bàng); mũi tên chỉ hướng năng lượng đi (con bị ăn → con ăn);
      bỏ một mắt xích thì hình đổi nhẹ (ít đi), không có hình chết.
   ⚡ Đi đâu cũng an toàn: 5 tình huống, bé chọn cách làm, bạn đồng hành giải thích. Không hình người bị điện giật, không âm doạ, không âm sai.
   Không làm: mô phỏng điện lưới, pin cúc áo, mô phỏng cơ thể. Lời giải thích và thẻ ở nhà: CHỜ DUYỆT.
   ========================================================================== */
const K3_W = 600, K3_H = 360;
const K3_BREAD = {moist:{rate:1, ic:'💧', vi:'Ẩm và ấm', en:'Damp and warm'}, dry:{rate:0.27, ic:'☀️', vi:'Khô', en:'Dry'}, cold:{rate:0.1, ic:'❄️', vi:'Tủ lạnh', en:'Fridge'}};
const K3_YEAST = {sugar:{rate:1, ic:'🍬', vi:'Đường + nước ấm', en:'Sugar + warm water'}, plain:{rate:0.15, ic:'💧', vi:'Không đường', en:'No sugar'}, cold:{rate:0.08, ic:'❄️', vi:'Nước lạnh', en:'Cold water'}};
/* phần mốc phủ bánh sau d ngày (0–1) và bán kính bóng bay */
const k3Mold = (d, kind) => Math.max(0, Math.min(1, K3_BREAD[kind].rate*Math.pow(d/7, 1.6)));
const k3Balloon = (d, kind) => 12 + 46*K3_YEAST[kind].rate*Math.min(1, d/7);
const K3_SPOTS = [...Array(26)].map((_, i) => [((i*37)%90)/100 + 0.05, ((i*53)%80)/100 + 0.1, 0.5 + ((i*29)%50)/100]);   // vị trí đốm mốc cố định
const k3Sv = (tag, at, parent) => { const n = document.createElementNS('http://www.w3.org/2000/svg', tag); for(const k in at) n.setAttribute(k, at[k]); if(parent) parent.appendChild(n); return n; };
const k3Line = (board, t) => { let d = board.querySelector('.k3-line'); if(!d){ d = el('div', 'k3-line'); board.appendChild(d); } d.textContent = t; return d; };

/* ---------------- 🍞 NẤM LỚN THEO NGÀY ---------------- */
const K3_MOLD_SCENES = [{id:'bread', ic:'🍞', vi:'Bánh mì mốc', en:'Mouldy bread'}, {id:'yeast', ic:'🎈', vi:'Men nở bóng bay', en:'Yeast balloons'}];
function k3Days(board, api, draw, onDone){
  const sl = el('input', 'k3-slider'); sl.type = 'range'; sl.min = 0; sl.max = 7; sl.step = 1; sl.value = 0; sl.setAttribute('aria-label', tr('Ngày','Day'));
  sl.oninput = () => { draw(+sl.value); if(+sl.value === 7 && !board.__k3done){ board.__k3done = true; onDone(); api.ready(); } };
  board.appendChild(sl); draw(0); board.__k3Run = () => { sl.value = 7; sl.oninput(); };
}
const K3_MOLD_EXP = () => ({
  bread: {
    predict:{q:tr('Túi bánh mì nào mốc nhiều nhất sau 7 ngày?','Which bread grows the most mould in 7 days?'), opts:Object.entries(K3_BREAD).map(([k, v]) => [`${v.ic} ${tr(v.vi, v.en)}`, k])},
    mount(board, api){
      const s = k3Sv('svg', {viewBox:`0 0 ${K3_W} ${K3_H}`, class:'k3-svg'}); board.appendChild(s); const day = k3Sv('text', {x:300, y:36, class:'k3-day'}, s), G = {};
      Object.keys(K3_BREAD).forEach((k, j) => { const x = 40 + j*190, v = K3_BREAD[k];
        k3Sv('rect', {x, y:70, width:160, height:200, rx:18, class:'k3-bag'}, s); k3Sv('rect', {x:x+20, y:110, width:120, height:120, rx:26, class:'k3-bread'}, s);
        G[k] = k3Sv('g', {}, s); const t = k3Sv('text', {x:x+80, y:300, class:'k3-lab'}, s); t.textContent = `${v.ic} ${tr(v.vi, v.en)}`; });
      const draw = d => { day.textContent = tr(`Ngày ${d}`, `Day ${d}`); const out = {};
        Object.keys(K3_BREAD).forEach((k, j) => { const x = 40 + j*190, m = k3Mold(d, k), n = Math.round(m*K3_SPOTS.length); out[k] = m; G[k].innerHTML = '';
          K3_SPOTS.slice(0, n).forEach(([a, b, r]) => k3Sv('circle', {cx:x+20+a*120, cy:110+b*120, r:6 + r*10*m, class:'k3-spot'}, G[k])); });
        board.__k3 = {day:d, mold:out}; };
      k3Days(board, api, draw, () => k3Line(board, tr('Túi ẩm và ấm mốc nhiều nhất; túi trong tủ lạnh gần như không mốc.','The damp warm bag is mouldiest; the fridge bag barely changed.')));
      k3Line(board, tr('Kéo thanh ngày từ 0 tới 7.','Drag the day bar from 0 to 7.'));
    },
    why:{pic:'🍞🦠', text:tr('Mốc là một loại nấm. Nấm thích chỗ ẩm và ấm; trời lạnh và khô thì nấm lớn rất chậm. Có những loại nấm và vi khuẩn có ích: men làm bánh mì, vi khuẩn làm sữa chua.','Mould is a fungus. It loves damp, warm places and grows slowly when cold and dry. Some fungi and bacteria are helpful: yeast makes bread, bacteria make yoghurt.')},
    home:{id:'k3-bread', ic:'🍞', title:tr('Ba túi bánh mì','Three bags of bread'), items:[tr('3 lát bánh mì','3 slices of bread'), tr('3 túi có khoá kéo','3 zip bags')],
      steps:[tr('Một lát vẩy chút nước, một lát để khô, một lát cho vào tủ lạnh. Đóng kín cả ba túi.','Sprinkle water on one slice, keep one dry, put one in the fridge. Seal all bags.'), tr('Mỗi ngày nhìn qua túi và vẽ lại.','Look through the bags each day and draw them.')],
      safe:tr('Không mở túi. Xong thì vứt nguyên túi kín. Bé dị ứng thì bỏ qua thí nghiệm này.','Never open the bags. Throw them away sealed. Skip this if your child has allergies.')}
  },
  yeast: {
    predict:{q:tr('Chai nào làm bóng bay phồng to nhất?','Which bottle blows up the balloon most?'), opts:Object.entries(K3_YEAST).map(([k, v]) => [`${v.ic} ${tr(v.vi, v.en)}`, k])},
    mount(board, api){
      const s = k3Sv('svg', {viewBox:`0 0 ${K3_W} ${K3_H}`, class:'k3-svg'}); board.appendChild(s); const day = k3Sv('text', {x:300, y:36, class:'k3-day'}, s), B = {};
      Object.keys(K3_YEAST).forEach((k, j) => { const x = 110 + j*190, v = K3_YEAST[k];
        k3Sv('rect', {x:x-40, y:180, width:80, height:110, rx:16, class:'k3-bottle'}, s); k3Sv('rect', {x:x-14, y:160, width:28, height:24, class:'k3-neck'}, s);
        B[k] = k3Sv('ellipse', {cx:x, cy:140, rx:12, ry:14, class:'k3-balloon'}, s); const t = k3Sv('text', {x, y:320, class:'k3-lab'}, s); t.textContent = `${v.ic} ${tr(v.vi, v.en)}`; });
      const draw = d => { day.textContent = tr(`Ngày ${d}`, `Day ${d}`); const out = {};
        Object.keys(K3_YEAST).forEach(k => { const r = k3Balloon(d, k); out[k] = r; B[k].setAttribute('rx', r); B[k].setAttribute('ry', r*1.15); B[k].setAttribute('cy', 160 - r*1.1); });
        board.__k3 = {day:d, balloon:out}; };
      k3Days(board, api, draw, () => k3Line(board, tr('Men ăn đường trong nước ấm và thở ra khí, làm bóng bay phồng!','Yeast eats sugar in warm water and gives off gas, blowing up the balloon!')));
      k3Line(board, tr('Kéo thanh ngày từ 0 tới 7.','Drag the day bar from 0 to 7.'));
    },
    why:{pic:'🎈🍬', text:tr('Men là một loại nấm nhỏ có ích. Men ăn đường, khi ấm thì làm việc nhanh và thở ra khí, nên bột bánh mì nở xốp.','Yeast is a tiny helpful fungus. It eats sugar, works fast when warm and gives off gas – that is why bread dough rises.')},
    home:{id:'k3-yeast', ic:'🎈', title:tr('Men thổi bóng bay','Yeast balloon'), items:[tr('1 chai nhựa nhỏ, 1 quả bóng bay','A small plastic bottle, a balloon'), tr('1 thìa men nở, 2 thìa đường, nước ấm','1 spoon of yeast, 2 spoons of sugar, warm water')],
      steps:[tr('Bố mẹ cho men, đường và nước ấm vào chai.','A grown-up puts yeast, sugar and warm water in the bottle.'), tr('Lồng bóng bay lên miệng chai.','Stretch the balloon over the neck.'), tr('Chờ 30 phút xem bóng phồng.','Wait 30 minutes and watch.')],
      safe:tr('Dùng nước ấm, không dùng nước sôi. Không uống nước trong chai.','Warm water, never boiling. Do not drink it.')}
  }
});

function k3StartLab(stage, key, scenes, EXP, line){
  return Mini.run(stage, key, scenes, ctx => {
    const sc = ctx.sc, s0 = session, alive = () => session === s0 && stage.isConnected;
    const root = el('div', 'mg lb-game k3-game'), wrap = el('div', 'mg-wrap'), board = el('div', 'mg-board lb-board k3-board'), tray = el('div', 'mg-tray lb-tray');
    root.append(Mini.head(ctx, `${sc.ic} ${tr(sc.vi, sc.en)}`), wrap, tray); wrap.appendChild(board); stage.appendChild(root);
    ctx.off.push(Mini.fit(wrap, board, K3_W/K3_H)); stage.__k3Board = () => board;
    stage.__labAuto = async () => { if(board.__k3Run) board.__k3Run(); await mwait(50); };
    (async () => { await mwait(300); if(!alive()) return; await labRun(ctx, {stage, board, tray, alive}, EXP()[sc.id]); if(!alive()) return;
      tray.innerHTML = ''; stage.__step = null; ctx.done(line); })();
    stage.__auto = async () => { for(let g=0; g<40 && !stage.querySelector('.mg-done'); g++){ if(stage.__step){ const f = stage.__step; stage.__step = null; await f(); } await mwait(200); } };
  });
}

/* ---------------- 🐇 AI ĂN AI ---------------- */
const K3_CHAINS = [
  {id:'grass', ic:'🌿', vi:'Cỏ, thỏ, cáo', en:'Grass, rabbit, fox', chain:[['🌿','cỏ','grass'],['🐇','thỏ','rabbit'],['🦊','cáo','fox']]},
  {id:'rice',  ic:'🌾', vi:'Lúa, chuột, rắn, đại bàng', en:'Rice, mouse, snake, eagle', chain:[['🌾','lúa','rice'],['🐭','chuột','mouse'],['🐍','rắn','snake'],['🦅','đại bàng','eagle']]}
];
function startChain(stage){
  return Mini.run(stage, 'chain', K3_CHAINS, ctx => {
    const sc = ctx.sc, C = sc.chain, s0 = session, alive = () => session === s0 && stage.isConnected;
    const root = el('div', 'mg k3-game'), wrap = el('div', 'mg-wrap'), board = el('div', 'mg-board k3-board k3-chainb'), tray = el('div', 'mg-tray lb-tray');
    root.append(Mini.head(ctx, `${sc.ic} ${tr(sc.vi, sc.en)}`), wrap, tray); wrap.appendChild(board); stage.appendChild(root);
    ctx.off.push(Mini.fit(wrap, board, r => Math.max(0.55, Math.min(1.6, r.width/r.height))));   // giãn theo vùng chứa (máy dọc cao hơn)
    const pool = el('div', 'k3-pool'), row = el('div', 'k3-chain'), line = el('div', 'k3-line');
    board.append(line, row, pool);
    const st = stage.__k3 = {chain:[], arrows:[]};
    const name = c => tr(c[1], c[2]);
    const talk = (vi, en) => { line.textContent = tr(vi, en); say(tr(vi, en)); };
    talk('Năng lượng bắt đầu từ cây xanh. Bé chạm cây trước, rồi chạm con ăn nó, cứ thế nối tiếp nhé!', 'Energy starts with green plants. Tap the plant first, then whoever eats it, and so on!');
    shuffle(C.map((c, i) => [c, i])).forEach(([c, i]) => { const b = el('button', 'k3-card', `<span class="k3-em">${c[0]}</span><b>${name(c)}</b>`); b.dataset.i = i;
      b.onclick = () => { sfx.tap(); const need = st.chain.length;
        if(i === need){ if(need){ const a = el('span', 'k3-arrow', '➡️'); a.dataset.from = C[need-1][2]; a.dataset.to = c[2]; a.setAttribute('aria-label', tr(`${name(C[need-1])} bị ${name(c)} ăn`, `${C[need-1][2]} is eaten by ${c[2]}`)); row.appendChild(a); st.arrows.push([C[need-1][2], c[2]]); }
          row.appendChild(b); b.disabled = true; st.chain.push(c[2]);
          if(need) say(tr(`${name(c)[0].toUpperCase()+name(c).slice(1)} ăn ${name(C[need-1])}.`, `The ${c[2]} eats the ${C[need-1][2]}.`)); else say(name(c));
          if(st.chain.length === C.length) later(() => alive() && cut(), 900); }
        else { animateOnce(b, 'shake'); const prev = need ? C[need-1] : null;   // không âm sai: gợi ý nhẹ
          talk(prev ? `${name(c)[0].toUpperCase()+name(c).slice(1)} có ăn ${name(prev)} không nhỉ? Mình tìm con ăn ${name(prev)} nhé.` : `Mình bắt đầu từ cây xanh nhé.`,
               prev ? `Does the ${c[2]} eat the ${prev[2]}? Find who eats the ${prev[2]}.` : `Let's start with the green plant.`); } };
      pool.appendChild(b); });
    const cut = () => {
      talk('Mũi tên chỉ năng lượng đi từ con bị ăn sang con ăn. Nếu hết cây thì sao nhỉ?', 'Arrows show energy going from the eaten to the eater. What if the plants run out?');
      const b = el('button', 'lb-opt k3-cut', `${C[0][0]} ${tr('Nếu hết '+C[0][1], 'No more '+C[0][2])}`);
      b.onclick = () => { sfx.tap(); b.disabled = true; st.cut = true; row.classList.add('k3-cutoff');
        talk(`Hết ${C[0][1]}, ${C[1][1]} không đủ ăn nên ít đi, rồi ${C[2][1]} cũng ít đi. Mọi loài trong chuỗi đều cần nhau.`, `With no ${C[0][2]}, there are fewer ${C[1][2]}s, then fewer ${C[2][2]}es too. Everything in the chain needs each other.`);
        const n = el('button', 'lb-opt lb-next', '✅ '+tr('Xong','Done')); n.onclick = () => { sfx.tap(); ctx.done(tr('Bé biết ai ăn ai rồi!','You know who eats whom!')); }; tray.appendChild(n); stage.__step = async () => n.click(); };
      tray.appendChild(b); stage.__step = async () => b.click(); };
    stage.__step = async () => { for(let i=0;i<C.length;i++) pool.querySelector(`.k3-card[data-i="${i}"]`).click(); };
    stage.__auto = async () => { for(let g=0; g<40 && !stage.querySelector('.mg-done'); g++){ if(stage.__step){ const f = stage.__step; stage.__step = null; await f(); } await mwait(200); } };
  });
}

/* ---------------- ⚡ ĐI ĐÂU CŨNG AN TOÀN ---------------- */
const K3_SAFE = () => [
  {ic:'🎏⚡', q:tr('Diều bị mắc trên dây điện.','Your kite is stuck on a power line.'), opts:[
    [tr('Để diều lại, nhờ người lớn gọi thợ điện','Leave it and ask a grown-up to call the power company'), true],
    [tr('Trèo lên gỡ diều','Climb up to get it'), false], [tr('Lấy gậy dài khều xuống','Poke it with a long stick'), false]],
    why:tr('Dây điện rất nguy hiểm, cả gậy và dây diều ướt cũng có thể dẫn điện. Để diều lại và đứng xa.','Power lines are very dangerous; sticks and wet kite string can carry electricity. Leave it and stay away.')},
  {ic:'🔌🥄', q:tr('Bạn rủ chọc que kim loại vào ổ cắm.','A friend wants to poke a metal rod into a socket.'), opts:[
    [tr('Không chọc, bảo bạn dừng và báo người lớn','Don\'t – tell your friend to stop and tell a grown-up'), true], [tr('Thử một chút thôi','Just try once'), false]],
    why:tr('Kim loại dẫn điện. Không cho bất cứ thứ gì vào ổ cắm.','Metal carries electricity. Never put anything into a socket.')},
  {ic:'💧📱', q:tr('Tay đang ướt, con muốn cắm sạc điện thoại.','Your hands are wet and you want to plug in a charger.'), opts:[
    [tr('Lau khô tay trước rồi nhờ người lớn cắm','Dry your hands first and ask a grown-up'), true], [tr('Cắm luôn cho nhanh','Plug it in quickly'), false]],
    why:tr('Nước giúp điện đi vào người. Luôn lau khô tay trước khi chạm đồ điện.','Water helps electricity reach you. Always dry your hands before touching anything electric.')},
  {ic:'🌩️〰️', q:tr('Sau cơn bão, con thấy một sợi dây điện đứt nằm dưới đất.','After a storm you see a fallen power line on the ground.'), opts:[
    [tr('Đứng thật xa, không chạm, báo người lớn','Stay far away, don\'t touch, tell a grown-up'), true], [tr('Lại gần xem có còn điện không','Go closer to check'), false], [tr('Bước qua cho nhanh','Step over it'), false]],
    why:tr('Dây đứt vẫn có thể còn điện, kể cả vũng nước quanh nó. Đứng xa và gọi người lớn.','A fallen line may still be live, even the puddles round it. Stay away and get a grown-up.')},
  {ic:'🌧️🏢', q:tr('Trời mưa to, gần đó có trạm biến áp có hàng rào.','It is pouring and there is a fenced electricity substation nearby.'), opts:[
    [tr('Tìm mái hiên nhà hay cửa hàng để trú','Shelter under a shop or house roof'), true], [tr('Trú sát hàng rào trạm điện','Shelter by the substation fence'), false]],
    why:tr('Trạm biến áp có điện rất mạnh. Không trú mưa, không chơi gần đó.','Substations carry very strong electricity. Never shelter or play next to one.')}
];
function startESafe(stage){
  return Mini.run(stage, 'esafe', [{id:'all', ic:'⚡', vi:'Đi đâu cũng an toàn', en:'Safe everywhere'}], ctx => {
    const s0 = session, alive = () => session === s0 && stage.isConnected, L = K3_SAFE();
    const root = el('div', 'mg k3-game'), wrap = el('div', 'mg-wrap'), board = el('div', 'mg-board k3-board k3-safeb'), tray = el('div', 'mg-tray lb-tray');
    root.append(Mini.head(ctx, '⚡ '+tr('Đi đâu cũng an toàn','Safe everywhere')), wrap, tray); wrap.appendChild(board); stage.appendChild(root);
    ctx.off.push(Mini.fit(wrap, board, r => Math.max(0.55, Math.min(1.5, r.width/r.height))));
    let i = (ctx.prog && +ctx.prog.step) || 0; const st = stage.__k3 = {n:L.length, seen:0};
    const show = () => { board.innerHTML = ''; tray.innerHTML = ''; const S = L[i]; ctx.save({step:i});
      if(!S){ board.appendChild(el('div', 'k3-parent', `<b>👪 ${tr('Cho bố mẹ','For grown-ups')}</b><ul><li>${tr('Thả diều ở bãi rộng, xa đường dây điện.','Fly kites in open spaces, far from power lines.')}</li><li>${tr('Lắp nắp che ổ cắm thấp.','Fit covers on low sockets.')}</li><li>${tr('Sau bão, dặn con tránh xa dây điện đứt.','After storms, remind your child to keep away from fallen lines.')}</li></ul>`));
        say(tr('Bé biết giữ an toàn với điện rồi!','You know how to stay safe with electricity!'));
        const n = el('button', 'lb-opt lb-next', '✅ '+tr('Xong','Done')); n.onclick = () => { sfx.tap(); ctx.done(tr('Bé biết giữ an toàn với điện rồi!','You know how to stay safe with electricity!')); }; tray.appendChild(n); stage.__step = async () => n.click(); return; }
      board.appendChild(el('div', 'k3-sic', S.ic)); const q = el('div', 'k3-sq'); q.textContent = S.q; board.appendChild(q); const why = el('div', 'k3-why'); board.appendChild(why);
      say(S.q + ' ' + tr('Con sẽ làm gì?','What will you do?'));
      const box = el('div', 'k3-opts'); shuffle(S.opts.slice()).forEach(([t, ok]) => { const b = el('button', 'lb-opt k3-opt', t); b.dataset.ok = ok ? '1' : '';
        b.onclick = () => { sfx.tap(); if(ok){ box.querySelectorAll('button').forEach(x => x.disabled = true); b.classList.add('k3-good'); why.textContent = '🐻 '+S.why; say(S.why); st.seen++;
            const n = el('button', 'lb-opt lb-next', '➡️ '+tr('Tiếp','Next')); n.onclick = () => { sfx.tap(); i++; show(); }; tray.appendChild(n); stage.__step = async () => n.click(); }
          else { b.disabled = true; why.textContent = '🐻 '+tr('Mình nghĩ lại nhé: ','Let\'s think again: ')+S.why; say(tr('Mình nghĩ lại nhé. ','Let\'s think again. ')+S.why); } };   // không âm sai, không hình doạ
        box.appendChild(b); });
      board.appendChild(box); stage.__step = async () => box.querySelector('[data-ok="1"]').click(); };
    show();
    stage.__auto = async () => { for(let g=0; g<40 && !stage.querySelector('.mg-done'); g++){ if(stage.__step){ const f = stage.__step; stage.__step = null; await f(); } await mwait(150); } };
  });
}

GAMES.mold  = {ic:'🍞', vi:'Nấm lớn theo ngày', en:'Fungi day by day', bg:'#8d6e63', start:s => k3StartLab(s, 'mold', K3_MOLD_SCENES, K3_MOLD_EXP, tr('Bé biết nấm lớn thế nào rồi!','You know how fungi grow!')), mascot:false};
GAMES.chain = {ic:'🐇', vi:'Ai ăn ai', en:'Who eats whom', bg:'#43a047', start:startChain, mascot:false};
GAMES.esafe = {ic:'⚡', vi:'Đi đâu cũng an toàn', en:'Safe with electricity', bg:'#f9a825', start:startESafe, mascot:false};
