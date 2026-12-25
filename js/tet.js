'use strict';
/* =========================================================
   🧧 TẾT ĐINH MÙI 2027 (bản 258, TE1) – kế hoạch docs/superpowers/plans/2026-12-21-te-tet-le-hoi.md
   - Gói câu hỏi Tết (TET_Q) trộn vào Khoa học: mở cả năm; quanh Tết (14 ngày trước → 7 ngày sau mùng 1) khoảng 1/3 câu là câu Tết.
   - Trò "🧧 Bao lì xì và ba hũ" (cửa Đóng vai, tiền tố lx-): số tiền ghi sẵn trên bao, không ngẫu nhiên; ba hũ 🐷 Để dành, 🛍️ Tiêu, 💝 Tặng;
     toán theo lớp (mầm non đếm tờ, lớp 1–2 cộng, lớp 3–4 một nửa, lớp 5 phần trăm); hỏi mở không có đáp án sai; tetJars theo bé, có trần.
     Không cửa hàng, không vòng quay, không phạt. Tiền vẽ cách điệu (khung màu + số), không chép tờ tiền thật.
   - Thẻ từ tiếng Anh về Tết (cảnh "🗣️ Từ Tết"): gọi là "Tết" hoặc "Lunar New Year".
   - Không pháo nổ, vàng mã, cúng khấn, kiêng kỵ. Viết "nhiều nhà…". Mọi lời mới: CHỜ DUYỆT.
   ========================================================= */
const Tet = {
  now(){ return (typeof Season==='object' && Season.at) ? new Date(Season.at) : new Date(); },
  day1(y){ const s=(typeof Season==='object' && Season.TET && Season.TET[y]) || null; if(!s) return null; const [m,d]=s.split('-').map(Number); return new Date(y, m-1, d, 12); },
  /* quanh Tết: 14 ngày trước mùng 1 → 7 ngày sau (năm 2027: 23/1 → 13/2) */
  near(d){ d=d||this.now(); for(const y of [d.getFullYear(), d.getFullYear()+1]){ const t=this.day1(y); if(!t) continue; const k=(d-t)/864e5; if(k>=-14.5 && k<=7.5) return true; } return false; },
  /* trộn câu Tết vào ngân hàng Khoa học (mầm non → lớp 5): ngoài dịp 1 bản sao, quanh Tết số bản sao = nửa số dạng câu → ~1/3 */
  mixScience(){ if(typeof SCI!=='object') return; const near=this.near();
    ['mn',1,2,3,4,5].forEach(g=>{ const L=SCI[g]; if(!Array.isArray(L)) return; for(let i=L.length-1;i>=0;i--) if(L[i] && L[i].__tet) L.splice(i,1);
      const gen=g==='mn' ? TET_GEN_MN : TET_GEN, n=near ? Math.max(1, Math.round(L.length/2)) : 1; for(let i=0;i<n;i++) L.push(gen); }); }
};
/* [câu vi|en, đáp án, sai…, lv] – mầm non bằng hình (emoji), lớp 1–5 bằng chữ. CHỜ DUYỆT */
const TET_Q = [
  ['Ngày Tết, người lớn thường mừng tuổi trẻ em bằng gì?|At Tết, what do grown-ups often give children?','🧧',['🧦','⚽','🧸'],'mn'],
  ['Hoa nào màu hồng, nở ở miền Bắc dịp Tết?|Which pink flower blooms in the North at Tết?','🌸',['🌻','🌵','🍄'],'mn'],
  ['Hoa mai ngày Tết ở miền Nam có màu gì?|What colour is the apricot blossom in the South at Tết?','💛',['💙','🖤','💜'],'mn'],
  ['Năm 2027 là năm con gì?|2027 is the year of which animal?','🐐',['🐶','🐉','🐟'],'mn'],
  ['Trước Tết, cả nhà làm gì cho nhà sạch đẹp?|Before Tết, what do families do to make the home nice?','🧹',['🎮','📺','🛌'],'mn'],
  ['Quả gì vỏ xanh, ruột đỏ, nhiều nhà bày ngày Tết?|Which fruit, green outside and red inside, do many families have at Tết?','🍉',['🥕','🍄','🥦'],'mn'],
  ['Đêm giao thừa, bầu trời có gì sáng rực?|On New Year\'s Eve, what lights up the sky?','🎆',['🌧️','🌈','⛄'],'mn'],
  ['Bánh chưng có hình gì?|What shape is bánh chưng?','Hình vuông|Square',['Hình tròn|Round','Hình tam giác|Triangle','Hình ngôi sao|Star'],1],
  ['Theo truyện cổ, ai làm ra bánh chưng, bánh giầy?|In the old story, who first made bánh chưng and bánh giầy?','Lang Liêu|Lang Liêu',['Thánh Gióng|Thánh Gióng','Sơn Tinh|Sơn Tinh','Thạch Sanh|Thạch Sanh'],1],
  ['Bánh chưng được gói bằng lá gì?|Which leaves are used to wrap bánh chưng?','Lá dong|Dong leaves',['Lá sen|Lotus leaves','Lá bàng|Almond leaves','Lá phong|Maple leaves'],1],
  ['Ngày Tết, ở miền Bắc nhiều nhà chưng hoa gì?|In the North, many families display which flower at Tết?','Hoa đào|Peach blossom',['Hoa sen|Lotus','Hoa hướng dương|Sunflower','Hoa xương rồng|Cactus flower'],1],
  ['Ngày Tết, ở miền Nam nhiều nhà chưng hoa gì?|In the South, many families display which flower at Tết?','Hoa mai vàng|Yellow apricot blossom',['Hoa sen|Lotus','Hoa hồng|Rose','Hoa súng|Water lily'],1],
  ['Mâm ngũ quả có mấy loại quả?|How many kinds of fruit are on a five-fruit tray?','5',['3','7','10'],1],
  ['Năm 2027 là năm Đinh Mùi, năm con gì?|2027 is the year Đinh Mùi. Which animal is it?','Con dê|Goat',['Con ngựa|Horse','Con mèo|Cat','Con rồng|Dragon'],2],
  ['Trong 12 con giáp của Việt Nam, con gì đứng ở chỗ mà nhiều nước khác là con thỏ?|In the Vietnamese zodiac, which animal takes the place of the rabbit?','Con mèo|Cat',['Con chó|Dog','Con gà|Rooster','Con lợn|Pig'],2],
  ['Tết Nguyên Đán tính theo lịch gì?|Which calendar does Tết follow?','Âm lịch|The lunar calendar',['Lịch thi đấu|A sports calendar','Thời khoá biểu|The school timetable','Chỉ dương lịch|Only the solar calendar'],2],
  ['Ngày đầu tiên của năm mới âm lịch gọi là gì?|What is the first day of the lunar new year called?','Mùng 1 Tết|The first day of Tết',['Rằm tháng Tám|Mid-Autumn Day','Ngày 30 tháng 4|30 April','Ngày Nhà giáo|Teachers\' Day'],2],
  ['Khi chúc Tết ông bà, con có thể nói câu nào?|What can you say to wish your grandparents a happy Tết?','Chúc ông bà mạnh khoẻ, sống lâu|I wish you good health and a long life',['Cho con tiền đi|Give me money','Con đói rồi|I\'m hungry','Ông bà về đi|Please go home'],1],
  ['Khi được lì xì, con nên làm gì?|When you get lucky money, what should you do?','Nhận bằng hai tay và cảm ơn|Take it with both hands and say thank you',['Mở ngay ra đếm|Open it at once to count','Đòi thêm|Ask for more','Không nói gì|Say nothing'],1],
  ['Xem pháo hoa thế nào cho an toàn?|How do we watch fireworks safely?','Đứng xa, đi cùng người lớn|Stand far away with a grown-up',['Lại thật gần cho rõ|Go very close','Tự đốt pháo|Light them yourself','Nhặt pháo còn sót|Pick up leftover ones'],2],
  ['Ở Hàn Quốc, Tết âm lịch gọi là gì?|What is the Lunar New Year called in Korea?','Seollal|Seollal',['Halloween|Halloween','Giáng sinh|Christmas','Songkran|Songkran'],3],
  ['Ở Trung Quốc, dịp năm mới âm lịch trẻ em cũng được nhận gì?|In China, what do children also receive at the Lunar New Year?','Bao lì xì đỏ|Red envelopes',['Trứng Phục Sinh|Easter eggs','Quả bí ngô|Pumpkins','Tất Giáng sinh|Christmas stockings'],3],
  ['Đêm năm cũ chuyển sang năm mới gọi là gì?|What is the night when the old year turns into the new one called?','Đêm giao thừa|New Year\'s Eve',['Đêm Trung thu|Mid-Autumn night','Đêm Giáng sinh|Christmas Eve','Đêm sinh nhật|Birthday night'],2],
  ['Bánh tét của miền Nam có hình gì?|What shape is bánh tét from the South?','Hình trụ dài|A long cylinder',['Hình vuông|Square','Hình ngôi sao|Star','Hình trái tim|Heart'],3],
  ['Ông Công ông Táo về trời vào ngày nào?|On which day do the Kitchen Gods go up to heaven?','23 tháng Chạp|The 23rd of the 12th lunar month',['Mùng 1 Tết|The first day of Tết','Rằm tháng Giêng|The 15th of the 1st month','Ngày 1 tháng 6|1 June'],3],
  ['Mâm ngũ quả miền Nam hay có mãng cầu, sung, dừa, đu đủ, xoài. Đọc tên lên nghe giống câu chúc nào?|In the South the tray often has custard apple, fig, coconut, papaya and mango. Read in Vietnamese, the names sound like which wish?','Cầu sung vừa đủ xài|"Wishing for just enough to spend"',['Ăn no ngủ kỹ|"Eat well, sleep well"','Học giỏi chăm ngoan|"Study hard, be good"','Chạy nhanh nhảy cao|"Run fast, jump high"'],4]
];
const TET_GEN_MN = bank('Tết|Lunar New Year', TET_Q.filter(x=>x[3]==='mn')); TET_GEN_MN.__tet=true;
const TET_GEN = bank('Tết|Lunar New Year', TET_Q.filter(x=>x[3]!=='mn')); TET_GEN.__tet=true;
if(typeof SCI==='object') Tet.mixScience();

/* ---------- 🧧 Bao lì xì và ba hũ ---------- */
const LX_JARS = [['save','🐷','Để dành','Save'], ['spend','🛍️','Tiêu','Spend'], ['give','💝','Tặng','Give']];
/* mỗi màn: các bao (người cho, số tiền ghi sẵn) và tỉ lệ phần trăm cho lớp 5 (để dành / tiêu / tặng) */
const LX_SCENES = [
  {id:'grand', ic:'👵', vi:'Ông bà mừng tuổi', en:'From Grandma and Grandpa', env:[['Ông bà','Grandparents',20000],['Bố mẹ','Mum and Dad',10000],['Cô Lan','Aunt Lan',20000]], pct:[50,20,30]},
  {id:'visit', ic:'🏠', vi:'Đi chúc Tết họ hàng', en:'Visiting family', env:[['Ông','Grandpa',50000],['Bà','Grandma',50000],['Chú Nam','Uncle Nam',20000],['Dì Hoa','Aunt Hoa',10000]], pct:[50,30,20]},
  {id:'home', ic:'🏡', vi:'Sáng mùng 1 ở nhà', en:'New Year morning at home', env:[['Bố','Dad',20000],['Mẹ','Mum',20000],['Bác Tư','Uncle Tư',10000]], pct:[60,20,20]},
  {id:'far', ic:'🚌', vi:'Về quê ngoại', en:'At Mum\'s hometown', env:[['Ông bà ngoại','Grandparents',100000],['Cậu Bình','Uncle Bình',50000],['Mợ Thu','Aunt Thu',20000],['Dì Mai','Aunt Mai',10000]], pct:[50,30,20]},
  {id:'cal', ic:'🗓️', vi:'Lịch Tết', en:'Tết calendar', cal:true},   // TE2 (bản 260)
  {id:'card', ic:'💌', vi:'Thiệp chúc Tết', en:'Tết card', card:true},
  {id:'words', ic:'🗣️', vi:'Từ Tết', en:'Tết words', words:true}
];
const LX_WORDS = [['🧧','lucky money','tiền lì xì'],['🧧','red envelope','bao lì xì'],['🌸','peach blossom','hoa đào'],['🌼','apricot blossom','hoa mai'],['bc','banh chung','bánh chưng'],
  ['🍉','five-fruit tray','mâm ngũ quả'],['🎆','fireworks','pháo hoa'],['🐐','goat','con dê'],['🏮','Lunar New Year','Tết Nguyên Đán'],['🎉','Happy New Year!','Chúc mừng năm mới!']];
const LX_CAP = 99000000;
const lxMoney = v => LANG==='en' ? v.toLocaleString('en-US')+' dong' : String(v).replace(/\B(?=(\d{3})+(?!\d))/g,'.')+' đồng';
const lxNote = v => ({10000:'#9ccc65',20000:'#64b5f6',50000:'#f48fb1',100000:'#a1887f'}[v] || '#ffd54f');
const TetJars = {
  get(){ const o=store.get('tetJars', null); const z={save:0, spend:0, give:0}; if(!o || typeof o!=='object') return z; for(const k in z) z[k]=Math.max(0, Math.min(LX_CAP, +o[k]||0)); return z; },
  add(d){ const o=this.get(); for(const k in d) o[k]=Math.min(LX_CAP, (o[k]||0)+d[k]); store.set('tetJars', o); return o; }
};
/* toán theo lớp: trả {ask, a, opts, split} – split là số tiền vào từng hũ (lớp 3+ tự chia theo đáp án) */
function lxMath(sc, lv){
  const vals=sc.env.map(e=>e[2]), tot=vals.reduce((a,b)=>a+b,0), uniq=a=>[...new Set(a)].filter(x=>x>0);
  if(lv===0){ const n=vals.length; return {ask:tr(`Con nhận được mấy bao lì xì?`,`How many red envelopes did you get?`), a:n, opts:uniq([n, n+1, n-1, n+2]).slice(0,3), show:String, split:null}; }
  if(lv<=2) return {ask:tr('Con có tất cả bao nhiêu tiền?','How much money do you have in all?'), a:tot, opts:uniq([tot, tot+10000, tot-10000]), show:lxMoney, split:null};
  if(lv<=4){ const h=tot/2; return {ask:tr(`Con để dành một nửa số tiền. Hũ Để dành có bao nhiêu?`,`You save half of the money. How much goes in the Save jar?`), a:h, opts:uniq([h, tot, h+10000]), show:lxMoney, split:{save:h, spend:h/2, give:h/2}}; }
  const [s,p,g]=sc.pct, amt=x=>tot*x/100;
  return {ask:tr(`Để dành ${s}%, tiêu ${p}%, tặng ${g}%. Hũ Tặng có bao nhiêu?`,`Save ${s}%, spend ${p}%, give ${g}%. How much goes in the Give jar?`), a:amt(g), opts:uniq([amt(g), amt(p), amt(s)]), show:lxMoney, split:{save:amt(s), spend:amt(p), give:amt(g)}};
}
function startLixi(stage){
  return Mini.run(stage, 'lixi', LX_SCENES, ctx=>{
    const sc=ctx.sc, lv=Mini.lv(), s0=session, alive=()=>session===s0 && stage.isConnected;
    const root=el('div','mg lb-game lx'), wrap=el('div','mg-wrap'), board=el('div','mg-board lx-board'), tray=el('div','mg-tray lb-tray');
    root.append(Mini.head(ctx, `${sc.ic} ${tr(sc.vi, sc.en)}`), wrap, tray); wrap.appendChild(board); stage.appendChild(root);
    ctx.off.push(Mini.fit(wrap, board, r=>Math.max(0.5, Math.min(1.9, r.width/r.height)))); ctx.save({});   // giãn theo vùng chứa (máy dọc cao hơn)
    if(sc.cal) return tetCalendar(stage, ctx, board, tray);
    if(sc.card) return tetCardMaker(stage, ctx, board, tray);
    if(sc.words){ board.classList.add('lx-words');
      LX_WORDS.forEach(([ic,en,vi])=>{ const c=el('button','lx-card', `<span class="lx-ci">${ic==='bc' ? '<i class="lx-bc"></i>' : ic}</span><b>${en}</b><small>${vi}</small>`); c.onclick=()=>{ sfx.tap(); say(biSay(vi, en)); }; board.appendChild(c); });
      const b=el('button','lb-opt lb-done','✅ '+tr('Xong','Done')); b.onclick=()=>{ sfx.tap(); ctx.done(tr('Chúc mừng năm mới! Happy New Year!','Happy New Year!')); }; tray.appendChild(b);
      stage.__auto=async()=>b.click(); return; }
    const M=lxMath(sc, lv), jars={save:0, spend:0, give:0}; let step='open';
    const envRow=el('div','lx-envs'), jarRow=el('div','lx-jars'), ask=el('div','lx-ask');
    board.append(envRow, ask, jarRow);
    const jarEl={}; LX_JARS.forEach(([k,ic,vi,en])=>{ const j=el('button','lx-jar', `<span class="lx-ji">${ic}</span><b>${tr(vi,en)}</b><small class="lx-jv">0</small>`); j.dataset.k=k; jarEl[k]=j; jarRow.appendChild(j); });
    const showJars=()=>LX_JARS.forEach(([k])=>{ jarEl[k].querySelector('.lx-jv').textContent=lxMoney(jars[k]); });
    const notes=[]; let opened=0;
    sc.env.forEach(([vi,en,v],i)=>{ const e=el('button','lx-env', `<span class="lx-from">${tr(vi,en)}</span><span class="lx-amt">${lxMoney(v)}</span>`);   // số tiền ghi sẵn trên bao
      e.onclick=()=>{ if(e.classList.contains('open')) return; sfx.pop(); e.classList.add('open'); const n=el('span','lx-note', lxMoney(v)); n.style.background=lxNote(v); e.appendChild(n); notes.push(v); opened++;
        say(tr(`${vi} mừng tuổi con ${lxMoney(v)}. Con cảm ơn ${vi.toLowerCase()} nhé!`, `${en} gives you ${lxMoney(v)}. Say thank you!`));
        if(opened===sc.env.length) later(askMath, 900); };
      envRow.appendChild(e); });
    ask.textContent=tr('Con chạm để mở từng bao lì xì nhé!','Tap each red envelope to open it!');
    say(tr('Con chạm để mở từng bao lì xì nhé!','Tap each red envelope to open it!'));
    function askMath(){ if(!alive()) return; step='math'; ask.textContent=M.ask; say(M.ask); tray.innerHTML='';
      shuffle(M.opts.slice()).forEach(v=>{ const b=el('button','lb-opt lx-opt', M.show(v)); b.onclick=()=>{
        if(v===M.a){ sfx.good(); tray.innerHTML=''; say(tr('Đúng rồi!','That\'s right!')); later(fill, 700); }
        else { sfx.tap(); b.disabled=true; say(lv<=2 ? tr('Mình đếm lại từng bao nhé!','Let\'s count each envelope again!') : tr('Mình tính lại chậm nhé!','Let\'s work it out slowly!')); } };   // không sfx.bad
        tray.appendChild(b); });
      stage.__step=async()=>{ const b=[...tray.querySelectorAll('.lx-opt')].find(x=>x.textContent===M.show(M.a)); if(b) b.click(); }; }
    function fill(){ if(!alive()) return; step='fill';
      if(M.split){ Object.assign(jars, M.split); showJars(); LX_JARS.forEach(([k])=>jarEl[k].classList.add('got')); later(openAsk, 900); return; }
      /* mầm non, lớp 1–2: bé chạm hũ để bỏ từng tờ (tờ nào vào hũ nào tuỳ bé) */
      const left=notes.slice(); ask.textContent=tr('Con chạm vào hũ để bỏ từng tờ tiền. Mỗi hũ ít nhất một tờ nhé!','Tap a jar to put in each note. At least one note in each jar!');
      say(ask.textContent);
      LX_JARS.forEach(([k])=>{ jarEl[k].onclick=()=>{ if(step!=='fill' || !left.length) return;
        const need=LX_JARS.filter(([q])=>!jars[q]).length;
        if(jars[k] && need>=left.length){ say(tr('Còn hũ chưa có tờ nào, con bỏ vào hũ đó nhé!','A jar is still empty – put this note there!')); return; }
        sfx.pop(); jars[k]+=left.shift(); showJars(); jarEl[k].classList.add('got');
        if(!left.length){ step='ask'; later(openAsk, 600); } }; });
      stage.__step=async()=>{ for(const [k] of LX_JARS) if(!jars[k]) return jarEl[k].click(); jarEl.save.click(); }; }
    function openAsk(){ if(!alive()) return; step='ask'; TetJars.add(jars);
      const qs=[tr('Con muốn để dành mua gì?','What would you like to save for?'), tr('Con muốn tặng ai?','Who would you like to give to?')];   // hỏi mở, không có đáp án sai – CHỜ DUYỆT
      let i=0; const next=()=>{ tray.innerHTML=''; if(i>=qs.length) return finish(); ask.textContent=qs[i]; say(qs[i]); i++;
        const b=el('button','lb-opt lb-next','💬 '+tr('Con nói xong rồi','I said it')); b.onclick=()=>{ sfx.tap(); say(tr('Hay quá!','Lovely!')); next(); }; tray.appendChild(b); stage.__step=async()=>b.click(); };
      next(); }
    function finish(){ tray.innerHTML=''; stage.__step=null;
      const sv=el('button','lb-opt lx-save', (typeof LabHome==='object' && LabHome.has('tet-jars') ? '✅ ' : '💾 ')+tr('Lưu cho bố mẹ: làm ba hũ thật','Save for my grown-up: make three real jars'));
      sv.onclick=()=>{ sfx.pop(); if(typeof LabHome==='object') LabHome.add({id:'tet-jars', ic:'🧧', title:tr('Ba hũ tiền lì xì','Three jars for lucky money'),
        items:[tr('3 hũ hoặc hộp sạch, giấy và bút màu','3 clean jars or boxes, paper and crayons')],
        steps:[tr('Cùng con dán nhãn: Để dành, Tiêu, Tặng.','Label them together: Save, Spend, Give.'), tr('Con tự chia tiền lì xì vào ba hũ.','Your child shares the lucky money into the jars.'), tr('Cùng con chọn một thứ để dành mua và một người để tặng.','Choose something to save for and someone to give to.')],
        safe:tr('Bố mẹ giữ hũ ở chỗ an toàn.','Keep the jars somewhere safe.')}); sv.innerHTML='✅ '+tr('Đã lưu cho bố mẹ','Saved'); };   // CHỜ DUYỆT
      tray.appendChild(sv);
      const all=TetJars.get();
      ctx.done(tr(`Hũ Để dành của con giờ có ${lxMoney(all.save)}.`, `Your Save jar now has ${lxMoney(all.save)}.`)); }
    stage.__lx=()=>({step, jars:{...jars}, notes:notes.slice(), M});
    stage.__auto=async()=>{ for(let g=0; g<80 && !stage.querySelector('.mg-done'); g++){
      const e=[...envRow.querySelectorAll('.lx-env:not(.open)')][0]; if(e){ e.click(); await mwait(150); continue; }
      if(stage.__step){ const f=stage.__step; if(step!=='fill') stage.__step=null; await f(); } await mwait(250); } };
  }, {ask:true});   // SX2: chọn chính là phần chơi
}
GAMES.lixi = {ic:'🧧', vi:'Tết của bé', en:'My Tết', bg:'#e57373', start:startLixi, mascot:false};

/* ---------- 🗓️ TE2 (bản 260): lịch Tết – ngày dương và âm, mốc Tết, đếm ngược (chỉ khi bé mở, không nhắc), năm con gì ---------- */
const TET_CAN = ['Canh','Tân','Nhâm','Quý','Giáp','Ất','Bính','Đinh','Mậu','Kỷ'];   // theo năm % 10
const TET_CHI = [['Thân','🐒','khỉ','Monkey'],['Dậu','🐓','gà','Rooster'],['Tuất','🐕','chó','Dog'],['Hợi','🐖','lợn','Pig'],['Tý','🐀','chuột','Rat'],['Sửu','🐃','trâu','Ox'],
  ['Dần','🐅','hổ','Tiger'],['Mão','🐈','mèo','Cat'],['Thìn','🐉','rồng','Dragon'],['Tỵ','🐍','rắn','Snake'],['Ngọ','🐎','ngựa','Horse'],['Mùi','🐐','dê','Goat']];   // theo năm % 12; Việt Nam có con Mèo
const TetCal = {
  /* ngày âm của một ngày dương: tìm mùng 1 gần nhất trước đó (bỏ qua tháng nhuận – năm 2027 không có) */
  lunar(d){ const L=Season.Lunar, y=d.getFullYear(), day=x=>Math.round(new Date(x[2], x[1]-1, x[0], 12)/864e5), t=Math.round(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12)/864e5);
    let best=null; for(const ly of [y-1, y]) for(let m=1;m<=12;m++){ const r=L.toSolar(1, m, ly, 0); if(!r) continue; const s=day(r); if(s<=t && (!best || s>best.s)) best={s, m, ly}; }
    return best ? {d:t-best.s+1, m:best.m, y:best.ly} : null; },
  tet(y){ return Season.tetOf(y); },
  /* mốc của Tết năm âm ly: ông Công ông Táo 23 tháng Chạp, giao thừa (ngày cuối tháng Chạp: 29 hoặc 30), mùng 1 */
  marks(ly){ const t1=this.tet(ly), last=Season.Lunar.len(12, ly-1), tao=Season.lunarDay(23, 12, ly-1), eve=new Date(t1.getTime()-864e5);
    return {tao, eve, t1, last}; },
  nextTet(d){ d=d||Tet.now(); let y=d.getFullYear(), t=this.tet(y); if(Math.round((t-d)/864e5)<-7) t=this.tet(++y); return {y, t}; },
  daysTo(d){ d=d||Tet.now(); const {t}=this.nextTet(d), a=new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12); return Math.round((t-a)/864e5); },
  yearName(y){ const c=TET_CHI[y%12]; return {vi:`${TET_CAN[y%10]} ${c[0]}`, an:c}; }
};
const tetDate = d => LANG==='en' ? d.toLocaleDateString('en-GB', {day:'numeric', month:'long'}) : `${d.getDate()}/${d.getMonth()+1}`;
function tetCalendar(stage, ctx, board, tray){
  board.classList.add('lx-cal');
  const now=Tet.now(), lu=TetCal.lunar(now), {y, t}=TetCal.nextTet(now), M=TetCal.marks(y), n=TetCal.daysTo(now), Y=TetCal.yearName(y);
  const page=el('div','lx-page', `<div class="lx-sol">${now.getDate()}</div><div class="lx-mon">${tr('Tháng '+(now.getMonth()+1), now.toLocaleDateString('en-GB',{month:'long'}))} · ${now.getFullYear()}</div>`
    +(lu ? `<div class="lx-lun">🌙 ${tr(`Âm lịch: ${lu.d}/${lu.m}`, `Lunar date: ${lu.d}/${lu.m}`)}</div>` : ''));
  const info=el('div','lx-info');
  const cnt = n>0 ? tr(`Còn <b>${n}</b> ngày nữa là Tết`, `<b>${n}</b> days until Tết`) : n===0 ? tr('Hôm nay là mùng 1 Tết!','Today is the first day of Tết!') : tr(`Tết đã qua ${-n} ngày`, `Tết was ${-n} days ago`);
  info.innerHTML=`<div class="lx-cnt">${cnt}</div>
    <div class="lx-mark">🐟 ${tr('Ông Công ông Táo (23 tháng Chạp)','Kitchen Gods\' day (23rd of the 12th month)')}: <b>${tetDate(M.tao)}</b></div>
    <div class="lx-mark">🌃 ${tr(`Giao thừa (${M.last} tháng Chạp)`, `New Year's Eve (${M.last}th of the 12th month)`)}: <b>${tetDate(M.eve)}</b></div>
    <div class="lx-mark">🧧 ${tr('Mùng 1 Tết','First day of Tết')}: <b>${tetDate(M.t1)}</b></div>
    <div class="lx-year"><span>${Y.an[1]}</span> ${tr(`Năm ${y} là năm ${Y.vi} – con ${Y.an[2]}`, `${y} is the year of the ${Y.an[3]}`)}</div>`
    +(M.last===29 ? `<div class="lx-note2">${tr('Năm nay tháng Chạp chỉ có 29 ngày, nên không có ngày 30 Tết.','This year the last month has only 29 days.')}</div>` : '');
  board.append(page, info);
  const zod=el('div','lx-zod'); TET_CHI.slice(4).concat(TET_CHI.slice(0,4)).forEach(c=>{ const b=el('button','lx-z'+(c===Y.an?' on':''), `<span>${c[1]}</span><small>${tr(c[0]+' · '+c[2], c[3])}</small>`); b.onclick=()=>{ sfx.tap(); say(biSay(`${c[0]}, con ${c[2]}`, c[3])); }; zod.appendChild(b); });
  board.appendChild(zod);
  say(n>0 ? tr(`Còn ${n} ngày nữa là Tết.`, `${n} days until Tết.`) : stripTags(cnt));
  const b=el('button','lb-opt lb-done','✅ '+tr('Xong','Done')); b.onclick=()=>{ sfx.tap(); ctx.done(tr(`Năm ${y} là năm con ${Y.an[2]}!`, `${y} is the year of the ${Y.an[3]}!`)); }; tray.appendChild(b);
  stage.__cal={n, M, lu, Y}; stage.__auto=async()=>b.click();
}
function stripTags(s){ return String(s).replace(/<[^>]+>/g,''); }

/* ---------- 💌 TE2: thiệp chúc Tết song ngữ – ảnh vẽ trong Worker (OffscreenCanvas → Blob), chia sẻ qua cổng bố mẹ; tetCards ≤ 10 theo bé ---------- */
const TET_TO = [['Ông bà','Grandma and Grandpa'],['Bố','Dad'],['Mẹ','Mum'],['Cô','Auntie'],['Chú','Uncle'],['Bạn thân','My friend']];
const TET_WISH = [   // CHỜ DUYỆT
  ['Chúc mừng năm mới! Chúc {to} mạnh khoẻ, vui vẻ cả năm.','Happy New Year! Wishing {to} good health and a happy year.'],
  ['Năm mới an khang, thịnh vượng. Con yêu {to} nhiều lắm!','A peaceful and happy New Year. I love you so much, {to}!'],
  ['Chúc {to} năm mới nhiều niềm vui và nụ cười.','Wishing {to} lots of joy and smiles this year.'],
  ['Năm con Dê, chúc {to} luôn bình an, hạnh phúc.','In the Year of the Goat, wishing {to} peace and happiness.']];
const TET_DECO = [['🌸','hoa đào','peach blossom'],['🌼','hoa mai','apricot blossom'],['bc','bánh chưng','banh chung'],['🐐','con dê','goat']];
const TET_COLORS = ['#c62828','#ad1457','#2e7d32','#1565c0'];
const TetCards = {
  MAX:10,
  list(){ const a=store.get('tetCards', []); return Array.isArray(a) ? a.slice(0, this.MAX) : []; },
  add(c){ const a=[c].concat(this.list()).slice(0, this.MAX); store.set('tetCards', a); return a; }
};
const TetCardW = {
  w:null, n:0, wait:new Map(),
  can(){ return typeof Worker!=='undefined' && typeof OffscreenCanvas!=='undefined'; },
  draw(o){ if(!this.can()) return Promise.resolve(null);
    if(!this.w){ try{ this.w=new Worker('js/tetcard-worker.js'); this.w.onmessage=e=>{ const f=this.wait.get(e.data.id); if(f){ this.wait.delete(e.data.id); f(e.data.ok ? e.data.blob : null); } }; }catch(e){ return Promise.resolve(null); } }
    const id=++this.n; return new Promise(res=>{ this.wait.set(id, res); setTimeout(()=>{ if(this.wait.has(id)){ this.wait.delete(id); res(null); } }, 15000); this.w.postMessage(Object.assign({id}, o)); }); }
};
function tetCardMaker(stage, ctx, board, tray){
  board.classList.add('lx-cardmk');
  const st={to:0, custom:'', wish:0, deco:0, color:0};
  const prev=el('div','lx-prev'), opts=el('div','lx-opts'); board.append(prev, opts);
  const toName=()=>st.custom.trim() || tr(TET_TO[st.to][0], TET_TO[st.to][1]);
  const wishTxt=(i,lang)=>TET_WISH[i][lang].replace('{to}', lang===0 ? (st.custom.trim() || TET_TO[st.to][0].toLowerCase()) : (st.custom.trim() || TET_TO[st.to][1]));
  const draw=()=>{ const D=TET_DECO[st.deco][0]; prev.style.background=`linear-gradient(${TET_COLORS[st.color]},#7f1010)`;
    prev.innerHTML=`<div class="lx-pd">${D==='bc' ? '<i class="lx-bc big"></i>' : D}</div><div class="lx-pt">${tr('Chúc mừng năm mới','Happy New Year')}</div><div class="lx-pto">${tr('Gửi','To')} ${toName()}</div><div class="lx-pw">${wishTxt(st.wish, LANG==='en'?1:0)}</div>${LANG==='en' ? '' : `<div class="lx-pe">${wishTxt(st.wish,1)}</div>`}`; };
  const row=(label, items, key, render)=>{ const r=el('div','lx-row', `<b>${label}</b>`), box=el('div','lx-chips');
    items.forEach((it,i)=>{ const b=el('button','lx-chip'+(st[key]===i?' on':''), render(it,i)); b.onclick=()=>{ sfx.tap(); st[key]=i; if(key==='to') st.custom=''; box.querySelectorAll('.lx-chip').forEach((x,j)=>x.classList.toggle('on', j===i)); draw(); if(key==='wish') say(wishTxt(i, LANG==='en'?1:0)); }; box.appendChild(b); });
    r.appendChild(box); opts.appendChild(r); return box; };
  const toBox=row(tr('Gửi ai?','To whom?'), TET_TO, 'to', it=>tr(it[0], it[1]));
  const inp=el('input','lx-inp'); inp.placeholder=tr('…hoặc gõ tên','…or type a name'); inp.maxLength=24; inp.oninput=()=>{ st.custom=inp.value; draw(); }; toBox.appendChild(inp);
  row(tr('Lời chúc','Wish'), TET_WISH, 'wish', (it,i)=>`${i+1}. ${tr(it[0],it[1]).replace('{to}','…').slice(0,26)}…`);
  row(tr('Hình','Picture'), TET_DECO, 'deco', it=>it[0]==='bc' ? '<i class="lx-bc"></i>' : it[0]);
  row(tr('Màu','Colour'), TET_COLORS, 'color', c=>`<i class="lx-sw" style="background:${c}"></i>`);
  draw();
  const save=el('button','lb-opt lb-done','💾 '+tr('Cất thiệp','Keep card')); save.onclick=()=>{ sfx.pop(); TetCards.add({to:toName(), wish:st.wish, deco:TET_DECO[st.deco][0], color:TET_COLORS[st.color], at:Date.now()}); say(tr('Con cất thiệp rồi. Nhờ bố mẹ gửi giúp nhé!','Card kept! Ask a grown-up to send it.')); save.disabled=true; };
  tray.appendChild(save);
  if(TetCardW.can()){ const sh=el('button','lb-opt lx-share','📤 '+tr('Bố mẹ gửi thiệp','Grown-up: send card'));
    sh.onclick=()=>{ sfx.tap(); parentGate(async()=>{ const blob=await TetCardW.draw({W:900, H:1200, to:tr('Gửi ','To ')+toName(), title:tr('Chúc mừng năm mới','Happy New Year'), wish:wishTxt(st.wish, LANG==='en'?1:0), en:LANG==='en' ? '' : wishTxt(st.wish,1), deco:TET_DECO[st.deco][0], color:TET_COLORS[st.color]});
      if(!blob) return; const f=new File([blob], 'thiep-tet.png', {type:'image/png'});
      if(navigator.canShare && navigator.canShare({files:[f]})){ try{ await navigator.share({files:[f], title:tr('Thiệp chúc Tết','Tết card')}); }catch(e){} }
      else { const u=URL.createObjectURL(blob), a=document.createElement('a'); a.href=u; a.download='thiep-tet.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u), 4000); } }); };
    tray.appendChild(sh); }
  const done=el('button','lb-opt lb-next','✅ '+tr('Xong','Done')); done.onclick=()=>{ sfx.tap(); ctx.done(tr('Thiệp thật đẹp! Chúc mừng năm mới!','Lovely card! Happy New Year!')); }; tray.appendChild(done);
  stage.__card={st, save, draw:o=>TetCardW.draw(o)}; stage.__auto=async()=>{ save.click(); done.click(); };
}
