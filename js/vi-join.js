'use strict';
/* =========================================================
   🧩 XƯỞNG GHÉP CÂU (bản 245, VV2) – Tiếng Việt lớp 2–5. Nạp sau vi-dict.js.
   1) Nối câu: hai câu ngắn → bé chọn từ nối (và, nhưng, vì, nên, rồi). Câu nào nối hợp lý cũng nhận.
      Câu chưa hợp lý: bạn đồng hành đọc câu vừa ghép và hỏi "Nghe có hợp không nhỉ?", rồi để bé chọn lại (không âm sai, không đếm lỗi).
   2) Mở rộng câu: bé thêm thẻ "ở đâu", "khi nào", "như thế nào"; app đọc câu mới.
   Lời câu: CHỜ DUYỆT (AI viết, chủ dự án duyệt).
   ========================================================= */
const VI_JOINERS = ['và','nhưng','vì','nên','rồi'];
/* [câu 1, câu 2, từ nối hợp lý] – CHỜ DUYỆT */
const VI_JOIN = [
  // nguyên nhân → kết quả
  ['Trời mưa.','Em mang áo mưa.',['nên','và']],
  ['Em đói bụng.','Em ăn cơm.',['nên','và']],
  ['Trời nắng to.','Em đội mũ.',['nên','và']],
  ['Bé buồn ngủ.','Bé đi ngủ sớm.',['nên','và']],
  ['Cây khát nước.','Em tưới cây.',['nên','và']],
  ['Phòng hơi tối.','Em bật đèn.',['nên','và']],
  ['Trời lạnh.','Mẹ mặc áo ấm cho em.',['nên','và']],
  ['Em chăm luyện đọc.','Em đọc ngày càng hay.',['nên','và']],
  ['Bạn bị ngã.','Em đỡ bạn dậy.',['nên','và','rồi']],
  ['Bà bị mệt.','Em rót nước cho bà.',['nên','và']],
  // trước → sau
  ['Em rửa tay.','Em ăn cơm.',['rồi','và']],
  ['Em đánh răng.','Em đi ngủ.',['rồi','và']],
  ['Em làm bài tập.','Em đi chơi.',['rồi','và']],
  ['Mẹ nấu cơm.','Cả nhà ăn tối.',['rồi','và']],
  ['Em tưới cây.','Em quét sân.',['rồi','và']],
  ['Bố đọc báo.','Bố uống trà.',['rồi','và']],
  ['Em mặc áo.','Em đội mũ.',['rồi','và']],
  ['Em dậy sớm.','Em tập thể dục.',['rồi','và']],
  ['Em gấp quần áo.','Em xếp sách vở.',['rồi','và']],
  ['Gà gáy.','Cả nhà thức dậy.',['rồi','và']],
  // trái ý
  ['Nhà em nhỏ.','Nhà em rất ấm.',['nhưng','và']],
  ['Con mèo nhỏ.','Con mèo chạy rất nhanh.',['nhưng','và']],
  ['Bài toán khó.','Em làm được.',['nhưng','và']],
  ['Trời mưa to.','Em đến lớp đúng giờ.',['nhưng','và']],
  ['Nước chanh hơi chua.','Nước chanh rất mát.',['nhưng','và']],
  ['Đường xa.','Em không thấy mệt.',['nhưng','và']],
  ['Bạn Nam nhỏ tuổi.','Bạn Nam rất khoẻ.',['nhưng','và']],
  ['Bài hát ngắn.','Bài hát rất hay.',['nhưng','và']],
  ['Ốc sên đi chậm.','Ốc sên không bỏ cuộc.',['nhưng','và']],
  ['Trời tối.','Em không sợ.',['nhưng','và']],
  // kết quả ← nguyên nhân
  ['Em vui.','Hôm nay là sinh nhật em.',['vì','và']],
  ['Em mang ô.','Trời sắp mưa.',['vì','và']],
  ['Bé khóc.','Bé bị ngã.',['vì','và']],
  ['Em đội mũ.','Trời nắng.',['vì','và']],
  ['Lá cây ướt.','Đêm qua trời mưa.',['vì','và']],
  ['Em uống nước.','Em khát.',['vì','và']],
  ['Cả lớp vỗ tay.','Bạn Lan hát hay.',['vì','và']],
  ['Mẹ khen em.','Em giúp mẹ quét nhà.',['vì','và']],
  ['Em mặc áo ấm.','Trời lạnh.',['vì','và']],
  ['Hoa đào nở.','Mùa xuân đến.',['vì','và']]
];
/* câu gốc để mở rộng: [chủ ngữ, vị ngữ, ở đâu[], khi nào[], như thế nào[]] – CHỜ DUYỆT */
const VI_GROW = [
  ['Em','đọc sách',['ở thư viện','ở nhà'],['buổi tối','sáng nay'],['rất chăm chú','thật say sưa']],
  ['Chú mèo','ngủ',['trên ghế','bên bếp'],['buổi trưa','cả buổi chiều'],['rất say','thật ngon lành']],
  ['Các bạn','đá bóng',['ở sân trường','trên bãi cỏ'],['chiều nay','giờ ra chơi'],['rất vui vẻ','thật hăng say']],
  ['Bà','kể chuyện',['bên hiên nhà','trong phòng'],['tối qua','mỗi tối'],['rất hay','thật chậm rãi']],
  ['Chim','hót',['trên cành cây','trong vườn'],['sáng sớm','mỗi sáng'],['líu lo','rất vang']],
  ['Em','tưới cây',['ngoài vườn','trên ban công'],['mỗi sáng','chiều nay'],['rất cẩn thận','thật nhẹ nhàng']],
  ['Mẹ','nấu cơm',['trong bếp','ở nhà'],['buổi trưa','tối nay'],['rất ngon','thật khéo']],
  ['Cả lớp','hát',['trong lớp học','ở sân trường'],['sáng nay','giờ âm nhạc'],['rất to','thật hay']],
  ['Bố','đi làm',['ở nhà máy','ở bệnh viện'],['mỗi sáng','hôm nay'],['rất sớm','thật vui']],
  ['Bé','xây lâu đài cát',['trên bãi biển','ở công viên'],['chiều nay','hôm qua'],['rất khéo','thật say mê']]
];
const viCap = s => s.charAt(0).toUpperCase()+s.slice(1);
const viLow = s => /^(Nam|Lan|Mai|Hà Nội)\b/.test(s) ? s : s.charAt(0).toLowerCase()+s.slice(1);
const viJoinText = (a, j, b) => a.replace(/[.!?]$/,'')+' '+j+' '+viLow(b);
/* câu mở rộng: [Khi nào, ]chủ ngữ vị ngữ [ở đâu] [như thế nào]. */
const viGrowText = (G, pick3) => { const [S,P]=G, [w,t,h]=pick3, subj=t ? viLow(S) : S;
  return (t ? viCap(t)+', ' : '')+subj+' '+P+(w ? ' '+w : '')+(h ? ' '+h : '')+'.'; };
const viJoinTask = () => { const [a,b,ok]=pick(VI_JOIN);
  return {fmt:'join', topic:'Nối câu', key:'join:'+a, a, b, ok, rightSay:viJoinText(a, ok[0], b),
    ask:'Bé chọn một từ nối để ghép hai câu thành một câu nhé!'}; };
const viGrowTask = () => { const G=pick(VI_GROW);
  return {fmt:'grow', topic:'Mở rộng câu', key:'grow:'+G[0]+G[1], g:G, rightSay:viGrowText(G,[]),
    ask:`Câu "${G[0]} ${G[1]}." còn ngắn. Bé thêm ở đâu, khi nào, như thế nào cho câu hay hơn nhé!`}; };

FORMATS.join = function(box, t, api){
  const wrap=el('div','fjoin'), show=el('div','fjshow'), row=el('div','fjrow');
  const sa=el('span','fjs', t.a.replace(/[.!?]$/,'')), gap=el('span','fjgap','…'), sb=el('span','fjs', viLow(t.b));
  show.append(sa, gap, sb); wrap.append(show, row); box.appendChild(wrap);
  let doneJ=false;
  VI_JOINERS.forEach(j=>{ const b=el('button','fjtile', j); b.__v=j; row.appendChild(b);
    b.onclick=async()=>{ if(doneJ) return; sfx.tap(); gap.textContent=j; gap.classList.add('on'); const txt=viJoinText(t.a, j, t.b);
      if(t.ok.includes(j)){ doneJ=true; b.classList.add('right'); show.classList.add('ok'); api.say(txt); setTimeout(()=>api.solve(), 900); return; }
      // chưa hợp lý: đọc câu vừa ghép rồi hỏi – không âm sai, bé chọn lại
      gap.classList.add('soft'); b.classList.add('tried'); api.say(txt+' – Nghe có hợp không nhỉ? Bé thử từ khác nhé!');
      setTimeout(()=>{ if(!doneJ){ gap.classList.remove('soft','on'); gap.textContent='…'; } }, 2200); }; });
  box.__hint=()=>({a:[...row.children].find(b=>b.__v===t.ok[0]), tap:true});
  box.__auto=async()=>{ [...row.children].find(b=>b.__v===t.ok[0]).click(); await fwait(1000); };
};
FORMATS.join.valid = t => (t.a && t.b && Array.isArray(t.ok) && t.ok.length>=2 && t.ok.every(j=>VI_JOINERS.includes(j))) ? null : 'nối câu: cần ≥ 2 từ nối hợp lý';

FORMATS.grow = function(box, t, api){
  const G=t.g, sel=[null,null,null], wrap=el('div','fgrow'), out=el('div','fgout'), groups=el('div','fggroups'), read=el('button','fgread','📢 '+tr('Đọc câu của bé','Read my sentence'));
  const paint=()=>{ out.textContent=viGrowText(G, sel); read.disabled=!sel.some(Boolean); };
  ['Ở đâu?','Khi nào?','Như thế nào?'].forEach((h,k)=>{ const g=el('div','fggroup'); g.appendChild(el('div','fghead',h));
    G[2+k].forEach(v=>{ const b=el('button','fgchip', v); b.__k=k; b.__v=v; g.appendChild(b);
      b.onclick=()=>{ sfx.tap(); sel[k] = sel[k]===v ? null : v; g.querySelectorAll('.fgchip').forEach(x=>x.classList.toggle('on', sel[k]===x.__v)); paint(); }; });
    groups.appendChild(g); });
  let fin=false;
  read.onclick=async()=>{ if(fin || !sel.some(Boolean)) return; fin=true; sfx.pop(); out.classList.add('ok'); const txt=viGrowText(G, sel); api.say(txt); box.__said=txt; setTimeout(()=>api.solve(), 1200); };
  wrap.append(out, groups, read); box.appendChild(wrap); paint();
  box.__hint=()=>({a:sel.some(Boolean) ? read : groups.querySelector('.fgchip'), tap:true});
  box.__auto=async()=>{ [...groups.children].forEach(g=>g.querySelector('.fgchip').click()); await fwait(100); read.click(); await fwait(1300); };
};
FORMATS.grow.valid = t => (t.g && t.g.length===5 && t.g.slice(2).every(a=>a.length>=2)) ? null : 'mở rộng câu: thiếu thẻ';

[2,3,4,5].forEach(g=>{ VIET_TASKS[g].push(viJoinTask); if(g>=3) VIET_TASKS[g].push(viGrowTask); });
