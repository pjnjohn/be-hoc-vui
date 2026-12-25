'use strict';
/* =========================================================
   HN2 (bản 327): 💬 Chữ kèm lời đọc · 🔎 Chữ dễ đọc · vùng role="status"
   - Caption: say() gọi show(). Câu đang nói luôn nằm trong #sayStatus (ẩn với mắt, trình đọc màn hình đọc được).
     Bố mẹ bật "captions" thì có dải chữ dưới màn. Màn chơi thu ngắn lại đúng bằng dải (--cap-h) nên dải không bao giờ che nút.
   - EasyText: phóng chữ ở các chỗ để ĐỌC (câu hỏi, đoạn truyện, bong bóng lời, đáp án có chữ), giãn chữ và giãn dòng.
     Số to, hình và bàn chơi giữ nguyên cỡ để không vỡ khung.
   Cả hai mặc định tắt, lưu theo bé (KID_KEYS).
   ========================================================= */
const Caption = {
  box:null, tm:null, st:null, _on:null,
  on(){ if(this._on===null) this._on=!!store.get('captions', false); return this._on; },
  set(v){ store.set('captions', !!v); this._on=!!v; this.apply(); },
  apply(){ document.body.classList.toggle('caps', this.on()); if(!this.on()) this.clear(); window.dispatchEvent(new Event('resize')); },
  init(){ this.st=document.getElementById('sayStatus'); this.box=el('div','capbar'); this.box.setAttribute('aria-hidden','true'); document.body.appendChild(this.box); this.apply(); },
  clear(){ clearTimeout(this.tm); if(this.box) this.box.textContent=''; },
  /* chia câu dài thành từng mẩu vừa dải: hết câu thì ngắt, câu quá dài thì ngắt theo từ */
  split(t, max){ const out=[]; let cur='';
    for(const s of (t.match(/[^.!?…]+[.!?…]*/g)||[t]).map(x=>x.trim()).filter(Boolean)){
      if(cur && (cur+' '+s).length<=max){ cur+=' '+s; continue; } if(cur) out.push(cur); cur='';
      for(const w of s.split(/\s+/)){ if(cur && (cur+' '+w).length>max){ out.push(cur); cur=w; } else cur=cur ? cur+' '+w : w; } }
    if(cur) out.push(cur); return out; },
  show(text){ if(this.st) this.st.textContent=text; if(!this.box || !this.on()) return; clearTimeout(this.tm);
    const cs=getComputedStyle(this.box), fs=parseFloat(cs.fontSize)||20, lines=innerHeight<=520 ? 1 : 2, max=Math.max(18, Math.floor((this.box.clientWidth-28)/(fs*.62))*lines - (lines-1)*6);
    const L=this.split(text, max); let i=0;
    const step=()=>{ const s=L[i++]; this.box.textContent=s; if(i<L.length) this.tm=setTimeout(step, Math.min(5000, Math.max(3000, s.length*80))); }; step(); }   // mẩu cuối ở lại tới câu sau hoặc tới khi về màn chính: bé đọc chậm vẫn kịp
};
const EasyText = {
  SIZES:[100,115,130], _save:new Map(), _on:null,
  /* chỗ chữ để đọc: lớp cuối của bộ chọn CSS */
  RE:/(\.(stext|ask|mtopic|mq|ewbub|nbk-h|life-cap|mg-doneline|[a-z]{2,4}-bubble|rsf-(line|s|text|et))|\.choice\.(wide|long|xlong)|#mascot \.bubble)(\.[\w-]+)*$/,
  pct(){ if(this._on===null){ const v=+store.get('easyText', 0); this._on=this.SIZES.includes(v) ? v : 0; } return this._on; },
  set(v){ store.set('easyText', +v||0); this._on=null; this.apply(); },
  apply(){ const p=this.pct(), B=document.body; B.classList.toggle('easytext', !!p); B.style.setProperty('--tx', (p||100)/100);
    for(const [r,[v,pr]] of this._save) r.style.setProperty('font-size', v, pr); this._save.clear();
    if(p>100) for(const sh of document.styleSheets){ let R; try{ R=sh.cssRules; }catch(e){ continue; } this._walk(R, p/100); }
    window.dispatchEvent(new Event('resize')); },
  _walk(R, k){ for(const r of R){ if(r.selectorText){ const v=r.style.getPropertyValue('font-size'); if(!v || /^[\d.]+(em|%)$|inherit|var\(--tx\)/.test(v) || !r.selectorText.split(',').some(s=>this.RE.test(s.trim()))) continue;
      const pr=r.style.getPropertyPriority('font-size'); this._save.set(r, [v,pr]); r.style.setProperty('font-size', `calc((${v})*${k})`, pr); }
    else if(r.cssRules) this._walk(r.cssRules, k); } }
};
Caption.init(); EasyText.apply();
window.addEventListener('DOMContentLoaded', ()=>{ const f=window.goHome; if(typeof f==='function') window.goHome=function(...a){ Caption.clear(); return f.apply(this, a); }; });
