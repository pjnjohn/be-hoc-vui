'use strict';
/* =========================================================
   🎼 NHẠC NỀN BẢN 158 – dựng bài hát trong Worker (không làm khựng màn hình)
   Mỗi chủ đề có 3 bài ~1 phút. Bài có vòng hợp âm, đoạn A – B – A', câu nhạc 4 ô nhịp
   (motif – lặp – biến tấu – kết), đệm theo kiểu (rải hợp âm, waltz, chặn), bass và trống nhẹ.
   Nhạc cụ tổng hợp: piano, marimba, chuông (FM), đàn gảy (Karplus–Strong), sáo, đệm nền, bass, trống.
   Nhận {type:'song', id, theme, v, level} → trả {id, buf: WAV 16-bit mono 22050 Hz} (chuyển quyền buffer, không chép).
   ========================================================= */
const SR = 22050;
const SONGS = {
  //           giọng gốc (MIDI), điệu, nhịp/phút, số phách/ô, vòng hợp âm đoạn A và B (bậc trong điệu), nhạc cụ
  calm:      {key:60, mode:'major', bpm:84,  meter:4, A:[[1,6,4,5],[1,4,6,5],[1,5,6,4]], B:[[4,5,3,6],[6,4,1,5],[4,1,5,5]], lead:'piano', acc:'arp',   pad:true,  drums:0},
  sea:       {key:62, mode:'major', bpm:72,  meter:3, A:[[1,4,1,5],[1,6,4,5],[1,5,4,1]], B:[[6,4,1,5],[4,5,6,6],[2,5,1,1]], lead:'pluck', acc:'waltz', pad:true,  drums:0, waves:true},
  forest:    {key:67, mode:'major', bpm:104, meter:4, A:[[1,5,6,4],[1,4,5,1],[1,6,2,5]], B:[[4,1,5,6],[2,5,1,4],[6,5,4,5]], lead:'flute', acc:'pluckarp', pad:false, drums:1, birds:true},
  snow:      {key:65, mode:'major', bpm:92,  meter:3, A:[[1,4,1,5],[1,6,2,5],[1,3,4,5]], B:[[6,2,5,1],[4,5,3,6],[2,5,1,1]], lead:'bell',  acc:'waltz', pad:true,  drums:0},
  night:     {key:57, mode:'minor', bpm:66,  meter:3, A:[[1,6,3,7],[1,4,6,5],[1,7,6,5]], B:[[6,7,1,1],[4,5,1,1],[3,6,4,5]], lead:'piano', acc:'waltz', pad:true,  drums:0},
  bouncy:    {key:60, mode:'major', bpm:116, meter:4, A:[[1,4,5,1],[1,6,4,5],[1,5,4,5]], B:[[4,5,6,1],[6,4,5,1],[4,4,5,5]], lead:'marimba', acc:'block', pad:false, drums:2},
  adventure: {key:62, mode:'dorian', bpm:108, meter:4, A:[[1,7,6,7],[1,4,7,1],[1,6,7,1]], B:[[4,1,7,7],[6,7,1,1],[3,4,7,7]], lead:'flute', acc:'pluckarp', pad:true, drums:2},
  // bản 158: hai chủ đề mới
  cafe:      {key:65, mode:'major', bpm:96,  meter:4, A:[[1,6,2,5],[1,4,3,6],[2,5,1,6]], B:[[4,3,2,5],[4,5,3,6],[2,5,1,1]], lead:'marimba', acc:'block', pad:true, drums:1, swing:true},
  space:     {key:62, mode:'lydian', bpm:80, meter:4, A:[[1,2,1,5],[1,2,6,5],[1,7,2,1]], B:[[4,5,6,2],[6,2,4,5],[2,2,1,1]], lead:'bell', acc:'arp', pad:true, drums:0}
};
const MODES = {major:[0,2,4,5,7,9,11], minor:[0,2,3,5,7,8,10], dorian:[0,2,3,5,7,9,10], lydian:[0,2,4,6,7,9,11]};
/* GC3c (bản 379): nhạc nền êm. Chủ đề êm: giai điệu ngũ cung; lọc bớt tần số cao (Hz) trước hồi âm */
const PENTA = {major:[0,2,4,7,9], minor:[0,3,5,7,10], lydian:[0,2,4,7,9]};
const SOFT = ['calm','sea','snow','night','space'], CUT = {calm:2500, sea:2500, night:2500, snow:2500, space:2500};   // chủ đề khác: 5000
const hz = m => 440*Math.pow(2, (m-69)/12);

/* ---------- số ngẫu nhiên có hạt (mỗi bài luôn giống nhau) ---------- */
function rng(seed){ let s=seed>>>0 || 1; return ()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }

/* ---------- nhạc cụ: cộng mẫu vào d từ giây at ---------- */
function add(d, at, len, fn){
  const s0=Math.max(0, Math.round(at*SR)), n=Math.min(d.length-s0, Math.round(len*SR));
  for(let i=0;i<n;i++) d[s0+i]+=fn(i/SR);
}
const TWO_PI=2*Math.PI;
// bảng sin: nhanh hơn Math.sin nhiều lần (máy yếu vẫn dựng một bài trong vài giây)
const TB=4096, SINT=new Float32Array(TB+1); for(let i=0;i<=TB;i++) SINT[i]=Math.sin(TWO_PI*i/TB);
const fsin = ph => SINT[((ph-Math.floor(ph))*TB)|0];
/* các bộ dao động: pha tăng dần, đường bao nhân dần (không gọi exp/sin từng mẫu) */
function partials(d, at, len, f, H, dec, v, att, relAt, relRate){
  const s0=Math.max(0, Math.round(at*SR)), n=Math.min(d.length-s0, Math.round(len*SR)); if(n<=0) return;
  const ra=relAt==null ? Infinity : Math.round(relAt*SR), rk=Math.exp(-(relRate||9)/SR), ak=Math.max(1, Math.round(att*SR));
  for(let k=0;k<H.length;k++){ const inc=f*H[k][0]/SR, m=Math.exp(-H[k][2]/SR); let ph=0, e=H[k][1]*v, rel=1;
    for(let i=0;i<n;i++){ const a=i<ak ? i/ak : 1; if(i>ra) rel*=rk; d[s0+i]+=fsin(ph)*e*a*rel; ph+=inc; e*=m; } }
}
const INSTR = {
  piano(d, at, f, dur, v, att){ partials(d, at, Math.min(3, dur+1.2), f, [[1,1,1.4],[2.0016,0.42,2.3],[3.003,0.22,3.2],[4.005,0.12,4.1],[5.008,0.07,5],[6.01,0.04,5.9]], 0, v, att||0.004, dur+0.15, 9); },
  marimba(d, at, f, dur, v, att){ partials(d, at, Math.min(1.2, dur+0.5), f, [[1,1,5.5],[3.93,0.35,22]], 0, v, att||0.0025); },
  bell(d, at, f, dur, v, soft){   // FM: sóng mang + sóng điều biến giảm dần
    const s0=Math.max(0, Math.round(at*SR)), n=Math.min(d.length-s0, Math.round(2.4*SR)), ci=f/SR, mi=f*3.5/SR, ek=Math.exp(-1.6/SR), ik=Math.exp(-3/SR);
    let pc=0, pm=0, e=v*0.8, I=soft ? 1 : 1.6; const ak=soft ? 220 : 66; for(let i=0;i<n;i++){ const a=i<ak ? i/ak : 1; d[s0+i]+=fsin(pc + I*fsin(pm)/TWO_PI)*e*a; pc+=ci; pm+=mi; e*=ek; I*=ik; } },
  flute(d, at, f, dur, v){ const len=dur*0.95+0.12, s0=Math.max(0, Math.round(at*SR)), n=Math.min(d.length-s0, Math.round(len*SR)), N=Math.round(len*SR), A=Math.round(0.06*SR), R=Math.round(0.12*SR), V=Math.round(0.18*SR);
    let ph=0, vp=0; for(let i=0;i<n;i++){ const vib=i>V ? 0.004*fsin(vp) : 0; vp+=5.2/SR; ph+=f*(1+vib)/SR;
      const env=Math.min(1, i/A)*(i>N-R ? Math.max(0,(N-i)/R) : 1); d[s0+i]+=v*0.75*env*(fsin(ph)+0.12*fsin(2*ph)+0.05*fsin(3*ph)); } },
  pluck(d, at, f, dur, v){   // Karplus–Strong: dây gảy
    const P=Math.max(2, Math.round(SR/f)), buf=new Float32Array(P), r=rng(Math.round(f*1000+at*97));
    for(let i=0;i<P;i++) buf[i]=r()*2-1;
    const s0=Math.round(at*SR), n=Math.min(d.length-s0, Math.round(Math.min(2, dur+0.8)*SR)); let j=0, prev=0;
    for(let i=0;i<n;i++){ const x=buf[j], y=0.5*(x+prev)*0.996; prev=x; buf[j]=y; j=(j+1)%P; d[s0+i]+=v*0.9*x; } },
  pad(d, at, freqs, dur, v){ const s0=Math.max(0, Math.round(at*SR)), n=Math.min(d.length-s0, Math.round((dur+0.6)*SR)), A=Math.round(0.5*SR), D=Math.round(dur*SR), R=Math.round(0.6*SR), g=v/freqs.length;
    for(const f of freqs){ const i1=f/SR, i2=f*1.004/SR, i3=f*2.002/SR; let p1=0, p2=0, p3=0;
      for(let i=0;i<n;i++){ const env=Math.min(1, i/A)*(i>D ? Math.max(0, 1-(i-D)/R) : 1); d[s0+i]+=g*env*(fsin(p1)+0.6*fsin(p2)+0.3*fsin(p3)); p1+=i1; p2+=i2; p3+=i3; } } },
  bass(d, at, f, dur, v){ const s0=Math.max(0, Math.round(at*SR)), n=Math.min(d.length-s0, Math.round((dur+0.15)*SR)), D=Math.round(dur*SR), R=Math.round(0.15*SR), k=Math.exp(-1.2/SR), inc=f/SR;
    let ph=0, e=v; for(let i=0;i<n;i++){ const fr=ph-Math.floor(ph), tri=1-4*Math.abs(fr-0.5), a=Math.min(1, i/110)*(i>D ? Math.max(0, 1-(i-D)/R) : 1); d[s0+i]+=e*a*(fsin(ph)+0.25*tri); ph+=inc; e*=k; } },
  kick(d, at, v){ add(d, at, 0.22, t=>v*Math.sin(TWO_PI*(50*t+70*(1-Math.exp(-t*30))/30))*Math.exp(-t*16)); },
  hat(d, at, v, r){ let p=0; add(d, at, 0.05, t=>{ const n=r()*2-1, h=n-p; p=n; return v*0.5*h*Math.exp(-t*90); }); },
  shaker(d, at, v, r){ add(d, at, 0.09, t=>v*0.35*(r()*2-1)*Math.sin(Math.PI*Math.min(1,t/0.09))); },
  chirp(d, at, f, v){ add(d, at, 0.09, t=>v*Math.sin(TWO_PI*(f*t+f*0.5*t*t/0.09))*Math.sin(Math.PI*t/0.09)); }
};

/* lọc thông thấp 2 cực (Butterworth) */
function lowpass(d, f){
  const w=TWO_PI*f/SR, c=Math.cos(w), al=Math.sin(w)/1.414, a0=1+al, b0=(1-c)/2/a0, b1=(1-c)/a0, a1=-2*c/a0, a2=(1-al)/a0;
  let x1=0, x2=0, y1=0, y2=0; for(let i=0;i<d.length;i++){ const x=d[i], y=b0*(x+x2)+b1*x1-a1*y1-a2*y2; x2=x1; x1=x; y2=y1; y1=y; d[i]=y; }
}

/* ---------- hồi âm nhẹ (Schroeder rút gọn) ---------- */
function reverb(d, mix){
  const out=new Float32Array(d.length), C=[1116,1188,1277,1356].map(n=>Math.round(n*SR/44100)), A=[556,441].map(n=>Math.round(n*SR/44100));
  for(const L of C){ const b=new Float32Array(L); let j=0, lp=0; for(let i=0;i<d.length;i++){ const y=b[j]; lp=y*0.8+lp*0.2; b[j]=d[i]+lp*0.78; j=(j+1)%L; out[i]+=y*0.25; } }
  for(const L of A){ const b=new Float32Array(L); let j=0; for(let i=0;i<d.length;i++){ const x=out[i], y=b[j]; b[j]=x+y*0.5; out[i]=y-x*0.5; j=(j+1)%L; } }
  for(let i=0;i<d.length;i++) d[i]=d[i]*(1-mix*0.5)+out[i]*mix;
}

/* ---------- soạn bài ---------- */
// hợp âm bậc deg (1–7) của điệu: 3 nốt MIDI quanh giọng gốc
function chord(S, deg){ const sc=MODES[S.mode], i=deg-1; return [0,2,4].map(k=>S.key + sc[(i+k)%7] + 12*Math.floor((i+k)/7)); }
// các nốt của điệu trong một quãng (cho giai điệu)
function scaleNotes(S, lo, hi, sc=MODES[S.mode]){ const out=[]; for(let m=lo;m<=hi;m++) if(sc.includes(((m-S.key)%12+12)%12)) out.push(m); return out; }
const nearest = (arr, m) => arr.reduce((a,b)=>Math.abs(b-m)<Math.abs(a-m)?b:a);

// nhịp của motif một ô: danh sách [phách bắt đầu, độ dài] (đơn vị phách)
const RHY4 = [[[0,1],[1,1],[2,1],[3,1]], [[0,1.5],[1.5,0.5],[2,1],[3,1]], [[0,0.5],[0.5,0.5],[1,1],[2,2]], [[0,1],[1,0.5],[1.5,0.5],[2,2]], [[0,2],[2,1],[3,1]], [[0.5,0.5],[1,1],[2,0.5],[2.5,0.5],[3,1]]];
const RHY3 = [[[0,1],[1,1],[2,1]], [[0,2],[2,1]], [[0,1.5],[1.5,0.5],[2,1]], [[0,1],[1,0.5],[1.5,0.5],[2,1]]];

function compose(theme, v){
  const S=SONGS[theme] || SONGS.calm, r=rng(theme.length*7919 + v*104729 + S.key), beat=60/S.bpm, bar=beat*S.meter;
  const bars=Math.max(16, Math.round(60/bar/4)*4);             // ~1 phút, tròn câu 4 ô
  const progA=S.A[v%S.A.length], progB=S.B[v%S.B.length];
  // bố cục: A A B A' (+ kết), mỗi đoạn là các câu 4 ô
  const phrases=bars/4, plan=[]; for(let p=0;p<phrases;p++) plan.push(p===phrases-1 ? 'E' : (p%4===2 ? 'B' : 'A'));
  const notes=scaleNotes(S, S.key+2, S.key+19, SOFT.includes(theme) ? PENTA[S.mode] : undefined), RH=S.meter===3 ? RHY3 : RHY4;
  // motif: nhịp + mẫu bước (tính theo bậc trong điệu, quanh nốt trụ của ô). Câu A dùng chung motif → nghe ra "bài", câu B motif riêng
  const SHAPES=[[0,1,2,1],[0,-1,0,2],[2,1,0,-1],[0,2,1,0],[0,1,0,-1],[0,-1,-2,-1],[0,2,3,2],[0,1,-1,0]];
  const mkMotif=()=>{ const rh=RH[Math.floor(r()*RH.length)], sh=SHAPES[Math.floor(r()*SHAPES.length)]; return {rh, steps:rh.map((_,i)=>sh[i%sh.length])}; };
  const motA=mkMotif(), motB=mkMotif();
  // đường cong của câu 4 ô (bậc so với nốt giữa): lên ở ô 2–3, về ô 4. Câu B cao hơn một chút
  const ARCH={A:[0,2,3,0], B:[2,4,3,1], E:[1,2,0,-2]}, mid=Math.floor(notes.length/2)-2;
  const events=[];   // [kind, time, ...]
  const isCT=(m, ch)=>ch.some(c=>(c-m)%12===0); let lastNote=null;
  for(let b=0;b<bars;b++){
    const sec=plan[Math.floor(b/4)], pos=b%4, prog=sec==='B' ? progB : progA, deg=prog[pos], t0=b*bar, ch=chord(S, deg);
    const swing=x=>S.swing && x%1===0.5 ? x+0.17 : x;
    // nốt trụ: nốt hợp âm gần đường cong nhất
    const want=mid+ARCH[sec][pos], cts=notes.map((m,i)=>[m,i]).filter(([m])=>isCT(m, ch));
    const sc=c=>Math.abs(c[1]-want)+(lastNote==null ? 0 : Math.max(0, Math.abs(c[0]-lastNote)-5)*0.6);   // gần đường cong, không nhảy xa nốt trước
    const anchor=cts.reduce((a,c)=>sc(c)<sc(a)?c:a)[1];
    const mot=sec==='B' ? motB : motA, last=pos===3;
    if(last){   // ô cuối câu: nốt dài; câu cuối bài về nốt chủ
      let m=notes[anchor]; if(sec==='E' || b===bars-1){ const tn=notes.filter(x=>(x-S.key)%12===0); m=nearest(tn, m); }
      events.push(['lead', t0, hz(m), bar*0.9]); lastNote=m; barBacking(b, t0, ch, sec); continue; }
    const steps = pos===2 ? mot.steps.map(x=>-x) : mot.steps;   // ô 3: đảo chiều motif (biến tấu)
    let prev=null, rep=0;
    mot.rh.forEach(([st, ln], i)=>{ let idx=Math.max(0, Math.min(notes.length-1, anchor+steps[i])), m=notes[idx];
      if(st===0 && !isCT(m, ch)) m=notes[anchor];
      if(m===prev && ++rep>=2){ idx=Math.min(notes.length-1, idx+1); m=notes[idx]; rep=0; } else if(m!==prev) rep=0;
      prev=m; lastNote=m; events.push(['lead', t0+swing(st)*beat, hz(m), ln*beat]); });
    barBacking(b, t0, ch, sec);
  }
  function barBacking(b, t0, ch, sec){
    const swing=x=>S.swing && x%1===0.5 ? x+0.17 : x;
    // bass: nốt gốc hợp âm (quãng tám dưới), thêm nốt năm ở phách 3
    const root=ch[0]-24; events.push(['bass', t0, hz(root), S.meter===3 ? bar*0.95 : beat*2*0.95]);
    if(S.meter===4) events.push(['bass', t0+2*beat, hz(r()<0.5 ? root+7 : root), beat*2*0.95]);
    // đệm
    if(S.acc==='arp' || S.acc==='pluckarp'){ const seq=[ch[0],ch[1],ch[2],ch[1]+12,ch[2],ch[1],ch[0]+12,ch[2]];
      for(let k=0;k<S.meter*2;k++) events.push([S.acc==='pluckarp'?'pluckacc':'arp', t0+swing(k*0.5)*beat, hz(seq[k%seq.length]-12+(S.acc==='pluckarp'?12:0)), beat*0.6]); }
    else if(S.acc==='waltz'){ for(let k=1;k<3;k++) ch.forEach(m=>events.push(['acc', t0+k*beat, hz(m-12), beat*0.8])); }
    else if(S.acc==='block'){ [0,2].forEach(k=>ch.forEach(m=>events.push(['acc', t0+swing(k+0.5)*beat, hz(m-12), beat*0.45]))); }
    if(S.pad) events.push(['pad', t0, ch.map(m=>hz(m-12)), bar]);
    // trống: 1 = lắc nhẹ, 2 = trống cái + chũm chọe
    if(S.drums && sec!=='E'){ for(let k=0;k<S.meter*2;k++){ const tt=t0+swing(k*0.5)*beat;
      if(S.drums===2 && k%4===0) events.push(['kick', tt]); if(S.drums===2 && k%2===1) events.push(['hat', tt]); if(S.drums===1) events.push(['shaker', tt]); } }
    if(S.birds && r()<0.35) events.push(['chirp', t0+r()*bar, 1200+r()*1200]);
  }
  // kết: hợp âm chủ ngân dài
  const end=bars*bar, tonic=chord(S, 1);
  return {events, total:end+0.05, tail:{t:end-bar, ch:tonic}};
}

function render(theme, v, level, pcm){
  const S=SONGS[theme] || SONGS.calm, song=compose(theme, v), d=new Float32Array(Math.ceil(song.total*SR)), r=rng(v*31+7);
  const L={lead:0.30, arp:0.10, pluckacc:0.10, acc:0.07, pad:0.035, bass:0.20, kick:0.45, hat:0.042, shaker:0.057, chirp:0.035};
  for(const e of song.events){ const [k, t]=e;
    if(k==='lead') INSTR[S.lead](d, t, e[2], e[3], L.lead, S.lead==='bell');
    else if(k==='arp') INSTR.piano(d, t, e[2], e[3], L.arp, 0.02);
    else if(k==='pluckacc') INSTR.pluck(d, t, e[2], e[3], L.pluckacc);
    else if(k==='acc') INSTR[S.lead==='marimba' ? 'marimba' : 'piano'](d, t, e[2], e[3], L.acc, 0.02);
    else if(k==='pad') INSTR.pad(d, t, e[2], e[3], L.pad);
    else if(k==='bass') INSTR.bass(d, t, e[2], e[3], L.bass);
    else if(k==='kick') INSTR.kick(d, t, L.kick);
    else if(k==='hat') INSTR.hat(d, t, L.hat, r);
    else if(k==='shaker') INSTR.shaker(d, t, L.shaker, r);
    else if(k==='chirp') INSTR.chirp(d, t, e[2], L.chirp);
  }
  if(S.waves){ const w=new Float32Array(d.length); let p=0; for(let i=0;i<w.length;i++){ const n=r()*2-1; p=p*0.995+n*0.005; w[i]=p*0.5*(0.5+0.5*Math.sin(TWO_PI*i/SR/7)); } lowpass(w, 600); for(let i=0;i<w.length;i++) d[i]+=w[i]; }   // sóng biển xa
  lowpass(d, CUT[theme]||5000); if(SOFT.includes(theme)) lowpass(d, CUT[theme]);   // chủ đề êm lọc hai lượt
  reverb(d, S.bpm<90 ? 0.3 : 0.2);
  // vào/ra êm để lặp không giật
  const fi=Math.round(0.03*SR), fo=Math.round(0.6*SR); for(let i=0;i<fi;i++) d[i]*=i/fi; for(let i=0;i<fo;i++) d[d.length-1-i]*=i/fo;
  // chuẩn hoá: đỉnh = mức nhạc nền (âm lượng nằm sẵn trong file vì iPhone không cho chỉnh)
  // độ to trung bình như nhạc nền cũ (rms ≈ 0,032 khi level 0,1), đỉnh không quá 3 lần level
  let pk=1e-6, ss=0; for(let i=0;i<d.length;i++){ const a=Math.abs(d[i]); if(a>pk) pk=a; ss+=d[i]*d[i]; }
  const lv=level||0.1, g=Math.min(lv*3/pk, lv*0.32/Math.max(1e-6, Math.sqrt(ss/d.length))); for(let i=0;i<d.length;i++) d[i]*=g;
  return pcm ? d : wav(d);
}

/* 🎵 GC3d (bản 380): nhạc đệm chant tiếng Anh – 4/4, lặp liền đúng số ô. Lời rơi vào phách 1 và 3 nên giai điệu chỉ gõ ở phách 2 và 4; lắc nhẹ 2, 4 và "và" của phách 4 */
function renderChant(kind, bpm, bars, level){
  const S={key:60, mode:'major'}, beat=60/bpm, bar=beat*4, n=Math.round(bars*bar*SR), d=new Float32Array(n+Math.round(2.6*SR)), r=rng(bpm*131+bars);
  const prog=kind==='learn' ? [1,5,6,4] : [1,4,5,1], notes=scaleNotes(S, 67, 81, PENTA.major);
  for(let b=0;b<bars;b++){ const t=b*bar, ch=chord(S, prog[b%4]), ct=notes.filter(m=>ch.some(c=>(c-m)%12===0));
    INSTR.bass(d, t, hz(ch[0]-24), beat*1.8, 0.2); INSTR.bass(d, t+2*beat, hz(ch[0]-24), beat*1.8, 0.16);
    INSTR.pad(d, t, ch.map(m=>hz(m-12)), bar, 0.05);
    [1,3].forEach((k,i)=>INSTR.marimba(d, t+k*beat, hz(ct[(b+i)%ct.length]), beat*0.8, 0.12, 0.02));
    [1,3,3.5].forEach(k=>INSTR.shaker(d, t+k*beat, 0.05, r)); }
  lowpass(d, 3500); reverb(d, 0.18);
  const o=d.slice(0, n); for(let i=n;i<d.length;i++) o[i-n]+=d[i];   // đuôi ngân gập về đầu: lặp không hở
  let pk=1e-6, ss=0; for(const x of o){ pk=Math.max(pk, Math.abs(x)); ss+=x*x; }
  const lv=level||0.1, g=Math.min(lv*3/pk, lv*0.32/Math.max(1e-6, Math.sqrt(ss/n))); for(let i=0;i<n;i++) o[i]*=g; return o;
}

/* =========================================================
   💃 NHẠC NHẢY CHO 🎬 STUDIO (bản 164) – sôi động, to, vào là có nhịp ngay (clip chỉ 15 giây)
   Mỗi điệu một bài ~1 phút, lặp liền (độ dài đúng số ô nhịp nên lặp không lệch phách).
   Bố cục theo đoạn 4 ô: V C V C D C C V (V = đoạn kể, C = điệp khúc cao và dày hơn, D = lắng xuống rồi dồn trống).
   Trống: four = trống cái mỗi phách (house/disco), pop = nhịp pop có nghịch phách, half = chậm nửa nhịp (lofi).
   Bass: house (nghịch phách), disco (quãng tám), pop (nghịch phách kiểu pop), half (dài).
   Hợp âm giật (stab) và nền bị "nén theo trống cái" (pump) như nhạc nhảy thật.
   ========================================================= */
const DANCE = {
  bouncy:    {key:60, mode:'major',  bpm:120, A:[1,5,6,4], B:[4,5,1,6], lead:'marimba', drums:'pop',  bass:'pop',   stab:'saw',   pump:false, clap:true},
  party:     {key:62, mode:'major',  bpm:124, A:[6,4,1,5], B:[4,5,6,1], lead:'pluck',   drums:'four', bass:'house', stab:'saw',   pump:true,  clap:true},
  disco:     {key:57, mode:'dorian', bpm:116, A:[1,4,1,4], B:[6,7,1,1], lead:'bell',    drums:'four', bass:'disco', stab:'piano', pump:false, clap:true, open:true},
  adventure: {key:62, mode:'dorian', bpm:112, A:[1,7,6,7], B:[4,1,7,7], lead:'flute',   drums:'pop',  bass:'disco', stab:'saw',   pump:true,  tom:true},
  sea:       {key:65, mode:'major',  bpm:104, A:[1,5,6,4], B:[6,4,1,5], lead:'marimba', drums:'four', bass:'house', stab:'pluck', pump:true,  shaker:true, waves:true},
  forest:    {key:67, mode:'major',  bpm:108, A:[1,4,6,5], B:[4,1,5,5], lead:'flute',   drums:'pop',  bass:'pop',   stab:'pluck', pump:false, clap:true, birds:true},
  snow:      {key:65, mode:'major',  bpm:100, A:[1,6,4,5], B:[4,5,3,6], lead:'bell',    drums:'pop',  bass:'pop',   stab:'piano', pump:false, sleigh:true},
  night:     {key:57, mode:'minor',  bpm:90,  A:[1,6,3,7], B:[4,5,1,1], lead:'piano',   drums:'half', bass:'half',  stab:'epiano', pump:false, swing:true}
};
const DPLAN = ['V','C','V','C','D','C','C','V'];
// nhạc cụ thêm cho nhạc nhảy
const DINSTR = {
  // hợp âm giật: răng cưa (8 hoạ âm 1/k), tắt nhanh
  saw(d, at, f, dur, v){ const H=[]; for(let k=1;k<=8;k++) H.push([k*(1+0.0007*k), 1/k, 4+k*1.5]); partials(d, at, dur+0.12, f, H, 0, v, 0.003, dur, 25); },
  epiano(d, at, f, dur, v){ partials(d, at, Math.min(2.5, dur+0.8), f, [[1,1,1.8],[2,0.25,3],[4.01,0.08,6],[7.02,0.03,9]], 0, v, 0.004, dur+0.1, 7); },
  synbass(d, at, f, dur, v){ partials(d, at, dur+0.08, f, [[1,1,2],[2,0.45,5],[3,0.22,8],[4,0.1,12]], 0, v, 0.004, dur, 30); },
  clap(d, at, v, r){ add(d, at, 0.16, t=>{ const n=r()*2-1, e=t<0.03 ? (Math.floor(t*300)%3===2 ? 0.4 : 1) : Math.exp(-(t-0.03)*28); return v*n*e; }); },
  snare(d, at, v, r){ add(d, at, 0.18, t=>v*((r()*2-1)*0.75*Math.exp(-t*22) + 0.5*Math.sin(TWO_PI*185*t)*Math.exp(-t*30))); },
  ohat(d, at, v, r){ let p=0; add(d, at, 0.22, t=>{ const n=r()*2-1, h=n-p; p=n; return v*0.45*h*Math.exp(-t*14); }); },
  tom(d, at, f, v){ add(d, at, 0.3, t=>v*Math.sin(TWO_PI*(f*t+f*0.6*(1-Math.exp(-t*12))/12))*Math.exp(-t*9)); },
  sleigh(d, at, v, r){ add(d, at, 0.12, t=>v*0.3*(r()*2-1)*(0.6+0.4*Math.sin(TWO_PI*5200*t))*Math.exp(-t*30)); }
};
// nhịp một ô của giai điệu nhảy: [ô 1/16 bắt đầu, độ dài 1/16] – có nghịch phách cho sôi động
const DRHY = [
  [[0,2],[2,2],[4,2],[6,1],[7,3],[10,2],[12,4]],
  [[0,3],[3,3],[6,2],[8,2],[10,2],[12,2],[14,2]],
  [[0,2],[2,1],[3,3],[6,2],[8,4],[12,2],[14,2]],
  [[0,1],[2,2],[4,2],[6,2],[8,3],[11,3],[14,2]],
  [[0,4],[4,2],[6,2],[8,2],[10,1],[11,3],[14,2]]
];
const DSHAPES = [[0,1,2,1,0,-1,0],[0,2,1,0,1,2,3],[2,1,0,1,2,1,0],[0,0,1,2,1,0,-1],[0,-1,0,2,1,0,1],[0,1,0,1,2,3,2]];

function composeDance(style, v){
  const S=DANCE[style] || DANCE.bouncy, r=rng(style.length*6007 + v*7919 + S.key*31), beat=60/S.bpm, bar=beat*4, six=beat/4;
  const bars=Math.max(16, Math.min(32, Math.round(60/bar/4)*4)), plan=DPLAN.slice(0, bars/4); plan[plan.length-1]='V';
  const notes=scaleNotes(S, S.key+2, S.key+21), mid=Math.floor(notes.length/2)-2;
  const isCT=(m, ch)=>ch.some(c=>(c-m)%12===0);
  const motif=()=>({rh:DRHY[Math.floor(r()*DRHY.length)], sh:DSHAPES[Math.floor(r()*DSHAPES.length)]});
  const mot={V:motif(), C:motif(), D:motif()};
  const ARCH={V:[0,1,2,0], C:[3,4,5,2], D:[1,2,1,0]};
  const ev={drum:[], bass:[], lead:[], back:[]};
  const sw=k=>S.swing && k%2===1 ? 0.33 : 0;   // swing 1/16 (lofi)
  const T=(t0, k)=>t0+(k+sw(k))*six;
  let last=null;
  for(let b=0;b<bars;b++){
    const sec=plan[Math.floor(b/4)], pos=b%4, prog=sec==='C' ? S.B : S.A, ch=chord(S, prog[pos]), t0=b*bar, root=ch[0]-24, endPh=pos===3;
    /* ---- trống ---- */
    if(sec!=='D'){
      for(let k=0;k<16;k++){ const t=T(t0,k);
        if(S.drums==='four'){ if(k%4===0) ev.drum.push(['kick', t]); if(k%4===2) ev.drum.push([S.open ? 'ohat' : 'hat', t, S.open ? 0.9 : 1.3]); else if(k%2===1 && sec==='C') ev.drum.push(['hat', t, 0.6]); }
        else if(S.drums==='pop'){ if(k===0 || k===8 || k===10 || (k===7 && r()<0.5)) ev.drum.push(['kick', t]); if(k%2===0) ev.drum.push(['hat', t, k%4===0 ? 0.8 : 1.1]); if(sec==='C' && k%2===1) ev.drum.push(['hat', t, 0.45]); }
        else { if(k===0 || k===10) ev.drum.push(['kick', t]); if(k%2===0) ev.drum.push(['hat', t, 0.7]); }
        const back = S.drums==='half' ? k===8 : (k===4 || k===12);
        if(back){ ev.drum.push([S.clap ? 'clap' : 'snare', t, 1]); if(S.clap && sec==='C') ev.drum.push(['snare', t, 0.45]); }
        if(S.shaker && k%2===1) ev.drum.push(['shaker', t, 1]);
        if(S.sleigh && k%2===0) ev.drum.push(['sleigh', t, k%4===0 ? 1 : 0.6]);
      }
      // dồn trống cuối câu điệp khúc
      if(endPh && sec==='C'){ if(S.tom) [12,13,14,15].forEach((k,i)=>ev.drum.push(['tom', T(t0,k), 220-i*30])); else [14,15].forEach(k=>ev.drum.push(['snare', T(t0,k), 0.7])); }
    } else {
      // đoạn lắng: chỉ vỗ tay nhẹ, ô cuối dồn trống tăng dần rồi bùng vào điệp khúc
      if(pos<3){ [4,12].forEach(k=>ev.drum.push([S.clap ? 'clap' : 'snare', T(t0,k), 0.5])); }
      else for(let k=0;k<16;k++) if(k<8 ? k%2===0 : true) ev.drum.push(['snare', T(t0,k), 0.25+0.75*k/15]);
    }
    if(b===0) ev.drum.push(['crash', t0]); else if(pos===0 && sec==='C' && plan[Math.floor(b/4)-1]!=='C') ev.drum.push(['crash', t0]);
    /* ---- bass ---- */
    const bp = sec==='D' ? (pos<3 ? [[0,16]] : []) :
      S.bass==='house' ? [[2,2],[6,2],[10,2],[14,2]] :
      S.bass==='disco' ? [[0,2,0],[2,2,12],[4,2,0],[6,2,12],[8,2,0],[10,2,12],[12,2,0],[14,2,12]] :
      S.bass==='pop' ? [[0,3],[3,3],[6,2],[8,3],[11,3],[14,2]] : [[0,10],[10,6]];
    bp.forEach(([k, ln, oct])=>ev.bass.push([T(t0,k), hz(root+(oct||0)), ln*six*0.85]));
    /* ---- hợp âm giật + nền ---- */
    const st = sec==='D' ? [] : S.drums==='four' ? [2,6,10,14] : S.drums==='pop' ? [0,3,6,10] : [0];
    const sl = S.drums==='half' ? bar*0.9 : six*(S.drums==='four' ? 1.6 : 2.2);
    st.forEach(k=>ch.concat([ch[0]+12]).forEach(m=>ev.back.push([S.stab, T(t0,k), hz(m-12), sl, sec==='C' ? 1 : 0.75])));
    if(sec!=='V' || S.drums==='half') ev.back.push(['pad', t0, ch.map(m=>hz(m-12)), bar, sec==='D' ? 1.3 : 0.8]);
    /* ---- giai điệu ---- */
    const want=mid+ARCH[sec][pos], cts=notes.map((m,i)=>[m,i]).filter(([m])=>isCT(m, ch));
    const sc=c=>Math.abs(c[1]-want)+(last==null ? 0 : Math.max(0, Math.abs(c[0]-last)-5)*0.6);
    const anchor=cts.reduce((a,c)=>sc(c)<sc(a)?c:a)[1], M=mot[sec];
    const lv=sec==='C' ? 1 : sec==='D' ? 0.7 : 0.8;
    if(endPh){   // ô cuối câu: hai nốt rồi ngân
      const m=notes[anchor]; ev.lead.push([T(t0,0), hz(m), six*3, lv]); ev.lead.push([T(t0,4), hz(m), six*10, lv]); last=m; continue; }
    if(sec==='D'){ const m=notes[anchor]; ev.lead.push([T(t0,0), hz(m), six*7, lv]); ev.lead.push([T(t0,8), hz(notes[Math.min(notes.length-1, anchor+1)]), six*7, lv]); last=m; continue; }
    const steps = pos===2 ? M.sh.map(x=>-x) : M.sh;   // ô 3 đảo chiều (biến tấu)
    M.rh.forEach(([k, ln], i)=>{ let m=notes[Math.max(0, Math.min(notes.length-1, anchor+steps[i%steps.length]))];
      if(k===0 && !isCT(m, ch)) m=notes[anchor];
      ev.lead.push([T(t0,k), hz(m), ln*six*0.9, lv]); last=m; });
  }
  return {ev, total:bars*bar, beat, bars};
}

// nốt lặp lại (cùng nhạc cụ, cao độ, độ dài) chỉ dựng một lần rồi chép vào – nhạc nhảy lặp rất nhiều nên nhanh hơn nhiều lần
function noteCache(){
  const C=new Map();
  return (d, at, fn, f, ln, v)=>{
    const key=fn.name+'|'+(Array.isArray(f) ? f.map(x=>x.toFixed(1)).join(',') : f.toFixed(2))+'|'+ln.toFixed(3);
    let b=C.get(key);
    if(!b){ const tmp=new Float32Array(Math.round((ln+3)*SR)); fn(tmp, 0, f, ln, 1); let e=tmp.length; while(e>0 && Math.abs(tmp[e-1])<1e-5) e--; b=tmp.slice(0, e); C.set(key, b); }
    const s0=Math.max(0, Math.round(at*SR)), m=Math.min(b.length, d.length-s0); for(let i=0;i<m;i++) d[s0+i]+=b[i]*v;
  };
}
function renderDance(style, v, level){
  const S=DANCE[style] || DANCE.bouncy, song=composeDance(style, v), n=Math.round(song.total*SR), r=rng(v*53+11), N=noteCache();
  const dry=new Float32Array(n), wet=new Float32Array(n), back=new Float32Array(n);
  for(const e of song.ev.drum){ const [k, t, g=1]=e;
    if(k==='kick') INSTR.kick(dry, t, 0.62);
    else if(k==='hat') INSTR.hat(dry, t, 0.1*g, r);
    else if(k==='ohat') DINSTR.ohat(dry, t, 0.1*g, r);
    else if(k==='clap') DINSTR.clap(dry, t, 0.2*g, r);
    else if(k==='snare') DINSTR.snare(dry, t, 0.22*g, r);
    else if(k==='shaker') INSTR.shaker(dry, t, 0.1*g, r);
    else if(k==='sleigh') DINSTR.sleigh(dry, t, 0.22*g, r);
    else if(k==='tom') DINSTR.tom(dry, t, e[2], 0.32);
    else if(k==='crash'){ let p=0; add(wet, t, 1.4, x=>{ const q=r()*2-1, h=q-p; p=q; return 0.07*h*Math.exp(-x*2.6); }); }
  }
  for(const [t, f, ln] of song.ev.bass) N(dry, t, DINSTR.synbass, f, ln, 0.3);
  for(const [t, f, ln, g] of song.ev.lead){ N(wet, t, INSTR[S.lead], f, ln, 0.3*g); if(g>=1) N(wet, t, INSTR.bell, f*2, 0, 0.06); }
  const BV={pad:0.05, saw:0.05, epiano:0.07, piano:0.06, pluck:0.06};
  for(const e of song.ev.back){ const [k, t, f, ln, g]=e, fn=k==='pad' ? INSTR.pad : (DINSTR[k] || INSTR[k]); if(fn) N(back, t, fn, f, ln, BV[k]*g); }
  lowpass(back, 5000);   // GC3c: hợp âm răng cưa bớt chói
  // nén theo trống cái: nền nhỏ đi ngay phách rồi phồng lên
  if(S.pump){ const B=song.beat*SR; for(let i=0;i<n;i++){ const ph=(i%B)/B; back[i]*=0.3+0.7*Math.min(1, ph/0.45); } }
  if(S.waves){ let p=0; for(let i=0;i<n;i++){ const q=r()*2-1; p=p*0.995+q*0.005; back[i]+=p*0.35*(0.5+0.5*Math.sin(TWO_PI*i/SR/7)); } }
  if(S.birds){ for(let b=0;b<song.bars;b++) if(r()<0.3) INSTR.chirp(back, (b+r())*song.beat*4, 1800+r()*1600, 0.05); }
  for(let i=0;i<n;i++) wet[i]+=back[i];
  reverb(wet, S.bpm<100 ? 0.28 : 0.18);
  for(let i=0;i<n;i++) dry[i]+=wet[i];
  // to và chắc: chuẩn hoá theo độ to trung bình rồi nén mềm đỉnh (tanh) cho khỏi rè
  let ss=0; for(let i=0;i<n;i++) ss+=dry[i]*dry[i];
  const lv=level||0.32, g=lv*0.55/Math.max(1e-6, Math.sqrt(ss/n));
  for(let i=0;i<n;i++) dry[i]=Math.tanh(dry[i]*g*1.2)/1.2;
  const f=64; for(let i=0;i<f;i++){ dry[i]*=i/f; dry[n-1-i]*=i/f; }   // chỉ vuốt rất ngắn: lặp liền không mất phách
  return {buf:wav(dry), bpm:S.bpm, bars:song.bars};
}

function wav(d){
  const n=d.length, buf=new ArrayBuffer(44+n*2), v=new DataView(buf), w=(o,s)=>{ for(let i=0;i<s.length;i++) v.setUint8(o+i, s.charCodeAt(i)); };
  w(0,'RIFF'); v.setUint32(4,36+n*2,true); w(8,'WAVE'); w(12,'fmt '); v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,1,true);
  v.setUint32(24,SR,true); v.setUint32(28,SR*2,true); v.setUint16(32,2,true); v.setUint16(34,16,true); w(36,'data'); v.setUint32(40,n*2,true);
  for(let i=0;i<n;i++) v.setInt16(44+i*2, Math.max(-1, Math.min(1, d[i]))*32767, true);
  return buf;
}

if(typeof self!=='undefined' && typeof self.postMessage==='function' && typeof window==='undefined'){
  self.onmessage = e => { const m=e.data||{};
    if(m.type==='song'){ try{ const t0=Date.now(); if(m.fmt==='pcm'){ const pcm=render(m.theme, m.v|0, m.level, true); self.postMessage({id:m.id, pcm, sr:SR, ms:Date.now()-t0}, [pcm.buffer]); return; }   // GC3a: nhạc nền qua Web Audio
      const buf=render(m.theme, m.v|0, m.level); self.postMessage({id:m.id, buf, ms:Date.now()-t0}, [buf]); }
      catch(err){ self.postMessage({id:m.id, error:String(err && err.message || err)}); } }
    else if(m.type==='chant'){ try{ const pcm=renderChant(m.kind, m.bpm, m.bars, m.level); self.postMessage({id:m.id, pcm, sr:SR}, [pcm.buffer]); } catch(err){ self.postMessage({id:m.id, error:String(err && err.message || err)}); } }
    else if(m.type==='dance'){ try{ const t0=Date.now(), o=renderDance(m.style, m.v|0, m.level); self.postMessage({id:m.id, buf:o.buf, bpm:o.bpm, bars:o.bars, ms:Date.now()-t0}, [o.buf]); }
      catch(err){ self.postMessage({id:m.id, error:String(err && err.message || err)}); } }
    else if(m.type==='themes') self.postMessage({id:m.id, themes:Object.keys(SONGS), dance:Object.keys(DANCE)});
  };
}
