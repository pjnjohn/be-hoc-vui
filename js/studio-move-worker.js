/* 💃 Studio – đo cử động của bé KHÔNG dùng AI (bản 177, reports/Nhảy theo tư thế cho bé.md – bậc "motion").
   Thu khung camera xuống 64×48 ảnh xám, so với khung trước, đếm điểm ảnh đổi trong lưới 3×2.
   Chỉ giữ MỘT khung xám trước đó trong bộ nhớ để so; không lưu khung hình hay số đo nào.
   Vào: {type:'frame', bmp:ImageBitmap, t}  (có OffscreenCanvas – thu nhỏ ngay trong Worker)
        {type:'pix', w, h, buf:ArrayBuffer RGBA, t} (máy không có OffscreenCanvas: luồng chính vẽ sẵn khung nhỏ)
        {type:'reset'}
   Ra:  {type:'move', t, e: phần điểm ảnh đổi 0–1, cells:[6 số 0–1]} */
const W = 64, H = 48, GX = 3, GY = 2, TH = 22;
let prev = null, oc = null, ox = null;
function gray(d) { const g = new Uint8Array(W * H); for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = (d[j] * 77 + d[j + 1] * 150 + d[j + 2] * 29) >> 8; return g; }
function diff(g, t) {
  const cells = new Array(GX * GY).fill(0); let n = 0;
  if (prev) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (Math.abs(g[i] - prev[i]) > TH) { n++; cells[Math.min(GY - 1, (y * GY / H) | 0) * GX + Math.min(GX - 1, (x * GX / W) | 0)]++; } }
  const per = W * H / (GX * GY); prev = g;
  self.postMessage({ type: 'move', t, e: n / (W * H), cells: cells.map(c => c / per) });
}
self.onmessage = e => {
  const m = e.data || {};
  if (m.type === 'reset') { prev = null; return; }
  if (m.type === 'frame' && m.bmp) {
    try {
      if (!oc) { oc = new OffscreenCanvas(W, H); ox = oc.getContext('2d', { willReadFrequently: true }); }
      ox.drawImage(m.bmp, 0, 0, W, H); diff(gray(ox.getImageData(0, 0, W, H).data), m.t);
    } catch (err) { self.postMessage({ type: 'move-error', msg: String((err && err.message) || err) }); }
    try { m.bmp.close(); } catch (e2) {}
    return;
  }
  if (m.type === 'pix' && m.buf) { if (m.w !== W || m.h !== H) return; diff(gray(new Uint8ClampedArray(m.buf)), m.t); }
};
