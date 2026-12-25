'use strict';
/* =========================================================
   ÔN LẠI CÂU HAY SAI (môn theo lớp: Toán, Tiếng Việt, Tiếng Anh, Khoa học)
   - Câu sai (lần sai đầu) được lưu nguyên câu, hẹn hỏi lại sau 1 ngày.
   - Ôn đúng đúng hạn: hẹn tiếp 3 ngày, rồi 7 ngày, rồi coi như đã thuộc (xoá). Sai lại thì về đầu.
   - Đầu mỗi lượt chơi, tối đa 2 câu tới hạn được chen vào.
   - Thống kê đúng/sai theo chủ đề từng ngày → mục "Điểm yếu" ở trang bố mẹ (14 ngày gần nhất).
   Mã sổ ôn (id) = '<môn>:<lớp>', ví dụ 'math:1'. Mỗi câu / chủ đề ghi kèm ngôn ngữ (lang): đổi Việt ↔ Anh thì chỉ
   hiện câu ôn và điểm yếu của ngôn ngữ đang dùng (câu lưu sẵn chữ của ngôn ngữ cũ). Lưu riêng từng bé (khoá 'review').
   ========================================================= */
const Review = {
  DAYS: [1, 3, 7],
  MAX: 60,
  MAX_BYTES: 2048,
  FRESH: {},            // GC4b: {mã: khoá → câu mới cùng kỹ năng} (js/math-mn.js)
  focus: null,          // {id, topic}: bố mẹ bấm "Luyện chủ đề này" → môn theo lớp chỉ hỏi chủ đề đó
  _day(n=0){ const d=new Date(); d.setDate(d.getDate()+n); return todayKey(d); },
  _load(){
    let s=store.get('review', null);
    if(!s || typeof s!=='object' || Array.isArray(s)) s={};
    const items=(Array.isArray(s.items)?s.items:[]).filter(it=>it && typeof it==='object' && typeof it.id==='string' && typeof it.k==='string'
      && it.t && typeof it.t==='object' && typeof it.due==='string' && Number.isInteger(it.box));
    const topics=(s.topics && typeof s.topics==='object' && !Array.isArray(s.topics)) ? s.topics : {};
    const sp=(Array.isArray(s.sp)?s.sp:[]).filter(x=>typeof x==='string').slice(-120);   // GC4b: kỹ năng nhỏ đã hẹn ôn một lần
    return {items, topics, sp};
  },
  _save(s){ store.set('review', s); },
  items(){ return this._load().items; },
  /* câu lưu được: dữ liệu thuần (không có hàm), nhỏ */
  _pack(t){
    let bad=false;
    const j=JSON.stringify(t, (k,v)=>{ if(typeof v==='function') bad=true; return v; });
    return (!bad && j && j.length<=this.MAX_BYTES) ? JSON.parse(j) : null;
  },
  _topic(s, id, topic, ok){
    if(!topic) return;
    const k=id+'|'+LANG+'|'+topic, r=s.topics[k] && typeof s.topics[k]==='object' ? s.topics[k] : (s.topics[k]={id, topic, lang:LANG, d:{}});
    if(!r.d || typeof r.d!=='object') r.d={};
    const day=this._day(), a=Array.isArray(r.d[day]) ? r.d[day] : (r.d[day]=[0,0]);
    a[ok?0:1]++;
    const old=this._day(-30);
    for(const [tk,tr_] of Object.entries(s.topics)){ if(!tr_ || typeof tr_!=='object' || !tr_.d || typeof tr_.d!=='object'){ delete s.topics[tk]; continue; }
      for(const d of Object.keys(tr_.d)) if(d<old) delete tr_.d[d];
      if(!Object.keys(tr_.d).length) delete s.topics[tk]; }   // chỉ giữ 30 ngày, bỏ chủ đề đã trống
  },
  miss(id, k, t, topic){
    const s=this._load();
    const p=this._pack(t);
    if(p){
      s.items=s.items.filter(it=>!(it.id===id && it.k===k && (it.lang||LANG)===LANG));
      s.items.push({id, k, t:p, box:0, due:this._day(this.DAYS[0]), lang:LANG});
      if(s.items.length>this.MAX) s.items=s.items.slice(-this.MAX);
    }
    this._topic(s, id, topic, false); this._save(s);
    if(typeof Metrics!=='undefined') Metrics.answer(id, k, false);
  },
  /* GC4b: ôn giãn cách cả câu ĐÚNG – kỹ năng nhỏ (câu có sp) bé vừa làm đúng lần đầu thì mai gặp lại, rồi 3, rồi 7 ngày */
  seen(id, k, t){ const s=this._load(), tag=id+'|'+k; if(s.sp.includes(tag)) return; s.sp.push(tag);
    if(!s.items.some(it=>it.id===id && it.k===k)){ const p=this._pack(t); if(p) s.items.push({id, k, t:p, box:0, due:this._day(this.DAYS[0]), lang:LANG}); if(s.items.length>this.MAX) s.items=s.items.slice(-this.MAX); }
    this._save(s); },
  /* câu để hỏi khi tới hạn */
  make(it){ const f=it.t && it.t.sp && this.FRESH[it.t.sp]; try{ return (f && f(it.k)) || it.t; }catch(e){ return it.t; } },
  hit(id, k, topic){
    const s=this._load(), it=s.items.find(x=>x.id===id && x.k===k && (x.lang||LANG)===LANG);
    if(it && it.due<=this._day()){
      it.box++;
      if(it.box>=this.DAYS.length) s.items=s.items.filter(x=>x!==it);
      else it.due=this._day(this.DAYS[it.box]);
    }
    this._topic(s, id, topic, true); this._save(s);
    if(typeof Metrics!=='undefined') Metrics.answer(id, k, true);
  },
  drop(id, k){ const s=this._load(); s.items=s.items.filter(x=>!(x.id===id && x.k===k && (x.lang||LANG)===LANG)); this._save(s); },
  due(id){ const today=this._day(); return this.items().filter(it=>it.id===id && it.due<=today && (it.lang||LANG)===LANG); },
  /* 5 chủ đề sai nhiều nhất trong `days` ngày gần nhất */
  weak(days=14){
    const from=this._day(-(days-1)), out=[];
    for(const r of Object.values(this._load().topics)){
      if(!r || typeof r!=='object' || !r.d || (r.lang||LANG)!==LANG) continue;
      let ok=0, bad=0;
      for(const [d,a] of Object.entries(r.d)) if(d>=from && Array.isArray(a)){ ok+=+a[0]||0; bad+=+a[1]||0; }
      if(bad>0){ const [game, grade]=String(r.id).split(':'); out.push({id:r.id, topic:r.topic, ok, bad, game, grade}); }
    }
    return out.sort((a,b)=>b.bad-a.bad || a.ok-b.ok).slice(0,5);
  },
  /* [đúng, sai] của một chủ đề trong `days` ngày gần nhất (theo ngôn ngữ đang dùng) – dùng cho lộ trình Học tiếp */
  topicStat(id, topic, days=30){ return this.topicStats(id, days)[topic] || [0,0]; },
  /* mọi chủ đề của một sổ ôn: {chủ đề: [đúng, sai]} – đọc sổ 1 lần */
  topicStats(id, days=30){
    const from=this._day(-(days-1)), out={};
    for(const r of Object.values(this._load().topics)){
      if(!r || typeof r!=='object' || r.id!==id || (r.lang||LANG)!==LANG || !r.d || typeof r.d!=='object') continue;
      let ok=0, bad=0;
      for(const [d,a] of Object.entries(r.d)) if(d>=from && Array.isArray(a)){ ok+=+a[0]||0; bad+=+a[1]||0; }
      out[r.topic]=[ok,bad];
    }
    return out;
  },
  /* bố mẹ bấm luyện: mở môn, môn đọc Review.focus khi khởi động */
  practice(w){
    if(!GAMES[w.game]) return;
    this.focus={id:w.id, topic:w.topic};
    openGame(w.game);
  }
};
