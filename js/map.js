'use strict';
/* =========================================================
   🗺️ BẢN ĐỒ THẾ GIỚI – MÀN CHÍNH (bản 161, bố cục phần 3, spec docs/superpowers/specs/2026-12-14-bo-cuc-toan-man-design.md)
   Màn chính là một cảnh: mỗi "nơi chốn" là một cửa (trường học = Chữ và số, vườn thú = Khám phá, nhà hát = Vẽ và truyện,
   sân chơi = Trò chơi, dãy phố = Đóng vai), bảng tin = Học tiếp, cột mốc = Nhiệm vụ hôm nay, ngôi nhà = Góc của bé.
   TRANH: mỗi nơi một file trong img/map/ (xem img/map/README.md). Muốn thay tranh: thả file mới đúng tên vào img/map/;
   tranh PNG thì đổi đuôi ở dòng `file` bên dưới. Toạ độ x, y, w tính theo cảnh 1600 × 1000; chiều cao lấy theo tỉ lệ của tranh.
   Bố mẹ chọn "dạng bản đồ / dạng cửa" trong Cài đặt chung (settings.homeStyle). Bài test tự động giữ dạng cửa trừ khi đặt 'map'.
   ========================================================= */
const MAP = {
  W:1600, H:1000, dir:'img/map/', bg:'bg.svg',
  places:[
    {id:'words',   file:'school.svg',     x:20,   y:150, w:290, ar:400/320, rank:1, aw:350},
    {id:'explore', file:'zoo.svg',        x:325,  y:130, w:290, ar:400/320, rank:2, aw:350},
    {id:'enworld', file:'globe.svg',      x:630,  y:150, w:270, ar:400/320, rank:3, aw:340},   // bản 181: 🌍 Thế giới tiếng Anh
    {id:'create',  file:'theater.svg',    x:915,  y:140, w:280, ar:400/320, rank:4, aw:370},
    {id:'play',    file:'playground.svg', x:1210, y:150, w:300, ar:400/320, rank:5, aw:390},
    {id:'mini',    file:'street.svg',     x:460,  y:540, w:560, ar:560/300, rank:7, aw:560},
    {id:'learn',   file:'board.svg',      x:40,   y:570, w:380, ar:320/240, rank:0, aw:460, minPx:150},
    {id:'quest',   file:'signpost.svg',   x:1050, y:560, w:250, ar:240/260, rank:8, aw:260, minPx:130},
    {id:'corner',  file:'home.svg',       x:1330, y:560, w:250, ar:320/300, rank:6, aw:320},
    {id:'world',   file:null,             x:40,   y:874, w:1520, ar:1520/116}   // bản 171: dải thế giới của bé (js/map-world.js)
  ],
  CORNER:{id:'corner', ic:'🏠', vi:'Nhà của bé', en:'My house'},
  /* bản 179: BỐ CỤC TỰ XẾP (dễ mở rộng). Thêm một nơi mới chỉ cần khai báo {id, file, ar, rank, aw} ở trên:
     rank = thứ tự khi xếp hàng (nhỏ đứng trước), aw = bề rộng mong muốn khi xếp hàng, minPx = bề rộng tối thiểu trên màn (mặc định MIN_PX).
     x, y, w chỉ dùng cho bản đồ rộng vẽ tay; nơi nào chưa có x, y thì mọi màn tự xếp hàng (không vỡ giao diện). */
  GAP:40, GROUND:30, MIN_PX:96, BAND_H:170
};
/* bố cục đang dùng: {W, H, places, row}. kind false = bản đồ rộng vẽ tay; còn lại tự xếp hàng theo khung fw × fh */
function mapLayout(kind, fw, fh){
  if(!kind) return {W:MAP.W, H:MAP.H, places:MAP.places, row:false, kind:'wide'};
  return mapAuto(MAP.places, fw, fh);
}
/* tự xếp: thử 2–5 nơi mỗi hàng (chia đều các hàng), chấm điểm từng cách:
   1) nơi nào cũng đủ rộng trên màn (nhãn không chen nhau), 2) kín bề ngang (không hở hai bên), 3) hình to nhất.
   Dải thế giới của bé luôn là hàng cuối, rộng hết. Còn dư chiều cao thì giãn khoảng giữa các hàng. */
function mapAuto(all, fw, fh){
  const G=MAP.GAP, list=all.filter(p=>p.id!=='world' && p.rank!=null).slice().sort((a, b)=>a.rank-b.rank), band=all.find(p=>p.id==='world');
  const short=fh<380 && fw>fh*1.5, cands=[];
  for(let n=2;n<=5;n++){
    const k=Math.ceil(list.length/n), rows=[]; let i=0;
    for(let r=0;r<k;r++){ const c=Math.ceil((list.length-i)/(k-r)); rows.push(list.slice(i, i+c)); i+=c; }
    const W=Math.max(...rows.map(r=>r.reduce((a, p)=>a+p.aw, 0)+G*(r.length+1)));
    const bh=band && !short ? MAP.BAND_H : 0, rh=rows.map(r=>Math.max(...r.map(p=>p.aw/p.ar)));
    const H0=rh.reduce((a, b)=>a+b, 0)+(bh ? bh+G : 0)+G*(rows.length-0.4)+MAP.GROUND, sc=Math.min(fw/W, fh/H0);
    const ok=list.every(p=>p.aw*sc>=(p.minPx || MAP.MIN_PX)), fill=sc*W/fw;
    cands.push({n, rows, W, H0, rh, bh, sc, ok, fill});
  }
  const score=c=>(c.ok ? 4 : 0)+(c.fill>=0.97 ? 2 : 0)+c.sc;   // sc < 1 nên không lấn hai tiêu chí trên
  const C=cands.sort((a, b)=>score(b)-score(a))[0], {rows, W, rh, bh}=C, nr=rows.length+(bh ? 1 : 0);
  const vg=G+(fh/fw*W>C.H0 ? Math.min(G*4, (fh/fw*W-C.H0)/(nr+0.6)) : 0), places=[]; let y=vg*0.6;
  rows.forEach((r, j)=>{ let x=(W-(r.reduce((a, p)=>a+p.aw, 0)+G*(r.length-1)))/2;
    for(const p of r){ const h=p.aw/p.ar; places.push({...p, x, y:y+rh[j]-h, w:p.aw}); x+=p.aw+G; }
    y+=rh[j]+vg; });
  if(bh){ places.push({...band, x:G, y, w:W-2*G, ar:(W-2*G)/bh}); y+=bh+vg; }
  return {W, H:y-vg+MAP.GROUND, places, row:short ? 'row' : 'col', kind:'auto', n:C.n};
}
const MapHome = {
  on(){ return settings.homeStyle==='map' || (settings.homeStyle===undefined && !window.BHV_TEST); },
  pct(v, of){ return (v/of*100)+'%'; },
  /* cỡ cảnh: vừa khung nếu màn đủ rộng; màn hẹp (iPhone dọc) thì theo chiều cao và kéo ngang */
  // chỗ còn lại: tới đáy khung #tiles trừ phần đệm dưới (chừa chỗ cho gấu), không quá đáy màn
  room(scroll){ const r=scroll.getBoundingClientRect(), host=scroll.parentElement, hb=host.getBoundingClientRect(), pb=parseFloat(getComputedStyle(host).paddingBottom)||0;
    return {W:Math.max(1, r.width), H:Math.max(1, Math.min(innerHeight-6, hb.bottom-pb) - r.top)}; },
  useRow(scroll){ const {W,H}=this.room(scroll); return H<380 && W>H*1.5 ? 'row' : H>W*1.0 ? 'col' : !MAP.places.every(p=>p.x!=null) ? 'col' : false; },   // bản 179: có nơi chưa vẽ trên bản đồ rộng thì tự xếp hàng   // khung thấp và rộng: 2 hàng; khung dọc: 4 hàng (bản 171: ngưỡng 1,0 vì hàng "Bé thích" lấy bớt chiều cao)
  fit(scroll, scene, Lay){
    const {W,H}=this.room(scroll);
    let s;
    s=Math.min(W/Lay.W, H/Lay.H);   // luôn vừa khung: thấy toàn cảnh, không phải kéo
    scene.style.width=Math.round(Lay.W*s)+'px'; scene.style.height=Math.round(Lay.H*s)+'px'; scene.style.setProperty('--s', s.toFixed(3));
    scroll.style.height=Math.min(Math.round(Lay.H*s)+4, Math.round(H))+'px';
    return s;
  },
  render(box, tile){
    box.classList.add('maphome');
    const scroll=el('div','map-scroll'), scene=el('div','map-scene');
    const td=typeof MapWorld==='object' && MapWorld.today();   // bản 171: hàng "Bé thích" một chạm là chơi
    if(td && innerHeight<430 && innerWidth>innerHeight*1.5){ const wr=el('div','mw-wrap'); td.classList.add('mw-col'); wr.append(td, scroll); box.appendChild(wr); }   // màn thấp (điện thoại ngang): thành cột bên trái
    else { if(td) box.appendChild(td); box.appendChild(scroll); }   // gắn trước để đo khung còn lại, chọn bố cục
    const rm=this.room(scroll), kd=this.useRow(scroll), Lay=mapLayout(kd, rm.W, rm.H);   /* bản 179: tự xếp hàng cho vừa mọi khung */ scroll.classList.toggle('map-row', Lay.row==='row'); scroll.classList.toggle('map-col', Lay.row==='col');
    const bg=el('img','map-bg'); bg.src=MAP.dir+MAP.bg; bg.alt=''; bg.draggable=false; scene.appendChild(bg);
    // chuyển động nhẹ: mây trôi, khói ống khói (chỉ transform/opacity; tắt khi máy bật giảm chuyển động)
    for(let i=0;i<3;i++){ const c=el('span','map-cloud'); c.style.top=(4+i*9)+'%'; c.style.animationDelay=(-i*23)+'s'; c.style.setProperty('--cs', (0.8+i*0.25).toFixed(2)); scene.appendChild(c); }
    const L=homeLayout();
    for(const P of Lay.places){
      const h=P.w/P.ar, spot=el('div','map-place mp-'+P.id);   // tiền tố mp- (không trùng .map-learn, .map-q…)
      spot.style.left=this.pct(P.x, Lay.W); spot.style.top=this.pct(P.y, Lay.H); spot.style.width=this.pct(P.w, Lay.W); spot.style.height=this.pct(h, Lay.H);
      if(P.id==='world'){ if(typeof MapWorld==='object' && MapWorld.band(spot)) scene.appendChild(spot); continue; }
      const im=el('img','map-art'); im.src=MAP.dir+P.file; im.alt=''; im.draggable=false; spot.appendChild(im);
      const D=L.find(d=>d.id===P.id);
      if(D){ const ids=doorGames(D.id); if(!ids.length) continue;
        const b=el('button','map-hit'); b.dataset.id=D.id; b.setAttribute('aria-label', tr(D.vi, D.en)); spot.appendChild(b);
        const chip=el('span','map-chip', `<b>${D.ic}</b> ${tr(D.vi, D.en)}`); chip.style.setProperty('--hc', deepBg(D.c)); spot.appendChild(chip);
        const nw=ids.filter(id=>NewTag.is(id)).length; if(nw) spot.appendChild(el('span','newtag map-new', nw>1 ? tr(`🆕 ${nw} trò mới`, `🆕 ${nw} new`) : tr('🆕 Trò mới','🆕 New')));
        b.onclick=()=>{ sfx.boing(); animateOnce(spot, 'map-pop'); MapWorld.go(D.id, ()=>openDoor(D.id)); };   // avatar đi tới rồi mới mở
      }
      else if(P.id==='learn'){ if(!this.board(spot)) spot.classList.add('map-quiet'); }
      else if(P.id==='quest'){ if(!this.quest(spot)) spot.classList.add('map-quiet'); }
      else if(P.id==='enworld'){   // bản 181: 🌍 Thế giới tiếng Anh – một nơi riêng, chạm là mở thẳng khu (không phải cửa thứ 6)
        if(!availGames().includes('enworld')) continue;
        const b=el('button','map-hit'); b.dataset.id='enworld'; b.setAttribute('aria-label', tr('Thế giới tiếng Anh','English world')); spot.appendChild(b);
        const chip=el('span','map-chip', `<b>🌍</b> ${tr('Tiếng Anh','English')}`); chip.style.setProperty('--hc', deepBg('#7b8fd6')); spot.appendChild(chip);
        if(NewTag.is('enworld')) spot.appendChild(el('span','newtag map-new', tr('🆕 Mới','🆕 New')));
        b.onclick=()=>{ sfx.boing(); animateOnce(spot, 'map-pop'); MapWorld.go('enworld', ()=>openGame('enworld')); };
      }
      else if(P.id==='corner'){
        if(!(Corner.has('color') || Corner.has('princess') || Corner.has('design'))) continue;
        const C=MAP.CORNER, b=el('button','map-hit'); b.dataset.id='corner'; b.setAttribute('aria-label', tr(C.vi, C.en)); spot.appendChild(b);
        const chip=el('span','map-chip', `<b>${C.ic}</b> ${tr(C.vi, C.en)}`); chip.style.setProperty('--hc', deepBg('#e07a8f')); spot.appendChild(chip);
        for(let i=0;i<3;i++){ const sm=el('span','map-smoke'); sm.style.animationDelay=(i*1.3)+'s'; spot.appendChild(sm); }
        b.onclick=()=>{ sfx.boing(); MapWorld.go('corner', ()=>{ currentDoor='corner'; renderHome(); }); };
      }
      scene.appendChild(spot);
    }
    if(typeof MapWorld==='object') MapWorld.kid(scene, Lay);   // bé đứng cạnh nơi ghé lần trước
    scroll.appendChild(scene);
    const s=this.fit(scroll, scene, Lay);
    if(scene.offsetWidth>scroll.clientWidth+2) scroll.scrollLeft=0;   // màn hẹp: bắt đầu từ bên trái (trường học / bảng Học tiếp)
    clearTimeout(this._rz); this._onrz && removeEventListener('resize', this._onrz);
    // xoay máy: đổi giữa bản đồ và một hàng thì vẽ lại, không thì chỉ co giãn
    this._onrz=()=>{ clearTimeout(this._rz); this._rz=setTimeout(()=>{ if(!scroll.isConnected) return; if(!!this.useRow(scroll)!==!!Lay.row || Lay.row) renderHome(); else this.fit(scroll, scene, Lay); }, 120); };   // dạng hàng: dựng lại cho khít khung mới
    addEventListener('resize', this._onrz);
    if(!scroll.getBoundingClientRect().width) this.whenShown(scroll);
    return s;
  },
  /* vẽ lúc màn chính đang ẩn (đóng trang bố mẹ, đổi bé…) thì đo ra 0 và bản đồ cao 1px – màn trắng trơn.
     Chờ khung hiện ra rồi đo lại (đổi bố cục nếu cần). */
  whenShown(scroll){
    const go=()=>{ if(!scroll.isConnected) return true; if(!scroll.getBoundingClientRect().width) return false; this._onrz(); return true; };
    if(window.ResizeObserver){ const ro=new ResizeObserver(()=>{ if(go()) ro.disconnect(); }); ro.observe(scroll); }
    else { const tick=()=>{ if(!go()) setTimeout(tick, 250); }; setTimeout(tick, 250); }
  },
  /* 📋 bảng tin: Học tiếp (bé chạm là gấu dẫn vào bài) + 🐢🐰🦁 bé tự chọn mức */
  board(spot){
    const nx=Path.plan(); if(!nx) return false;
    const G=GAMES[nx.game], card=el('div','map-board');
    const go=el('button','map-learn', `<span class="mbic">▶️</span><span class="mbt">${tr('Học tiếp','Keep learning')}</span><span class="mbwhy">${G.ic} ${tr(G.vi,G.en)}${nx.topic ? ' · '+Path.esc(nx.topic) : ''}</span>`);
    go.onclick=()=>{ if(Path.busy) return; sfx.boing(); go.classList.add('going'); Path.go(true); };
    const md=el('div','map-mode'), cm=Path.mode();
    [['easy','🐢','Dễ','Easy'],['mid','🐰','Vừa sức','Just right'],['hard','🦁','Thử thách','Challenge']].forEach(([id,ic,vi,en])=>{
      const m=el('button','lnm'+(id===cm?' on':''), ic); m.dataset.m=id; m.setAttribute('aria-label', tr(vi,en)); m.title=tr(vi,en);
      m.onclick=()=>{ if(Path.busy) return; sfx.tap(); Path.setMode(id); say(tr(vi,en)); renderHome(); }; md.appendChild(m); });
    card.append(go, md); spot.appendChild(card); return true;
  },
  /* cột mốc: 3 việc hôm nay trên 3 mũi tên, xong thì có ✅ */
  quest(spot){
    const picks=Quest.active().filter(id=>GAMES[id]); if(!picks.length) return false;
    const done=todayDone(), dn=picks.filter(id=>done.includes(id)).length;
    picks.slice(0,3).forEach((id,i)=>{ const G=GAMES[id], b=el('button','map-q map-q'+i+(done.includes(id)?' done':''), `<span>${G.ic}</span>${done.includes(id)?'<i>✅</i>':''}`);
      b.dataset.id=id; b.setAttribute('aria-label', tr(G.vi,G.en)); b.onclick=()=>{ sfx.boing(); openGame(id); }; spot.appendChild(b); });
    const chip=el('button','map-chip map-qchip', `<b>🎯</b> ${tr('Nhiệm vụ','Quests')} ${dn}/${picks.length}`); chip.style.setProperty('--hc', deepBg('#d9925b'));
    chip.onclick=()=>say([dn>=picks.length ? tr('Hôm nay bé làm xong nhiệm vụ rồi, giỏi quá!','You finished today\'s quests, well done!') : tr('Hôm nay bé làm ba nhiệm vụ này nhé!','Let\'s do these three quests today!')]);
    spot.appendChild(chip);
    if(Reward.on() && Quest.goldReady()){ const gb=el('button','qgold map-gold','🏆'); gb.setAttribute('aria-label', tr('Mở rương vàng','Open the golden chest')); gb.onclick=()=>{ sfx.boing(); Reward.showGold(); }; spot.appendChild(gb); }
    return true;
  }
};
