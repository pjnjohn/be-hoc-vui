'use strict';
/* =========================================================
   MÀN HÌNH CHÍNH 5 CỬA: cách chia trò mặc định + cách xếp riêng từng bé
   (bố mẹ sắp xếp ở trang bố mẹ; lưu ở store 'homeLayout', riêng từng bé)
   ========================================================= */
const DOORS = [
  {id:'words',   ic:'🔤', vi:'Chữ và số',    en:'Letters & numbers', c:'#5c9bd5', quest:'learn',  ids:['math','viet','rhyme','wordday','retell','count','facts','letters','trace','clock','wordtree']},
  {id:'explore', ic:'🌍', vi:'Khám phá',     en:'Discover',          c:'#5aa17a', quest:'learn',  ids:[], shelves:[
      {id:'english', ic:'🌍', vi:'Tiếng Anh', en:'English', ids:['english','enworld']},
      {id:'lab', ic:'🔬', vi:'Thí nghiệm', en:'Experiments', ids:['science','light','water','heat','sound','mold','circuit']},
      {id:'wild', ic:'🌿', vi:'Thiên nhiên', en:'Nature', ids:['animals','nature','chain','body','sky','notebook']},
      {id:'measure', ic:'📏', vi:'Đo và đoán', en:'Measure & guess', ids:['measure','angle','cubes','chart','chance','sees','tech']},
      {id:'safe', ic:'🏘️', vi:'Cuộc sống', en:'Everyday life', ids:['life','street','esafe','flags','move','jobs']}]},
  {id:'create',  ic:'🎨', vi:'Vẽ và truyện', en:'Art & stories',     c:'#a77bc0', quest:'create', ids:['color','numpaint','dots','studio','music','stories','mixup','bedtime','write']},
  {id:'play',    ic:'🧩', vi:'Trò chơi',     en:'Games',             c:'#d9925b', quest:'play',   ids:[], shelves:[
      {id:'quick', ic:'🎈', vi:'Nhanh tay', en:'Quick hands', ids:['tapfast','chef','memory','together','typing','claw','cowpull']},
      {id:'fit', ic:'🧩', vi:'Ghép và xếp', en:'Match & sort', ids:['puzzle','shadow','mirror','papercut','shapes','sort','compare']},
      {id:'think', ic:'🧠', vi:'Câu đố', en:'Puzzles', ids:['logic','pipes','creek','fence','nonogram','code']},
      {id:'board', ic:'♟️', vi:'Cờ và dân gian', en:'Board games', ids:['oanquan','line3','ganh']}]},
  {id:'mini',    ic:'🎪', vi:'Đóng vai',     en:'Pretend play',      c:'#b48fb4', quest:null,     ids:[], shelves:[
      {id:'shop', ic:'🏪', vi:'Cửa hàng', en:'Shops', ids:['stack','fetch','pizza','market','post','clinic']},
      {id:'house', ic:'🏡', vi:'Nhà và vườn', en:'Home & garden', ids:['cook','clean','design','hide','garden','aquarium','place']},
      {id:'ride', ic:'🚗', vi:'Xe và phiêu lưu', en:'Rides & quests', ids:['race','rescue','train','robot','treasure','fishpop','mermaid']},
      {id:'show', ic:'🎭', vi:'Sân khấu, lễ hội', en:'Stage & festivals', ids:['dressup','princess','dance','band','magic','lantern','lixi']},
      {id:'build', ic:'🧱', vi:'Xây và đo', en:'Build & measure', ids:['tiles','village','balance','float','jar','numline','guess']}]}   // chơi tự do: không vào nhiệm vụ hôm nay
];
/* bản 325 (SX1): KỆ ĐỒ CHƠI – cửa đông trò khai báo shelves; mọi kệ hiện cùng lúc, không có "Thêm trò". Thêm trò mới thì ghi vào một kệ. Tên kệ: CHỜ DUYỆT */
DOORS.forEach(d=>{ if(d.shelves) d.ids=d.shelves.flatMap(s=>s.ids); });
// cửa mặc định của một trò (trò mới chưa xếp vào đâu thì vào "Trò chơi")
const homeDefaultDoor = id => (DOORS.find(d=>d.ids.includes(id)) || DOORS.find(d=>d.id==='play')).id;

function homeLayout(){
  const saved = store.get('homeLayout', null) || {};
  const ok = id => ORDER.includes(id) && !!GAMES[id];
  const doorIds = DOORS.map(d=>d.id);
  // thứ tự cửa: theo bản lưu (bỏ id lạ), cửa còn thiếu nối vào cuối
  const order = [...new Set([...(Array.isArray(saved.doors)?saved.doors:[]).filter(id=>doorIds.includes(id)), ...doorIds])];
  // trò thuộc cửa nào: bản lưu (cửa ghi sau thắng), trò chưa có thì về cửa mặc định
  const at = {}, list = {};
  const sIds = saved.ids && typeof saved.ids==='object' ? saved.ids : {};
  Object.keys(sIds).filter(d=>doorIds.includes(d)).forEach(d=>{ (Array.isArray(sIds[d])?sIds[d]:[]).filter(ok).forEach(id=>{ at[id]=d; }); });
  ORDER.filter(ok).forEach(id=>{ if(!at[id]) at[id]=homeDefaultDoor(id); });
  const rank = id => { const d=DOORS.find(x=>x.id===at[id]), i=d ? d.ids.indexOf(id) : -1; return i>=0 ? i : 100+ORDER.indexOf(id); };
  doorIds.forEach(d=>{
    const mine = ORDER.filter(id=>ok(id) && at[id]===d);
    const kept = [...new Set((Array.isArray(sIds[d])?sIds[d]:[]).filter(id=>mine.includes(id)))];
    list[d] = [...kept, ...mine.filter(id=>!kept.includes(id)).sort((a,b)=>rank(a)-rank(b))];
  });
  const custom = Array.isArray(saved.custom) ? saved.custom : [];
  return order.map(id=>{ const D=DOORS.find(d=>d.id===id); return {...D, ids:list[id], custom:custom.includes(id)}; });
}
function saveHomeLayout(L){ store.set('homeLayout', L ? {doors:L.doors, ids:L.ids, custom:L.custom} : null); }
function doorOf(id){ const d=homeLayout().find(d=>d.ids.includes(id)); return d ? d.id : homeDefaultDoor(id); }
/* trò hiện cho bé trong một cửa – bản 214: VỊ TRÍ CỐ ĐỊNH theo thứ tự cửa (mặc định hoặc đã xếp).
   Bé 3–7 tuổi tìm trò bằng chỗ quen ("ô hồng góc trên"); menu tự xếp lại làm mất chỗ quen (Findlater & McGrenere).
   Trò vừa chơi không dời lên đầu mà được đánh dấu tại chỗ (▶ Chơi tiếp, xem renderHome). */
function doorGames(doorId){
  const d = homeLayout().find(x=>x.id===doorId); if(!d) return [];
  const avail = availGames(); if(d.shelves) return doorShelves(doorId).flatMap(s=>s.ids);
  return d.ids.filter(id=>avail.includes(id));
}
/* các kệ của một cửa (null nếu cửa không có kệ). Bố mẹ hay bé đã xếp (custom) thì giữ thứ tự đó trong từng kệ; trò chuyển từ cửa khác sang vào kệ ➕ Khác; kệ hết trò thì ẩn */
function doorShelves(doorId){
  const d=homeLayout().find(x=>x.id===doorId); if(!d || !d.shelves) return null;
  const avail=availGames(), ids=(d.custom ? d.ids : doorDefaultOrder(doorId, d.ids)).filter(id=>avail.includes(id)), known=new Set(d.shelves.flatMap(s=>s.ids));
  return [...d.shelves.map(s=>({...s, ids:ids.filter(id=>s.ids.includes(id))})), {id:'other', ic:'➕', vi:'Khác', en:'More', ids:ids.filter(id=>!known.has(id))}].filter(s=>s.ids.length);
}
/* thứ tự mặc định của các trò trong một cửa (nút ↩️ Như cũ): theo DOORS, trò lạ theo ORDER */
function doorDefaultOrder(doorId, ids){
  const D=DOORS.find(x=>x.id===doorId), r=id=>{ const i=D ? D.ids.indexOf(id) : -1; return i>=0 ? i : 100+ORDER.indexOf(id); };
  return ids.slice().sort((a,b)=>r(a)-r(b));
}
/* lưu thứ tự một cửa (bé xếp bằng ✏️ hoặc bố mẹ xếp): custom=true; custom=false thì về mặc định */
function setDoorOrder(doorId, order, custom){
  const L=homeLayout(), out={doors:L.map(d=>d.id), ids:{}, custom:L.filter(d=>d.custom && d.id!==doorId).map(d=>d.id)};
  L.forEach(d=>{ out.ids[d.id]=d.ids; });
  const d=L.find(x=>x.id===doorId); if(!d) return;
  if(custom){ const set=new Set(order), rest=d.ids.filter(id=>!set.has(id)); out.ids[doorId]=[...order.filter(id=>d.ids.includes(id)), ...rest]; out.custom.push(doorId); }
  else out.ids[doorId]=doorDefaultOrder(doorId, d.ids);
  saveHomeLayout(out);
}
/* bản 160 – Bố cục phần 2: RÚT GỌN THEO TUỔI (spec 2026-12-14-bo-cuc-toan-man, mục Phần 2).
   Mầm non mỗi cửa hiện tối đa 8 trò, lớp 1–3 tối đa 12, lớp 4+ hiện hết. Trò hiện: bé mở nhiều (14 ngày), trò mới, trò của nhiệm vụ hôm nay,
   rồi trò hợp lớp (KL1, bản 232: cửa nay có đủ trò mọi lớp), rồi thứ tự cửa. Bố mẹ đã tự xếp cửa thì lấy đúng các trò đầu theo thứ tự đó. Còn lại nằm sau nút "Thêm trò" (không xoá, không khoá).
   Bố mẹ tắt trong Cài đặt chung (settings.trimDoors=false). Bài test tự động giữ kiểu cũ trừ khi đặt settings.trimDoors=true. */
function doorCap(){ const l=settings.level; return l==='mn' ? 8 : (+l>=1 && +l<=3) ? 12 : Infinity; }
function doorTrimOn(){ return settings.trimDoors===true || (settings.trimDoors===undefined && !window.BHV_TEST); }
function doorOpens(days=14){
  const o={}, open=(typeof stats==='object' && stats && stats.open) || {};
  for(let i=0;i<days;i++){ const d=new Date(); d.setDate(d.getDate()-i); const day=open[todayKey(d)]; if(day) for(const g in day) o[g]=(o[g]||0)+(+day[g]||0); }
  return o;
}
/* tuần bắt đầu thứ Hai (khoá ngày của thứ Hai) */
function weekKey(d=new Date()){ const x=new Date(d); x.setHours(12,0,0,0); x.setDate(x.getDate()-((x.getDay()+6)%7)); return todayKey(x); }
/* {shown, rest}: trò hiện ngay và trò sau nút "Thêm trò"; thứ tự hiện là thứ tự cửa.
   Bản 214: bộ trò hiện (cửa chưa xếp tay) chỉ chọn lại MỖI TUẦN một lần, hoặc khi đổi lớp / đổi bé / bộ trò của cửa đổi – lưu 'doorShown' theo bé.
   Trò của nhiệm vụ hôm nay nằm sau "Thêm trò" vẫn mở được qua ô nhiệm vụ, không chen vào lưới. */
function doorSplit(doorId){
  const all=doorGames(doorId), cap=doorCap();
  const d=homeLayout().find(x=>x.id===doorId);
  if(!doorTrimOn() || all.length<=cap || (d && d.shelves)) return {shown:all, rest:[]};   // SX1: cửa có kệ thì luôn hiện đủ
  let keep;
  if(d && d.custom) keep=all.slice(0, cap);
  else {
    const wk=weekKey(), lv=String(settings.level), sig=all.join(','), C=store.get('doorShown', null);
    const c=C && C.week===wk && C.lv===lv && C.ids && C.sig ? C : {week:wk, lv, ids:{}, sig:{}};
    if(c.sig[doorId]===sig && Array.isArray(c.ids[doorId])) keep=c.ids[doorId];
    else { const op=doorOpens(), isNew=id=>typeof NewTag!=='undefined' && NewTag.is(id), fit=fitGames();
      const score=id=>(op[id]||0)*100 + (isNew(id) ? 50 : 0) + (fit.includes(id) ? 25 : 0);   // KL1: cửa có đủ trò mọi lớp – trò hợp lớp được hiện trước, trò khác nằm sau "Thêm trò" (không khoá)
      keep=all.map((id,i)=>[id,i]).sort((a,b)=>score(b[0])-score(a[0]) || a[1]-b[1]).slice(0, cap).map(x=>x[0]);
      c.ids[doorId]=keep; c.sig[doorId]=sig; store.set('doorShown', c); }
  }
  return {shown:all.filter(id=>keep.includes(id)), rest:all.filter(id=>!keep.includes(id))};
}
function homeLastPlayed(){ const lp=store.get('lastPlayed', {}); return lp && typeof lp==='object' && !Array.isArray(lp) ? lp : {}; }
function markPlayed(id){ const lp = homeLastPlayed(); lp[id]=Date.now(); store.set('lastPlayed', lp); noteOpen(id); }
/* đếm số lần bé mở từng trò theo ngày (chỉ nằm trên máy, cho bảng "Bé hay mở gì nhất" ở trang bố mẹ); giữ 35 ngày gần nhất, kể cả số phút chơi theo trò */
const USAGE_KEEP_DAYS = 35;
function noteOpen(id){ try{
  const k=todayKey(); stats.open=stats.open||{}; const d=stats.open[k]||(stats.open[k]={}); d[id]=(d[id]||0)+1;
  const old=new Date(); old.setDate(old.getDate()-USAGE_KEEP_DAYS); const cut=todayKey(old);
  for(const o of [stats.open, stats.play]) if(o && typeof o==='object') for(const day of Object.keys(o)) if(day<cut) delete o[day];
  saveStats(); }catch(e){} }
