'use strict';
/* =========================================================
   📐 XƯỞNG GHÉP BÓNG (cửa Trò chơi, bản 132) – theo báo cáo "Mini game thịnh hành có ích cho bé", ưu tiên 1.
   Kéo các mảnh hình vào cho kín một bóng hình xám. Rèn xoay hình trong đầu (kỹ năng không gian), hình học, diện tích.
   - Màn 1–8: 2–3 mảnh, mảnh đã đúng chiều (mầm non chỉ cần kéo đúng chỗ).
   - Màn 9–20: 3–5 mảnh, mảnh nằm lệch chiều: chạm mảnh để xoay 90°.
   - Màn 21–40: 5–7 mảnh, có hình bình hành cần LẬT (nút ↔); xong màn hỏi bóng hình rộng bao nhiêu ô vuông.
   - Mỗi màn là một hình có tên (lều, cá, nhà, tên lửa, lâu đài…). Máy tự chia hình thành mảnh theo hạt cố định của số màn
     (chơi lại vẫn đúng màn đó); ghép kiểu nào kín bóng cũng được. Ghép xong hiện hình thật, đọc tên tiếng Việt + tiếng Anh.
   - Mảnh chỉ nằm lại khi vừa trong bóng và không đè mảnh khác; không vừa thì nhẹ nhàng trôi về khay. Chạm mảnh trên bóng để lấy ra.
   - Kỷ lục: số lần thao tác (đặt, xoay, lật) ít nhất. 💡 hiện chỗ của một mảnh; ↩️ làm lại. Bạn cáo 🦊 nhắc ngắn.
   Hình học: mỗi ô vuông chia 4 tam giác B (trên), Đ (phải), N (dưới), T (trái) – ghi là bit 1, 2, 4, 8 – nên có cả mảnh tam giác.
   ========================================================= */
const GB_N = 40;
// mảnh gốc: danh sách [x, y, các phần tư]; 15 = cả ô
const GB_PIECES = {
  sq:[[0,0,15]],                        // ô vuông
  tri:[[0,0,12]],                       // tam giác nhỏ (nửa ô, vuông góc ở dưới-trái)
  dom:[[0,0,15],[1,0,15]],              // chữ nhật 1×2
  big:[[0,0,12],[0,1,15],[1,1,12]],     // tam giác lớn
  par:[[0,0,6],[1,0,9]],                // hình bình hành (lật mới ra hình kia)
  roof:[[0,0,6],[1,0,12]],              // tam giác mái nhà (cân, đáy 2 ô)
  ell:[[0,0,15],[0,1,15],[1,1,15]],     // chữ L
  bar:[[0,0,15],[1,0,15],[2,0,15]]      // thanh 1×3
};
const GB_COLORS = ['#f4a28c','#f6c86e','#8fcfa0','#86b8e8','#c3a4e6','#f29bbf','#7fd0c8'];
const gbQrot = q => ((q<<1)|(q>>3))&15;                       // xoay phần tư theo chiều kim đồng hồ: B→Đ→N→T
const gbQflip = q => (q&5) | ((q&2)<<2) | ((q&8)>>2);          // lật ngang: Đ↔T
// mảnh sau khi xoay r lần và lật f, kéo về góc (0,0)
function gbShape(type, r, f){
  let cells=GB_PIECES[type].map(c=>c.slice());
  if(f) cells=cells.map(([x,y,q])=>[-x, y, gbQflip(q)]);
  for(let i=0;i<(r&3);i++) cells=cells.map(([x,y,q])=>[-y, x, gbQrot(q)]);
  const mx=Math.min(...cells.map(c=>c[0])), my=Math.min(...cells.map(c=>c[1]));
  return cells.map(([x,y,q])=>[x-mx, y-my, q]).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
}
const gbKey = cells => cells.map(c=>c.join(',')).join(';');
// tập phần tư: khoá "x,y" → bit
function gbAdd(map, cells, ox, oy){ for(const [x,y,q] of cells){ const k=(x+ox)+','+(y+oy); map.set(k, (map.get(k)||0)|q); } }
function gbFits(target, used, cells, ox, oy){
  for(const [x,y,q] of cells){ const k=(x+ox)+','+(y+oy), t=target.get(k)||0, u=used.get(k)||0; if((t&q)!==q || (u&q)) return false; }
  return true;
}
// phần tư có cạnh chung với phần tư khác (trong ô: kề nhau; giữa hai ô: Đ–T, N–B)
// Thư viện bóng hình có tên (vẽ bằng ký tự: # cả ô, a ◣, b ◤, c ◥, d ◢, . trống). Ghép xong bé nghe tên hình bằng tiếng Việt và tiếng Anh.
const GB_Q = {'#':15, a:12, b:9, c:3, d:6};
const GB_PICS = {
  home:{e:'🏠', vi:'Ngôi nhà', en:'House', rows:['da','##']},
  tent:{e:'⛺', vi:'Cái lều', en:'Tent', rows:['.da.','d##a']},
  fish:{e:'🐟', vi:'Con cá', en:'Fish', rows:['dad','cbc']},
  icecream:{e:'🍦', vi:'Cây kem', en:'Ice cream', rows:['da','##','cb']},
  pencil:{e:'✏️', vi:'Bút chì', en:'Pencil', rows:['da','##','##']},
  pine:{e:'🌲', vi:'Cây thông', en:'Pine tree', rows:['da','da','##']},
  boat:{e:'⛵', vi:'Con thuyền', en:'Boat', rows:['#a','cb']},
  key:{e:'🔑', vi:'Chìa khóa', en:'Key', rows:['##..','####','##.#']},
  bridge:{e:'🌉', vi:'Cây cầu', en:'Bridge', rows:['####','#..#','#..#']},
  mushroom:{e:'🍄', vi:'Cây nấm', en:'Mushroom', rows:['d##a','.##.']},
  bigfish:{e:'🐠', vi:'Cá vàng', en:'Goldfish', rows:['d#ad','c#bc']},
  house:{e:'🏡', vi:'Ngôi nhà lớn', en:'Big house', rows:['.da.','d##a','.##.','.##.']},
  gem:{e:'💎', vi:'Viên kim cương', en:'Diamond', rows:['d##a','c##b','.cb.']},
  cat:{e:'🐱', vi:'Con mèo', en:'Cat', rows:['a.d','###','c#b']},
  car:{e:'🚗', vi:'Ô tô', en:'Car', rows:['.d#a.','#####','.#.#.']},
  rocket:{e:'🚀', vi:'Tên lửa', en:'Rocket', rows:['.da.','.##.','.##.','d##a']},
  tree:{e:'🎄', vi:'Cây thông lớn', en:'Big pine tree', rows:['.da.','d##a','d##a','.##.']},
  heart:{e:'❤️', vi:'Trái tim', en:'Heart', rows:['dada','####','c##b','.cb.']},
  mountain:{e:'⛰️', vi:'Ngọn núi', en:'Mountain', rows:['..da..','.d##a.','d####a']},
  ship:{e:'🚢', vi:'Con tàu', en:'Ship', rows:['.#a.','.##a','c##b']},
  cup:{e:'🏆', vi:'Chiếc cúp', en:'Trophy', rows:['####','####','c##b','.##.']},
  sailboat:{e:'🛶', vi:'Thuyền buồm', en:'Sailboat', rows:['..#a','.d#a','####','c##b']},
  castle:{e:'🏰', vi:'Lâu đài', en:'Castle', rows:['#.#.#','#####','#####','##.##']}
};
// 40 màn: [hình, số mảnh ít nhất, nhiều nhất]. Màn 1–8 mầm non (mảnh đúng chiều), 9–20 có xoay, 21–40 có lật (luôn có hình bình hành).
const GB_LEVELS = [
  ['home',2,2],['fish',3,3],['icecream',3,3],['pencil',3,3],['boat',3,3],['pine',3,3],['bridge',3,3],['key',3,3],
  ['fish',3,4],['tent',4,4],['icecream',3,4],['mushroom',4,4],['bigfish',4,4],['pencil',4,4],['house',4,5],['boat',4,4],
  ['gem',5,5],['cat',5,6],['car',5,6],['bigfish',5,5],
  ['mushroom',5,6],['house',5,6],['gem',5,6],['ship',6,6],['cat',6,6],['rocket',6,6],['tree',6,6],['car',6,7],
  ['heart',6,7],['tent',5,6],['mountain',6,7],['cup',6,7],['ship',7,7],['rocket',7,7],['tree',7,8],['heart',7,8],
  ['cup',7,8],['sailboat',7,8],['castle',6,8],['mountain',7,8]];
const gbTier = n => n<=8 ? {types:['roof','dom','sq','tri','ell','bar','big'], rot:false, flip:false}
  : n<=20 ? {types:['roof','dom','sq','tri','ell','bar','big'], rot:true, flip:false}
  : {types:['par','roof','tri','big','dom','sq','ell','bar'], rot:true, flip:true};
// mọi chiều khác nhau của một mảnh (đã xoay/lật)
const gbOrients = (type, flip) => { const seen=new Set(), out=[]; for(let f=0; f<(flip?2:1); f++) for(let r=0;r<4;r++){ const c=gbShape(type,r,f), k=gbKey(c); if(!seen.has(k)){ seen.add(k); out.push({r,f,c}); } } return out; };
// số phép xoay/lật ít nhất để đưa mảnh từ (r0,f0) về đúng hình (r1,f1)
function gbSteps(type, r0, f0, r1, f1){
  const want=gbKey(gbShape(type, r1, f1)); let best=9;
  for(let f=0; f<2; f++) for(let k=0;k<4;k++) if(gbKey(gbShape(type, r0+k, f0^f))===want) best=Math.min(best, k+f);
  return best;
}
/* KG1 (bản 343): lời không gian cụ thể khi mảnh chưa vừa. So với mảnh cùng loại gần chỗ thả nhất (≤ 2 ô) trong lời giải mà chỗ đó còn trống; không chắc thì trả null. */
function gbWhy(lv, used, type, r, f, ox, oy){
  const T=new Map(lv.target), near=lv.parts.filter(s=>s.type===type && gbFits(T, used, gbShape(s.type,s.r,s.f), s.x, s.y)).map(s=>({s, d:Math.abs(s.x-ox)+Math.abs(s.y-oy)})).filter(o=>o.d<=2).sort((a,b)=>a.d-b.d)[0]; if(!near) return null;
  const s=near.s, want=gbKey(gbShape(type,s.r,s.f)); let best=null; for(let g=0; g<2; g++) for(let k=0; k<4; k++) if(gbKey(gbShape(type, r+k, f^g))===want && (!best || k+g<best.k+best.g)) best={k, g}; if(!best) return null;
  if(best.g) return lv.flip ? ['Mảnh này cần lật lại, như lật trang sách.','This piece needs flipping, like turning a page.'] : null;
  if(best.k) return lv.rot ? [['','Mảnh này cần quay một góc vuông.','Mảnh này cần quay nửa vòng.','Mảnh này cần quay ba góc vuông.'][best.k], ['','Turn this piece one square corner.','Turn this piece half way round.','Turn this piece three square corners.'][best.k]] : null;
  const dx=s.x-ox, dy=s.y-oy, n=['','một','hai'], P=[], E=[]; if(dx){ P.push(`sang ${dx>0?'phải':'trái'} ${n[Math.abs(dx)]} ô`); E.push(`${dx>0?'right':'left'} ${Math.abs(dx)}`); } if(dy){ P.push(`${dy>0?'xuống dưới':'lên trên'} ${n[Math.abs(dy)]} ô`); E.push(`${dy>0?'down':'up'} ${Math.abs(dy)}`); }
  return P.length ? ['Đúng chiều rồi, dịch '+P.join(', ')+' nhé.', 'Right way round! Move it '+E.join(', ')+'.'] : null; }
// chia bóng hình thành mảnh (tìm sâu có xáo trộn theo hạt): đủ kín, số mảnh trong [kmin, kmax]
function gbSplit(T, types, flip, kmin, kmax, R, needPar){
  const used=new Map(), out=[], keys=[...T.keys()].map(k=>k.split(',').map(Number)).sort((a,b)=>a[1]-b[1]||a[0]-b[0]); let nodes=0;
  const OR={}; for(const t of types) OR[t]=gbOrients(t, flip);
  const firstFree=()=>{ for(const [x,y] of keys){ const rem=T.get(x+','+y)&~(used.get(x+','+y)||0); if(rem) for(const b of [1,8,2,4]) if(rem&b) return [x,y,b]; } return null; };
  const rec=()=>{
    if(++nodes>6000) return false;
    const f=firstFree(); if(!f) return out.length>=kmin && (!needPar || out.some(p=>p.type==='par'));
    if(out.length>=kmax) return false;
    const [fx,fy,fb]=f, cand=[];
    for(const t of types) for(const o of OR[t]) for(const [cx,cy,cq] of o.c) if(cq&fb){ const ox=fx-cx, oy=fy-cy; if(gbFits(T, used, o.c, ox, oy)) cand.push({type:t, r:o.r, f:o.f, c:o.c, x:ox, y:oy}); }
    for(let i=cand.length-1;i>0;i--){ const j=Math.floor(R()*(i+1)); [cand[i],cand[j]]=[cand[j],cand[i]]; }
    for(const p of cand){ gbAdd(used, p.c, p.x, p.y); out.push(p); if(rec()) return true; out.pop(); for(const [x,y,q] of p.c){ const k=(x+p.x)+','+(y+p.y); used.set(k, used.get(k)&~q); } }
    return false; };
  return rec() ? out.map(({type,r,f,x,y})=>({type,r,f,x,y})) : null;
}
function gbGen(n){
  n=Math.max(1, Math.min(GB_N, n|0)); const [pic,kmin,kmax]=GB_LEVELS[n-1], P=GB_PICS[pic], sp=gbTier(n), target=new Map();
  P.rows.forEach((row,y)=>[...row].forEach((ch,x)=>{ if(GB_Q[ch]) target.set(x+','+y, GB_Q[ch]); }));
  let parts=null; for(let s=0; s<40 && !parts; s++) parts=gbSplit(target, sp.types, sp.flip, kmin, kmax, ppRng(n*7919+s*104729+3), sp.flip);
  if(!parts) return null;
  const R=ppRng(n*31337+11), ri=k=>Math.floor(R()*k);
  // khay: màn đầu mảnh nằm đúng chiều; từ màn 9 mảnh lệch đi (mỗi mảnh cần ít nhất một lần xoay hoặc lật, nếu mảnh đó có chiều khác)
  const tray=parts.map((p,k)=>{ if(!sp.rot) return {k, type:p.type, r:p.r, f:p.f};
    const os=gbOrients(p.type, sp.flip).filter(o=>gbKey(o.c)!==gbKey(gbShape(p.type,p.r,p.f)));
    if(!os.length) return {k, type:p.type, r:p.r, f:p.f}; const o=os[ri(os.length)]; return {k, type:p.type, r:o.r, f:o.f}; });
  // khay xếp xáo (bé phải tìm mảnh)
  const order=parts.map((_,i)=>i); for(let i=order.length-1;i>0;i--){ const j=ri(i+1); [order[i],order[j]]=[order[j],order[i]]; }
  const par=parts.reduce((s,p,i)=>s+1+gbSteps(p.type, tray[i].r, tray[i].f, p.r, p.f), 0);
  let q=0; for(const v of target.values()) q+=(v&1)+((v>>1)&1)+((v>>2)&1)+((v>>3)&1);
  return {n, pic, e:P.e, vi:P.vi, en:P.en, W:Math.max(...P.rows.map(r=>r.length)), H:P.rows.length, target:[...target], parts, tray:order.map(i=>tray[i]), par, area:q/4, rot:sp.rot, flip:sp.flip};
}
// vẽ các phần tư thành đa giác SVG (đơn vị: 1 ô = 100)
function gbPolys(cells, fill, cls){
  const P=[]; for(const [x,y,q] of cells){ const X=x*100, Y=y*100, c=`${X+50},${Y+50}`;
    if(q&1) P.push(`${X},${Y} ${X+100},${Y} ${c}`); if(q&2) P.push(`${X+100},${Y} ${X+100},${Y+100} ${c}`);
    if(q&4) P.push(`${X+100},${Y+100} ${X},${Y+100} ${c}`); if(q&8) P.push(`${X},${Y+100} ${X},${Y} ${c}`); }
  return P.map(p=>`<polygon class="${cls}" points="${p}" fill="${fill}" stroke="${fill}"/>`).join('');   // nét cùng màu: các phần tư liền thành một khối
}
function gbSvg(cells, fill, cls='gb-q', W=0, H=0){
  const w=W || Math.max(...cells.map(c=>c[0]))+1, h=H || Math.max(...cells.map(c=>c[1]))+1;
  return `<svg viewBox="0 0 ${w*100} ${h*100}" width="${w}" height="${h}" aria-hidden="true">${gbPolys(cells, fill, cls)}</svg>`;
}
const gbData = () => { const d=store.get('shadowMap', null); return d && typeof d==='object' && d.best && typeof d.best==='object' ? d : {best:{}}; };
function startShadow(stage){
  let lv=null, pieces=[], used=new Map(), moves=0, busy=true, dead=false, ov=null, autoT=0, first=true, c=60, ts=40, drag=null;
  stage.innerHTML='';
  const root=el('div','gb'), top=el('div','gb-top'), mapB=el('button','gb-btn','🗺️'), title=el('div','gb-title'), info=el('div','gb-info'), hintB=el('button','gb-btn','💡'), resetB=el('button','gb-btn','↩️');
  mapB.setAttribute('aria-label', tr('Bản đồ các màn','Level map')); hintB.setAttribute('aria-label', tr('Gợi ý','Hint')); resetB.setAttribute('aria-label', tr('Làm lại màn này','Restart this level'));
  const pal=el('div','gb-pal','<span class="gb-buddy">🦊</span>'), bubble=el('div','gb-bubble'), main=el('div','gb-main'), boardW=el('div','gb-boardw'), board=el('div','gb-board'), tray=el('div','gb-tray');
  pal.appendChild(bubble); top.append(mapB, title, info, hintB, resetB); boardW.appendChild(board); main.append(boardW, tray); root.append(top, pal, main); stage.appendChild(root);
  const buddy=(vi,en,speak=true)=>{ bubble.textContent=tr(vi,en); animateOnce(bubble,'mg-pop'); if(speak && !Grown.on()) say(tr(vi,en)); };
  const target=()=>new Map(lv.target);
  const showInfo=()=>{ if(!lv) return; const pb=recordsOn() ? +gbData().best[lv.n]||0 : 0;
    title.innerHTML=`<b>${tr('Màn','Level')} ${lv.n}</b><span class="gb-goal" title="${tr(lv.vi, lv.en)}">${lv.e}</span>`;
    info.innerHTML=`<span>✋ ${moves}</span><span>🎯 ${lv.par}</span>`+(pb ? `<span class="gb-pb">🏅 ${pb}</span>` : '');
    info.setAttribute('aria-label', tr(`Đã làm ${moves} lần, ít nhất ${lv.par} lần`, `${moves} moves, fewest is ${lv.par}`)); };
  function fit(){
    if(!lv) return; const r=stage.getBoundingClientRect(), land=r.width>r.height*1.15; root.classList.toggle('land', land); root.classList.toggle('short', land && r.height<460);
    const H=r.height-top.offsetHeight-(pal.offsetParent ? pal.offsetHeight : 0)-28, W=r.width-20;
    // sân chiếm ~62% bề ngang (máy ngang) hoặc ~58% bề cao (máy dọc); khay phần còn lại
    const bw = land ? W*.6 : W, bh = land ? H : H*.58;
    c=Math.max(36, Math.floor(Math.min(bw/(lv.W+.6), bh/(lv.H+.6), 130)));
    root.style.setProperty('--c', c+'px'); board.style.width=(lv.W*c)+'px'; board.style.height=(lv.H*c)+'px';
    const sv=board.querySelector('.gb-sil svg'); if(sv){ sv.style.width=(lv.W*c)+'px'; sv.style.height=(lv.H*c)+'px'; }
    // mảnh trong khay: co lại để cả bộ vừa khay (không phải cuộn)
    // (mô phỏng xếp hàng như flex-wrap; mỗi mảnh có lề 6px, khoảng cách 14×10, chừa chỗ nút ↔)
    const tr0=tray.getBoundingClientRect(), TW=tr0.width-20, TH=tr0.height-20, extra=lv.flip ? 48 : 0;
    const boxes=pieces.map(p=>{ const sh=gbShape(p.type,p.r,p.f); return [Math.max(...sh.map(c=>c[0]))+1, Math.max(...sh.map(c=>c[1]))+1]; });
    const fits=s=>{ let x=0, rowH=0, y=0; for(const [w,h] of boxes){ const bw=w*s+12+extra, bh=Math.max(h*s, extra ? 44 : 0)+12; if(bw>TW) return false; if(x && x+bw>TW){ y+=rowH+10; x=0; rowH=0; } x+=bw+14; rowH=Math.max(rowH,bh); } return y+rowH<=TH; };
    ts=Math.min(c*.62, 72); while(ts>18 && !fits(ts)) ts-=2;
    pieces.forEach(drawPiece);
  }
  function drawBoard(){
    board.innerHTML=''; const cells=[...target()].map(([k,v])=>{ const [x,y]=k.split(',').map(Number); return [x,y,v]; });
    const sil=el('div','gb-sil', gbSvg(cells, '#9aa7b8', 'gb-sq', lv.W, lv.H)); board.appendChild(sil);
  }
  function drawPiece(p){
    const cells=gbShape(p.type, p.r, p.f), w=Math.max(...cells.map(c=>c[0]))+1, h=Math.max(...cells.map(c=>c[1]))+1;
    p.cells=cells; p.w=w; p.h=h;
    if(!p.elm){ p.elm=el('div','gb-piece'); p.elm.dataset.i=p.i; attach(p); }
    p.elm.innerHTML=gbSvg(cells, GB_COLORS[p.i % GB_COLORS.length]) + (lv.flip && !p.on ? '<button class="gb-flip" aria-label="Lật">↔</button>' : '');
    const fb=p.elm.querySelector('.gb-flip'); if(fb) fb.onclick=e=>{ e.stopPropagation(); flip(p); };
    const s = p.on ? c : ts;
    const svg=p.elm.querySelector('svg'); svg.style.width=(w*s)+'px'; svg.style.height=(h*s)+'px';
    if(p.on){ p.elm.classList.add('on'); p.elm.style.left=(p.x*c)+'px'; p.elm.style.top=(p.y*c)+'px'; if(p.elm.parentNode!==board) board.appendChild(p.elm); }
    else { p.elm.classList.remove('on'); p.elm.style.left=''; p.elm.style.top=''; if(p.elm.parentNode!==tray){ tray.appendChild(p.elm); } }
  }
  function sortTray(){ pieces.filter(p=>!p.on).sort((a,b)=>a.i-b.i).forEach(p=>tray.appendChild(p.elm)); }
  function rotate(p){ if(!lv.rot){ animateOnce(p.elm,'gb-wiggle'); return; } p.r=(p.r+1)&3; moves++; sfx.tap && sfx.tap(); drawPiece(p); animateOnce(p.elm,'gb-spin'); showInfo(); }
  function flip(p){ if(busy || p.on) return; p.f^=1; moves++; sfx.tap && sfx.tap(); drawPiece(p); animateOnce(p.elm,'gb-flipa'); showInfo(); }
  function unplace(p){ if(!p.on) return; p.on=false; used=new Map(); pieces.filter(q=>q.on).forEach(q=>gbAdd(used, q.cells, q.x, q.y)); drawPiece(p); sortTray(); sfx.pop && sfx.pop(); }
  // thả mảnh ở toạ độ ô (ox, oy): vừa thì nằm lại, không thì về khay
  function place(p, ox, oy){
    const T=target();
    if(gbFits(T, used, p.cells, ox, oy)){ p.on=true; p.x=ox; p.y=oy; gbAdd(used, p.cells, ox, oy); moves++; drawPiece(p); sfx.good && sfx.good(); animateOnce(p.elm,'gb-snap'); showInfo(); check(); return true; }
    sfx.boing && sfx.boing(); return false;
  }
  function check(){
    for(const [k,v] of lv.target) if(((used.get(k)||0)&v)!==v) return;
    win();
  }
  // kéo – thả (chuột, ngón tay); chạm nhẹ: mảnh trong khay thì xoay, mảnh trên bóng thì lấy ra
  function attach(p){
    // Theo dõi ngón tay trên cả cửa sổ (không gắn vào mảnh): khi kéo mảnh đang nằm trên bóng, mảnh được chuyển về khay
    // giữa lúc kéo – iPhone/iPad Safari khi đó mất "nhấc tay" trên mảnh, hình kéo bị treo lại trên màn hình (lỗi bản 132).
    p.elm.addEventListener('pointerdown', e=>{
      if(busy || ov || e.target.closest('.gb-flip')) return; e.preventDefault();
      dropDrag();   // còn hình kéo cũ sót lại thì dọn trước
      const r=p.elm.querySelector('svg').getBoundingClientRect(), s = p.on ? c : ts;
      const D=drag={p, id:e.pointerId, sx:e.clientX, sy:e.clientY, dx:(e.clientX-r.left)/s, dy:(e.clientY-r.top)/s, moved:false, ghost:null};
      const mv=ev=>{ if(drag!==D || ev.pointerId!==D.id) return; ev.preventDefault(); const d=Math.hypot(ev.clientX-D.sx, ev.clientY-D.sy);
        if(!D.moved && d<10) return;
        if(!D.moved){ D.moved=true; Hand.clear(); if(p.on) unplace(p); const g=el('div','gb-ghost', gbSvg(p.cells, GB_COLORS[p.i % GB_COLORS.length])); const svg=g.querySelector('svg'); svg.style.width=(p.w*c)+'px'; svg.style.height=(p.h*c)+'px'; root.appendChild(g); D.ghost=g; p.elm.classList.add('lift'); }
        const rr=root.getBoundingClientRect(); D.ghost.style.left=(ev.clientX-rr.left-D.dx*c)+'px'; D.ghost.style.top=(ev.clientY-rr.top-D.dy*c)+'px'; };
      const up=ev=>{ if(drag!==D || ev.pointerId!==D.id) return; dropDrag();
        if(dead) return;
        if(!D.moved){ if(p.on) unplace(p); else rotate(p); return; }
        const br=board.getBoundingClientRect(), ox=Math.round((ev.clientX-br.left)/c - D.dx), oy=Math.round((ev.clientY-br.top)/c - D.dy);
        if(!place(p, ox, oy)){ animateOnce(p.elm,'gb-wiggle'); const why=gbWhy(lv, used, p.type, p.r, p.f, ox, oy);
          if(why) buddy(why[0], why[1]);
          else if(!gbFits(target(), new Map(), p.cells, ox, oy) && ox>=-1 && oy>=-1 && ox<=lv.W && oy<=lv.H) buddy(lv.rot ? 'Mảnh chưa vừa chỗ đó. Bé thử xoay mảnh hoặc đặt chỗ khác nhé!' : 'Mảnh chưa vừa chỗ đó. Bé thử chỗ khác nhé!', lv.rot ? 'It does not fit there. Try turning it or another spot!' : 'It does not fit there. Try another spot!', false); } };
      const cancel=ev=>{ if(drag===D && ev.pointerId===D.id) dropDrag(); };
      D.off=()=>{ window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', cancel); };
      window.addEventListener('pointermove', mv, {passive:false}); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', cancel);
    });
  }
  // kết thúc lượt kéo: gỡ theo dõi, xoá hình kéo, mảnh hết mờ
  function dropDrag(){ const D=drag; if(!D) return; drag=null; if(D.off) D.off(); if(D.ghost) D.ghost.remove(); D.p.elm.classList.remove('lift'); root.querySelectorAll('.gb-ghost').forEach(g=>g.remove()); }
  function play(n){
    n=Math.max(1, Math.min(GB_N, n|0)); closeOv(); Hand.clear(); dropDrag();
    lv=gbGen(n) || gbGen(1); try{ Measure.lv('shadow', n); }catch(e){} moves=0; used=new Map(); busy=false;
    tray.innerHTML=''; pieces=lv.tray.map((t,i)=>({i, k:t.k, type:t.type, r:t.r, f:t.f, on:false, elm:null}));
    drawBoard(); fit(); pieces.forEach(drawPiece); showInfo();
    if(first){ first=false; buddy(lv.rot ? `Ghép ${lv.vi.toLowerCase()}: kéo mảnh vào cho kín bóng xám, chạm mảnh để xoay.` : `Ghép ${lv.vi.toLowerCase()}: bé kéo các mảnh vào cho kín bóng xám nhé!`, lv.rot ? `Make the ${lv.en.toLowerCase()}: drag pieces into the grey shape, tap to turn.` : `Make the ${lv.en.toLowerCase()}: drag the pieces into the grey shape!`); }
    else buddy(lv.flip && n===21 ? 'Màn này có mảnh cần lật: bấm nút ↔ dưới mảnh.' : lv.rot && n===9 ? 'Từ màn này mảnh nằm lệch: chạm mảnh để xoay nhé!' : `Mình ghép ${lv.vi.toLowerCase()} nhé!`, lv.flip && n===21 ? 'Some pieces need flipping: tap ↔.' : lv.rot && n===9 ? 'Pieces are turned now: tap to rotate!' : `Let's make: ${lv.en}!`, n===9 || n===21);
  }
  function win(){
    busy=true; try{ Measure.win('shadow', lv.n); }catch(e){} const n=lv.n, s=ppStars(moves, lv.par), D=gbData(), old=+D.best[n]||0; let rec=false;
    if(!old || moves<old){ D.best[n]=moves; store.set('shadowMap', D); rec=true; }
    if(!old) addStar();
    track(true, null); sfx.win && sfx.win(); board.classList.add('done'); burstAt(board, 14, ['✨','⭐','🧩']);
    // hiện hình thật và đọc tên (tiếng Việt + tiếng Anh)
    const tag=el('div','gb-name', `<span class="gb-ne">${lv.e}</span><span class="gb-nt">${biName(lv.vi, lv.en)}</span>`); boardW.appendChild(tag); animateOnce(tag,'mg-pop'); say(biSay(lv.vi, lv.en));
    later(()=>{ tag.remove(); if(dead || !lv || lv.n!==n) return; board.classList.remove('done'); n>20 ? askArea(s, old, rec) : donePanel(s, old, rec); }, 2200);
  }
  const fmtA = a => String(a).replace('.', ',');
  // lớp lớn: bóng hình rộng bao nhiêu ô vuông? (mỗi tam giác nhỏ = nửa ô)
  function askArea(s, old, rec){
    closeOv(); ov=el('div','gb-ov'); const card=el('div','gb-card'), row=el('div','gb-btns'), a=lv.area;
    card.append(el('div','gb-line', tr('Bóng hình rộng bao nhiêu ô vuông?','How many squares is the shape?')), el('div','gb-line2', tr('Mỗi tam giác nhỏ là nửa ô.','Each small triangle is half a square.')), row);
    const opts=shuffle([a, a+1, a>1.5 ? a-.5 : a+1.5].filter((v,i,arr)=>arr.indexOf(v)===i));
    let miss=0;
    opts.forEach(v=>{ const b=el('button','btn gb-area', fmtA(v)); b.dataset.v=v; b.onclick=()=>{
      if(v===a){ sfx.good && sfx.good(); b.classList.add('right'); later(()=>donePanel(s, old, rec), 700); return; }
      miss++; sfx.boing && sfx.boing(); animateOnce(b,'gb-wiggle'); say(tr('Bé đếm ô đầy trước, rồi cộng các nửa ô nhé.','Count the full squares, then add the halves.'));
      if(miss>=2){ const ok=[...row.children].find(x=>+x.dataset.v===a); ok.classList.add('fe-hint'); Hand.tap(ok, {ms:2000}); } }; row.appendChild(b); });
    ov.appendChild(card); root.appendChild(ov); say(tr('Bóng hình rộng bao nhiêu ô vuông?','How many squares is the shape?'));
  }
  const closeOv=()=>{ clearTimeout(autoT); if(ov){ ov.remove(); ov=null; } };
  function donePanel(s, old, rec){
    closeOv(); ov=el('div','gb-ov'); const card=el('div','gb-card'), row=el('div','gb-stars'), btns=el('div','gb-btns');
    for(let i=0;i<3;i++) row.appendChild(el('span','gb-star'+(i<s?' on':''),'⭐'));
    if(!recordsOn()){ rec=false; old=0; }
    const l1=tr(`Bé làm ${moves} lần.`, `You used ${moves} moves.`);
    const l2 = s===3 ? tr('Ít lần nhất luôn!','The fewest moves!') : rec && old ? tr(`Kỷ lục mới của bé! Lần trước là ${old} lần.`, `Your new best! Last time: ${old}.`) : old ? tr(`Kỷ lục của bé là ${old} lần.`, `Your best is ${old}.`) : tr(`Ít nhất là ${lv.par} lần. Bé thử lại được đấy!`, `The fewest is ${lv.par}. You can try again!`);
    card.append(row, el('div','gb-line', '✋ '+l1), el('div','gb-line2'+(rec && old ? ' rec' : ''), (rec && old ? '🏅 ' : '')+l2), btns);
    const add=(t,cls,fn)=>{ const b=el('button','btn '+cls, t); b.onclick=()=>{ sfx.tap && sfx.tap(); stopSpeech(); fn(); }; btns.appendChild(b); return b; };
    const n=lv.n;
    if(n<GB_N) add(tr('▶️ Màn tiếp','▶️ Next level'), 'gb-next', ()=>play(n+1));
    add(tr('🔁 Chơi lại','🔁 Play again'), 'gb-again', ()=>play(n));
    add(tr('🗺️ Bản đồ','🗺️ Map'), 'gb-tomap', openMap);
    ov.appendChild(card); root.appendChild(ov); say([praise(), l1, l2]);
    if(n<GB_N){ const bar=el('div','pp-auto'); card.appendChild(bar); autoT=setTimeout(()=>{ if(!dead && ov) play(n+1); }, Mini.AUTO_NEXT || 2500);
      ov.addEventListener('pointerdown', ()=>{ clearTimeout(autoT); bar.remove(); }, {once:true}); }
  }
  function openMap(){
    closeOv(); stopSpeech(); Hand.clear(); const D=gbData(); ov=el('div','gb-ov gb-map');
    const head=el('div','gb-ovh'), x=el('button','gb-x','✖'), nodes=el('div','gb-nodes'), st=gbStart();
    x.setAttribute('aria-label', tr('Đóng','Close')); x.onclick=()=>{ sfx.tap && sfx.tap(); closeOv(); };
    head.append(el('span','gb-ovt', `🗺️ ${tr('Xưởng ghép bóng','Shape workshop')} · 🧩 ${Object.keys(D.best).length}/${GB_N}`), x);
    let nx=st; while(D.best[nx]) nx++;
    for(let n=1;n<=GB_N;n++){ const pb=+D.best[n]||0;
      const tag = n===1 ? '🐣' : n===9 ? '🔄' : n===21 ? '↔' : '';
      const b=el('button','gb-node'+(pb?' done':n===nx?' next':''), `<b>${n}</b><small>${pb ? '🧩' : tag || '▶️'}</small>`+(pb && recordsOn() ? `<em>✋ ${pb}</em>` : ''));
      b.dataset.n=n; b.setAttribute('aria-label', tr(`Màn ${n}`, `Level ${n}`));
      b.onclick=()=>{ sfx.boing && sfx.boing(); play(n); };
      nodes.appendChild(b); }
    ov.append(head, nodes); root.appendChild(ov); Mini.levels(nodes, [8,20]);
  }
  // màn bắt đầu theo lớp: mầm non màn 1, lớp 1–3 màn 9, lớp 4 trở lên màn 21 (màn trước vẫn mở để chơi)
  function gbStart(){ const g=levelNum(); return g<=0 ? 1 : g<=3 ? 9 : 21; }
  mapB.onclick=()=>{ sfx.tap && sfx.tap(); openMap(); };
  hintB.onclick=()=>{ if(busy || !lv) return; try{ Measure.hint(); }catch(e){} sfx.tap && sfx.tap(); Hand.clear(); board.querySelectorAll('.gb-hint').forEach(e=>e.remove());
    // một mảnh của lời giải chưa có ai nằm đúng chỗ: hiện bóng mờ ở chỗ đó, chỉ vào mảnh cùng loại trong khay
    const free=pieces.filter(p=>!p.on);
    for(const s of lv.parts){ const cells=gbShape(s.type, s.r, s.f); if(!gbFits(target(), used, cells, s.x, s.y)) continue;
      const want=gbKey(cells), p=free.find(q=>q.type===s.type && gbKey(gbShape(q.type,q.r,q.f))===want) || (lv.rot && free.find(q=>q.type===s.type)); if(!p) continue;
      const h=el('div','gb-hint', gbSvg(cells, '#ffd76a')); const svg=h.querySelector('svg'); const w=Math.max(...cells.map(c=>c[0]))+1, hh=Math.max(...cells.map(c=>c[1]))+1;
      svg.style.width=(w*c)+'px'; svg.style.height=(hh*c)+'px'; h.style.left=(s.x*c)+'px'; h.style.top=(s.y*c)+'px'; board.appendChild(h); setTimeout(()=>h.remove(), 3000);
      Hand.tap(p.elm, {ms:2400});
      const need=gbSteps(s.type, p.r, p.f, s.r, s.f);
      buddy(need ? 'Mảnh này đặt vào chỗ sáng. Bé xoay cho đúng chiều trước nhé!' : 'Mảnh này đặt vào chỗ sáng đấy!', need ? 'This piece goes in the glowing spot. Turn it first!' : 'This piece goes in the glowing spot!');
      return; }
    buddy('Bé lấy bớt một mảnh ra rồi thử lại nhé!', 'Take a piece out and try again!'); };
  resetB.onclick=()=>{ if(busy || !lv) return; sfx.tap && sfx.tap(); play(lv.n); };
  let rt=0; const onResize=()=>{ clearTimeout(rt); rt=setTimeout(()=>{ if(!dead && root.isConnected) fit(); }, 120); };
  window.addEventListener('resize', onResize);
  // mở màn đầu tiên chưa qua, tính từ màn hợp lớp
  const D0=gbData(); let start=gbStart(); while(start<GB_N && D0.best[start]) start++;
  play(start);
  stage.__gb={lv:()=>lv, moves:()=>moves, pieces:()=>pieces.map(p=>({type:p.type, r:p.r, f:p.f, on:p.on})), play, openMap, ov:()=>!!ov, place:(i,x,y)=>place(pieces[i], x, y),
    // giải: đưa từng mảnh về đúng chiều của lời giải rồi đặt
    solve(){ if(!lv || busy) return; lv.parts.forEach((s,j)=>{ if(busy) return; const p=pieces.find(q=>q.k===j && !q.on); if(!p) return;
      let g=0; while(gbKey(gbShape(p.type,p.r,p.f))!==gbKey(gbShape(s.type,s.r,s.f)) && g++<8){ if(g===4 && lv.flip) flip(p); else rotate(p); }
      place(p, s.x, s.y); }); }};
  stage.__auto=()=>{ if(ov){ const a=ov.querySelector('.gb-area'); if(a){ const ok=[...ov.querySelectorAll('.gb-area')].find(b=>+b.dataset.v===lv.area); ok && ok.click(); return; }
      const b=ov.querySelector('.gb-next') || ov.querySelector('.gb-again'); b && b.click(); return; }
    stage.__gb.solve(); };
  return ()=>{ dead=true; dropDrag(); closeOv(); clearTimeout(rt); window.removeEventListener('resize', onResize); };
}
GAMES.shadow = {ic:'📐', vi:'Xưởng ghép bóng', en:'Shape workshop', bg:'#c9a7d9', mascot:false, start:startShadow};
