'use strict';
/* =========================================================
   💧 BA THỂ CỦA NƯỚC (bản 253, GC5f phần 1) – cửa Khám phá, tiền tố CSS wt-.
   Dùng khung labRun (js/lab.js): Thử trước (kéo thanh nhiệt ❄️ … 🔥, đặt nắp lạnh) → câu hỏi mở sau khi nghịch
   ("Giọt nước trên nắp từ đâu ra?", chọn tranh, không chấm) → Vì sao → 🏠 Làm thật ở nhà.
   Dưới 0 °C: đá · 0–99 °C: nước · 100 °C: sôi, hơi bay lên; có nắp lạnh thì hơi đọng thành giọt rơi lại (ngưng tụ).
   Mầm non – lớp 3: chỉ "lạnh / ấm / nóng"; lớp 4–5 thêm °C. Không khoá.
   Canvas theo DPR, ≤ 60 hạt, chỉ chạy hoạt ảnh khi đang sôi hoặc còn giọt; máy bật giảm chuyển động thì không chạy hạt.
   Lời "Vì sao", câu hỏi và thẻ ở nhà: CHỜ DUYỆT.
   ========================================================= */
const WT_W=600, WT_H=360, WT_MAXP=60;
function wtScene(board, opt){
  const cv=document.createElement('canvas'); cv.className='wt-cv'; board.appendChild(cv);
  const dpr=Math.min(2, window.devicePixelRatio||1); cv.width=WT_W*dpr; cv.height=WT_H*dpr; const g=cv.getContext('2d'); g.scale(dpr, dpr);
  const still=isCalm();
  const big=typeof levelNum==='function' && levelNum()>=4;
  const S={T:-10, lid:false, steam:[], drops:[], onLid:0, fallen:0, seen:new Set()};
  const state=()=> S.T<=0 ? 'ice' : S.T<100 ? 'water' : 'boil';
  const word=()=> S.T<=0 ? tr('lạnh','cold') : S.T<40 ? tr('mát','cool') : S.T<70 ? tr('ấm','warm') : tr('nóng','hot');
  const CX=250, CY=250, CW=150, CH=150, BAR=500;          // cốc và thanh nhiệt
  const tY=T=>300-(T+20)/130*240;                          // -20…110 °C → y
  let raf=0, loop=0;
  const dirty=()=>{ if(!raf) raf=requestAnimationFrame(draw); };
  /* một bước mô phỏng (≈ 1/30 giây): hạt hơi bay lên, gặp nắp lạnh thì đọng, giọt đủ nặng thì rơi */
  function tick(){
    const st=state();
    if(st==='boil' && S.steam.length<WT_MAXP-S.drops.length && Math.random()<0.6) S.steam.push({x:CX-CW/2+20+Math.random()*(CW-40), y:CY-CH/2+30, v:1.2+Math.random()*1.2});
    S.steam.forEach(p=>{ p.y-=p.v; p.x+=Math.sin((p.y+p.x)/14)*0.6; });
    const lidY=CY-CH/2-14;
    S.steam=S.steam.filter(p=>{
      if(S.lid && p.y<=lidY+6){ S.onLid++; if(S.drops.length<24) S.drops.push({x:p.x, y:lidY+8, r:2, fall:false}); else { const d=S.drops[(Math.random()*S.drops.length)|0]; d.r=Math.min(7, d.r+0.6); } return false; }
      return p.y>10; });
    S.drops.forEach(d=>{ if(!d.fall && d.r<7 && Math.random()<0.04) d.r+=0.5; if(d.r>=6.5) d.fall=true; if(d.fall){ d.y+=3.2; } });
    const before=S.drops.length; S.drops=S.drops.filter(d=>!(d.fall && d.y>CY+CH/2-20)); S.fallen+=before-S.drops.length;
    if(!S.lid) S.drops=S.drops.filter(d=>d.fall);
  }
  const run=()=>{ tick(); dirty(); loop=(state()==='boil' || S.drops.length) && !still ? requestAnimationFrame(run) : 0; };
  const kick=()=>{ if(!loop && !still && (state()==='boil' || S.drops.length)) loop=requestAnimationFrame(run); dirty(); };
  function draw(){ raf=0; const st=state();
    g.clearRect(0,0,WT_W,WT_H); g.fillStyle='#eef6fb'; g.fillRect(0,0,WT_W,WT_H);
    g.fillStyle='#d9e6ee'; g.fillRect(0,WT_H-36,WT_W,36);
    // bếp: lửa theo nhiệt
    if(S.T>30){ const n=Math.min(5, Math.round((S.T-30)/18)); g.font='26px sans-serif'; g.textAlign='center'; g.textBaseline='middle'; for(let i=0;i<n;i++) g.fillText('🔥', CX-50+i*25, CY+CH/2+22); }
    // cốc
    const L=CX-CW/2, R=CX+CW/2, T=CY-CH/2, B=CY+CH/2;
    g.save(); g.beginPath(); g.moveTo(L,T); g.lineTo(L+8,B); g.lineTo(R-8,B); g.lineTo(R,T); g.closePath(); g.fillStyle='rgba(255,255,255,.65)'; g.fill(); g.clip();
    if(st==='ice'){ g.fillStyle='#b9e3f7'; for(let i=0;i<3;i++){ const x=L+22+i*38, y=B-52-(i%2)*14; g.fillRect(x,y,36,36); g.strokeStyle='#fff'; g.lineWidth=2; g.strokeRect(x+3,y+3,30,30); } }
    else { const lv=B-95+(st==='boil' ? 4 : 0); const w=Math.max(0, Math.min(1, S.T/100)); g.fillStyle=`rgb(${130+w*30},${195-w*15},${238-w*18})`; g.fillRect(L,lv,CW,B-lv);
      if(st==='boil'){ g.fillStyle='rgba(255,255,255,.8)'; for(let i=0;i<10;i++){ g.beginPath(); g.arc(L+16+((i*37+Date.now()/30)%(CW-30)), B-12-((i*53+Date.now()/12)%80), 4+(i%3), 0, Math.PI*2); g.fill(); } } }
    g.restore();
    g.strokeStyle='#7c93a6'; g.lineWidth=4; g.beginPath(); g.moveTo(L,T); g.lineTo(L+8,B); g.lineTo(R-8,B); g.lineTo(R,T); g.stroke();
    // hơi nước
    g.fillStyle='rgba(255,255,255,.95)'; g.strokeStyle='rgba(150,180,200,.6)'; g.lineWidth=1;
    S.steam.forEach(p=>{ g.beginPath(); g.arc(p.x,p.y,5,0,Math.PI*2); g.fill(); g.stroke(); });
    if(still && st==='boil'){ g.font='34px sans-serif'; g.textAlign='center'; g.fillText('💨', CX, T-40); }
    // nắp lạnh
    if(S.lid){ g.fillStyle='#a9c7dc'; g.fillRect(L-14, T-22, CW+28, 12); g.font='18px sans-serif'; g.textAlign='left'; g.fillText('❄️', R+18, T-14); }
    g.fillStyle='#4aa3df'; S.drops.forEach(d=>{ g.beginPath(); g.arc(d.x, d.y, d.r, 0, Math.PI*2); g.fill(); });
    // thanh nhiệt
    g.fillStyle='#fff'; g.strokeStyle='#9fb3c4'; g.lineWidth=3; g.beginPath(); g.roundRect ? g.roundRect(BAR-16, 50, 32, 260, 16) : g.rect(BAR-16,50,32,260); g.fill(); g.stroke();
    const grd=g.createLinearGradient(0,300,0,60); grd.addColorStop(0,'#7cc6f2'); grd.addColorStop(.5,'#ffd27a'); grd.addColorStop(1,'#ff8a65'); g.fillStyle=grd; g.fillRect(BAR-8, tY(S.T), 16, 300-tY(S.T));
    g.fillStyle='#ffca28'; g.beginPath(); g.arc(BAR, tY(S.T), 22, 0, Math.PI*2); g.fill(); g.strokeStyle='#fff'; g.lineWidth=4; g.stroke();
    g.font='22px sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('🔥', BAR, 34); g.fillText('❄️', BAR, 330);
    g.fillStyle='#2b3050'; g.font='800 22px ui-rounded,"Arial Rounded MT Bold",Arial,sans-serif'; g.textAlign='left';
    g.fillText(word()+(big ? ` · ${Math.round(S.T)} °C` : ''), 40, 40);
    g.font='700 18px ui-rounded,Arial,sans-serif'; g.fillText({ice:tr('Đá (thể rắn)','Ice (solid)'), water:tr('Nước (thể lỏng)','Water (liquid)'), boil:tr('Sôi – hơi nước bay lên','Boiling – steam rises')}[st], 40, 70);
  }
  /* kéo thanh nhiệt */
  const pt=e=>{ const r=cv.getBoundingClientRect(); return [(e.clientX-r.left)*WT_W/r.width, (e.clientY-r.top)*WT_H/r.height]; };
  let drag=false;
  cv.addEventListener('pointerdown', e=>{ const [x,y]=pt(e); if(Math.abs(x-BAR)<60){ drag=true; try{ cv.setPointerCapture(e.pointerId); }catch(_){} api.setT(-20+(300-y)/240*130); e.preventDefault(); } });
  cv.addEventListener('pointermove', e=>{ if(drag){ const y=pt(e)[1]; api.setT(-20+(300-y)/240*130); } });
  const up=()=>{ if(drag){ drag=false; opt.onChange && opt.onChange(api); } }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  const api={S, state, big, label:()=>word()+(big ? ` · ${Math.round(S.T)} °C` : ''),
    setT(t){ const was=state(); S.T=Math.max(-20, Math.min(110, Math.round(t))); const now=state(); S.seen.add(now); if(now!==was) opt.onState && opt.onState(now, was); kick(); },
    lid(on){ S.lid=!!on; kick(); opt.onChange && opt.onChange(api); },
    step(n){ for(let i=0;i<n;i++) tick(); dirty(); },   // cho test: chạy mô phỏng không cần chờ
    off(){ cancelAnimationFrame(raf); cancelAnimationFrame(loop); loop=0; cv.width=cv.height=0; }};
  S.seen.add(state()); draw(); return api;
}

const WT_SCENES=[{id:'states', ic:'💧', vi:'Đá, nước và hơi nước', en:'Ice, water and steam'}];
const WT_EXP = {
  mount(board, api){
    const sc=wtScene(board, {
      onState:(now)=>{ say(now==='ice' ? tr('Lạnh quá, nước đông thành đá!','So cold – the water froze into ice!')
        : now==='water' ? tr('Đá tan thành nước rồi!','The ice melted into water!') : tr('Nước sôi rồi! Hơi nước bay lên.','Boiling! Steam rises up.')); check(); },
      onChange:()=>check() });
    board.__wt=sc; stageOf(board).__wt=()=>board.__wt;
    const lidB=api.btn('🍲 '+tr('Đặt nắp lạnh','Put on a cold lid'), 'wt-lid');
    lidB.onclick=()=>{ sfx.tap(); const on=!sc.S.lid; sc.lid(on); lidB.classList.toggle('on', on); lidB.innerHTML=on ? '🍲 '+tr('Bỏ nắp','Remove lid') : '🍲 '+tr('Đặt nắp lạnh','Put on a cold lid');
      if(on) say(sc.state()==='boil' ? tr('Nhìn dưới nắp kìa!','Look under the lid!') : tr('Bé đun sôi nước rồi nhìn dưới nắp nhé!','Boil the water and watch under the lid!')); };
    let shown=false; function check(){ if(!shown && sc.S.seen.size>=3 && sc.S.lid){ shown=true; api.ready(); } }
    const t30=setTimeout(()=>{ if(!shown){ shown=true; api.ready(); } }, 30000);   // nghịch 30 giây thì cũng cho đi tiếp
    say(tr('Bé kéo thanh nhiệt lên xuống xem nước thế nào nhé!','Drag the heat bar up and down!'));
    stageOf(board).__labAuto=async()=>{ sc.setT(50); sc.setT(105); lidB.click(); sc.step(240); };
    return ()=>{ clearTimeout(t30); sc.off(); }; },
  ask:{q:tr('Giọt nước dưới nắp từ đâu ra?','Where do the drops under the lid come from?'),
    opts:[[tr('💨 Hơi nước bay lên, gặp nắp lạnh','💨 Steam rose and met the cold lid'),'steam'],[tr('❄️ Nắp tự chảy ra nước','❄️ The lid made water by itself'),'lid']]},
  why:{pic:'❄️ ➡️ 💧 ➡️ 💨 ➡️ 💧', text:tr('Đá gặp nóng thì tan thành nước. Nước sôi thì bay hơi thành hơi nước. Hơi nước gặp nắp lạnh lại đọng thành giọt nước – gọi là ngưng tụ.','Ice melts into water when warmed. Boiling water turns into steam. Steam on a cold lid turns back into drops – that is condensation.')},   // CHỜ DUYỆT
  home:{id:'wt-lid', ic:'🍲', title:tr('Giọt nước dưới nắp nồi','Drops under the pot lid'), items:[tr('Nồi nước người lớn đun','A pot of water heated by an adult'), tr('Nắp kính hoặc chiếc đĩa để trong tủ lạnh 10 phút','A glass lid or a plate chilled for 10 minutes')],
    steps:[tr('Người lớn đun nước gần sôi.','An adult heats the water.'), tr('Người lớn đặt nắp lạnh lên một lúc rồi nhấc ra.','The adult holds the cold lid over it for a moment.'), tr('Cùng con nhìn mặt dưới nắp: có giọt nước!','Look under the lid together: drops!')],
    safe:tr('Chỉ người lớn đun và cầm nắp. Bé đứng xa bếp, không chạm hơi nóng.','Only adults handle the hot pot and lid. Keep your child away from the stove and steam.')}   // CHỜ DUYỆT
};
function startWater(stage){
  return Mini.run(stage, 'water', WT_SCENES, ctx=>{
    const sc=ctx.sc, s0=session, alive=()=>session===s0 && stage.isConnected;
    const root=el('div','mg lb-game wt-game'), wrap=el('div','mg-wrap'), board=el('div','mg-board lb-board wt-board'), tray=el('div','mg-tray lb-tray');
    root.append(Mini.head(ctx, `${sc.ic} ${tr(sc.vi, sc.en)}`), wrap, tray); wrap.appendChild(board); stage.appendChild(root);
    ctx.off.push(Mini.fit(wrap, board, WT_W/WT_H));
    stage.__labAuto=null;
    (async()=>{ await mwait(300); if(!alive()) return;
      await labRun(ctx, {stage, board, tray, alive}, WT_EXP); if(!alive()) return;
      tray.innerHTML=''; stage.__step=null; ctx.done(tr('Bé biết đá, nước và hơi nước rồi!','You know ice, water and steam!')); })();
    stage.__auto=async()=>{ for(let g=0; g<40 && !stage.querySelector('.mg-done'); g++){ if(stage.__step){ const f=stage.__step; stage.__step=null; await f(); } await mwait(200); } };
  });
}
GAMES.water = {ic:'💧', vi:'Đá, nước và hơi nước', en:'Ice, water and steam', bg:'#4fa3d1', start:startWater, mascot:false};
