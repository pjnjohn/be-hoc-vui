/* Trang đo tốc độ máy: chạy MediaPipe trong module Worker giống hệt Studio (js/studio-face-worker.js), delegate CPU.
   Vào: {type:'init', base}                       → {type:'ready'} | {type:'error', msg}
   Vào: {type:'load', task:'face'|'pose'}         → {type:'loaded', task, ms} | {type:'error', msg}
   Vào: {type:'frame', bmp, t, task, size}        → {type:'res', task, ms, found, vis}
   size: 0 = nguyên khung, số khác = thu nhỏ cạnh ngang về size px trước khi nhận diện.
   Chỉ trả số đo; không giữ, không gửi khung hình đi đâu. */
let V = null, files = null; const tasks = {}; let base = '';
const factory = () => import(files.wasmLoaderPath).then(mf => { if (!self.ModuleFactory && mf && mf.default) self.ModuleFactory = mf.default; });
const _err = console.error.bind(console);
console.error = (...a) => { if (typeof a[0] === 'string' && /^INFO: /.test(a[0])) return; _err(...a); };
const ocs = {};
function shrink(bmp, W) {
  if (!W || typeof OffscreenCanvas === 'undefined' || bmp.width <= W) return bmp;
  const h = Math.max(1, Math.round(bmp.height * W / bmp.width)), k = W + 'x' + h;
  const oc = ocs[k] || (ocs[k] = new OffscreenCanvas(W, h)), x = oc.getContext('2d', { willReadFrequently: true });
  x.drawImage(bmp, 0, 0, W, h); return x.getImageData(0, 0, W, h);
}
// các khớp dùng cho nhảy: vai, khuỷu, cổ tay, hông, gối, cổ chân
const BODY = [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];
self.onmessage = async e => {
  const m = e.data || {};
  try {
    if (m.type === 'init') {
      base = m.base; V = await import(base + 'vision_bundle.mjs');
      files = await V.FilesetResolver.forVisionTasks(base + 'wasm', true);
      self.postMessage({ type: 'ready' }); return;
    }
    if (m.type === 'load') {
      const t0 = performance.now();
      if (Object.keys(tasks).length) await factory();   // tác vụ thứ hai trở đi: gắn lại ModuleFactory
      if (m.task === 'face') tasks.face = await V.FaceLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: base + 'face_landmarker.task', delegate: 'CPU' }, runningMode: 'VIDEO', numFaces: 2, outputFaceBlendshapes: true });
      if (m.task === 'pose') tasks.pose = await V.PoseLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: base + 'pose_landmarker_lite.task', delegate: 'CPU' }, runningMode: 'VIDEO', numPoses: 1 });
      self.postMessage({ type: 'loaded', task: m.task, ms: performance.now() - t0 }); return;
    }
    if (m.type === 'frame') {
      const bmp = m.bmp, T = tasks[m.task]; let ms = 0, found = false, vis = 0, pts = null;
      if (T && bmp) {
        const img = shrink(bmp, m.size), t0 = performance.now();
        if (m.task === 'face') { const r = T.detectForVideo(img, m.t); found = !!(r.faceLandmarks && r.faceLandmarks.length); }
        else {
          const r = T.detectForVideo(img, m.t), L = r.landmarks && r.landmarks[0];
          if (L) { found = true; let s = 0; for (const i of BODY) s += (L[i].visibility || 0); vis = s / BODY.length;
            pts = L.map(p => [p.x, p.y, p.visibility || 0]); }
          try { r.close && r.close(); } catch (e2) {}
        }
        ms = performance.now() - t0;
      }
      try { bmp && bmp.close(); } catch (e3) {}
      self.postMessage({ type: 'res', task: m.task, ms, found, vis, pts });
    }
  } catch (err) { self.postMessage({ type: 'error', msg: String((err && err.message) || err) }); }
};
