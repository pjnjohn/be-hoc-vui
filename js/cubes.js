'use strict';
/* =========================================================
   📦 KHỐI VÀ HÌNH (bản 312, HD3) – cửa Khám phá, tiền tố CSS cub-. Dùng msSv của js/measure.js.
   Cảnh: 📦 xếp hộp bằng khối lập phương, đếm theo lớp · 🎁 gấp hình khai triển thành hộp · 📍 bảng đinh (chữ nhật, vuông, vuông góc, song song).
   Vẽ SVG giả 3D, không WebGL. Không âm báo sai, không khoá lớp. Lời CHỜ DUYỆT.
   ========================================================= */
const CUB_SCENES = [
  {id:'box', ic:'📦', vi:'Xếp khối', en:'Stack cubes', rec:()=>levelNum()>=5}, {id:'net', ic:'🎁', vi:'Gấp thành hộp', en:'Fold a box', rec:()=>levelNum()>=5},
  {id:'peg', ic:'📍', vi:'Bảng đinh', en:'Pegboard', rec:()=>levelNum()===3 || levelNum()===4}
];
const CUB_HUE = [205, 38, 130, 330];
/* các khối nhìn từ trước: [x,y,z] theo thứ tự vẽ (xa trước, gần sau) */
const cubOrder = L => L.slice().sort((p,q)=>(p[2]-q[2]) || (p[0]+p[1])-(q[0]+q[1]));
function cubDraw(svg, a, b, h, n, gap){
  svg.innerHTML=''; const lift=1+(gap ? 1.3 : 0), s=Math.min(560/((a+b)*.866), 262/((a+b)*.5+1+(h-1)*lift)), W=(a-b)*.866*s/2, top=(300-((a+b)*.5+1+(h-1)*lift)*s)/2+(1+(h-1)*lift)*s;
  const P=(x,y,z)=>[320-W+(x-y)*.866*s, top+(x+y)*.5*s-z*s], pg=(pts,cls,fill)=>msSv('polygon', Object.assign({points:pts.map(p=>p.map(v=>v.toFixed(1)).join()).join(' '), class:cls}, fill ? {fill} : {}), svg);
  for(let z=0;z<h;z++) if(gap || z===0) pg([P(0,0,z*lift),P(a,0,z*lift),P(a,b,z*lift),P(0,b,z*lift)], 'cub-floor');   // chỗ của từng lớp
  const L=[]; for(let i=0;i<n;i++) L.push([i%a, Math.floor(i/a)%b, Math.floor(i/(a*b))]); const has=new Set(L.map(String));
  cubOrder(L).forEach(([x,y,z])=>{ const Z=z*lift, H=CUB_HUE[z%4], up=has.has([x,y,z+1].join()) && !gap, r=has.has([x+1,y,z].join()), l=has.has([x,y+1,z].join());   // chỉ vẽ mặt nhìn thấy
    if(!up) pg([P(x,y,Z+1),P(x+1,y,Z+1),P(x+1,y+1,Z+1),P(x,y+1,Z+1)], 'cub-f', `hsl(${H},75%,78%)`); if(!l) pg([P(x,y+1,Z+1),P(x+1,y+1,Z+1),P(x+1,y+1,Z),P(x,y+1,Z)], 'cub-f', `hsl(${H},62%,64%)`); if(!r) pg([P(x+1,y,Z+1),P(x+1,y+1,Z+1),P(x+1,y+1,Z),P(x+1,y,Z)], 'cub-f', `hsl(${H},55%,52%)`); });
}
/* hình khai triển: ô [cột, hàng]; ô đầu là đáy */
const CUB_NETS = [[[1,1],[0,1],[2,1],[3,1],[1,0],[1,2]], [[1,0],[0,0],[2,0],[3,0],[1,1],[2,1]], [[1,1],[0,1],[1,2],[2,2],[2,3],[3,3]], [[2,0],[0,0],[1,0],[3,0],[4,0],[2,1]], [[1,1],[0,1],[2,1],[3,1],[0,0],[3,2]], [[1,1],[0,1],[2,1],[3,1],[1,0],[3,0]]];
const cubAdd=(p,q,k=1)=>p.map((v,i)=>v+q[i]*k), cubX=(p,q)=>[p[1]*q[2]-p[2]*q[1], p[2]*q[0]-p[0]*q[2], p[0]*q[1]-p[1]*q[0]];
/* gấp: t = 0 phẳng … 1 gấp hết; trả về các mặt {o,u,v} trong không gian */
function cubFold(net, t){ const A=t*Math.PI/2, c=Math.cos(A), s=Math.sin(A), F={}, k=p=>p.join(), left=new Set(net.map(k)), q=[net[0]]; F[k(net[0])]={o:[0,0,0],u:[1,0,0],v:[0,1,0]}; left.delete(k(net[0]));
  while(q.length){ const p=q.shift(), f=F[k(p)], n=cubX(f.u,f.v), tilt=w=>cubAdd(w.map(x=>x*c), n, s); [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{ const r=[p[0]+dx,p[1]+dy]; if(!left.has(k(r))) return; left.delete(k(r)); q.push(r);
    if(dx){ const w=tilt(f.u.map(x=>x*dx)); F[k(r)]=dx>0 ? {o:cubAdd(f.o,f.u),u:w,v:f.v} : {o:cubAdd(f.o,w),u:w.map(x=>-x),v:f.v}; } else { const w=tilt(f.v.map(x=>x*dy)); F[k(r)]=dy>0 ? {o:cubAdd(f.o,f.v),u:f.u,v:w} : {o:cubAdd(f.o,w),u:f.u,v:w.map(x=>-x)}; } }); }
  return net.map(p=>F[k(p)]); }
const cubMid = f => cubAdd(cubAdd(f.o,f.u,.5),f.v,.5);
const cubKey = f => cubMid(f).map(v=>Math.round(v*4)).join();
const cubIsBox = net => new Set(cubFold(net,1).map(cubKey)).size===6;   // 6 mặt nằm ở 6 chỗ khác nhau
function cubNetDraw(svg, net, t){ svg.innerHTML=''; const ps=.35, e=t*.55+(1-t)*1.25, pr=p=>{ const x=p[0]*Math.cos(ps)-p[1]*Math.sin(ps), y=p[0]*Math.sin(ps)+p[1]*Math.cos(ps); return [x, -(y*Math.sin(e)+p[2]*Math.cos(e)), y*Math.cos(e)-p[2]*Math.sin(e)]; };
  const F=cubFold(net,t), keys=F.map(cubKey), Q=F.map((f,i)=>({i, pts:[f.o,cubAdd(f.o,f.u),cubAdd(cubAdd(f.o,f.u),f.v),cubAdd(f.o,f.v)].map(pr), d:pr(cubMid(f))[2]})).sort((a,b)=>b.d-a.d), X=Q.flatMap(q=>q.pts.map(p=>p[0])), Y=Q.flatMap(q=>q.pts.map(p=>p[1])), x0=Math.min(...X), x1=Math.max(...X), y0=Math.min(...Y), y1=Math.max(...Y), s=Math.min(78, 560/(x1-x0), 270/(y1-y0));
  Q.forEach(q=>msSv('polygon', {points:q.pts.map(p=>(320+(p[0]-(x0+x1)/2)*s).toFixed(1)+','+(150+(p[1]-(y0+y1)/2)*s).toFixed(1)).join(' '), class:'cub-n'+(q.i ? '' : ' base')+(t>.98 && keys.filter(k=>k===keys[q.i]).length>1 ? ' dup' : ''), fill:`hsl(${[205,38,130,330,265,15][q.i]},75%,74%)`}, svg)); }
/* bảng đinh */
const cubV=(p,q)=>[q[0]-p[0],q[1]-p[1]], cubDot=(a,b)=>a[0]*b[0]+a[1]*b[1], cubCr=(a,b)=>a[0]*b[1]-a[1]*b[0];
function cubPegOk(kind, P, G){ if(kind==='perp' || kind==='para'){ const g=cubV(G[0],G[1]), v=cubV(P[0],P[1]); return kind==='perp' ? cubDot(g,v)===0 : cubCr(g,v)===0 && cubCr(g,cubV(G[0],P[0]))!==0; }
  const e=P.map((p,i)=>cubV(p,P[(i+1)%4])), rect=e.every((v,i)=>cubDot(v,v)>0 && cubDot(v,e[(i+1)%4])===0); return rect && (kind!=='square' || cubDot(e[0],e[0])===cubDot(e[1],e[1])); }

/* bản 336 (DT3): khung nhìn khi máy dọc [x,y,w]; bảng đinh xoay thành 5 cột × 7 hàng (đổi x với y, vuông góc và song song không đổi) */
const CUB_TALL = {box:[120,-60,400], net:[120,-60,400], peg:[0,0,468]};
function startCubes(stage){
  return Mini.run(stage, 'cubes', CUB_SCENES, ctx=>{
    const sc=ctx.sc, s0=session, alive=()=>session===s0 && stage.isConnected, root=el('div','mg cub'), wrap=el('div','mg-wrap'), board=el('div','mg-board ms-board'), tray=el('div','mg-tray ms-tray'), line=el('div','ms-line'), host=el('div','ms-host'), H=sc.id==='peg' ? 440 : 300, CR=sc.id==='peg' ? .77 : .95;
    root.append(Mini.head(ctx, `${sc.ic} ${tr(sc.vi, sc.en)}`), wrap, tray); wrap.appendChild(board); board.append(line, host); stage.appendChild(root); ctx.off.push(Mini.fit(wrap, board, sc.id==='peg' ? 1.3 : innerWidth<500 ? 1.2 : 1.75, {tall:CR})); const view=Mini.tallView(board, CR, ()=>CUB_TALL[sc.id], sc.id==='peg' ? `0 0 640 ${H}` : '100 0 440 300'); let relay=null; Mini.onTall(board, on=>relay && relay(on));
    const talk=(vi,en)=>{ line.textContent=tr(vi,en); say(tr(vi,en).replace(/×/g, tr('nhân','times'))); }, N=sc.id==='box' ? 3 : 4; let step=ctx.prog ? Math.min(N-1, +ctx.prog.step||0) : 0; const A=stage.__cub={};
    const btn=(t,f,c='')=>{ const b=el('button','lb-opt '+c, t); b.onclick=()=>{ sfx.tap(); f(b); }; tray.appendChild(b); return b; };
    const good=(vi,en)=>{ if(A.done) return; A.done=true; sfx.good(); burstAt(host,10); talk(vi,en); btn('➡️ '+tr('Tiếp','Next'), ()=>{ step++; if(step>=N) ctx.done({box:tr('Con đếm khối theo lớp giỏi quá!','Great counting by layers!'), net:tr('Con gấp hộp khéo quá!','Great folding!'), peg:tr('Con căng dây thành hình rồi!','You made the shapes!')}[sc.id]); else { ctx.save({step}); R[sc.id](); } }, 'lb-next'); };
    const svgNew=()=>{ host.innerHTML=''; tray.innerHTML=''; A.done=false; const s=msSv('svg', {viewBox:sc.id==='peg' ? `0 0 640 ${H}` : '100 0 440 300', class:'ms-svg'}); host.appendChild(s); relay=null; view(); return s; };
    const R={
      box(){ const svg=svgNew(); let [a,b,h]=step===0 ? [3,4,2] : step===1 ? [randInt(2,4),randInt(2,3),3] : [randInt(3,5),randInt(2,4),randInt(2,4)], n=0, gap=false; const M=a*b, T=M*h; Object.assign(A,{a,b,h,T}); const draw=()=>{ cubDraw(svg,a,b,h,n,gap); A.n=n; A.gap=gap; };
        const ask=()=>{ tray.innerHTML=''; talk(`Mỗi lớp ${a} × ${b} = ${M} khối, có ${h} lớp. Tất cả mấy khối?`, `Each layer is ${a} × ${b} = ${M} cubes, ${h} layers. How many cubes in all?`); const box=el('div','ms-est'); tray.appendChild(box);
          shuffle([...new Set([T, T+M, a+b+h, T-a])].slice(0,3)).forEach(v=>{ const o=el('button','lb-opt cub-o', String(v)); o.dataset.v=v; o.onclick=()=>{ sfx.tap(); if(A.done) return; if(v===T){ box.remove(); good(`Đúng rồi! ${M} × ${h} = ${T} khối.`, `Yes! ${M} × ${h} = ${T} cubes.`); return; } gap=true; draw(); o.classList.add('out'); talk('Mình tách lớp ra rồi đếm nhé: '+Array.from({length:h},(_,i)=>M*(i+1)).join(', ')+'.', 'Let us split the layers and count: '+Array.from({length:h},(_,i)=>M*(i+1)).join(', ')+'.'); }; box.appendChild(o); });
          btn('↕️ '+tr('Tách lớp','Split layers'), ()=>{ gap=!gap; draw(); }, 'cub-gap'); btn('🔄 '+tr('Xoay','Turn'), ()=>{ [a,b]=[b,a]; draw(); }, 'cub-turn'); };
        const put=btn('', ()=>{ if(n<M){ n+=a; sfx.pop(); if(n===M) talk(`Xong một lớp: ${b} hàng, mỗi hàng ${a} khối, là ${M} khối.`, `One layer done: ${b} rows of ${a} make ${M} cubes.`); else line.textContent=tr(`${n} khối`,`${n} cubes`); } else { n+=M; sfx.pop(); line.textContent=tr(`${n/M} lớp`,`${n/M} layers`); } draw(); lab(); if(n>=T) ask(); }, 'cub-put'), lab=()=>{ put.textContent=n<M ? '➕ '+tr(`Đặt một hàng ${a} khối`,`Add a row of ${a}`) : '🧱 '+tr(`Đặt cả lớp ${M} khối`,`Add a layer of ${M}`); };
        lab(); draw(); talk('Mình xếp đầy một chiếc hộp nhé. Con đặt từng hàng khối vào lớp dưới cùng.', 'Let us fill a box. Add rows of cubes to the bottom layer.'); stage.__step=async()=>{ while(n<T) put.click(); tray.querySelector(`.cub-o[data-v="${T}"]`).click(); await mwait(60); tray.querySelector('.lb-next').click(); }; },
      net(){ const svg=svgNew(), order=[0,5,2,3], net=CUB_NETS[step<2 ? order[step] : step===2 ? pick([1,2,4]) : pick([1,3,4])], ok=cubIsBox(net); let t=0; Object.assign(A,{net,ok}); const draw=v=>{ t=v; A.t=t; cubNetDraw(svg,net,t); if(t>.98 && !A.done) ok ? good('Sáu mặt khít nhau thành một chiếc hộp. Hình này gấp được!','All six faces meet: it folds into a box!') : good('Có hai mặt chồng lên nhau nên hộp bị hở. Hình này không gấp thành hộp được.','Two faces overlap and leave a gap, so it is not a box.'); }; A.draw=draw;
        draw(0); talk('Hình này có gấp thành hộp lập phương được không? Con đoán rồi gấp thử nhé.','Can this fold into a cube? Guess, then try folding it.');
        const fold=()=>{ tray.innerHTML=''; const w=el('label','cub-fold', `<span>${tr('Kéo để gấp','Drag to fold')} 👉</span>`), r=el('input'); r.type='range'; r.min=0; r.max=100; r.value=0; r.oninput=()=>draw(r.value/100); w.appendChild(r); tray.appendChild(w); A.range=r; talk('Con kéo thanh sang phải để gấp các mặt lên.','Drag the bar to the right to fold the faces up.'); };
        btn('📦 '+tr('Gấp được','It can'), fold, 'cub-g'); btn('🤔 '+tr('Không gấp được','It cannot'), fold, 'cub-g'); stage.__step=async()=>{ tray.querySelector('.cub-g').click(); A.range.value=100; A.range.oninput(); await mwait(60); tray.querySelector('.lb-next').click(); }; },
      peg(){ const svg=svgNew(), K=['rect','square','perp','para'][step], U=86, up=()=>board.classList.contains('tall'), at=p=>up() ? [62+p[1]*U, 46+p[0]*U] : [62+p[0]*U, 48+p[1]*U], need=step<2 ? 4 : 2, G=step<2 ? null : pick([[[1,2],[4,2]],[[1,1],[4,2]],[[2,3],[4,1]],[[3,0],[3,3]]]); let P=[]; Object.assign(A,{K,G}); const gl=G && msSv('line',{class:'cub-given'},svg);
        const lay=msSv('g',{},svg), pegs=msSv('g',{},svg); const grid=()=>{ if(gl){ const [p,q]=G.map(at); Object.entries({x1:p[0],y1:p[1],x2:q[0],y2:q[1]}).forEach(([k,v])=>gl.setAttribute(k,v)); } pegs.innerHTML=''; for(let x=0;x<7;x++) for(let y=0;y<5;y++){ const [cx,cy]=at([x,y]); msSv('circle',{cx,cy,r:8,class:'cub-peg'},pegs); } }; grid(); relay=()=>{ grid(); draw(); };
        const draw=()=>{ lay.innerHTML=''; const Q=P.map(at); if(Q.length>1) msSv(P.length===4 ? 'polygon' : 'polyline',{points:Q.map(p=>p.join()).join(' '),class:'cub-band'},lay); Q.forEach(p=>msSv('circle',{cx:p[0],cy:p[1],r:15,class:'cub-on'},lay)); A.P=P; back.disabled=!P.length || A.done; };
        const tap=A.tap=p=>{ if(A.done) return; if(P.length>=need) P=[]; if(P.some(q=>String(q)===String(p))) return; sfx.pop(); P=[...P,p]; if(P.length===need && cubPegOk(K,P,G)) good(...{rect:['Bốn góc đều vuông: đây là hình chữ nhật!','Four right angles: a rectangle!'],square:['Bốn góc vuông, bốn cạnh bằng nhau: hình vuông!','Four right angles and equal sides: a square!'],perp:['Hai đường gặp nhau thành góc vuông: vuông góc với nhau!','They meet at a right angle: perpendicular!'],para:['Hai đường không bao giờ gặp nhau: song song!','They never meet: parallel!']}[K]);
          else if(P.length===need) talk(...{rect:['Mình xem các góc nhé: góc nào chưa vuông? Con chạm lại từ đầu.','Look at the corners: which is not square? Tap again to restart.'],square:['Mình xem góc vuông và đếm xem bốn cạnh bằng nhau chưa nhé.','Check the corners, and count whether the four sides are equal.'],perp:['Hai đường chưa tạo thành góc vuông. Con thử lại nhé.','Not a right angle yet. Try again.'],para:['Hai đường phải cách đều nhau. Con thử lại nhé.','The lines should stay the same distance apart. Try again.']}[K]); draw(); };
        svg.addEventListener('pointerdown', e=>{ const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse()); const i=Math.round((p.x-62)/U), j=Math.round((p.y-47)/U), [x,y]=up() ? [j,i] : [i,j]; tap([Math.max(0,Math.min(6,x)), Math.max(0,Math.min(4,y))]); });
        const back=btn('↶ '+tr('Bỏ đinh vừa chọn','Undo'), ()=>{ if(!A.done){ P=P.slice(0,-1); draw(); } }, 'cub-undo'); draw(); talk(...[['Căng dây qua 4 đinh thành một hình chữ nhật nhé. Con chạm lần lượt từng góc.','Stretch the band over 4 pegs to make a rectangle. Tap the corners in order.'],['Giờ con căng dây thành một hình vuông.','Now make a square.'],['Con chạm 2 đinh để vẽ một đường vuông góc với đường xanh.','Tap 2 pegs to draw a line perpendicular to the blue one.'],['Con chạm 2 đinh để vẽ một đường song song với đường xanh.','Tap 2 pegs to draw a line parallel to the blue one.']][step]);
        stage.__step=async()=>{ const all=[]; for(let x=0;x<7;x++) for(let y=0;y<5;y++) all.push([x,y]); if(need===4) (K==='square' ? [[1,1],[3,1],[3,3],[1,3]] : [[1,1],[4,1],[4,3],[1,3]]).forEach(tap); else { const f=all.flatMap(p=>all.map(q=>[p,q])).find(x=>String(x[0])!==String(x[1]) && cubPegOk(K,x,G)); f.forEach(tap); } await mwait(60); tray.querySelector('.lb-next').click(); }; }
    };
    ctx.save({step}); R[sc.id](); stage.__auto=async()=>{ for(let g=0; g<30 && alive() && !stage.querySelector('.mg-done'); g++){ const f=stage.__step; stage.__step=null; if(f) await f(); await mwait(120); } };
  });
}
GAMES.cubes = {ic:'📦', vi:'Khối và hình', en:'Cubes and shapes', bg:'#6fa8a0', start:startCubes, mascot:false};

/* 📏 hiệu chỉnh thước (trang bố mẹ): áp thẻ ngân hàng 85,60 × 53,98 mm lên màn. Lưu rulerMm = số px CSS của 1 mm, chung cho cả máy */
const RulerCal = {
  W:85.6, H:53.98, get(){ const v=+store.get('rulerMm', 0); return v>=2 && v<=12 ? v : 0; },
  pane(){ const box=el('div','cub-cal'), card=el('div','cub-card', '💳'), r=el('input'), note=el('div','psmall'), row=el('div','cub-crow'); r.type='range'; r.min=2.5; r.max=9; r.step=.02; r.value=this.get() || 5.2; r.setAttribute('aria-label','Cỡ thẻ'); let v=+r.value;
    const draw=()=>{ const up=innerWidth<700, w=up ? this.H : this.W, h=up ? this.W : this.H; card.style.width=w*v+'px'; card.style.height=h*v+'px'; }, set=x=>{ v=Math.round(Math.max(2.5,Math.min(9,x))*100)/100; r.value=v; draw(); };
    const B=(t,f,c='')=>{ const b=el('button','pbtn '+c,t); b.onclick=f; row.appendChild(b); return b; }; r.oninput=()=>set(+r.value); B('➖',()=>set(v-.02)); B('➕',()=>set(v+.02));
    B('✅ '+tr('Đã khớp, lưu','It fits, save'), ()=>{ store.set('rulerMm', v); show(); }, 'cub-save'); B('↩️ '+tr('Bỏ chỉnh','Reset'), ()=>{ store.set('rulerMm', 0); show(); });
    const show=()=>{ note.textContent=this.get() ? tr('Đã chỉnh cho máy này. Màn Đo đồ thật trong Thước của bé dùng cỡ này.','Calibrated for this device. Used by “Measure real things”.') : tr('Chưa chỉnh.','Not calibrated yet.'); };
    box.append(el('div','psmall', tr('Áp một thẻ ngân hàng (hoặc thẻ căn cước) lên khung dưới đây, kéo thanh cho khung vừa khít thẻ, rồi bấm lưu.','Hold a bank card against the frame, drag until the frame matches the card, then save.')), r, row, note, card); draw(); show(); return box; }
};
