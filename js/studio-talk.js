'use strict';
/* =========================================================
   🗣️ STUDIO – ĐỒ VẬT BIẾT NÓI (bản 278, TK4 – docs/superpowers/plans/2026-12-21-tk-studio-kieu-tiktok.md)
   Không cần camera. Bé chọn tranh tự vẽ, một bạn thú bông, hoặc ảnh chụp nhanh khung Studio → kéo một đường đặt miệng →
   🎙️ thu giọng (tối đa 30 giây) → xem: miệng mở theo âm lượng (AnalyserNode), mắt chớp ngẫu nhiên, đổi giọng vui bằng playbackRate.
   Lưu lên kệ "Nhà mình" như một clip kind:'talk' (tranh + vị trí miệng + tiếng), không ghi video.
   Lối vào: thẻ 🗣️ trong bảng 🎯 Thử thách. Tiền tố CSS: sdt-
   ========================================================= */
const StudioTalk = {
  MAX_MS:30000, _maxMs:null,
  RATES:[[1.35,'🐭','Giọng chuột','Mouse voice'],[1,'🙂','Giọng thật','My voice'],[0.8,'🐻','Giọng gấu','Bear voice']],
  /* miệng mở theo mức âm 0–1 (đã làm mượt) – tách riêng để test được */
  open(level){ return Math.max(0.08, Math.min(1, level*3.2)); },
  /* vẽ một khung: tranh + mắt chớp + miệng (mouth: {x1,y1,x2,y2} 0–1) */
  render(x, W, H, pic, mouth, level, t, eyes){
    x.clearRect(0, 0, W, H); x.fillStyle='#fffaf2'; x.fillRect(0, 0, W, H);
    if(pic){ const s=Math.min(W/pic.width, H/pic.height), w=pic.width*s, h=pic.height*s; x.drawImage(pic, (W-w)/2, (H-h)/2, w, h); }
    const m=mouth || {x1:0.4, y1:0.62, x2:0.6, y2:0.62}, mx=(m.x1+m.x2)/2*W, my=(m.y1+m.y2)/2*H, mw=Math.max(W*0.06, Math.hypot((m.x2-m.x1)*W, (m.y2-m.y1)*H)), ang=Math.atan2((m.y2-m.y1)*H, (m.x2-m.x1)*W), o=this.open(level||0);
    if(eyes!==false){ const blink=(t%3.3)<0.13, ey=my-mw*0.85, gap=mw*0.42, er=Math.max(6, mw*0.2);
      for(const k of [-1, 1]){ const ex=mx+k*gap; x.fillStyle='#fff'; x.strokeStyle='#3d3262'; x.lineWidth=Math.max(2, er*0.14);
        if(blink){ x.beginPath(); x.moveTo(ex-er, ey); x.quadraticCurveTo(ex, ey+er*0.5, ex+er, ey); x.stroke(); continue; }
        x.beginPath(); x.ellipse(ex, ey, er, er*1.12, 0, 0, Math.PI*2); x.fill(); x.stroke(); x.fillStyle='#2d2433'; x.beginPath(); x.arc(ex+er*0.12, ey+er*0.12, er*0.5, 0, Math.PI*2); x.fill();
        x.fillStyle='#fff'; x.beginPath(); x.arc(ex+er*0.3, ey-er*0.12, er*0.16, 0, Math.PI*2); x.fill(); } }
    x.save(); x.translate(mx, my); x.rotate(ang);
    const hh=mw*0.42*o; x.fillStyle='#5a2a35'; x.strokeStyle='#3a1a22'; x.lineWidth=Math.max(2, mw*0.05);
    x.beginPath(); x.moveTo(-mw/2, 0); x.quadraticCurveTo(0, -hh*0.35, mw/2, 0); x.quadraticCurveTo(0, hh*1.6+mw*0.04, -mw/2, 0); x.closePath(); x.fill(); x.stroke();
    if(o>0.25){ x.save(); x.clip(); x.fillStyle='#ff8fa3'; x.beginPath(); x.ellipse(0, hh*1.1, mw*0.24, hh*0.5, 0, 0, Math.PI*2); x.fill(); x.restore(); }
    x.restore();
  },
  /* ---- màn đồ vật nói ---- */
  start(S){
    if(!S.root || (S.rec && S.rec.state!=='idle')) return; S.enter('talk'); S.root.querySelectorAll('.sdc-pick').forEach(x=>x.remove());
    const ov=el('div','sd-libv sdt-talk'), head=el('div','sd-lhead', '<b>🗣️ '+tr('Đồ vật biết nói','Talking things')+'</b>'), close=el('button','sd-close','✖'), body=el('div','sdt-body');
    close.setAttribute('aria-label', tr('Đóng','Close')); head.appendChild(close); ov.append(head, body); S.root.appendChild(ov);
    const st=this.st={S, ov, body, pic:null, mouth:null, blob:null, url:null, raf:0, alive:true, audio:null, rate:1, mic:null, mr:null};
    const end=()=>{ if(!st.alive) return; st.alive=false; this.stop(st); ov.remove(); if(S._lvEnd===end) S._lvEnd=null; S.duckLoop(false); if(this.st===st) this.st=null; };
    S._lvEnd=end; S.duckLoop(true); close.onclick=()=>{ sfx.tap(); end(); };
    this.choose(st); say(biSay('Chọn một bạn để nói nhé', 'Pick something to talk'));
  },
  stop(st){ cancelAnimationFrame(st.raf); st.raf=0; try{ if(st.mr && st.mr.state!=='inactive') st.mr.stop(); }catch(e){} if(st.ownMic) st.ownMic.getTracks().forEach(t=>t.stop()); st.ownMic=null;
    if(st.audio){ st.audio.pause(); st.audio.removeAttribute('src'); st.audio=null; } if(st.url){ URL.revokeObjectURL(st.url); st.url=null; } if(st.ctx){ st.ctx.close().catch(()=>{}); st.ctx=null; } },
  /* bước 1: chọn tranh */
  choose(st){ const b=st.body; b.innerHTML=''; const g=el('div','sdt-grid'); b.appendChild(el('div','sdt-step', tr('1. Chọn một bạn','1. Pick one'))); b.appendChild(g);
    const add=(label, paint, pick)=>{ const btn=el('button','sdt-opt'), c=document.createElement('canvas'); c.width=c.height=160; paint(c.getContext('2d')); btn.appendChild(c); btn.setAttribute('aria-label', label); btn.onclick=()=>{ sfx.tap(); pick(); }; g.appendChild(btn); return btn; };
    // bạn thú bông vẽ sẵn
    ['buddy-teddy','buddy-kitten','buddy-puppy','buddy-rabbit','buddy-elephant','buddy-frog'].filter(id=>typeof STUDIO_CHARS==='object' && STUDIO_CHARS[id]).forEach(id=>{
      const mk=sz=>{ const c=document.createElement('canvas'); c.width=Math.round(sz*0.8); c.height=sz; const x=c.getContext('2d'); x.translate(c.width/2, sz-8); STUDIO_CHARS[id].draw(x, sz-16, 0.3, 0.5); return c; };
      add(id, x=>x.drawImage(mk(160), 16, 0, 128, 160), async ()=>{ mk(720); const K=STUDIO_CHARS._kit; for(let i=0;i<15 && K && K.FUR.q.length;i++) await new Promise(r=>setTimeout(r,100)); if(!st.alive) return; st.pic=mk(720); st.kind='buddy';   /* chờ lông vẽ sẵn xong (≤ 1,5 giây) */
        st.mouth={x1:0.45, y1:0.455, x2:0.55, y2:0.455};   /* chỗ mõm của thú bông (đầu ở 0,64u trên chân) */ this.place(st); }).dataset.id=id; });
    // ảnh chụp nhanh khung Studio (camera hay phông) – chỉ trong máy
    const cv=st.S.state.canvas; if(cv && cv.width) add(tr('Chụp nhanh','Snapshot'), x=>{ x.fillStyle='#efe7fb'; x.fillRect(0, 0, 160, 160); x.font='72px sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText('📸', 80, 84); },
      ()=>{ const c=document.createElement('canvas'), k=Math.min(1, 720/Math.max(cv.width, cv.height)); c.width=Math.round(cv.width*k); c.height=Math.round(cv.height*k); c.getContext('2d').drawImage(cv, 0, 0, c.width, c.height); st.pic=c; st.kind='snap'; st.mouth=null; this.place(st); }).dataset.id='snap';
    // tranh tự vẽ (mới nhất trước)
    if(typeof StudioArt==='object') StudioArt.load().then(items=>{ if(!st.alive) return; items.slice(0, 6).forEach(it=>{ const r=it.rec; if(!r || !(r.img || r.thumb)) return;
      const btn=add(tr('Tranh của bé','My drawing'), ()=>{}, ()=>{ const im=new Image(), u=URL.createObjectURL(r.img || r.thumb); im.onload=()=>{ URL.revokeObjectURL(u); if(!st.alive) return; st.pic=im; st.kind='art'; st.mouth=null; this.place(st); }; im.src=u; });
      btn.dataset.id=it.id; const tu=r.thumb && URL.createObjectURL(r.thumb); if(tu){ const im=new Image(); im.onload=()=>{ const x=btn.querySelector('canvas').getContext('2d'), s=Math.min(160/im.width, 160/im.height); x.drawImage(im, (160-im.width*s)/2, (160-im.height*s)/2, im.width*s, im.height*s); URL.revokeObjectURL(tu); }; im.src=tu; } }); }).catch(()=>{});
  },
  /* bước 2: kéo một đường đặt miệng */
  place(st){ const b=st.body; b.innerHTML=''; b.appendChild(el('div','sdt-step', tr('2. Kéo một đường để đặt miệng','2. Drag a line to place the mouth')));
    const c=el('canvas','sdt-cv'); c.width=720; c.height=Math.round(720*Math.min(1.4, Math.max(0.7, st.pic.height/st.pic.width))); b.appendChild(c); const x=c.getContext('2d');
    const paint=()=>this.render(x, c.width, c.height, st.pic, st.mouth, 0.15, performance.now()/1000, !!st.mouth && st.kind!=='buddy');
    let a=null; const pt=e=>{ const r=c.getBoundingClientRect(); return {x:(e.clientX-r.left)/r.width, y:(e.clientY-r.top)/r.height}; };
    c.addEventListener('pointerdown', e=>{ a=pt(e); c.setPointerCapture && c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', e=>{ if(!a) return; const p=pt(e); st.mouth={x1:a.x, y1:a.y, x2:p.x, y2:p.y}; paint(); });
    c.addEventListener('pointerup', e=>{ if(!a) return; const p=pt(e); if(Math.hypot(p.x-a.x, p.y-a.y)<0.03) st.mouth={x1:p.x-0.08, y1:p.y, x2:p.x+0.08, y2:p.y}; else st.mouth={x1:a.x, y1:a.y, x2:p.x, y2:p.y}; a=null; paint(); go.disabled=false; });
    if(!st.mouth) st.mouth={x1:0.42, y1:0.6, x2:0.58, y2:0.6}; paint();
    const row=el('div','sdt-row'), back=el('button','sdt-btn','↩️ '+tr('Chọn lại','Back')), go=el('button','sdt-btn sdt-go','🎙️ '+tr('Thu giọng','Record voice'));
    back.onclick=()=>{ sfx.tap(); this.choose(st); }; go.onclick=()=>{ sfx.tap(); this.record(st); }; row.append(back, go); b.appendChild(row); },
  /* bước 3: thu giọng – micro của Studio nếu có, không thì xin riêng (tắt ngay khi xong) */
  async record(st){ const b=st.body; let tr0=st.S.micTrack ? st.S.micTrack() : null, stream=null;
    try{ if(tr0 && tr0.readyState==='live'){ stream=new MediaStream([tr0.clone()]); } else { stream=await navigator.mediaDevices.getUserMedia({audio:true}); st.ownMic=stream; } }
    catch(e){ st.S.note('Máy chưa cho thu giọng. Bố mẹ bật micro giúp bé nhé!','The microphone is not available. Ask a parent to allow it.'); return; }
    if(!st.alive){ stream.getTracks().forEach(t=>t.stop()); return; }
    const type=['audio/mp4','audio/webm;codecs=opus','audio/webm'].find(t=>window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
    let mr; try{ mr=new MediaRecorder(stream, type ? {mimeType:type} : undefined); }catch(e){ stream.getTracks().forEach(t=>t.stop()); st.S.note('Máy chưa thu giọng được.','This device cannot record sound.'); return; }
    st.mr=mr; const ch=[]; mr.ondataavailable=e=>{ if(e.data && e.data.size) ch.push(e.data); };
    b.querySelectorAll('.sdt-row').forEach(x=>x.remove()); const row=el('div','sdt-row'), stop=el('button','sdt-btn sdt-stop','⏹ '+tr('Xong','Done')), left=el('span','sdt-left'); row.append(left, stop); b.appendChild(row);
    const t0=performance.now(), max=this._maxMs || this.MAX_MS, tick=()=>{ if(!st.alive || mr.state!=='recording') return; const s=Math.max(0, Math.ceil((max-(performance.now()-t0))/1000)); left.textContent='🔴 '+s+'s'; if(performance.now()-t0>=max) return mr.stop(); st.raf=requestAnimationFrame(tick); };
    mr.onstop=()=>{ stream.getTracks().forEach(t=>t.stop()); if(st.ownMic){ st.ownMic.getTracks().forEach(t=>t.stop()); st.ownMic=null; } if(!st.alive) return;
      st.blob=new Blob(ch, {type:(mr.mimeType||type||'audio/webm').split(';')[0]}); st.dur=Math.round((performance.now()-t0)/100)/10; this.show(st); };
    stop.onclick=()=>{ sfx.tap(); if(mr.state==='recording') mr.stop(); };
    mr.start(250); tick(); },
  /* bước 4: xem – miệng theo âm lượng */
  show(st){ const b=st.body; b.innerHTML=''; const c=el('canvas','sdt-cv'); c.width=720; c.height=Math.round(720*Math.min(1.4, Math.max(0.7, st.pic.height/st.pic.width))); b.appendChild(c);
    const row=el('div','sdt-row'), rates=el('div','sdt-rates'), redo=el('button','sdt-btn','🔁 '+tr('Thu lại','Redo')), keep=el('button','sdt-btn sdt-keep','💾 '+tr('Giữ lại','Keep'));
    this.RATES.forEach(([v, ic, vi, en])=>{ const k=el('button','sdt-rate'+(v===st.rate ? ' on' : ''), ic); k.dataset.r=v; k.setAttribute('aria-label', tr(vi, en)); k.onclick=()=>{ sfx.tap(); st.rate=v; rates.querySelectorAll('button').forEach(z=>z.classList.toggle('on', z===k)); this.play(st, c); }; rates.appendChild(k); });
    redo.onclick=()=>{ sfx.tap(); this.stop(st); this.place(st); }; keep.onclick=()=>{ sfx.tap(); this.keep(st); };
    row.append(redo, keep); b.append(rates, row); c.onclick=()=>this.play(st, c); this.play(st, c); },
  play(st, c){ this.stop2(st); const x=c.getContext('2d'), A=st.audio=new Audio(); st.url=URL.createObjectURL(st.blob); A.src=st.url; A.playbackRate=st.rate; A.preservesPitch=false; A.mozPreservesPitch=false; A.webkitPreservesPitch=false;
    let an=null, buf=null; try{ const AC=window.AudioContext || window.webkitAudioContext; st.ctx=new AC(); const src=st.ctx.createMediaElementSource(A); an=st.ctx.createAnalyser(); an.fftSize=512; src.connect(an); an.connect(st.ctx.destination); buf=new Uint8Array(an.fftSize); }catch(e){ an=null; }
    let lv=0; const loop=()=>{ if(!st.alive || st.audio!==A) return; let v=0; if(an){ an.getByteTimeDomainData(buf); let s=0; for(let i=0;i<buf.length;i++){ const d=(buf[i]-128)/128; s+=d*d; } v=Math.sqrt(s/buf.length); } else if(!A.paused) v=0.2+0.15*Math.sin(performance.now()/90);
      if(typeof this._fake==='number') v=this._fake; lv=lv*0.6+v*0.4; this.level=lv; this.render(x, c.width, c.height, st.pic, st.mouth, A.paused && typeof this._fake!=='number' ? 0 : lv, performance.now()/1000, st.kind!=='buddy'); st.raf=requestAnimationFrame(loop); };
    A.play().catch(()=>{}); loop(); },
  stop2(st){ cancelAnimationFrame(st.raf); st.raf=0; if(st.audio){ st.audio.pause(); st.audio.removeAttribute('src'); st.audio=null; } if(st.url){ URL.revokeObjectURL(st.url); st.url=null; } if(st.ctx){ st.ctx.close().catch(()=>{}); st.ctx=null; } },
  /* lưu lên kệ: tranh (ảnh nhỏ), vị trí miệng, tiếng – không ghi video */
  keep(st){ if(st.busy) return; st.busy=true; const S=st.S, c=document.createElement('canvas'), k=Math.min(1, 540/Math.max(st.pic.width, st.pic.height)); c.width=Math.round(st.pic.width*k); c.height=Math.round(st.pic.height*k); c.getContext('2d').drawImage(st.pic, 0, 0, c.width, c.height);
    c.toBlob(pic=>{ const rec={id:'t'+Date.now()+'-'+Math.random().toString(36).slice(2,7), kid:KID, ts:Date.now(), kind:'talk', mime:st.blob.type, dur:st.dur||0, blob:st.blob, pic, thumb:pic, mouth:st.mouth, rate:st.rate, eyes:st.kind!=='buddy'};
      StudioLib.add(rec).then(()=>{ c.width=0; studioPersist(); st.busy=false; this.lastId=rec.id; S.note('Đã cất lên kệ 🎞️ rồi!','Saved to your shelf 🎞️!'); if(S._lvEnd) S._lvEnd(); },
        e=>{ st.busy=false; S.note(e && e.name==='ShelfFull' ? 'Kệ đầy rồi! Nhờ bố mẹ chọn một clip để xoá trong ▦ nhé.' : 'Chưa lưu được. Bé thử lại nhé.', e && e.name==='ShelfFull' ? 'Your shelf is full! Ask a parent to delete one in ▦.' : 'Could not save. Try again.'); }); }, 'image/jpeg', 0.85); },
  /* phát một mục kind:'talk' trong một khung có sẵn (kệ, xem từ lưới) – hết tiếng thì dừng, không tự sang mục khác */
  player(host, r){ const c=el('canvas','sdt-cv sdt-play'), x=c.getContext('2d'), st={alive:true, raf:0}; let pic=null, A=null, url=null, pu=null, ctx=null, an=null, buf=null, lv=0;
    const im=new Image(); pu=URL.createObjectURL(r.pic || r.thumb); im.onload=()=>{ pic=im; c.width=720; c.height=Math.round(720*Math.min(1.4, Math.max(0.7, im.height/im.width))); draw(0); }; im.src=pu; host.appendChild(c);
    const draw=v=>{ if(pic) this.render(x, c.width, c.height, pic, r.mouth, v, performance.now()/1000, r.eyes!==false); };
    const loop=()=>{ if(!st.alive) return; let v=0; if(an && A && !A.paused){ an.getByteTimeDomainData(buf); let s=0; for(let i=0;i<buf.length;i++){ const d=(buf[i]-128)/128; s+=d*d; } v=Math.sqrt(s/buf.length); } lv=lv*0.6+v*0.4; draw(lv); st.raf=requestAnimationFrame(loop); };
    const play=()=>{ if(!A){ A=new Audio(); url=URL.createObjectURL(r.blob); A.src=url; A.playbackRate=r.rate||1; A.preservesPitch=false; A.webkitPreservesPitch=false;
        try{ const AC=window.AudioContext || window.webkitAudioContext; ctx=new AC(); const s=ctx.createMediaElementSource(A); an=ctx.createAnalyser(); an.fftSize=512; s.connect(an); an.connect(ctx.destination); buf=new Uint8Array(an.fftSize); }catch(e){} }
      A.currentTime=0; A.play().catch(()=>{}); };
    c.onclick=()=>play(); play(); loop();
    return ()=>{ st.alive=false; cancelAnimationFrame(st.raf); if(A){ A.pause(); A.removeAttribute('src'); } if(url) URL.revokeObjectURL(url); if(pu) URL.revokeObjectURL(pu); if(ctx) ctx.close().catch(()=>{}); c.width=0; c.remove(); };
  }
};
