'use strict';
/* ==========================================================================
   📏 THƯỚC CỦA BÉ (bản 262, HD1) – cửa Khám phá, tiền tố CSS ms-
   Đo bằng đơn vị tự chọn (kẹp, khối, gang tay) → đọc thước (đoán trước rồi đo) → thước gãy (vật bắt đầu ở vạch 3)
   → vẽ đoạn thẳng bám cm → cm và mm → chu vi / diện tích trên lưới ô (🐜 đi quanh mép, 🧱 lát kín) → cùng 12 ô, khác chu vi.
   Không chấm, không âm báo sai: đọc nhầm thì tô từng khoảng và đếm cùng bé. Không khoá theo lớp (lớp chỉ để gợi ý).
   ========================================================================== */
const MS_NS = 'http://www.w3.org/2000/svg';
const MS_W = 640, MS_H = 300;
const msLen = (start, end) => Math.round((end - start)*10)/10;   // đọc thước: độ dài = vạch cuối − vạch đầu (không phải số ở đầu vật)
const msSnap = (v, step) => Math.round(v/step)*step;
const msPerim = (r, c) => 2*(r + c), msArea = (r, c) => r*c;
const msSv = (tag, at, parent) => { const n = document.createElementNS(MS_NS, tag); for(const k in at) n.setAttribute(k, at[k]); if(parent) parent.appendChild(n); return n; };
const msNum = (v, en) => en ? String(v) : String(v).replace('.', ',');
const MS_OBJ = [['✏️','bút chì','pencil','#ffca28'],['🖍️','bút sáp','crayon','#ef5350'],['🥕','củ cà rốt','carrot','#ff8f00'],['🐛','con sâu','caterpillar','#7cb342'],['🎀','dải ruy băng','ribbon','#ec407a'],['🥢','đôi đũa','chopsticks','#a1887f']];
const MS_UNITS = [['📎','kẹp giấy','paper clips',56],['🧱','khối','blocks',56],['✋','gang tay','hand spans',96]];

const MS_SCENES = [
  {id:'unit',   ic:'📎', vi:'Đo bằng kẹp giấy', en:'Measure with clips'},
  {id:'ruler',  ic:'📏', vi:'Đọc thước',        en:'Read the ruler'},
  {id:'broken', ic:'✂️', vi:'Thước gãy',        en:'Broken ruler'},
  {id:'draw',   ic:'✏️', vi:'Vẽ đoạn thẳng',    en:'Draw a line'},
  {id:'mm',     ic:'🔍', vi:'Xăng-ti-mét và mi-li-mét', en:'cm and mm'},
  {id:'grid',   ic:'🐜', vi:'Chu vi và diện tích', en:'Perimeter and area'},
  {id:'same',   ic:'🧱', vi:'Cùng 12 ô',        en:'Same 12 tiles'},
  {id:'real',   ic:'🖍️', vi:'Đo đồ thật',       en:'Measure real things'}
];

/* vẽ một thước: x0 = vạch 0, U = số đơn vị SVG cho 1 cm, n = số cm; mm: có vạch mi-li-mét */
function msRuler(svg, o){
  const g = msSv('g', {class:'ms-ruler'}, svg), y = o.y, x0 = o.x0, U = o.U, n = o.n;
  msSv('rect', {x:x0-18, y, width:n*U+36, height:58, rx:8, class:'ms-wood'}, g);
  for(let i=0;i<=n*(o.mm?10:1);i++){
    const cm = o.mm ? i/10 : i, x = x0 + cm*U, big = !o.mm || i%10===0, half = o.mm && i%5===0 && !big;
    msSv('line', {x1:x, y1:y, x2:x, y2:y+(big?24:half?16:10), class:'ms-tick'+(cm===0?' ms-zero':'')}, g);
    if(big){ const t = msSv('text', {x, y:y+44, class:'ms-tn'+(cm===0?' ms-zero':'')}, g); t.textContent = String(Math.round(cm) + (o.from||0)); }
  }
  return g;
}
/* vật cần đo: thanh màu bo tròn + hình nhỏ ở đầu trái */
function msObj(svg, x, w, y, ob){
  const g = msSv('g', {class:'ms-obj'}, svg);
  msSv('rect', {x, y, width:Math.max(4, w), height:30, rx:12, fill:ob[3], class:'ms-bar'}, g);
  const t = msSv('text', {x:x+w/2, y:y-10, class:'ms-oic'}, g); t.textContent = ob[0];
  return g;
}
/* kim kéo được: trả về {g, set(v)}; vùng chạm rộng (≥ 44 px ở mọi cỡ) */
function msNeedle(svg, o){
  const g = msSv('g', {class:'ms-needle'}, svg);
  msSv('line', {x1:0, y1:o.top, x2:0, y2:o.bot, class:'ms-nl'}, g);
  msSv('circle', {cx:0, cy:o.bot+20, r:18, class:'ms-knob'}, g);
  const hit = msSv('rect', {x:-60, y:o.top-10, width:120, height:o.bot-o.top+60, class:'ms-hit'}, g);
  let v = o.v||0;
  const set = nv => { v = Math.max(o.min, Math.min(o.max, nv)); g.setAttribute('transform', `translate(${o.x0 + v*o.U},0)`); o.change && o.change(v); };
  const toV = e => { const m = svg.getScreenCTM(); if(!m) return v; const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); return msSnap((p.x - o.x0)/o.U, o.step); };
  let drag = false;
  hit.addEventListener('pointerdown', e => { e.preventDefault(); drag = true; g.classList.add('on'); try{ hit.setPointerCapture(e.pointerId); }catch(_){} set(toV(e)); });
  hit.addEventListener('pointermove', e => { if(drag) set(toV(e)); });
  const up = () => { if(!drag) return; drag = false; g.classList.remove('on'); o.end && o.end(v); };
  hit.addEventListener('pointerup', up); hit.addEventListener('pointercancel', up);
  set(v);
  return {g, hit, set, get:() => v, end:() => o.end && o.end(v)};
}

/* lưới ô: hình chữ nhật r × c; walk() cho kiến đi quanh mép (đếm cạnh ô), tile() lát kín (đếm ô) */
function msGridView(host, maxR, maxC, cell){
  const P = 26, W = maxC*cell + 2*P, H = maxR*cell + 2*P + 20, svg = msSv('svg', {viewBox:`0 0 ${W} ${H}`, class:'ms-svg ms-gsvg'});
  host.appendChild(svg);
  for(let i=0;i<=maxR;i++) msSv('line', {x1:P, y1:P+i*cell, x2:P+maxC*cell, y2:P+i*cell, class:'ms-gl'}, svg);
  for(let j=0;j<=maxC;j++) msSv('line', {x1:P+j*cell, y1:P, x2:P+j*cell, y2:P+maxR*cell, class:'ms-gl'}, svg);
  const lay = msSv('g', {}, svg), ant = msSv('text', {class:'ms-antic', x:-99, y:-99}, svg); ant.textContent = '🐜';
  const st = {r:0, c:0, ox:P, oy:P, edges:0, cells:0, run:0};
  const fast = () => isCalm() || window.__msFast;
  const set = (r, c) => { st.run++; st.r = r; st.c = c; st.edges = 0; st.cells = 0; lay.innerHTML = ''; ant.setAttribute('x', -99);
    st.ox = P + Math.floor((maxC - c)/2)*cell; st.oy = P + Math.floor((maxR - r)/2)*cell;
    msSv('rect', {x:st.ox, y:st.oy, width:c*cell, height:r*cell, class:'ms-shape'}, lay); };
  const path = () => { const {r, c, ox, oy} = st, pts = [];
    for(let j=0;j<=c;j++) pts.push([ox+j*cell, oy]); for(let i=1;i<=r;i++) pts.push([ox+c*cell, oy+i*cell]);
    for(let j=c-1;j>=0;j--) pts.push([ox+j*cell, oy+r*cell]); for(let i=r-1;i>=0;i--) pts.push([ox, oy+i*cell]); return pts; };
  const walk = async tick => { const id = ++st.run, pts = path(); st.edges = 0; lay.querySelectorAll('.ms-edge').forEach(n => n.remove());
    for(let k=1;k<pts.length;k++){ if(id !== st.run) return st.edges; const [a, b] = [pts[k-1], pts[k]];
      msSv('line', {x1:a[0], y1:a[1], x2:b[0], y2:b[1], class:'ms-edge'}, lay); ant.setAttribute('x', b[0]); ant.setAttribute('y', b[1]+8);
      st.edges++; tick && tick(st.edges); if(!fast()) await mwait(170); }
    return st.edges; };
  const tile = async tick => { const id = ++st.run; st.cells = 0; lay.querySelectorAll('.ms-cell').forEach(n => n.remove());
    for(let i=0;i<st.r;i++) for(let j=0;j<st.c;j++){ if(id !== st.run) return st.cells;
      const cx = st.ox + j*cell, cy = st.oy + i*cell; msSv('rect', {x:cx+2, y:cy+2, width:cell-4, height:cell-4, rx:4, class:'ms-cell'}, lay);
      st.cells++; const t = msSv('text', {x:cx+cell/2, y:cy+cell/2+6, class:'ms-cn'}, lay); t.textContent = st.cells; tick && tick(st.cells); if(!fast()) await mwait(110); }
    return st.cells; };
  return {svg, st, set, walk, tile};
}

/* nút "Xem trên lưới" cho câu chu vi / diện tích của trò Toán (g3Perim, g3Area) – mở ngay dưới đề, không popup */
const MsGrid = {
  attach(box, q){
    if(!q || !q.grid || !box) return; const [r, c] = q.grid, b = el('button', 'btn ms-gbtn', '🔍 '+tr('Xem trên lưới','See it on a grid'));
    const pane = el('div', 'ms-gpane'); pane.hidden = true;
    b.onclick = () => { sfx.tap(); pane.hidden = !pane.hidden; if(!pane.hidden && !pane.firstChild) MsGrid.fill(pane, r, c); };
    box.append(b, pane);
  },
  fill(pane, r, c){
    const v = msGridView(pane, r, c, 30); v.set(r, c);
    const line = el('div', 'ms-gline'), row = el('div', 'ms-grow'), a = el('button', 'btn ms-gb', '🐜 '+tr('Đi quanh mép','Walk round the edge')), t = el('button', 'btn ms-gb', '🧱 '+tr('Lát kín','Cover with tiles'));
    a.onclick = async () => { sfx.tap(); const n = await v.walk(k => line.textContent = tr(`Chu vi: ${k} cạnh ô`, `Perimeter: ${k} edges`)); say(tr(`Chu vi là ${n} xăng-ti-mét`, `The perimeter is ${n} centimetres`)); };
    t.onclick = async () => { sfx.tap(); const n = await v.tile(k => line.textContent = tr(`Diện tích: ${k} ô`, `Area: ${k} squares`)); say(tr(`${r} hàng, mỗi hàng ${c} ô: ${n} ô`, `${r} rows of ${c}: ${n} squares`)); };
    row.append(a, t); pane.append(line, row); pane.__v = v;
  }
};

function startMeasure(stage){
  return Mini.run(stage, 'measure', MS_SCENES, ctx => {
    const sc = ctx.sc, s0 = session, alive = () => session === s0 && stage.isConnected, EN = LANG === 'en';
    const root = el('div', 'mg ms-game'), wrap = el('div', 'mg-wrap'), board = el('div', 'mg-board ms-board'), tray = el('div', 'mg-tray ms-tray');
    const line = el('div', 'ms-line'), host = el('div', 'ms-host');
    root.append(Mini.head(ctx, `${sc.ic} ${tr(sc.vi, sc.en)}`), wrap, tray); wrap.appendChild(board); board.append(line, host); stage.appendChild(root);
    const grid = sc.id === 'grid' || sc.id === 'same';
    ctx.off.push(Mini.fit(wrap, board, grid ? (sc.id === 'same' ? 1.75 : 1.45) : sc.id === 'real' && innerWidth < 500 ? 1.05 : 1.75));
    const talk = (vi, en) => { line.textContent = tr(vi, en); say(tr(vi, en)); };
    const ms = stage.__ms = {scene:sc.id};
    let step = (ctx.prog && +ctx.prog.step) || 0; const ROUNDS = 3;
    const next = () => { step++; ctx.save({step}); if(step >= ROUNDS) finish(); else round(); };
    const finish = () => { tray.innerHTML = ''; stage.__step = null; ctx.done({real:tr('Con đo được đồ thật rồi!','You measured real things!'), unit:tr('Bé đo bằng kẹp giấy giỏi quá!','Great measuring with clips!'), ruler:tr('Bé đọc thước giỏi quá!','You can read a ruler!'), broken:tr('Bé đếm khoảng trên thước gãy rồi!','You counted the gaps!'), draw:tr('Bé vẽ đoạn thẳng đúng xăng-ti-mét!','You drew lines in centimetres!'), mm:tr('Bé biết xăng-ti-mét và mi-li-mét rồi!','You know cm and mm!'), grid:tr('Bé biết chu vi và diện tích rồi!','You know perimeter and area!'), same:tr('Cùng 12 ô mà chu vi khác nhau!','Same 12 tiles, different perimeters!')}[sc.id]); };
    const nextBtn = () => { const b = el('button', 'lb-opt lb-next ms-next', '➡️ '+tr('Tiếp','Next')); b.onclick = () => { sfx.tap(); next(); }; tray.appendChild(b); stage.__step = async () => b.click(); };
    const pickObj = () => MS_OBJ[(step + rnd(MS_OBJ.length)) % MS_OBJ.length];
    const objName = ob => tr(ob[1], 'the '+ob[2]);

    /* ---- đo bằng đơn vị: chạm "Đặt thêm", đơn vị nối nhau không chồng, không hở; gấu đếm ---- */
    const unitRound = () => {
      const U = MS_UNITS[step % MS_UNITS.length], uw = U[3], n = uw > 60 ? randInt(2, 4) : randInt(3, 6), ob = pickObj(), x0 = Math.round((MS_W - n*uw)/2);
      const svg = msSv('svg', {viewBox:`0 0 ${MS_W} ${MS_H}`, class:'ms-svg'}); host.appendChild(svg);
      msObj(svg, x0, n*uw, 110, ob); msSv('line', {x1:x0, y1:90, x2:x0, y2:250, class:'ms-start'}, svg);
      let k = 0; Object.assign(ms, {n, unit:U[0], k:0});
      talk(`${ob[1][0].toUpperCase()+ob[1].slice(1)} dài mấy ${U[1]}? Chạm để đặt ${U[1]} nối nhau nhé.`, `How many ${U[2]} long is ${'the '+ob[2]}? Tap to lay them end to end.`);
      const add = el('button', 'lb-opt ms-add', `${U[0]} ${tr('Đặt thêm','Add one')}`);
      add.onclick = () => { if(k >= n) return; sfx.pop(); const x = x0 + k*uw; k++; ms.k = k;
        const g = msSv('g', {class:'ms-unit'}, svg); msSv('rect', {x:x+1, y:160, width:uw-2, height:52, rx:8, class:'ms-ubox'}, g);
        const t = msSv('text', {x:x+uw/2, y:198, class:'ms-uic'}, g); t.textContent = U[0];
        const c = msSv('text', {x:x+uw/2, y:240, class:'ms-cnt'}, g); c.textContent = k; say(EN ? String(k) : String(k));
        if(k === n){ add.disabled = true; later(() => { if(!alive()) return; talk(`${ob[1][0].toUpperCase()+ob[1].slice(1)} dài ${n} ${U[1]}!`, `The ${ob[2]} is ${n} ${U[2]} long!`); nextBtn(); }, 500); } };
      tray.appendChild(add); stage.__step = async () => { while(k < n) add.click(); };
    };

    /* ---- đọc thước: đoán trước rồi kéo kim tới đầu vật ---- */
    const rulerRound = (mm) => {
      const U = mm ? 100 : 36, n = mm ? 5 : 15, x0 = mm ? 70 : 50, ob = pickObj();
      const L = mm ? (() => { let v; do v = randInt(15, 48); while(v % 10 === 0); return v/10; })() : randInt(3, 12);
      const svg = msSv('svg', {viewBox:`0 0 ${MS_W} ${MS_H}`, class:'ms-svg'}); host.appendChild(svg);
      msObj(svg, x0, L*U, 120, ob); msRuler(svg, {x0, U, n, y:160, mm});
      Object.assign(ms, {L, mm:!!mm, v:0, done:false});
      const fmt = v => mm ? tr(`${Math.round(v*10)} mm = ${Math.floor(v+1e-9)} cm ${Math.round(v*10)%10} mm`, `${Math.round(v*10)} mm = ${Math.floor(v+1e-9)} cm ${Math.round(v*10)%10} mm`) : tr(`${v} cm`, `${v} cm`);
      const read = el('div', 'ms-read');
      const go = est => {
        talk(`Kéo kim tới đầu ${ob[1]} nhé. Vạch 0 màu đỏ.`, `Drag the needle to the end of the ${ob[2]}. Zero is red.`);
        board.appendChild(read);
        const nd = msNeedle(svg, {x0, U, min:0, max:n, step:mm ? 0.1 : 1, top:100, bot:220, v:0,
          change:v => { ms.v = v; read.textContent = '👉 '+fmt(v); },
          end:v => { if(ms.done) return;
            if(Math.abs(v - L) < 1e-6){ ms.done = true; sfx.good && sfx.good(); nd.g.classList.add('ok');
              const msg = mm ? tr(`${ob[1][0].toUpperCase()+ob[1].slice(1)} dài ${Math.round(L*10)} mi-li-mét, tức là ${Math.floor(L)} xăng-ti-mét ${Math.round(L*10)%10} mi-li-mét.`, `The ${ob[2]} is ${Math.round(L*10)} millimetres: ${Math.floor(L)} centimetres ${Math.round(L*10)%10} millimetres.`)
                : tr(`${ob[1][0].toUpperCase()+ob[1].slice(1)} dài ${L} xăng-ti-mét.`, `The ${ob[2]} is ${L} centimetres long.`);
              const near = est != null ? (Math.abs(est - L) <= (mm ? 0.5 : 1) ? tr(' Con ước lượng sát lắm!', ' Great estimate!') : tr(' Mình đo rồi mới biết nhé!', ' Now we know by measuring!')) : '';
              line.textContent = msg + near; say(msg + near); nextBtn(); }
            else { const t = mm ? Math.round(v*10)+' mm' : v; say(tr(`Kim đang chỉ ${t}. Đầu ${ob[1]} ở đâu nhỉ?`, `The needle is at ${t}. Where does the ${ob[2]} end?`)); } } });
        ms.needle = nd; stage.__step = async () => { nd.set(L); nd.end(); };
      };
      if(mm){ go(null); return; }
      talk(`Đoán trước nhé: ${ob[1]} dài khoảng bao nhiêu xăng-ti-mét?`, `Guess first: about how many centimetres long is the ${ob[2]}?`);
      const opts = shuffle([...new Set([L, Math.max(1, L - 4 - rnd(2)), Math.min(15, L + 4 + rnd(2))])]);
      const box = el('div', 'ms-est'); opts.forEach(v => { const b = el('button', 'lb-opt ms-eb', tr(`Khoảng ${v} cm`, `About ${v} cm`)); b.onclick = () => { sfx.tap(); box.remove(); ms.est = v; go(v); }; box.appendChild(b); });
      tray.appendChild(box); stage.__step = async () => { box.querySelector('button').click(); };
    };

    /* ---- thước gãy: vật bắt đầu ở vạch 3; bé chạm hai đầu rồi chọn "dài mấy khoảng"; nhầm thì tô từng khoảng và đếm cùng bé ---- */
    const brokenRound = () => {
      const U = 36, n = 15, x0 = 50, S = 3, L = randInt(2, 7), ob = pickObj(), E = S + L;
      const svg = msSv('svg', {viewBox:`0 0 ${MS_W} ${MS_H}`, class:'ms-svg'}); host.appendChild(svg);
      msObj(svg, x0 + S*U, L*U, 120, ob); msRuler(svg, {x0, U, n, y:160});
      const right = L; Object.assign(ms, {S, L, E, right, ends:0});
      talk(`${ob[1][0].toUpperCase()+ob[1].slice(1)} không bắt đầu ở vạch 0. Con chạm vào hai đầu của nó nhé.`, `The ${ob[2]} does not start at 0. Tap both of its ends.`);
      const hl = msSv('g', {}, svg), ask = () => {
        talk(`Đầu này ở vạch ${S}, đầu kia ở vạch ${E}. ${ob[1][0].toUpperCase()+ob[1].slice(1)} dài mấy khoảng?`, `One end is at ${S}, the other at ${E}. How many spaces long is it?`);
        const opts = shuffle([...new Set([right, E, right + 1])]), box = el('div', 'ms-est');
        opts.forEach(v => { const b = el('button', 'lb-opt ms-eb', tr(`${v} cm`, `${v} cm`)); b.dataset.v = v;
          b.onclick = async () => { sfx.tap(); if(v === right){ box.querySelectorAll('button').forEach(x => x.disabled = true); b.classList.add('ms-ok'); talk(`Đúng rồi! Dài ${L} xăng-ti-mét: ${E} trừ ${S} bằng ${L}.`, `Yes! ${L} centimetres: ${E} take away ${S} is ${L}.`); box.remove(); nextBtn(); return; }
            animateOnce && animateOnce(b, 'shake'); box.querySelectorAll('button').forEach(x => x.disabled = true); hl.innerHTML = '';   // không âm báo sai: tô từng khoảng, đếm cùng bé
            line.textContent = tr('Mình cùng đếm các khoảng nhé!', "Let's count the spaces together!");
            for(let i=0;i<L;i++){ if(!alive()) return; msSv('rect', {x:x0+(S+i)*U+2, y:164, width:U-4, height:20, rx:4, class:'ms-gap'}, hl); const t = msSv('text', {x:x0+(S+i+0.5)*U, y:152, class:'ms-gn'}, hl); t.textContent = i+1; say(String(i+1)); await mwait(window.__msFast ? 0 : 650); }
            box.querySelectorAll('button').forEach(x => x.disabled = false); talk(`Có ${L} khoảng. Con chọn lại nhé!`, `There are ${L} spaces. Pick again!`); }; box.appendChild(b); });
        tray.appendChild(box); stage.__step = async () => { box.querySelector(`button[data-v="${right}"]`).click(); };
      };
      [S, E].forEach(v => { const c = msSv('circle', {cx:x0 + v*U, cy:135, r:24, class:'ms-end'}, svg);
        c.addEventListener('click', () => { if(c.classList.contains('on')) return; sfx.pop(); c.classList.add('on'); say(tr(`Vạch ${v}`, `${v}`)); ms.ends++; if(ms.ends === 2) later(() => alive() && ask(), 500); }); });
      stage.__step = async () => { svg.querySelectorAll('.ms-end').forEach(c => c.dispatchEvent(new MouseEvent('click'))); };
    };

    /* ---- vẽ đoạn thẳng dài T cm: kéo từ vạch 0, đầu đoạn bám theo cm ---- */
    const drawRound = () => {
      const U = 36, n = 15, x0 = 50, T = randInt(3, 10);
      const svg = msSv('svg', {viewBox:`0 0 ${MS_W} ${MS_H}`, class:'ms-svg'}); host.appendChild(svg);
      msRuler(svg, {x0, U, n, y:160}); const seg = msSv('line', {x1:x0, y1:130, x2:x0, y2:130, class:'ms-seg'}, svg);
      const read = el('div', 'ms-read'); board.appendChild(read); Object.assign(ms, {T, v:0, done:false});
      talk(`Vẽ một đoạn thẳng dài ${T} xăng-ti-mét. Kéo bút từ vạch 0 nhé.`, `Draw a line ${T} centimetres long. Drag the pencil from 0.`);
      const nd = msNeedle(svg, {x0, U, min:0, max:n, step:1, top:110, bot:220, v:0,
        change:v => { ms.v = v; seg.setAttribute('x2', x0 + v*U); read.textContent = '✏️ '+v+' cm'; },
        end:v => { if(ms.done) return; if(v === T){ ms.done = true; seg.classList.add('ok'); sfx.good && sfx.good(); talk(`Đoạn thẳng dài ${T} xăng-ti-mét. Giỏi quá!`, `A line ${T} centimetres long. Well done!`); nextBtn(); }
          else if(v > 0) say(tr(`Đoạn của con dài ${v} xăng-ti-mét. Mình cần ${T} xăng-ti-mét, kéo ${v < T ? 'thêm' : 'bớt'} một chút nhé.`, `Your line is ${v} centimetres. We need ${T}: drag a little ${v < T ? 'more' : 'less'}.`)); } });
      nd.g.classList.add('ms-pen'); ms.needle = nd; stage.__step = async () => { nd.set(T); nd.end(); };
    };

    /* ---- chu vi và diện tích trên lưới: 3 hình, mỗi hình 🐜 đi quanh mép và 🧱 lát kín; xong hiện hàng × cột ---- */
    const GR = [[3, 4], [2, 5], [4, 4]], seen = [];
    const gridRound = () => {
      const [r, c] = GR[step], v = msGridView(host, 5, 8, 50); v.set(r, c); Object.assign(ms, {r, c, view:v, perim:null, area:null});
      talk(`Hình này có chu vi và diện tích bao nhiêu? Cho kiến đi quanh mép, rồi lát kín nhé.`, `What are the perimeter and area? Let the ant walk round, then cover it with tiles.`);
      const a = el('button', 'lb-opt ms-ant', '🐜 '+tr('Đi quanh mép','Walk round the edge')), t = el('button', 'lb-opt ms-tile', '🧱 '+tr('Lát kín','Cover with tiles'));
      const check = () => { if(ms.perim != null && ms.area != null && !ms.shown){ ms.shown = true; seen.push([r, c]);
        talk(`Chu vi ${ms.perim} cạnh ô, diện tích ${ms.area} ô.`, `Perimeter ${ms.perim} edges, area ${ms.area} squares.`);
        if(step === ROUNDS - 1) later(() => { if(!alive()) return; line.innerHTML = seen.map(([R, C]) => `<span class="ms-rc">${tr(`${R} hàng × ${C} cột = ${R*C} ô`, `${R} rows × ${C} columns = ${R*C} squares`)}</span>`).join('');
          say(tr('Số hàng nhân số cột là số ô!', 'Rows times columns gives the number of squares!')); nextBtn(); }, 900); else nextBtn(); } };
      a.onclick = async () => { sfx.tap(); a.disabled = true; ms.perim = await v.walk(k => line.textContent = tr(`🐜 Chu vi: ${k}`, `🐜 Perimeter: ${k}`)); a.disabled = false; if(alive()) check(); };
      t.onclick = async () => { sfx.tap(); t.disabled = true; ms.area = await v.tile(k => line.textContent = tr(`🧱 Diện tích: ${k} ô`, `🧱 Area: ${k}`)); t.disabled = false; if(alive()) check(); };
      tray.append(a, t); stage.__step = async () => { await a.onclick(); await t.onclick(); };
    };

    /* ---- cùng 12 ô, khác chu vi: bé đổi hình 1 × 12, 2 × 6, 3 × 4 ---- */
    const sameRun = () => {
      const v = msGridView(host, 4, 12, 40), SH = [[3, 4], [2, 6], [1, 12]], got = new Set(); v.set(3, 4);
      const show = (r, c) => { v.set(r, c); for(let i=0;i<r;i++) for(let j=0;j<c;j++) msSv('rect', {x:v.st.ox + j*40 + 2, y:v.st.oy + i*40 + 2, width:36, height:36, rx:4, class:'ms-cell'}, v.svg.lastChild.previousSibling || v.svg);
        const P = msPerim(r, c); Object.assign(ms, {r, c, tiles:r*c, perim:P}); got.add(r+'x'+c);
        line.textContent = tr(`${r} × ${c}: diện tích ${r*c} ô, chu vi ${P}`, `${r} × ${c}: area ${r*c}, perimeter ${P}`); say(tr(`Vẫn ${r*c} ô. Chu vi là ${P}.`, `Still ${r*c} squares. The perimeter is ${P}.`));
        if(got.size === SH.length && !ms.fin){ ms.fin = true; later(() => { if(!alive()) return; talk('Cùng 12 ô mà chu vi khác nhau: 14, 16 và 26. Hình càng dài, chu vi càng lớn!', 'Same 12 squares, different perimeters: 14, 16 and 26. The longer the shape, the bigger the perimeter!'); step = ROUNDS - 1; nextBtn(); }, 900); } };
      ms.show = show;
      talk('Đây là 12 ô. Con đổi hình xem chu vi có đổi không nhé!', 'Here are 12 squares. Change the shape and see if the perimeter changes!');
      const row = el('div', 'ms-est'); SH.forEach(([r, c]) => { const b = el('button', 'lb-opt ms-eb', `${r} × ${c}`); b.dataset.rc = r+'x'+c; b.onclick = () => { sfx.tap(); row.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); show(r, c); }; row.appendChild(b); });
      tray.appendChild(row); row.firstChild.click();
      stage.__step = async () => { for(const b of row.querySelectorAll('button')) b.click(); };
    };

    /* ---- HD3 (bản 312): đặt đồ thật lên màn để đo; 1 mm = rulerMm px (bố mẹ chỉnh bằng thẻ), chưa chỉnh thì ghi rõ là thước ảo ---- */
    const realRound = () => {
      const cal = RulerCal.get(), U = (cal || 96/25.4)*10, x0 = 26;   // thước dài 40 cm, tràn thì cắt ở mép phải; kim chỉ kéo tới chỗ còn nhìn thấy
      host.classList.add('ms-col');
      const svg = msSv('svg', {height:190, class:'ms-real'}); host.appendChild(svg); msRuler(svg, {x0, U, n:40, y:70, mm:true}); let v = 0;
      if(!cal) host.appendChild(el('div', 'ms-virt', '⚠️ '+tr('Thước ảo, không đúng cỡ thật. Bố mẹ chỉnh ở Trang bố mẹ → Hiển thị.', 'Virtual ruler, not true size. Parents can calibrate it in Parents → Display.')));
      const read = el('div', 'ms-read'); board.appendChild(read); Object.assign(ms, {cal, U});
      const nd = msNeedle(svg, {x0, U, min:0, get max(){ return Math.max(2, Math.floor((svg.getBoundingClientRect().width - x0 - 14)/U*10)/10); }, step:.1, top:20, bot:140, v:0, change:x => { v = Math.round(x*10)/10; ms.v = v; read.textContent = '👉 '+msNum(v, EN)+' cm'; }}); ms.needle = nd;
      talk('Con đặt một món đồ nhỏ thật nhẹ lên thước, một đầu ở vạch 0, rồi kéo kim tới đầu kia.', 'Gently lay a small thing on the ruler with one end at 0, then drag the needle to the other end.');
      const b = el('button', 'lb-opt ms-keep', '📝 '+tr('Ghi số đo','Write it down')); b.onclick = () => { sfx.tap(); if(v <= 0){ talk('Con kéo kim tới đầu món đồ trước nhé.', 'Drag the needle to the end of your thing first.'); return; } b.remove(); talk(`Món đồ của con dài ${msNum(v, EN)} xăng-ti-mét.`, `Your thing is ${msNum(v, EN)} centimetres long.`); nextBtn(); };
      tray.appendChild(b); stage.__step = async () => { nd.set(2); b.click(); };
    };

    const round = () => { host.innerHTML = ''; tray.innerHTML = ''; board.querySelectorAll('.ms-read').forEach(n => n.remove()); stage.__step = null;
      ({unit:unitRound, ruler:() => rulerRound(false), broken:brokenRound, draw:drawRound, mm:() => rulerRound(true), grid:gridRound, real:realRound})[sc.id](); };
    if(sc.id === 'same') sameRun(); else round();
    stage.__auto = async () => { for(let g=0; g<80 && !stage.querySelector('.mg-done'); g++){ if(stage.__step){ const f = stage.__step; stage.__step = null; await f(); } await mwait(150); } };
  });
}
GAMES.measure = {ic:'📏', vi:'Thước của bé', en:'My ruler', bg:'#7e57c2', start:startMeasure, mascot:false};
