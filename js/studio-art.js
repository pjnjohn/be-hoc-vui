'use strict';
/* =========================================================
   🎨 TRANH BIẾT NHẢY (bản 165) – tranh bé vẽ ở Phòng vẽ thành bạn nhảy trong 🎬 Studio
   - Lấy tranh của bé đang chơi từ bộ sưu tập (Art, IndexedDB), ghép lớp màu + nét tranh gốc.
   - Cắt nền giấy trắng (loang từ mép vào, nét đen giữ phần bên trong), cắt sát, thêm viền trắng như hình dán.
   - Uốn như thạch theo nhịp nhạc: chia tranh thành các dải ngang, chân đứng yên, thân lắc, đầu lúc lắc,
     nén xuống mỗi phách rồi bật lên. Máy bật "giảm chuyển động" thì uốn nhẹ.
   Không gửi tranh đi đâu. Ảnh đã cắt giữ trong bộ nhớ, tối đa ART_CAP tranh.
   ========================================================= */
const ART_MAX = 12, ART_CAP = 6, ART_SIZE = 512;

/* vẽ ảnh img (đã cắt) uốn như thạch: chân giữa ở (cx, baseY), cỡ w × h (px canvas), t giây, beat giây/phách, k độ mạnh (0–1) */
function studioJelly(ctx, img, cx, baseY, w, h, t, beat, k){
  const N=28, iw=img.width||img.naturalWidth, ih=img.height||img.naturalHeight; if(!iw || !ih) return [];
  const ph=2*Math.PI*t/beat, sq=0.06*k*Math.cos(ph), hop=-0.035*k*h*Math.max(0, -Math.cos(ph)), hs=h*(1-sq)/N, out=[];
  for(let i=0;i<N;i++){
    const u=1-(i+0.5)/N;                                   // độ cao của dải: 0 ở chân, 1 ở đỉnh
    const sway=0.10*k*w*Math.sin(ph/2)*Math.pow(u, 1.6);   // thân lắc qua lại (2 phách một lần)
    const wob=0.035*k*w*Math.sin(ph+u*3)*Math.pow(u, 3);    // đầu lúc lắc
    const ws=1+sq*1.2*Math.sin(Math.PI*u);                  // nén xuống thì phình bụng
    const dw=w*ws, dx=cx+sway+wob-dw/2, dy=baseY+hop-(N-i)*hs;
    ctx.drawImage(img, 0, i*ih/N, iw, ih/N, dx, dy, dw, hs+0.8);
    out.push(dx+dw/2-cx);
  }
  return out;   // độ lệch tâm từng dải (cho test)
}

const StudioArt = {
  items:[], cut:{}, order:[], loaded:false, _kid:null,
  id(rec){ return 'art:'+rec.id; },
  // danh sách tranh của bé đang chơi (mới nhất trước) → mục bạn nhảy trong khay
  async load(){
    this._kid=KID; let recs=[];
    try{ if(typeof Art==='object'){ await Art.busy; recs=await Art.list(); } }catch(e){ recs=[]; }
    if(this._kid!==KID) return this.items;
    this.items=recs.slice(0, ART_MAX).map(r=>({id:this.id(r), group:'buddy', vi:'tranh của bé', en:'my drawing', ipa:'/maɪ ˈdrɔːɪŋ/', ic:'🎨', c:'#fff', rec:r}));
    this.loaded=true; return this.items;
  },
  item(id){ return this.items.find(x=>x.id===id) || null; },
  // ảnh nhỏ cho khay (ảnh thumb đã lưu sẵn, không phải cắt) – chưa tải xong thì null
  thumbs:{},
  thumb(id, done){
    const k=this.thumbs[id]; if(k) return k.ok ? k.im : null;
    const it=this.item(id); if(!it || !it.rec.thumb) return null;
    const im=new Image(), url=URL.createObjectURL(it.rec.thumb), rec=this.thumbs[id]={im, ok:false};
    im.onload=()=>{ URL.revokeObjectURL(url); rec.ok=true; done && done(id); }; im.onerror=()=>URL.revokeObjectURL(url); im.src=url;
    return null;
  },
  // ảnh đã cắt (canvas) – chưa xong thì null; xong thì gọi done()
  img(id, done){
    const k=this.cut[id]; if(k) return k.el || null;
    const it=this.item(id); if(!it) return null;
    const rec=this.cut[id]={el:null}; this.order.push(id);
    while(this.order.length>ART_CAP){ const old=this.order.shift(); const o=this.cut[old]; if(o && o.el){ o.el.width=o.el.height=0; } delete this.cut[old]; }
    this.make(it.rec).then(c=>{ if(this.cut[id]===rec){ rec.el=c; done && done(id); } }, ()=>{});
    return null;
  },
  // ghép lớp màu + nét tranh gốc (cỡ ART_SIZE)
  async compose(rec){
    const S=ART_SIZE, c=document.createElement('canvas'); c.width=c.height=S; const x=c.getContext('2d');
    x.fillStyle='#fff'; x.fillRect(0,0,S,S);
    if(rec.img){ const url=URL.createObjectURL(rec.img);
      try{ const im=await new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=rej; i.src=url; }); x.drawImage(im, 0, 0, S, S); } finally{ URL.revokeObjectURL(url); } }
    const pic=rec.pic && typeof PICS==='object' ? PICS.find(p=>p.en===rec.pic) : null;
    if(pic && !pic.blank){ const n=typeof N==='number' ? N : 800, l=document.createElement('canvas'); l.width=l.height=n; const lx=l.getContext('2d');
      lx.lineWidth=9; lx.lineCap='round'; lx.lineJoin='round'; lx.strokeStyle='#2d2d3a'; try{ pic.draw(lx); }catch(e){}
      x.drawImage(l, 0, 0, S, S); l.width=l.height=0; }
    return c;
  },
  async make(rec){ return studioArtCut(await this.compose(rec)); },
  reset(){ Object.values(this.cut).forEach(o=>{ if(o && o.el) o.el.width=o.el.height=0; }); this.cut={}; this.order=[]; this.thumbs={}; this.items=[]; this.loaded=false; }
};

/* cắt nền trắng từ mép vào, cắt sát, viền trắng 6 px + bóng mờ – trả canvas mới (nền trong suốt) */
function studioArtCut(src){
  const W=src.width, H=src.height, x=src.getContext('2d'), im=x.getImageData(0,0,W,H), d=im.data, seen=new Uint8Array(W*H), st=[];
  const white=i=>d[i*4]>232 && d[i*4+1]>232 && d[i*4+2]>232;
  for(let i=0;i<W;i++){ st.push(i, (H-1)*W+i); } for(let j=0;j<H;j++){ st.push(j*W, j*W+W-1); }
  while(st.length){ const p=st.pop(); if(seen[p] || !white(p)) continue; seen[p]=1; d[p*4+3]=0;
    const px=p%W; if(px>0) st.push(p-1); if(px<W-1) st.push(p+1); if(p>=W) st.push(p-W); if(p<W*(H-1)) st.push(p+W); }
  let x0=W, y0=H, x1=-1, y1=-1;
  for(let j=0;j<H;j++) for(let i=0;i<W;i++) if(d[(j*W+i)*4+3]>0){ if(i<x0) x0=i; if(i>x1) x1=i; if(j<y0) y0=j; if(j>y1) y1=j; }
  if(x1<0){ x0=0; y0=0; x1=W-1; y1=H-1; for(let i=3;i<d.length;i+=4) d[i]=255; }   // trang trắng tinh: giữ cả tờ
  x.putImageData(im, 0, 0);
  const P=10, w=x1-x0+1, h=y1-y0+1, out=document.createElement('canvas'); out.width=w+2*P; out.height=h+2*P;
  const o=out.getContext('2d'), sil=document.createElement('canvas'); sil.width=out.width; sil.height=out.height; const s=sil.getContext('2d');
  s.drawImage(src, x0, y0, w, h, P, P, w, h); s.globalCompositeOperation='source-in'; s.fillStyle='#fff'; s.fillRect(0,0,sil.width,sil.height);
  const ring=document.createElement('canvas'); ring.width=out.width; ring.height=out.height; const rg=ring.getContext('2d');
  for(let a=0;a<16;a++){ const r=6, an=a*Math.PI/8; rg.drawImage(sil, Math.cos(an)*r, Math.sin(an)*r); }
  o.save(); o.shadowColor='rgba(40,20,70,.28)'; o.shadowBlur=8; o.shadowOffsetY=3; o.drawImage(ring, 0, 0); o.restore();
  o.drawImage(src, x0, y0, w, h, P, P, w, h);
  ring.width=ring.height=0; sil.width=sil.height=0; src.width=src.height=0;
  return out;
}
