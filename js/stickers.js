'use strict';
/* =========================================================
   SỔ STICKER PHẦN THƯỞNG
   Sticker đến từ rương cuối lượt (js/reward.js): 3 lượt = 1 sticker, tối đa 3/ngày.
   stickerCost/starsForStickers chỉ còn dùng để chuyển đổi số sticker theo cách tính cũ (theo sao).
   Bấm vào ô ⭐ ở góc trên để mở sổ: xem bộ sưu tập, kéo sticker dán lên trang.
   ========================================================= */
const STICKER_COST = 4;                       // giá sticker đầu tiên
const stickerCost = i => STICKER_COST + Math.floor(i/10)*2;   // giá sticker thứ i (đếm từ 0)
/* emoji Unicode 12+ hiện ô trống trên iPad cũ → đổi sang emoji khác; sticker bé đã có / đã dán được đổi theo */
const STK_RENAME = {'\u{1FA81}':'🎯', '\u{1FA84}':'🎩', '\u{1F9A9}':'🦢', '\u{1F9C3}':'🍰'};   // cái diều, đũa phép, hồng hạc, hộp nước quả
{ const pg=store.get('stickerPage', null);
  if(pg && Array.isArray(pg.items) && pg.items.some(it=>STK_RENAME[it.e])){ pg.items.forEach(it=>{ if(STK_RENAME[it.e]) it.e=STK_RENAME[it.e]; }); store.set('stickerPage', pg); } }
const REWARD_STK = [
  '🐱','🐶','🐰','🐻','🐼','🦄','🦋','🐞','🐠','🐬','🦁','🐯','🐸','🐵','🐧','🦉','🐢','🦕','🐙','🦀',
  '🌸','🌻','🌈','⭐','🌙','☀️','⛅','❄️','🍀','🍄','🌷','🌺',
  '🍓','🍉','🍌','🍒','🍭','🍦','🧁','🍩','🍪','🎂',
  '🚗','🚀','✈️','🚂','⛵','🚁','🎈','🎁','🧸','🎠','⚽','🎨','🎵','👑','💎','🏰','🎀','💖',
  '🦒','🦓','🐘','🦛','🐨','🦘','🦢','🦜','🐳','🦈','🐝','🐌','🦔','🐿️','🦚','🐲',
  '🌵','🌴','🍁','🌼','🌊','🔥','🌟','☄️',
  '🍇','🍍','🥝','🍑','🥕','🌽','🍕','🍰',
  '🚲','🛴','🚒','🚜','🛸','🎯','🎺','🥁','🎩','🔮','🏆','🎪'
];
const STICKER_BG = ['linear-gradient(#bfe6ff,#e8f7ff 60%,#a5dc86 60%)','linear-gradient(#1f2a5a,#4a4fa0)','linear-gradient(#ffe0ef,#fff5fa)','linear-gradient(#8fd3ff,#4fb3e8 55%,#f3d9a0 55%)'];
/* số sao cần để có đủ n sticker */
const starsForStickers = n => { let t=0; for(let i=0;i<n;i++) t+=stickerCost(i); return t; };
/* bộ sưu tập: mỗi sticker thuộc đúng 1 bộ; đủ bộ thì có huy hiệu và mở thêm 1 nền trang dán */
const STK_SETS = [
  {id:'pets',     ic:'🐾', vi:'Bạn nhỏ trong nhà', en:'Pet pals',  bg:'linear-gradient(#ffe9c7,#fff8ec 62%,#e8c79a 62%)', items:['🐱','🐶','🐰','🐻','🐼','🦄','🐨','🐿️']},
  {id:'garden',   ic:'🌼', vi:'Khu vườn',          en:'Garden',    bg:'linear-gradient(#c9f0ff,#eafaff 55%,#8bd46b 55%)', items:['🦋','🐞','🐝','🐌','🦔','🌸','🌻','🌷','🌺','🌼','🍀','🍄','🍁']},
  {id:'sea',      ic:'🌊', vi:'Đại dương',         en:'Ocean',     bg:'linear-gradient(#6fd0ff,#1e88c8 70%,#f2d59b 70%)', items:['🐠','🐬','🐙','🦀','🐳','🦈','🐢','🐧','🌊']},
  {id:'jungle',   ic:'🦁', vi:'Rừng xanh',         en:'Jungle',    bg:'linear-gradient(#bdf0b0,#6cc46a 60%,#7a5a3a 60%)', items:['🦁','🐯','🐸','🐵','🦒','🦓','🐘','🦛','🦘','🦕','🌵','🌴']},
  {id:'sky',      ic:'🌈', vi:'Bầu trời',          en:'Sky',       bg:'linear-gradient(#ffd3e8,#c7d8ff 50%,#8fb0ff)',     items:['🦉','🦢','🦜','🦚','🐲','🌈','⭐','🌙','☀️','⛅','❄️','🌟','☄️','🔥']},
  {id:'sweets',   ic:'🧁', vi:'Tiệm bánh',         en:'Sweet shop',bg:'linear-gradient(#ffe0f0,#fff3f9 65%,#f7b8d2 65%)', items:['🍭','🍦','🧁','🍩','🍪','🎂','🍰','🍕']},
  {id:'fruit',    ic:'🍓', vi:'Trái cây',          en:'Fruits',    bg:'linear-gradient(#fff6c2,#fffbe3 60%,#c9e58a 60%)', items:['🍓','🍉','🍌','🍒','🍇','🍍','🥝','🍑','🥕','🌽']},
  {id:'vehicles', ic:'🚀', vi:'Xe cộ',             en:'Vehicles',  bg:'linear-gradient(#cfe8ff,#eef6ff 60%,#9aa3ad 60%)', items:['🚗','🚀','✈️','🚂','⛵','🚁','🚲','🛴','🚒','🚜','🛸']},
  {id:'party',    ic:'🎈', vi:'Lễ hội',            en:'Party',     bg:'linear-gradient(#fff1c9,#ffe0ef 60%,#d7c4ff)',     items:['🎈','🎁','🧸','🎠','⚽','🎨','🎵','🎯','🎺','🥁','🎪']},
  {id:'castle',   ic:'👑', vi:'Lâu đài',           en:'Castle',    bg:'linear-gradient(#e9d7ff,#fbf4ff 62%,#c9b0f0 62%)', items:['👑','💎','🏰','🎀','💖','🎩','🔮','🏆']}
];
const Stk = {
  /* sticker bé đã có; lần đầu chuyển từ cách đếm cũ (stickerSeen = n sticker đầu danh sách) */
  owned(){
    let o=store.get('stkOwned', null);
    if(Array.isArray(o) && o.some(x=>STK_RENAME[x])){ o=o.map(x=>STK_RENAME[x]||x); store.set('stkOwned', o); }
    if(!Array.isArray(o)){ o=REWARD_STK.slice(0, Math.min(REWARD_STK.length, +store.get('stickerSeen',0)||0)); store.set('stkOwned', o); }
    return o.filter(x=>REWARD_STK.includes(x));
  },
  setOf(x){ return STK_SETS.find(s=>s.items.includes(x)); },
  isDone(s){ const o=this.owned(); return s.items.every(x=>o.includes(x)); },
  /* sticker tiếp theo: bộ đang dở có nhiều sticker nhất (hoà thì theo thứ tự bộ) */
  next(){
    const o=this.owned();
    let best=null, bh=-1;
    for(const s of STK_SETS){ const h=s.items.filter(x=>o.includes(x)).length; if(h<s.items.length && h>bh){ best=s; bh=h; } }
    if(!best) return {sticker:null, completedSet:null, full:true};
    const sticker=best.items.find(x=>!o.includes(x)); o.push(sticker);
    store.set('stkOwned', o); store.set('stickerSeen', o.length);
    return {sticker, completedSet: this.isDone(best) ? best : null, full: o.length>=REWARD_STK.length};
  },
  backgrounds(){ return [...STICKER_BG, ...STK_SETS.filter(s=>this.isDone(s)).map(s=>s.bg)]; },
  /* nền đang chọn: lưu cả nền (bgv) nên đủ thêm bộ khác (danh sách nền đổi chỗ) cũng không tự đổi; dữ liệu cũ chỉ có số */
  pageBg(st){ const B=this.backgrounds(); if(st && typeof st.bgv==='string' && B.includes(st.bgv)) return st.bgv; return B[st && st.bg] || B[0]; }
};
function stickerCount(){ return Stk.owned().length; }
/* huy hiệu bộ vừa đủ (dùng trong rương) */
function setBadge(s){ return el('div','stkbadge',`<span>${s.ic}</span><b>${tr(s.vi,s.en)}</b>`); }

function openStickerBook(){
  const p=el('div','pop stkpop'), c=el('div','card stkbook');
  const tabs=el('div','ggroups'), body=el('div','stkbody'), close=el('button','pbtn stkclose','✕');
  close.onclick=()=>{ p.remove(); sfx.whoosh(); };
  const have=stickerCount();
  const next=Reward.roundsToNext();
  c.append(close, el('div','word',`📒 ${tr('Sổ sticker','Sticker book')} <small>${have}/${REWARD_STK.length}</small>`), tabs, body);
  p.appendChild(c); document.body.appendChild(p);

  function grid(){
    body.innerHTML='';
    if(have<REWARD_STK.length) body.appendChild(el('div','stkhint',tr(`Còn ${next} lượt nữa là có sticker mới!`, `${next} more rounds for a new sticker!`)));
    const own=Stk.owned(), badges=el('div','stkbadges');
    STK_SETS.filter(s=>Stk.isDone(s)).forEach(s=>{ const b=setBadge(s); b.onclick=()=>say(tr(`Bé đã sưu tập đủ bộ ${s.vi}!`, `You completed the ${s.en} set!`)); badges.appendChild(b); });
    if(badges.children.length) body.appendChild(badges);
    STK_SETS.forEach(set=>{
      const n=set.items.filter(x=>own.includes(x)).length, sec=el('div','stkset'+(n===set.items.length?' done':''));
      const h=el('div','stksethead',`<span>${set.ic} ${tr(set.vi,set.en)}</span><span class="stkprog">${n}/${set.items.length}</span>`);
      h.onclick=()=>say(tr(`Bộ ${set.vi}: bé có ${n} trên ${set.items.length} sticker`, `${set.en}: ${n} of ${set.items.length} stickers`));
      const g=el('div','stkgrid');
      set.items.forEach(s=>{ const has=own.includes(s), b=el('button','stk'+(has?'':' locked'), s);   // chưa có: in bóng mờ để bé biết còn gì
        b.onclick=()=>{ sfx.tap(); if(has) animateOnce(b,'pulse1'); };
        g.appendChild(b); });
      sec.append(h,g); body.appendChild(sec);
    });
  }
  function page(){
    body.innerHTML='';
    const st=store.get('stickerPage',{bg:0,items:[]});
    const sc=el('div','stkscene'), tray=el('div','stktray'), tools=el('div','stktools');
    const BGS=Stk.backgrounds(); sc.style.background=Stk.pageBg(st);
    const save=()=>store.set('stickerPage',st);
    function place(it){
      const s=el('span','stkp',it.e); s.style.left=it.x+'%'; s.style.top=it.y+'%';
      let drag=null;
      s.addEventListener('pointerdown',e=>{ e.preventDefault(); drag=true; try{ s.setPointerCapture(e.pointerId); }catch(_){}; s.classList.add('drag'); });
      s.addEventListener('pointermove',e=>{ if(!drag) return; const r=sc.getBoundingClientRect();
        it.x=Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100)); it.y=Math.max(0,Math.min(100,(e.clientY-r.top)/r.height*100));
        s.style.left=it.x+'%'; s.style.top=it.y+'%'; });
      const up=()=>{ if(!drag) return; drag=null; s.classList.remove('drag'); save(); };
      s.addEventListener('pointerup',up); s.addEventListener('pointercancel',up);
      sc.appendChild(s);
    }
    st.items.forEach(place);
    Stk.owned().forEach(e=>{ const b=el('button','stk',e);
      b.onclick=()=>{ if(st.items.length>=60) return; const it={e,x:20+Math.random()*60,y:20+Math.random()*60}; st.items.push(it); place(it); save(); sfx.pop ? sfx.pop() : sfx.tap(); };
      tray.appendChild(b); });
    if(!have) tray.appendChild(el('div','stkhint',tr('Bé chơi để nhận sticker nhé!','Play games to earn stickers!')));
    const bBg=el('button','pbtn','🖼️'), bUndo=el('button','pbtn','↩️'), bClr=el('button','pbtn','🗑️');
    bBg.onclick=()=>{ st.bg=(Math.max(0,BGS.indexOf(Stk.pageBg(st)))+1)%BGS.length; st.bgv=BGS[st.bg]; sc.style.background=st.bgv; save(); sfx.tap(); };   // đủ bộ nào thì có thêm nền của bộ đó
    bUndo.onclick=()=>{ if(!st.items.length) return; st.items.pop(); sc.lastElementChild && sc.lastElementChild.remove(); save(); sfx.whoosh(); };
    bClr.onclick=()=>{ if(!st.items.length || !confirm(tr('Gỡ hết sticker trên trang?','Remove all stickers?'))) return; st.items=[]; sc.innerHTML=''; save(); };
    tools.append(bBg,bUndo,bClr);
    body.append(sc, tools, tray);
  }
  [['📒',tr('Bộ sưu tập','Collection'),grid],['🖼️',tr('Trang dán','Sticker page'),page]].forEach(([ic,n,fn],i)=>{
    const b=el('button','gbtn'+(i?'':' on'),ic+' '+n);
    b.onclick=()=>{ tabs.querySelectorAll('.gbtn').forEach(x=>x.classList.toggle('on',x===b)); sfx.tap(); fn(); };
    tabs.appendChild(b); });
  grid(); sfx.whoosh(); say(tr('Sổ sticker của bé','Your sticker book'));
}
document.addEventListener('click', e=>{ if(e.target.closest('.starbox')){ openStickerBook(); } });
