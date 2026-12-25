'use strict';
/* =========================================================
   🏺 CÙNG ĐỔ ĐẦY HŨ (bản 292, CN2 – docs/superpowers/plans/2026-12-21-cn-choi-cung.md) – cửa Trò chơi, tiền tố CSS tg-
   Hai người một iPad, hợp tác: chia đôi màn, mỗi nửa ra câu theo LỚP của hồ sơ đó (Toán, Tiếng Việt, Khoa học); người lớn nhận câu đố vui.
   Câu đúng ở nửa nào cũng thả hạt vào MỘT hũ chung. Không điểm riêng, không ai thắng ai thua, không đồng hồ, giọng chỉ đọc khi chạm 🔊.
   Hai bé chạm cùng lúc: mỗi ô nghe pointerdown riêng (sự kiện click của ngón thứ hai không có trên iOS).
   Kết quả học ghi vào hồ sơ từng bé (Together.as đổi hồ sơ trong lúc ghi, chạy đồng bộ rồi trả lại ngay).
   Lưu: khoá 'together' theo bé {last, seeds, jars, flip}. Lời và câu đố: CHỜ DUYỆT.
   ========================================================= */
const TG_N = 12;
const TG_ADULT = {id:'adult', av:'👨', adult:true};
const TG_BANKS = () => ({math:MATH, viet:VIET, science:SCI});
const TG_RIDDLES = [
  ['Cái gì càng lau thì càng ướt?|What gets wetter the more it dries?', 'Cái khăn|A towel', ['Cái bát|A bowl','Cái ghế|A chair','Quyển sách|A book']],
  ['Cái gì càng lấy đi thì càng to ra?|What gets bigger the more you take away?', 'Cái hố|A hole', ['Hòn đá|A stone','Cái bánh|A cake','Quả bóng|A ball']],
  ['Cái gì của mình mà người khác dùng nhiều hơn mình?|What is yours but others use it more?', 'Cái tên|Your name', ['Đôi giày|Your shoes','Cái răng|Your teeth','Cái gối|Your pillow']],
  ['Cái gì có răng mà không cắn?|What has teeth but cannot bite?', 'Cái lược|A comb', ['Con mèo|A cat','Cái thìa|A spoon','Con cá|A fish']],
  ['Cái gì có cổ mà không có đầu?|What has a neck but no head?', 'Cái chai|A bottle', ['Con vịt|A duck','Cái bàn|A table','Con hươu|A deer']],
  ['Cái gì có kim mà không khâu được?|What has hands but cannot clap?', 'Đồng hồ|A clock', ['Cái áo|A shirt','Cái kéo|Scissors','Cuộn chỉ|A thread']],
  ['1 kg bông và 1 kg sắt, bên nào nặng hơn?|1 kg of cotton or 1 kg of iron: which is heavier?', 'Bằng nhau|The same', ['Bông|Cotton','Sắt|Iron','Không biết|Not sure']],
  ['Tháng nào có ngày 28?|Which months have a 28th day?', 'Tháng nào cũng có|All of them', ['Tháng 2|February','Tháng 4|April','Tháng 12|December']],
  ['Cái gì phải đập vỡ rồi mới ăn được?|What must be broken before you eat it?', 'Quả trứng|An egg', ['Quả chuối|A banana','Cái kẹo|A sweet','Hạt cơm|Rice']],
  ['Cái gì chỉ đi lên, không bao giờ đi xuống?|What goes up but never comes down?', 'Tuổi|Your age', ['Thang máy|A lift','Quả bóng|A ball','Con diều|A kite']],
  ['Cái gì đi khắp nơi mà vẫn nằm ở một góc?|What travels everywhere but stays in a corner?', 'Con tem|A stamp', ['Chiếc xe|A car','Con chim|A bird','Đám mây|A cloud']],
  ['Buổi sáng đi trước, buổi chiều đi sau, trời tối thì biến mất. Là gì?|It follows you in the sun and hides in the dark. What is it?', 'Cái bóng|Your shadow', ['Ông trăng|The moon','Con chó|A dog','Cơn gió|The wind']]
];
const Together = {
  data(){ const d=store.get('together', null); return d && typeof d==='object' && !Array.isArray(d) ? d : {}; },
  save(o){ store.set('together', Object.assign(this.data(), o)); },
  jars(){ return +this.data().jars||0; },
  /* chạy fn như đang ở hồ sơ p (đồng bộ, luôn trả lại hồ sơ đang mở) */
  as(p, game, fn){ const k=KID, lv=settings.level, g=currentGame; KID=p.id; settings.level=p.level||'mn'; currentGame=game; try{ return fn(); } finally{ KID=k; settings.level=lv; currentGame=g; } },
  people(){ return kidList().map(k=>({id:k.id, av:k.av, name:k.name, level:String(k.id===KID ? settings.level : k.level||'mn')})).concat([Object.assign({name:tr('Người lớn','Grown-up')}, TG_ADULT)]); },
  /* một câu ngắn, chỉ có chữ, theo lớp của p; hist: các câu vừa hỏi */
  make(p, hist){
    if(p.adult){ let L=TG_RIDDLES.filter(r=>!hist.includes(r[0])); if(!L.length) L=TG_RIDDLES; const r=pick(L); hist.push(r[0]); if(hist.length>8) hist.shift(); return {q:T(r[0]), a:T(r[1]), opts:shuffle([r[1], ...r[2]].map(T)), alts:[]}; }
    const B=TG_BANKS(), on=Object.keys(B).filter(g=>settings.enabled[g]!==false && B[g][p.level]), games=on.length ? on : ['math'];
    for(let i=0;i<300;i++){ const g=games[(hist.length+i)%games.length], it=this.as(p, g, ()=>{ try{ let q=pick(B[g][p.level])(); if(g==='math') q=mathFmtQ(q); if(!q || q.fmt || q.a==null || !Array.isArray(q.opts)) return null;
        const nf=x=>String(x).normalize('NFC'); q.topic=T(q.topic); q.a=nf(q.a); q.opts=[...new Set(q.opts.map(nf))]; if(q.opts.length<2) return null; return {q:q.q, a:q.a, opts:pickOpts4(q).map(String), alts:(q.alts||[]).map(String), src:q, topic:q.topic, game:g, grade:p.level, key:plain(q.q)}; }catch(e){ return null; } });
      if(!it || !it.opts.includes(it.a) || new Set(it.opts).size!==it.opts.length || hist.includes(it.key)) continue;
      if(/<(svg|img|canvas|div|table|button)/i.test(it.q+it.opts.join('')) || it.key.length<4 || it.key.length>70 || it.opts.some(x=>plain(x).length>16) || /nghe|listen|🔊/i.test(it.key)) continue;
      hist.push(it.key); if(hist.length>8) hist.shift(); return it; }
    return {q:'1 + 1 = ?', a:'2', opts:['1','2','3'], alts:[], src:{q:'1 + 1 = ?', a:'2', opts:['1','2','3'], topic:''}, topic:'', game:'math', grade:p.level, key:'1 + 1 = ?'}; },
  /* ghi kết quả vào hồ sơ của bé p: thống kê, sổ ôn, sổ phép tính – như khi bé chơi một mình */
  note(p, it, ok, first){
    if(p.adult) return; const mine=p.id===KID, id=it.game+':'+it.grade, lab=`${it.grade==='mn' ? tr('Mầm non','Preschool') : tr('Lớp ','Grade ')+it.grade} · ${it.topic}: ${it.key.slice(0,60)}`;
    this.as(p, it.game, ()=>{ const S=mine ? stats : Object.assign({days:{}, bonus:{}, games:{}, known:{}}, store.get('stats', {})); trackIn(S, it.game, ok, it.key, lab, ''); if(mine) saveStats(); else store.set('stats', S);
      if(first){ if(ok) Review.hit(id, it.key, it.topic); else Review.miss(id, it.key, it.src, it.topic); if(it.src.fact && typeof Facts==='object') Facts.note(it.src.fact[0], it.src.fact[1], it.src.fact[2], ok, 0); } }); },
  /* đầy hũ: mỗi bé (không tính người lớn) thêm một hũ để mở món trang trí trong Nhà của bé */
  filled(P){ P.filter(p=>!p.adult).forEach(p=>this.as(p, currentGame, ()=>this.save({jars:this.jars()+1}))); this.save({seeds:0}); }
};
function tgJar(n){ const at=i=>{ const r=Math.floor(i/4), c=i%4; return [24+c*16.5+(r%2 ? 3 : 0), 104-r*19]; };
  return `<svg viewBox="0 0 100 124" aria-hidden="true"><rect x="22" y="4" width="56" height="13" rx="5" fill="#c98f5a"/><path d="M27 17h46v8q15 6 15 20v62q0 12-12 12H24q-12 0-12-12V45q0-14 15-20Z" fill="#eaf6fb" fill-opacity=".85" stroke="#7c93a6" stroke-width="4"/>${Array.from({length:n}, (_, i)=>{ const [x, y]=at(i); return `<ellipse class="tg-seed" cx="${x}" cy="${y}" rx="7.8" ry="8" fill="${['#f4a259','#8cb369','#5b9bd5','#e56b8a'][i%4]}"/>`; }).join('')}</svg>`; }
function startTogether(stage){
  const s0=session, alive=()=>session===s0 && stage.isConnected, root=el('div','tg'); stage.appendChild(root); let off=()=>{};
  const people=Together.people(), who=p=>p.name || tr('Bé','Kid');
  function setup(){
    off(); root.className='tg tg-setup'; root.innerHTML=''; const last=(Together.data().last||[]).filter(id=>people.some(p=>p.id===id)); const other=people.find(p=>p.id!==KID); let sel=last.length===2 && last.includes(KID) ? last.slice() : [KID, other.id];
    const row=el('div','tg-people'), go=el('button','btn tg-go','▶️ '+tr('Cùng chơi','Play together')); root.append(el('div','tg-t', '🏺 '+tr('Hai người nào cùng đổ đầy hũ?','Which two will fill the jar?')), row, go);
    const paint=()=>{ [...row.children].forEach(b=>{ const on=sel.includes(b.dataset.id); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); go.disabled=sel.length!==2; };
    people.forEach(p=>{ const b=el('button','tg-p', `<span class="tg-av">${p.av}</span><span class="tg-nm"></span>`); b.querySelector('.tg-nm').textContent=who(p); b.dataset.id=p.id; b.onclick=()=>{ sfx.tap(); if(sel.includes(p.id)) sel=sel.filter(x=>x!==p.id); else { sel.push(p.id); if(sel.length>2) sel.shift(); } paint(); }; row.appendChild(b); });
    go.onclick=()=>{ sfx.boing(); const same=last.length===2 && last.every(x=>sel.includes(x)); Together.save({last:sel, seeds:same ? Together.data().seeds||0 : 0}); play(sel.map(id=>people.find(p=>p.id===id))); }; paint(); say(tr('Hai người nào cùng chơi nhỉ?','Which two are playing?')); }
  function play(P){
    root.className='tg tg-play'; root.innerHTML=''; let seeds=Math.min(TG_N-1, +Together.data().seeds||0), flip=!!Together.data().flip, full=false; const mid=el('div','tg-mid'), jar=el('div','tg-jar'), fb=el('button','tg-flip','⟳'); fb.setAttribute('aria-label', tr('Xoay nửa bên kia cho người ngồi đối diện','Turn the other half around'));
    mid.append(jar, fb); const drawJar=()=>{ jar.innerHTML=tgJar(seeds); jar.setAttribute('aria-label', tr('Hũ chung','Our jar')); jar.dataset.n=seeds; };
    const H=[1,0].map(i=>half(P[i], i)); root.append(H[0].n, mid, H[1].n); drawJar();   // người thứ hai ở nửa trên (hoặc bên trái)
    const lay=()=>{ const r=stage.getBoundingClientRect(); root.classList.toggle('tg-lr', r.width>r.height && !(flip && r.height>=560)); root.classList.toggle('tg-turn', flip); root.classList.toggle('tg-wide', r.width>r.height && flip && r.height>=560); fb.setAttribute('aria-pressed', String(flip)); };
    fb.onclick=()=>{ sfx.tap(); flip=!flip; Together.save({flip}); lay(); }; window.addEventListener('resize', lay); off=()=>window.removeEventListener('resize', lay); lay();
    function drop(){ if(full) return; seeds++; Together.save({seeds}); drawJar(); jar.classList.remove('tg-pop'); void jar.offsetWidth; jar.classList.add('tg-pop'); if(seeds>=TG_N){ full=true; later(done, 700); } }
    function half(p, i){
      const n=el('div','tg-h tg-h'+i), head=el('div','tg-head', `<span class="tg-av">${p.av}</span><span class="tg-nm"></span>`), q=el('div','tg-q'), o=el('div','tg-o'), rd=el('button','tg-say','🔊'), tip=el('div','tg-tip'); head.querySelector('.tg-nm').textContent=who(p); rd.setAttribute('aria-label', tr('Đọc câu hỏi','Read the question')); head.appendChild(rd); n.append(head, q, tip, o); const hist=[], h={n, p, it:null, busy:false};
      rd.onclick=()=>say(plain(h.it.q));
      h.next=()=>{ if(!alive() || full) return; const it=h.it=Together.make(p, hist); let miss=0; const t0=Date.now(); h.busy=false; q.innerHTML=''; q.appendChild(el('div','tg-qt', it.q)); q.classList.toggle('long', plain(it.q).length>34); tip.textContent=''; o.innerHTML='';
        const right=x=>x===it.a || it.alts.includes(x);
        it.opts.forEach(x=>{ const b=el('button','tg-b', x); b.__ok=right(x); let at=0;
          const hit=()=>{ if(h.busy || full || b.disabled || Date.now()-t0<300 || h.it!==it) return; at=Date.now();
            if(b.__ok){ h.busy=true; b.classList.add('ok'); sfx.pop(); tip.textContent='✓'; Together.note(p, it, true, !miss); drop(); later(()=>h.next(), 900); }
            else { miss++; b.disabled=true; b.classList.add('no'); sfx.tap(); if(miss===1) Together.note(p, it, false, true); tip.textContent=tr('Mình thử ô khác nhé!','Try another one!'); const left=[...o.children].filter(z=>!z.disabled); if(miss>=2 || left.length<2) left.filter(z=>z.__ok).forEach(z=>z.classList.add('glow')); } };
          b.addEventListener('pointerdown', e=>{ e.preventDefault(); hit(); }); b.addEventListener('click', ()=>{ if(Date.now()-at>700) hit(); }); o.appendChild(b); }); };
      h.next(); return h; }
    function done(){
      if(!alive()) return; off(); Together.filled(P); const j=Together.jars(), gift=j===1 ? ['🏺','đèn hũ hạt','a seed-jar lamp'] : j===2 ? ['🌻','chậu hoa hướng dương','a sunflower pot'] : null; root.className='tg tg-setup tg-done'; root.innerHTML=''; const J=el('div','tg-jar', tgJar(TG_N)), go=el('button','btn tg-go','▶️ '+tr('Hũ mới','New jar')), hm=el('button','btn tg-home','🏠 '+tr('Về nhà','Home'));
      root.append(J, el('div','tg-t', tr('Cùng nhau đổ đầy hũ rồi!','We filled the jar together!'))); if(gift) root.append(el('div','tg-gift', `${gift[0]} ${tr('Nhà của bé có thêm '+gift[1], 'New in your room: '+gift[2])}`)); const r=el('div','tg-row'); r.append(go, hm); root.append(r); sfx.good(); if(typeof Metrics!=='undefined') Metrics.mark();
      say([tr('Cùng nhau đổ đầy hũ rồi!','We filled the jar together!')].concat(gift ? [tr('Nhà của bé có thêm '+gift[1]+'.', 'New in your room: '+gift[2]+'.')] : [])); let gone=false; const nx=()=>{ if(gone || !alive()) return; gone=true; play(P); }; go.onclick=()=>{ sfx.tap(); nx(); }; hm.onclick=()=>{ gone=true; goHome(); }; later(nx, gift ? 4500 : 2500); }
    stage.__tg={P, H, seeds:()=>seeds, setSeeds:n=>{ seeds=n; drawJar(); }};
  }
  setup(); stage.__tgPlay=ids=>play(ids.map(id=>people.find(p=>p.id===id))); return ()=>off();
}
GAMES.together = {ic:'🏺', vi:'Cùng đổ đầy hũ', en:'Fill the Jar Together', bg:'#6fa8a0', start:startTogether, mascot:false};
