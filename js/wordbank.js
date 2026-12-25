'use strict';
/* =========================================================
   📚 NGÂN HÀNG BÀI CÓ LỜI VĂN (bản 310, LV2) – lớp 1–5, đi kèm sơ đồ đoạn thẳng (js/barmodel.js).
   Mỗi mẫu = một cấu trúc bài × một bối cảnh. Mỗi câu trả thêm:
     kind  dạng bài (thẻ bé chọn trước sơ đồ), also: dạng khác cũng nhận
     errs  {đáp án sai: loại lỗi} → gợi ý đúng chỗ bé nhầm (wbHint), tô luôn đoạn cần nhìn trên sơ đồ
   Không dạy mẹo từ khoá, không khoá theo lớp. Lời: CHỜ DUYỆT.
   ========================================================= */
const WB_KIND = {join:['🧺','Gộp','Put together','bài gộp lại','putting together'], take:['✂️','Bớt','Take away','bài bớt đi','taking away'], cmp:['⚖️','So sánh','Compare','bài so sánh','comparing'], eq:['🍱','Nhóm bằng nhau','Equal groups','bài có các nhóm bằng nhau','equal groups'], times:['✖️','Gấp lần','Times as many','bài gấp, giảm một số lần','times as many']};
/* hai bên so sánh: [A, B, đồ vật] ; p = là hai bạn (cho, tặng nhau được) */
const WB_TWO = [
  {p:1, a:['Lan','Lan'], b:['Hoa','Hoa'], o:['quả cam','oranges']}, {p:1, a:['Nam','Nam'], b:['Minh','Minh'], o:['viên bi','marbles']},
  {p:1, a:['An','An'], b:['Bình','Bình'], o:['bao lì xì','red envelopes']}, {p:1, a:['Mai','Mai'], b:['Tú','Tú'], o:['nhãn vở','stickers']},
  {p:1, a:['Vy','Vy'], b:['Khoa','Khoa'], o:['cái kẹo','candies']}, {p:1, a:['Hà','Hà'], b:['Long','Long'], o:['quyển truyện','story books']},
  {a:['Vườn trước','The front garden'], b:['Vườn sau','the back garden'], o:['cây ổi','guava trees']}, {a:['Rổ của mẹ','Mum\'s basket'], b:['Rổ của bà','Grandma\'s basket'], o:['quả trứng','eggs']},
  {a:['Quầy cô Mai','Ms Mai\'s stall'], b:['Quầy cô Thu','Ms Thu\'s stall'], o:['bó rau','bunches of greens']}, {a:['Tổ Một','Team One'], b:['Tổ Hai','Team Two'], o:['lá cờ','flags']},
  {a:['Hộp đỏ','The red box'], b:['Hộp xanh','the blue box'], o:['bút chì','pencils']}
];
const WB_GROUP = [
  {h:['túi','bags','bag'], o:['quả cam','oranges']}, {h:['hộp','boxes','box'], o:['bút chì','pencils']}, {h:['đĩa','plates','plate'], o:['cái bánh','cakes']}, {h:['bó','bunches','bunch'], o:['bông hoa','flowers']},
  {h:['hàng','rows','row'], o:['cây ngô','corn plants']}, {h:['bàn','tables','table'], o:['bạn học sinh','pupils']}, {h:['giỏ','baskets','basket'], o:['quả trứng','eggs']}, {h:['chùm','bunches','bunch'], o:['quả bóng bay','balloons']}
];
const WB_R = {1:[5,12,1,4], 2:[15,60,3,12], 3:[60,400,15,50], 4:[120,800,20,90], 5:[200,900,30,95]};   // [a từ, a tới, phần thêm từ, tới]
const wbCap = s => s[0].toUpperCase()+s.slice(1), wbLow = s => LANG==='vi' && /^(Vườn|Rổ|Quầy|Hộp|Tổ)/.test(s) ? s[0].toLowerCase()+s.slice(1) : s;
/* a: đáp án; errs: [[giá trị sai, loại lỗi]…]. Bù cho đủ 4 lựa chọn, giữ các đáp án sai có tên lỗi */
function wbQ(vi, en, a, kind, bar, errs, more={}){
  const E={}, L=[a]; errs.forEach(([v,k])=>{ if(Number.isInteger(v) && v>0 && !L.includes(v) && L.length<4){ L.push(v); E[String(v)]=k; } });
  const sp=a>=100 ? 10 : a>20 ? 5 : 1; for(const d of shuffle([1,-1,2,-2,3])) if(L.length<4){ const v=a+d*sp; if(v>0 && !L.includes(v)) L.push(v); } for(let v=a+1;L.length<4;v++) if(!L.includes(v)) L.push(v);
  const q=T2(vi, en.replace(/([a-z,] )The /g,'$1the ')); return Object.assign({topic:T2('Bài toán có lời văn theo sơ đồ','Word problems with a bar'), q, a:String(a), opts:L.map(String), noBalance:true, say:q, kind, errs:E, bar}, more);
}
/* cấu trúc bài: g = các lớp dùng, c = 'two' | 'people' | 'group' */
const WB = [
  {id:'join', g:[1], c:'people', f(x,A,B,a,d){ return wbQ(`${A[0]} có ${a} ${x.o[0]}. ${B[0]} cho thêm ${d} ${x.o[0]}. ${A[0]} có tất cả mấy ${x.o[0]}?`, `${A[1]} has ${a} ${x.o[1]}. ${wbCap(B[1])} gives ${d} more. How many ${x.o[1]} does ${A[1]} have?`, a+d, 'join', {type:'part', parts:[{v:a},{v:d}], total:{v:a+d, unknown:true}}, [[a-d,'grabSub'],[a+d+1,'near']]); }},
  {id:'addWhat', g:[1,2], c:'two', f(x,A,B,a,d){ return wbQ(`${A[0]} có ${a} ${x.o[0]}. Thêm mấy ${x.o[0]} nữa thì ${wbLow(A[0])} có ${a+d} ${x.o[0]}?`, `${A[1]} has ${a} ${x.o[1]}. How many more to make ${a+d} ${x.o[1]}?`, d, 'join', {type:'part', parts:[{v:a},{v:d, unknown:true}], total:{v:a+d}}, [[a+a+d,'grab'],[a+d,'step']], {also:['take','cmp']}); }},
  {id:'takeStart', g:[1,2], c:'people', f(x,A,B,a,d){ return wbQ(`${A[0]} cho ${B[0]} ${d} ${x.o[0]} thì còn lại ${a} ${x.o[0]}. Lúc đầu ${A[0]} có mấy ${x.o[0]}?`, `${A[1]} gives ${B[1]} ${d} ${x.o[1]} and has ${a} left. How many did ${A[1]} have at first?`, a+d, 'take', {type:'part', parts:[{v:d},{v:a}], total:{v:a+d, unknown:true}}, [[a-d,'grabSub'],[a,'step']], {also:['join']}); }},
  {id:'diff', g:[1,2], c:'two', f(x,A,B,a,d){ return wbQ(`${A[0]} có ${a+d} ${x.o[0]}. ${B[0]} có ${a} ${x.o[0]}. ${A[0]} nhiều hơn ${wbLow(B[0])} mấy ${x.o[0]}?`, `${A[1]} has ${a+d} ${x.o[1]}. ${wbCap(B[1])} has ${a}. How many more does ${A[1]} have?`, d, 'cmp', {type:'compare', rows:[{v:a+d, name:T2(A[0],A[1])},{v:a, name:T2(B[0],wbCap(B[1]))}], diff:{v:d, unknown:true}}, [[a+a+d,'grab'],[a,'step']]); }},
  {id:'cmpRev', g:[1,2,3], c:'two', f(x,A,B,a,d){ return wbQ(`${A[0]} có ${a} ${x.o[0]}. ${A[0]} nhiều hơn ${wbLow(B[0])} ${d} ${x.o[0]}. ${B[0]} có mấy ${x.o[0]}?`, `${A[1]} has ${a} ${x.o[1]}, which is ${d} more than ${B[1]}. How many does ${B[1]} have?`, a-d, 'cmp', {type:'compare', rows:[{v:a, name:T2(A[0],A[1])},{v:a-d, name:T2(B[0],wbCap(B[1])), unknown:true}], diff:{v:d}}, [[a+d,'rev'],[a,'step']]); }},
  {id:'cmpRev2', g:[2,3], c:'two', f(x,A,B,a,d){ return wbQ(`${A[0]} có ${a} ${x.o[0]}. ${A[0]} ít hơn ${wbLow(B[0])} ${d} ${x.o[0]}. ${B[0]} có mấy ${x.o[0]}?`, `${A[1]} has ${a} ${x.o[1]}, which is ${d} fewer than ${B[1]}. How many does ${B[1]} have?`, a+d, 'cmp', {type:'compare', rows:[{v:a, name:T2(A[0],A[1])},{v:a+d, name:T2(B[0],wbCap(B[1])), unknown:true}], diff:{v:d}}, [[a-d,'rev'],[a,'step']]); }},
  {id:'extra', g:[2,3], c:'people', f(x,A,B,a,d,L){ const y=randInt(6,9); if(y===d || y===a) return null; return Object.assign(wbQ(`${A[0]} ${y} tuổi, có ${a} ${x.o[0]}. ${B[0]} cho ${A[0]} thêm ${d} ${x.o[0]}. ${A[0]} có tất cả mấy ${x.o[0]}?`, `${A[1]} is ${y} years old and has ${a} ${x.o[1]}. ${B[1]} gives ${A[1]} ${d} more. How many ${x.o[1]} does ${A[1]} have?`, a+d, 'join', {type:'part', parts:[{v:a},{v:d}], total:{v:a+d, unknown:true}}, [[a+d+y,'extra'],[a+y,'extra'],[a-d,'grabSub']]), {spare:y}); }},
  {id:'eq', g:[2,3], c:'group', f(x,n,e){ return wbQ(`Có ${n} ${x.h[0]}, mỗi ${x.h[0]} có ${e} ${x.o[0]}. Hỏi có tất cả mấy ${x.o[0]}?`, `There are ${n} ${x.h[1]} with ${e} ${x.o[1]} in each. How many ${x.o[1]} in all?`, n*e, 'eq', {type:'groups', n, each:{v:e}, total:{v:n*e, unknown:true}}, [[n+e,'grab'],[n*e-e,'near'],[n*e+e,'near']]); }},
  {id:'share', g:[2,3], c:'group', f(x,n,e){ return wbQ(`Có ${n*e} ${x.o[0]} xếp đều vào ${n} ${x.h[0]}. Mỗi ${x.h[0]} có mấy ${x.o[0]}?`, `${n*e} ${x.o[1]} are shared equally among ${n} ${x.h[1]}. How many in each ${x.h[2]}?`, e, 'eq', {type:'groups', n, each:{v:e, unknown:true}, total:{v:n*e}}, [[n*e-n,'grabSub'],[n*e+n,'grab'],[e+1,'near']]); }},
  {id:'mulAdd', g:[3,4], c:'group', f(x,n,e){ const b=randInt(2,9); return wbQ(`Có ${n} ${x.h[0]}, mỗi ${x.h[0]} có ${e} ${x.o[0]}, và ${b} ${x.o[0]} ở ngoài. Hỏi có tất cả mấy ${x.o[0]}?`, `There are ${n} ${x.h[1]} with ${e} ${x.o[1]} in each, and ${b} more outside. How many ${x.o[1]} in all?`, n*e+b, 'eq', {type:'part', parts:[{v:n*e, hide:true},{v:b}], total:{v:n*e+b, unknown:true}}, [[n*e,'step'],[n+e+b,'grab']], {also:['join']}); }},
  {id:'cmpTotal', g:[3,4], c:'two', f(x,A,B,a,d){ return wbQ(`${A[0]} có ${a} ${x.o[0]}. ${B[0]} nhiều hơn ${wbLow(A[0])} ${d} ${x.o[0]}. Cả hai có mấy ${x.o[0]}?`, `${A[1]} has ${a} ${x.o[1]}. ${wbCap(B[1])} has ${d} more than that. How many altogether?`, 2*a+d, 'cmp', {type:'compare', rows:[{v:a, name:T2(A[0],A[1])},{v:a+d, name:T2(B[0],wbCap(B[1])), hide:true}], diff:{v:d}, total:{v:2*a+d, unknown:true}}, [[a+d,'step'],[2*a-d,'near']], {also:['join']}); }},
  {id:'rest2', g:[3,4], c:'two', f(x,A,B,a,d){ const e=d+randInt(2,9), r=a-d-e; if(r<=0) return null; return wbQ(`${A[0]} có ${a} ${x.o[0]}. Buổi sáng bớt đi ${d} ${x.o[0]}, buổi chiều bớt đi ${e} ${x.o[0]}. ${A[0]} còn lại mấy ${x.o[0]}?`, `${A[1]} has ${a} ${x.o[1]}. ${d} go in the morning and ${e} in the afternoon. How many are left?`, r, 'take', {type:'part', parts:[{v:d},{v:e},{v:r, unknown:true}], total:{v:a}}, [[a-d,'step'],[a+d+e,'grab'],[d+e,'step']]); }},
  {id:'times', g:[3], c:'two', f(x,A,B,a,d){ const k=randInt(2,5), n=randInt(6,40); return wbQ(`${A[0]} có ${n} ${x.o[0]}. ${B[0]} có số ${x.o[0]} gấp ${k} lần. ${B[0]} có mấy ${x.o[0]}?`, `${A[1]} has ${n} ${x.o[1]}. ${wbCap(B[1])} has ${k} times as many. How many does ${B[1]} have?`, n*k, 'times', {type:'groups', n:k, each:{v:n}, total:{v:n*k, unknown:true}}, [[n+k,'plus'],[n*(k+1),'near'],[n,'step']], {k, also:['eq']}); }},
  {id:'less', g:[3], c:'two', f(x,A,B,a,d){ const k=randInt(2,5), n=randInt(6,40); return wbQ(`${A[0]} có ${n*k} ${x.o[0]}. Số ${x.o[0]} của ${wbLow(A[0])} giảm đi ${k} lần thì bằng của ${wbLow(B[0])}. ${B[0]} có mấy ${x.o[0]}?`, `${A[1]} has ${n*k} ${x.o[1]}, ${k} times as many as ${B[1]}. How many does ${B[1]} have?`, n, 'times', {type:'groups', n:k, each:{v:n, unknown:true}, total:{v:n*k}}, [[n*k-k,'plus'],[n*k*k,'grab']], {k, also:['eq']}); }},
  {id:'unit', g:[4,5], c:'group', f(x,n,e){ if(n>=BMB_MAXG) return null; const m=randInt(n+1,BMB_MAXG); return wbQ(`${n} ${x.h[0]} như nhau có ${n*e} ${x.o[0]}. Hỏi ${m} ${x.h[0]} như thế có mấy ${x.o[0]}?`, `${n} equal ${x.h[1]} hold ${n*e} ${x.o[1]}. How many ${x.o[1]} do ${m} such ${x.h[1]} hold?`, m*e, 'eq', {type:'groups', n:m, each:{v:e, hide:true}, total:{v:m*e, unknown:true}}, [[e,'step'],[n*e+m-n,'plusUnit'],[n*e+m,'grab']]); }},
  {id:'sumDiff', g:[4,5], c:'two', f(x,A,B,a,d){ return wbQ(`${A[0]} và ${wbLow(B[0])} có tất cả ${2*a+d} ${x.o[0]}. ${A[0]} nhiều hơn ${wbLow(B[0])} ${d} ${x.o[0]}. ${B[0]} có mấy ${x.o[0]}?`, `${A[1]} and ${B[1]} have ${2*a+d} ${x.o[1]} in all. ${A[1]} has ${d} more. How many does ${B[1]} have?`, a, 'cmp', {type:'compare', rows:[{v:a+d, name:T2(A[0],A[1]), hide:true},{v:a, name:T2(B[0],wbCap(B[1])), unknown:true}], diff:{v:d}, total:{v:2*a+d}}, [[a+d,'small'],[2*a,'step'],[2*a+2*d,'grab']]); }},
  {id:'ratio', g:[5], c:'two', f(x,A,B,a,d){ const k=randInt(2,5), n=randInt(20,90); return wbQ(`${A[0]} và ${wbLow(B[0])} có tất cả ${n*(k+1)} ${x.o[0]}. Số ${x.o[0]} của ${wbLow(B[0])} gấp ${k} lần của ${wbLow(A[0])}. ${A[0]} có mấy ${x.o[0]}?`, `${A[1]} and ${B[1]} have ${n*(k+1)} ${x.o[1]} in all. ${wbCap(B[1])} has ${k} times as many as ${A[1]}. How many does ${A[1]} have?`, n, 'times', {type:'compare', rows:[{v:n, units:1, name:T2(A[0],A[1]), unknown:true},{v:n*k, units:k, name:T2(B[0],wbCap(B[1])), hide:true}], total:{v:n*(k+1)}}, [[n*k,'other'],[n*(k+1)-k,'plus'],[n*(k+1)/k,'parts']], {k}); }},
  {id:'ratioDiff', g:[5], c:'two', f(x,A,B,a,d){ const k=randInt(3,5), n=randInt(20,90); return wbQ(`Số ${x.o[0]} của ${wbLow(B[0])} gấp ${k} lần của ${wbLow(A[0])}. ${B[0]} nhiều hơn ${wbLow(A[0])} ${n*(k-1)} ${x.o[0]}. ${A[0]} có mấy ${x.o[0]}?`, `${wbCap(B[1])} has ${k} times as many ${x.o[1]} as ${A[1]}. That is ${n*(k-1)} more. How many does ${A[1]} have?`, n, 'times', {type:'compare', rows:[{v:n, units:1, name:T2(A[0],A[1]), unknown:true},{v:n*k, units:k, name:T2(B[0],wbCap(B[1])), hide:true}], diff:{v:n*(k-1)}}, [[n*k,'other'],[n*(k-1)-k,'plus'],[n*(k-1)/k,'parts']], {k}); }}
];
/* các mẫu của một lớp: [cấu trúc, bối cảnh] */
const wbList = lv => WB.filter(w=>w.g.includes(lv)).flatMap(w=>(w.c==='group' ? WB_GROUP : w.c==='people' ? WB_TWO.filter(x=>x.p) : WB_TWO).map(x=>[w,x]));
function wbMake(lv, w, x){
  for(let i=0;i<60;i++){ let q; if(w.c==='group'){ const n=randInt(lv===2 ? 2 : 3, lv===2 ? 5 : 8), e=lv===2 ? pick([2,5]) : lv===3 ? randInt(3,9) : randInt(6,24); q=n===e ? null : w.f(x, n, e); }
    else { const [lo,hi,d0,d1]=WB_R[lv], sw=Math.random()<.5, d=randInt(d0,d1), a=w.id==='cmpTotal' || w.id==='sumDiff' ? randInt(lo,Math.floor(hi*.6)) : randInt(Math.max(lo,d+1),hi); q=a===d ? null : w.f(x, sw ? {0:x.b[0],1:wbCap(x.b[1])} : x.a, sw ? {0:x.a[0],1:LANG==='en' && /^The /.test(x.a[1]) ? 't'+x.a[1].slice(1) : x.a[1]} : x.b, a, d, lv); }
    if(q && BarModel.check(q.bar)){ q.wb=w.id; return mathFmtQ(q); } }
  return null;
}
const wbGen = lv => { const pool={}; const f=()=>{ let q=null; while(!q){ const ws=WB.filter(w=>w.g.includes(lv)), w=pick(ws), L=wbList(lv).filter(p=>p[0]===w); q=wbMake(lv, w, pick(L)[1]); } return q; }; f.inner=f; return f; };
const WB_GEN = {}; [1,2,3,4,5].forEach(lv=>{ WB_GEN[lv]=wbGen(lv); MATH[lv].push(WB_GEN[lv], WB_GEN[lv]); });

/* 💡 gợi ý theo lỗi: [lời, chỗ tô trên sơ đồ]. Hiện ngay trong câu, bé chọn lại được */
const WB_ERR = {
  grab:   ['Mình xem đoạn có dấu ? nhé: đoạn này là một phần, hay là tổng?','Look at the ? part: is it one part, or the whole?','.bmd-u'],
  grabSub:['Mình xem đoạn có dấu ? nhé: đoạn này là một phần, hay là tổng?','Look at the ? part: is it one part, or the whole?','.bmd-u'],
  rev:    ['Ai nhiều hơn? Mình nhìn thanh dài hơn nhé.','Who has more? Look at the longer bar.','long'],
  step:   ['Mình mới tìm được một đoạn. Câu hỏi hỏi đoạn nào?','That is only one part so far. Which part does the question ask for?','.bmd-u'],
  small:  ['Mình bớt phần dư trước, còn hai thanh bằng nhau rồi chia đôi.','Take off the extra part first, then split into two equal bars.','cut'],
  extra:  ['Đề có một số không cần dùng. Câu hỏi hỏi về cái gì?','One number is not needed. What is the question about?','.bmd-u'],
  other:  ['Đó là thanh dài. Câu hỏi hỏi thanh ngắn.','That is the long bar. The question asks for the short one.','.bmd-u'],
  parts:  ['Mình đếm lại số phần bằng nhau ở cả hai thanh nhé.','Count the equal parts in both bars again.','.bmd-seg'],
  plusUnit:['Thêm một nhóm là thêm cả nhóm, không phải thêm 1. Mình tìm một nhóm có mấy trước nhé.','One more group adds a whole group, not 1. Find how many in one group first.','.bmd-seg'],
  plus:   ['','','.bmd-seg'],
  near:   ['Gần đúng rồi! Mình tính lại theo sơ đồ nhé.','Very close! Work it out again with the bar.','.bmd-u']
};
function wbHint(q){
  const k=(q.errs && q.errs[String(q.__pick)]) || 'near', e=WB_ERR[k], root=document.querySelector('#stage .bmd');
  if(root){ root.classList.remove('bmd-cut'); root.querySelectorAll('.bmd-glow').forEach(x=>x.classList.remove('bmd-glow'));
    const bars=[...root.querySelectorAll('.bmd-row .bmd-bar')], L=e[2]==='long' ? bars.slice().sort((a,b)=>parseFloat(b.style.width)-parseFloat(a.style.width)).slice(0,1) : [...root.querySelectorAll(e[2]==='cut' ? '.bmd-brace.gap' : e[2])];
    L.forEach(x=>x.classList.add('bmd-glow')); if(e[2]==='cut') root.classList.add('bmd-cut'); const ar=root.closest('.area'), h=ar.querySelectorAll('.bmd-hint'); if(h.length) h[h.length-1].hidden=true;   // lời gợi ý thay chỗ dòng nhắc
    BMD.see(ar, root); setTimeout(()=>{ if(root.isConnected) BMD.see(ar, ar.querySelector('.choices')); }, 60); }
  BMD.offer(q);
  if(k==='plus') return tr(`Gấp hay giảm ${q.k} lần là có ${q.k} đoạn bằng nhau, không phải thêm hay bớt ${q.k}.`, `${q.k} times means ${q.k} equal parts, not adding or taking ${q.k}.`);
  return tr(e[0], e[1]);
}
