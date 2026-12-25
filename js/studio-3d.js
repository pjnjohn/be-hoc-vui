/* 🎬 Studio – bộ máy bạn nhảy 3D (Buddy3D).
   Nạp file này KHÔNG tải gì: gói three.js (vendor/three/) chỉ tải khi gọi lib(), mô hình GLB khi gọi load().
   Vẽ vào một canvas WebGL riêng (không gắn vào trang), nền trong suốt; Studio chép khung đó vào canvas của mình.
   Lui về 2D (render trả null) khi: không có WebGL2, tải/đọc file hỏng, mất ngữ cảnh WebGL, hoặc chậm
   (trung bình dưới 20 khung/giây trong 3 giây đầu). dispose() giải phóng hết, lần mở Studio sau đo lại từ đầu. */
const Buddy3D = {
  _base: 'img/studio/3d/',
  MAX: 512,            // cạnh dài của khung vẽ
  slow: false,
  _libP: null,
  _r: null, _cv: null, _scene: null, _cam: null, _shadow: null,
  _models: {},         // id → { root, mixer, clip, hw }
  _seq: 0, _gen: 0,    // số thứ tự lần tải / số lần giải phóng: kết quả cũ thì vứt
  _lost: false,
  _fps: { t0: 0, n: 0, last: 0, gaps: 0, done: false },

  supported() {
    if (window.STUDIO_NO_3D) return false;
    if (this._has2 === undefined) {
      let ok = false;
      try { const c = document.createElement('canvas'), gl = c.getContext('webgl2'); ok = !!gl;
        const x = gl && gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { ok = false; }
      this._has2 = ok;
    }
    return this._has2;
  },

  lib() {
    if (this._libNull && window.__studio3d) { this._libNull = false; this._libP = null; }   // gói tới muộn sau 15 giây
    if (this._libP) return this._libP;
    this._libP = new Promise(res => {
      if (window.__studio3d) return res(window.__studio3d);
      let done = false, timer = 0;
      const fin = v => { if (done) return; done = true; this._libNull = !v; clearTimeout(timer); window.removeEventListener('studio3d-lib', onLib); res(v); };
      const onLib = () => fin(window.__studio3d || null);
      window.addEventListener('studio3d-lib', onLib);
      timer = setTimeout(() => fin(null), 15000);
      const s = document.createElement('script'); s.type = 'module'; s.src = 'js/studio-3d-boot.mjs';
      s.onerror = () => fin(null);
      document.head.appendChild(s);
    });
    return this._libP;
  },

  _setup(L) {
    if (this._r) return true;
    const T = L.THREE;
    try {
      const cv = document.createElement('canvas');
      const r = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, preserveDrawingBuffer: true });
      r.setPixelRatio(1); r.setClearColor(0x000000, 0);
      cv.addEventListener('webglcontextlost', () => { if (this._cv === cv) this._lost = true; });   // canvas cũ đã dispose báo muộn thì bỏ qua
      const scene = new T.Scene();
      scene.add(new T.HemisphereLight(0xffffff, 0xb8c4d8, 2.2));
      const sun = new T.DirectionalLight(0xffffff, 1.8); sun.position.set(-2, 4, 3); scene.add(sun);
      const sh = new T.Mesh(new T.CircleGeometry(1, 32), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25, depthWrite: false }));
      sh.rotation.x = -Math.PI / 2; sh.position.y = 0.002; scene.add(sh);
      this._cv = cv; this._r = r; this._scene = scene; this._shadow = sh;
      this._cam = new T.PerspectiveCamera(30, 1, 0.05, 50);
      this._lost = false;
      return true;
    } catch (e) { this._r = null; return false; }
  },

  async load(id) {
    const e = typeof STUDIO_3D === 'object' && STUDIO_3D[id];
    if (!e || !this.supported()) return false;
    if (this._models[id]) return true;
    const seq = ++this._seq, gen = this._gen;
    const L = await this.lib();
    if (!L || gen !== this._gen || seq !== this._seq) return false;
    if (!this._setup(L)) return false;
    const T = L.THREE;
    let gltf;
    try {
      const loader = new L.GLTFLoader(); loader.setMeshoptDecoder(L.MeshoptDecoder);
      gltf = await loader.loadAsync(this._base + e.file + '?v=' + (e.v || 1));
    } catch (err) { return false; }
    const obj = gltf && gltf.scene;
    if (!obj) return false;
    if (gen !== this._gen || seq !== this._seq || !this._scene) { this._free(obj); return false; }
    // đo chiều cao (tư thế gốc), đưa về cao 1 × scale, chân ở y = lift
    this._fitVisits = 0;
    const v = new T.Vector3(), box = new T.Box3();
    let thin = this._fit(obj, box, v);
    const size = box.getSize(new T.Vector3());
    if (!(size.y > 0)) { this._free(obj); return false; }
    const k = (e.scale || 1) / size.y;
    obj.scale.setScalar(k);
    const c = box.getCenter(new T.Vector3());
    obj.position.set(-c.x * k, -box.min.y * k + (e.lift || 0), -c.z * k);
    obj.traverse(o => { if (o.isMesh) o.frustumCulled = false; });   // điệu nhảy có thể vươn ra ngoài hộp tư thế gốc
    const root = new T.Group(); root.add(obj); root.visible = false; this._scene.add(root);
    const anims = gltf.animations || [];
    let clip = null;
    for (let i = 0; i < anims.length; i++) if (anims[i].name === e.clip) { clip = anims[i]; break; }
    if (!clip) clip = anims[0] || null;
    const mixer = new T.AnimationMixer(obj);
    if (clip) mixer.clipAction(clip).play();
    // khung camera đo trên cả điệu nhảy (8 thời điểm, theo khung xương), không chỉ tư thế gốc: tay vươn ra không bị cắt
    let hw = Math.max(size.x, size.z) * k / 2, top = 1;
    const n = clip && clip.duration > 0 ? 8 : 1, b = new T.Box3();
    for (let i = 0; i < n; i++) {
      if (clip) mixer.setTime(clip.duration * i / n);
      if (this._fit(obj, b, v)) thin = true;
      if (b.isEmpty()) continue;
      hw = Math.max(hw, -b.min.x, b.max.x, -b.min.z, b.max.z); top = Math.max(top, b.max.y);
    }
    if (clip) mixer.setTime(0);
    if (thin) { hw *= 1.04; top += 0.03; }   // chỉ đo một phần đỉnh: chừa thêm lề cho đỉnh lọt giữa hai điểm đo
    this._models[id] = { root: root, mixer: mixer, clip: clip, hw: hw, top: top };
    return true;
  },

  /* đo hộp bao theo tư thế hiện tại (cả khung xương và morph). Mỗi mesh chỉ đo tối đa FIT_N đỉnh cách đều:
     mô hình AI 100 nghìn đỉnh đo đủ thì iPad đứng hình cả giây. Trả true nếu có mesh bị đo thưa. */
  FIT_N: 4000,
  _fitVisits: 0,       // số đỉnh đã đo trong lần load gần nhất (test kiểm có giới hạn)
  _fit(obj, box, v) {
    box.makeEmpty(); obj.updateMatrixWorld(true);
    let thin = false;
    obj.traverse(o => {
      const p = o.isMesh && o.geometry && o.geometry.attributes && o.geometry.attributes.position;
      if (!p) return;
      const n = p.count, step = Math.max(1, Math.ceil(n / this.FIT_N));
      if (step > 1) thin = true;
      for (let i = 0; i < n; i += step) { o.getVertexPosition(i, v); v.applyMatrix4(o.matrixWorld); box.expandByPoint(v); this._fitVisits++; }
    });
    return thin;
  },

  ready(id) { return !!this._models[id]; },

  // đang vẽ được bằng 3D (chưa lui về 2D)
  active(id) { return this.supported() && !this.slow && !this._lost && this.ready(id); },

  clipDur(id) { const m = this._models[id]; return m && m.clip ? m.clip.duration : 0; },

  speed(id, beat) {
    const e = typeof STUDIO_3D === 'object' && STUDIO_3D[id], d = this.clipDur(id);
    if (!(beat > 0)) return 1;
    if (e && e.beats > 0 && d > 0) return d / (e.beats * beat);
    return Math.min(1.6, Math.max(0.6, 0.5 / beat));
  },

  render(id, w, h, t, beat) {
    const m = this._models[id], r = this._r;
    if (!m || !r || this._lost || this.slow || !(w > 0) || !(h > 0)) return null;
    if (r.getContext().isContextLost()) { this._lost = true; return null; }
    const k = this.MAX / Math.max(w, h), cw = Math.max(1, Math.round(w * k)), ch = Math.max(1, Math.round(h * k));
    if (this._cv.width !== cw || this._cv.height !== ch) r.setSize(cw, ch, false);
    for (const k2 in this._models) this._models[k2].root.visible = k2 === id;
    const calm = isCalm();
    m.mixer.setTime(Math.max(0, t) * this.speed(id, beat) * (calm ? 0.5 : 1));
    // camera ngang ngực, đủ cả người (cao 1, chân ở 0) theo cả chiều dọc lẫn chiều ngang
    const cam = this._cam, aspect = cw / ch, tn = Math.tan(cam.fov * Math.PI / 360), cy = 0.55;
    const d = Math.max(Math.max(0.62, m.top - cy + 0.06) / tn, (m.hw * 1.12 + 0.05) / (tn * aspect));
    cam.aspect = aspect; cam.position.set(0, cy, d); cam.lookAt(0, cy, 0); cam.updateProjectionMatrix();
    this._shadow.scale.setScalar(Math.max(0.18, m.hw * 0.9));
    r.render(this._scene, cam);
    return this._cv;
  },

  // đo khung/giây trong 3 giây liền kể từ khung 3D đầu tiên; Studio gọi mỗi khung có vẽ 3D.
  // Khoảng trống > 250 ms (trang ẩn, bé đổi bạn nhảy rồi chọn lại) thì đo lại từ đầu; máy hụt hơi liên tục (8 lần) thì coi là chậm.
  tick(now) {
    const f = this._fps;
    if (f.done || this.slow) return;
    if (f.t0 && now - f.last > 250) { if (++f.gaps >= 8) { f.done = true; this.slow = true; return; } f.t0 = 0; }
    f.last = now;
    if (!f.t0) { f.t0 = now || 1e-6; f.n = 0; return; }
    f.n++;
    if (now - f.t0 >= 3000) { f.done = true; if (f.n * 1000 / (now - f.t0) < 20) this.slow = true; }
  },
  // Studio gọi khi khung không vẽ 3D hoặc trang bị ẩn: lần vẽ 3D sau đo lại từ đầu (không tính là hụt hơi)
  pauseFps() { const f = this._fps; if (!f.done) f.t0 = 0; },

  _free(obj) {
    obj.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      mats.forEach(mt => { for (const k in mt) { const v = mt[k]; if (v && v.isTexture) v.dispose(); } mt.dispose(); });
    });
  },

  dispose() {
    this._gen++; this._seq++;
    for (const id in this._models) {
      const m = this._models[id];
      try { m.mixer.stopAllAction(); m.mixer.uncacheRoot(m.mixer.getRoot()); } catch (e) {}
      if (this._scene) this._scene.remove(m.root);
      this._free(m.root);
    }
    this._models = {};
    if (this._shadow) { this._shadow.geometry.dispose(); this._shadow.material.dispose(); }
    if (this._r) { try { this._r.dispose(); this._r.forceContextLoss(); } catch (e) {} }
    this._r = this._cv = this._scene = this._cam = this._shadow = null;
    this._lost = false; this.slow = false; this._fps = { t0: 0, n: 0, last: 0, gaps: 0, done: false };
  },

  // giữ tối đa KEEP mô hình trong bộ nhớ Studio: prune(id) ghi lần dùng id, rồi xoá GLB ngoài KEEP id mới dùng nhất và các bản ?v= cũ
  KEEP: 8,
  prune(id) {
    let u = store.get('studio3dUsed', {});
    if (!u || typeof u !== 'object' || Array.isArray(u)) u = {};
    const has = typeof STUDIO_3D === 'object';
    if (id) {
      u[id] = Date.now();
      const clean = {}; for (const k in u) if (has && STUDIO_3D[k]) clean[k] = u[k];   // bỏ id không còn khai báo
      u = clean; store.set('studio3dUsed', u);
    }
    if (!has || !window.caches || typeof STUDIO_CACHE_NAME !== 'string') return Promise.resolve(0);
    const keep = {};
    Object.keys(u).filter(k => STUDIO_3D[k]).sort((a, b) => u[b] - u[a]).slice(0, this.KEEP).forEach(k => {
      const e = STUDIO_3D[k]; keep[new URL(this._base + e.file + '?v=' + (e.v || 1), location.href).href] = 1;
    });
    return caches.open(STUDIO_CACHE_NAME).then(c => c.keys().then(ks => Promise.all(ks
      .filter(q => /\/img\/studio\/3d\/[^/]+\.glb$/.test(new URL(q.url).pathname) && !keep[q.url])
      .map(q => c.delete(q))))).then(a => a.length).catch(() => 0);
  },

  // ---- móc chỉ dùng cho test ----
  _lose() {
    this._lost = true;
    const gl = this._r && this._r.getContext(), x = gl && gl.getExtension('WEBGL_lose_context');
    if (x) x.loseContext();
  },
  _fakeFps(n) {
    this._fps = { t0: 0, n: 0, last: 0, gaps: 0, done: false }; this.slow = false;
    if (!(n > 0)) n = 1;
    const step = 1000 / n;
    for (let t = 1; ; t += step) { this.tick(t); if (this._fps.done) break; }
  }
};
