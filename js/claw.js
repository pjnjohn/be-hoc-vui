'use strict';
/* =========================================================
   🕹️ GẮP THÚ (bản 388; bản 389: 8 cảnh tự chọn, nền động, thú to nhỏ biết nhún nhảy, bộ sưu tầm theo cảnh).
   Cửa Trò chơi → Nhanh tay. Chơi tự do: không lượt, không đồng hồ, không mất gì khi gắp hụt.
   - Máy gắp có vật lý thật: món đồ là các quả bóng tròn to nhỏ khác nhau, rơi, lăn, chèn nhau; càng gắp lắc như con lắc, hạ xuống đẩy đồ sang bên.
   - Bé kéo ngón tay trên kính hoặc giữ ◀ ▶ để đưa càng, chạm ⬇ để gắp. Gắp trúng thì càng mang về máng, món rơi vào bộ sưu tầm.
   - 8 cảnh (nút cảnh ở trên máy, mở bảng chọn ngay trong máy – không phải bước chọn trước khi chơi): nông trại, rừng, biển, vườn nhỏ, trái cây, rau củ, thiên nhiên, xe cộ.
     Mỗi cảnh có nền động riêng (mây trôi, lá rơi, bong bóng nổi…), sàn riêng và "tính nết" riêng: dưới biển đồ rơi chậm và dập dềnh.
   - Sống động: món nào cũng "thở", thỉnh thoảng một bạn nhún nhảy; càng tới ngay trên đầu thì bạn ấy lắc lư; đang được gắp thì đung đưa.
   - Học: món nào ra cũng đọc tên Việt – Anh. Gấu nhờ tìm một bạn (mầm non thấy hình, lớp 1–2 chữ Việt, lớp 3+ chữ Anh); gắp bạn khác vẫn được, không có sai.
   - Bộ sưu tầm: hàng 10 ô của cảnh đang chơi, bạn chưa gắp thì mờ; đủ 10 thì cảnh có ⭐. Hụt 2 lần liền: hiện vạch ngắm. Mầm non: vùng gắp rộng.
   - Lưu theo bé: clawGot {hình: số lần} (tối đa 80 loại), clawSet (cảnh đang chơi). Vòng lặp rAF dừng hẳn khi rời trò; tab ẩn thì đứng yên.
   Lời: CHỜ DUYỆT.
   ========================================================= */
/* deco: [hình ('' = bong bóng), trái %, trên %, cỡ (× bán kính thú), kiểu động: sway | drift | fall | rise | twinkle | ''] */
const GT_SETS = [
  {id:'farm', ic:'🐮', vi:'Nông trại', en:'Farm', toys:[['🐶','con chó','dog'],['🐱','con mèo','cat'],['🐷','con lợn','pig'],['🐮','con bò','cow'],['🐔','con gà','chicken'],['🦆','con vịt','duck'],['🐰','con thỏ','rabbit'],['🐴','con ngựa','horse'],['🐑','con cừu','sheep'],['🐭','con chuột','mouse']],
    deco:[['☀️',80,14,1.5,'twinkle'],['☁️',0,20,1.7,'drift'],['☁️',0,34,1.2,'drift'],['🏡',64,62,2,''],['🌾',36,80,1.3,'sway'],['🌾',58,82,1.1,'sway'],['🌾',88,80,1.3,'sway']]},
  {id:'forest', ic:'🌳', vi:'Rừng xanh', en:'Forest', toys:[['🐻','con gấu','bear'],['🦊','con cáo','fox'],['🐼','gấu trúc','panda'],['🐵','con khỉ','monkey'],['🦁','sư tử','lion'],['🐯','con hổ','tiger'],['🐘','con voi','elephant'],['🦒','hươu cao cổ','giraffe'],['🦓','ngựa vằn','zebra'],['🐨','gấu túi','koala']],
    deco:[['🌳',34,50,3.2,'sway'],['🌲',70,46,3.6,'sway'],['🌳',90,54,2.6,'sway'],['🍃',40,12,.7,'fall'],['🍃',66,12,.6,'fall'],['🍂',86,12,.6,'fall'],['🍄',48,84,.8,'']]},
  {id:'sea', ic:'🌊', vi:'Biển cả', en:'Sea', g:700, drag:.975, hop:270, bob:1, toys:[['🐟','con cá','fish'],['🐙','bạch tuộc','octopus'],['🦀','con cua','crab'],['🐬','cá heo','dolphin'],['🐳','cá voi','whale'],['🐢','con rùa','turtle'],['🦈','cá mập','shark'],['🐧','chim cánh cụt','penguin'],['🦐','con tôm','shrimp'],['🦑','con mực','squid']],
    deco:[['',34,92,.34,'rise'],['',52,92,.22,'rise'],['',70,92,.4,'rise'],['',86,92,.26,'rise'],['',44,92,.2,'rise'],['🌿',38,74,1.9,'sway'],['🌿',64,76,1.5,'sway'],['🌿',92,74,1.9,'sway'],['🐚',76,86,.8,'']]},
  {id:'small', ic:'🌼', vi:'Vườn nhỏ', en:'Little garden', toys:[['🐸','con ếch','frog'],['🐝','con ong','bee'],['🦋','con bướm','butterfly'],['🐞','bọ rùa','ladybug'],['🐌','ốc sên','snail'],['🦉','con cú','owl'],['🐿️','con sóc','squirrel'],['🦔','con nhím','hedgehog'],['🐍','con rắn','snake'],['🦜','con vẹt','parrot']],
    deco:[['☀️',84,14,1.4,'twinkle'],['🌷',34,78,1.5,'sway'],['🌼',50,80,1.2,'sway'],['🌻',68,74,1.9,'sway'],['🌷',90,78,1.5,'sway'],['☁️',0,24,1.4,'drift']]},
  {id:'fruit', ic:'🍎', vi:'Trái cây', en:'Fruit', toys:[['🍎','quả táo','apple'],['🍌','quả chuối','banana'],['🍊','quả cam','orange'],['🍇','chùm nho','grapes'],['🍓','quả dâu','strawberry'],['🍉','quả dưa hấu','watermelon'],['🍍','quả dứa','pineapple'],['🥭','quả xoài','mango'],['🍑','quả đào','peach'],['🍒','quả anh đào','cherry']],
    deco:[['🌳',40,48,3.4,'sway'],['🌳',82,50,3,'sway'],['☁️',0,18,1.5,'drift'],['🍃',52,12,.6,'fall'],['🍃',78,12,.6,'fall'],['🧺',62,84,1,'']]},
  {id:'veg', ic:'🥕', vi:'Rau củ', en:'Vegetables', toys:[['🥕','củ cà rốt','carrot'],['🌽','bắp ngô','corn'],['🍅','quả cà chua','tomato'],['🥦','bông cải xanh','broccoli'],['🥒','quả dưa chuột','cucumber'],['🍆','quả cà tím','eggplant'],['🥔','củ khoai tây','potato'],['🎃','quả bí đỏ','pumpkin'],['🍄','cây nấm','mushroom'],['🌶️','quả ớt','chili']],
    deco:[['☀️',82,14,1.4,'twinkle'],['🌱',34,82,1,'sway'],['🌱',46,82,1,'sway'],['🌱',58,82,1,'sway'],['🌱',70,82,1,'sway'],['🌱',82,82,1,'sway'],['🌱',94,82,1,'sway'],['☁️',0,26,1.4,'drift']]},
  {id:'nature', ic:'🌈', vi:'Thiên nhiên', en:'Nature', toys:[['🌻','hoa hướng dương','sunflower'],['🌹','hoa hồng','rose'],['🌷','hoa tulip','tulip'],['🌵','cây xương rồng','cactus'],['🌳','cái cây','tree'],['🍁','chiếc lá','leaf'],['🌈','cầu vồng','rainbow'],['⭐','ngôi sao','star'],['🌙','mặt trăng','moon'],['☁️','đám mây','cloud']],
    deco:[['⛰️',44,50,3.4,''],['⛰️',80,54,2.8,''],['✨',36,18,.8,'twinkle'],['✨',60,26,.6,'twinkle'],['✨',88,16,.8,'twinkle'],['☁️',0,30,1.3,'drift']]},
  {id:'vehicle', ic:'🚗', vi:'Xe cộ', en:'Vehicles', toys:[['🚗','xe ô tô','car'],['🚌','xe buýt','bus'],['🚂','tàu hoả','train'],['✈️','máy bay','plane'],['⛵','thuyền buồm','sailboat'],['🚲','xe đạp','bicycle'],['🚀','tên lửa','rocket'],['🚁','trực thăng','helicopter'],['🚚','xe tải','truck'],['🚜','máy kéo','tractor']],
    deco:[['🏢',40,52,2.8,''],['🏠',62,60,2,''],['🏢',86,50,3.2,''],['☁️',0,16,1.5,'drift'],['☁️',0,30,1.1,'drift'],['🚦',52,76,1.1,'']]}
];
const GT_BALL = ['#ffd9e1','#d6ecff','#dff3d8','#fff0c9','#e9defa','#ffe3cf'];
const GT_SIZE = [1, .86, 1.12, .92, 1.05];   // món to, món nhỏ: chèn nhau thật hơn
function startClaw(stage){
  const lv=typeof levelNum==='function' ? levelNum() : 0, calm=()=>typeof isCalm==='function' && isCalm();
  const root=el('div','gt'), head=el('div','gt-head'), bS=el('button','gt-scene'), want=el('button','gt-want'), mach=el('div','gt-mach'), box=el('div','gt-box'), shelf=el('div','gt-shelf'), ctl=el('div','gt-ctl'), pickBox=el('div','gt-pick');
  mach.innerHTML='<div class="gt-top"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>';
  const bg=el('div','gt-bg'), rail=el('div','gt-rail'), car=el('div','gt-car'), arm=el('div','gt-arm'), cable=el('div','gt-cable'), claw=el('div','gt-claw','<i class="gt-l"></i><i class="gt-r"></i><b></b>'), aim=el('div','gt-aim'), chute=el('div','gt-chute','<span>⬇</span>'), wall=el('div','gt-wall'), floor=el('div','gt-floor'), shine=el('div','gt-shine');
  arm.append(cable, claw); box.append(bg, floor, chute, wall, aim, rail, car, arm, shine); pickBox.hidden=true; mach.append(box, pickBox);
  const bL=el('button','gt-b gt-bl','◀'), bG=el('button','gt-b gt-go','⬇'), bR=el('button','gt-b gt-br','▶');
  bL.setAttribute('aria-label', tr('Sang trái','Move left')); bR.setAttribute('aria-label', tr('Sang phải','Move right')); bG.setAttribute('aria-label', tr('Gắp','Grab')); bS.setAttribute('aria-label', tr('Chọn cảnh','Choose a scene'));
  ctl.append(bL, bG, bR); head.append(bS, want); root.append(head, mach, shelf, ctl); stage.appendChild(root);

  /* ---------- trạng thái ---------- */
  const S={W:0, H:0, r:0, toys:[], x:0, tx:0, vx:0, th:0, om:0, y:0, open:1, st:'idle', held:null, miss:0, dir:0, got:0, target:null, t:0, pick:false, hopT:3, now:0};
  stage.__gt=S;
  let setI=(+store.get('clawSet', 0)||0)%GT_SETS.length, alive=true, raf=0, last=0, tick=0;
  const got=()=>store.get('clawGot', {})||{};
  const cur=()=>GT_SETS[setI], haveN=(s, g)=>s.toys.filter(a=>g[a[0]]).length;
  const TOL=lv<=0 ? 1 : lv<=2 ? .8 : .62;
  const G=()=>({top:S.H*.1, floor:S.H-S.H*.07, cw:S.W*.24, wallTop:S.H*.62, home:S.W*.62, L:S.H*.2});

  function size(){ const b=box.getBoundingClientRect(); if(!b.width) return; const k=S.W ? b.width/S.W : 1, kh=S.H ? b.height/S.H : 1; S.W=b.width; S.H=b.height; S.r=Math.max(20, Math.min(S.W*.085, S.H*.085, 46));
    S.toys.forEach(t=>{ t.x*=k; t.y*=kh; t.r=S.r*t.k; t.n.style.setProperty('--d', (t.r*2)+'px'); }); S.x*=k; S.tx*=k; box.style.setProperty('--r', S.r+'px'); box.style.setProperty('--bw', S.W+'px'); box.style.setProperty('--bh', S.H+'px');
    const g=G(); if(!S.x){ S.x=S.tx=g.home; } S.y=Math.min(S.y||g.top+g.L, g.floor); }
  function scene(){ const s=cur(); root.setAttribute('data-scene', s.id); bg.innerHTML='';
    s.deco.forEach((d,i)=>{ const n=el('span','gt-d'+(d[4] ? ' gt-d-'+d[4] : '')+(d[0] ? '' : ' gt-bub'), d[0]); n.style.left=d[1]+'%'; n.style.top=d[2]+'%'; n.style.setProperty('--k', d[3]); n.style.animationDelay=(-i*1.7)+'s'; n.style.animationDuration=d[4]==='drift' ? (38+i*9)+'s' : d[4]==='fall' ? (7+i*1.3)+'s' : d[4]==='rise' ? (5+i*.9)+'s' : (3+i*.4)+'s'; bg.appendChild(n); }); }
  function fill(){ const set=cur(), g=G(); S.toys.forEach(t=>t.n.remove()); S.toys=[]; S.miss=0; root.classList.remove('aimon');
    shuffle(set.toys.slice()).forEach((a,i)=>{ const n=el('div','gt-toy', `<span>${a[0]}</span>`), k=GT_SIZE[i%GT_SIZE.length], r=S.r*k; n.style.setProperty('--d', (r*2)+'px'); n.style.background=GT_BALL[i%GT_BALL.length]; n.firstChild.style.animationDelay=(-i*.37)+'s'; box.insertBefore(n, aim);
      S.toys.push({a, n, k, r, ph:i*1.3, x:g.cw+r+Math.random()*(S.W-g.cw-2*r), y:-r-i*S.r*(set.drag ? .7 : 1.6), vx:(Math.random()-.5)*60, vy:0, rot:0, free:true}); });
    newWant(); }
  function newWant(){ const L=S.toys.filter(t=>t.free); if(!L.length){ S.target=null; want.hidden=true; return; } S.target=pick(L).a; want.hidden=false; const [e,vi,en]=S.target;
    want.innerHTML=`<span class="gt-wb">🐻</span><span class="gt-wt">${tr('Gấu nhờ con tìm','Bear would like')}</span>`+(lv<=0 ? `<span class="gt-we">${e}</span>` : '')+`<b>${lv>=3 ? en : tr(vi, en)}</b>`; }
  const sayWant=()=>{ if(!S.target) return; const [e,vi,en]=S.target; say(lv>=3 ? [tr('Con tìm giúp gấu:','Please find:'), {lang:'en', text:en}] : [tr('Con tìm giúp gấu:','Please find:')].concat(biSay(vi, en))); };
  want.onclick=()=>{ sfx.tap(); sayWant(); };

  /* ---------- bộ sưu tầm của cảnh đang chơi + nút cảnh ---------- */
  function drawShelf(newE){ const g=got(), s=cur(), n=haveN(s, g); shelf.innerHTML='';
    s.toys.forEach(a=>{ const b=el('button','gt-si'+(g[a[0]] ? ' has' : '')+(a[0]===newE ? ' new' : ''), a[0]); b.setAttribute('aria-label', tr(a[1], a[2])); b.onclick=()=>{ animateOnce(b,'pulse1'); say(biSay(a[1], a[2])); }; shelf.appendChild(b); });
    bS.innerHTML=`<span class="gt-sic">${s.ic}</span><b>${tr(s.vi, s.en)}</b><i>${n===s.toys.length ? '⭐' : n+'/'+s.toys.length}</i><span class="gt-car2">▾</span>`; }
  function keep(a){ const g=got(), s=cur(), was=haveN(s, g)===s.toys.length, n=(g[a[0]]||0)+1; delete g[a[0]]; g[a[0]]=n;   /* xoá rồi ghi lại để bạn mới nhất đứng cuối */
    const ks=Object.keys(g); while(ks.length>80) delete g[ks.shift()]; store.set('clawGot', g); drawShelf(a[0]);
    if(!was && haveN(s, g)===s.toys.length) later(()=>{ sfx.win(); if(!calm()) burstAt(shelf, 18, ['⭐','✨','🌟']); say(tr(`Con sưu tầm đủ cả bộ ${s.vi} rồi!`, `You collected the whole ${s.en} set!`)); }, 1800); }
  function drawPick(){ const g=got(); pickBox.innerHTML='';
    GT_SETS.forEach((s,i)=>{ const n=haveN(s, g), b=el('button','gt-pc'+(i===setI ? ' on' : ''), `<span class="gt-pi">${s.ic}</span><b>${tr(s.vi, s.en)}</b><i>${n===s.toys.length ? '⭐ ' : ''}${n}/${s.toys.length}</i>`);
      b.onclick=()=>{ sfx.tap(); openPick(false); if(i!==setI) go(i, true); }; pickBox.appendChild(b); }); }
  function openPick(on){ if(on && busy()) return; S.pick=on; if(on) drawPick(); pickBox.hidden=!on; root.classList.toggle('picking', on); }
  function go(i, talk){ setI=i; store.set('clawSet', setI); const s=cur(); scene(); fill(); drawShelf(); sfx.sparkle(); if(talk){ say(biSay(s.vi, s.en)); later(sayWant, 2200); } }
  bS.onclick=()=>{ sfx.tap(); openPick(!S.pick); };
  pickBox.addEventListener('pointerdown', e=>e.stopPropagation());

  /* ---------- điều khiển ---------- */
  const busy=()=>S.st!=='idle';
  const hold=(b, d)=>{ const on=e=>{ e.preventDefault(); if(busy() || S.pick) return; S.dir=d; b.classList.add('on'); }, off=()=>{ if(S.dir===d){ S.dir=0; S.tx=S.x; } b.classList.remove('on'); };
    b.addEventListener('pointerdown', on); ['pointerup','pointercancel','pointerleave'].forEach(k=>b.addEventListener(k, off)); };
  hold(bL, -1); hold(bR, 1);
  function drop(){ if(busy() || S.pick || !S.toys.some(t=>t.free)) return; S.dir=0; S.tx=S.x; S.st='down'; S.open=1; sfx.whoosh(); root.classList.add('busy'); }
  bG.onclick=drop;
  let drag=false; const toX=e=>{ const b=box.getBoundingClientRect(); S.tx=Math.max(S.r*.9, Math.min(S.W-S.r*.9, e.clientX-b.left)); };
  box.addEventListener('pointerdown', e=>{ if(busy() || S.pick) return; drag=true; toX(e); });
  box.addEventListener('pointermove', e=>{ if(drag && !busy()) toX(e); });
  const endDrag=()=>{ drag=false; }; window.addEventListener('pointerup', endDrag); window.addEventListener('pointercancel', endDrag);
  S.moveTo=x=>{ S.tx=x; }; S.drop=drop; S.go=i=>go(i, false); S.set=()=>setI;

  /* ---------- vật lý ---------- */
  function physics(dt){ const g=G(), set=cur(), GR=set.g||1900, DR=set.drag||.992, T=S.toys.filter(t=>t.free);
    for(const t of T){ t.vy+=GR*dt; if(set.bob && !t.chute) t.vy+=Math.sin(S.now*.0021+t.ph)*150*dt; t.x+=t.vx*dt; t.y+=t.vy*dt; t.vx*=DR; if(set.drag) t.vy*=DR; }
    for(let it=0; it<4; it++){
      for(let i=0;i<T.length;i++) for(let j=i+1;j<T.length;j++){ const a=T[i], b=T[j], dx=b.x-a.x, dy=b.y-a.y, d=Math.hypot(dx, dy)||.01, R=a.r+b.r; if(d<R){ const o=(R-d)/2, nx=dx/d, ny=dy/d; a.x-=nx*o; a.y-=ny*o; b.x+=nx*o; b.y+=ny*o;
        const rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny; if(rv<0){ const k=rv*.62; a.vx+=nx*k; a.vy+=ny*k; b.vx-=nx*k; b.vy-=ny*k; } } }
      /* càng gắp (khi hạ xuống) đẩy đồ sang bên */
      if(S.st==='down' || S.st==='grab'){ const cx=S.x+Math.sin(S.th)*(S.y-g.top), cy=S.y, cr=S.r*.55; for(const t of T){ const dx=t.x-cx, dy=t.y-cy, d=Math.hypot(dx, dy)||.01; if(d<t.r+cr && Math.abs(dx)>t.r*.5){ const o=t.r+cr-d; t.x+=dx/d*o; t.vx+=dx/d*40; } } }
      for(const t of T){ const r=t.r, inCh=t.chute;
        if(t.x<r){ t.x=r; t.vx=Math.abs(t.vx)*.4; } if(t.x>S.W-r){ t.x=S.W-r; t.vx=-Math.abs(t.vx)*.4; }
        if(inCh){ if(t.x>g.cw-r){ t.x=g.cw-r; t.vx=-Math.abs(t.vx)*.3; } }
        else if(t.y>g.wallTop-r && t.x<g.cw+r+4){ if(t.y<g.wallTop && t.x<g.cw){ t.y=g.wallTop-r; t.vy=-Math.abs(t.vy)*.3; t.vx+=160; } else { t.x=g.cw+r+4; t.vx=Math.abs(t.vx)*.4; } }
        if(t.y>g.floor-r){ t.y=g.floor-r; t.vy=-t.vy*.28; if(Math.abs(t.vy)<40) t.vy=0; t.vx*=.9; if(inCh && !t.out){ t.out=true; arrive(t); } }
      }
    }
    for(const t of T){ t.rot+=t.vx*dt/t.r*57*.4; t.rot*=1-Math.min(1, 1.6*dt); } }   /* lăn nhẹ rồi tự đứng thẳng lại như lật đật: bé luôn nhìn rõ mặt */
  /* thỉnh thoảng một bạn nhún nhảy (chế độ dịu thì đứng yên) */
  function hop(dt){ if(calm() || S.st!=='idle') return; S.hopT-=dt; if(S.hopT>0) return; S.hopT=2+Math.random()*3; const L=S.toys.filter(t=>t.free && !t.chute && Math.abs(t.vy)<30 && t.y>S.H*.4); if(!L.length) return; const t=pick(L); t.vy=-(cur().hop||430); t.vx+=(Math.random()-.5)*110; }
  function arrive(t){ sfx.boing(); t.free=false; t.n.classList.add('out'); S.got++; const a=t.a, hit=S.target && a[0]===S.target[0]; keep(a); track(true, a[2], tr(a[1], a[2]), a[0]);
    if(!calm()) burstAt(chute, hit ? 16 : 8); if(hit){ addStar(); sfx.good(); } else sfx.pop();
    say((hit ? [tr('Đúng bạn gấu nhờ rồi!','That is the one Bear wanted!')] : []).concat(biSay(a[1], a[2])));
    later(()=>{ t.n.remove(); S.toys=S.toys.filter(x=>x!==t); if(!S.toys.length){ if(typeof markToday==='function') markToday('claw'); go((setI+1)%GT_SETS.length, false); say(tr(`Máy sang cảnh mới rồi: ${cur().vi}!`, `A new scene: ${cur().en}!`)); } else if(hit || !S.target || !S.toys.some(x=>x.a===S.target)) { newWant(); later(sayWant, 1600); } }, 900); }

  /* ---------- càng gắp ---------- */
  function clawStep(dt){ const g=G(), sp=S.W*.55, x0=S.x;
    if(S.st==='idle'){ if(S.dir) S.tx=Math.max(S.r*.9, Math.min(S.W-S.r*.9, S.x+S.dir*sp)); const d=S.tx-S.x, m=sp*dt; S.x+=Math.abs(d)<=m ? d : Math.sign(d)*m; if(Math.abs(d)>2 && (tick+=dt)>.11){ tick=0; tone(300,0.025,'sine',0,0.05); } }
    else if(S.st==='down'){ S.y+=S.H*.75*dt; const cx=S.x+Math.sin(S.th)*(S.y-g.top), hit=S.toys.find(t=>t.free && Math.abs(t.x-cx)<t.r*.5 && S.y>t.y-t.r*1.15); if(hit || S.y>=g.floor-S.r*.5){ S.st='grab'; S.t=0; } }
    else if(S.st==='grab'){ S.t+=dt; S.open=Math.max(0, 1-S.t/.3); if(S.t>=.36){ const cx=S.x+Math.sin(S.th)*(S.y-g.top); let best=null, bd=1e9; for(const t of S.toys){ if(!t.free) continue; const dx=Math.abs(t.x-cx), dy=Math.abs(t.y-S.y); if(dx<t.r*TOL && dy<t.r*1.6 && dx+dy<bd){ bd=dx+dy; best=t; } }
        if(best){ S.held=best; best.free=false; best.n.classList.add('held'); best.n.classList.remove('near'); best.near=false; sfx.pop(); S.miss=0; root.classList.remove('aimon'); } else { S.miss++; if(S.miss>=2){ root.classList.add('aimon'); if(S.miss===2) say(tr('Con đưa càng ngay trên đầu một bạn rồi gắp nhé.','Line the claw up right above one, then grab.')); } }
        S.st='up'; } }
    else if(S.st==='up'){ S.y-=S.H*.6*dt; if(!S.held) S.open=Math.min(1, S.open+dt*3); if(S.y<=g.top+g.L){ S.y=g.top+g.L; if(S.held){ S.st='carry'; S.tx=g.cw*.5; } else { S.st='idle'; S.tx=S.x; root.classList.remove('busy'); } } }
    else if(S.st==='carry'){ const d=S.tx-S.x, m=sp*.8*dt; S.x+=Math.abs(d)<=m ? d : Math.sign(d)*m; if(Math.abs(d)<1 && Math.abs(S.th)<.06){ S.st='release'; S.t=0; } }
    else if(S.st==='release'){ S.t+=dt; S.open=Math.min(1, S.t/.25); if(S.held && S.t>.12){ const t=S.held; S.held=null; t.free=true; t.chute=true; t.vx=0; t.vy=0; t.n.classList.remove('held'); } if(S.t>.5){ S.st='back'; S.tx=g.home; } }
    else if(S.st==='back'){ const d=S.tx-S.x, m=sp*dt; S.x+=Math.abs(d)<=m ? d : Math.sign(d)*m; if(Math.abs(d)<1){ S.st='idle'; root.classList.remove('busy'); } }
    /* con lắc: gia tốc của xe làm càng lắc, rồi tự tắt dần */
    const v=(S.x-x0)/Math.max(dt, .001), acc=(v-S.vx)/Math.max(dt, .001); S.vx=v; if(!calm()){ S.om+=(-38*S.th-3.2*S.om-acc/(S.H*.9))*dt; S.th+=S.om*dt; S.th=Math.max(-.5, Math.min(.5, S.th)); } else S.th=0;
    if(S.held){ const len=S.y-g.top; S.held.x=S.x+Math.sin(S.th)*len; S.held.y=g.top+Math.cos(S.th)*len+S.held.r*.75; S.held.rot=-S.th*57; } }

  function draw(){ const g=G(), len=S.y-g.top, cx=S.x+Math.sin(S.th)*len;
    car.style.transform=`translateX(${S.x}px)`; arm.style.transform=`translate(${S.x}px, ${g.top}px) rotate(${-S.th}rad)`; cable.style.height=len+'px'; claw.style.transform=`translateY(${len}px)`; claw.style.setProperty('--o', S.open);
    aim.style.transform=`translateX(${cx}px)`;
    for(const t of S.toys){ t.n.style.transform=`translate(${t.x-t.r}px, ${t.y-t.r}px) rotate(${t.rot}deg)`; const near=S.st==='idle' && t.free && !t.chute && Math.abs(t.x-cx)<t.r*.8; if(near!==!!t.near){ t.near=near; t.n.classList.toggle('near', near); } } }
  function loop(now){ if(!alive) return; raf=requestAnimationFrame(loop); if(document.visibilityState!=='visible'){ last=now; return; } let dt=Math.min(.05, (now-last)/1000||.016); last=now; S.now=now; if(!S.W) size(); if(!S.W) return;
    hop(dt); const n=2; for(let i=0;i<n;i++){ clawStep(dt/n); physics(dt/n); } draw(); }

  size(); scene(); fill(); drawShelf(); raf=requestAnimationFrame(t=>{ last=t; loop(t); });
  const onR=()=>{ size(); }; window.addEventListener('resize', onR);
  later(()=>{ say(tr('Con đưa càng tới một bạn rồi chạm nút gắp nhé! Muốn đổi cảnh thì chạm nút cảnh ở trên.','Move the claw over one, then press grab! Tap the scene button to change the scene.')); later(sayWant, 5200); }, 500);
  return ()=>{ alive=false; cancelAnimationFrame(raf); window.removeEventListener('resize', onR); window.removeEventListener('pointerup', endDrag); window.removeEventListener('pointercancel', endDrag); stage.__gt=null; };
}
GAMES.claw = {ic:'🕹️', vi:'Gắp thú', en:'Claw machine', bg:'#c9a9d6', start:startClaw, mascot:false};
