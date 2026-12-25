/* 🎬 Studio: nhận diện khuôn mặt trong module Worker (không làm khựng giao diện).
   MediaPipe Face Landmarker đóng gói ở vendor/mediapipe/, chạy hoàn toàn trên máy – khung hình không gửi đi đâu.
   Vào: {type:'init', base:<URL tuyệt đối tới vendor/mediapipe/>}  → ra {type:'ready'} | {type:'error', msg}
   Vào: {type:'frame', bmp:ImageBitmap, t:ms}                      → ra {type:'faces', t, faces:[{x,y,w,rot,yaw,pitch,pts,ex}]}
   Bản 166: đọc thêm mũi, môi, gò má, hướng quay đầu và nét mặt (há miệng, nháy mắt, cười) – js/studio-face-calc.js.
   Bản 167: frame có seg:true → tách người khỏi nền (selfie_segmenter.tflite, nạp lần đầu cần), trả thêm
     mask:{w, h, buf: Uint8 0–255} (≤ 192 px, theo khung CHƯA lật) và segMs. Nạp lỗi → {type:'seg-error'}.
   Bản 168: frame có hand:true → nhận cử chỉ tay (gesture_recognizer.task, nạp lần đầu cần, chạy cách một khung), trả thêm
     hands:[{g: tên cử chỉ, s: độ chắc, pts:{wrist, thumb, index, middle, palm}}] (0–1, ĐÃ lật gương). Nạp xong {type:'hand-ready'}, lỗi {type:'hand-error'}.
   Bản 176: bật outputFacialTransformationMatrixes để lấy góc quay đầu chính xác (yaw/pitch từ ma trận). Frame có mat:false (máy chậm)
     thì tắt ma trận, góc ước lượng từ điểm như cũ. Nét mặt trả đủ 16 kênh ARKit.
   Toạ độ chuẩn hoá 0–1 theo khung camera ĐÃ LẬT GƯƠNG: x,y = giữa hai mắt, w = bề rộng mặt, rot = góc nghiêng đường nối hai mắt. */
let mat = true, matBusy = false;
let lm = null, files = null, Seg = null, seg = null, segLoading = false, Ges = null, ges = null, gesLoading = false, gesN = 0;
// MediaPipe xoá ModuleFactory sau tác vụ đầu (nhận diện mặt); module wasm đã nạp nên import lại không gắn nữa → gắn lại tay trước mỗi tác vụ mới
const factory = () => import(files.wasmLoaderPath).then(mf => { if (!self.ModuleFactory && mf && mf.default) self.ModuleFactory = mf.default; });
// mô hình tách nền chỉ làm việc ở 256 px: thu nhỏ khung trước (nhanh hơn nhiều trên iPad). Không có OffscreenCanvas thì dùng nguyên khung
const ocs = {};
function small(bmp, W) {
  W = W || 256; if (typeof OffscreenCanvas === 'undefined' || bmp.width <= W) return bmp;
  try { const w = W, h = Math.max(1, Math.round(bmp.height * W / bmp.width)); let oc = ocs[W];
    if (!oc || oc.width !== w || oc.height !== h) oc = ocs[W] = new OffscreenCanvas(w, h);
    const x = oc.getContext('2d', { willReadFrequently: true }); x.drawImage(bmp, 0, 0, w, h); return x.getImageData(0, 0, w, h); }
  catch (e) { return bmp; }
}
// MediaPipe in dòng thông tin ("INFO: Created TensorFlow Lite XNNPACK delegate…") qua console.error: bỏ riêng các dòng INFO, lỗi thật vẫn hiện
const _err = console.error.bind(console);
console.error = (...a) => { if (typeof a[0] === 'string' && /^INFO: /.test(a[0])) return; _err(...a); };
self.onmessage = async e => {
  const m = e.data || {};
  if (m.type === 'init') {
    try {
      const { FilesetResolver, FaceLandmarker, ImageSegmenter, GestureRecognizer } = await import(m.base + 'vision_bundle.mjs'); Seg = ImageSegmenter; Ges = GestureRecognizer; self.__base = m.base;
      await import('./studio-face-calc.js');   // gắn self.studioFaceCalc
      files = await FilesetResolver.forVisionTasks(m.base + 'wasm', true);
      lm = await FaceLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: m.base + 'face_landmarker.task', delegate: 'CPU' },
        runningMode: 'VIDEO', numFaces: 2, outputFaceBlendshapes: true, outputFacialTransformationMatrixes: true
      });
      self.postMessage({ type: 'ready' });
    } catch (err) { self.postMessage({ type: 'error', msg: String((err && err.message) || err) }); }
    return;
  }
  if (m.type === 'frame') {
    const bmp = m.bmp; let faces = [], mesh = null;
    if (lm && m.mat === false && mat && !matBusy) {   // máy chậm: bỏ ma trận cho nhẹ (một lần)
      matBusy = true; mat = false; Promise.resolve().then(() => lm.setOptions({ outputFacialTransformationMatrixes: false })).catch(() => {}).finally(() => { matBusy = false; }); }
    try {
      if (lm && bmp) {
        const W = bmp.width, H = bmp.height, r = lm.detectForVideo(bmp, m.t);
        faces = (r.faceLandmarks || []).slice(0, 2).map((L, k) => {
          const B = r.faceBlendshapes && r.faceBlendshapes[k] && r.faceBlendshapes[k].categories, bs = {};
          if (B) for (const c of B) bs[c.categoryName] = c.score;
          const T = mat && r.facialTransformationMatrixes && r.facialTransformationMatrixes[k], M = T && T.data ? Array.from(T.data) : null;
          return self.studioFaceCalc(L, W, H, B ? bs : null, M);
        });
        const L0 = m.mesh && r.faceLandmarks && r.faceLandmarks[0];   // bản 280 (SD7): lưới 468 điểm của mặt thứ nhất, chỉ khi trang cần – không lưu ở đâu
        if (L0 && L0.length >= 468) { mesh = new Float32Array(468 * 3); for (let i = 0; i < 468; i++) { mesh[i * 3] = 1 - L0[i].x; mesh[i * 3 + 1] = L0[i].y; mesh[i * 3 + 2] = L0[i].z || 0; } }
      }
    } catch (err) { /* khung lỗi: bỏ qua */ }
    let mask = null, segMs = 0;
    if (m.seg && bmp) {
      if (!seg && !segLoading && Seg && files) {   // nạp mô hình tách nền lần đầu (khung này chưa tách)
        segLoading = true;
        factory().then(() =>
        Seg.createFromOptions(files, { baseOptions: { modelAssetPath: self.__base + 'selfie_segmenter.tflite', delegate: 'CPU' }, runningMode: 'VIDEO', outputConfidenceMasks: true, outputCategoryMask: false })
          ).then(s => { seg = s; }, err => { self.postMessage({ type: 'seg-error', msg: String((err && err.message) || err) }); }).finally(() => { segLoading = false; });
      } else if (seg) {
        try {
          const t0 = performance.now(), r2 = seg.segmentForVideo(small(bmp), m.t), cm = r2 && r2.confidenceMasks && r2.confidenceMasks[0];
          if (cm) {
            const w = cm.width, h = cm.height, f = cm.getAsFloat32Array(), ow = Math.min(192, w), oh = Math.max(1, Math.round(h * ow / w)), out = new Uint8Array(ow * oh);
            for (let j = 0; j < oh; j++) { const sy = Math.min(h - 1, Math.round((j + 0.5) * h / oh)) * w;
              for (let i = 0; i < ow; i++) { const v = f[sy + Math.min(w - 1, Math.round((i + 0.5) * w / ow))]; out[j * ow + i] = Math.max(0, Math.min(255, Math.round((v - 0.25) / 0.5 * 255))); } }
            mask = { w: ow, h: oh, buf: out.buffer };
          }
          try { cm && cm.close && cm.close(); } catch (e3) {} try { r2 && r2.close && r2.close(); } catch (e4) {}
          segMs = performance.now() - t0;
        } catch (err) { /* khung lỗi: bỏ qua */ }
      }
    }
    let hands;
    if (m.hand && bmp) {
      if (!ges && !gesLoading && Ges && files) {
        gesLoading = true;
        factory().then(() => Ges.createFromOptions(files, { baseOptions: { modelAssetPath: self.__base + 'gesture_recognizer.task', delegate: 'CPU' }, runningMode: 'VIDEO', numHands: 2 }))
          .then(g => { ges = g; self.postMessage({ type: 'hand-ready' }); }, err => { self.postMessage({ type: 'hand-error', msg: String((err && err.message) || err) }); }).finally(() => { gesLoading = false; });
      } else if (ges && (gesN++ % 2 === 0)) {   // cách một khung: đủ nhanh cho cử chỉ, đỡ nặng máy
        try {
          const r3 = ges.recognizeForVideo(small(bmp, 384), m.t), L = r3.landmarks || [], G = r3.gestures || [];
          hands = L.slice(0, 2).map((pts, k) => { const P = i => ({ x: 1 - pts[i].x, y: pts[i].y }), top = G[k] && G[k][0];
            return { g: top ? top.categoryName : 'None', s: top ? top.score : 0, pts: { wrist: P(0), thumb: P(4), index: P(8), middle: P(12), palm: P(9) } }; });
        } catch (err) { /* khung lỗi: bỏ qua */ }
      }
    }
    try { bmp && bmp.close(); } catch (e2) {}
    const tf = mask ? [mask.buf] : []; if (mesh) tf.push(mesh.buffer);
    self.postMessage({ type: 'faces', t: m.t, faces, mask, segMs, hands, mesh }, tf);
  }
};
