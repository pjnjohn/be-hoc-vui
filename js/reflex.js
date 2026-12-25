'use strict';
/* =========================================================
   TRÒ PHẢN XẠ (cửa Trò chơi) – khung trò × chủ đề, dùng bộ hình chung ở data.js
   🎈 Chạm nhanh: bóng bay mang hình bay lên; nghe "Chạm vào con mèo!" rồi chạm đúng bóng.
   👨‍🍳 Đầu bếp nhí: đồ ăn được tung lên; nghe "Cắt quả táo!" rồi vuốt ngang qua đúng món.
   Lớp 1+: mỗi ván 45 giây. Mầm non: không đồng hồ, bay chậm, đủ 8 lần đúng là xong. Nhầm không bị trừ (gấu đọc tên hình vừa chạm). Màn kết bày lại các món bé tìm được, rồi rương như các trò khác.
   Hình động chạy bằng requestAnimationFrame, dừng hẳn khi thoát trò; tab ẩn thì đứng yên.
   ========================================================= */
const RX_KIND = {
  tap:  {cats:()=>CATS, verb:['Chạm vào','Tap the'], intro:['Bé nghe rồi chạm đúng quả bóng nhé!','Listen, then tap the right balloon!'], done:['Con tìm được','You found']},
  chef: {cats:()=>CATS.filter(c=>['fruits','veggies','foods'].includes(c.id)), verb:['Cắt','Slice the'], intro:['Bé nghe rồi vuốt ngang để cắt đúng món nhé!','Listen, then swipe to slice the right food!'], done:['Con cắt được','You sliced']}
};
const RX_BAL = ['#f4b6c2','#b5d8f0','#c8e6c0','#f9dba5','#d7c4ee','#f7c9a8'];   // màu bóng dịu

/* ---------- MK2 (bản 301): bé tự chọn kiểu chơi và tốc độ; lưu 'rx_<trò>' = {m, sp} trong kho mini (theo bé). Lời: CHỜ DUYỆT ---------- */
const RX_MODES = [['img','🖼️','Nghe tên','Hear the name'],['en','🇬🇧','Nghe tiếng Anh','English words'],['attr','🎨','Theo màu','By colour'],['abc','🔤','Chữ và âm','Letters and sounds'],['num','🔢','Số','Numbers']];
const RX_SPEED = [['🐢','Chậm','Slow'],['🐇','Vừa','Medium'],['🚀','Nhanh','Fast']];
const RX_COL = {red:['đỏ','red','#e2574c'], yellow:['vàng','yellow','#f5c93b'], green:['xanh lá','green','#57b368'], blue:['xanh dương','blue','#4a90d9'], purple:['tím','purple','#9b6bc9'], orange:['cam','orange','#f0913a'], pink:['hồng','pink','#f29ac0']};
/* [hình, tên vi, tên en, màu, âm đầu] */
const RX_FOOD = [
  ['🍎','quả táo','apple','red','t'],['🍓','quả dâu','strawberry','red','d'],['🍅','quả cà chua','tomato','red','c'],['🍒','quả anh đào','cherry','red',null],
  ['🍌','quả chuối','banana','yellow','ch'],['🍋','quả chanh','lemon','yellow','ch'],['🌽','bắp ngô','corn','yellow',null],
  ['🥒','quả dưa chuột','cucumber','green','d'],['🥝','quả kiwi','kiwi','green',null],['🥦','bông cải xanh','broccoli','green','b'],
  ['🍇','quả nho','grape','purple',null],['🍆','quả cà tím','eggplant','purple','c'],['🍊','quả cam','orange','orange','c'],['🥕','củ cà rốt','carrot','orange','c'],['🎃','quả bí đỏ','pumpkin','orange','b'],['🍤','con tôm','shrimp',null,'t']
];
const RX_SOUND = {c:'cờ', ch:'chờ', d:'dờ', b:'bờ', t:'tờ'};
const RX_ABC = 'A B C D E G H K L M N O P S T V X Y'.split(' ');
/* đề của một kiểu chơi: {pool: các món bay trên sân, next(id cũ): món cần tìm}. Món = {id, h: hình, col: màu bóng, say: tên đọc khi chạm nhầm}.
   Món cần tìm = {id, ok(món), text, say, hint: gợi ý hiện dần, late: chỉ hiện sau 2 lần nhầm, n: số lần cần đúng, one: câu trả lời chỉ có một} */
function rxDeck(kind, mode, lv, cat, n){
  const tap = kind==='tap', V = tr(RX_KIND[kind].verb[0], RX_KIND[kind].verb[1]), other=(L, id)=>pick(L.filter(x=>x.id!==id)), food=(f, en)=>({id:f[0], h:pic(f[0]), f, say:en ? [{lang:'en', text:f[2]}] : [tr(f[1], f[2])]});
  if(mode==='attr'){
    if(tap){ const L=Object.keys(RX_COL).slice(0, lv===0 ? 4 : 7).map(k=>({id:k, h:'', col:RX_COL[k][2], say:[tr('Màu '+RX_COL[k][0], RX_COL[k][1])]}));
      return {pool:L, next:p=>{ const x=other(L, p), c=RX_COL[x.id]; return {id:x.id, ok:i=>i.id===x.id, text:tr(`Chạm bóng màu ${c[0]}!`, `Tap the ${c[1]} balloon!`), hint:`<i class="rx-dot" style="background:${c[2]}"></i>`}; }}; }
    const cs=shuffle(['red','yellow','green','purple','orange']).slice(0, lv===0 ? 3 : 5), L=cs.flatMap(c=>shuffle(RX_FOOD.filter(f=>f[3]===c)).slice(0,2)).map(f=>food(f)), C=cs.map(id=>({id}));
    return {pool:L, next:p=>{ const k=other(C, p).id, c=RX_COL[k]; return {id:k, ok:i=>i.f[3]===k, text:tr(`Cắt món màu ${c[0]}!`, `Slice something ${c[1]}!`), hint:`<i class="rx-dot" style="background:${c[2]}"></i>`}; }}; }
  if(mode==='abc'){
    if(tap){ const L=shuffle(RX_ABC.slice()).slice(0, n).map(c=>({id:c, h:`<b>${lv>0 && c!=='L' && Math.random()<.5 ? c.toLowerCase() : c}</b>`, t:1, say:[tr('Chữ '+c, 'Letter '+c)]}));
      return {pool:L, next:p=>{ const x=other(L, p); return {id:x.id, ok:i=>i.id===x.id, text:tr(`Chạm chữ ${x.id}!`, `Tap the letter ${x.id}!`)}; }}; }
    const snd=f=>LANG==='en' ? f[2][0] : f[4], F=RX_FOOD.filter(snd), ks=[]; for(const k of shuffle([...new Set(F.map(snd))])) if(ks.length<4 && !(k==='c' && ks.includes('ch')) && !(k==='ch' && ks.includes('c'))) ks.push(k);   // không để "c" và "ch" cùng ván
    const L=ks.flatMap(k=>shuffle(F.filter(f=>snd(f)===k)).slice(0,2)).map(f=>food(f)), C=ks.map(id=>({id}));
    return {pool:L, next:p=>{ const k=other(C, p).id; return {id:k, ok:i=>snd(i.f)===k, text:tr(`Cắt món bắt đầu bằng âm “${k}”!`, `Slice food that starts with ${k.toUpperCase()}!`), say:LANG==='en' ? null : [`Cắt món có tên bắt đầu bằng âm ${RX_SOUND[k]}!`], late:pic(L.find(i=>snd(i.f)===k).f[0])}; }}; }
  if(mode==='num'){
    if(tap){ const S=new Set(); while(S.size<n) S.add(lv===0 ? randInt(1,10) : lv===1 ? randInt(2,10) : lv===2 ? randInt(5,20) : randInt(2,9)*randInt(2,9)); const L=[...S].map(v=>({id:String(v), v, h:`<b>${v}</b>`, t:1, say:[num(v)||String(v)]}));
      return {pool:L, next:p=>{ const x=other(L, p), v=x.v, W={id:x.id, ok:i=>i.v===v, one:true}; if(lv===0) return Object.assign(W, {text:tr(`Chạm số ${v}!`, `Tap number ${v}!`)});
        let a, b, s, w; if(lv>=3){ const d=[2,3,4,5,6,7,8,9].filter(k=>v%k===0 && v/k>=2 && v/k<=9); a=pick(d); b=v/a; s='×'; w=['nhân','times']; } else if(lv===2 && Math.random()<.5 && v<20){ b=randInt(1, 20-v); a=v+b; s='−'; w=['trừ','minus']; } else { a=randInt(1, v-1); b=v-a; s='+'; w=['cộng','plus']; }
        return Object.assign(W, {text:tr(`Chạm bóng bằng ${a} ${s} ${b}!`, `Tap ${a} ${s} ${b}!`), say:[tr(`Chạm bóng bằng ${a} ${w[0]} ${b}!`, `Tap the balloon that equals ${a} ${w[1]} ${b}!`)], late:`= ${v}`}); }}; }
    const L=shuffle(['🍎','🍌','🍓','🍊','🍋','🍅','🥕','🥒']).slice(0, n).map(e=>food([e, CKN[e][0], CKN[e][1]]));
    return {pool:L, next:p=>{ const x=other(L, p), k=randInt(2, lv===0 ? 3 : 5); return {id:x.id, ok:i=>i.id===x.id, n:k, text:tr(`Cắt đủ ${k} ${CKN[x.id][0]}!`, `Slice ${k} ${CKN[x.id][2]}!`), hint:pic(x.id)}; }}; }
  const en=mode==='en', L=shuffle(cat.items.slice()).slice(0, n).map(a=>({id:a[0], h:pic(a[0]), a, say:en ? [{lang:'en', text:a[3]}] : [rec(a)]}));
  return {pool:L, next:p=>{ const x=other(L, p), a=x.a, t=`${RX_KIND[kind].verb[1]} ${a[3]}!`; return {id:x.id, a, ok:i=>i.id===x.id, text:en ? t : `${V} ${nm(a)}!`, say:en ? [{lang:'en', text:t}] : [V, rec(a)], hint:pic(a[0])}; }};
}

function startReflex(stage, kind){
  const K=RX_KIND[kind], id = kind==='tap' ? 'tapfast' : 'chef';
  let raf=0, live=false, objs=[], lastCat=null, gen=0, endRound=()=>{};
  const opt=()=>{ const o=Mini.get('rx_'+kind, {})||{}; return {m:RX_MODES.some(x=>x[0]===o.m) ? o.m : 'img', sp:[0,1,2].includes(o.sp) ? o.sp : levelNum()===0 ? 0 : 1}; };
  const stop=()=>{ live=false; cancelAnimationFrame(raf); raf=0; objs.forEach(o=>o.n.remove()); objs=[]; };

  function build(quiet){
    stop(); stage.innerHTML=''; const my=++gen, O=opt();
    // mầm non: chơi thong thả – không đồng hồ, hình bay chậm, đủ GOAL lần đúng là xong (trẻ dưới 5 tuổi khó phản xạ nhanh)
    const mn=levelNum()===0, TIMED=false, DUR=45*1000,   /* LINT: không đồng hồ đếm ngược – chơi tới khi đủ số lần đúng (chủ dự án có thể chốt lại) */ GOAL=mn?8:12, MAXO=[3,6,7][O.sp], EVERY = (kind==='tap' ? [1700,820,640] : [1600,760,600])[O.sp];
    const RISE = [9.5,4.6,3.4][O.sp], GRAV = [0.4,1.05,1.4][O.sp];   // 🎈 số giây bay hết sân · 👨‍🍳 trọng lực (phần chiều cao sân / giây²)
    const cat=pick(K.cats().filter(c=>c!==lastCat)); lastCat=cat;
    const deck=rxDeck(kind, O.m, levelNum(), cat, mn?5:7), pool=deck.pool;
    const found=[];   // các món bé đã tìm đúng
    let hits=0, miss=0, onWant=0, want=null, wantAt=0, hinted=false, t0=0, prev=0, spawnAt=0, ended=false, forced=-1e9, W=1, H=1, S=80;

    const root=el('div','rx rx-'+kind), hud=el('div','rx-hud'), ask=el('button','rx-ask',''), hint=el('span','rx-hint',''), score=el('div','rx-score','✔️ 0');
    const time=el('div','rx-time','<i></i>'), field=el('div','rx-field'), goal=el('div','rx-goal', '<i></i>'.repeat(GOAL));
    const bar2=el('div','rx-pick'), chip=(on, h, name, fn)=>{ const b=el('button','rx-ch'+(on?' on':''), h); b.setAttribute('aria-label', name); b.setAttribute('aria-pressed', on); b.onclick=()=>{ sfx.tap(); stopSpeech(); fn(); say(name); }; return b; };
    const set=p=>{ Mini.set('rx_'+kind, Object.assign(opt(), p)); build(true); };
    const ms=el('div','rx-grp'), sp=el('div','rx-grp'); RX_MODES.forEach(x=>{ const b=chip(x[0]===O.m, x[1], tr(x[2], x[3]), ()=>set({m:x[0]})); b.dataset.m=x[0]; ms.appendChild(b); }); RX_SPEED.forEach((x,i)=>{ const b=chip(i===O.sp, x[0], tr(x[1], x[2]), ()=>set({sp:i})); b.dataset.sp=i; sp.appendChild(b); });
    bar2.append(ms, sp); hud.append(ask, score); root.append(bar2, hud, TIMED ? time : goal, field); stage.appendChild(root);
    const drawGoal=()=>[...goal.children].forEach((d,i)=>d.classList.toggle('on', i<hits));
    const bar=time.firstChild;
    const size=()=>{ W=field.clientWidth||1; H=field.clientHeight||1; S=Math.max(60, Math.min(124, Math.min(W,H)*0.19)); field.style.setProperty('--s', S+'px'); };
    size();

    const askLine=()=>want.say || [want.text];
    const sayAsk=()=>{ if(!ended) say(askLine()); };
    const drawAsk=()=>{ ask.textContent=want.text; hint.innerHTML = want.n ? `${want.hint} ${onWant}/${want.n}` : hinted && want.hint ? want.hint : want.late && want.miss>=2 ? want.late : ''; ask.appendChild(hint); };
    const newWant=now=>{ want=deck.next(want.id); want.miss=0; wantAt=now; onWant=0; hinted=false; drawAsk(); animateOnce(ask,'pulse1'); sayAsk(); };
    ask.onclick=sayAsk;

    /* một hình bay: x,y là tâm (px trong sân) */
    function spawn(now, item, fixed){
      const a = item || ((Math.random()<0.42 || !objs.some(o=>want.ok(o.a))) ? pick(pool.filter(want.ok)) : pick(pool));
      const n=el('div','rx-obj', kind==='tap' ? `<i class="rx-bal"></i><span class="rx-e${a.t ? ' rx-t' : ''}">${a.h}</span>` : `<span class="rx-e">${a.h}</span>`);
      const o={n, a, x:0, y:0, vx:0, vy:0, r:0, vr:0, t:now, sway:Math.random()*6.28, dead:false, cool:0};
      if(kind==='tap'){
        n.firstChild.style.background=a.col || pick(RX_BAL);
        // chọn cột ít bị trùng với bóng vừa thả
        let x=0; for(let i=0;i<6;i++){ x=S*0.7+Math.random()*(W-S*1.4); if(!objs.some(p=>Math.abs(p.x-x)<S*0.9 && p.y>H-S*1.6)) break; }
        o.x=x; o.y=H+S*0.7; o.vy=-(H+S*1.6)/RISE;
      } else {
        const fromLeft=Math.random()<0.5; o.x = fromLeft ? S*0.8+Math.random()*W*0.3 : W-S*0.8-Math.random()*W*0.3; o.y=H+S*0.6;
        const top=H*(0.16+Math.random()*0.26), g=H*GRAV; o.g=g;            // đỉnh đường bay cách mép trên 16–42%
        o.vy=-Math.sqrt(2*g*(o.y-top)); const tUp=-o.vy/g; o.vx=((fromLeft?1:-1)*(W*0.18+Math.random()*W*0.22))/(tUp*2);
        o.vr=(Math.random()-0.5)*220;
      }
      if(fixed){ o.x=fixed.x; o.y=fixed.y; o.vx=0; o.vy=0; o.g=0; o.vr=0; o.hold=true; }
      objs.push(o); field.appendChild(n); place(o); return o;
    }
    const place=o=>{ o.n.style.transform=`translate3d(${o.x-S/2}px,${o.y-S/2}px,0) rotate(${o.r}deg)`; };
    const drop=o=>{ o.dead=true; o.n.remove(); };

    function good(o, now){
      hits++; onWant++; found.push(o.a); score.textContent='✔️ '+hits; animateOnce(score,'pulse1'); sfx.pop(); if(o.a.a) track(true, id+':'+o.a.id, nm(o.a.a), o.a.id); else track(true, null);
      const r=field.getBoundingClientRect(); burst(r.left+o.x, r.top+o.y, 8);
      if(kind==='chef'){ // tách đôi rơi xuống
        [-1,1].forEach(d=>{ const h=el('div','rx-half '+(d<0?'l':'r'), `<span class="rx-e">${o.a.h}</span>`); h.style.left=(o.x-S/2)+'px'; h.style.top=(o.y-S/2)+'px'; h.style.setProperty('--d', d); field.appendChild(h); setTimeout(()=>h.remove(), 650); });
      }
      drop(o); drawGoal();
      const full=onWant>=(want.n || (want.one ? 1 : 3)); if(want.n){ drawAsk(); if(!full || hits>=GOAL) say(num(onWant)||String(onWant)); }
      if(!TIMED && hits>=GOAL && (full || !want.n)){ later(()=>{ if(my===gen) finish(); }, 350); return; }
      if(full) newWant(now); else if(want.n) return; else if(Math.random()<0.3) say(praise());
    }
    function bad(o, now){
      if(now<o.cool) return; o.cool=now+700;
      miss++; sfx.tap(); animateOnce(o.n,'rx-no'); track(false, null); say(o.a.say); want.miss++;
      hinted=true; drawAsk();
    }
    const touch=(o, now)=>{ if(ended || o.dead) return; (want.ok(o.a) ? good : bad)(o, now); };

    /* chạm (🎈): lấy hình gần ngón tay nhất, vùng chạm rộng hơn hình một chút cho tay bé */
    const P=ev=>{ const r=field.getBoundingClientRect(); return {x:ev.clientX-r.left, y:ev.clientY-r.top}; };
    let last=null;
    const down=ev=>{ if(ended) return; ev.preventDefault(); Hand.clear(); const p=P(ev), now=performance.now();
      if(kind==='tap'){ let best=null, bd=S*0.72; objs.forEach(o=>{ const d=Math.hypot(o.x-p.x, o.y-p.y); if(d<bd){ bd=d; best=o; } }); if(best) touch(best, now); }
      else last=p; };
    /* vuốt (👨‍🍳): đoạn vuốt đi ngang qua hình thì cắt */
    const move=ev=>{ if(ended || kind!=='chef' || !last) return; const p=P(ev), now=performance.now(), dx=p.x-last.x, dy=p.y-last.y, L=dx*dx+dy*dy;
      if(L<16) return;
      const dot=el('i','rx-trail'); dot.style.left=p.x+'px'; dot.style.top=p.y+'px'; field.appendChild(dot); setTimeout(()=>dot.remove(), 260);
      objs.slice().forEach(o=>{ const t=Math.max(0, Math.min(1, ((o.x-last.x)*dx+(o.y-last.y)*dy)/L)); if(Math.hypot(o.x-(last.x+dx*t), o.y-(last.y+dy*t))<S*0.6) touch(o, now); });
      last=p; };
    const up=()=>{ last=null; };
    field.addEventListener('pointerdown', down); field.addEventListener('pointermove', move); field.addEventListener('pointerup', up); field.addEventListener('pointercancel', up);

    function frame(ts){
      if(!live || my!==gen) return; raf=requestAnimationFrame(frame);
      if(document.hidden){ prev=ts; return; }
      const dt=Math.min(50, ts-prev)/1000; prev=ts; t0+=dt*1000;                 // t0 = thời gian đã chơi (không tính lúc tab ẩn)
      size();
      if(ts-forced>500 && !objs.some(o=>!o.hold && want.ok(o.a) && (kind==='tap' ? o.y>S : o.vy<0 || o.y<H*0.75))){ forced=ts; spawn(ts, pick(pool.filter(want.ok))); }   // MK2: luôn có món đúng trên sân
      if(ts>=spawnAt && objs.length<MAXO){ spawn(ts); spawnAt=ts+EVERY*(0.8+Math.random()*0.4); }
      for(const o of objs){
        if(o.hold) continue;
        if(kind==='tap'){ o.y+=o.vy*dt; o.sway+=dt*2; o.x+=Math.sin(o.sway)*S*0.25*dt; if(o.y<-S*0.8) drop(o); }
        else { o.vy+=o.g*dt; o.x+=o.vx*dt; o.y+=o.vy*dt; o.r+=o.vr*dt; if(o.vy>0 && o.y>H+S) drop(o); }
        if(!o.dead) place(o);
      }
      objs=objs.filter(o=>!o.dead);
      if(!want.n && onWant>0 && ts-wantAt>(mn?16000:10000)) newWant(ts);   // chưa đúng lần nào thì không đổi món
      else if(!hinted && ts-wantAt>4000){ hinted=true; drawAsk(); }
      if(TIMED){ bar.style.width=Math.max(0, 100-t0/DUR*100)+'%'; if(t0>=DUR) finish(); }
    }
    function finish(){
      if(ended) return; ended=true; stop(); stopSpeech();
      field.querySelectorAll('.rx-half,.rx-trail').forEach(n=>n.remove());
      // MK1: chơi thế nào cũng cùng một màn kết – bày lại các món bé đã tìm được, không sao, không kỷ lục
      addStar(); sfx.win();
      const line=tr(`${K.done[0]} ${hits} ${kind==='tap' ? ({attr:'quả bóng', abc:'chữ', num:'số'})[O.m] || 'món' : 'món'} rồi!`, `${K.done[1]} ${hits}!`);
      const res=el('div','rx-result'), card=el('div','rx-card'), row=el('div','rx-got');
      found.forEach((e,i)=>{ const x=el('span','', e.h || `<i class="rx-dot" style="background:${e.col}"></i>`); x.style.animationDelay=(0.1+i*0.08)+'s'; row.appendChild(x); });
      card.append(row, el('div','rx-line', line));
      res.appendChild(card); field.appendChild(res);
      say([praise(), line]);
      later(()=>{ if(my===gen) Reward.showChest(stage, {again: ()=>build(), home: goHome}); }, 2400);
    }
    endRound=finish;
    // kiểm thử: chạm / vuốt thật vào một hình đúng (ok) hoặc sai, đặt đứng yên giữa sân
    stage.__reflex={ timed:()=>TIMED, speed:()=> kind==='tap' ? 1/RISE : GRAV, want:()=>want && want.id, opt:()=>O, ask:()=>askLine().map(x=>typeof x==='string' ? x : x.text).join(' '), info:()=>({text:want.text, n:want.n||0, onWant, ids:pool.map(i=>i.id), right:pool.filter(want.ok).map(i=>i.id)}), seen:()=>live && objs.some(o=>want.ok(o.a) && o.y>0 && o.y<H), score:()=>({hits, miss}), objs:()=>objs.length, end:()=>finish(),
      hit:async ok=>{ const now=performance.now(), a = pool.find(x=>want.ok(x)===!!ok); size();
        const o=spawn(now, a, {x:W*0.5, y:H*0.5}); objs.forEach(p=>{ if(p!==o && Math.hypot(p.x-o.x,p.y-o.y)<S*1.6){ p.dead=true; p.n.remove(); } }); objs=objs.filter(p=>!p.dead);
        const r=field.getBoundingClientRect(), cx=r.left+o.x, cy=r.top+o.y, F=(t,x,y)=>field.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:1,isPrimary:true,clientX:x,clientY:y}));
        if(kind==='tap'){ F('pointerdown',cx,cy); F('pointerup',cx,cy); } else { F('pointerdown',cx-S,cy); F('pointermove',cx,cy); F('pointermove',cx+S,cy); F('pointerup',cx+S,cy); }
        if(!o.dead){ o.dead=true; o.n.remove(); objs=objs.filter(p=>!p.dead); }
        await new Promise(r2=>setTimeout(r2, 30)); } };

    // lời dẫn ngắn rồi bắt đầu
    want=deck.next(null); want.miss=0; drawAsk();
    if(!quiet) say(tr(K.intro[0], K.intro[1]));
    // bàn tay làm mẫu thao tác trong lúc đọc lời dẫn: 🎈 chạm tại chỗ · 👨‍🍳 vuốt ngang
    if(kind==='tap') Hand.tap(field, {ms:1600}); else { const a=el('i','rx-mark'), b=el('i','rx-mark'); a.style.left='22%'; b.style.left='78%'; field.append(a,b); Hand.drag(a, b, {loops:1, dur:1000}); setTimeout(()=>{ a.remove(); b.remove(); }, 1700); }
    later(()=>{ if(ended || my!==gen) return; live=true; prev=performance.now(); wantAt=prev; spawnAt=prev; sayAsk(); raf=requestAnimationFrame(frame); }, 1700);
  }
  requestAnimationFrame(build);
  return ()=>{ gen++; stop(); endRound=()=>{}; };
}
GAMES.tapfast = {ic:'🎈', vi:'Chạm nhanh', en:'Quick tap', bg:'#7fb8c9', mascot:false, start:s=>startReflex(s,'tap')};
GAMES.chef    = {ic:'👨‍🍳', vi:'Đầu bếp nhí', en:'Little chef', bg:'#d9a57b', mascot:false, start:s=>startReflex(s,'chef')};
