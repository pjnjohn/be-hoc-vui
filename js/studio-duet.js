'use strict';
/* =========================================================
   👯 STUDIO – SONG CA (bản 282, TK5 – docs/superpowers/plans/2026-12-21-tk-studio-kieu-tiktok.md)
   Bố mẹ bật trong trang bố mẹ (settings.studioDuet, mặc định tắt, lưu theo bé). Lối vào: thẻ 👯 trong bảng 🎯 Thử thách.
   Bé chọn một clip CỦA MÌNH trên kệ (chỉ clip trong máy, StudioLib). Nửa trái khung phát clip đó, nửa phải là camera.
   Tiếng clip cũ ra loa và vào clip mới; nhạc nền Studio im (chỉ một nguồn nhạc). Bấm ⏺ thì clip cũ phát lại từ đầu cho khớp.
   Tiền tố CSS: sdu- (sdd- đã là của 💃 nhảy)
   ========================================================= */
const StudioDuet = {
  cur:null,
  on(){ return typeof settings==='object' && settings.studioDuet===true; },
  /* bảng chọn clip */
  open(S){ if(!S.root || (S.rec && S.rec.state!=='idle')) return; S.root.querySelectorAll('.sdc-pick').forEach(x=>x.remove());
    const ov=el('div','sd-libv sdu-pick'), head=el('div','sd-lhead', '<b>👯 '+tr('Song ca với clip của bé','Duet with your clip')+'</b>'), close=el('button','sd-close','✖'), grid=el('div','sd-lgrid sdu-grid');
    close.setAttribute('aria-label', tr('Đóng','Close')); head.appendChild(close); ov.append(head, grid); S.root.appendChild(ov);
    let alive=true; const urls=[], end=()=>{ if(!alive) return; alive=false; urls.forEach(u=>URL.revokeObjectURL(u)); ov.remove(); if(S._lvEnd===end) S._lvEnd=null; };
    S._lvEnd=end; close.onclick=()=>{ sfx.tap(); end(); };
    StudioLib.list(KID).then(L=>{ if(!alive) return; const V=L.filter(r=>r.kind==='video'); this._listed=V.map(r=>r.id);
      if(!V.length){ grid.appendChild(el('p','sdu-empty', tr('Bé chưa có clip nào. Quay một clip rồi mình song ca nhé!','No clips yet. Record one, then sing along!'))); return; }
      V.forEach(r=>{ const b=el('button','sd-lcard sdu-card'); b.dataset.id=r.id; b.setAttribute('aria-label', tr('Song ca với clip này','Duet with this clip'));
        if(r.thumb){ const u=URL.createObjectURL(r.thumb); urls.push(u); const im=el('img'); im.src=u; im.alt=''; b.appendChild(im); } else b.textContent='🎬';
        b.onclick=()=>{ sfx.tap(); end(); this.start(S, r.id); }; grid.appendChild(b); }); }).catch(()=>{}); },
  /* bắt đầu song ca */
  start(S, id){ if(!this.on()) return Promise.resolve(false); this.stop(S);
    return StudioLib.get(id).then(r=>{ if(!r || !r.blob || r.kind!=='video' || r.kid!==KID || !S.root) return false;
      const v=el('video'), url=URL.createObjectURL(r.parts && r.parts.length ? r.parts[0] : r.blob); v.playsInline=true; v.setAttribute('playsinline', ''); v.loop=true; v.src=url;
      const cur=this.cur={id, v, url, src:null, g:null};
      const A=S.audioOn && S.audioOn(); if(A){ try{ cur.src=A.ctx.createMediaElementSource(v); cur.g=A.ctx.createGain(); cur.g.gain.value=1; cur.src.connect(cur.g); cur.g.connect(A.ctx.destination); if(A.dest) cur.g.connect(A.dest); if(A.ctx.state!=='running') A.ctx.resume().catch(()=>{}); }catch(e){ cur.src=null; } }
      S.duckLoop(true); v.play().catch(()=>{});
      const chip=cur.chip=el('button','sdu-chip', '👯 <b>'+tr('Song ca','Duet')+'</b> <i>✖</i>'); chip.setAttribute('aria-label', tr('Thôi song ca','Stop duet')); chip.onclick=()=>{ sfx.tap(); this.stop(S); }; S.root.appendChild(chip);
      say(tr('Bé đứng bên phải khung nhé, mình cùng làm với clip cũ!','Stand on the right side and play along with your old clip!')); return true; }); },
  stop(S){ const c=this.cur; if(!c) return; this.cur=null; try{ c.v.pause(); }catch(e){} try{ c.src && c.src.disconnect(); c.g && c.g.disconnect(); }catch(e){} c.v.removeAttribute('src'); try{ c.v.load(); }catch(e){} URL.revokeObjectURL(c.url); if(c.chip) c.chip.remove(); if(S && S.duckLoop) S.duckLoop(false); },
  /* vẽ clip cũ vào nửa trái (đè lên camera đã vẽ) – mặt bé ở nửa phải nên đồ đeo vẫn đúng chỗ */
  draw(ctx, W, H){ const c=this.cur; if(!c) return; const v=c.v, hw=W/2; ctx.save(); ctx.fillStyle='#1d1830'; ctx.fillRect(0, 0, hw, H);
    if(v.readyState>=2 && v.videoWidth){ const s=Math.max(hw/v.videoWidth, H/v.videoHeight), w=v.videoWidth*s, h=v.videoHeight*s; ctx.beginPath(); ctx.rect(0, 0, hw, H); ctx.clip(); ctx.drawImage(v, (hw-w)/2, (H-h)/2, w, h); }
    ctx.restore(); ctx.fillStyle='#ffffff'; ctx.fillRect(hw-Math.max(2, W/400), 0, Math.max(4, W/200), H); },
  onRec(S, r){ const c=this.cur; if(!c) return; r.duet=c.id; try{ c.v.currentTime=0; c.v.play().catch(()=>{}); }catch(e){} }
};
