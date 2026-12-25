'use strict';
/* =========================================================
   🏠 TÌM CHỖ CẦN CẨN THẬN TRONG NHÀ (bản 369, KN3) – tab "Trong nhà" của Kỹ năng sống. Tiền tố CSS: hsf-.
   Một cảnh nhà vẽ bằng SVG: 5 đồ cần cẩn thận lẫn 5 đồ thường. Chạm đồ cần cẩn thận thì nghe vì sao và nên làm gì; chạm đồ thường thì nghe tên.
   Không đếm giờ, không có chạm sai. Đủ 5 thì nói một câu tóm, 2,5 giây sau tự sang cảnh lật gương. Xoay máy không mất phần đã tìm.
   Mọi lời: CHỜ DUYỆT.
   ========================================================= */
const HomeSafe = {
  /* mã: [cần cẩn thận?, tên Việt, tên Anh, lời Việt, lời Anh] */
  T:{
    plug:[1,'Ổ điện','power socket','Trong ổ điện có dòng điện mạnh. Con không chọc tay hay que vào nhé.','There is strong electricity inside. Never poke fingers or sticks in.'],
    stove:[1,'Bếp','stove','Bếp nóng có thể làm bỏng. Con đứng xa khi người lớn nấu ăn nhé.','A hot stove can burn. Stand back when a grown-up is cooking.'],
    flask:[1,'Phích nước nóng','hot water flask','Nước trong phích rất nóng. Con nhờ người lớn rót giúp nhé.','The water inside is very hot. Ask a grown-up to pour it.'],
    pills:[1,'Thuốc','medicine','Thuốc không phải là kẹo. Con chỉ uống khi bố mẹ hay bác sĩ đưa nhé.','Medicine is not candy. Only take it when a parent or doctor gives it.'],
    knife:[1,'Dao','knife','Dao sắc có thể làm đứt tay. Con nhờ người lớn cắt giúp nhé.','A sharp knife can cut you. Ask a grown-up to cut for you.'],
    book:[0,'Quyển sách','book'], apple:[0,'Quả táo','apple'], teddy:[0,'Gấu bông','teddy bear'], ball:[0,'Quả bóng','ball'], plant:[0,'Chậu cây','plant pot']
  },
  END:['Con tìm đủ 5 chỗ cần cẩn thận rồi! Cần dùng những đồ này thì con nhờ người lớn nhé.','You found all 5 things to be careful with! Ask a grown-up when you need them.'],
  /* ngang và dọc: khung, chân tường, chỗ đặt từng đồ (đồ nào cũng 140 × 140) */
  L:{
    w:{W:1200, H:470, f:350, shelf:[30,150,330], ctr:[380,255,470], tab:[980,275,200], win:[900,24,230,100], at:{pills:[45,12], book:[200,12], stove:[395,117], knife:[545,117], flask:[695,117], plug:[848,140], apple:[1010,137], teddy:[50,312], ball:[215,322], plant:[860,322]}},
    n:{W:700, H:870, f:650, shelf:[25,175,330], ctr:[200,420,480], tab:[25,690,155], win:[420,40,230,170], at:{pills:[40,37], book:[200,37], stove:[215,282], knife:[365,282], flask:[520,282], plug:[30,330], apple:[32,552], teddy:[205,715], ball:[370,720], plant:[540,705]}}
  },
  S:{
    plug:'<rect x="14" y="14" width="72" height="72" rx="12" fill="#fff" stroke="#8d97a8" stroke-width="4"/><circle cx="50" cy="50" r="25" fill="#e9edf3" stroke="#8d97a8" stroke-width="3"/><circle cx="41" cy="50" r="5" fill="#3d4656"/><circle cx="59" cy="50" r="5" fill="#3d4656"/>',
    stove:'<rect x="6" y="66" width="88" height="32" rx="7" fill="#66707f"/><circle cx="26" cy="83" r="6" fill="#dfe5ee"/><circle cx="74" cy="83" r="6" fill="#dfe5ee"/><path d="M30 66q4-14 9-4q5-14 11 0q6-14 11 0q5-10 9 4z" fill="#ff8a3d"/><rect x="24" y="26" width="52" height="28" rx="7" fill="#c8d0dc" stroke="#7c8797" stroke-width="3"/><rect x="20" y="22" width="60" height="7" rx="3.5" fill="#7c8797"/><path d="M40 15q-5-6 0-11M58 15q-5-6 0-11" fill="none" stroke="#a9b4c4" stroke-width="4" stroke-linecap="round"/>',
    flask:'<rect x="30" y="28" width="40" height="70" rx="10" fill="#e2574c"/><rect x="30" y="48" width="40" height="13" fill="#ffd9a8"/><path d="M34 28q0-14 16-14t16 14z" fill="#8f99a8"/><rect x="43" y="5" width="14" height="11" rx="4" fill="#5e6877"/><path d="M70 40q18 2 18 20t-18 20" fill="none" stroke="#8f99a8" stroke-width="6"/>',
    pills:'<rect x="22" y="34" width="38" height="64" rx="8" fill="#f0a23a"/><rect x="18" y="20" width="46" height="17" rx="5" fill="#fff" stroke="#8d97a8" stroke-width="3"/><rect x="22" y="52" width="38" height="27" fill="#fff"/><path d="M41 57v17M32.500 65.500h17" stroke="#d64545" stroke-width="6"/><g transform="rotate(-24 78 88)"><rect x="64" y="81" width="28" height="13" rx="6.500" fill="#fff" stroke="#8d97a8" stroke-width="2"/><path d="M78 81h7.500a6.500 6.500 0 0 1 0 13H78z" fill="#5aa9e6"/></g>',
    knife:'<rect x="6" y="80" width="88" height="17" rx="7" fill="#d6a56b"/><path d="M12 74L60 38q8 14-3 25z" fill="#d8dfe8" stroke="#7c8797" stroke-width="3" stroke-linejoin="round"/><path d="M58 42L84 20q8 2 7 11L66 55z" fill="#5b4636"/>',
    book:'<path d="M12 90V22q19-9 38 3q19-12 38-3v68q-19-9-38 3q-19-12-38-3z" fill="#5a93d0"/><path d="M18 82V27q16-6 30 4v55q-14-9-30-4zM82 82V27q-16-6-30 4v55q14-9 30-4z" fill="#fff"/><path d="M25 42h16M25 54h16M59 42h16M59 54h16" stroke="#b9c6d6" stroke-width="4"/>',
    apple:'<path d="M50 34q-32-14-36 20q0 40 26 44q6 0 10-3q4 3 10 3q26-4 26-44q-4-34-36-20z" fill="#e4504a"/><path d="M50 34q0-16 9-24" fill="none" stroke="#7a5236" stroke-width="5" stroke-linecap="round"/><path d="M56 22q16-14 28-2q-14 12-28 2z" fill="#6cb35f"/>',
    teddy:'<g fill="#c89262"><circle cx="28" cy="20" r="12"/><circle cx="72" cy="20" r="12"/><ellipse cx="50" cy="74" rx="26" ry="24"/><circle cx="50" cy="34" r="25"/><circle cx="24" cy="66" r="10"/><circle cx="76" cy="66" r="10"/><circle cx="33" cy="91" r="9"/><circle cx="67" cy="91" r="9"/></g><ellipse cx="50" cy="42" rx="12" ry="9" fill="#f3dcc0"/><g fill="#40302a"><circle cx="41" cy="31" r="3.500"/><circle cx="59" cy="31" r="3.500"/><ellipse cx="50" cy="39" rx="4" ry="3"/></g>',
    ball:'<circle cx="50" cy="54" r="42" fill="#ffd45e"/><path d="M50 12q-26 42 0 84q26-42 0-84z" fill="#6bb3e8"/><circle cx="50" cy="54" r="42" fill="none" stroke="#c99a2e" stroke-width="3"/>',
    plant:'<path d="M26 62h48l-7 36H33z" fill="#d98a5c"/><path d="M50 62q-4-30-28-38q-2 28 28 38q-4-34 4-54q14 22-4 54q4-28 30-32q0 26-30 32z" fill="#63ad62"/>'
  },
  back(o, fl){ const [sx,sy,sw]=o.shelf, [cx,cy,cw]=o.ctr, [tx,ty,tw]=o.tab, [wx,wy,ww,wh]=o.win, cb=Math.min(o.f+70, o.H);
    return `<svg class="hsf-bg" viewBox="0 0 ${o.W} ${o.H}" preserveAspectRatio="none" aria-hidden="true"${fl ? ' style="transform:scaleX(-1)"' : ''}><rect width="${o.W}" height="${o.H}" fill="#fdf1dc"/><rect y="${o.f}" width="${o.W}" height="${o.H-o.f}" fill="#e6cda9"/><rect y="${o.f-8}" width="${o.W}" height="8" fill="#cfae83"/>`+
      `<rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="8" fill="#cfeaf8" stroke="#fff" stroke-width="12"/><path d="M${wx+ww/2} ${wy}v${wh}" stroke="#fff" stroke-width="8"/>`+
      `<rect x="${sx}" y="${sy}" width="${sw}" height="16" rx="5" fill="#b98657"/><path d="M${sx+40} ${sy+16}v22M${sx+sw-40} ${sy+16}v22" stroke="#9c6f45" stroke-width="10"/>`+
      `<rect x="${cx+8}" y="${cy+18}" width="${cw-16}" height="${cb-cy-18}" fill="#cfe0d2"/><path d="M${cx+cw/3} ${cy+18}V${cb}M${cx+cw*2/3} ${cy+18}V${cb}" stroke="#a9c3af" stroke-width="5"/><rect x="${cx}" y="${cy}" width="${cw}" height="20" rx="6" fill="#a98563"/>`+
      `<rect x="${tx}" y="${ty}" width="${tw}" height="16" rx="6" fill="#b98657"/><path d="M${tx+22} ${ty+16}V${Math.min(o.H-14, ty+160)}M${tx+tw-22} ${ty+16}V${Math.min(o.H-14, ty+160)}" stroke="#9c6f45" stroke-width="12"/></svg>`; },
  tab(area){
    area.classList.add('hsf'); let got=new Set(), flip=false, over=false;
    const ask=()=>tr('Trong nhà có 5 chỗ con cần cẩn thận. Con tìm xem ở đâu nhé!','There are 5 things to be careful with at home. Can you find them?');
    const top=el('div','hsf-top'), cap=el('div','hsf-cap', ask()), rep=el('button','hsf-say','🔊'), dots=el('div','hsf-dots', '<i></i>'.repeat(5)), box=el('div','hsf-box'), sc=el('div','hsf-sc'); rep.setAttribute('aria-label', tr('Nghe lại','Listen again'));
    let last=ask(); rep.onclick=()=>{ animateOnce(rep,'pulse1'); say(last); }; top.append(cap, rep); box.appendChild(sc); area.append(top, dots, box);
    const tell=(t, spoken)=>{ cap.textContent=t; last=spoken||t; };
    const marks=()=>[...dots.children].forEach((d,i)=>d.classList.toggle('on', i<got.size));
    const draw=()=>{ const w=box.clientWidth, h=box.clientHeight; if(!w || !h) return; const kw=Math.min(w/this.L.w.W, h/this.L.w.H), kn=Math.min(w/this.L.n.W, h/this.L.n.H), o=kw>=kn ? this.L.w : this.L.n, k=Math.max(kw, kn);   /* chọn cảnh cho đồ vật to hơn */ sc.style.width=Math.floor(o.W*k)+'px'; sc.style.height=Math.floor(o.H*k)+'px'; sc.innerHTML=this.back(o, flip); sc.dataset.form=o===this.L.w ? 'w' : 'n';
      Object.entries(o.at).forEach(([id,[x,y]])=>{ const t=this.T[id], b=el('button','hsf-it'+(got.has(id) ? ' got' : ''), `<svg viewBox="0 0 100 100" aria-hidden="true">${this.S[id]}</svg>`); b.dataset.id=id; b.setAttribute('aria-label', tr(t[1], t[2])); b.style.left=(flip ? o.W-x-140 : x)/o.W*100+'%'; b.style.top=y/o.H*100+'%'; b.style.width=140/o.W*100+'%'; b.style.height=140/o.H*100+'%'; b.onclick=()=>hit(id, b); sc.appendChild(b); }); };
    const hit=(id, b)=>{ if(over) return; const t=this.T[id]; animateOnce(b, 'pulse1');
      if(!t[0]){ sfx.tap(); tell(tr(t[1], t[2]), biSay(t[1], t[2])); say(last); return; }
      const fresh=!got.has(id); if(fresh){ got.add(id); sfx.good(); b.classList.add('got'); marks(); } else sfx.tap();
      const L=[tr(t[1]+'.', t[2]+'.'), tr(t[3], t[4])]; tell(tr(t[1]+': ', t[2][0].toUpperCase()+t[2].slice(1)+': ')+L[1], L);
      if(got.size===5 && fresh){ over=true; addStar(); afterSay(L, ()=>{ const e=tr(this.END[0], this.END[1]); tell(e); afterSay(e, ()=>later(()=>{ got=new Set(); flip=!flip; over=false; tell(ask()); marks(); draw(); say(last); }, 2500)); }); }
      else say(L); };
    draw(); later(()=>say(ask()), 400);
    let tm=0; const rs=()=>{ clearTimeout(tm); tm=setTimeout(()=>{ if(sc.isConnected) draw(); }, 120); }; addEventListener('resize', rs); return ()=>{ clearTimeout(tm); removeEventListener('resize', rs); };
  }
};
