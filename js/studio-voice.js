'use strict';
/* =========================================================
   🎭 GIỌNG ĐÓNG VAI KHI XEM LẠI – bản đầu (bản 178, reports/Đổi giọng khi phát lại cho bé.md)
   - Lúc quay: ngoài clip gốc (hình + nhạc + tiếng bé), ghi thêm một tệp tiếng nhỏ 2 kênh: kênh 1 = chỉ micro, kênh 2 = chỉ nhạc.
     Nhờ vậy đổi giọng bé mà nhạc không méo. Clip gốc giữ nguyên; không lưu bản nào đã đổi giọng.
   - Chỉ đổi khi PHÁT LẠI (không đổi trực tiếp lúc quay). Mặc định luôn là giọng thật; bé chạm một nút tròn để nghe ngay.
   - Chỉ dùng node Web Audio có sẵn: đổi cao độ giữ tốc độ = hai DelayNode quét bằng sóng răng cưa, đan chéo nhau
     (nguyên lý Chris Wilson / Tone.PitchShift, MIT – viết lại), rô-bốt = ring modulator, radio/loa = BiquadFilter,
     tiếng vọng = vòng DelayNode. Không AudioWorklet, không createMediaElementSource (lỗi iOS 17).
   - Cuối chuỗi: gain ≤ 1 + DynamicsCompressor làm limiter + fade-in 80 ms → không to hơn bản gốc, không giật mình.
   - Không AI nhái giọng, không dấu vân giọng, không đoán cảm xúc, không nhận diện ai. Giọng vui KHÔNG làm giọng bé ẩn danh.
   ========================================================= */
const VOICE_V = 1;   // số phiên bản công thức (voiceFx:{id, v}) – sau này chỉnh tiếng thì clip cũ vẫn biết mình dùng công thức nào
/* id: [emoji, vi, en, IPA, nhóm tuổi (0 mầm non, 1 lớp 1–3, 4 lớp 4–9), công thức] */
const VOICE_FX = {
  real:   ['😊','Giọng thật của con','Your real voice','/jʊr riːl vɔɪs/', 0, null],
  mouse:  ['🐭','Chuột tí hon','Tiny mouse','/ˈtaɪni maʊs/', 0, {pitch:7, g:0.8}],
  bear:   ['🐻','Gấu ấm','Warm bear','/wɔːrm ber/', 0, {pitch:-3.5, g:0.95, low:3200}],
  robot:  ['🤖','Rô-bốt vui','Happy robot','/ˈhæpi ˈroʊbɑːt/', 0, {ring:55, dry:0.35, g:0.9}],
  cat:    ['🐱','Mèo','Cat','/kæt/', 1, {pitch:5, g:0.85, high:250}],
  balloon:['🎈','Bóng bay','Balloon','/bəˈluːn/', 1, {pitch:10, g:0.75}],
  loud:   ['📣','Loa','Megaphone','/ˈmeɡəfoʊn/', 1, {band:[450, 3200, 1800, 7], g:0.55}],
  alien:  ['👽','Người ngoài hành tinh','Alien','/ˈeɪliən/', 4, {pitch:4, ring:30, dry:0.6, g:0.8}],
  giant:  ['🗿','Khổng lồ hài','Funny giant','/ˈfʌni ˈdʒaɪənt/', 4, {pitch:-7, g:0.95, low:2600}],
  radio:  ['📻','Radio cũ','Old radio','/oʊld ˈreɪdioʊ/', 4, {band:[700, 2600, 1400, 5], g:0.6}],
  echo:   ['🔁','Tiếng vọng','Echo','/ˈekoʊ/', 4, {echo:[0.22, 0.35], g:0.7}]
};
const VOICE_MASK = {'mask-cat':['cat','mouse'], 'mask-bear':['bear'], 'mask-robot':['robot']};   // mặt nạ → giọng hợp (cái đầu tiên có trong dải)
const VOICE_OFF_CARDS = ['english','read','readMN'];   // thẻ cần nghe đúng âm: không đổi giọng
let voiceFailSent = false;

/* Dựng chuỗi node – dùng chung cho AudioContext (nghe ngay) và OfflineAudioContext (đo / xuất sau này).
   Trả về {input, output, nodes, latency, stop()}: nối nguồn vào input, nối output ra nơi cần. */
function buildVoiceGraph(ctx, id, at){
  const R=(VOICE_FX[id] || VOICE_FX.real)[5] || {}, t0=at==null ? ctx.currentTime : at, nodes=[], srcs=[];
  const mk=n=>{ nodes.push(n); return n; }, input=mk(ctx.createGain()); let cur=input, latency=0;
  const lowcut=(type, f)=>{ const b=mk(ctx.createBiquadFilter()); b.type=type; b.frequency.value=f; b.Q.value=0.7; cur.connect(b); cur=b; };
  // đổi cao độ giữ tốc độ: hai đường trễ, độ trễ quét theo răng cưa, đổi chéo âm lượng (sin² + cos² = 1) để che chỗ nhảy
  if(R.pitch){ const r=Math.pow(2, Math.max(-8, Math.min(12, R.pitch))/12), w=0.07, T=w/Math.abs(r-1), sr=ctx.sampleRate, N=Math.max(64, Math.round(T*sr));
    const ramp=ctx.createBuffer(1, N, sr), fade=ctx.createBuffer(1, N, sr), rd=ramp.getChannelData(0), fd=fade.getChannelData(0);
    for(let i=0;i<N;i++){ const p=i/N; rd[i]=r>1 ? 1-p : p; fd[i]=Math.pow(Math.sin(Math.PI*p), 2); }
    const mix=mk(ctx.createGain());
    [0, 0.5].forEach(off=>{ const d=mk(ctx.createDelay(w+0.05)), g=mk(ctx.createGain()), mg=mk(ctx.createGain()), ms=ctx.createBufferSource(), fs=ctx.createBufferSource();
      d.delayTime.value=0; g.gain.value=0; mg.gain.value=w; ms.buffer=ramp; fs.buffer=fade; ms.loop=fs.loop=true;
      ms.connect(mg); mg.connect(d.delayTime); fs.connect(g.gain); cur.connect(d); d.connect(g); g.connect(mix);
      ms.start(t0, off*T); fs.start(t0, off*T); srcs.push(ms, fs); nodes.push(ms, fs); });
    cur=mix; latency=w/2; }
  if(R.high) lowcut('highpass', R.high);
  if(R.low) lowcut('lowpass', R.low);
  // rô-bốt: ring modulator (nhân tiếng với một sóng sin chậm) – giữ được thanh điệu, không ép phẳng cao độ
  if(R.ring){ const ring=mk(ctx.createGain()), osc=ctx.createOscillator(), out=mk(ctx.createGain()), dry=mk(ctx.createGain());
    ring.gain.value=0; osc.type='sine'; osc.frequency.value=R.ring; osc.connect(ring.gain); osc.start(t0); srcs.push(osc); nodes.push(osc);
    dry.gain.value=R.dry || 0; cur.connect(ring); cur.connect(dry); ring.connect(out); dry.connect(out); cur=out; }
  // radio, loa: lọc dải như điện thoại
  if(R.band){ const [hp, lp, pk, gdb]=R.band; lowcut('highpass', hp); lowcut('lowpass', lp); const p=mk(ctx.createBiquadFilter()); p.type='peaking'; p.frequency.value=pk; p.Q.value=1; p.gain.value=gdb; cur.connect(p); cur=p; }
  // tiếng vọng: vòng trễ có phản hồi
  if(R.echo){ const [dt, fb]=R.echo, d=mk(ctx.createDelay(1)), f=mk(ctx.createGain()), wet=mk(ctx.createGain()), out=mk(ctx.createGain()), dry=mk(ctx.createGain());
    d.delayTime.value=dt; f.gain.value=fb; wet.gain.value=0.5; dry.gain.value=0.75; cur.connect(dry); cur.connect(d); d.connect(f); f.connect(d); d.connect(wet); wet.connect(out); dry.connect(out); cur=out; }
  // cuối chuỗi: chuẩn hoá (≤ 1) → limiter → fade-in 80 ms
  const norm=mk(ctx.createGain()), lim=mk(ctx.createDynamicsCompressor()), output=mk(ctx.createGain());
  norm.gain.value=Math.min(1, R.g || 1);
  lim.threshold.value=-6; lim.knee.value=0; lim.ratio.value=20; lim.attack.value=0.003; lim.release.value=0.12;
  output.gain.setValueAtTime(0, t0); output.gain.linearRampToValueAtTime(1, t0+0.08);
  cur.connect(norm); norm.connect(lim); lim.connect(output);
  return {input, output, nodes, latency, limiter:lim, norm, stop(){ srcs.forEach(s=>{ try{ s.stop(); }catch(e){} }); nodes.forEach(n=>{ try{ n.disconnect(); }catch(e){} }); }};
}

const StudioVoice = {
  /* nhóm tuổi: 0 mầm non, 1 lớp 1–3, 4 lớp 4–9 */
  band(){ const n=typeof levelNum==='function' ? levelNum() : 1; return n<=0 ? 0 : n<=3 ? 1 : 4; },
  list(mask){ const b=this.band(); let L=Object.keys(VOICE_FX).filter(id=>id!=='real' && VOICE_FX[id][4]<=b);
    const m=mask && VOICE_MASK[mask] ? VOICE_MASK[mask].find(id=>L.includes(id)) : null; if(m){ L=[m].concat(L.filter(x=>x!==m)); }
    return {ids:['real'].concat(L), match:m}; },
  on(){ return settings.studioVoiceFx!==false; },
  /* có được hiện dải giọng không: công tắc bố mẹ, có rãnh tiếng riêng, không phải thẻ cần nghe đúng âm, không phải màn so sánh */
  allowed(rec, opt){ if(!this.on() || !rec || rec.kind!=='video' || (opt && opt.compare)) return false;
    if(!(rec.voice || (rec.voices && rec.voices.length))) return false;
    const c=rec.card || opt && opt.card; if(c){ const id=c.id==='read' && c.mn ? 'readMN' : c.id; if(VOICE_OFF_CARDS.includes(id) || VOICE_OFF_CARDS.includes(c.id)) return false; }
    return true; },
  /* lúc quay: tệp tiếng 2 kênh (micro | nhạc) */
  recMime(){ const MR=window.MediaRecorder; if(!MR) return ''; for(const m of ['audio/mp4','audio/webm;codecs=opus','audio/webm']){ try{ if(MR.isTypeSupported(m)) return m; }catch(e){} } return ''; },
  recStart(S, r){
    const A=S.audio; if(!A || !S._micSrc || !A.ctx.createMediaStreamDestination || !A.ctx.createChannelMerger) return;
    const mime=this.recMime(); if(!mime) return;
    try{ if(!A.vdest){ A.vdest=A.ctx.createMediaStreamDestination(); A.vdest.channelCount=2; A.vmerge=A.ctx.createChannelMerger(2); A.vmerge.connect(A.vdest); A.gain.connect(A.vmerge, 0, 1); }
      if(A._vmic!==S._micSrc){ S._micSrc.connect(A.vmerge, 0, 0); A._vmic=S._micSrc; }
      const vr=new MediaRecorder(A.vdest.stream, {mimeType:mime, audioBitsPerSecond:64000}), ch=[]; let ok, done=false;
      r.vp=new Promise(res=>{ ok=res; });
      const fin=()=>{ if(done) return; done=true; ok(ch.length ? new Blob(ch, {type:(vr.mimeType||mime).split(';')[0]}) : null); };
      vr.ondataavailable=e=>{ if(e.data && e.data.size) ch.push(e.data); if(r.state!=='rec' && vr.state==='inactive') setTimeout(fin, 40); };
      vr.onstop=()=>setTimeout(fin, 40); vr.onerror=()=>fin(); r.vr=vr; r.vfin=fin; vr.start(500);
    }catch(e){ r.vr=null; r.vp=null; }   // máy yếu không ghi được rãnh tiếng: clip vẫn quay bình thường, chỉ không có dải giọng
  },
  recStop(r){ if(r && r.vr){ try{ if(r.vr.state!=='inactive') r.vr.stop(); }catch(e){} setTimeout(()=>{ if(r.vfin) r.vfin(); }, 1500); } },
  /* đợi tệp tiếng (tối đa 1,6 giây) rồi gắn vào clip */
  attach(r, clip){ if(!r.vp) return Promise.resolve(clip); return Promise.race([r.vp, new Promise(res=>setTimeout(()=>res(null), 1600))]).then(v=>{ if(v && v.size) clip.voice=v; return clip; }, ()=>clip); },

  /* ---------- dải giọng + trình phát giữ khớp ---------- */
  /* host: hộp chứa; video: thẻ <video>; rec: bản ghi clip (voice/voices, card, mask, voiceFx); opt: {card, compare, onPick(fx), hint} */
  strip(S, host, video, rec, opt){
    opt=opt||{}; if(!this.allowed(rec, opt)) return null;
    const segs=rec.voices && rec.voices.length ? rec.voices : [rec.voice], {ids, match}=this.list(rec.mask);
    const bar=el('div','sdv-bar'), P={S, video, segs, bufs:[], fx:'real', src:null, g:null, bar, alive:true, heard:false};
    bar.dataset.fx='real'; bar.appendChild(el('span','sdv-lab', '🔊 '+tr('Tiếng','Sound')));   // bản 269 (SD4): một dải tiếng – giọng thật hay giọng vui (chọn 1)
    ids.forEach(id=>{ const v=VOICE_FX[id], b=el('button','sdv-b'+(id==='real' ? ' real on' : '')+(id===match ? ' match' : '')+(rec.voiceFx && rec.voiceFx.id===id && id!=='real' ? ' last' : ''),
        `<span>${v[0]}</span><small>${tr(v[1], v[2])}</small>`);
      b.dataset.id=id; const ipa=(typeof enIPAor==='function' ? enIPAor(v[2], v[3]) : v[3]); b.setAttribute('aria-label', tr(v[1], v[2])+' '+ipa); b.title=ipa;
      b.onclick=()=>{ sfx.tap(); this.pick(P, id); if(opt.onPick) opt.onPick(id==='real' ? null : {id, v:VOICE_V}); };
      bar.appendChild(b); });
    const mb=el('button','sdv-mus', '🎵'); mb.hidden=true; P.musV=0.9; P.musBtn=mb; mb.setAttribute('aria-label', tr('Nhạc to hay nhỏ','Music loud or soft'));
    mb.onclick=()=>{ sfx.tap(); P.musV=P.musV>0.5 ? 0.3 : 0.9; mb.classList.toggle('soft', P.musV<0.5); mb.textContent=P.musV<0.5 ? '🎵🔉' : '🎵'; if(P.mus) P.mus.gain.value=P.musV; }; bar.appendChild(mb);
    // gợi ý giọng nhân vật cho Bé kể lại / Bé giới thiệu – chỉ sau khi bé đã nghe giọng thật một lần
    let tip=null;
    if(opt.hint){ tip=el('div','sdv-tip', '🎭 '+tr('Thử kể bằng giọng nhân vật nhé!','Try telling it in a character voice!')); tip.hidden=true; P.tip=tip;   // bản 230: lời gợi ý nằm riêng một dòng trên dải giọng (dải giọng là một hàng cuộn ngang)
      let last=0; const heard=()=>{ if(P.heard || !P.alive) return; P.heard=true; tip.hidden=false; animateOnce(tip, 'mg-pop'); if(!Grown.on()) say(tr('Thử kể bằng giọng nhân vật nhé!','Try telling it in a character voice!')); };
      P.onTime=()=>{ if(P.fx==='real'){ const t=video.currentTime; if(t+0.5<last || (video.duration && t>=video.duration-0.25)) heard(); last=t; } };
      video.addEventListener('timeupdate', P.onTime); video.addEventListener('ended', heard); P.onEnd=heard; }
    const sync=()=>this.sync(P), restart=()=>{ if(P.fx!=='real' && !P.self) this.startSrc(P); P.self=false; }, pause=()=>this.stopSrc(P);
    Object.assign(P, {h:{play:restart, playing:restart, seeked:restart, pause, waiting:pause, ended:pause, loadedmetadata:restart}});
    Object.keys(P.h).forEach(k=>video.addEventListener(k, P.h[k])); P.iv=setInterval(sync, 250);
    host.insertBefore(bar, host.querySelector('.sd-rrow')); if(tip) host.insertBefore(tip, bar); video._voice=P; return P;
  },
  part(P){ const n=+P.video.dataset.part; return isFinite(n) && n>=0 && n<P.segs.length ? n : 0; },
  decode(P, i){
    if(P.bufs[i]) return P.bufs[i];
    const A=P.S.audioOn(); if(!A || !P.segs[i]) return (P.bufs[i]=Promise.reject(new Error('no voice')));
    return (P.bufs[i]=P.segs[i].arrayBuffer().then(ab=>new Promise((ok, no)=>{ const p=A.ctx.decodeAudioData(ab, ok, no); if(p && p.catch) p.catch(no); })));
  },
  pick(P, id){
    if(!P.alive) return; const A=P.S.audioOn(); if(A && A.ctx.state!=='running') A.ctx.resume().catch(()=>{});   // mở AudioContext ngay trong cú chạm
    if(typeof mediaSession==='function') mediaSession();   // nút gạt im lặng của iPad: dùng chung phiên âm thanh
    P.fx=id; P.bar.dataset.fx=id; P.bar.querySelectorAll('.sdv-b').forEach(b=>b.classList.toggle('on', b.dataset.id===id));
    if(id==='real'){ this.stopSrc(P); P.video.muted=false; return; }
    const i=this.part(P);
    this.decode(P, i).then(()=>{ if(!P.alive || P.fx!==id) return; P.video.muted=true; this.startSrc(P); if(P.video.paused) P.video.play().catch(()=>{}); },
      ()=>this.fail(P));
  },
  /* giải mã lỗi: lặng lẽ về giọng gốc, ghi telemetry ẩn danh một lần */
  fail(P){ P.failed=true; this.stopSrc(P); P.fx='real'; P.video.muted=false; P.bar.dataset.fx='real'; P.bar.querySelectorAll('.sdv-b').forEach(b=>b.classList.toggle('on', b.dataset.id==='real'));
    if(!voiceFailSent){ voiceFailSent=true; try{ if(typeof Tele==='object') Tele.hit('voicefx/decode-fail'); }catch(e){} } },
  stopSrc(P){ if(P.src){ try{ P.src.onended=null; P.src.stop(); }catch(e){} try{ P.src.disconnect(); }catch(e){} } if(P.g) P.g.stop(); if(P.mus){ try{ P.mus.disconnect(); }catch(e){} } P.src=null; P.g=null; P.mus=null; },
  /* phát rãnh tiếng: kênh 1 (bé) qua chuỗi hiệu ứng, kênh 2 (nhạc) đi thẳng – khớp theo đồng hồ âm thanh */
  startSrc(P){
    this.stopSrc(P); const v=P.video, A=P.S.audio; if(!A || P.fx==='real' || v.paused) return; const i=this.part(P), pb=this.decode(P, i);
    pb.then(buf=>{ if(!P.alive || P.fx==='real' || v.paused || this.part(P)!==i) return; this.stopSrc(P);
      const ctx=A.ctx, now=ctx.currentTime+0.02, src=ctx.createBufferSource(), split=ctx.createChannelSplitter(2), g=buildVoiceGraph(ctx, P.fx, now), mus=ctx.createGain();
      src.buffer=buf; src.playbackRate.value=v.playbackRate||1; src.connect(split);
      split.connect(g.input, 0); g.output.connect(ctx.destination);
      if(buf.numberOfChannels>1){ mus.gain.value=P.musV||0.9; split.connect(mus, 1); mus.connect(ctx.destination); if(P.musBtn) P.musBtn.hidden=false; }
      const off=Math.max(0, Math.min(buf.duration-0.01, v.currentTime+g.latency));   // bộ đổi cao độ trễ ~nửa cửa sổ: cho tiếng bắt đầu sớm hơn chừng đó
      src.start(now, off); Object.assign(P, {src, g, mus, t0:now, off, lat:g.latency, rate:src.playbackRate.value}); P.graphs=(P.graphs||0)+1; }, ()=>this.fail(P));
  },
  /* đồng hồ âm thanh làm chuẩn: lệch quá 0,1 giây thì chỉnh hình theo tiếng */
  sync(P){ if(!P.alive || !P.src || P.fx==='real' || P.video.paused) return; const A=P.S.audio; if(!A) return;
    const pos=P.off-P.lat+(A.ctx.currentTime-P.t0)*P.rate, d=P.video.currentTime-pos; P.drift=d;
    if(Math.abs(d)>0.1 && pos>=0 && (!P.video.duration || pos<P.video.duration)){ P.self=true; P.fixes=(P.fixes||0)+1; try{ P.video.currentTime=pos; }catch(e){} } },
  /* đóng màn xem lại: ngắt node, bỏ buffer */
  end(P){ if(!P || !P.alive) return; P.alive=false; clearInterval(P.iv); this.stopSrc(P); const v=P.video;
    if(P.h) Object.keys(P.h).forEach(k=>v.removeEventListener(k, P.h[k])); if(P.onTime) v.removeEventListener('timeupdate', P.onTime); if(P.onEnd) v.removeEventListener('ended', P.onEnd);
    P.bufs=[]; P.segs=[]; if(v._voice===P) v._voice=null; if(P.bar && P.bar.isConnected) P.bar.remove(); if(P.tip && P.tip.isConnected) P.tip.remove(); },
  endIn(root){ if(root) root.querySelectorAll('video').forEach(v=>{ if(v._voice) this.end(v._voice); }); },
  tag(r){ return r && r.voiceFx && r.voiceFx.id && r.voiceFx.id!=='real' ? '🎭' : ''; }
};
if(typeof self!=='undefined'){ self.buildVoiceGraph=buildVoiceGraph; self.VOICE_FX=VOICE_FX; }
