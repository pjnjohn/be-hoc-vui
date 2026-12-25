'use strict';
/* =========================================================
   🍔 QUẦY BÁNH (cửa Đóng vai, bản 110) – khách đưa phiếu, bé xếp các lớp bánh từ dưới lên đúng thứ tự.
   Tập ghi nhớ, xếp theo trình tự, gọi tên đồ ăn (Việt + Anh).
   - Mầm non: phiếu luôn mở, 4 lớp. Lớp 1–2: 5 lớp, phiếu úp lại sau 6 giây (chạm để xem lại). Lớp 3+: 6 lớp, úp sau 4 giây.
   - Chọn nhầm không bị trừ: lần 2 gấu nhắc tên lớp cần, lần 3 lớp đúng sáng lên và bàn tay chỉ.
   - Mỗi quầy 3 khách; chơi tự do theo Mini.run: không lượt / sao / rương, lưu chỗ đang làm dở.
   Các lớp bánh vẽ bằng CSS (class sk-<id>), không cần hình tải về.
   ========================================================= */
const SK_LAYERS = {
  bunb:['bánh mì dưới','bottom bun'], bunt:['bánh mì trên','top bun'], patty:['miếng thịt','burger patty'], cheese:['lát phô mai','cheese'],
  lettuce:['lá rau xà lách','lettuce'], tomato:['lát cà chua','tomato'], egg:['quả trứng ốp','fried egg'], onion:['lát hành tây','onion'],
  bread:['lát bánh mì','slice of bread'], ham:['lát giăm bông','ham'], cucumber:['lát dưa chuột','cucumber'],
  choc:['lớp bánh sô-cô-la','chocolate sponge'], straw:['lớp bánh dâu','strawberry sponge'], vani:['lớp bánh va-ni','vanilla sponge'], matcha:['lớp bánh trà xanh','green tea sponge'], cream:['lớp kem trắng','cream'],
  cone:['ốc quế','cone'], spink:['viên kem dâu','strawberry scoop'], sbrown:['viên kem sô-cô-la','chocolate scoop'], swhite:['viên kem va-ni','vanilla scoop'],
  sgreen:['viên kem bạc hà','mint scoop'], spurple:['viên kem việt quất','blueberry scoop'], cherry:['quả anh đào','cherry'],
  pan:['bánh kếp','pancake'], butter:['miếng bơ','butter'], syrup:['mật ong','honey'], berry:['quả dâu','strawberry']
};
const SK_SHOPS = [
  {id:'burger', ic:'🍔', vi:'Quầy bánh mì kẹp', en:'Burger stand', first:'bunb', last:'bunt', mid:['patty','cheese','lettuce','tomato','egg','onion'], repeat:false},
  {id:'sandwich', ic:'🥪', vi:'Quầy bánh sandwich', en:'Sandwich shop', first:'bread', last:'bread', mid:['ham','cheese','lettuce','tomato','egg','cucumber'], repeat:false},
  {id:'cake', ic:'🎂', vi:'Tiệm bánh kem', en:'Cake shop', first:null, last:'cherry', mid:['choc','straw','vani','matcha','cream'], repeat:true},
  {id:'icecream', ic:'🍦', vi:'Xe kem', en:'Ice cream cart', first:'cone', last:'cherry', mid:['spink','sbrown','swhite','sgreen','spurple'], repeat:true},
  {id:'pancake', ic:'🥞', vi:'Quầy bánh kếp', en:'Pancake corner', first:null, last:'syrup', mid:['pan','pan','pan','butter','berry'], repeat:true}
];
const SK_GUESTS = [['🐻','gấu','Bear'],['🐰','thỏ','Bunny'],['🐱','mèo','Kitty'],['🐶','cún','Puppy'],['🐼','gấu trúc','Panda'],['🦊','cáo','Fox'],['🐷','heo','Piggy'],['🐵','khỉ','Monkey'],['🐨','gấu túi','Koala'],['🐯','hổ','Tiger'],['🐸','ếch','Froggy'],['🐧','chim cánh cụt','Penguin']];
const skName = id => tr(SK_LAYERS[id][0], SK_LAYERS[id][1]);
/* một đơn: lớp dưới cố định + các lớp giữa + lớp trên cố định; tổng số lớp theo cấp học */
function skOrder(shop, lv){
  const total = lv===0 ? 4 : lv<=2 ? 5 : 6;
  const n = total - (shop.first?1:0) - (shop.last?1:0);
  const pool = shop.repeat ? shop.mid : shuffle(shop.mid.slice());
  const mid = []; for(let i=0;i<n;i++){ let x; let k=0; do { x = shop.repeat ? pick(pool) : pool[i % pool.length]; } while(shop.repeat && mid.length && x===mid[mid.length-1] && ++k<9); mid.push(x); }
  return [...(shop.first?[shop.first]:[]), ...mid, ...(shop.last?[shop.last]:[])];
}
const skLayer = (id, cls='') => el('div', 'sk-l sk-'+id+(cls?' '+cls:''));
function startStack(stage){
  return Mini.run(stage, 'stack', SK_SHOPS, ctx=>{
    const sh=ctx.sc, lv=Mini.lv(), N=3;
    const root=el('div','mg sk'), wrap=el('div','mg-wrap'), board=el('div','mg-board sk-board'), tray=el('div','mg-tray sk-tray');
    root.append(Mini.head(ctx, `${sh.ic} ${tr(sh.vi, sh.en)}`), wrap, tray); wrap.appendChild(board); stage.appendChild(root);
    ctx.off.push(Mini.fit(wrap, board, r=>r.height>r.width*1.1 ? 3/4 : 4/3));   // bản 184: điện thoại dọc dùng khung dọc – bánh, phiếu to hơn
    board.append(el('div','sk-wall'), el('div','sk-counter'));
    const card=el('div','sk-card'), cardIn=el('div','sk-cstack'), cover=el('button','sk-cover','❓'), plate=el('div','sk-plate'), pile=el('div','sk-pile'), guest=el('div','sk-guest'), count=el('div','sk-count');
    card.append(el('div','sk-ctitle','📝'), cardIn, cover); plate.appendChild(pile); board.append(card, plate, guest, count);
    const prog=ctx.prog||{};
    let k=Math.min(prog.step||0, N-1), order=prog.order||skOrder(sh, lv), done=0, miss=0, busy=false, hideT=null;   // step = số khách đã phục vụ
    let who = prog.who || pick(SK_GUESTS)[0];
    const gName = e => { const g=SK_GUESTS.find(x=>x[0]===e) || SK_GUESTS[0]; return tr(g[1], g[2]); };
    const save=()=>ctx.save({step:k, order, who});
    const peekMs = lv===0 ? 0 : lv<=2 ? 6000 : 4000;
    const showCard=ms=>{ card.classList.remove('hid'); clearTimeout(hideT); if(peekMs) hideT=setTimeout(()=>card.classList.add('hid'), ms||peekMs); };
    ctx.off.push(()=>clearTimeout(hideT));
    cover.onclick=()=>{ sfx.tap(); showCard(2500); say(tr('Bé nhìn kĩ phiếu nhé!','Look at the order!')); };
    const markCard=()=>[...cardIn.children].forEach((c,i)=>c.classList.toggle('ok', i<done));
    function newGuest(fresh){
      done=0; miss=0; busy=false; pile.innerHTML=''; cardIn.innerHTML='';
      if(fresh){ order=skOrder(sh, lv); who=pick(SK_GUESTS.filter(x=>x[0]!==who))[0]; }
      order.forEach(id=>cardIn.appendChild(skLayer(id)));
      guest.textContent=who; guest.classList.remove('eat'); animateOnce(guest, 'sk-in');
      count.textContent=`${k+1} / ${N}`;
      markCard(); showCard(); save();
      later(()=>say(ctx.seen ? tr(`Bánh của bạn ${gName(who)} đây. Bé xếp giống phiếu nhé!`, `Here is ${gName(who)}'s order. Copy it!`) : tr(`Bạn ${gName(who)} muốn một chiếc bánh như trong phiếu. Bé xếp từ dưới lên nhé!`, `${gName(who)} wants this order. Stack it from the bottom up!`)), 300);
    }
    // khay: mỗi loại lớp bánh một nút (chạm để thêm, không hết hàng)
    const kinds=[...new Set([...(sh.first?[sh.first]:[]), ...sh.mid, ...(sh.last?[sh.last]:[])])];
    const btns=shuffle(kinds.slice()).map(id=>{ const b=el('button','sk-pick'); b.appendChild(skLayer(id)); b.dataset.id=id; b.setAttribute('aria-label', skName(id)); tray.appendChild(b); return b; });
    const clearHint=()=>{ btns.forEach(b=>b.classList.remove('fe-hint')); Hand.clear(); };
    function add(b){
      if(busy) return; const id=b.dataset.id, want=order[done];
      if(id===want){
        clearHint(); miss=0; const L=skLayer(id, 'drop'); pile.appendChild(L); done++; markCard(); sfx.drop(); say(skName(id));
        if(done===order.length){ busy=true; clearTimeout(hideT); card.classList.remove('hid');
          later(()=>{ guest.classList.add('eat'); sfx.good(); burstAt(pile, 12); say(tr(`Ngon quá! Cảm ơn bé!`, 'Yummy! Thank you!')); }, 500);
          later(()=>{ k++; if(k>=N){ ctx.done(tr('Bé đã bán hết bánh cho các bạn rồi!','You served every customer!')); } else newGuest(true); }, 2400); }
        return;
      }
      miss++; sfx.tap(); animateOnce(b, 'mg-no');
      if(miss===1) say(tr(`Đó là ${skName(id)}. Bé xem lại phiếu nhé!`, `That's the ${skName(id)}. Check the order!`));
      else { say(tr(`Lớp tiếp theo là ${skName(want)}.`, `Next is the ${skName(want)}.`)); showCard(2500); }
      if(miss>=3){ const ok=btns.find(x=>x.dataset.id===want); ok.classList.add('fe-hint'); Hand.tap(ok, {ms:2500}); }
    }
    btns.forEach(b=>b.onclick=()=>add(b));
    newGuest(!ctx.prog);
    Mini.idle(ctx, n=>{ if(busy) return false; if(n===1){ showCard(4000); say(tr('Bé xếp bánh giống phiếu, từ dưới lên nhé!','Copy the order, from the bottom up!')); } else Hand.tap(btns.find(x=>x.dataset.id===order[done]), {ms:3000}); });
    // kiểm thử: xếp đúng n lớp (bỏ trống = hết đơn hiện tại)
    stage.__auto=async n=>{ const m=n==null ? order.length-done : n; for(let i=0;i<m && done<order.length;i++){ btns.find(b=>b.dataset.id===order[done]).click(); await mwait(120); } };
    stage.__order=()=>({order:order.slice(), done, k});
  });
}
GAMES.stack = {ic:'🍔', vi:'Quầy bánh', en:'Stack shop', bg:'#d9a87b', start:startStack, mascot:false};
