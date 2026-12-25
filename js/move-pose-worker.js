/* 🔢 Bé vận động – đếm động tác (bản 354, VD5): MediaPipe Pose Landmarker lite trong module Worker, chạy hoàn toàn trên máy.
   Chỉ tạo Worker này khi bố mẹ bật "Đếm động tác bằng camera" và bé mở phần Đếm động tác; rời phần đó thì tắt hẳn.
   Vào: {type:'init', base}                      → ra {type:'ready'} | {type:'error', msg}
   Vào: {type:'frame', w, h, buf: RGBA, t: ms}   → ra {type:'pose', t, p: null | {sh, hip, kn, an}}  (độ cao 0–1 của vai, hông, gối, cổ chân; trung bình hai bên)
   Không giữ khung hình, không trả đủ 33 điểm, không lưu gì. */
let lm = null;
const _err = console.error.bind(console);
console.error = (...a) => { if (typeof a[0] === 'string' && /^INFO: /.test(a[0])) return; _err(...a); };
const SEE = 0.5;
function brief(L) {
  const mid = (a, b) => { const A = L[a], B = L[b], va = A.visibility === undefined ? 1 : A.visibility, vb = B.visibility === undefined ? 1 : B.visibility; return va < SEE && vb < SEE ? null : va < SEE ? B.y : vb < SEE ? A.y : (A.y + B.y) / 2; };
  const p = { sh: mid(11, 12), hip: mid(23, 24), kn: mid(25, 26), an: mid(27, 28) };
  return p.sh === null || p.hip === null || p.kn === null ? null : p;
}
self.onmessage = async e => {
  const m = e.data || {};
  if (m.type === 'init') {
    try {
      const { FilesetResolver, PoseLandmarker } = await import(m.base + 'vision_bundle.mjs');
      const files = await FilesetResolver.forVisionTasks(m.base + 'wasm', true);
      lm = await PoseLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: m.base + 'pose_landmarker_lite.task', delegate: 'CPU' }, runningMode: 'VIDEO', numPoses: 1 });
      self.postMessage({ type: 'ready' });
    } catch (err) { self.postMessage({ type: 'error', msg: String((err && err.message) || err) }); }
    return;
  }
  if (m.type === 'frame') {
    let p = null;
    try { if (lm) { const r = lm.detectForVideo(new ImageData(new Uint8ClampedArray(m.buf), m.w, m.h), m.t), L = r.landmarks && r.landmarks[0]; if (L) p = brief(L); } } catch (err) { /* khung lỗi: bỏ qua */ }
    self.postMessage({ type: 'pose', t: m.t, p });
  }
};
