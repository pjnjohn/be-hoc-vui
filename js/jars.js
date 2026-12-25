'use strict';
/* =========================================================
   🐷 BA HŨ CỦA BÉ (bản 357, TR2) – tab trong Đồng hồ & tiền. Lời: CHỜ DUYỆT
   - Tiền giả vờ. Mỗi tuần 5 tờ 5.000 đồng, bé chia vào 3 hũ: tiêu, để dành, chia sẻ. Ba tuần là một ván.
   - Hũ để dành chưa đủ mua quà thì chơi thêm tuần nữa, không có thua. Ván mới luôn bắt đầu từ 0, KHÔNG lưu số dư.
   ========================================================= */
const Jars = {
  NOTE: 5000, PER: 5, WEEKS: 3, GOAL: 50000,
  WISH: [['⚽','quả bóng','a ball'],['📚','bộ truyện','a set of story books'],['🎨','hộp màu vẽ','a paint box'],['🧩','bộ xếp hình','a jigsaw puzzle']],
  JAR: [['s','🛍️','Tiêu','Spend','#ffd9b0','#e8913f'],['k','🐷','Để dành','Save','#ffd0de','#e0708f'],['g','💝','Chia sẻ','Share','#cfe8d4','#4f9d68']],
  GIVE: [['📖','thư viện lớp','the class library','Lớp mình có thêm sách để đọc chung.','The class has more books to share.'],['🌳','trồng cây xanh','planting trees','Sân trường có thêm bóng mát.','The school yard gets more shade.'],['🎒','bạn ở vùng lũ','children in flooded areas','Các bạn có thêm sách vở để đi học lại.','They get school things to go back to class.']],
  /* hũ thủy tinh: p = phần đầy 0–1 */
  svg(p, c){ const h=Math.round(92*Math.max(0, Math.min(1,p))); return `<svg class="jr-svg" viewBox="0 0 120 140" aria-hidden="true"><path d="M24 30 H96 Q110 40 110 58 V116 Q110 134 92 134 H28 Q10 134 10 116 V58 Q10 40 24 30Z" fill="#ffffffb0" stroke="#8fa3b8" stroke-width="3"/><clipPath id="jrc"><path d="M25 32 H95 Q108 41 108 58 V116 Q108 132 92 132 H28 Q12 132 12 116 V58 Q12 41 25 32Z"/></clipPath><rect class="jr-fill" clip-path="url(#jrc)" x="10" y="${132-h}" width="100" height="${h}" fill="${c}" opacity=".85"/><rect x="26" y="12" width="68" height="18" rx="7" fill="${c}"/><path d="M24 62 V104" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/></svg>`; },
  open(area){
    const K=window.__cmKit, money=K.money, mSay=K.moneySay, T=this; area.classList.add('jr-area');
    const top=el('div','jr-top'), row=el('div','jr-row'), tray=el('div','jr-tray'), nav=el('div','jr-nav'); area.append(top, row, tray, nav);
    let wish, week, sum, put, left, busy, gen=0;   // put: các tờ đã bỏ trong tuần này, để bỏ bớt được
    const btn=(h,fn,cls)=>{ const b=el('button','cmbtn '+(cls||''),h); b.onclick=fn; return b; };
    const head=()=>{ top.innerHTML=`<span class="jr-wish">${wish[0]} <b>${money(T.GOAL)}</b></span><span class="jr-week">${tr('Tuần','Week')} ${week}</span>`; };
    const jars=()=>{ row.innerHTML=''; T.JAR.forEach(([k,ic,v,e,c,d])=>{ const b=el('button','jr-jar',`<span class="jr-pic">${T.svg(sum[k]/T.GOAL, d)}<i>${ic}</i></span><b>${tr(v,e)}</b><small>${money(sum[k])}</small>`); b.dataset.k=k; b.style.setProperty('--jc', c); b.setAttribute('aria-label', `${tr(v,e)}: ${money(sum[k])}`); b.onclick=()=>drop(k); row.appendChild(b); }); };
    function draw(){ head(); jars(); tray.innerHTML=''; for(let i=0;i<left;i++){ const n=el('div','jr-note', K.noteHTML(T.NOTE)); tray.appendChild(n); const home=()=>{ n.style.transform=''; };
        draggable(n, {onStart(){}, onMove(x,y){ n.style.transform=`translate(${x}px,${y}px)`; }, onDrop(x,y){ const j=[...row.children].find(b=>{ const r=b.getBoundingClientRect(); return x>=r.left && x<=r.right && y>=r.top && y<=r.bottom; }); if(j) drop(j.dataset.k); else home(); }}); }
      if(!left) tray.appendChild(el('div','jr-done', tr('Chia xong tuần này rồi!','This week is all shared out!')));
      nav.innerHTML=''; const u=btn('↩️ '+tr('Bỏ bớt','Undo'), ()=>{ const k=put.pop(); if(!k || busy) return; sum[k]-=T.NOTE; left++; sfx.flip(); draw(); }, 'jr-back'), n=btn('➡️ '+(week>=T.WEEKS && sum.k>=T.GOAL ? tr('Đi mua quà','Buy it') : tr('Sang tuần sau','Next week')), next); u.disabled=!put.length; n.disabled=left>0; nav.append(u,n); }
    function drop(k){ if(busy || !left) return; left--; sum[k]+=T.NOTE; put.push(k); sfx.tap(); draw(); const j=row.querySelector(`[data-k="${k}"]`); if(j && !isCalm()) animateOnce(j,'tapjump'); }
    function next(){ if(busy || left) return; const short=T.GOAL-sum.k; if(week>=T.WEEKS && short<=0){ share(); return; }
      week++; left=T.PER; put=[]; sfx.good(); draw(); say(short<=0 ? tr('Hũ để dành đủ tiền mua quà rồi. Tuần này con chia tiếp nhé!','The save jar has enough for the gift. Share out this week too!') : tr(`Tuần mới, con có thêm ${mSay(T.PER*T.NOTE)}. Còn ${mSay(short)} nữa là mua được ${wish[1]}.`, `A new week! You get ${mSay(T.PER*T.NOTE)} more. ${mSay(short)} to go for ${wish[2]}.`)); }
    function share(){ if(!sum.g){ end(null); return; } busy=true; top.innerHTML=''; row.innerHTML=''; tray.innerHTML=''; nav.innerHTML=''; top.appendChild(el('div','ask jr-ask', tr('Hũ chia sẻ, con muốn góp cho ai?','Who would you like to share with?')));
      T.GIVE.forEach((g,i)=>{ const b=el('button','jr-jar jr-give',`<span class="jr-em">${g[0]}</span><b>${tr(g[1],g[2])}</b>`); b.onclick=()=>{ sfx.good(); end(g); }; row.appendChild(b); }); say(tr('Hũ chia sẻ, con muốn góp cho ai?','Who would you like to share with?')); }
    function end(g){ busy=true; const my=++gen, txt=tr(`Con đã kiên nhẫn để dành ${week} tuần nên mua được ${wish[1]}.`, `You saved patiently for ${week} weeks, so you can buy ${wish[2]}.`)+(g ? ' '+tr(g[3],g[4]) : ''); top.innerHTML=''; tray.innerHTML=''; nav.innerHTML=''; row.innerHTML=''; row.appendChild(el('div','jr-end',`<div class="jr-gift">${wish[0]}${g ? `<small>${g[0]}</small>` : ''}</div><p>${txt}</p>`)); sfx.sparkle && sfx.sparkle(); addStar(); if(!isCalm()) burstAt(row, 14);
      const again=()=>{ if(my===gen && row.isConnected) start(); }; nav.appendChild(btn('🔁 '+tr('Ván mới','Play again'), ()=>{ stopSpeech(); again(); })); afterSay([praise(), txt], ()=>later(again, 2500)); }
    function begin(w){ wish=w; week=1; left=T.PER; put=[]; busy=false; draw(); say(tr(`Con muốn mua ${w[1]} giá ${mSay(T.GOAL)}. Tuần này con có ${mSay(T.PER*T.NOTE)}. Con chia vào ba hũ nhé!`, `You want ${w[2]} for ${mSay(T.GOAL)}. This week you have ${mSay(T.PER*T.NOTE)}. Share it into three jars!`)); }
    function start(){ gen++; busy=true; sum={s:0,k:0,g:0}; top.innerHTML=''; nav.innerHTML=''; tray.innerHTML=''; row.innerHTML=''; top.appendChild(el('div','ask jr-ask', tr('Con muốn để dành mua gì?','What would you like to save for?')));
      T.WISH.forEach(w=>{ const b=el('button','jr-jar jr-give',`<span class="jr-em">${w[0]}</span><b>${tr(w[1],w[2])}</b><small>${money(T.GOAL)}</small>`); b.onclick=()=>{ sfx.tap(); begin(w); }; row.appendChild(b); }); say(tr('Con muốn để dành mua gì?','What would you like to save for?')); }
    area.__jr={sum:()=>({...sum}), week:()=>week, left:()=>left}; start();
  }
};
/* =========================================================
   🍋 HỘI CHỢ NHỎ (bản 359, TR5) – quầy nước chanh giả vờ, gợi ý cho lớp 5. Lời: CHỜ DUYỆT
   Mua đồ → đặt giá → chọn số cốc bán được → tính phần còn lại → để dành hay chia sẻ.
   Không dạy lãi suất. Bán chưa đủ tiền mua đồ thì bạn đồng hành gợi ý đổi giá hay bớt đồ, không có thua. Không lưu gì.
   ========================================================= */
const Fair = {
  /* mỗi phần đủ pha 10 cốc: hình, tên Việt, tên Anh, giá */
  BUY: [['🍋','túi chanh','a bag of lemons',15000],['🍯','lọ mật ong','a jar of honey',9000],['🥤','chục cốc giấy','ten paper cups',5000]], CUPS:10, MAX:3,
  calc(q, price, sold){ const cost=q.reduce((a,n,i)=>a+n*this.BUY[i][3],0), cups=this.CUPS*Math.min(...q), s=Math.min(sold,cups); return {cost, cups, sold:s, got:s*price, rest:s*price-cost}; },
  /* gợi ý khi chưa đủ tiền mua đồ */
  hint(q, price, sold){ const c=this.calc(q,price,sold), m=Math.min(...q); if(q.some(n=>n>m)) return tr('Có món mua nhiều hơn mức cần. Mình thử bớt món đó nhé!','You bought more of one thing than you need. Try buying less of it!');
    if(c.sold<c.cups) return tr('Mình pha dư nhiều cốc. Mình thử bán thêm hoặc mua ít đồ hơn nhé!','There are many cups left. Sell more or buy less!'); return tr('Giá một cốc hơi thấp so với tiền mua đồ. Mình thử tăng giá một chút nhé!','The price is a little low for what you spent. Try a slightly higher price!'); },
  open(area){
    const K=window.__cmKit, money=K.money, mSay=K.moneySay, F=this; area.classList.add('jf-area'); let q, price, sold, gen=0;
    const btn=(h,fn,cls)=>{ const b=el('button','cmbtn '+(cls||''),h); b.onclick=fn; return b; };
    const step=(cls,html,val,lo,hi,fn,label)=>{ const c=el('div','jf-c '+cls,html), r=el('div','jf-st'), m=el('button','jf-pm','−'), v=el('b','jf-v',val), p=el('button','jf-pm','+'); m.setAttribute('aria-label',tr('Bớt ','Less ')+label); p.setAttribute('aria-label',tr('Thêm ','More ')+label); m.disabled=lo; p.disabled=hi; m.onclick=()=>{ sfx.tap(); fn(-1); }; p.onclick=()=>{ sfx.tap(); fn(1); }; r.append(m,v,p); c.appendChild(r); return c; };
    function plan(){ const c=F.calc(q,price,sold); sold=c.sold; area.innerHTML=''; const top=el('div','jf-row jf-buy'), mid=el('div','jf-row jf-sell');
      F.BUY.forEach((b,i)=>top.appendChild(step('',`<span class="jf-e">${b[0]}</span><b>${tr(b[1],b[2])}</b><small>${money(b[3])}</small>`, q[i], q[i]<=0, q[i]>=F.MAX, d=>{ const was=F.calc(q,price,sold).cups; q[i]+=d; const now=F.calc(q,price,sold).cups; if(sold===was) sold=now; plan(); }, tr(b[1],b[2]))));
      mid.append(step('',`<b>${tr('Giá một cốc','Price per cup')}</b>`, money(price), price<=1000, price>=10000, d=>{ price+=d*1000; plan(); }, tr('giá','price')), step('',`<b>${tr('Bán được','Cups sold')}</b><small>${tr('pha được','can make')} ${c.cups}</small>`, `${c.sold} ${tr('cốc','cups')}`, c.sold<=0, c.sold>=c.cups, d=>{ sold=Math.max(0,Math.min(c.cups,c.sold+d*5)); plan(); }, tr('số cốc','cups')));
      const go=btn('🏪 '+tr('Tính tiền','Count the money'), count); go.disabled=c.cups===0; area.append(el('div','ask jf-ask',tr('Quầy nước chanh của con','Your lemonade stand')), top, el('div','jf-cost',`${tr('Tiền mua đồ','Spent')}: <b>${money(c.cost)}</b>`), mid, go); }
    function count(){ const c=F.calc(q,price,sold); area.innerHTML=''; const box=el('div','jf-sum',`<p>💰 ${tr('Bán được','Earned')}: ${c.sold} × ${money(price)} = <b>${money(c.got)}</b></p><p>🛒 ${tr('Tiền mua đồ','Spent')}: <b>${money(c.cost)}</b></p>`); area.appendChild(box);
      if(c.rest<=0){ const h=c.rest===0 ? tr('Vừa đủ tiền mua đồ, chưa còn lại đồng nào. ','It just covers what you spent. ') : tr('Chưa đủ tiền mua đồ rồi. ','It does not cover what you spent yet. '), t=h+F.hint(q,price,sold); area.append(el('p','jf-hint','💡 '+t), btn('↩️ '+tr('Sửa kế hoạch','Change the plan'), ()=>{ stopSpeech(); sfx.tap(); plan(); })); say(t); return; }
      const ask=tr('Con còn lại bao nhiêu tiền?','How much is left?'), row=el('div','jf-row jf-pick'), hint=el('p','jf-hint'); let ok=false; const wrong=[...new Set([c.rest+5000, c.rest>5000 ? c.rest-5000 : c.rest+10000, c.got])].filter(x=>x!==c.rest).slice(0,2);
      shuffle([c.rest,...wrong]).forEach(v=>{ const b=el('button','jf-a',money(v)); b.dataset.v=v; b.onclick=()=>{ if(ok) return; if(v!==c.rest){ sfx.tap(); b.classList.add('off'); hint.textContent='💡 '+tr(`Lấy ${money(c.got)} trừ ${money(c.cost)} nhé.`,`Take ${money(c.cost)} away from ${money(c.got)}.`); say(tr(`Con lấy ${mSay(c.got)} trừ ${mSay(c.cost)} nhé.`,`Take ${mSay(c.cost)} away from ${mSay(c.got)}.`)); return; } ok=true; b.classList.add('ok'); sfx.good(); burst(b); afterSay([praise(), tr(`Còn lại ${mSay(c.rest)}.`,`${mSay(c.rest)} left.`)], ()=>later(()=>use(c),500)); }; row.appendChild(b); });
      area.append(el('div','ask jf-ask',ask), row, hint); say(ask); }
    const burst=b=>{ if(!isCalm()) burstAt(b, 12); };
    function use(c){ if(!area.isConnected) return; area.innerHTML=''; const row=el('div','jf-row jf-pick'), t=tr(`Còn lại ${money(c.rest)}. Con muốn làm gì?`,`${money(c.rest)} left. What will you do?`); [['🐷',tr('Để dành','Save it'),tr('Con để dành để lần sau mua thêm chanh, làm quầy to hơn.','You save it to buy more lemons for a bigger stand.')],['💝',tr('Chia sẻ','Share it'),tr('Con góp một phần cho thư viện lớp để các bạn có thêm sách.','You give some to the class library for more books.')],['🤝',tr('Mỗi thứ một nửa','Half and half'),tr('Con để dành một nửa, chia sẻ một nửa.','You save half and share half.')]].forEach(([e,n,s])=>{ const b=el('button','jf-a jf-use',`<span class="jf-e">${e}</span>${n}`); b.onclick=()=>{ sfx.good(); end(e,s); }; row.appendChild(b); }); area.append(el('div','ask jf-ask',t), row); say(tr('Con muốn làm gì với phần còn lại?','What will you do with the money left?')); }
    function end(e,s){ const my=++gen, t=s+' '+tr('Con đã tự lên kế hoạch và tính toán cẩn thận.','You planned and counted carefully.'), again=()=>{ if(my===gen && area.isConnected) start(); }; area.innerHTML=''; area.append(el('div','jr-end',`<div class="jr-gift">${e}</div><p>${t}</p>`), btn('🔁 '+tr('Mở quầy mới','New stand'), ()=>{ stopSpeech(); again(); })); addStar(); if(!isCalm()) burstAt(area,14); afterSay([t], ()=>later(again,2500)); }
    function start(){ gen++; q=[1,1,1]; price=2000; sold=10; plan(); say(tr('Con mở quầy nước chanh nhé! Con chọn đồ cần mua, đặt giá một cốc, rồi chọn số cốc bán được.','Open a lemonade stand! Choose what to buy, set a price and choose how many cups you sell.')); }
    Mascot.alt=()=>true; Mascot.quiet(); start(); return ()=>{ gen++; Mascot.alt=null; };   // lời đã hiện trên màn: Gấu chỉ đọc, không hiện bong bóng che chữ
  }
};
