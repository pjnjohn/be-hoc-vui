'use strict';
/* =========================================================
   NHIỀU HỒ SƠ BÉ: tên, hình đại diện, cấp độ riêng.
   Sao, sticker, tranh đã tô, truyện đã đọc, "hôm nay chơi gì" lưu riêng cho từng bé.
   Đổi bé thì tải lại trang để mọi thứ đọc đúng dữ liệu của bé đó.
   ========================================================= */
const KID_AVATARS = ['🧒','👧','👦','👶','👸','🤴','🧚','🦸','🐱','🐶','🐰','🦄','🐼','🦁','🐻','🐸'];

function renderKidBtn(){
  const b=$('#kidBtn'); if(!b) return;
  const p=kidCur();
  b.textContent = p.av + (p.name ? ' '+p.name : '');
  b.onclick=()=>{ sfx.tap(); openKidPicker(); };
}
function switchKid(id){
  if(id===KID){ return; }
  try{ localStorage.setItem('kid', id); }catch(e){}
  sfx.whoosh(); location.reload();
}
function openKidPicker(){
  const p=el('div','pop'), c=el('div','card kidcard');
  const L=kidList();
  c.appendChild(el('div','word','👨‍👩‍👧 '+tr('Ai đang chơi?','Who is playing?')));
  const g=el('div','kidgrid');
  L.forEach(k=>{
    const b=el('button','kid'+(k.id===KID?' on':''), `<span class="kav">${k.av}</span><span class="kn">${k.name||tr('Bé','Kid')}</span>`);
    b.onclick=()=>{ p.remove(); if(k.id===KID){ say(tr('Chào '+(k.name||'bé')+'!','Hi '+(k.name||'there')+'!')); return; } switchKid(k.id); };
    const ed=el('span','kedit','✏️'); ed.onclick=e=>{ e.stopPropagation(); p.remove(); parentGate(()=>editKid(k)); };   // sửa cấp độ / xoá hồ sơ: chỉ bố mẹ
    b.appendChild(ed); g.appendChild(b);
  });
  if(L.length<6){ const add=el('button','kid add','<span class="kav">➕</span><span class="kn">'+tr('Thêm bé','Add kid')+'</span>'); add.onclick=()=>{ p.remove(); parentGate(()=>editKid(null)); }; g.appendChild(add); }
  const close=el('button','pbtn',tr('Đóng','Close')); close.onclick=()=>p.remove();
  c.append(g, close); p.appendChild(c); document.body.appendChild(p);
  say(tr('Ai đang chơi nào?','Who is playing?'));
}
/* thêm / sửa một bé — dành cho bố mẹ */
function editKid(k){
  const isNew=!k, L=kidList();
  const d = k ? {...k} : {id:'p'+Date.now(), name:'', av:pick(KID_AVATARS.slice(0,4)), level:'mn'};
  const p=el('div','pop'), c=el('div','card kidcard');
  c.appendChild(el('div','word',isNew?tr('➕ Thêm bé','➕ Add a kid'):tr('✏️ Sửa','✏️ Edit')));
  const nm=document.createElement('input'); nm.className='kidname'; nm.value=d.name; nm.maxLength=14; nm.placeholder=tr('Tên của bé','Name');
  const av=el('div','kidavs');
  KID_AVATARS.forEach(a=>{ const b=el('button','kav1'+(a===d.av?' on':''),a); b.onclick=()=>{ d.av=a; av.querySelectorAll('.kav1').forEach(x=>x.classList.toggle('on',x===b)); sfx.tap(); }; av.appendChild(b); });
  const lv=document.createElement('select'); lv.className='kidlv';
  LEVELS.map(l=>[String(l), l==='mn' ? tr('Mầm non','Preschool') : tr('Lớp ','Grade ')+l]).forEach(([v,t])=>{ const o=document.createElement('option'); o.value=v; o.textContent=t; if(String(d.level||settings.level)===v) o.selected=true; lv.appendChild(o); });
  const row=el('div','kidrow');
  const save=el('button','btn',tr('💾 Lưu','💾 Save')), cancel=el('button','btn',tr('Huỷ','Cancel'));
  save.onclick=()=>{
    const oldName=d.name; d.name=nm.value.trim(); d.level=lv.value;
    if(d.name && (d.name!==oldName || !d.callName)) d.callName=d.name;   // đổi tên thì bé được gọi theo tên mới
    const list=kidList(), i=list.findIndex(x=>x.id===d.id);
    if(i>=0) list[i]=d; else list.push(d);
    list.forEach(x=>{ if(x.id===KID && !x.level && x.id!==d.id) x.level=settings.level; });   // giữ cấp độ của bé hiện tại
    store.set('profiles', list); p.remove();
    if(d.id===KID){ settings.level=d.level; if(d.callName) settings.callName=d.callName; saveSettings(); renderHome(); }
    else if(isNew){ switchKid(d.id); return; }
    sfx.good();
  };
  cancel.onclick=()=>p.remove();
  row.append(save,cancel);
  if(!isNew && d.id!=='p0' && d.id!==KID){
    const del=el('button','btn kdel',tr('🗑️ Xoá','🗑️ Delete'));
    del.onclick=()=>{ if(!confirm(tr(`Xoá hồ sơ ${d.name||'bé'}? Sao, sticker, tranh và clip của bé sẽ mất.`, `Delete ${d.name||'this kid'}? Their stars, stickers, pictures and clips will be lost.`))) return;
      store.set('profiles', kidList().filter(x=>x.id!==d.id));
      KID_KEYS.forEach(key=>{ try{ localStorage.removeItem(key+'@'+d.id); }catch(e){} });
      if(typeof StudioLib==='object') StudioLib.delKid(d.id).catch(()=>{});   // clip 🎬 của bé (IndexedDB) – xoá ngầm, không chặn màn hình
      if(typeof Art==='object') Art.delKid(d.id).catch(()=>{});   // bản 366: tranh và ảnh phòng của bé
      if(typeof NoteDB==='object') NoteDB.delKid(d.id).catch(()=>{});   // ảnh trong 📒 Sổ của bé
      if(typeof FamDB==='object') FamDB.delKid(d.id).catch(()=>{});   // bản 376: ảnh nhà mình (Ghép hình)
      p.remove(); sfx.whoosh(); };
    row.appendChild(del);
  }
  c.append(el('label','klab',tr('Tên','Name')), nm, el('label','klab',tr('Hình','Picture')), av, el('label','klab',tr('Cấp độ','Level')), lv, row);
  p.appendChild(c); document.body.appendChild(p);
  if(isNew) setTimeout(()=>nm.focus(), 100);
}
