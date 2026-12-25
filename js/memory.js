'use strict';
/* =========================================================
   7. LẬT THẺ TÌM CẶP (trí nhớ)
   ========================================================= */
/* ---------- MK3 (bản 302): loại cặp, 👀 xem lại, chơi với gấu; lưu 'mem' = {m, bear} trong kho mini (theo bé). Lời: CHỜ DUYỆT ---------- */
function mmkDots(n){ const D={1:[[50,50]],2:[[28,28],[72,72]],3:[[25,25],[50,50],[75,75]],4:[[28,28],[72,28],[28,72],[72,72]],5:[[25,25],[75,25],[50,50],[25,75],[75,75]],6:[[28,22],[72,22],[28,50],[72,50],[28,78],[72,78]]};
  const P=D[n] || [...Array(n)].map((_,i)=>[14+18*(i%5), i<5 ? 35 : 65]);
  return `<svg class="mmk-dots" viewBox="0 0 100 100" aria-hidden="true">${P.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="${n>6 ? 7.5 : 10}"/>`).join('')}</svg>`; }
const MMK_MODES = [['same','🐱🐱','Giống nhau','Same pictures'],['baby','🐔🐣','Mẹ và con','Mother and baby'],['abc','🍎<b>a</b>','Hình và chữ đầu','Picture and first letter'],
  ['num','<b>5</b>'+mmkDots(5),'Số và chấm','Numbers and dots'],['caps','<b>B b</b>','Chữ hoa và chữ thường','Big and small letters'],['envi','🇻🇳🇬🇧','Tiếng Việt và tiếng Anh','Vietnamese and English']];
/* [hình mẹ, mẹ, con, mother, baby, hình con riêng] – không có hình con riêng thì vẽ nhỏ lại kèm bình sữa */
const MMK_BABY = [['🐔','gà mẹ','gà con','hen','chick','🐣'],['🐈','mèo mẹ','mèo con','cat','kitten'],['🐕','chó mẹ','chó con','dog','puppy'],['🐄','bò mẹ','bê con','cow','calf'],['🐖','lợn mẹ','lợn con','pig','piglet'],
  ['🐎','ngựa mẹ','ngựa con','horse','foal'],['🐐','dê mẹ','dê con','goat','kid'],['🐘','voi mẹ','voi con','elephant','baby elephant'],['🐒','khỉ mẹ','khỉ con','monkey','baby monkey'],['🐅','hổ mẹ','hổ con','tiger','cub']];
const MMK_ABC = 'A B C D E G H K L M N P Q R T V X Y'.split(' ');
const mmkUp = s => s[0].toUpperCase()+s.slice(1);
/* n cặp của một loại: {id, f:[mặt 1, mặt 2], n: tên gọi, why: lý do khi ghép đúng}; mặt = {h: hình, say: đọc khi lật} */
function mmkPairs(mode, n, cat){
  const T=h=>`<span class="mmk-t">${h}</span>`, P=e=>`<span>${pic(e)}</span>`;
  if(mode==='baby') return shuffle(MMK_BABY.slice()).slice(0,n).map(b=>{ const m=tr(b[1],b[3]), c=tr(b[2],b[4]); return {id:b[0], n:m, why:[tr(`${mmkUp(m)} và ${c}!`, `The ${m} and the ${c}!`)],
    f:[{h:P(b[0]), say:[m]}, {h:b[5] ? P(b[5]) : `<span class="mmk-baby">${b[0]}<i>🍼</i></span>`, say:[c]}]}; });
  if(mode==='abc') return shuffle(LETTERS().filter(l=>!(LANG==='en' ? ['X'] : ['Ă','Â','I','Y']).includes(l[0]))).slice(0,n).map(l=>({id:l[0], n:tr('chữ '+l[0], 'the letter '+l[0]), why:[tr(`${l[2]} bắt đầu bằng chữ ${l[0]}!`, `${l[2]} starts with ${l[0]}!`)], f:[{h:P(l[3]), say:[l[2]]}, {h:T(l[0]), say:[tr('Chữ '+l[0], 'Letter '+l[0])]}]}));
  if(mode==='num') return shuffle([1,2,3,4,5,6,7,8,9,10]).slice(0,n).map(k=>({id:'n'+k, n:tr('số '+k, 'number '+k), why:[tr(`Số ${k} và ${k} chấm!`, `Number ${k} and ${k} ${k===1 ? 'dot' : 'dots'}!`)], f:[{h:T(k), say:[tr('Số '+k, 'Number '+k)]}, {h:mmkDots(k), say:[tr(k+' chấm', k+(k===1 ? ' dot' : ' dots'))]}]}));
  if(mode==='caps') return shuffle(MMK_ABC.slice()).slice(0,n).map(c=>({id:c, n:tr('chữ '+c, 'the letter '+c), why:[tr(`Chữ ${c} hoa và chữ ${c} thường!`, `Big ${c} and small ${c}!`)], f:[{h:T(c), say:[tr(`Chữ ${c} hoa`, 'Big '+c)]}, {h:T(c.toLowerCase()), say:[tr(`Chữ ${c} thường`, 'Small '+c)]}]}));
  const seen=new Set(), ok=a=>{ if(seen.has(a[0]) || seen.has(a[1]) || seen.has(a[3]) || (mode==='envi' && a[3].split(/[ -]/).some(w=>w.length>9))) return false; seen.add(a[0]).add(a[1]).add(a[3]); return true; };
  const L=shuffle(cat.items.slice()).filter(ok).slice(0,n);
  if(mode==='envi') return L.map(a=>({id:a[0], a, n:a[1], why:[a[1]+'.', {lang:'en', text:a[3]}], f:[{h:`<span class="mmk-w">${pic(a[0])}<b>${a[1]}</b></span>`, say:[a[1]]}, {h:`<span class="mmk-w en"><b>${a[3]}</b></span>`, say:[{lang:'en', text:a[3]}]}]}));
  return L.map(a=>({id:a[0], a, n:nm(a), why:[rec(a)], f:[0,1].map(()=>({h:`<span class="${animOf(a[0],cat.anim)}" style="display:inline-block">${pic(a[0])}</span>`}))}));
}

function startMemory(stage){
  let lastCat=null;
  const LV=[[2,2,2],[3,3,2],[4,4,2],[6,4,3],[8,4,4]];   // [số cặp, cột, hàng] (màn hình dọc thì đảo)
  // bé / bố mẹ chọn số cặp; giữ nguyên qua các bàn và lần mở sau (mỗi bé nhớ riêng). Mặc định: mầm non 3 cặp, lớp 1+ 4 cặp
  const chosen=()=>{ const n=store.get('memPairs', null); return LV.find(l=>l[0]===n) || LV.find(l=>l[0]===(settings.level==='mn'?3:4)); };
  let onResize=null;
  const opt=()=>{ const o=Mini.get('mem', {})||{}; return {m:MMK_MODES.some(x=>x[0]===o.m) ? o.m : 'same', bear:!!o.bear}; };
  function build(){
    stage.innerHTML='';
    const [pairs,c0]=chosen(), O=opt(), M=MMK_MODES.find(x=>x[0]===O.m);
    const top=el('div','mmk-top'), modes=el('div','mmk-row'), bar=el('div','msize'), side=el('div','mmk-row'); top.append(modes, bar, side); stage.appendChild(top);
    MMK_MODES.forEach(x=>{ const b=el('button','mmk-ch'+(x===M?' on':''), x[1]); b.dataset.m=x[0]; b.setAttribute('aria-label', tr(x[2],x[3])); b.setAttribute('aria-pressed', x===M);
      b.onclick=()=>{ sfx.tap(); if(x===M){ say(tr(x[2],x[3])); return; } Mini.set('mem', Object.assign(opt(), {m:x[0]})); session++; stopSpeech(); build(); }; modes.appendChild(b); });
    const eye=el('button','mmk-ch','👀'), bear=el('button','mmk-ch'+(O.bear?' on':''),'🐻'); side.append(eye, bear);
    eye.setAttribute('aria-label', tr('Xem lại mọi thẻ','Peek at all the cards')); bear.setAttribute('aria-label', tr('Chơi với gấu','Play with Bear')); bear.setAttribute('aria-pressed', O.bear);
    LV.forEach(([n,c,r])=>{
      const b=el('button','msz'+(n===pairs?' on':''), `<span class="mini" style="grid-template-columns:repeat(${c},1fr)">${'<i></i>'.repeat(c*r)}</span><b>${n}</b>`);
      b.dataset.n=n; b.setAttribute('aria-label', tr(`${n} cặp`,`${n} pairs`));
      b.onclick=()=>{ if(n===pairs) return; sfx.tap(); store.set('memPairs', n); session++; stopSpeech(); build(); };
      bar.appendChild(b);
    });
    const cat=pick(CATS.filter(c=>c!==lastCat)); lastCat=cat; const items=mmkPairs(O.m, pairs, cat);
    const deck=shuffle(items.flatMap(it=>it.f.map(face=>({it, face}))));
    const grid=el('div','mgrid'); stage.appendChild(grid);
    const cards=deck.map(({it,face},i)=>{
      const b=el('button','mcard flip',`<div class="inner"><div class="face front"><svg class="mstar" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 8l12.6 25.6 28.2 4.1-20.4 19.9 4.8 28.1L50 72.4 24.8 85.7l4.8-28.1L9.2 37.7l28.2-4.1z" fill="#fff8e6" stroke="#fff" stroke-width="6" stroke-linejoin="round"/></svg></div><div class="face back">${face.h}</div></div>`);
      b.style.animationDelay=(i*0.05)+'s'; b.item=it; b.face=face; grid.appendChild(b); return b;
    });
    function layout(){
      const r=stage.getBoundingClientRect(), bh=top.getBoundingClientRect().height+10, H=r.height-bh, n=pairs*2, gap=12;
      // thử mọi lưới vừa khít số thẻ (vd. 4×4, 8×2), chọn lưới cho thẻ to nhất trên màn này
      let cols=c0, s=0;
      for(let c=2;c<=n;c++){ if(n%c) continue; const rw=n/c, sz=Math.min((r.width-20-gap*(c-1))/c, (H-20-gap*(rw-1))/rw);
        if(sz>s+0.5 || (Math.abs(sz-s)<=0.5 && Math.abs(c-rw)<Math.abs(cols-n/cols))){ s=sz; cols=c; } }
      // bố cục 2026-12-14: thẻ lấp vùng dưới hàng chọn số cặp – cạnh ngắn là s, cạnh dài giãn tối đa 1,6 lần (một hàng thẻ thì 1,9) (không chặn 190 px nữa)
      const rws=n/cols, cw=(r.width-20-gap*(cols-1))/cols, ch=(H-28-gap*(rws-1))/rws;
      s=Math.floor(Math.min(s, 320)); const w=Math.floor(Math.min(cw, s*1.6)), h=Math.floor(Math.min(ch, s*(rws===1 ? 1.9 : 1.6)));
      grid.style.gridTemplateColumns=`repeat(${cols}, ${w}px)`;
      cards.forEach(c=>{ c.style.width=w+'px'; c.style.height=h+'px'; c.style.fontSize=s+'px'; c.style.setProperty('--s', s+'px'); });
    }
    layout();
    window.removeEventListener('resize', onResize); onResize=layout; window.addEventListener('resize', onResize);

    let first=null, lock=true, found=0, miss=0, turn=false;   // miss: số lần chưa trúng liền nhau; turn: đang lượt gấu
    const open=()=>cards.filter(c=>!c.classList.contains('matched') && !c.got), partner=c=>cards.find(x=>x!==c && x.item===c.item);
    const flip=(c, quiet)=>{ c.classList.remove('mmk-hint'); c.classList.add('flip'); c.seen=true; if(Math.random()<.5) c.bearKnows=true; sfx.flip(); if(!quiet && c.face.say) say(c.face.say); };
    const done=()=>{ addStar(); sfx.win(); say([praise(), O.bear ? tr('Bé và gấu tìm được hết rồi!','You and Bear found them all!') : tr('Bé tìm được hết rồi!','You found them all!')]); later(()=>Reward.showChest(stage, {again: build, home: goHome}), 1500); };
    const match=(a, b, mine)=>{ found++; a.got=b.got=true; if(mine) miss=0;
      later(()=>{ a.classList.add('matched'); b.classList.add('matched'); sfx.good(); burstAt(a,8); burstAt(b,8);
        if(mine){ if(a.item.a) track(true, a.item.id, nm(a.item.a), a.item.id); else track(true, null); }
        if(found===pairs){ turn=false; bear.classList.remove('mmk-turn'); if(O.m==='same') done(); else { say(a.item.why); later(done, 1900); } } else say(a.item.why); }, 350); };
    /* gấu lật hai thẻ, chung một đống cặp với bé; nhớ vừa phải, thỉnh thoảng nhớ nhầm */
    const endTurn=()=>{ turn=false; lock=false; bear.classList.remove('mmk-turn'); };
    const bearTurn=()=>{ if(!O.bear || found===pairs){ endTurn(); return; } lock=turn=true; bear.classList.add('mmk-turn');
      later(()=>{ if(!O.bear){ endTurn(); return; } const L=open(), a=pick(L.filter(c=>c.bearKnows && partner(c).bearKnows && Math.random()<.5).concat(pick(L))), p=partner(a), rest=L.filter(c=>c!==a && c!==p), slip=rest.length && Math.random()<(p.bearKnows ? .35 : .8), b=slip ? pick(rest) : p;
        flip(a, true); say(slip && p.seen ? tr(`Hình như ${a.item.n} ở đây…`, `I think ${a.item.n} is here…`) : tr('Đến lượt gấu!','My turn!'));
        later(()=>{ flip(b, true); if(b===p){ match(a, b, false); if(found<pairs) later(endTurn, 1500); } else later(()=>{ a.classList.remove('flip'); b.classList.remove('flip'); sfx.flip(); say(tr('Ồ, chưa phải. Đến lượt bé!','Oh, not this one. Your turn!')); endTurn(); }, 1300); }, 1900); }, 900); };
    bear.onclick=()=>{ sfx.tap(); O.bear=!O.bear; Mini.set('mem', Object.assign(opt(), {bear:O.bear})); bear.classList.toggle('on', O.bear); bear.setAttribute('aria-pressed', O.bear); if(!turn) say(O.bear ? tr('Gấu chơi cùng bé nhé!','Bear will play with you!') : tr('Bé chơi một mình.','You play alone.')); };
    eye.onclick=()=>{ if(lock || found===pairs) return; lock=true; sfx.flip(); const L=open().filter(c=>c!==first); L.forEach(c=>{ c.classList.remove('mmk-hint'); c.classList.add('flip'); }); later(()=>{ L.forEach(c=>c.classList.remove('flip')); sfx.flip(); lock=false; }, 2000); };
    stage.__mem={mode:()=>O.m, pairs:()=>items, lock:()=>lock, turn:()=>turn, miss:()=>miss, found:()=>found};
    say(tr('Bé nhìn kỹ các hình nhé!','Look carefully!'));
    later(()=>{ cards.forEach((c,i)=>later(()=>{ c.classList.remove('flip'); sfx.flip(); }, i*60)); later(()=>{ lock=false; say(O.m==='same' ? tr('Bé lật thẻ tìm hai hình giống nhau nhé!','Find the matching pairs!') : tr(`Bé tìm hai thẻ đi với nhau nhé! ${M[2]}.`, `Find the cards that go together! ${M[3]}.`)); }, cards.length*60+200); }, 2200);
    cards.forEach(c=>c.onclick=()=>{
      if(lock || c.classList.contains('flip')) return;
      if(!first){ flip(c); first=c; const p=partner(c); if(miss>=4 && p.seen) later(()=>{ if(first===c && !p.classList.contains('flip')) p.classList.add('mmk-hint'); }, 700); return; }
      cards.forEach(x=>x.classList.remove('mmk-hint')); flip(c, c.item===first.item);
      const a=first, b=c; first=null;
      if(a.item===b.item){
        lock=true; match(a, b, true); if(found<pairs) later(()=>{ if(O.bear) bearTurn(); else lock=false; }, O.bear ? 1600 : 60);
      } else {
        lock=true; track(false, null);
        miss++; later(()=>{ a.classList.remove('flip'); b.classList.remove('flip'); sfx.flip(); if(O.bear) bearTurn(); else lock=false; }, O.m==='same' ? 1000 : 1400);
      }
    });
  }
  requestAnimationFrame(build);
  return ()=>window.removeEventListener('resize', onResize);
}
GAMES.memory = {ic:'🃏', vi:'Lật thẻ', en:'Memory', bg:'#f06292', start:startMemory, mascot:false};
