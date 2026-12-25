'use strict';
/* =========================================================
   🧪 PHA MÀU, kiểu nét, vẽ gương trong Phòng vẽ (bản 363, MT2). Lời: CHỜ DUYỆT
   - PaintMix: pha như màu vẽ. Ba màu cơ bản đỏ, vàng, lam; hai màu bằng nhau ra cam, xanh lá, tím; cả ba ra nâu; tỉ lệ khác thì nội suy trong OKLab. Thêm trắng thì nhạt, thêm đen thì đậm.
     Màu vừa pha vào myColors (theo bé, tối đa 6 màu: [mã, tên Việt, tên Anh]).
   - PaintLine: cọ chấm, nét đứt, lượn sóng, con dấu nhịp (hình lặp cách đều, xen hai màu). Tính theo quãng đường đã đi nên kéo nhanh hay chậm đều cách đều.
   - PaintSym: ma trận của các bản đối xứng (2 phần dọc, 2 phần ngang, 4 phần, 8 phần).
   ========================================================= */
const PaintMix = {
  MAX:6, FULL:6,
  A:{r:'#e53935', y:'#ffd60a', b:'#1e5bd8', ry:'#fb8c00', yb:'#2e9e4f', rb:'#7e3fb0', all:'#7a4a2a', w:'#ffffff', k:'#17171c'},
  DROPS:[['r','đỏ','red'],['y','vàng','yellow'],['b','lam','blue'],['w','trắng','white'],['k','đen','black']],
  lab(h){ const c=[1,3,5].map(i=>{ const v=parseInt(h.slice(i,i+2),16)/255; return v<=.04045 ? v/12.92 : Math.pow((v+.055)/1.055,2.4); }), l=Math.cbrt(.4122214708*c[0]+.5363325363*c[1]+.0514459929*c[2]), m=Math.cbrt(.2119034982*c[0]+.6806995451*c[1]+.1073969566*c[2]), s=Math.cbrt(.0883024619*c[0]+.2817188376*c[1]+.6299787005*c[2]); return [.2104542553*l+.793617785*m-.0040720468*s, 1.9779984951*l-2.428592205*m+.4505937099*s, .0259040371*l+.7827717662*m-.808675766*s]; },
  hex(L){ const l=(L[0]+.3963377774*L[1]+.2158037573*L[2])**3, m=(L[0]-.1055613458*L[1]-.0638541728*L[2])**3, s=(L[0]-.0894841775*L[1]-1.291485548*L[2])**3; return '#'+[4.0767416621*l-3.3077115913*m+.2309699292*s, -1.2684380046*l+2.6097574011*m-.3413193965*s, -.0041960863*l-.7034186147*m+1.707614701*s].map(v=>{ v=v<=.0031308 ? 12.92*v : 1.055*Math.pow(v,1/2.4)-.055; return Math.round(Math.max(0,Math.min(1,v))*255).toString(16).padStart(2,'0'); }).join(''); },
  blend(W){ const o=[0,0,0]; W.forEach(([h,w])=>{ if(w) this.lab(h).forEach((v,i)=>{ o[i]+=v*w; }); }); return this.hex(o); },
  /* q: số giọt từng màu {r,y,b,w,k} → {hex, vi, en, term} (term: 1 cơ bản, 2 thứ cấp) */
  calc(q){ const r=q.r||0, y=q.y||0, b=q.b||0, w=q.w||0, k=q.k||0, n=r+y+b, A=this.A; if(!n && !w && !k) return null;
    if(!n){ const h=this.blend([[A.w,w/(w+k)],[A.k,k/(w+k)]]); return w&&k ? {hex:h, vi:'xám', en:'gray', term:0} : w ? {hex:A.w, vi:'trắng', en:'white', term:0} : {hex:A.k, vi:'đen', en:'black', term:0}; }
    const c=Math.min(r,y,b), R=r-c, Y=y-c, B=b-c, W=[[A.all,3*c/n]]; let vi, en, term=0;
    const pair=(p,q1,mix)=>{ const m=Math.min(p[0],q1[0]); W.push([mix,2*m/n],[p[1],(p[0]-m)/n],[q1[1],(q1[0]-m)/n]); };
    if(!B) pair([R,A.r],[Y,A.y],A.ry); else if(!R) pair([Y,A.y],[B,A.b],A.yb); else pair([R,A.r],[B,A.b],A.rb);
    if(c){ vi='nâu'; en='brown'; } else if(!y && !b){ vi='đỏ'; en='red'; term=1; } else if(!r && !b){ vi='vàng'; en='yellow'; term=1; } else if(!r && !y){ vi='lam'; en='blue'; term=1; }
    else if(!b){ [vi,en]=r===y ? ['cam','orange'] : r>y ? ['đỏ cam','red-orange'] : ['vàng cam','yellow-orange']; term=r===y ? 2 : 0; } else if(!r){ [vi,en]=y===b ? ['xanh lá','green'] : y>b ? ['xanh nõn chuối','yellow-green'] : ['xanh lam lục','blue-green']; term=y===b ? 2 : 0; } else { [vi,en]=r===b ? ['tím','purple'] : r>b ? ['tím đỏ','red-purple'] : ['tím xanh','blue-purple']; term=r===b ? 2 : 0; }
    let h=this.blend(W); const T=n+w+k; if(w) h=this.blend([[h,1-w/T],[A.w,w/T]]); if(k) h=this.blend([[h,1-.8*k/T],[A.k,.8*k/T]]);
    if(w||k) term=0; if(w && !k){ if(vi==='đỏ'){ vi='hồng'; en='pink'; } else { vi+=' nhạt'; en='light '+en; } } else if(k && !w){ vi+=' đậm'; en='dark '+en; } else if(w && k){ vi+=' xám'; en='grayish '+en; }
    return {hex:h, vi, en, term}; },
  mine(){ const a=store.get('myColors', []); return Array.isArray(a) ? a.filter(c=>Array.isArray(c) && /^#[0-9a-f]{6}$/.test(c[0])).slice(0,this.MAX) : []; },
  keep(c){ const a=this.mine().filter(x=>x[0]!==c.hex); a.unshift([c.hex,c.vi,c.en]); store.set('myColors', a.slice(0,this.MAX)); },
  close(box){ box.querySelectorAll('.px-mix').forEach(x=>x.remove()); },
  /* o: {use(màu), terms: hiện chữ màu cơ bản / thứ cấp} */
  open(box, o){ this.close(box); const lay=el('div','px-mix'), x=el('button','pt-x','✕'), bowl=el('div','px-bowl'), blob=el('i','px-blob'), name=el('p','px-name'), row=el('div','px-drops'), act=el('div','px-act'); let q={}, n=0; x.setAttribute('aria-label',tr('Đóng','Close')); x.onclick=()=>{ sfx.tap(); stopSpeech(); lay.remove(); };
    const again=el('button','px-b','↩️ '+tr('Pha lại','Start over')), use=el('button','px-b px-go','🖌️ '+tr('Vẽ màu này','Paint with it')); act.append(again,use); bowl.appendChild(blob); lay.append(x,bowl,name,row,act); box.appendChild(lay);
    const show=()=>{ const c=this.calc(q); blob.style.background=c ? c.hex : ''; blob.classList.toggle('in',!!c); use.disabled=again.disabled=!c; name.textContent=''; const t=el('b'); t.textContent=c ? tr(c.vi,c.en) : tr('Kéo hoặc chạm giọt màu vào bát','Drag or tap drops into the bowl'); name.appendChild(t); if(c && c.term && o.terms){ const s=el('small'); s.textContent=c.term===1 ? tr('màu cơ bản','primary colour') : tr('màu thứ cấp','secondary colour'); name.appendChild(s); } return c; };
    const add=(d)=>{ if(n>=this.FULL){ say(tr('Bát đầy rồi! Bé vẽ màu này, hoặc pha lại nhé.','The bowl is full! Paint with it, or start over.')); return; } const was=this.calc(q), first=n===1; q[d[0]]=(q[d[0]]||0)+1; n++; const c=show(); sfx.pop(); animateOnce(blob,'px-swirl'); const same=was && was.hex===c.hex;
      say(!was || same ? [{lang:'vi',text:'Màu '+c.vi},{lang:'en',text:c.en}] : [{lang:'vi',text:(first ? was.vi+' với '+d[1]+' thành ' : 'Thêm '+d[1]+', được ')+c.vi+'!'},{lang:'en',text:(first ? was.en+' and '+d[2]+' make ' : 'Add '+d[2]+': ')+c.en+'!'}]); };
    this.DROPS.forEach(d=>{ const b=el('button','px-drop'), i=el('i'), s=el('small'); i.style.background=this.A[d[0]]; s.textContent=tr(d[1],d[2]); b.append(i,s); b.setAttribute('aria-label',tr('Giọt màu ','Drop: ')+tr(d[1],d[2])); b.dataset.d=d[0]; let g=null, drag=0;
      b.onpointerdown=e=>{ g=[e.clientX,e.clientY]; drag=0; try{ b.setPointerCapture(e.pointerId); }catch(z){} }; b.onpointermove=e=>{ if(!g) return; const dx=e.clientX-g[0], dy=e.clientY-g[1]; if(Math.hypot(dx,dy)>10) drag=1; if(drag) i.style.transform='translate('+dx+'px,'+dy+'px)'; };
      const up=e=>{ if(!g) return; g=null; i.style.transform=''; if(!drag) return; const r=bowl.getBoundingClientRect(); if(e.type==='pointerup' && e.clientX>r.left-20 && e.clientX<r.right+20 && e.clientY>r.top-20 && e.clientY<r.bottom+20) add(d); }; b.onpointerup=up; b.onpointercancel=up; b.onclick=()=>{ if(drag){ drag=0; return; } add(d); }; row.appendChild(b); });
    again.onclick=()=>{ q={}; n=0; sfx.whoosh(); show(); }; use.onclick=()=>{ const c=this.calc(q); if(!c) return; sfx.good(); this.keep(c); lay.remove(); o.use(c); }; show(); say(tr('Pha màu nào! Bé kéo hai giọt màu vào bát nhé.','Let\'s mix! Drag two drops into the bowl.')); return lay; }
};
const PaintLine = {
  K:[['dots','cọ chấm','dots'],['dash','nét đứt','dashes'],['wave','nét lượn sóng','wavy line'],['beat-o','con dấu hình tròn','circle pattern'],['beat-t','con dấu hình tam giác','triangle pattern'],['beat-s','con dấu ngôi sao','star pattern'],['beat-l','con dấu chiếc lá','leaf pattern']],
  is(m){ return this.K.some(k=>k[0]===m); },
  gap(m,s){ return m==='dots' ? s*1.8 : Math.max(26,s*2.4); },
  shape(c,m,x,y,r){ c.beginPath(); if(m==='beat-t'){ c.moveTo(x,y-r); c.lineTo(x+r*.92,y+r*.72); c.lineTo(x-r*.92,y+r*.72); c.closePath(); } else if(m==='beat-s') starP(x,y,r*1.1,r*.48)(c); else if(m==='beat-l'){ c.moveTo(x,y-r*1.1); c.quadraticCurveTo(x+r*1.05,y,x,y+r*1.1); c.quadraticCurveTo(x-r*1.05,y,x,y-r*1.1); } else c.arc(x,y,r,0,Math.PI*2); c.fill(); },
  /* một nét: to(x,y) mỗi lần tay di chuyển. sym(f): vẽ f ở mọi bản đối xứng; col, col2: hai màu xen nhau */
  start(c, m, s, col, col2, sym, x0, y0){ let x=x0, y=y0, d=0, next=0, n=0, last=[x0,y0]; const g=this.gap(m,s), beat=m.startsWith('beat'), put=(px,py)=>{ const k=n++; sym(()=>{ c.fillStyle=beat && k%2 ? col2 : col; if(beat) this.shape(c,m,px,py,g*.38); else { c.beginPath(); c.arc(px,py,s*.5,0,Math.PI*2); c.fill(); } }); next+=g; };
    const seg=(a,b)=>sym(()=>{ c.strokeStyle=col; c.lineWidth=s; c.lineCap='round'; c.lineJoin='round'; c.beginPath(); c.moveTo(a[0],a[1]); c.lineTo(b[0]+(a[0]===b[0] && a[1]===b[1] ? .01 : 0),b[1]); c.stroke(); });
    if(m==='dots' || beat) put(x0,y0); else if(m==='dash') seg(last,last);
    return {get n(){ return n; }, to(x1,y1){ const L=Math.hypot(x1-x,y1-y); if(L<1) return; const ux=(x1-x)/L, uy=(y1-y)/L; if(m==='dots' || beat){ while(next<=d+L){ const t=next-d; put(x+ux*t,y+uy*t); } }
      else for(let t=0;t<L;){ const st=Math.min(4,L-t); t+=st; const D=d+t, px=x+ux*t, py=y+uy*t; if(m==='dash'){ const on=D%(s*4.2)<s*2; if(on) seg(last,[px,py]); last=[px,py]; } else { const a=Math.sin(D/(s*.9))*s*1.1, p=[px-uy*a, py+ux*a]; seg(last,p); last=p; } }
      d+=L; x=x1; y=y1; }}; }
};
const PaintSym = {
  K:[[0,'Vẽ thường','No mirror'],['v','Gương dọc','Left and right'],['h','Gương ngang','Top and bottom'],['4','Gương bốn phần','Four parts'],['8','Gương tám phần','Eight parts']],
  M(k,N){ const I=[1,0,0,1,0,0], V=[-1,0,0,1,N,0], H=[1,0,0,-1,0,N], R=[-1,0,0,-1,N,N], T=[0,1,1,0,0,0]; const four=[I,V,H,R]; const mul=(a,b)=>[a[0]*b[0]+a[2]*b[1], a[1]*b[0]+a[3]*b[1], a[0]*b[2]+a[2]*b[3], a[1]*b[2]+a[3]*b[3], a[0]*b[4]+a[2]*b[5]+a[4], a[1]*b[4]+a[3]*b[5]+a[5]]; return k==='v' ? [I,V] : k==='h' ? [I,H] : k==='4' ? four : k==='8' ? [...four, ...four.map(m=>mul(m,T))] : [I]; },
  lines(k){ const v='<path d="M50 0V100"/>', h='<path d="M0 50H100"/>', x='<path d="M0 0L100 100M100 0L0 100"/>'; return k ? '<svg viewBox="0 0 100 100" preserveAspectRatio="none">'+(k!=='h' ? v : '')+(k!=='v' ? h : '')+(k==='8' ? x : '')+'</svg>' : ''; },
  icon(k){ return '<svg class="px-ic" viewBox="0 0 40 40" aria-hidden="true"><path d="M17 8v24L4 32zM23 8v24l13 0z" fill="'+(k ? '#7e57c2' : '#b9aedb')+'"/><path d="M20 3v34" stroke="#3a3a5a" stroke-width="2" stroke-dasharray="4 3"/></svg>'+(k==='4'||k==='8' ? '<b>'+k+'</b>' : k==='h' ? '<b>↕</b>' : k==='v' ? '<b>↔</b>' : ''); }
};
/* màu ấm, màu mát: a ấm, m mát; trắng, đen, xám thì không */
const PAINT_WARM = {'đỏ':'a','cam':'a','vàng':'a','hồng':'a','hồng phấn':'a','be':'a','nâu':'a','vàng kim':'a','xanh lá':'m','xanh da trời':'m','xanh dương':'m','tím':'m','xanh rêu':'m','ngọc lam':'m'};
