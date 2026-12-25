'use strict';
/* =========================================================
   ✍️ VIẾT TAY TỰ DO và mục "Bài của con" ở trang bố mẹ (bản 361, VV4). Lời: CHỜ DUYỆT
   - Trang ô li, bé chép câu mẫu hoặc viết tự do bằng ngón tay hay bút. KHÔNG chấm, không nhận dạng chữ.
   - handPages (theo bé): [{id, m: câu mẫu, h: chiều cao trang (rộng luôn là 1000), s: [nét], at}], tối đa 30 trang, 1.500 điểm mỗi trang.
     Nét lưu dạng chữ "x,y,dx,dy,…" đã giản lược; mở lại thì vẽ lại, không lưu ảnh.
   - Đã dùng bút thì bỏ qua chạm của bàn tay (tì tay lên màn không ra nét).
   ========================================================= */
const HandBook = {
  MAX:30, PTS:1500,
  get(){ const a=store.get('handPages', []); return Array.isArray(a) ? a.filter(x=>x && x.id && Array.isArray(x.s)) : []; },
  room(){ return this.get().length<this.MAX; },
  put(p){ const a=this.get(), i=a.findIndex(x=>x.id===p.id); if(i>=0) a[i]=p; else { if(a.length>=this.MAX) return false; a.unshift(p); } store.set('handPages', a); return true; },
  del(id){ store.set('handPages', this.get().filter(x=>x.id!==id)); },
  /* giản lược một nét (Douglas–Peucker, không đệ quy); e: sai lệch cho phép */
  thin(P, e){ if(P.length<3) return P.slice(); const keep=new Uint8Array(P.length), st=[[0,P.length-1]]; keep[0]=keep[P.length-1]=1; while(st.length){ const [a,b]=st.pop(), A=P[a], B=P[b], dx=B[0]-A[0], dy=B[1]-A[1], L=Math.hypot(dx,dy); let m=0, k=-1; for(let i=a+1;i<b;i++){ const q=P[i], d=L ? Math.abs((q[0]-A[0])*dy-(q[1]-A[1])*dx)/L : Math.hypot(q[0]-A[0],q[1]-A[1]); if(d>m){ m=d; k=i; } } if(m>e && k>0){ keep[k]=1; st.push([a,k],[k,b]); } } return P.filter((_,i)=>keep[i]); },
  pack(P){ let x=0, y=0; return P.map(p=>{ const X=Math.round(p[0]), Y=Math.round(p[1]), s=(X-x)+','+(Y-y); x=X; y=Y; return s; }).join(','); },
  unpack(s){ const n=String(s).split(',').map(Number), P=[]; let x=0, y=0; for(let i=0;i+1<n.length;i+=2){ if(!isFinite(n[i]) || !isFinite(n[i+1])) break; x+=n[i]; y+=n[i+1]; P.push([x,y]); } return P; },
  count(p){ return p.s.reduce((a,s)=>a+(String(s).split(',').length>>1), 0); },
  line:h=>h>1000 ? 200 : 120,
  grid(g, h){ const u=this.line(h), c=u/4; g.fillStyle='#fffdf6'; g.fillRect(0,0,1000,h); for(let i=1;i*c<1000 || i*c<h;i++){ const big=i%4===0; g.strokeStyle=big ? '#8fb0d6' : '#d5e2f0'; g.lineWidth=big ? 2 : 1; g.beginPath(); if(i*c<h){ g.moveTo(0,i*c); g.lineTo(1000,i*c); } if(i*c<1000){ g.moveTo(i*c,0); g.lineTo(i*c,h); } g.stroke(); } },
  stroke(g, P, h){ g.strokeStyle=g.fillStyle='#2b3f8f'; g.lineWidth=h>1000 ? 9 : 5.5; g.lineCap=g.lineJoin='round'; g.beginPath(); if(P.length<2){ const p=P[0]; if(p){ g.arc(p[0],p[1],g.lineWidth*.6,0,7); g.fill(); } return; } g.moveTo(P[0][0],P[0][1]); for(let i=1;i<P.length-1;i++) g.quadraticCurveTo(P[i][0],P[i][1],(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2); g.lineTo(P[P.length-1][0],P[P.length-1][1]); g.stroke(); },
  draw(cv, p, w){ const k=w/1000; cv.width=Math.round(w); cv.height=Math.round(p.h*k); const g=cv.getContext('2d'); g.setTransform(k,0,0,k,0,0); this.grid(g,p.h); p.s.forEach(s=>this.stroke(g,this.unpack(s),p.h)); return g; },
  open(body, id, nav){
    const old=id && this.get().find(x=>x.id===id), tall=innerHeight>innerWidth*1.1, p=old ? {...old, s:old.s.slice()} : {id:'h'+Date.now().toString(36)+rnd(1e4).toString(36), m:pick(WR_COPY), h:tall ? 1200 : innerHeight<=520 ? 400 : 600, s:[], at:todayKey()};
    const top=el('div','wr-htop'), txt=el('b','wr-model'), wrap=el('div','wr-hwrap'), cv=el('canvas','wr-cv'), row=el('div','wr-nav'), msg=el('p','wr-msg'); let g=null, k=1, cur=null, pen=false, tm=0, dead=false, n=this.count(p); cv.setAttribute('role','img'); cv.setAttribute('aria-label',tr('Trang ô li để viết tay','Lined page for handwriting'));
    const btn=(h,l,f,cls)=>{ const b=el('button','wr-b '+(cls||''),h); if(l) b.setAttribute('aria-label',l); b.onclick=()=>f(b); return b; }, V=()=>p.m ? say([{lang:'vi',text:p.m}]) : say(tr('Con viết gì tuỳ thích nhé!','Write anything you like!'));
    const label=()=>{ txt.textContent=p.m || tr('Viết tự do','Free writing'); }, model=btn('🔁 '+tr('Câu khác','Another'),'',()=>{ const i=WR_COPY.indexOf(p.m); p.m=i===WR_COPY.length-1 ? '' : WR_COPY[i+1]; sfx.flip(); label(); V(); later0(); });
    top.append(txt, btn('🔊',tr('Nghe câu mẫu','Listen'),V,'wr-ic'), model); wrap.appendChild(cv);
    const undo=btn('↩️ '+tr('Bỏ nét','Undo'),'',()=>{ if(!p.s.length) return; p.s.pop(); n=this.count(p); sfx.flip(); fit(); later0(); });
    row.append(undo, btn('📂 '+tr('Bài của con','My writing'),'',()=>{ sfx.tap(); nav.list(); }), btn('📄 '+tr('Trang mới','New page'),'',()=>{ sfx.tap(); flush(); if(!this.room()){ msg.textContent=tr('Con đã có 30 trang. Con xoá bớt một trang nhé.','You have 30 pages. Delete one first.'); say(msg.textContent); return; } nav.fresh(); },'wr-go')); body.append(top, wrap, msg, row); label();
    const flush=()=>{ clearTimeout(tm); tm=0; if(p.s.length || this.get().some(x=>x.id===p.id)) this.put(p); }, later0=()=>{ clearTimeout(tm); tm=setTimeout(flush, 700); };
    const fit=()=>{ if(dead) return; const r=wrap.getBoundingClientRect(); if(r.width<20 || r.height<20) return; const w=Math.min(r.width, r.height*1000/p.h), d=Math.min(2, window.devicePixelRatio||1); cv.style.width=w+'px'; cv.style.height=(w*p.h/1000)+'px'; k=w/1000; g=this.draw(cv,p,w*d); };
    const at=e=>{ const r=cv.getBoundingClientRect(); return [Math.max(0,Math.min(1000,(e.clientX-r.left)/k)), Math.max(0,Math.min(p.h,(e.clientY-r.top)/k))]; };
    cv.onpointerdown=e=>{ if(e.pointerType==='pen') pen=true; else if(pen && e.pointerType==='touch') return; if(cur) return; if(n>=this.PTS){ msg.textContent=tr('Trang này đầy rồi. Con mở trang mới nhé!','This page is full. Open a new one!'); say(msg.textContent); return; } e.preventDefault(); stopSpeech(); try{ cv.setPointerCapture(e.pointerId); }catch(x){} cur={id:e.pointerId, P:[at(e)]}; };
    cv.onpointermove=e=>{ if(!cur || e.pointerId!==cur.id) return; const E=e.getCoalescedEvents ? e.getCoalescedEvents() : []; (E.length ? E : [e]).forEach(x=>{ const q=at(x), a=cur.P[cur.P.length-1]; if(Math.hypot(q[0]-a[0],q[1]-a[1])<2) return; cur.P.push(q); g.strokeStyle='#2b3f8f'; g.lineWidth=p.h>1000 ? 9 : 5.5; g.lineCap='round'; g.beginPath(); g.moveTo(a[0],a[1]); g.lineTo(q[0],q[1]); g.stroke(); }); };
    const up=e=>{ if(!cur || e.pointerId!==cur.id) return; const P=this.thin(cur.P, p.h>1000 ? 2.2 : 1.4); cur=null; p.s.push(this.pack(P)); n+=P.length; if(P.length<2) this.stroke(g,P,p.h); later0(); }; cv.onpointerup=up; cv.onpointercancel=up;
    const onR=()=>requestAnimationFrame(fit); window.addEventListener('resize', onR); requestAnimationFrame(fit); V();
    return {page:()=>p, flush, close(){ if(dead) return; flush(); dead=true; window.removeEventListener('resize', onR); }};
  }
};
/* trang bố mẹ: 📝 Bài của con – xem, nghe lại lời kể, cách khen, chia sẻ, in (chỉ ở đây, sau khoá bố mẹ) */
function writeSection(box){
  const W=WrBook.get().filter(w=>{ const k=WrBook.kind(w.k); return k && k.T[w.t]; }), H=HandBook.get(), day=x=>String(x.at||'').split('-').reverse().join('/');
  box.appendChild(el('p','phint',tr('Khen một ý cụ thể con viết hay, ví dụ “Bố thích câu con tả bộ lông mèo”, và khen con đã cố gắng viết hết bài. Chưa cần sửa hết lỗi chính tả trong một lần. Bài chỉ lưu trên máy này.','Praise one idea, for example “I like how you described the cat\'s fur”, and the effort to finish. No need to fix every spelling slip at once. Everything stays on this device.')));
  if(!W.length && !H.length){ box.appendChild(el('p',null,tr('Con chưa có bài nào. Trò 📝 Tập viết văn nằm ở cửa Vẽ và truyện.','Nothing yet. Find 📝 Writing in Art & stories.'))); return; }
  const out=el('div','wr-pview'), L=el('div','wr-plist'), msg=el('p','phint'), urls=[]; const free=()=>urls.splice(0).forEach(u=>URL.revokeObjectURL(u));
  const btn=(h,f,to)=>{ const b=el('button','pbtn',h); b.onclick=f; to.appendChild(b); return b; };
  const share=async(d, fall)=>{ msg.textContent=''; try{ if(navigator.share && (!d.files || (navigator.canShare && navigator.canShare(d)))){ await navigator.share(d); return; } await fall(); }catch(e){ if(!e || e.name!=='AbortError') msg.textContent=tr('Máy này chưa chia sẻ được.','Sharing is not available here.'); } };
  const print=node=>{ const h=el('div','wr-print'); h.appendChild(node); document.body.appendChild(h); document.body.classList.add('wr-printing'); const end=()=>{ document.body.classList.remove('wr-printing'); h.remove(); window.removeEventListener('afterprint', end); }; window.addEventListener('afterprint', end); try{ window.print(); }catch(e){ end(); } setTimeout(()=>{ if(h.isConnected) end(); }, 60000); };
  W.forEach(w=>{ const b=btn('',()=>{ free(); out.innerHTML=''; msg.textContent=''; out.appendChild(WrBook.sheet(w,urls)); const r=el('div','prow wr-pact'), id='write|'+w.id; if(typeof KidRec==='object' && KidRec.url(id,0)) btn('🎧 '+tr('Nghe con kể','Hear it told'),()=>KidRec.play(id,0),r); const text=WrBook.title(w)+'\n\n'+(w.k==='card' ? w.o.map(p=>(w.s[p]||[]).map(c=>c.x).join(' ')).filter(Boolean).join('\n') : WrBook.lines(w).join(' ')); btn('📤 '+tr('Chia sẻ','Share'),()=>share({title:WrBook.title(w), text}, async()=>{ await navigator.clipboard.writeText(text); msg.textContent=tr('Đã chép bài, bố mẹ dán vào tin nhắn nhé.','Copied. Paste it into a message.'); }),r); btn('🖨️ '+tr('In','Print'),()=>print(WrBook.sheet(w)),r); out.append(r,msg); },L); b.textContent=(w.k==='card' ? '✉️ ' : '📝 ')+WrBook.title(w)+' · '+day(w); b.dataset.w=w.id; });
  H.forEach(x=>{ const b=btn('',()=>{ free(); out.innerHTML=''; msg.textContent=''; const cv=el('canvas','wr-pcv'); HandBook.draw(cv,x,1000); out.appendChild(cv); const r=el('div','prow wr-pact'); btn('📤 '+tr('Chia sẻ','Share'),async()=>{ const bl=await new Promise(res=>cv.toBlob(res,'image/png')); if(!bl) return; const f=new File([bl],'viet-tay.png',{type:'image/png'}); share({files:[f]}, async()=>{ const a=document.createElement('a'), u=URL.createObjectURL(bl); a.href=u; a.download='viet-tay.png'; a.click(); setTimeout(()=>URL.revokeObjectURL(u),5000); }); },r); btn('🖨️ '+tr('In','Print'),()=>{ const c=el('canvas','wr-pcv'); HandBook.draw(c,x,1600); print(c); },r); out.append(r,msg); },L); b.textContent='✍️ '+tr('Viết tay','Handwriting')+(x.m ? ': '+x.m : '')+' · '+day(x); b.dataset.h=x.id; });
  box.append(L,out);
}
