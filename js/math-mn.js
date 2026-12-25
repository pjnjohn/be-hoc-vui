'use strict';
/* =========================================================
   🔢 TOÁN MẦM NON, BA KIỂU BÀI TAY (bản 372, GC4b)
   - flash: nhìn nhanh 1–10 món rồi khăn phủ, bé chọn thẻ chấm, thẻ ngón tay hoặc chữ số; xem lại bao nhiêu lần cũng được.
   - ghép chữ số với số lượng: dùng khung match sẵn có.
   - bond: gộp và tách – ngôi nhà số, hai bàn tay, chia quả ra hai đĩa (chia cách nào cũng đúng).
   Ba mức bắt đầu theo tuổi mầm non bố mẹ chọn (settings.mnAge); đúng ngay 4 bài liền thì lên một mức. Không khoá gì.
   Bài có sp:'mnm' là một KỸ NĂNG NHỎ (key 'flash:4', 'num:6', 'bond:7'): lần đầu gặp thì hẹn ôn 1 → 3 → 7 ngày, tới hạn sinh bài MỚI cùng kỹ năng.
   Tiền tố CSS mnm-. Mọi lời: CHỜ DUYỆT.
   ========================================================= */
const MnMath = {
  /* mức: 0 = 3–4 tuổi, 1 = chưa chọn, 2 = 5–6 tuổi. up = số mức bé tự lên (mất khi bố mẹ đổi tuổi) */
  base(){ return settings.mnAge==='small' ? 0 : settings.mnAge==='big' ? 2 : 1; },
  _s(){ const s=store.get('mnMath', null), b=this.base(); return s && typeof s==='object' && s.b===b ? {b, up:Math.max(0, Math.min(2, s.up|0)), run:Math.max(0, s.run|0)} : {b, up:0, run:0}; },
  lv(){ const s=this._s(); return Math.min(2, s.b+s.up); },
  note(ok){ const s=this._s(); s.run=ok ? s.run+1 : 0; if(s.run>=4 && s.b+s.up<2){ s.up++; s.run=0; } store.set('mnMath', s); },
  /* hình: chấm, khung 10 ô, ngón tay, đồ vật */
  dots(n){ const P=n<=6 ? CNU_DICE[n].map(([x,y])=>[14+x*18, 14+y*18]) : Array.from({length:n}, (_,i)=>[8+(i%5)*11, i<5 ? 20 : 44]);
    return `<svg class="mnm-pic" viewBox="0 0 64 64" aria-hidden="true">${P.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${n<=6 ? 7 : 4.6}" fill="#4f86cf"/>`).join('')}</svg>`; },
  ten(n){ let s=''; for(let i=0;i<10;i++){ const x=2+(i%5)*12, y=20+Math.floor(i/5)*12; s+=`<rect x="${x}" y="${y}" width="12" height="12" fill="#fffdf7" stroke="#8f88b8" stroke-width="1.2"/>`+(i<n ? `<circle cx="${x+6}" cy="${y+6}" r="4.4" fill="${i<5 ? '#4f86cf' : '#e58a3a'}"/>` : ''); }
    return `<svg class="mnm-pic" viewBox="0 0 64 64" aria-hidden="true">${s}</svg>`; },
  /* một bàn tay giơ n ngón (0–5): trỏ, giữa, áp út, út rồi tới ngón cái; ngón không giơ thì gập lại */
  hand(n, flip){ const F=[[17,9],[27,5],[37,8],[46,16]], C='fill="#ffd3a8" stroke="#b9783f" stroke-width="2"'; let s='';
    F.forEach(([x,y],i)=>{ const up=i<n; s+=`<rect x="${x-4.5}" y="${up ? y : 32}" width="9" height="${up ? 42-y : 12}" rx="4.5" ${C}/>`; });
    s+=`<rect x="11" y="33" width="41" height="26" rx="11" ${C}/>`+(n>=5 ? `<rect x="-2" y="33" width="20" height="9.5" rx="4.7" transform="rotate(28 8 38)" ${C}/>` : `<rect x="17" y="42" width="19" height="8.5" rx="4.2" ${C}/>`);
    return `<svg class="mnm-pic" viewBox="-2 0 64 64" aria-hidden="true"><g${flip ? ' transform="translate(60 0) scale(-1 1)"' : ''}>${s}</g></svg>`; },
  hands(n){ return n<=5 ? this.hand(n) : `<span class="mnm-two">${this.hand(5)}${this.hand(n-5, true)}</span>`; },
  things(e, n){ return `<span class="mnm-things${n>6 ? ' many' : ''}">${`<i>${e}</i>`.repeat(n)}</span>`; },
  near(n, lo, hi){ const L=shuffle([n-1, n+1, n-2, n+2].filter(x=>x>=lo && x<=hi)).slice(0,2); for(let x=lo; L.length<2 && x<=hi; x++) if(x!==n && !L.includes(x)) L.push(x); return [n, ...L].sort((a,b)=>a-b); },
  item(){ return pick(COUNT_ITEMS); },
  /* ---------- sinh bài ---------- */
  flash(want){ const lv=this.lv(), top=lv===0 ? (this._s().run>=2 ? 4 : 3) : lv===1 ? 5 : 10, n=want||randInt(1, top), max=Math.max(top, n);
    const how=n>5 ? 'ten' : pick(lv===0 ? ['few','dice'] : ['few','dice','five','rows']), e=this.item();
    const pos=how==='few' ? shuffle([0,1,2,3,4,5]).slice(0,n).map(c=>[18+c%3*32+randInt(-5,5), 28+Math.floor(c/3)*44+randInt(-5,5)]) : how==='dice' ? CNU_DICE[n].map(([x,y])=>[34+x*16, 20+y*30]) : how==='rows' ? Array.from({length:n}, (_,i)=>[30+Math.floor(i/2)*20, i%2 ? 72 : 28]) : Array.from({length:n}, (_,i)=>[10+i%5*20, i<5 ? 25 : 75]);
    const g=n>5 ? [5, n-5] : n===3 ? [2,1] : n===4 ? [2,2] : n===5 ? [3,2] : [n], card=lv===0 ? pick(['dots','fingers']) : lv===1 ? pick(['dots','fingers','num','num']) : pick(['num','num','fingers']);
    return {fmt:'flash', sp:'mnm', key:'flash:'+n, topic:tr('Nhận nhanh số lượng','Quick look'), n, how, e, g, card, at:pos.map((p,i)=>[p[0], p[1], i<g[0] ? 0 : 1]), opts:this.near(n, 1, Math.min(10, Math.max(3, max))),
      ask:tr('Con nhìn nhanh xem có mấy cái nhé!','Take a quick look. How many?'), tip:tr('Khăn mở rồi. Mình nhìn xem có mấy nhóm nhỏ nhé!','The cloth is open. Can you see small groups?'),
      rightSay:g.length>1 ? tr(`${num(g[0])} và ${num(g[1])} là ${num(n)}.`, `${num(g[0])} and ${num(g[1])} make ${num(n)}.`) : tr(`Có ${num(n)}.`, `${num(n)}!`)}; },
  match(want){ const lv=this.lv(), top=lv===0 ? 5 : 10, n=want||randInt(1, top), rest=shuffle(Array.from({length:Math.max(top, n)}, (_,i)=>i+1).filter(x=>x!==n)).slice(0,2), e=this.item();
    const how=pick(lv===0 ? ['dots','things'] : ['dots','things','ten','fingers']), draw=x=>how==='dots' ? this.dots(x) : how==='ten' ? this.ten(x) : how==='fingers' ? this.hands(x) : this.things(e, x);
    return {fmt:'match', sp:'mnm', key:'num:'+n, how, topic:tr('Ghép số với số lượng','Match numbers and amounts'), pairs:shuffle([n, ...rest]).map(x=>[String(x), draw(x)]),
      ask:tr('Con chạm một số, rồi chạm vào hình có đúng từng ấy nhé!','Tap a number, then tap the picture with that many!'), tip:tr('Con chạm từng cái và đếm xem có mấy nhé!','Point to each one and count!')}; },
  bond(want){ const lv=Math.max(1, this.lv()), top=lv===1 ? 5 : 10, n=want||randInt(2, top), e=this.item();
    const K=['house']; if(n>=3 && n<=10) K.push('split'); if(n<=10) K.push('hands'); const kind=pick(K);
    const lo=Math.max(1, kind==='hands' ? n-5 : 1), hi=Math.min(n-1, kind==='hands' ? 5 : n-1), a=randInt(lo, hi), b=n-a, base={fmt:'bond', sp:'mnm', key:'bond:'+n, topic:tr('Gộp và tách trong phạm vi 10','Part and whole to 10'), kind, n, a, b, e};
    const sum=tr(`${num(a)} và ${num(b)} là ${num(n)}.`, `${num(a)} and ${num(b)} make ${num(n)}.`);
    if(kind==='split') return Object.assign(base, {ask:tr(`Có ${num(n)} ${cName(e)}. Con chia ra hai đĩa nhé, chia cách nào cũng được!`, `Here are ${num(n)} ${cName(e)}. Share them onto two plates, any way you like!`), tip:tr('Con chạm một cái để chuyển nó sang đĩa bên kia nhé!','Tap one to move it to the other plate!'), rightSay:sum});
    if(kind==='hands') return Object.assign(base, {opts:this.near(n, 2, Math.min(10, Math.max(top, n)+1)), ask:tr('Hai bàn tay giơ tất cả mấy ngón?','How many fingers on both hands?'), tip:tr(`Tay này giơ ${num(a)} ngón rồi. Mình đếm tiếp nhé!`, `This hand shows ${num(a)}. Let's count on!`), rightSay:sum});
    return Object.assign(base, {opts:this.near(b, 1, Math.max(3, n-1)), ask:tr(`Nhà có ${num(n)} ${cName(e)}. Phòng này có ${num(a)}. Phòng kia có mấy?`, `The house has ${num(n)} ${cName(e)}. This room has ${num(a)}. How many are in the other room?`),
      tip:tr(`Mình đếm tiếp từ ${num(a)} tới ${num(n)} nhé!`, `Let's count on from ${num(a)} to ${num(n)}!`), rightSay:sum}); },
  /* bài mới cho một kỹ năng tới hạn ôn; mã lạ thì null */
  fresh(k){ const m=/^(flash|num|bond):(\d+)$/.exec(String(k)); if(!m) return null; const n=+m[2], lo=m[1]==='bond' ? 2 : 1; return n>=lo && n<=10 ? this[m[1]==='num' ? 'match' : m[1]](n) : null; }
};
Review.FRESH.mnm = k => MnMath.fresh(k);
/* bài của Toán mầm non: bé 3–4 tuổi chưa có gộp/tách cho tới khi lên mức */
{ const old=MATH_TASKS.mn, F=r=>MnMath.flash(), M=r=>MnMath.match(), B=r=>MnMath.bond();
  Object.defineProperty(MATH_TASKS, 'mn', {configurable:true, enumerable:true, get:()=>MnMath.lv()===0 ? [F, M, ...old] : [F, M, B, ...old]}); }

/* thẻ trả lời chung: chọn đúng thì solve; chọn nhầm thì thẻ mờ đi, không âm báo sai */
MnMath.cards = function(box, t, ans, html, api, reveal){
  const row=el('div','mnm-row'); let miss=0;
  t.opts.forEach(n=>{ const b=ftile(n, html(n), 'ftile mnm-card'); b.setAttribute('aria-label', String(n));
    b.onclick=()=>{ if(b.disabled) return; if(n===ans){ b.classList.add('ok'); reveal(9); api.solve(); } else { b.disabled=true; b.classList.add('out'); reveal(++miss); api.miss(); } }; row.appendChild(b); });
  box.__hint=()=>({a:[...row.children].find(b=>b.__v===ans)});
  box.__auto=async()=>{ await fwait(450); [...row.children].find(b=>b.__v===ans).click(); };
  return row; };

FORMATS.flash = function(box, t, api){
  const c=el('div','cnu-box k-'+(t.how==='few' ? 'few' : t.how==='ten' ? 'ten' : 'dice')), wrap=el('div','cnu'); let turn=0;
  t.at.forEach(([x,y,g])=>{ const i=el('span','cnu-i g'+g, t.how==='few' ? `<span>${t.e}</span>` : '<i></i>'); i.style.left=x+'%'; i.style.top=y+'%'; c.appendChild(i); });
  c.appendChild(el('div','cnu-cloth','❓'));
  const open=()=>{ turn++; c.dataset.open='1'; c.classList.remove('shut'); };
  const look=()=>{ const my=++turn; c.classList.remove('shut'); later(()=>{ if(my===turn && c.isConnected && !c.dataset.open) c.classList.add('shut'); }, 2000); };
  const again=el('button','cnu-again','👀 '+tr('Xem lại','Look again')); again.onclick=()=>{ sfx.tap(); look(); };
  const lit=g=>c.querySelectorAll('.cnu-i.g'+g).forEach(b=>b.classList.add('lit'));
  wrap.append(c, again);
  box.append(wrap, MnMath.cards(box, t, t.n, n=>t.card==='num' ? String(n) : t.card==='fingers' ? MnMath.hands(n) : MnMath.dots(n), api, k=>{ open(); if(k===9){ lit(0); later(()=>lit(1), 700); } }));
  look();
};
FORMATS.flash.valid = t => t.n>=1 && t.n<=10 && Array.isArray(t.at) && t.at.length===t.n && Array.isArray(t.opts) && t.opts.length===3 && new Set(t.opts).size===3 && t.opts.includes(t.n) && t.opts.every(x=>x>=1 && x<=10) ? null : 'flash sai số lượng';

FORMATS.bond = function(box, t, api){
  if(t.kind==='split'){
    const row=el('div','mnm-plates'), A=el('div','mnm-plate'), B=el('div','mnm-plate two'), ok=el('button','fok','✅'); ok.setAttribute('aria-label', tr('Xong','Done')); ok.disabled=true;
    const cnt=()=>{ const a=A.querySelectorAll('.mnm-it').length, b=t.n-a; A.dataset.n=a; B.dataset.n=b; ok.disabled=!a || !b; };
    const go=(it, to)=>{ if(it.parentElement===to) return; to.appendChild(it); sfx.pop(); cnt(); };
    for(let i=0;i<t.n;i++){ const it=ftile(i, t.e, 'ftile emo mnm-it'); it.setAttribute('aria-label', cName(t.e)); it.dataset.notap='1'; it.onclick=()=>go(it, it.parentElement===A ? B : A); fdraggable(it, ()=>[A, B], d=>go(it, d)); A.appendChild(it); }
    ok.onclick=()=>{ const a=+A.dataset.n, b=+B.dataset.n; if(!a || !b) return; t.rightSay=tr(`${num(a)} và ${num(b)} cũng là ${num(t.n)}!`, `${num(a)} and ${num(b)} make ${num(t.n)} too!`); api.solve(); };
    row.append(A, B); box.append(row, ok); cnt();
    box.__hint=()=>ok.disabled ? {a:A.querySelector('.mnm-it'), b:B} : {a:ok};
    box.__auto=async()=>{ for(let i=0;i<t.a;i++){ await fwait(120); A.querySelector('.mnm-it').click(); } await fwait(450); ok.click(); };
    return;
  }
  let pic, reveal;
  if(t.kind==='hands'){ pic=el('div','mnm-hands', MnMath.hand(t.a)+MnMath.hand(t.b, true)); reveal=k=>{ if(k>=2 && !pic.dataset.n){ pic.dataset.n='1'; [...pic.children].forEach((s,i)=>{ const w=el('span','mnm-h'); s.replaceWith(w); w.append(s, el('b', null, String(i ? t.b : t.a))); }); } }; }
  else { pic=el('div','mnm-house', `<div class="mnm-roof"><b>${t.n}</b></div><div class="mnm-rooms"><div class="mnm-room">${MnMath.things(t.e, t.a)}</div><div class="mnm-room q">❓</div></div>`); const q=pic.querySelector('.q');
    reveal=k=>{ if(k>=2){ q.innerHTML=MnMath.things(t.e, t.b); q.classList.toggle('dim', k!==9); } }; }
  box.append(pic, MnMath.cards(box, t, t.kind==='hands' ? t.n : t.b, String, api, reveal));
};
FORMATS.bond.valid = t => { if(!(t.n>=2 && t.n<=10 && t.a>=1 && t.b>=1 && t.a+t.b===t.n)) return 'gộp/tách sai số'; if(t.kind==='split') return null;
  const ans=t.kind==='hands' ? t.n : t.b; if(t.kind==='hands' && (t.a>5 || t.b>5)) return 'tay quá 5 ngón'; return t.opts.length===3 && new Set(t.opts).size===3 && t.opts.includes(ans) && t.opts.every(x=>x>=1 && x<=10) ? null : 'thẻ trả lời sai'; };
