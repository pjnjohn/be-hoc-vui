'use strict';
/* =========================================================
   CÁC KIỂU CÂU MỚI (dùng trong lượt chơi của quiz())
   Một "bài" là dữ liệu thuần: {fmt, key, ask, topic?, ...dữ liệu riêng}
   FORMATS[fmt](box, task, api) vẽ bài vào box, báo kết quả bằng api.solve() / api.miss().
   Mỗi bộ vẽ gán box.__auto = async()=>{...}: tự làm đúng bài (chỉ dùng cho test).
   ========================================================= */
const FORMATS = {};
const isTask = t => !!(t && typeof t === 'object' && typeof t.fmt === 'string' && FORMATS[t.fmt]);
/* kiểm bài: null nếu hợp lệ, ngược lại là lỗi */
function validTask(t){
  if(!t || typeof t !== 'object') return 'không phải bài';
  if(!FORMATS[t.fmt]) return 'kiểu lạ: ' + t.fmt;
  if(t.key == null || t.key === '') return 'thiếu key';
  if(!t.ask || (Array.isArray(t.ask) && !t.ask.length)) return 'thiếu lời đọc';
  return FORMATS[t.fmt].valid ? FORMATS[t.fmt].valid(t) : null;
}
const fwait = ms => new Promise(r => setTimeout(r, ms));
const fplain = h => String(h).replace(/<[^>]+>/g,' ').replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{1F3FB}-\u{1F3FF}]/gu,'').replace(/\s+/g,' ').trim();
const fsay = (api, x) => { if(x && (typeof x!=='string' || fplain(x))) api.say(typeof x==='string' ? fplain(x) : x); };
function ftile(v, html, cls='ftile'){ const b=el('button', cls, html==null ? String(v) : html); b.__v=v; return b; }
const frect = (n, x, y) => { const r=n.getBoundingClientRect(); return x>=r.left && x<=r.right && y>=r.top && y<=r.bottom; };
const fshake = n => { n.classList.remove('fbad'); void n.offsetWidth; n.classList.add('fbad'); setTimeout(()=>n.classList.remove('fbad'), 500); };
/* kéo một thẻ; thả lên đích nào thì gọi drop(đích), thả ra ngoài thì thẻ bay về */
function fdraggable(node, targets, drop){
  draggable(node, {
    onStart(){ node.style.animation='none'; node.classList.add('drag'); sfx.tap(); },   // bỏ hiệu ứng hiện ra để thẻ đi theo ngón tay ngay
    onMove(dx, dy){ const b=node.closest('.choices.fbox'), z=b ? parseFloat(getComputedStyle(b).zoom)||1 : 1;   // khung bài được phóng to (bản 95): đổi độ dời ngón tay về đơn vị bên trong
      node.style.transform=`translate(${dx/z}px,${dy/z}px) scale(1.08)`; },
    onDrop(x, y){
      node.classList.remove('drag');
      const t=targets().find(t=>frect(t, x, y));
      node.style.transform='';
      if(t) drop(t);
    }
  });
}
/* ---------- KÉO VÀO: ô trống (q có ☐) hoặc giỏ đếm đồ vật ---------- */
FORMATS.drag = function(box, t, api){
  const tray=el('div','ftray');
  if(t.basket){
    const bk=el('div','fbasket','<div class="fbk-ic">🧺</div><div class="fbk-got"></div><div class="fbk-n">0</div>');
    const got=bk.querySelector('.fbk-got'), nEl=bk.querySelector('.fbk-n'), ok=el('button','fok','✅');
    let n=0;
    const add=it=>{ n++; it.locked=true; got.appendChild(it); it.classList.add('in'); nEl.textContent=n; sfx.drop && sfx.drop(); api.say(num(n)); };
    const mk=()=>{ const it=ftile(t.item, t.item, 'ftile emo'); fdraggable(it, ()=>[bk], ()=>add(it)); return it; };
    for(let i=0;i<t.count+t.extra;i++) tray.appendChild(mk());
    ok.onclick=()=>{
      if(n===t.count){ api.solve(); return; }
      fshake(bk); [...got.children].forEach(c=>{ c.remove(); }); for(let i=0;i<n;i++) tray.appendChild(mk()); n=0; nEl.textContent=0; api.miss();
    };
    box.append(bk, tray, ok);
    box.__hint=()=>{ const it=tray.querySelector('.ftile'); return n<t.count && it ? {a:it, b:bk} : n===t.count ? {a:ok} : null; };
    box.__auto=async()=>{ for(let i=0;i<t.count;i++){ await fwait(420); const it=tray.querySelector('.ftile'); const [ax,ay]=__fc(it), [bx,by]=__fc(bk); __fpd(it, bx-ax, by-ay, bx, by); } await fwait(420); ok.click(); };
    return;
  }
  const q=el('div','fq'); let i=0;
  q.innerHTML=String(t.q).replace(/☐/g, ()=>`<span class="fslot" data-i="${i++}"></span>`);
  const slots=[...q.querySelectorAll('.fslot')];
  slots.forEach(s=>s.__i=+s.dataset.i);
  shuffle(t.tiles.slice()).forEach(v=>{
    const b=ftile(v);
    b.onclick=()=>fsay(api, v);
    fdraggable(b, ()=>slots.filter(s=>!s.classList.contains('on')), s=>{
      if(String(t.answer[s.__i])===String(v)){
        s.textContent=v; s.classList.add('on'); b.remove(); sfx.pop();
        if(slots.every(x=>x.classList.contains('on'))) api.solve();
      } else { fshake(s); api.miss(); }
    });
    tray.appendChild(b);
  });
  box.append(q, tray);
  box.__hint=()=>{ const s=slots.find(x=>!x.classList.contains('on')); if(!s) return null; const b=[...tray.querySelectorAll('.ftile')].find(x=>String(x.__v)===String(t.answer[s.__i])); return b ? {a:b, b:s} : null; };
  box.__auto=async()=>{ for(const s of slots){ await fwait(420); const b=[...tray.querySelectorAll('.ftile')].find(x=>String(x.__v)===String(t.answer[s.__i])); const [ax,ay]=__fc(b), [bx,by]=__fc(s); __fpd(b, bx-ax, by-ay, bx, by); } };
};
FORMATS.drag.valid = t => {
  if(t.basket) return (t.count>=1 && t.count<=10 && t.extra>=1) ? null : 'giỏ: count 1–10, extra ≥ 1';
  const n=(String(t.q).match(/☐/g)||[]).length;
  if(!Array.isArray(t.answer) || n!==t.answer.length) return 'số ô ☐ khác số đáp án';
  if(new Set(t.tiles.map(String)).size!==t.tiles.length) return 'thẻ trùng';
  if(t.answer.some(a=>!t.tiles.map(String).includes(String(a)))) return 'đáp án không có trong thẻ';
  return null;
};
/* móc test: tâm phần tử và kéo bằng sự kiện con trỏ */
function __fc(n){ const r=n.getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2]; }
function __fpd(n, dx, dy, ux, uy){ const [cx,cy]=__fc(n), o={bubbles:true,pointerId:1,isPrimary:true};
  n.dispatchEvent(new PointerEvent('pointerdown',{...o,clientX:cx,clientY:cy}));
  n.dispatchEvent(new PointerEvent('pointermove',{...o,clientX:cx+dx,clientY:cy+dy}));
  n.dispatchEvent(new PointerEvent('pointerup',{...o,clientX:ux,clientY:uy})); }

/* ---------- GHÉP CẶP: chạm 1 thẻ bên này rồi 1 thẻ bên kia ---------- */
FORMATS.match = function(box, t, api){
  const wrap=el('div','fmatch'), L=el('div','fcol l'), R=el('div','fcol r');
  const pairOf=new Map(t.pairs.map(([a,b])=>[a,b])); let sel=null, nDone=0;
  const speak=v=>fsay(api, (t.names && t.names[v]) || v);   // không có cách đọc riêng thì đọc chữ trên thẻ (hình emoji thì im)
  const mk=(v, side)=>{ const c=ftile(v, v, 'fcard'+(/^\p{Extended_Pictographic}/u.test(v)?' emo':'')); c.__side=side;
    c.onclick=()=>{
      if(c.classList.contains('done')) return;
      speak(v);
      if(!sel || sel.__side===side){ if(sel) sel.classList.remove('sel'); sel=c; c.classList.add('sel'); sfx.tap(); return; }
      const [l, r] = side==='r' ? [sel, c] : [c, sel];
      sel.classList.remove('sel'); sel=null;
      if(pairOf.get(l.__v)===r.__v){
        const k='p'+(nDone%4); l.classList.add('done',k); r.classList.add('done',k); nDone++; sfx.pop(); burstAt(r, 6);
        if(nDone===t.pairs.length) api.solve();
      } else { fshake(l); fshake(r); api.miss(); }
    };
    return c; };
  t.pairs.forEach(([a])=>L.appendChild(mk(a,'l')));
  shuffle(t.pairs.map(p=>p[1])).forEach(b=>R.appendChild(mk(b,'r')));
  wrap.append(L, R); box.appendChild(wrap);
  box.__hint=()=>{ const l=[...L.children].find(c=>!c.classList.contains('done')); if(!l) return null; const r=[...R.children].find(c=>c.__v===pairOf.get(l.__v)); return {a:l, b:r, tap:true}; };
  box.__auto=async()=>{ for(const [a,b] of t.pairs){ await fwait(420); [...L.children].find(c=>c.__v===a).click(); await fwait(420); [...R.children].find(c=>c.__v===b).click(); } };
};
FORMATS.match.valid = t => {
  if(!Array.isArray(t.pairs) || t.pairs.length<3 || t.pairs.length>4) return 'cần 3–4 cặp';
  if(new Set(t.pairs.map(p=>String(p[0]))).size!==t.pairs.length) return 'vế trái trùng';
  if(new Set(t.pairs.map(p=>String(p[1]))).size!==t.pairs.length) return 'vế phải trùng';
  return null;
};

/* ---------- XẾP THỨ TỰ: chạm các thẻ theo đúng thứ tự, thẻ bay vào hàng ---------- */
FORMATS.order = function(box, t, api){
  const row=el('div','frow'), tray=el('div','ftray'); let next=0;
  const slots=t.items.map(()=>row.appendChild(el('span','fslot')));
  shuffle(t.items.slice()).forEach(v=>{
    const b=ftile(v);
    b.onclick=()=>{
      if(b.__placed) return;
      if(t.speak!==false) fsay(api, v);
      if(String(v)===String(t.items[next])){
        b.__placed=true; const s=slots[next++]; s.innerHTML=v; s.classList.add('on'); b.classList.add('gone'); sfx.pop();
        if(next===t.items.length) api.solve();
      } else { fshake(b); api.miss(); }
    };
    tray.appendChild(b);
  });
  box.append(row, tray);
  box.__hint=()=>{ const b=[...tray.children].find(x=>!x.__placed && String(x.__v)===String(t.items[next])); return b ? {a:b} : null; };
  box.__auto=async()=>{ for(const v of t.items){ await fwait(420); [...tray.children].find(b=>String(b.__v)===String(v) && !b.__placed).click(); } };
};
FORMATS.order.valid = t => {
  if(!Array.isArray(t.items) || t.items.length<3 || t.items.length>6) return 'cần 3–6 thẻ';
  if(new Set(t.items.map(String)).size!==t.items.length) return 'thẻ trùng';
  return null;
};

/* ---------- TÌM TRONG CẢNH: các thứ chuyển động trong khung, chạm đúng những thứ được hỏi ---------- */
FORMATS.find = function(box, t, api){
  const scene=el('div','fscene'), n=t.scene.length, cols=n<=4 ? n : Math.ceil(n/2);
  scene.style.gridTemplateColumns=`repeat(${cols},1fr)`;
  let left=t.scene.filter(x=>x.ok).length;
  shuffle(t.scene.map((x,i)=>({...x,i}))).forEach((x,k)=>{
    const cell=el('div','fcell'), th=el('button','fthing fmove-'+(t.move||'float'), x.e);
    th.__ok=!!x.ok; th.style.animationDelay=(-k*0.37)+'s'; th.style.animationDirection=k%2?'reverse':'normal';
    th.onclick=()=>{
      if(th.classList.contains('found')) return;
      if(th.__ok){ th.classList.add('found'); sfx.pop(); burstAt(th, 8); if(x.say) api.say(x.say); if(--left===0) api.solve(); }
      else { fshake(th); api.miss(); }
    };
    cell.appendChild(th); scene.appendChild(cell);
  });
  box.appendChild(scene);
  box.__hint=()=>{ const th=[...scene.querySelectorAll('.fthing')].find(x=>x.__ok && !x.classList.contains('found')); return th ? {a:th} : null; };
  box.__auto=async()=>{ for(const th of [...scene.querySelectorAll('.fthing')].filter(x=>x.__ok)){ await fwait(420); th.click(); } };
};
FORMATS.find.valid = t => {
  if(!Array.isArray(t.scene) || t.scene.length<3 || t.scene.length>8) return 'cảnh cần 3–8 thứ';
  const ok=t.scene.filter(x=>x.ok).length;
  if(ok<1) return 'không có thứ đúng'; if(t.scene.length-ok<2) return 'cần ít nhất 2 thứ sai';
  return null;
};

/* ---------- PHÂN NHÓM: kéo từng thứ vào đúng giỏ ---------- */
FORMATS.group = function(box, t, api){
  const bins=el('div','fbins'), tray=el('div','ftray');
  const B=t.groups.map((g,i)=>{ const b=el('div','fbin',`<div class="fbin-h"><span class="fbin-ic">${g.ic||''}</span> ${g.name}</div><div class="fgot"></div>`); b.__g=i;
    b.onclick=()=>fsay(api, g.say || g.name); bins.appendChild(b); return b; });
  let left=t.items.length;
  shuffle(t.items.slice()).forEach(x=>{
    const it=ftile(x.e, x.e, 'ftile'+(/^\p{Extended_Pictographic}/u.test(x.e)?' emo':''));
    it.onclick=()=>fsay(api, x.say || x.e);
    fdraggable(it, ()=>B, b=>{
      if(b.__g===x.g){ it.locked=true; it.classList.add('in'); b.querySelector('.fgot').appendChild(it); sfx.pop(); if(--left===0) api.solve(); }
      else { fshake(b); api.miss(); }
    });
    tray.appendChild(it);
  });
  box.append(bins, tray);
  box.__hint=()=>{ const it=[...tray.children].find(c=>!c.locked); if(!it) return null; const x=t.items.find(y=>y.e===it.__v); return {a:it, b:B[x.g]}; };
  box.__auto=async()=>{ for(const x of t.items){ await fwait(420); const it=[...tray.children].find(c=>c.__v===x.e); const [ax,ay]=__fc(it), [bx,by]=__fc(B[x.g]); __fpd(it, bx-ax, by-ay, bx, by); } };
};
FORMATS.group.valid = t => {
  if(!Array.isArray(t.groups) || t.groups.length<2 || t.groups.length>3) return 'cần 2–3 nhóm';
  if(!Array.isArray(t.items) || t.items.length<3 || t.items.length>8) return 'cần 3–8 thứ';
  if(t.items.some(x=>!(x.g>=0 && x.g<t.groups.length))) return 'nhóm không hợp lệ';
  if(t.groups.some((_,i)=>!t.items.some(x=>x.g===i))) return 'có nhóm rỗng';
  if(new Set(t.items.map(x=>String(x.e))).size!==t.items.length) return 'thứ trùng';
  return null;
};

/* dựng bài phân nhóm / ghép cặp từ danh sách có sẵn (không trùng thứ, không trùng vế) */
/* ---------- GHÉP VẦN: kéo âm đầu + vần + dấu thanh vào 3 ô thành tiếng có hình ---------- */
/* t = {word, pic, parts:[âm đầu, vần, 'T:<dấu>'?], tiles:[...], disp:{giá trị→chữ hiện}, names:{giá trị→cách đọc}}  (không dùng 'show': quiz hiện t.show làm đề) */
FORMATS.spell = function(box, t, api){
  const shown=v=>(t.disp && t.disp[v]) || v, spoken=v=>(t.names && t.names[v]) || shown(v);
  const head=el('div','fspellhead'), pic=el('div','fpic', t.pic||''), word=el('div','fword','');
  const row=el('div','frow fspell'), tray=el('div','ftray');
  const slots=t.parts.map((_,i)=>{ const s=el('div','fslot'+(i===2?' tone':'')); s.__i=i; row.appendChild(s); return s; });
  head.append(pic, word); box.append(head, row, tray);
  box.__hint=()=>{ const s=slots.find(x=>!x.classList.contains('on')); if(!s) return null; const b=[...tray.querySelectorAll('.ftile')].find(x=>String(x.__v)===String(t.parts[s.__i])); return b ? {a:b, b:s} : null; };
  shuffle(t.tiles.slice()).forEach(v=>{
    const b=ftile(v, shown(v)); if(String(v).startsWith('T:')) b.classList.add('tone');
    b.onclick=()=>fsay(api, spoken(v));
    fdraggable(b, ()=>slots.filter(s=>!s.classList.contains('on')), s=>{
      if(String(t.parts[s.__i])!==String(v)){ fshake(s); api.miss(); return; }
      s.textContent=shown(v); s.classList.add('on'); b.remove(); sfx.pop(); fsay(api, spoken(v));
      if(slots.every(x=>x.classList.contains('on'))){
        word.textContent=t.word; word.classList.add('show'); row.classList.add('done');
        setTimeout(()=>{ api.say(t.word); api.solve(); }, 450);
      }
    });
    tray.appendChild(b);
  });
  box.__auto=async()=>{ for(const s of slots){ await fwait(420); const b=[...tray.querySelectorAll('.ftile')].find(x=>String(x.__v)===String(t.parts[s.__i])); const [ax,ay]=__fc(b), [bx,by]=__fc(s); __fpd(b, bx-ax, by-ay, bx, by); } await fwait(600); };
};
FORMATS.spell.valid = t => {
  if(!t.word || !Array.isArray(t.parts) || t.parts.length<2 || t.parts.length>3) return 'ghép vần: 2–3 phần';
  if(!Array.isArray(t.tiles) || new Set(t.tiles.map(String)).size!==t.tiles.length) return 'thẻ trùng';
  if(t.parts.some(p=>!t.tiles.map(String).includes(String(p)))) return 'phần ghép không có trong thẻ';
  return null;
};

/* ---------- QUE TÍNH: làm số n bằng bó chục và que lẻ ---------- */
/* t = {n, start:[chục, que], carry?} — carry: chỉ thêm que lẻ, đủ 10 que tự bó thành 1 chục */
FORMATS.sticks = function(box, t, api){
  let tens=t.start[0], ones=t.start[1];
  const goal=el('div','fgoal', `<b>${t.n}</b>`), khay=el('div','fkhay'), count=el('div','fcount'), src=el('div','fsrcs');
  const one=el('button','fsrc one', `<span class="fstick"></span><small>${tr('1 que','1 stick')}</small>`);
  const ten=t.carry ? null : el('button','fsrc ten', `${bundleHtml()}<small>${tr('1 chục','1 ten')}</small>`);
  const ok=el('button','fok','✅');
  function bundleHtml(){ return '<span class="fbund">'+'<i></i>'.repeat(10)+'</span>'; }
  const label=()=>tr(`${tens} chục ${ones} que`, `${tens} tens ${ones} ones`);
  function draw(newBund){
    khay.innerHTML='';
    for(let i=0;i<tens;i++){ const b=el('span','fbund'+(newBund && i===tens-1?' new':''), '<i></i>'.repeat(10)); b.__k='ten'; khay.appendChild(b); }
    for(let i=0;i<ones;i++){ const s=el('span','fstick'); s.__k='one'; khay.appendChild(s); }
    count.textContent=label();
  }
  const add=k=>{
    if(k==='ten'){ if(tens>=9) return; tens++; }
    else {
      if(tens*10+ones>=99) return;
      if(ones>=9 && !t.carry){ fshake(ten||src); api.say(tr('Đủ mười que rồi! Bé lấy một bó chục thay cho mười que nhé.','That makes ten! Use one bundle of ten instead.')); return; }
      ones++;
    }
    sfx.pop(); let bund=false;
    if(ones>=10 && t.carry){ ones-=10; tens++; bund=true; sfx.sparkle && sfx.sparkle(); api.say(tr('Đủ mười que, bó thành một chục!','Ten sticks make one ten!')); }
    draw(bund); if(!bund) api.say(label());
  };
  /* bớt 1 que (que lẻ trong khay nhỏ, khó chạm trúng): hết que lẻ thì tháo 1 bó; bài có nhớ không bớt dưới số ban đầu */
  const floor=t.carry ? t.start[0]*10+t.start[1] : 0;
  const undo=el('button','fundo','↩️ '+tr('Bớt 1','Take 1'));
  undo.onclick=()=>{ if(tens*10+ones<=floor){ fshake(khay); return; }
    if(ones>0) ones--; else { tens--; ones=9; }
    sfx.tap(); draw(); api.say(label()); };
  khay.onclick=e=>{ const n=e.target.closest('.fbund, .fstick'); if(!n || !khay.contains(n)) return;
    if(n.__k==='ten' && tens>(t.carry?t.start[0]:0)) tens--; else if(n.__k==='one' && (!t.carry || tens*10+ones>t.start[0]*10+t.start[1])) ones--; else return;
    sfx.tap(); draw(); };
  // kéo thả xong trình duyệt vẫn phát 1 cú bấm lên nút: bỏ cú bấm đó để không cộng 2 lần
  [ten, one].filter(Boolean).forEach(b=>{ const k=b===ten?'ten':'one';
    b.onclick=()=>{ if(Date.now()-(b.__dropAt||0)<500) return; add(k); };
    fdraggable(b, ()=>[khay], ()=>{ b.__dropAt=Date.now(); add(k); }); });
  ok.onclick=()=>{ if(tens*10+ones===t.n){ api.solve(); return; } fshake(khay); api.say(tr(`Mới có ${tens*10+ones} thôi`, `That's ${tens*10+ones}`)); api.miss(); };
  src.append(...[ten, one].filter(Boolean), undo);
  box.append(goal, khay, count, src, ok); draw();
  box.__hint=()=>{ const v=tens*10+ones; if(v>t.n) return {a:undo}; if(v===t.n) return {a:ok}; return {a:(ten && t.n-v>=10) ? ten : one}; };
  box.__auto=async()=>{ while(tens*10+ones<t.n){ await fwait(250); (ten && t.n-(tens*10+ones)>=10 ? ten : one).click(); } await fwait(300); ok.click(); };
};
FORMATS.sticks.valid = t => {
  if(!(t.n>=1 && t.n<=99)) return 'que tính: số 1–99';
  if(!Array.isArray(t.start) || t.start.length!==2) return 'thiếu số ban đầu';
  const s=t.start[0]*10+t.start[1];
  if(t.start[1]>9 || s>t.n) return 'số ban đầu sai hoặc lớn hơn đích';
  return null;
};

/* ---------- THÍ NGHIỆM ẢO: đoán trước rồi xem kết quả; đoán sai vẫn xem, tính 1 lần sai ---------- */
const LAB_COLORS = {red:['#e53935','đỏ','red'], yellow:['#fdd835','vàng','yellow'], blue:['#1e88e5','xanh dương','blue'], white:['#ffffff','trắng','white'],
  orange:['#fb8c00','cam','orange'], green:['#43a047','xanh lá','green'], purple:['#8e24aa','tím','purple'], pink:['#f48fb1','hồng','pink'], brown:['#795548','nâu','brown']};
const labName = c => tr(LAB_COLORS[c][1], LAB_COLORS[c][2]);
FORMATS.lab = function(box, t, api){
  const stage=el('div','flab k-'+t.kind), btns=el('div','fguesses');
  box.append(stage, btns);
  let busy=false;
  const guessBtn=(v, html)=>{ const b=el('button','fguess', html); b.dataset.v=v; btns.appendChild(b); return b; };
  const judge=(ok, after)=>setTimeout(()=>{ busy=false; if(ok) api.solve(); else { api.miss(); after && after(); } }, 1200);
  if(t.kind==='float'){
    const tank=el('div','ftank'), it=el('div','fitem', t.item); tank.appendChild(it); stage.appendChild(tank);
    it.onclick=()=>fsay(api, t.name);
    const go=v=>{ if(busy) return; busy=true; stage.classList.remove('floated','sank'); void stage.offsetWidth;
      stage.classList.add(t.floats ? 'floated' : 'sank'); sfx.drop && sfx.drop();
      api.say(t.floats ? tr(`${t.name} nổi!`, `The ${t.name} floats!`) : tr(`${t.name} chìm!`, `The ${t.name} sinks!`));
      judge((v==='float')===!!t.floats, ()=>setTimeout(()=>stage.classList.remove('floated','sank'), 900)); };
    guessBtn('float','⬆️ '+tr('Nổi','Float')).onclick=()=>go('float');
    guessBtn('sink','⬇️ '+tr('Chìm','Sink')).onclick=()=>go('sink');
    box.__hint=()=>({a:btns.querySelector(`.fguess[data-v="${t.floats?'float':'sink'}"]`)});
    box.__auto=async()=>{ await fwait(300); btns.querySelector(`.fguess[data-v="${t.floats?'float':'sink'}"]`).click(); await fwait(1500); };
    return;
  }
  if(t.kind==='mix'){
    /* cốc có 2 lớp nước: lọ đổ trước ở dưới, lọ đổ sau ở trên (thấy cả 2 màu). Đoán xong: thìa khuấy, 2 màu xoáy vào nhau rồi chuyển dần thành màu mới */
    const shelf=el('div','fshelf'), wrap=el('div','fcupw'), cup=el('div','fcup'), spoon=el('div','fspoon','🥄'); let poured=[];
    const L=[el('div','lq l0'), el('div','lq l1')], mix=el('div','lq mix'), swirl=el('div','swirl');
    cup.append(...L, swirl, mix); wrap.append(spoon, cup); stage.append(shelf, wrap);
    const col=c=>LAB_COLORS[c][0];
    const pour=b=>{ if(b.classList.contains('used') || poured.length>=2) return; b.classList.add('used','pouring'); const c=b.dataset.c, i=poured.length; poured.push(c); sfx.pop();
      const st=el('div','fstream'); st.style.setProperty('--c', col(c)); wrap.appendChild(st); setTimeout(()=>st.remove(), 900);
      L[i].style.setProperty('--c', col(c)); L[i].classList.add('on'); setTimeout(()=>b.classList.remove('pouring'), 700);
      api.say(labName(c));
      if(poured.length===2){ cup.style.setProperty('--a', col(poured[0])); cup.style.setProperty('--b', col(poured[1]));
        api.say(tr('Hai màu này pha ra màu gì nhỉ?','What color will they make?')); shuffle(t.opts.slice()).forEach(c=>{
        const g=guessBtn(c, `<span class="fswatch" style="background:${col(c)}"></span>${labName(c)}`);
        g.onclick=()=>{ if(busy) return; busy=true; cup.dataset.c=t.result; mix.style.setProperty('--c', col(t.result));
          wrap.classList.add('stirring'); sfx.whoosh && sfx.whoosh();
          setTimeout(()=>{ cup.classList.add('mixed'); sfx.sparkle && sfx.sparkle(); }, 1100);
          setTimeout(()=>wrap.classList.remove('stirring'), 2200);
          api.say(tr(`${labName(t.a)} pha ${labName(t.b)} ra màu ${labName(t.result)}!`, `${labName(t.a)} and ${labName(t.b)} make ${labName(t.result)}!`));
          judge(c===t.result); }; }); }
    };
    [t.a, t.b].forEach(c=>{ const b=el('button','fbottle', '🧪'); b.dataset.c=c; b.style.setProperty('--c', col(c));
      b.onclick=()=>pour(b); fdraggable(b, ()=>[cup], ()=>pour(b)); shelf.appendChild(b); });
    box.__hint=()=>{ const b=shelf.querySelector('.fbottle:not(.used)'); return b ? {a:b, b:cup} : {a:btns.querySelector(`.fguess[data-v="${t.result}"]`)}; };
    box.__auto=async()=>{ for(const b of shelf.querySelectorAll('.fbottle')){ await fwait(250); b.click(); } await fwait(300); btns.querySelector(`.fguess[data-v="${t.result}"]`).click(); await fwait(2600); };
    return;
  }
  if(t.kind==='magnet'){
    const row=el('div','fthings'), mag=el('button','fmagnet', '🧲 '+tr('Thử nam châm','Try the magnet'));
    const things=t.items.map(x=>{ const b=el('button','fobj', x.e); b.__x=x; b.onclick=()=>{ if(busy) return; unpull(); b.classList.toggle('pick'); sfx.tap(); fsay(api, x.name); }; row.appendChild(b); return b; });
    const unpull=()=>{ stage.classList.remove('pull'); things.forEach(x=>x.classList.remove('stuck')); };
    stage.append(el('div','fmagic','🧲'), row); btns.appendChild(mag);
    box.__hint=()=>({a:things.find(b=>b.classList.contains('pick')!==!!b.__x.iron) || mag});
    mag.onclick=()=>{ if(busy) return; busy=true; stage.classList.add('pull'); sfx.whoosh && sfx.whoosh();
      things.forEach(b=>b.classList.toggle('stuck', !!b.__x.iron));
      const ok=things.every(b=>b.classList.contains('pick')===!!b.__x.iron);
      api.say(tr('Nam châm hút đồ bằng sắt!','Magnets pull iron things!'));
      judge(ok, ()=>{ things.forEach(b=>b.classList.remove('pick')); setTimeout(unpull, 1200); }); };   // hết bận: bỏ chọn ngay (vật chọn sau đó được giữ), hình bị hút còn thêm chút
    box.__auto=async()=>{ for(const b of things) if(b.__x.iron){ await fwait(200); b.click(); } await fwait(200); mag.click(); await fwait(1500); };
    return;
  }
};
FORMATS.lab.valid = t => {
  if(t.kind==='float') return (t.item && t.name && typeof t.floats==='boolean') ? null : 'nổi/chìm: thiếu vật';
  if(t.kind==='mix') return (LAB_COLORS[t.a] && LAB_COLORS[t.b] && LAB_COLORS[t.result] && Array.isArray(t.opts) && t.opts.includes(t.result) && t.opts.every(c=>LAB_COLORS[c])) ? null : 'pha màu: đáp án phải có trong lựa chọn';
  if(t.kind==='magnet') return (Array.isArray(t.items) && t.items.length>=3 && t.items.some(x=>x.iron) && t.items.some(x=>!x.iron)) ? null : 'nam châm: cần vật sắt và vật không sắt';
  return 'thí nghiệm lạ: ' + t.kind;
};

/* ---------- NGHE NHẠC (bản 108, mầm non – lớp 1, lĩnh vực thẩm mỹ): hai bạn thú lần lượt "hát", bé nghe rồi chạm bạn
   hát cao hơn / to hơn / nhanh hơn / dài hơn, hay bản nhạc nghe vui / buồn. Âm thanh tạo bằng Web Audio, không cần file.
   t = {fmt:'listen', kind:'pitch'|'loud'|'fast'|'long'|'mood', ok:0|1 (bạn đúng), who:[emoji, emoji], names:[tên, tên]} ---------- */
const LISTEN_SPEC = {   // mỗi kiểu: [tiếng của "đáp án đúng", tiếng còn lại] khi hỏi chiều thứ nhất (cao, to, nhanh, dài, vui)
  pitch:[{n:[784,880,988,880], d:0.32}, {n:[196,220,247,220], d:0.32}],
  loud: [{n:[392,523,392], d:0.38, v:0.34}, {n:[392,523,392], d:0.38, v:0.035}],
  fast: [{n:[523,587,659,698,784,698,659,587], d:0.13}, {n:[523,659,784], d:0.62}],
  long: [{n:[523], d:1.7, hold:true}, {n:[523], d:0.22, hold:true}],
  mood: [{n:[523,659,784,1047,784,1047], d:0.2}, {n:[440,349,294,220], d:0.62, minor:true}]
};
function listenPlay(spec, when){   // trả về thời lượng (giây)
  try{ if(typeof unlockAudio==='function' && !actx) unlockAudio(false); }catch(e){}
  if(!actx) return spec.n.length*spec.d;
  const t0=actx.currentTime+when, v=spec.v==null ? 0.22 : spec.v;
  spec.n.forEach((f,i)=>{ const t=t0+i*spec.d, len=spec.hold ? spec.d : Math.min(spec.d*1.6, 1.2);
    [[1, spec.minor?'sine':'triangle', v], [2, 'sine', v*0.25]].forEach(([m,type,vv])=>{
      const o=actx.createOscillator(), g=actx.createGain(); o.type=type; o.frequency.value=f*m;
      g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vv,t+0.02);
      if(spec.hold) g.gain.setValueAtTime(vv,t+len-0.06);
      g.gain.exponentialRampToValueAtTime(0.0001,t+len);
      o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t+len+0.05); }); });
  return spec.n.length*spec.d + (spec.hold?0:0.3);
}
FORMATS.listen = function(box, t, api){
  const spec=LISTEN_SPEC[t.kind];   // sounds[i] = tiếng của bạn thứ i: bạn đúng mang tiếng hợp với câu hỏi
  const sounds=[0,1].map(i=>spec[i===t.ok ? (t.flip?1:0) : (t.flip?0:1)]);
  const row=el('div','flisten'), again=el('button','fguess flagain','🔊 '+tr('Nghe lại','Listen again'));
  const cards=t.who.map((w,i)=>{ const b=el('button','flcard', `<span class="flemo">${w}</span><span class="flnum">${i+1}</span>`); b.__i=i; row.appendChild(b); return b; });
  box.append(row, el('div','fguesses')); box.lastChild.appendChild(again);
  let heard=false, playing=false, gen=0;
  const alive=()=>box.isConnected;
  const playBoth=async(wait)=>{ const g=++gen; playing=true;
    if(wait){ const t0=Date.now(); await fwait(700);   // để gấu đọc xong câu hỏi rồi mới hát
      while(alive() && Date.now()-t0<7000 && typeof Mascot!=='undefined' && Mascot.body && Mascot.body.classList.contains('talk')) await fwait(150); }
    for(const i of [0,1]){ if(!alive() || g!==gen) return;
      cards[i].classList.add('sing'); const dur=listenPlay(sounds[i], 0.05);
      await fwait(dur*1000+250); cards[i].classList.remove('sing'); await fwait(250); }
    if(g===gen){ playing=false; heard=true; } };
  cards.forEach(b=>b.onclick=()=>{
    if(!heard){ fshake(b); return; }
    if(b.__i===t.ok){ b.classList.add('right'); api.solve(); }
    else { fshake(b); api.miss(); setTimeout(()=>alive() && playBoth(false), 600); } });
  again.onclick=()=>{ if(!playing) playBoth(false); };
  playBoth(true);
  box.__hint=()=>heard ? {a:cards[t.ok]} : {a:again};
  box.__auto=async()=>{ heard=true; gen++; await fwait(200); cards[t.ok].click(); };
};
FORMATS.listen.valid = t => {
  if(!LISTEN_SPEC[t.kind]) return 'nghe nhạc: kiểu lạ';
  if(!(t.ok===0 || t.ok===1) || !Array.isArray(t.who) || t.who.length!==2 || t.who[0]===t.who[1]) return 'nghe nhạc: cần 2 bạn và đáp án 0/1';
  return null;
};
/* câu hỏi nghe nhạc cho mầm non – lớp 1 */
const LISTEN_ASK = {
  pitch:['Bạn nào hát giọng cao hơn?|Who sings higher?', 'Bạn nào hát giọng thấp hơn?|Who sings lower?'],
  loud: ['Bạn nào hát to hơn?|Who sings louder?', 'Bạn nào hát nhỏ hơn?|Who sings more quietly?'],
  fast: ['Bạn nào hát nhanh hơn?|Who sings faster?', 'Bạn nào hát chậm hơn?|Who sings more slowly?'],
  long: ['Bạn nào hát tiếng dài hơn?|Whose note is longer?', 'Bạn nào hát tiếng ngắn hơn?|Whose note is shorter?'],
  mood: ['Bản nhạc của bạn nào nghe vui, rộn ràng?|Whose tune sounds happy?', 'Bản nhạc của bạn nào nghe buồn, chậm rãi?|Whose tune sounds sad and slow?']
};
const LISTEN_WHO = ['🐻','🐰','🐱','🐶','🐥','🐸','🐼','🦊','🐷','🐵'];
const listenTask = (kinds) => { const kind=pick(kinds), flip=Math.random()<0.5, ok=randInt(0,1), who=shuffle(LISTEN_WHO.slice()).slice(0,2);
  return {fmt:'listen', kind, ok, flip, who, topic:tr('Nghe nhạc: cao – thấp, to – nhỏ','Listening: high – low, loud – soft'),
    key:'listen:'+kind+':'+(flip?1:0)+':'+ok, show:T(LISTEN_ASK[kind][flip?1:0]), ask:T(LISTEN_ASK[kind][flip?1:0])+' '+tr('Bé nghe hai bạn hát rồi chạm vào bạn đó nhé!','Listen to both friends, then tap the right one!')}; };

const fGroup=(topic, ask, groups, per)=>{ const items=[]; const used=new Set();
  groups.forEach((g,i)=>{ for(const w of shuffle(g.words.slice())){ if(items.filter(x=>x.g===i).length>=per) break; if(used.has(w)) continue; used.add(w); items.push({e:w, g:i}); } });
  return {fmt:'group', topic, key:'group:'+items.map(x=>x.e).sort().join(','), ask, groups:groups.map(g=>({name:g.name, ic:g.ic})), items}; };
const fMatch=(topic, ask, list, n)=>{ const ps=[]; const L=new Set(), R=new Set();
  for(const [a,b] of shuffle(list.slice())){ if(ps.length>=n) break; if(a===b||L.has(a)||R.has(b)||L.has(b)||R.has(a)) continue; L.add(a); R.add(b); ps.push([a,b]); }
  return {fmt:'match', topic, key:'match:'+ps.map(p=>p[0]).sort().join(','), ask, pairs:ps}; };
