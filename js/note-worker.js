'use strict';
/* 📒 Worker thu nhỏ ảnh cho Sổ của bé (bản 320, TX5): File → ImageBitmap → OffscreenCanvas ≤ 640 px → Blob JPEG.
   Vẽ lại nên ảnh lưu không còn thông tin chỗ chụp, máy chụp. Không gửi đi đâu. Nhận {id, file, max}; trả {id, ok, blob, w, h}. */
self.onmessage = async e => { const d=e.data;
  try{ const b=await createImageBitmap(d.file, {imageOrientation:'from-image'}).catch(()=>createImageBitmap(d.file)), k=Math.min(1, (d.max||640)/Math.max(b.width, b.height)), w=Math.max(1, Math.round(b.width*k)), h=Math.max(1, Math.round(b.height*k));
    const c=new OffscreenCanvas(w, h), x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0, 0, w, h); x.drawImage(b, 0, 0, w, h); b.close && b.close();
    self.postMessage({id:d.id, ok:true, w, h, blob:await c.convertToBlob({type:'image/jpeg', quality:.8})});
  }catch(err){ self.postMessage({id:d.id, ok:false, err:String(err && err.message || err)}); } };
