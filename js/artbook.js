'use strict';
/* =========================================================
   BỘ SƯU TẬP TRANH CỦA BÉ: tự lưu tranh đang tô vào máy (IndexedDB),
   mở lại tô tiếp, xem lại các tranh đã vẽ. Không gửi đi đâu cả.
   Mỗi bản ghi: {id, pic (tên tranh gốc hoặc '' nếu trang trắng), img: PNG lớp màu, thumb: PNG nhỏ, ts, fav (❤️, không bị gỡ khi đầy)}
   Bản 234 (MT1a): DB phiên bản 2 có chỉ mục 'ts' – Art.recent(n) chỉ đọc n tranh mới nhất; Art.count() chỉ đọc khoá.
   Trần Art.MAX tranh mỗi bé: lưu thêm thì gỡ tranh cũ nhất chưa ❤️; mọi tranh đều ❤️ thì tranh mới không được lưu (trang bố mẹ báo đầy).
   ========================================================= */
const Art = {
  db:null, ready:null, MAX:60,
  init(){
    return this.ready || (this.ready = new Promise(res=>{
      if(!window.indexedDB) return res();
      const rq=indexedDB.open('behocvui-art', 2);
      rq.onupgradeneeded=()=>{ const db=rq.result, st=db.objectStoreNames.contains('art') ? rq.transaction.objectStore('art') : db.createObjectStore('art', {keyPath:'id'});
        if(!st.indexNames.contains('ts')) st.createIndex('ts', 'ts'); };
      rq.onerror=()=>res(); rq.onblocked=()=>res(); rq.onsuccess=()=>{ this.db=rq.result; this.db.onversionchange=()=>{ try{ this.db.close(); }catch(e){} this.db=null; this.ready=null; }; res(); };
    }));
  },
  key(id){ return (KID==='p0' || /^p\d+:/.test(id)) ? id : KID+':'+id; },
  mine(id){ return KID==='p0' ? !/^(p\d+:|room@)/.test(id) : id.startsWith(KID+':'); },
  /* bản 366 (NB4c): ảnh phòng, khoá room@<bé>:<giờ> – không nằm trong list / recent / count / trim của tranh tô */
  ROOM_MAX:6,
  async rooms(kid){ await this.init(); if(!this.db) return []; const k='room@'+(kid||KID)+':';
    return new Promise(res=>{ const q=this._tx('readonly').getAll(IDBKeyRange.bound(k, k+'\uffff')); q.onsuccess=()=>res((q.result||[]).sort((a,b)=>b.ts-a.ts)); q.onerror=()=>res([]); }); },
  async putRoom(rec){ await this.init(); if(!this.db) throw new Error('db'); await this._put(rec); for(const r of (await this.rooms()).slice(this.ROOM_MAX)) await this.delRoom(r.id); },
  async delRoom(id){ await this.init(); if(!this.db) return; return new Promise(res=>{ const t=this.db.transaction('art','readwrite'); t.objectStore('art').delete(id); t.oncomplete=res; t.onerror=res; }); },
  /* xoá hồ sơ bé: xoá tranh và ảnh phòng của bé đó (không dùng cho p0) */
  async delKid(kid){ if(!/^p[1-9]\d*$/.test(kid)) return; await this.init(); if(!this.db) return;
    return new Promise(res=>{ const t=this.db.transaction('art','readwrite'), st=t.objectStore('art'); [kid+':', 'room@'+kid+':'].forEach(k=>st.delete(IDBKeyRange.bound(k, k+'\uffff'))); t.oncomplete=res; t.onerror=res; }); },
  _tx(mode){ return this.db.transaction('art', mode).objectStore('art'); },
  async get(id){ await this.init(); if(!this.db) return null;
    return new Promise(res=>{ const q=this._tx('readonly').get(this.key(id)); q.onsuccess=()=>res(q.result||null); q.onerror=()=>res(null); }); },
  async list(){ await this.init(); if(!this.db) return [];
    return new Promise(res=>{ const q=this._tx('readonly').getAll(); q.onsuccess=()=>res((q.result||[]).filter(r=>this.mine(r.id)).sort((a,b)=>b.ts-a.ts)); q.onerror=()=>res([]); }); },
  /* n tranh mới nhất của bé (đi lùi theo chỉ mục ts, dừng khi đủ) + các tranh có id trong `ids` (vd. tường tranh bé đã xếp); mới nhất trước */
  async recent(n, ids){ await this.init(); if(!this.db) return [];
    const st=this._tx('readonly'), out=[];
    if(st.indexNames.contains('ts')) await new Promise(res=>{ const q=st.index('ts').openCursor(null, 'prev');
      q.onsuccess=()=>{ const c=q.result; if(!c) return res(); if(this.mine(c.primaryKey)) out.push(c.value); if(out.length>=n) return res(); c.continue(); }; q.onerror=()=>res(); });
    else return (await this.list()).slice(0, n);
    const have=new Set(out.map(r=>r.id)), more=(ids||[]).map(id=>this.key(id)).filter(id=>!have.has(id) && this.mine(id));
    for(const id of more){ const r=await new Promise(res=>{ const q=st.get(id); q.onsuccess=()=>res(q.result||null); q.onerror=()=>res(null); }); if(r) out.push(r); }
    return out.sort((a,b)=>b.ts-a.ts); },
  /* số tranh của bé: chỉ đọc khoá (không nạp ảnh) */
  async count(){ await this.init(); if(!this.db) return 0;
    return new Promise(res=>{ const st=this._tx('readonly'); if(!st.getAllKeys) return res(this.list().then(l=>l.length)); const q=st.getAllKeys(); q.onsuccess=()=>res((q.result||[]).filter(k=>this.mine(k)).length); q.onerror=()=>res(0); }); },
  /* kho của bé đã đầy mà mọi tranh đều ❤️ (trang bố mẹ báo) */
  async full(){ const L=await this.list(); return L.length>=this.MAX && L.every(r=>r.fav); },
  async setFav(id, on){ const r=await this.get(id); if(!r) return; r.fav=!!on; await this._put(r); },
  /* đặt tên tranh (MT1b): chờ lần lưu đang chạy để không bị ghi đè */
  async setTitle(id, t){ await this.busy; const r=await this.get(id); if(!r) return false; r.title=String(t).slice(0,60); await this._put(r); return true; },
  _put(rec){ return new Promise(res=>{ const t=this.db.transaction('art','readwrite'); t.objectStore('art').put(rec); t.oncomplete=res; t.onerror=res; t.onabort=res; }); },
  async put(rec){ await this.init(); if(!this.db) return;
    await this._put(rec); await this.trim(rec.id); },
  /* giữ ≤ MAX tranh mỗi bé: gỡ tranh cũ nhất chưa ❤️ (không gỡ tranh vừa lưu); hết chỗ gỡ thì bỏ chính tranh mới */
  async trim(keep){ if(!this.db) return;
    const n=await this.count(); if(n<=this.MAX) return;
    let over=n-this.MAX;
    await new Promise(res=>{ const t=this.db.transaction('art','readwrite'), st=t.objectStore('art'); t.oncomplete=res; t.onerror=res; t.onabort=res;
      if(!st.indexNames.contains('ts')) return;
      const q=st.index('ts').openCursor(); q.onsuccess=()=>{ const c=q.result; if(!c || over<=0) return; const v=c.value;
        if(this.mine(c.primaryKey) && c.primaryKey!==keep && !v.fav){ st.delete(c.primaryKey); over--; } c.continue(); }; });
    if(over>0 && keep && !(await this.get(keep) || {}).fav) await new Promise(res=>{ const t=this.db.transaction('art','readwrite'); t.objectStore('art').delete(keep); t.oncomplete=res; t.onerror=res; }); },
  async del(id){ await this.init(); if(!this.db) return;
    return new Promise(res=>{ const t=this.db.transaction('art','readwrite'); t.objectStore('art').delete(this.key(id)); t.oncomplete=res; t.onerror=res; }); },
  toBlob(cv){ return new Promise(res=>cv.toBlob(b=>res(b),'image/png')); },
  /* lưu lớp màu + ảnh nhỏ (màu + nét) */
  busy:null,   // lần lưu đang chạy (Góc của bé chờ nó xong rồi mới đọc danh sách tranh)
  save(id, pic, colorCanvas, lineCanvas){ const p=this._save(id, pic, colorCanvas, lineCanvas).catch(()=>{}); this.busy=p; return p; },
  async _save(id, pic, colorCanvas, lineCanvas){
    const ctx=colorCanvas.getContext('2d'), d=ctx.getImageData(0,0,colorCanvas.width,colorCanvas.height).data;
    let painted=false; for(let i=0;i<d.length;i+=64){ if(d[i]<250||d[i+1]<250||d[i+2]<250){ painted=true; break; } }
    if(!painted){ await this.del(id); return; }   // trang trắng tinh thì khỏi lưu
    const th=document.createElement('canvas'); th.width=th.height=240; const t=th.getContext('2d');
    t.fillStyle='#fff'; t.fillRect(0,0,240,240); t.drawImage(colorCanvas,0,0,240,240); t.drawImage(lineCanvas,0,0,240,240);
    const [img, thumb]=await Promise.all([this.toBlob(colorCanvas), this.toBlob(th)]);
    th.width=th.height=0;
    const old=await this.get(id);   // giữ ❤️ (và tên tranh nếu có) khi lưu lại tranh đang tô
    await this.put(Object.assign({}, old && old.fav ? {fav:true} : {}, old && old.title ? {title:old.title} : {}, {id:this.key(id), pic, img, thumb, ts:Date.now()}));
  },
  /* vẽ lớp màu đã lưu lên canvas */
  async restore(rec, ctx){
    if(!rec || !rec.img) return false;
    const url=URL.createObjectURL(rec.img);
    try{ await new Promise((res,rej)=>{ const im=new Image(); im.onload=()=>{ ctx.drawImage(im,0,0); res(); }; im.onerror=rej; im.src=url; }); return true; }
    catch(e){ return false; } finally{ URL.revokeObjectURL(url); }
  }
};
Art.init();
