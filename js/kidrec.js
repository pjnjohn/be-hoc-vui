'use strict';
/* =========================================================
   🎤 BÉ THU GIỌNG ĐỌC THEO (bản 84) – trong Truyện cười và Đồng dao
   Bé chạm 🎤 rồi đọc trang đang mở (tối đa 30 giây), chạm ⏹ để dừng; chạm 🎧 nghe lại giọng mình.
   Lưu trên máy trong IndexedDB 'behocvui-media' (cùng chỗ giọng bố mẹ thu, nên có trong file sao lưu),
   khoá 'kid|<bé>|<truyện>|<trang>'. Mỗi bé giữ 12 bản mới nhất, bản cũ hơn tự xoá (danh sách ở store 'kidRec').
   ========================================================= */
const KidRec = {
  MAX:12, SECS:30, rec:null,
  key(story, pg){ return 'kid|'+KID+'|'+story+'|'+pg; },
  can(){ return !!(Media.db && window.isSecureContext && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder); },
  url(story, pg){ return Media.voice(this.key(story, pg)) || null; },
  list(){ const a=store.get('kidRec', []); return Array.isArray(a) ? a.filter(k=>typeof k==='string' && k.startsWith('kid|')) : []; },
  async save(story, pg, blob){
    if(!Media.db || !blob) return false;
    const k=this.key(story, pg); await Media.set(k, 'voice', blob);
    let a=this.list().filter(x=>x!==k); a.unshift(k);
    const keep=this.trim(a), old=a.filter(x=>!keep.includes(x)); a=keep; store.set('kidRec', a);
    { const m=store.get('kidRecAt', {}) || {}; m[k]=Date.now(); old.forEach(o=>delete m[o]); store.set('kidRecAt', m); }   // bản 284: ngày thu (cho trang bố mẹ)
    for(const o of old){ try{ await Media.set(o, 'voice', null); }catch(e){} }
    return true;
  },
  /* bản 287 (KC3): bản thu lẻ giữ 12 bản mới nhất; truyện bé tự kể ('wl|<truyện>|<lượt>', nhiều trang) giữ 4 lượt mới nhất */
  TALES:4,
  tale(k){ const m=/^(kid\|[^|]*\|wl\|[^|]*\|[^|]*)\|\d+$/.exec(k); return m ? m[1] : null; },
  trim(a){ const ts=[]; let n=0; return a.filter(k=>{ if(/^kid\|[^|]*\|note\|/.test(k)) return true;   /* 📒 Sổ của bé: chỉ 5 câu hỏi nên không tính vào trần */ const t=this.tale(k); if(!t) return ++n<=this.MAX; if(!ts.includes(t)) ts.push(t); return ts.indexOf(t)<this.TALES; }); },
  /* bắt đầu thu; onDone(ok) khi dừng. Trả về false nếu máy không cho thu */
  async start(story, pg, onDone, secs){
    if(this.rec){ this.stop(); return true; }
    if(!this.can()) return false;
    try{
      const stream=await navigator.mediaDevices.getUserMedia({audio:true});
      const mime=['audio/mp4','audio/webm','audio/ogg'].find(m=>MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m))||'';
      const r=new MediaRecorder(stream, mime?{mimeType:mime}:undefined), chunks=[];
      this.rec=r;
      r.ondataavailable=e=>{ if(e.data && e.data.size) chunks.push(e.data); };
      r.onstop=async()=>{ stream.getTracks().forEach(t=>t.stop()); this.rec=null; let ok=false;
        if(chunks.length){ try{ ok=await this.save(story, pg, new Blob(chunks,{type:r.mimeType||mime||'audio/mp4'})); }catch(e){} }
        onDone && onDone(ok); };
      r.start(); setTimeout(()=>{ if(this.rec===r) r.stop(); }, (secs||this.SECS)*1000);
      return true;
    }catch(e){ this.rec=null; return false; }
  },
  /* bản 284 (KC1): bố mẹ xem, nghe, xoá giọng của bé đang chọn */
  mine(){ const p='kid|'+KID+'|'; return this.list().filter(k=>k.startsWith(p)); },
  label(k){ const parts=k.split('|'), pg=parts.pop(), story=parts.slice(2).join('|'), S=typeof STORIES!=='undefined' && STORIES.find(x=>x.id===story); const W=/^wl\|/.test(story) && typeof RT_TALES!=='undefined' && RT_TALES.find(x=>x.id===story.split('|')[1]); const nm=S ? tr(S.vi, S.en) : W ? '📖 '+tr(W.vi, W.en) : /^retell/.test(story) ? tr('Bé kể chuyện','My story') : story==='code' ? '💻 '+tr('Sân lập trình','Code stage') : /^write\|/.test(story) ? '📝 '+tr('Kể trước khi viết','Telling before writing') : /^note\|/.test(story) ? '📒 '+tr('Phỏng vấn người thân','Family interview') : story;
    return {name:nm, page:+pg+1, at:this.at(k)}; },
  at(k){ const m=store.get('kidRecAt', {}); return m && m[k] || 0; },
  async del(k){ try{ await Media.set(k, 'voice', null); }catch(e){} store.set('kidRec', this.list().filter(x=>x!==k)); const m=store.get('kidRecAt', {}) || {}; delete m[k]; store.set('kidRecAt', m); },
  async delAll(){ for(const k of this.mine()) await this.del(k); },
  stop(){ if(this.rec) try{ this.rec.stop(); }catch(e){ this.rec=null; } },
  play(story, pg){ const u=this.url(story, pg); if(!u) return null; stopSpeech(); try{ const a=new Audio(u), dk=Duck.on(), off=()=>Duck.off(dk); a.onended=a.onpause=a.onerror=off; a.play().catch(off); return a; }catch(e){ return null; } }
};
