'use strict';
/* =========================================================
   🏮 PHỐ ĐÈN LỒNG (cửa Đóng vai, bản 129) – trò Đóng vai đầu tiên cho môn Tiếng Việt.
   Phố đêm có dây đèn chăng ngang. Mỗi lần bé làm đúng một việc với chữ, một chiếc đèn lồng sáng lên,
   bé TỰ CHỌN kiểu đèn, đèn treo lên dây và mang chữ bé vừa làm. Đèn ở lại phố cho lần sau.
   - Mầm non ('mn'): nhìn hình chọn chữ cái đầu (🐟 → C), hay nhìn chữ chọn hình (M → 🐱).
   - Lớp 1 ('syll'): ghép âm đầu với vần: b + óng = bóng; lúc thiếu âm đầu, lúc thiếu vần.
   - Lớp 2 ('spell'): chính tả tr/ch, s/x, r/d/gi, l/n, g/gh, ng/ngh, c/k/q.
   - Lớp 3 ('order'): chạm các từ theo thứ tự để thành câu.
   - Lớp 4 ('kind'): chạm vào từ chỉ hoạt động (động từ) hay đặc điểm (tính từ) trong câu.
     Lớp 5: chạm vào quan hệ từ hay đại từ.
   - Lớp 6–7 ('pair'): từ đồng nghĩa, trái nghĩa, từ láy (lớp 6), yếu tố Hán Việt (lớp 7).
   - Lớp 8–9 ('rhet'): câu thơ dùng biện pháp tu từ nào; lớp 9 thêm ý nghĩa tục ngữ.
   - Bạn cú 🦉 đồng hành, nói gợi ý cách nghĩ. Sai không phạt, sai 2 lần bàn tay chỉ.
   - 5 việc mỗi phố, 5 phố; lưu chỗ làm dở và đèn trên phố (Mini 'ln_'+id).
   ========================================================= */
const LN_STREETS = [
  {id:'night', ic:'🌙', vi:'Phố cổ đêm trăng', en:'Old town at night'},
  {id:'river', ic:'🛶', vi:'Bến sông', en:'Riverside'},
  {id:'garden', ic:'🌷', vi:'Vườn hoa đêm', en:'Night garden'},
  {id:'market', ic:'🎐', vi:'Chợ đêm', en:'Night market'},
  {id:'snow', ic:'⛄', vi:'Phố tuyết', en:'Snowy street'}
];
const LN_N = 5;
// kiểu đèn bé chọn: dáng + màu (màu pastel, không chói)
const LN_SHAPES = ['round','tall','star'];
const LN_COLORS = ['#f2a7a0','#f6c98a','#a9d4b5','#a8c8ec','#cdb6e6','#f4b6cf'];
// mầm non: chữ cái – hình – tiếng
const LN_ABC = [['B','🎈','bóng bay','balloon'],['C','🐟','cá','fish'],['D','🐐','dê','goat'],['G','🐔','gà','chicken'],['H','🌸','hoa','flower'],
  ['K','🍦','kem','ice cream'],['L','🍃','lá','leaf'],['M','🐱','mèo','cat'],['N','🍇','nho','grapes'],['O','🐝','ong','bee'],['T','🍎','táo','apple'],
  ['V','🦆','vịt','duck'],['X','🚗','xe','car'],['Ô','☂️','ô','umbrella'],['Đ','💡','đèn','lamp'],['E','👶','em bé','baby']];
// lớp 1: [tiếng, hình, âm đầu, vần (có dấu), tiếng Anh]
const LN_SYLL = [['bóng','🎈','b','óng','balloon'],['cá','🐟','c','á','fish'],['gà','🐔','g','à','chicken'],['mèo','🐱','m','èo','cat'],['táo','🍎','t','áo','apple'],
  ['nho','🍇','nh','o','grapes'],['xe','🚗','x','e','car'],['hoa','🌸','h','oa','flower'],['sách','📕','s','ách','book'],['trăng','🌙','tr','ăng','moon'],
  ['chó','🐶','ch','ó','dog'],['kem','🍦','k','em','ice cream'],['lá','🍃','l','á','leaf'],['ngựa','🐴','ng','ựa','horse'],['khỉ','🐒','kh','ỉ','monkey'],
  ['voi','🐘','v','oi','elephant'],['gấu','🐻','g','ấu','bear'],['thỏ','🐰','th','ỏ','rabbit'],['sao','⭐','s','ao','star'],['nấm','🍄','n','ấm','mushroom'],
  ['bút','✏️','b','út','pencil'],['mũ','🎩','m','ũ','hat'],['cua','🦀','c','ua','crab'],['tôm','🦐','t','ôm','shrimp'],['dừa','🥥','d','ừa','coconut']];
// lớp 2: [chữ có chỗ trống, đáp án, các lựa chọn, từ đầy đủ, hình]
const LN_SPELL = [['con _âu','tr',['tr','ch'],'con trâu','🐃'],['quả _uối','ch',['ch','tr'],'quả chuối','🍌'],['quả _oài','x',['x','s'],'quả xoài','🥭'],
  ['ngôi _ao','s',['s','x'],'ngôi sao','⭐'],['con _ắn','r',['r','d','gi'],'con rắn','🐍'],['cơn _ó','gi',['gi','d','r'],'cơn gió','🌬️'],
  ['quả _ừa','d',['d','r','gi'],'quả dừa','🥥'],['ngọn _ến','n',['n','l'],'ngọn nến','🕯️'],['chiếc _á','l',['l','n'],'chiếc lá','🍃'],
  ['con _à','g',['g','gh'],'con gà','🐔'],['bé _ủ','ng',['ng','ngh'],'bé ngủ','😴'],['_e nhạc','ngh',['ngh','ng'],'nghe nhạc','🎧'],
  ['cái _éo','k',['k','c'],'cái kéo','✂️'],['con _ua','c',['c','k'],'con cua','🦀'],['_uả bóng','q',['q','c','k'],'quả bóng','⚽'],
  ['_ường học','tr',['tr','ch'],'trường học','🏫'],['xe _ạp','đ',['đ','d'],'xe đạp','🚲'],['_e đạp','x',['x','s'],'xe đạp','🚲'],
  ['dòng _ông','s',['s','x'],'dòng sông','🌊'],['_ọ lem','l',['l','n'],'lọ lem','👸']];
// lớp 3: câu chỉ có một thứ tự đúng
const LN_SENT = ['Đàn cò trắng bay về tổ','Mẹ em nấu canh rất ngon','Ông mặt trời mọc đằng đông','Bạn Hoa tưới nước cho cây',
  'Chú mèo mướp ngủ trên ghế','Những chiếc lá vàng rơi xuống','Bà kể chuyện cổ tích cho em nghe','Cánh diều bay cao trên bầu trời',
  'Dòng sông quê em rất đẹp','Bố đưa em đến trường','Đàn gà con kêu chíp chíp','Cô giáo khen cả lớp'];
// lớp 4–5: câu chia sẵn thành cụm; [câu, loại từ cần tìm, đáp án]
const LN_KIND4 = [['Bầu trời|hôm nay|rất|xanh','tính từ','xanh'],['Con mèo|nằm|trên|thềm nhà','động từ','nằm'],['Bông hoa|này|rất|thơm','tính từ','thơm'],
  ['Em bé|đang|cười','động từ','cười'],['Chú bộ đội|rất|dũng cảm','tính từ','dũng cảm'],['Bạn Nam|đá|quả bóng','động từ','đá'],
  ['Dòng sông|quê em|hiền hoà','tính từ','hiền hoà'],['Đàn cá|bơi|dưới|hồ','động từ','bơi'],['Cô giáo|em|rất|hiền','tính từ','hiền'],
  ['Bố|sửa|chiếc xe đạp','động từ','sửa']];
const LN_KIND5 = [['Trời|mưa|nên|đường|trơn','quan hệ từ','nên'],['Em|học|giỏi|và|ngoan','quan hệ từ','và'],['Nhà|nhỏ|nhưng|rất|ấm','quan hệ từ','nhưng'],
  ['Cuốn sách|của|bạn Lan','quan hệ từ','của'],['Lan|đi học|bằng|xe đạp','quan hệ từ','bằng'],['Tớ|thích|đọc truyện','đại từ','Tớ'],
  ['Hôm qua|chúng tôi|đi|cắm trại','đại từ','chúng tôi'],['Họ|đang|chơi|ngoài sân','đại từ','Họ']];
const LN_KIND_HINT = {'động từ':['Từ chỉ hoạt động là việc làm: chạy, ăn, hát…','An action word: run, eat, sing…'],
  'tính từ':['Từ chỉ đặc điểm cho biết trông thế nào: đẹp, cao, xanh…','A describing word: pretty, tall, blue…'],
  'quan hệ từ':['Quan hệ từ nối các từ, các vế: và, nhưng, nên, của, bằng…','A linking word: and, but, so, of, by…'],
  'đại từ':['Đại từ dùng thay cho tên người: tớ, chúng tôi, họ…','A pronoun stands for a name: I, we, they…']};
const LN_KIND_Q = {'động từ':['từ chỉ hoạt động','the action word'],'tính từ':['từ chỉ đặc điểm','the describing word'],'quan hệ từ':['quan hệ từ','the linking word'],'đại từ':['đại từ','the pronoun']};
// dữ liệu dùng chung với viet.js (nếu chưa nạp thì dùng danh sách dự phòng)
const lnData = (v, fb) => Array.isArray(v) && v.length ? v : fb;
const lnEsc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const lnMode = lv => lv===0 ? 'mn' : lv===1 ? 'syll' : lv===2 ? 'spell' : lv===3 ? 'order' : lv<=5 ? 'kind' : lv<=7 ? 'pair' : 'rhet';
const lnOthers = (pool, want, n) => shuffle([...new Set(pool)].filter(v=>v!==want)).slice(0, n);
function lnTask(lv, i){
  const m = lnMode(lv);
  if(m==='mn'){ const [L,e,vi,en]=pick(LN_ABC), base=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace('Đ','D'), others=[]; for(const a of shuffle(LN_ABC.slice())) if(others.length<2 && ![L, ...others.map(o=>o[0])].some(x=>base(x)===base(a[0]))) others.push(a);
    if(i%2===0) return {m, kind:'letter', L, e, vi, en, want:L, opts:shuffle([L, ...others.map(a=>a[0])]), word:L};
    return {m, kind:'pic', L, e, vi, en, want:e, opts:shuffle([e, ...others.map(a=>a[1])]), word:L}; }
  if(m==='syll'){ const [w,e,on,ri,en]=pick(LN_SYLL), miss = i%2===0 ? 'rime' : 'onset';
    const pool = [...new Set(LN_SYLL.map(s=>miss==='rime' ? s[3] : s[2]))], want = miss==='rime' ? ri : on;
    // không lấy lựa chọn ghép ra một tiếng khác cũng có trong danh sách
    const ok = v => v!==want && !LN_SYLL.some(s=>s[0]===(miss==='rime' ? on+v : v+ri));
    return {m, w, e, on, ri, en, miss, want, opts:shuffle([want, ...shuffle(pool.filter(ok)).slice(0,2)]), word:w}; }
  if(m==='spell'){ const [gap,a,opts,full,e]=pick(LN_SPELL); return {m, gap, want:a, opts:shuffle(opts.slice()), full, e, word:full.split(' ').pop()}; }
  if(m==='order'){ const s=pick(LN_SENT), words=s.split(' '); let mix=shuffle(words.slice()), g=0; while(mix.join(' ')===s && g++<20) mix=shuffle(words.slice());
    return {m, s, words, mix, want:words[0], word:words[0]}; }
  if(m==='kind'){ const [s,k,a]=pick(lv>=5 ? LN_KIND5 : LN_KIND4); return {m, chunks:s.split('|'), k, want:a, word:a}; }
  if(m==='pair'){
    const SYN=lnData(typeof SYNONYM!=='undefined' && SYNONYM,[['siêng năng','chăm chỉ'],['bao la','mênh mông'],['dũng cảm','gan dạ']]), ANT=lnData(typeof ANTONYM!=='undefined' && ANTONYM,[['cao','thấp'],['nóng','lạnh'],['vui','buồn']]);
    const LAYW=lnData(typeof LAY!=='undefined' && LAY,['lung linh','long lanh','xinh xắn']), GHEPW=lnData(typeof GHEP!=='undefined' && GHEP,['bàn ghế','quần áo','sách vở']), HV=lnData(typeof HANVIET!=='undefined' && HANVIET,[['thiên (thiên nhiên)','trời'],['hải (hải quân)','biển'],['sơn (giang sơn)','núi']]);
    const kinds = lv>=7 ? ['syn','ant','hv'] : ['syn','ant','lay'], kind=kinds[i%3];
    if(kind==='lay'){ const want=pick(LAYW); return {m, kind, want, opts:shuffle([want, ...lnOthers(GHEPW, want, 2)]), word:want}; }
    const P = kind==='syn' ? SYN : kind==='ant' ? ANT : HV, [a,b]=pick(P), flip = kind!=='hv' && Math.random()<.5;
    const q = flip ? b : a, want = flip ? a : b, pool = [...new Set(P.flat())].filter(v=>v!==q && v!==want && !P.some(p=>p.includes(q) && p.includes(v)));
    return {m, kind, q, want, opts:shuffle([want, ...shuffle(kind==='hv' ? [...new Set(P.map(p=>p[1]))].filter(v=>v!==want) : pool).slice(0,2)]), word:want}; }
  // lớp 8–9: biện pháp tu từ, lớp 9 thêm tục ngữ
  const RH=lnData(typeof RHET!=='undefined' && RHET,[['So sánh',['"Trẻ em như búp trên cành"']],['Nhân hoá',['"Ông trời mặc áo giáp đen ra trận"']],['Nói quá',['"Đẹp nghiêng nước nghiêng thành"']]]);
  const PV=lnData(typeof PROVERB!=='undefined' && PROVERB,[['Uống nước nhớ nguồn','Lòng biết ơn'],['Có công mài sắt, có ngày nên kim','Kiên trì, nhẫn nại']]);
  if(lv>=9 && i%2===1){ const [s,a]=pick(PV), others=[...new Set(PV.map(p=>p[1]))].filter(v=>v!==a);
    return {m, kind:'pv', line:`"${s}"`, want:a, opts:shuffle([a, ...shuffle(others).slice(0,2)]), word:a}; }
  const [lab, lines]=pick(RH), line=pick(lines);
  return {m, kind:'rh', line, want:lab, opts:shuffle([lab, ...lnOthers(RH.map(r=>r[0]), lab, 2)]), word:lab};
}
// một chiếc đèn lồng vẽ bằng CSS (dáng + màu), có chữ ở thân đèn
function lnLamp(shape, color, word, lit){
  const e=el('span', `ln-lamp ln-${shape}${lit?' lit':''}`);
  e.style.setProperty('--c', color);
  e.innerHTML = `<span class="ln-cap"></span><span class="ln-body"><b>${word ? lnEsc(word) : ''}</b></span><span class="ln-cap b"></span><span class="ln-tas"></span>`;
  return e;
}
function startLantern(stage){
  return Mini.run(stage, 'lantern', LN_STREETS, ctx=>{
    const st=ctx.sc, lv=Mini.lv('lantern');
    const root=el('div','mg ln'), wrap=el('div','mg-wrap'), board=el('div',`mg-board ln-board ln-s-${st.id}`);
    root.append(Mini.head(ctx, `${st.ic} ${tr(st.vi, st.en)}`), wrap); wrap.appendChild(board); stage.appendChild(root);
    ctx.off.push(Mini.fitStretch(wrap, board));   // bố cục 2026-12-14: bảng giãn theo màn
    const prog=ctx.prog||{};
    let tasks=prog.tasks || Array.from({length:LN_N}, (_,i)=>lnTask(lv,i)), k=Math.max(0,(prog.step||1)-1);
    let lamps=Mini.get('ln_'+st.id, []) || [];
    const save=()=>ctx.save({step:k+1, tasks});
    // phố đêm: trăng, mái nhà, dây đèn, mặt nước/đường phố
    const scene=el('div','ln-scene'), rope=el('div','ln-rope'), row=el('div','ln-row'), stageL=el('div','ln-big');
    scene.append(el('div','ln-moon'), el('div','ln-roofs','<i></i><i></i><i></i><i></i><i></i>'), el('div','ln-ground'), rope, row, stageL);
    const side=el('div','ln-side'), pal=el('div','ln-pal','<span class="ln-buddy">🦉</span>'), bubble=el('div','ln-bubble'), queue=el('div','ln-queue'), card=el('div','ln-card'), area=el('div','ln-area'), msg=el('div','ln-msg');
    pal.appendChild(bubble); side.append(queue, pal, card, area, msg); board.append(scene, side);
    let T, miss=0, busy=false, phase='ask', built=[];
    const buddy=(vi,en,speak=true)=>{ bubble.textContent=tr(vi,en); animateOnce(bubble,'mg-pop'); if(speak && !Grown.on()) say(tr(vi,en)); };
    // dây đèn: đèn bé đã treo (giữ lại) + đèn mờ cho những việc còn lại của lượt này
    function drawRow(){ row.innerHTML=''; const left=Math.max(0, LN_N-k), L=lamps.slice(-Math.max(0, 8-left)), n=L.length+left || 1;
      const put=(e,i)=>{ const x=8 + (84/n)*(i+.5), t=(x+2)/104; e.style.left=x+'%'; e.style.setProperty('--sag', (7*(1-Math.pow(2*t-1,2))).toFixed(2)); e.style.animationDelay=(-i*0.7)+'s'; row.appendChild(e); };
      L.forEach((p,i)=>put(lnLamp(p.s, LN_COLORS[p.c % LN_COLORS.length], p.w, true), i));
      for(let j=0;j<left;j++){ const e=lnLamp('round', '#e4dcea', '', false); e.classList.add('dim'); put(e, L.length+j); } }
    // đèn chưa sáng ở giữa phố: sáng dần theo số việc đã làm
    function drawBig(){ stageL.innerHTML=''; const e=lnLamp('round', '#e8dcc8', '', false); e.style.setProperty('--glow', String(k/LN_N)); stageL.appendChild(e); }
    function start(){
      T=tasks[k]; miss=0; busy=false; phase='ask'; built=[]; Hand.clear(); msg.textContent=''; area.innerHTML=''; card.innerHTML='';
      queue.innerHTML=''; tasks.forEach((_,i)=>queue.appendChild(el('span', i<k?'done':i===k?'cur':'', i<k?'🏮':'○')));
      drawRow(); drawBig(); save();
      const m=T.m;
      if(m==='mn'){
        if(T.kind==='letter'){ card.innerHTML=`<div class="ln-pic">${T.e}</div><div class="ln-name">${biName(T.vi, T.en)}</div>`;
          buddy(`${cap(T.vi)}. Tiếng "${T.vi}" bắt đầu bằng chữ gì?`, `${T.en}. Which letter does "${T.vi}" start with?`);
          ask(T.want, v=>v, T.opts, 'letters'); return; }
        card.innerHTML=`<div class="ln-letter">${T.L}</div>`;
        buddy(`Chữ ${T.L}. Hình nào bắt đầu bằng chữ ${T.L}?`, `Letter ${T.L}. Which picture starts with ${T.L}?`);
        ask(T.want, v=>v, T.opts, 'pics'); return; }
      if(m==='syll'){ const hole='<span class="ln-hole">?</span>';
        card.innerHTML=`<div class="ln-pic">${T.e}</div><div class="ln-eq">${T.miss==='onset' ? hole : `<span>${T.on}</span>`} + ${T.miss==='rime' ? hole : `<span>${T.ri}</span>`} = <b>${T.w}</b></div>`;
        buddy(T.miss==='rime' ? `${cap(T.w)}: ${T.on} ghép với vần gì?` : `${cap(T.w)}: âm gì ghép với vần ${T.ri}?`, T.miss==='rime' ? `${T.w} (${T.en}): which ending goes with ${T.on}?` : `${T.w} (${T.en}): which sound starts it?`);
        ask(T.want, v=>v, T.opts, 'letters'); return; }
      if(m==='spell'){ card.innerHTML=`<div class="ln-pic sm">${T.e}</div><div class="ln-word">${lnEsc(T.gap).replace('_','<span class="ln-hole">?</span>')}</div>`;
        buddy(`${cap(T.full)}. Điền chữ gì vào chỗ trống?`, `${T.full}. Which letters fill the gap?`);
        ask(T.want, v=>v, T.opts, 'letters'); return; }
      if(m==='order'){ drawBuilt(); buddy('Bé chạm từng từ theo đúng thứ tự để thành câu nhé!', 'Tap the words in order to make a sentence!');
        say(T.s); const r=el('div','ln-opts ln-words'); area.appendChild(r);
        T.mix.forEach((w,i)=>{ const b=el('button','ln-opt ln-w', lnEsc(w)); b.dataset.i=i; b.dataset.v=w; r.appendChild(b); b.onclick=()=>tapWord(b, w); }); return; }
      if(m==='kind'){ const q=LN_KIND_Q[T.k];
        card.innerHTML=`<div class="ln-q">${tr(`Chạm vào <b>${q[0]}</b> trong câu:`, `Tap <b>${q[1]}</b>:`)}</div>`;
        buddy(`Tìm ${q[0]} trong câu nhé!`, `Find ${q[1]} in the sentence!`); say(T.chunks.join(' '));
        ask(T.want, v=>lnEsc(v), T.chunks, 'sent'); return; }
      if(m==='pair'){
        const Q = {syn:[`Từ <b>đồng nghĩa</b> với "${T.q}"?`,`Same meaning as "${T.q}"?`], ant:[`Từ <b>trái nghĩa</b> với "${T.q}"?`,`Opposite of "${T.q}"?`],
          hv:[`Yếu tố Hán Việt <b>${T.q}</b> nghĩa là gì?`,`What does ${T.q} mean?`], lay:['Từ nào là <b>từ láy</b>?','Which word is a reduplicative word?']}[T.kind];
        card.innerHTML=`<div class="ln-q">${tr(Q[0],Q[1])}</div>`;
        buddy({syn:'Hai từ đồng nghĩa có nghĩa giống nhau.', ant:'Hai từ trái nghĩa có nghĩa ngược nhau.', hv:'Nghĩ tới từ ghép quen thuộc trong ngoặc nhé.', lay:'Từ láy có âm hay vần lặp lại.'}[T.kind],
          {syn:'Synonyms mean the same.', ant:'Antonyms mean the opposite.', hv:'Think of the familiar word in brackets.', lay:'Its sounds repeat.'}[T.kind]);
        ask(T.want, v=>lnEsc(v), T.opts); return; }
      card.innerHTML=`<div class="ln-line">${lnEsc(T.line).replace(/ \/ /g,'<br>')}</div><div class="ln-q">${T.kind==='pv' ? tr('Câu tục ngữ nói về điều gì?','What is the saying about?') : tr('Dùng biện pháp tu từ nào?','Which figure of speech?')}</div>`;
      buddy(T.kind==='pv' ? 'Đọc kĩ rồi nghĩ xem câu ấy khuyên điều gì.' : 'Xem câu thơ so sánh, gọi tên, hay nói quá lên?', T.kind==='pv' ? 'What advice does it give?' : 'Does it compare, personify or exaggerate?');
      say(T.line.replace(/["/]/g,' ')); ask(T.want, v=>lnEsc(v), T.opts);
    }
    function drawBuilt(){ card.innerHTML=`<div class="ln-sent">${T.words.map((w,i)=>`<span class="${i<built.length?'on':''}">${i<built.length?lnEsc(w):'＿'}</span>`).join(' ')}</div>`; }
    function tapWord(b, w){
      if(busy || b.classList.contains('used')) return;
      const need=T.words[built.length];
      if(w===need){ b.classList.add('used'); built.push(w); Hand.clear(); miss=0; sfx.pop && sfx.pop(); drawBuilt();
        if(built.length===T.words.length){ sfx.good && sfx.good(); say(T.s); msg.textContent=T.s+'.'; right(); }
        return; }
      miss++; sfx.tap(); animateOnce(b,'mg-no');
      buddy(built.length ? `Sau "${built[built.length-1]}" là từ nào nhỉ? Bé đọc lại câu xem.` : 'Chữ đầu câu viết hoa đấy!', built.length ? `What comes after "${built[built.length-1]}"?` : 'The first word has a capital letter!');
      if(miss>=2){ const ok=[...area.querySelectorAll('.ln-w:not(.used)')].find(o=>o.dataset.v===need); if(ok){ ok.classList.add('fe-hint'); Hand.tap(ok, {ms:2000}); } }
    }
    function ask(want, fmt, opts, cls){
      area.innerHTML=''; miss=0; const r=el('div','ln-opts'+(cls?' '+cls:'')); area.appendChild(r);
      opts.forEach(v=>{ const b=el('button','ln-opt', fmt(v)); b.dataset.v=v; r.appendChild(b);
        b.onclick=()=>{ if(busy) return;
          if(v===want){ b.classList.add('right'); Hand.clear(); sfx.good && sfx.good(); right(); return; }
          miss++; sfx.tap(); animateOnce(b,'mg-no'); buddy(...hintText());
          if(miss>=2){ const ok=[...r.querySelectorAll('.ln-opt')].find(o=>o.dataset.v===want); ok.classList.add('fe-hint'); Hand.tap(ok, {ms:2000}); } }; });
    }
    function hintText(){
      const m=T.m;
      if(m==='mn') return T.kind==='letter' ? [`Đọc chậm nào: "${T.vi}"… âm đầu là gì?`, `Say it slowly: "${T.vi}"…`] : [`Đọc tên từng hình, xem tiếng nào mở đầu bằng chữ ${T.L}.`, `Name each picture: which starts with ${T.L}?`];
      if(m==='syll') return T.miss==='rime' ? [`Đọc "${T.w}" rồi bỏ "${T.on}" ở đầu đi.`, `Say "${T.w}" without "${T.on}".`] : [`Đọc "${T.w}": nghe âm đầu tiên.`, `Say "${T.w}": hear the first sound.`];
      if(m==='spell') return [`Bé nhớ cách viết "${T.full}" trong sách nhé.`, `Remember how "${T.full}" is written.`];
      if(m==='kind') return LN_KIND_HINT[T.k];
      if(m==='pair') return T.kind==='lay' ? ['Từ láy lặp lại âm đầu hay vần: lung linh, xinh xắn.', 'Sounds repeat: lung linh.'] : T.kind==='hv' ? [`Nghĩ tới từ trong ngoặc: ${T.q.replace(/^.*\(|\)$/g,'')}.`, 'Think of the word in brackets.'] : T.kind==='syn' ? ['Từ nào thay được vào chỗ của từ kia mà nghĩa không đổi?', 'Which word could replace it?'] : ['Từ nào có nghĩa ngược lại?', 'Which one means the opposite?'];
      return T.kind==='pv' ? ['Câu này dạy mình cách sống thế nào?', 'What does it teach?'] : ['So sánh có "như", "là"; nhân hoá gọi vật như người; nói quá phóng đại lên.', 'Look for "như", talking things, or big exaggeration.'];
    }
    function right(){
      busy=true;
      if(T.m==='mn'){ msg.innerHTML=`${T.L} · ${T.e} ${lnEsc(T.vi)}`; say(biSay(T.vi, T.en)); }
      else if(T.m==='syll'){ msg.textContent=`${T.on} + ${T.ri} = ${T.w}`; say(biSay(T.w, T.en)); }
      else if(T.m==='spell'){ msg.textContent=T.full; card.querySelector('.ln-hole') && (card.querySelector('.ln-hole').textContent=T.want); say(T.full); }
      else if(T.m==='kind') msg.textContent=`"${T.want}" – ${T.k}`;
      else if(T.m==='pair' || T.m==='rhet') msg.textContent=T.want;
      // đèn giữa phố sáng lên rồi bé chọn kiểu đèn
      const big=stageL.querySelector('.ln-lamp'); if(big){ big.classList.add('lit'); big.style.setProperty('--glow','1'); big.querySelector('b').textContent=T.word; }
      burstAt(stageL, 8);
      later(()=>{ phase='pick'; busy=false; area.innerHTML=''; const r=el('div','ln-opts ln-picks'); area.appendChild(r);
        const cs=shuffle(LN_COLORS.map((_,i)=>i)).slice(0,3);
        LN_SHAPES.forEach((s,i)=>{ const b=el('button','ln-opt ln-pick'); b.dataset.s=s; b.dataset.c=cs[i]; b.appendChild(lnLamp(s, LN_COLORS[cs[i]], '', true)); b.onclick=()=>choose(s, cs[i]); r.appendChild(b); });
        buddy('Đèn sáng rồi! Bé chọn chiếc đèn bé thích để treo lên phố nhé.', 'It glows! Pick a lantern to hang up.'); }, T.m==='order' ? 1400 : 1100);
    }
    function choose(s, c){
      if(busy || phase!=='pick') return; busy=true; Hand.clear();
      lamps.push({s, c, w:String(T.word).slice(0,12)}); lamps=lamps.slice(-8); Mini.set('ln_'+st.id, lamps);
      k++; save(); drawRow();
      const lit=row.querySelectorAll('.ln-lamp.lit'), last=lit[lit.length-1]; if(last){ last.classList.add('new'); burstAt(last, 6); } sfx.win && sfx.win();
      later(()=>{ if(k>=LN_N){ ctx.done(tr('Con thắp sáng cả phố đèn rồi!','You lit up the whole street!')); return; } start(); }, 1300);
    }
    const cap = s => s.charAt(0).toUpperCase()+s.slice(1);
    start();
    // kiểm thử
    stage.__auto=()=>{ if(busy) return;
      if(phase==='pick'){ const b=area.querySelector('.ln-pick'); b && b.click(); return; }
      if(T.m==='order'){ const need=T.words[built.length], b=[...area.querySelectorAll('.ln-w:not(.used)')].find(o=>o.dataset.v===need); b && b.click(); return; }
      const b=[...area.querySelectorAll('.ln-opt')].find(o=>o.dataset.v===String(T.want)); b && b.click(); };
    stage.__ln=()=>({k, phase, busy, built:built.length, lamps:lamps.length, nOpts:area.querySelectorAll('.ln-opt').length, task:JSON.parse(JSON.stringify(T))});
  });
}
GAMES.lantern = {ic:'🏮', vi:'Phố đèn lồng', en:'Lantern street', bg:'#c8bfdc', start:startLantern, mascot:false};
