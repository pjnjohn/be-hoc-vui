'use strict';
/* =========================================================
   📚 THẺ HỌC TRONG STUDIO (bản 174, việc 8 trong reports/Camera quay clip cho bé.md)
   Quay clip theo khung để học – không cần nhận dạng giọng nói, không chấm điểm:
   - 📖 Bé kể lại: 3 tranh (mở đầu – ở giữa – kết thúc) của truyện bé vừa nghe; lúc quay, tranh đang kể sáng lên theo thời gian.
   - 🗣️ Bé nói tiếng Anh: nghe câu mẫu (có IPA, đọc chậm theo tốc độ học chữ), bé nói, rồi xem lại chính mình.
   - 📢 Bé đọc to: đọc một câu; đọc đủ 3 lần thì nghe lại lần 1 và lần 3 để thấy mình tiến bộ.
   - 🎤 Bé giới thiệu (lớp 4 trở lên): nói 30 giây về tranh mình vẽ.
   Thẻ nói thì bật micro (bố mẹ đã cho phép camera và micro). Clip giữ lại có nhãn thẻ (rec.card) để tìm lần 1 – lần 3.
   ========================================================= */
const STUDIO_CARDS = [
  {id:'retell',  ic:'📖', vi:'Bé kể lại',        en:'Retell a story',    d:['Kể lại truyện vừa nghe theo 3 tranh','Retell the story with 3 pictures']},
  {id:'english', ic:'🗣️', vi:'Bé nói tiếng Anh', en:'Say it in English', d:['Nghe câu mẫu rồi nói theo','Listen, then say it']},
  {id:'read',    ic:'📢', vi:'Bé đọc to',        en:'Read aloud',        d:['Đọc 3 lần, nghe lần 1 và lần 3','Read 3 times, compare try 1 and 3']},
  {id:'intro',   ic:'🎤', vi:'Bé giới thiệu',    en:'Show and tell',     d:['Nói 30 giây về tranh em vẽ','Talk for 30 seconds about your drawing'], minLv:4}
];
// câu tiếng Anh theo cấp (IPA kiểu Mỹ), kèm nghĩa
const STUDIO_EN = {
  low:[['Hello! How are you?','/həˈloʊ haʊ ɑːr juː/','Xin chào! Bạn khoẻ không?'], ['I like apples.','/aɪ laɪk ˈæpəlz/','Mình thích táo.'], ['This is my cat.','/ðɪs ɪz maɪ kæt/','Đây là con mèo của mình.'],
       ['I can jump!','/aɪ kæn dʒʌmp/','Mình nhảy được!'], ['Good morning!','/ɡʊd ˈmɔːrnɪŋ/','Chào buổi sáng!'], ['Thank you very much.','/θæŋk juː ˈveri mʌtʃ/','Cảm ơn bạn rất nhiều.']],
  mid:[['My favorite color is blue.','/maɪ ˈfeɪvərɪt ˈkʌlər ɪz bluː/','Màu mình thích nhất là màu xanh dương.'], ['I go to school by bike.','/aɪ ɡoʊ tə skuːl baɪ baɪk/','Mình đi học bằng xe đạp.'],
       ['Can you help me, please?','/kæn juː help miː pliːz/','Bạn giúp mình được không?'], ['It is sunny today.','/ɪt ɪz ˈsʌni təˈdeɪ/','Hôm nay trời nắng.']],
  high:[['I would like to tell you about my family.','/aɪ wʊd laɪk tə tel juː əˈbaʊt maɪ ˈfæməli/','Mình muốn kể cho bạn nghe về gia đình mình.'],
        ['In my free time, I enjoy drawing.','/ɪn maɪ friː taɪm aɪ ɪnˈdʒɔɪ ˈdrɔːɪŋ/','Lúc rảnh, mình thích vẽ.'], ['Learning English is fun and useful.','/ˈlɜːrnɪŋ ˈɪŋɡlɪʃ ɪz fʌn ənd ˈjuːsfəl/','Học tiếng Anh vừa vui vừa có ích.']]
};
// câu đọc to tiếng Việt theo cấp (mầm non: nghe rồi đọc theo câu đồng dao)
const STUDIO_READ = {
  low:['Con cò bé bé, nó đậu cành tre.','Một con vịt xoè ra hai cái cánh.','Bà còng đi chợ trời mưa.'],
  mid:['Mẹ mua cho em một quả bóng xanh.','Mùa hè, ve kêu râm ran trên cây.','Chú mèo nằm sưởi nắng bên hiên nhà.','Em yêu ông bà, em yêu bố mẹ.'],
  high:['Mỗi sáng, em dậy sớm tập thể dục cùng bố.','Dòng sông quê em hiền hoà chảy qua những cánh đồng lúa.','Đọc sách giúp em biết thêm nhiều điều mới lạ.']
};
const StudioCards = {
  cur:null,
  band(){ const l=typeof levelNum==='function' ? levelNum() : 0; return l<=2 ? 'low' : l<=5 ? 'mid' : 'high'; },
  list(){ const l=typeof levelNum==='function' ? levelNum() : 0; return STUDIO_CARDS.filter(c=>!c.minLv || l>=c.minLv); },
  card(id){ return STUDIO_CARDS.find(c=>c.id===id); },
  reset(){ this.cur=null; },
  /* nút 📚 → bảng chọn thẻ */
  pick(S){
    if(S.unstick) S.unstick(); if(!S.root || (S.rec && S.rec.state!=='idle')) return;
    const ov=el('div','sd-libv sd-cardpick'), head=el('div','sd-lhead', '<b>📚 '+tr('Thẻ học','Learning cards')+'</b>'), close=el('button','sd-close','✖'), grid=el('div','sd-cgrid');
    close.setAttribute('aria-label', tr('Đóng','Close')); close.onclick=()=>{ sfx.tap(); ov.remove(); }; head.appendChild(close);
    this.list().forEach(c=>{ const b=el('button','sd-cpick'+(this.cur && this.cur.id===c.id ? ' on' : ''), `<span>${c.ic}</span><b>${tr(c.vi, c.en)}</b><small>${tr(c.d[0], c.d[1])}</small>`);
      b.dataset.id=c.id; b.onclick=()=>{ sfx.boing(); ov.remove(); this.start(S, c.id); }; grid.appendChild(b); });
    if(this.cur){ const off=el('button','sd-cpick sd-coff', `<span>🎬</span><b>${tr('Quay tự do','Free recording')}</b><small>${tr('Không dùng thẻ','No card')}</small>`); off.onclick=()=>{ sfx.tap(); ov.remove(); this.stop(S); }; grid.appendChild(off); }
    ov.append(head, grid); S.root.appendChild(ov);
  },
  /* chọn thẻ: dựng nội dung, hiện thanh nhắc phía trên, bật micro nếu thẻ cần nói */
  start(S, id, next){
    const c=this.card(id); if(!c || !S.root) return;
    const prev=this.cur && this.cur.id===id ? this.cur : null, b=this.band(), saved=store.get('studioCardPick', {}) || {};
    let cur={id, c};
    if(id==='retell'){ const all=typeof STORIES!=='undefined' ? STORIES : [], s=all.find(x=>x.id===store.get('lastStory', null)) || all.find(x=>(x.grp||'world')==='vn') || all[0];
      if(!s){ S.note('Bé nghe một truyện trước nhé!','Listen to a story first!'); return; }
      const P=s.pages, ix=[0, Math.floor((P.length-1)/2), P.length-1], pic=p=>(p.pic && p.pic[0] && p.pic[0][0]) || s.ic;
      cur.story=s; cur.steps=ix.map((i, k)=>({e:pic(P[i]), l:[['Mở đầu','Beginning'],['Ở giữa','Middle'],['Kết thúc','End']][k]})); cur.key='retell:'+s.id; }
    else if(id==='english' || id==='read'){ const L=id==='english' ? STUDIO_EN[b] : STUDIO_READ[b], k=id+':'+b;
      let i=prev && !next ? prev.i : (saved[k]!=null ? saved[k] : 0); if(next) i=(i+1)%L.length; i=Math.min(i, L.length-1);
      saved[k]=i; store.set('studioCardPick', saved); cur.i=i; cur.line=L[i]; cur.key=id+':'+(id==='english' ? L[i][0] : L[i]); }
    else if(id==='intro'){ cur.key='intro'; cur.art=null;
      if(typeof Art==='object' && Art.list) (Art.recent ? Art.recent(3) : Art.list()).then(A=>{ const r=A && A.find(x=>x.thumb); if(!r || this.cur!==cur) return; cur.art=URL.createObjectURL(r.thumb); this.bar(S); }).catch(()=>{}); }
    this.cur=cur; this.bar(S);
    if(id!=='retell' && S.camAllowed() && S.recMime() && !S.mic) S.micOn();   // thẻ nói: bật micro (bố mẹ đã cho phép)
    if(id==='english') this.model(S); else if(id==='read' && b==='low') this.model(S);
    else if(!Grown.on()) say(tr(c.d[0], c.d[1]));
  },
  stop(S){ if(this.cur && this.cur.art) URL.revokeObjectURL(this.cur.art); this.cur=null; const x=S.root && S.root.querySelector('.sd-cardbar'); if(x) x.remove(); },
  model(S){ const c=this.cur; if(!c || !c.line) return; stopSpeech();
    if(c.id==='english') speakRaw(c.line[0], 'en', {rate:typeof learnRate==='function' ? learnRate() : 0.7});
    else speakRaw(c.line, 'vi', {rate:typeof learnRate==='function' ? learnRate() : 0.7}); },
  /* thanh nhắc phía trên khung (không vào clip – clip chỉ có hình bé) */
  bar(S){
    const c=this.cur; if(!S.root || !c) return; let x=S.root.querySelector('.sd-cardbar'); if(x) x.remove();
    x=el('div','sd-cardbar'); x.dataset.id=c.id;
    const top=el('div','sd-cbtop', `<span>${c.c.ic}</span><b>${tr(c.c.vi, c.c.en)}</b>`), off=el('button','sd-cbx','✖'); off.setAttribute('aria-label', tr('Bỏ thẻ','Remove card')); off.onclick=()=>{ sfx.tap(); this.stop(S); };
    top.appendChild(off); x.appendChild(top);
    if(c.id==='retell'){ const row=el('div','sd-csteps'); c.steps.forEach((s, i)=>row.appendChild(el('div','sd-cstep'+(i===0 ? ' on' : ''), `<span>${s.e}</span><i>${tr(s.l[0], s.l[1])}</i>`))); x.append(el('div','sd-ctitle', `${c.story.ic} ${tr(c.story.vi, c.story.en)}`), row); }
    else if(c.id==='english'){ x.append(el('div','sd-cline', c.line[0]), el('div','sd-cipa', (typeof enIPAor==='function' ? enIPAor(c.line[0], c.line[1]) : c.line[1])), el('div','sd-cmean', c.line[2])); }
    else if(c.id==='read'){ x.append(el('div','sd-cline', c.line)); const t=this.tries(c.key); if(t) x.appendChild(el('div','sd-cmean', tr(`Bé đã đọc ${t} lần`,`Read ${t} time${t>1?'s':''} so far`))); }
    else if(c.id==='intro'){ if(c.art){ const im=el('img','sd-cart'); im.alt=''; im.src=c.art; x.appendChild(im); }
      x.appendChild(el('div','sd-cmean', tr('Em vẽ gì? Vì sao em chọn vẽ nó? Em thích chỗ nào nhất?','What did you draw? Why? Which part do you like best?'))); }
    if(c.id==='english' || c.id==='read'){ const row=el('div','sd-cbtns'), hear=el('button','sd-cbtn','🔊 '+tr('Nghe mẫu','Listen')), nx=el('button','sd-cbtn','🔀 '+tr('Câu khác','Another'));
      hear.onclick=()=>{ sfx.tap(); this.model(S); }; nx.onclick=()=>{ sfx.tap(); this.start(S, c.id, true); }; row.append(hear, nx); x.appendChild(row); }
    S.root.appendChild(x); const pal=S.root.querySelector('.sd-pal'); if(pal) pal.hidden=true;   // bóng nói của cáo không nằm dưới thanh nhắc
  },
  maxMs(){ return this.cur && this.cur.id==='intro' ? 30000 : 15000; },
  /* mỗi khung hình lúc quay: thẻ kể lại sáng tranh theo 3 phần thời gian */
  tick(S, frac){ const c=this.cur; if(!c || c.id!=='retell' || !S.root) return; const k=Math.min(2, Math.floor(frac*3));
    S.root.querySelectorAll('.sd-cstep').forEach((e, i)=>e.classList.toggle('on', i===k)); },
  tries(key){ const t=store.get('studioTries', {}) || {}; return t[key] || 0; },
  /* clip giữ lại: gắn nhãn thẻ và số lần */
  tag(){ const c=this.cur; if(!c) return null; const t=store.get('studioTries', {}) || {}; t[c.key]=(t[c.key]||0)+1; store.set('studioTries', t); return {id:c.id, key:c.key, n:t[c.key]}; },
  /* đọc to đủ 3 lần: mời nghe lần 1 và lần 3 */
  after(S, card){
    if(!card) return; if(this.cur) this.bar(S);
    if(card.id!=='read' || card.n<3) return;
    StudioLib.list(KID).then(L=>{ const one=L.find(r=>r.card && r.card.key===card.key && r.card.n===1), three=L.find(r=>r.card && r.card.key===card.key && r.card.n===card.n);
      if(!one || !three || !S.root) return; let b=S.root.querySelector('.sd-cmp'); if(b) b.remove();
      b=el('button','sd-cmp', '🎧 '+tr(`Nghe lần 1 và lần ${card.n}`,`Compare try 1 and try ${card.n}`)); b.onclick=()=>{ sfx.tap(); b.remove(); S.cinema([one.id, three.id], [tr('Lần 1','Try 1'), tr('Lần '+card.n,'Try '+card.n)]); };
      S.root.appendChild(b); if(!Grown.on()) say(tr('Bé đọc 3 lần rồi! Mình nghe lần đầu và lần này xem bé tiến bộ thế nào nhé.','Three tries! Let\'s compare your first and latest.')); }).catch(()=>{});
  }
};
