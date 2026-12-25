'use strict';
/* =========================================================
   GIỌNG AI (thử nghiệm): đọc MỌI câu tiếng Việt bằng một giọng AI (Piper vais1000) chạy ngay trong máy, offline.
   - Bố mẹ chọn "Giọng AI" ở trang bố mẹ. Chỉ khi đó app mới tải (~80 MB, một lần) – tải NGẦM, chỉ lúc đang ở màn hình chính.
   - Mọi việc nặng chạy trong js/aivoice-worker.js (Web Worker) → màn hình không đứng.
   - Đã chọn giọng AI thì app nạp giọng NGAY khi mở (file đã có sẵn trong máy), kể cả khi bé đã vào trò. Nạp xong là đọc giọng AI luôn, không đợi trò sau.
   - Mỗi lần mở app phải nạp lại mô hình vào bộ nhớ (iPhone: có thể hơn chục giây). Câu cần đọc trong lúc đó CHỜ giọng AI (tối đa 25 giây, có dòng báo nhỏ "Đang nạp giọng đọc…")
     chứ không đọc tạm giọng máy – để cả buổi chỉ một giọng. Chỉ khi lỗi hoặc quá 25 giây mới đọc giọng máy.
   - Luồng giọng bị máy tắt hoặc lỗi: tự nạp lại (tối đa 3 lần), không cần vào trang bố mẹ.
   - Câu nhiều đoạn: đang đọc đoạn này thì tạo trước đoạn sau. Câu đã tạo giữ lại tối đa 40 câu (khoảng 7 MB), cũ nhất bỏ trước.
   - Lỗi bất kỳ → đọc như cũ (giọng máy), ghi vào nhật ký lỗi.
   ========================================================= */
const AIVoice = {
  ID:'vi_VN-vais1000-medium', w:null, rid:0, pend:{}, ready:false, loading:false, prog:null, err:'', cache:new Map(), MAXC:40,
  turn:0, onchange:null, stored:false, tries:0, WAIT_MS:5000, loadMs:0, CALL_MS:{predict:8000, warm:120000, stored:8000},
  /* bản 208: thời gian chờ một câu theo độ dài (2,5 giây + 120 ms mỗi ký tự, tối đa 8 giây) – luồng giọng bị máy tắt ngầm thì không bắt bé chờ 20 giây */
  predMs(t){ return Math.min(8000, 2500+120*String(t || '').length); },
  wanted(){ return settings.voicePack==='ai' && LANG==='vi' && typeof Worker!=='undefined' && 'caches' in window; },
  emit(){ try{ this.onchange && this.onchange(this.status()); }catch(e){} },
  status(){ return {ready:this.ready, loading:this.loading, stored:this.stored, loadMs:this.loadMs, pct:this.prog&&this.prog.total ? Math.min(100, Math.round(this.prog.loaded*100/this.prog.total)) : 0, err:this.err}; },
  worker(){
    if(this.w) return this.w;
    this.w=new Worker('js/aivoice-worker.js', {type:'module'});
    this.w.onmessage=e=>{ const d=e.data, p=this.pend[d.id]; if(!p) return; if(d.prog){ p.prog&&p.prog(d.prog); return; }
      delete this.pend[d.id]; d.err ? p.no(new Error(d.err)) : p.ok(d.ok); };
    this.w.onerror=e=>{ this.fail(new Error('luồng giọng AI bị tắt: '+(e.message||'thiếu bộ nhớ?'))); };
    return this.w;
  },
  /* gọi luồng giọng; quá giờ (luồng bị máy tắt ngầm, không báo lỗi) thì coi như lỗi để còn đọc giọng máy và nạp lại */
  call(op, args, prog, ms=this.CALL_MS[op]){ return new Promise((ok,no)=>{ const id=++this.rid;
    const t=ms ? setTimeout(()=>{ if(this.pend[id]){ delete this.pend[id]; if(typeof FreezeLog==='object') FreezeLog.add({kind:'voice', op, lang:this===AIVoice ? 'Việt' : 'Anh'}); no(new Error('quá giờ chờ luồng giọng AI ('+op+')')); } }, ms) : 0;
    this.pend[id]={ok:v=>{ clearTimeout(t); ok(v); }, no:e=>{ clearTimeout(t); no(e); }, prog}; this.worker().postMessage({id, op, args}); }); },
  fail(e){
    this.err=String(e&&e.message||e); this.ready=false;
    for(const k in this.pend){ this.pend[k].no(new Error(this.err)); delete this.pend[k]; }
    if(this.w){ try{ this.w.terminate(); }catch(x){} this.w=null; }
    try{ Tele.error('aivoice '+this.err, 'giọng AI'); }catch(x){}
    this.emit();
    // tự nạp lại sau một lúc (8 s, 16 s, 24 s) – trước đây phải vào trang bố mẹ mới có lại giọng AI
    if(++this.tries<=3){ clearTimeout(this.t); this.t=setTimeout(()=>this.prepare(), 8000*this.tries); }
  },
  /* TẢI lần đầu (~80 MB) chỉ khi đang ở màn hình chính; còn NẠP giọng đã có trong máy thì làm ngay, cả khi bé đang chơi (chạy trong Worker, không đứng màn hình) */
  idle(){ const h=document.getElementById('home'); return !!h && !h.hidden && document.visibilityState==='visible' && !(typeof A2HS!=='undefined' && A2HS.holdDownload()); },
  async prepare(){
    if(!this.wanted() || this.ready || this.loading) return;
    clearTimeout(this.t); this.loading=true; this.err=''; this.emit();
    try{
      let st=false; try{ st=!!(await this.call('stored', {v:this.ID})); }catch(e){}
      this.stored=st;
      if(!st && this.roomFor && !(await this.roomFor(this.ID))){ this.err='space'; return; }   // bản 186: giọng tiếng Anh thứ hai – thiếu chỗ thì thôi
      if(!st){
        if(!this.idle()){ this.t=setTimeout(()=>this.prepare(), 15000); return; }
        await this.call('download', {v:this.ID}, p=>{ this.prog=p; this.emit(); }); this.stored=true;
      }
      const other=this===AIVoice ? AIVoiceEn : AIVoice; for(let i=0;i<240 && other && other.warming;i++) await new Promise(r=>setTimeout(r, 500));   // bản 208: không nạp hai mô hình cùng lúc
      const t0=Date.now(); this.warming=true; try{ await this.call('warm', {v:this.ID}); } finally{ this.warming=false; }   // nạp sẵn mô hình: câu đầu không phải chờ
      this.loadMs=Date.now()-t0; this.ready=true; this.tries=0; this.turn++;
    }catch(e){ this.fail(e); }
    finally{ this.loading=false; this.emit(); }
  },
  /* đang nạp giọng đã có trong máy: chờ một chút rồi đọc bằng giọng AI, để khỏi câu đầu giọng máy, câu sau giọng AI */
  waitReady(ms){ return new Promise(res=>{ const t0=Date.now(), iv=setInterval(()=>{ const dt=Date.now()-t0;
    if(this.ready || !this.loading || dt>=ms){ clearInterval(iv); this.busy(false); res(this.ready); } else if(dt>=700) this.busy(true); }, 100); }); },
  /* dòng báo nhỏ ở mép trên trong lúc chờ nạp giọng: không che nút nào, không chặn thao tác */
  busy(on){ let b=document.getElementById('aiVoiceBusy'); if(!on){ if(b) b.hidden=true; return; }
    if(!b){ b=document.createElement('div'); b.id='aiVoiceBusy'; b.className='aibusy'; b.textContent='🔊 Đang nạp giọng đọc…'; document.body.appendChild(b); } b.hidden=false; },
  /* app vừa quay lại sau khi bị ẩn: hỏi thử luồng giọng, không trả lời thì nạp lại */
  async ping(){ if(!this.ready || !this.w) return; try{ await this.call('stored', {v:this.ID}, null, 3000); }catch(e){ if(this.ready) this.fail(e); } },
  inGame(){ return typeof currentGame!=='undefined' && !!currentGame; },
  /* đã chọn giọng AI và giọng đã nạp xong → đọc giọng AI ngay, không chờ trò sau */
  active(){ return this.wanted() && this.ready; },
  /* sc (bản 220): hệ số length_scale khi học (vd 1.333 = 75% tốc độ); khoá cache gồm cả sc để bản chậm và bản thường không lẫn */
  synth(text, sc){
    const k=(sc ? sc+'|' : '')+text; if(this.cache.has(k)){ const v=this.cache.get(k); this.cache.delete(k); this.cache.set(k, v); return v; }
    const p=this.call('predict', sc ? {text, v:this.ID, sc} : {text, v:this.ID}, null, this.predMs(text)*(sc ? sc*1.05 : 1)).catch(e=>{ this.cache.delete(k); throw e; });
    this.cache.set(k, p); while(this.cache.size>this.MAXC) this.cache.delete(this.cache.keys().next().value);
    return p;
  },
  /* bản 186: giọng AI nhỏ thì nâng lên cho rõ; GC3a: đỉnh luôn ≤ 0,7 (−3 dBFS) */
  level(pcm){ let pk=0; for(let i=0;i<pcm.length;i+=4){ const a=Math.abs(pcm[i]); if(a>pk) pk=a; } if(pk>0.02 && (pk<0.6 || pk>0.7)){ const k=0.7/pk; for(let i=0;i<pcm.length;i++) pcm[i]*=k; } },
  /* KE1 (bản 384): kể chuyện – tell={pitch, tempo, gain}. Đổi cao độ mà giữ độ dài: tạo giọng chậm hơn pitch lần rồi phát nhanh hơn pitch lần */
  tellSc(sc, tell){ return tell ? Math.max(.55, Math.min(1.75, Math.round((sc||1)*tell.tempo*tell.pitch*1000)/1000)) : sc; },
  play({pcm, rate}, g, tell){
    unlockAudio(false); if(!actx){ const e=new Error('no audio'); e.soft=true; return Promise.reject(e); }   // chưa có tiếng (bé chưa chạm màn hình): đọc như cũ, KHÔNG tắt giọng AI
    return new Promise(res=>{
      if(g!==speakGen){ res(); return; }
      this.level(pcm);
      const b=actx.createBuffer(1, pcm.length, rate); b.copyToChannel(pcm, 0);
      const src=actx.createBufferSource(); src.buffer=b; const pr=tell ? tell.pitch : 1, len=b.duration/pr; let to=Mix.voice||actx.destination; if(tell){ src.playbackRate.value=pr; const v=actx.createGain(); v.gain.value=tell.gain; v.connect(to); to=v; } src.connect(to);
      const dk=Duck.on(); let done=false; const fin=()=>{ if(!done){ done=true; Duck.off(dk); if(curClip===src) curClip=null; res(); } };
      src.onended=fin; curClip=src; src.start(); if(speakRaw.onclip) speakRaw.onclip(len, this._cur); setTimeout(fin, len*1000+400);   // stopSpeech() dừng curClip
    });
  },
  async speak(t, g, sc, tell){
    const ss=splitSent(callBe(t)); if(!ss.length) return; sc=this.tellSc(sc, tell);
    let next=this.synth(ss[0], sc);
    for(let i=0;i<ss.length;i++){
      const cur=await next; if(g!==speakGen) return;
      next = i+1<ss.length ? this.synth(ss[i+1], sc) : null;   // đọc đoạn này, tạo trước đoạn sau
      if(next) next.catch(()=>{});   // bị huỷ (dừng đọc / lỗi) thì thôi, không thành lỗi ngầm
      this._cur=ss[i]; await this.play(cur, g, tell); if(g!==speakGen) return;
    }
  },
  /* tạo trước một câu sắp đọc (vd câu hỏi tiếp theo) – không chặn gì, lỗi thì bỏ qua */
  prefetch(t, tell){ if(this.active()){ const sc=this.tellSc(Learn.plan(t, 'vi').sc, tell); for(const s of splitSent(callBe(t))) this.synth(s, sc).catch(()=>{}); } },
  async remove(){ this.ready=false; this.cache.clear(); try{ await this.call('remove', {v:this.ID}); }catch(e){} this.emit(); }
};
/* 🇺🇸 bản 180: GIỌNG AI TIẾNG ANH – cùng cách với giọng AI tiếng Việt (Piper trong Worker riêng, tải ngầm một lần ~65 MB, chạy offline), đọc MỌI câu tiếng Anh,
   không cần thu sẵn từng câu. Giọng en_US-kristin-medium (dữ liệu LibriVox, công cộng). Anh-Anh (settings.enAccent='uk') từ bản 186 dùng giọng AI en_GB-cori-medium.
   Chưa nạp xong thì đọc giọng máy ngay (không chờ) – nạp xong thì dùng giọng AI. Chữ sáng theo giọng: báo từng chữ theo tỉ lệ độ dài như onboundary. */
const AIVoiceEn = Object.assign(Object.create(AIVoice), {
  ID:'en_US-kristin-medium', w:null, rid:0, pend:{}, ready:false, loading:false, prog:null, err:'', cache:new Map(), MAXC:40, turn:0, onchange:null, stored:false, tries:0, loadMs:0, t:0, used:0,
  wanted(){ return settings.enAI!==false && typeof Worker!=='undefined' && 'caches' in window && (!window.BHV_TEST || !!window.BHV_AIEN); },
  busy(){}, need:false, VOICES:{us:'en_US-kristin-medium', uk:'en_GB-cori-medium'}, NEED_MB:90,
  /* bản 186: hai giọng (Mỹ / Anh) cùng nằm trên máy, chỉ nạp vào bộ nhớ giọng đang chọn. Đổi giọng: bỏ câu đã tạo, nạp giọng kia (đã tải thì không tải lại) */
  switchAccent(){ this.ready=false; this.cache.clear(); this.err=''; this.tries=0; this.emit(); this.prepare(); },
  async storedOf(v){ try{ return !!(await this.call('stored', {v})); }catch(e){ return false; } },
  async removeVoice(v){ if(v===this.ID){ this.ready=false; this.cache.clear(); } try{ await this.call('remove', {v}); }catch(e){} if(v===this.ID) this.stored=false; this.emit(); },
  /* tải giọng thứ hai: kiểm chỗ trống trước (~90 MB); thiếu thì báo nhẹ, đọc giọng máy, không tự xoá gì */
  async roomFor(v){ const o=Object.values(this.VOICES).find(x=>x!==v); if(!o || !(await this.storedOf(o))) return true;
    try{ const e=await navigator.storage.estimate(); if(e && e.quota) return (e.quota-(e.usage||0))/1e6 >= this.NEED_MB; }catch(x){} return true; },
  /* chỉ nạp mô hình vào bộ nhớ khi app cần đọc tiếng Anh (đỡ tốn RAM: iPhone giữ hai mô hình cùng lúc dễ thiếu bộ nhớ); trước đó chỉ tải ngầm file ở màn hình chính */
  async prepare(){ if(!this.wanted() || this.ready || this.loading) return; if(this.need) return AIVoice.prepare.call(this);
    this.loading=true; this.emit();
    try{ let st=false; try{ st=!!(await this.call('stored', {v:this.ID})); }catch(e){}
      this.stored=st;   // bản 197: chưa có thì tự tải ngầm ở màn hình chính (chủ dự án 2026-12-18)
      if(!st && !(await this.roomFor(this.ID))){ this.err='space'; return; }
      if(!st && this.idle()){ await this.call('download', {v:this.ID}, p=>{ this.prog=p; this.emit(); }); this.stored=true; }
      else if(!st){ clearTimeout(this.t); this.t=setTimeout(()=>this.prepare(), 15000); } }
    catch(e){ this.err=String(e&&e.message||e); } finally{ this.loading=false; this.emit(); } },
  /* trò có tiếng Anh vừa mở: nạp trước để câu đầu khỏi chờ */
  warmUp(){ clearTimeout(this.relT); if(!this.wanted()) return; this.need=true; if(!this.ready && !this.loading) this.prepare(); },
  /* bản 208: rời khu tiếng Anh 2 phút thì tắt luồng giọng Anh, trả bộ nhớ (iPad/iPhone dễ thiếu RAM khi giữ hai mô hình) */
  RELEASE_MS:120000, relT:0,
  later(){ clearTimeout(this.relT); if(this.w) this.relT=setTimeout(()=>this.release(), this.RELEASE_MS); },
  release(){ clearTimeout(this.relT); if(this.loading || this.warming) return; for(const k in this.pend){ this.pend[k].no(new Error('đã tắt')); delete this.pend[k]; }
    if(this.w){ try{ this.w.terminate(); }catch(x){} this.w=null; } this.ready=false; this.need=false; this.cache.clear(); this.emit(); },
  fail(e){ const T=Tele.error; Tele.error=(m, w)=>T.call(Tele, m, 'giọng AI tiếng Anh'); try{ AIVoice.fail.call(this, e); } finally{ Tele.error=T; } },
  /* bản 182: Piper đọc từ đơn không dấu câu ("duck") bị kéo dài ~2 giây và giật thành nhiều đoạn; thêm dấu chấm thì gọn ~0,5 giây */
  /* bản 183: 🌍 Thế giới tiếng Anh (và Studio mở từ đó) đọc chậm, rõ cho bé: Piper length_scale 1.3 (chậm ~30%), noise thấp hơn cho âm gọn; nghỉ ngắn giữa các câu. Bố mẹ tắt được (settings.enSlow) */
  SLOW:[0.5, 1.3, 0.55],
  /* TA1: lớp 4+ mặc định đọc tốc độ thường (bố mẹ bật lại được: settings.enSlow=true) */
  /* PHIM0: trong lúc phim chạy, tốc độ theo cấp của phim (EnScene.scaleOf); phim dừng thì trả lại (filmScale=null) */
  filmScale:null,
  slow(){ if(this.filmScale!=null) return this.filmScale>1.05; const big=typeof levelNum==='function' && levelNum()>=4, on=settings.enSlow===true || (settings.enSlow!==false && !big); return on && (currentGame==='enworld' || (currentGame==='studio' && !!window.EN_WORLD_TOPIC)); },
  /* bản 220: sc số = tốc độ khi học (Learn) – thay cho SLOW 1.3 cũ; phim vẫn theo filmScale */
  scNow(opt){ if(this.filmScale!=null) return null; if(opt && opt.sc!=null) return opt.sc; return Learn.on() && settings.enSlow!==false ? Learn.plan('x', 'en').sc : null; },
  synth(text, slow, sc){ const t0=String(text).trim(), t=/[.!?…,]$/.test(t0) ? t0 : t0+'.', scN=Array.isArray(sc) ? sc[1] : sc, fsc=this.filmScale, sl=sc ? false : slow==null ? this.slow() : !!slow, k=(fsc!=null ? 'f'+fsc+'|' : sc ? 'x'+sc+'|' : sl ? 's|' : '')+t;
    if(this.cache.has(k)){ const v=this.cache.get(k); this.cache.delete(k); this.cache.set(k, v); return v; }
    const p=this.call('predict', fsc!=null ? {text:t, v:this.ID, sc:[this.SLOW[0], fsc, this.SLOW[2]]} : sc ? {text:t, v:this.ID, sc:Array.isArray(sc) ? sc : [this.SLOW[0], sc, this.SLOW[2]]} : sl ? {text:t, v:this.ID, sc:this.SLOW} : {text:t, v:this.ID}, null, this.predMs(t)*(sc ? scN*1.05 : sl || fsc>1 ? 1.3 : 1)).catch(e=>{ this.cache.delete(k); throw e; });
    this.cache.set(k, p); while(this.cache.size>this.MAXC) this.cache.delete(this.cache.keys().next().value);
    return p; },
  /* KE1: khu đọc chậm giữ giọng gọn (SLOW), còn lại giữ độ sinh động mặc định của mô hình */
  scTell(sc, tell){ if(!tell || this.filmScale!=null) return sc; const b=sc || (this.slow() ? this.SLOW[1] : 0); return b ? this.tellSc(b, tell) : [0.667, this.tellSc(1, tell), 0.8]; },
  say(text, opt){
    if(!this.ready || this.sessAI===false){ this.warmUp(); return null; }   // chưa nạp xong: câu này đọc giọng máy, nạp ngầm cho các câu sau
    // TA1: mỗi buổi một giọng – mở trò lúc giọng AI chưa sẵn sàng thì cả buổi đọc giọng máy (sessAI=false), buổi sau mới dùng giọng AI
    const t=noEmo(String(text)), ss=splitSent(t); if(!ss.length) return null;
    const g=speakGen; this.used++;
    const tell=opt && opt.tell, sc=this.scTell(this.scNow(opt), tell), sl=Array.isArray(sc) ? false : sc ? true : this.slow();
    return (async()=>{ let off=0, next=this.synth(ss[0], sl, sc);
      for(let i=0;i<ss.length;i++){ let cur;
        try{ cur=await next; }catch(e){ if(g!==speakGen) return; this.fail(e); return speakRaw(ss.slice(i).join(' '), 'en', Object.assign({}, opt, {noAI:true})); }
        if(g!==speakGen) return;
        next = i+1<ss.length ? this.synth(ss[i+1], sl, sc) : null; if(next) next.catch(()=>{});
        const at=t.indexOf(ss[i], off); off=at+ss[i].length; this.words(text, ss[i], Math.max(0, at), cur.pcm.length/cur.rate/(tell ? tell.pitch : 1));
        try{ await this.play(cur, g, tell); }catch(e){ if(g!==speakGen) return; return speakRaw(ss.slice(i).join(' '), 'en', Object.assign({}, opt, {noAI:true})); }
        if(g!==speakGen) return; if(sl && i+1<ss.length) await new Promise(r=>setTimeout(r, 350)); } })();   // chậm: nghỉ giữa câu
  },
  words(text, s, at, dur){ const fn=speakRaw.onword; if(!fn || !dur) return; const g=speakGen, re=/\S+/g; let m;
    while((m=re.exec(s))){ const ci=at+m.index, ms=dur*1000*(m.index/Math.max(1, s.length));
      setTimeout(()=>{ if(g===speakGen && speakRaw.onword===fn) try{ fn({name:'word', charIndex:ci}, text); }catch(e){} }, ms); } },
  prefetch(t, tell){ if(this.active()){ const sc=this.scTell(this.scNow(), tell); for(const s of splitSent(noEmo(String(t)))) this.synth(s, null, sc).catch(()=>{}); } }
});
Object.defineProperty(AIVoiceEn, 'ID', {configurable:true, get(){ return this.VOICES[typeof settings!=='undefined' && settings && settings.enAccent==='uk' ? 'uk' : 'us']; }});   // bản 186: giọng theo Anh-Mỹ / Anh-Anh
/* bọc speakText (core.js): tiếng Việt + đã chọn giọng AI → đọc giọng AI; đang nạp thì chờ (tối đa 25 giây); lỗi → đọc như cũ */
{
  const base=speakText;
  /* một lượt đọc với hệ số sc (bản 220) */
  const once=async function(t, lang, g, sc, tell){
    if(lang==='vi' && AIVoice.wanted()){
      if(!AIVoice.ready){
        if(!AIVoice.loading) AIVoice.prepare();   // chưa nạp (vd vừa lỗi): nạp lại ngay, không chặn câu này
        if(AIVoice.loading && AIVoice.stored && !AIVoice.tries){ await AIVoice.waitReady(AIVoice.WAIT_MS); if(g!==speakGen) return; }   // bản 208: đã lỗi trong buổi thì đọc giọng máy ngay
      }
      if(AIVoice.ready){
        try{ return await AIVoice.speak(t, g, sc, tell); }catch(e){ if(!(e && e.soft)) AIVoice.fail(e); if(g!==speakGen) return; }
      }
    }
    if(sc || tell){ const x=noEmo(callBe(t)); return x ? speakRaw(x, lang, {sc, tell, rate:sc && lang==='vi' ? learnRate() : undefined}) : undefined; }
    return base(t, lang, g);
  };
  /* 🐢 bản 220: nội dung đang dạy đọc ~75% tốc độ; câu ngắn (chữ cái, từ, cụm ≤ 4 từ) đọc lại lần 2 cùng tốc độ sau ~600 ms.
     Trong lúc đọc lần 1 đã có sẵn bản chậm trong cache (cùng khoá) nên lần 2 không phải chờ. */
  speakText=async function(t, lang, g, tell){
    const P=Learn.plan(t, lang);
    speakText.last={t:String(t), lang, sc:P.sc, again:P.again, tell};
    await once(t, lang, g, P.sc, tell);
    if(!P.again || tell || g!==speakGen) return;
    await new Promise(r=>setTimeout(r, Learn.GAP)); if(g!==speakGen) return;
    speakText.agains=(speakText.agains||0)+1;
    return once(t, lang, g, P.sc);
  };
}
// mỗi lần mở trò / về màn hình chính là một lượt mới (main.js nạp sau file này nên bọc lúc trang đã nạp xong)
window.addEventListener('DOMContentLoaded', ()=>{
  for(const n of ['openGame','goHome']){ const f=window[n]; if(typeof f==='function') window[n]=function(...a){ AIVoice.turn++; if(n==='openGame' && ['english','enworld','wordday','fetch'].includes(a[0])){ AIVoiceEn.sessAI=!!AIVoiceEn.ready; AIVoiceEn.warmUp(); } if(n==='goHome') AIVoiceEn.sessAI=null; if(n==='goHome' || (n==='openGame' && !['english','enworld','wordday','fetch'].includes(a[0]))) (n==='openGame' && a[0]==='studio' ? AIVoiceEn.release() : AIVoiceEn.later());   /* bản 213: Studio không đọc tiếng Anh – nhả luồng giọng Anh ngay cho camera, nhận mặt, 3D đủ bộ nhớ */ return f.apply(this, a); }; }
});
// mở app: đã chọn giọng AI thì nạp ngay (file đã có trong máy), không đợi bé về màn hình chính
window.addEventListener('load', ()=>setTimeout(()=>{ AIVoice.prepare(); AIVoiceEn.prepare(); }, 50));
// quay lại app (iPhone hay tắt luồng ngầm khi app bị ẩn): kiểm tra luồng giọng, chưa có thì nạp lại
document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState!=='visible') return; AIVoice.tries=0; AIVoice.ready ? AIVoice.ping() : AIVoice.prepare(); AIVoiceEn.tries=0; AIVoiceEn.ready ? AIVoiceEn.ping() : AIVoiceEn.prepare(); });
