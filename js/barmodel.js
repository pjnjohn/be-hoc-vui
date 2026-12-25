'use strict';
/* =========================================================
   📊 SƠ ĐỒ ĐOẠN THẲNG (bản 256, LV1) – toán có lời văn lớp 1–5, theo kế hoạch docs/superpowers/plans/2026-12-21-lv-loi-van.md.
   BarModel.render(host, spec) vẽ bằng DOM (không canvas), chữ ≥ 16 px, tiền tố CSS bmd-.
   Ba mẫu:
   - part:    {type:'part', parts:[{v, unknown}], total:{v, unknown}}               một thanh chia đoạn, ngoặc tổng ở trên
   - compare: {type:'compare', rows:[{v, name, units, unknown}×2], diff:{v, unknown}, total:{v}}   hai thanh chồng nhau, đoạn chênh có ngoặc
   - groups:  {type:'groups', n, each:{v, unknown}, total:{v, unknown}}            n đoạn bằng nhau, ngoặc tổng
   Độ dài đoạn tỉ lệ với số, có độ dài tối thiểu để chữ không đè nhau.
   Mức 1: đoạn chưa biết để trống; bé chạm vào đó thì hiện dấu ?, rồi mới chọn đáp án như cũ.
   Chạm nhầm đoạn đề đã cho: đoạn lắc nhẹ, bạn đồng hành nhắc. Không sfx.bad, không trừ gì.
   Không dạy mẹo từ khoá.
   ========================================================= */
const BarModel = {
  /* kiểm một spec: tổng các đoạn khớp số trong đề (dùng trong test) */
  check(s){
    if(!s || !s.type) return false;
    if(s.type==='part') return Array.isArray(s.parts) && s.parts.length>=2 && s.total && s.parts.reduce((a,p)=>a+p.v,0)===s.total.v && this.unknowns(s)===1;
    if(s.type==='groups') return s.n>=2 && s.each && s.total && s.each.v*s.n===s.total.v && this.unknowns(s)===1;
    if(s.type==='compare'){ const [A,B]=s.rows||[]; if(!A || !B) return false;
      if(s.diff && Math.abs(A.v-B.v)!==s.diff.v) return false;
      if(s.total && A.v+B.v!==s.total.v) return false;
      if((A.units || B.units) && A.v/(A.units||1)!==B.v/(B.units||1)) return false;
      return !!(s.diff || s.total) && this.unknowns(s)===1; }
    return false;
  },
  unknowns(s){ const all=[...(s.parts||[]), ...(s.rows||[]), s.total, s.diff, s.each].filter(Boolean); return all.filter(p=>p.unknown).length; },
  /* vẽ; trả về {root, set()} – set() là đặt dấu ? (dùng cho test / tự chơi) */
  render(host, spec, opt={}){
    const root=el('div','bmd bmd-'+spec.type), lab=p=>p.unknown || p.hide ? '' : bmdN(p.v);   // hide: đề không cho số này (nhưng cũng không hỏi)
    const seg=(p, w, k, cls='')=>{ const d=el('button','bmd-seg'+cls+(p.unknown?' bmd-u':'')+(p.hide && !p.unknown?' bmd-h':''), `<span>${lab(p)}</span>`); d.style.flexGrow=String(Math.max(w, 0.0001)); d.dataset.k=k; return d; };
    const brace=(p, k, cls)=>{ const b=el('button','bmd-brace '+cls+(p.unknown?' bmd-u':''), `<i></i><span>${lab(p)}</span>`); b.dataset.k=k; return b; };
    if(spec.type==='part'){
      const bar=el('div','bmd-bar'); spec.parts.forEach((p,i)=>bar.appendChild(seg(p, p.v, 'p'+i)));
      root.append(brace(spec.total, 't', 'top'), bar);
    } else if(spec.type==='groups'){
      const bar=el('div','bmd-bar'); for(let i=0;i<spec.n;i++) bar.appendChild(seg(spec.each, 1, 'e', i ? ' bmd-rep' : ''));
      root.append(brace(spec.total, 't', 'top'), bar);
    } else {
      const mx=Math.max(spec.rows[0].v, spec.rows[1].v), rows=el('div','bmd-rows');
      spec.rows.forEach((r,i)=>{ const row=el('div','bmd-row'), nm=el('div','bmd-name', r.name||''), track=el('div','bmd-track'), bar=el('div','bmd-bar');
        bar.style.width=(Math.max(r.v/mx, 0.12)*100)+'%';
        const u=r.units||1; for(let j=0;j<u;j++) bar.appendChild(seg({v:r.v/u, unknown:r.unknown, hide:r.hide || u>1}, 1, 'r'+i, j ? ' bmd-rep' : ''));   // các phần bằng nhau: không ghi số (đề chưa cho)
        if(u>1) bar.classList.add('bmd-units');
        track.appendChild(bar);
        if(spec.diff && r.v<mx){ const g=brace(spec.diff, 'd', 'gap'); g.style.left=(r.v/mx*100)+'%'; g.style.width=((mx-r.v)/mx*100)+'%'; track.appendChild(g); }
        row.append(nm, track); rows.appendChild(row); });
      root.appendChild(rows);
      if(spec.total){ const b=brace(spec.total, 't', 'side'); b.querySelector('i').textContent=tr('Cả hai:','Both:'); root.appendChild(b); }
    }
    const all=[...root.querySelectorAll('.bmd-seg, .bmd-brace')];
    let isSet=false;
    const set=()=>{ if(isSet) return; isSet=true; root.classList.add('bmd-done');
      all.filter(x=>x.classList.contains('bmd-u')).forEach(x=>{ const s=x.querySelector('span'); s.textContent='?'; x.classList.add('bmd-q'); });
      if(opt.onSet) opt.onSet(); };
    all.forEach(x=>{ x.onclick=()=>{
      if(isSet) return;
      if(x.classList.contains('bmd-u')){ sfx.tap(); set(); return; }
      x.classList.remove('bmd-shake'); void x.offsetWidth; x.classList.add('bmd-shake');
      if(opt.onMiss) opt.onMiss(x.classList.contains('bmd-h')); }; });
    host.appendChild(root);
    return {root, set, isSet:()=>isSet};
  }
};
function bmdN(v){ const s=String(v); return LANG==='en' ? s : s.replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

/* Đọc đề từng câu: tách theo dấu câu, mỗi câu một dòng; câu hỏi có viền riêng; chạm câu nào đọc lại câu đó */
function bmdSentences(html){
  const m=String(html).split(/<br\s*\/?>/i), main=m[0], tail=m.slice(1).join('<br>');
  const parts=main.replace(/<[^>]+>/g,'').replace(/([.?!:])\s+(?=\S)/g,'$1\n').split('\n').map(s=>s.trim()).filter(Boolean);
  return {parts, tail};
}
const BMD = {
  /* gắn sơ đồ và đề từng câu vào ô đề của trò Toán (gradeGame → promptExtra) */
  attach(box, q, grade){
    const area=box.parentNode; if(area) area.classList.remove('bmd-wait','bmd-on','bmd-pick','bmb-open');
    if(!q || !q.bar || !BarModel.check(q.bar)) return false;
    const mq=box.querySelector('.mq'); if(!mq || !area) return false;
    const {parts, tail}=bmdSentences(q.q);
    const lines=el('div','bmd-lines');
    parts.forEach((s,i)=>{ const b=el('button','bmd-s'+(/[?:]$/.test(s) || i===parts.length-1 ? ' bmd-ask' : ''), s); b.onclick=e=>{ e.stopPropagation(); BMD.read(lines, [i]); }; lines.appendChild(b); });
    mq.innerHTML=''; mq.classList.add('bmd-mq'); mq.appendChild(lines); if(tail) mq.insertAdjacentHTML('beforeend', '<div class="bmd-tail">'+tail+'</div>');
    const hint=el('div','bmd-hint', tr('👆 Chạm vào đoạn mình chưa biết để đặt dấu ?','👆 Tap the part we don\'t know yet to put a ?'));
    area.classList.add('bmd-wait','bmd-on');
    const M=BarModel.render(box, q.bar, {
      onSet:()=>{ area.classList.remove('bmd-wait'); BMD.see(area, area.querySelector('.choices')); hint.textContent=tr('Giờ bé chọn đáp án nhé!','Now choose the answer!'); },
      onMiss:h=>say(h ? tr('Đề chưa hỏi đoạn này. Mình đọc câu hỏi rồi tìm đoạn đề hỏi nhé!','The question asks about a different part. Read the question and find it!')
        : tr('Đoạn này đề đã cho rồi, tìm đoạn chưa biết nhé!','The problem already tells us this part. Find the part we don\'t know!')) });   // CHỜ DUYỆT
    box.appendChild(hint);
    /* LV2 (bản 310): thẻ dạng bài trước sơ đồ; chọn thẻ nào sơ đồ cũng hiện theo dạng đúng, bỏ qua được */
    let kinds=null; const open=()=>{ if(!kinds) return; kinds.remove(); kinds=null; if(lv>1) return raise(); area.classList.remove('bmd-pick'); BMD.see(area, M.root); };
    /* LV3 (bản 311): mức 2–3 bé tự dựng sơ đồ trước, xong mới hiện sơ đồ thật và đáp án; ⬇️ Dễ hơn thì xuống một mức ngay */
    let lv=typeof bmbGet==='function' ? bmbGet(bmbKind(q))[0] : 1, B=null; const finish=()=>{ if(B) B.root.remove(); B=area.__bmd.build=null; area.classList.remove('bmd-pick'); hint.hidden=false; };
    const raise=()=>{ if(B) B.root.remove(); area.classList.add('bmd-pick'); B=bmbBuild(box, q, lv, {onView:()=>BMD.see(area, box.querySelector('.bmb')), onDone:()=>{ finish(); M.set(); say(tr('Sơ đồ đúng rồi! Giờ con chọn đáp án nhé.','The bar is right! Now choose the answer.')); },
      onEasy:()=>{ lv=Math.max(1,lv-1); bmbPut(bmbKind(q), lv, 0); if(lv>1) return raise(); finish(); BMD.see(area, M.root); }}); area.__bmd.build=B; };
    if(q.kind && lv<3 && typeof WB_KIND==='object'){ area.classList.add('bmd-pick'); kinds=el('div','bmd-kinds'); kinds.appendChild(el('div','bmd-hint', tr('Đây là dạng bài nào?','What kind of problem is this?')));
      Object.entries(WB_KIND).forEach(([k,d])=>{ const b=el('button','bmd-k', `<i>${d[0]}</i> ${tr(d[1],d[2])}`); b.dataset.k=k; b.onclick=()=>{ const ok=k===q.kind || (q.also||[]).includes(k), D=WB_KIND[q.kind]; sfx.tap(); open(); hint.textContent=(ok ? tr('Đúng rồi! ','Yes! ') : tr(`Mình xem lại nhé, đây là ${D[3]}. `,`Let us look again: this is about ${D[4]}. `))+tr('Giờ chạm vào đoạn chưa biết để đặt dấu ?','Now tap the part we don\'t know to put a ?'); say(hint.textContent); }; kinds.appendChild(b); });
      const sk=el('button','bmd-k skip', '➡️ '+tr('Xem sơ đồ','See the bar')); sk.onclick=()=>{ sfx.tap(); open(); }; kinds.appendChild(sk); box.insertBefore(kinds, M.root); } else area.classList.remove('bmd-pick');
    area.__bmd={set:()=>{ lv=1; open(); finish(); M.set(); }, build:null, isSet:M.isSet, root:M.root, n:parts.length};
    if(lv>1 && !kinds) raise();
    /* 🔊 đọc lại từng câu (chặn đường cũ đọc cả đoạn) */
    const rep=area.querySelector('.repeat');
    if(rep && !area.__bmdRep){ area.__bmdRep=true; area.addEventListener('click', e=>{ const t=e.target.closest && e.target.closest('.repeat'); const L=area.querySelector('.bmd-lines');
      if(t && L){ e.stopPropagation(); e.preventDefault(); BMD.read(L); } }, true); }
    if(grade==='mn' || +grade<=3){ const s0=session; later(()=>{ if(s0===session && lines.isConnected) BMD.read(lines); }, 700); }
    return true;
  },
  /* 🎬 xem từng bước (tổng–hiệu, tổng–tỉ, hiệu–tỉ): nút hiện sau khi chọn chưa khớp */
  offer(q){ const area=document.querySelector('#stage .area.bmd-on'), root=area && area.querySelector('.bmd'); if(!root || area.querySelector('.bmb-see') || typeof bmbSteps!=='function' || !bmbSteps(q.bar)) return;
    const b=el('button','bmb-btn bmb-see','🎬 '+tr('Xem từng bước','See the steps')); b.onclick=()=>{ sfx.tap(); area.classList.add('bmb-open'); area.__steps=bmbShow(root.parentNode, q, ()=>{ area.classList.remove('bmb-open'); BMD.see(area, area.querySelector('.choices')); }); BMD.see(area, area.__steps.root); }; root.after(b); },
  /* màn thấp phải cuộn: đưa phần bé cần làm tiếp vào tầm nhìn */
  see(area, node){ if(!area || !node) return; const a=area.getBoundingClientRect(), r=node.getBoundingClientRect(); if(r.bottom>a.bottom) area.scrollTop+=Math.min(r.bottom-a.bottom+8, r.top-a.top-8); else if(r.top<a.top) area.scrollTop-=a.top-r.top+8; },
  async read(lines, only){
    const bs=[...lines.querySelectorAll('.bmd-s')], my=(BMD.tok=(BMD.tok||0)+1);
    for(let i=0;i<bs.length;i++){ if(only && !only.includes(i)) continue; if(my!==BMD.tok || !lines.isConnected) break;
      bs.forEach(b=>b.classList.toggle('bmd-on', b===bs[i])); await say(bs[i].textContent); }
    if(my===BMD.tok) bs.forEach(b=>b.classList.remove('bmd-on'));
  }
};
