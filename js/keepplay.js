'use strict';
/* =========================================================
   🏡 ĐỒ CỦA BÉ DÙNG TIẾP ĐƯỢC (bản 299, MH2 – docs/superpowers/plans/2026-12-22-mh-doi-vai.md)
   - Kệ "Làng của bé": xây làng mới thì làng cũ cất vào 'vlk_<cảnh>' (tối đa 3 làng cũ mỗi cảnh; đầy thì bé chọn làng để thay). Làng đang xây vẫn ở 'vl_<cảnh>'.
   - Chơi tự do (Mini.free[trò]): làng, bể cá, phố đèn. Không nhiệm vụ, không màn kết, không nhắc; tối đa 8 vật động cùng lúc.
   - 🧺 Giỏ nhà bé ('basket' = {emoji: số}, tối đa 9 mỗi loại): hái ở Vườn, nấu ở Bếp. Giỏ trống thì bếp vẫn đủ đồ.
   Tất cả nằm trong kho mini (theo bé). Cây không héo, cá không đói. Mọi lời: CHỜ DUYỆT.
   ========================================================= */
const KP_TOWNS=3, KP_FULL=9, KP_LIVE=8;
const KP_PALS=[['🐰','thỏ','Bunny'],['🐱','mèo','Kitty'],['🐶','cún','Puppy'],['🐻','gấu','Bear'],['🐼','gấu trúc','Panda'],['🐷','heo','Piggy'],['🐸','ếch','Froggy'],['🐵','khỉ','Monkey']];
Object.assign(Mini, {
  free:{}, marks:{},
  /* kệ làng cũ */
  towns(id){ const a=this.get('vlk_'+id, []); return Array.isArray(a) ? a.filter(v=>v && Array.isArray(v.b) && v.b.length) : []; },
  stash(id, b, rep){ const a=this.towns(id), v={id:Date.now().toString(36)+randInt(100,999), b};
    if(a.length<KP_TOWNS) a.push(v); else if(a[rep]) a[rep]=v; else return false; this.set('vlk_'+id, a); return true; },
  basket:{
    get(){ const o=Mini.get('basket', {}); return o && typeof o==='object' ? o : {}; },
    n(e){ return Math.max(0, Math.min(KP_FULL, Math.floor(+this.get()[e]||0))); },
    add(e, n){ const o=this.get(); o[e]=Math.min(KP_FULL, this.n(e)+n); Mini.set('basket', o); },
    take(e, n){ const o=this.get(), k=Math.min(n, this.n(e)); if(!k) return 0; o[e]=this.n(e)-k; if(!o[e]) delete o[e]; Mini.set('basket', o); return k; },
    uses(e){ return typeof RECIPES!=='undefined' && RECIPES.some(r=>r.steps.some(s=>(s.k==='add' || s.k==='cut') && s.e===e)); },
    /* câu "… con trồng đây!" */
    line(e){ const c=typeof GD_CROPS!=='undefined' && GD_CROPS.find(x=>x.f===e); return c ? tr(` ${c.vi} con trồng đây!`, ` You grew the ${c.en.toLowerCase()}!`) : ''; }
  },
  /* thẻ "Chơi trong … của bé" ở cuối màn chọn cảnh, chỉ có khi bé đã làm ít nhất một món */
  freeCard(key, go){ const F=this.free[key]; if(!F || !F.places().length) return null;
    const c=el('button','mg-card kp-card', `<span class="ic">${F.ic}</span><span class="nm">${tr(F.vi, F.en)}</span>`); c.onclick=()=>{ sfx.boing(); go(); }; return c; },
  /* khung chung của chế độ chơi tự do */
  playFree(stage, key, ctx, pid){
    const F=this.free[key], P=F.places(), at=P.find(p=>p.pid===pid) || P[0]; if(!at){ ctx.menu(); return; }
    const root=el('div','mg kp kp-'+key), wrap=el('div','mg-wrap'), board=el('div','mg-board kp-board'), tray=el('div','mg-tray kp-tray');
    root.append(Mini.head(ctx, `${F.ic} ${tr(at.sc.vi, at.sc.en)}`), wrap, tray); wrap.appendChild(board); stage.appendChild(root);
    if(P.length>1){ const row=el('div','kp-places'); P.forEach(p=>{ const b=el('button','kp-place'+(p===at?' on':''), p.ic+(p.no ? `<i>${p.no}</i>` : '')); b.dataset.pid=p.pid; b.setAttribute('aria-label', tr(p.sc.vi, p.sc.en)+(p.no ? ' '+p.no : '')); b.onclick=()=>{ sfx.tap(); if(p!==at) ctx.free(p.pid); }; row.appendChild(b); });
      tray.appendChild(row); requestAnimationFrame(()=>{ const on=row.querySelector('.on'); if(on) row.scrollLeft=on.offsetLeft-row.clientWidth/2; }); }
    stage.__kp=F.play({stage, ctx, at, board, wrap, tray});
  }
});
const kpCalm=()=>isCalm();

/* ---------- 🏡 Làng: chạm nhà thì sáng đèn, một bạn thú ra chào; kéo nhà sang ô khác; ☀️/🌙 ---------- */
Mini.free.village={ic:'🏡', vi:'Chơi trong làng của bé', en:'Play in my village',
  places(){ const out=[]; VL_TOWNS.forEach(t=>{ const L=[], cur=Mini.get('vl_'+t.id, null); if(Array.isArray(cur) && cur.length) L.push({pid:t.id, sc:t, ic:t.ic, b:cur});
      Mini.towns(t.id).forEach(v=>L.push({pid:t.id+':'+v.id, vid:v.id, sc:t, ic:t.ic, b:v.b})); if(L.length>1) L.forEach((p,i)=>p.no=i+1); out.push(...L); }); return out; },
  /* chỗ mới của các nhà: ghi vào đúng làng; làng đang xây dở thì ghi cả vào chỗ "Làm tiếp" */
  save(p){ const id=p.sc.id; if(p.vid) Mini.set('vlk_'+id, Mini.towns(id).map(v=>v.id===p.vid ? {id:v.id, b:p.b} : v));
    else { Mini.set('vl_'+id, p.b); const g=Mini.get('prog_village', null); if(g && g.id===id && g.built) Mini.set('prog_village', Object.assign({}, g, {built:p.b})); } },
  play({ctx, at, board, wrap, tray}){
    const t=at.sc, on=new Set(), map=el('div','vl-map'); let night=false; board.classList.add('vl-board','vl-'+t.id); board.appendChild(map); ctx.off.push(Mini.fitStretch(wrap, board));
    const pal=x=>KP_PALS[(x.i+(at.no||0))%KP_PALS.length];
    function draw(){ map.innerHTML=''; for(let i=0;i<VL_LOTS;i++){ const x=at.b.find(v=>v.lot===i), it=x && t.b[x.i], lot=el(it ? 'button' : 'div','vl-lot'+(it?' has':'')); lot.dataset.lot=i; map.appendChild(lot); if(!it) continue;
        lot.appendChild(el('span', null, it[0])); lot.setAttribute('aria-label', tr(it[1], it[2])); light(lot, x); let moved=false;
        Mini.drag(lot, {targets:()=>[...map.children].filter(n=>n!==lot), onStart(){ moved=false; }, onMove(){ moved=true; }, onOk(n){ move(i, +n.dataset.lot); }});
        lot.onclick=()=>{ if(moved){ const r=lot.style.transform; moved=false; if(r) return; } tap(lot, x, it); }; } }
    function light(lot, x){ const lit=on.has(x.i); lot.classList.toggle('kp-lit', lit); lot.querySelectorAll('.kp-pal').forEach(n=>n.remove()); if(lit) lot.appendChild(el('span','kp-pal', pal(x)[0])); }
    function tap(lot, x, it){ const lit=!on.has(x.i); if(lit) on.add(x.i); else on.delete(x.i); light(lot, x); sfx.pop(); const p=pal(x);
      if(lit) say([...biSay(it[1], it[2]), tr(`Bạn ${p[1]} chào con!`, `${p[2]} says hello!`)]); }
    function move(a, b){ at.b=at.b.map(v=>({i:v.i, lot:v.lot===a ? b : v.lot===b ? a : v.lot})); Mini.free.village.save(at); sfx.drop && sfx.drop(); draw(); animateOnce(map.children[b].firstChild,'mg-pop'); }
    const sky=el('button','kp-btn kp-sky'); const paint=()=>{ board.classList.toggle('kp-night', night); sky.textContent=night ? '☀️' : '🌙'; sky.setAttribute('aria-label', night ? tr('Trời sáng','Daytime') : tr('Trời tối','Night time')); };
    sky.onclick=()=>{ night=!night; paint(); sfx.tap(); say(night ? tr('Trời tối rồi, nhà nào sáng đèn nhỉ?','It\'s night. Which house has its light on?') : tr('Trời sáng rồi!','Good morning!')); }; tray.prepend(sky); paint(); draw();
    say(tr('Làng của con đây! Con chạm vào nhà, hoặc kéo nhà sang chỗ khác nhé!','Here is your village! Tap a house, or drag it somewhere new!'));
    return {move, tap:l=>map.children[l].onclick(), state:()=>({pid:at.pid, b:at.b.slice(), lit:[...on], night})};
  }};

/* ---------- 🐠 Bể cá: chạm nước rắc thức ăn thì cá bơi tới; kéo đồ trang trí đổi chỗ ---------- */
Mini.free.aquarium={ic:'🐠', vi:'Chơi trong bể cá của bé', en:'Play in my aquarium',
  places(){ return AQ_TANKS.map(t=>({pid:t.id, sc:t, ic:t.ic, d:Mini.get('aq_'+t.id, [])})).filter(p=>Array.isArray(p.d) && p.d.length); },
  play({ctx, at, board, wrap}){
    const F=at.sc.fish, calm=kpCalm(), tank=el('div','aq-tank'), deco=el('div','aq-deco'), swim=el('div','aq-swim'); let W=1, H=1, fish=[], food=[], dragT=0, told=false;
    board.classList.add('aq-board','aq-s-'+at.sc.id); tank.append(el('div','aq-sand'), swim, deco); board.appendChild(tank);
    const put=(f, x, y, ms)=>{ if(x!==f.x) f.b.style.transform=x>f.x ? 'scaleX(-1)' : ''; f.x=x; f.y=y; f.n.style.transitionDuration=(calm ? Math.min(ms, 300) : ms)+'ms'; f.n.style.transform=`translate(${(x*W/100).toFixed(1)}px,${(y*H/100).toFixed(1)}px)`; };
    for(let i=0;i<KP_LIVE-3;i++){ const k=i%F.length, n=el('button','kp-fish'), b=el('span','kp-body', F[k][0]); n.appendChild(b); n.setAttribute('aria-label', tr(F[k][1], F[k][2])); swim.appendChild(n); const f={n, b, x:-1, y:0}; fish.push(f);
      n.onclick=e=>{ e.stopPropagation(); sfx.pop(); animateOnce(b,'kp-hop'); say(biSay(F[k][1], F[k][2])); }; }
    ctx.off.push(Mini.fitStretch(wrap, board, {onFit(){ W=tank.clientWidth||1; H=tank.clientHeight||1; fish.forEach((f,i)=>f.x<0 ? put(f, 6+i*17, 10+(i*23)%55, 0) : put(f, f.x, f.y, 0)); }}));
    const roam=()=>{ if(food.length || calm || document.hidden) return; shuffle(fish.slice()).slice(0, 2).forEach(f=>put(f, randInt(2,86), randInt(5,66), 3400)); };
    const iv=setInterval(roam, 3600); ctx.off.push(()=>clearInterval(iv)); later(roam, 500);
    function feed(x, y){ while(food.length>=3) food.shift().remove(); const n=el('span','kp-food'); n.style.left=x+'%'; n.style.top=y+'%'; swim.appendChild(n); food.push(n); sfx.drop && sfx.drop();
      fish.forEach((f,i)=>put(f, Math.max(0, Math.min(86, x-6+(i-2)*6)), Math.max(2, Math.min(70, y-7+(i%3)*5)), 1200+i*150)); if(!told){ told=true; say(tr('Các bạn cá bơi tới rồi!','Here come the fish!')); }
      later(()=>{ const i=food.indexOf(n); if(i<0) return; food.splice(i,1); n.remove(); sfx.pop(); fish.forEach(f=>animateOnce(f.b,'kp-hop')); }, 1900); }
    tank.onclick=e=>{ if(Date.now()-dragT<350) return; const r=tank.getBoundingClientRect(); feed((e.clientX-r.left)/r.width*100, Math.min(80, (e.clientY-r.top)/r.height*100)); };
    function setX(i, x){ at.d=at.d.map((d,j)=>j===i ? Object.assign({}, d, {x:Math.round(Math.max(0, Math.min(88, x)))}) : d); Mini.set('aq_'+at.sc.id, at.d); drawDeco(); }
    function drawDeco(){ deco.innerHTML=''; at.d.slice(-10).forEach((d,k)=>{ const i=at.d.length-Math.min(10, at.d.length)+k, n=el('button','aq-dec', d.e); n.style.left=d.x+'%'; n.dataset.i=i; n.setAttribute('aria-label', tr('Đồ trang trí','Decoration')); deco.appendChild(n);
        n.onclick=e=>{ e.stopPropagation(); if(Date.now()-dragT<350) return; sfx.pop(); animateOnce(n,'mg-pop'); };
        Mini.drag(n, {targets:()=>[tank], onMove(){ dragT=Date.now(); }, onOk(_, x){ if(Date.now()-dragT>350) return; dragT=Date.now(); const r=tank.getBoundingClientRect(); setX(i, (x-r.left-n.offsetWidth/2)/r.width*100); }}); }); }
    drawDeco(); say(tr('Bể cá của con đây! Con chạm vào nước để rắc thức ăn nhé!','Here is your aquarium! Tap the water to drop some food!'));
    return {feed, setX, state:()=>({pid:at.pid, d:at.d.slice(), food:food.length, fish:fish.map(f=>[f.x, f.y]), live:fish.length+food.length})};
  }};

/* ---------- 🏮 Phố đèn: chạm đèn nghe từ bé đã ghép, đèn bật hoặc tắt ---------- */
Mini.free.lantern={ic:'🏮', vi:'Chơi ở phố đèn của bé', en:'Play in my lantern street',
  places(){ return LN_STREETS.map(t=>({pid:t.id, sc:t, ic:t.ic, L:Mini.get('ln_'+t.id, [])})).filter(p=>Array.isArray(p.L) && p.L.length); },
  play({ctx, at, board, wrap}){
    const off=new Set(), scene=el('div','ln-scene'), box=el('div','kp-lamps'), L=at.L.slice(-KP_LIVE); board.classList.add('ln-board','ln-s-'+at.sc.id);
    scene.append(el('div','ln-moon'), el('div','ln-roofs','<i></i><i></i><i></i><i></i><i></i>'), el('div','ln-ground'), box); board.appendChild(scene); ctx.off.push(Mini.fitStretch(wrap, board));
    L.forEach((p,i)=>{ const b=el('button','kp-lamp'); b.append(lnLamp(p.s, LN_COLORS[p.c % LN_COLORS.length], '', true), el('span','kp-w', lnEsc(p.w||''))); b.setAttribute('aria-label', p.w); b.setAttribute('aria-pressed','true'); box.appendChild(b);
      b.onclick=()=>{ const lit=off.has(i); if(lit) off.delete(i); else off.add(i); b.firstChild.classList.toggle('lit', lit); b.classList.toggle('dark', !lit); b.setAttribute('aria-pressed', lit); sfx.pop(); if(p.w) say([{lang:'vi', text:p.w}]); }; });
    say(tr('Phố đèn của con đây! Con chạm vào từng chiếc đèn nhé!','Here is your lantern street! Tap each lantern!'));
    return {state:()=>({pid:at.pid, n:L.length, off:[...off]})};
  }};

/* 🧺 trên thẻ món ăn: món này dùng được quả bé đã hái */
Mini.marks.cook = r => r.steps.some(s=>(s.k==='add' || s.k==='cut') && Mini.basket.n(s.e)) ? ['🧺', tr('có quả con trồng','uses what you grew')] : null;
