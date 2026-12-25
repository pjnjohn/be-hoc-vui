'use strict';
/* =========================================================
   🧼 BÉ SẠCH SẼ – đánh răng, rửa tay, tắm cún, rửa xe…
   Bé di ngón tay lên vết bẩn (dụng cụ chạy theo tay): bẩn mờ dần → nổi bọt → xả nước hết bọt → lau khô.
   Bước: give (kéo đồ vào chỗ) · tap (bấm) · scrub (chà bẩn, foam:true thì nổi bọt) · rinse (xả bọt) · dry (lau giọt nước)
   Bản 235 (SS1): hình chính vẽ SVG (js/clean-art.js); bùn / thức ăn / bụi là một lớp canvas nhỏ – "chà tới đâu sạch tới đó"
   (destination-out theo nét tay, đếm phần sạch bằng lưới 16×12 trong JS, không đọc điểm ảnh); xong mỗi vùng: ding nhẹ + lấp lánh.
   Vi khuẩn (răng) vẫn là hình rời, nằm trên răng. Lời có đánh dấu CHỜ DUYỆT là lời mới chờ chủ dự án duyệt.
   ========================================================= */
const CL_BRUSH = '<span class="cl-brushi"><i></i></span>';   // bàn chải đánh răng vẽ bằng CSS (iPad cũ không có emoji bàn chải)
const CL_PEA = '<span class="cl-pea"></span>';                // kem đánh răng: một hạt đậu (không phải cả chai)
const CL_BASIN = '<span class="cl-basin"><i></i></span>';     // chậu nước nhúng khăn
const clArt = (k, x, y, s, cls) => Mini.put(el('div', 'mg-deco cl-art' + (cls ? ' ' + cls : ''), CL_ART[k]), x, y, s);
const CL_SCENES = [
  {id:'teeth', ic:'🦷', vi:'Đánh răng', en:'Brush teeth', bg:'cl-bg-pink',
    build(b){ const m=el('div','mg-shape cl-mouth'); m.style.cssText='left:6%;top:14%;width:74%;height:74%';
      const t1=el('div','cl-teeth top'), t2=el('div','cl-teeth bot'); for(let i=0;i<6;i++){ t1.appendChild(el('i')); t2.appendChild(el('i')); } m.append(t1, t2); b.appendChild(m);
      const br=Mini.put(el('div','mg-deco cl-brush', CL_BRUSH), 90, 80, 13); b.appendChild(br); return {brush:br}; },
    zones:[[18,33,68,44],[18,59,68,70]],   // vi khuẩn chỉ nằm trên hai hàng răng
    steps:[{k:'give', a:CL_PEA, to:'brush', vi:'Bóp một chút kem, bằng hạt đậu thôi, lên bàn chải nhé!', en:'A pea-sized bit of toothpaste on the brush!'},   // CHỜ DUYỆT
           {k:'scrub', tool:'brush', dirt:'germ', n:6, foam:true, vi:'Chải răng nào! Bé di bàn chải lên các bạn vi khuẩn nhé!', en:'Brush away the germs!'},
           {k:'tap', e:'💦', fx:'spit', clear:true, vi:'Nhổ bọt ra nhé!', en:'Spit out the foam!'},                                        // chủ dự án chốt 21/12: nhổ bọt rồi súc nhẹ – CHỜ DUYỆT câu chữ
           {k:'tap', e:'🥤', fx:'sip', vi:'Rồi súc miệng nhẹ một ngụm nước.', en:'Then a gentle sip of water to rinse.'}],                    // CHỜ DUYỆT
    done:['Răng trắng tinh rồi! Bé nhớ đánh răng sáng và tối nhé!','Sparkly clean teeth! Brush morning and night!']},
  {id:'hands', ic:'🙌', vi:'Rửa tay', en:'Wash hands', bg:'cl-bg-blue',
    build(b){ b.append(clArt('hand', 30, 56, 40, 'cl-flip'), clArt('hand', 70, 56, 40));
      const tap=Mini.put(el('div','mg-deco','🚰'), 50, 10, 12); b.appendChild(tap); return {tap}; },
    zones:[[18,32,42,78],[58,32,82,78]],
    steps:[{k:'tap', e:'🚰', fx:'water', vi:'Mở vòi nước, làm ướt tay nào!', en:'Turn on the tap and wet your hands!'},
           {k:'scrub', tool:'🧼', dirt:'mud', n:6, foam:true, vi:'Xoa xà phòng thật kĩ cho hết bẩn nhé!', en:'Scrub with soap until it\'s clean!'},
           {k:'rinse', tool:'💧', vi:'Rửa sạch bọt xà phòng nào!', en:'Rinse off the soap!'},
           {k:'dry', tool:'towel', vi:'Lau khô tay bằng khăn nhé!', en:'Dry your hands with the towel!'}],
    done:['Tay sạch thơm rồi! Rửa tay trước khi ăn bé nhé!','Clean hands! Wash before you eat!']},
  {id:'dog', ic:'🐶', vi:'Tắm cho cún', en:'Bath the puppy', bg:'cl-bg-mint',
    build(b){ const tub=el('div','mg-shape cl-tub'); tub.style.cssText='left:14%;top:66%;width:72%;height:28%'; const d=clArt('dog', 50, 46, 46); b.append(d, tub); return {dog:d}; },
    zones:[[32,40,68,64]],   // thân cún (tránh đầu – không để nước vào tai)
    steps:[{k:'scrub', tool:'🧽', dirt:'mud', n:6, foam:true, vi:'Cún nghịch bùn rồi! Bé dùng dầu tắm kì cho cún nhé, nhớ tránh nước vào tai cún!', en:'Muddy puppy! Use puppy shampoo, and keep water out of its ears!'},   // CHỜ DUYỆT
           {k:'rinse', tool:'🚿', vi:'Xả nước cho sạch bọt nào!', en:'Rinse off the bubbles!'},
           {k:'dry', tool:'towel', vi:'Lau khô cho cún kẻo lạnh nhé!', en:'Dry the puppy!'},
           {k:'give', a:'🎀', to:'dog', vi:'Thắt nơ cho cún thật xinh nào!', en:'Give the puppy a bow!'},
           {k:'tap', e:'🚰', fx:'water', vi:'Tắm cún xong, bé rửa tay nhé!', en:'All done! Now wash your hands!'}],   // CHỜ DUYỆT
    done:['Cún thơm tho quá! Gâu gâu!','What a clean puppy! Woof!']},
  {id:'car', ic:'🚗', vi:'Rửa xe', en:'Car wash', bg:'cl-bg-blue',
    build(b){ const g=el('div','mg-shape cl-ground'); g.style.cssText='left:0;top:80%;width:100%;height:20%'; b.append(g, clArt('car', 54, 58, 56), clArt('adult', 12, 62, 26, 'cl-adult')); return {}; },
    zones:[[30,44,84,70]],
    steps:[{k:'scrub', tool:'🧽', dirt:'mud', n:7, foam:true, vi:'Bé cùng bố rửa xe nhé! Xe bẩn quá, mình cọ sạch bùn nào!', en:'Let\'s wash the car with Dad! Scrub off the mud!'},   // CHỜ DUYỆT
           {k:'rinse', tool:'🚿', vi:'Xịt nước cho sạch bọt nào!', en:'Spray off the bubbles!'},
           {k:'dry', tool:'towel', vi:'Lau khô cho xe bóng loáng nhé!', en:'Dry it until it shines!'}],
    done:['Xe sạch bóng rồi! Bin bin!','Shiny clean car! Beep beep!']},
  {id:'dishes', ic:'🍽️', vi:'Rửa bát', en:'Wash the dishes', bg:'cl-bg-mint',
    build(b){ b.append(clArt('bowl', 30, 50, 36), clArt('cup', 70, 46, 26), clArt('spoon', 74, 80, 16)); return {}; },   // chỉ bát nhựa, cốc, thìa – không dao, không ly thuỷ tinh
    zones:[[14,38,46,66],[60,34,80,62]],
    steps:[{k:'scrub', tool:'🧽', dirt:'food', n:6, foam:true, vi:'Ăn xong rồi, mình rửa bát nhé! Bé cọ sạch thức ăn nào!', en:'Scrub off the food!'},
           {k:'rinse', tool:'💧', vi:'Tráng nước cho sạch bọt nào!', en:'Rinse the dishes!'}],
    done:['Bát cốc sạch bong! Bé giúp mẹ giỏi quá!','Sparkling clean! What a great helper!']},
  {id:'window', ic:'🌤️', vi:'Lau cửa kính', en:'Clean the window', bg:'cl-bg-cream',
    build(b){ const w=el('div','mg-shape cl-window'); w.style.cssText='left:16%;top:20%;width:68%;height:74%'; for(let i=0;i<4;i++) w.appendChild(el('i')); b.appendChild(w); return {}; },
    zones:[[22,26,78,88]],
    steps:[{k:'tap', e:CL_BASIN, fx:'dip', vi:'Nhúng khăn vào chậu nước nào! Bé lau phía trong, chỗ thấp thôi nhé.', en:'Dip the cloth in the water. Just the low part, on the inside!'},   // bỏ bình xịt – CHỜ DUYỆT
           {k:'scrub', tool:'towel', dirt:'dust', n:8, vi:'Lau sạch bụi trên kính nhé!', en:'Wipe off the dust!'}],
    done:['Cửa kính sáng bóng, nhìn rõ cả bầu trời!','A shiny window!']},
  {id:'bath', ic:'🛁', vi:'Bé tắm', en:'Bath time', bg:'cl-bg-blue',
    build(b){ b.appendChild(clArt('kid', 50, 40, 34)); const tub=el('div','mg-shape cl-tub'); tub.style.cssText='left:12%;top:56%;width:76%;height:38%'; b.appendChild(tub);
      b.append(Mini.put(el('div','mg-deco cl-bob','🦆'), 76, 64, 10), clArt('adult', 10, 50, 26, 'cl-adult')); return {}; },
    zones:[[38,24,62,52]],
    steps:[{k:'scrub', tool:'🧽', dirt:'mud', n:5, foam:true, vi:'Mẹ ở ngay cạnh bé đây! Đi chơi về lấm lem rồi, bé kì cho sạch nhé!', en:'Mum is right here! Scrub off the mud!'},   // CHỜ DUYỆT
           {k:'rinse', tool:'🚿', vi:'Tắm tráng cho hết bọt nào!', en:'Rinse off the bubbles!'},
           {k:'dry', tool:'towel', vi:'Lau khô người kẻo cảm lạnh nhé!', en:'Dry off so you don\'t catch a cold!'}],
    done:['Thơm phức rồi!','All fresh and clean!']},
  {id:'shoes', ic:'👟', vi:'Đánh giày', en:'Clean the shoes', bg:'cl-bg-cream',
    build(b){ b.append(clArt('shoe', 30, 56, 36), clArt('shoe', 72, 60, 36)); return {}; },
    zones:[[16,46,46,66],[58,50,88,70]],
    steps:[{k:'scrub', tool:'brush', dirt:'mud', n:6, foam:true, vi:'Giày dính bùn rồi! Bé chải sạch nhé!', en:'Brush off the mud!'},
           {k:'rinse', tool:'💧', vi:'Rửa sạch bọt nào!', en:'Rinse off the foam!'},
           {k:'dry', tool:'towel', vi:'Lau khô giày nhé!', en:'Dry the shoes!'}],
    done:['Giày sạch tinh tươm!','Clean as new!']},
  {id:'table', ic:'🧽', vi:'Lau bàn', en:'Wipe the table', bg:'cl-bg-cream',
    build(b){ const t=el('div','mg-shape pf-table'); t.style.cssText='left:6%;top:24%;width:88%;height:64%'; b.appendChild(t); return {}; },
    zones:[[14,32,86,80]],
    steps:[{k:'scrub', tool:'🧽', dirt:'food', n:7, vi:'Ăn xong, bé lau bàn cho sạch nhé!', en:'Wipe up the crumbs!'}],
    done:['Bàn sạch tinh rồi!','A clean table!']},
  /* GN3 (bản 331): 🐻 Gấu đi ngủ – mỗi bước chọn đúng đồ trong ba món (pick); chọn nhầm thì đồ lắc nhẹ, gấu chỉ đồ đúng. Lời CHỜ DUYỆT */
  {id:'bed', ic:'🐻', vi:'Gấu đi ngủ', en:'Bear\'s bedtime', bg:'cl-bg-blue', night:true, tall:[16,-24,100,124],   // máy dọc: khung cao, cắt hai bên giường (viewBox)
    build(b){ const d=el('div','mg-shape cl-bed', CL_ART.bed); b.appendChild(d); return {bear:d}; },
    zones:[[39,24,61,52]],
    steps:[{k:'pick', a:'towel', n:['khăn mặt','the face towel'], vi:'Gấu buồn ngủ rồi! Mình lấy khăn mặt cho gấu nhé.', en:'Bear is sleepy! Find the face towel.', then:{tool:'towel', dirt:'food', vi:'Lau mặt cho gấu thật nhẹ nào!', en:'Gently wipe Bear\'s face!'}},
           {k:'pick', a:'brush', n:['bàn chải','the toothbrush'], vi:'Giờ gấu đánh răng. Bàn chải đâu nhỉ?', en:'Time to brush teeth. Where is the toothbrush?', then:{tool:'brush', dirt:'germ', n:4, zones:[[41,38,58,54]], vi:'Chải răng cho gấu nào!', en:'Brush Bear\'s teeth!'}},
           {k:'pick', a:'👕', n:['đồ ngủ','the pyjamas'], vi:'Mặc đồ ngủ cho gấu nhé!', en:'Help Bear put on pyjamas!'},
           {k:'pick', a:'blanket', n:['cái chăn','the blanket'], vi:'Đắp chăn cho gấu ấm nào!', en:'Tuck Bear in with the blanket!'},
           {k:'pick', a:'switch', n:['công tắc đèn','the light switch'], vi:'Gấu nằm ngoan rồi. Mình tắt đèn nhé!', en:'Bear is all tucked in. Turn off the light!'}],
    done:['Gấu ngủ rồi. Mình nói khẽ thôi nhé!','Bear is asleep. Let\'s whisper!']}
];
/* bản 335 (DT2): máy dọc – l: chỗ từng hình theo thứ tự build() (Mini.tallLay), z: vùng bẩn [x0,y0,x1,y1]; đều bằng u (khung 100×125u). Cảnh giường dùng khung nhìn SVG (sc.tall). */
const CL_TALL = {
  teeth:{l:[[5,12,90,84],[80,111,24]], z:[[14,30,86,48],[14,60,86,78]]},
  hands:{l:[[26,76,76],[74,76,76],[50,14,22]], z:[[6,52,46,106],[54,52,94,106]]},
  dog:{l:[[50,52,88],[8,80,84,38]], z:[[20,58,80,82]]},
  car:{l:[[0,92,100,33],[52,78,94],[17,44,54]], z:[[16,70,90,98]]},
  dishes:{l:[[34,42,62],[72,86,46],[24,98,38]], z:[[10,32,58,62],[60,76,84,102]]},
  window:{l:[[8,14,84,104]], z:[[14,20,86,112]]},
  bath:{l:[[58,48,70],[6,78,88,42],[78,86,18],[16,50,54]], z:[[34,26,82,70]]},
  shoes:{l:[[40,36,72],[60,88,72]], z:[[10,34,70,56],[30,86,90,106]]},
  table:{l:[[4,16,92,98]], z:[[12,26,88,102]]}
};
/* lớp bẩn canvas: W×H ≤ 256×192; vùng (zones, % của khung) phủ vết mềm; chà = xoá theo nét tay; lưới GX×GY ô đếm phần sạch.
   scrub(x%, y%) gom điểm, vẽ tối đa một lần mỗi khung hình (rAF). onZone(i) khi một vùng sạch ≥ 92% (xoá hẳn phần còn lại). */
function clDirt(board, zones, kind, opt){
  const [W,H,GX,GY]=opt.tall ? [192,240,12,15] : [256,192,16,12], cv=el('canvas','cl-dirt'), x=cv.getContext('2d'); cv.width=W; cv.height=H; board.appendChild(cv);
  const C={mud:[140,104,74], food:[214,164,108], dust:[150,150,155]}[kind]||[140,104,74], R=(opt.tall ? 20 : W*0.085), dec=opt.lv===0 ? 1 : 0.5;
  const Z=zones.map(z=>({x0:z[0]/100*W, y0:z[1]/100*H, x1:z[2]/100*W, y1:z[3]/100*H, cells:[], left:0, done:false}));
  Z.forEach(z=>{ const n=Math.max(3, Math.round((z.x1-z.x0)*(z.y1-z.y0)/700));
    for(let i=0;i<n;i++){ const cx=z.x0+Math.random()*(z.x1-z.x0), cy=z.y0+Math.random()*(z.y1-z.y0), r=R*(0.7+Math.random()*0.6), g=x.createRadialGradient(cx,cy,0,cx,cy,r);
      g.addColorStop(0, `rgba(${C},.9)`); g.addColorStop(0.6, `rgba(${C},.75)`); g.addColorStop(1, `rgba(${C},0)`); x.fillStyle=g; x.beginPath(); x.arc(cx,cy,r,0,7); x.fill(); }
    if(kind==='food') for(let i=0;i<n*2;i++){ x.fillStyle=`rgba(${C.map(v=>v-40)},.8)`; x.beginPath(); x.arc(z.x0+Math.random()*(z.x1-z.x0), z.y0+Math.random()*(z.y1-z.y0), 2+Math.random()*2.5, 0, 7); x.fill(); } });
  // ô lưới bẩn: tâm ô nằm trong vùng
  const hp=new Float32Array(GX*GY), zof=new Int16Array(GX*GY).fill(-1); let tot=0;
  for(let j=0;j<GY;j++) for(let i=0;i<GX;i++){ const cx=(i+.5)*W/GX, cy=(j+.5)*H/GY, k=j*GX+i, zi=Z.findIndex(z=>cx>=z.x0 && cx<=z.x1 && cy>=z.y0 && cy<=z.y1);
    if(zi>=0){ hp[k]=1; zof[k]=zi; Z[zi].cells.push(k); Z[zi].left++; tot++; } }
  let q=[], last=null, raf=0, clean=0;
  // xoay máy giữa bước chà (DT2): ô nào ở lớp cũ đã sạch thì ô cùng chỗ trong vùng cũng sạch
  if(opt.from){ x.save(); x.globalCompositeOperation='destination-out'; Z.forEach((z,zi)=>{ if(opt.from.isDone(zi)){ z.done=true; z.left=0; z.cells.forEach(k=>{ hp[k]=0; clean++; }); x.fillRect(z.x0-R*1.4, z.y0-R*1.4, z.x1-z.x0+2.8*R, z.y1-z.y0+2.8*R); return; }
      z.cells.forEach(k=>{ const cx=(k%GX+.5)*W/GX, cy=(Math.floor(k/GX)+.5)*H/GY, v=opt.from.at(zi, (cx-z.x0)/(z.x1-z.x0), (cy-z.y0)/(z.y1-z.y0)); hp[k]=v; if(v<=0){ clean++; z.left--; x.beginPath(); x.arc(cx,cy,R*.8,0,7); x.fill(); } }); }); x.restore(); }
  const cellsNear=(ax,ay,bx,by)=>{ const out=[]; const minI=Math.max(0, Math.floor((Math.min(ax,bx)-R)/W*GX)), maxI=Math.min(GX-1, Math.floor((Math.max(ax,bx)+R)/W*GX)),
      minJ=Math.max(0, Math.floor((Math.min(ay,by)-R)/H*GY)), maxJ=Math.min(GY-1, Math.floor((Math.max(ay,by)+R)/H*GY)), dx=bx-ax, dy=by-ay, L2=dx*dx+dy*dy||1;
    for(let j=minJ;j<=maxJ;j++) for(let i=minI;i<=maxI;i++){ const cx=(i+.5)*W/GX, cy=(j+.5)*H/GY, t=Math.max(0, Math.min(1, ((cx-ax)*dx+(cy-ay)*dy)/L2)), px=ax+t*dx, py=ay+t*dy;
      if((cx-px)**2+(cy-py)**2<=R*R) out.push(j*GX+i); } return out; };
  const flush=()=>{ raf=0; if(!q.length || !cv.isConnected) return; x.save(); x.globalCompositeOperation='destination-out'; x.lineCap=x.lineJoin='round'; x.lineWidth=R*2;
    x.beginPath(); for(const [a,b] of q){ x.moveTo(a[0],a[1]); x.lineTo(b[0]+0.01,b[1]); } x.stroke(); x.restore(); q=[]; };
  const zoneDone=zi=>{ const z=Z[zi]; if(z.done) return; z.done=true; z.cells.forEach(k=>{ if(hp[k]>0){ hp[k]=0; clean++; } });
    x.save(); x.globalCompositeOperation='destination-out'; x.fillStyle='#000'; x.fillRect(z.x0-R*.6, z.y0-R*.6, z.x1-z.x0+1.2*R, z.y1-z.y0+1.2*R); x.restore();
    opt.onZone && opt.onZone(zi, {x:(z.x0+z.x1)/2/W*100, y:(z.y0+z.y1)/2/H*100}); };
  return {
    cv, opt, frac:()=>tot ? clean/tot : 1, done:()=>Z.every(z=>z.done),
    lift(){ last=null; },
    isDone:zi=>Z[zi].done,
    at(zi, rx, ry){ const z=Z[zi], px=z.x0+rx*(z.x1-z.x0), py=z.y0+ry*(z.y1-z.y0); let b=1, d=1e9; z.cells.forEach(k=>{ const e=((k%GX+.5)*W/GX-px)**2+((Math.floor(k/GX)+.5)*H/GY-py)**2; if(e<d){ d=e; b=hp[k]; } }); return b; },
    scrub(px, py){ const p=[px/100*W, py/100*H], a=last||p; last=p; q.push([a,p]); if(!raf) raf=requestAnimationFrame(flush);
      for(const k of cellsNear(a[0],a[1],p[0],p[1])){ if(hp[k]<=0) continue; hp[k]-=dec; const z=Z[zof[k]]; if(hp[k]<=0){ clean++; z.left--; opt.onCell && opt.onCell((k%GX+.5)/GX*100, (Math.floor(k/GX)+.5)/GY*100); } }
      Z.forEach((z, zi)=>{ if(!z.done && z.left<=z.cells.length*0.08) zoneDone(zi); }); },
    zones:Z.map(z=>[z.x0/W*100, z.y0/H*100, z.x1/W*100, z.y1/H*100]),
    next(){ const z=Z.find(z=>!z.done); return z ? [(z.x0+z.x1)/2/W*100, (z.y0+z.y1)/2/H*100] : null; },
    free(){ cancelAnimationFrame(raf); cv.width=cv.height=0; cv.remove(); }
  };
}
function startClean(stage){
  return Mini.run(stage, 'clean', CL_SCENES, ctx=>{
    const sc=ctx.sc, lv=Mini.lv(), s0=session, alive=()=>session===s0 && stage.isConnected;
    const root=el('div','mg mg-clean'), wrap=el('div','mg-wrap'), board=el('div','mg-board cl-board '+sc.bg), tray=el('div','mg-tray');
    const bar=el('div','ck-prog cl-prog'), barIn=el('i'); bar.appendChild(barIn);
    root.append(Mini.head(ctx, `${sc.ic} ${tr(sc.vi, sc.en)}`), wrap, tray); wrap.appendChild(board); stage.appendChild(root);
    const tl=sc.tall, tt=CL_TALL[sc.id];
    ctx.off.push(Mini.fit(wrap, board, 4/3, {tall:tl ? tl[2]/tl[3] : Mini.TALL}));
    const T=sc.build(board)||{}; let isT=false;
    if(tt) Mini.tallLay(board, [...board.children], tt.l);
    /* vùng bẩn (% của khung) theo chiều máy đang cầm */
    const zmap=(Z, on=isT)=>!on ? Z : tl ? Z.map(z=>z.map((v,i)=>i%2 ? (v-tl[1])/tl[3]*100 : (v*1.33-tl[0])/tl[2]*100)) : tt.z.map(z=>z.map((v,i)=>i%2 ? v*Mini.TALL : v));
    /* HT4 (bản 316): 🎵 bài rửa tay – chỉ nhạc, nhỏ, để không che lời dặn; bé tự bật */
    if(sc.id==='hands' && typeof SONG_LIB!=='undefined'){ const S=SONG_LIB.find(s=>s.theme==='wash'), b=S && el('button','cl-song','🎵'); if(b){ let on=false; const set=v=>{ on=v; b.classList.toggle('on',on); b.setAttribute('aria-pressed',String(on)); if(on){ const go=()=>{ if(on){ Player.play(S, null, go); if(Player.bus) Player.bus.gain.value=0.35; } }; go(); } else if(Player.song===S) Player.stop(); };
      b.setAttribute('aria-label',tr('Bật nhạc rửa tay','Play the washing song')); b.onpointerdown=e=>e.stopPropagation(); b.onclick=e=>{ e.stopPropagation(); set(!on); }; board.appendChild(b); ctx.off.push(()=>set(false)); } }
    const tool=el('div','cl-tool'); board.append(tool, bar);
    let spots=[], mode=null, hp0=3, dirt=null, cur={};
    /* xoay máy giữa ván: vết, bọt, giọt nước và lớp bẩn sang đúng chỗ trong khung mới, phần đã sạch giữ nguyên */
    Mini.onTall(board, on=>{ if(tl){ board.classList.toggle('cl-tall', on); board.querySelector('.cl-svg').setAttribute('viewBox', on ? tl.join(' ') : '0 0 133 100'); }
      if(on===isT) return; const A=zmap(cur.zones||sc.zones, isT), B=zmap(cur.zones||sc.zones, on); isT=on;
      board.querySelectorAll('.cl-spot').forEach(s=>{ const c=z=>Math.hypot((z[0]+z[2])/2-s.x, (z[1]+z[3])/2-s.y); let k=A.findIndex(z=>s.x>=z[0]-2 && s.x<=z[2]+2 && s.y>=z[1]-2 && s.y<=z[3]+2); if(k<0) k=A.reduce((b,z,i)=>c(z)<c(A[b]) ? i : b, 0);
        const a=A[k], b=B[k]; s.x=b[0]+(s.x-a[0])/(a[2]-a[0])*(b[2]-b[0]); s.y=b[1]+(s.y-a[1])/(a[3]-a[1])*(b[3]-b[1]); s.style.left=s.x+'%'; s.style.top=s.y+'%'; });
      if(dirt){ const d=dirt; dirt=clDirt(board, B, cur.dirt, Object.assign({}, d.opt, {tall:on, from:d})); d.free(); }
      board.querySelector('.cl-hint')?.remove(); });
    ctx.off.push(()=>{ if(dirt){ dirt.free(); dirt=null; } });
    // điểm ngẫu nhiên trong các vùng, cách nhau đủ xa
    const points=n=>{ const out=[]; for(let t=0; out.length<n && t<400; t++){ const Z=zmap(cur.zones||sc.zones), z=Z[out.length % Z.length];
      const x=z[0]+Math.random()*(z[2]-z[0]), y=z[1]+Math.random()*(z[3]-z[1]); if(out.every(p=>Math.hypot(p[0]-x, (p[1]-y)*0.75)>9) || t>300) out.push([x,y]); } return out; };
    const spot=(kind, x, y, hp)=>{ const s=el('div','cl-spot k-'+kind, kind==='germ' ? '🦠' : kind==='drop' ? '💧' : '');
      s.x=x; s.y=y; s.hp=s.hp0=hp; s.kind=kind; s.style.left=x+'%'; s.style.top=y+'%'; if(kind==='germ') s.style.animationDelay=(Math.random()*0.8)+'s';
      board.appendChild(s); spots.push(s); return s; };
    const foamAt=(x, y)=>{ const f=el('div','cl-spot k-foam'); f.x=x+rnd(5)-2; f.y=y+rnd(5)-2; f.kind='foam'; f.style.left=f.x+'%'; f.style.top=f.y+'%'; board.appendChild(f); };
    const toolHTML=t=>t==='towel' ? '<span class="cl-towel"></span>' : t==='brush' ? CL_BRUSH : t==='blanket' ? '<span class="cl-blk"></span>' : t==='switch' ? '<span class="cl-sw"><i></i></span>' : t;
    const setTool=t=>{ tool.innerHTML=toolHTML(t); };
    const progress=()=>{ let p; if(dirt) p=dirt.frac(); else { const tot=spots.reduce((a,s)=>a+s.hp0,0), left=spots.reduce((a,s)=>a+Math.max(0,s.hp),0); p=tot ? 1-left/tot : 0; } barIn.style.width=(p*100)+'%'; return p; };
    // xong một vùng: ding nhẹ + vài hạt lấp lánh (không rung màn, không pháo hoa)
    const ding=(x, y)=>{ tone(1320,0.16,'sine',0,0.08); tone(1760,0.2,'sine',0.07,0.05); stage.__lastDing=(stage.__lastDing||0)+1;
      for(let i=0;i<5;i++){ const s=el('span','cl-sparkle cl-zs','✨'); s.style.left=(x+rnd(16)-8)+'%'; s.style.top=(y+rnd(14)-7)+'%'; s.style.animationDelay=(i*0.08)+'s'; board.appendChild(s); setTimeout(()=>s.remove(), 1300); } };
    let finishStep=null, lastP=null, down=false;
    const hitAt=(cx, cy)=>{
      const r=board.getBoundingClientRect(), x=(cx-r.left)/r.width*100, y=(cy-r.top)/r.height*100;
      tool.style.left=x+'%'; tool.style.top=y+'%';
      if(!mode) return;
      if(lastP && Math.hypot(cx-lastP.x, cy-lastP.y) < 4) return; lastP={x:cx, y:cy};
      if(Math.random()<0.35) noise(0.06,'bandpass', mode==='scrub' ? 2600 : 1400, 0.05*(1-0.7*(dirt ? dirt.frac() : 0)));   // âm chà nhỏ dần khi gần sạch
      if(dirt){ dirt.scrub(x, y); progress(); if(dirt.done()){ const f=finishStep; finishStep=null; f && f(); } return; }
      let hit=false;
      spots.forEach(s=>{ if(s.hp<=0) return; if(Math.hypot(s.x-x, (s.y-y)*0.75) > 9) return; hit=true;
        s.hp--; s.style.opacity=0.15+0.85*s.hp/s.hp0; s.style.scale=0.7+0.3*s.hp/s.hp0;
        if(s.hp<=0){ s.classList.add('gone'); setTimeout(()=>s.remove(), 400); s.kind==='germ' ? slide(900,1400,0.1,'sine',0,0.08) : tone(900+rnd(500),0.06,'sine',0,0.07);
          // chà xong vết bẩn thì nổi bọt (chưa tính vào bước này – bước xả nước mới gom bọt lại)
          if(mode==='scrub' && cur.foam) foamAt(s.x, s.y); } });
      if(hit) progress();
      if(spots.length && spots.every(s=>s.hp<=0)){ const f=finishStep; finishStep=null; f && f(); }
    };
    board.addEventListener('pointerdown', e=>{ if(!mode) return; e.preventDefault(); down=true; lastP=null; dirt && dirt.lift(); board.classList.add('scrubbing'); try{ board.setPointerCapture(e.pointerId); }catch(_){} hitAt(e.clientX, e.clientY); board.querySelector('.cl-hint')?.remove(); });
    board.addEventListener('pointermove', e=>{ if(down) hitAt(e.clientX, e.clientY); });
    const up=()=>{ down=false; dirt && dirt.lift(); board.classList.remove('scrubbing'); };
    board.addEventListener('pointerup', up); board.addEventListener('pointercancel', up);
    const hint=()=>{ let p=null; if(dirt) p=dirt.next(); else { const s=spots.find(s=>s.hp>0); if(s) p=[s.x, s.y]; }
      if(!p || !mode) return; const h=el('div','cl-hint','👆'); h.style.left=p[0]+'%'; h.style.top=p[1]+'%'; board.appendChild(h); };
    // làm giúp (test / tự chơi): lớp bẩn thì quét từng vùng theo hàng; vết rời thì chà từng vết
    const autoScrub=async()=>{ for(let g=0; g<12 && mode; g++){
      if(dirt){ for(const z of dirt.zones){ if(!mode) break; const r=board.getBoundingClientRect(), X=v=>r.left+v/100*r.width, Y=v=>r.top+v/100*r.height;
          for(let yy=z[1]; yy<=z[3]+0.1; yy+=4){ Mini.fire(board,'pointerdown',X(z[0]),Y(yy)); for(let xx=z[0]; xx<=z[2]+0.1; xx+=3) Mini.fire(board,'pointermove',X(xx),Y(yy)); Mini.fire(board,'pointerup',X(z[2]),Y(yy)); if(!mode) break; }
          await mwait(60); } }
      else for(const s of spots.filter(s=>s.hp>0)){ const r=board.getBoundingClientRect(), cx=r.left+s.x/100*r.width, cy=r.top+s.y/100*r.height;
        Mini.fire(board,'pointerdown',cx,cy); for(let k=0;k<6;k++) Mini.fire(board,'pointermove',cx+(k%2?7:-7),cy+(k%3)*3); Mini.fire(board,'pointerup',cx,cy); }
      await mwait(200); } };

    function stepScrub(st){ return new Promise(done=>{
      cur=st; spots=[]; mode=st.k; setTool(st.tool); tray.innerHTML=''; tray.appendChild(el('div','mg-item cl-toolicon', toolHTML(st.tool)));
      hp0 = lv===0 ? 3 : 4;
      if(st.k==='scrub'){
        if(st.dirt==='germ') points(lv===0 ? Math.max(4, st.n-2) : st.n).forEach(([x,y])=>spot(st.dirt, x, y, hp0));
        else { let nf=0; dirt=clDirt(board, zmap(st.zones||sc.zones), st.dirt, {lv, tall:isT, onZone:(zi, c)=>ding(c.x, c.y), onCell:(x, y)=>{ if(st.foam && nf<8 && Math.random()<0.3){ nf++; foamAt(x, y); } }}); }
      }
      if(st.k==='rinse'){ const old=[...board.querySelectorAll('.cl-spot.k-foam')]; old.forEach(o=>{ spots.push(o); o.hp=o.hp0=2; }); if(!old.length) points(5).forEach(([x,y])=>spot('foam', x, y, 2)); }
      if(st.k==='dry') points(lv===0 ? 4 : 6).forEach(([x,y])=>spot('drop', x, y, 2));
      bar.classList.add('on'); progress(); say(tr(st.vi, st.en)); later(hint, 2600);
      finishStep=()=>{ mode=null; bar.classList.remove('on'); sfx.sparkle(); board.querySelector('.cl-hint')?.remove();
        if(dirt){ const d=dirt; dirt=null; later(()=>d.free(), 400); }
        // bước chà có bọt: chờ bọt cuối nổi lên rồi mới sang bước xả
        later(done, st.foam ? 700 : 500); };
      stage.__step=autoScrub;
    }); }
    function stepGive(st){ return new Promise(done=>{
      tray.innerHTML=''; const it=el('div','mg-item', st.a); tray.appendChild(it); const to=T[st.to];
      say(tr(st.vi, st.en));
      const ok=()=>{ if(it.locked) return; it.locked=true; it.remove(); sfx.drop(); to.classList.add('has'); to.appendChild(el('span','cl-on', st.a)); burstAt(to, 8); later(done, 700); };
      Mini.drag(it, {targets:()=>[to], onOk:ok, onMiss:()=>{}}); it.onclick=ok;
      stage.__step=async()=>Mini.autoDrag(it, to);
    }); }
    function stepTap(st){ return new Promise(done=>{
      tray.innerHTML=''; const b=el('button','mg-item cl-tapbtn', st.e); tray.appendChild(b); say(tr(st.vi, st.en));
      b.onclick=()=>{ if(b.disabled) return; b.disabled=true; sfx.whoosh(); const fx=el('div','cl-fx '+st.fx); board.appendChild(fx);
        if(st.clear) board.querySelectorAll('.cl-spot.k-foam').forEach(f=>{ f.classList.add('gone'); setTimeout(()=>f.remove(), 400); });   // nhổ bọt: bọt trong miệng hết
        later(()=>{ fx.classList.add('off'); later(()=>fx.remove(), 600); done(); }, 1400); };
      stage.__step=async()=>b.click();
    }); }
    /* chọn đúng đồ trong ba món: chạm hoặc kéo tới gấu */
    function stepPick(st){ return new Promise(done=>{
      tray.innerHTML=''; const others=shuffle(sc.steps.filter(x=>x!==st)).slice(0, 2), T3=shuffle([st, ...others]); let ok=false, right=null; say(tr(st.vi, st.en));
      const point=()=>{ board.classList.add('bb-point'); right.classList.add('cl-right'); setTimeout(()=>{ board.classList.remove('bb-point'); right.classList.remove('cl-right'); }, 2200); };
      const choose=(x, it)=>{ if(ok) return; if(x!==st){ sfx.tap(); it.classList.remove('cl-shake'); void it.offsetWidth; it.classList.add('cl-shake'); point(); say(tr('Mình cần '+st.n[0]+' nhé!', 'We need '+st.n[1]+'!')); return; }
        ok=true; sfx.drop(); tray.innerHTML=''; const fin=()=>{ board.classList.add('bb-'+(sc.steps.indexOf(st)+1)); sfx.sparkle(); later(done, 900); };
        if(st.then) stepScrub(Object.assign({k:'scrub'}, st.then)).then(fin); else fin(); };
      T3.forEach(x=>{ const it=el('button','mg-item cl-pick', toolHTML(x.a)); it.setAttribute('aria-label', tr(x.n[0], x.n[1])); if(x===st) right=it; tray.appendChild(it);
        Mini.drag(it, {targets:()=>[T.bear], onOk:()=>choose(x, it), onMiss:()=>{}}); it.onclick=()=>choose(x, it); });
      stage.__step=async()=>right.click(); stage.__wrong=()=>[...tray.querySelectorAll('.cl-pick')].find(x=>x!==right).click();
    }); }
    const RUN={pick:stepPick, scrub:stepScrub, rinse:stepScrub, dry:stepScrub, give:stepGive, tap:stepTap};
    const from = ctx.prog && ctx.prog.step ? Math.min(ctx.prog.step, sc.steps.length) : 0;
    if(sc.night) for(let i=0;i<from;i++) board.classList.add('bb-'+(i+1));   // vào lại giữa chừng: gấu đang ở đúng bước
    (async()=>{
      await mwait(350);
      for(let i=from;i<sc.steps.length;i++){
        if(!alive()) return;
        await RUN[sc.steps[i].k](sc.steps[i]);
        if(!alive()) return;
        ctx.save({step:i+1});
      }
      tray.innerHTML=''; stage.__step=null; if(sc.night){ board.classList.add('mg-quiet'); await mwait(1800); if(!alive()) return; } else board.classList.add('cl-shine');
      for(let i=0;i<6 && !sc.night;i++){ const s=el('span','cl-sparkle','✨'); s.style.left=(15+rnd(70))+'%'; s.style.top=(15+rnd(70))+'%'; s.style.animationDelay=(i*0.12)+'s'; board.appendChild(s); }
      ctx.done(tr(sc.done[0], sc.done[1]));
    })();
    stage.__auto=async n=>{ let k=0; for(let g=0; g<80 && !stage.querySelector('.mg-done'); g++){ if(n!=null && k>=n) break; if(stage.__step){ const f=stage.__step; stage.__step=null; await f(); k++; } await mwait(300); } };
  });
}
GAMES.clean = {ic:'🛁', vi:'Bé sạch sẽ', en:'Squeaky clean', bg:'#86b6c9', start:startClean, mascot:false};
