'use strict';
/* =========================================================
   💃 SÀN NHẢY – 3 kiểu chơi, không tính lượt:
   👀 Bắt chước: bạn nhảy làm mẫu một chuỗi động tác, bé bấm lại đúng thứ tự (đúng thì chuỗi dài thêm)
   🎵 Theo nhạc: mỗi nhịp hiện một động tác, bé bấm kịp thì bạn nhảy theo (bỏ lỡ không bị trừ)
   🎉 Tự do: nhạc vui, bé bấm gì bạn nhảy nấy
   Nhạc lấy từ thư viện bài hát của app (thêm trống cho có nhịp). Chạm vào bạn nhảy để đổi bạn khác.
   ========================================================= */
const DMOVES = [
  {id:'clap', ic:'👏', vi:'Vỗ tay', en:'Clap'}, {id:'jump', ic:'⬆️', vi:'Nhảy lên', en:'Jump'}, {id:'spin', ic:'🔄', vi:'Xoay vòng', en:'Spin'},
  {id:'up', ic:'🙌', vi:'Giơ tay', en:'Hands up'}, {id:'left', ic:'⬅️', vi:'Sang trái', en:'Left'}, {id:'right', ic:'➡️', vi:'Sang phải', en:'Right'},
  {id:'squat', ic:'⬇️', vi:'Ngồi xuống', en:'Squat'}
];
const DANCERS = ['🐻','🐰','🐼','🦊','🐧','🦄','🐸','🤖','🐱','🐨','🐯','🐵','🐥','🦁','👧','👦'];
const DMODES = [{id:'copy', ic:'👀', vi:'Bắt chước', en:'Copy me'}, {id:'beat', ic:'🎵', vi:'Theo nhạc', en:'To the beat'}, {id:'free', ic:'🎉', vi:'Tự do', en:'Free dance'}, {id:'says', ic:'🐻', vi:'Gấu bảo', en:'Bear says'}];
function danceSongs(){ return typeof SONG_LIB==='undefined' ? [] : SONG_LIB.filter(s=>s.cat!=='sleep' && s.n).sort((a,b)=>(b.drums?1:0)-(a.drums?1:0)); }
function moveSound(id){
  switch(id){
    case 'clap': noise(0.05,'highpass',2500,0.22); noise(0.05,'highpass',2500,0.18,0.13); break;
    case 'jump': slide(300,750,0.18,'sine',0,0.16); break;
    case 'spin': noise(0.35,'bandpass',900,0.12,0,false,0.8); break;
    case 'up': [523,659,784].forEach((f,i)=>tone(f,0.1,'triangle',i*0.06,0.1)); break;
    case 'left': tone(440,0.12,'triangle',0,0.12); break;
    case 'right': tone(587,0.12,'triangle',0,0.12); break;
    default: slide(600,250,0.2,'sine',0,0.14);
  }
}
function startDance(stage){
  const lv=Mini.lv(), moves=DMOVES.slice(0, lv===0 ? 4 : lv<=2 ? 6 : 7), songs=danceSongs();
  let mode=Mini.get('danceMode','copy'), di=Mini.get('dancer', 0) % DANCERS.length, si=Mini.get('danceSong', 0) % Math.max(1, songs.length);
  let timers=[], off=[], stars=0, s0=0;
  const alive=()=>session===s0 && stage.isConnected;
  const stopAllDance=()=>{ timers.forEach(t=>{ clearTimeout(t); clearInterval(t); }); timers=[]; try{ Player.stop(); }catch(e){} };
  const clean=()=>{ stopAllDance(); off.forEach(f=>f()); off=[]; };
  const T=(fn, ms)=>{ const t=setTimeout(()=>{ if(alive()) fn(); }, ms); timers.push(t); return t; };

  function build(){
    clean(); session++; s0=session; stopSpeech(); stage.innerHTML=''; stars=0;
    const root=el('div','mg mg-dance'), bar=el('div','msize dc-modes'), wrap=el('div','mg-wrap'), board=el('div','mg-board dc-stage p'+(di%4)), pad=el('div','dc-pad');
    DMODES.forEach(m=>{ const b=el('button','msz'+(m.id===mode?' on':''), `${m.ic} <b>${tr(m.vi, m.en)}</b>`); b.dataset.m=m.id;
      b.onclick=()=>{ if(m.id===mode) return; sfx.tap(); mode=m.id; Mini.set('danceMode', mode); build(); }; bar.appendChild(b); });
    root.append(bar, wrap, pad); wrap.appendChild(board); stage.appendChild(root);
    off.push(Mini.fit(wrap, board, 16/10, {tall:Mini.TALL}));
    for(let i=0;i<3;i++){ const l=el('div','dc-light l'+i); l.style.animationDelay=(-i*1.3)+'s'; board.appendChild(l); }
    board.appendChild(el('div','dc-floor'));
    const dancer=Mini.put(el('div','dc-dancer', DANCERS[di]), 50, 58, 25), friends=[Mini.put(el('div','dc-dancer mini', DANCERS[(di+5)%DANCERS.length]), 18, 72, 14), Mini.put(el('div','dc-dancer mini', DANCERS[(di+9)%DANCERS.length]), 82, 72, 14)];
    const info=el('div','dc-info'), cue=el('div','dc-cue'), song=el('div','dc-song');
    board.append(...friends, dancer, info, cue);
    Mini.tallLay(board, [dancer, ...friends], [[50,62,48],[17,90,27],[83,90,27]]);   // DT2: máy dọc, ba bạn to hơn
    dancer.onclick=()=>{ di=(di+1)%DANCERS.length; Mini.set('dancer', di); dancer.textContent=DANCERS[di]; burstAt(dancer, 10, ['✨','🌟']); sfx.boing(); };
    const btns=moves.map(m=>{ const b=el('button','dc-move', `<span>${m.ic}</span><small>${tr(m.vi, m.en)}</small>`); b.dataset.id=m.id; pad.appendChild(b); return b; });
    const doMove=(id, who=[dancer, ...friends])=>{ moveSound(id); who.forEach((d,i)=>{ const go=()=>{ d.classList.remove(...DMOVES.map(m=>'mv-'+m.id)); void d.offsetWidth; d.classList.add('mv-'+id); };
        i ? T(go, 120*i) : go(); });
      board.classList.remove('flash'); void board.offsetWidth; board.classList.add('flash');
      const p=el('div','dc-pop', DMOVES.find(m=>m.id===id).ic); dancer.appendChild(p); setTimeout(()=>p.remove(), 700); };
    const lit=(id, on)=>btns.forEach(b=>b.classList.toggle('lit', on && b.dataset.id===id));
    const star=()=>{ stars++; };   // LINT (sao phương án B): đếm ngầm, không hiện
    const songBar=()=>{ if(!songs.length) return; const p=el('button','dc-sb','◀'), n=el('button','dc-sb','▶'), t=el('span','dc-st');
      const show=()=>{ const s=songs[si]; t.textContent=`${s.ic||'🎵'} ${tr(s.vi, s.en)}`; };
      p.onclick=()=>{ si=(si-1+songs.length)%songs.length; Mini.set('danceSong', si); show(); sfx.tap(); playSong(); };
      n.onclick=()=>{ si=(si+1)%songs.length; Mini.set('danceSong', si); show(); sfx.tap(); playSong(); };
      song.append(p, t, n); show(); showSong=show; board.appendChild(song); };
    let onBeat=null, showSong=()=>{};
    const playSong=()=>{ if(!songs.length) return; const s=Object.assign({}, songs[si], {drums:true});
      Player.play(s, ()=>{ if(!alive()) return; friends.forEach(f=>f.classList.toggle('bob')); }, ()=>{ if(!alive()) return; si=(si+1)%songs.length; Mini.set('danceSong', si); showSong(); playSong(); });
      if(onBeat) onBeat(s); };

    /* 👀 bắt chước */
    if(mode==='copy'){
      let len = Mini.get('danceLen', 0) ? Math.max(2, Math.min(6, Mini.get('danceLen', 0)-1)) : lv===0 ? 2 : 3, seq=[], pos=0, busy=true;
      info.textContent='';
      const newSeq=()=>{ seq=[]; for(let i=0;i<len;i++){ let m; do{ m=pick(moves).id; } while(seq.length && m===seq[seq.length-1]); seq.push(m); } };
      const demo=()=>{ busy=true; pos=0; btns.forEach(b=>b.disabled=true); cue.textContent='👀'; cue.className='dc-cue on';
        say(tr('Bé xem bạn nhảy nhé!','Watch me dance!')).then(()=>{ if(!alive()) return;
          seq.forEach((id,i)=>T(()=>{ doMove(id, [dancer]); lit(id, true); cue.textContent=DMOVES.find(m=>m.id===id).ic; T(()=>lit(id, false), 600); }, 300+i*900));
          T(()=>{ busy=false; btns.forEach(b=>b.disabled=false); cue.textContent='👉'; say(tr('Đến lượt bé!','Your turn!')); }, 300+seq.length*900); }); };
      btns.forEach(b=>b.onclick=()=>{ if(busy) return; const id=b.dataset.id; doMove(id); lit(id, true); T(()=>lit(id,false), 250);
        if(id===seq[pos]){ pos++; cue.textContent='✔️'.repeat(pos);
          if(pos===seq.length){ busy=true; Mini.set('danceLen', len); star(); sfx.good(); confetti(); say(praise()); if(len<6) len++; newSeq(); T(demo, 1800); } }
        else { busy=true; sfx.tap(); say(tr('Mình xem lại lần nữa nhé!','Let\'s watch it once more!')); T(demo, 1600); } });
      stage.__dance={mode, seq:()=>seq, busy:()=>busy, stars:()=>stars};
      newSeq(); T(demo, 500);
    }

    /* 🎵 theo nhạc */
    if(mode==='beat'){
      songBar(); info.textContent='';
      let want=null, last=null, hitOk=false, cueIv=null;
      onBeat=s=>{ clearInterval(cueIv);
        const spb=60/s.bpm, meter=s.meter||4, minS = lv===0 ? 2.4 : 1.7; let k=meter; while(k*spb<minS) k+=meter;
        const every=k*spb*1000;
        const next=()=>{ if(!alive()) return; if(want && !hitOk) cue.classList.add('miss');
          let m; do{ m=pick(moves).id; } while(m===last && moves.length>1); last=want=m; hitOk=false;
          cue.className='dc-cue on'; cue.style.setProperty('--t', every+'ms'); void cue.offsetWidth; cue.classList.add('run'); cue.textContent=DMOVES.find(x=>x.id===m).ic;
          lit(m, true); };
        T(next, 900); cueIv=setInterval(next, every); timers.push(cueIv); };
      btns.forEach(b=>b.onclick=()=>{ const id=b.dataset.id; doMove(id); if(want && id===want && !hitOk){ hitOk=true; star(); lit(id,false); cue.classList.add('ok'); burstAt(dancer, 6, ['⭐','✨']); } });
      stage.__dance={mode, want:()=>hitOk ? null : want, stars:()=>stars};
      say(tr('Nghe nhạc, bấm đúng động tác nhé!','Tap the move on the beat!')).then(()=>{ if(alive()) playSong(); });
    }

    /* 🐻 Gấu bảo (bản 289, NT3): có "Gấu bảo" thì làm, không có thì chờ. Không trừ gì; lời CHỜ DUYỆT */
    if(mode==='says'){
      let n=0, cur=null, tok=0, goes=0; info.textContent='';
      const mv=id=>DMOVES.find(m=>m.id===id), low=s=>s[0].toLowerCase()+s.slice(1);
      const speak=()=>{ const my=tok, m=mv(cur.id); cue.className='dc-cue on'; cue.textContent='👂';
        afterSay(cur.wait ? tr(m.vi+'!', m.en+'!') : tr('Gấu bảo: '+low(m.vi)+'!', 'Bear says: '+low(m.en)+'!'), ()=>{ if(!alive() || my!==tok) return;
          if(cur.wait) T(()=>{ if(my!==tok) return; tok++; star(); cue.textContent='👍'; say(tr('Con nghe kỹ lắm!','Great listening!')); T(next, 1800); }, 2500);
          else T(()=>{ if(my===tok) speak(); }, 5000); }); };
      const next=()=>{ tok++; n++; const wait=n>3 && (goes>=4 || (goes>0 && Math.random()<.45)); goes=wait ? 0 : goes+1; let m; do m=pick(moves).id; while(cur && m===cur.id); cur={id:m, wait, n}; speak(); };
      btns.forEach(b=>b.onclick=()=>{ if(!cur || cur.done) return; const id=b.dataset.id;
        if(cur.wait){ tok++; cur.done=true; sfx.tap(); cue.textContent='✋'; say(tr('Gấu chưa bảo mà, mình chờ nhé!','Bear didn\'t say! Let\'s wait.')); T(next, 2400); }
        else if(id===cur.id){ tok++; cur.done=true; star(); doMove(id); cue.classList.add('ok'); cue.textContent=mv(id).ic; T(next, 1500); }
        else { tok++; sfx.tap(); T(speak, 300); } });
      stage.__dance={mode, cur:()=>cur, stars:()=>stars};
      afterSay(tr('Có “Gấu bảo” thì con làm. Không có thì con chờ nhé!','Do it only when you hear “Bear says”!'), ()=>{ if(alive()) next(); });
    }

    /* 🎉 tự do */
    if(mode==='free'){
      songBar(); info.textContent='';
      let n=0;
      btns.forEach(b=>b.onclick=()=>{ doMove(b.dataset.id); n++; board.className=board.className.replace(/\bp\d\b/, 'p'+(n%4)); if(n%8===0){ burstAt(dancer, 12, ['🎵','🎶','✨']); } });
      stage.__dance={mode};
      say(tr('Bé bấm động tác, các bạn nhảy theo nhé!','Tap moves and we\'ll dance!')).then(()=>{ if(alive()) playSong(); });
    }
  }
  requestAnimationFrame(build);
  return clean;
}
GAMES.dance = {ic:'💃', vi:'Sàn nhảy', en:'Dance party', bg:'#b49ac9', start:startDance, mascot:false, bgm:false};
