'use strict';
/* =========================================================
   📚 THẺ HỌC – KHUNG CHUNG VÀ BỐN THẺ MẦM NON (bản 175, reports/Thẻ học trong Studio.md – bước 1)
   Khung chung (mọi lớp):
   - Màn chọn 2–3 thẻ to có giọng đọc; thẻ đầu là "Từ bài con vừa học" nếu có. Bé chọn 1–3 thẻ cho buổi (bố mẹ đặt, mặc định 2),
     các thẻ hiện thành hình trên thanh kế hoạch. Chọn xong thẻ cuối là vào luôn: tới lúc quay tối đa 3 lần chạm.
   - Quay mặt (có đồ hoá trang, mặt nạ) hoặc 🎙️ chỉ ghi âm (khung tranh thay cho mặt).
   - Xong thẻ cuối: màn chào kết – bạn đồng hành cúi chào, gợi một việc ngoài màn hình. App không tự mở thẻ tiếp.
   - Không điểm, không sao, không đúng/sai, không đồng hồ ép. Clip có nhãn thẻ và ngày; clip đầu mỗi loại thẻ được giữ (STUDIO_KEEP_FIRST).
   Thẻ mầm non (levelNum()===0): Bé kể lại (MN_STORY), Bé nói tiếng Anh (3 từ có tranh hoặc chant), Nói theo (đồng dao, không chữ),
   Bé giới thiệu (2–3 câu hỏi, mỗi câu một đoạn quay, phát nối tiếp – không mã hoá lại).
   Rạp phim nhà mình trong khu bố mẹ: StudioCards.parentCinema().
   ========================================================= */
const STUDIO_CARD_NAME = {
  retell:['Bé kể lại','Retell','/ˌriːˈtel/','📖'], english:['Bé nói tiếng Anh','Speak English','/spiːk ˈɪŋɡlɪʃ/','🗣️'],
  read:['Bé đọc to','Read aloud','/riːd əˈlaʊd/','📢'], readMN:['Nói theo','Say after me','/seɪ ˈæftər miː/','🎵'], intro:['Bé giới thiệu','Show and tell','/ʃoʊ ən tel/','🎤']
};
// câu gợi chuyện cho bố mẹ theo loại thẻ (Rạp phim nhà mình)
const STUDIO_CARD_TIPS = {
  retell:[['Nếu con là nhân vật đó, con sẽ làm gì?','If you were that character, what would you do?'],['Hỏi con: tranh nào con thích nhất?','Ask: which picture do you like best?'],['Cùng con kể lại một lần nữa, mỗi người một tranh.','Retell it together, one picture each.']],
  english:[['Nói lại từ đó cùng con và chỉ vào đồ thật trong nhà.','Say the word together and point to the real thing at home.'],['Hỏi con: từ nào con thích nói nhất?','Ask: which word do you like saying best?'],['Đố con nói lại một từ lúc đi chơi.','Ask your child to say a word again when you are out.']],
  read:[['Đọc cùng con một lần, bố mẹ một câu, con một câu.','Read it together, taking turns line by line.'],['Hỏi con: câu nào vui nhất?','Ask: which line is the most fun?'],['Vỗ tay theo nhịp khi con nói.','Clap along to the rhythm as your child speaks.']],
  intro:[['Hỏi thêm con một câu về đồ vật đó.','Ask one more question about the object.'],['Nhờ con giới thiệu một đồ vật khác trong nhà.','Ask your child to show another thing at home.'],['Kể cho con nghe đồ chơi bố mẹ thích hồi nhỏ.','Tell your child about a toy you loved as a kid.']]
};
const STUDIO_OFFSCREEN = [['Mang đồ chơi đi khoe bố mẹ nhé!','Go and show your toy to Mum and Dad!'],['Uống một ngụm nước rồi vươn vai nào!','Have a sip of water and stretch!'],
  ['Kể cho bố mẹ nghe con vừa quay gì nhé!','Tell Mum and Dad what you just filmed!'],['Ra cửa sổ xem bên ngoài có gì nhé!','Look out of the window – what can you see?']];
const STUDIO_CHANT = [['👋','Hello, hello, how are you?','I am fine, thank you!'],['⭐','Twinkle, twinkle, little star,','how I wonder what you are!'],['🙂','Head and shoulders, knees and toes,','knees and toes!']];
const STUDIO_RETELL_SAY = [['Ngày xưa…','Once upon a time…'],['Rồi…','Then…'],['Cuối cùng…','In the end…']];

Object.assign(StudioCards, {
  plan:null, voice:false, _r:null,
  isMN(){ return (typeof levelNum==='function' ? levelNum() : 0)===0; },
  mnBig(){ return settings.mnAge!=='small'; },   // 5–6 tuổi (mặc định) / 3–4 tuổi
  planSize(){ const n=+settings.studioCards; return n>=1 && n<=3 ? n : 2; },
  name(id){ return STUDIO_CARD_NAME[id==='read' && this.isMN() ? 'readMN' : id] || STUDIO_CARD_NAME.retell; },
  nameHtml(id){ const n=this.name(id); return `${n[0]} · <i>${n[1]}</i> <span class="bipa">${(typeof enIPAor==='function' ? enIPAor(n[1], n[2]) : n[2])}</span>`; },
  ids(){ return this.isMN() ? ['retell','english','read','intro'] : this.list().map(c=>c.id); },
  /* "Từ bài con vừa học": truyện / đồng dao bé nghe trong 2 ngày */
  recent(){ const id=store.get('lastStory', null), at=+store.get('lastStoryAt', 0); if(!id || Date.now()-at>2*864e5 || typeof STORIES==='undefined') return null;
    const s=STORIES.find(x=>x.id===id); if(!s) return null;
    if(this.isMN()) return s.grp==='rhyme' ? {id:'read', story:s} : null;
    return {id:'retell', story:s}; },
  offer(){ const use=store.get('studioCardUse', {}) || {}, rc=this.recent(), ids=this.ids().slice().sort(()=>Math.random()-0.5).sort((a, b)=>(use[a]||0)-(use[b]||0));
    const out=rc ? [rc.id].concat(ids.filter(x=>x!==rc.id)) : ids; return {ids:out.slice(0, 3), recent:rc}; },

  /* ---------- màn chọn thẻ ---------- */
  pick(S){
    if(S.unstick) S.unstick(); if(!S.root || (S.rec && S.rec.state!=='idle') || S.root.querySelector('.sd-cardpick')) return;
    const N=this.planSize(), of=this.offer(), chosen=[];
    let voice=!!store.get('studioVoiceOnly', false);
    const ov=el('div','sd-libv sd-cardpick'), head=el('div','sd-lhead', '<b>📚 '+tr('Thẻ học','Learning cards')+'</b>'), close=el('button','sd-close','✖'), grid=el('div','sd-cgrid');
    close.setAttribute('aria-label', tr('Đóng','Close')); close.onclick=()=>{ sfx.tap(); ov.remove(); }; head.appendChild(close);
    const hint=el('div','sdk-hint', N>1 ? tr(`Con chọn ${N} thẻ cho buổi quay nhé`, `Pick ${N} cards for today`) : tr('Con chọn 1 thẻ nhé','Pick a card'));
    const plan=el('div','sdk-plan'); for(let i=0;i<N;i++) plan.appendChild(el('span','sdk-slot',''));
    const paint=()=>{ [...plan.children].forEach((x, i)=>{ x.textContent=chosen[i] ? this.name(chosen[i])[3] : ''; x.classList.toggle('on', !!chosen[i]); });
      grid.querySelectorAll('.sd-cpick[data-id]').forEach(b=>b.classList.toggle('on', chosen.includes(b.dataset.id))); go.hidden=!chosen.length; };
    const go=el('button','sdk-go','▶️ <b>'+tr('Bắt đầu','Start')+'</b>'); go.hidden=true;
    const begin=()=>{ if(!chosen.length) return; ov.remove(); store.set('studioVoiceOnly', voice); this.plan={ids:chosen.slice(), i:0}; this.voice=voice; this.start(S, chosen[0]); };
    go.onclick=()=>{ sfx.boing(); begin(); };
    of.ids.forEach((id, k)=>{ const n=this.name(id), rc=k===0 && of.recent;
      const b=el('button','sd-cpick', `<span>${n[3]}</span><b>${this.nameHtml(id)}</b>`+(rc ? `<small>⭐ ${tr('Từ bài con vừa học','From what you just learned')}</small>` : ''));
      b.dataset.id=id; b.onclick=()=>{ const j=chosen.indexOf(id); if(j>=0){ sfx.tap(); chosen.splice(j, 1); paint(); return; }
        if(chosen.length>=N) return; sfx.pop(); chosen.push(id); if(rc) this._fromRecent=of.recent; paint(); if(!Grown.on()) say(biSay(n[0], n[1]));
        if(chosen.length===N) setTimeout(()=>{ if(ov.isConnected) begin(); }, 700); };   // chọn đủ là vào luôn
      grid.appendChild(b); });
    const mode=el('div','sdk-mode'), mf=el('button','sdk-mf', '😺 '+tr('Quay mặt','Show my face')), mv=el('button','sdk-mv', '🎙️ '+tr('Chỉ ghi âm','Voice only'));
    const pm=()=>{ mf.classList.toggle('on', !voice); mv.classList.toggle('on', voice); };
    mf.onclick=()=>{ sfx.tap(); voice=false; pm(); }; mv.onclick=()=>{ sfx.tap(); voice=true; pm(); }; mode.append(mf, mv); pm();
    const free=el('button','sdk-free', '🎬 '+tr('Quay tự do','Free recording')); free.onclick=()=>{ sfx.tap(); ov.remove(); this.stop(S); };
    const foot=el('div','sdk-foot'); foot.append(mode, go, free);
    ov.append(head, hint, plan, grid, foot); S.root.appendChild(ov); paint();
    if(!Grown.on()) say(tr('Con chọn thẻ nào?','Which card would you like?'));
  },

  /* ---------- thanh kế hoạch trên thanh nhắc ---------- */
  planIcons(S){ const p=this.plan, top=S.root && S.root.querySelector('.sd-cardbar .sd-cbtop'); if(!p || !top) return;
    const row=el('span','sdk-pbar'); p.ids.forEach((id, i)=>row.appendChild(el('i', i<p.i ? 'done' : i===p.i ? 'now' : '', i<p.i ? '✓' : this.name(id)[3])));
    top.insertBefore(row, top.querySelector('.sd-cbx')); },

  /* ---------- bốn thẻ mầm non ---------- */
  mnStart(S, id){
    const big=this.mnBig(), saved=store.get('studioCardPick', {}) || {}, nx=k=>{ const i=((saved[k]==null ? -1 : saved[k])+1); saved[k]=i; store.set('studioCardPick', saved); return i; };
    const cur={id, c:{ic:this.name(id)[3], vi:this.name(id)[0], en:this.name(id)[1]}, mn:true, i:0, marks:[], phase:'demo', parts:[]};
    if(id==='retell'){ const L=typeof MN_STORY!=='undefined' ? MN_STORY : [], it=L[nx('mn:retell') % L.length]; const P=it[0].map(x=>x.split(' ')[0]);
      const ix=big ? P.map((_, i)=>i) : [...new Set([0, Math.floor((P.length-1)/2), P.length-1])];
      cur.steps=ix.map(i=>({e:P[i]})); cur.model=it[1]; cur.key='retell:'+P.join(''); }
    else if(id==='english'){ const W0=window.EN_WORLD_TOPIC, T=W0 ? [W0] : this.enTopics(), t=W0 ? W0 : T[nx('mn:en') % T.length],   /* bản 181: mở từ 🌍 Thế giới tiếng Anh – dùng từ của chủ đề đang học */ W=t[2].slice().sort(()=>Math.random()-0.5).slice(0, 3);
      cur.steps=W.map(w=>({e:w.e, c:w.c, w:w.w}));
      if(W0 && W0[3]) cur.steps.push({e:W0[3].e, c:W0[3].c, w:W0[3].w, pat:true});   // bản 182: lớp 1 – 3 từ + 1 mẫu câu của chủ đề
      if(big){ const ch=STUDIO_CHANT[nx('mn:chant') % STUDIO_CHANT.length]; cur.steps.push({e:ch[0], w:ch[1]+' '+ch[2], chant:[ch[1], ch[2]]}); }
      cur.key='english:'+t[0]; cur.topic=t; }
    else if(id==='read'){ const R=(typeof STORIES!=='undefined' ? STORIES : []).filter(s=>s.grp==='rhyme'), fr=this._fromRecent && this._fromRecent.id==='read' ? this._fromRecent.story : null;
      const s=fr || R[nx('mn:rhyme') % R.length]; this._fromRecent=null; let lines=[];
      for(const p of s.pages){ lines=lines.concat(String(p.vi).split('\n').map(x=>x.trim()).filter(Boolean)); if(lines.length>=2) break; }
      cur.steps=lines.slice(0, big ? 4 : 2).map((l, i)=>({l, e:(s.pages[0].pic && s.pages[0].pic[i % s.pages[0].pic.length] || [s.ic])[0]})); cur.story=s; cur.key='read:'+s.id; }
    else { const cos=Object.keys(S.chosen||{}).some(g=>S.chosen[g]);
      const Q=[cos ? ['Con đang đeo gì thế?','What are you wearing?','👑'] : ['Đây là gì?','What is this?','❓'], ['Nó màu gì?','What colour is it?','🎨'], ['Con thích nó vì sao?','Why do you like it?','💖']];
      cur.steps=Q.slice(0, big ? 3 : 2).map(q=>({q, e:q[2]})); cur.key='intro'; }
    const use=store.get('studioCardUse', {}) || {}; use[id]=(use[id]||0)+1; store.set('studioCardUse', use);
    this.cur=cur; this.bar(S);
    if(!this.voice && S.state.mode!=='camera'){}   // không có camera: vẫn quay khung vẽ + tiếng
    if(S.camAllowed() && S.recMime() && !S.mic){ if(id==='english') cur.micLater=true; else S.micOn(); }   // bản 186: thẻ tiếng Anh mở micro SAU khi đọc mẫu (iOS hạ loa khi micro mở)
    this.demo(S, cur);
  },
  enTopics(){ const T=[], ok=a=>Array.isArray(a) && a.length;
    if(typeof EN_BODY!=='undefined' && ok(EN_BODY)) T.push(['body','🙂', EN_BODY.slice(0, 8).map(([e, w])=>({e, w}))]);
    if(typeof ANIMALS!=='undefined' && ok(ANIMALS)) T.push(['animals','🐶', ANIMALS.slice(0, 12).map(a=>({e:a[0], w:a[3]}))]);
    if(typeof EN_TOYS!=='undefined' && ok(EN_TOYS)) T.push(['toys','🧸', EN_TOYS.map(([e, w])=>({e, w}))]);
    if(typeof EN_COLORS!=='undefined' && ok(EN_COLORS)) T.push(['colors','🎨', EN_COLORS.slice(0, 8).map(([c, w])=>({c, w}))]);
    if(typeof EN_HELLO!=='undefined' && ok(EN_HELLO)) T.push(['hello','👋', EN_HELLO.slice(0, 6).map(x=>{ const m=String(x[2]).match(/^(\S+)\s(.+)$/); return {e:m ? m[1] : '👋', w:m ? m[2] : x[2]}; })]);
    if(!T.length) T.push(['hello','👋',[{e:'👋', w:'Hello!'},{e:'🙏', w:'Thank you!'},{e:'🌙', w:'Good night!'}]]);
    return T; },
  rate(){ return typeof learnRate==='function' ? learnRate() : 0.7; },
  /* bạn đồng hành diễn mẫu (3–5 giây; kể lại thì kể cả câu mẫu, tranh sáng lần lượt) rồi mời bé chạm 🔴 */
  demo(S, cur){
    const mate=S.root.querySelector('.sdk-mate'); if(mate) mate.classList.add('talk');
    const ready=()=>{ if(this.cur!==cur || cur.phase!=='demo') return; cur.phase='ready'; if(mate) mate.classList.remove('talk'); this.bar(S);
      const rb=S.recBtn ? S.recBtn() : (S._ctl && S._ctl.querySelector('.sd-rec')); if(rb){ rb.classList.add('sdk-call'); setTimeout(()=>rb.classList.remove('sdk-call'), 4000); } };
    if(Grown.on() || typeof speechSynthesis==='undefined'){ ready(); return; }
    let p;
    if(cur.id==='retell'){ const tiles=()=>[...S.root.querySelectorAll('.sdk-tile')], n=cur.steps.length, ms=Math.max(2400, cur.model.length*75);
      cur.lit=0; const lit=()=>{ if(this.cur!==cur || cur.phase!=='demo') return; tiles().forEach((t, i)=>t.classList.toggle('on', i===cur.lit)); cur.lit++; if(cur.lit<n) cur.tm=setTimeout(lit, ms/n); };
      lit(); p=say(LANG==='en' ? [tr('Nghe mình kể nhé!','Listen to my story!')] : [cur.model]).then(()=>say(tr('Giờ tới lượt con kể! Chạm nút đỏ nhé.','Your turn! Tap the red button.'))); }
    else if(cur.id==='english') p=say(tr('Mình nói trước, con nói theo nhé! Chạm nút đỏ để bắt đầu.','I say it first, then you say it! Tap the red button.'));
    else if(cur.id==='read') p=say(tr('Nghe mình đọc từng câu, con nói theo nhé! Chạm nút đỏ để bắt đầu.','Listen to each line, then say it after me! Tap the red button.'));
    else p=say(tr('Con lấy một đồ chơi, hoặc đeo đồ hoá trang, rồi khoe với mình nhé! Chạm nút đỏ để bắt đầu.','Get a toy or put on a costume and show me! Tap the red button.'));
    Promise.resolve(p).then(ready, ready); setTimeout(ready, 14000);
  },
  mnMax(){ const c=this.cur; return !c ? 15000 : c.id==='intro' ? 10000 : 30000; },
  /* thanh nhắc của thẻ mầm non: hình to, không chữ (bé chưa biết đọc) */
  mnBar(S){
    const c=this.cur; let x=S.root.querySelector('.sd-cardbar'); if(x) x.remove();
    x=el('div','sd-cardbar sdk-bar'); x.dataset.id=c.id;
    const top=el('div','sd-cbtop', `<span class="sdk-mate">🦊</span><b>${c.c.ic} ${tr(c.c.vi, c.c.en)}</b>`), off=el('button','sd-cbx','✖'); off.setAttribute('aria-label', tr('Bỏ thẻ','Remove card'));
    off.onclick=()=>{ sfx.tap(); this.stop(S); }; top.appendChild(off); x.appendChild(top);
    const rec=c.phase==='rec', big=(c.id!=='retell' || !rec || c.phase==='demo');
    if(c.id==='retell'){ const row=el('div','sdk-tiles'+(c.phase==='demo' ? '' : ' mini'));
      c.steps.forEach((s, i)=>{ const t=el('button','sdk-tile'+(rec && i===c.i ? ' on' : rec && i<c.i ? ' was' : ''), s.e); t.onclick=()=>{ if(c.phase==='rec' && i===c.i+1) this.step(S, i); }; row.appendChild(t); });
      x.appendChild(row); if(rec) x.appendChild(el('div','sdk-big', c.steps[c.i].e)); }
    else if(c.id==='english' || c.id==='read'){ const s=c.steps[Math.min(c.i, c.steps.length-1)];
      const pic=s.c ? `<span class="sdk-dot" style="background:${s.c}"></span>` : s.e;
      x.appendChild(el('div','sdk-big'+(rec ? '' : ' dim'), pic));
      if(c.id==='english' && rec) x.appendChild(el('div','sdk-word', s.chant ? s.chant.join('<br>') : s.w));
      const dots=el('div','sdk-dots'); c.steps.forEach((_, i)=>dots.appendChild(el('i', rec && i===c.i ? 'now' : rec && i<c.i ? 'done' : ''))); x.appendChild(dots); }
    else { const s=c.steps[Math.min(c.i, c.steps.length-1)]; x.appendChild(el('div','sdk-big', s.e)); if(rec || c.phase==='seg') x.appendChild(el('div','sdk-word', tr(s.q[0], s.q[1])));
      const dots=el('div','sdk-dots'); c.steps.forEach((_, i)=>dots.appendChild(el('i', i===c.i && (rec || c.phase==='seg') ? 'now' : i<c.i ? 'done' : ''))); x.appendChild(dots); }
    const vol=el('div','sdk-vol', '<span>👂</span><b><i></i></b>'); vol.hidden=!S.mic; x.appendChild(vol);
    if(rec && c.id!=='intro'){ const row=el('div','sd-cbtns');
      if(c.id==='english'){ const h=el('button','sd-cbtn sdk-hear','🔊 '+tr('Nghe lại','Again')); h.disabled=levelNum()!==1 && (c.hears||[])[c.i]>=2; h.onclick=()=>{ sfx.tap(); this.enModel(S, true); }; row.appendChild(h); }
      const last=c.i>=c.steps.length-1, n=el('button','sd-cbtn sdk-next', last ? '⏹ '+tr('Xong','Done') : '➡️'); n.setAttribute('aria-label', last ? tr('Xong','Done') : tr('Tiếp','Next'));
      n.onclick=()=>{ sfx.tap(); if(last) S.recStop(); else this.step(S, c.i+1); }; row.appendChild(n); x.appendChild(row); }
    S.root.appendChild(x); if(c.phase==='demo'){ const m=x.querySelector('.sdk-mate'); if(m) m.classList.add('talk'); }
  },
  /* mỗi bước lúc quay */
  step(S, i){
    const c=this.cur, r=S.rec; if(!c || !r || r.state!=='rec') return; clearTimeout(c.tm); c.i=i; const now=(performance.now()-r.t0)/1000, m={t0:now}; c.marks[i]=m; this.bar(S);
    const done=()=>{ if(this.cur===c && c.marks[i]===m) m.t1=(performance.now()-r.t0)/1000; };
    if(c.id==='retell'){ const k=i===0 ? 0 : i===c.steps.length-1 ? 2 : 1; speakRaw(tr(STUDIO_RETELL_SAY[k][0], STUDIO_RETELL_SAY[k][1]), LANG).then(done); }
    else if(c.id==='english'){ this.enModel(S).then(()=>{ done();
      if(!(c.steps[i] && c.steps[i].chant) && (c.mn || levelNum()<=1)){ store.set('studioEnTogether', true); setTimeout(()=>{ if(this.cur===c && c.i===i && S.rec===r) this.duck(S, speakRaw(tr('Cùng nói nào!','Together!'), LANG)).then(()=>this.enModel(S, false, true)); }, 400); } }); }   // bản 181: thang nói – mỗi từ mới (mầm non, lớp 1) đều có bậc nói cùng bạn đồng hành, không còn chỉ một lần
    else if(c.id==='read'){ const s=c.steps[i]; stopSpeech(); speakRaw(s.l, 'vi', {rate:this.rate()}).then(()=>{ done(); if(this.cur!==c || c.i!==i || S.rec!==r) return;
      c.tm=setTimeout(()=>{ if(this.cur!==c || c.i!==i || S.rec!==r || r.state!=='rec') return; if(i<c.steps.length-1) this.step(S, i+1); else S.recStop(); }, Math.max(2200, s.l.length*110)); }); }   // chờ bé nói theo rồi tự sang dòng sau
    else { const s=c.steps[i]; speakRaw(tr(s.q[0], s.q[1]), LANG).then(done); }
  },
  /* câu mẫu tiếng Anh: tối đa 2 lần mỗi từ (lần tự đọc tính là 1) */
  enModel(S, again, free){
    const c=this.cur; if(!c || c.id!=='english') return Promise.resolve(); const s=c.steps[c.i]; c.hears=c.hears||[];
    if(!free){ if(levelNum()!==1 && (c.hears[c.i]||0)>=2) return Promise.resolve(); c.hears[c.i]=(c.hears[c.i]||0)+1; if(again) this.bar(S); }
    stopSpeech(); const p=s.chant ? speakRaw(s.chant[0], 'en', {rate:this.rate()}).then(()=>speakRaw(s.chant[1], 'en', {rate:this.rate()})) : speakRaw(s.w, 'en', {rate:this.rate()});
    return this.duck(S, p).then(()=>{ if(c.micLater && this.cur===c){ c.micLater=false; if(!S.mic) S.micOn(); } });
  },
  /* bản 186: giọng mẫu đọc thì vặn nhỏ nhạc Studio, đọc xong trả lại */
  duck(S, p){ const A=S.audio, set=v=>{ if(A && S.audio===A && A.gain && !(S.loopVol && S.loopVol(v))) A.gain.gain.value=v; }; set(settings.bgm===false ? 0 : 0.25);   // bản 230: đang xem lại clip thì chỉ nhớ mức
    return Promise.resolve(p).catch(()=>{}).then(()=>set(S.musVol ? S.musVol() : (settings.bgm===false ? 0 : 0.9))); },
  /* khung tranh thay cho mặt (chỉ ghi âm) */
  voiceOn(){ return !!(this.voice && this.cur); },
  drawVoice(ctx, W, H){
    const c=this.cur, g=ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fdf1ff'); g.addColorStop(1, '#e6f4ff'); ctx.fillStyle=g; ctx.fillRect(0, 0, W, H);
    const s=Math.min(W, H)*0.62, x=(W-s)/2, y=(H-s)/2; ctx.save(); ctx.fillStyle='#fff'; ctx.strokeStyle='#c9a26b'; ctx.lineWidth=s*0.05;
    ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(x, y, s, s, s*0.08); else ctx.rect(x, y, s, s); ctx.fill(); ctx.stroke();
    const st=c.steps && c.steps[Math.min(c.i, c.steps.length-1)], e=st && !st.c ? st.e : c.c.ic;
    ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.font=Math.round(s*0.5)+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    if(st && st.c){ ctx.fillStyle=st.c; ctx.beginPath(); ctx.arc(W/2, H/2, s*0.3, 0, Math.PI*2); ctx.fill(); } else ctx.fillText(e, W/2, H/2);
    ctx.font=Math.round(s*0.16)+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; ctx.fillText('🎙️', x+s*0.9, y+s*0.9); ctx.restore();
  },
  /* mỗi khung hình (mọi lúc khi có thẻ): thanh âm lượng chỉ báo "đã nghe thấy con", nhận biết lần quay mới */
  frame(S, now){
    const c=this.cur; if(!c || !S.root) return; const r=S.rec;
    if(c.mn && r && r.state==='review' && c.phase==='rec'){ c.phase='review'; }
    if(S.mic && S._micSrc && S.audio && S.audio.ctx){ if(!this._an || this._anSrc!==S._micSrc){ try{ this._an=S.audio.ctx.createAnalyser(); this._an.fftSize=256; S._micSrc.connect(this._an); this._anSrc=S._micSrc; this._buf=new Uint8Array(this._an.fftSize); }catch(e){ this._an=null; } }
      if(this._an && (this._vt=(this._vt||0)+1)%3===0){ this._an.getByteTimeDomainData(this._buf); let s=0; for(let i=0;i<this._buf.length;i++){ const v=(this._buf[i]-128)/128; s+=v*v; }
        const lv=Math.min(1, Math.sqrt(s/this._buf.length)*6); this._lv=Math.max(lv, (this._lv||0)*0.85);
        const v=S.root.querySelector('.sdk-vol'); if(v){ v.hidden=false; v.querySelector('i').style.width=Math.round(this._lv*100)+'%'; v.classList.toggle('hear', this._lv>0.25); } } }
  },
  onRec(S, r){ const c=this.cur; if(!c || !c.mn || this._r===r) return; this._r=r; this.recStart(S, r); },
  recStart(S, r){ const c=this.cur; clearTimeout(c.tm);
    if(c.id==='intro' && c.phase==='seg'){}   // đoạn tiếp theo của Bé giới thiệu: giữ các đoạn trước
    else { c.i=0; c.parts=[]; c.marks=[]; c.hears=[]; c.thumbs=[]; }
    c.phase='rec'; this.step(S, c.i); },
  /* Bé giới thiệu: mỗi câu hỏi một đoạn; còn câu thì quay tiếp, hết câu thì xem lại cả chuỗi */
  onClip(S, clip, r){
    const c=this.cur; if(!c || !c.mn || c.id!=='intro' || clip.kind!=='video') return false;
    c.parts.push(clip.blob); c.voices=(c.i===0 ? [] : (c.voices||[])).concat(clip.voice || null); c.durs=(c.durs||[]).concat(clip.dur||0); if(!c.thumb) c.thumb=clip.thumb;   // bản 178: mỗi đoạn một tệp tiếng
    if(c.i<c.steps.length-1){ c.i++; c.phase='seg'; S.rec={state:'idle', mime:r.mime}; this.bar(S);
      setTimeout(()=>{ if(this.cur===c && c.phase==='seg' && S.rec && S.rec.state==='idle') S.recPress(); }, 900); return true; }
    clip.parts=c.parts.slice(); clip.blob=clip.parts[0]; if(c.voices && c.voices.length===c.parts.length && c.voices.every(Boolean)) clip.voices=c.voices.slice(); clip.thumb=c.thumb; clip.dur=Math.round(c.durs.reduce((a, b)=>a+b, 0)*10)/10; c.phase='rec'; return false;
  },
  /* phát nối tiếp nhiều đoạn trong một thẻ video (không ghép file) */
  chain(v, blobs, loop, done){
    let i=0, url=null, alive=true;
    const set=()=>{ const old=url; url=URL.createObjectURL(blobs[i]); v.dataset.part=i; v.src=url; v.play().catch(()=>{}); if(old) setTimeout(()=>URL.revokeObjectURL(old), 300); };
    v.loop=false; v.onended=()=>{ if(!alive) return; if(i<blobs.length-1){ i++; set(); } else if(loop){ i=0; set(); } else if(done) done(); };
    set(); v.dataset.parts=blobs.length;
    return ()=>{ alive=false; v.onended=null; try{ v.pause(); }catch(e){} v.removeAttribute('src'); try{ v.load(); }catch(e){} if(url){ const u=url; url=null; setTimeout(()=>URL.revokeObjectURL(u), 300); } };
  },
  /* xem lại: lời bình mô tả việc bé làm + câu hỏi mở; không đúng/sai */
  review(S, r, clip, media, box){
    const c=this.cur; if(!c || !c.mn) return; c.phase='review'; const chip=box.querySelector('.sd-praise'), n=c.steps.length;
    if(clip.parts && clip.parts.length>1){ media.removeAttribute('src'); r.unchain=this.chain(media, clip.parts, true); }
    let msg;
    if(c.id==='retell') msg=c.i>=n-1 ? ['Lần này con kể tới tranh cuối!','You told it all the way to the last picture!'] : [`Con kể được ${c.i+1} tranh!`, `You told ${c.i+1} picture${c.i?'s':''}!`];
    else if(c.id==='english') msg=[`Con nói ${Math.min(n, c.i+1)} lượt tiếng Anh!`, `You said ${Math.min(n, c.i+1)} English turns!`];
    else if(c.id==='read') msg=[`Con nói theo ${Math.min(n, c.i+1)} câu đồng dao!`, `You said ${Math.min(n, c.i+1)} lines after me!`];
    else msg=[`Con trả lời ${n} câu hỏi của mình!`, `You answered my ${n} questions!`];
    if(chip) chip.textContent='👏 '+tr(msg[0], msg[1]);
    const ex=el('div','sdk-rev'); box.insertBefore(ex, box.querySelector('.sd-rrow'));
    if(c.id==='retell'){ const row=el('div','sdk-tiles mini'); c.steps.forEach(s=>{ const t=el('button','sdk-tile', s.e); t.onclick=()=>{ sfx.pop(); row.querySelectorAll('.sdk-tile').forEach(x=>x.classList.toggle('on', x===t)); }; row.appendChild(t); }); ex.appendChild(row);
      if(this.mnBig()){ c.marks2={}; const ic=el('div','sdk-icons'); [['who','👤','Ai','Who'],['what','❗','Chuyện gì','What happened'],['end','🎉','Kết thúc','The end']].forEach(([k, e, vi, en])=>{
        const b=el('button','sdk-ic', `<span>${e}</span><small>${tr(vi, en)}</small>`); b.onclick=()=>{ sfx.pop(); b.classList.toggle('on'); c.marks2[k]=b.classList.contains('on'); if(!Grown.on()) say(tr(vi, en)); }; ic.appendChild(b); }); ex.appendChild(ic); }
      r.cardMsg=tr(msg[0]+' Con thích tranh nào?', msg[1]+' Which picture do you like?'); }
    else if(c.id==='english'){ const row=el('div','sdk-hears'); c.steps.forEach((s, i)=>{ const m=c.marks[i]; if(!m) return;
        const b=el('button','sdk-hb', (s.c ? `<span class="sdk-dot sm" style="background:${s.c}"></span>` : `<span>${s.e}</span>`)+`<small>🔊 ${tr('Nghe mẫu rồi nghe con','Model, then you')}</small>`);
        b.onclick=()=>{ sfx.tap(); const st=c.steps[i]; stopSpeech(); media.pause();
          (st.chant ? speakRaw(st.chant.join(' '), 'en', {rate:this.rate()}) : speakRaw(st.w, 'en', {rate:this.rate()})).then(()=>{ const nx=c.marks[i+1], a=m.t1!=null ? m.t1 : m.t0+1.5, e=nx ? nx.t0 : a+4;
            try{ media.currentTime=a; }catch(err){} media.play().catch(()=>{}); const stop=()=>{ if(media.currentTime>=e){ media.pause(); media.removeEventListener('timeupdate', stop); } }; media.addEventListener('timeupdate', stop); }); };
        row.appendChild(b); }); ex.appendChild(row); r.cardMsg=tr(msg[0], msg[1]); }
    else if(c.id==='read'){ r.cardMsg=tr(msg[0], msg[1]);
      StudioLib.list(KID).then(L=>{ const one=L.filter(x=>x.card && x.card.key===c.key).sort((a, b)=>a.ts-b.ts)[0]; if(!one || !box.isConnected) return;
        const b=el('button','sd-cbtn sdk-side','👀 '+tr('Xem lần đầu và lần này cạnh nhau','First time and now, side by side')); b.onclick=()=>{ sfx.tap(); media.pause(); this.side(box, one.id, clip.parts || [clip.blob]); }; ex.appendChild(b); }).catch(()=>{}); }
    else r.cardMsg=tr(msg[0], msg[1]);
  },
  /* hai clip cạnh nhau: phát bên trái rồi bên phải */
  side(host, firstId, nowBlobs){
    StudioLib.get(firstId).then(a=>{ if(!a || !host.isConnected) return; let x=host.querySelector('.sdk-sbs'); if(x){ x._end && x._end(); x.remove(); }
      x=el('div','sdk-sbs'); const L=el('video'), R=el('video'); [L, R].forEach(v=>{ v.playsInline=true; v.setAttribute('playsinline',''); v.controls=true; });
      const la=el('div','sdk-sv'), ra=el('div','sdk-sv'); la.append(el('b','', tr('Lần đầu','First time')+' · '+new Date(a.ts).toLocaleDateString(LANG==='en' ? 'en-GB' : 'vi-VN')), L); ra.append(el('b','', tr('Lần này','Now')), R); x.append(la, ra);
      host.insertBefore(x, host.querySelector('.sd-rrow')); let e2=null; const e1=this.chain(L, a.parts || [a.blob], false);
      L.addEventListener('ended', ()=>{ if(!e2) e2=this.chain(R, nowBlobs, false); }, {once:true}); setTimeout(()=>{ if(!e2 && L.paused && L.currentTime===0) e2=this.chain(R, nowBlobs, false); }, 9000);
      x._end=()=>{ e1(); if(e2) e2(); }; }).catch(()=>{});
  },
  /* nhãn clip: loại thẻ, mã nội dung, số lần, ngày, clip gốc (đầu tiên của loại thẻ) */
  label(rec){
    const c=this.cur; if(!c) return Promise.resolve();
    return StudioLib.list(KID).then(L=>{ const t=this.tag() || {id:c.id, key:c.key, n:1};
      rec.card=Object.assign(t, {date:new Date(rec.ts).toISOString().slice(0, 10), mn:!!c.mn, first:!L.some(x=>x.card && x.card.id===c.id)});
      if(c.marks2) rec.card.marks=Object.keys(c.marks2).filter(k=>c.marks2[k]); }, ()=>{ rec.card=Object.assign(this.tag() || {}, {first:false}); });
  },
  /* giữ clip xong: sang thẻ kế tiếp của buổi, hết thì màn chào kết */
  next(S){
    const p=this.plan; if(!p){ return; } p.i++;
    if(p.i<p.ids.length){ const id=p.ids[p.i]; this.cur=null; setTimeout(()=>{ if(this.plan===p && S.root) this.start(S, id); }, 1200); return; }
    this.plan=null; const keepVoice=this.voice; this.stop(S); this.voice=keepVoice; this.finale(S);
  },
  finale(S){
    if(!S.root) return; const o=STUDIO_OFFSCREEN[Math.floor(Math.random()*STUDIO_OFFSCREEN.length)];
    const ov=el('div','sdk-fin'), box=el('div','sdk-fbox'), done=el('button','sdk-go','👋 <b>'+tr('Xong','Done')+'</b>');
    box.append(el('div','sdk-bow','🦊'), el('div','sdk-ft', tr('Cảm ơn con! Buổi quay xong rồi.','Thank you! We are all done.')), el('div','sdk-fs', '🍿 '+tr('Clip đã cất vào Rạp phim nhà mình.','Your clips are saved for family movie time.')), el('div','sdk-fo', tr(o[0], o[1])), done);
    done.onclick=()=>{ sfx.tap(); stopSpeech(); ov.remove(); }; ov.appendChild(box); S.root.appendChild(ov); this.voice=false;
    if(!Grown.on()) say(tr('Cảm ơn con! Buổi quay xong rồi. '+o[0], 'Thank you! We are all done. '+o[1]));
  },

  /* ---------- 🍿 Rạp phim nhà mình (khu bố mẹ) ---------- */
  parentCinema(){
    const ov=el('div','sdk-pc'), box=el('div','sdk-pcbox'), head=el('div','sdk-pch', '<b>🍿 '+tr('Rạp phim nhà mình','Family movie time')+'</b>'), close=el('button','sd-close','✖'), body=el('div','sdk-pcb');
    close.setAttribute('aria-label', tr('Đóng','Close')); close.onclick=()=>{ sfx.tap(); if(ov._end) ov._end(); ov.remove(); }; head.appendChild(close);
    box.append(head, body); ov.appendChild(box); document.body.appendChild(ov);
    const fill=()=>StudioLib.list(KID).then(L=>{ body.innerHTML=''; const C=L.filter(r=>r.card);
      body.appendChild(el('p','sdk-pcn', tr('Thẻ học giúp bé kể, nói, đọc theo và giới thiệu. Cùng con xem lại và trò chuyện – không chấm điểm clip.','Learning cards help your child retell, speak, read along and show things. Watch together and chat – no grading.')));
      const DZ=L.filter(r=>r.dance);   // bản 177: clip 💃 Nhảy cùng bạn
      if(DZ.length){ const sec=el('div','sdk-pcs'); sec.dataset.id='dance'; sec.appendChild(el('h3','', '💃 '+tr('Nhảy cùng bạn','Dance with me')));
        sec.appendChild(el('p','sdk-pcn', tr('Nhảy giúp bé vận động, tập thăng bằng, phối hợp và tập dừng đúng lúc.','Dancing helps your child move, balance, coordinate and practise stopping on cue.')));
        const tips=el('ul','sdk-tips'); [['Cùng nhảy với con một bài nhé.','Dance one song together.'],['Chơi "Đứng hình!" với con khi nghe nhạc ở nhà.','Play "Freeze!" with music at home.']].forEach(t=>tips.appendChild(el('li','', tr(t[0], t[1])))); sec.appendChild(tips);
        const list=el('div','sdk-pcl'); DZ.forEach(r=>{ const it=el('div','sdk-pci'), pv=el('button','sdk-pcv', `<img src="${ThumbURL.get(r.thumb, r.id)}" alt=""><span>▶</span>`); pv.onclick=()=>{ sfx.tap(); this.pcPlay(ov, [r.id]); };
          it.append(pv, el('small','', new Date(r.ts).toLocaleDateString(LANG==='en' ? 'en-GB' : 'vi-VN'))); list.appendChild(it); }); sec.appendChild(list); body.appendChild(sec); }
      if(!C.length){ body.appendChild(el('p','sdk-pcn', tr('Chưa có clip thẻ học nào. Trong 🎬 Studio, bé chạm 📚 để chọn thẻ.','No learning-card clips yet. In 🎬 Studio, tap 📚 to pick a card.'))); return; }
      ['retell','english','read','intro'].forEach(id=>{ const A=C.filter(r=>r.card.id===id).sort((a, b)=>a.ts-b.ts); if(!A.length) return; const n=this.name(id);
        const sec=el('div','sdk-pcs'); sec.dataset.id=id; sec.appendChild(el('h3','', `${n[3]} ${tr(n[0], n[1])}`));
        const tips=el('ul','sdk-tips'); (STUDIO_CARD_TIPS[id]||[]).forEach(t=>tips.appendChild(el('li','', tr(t[0], t[1])))); sec.appendChild(tips);
        if(A.length>=2){ const g=el('button','sdk-grow', `🌱 <b>${tr('Con lớn lên thế nào','How my child has grown')}</b><span><img src="${ThumbURL.get(A[0].thumb, A[0].id)}" alt=""><img src="${ThumbURL.get(A[A.length-1].thumb, A[A.length-1].id)}" alt=""></span>`);
          g.onclick=()=>{ sfx.tap(); this.pcPlay(ov, [A[0].id, A[A.length-1].id]); }; sec.appendChild(g); }
        const list=el('div','sdk-pcl'); A.slice().reverse().forEach(r=>{ const it=el('div','sdk-pci');
          const pv=el('button','sdk-pcv', `<img src="${ThumbURL.get(r.thumb, r.id)}" alt=""><span>▶</span>`), d=new Date(r.ts).toLocaleDateString(LANG==='en' ? 'en-GB' : 'vi-VN');
          pv.onclick=()=>{ sfx.tap(); this.pcPlay(ov, [r.id]); };
          const sh=el('button','sdk-pcx','📤'), del=el('button','sdk-pcx','🗑️'); sh.setAttribute('aria-label', tr('Chia sẻ','Share')); del.setAttribute('aria-label', tr('Xoá','Delete'));
          sh.onclick=()=>{ sfx.tap(); const go=()=>Studio.share(r.id); if(typeof parentGate==='function') parentGate(go, {note:tr('Cân nhắc trước khi đăng clip của con lên mạng công khai. Giọng vui chỉ có khi xem trong app, và không che được danh tính của con.','Think twice before posting your child\'s clip publicly. Fun voices only play inside the app, and they do not hide who your child is.')}); else go(); };
          del.onclick=()=>{ sfx.tap(); const go=()=>StudioLib.del(r.id).then(fill); if(typeof parentGate==='function') parentGate(go); else go(); };
          it.append(pv, el('small','', d+(r.card.first ? ' · 🌱 '+tr('clip đầu tiên','first clip') : '')+(r.voiceFx && r.voiceFx.id ? ' · 🎭' : '')), el('div','sdk-pca'));
          it.lastChild.append(sh, del); list.appendChild(it); }); sec.appendChild(list); body.appendChild(sec); });
    }).catch(()=>{ body.textContent=tr('Chưa mở được thư viện clip.','Could not open the clip library.'); });
    fill(); return ov;
  },
  pcPlay(ov, ids){
    Promise.all(ids.map(id=>StudioLib.get(id))).then(R=>{ R=R.filter(Boolean); if(!R.length || !ov.isConnected) return; if(ov._end) ov._end();
      let x=ov.querySelector('.sdk-pcp'); if(x) x.remove(); x=el('div','sdk-pcp'+(R.length>1 ? ' two' : '')); const ends=[];
      R.forEach((r, k)=>{ const w=el('div','sdk-sv'), v=r.kind==='video' ? el('video') : el('img'); w.appendChild(el('b','', (R.length>1 ? (k ? tr('Gần nhất','Latest') : tr('Lần đầu','First')) + ' · ' : '')+new Date(r.ts).toLocaleDateString(LANG==='en' ? 'en-GB' : 'vi-VN')));
        if(r.kind==='video'){ v.controls=true; v.playsInline=true; v.setAttribute('playsinline',''); if(k===0) ends.push(this.chain(v, r.parts || [r.blob], false)); else { v.dataset.wait='1'; R[0] && ends.push(()=>{}); } }
        else { const u=URL.createObjectURL(r.blob); v.src=u; ends.push(()=>setTimeout(()=>URL.revokeObjectURL(u), 300)); }
        w.appendChild(v); x.appendChild(w); });
      if(R.length>1){ const [a, b]=x.querySelectorAll('video'); if(a && b){ let e2=null; a.addEventListener('ended', ()=>{ if(!e2){ e2=this.chain(b, R[1].parts || [R[1].blob], false); ends.push(e2); } }, {once:true}); } }
      const cl=el('button','sd-redo','✖ <b>'+tr('Đóng','Close')+'</b>'); cl.onclick=()=>{ sfx.tap(); if(ov._end) ov._end(); x.remove(); }; x.appendChild(cl);
      ov.querySelector('.sdk-pcbox').appendChild(x); ov._end=()=>{ ends.forEach(f=>f()); ov._end=null; }; }).catch(()=>{});
  }
});
/* nối vào StudioCards có sẵn (bản 174): thẻ mầm non đi đường riêng, thanh nhắc có thanh kế hoạch */
(function(){
  const C=StudioCards, _start=C.start, _bar=C.bar, _stop=C.stop, _after=C.after, _max=C.maxMs;
  C.start=function(S, id, next){ if(!S.root) return; if((this.isMN() || (id==='english' && window.EN_WORLD_TOPIC)) && !next) return this.mnStart(S, id); return _start.call(this, S, id, next); };
  C.bar=function(S){ if(!S.root || !this.cur) return; if(this.cur.mn) this.mnBar(S); else _bar.call(this, S); this.planIcons(S); };
  C.stop=function(S){ if(this.cur) clearTimeout(this.cur.tm); this.plan=null; this.voice=false; this._r=null; if(this._an){ try{ this._an.disconnect(); }catch(e){} this._an=null; } _stop.call(this, S); };
  C.after=function(S, card){ _after.call(this, S, card); if(this.plan) this.next(S); };
  C.maxMs=function(S){ if(this.cur && this.cur.mn) return this.mnMax(); if(this.cur && this.cur.id==='intro') return 30000; return (S && S.durMs ? S.durMs() : 0) || _max.call(this); };
})();
