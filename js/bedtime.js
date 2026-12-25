'use strict';
/* =========================================================
   🌙 GN1 (bản 329): GIỜ ĐI NGỦ – màn tối, chỉ nghe
   - KeepAwake: giữ iPad không tự khoá trong lúc kể chuyện và nghe nhạc ru (Screen Wake Lock). Máy không có thì bỏ qua êm.
   - BedDark: lớp gần đen phủ cả màn, chỉ còn mặt trăng rất mờ. Giọng kể vẫn chạy, vẫn tự sang trang. Chạm thì tranh hiện lại,
     hết trang kế tiếp thì tối lại. Bố mẹ chọn (bedDark, theo bé): second = từ truyện thứ hai (mặc định) · first = ngay từ đầu · off = không tối.
   - BedLull: hết truyện thì nhạc ru chạy ngay trên màn tối, 20 phút, phút cuối nhỏ dần rồi tắt; không mở trang Âm nhạc sáng.
   ========================================================= */
const KeepAwake = {
  MAX:90*60000, want:false, lock:null, tm:0, busy:false,
  on(){ if(!this.want){ this.want=true; clearTimeout(this.tm); this.tm=setTimeout(()=>this.off(), this.MAX); } this.ask(); },
  async ask(){ if(!this.want || this.lock || this.busy || document.hidden || !navigator.wakeLock) return; this.busy=true;
    try{ const l=await navigator.wakeLock.request('screen'); if(!this.want) l.release().catch(()=>{}); else { this.lock=l; l.addEventListener('release', ()=>{ if(this.lock===l) this.lock=null; }); } }catch(e){} this.busy=false; },
  off(){ this.want=false; clearTimeout(this.tm); const l=this.lock; this.lock=null; if(l) try{ Promise.resolve(l.release()).catch(()=>{}); }catch(e){} }
};
document.addEventListener('visibilitychange', ()=>{ if(!document.hidden) KeepAwake.ask(); });   // máy tự nhả khi app bị ẩn: hiện lại thì xin lại

const BedDark = {
  MODES:['second','first','off'], node:null, want:false, since:0, limit:false, live:false,
  mode(){ const m=store.get('bedDark', 'second'); return this.MODES.includes(m) ? m : 'second'; },
  isDark(){ return !!(this.node && this.node.classList.contains('on')); },
  /* đang kể hay đang nghe nhạc ru: nhắc nghỉ và màn hết giờ không chen vào */
  active(){ return this.live && typeof currentGame!=='undefined' && currentGame==='bedtime'; },
  /* thêm nhạc ru có hẹn giờ ở trang Âm nhạc và màn chúc ngủ ngon của nó */
  quiet(){ return this.active() || KeepAwake.want || !!document.querySelector('.sleepov'); },
  begin(){ if(!this.live) KeepAwake.on(); this.live=true; if(!this.node){ const n=this.node=el('div','beddark','<i class="bdmoon"></i>'); n.setAttribute('aria-hidden','true'); n.addEventListener('click', e=>{ e.stopPropagation(); this.light(); }); document.body.appendChild(n); this._tap=()=>{ this.since=0; }; window.addEventListener('pointerdown', this._tap, true); } },
  dark(){ if(!this.node) return; this.want=true; this.since=0; this.node.classList.add('on'); document.body.classList.add('bednight'); },
  light(){ if(!this.node) return; this.since=0; this.node.classList.remove('on'); document.body.classList.remove('bednight'); if(this.onlight) this.onlight(); },
  /* mỗi lần sang trang: n = số truyện đã kể xong tối nay */
  page(n){ if(this.mode()==='first' || (n>0 && this.mode()==='second')) this.want=true; if(!this.want || this.isDark()) return; if(!this.seen || ++this.since>=2){ this.seen=true; this.dark(); } },
  end(){ this.live=this.want=this.limit=this.seen=false; this.since=0; this.onlight=null; BedLull.stop(); KeepAwake.off(); document.body.classList.remove('bednight'); if(this.node){ this.node.remove(); this.node=null; window.removeEventListener('pointerdown', this._tap, true); } }
};
const BedLull = {
  MIN:20, SHOW:6000, i:0, endAt:0, iv:0, tm:0, box:null,
  songs(){ return SONG_LIB.filter(s=>s.cat==='sleep'); },
  start(root){ this.stop(); BedDark.dark(); root.innerHTML=''; this.i=0; this.endAt=Date.now()+this.MIN*60000;
    const b=this.box=el('div','bedlull'); this.nm=el('div','blname'); this.left=el('div','blleft');
    const pl=this.pl=el('button','btn blbtn','⏸'), nx=el('button','btn blbtn','⏭'); pl.setAttribute('aria-label', tr('Dừng hoặc phát tiếp','Pause or play')); nx.setAttribute('aria-label', tr('Bài khác','Next song'));
    pl.onclick=()=>{ if(Player.timer){ Player.pause(); pl.textContent='▶'; } else { if(Player.pausedAt!=null) Player.resume(); else this.play(); pl.textContent='⏸'; } this.hide(); };
    nx.onclick=()=>{ this.i++; this.play(); this.hide(); };
    const row=el('div','bnrow'); row.append(pl, nx); b.append(el('div','blmoon','🌙'), this.nm, row, this.left); root.appendChild(b);
    BedDark.onlight=()=>this.hide(); this.play(); this.iv=setInterval(()=>this.tick(), 1000); this.tick(); },
  hide(){ clearTimeout(this.tm); this.tm=setTimeout(()=>{ if(this.box) BedDark.dark(); }, this.SHOW); },
  play(){ const L=this.songs(); if(!L.length) return; const s=L[this.i%L.length]; this.nm.textContent=s.ic+' '+tr(s.vi, s.en); this.pl.textContent='⏸'; Player.play(s, null, ()=>{ if(this.box){ this.i++; this.play(); } }); },
  tick(){ const left=this.endAt-Date.now(); if(left<=0) return this.finish(); this.left.textContent=tr(`Nhạc còn khoảng ${Math.ceil(left/60000)} phút`, `About ${Math.ceil(left/60000)} minutes left`);
    if(left<60000 && Player.bus && actx) Player.bus.gain.setTargetAtTime(0.9*Math.max(.05, left/60000), actx.currentTime, 0.5); },
  /* hết giờ: tắt nhạc, nhả khoá màn để iPad tự ngủ; màn vẫn tối */
  finish(){ const b=this.box; this.stop(); if(b){ b.innerHTML=''; b.append(el('div','blmoon','🌙'), el('div','blname', tr('Chúc bé ngủ ngon!','Good night!'))); b.classList.add('end'); } BedDark.dark(); BedDark.onlight=()=>{ clearTimeout(this.tm); this.tm=setTimeout(()=>BedDark.dark(), this.SHOW); }; KeepAwake.off(); },
  stop(){ clearInterval(this.iv); clearTimeout(this.tm); if(this.box) Player.stop(); this.box=null; }
};

/* 🛁👕🦷🚽📖 GN2 (bản 330): dải việc buổi tối ở đầu trang Giờ đi ngủ. Chạm thì có ✓ và đọc tên việc; không chặn gì, không thưởng, tối hôm sau trống lại.
   eveSteps (theo bé): danh sách 3–5 việc theo thứ tự bố mẹ chọn, [] = tắt. eveDone: {d:ngày, l:[việc đã chạm]} */
const EveSteps = {
  ALL:{bath:['🛁','Tắm','Bath'], pj:['👕','Mặc đồ ngủ','Pyjamas on'], teeth:['🦷','Đánh răng','Brush teeth'], wc:['🚽','Đi vệ sinh','Use the toilet'], book:['📖','Nghe truyện','Story time']},
  DEF:['bath','pj','teeth','wc','book'],
  list(){ const v=store.get('eveSteps', null); if(!Array.isArray(v)) return this.DEF.slice(); return v.filter((x,i)=>this.ALL[x] && v.indexOf(x)===i); },
  /* một buổi tối kéo dài tới 6 giờ sáng: sau nửa đêm vẫn là tối hôm trước */
  night(){ const d=window.__eveNow ? new Date(window.__eveNow) : new Date(); d.setHours(d.getHours()-6); return todayKey(d); },
  done(){ const o=store.get('eveDone', null); return o && o.d===this.night() && Array.isArray(o.l) ? o.l : []; },
  toggle(k){ const l=this.done(), on=!l.includes(k); store.set('eveDone', {d:this.night(), l:on ? l.concat(k) : l.filter(x=>x!==k)}); return on; },
  strip(){ const L=this.list(); if(!L.length) return null; const s=el('div','evs');
    L.forEach(k=>{ const [ic,vi,en]=this.ALL[k], b=el('button','evb', `<span>${ic}</span><b>${tr(vi,en)}</b><i>✓</i>`); b.dataset.k=k;
      const set=on=>{ b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }; set(this.done().includes(k)); b.setAttribute('aria-label', tr(vi,en));
      b.onclick=()=>{ sfx.tap(); set(this.toggle(k)); say(tr(vi,en)); }; s.appendChild(b); });
    return s; },
  /* bố mẹ: mỗi việc một nút bật/tắt và một nút đưa lên trước */
  editor(){ const box=el('div','evedit'); box.id='pEveSteps';
    const draw=()=>{ box.innerHTML=''; const L=this.list(), off=!L.length, rest=this.DEF.filter(k=>!L.includes(k));
      L.concat(off ? [] : rest).forEach((k,i)=>{ const [ic,vi,en]=this.ALL[k], on=L.includes(k), r=el('span','evr'), b=el('button','pbtn evt'+(on?' on':''), (on?'✅ ':'')+ic+' '+tr(vi,en)); b.dataset.k=k; b.setAttribute('aria-pressed', on);
        b.disabled=on && L.length<=3; b.onclick=()=>{ sfx.tap(); store.set('eveSteps', on ? L.filter(x=>x!==k) : L.concat(k)); draw(); }; r.appendChild(b);
        if(on && i>0){ const u=el('button','pbtn evu','⬅️'); u.setAttribute('aria-label', tr('Đưa lên trước','Move earlier')); u.onclick=()=>{ sfx.tap(); const n=L.slice(); [n[i-1],n[i]]=[n[i],n[i-1]]; store.set('eveSteps', n); draw(); }; r.appendChild(u); }
        box.appendChild(r); }); };
    draw(); this.redraw=draw; return box; }
};
/* gợi ý giờ đi ngủ theo số giờ ngủ mỗi ngày của AASM: 3–5 tuổi 10–13 giờ (tính cả ngủ trưa), 6–12 tuổi 9–12 giờ, 13–18 tuổi 8–10 giờ.
   Mầm non: trừ khoảng 1 giờ ngủ trưa. Trả về khoảng [sớm nhất, muộn nhất] và giờ gần nhất có trong ô chọn bedTime */
const SleepTip = {
  OPTS:['19:30','20:00','20:30','21:00','21:30','22:00'],
  need(lv){ return lv<=0 ? [10,13,1] : lv<=6 ? [9,12,0] : [8,10,0]; },
  fmt(m){ m=((m%1440)+1440)%1440; return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'); },
  calc(wake, lv){ const [h,m]=wake.split(':').map(Number), w=h*60+m+1440, [a,b,nap]=this.need(lv), late=w-(a-nap)*60, early=w-(b-nap)*60, mid=(late+early)/2;
    const v=x=>{ const [p,q]=x.split(':').map(Number); return p*60+q; }, ok=this.OPTS.filter(x=>v(x)>=early && v(x)<=late), L=ok.length ? ok : this.OPTS;
    return {early:this.fmt(early), late:this.fmt(late), use:L.reduce((p,x)=>Math.abs(v(x)-mid)<Math.abs(v(p)-mid) ? x : p)}; }
};
