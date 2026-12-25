'use strict';
/* =========================================================
   HN3 (bản 328): ✨ Chữ sáng theo từ · 🧭 Bây giờ → Tiếp theo · 👆 Chọn hình thay nói
   - wordTimer: sáng từng từ theo giọng. Giọng AI báo độ dài thật của từng câu (speakRaw.onclip) nên chia đúng theo câu đó;
     giọng máy báo vị trí (speakRaw.onword) thì bám theo; không có gì thì ước theo độ dài từ.
   - Glow: ở các trò, câu hỏi hay bong bóng lời trùng với câu đang đọc thì sáng theo từ (bật cùng 🔎 Chữ dễ đọc). Truyện luôn có sẵn.
   - NowNext: dải 2–3 hình dưới thanh trên, cho bé biết đang làm gì và sắp tới là gì. Không khoá, không đếm giờ.
   - PickSay: chỗ mời bé nói thì có thêm hình hay câu để chạm; chạm xong đi tiếp như đã nói. Không chấm.
   Hai tuỳ chọn nowNext, pickNotSpeak: trang bố mẹ, mặc định tắt, lưu theo bé. Lời CHỜ DUYỆT.
   ========================================================= */
function wordTimer(ws, rate){
  let i=-1, tm=0, synced=false, base=0, off=false;
  const set=k=>{ i=k; ws.forEach((w,j)=>w.classList.toggle('now', j===k)); };
  const cost=w=>((w.textContent.length+1)*78 + (/[.,!?:;]$/.test(w.textContent)?200:0))/(rate||1);
  const step=()=>{ if(off || synced || i+1>=ws.length) return; set(i+1); tm=setTimeout(step, cost(ws[i])); };
  tm=setTimeout(step, 150);
  const onword=(e,txt)=>{ if(off || (e.name && e.name!=='word')) return; synced=true; clearTimeout(tm); const k=txt.slice(0, e.charIndex).split(/\s+/).filter(Boolean).length; if(k<ws.length) set(k); };
  const onclip=(sec, text)=>{ if(off || !text) return; const n=text.split(/\s+/).filter(Boolean).length, L=ws.slice(base, base+n); if(!L.length) return; synced=true; clearTimeout(tm);
    const all=L.reduce((a,w)=>a+cost(w), 0), k=sec*1000/all, b=base, t0=performance.now(); base+=n; let s=0; const at=L.map(w=>{ const x=s; s+=cost(w)*k; return x; });
    const go=()=>{ if(off) return; const t=performance.now()-t0+5; let j=0; while(j+1<L.length && at[j+1]<=t) j++; set(b+j); if(j+1<L.length) tm=setTimeout(go, at[j+1]-t+5); }; go(); };   // theo đồng hồ thật: máy bận cũng không trễ dồn
  speakRaw.onword=onword; speakRaw.onclip=onclip;
  return ()=>{ off=true; clearTimeout(tm); if(speakRaw.onword===onword) speakRaw.onword=null; if(speakRaw.onclip===onclip) speakRaw.onclip=null; ws.forEach(w=>w.classList.remove('now')); };
}
const Glow = {
  stop:null, node:null, SEL:'#stage .mq, #stage .ask, #stage .ewbub, #stage [class*="-bubble"], #mascot .bubble.on',
  words:t=>String(t).toLowerCase().replace(/[^\p{L}\p{N}\s]/gu,' ').split(/\s+/).filter(Boolean),
  end(){ if(this.stop){ this.stop(); this.stop=null; } const n=this.node; this.node=null; if(n && n.isConnected && n.querySelector('.gw')) n.textContent=n.textContent; },
  start(text){ this.end(); if(typeof EasyText==='undefined' || !EasyText.pct()) return; const W=this.words(text).join(' '); if(!W) return;
    const n=[...document.querySelectorAll(this.SEL)].find(x=>!x.children.length && x.offsetWidth && this.words(x.textContent).length>1 && this.words(x.textContent).join(' ')===W); if(!n) return;
    const t=n.textContent; n.textContent=''; t.split(/(\s+)/).forEach(p=>{ if(!p) return; n.appendChild(/^\s+$/.test(p) ? document.createTextNode(p) : Object.assign(el('span','gw'), {textContent:p})); });
    this.node=n; this.stop=wordTimer([...n.querySelectorAll('.gw')].filter(x=>/[\p{L}\p{N}]/u.test(x.textContent)), typeof settings==='object' && settings.rate); }
};
const NowNext = {
  last:null, _on:null, tm:0,
  on(){ if(this._on===null) this._on=!!store.get('nowNext', false); return this._on; },
  set(v){ store.set('nowNext', !!v); this._on=!!v; this.draw(); },
  /* trò kế: trò đứng sau trong cùng cửa, hết thì quay về đầu */
  after(id){ const D=homeLayout().find(d=>d.ids.includes(id)), L=D ? doorGames(D.id) : []; if(L.length<2) return null; return L[(L.indexOf(id)+1)%L.length]; },
  strip(host){ let s=host.querySelector('.nnstrip'); if(!s){ s=el('div','nnstrip'); host.insertBefore(s, host.querySelector('.bar').nextSibling); } s.innerHTML=''; return s; },
  item(ic, t, head, go){ const b=el(go ? 'button' : 'div', 'nn', `<small>${head}</small><span>${ic}</span><b>${t}</b>`); if(go) b.onclick=()=>{ sfx.tap(); go(); }; return b; },
  draw(){ const G=document.getElementById('game'), H=document.getElementById('home'); document.querySelectorAll('.nnstrip').forEach(n=>n.remove()); if(!this.on()){ window.dispatchEvent(new Event('resize')); return; }
    const now=tr('Bây giờ','Now'), nx=tr('Tiếp theo','Next'), then=tr('Rồi','Then'), rest=h=>this.item('🌿', tr('Nghỉ một chút','A little rest'), h), g=(id,h,go)=>this.item(GAMES[id].ic, tr(GAMES[id].vi, GAMES[id].en), h, go);
    const cur=typeof currentGame!=='undefined' && currentGame, arrow=()=>el('i','nna','➡️'); let L;
    if(cur && GAMES[cur]){ const n=this.after(cur); this.last=cur; L=[g(cur, now), rest(nx)]; if(n) L.push(g(n, then)); }
    else { const n=this.last && GAMES[this.last] && this.after(this.last); L=n ? [rest(now), g(n, nx, ()=>openGame(n))] : [this.item('👆', tr('Con chọn trò','Pick a game'), now), rest(nx)]; }
    const s=this.strip(cur ? G : H); L.forEach((x,i)=>{ if(i) s.appendChild(arrow()); s.appendChild(x); }); window.dispatchEvent(new Event('resize')); },
  /* sắp chuyển: hình "Tiếp theo" sáng 3 giây */
  glow(){ if(!this.on()) return; const n=document.querySelectorAll((typeof currentGame!=='undefined' && currentGame ? '#game' : '#home')+' .nnstrip .nn')[1]; if(!n) return; n.classList.add('lit'); clearTimeout(this.tm); this.tm=setTimeout(()=>n.classList.remove('lit'), 3000); }
};
const PickSay = {
  WAIT:15000, _on:null,
  on(){ if(this._on===null) this._on=!!store.get('pickNotSpeak', false); return this._on; },
  set(v){ store.set('pickNotSpeak', !!v); this._on=!!v; },
  /* opts: [{ic, t, say}] – chạm cái nào cũng được: máy đọc hộ câu đó rồi gọi done(). keep = giữ lại để chạm tiếp câu khác. Trả về phần tử (để trò tự gỡ) */
  row(host, opts, done, keep){ const r=el('div','pksay'); r.appendChild(el('b','pkh', '👆 '+tr('Con chạm để nói','Tap to say it')));
    opts.forEach(o=>{ const b=el('button','pkb', `${o.ic ? `<span>${o.ic}</span>` : ''}<b>${o.t}</b>`); b.onclick=()=>{ if(r.dataset.done) return; if(!keep) r.dataset.done='1'; sfx.tap(); b.classList.add('on'); Promise.resolve(o.say && o.say()).then(()=>done && done(o)); }; r.appendChild(b); });
    host.appendChild(r); return r; }
};
window.addEventListener('DOMContentLoaded', ()=>{ for(const n of ['openGame','goHome']){ const f=window[n]; if(typeof f==='function') window[n]=function(...a){ Glow.end(); const r=f.apply(this, a); NowNext.draw(); if(n==='goHome' && NowNext.last) NowNext.glow(); return r; }; } NowNext.draw(); });
