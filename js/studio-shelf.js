'use strict';
/* =========================================================
   🎞️ STUDIO – KỆ "NHÀ MÌNH" (bản 275, TK3 – docs/superpowers/plans/2026-12-21-tk-studio-kieu-tiktok.md)
   Clip dọc kín màn, vuốt lên/xuống (hoặc ▲▼) để xem clip khác. Chỉ clip trong máy của bé.
   KHÔNG tự phát tiếp: hết clip thì dừng ở khung cuối. Xem tới clip thứ 5 trong một lần mở thì hiện thẻ nhẹ
   "Mình quay clip mới nhé?" (nằm trong kệ, không chặn màn). ❤️ thả tim: tim bay lên, không đếm, không hiện số;
   clip có ❤️ không bị dọn khi chạm trần (studioEvict). Xem vui: 🐢 chậm, 🐇 nhanh, ⏪ đảo ngược, 🔁 lặp 1 giây.
   Lưới cũ (gửi cho người thân, xoá qua khoá bố mẹ) mở bằng nút ▦.
   Tiền tố CSS: sds-
   ========================================================= */
const StudioShelf = {
  NUDGE_AT:5,
  open(S){
    if(!S.root || (S.rec && S.rec.state!=='idle')) return; S.enter('lib');
    const ov=el('div','sd-libv sds-shelf'), stage=el('div','sds-stage'), head=el('div','sds-head'), close=el('button','sd-close','✖'), all=el('button','sds-all','▦');
    close.setAttribute('aria-label', tr('Đóng','Close')); all.setAttribute('aria-label', tr('Tất cả clip','All clips'));
    const side=el('div','sds-side'), heart=el('button','sds-heart','♡'), up=el('button','sds-up','▲'), down=el('button','sds-down','▼');
    heart.setAttribute('aria-label', tr('Thả tim','Love it')); up.setAttribute('aria-label', tr('Clip trước','Previous')); down.setAttribute('aria-label', tr('Clip sau','Next'));
    const tools=el('div','sds-tools'), mk=(c, t, vi, en)=>{ const b=el('button','sds-tool '+c, t); b.setAttribute('aria-label', tr(vi, en)); tools.appendChild(b); return b; };
    const slow=mk('sds-slow','🐢','Chậm','Slow'), fast=mk('sds-fast','🐇','Nhanh','Fast'), rev=mk('sds-rev','⏪','Đảo ngược','Reverse'), loop=mk('sds-loop','🔁','Lặp vui','Fun loop');
    head.append(all, close); side.append(up, heart, down); ov.append(stage, head, side, tools); S.root.appendChild(ov);
    const st={S, ov, stage, heart, L:[], i:-1, seen:new Set(), nudged:false, url:null, v:null, raf:0, fx:'', alive:true};
    this.st=st;
    const end=()=>{ if(!st.alive) return; st.alive=false; this.drop(st); ov.remove(); if(S._lvEnd===end) S._lvEnd=null; S.duckLoop(false); if(this.st===st) this.st=null; };
    S._lvEnd=end; S.duckLoop(true);
    close.onclick=()=>{ sfx.tap(); end(); };
    all.onclick=()=>{ sfx.tap(); end(); S.libOpen(); };
    up.onclick=()=>{ sfx.tap(); this.go(st, -1); }; down.onclick=()=>{ sfx.tap(); this.go(st, 1); };
    heart.onclick=()=>{ sfx.tap(); this.love(st); };
    slow.onclick=()=>{ sfx.tap(); this.fx(st, st.fx==='slow' ? '' : 'slow'); }; fast.onclick=()=>{ sfx.tap(); this.fx(st, st.fx==='fast' ? '' : 'fast'); };
    rev.onclick=()=>{ sfx.tap(); this.fx(st, st.fx==='rev' ? '' : 'rev'); }; loop.onclick=()=>{ sfx.tap(); this.fx(st, st.fx==='loop' ? '' : 'loop'); };
    // vuốt lên = clip sau, vuốt xuống = clip trước
    let y0=null; stage.addEventListener('pointerdown', e=>{ y0=e.clientY; });
    stage.addEventListener('pointerup', e=>{ if(y0==null) return; const dy=e.clientY-y0; y0=null; if(Math.abs(dy)>50) this.go(st, dy<0 ? 1 : -1); else if(st.v){ st.v.paused ? st.v.play().catch(()=>{}) : st.v.pause(); } });
    stage.addEventListener('pointercancel', ()=>{ y0=null; });
    StudioLib.list(KID).then(L=>{ if(!st.alive) return; st.L=L.filter(r=>r.kind==='video' || r.kind==='talk');   /* bản 278: cả đồ vật biết nói */
      if(!st.L.length){ stage.appendChild(el('div','sd-empty', tr('Chưa có clip nào. Bấm nút đỏ để quay nhé!','No clips yet. Press the red button to record!'))); return; }
      this.show(st, 0); }).catch(()=>{ stage.appendChild(el('div','sd-empty', tr('Máy này chưa lưu được clip.','This device cannot store clips.'))); });
  },
  go(st, d){ const k=st.i+d; if(k<0 || k>=st.L.length) return; this.show(st, k); },
  drop(st){ cancelAnimationFrame(st.raf); st.raf=0; if(st.unTalk){ st.unTalk(); st.unTalk=null; } if(st.v){ st.v.onended=null; st.v.pause(); st.v.removeAttribute('src'); try{ st.v.load(); }catch(e){} st.v=null; }
    if(st.url){ const u=st.url; st.url=null; setTimeout(()=>URL.revokeObjectURL(u), 300); } },
  show(st, k){
    if(!st.alive) return; this.drop(st); st.i=k; st.fx=''; this.paintFx(st); const r=st.L[k]; st.ov.dataset.at=k; st.stage.querySelectorAll('video,.sds-nudge').forEach(x=>x.remove());
    st.heart.textContent=r.heart ? '❤️' : '♡'; st.heart.classList.toggle('on', !!r.heart);
    st.seen.add(r.id); if(!st.nudged && st.seen.size>=this.NUDGE_AT) this.nudge(st);
    StudioLib.get(r.id).then(full=>{ if(!st.alive || st.i!==k || !full || !full.blob) return;
      if(full.kind==='talk'){ if(typeof StudioTalk==='object') st.unTalk=StudioTalk.player(st.stage, full); return; }   /* bản 278: tranh nói, miệng theo tiếng */
      const v=el('video','sds-v'); v.playsInline=true; v.setAttribute('playsinline',''); st.url=URL.createObjectURL(full.blob); v.src=st.url; st.v=v;
      v.onended=()=>{ /* không tự sang clip khác: dừng ở khung cuối */ };
      st.stage.insertBefore(v, st.stage.firstChild); v.play().catch(()=>{}); }).catch(()=>{});
  },
  nudge(st){ st.nudged=true; const n=el('div','sds-nudge'), t=el('b','', tr('Mình quay clip mới nhé?','Shall we make a new clip?')), go=el('button','sds-new','🎬 '+tr('Quay','Record')), more=el('button','sds-more', tr('Xem tiếp','Keep watching'));
    go.onclick=e=>{ e.stopPropagation(); sfx.tap(); if(st.S._lvEnd) st.S._lvEnd(); }; more.onclick=e=>{ e.stopPropagation(); sfx.tap(); n.remove(); };
    n.addEventListener('pointerdown', e=>e.stopPropagation()); n.addEventListener('pointerup', e=>e.stopPropagation());
    n.append(t, go, more); st.stage.appendChild(n); say(biSay('Mình quay clip mới nhé?', 'Shall we make a new clip?')); },
  love(st){ const r=st.L[st.i]; if(!r) return;
    for(let j=0;j<6;j++){ const h=el('span','sds-fly','❤️'); h.style.setProperty('--dx', ((j-2.5)*14)+'px'); h.style.animationDelay=(j*70)+'ms'; st.ov.appendChild(h); setTimeout(()=>h.remove(), 1500); }
    if(r.heart) return; r.heart=true; st.heart.textContent='❤️'; st.heart.classList.add('on'); StudioLib.patch(r.id, {heart:true}).catch(()=>{}); },
  paintFx(st){ st.ov.querySelectorAll('.sds-tool').forEach(b=>b.classList.toggle('on', b.classList.contains('sds-'+st.fx))); },
  /* xem vui: tốc độ, đảo ngược (lùi từng khung bằng currentTime), lặp 1 giây – chỉ khi phát, không ghi lại tệp */
  fx(st, f){ const v=st.v; st.fx=f; this.paintFx(st); cancelAnimationFrame(st.raf); st.raf=0; if(!v) return;
    v.playbackRate=f==='slow' ? 0.5 : f==='fast' ? 1.5 : 1;
    if(f==='rev'){ v.pause(); let last=performance.now(); if(v.ended || v.currentTime<0.05) v.currentTime=Math.max(0, (v.duration||1)-0.05);
      const step=now=>{ if(!st.alive || st.fx!=='rev' || st.v!==v) return; const t=Math.max(0, v.currentTime-(now-last)/1000); last=now; v.currentTime=t; if(t<=0){ st.fx=''; this.paintFx(st); return; } st.raf=requestAnimationFrame(step); };
      st.raf=requestAnimationFrame(step); return; }
    if(f==='loop'){ const a=Math.max(0, Math.min(v.currentTime, (isFinite(v.duration) ? v.duration : 1)-1)); st.loopA=a; v.play().catch(()=>{});
      const chk=()=>{ if(!st.alive || st.fx!=='loop' || st.v!==v) return; if(v.ended || v.currentTime>=a+1){ v.currentTime=a; v.play().catch(()=>{}); } st.raf=requestAnimationFrame(chk); }; st.raf=requestAnimationFrame(chk); return; }
    if(v.paused) v.play().catch(()=>{}); }
};
