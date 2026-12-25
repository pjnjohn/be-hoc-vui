'use strict';
/* =========================================================
   🔄 ĐỔI VAI (bản 298, MH1 – docs/superpowers/plans/2026-12-22-mh-doi-vai.md)
   Ở bốn trò Trốn tìm, Tìm kho báu, Quầy bánh, Nghe và đưa: bé bày việc, bạn Gấu làm.
   Mini.swaps[trò] = (stage, ctx) → dựng cảnh ở vai mới. Bé chọn vai ở màn chọn cảnh (Mini.roleRow); lưu 'role_<trò>' trong kho mini (theo bé).
   Gấu thỉnh thoảng nhầm (không hai lần liền) để bé kiểm và sửa giúp. Không track(), không sfx.bad, không đồng hồ. Mọi lời: CHỜ DUYỆT.
   ========================================================= */
Object.assign(Mini, {
  swaps:{},
  role(key){ return !!this.swaps[key] && this.get('role_'+key, null)==='bear'; },
  /* hai nút lớn trên màn chọn cảnh */
  roleRow(key){
    if(!this.swaps[key]) return null; const row=el('div','sw-role'), B=[['', '🧒', 'Con làm', 'I play'], ['bear', '🔄', 'Đổi vai', 'Swap roles']];
    const paint=()=>[...row.children].forEach(b=>{ const on=(b.dataset.r==='bear')===this.role(key); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    B.forEach(([r, ic, vi, en])=>{ const b=el('button','sw-rb', `<span>${ic}</span> ${tr(vi, en)}`); b.dataset.r=r; row.appendChild(b);
      b.onclick=()=>{ sfx.tap(); this.set('role_'+key, r||null); paint(); say(r ? tr('Đổi vai! Con bày, bạn Gấu làm.','Swap! You set it up, Bear plays.') : tr('Con làm nhé!','You play!')); }; });
    paint(); return row; },
  /* lần này Gấu có nhầm không: không bao giờ nhầm hai lần liền */
  slip(was, p){ return !was && Math.random()<p; }
});
/* bong bóng lời của Gấu, đặt trên cảnh */
function swBear(ctx, root){
  const b=el('button','sw-bub'), t=el('span','sw-txt'); b.append(el('span','sw-ic','🐻'), t); let last=null;
  const tell=(vi, en, then)=>{ last=[vi, en]; t.textContent=tr(vi, en); animateOnce(b,'mg-pop'); if(then) afterSay(tr(vi, en), then); else say(tr(vi, en)); };
  b.onclick=()=>{ if(last) say(tr(last[0], last[1])); }; root.appendChild(b); return tell; }
const swCap = s => s ? s[0].toUpperCase()+s.slice(1) : s;

/* ---------- 🙈 Trốn tìm: bé giấu, Gấu hỏi rồi đi tìm ---------- */
Mini.swaps.hide = (stage, ctx)=>{
  const sc=ctx.sc, n=ctx.lv===0 ? 2 : 3, pr=ctx.prog && Array.isArray(ctx.prog.pets) ? ctx.prog : null;
  const pets=pr ? pr.pets : shuffle(HS_PETS.map((p,i)=>i).filter(i=>HS_PETS[i][0]!=='🐻')).slice(0, n), at=pr ? pr.at.slice() : pets.map(()=>null); let found=pr ? pr.found : 0, phase='', busy=false, miss=0, sel=null;
  const save=()=>ctx.save({step:1+at.filter(x=>x!=null).length+found, pets, at, found});
  const root=el('div','mg hs swp'), wrap=el('div','mg-wrap'), board=el('div','mg-board hs-board '+sc.bg), bar=el('div','mg-tray hs-bar sw-bar');
  root.append(Mini.head(ctx, `${sc.ic} ${tr(sc.vi, sc.en)}`)); const bear=swBear(ctx, root); root.append(wrap, bar); wrap.appendChild(board); stage.appendChild(root); ctx.off.push(Mini.fit(wrap, board));
  const P=i=>HS_PETS[pets[i]], pn=i=>P(i)[1], pe=i=>P(i)[2], ph=si=>sc.spots[si].ph;
  const spots=sc.spots.map((s,si)=>{ const b=el('button','hs-spot hs-'+s.k), pet=el('span','hs-pet'); b.style.cssText=`left:${s.x}%;top:${s.y}%;width:${s.w}%;height:${s.h}%`; b.style.setProperty('--fs', Math.min(s.h*.68, s.w*.92).toFixed(1)); b.dataset.si=si; b.setAttribute('aria-label', tr(...s.ph));
    b.append(pet, el('span','hs-cover'+(s.c?' '+s.c:''), s.e||'')); b.pet=pet; b.onclick=()=>phase==='hide' ? put(si) : answer(si); board.appendChild(b); return b; });
  const show=(si, e, cls)=>{ spots[si].pet.textContent=e; spots[si].classList.add('open'); if(cls) spots[si].classList.add(cls); }, shut=si=>{ spots[si].classList.remove('open','junk'); };
  const free=si=>!at.includes(si);
  function hideStep(){ phase='hide'; bar.innerHTML=''; sel=null;
    pets.forEach((p,i)=>{ if(at[i]!=null) return; const it=el('div','mg-item sw-pet', P(i)[0]); it.dataset.i=i; it.setAttribute('aria-label', tr(pn(i), pe(i))); bar.appendChild(it);
      Mini.drag(it, {targets:()=>spots.filter(b=>free(+b.dataset.si)), onStart(){ pickPet(i, it); }, onOk(t){ sel=i; put(+t.dataset.si); }}); it.onclick=()=>pickPet(i, it); }); }
  function pickPet(i, it){ sel=i; bar.querySelectorAll('.sw-pet').forEach(x=>x.classList.toggle('sw-sel', x===it)); }
  function put(si){ if(busy || !free(si)) return; const i=sel!=null && at[sel]==null ? sel : at.indexOf(null); if(i<0) return;
    at[i]=si; save(); busy=true; Hand.clear(); show(si, P(i)[0]); sfx.drop && sfx.drop(); hideStep(); say(tr(`Bạn ${pn(i)} trốn ${ph(si)[0]}.`, `${swCap(pe(i))} hides ${ph(si)[1]}.`));
    later(()=>{ shut(si); busy=false; if(!at.includes(null)) tell(true); }, 1400); }
  function tell(first){ phase='tell'; miss=0; bar.innerHTML=''; if(found>=n){ phase='done'; ctx.done(tr('Gấu tìm được hết rồi! Con giấu khéo quá!','Bear found everyone! Great hiding!')); return; }
    const si=at[found], o=shuffle(sc.spots.map((s,k)=>k).filter(k=>k!==si && !at.slice(0,found).includes(k))).sort((a,b)=>(sc.spots[a].k===sc.spots[si].k)-(sc.spots[b].k===sc.spots[si].k))[0], two=shuffle([si, o]);
    two.forEach(k=>{ const s=sc.spots[k], b=el('button','sw-opt', `<i class="sw-pic">${s.c ? `<span class="hs-cover ${s.c}"></span>` : s.e}</i><span>${tr(...s.ph)}</span>`); b.dataset.si=k; b.onclick=()=>answer(k); bar.appendChild(b); });
    bear(`${first ? 'Tớ đi tìm đây! ' : ''}Bạn ${pn(found)} trốn ${ph(two[0])[0]} hay ${ph(two[1])[0]}?`, `${first ? 'Here I come! ' : ''}Is ${pe(found)} ${ph(two[0])[1]} or ${ph(two[1])[1]}?`); }
  function answer(si){ if(phase!=='tell' || busy || at.slice(0,found).includes(si)) return; busy=true; Hand.clear(); sfx.tap(); const i=found;
    if(si===at[i]){ show(si, P(i)[0], 'got'); sfx.good(); burstAt(spots[si], 10); found++; save(); bear(`A, bạn ${pn(i)} đây rồi! Cảm ơn con!`, `There you are, ${pe(i).replace('the ','')}! Thank you!`); later(()=>{ busy=false; tell(); }, 2200); return; }
    const other=at.indexOf(si); miss++; const j=pick(HS_JUNK); show(si, other>i ? '👀' : j[0], 'junk'); bear(other>i ? 'Ơ, có bạn khác trốn ở đây! Tớ chưa nhìn đâu nhé. Hỏi lại nào!' : `Tớ thấy ${j[1]}! Hi hi. Con nhớ lại xem nào!`, other>i ? 'Oh, someone else is here! I won\'t peek. Try again!' : `I found ${j[2]}! Hee hee. Can you remember?`);
    later(()=>{ shut(si); busy=false; if(miss>=2){ const b=bar.querySelector(`[data-si="${at[i]}"]`); if(b){ b.classList.add('fe-hint'); Hand.tap(b, {ms:2400}); } } }, 1900); }
  for(let i=0;i<found;i++) show(at[i], P(i)[0], 'got');
  save(); if(at.includes(null)){ hideStep(); bear('Con giấu các bạn đi, tớ nhắm mắt rồi!','Hide our friends. My eyes are closed!'); later(()=>{ if(phase==='hide' && at.every(x=>x==null)) Hand.drag(bar.firstChild, spots[0], {loops:1}); }, 2600); } else tell(true);
  stage.__auto=()=>{ if(busy) return; if(phase==='hide'){ const i=at.indexOf(null); if(i>=0) spots[shuffle(sc.spots.map((s,k)=>k).filter(free))[0]].click(); } else if(phase==='tell') bar.querySelector(`[data-si="${at[found]}"]`).click(); };
  stage.__sw=()=>({phase, busy, pets:pets.slice(), at:at.slice(), found, miss});
};

/* ---------- 🏴‍☠️ Tìm kho báu: bé đặt kho báu, xếp mũi tên; Gấu đi đúng từng mũi tên ---------- */
/* đi theo phiếu; ra khỏi bản đồ thì đứng lại ở mép. Trả về các ô đã đứng (kể cả ô đầu) */
function swWalk(N, x, y, steps){ const out=[[x, y]]; steps.forEach(d=>{ x=Math.max(0, Math.min(N-1, x+TR_DIRS[d][0])); y=Math.max(0, Math.min(N-1, y+TR_DIRS[d][1])); out.push([x, y]); }); return out; }
Mini.swaps.treasure = (stage, ctx)=>{
  const isl=ctx.sc, lv=ctx.lv, N=lv===0 ? 5 : lv<=2 ? 6 : 7, MAPS=3, MAX=12, pr=ctx.prog && ctx.prog.s ? ctx.prog : null;
  let k=pr ? Math.min(MAPS-1, pr.step-1) : 0, s=pr ? pr.s : null, t=pr ? pr.t : null, steps=pr ? pr.steps.slice() : [], busy=false, miss=0, gen=0, me, box;
  const save=()=>ctx.save({step:k+1, s, t, steps});
  const root=el('div','mg tr swp'), wrap=el('div','mg-wrap'), board=el('div','mg-board tr-board '+isl.bg), map=el('div','tr-map'), side=el('div','tr-side'), card=el('div','tr-card'), legs=el('div','sw-steps'), pad=el('div','tr-pad'), cnt=el('div','tr-count');
  root.append(Mini.head(ctx, `${isl.ic} ${tr(isl.vi, isl.en)}`)); const bear=swBear(ctx, root); root.appendChild(wrap); wrap.appendChild(board); card.appendChild(legs); side.append(cnt, card, pad); board.append(map, side); stage.appendChild(root); map.style.setProperty('--n', N);
  ctx.off.push(Mini.fitStretch(wrap, board, {onFit:(w,h)=>board.classList.toggle('wide', w>h*1.9)}), ()=>{ gen++; });
  const btn=(cls, tx, vi, en, fn)=>{ const b=el('button','tr-arrow '+cls, tx); b.setAttribute('aria-label', tr(vi, en)); b.onclick=fn; pad.appendChild(b); return b; };
  const keys={}; Object.entries({u:'⬆️',l:'⬅️',r:'➡️',d:'⬇️'}).forEach(([d,e])=>{ keys[d]=btn('tr-'+d, e, TR_DIRS[d][3], TR_DIRS[d][4], ()=>add(d)); keys[d].dataset.d=d; });
  const del=btn('sw-del','↶','Bớt một mũi tên','Remove one', ()=>{ if(busy) return; sfx.tap(); steps.pop(); draw(); save(); }), run=btn('sw-run','▶️','Gấu đi','Go, Bear!', ()=>go());
  const place=(e, [x,y])=>{ e.style.left=(x*100/N)+'%'; e.style.top=(y*100/N)+'%'; e.style.width=e.style.height=(100/N)+'%'; };
  function add(d){ if(busy) return; if(!t){ askPlace(); return; } if(steps.length>=MAX){ sfx.tap(); animateOnce(legs,'mg-no'); return; } Hand.clear(); sfx.pop(); steps.push(d); draw(); save(); say(tr(TR_DIRS[d][3], TR_DIRS[d][4])); }
  function draw(on){ legs.innerHTML=''; steps.forEach((d,i)=>legs.appendChild(el('span','tr-ar'+(i===on ? ' sw-on' : on!=null && i<on ? ' done' : ''), TR_DIRS[d][2]))); }
  const askPlace=()=>bear('Con giấu kho báu vào một ô đi!','Pick a square for the treasure!');
  function setT(x, y){ if(busy || x===s[0] && y===s[1]) return; Hand.clear(); const first=!t; t=[x, y]; map.querySelectorAll('.sw-dot').forEach(e=>e.remove()); const c=map.children[y*N+x]; c.innerHTML=''; place(box, t); box.hidden=false; sfx.drop && sfx.drop(); save(); if(first) bear('Giờ con xếp mũi tên chỉ đường cho tớ nhé! Xong thì bấm nút đi.','Now line up arrows to guide me. Then press go!'); }
  function begin(){ gen++; busy=false; miss=0; map.innerHTML=''; if(!s){ s=[randInt(0,N-1), randInt(0,N-1)]; t=null; steps=[]; } const rnd=seeded(k*977+s[0]*31+s[1]);
    for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const c=el('button','tr-cell sw-cell'); c.dataset.x=x; c.dataset.y=y; c.setAttribute('aria-label', tr(`Hàng ${y+1}, cột ${x+1}`, `Row ${y+1}, column ${x+1}`)); if((x!==s[0]||y!==s[1]) && !(t && t[0]===x && t[1]===y) && rnd()<.25) c.appendChild(el('span','tr-deco', isl.deco[Math.floor(rnd()*isl.deco.length)])); c.onclick=()=>setT(x, y); map.appendChild(c); }
    box=el('div','tr-x sw-box', isl.gem[k%isl.gem.length]); box.hidden=!t; if(t) place(box, t); me=el('div','tr-me','🐻'); place(me, s); map.append(box, me); cnt.textContent=`${k+1} / ${MAPS}`; draw(); save();
    if(t) bear('Con xếp tiếp mũi tên cho tớ nhé!','Keep adding arrows for me!'); else askPlace(); }
  function go(){ if(busy) return; if(!t){ askPlace(); return; } if(!steps.length){ bear('Phiếu còn trống. Con xếp mũi tên cho tớ nhé!','No arrows yet. Add some for me!'); return; }
    busy=true; Hand.clear(); map.querySelectorAll('.sw-dot').forEach(e=>e.remove()); const W=swWalk(N, s[0], s[1], steps), my=++gen; let i=0; sfx.tap();
    const tick=()=>{ if(my!==gen) return; if(i<steps.length){ draw(i); const a=W[i], b=W[i+1]; i++; if(a[0]===b[0] && a[1]===b[1]) animateOnce(me,'mg-no'); else { place(me, b); sfx.pop(); } later(tick, 430); return; }
      const e=W[W.length-1]; if(e[0]===t[0] && e[1]===t[1]){ sfx.win && sfx.win(); box.classList.add('found'); burstAt(box, 14); bear('Kho báu đây rồi! Phiếu của con chỉ đúng quá!','Here is the treasure! Your arrows were just right!');
        later(()=>{ if(my!==gen) return; k++; if(k>=MAPS){ ctx.done(tr('Nhờ phiếu của con, Gấu tìm được cả ba kho báu!','With your arrows, Bear found all three!')); return; } s=null; begin(); }, 2400); return; }
      miss++; bear('Tớ đứng đây rồi, chưa thấy kho báu. Con sửa phiếu giúp tớ nhé!','I am here, but no treasure yet. Can you fix the arrows?');
      later(()=>{ if(my!==gen) return; place(me, s); draw(); busy=false; if(miss>=2) hint(); }, 2300); };
    later(tick, 300); }
  /* chưa tới hai lần: chấm đường ngắn nhất, bé tự xếp */
  function way(){ const p=[], dx=t[0]-s[0], dy=t[1]-s[1]; for(let i=0;i<Math.abs(dx);i++) p.push(dx>0?'r':'l'); for(let i=0;i<Math.abs(dy);i++) p.push(dy>0?'d':'u'); return p; }
  function hint(){ swWalk(N, s[0], s[1], way()).slice(1,-1).forEach(c=>{ const e=el('span','sw-dot'); place(e, c); map.appendChild(e); }); const p=way(), i=p.findIndex((d,j)=>steps[j]!==d), b=i>=0 && i>=steps.length ? keys[p[i]] : del; Hand.tap(b, {ms:2400}); }
  begin();
  stage.__auto=()=>{ if(busy) return; if(!t){ setT((s[0]+2)%N, (s[1]+1)%N); return; } const p=way(); if(steps.join()===p.join()) go(); else if(p.slice(0, steps.length).join()===steps.join()) add(p[steps.length]); else del.click(); };
  stage.__sw=()=>({k, s, t, steps:steps.slice(), busy, miss, me:[Math.round(parseFloat(me.style.left)*N/100), Math.round(parseFloat(me.style.top)*N/100)], dots:map.querySelectorAll('.sw-dot').length});
};

/* ---------- 🍔 Quầy bánh: bé là khách, Gấu làm bánh ---------- */
/* Gấu nhầm: đúng một lớp khác phiếu */
function swCake(order, kinds, slip){ const made=order.slice(); let bad=-1; if(slip){ bad=randInt(0, order.length-1); made[bad]=pick(kinds.filter(x=>x!==order[bad])); } return {made, bad}; }
Mini.swaps.stack = (stage, ctx)=>{
  const sh=ctx.sc, N=3, MIN=3, MAX=6, pr=ctx.prog && Array.isArray(ctx.prog.order) && ctx.prog.sw ? ctx.prog : null, kinds=[...new Set([...(sh.first?[sh.first]:[]), ...sh.mid, ...(sh.last?[sh.last]:[])])];
  let k=pr ? Math.min(N-1, pr.step-1) : 0, order=pr ? pr.order.slice() : [], was=!!(pr && pr.was), made=[], bad=-1, phase='', miss=0, gen=0;
  const save=()=>ctx.save({step:k+1, order, was});
  const root=el('div','mg sk swp'), wrap=el('div','mg-wrap'), board=el('div','mg-board sk-board'), tray=el('div','mg-tray sk-tray');
  root.append(Mini.head(ctx, `${sh.ic} ${tr(sh.vi, sh.en)}`)); const bear=swBear(ctx, root); root.append(wrap, tray); wrap.appendChild(board); stage.appendChild(root); ctx.off.push(Mini.fit(wrap, board, r=>r.height>r.width*1.1 ? 3/4 : 4/3), ()=>{ gen++; });
  const card=el('div','sk-card'), cin=el('div','sk-cstack'), plate=el('div','sk-plate'), pile=el('div','sk-pile'), cook=el('div','sk-guest','🐻'), cnt=el('div','sk-count'); card.append(el('div','sk-ctitle','📝'), cin); plate.appendChild(pile); board.append(el('div','sk-wall'), el('div','sk-counter'), card, plate, cook, cnt);
  const btn=(cls, html, vi, en, fn)=>{ const b=el('button','sk-pick '+cls, html); b.setAttribute('aria-label', tr(vi, en)); b.onclick=fn; tray.appendChild(b); return b; };
  const paint=()=>{ cin.innerHTML=''; order.forEach(x=>cin.appendChild(skLayer(x))); }, stackUp=()=>{ pile.innerHTML=''; made.forEach(x=>pile.appendChild(skLayer(x))); };
  function ask(){ phase='order'; gen++; made=[]; bad=-1; miss=0; pile.innerHTML=''; tray.innerHTML=''; cook.classList.remove('eat'); cnt.textContent=`${k+1} / ${N}`; paint(); save();
    kinds.forEach(id=>{ const b=btn('', '', ...SK_LAYERS[id], ()=>{ if(phase!=='order') return; if(order.length>=MAX){ sfx.tap(); animateOnce(card,'mg-no'); say(tr('Phiếu đầy rồi, con đưa cho Gấu nhé!','The order is full. Give it to Bear!')); return; } order.push(id); paint(); save(); sfx.drop(); say(skName(id)); }); b.appendChild(skLayer(id)); b.dataset.id=id; });
    btn('sw-act sw-undo','↶','Bớt một lớp','Remove one', ()=>{ if(phase!=='order') return; sfx.tap(); order.pop(); paint(); save(); });
    btn('sw-act sw-give','📝➡️🐻','Đưa phiếu cho Gấu','Give Bear the order', give);
    bear('Con là khách nhé! Con muốn bánh có những lớp nào?','You are the customer! What goes in your cake?'); }
  function give(){ if(phase!=='order') return; if(order.length<MIN){ sfx.tap(); bear('Con chọn ít nhất ba lớp nhé!','Pick at least three layers!'); return; }
    phase='cook'; tray.innerHTML=''; sfx.good(); was=Mini.slip(was, 1/3); const c=swCake(order, kinds, was); made=[]; bad=c.bad; save(); const my=++gen; let i=0; bear('Có ngay! Con xem tớ làm nhé!','Coming up! Watch me!');
    const tick=()=>{ if(my!==gen) return; if(i<c.made.length){ made.push(c.made[i]); pile.appendChild(skLayer(c.made[i], 'drop')); sfx.drop(); i++; later(tick, 620); return; } later(()=>{ if(my===gen) check(); }, 400); }; later(tick, 1300); }
  function check(){ phase='check'; tray.innerHTML=''; tray.classList.add('sw-made'); made.forEach((id,i)=>{ const b=btn('sw-lay', '', ...SK_LAYERS[id], ()=>swap(i)); b.appendChild(skLayer(id)); b.dataset.i=i; });
    btn('sw-act sw-ok','👍','Đúng rồi','That is right', taste); bear('Đúng bánh của con chưa? Lớp nào khác phiếu thì con chạm vào nhé!','Is this your cake? Tap any layer that is different!'); }
  function swap(i){ if(phase!=='check') return; Hand.clear(); if(i!==bad){ sfx.tap(); miss++; say(tr(`${swCap(skName(made[i]))}. Lớp này giống phiếu rồi!`, `${swCap(skName(made[i]))}. This one matches!`)); hint(); return; }
    made[i]=order[i]; bad=-1; stackUp(); sfx.good(); const b=tray.querySelector(`[data-i="${i}"]`); b.innerHTML=''; b.appendChild(skLayer(made[i])); b.classList.remove('fe-hint'); burstAt(b, 8); bear('Ồ, tớ nhầm rồi, cảm ơn con!','Oh, my mistake. Thank you!'); const my=gen; phase='fix'; later(()=>{ if(my===gen){ phase='check'; taste(); } }, 1900); }
  function taste(){ if(phase!=='check') return; if(bad>=0){ miss++; animateOnce(pile,'mg-pop'); bear('Có gì đó khác phiếu, mình xem lại nhé?','Something is different. Shall we look again?'); hint(); return; }
    phase='eat'; tray.classList.remove('sw-made'); tray.innerHTML=''; Hand.clear(); cook.classList.add('eat'); sfx.good(); burstAt(pile, 12); bear('Bánh đúng như phiếu! Mời con ăn nhé!','Just like your order! Enjoy!'); const my=gen;
    later(()=>{ if(my!==gen) return; k++; if(k>=N){ ctx.done(tr('Con được ăn ba chiếc bánh ngon rồi!','Three yummy cakes for you!')); return; } order=[]; ask(); }, 2400); }
  function hint(){ if(miss<2) return; const b=bad>=0 ? tray.querySelector(`[data-i="${bad}"]`) : tray.querySelector('.sw-ok'); if(b){ b.classList.add('fe-hint'); Hand.tap(b, {ms:2400}); } }
  ask();
  stage.__auto=()=>{ if(phase==='order'){ if(order.length<4) tray.querySelectorAll('.sk-pick:not(.sw-act)')[(order.length+k)%kinds.length].click(); else give(); } else if(phase==='check'){ if(bad>=0) swap(bad); else taste(); } };
  stage.__sw=o=>{ if(o && o.bad!=null && phase==='check'){ made=order.slice(); bad=o.bad; if(bad>=0) made[bad]=kinds.find(x=>x!==order[bad]); stackUp(); check(); } return {k, phase, order:order.slice(), made:made.slice(), bad, miss}; };
};

/* ---------- 🛍️ Nghe và đưa: bé xin, Gấu lấy ---------- */
Mini.swaps.fetch = (stage, ctx)=>{
  const sc=ctx.sc, pool=sc.pool(), lv=ctx.lv, NEED=5, by=e=>pool.find(a=>a[0]===e), pr=ctx.prog && ctx.prog.sw && Array.isArray(ctx.prog.got) ? ctx.prog : null;
  let got=pr ? pr.got.filter(by) : [], was=!!(pr && pr.was), phase='', want=null, held=null, miss=0, gen=0, mode=Mini.get('fetchLang', LANG==='en' ? 'en' : 'vi'); if(!['vi','en','both'].includes(mode)) mode='vi';
  const shelf=pr && pr.shelf ? pr.shelf.filter(by) : shuffle(pool).slice(0, NEED+(lv>=1 ? 3 : 1)).map(a=>a[0]), save=()=>ctx.save({step:got.length+1, got, shelf, was});
  const root=el('div','mg fe swp'), wrap=el('div','mg-wrap fe-wrap'), tray=el('div','mg-tray fe-tray'), langs=el('div','fe-langs'), scene=el('div','fe-scene'), hand=el('div','sw-held'), box=el('div','fe-box', '<span class="fe-boxic">🧒</span>'), gotE=el('div','fe-got'), said=el('button','fe-bubble sw-said'), dots=el('div','fe-dots');
  [['vi','🇻🇳'],['en','🇬🇧'],['both','🇻🇳 + 🇬🇧']].forEach(([m,x])=>{ const b=el('button','fe-lang'+(m===mode?' on':''), x); b.onclick=()=>{ sfx.tap(); mode=m; Mini.set('fetchLang', m); langs.querySelectorAll('.fe-lang').forEach(y=>y.classList.toggle('on', y===b)); }; langs.appendChild(b); });
  const head=Mini.head(ctx, `${sc.ic} ${tr(sc.vi, sc.en)}`); head.appendChild(langs); root.appendChild(head); const bear=swBear(ctx, root); box.append(gotE, dots); scene.append(said, hand, box); wrap.appendChild(scene); root.append(wrap, tray); stage.appendChild(root); ctx.off.push(()=>{ gen++; });
  const part=(lang, x)=>lang===LANG ? x : {lang, text:x}, line=(vi, en)=>mode==='vi' ? {say:[part('vi',vi)], text:vi} : mode==='en' ? {say:[part('en',en)], text:en} : {say:[part('vi',vi), part('en',en)], text:vi+' · '+en};
  const ask=a=>line(`Cho tớ ${a[1]} nào!`, `Can I have the ${a[3]}, please?`); said.onclick=()=>{ if(want) say(ask(by(want)).say); };
  const paint=()=>{ gotE.innerHTML=''; got.forEach(e=>gotE.appendChild(el('span','fe-in', e))); dots.innerHTML=''; for(let i=0;i<NEED;i++) dots.appendChild(el('i', i<got.length ? 'on' : '')); };
  function round(){ phase='ask'; want=held=null; miss=0; hand.textContent=''; said.style.visibility='hidden'; tray.innerHTML=''; paint(); save();
    shelf.filter(e=>!got.includes(e)).forEach(e=>{ const b=el('button','mg-item fe-item', e); b.dataset.e=e; b.setAttribute('aria-label', tr(by(e)[1], by(e)[3])); b.onclick=()=>tap(e, b); tray.appendChild(b); });
    bear('Con muốn món nào? Con chạm rồi nói theo nhé!','What would you like? Tap it, then say it with me!'); }
  function tap(e, b){
    if(phase==='ask'){ phase='say'; Hand.clear(); want=e; sfx.tap(); b.classList.add('sw-sel'); const r=ask(by(e)), my=++gen; said.textContent=r.text; said.style.visibility=''; animateOnce(said,'mg-pop');
      afterSay(r.say, ()=>{ if(my===gen) Mini.skip(root, ()=>{ if(my===gen) bring(); }, 1800); }); return; }   // 1,8 giây để bé nói theo nếu thích; không thu, không chấm
    if(phase!=='check') return; Hand.clear();
    if(e===want){ phase='fix'; held=want; hand.textContent=want; sfx.good(); burstAt(hand, 8); bear('Ồ, tớ nhầm rồi, cảm ơn con!','Oh, my mistake. Thank you!'); const my=gen; later(()=>{ if(my===gen) take(); }, 1900); return; }
    miss++; sfx.tap(); animateOnce(b,'mg-no'); say(line(`Đây là ${by(e)[1]}.`, `This is the ${by(e)[3]}.`).say.concat(ask(by(want)).say)); if(miss>=2){ const g=[...tray.children].find(x=>x.dataset.e===want); g.classList.add('fe-hint'); Hand.tap(g, {ms:2400}); } }
  function bring(){ const others=shelf.filter(e=>e!==want && !got.includes(e)); was=others.length>0 && Mini.slip(was, 1/3); held=was ? pick(others) : want; save(); hand.textContent=held; animateOnce(hand,'mg-pop'); sfx.pop(); const my=gen;
    if(held===want){ phase='give'; bear('Của con đây!','Here you are!'); later(()=>{ if(my===gen) take(); }, 1600); }
    else { phase='check'; bear('Của con đây! Đúng món chưa? Chưa đúng thì con chạm món của con nhé!','Here you are! Is it right? If not, tap the one you asked for!'); } }
  function take(){ got.push(want); sfx.drop(); burstAt(box, 6); const a=by(want); say(line(a[1], a[3]).say); if(got.length>=NEED){ paint(); phase='done'; tray.innerHTML=''; hand.textContent=''; later(()=>ctx.done(tr('Con xin món nào, Gấu lấy được món đó!','Bear found everything you asked for!')), 900); return; } hand.textContent=''; paint(); const my=gen; phase='wait'; later(()=>{ if(my===gen) round(); }, 900); }
  round();
  stage.__auto=()=>{ if(phase==='ask') tray.firstChild.click(); else if(phase==='check') [...tray.children].find(x=>x.dataset.e===want).click(); };
  stage.__sw=()=>({phase, want, held, got:got.slice(), was, said:said.textContent, miss});
};
