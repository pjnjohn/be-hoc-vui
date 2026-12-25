'use strict';
/* =========================================================
   📚 TRUYỆN TRANH CC BY (bản 321, NV1) – truyện thật có tranh, lấy từ Global Digital Library lúc làm bản bằng tools/gdl.mjs.
   - BOOK_LIST (js/books-list.js, sinh tự động) đủ để vẽ kệ. Lời ở img/books/<số>.json, chỉ đọc khi bé mở truyện. App không gọi trang ngoài.
   - Nằm trên kệ 📖 Bé tự đọc, 🧺 Tủ sách và 🇬🇧 Song ngữ; KHÔNG nằm trong STORIES nên phim, giờ đi ngủ, câu hỏi giữa truyện không đổi.
   - Bộ nhớ riêng be-hoc-vui-books (sw.js giữ qua các bản). Gói 1 tải ở nền sau khi mở app để đọc khi không có mạng.
   Tiền tố CSS: rsf- (chung với js/readself.js). Lời đã sửa ghi trong credit.sua: CHỜ DUYỆT.
   ========================================================= */
const Books = {
  DIR:'img/books/', CACHE:'be-hoc-vui-books',
  find(id){ return STORIES.find(s=>s.id===id) || BOOK_LIST.find(b=>b.id===id); },
  json(b){ return this.DIR+b.id.slice(1)+'.json?v='+b.v; },
  /* đọc lời truyện; false = chưa có trong máy và không có mạng */
  async load(b){ this.used(b); if(b.pages) return true; try{ const r=await fetch(this.json(b)); if(!r.ok) return false; const d=await r.json(); b.credit=d.credit; b.pages=d.pages.map(p=>({vi:p.vi, en:p.en||'', img:this.DIR+p.img, ic:b.ic})); if(!window.BHV_TEST) setTimeout(()=>this.trim(b.id), 8000); return true; }catch(e){ return false; } },
  /* TẢI NỀN (bản 322, NV2): từng file một, nghỉ giữa các file. Gói 1 sau khi mở app, gói 2 khi bé mở kệ. Trần MAX: truyện chưa đọc mà hết chỗ thì không tải;
     bé mở thêm truyện mà vượt trần thì bỏ truyện lâu chưa đọc, giữ gói 1 và truyện trong 🧺 Tủ sách của mọi bé. bookUse: lần mở gần nhất, chung cả máy */
  MAX:60*1024, onready:null,
  urls(b){ return [this.json(b), this.DIR+b.cover, ...b.imgs.map(x=>this.DIR+x)]; },
  async has(b, c){ try{ c=c || await caches.open(this.CACHE); for(const u of this.urls(b)) if(!await c.match(u)) return false; return true; }catch(e){ return false; } },
  async kept(c){ const L=[]; for(const b of BOOK_LIST) if(await this.has(b, c)) L.push(b); return L; },
  shelved(){ const S=new Set(); kidList().forEach(p=>{ try{ (JSON.parse(localStorage.getItem(p.id==='p0' ? 'myShelf' : 'myShelf@'+p.id))||[]).forEach(x=>S.add(x)); }catch(e){} }); return S; },
  warm(pack=1){ return this._q=(this._q||Promise.resolve()).then(()=>this._warm(pack)); },
  bg(){ if(!window.BHV_TEST && !this._bg){ this._bg=true; this.warm(1).then(()=>this.warm(2)).finally(()=>{ this._bg=false; }); } },
  async _warm(pack){ if(!window.caches || (navigator.connection && navigator.connection.saveData)) return 0; let n=0;
    try{ const c=await caches.open(this.CACHE), idle=()=>new Promise(r=>window.requestIdleCallback ? requestIdleCallback(r,{timeout:2000}) : setTimeout(r,200)); let kb=(await this.kept(c)).reduce((a,x)=>a+x.kb,0);
      for(const b of BOOK_LIST.filter(x=>x.pack===pack)){ if(await this.has(b, c)) continue; if(kb+b.kb>this.MAX) continue; let ok=true;
        for(const u of this.urls(b)){ if(await c.match(u)) continue; if(navigator.onLine===false) return n; await idle(); const r=await fetch(u); if(!r.ok){ ok=false; continue; } if(u.includes('?v=')) await c.delete(u, {ignoreSearch:true}); await c.put(u, r); n++; }
        if(ok){ kb+=b.kb; if(this.onready) this.onready(b.id); } } }catch(e){} return n; },
  used(b){ const U=store.get('bookUse', {})||{}; U[b.id]=Date.now(); store.set('bookUse', U); },
  /* quá trần thì bỏ truyện lâu chưa đọc nhất; trả danh sách id đã bỏ */
  async trim(now){ const out=[]; try{ const c=await caches.open(this.CACHE), K=await this.kept(c), S=this.shelved(), U=store.get('bookUse', {})||{}; let kb=K.reduce((a,x)=>a+x.kb,0);
      for(const b of K.filter(x=>x.pack>1 && x.id!==now && !S.has(x.id)).sort((a,z)=>(U[a.id]||0)-(U[z.id]||0))){ if(kb<=this.MAX) break; for(const u of this.urls(b)) await c.delete(u); kb-=b.kb; out.push(b.id); } }catch(e){} return out; },
  cover(b){ return `<img class="rsf-cov" src="${this.DIR+b.cover}" alt="" loading="lazy" decoding="async">`; },
  /* mục "Truyện này của ai": đủ ghi công theo CC BY 4.0, chữ nhỏ, không bắt dừng */
  credit(s){ const c=s.credit, box=el('div','rsf-credit'), P=(k,v)=>{ if(!v) return; const p=el('p'), h=el('b'); h.textContent=k+': '; p.append(h, v); box.appendChild(p); }; box.appendChild(el('h4','','© '+tr('Truyện này của ai','Who made this book')));
    P(tr('Tên gốc','Original title'), c.titleEn); P(tr('Tác giả','Author'), c.author); P(tr('Hoạ sĩ','Illustrator'), c.artist); P(tr('Người dịch tiếng Việt','Vietnamese translation'), [c.trans, c.by].filter(Boolean).join(' – ')); P(tr('Người dịch tiếng Anh','English translation'), c.enTrans);
    P(tr('Nhà xuất bản','Publisher'), [c.pub, c.via && c.via!==c.pub ? c.via : '', c.year].filter(Boolean).join(', ')); P(tr('Đã sửa','Changes made'), tr(c.sua, c.suaEn));
    const p=el('p'), A=(t,u)=>{ const a=el('a','',t); a.href=u; a.target='_blank'; a.rel='noopener noreferrer'; return a; }; p.append(A('Global Digital Library', c.url), ' · ', A(c.license, c.licenseUrl)); box.appendChild(p); return box; }
};
if(!window.BHV_TEST) setTimeout(()=>Books.warm(1), 15000);
