'use strict';
/* =========================================================
   💃 STUDIO – CẢ NHÓM NHẢY CÙNG (bản 283, TN4 – docs/superpowers/plans/2026-12-21-tn-studio-thu-nhay.md)
   Bé chọn tối đa 3 bạn nhảy. chosen.buddy vẫn là bạn chính (chọn sau cùng, có thể là 3D); crew = tối đa 2 bạn vẽ 2D đứng cạnh,
   so le, nhảy lệch nhau nửa phách. Chọn con thứ 4 thì con chọn sớm nhất nhảy ra. Chạm lại một bạn đang đứng thì bạn đó về.
   Lúc 💃 nhảy cùng bạn: bé nhảy mạnh (energy) thì cả nhóm nhún cao hơn, bé đứng yên thì cả nhóm lắc nhẹ.
   Lưu theo bé: Mini 'sd_crew'.
   ========================================================= */
const StudioCrew = {
  MAX:2, L:null, _in:{}, _out:[],
  isChar(id){ return !!(id && typeof STUDIO_CHARS==='object' && STUDIO_CHARS[id]); },
  list(){ if(!this.L){ const a=Mini.get('sd_crew', []); this.L=Array.isArray(a) ? a.filter(id=>this.isChar(id)).slice(-this.MAX) : []; } return this.L; },
  save(){ Mini.set('sd_crew', this.list()); },
  reset(){ this.L=null; this._in={}; this._out=[]; },
  clear(){ this.list().length=0; this.save(); },
  all(S){ return this.list().concat(S.chosen.buddy ? [S.chosen.buddy] : []); },
  /* chạm một bạn trong khay – trả true nếu đã xử lý (không thì Studio.pick làm như cũ) */
  pick(S, it){ const id=it.id, L=this.list(), prim=S.chosen.buddy, now=performance.now();
    if(L.includes(id)){ L.splice(L.indexOf(id), 1); this.leave(S, id); this.save(); sfx.tap(); S.renderTray(); return true; }
    if(id===prim && L.length){ S.chosen.buddy=L.pop(); Mini.set('sd_pick', S.chosen); this.save(); S.buddySwap(id, null); sfx.tap(); S.renderTray(); return true; }
    if(prim && prim!==id && this.isChar(id) && this.isChar(prim)){
      L.push(prim); if(L.length>this.MAX){ const old=L.shift(); this.leave(S, old); }
      S.chosen.buddy=id; Mini.set('sd_pick', S.chosen); this.save(); S._enter={id, t0:now, landed:false}; S._pickAt=now;
      if(!S.rec || S.rec.state!=='rec') say(biSay(it.vi, it.en)); sfx.tap(); S.renderTray(); return true; }
    return false; },
  leave(S, id){ const k=this.list().length, r=S._lastBR; if(r) this._out.push({id, t0:performance.now(), r:this.slot(S, r, k)}); },
  /* chỗ đứng của bạn thứ i (0, 1) – cạnh bạn chính, về phía giữa khung, so le cao thấp */
  slot(S, r, i){ const dir=S.buddySide==='left' ? 1 : -1, k=0.82-0.06*i, w=r.w*k, h=r.h*k; return {x:r.x+r.w/2+dir*r.w*(0.62+0.58*i)-w/2, y:r.y+r.h-h-(i%2 ? r.h*0.07 : 0), w, h}; },
  /* lúc 💃 nhảy cùng bạn: cả nhóm (bạn chính + crew, chỉ bạn vẽ bằng mã) đứng cạnh người nhảy; bé nhảy mạnh thì nhún cao, đứng yên thì lắc nhẹ */
  hop(en, ph, hh){ return Math.abs(Math.sin(ph*Math.PI))*hh*(0.03+0.14*Math.max(0, Math.min(1, en))); },
  drawDance(ctx, S, W, H, x, y, h){ const ids=this.all(S).filter(id=>this.isChar(id)).slice(-3); if(!ids.length) return; const b=S.beat, D=typeof StudioDance==='object' ? StudioDance : null, en=D ? (D.energy || 0) : 0, still=D && D.phase==='song' && !D.moving;
    const calm=isCalm(), hh=h*0.6, now=performance.now(); this._danceN=(this._danceN||0)+1;
    ids.forEach((id, i)=>{ const cx=x+h*(0.5+0.4*i), t=S.time()*(calm ? 0.35 : 1)+b*0.5*i, ph=((t/b)%1+1)%1, up=calm ? 0 : this.hop(en, ph, hh);
      ctx.save(); ctx.translate(cx, y+h*0.38-(i%2 ? hh*0.05 : 0)-up); if(still) ctx.rotate(Math.sin(now/600+i)*0.05); STUDIO_CHARS[id].draw(ctx, hh, t, b*(calm ? 2 : 1)); ctx.restore(); }); },
  /* vẽ trước bạn chính (đứng sau) */
  draw(ctx, S, r){ const L=this.list(); if(!L.length && !this._out.length) return; const d=S.dpr(), b=S.beat, calm=isCalm();
    const D=typeof StudioDance==='object' && StudioDance.live ? StudioDance : null, en=D ? (D.energy || 0) : 0.35, still=D && D.phase==='song' && !D.moving;
    const now=performance.now();
    L.forEach((id, i)=>{ const s=this.slot(S, r, i), t=S.time()*(calm ? 0.35 : 1)+b*0.5*(i+1), ph=((t/b)%1+1)%1, hop=calm ? 0 : Math.abs(Math.sin(ph*Math.PI))*s.h*0.06*en;
      const t0=this._in[id] || (this._in[id]=now), a=Math.min(1, (now-t0)/400), pop=a<1 ? 0.6+0.4*(1-(1-a)*(1-a)) : 1;
      ctx.save(); ctx.globalAlpha=Math.min(1, a*1.5); ctx.translate((s.x+s.w/2)*d, (s.y+s.h-hop)*d); if(still) ctx.rotate(Math.sin(now/600+i)*0.05); ctx.scale(pop, pop);
      STUDIO_CHARS[id].draw(ctx, s.h*d*0.97, t, b*(calm ? 2 : 1)); ctx.restore(); });
    Object.keys(this._in).forEach(id=>{ if(!L.includes(id)) delete this._in[id]; });
    // bạn về: nhảy ra cạnh khung trong một phách
    this._out=this._out.filter(o=>{ const p=Math.min(1, (now-o.t0)/(b*1000)); if(p>=1 || !this.isChar(o.id)) return false; const Wc=S.state.canvas.width/d, off=S.buddySide==='left' ? -(o.r.x+o.r.w+10) : (Wc-o.r.x+10);
      ctx.save(); ctx.translate((o.r.x+o.r.w/2+off*p*p)*d, (o.r.y+o.r.h-Math.sin(Math.PI*p)*o.r.h*0.3)*d); STUDIO_CHARS[o.id].draw(ctx, o.r.h*d*0.97, S.time(), b); ctx.restore(); return true; }); }
};
