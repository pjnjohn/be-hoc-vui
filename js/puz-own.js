'use strict';
/* =========================================================
   🧩 GHÉP HÌNH TỪ TRANH CỦA BÉ VÀ ẢNH NHÀ MÌNH (bản 376, GH3)
   - 🎨 Tranh của bé: tranh trong Phòng vẽ (Art) và, khi bố mẹ bật Studio, ảnh bé chụp trong Studio. Chỉ đọc, không lưu thêm bản nào.
   - 👨‍👩‍👧 Ảnh nhà mình: bố mẹ thêm trong trang bố mẹ, tối đa 12 ảnh mỗi bé. Ảnh thu về ≤ 1024 px trong Worker (js/note-worker.js), lưu IndexedDB 'behocvui-fam'. Không gửi đi đâu.
   - Không có tranh thì không hiện thẻ. Chỉ ghép ô vuông hoặc răng cưa; đang ở kiểu hình gỗ mà chọn thì tự sang răng cưa.
   - Mỗi mục là một "cảnh" như PUZ_SCENES: {own, id, e:'own:…', th:'own', vi, en, deco:[], url}. PUZ_ID vẫn là e|th nên làm tiếp và ✓ dùng chung.
   Lời: CHỜ DUYỆT.
   ========================================================= */
const FamDB = {
  MAX:12, SIDE:1024, ready:null,
  open(){ return this.ready || (this.ready=new Promise(res=>{ if(!window.indexedDB) return res(null); let q; try{ q=indexedDB.open('behocvui-fam', 1); }catch(e){ return res(null); }
    q.onupgradeneeded=()=>q.result.createObjectStore('fam', {keyPath:'id'}); q.onerror=()=>res(null); q.onblocked=()=>res(null);
    q.onsuccess=()=>{ const db=q.result; db.onversionchange=()=>{ db.close(); this.ready=null; }; res(db); }; })); },
  async _do(mode, f){ const db=await this.open(); if(!db) return null; return new Promise(res=>{ let t, q; try{ t=db.transaction('fam', mode); }catch(e){ return res(null); } t.onerror=t.onabort=()=>res(null); q=f(t.objectStore('fam'));
    if(mode==='readonly') q.onsuccess=()=>res(q.result===undefined ? null : q.result); else t.oncomplete=()=>res(true); }); },
  range:kid=>IDBKeyRange.bound(kid+'|', kid+'|\uffff'),
  async list(kid){ return ((await this._do('readonly', s=>s.getAll(this.range(kid||KID))))||[]).sort((a,b)=>a.ts-b.ts); },
  async count(){ return (await this._do('readonly', s=>s.count(this.range(KID))))||0; },
  del(id){ return this._do('readwrite', s=>s.delete(id)); },
  delKid(kid){ return this._do('readwrite', s=>s.delete(this.range(kid))); },
  /* 'ok' | 'full' | 'bad' */
  async add(file){ if(await this.count()>=this.MAX) return 'full'; const kid=KID;
    const img=await NoteDB.shrink(file, this.SIDE), thumb=img && await NoteDB.shrink(img, 320); if(!img || !thumb || kid!==KID) return 'bad';
    const ts=Date.now(); return (await this._do('readwrite', s=>s.put({id:kid+'|'+ts+'-'+Math.random().toString(36).slice(2,6), img, thumb, ts}))) ? 'ok' : 'bad'; }
};
const PUZ_OWN_CATS = {mine:['mine','🎨','Tranh của bé','My pictures'], fam:['fam','👨‍👩‍👧','Ảnh nhà mình','Family photos']};
const PuzOwn = {
  list:[], ready:null, gen:0, SHOTS:12,
  is:cat=>cat==='mine' || cat==='fam',
  of(cat){ return this.list.filter(s=>s.own===cat); },
  cats(){ return ['mine','fam'].filter(k=>this.of(k).length).map(k=>PUZ_OWN_CATS[k]); },
  byId(id){ return this.list.find(s=>PUZ_ID(s)===id) || null; },
  /* tranh đang ghép dở hay thể loại đang chọn là của riêng bé: phải đọc kho trước khi dựng bàn */
  need(){ const c=store.get('puzCur', null); return this.is(store.get('puzCat','all')) || !!(c && /^own:/.test(c.id)); },
  free(){ this.gen++; this.list.forEach(s=>URL.revokeObjectURL(s.url)); this.list=[]; },
  load(){ this.free(); const g=this.gen, kid=KID, clean=s=>String(s||'').replace(/[<>&"]/g,'').trim();
    const art=typeof Art==='object' ? Promise.resolve(Art.busy).then(()=>Art.recent(Art.MAX)).catch(()=>[]) : [];
    const shots=settings.enabled && settings.enabled.studio===true && typeof StudioLib==='object' ? StudioLib.list(kid).then(L=>L.filter(r=>r.kind==='photo').slice(0, this.SHOTS)).catch(()=>[]) : [];
    return this.ready=Promise.all([art, shots, FamDB.list(kid)]).then(([A, S, F])=>{ if(g!==this.gen || kid!==KID) return; const out=[];
      const put=(own, src, r, vi, en)=>{ if(!(r.thumb instanceof Blob) && typeof r.thumb!=='string') return; out.push({own, src, id:r.id, e:'own:'+src+':'+r.id, th:'own', vi, en, deco:[], ic:PUZ_OWN_CATS[own][1], url:typeof r.thumb==='string' ? r.thumb : URL.createObjectURL(r.thumb)}); };
      A.forEach(r=>{ const p=r.pic && PICS.find(x=>x.en===r.pic), t=clean(r.title); put('mine', 'art', r, t || (p ? p.vi : 'tranh của bé'), t || !p ? 'my picture' : p.en); });
      S.forEach(r=>put('mine', 'shot', r, 'ảnh của bé', 'my photo'));
      F.forEach(r=>put('fam', 'fam', r, 'ảnh nhà mình', 'our photo'));
      this.list=out; }); },
  /* ảnh đủ nét để cắt mảnh: canvas vuông 1024; tranh đã bị xoá thì null */
  async canvas(sc){ try{
    if(sc.src==='fam'){ const r=await FamDB._do('readonly', s=>s.get(sc.id)); return r && await puzLoad(r.img); }
    if(sc.src==='shot'){ const r=await StudioLib.get(sc.id); return r && r.blob ? await puzLoad(r.blob) : null; }
    const r=await Art.get(sc.id); if(!r) return null; const p=r.pic && PICS.find(x=>x.en===r.pic), c=await puzLoad(r.img && (p || !r.pic) ? r.img : r.thumb); if(!c) return null;
    const x=c.getContext('2d'), P=c.width;
    if(p && !p.blank && r.img){ x.save(); x.scale(P/800, P/800); x.lineWidth=9; x.lineCap=x.lineJoin='round'; x.strokeStyle='#2d2d3a'; try{ p.draw(x); }catch(e){} x.restore(); }
    /* giấy trắng thì mảnh nào cũng giống nhau: phủ một lớp giấy màu rất nhạt */
    const g=x.createLinearGradient(0, 0, P, P); g.addColorStop(0, '#ffeec2'); g.addColorStop(.5, '#ffe3ee'); g.addColorStop(1, '#cfe9ff'); x.globalCompositeOperation='multiply'; x.fillStyle=g; x.fillRect(0, 0, P, P); x.globalCompositeOperation='source-over';
    return c; }catch(e){ return null; } },
  /* đang ở kiểu hình gỗ mà chọn tranh riêng: sang răng cưa, đúng tranh đó */
  jig(sc){ const n=store.get('puzSize', null) || (settings.level==='mn' ? 4 : 6); store.set('puzMode', 'jig'); PuzPick.setCur(sc, n, 'jig', []); openGame('puzzle'); }
};
/* trang bố mẹ: thêm, xem, xoá ảnh nhà mình */
function famSection(box){
  box.appendChild(el('p','phint', tr('Thêm ảnh gia đình, ông bà, chuyến đi chơi để con ghép hình. Mỗi bé giữ tối đa 12 ảnh. Ảnh được thu nhỏ, chỉ lưu trên máy này, không gửi đi đâu.','Add photos of family or trips for your child to use as puzzles. Up to 12 per child. Photos are made smaller and stay on this device only.')));
  const n=el('p','partn'), add=el('button','pbtn','➕ '+tr('Thêm ảnh','Add photos')), fi=el('input'), msg=el('p','phint'), g=el('div','partg'); add.id='famAdd'; fi.type='file'; fi.accept='image/*'; fi.multiple=true; fi.hidden=true; fi.id='famFile'; msg.setAttribute('role','status');
  const draw=async()=>{ const L=await FamDB.list(); if(!box.isConnected) return; g.innerHTML=''; n.textContent=tr(`${L.length} / ${FamDB.MAX} ảnh`, `${L.length} / ${FamDB.MAX} photos`); add.disabled=L.length>=FamDB.MAX;
    L.forEach((r,i)=>{ const c=el('div','partc'), im=new Image(), u=URL.createObjectURL(r.thumb), x=el('button','partb partx','🗑️'); im.alt=tr(`Ảnh ${i+1}`,`Photo ${i+1}`); im.onload=im.onerror=()=>URL.revokeObjectURL(u); im.src=u; x.setAttribute('aria-label', tr(`Xoá ảnh ${i+1}`,`Delete photo ${i+1}`));
      x.onclick=async()=>{ if(!x.classList.contains('arm')){ x.classList.add('arm'); x.textContent=tr('Xoá?','Delete?'); setTimeout(()=>{ if(x.isConnected){ x.classList.remove('arm'); x.textContent='🗑️'; } }, 3000); return; } await FamDB.del(r.id); draw(); };
      c.append(im, x); g.appendChild(c); }); };
  add.onclick=()=>fi.click();
  fi.onchange=async()=>{ const F=[...fi.files]; fi.value=''; if(!F.length) return; add.disabled=true; let ok=0, full=false, bad=0;
    for(const f of F){ msg.textContent=tr(`Đang thu nhỏ ảnh ${ok+bad+1} / ${F.length}…`,`Resizing photo ${ok+bad+1} / ${F.length}…`); const r=await FamDB.add(f); if(r==='ok') ok++; else if(r==='full'){ full=true; break; } else bad++; }
    msg.textContent=[ok ? tr(`Đã thêm ${ok} ảnh. Con mở Ghép hình → 🖼️ Chọn tranh → 👨‍👩‍👧 Ảnh nhà mình.`,`Added ${ok}. In Puzzles, open 🖼️ Pictures → 👨‍👩‍👧 Family photos.`) : '', full ? tr('Đã đủ 12 ảnh. Xoá bớt ảnh cũ rồi thêm nhé.','That is 12 photos. Delete some to add more.') : '', bad ? tr(`${bad} ảnh không đọc được.`,`${bad} could not be read.`) : ''].filter(Boolean).join(' '); draw(); };
  box.append(n, add, fi, msg, g); draw();
}
