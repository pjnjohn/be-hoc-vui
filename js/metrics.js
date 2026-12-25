'use strict';
/* =========================================================
   📊 CHỈ SỐ ĐÁNG XEM (bản 91) – theo báo cáo "Thiết kế game học cho trẻ cập nhật"
   Số phút không nói lên việc học (phân tích gộp 2026: liều lượng không dự đoán hiệu quả). Đáng xem hơn là:
   1. số ngày trong tuần bé có chơi (đã có: playDays7 ở parent.js)
   2. bé dừng ở chỗ dừng tự nhiên (hết lượt, hết truyện, trò chơi tự do) hay bỏ ngang giữa lượt
   3. tỉ lệ đúng ngay lần đầu ở câu bé CHƯA từng gặp, so với câu đã gặp (câu đã luyện thổi phồng kết quả)
   Đếm ngay trên máy, không gửi đi đâu, giữ 35 ngày, lưu riêng từng bé ('metrics').
   ========================================================= */
const Metrics = {
  KEEP:35, SEEN_MAX:600,
  _gid:null, _open:0, _mark:0,
  _load(){ const s=store.get('metrics', null), ok=x=>x && typeof x==='object' && !Array.isArray(x);
    const o=ok(s) ? s : {}; for(const k of ['stop','fresh','seen','q']) if(!ok(o[k])) o[k]={}; return o; },
  _bump(o, key, i){ const d=todayKey(), a=Array.isArray(o[key][d]) ? o[key][d] : (o[key][d]=[0,0]); a[i]=(+a[i]||0)+1;
    const old=(()=>{ const x=new Date(); x.setDate(x.getDate()-this.KEEP); return todayKey(x); })();
    for(const k of ['stop','fresh','seen']) for(const day of Object.keys(o[k])) if(day<old) delete o[k][day]; },
  _hash(s){ let h=2166136261; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return (h>>>0).toString(36); },
  /* trò chơi tự do (Vẽ và truyện, Đóng vai): rời lúc nào cũng là dừng tự nhiên; truyện thì phải hết truyện */
  _free(id){ if(id==='stories' || id==='bedtime' || id==='mixup') return false; try{ return DOORS.some(d=>(d.id==='create'||d.id==='mini') && d.ids.includes(id)); }catch(e){ return false; } },
  opened(id){ this.left(); this._gid=id; this._open=Date.now(); this._mark=0; },
  /* chỗ dừng tự nhiên: rương cuối lượt, hết truyện, bé chọn nghỉ */
  mark(){ if(this._gid) this._mark=Date.now(); },
  /* rời trò (về màn chính hoặc tắt / ẩn app). Mở thử dưới 15 giây thì không tính */
  left(){ const id=this._gid; if(!id) return; this._gid=null;
    if(!this._mark && Date.now()-this._open<15000) return;
    const o=this._load(); this._bump(o, 'stop', (this._mark || this._free(id)) ? 0 : 1); store.set('metrics', o); },
  /* kết quả lần đầu của một câu (quiz gọi qua Review.hit / Review.miss) */
  answer(id, k, ok){
    this._mark=0;   // đã sang lượt mới: rời lúc này là bỏ ngang
    const o=this._load(), h=this._hash(String(k)), L=Array.isArray(o.q[id]) ? o.q[id] : (o.q[id]=[]), isNew=!L.includes(h);
    if(isNew){ L.push(h); if(L.length>this.SEEN_MAX) L.splice(0, L.length-this.SEEN_MAX); }
    this._bump(o, isNew ? 'fresh' : 'seen', ok ? 0 : 1); store.set('metrics', o);
  },
  summary(days=14){
    const o=this._load(), from=(()=>{ const x=new Date(); x.setDate(x.getDate()-(days-1)); return todayKey(x); })(), sum=k=>{ const r=[0,0]; for(const [d,a] of Object.entries(o[k])) if(d>=from && Array.isArray(a)){ r[0]+=+a[0]||0; r[1]+=+a[1]||0; } return r; };
    return {stop:sum('stop'), fresh:sum('fresh'), seen:sum('seen')};
  }
};
document.addEventListener('visibilitychange', ()=>{
  if(document.visibilityState==='hidden') Metrics.left();
  else if(typeof currentGame!=='undefined' && currentGame && !Metrics._gid){ Metrics._gid=currentGame; Metrics._open=Date.now(); Metrics._mark=0; }
});
