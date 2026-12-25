'use strict';
/* 💌 Worker vẽ thiệp chúc Tết (bản 260, TE2): OffscreenCanvas → Blob PNG (không toDataURL trên luồng chính).
   Nhận {id, W, H, to, wish:[dòng…], en, deco, color}; trả {id, ok, blob}. */
self.onmessage = async e => {
  const d = e.data;
  try{
    const W = d.W || 900, H = d.H || 1200, c = new OffscreenCanvas(W, H), x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, d.color || '#c62828'); g.addColorStop(1, '#7f1010'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#ffd54f'; x.lineWidth = 14; x.strokeRect(30, 30, W-60, H-60); x.lineWidth = 4; x.strokeRect(54, 54, W-108, H-108);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    const EMO = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    if(d.deco === 'bc'){ x.fillStyle = '#43a047'; x.fillRect(W/2-110, 190, 220, 220); x.strokeStyle = '#1b5e20'; x.lineWidth = 10; x.strokeRect(W/2-110, 190, 220, 220);
      x.strokeStyle = '#f1e7c6'; x.lineWidth = 8; x.beginPath(); x.moveTo(W/2, 190); x.lineTo(W/2, 410); x.moveTo(W/2-110, 300); x.lineTo(W/2+110, 300); x.stroke(); }
    else { x.font = `220px ${EMO}`; x.fillText(d.deco || '🌸', W/2, 300); }
    x.fillStyle = '#ffe082'; x.font = 'bold 64px sans-serif'; x.fillText(d.title || 'Chúc mừng năm mới', W/2, 520);
    x.fillStyle = '#fff8e1'; x.font = '46px sans-serif'; if(d.to) x.fillText(d.to, W/2, 620);
    const wrap = (t, y, size) => { x.font = `${size}px sans-serif`; const words = String(t).split(' '); let line = '', yy = y;
      for(const w of words){ const tt = line ? line + ' ' + w : w; if(x.measureText(tt).width > W-180){ x.fillText(line, W/2, yy); line = w; yy += size*1.3; } else line = tt; }
      if(line) x.fillText(line, W/2, yy); return yy + size*1.3; };
    let y = wrap(d.wish || '', 740, 44);
    if(d.en){ x.fillStyle = '#ffe0b2'; wrap(d.en, y+20, 34); }
    x.fillStyle = '#ffd54f'; x.font = '34px sans-serif'; x.fillText(d.from || '', W/2, H-120);
    const blob = await c.convertToBlob({type:'image/png'});
    self.postMessage({id:d.id, ok:true, blob});
  }catch(err){ self.postMessage({id:d.id, ok:false, err:String(err && err.message || err)}); }
};
