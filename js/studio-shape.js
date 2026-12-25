'use strict';
/* =========================================================
   🎬 STUDIO – khuôn hình (bản 272, SD5): bé đứng trong một khuôn (tròn, tim, sao…), ngoài khuôn là phông.
   Mỗi dạng là hàm (cx, cy, r) → Path2D; khuôn đi theo mặt bé (làm mượt 0,15), không thấy mặt thì đứng giữa.
   Khuôn và khung loại trừ nhau (Studio.pick). Chỉ vẽ canvas, không có CSS riêng.
   ========================================================= */
const STUDIO_SHAPES = (()=>{
  const TAU=Math.PI*2, P=()=>new Path2D();
  const poly=(cx,cy,r,n,rot,inner)=>{ const p=P(); for(let i=0;i<n*(inner ? 2 : 1);i++){ const k=inner ? (i%2 ? inner : 1) : 1, a=rot+i*TAU/(n*(inner ? 2 : 1)); const x=cx+Math.cos(a)*r*k, y=cy+Math.sin(a)*r*k; i ? p.lineTo(x,y) : p.moveTo(x,y); } p.closePath(); return p; };
  return {
    circle:(cx,cy,r)=>{ const p=P(); p.arc(cx,cy,r,0,TAU); return p; },
    oval:(cx,cy,r)=>{ const p=P(); p.ellipse(cx,cy,r*0.78,r*1.08,0,0,TAU); return p; },
    heart:(cx,cy,r)=>{ const p=P(), y=cy-r*0.45; p.moveTo(cx,cy+r*1.0); p.bezierCurveTo(cx-r*1.45,cy+r*0.05,cx-r*1.05,y-r*0.75,cx,y); p.bezierCurveTo(cx+r*1.05,y-r*0.75,cx+r*1.45,cy+r*0.05,cx,cy+r*1.0); p.closePath(); return p; },
    star:(cx,cy,r)=>poly(cx,cy,r*1.12,5,-Math.PI/2,0.58),
    cloud:(cx,cy,r)=>{ const p=P(); [[-0.55,0.15,0.5],[0,-0.25,0.62],[0.55,0.1,0.52],[-0.25,0.45,0.48],[0.3,0.48,0.46]].forEach(([x,y,k])=>{ p.moveTo(cx+x*r+k*r,cy+y*r); p.arc(cx+x*r,cy+y*r,k*r,0,TAU); }); return p; },
    flower:(cx,cy,r)=>{ const p=P(); for(let i=0;i<6;i++){ const a=i*TAU/6, x=cx+Math.cos(a)*r*0.5, y=cy+Math.sin(a)*r*0.5; p.moveTo(x+r*0.48,y); p.arc(x,y,r*0.48,0,TAU); } p.moveTo(cx+r*0.6,cy); p.arc(cx,cy,r*0.6,0,TAU); return p; },
    arch:(cx,cy,r)=>{ const p=P(), w=r*0.85, top=cy-r*0.25; p.moveTo(cx-w,cy+r*1.05); p.lineTo(cx-w,top); p.arc(cx,top,w,Math.PI,0); p.lineTo(cx+w,cy+r*1.05); p.closePath(); return p; },
    tv:(cx,cy,r)=>{ const p=P(), w=r*1.05, h=r*0.85, k=r*0.22; p.moveTo(cx-w+k,cy-h); p.lineTo(cx+w-k,cy-h); p.quadraticCurveTo(cx+w,cy-h,cx+w,cy-h+k); p.lineTo(cx+w,cy+h-k); p.quadraticCurveTo(cx+w,cy+h,cx+w-k,cy+h); p.lineTo(cx-w+k,cy+h); p.quadraticCurveTo(cx-w,cy+h,cx-w,cy+h-k); p.lineTo(cx-w,cy-h+k); p.quadraticCurveTo(cx-w,cy-h,cx-w+k,cy-h); p.closePath(); return p; },
    stamp:(cx,cy,r)=>{ const p=P(), w=r*0.9, h=r*1.08, n=7, sr=r*0.07; p.moveTo(cx-w,cy-h);
      for(let i=0;i<n;i++){ const x=cx-w+(i+0.5)*2*w/n; p.lineTo(x-sr,cy-h); p.arc(x,cy-h,sr,Math.PI,0,true); } p.lineTo(cx+w,cy-h);
      for(let i=0;i<n+1;i++){ const y=cy-h+(i+0.5)*2*h/(n+1); p.lineTo(cx+w,y-sr); p.arc(cx+w,y,sr,-Math.PI/2,Math.PI/2,true); } p.lineTo(cx+w,cy+h);
      for(let i=n-1;i>=0;i--){ const x=cx-w+(i+0.5)*2*w/n; p.lineTo(x+sr,cy+h); p.arc(x,cy+h,sr,0,Math.PI,true); } p.lineTo(cx-w,cy+h);
      for(let i=n;i>=0;i--){ const y=cy-h+(i+0.5)*2*h/(n+1); p.lineTo(cx-w,y+sr); p.arc(cx-w,y,sr,Math.PI/2,-Math.PI/2,true); } p.closePath(); return p; },
    hex:(cx,cy,r)=>poly(cx,cy,r*1.05,6,Math.PI/6)
  };
})();
const STUDIO_SHAPE_ITEMS = [
  ['circle','khuôn tròn','circle shape','/ˈsɜːrkəl ʃeɪp/','⚪','#bfe3ff'], ['oval','khuôn bầu dục','oval shape','/ˈoʊvəl ʃeɪp/','🥚','#ffe9b8'],
  ['heart','khuôn trái tim','heart shape','/hɑːrt ʃeɪp/','💖','#ffc3d6'], ['star','khuôn ngôi sao','star shape','/stɑːr ʃeɪp/','⭐','#fff0a0'],
  ['cloud','khuôn đám mây','cloud shape','/klaʊd ʃeɪp/','☁️','#e3f1ff'], ['flower','khuôn bông hoa','flower shape','/ˈflaʊər ʃeɪp/','🌸','#ffd3ec'],
  ['arch','khuôn cửa vòm','arch shape','/ɑːrtʃ ʃeɪp/','🚪','#e6d8ff'], ['tv','khuôn ti vi','TV shape','/ˌtiːˈviː ʃeɪp/','📺','#d4f2e6'],
  ['stamp','khuôn tem thư','stamp shape','/stæmp ʃeɪp/','📮','#ffe0cc'], ['hex','khuôn lục giác','hexagon shape','/ˈheksəɡɑːn ʃeɪp/','🔷','#cfe8ff']
].map(([k,vi,en,ipa,ic,c])=>({id:'shape-'+k, group:'shape', key:k, vi, en, ipa, ic, c}));
const StudioShape = {
  c:null,
  path(id, cx, cy, r){ const k=id.replace(/^shape-/, ''), f=STUDIO_SHAPES[k]; return f ? f(cx, cy, r) : null; },
  // nền phấn chuyển động chậm khi chưa chọn phông
  pastel(x, W, H, t){ const a=t*0.05, g=x.createLinearGradient(W*(0.5+0.5*Math.cos(a)), 0, W*(0.5-0.5*Math.cos(a)), H);
    g.addColorStop(0, '#fde2ef'); g.addColorStop(0.5, '#e8e0fb'); g.addColorStop(1, '#dcf3ec'); x.fillStyle=g; x.fillRect(0, 0, W, H); },
  // tâm khuôn theo mặt (toạ độ 0–1), làm mượt 0,15; không thấy mặt thì về giữa
  center(face){ const want=face ? {x:face.x, y:face.y+face.w*0.15} : {x:0.5, y:0.46}; const c=this.c || (this.c=Object.assign({}, want));
    c.x+=(want.x-c.x)*0.15; c.y+=(want.y-c.y)*0.15; return c; },
  draw(x, S, id, W, H, v, t){
    if(S.chosen.bg && typeof StudioBg==='object'){ x.drawImage(StudioBg.scene(S.chosen.bg, W, H), 0, 0); StudioBg.motes(x, S.chosen.bg, W, H, t); } else this.pastel(x, W, H, t);
    const F=S.face, track=F.mode==='track' && F.faces.length && performance.now()-F.seenAt<800, c=this.center(track ? F.faces[0] : null);
    const m=Math.min(W, H), r=m*0.38, cx=Math.max(r, Math.min(W-r, c.x*W)), cy=Math.max(r*0.9, Math.min(H-r*0.9, c.y*H)), p=this.path(id, cx, cy, r); if(!p) return false;
    x.save(); x.strokeStyle='rgba(255,255,255,.96)'; x.lineWidth=Math.max(6, m*0.024); x.lineJoin='round'; x.stroke(p); x.restore();   // viền vẽ trước, nét gấp đôi: camera đè lên nửa trong (mây, hoa chỉ còn viền ngoài)
    x.save(); x.clip(p); const s=Math.max(W/v.videoWidth, H/v.videoHeight), w=v.videoWidth*s, h=v.videoHeight*s; x.translate(W, 0); x.scale(-1, 1); x.drawImage(v, (W-w)/2, (H-h)/2, w, h); x.restore();
    const calm=isCalm();
    if(!calm){ x.save(); x.fillStyle='#fffbe0'; for(let i=0;i<6;i++){ const a=i*Math.PI/3+t*0.4, k=0.5+0.5*Math.sin(t*2+i*1.7), px=cx+Math.cos(a)*r*1.12, py=cy+Math.sin(a)*r*1.12, s2=m*0.008*(0.6+k);
      x.globalAlpha=0.5+0.5*k; x.beginPath(); x.moveTo(px, py-s2*2); x.lineTo(px+s2*0.6, py-s2*0.6); x.lineTo(px+s2*2, py); x.lineTo(px+s2*0.6, py+s2*0.6); x.lineTo(px, py+s2*2); x.lineTo(px-s2*0.6, py+s2*0.6); x.lineTo(px-s2*2, py); x.lineTo(px-s2*0.6, py-s2*0.6); x.closePath(); x.fill(); } x.restore(); }
    return true;
  }
};
// ảnh nhỏ trong khay: vẽ bằng mã
if(typeof STUDIO_TRAY_ICON==='object') STUDIO_SHAPE_ITEMS.forEach(it=>{ STUDIO_TRAY_ICON[it.id]=(x, S)=>{ const g=x.createLinearGradient(0, 0, S, S); g.addColorStop(0, '#ffffff'); g.addColorStop(1, it.c);
  const p=StudioShape.path(it.id, S/2, S/2, S*0.36); x.strokeStyle='#8e6bb5'; x.lineWidth=S*0.07; x.lineJoin='round'; x.stroke(p); x.fillStyle=g; x.fill(p); }; });
