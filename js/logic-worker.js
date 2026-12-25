'use strict';
/* TRƯỢT VỀ ĐÍCH – luồng riêng: sinh màn và tìm gợi ý ở đây, màn hình không bao giờ đứng. Lõi dùng chung: js/logic-core.js */
importScripts('logic-core.js');
self.onmessage = e => {
  const m=e.data||{}; let out=null;
  try{
    if(m.op==='gen') out={level: LogicCore.generate(m.size, m.min, m.max)};
    else if(m.op==='hint') out=LogicCore.hint(m.level, m.pos);
    else if(m.op==='check') out=LogicCore.hint(m.level, m.level.start);   // màn bé tự dựng: có đường về đích không, ít nhất mấy bước
  }catch(err){ out={error:String(err && err.message || err)}; }
  self.postMessage(Object.assign({id:m.id}, out));
};
