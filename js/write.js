'use strict';
/* =========================================================
   📝 TẬP VIẾT VĂN (bản 360, VV3) – cửa Vẽ và truyện. Lời: CHỜ DUYỆT
   Bốn bước: 💡 Nghĩ (chọn chủ đề bằng hình) → 🎤 Kể miệng (thu giọng ≤ 60 giây, chỉ trên máy) → 🧩 Xếp ý (mở – thân – kết) → ✏️ Viết (chọn câu mẫu, đổi từ, hoặc tự gõ).
   - Không chấm, không đếm lỗi, không khoá theo lớp (lớp chỉ chọn kiểu bài mở sẵn). Bước nào cũng quay lại được.
   - writings (theo bé): [{id, k: kiểu, t: chủ đề, o: thứ tự ý, s: [[câu]] theo ý, at, d: xong}], tối đa 30 bài; đầy thì báo, không tự xoá. Chỉ lưu chữ.
     câu: {i: số câu mẫu, v: [từ đã chọn], x: chữ} hoặc {x: chữ bé tự viết}.
   - Thư, bưu thiếp (VV4, kiểu 'card'): đi thẳng vào bước Viết theo khung thư; ở màn xong bài chọn khung (f) và dán một tranh của bé (a: mã tranh).
   - Viết tay (VV4): js/write-hand.js. Xem, chia sẻ, in: chỉ ở trang bố mẹ (writeSection).
   - Ngân hàng câu ở js/write-bank.js. Tiền tố CSS wr-.
   ========================================================= */
const WrBook = {
  MAX:30, PER:3, LEN:120,
  get(){ const a=store.get('writings', []); return Array.isArray(a) ? a.filter(w=>w && typeof w==='object' && w.id) : []; },
  put(w){ const a=this.get(), i=a.findIndex(x=>x.id===w.id); if(i>=0) a[i]=w; else { if(a.length>=this.MAX) return false; a.unshift(w); } store.set('writings', a); return true; },
  async del(id){ store.set('writings', this.get().filter(w=>w.id!==id)); if(typeof KidRec==='object') await KidRec.del(KidRec.key('write|'+id, 0)); },
  kind:id=>WR_KINDS.find(k=>k.id===id),
  bank(k, t, p){ const x=k.T[t] && k.T[t][2]; return [...(x && x.only && x.only.includes(p) ? [] : k.P[p][3]), ...((x && x[p])||[])].map(s=>s.replace(/#/g, x && x.me || 'em')); },
  /* tách câu mẫu thành [chữ | {n, opts}] */
  split(tpl, name){ let n=0; return tpl.split(/(\{[^}]*\})/).filter(Boolean).map(s=>s[0]==='{' ? {n:n++, opts:s.slice(1,-1).split('|')} : s.replace(/@/g, name)); },
  cap:s=>s.charAt(0).toUpperCase()+s.slice(1),
  text(tpl, name, v){ return this.cap(this.split(tpl, name).map(p=>typeof p==='string' ? p : p.opts[((v||[])[p.n]||0)%p.opts.length]).join('')); },
  lines(w){ return (w.o||[]).flatMap(p=>(w.s[p]||[]).map(c=>c.x)); },
  title(w){ const k=this.kind(w.k); return !k ? 'Bài viết' : w.k==='card' ? 'Thư gửi '+k.T[w.t][1] : k.vi+': '+k.T[w.t][1]; },
  /* trang giấy để xem: thư thì mỗi ý một dòng, có khung và tranh dán. urls: nơi gom địa chỉ ảnh để giải phóng sau */
  sheet(w, urls){ const f=w.k==='card' && WR_FRAMES.find(x=>x[0]===w.f) || WR_FRAMES[0], pg=el('div','wr-paper wr-f-'+f[0]); if(f[4]) [...f[4]].forEach((e,i)=>pg.appendChild(el('span','wr-deco d'+i,e))); pg.appendChild(el('h3','wr-title')).textContent=this.title(w);
    if(w.k==='card') w.o.forEach(p=>{ const L=w.s[p]||[]; if(L.length) pg.appendChild(el('p','wr-text')).textContent=L.map(c=>c.x).join(' '); }); else pg.appendChild(el('p','wr-text')).textContent=this.lines(w).join(' ');
    if(w.a && typeof Art==='object') Art.get(w.a).then(r=>{ if(!r || !r.thumb || !pg.isConnected) return; const u=URL.createObjectURL(r.thumb), im=new Image(); if(urls) urls.push(u); im.className='wr-pic'; im.alt=tr('Tranh của con','My picture'); im.src=u; pg.appendChild(im); }).catch(()=>{}); return pg; }
};
/* các kiểu bài có thứ tự ý cố định (việc trước, việc sau) */
const WR_STRICT = ['event','guide','tale','think'];
function startWrite(stage){
  const s0=session, alive=()=>session===s0 && stage.isConnected, root=el('div','wr'), steps=el('div','wr-steps'), body=el('div','wr-body'); root.append(steps, body); stage.appendChild(root);
  const urls=[], freeUrls=()=>urls.splice(0).forEach(u=>URL.revokeObjectURL(u)); let hand=null; let w=null, step=1, kind=Mini.get('writeKind', null), part=0, warned=false; if(!WrBook.kind(kind)){ const l=levelNum(); kind=l<=2 ? 'thing' : l===3 ? 'me' : l===4 ? 'animal' : 'person'; }
  const K=()=>WrBook.kind(w.k), nameOf=()=>K().T[w.t][1], V=t=>({lang:'vi', text:t}), save=()=>WrBook.put(w), B=(html,cls,fn,to)=>{ const b=el('button','wr-b '+(cls||''),html); b.onclick=()=>{ sfx.tap(); fn(b); }; if(to) to.appendChild(b); return b; };
  const recStop=()=>{ if(typeof KidRec==='object') KidRec.stop(); };
  const STEP=[['💡','Nghĩ','Think'],['🎤','Kể','Tell'],['🧩','Xếp ý','Plan'],['✏️','Viết','Write']];
  function go(n){ if(!alive()) return; recStop(); stopSpeech(); freeUrls(); if(hand){ hand.close(); hand=null; } step=n; steps.innerHTML=''; STEP.forEach((x,i)=>{ const b=B(`<span>${x[0]}</span><b>${tr(x[1],x[2])}</b>`,'wr-step'+(step===i+1 ? ' on' : ''),()=>go(i+1),steps); b.disabled=i>0 && (!w || (w.k==='card' && i<3)); b.setAttribute('aria-pressed', String(step===i+1)); }); body.innerHTML=''; body.className='wr-body wr-s'+n; [think, tell, plan, write, done, list, handPage][n-1](); }
  /* 1. chọn kiểu bài và chủ đề */
  function think(){ const ks=el('div','wr-kinds'), h=el('p','wr-h',tr('Con muốn viết về điều gì?','What will you write about?')), ts=el('div','wr-topics'), nav=el('div','wr-nav'), msg=el('p','wr-msg');
    const paint=()=>{ [...ks.children].forEach(b=>{ const on=b.dataset.k===kind; b.classList.toggle('on',on); b.setAttribute('aria-pressed',String(on)); }); ts.innerHTML=''; WrBook.kind(kind).T.forEach((t,i)=>{ const b=B(`<span>${t[0]}</span><b>${WrBook.cap(t[1])}</b>`,'wr-topic',()=>begin(i),ts); b.dataset.t=i; }); };
    const begin=i=>{ if(WrBook.get().length>=WrBook.MAX){ msg.textContent=tr('Con đã có 30 bài. Con mở "Bài của con" và xoá bớt một bài nhé.','You have 30 pieces. Open "My writing" and delete one.'); say(msg.textContent); return; } w={id:'w'+Date.now().toString(36)+rnd(1e4).toString(36), k:kind, t:i, o:[], s:[], at:todayKey()}; part=0; warned=false; if(kind==='card'){ w.o=[0,1,2,3,4]; w.f='none'; go(4); } else go(2); };
    WR_KINDS.forEach(k=>{ const b=B(`<span>${k.ic}</span><small>${tr(k.vi,k.en)}</small>`,'wr-kind',()=>{ kind=k.id; Mini.set('writeKind',kind); paint(); say([V(k.vi)]); },ks); b.dataset.k=k.id; });
    B(`<span>✍️</span><small>${tr('Viết tay','Handwriting')}</small>`,'wr-kind',()=>{ if(!HandBook.room()){ msg.textContent=tr('Con đã có 30 trang viết tay. Con mở "Bài của con" và xoá bớt một trang nhé.','You have 30 pages. Open "My writing" and delete one.'); say(msg.textContent); return; } openHand(null); },ks).dataset.k='hand';
    const n=WrBook.get().length+HandBook.get().length; if(n) B('📂 '+tr('Bài của con','My writing'),'wr-go2',()=>go(6),nav); body.append(ks,h,ts,msg,nav); paint(); say(tr('Con chọn một hình để viết nhé!','Pick a picture to write about!')); }
  /* 2. kể miệng */
  function tell(){ const k=K(), box=el('div','wr-asks'); k.P.forEach(p=>box.appendChild(el('div','wr-ask',`<span>${p[0]}</span><b>${p[2]}</b>`))); const row=el('div','wr-nav'), id='write|'+w.id, can=typeof KidRec==='object' && KidRec.can();
    const h=tr('Con nhìn hình và kể thử thành lời nhé. Kể cho bố mẹ nghe cũng được.','Look at the pictures and tell it aloud first.'); body.append(el('p','wr-h',`${k.T[w.t][0]} ${h}`), box, row);
    if(can){ const play=B('🎧 '+tr('Nghe lại','Play'),'',()=>KidRec.play(id,0)); play.hidden=!KidRec.url(id,0); const rec=B('🎤 '+tr('Thu giọng','Record'),'wr-rec',async()=>{ if(KidRec.rec){ KidRec.stop(); return; } stopSpeech(); const ok=await KidRec.start(id,0,()=>{ if(!rec.isConnected) return; rec.classList.remove('live'); rec.innerHTML='🎤 '+tr('Thu lại','Record again'); play.hidden=!KidRec.url(id,0); },60); if(!alive() || !rec.isConnected){ recStop(); return; } if(ok && KidRec.rec){ rec.classList.add('live'); rec.innerHTML='⏹ '+tr('Dừng','Stop'); } else if(!ok) say(tr('Máy chưa cho dùng micro. Con kể cho bố mẹ nghe nhé!','The microphone is off. Tell a grown-up instead!')); }); row.append(rec, play); }
    B(tr('Xếp ý','Plan')+' ➡️','wr-go',()=>go(3),row); say(h); }
  /* 3. xếp ý: mở trước, kết sau; phần giữa tự do, trừ kiểu bài có thứ tự việc */
  function plan(){ const k=K(), N=k.P.length, slots=el('div','wr-slots'), pool=el('div','wr-pool'), msg=el('p','wr-msg'), nav=el('div','wr-nav'), strict=WR_STRICT.includes(w.k); let o=w.o.length===N ? w.o.slice() : []; const order=shuffle(k.P.map((_,i)=>i));
    const h=tr('Con chạm các ý theo thứ tự: mở bài, thân bài, kết bài.','Tap the ideas in order: beginning, middle, end.'), PN={m:['Mở bài','Beginning'],t:['Thân bài','Middle'],k:['Kết bài','End']};
    const fit=i=>{ const p=o.length, z=k.P[i][4]; if(p===0) return z==='m'; if(p===N-1) return z==='k'; return z==='t' && (!strict || i===p); };
    const paint=()=>{ slots.innerHTML=''; for(let i=0;i<N;i++){ const z=i===0 ? 'm' : i===N-1 ? 'k' : 't', p=k.P[o[i]]; slots.appendChild(el('div','wr-slot '+z+(p ? ' full' : ''),`<small>${tr(...PN[z])}</small>${p ? `<span>${p[0]}</span><b>${p[1]}</b>` : '<span>·</span>'}`)); }
      pool.innerHTML=''; order.filter(i=>!o.includes(i)).forEach(i=>{ const b=B(`<span>${k.P[i][0]}</span><b>${k.P[i][1]}</b>`,'wr-card',()=>{ if(!fit(i)){ msg.textContent='💡 '+(o.length===0 ? tr('Mở bài là phần giới thiệu. Con tìm ý giới thiệu trước nhé.','Start with the idea that introduces the topic.') : k.P[i][4]==='k' ? tr('Ý này để kết bài, mình để cuối cùng nhé.','That idea ends the piece. Keep it for last.') : tr('Còn một việc xảy ra trước đó. Con tìm thử nhé.','Something happens before that. Try to find it.')); say(msg.textContent.slice(3)); return; } o.push(i); msg.textContent=''; sfx.pop(); if(o.length===N){ w.o=o.slice(); part=0; if(w.s.length) save(); sfx.good(); } paint(); },pool); b.dataset.i=i; });
      nav.innerHTML=''; if(o.length) B('🔁 '+tr('Xếp lại','Again'),'',()=>{ o=[]; msg.textContent=''; paint(); },nav); if(o.length===N) B(tr('Viết bài','Write')+' ➡️','wr-go',()=>go(4),nav); };
    body.append(el('p','wr-h',h), slots, pool, msg, nav); paint(); if(o.length<N) say(h); }
  /* chữ của bài trên trang giấy; câu ở ý đang viết có chỗ đổi từ */
  function paper(edit){ const pg=el('div','wr-paper'); pg.appendChild(el('h3','wr-title')).textContent=WrBook.title(w); const p=el('p','wr-text'); let any=false;
    w.o.forEach((pi,oi)=>(w.s[pi]||[]).forEach(c=>{ any=true; const sp=el('span','wr-sen'+(edit && oi===part ? ' on' : '')); const tpl=c.i!==undefined ? WrBook.bank(K(),w.t,pi)[c.i] : null;
      if(edit && tpl && oi===part){ let first=true; WrBook.split(tpl,nameOf()).forEach(q=>{ if(typeof q==='string'){ sp.append(first ? WrBook.cap(q) : q); } else { const v=((c.v||[])[q.n]||0)%q.opts.length, b=el('button','wr-swap'); b.textContent=(first ? WrBook.cap(q.opts[v]) : q.opts[v]); b.setAttribute('aria-label', tr('Đổi từ: ','Change word: ')+q.opts[v]); b.onclick=()=>{ c.v=c.v||[]; c.v[q.n]=(v+1)%q.opts.length; for(let z=0;z<c.v.length;z++) c.v[z]=c.v[z]||0; c.x=WrBook.text(tpl,nameOf(),c.v); sfx.flip(); save(); refresh(); say([V(q.opts[c.v[q.n]])]); }; sp.appendChild(b); } first=false; }); }
      else { sp.textContent=c.x; if(edit) sp.onclick=()=>{ part=oi; sfx.tap(); refresh(); }; }
      p.append(sp,' '); })); if(!any) p.appendChild(el('span','wr-empty',tr('Con chọn câu, chữ sẽ hiện ở đây.','Pick a sentence and it appears here.'))); pg.appendChild(p); return pg; }
  let refresh=()=>{};
  const readAll=()=>say(WrBook.lines(w).map(V));
  /* 4. viết từng ý */
  function write(){ if(w.o.length!==K().P.length){ go(3); return; } const left=el('div','wr-left'), right=el('div','wr-right'); body.append(left, right); let typed='';
    refresh=()=>{ if(!alive() || !left.isConnected) return; const k=K(), pi=w.o[part], P=k.P[pi], mine=w.s[pi]=w.s[pi]||[], old=right.querySelector('input'); if(old) typed=old.value; left.innerHTML=''; left.appendChild(paper(true)); right.innerHTML='';
      const rail=el('div','wr-rail'); w.o.forEach((x,i)=>{ const b=B(`<span>${k.P[x][0]}</span>${(w.s[x]||[]).length ? '<em>✓</em>' : ''}`,'wr-r'+(i===part ? ' on' : ''),()=>{ part=i; typed=''; right.innerHTML=''; refresh(); say([V(k.P[w.o[i]][2])]); },rail); b.setAttribute('aria-label',k.P[x][1]); });
      const opts=el('div','wr-opts'); WrBook.bank(k,w.t,pi).forEach((tpl,i)=>{ const at=mine.findIndex(c=>c.i===i), b=B((at>=0 ? '<em>✓</em> ' : '')+WrBook.split(tpl,nameOf()).map((q,z)=>typeof q==='string' ? (z===0 ? WrBook.cap(q) : q) : `<u>${z===0 ? WrBook.cap(q.opts[0]) : q.opts[0]}</u>`).join(''),'wr-opt'+(at>=0 ? ' on' : ''),()=>{ if(at>=0) mine.splice(at,1); else { if(mine.length>=WrBook.PER){ say(tr('Ý này đủ ba câu rồi. Con sang ý khác nhé!','That is three sentences. Go to the next idea!')); return; } const x=WrBook.text(tpl,nameOf(),[]); mine.push({i, v:[], x}); say([V(x)]); } save(); refresh(); },opts); b.dataset.i=i; b.setAttribute('aria-pressed',String(at>=0)); });
      mine.forEach((c,i)=>{ if(c.i!==undefined) return; const b=B('<em>✓</em> ','wr-opt on own',()=>{ mine.splice(i,1); typed=c.x; const old2=right.querySelector('input'); if(old2) old2.value=c.x; save(); refresh(); },opts); b.append(c.x); });
      const own=el('div','wr-own'), inp=document.createElement('input'); inp.type='text'; inp.maxLength=WrBook.LEN; inp.className='wr-in'; inp.placeholder=tr('Con tự viết một câu…','Write your own sentence…'); inp.setAttribute('aria-label',inp.placeholder); inp.value=typed; const add=()=>{ const x=inp.value.trim().slice(0,WrBook.LEN); if(!x){ say(tr('Con viết câu vào ô trước nhé!','Type a sentence first!')); return; } if(mine.length>=WrBook.PER){ say(tr('Ý này đủ ba câu rồi. Con sang ý khác nhé!','That is three sentences. Go to the next idea!')); return; } const y=WrBook.cap(/[.!?…]$/.test(x) ? x : x+'.'); mine.push({x:y}); inp.value=''; typed=''; save(); refresh(); say([V(y)]); }; inp.onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); inp.blur(); add(); } }; own.append(inp); B('➕','wr-add',add,own).setAttribute('aria-label',tr('Thêm câu','Add'));
      const nav=el('div','wr-nav'); B('🔊','wr-ic',readAll,nav).setAttribute('aria-label',tr('Đọc cả bài','Read it all')); if(part<w.o.length-1) B(tr('Ý tiếp theo','Next idea')+' ➡️','wr-go',()=>{ part++; typed=''; right.innerHTML=''; refresh(); say([V(k.P[w.o[part]][2])]); },nav); else B('✅ '+tr('Xong bài','Finish'),'wr-go',finish,nav);
      right.append(rail, el('p','wr-h',`${P[0]} ${P[2]}`), opts, own, nav); };
    refresh(); say([V(K().P[w.o[part]][2])]); }
  function finish(){ if(!WrBook.lines(w).length){ say(tr('Con chọn ít nhất một câu nhé!','Pick at least one sentence!')); return; } const miss=w.o.findIndex(p=>!(w.s[p]||[]).length); if(miss>=0 && !warned){ warned=true; part=miss; refresh(); say([tr('Ý này chưa có câu nào. Con thêm một câu, hoặc bấm Xong bài lần nữa cũng được.','This idea is empty. Add a sentence, or finish as it is.')]); if(miss<w.o.length-1){ const nav=body.querySelector('.wr-nav'); B('✅ '+tr('Xong bài','Finish'),'',finish,nav); } return; } const first=!w.d; w.d=1; freeUrls(); save(); if(first){ addStar(); sfx.good(); } go(5); }
  /* 5. bài đã xong */
  function done(){ const nav=el('div','wr-nav'), hold=el('div','wr-hold'), show=()=>{ freeUrls(); hold.innerHTML=''; hold.appendChild(WrBook.sheet(w,urls)); }; body.append(hold); show();
    if(w.k==='card'){ const fr=el('div','wr-frames'); const mark=()=>[...fr.querySelectorAll('[data-f]')].forEach(b=>{ const on=b.dataset.f===(w.f||'none'); b.classList.toggle('on',on); b.setAttribute('aria-pressed',String(on)); }); WR_FRAMES.forEach(f=>{ B(`<span>${f[1]}</span><small>${tr(f[2],f[3])}</small>`,'wr-fr',()=>{ w.f=f[0]; save(); mark(); show(); },fr).dataset.f=f[0]; }); mark(); body.appendChild(fr);
      if(typeof Art==='object') Art.recent(4).then(L=>{ if(!fr.isConnected || !L.length) return; const pu=[]; L.forEach(r=>{ if(!r.thumb) return; const b=B('','wr-fr wr-art',()=>{ w.a=w.a===r.id ? null : r.id; save(); pick(); show(); },fr), im=new Image(), u=URL.createObjectURL(r.thumb); pu.push(u); im.onload=im.onerror=()=>URL.revokeObjectURL(u); im.src=u; im.alt=''; b.appendChild(im); b.dataset.a=r.id; b.setAttribute('aria-label',tr('Dán tranh này','Add this picture')); }); const pick=()=>fr.querySelectorAll('[data-a]').forEach(b=>{ const on=b.dataset.a===String(w.a); b.classList.toggle('on',on); b.setAttribute('aria-pressed',String(on)); }); pick(); }).catch(()=>{}); }
    body.append(nav); B('🔊 '+tr('Đọc cả bài','Read aloud'),'wr-go',readAll,nav); B('✏️ '+tr('Sửa','Edit'),'',()=>go(4),nav); B('📂 '+tr('Bài của con','My writing'),'',()=>go(6),nav); B('📝 '+tr('Bài mới','New'),'',()=>{ w=null; go(1); },nav); say([tr('Con đã viết xong một bài. Mình nghe lại nhé!','You finished a piece. Let\'s listen!'), ...WrBook.lines(w).map(V)]); }
  /* ✍️ viết tay */
  let handId=null; function openHand(id){ handId=id; go(7); }
  function handPage(){ hand=HandBook.open(body, handId, {list:()=>go(6), fresh:()=>openHand(null), full:()=>go(1)}); }
  /* 📂 bài đã lưu */
  function list(){ const L=WrBook.get(), g=el('div','wr-list'), nav=el('div','wr-nav'); body.append(el('p','wr-h',tr('Bài của con','My writing')), g, nav); B('📝 '+tr('Bài mới','New'),'wr-go',()=>{ w=null; go(1); },nav); if(!L.length && !HandBook.get().length) g.appendChild(el('p','wr-msg',tr('Chưa có bài nào.','Nothing yet.')));
    L.forEach(x=>{ const k=WrBook.kind(x.k); if(!k || !k.T[x.t]) return; const c=el('div','wr-li'), b=B(`<span>${k.T[x.t][0]}</span>`,'wr-open',()=>{ w=x; part=0; warned=false; go(x.d ? 5 : 4); },c), t=el('b'), s=el('small'); t.textContent=WrBook.title(x); s.textContent=String(x.at||'').split('-').reverse().join('/')+' · '+(WrBook.lines(x)[0]||'').slice(0,60); const d=el('div','wr-lt'); d.append(t,s); b.appendChild(d); b.dataset.id=x.id;
      trash(c, async()=>{ await WrBook.del(x.id); if(w && w.id===x.id) w=null; }); g.appendChild(c); });
    HandBook.get().forEach(x=>{ const c=el('div','wr-li'), b=B('<span>✍️</span>','wr-open',()=>openHand(x.id),c), d=el('div','wr-lt'), t=el('b'), s=el('small'); t.textContent=tr('Viết tay','Handwriting'); s.textContent=String(x.at||'').split('-').reverse().join('/')+(x.m ? ' · '+x.m : ''); d.append(t,s); b.appendChild(d); b.dataset.h=x.id; trash(c, ()=>HandBook.del(x.id)); g.appendChild(c); }); }
  function trash(c, f){ const del=el('button','wr-b wr-del','🗑️'); del.setAttribute('aria-label',tr('Xoá bài','Delete')); del.onclick=async()=>{ if(!del.classList.contains('arm')){ del.classList.add('arm'); del.textContent=tr('Xoá?','Delete?'); setTimeout(()=>{ if(del.isConnected){ del.classList.remove('arm'); del.textContent='🗑️'; } },3000); return; } await f(); if(alive()) go(6); }; c.appendChild(del); }
  stage.__wr={w:()=>w, go, step:()=>step}; go(1);
  return ()=>{ recStop(); freeUrls(); if(hand){ hand.close(); hand=null; } stage.__wr=null; };
}
GAMES.write = {ic:'📝', vi:'Tập viết văn', en:'Writing', bg:'#8a9bd4', start:startWrite, mascot:false};
