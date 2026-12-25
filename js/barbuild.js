'use strict';
/* =========================================================
   ⬇️ TỰ DỰNG SƠ ĐỒ (bản 311, LV3) – mức 2, mức 3 và xem từng bước, đi sau js/barmodel.js và js/wordbank.js.
   Mức 1: sơ đồ có sẵn (LV1). Mức 2: có khung, bé kéo độ dài thanh (bám 12 nấc, không cần đúng tỉ lệ) rồi đặt số vào đoạn.
   Mức 3: bé tự chọn mẫu, tự thêm đoạn, đặt số và dấu ?.
   barLv (theo bé, KID_KEYS): {dạng bài: [mức, số bài đúng liền]} – đúng 3 bài liền thì lên một mức; nút ⬇️ Dễ hơn để xuống. Không khoá, không phạt.
   Tiền tố CSS: bmb-. Lời: CHỜ DUYỆT.
   ========================================================= */
const BMB_N=12, BMB_MIN=3, BMB_MAXG=8, BMB_U=BMB_N/BMB_MAXG;   // BMB_U: một phần bằng nhau dài mấy nấc
const bmbKind = q => q.kind || {part:'join', compare:'cmp', groups:'eq'}[q.bar.type];
const bmbGet = k => { const v=(store.get('barLv',{})||{})[k]; return Array.isArray(v) ? [Math.min(3,Math.max(1,+v[0]||1)), Math.max(0,+v[1]||0)] : [1,0]; };
const bmbPut = (k,lv,run) => { const a=store.get('barLv',{})||{}; a[k]=[lv,run]; store.set('barLv',a); };
/* gọi khi trả lời đúng; đúng ngay lần đầu mới tính là "liền". Trả true nếu vừa lên mức */
function bmbDone(q){ if(!q || !q.bar) return false; const k=bmbKind(q), [lv,run]=bmbGet(k), first=q.__pick==null, up=first && run+1>=3 && lv<3;
  bmbPut(k, up ? lv+1 : lv, up ? 0 : first ? Math.min(3,run+1) : 0); return up; }
/* ô cần đặt của một sơ đồ: khoá ô → nội dung đúng ('' = để trống) */
function bmbWant(s, lv){ const c=p=>p.unknown ? (lv>=3 ? '?' : '') : p.hide ? '' : String(p.v), w={};
  if(s.type==='part'){ s.parts.forEach((p,i)=>{ w['p'+i]=c(p); }); w.t=c(s.total); }
  else if(s.type==='groups'){ w.e=c(s.each); w.t=c(s.total); }
  else { s.rows.forEach((r,i)=>{ w['r'+i]=c(r); }); if(s.diff) w.d=c(s.diff); if(s.total) w.t=c(s.total); }
  return w; }
function bmbBuild(host, q, lv, o){
  const s=q.bar, want=bmbWant(s,lv), root=el('div','bmb'), tip=el('div','bmd-hint'), body=el('div','bmb-body'), tray=el('div','bmb-tray'), foot=el('div','bmb-foot');
  const units=s.type==='compare' && s.rows.some(r=>(r.units||1)>1), pull=units ? [0,1].filter(i=>(s.rows[i].units||1)>1) : [1];   // các hàng kéo được
  const st={type:lv>=3 ? null : s.type, w:s.type==='part' && lv<3 ? s.parts.map(()=>BMB_N/s.parts.length) : [BMB_N], len:units ? [1,1] : [6,6], c:1, at:{}};
  const vals=Object.values(want).filter(Boolean); if(lv>=3 && q.spare!=null) vals.push(String(q.spare));
  const chips=shuffle(vals.map((v,i)=>({v,i}))); let sel=null, slots={}, base='';
  const tell=t=>{ tip.textContent=t; say(t); };
  const text=v=>/^\d+$/.test(v) ? bmdN(v) : v;
  const place=(key,i)=>{ Object.keys(st.at).forEach(k=>{ if(st.at[k]===i) delete st.at[k]; }); if(key) st.at[key]=i; sel=null; if(base) tip.textContent=base; sync(); };
  const slot=(par,key)=>{ const b=el('button','bmb-slot'); b.dataset.s=key; b.onclick=()=>{ sfx.tap(); if(sel!=null) place(key,sel); else if(st.at[key]!=null) place(null,st.at[key]); else tell(tr('Con chọn một số ở dưới rồi đặt vào đây nhé.','Pick a number below, then put it here.')); }; par.appendChild(b); slots[key]=b; return b; };
  function sync(){ Object.entries(slots).forEach(([k,b])=>{ const c=chips.find(x=>x.i===st.at[k]); b.textContent=c ? text(c.v) : ''; b.classList.toggle('on',!!c); });
    const used=Object.values(st.at); [...tray.children].forEach(b=>{ b.classList.toggle('used', used.includes(+b.dataset.i)); b.classList.toggle('sel', sel===+b.dataset.i); }); }
  /* núm kéo: vị trí theo nấc trên thanh; phím ← → cũng dùng được */
  const knob=(track,get,set,name,big)=>{ const k=el('button','bmb-knob','<i></i>'); k.setAttribute('aria-label',name); let on=false;
    k.onpointerdown=e=>{ e.preventDefault(); on=true; try{ k.setPointerCapture(e.pointerId); }catch(_){} };
    k.onpointermove=e=>{ if(!on) return; const r=track.getBoundingClientRect(), old=get(); set(Math.round((e.clientX-r.left)/r.width*BMB_N)); if(get()!==old) sfx.tap(); paint(); };
    k.onpointerup=k.onpointercancel=()=>{ on=false; };
    k.onkeydown=e=>{ const d={ArrowLeft:-1,ArrowRight:1}[e.key]; if(d){ e.preventDefault(); set(get()+d*(big ? BMB_U : 1)); paint(); } }; track.appendChild(k); return k; };
  let paint=()=>{};
  const pc=x=>x/BMB_N*100+'%', clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), segs=(box,n)=>{ if(box.children.length!==n){ box.innerHTML=''; for(let i=0;i<n;i++) box.appendChild(el('i')); } };
  function build(){ body.innerHTML=''; slots={}; foot.innerHTML='';
    if(!st.type){ tray.hidden=true; tip.textContent=tr('Con chọn kiểu sơ đồ hợp với bài này.','Pick the bar that fits this problem.');
      const box=el('div','bmb-types'); let miss=0; [['part',tr('Một thanh chia đoạn','One bar in parts'),'<u style="flex:3"></u><u style="flex:2"></u>'],['compare',tr('Hai thanh so sánh','Two bars'),'<p><u style="width:90%"></u><u style="width:55%"></u></p>'],['groups',tr('Các đoạn bằng nhau','Equal parts'),'<u></u><u></u><u></u><u></u>']].forEach(([t,name,pic])=>{ const b=el('button','bmb-type',`<span class="bmb-pic">${pic}</span><b>${name}</b>`); b.dataset.t=t;
        b.onclick=()=>{ sfx.tap(); if(t===s.type){ st.type=t; build(); say(tip.textContent); return; } miss++; b.classList.add('off'); if(miss>1) [...box.children].find(x=>x.dataset.t===s.type).classList.add('bmd-glow');
          tell({part:tr('Bài này có các phần gộp thành một tổng. Mình thử kiểu khác nhé.','Here, parts make one whole. Try another one.'), compare:tr('Bài này có hai bên để so với nhau. Mình thử kiểu khác nhé.','Here, two sides are compared. Try another one.'), groups:tr('Bài này có nhiều đoạn bằng nhau. Mình thử kiểu khác nhé.','Here, there are equal parts. Try another one.')}[s.type]); }; box.appendChild(b); });
      body.appendChild(box); easy(); return; }
    tray.hidden=false; tip.textContent=(s.type==='part' ? (lv>=3 ? tr('Thêm đoạn cho đủ, rồi đặt số','Add the parts, then place the numbers') : tr('Kéo núm chia đoạn, rồi đặt số','Drag the knob, then place the numbers')) : tr('Kéo núm cho thanh dài ra, rồi đặt số','Drag the knob to stretch the bar, then place the numbers'))+(lv>=3 ? tr(' và dấu ? vào chỗ.',' and the ?.') : tr(' vào chỗ.','.')); base=tip.textContent;
    if(st.type==='compare'){ const T=[], grid=el('div','bmb-rows'); s.rows.forEach((r,i)=>{ const track=el('div','bmb-track'), bar=el('div','bmb-bar'); track.appendChild(bar); const sl=slot(track,'r'+i); grid.append(el('div','bmd-name',r.name||''),track); T.push({track,bar,sl}); });
      const g=s.diff ? slot(T[0].track,'d') : null, kn=pull.map(j=>{ T[j].track.classList.add('drag'); return knob(T[j].track, ()=>units ? st.len[j]*BMB_U : st.len[j], v=>{ st.len[j]=units ? clamp(Math.round(v/BMB_U),1,BMB_MAXG) : clamp(v,2,10); }, tr('Kéo độ dài','Drag the length'), units); }); if(g) g.classList.add('gap');
      body.appendChild(grid); if(s.total){ const t=el('div','bmb-both', `<span>${tr('Cả hai:','Both:')}</span>`); slot(t,'t'); body.appendChild(t); }
      paint=()=>{ const L=st.len.map(x=>units ? x*BMB_U : x), sh=L[0]<=L[1] ? 0 : 1; T.forEach((t,i)=>{ segs(t.bar, units ? st.len[i] : 1); t.bar.style.width=pc(L[i]); t.sl.style.left='0'; t.sl.style.width=pc(L[i]); }); kn.forEach((x,i)=>{ x.style.left=pc(L[pull[i]]); }); if(g){ if(g.parentNode!==T[sh].track) T[sh].track.appendChild(g); g.style.left=pc(L[sh]); g.style.width=pc(Math.max(2,Math.abs(L[0]-L[1]))); } }; }
    else { const top=el('div','bmb-top','<i></i>'), track=el('div','bmb-track drag'), bar=el('div','bmb-bar'); slot(top,'t'); track.appendChild(bar); body.append(top,track);
      if(st.type==='groups'){ const e=slot(track,'e'), kn=knob(track, ()=>st.c*BMB_N/BMB_MAXG, v=>{ st.c=clamp(Math.round(v*BMB_MAXG/BMB_N),1,BMB_MAXG); }, tr('Kéo thêm đoạn','Drag to add parts'), true);
        paint=()=>{ segs(bar,st.c); const w=pc(st.c*BMB_N/BMB_MAXG); bar.style.width=top.style.width=w; e.style.left='0'; e.style.width=pc(BMB_N/BMB_MAXG); kn.style.left=w; root.dataset.n=st.c; }; }
      else { st.w.forEach((_,i)=>slot(track,'p'+i)); const at=i=>st.w.slice(0,i+1).reduce((a,b)=>a+b,0), K=st.w.slice(1).map((_,i)=>knob(track, ()=>at(i), v=>{ const a=at(i)-st.w[i], b=at(i)+st.w[i+1], x=clamp(v,a+BMB_MIN,b-BMB_MIN); st.w[i]=x-a; st.w[i+1]=b-x; }, tr('Kéo chỗ chia','Drag the split')));
        paint=()=>{ segs(bar,st.w.length); bar.style.width=top.style.width='100%'; let x=0; st.w.forEach((w,i)=>{ bar.children[i].style.flexGrow=w; slots['p'+i].style.left=pc(x); slots['p'+i].style.width=pc(w); x+=w; if(K[i]) K[i].style.left=pc(x); }); };
        if(lv>=3){ const re=n=>{ st.w=Array(n).fill(BMB_N/n); Object.keys(st.at).forEach(k=>{ if(k[0]==='p' && +k.slice(1)>=n) delete st.at[k]; }); sfx.tap(); build(); }; const add=el('button','bmb-btn','➕ '+tr('Thêm đoạn','Add a part')), sub=el('button','bmb-btn','➖ '+tr('Bớt đoạn','Remove a part')); add.dataset.b='add'; add.disabled=st.w.length>=4; sub.disabled=st.w.length<=1; add.onclick=()=>re(st.w.length+1); sub.onclick=()=>re(st.w.length-1); foot.append(add,sub); } } }
    const ok=el('button','bmb-btn ok','✅ '+tr('Xong','Done')); ok.dataset.b='ok'; ok.onclick=check; foot.appendChild(ok); easy(); paint(); sync(); if(o.onView) o.onView(); }
  function easy(){ const b=el('button','bmb-btn','⬇️ '+tr('Dễ hơn','Easier')); b.dataset.b='easy'; b.onclick=()=>{ sfx.tap(); o.onEasy(); }; foot.appendChild(b); }
  /* kiểm: trả lời nhắc cho chỗ đầu tiên chưa khớp; số đặt lạc chỗ quay về khay */
  function check(){ sfx.tap(); let m='';
    if(s.type==='part' && st.w.length!==s.parts.length) m=tr('Con đếm xem đề có mấy phần, rồi thêm hay bớt đoạn nhé.','Count the parts in the problem, then add or remove a part.');
    else if(s.type==='groups' && st.c!==s.n) m=tr('Con đếm xem cần mấy đoạn bằng nhau nhé.','Count how many equal parts you need.');
    else if(units && st.len[0]*(s.rows[1].units||1)!==st.len[1]*(s.rows[0].units||1)) m=tr('Con xem lại mỗi bên có mấy phần bằng nhau nhé.','Look again: how many equal parts does each side have?');
    else if(s.type==='compare' && !units && Math.sign(st.len[0]-st.len[1])!==Math.sign(s.rows[0].v-s.rows[1].v)) m=tr('Ai nhiều hơn? Thanh của bên đó dài hơn nhé.','Who has more? That bar should be longer.');
    if(m){ tell(m); return false; }
    const got=k=>{ const c=chips.find(x=>x.i===st.at[k]); return c ? c.v : ''; }, bad=[]; const P=Object.keys(want).filter(k=>/^p\d/.test(k)), left=P.map(k=>want[k]);
    P.forEach(k=>{ const j=left.indexOf(got(k)); if(got(k) && j<0) bad.push(k); else if(got(k)) left.splice(j,1); });   // các phần đổi chỗ cho nhau được
    let miss=left.some(Boolean); Object.keys(want).filter(k=>!P.includes(k)).forEach(k=>{ if(got(k) && got(k)!==want[k]) bad.push(k); else if(!got(k) && want[k]) miss=true; });
    if(bad.length){ bad.forEach(k=>delete st.at[k]); sync(); tell(tr('Có số chưa đúng chỗ. Con đọc lại đề xem số đó là của đoạn nào nhé.','A number is not in its place yet. Read again: which part is it?')); return false; }
    if(miss){ tell(tr('Còn số trong đề chưa đặt vào sơ đồ.','Some numbers are not on the bar yet.')); return false; }
    o.onDone(); return true; }
  chips.forEach(c=>{ const b=el('button','bmb-chip',text(c.v)); b.dataset.i=c.i; b.dataset.v=c.v; let p=null, gh=null; const end=()=>{ p=null; if(gh) gh.remove(); gh=null; };
    b.onpointerdown=e=>{ p=[e.clientX,e.clientY]; try{ b.setPointerCapture(e.pointerId); }catch(_){} };
    b.onpointermove=e=>{ if(!p) return; if(!gh && Math.hypot(e.clientX-p[0],e.clientY-p[1])>8){ gh=el('div','bmb-chip ghost',b.textContent); document.body.appendChild(gh); } if(gh){ gh.style.left=e.clientX+'px'; gh.style.top=e.clientY+'px'; } };
    b.onpointerup=e=>{ if(gh){ const d=document.elementFromPoint(e.clientX,e.clientY), sl=d && d.closest('.bmb-slot'); end(); b.__drag=true; setTimeout(()=>{ b.__drag=false; },0); if(sl && root.contains(sl)){ sfx.tap(); place(sl.dataset.s,c.i); } } else end(); };
    b.onpointercancel=end; b.onclick=()=>{ if(b.__drag) return; sfx.tap(); sel=sel===c.i ? null : c.i; sync(); }; tray.appendChild(b); });
  root.append(tip,body,tray,foot); host.appendChild(root); build();
  return {root, st, want, chips, check, place, paint:()=>paint(), build};
}
/* 🎬 các bước giải: [lời, trạng thái hình]; null nếu bài không thuộc ba dạng tổng–hiệu, tổng–tỉ, hiệu–tỉ */
function bmbSteps(s){
  if(!s || s.type!=='compare') return null; const [A,B]=s.rows, u=s.rows.findIndex(r=>r.unknown), hi=A.v>B.v ? 0 : 1, lo=1-hi, k=s.rows[hi].units||1, a=s.rows[lo].units||1, n=bmdN, L=s.rows[hi], S=s.rows[lo]; if(u<0) return null;
  if(k>1 && (s.total || s.diff)){ const sum=!!s.total, tot=sum ? s.total.v : s.diff.v, c=sum ? k+a : k-a, one=S.v/a, W=s.rows[u], w=W.units||1; if(c<1) return null;
    const out=[[sum ? tr(`Đếm các phần bằng nhau: ${a} + ${k} = ${c} phần.`,`Count the equal parts: ${a} + ${k} = ${c} parts.`) : tr(`Phần hơn có: ${k} − ${a} = ${c} phần.`,`The extra is: ${k} − ${a} = ${c} parts.`), {mark:sum ? 'all' : 'extra'}], [tr(`Một phần: ${n(tot)} : ${c} = ${n(one)}.`,`One part: ${n(tot)} ÷ ${c} = ${n(one)}.`), {mark:sum ? 'all' : 'extra', num:one}]];
    if(w>1) out.push([`${W.name}: ${n(one)} × ${w} = ${n(W.v)}.`, {mark:u===hi ? 'long' : 'short', num:one}]); return out; }
  if(s.total && s.diff && !s.diff.unknown && k===1){ const t=s.total.v, d=s.diff.v; const out=[[tr(`Thanh dài hơn thanh ngắn ${n(d)}.`,`The long bar has ${n(d)} more.`), {mark:'gap'}], [tr(`Cắt phần dư: ${n(t)} − ${n(d)} = ${n(t-d)}.`,`Cut the extra: ${n(t)} − ${n(d)} = ${n(t-d)}.`), {cut:1}], [tr(`Hai thanh bằng nhau, chia đôi: ${n(t-d)} : 2 = ${n(S.v)}.`,`Two equal bars, so halve: ${n(t-d)} ÷ 2 = ${n(S.v)}.`), {cut:1, num:S.v}]];
    if(u===hi) out.push([tr(`Ghép lại phần dư: ${n(S.v)} + ${n(d)} = ${n(L.v)}.`,`Put the extra back: ${n(S.v)} + ${n(d)} = ${n(L.v)}.`), {num:S.v, back:1}]); return out; }
  return null;
}
function bmbShow(host, q, onClose){
  const s=q.bar, S=bmbSteps(s); if(!S) return null; const hi=s.rows[0].v>s.rows[1].v ? 0 : 1, lo=1-hi, k=s.rows[hi].units||1, a=s.rows[lo].units||1, root=el('div','bmb bmb-steps'), grid=el('div','bmb-rows'), t=el('div','bmb-say'), nav=el('div','bmb-foot'); let i=0;
  const T=s.rows.map((r,j)=>{ const track=el('div','bmb-track'), main=el('div','bmb-bar'); track.appendChild(main); grid.append(el('div','bmd-name',r.name||''),track); const n=k>1 ? r.units||1 : 1; for(let x=0;x<n;x++) main.appendChild(el('i')); return {track,main}; });
  const base=k>1 ? 100*a/k : Math.min(80,Math.max(35,s.rows[lo].v/s.rows[hi].v*100)); T[lo].main.style.width=base+'%'; T[hi].main.style.width=(k>1 ? 100 : base)+'%'; let ex=null; if(k===1){ ex=el('div','bmb-ex',`<span>${bmdN(s.diff.v)}</span>`); ex.style.left=base+'%'; ex.style.width=(100-base)+'%'; T[hi].track.appendChild(ex); }
  const go=(j,quiet)=>{ i=Math.max(0,Math.min(S.length-1,j)); const [w,v]=S[i]; t.textContent=(i+1)+'. '+w; root.dataset.i=i; if(ex){ ex.classList.toggle('cut',!!v.cut); ex.classList.toggle('mark',v.mark==='gap' || !!v.back); }
    T.forEach((r,j)=>[...r.main.children].forEach((x,m)=>{ x.textContent=v.num ? bmdN(v.num) : ''; x.classList.toggle('mark', v.mark==='all' || (v.mark==='long' && j===hi) || (v.mark==='short' && j===lo) || (v.mark==='extra' && j===hi && m>=a)); })); pr.disabled=i===0; nx.disabled=i===S.length-1; if(!quiet) say(w); };
  const B=(x,f,c)=>{ const b=el('button','bmb-btn',x); b.dataset.b=c; b.onclick=()=>{ sfx.tap(); f(); }; nav.appendChild(b); return b; }, pr=B('◀ '+tr('Lùi','Back'),()=>go(i-1),'prev'), nx=B(tr('Bước sau','Next')+' ▶',()=>go(i+1),'next'); B('🔁 '+tr('Xem lại','Again'),()=>go(0),'again'); B('✅ '+tr('Con hiểu rồi','Got it'),()=>{ stopSpeech(); root.remove(); onClose(); },'close');
  root.append(grid,t,nav); host.appendChild(root); go(0); return {root, go, steps:S};
}
