'use strict';
/* =========================================================
   🌳 VƯỜN VIỆC TỐT (bản 358, DD4 + TR4) – một trang trong 📒 Sổ của bé, chỉ hiện khi bố mẹ bật (deedsOn). Lời: CHỜ DUYỆT
   - Bé hoặc bố mẹ chạm một việc đã làm: cây lớn thêm một chút và nở thêm một bông.
   - KHÔNG điểm, tiền, sao, chuỗi ngày hay con số nào. Bỏ vài ngày thì cây vẫn còn nguyên.
   - goodDeeds (theo bé): [{k: mã việc, t: chữ tự gõ, at: ngày}], tối đa 200, đầy thì việc cũ nhất tự bớt. Tiền tố CSS dd-.
   ========================================================= */
/* mã, hình, tên việc (Việt, Anh), lời nhận ra công sức (Việt, Anh) */
const DD_GOOD = [
  ['grand','👵','Giúp ông bà','Help Grandma or Grandpa','Con đã để ý ông bà cần gì và giúp ngay.','You noticed what your grandparents needed.'],
  ['share','🤝','Chia sẻ đồ chơi','Share toys','Con đã nhường bạn cùng chơi.','You let a friend join in.'],
  ['sorry','🙏','Nói lời xin lỗi','Say sorry','Con đã dũng cảm nói lời xin lỗi.','It took courage to say sorry.'],
  ['thanks','💐','Nói lời cảm ơn','Say thank you','Con đã nhớ cảm ơn người giúp mình.','You remembered to thank someone.'],
  ['comfort','🤗','An ủi bạn buồn','Comfort a sad friend','Con đã ngồi bên bạn lúc bạn buồn.','You stayed with a friend who was sad.'],
  ['truth','💬','Nói thật','Tell the truth','Con đã nói thật, dù việc đó khó.','You told the truth even though it was hard.'],
  ['sibling','👶','Chơi với em','Play with a little one','Con đã kiên nhẫn chơi cùng em.','You played patiently with a little one.'],
  ['animal','🐶','Chăm con vật','Care for a pet','Con đã nhớ cho con vật ăn uống.','You remembered to feed the animal.'],
  ['litter','🗑️','Nhặt rác','Pick up litter','Con đã nhặt rác bỏ đúng chỗ.','You put the litter where it belongs.'],
  ['save','💡','Tắt đèn, khoá nước','Turn off lights and taps','Con đã nhớ tắt đèn, khoá nước.','You remembered the lights and the tap.'],
  ['wait','🚶','Xếp hàng, chờ lượt','Wait my turn','Con đã bình tĩnh chờ tới lượt mình.','You waited calmly for your turn.'],
  ['return','🎒','Trả lại đồ nhặt được','Return a lost thing','Con đã tìm cách trả đồ cho người bị mất.','You found a way to give it back.']
];
/* việc nhà theo nhóm tuổi – tuổi chỉ để gợi ý, việc nào cũng chọn được */
const DD_HOME = [
  ['3–4 tuổi','Ages 3–4',[['toys','🧸','Cất đồ chơi','Put toys away','Con đã cất từng món đồ chơi vào chỗ của nó.','You put each toy back in its place.'],['basket','👕','Bỏ quần áo vào giỏ','Clothes in the basket','Con đã tự bỏ quần áo vào giỏ.','You put your clothes in the basket yourself.']]],
  ['5–7 tuổi','Ages 5–7',[['bowl','🥣','Dọn bát của mình','Clear my bowl','Con đã cẩn thận mang bát của mình đi cất.','You carried your bowl carefully.'],['plants','🌱','Tưới cây','Water the plants','Con đã nhớ tưới nước cho cây.','You remembered to water the plants.']]],
  ['8–10 tuổi','Ages 8–10',[['fold','👚','Gấp quần áo','Fold clothes','Con đã cố gắng gấp gọn từng chiếc.','You worked hard to fold each one neatly.'],['sweep','🧹','Quét nhà','Sweep the floor','Con đã quét kĩ cả trong góc nhà.','You swept carefully, even the corners.']]],
  ['11 tuổi trở lên','Ages 11 and up',[['cook','🍲','Nấu món đơn giản cùng người lớn','Cook something simple with a grown-up','Con đã kiên nhẫn nấu ăn cùng người lớn.','You cooked patiently with a grown-up.']]]
];
const DD_ALL = [...DD_GOOD, ...DD_HOME.flatMap(g=>g[2])];
const Deeds = {
  MAX:200, tab:'good',
  on(){ return store.get('deedsOn', false)===true; },
  get(){ const a=store.get('goodDeeds', []); return Array.isArray(a) ? a.filter(d=>d && typeof d==='object') : []; },
  add(k, t){ const a=this.get(), d={at:todayKey()}; if(k) d.k=k; else { d.t=String(t||'').trim().slice(0,40); if(!d.t) return null; } a.push(d); store.set('goodDeeds', a.slice(-this.MAX)); return d; },
  undo(){ const a=this.get(); a.pop(); store.set('goodDeeds', a); },
  of(d){ return DD_ALL.find(x=>x[0]===d.k); },
  name(d){ const x=this.of(d); return x ? tr(x[2],x[3]) : String(d.t||''); },
  thanks(d){ const x=this.of(d); return x ? tr(x[4],x[5]) : tr('Con đã làm một việc tốt: ','You did something kind: ')+d.t+'.'; },
  group(){ const l=levelNum(); return l<=0 ? 0 : l<=2 ? 1 : l<=5 ? 2 : 3; },
  /* cây: thân và tán lớn dần theo số việc (chậm dần), mỗi việc một bông, xếp xoắn ốc trong tán */
  tree(L){
    const n=L.length, g=.42+.58*Math.min(1, Math.sqrt(n/60)), o=[], R=92*g, cy=236-120*g, C=['#ff9db8','#ffd166','#ffffff','#c9a4f0','#ff9f6b'], home=new Set(DD_HOME.flatMap(x=>x[2].map(y=>y[0])));
    o.push('<rect width="320" height="280" rx="24" fill="#cfe9f5"/><circle cx="272" cy="44" r="22" fill="#ffe08a"/><path d="M0 238 Q80 218 160 234 T320 230 V256 Q320 280 296 280 H24 Q0 280 0 256Z" fill="#b9dc9a"/>');
    o.push(`<path d="M${160-9*g} 246 Q160 ${246-60*g} ${160-5*g} ${cy} H${160+5*g} Q${164} ${246-60*g} ${160+9*g} 246Z" fill="#8a6243"/><g fill="#6fae5c"><circle cx="${160-R*.55}" cy="${cy+R*.12}" r="${R*.62}"/><circle cx="${160+R*.55}" cy="${cy+R*.12}" r="${R*.62}"/><circle cx="160" cy="${cy-R*.3}" r="${R*.7}"/></g><ellipse cx="160" cy="${cy}" rx="${R*.95}" ry="${R*.72}" fill="#7dbd68"/>`);
    L.forEach((d,i)=>{ const q=Math.sqrt((i+.6)/Math.max(n,14)), a=i*2.39996, x=160+Math.cos(a)*q*R*1.02, y=cy+Math.sin(a)*q*R*.74, r=Math.max(3.4, 7.5-n*.022), c=C[i%5]; o.push(`<g class="dd-f${i===n-1 ? ' new' : ''}" data-h="${home.has(d.k) ? 1 : 0}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g><circle r="${r}" cx="0" cy="${-r*.8}" fill="${c}"/><circle r="${r}" cx="${r*.8}" cy="${r*.3}" fill="${c}"/><circle r="${r}" cx="${-r*.8}" cy="${r*.3}" fill="${c}"/><circle r="${r*.6}" fill="#e88a3c"/></g></g>`); });
    return `<svg class="dd-tree" viewBox="0 0 320 280" role="img" aria-label="${tr('Vườn việc tốt của con','Your kindness garden')}">${o.join('')}</svg>`;
  },
  /* trang trong Sổ của bé: page là khung trang, H là hàm viết lời đầu trang */
  page(page, H){
    H('Hôm nay con đã làm việc tốt nào? Con chạm vào, cây sẽ nở thêm một bông.','What kind thing did you do today? Tap it and the tree grows a flower.');
    const box=el('div','dd-box'), left=el('div','dd-left'), pic=el('div','dd-pic'), msg=el('p','dd-msg'), undo=el('button','nbk-b dd-undo','↩️ '+tr('Bỏ việc vừa ghi','Undo')), right=el('div','dd-right'), tabs=el('div','dd-tabs'), list=el('div','dd-list'); let mine=0;
    const draw=()=>{ pic.innerHTML=this.tree(this.get()); undo.hidden=!mine; };
    const add=(k,t)=>{ const d=this.add(k,t); if(!d) return false; mine++; sfx.sparkle ? sfx.sparkle() : sfx.pop(); draw(); if(!isCalm()){ const f=pic.querySelector('.dd-f.new>g'); if(f) f.classList.add('dd-pop'); } msg.textContent=this.thanks(d); say(this.thanks(d)); return true; };
    undo.onclick=()=>{ if(!mine) return; mine--; this.undo(); sfx.flip(); stopSpeech(); msg.textContent=''; draw(); };
    const chip=(x,to)=>{ const b=el('button','dd-c',`<span>${x[1]}</span><b>${tr(x[2],x[3])}</b>`); b.dataset.k=x[0]; b.onclick=()=>add(x[0]); to.appendChild(b); };
    const paint=()=>{ [...tabs.children].forEach(b=>{ const on=b.dataset.t===this.tab; b.classList.toggle('on',on); b.setAttribute('aria-pressed',String(on)); }); list.innerHTML='';
      if(this.tab==='good'){ const g=el('div','dd-grid'); DD_GOOD.forEach(x=>chip(x,g)); list.appendChild(g); const f=el('div','nbk-row dd-own'), i=document.createElement('input'), b=el('button','nbk-b nbk-go',tr('➕ Ghi','➕ Add')); i.type='text'; i.className='nbk-in'; i.maxLength=40; i.placeholder=tr('Việc tốt khác…','Something else…'); i.setAttribute('aria-label',i.placeholder); b.onclick=()=>{ if(add(null,i.value)) i.value=''; else say(tr('Con ghi việc tốt vào ô trước nhé!','Write it in the box first!')); }; f.append(i,b); list.appendChild(f); }
      else DD_HOME.forEach((G,k)=>{ const h=el('p','dd-age', tr(G[0],G[1])+(k===this.group() ? ' · '+tr('hợp với con','good for you') : '')), g=el('div','dd-grid'); G[2].forEach(x=>chip(x,g)); list.append(h,g); }); };
    [['good','💛 '+tr('Việc tốt','Kind things')],['home','🧹 '+tr('Việc nhà','Helping at home')]].forEach(([t,n])=>{ const b=el('button','nbk-b dd-tab',n); b.dataset.t=t; b.onclick=()=>{ this.tab=t; sfx.tap(); paint(); }; tabs.appendChild(b); });
    left.append(pic,msg,undo); right.append(tabs,list); box.append(left,right); page.appendChild(box); draw(); paint();
  },
  openPage(){ Mini.set('noteTab','deed'); openGame('notebook'); },
  /* mục trong trang bố mẹ */
  parent(sh, row){
    sh.appendChild(el('p','phint',tr('Con hoặc bố mẹ ghi một việc tốt, một việc nhà đã giúp; cây trong vườn nở thêm một bông. Không có điểm, tiền hay chuỗi ngày. Khi khen, bố mẹ nói về việc con làm, ví dụ “Con đã cố gắng gấp gọn từng chiếc”. Không nên trả tiền cho việc nhà hằng ngày.','You or your child note a kind act or a chore, and the tree grows a flower. No points, money or streaks. Praise the effort, for example “You worked hard to fold each one”. Better not to pay for everyday chores.')));
    const b=el('button','pbtn','🌳 '+tr('Mở vườn','Open')); b.id='pDeedOpen'; b.onclick=()=>{ sfx.tap(); closeParent(); this.openPage(); }; const r=row(tr('Ghi việc tốt, xem cây (trong 📒 Sổ của bé)','Note a deed and see the tree (in 📒 My notebook)'), b); r.hidden=!this.on();
    sh.appendChild(row(tr('Cho hiện Vườn việc tốt','Show the kindness garden')+kidNoteHtml(), switchEl(this.on(), v=>{ store.set('deedsOn', !!v); r.hidden=!v; }))); sh.appendChild(r);
    const L=this.get().slice(-10).reverse(); if(L.length){ const ul=el('ul','pexlist'); L.forEach(d=>{ const li=el('li'), x=this.of(d); li.textContent=(x ? x[1] : '💛')+' '+this.name(d)+' · '+String(d.at||'').split('-').reverse().join('/'); ul.appendChild(li); }); sh.appendChild(ul); }
    sh.appendChild(el('p','phint',tr('📝 Danh sách việc và lời khen đang chờ duyệt.','📝 Awaiting review.')));
  }
};
