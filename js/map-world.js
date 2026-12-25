'use strict';
/* =========================================================
   🌍 THẾ GIỚI CỦA BÉ trên bản đồ màn chính (bản 171, spec docs/superpowers/specs/2026-12-17-the-gioi-cua-be-design.md)
   - Hàng "Bé thích" trên bản đồ: tối đa 5 thẻ một chạm là chơi (🎬 Studio nếu bố mẹ bật, 🎨 Phòng vẽ, 🧩 Ghép hình, ❤️ trò hay mở, 🆕 trò mới)
   - Avatar của bé đứng trên bản đồ, chạm nơi nào thì đi tới đó rồi mới mở
   - Dải thế giới: nhà bé đã xây (Ngôi làng), cá và đồ trang trí (Bể cá), tranh mới nhất bé vẽ – chạm là mở trò đó
   Tiền tố CSS: mw-
   ========================================================= */
const MapWorld = {
  KH:110,   // cao avatar (đơn vị cảnh)
  calm(){ return isCalm(); },

  /* ---------- hàng "Bé thích" ---------- */
  picks(){
    const avail=availGames(), list=[], has=id=>list.some(x=>x.id===id), add=(id, kind)=>{ if(id && GAMES[id] && avail.includes(id) && !has(id)) list.push({id, kind}); };
    if(settings.enabled.studio) add('studio', 'fav');
    add('color', 'fav'); add('puzzle', 'fav');
    const op=typeof doorOpens==='function' ? doorOpens(14) : {};
    add(Object.keys(op).filter(id=>avail.includes(id) && !has(id) && id!=='bedtime').sort((a,b)=>op[b]-op[a])[0], 'love');
    const lp=homeLastPlayed();
    const fit=typeof fitGames==='function' ? fitGames() : avail;   // KL1: ô 🆕 chỉ gợi ý trò hợp lớp
    add(fit.find(id=>!has(id) && NewTag.is(id)) || fit.find(id=>!has(id) && !lp[id] && !op[id] && id!=='bedtime'), 'new');
    return list.slice(0, 5);
  },
  today(){
    const P=this.picks(); if(!P.length) return null;
    const row=el('div','mw-today');
    P.forEach(({id, kind})=>{ const G=GAMES[id], b=el('button','mw-card', `<span class="mwic">${G.ic}</span><span class="mwn">${tr(G.vi, G.en)}</span>`);
      b.dataset.id=id; b.setAttribute('aria-label', tr(G.vi, G.en)); b.style.setProperty('--hc', deepBg(G.bg));
      if(kind==='love') b.appendChild(el('span','mwb','❤️')); else if(kind==='new') b.appendChild(el('span','mwb','🆕'));
      b.onclick=()=>{ sfx.boing(); currentDoor=null; openGame(id); }; row.appendChild(b); });
    return row;
  },

  /* ---------- avatar của bé ---------- */
  spot(P){ const h=P.w/P.ar, W=this._lay ? this._lay.W : 1600; return {x:Math.min(W-this.KH, P.x+P.w-this.KH*0.7), y:Math.max(0, P.y+h-this.KH*1.5)}; },   // góc phải, trên nhãn tên (không che chữ)
  kid(scene, Lay){
    const k=kidCur(), av=(k && k.av) || '🧒', at=store.get('mapAt', 'corner');
    const P=Lay.places.find(p=>p.id===at && p.id!=='world') || Lay.places.find(p=>p.id==='corner') || Lay.places[0]; if(!P) return;
    this._lay=Lay; const d=el('div','mw-kid', `<span>${av}</span>`); this._kid=d; this._at=P.id; this.place(P);
    scene.appendChild(d);
  },
  place(P){ const d=this._kid; if(!d) return; const p=this.spot(P); d.style.setProperty('--kx', p.x.toFixed(1)); d.style.setProperty('--ky', p.y.toFixed(1)); },
  /* chạm một nơi: avatar đi tới đó rồi mới làm việc (máy giảm chuyển động hoặc đã đứng đó thì làm ngay) */
  go(id, fn){
    if(this._busy) return; const d=this._kid, P=this._lay && this._lay.places.find(p=>p.id===id);
    store.set('mapAt', id);
    if(!d || !P || this._at===id || this.calm()){ fn(); return; }
    this._busy=true; this._at=id; d.classList.add('walk'); this.place(P);
    setTimeout(()=>{ this._busy=false; if(d.isConnected) d.classList.remove('walk'); fn(); }, 450);
  },

  /* ---------- dải thế giới ---------- */
  village(){ const out=[]; if(typeof VL_TOWNS==='undefined') return out;
    VL_TOWNS.forEach(t=>{ let b=Mini.get('vl_'+t.id, null); if(!(Array.isArray(b) && b.length)){ const o=Mini.towns(t.id); b=o.length ? o[o.length-1].b : b; }   // làng mới chưa có nhà nào: vẫn thấy làng cũ trên kệ
      if(Array.isArray(b)) b.forEach(x=>{ const it=t.b[x.i]; if(it) out.push(it[0]); }); });
    return out.slice(-8); },
  pond(){ const fish=[], decor=[]; if(typeof AQ_TANKS==='undefined') return {fish, decor};
    AQ_TANKS.forEach(t=>{ const d=Mini.get('aq_'+t.id, []); if(Array.isArray(d) && d.length){ fish.push(t.fish[0][0], t.fish[1][0]); d.forEach(x=>x && x.e && decor.push(x.e)); } });
    return {fish:[...new Set(fish)].slice(0, 3), decor:decor.slice(-5)}; },
  band(spot){
    const avail=availGames(), row=el('div','mw-band'), V=this.village(), A=this.pond(), say1=(vi, en)=>say(tr(vi, en));
    if(avail.includes('village')){
      const b=el('button','mw-vil'+(V.length?'':' empty'), V.length ? V.map((e,i)=>`<span style="animation-delay:${(-i*0.37).toFixed(2)}s">${e}</span>`).join('') : `<span>🌱</span><i>${tr('Xây làng','Build a village')}</i>`);
      b.dataset.id='village'; b.setAttribute('aria-label', tr(GAMES.village.vi, GAMES.village.en));
      b.onclick=()=>{ sfx.boing(); if(!V.length) say1('Mình cùng xây làng nhé!','Let\'s build a village!'); currentDoor=null; openGame('village'); }; row.appendChild(b); }
    if(avail.includes('aquarium')){
      const has=A.fish.length>0, b=el('button','mw-pond'+(has?'':' empty'));
      b.innerHTML=has ? A.fish.map((e,i)=>`<span class="mwf" style="top:${18+i*22}%;animation-delay:${(-i*2.3).toFixed(1)}s">${e}</span>`).join('')+`<span class="mwd">${A.decor.join('')}</span>` : `<span>💧</span><i>${tr('Nuôi cá','Keep fish')}</i>`;
      b.dataset.id='aquarium'; b.setAttribute('aria-label', tr(GAMES.aquarium.vi, GAMES.aquarium.en));
      b.onclick=()=>{ sfx.boing(); if(!has) say1('Mình nuôi cá nhé!','Let\'s keep some fish!'); currentDoor=null; openGame('aquarium'); }; row.appendChild(b); }
    if(avail.includes('color')){   // tranh mới nhất bé vẽ, đóng khung (đọc IndexedDB ngầm, không chặn)
      const f=el('button','mw-art'); f.dataset.id='color'; f.setAttribute('aria-label', tr(GAMES.color.vi, GAMES.color.en)); f.hidden=true;
      f.onclick=()=>{ sfx.boing(); currentDoor=null; openGame('color'); }; row.appendChild(f);
      if(typeof Art==='object' && Art.list) (Art.recent ? Art.recent(3) : Art.list()).then(L=>{ const r=L && L.find(x=>x.thumb); if(!r || !f.isConnected) return;
        if(this._url) URL.revokeObjectURL(this._url); this._url=URL.createObjectURL(r.thumb);
        const im=el('img'); im.alt=''; im.src=this._url; f.appendChild(im); f.hidden=false; }).catch(()=>{});
    }
    if(!row.children.length) return false;
    spot.appendChild(row); return true;
  }
};
