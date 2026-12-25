'use strict';
/* =========================================================
   💃 NHẢY CÙNG BẠN – bản đầu cho mầm non (bản 177, reports/Nhảy theo tư thế cho bé.md)
   - Bạn nhảy (vẽ bằng code, soi gương, không phân biệt trái/phải) làm mẫu 6 động tác to: vỗ tay, giơ tay, vẫy tay, nhún, xoay tay, dậm chân.
     Mỗi động tác 2 phách; câu 4 nhịp (16 phách); bố cục nhạc DANCE V C V C D C C V; điệu chậm 90–110 BPM.
   - Thẻ hình lớn cho động tác đang làm, thẻ nhỏ cho động tác sắp tới; tên vi + en + IPA; lời nhắc trước mỗi động tác.
   - "Đứng hình!" ở đoạn D: nhạc tạm dừng, bé đứng yên thì lấp lánh và lời khen cụ thể; bé còn cử động thì không có gì xảy ra.
   - Đo cử động KHÔNG dùng AI (js/studio-move-worker.js, khung 64×48 xám) – mức nền từng bé + One Euro; không lưu gì.
     Khi nhảy tắt Face/Gesture/Segmenter (dừng Worker nhận diện). Không có camera vẫn nhảy được, chỉ không có hiệu ứng.
   - Buổi: màn nhắc an toàn → 15 giây khởi động → 1–3 bài (~1 phút, bố mẹ đặt) → 15 giây thả lỏng → màn chào. Không tự phát bài tiếp.
   - Chế độ ngồi: chỉ dùng tay. Quay clip như Studio, nhãn "Nhảy cùng bạn".
   ========================================================= */
const DANCE_MOVES = {
  clap:  ['👏','Vỗ tay','Clap','/klæp/','Vỗ tay nào!','Clap your hands!'],
  raise: ['🙌','Giơ tay','Hands up','/hændz ʌp/','Giơ tay lên nào!','Hands up!'],
  wave:  ['👋','Vẫy tay','Wave','/weɪv/','Vẫy tay nào!','Wave!'],
  bounce:['🦘','Nhún','Bounce','/baʊns/','Nhún nào!','Bounce!'],
  roll:  ['🔄','Xoay tay','Roll your arms','/roʊl jʊr ɑːrmz/','Xoay tay nào!','Roll your arms!'],
  stomp: ['🦶','Dậm chân','Stomp','/stɑːmp/','Dậm chân nào!','Stomp!'],
  shake: ['👐','Lắc tay','Shake','/ʃeɪk/','Lắc tay nào!','Shake your hands!'],
  pat:   ['🦵','Vỗ đùi','Pat','/pæt/','Vỗ đùi nào!','Pat your legs!'],
  freeze:['✋','Đứng hình','Freeze','/friːz/','Đứng hình!','Freeze!']
};
const DANCE_STAND = ['clap','raise','wave','bounce','roll','stomp'], DANCE_SIT = ['clap','raise','wave','roll','shake','pat'];
const DANCE_BPM = {night:90, snow:100, sea:104, forest:108}, DANCE_STYLES = ['snow','sea','forest','night'];
const DANCE_PLAN = ['V','C','V','C','D','C','C','V'];   // như js/music-worker.js
const DANCE_PRAISE = [['Con đứng im như tượng!','You froze like a statue!'],['Con dừng đúng lúc luôn!','You stopped right on time!'],['Im phăng phắc, giỏi quá!','So still – well done!']];
const DANCE_REST = [['Uống một ngụm nước nhé!','Have a sip of water!'],['Ngồi nghỉ một chút nhé!','Sit down and rest a little!'],['Hít thở thật sâu nào!','Take a big, slow breath!']];

const StudioDance = {
  live:false, phase:'', speed:1, fakeMotion:false, sit:false,
  songs(){ const n=+settings.danceSongs; return n>=1 && n<=3 ? n : 2; },
  moveHtml(id){ const m=DANCE_MOVES[id]; return `${m[1]} · <i>${m[2]}</i> <span class="bipa">${(typeof enIPAor==='function' ? enIPAor(m[2], m[3]) : m[3])}</span>`; },
  /* ---------- mở: màn nhắc an toàn ---------- */
  open(S){
    if(S.unstick) S.unstick(); if(this.live || !S.root || (S.rec && S.rec.state!=='idle')) return;
    if(S.soundClose) S.soundClose(); S._tuneBefore=S._tune;   // bản 269 (SD4): nhảy xong trả lại bài bé đã chọn
    this.S=S; this.live=true; this.phase='safe'; if(S.ctlSync) S.ctlSync(); this.sit=!!store.get('danceSit', false);
    this.fxN=0; this.freezeOk=0; this.cues=[]; this.lost=0; this.seg=null; this.ph=0; this.energy=0; this.cam=false;
    S.faceStop();   // tắt nhận diện mặt, cử chỉ tay, tách nền (cùng một Worker) cho máy nhẹ
    const ov=el('div','sdd-safe'), box=el('div','sdd-sbox');
    const close=el('button','sd-close','✖'); close.setAttribute('aria-label', tr('Đóng','Close')); close.onclick=()=>{ sfx.tap(); this.close(); };
    box.append(close, el('h2','', '💃 '+tr('Nhảy cùng bạn','Dance with me')+' <span class="bipa">'+(typeof enIPAor==='function' ? enIPAor('Dance with me', '/dæns wɪð miː/') : '/dæns wɪð miː/')+'</span>'));
    const tips=el('div','sdd-tips');
    [['📱','Dựng iPad đứng vững','Stand the iPad up'],['↩️','Lùi ra xa – thấy nửa người là được','Step back – half your body is enough'],['🧸','Dọn chỗ trống xung quanh','Clear some space around you']]
      .forEach(([e, vi, en])=>tips.appendChild(el('div','sdd-tip', `<span>${e}</span><b>${tr(vi, en)}</b>`)));
    const mode=el('div','sdk-mode'), st=el('button','', '🕺 '+tr('Đứng nhảy','Stand')), si=el('button','', '💺 '+tr('Ngồi nhảy (chỉ dùng tay)','Sit (hands only)'));
    const pm=()=>{ st.classList.toggle('on', !this.sit); si.classList.toggle('on', this.sit); }; st.onclick=()=>{ sfx.tap(); this.sit=false; pm(); }; si.onclick=()=>{ sfx.tap(); this.sit=true; pm(); }; mode.append(st, si); pm();
    const go=el('button','sdk-go sdd-start','▶️ <b>'+tr('Bắt đầu','Start')+'</b>'); go.onclick=()=>{ sfx.boing(); store.set('danceSit', this.sit); ov.remove(); this.begin(); };
    box.append(tips, mode, go); ov.appendChild(box); S.root.appendChild(ov); this._safe=ov;
    this.styles=DANCE_STYLES.slice().sort(()=>Math.random()-0.5).slice(0, this.songs());
    this.prep(this.styles[0]);
    if(!Grown.on()) say(tr('Mình cùng nhảy nhé! Dựng iPad lên, lùi ra xa một chút, và dọn chỗ trống xung quanh nha.','Let\'s dance! Stand the iPad up, step back a little, and clear some space.'));
  },
  /* dựng sẵn bài nhảy trong music-worker (không chặn giao diện) */
  prep(style){ const S=this.S; if(!S || S._dance[style] || !S.danceOn()) return; const A=S.audioOn(); if(!A) return;
    S.danceAsk(style).then(got=>{ if(!got || !this.live) return; return new Promise((res, rej)=>A.ctx.decodeAudioData(got.buf, res, rej)).then(dec=>{ S.danceKeep(style, {buf:dec, beat:60/got.bpm, ms:got.ms}); }); }).catch(()=>{}); },
  vol(v, ramp){ const A=this.S && this.S.audio; if(!A) return; const g=settings.bgm===false ? 0 : v; if(this.S.loopVol && this.S.loopVol(g)) return;   /* bản 230: đang xem lại clip thì nhạc im, chỉ nhớ mức */ try{ A.gain.gain.cancelScheduledValues(A.ctx.currentTime); A.gain.gain.setTargetAtTime(g, A.ctx.currentTime, ramp||0.08); }catch(e){ A.gain.gain.value=g; } },
  /* ---------- buổi nhảy ---------- */
  begin(){
    const S=this.S; if(!S || !S.root) return;
    const hud=el('div','sdd-hud'), now=el('div','sdd-now'), next=el('div','sdd-next'), x=el('button','sd-cbx','✖'); x.setAttribute('aria-label', tr('Dừng nhảy','Stop dancing'));
    x.onclick=()=>{ sfx.tap(); this.close(); }; hud.append(now, next, x); S.root.appendChild(hud); this.hud=hud; const pal=S.root.querySelector('.sd-pal'); if(pal) pal.hidden=true; S.note('');
    this.motionOn(); this.song=-1;
    S.tune(this.styles[0]); this.vol(0.45);
    this.phaseStart('warm', 15, 80/60, [['raise',4],['roll',4]]);
    if(!Grown.on()) say(tr('Mình khởi động nhé! Giơ tay lên cao, rồi xoay tay nào.','Warm up first! Hands up high, then roll your arms.'));
  },
  /* khởi động / thả lỏng: động tác chậm, không đứng hình */
  phaseStart(kind, secs, bps, pattern){
    this.phase=kind; this.t0=performance.now(); this.dur=secs; this.beat=1/bps; this.segs=[]; let b=0;
    while(b*this.beat<secs){ for(const [m, n] of pattern){ this.segs.push({b0:b, b1:b+n, move:m, kind:'move'}); b+=n; } }
    this.total=secs/this.beat; this.cur=-1; this.cued={};
  },
  startSong(i){
    const S=this.S, style=this.styles[i % this.styles.length], A=S.audioOn(); this.song=i; this.vol(0.9); this.style=style;
    let beat=60/DANCE_BPM[style], t0=performance.now();
    const ready=S._dance[style];
    if(ready && A){ const at=A.ctx.currentTime+0.1; S._tune=style; S.play(A, ready.buf, ready.beat, 'dance', at); beat=ready.beat; t0=performance.now()+100; }
    else S.tune(style);
    const bar=beat*4, bars=Math.max(16, Math.min(32, Math.round(60/bar/4)*4)), plan=DANCE_PLAN.slice(0, bars/4); plan[plan.length-1]='V';
    const M=this.sit ? DANCE_SIT : DANCE_STAND, sig=M[i % M.length]; let k=(i*2+1) % M.length; const segs=[];
    plan.forEach((sec, j)=>{ const b0=j*16;
      if(sec==='V'){ let a=M[k % M.length]; if(a===sig) a=M[++k % M.length]; let c=M[++k % M.length]; if(c===sig) c=M[++k % M.length]; k++;
        segs.push({b0, b1:b0+8, move:a, kind:'move'}, {b0:b0+8, b1:b0+16, move:c, kind:'move'}); }
      else if(sec==='C') segs.push({b0, b1:b0+16, move:sig, kind:'move'});
      else segs.push({b0, b1:b0+8, move:'freeze', kind:'freeze'}, {b0:b0+8, b1:b0+16, move:this.sit ? 'shake' : 'bounce', kind:'move', resume:true}); });
    Object.assign(this, {phase:'song', t0, beat, segs, total:plan.length*16, cur:-1, cued:{}, dur:plan.length*16*beat, plan});
    if(i<this.styles.length-1) this.prep(this.styles[i+1]);
  },
  /* mỗi khung hình (Studio.loop) */
  tick(S, now){
    if(!this.live || this.phase==='safe' || this.phase==='fin' || !this.segs) return;
    const t=(now-this.t0)/1000*this.speed, bp=t/this.beat;
    if(bp>=this.total){ return this.phaseEnd(); }
    if(bp<0) return;
    let i=this.cur; if(i>=0 && this.segs[i].b0>bp) i=-1;   // đồng hồ lùi (đổi bài, máy ngủ): tìm lại từ đầu
    while(i+1<this.segs.length && this.segs[i+1].b0<=bp) i++;
    // lời nhắc 2 phách trước động tác kế tiếp (đứng hình thì hô đúng lúc)
    const nx=this.segs[i+1]; if(nx && !this.cued[i+1] && (nx.kind==='freeze' ? bp>=nx.b0-0.15 : bp>=nx.b0-2)){ this.cued[i+1]=true; this.cue(nx); }
    if(i!==this.cur){ const prev=this.segs[this.cur]; this.cur=i; const sg=this.segs[i]; if(i===0 && !this.cued[0]){ this.cued[0]=true; this.cue(sg); }
      if(sg.kind==='freeze'){ this.vol(0, 0.05); this.fz={t:now, ok:false, still:0}; }
      else if(prev && prev.kind==='freeze'){ this.vol(this.phase==='song' ? 0.9 : 0.4); this.fz=null; }
      this.cards(); }
    const sg=this.segs[i]; this.ph=((bp-sg.b0)%2)/2; this.seg=sg;
    // hiệu ứng theo cử động (mầm non: đo hăng say, không đo độ chính xác)
    if(this.cam){ const W=S.state.canvas.width, H=S.state.canvas.height, fw=Math.min(W, H)*0.25;
      if(sg.kind==='freeze' && this.fz){ if(!this.moving){ this.fz.still+= 1; } else this.fz.still=0;
        if(!this.fz.ok && !this.moving && now-this.stillAt>=800 && now-this.fz.t>=700){ this.fz.ok=true; this.freezeOk=(this.freezeOk||0)+1;
          for(let k=0;k<14;k++) StudioFx.emit('fx-sparkle', W*0.42+(Math.random()-0.5)*W*0.3, H*0.4+(Math.random()-0.5)*H*0.3, fw);
          const p=DANCE_PRAISE[(this.freezeOk-1) % DANCE_PRAISE.length]; if(!Grown.on()) speakRaw(tr(p[0], p[1]), LANG); } }
      else if(this.phase==='song' && this.moving && now-(this._fxAt||0)>Math.max(120, 420-this.energy*360)){ this._fxAt=now; const n=1+Math.round(this.energy*3);
        for(let k=0;k<n;k++) StudioFx.emit(this.energy>0.5 ? 'fx-confetti' : 'fx-sparkle', W*(0.2+Math.random()*0.5), H*(0.15+Math.random()*0.3), fw); this.fxN=(this.fxN||0)+n; }
      // mất dấu bé lâu: mời nhẹ, nhạc vẫn chạy
      if(this.phase==='song' && sg.kind!=='freeze' && now-this.lastMoveAt>8000 && now-(this._lostAt||0)>25000){ this._lostAt=now; this.lost=(this.lost||0)+1; if(!Grown.on()) speakRaw(tr('Con ở đâu rồi? Mình vẫn nhảy chờ con nè!','Where are you? I\'m still dancing!'), LANG); } }
  },
  cue(sg){ if(Grown.on() || (this.S && this.S.rec && this.S.rec.state==='review')) return;   // bản 230: đang xem lại clip thì không hô đè lên tiếng clip
    const m=DANCE_MOVES[sg.resume ? 'bounce' : sg.move]; const txt=sg.resume ? tr('Nhảy tiếp nào!','Dance again!') : tr(m[4], m[5]); this.cues=(this.cues||[]).concat(sg.move); stopSpeech(); speakRaw(txt, LANG); },
  cards(){ const sg=this.segs[this.cur], nx=this.segs[this.cur+1], h=this.hud; if(!h || !sg) return;
    const m=DANCE_MOVES[sg.move], now=h.querySelector('.sdd-now'), next=h.querySelector('.sdd-next');
    now.innerHTML=`<span>${m[0]}</span><b>${this.moveHtml(sg.move)}</b>`; now.dataset.move=sg.move; animateOnce(now, 'mg-pop');
    next.innerHTML=nx ? `<small>${tr('Tiếp theo','Next')}</small><span>${DANCE_MOVES[nx.move][0]}</span>` : ''; next.dataset.move=nx ? nx.move : '';
    const lab={warm:tr('Khởi động','Warm-up'), cool:tr('Thả lỏng','Cool-down'), song:tr(`Bài ${this.song+1}/${this.styles.length}`, `Song ${this.song+1}/${this.styles.length}`), rest:tr('Nghỉ','Rest')}[this.phase] || '';
    h.dataset.phase=this.phase; let L=h.querySelector('.sdd-lab'); if(!L){ L=el('div','sdd-lab'); h.insertBefore(L, h.firstChild); } L.textContent=lab; },
  phaseEnd(){
    const S=this.S; this.segs=null;
    if(this.phase==='warm'){ this.startSong(0); return; }
    if(this.phase==='song'){
      if(this.song<this.styles.length-1){ const r=DANCE_REST[this.song % DANCE_REST.length]; this.phase='rest'; this.vol(0.3); this.restTm=setTimeout(()=>{ if(this.live && this.phase==='rest') this.startSong(this.song+1); }, 6000/this.speed);
        if(this.hud){ this.hud.dataset.phase='rest'; this.hud.querySelector('.sdd-now').innerHTML=`<span>💧</span><b>${tr(r[0], r[1])}</b>`; this.hud.querySelector('.sdd-next').innerHTML=''; }
        if(!Grown.on()) speakRaw(tr('Nghỉ một chút nhé. '+r[0], 'A little rest. '+r[1]), LANG); return; }
      this.vol(0.35); this.phaseStart('cool', 15, 60/60, [['raise',4],['roll',4],['shake',4]]);
      if(!Grown.on()) speakRaw(tr('Thả lỏng nào. Hít vào thật sâu, rồi thở ra nhẹ nhàng.','Cool down. Breathe in deeply, then breathe out slowly.'), LANG); return; }
    if(this.phase==='cool'){ this.finale(); }
  },
  finale(){
    const S=this.S; this.phase='fin'; this.motionOff(); this.vol(0.9); if(this.hud){ this.hud.remove(); this.hud=null; }
    const r=DANCE_REST[Math.floor(Math.random()*DANCE_REST.length)], ov=el('div','sdk-fin sdd-fin'), box=el('div','sdk-fbox'), done=el('button','sdk-go','👋 <b>'+tr('Xong','Done')+'</b>');
    box.append(el('div','sdk-bow','🦊'), el('div','sdk-ft', tr('Cảm ơn con đã nhảy cùng mình!','Thank you for dancing with me!')), el('div','sdk-fo', tr(r[0], r[1])), done);
    const end=()=>{ clearTimeout(this.finTm); if(ov.isConnected) ov.remove(); this.close(); };
    done.onclick=()=>{ sfx.tap(); stopSpeech(); end(); }; ov.appendChild(box); S.root.appendChild(ov); this._fin=ov;
    const p=Grown.on() ? Promise.resolve() : say(tr('Cảm ơn con đã nhảy cùng mình! '+r[0], 'Thank you for dancing with me! '+r[1]));
    Promise.resolve(p).then(()=>{ if(this._fin===ov) this.finTm=setTimeout(end, 2500); });   // tự về Studio sau 2,5 giây – không phát bài tiếp
  },
  close(){
    const S=this.S; if(!this.live) return; this.live=false; this.phase=''; this.segs=null; clearTimeout(this.restTm); clearTimeout(this.finTm);
    this.motionOff(); [this._safe, this.hud, this._fin].forEach(x=>{ if(x && x.isConnected) x.remove(); }); this.hud=null; this._fin=null; this._safe=null;
    if(S){ this.vol(S.musVol ? S.musVol() : 0.9); if(S.live && S.state.mode==='camera') S.faceStart(); if(S.ctlSync) S.ctlSync();
      if(S._tuneBefore!=null){ const t=S._tuneBefore; S._tuneBefore=null; if(S.live && S._tune!==t) S.tune(t); } }   // bật lại nhận diện mặt cho đồ đội đầu
  },
  /* ---------- đo cử động (Worker, không AI) ---------- */
  motionOn(){
    const S=this.S; this.cam=false; this.moving=false; this.energy=0; this.base=null; this.lastMoveAt=performance.now(); this.stillAt=performance.now(); this._f=new OneEuro(1.5, 0.5, 1);
    if(typeof Worker==='undefined') return;
    try{ this.mw=new Worker('js/studio-move-worker.js'); }catch(e){ this.mw=null; return; }
    this.mw.onmessage=e=>{ const m=e.data||{}; if(m.type==='move') this.onMove(m.e, performance.now()); };
    if(!this.fakeMotion) this.pumpIv=setInterval(()=>this.pump(), 66);
  },
  motionOff(){ clearInterval(this.pumpIv); this.pumpIv=null; if(this.mw){ try{ this.mw.terminate(); }catch(e){} } this.mw=null; this.cam=false; this.busy=false; },
  pump(){
    const S=this.S, v=S && S.state.video; if(!this.mw || this.busy || !v || S.state.mode!=='camera' || v.readyState<2 || !S.state.stream) return;
    if(typeof OffscreenCanvas!=='undefined' && typeof createImageBitmap!=='undefined'){ this.busy=true;
      createImageBitmap(v).then(bmp=>{ if(this.mw) this.mw.postMessage({type:'frame', bmp, t:performance.now()}, [bmp]); else bmp.close(); this.busy=false; }).catch(()=>{ this.busy=false; }); return; }
    const c=this._sc || (this._sc=Object.assign(document.createElement('canvas'), {width:64, height:48})), x=c.getContext('2d', {willReadFrequently:true});
    try{ x.drawImage(v, 0, 0, 64, 48); this.pushPix(x.getImageData(0, 0, 64, 48).data); }catch(e){}
  },
  pushPix(d){ if(!this.mw) return; const buf=new Uint8ClampedArray(d).buffer; this.mw.postMessage({type:'pix', w:64, h:48, buf, t:performance.now()}, [buf]); },
  /* năng lượng cử động: One Euro + mức nền từng bé (nhiễu camera lúc đứng yên), hai trạng thái có khoảng đệm */
  onMove(e, now){
    this.cam=true; const f=this._f.f(e, now);
    if(this.base==null) this.base=f; else this.base+= (f<this.base ? 0.2 : 0.002)*(f-this.base);
    this.base=Math.min(0.05, Math.max(0, this.base));
    const lv=Math.max(0, f-this.base); this.level=lv; this.energy=Math.min(1, lv/0.15);
    const was=this.moving; if(!this.moving && lv>0.02) this.moving=true; else if(this.moving && lv<0.008) this.moving=false;
    if(this.moving){ this.lastMoveAt=now; } if(was && !this.moving) this.stillAt=now; if(!was && this.moving) this.stillAt=Infinity; if(!this.moving && !isFinite(this.stillAt)) this.stillAt=now;
  },
  /* ---------- bạn nhảy vẽ bằng code (vào cả clip) ---------- */
  draw(ctx, W, H){
    if(!this.live || this.phase==='safe') return;
    const port=H>W, h=port ? H*0.28 : H*0.46, x=port ? W*0.22 : W*0.16, y=port ? H*0.64 : H*0.6;   // bên trái: khay đồ và cột nút ở bên phải
    const sg=this.seg || {move:'bounce'}, ph=this.ph || 0, mv=this.phase==='fin' ? 'bow' : this.phase==='rest' ? 'rest' : sg.move;
    const calm=isCalm();
    this.dancer(ctx, x, y, h, mv, calm ? ph*0.5 : ph, 0.6+0.4*(this.energy||0));
    if(typeof StudioCrew==='object' && typeof Studio==='object') StudioCrew.drawDance(ctx, Studio, W, H, x, y, h);   // bản 283 (TN4): cả nhóm nhảy cùng
  },
  dancer(ctx, x, y, h, mv, ph, amp){
    const TAU=Math.PI*2, s=h/10, beat2=Math.sin(ph*TAU*2), hop=Math.abs(Math.sin(ph*TAU*2));   // ph: 0–1 qua 2 phách
    let dy=0, L=[-1.2, 2.2], R=[1.2, 2.2], lift=[0, 0], legBend=0;   // tay: điểm bàn tay so với vai (đơn vị s); y dương = xuống
    if(mv==='clap'){ const c=Math.abs(Math.cos(ph*TAU*2)); L=[-0.25-1.4*c, 0.9]; R=[0.25+1.4*c, 0.9]; }
    else if(mv==='raise'){ const u=(1-Math.cos(ph*TAU))/2; L=[-0.9-0.5*u, 2.2-4.6*u]; R=[0.9+0.5*u, 2.2-4.6*u]; }
    else if(mv==='wave'){ const w=Math.sin(ph*TAU*2); L=[-1.3+0.8*w, -2.2]; R=[1.3+0.8*w, -2.2]; }
    else if(mv==='bounce'){ dy=hop*0.7*amp; legBend=hop; L=[-1.6, 1.2]; R=[1.6, 1.2]; }
    else if(mv==='roll'){ const a=ph*TAU*2; L=[-0.6+0.6*Math.cos(a), 0.6+0.6*Math.sin(a)]; R=[0.6-0.6*Math.cos(a), 0.6+0.6*Math.sin(a)]; }
    else if(mv==='stomp'){ const k=Math.floor(ph*4)%2, up=Math.abs(Math.sin(ph*TAU*2)); lift=k ? [0, up] : [up, 0]; L=[-1.5, 1.6]; R=[1.5, 1.6]; dy=-0.1*up; }
    else if(mv==='shake'){ const j=Math.sin(ph*TAU*8)*0.35; L=[-1.6+j, 0.4]; R=[1.6-j, 0.4]; }
    else if(mv==='pat'){ const p=Math.abs(Math.sin(ph*TAU*2)); L=[-0.9, 2.6-1.4*p]; R=[0.9, 2.6-1.4*p]; }
    else if(mv==='freeze'){ L=[-2.4, -0.6]; R=[2.4, -0.6]; }
    else if(mv==='bow'){ L=[-0.8, 2.2]; R=[0.8, 2.2]; }
    else if(mv==='rest'){ L=[-1, 2.3]; R=[1, 2.3]; dy=0.15*Math.sin(ph*TAU); }
    const sit=this.sit, bow=mv==='bow' ? 0.5 : 0;
    ctx.save(); ctx.translate(x, y+dy*s); ctx.lineCap='round'; ctx.lineJoin='round';
    // bóng
    ctx.fillStyle='rgba(60,40,90,.18)'; ctx.beginPath(); ctx.ellipse(0, (sit ? 3.2 : 4.6)*s-dy*s, 2.4*s, 0.45*s, 0, 0, TAU); ctx.fill();
    // chân
    ctx.strokeStyle='#4b3f72'; ctx.lineWidth=0.75*s;
    if(sit){ [-1, 1].forEach(k=>{ ctx.beginPath(); ctx.moveTo(k*0.6*s, 1.6*s); ctx.lineTo(k*1.1*s, 2.4*s); ctx.lineTo(k*1.1*s, 3.2*s); ctx.stroke(); }); }
    else [-1, 1].forEach((k, j)=>{ const lf=lift[j]*1.0, bend=legBend*0.5; ctx.beginPath(); ctx.moveTo(k*0.6*s, 1.6*s); ctx.lineTo(k*(0.8+bend)*s, (3.0-lf*0.6)*s); ctx.lineTo(k*0.8*s, (4.4-lf)*s); ctx.stroke(); });
    ctx.rotate(bow);
    // thân
    ctx.fillStyle='#f4a259'; ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(-1.2*s, -1.2*s, 2.4*s, 3.2*s, 1.0*s); else ctx.rect(-1.2*s, -1.2*s, 2.4*s, 3.2*s); ctx.fill();
    ctx.fillStyle='#fff4e6'; ctx.beginPath(); ctx.ellipse(0, 0.6*s, 0.75*s, 1.05*s, 0, 0, TAU); ctx.fill();
    // tay (vai ở y = -0.7s)
    ctx.strokeStyle='#e08a3c'; ctx.lineWidth=0.65*s;
    [[-1, L], [1, R]].forEach(([k, p])=>{ const sx=k*1.05*s, sy=-0.7*s, hx=sx+p[0]*s, hy=sy+p[1]*s, mx=(sx+hx)/2+k*0.35*s, my=(sy+hy)/2+0.2*s;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, hx, hy); ctx.stroke(); ctx.fillStyle='#fff4e6'; ctx.beginPath(); ctx.arc(hx, hy, 0.42*s, 0, TAU); ctx.fill(); });
    // đầu: cáo (vẽ chữ emoji cho gần với bạn đồng hành)
    { const hy=-2.9*s, r=1.25*s;   // bản SV: đầu cáo vẽ bằng code (không dùng emoji)
      ctx.fillStyle='#f2a35e'; ctx.strokeStyle='#c9773a'; ctx.lineWidth=0.12*s;
      [[-1],[1]].forEach(([k])=>{ ctx.beginPath(); ctx.moveTo(k*0.45*r, hy-0.75*r); ctx.lineTo(k*1.05*r, hy-1.6*r); ctx.lineTo(k*1.1*r, hy-0.35*r); ctx.closePath(); ctx.fill(); ctx.stroke(); });
      ctx.beginPath(); ctx.ellipse(0, hy, 1.15*r, r, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle='#fff7ee'; ctx.beginPath(); ctx.moveTo(-1.05*r, hy+0.1*r); ctx.quadraticCurveTo(0, hy+0.2*r, 1.05*r, hy+0.1*r); ctx.quadraticCurveTo(0.6*r, hy+r, 0, hy+r); ctx.quadraticCurveTo(-0.6*r, hy+r, -1.05*r, hy+0.1*r); ctx.fill();
      ctx.fillStyle='#3a2a28'; [[-0.42],[0.42]].forEach(([dx])=>{ ctx.beginPath(); ctx.arc(dx*r, hy-0.15*r, 0.13*r, 0, TAU); ctx.fill(); }); ctx.beginPath(); ctx.arc(0, hy+0.45*r, 0.15*r, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
};
