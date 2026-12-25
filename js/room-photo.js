'use strict';
/* =========================================================
   📷 ẢNH PHÒNG (bản 366, NB4c): bé chụp căn phòng của mình.
   - Ghép ảnh từ chính những gì đang hiện trong phòng, mỗi lát ≤ 4 món rồi nhường máy (không đứng màn hình).
   - Lưu trong kho `Art` với khoá `room@<bé>:<giờ>` và kind 'room': không lẫn vào tranh tô, tường tranh, số tranh; sao lưu vẫn có. Mỗi bé ≤ 6 ảnh.
   - Xem lại: hộp 🎁 → 📷 Ảnh phòng (thẻ cuối). Bố mẹ: "Phòng của con" trong mục Tranh và bài của con.
   ========================================================= */
/* gợi ý cho bố mẹ hỏi con khi xem ảnh. CHỜ DUYỆT */
const ROOM_ASK = [['Gấu đang ngồi ở đâu?','Where is the bear sitting?'],['Con mới bày thêm món gì?','What did you add?'],['Tấm thảm màu gì?','What colour is the rug?']];
Object.assign(HomeRoom, {
  /* các mảnh nhìn thấy trong phòng, theo thứ tự trước sau */
  parts(room){
    const R=room.getBoundingClientRect(), out=[], skip='.hr-view,.hr-deco,.hr-bub,.hr-flash,.hr-empty,.hr-plus,[hidden],.handhint';
    [...room.children].map((n, i)=>[n, parseInt(getComputedStyle(n).zIndex)||0, i]).sort((a, b)=>a[1]-b[1] || a[2]-b[2]).forEach(([n])=>{
      if(n===this.cv || n.matches(skip)) return;
      const box=(e, o)=>{ const q=e.getBoundingClientRect(); if(q.width>=2 && q.height>=2) out.push(Object.assign({x:(q.left-R.left)/R.width, y:(q.top-R.top)/R.width, w:q.width/R.width, h:q.height/R.width}, o)); };
      if(n.matches('.hr-glow')){ if(room.classList.contains('hr-lampon')) box(n, {t:'glow'}); return; }
      if(n.matches('.hr-frame,.hr-photo')) box(n, {t:'frame'}); else if(n.matches('.hr-slot')) box(n, {t:'slot'}); else if(n.matches('.hr-cover')) box(n, {t:'cover', c:(n.querySelector('.hr-cvbg')||{style:{}}).style.background||'#fff'});
      const jar=n.querySelector('.hr-jar'); if(jar) box(jar, {t:'jar'});
      n.querySelectorAll('img,canvas,svg,.hr-fish>span,.hr-jar>span,.hr-big,.hr-sm,.hr-cvbg>b').forEach(e=>{ if(e.closest(skip) || (e.parentNode.closest && e.parentNode.closest('svg'))) return; const g=e.tagName.toLowerCase();
        if(g==='img') box(n.matches('.hr-frame,.hr-photo,.hr-cover') ? n : e, {t:'img', e});   /* ảnh trong khung: cắt vừa khung */
         else if(g==='canvas') box(e, {t:'img', e}); else if(g==='svg') box(e, {t:'svg', e}); else if(e.textContent) box(e, {t:'text', s:e.textContent, f:parseFloat(getComputedStyle(e).fontSize)/R.width}); }); });
    return out; },
  /* vẽ một mảnh; svg cần chờ giải mã */
  async part(x, W, p){ const X=p.x*W, Y=p.y*W, w=p.w*W, h=p.h*W, rr=(a, b, c, d, r)=>{ x.beginPath(); x.roundRect ? x.roundRect(a, b, c, d, r) : x.rect(a, b, c, d); x.fill(); };
    if(p.t==='glow'){ const g=x.createRadialGradient(X+w/2, Y+h/2, 0, X+w/2, Y+h/2, w/2); g.addColorStop(0, 'rgba(255,226,150,.55)'); g.addColorStop(1, 'rgba(255,226,150,0)'); x.fillStyle=g; x.fillRect(X, Y, w, h); }
    else if(p.t==='frame'){ x.fillStyle='#c9a27a'; rr(X-W*.004, Y-W*.004, w+W*.008, h+W*.008, W*.008); }
    else if(p.t==='slot'){ x.fillStyle='rgba(255,255,255,.6)'; rr(X, Y, w, h, W*.012); }
    else if(p.t==='cover'){ x.fillStyle=p.c; rr(X, Y, w, h, W*.005); }
    else if(p.t==='jar'){ x.fillStyle='#a9c8e6'; rr(X, Y, w, h, w*.18); x.fillStyle='#dcedfb'; rr(X+w*.05, Y+w*.1, w*.9, h-w*.15, w*.16); }
    else if(p.t==='text'){ x.fillStyle='#333'; x.textAlign='center'; x.textBaseline='middle'; let f=p.f*W; x.font=f+'px sans-serif'; const L=[], C=[...p.s], per=Math.max(1, Math.floor(w/(f*1.05))); if(x.measureText(p.s).width<=w*1.1) L.push(p.s); else for(let i=0;i<C.length;i+=per) L.push(C.slice(i, i+per).join('')); L.forEach((s, i)=>x.fillText(s, X+w/2, Y+h/2+(i-(L.length-1)/2)*f*1.15)); }
    else { let im=p.e, sw=im.naturalWidth||im.width, sh=im.naturalHeight||im.height;
      if(p.t==='svg'){ const c=im.cloneNode(true); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', Math.ceil(w)); c.setAttribute('height', Math.ceil(h)); im=new Image(); im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(c)); await im.decode(); x.drawImage(im, X, Y, w, h); return; }
      if(!sw || !sh) return; const k=Math.max(w/sw, h/sh), cw=w/k, ch=h/k; x.drawImage(im, (sw-cw)/2, (sh-ch)/2, cw, ch, X, Y, w, h); } },
  snapping:false,
  async snap(room){
    if(this.snapping || !room || !room.isConnected || !this.cv.width) return null; this.snapping=true; const rest=()=>new Promise(r=>setTimeout(r, 0)); let c=null, th=null;
    try{ const L=this.L, W=1200, H=Math.round(W*L.H/L.W), P=this.parts(room); c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d'); x.drawImage(this.cv, 0, 0, W, H); if(this.nt){ x.fillStyle='rgba(20,16,50,.12)'; x.fillRect(0, 0, W, H); }
      await rest(); for(let i=0;i<P.length;i++){ if(!room.isConnected) return null; try{ await this.part(x, W, P[i]); }catch(e){} if(i%4===3) await rest(); }
      th=document.createElement('canvas'); th.width=240; th.height=Math.round(240*H/W); th.getContext('2d').drawImage(c, 0, 0, th.width, th.height);
      const blob=(k, q)=>new Promise(r=>k.toBlob(r, 'image/jpeg', q)), img=await blob(c, .82), thumb=await blob(th, .8); if(!img || !thumb) return null;
      const rec={id:'room@'+KID+':'+Date.now(), kind:'room', img, thumb, ts:Date.now()}; await Art.putRoom(rec); return rec; }
    catch(e){ return null; }
    finally{ if(c) c.width=c.height=0; if(th) th.width=th.height=0; this.snapping=false; } },
  /* nút 📷 cạnh 🎁 */
  camBtn(room){ const b=el('button','hr-cam','📷'); b.setAttribute('aria-label', this.lbl('Chụp phòng', 'take a photo'));
    b.onclick=async()=>{ if(this.snapping) return; sfx.tap(); const go=this.snap(room); if(!isCalm()){ const f=el('div','hr-flash'); room.appendChild(f); setTimeout(()=>f.remove(), 260); }
      const r=await go; if(!room.isConnected) return; room.dataset.snap=r ? r.id : 'lỗi';
      say(r ? ['Đẹp quá! Tớ cất ảnh vào hộp trang trí nhé.', {lang:'en', text:'So pretty! I put the photo in the decoration box.'}] : ['Chưa chụp được. Con thử lại nhé!', {lang:'en', text:'That did not work. Try again!'}]); };
    return b; },
  /* thẻ 📷 Ảnh phòng trong hộp 🎁 */
  photoTab(room, row, again){ row.dataset.k='photos'; Art.rooms().then(L=>{ if(!row.isConnected || row.dataset.k!=='photos') return;
      if(!L.length){ row.appendChild(el('p','hr-nophoto', tr('Chưa có ảnh nào. Con chạm 📷 để chụp phòng nhé!','No photos yet. Tap 📷 to take one!'))); return; }
      L.forEach(r=>{ const u=URL.createObjectURL(r.thumb), d=new Date(r.ts), b=el('button','hr-opt hr-ph'), im=new Image(), s=el('small', null, d.getDate()+'/'+(d.getMonth()+1)); this.urls.push(u); im.alt=''; im.draggable=false; im.src=u; b.dataset.id=r.id; b.setAttribute('aria-label', tr('Ảnh phòng ngày ','Room photo ')+s.textContent); b.append(im, s);
        b.onclick=()=>{ sfx.boing(); this.viewPhoto(room, r, again); }; row.appendChild(b); }); }); },
  viewPhoto(room, r, again){ const v=room.querySelector('.hr-view'), u=URL.createObjectURL(r.img), im=new Image(), row=el('div','hr-vrow'), del=el('button','btn hr-phdel','🗑️'), back=el('button','btn hr-back','↩️'); this.urls.push(u); im.src=u; im.alt=tr('Ảnh phòng của bé','Your room photo'); im.draggable=false;
    back.setAttribute('aria-label', tr('Quay lại','Back')); del.setAttribute('aria-label', tr('Xoá ảnh','Delete photo')); const out=()=>{ v.hidden=true; v.innerHTML=''; again(); };
    back.onclick=()=>{ sfx.whoosh(); out(); };
    del.onclick=async()=>{ if(!del.classList.contains('ask')){ del.classList.add('ask'); del.textContent='🗑️ '+tr('Chạm lần nữa để xoá','Tap again to delete'); sfx.tap(); say(tr('Xoá ảnh này? Chạm lần nữa nhé.','Delete this photo? Tap again.')); return; } sfx.whoosh(); await Art.delRoom(r.id); if(room.isConnected) out(); };
    const p=room.querySelector('.hr-deco'); if(p) p.remove(); v.innerHTML=''; row.append(back, del); v.append(im, row); v.hidden=false; }
});
/* 🏠 Phòng của con (trang bố mẹ): ảnh của bé đang chọn, câu gợi ý hỏi con, lưu hay chia sẻ qua khoá bố mẹ */
function roomSection(box){
  const grid=el('div','partg'), msg=el('p','phint'); msg.setAttribute('role', 'status');
  box.append(el('p','phint', tr('Con chụp phòng bằng nút 📷 trong Nhà của bé. Bố mẹ có thể hỏi con: ','Kids take these with 📷 in My house. You can ask: ')+ROOM_ASK.map(a=>'“'+tr(a[0], a[1])+'”').join(' ')), grid, msg);
  Art.rooms().then(L=>{ if(!L.length){ grid.appendChild(el('p', null, tr('Con chưa chụp ảnh phòng nào.','No room photos yet.'))); return; }
    L.forEach(r=>{ const c=el('div','partc'), im=new Image(), u=URL.createObjectURL(r.thumb), d=new Date(r.ts); im.alt=tr('Ảnh phòng','Room photo'); im.onload=()=>URL.revokeObjectURL(u); im.src=u; im.style.aspectRatio='4/3'; c.append(im, el('span','partl', d.getDate()+'/'+(d.getMonth()+1)));
      const b=el('button','partb proom','📤'); b.setAttribute('aria-label', tr('Lưu hoặc chia sẻ ảnh','Save or share'));
      b.onclick=()=>parentGate(async()=>{ msg.textContent=''; const f=new File([r.img], 'phong-cua-con.jpg', {type:'image/jpeg'});
        try{ if(navigator.canShare && navigator.canShare({files:[f]})){ await navigator.share({files:[f]}); return; } const a=document.createElement('a'), v=URL.createObjectURL(r.img); a.href=v; a.download='phong-cua-con.jpg'; a.click(); setTimeout(()=>URL.revokeObjectURL(v), 5000); }
        catch(e){ if(!e || e.name!=='AbortError') msg.textContent=tr('Máy này chưa lưu được ảnh.','Saving is not available here.'); } }, {note:tr('Ảnh có thể có tên hoặc tranh của con. Bố mẹ cân nhắc trước khi đăng công khai nhé.','The photo may show your child\'s name or pictures. Think before posting it publicly.')});
      const row=el('div','partr'); row.appendChild(b); c.appendChild(row); grid.appendChild(c); }); });
}
