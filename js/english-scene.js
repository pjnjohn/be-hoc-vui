'use strict';
/* =========================================================
   🎬 HOẠT CẢNH / PHIM CÓ PHỤ ĐỀ (bản 186 – Bản E2; bản 199 – PHIM0: bộ máy phim v2 + 🎬 Rạp phim)
   - Bộ máy diễn KỊCH BẢN DỮ LIỆU trên canvas: nhân vật (emoji) đứng trên nền vẽ bằng code, làm động tác (ACTS), cầm/đưa đồ vật.
   - Không có tệp âm thanh: mọi câu đọc bằng giọng AI Piper trong máy (AIVoiceEn) hoặc giọng máy.
   - Kịch bản nằm ở js/en-scenes/<cấp>.js (mn, g1…), CHỈ nạp khi bé mở cửa 🎬 (không nạp lúc khởi động); service worker giữ lại sau lần mở đầu.
   - Phụ đề tiếng Anh sáng từng chữ theo giọng; chạm một chữ (hoặc tranh từ khoá khi tắt phụ đề): phim dừng, nghe chữ + nghĩa tiếng Việt + IPA, rồi đọc lại câu.
   - Không âm báo sai, không ⭐, không đếm ngược, không tự phát phim tiếp.
   Định dạng cũ: { id, topic, keys, cast, bg, props, beats, tips } – vẫn chạy.
   Định dạng mới (PHIM0): { id, topic, kind:'film', lvl, series, ep, title, keys, props, scenes:[{bg, cast, beats}], tips }
   Nhịp: {who, say, act, vi, together} | {who, ask, tap, yes} | {who, wait:'Cat! Meow!'} | {who, do:'cat'} | {who, choose:[{pic, say}]}
         | {narr:'…', vi} | {sing:['…'], move:'clap'}
   Động tác: ACTS + enter, exit, feel:sad|surprised|sleepy|think
   ========================================================= */
const EnScene = {
  ACTS:['hold','fly','hug','wave','run','jump','point','show','hide','happy','eat','dance','sleep','touch','give','enter','exit','feel'],
  BGS:['room','park','kitchen','class','farm','night','home','river','beach','shop','garden','street','bedroom'],
  CAST:{nam:'👦', mai:'👧', bear:'🐻', bunny:'🐰', cat:'🐱', fox:'🦊', mom:'👩', dad:'👨', baby:'👶', dog:'🐶', bird:'🐦', duck:'🦆', monkey:'🐵', grandma:'👵', grandpa:'👴', frog:'🐸'},
  FACES:{cat:{sad:'😿', surprised:'🙀', happy:'😺', sleepy:'😺', think:'😺'}},
  BUBBLE:{sad:'💧', surprised:'❗', sleepy:'💤', think:'💭'},
  /* thời gian chờ bé (ms) – test thu nhỏ được */
  T:{wait:[7000, 4000], ask:[3500, 6000], do:6000, sing:3000, choose:9000, stop:5000, again:3000, pass:1500},
  /* GC1 (bản 222): phim dừng hỏi bé ít thôi. Mức theo bé (trang bố mẹ): 'normal' (mặc định) / 'few' (1 lần) / 'off' (không dừng).
     Chế độ tối (giờ ngủ) và opt.bed: luôn không dừng */
  askMode(opt={}){ if(opt.bed || document.documentElement.dataset.mode==='dark') return 'off'; const m=store.get('filmAsk', 'normal'); return ['normal','few','off'].includes(m) ? m : 'normal'; },
  isStop(b){ return !!(b && (b.ask || b.wait || b.do || b.choose)); },
  /* dòng thời gian ước tính (giây) của từng nhịp – cùng công thức với tools/en_film_check.mjs */
  timeline(sc){ const l=this.lvlOf(sc), n=l==='mn' ? 0 : +l, wpm=n===0 ? 75 : n<=3 ? 90 : n<=5 ? 100 : n<=9 ? 120 : 150, out=[]; let t=0;   // tốc độ như RULES của en_film_check
    const lines=b=>[b.say, b.ask, b.yes, b.wait, b.narr, ...(b.sing || []), ...((b.choose || []).map(c=>c.say))].filter(Boolean);
    this.scenesOf(sc).forEach((s, si)=>{ if(si) t+=1; (s.beats || []).forEach(b=>{ out.push({b, t}); const L=lines(b); t+=L.reduce((a, x)=>a+String(x).split(/\s+/).filter(Boolean).length, 0)/wpm*60+L.length*2; }); });
    return {beats:out, total:t}; },
  /* chọn các nhịp thật sự dừng chờ bé: tối đa 2 (tập ≤ 4 phút) hoặc 3, cách nhau ≥ 60 giây, tránh 30 giây đầu và 20 giây cuối;
     ưu tiên câu hỏi chạm (ask), rồi choose, do, wait. Xem lại: 1 lần. Các nhịp còn lại diễn kiểu "không dừng" */
  askPlan(sc, mode='normal', again=false){ const {beats, total}=this.timeline(sc);
    let max=mode==='off' ? 0 : mode==='few' ? 1 : total<=240 ? 2 : 3; if(again) max=Math.min(max, 1);
    const rank=b=>b.ask ? 0 : b.choose ? 1 : b.do ? 2 : 3;
    const C=beats.filter(x=>this.isStop(x.b) && x.t>=30 && x.t<=total-20).sort((a, b)=>rank(a.b)-rank(b.b) || a.t-b.t), pick=[];
    for(const c of C){ if(pick.length>=max) break; if(pick.every(p=>Math.abs(p.t-c.t)>=60)) pick.push(c); }
    return new Set(pick.map(p=>p.b)); },
  /* nhịp together: bé nhỏ (mầm non – lớp 3) cần chờ lâu hơn (bằng lần chờ thứ hai của wait); lớp 4+ giữ 2,2 giây */
  togetherMs(lvl){ return (lvl==='mn' ? 0 : +lvl)<=3 ? this.T.wait[1] : 2200; },
  runs:0,   // số phim xem hết trong buổi này (mầm non: 3 phim liền thì cáo gợi ý đi chơi)
  loaded:{},
  file(t){ return t.lvl==='mn' ? 'mn' : 'g'+t.lvl; },
  load(name){ if(this.loaded[name]) return this.loaded[name];
    return (this.loaded[name]=new Promise(res=>{ const s=document.createElement('script'); s.src='js/en-scenes/'+name+'.js'; s.onload=()=>res(true); s.onerror=()=>{ delete this.loaded[name]; res(false); }; document.head.appendChild(s); })); },
  of(id){ return typeof window.EN_SCENES==='object' && window.EN_SCENES ? window.EN_SCENES[id] || null : null; },
  all(){ return typeof window.EN_SCENES==='object' && window.EN_SCENES ? Object.values(window.EN_SCENES) : []; },
  async forTopic(t){ await this.load(this.file(t)); return this.of(t.id); },
  seen(id){ const o=store.get('enScn', {}) || {}; return (o[id] || []).length; },
  /* PHIM2 (bản 202): mỗi chủ đề có thể nhiều phim – phim 1 có khoá = id chủ đề (sổ cũ giữ nguyên), phim khác ghi theo id riêng */
  key(sc){ return !sc ? '' : this.of(sc.topic)===sc || !sc.id ? sc.topic : sc.id; },
  mark(id, film){ const o=store.get('enScn', {}) || {}, d=EnSeen.day(), k=film || id;
    for(const x of new Set([id, k])) o[x]=(o[x] || []).filter(y=>y!==d).concat(d).slice(-10); store.set('enScn', o);
    const v=store.get('enFilmViews', {}) || {}; v[k]=(v[k] || 0)+1; store.set('enFilmViews', v);
    const day=store.get('enFilmDay', null) || {}; store.set('enFilmDay', day.d===d ? {d, n:(day.n || 0)+1} : {d, n:1}); },
  views(id){ return (store.get('enFilmViews', {}) || {})[id] || 0; },
  /* bố mẹ giới hạn số phim mỗi ngày (0 = không giới hạn) */
  dayFull(){ const m=+settings.enFilmMax || 0; if(!m) return false; const day=store.get('enFilmDay', null) || {}; return day.d===EnSeen.day() && (day.n || 0)>=m; },
  /* cấp của phim: lvl ghi trong phim, không có thì theo chủ đề */
  lvlOf(sc){ if(sc.lvl!=null) return sc.lvl; const t=typeof EN_TOPICS!=='undefined' && EN_TOPICS.find(x=>x.id===sc.topic); return t ? t.lvl : 1; },
  /* luật theo giai đoạn (kế hoạch PHIM): phụ đề, câu tiếng Việt, tốc độ Piper */
  phase(lvl){ const g=lvl==='mn' ? 0 : (+lvl || 1);
    return g===0 ? {cap:false, vi:false, scale:1.3} : g<=3 ? {cap:true, vi:false, scale:1.2} : g<=5 ? {cap:true, vi:true, scale:1.0}
      : g<=7 ? {cap:true, vi:true, scale:0.95} : g<=9 ? {cap:true, vi:false, scale:0.95} : {cap:true, vi:false, scale:0.9}; },
  capOn(sc){ const v=settings.enCap; return v==='on' ? true : v==='off' ? false : this.phase(this.lvlOf(sc)).cap; },
  viOn(sc){ const v=settings.enSubVi; return v===true || v==='on' ? true : v===false || v==='off' ? false : this.phase(this.lvlOf(sc)).vi; },
  /* tốc độ đọc của phim; công tắc "đọc chậm" của bố mẹ vẫn dùng: tắt thì không chậm hơn 1,0; bật thì ít nhất 1,3 */
  scaleOf(sc){ let s=this.phase(this.lvlOf(sc)).scale; if(settings.enSlow===false) s=Math.min(s, 1.0); if(settings.enSlow===true) s=Math.max(s, 1.3); return s; },
  scenesOf(sc){ return Array.isArray(sc.scenes) && sc.scenes.length ? sc.scenes : [{bg:sc.bg, cast:sc.cast || ['fox'], beats:sc.beats || []}]; },
  /* hình của một từ: props của cảnh → từ của chủ đề (emoji hoặc '#màu'); không phải chữ a–z thì coi là emoji sẵn */
  pic(sc, k){ if(sc.props && sc.props[k]) return sc.props[k]; if(!/^[a-z][a-z ']*$/i.test(String(k))) return String(k);
    for(const t of EN_TOPICS){ const w=t.words.find(x=>x[1]===k); if(w) return w[0]; } return '⭐'; },
  picHtml(p){ return p[0]==='#' ? `<i class="ewsw" style="background:${p}"></i>` : `<span>${p}</span>`; },
  phrase(k){ for(const t of EN_TOPICS){ const w=t.words.find(x=>x[1]===k); if(w) return w[2] && w[0][0]!=='#' ? w[2] : k; } return k; },
  /* EW2 (bản 208): nền vẽ kiểu cover – giữ tỉ lệ 16:9 của tranh, phủ kín khung, canh đáy (sàn ở dưới); khung dọc/vuông không bị kéo méo */
  BG_RATIO:16/9, lastBg:null,
  paintCover(ctx, W, H, name, t, par=0){ const R=this.BG_RATIO; let vw=W, vh=W/R; if(vh<H){ vh=H; vw=H*R; }
    ctx.save(); ctx.translate((W-vw)/2, H-vh); if(t==null) this.paintBg(ctx, vw, vh, name); else this.paintScene(ctx, vw, vh, name, t, par); ctx.restore(); this.lastBg=[vw, vh]; },
  /* EW4 (bản 210): NỀN TRANH PASTEL NHIỀU LỚP – vẽ bằng code, phẳng, ít chi tiết nhỏ, không chữ.
     Lớp: trời → xa (đồi, phố xa) → giữa (nhà, cây, đồ đạc) → đất (cỏ, sàn, cát). Lớp tĩnh 'far' (trời + xa) và 'near' (giữa + đất)
     vẽ một lần vào canvas ẩn theo cỡ khung rồi giữ lại (tối đa 3 nền); mỗi khung hình chỉ dán hai ảnh đó cộng ≤ 2 thứ chuyển động chậm. */
  BG_MOV:{park:['clouds', 'sway'], farm:['clouds'], river:['clouds', 'water'], beach:['clouds', 'water'], garden:['clouds', 'flowers'], street:['clouds'],
    night:['stars'], bedroom:['stars'], room:['clouds'], home:[], kitchen:['clouds'], class:[], shop:[]},
  GROUND:0.72, bgPaints:0, bgCache:new Map(),
  layers(name, W, H){ const d=Math.min(2, window.devicePixelRatio || 1), k=name+'|'+Math.round(W)+'x'+Math.round(H)+'@'+d; let L=this.bgCache.get(k);
    if(L){ this.bgCache.delete(k); this.bgCache.set(k, L); return L; }
    const mk=()=>{ const w=Math.max(1, Math.ceil(W*d)), h=Math.max(1, Math.ceil(H*d)); return typeof OffscreenCanvas!=='undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), {width:w, height:h}); };
    const far=mk(), near=mk(); this.bgPaints++;
    for(const [c, l] of [[far, 'far'], [near, 'near']]){ const x=c.getContext('2d'); x.scale(d, d); this.paintLayer(x, W, H, name, l); }
    L={far, near}; this.bgCache.set(k, L);
    while(this.bgCache.size>3){ const o=this.bgCache.keys().next().value, v=this.bgCache.get(o); v.far.width=0; v.near.width=0; this.bgCache.delete(o); }   // trả bộ nhớ
    return L; },
  /* vẽ nền trong phim: par = độ lệch máy quay (px) → lớp xa trôi 0,5× */
  paintScene(ctx, W, H, name, t, par=0){ const n=this.BG_MOV[name] ? name : 'room', L=this.layers(n, W, H), gy=H*this.GROUND;
    ctx.save(); ctx.translate(W/2+par*0.5, gy); ctx.scale(1.06, 1.06); ctx.translate(-W/2, -gy); ctx.drawImage(L.far, 0, 0, W, H); this.paintMov(ctx, W, H, n, t, 'back'); ctx.restore();
    ctx.drawImage(L.near, 0, 0, W, H); this.paintMov(ctx, W, H, n, t, 'front'); },
  /* nền tĩnh (ảnh bìa, xem trước): đủ 4 lớp, vật động đứng yên */
  paintBg(ctx, W, H, name){ const n=this.BG_MOV[name] ? name : 'room'; this.paintLayer(ctx, W, H, n, 'far'); this.paintMov(ctx, W, H, n, 0, 'back'); this.paintLayer(ctx, W, H, n, 'near'); this.paintMov(ctx, W, H, n, 0, 'front'); },
  WIN:{room:[0.07, 0.12, 0.22, 0.3], kitchen:[0.38, 0.1, 0.24, 0.24], bedroom:[0.08, 0.12, 0.2, 0.28], home:[0.38, 0.12, 0.2, 0.26], class:[0.05, 0.14, 0.14, 0.26], shop:[0, 0, 0, 0]},
  paintLayer(x, W, H, name, layer){
    const gy=H*this.GROUND, F=layer==='far';
    const rect=(a, b, w, h, c)=>{ x.fillStyle=c; x.fillRect(a*W, b*H, w*W, h*H); };
    const rr=(a, b, w, h, r, c)=>{ x.fillStyle=c; x.beginPath(); const R=Math.min(r*H, w*W/2, h*H/2); if(x.roundRect) x.roundRect(a*W, b*H, w*W, h*H, R); else x.rect(a*W, b*H, w*W, h*H); x.fill(); };
    const circ=(a, b, r, c)=>{ x.fillStyle=c; x.beginPath(); x.arc(a*W, b*H, r*H, 0, 7); x.fill(); };
    const ell=(a, b, rx, ry, c)=>{ x.fillStyle=c; x.beginPath(); x.ellipse(a*W, b*H, rx*W, ry*H, 0, 0, 7); x.fill(); };
    const sky=(a, b)=>{ const g=x.createLinearGradient(0, 0, 0, gy); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle=g; x.fillRect(0, 0, W, H); };
    const sun=(a=0.84, b=0.17)=>{ circ(a, b, 0.14, 'rgba(255,232,150,.28)'); circ(a, b, 0.075, '#ffe08a'); };
    const hills=(y, amp, c, n=3, ph=0)=>{ x.fillStyle=c; x.beginPath(); x.moveTo(0, H); for(let i=0;i<=40;i++){ const u=i/40; x.lineTo(u*W, (y-amp*(0.5+0.5*Math.sin(u*Math.PI*n+ph)))*H); } x.lineTo(W, H); x.fill(); };
    const ground=(c, y=this.GROUND, curve=0.015)=>{ x.fillStyle=c; x.beginPath(); x.moveTo(0, y*H); x.quadraticCurveTo(W*0.5, (y-curve)*H, W, y*H); x.lineTo(W, H); x.lineTo(0, H); x.fill(); };
    const tri=(pts, c)=>{ x.fillStyle=c; x.beginPath(); x.moveTo(pts[0]*W, pts[1]*H); for(let i=2;i<pts.length;i+=2) x.lineTo(pts[i]*W, pts[i+1]*H); x.fill(); };
    const tree=(a, b, s, c='#86c97a', c2='#6fb565')=>{ rr(a-0.012*s, b-0.2*s, 0.024*s, 0.2*s, 0.01, '#a77d5e'); circ(a, b-0.25*s, 0.11*s, c); circ(a-0.05*s, b-0.2*s, 0.08*s, c2); circ(a+0.05*s, b-0.21*s, 0.08*s, c); };
    const bush=(a, b, s, c='#7fc070')=>{ circ(a-0.03*s, b, 0.05*s, c); circ(a+0.02*s, b-0.02*s, 0.06*s, c); circ(a+0.06*s, b+0.005, 0.045*s, c); };
    const wall=(c, dot, kind='dot')=>{ x.fillStyle=c; x.fillRect(0, 0, W, gy); x.fillStyle=dot;
      for(let i=0, r=0; i*0.07<1.05; i++) for(let j=0; j*0.1<this.GROUND; j++){ const a=(i*0.07+(j%2)*0.035)*W, b=(0.05+j*0.1)*H;
        if(kind==='stripe'){ if(j===0) x.fillRect(a, 0, W*0.012, gy); } else if(kind==='star'){ x.beginPath(); for(let k=0;k<5;k++){ const an=k*1.2566-1.57; x.lineTo(a+Math.cos(an)*H*0.012, b+Math.sin(an)*H*0.012); } x.fill(); } else { x.beginPath(); x.arc(a, b, H*0.007, 0, 7); x.fill(); } }
      rect(0, this.GROUND-0.035, 1, 0.035, 'rgba(255,255,255,.45)'); };   // giấy dán tường rất nhạt + nẹp chân tường
    const floor=(c, line='rgba(140,95,60,.13)')=>{ rect(0, this.GROUND, 1, 1-this.GROUND, c); x.strokeStyle=line; x.lineWidth=Math.max(1, H*0.004); for(let i=1;i<4;i++){ const y=gy+(H-gy)*i*i/16*1.6; x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); } };
    const win=(skyA, skyB)=>{ const [a, b, w, h]=this.WIN[name]; rr(a-0.008, b-0.014, w+0.016, h+0.028, 0.02, '#fff8ef'); const g=x.createLinearGradient(0, b*H, 0, (b+h)*H); g.addColorStop(0, skyA); g.addColorStop(1, skyB); x.fillStyle=g; x.fillRect(a*W, b*H, w*W, h*H);
      if(name!=='bedroom'){ x.fillStyle='#c5e6b8'; x.beginPath(); x.ellipse((a+w*0.5)*W, (b+h)*H, w*0.7*W, h*0.25*H, 0, Math.PI, 0); x.fill(); } };
    const frame=()=>{ const [a, b, w, h]=this.WIN[name]; x.fillStyle='#fff8ef'; x.fillRect((a+w/2)*W-H*0.006, b*H, H*0.012, h*H); x.fillRect(a*W, (b+h/2)*H-H*0.006, w*W, H*0.012); };
    const curtain=c=>{ const [a, b, w, h]=this.WIN[name]; for(const s of [0, 1]){ x.fillStyle=c; x.beginPath(); const e=(a+s*w)*W, o=(s ? 1 : -1)*w*0.22*W; x.moveTo(e-o*0.4, (b-0.03)*H); x.lineTo(e+o, (b-0.03)*H); x.quadraticCurveTo(e+o*0.2, (b+h*0.6)*H, e+o*0.9, (b+h+0.05)*H); x.lineTo(e-o*0.4, (b+h+0.05)*H); x.fill(); } };
    const P={
      park(){ if(F){ sky('#bfe6ff', '#eef9ff'); sun(); hills(0.6, 0.07, '#d3ecc6', 2.5, 0.6); hills(0.66, 0.05, '#bfe3ae', 3.5, 2); tree(0.9, 0.62, 0.55, '#a9d99a', '#97cf89'); return; }
        ground('#a5d98f'); x.fillStyle='#efe2c4'; x.beginPath(); x.moveTo(W*0.42, gy); x.quadraticCurveTo(W*0.3, H*0.86, W*0.18, H); x.lineTo(W*0.55, H); x.quadraticCurveTo(W*0.55, H*0.84, W*0.5, gy); x.fill();
        rr(0.11, 0.5, 0.022, 0.22, 0.01, '#a77d5e'); bush(0.03, 0.72, 1.2); bush(0.95, 0.73, 1); rr(0.74, 0.62, 0.16, 0.03, 0.01, '#c7936a'); rr(0.75, 0.65, 0.012, 0.07, 0, '#a77d5e'); rr(0.88, 0.65, 0.012, 0.07, 0, '#a77d5e'); rr(0.74, 0.56, 0.16, 0.025, 0.01, '#c7936a'); },
      farm(){ if(F){ sky('#c6e8ff', '#f1faff'); sun(0.16, 0.16); hills(0.6, 0.06, '#dcefc8', 2, 1); hills(0.67, 0.04, '#cbe7b3', 3, 0.3); return; }
        ground('#b4dc93'); rr(0.7, 0.36, 0.2, 0.36, 0.01, '#e58a7e'); tri([0.68, 0.37, 0.8, 0.22, 0.92, 0.37], '#c9665c'); rr(0.76, 0.5, 0.08, 0.22, 0.01, '#fbe7d8'); x.strokeStyle='#e58a7e'; x.lineWidth=H*0.008; x.beginPath(); x.moveTo(W*0.76, H*0.5); x.lineTo(W*0.84, H*0.72); x.moveTo(W*0.84, H*0.5); x.lineTo(W*0.76, H*0.72); x.stroke();
        for(let i=0;i<8;i++) rr(0.02+i*0.075, 0.6, 0.012, 0.12, 0.004, '#fffaf2'); rr(0.02, 0.62, 0.55, 0.015, 0.004, '#fffaf2'); rr(0.02, 0.67, 0.55, 0.015, 0.004, '#fffaf2');
        circ(0.62, 0.7, 0.05, '#f0cf7a'); x.strokeStyle='rgba(180,140,60,.4)'; x.lineWidth=2; x.beginPath(); x.arc(W*0.62, H*0.7, H*0.03, 0, 7); x.stroke(); },
      garden(){ if(F){ sky('#d6f0ff', '#f3fbff'); sun(); hills(0.64, 0.05, '#cfe8bf', 3, 1.2); return; }
        ground('#9ed48a'); for(let i=0;i<7;i++) bush(0.04+i*0.15, 0.66, 0.9, i%2 ? '#8cc97b' : '#7fbf6e'); rr(0.4, 0.72, 0.2, 0.04, 0.02, 'rgba(160,120,80,.18)');
        tree(0.92, 0.7, 1.1); rr(0.02, 0.9, 0.26, 0.07, 0.03, '#c99a72'); rr(0.025, 0.88, 0.25, 0.03, 0.015, '#a5d98f'); const fb=['#f6a7c1', '#f6d27a', '#d3b2ea', '#f6a98a', '#f6a7c1']; fb.forEach((c, i)=>{ circ(0.05+i*0.05, 0.875, 0.022, c); circ(0.05+i*0.05, 0.875, 0.008, '#fff3c2'); }); },   // luống hoa, cây ở mép
      river(){ if(F){ sky('#bfe6ff', '#eef9ff'); sun(0.2, 0.15); hills(0.55, 0.08, '#d3ecc6', 2, 2.5); hills(0.6, 0.04, '#c2e4b1', 3, 0.8); return; }
        ground('#a5d98f', 0.62, 0.01); x.fillStyle='#8fd0ea'; x.beginPath(); x.moveTo(0, H*0.66); x.bezierCurveTo(W*0.3, H*0.62, W*0.6, H*0.72, W, H*0.67); x.lineTo(W, H*0.79); x.bezierCurveTo(W*0.6, H*0.84, W*0.3, H*0.73, 0, H*0.77); x.fill();
        x.strokeStyle='#c9ecf6'; x.lineWidth=H*0.008; x.beginPath(); x.moveTo(0, H*0.66); x.bezierCurveTo(W*0.3, H*0.62, W*0.6, H*0.72, W, H*0.67); x.stroke();
        for(const a of [0.06, 0.1, 0.9]){ x.strokeStyle='#6fae5e'; x.lineWidth=H*0.008; x.beginPath(); x.moveTo(a*W, H*0.66); x.lineTo((a+0.01)*W, H*0.55); x.stroke(); ell(a+0.01, 0.56, 0.006, 0.025, '#a77d5e'); }
        ell(0.7, 0.86, 0.04, 0.02, '#cfc6bd'); ell(0.76, 0.88, 0.025, 0.014, '#ddd5cc'); },
      beach(){ if(F){ sky('#bfe9ff', '#f0fbff'); sun(); rect(0, 0.5, 1, 0.2, '#88cdea'); rect(0, 0.5, 1, 0.015, '#a9dcef'); return; }
        ground('#f4e2b4', 0.69, 0.005); rect(0, 0.68, 1, 0.018, 'rgba(255,255,255,.75)'); for(const [a, b] of [[0.2, 0.9], [0.32, 0.82], [0.58, 0.94]]) ell(a, b, 0.012, 0.008, '#f3c3b2');
        rr(0.848, 0.4, 0.006, 0.36, 0, '#c7a07e'); for(let i=0;i<5;i++){ x.fillStyle=i%2 ? '#fffaf2' : '#f3a3a0'; x.beginPath(); x.moveTo(W*0.851, H*0.38); x.arc(W*0.851, H*0.46, W*0.09, Math.PI+i*Math.PI/5, Math.PI+(i+1)*Math.PI/5); x.fill(); } },
      street(){ if(F){ sky('#dfeefa', '#f6fafd'); for(let i=0;i<9;i++) rr(i*0.12-0.02, 0.3+((i*37)%5)*0.03, 0.1, 0.5, 0.01, '#e3e8f0'); return; }
        const hs=['#f6c9a0', '#cfe3c1', '#f3d1dc', '#d6d1f0'], rf=['#d99a7a', '#9cc59a', '#e2a2b6', '#aaa2d8'];
        for(let i=0;i<4;i++){ const a=0.02+i*0.25; rr(a, 0.3, 0.21, 0.36, 0.01, hs[i]); tri([a-0.01, 0.31, a+0.105, 0.2, a+0.22, 0.31], rf[i]); rr(a+0.04, 0.38, 0.055, 0.09, 0.008, '#cfeaf8'); rr(a+0.12, 0.47, 0.05, 0.19, 0.01, '#fffaf2'); }
        rect(0, 0.66, 1, 0.1, '#ddd8cf'); rect(0, 0.76, 1, 0.24, '#b5bac0'); x.fillStyle='#f4f1e8'; for(let a=0; a<1; a+=0.12) x.fillRect(a*W, H*0.875, W*0.06, H*0.012); },
      night(){ if(F){ const g=x.createLinearGradient(0, 0, 0, gy); g.addColorStop(0, '#272b57'); g.addColorStop(1, '#45427a'); x.fillStyle=g; x.fillRect(0, 0, W, H);
          circ(0.84, 0.18, 0.11, 'rgba(240,224,168,.12)'); circ(0.84, 0.18, 0.065, '#e9d9a2'); circ(0.865, 0.16, 0.058, '#2c3060'); hills(0.66, 0.06, '#3a3e6e', 2.5, 1); return; }
        ground('#36396a'); for(const a of [0.08, 0.2, 0.93]){ rr(a-0.006, 0.55, 0.012, 0.17, 0, '#2b2e58'); circ(a, 0.52, 0.08, '#30346a'); }
        rr(0.6, 0.48, 0.16, 0.24, 0.01, '#4b4a82'); tri([0.59, 0.49, 0.68, 0.38, 0.77, 0.49], '#3c3b70'); rr(0.635, 0.54, 0.04, 0.06, 0.006, '#e2bd76'); rr(0.695, 0.54, 0.04, 0.06, 0.006, '#e2bd76'); },
      room(){ if(F){ wall('#fde9d4', 'rgba(226,160,130,.16)'); win('#bfe3f7', '#e3f4fc'); return; }
        frame(); curtain('#f6c3b4'); floor('#e3bf97'); ell(0.5, 0.86, 0.3, 0.07, '#f4cdc3'); ell(0.5, 0.86, 0.22, 0.045, '#f8dcd4');
        rr(0.79, 0.28, 0.16, 0.44, 0.01, '#c99a72'); const bk=['#f4a79b', '#9fd0e8', '#f6d27a', '#a8d99a', '#c7a6e0']; for(let r=0;r<3;r++){ rr(0.8, 0.3+r*0.14, 0.14, 0.12, 0.006, '#b0805b'); for(let i=0;i<5;i++) rr(0.81+i*0.026, 0.33+r*0.14+(i%2)*0.01, 0.02, 0.09-(i%2)*0.01, 0.004, bk[(i+r)%5]); } },
      home(){ if(F){ wall('#eef4e4', 'rgba(140,180,120,.16)', 'stripe'); win('#bfe3f7', '#e3f4fc'); rr(0.66, 0.16, 0.1, 0.13, 0.01, '#fff8ef'); rr(0.67, 0.175, 0.08, 0.1, 0.006, '#d5ecf7'); tri([0.67, 0.275, 0.7, 0.21, 0.73, 0.275], '#a8d49a'); tri([0.7, 0.275, 0.73, 0.23, 0.75, 0.275], '#93c787'); return; }
        frame(); floor('#dcb48e'); rr(0.82, 0.28, 0.13, 0.44, 0.01, '#c58b5c'); rr(0.835, 0.31, 0.1, 0.17, 0.008, '#d29c6e'); rr(0.835, 0.51, 0.1, 0.17, 0.008, '#d29c6e'); circ(0.925, 0.5, 0.012, '#f4d35e');
        rr(0.02, 0.5, 0.2, 0.22, 0.04, '#f2a98f'); rr(0.02, 0.44, 0.2, 0.12, 0.04, '#f6bca7'); rr(0.04, 0.5, 0.07, 0.07, 0.02, '#fff1c2'); ell(0.5, 0.86, 0.28, 0.06, '#f3e1c3'); },
      kitchen(){ if(F){ wall('#fff4e0', 'rgba(230,190,140,.2)'); for(let i=0;i<14;i++) for(let j=0;j<3;j++) rect(i*0.075, 0.36+j*0.05, 0.072, 0.047, j%2===i%2 ? 'rgba(255,255,255,.55)' : 'rgba(240,210,170,.25)'); win('#bfe3f7', '#e3f4fc'); return; }
        frame(); floor('#ead2b0'); rr(0, 0.52, 0.34, 0.2, 0.006, '#f2d2a9'); rr(0, 0.5, 0.35, 0.035, 0.006, '#e3b483'); for(let i=0;i<3;i++){ rr(0.015+i*0.11, 0.56, 0.095, 0.14, 0.008, '#f6dcba'); rr(0.055+i*0.11, 0.6, 0.02, 0.008, 0.004, '#c99a72'); }
        rr(0, 0.1, 0.3, 0.16, 0.008, '#f2d2a9'); rr(0.82, 0.26, 0.15, 0.46, 0.02, '#e5eef3'); rr(0.82, 0.44, 0.15, 0.008, 0, '#cfdbe2'); rr(0.94, 0.32, 0.01, 0.08, 0.004, '#b9c7cf'); rr(0.94, 0.5, 0.01, 0.1, 0.004, '#b9c7cf');
        circ(0.08, 0.47, 0.035, '#f6a27e'); circ(0.2, 0.475, 0.03, '#a8d99a'); },
      class(){ if(F){ wall('#eef3e2', 'rgba(150,180,120,.14)'); win('#bfe3f7', '#e3f4fc'); rr(0.27, 0.09, 0.46, 0.3, 0.01, '#b08a6a'); rr(0.285, 0.115, 0.43, 0.25, 0.006, '#5f8b6e');
          x.strokeStyle='rgba(255,255,255,.55)'; x.lineWidth=H*0.006; x.beginPath(); x.arc(W*0.38, H*0.24, H*0.05, 0, 7); x.stroke(); x.beginPath(); x.moveTo(W*0.5, H*0.29); x.lineTo(W*0.55, H*0.18); x.lineTo(W*0.6, H*0.29); x.closePath(); x.stroke();
          circ(0.87, 0.16, 0.06, '#fffaf2'); x.strokeStyle='#8a7a6a'; x.lineWidth=H*0.006; x.beginPath(); x.moveTo(W*0.87, H*0.16); x.lineTo(W*0.87, H*0.12); x.moveTo(W*0.87, H*0.16); x.lineTo(W*0.89, H*0.17); x.stroke(); return; }
        frame(); floor('#d9cfa8'); rr(0.8, 0.5, 0.17, 0.04, 0.006, '#c99a72'); rr(0.81, 0.54, 0.02, 0.18, 0, '#b0805b'); rr(0.94, 0.54, 0.02, 0.18, 0, '#b0805b');
        const bl=['#f4a79b', '#9fd0e8', '#f6d27a', '#a8d99a']; for(let i=0;i<4;i++) rr(0.03+i*0.055, 0.665, 0.05, 0.055, 0.008, bl[i]); rr(0.06, 0.61, 0.05, 0.055, 0.008, bl[2]); rr(0.13, 0.61, 0.05, 0.055, 0.008, bl[0]); },
      bedroom(){ if(F){ wall('#e6defa', 'rgba(170,150,220,.18)', 'star'); win('#3b3f75', '#5a5a92'); circ(0.21, 0.2, 0.04, '#e9d9a2'); return; }
        frame(); curtain('#c9bdf0'); floor('#d3c6ec'); rr(0.6, 0.38, 0.035, 0.34, 0.01, '#a98fc9'); rr(0.6, 0.52, 0.36, 0.12, 0.02, '#b9a6dc'); rr(0.6, 0.48, 0.36, 0.1, 0.03, '#a9b4e6'); rr(0.645, 0.44, 0.11, 0.06, 0.025, '#fffaf2');
        rr(0.6, 0.64, 0.36, 0.08, 0.01, '#9a86c2'); rr(0.47, 0.55, 0.09, 0.17, 0.01, '#c7a988'); rr(0.49, 0.46, 0.05, 0.09, 0.02, '#f3d38c'); rr(0.51, 0.45, 0.01, 0.1, 0, '#b08a6a'); ell(0.3, 0.87, 0.22, 0.05, '#e3d8f6'); },
      shop(){ if(F){ wall('#fff1e6', 'rgba(240,160,140,.15)'); for(let i=0;i<10;i++) rect(i*0.1, 0, 0.1, 0.08, i%2 ? '#fffaf2' : '#f6a7a0'); for(let i=0;i<10;i++){ x.fillStyle=i%2 ? '#fffaf2' : '#f6a7a0'; x.beginPath(); x.arc((i*0.1+0.05)*W, 0.08*H, 0.05*W, 0, Math.PI); x.fill(); } return; }
        floor('#e5cdb0'); const fr=['#f6a27e', '#f6d27a', '#a8d99a', '#f4a79b', '#c7a6e0']; for(let r=0;r<3;r++){ rr(0.03, 0.27+r*0.15, 0.36, 0.02, 0.004, '#c99a72'); for(let i=0;i<7;i++) circ(0.06+i*0.05, 0.245+r*0.15, 0.022, fr[(i+r)%5]); }
        rr(0.66, 0.46, 0.31, 0.26, 0.01, '#e8b48a'); rr(0.65, 0.44, 0.33, 0.04, 0.01, '#d39a6c'); rr(0.72, 0.36, 0.08, 0.08, 0.01, '#fffaf2'); ell(0.9, 0.41, 0.05, 0.035, '#c99a72'); circ(0.88, 0.39, 0.02, '#f6a27e'); circ(0.92, 0.39, 0.02, '#a8d99a'); }
    };
    (P[name] || P.room)();
  },
  /* vật động – tối đa 2 thứ mỗi nền, rất chậm: mây 60 giây qua màn, cây/hoa đung đưa ±3° chu kỳ 4 giây, nước gợn, sao lấp lánh */
  paintMov(x, W, H, name, t, side){ const M=this.BG_MOV[name] || [], gy=H*this.GROUND;
    const cloud=(a, b, s)=>{ x.fillStyle='rgba(255,255,255,.85)'; x.beginPath(); x.ellipse(a, b, s*1.3, s*0.5, 0, 0, 7); x.ellipse(a-s*0.5, b+s*0.05, s*0.6, s*0.45, 0, 0, 7); x.ellipse(a+s*0.25, b-s*0.25, s*0.6, s*0.55, 0, 0, 7); x.fill(); };
    const win=this.WIN[name];
    if(side==='back'){
      if(M.includes('clouds')){ x.save(); let w=W, o=0; if(win){ x.beginPath(); x.rect(win[0]*W, win[1]*H, win[2]*W, win[3]*H); x.clip(); w=win[2]*W*1.6; o=win[0]*W-w*0.2; }
        const sp=w*1.3/60; for(const [a0, b, s] of win ? [[0.2, 0.35, 0.05]] : [[0.1, 0.12, 0.05], [0.55, 0.2, 0.04], [0.85, 0.09, 0.035]]){ const a=o+((a0*w+t*sp)%(w*1.3))-w*0.15; cloud(a, win ? (win[1]+win[3]*b)*H : b*H, s*H*(win ? 0.8 : 1)); } x.restore(); }
      if(M.includes('stars')){ x.save(); if(win){ x.beginPath(); x.rect(win[0]*W, win[1]*H, win[2]*W, win[3]*H); x.clip(); }
        const n=win ? 6 : 18; for(let i=0;i<n;i++){ const a=win ? (win[0]+((i*0.37)%1)*win[2])*W : ((i*0.137)%1)*W, b=win ? (win[1]+((i*0.53)%1)*win[3])*H : ((i*0.29)%1)*gy*0.8;
          x.fillStyle=`rgba(240,228,190,${(0.35+0.3*Math.sin(t*0.8+i*1.7)).toFixed(2)})`; x.beginPath(); x.arc(a, b, H*0.005, 0, 7); x.fill(); } x.restore(); }
      return; }
    if(M.includes('sway')){ const a=0.12*W, b=0.5*H, r=Math.sin(t*Math.PI/2)*0.05; x.save(); x.translate(a, b); x.rotate(r);
      for(const [dx, dy, rr, c] of [[0, -0.07, 0.12, '#86c97a'], [-0.06, -0.02, 0.085, '#6fb565'], [0.06, -0.03, 0.09, '#86c97a']]){ x.fillStyle=c; x.beginPath(); x.arc(dx*H, dy*H, rr*H, 0, 7); x.fill(); } x.restore(); }
    if(M.includes('flowers')){ const fl=['#f6a7c1', '#f6d27a', '#d3b2ea', '#f6a98a']; for(let i=0;i<9;i++){ const a=W*(0.05+i*0.11), b=H*(0.76+(i%2)*0.05), r=Math.sin(t*Math.PI/2+i)*0.05;
      x.save(); x.translate(a, b); x.rotate(r); x.strokeStyle='#6fae5e'; x.lineWidth=H*0.006; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -H*0.06); x.stroke(); x.fillStyle=fl[i%4];
      for(let k=0;k<5;k++){ x.beginPath(); x.arc(Math.cos(k*1.256)*H*0.014, -H*0.07+Math.sin(k*1.256)*H*0.014, H*0.011, 0, 7); x.fill(); } x.fillStyle='#fff3c2'; x.beginPath(); x.arc(0, -H*0.07, H*0.008, 0, 7); x.fill(); x.restore(); } }
    if(M.includes('water')){ x.strokeStyle='rgba(255,255,255,.7)'; x.lineWidth=H*0.005; x.lineCap='round'; const river=name==='river';
      for(let i=0;i<5;i++){ const a=W*(0.08+i*0.19)+Math.sin(t*0.6+i)*W*0.015, b=river ? H*(0.71+0.02*Math.sin(i*1.3)) : H*(0.56+(i%3)*0.04); x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a+W*0.025, b-H*0.01*Math.sin(t+i), a+W*0.05, b); x.stroke(); } }
  },
  /* ảnh bìa (EW1): nền cảnh 1 + tối đa 2 nhân vật + 2–3 đồ vật + số tập; vẽ một lần, giữ tối đa 60 bìa */
  covers:new Map(), COVER_MAX:24,
  cover(sc){ const id=sc.id || sc.topic; if(this.covers.has(id)){ const u=this.covers.get(id); this.covers.delete(id); this.covers.set(id, u); return u; }
    let url=null; try{ const c=document.createElement('canvas'), W=320, H=200; c.width=W; c.height=H; const x=c.getContext('2d'), S0=this.scenesOf(sc)[0];
      this.paintBg(x, W, H, S0.bg || 'room');
      const emo=(e, cx, cy, sz)=>{ x.fillStyle='#000'; x.font=`${sz}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; x.textAlign='center'; x.textBaseline='bottom'; x.fillText(e, cx, cy); };
      const ball=(col, cx, cy, r, i)=>{ if(i%2){ x.fillStyle='#66bb6a'; x.fillRect(cx-2, cy-r*1.1, 4, r*1.3); x.fillStyle=col; for(let k=0;k<5;k++){ x.beginPath(); x.arc(cx+Math.cos(k*1.256)*r*0.45, cy-r*1.4+Math.sin(k*1.256)*r*0.45, r*0.42, 0, 7); x.fill(); } x.fillStyle='#ffe082'; x.beginPath(); x.arc(cx, cy-r*1.4, r*0.25, 0, 7); x.fill(); }
        else { x.strokeStyle='#8d8d8d'; x.lineWidth=1.5; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx, cy-r*1.2); x.stroke(); x.fillStyle=col; x.beginPath(); x.ellipse(cx, cy-r*1.9, r*0.62, r*0.75, 0, 0, 7); x.fill(); x.fillStyle='rgba(255,255,255,.45)'; x.beginPath(); x.ellipse(cx-r*0.2, cy-r*2.1, r*0.14, r*0.22, -0.4, 0, 7); x.fill(); } };
      const cast=(S0.cast || ['fox']).slice(0, 2), ep=+sc.ep || 0, flip=ep%2===0;
      const pos=cast.length>1 ? [0.24, 0.5] : [0.3]; cast.forEach((k, i)=>{ const cx=W*(flip ? 1-pos[i] : pos[i]); if(typeof EnFig==='object' && EnFig.has(k)) EnFig.draw(x, k, {x:cx, y:H*0.95, h:H*0.72, facing:cx<W/2 ? 1 : -1, pose:i ? 'wave' : 'idle', t:0.3, st:{bn:9}}); else emo(this.CAST[k] || '🙂', cx, H*0.95, H*0.46); });
      const keys=(sc.keys || []).slice(Math.max(0, ep-1)%Math.max(1, (sc.keys || []).length)).concat(sc.keys || []).filter((k, i, a)=>a.indexOf(k)===i).slice(0, 3);
      keys.forEach((k, i)=>{ const p=this.pic(sc, k), cx=W*(flip ? 0.1+i*0.13 : 0.66+i*0.13), cy=H*(0.9-(i%2)*0.12); if(p[0]==='#') ball(p, cx, cy, H*0.13, i); else if(typeof EnFig==='object' && EnFig.has(k) && !(sc.props && sc.props[k])) EnFig.draw(x, k, {x:cx, y:cy, h:H*0.36, facing:flip ? 1 : -1, pose:'idle', t:0.5+i, st:{bn:9}}); else emo(p, cx, cy, H*0.26); });
      if(ep){ x.fillStyle='rgba(255,255,255,.92)'; x.beginPath(); x.arc(24, 24, 17, 0, 7); x.fill(); x.fillStyle='#4a4560'; x.font='bold 18px sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(String(ep), 24, 25); }
      url=c; }catch(e){}   // PF2 (bản 261): giữ canvas, không mã hoá JPEG
    this.covers.set(id, url); while(this.covers.size>this.COVER_MAX) this.covers.delete(this.covers.keys().next().value); return url; },
  /* vẽ bìa sau khi lưới đã hiện, mỗi lần một bìa (không chặn màn) */
  coverLater(img, sc){ const q=this._cq || (this._cq=[]); q.push([img, sc]); if(this._cqOn) return; this._cqOn=true;
    const idle=window.requestIdleCallback ? f=>requestIdleCallback(f, {timeout:300}) : f=>setTimeout(f, 16);
    const step=()=>{ const it=q.shift(); if(!it){ this._cqOn=false; return; } if(it[0].isConnected){ const m=this.cover(it[1]); if(m){ const c=document.createElement('canvas'); c.width=m.width; c.height=m.height; try{ c.getContext('2d').drawImage(m, 0, 0); }catch(e){} c.className=(it[0].className+' on escov').trim(); c.setAttribute('aria-hidden','true'); it[0].replaceWith(c); } } idle(step); }; idle(step); },

  /* màn xem trước từ khoá: tranh to + tiếng Anh + cử chỉ; chạm để nghe. Không bắt chờ */
  preview(box, sc, go){
    box.innerHTML=''; const g=el('div','escn-pre'), wr=el('div','escn-prew');
    try{ const c=document.createElement('canvas'); c.width=480; c.height=270; this.paintBg(c.getContext('2d'), 480, 270, (this.scenesOf(sc)[0] || {}).bg || 'room'); c.className='escn-pbg'; c.setAttribute('aria-hidden','true'); wr.appendChild(c); }catch(e){}   // PF2 (bản 261): nền xem trước là canvas
    sc.keys.forEach(k=>{ const p=this.pic(sc, k), tw=EN_TOPICS.map(t=>t.words.find(x=>x[1]===k)).find(Boolean), gs=tw && typeof enGest==='function' ? enGest(tw[4]) : null;
      const b=el('button','escn-key', `${this.picHtml(p)}<b>${enSp(k)}</b>${gs ? `<small>${gs[0]} ${tr(gs[1], gs[2])}</small>` : ''}`); b.dataset.k=k;
      b.onclick=()=>{ sfx.tap(); stopSpeech(); speakRaw(enSp(k), 'en'); EnSeen.add(k); animateOnce(b, 'ewbeat'); }; g.appendChild(b); });
    const pl=el('button','btn escn-go','▶️ '+tr(sc.kind==='film' ? 'Xem phim' : 'Xem hoạt cảnh', 'Watch')); pl.onclick=()=>{ sfx.boing(); go(); };
    wr.append(g, pl); box.append(wr);
  },

  /* diễn phim; trả về hàm dừng. opt: {back, next(), again} */
  play(box, sc, opt={}){
    const self=this, Tm=this.T; let stopped=false, raf=0, tapped=false;
    const lvl=this.lvlOf(sc), mn=lvl==='mn';
    const again=!!opt.again || this.seen(this.key(sc))>0, mode=this.askMode(opt), plan=this.askPlan(sc, mode, again), waitMs=again ? Tm.again : Tm.stop;
    let skips=0;   // bé bỏ qua 2 lần hỏi liền nhau thì các lần hỏi còn lại của tập tự tắt
    const live=b=>plan.has(b) && skips<2, gotIt=ok=>{ skips=ok ? 0 : skips+1; wrap.dataset.skips=String(skips); };
    box.innerHTML=''; const wrap=el('div','escn'+(mn ? ' escn-mn' : '')+(this.capOn(sc) ? '' : ' nocap')); wrap.dataset.ask=mode; wrap.dataset.stops='0';
    const stageEl=el('div','escn-stage'), cv=document.createElement('canvas'); stageEl.appendChild(cv);
    const keys=el('div','escn-keys');
    sc.keys.forEach(k=>{ const s=el('span','escn-k', this.picHtml(this.pic(sc, k))); s.dataset.k=k; s.onclick=()=>gloss(k, s); keys.appendChild(s); });
    const sub=el('div','escn-sub'), vi=el('div','escn-vi'), askBox=el('div','escn-ask'), chip=el('div','escn-chip', '🎤 '+tr('Nói cùng mình nhé!','Say it with me!'));
    chip.hidden=true; vi.hidden=!this.viOn(sc); wrap.dataset.prompts='0';
    stageEl.append(chip, askBox); wrap.append(stageEl, sub, keys, vi); box.appendChild(wrap);   // EW2: phụ đề, dải từ sát dưới khung; ô hỏi và nhãn chờ nằm trên khung
    /* tốc độ giọng theo cấp của phim, trả lại khi dừng */
    const AV=typeof AIVoiceEn==='object' ? AIVoiceEn : null, oldScale=AV ? AV.filmScale : null; if(AV) AV.filmScale=this.scaleOf(sc);
    const ctx=cv.getContext('2d'); let W=0, H=0, dirty=true;
    const fit=()=>{ if(stopped) return; const r=stageEl.getBoundingClientRect(), d=Math.min(2.5, window.devicePixelRatio || 1); W=Math.max(10, r.width); H=Math.max(10, r.height); cv.width=Math.round(W*d); cv.height=Math.round(H*d); ctx.setTransform(d, 0, 0, d, 0, 0); dirty=true; };
    fit(); const ro=typeof ResizeObserver!=='undefined' ? new ResizeObserver(fit) : null; if(ro) ro.observe(stageEl);
    const T=()=>performance.now()/1000;
    /* các cảnh */
    const S=this.scenesOf(sc); let si=0, cur=S[0], actors=[], center=null, speaker=null, fade=null, kidWaiting=false, talking=false;
    const mkActors=s=>{ const cast=s.cast || ['fox'], n=cast.length;
      return cast.map((k, i)=>{ const first=(s.beats || []).find(b=>b.who===k && b.act); return {k, emo:this.CAST[k] || '🙂', x:(i+1)/(n+1), act:'', t0:0, prop:null, pmode:'', fx:'', feel:'', ear:false, loop:'', hidden:!!(first && String(first.act).startsWith('enter')), anim:null, fig:typeof EnFig==='object' && EnFig.has(k), st:{}, arg:'', mw:-9, pfig:''}; }); };
    const setScene=i=>{ si=i; cur=S[i]; actors=mkActors(cur); center=null; speaker=null; wrap.dataset.scene=String(i); wrap.dataset.bg=cur.bg || 'room'; dirty=true; };
    setScene(0);
    const actor=k=>actors.find(a=>a.k===k) || actors[0];
    const apply=(a, act)=>{ if(!a || !act) return; const [name, arg]=String(act).split(':'); dirty=true;
      if(name==='feel'){ a.feel=arg || ''; return; }
      a.act=name; a.arg=arg || ''; a.t0=T(); if(name==='happy') a.feel='';
      const P=arg ? this.pic(sc, arg) : null, pf=arg && typeof EnFig==='object' && EnFig.has(arg) && !(sc.props && sc.props[arg]) ? arg : '';   // EW3: ôm/cầm một con vật có bản vẽ → vẽ con vật nhỏ trong tay
      const onStage=pf && actors.find(o=>o!==a && o.k===pf && !o.hidden);   // con vật đang đứng trên màn: không vẽ thêm con thứ hai
      if(onStage && /^(show|hold|hug|give|fly|eat)$/.test(name)){ onStage.act='happy'; onStage.t0=T(); if(name==='show' || name==='give') a.act='point'; return; }
      if(name==='enter'){ a.hidden=false; a.anim={type:'enter', t0:T()}; }
      else if(name==='exit'){ a.anim={type:'exit', t0:T()}; setTimeout(()=>{ if(a.anim && a.anim.type==='exit'){ a.hidden=true; a.anim=null; dirty=true; } }, 1000); }
      else if(name==='hold' || name==='fly' || name==='hug' || name==='eat') { a.prop=P; a.pmode=name; a.pfig=pf; if(pf && center && center.fig===pf) center=null; if(pf) actors.forEach(o=>{ if(o!==a && o.pfig===pf){ o.prop=null; o.pfig=''; } }); }   // EW3: chỉ một con trên màn
      else if(name==='give'){ const b=actors.find(x=>x!==a && !x.hidden); if(b){ b.prop=P || a.prop; b.pfig=P ? pf : a.pfig; b.pmode='hold'; a.prop=null; a.pfig=''; if(b.pfig && center && center.fig===b.pfig) center=null; } }
      else if(name==='show'){ center={p:P, t0:T(), fig:pf, st:{}, who:a}; if(pf) actors.forEach(o=>{ if(o.pfig===pf){ o.prop=null; o.pfig=''; } }); }
      else if(name==='hide'){ if(center && (!P || center.p===P)) center=null; actors.forEach(x=>{ if(!P || x.prop===P) x.prop=null; }); }
      else if(name==='point' || name==='touch') a.fx=name==='point' ? '👉' : '👆'; };
    const drawEmo=(e, x, y, size, rot=0, alpha=1)=>{ ctx.save(); ctx.globalAlpha=alpha; ctx.translate(x, y); ctx.rotate(rot); if(e[0]==='#'){ ctx.fillStyle=e; ctx.beginPath(); ctx.arc(0, -size*0.4, size*0.38, 0, 7); ctx.fill(); ctx.lineWidth=3; ctx.strokeStyle='rgba(0,0,0,.15)'; ctx.stroke(); }
      else { ctx.fillStyle='#000'; ctx.font=`${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.textAlign='center'; ctx.textBaseline='bottom'; ctx.fillText(e, 0, 0); } ctx.restore(); };   // fillStyle đặc: emoji không bị mờ theo màu bóng
    /* EW3: vẽ nhân vật rối giấy – tư thế theo động tác, miệng theo tiếng, đồ vật nằm ở bàn tay */
    const POSE={hold:'hold', fly:'fly', hug:'hug', wave:'wave', run:'run', jump:'jump', point:'point', show:'show', happy:'happy', eat:'eat', dance:'dance', sleep:'sleep', touch:'touch', give:'give', enter:'walk', exit:'walk', clap:'clap', walk:'walk', listen:'listen', think:'think'};
    const shadow=(x, y, h)=>{ ctx.fillStyle='rgba(70,45,30,.13)'; ctx.beginPath(); ctx.ellipse(x, y+h*0.012, h*0.2, h*0.035, 0, 0, 7); ctx.fill(); };   // EW4: bóng nhẹ dưới chân
    const figDraw=(a, x, y, s, al, on, act, t, dt2)=>{ const h=Math.min(H*0.62, s*1.75), held=a.prop && (a.pmode==='hold' || a.pmode==='hug' || a.pmode==='eat');
      let pose=a.ear ? 'listen' : a.act==='sleep' ? 'sleep' : a.anim ? 'walk' : on ? POSE[act] || 'idle' : held ? (a.pmode==='hug' ? 'hug' : 'hold') : 'idle';
      if(pose==='eat' && dt2>1.8) pose='idle';
      const talk=a===speaker && talking, wk=t-a.mw, mouth=!talk ? 0 : wk<0.18 ? 0.85 : wk<0.3 ? 0.85*(1-(wk-0.18)/0.12) : Math.abs(Math.sin(t*11))*0.6;
      const mood=a.act==='sleep' ? 'sleepy' : on && a.act==='happy' ? 'happy' : a.feel==='sad' || a.feel==='surprised' || a.feel==='sleepy' ? a.feel : a.feel==='happy' ? 'happy' : '';
      const facing=a.x<0.5 ? 1 : -1; if(al>0.5) shadow(x, H*0.86, h);
      const R=EnFig.draw(ctx, a.k, {x, y, h, facing, pose, arg:a.arg, t, mouth, mood, st:a.st, alpha:al}); a.mouth=mouth;
      if(a.prop && R){ const ps=s*0.42;
        const at=a.pmode==='fly' ? [x+s*0.15*facing, R.top-ps*0.2+Math.sin(t*2)*H*0.02] : a.pmode==='hug' && R.prop ? [R.prop[0], R.prop[1]+ps*0.45] : [R.hand[0], R.hand[1]+ps*0.45];
        if(a.pmode==='eat'){ const kk=Math.max(0, 1-dt2/1.8); if(kk<=0) a.prop=null; else if(a.pfig) EnFig.draw(ctx, a.pfig, {x:at[0], y:at[1]+ps*0.1, h:h*0.45*kk, facing, pose:'idle', t, st:a.pst || (a.pst={})}); else drawEmo(a.prop, at[0], at[1], ps*kk); }
        else if(a.pfig) EnFig.draw(ctx, a.pfig, {x:at[0], y:at[1]+ps*0.3, h:h*0.45, facing, pose:'idle', t, st:a.pst || (a.pst={})});
        else drawEmo(a.prop, at[0], at[1], ps, a.pmode==='fly' ? Math.sin(t*2)*0.2 : 0); }
      if(on && act==='happy') for(let i=0;i<3;i++) drawEmo('✨', x+Math.cos(dt2*3+i*2)*s*0.6, R.top+s*0.3+Math.sin(dt2*3+i*2)*s*0.4, s*0.22);
      if(a.act==='sleep') drawEmo('💤', x+s*0.45*facing, R.top+s*0.1-((t*20)%20), s*0.3);
      if(a.feel && self.BUBBLE[a.feel] && a.feel!=='happy') drawEmo(self.BUBBLE[a.feel], x+s*0.5*facing, R.top+Math.sin(t*2)*3, s*0.28); };
    /* máy quay: phóng nhẹ (≤ 1,12) vào người đang nói, chuyển mượt khoảng 0,8 giây */
    const cam={z:1, x:0.5, y:0.6}; let lastT=T(), lastDraw=0;
    const busy=t=>!!(speaker || fade || center && t-center.t0<0.5 || actors.some(a=>!a.hidden && (t-a.t0<1.8 || a.anim || a.loop || a.act==='sleep' || a.ear)) || Math.abs(cam.z-(speaker ? 1.12 : 1))>0.002);
    const draw=()=>{ if(stopped) return; if(!box.isConnected){ stop(); return; } raf=requestAnimationFrame(draw); if(document.hidden) return;
      const t=T(), dt=Math.min(0.1, t-lastT); lastT=t;
      const fig=actors.some(a=>a.fig && !a.hidden) || (self.BG_MOV[cur.bg] || []).length>0, b=busy(t);
      if(!b && !dirty && !(fig && t-lastDraw>=1/15)) return;          // cảnh đứng yên: không vẽ lại (có nhân vật rối giấy thì 15 khung hình/giây để thở, nháy mắt)
      if(kidWaiting && !speaker && !fade && t-lastDraw<1/15 && !dirty) return;   // đang chờ bé: 15 khung hình/giây
      dirty=false; lastDraw=t;
      const tz=speaker ? 1.12 : 1, tx=speaker ? speaker.x : 0.5, k=1-Math.exp(-dt/0.22); cam.z+=(tz-cam.z)*k; cam.x+=(tx-cam.x)*k; cam.y+=((speaker ? 0.62 : 0.5)-cam.y)*k;
      ctx.save(); const cx=Math.min(W-W/(2*cam.z), Math.max(W/(2*cam.z), cam.x*W)), cy=Math.min(H-H/(2*cam.z), Math.max(H/(2*cam.z), cam.y*H));
      ctx.translate(W/2, H/2); ctx.scale(cam.z, cam.z); ctx.translate(-cx, -cy);
      self.paintCover(ctx, W, H, cur.bg, t, cx-W/2); const vis=actors.filter(a=>!a.hidden), n=Math.max(1, actors.length), sz=Math.min(H*0.3, W/(n+1)*0.85), base=H*0.86;
      vis.forEach(a=>{ const dt2=t-a.t0, on=dt2<1.8 || !!a.loop, act=a.loop || a.act; let x=a.x*W, y=base, rot=0, s=sz, al=1;
        if(a.anim){ const p=Math.min(1, (t-a.anim.t0)/1), e=p*p*(3-2*p), off=(a.x<0.5 ? -0.18 : 1.18)*W; if(a.anim.type==='enter'){ x=off+(a.x*W-off)*e; al=e; if(p>=1) a.anim=null; } else { x=a.x*W+(off-a.x*W)*e; al=1-e; } }
        if(a===speaker && !a.ear) y-=Math.abs(Math.sin(t*Math.PI*2))*H*0.03; else if(speaker) s*=1+Math.sin(t*2+a.x*5)*0.012;
        if(on){ const d3=a.loop ? t : dt2; if(act==='jump' || act==='dance') y-=Math.abs(Math.sin(d3*6))*H*0.12; if(act==='run') x+=Math.sin(d3*5)*W*0.08; if(act==='wave' || act==='dance') rot=Math.sin(d3*10)*0.18; if(act==='hug' || act==='happy') s*=1+Math.sin(d3*8)*0.05; }
        if(a.act==='sleep') rot=0.25; if(a.ear) rot=-0.14;
        if(a.fig){ figDraw(a, x, y, s, al, on, act, t, dt2); return; }
        const face=(self.FACES[a.k] || {})[on && a.act==='happy' ? 'happy' : a.feel] || a.emo;
        drawEmo(face, x, y, s, rot, al);
        if(a.prop){ const ps=s*0.5; if(a.pmode==='fly') drawEmo(a.prop, x+s*0.2, y-s*1.15+Math.sin(t*2)*H*0.03, ps, Math.sin(t*2)*0.2);
          else if(a.pmode==='hug') drawEmo(a.prop, x, y-s*0.05, ps*0.9);
          else if(a.pmode==='eat'){ const kk=Math.max(0, 1-dt2/1.8); if(kk>0) drawEmo(a.prop, x+s*0.25, y-s*0.45, ps*kk); else a.prop=null; }
          else drawEmo(a.prop, x+s*0.42, y-s*0.2+Math.sin(t*3)*3, ps); }
        if(on && act==='wave') drawEmo('👋', x-s*0.45, y-s*0.55, s*0.35, Math.sin(dt2*10)*0.4);
        if(on && act==='happy') for(let i=0;i<3;i++) drawEmo('✨', x+Math.cos(dt2*3+i*2)*s*0.6, y-s*0.6+Math.sin(dt2*3+i*2)*s*0.4, s*0.25);
        if(a.act==='sleep') drawEmo('💤', x+s*0.4, y-s*0.9-((t*20)%20), s*0.3);
        if(a.feel && self.BUBBLE[a.feel]) drawEmo(self.BUBBLE[a.feel], x+s*0.42, y-s*0.95+Math.sin(t*2)*3, s*0.3);
        if(a.ear) drawEmo('🤚', x-s*0.5, y-s*0.62, s*0.3, -0.3);
        if(on && a.fx) drawEmo(a.fx, x+s*0.5, y-s*(a.fx==='👆' ? 0.75 : 0.35), s*0.32); });
      if(center){ const kk=Math.min(1, (t-center.t0)*3); if(center.fig){ const w=center.who, f=w && w.x<0.5 ? 1 : -1, n=Math.max(1, actors.length), s0=Math.min(H*0.3, W/(n+1)*0.85), h=Math.min(H*0.62, s0*1.75)*0.6;   // con vật: đứng trên đất cạnh người nói, cỡ 60%
        const cx=Math.min(W*0.92, Math.max(W*0.08, (w ? w.x : 0.5)*W+f*s0*0.95)); shadow(cx, H*0.86, h); EnFig.draw(ctx, center.fig, {x:cx, y:H*0.86, h:h*kk, facing:-f, pose:'happy', t, st:center.st}); } else drawEmo(center.p, W*0.5, H*0.5+Math.sin(t*2)*4, Math.min(H*0.28, W*0.2)*kk); }
      ctx.restore();
      if(fade){ const p=Math.min(1, (t-fade.t0)/0.3), a=fade.out ? p : 1-p; ctx.fillStyle=`rgba(58,51,70,${(a*0.85).toFixed(3)})`; ctx.fillRect(0, 0, W, H); } };   // mờ dần, không nháy sáng
    raf=requestAnimationFrame(draw);
    // phụ đề
    const toks=s=>String(s).toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g) || [];
    const keySet=new Set(sc.keys.flatMap(k=>k.split(' ')));
    const setSub=(text, who)=>{ sub.innerHTML=''; const emo=who==='narr' ? '📖' : self.CAST[who] || '🦊'; sub.appendChild(el('span','escn-who', emo));
      const L=enSp(text); const re=/\S+/g; let m; while((m=re.exec(L))){ const w=m[0], c=w.toLowerCase().replace(/[^a-z']/g, ''), sp=el('span','escn-w'+(keySet.has(c) || keySet.has(c.replace(/s$/, '')) ? ' key' : ''), w); sp.dataset.i=m.index; sp.dataset.w=c;
        sp.onclick=()=>gloss(c, sp); sub.appendChild(sp); sub.append(' '); }
      keys.querySelectorAll('.escn-k').forEach(k=>k.classList.toggle('lit', toks(text).join(' ').includes(k.dataset.k))); return L; };
    const lightAt=ci=>{ const ws=[...sub.querySelectorAll('.escn-w')]; let c=null; ws.forEach(w=>{ if(+w.dataset.i<=ci) c=w; }); ws.forEach(w=>w.classList.toggle('now', w===c)); };
    const speakLine=async text=>{ const L=enSp(text); speakRaw.onword=(e)=>{ if(e.name && e.name!=='word') return; lightAt(e.charIndex); if(speaker) speaker.mw=T(); };
      talking=true; dirty=true; try{ await speakRaw(L, 'en'); } finally{ talking=false; dirty=true; speakRaw.onword=null; sub.querySelectorAll('.escn-w.now').forEach(w=>w.classList.remove('now')); } };
    const wait=ms=>new Promise(r=>setTimeout(r, ms));
    /* chờ bé: chỉ đếm khi màn hình đang hiện và không đang giải nghĩa; xong sớm khi done() đúng */
    const kidWait=async(ms, done=()=>false)=>{ let left=ms; while(left>0){ if(stopped) return false; if(done()) return true; await wait(100); if(!document.hidden && !glossP) left-=100; } return !!done(); };
    /* chạm chữ: dừng, nghe chữ + nghĩa + IPA, rồi đọc lại câu */
    let glossP=null;
    const gloss=(w, sp)=>{ if(!w || stopped || glossP) return; tapped=true; stopSpeech(); EnSeen.add(w);
      glossP=(async()=>{ const d=typeof enD==='function' ? enD(w) || enD(w.replace(/s$/, '')) : null; const tip=el('div','escn-tip', `<b>${enSp(w)}</b>${d && d[0] ? ` <i>/${d[0]}/</i>` : ''}${d && d[1] ? ` – ${d[1]}` : ''}`);
        wrap.appendChild(tip); sp.classList.add('now'); await speakRaw(enSp(w), 'en'); if(d && d[1] && LANG==='vi') await say(d[1]); await wait(400); tip.remove(); sp.classList.remove('now'); glossP=null; })();
    };
    const said=b=>EnSeen.add(toks(b).filter(w=>keySet.has(w) || keySet.has(w.replace(/s$/, ''))));
    const sayIt=async(text, who)=>{ for(;;){ tapped=false; setSub(text, who); await speakLine(text); if(stopped) return; if(tapped){ while(glossP) await glossP; if(stopped) return; continue; } break; } said(text); };
    const line=async b=>{ speaker=actor(b.who); apply(speaker, b.act); vi.textContent=b.vi || ''; askBox.innerHTML='';
      await sayIt(b.say, b.who); if(stopped) return;
      if(b.together){ chip.textContent='🎤 '+tr('Nói cùng mình nhé!','Say it with me!'); chip.hidden=false; await wait(500); if(stopped) return; await speakLine(b.say); let pk=false; const pr=pickRow(b.say, ()=>{ pk=true; }); await kidWait(pr ? PickSay.WAIT : self.togetherMs(lvl), ()=>pk); if(pr) pr.remove(); chip.hidden=true; }
      speaker=null; await wait(450); };
    /* HN3: bé chọn hình hay câu thay cho nói – từ khoá trong câu (có hình) hoặc cả câu */
    const pickRow=(text, done)=>{ if(typeof PickSay==='undefined' || !PickSay.on()) return null; const W=toks(text).join(' '), k=sc.keys.filter(x=>(' '+W+' ').includes(' '+x+' ')).slice(0, 2), sayE=t=>speakRaw(enSp(t), 'en');
      return PickSay.row(askBox, k.map(x=>({ic:self.picHtml(self.pic(sc, x)), t:enSp(x), say:()=>sayE(x)})).concat([{ic:'💬', t:enSp(text), say:()=>sayE(text)}]), done); };
    /* 📖 lời người kể */
    const narr=async b=>{ speaker=null; vi.textContent=b.vi || ''; askBox.innerHTML=''; await sayIt(b.narr, 'narr'); if(stopped) return; await wait(450); };
    /* 🎤 đến lượt bé: chờ 7 giây, im lặng thì nói mẫu lại và chờ 4 giây, rồi nhân vật tự nói tiếp thật vui. Không chấm điểm */
    const waitBeat=async b=>{ const a=actor(b.who); speaker=a; apply(a, b.act); vi.textContent=b.vi || ''; askBox.innerHTML='';
      const prompt=async()=>{ wrap.dataset.prompts=String(+wrap.dataset.prompts+1); speaker=a; await sayIt(b.wait, b.who); speaker=null; };
      let heard=false; const V=window.EnVAD, off=V && V.on && typeof V.listen==='function' ? V.listen(()=>{ heard=true; }) : null;
      await prompt(); if(stopped) return;
      if(!live(b)){ if(off) try{ off(); }catch(e){} speaker=null; await wait(450); return; }   // GC1: không dừng – nói mẫu rồi đi tiếp
      wrap.dataset.stops=String(+wrap.dataset.stops+1);
      chip.textContent='🎤 '+tr('Đến lượt con','Your turn'); chip.hidden=false; a.ear=true; kidWaiting=true; wrap.dataset.waiting='1';
      const pr=pickRow(b.wait, ()=>{ heard=true; }); await kidWait(pr ? PickSay.WAIT : waitMs, ()=>heard); if(pr) pr.remove();
      if(off){ try{ off(); }catch(e){} gotIt(heard); }
      chip.hidden=true; a.ear=false; kidWaiting=false; delete wrap.dataset.waiting; if(stopped) return;
      speaker=a; apply(a, 'happy'); if(heard){ setSub('Yes!', b.who); await speakLine('Yes!'); } else await sayIt(b.wait, b.who);
      speaker=null; await wait(450); };
    /* 🙌 làm theo: cử chỉ của từ (enGest), nhân vật làm mẫu, chờ bé 6 giây */
    const doBeat=async b=>{ const a=actor(b.who), k=b.do, tw=EN_TOPICS.map(t=>t.words.find(x=>x[1]===k)).find(Boolean), gs=tw && typeof enGest==='function' ? enGest(tw[4]) : null;
      vi.textContent=b.vi || ''; askBox.innerHTML=''; speaker=a; apply(a, b.act || 'dance');
      chip.textContent=gs ? `${gs[0]} ${tr(gs[1], gs[2])}` : '🙌 '+tr('Làm theo nhé!','Do it with me!'); chip.hidden=false;
      await sayIt(b.say || enSp(k)+'!', b.who); if(stopped) return; speaker=null;
      const on=live(b); if(on) wrap.dataset.stops=String(+wrap.dataset.stops+1);
      a.loop=gs ? 'dance' : 'jump'; kidWaiting=true; wrap.dataset.doing=k; await kidWait(on ? waitMs : Tm.pass); a.loop=''; kidWaiting=false; delete wrap.dataset.doing; chip.hidden=true; dirty=true; if(stopped) return; await wait(300); };
    /* ❓ hỏi: chạm đúng thì đi tiếp; chưa chạm thì nhân vật tự chỉ và nói câu yes, phim chạy tiếp (không báo sai). Chỉ các nhịp trong askPlan mới dừng chờ */
    const ask=b=>new Promise(res=>{ const who=b.who || 'fox'; speaker=actor(who); setSub(b.ask, who); vi.textContent=b.vi || '';
      const pool=[...new Set(sc.keys.concat(Object.keys(sc.props || {})))].filter(k=>k!==b.tap), opts=shuffle([b.tap, ...shuffle(pool).slice(0, 2)]); let first=true, done=false;
      askBox.innerHTML=''; const o=el('div','escn-opts'); let good=null;
      const finish=async(btn, auto)=>{ done=true; o.querySelectorAll('button').forEach(x=>x.disabled=true); btn.classList.add('right'); btn.classList.remove('hint'); if(!auto) EnSeen.ask(b.tap, first);
        const y=b.yes || 'Yes!'; speaker=actor(who); apply(speaker, auto ? 'point' : 'happy'); setSub(y, who); await speakLine(y); kidWaiting=false; await wait(350); askBox.innerHTML=''; speaker=null; res(); };
      opts.forEach(k=>{ const btn=el('button','escn-opt', this.picHtml(this.pic(sc, k))); btn.dataset.k=k; btn.dataset.ok=k===b.tap ? '1' : ''; if(k===b.tap) good=btn;
        btn.onclick=async()=>{ if(stopped || done) return; stopSpeech();
          if(k===b.tap){ sfx.good(); finish(btn, false); }
          else { first=false; sfx.tap(); btn.classList.add('dim'); const again=`That's ${self.phrase(k)}! ${b.ask}`; setSub(again, who); await speakLine(again); } };
        o.appendChild(btn); });
      const on=live(b); if(on) wrap.dataset.stops=String(+wrap.dataset.stops+1);
      askBox.appendChild(o); const asked=speakLine(b.ask).then(()=>{ if(!done){ speaker=null; kidWaiting=true; } });
      /* GC1: dừng thật – chờ tối đa 5 giây (xem lại 3 giây), nửa chừng đáp án nhấp nháy nhẹ; không dừng – hỏi xong 1,5 giây nhân vật tự trả lời */
      (async()=>{ await asked; if(stopped || done) return;
        if(!on){ if(await kidWait(Tm.pass, ()=>done) || stopped) return; finish(good, true); return; }
        if(await kidWait(waitMs/2, ()=>done) || stopped){ if(done) gotIt(true); return; } good.classList.add('hint');
        if(await kidWait(waitMs/2, ()=>done) || stopped){ if(done) gotIt(true); return; } gotIt(false); stopSpeech(); finish(good, true); })(); });
    /* 🎈 bé chọn (lớp 1+): mọi lựa chọn đều đúng, nhân vật làm theo; không chọn thì sau một lúc nhân vật tự chọn */
    const choose=b=>new Promise(res=>{ const who=b.who || 'fox', a=actor(who); speaker=a; vi.textContent=b.vi || ''; askBox.innerHTML=''; let done=false;
      const o=el('div','escn-opts escn-choose');
      const go=async c=>{ if(done || stopped) return; done=true; o.querySelectorAll('button').forEach(x=>x.disabled=true); stopSpeech(); kidWaiting=false;
        speaker=a; apply(a, 'happy'); const p=self.pic(sc, c.pic); a.prop=p; a.pmode='hold'; await sayIt(c.say, who); askBox.innerHTML=''; speaker=null; await wait(350); res(); };
      b.choose.forEach(c=>{ const btn=el('button','escn-opt', this.picHtml(this.pic(sc, c.pic))); btn.dataset.k=c.pic; btn.onclick=()=>{ sfx.tap(); go(c); }; o.appendChild(btn); });
      askBox.appendChild(o); setSub(b.ask || 'You choose!', who); speakLine(b.ask || 'You choose!').then(()=>{ if(!done){ speaker=null; kidWaiting=true; } });
      const on=live(b); if(on) wrap.dataset.stops=String(+wrap.dataset.stops+1);
      (async()=>{ const r=await kidWait(on ? waitMs : Tm.pass, ()=>done); if(on) gotIt(!!r); if(r || stopped) return; go(b.choose[0]); })(); });
    /* 🎵 chant ôn cuối phim: đọc theo nhịp, dừng 3 giây sau mỗi dòng để bé nói theo */
    const sing=async b=>{ const who=b.who || 'fox', a=actor(who); vi.textContent=b.vi || ''; askBox.innerHTML='';
      for(const L of b.sing){ if(stopped) return; actors.forEach(x=>{ if(!x.hidden) apply(x, b.move==='clap' ? 'happy' : 'dance'); }); speaker=a; await sayIt(L, who); if(stopped) return;
        speaker=null; chip.textContent='🎤 '+tr('Con nói theo nhé!','Your turn!'); chip.hidden=false; kidWaiting=true; let pk=false; const pr=pickRow(L, ()=>{ pk=true; }); await kidWait(pr ? PickSay.WAIT : Tm.sing, ()=>pk); if(pr) pr.remove(); kidWaiting=false; chip.hidden=true; } };
    /* chuyển cảnh: mờ dần 0,6 giây */
    const transition=async i=>{ fade={t0:T(), out:true}; await wait(300); setScene(i); fade={t0:T(), out:false}; await wait(300); fade=null; dirty=true; };
    const stop=()=>{ if(stopped) return; stopped=true; cancelAnimationFrame(raf); if(ro) ro.disconnect(); speakRaw.onword=null; stopSpeech(); if(AV) AV.filmScale=oldScale; cv.width=0; cv.height=0; };   // TA1: trả bộ nhớ khung vẽ (iPad)
    wrap.__stop=stop;
    (async()=>{ await wait(300);
      /* lần xem thứ hai trở đi: cáo mời nói cùng */
      if(self.seen(self.key(sc))>0 || opt.again){ setSub('', 'fox'); sub.innerHTML=''; vi.textContent=''; await say(tr('Lần này con nói cùng cáo nhé!','This time, say it with Fox!')); }
      for(let i=0; i<S.length; i++){ if(stopped) return; if(i>0) await transition(i);
        for(const b of (S[i].beats || [])){ if(stopped) return;
          if(b.ask) await ask(b); else if(b.wait) await waitBeat(b); else if(b.do) await doBeat(b); else if(b.choose) await choose(b);
          else if(b.narr) await narr(b); else if(b.sing) await sing(b); else if(b.say) await line(b); } }
      if(stopped) return; this.mark(sc.topic, this.key(sc)); this.runs++; sub.innerHTML=''; askBox.innerHTML=''; vi.textContent='';
      /* GC1: nghi thức kết cố định – nhân vật vẫy tay, dòng cuối phim chạy nhanh, lời mời mềm (không ra lệnh), 3 nút cùng cỡ; tập sau chỉ chạy khi bé chạm */
      const nx=typeof opt.next==='function' ? opt.next() : null;
      actors.forEach(x=>{ if(!x.hidden) apply(x, 'wave'); });
      const cr=el('div','escn-credits', `🎬 <b>The End</b> · ${enSp(sc.title || '')}`); stageEl.appendChild(cr); setTimeout(()=>cr.remove(), 2600);
      const end=el('div','escn-end'), re=el('button','btn escn-again','<span class="escn-eic">🔁</span><span>'+tr('Xem lại','Watch again')+'</span>'), ok=el('button','btn escn-done','<span class="escn-eic">🏠</span><span>'+tr('Về nhà','Home')+'</span>');
      re.onclick=()=>{ sfx.tap(); stop(); self.play(box, sc, Object.assign({}, opt, {again:true})); }; ok.onclick=()=>{ sfx.tap(); stop(); opt.back && opt.back(); };
      end.appendChild(re);
      if(nx){ const nb=el('button','btn escn-next','<span class="escn-eic escn-post"><img alt=""></span><span>'+tr('Tập sau','Next episode')+'</span>'); nb.setAttribute('aria-label', tr('Tập sau','Next episode')+': '+enSp(nx.title || ''));
        try{ self.coverLater(nb.querySelector('img'), nx); }catch(e){} nb.onclick=()=>{ sfx.tap(); stop(); opt.playNext && opt.playNext(nx); }; end.appendChild(nb); }
      end.appendChild(ok);
      { const w=nx ? tr('Hẹn con tập sau nhé! Hay con muốn xem lại?','See you next time! Or watch it again?') : tr('Hay quá! Con muốn xem lại không?','That was fun! Watch it again?');
        setSub('', 'fox'); sub.innerHTML=''; vi.textContent=w; later(()=>{ if(!stopped && !wrap.dataset.rest) say(w); }, 700); }
      askBox.appendChild(end); if(opt.done) opt.done();
      /* mầm non xem 3 phim liền: cáo ngáp, gợi ý đi chơi; bé vẫn bấm xem tiếp được */
      if(mn && this.runs>=3 && this.runs%3===0){ const f=actor('fox'); apply(f, 'sleep'); wrap.dataset.rest='1';
        const m=el('div','escn-vi escn-rest', '🦊 '+tr('Mình đi chơi một chút nhé?','Shall we go and play for a bit?')); askBox.insertBefore(m, end); say(tr('Mình đi chơi một chút nhé?','Shall we go and play for a bit?')); }
      /* góp ý 221: còn chỗ dưới khung phim (điện thoại dọc, iPad) thì hàng nút nằm ngang BÊN DƯỚI khung – lộ nhân vật vẫy tay; hết chỗ mới chồng lên khung */
      { const r=stageEl.getBoundingClientRect(), room=(window.innerHeight || 0)-r.bottom; if(room>=140){ const rest=askBox.querySelector('.escn-rest'); const row=el('div','escn-endrow'); if(rest) row.appendChild(rest); row.appendChild(end); end.classList.add('below'); stageEl.after(row); } } })();
    return stop;
  }
};
