'use strict';
/* =========================================================
   📖 BÉ TỰ ĐỌC (bản 313, TD1 + TD2) – kệ truyện theo hạt mầm 🌱1–🌱5, 🧺 Tủ sách của bé, chế độ tự đọc yên tĩnh.
   - Hạt mầm: tools/do-kho.mjs gợi ý, chốt trong STORY_SEED (thứ tự tương đối trong kho truyện, không phải lớp học). Truyện mới PHẢI thêm vào bảng này.
   - Lớp chỉ chọn sẵn bộ lọc; bé đổi thì nhớ (readSeed). Tủ sách myShelf trần 200. Trang đang đọc selfPage trần 30 truyện. Đều theo bé (KID_KEYS).
   - Chế độ tự đọc: máy KHÔNG tự đọc; chạm một tiếng thì nghe tiếng đó, 🔊 đầu câu thì nghe cả câu. Không điểm, không đếm truyện, không hiệu ứng.
   Tiền tố CSS: rsf-. Câu hỏi cuối truyện: CHỜ DUYỆT.
   ========================================================= */
const STORY_SEED = {'dd-rong-ran-len-may':1, 'dd-keo-cua-lua-xe':1, 'dd-tap-tam-vong':1, 'dd-lay-troi-mua-xuong':1, 'en-hickory':1, 'en-rain':1, 'en-jack':1, 'dd-chi-chi-chanh-chanh':1, 'en-row':1, 'dd-nu-na-nu-nong':1, 'dd-con-meo-treo-cay-cau':1, 'dd-con-kien-leo-canh-da':1, 'dd-con-ga-cuc-tac':1, 'en-buckle':1, 'en-diddle':1, 'en-humpty':1, 'en-patacake':1, 'en-baa':1, 'en-twinkle':1, 'dd-dung-dang-dung-de':1, 'dd-ba-cong-di-cho':1, 'dd-chu-cuoi':1, 'chiec-mu-biet-bay':1, 'cai-bong-cua-be':1, 'voi-so-chuot':1, 'ech-con-hoc-hat':1, 'lon-con-tam-bun':1, 'rua-con-di-hoc':1, 'meo-con-soi-guong':1, 'vet-hoc-noi':1, 'gau-di-mua-mat':1, 'ga-trong-ngu-quen':1,
  'gio-va-mat-troi':2, 'cao-va-qua':2, 'su-tu-va-chuot':2, 'tho-va-rua':2, 'vit-con-xau-xi':2, 'cu-cai-khong-lo':2, 'ba-chu-heo-con':2, 'nang-cong-chua-va-hat-dau':2,
  'ong-tao-ca-chep':3, 'kien-va-chau-chau':3, 'chuot-thanh-pho-chuot-dong-que':3, 'hoang-tu-ech':3, 'bo-quan-ao-moi-cua-hoang-de':3, 'cau-be-chan-cuu':3, 'co-ga-mai-do':3, 'bach-tuyet-va-bay-chu-lun':3, 'su-tich-cay-vu-sua':3, 'nguoi-tho-giay-va-chu-lun':3, 'coc-kien-troi':3,
  'con-rong-chau-tien':4, 'su-tich-ho-guom':4, 'thanh-giong':4, 'son-tinh-thuy-tinh':4, 'banh-chung-banh-giay':4, 'su-tich-dua-hau':4, 'chu-cuoi':4, 'cong-chua-ngu-trong-rung':4, 'co-be-lo-lem':4, 'co-be-toc-vang':4, 'cay-tre-tram-dot':4, 'nang-tien-ca':4,
  'muoi-hai-nang-cong-chua-khieu-vu':5, 'tam-cam':5, 'co-be-ti-hon':5, 'cay-khe':5, 'so-dua':5, 'thach-sanh':5};
STORIES.forEach(s => { s.seed = s.seed || STORY_SEED[s.id] || 1; });
const RSF_ASK = [
  ['Con thích đoạn nào nhất? Vì sao?', 'Which part did you like best? Why?'], ['Nếu là bạn nhỏ trong truyện, con sẽ làm gì?', 'If you were in the story, what would you do?'],
  ['Con muốn đổi đoạn kết thế nào?', 'How would you change the ending?'], ['Nhân vật nào giống con? Giống ở chỗ nào?', 'Who in the story is like you? How?'],
  ['Có chỗ nào làm con ngạc nhiên không?', 'Was there anything that surprised you?'], ['Con sẽ kể truyện này cho ai nghe?', 'Who will you tell this story to?']
];
const RSF_PEER = [
  ['Gợi: "Lúc nãy bạn ấy làm gì nhỉ?"', 'Prompt: "What did they do just now?"'], ['Nghe con nói, rồi khen đúng điều con vừa nói.', 'Listen, then praise exactly what your child said.'],
  ['Nói thêm một ý: "Ừ, và bạn ấy còn…"', 'Add one idea: "Yes, and they also…"'], ['Mời con nói lại cả câu dài hơn, theo lời của con.', 'Invite your child to say the longer sentence in their own words.']
];
/* chia câu, giữ dấu ngoặc kép với câu của nó: “Cứu với!”, mèo nói. là một câu */
const rsfSent = t => { const out=[]; (t.match(/[^.!?]+[.!?…]*[”"’»]*/g)||[]).forEach(x=>{ const s=x.trim(), k=out.length-1; if(k>=0 && (/^[,;:”"’»]/.test(s) || !normKey(s))) out[k]+=x.replace(/\s+$/,''); else if(k>=0 && /[”"’»]$/.test(out[k]) && s[0]!==s[0].toUpperCase()) out[k]+=' '+s; else if(s) out.push(s); }); return out; };
const ReadSelf = {
  TABS:[['self','📖','Bé tự đọc','I read myself'], ['mine','🧺','Tủ sách của bé','My bookshelf']],
  seed(){ const v=+store.get('readSeed', 0); return v>=1 && v<=5 ? v : Math.max(1, Math.min(5, levelNum())); },
  mine(){ const L=store.get('myShelf', []); return Array.isArray(L) ? L : []; },
  love(id){ const L=this.mine(), has=L.includes(id); store.set('myShelf', has ? L.filter(x=>x!==id) : [...L, id].slice(-200)); return !has; },
  page(id, v){ const P=store.get('selfPage', {})||{}; if(v===undefined) return +P[id]||0; delete P[id]; if(v>0) P[id]=v; const k=Object.keys(P); k.slice(0, Math.max(0, k.length-30)).forEach(x=>delete P[x]); store.set('selfPage', P); },
  /* chia truyện thành trang 1–3 câu, khoảng dưới 30 tiếng */
  split(s){ const out=[], max=s.seed<=1 ? 2 : 3, lim=s.seed<=1 ? 18 : s.seed<=3 ? 26 : 32; s.pages.forEach(p=>{ const L=p.verse ? tr(p.vi,p.en).split('\n').map(x=>x.trim()).filter(Boolean) : rsfSent(tr(p.vi,p.en)); let cur=[], n=0;
      L.forEach(x=>{ const k=x.split(/\s+/).length; if(cur.length && (cur.length>=max || n+k>lim)){ out.push({p, L:cur}); cur=[]; n=0; } cur.push(x); n+=k; }); if(cur.length) out.push({p, L:cur}); }); return out; },
  /* ruột kệ: tab là 'self' hoặc 'mine'; open(s) mở truyện */
  /* 📗 Theo bài: bé chọn thì nhớ; lớp 1 chưa chọn hạt mầm nào thì mở sẵn (không khoá, lớp nào cũng vào được) */
  rr(){ return typeof ViReread==='object' && store.get('selfVb', null)==='rr'; },   // bản 383: 🔁 Đọc lại
  vb(){ const v=store.get('selfVb', null); return v==='rr' ? false : v==null ? levelNum()===1 && !store.get('readSeed', 0) && !store.get('selfBi', false) : !!v; },
  shelf(tab, open){
    const vb=()=>tab==='self' && typeof ViBook==='object' && this.vb(), rr=()=>tab==='self' && this.rr(), bi=()=>tab==='self' && !vb() && !rr() && typeof BiRead==='object' && !!store.get('selfBi', false), box=el('div','rsf'), grid=el('div','rsf-grid'), note=el('div','rsf-note'), fill=()=>{ grid.innerHTML=''; note.textContent=''; if(vb()) return ViBook.fill(grid, b=>open(b, false, true)); if(rr()) return ViReread.fill(grid, b=>open(b, false, 'rr')); const sd=this.seed(), L=tab==='mine' ? this.mine().map(id=>Books.find(id)).filter(Boolean) : bi() ? BiRead.list() : [...STORIES.filter(s=>s.seed===sd && s.lang!=='en'), ...BOOK_LIST.filter(b=>b.seed===sd)];
      if(!L.length) grid.appendChild(el('div','rsf-empty', tr('Con chạm ♡ trên bìa truyện ở kệ Bé tự đọc để cất truyện vào đây nhé.','Tap ♡ on a cover in “I read myself” to keep a story here.')));
      L.forEach(s=>{ const w=el('div','rsf-book'), b=el('button','scard rsf-cover',`${s.cover ? Books.cover(s) : `<span class="sic">${s.ic}</span>`}<span class="sn">${tr(s.vi,s.en)}</span><span class="rsf-lv" aria-hidden="true">${bi() ? tr(...BiRead.EASE[STORY_EASE[s.id]]) : '🌱'.repeat(s.seed)}</span>`), h=el('button','rsf-love'); b.dataset.id=s.id; if(s.pack>1) Books.has(s).then(ok=>{ if(ok || !b.isConnected) return; const t=el('span','rsf-dl',navigator.onLine===false ? tr('cần mạng','needs internet') : tr('đang tải','loading')); b.insertBefore(t, b.lastChild); }); b.style.background=s.color||'#90caf9'; b.onclick=async()=>{ sfx.tap(); if(!s.cover) return open(s, bi()); if(grid.__busy) return; grid.__busy=true; const en=bi(), ok=await Books.load(s); grid.__busy=false; if(!grid.isConnected) return; if(ok) return open(s, en); note.textContent=tr('Truyện này chưa có trong máy. Có mạng thì mở được nhé.','This book is not on the device yet. It opens when there is internet.'); };
        const paint=()=>{ const on=this.mine().includes(s.id); h.textContent=on ? '❤️' : '♡'; h.classList.toggle('on', on); h.setAttribute('aria-pressed', String(on)); h.setAttribute('aria-label', on ? tr('Lấy ra khỏi tủ sách','Take off my shelf') : tr('Cất vào tủ sách','Keep on my shelf')); }; h.onclick=()=>{ sfx.tap(); this.love(s.id); if(tab==='mine') fill(); else paint(); }; paint(); w.append(b, h); grid.appendChild(w); }); };
    if(tab==='self'){ const row=el('div','rsf-seeds'), paint=()=>[...row.children].forEach(b=>{ const on=b.dataset.n==='vb' ? vb() : b.dataset.n==='rr' ? rr() : b.dataset.n==='en' ? bi() : !vb() && !rr() && !bi() && +b.dataset.n===this.seed(); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); for(let n=1;n<=5;n++){ const b=el('button','rsf-chip','🌱'+n); b.dataset.n=n; b.setAttribute('aria-label', tr('Hạt mầm '+n,'Seed '+n)); b.onclick=()=>{ sfx.tap(); store.set('readSeed', n); store.set('selfBi', false); store.set('selfVb', false); paint(); fill(); }; row.appendChild(b); }
      if(typeof ViBook==='object'){ const b=el('button','rsf-chip','📗 '+tr('Theo bài','By lesson')); b.dataset.n='vb'; b.onclick=()=>{ sfx.tap(); store.set('selfVb', true); paint(); fill(); }; row.appendChild(b); }   // GC5c (bản 373): sách nhỏ lớp 1 theo bài
      if(typeof ViReread==='object'){ const b=el('button','rsf-chip','🔁 '+tr('Đọc lại','Read again')); b.dataset.n='rr'; b.onclick=()=>{ sfx.tap(); store.set('selfVb', 'rr'); store.set('selfBi', false); paint(); fill(); }; row.appendChild(b); }   // GC5d (bản 383)
      if(typeof BiRead==='object'){ const b=el('button','rsf-chip','🇬🇧 '+tr('Song ngữ','Bilingual')); b.dataset.n='en'; b.onclick=()=>{ sfx.tap(); store.set('selfBi', true); store.set('selfVb', false); paint(); fill(); }; row.appendChild(b); } paint(); box.appendChild(row); }
    Books.onready=id=>{ const t=grid.querySelector(`[data-id="${id}"] .rsf-dl`); if(t) t.remove(); }; Books.bg();
    note.setAttribute('role','status'); fill(); box.append(note, grid); return box;
  },
  /* chế độ tự đọc; back() về kệ */
  read(root, s, back){
    const P=this.split(s); let i=Math.min(P.length-1, this.page(s.id)), alive=true; root.innerHTML='';
    const box=el('div','rsf-read'), scene=el('div','sscene rsf-scene'), text=el('div','rsf-text'), bar=el('div','sbar rsf-bar'), num=el('span','snum');
    const B=(t,l,f)=>{ const b=el('button','pbtn',t); b.setAttribute('aria-label',l); b.onclick=f; bar.appendChild(b); return b; }, quiet=()=>{ stopSpeech(); text.querySelectorAll('.now').forEach(x=>x.classList.remove('now')); };
    const go=d=>{ quiet(); if(i+d>=P.length) return end(); if(i+d<0) return; i+=d; this.page(s.id, i); show(); };
    B('📚',tr('Về kệ sách','Back to the shelf'),()=>{ alive=false; quiet(); back(); }); const pv=B('◀',tr('Trang trước','Previous page'),()=>go(-1)); bar.appendChild(num); B('▶',tr('Trang sau','Next page'),()=>go(1)).classList.add('rsf-next');
    const speak=async(node, t, slow)=>{ quiet(); node.classList.add('now'); if(slow) Learn.force=true; try{ await say(t); } finally{ if(slow) Learn.force=false; node.classList.remove('now'); } };
    const show=()=>{ const {p,L}=P[i]; this.scene(scene,p);
      text.innerHTML=''; text.scrollTop=0; L.forEach(t=>{ const r=el('p','rsf-s'), h=el('button','rsf-say','🔊'), w=el('span','rsf-line'); h.setAttribute('aria-label',tr('Đọc câu này','Read this sentence')); h.onclick=()=>speak(w,t); t.split(/\s+/).forEach((x,j)=>{ if(j) w.append(' '); const a=el('span','rsf-w',x), clean=x.replace(/[.,!?:;"“”…]/g,''); a.onclick=()=>{ if(clean) speak(a,clean,true); }; w.appendChild(a); }); r.append(h,w); text.appendChild(r); });
      num.textContent=(i+1)+' / '+P.length; pv.disabled=i===0; };
    const end=()=>{ this.page(s.id, 0); this.finish(box, s, ()=>{ alive=false; stopSpeech(); back(); }); };
    this.swipe(box, text, go); this.fit(root, scene, box);
    box.append(scene,text,bar); root.appendChild(box); show(); root.__rsf={go, at:()=>i, n:P.length};
  },
  scene(scene, p){ scene.innerHTML=''; scene.classList.toggle('rsf-pic', !!p.img); if(p.img){ const m=el('img'); m.alt=''; m.decoding='async'; m.draggable=false; m.onerror=()=>{ if(m.isConnected) m.replaceWith(el('span','rsf-noimg',p.ic||'📖')); }; m.src=p.img; scene.style.background='#fff'; scene.appendChild(m); return; } scene.style.background=STORY_BG[p.bg]||STORY_BG.sky; (p.pic||[]).forEach(([e,x,y,k])=>{ const n=el('span','sp',e); n.style.left=x+'%'; n.style.top=y+'%'; n.style.fontSize=`calc(var(--sh) * ${.18*(k||1)})`; scene.appendChild(n); }); scene.style.setProperty('--sh', scene.clientHeight+'px'); },
  swipe(box, text, go){ let x0=null; box.addEventListener('pointerdown',e=>{ x0=[e.clientX,e.clientY]; }); box.addEventListener('pointerup',e=>{ if(!x0) return; const dx=e.clientX-x0[0], dy=e.clientY-x0[1]; x0=null; if(!box.contains(text) || Math.abs(dx)<70 || Math.abs(dy)>Math.abs(dx)) return; go(dx<0 ? 1 : -1); }); },
  fit(root, scene, box){ const f=()=>{ if(!box.isConnected){ window.removeEventListener('resize',f); return; } scene.style.setProperty('--sh', scene.clientHeight+'px'); }; window.addEventListener('resize', f); },
  /* trang cuối: 1–2 câu hỏi mở, bỏ qua được; leave() về kệ */
  finish(box, s, leave){ const speak=async(n,t)=>{ n.classList.add('now'); try{ await say(t); } finally{ n.classList.remove('now'); } }; if(typeof markToday==='function') markToday('stories'); box.innerHTML=''; const c=el('div','rsf-end'), k=[...s.id].reduce((a,x)=>a+x.charCodeAt(0),0), own=(s.ask||[]).slice(0,1).map(a=>a.q), Q=[...own, RSF_ASK[k%RSF_ASK.length], RSF_ASK[(k+1)%RSF_ASK.length]].slice(0,2);
      c.appendChild(el('div','rsf-et', s.ic+' '+tr(s.vi,s.en))); Q.forEach(q=>{ const r=el('p','rsf-s'), h=el('button','rsf-say','🔊'), w=el('span','rsf-line', tr(q[0],q[1])); h.setAttribute('aria-label',tr('Đọc câu hỏi','Read the question')); h.onclick=()=>speak(w,tr(q[0],q[1])); r.append(h,w); c.appendChild(r); });
      const row=el('div','rsf-row'), N=(t,f,x='')=>{ const b=el('button','btn '+x,t); b.onclick=()=>{ sfx.tap(); f(b); }; row.appendChild(b); return b; }; N('💬 '+tr('Con nói rồi','I said it'), leave, 'rsf-ok'); N(tr('Bỏ qua','Skip'), leave, 'rsf-skip');
      const peer=el('ul','rsf-peer'); RSF_PEER.forEach(x=>peer.appendChild(el('li','',tr(x[0],x[1])))); peer.hidden=!store.get('coPlay', false); N('👨‍👧 '+tr('Đọc cùng','Read together'), ()=>{ peer.hidden=!peer.hidden; }, 'rsf-co'); c.append(row, peer); if(s.credit) c.appendChild(Books.credit(s)); box.appendChild(c); }
};
