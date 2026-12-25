'use strict';
/* =========================================================
   ⌨️ LUYỆN GÕ PHÍM (bản 348, TH4) – bàn phím to trên màn hình, mỗi ngón một màu, F và J có gờ.
   - Nhận cả bàn phím rời (keydown, đọc theo vị trí phím e.code nên không vướng bộ gõ). Không dùng ô nhập, bàn phím của máy không bật lên.
   - 8 chặng: hàng giữa, trên, dưới, số, từ, câu, Telex, đoạn văn. Mỗi chặng 5 dòng, xong thì tự sang chặng sau. Bé mở chặng nào cũng được.
   - Gõ khác thì chữ không vào, phím đúng sáng lên. Không đồng hồ, không đếm tốc độ, không âm báo sai.
   - Lưu riêng từng bé: typingStage = {s: chặng, i: dòng, L: 5 dòng đang tập}. Lời và bài gõ: CHỜ DUYỆT
   ========================================================= */
const TY_ROWS = ['1234567890', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm,.'];
/* 0–3: út, áp út, giữa, trỏ tay trái; 4: ngón cái; 5–8: trỏ, giữa, áp út, út tay phải */
const TY_FING = {}; [['1qaz',0],['2wsx',1],['3edc',2],['45rtfgvb',3],[' ',4],['67yuhjnm',5],['8ik,',6],['9ol.',7],['0p',8]].forEach(([a,f])=>[...a].forEach(c=>{ TY_FING[c]=f; }));
const TY_COL = ['#ffc9d6','#ffdcb0','#f6eda0','#c8ebc0','#e4e0ee','#b9e6ea','#c3d8fb','#ddcdfa','#f5c8ee'];
const TY_NAME = [['ngón út tay trái','left little finger'],['ngón áp út tay trái','left ring finger'],['ngón giữa tay trái','left middle finger'],['ngón trỏ tay trái','left index finger'],['ngón cái','thumb'],['ngón trỏ tay phải','right index finger'],['ngón giữa tay phải','right middle finger'],['ngón áp út tay phải','right ring finger'],['ngón út tay phải','right little finger']];
const TY_STAGE = [
  {ic:'🏠', vi:'Hàng giữa', en:'Home row', set:['fj','dk','sl','agh','asdfghjkl']},
  {ic:'⬆️', vi:'Hàng trên', en:'Top row', set:['ru','ei','wo','qpty','qwertyuiop']},
  {ic:'⬇️', vi:'Hàng dưới', en:'Bottom row', set:['vm','cn','xb','z,.','zxcvbnm']},
  {ic:'🔢', vi:'Hàng số', en:'Numbers', set:['12','90','345','678','1234567890']},
  {ic:'🐣', vi:'Từ ngắn', en:'Short words', w:1}, {ic:'💬', vi:'Câu', en:'Sentences', w:1},
  {ic:'🇻🇳', vi:'Gõ dấu Telex', en:'Vietnamese Telex', w:1, tx:1}, {ic:'📖', vi:'Đoạn văn', en:'A short text', w:1, tx:1}
];
const TY_W = 'ba bi bo ca co da ho la me xe ve tre hoa cam cau nho chim tay nam sen rau cua vui con em anh cha cha trong xanh khoai ngoan quay thang nghe kem tim trang'.split(' ').filter((w,i,a)=>a.indexOf(w)===i);
const TY_WE = 'cat dog sun red big hat fish milk tree book ball star moon bird jump blue green apple happy water'.split(' ');
const TY_S = ['em xem hoa sen.','cha cho em cam.','lan ra ao xem cua.','ba mua xe cho con.','chim bay qua ao.','em ngoan, cha khen em.','hai anh em chia nhau cam.','nam mang khoai cho ba.','mai em ra xem chim.','em lau xe cho ba.'];
const TY_SE = ['i see a red ball.','the cat is on the mat.','we like to read.','the sun is hot.','my dog can run.','she has a blue hat.','birds fly up high.','i drink warm milk.'];
/* Telex: dễ tới khó – dấu thanh, chữ có mũ, đ, chữ có móc, rồi ghép cả hai */
const TY_T = [['bé','cá','bà','cò','mẹ','quả','ngã','vẽ'],['cô','tên','sân','bê','bốn','nấm','bếp','cốc'],['đi','đỏ','đá','đêm','đèn','đũa'],['mưa','thơ','trăng','cơm','lửa','sữa','sư'],['tiếng','trường','vườn','bạn','chuối','đường','sách','nước','người','biển']];
const TY_P = [
  ['sáng nay, trời mưa nhỏ, gió thổi mát.','bé mặc áo mưa, đi ủng rồi tới trường.','trên đường, bé thấy một chú ốc sên bò chậm.','bé nhẹ tay nhặt chú lên, đặt vào bụi cây.','đến lớp, bé kể cho cô và các bạn cùng nghe.'],
  ['nhà bà em có một khu vườn nhỏ sau bếp.','buổi sáng, bà tưới rau, em ngồi nhổ cỏ.','đàn gà con chạy theo mẹ tìm sâu.','khi nắng lên cao, hai bà cháu vào nhà.','em rót cốc nước mát mời bà, bà cười thật tươi.'],
  ['tối thứ bảy, cả nhà em cùng nhau nấu cơm.','bố rửa rau, mẹ kho cá, em dọn bát.','mùi cơm chín thơm khắp gian bếp nhỏ.','ăn xong, cả nhà ngồi bên nhau kể chuyện vui.','em thích nhất là những buổi tối như thế.']
];
/* ---- Telex ---- */
const TY_MARK = {'\u0301':'s','\u0300':'f','\u0309':'r','\u0303':'x','\u0323':'j'}, TY_ADD = {s:'\u0301', f:'\u0300', r:'\u0309', x:'\u0303', j:'\u0323'};
const TY_PLAIN = {'ă':'a','â':'a','ê':'e','ô':'o','ơ':'o','ư':'u','đ':'d'}, tyPlain = c => TY_PLAIN[c]||c, tyVow = c => 'aeiouy'.includes(tyPlain(c));
/* tách chữ đã có dấu: "tiếng" → {s:'tiêng', t:'s'} */
function tySplit(w){ let t=''; const s=w.normalize('NFD').replace(/[\u0300\u0301\u0303\u0309\u0323]/g, m=>{ t=TY_MARK[m]; return ''; }).normalize('NFC'); return {s, t}; }
/* chuỗi phím → chữ: "tieengs" → {s:'tiêng', t:'s'} */
function tyTelex(raw){ let s='', t=''; for(const k of raw){ const has=[...s].some(tyVow), put=(i,c,n=1)=>{ s=s.slice(0,i)+c+s.slice(i+n); };
    if(TY_ADD[k] && has){ if(t===k){ t=''; s+=k; } else t=k; continue; } if(k==='z' && t){ t=''; continue; }
    if(k==='d' && s.includes('d')){ put(s.indexOf('d'),'đ'); continue; }
    if('aeo'.includes(k) && s.includes(k)){ put(s.lastIndexOf(k), {a:'â',e:'ê',o:'ô'}[k]); continue; }
    if(k==='w'){ let i=s.search(/[uư]o/); if(i>=0 && s[i-1]!=='q'){ put(i,'ươ',2); continue; } i=s.indexOf('ua'); if(i>=0 && s[i-1]!=='q'){ put(i,'ư'); continue; } i=Math.max(s.lastIndexOf('a'), s.lastIndexOf('o')); if(i<0) i=s.lastIndexOf('u'); if(i>=0){ put(i, {a:'ă',o:'ơ',u:'ư'}[s[i]]); continue; } s+='ư'; continue; }
    s+=k; } return {s, t}; }
/* đặt dấu thanh đúng chỗ: chữ có mũ hay móc trước, rồi tới âm chính */
function tyShow({s, t}){ if(!t) return s; const st=/^(gi|qu)[aeiouyăâêôơư]/.test(s) ? 2 : 0; let a=-1, b=-1; for(let i=st;i<s.length;i++) if(tyVow(s[i])){ if(a<0) a=i; b=i; } if(a<0) return s; let p=-1; for(let i=a;i<=b;i++) if('ăâêôơư'.includes(s[i])) p=i; if(p<0){ const n=b-a+1; p=n===1 ? a : n===3 ? a+1 : b<s.length-1 || /^(oa|oe|uy)$/.test(s.slice(a,b+1)) ? b : a; } return (s.slice(0,p+1)+TY_ADD[t]+s.slice(p+1)).normalize('NFC'); }
const tyDone = (L, T) => L.s===T.s && L.t===T.t;
/* đang gõ dở mà vẫn đúng hướng: chữ đủ hoặc còn thiếu mũ, móc, dấu */
const tyOk = (L, T) => L.s.length<=T.s.length && [...L.s].every((c,i)=>c===T.s[i] || c===tyPlain(T.s[i])) && (!L.t || L.t===T.t);
/* phím nên gõ tiếp */
function tyNext(L, T){ for(let i=0;i<T.s.length;i++){ if(i>=L.s.length) return tyPlain(T.s[i]); if(L.s[i]===T.s[i]) continue; if(T.s[i]==='ư' && T.s[i+1]==='ơ' && L.s.length<=i+1) continue; return {'â':'a','ê':'e','ô':'o','đ':'d'}[T.s[i]] || 'w'; } return T.t; }
function tyKeys(w){ const T=tySplit(w); let r=''; for(let i=0;i<20;i++){ const L=tyTelex(r); if(tyDone(L,T)) break; r+=tyNext(L,T); } return r; }

function tyLines(n){ const S=TY_STAGE[n], en=LANG==='en', lv=levelNum(), few=(a,k)=>shuffle(a.slice()).slice(0,k), learn=a=>{ if(lv>1 || typeof viLesson!=='function') return a; const c=viBaiCur(), b=a.filter(w=>viLesson(w)<=c); return b.length>=6 ? b : a; };
  if(S.set) return S.set.map((q,i)=>{ const o=[]; for(let g=0;g<4;g++){ let w=''; for(let j=0;j<(lv<=1 ? 2 : 4);j++) w+=i<2 && j<2 && g<2 ? q[(g+j)%q.length] : pick([...q]); o.push(w); } return o.join(' '); });
  if(n===4){ const a=few(en ? TY_WE : learn(TY_W), 20), k=lv<=1 ? 2 : 4; return [0,1,2,3,4].map(i=>a.slice(i*k,i*k+k).join(' ') || a[0]); }
  if(n===5) return few(en ? TY_SE : TY_S, 5);
  if(n===6) return TY_T.map(a=>few(a, lv<=1 ? 2 : 3).join(' '));
  return pick(TY_P).slice(); }

GAMES.typing = {ic:'⌨️', vi:'Luyện gõ phím', en:'Typing', bg:'#8aa6c9', mascot:false, start(stage){
  let dead=false, U=[], u=0, raw='', miss=0, slips=0, idle=0, menu=null, lock=false, tok=0;
  const D=Object.assign({s:0, i:0, L:null}, store.get('typingStage', null)), save=()=>store.set('typingStage', D), F=()=>window.__tyFast||1;
  if(!TY_STAGE[D.s]) D.s=0; if(!Array.isArray(D.L) || !D.L.length || !D.L.every(x=>typeof x==='string' && x)) D.L=null; if(!(D.i>=0 && D.L && D.i<D.L.length)) D.i=0;
  const root=el('div','ty'), top=el('div','ty-top'), mb=el('button','ty-ib','☰'), line=el('div','ty-line'), sp=el('button','ty-ib','🔊'), paper=el('div','ty-paper'), txt=el('div','ty-txt'), low=el('div','ty-low'), dots=el('div','ty-dots'), hands=el('div','ty-hands'), kb=el('div','ty-kb');
  mb.setAttribute('aria-label', tr('Chọn chặng','Choose a stage')); sp.setAttribute('aria-label', tr('Nghe lại','Listen again')); top.append(mb, line, sp); paper.append(txt, low, dots); root.append(top, paper, hands, kb); stage.appendChild(root);
  const talk=(s, quiet)=>{ line.textContent=s; if(!quiet && F()===1) say(s); }, keyEl={}, S=()=>TY_STAGE[D.s];
  hands.setAttribute('aria-hidden','true'); [[0,1,2,3,4],[4,5,6,7,8]].forEach((H,i)=>{ const h=el('div','ty-hand '+(i ? 'r' : 'l')); H.forEach(f=>{ const b=el('i','f'+(f===4 ? 't' : i ? 8-f : f)); b.dataset.f=f; b.style.background=TY_COL[f]; h.appendChild(b); }); hands.appendChild(h); });
  TY_ROWS.concat(' ').forEach((R,i)=>{ const r=el('div','ty-row r'+i); [...R].forEach(c=>{ const b=el('button','ty-k'+(c===' ' ? ' sp' : '')+(c==='f'||c==='j' ? ' bump' : '')); b.textContent=c===' ' ? tr('dấu cách','space') : c; b.style.setProperty('--c', TY_COL[TY_FING[c]]); b.setAttribute('aria-label', c===' ' ? tr('dấu cách','space') : c===',' ? tr('dấu phẩy','comma') : c==='.' ? tr('dấu chấm','full stop') : c); keyEl[c]=b;
      b.addEventListener('pointerdown', e=>{ if(e.button>0) return; b.__t=Date.now(); press(c); }); b.addEventListener('click', ()=>{ if(b.__t && Date.now()-b.__t<900) return; press(c); }); r.appendChild(b); }); kb.appendChild(r); });
  const want=()=>{ const q=U[u]; return !q ? '' : q.T ? tyNext(tyTelex(raw), q.T) : q.c; };
  function open(){ tok++; lock=false; if(!D.L){ D.L=tyLines(D.s); D.i=0; } save(); u=0; raw=''; miss=0; slips=0; root.classList.toggle('num', D.s===3); root.classList.toggle('long', D.s===7);
    const t=D.L[D.i]; U=[]; if(S().tx) t.split(/([ ,.])/).filter(Boolean).forEach(w=>{ if(/^[ ,.]$/.test(w)) U.push({c:w}); else U.push({c:w, T:tySplit(w)}); }); else [...t].forEach(c=>U.push({c}));
    txt.innerHTML=''; let wd=null; U.forEach(q=>{ const s=el('span','ty-c'+(q.c===' ' ? ' gap' : '')); s.textContent=q.c===' ' ? '\u00a0' : q.c; q.n=s; if(q.c===' '){ txt.appendChild(s); txt.appendChild(document.createElement('wbr')); wd=null; } else { if(!wd){ wd=el('span','ty-w'); txt.appendChild(wd); } wd.appendChild(s); } });
    txt.setAttribute('aria-label', t); dots.innerHTML=''; D.L.forEach((_,i)=>dots.appendChild(el('i', i<D.i ? 'ok' : i===D.i ? 'now' : ''))); mark();
    talk(D.i ? tr('Dòng tiếp theo nhé!','Next line!') : D.s===6 ? tr('Gõ dấu bằng chữ: s là sắc, f là huyền, r là hỏi, x là ngã, j là nặng.','Use letters for the marks: s, f, r, x and j.') : D.s===0 ? tr('Hai ngón trỏ đặt ở phím F và J, chỗ có gờ nhé!','Rest your index fingers on F and J, where the bumps are!') : S().tx||S().w ? tr('Con gõ theo chữ trên giấy nhé!','Type what is on the paper!') : tr(`${S().vi}: con gõ theo chữ trên giấy nhé!`, `${S().en}: type what is on the paper!`), D.i>0); }
  /* tô chữ đang gõ, ngón tay, và phím gợi ý (soft: chặng học phím hoặc bé nhỏ; hot: gõ khác hoặc dừng lâu) */
  function mark(hot){ clearTimeout(idle); U.forEach((q,i)=>{ q.n.classList.toggle('ok', i<u); q.n.classList.toggle('now', i===u); }); Object.values(keyEl).forEach(b=>b.classList.remove('soft','hot')); hands.querySelectorAll('.up').forEach(n=>n.classList.remove('up')); const w=want(), q=U[u]; low.innerHTML='';
    if(q && q.T){ const a=el('b','ty-live'); a.textContent=tyShow(tyTelex(raw)) || '…'; low.appendChild(a); if(D.s===6 || miss){ const s=el('span','ty-seq'), K=tyKeys(q.c), typed=raw.length; [...K].forEach((c,i)=>{ const e=el('i', i<typed && K.startsWith(raw) ? 'ok' : ''); e.textContent=c; s.appendChild(e); }); low.appendChild(s); } }
    if(!w || !keyEl[w]) return; const f=TY_FING[w]; if(hot) keyEl[w].classList.add('hot'); else if(D.s<4 || levelNum()<=2) keyEl[w].classList.add('soft'); const fs=hands.querySelectorAll('[data-f="'+f+'"]'); if(fs[0]) (f===4 ? fs[1]||fs[0] : fs[0]).classList.add('up'); const n=q.n, P=paper; if(P.scrollHeight>P.clientHeight+2) P.scrollTop=Math.max(0, n.offsetTop-P.clientHeight/2); idle=setTimeout(()=>{ if(!dead && !lock && !hot) mark(true); }, 5000*F()); }
  function press(c){ if(dead || lock || menu) return; const q=U[u]; if(!q) return; const b=keyEl[c]; let good; if(q.T){ const L=tyTelex(raw+c); good=!/^[ ,.\d]$/.test(c) && tyOk(L, q.T) && !(L.s===tyTelex(raw).s && L.t===tyTelex(raw).t); if(good){ raw+=c; if(tyDone(L, q.T)){ raw=''; u++; miss=0; if(F()===1) sfx.pop(); } } } else { good=c===q.c; if(good){ u++; miss=0; } }
    if(b){ b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); } if(!good){ miss++; slips++; mark(true); if(miss===2){ const w=want(); line.textContent=tr(`Phím đang sáng: gõ bằng ${TY_NAME[TY_FING[w]][0]} nhé!`, `The lit key: use your ${TY_NAME[TY_FING[w]][1]}!`); } return; }
    if(F()===1 && !q.T) sfx.tap(); mark(); if(u>=U.length) end(); }
  async function end(){ lock=true; const t=++tok, k=D.s, text=D.L[D.i], words=!!S().w; addStar(); track(slips<=3, 'typing:'+k, tr('Gõ phím: ','Typing: ')+tr(S().vi,S().en), '⌨️'); burstAt(paper, 8); const last=D.i>=D.L.length-1; if(last){ sfx.win(); if(typeof markToday==='function') markToday('play'); if(D.s<TY_STAGE.length-1) D.s++; D.L=null; D.i=0; } else { sfx.good(); D.i++; } save();
    line.textContent=last ? tr('Con gõ xong cả chặng rồi! Mình sang chặng sau nhé.','Stage done! On to the next one.') : tr('Con gõ đúng cả dòng rồi!','You typed the whole line!'); const pause=new Promise(r=>setTimeout(r, (last ? 2500 : 1100)*F())); if(words && F()===1) await Promise.race([Promise.all([say(text), pause]), new Promise(r=>setTimeout(r, 9000))]); else await pause; if(!dead && t===tok) open(); }
  const go=n=>{ tok++; stopSpeech(); D.s=n; D.i=0; D.L=null; open(); };
  function shut(){ if(menu){ menu.remove(); menu=null; } }
  mb.onclick=()=>{ sfx.tap(); if(menu) return shut(); menu=el('div','ty-menu'); TY_STAGE.forEach((s,i)=>{ const b=el('button','ty-mi'+(i===D.s ? ' sel' : ''), `<span>${s.ic}</span>${tr(s.vi,s.en)}`); b.onclick=()=>{ sfx.tap(); shut(); go(i); }; menu.appendChild(b); }); root.appendChild(menu); };
  sp.onclick=()=>{ sfx.tap(); say(S().w && !lock ? D.L[D.i] : line.textContent); };
  const onKey=e=>{ if(dead || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return; if(e.target && e.target.closest && e.target.closest('input,textarea,select')) return; const m=/^(?:Key([A-Z])|Digit(\d)|Numpad(\d))$/.exec(e.code||''), c=m ? (m[1]||m[2]||m[3]).toLowerCase() : e.code==='Space' ? ' ' : e.code==='Comma' ? ',' : e.code==='Period' ? '.' : ''; if(!c) return; e.preventDefault(); if(document.activeElement && document.activeElement!==document.body && root.contains(document.activeElement)) document.activeElement.blur(); press(c); };
  window.addEventListener('keydown', onKey); stage.__ty={D, press, want, go, U:()=>U, u:()=>u, live:()=>tyShow(tyTelex(raw)), lock:()=>lock, open}; open();
  return ()=>{ dead=true; tok++; clearTimeout(idle); shut(); window.removeEventListener('keydown', onKey); stopSpeech(); stage.__ty=null; };
}};
