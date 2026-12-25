'use strict';
/* =========================================================
   11. NHẠC CỤ: đàn, trống, đàn con vật, bé đàn theo bài hát
   ========================================================= */
const NOTES = [
  {f:261.63, vi:'Đô', en:'C', c:'#ff4d4d', ic:'🍎'},{f:293.66, vi:'Rê', en:'D', c:'#ff9f1c', ic:'🍊'},
  {f:329.63, vi:'Mi', en:'E', c:'#ffd60a', ic:'🍋'},{f:349.23, vi:'Fa', en:'F', c:'#34c759', ic:'🍏'},
  {f:392.00, vi:'Son', en:'G', c:'#5ac8fa', ic:'💧'},{f:440.00, vi:'La', en:'A', c:'#3478f6', ic:'💙'},
  {f:493.88, vi:'Si', en:'B', c:'#af52de', ic:'🍇'},{f:523.25, vi:'Đố', en:'C', c:'#ff6fb5', ic:'🌸'}
];
/* bản 378: bài cho bé đàn. Nốt lấy từ SONG_LIB (js/songs*.js) theo tên tiếng Anh; [tên, dời mấy nửa cung].
   Chỉ nhận bài nằm trọn trong 8 phím trắng Đô–Đố (test piano-songs kiểm). Bài có n riêng là bài phải chỉnh nốt cho vừa đàn. */
const PIANO_KEYS = [60,62,64,65,67,69,71,72];
const PIANO_PICK = [
  ['Twinkle Twinkle Little Star'], ['Mary Had a Little Lamb'],
  ['Jingle Bells', 0, {vi:'Chuông leng keng', n:'E E E:2 E E E:2 E G C:1.5 D:.5 E:4 F F F:1.5 F:.5 F E E E:.5 E:.5 E D D E D:2 G:2 E E E:2 E E E:2 E G C:1.5 D:.5 E:4 F F F:1.5 F:.5 F E E E:.5 E:.5 G G F D C:4'}],
  ['Ode to Joy (Beethoven)', 0, {vi:'Bài ca vui', en:'Ode to Joy', n:'E E F G G F E D C C D E E:1.5 D:.5 D:2 E E F G G F E D C C D E D:1.5 C:.5 C:2 D D E C D E:.5 F:.5 E C D E:.5 F:.5 E D C D G:2 E E F G G F E D C C D E D:1.5 C:.5 C:2'}],
  ['Frère Jacques', 0, {n:'C D E C C D E C E F G:2 E F G:2 G:.5 A:.5 G:.5 F:.5 E C G:.5 A:.5 G:.5 F:.5 E C C G C:2 C G C:2'}],
  ['Row, Row, Row Your Boat'], ['London Bridge'], ['Old MacDonald', 5], ['Hot Cross Buns'], ['Baa Baa Black Sheep'],
  ['All My Little Ducklings'], ['Cuckoo Calls from the Wood'], ['Three Blind Mice'], ['This Old Man'], ['Lightly Row'], ['Rain, Rain, Go Away'],
  ['Bac kim thang (southern chant)'], ['The rice drum (northern folk song)'], ['The flying stork (northern folk song)'], ['The green tree (southern folk song)'], ['Bom and his palm fan'], ['Northern lullaby (A oi)'],
  ['Joy to the World'], ['Jolly Old Saint Nicholas'], ['Oh! Susanna'], ['When the Saints Go Marching In'], ['Michael, Row the Boat Ashore'], ['Amazing Grace'],
  ['Au Clair de la Lune', 5], ["Brahms' Lullaby"], ['Largo, New World Symphony (Dvořák)'], ['Can-can']
];
/* → [{id, ic, vi, en, bpm, len (phách), notes:[{k: phím 0–7, t, d}]}] */
function pianoSongs(){
  const short=x=>x.replace(/ \(.*\)$/, '');
  return PIANO_PICK.map(([en, up=0, own={}])=>{
    const L=SONG_LIB.find(s=>s.en===en); if(!L) return null;
    let t=0; const notes=[];
    parseMel(own.n||L.n).forEach(x=>{ if(x.m!=null) notes.push({k:PIANO_KEYS.indexOf(x.m+up), t, d:x.d}); t+=x.d; });
    const rest=t%L.meter;   // lặp lại thì vào đúng đầu ô nhịp
    return {id:en, ic:L.ic, vi:short(own.vi||L.vi), en:short(own.en||L.en), bpm:L.bpm, len:t+(rest>1e-6 ? L.meter-rest : 0), notes};
  }).filter(Boolean);
}
/* nghe mẫu: lặp cho đủ khoảng 45 giây, nhiều nhất 4 lượt */
const pianoReps = s => Math.max(1, Math.min(4, Math.ceil(45/(s.len*60/s.bpm))));
function pluck(f, when=0, vol=0.28){
  if(!actx) return;
  const t=actx.currentTime+when;
  [[1,'triangle',vol],[2,'sine',vol*0.35],[3,'sine',vol*0.12]].forEach(([m,type,v])=>{
    const o=actx.createOscillator(), g=actx.createGain(); o.type=type; o.frequency.value=f*m;
    g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(v,t+0.01); g.gain.exponentialRampToValueAtTime(0.0001,t+1.3/m);
    o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t+1.4);
  });
}
function floatNote(node){
  const r=node.getBoundingClientRect(), n=el('div','fnote',pick(['🎵','🎶','🎵','⭐']));
  n.style.left=(r.left+r.width/2-17)+'px'; n.style.top=(r.top+r.height*0.35)+'px';
  $('#fx').appendChild(n); setTimeout(()=>n.remove(), 1300);
}
function pianoView(area){
  const list=el('div','psongs'), ctr=el('div','songs'), keys=el('div','keys'), L=pianoSongs();
  const play=el('button','pbtn pplay'), learn=el('button','pbtn plearn','👆 '+tr('Bé đàn theo','Play along')), prog=el('div','pprog'), fill=el('span');
  /* bản 387: 32 bài không nằm một hàng vuốt ngang nữa. Nút 🎵 hiện bài đang chọn; chạm thì mở bảng bài xếp nhiều cột, cuộn dọc, ngay trong khu chơi (không popup) */
  const pick=el('button','pbtn ppick'); pick.setAttribute('aria-label', tr('Chọn bài','Pick a song'));
  const openPick=on=>{ area.classList.toggle('ppicking', on); pick.classList.toggle('on', on); if(on){ const c=chips[L.indexOf(cur)]; if(c) c.scrollIntoView({block:'center'}); } };
  pick.onclick=()=>{ sfx.tap(); const on=!area.classList.contains('ppicking'); if(on) stopSong(); openPick(on); };
  prog.appendChild(fill); ctr.append(pick, play, learn, prog); area.append(ctr, list, keys);
  let cur=L.find(s=>s.id===store.get('pianoSong', ''))||L[0], follow=null, timer=null, playing=false;
  const setProg=x=>{ fill.style.width=Math.round(x*100)+'%'; };
  const mark=()=>{ play.textContent = playing ? '⏹ '+tr('Dừng','Stop') : '▶ '+tr('Nghe mẫu','Listen'); play.classList.toggle('on', playing); learn.classList.toggle('on', !!follow);
    chips.forEach((c,i)=>c.classList.toggle('on', L[i]===cur)); pick.innerHTML=`<span class="psic">${cur.ic}</span><b>${tr(cur.vi,cur.en)}</b><i>▾ ${L.length} ${tr('bài','songs')}</i>`; };
  const stopSong=()=>{ clearTimeout(timer); timer=null; playing=false; follow=null; keyEls.forEach(k=>k.classList.remove('next')); setProg(0); mark(); };
  const keyEls=NOTES.map((nt,i)=>{
    const k=el('button','key',`<span class="kic">${nt.ic}</span>${tr(nt.vi,nt.en)}`); k.style.background=nt.c;
    k.addEventListener('pointerdown', e=>{ e.preventDefault(); press(i, true); });
    keys.appendChild(k); return k;
  });
  function press(i, byKid){
    const k=keyEls[i]; pluck(NOTES[i].f); floatNote(k);
    k.classList.add('down'); setTimeout(()=>k.classList.remove('down'), 160);
    if(byKid && follow && i===cur.notes[follow.pos].k){
      follow.pos++; keyEls.forEach(x=>x.classList.remove('next')); setProg(follow.pos/cur.notes.length);
      if(follow.pos>=cur.notes.length){ const nm=tr(cur.vi,cur.en); stopSong(); addStar(); sfx.win(); say(tr(`${praise()} Bé đàn xong bài ${nm} rồi!`, `${praise()} You played ${nm}!`)); }
      else keyEls[cur.notes[follow.pos].k].classList.add('next');
    }
  }
  /* một hẹn giờ duy nhất, tính theo mốc giờ thật nên bài dài không bị trôi nhịp */
  function startPlay(){
    stopSong(); playing=true; mark(); say(tr('Bài '+cur.vi, cur.en));
    const s=cur, ms=60000/s.bpm, N=s.notes.length, total=N*pianoReps(s), t0=performance.now()+1400; let j=0;
    const at=n=>t0+(Math.floor(n/N)*s.len+s.notes[n%N].t)*ms;
    const step=()=>{ if(j>=total){ stopSong(); return; }
      press(s.notes[j%N].k, false); j++; setProg(j/total);
      timer=setTimeout(step, Math.max(0, (j<total ? at(j) : at(j-1)+s.notes[N-1].d*ms)-performance.now())); };
    timer=setTimeout(step, 1400);
  }
  function startFollow(){ stopSong(); follow={pos:0}; mark(); keyEls[cur.notes[0].k].classList.add('next'); say(tr('Bé bấm vào phím đang nhún nhảy nhé!','Tap the key that is jumping!')); }
  const chips=L.map(s=>{
    const b=el('button','pbtn psong',`<span class="psic">${s.ic}</span>${tr(s.vi,s.en)}`);
    b.onclick=()=>{ const f=!!follow; openPick(false); cur=s; store.set('pianoSong', s.id); if(f) startFollow(); else startPlay(); };
    list.appendChild(b); return b;
  });
  play.onclick=()=>{ if(playing) stopSong(); else startPlay(); };
  learn.onclick=()=>{ if(follow) stopSong(); else startFollow(); };
  mark();
  later(()=>say(tr('Bé chạm vào phím đàn nhé!','Tap the keys to play music!')), 300);
  return ()=>{ area.classList.remove('ppicking'); stopSong(); };
}
/* ---- trống tổng hợp ---- */
const DRUMS = [
  {ic:'🥁', vi:'Trống to', en:'Big drum', c:'#ef5350', play(){ slide(160,45,0.35,'sine',0,0.9,true); }},
  {ic:'🛎️', vi:'Trống nhỏ', en:'Snare', c:'#ffa726', play(){ noise(0.18,'highpass',1500,0.5,0,true); tone(190,0.1,'triangle',0,0.3,true); }},
  {ic:'👏', vi:'Vỗ tay', en:'Clap', c:'#ffca28', play(){ [0,0.012,0.024].forEach(w=>noise(0.1,'bandpass',1200,0.6,w,true,1.5)); }},
  {ic:'🔔', vi:'Chuông', en:'Bell', c:'#66bb6a', play(){ tone(1046,1.2,'sine',0,0.25,true); tone(2637,0.8,'sine',0,0.08,true); }},
  {ic:'✨', vi:'Chũm choẹ', en:'Cymbal', c:'#42a5f5', play(){ noise(0.9,'highpass',6000,0.35,0,true); }},
  {ic:'🎺', vi:'Kèn', en:'Horn', c:'#ab47bc', play(){ [[392,0.35,0],[523,0.45,0.18]].forEach(([f,d,w])=>{ tone(f,d,'triangle',w,0.2,true); tone(f*2,d,'sine',w,0.07,true); }); }}
];
function drumView(area){
  const pads=el('div','pads'), ctr=el('div','songs');
  area.append(pads, ctr);
  DRUMS.forEach(d=>{
    const p=el('button','pad',`<span class="pic">${d.ic}</span>${tr(d.vi,d.en)}`); p.style.background=d.c;
    p.addEventListener('pointerdown', e=>{ e.preventDefault(); d.play(); p.classList.add('down'); setTimeout(()=>p.classList.remove('down'),150);
      const r=el('span','ring'); p.appendChild(r); setTimeout(()=>r.remove(),520); floatNote(p); });
    pads.appendChild(p);
  });
  let beat=null, step=0;
  const bb=el('button','pbtn','🎶 '+tr('Bật nhịp','Beat on'));
  bb.onclick=()=>{
    if(beat){ clearInterval(beat); beat=null; bb.classList.remove('on'); bb.textContent='🎶 '+tr('Bật nhịp','Beat on'); return; }
    bb.classList.add('on'); bb.textContent='⏹ '+tr('Tắt nhịp','Beat off'); step=0;
    beat=setInterval(()=>{ const s=step++%8; if(s%4===0) DRUMS[0].play(); if(s%4===2) DRUMS[1].play(); noise(0.04,'highpass',8000,0.12,0,true); }, 260);
  };
  ctr.appendChild(bb);
  later(()=>say(tr('Bé gõ trống nào! Tùng tùng!','Let\'s play the drums! Boom boom!')), 300);
  return ()=>{ if(beat) clearInterval(beat); };
}
function animalKeysView(area){
  area.classList.add('scroll');
  const g=el('div','grid pics');
  ANIMALS.filter(a=>a[2]).forEach((a,i)=>{
    const b=el('button','cell',`<span class="pe">${pic(a[0])}</span><span class="pn">${snd(a)}</span>`);
    b.onclick=()=>{ pluck(NOTES[i%8].f); animateOnce(b.firstChild,'tapjump'); floatNote(b); say([snd(a)]); };
    g.appendChild(b);
  });
  area.appendChild(g);
}
GAMES.music = {ic:'🎹', vi:'Âm nhạc', en:'Music', bg:'#ff7043', mascot:false, bgm:false,
  start:s=>tabbed(s,[[tr('🎧 Nghe nhạc','🎧 Listen'),listenView],[tr('🎹 Đàn','🎹 Piano'),pianoView],[tr('🥁 Trống','🥁 Drums'),drumView],[tr('🐾 Tiếng kêu','🐾 Animal sounds'),animalKeysView]])};
