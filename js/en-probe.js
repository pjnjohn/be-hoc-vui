'use strict';
/* =========================================================
   🔬 DO1 (bản 203): ĐO HAI NHÓM TỪ – app có giúp bé học từ không? (docs/superpowers/plans/2026-12-18-do-hieu-qua-tieng-anh.md)
   - Chỉ bố mẹ mở (khu bố mẹ), tuỳ chọn, không nhắc. Bé không thấy đúng sai, điểm hay phần trăm. Không âm báo sai. Không gửi gì đi.
   - Nhóm A: từ bé SẼ gặp trong phim/truyện/chant của 3 chủ đề tới. Nhóm B: từ cùng cấp, cùng số âm tiết, KHÔNG có trong nội dung đó.
   - Tuần 0 và từ ngày 21: trò "Chỉ tranh" – nghe từ, chạm 1 trong 4 tranh; mỗi từ hỏi 2 lần ở 2 chỗ khác nhau; "biết" = đúng cả 2 lần.
   - Khi đang đo, từ nhóm B bị giữ (EnProbe.hold) khỏi Gặp từ, Bạn cáo nói nhầm, Ôn vui, Trò Tiếng Anh…; đo xong thì được ưu tiên dạy (EnProbe.prio).
   - store.enProbe = {start, lvl, A, B, t0:{từ:[đúng1, đúng2]}, t3:{…}, end}. Lần đo bỏ dở không lưu gì.
   ========================================================= */
const EnProbe = {
  DAYS:21, PRIO_DAYS:21,
  get(){ return store.get('enProbe', null); },
  /* số ngày từ ngày bắt đầu (ngày dạng YYYY-MM-DD) – test đổi được */
  now(){ return Date.now(); },
  since(day){ return day ? Math.floor((this.now()-new Date(day+'T00:00:00').getTime())/864e5) : 0; },
  active(){ const p=this.get(); return !!(p && p.t0 && !p.t3); },
  due(){ const p=this.get(); return this.active() && this.since(p.start)>=this.DAYS; },
  /* cờ giữ: từ nhóm B không xuất hiện trong trò chơi khi đang đo */
  hold(w){ const p=this.get(); return !!(p && p.t0 && !p.t3 && (p.B || []).includes(String(w).toLowerCase())); },
  held(){ const p=this.get(); return p && p.t0 && !p.t3 ? (p.B || []) : []; },
  /* đo xong: từ nhóm B được ưu tiên dạy (Gặp từ, Ôn vui) trong 3 tuần */
  prio(w){ const p=this.get(); return !!(p && p.t3 && this.since(p.end)<this.PRIO_DAYS && (p.B || []).includes(String(w).toLowerCase())); },
  /* câu hỏi của Trò Tiếng Anh có chứa từ đang giữ không (chữ trong câu, đáp án, lựa chọn) */
  inQ(q){ const H=this.held(); if(!H.length || !q) return false;
    const txt=' '+[q.q, q.a, q.sayEn, q.ansEn, ...(q.opts || [])].map(x=>String(x==null ? '' : x).replace(/<[^>]*>/g, ' ')).join(' ').toLowerCase().replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ')+' ';
    return H.some(w=>txt.includes(' '+w+' ') || txt.includes(' '+w+'s ') || txt.includes(' '+w+'es ')); },
  words(L){ return L.filter(w=>!this.hold(w[1])); },
  /* số âm tiết (ước lượng theo cụm nguyên âm) */
  syl(w){ return String(w).split(' ').reduce((n, x)=>n+Math.max(1, (x.toLowerCase().replace(/e$/, '').match(/[aeiouy]+/g) || []).length), 0); },
  lvN(t){ return t.lvl==='mn' ? 0 : +t.lvl; },
  /* chủ đề bé sẽ học trong 3 tuần tới: chủ đề đang học và 2 chủ đề kế tiếp của cấp, theo học kỳ */
  upcoming(){ const lv=levelNum(), cur=store.get('enwTopic', ''), L=EN_TOPICS.filter(t=>this.lvN(t)===lv).sort((a, b)=>(a.term || 1)-(b.term || 1));
    if(!L.length) return [];
    let i=L.findIndex(t=>t.id===cur); if(i<0) i=Math.max(0, L.findIndex(t=>!t.words.every(w=>EnSeen.n(w[1])>0)));
    return L.slice(i, i+3); },
  /* chữ của mọi nội dung một chủ đề: từ, truyện, chant, mẫu câu, phim */
  text(t){ const S=t.story || {}, parts=[...(t.words || []).map(w=>w[1]+' '+w[2]), ...(S.pages || []).map(p=>p[3]), JSON.stringify(t.chant || ''), ...(t.patterns || []), JSON.stringify(t.frame || ''), ...(t.tpr || []), JSON.stringify(t.slip || '')];
    const F=(typeof EnScene==='object' ? EnScene.all() : []).filter(f=>f && f.topic===t.id);
    F.forEach(f=>{ parts.push((f.keys || []).join(' ')); EnScene.scenesOf(f).forEach(s=>(s.beats || []).forEach(b=>parts.push([b.say, b.ask, b.yes, b.wait, b.narr, ...(b.sing || []), ...((b.choose || []).map(c=>c.say))].filter(Boolean).join(' ')))); });
    return ' '+parts.join(' ').toLowerCase().replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ')+' '; },
  has(txt, w){ return txt.includes(' '+w+' ') || txt.includes(' '+w+'s ') || txt.includes(' '+w+'es '); },
  /* nạp phim của cấp bé và cấp kế (để quét nội dung) rồi chọn từ */
  async pick(){ if(typeof EnScene==='object'){ const lv=levelNum(); const has=n=>EN_TOPICS.some(t=>this.lvN(t)===n);   // chỉ nạp tệp phim của cấp đã có chủ đề
    await Promise.all([lv, lv+1].filter(has).map(n=>EnScene.load(n===0 ? 'mn' : 'g'+n))); }
    return this.pickNow(); },
  pickNow(){ const lv=levelNum(), n=lv===0 ? 4 : 6, U=this.upcoming(), uid=new Set(U.map(t=>t.id));
    const okW=w=>w[0] && w[0][0]!=='#' && /^[a-z][a-z ]*$/.test(w[1]) && EnSeen.n(w[1])===0;   // có tranh (không lấy ô màu), bé chưa gặp
    const pool=EN_TOPICS.filter(t=>{ const x=this.lvN(t); return x===lv || x===lv+1; });
    const near=new Set(U.flatMap(t=>[t.id, ...(t.recycle || [])])), soon=U.concat(EN_TOPICS.filter(t=>near.has(t.id) && !uid.has(t.id))).map(t=>this.text(t)).join(' ');
    const uniq=L=>{ const s=new Set(); return L.filter(w=>!s.has(w[1]) && s.add(w[1])); };
    const A=shuffle(uniq(U.flatMap(t=>t.words.filter(okW).filter(w=>this.has(this.text(t), w[1]))))).slice(0, n);
    const cand=shuffle(uniq(pool.filter(t=>!near.has(t.id)).flatMap(t=>t.words.filter(okW)))).filter(w=>!this.has(soon, w[1]) && !A.some(a=>a[1]===w[1]));
    const B=[]; for(const a of A){ const s=this.syl(a[1]); let i=cand.findIndex(w=>this.syl(w[1])===s && !B.includes(w)); if(i<0) i=cand.findIndex(w=>!B.includes(w)); if(i>=0) B.push(cand[i]); }
    return {A:A.map(w=>w[1]), B:B.map(w=>w[1]), n}; },
  wordOf(w){ for(const t of EN_TOPICS){ const x=t.words.find(y=>y[1]===w); if(x) return [x, t]; } return [null, null]; },
  /* 24 lượt (mầm non 16): mỗi từ 2 lần, vị trí tranh đích khác nhau, không hỏi một từ hai lượt liền nhau */
  plan(words){ const L=[]; words.forEach(w=>{ const a=Math.floor(Math.random()*4); let b=Math.floor(Math.random()*3); if(b>=a) b++; L.push({w, pos:a}, {w, pos:b}); });
    for(let k=0; k<50; k++){ const s=shuffle(L.slice()); if(s.every((x, i)=>!i || s[i-1].w!==x.w)) return s; } return L; },
  /* 3 tranh nhiễu: cùng chủ đề trước, rồi cùng cấp; không lấy từ đang đo */
  foils(w, skip){ const [x, t]=this.wordOf(w), lv=t ? this.lvN(t) : levelNum(), bad=new Set([...skip, w]), okF=y=>y[0] && y[0][0]!=='#' && !bad.has(y[1]) && y[0]!==x[0];
    const same=shuffle(t ? t.words.filter(okF) : []), more=shuffle(EN_TOPICS.filter(z=>Math.abs(this.lvN(z)-lv)<=1).flatMap(z=>z.words.filter(okF)));
    const out=[]; for(const y of same.concat(more)) if(out.length<3 && !out.some(o=>o[0]===y[0])) out.push(y); return out; },
  score(R, L){ return L.filter(w=>R[w] && R[w][0] && R[w][1]).length; },
  /* câu đọc kết quả (mức định sẵn) */
  verdict(p){ const a=this.score(p.t3, p.A)-this.score(p.t0, p.A), b=this.score(p.t3, p.B)-this.score(p.t0, p.B);
    if(b>=2 && b>=a) return tr('Con đang học được nhiều từ ở ngoài app nữa.','Your child is learning many words outside the app too.');
    if(a-b>=2) return tr('App có vẻ giúp con học từ.','The app seems to help your child learn words.');
    return tr('Chưa thấy rõ, bố mẹ có thể đo thêm một đợt.','Not clear yet – you can run another round.'); },
  lines(p){ const r=(R, L)=>`${this.score(R, L)}/${L.length}`, out=[];
    const more=L=>{ const d=this.score(p.t3, L)-this.score(p.t0, L); return d>0 ? tr(`thêm ${d}`, `+${d}`) : tr('không thêm', 'no change'); };
    const one=(vi, en, L)=>tr(`${vi}: tuần 0 biết ${r(p.t0, L)}`, `${en}: week 0 knew ${r(p.t0, L)}`)+(p.t3 ? tr(` → tuần 3 biết ${r(p.t3, L)} (${more(L)}).`, ` → week 3 knew ${r(p.t3, L)} (${more(L)}).`) : '.');
    if(p.t0){ out.push(one('Từ học trong app', 'Words in the app', p.A)); out.push(one('Từ chưa học', 'Words not taught', p.B)); }
    return out; },
  /* một dòng JSON, không tên bé, không âm thanh */
  copyText(p){ return JSON.stringify({lvl:p.lvl, nA:p.A.length, nB:p.B.length, a0:this.score(p.t0, p.A), a3:this.score(p.t3, p.A), b0:this.score(p.t0, p.B), b3:this.score(p.t3, p.B), 'ngày':p.start+(p.end ? '…'+p.end : '')}); },
  /* bố mẹ bấm: chọn từ (lần 1) rồi mở trò; lần 2 dùng lại từ đã chọn */
  run: null,
  async begin(){ const p=this.get(); if(p && p.t0 && !p.t3){ this.run={phase:'t3', A:p.A, B:p.B}; return true; }
    const s=await this.pick(); if(s.A.length<2 || s.B.length<2) return false; this.run={phase:'t0', A:s.A, B:s.B}; return true; },
  save(R){ const r=this.run; if(!r) return; const d=EnSeen.day();
    if(r.phase==='t0') store.set('enProbe', {start:d, lvl:levelNum(), A:r.A, B:r.B, t0:R});
    else { const p=this.get(); if(p){ p.t3=R; p.end=d; store.set('enProbe', p); } }
    this.run=null; },
  reset(){ store.set('enProbe', null); this.run=null; }
};

/* 👆 Chỉ tranh – màn của bé: nghe từ, chạm một trong 4 tranh. Chạm gì cũng chỉ "pop" nhẹ và "Cảm ơn con!" – không màu đúng sai */
function startEnProbe(stage){
  const R0=EnProbe.run; stage.innerHTML='';
  const root=el('div','ew enprobe'); stage.appendChild(root);
  if(!R0){ root.appendChild(el('div','ewbub ewfox', `${typeof enwFox==="function" ? enwFox() : "🦊"}<span>${tr('Bố mẹ mở trò này ở khu bố mẹ nhé!','Open this from the parents\' area.')}</span>`)); return null; }
  const words=R0.A.concat(R0.B), L=EnProbe.plan(words), R={}; let i=0, alive=true, busy=false;
  const bub=el('div','ewbub ewfox', `${typeof enwFox==="function" ? enwFox() : "🦊"}<span>${tr('Con nghe rồi chạm vào tranh nhé!','Listen, then tap the picture!')}</span>`);
  const dots=el('div','ewdots enpdots'), hear=el('button','btn enphear','🔊'), grid=el('div','enpgrid');
  hear.setAttribute('aria-label', tr('Nghe lại','Listen again')); hear.onclick=()=>{ sfx.tap(); stopSpeech(); speakRaw(L[i].w, 'en'); };
  for(let k=0; k<L.length; k+=4) dots.appendChild(el('i'));
  root.append(bub, hear, grid, dots);
  const show=()=>{ if(!alive) return; if(i>=L.length) return finish();
    [...dots.children].forEach((d, j)=>d.classList.toggle('on', j<=Math.floor(i/4)));
    const it=L[i], [x]=EnProbe.wordOf(it.w), F=EnProbe.foils(it.w, words), cells=F.slice(); cells.splice(it.pos, 0, x); grid.innerHTML=''; busy=false;
    cells.forEach((c, j)=>{ const b=el('button','enpopt', enwPic(c, 'enppic')); b.dataset.pos=j; if(c===x) b.dataset.t='1';
      b.onclick=()=>{ if(busy) return; busy=true; sfx.pop(); animateOnce(b, 'pulse1');
        (R[it.w]=R[it.w] || []).push(c===x ? 1 : 0); i++;
        say(tr('Cảm ơn con!','Thank you!')); setTimeout(show, 700); };
      grid.appendChild(b); });
    setTimeout(()=>{ if(alive) speakRaw(it.w, 'en'); }, 250); };
  const finish=()=>{ grid.innerHTML=''; hear.remove(); const out={}; words.forEach(w=>{ out[w]=(R[w] || [0, 0]).slice(0, 2); }); EnProbe.save(out); Music.unhush('probe');
    bub.lastChild.textContent=tr('Xong rồi! Cảm ơn con nhiều!','All done! Thank you so much!'); say(tr('Xong rồi! Cảm ơn con nhiều!','All done! Thank you so much!')); root.dataset.done='1';
    const b=el('button','btn enpend','🏠 '+tr('Về nhà','Home')); b.onclick=()=>{ sfx.tap(); goHome(); }; root.appendChild(b); };
  Music.hush('probe');   // đang đo: chỉ nghe tiếng của từ
  show();
  /* thoát giữa chừng: không lưu gì – bố mẹ đo lại sau */
  return ()=>{ alive=false; Music.unhush('probe'); if(root.dataset.done!=='1') EnProbe.run=null; };
}
GAMES.enprobe = {ic:'👆', vi:'Chỉ tranh', en:'Point to it', bg:'#7e9cc7', start:startEnProbe, mascot:false};
