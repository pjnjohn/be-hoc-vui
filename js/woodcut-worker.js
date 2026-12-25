'use strict';
/* Worker cắt ghép hình gỗ (bản 259, PF1): nhận RGBA của hình (transfer), chạy wcLabels + wcPieces + wcBoard (js/woodcut-core.js)
   rồi trả nhãn, điểm ảnh từng mảnh và tấm gỗ (transfer) – luồng chính chỉ còn putImageData, không khựng khi mở trò. */
importScripts('woodcut-core.js');
self.onmessage = e => {
  const {id, D, R, k, seed} = e.data;
  try{
    const rnd = wcSeeded(seed), px = new Uint8ClampedArray(D);
    const cut = wcLabels(px, R, k, rnd), pieces = wcPieces(px, cut.L, R, cut.k), board = wcBoard(cut.L, cut.A, R, rnd);
    const tr = [cut.L.buffer, cut.A.buffer, board.buffer]; pieces.forEach(p => tr.push(p.o.buffer, p.eo.buffer));
    self.postMessage({id, ok:true, L:cut.L, A:cut.A, k:cut.k, pieces, board}, tr);
  }catch(err){ self.postMessage({id, ok:false, err:String(err && err.message || err)}); }
};
