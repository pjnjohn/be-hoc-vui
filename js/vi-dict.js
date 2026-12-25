'use strict';
/* =========================================================
   ✍️ NGHE – VIẾT BẰNG THẺ (bản 244, VV1). Nạp sau vi-listen.js.
   App đọc một từ / câu; bé ghép TỪNG TIẾNG: chọn âm đầu → vần → dấu thanh. Tiếng ghép xong hiện thành chữ.
   🔊 đọc lại · 🐢 đọc chậm. Sai: tiếng đó gạch chân mềm màu cam nhạt; chạm vào thì app đọc chậm tiếng đó và hiện mẹo; bé sửa lại.
   Sai hai lần một tiếng: các thẻ đúng sáng lên. Không đếm lỗi, không tô đỏ, không âm báo sai, không nhận dạng chữ viết tay.
   Độ dài (chỉ gợi ý): lớp 1 từ 1–3 tiếng · lớp 2 câu 5–8 tiếng · lớp 3 câu 8–12 tiếng · lớp 4–5 hai câu.
   Câu dài: bé ghép tối đa 4 tiếng "khó" (cặp dễ lẫn, ưu tiên theo giọng vùng viRegion), các tiếng khác điền sẵn.
   Chỉ dùng tiếng mà viCompose(viParse(tiếng)) ra đúng chữ – không bao giờ dạy sai chỗ đặt dấu.
   ========================================================= */
const VI_TONE_CH = {ngang:'', huyền:'\u0300', sắc:'\u0301', hỏi:'\u0309', ngã:'\u0303', nặng:'\u0323'};
const VI_TONE_TILE = [['ngang','a'],['huyền','à'],['sắc','á'],['hỏi','ả'],['ngã','ã'],['nặng','ạ']];
/* ghép âm đầu + vần + thanh thành chữ (đặt dấu kiểu mới: hoà, thuý) */
function viCompose(on, van, tone){
  const V='aăâeêioôơuưy', s=on+van, base=on.length, idx=[];
  for(let i=0;i<van.length;i++) if(V.includes(van[i])) idx.push(base+i);
  if(!idx.length) return s;
  let at;
  const hat=idx.filter(i=>'ăâêôơư'.includes(s[i]));
  if(hat.length) at = hat.includes(base+van.indexOf('ơ')) && van.includes('ươ') ? base+van.indexOf('ơ') : hat[hat.length-1];
  else if(!V.includes(van[van.length-1])) at=idx[idx.length-1];                        // vần có âm cuối: dấu ở nguyên âm cuối (toán, muốn)
  else if(idx.length>=2 && /^(oa|oe|uy)/.test(van.slice(idx[0]-base))) at=idx[idx.length-1];   // hoà, khoẻ, thuý
  else if(idx.length===3) at=idx[1];                                                   // khuyên? (đã có âm cuối) – oai, uôi: dấu giữa
  else at=idx[0];                                                                      // mái, mèo, mía, múa
  const m=VI_TONE_CH[tone]||''; return (s.slice(0,at+1)+m+s.slice(at+1)).normalize('NFC');
}
const viTiengs = s => String(s).toLowerCase().replace(/[.,!?;:"“”…()–-]/g,' ').split(/\s+/).filter(Boolean);
const viOkTieng = w => { const P=viParse(w); return !!P.van && viCompose(P.on, P.van, P.tone)===w; };
/* cặp dễ lẫn: âm đầu, vần, theo vùng */
const VI_ON_MIX = {l:['n'], n:['l'], s:['x'], x:['s'], tr:['ch'], ch:['tr'], r:['d','gi'], d:['gi','v','r'], gi:['d','r'], v:['d'], c:['k','q'], k:['c'], g:['gh'], gh:['g'], ng:['ngh'], ngh:['ng'], 'đ':['d']};
const VI_ON_ALL = ['','b','c','ch','d','đ','g','gh','gi','h','k','kh','l','m','n','ng','ngh','nh','p','ph','qu','r','s','t','th','tr','v','x'];
const viVanMix = v => { const o=[];
  const swap=[[/ng$/,'n'],[/n$/,'ng'],[/nh$/,'n'],[/c$/,'t'],[/t$/,'c'],[/ch$/,'t'],[/^iu$/,'ưu'],[/^ưu$/,'iu'],[/^ui$/,'uy'],[/^uy$/,'ui'],[/^ai$/,'ay'],[/^ay$/,'ai'],[/^oa/,'a'],[/^oe/,'e']];
  swap.forEach(([re,to])=>{ if(re.test(v)){ const x=v.replace(re,to); if(x!==v && !o.includes(x)) o.push(x); } });
  return o; };
const VI_REGION_FOCUS = {   // tiếng nào được coi là "khó" trước theo vùng
  bac:P=>['l','n','s','x','tr','ch','r','d','gi'].includes(P.on),
  nam:P=>P.tone==='hỏi' || P.tone==='ngã' || ['v','d'].includes(P.on) || /(n|ng|t|c)$/.test(P.van),
  trung:P=>P.tone==='hỏi' || P.tone==='ngã' || /(n|ng|t|c)$/.test(P.van) || ['l','n','s','x','tr','ch'].includes(P.on)
};
const viHardScore = P => (VI_ON_MIX[P.on]?1:0) + (viVanMix(P.van).length?1:0) + (P.tone==='hỏi'||P.tone==='ngã'?1:0);
function viDictText(g){
  const okAll=s=>viTiengs(s).every(viOkTieng);
  if(g==='mn' || g<=1){ const ws=VAN1.flatMap(v=>v[1].map(x=>x[1])).filter(w=>{ const n=viTiengs(w).length; return n>=1 && n<=3 && okAll(w); }); return pick(ws); }
  const len=s=>viTiengs(s).length;
  if(g===2){ const L=SENT1.filter(s=>len(s)>=5 && len(s)<=8 && okAll(s)); return pick(L.length?L:SENT1.filter(okAll)); }
  if(g===3){ const A=SENT3.concat(SENT1).filter(okAll), L=A.filter(s=>len(s)>=8 && len(s)<=12); return pick(L.length?L:A.filter(s=>len(s)>=6)); }
  const A=SENT5.concat(SENT3).filter(okAll), a=pick(A), b=pick(A.filter(x=>x!==a)); return a+' '+b;
}
function viDictTask(g){
  const text=viDictText(g), W=viTiengs(text), P=W.map(viParse), reg=store.get('viRegion','');
  // tiếng bé ghép: lớp 1 ghép hết; câu dài chọn tối đa 4 tiếng khó (theo vùng nếu có), giữ thứ tự trong câu
  let build=W.map((_,i)=>i);
  if(W.length>3){ const f=VI_REGION_FOCUS[reg]; const sc=i=>viHardScore(P[i])*2 + (f && f(P[i]) ? 3 : 0) + Math.random();
    build=W.map((_,i)=>i).sort((a,b)=>sc(b)-sc(a)).slice(0,4).sort((a,b)=>a-b); }
  return {fmt:'dict', topic:'Nghe – viết', key:'dict:'+text, text, words:W, build, rightSay:text,
    ask: W.length<=3 ? 'Bé nghe rồi ghép từng tiếng: chọn âm đầu, vần, rồi dấu thanh nhé!' : 'Bé nghe câu, rồi ghép những tiếng còn trống: âm đầu, vần, dấu thanh nhé!'};
}
/* mẹo cho một tiếng (khi bé chạm vào tiếng đang gạch chân) */
function viDictTip(w){ const P=viParse(w);
  if(P.on==='k' || P.on==='gh' || P.on==='ngh') return `Mẹo: ${P.on} đứng trước e, ê, i.`;
  if(P.on==='c' || P.on==='g' || P.on==='ng') return `Mẹo: trước e, ê, i mới viết ${P.on==='c'?'k':P.on+'h'}; còn lại viết ${P.on}.`;
  if(P.tone==='hỏi' || P.tone==='ngã') return 'Mẹo từ láy: "Không – Sắc – Hỏi, Huyền – Ngã – Nặng" – hai tiếng láy thường cùng một nhóm.';
  const tip={l:'Mẹo: l – lưỡi chạm lợi, hơi ra hai bên.', n:'Mẹo: n – hơi ra đằng mũi.', tr:'Mẹo: nhớ họ từ tr: trâu, tre, trống, trăng.', ch:'Mẹo: nhớ họ từ ch: chó, chim, chuối, chổi.',
    s:'Mẹo: nhớ họ từ s: sao, sách, sữa, sóc.', x:'Mẹo: nhớ họ từ x: xe, xoài, xương.', r:'Mẹo: nhớ họ từ r: rùa, rau, rắn.', d:'Mẹo: nhớ họ từ d: dưa, dừa, dê.', gi:'Mẹo: nhớ họ từ gi: giày, gió, giường.', v:'Mẹo: nhớ họ từ v: voi, vịt, vở.'}[P.on];
  if(tip) return tip;
  if(/(n|ng)$/.test(P.van)) return 'Mẹo: n cuối – đầu lưỡi chạm lợi; ng cuối – miệng mở, lưỡi lùi về sau.';
  if(/(t|c)$/.test(P.van)) return 'Mẹo: t cuối – đầu lưỡi chạm lợi; c cuối – lưỡi lùi về sau.';
  return ''; }

FORMATS.dict = function(box, t, api){
  const W=t.words, P=W.map(viParse), built=W.map((_,i)=>!t.build.includes(i));
  const wrap=el('div','fdict'), bar=el('div','fdbar'), again=el('button','fdbtn','🔊'), slow=el('button','fdbtn','🐢');
  again.setAttribute('aria-label', tr('Đọc lại','Read again')); slow.setAttribute('aria-label', tr('Đọc chậm','Read slowly'));
  const line=el('div','fdline'), pad=el('div','fdpad'), tipEl=el('div','fdtip');
  bar.append(again, slow); wrap.append(bar, line, tipEl, pad); box.appendChild(wrap);
  const slots=W.map((w,i)=>{ const s=el('button','fdslot'+(built[i]?' given':''), built[i]?w:'…'); s.__i=i; line.appendChild(s); return s; });
  const alive=()=>box.isConnected;
  const read=async(txt, slowly)=>{ stopSpeech(); const f0=Learn.force; if(slowly) Learn.force=true; try{ await speakText(txt,'vi'); }catch(e){} Learn.force=f0; };
  again.onclick=()=>{ sfx.tap(); read(t.text); }; slow.onclick=()=>{ sfx.tap(); read(t.text, true); };
  let cur=-1, step=0, pickOn=null, pickVan=null, tries={}, finished=false;
  const nextSlot=()=>{ cur=W.findIndex((_,i)=>!built[i]); slots.forEach((s,i)=>s.classList.toggle('now', i===cur)); if(cur<0) return done(); step=0; pickOn=pickVan=null; drawPad(); };
  const optsOn=i=>{ const c=P[i].on, o=new Set([c, ...(VI_ON_MIX[c]||[])]); for(const x of shuffle(VI_ON_ALL.slice())){ if(o.size>=3) break; o.add(x); } return shuffle([...o].slice(0,3)); };
  const optsVan=i=>{ const c=P[i].van, o=new Set([c, ...viVanMix(c)]); const pool=shuffle(P.map(p=>p.van).concat(VAN1.map(v=>v[0])));
    for(const x of pool){ if(o.size>=3) break; o.add(x); } return shuffle([...o].slice(0,3)); };
  const drawPad=()=>{ pad.innerHTML=''; if(cur<0) return; const i=cur, hot=(tries[i]||0)>=2;
    const lab=el('div','fdlab', ['Âm đầu','Vần','Dấu thanh'][step]); pad.appendChild(lab);
    const row=el('div','fdrow'+(step===2?' tones':'')); pad.appendChild(row);
    const make=(txt, val, ok, aria)=>{ const b=el('button','fdtile', txt); b.__v=val; if(aria) b.setAttribute('aria-label', aria); if(hot && ok) b.classList.add('fhint'); row.appendChild(b); return b; };
    if(step===0) optsOn(i).forEach(o=>make(o===''?'∅':o, o, o===P[i].on, o===''?'không có âm đầu':o).onclick=e=>{ sfx.tap(); pickOn=e.currentTarget.__v; step=1; slots[i].textContent=(pickOn||'')+'…'; drawPad(); });
    else if(step===1) optsVan(i).forEach(o=>make(o, o, o===P[i].van).onclick=e=>{ sfx.tap(); pickVan=e.currentTarget.__v; step=2; slots[i].textContent=(pickOn||'')+pickVan; drawPad(); });
    else VI_TONE_TILE.forEach(([n,a])=>make(a, n, n===P[i].tone, 'thanh '+n).onclick=e=>{ sfx.tap(); check(i, e.currentTarget.__v); });
  };
  const check=(i, tone)=>{ if(built[i] || i!==cur) return; const w=viCompose(pickOn||'', pickVan, tone); slots[i].textContent=w;
    if(pickOn===P[i].on && pickVan===P[i].van && tone===P[i].tone){ built[i]=true; slots[i].classList.remove('soft'); slots[i].classList.add('ok'); sfx.pop(); tipEl.textContent=''; pad.innerHTML=''; later(nextSlot, 350); return; }
    tries[i]=(tries[i]||0)+1; slots[i].classList.add('soft');   // gạch chân mềm màu cam nhạt – không tô đỏ, không âm sai
    api.miss(); step=0; pickOn=pickVan=null; later(drawPad, 300); };
  slots.forEach(s=>s.onclick=()=>{ const i=s.__i; if(!s.classList.contains('soft') && !s.classList.contains('ok') && !built[i]) return;
    read(W[i], true); const tp=s.classList.contains('soft') ? viDictTip(W[i]) : ''; tipEl.textContent=tp ? '💡 '+tp : ''; });
  const done=()=>{ if(finished) return; finished=true; pad.innerHTML=''; line.classList.add('alldone'); api.solve(); };
  (async()=>{ const t0=Date.now(); await fwait(600); while(alive() && Date.now()-t0<8000 && typeof Mascot!=='undefined' && Mascot.body && Mascot.body.classList.contains('talk')) await fwait(150); if(alive()) read(t.text); })();
  nextSlot();
  box.__hint=()=>{ const b=[...pad.querySelectorAll('.fdtile')].find(x=>x.__v===(step===0?P[cur].on:step===1?P[cur].van:P[cur].tone)); return b ? {a:b, tap:true} : null; };
  box.__auto=async()=>{ for(let g=0; g<400 && !finished; g++){ const h=cur>=0 && pad.children.length ? box.__hint() : null; if(h && h.a) h.a.click(); await fwait(h ? 40 : 120); } };
  box.__state=()=>({cur, step, built:built.slice(), soft:slots.filter(s=>s.classList.contains('soft')).length});
};
FORMATS.dict.valid = t => {
  if(!t.text || !Array.isArray(t.words) || !t.words.length) return 'nghe – viết: thiếu câu';
  if(!t.words.every(viOkTieng)) return 'nghe – viết: có tiếng ghép không ra đúng chữ';
  if(!t.build.length) return 'nghe – viết: không có tiếng nào để ghép';
  return null;
};
[1,2,3,4,5].forEach(g=>{ VIET_TASKS[g].push(()=>viDictTask(g)); });
