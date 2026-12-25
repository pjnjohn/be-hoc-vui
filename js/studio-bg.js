'use strict';
/* =========================================================
   🎬 STUDIO – THAY PHÔNG NỀN (bản 167)
   - 5 phông vẽ bằng code (lâu đài, đáy biển, vũ trụ, vườn hoa, xứ tuyết), có hạt chuyển động nhẹ (bong bóng, sao, tuyết…).
   - Tách bé khỏi nền bằng MediaPipe Selfie Segmenter (vendor/mediapipe/selfie_segmenter.tflite, chạy trong Worker của Studio,
     không gửi hình đi). Mặt nạ nhỏ (≤ 192 px) phóng to mềm mép rồi ghép bé lên phông.
   - Máy chưa tách được (không có Worker, máy chậm, đang chờ mặt nạ đầu tiên): bé đứng trong khung tròn giữa phông.
   - Không có camera: phông đã chọn thay cho phông vẽ sẵn cũ.
   ========================================================= */
const STUDIO_BG_ITEMS = [
  {id:'bg-castle', group:'bg', tab:'frame', vi:'phông lâu đài', en:'castle backdrop',   ipa:'/ˈkæsəl ˈbækdrɑːp/',  ic:'🏰', c:'#f4c6de'},
  {id:'bg-sea',    group:'bg', tab:'frame', vi:'phông đáy biển', en:'under the sea',    ipa:'/ˈʌndər ðə siː/',     ic:'🐠', c:'#86c6e6'},
  {id:'bg-space',  group:'bg', tab:'frame', vi:'phông vũ trụ',   en:'outer space',      ipa:'/ˈaʊtər speɪs/',      ic:'🚀', c:'#4b4a8f'},
  {id:'bg-garden', group:'bg', tab:'frame', vi:'phông vườn hoa', en:'flower garden',    ipa:'/ˈflaʊər ˈɡɑːrdən/', ic:'🌷', c:'#bfe3b0'},
  {id:'bg-snow',   group:'bg', tab:'frame', vi:'phông xứ tuyết', en:'snowy land',       ipa:'/ˈsnoʊi lænd/',       ic:'⛄', c:'#dceefa'}
];
// vẽ phông id phủ kín W × H (một lần, rồi giữ lại)
function studioBgPaint(x, id, W, H){
  const u=Math.min(W, H)/100, grad=(a, b, y0, y1)=>{ const g=x.createLinearGradient(0, y0*H, 0, y1*H); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
  const hill=(y, amp, c, ph)=>{ x.fillStyle=c; x.beginPath(); x.moveTo(0, H); for(let i=0;i<=24;i++){ const t=i/24; x.lineTo(t*W, y*H - Math.sin(t*Math.PI*2+ph)*amp*u); } x.lineTo(W, H); x.fill(); };
  const circ=(cx, cy, r, c)=>{ x.fillStyle=c; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI*2); x.fill(); };
  const cloud=(cx, cy, s)=>{ [[0,0,1],[0.9,0.15,0.75],[-0.9,0.2,0.7],[0.4,-0.45,0.7]].forEach(([dx,dy,r])=>circ(cx+dx*s, cy+dy*s, r*s, 'rgba(255,255,255,.9)')); };
  if(id==='bg-castle'){
    x.fillStyle=grad('#fbd3e8', '#d9c8f5', 0, 0.75); x.fillRect(0, 0, W, H); circ(W*0.82, H*0.14, 9*u, '#fff3b8'); cloud(W*0.2, H*0.12, 6*u); cloud(W*0.62, H*0.2, 4.5*u);
    hill(0.78, 3, '#c9e8c0', 0);
    const cx=W/2, base=H*0.8, tw=7*u, tower=(tx, th, roof)=>{ x.fillStyle='#fdf2fa'; x.fillRect(tx-tw/2, base-th, tw, th); x.fillStyle=roof; x.beginPath(); x.moveTo(tx-tw*0.7, base-th); x.lineTo(tx, base-th-tw*1.6); x.lineTo(tx+tw*0.7, base-th); x.fill(); x.fillStyle='#f6a9c9'; x.fillRect(tx-tw*0.15, base-th-tw*1.9, tw*0.06, tw*0.5); };
    x.fillStyle='#fbe6f3'; x.fillRect(cx-22*u, base-18*u, 44*u, 18*u);
    tower(cx-24*u, 28*u, '#c48fe0'); tower(cx+24*u, 28*u, '#c48fe0'); tower(cx-9*u, 36*u, '#f08cb7'); tower(cx+9*u, 36*u, '#f08cb7');
    x.fillStyle='#d9a2c6'; x.beginPath(); x.arc(cx, base-5*u, 5*u, Math.PI, 0); x.lineTo(cx+5*u, base); x.lineTo(cx-5*u, base); x.fill();
    hill(0.86, 2, '#a9dc9e', 1.3);
  } else if(id==='bg-sea'){
    x.fillStyle=grad('#bfeaf7', '#3f86c9', 0, 1); x.fillRect(0, 0, W, H);
    x.fillStyle='rgba(255,255,255,.12)'; for(let i=0;i<5;i++){ x.beginPath(); x.moveTo(W*(0.1+i*0.2), 0); x.lineTo(W*(0.18+i*0.2), 0); x.lineTo(W*(0.05+i*0.22), H*0.8); x.lineTo(W*(-0.05+i*0.22), H*0.8); x.fill(); }
    hill(0.9, 1.5, '#f3dfb0', 0.5);
    const weed=(wx, h, c)=>{ x.strokeStyle=c; x.lineWidth=2.4*u; x.lineCap='round'; x.beginPath(); x.moveTo(wx, H*0.92); for(let i=1;i<=6;i++) x.lineTo(wx+Math.sin(i*1.3)*3*u, H*0.92-i*h*u/6); x.stroke(); };
    weed(W*0.08, 30, '#3fae7a'); weed(W*0.14, 22, '#5cc58e'); weed(W*0.86, 34, '#3fae7a'); weed(W*0.92, 24, '#5cc58e');
    const fish=(fx, fy, s, c)=>{ x.fillStyle=c; x.beginPath(); x.ellipse(fx, fy, 4*s*u, 2.4*s*u, 0, 0, Math.PI*2); x.fill(); x.beginPath(); x.moveTo(fx+3.5*s*u, fy); x.lineTo(fx+6.5*s*u, fy-2.2*s*u); x.lineTo(fx+6.5*s*u, fy+2.2*s*u); x.fill(); circ(fx-2*s*u, fy-0.5*s*u, 0.5*s*u, '#2d2d3a'); };
    fish(W*0.15, H*0.3, 1.2, '#ffb347'); fish(W*0.82, H*0.42, 1, '#ff7aa8'); fish(W*0.75, H*0.18, 0.8, '#ffe066');
  } else if(id==='bg-space'){
    x.fillStyle=grad('#1d1f4a', '#5b3f8f', 0, 1); x.fillRect(0, 0, W, H);
    for(let i=0;i<70;i++) circ((i*97%100)/100*W, (i*61%100)/100*H, (0.25+(i%3)*0.2)*u, 'rgba(255,248,200,.9)');
    circ(W*0.82, H*0.2, 10*u, '#ffb86b'); x.strokeStyle='rgba(255,230,180,.9)'; x.lineWidth=1.6*u; x.beginPath(); x.ellipse(W*0.82, H*0.2, 17*u, 4.5*u, -0.35, 0, Math.PI*2); x.stroke();
    circ(W*0.14, H*0.14, 6*u, '#f1f0ff'); circ(W*0.12, H*0.13, 1.4*u, '#d6d3f2'); circ(W*0.16, H*0.16, 1*u, '#d6d3f2');
    hill(0.92, 2, '#8c7bc4', 0.8);
  } else if(id==='bg-garden'){
    x.fillStyle=grad('#cdeefe', '#fff4cf', 0, 0.7); x.fillRect(0, 0, W, H); circ(W*0.85, H*0.12, 8*u, '#ffe27a'); cloud(W*0.25, H*0.1, 5*u);
    hill(0.74, 3, '#b8e3a4', 0.3); hill(0.84, 2.5, '#94d17f', 2);
    const fl=(fx, fy, c)=>{ x.strokeStyle='#5aa85a'; x.lineWidth=0.8*u; x.beginPath(); x.moveTo(fx, fy); x.lineTo(fx, fy+6*u); x.stroke(); for(let k=0;k<5;k++){ const a=k*Math.PI*2/5; circ(fx+Math.cos(a)*1.8*u, fy+Math.sin(a)*1.8*u, 1.5*u, c); } circ(fx, fy, 1.1*u, '#ffd84d'); };
    for(let i=0;i<14;i++) fl(W*((i*0.073+0.03)%1), H*(0.86+(i%3)*0.035), ['#ff8fb1','#ffffff','#c9a4ff','#ff9f6b'][i%4]);
  } else {   // bg-snow
    x.fillStyle=grad('#d6ecfb', '#f4f9ff', 0, 0.75); x.fillRect(0, 0, W, H); cloud(W*0.7, H*0.12, 5*u);
    hill(0.76, 3, '#ffffff', 0.6);
    const pine=(px, py, s)=>{ x.fillStyle='#4f9a78'; for(let k=0;k<3;k++){ x.beginPath(); x.moveTo(px, py-(k*5+12)*s*u); x.lineTo(px-(7-k*1.5)*s*u, py-k*5*s*u); x.lineTo(px+(7-k*1.5)*s*u, py-k*5*s*u); x.fill(); } x.fillStyle='rgba(255,255,255,.85)'; x.beginPath(); x.moveTo(px, py-27*s*u); x.lineTo(px-2.5*s*u, py-23*s*u); x.lineTo(px+2.5*s*u, py-23*s*u); x.fill(); };
    pine(W*0.1, H*0.8, 1.1); pine(W*0.2, H*0.82, 0.8); pine(W*0.88, H*0.8, 1.2);
    hill(0.88, 2, '#eef6ff', 2.2);
  }
}
const StudioBg = {
  _scene:{}, _pc:null, _mask:null, maskAt:0, maskN:0, segMs:0, segK:0, status:'off', off:null,   // off: 'slow' | 'error' – thôi tách nền, dùng khung tròn
  scene(id, W, H){ const k=id+'|'+W+'x'+H; let c=this._scene[k];
    if(!c){ for(const o in this._scene){ this._scene[o].width=0; } this._scene={}; c=this._scene[k]=document.createElement('canvas'); c.width=W; c.height=H; studioBgPaint(c.getContext('2d'), id, W, H); }   // chỉ giữ một phông (bộ nhớ canvas iPad)
    return c; },
  thumb(id){ const c=document.createElement('canvas'); c.width=180; c.height=240; studioBgPaint(c.getContext('2d'), id, 180, 240); return c; },
  // hạt chuyển động trên phông (không giữ trạng thái: tính từ thời gian)
  motes(x, id, W, H, t){
    const calm=isCalm(), sp=calm ? 0.3 : 1, u=Math.min(W, H)/100;
    x.save();
    for(let i=0;i<16;i++){ const a=(i*0.618)%1, b=(i*0.371)%1;
      if(id==='bg-sea'){ const y=1-((b+t*0.05*sp*(0.6+a))%1); x.strokeStyle='rgba(255,255,255,.7)'; x.lineWidth=0.4*u; x.beginPath(); x.arc((a+Math.sin(t+i)*0.01)*W, y*H, (0.8+a*1.4)*u, 0, Math.PI*2); x.stroke(); }
      else if(id==='bg-snow'){ const y=(b+t*0.04*sp*(0.6+a))%1; x.fillStyle='rgba(255,255,255,.95)'; x.beginPath(); x.arc((a+Math.sin(t*0.8+i)*0.02)*W, y*H, (0.5+a)*u, 0, Math.PI*2); x.fill(); }
      else if(id==='bg-space'){ const k=0.5+0.5*Math.sin(t*2*sp+i*1.7); x.globalAlpha=k; x.fillStyle='#fff8c8'; x.beginPath(); x.arc(a*W, b*H*0.8, (0.4+k*0.6)*u, 0, Math.PI*2); x.fill(); x.globalAlpha=1; }
      else if(id==='bg-garden'){ const y=(b+t*0.03*sp*(0.5+a))%1; x.fillStyle=i%2 ? 'rgba(255,170,200,.85)' : 'rgba(255,255,255,.85)'; x.beginPath(); x.ellipse((a+Math.sin(t+i)*0.03)*W, y*H*0.8, 0.9*u, 0.5*u, t+i, 0, Math.PI*2); x.fill(); }
      else { const k=0.5+0.5*Math.sin(t*1.6*sp+i*2.1); x.globalAlpha=k*0.9; x.fillStyle='#fff'; x.beginPath(); x.arc(a*W, b*H*0.7, (0.3+k*0.5)*u, 0, Math.PI*2); x.fill(); x.globalAlpha=1; }
    }
    x.restore();
  },
  // mặt nạ từ Worker: {w, h, buf: Uint8 0–255 (độ chắc là người)} → canvas trắng có kênh trong suốt
  setMask(m){
    if(!m || !m.w || !m.h || !m.buf) return; const a=new Uint8Array(m.buf); if(a.length<m.w*m.h) return;
    let c=this._mask; if(!c || c.width!==m.w || c.height!==m.h){ c=this._mask=document.createElement('canvas'); c.width=m.w; c.height=m.h; }
    const im=c.getContext('2d').createImageData(m.w, m.h), d=im.data;
    for(let i=0;i<m.w*m.h;i++){ d[i*4]=d[i*4+1]=d[i*4+2]=255; d[i*4+3]=a[i]; }
    c.getContext('2d').putImageData(im, 0, 0); this.maskAt=performance.now(); this.maskN++;
  },
  fresh(){ return !!this._mask && performance.now()-this.maskAt<700; },
  // vẽ camera lật gương phủ kín (cùng phép biến đổi cho video và mặt nạ để khớp nhau)
  cover(x, src, sw, sh, W, H){ const s=Math.max(W/sw, H/sh), w=sw*s, h=sh*s; x.save(); x.translate(W, 0); x.scale(-1, 1); x.drawImage(src, (W-w)/2, (H-h)/2, w, h); x.restore(); },
  // ghép: phông → bé (camera cắt theo mặt nạ). Chưa có mặt nạ thì bé đứng trong khung tròn
  draw(x, id, W, H, v, t){
    x.drawImage(this.scene(id, W, H), 0, 0); this.motes(x, id, W, H, t);
    const vw=v.videoWidth, vh=v.videoHeight;
    if(this.fresh()){
      let p=this._pc; if(!p || p.width!==W || p.height!==H){ if(p) p.width=0; p=this._pc=document.createElement('canvas'); p.width=W; p.height=H; }
      const px=p.getContext('2d'); px.globalCompositeOperation='source-over'; px.clearRect(0, 0, W, H); this.cover(px, v, vw, vh, W, H);
      px.globalCompositeOperation='destination-in'; px.imageSmoothingEnabled=true; this.cover(px, this._mask, vw, vh, W, H); px.globalCompositeOperation='source-over';
      x.drawImage(p, 0, 0); this.status='cut'; return;
    }
    const rx=W*0.4, ry=Math.min(H*0.4, rx*1.35), cx=W/2, cy=H*0.47;
    x.save(); x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI*2); x.clip(); this.cover(x, v, vw, vh, W, H); x.restore();
    x.save(); x.strokeStyle='rgba(255,255,255,.95)'; x.lineWidth=Math.max(4, W*0.012); x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI*2); x.stroke(); x.restore();
    this.status='window';
  },
  reset(){ for(const o in this._scene) this._scene[o].width=0; this._scene={}; if(this._pc) this._pc.width=0; this._pc=null; this._mask=null; this.maskAt=0; this.maskN=0; this.segMs=0; this.segK=0; this.status='off'; this.off=null; },
  // thời gian tách mỗi khung (ms): máy quá chậm (trung bình > 80 ms sau 10 khung) thì thôi tách, giữ nhận diện mặt
  timing(ms){ if(!ms) return; this.segK++; this.segMs=this.segK===1 ? ms : this.segMs*0.85+ms*0.15; if(this.segK>10 && this.segMs>80) this.off='slow'; }
};
