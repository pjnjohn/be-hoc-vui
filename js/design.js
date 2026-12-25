'use strict';
/* =========================================================
   🎨 BÉ THIẾT KẾ – trang trí phòng ngủ, phòng khách, nhà bếp, ngôi nhà, khu vườn, đáy biển; phối đồ thời trang.
   - Mỗi tác phẩm tự lưu sau mỗi thao tác (riêng từng bé). Vào lại: chọn tác phẩm cũ để làm tiếp, hoặc làm mới.
   - Phòng/cảnh: kéo (hoặc chạm) đồ trong khay để đặt; kéo đồ đã đặt để dời, kéo ra ngoài khung để bỏ;
     chạm đồ đã đặt để to/nhỏ, lật, đưa lên trên, xoá. Tab 🎨 đổi màu tường, sàn, trời… (bảng màu dịu, không chói).
   - Thời trang: chọn người mẫu, chạm đồ để mặc (chạm lại để cởi), đổi màu từng món, đổi phông nền.
   ========================================================= */
const DZ_COL = {
  wall:  ['#f6e7d7','#f9dfe3','#dfeee4','#dde7f4','#efe3f3','#fbf1c9','#e8e4dc'],
  floor: ['#d9b48f','#c9a27c','#e6d3bd','#c7ccd6','#bcd3c3','#e3c4c4'],
  sky:   ['#cfe6f3','#e3eef5','#f6d5c3','#e7d9ef','#2f3657'],
  grass: ['#b9d9a6','#a8cf9a','#cfe0a8','#e6d9b3','#e9eef2'],
  house: ['#f3e2c9','#f2d0d0','#d5e6d8','#d6e0ef','#efe3f3','#fbf1c9'],
  roof:  ['#c98b7a','#8fa3c4','#9cbf9a','#b99ac9','#d9a66e'],
  water: ['#bfe0ea','#a9d2e3','#cde7df','#c9d3ee','#2f4a6a'],
  sand:  ['#efdcb5','#e6cfa0','#e9e2d3'],
  back:  ['#f6e7d7','#f9dfe3','#dfeee4','#dde7f4','#efe3f3','#fbf1c9','#e8e4dc','#3a3a52']
};
const DZ_PAT = ['none','dots','stripes','stars','checks'];
const DZ_CNAME = {wall:['Tường','Wall'], floor:['Sàn','Floor'], pat:['Hoa văn','Pattern'], sky:['Bầu trời','Sky'], grass:['Mặt đất','Ground'], house:['Tường nhà','House'], roof:['Mái nhà','Roof'], water:['Nước','Water'], sand:['Cát','Sand'], back:['Phông nền','Backdrop']};
const DZ_THEMES = [
  {id:'bed', ic:'🛏️', vi:'Phòng ngủ', en:'Bedroom', kind:'room', c:{wall:'#dde7f4', floor:'#d9b48f', pat:'stars'}, cats:[
    ['🛏️','Đồ đạc','Furniture', [['🛏️',30],['🛋️',24],['💺',12],['🚪',24],['🗄️',14],['📺',18],['🖥️',14],['🧳',12],['🛁',22]]],
    ['🖼️','Trang trí','Decor', [['🖼️',14],['🕰️',10],['💡',8],['🌵',12],['🌙',10],['⭐',7],['🎀',7],['🌈',16],['🎈',10],['🕯️',7],['🧺',11]]],
    ['🧸','Đồ chơi','Toys', [['🧸',11],['🎮',9],['🚂',14],['🎸',14],['⚽',9],['🧩',9],['🎨',10],['📚',10],['🦄',12],['🐱',10],['🐶',11],['🤖',11],['🎲',8]]]]},
  {id:'living', ic:'🛋️', vi:'Phòng khách', en:'Living room', kind:'room', c:{wall:'#f6e7d7', floor:'#c9a27c', pat:'stripes'}, cats:[
    ['🛋️','Đồ đạc','Furniture', [['🛋️',28],['📺',20],['💺',12],['🚪',24],['🎹',22],['🗄️',14],['📻',10],['☎️',9]]],
    ['🖼️','Trang trí','Decor', [['🌵',12],['🖼️',14],['🕰️',10],['💡',8],['📚',10],['☕',7],['🧺',12],['🎄',24],['🏮',9],['💐',10],['🕯️',7]]],
    ['🐈','Cả nhà','Family', [['👨',16],['👩',16],['👧',12],['👦',12],['👶',9],['👴',15],['👵',15],['🐈',10],['🐕',12],['🐠',8]]]]},
  {id:'kitchen', ic:'🍳', vi:'Nhà bếp', en:'Kitchen', kind:'room', c:{wall:'#dfeee4', floor:'#e6d3bd', pat:'checks'}, cats:[
    ['🚪','Đồ đạc','Furniture', [['💺',12],['🚪',24],['🗄️',16],['🧺',12],['🕰️',10],['🌵',12],['💡',8],['📻',10]]],
    ['🍳','Đồ bếp','Cookware', [['🍳',12],['🍵',9],['🥘',13],['🍲',12],['🍽️',12],['🥄',7],['🥢',8],['🧂',7],['🥛',8],['☕',8]]],
    ['🍰','Món ngon','Food', [['🍰',10],['🧁',8],['🎂',14],['🍎',8],['🍌',8],['🍉',10],['🥖',11],['🍞',9],['🍕',10],['🍜',10],['🥗',10]]]]},
  {id:'house', ic:'🏠', vi:'Ngôi nhà', en:'House', kind:'house', c:{sky:'#cfe6f3', grass:'#b9d9a6', house:'#f3e2c9', roof:'#c98b7a'}, cats:[
    ['🚪','Nhà','House', [['🚪',18],['🖼️',12],['🌵',10],['💡',7],['📮',10],['🔔',7],['🎀',8],['🏮',8]]],
    ['🌳','Vườn','Garden', [['🌳',26],['🌲',24],['🌷',9],['🌻',12],['🌼',8],['🍄',8],['🌵',14],['🌾',10],['🍁',8]]],
    ['🐕','Bạn bè','Friends', [['🐕',12],['🐈',10],['🐓',10],['🐇',9],['🦆',9],['👧',12],['👦',12],['🚗',18],['🚲',14]]],
    ['☀️','Bầu trời','Sky', [['☀️',14],['🌙',12],['⭐',6],['☁️',16],['🌈',24],['🐦',8],['🦋',8],['🎈',9],['✈️',12]]]]},
  {id:'park', ic:'🌳', vi:'Khu vườn', en:'Garden', kind:'outdoor', c:{sky:'#e3eef5', grass:'#a8cf9a'}, cats:[
    ['🌷','Cây hoa','Plants', [['🌳',26],['🌲',24],['🌴',24],['🌷',9],['🌻',12],['🌹',9],['🌼',8],['🍄',8],['🌵',14],['🌱',8],['🍓',7]]],
    ['🐇','Con vật','Animals', [['🐇',10],['🐿️',9],['🦔',9],['🐢',10],['🐝',7],['🦋',8],['🐞',6],['🐌',8],['🐸',9],['🦆',10],['🐕',12]]],
    ['⛺','Đồ chơi','Fun', [['⛺',22],['🎠',24],['🎡',28],['⚽',8],['🎈',10],['🧺',11],['🚲',14],['🛶',16]]],
    ['☀️','Bầu trời','Sky', [['☀️',14],['🌙',12],['⭐',6],['☁️',16],['🌈',24],['🐦',8]]]]},
  {id:'sea', ic:'🐠', vi:'Đáy biển', en:'Under the sea', kind:'sea', c:{water:'#bfe0ea', sand:'#efdcb5'}, cats:[
    ['🐠','Cá','Fish', [['🐠',11],['🐟',11],['🐡',11],['🦈',22],['🐳',26],['🐬',20],['🐢',14]]],
    ['🦀','Bạn biển','Friends', [['🦀',10],['🦞',12],['🐙',13],['🦑',13],['🐚',8],['🦐',9],['🧜‍♀️',18],['🐋',22]]],
    ['🌿','Trang trí','Decor', [['🌿',12],['🌾',12],['⚓',12],['💎',8],['🏰',16],['🚢',22],['⭐',8]]]]},
  {id:'fashion', ic:'👗', vi:'Thời trang', en:'Fashion', kind:'dress'}
];
const DZ_MODELS = ['👧','🧒','👦','👩','👨','🧑','👶','🐻','🐰','🐱','🦊','🐼'];
/* chỗ đặt của từng loại đồ trên người mẫu: x,y (%) và cỡ */
const DZ_LAYERS = [
  {k:'hat',  ic:'👒', vi:'Mũ',       en:'Hats',      x:50, y:8,  s:16, items:['👒','🎩','🧢','👑','🎓','⛑️','🎀']},
  {k:'eyes', ic:'👓', vi:'Kính',     en:'Glasses',   x:50, y:21, s:11, items:['👓','🕶️','🥽']},
  {k:'neck', ic:'🧣', vi:'Khăn, vòng', en:'Scarves', x:50, y:33, s:13, items:['🧣','📿','🎗️','🏅']},
  {k:'top',  ic:'👕', vi:'Áo',       en:'Tops',      x:50, y:47, s:25, items:['👕','👚','🧥','👔','🥼','🎽']},
  {k:'bot',  ic:'👖', vi:'Quần, váy', en:'Bottoms',  x:50, y:70, s:20, items:['👖']},
  {k:'dress',ic:'👗', vi:'Váy liền', en:'Dresses',   x:50, y:56, s:36, items:['👗','👘','👙']},
  {k:'shoe', ic:'👟', vi:'Giày',     en:'Shoes',     x:50, y:90, s:15, items:['👟','👠','👢','👡','🥿','🥾','👞']},
  {k:'hand', ic:'👜', vi:'Cầm tay',  en:'Hold',      x:78, y:54, s:16, items:['👜','🎒','☂️','🎈','👛','💐','🧸','🌂','🍦']}
];
const DZ_TINT = [0, 35, 90, 150, 200, 255, 310];
const dzTheme = id => DZ_THEMES.find(t=>t.id===id);
const dzNew = th => th.kind==='dress' ? {theme:th.id, model:'👧', bg:'#efe3f3', L:{}, H:{}} : {theme:th.id, c:Object.assign({}, th.c), items:[]};

/* vẽ một tác phẩm vào khung (dùng cho cả khung sửa và ảnh nhỏ trong bộ sưu tập) */
function dzRender(board, d){
  board.querySelectorAll('.dz-bg,.dz-it,.dz-model').forEach(n=>n.remove());
  const th=dzTheme(d.theme); if(!th) return;
  const bg=el('div','dz-bg k-'+th.kind); board.prepend(bg);
  if(th.kind==='dress'){
    bg.style.background=d.bg;
    const m=el('div','dz-model'), head=Mini.put(el('div','mg-deco dz-mhead', d.model), 50, 18, 20);
    const body=el('div','dz-body'), legs=el('div','dz-legs'); m.append(legs, body, head);
    const L=d.L||{}, H=d.H||{};
    DZ_LAYERS.forEach(l=>{ const e=L[l.k]; if(!e) return; if(l.k!=='dress' && L.dress && (l.k==='top' || l.k==='bot')) return;
      const n=Mini.put(el('div','dz-wear k-'+l.k, e), l.x, l.y, l.s); n.dataset.k=l.k; if(H[l.k]) n.style.filter=`hue-rotate(${H[l.k]}deg) saturate(.9)`; m.appendChild(n); });
    board.appendChild(m); return;
  }
  const c=d.c||{};
  if(th.kind==='room'){ const w=el('div','dz-wall pat-'+(c.pat||'none')), f=el('div','dz-floor'); w.style.background=c.wall; f.style.backgroundColor=c.floor; bg.append(w, f); }
  if(th.kind==='house' || th.kind==='outdoor'){ const s=el('div','dz-sky'+(c.sky==='#2f3657'?' night':'')), g=el('div','dz-grass'); s.style.background=c.sky; g.style.background=c.grass; bg.append(s, g);
    if(th.kind==='house'){ const h=el('div','dz-house'), r=el('div','dz-roof'); h.style.background=c.house; r.style.background=c.roof; bg.append(r, h); } }
  if(th.kind==='sea'){ const w=el('div','dz-water'), s=el('div','dz-sand'); w.style.background=c.water; s.style.background=c.sand; bg.append(w, s, el('div','dz-rays')); }
  (d.items||[]).forEach(it=>board.appendChild(dzItem(it)));
}
function dzItem(it){ const n=el('div','dz-it', it.e); n.it=it; dzPlace(n); return n; }
function dzPlace(n){ const it=n.it; n.style.left=it.x+'%'; n.style.top=it.y+'%'; n.style.setProperty('--s', it.s); n.style.setProperty('--f', it.f ? -1 : 1); }

function startDesign(stage){
  let off=[], cur=null;
  const clean=()=>{ off.forEach(f=>{ try{ f(); }catch(e){} }); off=[]; };
  const works=()=>Mini.get('designs', []) || [];
  const saveWork=w=>{ const L=works().filter(x=>x.id!==w.id); w.t=Date.now(); L.unshift(w); Mini.set('designs', L.slice(0, 30)); Mini.set('designLast', w.id); };

  /* màn đầu: tác phẩm của bé (làm tiếp) + làm mới theo chủ đề */
  function menu(){
    clean(); session++; stopSpeech(); stage.innerHTML='';
    const root=el('div','mg mg-menu dz-menu'), W=works();
    const last=W.find(w=>w.id===Mini.get('designLast', null));
    if(last && dzTheme(last.d.theme)){ const th=dzTheme(last.d.theme), bar=el('div','mg-wip'), a=el('button','mg-cont', `▶️ ${tr('Làm tiếp','Continue')} <b>${th.ic} ${tr(th.vi, th.en)}</b>`);
      a.onclick=()=>{ sfx.boing(); edit(last); }; bar.appendChild(a); root.appendChild(bar); }
    root.appendChild(el('div','dz-h', `✨ ${tr('Làm mới','Make something new')}`));
    const grid=el('div','mg-cards');
    DZ_THEMES.forEach((th,i)=>{ const c=el('button','mg-card', `<span class="ic">${th.ic}</span><span class="nm">${tr(th.vi, th.en)}</span>`); c.dataset.id=th.id; c.style.animationDelay=(i*0.03)+'s';
      c.onclick=()=>{ sfx.boing(); edit({id:'w'+Date.now().toString(36)+rnd(1000), d:dzNew(th)}); }; grid.appendChild(c); });
    root.appendChild(grid); root.classList.toggle('has-works', W.length>0);
    if(!W.length) requestAnimationFrame(()=>{ if(root.isConnected) Mini.cardGrid(root, grid); });   // chưa có tác phẩm: thẻ to vừa một màn
    if(W.length){
      root.appendChild(el('div','dz-h', `🖼️ ${tr('Tác phẩm của bé','My creations')} (${W.length})`));
      const gal=el('div','dz-gal');
      W.forEach(w=>{ if(!dzTheme(w.d.theme)) return; const card=el('div','dz-thumb'), mini=el('div','mg-board dz-board'), x=el('button','dz-del','✕');
        card.append(mini, x); gal.appendChild(card);
        requestAnimationFrame(()=>{ const wd=card.getBoundingClientRect().width||160; mini.style.width=wd+'px'; mini.style.height=(wd*3/4)+'px'; mini.style.setProperty('--u', (wd/100)+'px'); dzRender(mini, w.d); });
        card.onclick=e=>{ if(e.target===x) return; sfx.boing(); edit(w); };
        x.onclick=()=>{ if(!x.classList.contains('sure')){ x.classList.add('sure'); x.textContent=tr('Xoá?','Delete?'); sfx.tap(); setTimeout(()=>{ x.classList.remove('sure'); x.textContent='✕'; }, 2500); return; }
          sfx.whoosh(); Mini.set('designs', works().filter(y=>y.id!==w.id)); if(Mini.get('designLast')===w.id) Mini.set('designLast', null); menu(); };
      });
      root.appendChild(gal);
    }
    stage.appendChild(root);
    stage.__design={menu:true};
    say(last ? tr('Bé làm tiếp tác phẩm cũ, hay làm cái mới nào?','Keep working, or make something new?') : tr('Hôm nay bé thiết kế gì nào?','What will you design today?'));
  }

  /* khung sửa */
  function edit(w){
    clean(); session++; stopSpeech(); stage.innerHTML=''; cur=w;
    const d=w.d, th=dzTheme(d.theme), dress=th.kind==='dress';
    const root=el('div','mg mg-design'), head=el('div','mg-title dz-head'), wrap=el('div','mg-wrap'), board=el('div','mg-board dz-board edit'), pal=el('div','dz-pal'), tabs=el('div','dz-tabs'), row=el('div','dz-row');
    const back=el('button','mg-back','☰'), undoB=el('button','mg-back dz-undo','↩️'), doneB=el('button','dz-done', tr('✨ Xong','✨ Done'));
    back.onclick=()=>{ sfx.tap(); menu(); };
    head.append(back, el('span', null, `${th.ic} ${tr(th.vi, th.en)}`), undoB, doneB);
    pal.append(tabs, row); root.append(head, wrap, pal); wrap.appendChild(board); stage.appendChild(root);
    off.push(Mini.fit(wrap, board));
    const undo=[]; let tSave=null;
    const snap=()=>{ undo.push(JSON.stringify(d)); if(undo.length>40) undo.shift(); undoB.disabled=false; };
    const save=()=>{ clearTimeout(tSave); tSave=setTimeout(()=>saveWork(w), 250); };
    off.push(()=>{ if(tSave){ clearTimeout(tSave); saveWork(w); } });
    undoB.disabled=true;
    undoB.onclick=()=>{ if(!undo.length) return; sfx.whoosh(); Object.assign(d, JSON.parse(undo.pop())); if(!dress) d.items=d.items||[]; draw(); save(); undoB.disabled=!undo.length; };
    doneB.onclick=()=>{ sfx.win(); confetti(); clearTimeout(tSave); w.done=true; saveWork(w); board.classList.remove('snap'); void board.offsetWidth; board.classList.add('snap'); hideTools();
      say([praise(), tr('Đẹp quá! Tác phẩm của bé đã được lưu lại rồi!','Beautiful! Your creation is saved!')]);
      later(()=>{ const o=el('div','mg-done'), c=el('div','mg-donecard');
        const b1=el('button','btn', tr('✏️ Sửa tiếp','✏️ Keep editing')), b2=el('button','btn', tr('🖼️ Tác phẩm của bé','🖼️ My creations')), b3=el('button','btn', tr('✨ Làm cái mới','✨ Make a new one'));
        b1.onclick=()=>{ sfx.tap(); o.remove(); }; b2.onclick=b3.onclick=()=>{ sfx.tap(); menu(); };
        c.append(el('div','mg-donebig','🖼️'), b1, b2, b3); o.appendChild(c); stage.appendChild(o); }, 1300); };

    /* ---- công cụ cho món đang chọn ---- */
    const tools=el('div','dz-tools'); let sel=null;
    const tb=(ic, fn, lab)=>{ const b=el('button', null, ic); b.setAttribute('aria-label', lab); b.onclick=e=>{ e.stopPropagation(); if(!sel) return; snap(); fn(sel.it); dzPlace(sel); save(); sfx.tap(); }; tools.appendChild(b); return b; };
    if(!dress){
      tb('➖', it=>{ it.s=Math.max(4, Math.round(it.s*0.8)); }, tr('Nhỏ lại','Smaller'));
      tb('➕', it=>{ it.s=Math.min(70, Math.round(it.s*1.25)); }, tr('To lên','Bigger'));
      tb('↔️', it=>{ it.f=!it.f; }, tr('Lật','Flip'));
      tb('⬆️', it=>{ d.items=d.items.filter(x=>x!==it); d.items.push(it); board.appendChild(sel); board.appendChild(tools); }, tr('Lên trên','To front'));
      const del=el('button', null, '🗑️'); del.onclick=e=>{ e.stopPropagation(); if(!sel) return; snap(); removeIt(sel); }; tools.appendChild(del);
    }
    const hideTools=()=>{ tools.classList.remove('on'); board.querySelectorAll('.dz-it.sel').forEach(n=>n.classList.remove('sel')); sel=null; };
    const showTools=n=>{ hideTools(); sel=n; n.classList.add('sel'); tools.classList.add('on'); board.appendChild(tools); };
    const removeIt=n=>{ d.items=d.items.filter(x=>x!==n.it); n.classList.add('poof'); setTimeout(()=>n.remove(), 300); hideTools(); sfx.whoosh(); save(); };

    /* ---- đồ đã đặt: kéo để dời, kéo ra ngoài để bỏ, chạm để chọn ---- */
    const bindIt=n=>{
      n.addEventListener('pointerdown', e=>{
        e.preventDefault(); e.stopPropagation(); try{ n.setPointerCapture(e.pointerId); }catch(_){}
        const r=board.getBoundingClientRect(), it=n.it, sx=e.clientX, sy=e.clientY, ox=it.x, oy=it.y; let moved=false;
        const out=ev=>ev.clientX<r.left-4 || ev.clientX>r.right+4 || ev.clientY<r.top-4 || ev.clientY>r.bottom+4;
        const mv=ev=>{ if(!moved && Math.hypot(ev.clientX-sx, ev.clientY-sy)<7) return;
          if(!moved){ moved=true; snap(); hideTools(); n.classList.add('mv'); }
          it.x=ox+(ev.clientX-sx)/r.width*100; it.y=oy+(ev.clientY-sy)/r.height*100; dzPlace(n); n.classList.toggle('out', out(ev)); };
        const up=ev=>{ n.removeEventListener('pointermove', mv); n.removeEventListener('pointerup', up); n.removeEventListener('pointercancel', up); n.classList.remove('mv','out');
          if(!moved){ sel===n ? hideTools() : showTools(n); sfx.tap(); return; }
          if(out(ev)){ removeIt(n); return; }
          it.x=Math.max(0, Math.min(100, it.x)); it.y=Math.max(0, Math.min(100, it.y)); dzPlace(n); sfx.drop(); save(); };
        n.addEventListener('pointermove', mv); n.addEventListener('pointerup', up); n.addEventListener('pointercancel', up);
      });
    };
    board.addEventListener('pointerdown', e=>{ if(e.target===board || e.target.closest('.dz-bg')) hideTools(); });
    const addItem=(e, s, x, y)=>{ snap(); const it={e, s, x:Math.round(x*10)/10, y:Math.round(y*10)/10}; d.items.push(it); const n=dzItem(it); board.appendChild(n); bindIt(n); animateOnce(n, 'mg-pop'); sfx.pop(); save(); return n; };

    /* ---- khay: tab theo nhóm + tab màu ---- */
    let tab=0;
    const draw=()=>{ hideTools(); dzRender(board, d); if(!dress) board.querySelectorAll('.dz-it').forEach(bindIt); else bindWear(); };
    const fillRow=()=>{ row.innerHTML=''; row.scrollLeft=0;
      if(dress) return dressRow();
      const cats=th.cats;
      if(tab<cats.length){
        cats[tab][3].forEach(([e, s])=>{ const it=el('div','mg-item dz-src', e); row.appendChild(it);
          Mini.drag(it, {targets:()=>[board], onOk:(b, x, y)=>{ const r=board.getBoundingClientRect(); addItem(e, s, (x-r.left)/r.width*100, (y-r.top)/r.height*100); }, onMiss:()=>{}});
          it.onclick=()=>{ const n=d.items.length; addItem(e, s, 30+((n*17)%40), 35+((n*23)%35)); }; });
      } else {
        Object.keys(d.c).forEach(k=>{
          const g=el('div','dz-sw'); g.appendChild(el('span','dz-swl', tr(...DZ_CNAME[k])));
          const opts = k==='pat' ? DZ_PAT : DZ_COL[k];
          opts.forEach(v=>{ const b=el('button','dz-swb'+(d.c[k]===v?' on':'')+(k==='pat'?' pat-'+v:'')); if(k!=='pat') b.style.background=v; else b.style.backgroundColor=d.c.wall;
            b.onclick=()=>{ if(d.c[k]===v) return; snap(); d.c[k]=v; sfx.tap(); draw(); save(); fillRow(); }; g.appendChild(b); });
          row.appendChild(g); });
      }
    };
    const mkTabs=list=>{ tabs.innerHTML=''; list.forEach(([ic, vi, en],i)=>{ const b=el('button','dz-tab'+(i===tab?' on':''), `${ic}<small>${tr(vi, en)}</small>`);
      b.onclick=()=>{ tab=i; sfx.tap(); mkTabs(list); fillRow(); }; tabs.appendChild(b); }); };

    /* ---- thời trang ---- */
    let lastK='top';
    function bindWear(){ board.querySelectorAll('.dz-wear').forEach(n=>n.onclick=()=>{ snap(); const k=n.dataset.k; delete d.L[k]; sfx.whoosh(); draw(); save(); }); }
    function dressRow(){
      const T=dressTabs[tab];
      if(T.k==='model') DZ_MODELS.forEach(m=>{ const b=el('div','mg-item dz-src'+(d.model===m?' on':''), m); b.onclick=()=>{ snap(); d.model=m; sfx.pop(); draw(); save(); fillRow(); }; row.appendChild(b); });
      else if(T.k==='back') DZ_COL.back.forEach(v=>{ const b=el('button','dz-swb big'+(d.bg===v?' on':'')); b.style.background=v; b.onclick=()=>{ snap(); d.bg=v; sfx.tap(); draw(); save(); fillRow(); }; row.appendChild(b); });
      else if(T.k==='tint'){ const e=d.L[lastK] || Object.values(d.L)[0]; const k=d.L[lastK] ? lastK : Object.keys(d.L)[0];
        if(!e){ row.appendChild(el('div','dz-note', tr('Bé mặc đồ trước rồi đổi màu nhé!','Put some clothes on first!'))); return; }
        DZ_TINT.forEach(h=>{ const b=el('div','mg-item dz-src'+((d.H[k]||0)===h?' on':''), e); b.style.filter=`hue-rotate(${h}deg) saturate(.9)`; b.onclick=()=>{ snap(); d.H[k]=h; sfx.tap(); draw(); save(); fillRow(); }; row.appendChild(b); }); }
      else T.l.items.forEach(e=>{ const b=el('div','mg-item dz-src'+(d.L[T.l.k]===e?' on':''), e); b.onclick=()=>{ snap(); if(d.L[T.l.k]===e) delete d.L[T.l.k]; else { d.L[T.l.k]=e; d.H[T.l.k]=0;
          if(T.l.k==='dress'){ delete d.L.top; delete d.L.bot; } if(T.l.k==='top' || T.l.k==='bot') delete d.L.dress; }
        lastK=T.l.k; sfx.pop(); draw(); save(); fillRow(); const w=board.querySelector(`.dz-wear[data-k="${T.l.k}"]`); if(w) animateOnce(w, 'mg-pop'); }; row.appendChild(b); });
    }
    const dressTabs=[{k:'model', ic:'🧑', vi:'Người mẫu', en:'Model'}, ...DZ_LAYERS.map(l=>({k:'layer', l, ic:l.ic, vi:l.vi, en:l.en})), {k:'tint', ic:'🎨', vi:'Màu đồ', en:'Colors'}, {k:'back', ic:'🖼️', vi:'Phông nền', en:'Backdrop'}];
    if(dress){ tab=1; mkTabs(dressTabs.map(t=>[t.ic, t.vi, t.en])); }
    else mkTabs([...th.cats.map(c=>[c[0], c[1], c[2]]), ['🎨','Màu sắc','Colors']]);
    draw(); fillRow(); saveWork(w);
    stage.__design={edit:true, d, board, row, tabs, addItem};
    say(dress ? tr('Bé chọn đồ cho người mẫu nhé! Chạm vào đồ để mặc.','Tap clothes to dress the model!')
              : tr('Bé kéo đồ vào để trang trí nhé! Chạm vào đồ đã đặt để phóng to, thu nhỏ hoặc xoá.','Drag things in to decorate! Tap a thing to resize or remove it.'));
  }
  stage.__dzMenu=menu;
  requestAnimationFrame(menu);
  return ()=>clean();
}
GAMES.design = {ic:'🏠', vi:'Bé thiết kế', en:'Little designer', bg:'#c9a0a8', start:startDesign, mascot:false};
