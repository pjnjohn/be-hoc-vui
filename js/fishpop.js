'use strict';
/* =========================================================
   🐡 BẮN BONG BÓNG BẮT CÁ (bản 391, cửa Đóng vai → Xe và phiêu lưu). Học cách chơi của máy "bắn cá", bỏ hết phần xu và ăn thua:
   bong bóng không giới hạn, không đồng hồ, bắn trượt không sao, cá chỉ được bọc trong bong bóng rồi nổi lên bể của bé (không ai bị đau).
   - Cá bơi ngang theo đàn, mỗi loài một dáng: tôm nhỏ bơi nhanh, cá voi to bơi chậm, cua và tôm hùm bò dưới đáy, cá heo bơi lượn sóng.
   - Bé chạm vào đâu thì ống bong bóng quay về đó và bắn; giữ ngón tay thì bắn liên tục. Cá nhỏ 1 bong bóng, cá to 2–4 (vòng bong bóng quanh cá dày dần).
   - Bất ngờ: bọc được cá nóc thì nó phồng lên, toả một vòng bong bóng trúng các bạn gần đó; bắn trúng 🌟 thì 6 bong bóng kế tiếp to gấp đôi.
   - 3 cảnh tự chọn ngay trên màn chơi: rạn san hô, biển khơi, biển đêm. Mỗi cảnh một đàn cá và một nền riêng.
   - Học: tên con vật Việt – Anh hiện ở chỗ bắt được và được đọc lên; gấu nhờ bắt n con của một loài (đếm 1/3, 2/3…), bắt loài khác vẫn được.
   - Lưu theo bé: fishGot {hình: số con}, fishScene. Vòng lặp rAF dừng hẳn khi rời trò; tab ẩn thì đứng yên. Lời: CHỜ DUYỆT.
   ========================================================= */
/* [hình, tên Việt, tên Anh, số bong bóng cần, tốc độ, cỡ, kiểu bơi: '' | 'floor' | 'wave'] */
const BC_FISH = {
  fish:['🐟','con cá','fish',1,1,.9,''], trop:['🐠','cá nhiệt đới','tropical fish',1,.9,.95,''], puff:['🐡','cá nóc','pufferfish',1,.7,1,''], shrimp:['🦐','con tôm','shrimp',1,1.5,.75,''],
  crab:['🦀','con cua','crab',1,.6,.9,'floor'], turtle:['🐢','con rùa','turtle',2,.55,1.15,''], octo:['🐙','bạch tuộc','octopus',2,.7,1.15,'wave'], squid:['🦑','con mực','squid',2,1.25,1.05,''],
  dolphin:['🐬','cá heo','dolphin',2,1.3,1.3,'wave'], shark:['🦈','cá mập','shark',3,.75,1.5,''], whale:['🐳','cá voi','whale',4,.45,1.9,''], lobster:['🦞','tôm hùm','lobster',2,.5,1,'floor']
};
const BC_SCENES = [
  {id:'reef', ic:'🏝️', vi:'Rạn san hô', en:'Coral reef', fish:['fish','trop','puff','shrimp','crab','turtle']},
  {id:'ocean', ic:'🌊', vi:'Biển khơi', en:'Open sea', fish:['fish','dolphin','squid','octo','shark','whale']},
  {id:'night', ic:'🌙', vi:'Biển đêm', en:'Night sea', fish:['squid','octo','lobster','puff','shark','shrimp']}
];
function startFishPop(stage){
  const lv=typeof levelNum==='function' ? levelNum() : 0, calm=()=>typeof isCalm==='function' && isCalm();
  const root=el('div','bca'), head=el('div','bca-head'), bS=el('button','bca-scene'), want=el('button','bca-want'), field=el('div','bca-field'), shelf=el('div','bca-shelf'), pickBox=el('div','bca-pick');
  field.innerHTML='<div class="bca-rays"></div><div class="bca-bg"></div><div class="bca-sand"></div><div class="bca-gun"><i></i><b></b></div>';
  const bgBox=field.querySelector('.bca-bg'), gun=field.querySelector('.bca-gun'); pickBox.hidden=true; field.appendChild(pickBox);
  bS.setAttribute('aria-label', tr('Chọn cảnh','Choose a scene')); head.append(bS, want); root.append(head, field, shelf); stage.appendChild(root);

  const S={W:0, H:0, u:50, fish:[], shots:[], spawnT:.3, starT:9, big:0, ang:-Math.PI/2, down:false, ax:0, ay:0, fireT:0, need:null, got:0, pick:false, now:0, sayT:0};
  stage.__bc=S;
  let sI=(+store.get('fishScene', 0)||0)%BC_SCENES.length, alive=true, raf=0, last=0;
  const got=()=>store.get('fishGot', {})||{}, cur=()=>BC_SCENES[sI];
  const MAXF=lv<=0 ? 6 : 8, SLOW=lv<=0 ? .7 : lv<=2 ? .85 : 1, BR=lv<=0 ? .36 : .28;

  function size(){ const b=field.getBoundingClientRect(); if(!b.width) return; S.W=b.width; S.H=b.height; S.u=Math.max(34, Math.min(S.W*.13, S.H*.12, 84)); field.style.setProperty('--u', S.u+'px'); field.style.setProperty('--fh', S.H+'px'); }
  function scene(){ root.setAttribute('data-scene', cur().id); bgBox.innerHTML=''; const D=[['🌿',8,96,1.6,'sway'],['🌿',24,97,1.1,'sway'],['🐚',38,97,.6,''],['🌿',70,97,1.3,'sway'],['🌿',91,96,1.7,'sway'],['',15,98,.3,'rise'],['',46,98,.2,'rise'],['',64,98,.34,'rise'],['',84,98,.24,'rise']].concat(cur().id==='night' ? [['✨',20,14,.5,'twk'],['✨',52,24,.4,'twk'],['✨',80,12,.5,'twk']] : []);
    D.forEach((d,i)=>{ const n=el('span','bca-d'+(d[4] ? ' bca-d-'+d[4] : '')+(d[0] ? '' : ' bca-bub'), d[0]); n.style.left=d[1]+'%'; n.style.top=d[2]+'%'; n.style.setProperty('--k', d[3]); n.style.animationDelay=(-i*1.3)+'s'; n.style.animationDuration=d[4]==='rise' ? (6+i*.7)+'s' : (3+i*.35)+'s'; bgBox.appendChild(n); }); }
  function clearAll(){ S.fish.forEach(f=>f.n.remove()); S.shots.forEach(b=>b.n.remove()); S.fish=[]; S.shots=[]; S.spawnT=.2; }
  function drawShelf(newE){ const g=got(), s=cur(); shelf.innerHTML='';
    s.fish.forEach(k=>{ const a=BC_FISH[k], b=el('button','bca-si'+(g[a[0]] ? ' has' : '')+(a[0]===newE ? ' new' : ''), `${a[0]}<i>${g[a[0]]||0}</i>`); b.setAttribute('aria-label', tr(a[1], a[2])); b.onclick=()=>{ animateOnce(b,'pulse1'); say(biSay(a[1], a[2])); }; shelf.appendChild(b); });
    bS.innerHTML=`<span class="bca-sic">${s.ic}</span><b>${tr(s.vi, s.en)}</b><span class="bca-car">▾</span>`; }
  function newWant(){ const a=BC_FISH[pick(cur().fish)], n=lv<=0 ? 1+Math.floor(Math.random()*2) : 2+Math.floor(Math.random()*3); S.need={a, n, k:0}; drawWant(); }
  function drawWant(){ const q=S.need; if(!q) return; want.innerHTML=`<span class="bca-wb">🐻</span><span class="bca-wt">${tr('Gấu nhờ bắt','Bear asks for')}</span>`+(lv<=2 ? `<span class="bca-we">${q.a[0]}</span>` : '')+(lv>=1 ? `<b>${lv>=3 ? q.a[2] : tr(q.a[1], q.a[2])}</b>` : '')+`<i>${q.k}/${q.n}</i>`; }
  const sayWant=()=>{ const q=S.need; if(!q) return; say([tr(`Con bắt giúp gấu ${q.n}`, `Please catch ${q.n}:`)].concat(lv>=3 ? [{lang:'en', text:q.a[2]}] : biSay(q.a[1], q.a[2]))); };
  want.onclick=e=>{ e.stopPropagation(); sfx.tap(); sayWant(); };
  function drawPick(){ pickBox.innerHTML=''; BC_SCENES.forEach((s,i)=>{ const b=el('button','bca-pc'+(i===sI ? ' on' : ''), `<span class="bca-pi">${s.ic}</span><b>${tr(s.vi, s.en)}</b><i>${s.fish.map(k=>BC_FISH[k][0]).join(' ')}</i>`); b.onclick=()=>{ sfx.tap(); openPick(false); if(i!==sI) go(i, true); }; pickBox.appendChild(b); }); }
  function openPick(on){ S.pick=on; S.down=false; if(on) drawPick(); pickBox.hidden=!on; root.classList.toggle('picking', on); }
  function go(i, talk){ sI=i; store.set('fishScene', sI); clearAll(); scene(); drawShelf(); newWant(); sfx.sparkle(); if(talk){ say(biSay(cur().vi, cur().en)); later(sayWant, 2200); } }
  bS.onclick=()=>{ sfx.tap(); openPick(!S.pick); };
  ['pointerdown','pointermove','pointerup'].forEach(k=>pickBox.addEventListener(k, e=>e.stopPropagation()));

  /* ---------- cá ---------- */
  function spawn(key, o){ const a=BC_FISH[key||pick(cur().fish)], dir=o && o.dir ? o.dir : (Math.random()<.5 ? 1 : -1), r=S.u*.5*a[5], floor=a[6]==='floor';
    const n=el('div','bca-fish', `<span class="bca-e">${a[0]}</span><em></em>`); n.style.setProperty('--d', (r*2)+'px'); field.insertBefore(n, gun);
    const f={a, n, r, dir, hp:a[3], hit:0, st:'swim', x:o && o.x!=null ? o.x : (dir>0 ? -r*1.5 : S.W+r*1.5), y0:o && o.y!=null ? o.y : (floor ? S.H-S.u*.55-r : S.H*(.1+Math.random()*.56)), vx:o && o.vx!=null ? o.vx : dir*S.W*.1*a[4]*SLOW*(.85+Math.random()*.3), ph:Math.random()*6, amp:floor ? 0 : S.u*(a[6]==='wave' ? .55 : .16), t:0};
    f.y=f.y0; n.style.setProperty('--fx', dir>0 ? -1 : 1); S.fish.push(f); return f; }
  function star(){ const r=S.u*.34, n=el('div','bca-fish bca-star', '<span class="bca-e">🌟</span>'); n.style.setProperty('--d', (r*2)+'px'); field.insertBefore(n, gun); const f={star:true, a:['🌟'], n, r, dir:1, hp:1, hit:0, st:'swim', x:S.W*(.15+Math.random()*.7), y0:-r, y:-r, vx:0, vy:S.H*.09, ph:Math.random()*6, amp:S.u*.4, t:0}; S.fish.push(f); return f; }
  function label(x, y, t){ const n=el('div','bca-lab', t); n.style.left=Math.max(60, Math.min(S.W-60, x))+'px'; n.style.top=Math.max(30, y)+'px'; field.appendChild(n); setTimeout(()=>n.remove(), 1500); }
  function ring(x, y, R){ const n=el('div','bca-ring'); n.style.left=x+'px'; n.style.top=y+'px'; n.style.setProperty('--R', (R*2)+'px'); field.appendChild(n); setTimeout(()=>n.remove(), 600); }
  function hitFish(f, chain){ if(f.st!=='swim') return; f.hit++; f.n.setAttribute('data-h', Math.min(3, f.hit)); animateOnce(f.n,'bca-wob'); tone(520+f.hit*110, .07, 'sine', 0, .12);
    if(f.star){ f.st='gone'; S.big=6; root.classList.add('big'); sfx.sparkle(); label(f.x, f.y, tr('Bong bóng to!','Big bubbles!')); if(!calm()) burst(field.getBoundingClientRect().left+f.x, field.getBoundingClientRect().top+f.y, 8); f.n.remove(); return; }
    if(f.hit<f.hp){ f.vx*=.8; return; }
    f.st='caught'; f.n.classList.add('cap'); sfx.pop(); label(f.x, f.y-f.r, `${f.a[1]} · ${f.a[2]}`);
    if(f.a===BC_FISH.puff && !chain){ const R=S.u*2.3; ring(f.x, f.y, R); sfx.boing(); S.fish.slice().forEach(o=>{ if(o!==f && o.st==='swim' && !o.star && Math.hypot(o.x-f.x, o.y-f.y)<R+o.r) hitFish(o, true); }); } }
  function collect(f){ f.st='gone'; f.n.remove(); const a=f.a, g=got(); g[a[0]]=Math.min(999, (g[a[0]]||0)+1); store.set('fishGot', g); S.got++; drawShelf(a[0]); track(true, a[2], tr(a[1], a[2]), a[0]); if(typeof markToday==='function' && S.got===5) markToday('fishpop');
    const q=S.need; let done=false; if(q && q.a===a){ q.k++; drawWant(); animateOnce(want,'pulse1'); if(q.k>=q.n){ done=true; addStar(); sfx.good(); if(!calm()) burstAt(want, 12); say([tr(`Đủ ${q.n} rồi, gấu cảm ơn con!`, `That makes ${q.n}. Bear says thank you!`)]); later(()=>{ newWant(); sayWant(); }, 2600); } }
    if(!done && S.now-S.sayT>2200){ S.sayT=S.now; say(biSay(a[1], a[2])); } }

  /* ---------- bắn ---------- */
  const GX=()=>S.W/2, GY=()=>S.H-S.u*.5;
  function fire(x, y){ if(S.pick || !S.W) return; const dx=x-GX(), dy=Math.min(-S.u*.3, y-GY()), d=Math.hypot(dx, dy)||1; S.ang=Math.atan2(dy, dx); if(S.shots.length>=9) return;
    const big=S.big>0, r=S.u*BR*(big ? 1.9 : 1), n=el('div','bca-shot'+(big ? ' big' : '')); n.style.setProperty('--d', (r*2)+'px'); field.insertBefore(n, gun); const sp=S.H*1.05;
    S.shots.push({n, r, x:GX()+dx/d*S.u*.8, y:GY()+dy/d*S.u*.8, vx:dx/d*sp, vy:dy/d*sp}); if(big){ S.big--; if(!S.big) root.classList.remove('big'); } tone(big ? 380 : 620, .05, 'sine', 0, .08); animateOnce(gun,'bca-kick'); }
  const at=e=>{ const b=field.getBoundingClientRect(); S.ax=e.clientX-b.left; S.ay=e.clientY-b.top; };
  field.addEventListener('pointerdown', e=>{ if(S.pick) return; e.preventDefault(); at(e); S.down=true; S.fireT=.3; fire(S.ax, S.ay); });
  field.addEventListener('pointermove', e=>{ if(S.down) at(e); });
  const up=()=>{ S.down=false; }; window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  S.fire=fire; S.spawn=spawn; S.star=star; S.go=i=>go(i, false); S.scene=()=>sI; S.clear=clearAll;   /* test: S.hold=true thì cá không tự bơi ra */

  function loop(now){ if(!alive) return; raf=requestAnimationFrame(loop); if(document.visibilityState!=='visible'){ last=now; return; } const dt=Math.min(.05, (now-last)/1000||.016); last=now; S.now=now; if(!S.W) size(); if(!S.W) return;
    if(!S.pick && !S.hold){ S.spawnT-=dt; if(S.spawnT<=0){ S.spawnT=.7+Math.random()*.9; if(S.fish.filter(f=>f.st==='swim' && !f.star && !f.fix).length<MAXF){ const k=pick(cur().fish), f=spawn(k); if(!BC_FISH[k][6] && Math.random()<.3){ const g=spawn(k, {dir:f.dir}); g.x=f.x-f.dir*f.r*2.6; g.y0=Math.min(S.H*.7, f.y0+f.r*1.3); g.vx=f.vx; } } }
      S.starT-=dt; if(S.starT<=0){ S.starT=16+Math.random()*10; if(!S.big && !S.fish.some(f=>f.star)) star(); } }
    if(S.down){ S.fireT-=dt; if(S.fireT<=0){ S.fireT=.3; fire(S.ax, S.ay); } }
    for(const b of S.shots){ b.x+=b.vx*dt; b.y+=b.vy*dt; if(b.y<-b.r || b.x<-b.r || b.x>S.W+b.r) b.dead=true;
      else for(const f of S.fish){ if(f.st==='swim' && Math.hypot(f.x-b.x, f.y-b.y)<f.r+b.r){ b.dead=true; hitFish(f); break; } }
      if(b.dead) b.n.remove(); else b.n.style.transform=`translate(${b.x-b.r}px, ${b.y-b.r}px)`; }
    S.shots=S.shots.filter(b=>!b.dead);
    for(const f of S.fish){ f.t+=dt;
      if(f.st==='swim'){ f.x+=f.vx*dt; if(f.star){ f.y+=f.vy*dt; f.x+=Math.sin(f.t*1.4+f.ph)*f.amp*dt; if(f.y>S.H*.8){ f.st='gone'; f.n.remove(); } } else { f.y=f.y0+Math.sin(f.t*1.7+f.ph)*f.amp; if((f.vx>0 && f.x>S.W+f.r*2) || (f.vx<0 && f.x<-f.r*2)){ f.st='gone'; f.n.remove(); } } }
      else if(f.st==='caught'){ f.y-=S.H*.42*dt; f.x+=Math.sin(f.t*5)*18*dt; if(f.y<-f.r) collect(f); }
      if(f.st!=='gone') f.n.style.transform=`translate(${f.x-f.r}px, ${f.y-f.r}px)`; }
    S.fish=S.fish.filter(f=>f.st!=='gone');
    gun.style.transform=`translate(-50%,0) rotate(${S.ang+Math.PI/2}rad)`; }

  size(); scene(); drawShelf(); newWant(); raf=requestAnimationFrame(t=>{ last=t; loop(t); });
  const onR=()=>size(); window.addEventListener('resize', onR);
  later(()=>{ say(tr('Con chạm vào bạn cá để thổi bong bóng bắt bạn về bể nhé! Bạn to thì cần nhiều bong bóng hơn.','Tap a sea friend to blow bubbles and bring it to your tank! Bigger friends need more bubbles.')); later(sayWant, 6000); }, 500);
  return ()=>{ alive=false; cancelAnimationFrame(raf); window.removeEventListener('resize', onR); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); stage.__bc=null; };
}
GAMES.fishpop = {ic:'🐡', vi:'Bắn bong bóng bắt cá', en:'Bubble fishing', bg:'#8fc9e0', start:startFishPop, mascot:false};
