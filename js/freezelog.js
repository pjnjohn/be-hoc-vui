'use strict';
/* =========================================================
   🐢 NHẬT KÝ ĐƠ (bản 208) – ghi lại lúc app đứng hình để bố mẹ chép gửi, khỏi phải đoán.
   - Đồng hồ nhẹ 0,5 giây một lần: hai lần cách nhau quá 2 giây trong lúc trang đang hiện → màn hình đã đứng ≥ 1,5 giây.
   - Luồng giọng AI quá giờ cũng ghi một dòng (aivoice.js gọi FreezeLog.add).
   - Mỗi dòng: giờ, bản, màn đang mở, số giây, giọng AI Việt/Anh (sẵn sàng / đang nạp / tắt), số luồng giọng đang chạy, máy.
   - Giữ 30 dòng gần nhất trong localStorage. Không gửi đi đâu; trang bố mẹ có nút 📋 Chép.
   Bản 213 – bắt cả kiểu treo hẳn:
   - Nhịp tim 2 giây ghi vào localStorage (màn, lớp phủ). Lúc trang ẩn / pagehide ghi clean. Mở lại app mà lần trước không clean
     → app đã bị tắt khi đang hiện trên màn (treo hẳn rồi bị vuốt tắt, hoặc Safari giết tab vì thiếu bộ nhớ).
   - Chạm chết: 2,5 giây có ≥ 4 cú chạm mà không trúng thứ gì chạm được → ghi chuỗi class chỗ chạm và các lớp phủ toàn màn đang hiện.
   - Mỗi dòng ghi thêm số canvas đang sống, camera có bật, bộ nhớ JS (nếu máy cho đo).
   ========================================================= */
const FreezeLog = {
  KEY:'freezeLog', MAX:30, GAP:2000,
  list(){ try{ const L=JSON.parse(localStorage.getItem(this.KEY)); return Array.isArray(L) ? L : []; }catch(e){ return []; } },
  clear(){ try{ localStorage.removeItem(this.KEY); }catch(e){} },
  vs(v){ return !v ? '-' : v.ready ? 'sẵn' : v.loading ? 'nạp' : v.err ? 'lỗi' : 'tắt'; },
  where(){ let s=typeof currentGame!=='undefined' && currentGame ? currentGame : 'home';
    const t=document.querySelector('#stage .ewtitle'); if(s==='enworld' && t) s+=' · '+t.textContent.trim().slice(0, 30);
    return s; },
  /* lớp phủ toàn màn đang hiện và nhận chạm (chỉ xét con trực tiếp của body và #stage: nhẹ) */
  overlays(){ const out=[], W=innerWidth, H=innerHeight;
    for(const n of [...document.body.children, ...(document.getElementById('stage')||{children:[]}).children]){
      if(n.id==='home' || n.id==='game' || n.hidden || n.tagName==='SCRIPT') continue;
      const cs=getComputedStyle(n); if((cs.position!=='fixed' && cs.position!=='absolute') || cs.pointerEvents==='none' || cs.display==='none' || cs.visibility==='hidden' || +cs.opacity===0) continue;
      const r=n.getBoundingClientRect(); if(r.width>=W*0.9 && r.height>=H*0.9) out.push(this.name(n)); }
    return out.slice(0, 5).join(' '); },
  name(n){ return !n || !n.tagName ? '?' : n.tagName.toLowerCase()+(n.id ? '#'+n.id : '')+(n.classList && n.classList.length ? '.'+[...n.classList].slice(0, 3).join('.') : ''); },
  ctx(){ const o={cv:document.getElementsByTagName('canvas').length};
    o.cam=[...document.getElementsByTagName('video')].some(v=>v.srcObject && v.srcObject.active) ? 1 : 0;
    const m=performance.memory; if(m && m.usedJSHeapSize) o.mb=Math.round(m.usedJSHeapSize/1048576);
    return o; },
  add(o){ try{
    const V=typeof AIVoice==='object' ? AIVoice : null, E=typeof AIVoiceEn==='object' ? AIVoiceEn : null;
    const row=Object.assign({t:Date.now(), v:String(typeof APP_VERSION!=='undefined' ? APP_VERSION : '').split('·').pop().trim(), at:this.where(),
      vi:this.vs(V), en:this.vs(E), w:(V && V.w ? 1 : 0)+(E && E.w ? 1 : 0)}, this.ctx(), o);
    const L=this.list(); L.push(row); localStorage.setItem(this.KEY, JSON.stringify(L.slice(-this.MAX))); }catch(e){} },
  line(x){ const d=new Date(x.t), p=n=>String(n).padStart(2, '0');
    return `${p(d.getDate())}/${p(d.getMonth()+1)} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())} · bản ${x.v} · ${x.at} · `
      +(x.kind==='stall' ? `đứng ${x.sec} giây` : x.kind==='voice' ? `giọng AI quá giờ (${x.op}, ${x.lang})`
        : x.kind==='killed' ? `app bị tắt khi đang hiện trên màn (có thể treo hẳn / máy thiếu bộ nhớ)${x.ov ? ', lớp phủ: '+x.ov : ''}`
        : x.kind==='deadtap' ? `chạm không ăn ×${x.n} vào ${x.hit}${x.ov ? ', lớp phủ: '+x.ov : ''}`
        : x.kind==='unstuck' ? `gỡ lớp phủ sót khi đổi màn: ${x.ov}` : x.kind)
      +` · giọng Việt ${x.vi}, Anh ${x.en}, ${x.w} luồng`+(x.cv!=null ? ` · ${x.cv} canvas${x.cam ? ', camera bật' : ''}${x.mb ? ', '+x.mb+' MB' : ''}` : ''); },
  text(){ const dev=typeof Tele==='object' && Tele.device ? Tele.device().text : navigator.userAgent;
    return ['🐢 Nhật ký đơ – '+dev].concat(this.list().map(x=>this.line(x))).join('\n'); },
  HB:'freezeHB',
  beat(clean){ try{ localStorage.setItem(this.HB, JSON.stringify({t:Date.now(), at:this.where(), ov:clean ? '' : this.overlays(), clean:clean ? 1 : 0,
    v:String(typeof APP_VERSION!=='undefined' ? APP_VERSION : '').split('·').pop().trim()})); }catch(e){} },
  /* lần mở trước bị tắt khi đang hiện (không có pagehide / ẩn trang) → một dòng "killed" với màn và lớp phủ lúc đó */
  checkKilled(){ try{ const h=JSON.parse(localStorage.getItem(this.HB)); if(!h || h.clean) return;
    const L=this.list(); L.push({t:h.t, v:h.v, at:h.at, kind:'killed', ov:h.ov, vi:'-', en:'-', w:0}); localStorage.setItem(this.KEY, JSON.stringify(L.slice(-this.MAX))); }catch(e){} },
  /* chạm có trúng thứ chạm được không: đi lên 6 cấp tìm nút / ô nhập / canvas / phần tử có hàm chạm */
  live(n){ for(let i=0;n && n.nodeType===1 && n!==document.body && n!==document.documentElement && i<7;i++, n=n.parentElement){
      if(/^(BUTTON|INPUT|SELECT|TEXTAREA|A|LABEL|CANVAS|VIDEO|SUMMARY)$/.test(n.tagName) || n.onclick || n.onpointerdown || n.onpointerup || n.ontouchstart || n.onmousedown
        || n.hasAttribute('onclick') || n.hasAttribute('draggable') || n.hasAttribute('data-tap') || (n.classList && (n.classList.contains('tapdrag') || n.classList.contains('choice')))) return true; }
    return false; },
  chain(n){ const a=[]; for(let i=0;n && n.nodeType===1 && i<5;i++, n=n.parentElement) a.push(this.name(n)); return a.join(' < '); },
  watchTaps(){ let dead=[], lastLog=-1e9;
    document.addEventListener('pointerdown', e=>{ const n=performance.now();
      if(this.live(e.target)){ dead=[]; return; }
      dead=dead.filter(d=>n-d.t<2500); dead.push({t:n, el:e.target});
      if(dead.length>=4 && n-lastLog>30000){ lastLog=n; const x=e.clientX, y=e.clientY, top=document.elementFromPoint(x, y)||e.target;
        this.add({kind:'deadtap', n:dead.length, hit:this.chain(top), ov:this.overlays()}); dead=[]; } }, true); },
  start(){ let last=performance.now();
    this.checkKilled(); this.beat(false); this.watchTaps();
    setInterval(()=>{ if(document.visibilityState==='visible') this.beat(false); }, 2000);
    window.addEventListener('pagehide', ()=>this.beat(true));
    document.addEventListener('visibilitychange', ()=>this.beat(document.visibilityState!=='visible'));
    document.addEventListener('visibilitychange', ()=>{ last=performance.now(); });   // ẩn rồi hiện lại không tính là đơ
    window.addEventListener('pageshow', ()=>{ last=performance.now(); });
    setInterval(()=>{ const n=performance.now(), gap=n-last; last=n;
      if(document.visibilityState==='visible' && gap>this.GAP) this.add({kind:'stall', sec:+((gap-500)/1000).toFixed(1)}); }, 500); }
};
FreezeLog.start();
