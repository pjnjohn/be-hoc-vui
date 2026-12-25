'use strict';
/* =========================================================
   🚦 ĐƯỜNG PHỐ CỦA BÉ (bản 242, TX4) – an toàn giao thông, cửa Khám phá.
   5 nhiệm vụ chạm / kéo: đội mũ và CÀI QUAI · ngồi sau xe máy, ôm chắc · đi ô tô: ghế sau có ghế trẻ em, thắt dây ·
   qua đường: luôn nắm tay người lớn, ở vạch kẻ, khi đèn xanh · ghép 8 biển báo.
   Không có màn để bé tự ước lượng xe xa hay gần. Chọn chưa đúng: nhắc nhẹ, không âm sai, không trừ gì.
   Câu dự đoán nhắm quan niệm sai (mũ không cài quai). Lời có CHỜ DUYỆT (theo Luật 36/2024 – xem trang bố mẹ).
   Hình vẽ bằng SVG (viewBox 400×300), tiền tố CSS sx-.
   ========================================================= */
const SX_SKIN='#f6d2b4', SX_LINE='stroke="#6b5148" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
const SX = {
  svg:(body)=>`<svg class="sx-svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet">${body}</svg>`,
  kid:(x,y,s=1,id='')=>`<g ${id?`id="${id}"`:''} transform="translate(${x} ${y}) scale(${s})"><path d="M-16 40 C-16 22 -9 16 0 16 C9 16 16 22 16 40 Z" fill="#ffb3a7" ${SX_LINE}/><circle cx="0" cy="0" r="16" fill="${SX_SKIN}" ${SX_LINE}/><path d="M-16 -2 C-15 -15 -6 -18 0 -18 C8 -18 16 -13 16 -2 C10 -9 4 -10 0 -10 C-6 -10 -12 -7 -16 -2 Z" fill="#6b4a3a"/><circle cx="-5" cy="1" r="2" fill="#3d3340"/><circle cx="5" cy="1" r="2" fill="#3d3340"/><path d="M-4 8 q4 3 8 0" fill="none" ${SX_LINE}/></g>`,
  adult:(x,y,s=1,id='')=>`<g ${id?`id="${id}"`:''} transform="translate(${x} ${y}) scale(${s})"><path d="M-12 92 L-10 56 L10 56 L12 92 Z" fill="#7b8fb0" ${SX_LINE}/><path d="M-20 60 C-20 34 -12 26 0 26 C12 26 20 34 20 60 Z" fill="#a7c7e7" ${SX_LINE}/><circle cx="0" cy="10" r="13" fill="#f2c9a7" ${SX_LINE}/><path d="M-13 8 C-13 -3 -6 -5 0 -5 C7 -5 13 -2 13 8 C9 3 4 2 0 2 C-5 2 -10 4 -13 8 Z" fill="#4e3a32"/><circle cx="-4" cy="11" r="1.6" fill="#3d3340"/><circle cx="4" cy="11" r="1.6" fill="#3d3340"/><path d="M-3 16 q3 2 6 0" fill="none" ${SX_LINE}/></g>`,
  helmet:(open)=>`<g class="sx-helmet"><path d="M-42 6 C-42 -38 42 -38 42 6 Z" fill="#ff9a76" ${SX_LINE}/><path d="M-30 -8 C-24 -26 0 -30 14 -24" fill="none" stroke="#ffd3c2" stroke-width="5" stroke-linecap="round"/><rect x="-44" y="0" width="88" height="10" rx="5" fill="#e8795a" ${SX_LINE}/>
    ${open ? `<path class="sx-strap" d="M-36 10 L-40 40 M36 10 L40 40" stroke="#5c5c6e" stroke-width="5" stroke-linecap="round"/>`
           : `<path class="sx-strap" d="M-36 10 Q-20 58 0 60 Q20 58 36 10" fill="none" stroke="#5c5c6e" stroke-width="5" stroke-linecap="round"/><rect x="-8" y="54" width="16" height="12" rx="3" fill="#ffd54f" ${SX_LINE}/>`}</g>`,
  hot:(x,y,k,r=30)=>`<circle class="sx-hot" data-k="${k}" cx="${x}" cy="${y}" r="${r}"/>`
};
/* 8 biển báo hay gặp, vẽ đơn giản (kiểu dáng theo QCVN 41, không phải ảnh chụp) */
const SX_SIGNS = [
  {id:'noentry', vi:'Cấm đi ngược chiều', en:'No entry', d:`<circle r="40" fill="#e53935" stroke="#fff" stroke-width="4"/><rect x="-28" y="-8" width="56" height="16" rx="3" fill="#fff"/>`},
  {id:'closed', vi:'Đường cấm', en:'Road closed', d:`<circle r="40" fill="#fff" stroke="#e53935" stroke-width="12"/>`},
  {id:'stop', vi:'Dừng lại', en:'Stop', d:`<polygon points="-17,-40 17,-40 40,-17 40,17 17,40 -17,40 -40,17 -40,-17" fill="#e53935" stroke="#fff" stroke-width="4"/><text y="9" text-anchor="middle" font-size="24" font-weight="900" fill="#fff" font-family="sans-serif">STOP</text>`},
  {id:'children', vi:'Chú ý trẻ em', en:'Children nearby', d:`<polygon points="0,-42 44,36 -44,36" fill="#ffd54f" stroke="#e53935" stroke-width="6" stroke-linejoin="round"/><circle cx="-9" cy="-4" r="5" fill="#222"/><path d="M-9 1 L-9 18 M-9 8 L-17 14 M-9 8 L-1 13 M-9 18 L-15 28 M-9 18 L-3 28" stroke="#222" stroke-width="4" stroke-linecap="round"/><circle cx="11" cy="2" r="4" fill="#222"/><path d="M11 6 L11 20 M11 12 L4 16 M11 12 L18 16 M11 20 L6 28 M11 20 L16 28" stroke="#222" stroke-width="3.4" stroke-linecap="round"/>`},
  {id:'lights', vi:'Có đèn tín hiệu', en:'Traffic lights ahead', d:`<polygon points="0,-42 44,36 -44,36" fill="#ffd54f" stroke="#e53935" stroke-width="6" stroke-linejoin="round"/><rect x="-8" y="-20" width="16" height="44" rx="4" fill="#222"/><circle cy="-11" r="4.5" fill="#e53935"/><circle cy="2" r="4.5" fill="#ffd54f"/><circle cy="15" r="4.5" fill="#43a047"/>`},
  {id:'crossing', vi:'Chỗ người đi bộ qua đường', en:'Pedestrian crossing', d:`<rect x="-40" y="-40" width="80" height="80" rx="6" fill="#1e63b5"/><polygon points="0,-32 32,28 -32,28" fill="#fff"/><path d="M-22 22 h44 M-18 14 h36" stroke="#1e63b5" stroke-width="3"/><circle cx="2" cy="-12" r="4" fill="#222"/><path d="M2 -8 L0 6 M0 6 L-6 14 M0 6 L6 14 M1 -4 L-7 2 M1 -4 L8 0" stroke="#222" stroke-width="3.4" stroke-linecap="round"/>`},
  {id:'hospital', vi:'Bệnh viện', en:'Hospital', d:`<rect x="-40" y="-40" width="80" height="80" rx="6" fill="#1e63b5"/><rect x="-26" y="-26" width="52" height="52" rx="4" fill="#fff"/><rect x="-6" y="-18" width="12" height="36" fill="#e53935"/><rect x="-18" y="-6" width="36" height="12" fill="#e53935"/>`},
  {id:'bus', vi:'Trạm xe buýt', en:'Bus stop', d:`<rect x="-40" y="-40" width="80" height="80" rx="6" fill="#1e63b5"/><rect x="-26" y="-20" width="52" height="34" rx="6" fill="#fff"/><rect x="-20" y="-14" width="40" height="12" rx="2" fill="#1e63b5"/><circle cx="-14" cy="18" r="6" fill="#fff"/><circle cx="14" cy="18" r="6" fill="#fff"/>`}
];
const SX_SCENES = [
  {id:'helmet', ic:'⛑️', vi:'Đội mũ bảo hiểm', en:'Wear a helmet'},
  {id:'moto', ic:'🛵', vi:'Ngồi xe máy', en:'Riding a motorbike'},
  {id:'car', ic:'🚗', vi:'Đi ô tô', en:'Riding in a car'},
  {id:'cross', ic:'🚸', vi:'Qua đường', en:'Crossing the road'},
  {id:'signs', ic:'🚏', vi:'Biển báo', en:'Road signs'}
];
/* bản 336 (DT3): khung nhìn khi máy dọc [x,y,w], bảng tỉ lệ 0,9; bước 2 của Đội mũ nhìn gần hơn */
const SX_TALL = {helmet:[35,-50,330], moto:[70,8,260], car:[68,4,264], cross:[32,-52,360], signs:[50,6,260]};
function startStreet(stage){
  return Mini.run(stage, 'street', SX_SCENES, ctx=>{
    const sc=ctx.sc, s0=session, alive=()=>session===s0 && stage.isConnected; stage.__helmet=null;
    const root=el('div','mg sx-game'), wrap=el('div','mg-wrap'), board=el('div','mg-board sx-board sx-'+sc.id), tray=el('div','mg-tray sx-tray');
    root.append(Mini.head(ctx, `${sc.ic} ${tr(sc.vi, sc.en)}`), wrap, tray); wrap.appendChild(board); stage.appendChild(root);
    let vb=SX_TALL[sc.id]; ctx.off.push(Mini.fit(wrap, board, 4/3, {tall:.9})); const view=Mini.tallView(board, .9, ()=>vb);
    const T=(vi,en)=>tr(vi,en);
    const draw=(body, v)=>{ vb=v||SX_TALL[sc.id]; board.innerHTML=SX.svg(Mini.bleed(body)); view(); return board.querySelector('svg'); };
    const $s=q=>board.querySelector(q);
    const nudge=(node, vi, en)=>{ if(node){ node.classList.remove('sx-wob'); requestAnimationFrame(()=>node.classList.add('sx-wob')); } say(T(vi,en)); };   // chưa đúng: nhắc nhẹ, không âm sai
    const btn=(html, k)=>{ const b=el('button','mg-item sx-opt', html); b.dataset.k=k; tray.appendChild(b); return b; };
    const hotTap=(k, fn)=>{ board.querySelectorAll('.sx-hot').forEach(h=>h.addEventListener('click', ()=>fn(h.dataset.k, h))); };
    const tapHot=k=>{ const h=board.querySelector(`.sx-hot[data-k="${k}"]`); if(h) h.dispatchEvent(new MouseEvent('click', {bubbles:true})); };
    /* câu dự đoán: 2 lựa chọn, chọn gì cũng được xem thí nghiệm rồi nghe giải thích (không chấm) */
    const predict=(q, opts, show)=>new Promise(done=>{ tray.innerHTML=''; say(q);
      opts.forEach(([t,k])=>{ const b=btn(t, k); b.onclick=async()=>{ if(tray.__busy) return; tray.__busy=true; sfx.tap(); tray.innerHTML=''; await show(k); tray.__busy=false; done(); }; });
      stage.__step=async()=>{ const b=tray.querySelector('.sx-opt'); if(b) b.click(); }; });
    const steps={
      /* ⛑️ mũ: thí nghiệm quả trứng, rồi đội mũ cho bé và chạm cài quai */
      helmet:[
        ()=>{ draw(`<rect x="0" y="230" width="400" height="70" fill="#d7ccc8"/>
            <g class="sx-egg" transform="translate(120 200)"><ellipse cx="0" cy="0" rx="34" ry="44" fill="#fff8ec" ${SX_LINE}/><circle cx="-10" cy="-2" r="3" fill="#3d3340"/><circle cx="10" cy="-2" r="3" fill="#3d3340"/><path d="M-6 10 q6 5 12 0" fill="none" ${SX_LINE}/><g class="sx-eh loose" transform="translate(0 -30) scale(.8)">${SX.helmet(true)}</g></g>
            <g class="sx-egg" transform="translate(280 200)"><ellipse cx="0" cy="0" rx="34" ry="44" fill="#fff8ec" ${SX_LINE}/><circle cx="-10" cy="-2" r="3" fill="#3d3340"/><circle cx="10" cy="-2" r="3" fill="#3d3340"/><path d="M-6 10 q6 5 12 0" fill="none" ${SX_LINE}/><g class="sx-eh" transform="translate(0 -30) scale(.8)">${SX.helmet(false)}</g></g>
            <text x="120" y="290" text-anchor="middle" class="sx-lab">${T('chưa cài quai','strap open')}</text><text x="280" y="290" text-anchor="middle" class="sx-lab">${T('đã cài quai','strap buckled')}</text>`);
          return predict(T('Mũ chưa cài quai có giữ được đầu khi ngã không?','If the strap is not buckled, will the helmet stay on in a fall?'),
            [[T('👍 Có','👍 Yes'),'yes'],[T('👎 Không','👎 No'),'no']],
            async k=>{ board.querySelectorAll('.sx-egg').forEach(g=>g.classList.add('tip')); sfx.whoosh(); await mwait(1300);
              await say(T('Mũ chưa cài quai bị tuột ra rồi. Cài quai thì mũ mới giữ được đầu nhé!','The unbuckled helmet fell off. Buckle the strap so it stays on!')); }); },   // CHỜ DUYỆT
        ()=>new Promise(done=>{ draw(`<rect x="0" y="0" width="400" height="300" fill="#e3f2fd"/>${SX.kid(200,150,3.2,'sxKid')}<g id="sxHat" transform="translate(200 104) scale(1.25)" opacity="0"></g>${SX.hot(200,85,'head',70)}`, [70,12,260]);
          tray.innerHTML=''; const it=el('div','mg-item sx-hatitem', `<svg viewBox="-50 -45 100 100" class="sx-mini">${SX.helmet(true)}</svg>`); tray.appendChild(it);
          say(T('Bé đội mũ bảo hiểm lên đầu nào!','Put the helmet on!'));
          let on=false, buckled=false; stage.__helmet=()=>({on, buckled});
          const hat=$s('#sxHat');
          const putOn=()=>{ if(on) return; on=true; it.remove(); sfx.drop(); hat.innerHTML=SX.helmet(true)+SX.hot(0,34,'strap',30).replace('class="sx-hot"','class="sx-hot sx-strapHot"'); hat.setAttribute('opacity','1');
            say(T('Mũ còn lỏng. Bé chạm vào quai để cài quai nhé!','It is still loose. Tap the strap to buckle it!'));   // bạn đồng hành nhắc nhẹ
            hat.querySelector('.sx-strapHot').addEventListener('click', ()=>{ if(buckled) return; buckled=true; tone(1200,0.06,'triangle',0,0.06); tone(1600,0.06,'triangle',0.05,0.05);
              hat.innerHTML=SX.helmet(false); burstAt(hat, 8); say(T('Tách! Quai đã cài chắc rồi. Giỏi quá!','Click! The strap is buckled!')); later(done, 1400); });
            stage.__step=async()=>tapHot('strap'); };
          Mini.drag(it, {targets:()=>[$s('.sx-hot[data-k="head"]')], onOk:putOn, onMiss:()=>{}}); it.onclick=putOn;
          $s('.sx-hot[data-k="head"]').addEventListener('click', ()=>{ if(!on) putOn(); });
          stage.__step=async()=>putOn(); })
      ],
      /* 🛵 xe máy: ngồi sau người lớn, ôm chắc */
      moto:[
        ()=>new Promise(done=>{ draw(`<rect x="0" y="240" width="400" height="60" fill="#cfd8dc"/>
            <g transform="translate(200 200)"><circle cx="-90" cy="40" r="28" fill="#4a4a5a" ${SX_LINE}/><circle cx="90" cy="40" r="28" fill="#4a4a5a" ${SX_LINE}/><path d="M-110 20 C-100 -10 -40 -10 -20 0 L60 0 L100 -30 L110 -24 L80 14 Z" fill="#81c784" ${SX_LINE}/><rect x="-70" y="-14" width="110" height="16" rx="8" fill="#5d4037"/></g>
            ${SX.adult(212,92,1,'sxDriver')}<g id="sxKidM"></g>
            ${SX.hot(285,160,'front',32)}${SX.hot(150,160,'back',32)}${SX.hot(160,70,'stand',30)}
            <text x="285" y="214" text-anchor="middle" class="sx-lab">${T('phía trước','in front')}</text><text x="150" y="214" text-anchor="middle" class="sx-lab">${T('phía sau','behind')}</text><text x="160" y="30" text-anchor="middle" class="sx-lab">${T('đứng','standing')}</text>`);
          tray.innerHTML=''; say(T('Bé ngồi ở đâu trên xe máy cho an toàn? Bé chạm vào chỗ ngồi nhé!','Where is it safe to sit on a motorbike? Tap a spot!'));
          let ok=false;
          hotTap('', (k, h)=>{ if(ok) return;
            if(k!=='back') return nudge(h, k==='front' ? 'Ngồi phía trước dễ bị ngã và che tầm nhìn của người lái. Bé thử chỗ khác nhé!' : 'Đứng trên xe rất dễ ngã. Bé thử chỗ khác nhé!',
                                          k==='front' ? 'In front you can fall and block the rider. Try another spot!' : 'Standing is easy to fall. Try another spot!');
            ok=true; sfx.drop(); $s('#sxKidM').innerHTML=`<g transform="translate(150 118)">${SX.kid(0,0,1.1)}<g transform="translate(0 -14) scale(.42)">${SX.helmet(false)}</g></g>`;
            say(T('Đúng rồi, ngồi phía sau người lớn, đội mũ cài quai. Giờ bé ôm chắc nhé!','Yes, behind the grown-up, helmet buckled. Now hold on tight!'));
            tray.innerHTML=''; const b=btn(T('🤗 Ôm chắc','🤗 Hold on tight'),'hug');
            b.onclick=()=>{ sfx.pop(); $s('#sxKidM').classList.add('sx-hug'); say(T('Ôm chắc rồi. Đi thôi!','Holding tight. Let\'s go!')); later(done, 1300); };
            stage.__step=async()=>b.click(); });
          stage.__step=async()=>tapHot('back'); })
      ],
      /* 🚗 ô tô: ghế sau, có ghế trẻ em, thắt dây */
      car:[
        ()=>new Promise(done=>{ draw(`<rect x="0" y="0" width="400" height="300" fill="#e8eef3"/>
            <rect x="110" y="10" width="180" height="280" rx="60" fill="#90caf9" ${SX_LINE}/><rect x="128" y="40" width="144" height="40" rx="14" fill="#e3f2fd" ${SX_LINE}/>
            <rect x="130" y="96" width="60" height="60" rx="12" fill="#b0bec5" ${SX_LINE}/><rect x="210" y="96" width="60" height="60" rx="12" fill="#b0bec5" ${SX_LINE}/>
            <rect x="130" y="180" width="60" height="70" rx="12" fill="#b0bec5" ${SX_LINE}/><rect x="210" y="180" width="60" height="70" rx="12" fill="#b0bec5" ${SX_LINE}/>
            <rect x="140" y="188" width="40" height="54" rx="10" fill="#ffb74d" ${SX_LINE}/><text x="160" y="270" text-anchor="middle" class="sx-lab">${T('ghế trẻ em','child seat')}</text>
            <circle cx="160" cy="126" r="16" fill="#f2c9a7" ${SX_LINE}/><text x="160" y="92" text-anchor="middle" class="sx-lab">${T('người lái','driver')}</text><g id="sxKidC"></g>
            ${SX.hot(240,126,'front',30)}${SX.hot(160,215,'childseat',30)}${SX.hot(240,215,'back',30)}`);
          tray.innerHTML=''; say(T('Đi ô tô, bé ngồi ở đâu? Bé chạm vào một chỗ nhé!','Where do you sit in the car? Tap a seat!'));
          let ok=false;
          hotTap('', (k, h)=>{ if(ok) return;
            if(k==='front') return nudge(h, 'Bé dưới 10 tuổi và thấp hơn 1 mét 35 không ngồi ghế trước. Bé thử chỗ khác nhé!', 'Under 10 and under 1.35 m: not in the front. Try another seat!');
            if(k==='back') return nudge(h, 'Ghế sau thì đúng rồi, nhưng bé còn nhỏ nên cần ghế trẻ em. Bé thử chỗ khác nhé!', 'Back seat is right, but you need a child seat. Try again!');
            ok=true; sfx.drop(); $s('#sxKidC').innerHTML=`<g transform="translate(160 200) scale(.8)">${SX.kid(0,0,1)}</g><path class="sx-belt" d="M144 196 L176 236" stroke="#5c5c6e" stroke-width="5" stroke-linecap="round" opacity=".25"/>`+SX.hot(160,215,'belt',30);
            say(T('Đúng rồi! Giờ bé thắt dây an toàn nhé!','Right! Now buckle your seat belt!'));   // CHỜ DUYỆT
            $s('.sx-hot[data-k="belt"]').addEventListener('click', ()=>{ const b=$s('.sx-belt'); if(!b || b.getAttribute('opacity')==='1') return; b.setAttribute('opacity','1'); tone(1200,0.06,'triangle',0,0.06);
              say(T('Tách! Dây an toàn đã thắt. Bé ngồi yên suốt đường đi nhé!','Click! Belt on. Sit still the whole ride!')); later(done, 1400); });
            stage.__step=async()=>tapHot('belt'); });
          stage.__step=async()=>tapHot('childseat'); })
      ],
      /* 🚸 qua đường: vạch kẻ → nắm tay → chờ đèn xanh (không có màn ước lượng xe) */
      cross:[
        ()=>new Promise(done=>{ draw(`<rect x="0" y="0" width="400" height="300" fill="#e8f0e8"/><rect x="0" y="90" width="400" height="120" fill="#9e9e9e"/>
            <g id="sxZebra">${[0,1,2,3,4,5].map(i=>`<rect x="${248+i*0}" y="${96+i*19}" width="64" height="11" fill="#fff"/>`).join('')}</g>
            <rect x="0" y="210" width="400" height="90" fill="#d7ccc8"/><rect x="0" y="0" width="400" height="90" fill="#d7ccc8"/>
            <g transform="translate(350 20)"><rect x="0" y="0" width="34" height="62" rx="6" fill="#333"/><g id="sxManR"><circle cx="17" cy="16" r="11" fill="#e53935"/></g><g id="sxManG" opacity=".2"><circle cx="17" cy="44" r="11" fill="#43a047"/></g></g>
            <rect x="40" y="110" width="70" height="40" rx="10" fill="#ef9a9a" ${SX_LINE}/><rect x="150" y="160" width="60" height="34" rx="10" fill="#fff59d" ${SX_LINE}/>
            <g id="sxPair" transform="translate(0 0)">${SX.adult(60,200,.95,'sxMom')}${SX.kid(96,250,1.05)}<path id="sxHand" d="M74 244 L86 252" stroke="#6b5148" stroke-width="4" stroke-linecap="round" opacity="0"/></g>
            ${SX.hot(280,250,'zebra',34)}${SX.hot(170,250,'mid',34)}
            <text x="280" y="296" text-anchor="middle" class="sx-lab">${T('vạch kẻ đường','zebra crossing')}</text><text x="170" y="296" text-anchor="middle" class="sx-lab">${T('giữa đường','middle of road')}</text>`);
          tray.innerHTML=''; say(T('Mình qua đường ở đâu nhỉ? Bé chạm vào chỗ qua đường nhé!','Where do we cross? Tap the place!'));
          let at=false, hand=false, green=false, gone=false;
          const light=()=>{ if(!alive() || gone) return; green=!green; $s('#sxManG').setAttribute('opacity', green?'1':'.2'); $s('#sxManR').setAttribute('opacity', green?'.2':'1'); later(light, green ? 5000 : 2600); };
          later(light, 2600);
          hotTap('', (k, h)=>{ if(at) return;
            if(k==='mid') return nudge(h, 'Qua giữa đường rất nguy hiểm. Mình đi tới vạch kẻ đường nhé!', 'Crossing anywhere is dangerous. Let\'s go to the zebra crossing!');
            at=true; sfx.drop(); $s('#sxPair').setAttribute('transform','translate(200 0)'); board.querySelectorAll('.sx-hot').forEach(x=>x.remove());
            say(T('Đến vạch kẻ rồi. Bé nắm tay người lớn nhé!','We are at the crossing. Hold the grown-up\'s hand!'));
            tray.innerHTML=''; const bh=btn(T('🤝 Nắm tay','🤝 Hold hands'),'hand');
            bh.onclick=()=>{ if(hand) return; hand=true; sfx.pop(); $s('#sxHand').setAttribute('opacity','1'); bh.remove();
              say(T('Nắm tay chặt rồi. Mình chờ đèn xanh cho người đi bộ nhé!','Holding hands. Wait for the green walking light!'));
              const bw=btn(T('🚶 Qua đường','🚶 Cross'),'walk');
              bw.onclick=()=>{ if(gone) return; if(!green) return nudge($s('#sxManR'), 'Đèn đỏ rồi, mình đứng chờ đèn xanh nhé!', 'It is red. Let\'s wait for green!');
                gone=true; sfx.whoosh(); $s('#sxPair').classList.add('sx-walk'); say(T('Đèn xanh, nhìn trước nhìn sau, nắm tay đi qua nào!','Green! Look both ways and cross together!')); later(done, 1800); };
              stage.__step=async()=>{ for(let i=0;i<40 && !green;i++) await mwait(200); bw.click(); }; };
            stage.__step=async()=>bh.click(); });
          stage.__step=async()=>tapHot('zebra'); })
      ],
      /* 🚏 biển báo: 2 lượt × 4 biển – chạm biển rồi chạm nghĩa (hay ngược lại) */
      signs:[0,1].map(r=>()=>new Promise(done=>{
        const S=SX_SIGNS.slice(r*4, r*4+4), pos=[[70,110],[160,110],[250,110],[340,110]];
        draw(`<rect x="0" y="0" width="400" height="300" fill="#eef5f0"/>`+S.map((g,i)=>`<g class="sx-sp i${i}"><g class="sx-sign" data-k="${g.id}" transform="translate(${pos[i][0]} ${pos[i][1]})"><rect x="-4" y="40" width="8" height="70" fill="#9e9e9e"/>${g.d}<circle class="sx-hot" data-k="${g.id}" r="44"/></g></g>`).join(''));
        tray.innerHTML=''; shuffle(S.slice()).forEach(g=>{ const b=btn(tr(g.vi,g.en), g.id); b.classList.add('sx-mean'); });
        say(T('Bé ghép biển báo với ý nghĩa nhé! Chạm một biển rồi chạm ý nghĩa.','Match each sign with its meaning! Tap a sign, then a meaning.'));
        let pickS=null, pickM=null, n=0;
        const check=()=>{ if(!pickS || !pickM) return; const a=pickS, b=pickM; pickS=pickM=null;
          board.querySelectorAll('.sx-sign').forEach(x=>x.classList.remove('on')); tray.querySelectorAll('.sx-mean').forEach(x=>x.classList.remove('on'));
          if(a.dataset.k!==b.dataset.k){ nudge(a, 'Chưa khớp, bé thử lại nhé!', 'Not a match yet, try again!'); return; }
          const g=SX_SIGNS.find(x=>x.id===a.dataset.k); a.classList.add('done'); b.disabled=true; b.classList.add('done'); sfx.pop(); burstAt(b, 6); say(tr(g.vi, g.en));
          if(++n===S.length) later(done, 1400); };
        board.querySelectorAll('.sx-sign').forEach(g=>g.addEventListener('click', ()=>{ if(g.classList.contains('done')) return; board.querySelectorAll('.sx-sign').forEach(x=>x.classList.remove('on')); g.classList.add('on'); pickS=g; check(); }));
        tray.querySelectorAll('.sx-mean').forEach(b=>b.addEventListener('click', ()=>{ if(b.disabled) return; tray.querySelectorAll('.sx-mean').forEach(x=>x.classList.remove('on')); b.classList.add('on'); pickM=b; check(); }));
        stage.__step=async()=>{ for(const g of S){ const s=board.querySelector(`.sx-sign[data-k="${g.id}"]`); if(s.classList.contains('done')) continue;
          s.dispatchEvent(new MouseEvent('click',{bubbles:true})); tray.querySelector(`.sx-mean[data-k="${g.id}"]`).click(); await mwait(150); } }; }))
    };
    const L=steps[sc.id], from = ctx.prog && ctx.prog.step ? Math.min(ctx.prog.step, L.length-1) : 0;
    (async()=>{
      await mwait(300);
      for(let i=from;i<L.length;i++){ if(!alive()) return; ctx.save({step:i}); await L[i](); if(!alive()) return; }
      tray.innerHTML=''; stage.__step=null;
      const D={helmet:['Đi xe máy, xe đạp điện luôn đội mũ và cài quai bé nhé!','Always wear a helmet and buckle it!'],
               moto:['Ngồi sau người lớn, đội mũ, ôm chắc!','Sit behind, helmet on, hold tight!'],
               car:['Ghế sau, ghế trẻ em, thắt dây an toàn!','Back seat, child seat, belt on!'],
               cross:['Qua đường luôn nắm tay người lớn, đi ở vạch kẻ khi đèn xanh!','Always hold hands and cross at the zebra on green!'],
               signs:['Bé biết thêm 8 biển báo rồi!','You know 8 road signs now!']}[sc.id];   // CHỜ DUYỆT
      ctx.done(tr(D[0], D[1]));
    })();
    stage.__auto=async()=>{ for(let g=0; g<60 && !stage.querySelector('.mg-done'); g++){ if(stage.__step){ const f=stage.__step; stage.__step=null; await f(); } await mwait(250); } };
  });
}
GAMES.street = {ic:'🚦', vi:'Đường phố của bé', en:'Street safety', bg:'#7fb6a0', start:startStreet, mascot:false};
