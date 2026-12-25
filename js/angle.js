'use strict';
/* =========================================================
   📐 GÓC (bản 291, HD2) – cửa Khám phá, tiền tố CSS ag-. Góc là độ quay: bé kéo tay cầm một ngón, số đo bám 5°.
   Cảnh: 🚪 quay (cửa, kim đồng hồ, quạt) · 📐 ê-ke tìm góc vuông · 🧭 thước đo góc · 🔺 tạo góc nhọn, vuông, tù, bẹt · ↔️ tia dài có làm góc to hơn không.
   Trả lời bằng thao tác, không chọn chữ. Không âm báo sai, không khoá lớp. Lời CHỜ DUYỆT. Dùng msSv của js/measure.js.
   ========================================================= */
const AG_V=[320,232];
const agSnap = d => Math.max(0, Math.min(180, Math.round(d/5)*5));
const agKind = d => d<90 ? 'acute' : d===90 ? 'right' : d<180 ? 'obtuse' : 'flat';
const AG_KIND = {acute:['góc nhọn','an acute angle'], right:['góc vuông','a right angle'], obtuse:['góc tù','an obtuse angle'], flat:['góc bẹt','a straight angle']};
const agPt = (d, r, V=AG_V) => [V[0]+r*Math.cos(d*Math.PI/180), V[1]-r*Math.sin(d*Math.PI/180)];
const agArc = (d, r=46) => { const [x, y]=agPt(d, r); return d<=0 ? '' : `M${AG_V[0]} ${AG_V[1]}L${AG_V[0]+r} ${AG_V[1]}A${r} ${r} 0 0 0 ${x} ${y}Z`; };
const AG_SCENES = [
  {id:'turn', ic:'🚪', vi:'Góc là độ quay', en:'Angles are turns', rec:()=>levelNum()<=2}, {id:'eke', ic:'📐', vi:'Tìm góc vuông', en:'Find the right angle', rec:()=>levelNum()===3},
  {id:'measure', ic:'🧭', vi:'Thước đo góc', en:'Protractor', rec:()=>levelNum()>=4}, {id:'make', ic:'🔺', vi:'Nhọn, vuông, tù, bẹt', en:'Kinds of angles', rec:()=>levelNum()>=4}, {id:'long', ic:'↔️', vi:'Kéo dài hai tia', en:'Longer rays'}
];
/* tay cầm kéo quanh đỉnh: trả về {set, get}; move(d) khi đang kéo, end(d) khi thả */
function agHandle(svg, o){
  const g=msSv('g', {class:'ag-handle'}, svg), c=msSv('circle', {r:19, class:'ag-knob'}, g), hit=msSv('circle', {r:52, class:'ms-hit ag-hit'}, g); let d=o.d||0, drag=false;
  const set=v=>{ d=agSnap(v); const [x, y]=agPt(d, o.r); [c, hit].forEach(n=>{ n.setAttribute('cx', x); n.setAttribute('cy', y); }); o.move && o.move(d); };
  const at=e=>{ const m=svg.getScreenCTM(); if(!m) return d; const p=new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()), a=Math.atan2(AG_V[1]-p.y, p.x-AG_V[0])*180/Math.PI; return a<0 ? (a<-90 ? 180 : 0) : a; };
  hit.addEventListener('pointerdown', e=>{ e.preventDefault(); if(o.lock && o.lock()) return; drag=true; try{ hit.setPointerCapture(e.pointerId); }catch(_){} set(at(e)); }); hit.addEventListener('pointermove', e=>{ if(drag) set(at(e)); });
  const up=()=>{ if(drag){ drag=false; o.end && o.end(d); } }; hit.addEventListener('pointerup', up); hit.addEventListener('pointercancel', up); set(d); return {set, get:()=>d, end:()=>o.end && o.end(d), g}; }
function agProtractor(svg){ const g=msSv('g', {class:'ag-pro'}, svg), R=150; msSv('path', {d:`M${AG_V[0]-R} ${AG_V[1]}A${R} ${R} 0 0 1 ${AG_V[0]+R} ${AG_V[1]}Z`, class:'ag-prob'}, g);
  for(let a=0;a<=180;a+=5){ const big=a%30===0, [x1,y1]=agPt(a, R), [x2,y2]=agPt(a, R-(big ? 18 : a%10 ? 7 : 12)); msSv('line', {x1, y1, x2, y2, class:'ki-tick'+(big ? ' big' : '')}, g); if(big){ const [x,y]=agPt(a, R-34), t=msSv('text', {x, y:y+(a%180 ? 6 : -5), class:'ag-num'}, g); t.textContent=a; } } return g; }
/* bản 336 (DT3): khung nhìn khi máy dọc [x,y,w], bảng tỉ lệ 0,95 */
const AG_TALL = {turn:[100,-140,440], make:[100,-140,440], measure:[95,-130,450], long:[230,-130,400], eke:[0,0,440]};
function startAngle(stage){
  return Mini.run(stage, 'angle', AG_SCENES, ctx=>{
    const sc=ctx.sc, s0=session, alive=()=>session===s0 && stage.isConnected, root=el('div','mg ag'), wrap=el('div','mg-wrap'), board=el('div','mg-board ms-board'), tray=el('div','mg-tray ms-tray'), line=el('div','ms-line'), host=el('div','ms-host');
    root.append(Mini.head(ctx, `${sc.ic} ${tr(sc.vi, sc.en)}`), wrap, tray); wrap.appendChild(board); board.append(line, host); stage.appendChild(root); ctx.off.push(Mini.fit(wrap, board, 1.75, {tall:.95})); const view=Mini.tallView(board, .95, ()=>AG_TALL[sc.id], '0 0 640 300'); let relay=null; Mini.onTall(board, on=>relay && relay(on));
    const talk=(vi, en)=>{ line.textContent=tr(vi, en); say(tr(vi, en).replace(/°/g, tr(' độ',' degrees'))); }, N=sc.id==='make' ? 4 : sc.id==='long' ? 1 : 3; let step=ctx.prog ? Math.min(N-1, +ctx.prog.step||0) : 0; const A=stage.__ag={};
    const good=(vi, en)=>{ if(A.done) return; A.done=true; sfx.good(); burstAt(host, 10); talk(vi, en); const b=el('button','lb-opt lb-next','➡️ '+tr('Tiếp','Next')); b.onclick=()=>{ sfx.tap(); step++; if(step>=N) ctx.done(tr('Con hiểu góc rồi đó!','You know your angles!')); else { ctx.save({step}); round(); } }; tray.appendChild(b); };
    const svgNew=()=>{ host.innerHTML=''; tray.innerHTML=''; A.done=false; const s=msSv('svg', {viewBox:'0 0 640 300', class:'ms-svg'}); host.appendChild(s); relay=null; view(); return s; };
    const ray=(svg, d, r, cls)=>{ const [x, y]=agPt(d, r); return msSv('line', {x1:AG_V[0], y1:AG_V[1], x2:x, y2:y, class:'ag-ray'+(cls ? ' '+cls : '')}, svg); };
    const lab=(svg)=>msSv('text', {x:560, y:60, class:'ag-deg'}, svg);
    const R={
      turn(){ const svg=svgNew(), k=[['🚪','cánh cửa','the door',90],['🕒','kim đồng hồ','the clock hand',180],['🌀','cánh quạt','the fan blade',45]][step%3], T=k[3], w=msSv('path', {class:'ag-wedge'}, svg); ray(svg, 0, 190, 'base'); const r=ray(svg, 0, 190, 'move'), t=lab(svg), ic=msSv('text', {x:80, y:80, class:'ag-ic'}, svg); ic.textContent=k[0];
        const nm={90:['một góc vuông','a right angle'],180:['nửa vòng','half a turn'],45:['nửa góc vuông','half a right angle']}[T]; Object.assign(A, {T});
        A.h=agHandle(svg, {r:190, lock:()=>A.done, move(d){ const [x, y]=agPt(d, 190); r.setAttribute('x2', x); r.setAttribute('y2', y); w.setAttribute('d', agArc(d, 70)); t.textContent=d+'°'; }, end(d){ if(d===T) good(`Đúng rồi! ${k[1][0].toUpperCase()+k[1].slice(1)} quay ${nm[0]}: ${T}°.`, `Yes! ${nm[1]}: ${T}°.`); else talk(d<T ? 'Con quay thêm chút nữa nhé!' : 'Con quay lại một chút nhé!', d<T ? 'Turn a little more!' : 'Turn back a little!'); }}); talk(`Con kéo cho ${k[1]} quay ${nm[0]} nhé!`, `Turn ${k[2]} ${nm[1]}!`); },
      eke(){ const svg=svgNew(), L=shuffle([90, pick([50,60,65]), pick([115,125,135])]), rot=L.map(()=>pick([0,15,-15])); let cur=-1; Object.assign(A, {L}); const eke=msSv('path', {d:'M0 0H74L0 -74ZM12 -12V-42L42 -12Z', class:'ag-eke', 'fill-rule':'evenodd', transform:'translate(290,60)'}, svg);
        /* máy dọc: ba góc xếp hai hàng, ê-ke chờ ở ô thứ tư */
        const cell=i=>board.classList.contains('tall') ? [i%2*220, i>1 ? 235 : 10] : [i*210, 95], at=i=>[cell(i)[0]+110-49*(Math.cos(rot[i]*Math.PI/180)+Math.cos((rot[i]+L[i])*Math.PI/180)), cell(i)[1]+140];
        const gs=L.map((d, i)=>{ const g=msSv('g', {class:'ag-an'}, svg); msSv('rect', {width:196, height:195, rx:16, class:'ms-hit ag-cell'}, g); [0,1].forEach(()=>msSv('line', {class:'ag-ray'}, g)); g.addEventListener('click', ()=>apply(i)); return g; });
        const put=()=>{ gs.forEach((g, i)=>{ const V=at(i), c=cell(i), r=g.querySelector('rect'); r.setAttribute('x', c[0]+12); r.setAttribute('y', c[1]); g.querySelectorAll('line').forEach((l, k)=>{ const [x, y]=agPt(rot[i]+k*L[i], 98, V); l.setAttribute('x1', V[0]); l.setAttribute('y1', V[1]); l.setAttribute('x2', x); l.setAttribute('y2', y); }); });
          const V=cur<0 ? null : at(cur); eke.setAttribute('transform', V ? `translate(${V[0]},${V[1]}) rotate(${-rot[cur]})` : board.classList.contains('tall') ? 'translate(292,370)' : 'translate(290,60)'); }; relay=put; put();
        const b=el('button','lb-opt ag-yes','✅ '+tr('Góc này vuông','This is a right angle')); b.disabled=true; tray.appendChild(b);
        const apply=A.apply=i=>{ if(A.done) return; cur=i; sfx.pop(); put(); svg.appendChild(eke); gs.forEach((g, j)=>g.classList.toggle('on', j===i)); b.disabled=false; talk('Hai cạnh ê-ke có khít hai cạnh của góc không?','Do both edges of the set square fit the angle?'); };
        b.onclick=()=>{ if(cur<0 || A.done) return; if(L[cur]===90) good('Đúng rồi! Hai cạnh khít với ê-ke nên đây là góc vuông.','Yes! Both edges fit, so it is a right angle.'); else { sfx.tap(); talk(L[cur]<90 ? 'Cạnh của góc nằm trong ê-ke: góc này bé hơn góc vuông.' : 'Cạnh của góc nằm ngoài ê-ke: góc này lớn hơn góc vuông.', L[cur]<90 ? 'This angle is smaller than a right angle.' : 'This angle is bigger than a right angle.'); } }; talk('Con chạm từng góc để áp ê-ke vào nhé!','Tap each angle to try the set square!'); },
      measure(){ const svg=svgNew(), T=step===0 ? pick([60,90,120]) : 5*randInt(5, 33); ray(svg, 0, 200); ray(svg, T, 200); const pro=agProtractor(svg), t=lab(svg); let on=false; Object.assign(A, {T}); pro.style.transform='translate(0px,-150px)'; pro.style.opacity='.75'; svg.insertBefore(pro, svg.firstChild);
        const put=A.put=()=>{ if(on) return; on=true; b.remove(); sfx.pop(); pro.style.transform='none'; pro.style.opacity='1'; const r=ray(svg, 0, 176, 'move'); A.h=agHandle(svg, {r:176, lock:()=>A.done, move(d){ const [x, y]=agPt(d, 176); r.setAttribute('x2', x); r.setAttribute('y2', y); t.textContent=d+'°'; }, end(d){ if(d===T){ const k=AG_KIND[agKind(T)]; good(`Góc này ${T}°, là ${k[0]}.`, `${T}°, ${k[1]}.`); } else talk('Con xoay kim cho trùng với cạnh thứ hai của góc nhé!','Turn the needle onto the second side!'); }}); talk('Vạch 0 đã trùng một cạnh. Con xoay kim tới cạnh kia nhé!','Zero is on one side. Turn the needle to the other side!'); };
        const b=el('button','lb-opt ag-put','🧭 '+tr('Đặt tâm thước vào đỉnh góc','Put the centre on the corner')); b.onclick=put; tray.appendChild(b); pro.addEventListener('click', put); talk('Góc này bao nhiêu độ? Con đặt thước vào nhé!','How many degrees? Place the protractor!'); },
      make(){ const svg=svgNew(), K=['acute','right','obtuse','flat'][step], n=AG_KIND[K], w=msSv('path', {class:'ag-wedge'}, svg); ray(svg, 0, 190, 'base'); const r=ray(svg, 0, 190, 'move'), t=lab(svg); Object.assign(A, {K}); const tip={acute:['Góc nhọn bé hơn góc vuông.','Smaller than a right angle.'], right:['Góc vuông là 90°.','A right angle is 90°.'], obtuse:['Góc tù lớn hơn góc vuông và bé hơn góc bẹt.','Between a right angle and a straight angle.'], flat:['Góc bẹt: hai tia thẳng hàng, 180°.','A straight line, 180°.']}[K];
        A.h=agHandle(svg, {r:190, d:K==='acute' ? 120 : 30, lock:()=>A.done, move(d){ const [x, y]=agPt(d, 190); r.setAttribute('x2', x); r.setAttribute('y2', y); w.setAttribute('d', agArc(d, 60)); t.textContent=d+'°'; }, end(d){ if(d>0 && agKind(d)===K) good(`Đúng rồi, ${d}° là ${n[0]}! ${tip[0]}`, `Yes, ${d}° is ${n[1]}!`); else talk('💡 '+tip[0], '💡 '+tip[1]); }}); talk(`Con quay để tạo ${n[0]} nhé!`, `Make ${n[1]}!`); },
      long(){ const svg=svgNew(), T=pick([40,50,60]), len=[95,95]; Object.assign(A, {T, len}); msSv('path', {class:'ag-wedge', d:agArc(T, 56)}, svg); const rs=[ray(svg, 0, 95), ray(svg, T, 95)], t=lab(svg), read=()=>{ const v=rs.map(l=>Math.atan2(AG_V[1]-l.getAttribute('y2'), l.getAttribute('x2')-AG_V[0])*180/Math.PI); return Math.round(v[1]-v[0]); }; t.textContent=read()+'°';
        const hs=[0,T].map((d, i)=>{ const g=msSv('g', {}, svg), c=msSv('circle', {r:17, class:'ag-knob'}, g), h=msSv('circle', {r:52, class:'ms-hit ag-hit'}, g); let drag=false; const set=v=>{ len[i]=Math.max(80, Math.min(d ? 245 : 270, v)); const [x, y]=agPt(d, len[i]); [c, h].forEach(n=>{ n.setAttribute('cx', x); n.setAttribute('cy', y); }); rs[i].setAttribute('x2', x); rs[i].setAttribute('y2', y); t.textContent=read()+'°'; };
          const mv=e=>{ const p=new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()), a=d*Math.PI/180; set((p.x-AG_V[0])*Math.cos(a)+(AG_V[1]-p.y)*Math.sin(a)); }; h.addEventListener('pointerdown', e=>{ e.preventDefault(); drag=true; try{ h.setPointerCapture(e.pointerId); }catch(_){} }); h.addEventListener('pointermove', e=>{ if(drag) mv(e); });
          const up=()=>{ if(!drag) return; drag=false; if(len[0]>=180 && len[1]>=180) good(`Tia dài hơn nhưng góc vẫn là ${T}°. Góc to hay bé là do độ quay!`, `The rays are longer but the angle is still ${T}°!`); else talk('Con kéo dài cả hai tia rồi nhìn số đo nhé!','Stretch both rays and watch the number!'); }; h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up); set(95); return {set, up:()=>{ drag=true; up(); }}; });
        A.hs=hs; A.read=read; talk('Kéo dài hai tia thì góc có to hơn không? Con thử nhé!','Do longer rays make a bigger angle? Try it!'); }
    };
    const round=()=>R[sc.id](); ctx.save({step}); round();
  });
}
GAMES.angle = {ic:'🔺', vi:'Góc', en:'Angles', bg:'#8fb3d9', start:startAngle, mascot:false};
