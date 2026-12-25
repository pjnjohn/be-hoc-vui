'use strict';
/* =========================================================
   🥁 BAN NHẠC TIẾT TẤU (cửa Đóng vai, bản 122) – bạn thú trong ban nhạc chơi một câu tiết tấu, bé nghe và chơi theo.
   - Mầm non ('count'): bạn thú gõ 2–4 tiếng, bé chạm trống gõ lại đúng số tiếng (mỗi tiếng hiện một chấm).
   - Lớp 1–2 ('hear'): nghe câu 4 phách (ta = nốt đen, ti-ti = hai nốt móc đơn, lớp 2 có dấu lặng), chọn thẻ tiết tấu đúng.
   - Lớp 3–5 ('fill'): ô nhịp 4/4 (lớp 5 thêm 3/4, 2/4) còn trống một chỗ, chọn nốt có độ dài vừa đủ số phách
     (nốt tròn 4, trắng chấm dôi 3, trắng 2, đen 1, móc đơn ½); điền xong ban nhạc chơi cả ô nhịp.
   - Lớp 6+ ('frac'): độ dài nốt là phân số (đen = 1/4, móc đơn = 1/8…), ô nhịp 3/4, 6/8, 4/4: 1/4 + 1/8 + ? = 3/4.
   - Nốt nhạc vẽ bằng SVG (iPad cũ không có font nốt nhạc). Âm thanh tạo bằng Web Audio. Sai không phạt, sai 2 lần bàn tay chỉ.
   - Mỗi ban nhạc 4 câu; chơi tự do theo Mini.run, lưu chỗ làm dở.
   ========================================================= */
const BN_BANDS = [
  {id:'jungle', ic:'🐵', vi:'Ban nhạc rừng xanh', en:'Jungle band', who:['🐵','bạn khỉ','Monkey'], inst:'🥁', f:110, type:'triangle'},
  {id:'farm', ic:'🐔', vi:'Ban nhạc nông trại', en:'Farm band', who:['🐔','bạn gà','Hen'], inst:'🎺', f:523, type:'triangle', h:[2,.3]},
  {id:'sea', ic:'🐙', vi:'Ban nhạc biển xanh', en:'Sea band', who:['🐙','bạn bạch tuộc','Octopus'], inst:'🎸', f:330, type:'triangle'},
  {id:'snow', ic:'🐧', vi:'Ban nhạc xứ tuyết', en:'Snow band', who:['🐧','bạn cánh cụt','Penguin'], inst:'🎷', f:392, type:'sine', h:[3,.15]},
  {id:'city', ic:'🐱', vi:'Ban nhạc thành phố', en:'City band', who:['🐱','bạn mèo','Cat'], inst:'🎻', f:440, type:'sine'}
];
const BN_N = 4;
// độ dài tính bằng móc đơn (1 = ♪); ee = hai móc đơn nối (ti-ti)
const BN_NOTE = {
  w:{d:8, vi:'nốt tròn', en:'whole note'}, hd:{d:6, vi:'nốt trắng chấm dôi', en:'dotted half note'}, h:{d:4, vi:'nốt trắng', en:'half note'},
  qd:{d:3, vi:'nốt đen chấm dôi', en:'dotted quarter note'}, q:{d:2, vi:'nốt đen', en:'quarter note'}, ee:{d:2, vi:'hai nốt móc đơn', en:'two eighth notes'},
  e:{d:1, vi:'nốt móc đơn', en:'eighth note'}, r:{d:2, vi:'dấu lặng đen', en:'quarter rest'}
};
const bnMode = lv => lv===0 ? 'count' : lv<=2 ? 'hear' : lv<=5 ? 'fill' : 'frac';
function bnSVG(k){
  const head=(x,fill)=>`<ellipse cx="${x}" cy="48" rx="8" ry="6" transform="rotate(-20 ${x} 48)" fill="${fill?'#37474f':'#fff'}" stroke="#37474f" stroke-width="3"/>`;
  const stem=x=>`<line x1="${x+7}" y1="47" x2="${x+7}" y2="8" stroke="#37474f" stroke-width="3"/>`;
  const dot=x=>`<circle cx="${x}" cy="46" r="3.4" fill="#37474f"/>`;
  if(k==='ee') return `<svg viewBox="0 0 64 60" class="bn-svg wide">${head(14,1)}${stem(14)}${head(44,1)}${stem(44)}<rect x="19.5" y="6" width="33" height="7" fill="#37474f"/></svg>`;
  if(k==='r') return `<svg viewBox="0 0 40 60" class="bn-svg"><path d="M16 8 L26 20 L17 31 L27 43 C18 39 13 45 21 54 C8 47 12 36 21 38 L13 28 L22 18 Z" fill="#37474f"/></svg>`;
  if(k==='w') return `<svg viewBox="0 0 40 60" class="bn-svg"><ellipse cx="20" cy="46" rx="11" ry="7.5" fill="#fff" stroke="#37474f" stroke-width="4"/></svg>`;
  const filled = k==='q' || k==='qd' || k==='e', W = k==='hd' || k==='qd' ? 48 : 40;
  const flag = k==='e' ? `<path d="M21 8 C24 18 35 20 30 34 C31 24 26 20 21 18 Z" fill="#37474f"/>` : '';
  return `<svg viewBox="0 0 ${W} 60" class="bn-svg">${head(14,filled)}${stem(14)}${flag}${k==='hd'||k==='qd' ? dot(32) : ''}</svg>`;
}
const bnGcd=(a,b)=>b ? bnGcd(b, a%b) : a;
const bnFrac = d8 => { const g=bnGcd(d8,8); return `${d8/g}/${8/g}`; };      // độ dài theo phần của nốt tròn
const bnBeats = d => d%2 ? (LANG==='en' ? `${(d/2)}` : String(d/2).replace('.', ',')) : String(d/2);   // số phách (đen = 1 phách)
// tách tổng thành dãy nốt lấy từ kho
function bnFill(total, pool){
  for(let t=0;t<200;t++){ const seq=[]; let s=0; while(s<total){ const opts=pool.filter(k=>BN_NOTE[k].d<=total-s); if(!opts.length) break; const k=pick(opts); seq.push(k); s+=BN_NOTE[k].d; }
    if(s===total && seq.length>=2) return seq; }
  return Array(total/2).fill('q');
}
function bnTask(lv){
  const m=bnMode(lv);
  if(m==='count') return {m, n:randInt(2,4)};
  if(m==='hear'){ const pool = lv===1 ? ['q','ee'] : ['q','ee','r'];
    const mk=()=>Array.from({length:4}, ()=>pick(pool)); const seq=mk(); if(seq.every(x=>x==='r')) seq[0]='q'; const opts=[seq.join()];
    for(let t=0;t<100 && opts.length<3;t++){ const o=mk().join(); if(!opts.includes(o) && !o.split(',').every(x=>x==='r')) opts.push(o); }
    return {m, seq, cards:shuffle(opts)}; }
  let sig, pool;
  if(m==='fill'){ sig = lv<=4 ? '4/4' : pick(['4/4','3/4','2/4']); pool = lv===3 ? ['q','ee','h'] : lv===4 ? ['q','ee','h','hd','r'] : ['q','ee','h','hd','r','e','qd']; }
  else { sig = pick(['3/4','6/8','4/4','2/4']); pool=['q','e','h','hd','qd','ee']; }
  const total = sig==='6/8' ? 6 : 2*(+sig[0]);
  let seq=bnFill(total, pool), gi=randInt(0, seq.length-1);
  if(m==='fill' && lv===3 && BN_NOTE[seq[gi]].d===2 && seq[gi]!=='q') seq[gi]='q';
  const want=seq[gi], wd=BN_NOTE[want].d;
  const kinds=['w','hd','h','qd','q','e'].filter(k=>BN_NOTE[k].d!==wd && (m==='frac' || lv>=4 || ['w','h','q'].includes(k)) && (lv>=5 || !['qd','e'].includes(k)));
  const opts=shuffle([want==='ee' || want==='r' ? want : want].concat(shuffle(kinds).slice(0,2)));
  return {m, sig, total, seq, gi, want, opts};
}
function startBand(stage){
  return Mini.run(stage, 'band', BN_BANDS, ctx=>{
    const st=ctx.sc, lv=Mini.lv('band'), mode=bnMode(lv);
    const root=el('div','mg bn'), wrap=el('div','mg-wrap'), board=el('div',`mg-board bn-board bn-${st.id}`);
    root.append(Mini.head(ctx, `${st.ic} ${tr(st.vi, st.en)}`), wrap); wrap.appendChild(board); stage.appendChild(root);
    ctx.off.push(Mini.fitStretch(wrap, board));   // bố cục 2026-12-14: bảng giãn theo màn
    const prog=ctx.prog||{};
    let tasks=prog.tasks || Array.from({length:BN_N}, ()=>bnTask(lv)), k=Math.max(0,(prog.step||1)-1);
    const save=()=>ctx.save({step:k+1, tasks});
    const scene=el('div','bn-scene'), player=el('div','bn-player', `<span class="bn-who">${st.who[0]}</span><span class="bn-inst">${st.inst}</span>`);
    const replay=el('button','bn-replay','🔊'), dots=el('div','bn-dots');
    scene.append(player, dots, replay);
    const side=el('div','bn-side'), queue=el('div','bn-queue'), card=el('div','bn-card'), area=el('div','bn-area'), msg=el('div','bn-msg');
    side.append(queue, card, area, msg); board.append(scene, side);
    let T, miss=0, busy=false, playing=false, taps=0, tapTimer=null, playGen=0;
    const who=()=>tr(st.who[1], st.who[2]);
    const hit=(when, me)=>{ if(st.id==='jungle'){ tone(me?150:120, .14, 'triangle', when, .4, true); tone(60, .18, 'sine', when, .35, true); }
      else { const f=st.f*(me?1.25:1), v=st.type==='sine' ? .3 : .24; tone(f, .16, st.type, when, v, true); if(st.h) tone(f*st.h[0], .16, 'sine', when, v*st.h[1], true); } };
    // phát một dãy nhịp (giây), nhún bạn thú theo từng tiếng
    function playHits(times, done){
      const gen=++playGen; playing=true; times.forEach(t=>{ hit(t); later(()=>{ if(gen===playGen) animateOnce(player,'bn-bop'); }, t*1000); });
      const end=(times.length ? times[times.length-1] : 0)+0.5; later(()=>{ if(gen!==playGen) return; playing=false; if(done) done(); }, end*1000);
    }
    const seqTimes=(seq, beat)=>{ const out=[]; let t=0.2; for(const k of seq){ const d=BN_NOTE[k].d;
      if(k==='ee'){ out.push(t, t+beat/2); } else if(k!=='r') out.push(t); t+=d*beat/2; } return out; };
    function playTask(done){
      if(T.m==='count') return playHits(Array.from({length:T.n}, (_,i)=>0.3+i*0.6), done);
      const seq = T.m==='hear' ? T.seq : T.seq.map((k,i)=> i===T.gi && !T.filled ? 'r' : k);
      playHits(seqTimes(seq, T.m==='hear' ? 0.6 : 0.5), done);
    }
    function start(){
      T=tasks[k]; miss=0; busy=false; taps=0; Hand.clear(); msg.textContent=''; area.innerHTML=''; area.classList.remove('row'); dots.innerHTML=''; T.filled=false;
      queue.innerHTML=''; tasks.forEach((_,i)=>queue.appendChild(el('span', i<k?'done':i===k?'cur':'', i<k?'✅':'🎵')));
      if(T.m==='count') return startCount();
      if(T.m==='hear') return startHear();
      return startFill();
    }
    // --- mầm non: nghe rồi gõ lại
    function startCount(){
      card.innerHTML=`<div class="bn-ask">${tr(`${st.who[1][0].toUpperCase()+st.who[1].slice(1)} gõ mấy tiếng? Bé gõ lại nhé!`, `Listen to ${st.who[2]}, then play it back!`)}</div>`;
      const drum=el('button','bn-drum','🥁'); drum.onclick=()=>tapDrum(); area.appendChild(drum);
      playing=true; say(LANG==='en' ? ['Listen!'] : ['Bé nghe nhé!']); later(()=>playTask(()=>say(LANG==='en' ? 'Your turn!' : 'Đến lượt bé!')), 900);
    }
    function tapDrum(){
      if(busy || playing){ hit(0, true); animateOnce(area.querySelector('.bn-drum'),'bn-bop'); return; }   // MK1: gõ cùng bạn cho vui, không tính vào câu trả lời
      Hand.clear(); taps++; hit(0, true); const d=area.querySelector('.bn-drum'); animateOnce(d,'bn-bop');
      dots.appendChild(el('span','bn-dot')); clearTimeout(tapTimer); tapTimer=setTimeout(judgeCount, 1400);
    }
    ctx.off.push(()=>clearTimeout(tapTimer));
    function judgeCount(){
      if(busy) return;
      if(taps===T.n){ msg.textContent=tr(`${T.n} tiếng! Giống hệt!`, `${T.n} beats! Just the same!`); say(LANG==='en' ? [`${T.n}! Just the same!`] : [`${num(T.n)||T.n} tiếng, giống hệt ${who()}!`]); next(); return; }
      miss++; sfx.tap(); const had=taps; taps=0; playing=true;
      say(LANG==='en' ? [`${st.who[2]} played ${T.n}, you played ${had}. Listen again!`] : [`${who()} gõ ${num(T.n)||T.n} tiếng, bé gõ ${num(had)||had} tiếng. Nghe lại nhé!`]);
      later(()=>{ dots.innerHTML=''; if(miss>=2) for(let i=0;i<T.n;i++) dots.appendChild(el('span','bn-dot ghost')); playTask(); }, 2600);
    }
    // --- lớp 1–2: nghe rồi chọn thẻ
    const rowHTML=seq=>seq.map(k=>`<span class="bn-n">${bnSVG(k)}<small>${k==='q'?'ta':k==='ee'?'ti-ti':'—'}</small></span>`).join('');
    function startHear(){
      card.innerHTML=`<div class="bn-ask">${tr('Bạn ấy chơi thẻ nào?','Which card did they play?')}</div>`;
      T.cards.forEach(c=>{ const b=el('button','bn-cardopt', rowHTML(c.split(','))); b.dataset.v=c; b.onclick=()=>pickCard(c, b); area.appendChild(b); });
      say(LANG==='en' ? ['Listen to the rhythm!'] : ['Bé nghe tiết tấu nhé!']); later(()=>playTask(), 900);
    }
    function pickCard(c, b){
      if(busy) return; const want=T.seq.join();
      if(c===want){ b.classList.add('right'); Hand.clear(); msg.textContent=T.seq.map(k=>k==='q'?'ta':k==='ee'?'ti-ti':(LANG==='en'?'rest':'nghỉ')).join(' · ');
        say(msg.textContent); playTask(); next(); return; }
      miss++; sfx.tap(); animateOnce(b,'mg-no'); say(tr('Bé nghe lại nhé: ta là một tiếng dài, ti-ti là hai tiếng nhanh.','Listen again: ta is one beat, ti-ti is two quick sounds.')); later(()=>playTask(), 2200);
      if(miss>=2){ const ok=area.querySelector(`.bn-cardopt[data-v="${want}"]`); ok.classList.add('fe-hint'); Hand.tap(ok, {ms:2000}); }
    }
    // --- lớp 3+: điền nốt cho đủ ô nhịp
    function drawMeasure(){
      const frac = T.m==='frac';
      const notes=T.seq.map((k,i)=>{ const gap = i===T.gi && !T.filled; const d=BN_NOTE[k].d;
        return `<span class="bn-n${gap?' gap':''}${i===T.gi && T.filled?' got':''}" style="flex-grow:${d}">${gap ? '<b>?</b>' : bnSVG(k)}<small>${gap ? '&nbsp;' : frac ? bnFrac(d) : bnBeats(d)}</small></span>`; }).join('');
      const [a,b]=T.sig.split('/');
      return `<div class="bn-measure"><span class="bn-sig"><b>${a}</b><b>${b}</b></span>${notes}<span class="bn-bar"></span></div>`;
    }
    function startFill(){
      const frac=T.m==='frac', [a,b]=T.sig.split('/');
      const need = frac ? tr(`Ô nhịp ${T.sig}: các nốt cộng lại bằng ${T.sig}`, `${T.sig} bar: the notes add up to ${T.sig}`) : tr(`Ô nhịp ${T.sig}: mỗi ô đủ ${a} phách`, `${T.sig} bar: ${a} beats in each bar`);
      card.innerHTML=`<div class="bn-ask">${need}</div>${drawMeasure()}`; area.classList.add('row');
      T.opts.forEach(o=>{ const d=BN_NOTE[o].d, b2=el('button','bn-opt', `${bnSVG(o)}<small>${frac ? bnFrac(d) : bnBeats(d)+' '+tr('phách','beat'+(d===2?'':'s'))}</small>`); b2.dataset.v=o; b2.setAttribute('aria-label', tr(BN_NOTE[o].vi, BN_NOTE[o].en)); b2.onclick=()=>pickNote(o, b2); area.appendChild(b2); });
      say(LANG==='en' ? [`Fill the gap so the bar is complete!`] : [`Bé chọn nốt điền vào chỗ trống cho đủ ô nhịp nhé!`]); later(()=>playTask(), 1200);
    }
    function pickNote(o, b){
      if(busy) return; const wd=BN_NOTE[T.want].d, d=BN_NOTE[o].d;
      if(d===wd){ b.classList.add('right'); Hand.clear(); T.filled=true; T.seq[T.gi]=o; card.querySelector('.bn-measure').outerHTML=drawMeasure();
        const parts=T.seq.map(k=>T.m==='frac' ? bnFrac(BN_NOTE[k].d) : bnBeats(BN_NOTE[k].d));
        msg.textContent = parts.join(' + ')+' = '+(T.m==='frac' ? T.sig : bnBeats(T.total));
        say(LANG==='en' ? [`A ${BN_NOTE[o].en}! The bar is full.`] : [`${BN_NOTE[o].vi[0].toUpperCase()+BN_NOTE[o].vi.slice(1)}! Ô nhịp đủ rồi.`]); playTask(); next(); return; }
      miss++; sfx.tap(); animateOnce(b,'mg-no');
      const rest=wd, txt = T.m==='frac' ? tr(`Còn thiếu ${bnFrac(rest)} thôi. ${d>wd?'Nốt này dài quá':'Nốt này ngắn quá'}!`, `Only ${bnFrac(rest)} is missing. That note is too ${d>wd?'long':'short'}!`)
        : tr(`${d>wd?'Dài quá':'Ngắn quá'}! Chỗ trống còn ${bnBeats(rest)} phách.`, `Too ${d>wd?'long':'short'}! The gap needs ${bnBeats(rest)} beat${rest===2?'':'s'}.`);
      say(txt);
      if(miss>=2){ const ok=[...area.querySelectorAll('.bn-opt')].find(x=>BN_NOTE[x.dataset.v].d===wd); if(ok){ ok.classList.add('fe-hint'); Hand.tap(ok, {ms:2000}); } }
    }
    function next(){
      busy=true; k++; save(); burstAt(player, 8);
      later(()=>{ if(k>=BN_N){ ctx.done(tr('Buổi biểu diễn tuyệt quá! Cả ban nhạc cảm ơn bé!','What a show! The band says thank you!')); return; } start(); }, 3000);
    }
    replay.onclick=()=>{ if(busy || playing) return; Hand.clear(); playTask(); };
    start();
    // kiểm thử
    stage.__auto=()=>{ if(busy) return;
      if(T.m==='count'){ playGen++; playing=false; taps=T.n; judgeCount(); return; }
      if(T.m==='hear'){ const b=area.querySelector(`.bn-cardopt[data-v="${T.seq.join()}"]`); b && b.click(); return; }
      const b=[...area.querySelectorAll('.bn-opt')].find(x=>BN_NOTE[x.dataset.v].d===BN_NOTE[T.want].d); b && b.click(); };
    stage.__bn=()=>({k, mode, busy, taps, playing, task:JSON.parse(JSON.stringify(T))});
    stage.__tap=()=>{ playGen++; playing=false; tapDrum(); };
  });
}
GAMES.band = {ic:'🥁', vi:'Ban nhạc tiết tấu', en:'Rhythm band', bg:'#c9a0dc', start:startBand, mascot:false, bgm:false};
