'use strict';
/* =========================================================
   MINI-GAME: phần dùng chung (kéo-thả, khung cảnh vừa màn hình, chống lặp cảnh)
   + trò 🧸 GẮN ĐÚNG CHỖ
   Các trò: mini.js (gắn đúng chỗ), cook.js (nấu ăn), clean.js (bé sạch sẽ), dance.js (nhảy múa), design.js (bé thiết kế)
   Màu: tông pastel dịu, có bản tối riêng (css/mini.css) – không dùng màu bão hoà mạnh.
   ========================================================= */
const mwait = ms => new Promise(r=>setTimeout(r, ms));
/* tên các hình dùng trong mini-game: [tiếng Việt, tiếng Anh] (tiếng Việt kèm loại từ để đọc "cho 3 quả trứng") */
const MNAME = {
  '👁️':['mắt','eye'], '👃':['mũi','nose'], '👄':['miệng','mouth'], '👂':['tai','ear'], '🦶':['bàn chân','foot'], '✋':['bàn tay','hand'], '🦷':['răng','tooth'],
  '🎩':['mũ','hat'], '🥕':['củ cà rốt','carrot'], '🧣':['khăn quàng','scarf'], '⚫':['cúc áo','button'], '🧹':['cây chổi','broom'], '👡':['dép xăng-đan','sandals'], '👙':['đồ bơi','swimsuit'], '🍦':['kem','ice cream'], '🌂':['ô','umbrella'],
  '👒':['mũ rộng vành','sun hat'], '🕶️':['kính râm','sunglasses'], '👕':['áo phông','T-shirt'], '🧤':['găng tay','gloves'], '🥾':['giày ủng','boots'], '☂️':['ô','umbrella'],
  '🧥':['áo khoác','coat'], '👖':['quần dài','trousers'], '👢':['ủng','rain boots'],
  '🍽️':['cái đĩa','plate'], '🍚':['bát cơm','bowl of rice'], '🥢':['đôi đũa','chopsticks'], '🥄':['cái thìa','spoon'], '🥛':['cốc sữa','glass of milk'], '🧦':['chiếc tất','sock'], '🔑':['chìa khóa','key'], '🧸':['gấu bông','teddy bear'],
  '📕':['quyển sách đỏ','red book'], '📗':['quyển sách xanh lá','green book'], '📘':['quyển sách xanh dương','blue book'], '🚗':['ô tô đồ chơi','toy car'], '⚽':['quả bóng','ball'], '👗':['váy','dress'],
  '🐟':['con cá','fish'], '🐦':['con chim','bird'], '🐶':['con chó','dog'], '🐝':['con ong','bee'], '🐸':['con ếch','frog'], '🌊':['ao nước','pond'], '🌿':['cành cây','branch'], '🍃':['lá sen','lily pad'], '🏠':['ngôi nhà','house'], '🌻':['bông hoa','flower'], 
  '🚑':['xe cứu thương','ambulance'], '🚌':['xe buýt','bus'], '⛵':['thuyền buồm','sailboat'], '✈️':['máy bay','airplane'], '🚂':['tàu hỏa','train'], '🚒':['xe cứu hỏa','fire truck'],
  '🏥':['bệnh viện','hospital'], '🏫':['trường học','school'], '☁️':['đám mây','cloud'], '🛤️':['đường ray','railway'], '🔥':['đám cháy','fire'],
  '⭐':['ngôi sao','star'], '🔔':['quả chuông','bell'], '🍬':['viên kẹo','candy'], '🎀':['chiếc nơ','bow'], '🎁':['hộp quà','gift'], '🔴':['quả châu','bauble'],
  '🕯️':['cây nến','candle'], '🍓':['quả dâu','strawberry'], '🍒':['quả anh đào','cherry'], '🥦':['bông cải xanh','broccoli'],
  '🐠':['cá vàng','goldfish'], '🐡':['cá nóc','pufferfish'], '🐢':['con rùa','turtle'], '🦀':['con cua','crab'], '🐙':['bạch tuộc','octopus'], '🐚':['vỏ ốc','shell'], '🐄':['con bò','cow'], '🐓':['con gà','rooster'],
  '🌷':['hoa tulip','tulip'], '🍄':['cây nấm','mushroom'], '🐞':['bọ rùa','ladybug'], '🦋':['con bướm','butterfly'], '☀️':['ông mặt trời','sun'],
  '🎈':['bóng bay','balloon'], '🌳':['cái cây','tree'], '🐕':['con chó','dog'], '✏️':['bút chì','pencil'], '📏':['thước kẻ','ruler'], '📒':['quyển vở','notebook'], '🖍️':['bút sáp','crayon'], '🍳':['cái chảo','pan'],
  '⛱️':['ô che nắng','beach umbrella'], '🏰':['lâu đài cát','sandcastle'], '🦆':['con vịt','duck'], '🐈':['con mèo','cat'], '🌈':['cầu vồng','rainbow'], '🌙':['mặt trăng','moon'], '🦉':['con cú','owl']
};
const mname = e => { const n=MNAME[e]; return n ? tr(n[0], n[1]) : ''; };
const Mini = {
  /* dữ liệu riêng từng bé (mini-game): cảnh đã chơi, chế độ đã chọn, tranh thiết kế */
  data(){ return store.get('mini', {}) || {}; },
  save(d){ store.set('mini', d); },
  get(k, def){ const d=this.data(); return d[k]===undefined ? def : d[k]; },
  set(k, v){ const d=this.data(); d[k]=v; this.save(d); },
  /* chọn cảnh chưa chơi; chơi hết thì làm vòng mới (không lặp lại cảnh vừa chơi) */
  next(key, list){
    let seen=(this.get('seen_'+key, [])||[]).filter(id=>list.some(s=>s.id===id));
    let pool=list.filter(s=>!seen.includes(s.id));
    if(!pool.length){ seen=seen.slice(-1); pool=list.filter(s=>!seen.includes(s.id)); }
    const s=pick(pool); seen.push(s.id); this.set('seen_'+key, seen); return s;
  },
  lv(){ return typeof levelNum==='function' ? levelNum() : 0; },
  hit(n, x, y, pad=0){ const r=n.getBoundingClientRect(); return x>=r.left-pad && x<=r.right+pad && y>=r.top-pad && y<=r.bottom+pad; },
  c(n){ const r=n.getBoundingClientRect(); return {x:r.left+r.width/2, y:r.top+r.height/2}; },
  /* kéo một hình: thả trúng đích (accept) thì onOk, không thì nảy về chỗ cũ */
  drag(node, o){
    node.classList.add('mg-dr');
    draggable(node, {
      onStart(){ node.style.transition='none'; node.classList.add('mg-drag'); sfx.tap(); o.onStart && o.onStart(); },
      onMove(dx, dy, ev){ node.style.transform=`translate(${dx}px,${dy}px) scale(1.12)`;
        o.targets().forEach(t=>t.classList.toggle('mg-near', Mini.hit(t, ev.clientX, ev.clientY, 18) && (!o.accept || o.accept(t)))); o.onMove && o.onMove(ev); },
      onDrop(x, y){
        node.classList.remove('mg-drag'); const T=o.targets(); T.forEach(t=>t.classList.remove('mg-near'));
        const t=T.find(t=>Mini.hit(t, x, y, 18) && (!o.accept || o.accept(t))) || T.find(t=>Mini.hit(t, x, y, 18));
        const back=()=>{ node.style.transition='transform .35s cubic-bezier(.3,1.6,.5,1)'; node.style.transform=''; };
        if(t && (!o.accept || o.accept(t))){ node.style.transform=''; o.onOk(t, x, y); }
        else { back(); if(t && o.onBad) o.onBad(t); else if(o.onMiss) o.onMiss(x, y); }
      }
    });
  },
  /* khung cảnh tỉ lệ cố định (mặc định 4:3) luôn vừa vùng chứa; --u = 1% chiều rộng khung */
  /* bản 335 (DT2): o.tall = tỉ lệ khung khi máy dọc (số < 1). Khung gắn lớp .tall; trò xếp lại vị trí bằng Mini.onTall / Mini.tallLay, xoay máy giữa ván thì đổi qua lại, không dựng lại cảnh. */
  isTall(){ return innerHeight>innerWidth*1.2; },
  onTall(board, fn){ (board.__tall=board.__tall||[]).push(fn); fn(board.classList.contains('tall')); },
  /* nodes[i] nhận chỗ L[i] khi khung dọc, tính bằng u (1u = 1% bề ngang; khung 4:5 cao 125u): [x,y,s] theo tâm · [x,y,w,h] theo góc trên trái. Máy ngang trả lại chỗ cũ. */
  TALL: 4/5,
  tallLay(board, nodes, L){ const P=['left','top','width','height','--s'], keep=nodes.map(n=>P.map(p=>n.style.getPropertyValue(p))), H=100/this.TALL;
    this.onTall(board, on=>nodes.forEach((n,i)=>{ const v=on && L[i], put=(p, x)=>x==='' ? n.style.removeProperty(p) : n.style.setProperty(p, x);
      if(!v){ P.forEach((p,k)=>put(p, keep[i][k])); return; }
      put('left', v[0]+'%'); put('top', v[1]/H*100+'%'); if(v.length>3){ put('width', v[2]+'%'); put('height', v[3]/H*100+'%'); } else put('--s', String(v[2])); })); },
  /* bản 336 (DT3): cảnh SVG đổi khung nhìn khi máy dọc. at() trả [x,y,w] của khung dọc cho hình đang vẽ (cao = w / tỉ lệ), land = khung nhìn máy ngang */
  tallView(board, ratio, at, land='0 0 400 300'){ const f=()=>{ const s=board.querySelector('svg'); if(!s) return; const v=board.classList.contains('tall') && at(); s.setAttribute('viewBox', v ? `${v[0]} ${v[1]} ${v[2]} ${(v[2]/ratio).toFixed(1)}` : land); }; this.onTall(board, f); return f; },
  /* nền rộng hết khung (width=400) thì vẽ dài ra ngoài mép, để khung dọc nhìn rộng hơn vẫn kín màu */
  bleed(b){ return b.replace(/<rect (?:x="0" )?(?:y="([\d.]+)" )?width="400" height="([\d.]+)"/g, (m,y,h)=>{ let t=+y||0, e=t+(+h); if(t<=0) t-=300; if(e>=300) e+=300; return `<rect x="-200" y="${t}" width="800" height="${e-t}"`; }); },
  fit(wrap, board, ratio0=4/3, o={}){
    let ratio=ratio0; const turn=()=>{ if(!o.tall) return; const on=Mini.isTall(); ratio=on ? o.tall : ratio0; if(board.classList.contains('tall')===on) return; board.classList.toggle('tall', on); (board.__tall||[]).forEach(fn=>fn(on)); };
    // bố cục 2026-12-14 (1b): cảnh vẽ theo khung cố định (không giãn được) – máy ngang thì khay đồ (.mg-tray, khối duy nhất nằm sau vùng cảnh) sang cạnh phải để cảnh to hơn
    const root=wrap.parentElement, side=()=>{ if(!root || !root.classList.contains('mg')) return;
      const kids=[...root.children], i=kids.indexOf(wrap), before=kids.slice(0,i).filter(x=>!x.classList.contains('mg-title')), after=kids.slice(i+1);
      const R=root.getBoundingClientRect(), on=after.length===1 && after[0].matches('.mg-tray,.dc-pad') && R.width>R.height*1.25;
      const key=on ? 'on'+before.length : ''; if(root.dataset.sideKey===key) return; root.dataset.sideKey=key;   // tính lại khi số hàng trên cảnh đổi
      root.classList.toggle('side-tray', on);
      root.style.gridTemplateRows = on ? (before.length ? `repeat(${before.length}, auto) ` : '')+'minmax(0,1fr)' : '';
      wrap.style.gridRow = on ? String(before.length+1) : ''; if(after[0]) after[0].style.gridRow = on ? `1 / span ${before.length+1}` : ''; };
    /* bản 334 (DT1): máy dọc, khung tỉ lệ cố định → câu hỏi, bảng, khay nút thành một khối liền nhau (lớp .short); câu trong bảng (.ms-line) lên trên bảng kèm 🔊.
       Trả về cỡ vùng cảnh, hoặc null khi không áp dụng (máy ngang, tỉ lệ tính theo vùng chứa, trò không có khay ngay sau bảng). */
    let ask=null; const ln=()=>root.querySelector('.ms-line');
    const short=()=>{ const tray=wrap.nextElementSibling, on=!!root && root.classList.contains('mg') && typeof ratio==='number' && innerHeight>innerWidth*1.2 && !!tray && tray===root.lastElementChild && tray.matches('.mg-tray,.dc-pad');
      if(root && root.classList.contains('short')!==on){ root.classList.toggle('short', on); const l=ln();
        if(on && l && board.contains(l)){ ask=el('div','mg-ask'); const b=el('button','mg-say','🔊'); b.setAttribute('aria-label', tr('Nghe lại','Listen again')); b.onclick=()=>say(l.textContent.replace(/°/g, tr(' độ',' degrees'))); ask.append(l, b); root.insertBefore(ask, wrap); }
        else if(!on && ask){ board.insertBefore(ask.firstChild, board.firstChild); ask.remove(); ask=null; }
        if(!on){ wrap.style.height=''; wrap.style.marginTop=''; } }
      if(!on) return null;
      const cs=getComputedStyle(root), gap=parseFloat(cs.rowGap)||0, W=root.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight), H=root.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom); if(W<=0 || H<=0) return null;
      let head=0; for(const k of root.children) if(k!==wrap && k!==tray && k.offsetHeight) head+=k.offsetHeight+gap;
      const room=H-head-gap-tray.offsetHeight-8, h=Math.max(90, Math.min(W/ratio, room)), low=Math.max(tray.offsetHeight, 170);   // chừa sẵn 170 px cho khay để bảng không nhảy khi đổi nút
      wrap.style.height=h+'px'; (ask || wrap).style.marginTop=Math.max(0, (H-head-gap-h-low)*.4)+'px'; return {width:W, height:h}; };
    const f=()=>{ turn(); side(); const r=short() || wrap.getBoundingClientRect(); if(!r.width || !r.height) return;
      const rt=typeof ratio==='function' ? ratio(r) : ratio; if(typeof ratio==='function') board.classList.toggle('tall', rt<1);   // bản 184: cảnh có bố cục dọc riêng (máy dọc) – lớp .tall
      const w=Math.max(120, Math.min(r.width, r.height*rt)), h=w/rt;
      board.style.width=w+'px'; board.style.height=h+'px'; board.style.setProperty('--u', (w/100)+'px'); };
    // đo lại mỗi khi vùng chứa đổi cỡ (hàng nút, khay đồ được thêm sau, xoay máy…)
    f(); requestAnimationFrame(f);
    let ro=null; if(typeof ResizeObserver!=='undefined'){ ro=new ResizeObserver(()=>f()); ro.observe(wrap); if(root && root.classList.contains('mg')){ ro.observe(root); if(wrap.nextElementSibling) ro.observe(wrap.nextElementSibling); } }
    window.addEventListener('resize', f);
    return ()=>{ if(ro) ro.disconnect(); window.removeEventListener('resize', f); };
  },
  /* bố cục 2026-12-14 (1b): bảng giãn lấp vùng chứa trong khoảng tỉ lệ cho phép – máy ngang 4:3…21:9, máy dọc 9:20…3:4.
     --u = cạnh ngắn / 75 (cùng thang với bảng 4:3 cũ: cao 75u); --bw, --bh = bề ngang, bề cao bảng tính bằng u. Bảng dọc có lớp "tall". */
  fitStretch(wrap, board, o={}){
    const land=o.land||[4/3, 21/9], tall=o.tall||[9/20, 3/4];
    const f=()=>{ const r=wrap.getBoundingClientRect(); if(!r.width || !r.height) return;
      const k=r.width/r.height, rng=k>=1 ? land : tall, ratio=Math.min(rng[1], Math.max(rng[0], k));
      const w=Math.max(120, Math.min(r.width, r.height*ratio)), h=w/ratio, u=Math.min(w,h)/75;
      board.style.width=w+'px'; board.style.height=h+'px'; board.style.setProperty('--u', u+'px');
      board.style.setProperty('--bw', (w/u).toFixed(3)); board.style.setProperty('--bh', (h/u).toFixed(3));
      board.classList.toggle('tall', h>w);
      if(o.onFit) o.onFit(w, h, u); };   // cỡ bảng (px) và u, cho trò cần tính thêm
    f(); requestAnimationFrame(f);
    let ro=null; if(typeof ResizeObserver!=='undefined'){ ro=new ResizeObserver(()=>f()); ro.observe(wrap); }
    window.addEventListener('resize', f);
    return ()=>{ if(ro) ro.disconnect(); window.removeEventListener('resize', f); };
  },
  /* tên cảnh + nút ☰ lên thanh trên cùng (cạnh 🏠) – vùng chơi không mất một hàng (1b) */
  lift(stage){
    Mini.unlift(); const t=stage.querySelector('.mg-title'), bar=document.querySelector('#game > .bar'); if(!t || !bar) return;
    // chỉ nhấc ☰ và tên cảnh; phần trò gắn thêm vào tiêu đề (nút ngôn ngữ…) ở lại vùng chơi thành một hàng nhỏ
    const extra=[...t.children].slice(2); if(extra.length){ const x=el('div','mg-titlex'); x.append(...extra); t.replaceWith(x); } else t.remove();
    t.classList.add('lifted'); bar.insertBefore(t, bar.querySelector('.starbox')); bar.classList.add('has-scene');
  },
  unlift(){ const bar=document.querySelector('#game > .bar'); if(!bar) return; bar.querySelectorAll('.mg-title').forEach(t=>t.remove()); bar.classList.remove('has-scene'); },
  /* thang gợi ý 3 nấc khi kéo sai (không phạt): 1) nói bé vừa kéo gì · 2) vài món sai mờ đi + nhắc lại lời nhờ · 3) món đúng sáng lên, bàn tay làm mẫu đường kéo */
  ladder({miss, it, items, isOk, target, sayWrong, sayAgain}){
    if(miss===2){ it.classList.add('fe-dim'); shuffle(items.filter(x=>!isOk(x) && x!==it)).slice(0, Math.max(1, Math.floor((items.length-2)/2))).forEach(x=>x.classList.add('fe-dim'));
      say([...sayWrong, ...sayAgain()]); return; }
    say(sayWrong);
    if(miss>=3){ const okI=items.find(isOk); items.forEach(x=>x.classList.toggle('fe-hint', x===okI)); Hand.drag(okI, target); }
  },
  /* đặt 1 phần tử theo toạ độ % trong khung: x,y là tâm; s là cỡ (theo % chiều rộng khung) */
  put(n, x, y, s, h){ n.style.left=x+'%'; n.style.top=y+'%'; if(s!=null) n.style.setProperty('--s', s); if(h!=null) n.style.setProperty('--h', h); return n; },
  deco(board, list){
    (list||[]).forEach(d=>{
      const n=d.c ? el('div','mg-shape '+d.c, d.html||'') : el('div','mg-deco'+(d.cls?' '+d.cls:''), d.e);
      if(d.c){ n.style.left=d.x+'%'; n.style.top=d.y+'%'; n.style.width=d.w+'%'; n.style.height=d.h+'%'; }
      else Mini.put(n, d.x, d.y, d.s);
      if(d.r) n.style.rotate=d.r+'deg';
      board.appendChild(n);
    });
  },
  /* Mục Mini game không tính lượt / sao / rương: chỉ lưu cảnh đang làm dở.
     Mở trò → màn chọn cảnh (có "Làm tiếp" nếu đang dở). play(ctx) dựng cảnh; ctx.save(p) lưu tiến độ, ctx.done(câu khen) khi xong. */
  /* bản 125: nền "sống" – lớp chuyển động nhẹ sau mọi khung chơi (bong bóng, tuyết, bướm, lá, mây, ánh lấp lánh) theo cảnh.
     Chỉ CSS transform/opacity, màu nhạt, không chặn chạm; tắt khi máy bật giảm chuyển động. */
  ambientKind(id, key){ const s=(id+' '+key).toLowerCase();
    if(/snow|ice|winter/.test(s)) return 'snow';
    if(/space|night|moon|star|dream|bed/.test(s)) return 'night';
    if(/sea|pond|river|bath|pool|beach|lake|ocean|swamp|island|reef|deep|tank|aquarium|float/.test(s)) return 'water';
    if(/farm|jungle|forest|garden|meadow|hill|park|path|fruit|veg|village|wood|zoo|pets/.test(s)) return 'nature';
    return 'air'; },
  ambient(stage, sc, key){
    const b=stage.querySelector('.mg-board'); if(!b || b.querySelector('.mga')) return;
    const kind=Mini.ambientKind(sc && sc.id || '', key||''), L=el('div','mga mga-'+kind); L.setAttribute('aria-hidden','true');
    const R=(a,b)=>a+Math.random()*(b-a), add=(cls, html, css)=>{ const e=el('span','mga-i '+cls, html||''); Object.entries(css).forEach(([k,v])=>e.style.setProperty(k,v)); L.appendChild(e); };
    add('mga-glow','',{'--x':R(10,70)+'%','--y':R(5,40)+'%','--d':R(14,20)+'s'});
    for(let i=0;i<2;i++) add('mga-cloud','',{'--y':R(3,30)+'%','--d':R(38,60)+'s','--dl':-R(0,50)+'s','--s':R(.7,1.2)});
    if(kind==='water') for(let i=0;i<7;i++) add('mga-bub','',{'--x':R(3,95)+'%','--d':R(7,13)+'s','--dl':-R(0,12)+'s','--s':R(.5,1.3)});
    if(kind==='snow') for(let i=0;i<9;i++) add('mga-flake','',{'--x':R(2,98)+'%','--d':R(9,16)+'s','--dl':-R(0,15)+'s','--s':R(.5,1.2)});
    if(kind==='nature'){ for(let i=0;i<2;i++) add('mga-fly','🦋',{'--x':R(10,80)+'%','--y':R(10,60)+'%','--d':R(16,24)+'s','--dl':-R(0,20)+'s'});
      for(let i=0;i<3;i++) add('mga-leaf', pick(['🍃','🌸','🍂']),{'--x':R(5,90)+'%','--d':R(12,20)+'s','--dl':-R(0,18)+'s'}); }
    if(kind==='night' || kind==='air') for(let i=0;i<6;i++) add('mga-tw','',{'--x':R(3,97)+'%','--y':R(3,90)+'%','--d':R(2.5,5)+'s','--dl':-R(0,5)+'s'});
    b.insertBefore(L, b.firstChild);
    // nhạc nền theo cảnh
    // bản 158: quán bánh / bếp → cafe; vũ trụ, rô-bốt, ảo thuật → space
    const sid=(sc && sc.id || '')+' '+key;
    const theme = /space|moon|rocket|planet/.test(sid) || /robot|magic|circuit/.test(key) ? 'space'
      : /cook|pizza|stack|bake|cake|shop|market|cafe/.test(sid) ? 'cafe'
      : /treasure|race|rescue|post/.test(key) ? 'adventure' : {water:'sea', snow:'snow', nature:'forest', night:'night', air:'bouncy'}[kind];
    if(typeof Music!=='undefined') Music.setTheme(theme);
  },
  /* bản 326 (SX2): chạm trò là chơi ngay. Cảnh mở đầu: đang chơi dở → làm tiếp; không thì cảnh chưa làm xong (ưu tiên cảnh gợi ý hợp lớp 👉); làm hết rồi → cảnh kế của cảnh chơi gần nhất.
     Trò mà chọn chính là phần chơi thì gọi run(…, {ask:true}) để vẫn mở màn chọn. Bài test cũ chờ màn chọn: chỉ vào thẳng khi đặt BHV_DIRECT. */
  direct(){ return !window.BHV_TEST || !!window.BHV_DIRECT; },
  first(key, list){
    const prog=Mini.get('prog_'+key, null), cur=prog && list.find(s=>s.id===prog.id); if(cur && prog.step) return [cur, prog];
    const done=Mini.get('done_'+key, []), todo=list.filter(s=>!done.includes(s.id)); if(todo.length) return [todo.find(s=>s.rec && s.rec()) || todo[0], null];
    return [list[(list.findIndex(s=>s.id===Mini.get('last_'+key, ''))+1)%list.length], null]; },
  run(stage, key, list, play, opt){
    let off=[];
    const clean=()=>{ off.forEach(f=>{ try{ f(); }catch(e){} }); off=[]; stage.__step=null; Mini.unlift(); };
    const menu=()=>{ clean(); Mini._play=null; session++; stopSpeech(); Mini.menu(stage, key, list, open, free); };
    /* MH2: chơi tự do với đồ bé đã làm; không đụng tới ván đang dở, không màn kết */
    const free=pid=>{ clean(); session++; stopSpeech(); stage.innerHTML=''; Mini._play=null; stage.__scene=null; stage.__sw=null; stage.__auto=null; Mini.playFree(stage, key, {off, menu, key, free}, pid); Mini.lift(stage); };
    const open=(sc, prog)=>{
      clean(); session++; stopSpeech(); stage.innerHTML='';
      Mini._play=null; const L=Mini.modes && Mini.modes[key] && prog && prog.lv!=null ? prog.lv : Mini.pickLv ? Mini.pickLv(key) : Mini.lv(); Mini._play={key, lv:L}; Mini._hinted=false;   // MG1: mức của cảnh đang mở
      const swap=Mini.swaps && Mini.swaps[key] && !sc.focus && (prog && prog.step ? prog.sw : Mini.role(key)) ? 1 : 0;   // MH1: đổi vai; Làm tiếp giữ vai cũ
      const seen=Mini.get('done_'+key, []).includes(sc.id);   // MH3: cảnh đã làm xong ít nhất một lần thì nói ngắn, bé chạm thì lời mở đầu dừng
      if(seen){ const hush=()=>{ stage.removeEventListener('pointerdown', hush, true); if(isSaying()) stopSpeech(); }; stage.addEventListener('pointerdown', hush, true); off.push(()=>stage.removeEventListener('pointerdown', hush, true)); }
      const ctx={sc, prog, off, menu, key, lv:L, swap, free, seen, stage,
        again:()=>{ Mini.set('prog_'+key, null); open(sc, null); },
        save:p=>Mini.set('prog_'+key, Object.assign({id:sc.id}, Mini.modes && Mini.modes[key] ? {lv:L} : null, swap ? {sw:1} : null, p)),
        done:line=>{ if(!Mini.get('tip_menu', 0) && list.length>1 && Mini.direct()) Mini._tip=true; Mini.set('prog_'+key, null); const d=Mini.get('done_'+key, []); if(!d.includes(sc.id)){ d.push(sc.id); Mini.set('done_'+key, d); }
          const up=Mini.nextMode ? Mini.nextMode(key, L) : null;
          Mini.finish(stage, {line, up:up && {html:`🌟 ${tr('Thử kiểu mới','Try a new style')}: ${up[1]} ${tr(up[2], up[3])}`, go:()=>{ Mini.setMode(key, up[0]); Mini.set('prog_'+key, null); open(sc, null); }}, again:ctx.again, menu, next:()=>{ const d2=Mini.get('done_'+key, []), i=list.indexOf(sc);
            // cảnh kế tiếp: ưu tiên cảnh bé chưa làm, hết thì lần lượt vòng lại
            const nx=list.slice(i+1).concat(list.slice(0,i+1)).find(s=>!d2.includes(s.id)) || list[(i+1)%list.length]; Mini.set('prog_'+key, null); open(nx, null); }}); }};
      if(!prog) Mini.set('prog_'+key, {id:sc.id});
      Mini.set('last_'+key, sc.id); stage.__scene=sc.id; stage.__sw=null; if(swap) Mini.swaps[key](stage, ctx); else play(ctx); Mini.lift(stage); Mini.ambient(stage, sc, key);
      if(Mini._tip){ Mini._tip=false; const s0=session; setTimeout(()=>{ const b=document.querySelector('#game .mg-back'); if(s0!==session || !b || !stage.isConnected) return; Mini.set('tip_menu', 1); Hand.tap(b, {ms:3500}); }, 1200); }   // SX2: lần đầu bé làm xong một cảnh, bàn tay chỉ ☰ một lần
    };
    stage.__open=(id, resume)=>open(list.find(s=>s.id===id), resume ? Mini.get('prog_'+key, null) : null);
    stage.__menu=menu; stage.__free=free;
    requestAnimationFrame(()=>{ if(!stage.isConnected) return; if((opt && opt.ask) || !Mini.direct() || !list.length) return menu(); const [sc, prog]=Mini.first(key, list); open(sc, prog); });
    return clean;
  },
  /* 🖼️ kệ "Bé làm" (MG3, bản 296): 6 món gần nhất của mỗi trò, chỉ lưu dữ liệu ngắn, theo bé (kho mini). Trò khai báo Mini.shelf[trò] = {ic(món), prog(món)} */
  MADE_MAX: 6, shelf: {},
  /* MK1: bản đồ màn – mọi màn đều mở; chia nhóm dễ/vừa/khó, màn gợi ý chơi tiếp có viền sáng và chữ "Tiếp theo". cuts = [màn cuối nhóm dễ, màn cuối nhóm vừa] */
  levels(nodes, cuts){
    const G=[['🌱','Dễ','Easy'],['🌿','Vừa','Medium'],['🌳','Khó','Hard']], at=n=>nodes.querySelector(`[data-n="${n}"]`);
    [1, cuts[0]+1, cuts[1]+1].forEach((n,i)=>{ const b=at(n); if(b) nodes.insertBefore(el('div','mg-lvg', `${G[i][0]} ${tr(G[i][1], G[i][2])}`), b); });
    const nx=nodes.querySelector('.next'); if(!nx) return; nx.appendChild(el('i','mg-nx', tr('Tiếp theo','Next'))); nx.setAttribute('aria-label', (nx.getAttribute('aria-label')||'')+', '+tr('tiếp theo','next'));
    requestAnimationFrame(()=>{ try{ nx.scrollIntoView({block:'center'}); }catch(e){} });
  },
  /* MK1: chờ ms rồi chạy fn; bé chạm vào area thì chạy ngay (bỏ qua 400 ms đầu để không lỡ tay). Cú chạm đó không lọt vào nút bên dưới, fn chỉ chạy một lần. */
  skip(area, fn, ms){
    const s=session, t0=Date.now(); let gone=false;
    const go=()=>{ if(gone) return; gone=true; area.removeEventListener('click', tap, true); if(s===session && area.isConnected) fn(); };
    const tap=e=>{ if(gone || Date.now()-t0<400) return; e.stopPropagation(); e.preventDefault(); stopSpeech(); go(); };
    area.addEventListener('click', tap, true); setTimeout(go, ms);
  },
  /* MH3: bé ngồi yên. 8 giây không chạm → fn(1) nhắc lại việc cần làm; thêm 8 giây → fn(2) bàn tay chỉ; rồi im tới khi bé chạm.
     Không đếm lúc máy đang nói, lúc màn đang ẩn hay khi đã xong cảnh. fn trả về false = lúc này chưa có gì để nhắc (đếm lại). Chơi tự do thì không gọi. */
  IDLE: 8000,
  idle(ctx, fn){
    const st=ctx.stage; let n=0, t0=Date.now(); const wake=()=>{ n=0; t0=Date.now(); };
    const iv=setInterval(()=>{ if(n>1) return; if(document.hidden || !st.offsetParent || isSaying() || st.querySelector('.mg-done')){ t0=Date.now(); return; }
      if(Date.now()-t0<Mini.IDLE) return; t0=Date.now(); if(fn(n+1)!==false) n++; }, 250);
    st.addEventListener('pointerdown', wake, true); window.addEventListener('keydown', wake, true);
    ctx.off.push(()=>{ clearInterval(iv); st.removeEventListener('pointerdown', wake, true); window.removeEventListener('keydown', wake, true); });
  },
  made(key){ const a=this.get('made_'+key, []); return Array.isArray(a) ? a : []; },
  keep(key, it){ it.id=it.id || Date.now().toString(36)+randInt(100,999); this.set('made_'+key, this.made(key).filter(x=>x.id!==it.id).concat([it]).slice(-this.MADE_MAX)); return it.id; },
  shelfRow(key, list, open){
    const F=this.shelf[key], L=F ? this.made(key) : []; if(!L.length) return null; const row=el('div','mg-shelf', `<b>🖼️ ${tr('Bé làm','I made')}</b>`);
    L.slice().reverse().forEach(it=>{ const sc=list.find(s=>s.id===it.sc); if(!sc) return; const b=el('button','mg-made', F.ic(it)); b.dataset.id=it.id; b.setAttribute('aria-label', tr('Mở lại món bé làm','Open what you made'));
      b.onclick=()=>{ sfx.boing(); open(sc, Object.assign({id:sc.id, step:1}, F.prog(it))); }; row.appendChild(b); }); return row; },
  /* màn chọn cảnh: cảnh đang dở có "▶️ Làm tiếp" và "🔄 Làm mới"; chạm cảnh khác là làm mới cảnh đó */
  menu(stage, key, list, open, free){
    stage.innerHTML='';
    const prog=Mini.get('prog_'+key, null), cur=prog && list.find(s=>s.id===prog.id), done=Mini.get('done_'+key, []);
    const root=el('div','mg mg-menu'), grid=el('div','mg-cards');
    if(cur && prog.step){
      const bar=el('div','mg-wip'), a=el('button','mg-cont', `▶️ ${tr('Làm tiếp','Continue')} <b>${prog.sw ? '🔄 ' : ''}${cur.ic} ${tr(cur.vi, cur.en)}</b>`), b=el('button','mg-new', `🔄 ${tr('Làm mới','Start over')}`);
      a.onclick=()=>{ sfx.boing(); open(cur, prog); }; b.onclick=()=>{ sfx.tap(); Mini.set('prog_'+key, null); open(cur, null); };
      bar.append(a, b); root.appendChild(bar);
    }
    const tws=[], twist=()=>{ const lv=Mini.pickLv ? Mini.pickLv(key) : Mini.lv(); tws.forEach(([s,n])=>{ n.hidden=!s.tw(lv); }); };   // MG2: ✨ = cảnh có luật riêng ở kiểu chơi đang chọn
    const rrow=Mini.roleRow ? Mini.roleRow(key) : null; if(rrow) root.appendChild(rrow);
    const mrow=Mini.modeRow ? Mini.modeRow(key, twist) : null; if(mrow) root.appendChild(mrow);
    const shelf=this.shelfRow(key, list, open); if(shelf) root.appendChild(shelf);
    list.forEach((s,i)=>{
      const wip = cur===s && prog.step;
      const c=el('button','mg-card'+(wip?' wip':''), `<span class="ic">${s.ic}</span><span class="nm">${tr(s.vi, s.en)}</span>${wip?'<span class="mg-badge">⏸</span>':done.includes(s.id)?'<span class="mg-badge">✓</span>':s.rec&&s.rec()?'<span class="mg-badge">👉</span>':''}`);
      if(s.tw){ const n=el('span','mg-tw','✨'); n.setAttribute('aria-label', tr('có điều mới','something new')); c.appendChild(n); tws.push([s,n]); }
      const mk=Mini.marks && Mini.marks[key] && Mini.marks[key](s); if(mk){ const n=el('span','mg-tw', mk[0]); n.setAttribute('aria-label', mk[1]); c.appendChild(n); }
      c.dataset.id=s.id; c.style.animationDelay=Math.min(i*0.03, 0.6)+'s';
      c.onclick=()=>{ sfx.boing(); if(wip) open(s, prog); else { Mini.set('prog_'+key, null); open(s, null); } };
      grid.appendChild(c);
    });
    const rnd=el('button','mg-card mg-rand', `<span class="ic">🎲</span><span class="nm">${tr('Chọn giúp bé','Surprise me')}</span>`);
    rnd.onclick=()=>{ sfx.boing(); Mini.set('prog_'+key, null); { const R=list.filter(s=>s.rec && s.rec()); open(Mini.next(key, R.length ? R : list), null); } };
    grid.prepend(rnd); twist(); { const f=free && Mini.freeCard ? Mini.freeCard(key, free) : null; if(f) grid.appendChild(f); }
    root.appendChild(grid); stage.appendChild(root); Mini.cardGrid(root, grid);
    say(cur && prog.step ? tr('Bé làm tiếp hay chọn cái mới nào?','Continue, or pick something new?') : tr('Bé chọn một cái nhé!','Pick one!'));
  },
  /* lưới thẻ cảnh vừa đúng một màn: thử mọi số cột, lấy cách cho thẻ vuông to nhất (1b) */
  cardGrid(root, grid){
    const f=()=>{ if(!grid.isConnected){ if(ro) ro.disconnect(); return; }
      const n=grid.children.length, g=parseFloat(getComputedStyle(grid).columnGap)||10;
      const cs=getComputedStyle(root), px=k=>parseFloat(cs[k])||0, gap=parseFloat(cs.rowGap)||10;
      const W=root.clientWidth-px('paddingLeft')-px('paddingRight'), H=root.clientHeight-px('paddingTop')-px('paddingBottom')-8-[...root.children].filter(x=>x!==grid).reduce((a,x)=>a+x.offsetHeight+gap,0);
      let best=0, bc=1; for(let c=1;c<=n;c++){ const r=Math.ceil(n/c), s=Math.min((W-(c-1)*g)/c, (H-(r-1)*g)/r); if(s>best){ best=s; bc=c; } }
      // thẻ giãn thêm theo chiều còn dư (tối đa dài gấp đôi chiều kia) để lấp màn
      const r=Math.ceil(n/bc), cw=Math.floor((W-(bc-1)*g)/bc), rh=Math.floor((H-(r-1)*g)/r), s=Math.max(64, Math.floor(best));
      const w=Math.max(s, Math.min(cw, Math.round(s*2))), h=Math.max(s, Math.min(rh, Math.round(s*2)));
      grid.style.gridTemplateColumns=`repeat(${bc}, ${w}px)`; grid.style.gridAutoRows=h+'px'; grid.style.width='auto'; grid.style.setProperty('--s', s+'px'); };
    let ro=null; if(typeof ResizeObserver!=='undefined'){ ro=new ResizeObserver(()=>f()); ro.observe(root); }
    f(); requestAnimationFrame(f);
  },
  /* tiêu đề cảnh, có nút về màn chọn (tiến độ vẫn được lưu) */
  head(ctx, title){
    const h=el('div','mg-title'), b=el('button','mg-back','☰');
    b.setAttribute('aria-label', tr('Chọn cái khác','Pick another'));
    b.onclick=()=>{ sfx.tap(); ctx.menu(); };
    h.append(b, el('span', null, title)); return h;
  },
  /* xong 1 cảnh: khen + chọn tiếp (không có rương, không tính lượt) */
  /* bản 114: xong cảnh → khen ngắn, nút "▶️ Chơi tiếp" có thanh chạy, 2,5 giây sau tự sang cảnh kế tiếp (bé thường chơi tiếp);
     bé chạm vào màn khen (không phải nút Chơi tiếp) thì dừng tự chuyển, chờ bé chọn: chọn cái khác / làm lại / về */
  AUTO_NEXT: 2500,
  finish(stage, {line, again, menu, next, up}){
    const quiet=!!stage.querySelector('.mg-quiet');   // GN3: cảnh đi ngủ – không pháo hoa, không nhạc mừng
    if(!quiet){ sfx.win(); confetti(); Mascot.cheer && Mascot.cheer(); }
    say(quiet ? line||'' : [praise(), line||'']); if(typeof NowNext!=='undefined') NowNext.glow();
    const my=session;
    later(()=>{
      if(my!==session) return;
      const o=el('div','mg-done'), c=el('div','mg-donecard'), auto=!!next && (!window.BHV_TEST || window.BHV_QUICK);
      const b0=next ? el('button','btn mg-next'+(auto?' autogo':''), tr('▶️ Chơi tiếp','▶️ Next')) : null;
      const b1=el('button','btn', tr('🧩 Chọn cái khác','🧩 Pick another')), b2=el('button','btn', tr('🔁 Làm lại','🔁 Again')), b3=el('button','btn', tr('🏠 Về','🏠 Home'));
      let gone=false; const go=f=>()=>{ if(gone) return; gone=true; sfx.tap(); f(); };
      if(b0) b0.onclick=go(next); b1.onclick=go(menu); b2.onclick=go(again); b3.onclick=go(goHome);
      const row=el('div','mg-donerow'); row.append(b1, b2, b3); const bu=up ? el('button','btn mg-up', up.html) : null; if(bu) bu.onclick=go(up.go);
      c.append(el('div','mg-donebig','🎉'), el('div','mg-doneline', line||''), ...(b0?[b0]:[]), ...(bu?[bu]:[]), row); o.appendChild(c); stage.appendChild(o);
      if(auto){ o.style.setProperty('--auto', (Mini.AUTO_NEXT/1000)+'s'); let held=false;
        o.addEventListener('pointerdown', e=>{ if(!e.target.closest('.mg-next')){ held=true; o.classList.add('held'); } }, true);
        later(()=>{ if(!held && o.isConnected && my===session) b0.click(); }, Mini.AUTO_NEXT); }
    }, 1200);
  },
  /* kiểm thử: chạm / kéo bằng sự kiện con trỏ thật */
  fire(n, type, x, y){ n.dispatchEvent(new PointerEvent(type, {bubbles:true, cancelable:true, pointerId:1, isPrimary:true, clientX:x, clientY:y})); },
  autoDrag(n, to){ const a=Mini.c(n), b=to.x!=null ? to : Mini.c(to); Mini.fire(n,'pointerdown',a.x,a.y); Mini.fire(n,'pointermove',(a.x+b.x)/2,(a.y+b.y)/2); Mini.fire(n,'pointermove',b.x,b.y); Mini.fire(n,'pointerup',b.x,b.y); }
};

/* =========================================================
   🧸 GẮN ĐÚNG CHỖ – kéo đồ vật vào đúng vị trí trong cảnh
   slot: {e | want:[..], x,y,s (cỡ ô), cap (số món ô chứa), w,h (ô dạng vùng), hint (hình gợi ý), label:[vi,en]}
   rule:true = phải hiểu (thời tiết, nhà của con vật…): lớp 1+ không hiện bóng mờ của đồ vật, chỉ hiện gợi ý
   extra: đồ "gây nhiễu" không có chỗ trong cảnh
   ========================================================= */
const KID_BODY = [{e:'🧒', x:50, y:19, s:15}, {c:'pf-body', x:40, y:31, w:20, h:32}, {c:'pf-legs', x:42, y:62, w:16, h:24}];
const KID_TALL = [[50,26,24],[34,39,32,38],[37,76,26,29]];
/* bản 335 (DT2): chỗ của từng hình và từng ô khi máy dọc (Mini.tallLay; ô vùng ghi tâm x,y rồi w,h như slots) */
const PLACE_TALL = {
  face:{deco:[[14,16,72,98],[14,12,72,26]], slots:[[36,56,16],[64,56,16],[50,72,14],[50,92,18],[10,68,14],[90,68,14]]},
  snow:{deco:[[0,0,100,125],[24,66,52,50],[31,33,38,36],[14,20,12],[86,34,10]], slots:[[50,22,22],[52,50,13],[50,68,18],[50,86,12],[50,101,12],[87,88,22]]},
  car:{deco:[[0,0,100,125],[0,96,100,29],[24,40,52,30],[4,66,92,30]], slots:[[24,97,20],[76,97,20],[50,81,17],[90,79,12],[40,55,18],[62,31,17]]},
  sunny:{deco:[[0,0,100,125],[14,16,18],...KID_TALL], slots:[[50,10,18],[50,27,14],[50,55,27],[50,111,19]]},
  rainy:{deco:[[0,0,100,125],[16,16,20],[86,14,16],...KID_TALL], slots:[[84,48,24],[50,55,27],[50,88,22],[50,111,19]]},
  cold:{deco:[[0,0,100,125],[14,18,14],[88,28,12],...KID_TALL], slots:[[50,39,18],[50,63,26],[81,60,18],[50,89,21],[50,112,19]]},
  table:{deco:[[4,28,92,84]], slots:[[36,74,28],[68,74,20],[14,74,15],[87,74,15],[50,44,17]]},
  tidy:{deco:[[0,94,100,31],[5,8,42,72],[22,86,56,34],[54,8,41,72]], slots:[[26,44,38,64],[50,104,50,28],[74.5,44,37,64]]},
  homes:{deco:[[0,0,100,72],[0,68,100,57],[3,84,46,34],[76,46,46]], slots:[[20,104,17],[76,30,17],[30,62,26],[84,98,18],[39,92,14]]},
  vehicles:{deco:[[0,0,100,50],[0,48,100,77],[0,72,100,15]], slots:[[18,58,22],[50,58,22],[60,20,22],[80,106,22],[82,58,20],[26,106,22]]},
  xmas:{deco:[[0,104,100,21],[50,60,100]], slots:[[50,16,15],[35,48,13],[64,60,13],[42,75,13],[61,38,12],[14,108,20],[86,108,20]]},
  cake:{deco:[[6,98,88,15],[14,56,72,48]], slots:[[30,46,18],[50,46,18],[70,46,18],[29,83,15],[50,83,15],[71,83,15]]},
  tank:{deco:[[4,4,92,117]], slots:[[28,30,18],[72,24,18],[62,64,20],[24,100,17],[78,94,19],[50,110,13]]},
  garden:{deco:[[0,0,100,72],[0,68,100,57]], slots:[[16,18,20],[60,18,20],[82,50,16],[20,84,24],[50,92,18],[72,108,15],[88,88,13]]},
  skyland:{deco:[[0,0,100,64],[0,64,100,61]], slots:[[50,32,94,58],[50,94,94,54]]},
  bag:{deco:[[2,92,96,33],[50,62,76]], slots:[[50,66,62,72]]},
  beach:{deco:[[0,0,100,46],[0,42,100,36],[0,76,100,49]], slots:[[84,18,20],[28,58,22],[22,92,28],[62,92,24],[86,104,13],[46,114,14]]},
  night:{deco:[[0,0,100,125],[-10,92,120,45]], slots:[[78,20,22],[18,18,13],[42,36,12],[52,14,12],[28,88,20],[62,64,22]]}
};
const PLACE_SCENES = [
  {id:'face', ic:'🙂', vi:'Khuôn mặt', en:'A face', say:['Bé gắn mắt, mũi, miệng và tai cho bạn nhé!','Put the eyes, nose, mouth and ears on the face!'],
    deco:[{c:'pf-face', x:27, y:8, w:46, h:84}, {c:'pf-hair', x:27, y:5, w:46, h:22}],
    slots:[{e:'👁️',x:41,y:42,s:10},{e:'👁️',x:59,y:42,s:10},{e:'👃',x:50,y:56,s:9},{e:'👄',x:50,y:73,s:11},{e:'👂',x:24,y:52,s:9},{e:'👂',x:76,y:52,s:9}],
    extra:['🦶','✋','🦷'], done:['Bạn cười tươi quá!','What a happy face!']},
  {id:'snow', ic:'⛄', vi:'Người tuyết', en:'Snowman', say:['Mình cùng trang trí người tuyết nào!','Let\'s dress up the snowman!'],
    deco:[{c:'pf-sky-w', x:0, y:0, w:100, h:100}, {c:'pf-snow', x:33, y:52, w:34, h:42}, {c:'pf-snow', x:38, y:24, w:24, h:31}, {e:'❄️', x:12, y:16, s:7}, {e:'❄️', x:86, y:28, s:6}],
    slots:[{e:'🎩',x:50,y:17,s:13},{e:'🥕',x:52,y:40,s:8},{e:'🧣',x:50,y:56,s:13},{e:'⚫',x:50,y:68,s:5},{e:'⚫',x:50,y:80,s:5},{e:'🧹',x:78,y:64,s:15}],
    extra:['👡','🍦','🌂'], done:['Người tuyết đẹp quá!','What a lovely snowman!']},
  /* tên các món của cảnh Lắp ô tô (chỉ thêm món chưa có tên) */
  ...(()=>{ const add={'🔘':['bánh xe','wheel'], '🚪':['cửa xe','door'], '💡':['đèn xe','headlight'], '👦':['bạn lái xe','driver'], '🧳':['va li','suitcase'], '🧦':['đôi tất','socks']}; for(const k in add) if(!MNAME[k]) MNAME[k]=add[k]; return []; })(),
  {id:'car', ic:'🚗', vi:'Lắp ô tô', en:'Build a car', say:['Bé lắp bánh xe, cửa, đèn và mời bạn lái xe lên nhé!','Add the wheels, door and light, then the driver!'],
    deco:[{c:'pf-sky-s', x:0, y:0, w:100, h:100}, {c:'pf-road', x:0, y:78, w:100, h:22}, {c:'pf-cartop', x:30, y:26, w:40, h:26}, {c:'pf-car', x:12, y:48, w:76, h:26}],
    slots:[{e:'🔘',x:28,y:76,s:15},{e:'🔘',x:72,y:76,s:15},{e:'🚪',x:50,y:60,s:13},{e:'💡',x:84,y:58,s:8},{e:'👦',x:40,y:38,s:12},{e:'🧳',x:60,y:20,s:11}],
    extra:['🥕','🎩','🧦'], done:['Xe lắp xong rồi, bim bim lên đường thôi!','The car is ready, beep beep, off we go!']},
  {id:'sunny', ic:'☀️', vi:'Trời nắng mặc gì?', en:'Sunny day clothes', rule:true, say:['Trời nắng to! Bé chọn đồ mát cho bạn nhé!','It\'s sunny! Choose cool clothes!'],
    deco:[{c:'pf-sky-s', x:0, y:0, w:100, h:100}, {e:'☀️', x:12, y:15, s:13, cls:'mg-spin'}, ...KID_BODY],
    slots:[{e:'👒',x:50,y:8,s:13},{e:'🕶️',x:50,y:20,s:8},{e:'👕',x:50,y:44,s:17},{e:'👡',x:50,y:91,s:12}],
    extra:['🧣','🧤','🥾','🧥'], done:['Mặc thế này mát lắm!','Nice and cool!']},
  {id:'rainy', ic:'🌧️', vi:'Trời mưa mặc gì?', en:'Rainy day clothes', rule:true, say:['Trời mưa rồi! Bé chọn đồ đi mưa cho bạn nhé!','It\'s raining! Choose rainy-day things!'],
    deco:[{c:'pf-sky-r', x:0, y:0, w:100, h:100}, {e:'🌧️', x:14, y:15, s:13}, {e:'🌧️', x:86, y:13, s:11}, ...KID_BODY],
    slots:[{e:'☂️',x:76,y:30,s:16},{e:'🧥',x:50,y:44,s:17},{e:'👖',x:50,y:72,s:14},{e:'👢',x:50,y:91,s:12}],
    extra:['🕶️','👡','👙','👒'], done:['Đi mưa không sợ ướt nữa!','Ready for the rain!']},
  {id:'cold', ic:'❄️', vi:'Trời lạnh mặc gì?', en:'Cold day clothes', rule:true, say:['Trời lạnh quá! Bé mặc ấm cho bạn nhé!','Brr, it\'s cold! Dress warmly!'],
    deco:[{c:'pf-sky-w', x:0, y:0, w:100, h:100}, {e:'❄️', x:12, y:15, s:9}, {e:'❄️', x:88, y:22, s:7}, ...KID_BODY],
    slots:[{e:'🧣',x:50,y:31,s:12},{e:'🧥',x:50,y:47,s:17},{e:'🧤',x:74,y:46,s:11},{e:'👖',x:50,y:72,s:14},{e:'🥾',x:50,y:91,s:12}],
    extra:['👙','👡','🕶️','👒'], done:['Ấm áp quá!','Nice and warm!']},
  {id:'table', ic:'🍽️', vi:'Dọn mâm cơm', en:'Set the table', say:['Đến giờ ăn rồi! Bé bày bàn ăn nhé!','Dinner time! Set the table!'],
    deco:[{c:'pf-table', x:6, y:30, w:88, h:56}],
    slots:[{e:'🍽️',x:38,y:58,s:18},{e:'🍚',x:62,y:56,s:13},{e:'🥢',x:18,y:58,s:11},{e:'🥄',x:82,y:58,s:10},{e:'🥛',x:50,y:38,s:10}],
    extra:['🧦','🔑','🧸'], done:['Mời cả nhà ăn cơm!','Dinner is ready!']},
  {id:'tidy', ic:'🧹', vi:'Dọn phòng', en:'Tidy the room', rule:true, say:['Phòng bừa quá! Sách lên giá, đồ chơi vào hộp, quần áo vào tủ nhé!','Books on the shelf, toys in the box, clothes in the closet!'],
    deco:[{c:'pf-floor', x:0, y:72, w:100, h:28}, {c:'pf-shelf', x:6, y:12, w:28, h:66}, {c:'pf-box', x:42, y:60, w:28, h:30}, {c:'pf-closet', x:74, y:10, w:22, h:72}],
    slots:[{want:['📕','📗','📘'], cap:3, x:20, y:45, w:24, h:58, hint:'📚', label:['Giá sách','Shelf']},
           {want:['🧸','🚗','⚽'], cap:3, x:56, y:76, w:26, h:26, hint:'🧸', label:['Hộp đồ chơi','Toy box']},
           {want:['👕','👗','🧦'], cap:3, x:85, y:46, w:20, h:66, hint:'👕', label:['Tủ quần áo','Closet']}],
    done:['Phòng gọn gàng sạch sẽ rồi!','The room is so tidy!']},
  {id:'homes', ic:'🏡', vi:'Con vật về nhà', en:'Animal homes', rule:true, say:['Các con vật muốn về nhà! Bé đưa mỗi bạn về đúng nhà nhé!','Help each animal get home!'],
    deco:[{c:'pf-sky-s', x:0, y:0, w:100, h:60}, {c:'pf-grass', x:0, y:56, w:100, h:44}, {c:'pf-pond', x:4, y:66, w:36, h:28}, {e:'🌳', x:78, y:34, s:30}],
    slots:[{want:['🐟'], hint:'🌊', x:22, y:80, s:14}, {want:['🐦'], hint:'🌿', x:78, y:22, s:12}, {want:['🐶'], hint:'🏠', x:50, y:52, s:17},
           {want:['🐝'], hint:'🌻', x:90, y:78, s:12}, {want:['🐸'], hint:'🍃', x:34, y:70, s:10}],
    done:['Bạn nào cũng về đúng nhà rồi!','Everyone is home!']},
  {id:'vehicles', ic:'🚦', vi:'Xe đi đâu?', en:'Where do they go?', rule:true, say:['Mỗi chiếc xe đi đến một nơi. Bé đưa xe đến đúng chỗ nhé!','Take each vehicle to the right place!'],
    deco:[{c:'pf-sky-s', x:0, y:0, w:100, h:48}, {c:'pf-grass', x:0, y:46, w:100, h:54}, {c:'pf-road', x:0, y:62, w:100, h:12}],
    slots:[{want:['🚑'], hint:'🏥', x:15, y:44, s:16}, {want:['🚌'], hint:'🏫', x:38, y:44, s:16}, {want:['✈️'], hint:'☁️', x:62, y:16, s:15},
           {want:['⛵'], hint:'🌊', x:85, y:84, s:15}, {want:['🚒'], hint:'🔥', x:84, y:44, s:14}, {want:['🚂'], hint:'🛤️', x:30, y:88, s:14}],
    done:['Xe nào cũng đến đúng nơi rồi!','Every vehicle got there!']},
  {id:'xmas', ic:'🎄', vi:'Trang trí cây thông', en:'Decorate the tree', say:['Mình cùng trang trí cây thông nhé!','Let\'s decorate the tree!'],
    deco:[{c:'pf-floor', x:0, y:84, w:100, h:16}, {e:'🎄', x:50, y:52, s:62}],
    slots:[{e:'⭐',x:50,y:14,s:11},{e:'🔔',x:41,y:42,s:8},{e:'🍬',x:59,y:52,s:8},{e:'🎀',x:45,y:64,s:8},{e:'🔴',x:57,y:34,s:6},{e:'🎁',x:22,y:86,s:13},{e:'🎁',x:78,y:86,s:13}],
    extra:['🥦','🧦'], done:['Cây thông lung linh quá!','What a sparkly tree!']},
  {id:'cake', ic:'🎂', vi:'Bánh sinh nhật', en:'Birthday cake', say:['Bé cắm 3 cây nến và xếp dâu lên bánh nhé!','Put 3 candles and the fruit on the cake!'],
    deco:[{c:'pf-plate', x:14, y:80, w:72, h:12}, {c:'pf-cake', x:22, y:46, w:56, h:40}],
    slots:[{e:'🕯️',x:36,y:36,s:8},{e:'🕯️',x:50,y:36,s:8},{e:'🕯️',x:64,y:36,s:8},{e:'🍓',x:33,y:63,s:8},{e:'🍒',x:50,y:63,s:8},{e:'🍓',x:67,y:63,s:8}],
    extra:['🥦','🧦'], done:['Chúc mừng sinh nhật!','Happy birthday!']},
  {id:'tank', ic:'🐠', vi:'Bể cá', en:'Fish tank', say:['Bé thả các bạn vào bể nhé!','Put the sea friends in the tank!'],
    deco:[{c:'pf-tank', x:6, y:6, w:88, h:88}],
    slots:[{e:'🐠',x:28,y:32,s:12},{e:'🐡',x:70,y:28,s:12},{e:'🐢',x:58,y:58,s:13},{e:'🦀',x:26,y:80,s:11},{e:'🐙',x:76,y:76,s:12},{e:'🐚',x:48,y:86,s:8}],
    extra:['🐄','🐓'], done:['Bể cá đông vui quá!','What a busy fish tank!']},
  {id:'garden', ic:'🌻', vi:'Khu vườn', en:'The garden', say:['Mình làm khu vườn thật đẹp nhé!','Let\'s make a pretty garden!'],
    deco:[{c:'pf-sky-s', x:0, y:0, w:100, h:62}, {c:'pf-grass', x:0, y:58, w:100, h:42}],
    slots:[{e:'☀️',x:12,y:15,s:13},{e:'☁️',x:62,y:14,s:13},{e:'🦋',x:84,y:36,s:10},{e:'🌻',x:20,y:68,s:15},{e:'🌷',x:42,y:76,s:11},{e:'🍄',x:66,y:84,s:9},{e:'🐞',x:84,y:76,s:8}],
    extra:['🚒','🧦'], done:['Khu vườn đẹp quá!','A beautiful garden!']},
  {id:'skyland', ic:'🌤️', vi:'Trên trời, dưới đất', en:'Sky or ground', rule:true, say:['Cái gì ở trên trời, cái gì ở dưới đất? Bé xếp nhé!','What goes in the sky, what goes on the ground?'],
    deco:[{c:'pf-sky-s', x:0, y:0, w:100, h:54}, {c:'pf-grass', x:0, y:54, w:100, h:46}],
    slots:[{want:['✈️','🐦','☁️','🎈'], cap:4, x:50, y:27, w:94, h:48, label:['Bầu trời','Sky']},
           {want:['🚗','🌳','🐕','🏠'], cap:4, x:50, y:77, w:94, h:40, label:['Mặt đất','Ground']}],
    done:['Bé xếp đúng hết rồi!','All in the right place!']},
  {id:'bag', ic:'🎒', vi:'Soạn cặp đi học', en:'Pack the school bag', rule:true, say:['Ngày mai đi học! Bé cho đồ dùng học tập vào cặp nhé!','School tomorrow! Pack the school things!'],
    deco:[{c:'pf-desk', x:4, y:70, w:92, h:30}, {e:'🎒', x:50, y:44, s:44}],
    slots:[{want:['✏️','📏','📒','🖍️'], cap:4, x:50, y:46, w:40, h:56, label:['Cặp sách','School bag']}],
    extra:['🍳','🧸','⚽'], done:['Cặp sách gọn gàng, sẵn sàng đi học!','All packed for school!']},
  {id:'beach', ic:'🏖️', vi:'Đi biển', en:'At the beach', say:['Mình ra biển chơi nào! Bé đặt mọi thứ vào đúng chỗ nhé!','Beach day! Put everything in its place!'],
    deco:[{c:'pf-sky-s', x:0, y:0, w:100, h:40}, {c:'pf-sea', x:0, y:36, w:100, h:30}, {c:'pf-sand', x:0, y:64, w:100, h:36}],
    slots:[{e:'☀️',x:86,y:14,s:12},{e:'⛵',x:30,y:46,s:13},{e:'⛱️',x:22,y:72,s:17},{e:'🏰',x:60,y:80,s:14},{e:'🐚',x:84,y:88,s:8},{e:'🦀',x:42,y:90,s:9}],
    extra:['🧤','🧣'], done:['Đi biển vui quá!','Fun at the beach!']},
  {id:'night', ic:'🌙', vi:'Bầu trời đêm', en:'Night sky', say:['Trời tối rồi! Bé gắn trăng, sao lên bầu trời nhé!','Night time! Put the moon and stars in the sky!'],
    deco:[{c:'pf-night', x:0, y:0, w:100, h:100}, {c:'pf-hill', x:-10, y:72, w:120, h:40}],
    slots:[{e:'🌙',x:80,y:18,s:14},{e:'⭐',x:20,y:16,s:7},{e:'⭐',x:40,y:30,s:6},{e:'⭐',x:58,y:12,s:7},{e:'🦉',x:30,y:70,s:11},{e:'☁️',x:56,y:40,s:12}],
    extra:['☀️','🌈'], done:['Chúc bé ngủ ngon!','Good night!']}
];
function startPlace(stage){
  return Mini.run(stage, 'place', PLACE_SCENES, ctx=>{
    const sc=ctx.sc, lv=Mini.lv();
    const root=el('div','mg mg-place'), wrap=el('div','mg-wrap'), board=el('div','mg-board'), tray=el('div','mg-tray');
    root.append(Mini.head(ctx, `${sc.ic} ${tr(sc.vi, sc.en)}`), wrap, tray); wrap.appendChild(board); stage.appendChild(root);
    ctx.off.push(Mini.fit(wrap, board, 4/3, {tall:Mini.TALL}));
    Mini.deco(board, sc.deco); const decoN=[...board.children];
    const showGhost = !sc.rule || lv===0;
    // các ô: ô vùng (có w,h) chứa nhiều món; ô thường chứa 1 món
    const slots=sc.slots.map((s,si)=>{
      const want=s.want || [s.e];
      const cap=s.cap ? Math.min(s.cap, lv===0 ? 2 : s.cap) : 1;
      const zone=!!s.w;
      const n=el('div', 'mg-slot'+(zone?' zone':''));
      if(zone){ n.style.left=(s.x-s.w/2)+'%'; n.style.top=(s.y-s.h/2)+'%'; n.style.width=s.w+'%'; n.style.height=s.h+'%'; }
      else Mini.put(n, s.x, s.y, s.s);
      const hint = s.hint || (showGhost ? want[0] : '');
      if(hint && !zone) n.appendChild(el('span','mg-ghost'+(s.hint?' hint':''), hint));
      if(zone && s.label) n.appendChild(el('span','mg-zlabel', (s.hint||'')+' '+tr(s.label[0], s.label[1])));
      if(zone) n.appendChild(el('div','mg-zin'));
      n.want=want; n.cap=cap; n.got=0; n.spec=s; n.si=si; board.appendChild(n);
      return n;
    });
    const tl=PLACE_TALL[sc.id]; if(tl) Mini.tallLay(board, [...decoN, ...slots], [...tl.deco, ...tl.slots.map(v=>v.length>3 ? [v[0]-v[2]/2, v[1]-v[3]/2, v[2], v[3]] : v)]);
    // khay đồ: món cần đặt + đồ gây nhiễu (giữ nguyên khi làm tiếp)
    const need=slots.flatMap(s=>s.spec.w ? s.want.slice(0, s.cap) : [s.want[0]]);
    const prog=ctx.prog||{}, put=(prog.put||[]).filter(([si,e])=>slots[si] && slots[si].want.includes(e));
    const extra = prog.extra || shuffle((sc.extra||[]).slice()).slice(0, lv===0 ? 1 : 2);
    const save=()=>ctx.save({step:put.length, put, extra});
    let left=need.length;
    const place=(s, e, quiet)=>{
      s.got++; const p=el('span','mg-placed', e);
      if(s.spec.w) s.querySelector('.mg-zin').appendChild(p);
      else { s.querySelector('.mg-ghost')?.remove(); s.appendChild(p); s.classList.add('full'); }
      left--; if(!quiet){ burstAt(p, 6); animateOnce(s, 'mg-pop'); }
    };
    const rest=need.slice();
    put.forEach(([si,e])=>{ const s=slots[si]; if(s.got<s.cap){ place(s, e, true); const k=rest.indexOf(e); if(k>=0) rest.splice(k,1); } });
    const items=shuffle([...rest, ...extra]);
    items.forEach((e,i)=>{
      const it=el('div','mg-item', e); it.e=e; it.style.animationDelay=(i*0.06)+'s'; tray.appendChild(it);
      Mini.drag(it, {
        targets: ()=>slots.filter(s=>s.got<s.cap),
        accept: s=>s.want.includes(e) && s.got<s.cap,
        onStart(){ const nm=mname(e); if(nm) say(nm); },
        onOk(s){
          it.locked=true; it.remove(); sfx.drop(); place(s, e); put.push([s.si, e]); save();
          if(left===0){ tray.querySelectorAll('.mg-item').forEach(x=>x.classList.add('gone')); board.classList.add('mg-dance'); ctx.done(tr(sc.done[0], sc.done[1])); }
          else if(Math.random()<0.4) say(praise());
        },
        onBad(s){
          sfx.tap(); animateOnce(s, 'mg-no');
          const nm=mname(e);
          say(!need.includes(e) ? tr(`${nm ? nm+' ' : ''}không dùng ở đây đâu. Bé chọn cái khác nhé!`, `The ${nm||'thing'} doesn't go here. Try another!`)
                                : tr('Chưa đúng chỗ rồi. Bé thử chỗ khác nhé!','Not there. Try another spot!'));
        }
      });
      it.onclick=()=>{ if(!it.locked){ const nm=mname(e); if(nm) say(nm); } };
    });
    // kiểm thử: đặt món bằng thao tác kéo thật (n = số món, bỏ trống = tất cả)
    stage.__auto=async n=>{ let k=0; for(const it of [...tray.querySelectorAll('.mg-item')]){ if(!need.includes(it.e)) continue; if(n!=null && k>=n) break;
      const s=slots.find(s=>s.want.includes(it.e) && s.got<s.cap); if(!s) continue; Mini.autoDrag(it, s); k++; await mwait(160); } };
    later(()=>say(ctx.prog ? tr('Mình làm tiếp nhé!','Let\'s keep going!') : tr(sc.say[0], sc.say[1])), 400);
  });
}
GAMES.place = {ic:'🧸', vi:'Gắn đúng chỗ', en:'Put it right', bg:'#8fb8a8', start:startPlace, mascot:false};
