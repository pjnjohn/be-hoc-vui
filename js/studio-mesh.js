'use strict';
/* =========================================================
   🤪 STUDIO – LƯỚI 468 ĐIỂM (WebGL2): mặt nạ ôm mặt và biến dạng vui (bản 280, SD7 – docs/superpowers/plans/2026-12-21-studio-cai-tien.md)
   - Worker gửi lưới 468 điểm (x đã lật gương, y, z) của mặt thứ nhất mỗi khung khi bé chọn món cần lưới. Trang chỉ giữ lưới của khung
     đang vẽ (ghi đè mỗi lần, xoá khi tắt nhận mặt). KHÔNG lưu vào storage hay vào clip.
   - Mặt nạ ôm mặt: kết cấu vẽ bằng mã trên khuôn UV của lưới chuẩn (js/studio-mesh-data.js), có ánh sáng Lambert theo pháp tuyến.
   - Mặt vui: kết cấu là khung camera, đỉnh lưới dời theo hiệu ứng (luôn quá đà, không có mức nhẹ).
   - Máy chậm: trung bình > 20 ms trong 30 khung thì vẽ cách khung; vẫn chậm thì tắt, lui về mặt nạ thường (bậc 1).
   - Không có WebGL2: ẩn các món này khỏi khay. Rời Studio: trả texture, buffer và context (WEBGL_lose_context).
   - Có mặt vui lúc quay: clip ghi warp=id, kèm một ảnh nhỏ không hiệu ứng; màn xem lại có nút 👀 Mặt thật.
   Tiền tố CSS: sdm-
   ========================================================= */
const STUDIO_MESH_ITEMS = [
  {id:'mask3d-tiger', group:'mask', vi:'mặt nạ hổ ôm mặt',     en:'tiger face mask',  ipa:'/ˈtaɪɡər feɪs mæsk/',  ic:'🐯', c:'#ffd9a8', fb:'mask-tiger'},
  {id:'mask3d-robot', group:'mask', vi:'mặt nạ rô-bốt ôm mặt', en:'robot face mask',  ipa:'/ˈroʊbɑːt feɪs mæsk/', ic:'🤖', c:'#dfe6ee', fb:'mask-robot'},
  {id:'warp-frog',    group:'warp', vi:'mắt ếch lồi',     en:'frog eyes',       ipa:'/frɑːɡ aɪz/',          ic:'🐸', c:'#c9f2b4'},
  {id:'warp-balloon', group:'warp', vi:'đầu bong bóng',   en:'balloon head',    ipa:'/bəˈluːn hed/',        ic:'🎈', c:'#ffd0d0'},
  {id:'warp-nose',    group:'warp', vi:'mũi dài',         en:'long nose',       ipa:'/lɔːŋ noʊz/',          ic:'👃', c:'#ffe1c9'},
  {id:'warp-fish',    group:'warp', vi:'miệng cá',        en:'fish lips',       ipa:'/fɪʃ lɪps/',           ic:'🐟', c:'#cfe8ff'},
  {id:'warp-alien',   group:'warp', vi:'đầu người ngoài hành tinh', en:'alien head', ipa:'/ˈeɪliən hed/',    ic:'👽', c:'#d6f5e6'},
  {id:'warp-wave',    group:'warp', vi:'gương nhà cười',  en:'funhouse mirror', ipa:'/ˈfʌnhaʊs ˈmɪrər/',    ic:'🌀', c:'#e9ddff'},
  {id:'warp-freeze',  group:'warp', vi:'mặt đóng băng',   en:'frozen face',     ipa:'/ˈfroʊzən feɪs/',      ic:'❄️', c:'#dff4ff'},
  /* bản 281 (SD8): 💄 Hoá trang – chỉ khi bố mẹ bật (settings.studioMakeup, mặc định tắt). Rõ ràng là hoá trang sân khấu, không làm mịn da, không thon mặt, không phóng to mắt. */
  {id:'makeup-blush',     group:'makeup', vi:'má hồng tròn',      en:'round rosy cheeks', ipa:'/raʊnd ˈroʊzi tʃiːks/', ic:'🌸', c:'#ffd6e2'},
  {id:'makeup-clown',     group:'makeup', vi:'hoá trang chú hề',  en:'clown face paint',  ipa:'/klaʊn feɪs peɪnt/',    ic:'🤡', c:'#ffe0e0'},
  {id:'makeup-star',      group:'makeup', vi:'mắt sao lấp lánh',  en:'starry eyes',       ipa:'/ˈstɑːri aɪz/',         ic:'⭐', c:'#fff2c2'},
  {id:'makeup-glitter',   group:'makeup', vi:'kim tuyến sân khấu', en:'stage glitter',    ipa:'/steɪdʒ ˈɡlɪtər/',      ic:'✨', c:'#f3e6ff'},
  {id:'makeup-butterfly', group:'makeup', vi:'vẽ mặt bướm',       en:'butterfly paint',   ipa:'/ˈbʌtərflaɪ peɪnt/',    ic:'🦋', c:'#e6dcff'}
];
const StudioMesh = {
  cur:null, _at:0, _hold:false, gl:null, cv:null, off:null, skip:1, _n:0, _ring:[], _fakeMs:0, _tex:{}, _frozen:null, _lastGl:null,
  /* ---- món nào cần lưới ---- */
  isMesh(id){ return /^(mask3d|warp|makeup)-/.test(id || ''); },
  makeupOn(){ return typeof settings==='object' && settings.studioMakeup===true; },   // bản 281: công tắc của bố mẹ
  supported(){ if(this._sup!=null) return this._sup; let ok=false; try{ const c=document.createElement('canvas'), g=c.getContext('webgl2'); ok=!!g; if(g){ const e=g.getExtension('WEBGL_lose_context'); if(e) e.loseContext(); } c.width=c.height=0; }catch(e){ ok=false; } return (this._sup=ok); },
  hide(id){ return this.isMesh(id) && (!this.supported() || (/^makeup-/.test(id) && !this.makeupOn())); },
  want(S){ return !this.off && this.supported() && (this.isMesh(S.chosen.mask) || !!S.chosen.warp || (!!S.chosen.makeup && this.makeupOn())); },
  /* ---- lưới từ Worker → toạ độ 0–1 trên canvas (camera phủ kín, cắt giữa), làm mượt nhẹ ---- */
  setRaw(S, a){ if(!a || a.length<468*3){ if(!this._hold) this.cur=null; return; } this._hold=false;
    const v=S.state.video, c=S.state.canvas; if(!v || !v.videoWidth || !c) return; const W=c.width, H=c.height, k=Math.max(W/v.videoWidth, H/v.videoHeight), dx=(W-v.videoWidth*k)/2, dy=(H-v.videoHeight*k)/2;
    const o=this.cur && this.cur.length===a.length ? this.cur : null, n=new Float32Array(a.length);
    for(let i=0;i<468;i++){ const x=(dx+a[i*3]*v.videoWidth*k)/W, y=(dy+a[i*3+1]*v.videoHeight*k)/H, z=a[i*3+2];
      if(o && Math.abs(o[i*3]-x)<0.1){ n[i*3]=o[i*3]+(x-o[i*3])*0.6; n[i*3+1]=o[i*3+1]+(y-o[i*3+1])*0.6; n[i*3+2]=z; } else { n[i*3]=x; n[i*3+1]=y; n[i*3+2]=z; } }
    this.cur=n; this._at=performance.now(); },
  live(){ return !!this.cur && (this._hold || performance.now()-this._at<600); },
  /* lưới giả cho test: khuôn mặt mẫu chung đặt giữa khung (không phải mặt của ai) */
  fake(S, cx, cy, sc){ const c=S.state.canvas, W=c.width, H=c.height, P=STUDIO_MESH_POS, s=(sc || 1)*Math.min(W, H)/36, n=new Float32Array(468*3);
    for(let i=0;i<468;i++){ n[i*3]=((cx==null ? 0.5 : cx)*W+P[i*3]*s)/W; n[i*3+1]=((cy==null ? 0.45 : cy)*H-P[i*3+1]*s)/H; n[i*3+2]=-P[i*3+2]/60; }
    this.cur=n; this._hold=true; this._at=performance.now(); return n; },
  /* ---- biến dạng: P (px trên canvas, 468×2) → Q ---- */
  idx:{eyeR:[33,133,159,145], eyeL:[263,362,386,374], mouth:[13,14,61,291]},
  avg(P, L){ let x=0, y=0; L.forEach(i=>{ x+=P[i*2]; y+=P[i*2+1]; }); return {x:x/L.length, y:y/L.length}; },
  displace(id, P, t){ const Q=new Float32Array(P), d=(a, b)=>Math.hypot(P[a*2]-P[b*2], P[a*2+1]-P[b*2+1]), fw=d(234, 454), fh=d(10, 152);
    const bulge=(c, R, k)=>{ for(let i=0;i<468;i++){ const x=Q[i*2]-c.x, y=Q[i*2+1]-c.y, r=Math.hypot(x, y); if(r>=R) continue; const f=1+k*(1-r/R)*(1-r/R); Q[i*2]=c.x+x*f; Q[i*2+1]=c.y+y*f; } };
    if(id==='warp-frog'){ const w=d(33, 133); bulge(this.avg(P, this.idx.eyeR), w*1.4, 1.6); bulge(this.avg(P, this.idx.eyeL), w*1.4, 1.6); }
    else if(id==='warp-balloon'){ const e=this.avg(P, this.idx.eyeR.concat(this.idx.eyeL)), top={x:P[20], y:P[21]}; bulge({x:(e.x+top.x)/2, y:(e.y+top.y)/2}, fw*0.85, 0.75); }
    else if(id==='warp-nose'){ const c={x:P[2], y:P[3]}, R=fw*0.24, dn=(P[152*2+1]-P[1*2+1])>=0 ? 1 : -1; bulge(c, R, 1.1); for(let i=0;i<468;i++){ const r=Math.hypot(P[i*2]-c.x, P[i*2+1]-c.y); if(r<R){ const w=(1-r/R)*(1-r/R); Q[i*2+1]+=dn*w*fw*0.28; } } }
    else if(id==='warp-fish'){ const c=this.avg(P, this.idx.mouth), R=d(61, 291)*1.15; for(let i=0;i<468;i++){ const x=P[i*2]-c.x, y=P[i*2+1]-c.y, r=Math.hypot(x, y); if(r>=R) continue; const w=(1-r/R)*(1-r/R); Q[i*2]=c.x+x*(1-0.5*w); Q[i*2+1]=c.y+y*(1+1.1*w); } }
    else if(id==='warp-alien'){ const n={x:P[2], y:P[3]}, top=P[21], chin=P[152*2+1]; for(let i=0;i<468;i++){ const x=P[i*2]-n.x, y=P[i*2+1]-n.y;
        if((P[i*2+1]-n.y)*(chin-n.y)<0){ const tt=Math.min(1.2, Math.abs(y)/Math.max(1, Math.abs(top-n.y))), f=1+0.8*tt; Q[i*2]=n.x+x*f; Q[i*2+1]=n.y+y*(1+0.6*tt); }
        else { const tt=Math.min(1, Math.abs(y)/Math.max(1, Math.abs(chin-n.y))); Q[i*2]=n.x+x*(1-0.3*tt); } } }
    else if(id==='warp-wave'){ for(let i=0;i<468;i++){ Q[i*2]+=Math.sin(P[i*2+1]/fh*7+t*4)*fw*0.09; Q[i*2+1]+=Math.sin(P[i*2]/fw*5+t*3)*fw*0.035; } }
    return Q; },
  /* ---- WebGL ---- */
  VS_W:`#version 300 es
in vec2 a_p; in vec2 a_s; uniform vec4 u_m; out vec2 v_t;
void main(){ v_t=vec2(1.0-(a_s.x*u_m.x-u_m.y), a_s.y*u_m.z-u_m.w); gl_Position=vec4(a_p.x*2.0-1.0, 1.0-a_p.y*2.0, 0.0, 1.0); }`,
  FS_W:`#version 300 es
precision mediump float; uniform sampler2D u_t; uniform float u_ice; in vec2 v_t; out vec4 o;
void main(){ vec3 c=texture(u_t, v_t).rgb; c=mix(c, vec3(0.78,0.92,1.0), u_ice); o=vec4(c, 1.0); }`,
  VS_M:`#version 300 es
in vec3 a_p; in vec2 a_uv; in vec3 a_n; uniform vec3 u_l; out vec2 v_uv; out float v_k;
void main(){ v_uv=a_uv; v_k=0.5+0.62*max(dot(normalize(a_n), u_l), 0.0); gl_Position=vec4(a_p.x*2.0-1.0, 1.0-a_p.y*2.0, clamp(a_p.z*3.0, -1.0, 1.0), 1.0); }`,
  FS_M:`#version 300 es
precision mediump float; uniform sampler2D u_t; uniform float u_lum; in vec2 v_uv; in float v_k; out vec4 o;
void main(){ vec4 c=texture(u_t, v_uv); o=vec4(c.rgb*v_k*u_lum, c.a); }`,
  ensure(W, H){ const k=Math.min(1, 720/Math.max(W, H)), w=Math.max(2, Math.round(W*k)), h=Math.max(2, Math.round(H*k));
    if(this.gl && this.gl.isContextLost()) this.free();
    if(!this.gl){ const c=this.cv=document.createElement('canvas'); c.width=w; c.height=h;
      const gl=c.getContext('webgl2', {alpha:true, premultipliedAlpha:true, preserveDrawingBuffer:true, depth:true, antialias:false}); if(!gl) return null; this.gl=this._lastGl=gl;
      const prog=(vs, fs)=>{ const p=gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, s])=>{ const sh=gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); gl.attachShader(p, sh); gl.deleteShader(sh); }); gl.linkProgram(p); return p; };
      this.pW=prog(this.VS_W, this.FS_W); this.pM=prog(this.VS_M, this.FS_M);
      const buf=(type, data, use)=>{ const b=gl.createBuffer(); gl.bindBuffer(type, b); gl.bufferData(type, data, use || gl.STATIC_DRAW); return b; };
      this.bTri=buf(gl.ELEMENT_ARRAY_BUFFER, STUDIO_MESH_TRI); this.bQuad=buf(gl.ARRAY_BUFFER, new Float32Array([0,0, 1,0, 0,1, 1,1]));
      this.bUV=buf(gl.ARRAY_BUFFER, STUDIO_MESH_UV); this.bP=buf(gl.ARRAY_BUFFER, new Float32Array(468*3), gl.DYNAMIC_DRAW); this.bS=buf(gl.ARRAY_BUFFER, new Float32Array(468*2), gl.DYNAMIC_DRAW); this.bN=buf(gl.ARRAY_BUFFER, new Float32Array(468*3), gl.DYNAMIC_DRAW);
      this.tVid=gl.createTexture(); this.tIce=gl.createTexture(); [this.tVid, this.tIce].forEach(t=>this.texInit(t)); }
    if(this.cv.width!==w || this.cv.height!==h){ this.cv.width=w; this.cv.height=h; }
    return this.gl; },
  texInit(t){ const gl=this.gl; gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); },
  attr(p, name, b, n){ const gl=this.gl, l=gl.getAttribLocation(p, name); if(l<0) return; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 0, 0); },
  off2(p, name){ const gl=this.gl, l=gl.getAttribLocation(p, name); if(l>=0) gl.disableVertexAttribArray(l); },
  free(){ const gl=this.gl; if(gl){ try{ [this.bTri, this.bQuad, this.bUV, this.bP, this.bS, this.bN].forEach(b=>b && gl.deleteBuffer(b)); [this.tVid, this.tIce].concat(Object.values(this._tex)).forEach(t=>t && gl.deleteTexture(t)); gl.deleteProgram(this.pW); gl.deleteProgram(this.pM);
      const e=gl.getExtension('WEBGL_lose_context'); if(e) e.loseContext(); }catch(e){} }
    if(this.cv){ this.cv.width=this.cv.height=0; } this.gl=null; this.cv=null; this._tex={}; this._frozen=null; this.cur=null; this._hold=false; this.skip=1; this._ring=[]; this._n=0; },
  reset(){ this.free(); this.off=null; this._warned=false; },
  /* đo thời gian vẽ; chậm thì cách khung, vẫn chậm thì tắt */
  timing(S, ms){ const R=this._ring; R.push(ms+(this._fakeMs || 0)); if(R.length<30) return; const a=R.reduce((x, y)=>x+y, 0)/R.length; this._ring=[];
    if(a<=20) return; if(this.skip<2){ this.skip=2; return; }
    this.off='slow'; this.free(); S.note('Máy hơi mệt, mình dùng mặt nạ thường nhé!','The device is a bit tired – let\'s use a normal mask!'); },
  /* camera (video) → canvas: hệ số đổi toạ độ canvas 0–1 sang toạ độ video 0–1 (trước khi lật) */
  map(v, W, H){ const k=Math.max(W/v.videoWidth, H/v.videoHeight), w=v.videoWidth*k, h=v.videoHeight*k; return [W/w, (W-w)/2/w, H/h, (H-h)/2/h]; },
  pts(W, H){ const c=this.cur, P=new Float32Array(468*2); for(let i=0;i<468;i++){ P[i*2]=c[i*3]*W; P[i*2+1]=c[i*3+1]*H; } return P; },
  /* ---- 🤪 mặt vui: vẽ đè lên camera vừa vẽ trong drawBase ---- */
  warp(ctx, S, W, H, v){ const id=S.chosen.warp; if(!id || this.off || !this.live() || !v || !v.videoWidth) return false;
    if(this.skip>1 && (this._n++ % this.skip) && this.cv && this.cv.width){ ctx.drawImage(this.cv, 0, 0, W, H); return true; }
    const t0=performance.now(), gl=this.ensure(W, H); if(!gl) return false; const cw=this.cv.width, ch=this.cv.height;
    const P=this.pts(W, H), Q=this.displace(id, P, performance.now()/1000), q=new Float32Array(468*2), s=new Float32Array(468*2);
    for(let i=0;i<468;i++){ q[i*2]=Q[i*2]/W; q[i*2+1]=Q[i*2+1]/H; s[i*2]=this.cur[i*3]; s[i*2+1]=this.cur[i*3+1]; }
    gl.viewport(0, 0, cw, ch); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.useProgram(this.pW); this.off2(this.pW, 'a_p'); this.off2(this.pW, 'a_s');
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tVid); try{ gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v); }catch(e){ return false; }
    gl.uniform1i(gl.getUniformLocation(this.pW, 'u_t'), 0); gl.uniform4fv(gl.getUniformLocation(this.pW, 'u_m'), this.map(v, W, H)); gl.uniform1f(gl.getUniformLocation(this.pW, 'u_ice'), 0);
    // nền: cả khung camera
    this.attr(this.pW, 'a_p', this.bQuad, 2); this.attr(this.pW, 'a_s', this.bQuad, 2); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    // ❄️ đóng băng: mặt lấy từ khung đã giữ, đi theo mặt bây giờ
    let src=s; if(id==='warp-freeze'){ if(!this._frozen || this._frozen.id!==id){ gl.bindTexture(gl.TEXTURE_2D, this.tIce); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v); this._frozen={id, s:new Float32Array(s)}; }
      gl.bindTexture(gl.TEXTURE_2D, this.tIce); src=this._frozen.s; gl.uniform1f(gl.getUniformLocation(this.pW, 'u_ice'), 0.22); } else this._frozen=null;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bP); gl.bufferData(gl.ARRAY_BUFFER, q, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, this.bS); gl.bufferData(gl.ARRAY_BUFFER, src, gl.DYNAMIC_DRAW);
    this.attr(this.pW, 'a_p', this.bP, 2); this.attr(this.pW, 'a_s', this.bS, 2); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.bTri); gl.drawElements(gl.TRIANGLES, STUDIO_MESH_TRI.length, gl.UNSIGNED_SHORT, 0);
    ctx.drawImage(this.cv, 0, 0, W, H); this._lastQ=Q; this.timing(S, performance.now()-t0); return true; },
  /* ---- 🎭 mặt nạ ôm mặt: trả null khi đã vẽ, không thì trả mặt nạ thường để vẽ thay (bậc 1) ---- */
  mask(ctx, S, W, H, id){ const it=STUDIO_MESH_ITEMS.find(x=>x.id===id), fb=it && it.fb || null; if(this.off || !this.live()) return fb;
    if(this.skip>1 && (this._n++ % this.skip) && this.cv && this.cv.width){ ctx.drawImage(this.cv, 0, 0, W, H); return null; }
    const t0=performance.now(), gl=this.ensure(W, H); if(!gl) return fb; const cw=this.cv.width, ch=this.cv.height, c=this.cur;
    // pháp tuyến theo tam giác (toạ độ điểm ảnh), quay về phía máy ảnh
    const N=new Float32Array(468*3), T=STUDIO_MESH_TRI, X=i=>c[i*3]*W, Y=i=>c[i*3+1]*H, Z=i=>c[i*3+2]*W;
    for(let j=0;j<T.length;j+=3){ const a=T[j], b=T[j+1], e=T[j+2], ux=X(b)-X(a), uy=Y(b)-Y(a), uz=Z(b)-Z(a), vx=X(e)-X(a), vy=Y(e)-Y(a), vz=Z(e)-Z(a), nx=uy*vz-uz*vy, ny=uz*vx-ux*vz, nz=ux*vy-uy*vx;
      [a, b, e].forEach(i=>{ N[i*3]+=nx; N[i*3+1]+=ny; N[i*3+2]+=nz; }); }
    for(let i=0;i<468;i++){ if(N[i*3+2]>0){ N[i*3]*=-1; N[i*3+1]*=-1; N[i*3+2]*=-1; } }
    gl.viewport(0, 0, cw, ch); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(this.pM);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bP); gl.bufferData(gl.ARRAY_BUFFER, c, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, this.bN); gl.bufferData(gl.ARRAY_BUFFER, N, gl.DYNAMIC_DRAW);
    this.attr(this.pM, 'a_p', this.bP, 3); this.attr(this.pM, 'a_uv', this.bUV, 2); this.attr(this.pM, 'a_n', this.bN, 3);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.maskTex(id)); gl.uniform1i(gl.getUniformLocation(this.pM, 'u_t'), 0);
    const L=[0.25, -0.45, -1], ln=Math.hypot(...L); gl.uniform3f(gl.getUniformLocation(this.pM, 'u_l'), L[0]/ln, L[1]/ln, L[2]/ln);
    const lum=typeof StudioMask==='object' && typeof StudioMask._lum==='number' ? StudioMask._lum : 0.5; gl.uniform1f(gl.getUniformLocation(this.pM, 'u_lum'), Math.max(0.8, Math.min(1.15, 0.82+0.5*lum)));
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.bTri); gl.drawElements(gl.TRIANGLES, T.length, gl.UNSIGNED_SHORT, 0); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    ctx.drawImage(this.cv, 0, 0, W, H); this.timing(S, performance.now()-t0); return null; },
  maskTex(id){ if(this._tex[id]) return this._tex[id]; const gl=this.gl, t=gl.createTexture(); this.texInit(t); const c=this.paintUV(id, 1024);
    gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); c.width=c.height=0;
    return (this._tex[id]=t); },
  /* ---- kết cấu trên khuôn UV (vẽ một lần) ---- */
  uvAt(L){ const U=STUDIO_MESH_UV; let x=0, y=0; L.forEach(i=>{ x+=U[i*2]; y+=U[i*2+1]; }); return {x:x/L.length, y:y/L.length}; },
  paintUV(id, S){ const c=document.createElement('canvas'); c.width=c.height=S; const x=c.getContext('2d'), eR=this.uvAt(this.idx.eyeR), eL=this.uvAt(this.idx.eyeL), m=this.uvAt(this.idx.mouth), n=this.uvAt([1]), TAU=Math.PI*2;
    const E=(u, v, rx, ry)=>{ x.beginPath(); x.ellipse(u*S, v*S, rx*S, ry*S, 0, 0, TAU); };
    if(/^makeup-/.test(id)){ this.paintMakeup(x, S, id, eR, eL, m, n, E); }
    else if(id==='mask3d-tiger'){ const g=x.createRadialGradient(S/2, S*0.5, S*0.1, S/2, S/2, S*0.62); g.addColorStop(0, '#ffb54d'); g.addColorStop(1, '#e8701a'); x.fillStyle=g; x.fillRect(0, 0, S, S);
      x.fillStyle='#fff8ee'; E(0.5, m.y-0.03, 0.2, 0.13); x.fill(); E(0.5, 0.9, 0.16, 0.1); x.fill(); [eR, eL].forEach(e=>{ E(e.x, e.y-0.07, 0.08, 0.035); x.fill(); });
      x.fillStyle='#2b1a10'; [[0.5, 0.06, 0.035, 0.2], [0.41, 0.08, 0.025, 0.15], [0.59, 0.08, 0.025, 0.15]].forEach(([u, v, w, h])=>{ x.beginPath(); x.moveTo((u-w)*S, v*S); x.lineTo((u+w)*S, v*S); x.lineTo(u*S, (v+h)*S); x.closePath(); x.fill(); });
      [0.5, 0.6, 0.7].forEach(v=>{ [[0.02, 1], [0.98, -1]].forEach(([u0, dr])=>{ x.beginPath(); x.moveTo(u0*S, (v-0.025)*S); x.lineTo((u0+dr*0.2)*S, v*S); x.lineTo(u0*S, (v+0.025)*S); x.closePath(); x.fill(); }); });
      x.fillStyle='#e35d7a'; x.beginPath(); x.moveTo((n.x-0.05)*S, (n.y-0.02)*S); x.lineTo((n.x+0.05)*S, (n.y-0.02)*S); x.lineTo(n.x*S, (n.y+0.035)*S); x.closePath(); x.fill(); }
    else { const g=x.createLinearGradient(0, 0, 0, S); g.addColorStop(0, '#eef2f7'); g.addColorStop(0.5, '#c5ced9'); g.addColorStop(1, '#98a4b3'); x.fillStyle=g; x.fillRect(0, 0, S, S);
      x.strokeStyle='#7d8897'; x.lineWidth=S*0.008; [[0.18], [0.82]].forEach(([v])=>{ x.beginPath(); x.moveTo(0, v*S); x.lineTo(S, v*S); x.stroke(); }); x.beginPath(); x.moveTo(S/2, 0); x.lineTo(S/2, 0.18*S); x.stroke();
      x.fillStyle='#6b7684'; [[0.1, 0.45], [0.9, 0.45], [0.3, 0.12], [0.7, 0.12]].forEach(([u, v])=>{ E(u, v, 0.022, 0.022); x.fill(); });
      x.fillStyle='#5ad1e8'; x.beginPath(); x.roundRect ? x.roundRect(0.17*S, (eR.y-0.075)*S, 0.66*S, 0.15*S, 0.06*S) : x.rect(0.17*S, (eR.y-0.075)*S, 0.66*S, 0.15*S); x.fill();
      x.fillStyle='#4a5563'; x.fillRect(0.36*S, (m.y-0.06)*S, 0.28*S, 0.12*S); x.strokeStyle='#c5ced9'; x.lineWidth=S*0.006; for(let i=1;i<6;i++){ x.beginPath(); x.moveTo((0.36+i*0.0467)*S, (m.y-0.06)*S); x.lineTo((0.36+i*0.0467)*S, (m.y+0.06)*S); x.stroke(); } }
    // lỗ mắt và miệng để lộ mắt, miệng thật (mép mềm)
    x.globalCompositeOperation='destination-out'; [[eR, 0.07, 0.042], [eL, 0.07, 0.042], [m, 0.1, 0.04]].forEach(([p, rx, ry])=>{ const g=x.createRadialGradient(p.x*S, p.y*S, 0, p.x*S, p.y*S, rx*S); g.addColorStop(0.7, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      x.save(); x.translate(p.x*S, p.y*S); x.scale(1, ry/rx); x.translate(-p.x*S, -p.y*S); x.fillStyle=g; x.beginPath(); x.arc(p.x*S, p.y*S, rx*S, 0, TAU); x.fill(); x.restore(); });
    x.globalCompositeOperation='source-over'; return c; },
  /* bản 281 (SD8): hoá trang vẽ trên nền trong suốt – chỉ nằm trong vùng lưới, không dời đỉnh nào */
  paintMakeup(x, S, id, eR, eL, m, n, E){ const TAU=Math.PI*2, cL=this.uvAt([205]), cR=this.uvAt([425]); let seed=11; const R=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
    const star=(u, v, r, col)=>{ x.beginPath(); for(let i=0;i<10;i++){ const rr=i%2 ? r*0.45 : r, a=-Math.PI/2+i*Math.PI/5; x.lineTo((u+Math.cos(a)*rr)*S, (v+Math.sin(a)*rr)*S); } x.closePath(); x.fillStyle=col; x.fill(); };
    const blush=(p, r, col)=>{ const g=x.createRadialGradient(p.x*S, p.y*S, 0, p.x*S, p.y*S, r*S); g.addColorStop(0, col); g.addColorStop(0.75, col); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle=g; x.beginPath(); x.arc(p.x*S, p.y*S, r*S, 0, TAU); x.fill(); };
    if(id==='makeup-blush'){ [cL, cR].forEach(p=>{ blush(p, 0.085, 'rgba(255,105,150,.75)'); x.fillStyle='rgba(255,255,255,.8)'; E(p.x-0.025, p.y-0.025, 0.018, 0.012); x.fill(); }); }
    else if(id==='makeup-clown'){ x.fillStyle='rgba(255,255,255,.55)'; E(0.5, m.y, 0.16, 0.09); x.fill(); [cL, cR].forEach(p=>blush(p, 0.07, 'rgba(255,70,90,.7)'));
      [eR, eL].forEach(e=>{ x.fillStyle='rgba(70,130,255,.8)'; [[-0.085, 1], [0.085, 1]].forEach(([dy])=>{ x.beginPath(); x.moveTo(e.x*S, (e.y+dy*0.75)*S); x.lineTo((e.x+0.03)*S, (e.y+dy*1.05)*S); x.lineTo(e.x*S, (e.y+dy*1.4)*S); x.lineTo((e.x-0.03)*S, (e.y+dy*1.05)*S); x.closePath(); x.fill(); }); });
      const g=x.createRadialGradient((n.x-0.015)*S, (n.y-0.02)*S, 0.005*S, n.x*S, n.y*S, 0.06*S); g.addColorStop(0, '#ff8a8a'); g.addColorStop(1, '#e0202e'); x.fillStyle=g; x.beginPath(); x.arc(n.x*S, (n.y-0.005)*S, 0.055*S, 0, TAU); x.fill(); }
    else if(id==='makeup-star'){ [[eR, -1], [eL, 1]].forEach(([e, s])=>{ star(e.x+s*0.11, e.y-0.02, 0.035, '#ffd23f'); star(e.x+s*0.09, e.y+0.05, 0.022, '#ff9ecb'); star(e.x+s*0.13, e.y+0.03, 0.016, '#8fd3ff');
        for(let i=0;i<14;i++){ x.fillStyle=['#fff6b0','#ffffff','#ffd1f0'][i%3]; x.beginPath(); x.arc((e.x+(R()-0.5)*0.1)*S, (e.y-0.045-R()*0.03)*S, (0.003+R()*0.004)*S, 0, TAU); x.fill(); } }); }
    else if(id==='makeup-glitter'){ for(let i=0;i<260;i++){ const p=R()<0.5 ? (R()<0.5 ? cL : cR) : {x:0.5+(R()-0.5)*0.3, y:0.16+R()*0.08}, a=R()*TAU, d=Math.sqrt(R())*0.1; x.globalAlpha=0.6+R()*0.4;
        x.fillStyle=['#ffd23f','#ff9ecb','#b48cff','#ffffff','#7fe3ff'][i%5]; x.beginPath(); x.arc((p.x+Math.cos(a)*d)*S, (p.y+Math.sin(a)*d*0.8)*S, (0.002+R()*0.004)*S, 0, TAU); x.fill(); } x.globalAlpha=1; star(0.5, 0.2, 0.03, '#ffd23f'); }
    else if(id==='makeup-butterfly'){ [[eR, -1], [eL, 1]].forEach(([e, s])=>{ [[0.07, -0.05, 0.1, 0.075, '#c9a2ff'], [0.06, 0.06, 0.075, 0.055, '#ff9ecb']].forEach(([dx, dy, rx, ry, col])=>{ x.fillStyle=col; x.globalAlpha=0.82; E(e.x+s*dx*0.6, e.y+dy, rx, ry); x.fill(); });
        x.globalAlpha=1; x.fillStyle='#ffffff'; [[0.09, -0.07], [0.12, -0.03], [0.07, 0.07]].forEach(([dx, dy])=>{ x.beginPath(); x.arc((e.x+s*dx)*S, (e.y+dy)*S, 0.008*S, 0, TAU); x.fill(); }); });
      x.strokeStyle='#5b3d8f'; x.lineWidth=0.01*S; x.lineCap='round'; x.beginPath(); x.moveTo(0.5*S, (eR.y-0.09)*S); x.lineTo(0.5*S, (n.y-0.06)*S); x.stroke(); }
  },
  /* ---- ảnh cho khay ---- */
  thumb(id){ const c=document.createElement('canvas'); c.width=c.height=256; const x=c.getContext('2d'), TAU=Math.PI*2;
    if(/^(mask3d|makeup)-/.test(id)){ const u=this.paintUV(id, 256); x.save(); x.beginPath(); x.ellipse(128, 128, 104, 122, 0, 0, TAU); x.clip(); x.fillStyle='#f6e7da'; x.fillRect(0, 0, 256, 256); x.drawImage(u, 0, 0); x.restore(); u.width=u.height=0; return c; }
    const it=STUDIO_MESH_ITEMS.find(i=>i.id===id) || {c:'#eee'}; let hx=1, hy=1, ey=1, nose=1, lip=1, ice=id==='warp-freeze';
    if(id==='warp-frog') ey=2.1; if(id==='warp-balloon'){ hx=1.25; hy=1.3; } if(id==='warp-alien'){ hy=1.35; hx=1.15; } if(id==='warp-nose') nose=3; if(id==='warp-fish') lip=2.2;
    x.fillStyle=ice ? '#cfeeff' : '#ffd9bf'; x.beginPath(); if(id==='warp-alien'){ x.ellipse(128, 112, 92*hx, 92*hy, 0, Math.PI, TAU); x.ellipse(128, 150, 70, 80, 0, 0, Math.PI); } else x.ellipse(128, 128, 86*hx, 96*hy, 0, 0, TAU); x.fill();
    x.strokeStyle='#c99a7a'; x.lineWidth=4;
    [[96, 118], [160, 118]].forEach(([ex, eyy])=>{ x.fillStyle='#fff'; x.beginPath(); x.arc(ex, eyy, 16*ey, 0, TAU); x.fill(); x.stroke(); x.fillStyle='#3a2a2a'; x.beginPath(); x.arc(ex+3, eyy+3, 8*ey, 0, TAU); x.fill(); });
    x.fillStyle='#f0a483'; x.beginPath(); x.ellipse(128, 148+(nose-1)*12, 10*Math.min(nose, 1.6), 12*nose, 0, 0, TAU); x.fill();
    x.fillStyle='#e0566e'; x.beginPath(); x.ellipse(128, 190, 22/lip*1.2, 9*lip, 0, 0, TAU); x.fill();
    if(id==='warp-wave'){ x.strokeStyle='#8e5bb5'; x.lineWidth=6; for(let k=0;k<3;k++){ x.beginPath(); for(let y=30;y<=230;y+=5){ const xx=40+k*88+Math.sin(y/16+k)*10; y===30 ? x.moveTo(xx, y) : x.lineTo(xx, y); } x.globalAlpha=0.45; x.stroke(); x.globalAlpha=1; } }
    if(ice){ x.fillStyle='#ffffffaa'; [[60, 60], [200, 70], [190, 210], [70, 200]].forEach(([a, b])=>{ x.beginPath(); for(let i=0;i<6;i++){ x.moveTo(a, b); x.lineTo(a+Math.cos(i*Math.PI/3)*16, b+Math.sin(i*Math.PI/3)*16); } x.strokeStyle='#7cc8f0'; x.lineWidth=4; x.stroke(); }); }
    return c; },
  /* ---- lúc quay / xem lại / giữ lại ---- */
  onRec(S, r){ const id=S.chosen.warp || (this.makeupOn() && S.chosen.makeup) || null;   /* bản 281: hoá trang cũng có ảnh mặt thật */ if(!id || this.off || !this.live()) return; r.warp=id; const v=S.state.video; if(!v || !v.videoWidth) return;
    const c=document.createElement('canvas'), k=Math.min(1, 360/Math.max(v.videoWidth, v.videoHeight)); c.width=Math.round(v.videoWidth*k); c.height=Math.round(v.videoHeight*k);
    const x=c.getContext('2d'); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(v, 0, 0, c.width, c.height);
    r.plainP=new Promise(ok=>c.toBlob(b=>{ r.plainBlob=b; c.width=c.height=0; ok(b); }, 'image/jpeg', 0.8)); },
  reviewBtn(S, r, box){ if(!r.warp) return; const b=el('button','sdm-real','👀 <b>'+tr('Mặt thật','Real face')+'</b>'); b.setAttribute('aria-label', tr('Xem mặt thật','See the real face'));
    let im=null, url=null; b.onclick=()=>{ sfx.tap(); if(im){ im.remove(); im=null; if(url){ URL.revokeObjectURL(url); url=null; } b.classList.remove('on'); return; }
      Promise.resolve(r.plainP).then(()=>{ if(!r.plainBlob || im) return; url=URL.createObjectURL(r.plainBlob); im=el('img','sdm-plain'); im.src=url; im.alt=tr('Mặt thật','Real face'); box.appendChild(im); b.classList.add('on'); }); };
    box.appendChild(b); }
};
if(typeof STUDIO_DRAWN==='object') STUDIO_MESH_ITEMS.forEach(i=>{ STUDIO_DRAWN[i.id]=()=>StudioMesh.thumb(i.id); });
