'use strict';
/* =========================================================
   🔬 KHUNG THÍ NGHIỆM (bản 251, KH1) – labRun(ctx, parts, exp): 4 bước
     1. Dự đoán: 2–3 tranh để chọn (chọn gì cũng được thử, không chấm)
     2. Thử: exp.mount(board, api) gắn mô phỏng; xong khi đủ thao tác hoặc bé chạm "Xong rồi"
     3. Vì sao: 1 câu + 1 hình, gấu đọc
     4. 🏠 Làm thật ở nhà: thẻ vật liệu, các bước, lưu ý an toàn; nút "Lưu cho bố mẹ" → LabHome (khoá labHome, theo bé)
   Không nút "nộp", không âm sai, không màu đỏ báo sai. Màn kết tự đi tiếp (Mini.finish).
   Lời "Vì sao" và thẻ ở nhà: CHỜ DUYỆT.
   Trò đầu tiên: 🔦 Ánh sáng và bóng (cửa Khám phá, tiền tố CSS lb-). Lớp 1–5 chơi được; chỉ nói "to hơn / nhỏ hơn", không số đo.
   ========================================================= */
const LabHome = {
  MAX:20,
  list(){ const a=store.get('labHome', []); return Array.isArray(a) ? a.filter(x=>x && x.id) : []; },
  has(id){ return this.list().some(x=>x.id===id); },
  add(card){ const a=this.list().filter(x=>x.id!==card.id); a.unshift({id:card.id, ic:card.ic, title:card.title, items:card.items, steps:card.steps, safe:card.safe, at:Date.now()}); store.set('labHome', a.slice(0, this.MAX)); }
};

/* chạy 4 bước; trả về Promise xong khi bé qua bước "Làm thật ở nhà" */
function labRun(ctx, parts, exp){
  const {stage, board, tray, alive} = parts;
  const step=n=>{ ctx.save({step:n}); stage.__labStep=n; };
  const btn=(html, cls)=>{ const b=el('button','lb-opt'+(cls?' '+cls:''), html); tray.appendChild(b); return b; };
  const from = ctx.prog && ctx.prog.step ? ctx.prog.step : 0;
  return (async()=>{
    /* 1. dự đoán */
    if(from<=0 && exp.predict){ step(0);
      board.innerHTML=''; board.appendChild(el('div','lb-predict', `<div class="lb-pq">🤔 ${exp.predict.q}</div>`));
      await new Promise(done=>{ tray.innerHTML=''; say(exp.predict.say || exp.predict.q);
        exp.predict.opts.forEach(([html, k])=>{ const b=btn(html, 'lb-pick'); b.onclick=()=>{ sfx.tap(); stage.__guess=k; done(); }; });
        stage.__step=async()=>{ const b=tray.querySelector('.lb-pick'); if(b) b.click(); }; });
      if(!alive()) return; }
    /* 2. thử */
    if(from<=1){ step(1); tray.innerHTML=''; board.innerHTML='';
      await new Promise(done=>{ let fin=false; const finish=()=>{ if(fin) return; fin=true; done(); };
        const api={tray, btn, say, finish, ready:()=>{ if(tray.querySelector('.lb-done')) return; const b=btn('✅ '+tr('Xong rồi','Done'), 'lb-done'); b.onclick=()=>{ sfx.tap(); finish(); }; }};
        const off=exp.mount(board, api); if(typeof off==='function') ctx.off.push(off);
        stage.__step=async()=>{ if(stage.__labAuto) await stage.__labAuto(); finish(); }; });
      if(!alive()) return; }
    /* GC5f: câu hỏi mở SAU khi bé đã nghịch (giàn đỡ ngầm) – chọn tranh, không chấm */
    if(from<=1 && exp.ask){ tray.innerHTML='';
      board.innerHTML=''; board.appendChild(el('div','lb-predict', `<div class="lb-pq">🤔 ${exp.ask.q}</div>`));
      await new Promise(done=>{ say(exp.ask.q);
        exp.ask.opts.forEach(([html, k])=>{ const b=btn(html, 'lb-pick'); b.onclick=()=>{ sfx.tap(); stage.__guess=k; done(); }; });
        stage.__step=async()=>{ const b=tray.querySelector('.lb-pick'); if(b) b.click(); }; });
      if(!alive()) return; }
    /* 3. vì sao */
    if(from<=2){ step(2); tray.innerHTML=''; board.innerHTML='';
      board.appendChild(el('div','lb-why', `<div class="lb-whypic">${exp.why.pic}</div><div class="lb-whyt">${exp.why.text}</div>`));
      say(exp.why.say || exp.why.text);
      await new Promise(done=>{ const b=btn('▶️ '+tr('Tiếp','Next'), 'lb-next'); b.onclick=()=>{ sfx.tap(); done(); }; stage.__step=async()=>b.click(); });
      if(!alive()) return; }
    /* 4. làm thật ở nhà */
    step(3); tray.innerHTML=''; board.innerHTML=''; const H=exp.home;
    const card=el('div','lb-home'); card.id='lbHome';
    card.innerHTML=`<div class="lb-hh">🏠 ${tr('Làm thật ở nhà','Try it at home')}: ${H.ic} ${H.title}</div>
      <div class="lb-hcols"><div><b>${tr('Cần có','You need')}</b><ul>${H.items.map(x=>`<li>${x}</li>`).join('')}</ul></div>
      <div><b>${tr('Cách làm','Steps')}</b><ol>${H.steps.map(x=>`<li>${x}</li>`).join('')}</ol></div></div>
      <div class="lb-safe">🛡️ ${H.safe}</div>`;
    board.appendChild(card);
    say(tr('Bé rủ bố mẹ làm thật ở nhà nhé!','Try it for real at home with your grown-up!'));
    await new Promise(done=>{
      const sv=btn((LabHome.has(H.id) ? '✅ ' : '💾 ')+tr('Lưu cho bố mẹ','Save for my grown-up'), 'lb-save');
      sv.onclick=()=>{ sfx.pop(); LabHome.add(H); sv.innerHTML='✅ '+tr('Đã lưu cho bố mẹ','Saved'); burstAt(sv, 6); };
      const nx=btn('🏁 '+tr('Xong','Finish'), 'lb-next'); nx.onclick=()=>{ sfx.tap(); done(); };
      stage.__step=async()=>{ sv.click(); await mwait(100); nx.click(); }; });
  })();
}

/* ---------------- 🔦 ÁNH SÁNG VÀ BÓNG ----------------
   Canvas 2D 600×360: đèn (kéo được) – đồ chơi (hình ngôi nhà) – bức tường. Bóng = chiếu các đỉnh của hình từ điểm đèn lên tường.
   Chỉ vẽ lại khi có thay đổi (requestAnimationFrame một lần). */
const LB_W=600, LB_H=360, LB_OX=300, LB_WALL=470;
const LB_SHAPE=[[-30,30],[-30,-6],[0,-32],[30,-6],[30,30]];   // ngôi nhà nhỏ, toạ độ quanh tâm đồ chơi
const LB_MATS={wood:{ic:'🚪', vi:'Gỗ', en:'Wood', fill:'#b07a4a', a:0.82}, paper:{ic:'📄', vi:'Giấy mờ', en:'Tracing paper', fill:'#f4eedd', a:0.3}, glass:{ic:'🔍', vi:'Kính trong', en:'Clear glass', fill:'rgba(170,215,240,.35)', a:0}};
function lbScene(board, opt){
  const cv=document.createElement('canvas'); cv.className='lb-cv'; board.appendChild(cv);
  const dpr=Math.min(2, window.devicePixelRatio||1); cv.width=LB_W*dpr; cv.height=LB_H*dpr; const g=cv.getContext('2d'); g.scale(dpr, dpr);
  const S={lx:120, ly:180, oy:200, mat:opt.mat||'wood', eye:!!opt.eye, look:false, t:0};
  const proj=([x,y])=>{ const px=LB_OX+x, py=S.oy+y, k=(LB_WALL-S.lx)/(px-S.lx); return [LB_WALL, S.ly+(py-S.ly)*k]; };
  const shadow=()=>{ const ys=LB_SHAPE.map(p=>proj(p)[1]); return {top:Math.min(...ys), bot:Math.max(...ys), h:Math.max(...ys)-Math.min(...ys), a:LB_MATS[S.mat].a}; };
  let raf=0; const dirty=()=>{ if(!raf) raf=requestAnimationFrame(draw); };
  function draw(){ raf=0;
    g.clearRect(0,0,LB_W,LB_H);
    g.fillStyle='#2f3550'; g.fillRect(0,0,LB_W,LB_H);                       // phòng tối
    g.fillStyle='#eae6dc'; g.fillRect(LB_WALL,0,LB_W-LB_WALL,LB_H);        // tường
    g.fillStyle='#3d4466'; g.fillRect(0,LB_H-40,LB_WALL,40);                // mặt bàn
    // vùng sáng: chùm từ đèn tới tường
    const sh=shadow();
    g.save(); g.globalAlpha=.22; g.fillStyle='#ffe9a8'; g.beginPath(); g.moveTo(S.lx+14, S.ly); g.lineTo(LB_WALL, S.ly-200); g.lineTo(LB_WALL, S.ly+200); g.closePath(); g.fill(); g.restore();
    g.fillStyle='#fff7d6'; g.fillRect(LB_WALL, Math.max(0,S.ly-200), LB_W-LB_WALL, 400);
    // bóng trên tường (hình chiếu, đậm nhạt theo vật liệu)
    if(sh.a>0){ g.save(); g.globalAlpha=sh.a; g.fillStyle='#262a3d'; g.beginPath();
      const P=LB_SHAPE.map(p=>proj(p)), mid=(sh.top+sh.bot)/2, k=sh.h/62;
      LB_SHAPE.forEach(([x,y],i)=>{ const X=LB_WALL+(LB_W-LB_WALL)/2+x*k*0.45, Y=P[i][1]; i ? g.lineTo(X,Y) : g.moveTo(X,Y); }); g.closePath(); g.fill(); g.restore(); void mid; }
    // tia sáng từ đèn tới đỉnh và chân đồ chơi rồi tới tường
    g.save(); g.strokeStyle='rgba(255,214,90,.9)'; g.lineWidth=2.5; g.setLineDash([8,7]);
    [LB_SHAPE[2], LB_SHAPE[0]].forEach(p=>{ const q=proj(p); g.beginPath(); g.moveTo(S.lx+14, S.ly); g.lineTo(LB_OX+p[0], S.oy+p[1]); g.lineTo(...q); g.stroke(); });
    g.restore();
    // đồ chơi
    const M=LB_MATS[S.mat]; g.save(); g.fillStyle=M.fill; g.strokeStyle='#f4f1ea'; g.lineWidth=3; g.beginPath();
    LB_SHAPE.forEach(([x,y],i)=>i ? g.lineTo(LB_OX+x, S.oy+y) : g.moveTo(LB_OX+x, S.oy+y)); g.closePath(); g.fill(); g.stroke(); g.restore();
    g.fillStyle='#9aa0c0'; g.fillRect(LB_OX-4, S.oy+30, 8, LB_H-40-S.oy-30);
    // mắt + tia từ vật tới mắt (sửa hiểu lầm "ánh sáng đi từ mắt ra")
    if(S.eye){ const ex=420, ey=310; g.font='40px sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('👁️', ex, ey);
      if(S.look){ g.save(); g.strokeStyle='rgba(120,220,255,.95)'; g.lineWidth=3; g.setLineDash([10,8]); g.lineDashOffset=-S.t;
        g.beginPath(); g.moveTo(S.lx+14, S.ly); g.lineTo(LB_OX+20, S.oy-14); g.stroke();
        g.beginPath(); g.moveTo(LB_OX+20, S.oy-14); g.lineTo(ex-12, ey-18); g.stroke();
        g.fillStyle='rgba(120,220,255,.95)'; const an=Math.atan2(ey-18-(S.oy-14), ex-12-(LB_OX+20)); g.beginPath(); g.moveTo(ex-12, ey-18); g.lineTo(ex-12-16*Math.cos(an-.45), ey-18-16*Math.sin(an-.45)); g.lineTo(ex-12-16*Math.cos(an+.45), ey-18-16*Math.sin(an+.45)); g.fill(); g.restore(); } }
    // đèn pin
    g.save(); g.translate(S.lx, S.ly); g.fillStyle='#ffca28'; g.beginPath(); g.roundRect ? g.roundRect(-34,-13,44,26,6) : g.rect(-34,-13,44,26); g.fill();
    g.fillStyle='#fff3c4'; g.beginPath(); g.moveTo(10,-17); g.lineTo(18,-17); g.lineTo(18,17); g.lineTo(10,17); g.fill();
    g.strokeStyle='#ffffff'; g.lineWidth=2; g.beginPath(); g.arc(-12,0,30,0,Math.PI*2); g.setLineDash([4,6]); g.stroke(); g.restore();
  }
  /* kéo đèn: trái – phải (xa – gần), lên – xuống */
  const pt=e=>{ const r=cv.getBoundingClientRect(); return [(e.clientX-r.left)*LB_W/r.width, (e.clientY-r.top)*LB_H/r.height]; };
  let drag=false;
  cv.addEventListener('pointerdown', e=>{ const [x,y]=pt(e); if(Math.hypot(x-S.lx, y-S.ly)<70){ drag=true; try{ cv.setPointerCapture(e.pointerId); }catch(_){} e.preventDefault(); } });
  cv.addEventListener('pointermove', e=>{ if(!drag) return; const [x,y]=pt(e); api.setLamp(x, y); });
  const up=()=>{ if(drag){ drag=false; opt.onMove && opt.onMove(S, shadow()); } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  let anim=0; const spin=()=>{ S.t+=2; dirty(); anim=S.look ? requestAnimationFrame(spin) : 0; };
  const api={S, shadow, dirty,
    setLamp(x, y){ S.lx=Math.max(50, Math.min(LB_OX-80, x)); S.ly=Math.max(60, Math.min(LB_H-70, y)); dirty(); },
    setMat(m){ S.mat=m; dirty(); },
    look(on){ S.look=on; if(on && !anim) spin(); dirty(); },
    off(){ cancelAnimationFrame(raf); cancelAnimationFrame(anim); anim=0; }};
  draw(); return api;
}

const LB_SCENES = [
  {id:'size', ic:'🔦', vi:'Bóng to hay nhỏ?', en:'Big or small shadow?'},
  {id:'stuff', ic:'🔍', vi:'Vật nào có bóng?', en:'Which things make shadows?'},
  {id:'eye', ic:'👁️', vi:'Vì sao mình nhìn thấy?', en:'How do we see?'}
];
const LB_EXP = {
  size:{
    predict:{q:tr('Đưa đèn pin lại gần đồ chơi thì bóng trên tường to hơn hay nhỏ hơn?','Move the torch closer to the toy. Does the shadow get bigger or smaller?'),
      opts:[[tr('🔼 To hơn','🔼 Bigger'),'big'],[tr('🔽 Nhỏ hơn','🔽 Smaller'),'small']]},
    mount(board, api){ let near=false, far=false, last=null; const say2=t=>say(t);
      const sc=lbScene(board, {mat:'wood', onMove:(S, sh)=>{ if(last!=null){ if(sh.h>last+6) say2(tr('Bóng to hơn!','Bigger!')); else if(sh.h<last-6) say2(tr('Bóng nhỏ hơn!','Smaller!')); }
          last=sh.h; if(S.lx>=LB_OX-110) near=true; if(S.lx<=110) far=true; if(near && far) api.ready(); }});
      last=sc.shadow().h; board.__lb=sc;
      say(tr('Bé kéo đèn pin lại gần, rồi ra xa đồ chơi xem bóng thế nào nhé!','Drag the torch close to the toy, then far away!'));
      stageOf(board).__labAuto=async()=>{ sc.setLamp(LB_OX-90, 180); await mwait(80); sc.setLamp(60, 180); };
      return ()=>sc.off(); },
    why:{pic:'🔦➡️🏠➡️🧱', text:tr('Đèn càng gần đồ chơi thì đồ chơi che càng nhiều ánh sáng, nên bóng càng to. Đèn ra xa thì bóng nhỏ lại.','The closer the torch, the more light the toy blocks, so the shadow grows. Move it away and the shadow shrinks.')},   // CHỜ DUYỆT
    home:{id:'lb-size', ic:'🔦', title:tr('Bóng to, bóng nhỏ','Big and small shadows'), items:[tr('Đèn pin','A torch'), tr('Một con thú bông hoặc đồ chơi nhỏ','A soft toy'), tr('Bức tường trắng, phòng tối','A white wall in a dark room')],
      steps:[tr('Đặt đồ chơi cách tường một gang tay.','Put the toy a hand-span from the wall.'), tr('Chiếu đèn từ xa, rồi đưa đèn lại gần từ từ.','Shine the torch from far, then move it closer.'), tr('Hỏi con: bóng to lên hay nhỏ lại?','Ask: is the shadow growing or shrinking?')],
      safe:tr('Không chiếu đèn vào mắt.','Never shine the torch into eyes.')}   // CHỜ DUYỆT
  },
  stuff:{
    predict:{q:tr('Chiếu đèn vào tấm kính trong. Tấm kính có bóng không?','Shine the torch on clear glass. Does it make a shadow?'),
      opts:[[tr('👍 Có bóng','👍 Yes'),'yes'],[tr('👎 Không có bóng','👎 No'),'no']]},
    mount(board, api){ const sc=lbScene(board, {mat:'wood'}); board.__lb=sc; const tried=new Set();
      Object.entries(LB_MATS).forEach(([k,M])=>{ const b=api.btn(`${M.ic} ${tr(M.vi,M.en)}`, 'lb-mat'); b.dataset.k=k;
        b.onclick=()=>{ sfx.tap(); sc.setMat(k); tried.add(k); api.tray.querySelectorAll('.lb-mat').forEach(x=>x.classList.toggle('on', x===b));
          say(k==='glass' ? tr('Kính trong cho ánh sáng đi qua, gần như không có bóng!','Clear glass lets light through – almost no shadow!')
            : k==='paper' ? tr('Giấy mờ cho một ít ánh sáng đi qua, bóng nhạt.','Tracing paper lets some light through – a pale shadow.')
            : tr('Gỗ chặn ánh sáng, bóng đậm.','Wood blocks the light – a dark shadow.'));
          if(tried.size>=3) api.ready(); }; });
      say(tr('Bé chạm từng vật: gỗ, giấy mờ, kính trong, xem bóng thế nào nhé!','Try wood, paper and glass!'));
      stageOf(board).__labAuto=async()=>{ for(const b of api.tray.querySelectorAll('.lb-mat')){ b.click(); await mwait(60); } };
      return ()=>sc.off(); },
    why:{pic:'🚪⬛ 📄▫️ 🔍⬜', text:tr('Vật chặn ánh sáng thì có bóng. Gỗ chặn hết nên bóng đậm, giấy mờ chặn một ít nên bóng nhạt, kính trong cho ánh sáng đi qua nên gần như không có bóng.','Things that block light make shadows. Wood blocks it all, paper some, clear glass lets it through.')},   // CHỜ DUYỆT
    home:{id:'lb-stuff', ic:'🔍', title:tr('Vật nào có bóng?','Which things make shadows?'), items:[tr('Đèn pin','A torch'), tr('Quyển sách, tờ giấy ăn, cốc nhựa trong','A book, a tissue, a clear plastic cup')],
      steps:[tr('Lần lượt chiếu đèn vào từng đồ vật.','Shine the torch on each thing.'), tr('Cùng con xếp: bóng đậm, bóng nhạt, gần như không có bóng.','Sort: dark, pale, almost none.')],
      safe:tr('Dùng cốc nhựa, không dùng cốc thuỷ tinh dễ vỡ.','Use a plastic cup, not breakable glass.')}   // CHỜ DUYỆT
  },
  eye:{
    predict:{q:tr('Mình nhìn thấy đồ chơi là nhờ đâu?','How do we see the toy?'),
      opts:[[tr('👁️➡️ Mắt chiếu ra','👁️➡️ Light comes out of our eyes'),'eye'],[tr('🔦➡️🏠➡️👁️ Ánh sáng từ đèn chiếu vào vật rồi tới mắt','🔦➡️🏠➡️👁️ Light goes from the torch to the toy to our eyes'),'light']]},
    mount(board, api){ const sc=lbScene(board, {mat:'wood', eye:true}); board.__lb=sc;
      const b=api.btn('👁️ '+tr('Nhìn','Look'), 'lb-look'); b.onclick=()=>{ sfx.tap(); sc.look(true); b.classList.add('on');
        say(tr('Ánh sáng đi từ đèn tới đồ chơi, rồi dội từ đồ chơi tới mắt mình. Vì thế mình nhìn thấy!','Light goes from the torch to the toy, then bounces into our eyes!')); later(()=>api.ready(), 900); };
      say(tr('Bé chạm nút Nhìn để xem ánh sáng đi đường nào nhé!','Tap Look to see where the light goes!'));
      stageOf(board).__labAuto=async()=>{ b.click(); await mwait(50); };
      return ()=>sc.off(); },
    why:{pic:'🔦➡️🏠➡️👁️', text:tr('Mắt không chiếu ra ánh sáng. Mình nhìn thấy đồ vật khi ánh sáng từ đèn (hay Mặt Trời) chiếu vào đồ vật rồi đi vào mắt. Trong phòng tối hẳn thì không nhìn thấy gì.','Our eyes do not shine light. We see things when light from a lamp or the Sun bounces off them into our eyes.')},   // CHỜ DUYỆT
    home:{id:'lb-eye', ic:'👁️', title:tr('Phòng tối hẳn có thấy gì không?','Can you see in total darkness?'), items:[tr('Một phòng kéo kín rèm','A room with curtains closed'), tr('Đèn pin','A torch')],
      steps:[tr('Tắt đèn, kéo rèm, cùng con nhìn quanh.','Lights off, curtains closed, look around together.'), tr('Bật đèn pin chiếu vào một đồ vật: giờ con thấy nó chưa?','Turn the torch on a toy: can you see it now?')],
      safe:tr('Bố mẹ ở cạnh con, không để con đi lại trong phòng tối.','Stay next to your child; do not walk around in the dark.')}   // CHỜ DUYỆT
  }
};
const stageOf = node => node.closest('#stage') || document.getElementById('stage');

function startLight(stage){
  return Mini.run(stage, 'light', LB_SCENES, ctx=>{
    const sc=ctx.sc, s0=session, alive=()=>session===s0 && stage.isConnected;
    const root=el('div','mg lb-game'), wrap=el('div','mg-wrap'), board=el('div','mg-board lb-board'), tray=el('div','mg-tray lb-tray');
    root.append(Mini.head(ctx, `${sc.ic} ${tr(sc.vi, sc.en)}`), wrap, tray); wrap.appendChild(board); stage.appendChild(root);
    ctx.off.push(Mini.fit(wrap, board, LB_W/LB_H));
    stage.__labAuto=null; stage.__lb=()=>board.__lb;
    (async()=>{ await mwait(300); if(!alive()) return;
      await labRun(ctx, {stage, board, tray, alive}, LB_EXP[sc.id]); if(!alive()) return;
      tray.innerHTML=''; stage.__step=null;
      ctx.done({size:tr('Bé biết bóng to, bóng nhỏ rồi!','You know big and small shadows!'), stuff:tr('Bé biết vật nào có bóng rồi!','You know which things make shadows!'), eye:tr('Bé biết vì sao mình nhìn thấy rồi!','You know how we see!')}[sc.id]); })();
    stage.__auto=async()=>{ for(let g=0; g<40 && !stage.querySelector('.mg-done'); g++){ if(stage.__step){ const f=stage.__step; stage.__step=null; await f(); } await mwait(200); } };
  });
}
GAMES.light = {ic:'🔦', vi:'Ánh sáng và bóng', en:'Light and shadow', bg:'#5c6bc0', start:startLight, mascot:false};
