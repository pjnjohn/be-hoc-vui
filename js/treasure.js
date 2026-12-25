'use strict';
/* =========================================================
   🏴‍☠️ TÌM KHO BÁU (cửa Đóng vai, bản 113) – đi theo bản đồ chỉ đường để tìm kho báu.
   Phiếu chỉ đường: các mũi tên (⬆️⬆️ ➡️ …); bé chạm nút mũi tên, mỗi lần đi 1 ô; tới dấu ❌ thì chạm 3 lần để đào kho báu.
   Tập: hướng lên / xuống / trái / phải (đọc cả tiếng Anh: up, down, left, right), đếm số bước, làm theo chỉ dẫn nhiều bước.
   - Mầm non: 2 chặng, mỗi chặng 1–2 bước, bản đồ 5×5. Lớp 1–2: 3 chặng, 1–3 bước, 6×6. Lớp 3+: 4 chặng, 1–4 bước, 7×7,
     phiếu úp lại sau 8 giây (chạm ❓ để xem lại) – bé phải nhớ đường.
   - Bấm nhầm hướng: không đi, gấu nhắc hướng đúng; nhầm 2 lần thì bàn tay chỉ nút đúng.
   - Mỗi đảo 3 kho báu; chơi tự do theo Mini.run: không lượt / sao / rương, lưu chỗ làm dở.
   ========================================================= */
const TR_DIRS = {u:[0,-1,'⬆️','lên','up'], d:[0,1,'⬇️','xuống','down'], l:[-1,0,'⬅️','sang trái','left'], r:[1,0,'➡️','sang phải','right']};
const TR_ISLANDS = [
  {id:'palm', ic:'🌴', vi:'Đảo dừa', en:'Palm island', bg:'tr-sand', deco:['🌴','🌴','🦀','🐚','🌺','🥥'], gem:['💎','👑','💰']},
  {id:'jungle', ic:'🌳', vi:'Rừng rậm', en:'Jungle', bg:'tr-jungle', deco:['🌳','🌿','🐒','🦜','🍄','🐍'], gem:['🏆','💎','🎁']},
  {id:'ice', ic:'❄️', vi:'Đảo băng', en:'Ice island', bg:'tr-ice', deco:['⛄','❄️','🐧','🌲','🐧','🌲'], gem:['💎','👑','🔮']},
  {id:'desert', ic:'🌵', vi:'Sa mạc', en:'Desert', bg:'tr-desert', deco:['🌵','🐪','🦂','🌵','☀️','🐍'], gem:['👑','💰','🏺']},
  {id:'sea', ic:'🐠', vi:'Đáy biển', en:'Under the sea', bg:'tr-sea', deco:['🐠','🐙','🦀','🐚','🐡','🌿'], gem:['💎','🐚','👑']},
  {id:'castle', ic:'🏰', vi:'Lâu đài cổ', en:'Old castle', bg:'tr-castle', deco:['🕯️','🗡️','🛡️','🦇','🕸️','🏺'], gem:['👑','💍','💎']}
];
const trDir = (k, en) => en ? TR_DIRS[k][4] : TR_DIRS[k][3];
const trNumEn = n => ['zero','one','two','three','four','five'][n] || String(n);
/* lời một chặng: "Đi lên 2 ô" + "Up two" */
const trLeg = ([k, n]) => LANG==='en' ? [`Go ${trDir(k,true)} ${trNumEn(n)}!`] : [`Đi ${trDir(k)} ${n} ô.`, {lang:'en', text:`${trDir(k,true)} ${trNumEn(n)}`}];
/* sinh đường: đi từ ô xuất phát, mỗi chặng đổi hướng, không ra ngoài, không đi lại ô cũ */
function trRoute(N, legs, maxStep){
  for(let tries=0; tries<200; tries++){
    const x0=randInt(0,N-1), y0=randInt(0,N-1); let x=x0, y=y0; const seen=new Set([x+','+y]), out=[]; let last=null, ok=true;
    for(let i=0;i<legs && ok;i++){
      const opts=shuffle(Object.keys(TR_DIRS).filter(k=>k!==last && !(last && TR_DIRS[k][0]===-TR_DIRS[last][0] && TR_DIRS[k][1]===-TR_DIRS[last][1])));
      let done=false;
      for(const k of opts){ const [dx,dy]=TR_DIRS[k]; const ns=shuffle(Array.from({length:maxStep},(_,j)=>j+1));
        for(const n of ns){ let fine=true; for(let s=1;s<=n;s++){ const cx=x+dx*s, cy=y+dy*s; if(cx<0||cy<0||cx>=N||cy>=N||seen.has(cx+','+cy)){ fine=false; break; } }
          if(!fine) continue; for(let s=1;s<=n;s++) seen.add((x+dx*s)+','+(y+dy*s)); x+=dx*n; y+=dy*n; out.push([k,n]); last=k; done=true; break; }
        if(done) break; }
      if(!done) ok=false; }
    if(ok) return {x0, y0, legs:out, path:[...seen]};
  }
  return {x0:0, y0:0, legs:[['r',2],['d',2]], path:['0,0','1,0','2,0','2,1','2,2']};
}
function startTreasure(stage){
  return Mini.run(stage, 'treasure', TR_ISLANDS, ctx=>{
    const isl=ctx.sc, lv=Mini.lv(), N = lv===0 ? 5 : lv<=2 ? 6 : 7, LEGS = lv===0 ? 2 : lv<=2 ? 3 : 4, MAXS = lv===0 ? 2 : lv<=2 ? 3 : 4, MAPS=3;
    const root=el('div','mg tr'), wrap=el('div','mg-wrap'), board=el('div','mg-board tr-board '+isl.bg);
    root.append(Mini.head(ctx, `${isl.ic} ${tr(isl.vi, isl.en)}`), wrap); wrap.appendChild(board); stage.appendChild(root);
    // máy dọc (điện thoại): bản đồ trên, phiếu + nút mũi tên dưới; máy ngang: bản đồ trái, bên phải là phiếu + nút
    // bố cục 2026-12-14: bảng giãn theo màn (ngang tới 21:9, dọc tới 9:20); bảng dài hơn 1,9:1 dùng bố cục "wide"
    ctx.off.push(Mini.fitStretch(wrap, board, {onFit:(w,h)=>board.classList.toggle('wide', w>h*1.9)}));
    const map=el('div','tr-map'), side=el('div','tr-side'), card=el('div','tr-card'), legsEl=el('div','tr-legs'), cover=el('button','tr-cover','❓'), pad=el('div','tr-pad'), cnt=el('div','tr-count');
    card.append(legsEl, cover); side.append(cnt, card, pad); board.append(map, side);
    map.style.setProperty('--n', N);
    const prog=ctx.prog||{};
    let k=Math.min(Math.max(0,(prog.step||1)-1), MAPS-1), route=prog.route||trRoute(N, LEGS, MAXS), leg=prog.leg||0, inLeg=prog.inLeg||0, digs=0, busy=false, miss=0, stray=0, hideT=null;
    let px, py;
    const save=()=>ctx.save({step:k+1, route, leg, inLeg});   // step đếm từ 1 (menu chỉ hiện Làm tiếp khi step > 0)
    const cells=[];
    const btns={};
    [['u','⬆️'],['l','⬅️'],['r','➡️'],['d','⬇️']].forEach(([d,e])=>{ const b=el('button','tr-arrow tr-'+d, e); b.dataset.d=d; b.setAttribute('aria-label', tr(TR_DIRS[d][3], TR_DIRS[d][4])); b.onclick=()=>step(d, b); pad.appendChild(b); btns[d]=b; });
    const peekMs = lv>=3 ? 8000 : 0;
    const showCard=ms=>{ card.classList.remove('hid'); clearTimeout(hideT); if(peekMs) hideT=setTimeout(()=>card.classList.add('hid'), ms||peekMs); };
    ctx.off.push(()=>clearTimeout(hideT));
    cover.onclick=()=>{ sfx.tap(); showCard(3000); };
    let me, xMark;
    function drawMap(){
      map.innerHTML=''; cells.length=0;
      const onPath=new Set(route.path), rnd=seeded(k*977+route.x0*31+route.y0);
      for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const c=el('div','tr-cell'); if(!onPath.has(x+','+y) && rnd()<0.32) c.appendChild(el('span','tr-deco', isl.deco[Math.floor(rnd()*isl.deco.length)])); map.appendChild(c); cells.push(c); }
      let ex=route.x0, ey=route.y0; route.legs.forEach(([d,n])=>{ ex+=TR_DIRS[d][0]*n; ey+=TR_DIRS[d][1]*n; });
      xMark=el('div','tr-x','❌'); place(xMark, ex, ey); map.appendChild(xMark); xMark.ex=ex; xMark.ey=ey;
      xMark.onclick=()=>dig();
      me=el('div','tr-me','🧒'); map.appendChild(me);
      // vị trí hiện tại (khi làm tiếp: đi lại các bước đã đi)
      px=route.x0; py=route.y0; trail(px, py);
      for(let i=0;i<leg;i++){ const [d,n]=route.legs[i]; for(let s=0;s<n;s++){ px+=TR_DIRS[d][0]; py+=TR_DIRS[d][1]; trail(px,py); } }
      for(let s=0;s<inLeg;s++){ const [d]=route.legs[leg]; px+=TR_DIRS[d][0]; py+=TR_DIRS[d][1]; trail(px,py); }
      place(me, px, py);
      legsEl.innerHTML='';
      route.legs.forEach(([d,n],i)=>{ const r=el('div','tr-leg'); for(let s=0;s<n;s++) r.appendChild(el('span','tr-ar', TR_DIRS[d][2])); r.appendChild(el('b','tr-n', String(n))); legsEl.appendChild(r); });
      cnt.textContent=`${k+1} / ${MAPS}`;
      mark(); showCard();
    }
    const place=(n,x,y)=>{ n.style.left=(x*100/N)+'%'; n.style.top=(y*100/N)+'%'; n.style.width=n.style.height=(100/N)+'%'; };
    const trail=(x,y)=>{ const c=cells[y*N+x]; if(c) c.classList.add('walk'); };
    function mark(){ [...legsEl.children].forEach((r,i)=>{ r.classList.toggle('cur', i===leg); r.classList.toggle('ok', i<leg);
      [...r.querySelectorAll('.tr-ar')].forEach((a,j)=>a.classList.toggle('done', i<leg || (i===leg && j<inLeg))); });
      Object.values(btns).forEach(b=>b.classList.remove('fe-hint')); }
    const sayLeg=()=>{ if(leg<route.legs.length) say(trLeg(route.legs[leg])); else say(tr('Tới dấu nhân rồi! Bé chạm vào đó ba lần để đào kho báu nhé!','You reached the cross! Tap it three times to dig!')); };
    function step(d, b){
      if(busy) return;
      if(leg>=route.legs.length){ sfx.tap(); animateOnce(xMark, 'mg-pop'); if(++stray===1) say(tr('Bé chạm vào dấu nhân để đào nhé!','Tap the cross to dig!')); else Hand.tap(xMark, {ms:2200}); return; }
      const [want]=route.legs[leg];
      if(d!==want){ miss++; sfx.tap(); animateOnce(b, 'mg-no'); say(LANG==='en' ? [`Go ${trDir(want,true)}!`] : [`Mình cần đi ${trDir(want)} cơ.`, {lang:'en', text:trDir(want,true)}]);
        if(miss>=2){ btns[want].classList.add('fe-hint'); Hand.tap(btns[want], {ms:2200}); } showCard(2500); return; }
      miss=0; stray=0; Hand.clear(); px+=TR_DIRS[d][0]; py+=TR_DIRS[d][1]; trail(px,py); place(me, px, py); sfx.pop(); inLeg++;
      say(num(inLeg) || String(inLeg));
      if(inLeg>=route.legs[leg][1]){ leg++; inLeg=0; if(leg<route.legs.length) later(sayLeg, 650); else later(sayLeg, 500); }
      mark(); save();
    }
    function dig(){
      if(busy || leg<route.legs.length) return;
      Hand.clear(); digs++; animateOnce(xMark, 'tr-digging'); sfx.drop && sfx.drop(); burstAt(xMark, 6, ['⭐','✨']);
      if(digs<3){ say(num(digs) || String(digs)); return; }
      busy=true; const g=isl.gem[k % isl.gem.length]; xMark.textContent=g; xMark.classList.add('found'); sfx.win && sfx.win(); burstAt(xMark, 18);
      say(tr('Tìm thấy kho báu rồi!','You found the treasure!'));
      later(()=>{ k++; if(k>=MAPS){ ctx.done(tr('Con tìm được cả ba kho báu rồi!','You found all three treasures!')); return; }
        route=trRoute(N, LEGS, MAXS); leg=0; inLeg=0; digs=0; busy=false; drawMap(); save(); later(sayLeg, 500); }, 2400);
    }
    const onKey=e=>{ const m={ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r'}[e.key]; if(m){ e.preventDefault(); step(m, btns[m]); } };
    window.addEventListener('keydown', onKey); ctx.off.push(()=>window.removeEventListener('keydown', onKey));
    drawMap(); if(ctx.prog) save();
    later(()=>{ if(ctx.prog){ say(tr('Mình đi tiếp nhé!','Let\'s keep going!')); later(sayLeg, 1200); }
      else if(ctx.seen) sayLeg();
      else say([tr('Bé đi theo phiếu chỉ đường để tìm kho báu nhé!','Follow the map to find the treasure!'), ...trLeg(route.legs[0])]); }, 400);
    Mini.idle(ctx, n=>{ if(busy) return false; if(n===1){ showCard(4000); sayLeg(); } else Hand.tap(leg<route.legs.length ? btns[route.legs[leg][0]] : xMark, {ms:3000}); });
    // kiểm thử
    stage.__auto=async()=>{ while(leg<route.legs.length){ btns[route.legs[leg][0]].click(); await mwait(60); } for(let i=0;i<3;i++){ xMark.click(); await mwait(60); } };
    stage.__tr=()=>({k, legs:route.legs.map(x=>x.slice()), leg, inLeg, px, py, N, x0:route.x0, y0:route.y0});
  });
}
GAMES.treasure = {ic:'🏴‍☠️', vi:'Tìm kho báu', en:'Treasure hunt', bg:'#c9a77b', start:startTreasure, mascot:false};
