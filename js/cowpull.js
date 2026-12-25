'use strict';
/* =========================================================
   🐄 KÉO BÒ VỀ CHUỒNG (bản 388; bản 390: làm lại theo kiểu máy trò chơi chủ dự án gửi ảnh – chỉ học cách chơi, hình và tên là của app).
   Cửa Trò chơi → Nhanh tay. Chơi tự do: không đồng hồ đếm ngược, không mất bạn đã về chuồng.
   - Bản 393 (chủ dự án yêu cầu cho thực tế): kéo một bạn lâu quá thì dây sờn dần (đỏ lên, mảnh đi, gấu báo "dây sắp đứt") rồi đứt – gấu ngã ngửa, bạn thú chạy về cuối đồng,
     số trở lại như đầu, gấu buộc dây mới sau 1,5 giây. Thời gian dây chịu được = 5 giây + 1,3 giây × số nhịp (mầm non dài gấp rưỡi); lúc bạn dỗi và lúc bé chuyển sang bạn khác thì dây không sờn thêm.
   - 5 bạn thú đứng thành hàng ở cuối đồng, mỗi bạn mang một con số = số nhịp phải kéo. Gấu đứng dưới cầm 5 sợi dây.
   - Bé chạm một bạn để chọn (chưa chọn mà bấm nút thì máy tự chọn), rồi bấm hai nút to "Dô!" – "Ta!". Mỗi nhịp bạn tiến một bước, con số đếm lùi 5 → 4 → 3…
     Bạn tới gần thì to dần. Về 0 thì bạn chạy vào chuồng, đọc tên Việt – Anh, bạn mới chạy ra thế chỗ.
   - Sống động: các bạn nhún chân tại chỗ, kêu; dây chưa kéo thì chùng.
   - Bản 392 – giằng co thật: bạn đang bị kéo liên tục ghì lùi lại (giật lùi từng nhịp, bụi bay dưới chân, gấu bị giật chúi theo, dây căng rung);
     mỗi nhịp kéo bạn bị lôi vọt tới rồi ghì lại; bé ngừng kéo 1,6 giây thì bạn giành lại 1 bước (số tăng 1; tối đa 1 bước ở mầm non, 2 bước ở lớp 1+, không bao giờ về lại từ đầu). Các bạn to hơn bản 390.
   - Bạn mang số lớn: giữa đường dỗi nằm ì (bấm 3 nhịp, cho ăn cỏ 🌿 hoặc chờ 5 giây là hết; ăn cỏ thì tự bước thêm 2 bước);
     số từ 8 trở lên: kéo 3 nhịp thì chó ra kéo cùng, mỗi nhịp đếm lùi 2.
   - Học: nhận số, đếm lùi, đếm cách 2. Gấu nhờ kéo một bạn theo số (mầm non: "số 4"; lớp 1+: "1 + 3"); kéo bạn khác vẫn được, không có sai.
   - Lưu theo bé: cowHerd {hình: số lần}. Vòng lặp rAF dừng hẳn khi rời trò; tab ẩn thì đứng yên. Lời: CHỜ DUYỆT.
   ========================================================= */
/* [hình, tên Việt, tên Anh, sức nặng, tiếng kêu] */
const KB_ANIMALS = [['🐐','con dê','goat',1,'Be… be…'],['🐑','con cừu','sheep',1.1,'Be… e…'],['🐖','con lợn','pig',1.5,'Ụt… ịt…'],['🐄','con bò','cow',2,'Ò… ò…'],['🐎','con ngựa','horse',2.4,'Hí… í…'],['🐃','con trâu','buffalo',3,'Nghé… ọ…'],['🐪','lạc đà','camel',3.2,'Ừm… ừm…'],['🐘','con voi','elephant',4,'Tu… u…']];
const KB_LANES = 5;
function startCowPull(stage){
  const lv=typeof levelNum==='function' ? levelNum() : 0, calm=()=>typeof isCalm==='function' && isCalm();
  const root=el('div','kb'), want=el('button','kb-want'), field=el('div','kb-field'), ctl=el('div','kb-ctl');
  field.innerHTML='<div class="kb-sun"></div><div class="kb-cloud kb-c1"></div><div class="kb-cloud kb-c2"></div><div class="kb-hill kb-h1"></div><div class="kb-hill kb-h2"></div><div class="kb-grass"></div><div class="kb-fence"></div>'
    +'<div class="kb-barn"><div class="kb-roof"></div><div class="kb-door"></div></div>'
    +'<svg class="kb-rope" aria-hidden="true">'+'<path class="kb-r1"/><path class="kb-r2"/>'.repeat(KB_LANES)+'</svg>';
  [8, 27, 44, 63, 78].forEach((x,i)=>{ const f=el('span','kb-tuft', i%2 ? '🌼' : '🌱'); f.style.left=x+'%'; f.style.top=(48+(i*17)%30)+'%'; f.style.animationDelay=(i*.4)+'s'; field.appendChild(f); });
  const bear=el('div','kb-bear','🐻'), dog=el('div','kb-dog','🐶'), bub=el('div','kb-bub'), chant=el('div','kb-chant'), treat=el('button','kb-treat','🌿');
  treat.hidden=true; dog.hidden=true; treat.setAttribute('aria-label', tr('Cho bạn ăn cỏ','Give some grass'));
  field.append(bear, dog, bub, chant, treat);
  const bA=el('button','kb-pull kb-pa', tr('Dô!','Heave!')), bB=el('button','kb-pull kb-pb', tr('Ta!','Ho!')), mid=el('div','kb-mid'), sign=el('div','kb-sign'), herdBox=el('div','kb-herd');
  mid.append(sign, herdBox); ctl.append(bA, mid, bB); root.append(want, field, ctl); stage.appendChild(root);
  const barn=field.querySelector('.kb-barn'), R1=[...field.querySelectorAll('.kb-r1')], R2=[...field.querySelectorAll('.kb-r2')];

  const S={lanes:[], sel:-1, W:0, H:0, u:60, seq:0, target:0, homeN:0, bubT:0, lifeT:2, now:0};
  stage.__kb=S;
  let alive=true, raf=0, last=0, step=0;
  const herd=()=>store.get('cowHerd', {})||{};
  const RANGE=lv<=0 ? [2,6] : lv<=2 ? [3,9] : [5,15];
  const BACK=lv<=0 ? 1 : 2;   // số bước tối đa bạn thú giành lại khi bé ngừng kéo
  const laneX=i=>(12+i*19)/100, Y0=.36, Y1=.7, BX=.5, BY=.97, HX=.9, HY=.9;   // tỉ lệ theo khung đồng cỏ

  function drawHerd(){ const h=herd(), ks=Object.keys(h), n=ks.reduce((a,k)=>a+h[k], 0); sign.textContent=`🏠 ${tr('Chuồng','Barn')}: ${n}`; herdBox.innerHTML='';
    ks.slice(-5).forEach(e=>{ const a=KB_ANIMALS.find(x=>x[0]===e), b=el('button','kb-hi', e); if(a){ b.setAttribute('aria-label', tr(a[1], a[2])); b.onclick=()=>{ animateOnce(b,'pulse1'); say(biSay(a[1], a[2])); }; } herdBox.appendChild(b); }); }
  function bubble(L, t, ms){ bub.textContent=t; bub.classList.add('on'); S.bubL=L; S.bubT=ms||1400; }
  function moo(w){ const f=w>=3 ? 120 : w>=2 ? 165 : 300; tone(f, .32, 'triangle', 0, .12); tone(f*.82, .4, 'triangle', .22, .1); }
  function pickN(w){ const lo=RANGE[0], hi=RANGE[1], used=S.lanes.filter(Boolean).map(L=>L.n0), base=lo+(w-1)/3*(hi-lo)+(Math.random()*2-1); let best=lo, bd=1e9; for(let n=lo;n<=hi;n++){ if(used.includes(n)) continue; const d=Math.abs(n-base); if(d<bd){ bd=d; best=n; } } return best; }
  function nextAnimal(){ const on=S.lanes.filter(Boolean).map(L=>L.a); for(let k=0;k<KB_ANIMALS.length;k++){ const a=KB_ANIMALS[(S.seq+k)%KB_ANIMALS.length]; if(!on.includes(a)){ S.seq=(S.seq+k+1)%KB_ANIMALS.length; return a; } } return KB_ANIMALS[0]; }
  function spawn(i, ai, n){ const old=S.lanes[i]; if(old) old.node.remove(); S.lanes[i]=null; const a=ai!=null ? KB_ANIMALS[ai] : nextAnimal(), n0=n||pickN(a[3]);
    const node=el('button','kb-ani in', `<span class="kb-e">${a[0]}</span><b class="kb-num">${n0}</b>`); node.setAttribute('aria-label', tr(a[1], a[2])+' '+n0); node.style.setProperty('--k', (.9+a[3]*.07).toFixed(2));
    const L={i, a, n0, n:n0, p:0, lean:0, pulls:0, st:'in', node, num:node.lastChild, dog:false, sulked:false, sp:0, sulkT:0, t:0, ph:Math.random()*6, off:0, ov:0, idle:0, best:n0, hvT:.4, heave:0, wear:0, warn:false, life:(5+n0*1.3)*(lv<=0 ? 1.5 : 1)};
    node.addEventListener('pointerdown', e=>{ e.stopPropagation(); select(i, true); }); field.insertBefore(node, bear); S.lanes[i]=L;
    later(()=>{ if(S.lanes[i]===L && L.st==='in'){ L.st='wait'; node.classList.remove('in'); if(!S.target) newWant(); } }, 900); return L; }
  function select(i, talk){ const L=S.lanes[i]; if(!L || (L.st!=='wait' && L.st!=='sulk')) return false; if(S.sel!==i){ S.sel=i; S.lanes.forEach(x=>x && x.node.classList.toggle('sel', x===L)); dog.hidden=!L.dog; if(talk){ sfx.tap(); say(biSay(L.a[1], L.a[2])); bubble(L, L.a[4]); } } return true; }
  function newWant(){ const Ls=S.lanes.filter(L=>L && (L.st==='wait' || L.st==='sulk')); if(!Ls.length){ S.target=0; want.hidden=true; return; } const n=pick(Ls).n0; S.target=n; want.hidden=false;
    if(lv<=0 || n<2){ S.expr=null; want.innerHTML=`<span class="kb-wb">🐻</span><span class="kb-wt">${tr('Gấu nhờ con kéo bạn số','Bear asks for number')}</span><b>${n}</b>`; }
    else { const a=1+Math.floor(Math.random()*(n-1)); S.expr=[a, n-a]; want.innerHTML=`<span class="kb-wb">🐻</span><span class="kb-wt">${tr('Gấu nhờ con kéo bạn số','Bear asks for number')}</span><b>${a} + ${n-a}</b>`; } }
  const sayWant=()=>{ if(!S.target) return; say(S.expr ? tr(`Con kéo giúp gấu bạn mang số bằng ${S.expr[0]} cộng ${S.expr[1]} nhé.`, `Please pull the one whose number is ${S.expr[0]} plus ${S.expr[1]}.`) : tr(`Con kéo giúp gấu bạn mang số ${S.target} nhé.`, `Please pull number ${S.target}.`)); };
  want.onclick=()=>{ sfx.tap(); sayWant(); };

  function snap(L){ L.st='back'; L.n=L.n0; L.best=L.n0; L.wear=0; L.warn=false; L.dog=false; L.pulls=0; L.sulked=false; dog.hidden=true; L.num.textContent=L.n; L.node.classList.remove('sel'); S.sel=-1; S.fall=1; S.snaps=(S.snaps||0)+1; sfx.boing(); tone(170, .1, 'triangle', 0, .1);
    chant.textContent=tr('Phựt!','Snap!'); animateOnce(chant,'kb-pop'); animateOnce(L.node.firstChild,'kb-hop'); bubble(L, L.a[4], 1300); say(tr('Ôi, đứt dây rồi! Gấu buộc dây mới, mình kéo lại nhé.','Oh, the rope snapped! Bear ties a new one. Let us try again.'));
    later(()=>{ if(L.st==='back') L.st='wait'; }, 1500); }
  function unsulk(L, fed){ L.st='wait'; L.sulkT=0; treat.hidden=true; L.node.classList.remove('sulk'); bubble(L, fed ? '💚' : '🙂', 1100); }
  function doPull(side){ let L=S.lanes[S.sel];
    if(!L || (L.st!=='wait' && L.st!=='sulk')){ const Ls=S.lanes.filter(x=>x && (x.st==='wait' || x.st==='sulk')); if(!Ls.length) return; L=Ls.slice().sort((a,b)=>(b.p-a.p) || (a.n-b.n))[0]; select(L.i, false); }
    step=side==null ? step^1 : side; L.lean=1; chant.textContent=step ? tr('Ta!','Ho!') : tr('Dô!','Heave!'); animateOnce(chant,'kb-pop'); tone(step ? 247 : 196, .09, 'triangle', 0, .16);
    if(!calm()){ const d=el('span','kb-dust','💨'); d.style.left=(laneX(L.i)*100)+'%'; d.style.top=((Y0+(Y1-Y0)*L.p)*100)+'%'; field.appendChild(d); setTimeout(()=>d.remove(), 600); }
    if(L.st==='sulk'){ L.sp++; bubble(L, '😤', 800); if(L.sp>=3) unsulk(L, false); return; }
    L.pulls++; L.n=Math.max(0, L.n-(L.dog ? 2 : 1)); L.num.textContent=L.n; animateOnce(L.num,'kb-pop'); L.idle=0; L.best=Math.min(L.best, L.n); L.ov+=4.2;   /* bị lôi vọt tới, lò xo kéo ghì lại */
    if(!L.dog && L.n0>=8 && L.pulls===3 && L.n>2){ L.dog=true; dog.hidden=false; animateOnce(dog,'kb-pop'); sfx.pop(); say(tr('Chó ra kéo cùng! Giờ mỗi nhịp đếm lùi hai.','Dog is helping! Now each pull counts down by two.')); }
    if(L.n<=0){ arrive(L); return; }
    if(!L.sulked && L.n0>=6 && L.n<=L.n0/2 && L.n>1){ L.sulked=true; L.st='sulk'; L.sp=0; L.sulkT=5; L.node.classList.add('sulk'); treat.hidden=false; bubble(L, '😤', 1600); moo(L.a[3]); say(tr('Bạn dỗi rồi, nằm ì ra. Con cho bạn ăn cỏ xem nào!','Your friend is sulking. Try giving some grass!')); } }
  const press=(b, side)=>b.addEventListener('pointerdown', e=>{ e.preventDefault(); animateOnce(b,'kb-press'); doPull(side); });
  press(bA, 0); press(bB, 1);
  treat.addEventListener('pointerdown', e=>{ e.stopPropagation(); const L=S.lanes.find(x=>x && x.st==='sulk'); if(!L) return; unsulk(L, true); sfx.sparkle(); if(!calm()) burstAt(L.node, 6, ['💚','🌿']); L.n=Math.max(1, L.n-2); L.num.textContent=L.n; say(tr('Bạn được ăn cỏ nên vui rồi, tự bước thêm hai bước kìa!','A little grass and your friend takes two steps on their own!')); });
  S.pull=doPull; S.select=i=>select(i, false); S.spawn=spawn;

  function arrive(L){ L.st='home'; L.t=0; L.node.classList.remove('sel'); if(S.sel===L.i){ S.sel=-1; } dog.hidden=true; treat.hidden=true; const a=L.a, h=herd(), hit=S.target && L.n0===S.target; h[a[0]]=Math.min(99, (h[a[0]]||0)+1); store.set('cowHerd', h); S.homeN++;
    barn.classList.add('open'); sfx.win(); moo(a[3]); track(true, a[2], tr(a[1], a[2]), a[0]); if(hit) addStar(); if(typeof markToday==='function' && S.homeN===3) markToday('cowpull'); if(!calm()) burstAt(barn, hit ? 16 : 9, ['💛','⭐','🌼']); chant.textContent='';
    say((hit ? [tr('Đúng bạn gấu nhờ rồi!','That is the one Bear wanted!')] : []).concat(biSay(a[1], a[2]), [L.dog ? tr('Cả đội cùng kéo nên bạn nặng cũng về được.','The whole team pulled together.') : tr(`Con kéo đủ ${L.n0} nhịp.`, `You pulled ${L.n0} times.`)]));
    later(()=>{ barn.classList.remove('open'); drawHerd(); animateOnce(sign,'kb-pop'); spawn(L.i); if(hit || !S.lanes.some(x=>x && x.n0===S.target && x.st!=='in')){ S.target=0; later(()=>{ newWant(); sayWant(); }, 1100); } }, 1200); }

  function size(){ const b=field.getBoundingClientRect(); S.W=b.width; S.H=b.height; S.u=Math.max(38, Math.min(S.H*.22, S.W*.19, 150)); field.style.setProperty('--u', S.u+'px'); }
  function loop(now){ if(!alive) return; raf=requestAnimationFrame(loop); if(document.visibilityState!=='visible'){ last=now; return; } const dt=Math.min(.05, (now-last)/1000||.016); last=now; S.now=now; if(!S.W) size(); if(!S.W) return;
    const bx=BX*S.W, by=(BY-.1)*S.H; let sulkL=null, pulling=0;
    S.lanes.forEach((L,i)=>{ if(!L){ R1[i].setAttribute('d',''); R2[i].setAttribute('d',''); return; }
      const tp=1-L.n/L.n0; L.p+=(tp-L.p)*Math.min(1, dt*7); L.lean=Math.max(0, L.lean-dt*2.2); if(L.lean>pulling && S.sel===i) pulling=L.lean;
      /* giằng co: lò xo quanh chỗ đứng + bạn đang bị kéo giật lùi từng nhịp + ngừng kéo thì giành lại bước */
      L.ov+=(-L.off*60-L.ov*7)*dt; L.off+=L.ov*dt; L.heave=Math.max(0, L.heave-dt*3);
      if(S.sel===i && L.st==='wait'){ L.idle+=dt;
        if(L.n<L.n0){ L.wear+=dt/L.life; if(L.wear>.7 && !L.warn){ L.warn=true; chant.textContent='⚠️'; animateOnce(chant,'kb-pop'); say(tr('Dây sắp đứt rồi, con kéo nhanh tay nào!','The rope is fraying. Pull quickly!')); } if(L.wear>=1) snap(L); }
        if(!calm()){ L.hvT-=dt; if(L.hvT<=0){ L.hvT=.5+Math.random()*.5; L.ov-=2.4; L.heave=1; S.tug=1; tone(92, .05, 'sine', 0, .045); const d=el('span','kb-dust','💨'); d.style.left=(laneX(i)*100)+'%'; d.style.top=((Y0+(Y1-Y0)*L.p)*100)+'%'; field.appendChild(d); setTimeout(()=>d.remove(), 600); } }
        if(L.idle>1.6 && L.n<Math.min(L.n0, L.best+BACK)){ L.idle=0; L.n++; L.num.textContent=L.n; animateOnce(L.num,'kb-pop'); L.ov-=3.4; L.heave=1; S.tug=1; bubble(L, L.a[4], 1000); if(L.n===L.best+1) moo(L.a[3]); } }
      const pd=Math.max(-.04, Math.min(1.03, L.p+L.off/L.n0)), hv=L.heave;
      let x=laneX(i)*S.W+(hv ? Math.sin(now/38)*hv*S.u*.03 : 0), y=(Y0+(Y1-Y0)*pd)*S.H, sc=.8+.45*L.p, op=1;
      if(L.st==='sulk'){ sulkL=L; L.sulkT-=dt; if(L.sulkT<=0) unsulk(L, false); }
      if(L.st==='home'){ L.t=Math.min(1, L.t+dt*1.1); const e=L.t*L.t; x+=(HX*S.W-x)*e; y+=(HY*S.H-y)*e-Math.sin(L.t*Math.PI)*S.u*.5; sc*=1-.5*e; op=1-Math.max(0, L.t-.75)*4; }
      L.x=x; L.y=y; L.node.style.transform=`translate(${x}px, ${y}px) translate(-50%,-100%) scale(${sc.toFixed(3)}, ${(sc*(1-.09*hv)).toFixed(3)}) rotate(${(-L.lean*11+Math.sin(now/55)*hv*5).toFixed(1)}deg)`; L.node.style.opacity=op; L.node.style.zIndex=10+Math.round(L.p*10);
      if(L.st==='home' || L.st==='in' || L.st==='back'){ R1[i].setAttribute('d',''); R2[i].setAttribute('d',''); }
      else { const on=S.sel===i, x2=x, y2=y-S.u*sc*.45, sag=on ? Math.sin(now/45)*(L.lean+L.heave)*4 : S.H*.05+Math.sin(now/900+L.ph)*3, d=`M${bx} ${by} Q${(bx+x2)/2} ${(by+y2)/2+sag} ${x2} ${y2}`; R1[i].setAttribute('d', d); R2[i].setAttribute('d', d); R1[i].style.opacity=on ? 1 : .45; R2[i].style.opacity=on ? 1 : .45; const wr=L.wear>.45 ? L.wear : 0; R1[i].style.stroke=wr>.7 ? '#c9564a' : wr ? '#a8684a' : ''; R1[i].style.strokeWidth=wr ? (5-2.6*wr).toFixed(1) : ''; R2[i].style.strokeDasharray=wr>.7 ? '2 5' : ''; } });
    S.tug=Math.max(0, (S.tug||0)-dt*3.2); S.fall=Math.max(0, (S.fall||0)-dt*1.1); bear.style.setProperty('--lean', (pulling*-12+S.tug*9-Math.min(1, S.fall*2)*62)+'deg'); bear.style.setProperty('--ty', (-S.tug*S.u*.13)+'px'); dog.style.setProperty('--lean', (pulling*-12+S.tug*9)+'deg'); dog.style.setProperty('--ty', (-S.tug*S.u*.1)+'px');
    if(sulkL){ treat.style.transform=`translate(${Math.max(40, Math.min(S.W-40, sulkL.x))}px, ${sulkL.y-S.u*1.15}px) translate(-50%,-100%)`; }
    if(S.bubT>0){ S.bubT-=dt*1000; const L=S.bubL; if(L && L.x!=null) bub.style.transform=`translate(${Math.max(50, Math.min(S.W-50, L.x))}px, ${L.y-S.u*(sulkL===L ? 2 : 1.05)}px) translate(-50%,-100%) scale(1)`; if(S.bubT<=0){ bub.classList.remove('on'); bub.style.transform=''; } }
    /* các bạn đang chờ thỉnh thoảng nhún chân, kêu một tiếng (chỉ hiện chữ, không phát tiếng để khỏi ồn) */
    if(!calm()){ S.lifeT-=dt; if(S.lifeT<=0){ S.lifeT=1.6+Math.random()*2.2; const Ls=S.lanes.filter(L=>L && L.st==='wait' && L.i!==S.sel); if(Ls.length){ const L=pick(Ls); animateOnce(L.node.firstChild,'kb-hop'); if(S.bubT<=0 && Math.random()<.5) bubble(L, L.a[4], 1100); } } } }

  size(); drawHerd(); want.hidden=true; for(let i=0;i<KB_LANES;i++) later(()=>spawn(i), i*140); raf=requestAnimationFrame(t=>{ last=t; loop(t); });
  const onR=()=>size(); window.addEventListener('resize', onR);
  later(()=>{ say(tr('Con chạm một bạn, rồi bấm hai nút Dô, Ta để kéo bạn về chuồng nhé! Số trên mình bạn là số nhịp phải kéo.','Tap a friend, then press the two big buttons to pull them home! The number shows how many pulls it takes.')); later(sayWant, 6500); }, 1700);
  return ()=>{ alive=false; cancelAnimationFrame(raf); window.removeEventListener('resize', onR); stage.__kb=null; };
}
GAMES.cowpull = {ic:'🐄', vi:'Kéo bò về chuồng', en:'Pull the cow home', bg:'#a9cf8f', start:startCowPull, mascot:false};
