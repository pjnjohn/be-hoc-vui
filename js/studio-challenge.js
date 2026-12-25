'use strict';
/* =========================================================
   🎯 STUDIO – MẪU THỬ THÁCH HỌC CÓ NHỊP (bản 274, TK2 – docs/superpowers/plans/2026-12-21-tk-studio-kieu-tiktok.md)
   Mỗi mẫu: tên, bài nhạc (STUDIO_TUNES), số phách, kịch bản [{beat, text, card, en}] – chữ và hình hiện đúng phách,
   nảy theo nhịp, vẽ lên canvas nên có trong clip. Phách lấy từ đồng hồ nhạc của Studio (A.t0 + k·beat), không đếm bằng setTimeout.
   Đếm nhịp vào: đếm ngược SD2 dài đúng 4 phách. Hết kịch bản thì clip tự dừng (durMs).
   ⚠ CHỜ DUYỆT: danh sách 6 mẫu dưới đây là bản tạm theo kế hoạch, chờ chủ dự án duyệt nội dung.
   Tiền tố CSS: sdc-
   ========================================================= */
const STUDIO_CHALLENGES = [
  {id:'words3', ic:'🔤', vi:'Đọc 3 từ tiếng Anh', en:'Say 3 English words', tune:'bouncy', beats:14},
  {id:'twister', ic:'👅', vi:'Uốn lưỡi', en:'Tongue twister', tune:'party', beats:14,
    cues:[{beat:0, card:'🍲', text:'Nồi đồng nấu ốc, nồi đất nấu ếch.'}, {beat:6, card:'🐚', text:'She sells seashells by the seashore.', en:true}, {beat:12, card:'🎉', text:'Giỏi quá! · Well done!'}]},
  {id:'rhyme', ic:'🎶', vi:'Đồng dao', en:'Folk rhyme', tune:'forest', beats:18,
    cues:[{beat:0, card:'🐘', text:'Con voi con voi'}, {beat:4, card:'👃', text:'Cái vòi đi trước'}, {beat:8, card:'🦶', text:'Hai chân trước đi trước'}, {beat:12, card:'🐾', text:'Hai chân sau đi sau'}, {beat:16, card:'👏', text:'Vỗ tay nào!'}]},
  {id:'animal', ic:'🐾', vi:'Đố con vật', en:'Animal riddle', tune:'adventure', beats:16,
    cues:[{beat:0, card:'❓', text:'Con gì kêu "meo meo"?'}, {beat:3, card:'🐱', text:'Con mèo! · Cat!'}, {beat:5, card:'❓', text:'Con gì kêu "ò ó o"?'}, {beat:8, card:'🐓', text:'Con gà trống! · Rooster!'}, {beat:10, card:'❓', text:'Bé làm con gì? Mọi người đoán nhé!'}, {beat:14, card:'🎉', text:'Đó là con gì nhỉ?'}]},
  {id:'dance', ic:'💃', vi:'Nhảy theo lời', en:'Dance to the words', tune:'disco', beats:12,
    cues:[{beat:0, card:'👏', text:'Vỗ tay · Clap'}, {beat:2, card:'🔄', text:'Xoay · Turn'}, {beat:4, card:'🦘', text:'Nhảy · Jump'}, {beat:6, card:'👏', text:'Vỗ tay · Clap'}, {beat:8, card:'🙌', text:'Giơ tay · Hands up'}, {beat:10, card:'⭐', text:'Tạo dáng! · Pose!'}]},
  {id:'story3', ic:'📖', vi:'Kể 3 cảnh', en:'Tell 3 scenes', tune:'sea', beats:24,
    cues:[{beat:0, card:'🌅', text:'Mở đầu: Ngày xưa có một…'}, {beat:8, card:'⚡', text:'Có chuyện: Bỗng nhiên…'}, {beat:16, card:'🌈', text:'Kết thúc: Cuối cùng…'}]}
];
const StudioChallenge = {
  cur:null, cues:null, t0:0, log:[], _i:-1, _rec:null,
  /* 3 từ trong chủ đề tiếng Anh bé đang học (enwTopic), mỗi từ 4 phách */
  words3(){ const id=store.get('enwTopic', '') || 'animals', T=typeof EN_TOPICS==='object' ? (EN_TOPICS.find(t=>t.id===id) || EN_TOPICS[0]) : null;
    const W=T ? T.words.slice().sort(()=>Math.random()-0.5).slice(0, 3) : [['🐱','cat'],['🐶','dog'],['🦆','duck']];
    this.topic=T ? T.id : ''; return W.map((w, i)=>({beat:i*4, card:w[0], text:w[1], en:true, word:w[1]})).concat([{beat:12, card:'🎉', text:'Super! · Giỏi quá!'}]); },
  script(c){ return c.id==='words3' ? this.words3() : c.cues; },
  lenMs(S){ return this.cur ? Math.round((this.cur.beats+1)*S.beat*1000) : 0; },
  /* bảng chọn mẫu – nút to có hình, đọc tên hai thứ tiếng (không phải hộp thoại chặn màn: có nút × và chạm ngoài để đóng) */
  open(S){
    if(!S.root || (S.rec && S.rec.state!=='idle') || S.root.querySelector('.sdc-pick')) return;
    S.enter('chal');
    const p=el('div','sdc-pick sd-libv'), g=el('div','sdc-grid'), x=el('button','sdc-x','✕'); x.setAttribute('aria-label', tr('Đóng','Close'));
    p.appendChild(el('div','sdc-head', `🎯 ${tr('Thử thách','Challenges')}`));
    STUDIO_CHALLENGES.forEach(c=>{ const b=el('button','sdc-card', `<span>${c.ic}</span><b>${c.vi}</b><i>${c.en}</i>`); b.dataset.id=c.id; b.setAttribute('aria-label', c.vi+' · '+c.en);
      b.onclick=()=>{ sfx.tap(); this.start(S, c.id); }; g.appendChild(b); });
    if(typeof StudioTalk==='object'){ const t=el('button','sdc-card sdc-talk', `<span>🗣️</span><b>${'Đồ vật biết nói'}</b><i>Talking things</i>`); t.dataset.id='talk'; t.setAttribute('aria-label', 'Đồ vật biết nói · Talking things');   /* bản 278 (TK4) */
      t.onclick=()=>{ sfx.tap(); StudioTalk.start(S); }; g.appendChild(t); }
    if(typeof StudioDuet==='object' && StudioDuet.on()){ const d=el('button','sdc-card sdu-card0', `<span>👯</span><b>${'Song ca'}</b><i>Duet</i>`); d.dataset.id='duet'; d.setAttribute('aria-label', 'Song ca · Duet');   /* bản 282 (TK5): bố mẹ bật */
      d.onclick=()=>{ sfx.tap(); StudioDuet.open(S); }; g.appendChild(d); }
    x.onclick=()=>{ sfx.tap(); p.remove(); };
    p.append(x, g); S.root.appendChild(p); say(biSay('Chọn một thử thách nhé', 'Pick a challenge'));
  },
  start(S, id){
    const c=STUDIO_CHALLENGES.find(x=>x.id===id); if(!c) return; S.root.querySelectorAll('.sdc-pick').forEach(x=>x.remove());
    if(this._tuneBefore==null) this._tuneBefore=S._tune;
    this.cur=c; this.cues=this.script(c); this._i=-1; this.log=[]; this._rec=null; this.t0=S.time();
    if(S._tune!==c.tune) S.tune(c.tune);
    this.chip(S); say(biSay(c.vi, c.en)); S.note('Bấm nút quay, đếm 3 – 2 – 1 rồi làm theo chữ nhé!','Press record, count 3 – 2 – 1, then follow the words!');
  },
  chip(S){ S.root.querySelectorAll('.sdc-chip').forEach(x=>x.remove()); if(!this.cur) return;
    const k=el('div','sdc-chip', `<span>${this.cur.ic}</span><b>${tr(this.cur.vi, this.cur.en)}</b>`), x=el('button','sdc-close','✕'); x.setAttribute('aria-label', tr('Thôi thử thách','End challenge'));
    x.onclick=()=>{ sfx.tap(); if(S.rec && S.rec.state!=='idle' && S.rec.state!=='review') return; this.close(S); }; k.appendChild(x); S.root.appendChild(k); },
  close(S){ if(!this.cur) return; this.cur=null; this.cues=null; this._rec=null; if(S && S.root) S.root.querySelectorAll('.sdc-chip,.sdc-pick').forEach(x=>x.remove());
    const b=this._tuneBefore; this._tuneBefore=null; if(S && b && b!==S._tune) S.tune(b); },
  reset(){ this.cur=null; this.cues=null; this._rec=null; this._tuneBefore=null; this.log=[]; },
  /* phách: lúc quay, gốc là phách nhạc đầu tiên từ lúc bắt đầu ghi; lúc chưa quay, kịch bản chạy vòng để bé xem trước */
  beatNow(S){ const r=S.rec, A=S.audio, b=S.beat, now=S.time();
    if(r && r.state==='rec'){ if(this._rec!==r){ this._rec=r; this._i=-1; this.log=[]; this.t0=A && A.src ? Math.ceil(now/b-0.02)*b : now; /* có nhạc: bám phách nhạc kế tiếp */ } return (now-this.t0)/b; }
    if(this._rec && (!r || r.state!=='rec')) this._rec=null;
    const L=this.cur.beats; return (((now-this.t0)/b)%L+L)%L; },
  cueAt(k){ const C=this.cues; let i=-1; for(let j=0;j<C.length;j++) if(C[j].beat<=k+1e-6) i=j; return i; },
  draw(ctx, W, H, S){
    if(!this.cur || !this.cues) return; const k=this.beatNow(S), i=this.cueAt(k); if(i<0) return;
    const recOn=!!(S.rec && S.rec.state==='rec');
    if(recOn && i!==this._i){ this._i=i; this.log.push({i, t:S.time(), due:this.t0+this.cues[i].beat*S.beat}); }
    const c=this.cues[i], m=Math.min(W, H), ph=k-Math.floor(k), pop=1+0.1*Math.max(0, 1-ph*3), fresh=Math.min(1, (k-c.beat)*4);
    ctx.save(); ctx.textAlign='center'; ctx.textBaseline='middle';
    // nhãn trên: tên bé · tên mẫu – chỉ lúc quay (vào clip); lúc xem trước đã có nhãn DOM .sdc-chip
    if(recOn){ const name=(settings.callName && settings.callName!=='con') ? settings.callName+' · ' : '', top=name+this.cur.ic+' '+tr(this.cur.vi, this.cur.en);
    ctx.font=`800 ${Math.round(m*0.034)}px system-ui, sans-serif`; const tw=ctx.measureText(top).width+m*0.06, ty=H*0.07;
    ctx.fillStyle='rgba(255,255,255,.9)'; this.rr(ctx, W/2-tw/2, ty-m*0.035, tw, m*0.07, m*0.035); ctx.fill(); ctx.fillStyle='#3d3262'; ctx.fillText(top, W/2, ty+1); }
    // thẻ giữa dưới: hình to + chữ, nảy theo phách
    const wide=W>H*1.1, cx=wide ? W*0.37 : W/2, cy=H*0.7, cw=wide ? Math.min(W*0.52, m*0.95) : Math.min(W*0.86, m*0.95);   /* màn ngang: tránh cột nút bên phải */
    ctx.translate(cx, cy); ctx.scale(pop*(0.85+0.15*fresh), pop*(0.85+0.15*fresh)); ctx.globalAlpha=0.4+0.6*fresh;
    let fs=Math.round(m*(c.text.length>28 ? 0.042 : 0.056)); ctx.font=`800 ${fs}px system-ui, sans-serif`; while(ctx.measureText(c.text).width>cw-m*0.08 && fs>12){ fs-=2; ctx.font=`800 ${fs}px system-ui, sans-serif`; }
    const ch=m*0.26; ctx.fillStyle=c.en ? 'rgba(232,244,255,.94)' : 'rgba(255,246,230,.94)'; this.rr(ctx, -cw/2, -ch/2, cw, ch, m*0.04); ctx.fill();
    ctx.strokeStyle=c.en ? '#7fb3e8' : '#f0b45a'; ctx.lineWidth=Math.max(3, m*0.008); ctx.stroke();
    ctx.font=`${Math.round(m*0.1)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.fillText(c.card, 0, -ch*0.18);
    ctx.font=`800 ${fs}px system-ui, sans-serif`; ctx.fillStyle='#2e2550'; ctx.fillText(c.text, 0, ch*0.27);
    ctx.restore();
    // chấm phách nhỏ dưới thẻ (thấy nhịp)
    if(recOn){ const n=this.cur.beats, w=Math.min(W*0.8, n*m*0.03), y=cy+m*0.17; ctx.save(); for(let j=0;j<n;j++){ ctx.fillStyle=j<=k ? '#8e6bb5' : 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(cx-w/2+(j+0.5)*w/n, y, m*0.008, 0, Math.PI*2); ctx.fill(); } ctx.restore(); }
  },
  rr(x, a, b, w, h, r){ x.beginPath(); if(x.roundRect) x.roundRect(a, b, w, h, r); else x.rect(a, b, w, h); }
};
