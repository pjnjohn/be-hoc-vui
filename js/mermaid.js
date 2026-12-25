'use strict';
/* =========================================================
   🧜‍♀️ NÀNG TIÊN CÁ (bản 391, cửa Đóng vai → Xe và phiêu lưu). Chơi tự do: không đồng hồ, không thua, không có gì làm đau ai.
   - Bé chạm hoặc kéo ngón tay, nàng tiên cá bơi theo (bơi mượt, quay mặt theo hướng bơi, bong bóng bay theo đuôi).
   - Báu vật trôi lơ lửng: vỏ sò, sao biển, viên ngọc, bông hoa biển, chìa khoá, vương miện. Bơi tới là nhặt, món nào cũng đọc tên Việt – Anh.
   - Bạn cá nhờ việc (không bắt buộc): "nhặt 3 vỏ sò" (đếm to 1, 2, 3) hoặc "đưa rùa con về với mẹ" (chạm rùa con, nó bơi theo, dẫn tới chỗ rùa mẹ).
   - Thế giới đổi theo việc bé làm: xong mỗi việc, vườn lâu đài dưới đáy biển mọc thêm một món (tối đa 12), lưu theo bé.
   - Bạn bạch tuộc bơi ngang: chạm vào thì bạn cười, phun một làn mực rồi bơi đi (không mất gì).
   - Bé tự chọn màu vòng sáng và bong bóng của nàng tiên cá (5 màu) ở hàng nút dưới màn chơi.
   - Lưu theo bé: mermaid {deco, got, hue}. Vòng lặp rAF dừng hẳn khi rời trò; tab ẩn thì đứng yên. Lời: CHỜ DUYỆT.
   ========================================================= */
const NTC_ITEMS = [['🐚','vỏ sò','shell'],['⭐','sao biển','starfish'],['💎','viên ngọc','gem'],['🌸','hoa biển','sea flower'],['🔑','chìa khoá','key'],['👑','vương miện','crown']];
const NTC_DECO = ['🏰','🌺','🐚','⛲','🌷','💎','🎏','🌸','🔱','🏮','👑','🌟'];
const NTC_COL = ['#ffffff','#ffc2d6','#ffe59a','#b9f0c8','#d5c4ff'];
function startMermaid(stage){
  const lv=typeof levelNum==='function' ? levelNum() : 0, calm=()=>typeof isCalm==='function' && isCalm();
  const root=el('div','ntc'), want=el('button','ntc-want'), field=el('div','ntc-field'), bar=el('div','ntc-bar');
  field.innerHTML='<div class="ntc-rays"></div><div class="ntc-bg"></div><div class="ntc-sand"></div><div class="ntc-garden"></div>';
  const bgBox=field.querySelector('.ntc-bg'), garden=field.querySelector('.ntc-garden');
  [['🌿',6,95,1.7,'sway'],['🌿',30,96,1.2,'sway'],['🌿',68,96,1.4,'sway'],['🌿',94,95,1.8,'sway'],['',18,98,.3,'rise'],['',44,98,.2,'rise'],['',62,98,.34,'rise'],['',86,98,.24,'rise']].forEach((d,i)=>{ const n=el('span','ntc-d'+(d[4] ? ' ntc-d-'+d[4] : '')+(d[0] ? '' : ' ntc-bub'), d[0]); n.style.left=d[1]+'%'; n.style.top=d[2]+'%'; n.style.setProperty('--k', d[3]); n.style.animationDelay=(-i*1.3)+'s'; n.style.animationDuration=d[4]==='rise' ? (6+i*.7)+'s' : (3+i*.35)+'s'; bgBox.appendChild(n); });
  const me=el('div','ntc-me','<span class="ntc-e">🧜‍♀️</span>'), octo=el('button','ntc-octo','<span>🐙</span>'), baby=el('button','ntc-baby','🐢'), mum=el('div','ntc-mum','🐢');
  octo.setAttribute('aria-label', tr('Bạch tuộc','Octopus')); baby.setAttribute('aria-label', tr('Rùa con','Baby turtle')); baby.hidden=true; mum.hidden=true;
  field.append(mum, baby, octo, me); root.append(want, field, bar); stage.appendChild(root);

  const D=Object.assign({deco:0, got:0, hue:0}, store.get('mermaid', {})||{});
  const save=()=>store.set('mermaid', {deco:D.deco, got:D.got, hue:D.hue});
  const S={W:0, H:0, u:60, x:0, y:0, tx:0, ty:0, face:1, items:[], q:null, qn:0, now:0, trailT:0, sayT:0, octo:{x:-200, y:0, vx:0, t:6, st:'wait'}, baby:{x:0, y:0, on:false}, D};
  stage.__ntc=S;
  let alive=true, raf=0, last=0;

  function drawBar(){ bar.innerHTML=`<span class="ntc-cnt">🧺 ${D.got}</span>`; NTC_COL.forEach((c,i)=>{ const b=el('button','ntc-hue'+(D.hue===i ? ' on' : ''), '<i></i>'); b.firstChild.style.background=c; b.setAttribute('aria-label', tr('Màu vòng sáng '+(i+1),'Glow colour '+(i+1))); b.onclick=()=>{ sfx.tap(); D.hue=i; save(); drawBar(); animateOnce(me,'ntc-spin'); if(!calm()) burstAt(me, 6, ['✨','💫']); }; bar.appendChild(b); }); root.style.setProperty('--c', NTC_COL[D.hue]||NTC_COL[0]); }
  function drawGarden(newI){ garden.innerHTML=''; for(let i=0;i<Math.min(D.deco, NTC_DECO.length);i++){ const n=el('span','ntc-g'+(i===newI ? ' new' : '')+(i===0 ? ' big' : ''), NTC_DECO[i]); n.style.left=(i===0 ? 50 : [50,14,84,30,68,6,94,40,60,22,76,90][i])+'%'; n.style.animationDelay=(i*.3)+'s'; garden.appendChild(n); } }
  function size(){ const b=field.getBoundingClientRect(); if(!b.width) return; const k=S.W ? b.width/S.W : 1, kh=S.H ? b.height/S.H : 1; S.W=b.width; S.H=b.height; S.u=Math.max(36, Math.min(S.W*.14, S.H*.13, 92)); field.style.setProperty('--u', S.u+'px'); field.style.setProperty('--fh', S.H+'px');
    if(!S.x){ S.x=S.tx=S.W*.5; S.y=S.ty=S.H*.45; } else { S.x*=k; S.tx*=k; S.y*=kh; S.ty*=kh; } S.items.forEach(it=>{ it.x*=k; it.y0*=kh; }); }

  /* ---------- báu vật ---------- */
  function put(ti, x, y){ const a=NTC_ITEMS[ti!=null ? ti : Math.floor(Math.random()*NTC_ITEMS.length)], n=el('div','ntc-it', a[0]); field.insertBefore(n, mum);
    const it={a, n, x:x!=null ? x : S.W*(.08+Math.random()*.84), y0:y!=null ? y : S.H*(.1+Math.random()*.6), ph:Math.random()*6, t:0}; it.y=it.y0; S.items.push(it); return it; }
  function fillItems(){ const N=lv<=0 ? 6 : 7; let guard=0; while(S.items.length<N && guard++<20){ const q=S.q, need=q && q.type==='pick' && !S.items.some(it=>it.a===q.a) ? NTC_ITEMS.indexOf(q.a) : (q && q.type==='pick' && Math.random()<.45 ? NTC_ITEMS.indexOf(q.a) : null); const it=put(need); if(Math.hypot(it.x-S.x, it.y-S.y)<S.u*1.6){ it.x=(it.x+S.W*.5)%S.W; } } }
  function label(x, y, t){ const n=el('div','ntc-lab', t); n.style.left=Math.max(60, Math.min(S.W-60, x))+'px'; n.style.top=Math.max(30, y)+'px'; field.appendChild(n); setTimeout(()=>n.remove(), 1500); }
  function take(it){ it.gone=true; it.n.remove(); D.got=Math.min(9999, D.got+1); save(); bar.firstChild.textContent=`🧺 ${D.got}`; sfx.pop(); tone(880, .08, 'sine', .05, .1); label(it.x, it.y-S.u*.5, `${it.a[1]} · ${it.a[2]}`); track(true, it.a[2], tr(it.a[1], it.a[2]), it.a[0]); if(!calm()) burst(field.getBoundingClientRect().left+it.x, field.getBoundingClientRect().top+it.y, 5, ['✨','💫']);
    const q=S.q; if(q && q.type==='pick' && q.a===it.a && q.k<q.n){ q.k++; drawWant(); animateOnce(want,'pulse1'); if(q.k>=q.n) questDone(); else say(String(q.k)); }
    else if(S.now-S.sayT>2000){ S.sayT=S.now; say(biSay(it.a[1], it.a[2])); } }

  /* ---------- việc bạn cá nhờ ---------- */
  function newQuest(kind){ S.qn++; const turtle=kind ? kind==='turtle' : S.qn%3===0;
    if(turtle){ S.q={type:'turtle'}; S.baby.on=false; S.baby.x=S.W*.12; S.baby.y=S.H*.3; baby.hidden=false; mum.hidden=false; baby.classList.remove('with'); if(Math.hypot(S.baby.x-S.x, S.baby.y-S.y)<S.u*2){ S.baby.y=S.H*.62; } }
    else { const a=NTC_ITEMS[Math.floor(Math.random()*(lv<=0 ? 4 : NTC_ITEMS.length))]; S.q={type:'pick', a, n:lv<=0 ? 2+Math.floor(Math.random()*2) : 3+Math.floor(Math.random()*3), k:0}; fillItems(); }
    drawWant(); }
  function drawWant(){ const q=S.q; if(!q) return; want.innerHTML=q.type==='turtle' ? `<span class="ntc-wb">🐠</span><span class="ntc-wt">${tr('Đưa rùa con về với mẹ','Take baby turtle to its mum')}</span><span class="ntc-we">🐢</span>` : `<span class="ntc-wb">🐠</span><span class="ntc-wt">${tr('Nhặt giúp mình','Please collect')}</span><span class="ntc-we">${q.a[0]}</span>`+(lv>=1 ? `<b>${lv>=3 ? q.a[2] : tr(q.a[1], q.a[2])}</b>` : '')+`<i>${q.k}/${q.n}</i>`; }
  const sayWant=()=>{ const q=S.q; if(!q) return; say(q.type==='turtle' ? tr('Rùa con bị lạc. Con chạm vào rùa con rồi dẫn bạn về với mẹ nhé!','Baby turtle is lost. Touch it, then lead it back to its mum!') : [tr(`Con nhặt giúp bạn cá ${q.n}`, `Please collect ${q.n}:`)].concat(biSay(q.a[1], q.a[2]))); };
  want.onclick=e=>{ e.stopPropagation(); sfx.tap(); sayWant(); };
  function questDone(){ const q=S.q; S.q=null; addStar(); sfx.win(); if(typeof markToday==='function') markToday('mermaid'); let grew=-1; if(D.deco<NTC_DECO.length){ grew=D.deco; D.deco++; save(); } drawGarden(grew); if(!calm()) burstAt(garden, 14, ['✨','🌟','💫']);
    say(q.type==='turtle' ? tr('Rùa con về với mẹ rồi! Vườn lâu đài có thêm một món mới.','Baby turtle is home! The castle garden has something new.') : tr(`Đủ ${q.n} rồi! Vườn lâu đài có thêm một món mới.`, `That makes ${q.n}! The castle garden has something new.`));
    later(()=>{ baby.hidden=true; mum.hidden=true; newQuest(); sayWant(); }, 3200); }

  /* ---------- điều khiển ---------- */
  const at=e=>{ const b=field.getBoundingClientRect(); S.tx=Math.max(S.u*.5, Math.min(S.W-S.u*.5, e.clientX-b.left)); S.ty=Math.max(S.u*.6, Math.min(S.H-S.u*.7, e.clientY-b.top)); };
  let down=false; field.addEventListener('pointerdown', e=>{ e.preventDefault(); down=true; at(e); }); field.addEventListener('pointermove', e=>{ if(down) at(e); });
  const up=()=>{ down=false; }; window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  function tickle(){ const o=S.octo; if(o.st!=='swim') return; o.st='flee'; o.vx*=3.2; sfx.giggle(); animateOnce(octo,'ntc-wob'); const ink=el('div','ntc-ink'); ink.style.left=o.x+'px'; ink.style.top=o.y+'px'; field.appendChild(ink); setTimeout(()=>ink.remove(), 1400); label(o.x, o.y-S.u*.6, tr('Hi hi, nhột quá!','Hee hee, that tickles!')); }
  octo.addEventListener('pointerdown', e=>{ e.stopPropagation(); tickle(); });
  baby.addEventListener('pointerdown', e=>{ e.stopPropagation(); S.tx=S.baby.x; S.ty=S.baby.y; });
  S.go=(x, y)=>{ S.tx=x; S.ty=y; }; S.put=put; S.quest=k=>{ baby.hidden=true; mum.hidden=true; newQuest(k); }; S.tickle=tickle;

  function loop(now){ if(!alive) return; raf=requestAnimationFrame(loop); if(document.visibilityState!=='visible'){ last=now; return; } const dt=Math.min(.05, (now-last)/1000||.016); last=now; S.now=now; if(!S.W) size(); if(!S.W) return;
    /* nàng tiên cá bơi về chỗ ngón tay */
    const dx=S.tx-S.x, dy=S.ty-S.y, d=Math.hypot(dx, dy), sp=Math.min(d*5, S.W*.75+S.H*.2), mv=d>1 ? Math.min(d, sp*dt) : 0; if(mv){ S.x+=dx/d*mv; S.y+=dy/d*mv; if(Math.abs(dx)>4) S.face=dx>0 ? 1 : -1; }
    const bob=calm() ? 0 : Math.sin(now/520)*S.u*.06, tilt=mv ? Math.max(-18, Math.min(18, dy/Math.max(d, 1)*22)) : 0;
    me.style.transform=`translate(${S.x}px, ${S.y+bob}px) translate(-50%,-50%) scaleX(${-S.face}) rotate(${(tilt*S.face).toFixed(1)}deg)`; me.classList.toggle('swim', mv>1);
    if(mv>1 && !calm()){ S.trailT-=dt; if(S.trailT<=0){ S.trailT=.16; const b=el('div','ntc-tr'); b.style.left=(S.x-S.face*S.u*.4)+'px'; b.style.top=S.y+'px'; field.insertBefore(b, mum); setTimeout(()=>b.remove(), 900); } }
    /* báu vật trôi */
    for(const it of S.items){ it.t+=dt; it.y=it.y0+Math.sin(it.t*1.3+it.ph)*S.u*.12; it.n.style.transform=`translate(${it.x}px, ${it.y}px) translate(-50%,-50%) rotate(${Math.sin(it.t+it.ph)*10}deg)`; if(Math.hypot(it.x-S.x, it.y-S.y)<S.u*.62) take(it); }
    if(S.items.some(it=>it.gone)){ S.items=S.items.filter(it=>!it.gone); later(fillItems, 700); }
    /* bạch tuộc bơi ngang */
    const o=S.octo; if(o.st==='wait'){ o.t-=dt; if(o.t<=0){ const dir=Math.random()<.5 ? 1 : -1; o.st='swim'; o.x=dir>0 ? -S.u : S.W+S.u; o.y=S.H*(.2+Math.random()*.4); o.vx=dir*S.W*.07; } }
    else { o.x+=o.vx*dt; if(o.st==='swim' && Math.hypot(o.x-S.x, o.y-S.y)<S.u*.7) tickle(); if(o.x<-S.u*1.5 || o.x>S.W+S.u*1.5){ o.st='wait'; o.t=7+Math.random()*6; } }
    octo.style.transform=`translate(${o.x}px, ${o.y+Math.sin(now/400)*S.u*.1}px) translate(-50%,-50%)`;
    /* rùa con và rùa mẹ */
    const q=S.q; if(q && q.type==='turtle'){ const B=S.baby, mx=S.W*.86, my=S.H*.66; mum.style.transform=`translate(${mx}px, ${my+Math.sin(now/600)*4}px) translate(-50%,-50%)`;
      if(!B.on && Math.hypot(B.x-S.x, B.y-S.y)<S.u*.8){ B.on=true; baby.classList.add('with'); sfx.pop(); label(B.x, B.y-S.u*.5, tr('Rùa con bơi theo rồi!','Baby turtle is following!')); }
      if(B.on){ const fx=S.x-S.face*S.u*.75, fy=S.y+S.u*.25; B.x+=(fx-B.x)*Math.min(1, dt*3.2); B.y+=(fy-B.y)*Math.min(1, dt*3.2); if(Math.hypot(B.x-mx, B.y-my)<S.u*1.1){ B.on=false; B.x=mx-S.u*.7; B.y=my+S.u*.15; if(!calm()) burstAt(mum, 8, ['💚','💛']); questDone(); } }
      baby.style.transform=`translate(${B.x}px, ${B.y+Math.sin(now/300)*3}px) translate(-50%,-50%)`; } }

  size(); drawBar(); drawGarden(-1); newQuest('pick'); fillItems(); raf=requestAnimationFrame(t=>{ last=t; loop(t); });
  const onR=()=>size(); window.addEventListener('resize', onR);
  later(()=>{ say(tr('Con chạm vào đâu, nàng tiên cá bơi tới đó. Mình cùng đi nhặt báu vật nhé!','Touch anywhere and the mermaid swims there. Let us collect treasures!')); later(sayWant, 5200); }, 500);
  return ()=>{ alive=false; cancelAnimationFrame(raf); window.removeEventListener('resize', onR); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); stage.__ntc=null; };
}
GAMES.mermaid = {ic:'🧜‍♀️', vi:'Nàng tiên cá', en:'Mermaid', bg:'#9ad0dd', start:startMermaid, mascot:false};
