'use strict';
/* =========================================================
   LÕI CẮT GHÉP HÌNH GỖ (bản 259, PF1) – hàm thuần (không DOM), dùng chung cho luồng chính (dự phòng) và js/woodcut-worker.js.
   Chuyển nguyên thuật toán cũ của woodCut / woodBoard (js/woodpuz.js) sang đây để Worker và luồng chính ra kết quả giống hệt.
   ========================================================= */
/* cùng thuật toán với seeded() trong woodpuz.js */
function wcSeeded(s){ return () => { s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }

/* D: RGBA R×R. Trả {L: nhãn từng điểm ảnh (-1 = trong suốt), A: alpha, k: số mảnh thật} */
function wcLabels(D, R, k, rnd){
  const N=R*R, A=new Uint8Array(N); for(let i=0;i<N;i++) A[i]=D[i*4+3];
  const pts=[]; for(let y=2;y<R;y+=5) for(let x=2;x<R;x+=5) if(A[y*R+x]>128) pts.push(x,y);
  const P=pts.length/2; if(P<k*4) k=Math.max(1, Math.floor(P/4));
  let S=[]; { const i=Math.floor(rnd()*P); S.push([pts[2*i],pts[2*i+1]]); }
  const dmin=new Float32Array(P).fill(1e12);
  while(S.length<k){ const [sx,sy]=S[S.length-1]; let bi=0, bd=-1;
    for(let i=0;i<P;i++){ const d=(pts[2*i]-sx)**2+(pts[2*i+1]-sy)**2; if(d<dmin[i]) dmin[i]=d; if(dmin[i]>bd){ bd=dmin[i]; bi=i; } }
    S.push([pts[2*bi],pts[2*bi+1]]); }
  for(let it=0;it<8;it++){ const ax=new Float64Array(k), ay=new Float64Array(k), an=new Float64Array(k);
    for(let i=0;i<P;i++){ const x=pts[2*i], y=pts[2*i+1]; let b=0, bd=1e12; for(let j=0;j<k;j++){ const d=(x-S[j][0])**2+(y-S[j][1])**2; if(d<bd){ bd=d; b=j; } } ax[b]+=x; ay[b]+=y; an[b]++; }
    S=S.map((s,j)=>an[j]?[ax[j]/an[j], ay[j]/an[j]]:s); }
  const ph=S.map(()=>[rnd()*6.283, rnd()*6.283, rnd()*6.283]), cell=R/Math.sqrt(k), amp=cell*0.1, f1=6.283/(cell*1.15), f2=6.283/(cell*0.85);
  const L=new Int16Array(N).fill(-1);
  for(let y=0;y<R;y++) for(let x=0;x<R;x++){ const i=y*R+x; if(!A[i]) continue; let b=0, bd=1e12;
    for(let j=0;j<k;j++){ const p=ph[j], d=Math.hypot(x-S[j][0], y-S[j][1]) + amp*(Math.sin(x*f1+p[0])*Math.cos(y*f1+p[1]) + 0.6*Math.sin((x-y)*f2+p[2])); if(d<bd){ bd=d; b=j; } }
    L[i]=b; }
  // giữ khối lớn nhất của mỗi mảnh
  const comp=new Int32Array(N).fill(-1), stack=new Int32Array(N), size=[], lab=[];
  for(let i=0;i<N;i++){ if(L[i]<0 || comp[i]>=0) continue; const id=size.length, l=L[i]; let n=0, sp=0; stack[sp++]=i; comp[i]=id;
    while(sp){ const c=stack[--sp]; n++; const x=c%R;
      if(x>0 && comp[c-1]<0 && L[c-1]===l){ comp[c-1]=id; stack[sp++]=c-1; } if(x<R-1 && comp[c+1]<0 && L[c+1]===l){ comp[c+1]=id; stack[sp++]=c+1; }
      if(c>=R && comp[c-R]<0 && L[c-R]===l){ comp[c-R]=id; stack[sp++]=c-R; } if(c<N-R && comp[c+R]<0 && L[c+R]===l){ comp[c+R]=id; stack[sp++]=c+R; } }
    size.push(n); lab.push(l); }
  const best=new Array(k).fill(-1); size.forEach((n,id)=>{ const l=lab[id]; if(best[l]<0 || n>size[best[l]]) best[l]=id; });
  for(let i=0;i<N;i++) if(L[i]>=0 && comp[i]!==best[L[i]]) L[i]=-2;
  for(let pass=0, ch=true; ch && pass<400; pass++){ ch=false;
    for(let i=0;i<N;i++){ if(L[i]!==-2) continue; const x=i%R;
      const n=(x>0&&L[i-1]>=0)?L[i-1]:(x<R-1&&L[i+1]>=0)?L[i+1]:(i>=R&&L[i-R]>=0)?L[i-R]:(i<N-R&&L[i+R]>=0)?L[i+R]:-2;
      if(n>=0){ L[i]=n; ch=true; } } }
  for(let i=0;i<N;i++) if(L[i]===-2){ const x=i%R, y=(i-x)/R; let b=0, bd=1e12; for(let j=0;j<k;j++){ const d=(x-S[j][0])**2+(y-S[j][1])**2; if(d<bd){ bd=d; b=j; } } L[i]=b; }
  return {L, A, k};
}

/* từng mảnh: khung bao + điểm ảnh riêng (o) và mép giáp mảnh khác (eo), mép tối đi một chút như rãnh cưa */
function wcPieces(D, L, R, k){
  const N=R*R, out=[];
  for(let j=0;j<k;j++){ let x0=R, y0=R, x1=-1, y1=-1;
    for(let i=0;i<N;i++) if(L[i]===j){ const x=i%R, y=(i-x)/R; if(x<x0) x0=x; if(x>x1) x1=x; if(y<y0) y0=y; if(y>y1) y1=y; }
    if(x1<0) continue;
    const w=x1-x0+1, h=y1-y0+1, o=new Uint8ClampedArray(w*h*4), eo=new Uint8ClampedArray(w*h*4);
    for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){ const i=y*R+x; if(L[i]!==j) continue; const q=((y-y0)*w+(x-x0))*4, s=i*4;
      const edge=(x>0&&L[i-1]>=0&&L[i-1]!==j)||(x<R-1&&L[i+1]>=0&&L[i+1]!==j)||(y>0&&L[i-R]>=0&&L[i-R]!==j)||(y<R-1&&L[i+R]>=0&&L[i+R]!==j);
      const f=edge?0.7:1; o[q]=D[s]*f; o[q+1]=D[s+1]*f; o[q+2]=D[s+2]*f; o[q+3]=D[s+3]; if(edge) eo[q+3]=255; }
    out.push({x:x0, y:y0, w, h, o, eo}); }
  return out;
}

/* tấm gỗ: vân gỗ, rãnh khắc giữa các mảnh, mép lõm (trên-trái tối, dưới-phải sáng) – trả RGBA R×R */
function wcBoard(L, A, R, rnd){
  const o=new Uint8ClampedArray(R*R*4);
  const p1=rnd()*6.28, p2=rnd()*6.28, p3=rnd()*6.28, s=Math.max(3, Math.round(R/110));
  for(let y=0;y<R;y++) for(let X=0;X<R;X++){ const i=y*R+X, a=A[i]; if(!a) continue;
    const g=0.5+0.5*Math.sin((y+R*0.02*Math.sin(X*0.011+p1)+R*0.006*Math.sin(X*0.05+p2))*0.15);
    const g2=0.5+0.5*Math.sin((y*0.9+X*0.04+p3)*0.55);
    let r=238-26*g-8*g2, gg=204-26*g-8*g2, b=158-24*g-8*g2;
    const l=L[i], rl=X<R-1?L[i+1]:l, dl=y<R-1?L[i+R]:l, ll=X>0?L[i-1]:l, ul=y>0?L[i-R]:l;
    let f=1;
    if((rl>=0&&rl!==l)||(dl>=0&&dl!==l)) f=0.66; else if((ll>=0&&ll!==l)||(ul>=0&&ul!==l)) f=1.1;
    const tl=(X<s||y<s)?0:A[i-s*R-s], br=(X+s>=R||y+s>=R)?0:A[i+s*R+s];
    if(tl<80) f*=0.78; else if(br<80) f*=1.08;
    const n=(rnd()-0.5)*6;
    o[i*4]=Math.min(255,r*f+n); o[i*4+1]=Math.min(255,gg*f+n); o[i*4+2]=Math.min(255,b*f+n); o[i*4+3]=a; }
  return o;
}
