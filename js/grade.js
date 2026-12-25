'use strict';
/* =========================================================
   BỘ MÁY "HỌC THEO LỚP" dùng chung cho Toán, Tiếng Việt, Tiếng Anh, Khoa học
   Mỗi môn: BANK[grade] = mảng hàm sinh câu hỏi → {topic, q, a, opts, ex?, say?, sayLang?}
   ========================================================= */
/* "tiếng Việt|English" → chọn theo ngôn ngữ đang dùng */
const T = x => typeof x==='string' && x.includes('|') ? x.split('|')[LANG==='en'?1:0] : x;
/* LINT: chọn 3 phương án nhiễu để hiện. Khi mọi phương án là số (cùng đơn vị), đáp án là số nhỏ nhất / thứ 2 / thứ 3 / lớn nhất
   với xác suất ngang nhau – bên nào thiếu thì lấy đối xứng qua đáp án (a − k thay cho a + k), để không còn mẹo "chọn số ở giữa". */
function pickOpts4(q){
  const a=String(q.a), wr=shuffle([...new Set(q.opts.map(String))].filter(x=>x!==a)), sp=x=>String(x).replace(/(\d)[ \u00a0\u202f](?=\d{3}(?!\d))/g,'$1');   // "16 000" → 16000
  const dflt=()=>shuffle([q.a, ...wr.slice(0,3)]);
  if(q.alts || wr.length<3 || q.noBalance) return dflt();
  const RE=/^(−|-)?(\d+)(?:([.,])(\d+))?((?: [^\d−-][^]*)?)$/, pa=sp(a).match(RE), gm=[a, ...wr].map(x=>x.match(/\d([ \u00a0\u202f])\d{3}(?!\d)/)).find(Boolean), grp=!!gm, gch=gm ? gm[1] : ' ', grp4=[a, ...wr].some(x=>/^−?\d[ \u00a0\u202f]\d{3}(?!\d|[ \u00a0\u202f]\d)/.test(x)); if(!pa) return dflt();
  const unit=pa[5]||'', sep=pa[3]||(LANG==='vi'?',':'.'), num=s=>{ const m=sp(s).match(RE); if(!m || (m[5]||'')!==unit || (m[3] && (m[3]!==sep || m[4].length===3))) return null; /* "1.000" có thể là hàng nghìn – không đoán */ return (m[1]?-1:1)*Number(m[2]+(m[4]?'.'+m[4]:'')); };
  const va=num(a), vs=wr.map(num); if(va==null || vs.some(v=>v==null) || (pa[2].length>1 && pa[2][0]==='0' && !pa[3])) return dflt();
  if(va!==0 && vs.every(v=>v!==0 && Number.isInteger(Math.log10(Math.abs(v/va))*1e6/1e6) && Math.abs(Math.log10(Math.abs(v/va))-Math.round(Math.log10(Math.abs(v/va))))<1e-9)) return dflt();   // nhiễu kiểu ×10, :10 (đổi đơn vị) – giữ nguyên
  const dp=Math.max(pa[4] ? pa[4].length : 0, ...wr.map(w=>{ const m=sp(w).match(RE); return m[4] ? m[4].length : 0; })), neg=va<0 || vs.some(v=>v<0);
  const fmt=v=>{ let t=Math.abs(v).toFixed(dp); if(grp && Math.abs(v)>=(grp4 ? 1000 : 10000)) t=t.replace(/\B(?=(\d{3})+(?!\d))/g,gch); if(dp) t=t.replace('.', sep); return (v<0?'−':'')+t+unit; };
  const lo=wr.filter((w,i)=>vs[i]<va), hi=wr.filter((w,i)=>vs[i]>va), used=new Set([a, ...wr]);
  const mirror=(list, n)=>{ const out=[]; for(const w of list){ if(out.length>=n) break; const v=Math.round((2*va-num(w))*1e6)/1e6, s=fmt(v); if((!neg && v<0) || used.has(s) || v===va) continue; used.add(s); out.push(s); } return out; };
  const r=randInt(0,3), L=lo.slice(0,r), H=hi.slice(0,3-r);
  if(L.length<r) L.push(...mirror(hi.slice(3-r), r-L.length), ...mirror(hi, r-L.length));
  if(H.length<3-r) H.push(...mirror(lo.slice(r), 3-r-H.length), ...mirror(lo, 3-r-H.length));
  const step=dp ? Math.pow(10,-dp) : (Math.abs(va)>=1000 && vs.every(v=>v%100===0) ? 100 : Math.abs(va)>=100 && vs.every(v=>v%10===0) ? 10 : 1);
  const fresh=(dir, n)=>{ const out=[]; for(let k=1; k<=12 && out.length<n; k++){ const v=Math.round((va+dir*k*step)*1e6)/1e6, t=fmt(v); if((!neg && v<0) || used.has(t)) continue; used.add(t); out.push(t); } return out; };
  if(L.length<r) L.push(...fresh(-1, r-L.length));
  if(H.length<3-r) H.push(...fresh(1, 3-r-H.length));
  const pick3=[...new Set([...L.slice(0,r), ...H.slice(0,3-r)])];
  return pick3.length===3 ? shuffle([q.a, ...pick3]) : dflt();
}
const plain = h => String(h).replace(/<br\s*\/?>/g,'. ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();

/* câu hỏi soạn sẵn: [câu hỏi, đáp án đúng, [3 đáp án sai], giải thích?] */
const bank = (topic, items) => () => { const it=pick(items);
  return {topic:T(topic), q:T(it[0]), a:T(it[1]), opts:[it[1],...it[2]].map(T), ex:it[3]?T(it[3]):null}; };
/* chọn cái đúng giữa các cái sai: "Con nào sống dưới nước?" */
const oneOf = (topic, q, rights, wrongs) => () => { const a=T(pick(rights));
  return {topic:T(topic), q:T(q), a, opts:[a, ...shuffle(wrongs.map(T)).slice(0,3)]}; };
/* xếp loại: groups = [[tên nhóm, [mục...]], ...]; q(mục) → câu hỏi */
const classify = (topic, q, groups) => () => { const g=pick(groups), it=T(pick(g[1]));
  return {topic:T(topic), q:q(it), a:T(g[0]), opts:groups.map(x=>T(x[0]))}; };
/* ghép cặp: list = [[x, y], ...]; hỏi x → đáp y (rev: hỏi y → đáp x) */
const pairs = (topic, q, list, rev=false) => () => {
  const P=list.map(p=>rev?[p[1],p[0]]:p), it=pick(P), a=T(it[1]);
  const others=shuffle([...new Set(P.map(p=>T(p[1])).filter(y=>y!==a))]).slice(0,3);
  return {topic:T(topic), q:q(T(it[0])), a, opts:[a,...others]}; };

// chỉ có hình (không kèm chữ/số): "👵 Bà" là chữ → nút cùng cỡ với các đáp án chữ khác, và được đọc khi bé chọn đúng
const isEmo = s => /^\s*(\p{Extended_Pictographic}|\p{Regional_Indicator})/u.test(s) && plain(s).length<=8 && !/[\p{L}\p{N}]/u.test(plain(s));

/* KL1 (bản 232, chủ dự án 2026-12-21): KHÔNG KHOÁ THEO LỚP – bé tự chọn lớp khác trong từng bài theo lớp.
   Lựa chọn lưu theo bé ('gradePick' trong KID_KEYS) dạng {trò:{g, lv}}; chỉ dùng khi lớp của bé (settings.level) vẫn là lv –
   bố mẹ đổi lớp cho bé thì bài về lớp mặc định mới. Lớp của bé chỉ chọn MẶC ĐỊNH, không chặn lớp nào. */
const GradePick = {
  all(){ const o=store.get('gradePick', null); return o && typeof o==='object' && !Array.isArray(o) ? o : {}; },
  get(game){ const p=this.all()[game]; return p && p.lv===String(settings.level) && p.g!=null ? p.g : null; },
  set(game, g){ const o=this.all(); o[game]={g, lv:String(settings.level)}; store.set('gradePick', o); },
  /* lớp (số, mầm non = 0) bài sẽ mở: lớp bé chọn, chưa chọn thì lớp của bé */
  num(game){ const g=this.get(game); return g==null ? levelNum() : g==='mn' ? 0 : +g; },
  name(g){ return g==='mn' ? tr('Mầm non','Preschool') : tr(`Lớp ${g}`,`Grade ${g}`); },
  /* nút nhỏ "🧭 Lớp khác" (≥ 48 px) + ô chọn lớp. open=false: ô chọn ẩn tới khi bé bấm nút (bé nhỏ không bị rối) */
  ui(grades, cur, onPick, open){
    const b=el('button','gradepick','🧭 '+tr('Lớp khác','Other grade')), sel=el('select','gradesel');
    b.type='button'; b.setAttribute('aria-label', tr('Chọn lớp khác','Choose another grade'));
    grades.forEach(g=>{ const op=el('option',null,this.name(g)); op.value=g; if(String(g)===String(cur)) op.selected=true; sel.appendChild(op); });
    sel.hidden=!open; b.hidden=!!open;
    b.onclick=()=>{ sfx.tap(); b.hidden=true; sel.hidden=false; try{ sel.focus(); }catch(e){} };
    sel.onchange=()=>onPick(sel.value==='mn' ? 'mn' : +sel.value);
    return {btn:b, sel};
  }
};

/* màn chơi theo lớp. o = {bank, grades, say:(q,grade)→parts|'', sayRight:(q,grade)→parts|''} */
function gradeGame(stage, o){
  const grades=o.grades.filter(g=>o.bank[g]);
  const want = settings.level==='mn' ? 'mn' : +settings.level;
  const nums=grades.filter(g=>g!=='mn');
  let grade = grades.includes(want) ? want : want==='mn' ? grades[0] : nums.reduce((b,g)=>Math.abs(g-want)<Math.abs(b-want)?g:b);
  const dflt=grade, gp=GradePick.get(currentGame); if(gp!=null && grades.includes(gp)) grade=gp;   // KL1: lớp bé đã tự chọn (lưu theo bé)
  // bố mẹ bấm "Luyện chủ đề này": mở đúng lớp, chỉ hỏi chủ đề đó (đổi lớp thì thôi)
  let only=null; const f=Review.focus; Review.focus=null;
  if(f && String(f.id).startsWith(currentGame+':')){ const fg=String(f.id).split(':')[1], g2=fg==='mn'?'mn':+fg; if(grades.includes(g2)){ grade=g2; only=f.topic; } }
  const top=el('div','tabs'), area=el('div','area');
  /* KL1: lớp 4+ thấy ô chọn lớp như cũ; mầm non – lớp 3 thấy nút nhỏ "🧭 Lớp khác", bấm mới hiện ô chọn (đã chọn lớp khác thì hiện luôn) */
  const small=dflt==='mn' || +dflt<=3;
  const gu=GradePick.ui(grades, grade, g=>{ grade=g; only=null; GradePick.set(currentGame, g); sfx.whoosh(); run(); }, !small || String(grade)!==String(dflt)), sel=gu.sel;
  const chip=el('span','tab on focuschip'); top.append(el('span','tab on','🎓'), gu.btn, sel, chip); stage.append(top, area);
  function run(){
    session++; stopSpeech(); area.innerHTML='';
    // luyện chủ đề: tên chủ đề có thể có số ngẫu nhiên ("Bảng nhân 2/5") → thử sinh vài lần, và sinh lại tới khi đúng chủ đề
    const can=g=>{ for(let i=0;i<16;i++){ try{ if(T(g(i%9).topic)===only) return true; }catch(e){ return false; } } return false; };
    const only1=g=>(lv)=>{ let t; for(let i=0;i<40;i++){ t=g(lv); if(T(t.topic)===only) return t; } return t; };
    let gens=o.bank[grade], tks=(o.tasks && o.tasks[grade]) || [];
    if(only){ const g1=gens.filter(can); if(g1.length){ gens=g1.map(only1); tks=tks.filter(can).map(only1); } else { const t1=tks.filter(can); if(t1.length) tks=t1.map(only1); else only=null; } }   // GC4b: chủ đề chỉ có ở bài tay
    chip.hidden=!only; chip.textContent=only?'🎯 '+only:'';
    let tries=0;
    /* bản 97: ÔN LỚP DƯỚI (truy hồi xen kẽ) – từ lớp 2, khoảng 1/6 số câu lấy từ lớp ngay dưới, có nhãn 🔁; không áp dụng khi luyện một chủ đề */
    const prevG = (!only && typeof grade==='number' && grade>=2 && o.bank[grade-1] && settings.mixPrev!==false) ? grade-1 : null;
    const make=()=>{ let q, k=0; do{ const fromPrev = prevG && Math.random()<1/6; q=(fromPrev ? pick(o.bank[prevG]) : pick(gens))(); if(fromPrev) q.prev=prevG; q.topic=T(q.topic); q.a=String(q.a).normalize('NFC'); q.opts=[...new Set(q.opts.map(x=>String(x).normalize('NFC')))];   /* chuẩn hoá dấu: hai chuỗi nhìn giống nhau luôn là một lựa chọn */ }while((q.opts.length<2 && ++tries<30) || (o.skip && o.skip(q) && ++k<30)); return q; };
    area.__make=make;   // móc test
    quiz(area, {
      choiceClass:'choice wide', roundLen: roundLen(grade), tasks: tks, world: o.world || null,
      review: currentGame+':'+grade, noDue: !!only, validTarget: q => q && typeof q.q==='string' && q.a!=null && Array.isArray(q.opts) && q.opts.length>=2 && q.opts.map(String).includes(String(q.a)),
      pickTarget: make,
      key: q => plain(q.q), group: q => q.topic, label: q => `${grade==='mn'?tr('Mầm non','Preschool'):tr('Lớp ','Grade ')+(q.prev||grade)} · ${q.topic}: ${plain(q.q).slice(0,60)}`,
      options: q => pickOpts4(q),   // LINT: đáp án số đứng ở mọi vị trí với xác suất ngang nhau
      same: (x,q) => x===String(q.a) || (Array.isArray(q.alts) && q.alts.map(String).includes(x)),   // F0: q.alts = đáp án khác cũng đúng (câu hỏi sở thích)
      renderChoice: x => isEmo(x) ? `<span class="emo ${animOf(plain(x),'a-jelly')}" style="display:inline-block">${x}</span>` : x,
      renderPrompt: (box,q) => { box.append(el('div','mtopic',(q.prev ? `<span class="prevbadge">🔁 ${tr('Ôn lớp '+q.prev,'Review grade '+q.prev)}</span> ` : '')+q.topic), el('div','mq'+(plain(q.q).length>60?' long':''),q.q)); if(o.promptExtra) try{ o.promptExtra(box,q,grade); }catch(e){} },
      onRight: (box,q,b) => { if(q.bar && typeof bmbDone==='function' && bmbDone(q)) box.appendChild(el('div','mex','👏 '+tr('Lần sau con tự dựng nhiều hơn nhé!','Next time you can build more of the bar!'))); q.picked = b && b.__it!=null ? String(b.__it) : String(q.a); if(q.ex && q.est){ const h=box.querySelector('.whyhint'); if(h) h.remove(); } if(q.ex) box.appendChild(el('div','mex','💡 '+q.ex)); if(o.rightExtra) try{ o.rightExtra(box,q,grade); }catch(e){} },
      note: (q, ok, ms) => { if(q.fact && typeof Facts==='object') Facts.note(q.fact[0], q.fact[1], q.fact[2], ok, ms); },
      askText: q => (o.say && o.say(q,grade)) || '',
      gentle: ()=> o.gentle ? o.gentle(grade) : ((grade==='mn' || +grade<=3) ? true : 'teen'),   // V0a: mọi môn, mọi lớp – không âm báo sai, không mặt buồn
      hintText: o.hint ? (q=>o.hint(q, grade)) : null,
      rightText: q => [praise(), ...((o.sayRight && o.sayRight(q,grade)) || [])],
      wrongText: (it,q) => { if(q) q.__pick=it;   /* LV2: gợi ý theo đúng đáp án bé vừa chọn */ return (grade==='mn' || +grade<=3) ? tr('Mình thử cách khác nhé!','Let\'s try another way!') : tr('Thử lại nhé!','Try again!'); }   // V0a: lớp 4+ không gọi "bé"
    });
  }
  run();
}
