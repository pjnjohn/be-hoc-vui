'use strict';
/* =========================================================
   🏎️ ĐUA XE ĐẾM SỐ (cửa Đóng vai, bản 114) – tung xúc xắc, đếm chấm, cho xe chạy đúng số ô trên đường đua uốn khúc có số.
   Học từ trạm "cờ đua + gấu" của app bản đồ đảo (chỉ lấy cách chơi). Tập: đếm chấm (nhìn nhanh số lượng), đếm tiếp trên
   trục số, cộng nhẩm.
   - Bản 142 (báo cáo "Mini game thịnh hành", Siegler & Ramani 2009): đường THẲNG, ô cách đều, đánh số rõ, mỗi bước đọc to
     số của ô xe vừa tới. Không còn đường uốn khúc (đi ngược chiều ở hàng lẻ): mỗi hàng 10 ô đi từ trái sang phải như thước,
     hết hàng xuống đầu hàng dưới (1–10, 11–20, 21–30 thẳng cột theo hàng chục). Máy dọc: hàng 5 ô, vẫn trái → phải.
   - Mầm non: đường 10 ô thẳng một hàng, xúc xắc 1–3 chấm; bé chạm xe, mỗi lần đi 1 ô, gấu đọc số ô "bốn, năm, sáu".
   - Lớp 1–2: đường 20 ô, xúc xắc 1–6; trước khi chạy hỏi "Xe sẽ tới ô số mấy?" (đếm tiếp: đang ở 7, đi 4 → 11).
   - Lớp 3+: đường 30 ô, 2 xúc xắc; hỏi ô tới (cộng 2 số rồi đếm tiếp).
   - Chạm thừa / chọn sai: không phạt, gấu nhắc; sai 2 lần bàn tay chỉ.  Mỗi đường đua 3 chặng (về đích 3 lần) là xong.
   - Chơi tự do theo Mini.run: không lượt / sao / rương; lưu chỗ làm dở.
   - Bản 246 (GC4a, Siegler – cờ số): mầm non chơi HAI NGƯỜI với bạn cáo 🦊, lần lượt tung xúc xắc. Bé chạm xe đi 1 ô: ô sáng,
     bong bóng "…?" và gấu CHỜ ~1,2 giây để bé tự đọc số ô, rồi mới đọc theo (chỉ tên số của ô). Cáo tự đi và tự đọc số ô của cáo (làm mẫu).
     Không thắng thua: ai về đích trước cả hai cùng ăn mừng. Micro tuỳ chọn (trang bố mẹ, mặc định tắt): nghe thấy tiếng bé thì gấu đọc theo
     ngay – chỉ đo âm lượng, không ghi âm, không lưu, không nhận dạng. numBoard (lưu theo bé, 30 ngày) đếm số ván cho bố mẹ.
   ========================================================= */
/* đếm ván cờ số theo ngày (bé không thấy) */
const NumBoard = {
  get(){ const v=store.get('numBoard', null); return v && typeof v==='object' && v.days && typeof v.days==='object' ? v : {days:{}}; },
  add(){ const v=this.get(), k=todayKey(); v.days[k]=(v.days[k]||0)+1;
    const keep=Object.keys(v.days).sort().slice(-30); v.days=Object.fromEntries(keep.map(d=>[d, v.days[d]])); store.set('numBoard', v); },
  /* số ván trong n ngày gần đây, số buổi (ngày có ≥ 1 ván) */
  recent(n){ const v=this.get(), from=new Date(Date.now()-n*864e5).toISOString().slice(0,10); let games=0, days=0;
    for(const [d,c] of Object.entries(v.days)) if(d>=from){ games+=c; if(c>0) days++; } return {games, days}; },
  today(){ return this.get().days[todayKey()]||0; }
};
/* micro tuỳ chọn: chỉ đo âm lượng để biết bé đã đọc – không ghi âm, không lưu */
const rcK = () => (window.__rcFast ? 0.05 : 1);   // chỉ test mini-race bật để chạy nhanh
const RcMic = {
  on(){ return store.get('raceMic', false)===true; },
  async start(){ if(this.an || !this.on()) return !!this.an;
    try{ if(!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) return false;
      this.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true, noiseSuppression:true}});
      const C=window.AudioContext||window.webkitAudioContext; this.ac=new C(); const src=this.ac.createMediaStreamSource(this.stream);
      this.an=this.ac.createAnalyser(); this.an.fftSize=512; src.connect(this.an); this.buf=new Uint8Array(this.an.fftSize); return true; }
    catch(e){ this.stop(); return false; } },
  level(){ if(!this.an) return 0; this.an.getByteTimeDomainData(this.buf); let m=0; for(const v of this.buf) m=Math.max(m, Math.abs(v-128)); return m/128; },
  stop(){ try{ this.stream && this.stream.getTracks().forEach(t=>t.stop()); }catch(e){} try{ this.ac && this.ac.close(); }catch(e){} this.stream=this.ac=this.an=null; }
};
const RC_TRACKS = [
  {id:'city', ic:'🏙️', vi:'Đường phố', en:'City street', bg:'rc-city', car:'🚗', deco:['🏢','🌳','🚦','🏪']},
  {id:'farm', ic:'🚜', vi:'Đồng quê', en:'Countryside', bg:'rc-farm', car:'🚜', deco:['🌾','🐄','🌻','🏡']},
  {id:'beach', ic:'🏖️', vi:'Bờ biển', en:'Seaside', bg:'rc-beach', car:'🚙', deco:['🌴','🐚','⛱️','🦀']},
  {id:'snow', ic:'⛄', vi:'Núi tuyết', en:'Snowy hills', bg:'rc-snow', car:'🚌', deco:['⛄','🌲','❄️','🏔️']},
  {id:'desert', ic:'🌵', vi:'Sa mạc', en:'Desert', bg:'rc-desert', car:'🏎️', deco:['🌵','🐪','🏜️','☀️']},
  {id:'space', ic:'🚀', vi:'Vũ trụ', en:'Space', bg:'rc-space', car:'🚀', deco:['🌍','⭐','🌙','☄️']}
];
const RC_PIPS = {1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const rcNum = n => n<=10 ? (num(n) || String(n)) : String(n);
function rcDie(v){ const d=el('div','rc-die'); for(let i=0;i<9;i++) d.appendChild(el('i', RC_PIPS[v] && RC_PIPS[v].includes(i) ? 'on' : '')); d.dataset.v=v; return d; }
function startRace(stage){
  return Mini.run(stage, 'race', RC_TRACKS, ctx=>{
    const tk=ctx.sc, lv=Mini.lv(), L = lv===0 ? 10 : lv<=2 ? 20 : 30; let COLS=10, ROWS=L/COLS, layout=null; const
          DMAX = lv===0 ? 3 : 6, ND = lv>=3 ? 2 : 1, ASK = lv>=1, LAPS=3;
    const root=el('div','mg rc'), wrap=el('div','mg-wrap'), board=el('div','mg-board rc-board '+tk.bg);
    root.append(Mini.head(ctx, `${tk.ic} ${tr(tk.vi, tk.en)}`), wrap); wrap.appendChild(board); stage.appendChild(root);
    // máy dọc: đường đua trên, xúc xắc dưới; máy ngang: đường đua trái, xúc xắc phải
    ctx.off.push(Mini.fitStretch(wrap, board, {onFit:(w,h)=>{ const tall=h>w; const nc=(tall || w<600) ? 5 : 10; board.classList.toggle('narrow', nc===5 && !tall); if(nc!==COLS){ COLS=nc; ROWS=L/COLS; if(layout) layout(); } }}));   // bố cục 2026-12-14: bảng giãn theo màn
    const track=el('div','rc-track'), side=el('div','rc-side'), lapEl=el('div','rc-lap'), dice=el('div','rc-dice'), roll=el('button','rc-roll', `🎲 ${tr('Tung','Roll')}`), ask=el('div','rc-ask');
    side.append(lapEl, dice, roll, ask); board.append(track, side);
    const prog=ctx.prog||{};
    let lap=Math.max(0,(prog.step||1)-1), pos=prog.pos||0, rolled=prog.rolled||null, left=prog.left||0, busy=false, miss=0;
    const save=()=>ctx.save({step:lap+1, pos, rolled, left, fpos:typeof fpos==='number'?fpos:0, turn:typeof turn==='string'?turn:'kid'});
    // ô số i (0 = vạch xuất phát, L = đích) – đường thẳng: mọi hàng đi trái → phải, hàng dưới nối tiếp hàng trên (như thước kẻ)
    const cellXY=i=>{ const k=Math.max(0, i-1); return [k%COLS, Math.floor(k/COLS)]; };
    const cells=[];
    for(let i=1;i<=L;i++){ const d=el('div','rc-cell'+(i===L?' fin':''), i===L ? '🏁' : `<b>${i}</b>`); track.appendChild(d); cells[i]=d; }
    const car=el('div','rc-car', tk.car); track.appendChild(car);
    // GC4a: mầm non – xe của bạn cáo đi cùng đường, lần lượt
    const DUO=!ASK, fox=DUO ? el('div','rc-car rc-fox','🦊') : null, bub=el('div','rc-bub','…?'); if(fox) track.appendChild(fox); track.appendChild(bub);
    let fpos=prog.fpos||0, turn=prog.turn||'kid', waitRead=false;
    if(DUO){ RcMic.start(); ctx.off.push(()=>RcMic.stop()); }
    // cảnh hai bên đường (chỉ máy ngang, chỗ trống trên và dưới đường)
    const deco=el('div','rc-deco'); for(let i=0;i<8;i++) deco.appendChild(el('span','rc-d'+(i<4?' up':' dn'), tk.deco[i%tk.deco.length])); board.appendChild(deco);
    const placeCar=()=>{ const [c,r]=cellXY(Math.max(1,pos)); car.style.left=(c*100/COLS)+'%'; car.style.top=(r*100/ROWS)+'%'; car.classList.toggle('start', pos===0);
      cells.forEach((d,i)=>d && d.classList.toggle('past', i<=pos));
      if(fox){ const [fc,fr]=cellXY(Math.max(1,fpos)); fox.style.left=(fc*100/COLS)+'%'; fox.style.top=(fr*100/ROWS)+'%'; fox.classList.toggle('start', fpos===0); } };
    layout=()=>{ track.style.setProperty('--c', COLS); track.style.setProperty('--r', ROWS); board.style.setProperty('--r', ROWS);
      cells.forEach((d,i)=>{ if(!d) return; const [c,r]=cellXY(i); d.style.gridColumn=c+1; d.style.gridRow=r+1; });
      car.style.width=(100/COLS)+'%'; car.style.height=(100/ROWS)+'%'; if(fox){ fox.style.width=car.style.width; fox.style.height=car.style.height; } placeCar(); };
    const showDice=()=>{ dice.innerHTML=''; if(rolled) rolled.forEach(v=>dice.appendChild(rcDie(v))); else for(let i=0;i<ND;i++) dice.appendChild(el('div','rc-die blank','?')); };
    const total=()=>rolled ? rolled.reduce((a,b)=>a+b,0) : 0;
    const target=()=>Math.min(L, pos+left);
    const ui=()=>{ lapEl.textContent=`🏁 ${lap+1} / ${LAPS}`; const foxTurn=DUO && turn==='fox'; roll.disabled=!!rolled || foxTurn; roll.classList.toggle('fe-hint', !rolled && !busy && !foxTurn); car.classList.toggle('go', !!rolled && !ASK && left>0 && !foxTurn && !waitRead);
      if(fox){ fox.classList.toggle('turn', foxTurn); board.classList.toggle('fox-turn', foxTurn); } };
    function doRoll(){
      if(rolled || busy || (DUO && turn==='fox')) return; sfx.tap(); Hand.clear();
      rolled=Array.from({length:ND},()=>randInt(1,DMAX)); left=Math.min(total(), L-pos); miss=0;
      showDice(); [...dice.children].forEach(d=>animateOnce(d,'rc-spin')); save(); ui();
      const t=total();
      if(ND===2) say(LANG==='en' ? [`${rolled[0]} and ${rolled[1]}.`] : [`${rolled[0]} chấm và ${rolled[1]} chấm.`]);
      else say(LANG==='en' ? [`${NUM.en[t] || t}!`] : [`${rcNum(t)} chấm!`, {lang:'en', text: NUM.en[t] || String(t)}]);
      if(ASK) later(askWhere, 1100); else later(()=>say(tr(`Bé chạm xe cho xe chạy ${rcNum(left)} ô nhé!`, `Tap the car to drive ${left}!`)), 1300);
    }
    roll.onclick=doRoll;
    // mầm non: chạm xe, mỗi lần 1 ô
    car.onclick=()=>{
      if(busy) return;
      if(!rolled){ animateOnce(roll,'mg-pop'); say(tr('Bé tung xúc xắc trước nhé!','Roll the dice first!')); return; }
      if(ASK){ say(tr('Bé chọn ô xe sẽ tới nhé!','Pick where the car will stop!')); return; }
      if(waitRead || (DUO && turn==='fox')) return;
      step1(); };
    /* GC4a: đi 1 ô → ô sáng, bong bóng "…?", chờ ~1,2 giây (hoặc tới khi micro nghe tiếng bé) để BÉ đọc số ô, rồi gấu đọc theo – chỉ tên số */
    async function step1(){
      pos++; left--; placeCar(); sfx.pop(); const my=session, c=cells[pos];
      if(!DUO){ say(rcNum(pos)); if(left<=0) arrive(); else save(); ui(); return; }
      waitRead=true; ui(); c && c.classList.add('read'); showBub(pos);
      const t0=Date.now(); stage.__waitFrom=t0;
      while(Date.now()-t0<1200*rcK()){ await mwait(60); if(my!==session) return; if(RcMic.level()>0.12 && Date.now()-t0>250) break; }
      bub.classList.remove('on'); stage.__readAt=Date.now()-t0; say(rcNum(pos)); c && c.classList.remove('read');
      waitRead=false; if(left<=0) arrive(); else save(); ui();
    }
    const showBub=i=>{ const [bc,br]=cellXY(Math.max(1,i)); bub.style.left=((bc+0.5)*100/COLS)+'%'; bub.style.top=(br*100/ROWS)+'%'; bub.classList.add('on'); };
    /* lượt của cáo: tự tung, tự đi, tự đọc số ô mình tới (làm mẫu) */
    async function foxTurn(){
      const my=session; turn='fox'; save(); ui(); await mwait(900*rcK()); if(my!==session) return;
      say(tr('Đến lượt bạn cáo!','Fox\'s turn!')); await mwait(700*rcK()); if(my!==session) return;
      const r=randInt(1,DMAX); rolled=[r]; showDice(); [...dice.children].forEach(d=>animateOnce(d,'rc-spin')); await mwait(900*rcK());
      let n=Math.min(r, L-fpos);
      while(n-->0){ if(my!==session) return; fpos++; placeCar(); sfx.pop(); say(rcNum(fpos)); stage.__foxSaid=(stage.__foxSaid||[]).concat(fpos); await mwait(1000*rcK()); }
      rolled=null; showDice();
      if(fpos>=L){ finishLap(); return; }
      turn='kid'; save(); ui(); say(tr('Đến lượt bé! Bé tung xúc xắc nhé!','Your turn! Roll the dice!'));
    }
    /* về đích: không thắng thua – cả hai cùng ăn mừng */
    function finishLap(){
      busy=true; car.classList.add('win'); if(fox) fox.classList.add('win'); burstAt(cells[L], 18); sfx.win && sfx.win();
      if(DUO){ NumBoard.add(); say(tr('Mình cùng về đích! Vui quá!','We both made it! Hooray!')); } else say(tr('Con về đích rồi!','Finish line! Well done!'));
      later(()=>{ lap++; if(lap>=LAPS){ ctx.done(tr('Bé đua xong cả ba chặng rồi!','You finished all three races!')); return; }
        pos=0; fpos=0; turn='kid'; busy=false; car.classList.remove('win'); if(fox) fox.classList.remove('win'); placeCar(); save(); ui(); say(tr('Chặng mới! Bé tung xúc xắc nhé!','New race! Roll the dice!')); }, 2400); }
    function askWhere(){
      ask.innerHTML=''; ask.classList.add('on'); side.classList.add('asking');
      const want=target(); ask.appendChild(el('div','rc-q', tr(`Xe đang ở ô ${pos||'xuất phát'}, đi ${total()} ô. Xe tới ô số mấy?`, `The car is at ${pos||'start'} and goes ${total()}. Where will it stop?`)));
      say(LANG==='en' ? [`The car goes ${total()}. Where will it stop?`] : [pos ? `Xe đang ở ô ${pos}, đi thêm ${total()} ô. Xe sẽ tới ô số mấy?` : `Xe đi ${total()} ô. Xe sẽ tới ô số mấy?`, {lang:'en', text:`Where will it stop?`}]);
      const row=el('div','rc-opts'); ask.appendChild(row);
      const opts=[want]; for(const v of shuffle([want+1, want-1, want+2, want-2])) if(v>pos && v<=L && opts.length<3 && !opts.includes(v)) opts.push(v);
      shuffle(opts).forEach(v=>{ const b=el('button','rc-opt', v===L ? '🏁' : String(v)); b.dataset.v=v; row.appendChild(b);
        b.onclick=()=>{ if(busy) return;
          if(v===want){ b.classList.add('right'); sfx.good && sfx.good(); Hand.clear(); drive(); return; }
          miss++; sfx.tap(); animateOnce(b,'mg-no'); cells[v] && animateOnce(cells[v],'mg-no');
          say(tr(`Bé đếm tiếp từ ô ${pos||'xuất phát'} thêm ${total()} ô nhé!`, `Count on ${total()} from ${pos||'start'}!`));
          if(miss>=2){ const ok=row.querySelector(`.rc-opt[data-v="${want}"]`); ok.classList.add('fe-hint'); Hand.tap(ok, {ms:2200}); for(let i=pos+1;i<=want;i++) later(()=>cells[i] && cells[i].classList.add('blink'), (i-pos)*180); } }; });
    }
    async function drive(){
      busy=true; const my=session; ask.classList.remove('on'); side.classList.remove('asking');
      cells.forEach(d=>d && d.classList.remove('blink'));
      for(let n=1; left>0; n++){ await mwait(420); if(my!==session) return; pos++; left--; placeCar(); sfx.pop(); say(String(pos)); }
      busy=false; arrive();
    }
    function arrive(){
      rolled=null; left=0; showDice(); ui();
      if(pos>=L){ finishLap(); return; }
      if(DUO){ save(); foxTurn(); return; }
      save(); later(()=>{ if(!rolled && !busy) say(tr(`Xe ở ô ${pos} rồi! Tung tiếp nhé!`, `The car is on ${pos}! Roll again!`)); }, 500);
    }
    layout(); showDice(); ui();
    if(rolled && ASK && left>0) later(askWhere, 500);
    if(DUO && turn==='fox') later(foxTurn, 600);
    later(()=>{ if(ctx.prog) say(tr('Mình đua tiếp nhé!','Let\'s keep racing!'));
      else say([tr(`Bé tung xúc xắc, đếm chấm rồi cho xe chạy về đích nhé!`, `Roll the dice, count the dots and drive to the finish!`)]); }, 400);
    // kiểm thử
    stage.__auto=async()=>{ if(!rolled){ roll.click(); await mwait(80); }
      if(ASK){ if(!ask.classList.contains('on')) askWhere(); const b=ask.querySelector(`.rc-opt[data-v="${target()}"]`); b && b.click(); while(busy && pos<L){ await mwait(100); } }
      else { let g=0; const my=session; while(DUO && turn==='fox' && !busy && my===session && g++<400){ await mwait(100); }   // bản 249: cáo về đích chặng cuối thì turn vẫn là 'fox' – không chờ mãi
        if(busy || my!==session) return; if(!rolled){ roll.click(); await mwait(80); } g=0; while((left>0 || waitRead) && my===session && g++<400){ if(!waitRead) car.click(); await mwait(60); } } };
    stage.__race=()=>({lap, pos, rolled, left, L, COLS, ND, ask:ASK, fpos, turn, duo:DUO});
    stage.__rcXY=i=>cellXY(i);
  });
}
GAMES.race = {ic:'🏎️', vi:'Đua xe đếm số', en:'Counting race', bg:'#9bb7d4', start:startRace, mascot:false};
