'use strict';
/* =========================================================
   🙈 TRỐN TÌM (cửa Đóng vai, bản 111) – các bạn thú trốn trong phòng, trong vườn…
   Gấu nói gợi ý chỗ trốn ("Bạn mèo trốn DƯỚI gầm giường"), bé chạm đúng chỗ để tìm.
   Tập từ chỉ vị trí: trong, dưới, sau, trên (lĩnh vực nhận thức – định hướng không gian của mầm non).
   Chạm nhầm: chỗ đó mở ra chỉ có một món đồ (quả bóng, chiếc tất…), gấu nhắc lại gợi ý; nhầm 3 lần thì bàn tay chỉ.
   Chơi tự do theo Mini.run: không lượt / sao / rương, lưu chỗ đang chơi dở.
   Chỗ trốn: k = 'in' (nhấc lên), 'under' (bạn thú ló ra phía dưới), 'behind' (dịch sang bên), 'on' (ló lên trên đỉnh).
   ========================================================= */
const HS_PETS = [['🐱','mèo','the kitty'],['🐶','cún','the puppy'],['🐰','thỏ','the bunny'],['🐻','gấu','the teddy bear'],['🐥','gà con','the chick'],
  ['🐼','gấu trúc','the panda'],['🦊','cáo','the fox'],['🐹','chuột hamster','the hamster'],['🐸','ếch','the frog'],['🐵','khỉ','the monkey'],['🐨','gấu túi','the koala'],['🐷','heo','the piggy']];
const HS_JUNK = [['⚽','quả bóng','a ball'],['🧦','chiếc tất','a sock'],['🍪','cái bánh quy','a cookie'],['🎈','quả bóng bay','a balloon'],['📚','mấy quyển sách','some books'],
  ['🍂','chiếc lá khô','a dry leaf'],['🧸','con gấu bông','a teddy'],['🔑','chiếc chìa khoá','a key'],['🍎','quả táo','an apple'],['🎀','chiếc nơ','a bow']];
const HS_SCENES = [
  {id:'bedroom', ic:'🛏️', vi:'Phòng ngủ', en:'Bedroom', bg:'hs-bg-room',
    spots:[{e:'', c:'hs-closet', k:'in', ph:['trong tủ quần áo','in the wardrobe'], x:4, y:14, w:20, h:58},
           {e:'🛏️', k:'under', ph:['dưới gầm giường','under the bed'], x:27, y:40, w:30, h:34},
           {e:'', c:'hs-curtain', k:'behind', ph:['sau rèm cửa','behind the curtain'], x:62, y:6, w:16, h:52},
           {e:'📦', k:'in', ph:['trong hộp đồ chơi','in the toy box'], x:62, y:64, w:16, h:24},
           {e:'🧺', k:'in', ph:['trong giỏ quần áo','in the laundry basket'], x:82, y:66, w:15, h:22},
           {e:'🛋️', k:'behind', ph:['sau ghế sô-pha','behind the sofa'], x:80, y:28, w:18, h:30}]},
  {id:'garden', ic:'🌳', vi:'Khu vườn', en:'Garden', bg:'hs-bg-garden',
    spots:[{e:'🌳', k:'on', ph:['trên cây','up in the tree'], x:3, y:6, w:28, h:66},
           {e:'🌲', k:'behind', ph:['sau cây thông','behind the pine tree'], x:33, y:22, w:16, h:46},
           {e:'⛺', k:'in', ph:['trong lều','in the tent'], x:52, y:40, w:24, h:34},
           {e:'🚗', k:'in', ph:['trong ô tô','in the car'], x:76, y:50, w:22, h:24},
           {e:'🌻', k:'behind', ph:['sau cây hoa hướng dương','behind the sunflower'], x:34, y:70, w:14, h:26},
           {e:'🧺', k:'in', ph:['trong giỏ','in the basket'], x:12, y:76, w:14, h:20}]},
  {id:'kitchen', ic:'🍳', vi:'Nhà bếp', en:'Kitchen', bg:'hs-bg-kitchen',
    spots:[{e:'', c:'hs-closet hs-cup', k:'in', ph:['trong tủ bếp','in the cupboard'], x:4, y:10, w:22, h:40},
           {e:'', c:'hs-table', k:'under', ph:['dưới gầm bàn','under the table'], x:30, y:46, w:34, h:36},
           {e:'🍲', k:'in', ph:['trong nồi','in the pot'], x:38, y:30, w:14, h:16},
           {e:'💺', k:'under', ph:['dưới ghế','under the chair'], x:68, y:52, w:14, h:32},
           {e:'🚪', k:'behind', ph:['sau cánh cửa','behind the door'], x:82, y:14, w:16, h:62},
           {e:'🧺', k:'in', ph:['trong giỏ rau','in the vegetable basket'], x:6, y:70, w:16, h:22}]},
  {id:'park', ic:'🎠', vi:'Công viên', en:'Park', bg:'hs-bg-garden',
    spots:[{e:'🌳', k:'on', ph:['trên cây','up in the tree'], x:70, y:4, w:28, h:62},
           {e:'🚌', k:'in', ph:['trong xe buýt','in the bus'], x:2, y:50, w:30, h:30},
           {e:'⛲', k:'behind', ph:['sau đài phun nước','behind the fountain'], x:36, y:34, w:22, h:34},
           {e:'🎠', k:'on', ph:['trên ngựa gỗ','on the carousel horse'], x:6, y:10, w:22, h:36},
           {e:'🏰', k:'in', ph:['trong lâu đài','in the castle'], x:52, y:62, w:20, h:30},
           {e:'🌷', k:'behind', ph:['sau khóm hoa','behind the flowers'], x:78, y:72, w:16, h:22}]}
];
/* bản 335 (DT2): chỗ trốn khi máy dọc – xếp hai, ba tầng, [x,y,w,h] bằng u (khung 100×125u) */
const HS_TALL = {
  bedroom:[[3,8,29,66],[3,80,42,38],[70,6,27,46],[49,86,23,30],[75,88,23,28],[62,54,36,30]],
  garden:[[2,4,44,62],[56,8,30,54],[3,70,40,32],[50,66,46,32],[62,101,24,23],[20,103,24,21]],
  kitchen:[[3,6,38,40],[3,76,50,44],[16,53,24,23],[56,78,20,40],[68,6,29,66],[78,92,20,28]],
  park:[[56,4,42,62],[2,56,48,32],[54,69,40,31],[4,6,42,42],[6,91,40,32],[58,102,28,22]]
};
function startHide(stage){
  return Mini.run(stage, 'hide', HS_SCENES, ctx=>{
    const sc=ctx.sc, lv=Mini.lv(), nPets = lv===0 ? 2 : 3;
    const root=el('div','mg hs'), wrap=el('div','mg-wrap'), board=el('div','mg-board hs-board '+sc.bg), bar=el('div','mg-tray hs-bar');
    root.append(Mini.head(ctx, `${sc.ic} ${tr(sc.vi, sc.en)}`), wrap, bar); wrap.appendChild(board); stage.appendChild(root);
    ctx.off.push(Mini.fit(wrap, board, 4/3, {tall:Mini.TALL}));
    board.appendChild(el('div','hs-floor'));
    const prog=ctx.prog||{};
    // ai trốn ở đâu (giữ nguyên khi làm tiếp)
    const hide = prog.hide || (()=>{ const ps=shuffle(HS_PETS.map((p,i)=>i)).slice(0,nPets), ss=shuffle(sc.spots.map((s,i)=>i)).slice(0,nPets); return ps.map((p,i)=>[p, ss[i]]); })();
    let found = Math.min(prog.step||0, hide.length), miss=0, busy=false;
    const save=()=>ctx.save({step:found, hide});
    const ph = s => tr(s.ph[0], s.ph[1]), petN = i => tr(HS_PETS[i][1], HS_PETS[i][2]);
    const spots=sc.spots.map((s,si)=>{
      const b=el('button','hs-spot hs-'+s.k); b.style.left=s.x+'%'; b.style.top=s.y+'%'; b.style.width=s.w+'%'; b.style.height=s.h+'%'; b.si=si; b.style.setProperty('--fs', Math.min(s.h*0.68, s.w*0.92).toFixed(1));   // emoji vừa khít ô: cao theo h (khung 4:3), không rộng quá w
      b.setAttribute('aria-label', ph(s));
      const pet=el('span','hs-pet'), cov=el('span','hs-cover'+(s.c?' '+s.c:''), s.e||'');
      b.append(pet, cov); b.pet=pet; board.appendChild(b); return b;
    });
    const tl=HS_TALL[sc.id]; Mini.tallLay(board, spots, tl);
    Mini.onTall(board, on=>spots.forEach((b,i)=>{ const s=sc.spots[i], v=tl[i]; b.style.setProperty('--fs', (on ? Math.min(v[3]*0.9, v[2]*0.92) : Math.min(s.h*0.68, s.w*0.92)).toFixed(1)); }));
    // các bạn đã tìm được thì đứng cạnh chỗ trốn
    const showFound=(i, quiet)=>{ const [p, si]=hide[i], b=spots[si]; b.pet.textContent=HS_PETS[p][0]; b.classList.add('open','got'); if(!quiet){ burstAt(b, 12); sfx.good(); } };
    for(let i=0;i<found;i++) showFound(i, true);
    // hàng dưới: các bạn cần tìm (đã tìm thì sáng lên)
    const chips=hide.map(([p],i)=>{ const c=el('div','hs-chip'+(i<found?' ok':''), i<found ? HS_PETS[p][0] : '❔'); bar.appendChild(c); return c; });
    const ask=()=>{ if(found>=hide.length) return; const [p, si]=hide[found]; chips[found].textContent=HS_PETS[p][0]; chips[found].classList.add('cur');
      if(ctx.seen){ say(tr(`Bạn ${petN(p)} trốn ở ${ph(sc.spots[si])}.`, `${petN(p)[0].toUpperCase()+petN(p).slice(1)} is ${ph(sc.spots[si])}.`)); return; }
      say(tr(`Bạn ${petN(p)} đang trốn ở ${ph(sc.spots[si])}. Bé tìm giúp nhé!`, `${petN(p)[0].toUpperCase()+petN(p).slice(1)} is hiding ${ph(sc.spots[si])}. Can you find it?`)); };
    spots.forEach(b=>b.onclick=()=>{
      if(busy || found>=hide.length || b.classList.contains('got')) return;
      const [p, si]=hide[found];
      if(b.si===si){
        busy=true; Hand.clear(); spots.forEach(x=>x.classList.remove('fe-hint')); miss=0;
        showFound(found, false); chips[found].classList.remove('cur'); chips[found].classList.add('ok'); found++; save();
        say(tr(`A, tìm thấy bạn ${petN(p)} ở ${ph(sc.spots[si])} rồi!`, `Found ${petN(p)} ${ph(sc.spots[si])}!`));
        later(()=>{ busy=false; if(found>=hide.length) ctx.done(tr('Bé tìm được tất cả các bạn rồi!','You found everyone!')); else ask(); }, 2200);
        return;
      }
      // chỗ không có ai: mở ra thấy một món đồ, rồi đóng lại
      miss++; busy=true; const j=pick(HS_JUNK); b.pet.textContent=j[0]; b.classList.add('open','junk'); sfx.boing && sfx.boing();
      say(tr(`${ph(sc.spots[b.si])[0].toUpperCase()+ph(sc.spots[b.si]).slice(1)} chỉ có ${j[1]} thôi. Bạn ${petN(p)} trốn ở ${ph(sc.spots[si])} cơ!`,
             `Only ${j[2]} ${ph(sc.spots[b.si])}. ${petN(p)[0].toUpperCase()+petN(p).slice(1)} is ${ph(sc.spots[si])}!`));
      later(()=>{ b.classList.remove('open','junk'); b.pet.textContent=''; busy=false;
        if(miss>=3){ spots[si].classList.add('fe-hint'); Hand.tap(spots[si], {ms:3000}); } }, 1600);
    });
    stage.__auto=async()=>{ if(found<hide.length){ spots[hide[found][1]].click(); await mwait(100); } };
    stage.__hide=()=>({hide:hide.map(([p,si])=>[HS_PETS[p][0], si]), found});
    later(ask, 500);
    Mini.idle(ctx, n=>{ if(busy || found>=hide.length) return false; if(n===1) ask(); else Hand.tap(spots[hide[found][1]], {ms:3000}); });
  });
}
GAMES.hide = {ic:'🙈', vi:'Trốn tìm', en:'Hide and seek', bg:'#8fb3c9', start:startHide, mascot:false};
