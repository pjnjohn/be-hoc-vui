'use strict';
/* =========================================================
   THƯ VIỆN NHẠC CHO BÉ: chia thể loại, tự đệm hợp âm + trống
   Chỉ dùng bài dân gian / cổ điển đã hết bản quyền.
   Ký hiệu: NỐT[:phách]  (VD "C", "G3:2", "F#5:.5", "r:1" = nghỉ). Mặc định quãng 4, 1 phách.
   ========================================================= */
const SONG_CATS = [
  {id:'kids',  ic:'🧸', vi:'Thiếu nhi', en:'Nursery'},
  {id:'sleep', ic:'🌙', vi:'Ru ngủ',    en:'Lullabies'},
  {id:'class', ic:'🎻', vi:'Cổ điển',   en:'Classical'},
  {id:'fun',   ic:'🎉', vi:'Vui nhộn',  en:'Dance & fun'},
  {id:'party', ic:'🎂', vi:'Lễ hội',    en:'Celebrations'}
];
const TWINKLE='C C G G A A G:2 F F E E D D C:2 G G F F E E D:2 G G F F E E D:2 C C G G A A G:2 F F E E D D C:2';
const SILENT_NIGHT='G:1.5 A:.5 G E:3 G:1.5 A:.5 G E:3 D5:2 D5 B:3 C5:2 C5 G:3 A:2 A C5:1.5 B:.5 A G:1.5 A:.5 G E:3 A:2 A C5:1.5 B:.5 A G:1.5 A:.5 G E:3 D5:2 D5 F5:1.5 D5:.5 B C5:3 E5:3 C5 G E G:1.5 F:.5 D C:3';
const OLD_MAC='C C C G3 A3 A3 G3:2 E E D D C:3 G3 C C C G3 A3 A3 G3:2 E E D D C:3 G3:.5 G3:.5 C C C:2 G3:.5 G3:.5 C C C:2 C:.5 C:.5 C C:.5 C:.5 C C:.5 C:.5 C:.5 C:.5 C C C C C G3 A3 A3 G3:2 E E D D C:3';
const TURKISH='B:.25 A:.25 G#:.25 A:.25 C5:1 D5:.25 C5:.25 B:.25 C5:.25 E5:1 F5:.25 E5:.25 D#5:.25 E5:.25 B5:.25 A5:.25 G#5:.25 A5:.25 B5:.25 A5:.25 G#5:.25 A5:.25 C6:2';
const SONG_LIB = [
  /* 🧸 thiếu nhi */
  {cat:'kids', ic:'⭐', vi:'Ngôi sao lấp lánh', en:'Twinkle Twinkle Little Star', key:'C', meter:4, bpm:100, inst:'marimba', n:TWINKLE},
  {cat:'kids', ic:'🦋', vi:'Kìa con bướm vàng', en:'Frère Jacques', key:'C', meter:4, bpm:112, inst:'marimba',
   n:'C D E C C D E C E F G:2 E F G:2 G:.5 A:.5 G:.5 F:.5 E C G:.5 A:.5 G:.5 F:.5 E C C G3 C:2 C G3 C:2'},
  {cat:'kids', ic:'🐑', vi:'Bạn nhỏ có chú cừu', en:'Mary Had a Little Lamb', key:'C', meter:4, bpm:112, inst:'piano',
   n:'E D C D E E E:2 D D D:2 E G G:2 E D C D E E E E D D E D C:4'},
  {cat:'kids', ic:'🚣', vi:'Cùng chèo thuyền', en:'Row, Row, Row Your Boat', key:'C', meter:3, bpm:100, inst:'marimba',
   n:'C:1.5 C:1.5 C:1 D:.5 E:1.5 E:1 D:.5 E:1 F:.5 G:3 C5:.5 C5:.5 C5:.5 G:.5 G:.5 G:.5 E:.5 E:.5 E:.5 C:.5 C:.5 C:.5 G:1 F:.5 E:1 D:.5 C:3'},
  {cat:'kids', ic:'🌉', vi:'Cầu London', en:'London Bridge', key:'C', meter:4, bpm:112, inst:'marimba',
   n:'G:1.5 A:.5 G F E F G:2 D E F:2 E F G:2 G:1.5 A:.5 G F E F G:2 D:2 G:2 E C:3'},
  {cat:'kids', ic:'🐄', vi:'Ông Mác có trang trại', en:'Old MacDonald', key:'C', meter:4, bpm:120, inst:'piano', n:OLD_MAC},
  {cat:'kids', ic:'🥯', vi:'Bánh nóng đây', en:'Hot Cross Buns', key:'C', meter:4, bpm:108, inst:'marimba',
   n:'E D C:2 E D C:2 C:.5 C:.5 C:.5 C:.5 D:.5 D:.5 D:.5 D:.5 E D C:2'},
  /* 🌙 ru ngủ */
  {cat:'sleep', ic:'🌙', vi:'Ru ngủ Brahms', en:'Brahms\' Lullaby', key:'C', meter:3, pickup:1, bpm:66, inst:'box',
   n:'E:.5 E:.5 G:2 E:.5 E:.5 G:2 E:.5 G:.5 C5 B:1.5 A:.5 A G D:.5 E:.5 F D D:.5 E:.5 F:2 D:.5 F:.5 B:.5 A:.5 G B C5:2 C:.5 C:.5 C5:2 A:.5 F:.5 G:2 E:.5 C:.5 F G A G:2 C:.5 C:.5 C5:2 A:.5 F:.5 G:2 E:.5 C:.5 F E:.5 D:.5 C:4'},
  {cat:'sleep', ic:'🕯️', vi:'Đêm yên lặng', en:'Silent Night', key:'C', meter:3, bpm:66, inst:'box', n:SILENT_NIGHT},
  {cat:'sleep', ic:'🌕', vi:'Dưới trăng sáng', en:'Au Clair de la Lune', key:'C', meter:4, bpm:76, inst:'box',
   n:'C C C D E:2 D:2 C E D D C:4 C C C D E:2 D:2 C E D D C:4 D D D D A3:2 A3:2 D C B3 A3 G3:4 C C C D E:2 D:2 C E D D C:4'},
  {cat:'sleep', ic:'✨', vi:'Ngôi sao lấp lánh (hộp nhạc)', en:'Twinkle (music box)', key:'C', meter:4, bpm:72, inst:'box', n:TWINKLE},
  /* 🎻 cổ điển */
  {cat:'class', ic:'🎼', vi:'Bài ca vui (Beethoven)', en:'Ode to Joy (Beethoven)', key:'C', meter:4, bpm:104, inst:'piano',
   n:'E E F G G F E D C C D E E:1.5 D:.5 D:2 E E F G G F E D C C D E D:1.5 C:.5 C:2 D D E C D E:.5 F:.5 E C D E:.5 F:.5 E D C D G3:2 E E F G G F E D C C D E D:1.5 C:.5 C:2'},
  {cat:'class', ic:'💌', vi:'Thư gửi Elise (Beethoven)', en:'Für Elise (Beethoven)', key:'Am', meter:1.5, pickup:.5, bpm:62, inst:'piano',
   n:'E5:.25 D#5:.25 E5:.25 D#5:.25 E5:.25 B:.25 D5:.25 C5:.25 A:.5 r:.25 C:.25 E:.25 A:.25 B:.5 r:.25 E:.25 G#:.25 B:.25 C5:.5 r:.25 E:.25 E5:.25 D#5:.25 E5:.25 D#5:.25 E5:.25 B:.25 D5:.25 C5:.25 A:.5 r:.25 C:.25 E:.25 A:.25 B:.5 r:.25 E:.25 C5:.25 B:.25 A:1.5'},
  {cat:'class', ic:'🌃', vi:'Nhạc đêm nhỏ (Mozart)', en:'Eine kleine Nachtmusik (Mozart)', key:'G', meter:4, bpm:120, inst:'piano',
   n:'G:1 r:.5 D:.5 G:1 r:.5 D:.5 G:.5 D:.5 G:.5 B:.5 D5:2 C5:1 r:.5 A:.5 C5:1 r:.5 A:.5 C5:.5 A:.5 F#:.5 A:.5 D:2'},
  {cat:'class', ic:'🥁', vi:'Hành khúc Thổ Nhĩ Kỳ (Mozart)', en:'Turkish March (Mozart)', key:'Am', meter:2, pickup:1, bpm:112, inst:'piano', n:TURKISH},
  {cat:'class', ic:'💃', vi:'Điệu Minuet (Bach)', en:'Minuet in G', key:'G', meter:3, bpm:112, inst:'piano',
   n:'D5 G:.5 A:.5 B:.5 C5:.5 D5 G G E5 C5:.5 D5:.5 E5:.5 F#5:.5 G5 G G C5 D5:.5 C5:.5 B:.5 A:.5 B C5:.5 B:.5 A:.5 G:.5 F# G:.5 A:.5 B:.5 G:.5 A:3'},
  {cat:'class', ic:'🌸', vi:'Mùa xuân (Vivaldi)', en:'Spring (Vivaldi)', key:'C', meter:4, pickup:1, bpm:100, inst:'flute',
   n:'C E E E D:.5 C:.5 G:3 G:.5 F:.5 E E E D:.5 C:.5 G:3 G:.5 F:.5 E F:.5 G:.5 F E D:4'},
  /* 🎉 vui nhộn */
  {cat:'fun', ic:'💃', vi:'Điệu Can-can', en:'Can-can', key:'C', meter:2, bpm:140, inst:'piano', drums:true,
   n:'C:1 D:.5 F:.5 E:.5 D:.5 G:.5 G:.5 G:.5 A:.5 E:.5 F:.5 D:.5 D:.5 D:.5 F:.5 E:.5 D:.5 C:.5 C5:.5 B:.5 A:.5 G:.5 F:.5 E:.5 D:.5 C:3'},
  {cat:'fun', ic:'🐎', vi:'Phi ngựa (William Tell)', en:'William Tell Gallop', key:'C', meter:2, bpm:132, inst:'marimba', drums:true,
   n:'G:.25 G:.25 G:.5 G:.25 G:.25 G:.5 G:.25 G:.25 C5:.5 D5:.5 E5:.5 G:.25 G:.25 G:.5 G:.25 G:.25 G:.5 E5:.25 E5:.25 D5:.5 B:.5 G:.5 G:.25 G:.25 G:.5 G:.25 G:.25 G:.5 G:.25 G:.25 C5:.5 D5:.5 E5:.5 C5:.5 E5:.5 D5:.5 B:.5 C5:2'},
  {cat:'fun', ic:'🌵', vi:'Điệu nhảy Mexico', en:'La Cucaracha', key:'C', meter:4, pickup:1.5, bpm:132, inst:'marimba', drums:true,
   n:'G3:.5 G3:.5 G3:.5 C:1 E:3 G3:.5 G3:.5 G3:.5 C:1 E:3 C:.5 C:.5 B3:.5 B3:.5 A3:.5 A3:.5 G3:3.5'},
  {cat:'fun', ic:'🐷', vi:'Ông Mác có trang trại (nhanh)', en:'Old MacDonald (fast)', key:'C', meter:4, bpm:150, inst:'marimba', drums:true, n:OLD_MAC},
  {cat:'fun', ic:'🎺', vi:'Hành khúc vui', en:'Happy March', key:'Am', meter:2, pickup:1, bpm:126, inst:'marimba', drums:true, n:TURKISH},
  /* 🎂 lễ hội */
  {cat:'party', ic:'🎂', vi:'Chúc mừng sinh nhật', en:'Happy Birthday', key:'C', meter:3, pickup:1, bpm:100, inst:'piano',
   n:'G:.75 G:.25 A G C5 B:2 G:.75 G:.25 A G D5 C5:2 G:.75 G:.25 G5 E5 C5 B A:2 F5:.75 F5:.25 E5 C5 D5 C5:2'},
  {cat:'party', ic:'🔔', vi:'Chuông ngân vang', en:'Jingle Bells', key:'C', meter:4, bpm:126, inst:'bell', drums:true,
   n:'G3 E D C G3:3 G3:.5 G3:.5 G3 E D C A3:3 A3 A3 F E D B3:4 G G F D E:4 G3 E D C G3:4 G3 E D C A3:3 A3 A3 F E D G G G G A G F D C:2 G:2 E E E:2 E E E:2 E G C:1.5 D:.5 E:4 F F F:1.5 F:.5 F E E E:.5 E:.5 E D D E D:2 G:2 E E E:2 E E E:2 E G C:1.5 D:.5 E:4 F F F:1.5 F:.5 F E E E:.5 E:.5 G G F D C:4'},
  {cat:'party', ic:'🎄', vi:'Chúc Giáng sinh vui', en:'We Wish You a Merry Christmas', key:'C', meter:3, pickup:1, bpm:120, inst:'bell',
   n:'G C5 C5:.5 D5:.5 C5:.5 B:.5 A A A D5 D5:.5 E5:.5 D5:.5 C5:.5 B G G E5 E5:.5 F5:.5 E5:.5 D5:.5 C5 A G:.5 G:.5 A D5 B C5:3'},
  {cat:'party', ic:'🎁', vi:'Trang hoàng nhà cửa', en:'Deck the Halls', key:'C', meter:4, bpm:116, inst:'bell',
   n:'G:1.5 F:.5 E D C D E C D:.5 E:.5 F:.5 D:.5 E:1.5 D:.5 C B3 C:2 G:1.5 F:.5 E D C D E C D:.5 E:.5 F:.5 D:.5 E:1.5 D:.5 C B3 C:2 D:1.5 E:.5 F D E:1.5 F:.5 G D E:.5 F:.5 G A:.5 B:.5 C5 B A G:2 G:1.5 F:.5 E D C D E C A:.5 A:.5 A:.5 A:.5 G:1.5 F:.5 E D C:2'},
  {cat:'party', ic:'⛪', vi:'Đêm yên lặng', en:'Silent Night', key:'C', meter:3, bpm:72, inst:'bell', n:SILENT_NIGHT}
];

/* ---- phân tích bản nhạc ---- */
const SEMI={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
function parseMel(s){
  return s.trim().split(/\s+/).map(tok=>{
    const [n,d]=tok.split(':'), dur=d?parseFloat(d):1;
    if(n==='r') return {m:null,d:dur};
    const x=n.match(/^([A-G])([#b]?)(\d?)$/); if(!x) throw new Error('nốt sai: '+tok);
    return {m:12*((x[3]?+x[3]:4)+1)+SEMI[x[1]]+(x[2]==='#'?1:x[2]==='b'?-1:0), d:dur};
  });
}
const mfreq = m => 440*Math.pow(2,(m-69)/12);
/* tự chọn hợp âm cho từng ô nhịp: I, IV, V, vi (giọng trưởng) hoặc i, iv, V, VI (giọng thứ) */
function autoChords(notes, key, meter, pickup){
  const minor=/m$/.test(key), tonic=SEMI[key[0]]+(key[1]==='#'?1:key[1]==='b'?-1:0);
  const C = (minor ? [[0,3,7],[5,8,0],[7,11,2],[8,0,3]] : [[0,4,7],[5,9,0],[7,11,2],[9,0,4]]).map(c=>c.map(x=>(x+tonic)%12));
  const bars={}; let t=0;
  for(const n of notes){ const b=t-(pickup||0); const bi=Math.floor(b/meter+1e-9);
    if(n.m!=null && bi>=0){ (bars[bi]=bars[bi]||new Array(12).fill(0))[n.m%12] += n.d*((b%meter)<1e-6?1.6:1); }
    t+=n.d; }
  const total=t-(pickup||0), nb=Math.ceil(total/meter-1e-9), out=[]; let prev=C[0];
  for(let i=0;i<nb;i++){
    const w=bars[i]; let best=prev, bs=-1;
    if(w) C.forEach((c,ci)=>{ const s=c.reduce((a,pc)=>a+w[pc],0)+(ci===0?0.3:0)+(c===prev?0.2:0); if(s>bs){ bs=s; best=c; } });
    out.push(best); prev=best;
  }
  if(out.length) out[out.length-1]=C[0];   // kết thúc về chủ âm
  return out;
}

/* ---- nhạc cụ tổng hợp ---- */
function synth(bus, inst, f, t, dur, vol){
  const env=(type, freq, a, hold, rel, v, vib)=>{
    const o=actx.createOscillator(), g=actx.createGain(); o.type=type; o.frequency.value=freq;
    if(vib){ const l=actx.createOscillator(), lg=actx.createGain(); l.frequency.value=5.2; lg.gain.value=freq*0.006; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t+a+hold+rel+0.05); }
    g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(v,t+a);
    if(hold>0) g.gain.setValueAtTime(v,t+a+hold);
    g.gain.exponentialRampToValueAtTime(0.0001,t+a+hold+rel);
    o.connect(g); g.connect(bus); o.start(t); o.stop(t+a+hold+rel+0.05);
  };
  switch(inst){
    case 'box':     env('sine',f,0.005,0,1.8,vol); env('sine',f*3,0.005,0,0.6,vol*0.18); break;
    case 'marimba': env('sine',f,0.004,0,0.55,vol); env('sine',f*4,0.002,0,0.12,vol*0.25); break;
    case 'bell':    env('sine',f,0.003,0,1.4,vol*0.9); env('sine',f*2.76,0.003,0,0.5,vol*0.25); env('sine',f*5.4,0.002,0,0.2,vol*0.08); break;
    case 'flute':   env('triangle',f,0.06,Math.max(0,dur*0.85-0.06),0.15,vol*0.8,true); env('sine',f*2,0.08,Math.max(0,dur*0.8-0.08),0.12,vol*0.12); break;
    case 'bass':    env('triangle',f,0.01,Math.max(0,dur*0.6),0.25,vol); env('sine',f*2,0.01,0,0.2,vol*0.3); break;
    case 'pad':     env('sine',f,0.25,Math.max(0,dur-0.3),0.5,vol); break;
    default:        env('triangle',f,0.008,0,1.2,vol); env('sine',f*2,0.008,0,0.6,vol*0.35); env('sine',f*3,0.008,0,0.35,vol*0.12);   // piano
  }
}
function drum(bus, kind, t){
  if(kind==='kick'){ const o=actx.createOscillator(), g=actx.createGain(); o.frequency.setValueAtTime(150,t); o.frequency.exponentialRampToValueAtTime(45,t+0.25);
    g.gain.setValueAtTime(0.7,t); g.gain.exponentialRampToValueAtTime(0.0001,t+0.3); o.connect(g); g.connect(bus); o.start(t); o.stop(t+0.32); return; }
  const nb=getNoise(); if(!nb) return;
  const s=actx.createBufferSource(), f=actx.createBiquadFilter(), g=actx.createGain(); s.buffer=nb;
  f.type='highpass'; f.frequency.value = kind==='hat' ? 7000 : 1800;
  const len = kind==='hat' ? 0.05 : 0.16, v = kind==='hat' ? 0.12 : 0.32;
  g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(0.0001,t+len);
  s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random()*0.5); s.stop(t+len+0.02);
}

/* ---- trình phát: lên lịch trước 0,3 giây, dừng/tạm dừng được ---- */
const Player = {
  ev:[], i:0, t0:0, bus:null, timer:null, song:null, total:0, onNote:null, onEnd:null, pausedAt:null, uiTimers:[],
  build(s){
    const spb=60/s.bpm, one=parseMel(s.n), len=one.reduce((x,n)=>x+n.d,0), pk=s.pickup||0;
    // bài ngắn (dưới ~45 giây, bản 378) thì lặp lại cho bé nghe đủ; bài có nhịp lấy đà thì rút nốt cuối để khớp ô nhịp
    const reps=Math.max(1, Math.min(4, Math.ceil(45/(len*spb))));
    let notes=[]; for(let r=0;r<reps;r++){ const c=one.map(n=>({...n})); if(r<reps-1 && pk && c[c.length-1].d>pk) c[c.length-1].d-=pk; notes=notes.concat(c); }
    const ev=[]; let t=0;
    for(const n of notes){ if(n.m!=null) ev.push({t:t*spb, k:'mel', m:n.m, d:n.d*spb}); t+=n.d; }
    const meter=s.meter, chords=autoChords(notes, s.key, meter, pk), soft=s.cat==='sleep';
    chords.forEach((c,bi)=>{
      const bt=(pk+bi*meter)*spb, root=c[0], barLen=meter*spb;
      ev.push({t:bt, k:'bass', m:36+root+(root<5?12:0), d:Math.min(barLen, meter>=4?2*spb:barLen)});
      if(meter>=4) ev.push({t:bt+2*spb, k:'bass', m:36+c[2]+(c[2]<5?12:0), d:2*spb});
      if(soft){ c.forEach((pc,j)=>ev.push({t:bt+j*barLen/3, k:'arp', m:60+pc, d:barLen/3})); }
      else ev.push({t:bt, k:'pad', ch:c, d:barLen});
      if(s.drums) for(let b=0;b<Math.round(meter*2);b++){ const tb=bt+b*spb/2;
        ev.push({t:tb, k:'hat'}); if(b===0||(meter>=4&&b===4)) ev.push({t:tb,k:'kick'}); else if(b%4===2) ev.push({t:tb,k:'snare'}); }
    });
    ev.sort((a,b)=>a.t-b.t); this.total=t*spb; return ev;
  },
  play(s, onNote, onEnd, from=0){
    this.stop(true); unlockAudio(); if(!actx) return;
    this.song=s; this.onNote=onNote; this.onEnd=onEnd; this.ev=this.build(s);
    this.i=this.ev.findIndex(e=>e.t>=from); if(this.i<0) this.i=this.ev.length;
    this.bus=actx.createGain(); this.bus.gain.value=0.9; this.bus.connect(actx.destination);
    this.t0=actx.currentTime+0.12-from; this.pausedAt=null;
    this.timer=setInterval(()=>this.tick(), 40); this.tick();
  },
  tick(){
    const now=actx.currentTime, s=this.song, sleep=s.cat==='sleep';
    while(this.i<this.ev.length && this.t0+this.ev[this.i].t < now+0.3){
      const e=this.ev[this.i++], t=Math.max(now, this.t0+e.t);
      if(e.k==='mel'){ synth(this.bus, s.inst, mfreq(e.m), t, e.d, sleep?0.2:0.26);
        const dl=(t-now)*1000; this.uiTimers.push(setTimeout(()=>this.onNote&&this.onNote(e), dl)); }
      else if(e.k==='bass') synth(this.bus,'bass',mfreq(e.m),t,e.d,sleep?0.08:0.13);
      else if(e.k==='arp') synth(this.bus,'box',mfreq(e.m),t,e.d,0.05);
      else if(e.k==='pad') e.ch.forEach(pc=>synth(this.bus,'pad',mfreq(60+pc),t,e.d,0.025));
      else drum(this.bus, e.k, t);
    }
    if(this.i>=this.ev.length && now > this.t0+this.total+0.6){ const cb=this.onEnd; this.stop(); if(cb) cb(); }
  },
  pos(){ return this.pausedAt!=null ? this.pausedAt : (this.timer && actx ? Math.max(0, actx.currentTime-this.t0) : 0); },
  pause(){ if(!this.timer) return; this.pausedAt=this.pos(); const s=this.song, a=this.onNote, b=this.onEnd, p=this.pausedAt; this.stop(true); this.song=s; this.onNote=a; this.onEnd=b; this.pausedAt=p; },
  resume(){ if(this.pausedAt==null || !this.song) return; this.play(this.song, this.onNote, this.onEnd, this.pausedAt); },
  stop(keep){
    clearInterval(this.timer); this.timer=null; this.uiTimers.forEach(clearTimeout); this.uiTimers=[];
    if(this.bus && actx){ const b=this.bus; try{ b.gain.setTargetAtTime(0.0001, actx.currentTime, 0.04); }catch(e){} setTimeout(()=>{ try{ b.disconnect(); }catch(e){} }, 400); }
    this.bus=null; if(!keep){ this.song=null; this.pausedAt=null; }
  }
};

/* ---- 🎤 HÁT CÙNG BÉ (bản 237, HT1): lời chạy theo nhạc, bạn đọc lời đầu mỗi câu, ô vỗ tay nảy theo phách ----
   Bài có trường ly (đồng dao, ru con – js/songs-vn.js). Chế độ lưu theo bé ở khoá singMode:
   'ban' = Bạn hát (máy đọc lời từng câu, nhạc nhỏ xuống; câu đọc dài hơn câu nhạc thì nhạc chờ – không cắt giọng),
   'be' = Bé hát (chỉ nhạc và chữ chạy), 'nhac' = Chỉ nhạc. Vỗ tay không chấm điểm, không âm báo sai. */
const SING_MODES = [{id:'ban', ic:'🎤', vi:'Bạn hát', en:'Sing along'}, {id:'be', ic:'🧒', vi:'Bé hát', en:'You sing'}, {id:'nhac', ic:'🎵', vi:'Chỉ nhạc', en:'Music only'}];
/* hình động tác cho đồng dao có trò chơi tay (SVG phẳng, đổi theo câu) */
const SING_HANDS = (()=>{
  const sk='stroke="#7a5f55" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"', F='#f3c9a8';
  const palm=(x,y,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-14 26 C-16 10 -18 0 -16 -8 L-20 -22 C-21 -27 -14 -28 -13 -23 L-9 -10 L-10 -30 C-10 -36 -2 -36 -2 -30 L-1 -12 L2 -34 C2 -40 10 -40 10 -34 L8 -12 L13 -28 C14 -34 22 -32 20 -26 L16 -6 L22 -14 C25 -19 31 -15 28 -10 L18 10 C16 18 14 24 12 26 Z" fill="${F}" ${sk}/></g>`;
  const fist=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-18" y="-16" width="36" height="34" rx="12" fill="${F}" ${sk}/><path d="M-18 -4 h36 M-18 6 h36" stroke="#e0aa88" stroke-width="2"/></g>`;
  const S=b=>`<svg viewBox="0 0 160 100" class="sh-svg" aria-hidden="true">${b}</svg>`;
  return {
    palm:S(palm(80,52)), fist:S(fist(80,52)), fists:S(fist(50,52)+fist(110,52)),
    finger:S(palm(64,52,-8)+`<path d="M118 20 L96 44" stroke="#7a5f55" stroke-width="7" stroke-linecap="round"/><path d="M118 20 L96 44" stroke="${F}" stroke-width="3" stroke-linecap="round"/>`),
    pull:S(palm(46,52,20)+palm(114,52,-20)+`<path d="M60 70 H100" stroke="#c9a27a" stroke-width="6" stroke-linecap="round"/><path d="M40 82 l-14 0 m4 -4 l-4 4 4 4" stroke="#7a5f55" stroke-width="3" fill="none" stroke-linecap="round"/>`),
    push:S(palm(56,52,20)+palm(104,52,-20)+`<path d="M60 70 H100" stroke="#c9a27a" stroke-width="6" stroke-linecap="round"/><path d="M120 82 l14 0 m-4 -4 l4 4 -4 4" stroke="#7a5f55" stroke-width="3" fill="none" stroke-linecap="round"/>`),
    legs:S(`<rect x="34" y="40" width="92" height="22" rx="11" fill="#cfe3f1" ${sk}/><circle cx="52" cy="72" r="9" fill="${F}" ${sk}/><circle cx="80" cy="72" r="9" fill="${F}" ${sk}/><circle cx="108" cy="72" r="9" fill="${F}" ${sk}/>`),
    tap:S(`<rect x="34" y="40" width="92" height="22" rx="11" fill="#cfe3f1" ${sk}/><circle cx="52" cy="72" r="9" fill="${F}" ${sk}/><circle cx="80" cy="72" r="9" fill="${F}" ${sk}/><circle cx="108" cy="72" r="9" fill="${F}" ${sk}/>`+palm(80,30,180).replace('translate(80 30)','translate(80 34) scale(.7)'))
  };
})();
/* gợi ý chơi cùng bé (trang bố mẹ – không popup lúc bé chơi) */
const SING_TIPS = [
  ['Chi chi chành chành','Bố mẹ xoè bàn tay, các con đặt ngón trỏ vào lòng bàn tay. Hát đến "ù à ù ập" thì nắm tay lại, ai rút tay kịp là thắng.'],
  ['Tập tầm vông','Giấu một vật nhỏ trong một bàn tay, nắm cả hai tay, vừa hát vừa đổi tay. Hết bài thì bé đoán tay nào có.'],
  ['Kéo cưa lừa xẻ','Ngồi đối diện, nắm hai tay nhau, đẩy qua kéo lại như kéo cưa theo nhịp.'],
  ['Nu na nu nống','Ngồi duỗi chân thành hàng. Mỗi tiếng chạm nhẹ một bàn chân; tiếng cuối "rút chân nào" rơi vào chân ai thì chân đó co lại.']
];
/* ---- màn nghe nhạc ---- */
const SONG_GROUPS = [
  {id:'vn',    ic:'🇻🇳', vi:'Việt Nam',  en:'Vietnam', cats:['vn','vn2']},
  {id:'kids',  ic:'🧸', vi:'Thiếu nhi', en:'Kids',    cats:['kids','animal','learn','move','fun','party']},
  {id:'relax', ic:'🌙', vi:'Thư giãn',  en:'Relax',   cats:['sleep','class','ballet','world']}
];
function listenView(area){
  area.classList.add('listen');
  const groups=el('div','ggroups'), cats=el('div','chips lcats'), list=el('div','llist'), now=el('div','lnow');
  area.append(groups, cats, list, now);
  let cat=store.get('songCat', SONG_CATS[0].id), cur=-1, loop='all';
  if(!SONG_CATS.some(c=>c.id===cat)) cat=SONG_CATS[0].id;
  const grpOf=cid=>SONG_GROUPS.find(G=>G.cats.includes(cid))||SONG_GROUPS[SONG_GROUPS.length-1];
  SONG_GROUPS.forEach(G=>{ if(!SONG_CATS.some(c=>G.cats.includes(c.id))) return;
    const b=el('button','gbtn',`${G.ic} ${tr(G.vi,G.en)}`); b.dataset.g=G.id;
    b.onclick=()=>{ cat=SONG_CATS.find(c=>G.cats.includes(c.id)).id; topic=null; sfx.tap(); renderCats(); renderList(); say(tr(G.vi,G.en)); };
    groups.appendChild(b); });
  /* bản 240 (HT2): tìm bài Việt Nam theo chủ đề (con vật, gia đình, trò chơi tay, ru ngủ) – lọc trong cả nhóm Việt Nam */
  const TOPICS=[{id:'animal', ic:'🐾', vi:'Con vật', en:'Animals'}, {id:'family', ic:'👪', vi:'Gia đình', en:'Family'}, {id:'hands', ic:'✋', vi:'Trò chơi tay', en:'Hand games'}, {id:'sleep', ic:'🌙', vi:'Ru ngủ', en:'Lullabies'}];
  let topic=null; const topics=el('div','chips lcats ltopics'); topics.hidden=true; cats.after(topics);
  const songsOf = c => topic && grpOf(c).id==='vn' ? SONG_LIB.filter(s=>grpOf(s.cat).id==='vn' && s.tg && s.tg.includes(topic)) : SONG_LIB.filter(s=>s.cat===c);
  const dancer=el('div','ldancer','🎵'), title=el('div','ltitle',tr('Chọn một bài nhé!','Pick a song!'));
  const bars=el('div','lbars'), barEls=Array.from({length:8},(_,i)=>{ const b=el('span'); b.style.background=NOTES[i].c; bars.appendChild(b); return b; });
  const prog=el('div','lprog',''), fill=el('span'); prog.appendChild(fill);
  const bPrev=el('button','pbtn','⏮'), bPlay=el('button','pbtn big','▶'), bNext=el('button','pbtn','⏭'), bLoop=el('button','pbtn','🔁');
  const bTimer=el('button','pbtn ltimer','🌙');
  const ctr=el('div','lctr'); ctr.append(bPrev,bPlay,bNext,bLoop,bTimer);
  /* ----- hẹn giờ ngủ: nhạc nhỏ dần rồi tắt, màn hình tối dần ----- */
  const TIMES=[0,10,20,30]; let ti=0, endAt=0, tmr=null, dim=null;
  const dimEl=()=>dim||(dim=(()=>{ const d=el('div','sleepdim'); document.body.appendChild(d); return d; })());
  function stopTimer(){ KeepAwake.off(); clearInterval(tmr); tmr=null; endAt=0; ti=0; bTimer.textContent='🌙'; bTimer.classList.remove('on'); if(dim){ dim.remove(); dim=null; } }
  function sleepNow(){
    Player.stop(); clearInterval(progT); bPlay.textContent='▶'; stopTimer();
    const ov=el('div','sleepov',`<div class="moon">🌙</div><div>${tr('Chúc bé ngủ ngon!','Good night!')}</div><small>${tr('Chạm để mở lại','Tap to wake up')}</small>`);
    ov.onclick=()=>ov.remove(); document.body.appendChild(ov);
  }
  bTimer.onclick=()=>{
    ti=(ti+1)%TIMES.length; const m=TIMES[ti]; sfx.tap();
    if(!m){ stopTimer(); say(tr('Tắt hẹn giờ','Timer off')); return; }
    KeepAwake.on(); endAt=Date.now()+m*60000; bTimer.classList.add('on'); bTimer.textContent='🌙 '+m+"'"; loop='all'; setLoop();
    if(!Player.timer){ cat = SONG_CATS.some(c=>c.id==='sleep') ? 'sleep' : cat; renderCats(); renderList(); playSong(SONG_LIB.indexOf(songsOf(cat)[0])); }
    say(tr(`Nhạc sẽ tắt sau ${m} phút`, `Music stops in ${m} minutes`));
    clearInterval(tmr); tmr=setInterval(()=>{
      const left=endAt-Date.now();
      bTimer.textContent='🌙 '+Math.max(1,Math.ceil(left/60000))+"'";
      // phút cuối: màn hình tối dần, nhạc nhỏ dần
      const k=Math.max(0,Math.min(1,1-left/60000));
      dimEl().style.opacity=(k*0.8).toFixed(2);
      if(Player.bus && actx) Player.bus.gain.setTargetAtTime(0.9*(1-k*0.9), actx.currentTime, 0.5);
      if(left<=0) sleepNow();
    }, 1000);
  };
  /* 🎤 hát cùng bé: lời + vỗ tay + hình động tác */
  const sing=el('div','lsing'), hands=el('div','lhands'), lyb=el('div','lly'), l1=el('div','lly1'), l2=el('div','lly2'), clap=el('button','lclap','👏');
  lyb.append(l1, l2); sing.append(hands, lyb, clap); sing.hidden=true;
  const bSing=el('button','pbtn lsingm'); bSing.hidden=true;
  let mode=store.get('singMode','ban'); if(!SING_MODES.some(m=>m.id===mode)) mode='ban';
  const setMode=()=>{ const M=SING_MODES.find(m=>m.id===mode); bSing.textContent=M.ic+' '+tr(M.vi,M.en); lyb.hidden = mode==='nhac'; sing.dataset.mode=mode; };
  bSing.onclick=()=>{ const i=SING_MODES.findIndex(m=>m.id===mode); mode=SING_MODES[(i+1)%SING_MODES.length].id; store.set('singMode', mode); setMode(); sfx.tap();
    if(mode!=='ban'){ stopSpeech(); duckMel(false); } say(tr(SING_MODES.find(m=>m.id===mode).vi, SING_MODES.find(m=>m.id===mode).en)); };
  setMode();
  clap.onclick=()=>{ burstAt(clap, 6, ['✨','⭐','💛']); clap.classList.remove('hit'); requestAnimationFrame(()=>clap.classList.add('hit')); };
  let raf=0, li=-1, si=-1, beat=-1, reading=null, readGen=0;
  const duckMel=on=>{ if(Player.bus && actx) try{ Player.bus.gain.setTargetAtTime(on ? 0.35 : 0.9, actx.currentTime, 0.08); }catch(e){} };
  /* HT3 (bản 316): bài có lời Anh (lyEn) thì đổi được tiếng hát; nhớ theo bé (singLang) */
  const bLang=el('button','pbtn lsingm llang'), inEn=S=>!!(S && S.lyEn) && (store.get('singLang', LANG)==='en'), lyOf=S=>inEn(S) ? S.lyEn : S.ly, word=x=>typeof songWord==='function' ? songWord(x[0], inEn(Player.song)) : x[0];
  const setLang=S=>{ bLang.hidden=!(S && S.lyEn); bLang.textContent=inEn(S) ? '🇬🇧 English' : '🇻🇳 Tiếng Việt'; bLang.setAttribute('aria-label', tr('Đổi tiếng hát','Change the singing language')); };
  bLang.onclick=()=>{ const S=Player.song; if(!S) return; sfx.tap(); store.set('singLang', inEn(S) ? 'vi' : 'en'); setLang(S); stopSpeech(); duckMel(false); li=-1; si=-1; };
  const lineText=L=>L.map(word).join(' ');
  const showLine=(S, i)=>{ const Y=lyOf(S), L=Y[i]; l1.innerHTML=''; L.forEach((x,j)=>{ if(j) l1.appendChild(document.createTextNode(' ')); { const n=el('span','lsy'); n.textContent=word(x); l1.appendChild(n); } }); l2.textContent=Y[i+1] ? lineText(Y[i+1]) : '';
    if(S.hands){ hands.innerHTML=SING_HANDS[S.hands[i % S.hands.length]]||''; } };
  /* bạn đọc lời câu i; câu trước còn đọc dở thì nhạc chờ (kéo giãn câu) rồi đọc tiếp */
  const readLine=async(S, i)=>{
    const g0=++readGen;
    if(reading){ Player.pause(); const held=Player.pausedAt; await reading; if(g0!==readGen || Player.song!==S || Player.timer || Player.pausedAt!==held) return; Player.resume(); }
    if(mode!=='ban' || Player.song!==S) return;
    stopSpeech(); const g=speakGen; duckMel(true);
    Learn.force=true; Learn.noAgain=true; const p=speakText(lineText(lyOf(S)[i]), inEn(S) ? 'en' : 'vi', g); Learn.force=false; Learn.noAgain=false;
    reading=Promise.resolve(p).catch(()=>{}).then(()=>{ reading=null; if(g0===readGen) duckMel(false); });
  };
  const singTick=()=>{ raf=0; const S=Player.song; if(!S || !S.ly || !sing.isConnected) return;
    const spb=60/S.bpm, len=parseMel(S.n).reduce((a,n)=>a+n.d,0), b=(Player.pos()/spb) % len;
    const Y=lyOf(S); let i=Y.length-1; while(i>0 && Y[i][0][1]>b+1e-6) i--;
    if(b < Y[0][0][1]) i=-1;
    if(i!==li){ li=i; si=-1; if(i>=0){ showLine(S, i); if(Player.timer) readLine(S, i); } }
    if(i>=0){ const L=Y[i]; let k=-1; L.forEach((x,j)=>{ if(x[1]<=b+1e-6) k=j; }); if(k!==si){ si=k; [...l1.children].forEach((n,j)=>n.classList.toggle('on', j<=k)); } }
    const bt=Math.floor(Player.pos()/spb); if(bt!==beat && Player.timer){ beat=bt; clap.classList.toggle('b0', bt%2===0); clap.classList.toggle('b1', bt%2===1); }
    raf=requestAnimationFrame(singTick); };
  const singStart=S=>{ cancelAnimationFrame(raf); li=-1; si=-1; beat=-1; readGen++; reading=null;
    const on=!!(S && S.ly); sing.hidden=!on; bSing.hidden=!on; setLang(S); now.classList.toggle('singing', on); hands.hidden=!(S && S.hands); l1.innerHTML=''; l2.textContent='';
    if(on) raf=requestAnimationFrame(singTick); };
  { const r=el('div','lsingr'); bLang.hidden=true; r.append(bSing, bLang); sing.appendChild(r); }
  now.append(dancer, title, sing, bars, prog, ctr);
  const setLoop=()=>{ bLoop.textContent = loop==='one' ? '🔂' : '🔁'; bLoop.title = loop==='one' ? tr('Lặp lại bài này','Repeat this song') : tr('Phát cả danh sách','Play the whole list'); };
  bLoop.onclick=()=>{ loop = loop==='one' ? 'all' : 'one'; setLoop(); sfx.tap(); }; setLoop();
  function renderCats(){
    cats.innerHTML=''; store.set('songCat', cat);
    const G=grpOf(cat); groups.querySelectorAll('.gbtn').forEach(b=>b.classList.toggle('on', b.dataset.g===G.id));
    SONG_CATS.filter(c=>grpOf(c.id)===G).forEach(c=>{ const b=el('button','chip'+(c.id===cat && !topic?' on':''), `${c.ic} ${tr(c.vi,c.en)}`); b.onclick=()=>{ cat=c.id; topic=null; sfx.tap(); renderCats(); renderList(); }; cats.appendChild(b); });
    topics.innerHTML=''; if(G.id==='vn'){ TOPICS.forEach(T=>{ const b=el('button','chip ltopic'+(topic===T.id?' on':''), `${T.ic} ${tr(T.vi,T.en)}`); b.dataset.t=T.id;
      b.onclick=()=>{ topic = topic===T.id ? null : T.id; sfx.tap(); renderCats(); renderList(); if(topic) say(tr(T.vi,T.en)); }; topics.appendChild(b); }); } topics.hidden = G.id!=='vn';
  }
  function renderList(){
    list.innerHTML='';
    songsOf(cat).forEach((s,i)=>{
      const b=el('button','lsong'+(Player.song===s?' on':''), `<span class="lic">${s.ic}</span><span>${tr(s.vi,s.en)}</span>`);
      b.style.animationDelay=(Math.min(i,6)*0.04)+'s';   /* bản 240: danh sách dài – bài cuối không hiện trễ quá 0,25 giây */ b.onclick=()=>playSong(SONG_LIB.indexOf(s)); list.appendChild(b);
    });
  }
  function onNote(e){
    const k=((e.m%12)+12)%12, bi=[0,0,1,1,2,3,3,4,4,5,5,6][k]+(e.m>=72?1:0);
    const b=barEls[Math.min(7,bi)]; b.style.height='100%'; setTimeout(()=>{ b.style.height=''; }, 180);
    dancer.classList.remove('hop'); void dancer.offsetWidth; dancer.classList.add('hop');
    if(Math.random()<0.18) floatNote(dancer);
  }
  let progT=null;
  function tickProg(){ clearInterval(progT); progT=setInterval(()=>{ if(Player.song) fill.style.width=Math.min(100,Player.pos()/Player.total*100)+'%'; }, 200); }
  function playSong(idx){
    const s=SONG_LIB[idx]; cur=idx; cat=s.cat; renderCats();
    dancer.textContent=s.ic; title.textContent=tr(s.vi,s.en); bPlay.textContent='⏸';
    stopSpeech(); Player.play(s, onNote, next); renderList(); tickProg(); singStart(s);
  }
  function next(){
    if(loop==='one') return playSong(cur);
    const L=songsOf(cat), j=L.indexOf(SONG_LIB[cur]); playSong(SONG_LIB.indexOf(L[(j+1)%L.length]));
  }
  bPlay.onclick=()=>{
    if(Player.timer){ Player.pause(); bPlay.textContent='▶'; return; }
    if(Player.pausedAt!=null){ Player.resume(); bPlay.textContent='⏸'; if(Player.song && Player.song.ly && !raf) raf=requestAnimationFrame(singTick); return; }
    playSong(cur>=0 ? cur : SONG_LIB.indexOf(songsOf(cat)[0]));
  };
  bNext.onclick=()=>{ if(cur<0) return bPlay.onclick(); next(); };
  bPrev.onclick=()=>{ if(cur<0) return bPlay.onclick(); const L=songsOf(cat), j=L.indexOf(SONG_LIB[cur]); playSong(SONG_LIB.indexOf(L[(j-1+L.length)%L.length])); };
  renderCats(); renderList();
  later(()=>say(tr('Bé chọn bài hát nhé!','Pick a song!')), 300);
  if(window.__bedtimeMusic){ window.__bedtimeMusic=false; setTimeout(()=>{ bTimer.onclick(); bTimer.onclick(); }, 400); }   // từ "Giờ đi ngủ": nhạc ru, tắt sau 20 phút
  listenView.api={singStart, play:i=>playSong(i), mode:()=>mode};   // cho test
  return ()=>{ Player.stop(); clearInterval(progT); stopTimer(); cancelAnimationFrame(raf); readGen++; };
}
