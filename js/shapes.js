'use strict';
/* =========================================================
   6. MÀU SẮC & HÌNH KHỐI
   ========================================================= */
/* bố cục 2026-12-14 (1c): lưới học màu/hình lấp vùng – ô vuông to nhất vừa một màn (Mini.cardGrid), không cuộn */
function fitLearnGrid(area, g){ area.classList.remove('scroll'); area.classList.add('lg-fit'); g.classList.add('fitg'); Mini.cardGrid(area, g); }
function learnColors(area){
  area.classList.add('scroll');
  const g=el('div','grid pics');
  SCOLORS.forEach((c,i)=>{
    const b=el('button','cell',`<span class="blob a-jelly" style="background:${c[0]};animation-delay:${-i*0.17}s"></span><span class="pn">${colorName(c)}</span>`);
    b.style.animationDelay=(i*0.04)+'s';
    b.onclick=()=>{
      animateOnce(b,'tapjump');
      zoomCard(`<div class="em a-jelly" style="color:${c[0]}">⬤</div><div class="word" style="color:${c[0]}">${colorName(c)}</div><div class="em ${animOf(c[3])}" style="font-size:min(12vh,90px)">${c[3]}</div>`,
        tr(`Màu ${c[1]}. Màu ${c[1]} như ${c[4]}.`, `${c[2]}. ${c[2]} like ${c[5]}.`));
    };
    g.appendChild(b);
  });
  area.appendChild(g); fitLearnGrid(area, g);
}
function learnShapes(area){
  area.classList.add('scroll');
  const g=el('div','grid pics');
  SHAPES.forEach((s,i)=>{
    const col=SCOLORS[i%SCOLORS.length][0];
    const b=el('button','cell',`<span class="a-jelly" style="display:block;width:62%;height:62%;animation-delay:${-i*0.2}s">${shapeSVG(s[0],col)}</span><span class="pn">${shapeName(s)}</span>`);
    b.style.animationDelay=(i*0.04)+'s';
    b.onclick=()=>{
      animateOnce(b,'tapjump');
      zoomCard(`<div class="a-spin" style="display:inline-block">${shapeSVG(s[0],col)}</div><div class="word">${shapeName(s)}</div><div class="em ${animOf(s[3])}" style="font-size:min(12vh,90px)">${s[3]}</div>`,
        tr(`${s[1]}. Giống ${s[4]}.`, `A ${s[2]}. Like ${s[5]}.`));
    };
    g.appendChild(b);
  });
  area.appendChild(g); fitLearnGrid(area, g);
}
function quizShapes(area){
  const colorOf=id=>SCOLORS.find(c=>c[0]===id);
  const shapeOf=id=>SHAPES.find(s=>s[0]===id);
  quiz(area, {
    pickTarget: r => ({mode: r<4 ? 'color' : r<8 ? 'shape' : 'both', s:pick(SHAPES)[0], c:pick(SCOLORS)[0]}),
    key: t => t.mode==='color' ? t.c : t.mode==='shape' ? t.s : t.s+t.c,
    label: t => t.mode==='color' ? tr('Màu ','Color ')+colorName(colorOf(t.c)) : shapeName(shapeOf(t.s)),
    options: (t, r) => {
      const n = r<10 ? 3 : 4, out=[{s:t.s,c:t.c}];
      const oc=shuffle(SCOLORS.map(c=>c[0]).filter(c=>c!==t.c)), os=shuffle(SHAPES.map(s=>s[0]).filter(s=>s!==t.s));
      for(let i=0;out.length<n;i++){
        if(t.mode==='color') out.push({s:pick(SHAPES)[0], c:oc[i]});
        else if(t.mode==='shape') out.push({s:os[i], c:pick(SCOLORS)[0]});
        else out.push(i===0?{s:t.s,c:oc[0]} : i===1?{s:os[0],c:t.c} : {s:os[i],c:oc[i]});
      }
      return shuffle(out);
    },
    same: (o,t) => t.mode==='color' ? o.c===t.c : t.mode==='shape' ? o.s===t.s : (o.s===t.s && o.c===t.c),
    renderChoice: o => shapeSVG(o.s, o.c),
    renderPrompt: (box,t) => {
      box.append(el('div','hint', t.mode==='shape' ? '🔷' : '🎨'));
      box.append(el('div','ask', t.mode==='color' ? tr('Tìm màu','Find the color') : tr('Tìm hình','Find the shape')));
    },
    onRight: (box,t,b) => { box.innerHTML=''; const d=el('div','hint a-spin'); d.style.width=d.style.height='min(16vh,130px)'; d.innerHTML=shapeSVG(t.s,t.c); box.appendChild(d); },
    askText: t => {
      const c=colorName(colorOf(t.c)), s=shapeName(shapeOf(t.s));
      if(t.mode==='color') return tr(`Bé tìm màu ${c}`, `Find something ${c}`);
      if(t.mode==='shape') return tr(`Bé tìm ${s}`, `Find the ${s}`);
      return tr(`Bé tìm ${s} màu ${c}`, `Find the ${c} ${s}`);
    },
    rightText: t => {
      const c=colorName(colorOf(t.c)), s=shapeName(shapeOf(t.s));
      return tr(`${praise()} ${s} màu ${c}.`, `${praise()} A ${c} ${s}.`);
    },
    wrongText: o => tr(`Đây là ${shapeName(shapeOf(o.s))} màu ${colorName(colorOf(o.c))}. Bé thử lại nhé!`, `That is a ${colorName(colorOf(o.c))} ${shapeName(shapeOf(o.s))}. Try again!`)
  });
}
/* ---------- 🖼️ MK3 (bản 302): Xếp tranh bằng hình. Khung 400×300; tranh = [[hình, x, y, cỡ, xoay ×45°, màu], …]; lưu 'xtr' = {cur, L:[{i: gợi ý, p}]} trong kho mini, tối đa 6 tranh. Lời: CHỜ DUYỆT ---------- */
const XTR_SH = ['circle','square','triangle','rect'], XTR_SZ = [36,56,84,120,160], XTR_MAX = 30;
const XTR_IDEA = [
  ['house','🏠','Ngôi nhà','A house',[[1,200,195,3,0],[2,200,85,4,0],[3,200,225,0,2],[0,330,60,1,0]]],
  ['train','🚂','Con tàu','A train',[[1,110,165,3,0],[3,235,185,4,0],[3,290,110,1,2],[0,105,248,1,0],[0,200,248,1,0],[0,290,248,1,0]]],
  ['fish','🐟','Con cá','A fish',[[0,180,150,4,0],[2,300,150,3,6],[0,140,130,0,0]]],
  ['flower','🌸','Bông hoa','A flower',[[0,200,50,2,0],[0,150,95,2,0],[0,250,95,2,0],[0,200,140,2,0],[0,200,95,1,0],[3,200,225,3,2]]],
  ['robot','🤖','Rô-bốt','A robot',[[1,200,62,2,0],[1,200,165,3,0],[3,112,150,2,2],[3,288,150,2,2],[3,172,258,2,2],[3,228,258,2,2]]],
  ['free','✨','Tự nghĩ','My own idea',[]]
];
const xtrName = i => shapeName(SHAPES.find(s=>s[0]===XTR_SH[i]));
const xtrPiece = (p, k, fill) => `<g class="xtr-p" data-k="${k}" transform="translate(${p[1]} ${p[2]}) rotate(${p[4]*45}) scale(${XTR_SZ[p[3]]/100}) translate(-50 -50)" fill="${fill || SCOLORS[p[5]][0]}" stroke="rgba(60,50,90,.35)" stroke-width="3">${SHAPE_SVG[XTR_SH[p[0]]]}</g>`;
function xtrBook(){ const b=Mini.get('xtr', null), n=v=>Number.isFinite(v); if(!b || !Array.isArray(b.L)) return {cur:0, L:[]};
  const L=b.L.slice(0,6).filter(t=>t && Array.isArray(t.p)).map(t=>({i:XTR_IDEA.some(x=>x[0]===t.i) ? t.i : 'free', p:t.p.filter(p=>Array.isArray(p) && p.every(n) && XTR_SH[p[0]] && XTR_SZ[p[3]] && SCOLORS[p[5]]).slice(0,XTR_MAX)})); return {cur:Math.max(0, Math.min(b.cur|0, L.length-1)), L}; }
function xtrMake(area){
  const root=el('div','xtr'), ideas=el('div','xtr-row ideas'), shapes=el('div','xtr-row shapes'), box=el('div','xtr-box'), tools=el('div','xtr-row tools'); root.append(ideas, shapes, box, tools); area.appendChild(root);
  const B=xtrBook(); if(!B.L.length) B.L.push({i:'free', p:[]}); let T=B.L[B.cur], sel=-1, gal=false, gone=null, ghost=null;
  const keep=()=>Mini.set('xtr', {cur:B.cur, L:B.L.map(t=>({i:t.i, p:t.p.map(p=>p.map(Math.round))}))});
  const idea=()=>XTR_IDEA.find(x=>x[0]===T.i), btn=(cls, h, name, fn)=>{ const b=el('button',cls,h); b.setAttribute('aria-label', name); if(fn) b.onclick=()=>{ sfx.tap(); fn(b); }; return b; };
  const thumb=t=>`<svg viewBox="0 0 400 300" aria-hidden="true">${t.p.map((p,k)=>xtrPiece(p,k)).join('')}</svg>`;
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'); svg.setAttribute('viewBox','0 0 400 300'); svg.setAttribute('class','xtr-svg');
  function draw(){ svg.innerHTML=`<rect x="1" y="1" width="398" height="298" rx="18" class="xtr-bg"/><g opacity=".22" pointer-events="none">${idea()[4].map(p=>xtrPiece(p,-1,'#8a86a8')).join('')}</g>`+T.p.map((p,k)=>xtrPiece(p,k)).join('')+(T.p[sel] ? `<circle class="xtr-sel" cx="${T.p[sel][1]}" cy="${T.p[sel][2]}" r="${XTR_SZ[T.p[sel][3]]*.66}"/>` : '');
    root.classList.toggle('has-sel', !!T.p[sel]); tools.querySelectorAll('button').forEach(b=>{ b.style.opacity=T.p[sel] ? 1 : .45; b.setAttribute('aria-disabled', !T.p[sel]); }); }
  const pt=e=>{ const q=new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [Math.max(10, Math.min(390, q.x)), Math.max(10, Math.min(290, q.y))]; };
  const add=(i, x, y)=>{ if(T.p.length>=XTR_MAX){ say(tr('Khung đầy rồi. Bé bỏ bớt một hình nhé!','The frame is full. Take one shape away first!')); return; } T.p.push([i, x, y, 2, 0, [4,1,0,3][i]]); sel=T.p.length-1; keep(); draw(); say(xtrName(i)); };
  svg.onpointerdown=e=>{ const g=e.target.closest('.xtr-p'), k=g ? +g.dataset.k : -1; e.preventDefault(); if(k<0){ sel=-1; draw(); return; }
    const was=sel===k, p=T.p[k], s=pt(e), o=[p[1],p[2]]; let far=0; sel=k; draw(); try{ svg.setPointerCapture(e.pointerId); }catch(_){}
    svg.onpointermove=v=>{ const q=pt(v); far=Math.max(far, Math.hypot(q[0]-s[0], q[1]-s[1])); if(far<5) return; p[1]=Math.max(10, Math.min(390, o[0]+q[0]-s[0])); p[2]=Math.max(10, Math.min(290, o[1]+q[1]-s[1])); draw(); };
    svg.onpointerup=svg.onpointercancel=()=>{ svg.onpointermove=svg.onpointerup=svg.onpointercancel=null; if(far<5){ if(was){ p[4]=(p[4]+1)%8; sfx.tap(); draw(); } say(xtrName(p[0])); } keep(); }; };
  XTR_SH.forEach((id,i)=>{ const b=btn('xtr-b', shapeSVG(id, SCOLORS[[4,1,0,3][i]][0], false), xtrName(i)); b.dataset.s=i;
    b.onclick=e=>{ if(e.detail===0 && !gal){ add(i, 200, 150); } };   // bàn phím, trình đọc màn hình
    b.onpointerdown=e=>{ if(gal) return; e.preventDefault(); const x0=e.clientX, y0=e.clientY; let far=0; try{ b.setPointerCapture(e.pointerId); }catch(_){}
      const end=v=>{ b.onpointermove=b.onpointerup=b.onpointercancel=null; if(ghost){ ghost.remove(); ghost=null; } if(v.type==='pointercancel') return; const r=svg.getBoundingClientRect(), n=T.p.length;
        if(far<10) add(i, 130+(n*47)%150, 100+(n*31)%110); else if(v.clientX>r.left && v.clientX<r.right && v.clientY>r.top && v.clientY<r.bottom) add(i, ...pt(v)); };
      b.onpointermove=v=>{ far=Math.max(far, Math.hypot(v.clientX-x0, v.clientY-y0)); if(far<10) return; if(!ghost){ ghost=el('div','xtr-ghost', b.innerHTML); document.body.appendChild(ghost); } ghost.style.transform=`translate(${v.clientX-36}px,${v.clientY-36}px)`; }; b.onpointerup=b.onpointercancel=end; };
    shapes.appendChild(b); });
  const act=fn=>()=>{ const p=T.p[sel]; if(!p || gal) return; fn(p); keep(); draw(); };
  const size=d=>act(p=>{ p[3]=Math.max(0, Math.min(XTR_SZ.length-1, p[3]+d)); });
  [['turn','🔄',tr('Xoay','Turn'),act(p=>{ p[4]=(p[4]+1)%8; })],['small','➖',tr('Nhỏ lại','Smaller'),size(-1)],['big','➕',tr('To lên','Bigger'),size(1)],['del','🗑️',tr('Bỏ hình này','Take it away'),act(()=>{ T.p.splice(sel,1); sel=-1; })]].forEach(x=>{ const b=btn('xtr-b',x[1],x[2],x[3]); b.dataset.t=x[0]; tools.appendChild(b); });
  SCOLORS.forEach((c,i)=>{ const b=btn('xtr-b col',`<i style="background:${c[0]}"></i>`, colorName(c), ()=>{ if(T.p[sel] && !gal) say(colorName(c)); act(p=>{ p[5]=i; })(); }); b.dataset.c=i; tools.appendChild(b); });
  function bar(){ ideas.innerHTML=''; XTR_IDEA.forEach(x=>{ const b=btn('xtr-b'+(x[0]===T.i && !gal ? ' on' : ''), x[1], tr(x[2],x[3]), ()=>{ T.i=x[0]; gal=false; keep(); show(); say(tr(x[2],x[3])); }); b.dataset.i=x[0]; ideas.appendChild(b); });
    const g=btn('xtr-b xtr-gal'+(gal ? ' on' : ''), '🖼️', tr('Tranh của bé','My pictures'), ()=>{ gal=!gal; gone=null; sel=-1; show(); if(gal) say(tr('Tranh của bé','My pictures')); }); ideas.appendChild(g); }
  function show(){ bar(); box.innerHTML=''; root.classList.toggle('gal', gal); if(!gal){ box.appendChild(svg); draw(); return; }
    const G=el('div','xtr-g'); box.appendChild(G);
    B.L.forEach((t,k)=>{ const c=el('div','xtr-slot'+(k===B.cur ? ' on' : '')), o=btn('xtr-open', thumb(t), tr('Mở tranh '+(k+1),'Open picture '+(k+1)), ()=>{ B.cur=k; T=t; gal=false; keep(); show(); });
      c.append(o, btn('xtr-x','🗑️', tr('Bỏ tranh này','Remove this picture'), ()=>{ gone={t, k}; B.L.splice(k,1); if(!B.L.length) B.L.push({i:'free', p:[]}); B.cur=Math.max(0, Math.min(B.cur>k ? B.cur-1 : B.cur, B.L.length-1)); T=B.L[B.cur]; keep(); show(); })); G.appendChild(c); });
    if(gone) G.appendChild(btn('xtr-new xtr-undo','↶', tr('Lấy lại tranh vừa bỏ','Bring it back'), ()=>{ if(B.L.length===1 && !B.L[0].p.length) B.L=[]; B.L.splice(gone.k,0,gone.t); B.cur=B.L.indexOf(gone.t); T=gone.t; gone=null; keep(); show(); }));
    else if(B.L.length<6) G.appendChild(btn('xtr-new','➕', tr('Tranh mới','New picture'), ()=>{ const e=B.L.findIndex(t=>!t.p.length); if(e<0) B.L.push({i:'free', p:[]}); B.cur=e<0 ? B.L.length-1 : e; T=B.L[B.cur]; gal=false; keep(); show(); })); }
  show(); say(tr('Bé kéo hình vào khung để xếp tranh nhé!','Drag shapes into the frame to make a picture!'));
  Mascot.show(false);   // khung và hai cột nút cần cả màn: bạn đồng hành không đứng che nút
  area.__xtr={book:()=>B, cur:()=>T, sel:()=>sel};
  return ()=>{ if(ghost) ghost.remove(); Mascot.show(true); };
}
GAMES.shapes = {ic:'🔷', vi:'Màu & hình', en:'Colors & Shapes', bg:'#4db6ac', maxLevel:2,
  start:s=>{ const off=tabbed(s,[[tr('🎨 Màu sắc','🎨 Colors'),learnColors],[tr('🔷 Hình khối','🔷 Shapes'),learnShapes],[tr('🎯 Đố bé','🎯 Quiz'),quizShapes],[tr('🖼️ Xếp tranh','🖼️ Make a picture'),xtrMake]]); s.querySelector('.tabs').classList.add('xtr-tabs'); return off; }};
