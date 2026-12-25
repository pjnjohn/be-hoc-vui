'use strict';
/* =========================================================
   ✂️ STUDIO – QUAY TỪNG ĐOẠN (bản 276, SD9a – docs/superpowers/plans/2026-12-21-studio-cai-tien.md)
   Chip ✂️ bật chế độ Từng đoạn (lưu theo bé, Mini sd_seg). Mỗi lần bấm ⏺ quay một đoạn 2 giây; giữa các đoạn
   hiện mờ 35 % khung cuối của đoạn trước để bé đứng khớp dáng. Tối đa 8 đoạn, tổng ≤ số giây bé chọn.
   Bấm ✅ Xong (hoặc đủ đoạn) thì xem lại cả chuỗi – phát nối tiếp bằng StudioCards.chain, lưu như clip nhiều đoạn (parts).
   Không ghép file, không chạy nặng: bóng mờ là một canvas nhỏ vẽ lại (drawImage), không toDataURL.
   Tiền tố CSS: sdg-
   ========================================================= */
const StudioSegs = {
  SEG_MS:2000, MAX:8, parts:[], durs:[], voices:[], thumb:null, ghost:null, _st:'',
  on(){ return !!Mini.get('sd_seg', false); },
  toggle(S){ if(S.rec && S.rec.state!=='idle') return; const v=!this.on(); Mini.set('sd_seg', v); if(!v) this.reset(S); this.paint(S);
    say(v ? biSay('Quay từng đoạn', 'Clip by clip') : biSay('Quay một lần', 'One take')); S._chipK=''; },
  reset(S){ this.parts=[]; this.durs=[]; this.voices=[]; this.thumb=null; if(this.ghost) this.ghost.width=0; this.ghost=null; if(S) this.bar(S); },
  totalMs(){ return this.durs.reduce((a, b)=>a+b, 0)*1000; },
  segMs(S){ const cap=S.durMs ? S.durMs() : 15000; return Math.max(800, Math.min(this.SEG_MS, cap-this.totalMs())); },
  /* đếm ngược: đoạn đầu như thường, các đoạn sau đếm nhanh (bé đang giữ dáng) */
  cdMs(S){ return this.parts.length ? 900 : null; },
  paint(S){ const b=S._ctl && S._ctl.querySelector('.sdg-chip'); if(!b) return; const on=this.on(); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); },
  /* thanh đoạn: chấm từng đoạn đã quay + ✅ Xong + ↩️ bỏ đoạn cuối */
  bar(S){ if(!S.root) return; let b=S.root.querySelector('.sdg-bar'); if(!this.parts.length){ if(b) b.remove(); return; }
    if(!b){ b=el('div','sdg-bar'); S.root.appendChild(b); } b.innerHTML='';
    const dots=el('div','sdg-dots'); for(let i=0;i<this.MAX;i++) dots.appendChild(el('i', i<this.parts.length ? 'on' : ''));
    const undo=el('button','sdg-undo','↩️'), done=el('button','sdg-done','✅ <b>'+tr('Xong','Done')+'</b>'); undo.setAttribute('aria-label', tr('Bỏ đoạn cuối','Remove last part'));
    undo.onclick=()=>{ sfx.tap(); if(S.rec && S.rec.state!=='idle') return; this.parts.pop(); this.durs.pop(); this.voices.pop(); if(!this.parts.length) this.reset(S); else this.bar(S); };
    done.onclick=()=>{ sfx.tap(); if(S.rec && S.rec.state!=='idle') return; this.finish(S); };
    b.append(undo, dots, done); },
  /* đoạn vừa quay xong: còn chỗ thì cất và chờ đoạn sau; đủ thì xem lại cả chuỗi */
  onClip(S, clip, r){
    if(!this.on() || clip.kind!=='video') return false;
    this.parts.push(clip.blob); this.durs.push(clip.dur||0); this.voices.push(clip.voice || null); if(!this.thumb) this.thumb=clip.thumb;
    if(this.parts.length>=this.MAX || this.totalMs()>=(S.durMs ? S.durMs() : 15000)-500){ this.fill(clip); this.reset(S); return false; }
    S.rec={state:'idle', mime:r.mime}; S.ctlSync(); this.bar(S); S.note('Đứng khớp bóng mờ rồi quay đoạn tiếp nhé!','Line up with the shadow, then record the next part!'); return true; },
  fill(clip){ clip.parts=this.parts.slice(); clip.blob=clip.parts[0]; if(this.voices.length===this.parts.length && this.voices.every(Boolean)) clip.voices=this.voices.slice(); else { delete clip.voice; }
    clip.thumb=this.thumb; clip.dur=Math.round(this.durs.reduce((a, b)=>a+b, 0)*10)/10; },
  finish(S){ if(!this.parts.length) return; const clip={kind:'video', mime:(this.parts[0].type||'video/webm'), blob:null, dur:0, thumb:null}; this.fill(clip); this.reset(S);
    S.rec={state:'idle', mime:S.rec ? S.rec.mime : clip.mime}; S.review(clip); },
  /* bóng mờ: chụp khung cuối khi vừa dừng quay (canvas nhỏ), vẽ mờ 35 % lúc chờ đoạn sau – không vẽ khi đang quay (không vào clip) */
  draw(ctx, W, H, S){
    const r=S.rec, st=r ? r.state : '';
    if(this._st==='rec' && st!=='rec' && this.on()){ const c=S.state.canvas, g=this.ghost || (this.ghost=document.createElement('canvas')), k=Math.min(1, 480/Math.max(c.width, c.height));
      g.width=Math.round(c.width*k); g.height=Math.round(c.height*k); g.getContext('2d').drawImage(c, 0, 0, g.width, g.height); }
    this._st=st;
    if(this.on() && this.parts.length && this.ghost && st!=='rec' && st!=='saving' && st!=='review'){ ctx.save(); ctx.globalAlpha=0.35; ctx.drawImage(this.ghost, 0, 0, W, H); ctx.restore(); this.ghostN=(this.ghostN||0)+1; }
  },
  /* tốc độ xem lại cho mọi clip: 🐢 0,5× / 1× / 🐇 2× */
  speed(box, media){ if(!box || !media || media.tagName!=='VIDEO' || box.querySelector('.sdg-speed')) return; const row=el('div','sdg-speed');
    [[0.5,'🐢','Chậm','Slow'],[1,'1×','Thường','Normal'],[2,'🐇','Nhanh','Fast']].forEach(([v, t, vi, en])=>{ const b=el('button', v===1 ? 'on' : '', t); b.dataset.r=v; b.setAttribute('aria-label', tr(vi, en));
      b.onclick=()=>{ sfx.tap(); media.playbackRate=v; media.defaultPlaybackRate=v; row.querySelectorAll('button').forEach(x=>x.classList.toggle('on', x===b)); }; row.appendChild(b); });
    media.addEventListener('loadeddata', ()=>{ const on=row.querySelector('.on'); if(on) media.playbackRate=+on.dataset.r; });   // nhiều đoạn: giữ tốc độ khi sang đoạn sau
    const rr=box.querySelector('.sd-rrow'); box.insertBefore(row, rr || null); }
};
