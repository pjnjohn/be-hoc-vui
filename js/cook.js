'use strict';
/* =========================================================
   🍳 BẾP CỦA BÉ – nấu theo từng bước: cho nguyên liệu (đếm), đổ, cắt (vuốt), khuấy (xoay tay), nấu/nướng/xay, mời bạn ăn
   Mỗi món = 1 lượt (xong thì mở rương). Đồ "nghịch" lẫn trong khay (chiếc tất…) cho vào thì bạn gấu bật cười.
   ========================================================= */
/* [tiếng Việt kèm loại từ, tiếng Anh số ít, số nhiều] */
const CKN = {
  '🥚':['quả trứng','egg','eggs'], '🍓':['quả dâu','strawberry','strawberries'], '🍌':['quả chuối','banana','bananas'],
  '🍎':['quả táo','apple','apples'], '🍇':['quả nho','grape','grapes'], '🍊':['quả cam','orange','oranges'], '🍋':['quả chanh','lemon','lemons'],
  '🍅':['quả cà chua','tomato','tomatoes'], '🧀':['miếng phô mai','piece of cheese','pieces of cheese'], '🍄':['cây nấm','mushroom','mushrooms'],
  '🥬':['cây rau cải','leaf of greens','greens'], '🍤':['con tôm','shrimp','shrimps'], '🍚':['bát cơm','bowl of rice','bowls of rice'],
  '🥕':['củ cà rốt','carrot','carrots'], '🍞':['lát bánh mì','slice of bread','slices of bread'], '🍫':['miếng sô-cô-la','piece of chocolate','pieces of chocolate'],
  '🎃':['quả bí đỏ','pumpkin','pumpkins'], '🥔':['củ khoai tây','potato','potatoes'], '🍦':['viên kem','scoop of ice cream','scoops of ice cream'], '🍒':['quả anh đào','cherry','cherries'],
  '🍪':['cái bánh quy','cookie','cookies'], '🧂':['chút muối','salt','salt'], '🍉':['miếng dưa hấu','watermelon','watermelon'], '🥥':['quả dừa','coconut','coconuts'], '🥒':['quả dưa chuột','cucumber','cucumbers'],
  '🌽':['bắp ngô','corn','corn'], '🍜':['vắt mì','noodles','noodles'], '🍯':['thìa mật ong','honey','honey'], '🥭':['quả xoài','mango','mangoes'],
  '🧦':['chiếc tất','sock','socks'], '👟':['chiếc giày','shoe','shoes'], '🔑':['chìa khóa','key','keys'], '🧸':['gấu bông','teddy bear','teddy bears'], '📕':['quyển sách','book','books']
};
const ckName = (e, n=1) => { const x=CKN[e]; if(!x) return ''; return LANG==='en' ? (n>1 ? x[2] : x[1]) : x[0]; };
const CK_SILLY = ['🧦','👟','🔑','🧸','📕','🎈'];
CKN['🎈']=['quả bóng bay','balloon','balloons']; CKN['🍯']=['thìa mật ong','honey','honey'];
const CK_VESSEL = {bowl:['bát','bowl'], pot:['nồi','pot'], pan:['chảo','pan'], glass:['cốc','glass'], tray:['khay','tray'], plate:['đĩa','plate']};
const CK_FRIENDS = [['🐻','bạn gấu','Bear'],['🐰','bạn thỏ','Bunny'],['🐼','bạn gấu trúc','Panda'],['🐱','bạn mèo','Kitty'],['🐶','bạn cún','Puppy'],['🦊','bạn cáo','Fox'],['🐨','bạn gấu túi','Koala'],['🐷','bạn heo','Piggy'],['🐸','bạn ếch','Froggy'],['🐵','bạn khỉ','Monkey']];
/* bước: add {e,n} · pour {e (chai), vi,en, c (màu), lv (mức %)} · cut {e, n (số nhát)} · stir {c (màu sau khi khuấy)} · heat {a: stove|oven|blender, to (thành món)} */
const RECIPES = [
  {id:'cake', ic:'🎂', vi:'Bánh kem dâu', en:'Strawberry cake', v:'bowl', steps:[
    {k:'add', e:'🥚', n:2}, {k:'pour', e:'🥛', vi:'sữa', en:'milk', c:'#f6efe2', lv:35}, {k:'add', e:'🍯', n:1}, {k:'stir', c:'#f1dcae'},
    {k:'heat', a:'oven', to:'🎂'}, {k:'add', e:'🍓', n:3}]},
  {id:'salad', ic:'🥗', vi:'Sa-lát trái cây', en:'Fruit salad', v:'bowl', steps:[
    {k:'cut', e:'🍌', n:2}, {k:'cut', e:'🍎', n:2}, {k:'add', e:'🍇', n:4}, {k:'add', e:'🍓', n:2}, {k:'pour', e:'🥛', vi:'sữa chua', en:'yogurt', c:'#fbf6ee', lv:30}, {k:'stir'}]},
  {id:'juice', ic:'🍹', vi:'Nước cam', en:'Orange juice', v:'glass', steps:[
    {k:'cut', e:'🍊', n:2, c:'#f5c58a', lv:45}, {k:'add', e:'🍊', n:2, c:'#f3bb7a', lv:65}, {k:'add', e:'🍋', n:1}, {k:'stir', c:'#f3bd80'}]},
  {id:'pizza', ic:'🍕', vi:'Bánh pizza', en:'Pizza', v:'tray', steps:[
    {k:'pour', e:'🥫', vi:'sốt cà chua', en:'tomato sauce', c:'#e2a493', lv:30}, {k:'add', e:'🧀', n:3}, {k:'add', e:'🍄', n:3}, {k:'add', e:'🌽', n:3}, {k:'heat', a:'oven', to:'🍕'}]},
  {id:'noodle', ic:'🍜', vi:'Mì nước', en:'Noodle soup', v:'pot', steps:[
    {k:'pour', e:'💧', vi:'nước', en:'water', c:'#cfe3ee', lv:60}, {k:'heat', a:'stove'}, {k:'add', e:'🍜', n:1}, {k:'add', e:'🥚', n:1}, {k:'add', e:'🥬', n:2}, {k:'add', e:'🍤', n:3}, {k:'stir', c:'#ecd9b4'}]},
  {id:'friedrice', ic:'🍛', vi:'Cơm rang trứng', en:'Egg fried rice', v:'pan', steps:[
    {k:'heat', a:'stove'}, {k:'add', e:'🍚', n:1}, {k:'add', e:'🥚', n:2}, {k:'cut', e:'🥕', n:2}, {k:'add', e:'🌽', n:3}, {k:'stir', c:'#f2e0a8'}]},
  {id:'smoothie', ic:'🥤', vi:'Sinh tố dâu', en:'Strawberry smoothie', v:'glass', steps:[
    {k:'add', e:'🍓', n:4}, {k:'add', e:'🍌', n:1}, {k:'pour', e:'🥛', vi:'sữa', en:'milk', c:'#f6efe2', lv:55}, {k:'heat', a:'blender', c:'#efbcc4'}]},
  {id:'sandwich', ic:'🥪', vi:'Bánh mì kẹp', en:'Sandwich', v:'plate', steps:[
    {k:'add', e:'🍞', n:1}, {k:'add', e:'🥬', n:1}, {k:'cut', e:'🍅', n:2}, {k:'add', e:'🧀', n:1}, {k:'cut', e:'🥒', n:2}, {k:'add', e:'🍞', n:1}]},
  {id:'cookie', ic:'🍪', vi:'Bánh quy sô-cô-la', en:'Chocolate cookies', v:'bowl', steps:[
    {k:'add', e:'🥚', n:1}, {k:'add', e:'🍯', n:1}, {k:'pour', e:'🥛', vi:'sữa', en:'milk', c:'#f6efe2', lv:30}, {k:'add', e:'🍫', n:3}, {k:'stir', c:'#e4c8a4'}, {k:'heat', a:'oven', to:'🍪'}]},
  {id:'soup', ic:'🍲', vi:'Canh bí đỏ', en:'Pumpkin soup', v:'pot', steps:[
    {k:'cut', e:'🎃', n:2}, {k:'cut', e:'🥕', n:2}, {k:'add', e:'🥔', n:2}, {k:'pour', e:'💧', vi:'nước', en:'water', c:'#cfe3ee', lv:60}, {k:'heat', a:'stove'}, {k:'stir', c:'#f0c08c'}]},
  {id:'sundae', ic:'🍨', vi:'Ly kem', en:'Ice cream sundae', v:'glass', steps:[
    {k:'add', e:'🍦', n:3}, {k:'pour', e:'🍫', vi:'sốt sô-cô-la', en:'chocolate sauce', c:'#c09a85', lv:25}, {k:'add', e:'🍒', n:1}, {k:'add', e:'🍪', n:2}]},
  {id:'egg', ic:'🍳', vi:'Trứng ốp la', en:'Fried eggs', v:'pan', steps:[
    {k:'heat', a:'stove'}, {k:'add', e:'🥚', n:2}, {k:'add', e:'🧂', n:1}, {k:'cut', e:'🍅', n:2}]},
  {id:'che', ic:'🍧', vi:'Chè hoa quả', en:'Fruit dessert', v:'glass', steps:[
    {k:'cut', e:'🍉', n:2}, {k:'cut', e:'🥭', n:2}, {k:'pour', e:'🥥', vi:'nước cốt dừa', en:'coconut milk', c:'#f8f4ea', lv:45}, {k:'add', e:'🍓', n:3}, {k:'stir'}]},
  {id:'corn', ic:'🌽', vi:'Ngô luộc', en:'Boiled corn', v:'pot', steps:[
    {k:'pour', e:'💧', vi:'nước', en:'water', c:'#cfe3ee', lv:60}, {k:'add', e:'🌽', n:3}, {k:'add', e:'🧂', n:1}, {k:'heat', a:'stove'}]},
  {id:'yogurt', ic:'🥛', vi:'Sữa chua hoa quả', en:'Fruit yogurt', v:'bowl', steps:[
    {k:'pour', e:'🥛', vi:'sữa chua', en:'yogurt', c:'#fbf6ee', lv:45}, {k:'add', e:'🍇', n:4}, {k:'cut', e:'🍌', n:2}, {k:'pour', e:'🍯', vi:'mật ong', en:'honey', c:'#f3dc9c', lv:52}, {k:'stir', c:'#f1e6d0'}]},
  {id:'lab', ic:'🧪', vi:'Bếp thử nghiệm', en:'Kitchen lab', lab:true, steps:[]}   // MH3 (bản 300): js/cooklab.js
];
const CK_HEAT = {stove:['🔥','Bật bếp','Turn on'], oven:['♨️','Cho vào lò','Bake'], blender:['🌀','Bấm xay','Blend']};
function startCook(stage){
  return Mini.run(stage, 'cook', RECIPES, ctx=>{
    if(ctx.sc.lab) return startCookLab(stage, ctx);
    const R=ctx.sc, lv=Mini.lv(), s0=session, alive=()=>session===s0 && stage.isConnected;
    const vn=tr(...CK_VESSEL[R.v]);
    const root=el('div','mg mg-cook'), head=Mini.head(ctx, `${R.ic} ${tr(R.vi, R.en)}`), chips=el('div','ck-steps');
    const wrap=el('div','mg-wrap'), board=el('div','mg-board ck-board'), tray=el('div','mg-tray');
    root.append(head, chips, wrap, tray); wrap.appendChild(board); stage.appendChild(root);
    ctx.off.push(Mini.fit(wrap, board));
    board.appendChild(el('div','mg-shape ck-counter'));
    const vessel=el('div','ck-vessel k-'+R.v), fill=el('div','ck-fill'), bits=el('div','ck-bits'), res=el('div','ck-res'), badge=el('div','ck-badge');
    const inner=el('div','ck-in'); inner.append(fill, bits, res); vessel.appendChild(inner); board.append(vessel, badge);
    const chipEls=R.steps.map(st=>{ const ic = st.k==='cut' ? '🔪' : st.k==='stir' ? '🥄' : st.k==='heat' ? CK_HEAT[st.a][0] : st.e; const c=el('span','ck-chip', ic); chips.appendChild(c); return c; });
    chips.appendChild(el('span','ck-chip', '😋')); chipEls.push(chips.lastChild);
    const setFill=(c, lvl)=>{ if(c) fill.style.background=c; if(lvl!=null) fill.style.height=lvl+'%'; };
    const addBit=(e, x, y, r)=>{ const b=el('span','ck-bit', e); b.e=e; b.x=x??18+Math.random()*64; b.y=y??18+Math.random()*50; b.r=r??rnd(50)-25;
      b.style.left=b.x+'%'; b.style.top=b.y+'%'; b.style.rotate=b.r+'deg'; bits.appendChild(b); };
    /* lưu tiến độ sau mỗi bước: bước tiếp theo + những gì đang có trong nồi/bát */
    const saveAt=i=>ctx.save({step:i, fc:fill.style.background||'', fh:fill.style.height||'', res:res.textContent, bits:[...bits.children].map(b=>[b.e, Math.round(b.x), Math.round(b.y), b.r])});
    const restore=p=>{ if(p.fc) fill.style.background=p.fc; if(p.fh) fill.style.height=p.fh; if(p.res){ res.textContent=p.res; vessel.classList.add('done'); }
      (p.bits||[]).forEach(([e,x,y,r])=>addBit(e,x,y,r)); };
    let cue=null;   // MH3: việc đang chờ bé làm {t: lời ngắn, hand: bàn tay chỉ}
    const brief=t=>{ const m=t.match(/^[^.!?]+[.!?]/); return m ? m[0] : t; };
    const prompt=(vi, en, more='')=>{ const t=tr(vi, en); say((ctx.seen ? brief(t) : t)+more); cue={t, hand:null}; };
    Mini.idle(ctx, n=>{ if(!cue || !cue.hand) return false; if(n===1) say(cue.t); else cue.hand(); });
    const trayClear=()=>{ tray.innerHTML=''; };

    function stepAdd(st){ return new Promise(done=>{
      const n = lv===0 ? Math.min(st.n, 3) : st.n;
      const spare = lv===0 ? 0 : (n>1 ? 2 : 1);
      const silly = pick(CK_SILLY);
      const list = shuffle([...Array(n+spare).fill(st.e), silly]);
      const own=Math.min(n, Mini.basket.n(st.e)); let got=0;   // MH2: quả bé hái ở Vườn được dùng trước
      badge.textContent=`0 / ${n}`; badge.classList.toggle('on', n>1);
      const nm=ckName(st.e, n);
      prompt(n>1 ? `Cho ${n} ${nm} vào ${vn} nhé!` : `Cho ${nm} vào ${vn} nhé!`, n>1 ? `Put ${n} ${nm} in the ${vn}!` : `Put the ${nm} in the ${vn}!`, own ? Mini.basket.line(st.e) : '');
      const put=it=>{
        if(it.locked || got>=n) return;
        if(it.e!==st.e){ sfx.giggle && sfx.giggle(); animateOnce(it, 'mg-no'); it.style.transform='';
          say(tr(`Ơ! ${ckName(it.e)} không ăn được đâu! Hi hi!`, `Oops! You can't eat a ${ckName(it.e)}! Hee hee!`)); return; }
        if(!it.classList.contains('ck-own')){ const m=tray.querySelector('.ck-own'); if(m) m.classList.remove('ck-own'); }
        it.locked=true; it.remove(); got++; addBit(st.e); sfx.pop(); animateOnce(vessel, 'mg-pop'); 
        badge.textContent=`${got} / ${n}`; if(n>1) say(String(got));
        if(st.c || st.lv) setFill(st.c, st.lv ? Math.round(st.lv*got/n) : null);
        if(got>=n){ cue=null; trayClear(); badge.classList.remove('on'); later(()=>{ if(own) Mini.basket.take(st.e, own); done(); }, n>1 ? 700 : 350); }
      };
      let mk=own; list.forEach((e,i)=>{ const it=el('div','mg-item', e); it.e=e; if(e===st.e && mk>0){ mk--; it.classList.add('ck-own'); } it.style.animationDelay=(i*0.05)+'s'; tray.appendChild(it);
        Mini.drag(it, {targets:()=>[vessel], onOk:()=>put(it), onBad:()=>{}, onMiss:()=>{}}); it.onclick=()=>put(it); });
      cue.hand=()=>Hand.drag([...tray.querySelectorAll('.mg-item')].find(x=>x.e===st.e), vessel);
      stage.__step=async()=>{ for(const it of [...tray.querySelectorAll('.mg-item')]){ if(it.e===st.e && !it.locked){ Mini.autoDrag(it, vessel); await mwait(120); } } };
    }); }

    function stepPour(st){ return new Promise(done=>{
      const b=el('div','mg-item ck-bottle', st.e); tray.appendChild(b);
      prompt(`Đổ ${st.vi} vào ${vn} nào!`, `Pour the ${st.en} into the ${vn}!`);
      let poured=false;
      cue.hand=()=>Hand.drag(b, vessel);
      const go=()=>{ if(poured) return; poured=true; cue=null; b.locked=true; b.remove();
        const pb=el('div','ck-pour', st.e), stream=el('div','ck-stream'); stream.style.background=st.c; board.append(pb, stream);
        sfx.whoosh(); setFill(st.c, st.lv);
        setTimeout(()=>{ pb.remove(); stream.remove(); }, 1300); later(done, 1400); };
      Mini.drag(b, {targets:()=>[vessel], onOk:go, onMiss:()=>{}}); b.onclick=go;
      stage.__step=async()=>{ Mini.autoDrag(b, vessel); };
    }); }

    function stepCut(st){ return new Promise(done=>{
      const need = lv===0 ? Math.min(st.n, 2) : st.n;
      const cb=el('div','ck-cutboard'), food=el('div','ck-food', st.e), knife=el('div','ck-knife','🔪');
      const own=Mini.basket.n(st.e)>0; if(own) cb.classList.add('ck-own');
      cb.append(food, knife); board.appendChild(cb);
      prompt(`Cắt ${ckName(st.e)} nào! Bé vuốt ngang qua nhé!`, `Cut the ${ckName(st.e)}! Swipe across it!`, own ? Mini.basket.line(st.e) : '');
      cue.hand=()=>Hand.drag(knife, food);
      let cuts=0, sx=0, sy=0, down=false;
      cb.addEventListener('pointerdown', e=>{ e.preventDefault(); down=true; sx=e.clientX; sy=e.clientY; try{ cb.setPointerCapture(e.pointerId); }catch(_){} });
      cb.addEventListener('pointermove', e=>{ if(!down) return; const r=cb.getBoundingClientRect(); knife.style.left=((e.clientX-r.left)/r.width*100)+'%'; knife.style.top=((e.clientY-r.top)/r.height*100)+'%'; });
      const up=e=>{ if(!down) return; down=false; const r=food.getBoundingClientRect(), dx=Math.abs(e.clientX-sx), dy=Math.abs(e.clientY-sy);
        if(Math.max(dx, dy) < r.width*0.35 || cuts>=need) return;
        cuts++; noise(0.12,'highpass',3000,0.16); const ln=el('div','ck-cut'); ln.style.left=(20+60*cuts/(need+1))+'%'; cb.appendChild(ln);
        animateOnce(food, 'mg-pop');
        if(cuts>=need){ cue=null; food.classList.add('pieces'); food.innerHTML=`<span>${st.e}</span><span>${st.e}</span><span>${st.e}</span>`;
          later(()=>{ cb.classList.add('gone'); for(let i=0;i<3;i++) addBit(st.e); sfx.drop(); if(st.c || st.lv) setFill(st.c, st.lv); }, 700);
          later(()=>{ cb.remove(); if(own) Mini.basket.take(st.e, 1); done(); }, 1300); } };
      cb.addEventListener('pointerup', up); cb.addEventListener('pointercancel', up);
      stage.__step=async()=>{ for(let i=0;i<need;i++){ const r=food.getBoundingClientRect(), y=r.top+r.height/2;
        Mini.fire(cb,'pointerdown',r.left-4,y); Mini.fire(cb,'pointermove',r.left+r.width/2,y); Mini.fire(cb,'pointerup',r.right+4,y); await mwait(120); } };
    }); }

    function stepStir(st){ return new Promise(done=>{
      const spoon=el('div','ck-spoon','🥄'), bar=el('div','ck-prog'), barIn=el('i'); bar.appendChild(barIn); vessel.appendChild(spoon); board.appendChild(bar);
      prompt('Khuấy đều nào! Bé xoay tay trong ' + vn + ' nhé!', `Stir it! Move your finger round and round in the ${vn}!`);
      cue.hand=()=>Hand.drag(spoon, bar);
      let dist=0, last=null, fin=false; const need=()=>vessel.getBoundingClientRect().width*(lv===0 ? 3 : 4.5);
      const mv=e=>{ if(fin) return; const r=vessel.getBoundingClientRect();
        spoon.style.left=Math.max(10, Math.min(90, (e.clientX-r.left)/r.width*100))+'%'; spoon.style.top=Math.max(5, Math.min(80, (e.clientY-r.top)/r.height*100))+'%';
        if(last){ dist+=Math.hypot(e.clientX-last.x, e.clientY-last.y); }
        last={x:e.clientX, y:e.clientY}; const p=Math.min(1, dist/need()); barIn.style.width=(p*100)+'%';
        vessel.classList.add('stirring'); bits.style.rotate=(dist/3)+'deg';
        if(dist % 120 < 14) tone(500+rnd(200), 0.05, 'sine', 0, 0.06);
        if(p>=1){ fin=true; cue=null; vessel.classList.remove('stirring'); if(st.c) setFill(st.c); sfx.sparkle(); spoon.remove(); later(()=>{ bar.remove(); done(); }, 600); } };
      vessel.addEventListener('pointerdown', e=>{ e.preventDefault(); last={x:e.clientX, y:e.clientY}; try{ vessel.setPointerCapture(e.pointerId); }catch(_){} vessel.__on=true; });
      vessel.addEventListener('pointermove', e=>{ if(vessel.__on) mv(e); });
      const up=()=>{ vessel.__on=false; last=null; vessel.classList.remove('stirring'); };
      vessel.addEventListener('pointerup', up); vessel.addEventListener('pointercancel', up);
      stage.__step=async()=>{ const r=vessel.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2, rr=r.width*0.3;
        Mini.fire(vessel,'pointerdown',cx+rr,cy); for(let a=0;a<60 && !fin;a++) Mini.fire(vessel,'pointermove',cx+rr*Math.cos(a/3),cy+rr*0.5*Math.sin(a/3)); Mini.fire(vessel,'pointerup',cx,cy); };
    }); }

    function stepHeat(st){ return new Promise(done=>{
      const [ic, vi, en]=CK_HEAT[st.a]; const btn=el('button','ck-heatbtn', `${ic} ${tr(vi, en)}`); tray.appendChild(btn);
      prompt(st.a==='oven' ? 'Cho vào lò nướng nào! Bé bấm nút nhé!' : st.a==='blender' ? 'Bấm nút để xay nào!' : 'Bật bếp lên nào!',
             st.a==='oven' ? 'Into the oven! Press the button!' : st.a==='blender' ? 'Press to blend!' : 'Turn on the stove!');
      cue.hand=()=>Hand.tap(btn, {ms:3000});
      btn.onclick=()=>{ if(btn.disabled) return; btn.disabled=true; cue=null; sfx.tap(); trayClear();
        vessel.classList.add('h-'+st.a); const cnt=el('div','ck-count'); board.appendChild(cnt);
        if(st.a==='blender') noise(2.6,'bandpass',600,0.05);
        const sec = lv===0 ? 3 : 3; let k=sec;
        const tick=()=>{ if(!alive()) return; if(k>0){ cnt.textContent=k; animateOnce(cnt,'mg-pop'); tone(700,0.08,'triangle',0,0.12); say(String(k)); k--; setTimeout(tick, 900); return; }
          cnt.remove(); vessel.classList.remove('h-'+st.a); [1047,1319].forEach((f,i)=>tone(f,0.35,'sine',i*0.12,0.16));
          if(st.to){ bits.innerHTML=''; fill.style.height='0%'; res.textContent=st.to; vessel.classList.add('done'); }
          if(st.c) setFill(st.c);
          burstAt(vessel, 10, ['✨','💫']); say(st.a==='oven' ? tr('Ting! Chín rồi!','Ding! It\'s ready!') : st.a==='blender' ? tr('Xay xong rồi!','All blended!') : tr('Nóng rồi!','It\'s hot!'));
          later(done, 1000); };
        tick(); };
      stage.__step=async()=>{ btn.click(); };
    }); }

    function stepServe(){ return new Promise(done=>{
      const [fe, fvi, fen]=pick(CK_FRIENDS), friend=el('div','ck-friend', fe), dish=el('div','mg-item ck-dish', R.ic);
      board.appendChild(friend); tray.appendChild(dish);
      prompt(`${R.vi} xong rồi! Bé mời ${fvi} ăn nhé!`, `The ${R.en.toLowerCase()} is ready! Give it to ${fen}!`);
      let ok=false; cue.hand=()=>Hand.drag(dish, friend);
      const eat=()=>{ if(ok) return; ok=true; cue=null; dish.locked=true; dish.remove(); friend.classList.add('eat'); friend.textContent=fe; friend.appendChild(el('span','ck-yum', R.ic));
        sfx.giggle && sfx.giggle(); burstAt(friend, 12, ['❤️','💕','✨']); setTimeout(()=>{ friend.querySelector('.ck-yum')?.remove(); friend.appendChild(el('span','ck-yum b','😋')); }, 900);
        later(done, 300); };
      Mini.drag(dish, {targets:()=>[friend], onOk:eat, onMiss:()=>{}}); dish.onclick=eat;
      stage.__step=async()=>{ Mini.autoDrag(dish, friend); };
    }); }

    const RUN={add:stepAdd, pour:stepPour, cut:stepCut, stir:stepStir, heat:stepHeat};
    const from = ctx.prog && ctx.prog.step ? Math.min(ctx.prog.step, R.steps.length) : 0;
    if(from){ restore(ctx.prog); chipEls.forEach((c,j)=>{ c.classList.toggle('now', j===from); c.classList.toggle('ok', j<from); }); }
    (async()=>{
      await mwait(300);
      if(from) await say(tr('Mình nấu tiếp nhé!','Let\'s keep cooking!'));
      for(let i=from;i<R.steps.length;i++){
        if(!alive()) return;
        chipEls.forEach((c,j)=>{ c.classList.toggle('now', j===i); c.classList.toggle('ok', j<i); });
        await RUN[R.steps[i].k](R.steps[i]);
        if(!alive()) return;
        saveAt(i+1);
      }
      chipEls.forEach((c,j)=>{ c.classList.toggle('now', j===R.steps.length); c.classList.toggle('ok', j<R.steps.length); });
      await stepServe(); if(!alive()) return;
      chipEls.forEach(c=>{ c.classList.remove('now'); c.classList.add('ok'); });
      stage.__step=null;
      ctx.done(tr(`Bé nấu ${R.vi.toLowerCase()} ngon quá!`, `Yummy ${R.en.toLowerCase()}!`));
    })();
    // kiểm thử: làm n bước (bỏ trống = tất cả)
    stage.__auto=async n=>{ let k=0; for(let g=0; g<80 && !stage.querySelector('.mg-done'); g++){ if(n!=null && k>=n) break; if(stage.__step){ const f=stage.__step; stage.__step=null; await f(); k++; } await mwait(350); } };
  }, {ask:true});   // SX2: chọn chính là phần chơi
}
GAMES.cook = {ic:'🍳', vi:'Bếp của bé', en:'Little kitchen', bg:'#d9a57b', start:startCook, mascot:false};
