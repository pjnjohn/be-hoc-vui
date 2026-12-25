'use strict';
/* =========================================================
   🛒 ĐI CHỢ GIÚP MẸ (bản 289, NT2 – docs/superpowers/plans/2026-12-22-nt-nho-tap-trung.md)
   Nghe danh sách (hình hiện cùng lời đọc) → danh sách gập → bé nhớ và nhặt trên quầy. Nghe lại bao nhiêu lần cũng được.
   Độ dài danh sách 'marketLen' {n, good, bad} (theo bé, KID_KEYS): 2 lượt liền không nghe lại → +1; 2 lượt liền nghe lại ≥ 2 lần → −1; 2–7 món.
   Không đồng hồ, không âm báo sai. Lời CHỜ DUYỆT. Tiền tố CSS: mk-
   ========================================================= */
const MK_SCENES = [
  {id:'any', ic:'🛒', vi:'Đi chợ', en:'Shopping'},
  {id:'order', ic:'🔁', vi:'Theo thứ tự', en:'In order'},
  {id:'twist', ic:'✋', vi:'Mẹ đổi ý', en:'Mum changes her mind'}
];
const MK_WHO = [['👩','mẹ','Mum'],['👵','bà','Grandma'],['🐻','bạn Gấu','Bear']];
const MK_TIPS = [['Con thử nói thầm lại tên các món nhé.','Try whispering the names to yourself.'],['Con tưởng tượng các món đang nằm trong giỏ nhé.','Picture the things in your basket.']];
const Market = {
  len(){ const s=store.get('marketLen', null), l=levelNum(), d=l===0 ? 2 : l<=2 ? 3 : 4; return s && s.n>=2 && s.n<=7 ? s : {n:d, good:0, bad:0}; },
  /* cuối lượt: re = số lần bé nghe lại */
  end(re){ const s=Object.assign({}, this.len()); if(re===0){ s.good++; s.bad=0; } else if(re>=2){ s.bad++; s.good=0; } else s.good=s.bad=0;
    if(s.good>=2){ s.n=Math.min(7, s.n+1); s.good=0; } if(s.bad>=2){ s.n=Math.max(2, s.n-1); s.bad=0; } store.set('marketLen', s); return s; },
  pool(){ return CATS.filter(c=>['fruits','veggies','foods'].includes(c.id)).flatMap(c=>c.items); },
  deal(n){ const P=shuffle(this.pool().slice()), k=n<=3 ? 8 : n===4 ? 10 : 12; return {L:P.slice(0, n).map(a=>a[0]), S:shuffle(P.slice(0, k)).map(a=>a[0])}; }
};
function startMarket(stage){
  return Mini.run(stage, 'market', MK_SCENES, ctx=>{
    const sc=ctx.sc, all=Market.pool(), it=e=>all.find(a=>a[0]===e), p=ctx.prog && Array.isArray(ctx.prog.L) && ctx.prog.L.every(it) && ctx.prog.S.every(it) ? ctx.prog : null;
    const D=p || Market.deal(Market.len().n), L=D.L.slice(), S=D.S, got=p ? p.got.slice() : [], who=MK_WHO[p ? p.who : randInt(0, MK_WHO.length-1)]; let re=p ? p.re : 0, tw=p ? p.tw : sc.id!=='twist', phase='', tok=0;
    const save=()=>ctx.save({step:got.length+1, L, S, got, who:MK_WHO.indexOf(who), re, tw});
    const root=el('div','mg mk'), top=el('div','mk-top'), slots=el('div','mk-slots'), again=el('button','mk-again','🔊'), msg=el('div','mk-msg'), stall=el('div','mk-stall');
    top.append(el('span','mk-who', who[0]), slots, again); root.append(Mini.head(ctx, `${sc.ic} ${tr(sc.vi, sc.en)}`), top, msg, stall); stage.appendChild(root); again.setAttribute('aria-label', tr('Nghe lại danh sách','Hear the list again'));
    const s0=session, alive=()=>session===s0 && root.isConnected;
    const setPhase=x=>{ phase=x; root.dataset.phase=x; };
    /* open=true: hiện hình cả danh sách; gập lại thì chỉ còn món đã mua */
    const paint=open=>{ const rest=L.filter(e=>!got.includes(e)), show=sc.id==='order' ? L : got.concat(rest); slots.innerHTML=''; show.forEach(e=>{ const g=got.includes(e); slots.appendChild(el('span','mk-slot'+(g ? ' got' : ''), g || open ? pic(e) : '?')); }); };
    const names=()=>L.filter(e=>!got.includes(e)).map(e=>rec(it(e)));
    const read=first=>{ const my=++tok; setPhase('listen'); paint(true); msg.textContent=tr('Con nghe nhé!','Listen!');
      const tip=first && Math.random()<1/3 ? pick(MK_TIPS) : null, W=[tr(`Con mua giúp ${who[1]}:`, `Please get for ${who[2]}:`)].concat(names()); if(tip) W.push(tr(tip[0], tip[1]));
      afterSay(W, ()=>later(()=>{ if(alive() && my===tok) fold(); }, 700)); };
    const fold=()=>{ setPhase('pick'); paint(false); msg.textContent=sc.id==='order' ? tr('Con bỏ vào giỏ đúng thứ tự nhé!','Put them in, in order!') : tr('Con nhớ những món nào?','What do you remember?'); };
    again.onclick=()=>{ if(phase!=='pick') return; sfx.tap(); re++; save(); read(false); };
    const twist=()=>{ tw=true; const rest=L.filter(e=>!got.includes(e)); if(!rest.length) return false; const x=pick(rest), y=pick(S.filter(e=>!L.includes(e))); L[L.indexOf(x)]=y; save(); const my=++tok; setPhase('listen');
      msg.innerHTML=`✋ <s>${pic(x)}</s> → ${pic(y)}`; afterSay([tr(`Thôi, không lấy ${nm(it(x))} nữa, lấy ${nm(it(y))} nhé!`, `Actually, not the ${nm(it(x))}. Get the ${nm(it(y))} instead!`)], ()=>later(()=>{ if(alive() && my===tok) fold(); }, 500)); return true; };
    const finish=()=>{ setPhase('done'); Market.end(re); msg.textContent=tr('Cả nhà ăn ngon nhé!','Enjoy the meal!'); stall.className='mk-meal'; stall.innerHTML=L.map(e=>`<span>${pic(e)}</span>`).join('');
      Mini.set('prog_market', null); const d=Mini.get('done_market', []); if(!d.includes(sc.id)){ d.push(sc.id); Mini.set('done_market', d); }
      later(()=>{ if(alive()) Mini.finish(stage, {line:tr(`${who[1][0].toUpperCase()+who[1].slice(1)} cảm ơn con!`, 'Thank you for helping!'), again:ctx.again, menu:ctx.menu, next:ctx.again}); }, 1300); };
    S.forEach(e=>{ const b=el('button','mk-item'+(got.includes(e) ? ' gone' : ''), pic(e)); b.dataset.e=e; b.setAttribute('aria-label', nm(it(e)));
      b.onclick=()=>{ if(phase==='listen' && !got.includes(e)) animateOnce(b, 'mk-nod');   // MK1: đang nghe thì món nhún nhẹ, không cắt lời
        if(phase!=='pick' || got.includes(e)) return; sfx.tap(); const left=L.filter(x=>!got.includes(x)), ok=sc.id==='order' ? left[0]===e : left.includes(e);
        if(ok){ got.push(e); b.classList.add('gone'); sfx.drop && sfx.drop(); paint(false); save(); if(got.length===L.length){ say(biSay(it(e)[1], it(e)[3])); finish(); return; } if(!tw && twist()) return; say(biSay(it(e)[1], it(e)[3])); }
        else { animateOnce(b, 'mk-back'); const later_=left.includes(e); msg.textContent=later_ ? tr('Món này bỏ vào sau nhé!','This one goes in later!') : tr('Món này để lần sau nhé!','Not this time!'); say(later_ ? tr('Món này bỏ vào sau nhé. Con nghe lại danh sách không?','This one goes in later. Hear the list again?') : tr('Món này để lần sau nhé. Con nghe lại danh sách không?','Not this time. Hear the list again?')); animateOnce(again, 'mg-pop'); } };
      stall.appendChild(b); });
    stage.__market={L, S, got, phase:()=>phase, re:()=>re, fold:()=>{ tok++; fold(); }};
    save(); read(!p);
  });
}
GAMES.market = {ic:'🛒', vi:'Đi chợ giúp mẹ', en:'Help with the shopping', bg:'#d9a679', start:startMarket, mascot:false};
