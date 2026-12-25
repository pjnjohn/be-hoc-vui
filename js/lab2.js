'use strict';
/* ==========================================================================
   🔬 THÍ NGHIỆM LỚP 4–5 (bản 265, KH2) – dùng khung labRun (js/lab.js), cửa Khám phá, tiền tố CSS kh-.
   🥄 Nóng lan thế nào: ba thìa (kim loại, nhựa, gỗ) trong cốc nước nóng – nhiệt lan theo 30 ô mỗi thìa;
      hai chai nước đá, một chai bọc khăn – tua thời gian, chai bọc khăn tan chậm hơn (khăn không sinh ra nhiệt).
   🔊 Âm thanh đi đâu: gõ trống qua không khí / gỗ / nước; điện thoại cốc giấy (dây căng – dây chùng);
      dây đàn ngắn – vừa – dài (Web Audio, actx chung; resume() khi chạm và khi quay lại app; âm nhỏ, có nút tắt).
   Lời "Vì sao" và thẻ ở nhà: CHỜ DUYỆT. Không chấm, không âm sai.
   ========================================================================== */
const KH_W = 600, KH_H = 360, KH_CELLS = 30, KH_LOSS = 0.0005, KH_HOT = 0.25;
const KH_MAT = {
  metal:   {k:0.42,  ic:'🥄', vi:'Thìa kim loại', en:'Metal spoon',   c:'#90a4ae'},
  plastic: {k:0.05,  ic:'🥄', vi:'Thìa nhựa',     en:'Plastic spoon', c:'#f48fb1'},
  wood:    {k:0.025, ic:'🥄', vi:'Thìa gỗ',       en:'Wooden spoon',  c:'#bc8f5a'}
};
/* một bước dẫn nhiệt: ô 0 nằm trong nước nóng (nhiệt 1), mỗi ô trao nhiệt với hai ô bên cạnh, mất một chút ra không khí */
function khStep(T, k){ const n = T.length, N = new Array(n);
  for(let i=0;i<n;i++){ const l = i===0 ? 1 : T[i-1], r = i===n-1 ? T[i] : T[i+1]; N[i] = Math.max(0, Math.min(1, T[i] + k*(l + r - 2*T[i]) - KH_LOSS*T[i])); }
  return N; }
/* số bước để cán thìa (ô cuối) ấm tới KH_HOT; không tới thì Infinity */
function khHandleTime(k, max=6000){ let T = new Array(KH_CELLS).fill(0); for(let t=1;t<=max;t++){ T = khStep(T, k); if(T[KH_CELLS-1] >= KH_HOT) return t; } return Infinity; }
/* phần đá đã tan sau t phút: chai trần tan hết sau 30 phút, chai bọc khăn sau 75 phút */
const khMelt = (t, wrapped) => Math.max(0, Math.min(1, t/(wrapped ? 75 : 30)));
const KH_MEDIA = {air:{ic:'💨', vi:'Không khí', en:'Air', loud:0.35}, water:{ic:'💧', vi:'Nước', en:'Water', loud:0.7}, wood:{ic:'🚪', vi:'Bàn gỗ', en:'Wooden table', loud:1}};
const khPhoneGain = taut => taut ? 0.22 : 0.05;
const KH_STRINGS = [['short', 'ngắn', 'short', 660], ['mid', 'vừa', 'medium', 440], ['long', 'dài', 'long', 294]];
const khColor = v => { const a = [79, 140, 255], b = [255, 87, 34], m = Math.max(0, Math.min(1, v)); return `rgb(${a.map((x, i) => Math.round(x + (b[i]-x)*m)).join(',')})`; };
const khSv = (tag, at, parent) => { const n = document.createElementNS('http://www.w3.org/2000/svg', tag); for(const k in at) n.setAttribute(k, at[k]); if(parent) parent.appendChild(n); return n; };
const khFast = () => isCalm() || window.__khFast;

/* ---- tiếng: dùng actx chung của app; resume() mỗi lần chạm và khi quay lại app ---- */
const KhAudio = {
  resumes: 0,
  muted(){ return !!Mini.get('khMute', false); },
  ctx(){ if(typeof actx === 'undefined') return null; if(!actx && typeof makeCtx === 'function') makeCtx(); if(!actx) return null;
    if(actx.state !== 'running'){ try{ this.resumes++; actx.resume().catch(()=>{}); }catch(e){} } else this.resumes++;
    return actx; },
  tone(freq, gain, dur=0.6, type='triangle'){ if(this.muted()) return; const C = this.ctx(); if(!C) return;
    try{ const o = C.createOscillator(), g = C.createGain(), t = C.currentTime; o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain*0.5), t+0.02); g.gain.exponentialRampToValueAtTime(0.0001, t+dur);
      o.connect(g); g.connect(C.destination); o.start(t); o.stop(t+dur+0.05); }catch(e){} },
  watch(){ const f = () => { if(!document.hidden && typeof actx !== 'undefined' && actx && actx.state !== 'running') try{ actx.resume().catch(()=>{}); }catch(e){} };
    document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f); },
  muteBtn(board){ const b = el('button', 'kh-mute', this.muted() ? '🔇' : '🔈'); b.setAttribute('aria-label', tr('Tắt / bật tiếng', 'Sound on / off'));
    b.onclick = e => { e.stopPropagation(); Mini.set('khMute', !this.muted()); b.textContent = this.muted() ? '🔇' : '🔈'; }; board.appendChild(b); return b; }
};

const khBoard = board => { const s = khSv('svg', {viewBox:`0 0 ${KH_W} ${KH_H}`, class:'kh-svg'}); board.appendChild(s); return s; };
const khLine = (board, t) => { let d = board.querySelector('.kh-line'); if(!d){ d = el('div', 'kh-line'); board.appendChild(d); } d.textContent = t; return d; };

/* ---------------- 🥄 NÓNG LAN THẾ NÀO ---------------- */
const KH_HEAT_SCENES = [
  {id:'spoon', ic:'🥄', vi:'Ba cái thìa', en:'Three spoons'},
  {id:'wrap',  ic:'🧣', vi:'Chai đá bọc khăn', en:'Wrapped ice bottle'}
];
const KH_HEAT_EXP = () => ({
  spoon: {
    predict:{q:tr('Thìa nào nóng tới cán trước?','Which spoon gets hot at the handle first?'), opts:[['🥄 '+tr('Kim loại','Metal'),'metal'],['🥄 '+tr('Nhựa','Plastic'),'plastic'],['🥄 '+tr('Gỗ','Wood'),'wood']]},
    mount(board, api){
      const s = khBoard(board), keys = Object.keys(KH_MAT), T = {}, R = {}, first = {}, x0 = 120, gap = 150, cw = 7, top = 40;
      khSv('rect', {x:60, y:230, width:440, height:110, rx:24, class:'kh-cup'}, s); khSv('rect', {x:66, y:250, width:428, height:84, rx:20, class:'kh-water'}, s);
      const steam = khSv('text', {x:530, y:228, class:'kh-steam'}, s); steam.textContent = '♨️';
      keys.forEach((m, j) => { T[m] = new Array(KH_CELLS).fill(0); R[m] = [];
        const x = x0 + j*gap, lab = khSv('text', {x:x+cw/2, y:top-12, class:'kh-lab'}, s); lab.textContent = tr(KH_MAT[m].vi, KH_MAT[m].en);
        for(let i=0;i<KH_CELLS;i++) R[m].push(khSv('rect', {x:x-cw*2, y:300 - i*cw*1.25, width:cw*5, height:cw*1.25, class:'kh-cell'}, s)); });
      const paint = () => keys.forEach(m => R[m].forEach((r, i) => r.setAttribute('fill', khColor(T[m][i]))));
      paint(); khLine(board, tr('Chạm "Rót nước nóng" rồi xem hơi nóng đi lên cán thìa.', 'Tap "Pour hot water" and watch the heat climb the handles.'));
      let t = 0, raf = 0, on = true;
      const go = api.btn('♨️ '+tr('Rót nước nóng','Pour hot water'), 'kh-go');
      const run = () => { if(!on) return; const n = khFast() ? 4000 : 30;
        for(let q=0;q<n && t<4000;q++){ t++; keys.forEach(m => { T[m] = khStep(T[m], KH_MAT[m].k); if(!first[m] && T[m][KH_CELLS-1] >= KH_HOT) first[m] = t; }); }
        paint(); board.__kh = {t, first:{...first}, T};
        if(first.metal && !board.__said){ board.__said = true; khLine(board, tr('Cán thìa kim loại đã ấm! Nhựa và gỗ vẫn mát.', 'The metal handle is warm! Plastic and wood are still cool.')); api.say(tr('Cán thìa kim loại nóng trước!','The metal handle got hot first!')); api.ready(); }
        if(t < 4000) raf = requestAnimationFrame(run); };
      go.onclick = () => { sfx.tap(); go.disabled = true; run(); };
      board.__khRun = () => { go.click(); };
      return () => { on = false; cancelAnimationFrame(raf); };
    },
    why:{pic:'🥄➡️🔥', text:tr('Kim loại dẫn nhiệt tốt: hơi nóng chạy rất nhanh dọc thìa. Nhựa và gỗ dẫn nhiệt kém, nên cán vẫn mát. Vì thế tay cầm xoong hay làm bằng nhựa hoặc gỗ.','Metal conducts heat well, so heat races along the spoon. Plastic and wood conduct poorly, so the handle stays cool. That is why pan handles are often plastic or wood.')},
    home:{id:'kh-spoon', ic:'🥄', title:tr('Thìa trong cốc nước ấm','Spoons in warm water'), items:[tr('1 thìa inox, 1 thìa nhựa','A steel spoon and a plastic spoon'), tr('1 cốc nước ấm (không sôi)','A cup of warm (not boiling) water')],
      steps:[tr('Bố mẹ rót nước ấm vào cốc.','A grown-up pours warm water.'), tr('Cắm hai thìa vào cốc.','Put both spoons in.'), tr('Chờ 1 phút rồi chạm nhẹ vào cán.','Wait a minute, then gently touch the handles.')],
      safe:tr('Chỉ dùng nước ấm, có người lớn ở cạnh. Không dùng nước sôi.','Warm water only, with a grown-up. Never boiling water.')}
  },
  wrap: {
    predict:{q:tr('Bọc khăn thì đá tan nhanh hơn hay chậm hơn?','With a towel round it, does the ice melt faster or slower?'), opts:[['⏩ '+tr('Nhanh hơn','Faster'),'fast'],['🐢 '+tr('Chậm hơn','Slower'),'slow'],['🤷 '+tr('Như nhau','The same'),'same']]},
    mount(board, api){
      const s = khBoard(board), B = [[150, false], [430, true]], ice = [];
      B.forEach(([x, w]) => { khSv('rect', {x:x-60, y:60, width:120, height:240, rx:30, class:'kh-bottle'}, s);
        const r = khSv('rect', {x:x-52, y:70, width:104, height:222, rx:24, class:'kh-ice'}, s); ice.push(r);
        if(w) khSv('rect', {x:x-66, y:120, width:132, height:150, rx:18, class:'kh-towel'}, s);
        const t = khSv('text', {x, y:330, class:'kh-lab'}, s); t.textContent = w ? tr('Bọc khăn','Wrapped') : tr('Để trần','Bare'); });
      const clock = khSv('text', {x:300, y:40, class:'kh-clock'}, s);
      const set = mins => { [false, true].forEach((w, i) => { const left = 1 - khMelt(mins, w), h = 222*left; ice[i].setAttribute('y', 70 + 222 - h); ice[i].setAttribute('height', Math.max(0, h)); });
        clock.textContent = '⏱️ '+mins+' '+tr('phút','min'); board.__kh = {mins, bare:khMelt(mins, false), wrapped:khMelt(mins, true)};
        if(mins >= 30 && !board.__said){ board.__said = true; khLine(board, tr('Chai để trần đã tan hết, chai bọc khăn vẫn còn đá!','The bare bottle has melted; the wrapped one still has ice!')); api.ready(); } };
      const sl = el('input', 'kh-slider'); sl.type = 'range'; sl.min = 0; sl.max = 80; sl.step = 5; sl.value = 0; sl.setAttribute('aria-label', tr('Tua thời gian','Time'));
      sl.oninput = () => set(+sl.value); board.appendChild(sl); set(0);
      khLine(board, tr('Kéo thanh thời gian để tua nhanh.','Drag the time bar to fast-forward.'));
      board.__khRun = () => { sl.value = 40; set(40); };
    },
    why:{pic:'🧣❄️', text:tr('Khăn không sinh ra nóng hay lạnh. Khăn giữ lớp không khí, làm hơi ấm bên ngoài khó vào chai, nên đá tan chậm. Áo ấm cũng vậy: áo không tự nóng, áo giữ hơi ấm của chính cơ thể bé.','A towel makes no heat or cold. It traps air, so warmth from outside gets in slowly and the ice melts slower. A coat works the same way: it does not heat you, it keeps your own body warmth in.')},
    home:{id:'kh-wrap', ic:'🧣', title:tr('Hai cốc đá','Two cups of ice'), items:[tr('2 cốc, vài viên đá','2 cups, some ice cubes'), tr('1 chiếc khăn','A towel')],
      steps:[tr('Cho đá vào hai cốc.','Put ice in both cups.'), tr('Bọc khăn quanh một cốc.','Wrap one cup in the towel.'), tr('Sau 20 phút, xem cốc nào còn nhiều đá hơn.','After 20 minutes, see which has more ice.')],
      safe:tr('Lau khô nước đá tan để không trơn ngã.','Wipe up melted water so nobody slips.')}
  }
});

/* ---------------- 🔊 ÂM THANH ĐI ĐÂU ---------------- */
const KH_SOUND_SCENES = [
  {id:'travel', ic:'🥁', vi:'Gõ trống', en:'Drum'},
  {id:'phone',  ic:'🥤', vi:'Điện thoại cốc giấy', en:'Cup phone'},
  {id:'string', ic:'🎸', vi:'Dây đàn', en:'Strings'}
];
const KH_SOUND_EXP = () => ({
  travel: {
    predict:{q:tr('Áp tai vào bàn gỗ, tiếng gõ nghe to hơn hay nhỏ hơn trong không khí?','Ear on a wooden table: is the knock louder or quieter than through air?'), opts:[['🔊 '+tr('To hơn','Louder'),'loud'],['🔉 '+tr('Nhỏ hơn','Quieter'),'quiet']]},
    mount(board, api){
      const s = khBoard(board), seen = new Set(); KhAudio.muteBtn(board);
      const drum = khSv('text', {x:110, y:210, class:'kh-big'}, s); drum.textContent = '🥁';
      const ear = khSv('text', {x:500, y:210, class:'kh-big'}, s); ear.textContent = '👂';
      const lane = khSv('rect', {x:160, y:150, width:290, height:90, rx:16, class:'kh-lane'}, s), waves = khSv('g', {}, s);
      const bar = khSv('rect', {x:470, y:260, width:60, height:0, class:'kh-loud'}, s);
      let med = 'air';
      const row = el('div', 'kh-meds'); Object.entries(KH_MEDIA).forEach(([k, m]) => { const b = el('button', 'kh-med'+(k===med ? ' on' : ''), `${m.ic} ${tr(m.vi, m.en)}`); b.dataset.k = k;
        b.onclick = e => { e.stopPropagation(); sfx.tap(); med = k; row.querySelectorAll('.kh-med').forEach(x => x.classList.toggle('on', x===b)); lane.setAttribute('class', 'kh-lane kh-'+k); }; row.appendChild(b); });
      board.appendChild(row);
      const hit = () => { const m = KH_MEDIA[med]; KhAudio.tone(120, 0.3*m.loud, 0.4, 'sine'); seen.add(med); waves.innerHTML = '';
        for(let i=0;i<3;i++){ const c = khSv('circle', {cx:160, cy:195, r:10, class:'kh-wave', style:`animation-delay:${i*0.18}s;opacity:${m.loud}`}, waves); }
        bar.setAttribute('height', 90*m.loud); bar.setAttribute('y', 260 - 90*m.loud);
        board.__kh = {med, loud:m.loud, seen:seen.size};
        khLine(board, tr(`Qua ${m.vi.toLowerCase()}: tiếng ${m.loud >= 1 ? 'to nhất' : m.loud >= 0.7 ? 'khá to' : 'nhỏ hơn'}.`, `Through ${m.en.toLowerCase()}: ${m.loud >= 1 ? 'loudest' : m.loud >= 0.7 ? 'quite loud' : 'quieter'}.`));
        if(seen.size >= 3) api.ready(); };
      const tap = api.btn('🥁 '+tr('Gõ trống','Hit the drum'), 'kh-hit'); tap.onclick = () => { sfx.tap(); hit(); };
      khLine(board, tr('Chọn đường đi của tiếng rồi gõ trống. Thử cả ba nhé!','Pick a path for the sound, then hit the drum. Try all three!'));
      board.__khRun = () => { for(const k of Object.keys(KH_MEDIA)){ row.querySelector(`[data-k="${k}"]`).click(); hit(); } };
      return KhAudio.watch();
    },
    why:{pic:'🥁〰️👂', text:tr('Âm thanh là sự rung. Rung truyền qua không khí, qua nước và qua vật rắn như gỗ. Trong gỗ và nước, các hạt sát nhau hơn nên tiếng đi tốt hơn.','Sound is vibration. It travels through air, water and solids like wood. In wood and water the particles are closer, so sound travels better.')},
    home:{id:'kh-table', ic:'🚪', title:tr('Nghe qua mặt bàn','Listen through a table'), items:[tr('1 cái bàn','A table')],
      steps:[tr('Bé áp một tai xuống mặt bàn.','Put one ear on the table.'), tr('Bố mẹ gõ nhẹ đầu bên kia.','A grown-up taps gently at the far end.'), tr('Rồi nghe lại khi ngẩng đầu lên.','Then listen again with your head up.')],
      safe:tr('Gõ thật nhẹ, không gõ gần tai.','Tap gently, never near the ear.')}
  },
  phone: {
    mount(board, api){
      const s = khBoard(board), tried = new Set(); KhAudio.muteBtn(board);
      const a = khSv('text', {x:90, y:200, class:'kh-big'}, s); a.textContent = '🥤'; const b = khSv('text', {x:510, y:200, class:'kh-big'}, s); b.textContent = '🥤';
      const str = khSv('path', {d:'M120 185 L480 185', class:'kh-string'}, s), bar = khSv('rect', {x:540, y:260, width:40, height:0, class:'kh-loud'}, s);
      let taut = true;
      const draw = () => { str.setAttribute('d', taut ? 'M120 185 L480 185' : 'M120 185 Q300 300 480 185'); };
      const sw = api.btn('', 'kh-taut'); const lab = () => sw.textContent = taut ? '〰️ '+tr('Làm dây chùng','Loosen the string') : '➖ '+tr('Kéo dây căng','Pull it tight');
      sw.onclick = () => { sfx.tap(); taut = !taut; draw(); lab(); }; lab();
      const talk = api.btn('🗣️ '+tr('Nói "A lô"','Say "Hello"'), 'kh-talk');
      talk.onclick = () => { sfx.tap(); const g = khPhoneGain(taut); KhAudio.tone(330, g, 0.5, 'triangle'); tried.add(taut ? 'taut' : 'slack');
        bar.setAttribute('height', 400*g); bar.setAttribute('y', 260 - 400*g); board.__kh = {taut, gain:g, tried:tried.size};
        khLine(board, taut ? tr('Dây căng: nghe rõ!','Tight string: clear!') : tr('Dây chùng: nghe rất nhỏ.','Loose string: very quiet.')); if(tried.size >= 2) api.ready(); };
      draw(); khLine(board, tr('Nói "A lô" khi dây căng, rồi khi dây chùng.','Say "Hello" with the string tight, then loose.'));
      board.__khRun = () => { talk.click(); sw.click(); talk.click(); };
      return KhAudio.watch();
    },
    ask:{q:tr('Dây căng hay dây chùng nghe rõ hơn?','Tight or loose string – which is clearer?'), opts:[['➖ '+tr('Dây căng','Tight'),'taut'],['〰️ '+tr('Dây chùng','Loose'),'slack']]},
    why:{pic:'🥤➖🥤', text:tr('Tiếng nói làm đáy cốc rung. Dây căng truyền rung sang cốc bên kia; dây chùng thì rung bị mất dọc đường.','Your voice makes the cup bottom vibrate. A tight string carries the vibration to the other cup; a loose string loses it on the way.')},
    home:{id:'kh-cup', ic:'🥤', title:tr('Điện thoại cốc giấy','Cup phone'), items:[tr('2 cốc giấy','2 paper cups'), tr('3 mét dây len hoặc dây cước','3 m of string')],
      steps:[tr('Bố mẹ đục lỗ nhỏ ở đáy cốc, xỏ dây và thắt nút.','A grown-up makes a small hole in each cup, threads the string and knots it.'), tr('Hai người đứng xa, kéo dây căng.','Stand apart and pull the string tight.'), tr('Một người nói nhỏ, người kia áp tai nghe.','One whispers, the other listens.')],
      safe:tr('Người lớn đục lỗ. Không quấn dây quanh cổ.','A grown-up makes the holes. Never put string round the neck.')}
  },
  string: {
    predict:{q:tr('Dây đàn ngắn kêu cao hay thấp?','Does a short string sound high or low?'), opts:[['🎵 '+tr('Cao','High'),'high'],['🎶 '+tr('Thấp','Low'),'low']]},
    mount(board, api){
      const s = khBoard(board), tried = new Set(); KhAudio.muteBtn(board);
      const lines = {}; KH_STRINGS.forEach(([k, vi, en, f], i) => { const len = [180, 300, 440][i], y = 90 + i*90;
        lines[k] = khSv('line', {x1:80, y1:y, x2:80+len, y2:y, class:'kh-str'}, s); const t = khSv('text', {x:80+len+20, y:y+8, class:'kh-lab kh-left'}, s); t.textContent = tr('Dây '+vi, en+' string'); });
      const row = el('div', 'kh-meds'); KH_STRINGS.forEach(([k, vi, en, f]) => { const b = el('button', 'kh-med', '🎸 '+tr(vi[0].toUpperCase()+vi.slice(1), en[0].toUpperCase()+en.slice(1))); b.dataset.k = k;
        b.onclick = e => { e.stopPropagation(); sfx.tap(); KhAudio.tone(f, 0.18, 0.9); tried.add(k); lines[k].classList.remove('pl'); void lines[k].getBBox; lines[k].classList.add('pl');
          board.__kh = {last:k, freq:f, tried:tried.size}; khLine(board, tr(`Dây ${vi}: ${f > 500 ? 'âm cao' : f < 350 ? 'âm thấp' : 'âm vừa'}.`, `${en} string: ${f > 500 ? 'high' : f < 350 ? 'low' : 'middle'} note.`)); if(tried.size >= 3) api.ready(); };
        row.appendChild(b); });
      board.appendChild(row); khLine(board, tr('Gảy từng dây và nghe.','Pluck each string and listen.'));
      board.__khRun = () => row.querySelectorAll('.kh-med').forEach(b => b.click());
      return KhAudio.watch();
    },
    why:{pic:'🎸', text:tr('Dây ngắn rung nhanh nên âm cao; dây dài rung chậm nên âm thấp.','A short string vibrates fast, so the note is high; a long string vibrates slowly, so it is low.')},
    home:{id:'kh-rubber', ic:'🎸', title:tr('Đàn dây chun','Rubber-band guitar'), items:[tr('1 hộp nhỏ','A small box'), tr('3 sợi dây chun','3 rubber bands')],
      steps:[tr('Căng ba sợi chun quanh hộp.','Stretch three bands round the box.'), tr('Gảy từng sợi.','Pluck each one.'), tr('Bấm ngắn sợi chun lại rồi gảy: âm cao hơn!','Press to shorten a band and pluck: higher!')],
      safe:tr('Không kéo chun về phía mặt.','Never pull a band towards the face.')}
  }
});

function khStart(stage, key, scenes, EXP, doneLine){
  return Mini.run(stage, key, scenes, ctx => {
    const sc = ctx.sc, s0 = session, alive = () => session === s0 && stage.isConnected;
    const root = el('div', 'mg lb-game kh-game'), wrap = el('div', 'mg-wrap'), board = el('div', 'mg-board lb-board kh-board'), tray = el('div', 'mg-tray lb-tray');
    root.append(Mini.head(ctx, `${sc.ic} ${tr(sc.vi, sc.en)}`), wrap, tray); wrap.appendChild(board); stage.appendChild(root);
    ctx.off.push(Mini.fit(wrap, board, KH_W/KH_H));
    stage.__labAuto = async () => { if(board.__khRun) board.__khRun(); await mwait(50); }; stage.__khBoard = () => board;
    (async () => { await mwait(300); if(!alive()) return;
      await labRun(ctx, {stage, board, tray, alive}, EXP()[sc.id]); if(!alive()) return;
      tray.innerHTML = ''; stage.__step = null; ctx.done(doneLine); })();
    stage.__auto = async () => { for(let g=0; g<40 && !stage.querySelector('.mg-done'); g++){ if(stage.__step){ const f = stage.__step; stage.__step = null; await f(); } await mwait(200); } };
  });
}
GAMES.heat  = {ic:'🥄', vi:'Nóng lan thế nào', en:'How heat moves', bg:'#ef6c00', start:s => khStart(s, 'heat', KH_HEAT_SCENES, KH_HEAT_EXP, tr('Bé biết hơi nóng đi thế nào rồi!','You know how heat moves!')), mascot:false};
GAMES.sound = {ic:'🔊', vi:'Âm thanh đi đâu', en:'Where sound goes', bg:'#5e35b1', start:s => khStart(s, 'sound', KH_SOUND_SCENES, KH_SOUND_EXP, tr('Bé biết âm thanh đi thế nào rồi!','You know how sound travels!')), mascot:false};
