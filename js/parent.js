'use strict';
/* =========================================================
   TRANG BỐ MẸ: khoá bằng phép tính, cài đặt, hẹn giờ,
   thống kê học tập, ảnh thật & giọng thu
   ========================================================= */
/* bản 236 (LH1): người làm app – chỉ hiện trong trang bố mẹ (đã qua cổng bố mẹ), cuối mục ℹ️ Thông tin. Đổi số / đường dẫn ở đây. */
const MAKER = {name:'Trung', handle:'trung.ai.engineer', zalo:'https://zalo.me/0344619933', tel:'tel:+84344619933', telText:'0344 619 933', site:'https://pjnjohn.github.io/#lien-he'};
function makerCard(){
  const box=el('div','pmaker'); box.id='pMaker';
  box.append(el('p','pmaker-h','👋 '+tr('Về người làm app','About the maker')),
    el('p','pmaker-t', tr(`Bé Học Vui do ${MAKER.name} (${MAKER.handle}) làm. Anh/chị cần tư vấn hay làm phần mềm, ứng dụng AI cho công việc? Tư vấn miễn phí.`,
                          `Made by ${MAKER.name} (${MAKER.handle}). Need software or AI for your work? Free consultation.`)));
  const r=el('div','pmaker-r');
  [['zalo','💬 Zalo',MAKER.zalo],['call','📞 '+MAKER.telText,MAKER.tel],['site','🌐 '+tr('Xem dịch vụ','See services'),MAKER.site]].forEach(([k,t,h])=>{
    const a=el('a','pbtn pmaker-a',t); a.href=h; if(!h.startsWith('tel:')){ a.target='_blank'; a.rel='noopener'; } a.dataset.k=k;
    a.addEventListener('click', ()=>{ try{ Tele.hit('contact/'+k, 'trang bố mẹ'); }catch(e){} }); r.appendChild(a); });
  box.appendChild(r); return box;
}
/* bản 234 (MT1a): 🖼️ Tranh của bé trong trang bố mẹ – số tranh / trần, ❤️ để giữ khi kho đầy, xoá bằng 2 lần chạm (không hộp hỏi) */
function artSection(box){
  const head=el('p','partn','…'), note=el('p','phint'), grid=el('div','partg'); box.append(head, note, grid);
  const urls=[]; const draw=async()=>{ urls.splice(0).forEach(u=>URL.revokeObjectURL(u)); grid.innerHTML='';
    const L=await Art.list(), n=L.length, full=n>=Art.MAX && L.every(r=>r.fav);
    head.textContent=tr(`${n} / ${Art.MAX} tranh`, `${n} / ${Art.MAX} pictures`);
    note.textContent=full ? tr('Kho tranh của bé đã đầy: mọi tranh đều ❤️ nên tranh mới chưa được lưu. Bỏ ❤️ hoặc xoá bớt vài tranh nhé.','The picture box is full: every picture is ❤️, so new ones are not saved. Un-❤️ or delete a few.')
      : n>=50 ? tr(`Kho sắp đầy. Khi quá ${Art.MAX} tranh, tranh cũ nhất chưa ❤️ sẽ tự được gỡ. Bấm ❤️ để giữ tranh con thích.`, `Almost full. Beyond ${Art.MAX}, the oldest picture without ❤️ is removed. Tap ❤️ to keep favourites.`)
      : tr(`Tranh chỉ lưu trên máy này. Mỗi bé giữ tối đa ${Art.MAX} tranh; tranh ❤️ luôn được giữ.`, `Pictures stay on this device. Up to ${Art.MAX} per child; ❤️ pictures are always kept.`);
    if(!n){ grid.appendChild(el('p',null,tr('Bé chưa có tranh nào.','No pictures yet.'))); return; }
    L.forEach(r=>{ const c=el('div','partc'), p=r.pic && typeof PICS!=='undefined' ? PICS.find(x=>x.en===r.pic) : null, d=new Date(r.ts);
      if(r.thumb){ const u=URL.createObjectURL(r.thumb); urls.push(u); const im=new Image(); im.alt=''; im.loading='lazy'; im.src=u; c.appendChild(im); }
      c.appendChild(el('span','partl', (r.title || (p ? tr(p.vi,p.en) : tr('Tranh tự vẽ','Free drawing')))+' · '+d.getDate()+'/'+(d.getMonth()+1)));
      const fv=el('button','partb'+(r.fav ? ' on' : ''), r.fav ? '❤️' : '♡'); fv.setAttribute('aria-label', tr('Giữ tranh này','Keep this picture'));
      fv.onclick=async()=>{ r.fav=!r.fav; await Art.setFav(r.id, r.fav); fv.textContent=r.fav ? '❤️' : '♡'; fv.classList.toggle('on', r.fav); };
      const del=el('button','partb partx','🗑️'); del.setAttribute('aria-label', tr('Xoá tranh','Delete picture'));
      del.onclick=async()=>{ if(!del.classList.contains('arm')){ del.classList.add('arm'); del.textContent=tr('Xoá?','Delete?'); setTimeout(()=>{ if(del.isConnected){ del.classList.remove('arm'); del.textContent='🗑️'; } }, 3000); return; }
        await Art.del(r.id); draw(); };
      const row=el('div','partr'); row.append(fv, del); c.appendChild(row); grid.appendChild(c); }); };
  draw();
}
/* BD2 (bản 263): cổng bố mẹ là phép nhân hai chữ số × một chữ số, đề viết bằng chữ (kèm chữ số nhỏ); 4 lựa chọn; sai thì đổi đề, không khoá */
const GATE_EN = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
let gateLast = '';
function gateQ(){ let a, b; do{ a=randInt(11,19); b=randInt(3,9); }while(a+'x'+b===gateLast); gateLast=a+'x'+b;
  const ans=a*b, opts=new Set([ans]); for(const v of shuffle([ans+b, ans-b, ans+10, ans-10, (a+1)*b, ans+1])){ if(opts.size>=4) break; if(v>0) opts.add(v); }
  return {a, b, ans, opts:shuffle([...opts])}; }
function parentGate(onOk, opt){
  const p=el('div','pop'), c=el('div','card gate');
  const draw=()=>{ const Q=gateQ(), vw=n=>typeof numVi==='function' ? numVi(n) : String(n);
    c.innerHTML=`<div class="word">👨‍👩‍👧 ${tr('Dành cho bố mẹ','For parents')}</div><div class="gq"><span class="gqw">${tr(`${vw(Q.a)} nhân ${vw(Q.b)}`, `${GATE_EN[Q.a]} times ${GATE_EN[Q.b]}`)}</span> <small class="gqn">${Q.a} × ${Q.b}</small></div>`;
    const ch=el('div','choices');
    Q.opts.forEach(v=>{ const bt=el('button','choice',String(v));
      bt.onclick=e=>{ e.stopPropagation(); if(v===Q.ans){ p.remove(); onOk(); } else { bt.classList.add('wrong'); setTimeout(()=>{ if(p.isConnected) draw(); }, 400); } };
      ch.appendChild(bt); });
    const sp=el('button','btn gsay','🔊 '+tr('Con nhờ bố mẹ giúp nhé','Ask a grown-up'));
    sp.onclick=e=>{ e.stopPropagation(); sfx.tap(); say(tr('Con nhờ bố mẹ giúp nhé!','Please ask a grown-up to help!')); };
    c.append(ch, sp); if(opt && opt.note) c.appendChild(el('p','gnote', opt.note)); };   // lời nhắc nhẹ (vd. trước khi chia sẻ clip), không thêm bước bấm
  draw();
  c.onclick=e=>e.stopPropagation();
  p.appendChild(c); p.onclick=()=>p.remove(); document.body.appendChild(p);
}

/* BD2 (bản 263): khối 🚀 Bắt đầu ở đầu tab 📊 – hiện tới khi setupDone (theo bé); bỏ qua được */
const BD_PETS = ['🐱','🐶','🐰','🦄','🐼','🦁','🐻','🐸'];
function bdStart(pane){
  if(store.get('setupDone', false)) return null;
  const k=kidCur() || {}, b=el('div','bdstart'); b.id='bdStart';
  b.appendChild(el('h2', null, '🚀 '+tr('Bắt đầu','Getting started')));
  const step=(n, title)=>{ const r=el('div','bdrow', `<b class="bdn">${n}</b><div class="bdbody"><div class="bdt">${title}</div></div>`); b.appendChild(r); return r.querySelector('.bdbody'); };
  const saveKid=f=>{ const L=kidList(), i=L.findIndex(x=>x.id===KID); if(i>=0){ f(L[i]); store.set('profiles', L); } };
  // 1. lớp
  const s1=step(1, tr('Bé học lớp mấy? Lớp chỉ để gợi ý, mọi trò vẫn mở.','Which grade? Grade only sets suggestions; every game stays open.'));
  const lv=document.createElement('select'); lv.className='bdlv'; lv.setAttribute('aria-label', tr('Lớp','Grade'));
  LEVELS.forEach(l=>{ const o=document.createElement('option'); o.value=String(l); o.textContent=l==='mn' ? tr('Mầm non','Preschool') : tr('Lớp ','Grade ')+l; if(String(settings.level)===String(l)) o.selected=true; lv.appendChild(o); });
  lv.onchange=()=>{ sfx.tap(); settings.level=lv.value; saveSettings(); saveKid(x=>x.level=lv.value); };
  s1.appendChild(lv);
  // 2. tên và con vật
  const s2=step(2, tr('Tên bé (không bắt buộc) và bé chọn một con vật','Name (optional), and your child picks an animal'));
  const nm=document.createElement('input'); nm.className='bdname'; nm.maxLength=14; nm.value=k.name||''; nm.placeholder=tr('Tên của bé','Name');
  nm.onchange=()=>{ const v=nm.value.trim(); saveKid(x=>{ x.name=v; if(v) x.callName=v; }); if(v){ settings.callName=v; saveSettings(); } if(typeof renderKidBtn==='function') renderKidBtn(); };
  const avs=el('div','bdavs'); BD_PETS.forEach(a=>{ const t=el('button','bdav'+(a===k.av?' on':''), a); t.setAttribute('aria-label', a);
    t.onclick=()=>{ sfx.pop(); saveKid(x=>x.av=a); avs.querySelectorAll('.bdav').forEach(x=>x.classList.toggle('on', x===t)); if(typeof renderKidBtn==='function') renderKidBtn(); }; avs.appendChild(t); });
  s2.append(nm, avs);
  // 3. giọng đọc
  const s3=step(3, tr('Giọng đọc','Reading voice')), vs=el('div','bdvoice'); s3.appendChild(vs);
  const vtick=()=>{ if(!vs.isConnected) return; let t; const st=typeof AIVoice==='object' && AIVoice.status ? AIVoice.status() : null;
    if(st && st.ready) t='✓ '+tr('Giọng AI đã sẵn sàng.','The AI voice is ready.');
    else if(st && st.loading) t='⏳ '+tr(`Giọng đang tải ${st.pct||0}%… bé vẫn chơi được.`, `Voice downloading ${st.pct||0}%… your child can keep playing.`);
    else t='🔊 '+tr('Giọng AI tự tải ở nền khi có mạng; trong lúc chờ dùng giọng của máy.','The AI voice downloads in the background; until then the device voice is used.');
    vs.textContent=t; if(!(st && st.ready)) setTimeout(vtick, 1000); };
  setTimeout(vtick, 0);   // chạy khi khối đã gắn vào trang
  // 4. thêm ra Màn hình chính
  const s4=step(4, tr('Thêm ra Màn hình chính (mở toàn màn hình, chạy khi không có mạng)','Add to Home Screen (full screen, works offline)'));
  if(typeof A2HS==='object' && A2HS.standalone()) s4.appendChild(el('div','bdok','✓ '+tr('Đã thêm','Done')));
  else { const h=el('button','pbtn bda2','📲 '+tr('Xem cách thêm','Show me how')); h.onclick=()=>{ sfx.tap(); if(typeof A2HS==='object') A2HS.help(); }; s4.appendChild(h); }
  // 5. cam kết – CHỜ DUYỆT
  const s5=step(5, tr('Cam kết của app','Our promises'));
  const ul=el('ul','bdpromise');
  [['Không quảng cáo, không cần tài khoản.','No ads, no account needed.'],
   ['Tên và bài của bé chỉ lưu trong máy này.','Your child\'s name and work stay on this device.'],
   ['App chỉ đếm lượt mở trò, cỡ màn hình và lỗi kỹ thuật để cải thiện app – không biết bé là ai.','The app only counts which games open, screen size and technical errors to improve itself – it never knows who your child is.']]
    .forEach(x=>ul.appendChild(el('li', null, tr(x[0], x[1]))));
  s5.appendChild(ul);
  const row=el('div','bdbtns'), ok=el('button','pbtn bdok2','✅ '+tr('Xong','Done')), skip=el('button','pbtn bdskip',tr('Bỏ qua','Skip'));
  const fin=()=>{ store.set('setupDone', true); b.remove(); };
  ok.onclick=()=>{ sfx.good(); fin(); }; skip.onclick=()=>{ sfx.tap(); fin(); };
  row.append(ok, skip); b.appendChild(row); pane.appendChild(b); return b;
}

/* ---------- thời gian chơi ---------- */
const usedToday = () => stats.days[todayKey()]||0;               // giây
/* số ngày có chơi (từ 1 phút) trong 7 ngày gần nhất, kể cả hôm nay */
const playDays7 = () => [...Array(7)].filter((_,i)=>{ const d=new Date(); d.setDate(d.getDate()-i); return (stats.days[todayKey(d)]||0)>=60; }).length;
const limitToday = () => settings.limitMin ? (settings.limitMin + (stats.bonus[todayKey()]||0))*60 : 0;
function timeTick(){
  if(document.hidden || $('#start') || !$('#parent').hidden || $('.timeup')) return;
  const k=todayKey(); stats.days[k]=(stats.days[k]||0)+10;
  if(currentGame){ stats.play=stats.play||{}; const d=stats.play[k]||(stats.play[k]={}); d[currentGame]=(d[currentGame]||0)+10; }
  saveStats();
  const bedOn=typeof BedDark==='object' && BedDark.quiet();   // GN1: đang kể chuyện hay nghe nhạc ru thì không nhắc nghỉ; màn tối thì không tính là nhìn màn
  if(currentGame && typeof Rest!=='undefined' && !bedOn) Rest.tick();
  if(typeof EyeRun==='object' && !(bedOn && BedDark.isDark())) EyeRun.tick();   // MA2: lần nhìn liền lâu nhất
  checkTimeUp();
}
function checkTimeUp(){
  const lim=limitToday();
  if(lim && usedToday()>=lim && !$('.timeup')){ if(typeof BedDark==='object' && BedDark.quiet()){ if(BedDark.active()) BedDark.limit=true; return; } showTimeUp(); }   // GN1: kể nốt truyện rồi nhạc ru, bé thoát ra mới hiện màn hết giờ
}
function showTimeUp(){
  stopAll(); Music.stop();
  const p=el('div','pop timeup'), c=el('div','card');
  c.innerHTML=`<div class="em">😴</div><div class="word">${tr('Hết giờ chơi rồi!','Time to rest!')}</div><p style="text-align:center">${tr('Bé nghỉ ngơi, uống nước và chơi với bố mẹ nhé! 💖','Have a rest, drink some water and play with mom and dad! 💖')}</p>`;
  const b=el('button','pbtn','👨‍👩‍👧 '+tr('Bố mẹ','Parents'));
  b.onclick=()=>parentGate(()=>{ p.remove(); openParent(); });
  c.appendChild(b); p.appendChild(c); document.body.appendChild(p);
  say(tr('Hết giờ chơi rồi! Bé nghỉ ngơi nhé!','Time to rest now!'));
}

/* ---------- trang bố mẹ ---------- */
/* 🎬 bản 172: bố mẹ bật Studio / camera – một dòng giải thích và ngày bật (settings.camConsentAt) */
function camConsentMark(){ settings.camConsentAt=Date.now(); }
function camConsentText(){
  const t=tr('Hình của bé chỉ nằm trong máy này, không gửi đi đâu. Muốn gửi ông bà xem thì bố mẹ tự chia sẻ.','Your child\'s pictures stay on this device and are never sent anywhere. To show the grandparents, share them yourself.');
  const at=settings.camConsentAt; return at ? t+' '+tr('Đã bật ngày ','Turned on ')+new Date(at).toLocaleDateString(LANG==='en' ? 'en-GB' : 'vi-VN')+'.' : t;
}
function camConsentInfo(box){ if(box) box.textContent=camConsentText(); }
function switchEl(on, fn){ const s=el('button','switch'+(on?' on':'')); s.onclick=()=>{ s.classList.toggle('on'); fn(s.classList.contains('on')); }; return s; }
/* bản 284 (KC1): 🎤 Giọng của bé – bản thu của bé đang chọn: nghe, xoá, xoá hết (chỉ của bé này) */
function kidVoiceSection(box){ box.classList.add('pkidvoice');
  const draw=()=>{ box.querySelectorAll('.kvrow,.kvnone,.kvall').forEach(x=>x.remove()); const L=KidRec.mine();
    if(!L.length){ box.appendChild(el('p','phint kvnone', tr('Bé chưa thu giọng nào.','No recordings yet.'))); return; }
    let au=null; L.forEach(k=>{ const i=KidRec.label(k), r=el('div','prow kvrow'), t=el('div','lbl'), play=el('button','pbtn kvplay','▶'), del=el('button','pbtn kvdel','🗑');
      t.textContent=i.name+' · '+tr('trang ','page ')+i.page+(i.at ? ' · '+new Date(i.at).toLocaleDateString(LANG==='en' ? 'en-GB' : 'vi-VN') : ''); r.dataset.k=k;
      play.setAttribute('aria-label', tr('Nghe','Play')); del.setAttribute('aria-label', tr('Xoá','Delete'));
      play.onclick=()=>{ const u=Media.voice(k); if(!u) return; if(au){ au.pause(); } au=new Audio(u); au.play().catch(()=>{}); };
      del.onclick=async()=>{ if(!confirm(tr('Xoá bản thu này?','Delete this recording?'))) return; await KidRec.del(k); draw(); };
      const btns=el('div','kvbtns'); btns.append(play, del); r.append(t, btns); box.appendChild(r); });
    const all=el('button','pbtn kvall','🗑 '+tr('Xoá hết giọng của bé','Delete all of this child\'s recordings'));
    all.onclick=async()=>{ if(!confirm(tr('Xoá hết giọng thu của bé này?','Delete all recordings of this child?'))) return; await KidRec.delAll(); draw(); }; box.appendChild(all); };
  box.appendChild(el('p','phint', tr('Giọng chỉ lưu trong máy này, mỗi bé giữ 12 bản mới nhất và 4 truyện tự kể. Không gửi đi đâu.','Recordings stay on this device; each child keeps the 12 newest and 4 stories of their own. Nothing is sent anywhere.')));
  draw(); }
function row(label, ctrl){ const r=el('div','prow'); r.append(el('div','lbl',label)); if(ctrl) r.append(ctrl); return r; }
/* GD2: nhãn cho mục lưu riêng từng bé */
const kidNoteHtml=()=>' <small>('+tr('lưu riêng từng bé','per child')+')</small>';
function selectEl(opts, val, fn){ const s=el('select'); opts.forEach(([v,t])=>{ const o=el('option',null,t); o.value=v; if(String(v)===String(val)) o.selected=true; s.appendChild(o); }); s.onchange=()=>fn(s.value); return s; }

function openParent(){
  stopAll(); Mascot.show(false);
  $('#home').hidden=true; $('#game').hidden=true; $('#parent').hidden=false;
  renderParent();
}
function closeParent(){ $('#parent').hidden=true; renderHome(); $('#home').hidden=false; Mascot.show(true); }

/* trang bố mẹ chia tab: bên trái (màn ngang) hoặc trên cùng (màn dọc) */
const PTABS = [
  {id:'prog',  ic:'📊', vi:'Bé học thế nào',      en:'Progress'},
  {id:'set',   ic:'⚙️', vi:'Cài đặt',                en:'Settings'},
  {id:'sound', ic:'🔊', vi:'Âm thanh và giọng đọc',  en:'Sound & voice'},
  {id:'time',  ic:'⏱️', vi:'Giờ chơi và nghỉ',       en:'Play time & breaks'},
  {id:'games', ic:'🎮', vi:'Trò và nội dung',        en:'Games & content'},
  {id:'media', ic:'🎬', vi:'Studio, phim và ảnh',    en:'Studio, films & photos'},
  {id:'look',  ic:'👀', vi:'Hiển thị',               en:'Display'},
  {id:'access',ic:'🤝', vi:'Hoà nhập',               en:'Inclusion'},
  {id:'data',  ic:'💾', vi:'Dữ liệu và sao lưu',     en:'Data & backup'},
  {id:'sys',   ic:'ℹ️', vi:'Thông tin và góp ý',     en:'About & feedback'}
]
let ptab='prog';
function renderParent(){
  const root=$('#pscroll'); const keepY={}; root.querySelectorAll('.ppane').forEach(p=>keepY[p.dataset.t]=p.scrollTop);
  root.innerHTML=''; root.classList.add('ptabbed');
  const nav=el('nav','pnav'), panes=el('div','ppanes'), P={};
  PTABS.forEach(t=>{
    const b=el('button','pnavb'+(t.id===ptab?' on':''),`<span class="pni">${t.ic}</span><span class="pnl">${tr(t.vi,t.en)}</span>`);
    b.onclick=()=>{ ptab=t.id; sfx.tap(); nav.querySelectorAll('.pnavb').forEach(x=>x.classList.toggle('on',x===b)); Object.values(P).forEach(p=>p.hidden=p.dataset.t!==ptab); P[ptab].scrollTop=0; };
    nav.appendChild(b);
    const p=el('div','ppane'); p.dataset.t=t.id; p.hidden=t.id!==ptab; P[t.id]=p; panes.appendChild(p);
  });
  root.append(nav, panes);
  let cur='prog', BG=null;
  /* BM1 (bản 247): ở tab 📊 mọi mục là một dòng gập (pSection) trong khối 🤝 Làm cùng con hoặc 📚 Con đã học – chạm mới mở.
     Mục mới của trang bố mẹ PHẢI đăng ký vào một khối (QUY-TAC, KY-THUAT). Giữ nguyên id cũ của mục. */
  const sec=(title, tab)=>{ if(tab) cur=tab;
    if(cur==='prog' && BG){ const ic=[...String(title)][0], grp=BM_DO.includes(ic) ? BG.do : BG.learn; return pSection(grp, title); }
    const s=el('div','psec'); s.appendChild(el('h2',null,title)); P[cur].appendChild(s); return s; };
  setTimeout(()=>{ Object.values(P).forEach(p=>{ if(keepY[p.dataset.t]) p.scrollTop=keepY[p.dataset.t]; }); bmSummaries(P.prog); },0);
  setTimeout(()=>bmSettings(P, nav),0);   // BM2: sau khi mọi mục đã vẽ

  /* bản 198: NHẮC SAO LƯU ở đầu trang bố mẹ – chưa sao lưu mà bé đã chơi ≥ 3 ngày, hoặc lần sao lưu gần nhất đã ≥ 7 ngày.
     Trên iPad, xoá biểu tượng app là mất hết dữ liệu; chỉ hiện ở trang bố mẹ, không bao giờ trên màn của bé */
  { const last=+localStorage.getItem('lastBackup')||0, days=last ? Math.floor((Date.now()-last)/86400e3) : null, used=Object.keys(stats.days||{}).length;
    if((last && days>=7) || (!last && used>=3)){
      const b=el('div','bkremind', '<span>💾 '+(last ? tr(`Đã ${days} ngày chưa sao lưu.`, `Last backup ${days} days ago.`) : tr('Chưa sao lưu lần nào.','Never backed up.'))+' '+tr('Xoá biểu tượng app hoặc đổi máy sẽ mất sao và bài bé đã học – nên sao lưu ra một file.','Deleting the app icon or changing devices loses progress – back up to a file.')+'</span>');
      const go=el('button','pbtn','💾 '+tr('Sao lưu ngay','Back up now')); go.id='bkRemindGo'; go.onclick=()=>{ const i=PTABS.findIndex(t=>t.id==='data'); if(i>=0) nav.children[i].click(); };
      b.appendChild(go); P.prog.appendChild(b); } }

  /* BM1: 3 thẻ đầu trang + 2 khối gập */
  bdStart(P.prog);   // BD2: khối 🚀 Bắt đầu (tới khi setupDone)
  bmTop(P.prog);
  BG={do:bmGroup(P.prog, 'pGrpDo', '🤝 '+tr('Làm cùng con','Do it together')), learn:bmGroup(P.prog, 'pGrpLearn', '📚 '+tr('Con đã học','What your child learned'))};
  /* báo cáo tuần */
  weeklyReport(sec('📊 '+tr(`Báo cáo tuần của ${kidCur().av} ${kidCur().name||'bé'}`, `Weekly report: ${kidCur().av} ${kidCur().name||'your child'}`)));

  /* bé tự chọn mở gì nhiều nhất trong 14 ngày (đếm trên máy, không gửi đi đâu) */
  favReport(sec('❤️ '+tr('Bé hay mở gì nhất 14 ngày qua','What your child opens most (14 days)')));

  /* gợi ý trò chuyện: một câu bố mẹ hỏi con hôm nay, dựa vào thứ bé vừa học */
  { const tp=talkPrompt(), st=sec('💬 '+tr('Hôm nay hỏi con điều gì?','What to ask today'));
    st.appendChild(el('p','phint',tr('Trẻ nhớ lâu hơn khi được kể lại điều vừa học cho người lớn nghe. Mỗi ngày một câu, hỏi lúc ăn cơm hay trước giờ ngủ.','Children remember more when they retell what they learned. One question a day, at dinner or bedtime.')));
    const q=el('p','talkq'); q.textContent='“'+tp.text+'”'; q.dataset.src=tp.src; st.appendChild(q);
    st.append(row(tr('Hiện câu gợi ý hỏi con ngay sau mỗi lượt và mỗi truyện','Show a question to ask after each round and story')+kidNoteHtml(), switchEl(settings.talkTips!==false, v=>{ settings.talkTips=v; saveSettings(); })));
    st.append(row(tr('Gấu hỏi bé một câu giữa truyện (bé trả lời bằng lời, không chấm điểm)','Bear asks one question mid-story (spoken answer, no scoring)')+kidNoteHtml(), switchEl(settings.storyAsk!==false, v=>{ settings.storyAsk=v; saveSettings(); })));
    st.append(row(tr('Kể chuyện có giọng nhân vật, chỗ nghỉ hồi hộp và tiếng động nhỏ (tắt thì đọc đều)','Tell stories with character voices, pauses and small sounds (off = plain reading)')+kidNoteHtml(), switchEl(settings.storyTell!==false, v=>{ settings.storyTell=v; saveSettings(); }))); }

  /* 🎤 bản 237 (HT1): cách chơi tay cùng bé khi hát đồng dao – để trong trang bố mẹ, không popup lúc bé chơi */
  { const sh=sec('🎤 '+tr('Hát đồng dao cùng con','Sing folk rhymes together')); sh.id='pSingTips';
    sh.appendChild(el('p','phint',tr('Trong Âm nhạc → Việt Nam, bài đồng dao có lời chạy theo nhạc. Vài bài có trò chơi tay, bố mẹ chơi cùng con thế này:','In Music → Vietnam, folk rhymes show running lyrics. Some have hand games you can play together:')));
    SING_TIPS.forEach(([n,t])=>sh.appendChild(row('<b>'+n+'</b>', el('span','phint',t))));
    /* bản 240 (HT2): bài mới có lời dân gian đang chờ bố mẹ / chủ dự án duyệt (đồng dao nhiều dị bản) */
    const rv=SONG_LIB.filter(x=>x.review==='cho-duyet'); if(rv.length){ const p=el('p','phint psingrev'); p.textContent=tr('📝 Lời đang chờ duyệt (đồng dao chọn dị bản ngắn; bài mới do app viết lời): ','📝 Lyrics awaiting review: ')+rv.map(x=>x.vi).join(', '); sh.appendChild(p); } }
  /* 🧮 DL3 (bản 306): đếm và đoán với đồ thật. CHỜ DUYỆT */
  { const sh=sec('🧮 '+tr('Đếm và đoán cùng con','Count and guess together')); sh.id='pCountGuess';
    sh.appendChild(el('p','phint',tr('Với bé 4–6 tuổi, làm bằng đồ thật tốt hơn làm trên máy. Làm rồi có thể ghi vào 📊 Bé làm biểu đồ → Hỏi cả nhà, hoặc 🎒 Đoán rồi thử → Tung đồ thật.','For ages 4–6, real things work better than a screen. You can record results in 📊 My charts → Ask the family, or 🎒 Guess and try → Real things.')));
    [[tr('Đếm xe qua cửa','Count cars'),tr('Mỗi xe gạch một vạch, đủ 5 thì gạch chéo. Hỏi: "Xe nào nhiều hơn? Hơn mấy?"','One mark per car, cross every fifth. Ask: "Which had more? How many more?"')],[tr('Xếp tất theo màu','Sort socks'),tr('Mỗi màu một hàng, các chiếc thẳng nhau. Con nhìn xem hàng nào dài nhất.','One row per colour, lined up. Which row is longest?')],[tr('Túi khoai và cà rốt','Potatoes and carrots'),tr('Bỏ vào túi 5 củ khoai, 1 củ cà rốt. Con đoán, nhắm mắt lấy một củ, rồi bỏ lại và thử nữa.','Put 5 potatoes and 1 carrot in a bag. Guess, take one without looking, put it back, try again.')],[tr('Hỏi lúc đi đường','On the way'),tr('"Lát nữa có thể gặp xe buýt không? Chắc chắn, có thể hay không thể?"','"Might we see a bus? Certain, possible or impossible?"')]].forEach(([n,t])=>sh.appendChild(row('<b>'+n+'</b>', el('span','phint',t))));
    /* UL3 (bản 309): ước lượng cùng con */
    [[tr('Đoán số cam','Guess the oranges'),tr('Con đoán túi cam có mấy quả, rồi đổ ra đếm theo nhóm 10.','Guess how many oranges, then count them in tens.')],[tr('Đoán tổng tiền','Guess the total'),tr('Trước khi tính tiền, cả nhà cùng đoán hết khoảng bao nhiêu.','Before paying, guess about how much it will be.')],[tr('Đoán số bước','Guess the steps'),tr('Từ cửa tới cổng khoảng mấy bước? Đoán rồi đi thử.','About how many steps from the door to the gate? Guess, then walk it.')]].forEach(([n,t])=>sh.appendChild(row('<b>'+n+'</b>', el('span','phint',t))));
    sh.appendChild(el('p','phint','📝 '+tr('Lời gợi ý đang chờ duyệt.','Wording awaiting review.'))); }
  /* 👂 bản 243 (GC5b): vùng của bé (chỉ đổi thứ tự luyện) + nghe thử các cặp dễ lẫn – cặp nào giọng đọc nghe như nhau thì bỏ (lưu theo bé) */
  if(typeof VI_LISTEN!=='undefined'){ const sh=sec('👂 '+tr('Nghe – chọn tiếng Việt','Vietnamese listening pairs')); sh.id='pViListen';
    sh.appendChild(el('p','phint',tr('Con hay nhầm cặp nào tuỳ giọng vùng. Chọn vùng thì app cho luyện trước các cặp hay lẫn ở vùng đó (6/10 lượt), không ẩn bài nào. Theo kinh nghiệm dạy học, chưa có số liệu so sánh.','Pick your region to practise its common mix-ups first. Nothing is hidden.')));
    const rg=el('div','pviregion'), cur=()=>store.get('viRegion','');
    const paint=()=>rg.querySelectorAll('button').forEach(b=>b.classList.toggle('on', b.dataset.r===cur()));
    ['bac','trung','nam',''].forEach(r=>{ const b=el('button','pbtn', VI_REGION_NAME[r]); b.dataset.r=r; b.onclick=()=>{ store.set('viRegion', r); paint(); }; rg.appendChild(b); });
    paint(); sh.appendChild(row(tr('Vùng của con','Region'), rg));
    sh.appendChild(el('p','phint',tr('Nghe thử trên máy này: cặp nào giọng đọc nghe giống hệt nhau thì bật "Bỏ" để không đưa vào bài nghe.','Test on this device: switch off any pair that sounds identical.')));
    const off=()=>store.get('viListenOff',[])||[];
    VI_LISTEN.forEach(S=>{ const box=el('details','pvilist'); box.appendChild(el('summary',null,'<b>'+S.vi+'</b>'));
      S.pairs.slice(0,10).forEach(p=>{ const k=ViListen.pairKey(p), hear=el('button','pbtn','▶ '+p[0]+' – '+p[2]);
        hear.onclick=async()=>{ unlockAudio(); stopSpeech(); await speakText(p[0],'vi'); await new Promise(r=>setTimeout(r,500)); await speakText(p[2],'vi'); };
        const r=el('div','prow pvipair'), sw=switchEl(off().includes(k), v=>{ const o=off().filter(x=>x!==k); if(v) o.push(k); store.set('viListenOff', o); }); sw.setAttribute('aria-label', tr('Bỏ cặp ','Skip pair ')+k); r.append(hear, el('span','lbl',tr('Bỏ','Skip')), sw); box.appendChild(r); });
      sh.appendChild(box); }); }
  /* 🏎️ bản 246 (GC4a): cờ số hai người – số ván tuần này (bé không thấy) + micro tuỳ chọn (không ghi âm) */
  if(typeof NumBoard!=='undefined'){ const sh=sec('🏎️ '+tr('Cờ số cùng bạn cáo','Number board game')); sh.id='pNumBoard';
    const w=NumBoard.recent(7);
    sh.appendChild(el('p','phint',tr(`Cờ số tuần này: ${w.games} ván (${w.days} ngày). Trò Đua xe ở mầm non: bé và bạn cáo lần lượt đi, bé đọc số ô mình tới. Chơi vài ván mỗi tuần giúp con hiểu số lớn nhỏ trên đường thẳng.`,`This week: ${w.games} games on ${w.days} days.`)));
    sh.appendChild(row(tr('Đua xe: nghe bé đọc số (micro, không lưu)','Race: listen for my child reading the number (mic, nothing saved)')+kidNoteHtml(), switchEl(store.get('raceMic',false)===true, v=>store.set('raceMic', !!v)))); }
  /* 🚦 bản 242 (TX4): an toàn giao thông – tóm tắt Luật 36/2024 cho bố mẹ (không ghi mức phạt; lời CHỜ DUYỆT) */
  /* MA1 (bản 252): 👀 Mắt và tư thế – 6 ý cho bố mẹ (CHỜ DUYỆT). Không dùng chữ "chống cận" */
  { const sh=sec('👀 '+tr('Mắt và tư thế','Eyes and posture')); sh.id='pEyes'; const ul=el('ul','pexlist');
    EYE_TIPS.forEach(([i,vi,en])=>ul.appendChild(el('li',null,`${i} ${tr(vi,en)}`))); sh.appendChild(ul);
    sh.appendChild(el('p','phint',tr('📝 Lời gợi ý đang chờ duyệt.','📝 Awaiting review.'))); }
  /* KH1 (bản 251): thí nghiệm bé đã bấm "Lưu cho bố mẹ" – làm thật ở nhà cùng con */
  /* CN1 (bản 264): 🤝 Chơi cùng con – cách hỏi PEER/CROWD, để con dẫn, trò hợp chơi cùng */
  { const sh=sec('🤝 '+tr('Chơi cùng con','Play together')); sh.id='pCoPlay'; const ul=el('ul','pexlist');
    [['Bật nút 👨‍👧 ở thanh trên trò Toán, Tiếng Việt, Tiếng Anh, Khoa học: giọng không tự đọc đề, bố mẹ đọc cùng con; có thẻ gợi ý câu hỏi.','Turn on 👨‍👧 in Maths, Vietnamese, English and Science: the voice stops reading questions so you read together; a card suggests what to ask.'],
     ['Hỏi theo vòng: gợi con nói → khen và nói lại dài hơn → hỏi thêm → để con nhắc lại.','Ask in a loop: prompt → praise and expand → ask more → let your child repeat.'],
     ['Hỏi đủ kiểu: điền tiếp câu, nhớ lại, hỏi mở ("vì sao?"), hỏi ai/cái gì/ở đâu, và nối với đời sống ("ở nhà mình có không?").','Mix question types: finish the sentence, recall, open "why?", who/what/where, and link to real life ("do we have one at home?").'],
     ['Để con dẫn: con chọn trò, con làm "người chỉ" trong chế độ 🔁 Hai vai, bố mẹ làm "người làm".','Let your child lead: they pick the game and act as the guide in 🔁 Two roles while you answer.'],
     ['Chơi Ô ăn quan cùng con (cửa Trò chơi, nút ☰ → Hai người), hỏi: "Nếu con rải ô này thì hạt cuối rơi vào đâu?" Khi con buồn vì ít hạt hơn, nói "Tiếc nhỉ" trước, rồi mới rủ chơi lại. Ngoài sân thì vẽ bàn bằng phấn, nhặt sỏi làm hạt. Chơi một mình thì Gấu tự đi dễ hơn hay khó hơn theo con.','Play Mandarin squares together (Games, ☰ → Two players) and ask "Where will the last seed land?" If your child is upset at having fewer, say "Aw, that is a pity" first, then offer another go. Outdoors, draw the board in chalk and use pebbles. In solo play, Bear gets easier or harder to suit your child.'],
     ['Đọc truyện xong, hỏi thêm “vì sao?” và “chỗ nào trong truyện cho con biết?”. Với bé khoảng 4 tuổi, trò chuyện và học từ mới quan trọng hơn hỏi nhiều câu khó; con chưa trả lời được thì bố mẹ nói đáp án rồi đọc tiếp.','After a story, ask “why?” and “which part tells you?”. Around age 4, chatting and learning new words matter more than many hard questions; if your child cannot answer, say it yourself and read on.'],
     ['Chơi hình khối bằng đồ thật: gấp giấy cắt hoa thật với con; xếp vài món đồ chơi giữa bàn rồi hỏi “Mẹ ngồi đây thấy gì?”; hay dùng các từ trên, dưới, đối diện, bên trái của con. Đồ thật giúp con nhiều hơn màn hình. Đây là kỹ năng đáng tập và vui, không hứa con sẽ giỏi toán hơn.','Play with real shapes: fold and cut real paper together; put toys on the table and ask “What do I see from here?”; use words like above, below, opposite, on your left. Real objects help more than screens. It is a fun skill worth practising, not a promise of better maths.'],
     ['Làm ba hũ thật ở nhà: tiêu, để dành, chia sẻ. Khi con có tiền lì xì hay tiền tiêu vặt, bố mẹ cùng con bàn xem mỗi hũ bỏ bao nhiêu, rồi để con tự bỏ vào. Tiền trong app chỉ là giả vờ, app không giữ số dư.','Make three real jars at home: spend, save and share. When your child gets money, talk together about how much goes in each jar, then let them do it. Money in the app is pretend and is never kept.'],
     ['Con chơi Nghề quanh em xong, bố mẹ kể: “Bố mẹ làm nghề gì? Một ngày làm việc thế nào?” Nghề nào con trai, con gái cũng làm được.','After Jobs around me, tell your child about your own job and your day. Every job is for girls and boys.'],
     ['Trò hợp chơi cùng: Hai bạn qua suối, Cờ số, đọc truyện và Giờ đi ngủ.','Good games to share: river crossing, number board game, stories and Bedtime.']]
      .forEach(x=>ul.appendChild(el('li', null, tr(x[0], x[1])))); sh.appendChild(ul);
    /* KN1 (bản 368): dãy mặt bé tự chọn trong 14 ngày, không nhận xét */
    if(typeof LifeFeel==='object' && LifeFeel.recent().length){ const p=el('div'); p.id='pFeel'; p.append(el('p',null,tr('Cảm xúc 14 ngày gần đây (con tự chọn):','Feelings in the last 14 days (picked by your child):'))); const r=el('div','pfeel'); LifeFeel.recent().forEach(x=>{ const f=LifeFeel.F[x.k]; r.appendChild(el('span',null,`<b>${f[0]}</b><small>${+x.d.slice(8)}/${+x.d.slice(5,7)}</small>`)).title=tr(f[1],f[2]); }); p.appendChild(r); sh.appendChild(p); }
    const sw=switchEl(!!store.get('coPlay', false), v=>store.set('coPlay', v)); sh.appendChild(row(tr('Bật chơi cùng con cho bé này','Play together on for this child')+kidNoteHtml(), sw)); }
  /* VT3 (bản 290): 3 từ con gặp gần đây; chưa có thì ẩn – CHỜ DUYỆT */
  if(typeof ViVocab==='object' && ViVocab.week().length){ const sh=sec('🌱 '+tr('Từ của tuần','Words of the week')); sh.id='pWords'; sh.appendChild(el('p', null, tr('Bố mẹ dùng các từ này lúc ăn cơm hay đi đường, con sẽ nhớ lâu.','Use these words at meals or on the way; your child will remember them longer.')));
    const ul=el('ul','pexlist'); ViVocab.week().forEach(x=>ul.appendChild(el('li', null, `${x.ic} <b>${x.w}</b>: ${x.nghia}.<br>💬 “${x.hoi}”`))); sh.appendChild(ul); sh.appendChild(el('p','phint',tr('📝 Lời gợi ý đang chờ duyệt.','📝 Awaiting review.'))); }
  /* NT3 (bản 289): 6 trò không màn hình – CHỜ DUYỆT */
  { const sh=sec('🧩 '+tr('Tập trung và ghi nhớ','Focus and memory')); sh.id='pFocus';
    sh.appendChild(el('p', null, tr('Các trò này giúp con tập đúng kỹ năng đó. Chưa có bằng chứng chắc chắn rằng con sẽ giỏi hơn ở việc khác.','These games practise exactly these skills. There is no firm evidence that they make children better at other things.')));
    const ul=el('ul','pexlist');
    [['Đèn xanh, đèn đỏ: xanh thì chạy, đỏ thì đứng im.','Red light, green light: run on green, freeze on red.'],['“Bố bảo, mẹ bảo”: chỉ làm khi nghe đủ câu “bố bảo”.','“Dad says, Mum says”: only move when you hear it.'],
     ['Xếp tất theo màu, rồi đổi sang xếp theo cỡ.','Sort socks by colour, then switch to size.'],['Nối dài danh sách đi chợ: mỗi người nhắc lại rồi thêm một món.','Shopping list chain: repeat the list and add one thing.'],
     ['Nấu ăn theo 3 bước: nói cả 3 bước rồi để con tự làm.','Cook in 3 steps: say all three, then let your child do them.'],['Nhảy theo nhạc, nhạc dừng thì đứng hình.','Dance, and freeze when the music stops.']].forEach(x=>ul.appendChild(el('li', null, tr(x[0], x[1])))); sh.appendChild(ul);
    sh.appendChild(el('p', null, tr('Mẹo: chọn mức khó vừa đủ, để con làm người ra luật, và bớt nhắc dần.','Tips: keep it just hard enough, let your child set the rules, and prompt less over time.')));
    sh.appendChild(el('p','phint',tr('📝 Lời gợi ý đang chờ duyệt.','📝 Awaiting review.'))); }
  if(typeof LabHome==='object'){ const sh=sec('🔬 '+tr('Thí nghiệm làm cùng con','Experiments to try together')); sh.id='pLabHome'; const L=LabHome.list();
    if(!L.length) sh.appendChild(el('p','phint',tr('Chưa có. Trong trò 🔦 Ánh sáng và bóng (cửa Khám phá), bé chạm "Lưu cho bố mẹ" ở bước Làm thật ở nhà thì thí nghiệm hiện ở đây.','Nothing yet. In 🔦 Light and shadow, your child can tap "Save for my grown-up".')));
    L.forEach(H=>{ const c=el('div','lb-pcard'); c.innerHTML=`<b>${H.ic} ${H.title}</b><div class="psmall">${tr('Cần có','You need')}: ${(H.items||[]).join(', ')}</div><ol>${(H.steps||[]).map(x=>`<li>${x}</li>`).join('')}</ol><div class="psmall">🛡️ ${H.safe||''}</div>`; sh.appendChild(c); }); }
  { const sh=sec('🚦 '+tr('Đi đường an toàn cùng con','Road safety with your child')); sh.id='pStreet';
    sh.appendChild(el('p','phint',tr('Trò "Đường phố của bé" (cửa Khám phá) tập 5 việc: đội mũ và cài quai, ngồi sau xe máy, ngồi ô tô, qua đường cùng người lớn, biển báo. Theo Luật Trật tự, an toàn giao thông đường bộ 2024 (Luật 36/2024/QH15):','The "Street safety" game practises 5 things. Under Viet Nam\'s 2024 Road Traffic Order and Safety Law (36/2024/QH15):')));
    [[tr('Ô tô (Điều 10 khoản 3)','Cars (Art. 10.3)'), tr('Trẻ dưới 10 tuổi và cao dưới 1,35 m không ngồi cùng hàng ghế người lái (trừ xe chỉ có một hàng ghế). Người lái phải dùng thiết bị an toàn phù hợp cho trẻ (ghế trẻ em, dây an toàn).','Children under 10 and under 1.35 m must not sit in the driver\'s row (except single-row cars); use a suitable child restraint.')],
     [tr('Mũ bảo hiểm (Điều 33)','Helmets (Art. 33)'), tr('Trẻ từ đủ 6 tuổi trở lên ngồi xe máy, xe gắn máy phải đội mũ bảo hiểm và cài quai đúng quy cách. Bé nhỏ hơn vẫn nên đội mũ vừa cỡ.','Children aged 6 and over on motorbikes must wear a helmet with the strap buckled. Younger children should still wear a fitted helmet.')],
     [tr('Qua đường','Crossing'), tr('Trẻ nhỏ chưa đoán đúng tốc độ xe. Luôn nắm tay con khi qua đường, đi ở vạch kẻ, khi đèn người đi bộ xanh.','Young children cannot judge traffic speed. Always hold hands, use the zebra crossing on the green walking light.')]
    ].forEach(([n,t])=>sh.appendChild(row('<b>'+n+'</b>', el('span','phint',t))));
    sh.appendChild(el('p','phint',tr('📝 Lời tóm tắt đang chờ duyệt.','📝 Summary awaiting review.'))); }
  /* lộ trình Học tiếp: mỗi môn theo lớp đã vững bao nhiêu chủ đề (KL1: môn hợp lớp – fitGames; 4 môn này hợp mọi lớp nên luôn đủ) */
  { const rows=Object.keys(PATH_BANKS).filter(g=>GAMES[g] && fitGames().includes(g)).map(g=>{ const ts=Path.topics(g), gr=Path.grade(g); if(!ts.length) return null;
      const n=ts.filter(t=>t.solid).length, nx=ts.find(t=>!t.solid), G=GAMES[g];
      const r=el('div','pathrow',`<b>${G.ic} ${tr(G.vi,G.en)} · ${gr==='mn'?tr('Mầm non','Preschool'):tr('lớp ','grade ')+gr}</b><span class="pathbar"><i style="width:${Math.round(n/ts.length*100)}%"></i></span><span class="pathn">${tr('vững','solid')} ${n}/${ts.length}</span><span class="pathnx">${nx ? tr('Tiếp theo: ','Next: ')+Path.esc(nx.topic) : tr('Đã vững hết!','All solid!')}</span>`);
      /* từng chủ đề: tỉ lệ đúng ngay lần đầu (30 ngày) */
      const det=el('details','pathdet'); det.appendChild(el('summary',null,tr('Xem từng chủ đề','Show each topic')));
      ts.forEach(t=>{ const nq=t.ok+t.bad, pc=nq ? Math.round(t.rate*100)+'%' : '–', lab={new:tr('chưa làm','not started'), learning:tr('đang học','learning'), hard:tr('cần luyện lại','needs practice'), solid:tr('đã vững','solid')}[t.level];
        const li=el('div','pathtopic lv-'+t.level, `<span class="pt-n">${Path.esc(t.topic)}</span><span class="pt-p">${pc}</span><span class="pt-c">${nq ? tr(`${t.ok}/${nq} câu`, `${t.ok}/${nq}`) : ''}</span><span class="pt-l">${lab}</span>`); det.appendChild(li); });
      r.appendChild(det);
      return r; }).filter(Boolean);
    if(rows.length){ const sp=sec('🧭 '+tr('Lộ trình học (nút Học tiếp)','Learning path (Keep learning button)'));
      sp.appendChild(el('p','phint',tr('Nút ▶️ Học tiếp ở màn hình chính tự chọn bài: ôn câu tới hạn, luyện chủ đề bé hay sai, rồi đi lần lượt các chủ đề. Bài tự điều chỉnh theo tỉ lệ bé đúng ngay lần đầu trong 30 ngày: 4 câu đầu đúng cả hoặc đúng từ 90% (từ 6 câu) là "vững" và được đi tiếp; đúng 75–90% là vừa sức, luyện đủ 12 câu; dưới 75% thì hôm sau luyện lại.',
        'The ▶️ Keep learning button picks the next lesson: due reviews, weak topics, then each topic in order. It adapts to first-try accuracy over 30 days: 4 right in a row or 90%+ (6+ answers) is "solid"; 75–90% is the sweet spot (12 answers); below 75% comes back the next day.')));
      rows.forEach(r=>sp.appendChild(r)); } }

  /* bản 231 (GC5a): Tiếng Việt lớp 1 – con đang học tới bài nào (lưu theo bé). Chỉ chọn mặc định: 70% câu vần, âm đầu lấy từ 10 bài gần đây, bài sau vẫn ra – không khoá */
  if(typeof VI_SEQ!=='undefined'){ const sv=sec('📚 '+tr('Tiếng Việt lớp 1: bài đang học','Vietnamese grade 1: current lesson'));
    sv.appendChild(el('p','phint',tr('Theo thứ tự 83 bài sách Kết nối tri thức. Chưa chọn thì app đoán theo ngày (từ 5/9, khoảng 5 bài một tuần). Câu hỏi vần và âm đầu ưu tiên các bài gần đây; bé vẫn gặp và chọn được mọi bài.',
      'Follows the 83 lessons of the Vietnamese grade 1 textbook. If not set, the app guesses from the date. Questions favour recent lessons; every lesson stays open.')));
    const s=selectEl(VI_SEQ.map(L=>[L.bai, viBaiName(L.bai)]), viBaiCur(), v=>{ store.set('viBai', +v); }); s.id='viBaiSel';
    sv.append(row(tr('Con đang học tới','Currently at')+kidNoteHtml(), s));
    if(typeof ViBook==='object'){ const R=ViBook.read3(), p=el('p','phint'); p.id='viBookSeen'; p.textContent=R.length ? tr('Sách nhỏ con đã tự đọc: ','Little books read alone: ')+R.map(b=>b.vi+' (bài '+b.bai+')').join(', ')+'.' : tr('Sách nhỏ theo bài: Kể chuyện → Bé tự đọc → 📗 Theo bài. Con chưa tự đọc cuốn nào.','Little books: Stories → I read myself → 📗 By lesson. None read alone yet.'); sv.appendChild(p); }
    if(typeof ViReread==='object') ViReread.parent(sv); }

  /* thời gian */
  const st=sec('⏱️ '+tr('Giới hạn giờ chơi mỗi ngày','Daily screen time'),'time');
  st.append(row(tr(`Hôm nay bé đã chơi: <b>${Math.round(usedToday()/60)} phút</b>`, `Played today: <b>${Math.round(usedToday()/60)} min</b>`)));
  st.append(row(tr('Giới hạn mỗi ngày','Daily limit')+kidNoteHtml(), selectEl([[0,tr('Không giới hạn','No limit')],[10,'10'],[15,'15'],[20,'20'],[30,'30'],[45,'45'],[60,'60'],[90,'90']].map(([v,t])=>[v, v?t+tr(' phút',' min'):t]),
    settings.limitMin, v=>{ settings.limitMin=+v; saveSettings(); })));
  st.append(row(tr('Gấu nhắc bé nghỉ sau khi chơi liền','Bear suggests a break after')+kidNoteHtml(), selectEl([[0,tr('Không nhắc','Off')],[10,'10'],[15,'15'],[20,'20'],[30,'30'],[45,'45']].map(([v,t])=>[v, v?t+tr(' phút',' min'):t]),
    Rest.mins(), v=>{ settings.breakMin=+v; saveSettings(); })));
  st.append(row(tr('Hiện kỷ lục của bé (số lần đúng nhiều nhất, số bước ít nhất)','Show personal bests (most correct, fewest moves)'), switchEl(settings.records!==false, v=>{ settings.records=v; saveSettings(); })));
  /* MA1: gợi ý số phút theo tuổi – chỉ đặt khi bố mẹ bấm, cho bé đang chọn (không đổi mặc định) */
  { const lv=typeof levelNum==='function' ? levelNum() : 0, g=eyeSuggest(lv), b=el('button','pbtn','👀 '+tr('Dùng gợi ý','Use suggestion')); b.id='eyeSuggestBtn';
    b.onclick=()=>{ sfx.tap(); settings.breakMin=g.brk; saveSettings(); renderParent(); };
    st.append(row(tr(`Gợi ý cho ${lv<=0?'bé mầm non':lv<=5?'bé lớp 1–5':'bé lớn'}: ${g.text}`,`Suggested: ${g.en}`)+kidNoteHtml(), b));
    const go=el('button','pbtn','👀 '+tr('Mắt và tư thế','Eyes and posture')); go.id='eyeGoBtn';
    go.onclick=()=>{ const i=PTABS.findIndex(t=>t.id==='prog'); if(i>=0) nav.children[i].click(); const d=document.getElementById('pEyes'); if(d){ d.open=true; setTimeout(()=>{ try{ d.scrollIntoView({block:'start'}); }catch(e){} }, 60); } };
    st.append(row(tr('Ra ngoài trời, máy cách mắt, giá dựng iPad, giờ ngủ…','Outdoors, distance, stand, bedtime…'), go)); }
  /* MA2: 🌙 buổi tối dịu – bố mẹ bật, đặt giờ ngủ (theo bé) */
  if(typeof Eve==='object'){
    st.append(row(tr('🌙 Buổi tối dịu <small>(từ 1 giờ trước giờ ngủ: màu ấm, tắt nhạc nền, gợi ý ô Giờ đi ngủ; không khoá trò nào)</small>','🌙 Calm evening <small>(from 1 hour before bedtime: warm colours, no music, bedtime tile hint)</small>')+kidNoteHtml(), switchEl(Eve.on(), v=>{ store.set('eveOn', !!v); Eve.apply(); })));
    const bt=selectEl(['19:30','20:00','20:30','21:00','21:30','22:00'].map(x=>[x,x]), Eve.bed(), v=>{ store.set('bedTime', v); Eve.apply(); }); bt.id='bedTimeSel';
    st.append(row(tr('Giờ ngủ của bé','Bedtime')+kidNoteHtml(), bt));
    /* GN2: gợi ý giờ đi ngủ theo giờ dậy; chỉ đổi khi bố mẹ bấm – lời CHỜ DUYỆT */
    const wk=['05:30','06:00','06:30','07:00','07:30'], lv=levelNum(), w0=wk.includes(store.get('wakeTime','06:30')) ? store.get('wakeTime','06:30') : '06:30', T=SleepTip.calc(w0, lv), [na,nb]=SleepTip.need(lv);
    const wr=el('div','evwake'), use=el('button','pbtn', tr(`Dùng giờ này: ${T.use}`,`Use ${T.use}`)); use.id='pSleepUse'; use.onclick=()=>{ sfx.tap(); store.set('bedTime', T.use); Eve.apply(); renderParent(); };
    const ws=selectEl(wk.map(x=>[x,x]), w0, v=>{ store.set('wakeTime', v); renderParent(); }); ws.id='pWake'; wr.append(ws, use);
    st.append(row(tr(`Giờ bé dậy <small id="pSleepTip">(bé nên đi ngủ trong khoảng ${T.early} – ${T.late}; trẻ ${lv<=0?'3–5':lv<=6?'6–12':'13–18'} tuổi cần ngủ ${na}–${nb} giờ mỗi ngày${lv<=0?', tính cả ngủ trưa':''}, theo Viện Y học Giấc ngủ Hoa Kỳ – AASM${lv<=0?'. Đã tính 1 giờ ngủ trưa; hôm nào bé không ngủ trưa thì cho ngủ sớm hơn khoảng 1 giờ':''})</small>`,`Wake-up time <small id="pSleepTip">(bedtime between ${T.early} and ${T.late}; children aged ${lv<=0?'3–5':lv<=6?'6–12':'13–18'} need ${na}–${nb} hours a day${lv<=0?', naps included':''}, says the AASM${lv<=0?'. This assumes a 1-hour nap; with no nap, make bedtime about 1 hour earlier':''})</small>`)+kidNoteHtml(), wr));
    const es=EveSteps.editor(), esw=switchEl(EveSteps.list().length>0, on=>{ store.set('eveSteps', on ? EveSteps.DEF.slice() : []); EveSteps.redraw(); }); esw.id='pEveOn';
    st.append(row(tr('🛁 Dải việc buổi tối <small>(hiện ở đầu trang Giờ đi ngủ; chọn 3–5 việc, ⬅️ để đổi thứ tự; con chạm việc đã làm, không chặn gì)</small>','🛁 Evening steps <small>(top of the Bedtime page; pick 3–5 steps, ⬅️ to reorder; nothing is blocked)</small>')+kidNoteHtml(), esw), es);
    const tip=el('ul','evtips'); tip.id='pEveTips'; [['Mỗi tối làm các việc theo cùng một thứ tự.','Do the steps in the same order every night.'],['Nên tắt màn hình 1 giờ trước giờ ngủ. Sách giấy bố mẹ đọc là tốt nhất.','Turn screens off an hour before bed. A paper book read by a parent is best.'],['Nếu dùng app thì đặt máy úp xuống hoặc xa giường, chỉ nghe tiếng.','If you use the app, put the device face down or away from the bed and just listen.']].forEach(x=>tip.appendChild(el('li',null,tr(x[0],x[1])))); st.append(tip); }
  st.appendChild(el('p','phint',tr('Gấu chỉ gợi ý nghỉ ở chỗ dừng tự nhiên (hết lượt, hết truyện) và gợi ý một việc ngoài màn hình. Bé chọn nghỉ hay chơi thêm, không bị khoá.','The bear only suggests a break at natural stopping points and offers an off-screen idea. Nothing is locked.')));
  const more=el('button','pbtn','➕ '+tr('Cho chơi thêm 10 phút hôm nay','Allow 10 more minutes today'));
  more.onclick=()=>{ const k=todayKey(); stats.bonus[k]=(stats.bonus[k]||0)+10; saveStats(); more.textContent='✅ '+tr('Đã thêm 10 phút','Added 10 minutes'); };
  st.append(row('', more));
  // 7 ngày
  const bars=el('div','bars'); const days=[...Array(7)].map((_,i)=>{ const d=new Date(); d.setDate(d.getDate()-6+i); return d; });
  const mx=Math.max(60, ...days.map(d=>stats.days[todayKey(d)]||0));
  days.forEach(d=>{ const v=stats.days[todayKey(d)]||0; const c=el('div','barc',`<span>${Math.round(v/60)}′</span><i style="height:${Math.max(3,v/mx*100)}px"></i><span>${d.getDate()}/${d.getMonth()+1}</span>`); bars.appendChild(c); });
  st.append(bars);

  /* sao lưu & khôi phục */
  backupSection(sec('💾 '+tr('Sao lưu & chuyển máy','Backup & move to another device'),'data'));
  if(typeof KidRec==='object') kidVoiceSection(sec('🎤 '+tr('Giọng của bé','Your child\'s voice'),'data'));   // bản 284 (KC1)

  /* trò chơi */
  /* VD1 (bản 350): 🏃 Vận động – khuyến nghị WHO, an toàn, ra ngoài trời – CHỜ DUYỆT */
  { const sh=sec('🏃 '+tr('Vận động','Moving'),'time'); sh.id='pMove'; const ul=el('ul','pexlist');
    [['Tổ chức Y tế Thế giới khuyên: trẻ 3–4 tuổi vận động ít nhất 180 phút mỗi ngày, tính cả đi lại và chơi; từ 5 tuổi, trung bình 60 phút vận động vừa đến mạnh mỗi ngày.','WHO advice: ages 3–4, at least 180 minutes of activity a day including play; from age 5, an average of 60 minutes a day of moderate to vigorous activity.'],
     ['Ra ngoài trời là tốt nhất: chạy, đá bóng, đi xe đạp, chơi ở sân. Trò Bé vận động chỉ để thêm vào những lúc phải ở trong nhà.','Outdoors is best: running, football, cycling. The Let\'s move game is an extra for indoor days.'],
     ['Dọn chỗ trống quanh con, trải thảm chống trượt, con đi chân trần hoặc giày. Không nhảy trên giường, ghế.','Clear the space, use a non-slip mat, bare feet or shoes. No jumping on beds or chairs.'],
     ['Đặt iPad vững, thấp hơn tầm mắt con một chút. Neo tủ và ti vi vào tường.','Stand the iPad firmly, a little below eye level. Fix cupboards and TVs to the wall.'],
     ['Không cho con trồng chuối, uốn cong lưng ra sau hay đứng bằng đầu khi không có người dạy.','No headstands, handstands or deep back bends without a trained teacher.'],
     ['Con mệt, đau hay chóng mặt thì dừng. Con có bệnh thì hỏi bác sĩ trước.','Stop if your child is tired, in pain or dizzy. Ask a doctor first if they have a health condition.']].forEach(x=>ul.appendChild(el('li', null, tr(x[0], x[1])))); sh.appendChild(ul);
    { const b=el('button','pbtn','👨‍👧 '+tr('Mở','Open')); b.id='pFolkBtn'; b.onclick=()=>{ sfx.tap(); closeParent(); VdMove.openFolk(); }; sh.appendChild(row(tr('5 trò dân gian chơi cùng con: lò cò, kéo co bằng khăn, mèo đuổi chuột, bịt mắt bắt dê, dung dăng dung dẻ','Five folk games to play together'), b)); }
    sh.appendChild(row(tr('Gợi ý vận động khi nghỉ','Suggest moving at break time')+kidNoteHtml(), switchEl(store.get('moveRest', true)!==false, v=>store.set('moveRest', !!v))));
    sh.appendChild(row(tr('Đếm động tác bằng camera <small>(ngồi xổm, bật nhảy; chạy trên máy, không lưu hình hay số đếm)</small>','Count moves with the camera <small>(squats, jumps; on device, nothing saved)</small>')+kidNoteHtml(), switchEl(store.get('movePose', false)===true, v=>store.set('movePose', !!v))));
    sh.appendChild(el('p','phint',tr('Lần đầu dùng Đếm động tác cần mạng để tải khoảng 20 MB. Máy chạy chậm thì app tự tắt phần đếm, con vẫn tập theo bạn làm mẫu.','The first use needs the internet for about 20 MB. On slow devices counting turns itself off.')));
    sh.appendChild(el('p','phint',tr('Nút hiện trong bong bóng nhắc nghỉ của Gấu (đặt giờ nhắc ở mục Giới hạn giờ chơi). 📝 Lời gợi ý đang chờ duyệt.','The button appears in Bear\'s break bubble. 📝 Awaiting review.'))); }
  const sg=sec('🎮 '+tr('Trò chơi hiện cho bé','Games shown to the child'),'games');
  sg.appendChild(el('p','phint',tr('Chạm để bật / tắt. Kéo ☰ hoặc bấm ⬆️⬇️ để đổi chỗ, kéo trò sang cửa khác để chuyển. Bé thấy thứ tự này ở màn hình chính.',
    'Tap to show / hide. Drag ☰ or use ⬆️⬇️ to reorder; drag a game onto another door to move it. Your child sees this order on the home screen.')));
  homeArrange(sg);

  /* âm thanh & giao diện */
  /* BM2 (bản 248): cài đặt chia nhóm theo việc của bố mẹ – mỗi nhóm một tab, dưới 15 mục; tab ⚙️ Cài đặt là tổng quan + ô tìm */
  if(typeof Deeds==='object'){ const sd=sec('🌳 '+tr('Vườn việc tốt','Kindness garden'),'games'); sd.id='pDeeds'; Deeds.parent(sd, row); }   // bản 358 (DD4, TR4)
  const gMedia=sec('🎬 '+tr('Studio và camera','Studio & camera'),'media'), gFilm=sec('🍿 '+tr('Phim','Films'),'media');
  const gAcc=sec('🤝 '+tr('Hoà nhập','Inclusion'),'access');   // bản 329: tách khỏi Hiển thị (mỗi nhóm ≤ 15 mục)
  const gLook=sec('👀 '+tr('Hiển thị','Display'),'look');
  const gGame=sec('🧩 '+tr('Lớp, nội dung và độ khó','Grade, content & difficulty'),'games');
  const gTech=sec('🛠️ '+tr('Kỹ thuật (khi gỡ lỗi)','Technical (debugging)'),'data');
  const gSound=sec('🔊 '+tr('Âm thanh','Sound'),'sound');
  { const b=el('button','pbtn', A2HS.standalone() ? '✅ Đang mở từ màn hình chính' : '📲 Xem cách'); b.id='a2hsHelp'; b.disabled=A2HS.standalone(); b.onclick=()=>A2HS.help();
    gLook.append(row('Đưa app ra màn hình chính <small>(chạm biểu tượng là vào chơi, kín màn hình, chơi không cần mạng)</small>', b)); }
  { const b=el('button','pbtn', levelShort()); b.id='lvPick'; b.onclick=()=>pickLevel(); gGame.append(row(tr('Lớp của bé','Grade'), b)); }
  /* HD3 (bản 312): chỉnh thước đúng cỡ thật, chung cho cả máy; mở ngay dưới dòng, không popup */
  if(typeof RulerCal==='object'){ const b=el('button','pbtn','📏 '+tr('Chỉnh','Calibrate')); b.id='pRuler'; let p=null; gLook.append(row(tr('Thước đúng cỡ thật <small>(áp thẻ ngân hàng lên màn; dùng cho màn Đo đồ thật, chung cho cả máy)</small>','True-size ruler <small>(match a bank card; for this device)</small>'), b)); const at=gLook.lastChild; b.onclick=()=>{ if(p){ p.remove(); p=null; } else { p=RulerCal.pane(); at.after(p); } }; }
  gLook.append(row(tr('Ngôn ngữ','Language'), selectEl([['vi','🇻🇳 Tiếng Việt'],['en','🇬🇧 English']], LANG, v=>setLang(v, true))));
  /* GD2 (bản 224): sáng/tối, diện mạo, trang trí theo mùa, ngày sinh – LƯU RIÊNG TỪNG BÉ (KID_KEYS); chưa đặt thì theo cài đặt chung cũ */
  const kidNote=kidNoteHtml();
  gLook.append(row(tr('Sáng / tối','Light / dark')+kidNote, selectEl([['auto',tr('Tự động theo máy','Auto (system)')],['light',tr('Sáng','Light')],['dark',tr('Tối','Dark')]], store.get('kidTheme', null) || settings.theme || 'auto', v=>{ store.set('kidTheme', v); applyTheme(); if(typeof Season==='object') Season.apply(); })));
  if(typeof Season==='object'){
    gLook.append(row(tr('🎨 Diện mạo','🎨 Look')+kidNote, selectEl([['auto',tr('🍂 Theo mùa','🍂 By season')],['flower',tr('🌸 Vườn hoa','🌸 Flower garden')],['sea',tr('🌊 Biển xanh','🌊 Blue sea')],['forest',tr('🌲 Rừng','🌲 Forest')],['candy',tr('🍬 Kẹo ngọt','🍬 Candy')]], Season.look(), v=>{ store.set('look', v); Season.apply(); })));
    gLook.append(row(tr('🍂 Trang trí theo mùa và dịp (Tết, Trung thu, Giáng sinh, 1/6, khai giảng, sinh nhật)','🍂 Seasonal decorations')+kidNote, selectEl([['on',tr('Bật','On')],['off',tr('Tắt – tối giản','Off – minimal')]], Season.on() ? 'on' : 'off', v=>{ store.set('seasonDeco', v!=='off'); Season.apply(); })));
    /* ngày sinh: dương lịch hoặc âm lịch (đổi sang dương lịch năm nay để hiện bánh kem đúng ngày) – không bắt buộc */
    { const b=Season.bday() || {cal:'solar', d:0, m:0}, wrap=el('div','pbday'), note=el('div','psmall pbdaynote');
      const cal=selectEl([['solar',tr('Dương lịch','Solar')],['lunar',tr('Âm lịch','Lunar')]], b.cal, ()=>save());
      const dd=selectEl([[0,tr('Ngày','Day')], ...Array.from({length:31}, (_, i)=>[i+1, String(i+1)])], b.d, ()=>save());
      const mm=selectEl([[0,tr('Tháng','Month')], ...Array.from({length:12}, (_, i)=>[i+1, tr('tháng ','') + (i+1)])], b.m, ()=>save());
      const show=()=>{ const y=new Date().getFullYear(), B=Season.bday(), x=B && Season.bdayIn(y);
        note.textContent=x ? tr(`Năm nay sinh nhật bé rơi vào ngày ${String(x.getDate()).padStart(2,'0')}/${String(x.getMonth()+1).padStart(2,'0')} (dương lịch).`, `This year's birthday: ${x.getDate()}/${x.getMonth()+1}.`) : tr('Chưa nhập – không bắt buộc.','Not set – optional.'); };
      const val=e=>{ const q=e.tagName==='SELECT' ? e : e.querySelector('select'); return q ? q.value : ''; };
      const save=()=>{ const d=+val(dd), m=+val(mm); store.set('bday', d && m ? {cal:val(cal)==='lunar' ? 'lunar' : 'solar', d, m} : null); show(); Season.apply(); };
      wrap.append(cal, dd, mm); show();
      gLook.append(row(tr('🎂 Ngày sinh của bé','🎂 Birthday')+kidNote, wrap)); gLook.appendChild(note); } }
  gLook.append(row(tr('Màn chính','Home screen')+kidNoteHtml(), selectEl([['map',tr('🗺️ Bản đồ thế giới','🗺️ World map')],['doors',tr('🚪 5 cửa lớn','🚪 5 big doors')]], MapHome.on() ? 'map' : 'doors', v=>{ settings.homeStyle=v; saveSettings(); })));
  gGame.append(row(tr('Rút gọn mỗi cửa theo tuổi <small>(mầm non 8 trò, lớp 1–3: 12 trò – trò bé hay chơi và trò mới; còn lại sau nút ➕ Thêm trò. Cửa Khám phá, Trò chơi và Đóng vai xếp thành kệ, luôn hiện đủ)</small>','Fewer games per door by age <small>(preschool 8, grades 1–3: 12 – favourites and new ones; the rest behind ➕ More games. Discover, Games and Pretend play are on shelves and always show all)</small>')+kidNoteHtml(), switchEl(doorTrimOn(), v=>{ settings.trimDoors=v; saveSettings(); })));
  gGame.append(row(tr('Rương sticker sau mỗi vài lượt và rương vàng <small>(tắt: hết lượt chỉ khen ngắn rồi tự chơi tiếp)</small>','Sticker chest every few rounds and golden chest <small>(off: short praise, then play on)</small>')+kidNoteHtml(), switchEl(Reward.on(), v=>{ settings.stickers=v; saveSettings(); })));
  { const s=selectEl([['second',tr('Từ truyện thứ hai','From the second story')],['first',tr('Ngay từ đầu','From the start')],['off',tr('Không tối','Keep the screen on')]], BedDark.mode(), v=>store.set('bedDark', v)); s.id='pBedDark'; gGame.append(row(tr('🌙 Giờ đi ngủ: khi nào màn tối <small>(màn gần đen, giọng vẫn kể; chạm thì tranh hiện lại. App giữ máy không tự khoá; máy cũ thì vào Cài đặt → Màn hình → Tự động khoá để đặt lâu hơn)</small>','🌙 Bedtime: when to go dark <small>(near-black screen while the voice keeps reading; tap to see the pictures. The app keeps the device awake; on older devices set Settings → Display → Auto-Lock to a longer time)</small>')+kidNoteHtml(), s)); }   // lời CHỜ DUYỆT
  gGame.append(row(tr('🌙 Giờ đi ngủ: kể mấy truyện rồi mới nghe nhạc ru','🌙 Bedtime: stories before the lullaby')+kidNoteHtml(), selectEl([1,2,3,4,5,6,7,8,9,10].map(n=>[n, tr(n+' truyện', n+(n>1?' stories':' story'))]), bedStoryCount(), v=>{ settings.bedStories=+v; saveSettings(); })));
  gGame.append(row(tr('🌙 Giờ đi ngủ: thêm “Truyện tiếng Anh hôm nay” trước nhạc ru <small>(cùng một truyện tiếng Anh trong 4 tối rồi mới đổi – bé nhớ từ tốt hơn)</small>','🌙 Bedtime: add “Today\'s English story” before the lullaby <small>(same story for 4 nights)</small>')+kidNoteHtml(), switchEl(settings.bedEn!==false, on=>{ settings.bedEn=on; saveSettings(); })));
  // bản 175: thẻ học trong Studio – số thẻ mỗi buổi (giống Giờ đi ngủ chọn số truyện), tuổi bé mầm non, Rạp phim nhà mình
  gGame.append(row(tr('📚 Thẻ học trong Studio: mỗi buổi bé chọn mấy thẻ <small>(xong thẻ cuối là chào kết, không tự mở thẻ tiếp)</small>','📚 Studio learning cards per session <small>(ends with a goodbye, never auto-plays more)</small>'), selectEl([1,2,3].map(n=>[n, tr(n+' thẻ', n+(n>1?' cards':' card'))]), (+settings.studioCards>=1 && +settings.studioCards<=3) ? +settings.studioCards : 2, v=>{ settings.studioCards=+v; saveSettings(); })));
  gGame.append(row(tr('Thẻ học mầm non cho bé','Preschool learning cards for')+kidNoteHtml(), selectEl([['small',tr('3–4 tuổi (kể ít tranh, 2 câu)','Age 3–4 (fewer pictures)')],['big',tr('5–6 tuổi','Age 5–6')]], settings.mnAge==='small' ? 'small' : 'big', v=>{ settings.mnAge=v; saveSettings(); })));
  st.append(row(tr('💃 Nhảy cùng bạn: mỗi buổi mấy bài <small>(giúp bé vận động, tập thăng bằng, phối hợp và tập dừng đúng lúc. Gợi ý: cùng nhảy với con một bài nhé)</small>','💃 Dance with me: songs per session <small>(helps your child move, balance, coordinate and practise stopping on cue. Tip: dance one song together)</small>')+kidNoteHtml(), selectEl([1,2,3].map(n=>[n, tr(n+' bài', n+(n>1?' songs':' song'))]), (+settings.danceSongs>=1 && +settings.danceSongs<=3) ? +settings.danceSongs : 2, v=>{ settings.danceSongs=+v; saveSettings(); })));
  { const b=el('button','pbtn','🍿 '+tr('Mở','Open')); b.id='pCinema'; b.onclick=()=>{ if(typeof StudioCards==='object') StudioCards.parentCinema(); };
    gMedia.append(row(tr('🍿 Rạp phim nhà mình <small>(clip thẻ học của bé, câu gợi chuyện, "Con lớn lên thế nào")</small>','🍿 Family movie time <small>(learning-card clips, chat prompts, "How my child has grown")</small>'), b)); }
  gSound.append(row(tr('Nhạc nền <small>(tự nhỏ xuống khi có giọng đọc. Để âm lượng máy khoảng 60% trở xuống khi bé dùng tai nghe, theo khuyến nghị của WHO)</small>','Background music <small>(gets softer when someone speaks. Keep device volume at about 60% or less with headphones, as WHO advises)</small>')+kidNoteHtml(), (()=>{ const s=selectEl([['off',tr('Tắt','Off')],['s',tr('Nhỏ','Quiet')],['m',tr('Vừa','Medium')],['l',tr('To hơn','Louder')]], settings.bgm ? settings.musicVol||'m' : 'off', v=>{ settings.bgm=v!=='off'; if(settings.bgm) settings.musicVol=v; saveSettings(); unlockAudio(); Mix.setVol(); if(settings.bgm) Music.start(); else Music.sync(); }); s.id='pMusic'; return s; })()));
  { const sw=switchEl(Calm.on(), on=>Calm.set(on)); sw.id='pCalm'; gAcc.append(row(tr('🌿 Êm dịu <small>(bớt chuyển động, tiếng và nhạc nhỏ hơn, màu nền dịu, không pháo hoa)</small>','🌿 Calm mode <small>(less motion, softer sound and colours, no confetti)</small>')+kidNoteHtml(), sw)); }
  { const sw=switchEl(Caption.on(), on=>Caption.set(on)); sw.id='pCaps'; gAcc.append(row(tr('💬 Chữ kèm lời đọc <small>(câu app đang nói hiện thành chữ ở cuối màn; hợp với bé nghe chưa rõ hoặc khi tắt tiếng)</small>','💬 Captions <small>(what the app says appears as text at the bottom; helpful for children who hear less, or with sound off)</small>')+kidNoteHtml(), sw)); }   // lời CHỜ DUYỆT
  { const sw=switchEl(PickSay.on(), on=>PickSay.set(on)); sw.id='pPick'; gAcc.append(row(tr('👆 Chọn hình thay nói <small>(chỗ nào mời con nói thì có thêm hình hoặc câu để chạm, rồi đi tiếp như đã nói)</small>','👆 Tap instead of speaking <small>(wherever your child is invited to speak, they can tap a picture or sentence and carry on)</small>')+kidNoteHtml(), sw)); }
  { const sw=switchEl(NowNext.on(), on=>NowNext.set(on)); sw.id='pNow'; gAcc.append(row(tr('🧭 Bây giờ → Tiếp theo <small>(một dải hình cho con biết đang làm gì và sắp làm gì; hợp với bé cần biết trước)</small>','🧭 Now → Next <small>(a strip of pictures showing what is happening and what comes next)</small>')+kidNoteHtml(), sw)); }
  { const s=selectEl([[0,tr('Tắt','Off')],[100,tr('Giãn chữ, cỡ thường','Spacing only')],[115,tr('Chữ to 115%','Text 115%')],[130,tr('Chữ to 130%','Text 130%')]], EasyText.pct(), v=>EasyText.set(v)); s.id='pEasy'; gAcc.append(row(tr('🔎 Chữ dễ đọc <small>(câu hỏi, truyện và lời nói to hơn, chữ và dòng cách xa nhau hơn; câu hỏi sáng từng từ khi đọc)</small>','🔎 Easy-to-read text <small>(bigger questions, stories and speech, with more space between letters and lines)</small>')+kidNoteHtml(), s)); }
  gSound.append(row(tr('Hiệu ứng âm thanh','Sound effects'), switchEl(settings.sfx, on=>{ settings.sfx=on; saveSettings(); })));
  gGame.append(row(tr('Ôn xen câu lớp dưới (khoảng 1/6 số câu)','Mix in questions from the grade below'), switchEl(settings.mixPrev!==false, on=>{ settings.mixPrev=on; saveSettings(); })));
  if(FullScr.can()) gLook.append(row(tr('Toàn màn hình','Full screen'), switchEl(settings.fullscreen!==false, on=>{ settings.fullscreen=on; saveSettings(); if(!on) FullScr.off(); })));
  { const info=el('p','phint camconsent'); info.id='camConsent';
    gMedia.append(row(tr('Cho bé dùng camera và micro trong 🎬 Studio <small>(clip chỉ lưu trong máy)</small>','Let the child use the camera and microphone in 🎬 Studio <small>(clips stay on this device)</small>'), switchEl(settings.studioCam!==false, on=>{ settings.studioCam=on; if(on) camConsentMark(); saveSettings(); camConsentInfo(info); })));
    gMedia.appendChild(info); camConsentInfo(info); }
  { const info=el('p','phint makeupinfo'); info.textContent=tr('Hoá trang là vẽ má hồng, kim tuyến, mắt sao kiểu sân khấu lên mặt bé trong 🎬 Studio – không làm mịn da, không thon mặt, không phóng to mắt, và bé luôn xem lại được mặt thật. Để bố mẹ cân nhắc: nghiên cứu ở người lớn và tuổi teen thấy tự chỉnh ảnh mặt mình cho “đẹp hơn” có thể làm thấy tệ hơn về bản thân (JAMA Facial Plastic Surgery 2018; Computers in Human Behavior 2024). Chưa có nghiên cứu riêng ở trẻ nhỏ. Cài đặt này lưu riêng từng bé.','Face paint draws rosy cheeks, glitter and starry eyes on your child in 🎬 Studio, stage style – no skin smoothing, no face slimming, no bigger eyes, and your child can always see their real face on playback. To consider: studies with adults and teens found that editing one\'s own face to look “better” can make people feel worse about themselves (JAMA Facial Plastic Surgery 2018; Computers in Human Behavior 2024). There is no study with young children yet. This setting is saved per child.');   /* bản 281 (SD8) */
    gMedia.append(row(tr('🎭 Hoá trang khuôn mặt trong Studio','🎭 Face paint in Studio'), switchEl(settings.studioMakeup===true, on=>{ settings.studioMakeup=on; saveSettings(); }))); gMedia.appendChild(info); }
  gMedia.append(row(tr('👯 Song ca với clip cũ trong Studio <small>(chỉ clip của bé trong máy này)</small>','👯 Duet with an old clip in Studio <small>(only your child\'s clips on this device)</small>'), switchEl(settings.studioDuet===true, on=>{ settings.studioDuet=on; saveSettings(); })));   /* bản 282 (TK5): mặc định tắt, lưu theo bé */
  { const info=el('p','phint micconsent'); info.id='micConsent'; const txt=()=>{ const t=tr('Tiếng của bé chỉ nằm trong máy này. Giọng vui khi xem lại chỉ là hiệu ứng cho vui – giọng vui không làm giọng bé ẩn danh.','Your child\'s voice stays on this device. Fun voices on playback are just for fun – they do not make your child\'s voice anonymous.'), at=settings.micConsentAt;
      info.textContent=at && settings.studioMic!==false ? t+' '+tr('Đã bật ngày ','Turned on ')+new Date(at).toLocaleDateString(LANG==='en' ? 'en-GB' : 'vi-VN')+'.' : t; };   // bản 178
    /* bản 188: 🔍 Kiểm tra Studio – bố mẹ bấm, chụp màn hình gửi lại. Chạy trong cú bấm (xin quyền, AudioContext), không gửi gì ra ngoài */
    { const out=el('pre','pdiag'); out.hidden=true; const b=el('button','pbtn','🔍 '+tr('Kiểm tra Studio','Check Studio'));
      b.onclick=()=>{ out.hidden=false; out.textContent=''; const L=t=>{ out.textContent+=t+'\n'; };
        const AC=window.AudioContext || window.webkitAudioContext; let ac=null, acS='';
        try{ if(AC){ ac=new AC(); acS=ac.state; } }catch(e){ acS='lỗi '+e.name; }
        const gp=(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) ? navigator.mediaDevices.getUserMedia({video:true, audio:true}) : Promise.reject(new Error('không có getUserMedia'));
        (async()=>{
          L('Bản: '+APP_VERSION); try{ L('CACHE: '+(await caches.keys()).filter(k=>/be-hoc-vui/.test(k)).join(', ')); }catch(e){ L('CACHE: ?'); }
          L('Màn hình chính (standalone): '+(navigator.standalone===true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches) ? 'có' : 'không'));
          L('isSecureContext: '+window.isSecureContext+' · getUserMedia: '+!!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)+' · MediaRecorder: '+!!window.MediaRecorder);
          L('recMime: '+(typeof Studio==='object' ? Studio.recMime() || '(không – chỉ chụp ảnh)' : '?')+' · mp4: '+(window.MediaRecorder && MediaRecorder.isTypeSupported ? MediaRecorder.isTypeSupported('video/mp4') : '?')+' · webm: '+(window.MediaRecorder && MediaRecorder.isTypeSupported ? MediaRecorder.isTypeSupported('video/webm') : '?'));
          for(const n of ['camera','microphone']){ try{ const p=await navigator.permissions.query({name:n}); L('Quyền '+n+': '+p.state); }catch(e){ L('Quyền '+n+': (máy không cho xem)'); } }
          L('Cài đặt: camera '+(settings.studioCam!==false ? 'bật' : 'tắt')+' · micro '+(settings.studioMic!==false ? 'bật' : 'tắt'));
          const ios=(navigator.userAgent.match(/OS (\d+)_(\d+)/) || []).slice(1).join('.'); L('iOS: '+(ios || '(không phải iOS)')+' · audioSession: '+(navigator.audioSession ? navigator.audioSession.type : '(không có)'));
          L('Âm thanh app: '+(typeof actx!=='undefined' && actx ? actx.state : 'chưa tạo')+' · âm thanh Studio: '+(typeof Studio==='object' && Studio.audio ? Studio.audio.ctx.state : 'chưa tạo'));
          if(typeof Studio==='object') L('Studio: '+(Studio.live ? 'đang mở' : 'đóng')+' · clip: '+(Studio.rec ? Studio.rec.state : '-')+' · nhảy: '+(typeof StudioDance==='object' && StudioDance.live ? 'đang mở' : 'không')+' · micro: '+((Studio.state.stream ? Studio.state.stream.getAudioTracks() : []).map(t=>t.readyState+(t.enabled ? ' bật' : ' tắt')+(t.muted ? ' câm' : '')).join(', ') || 'không có track'));
          try{ const s=await gp; const a=s.getAudioTracks(), v=s.getVideoTracks(); L('Xin {video, audio}: được – '+v.length+' hình, '+a.length+' tiếng'+(a[0] ? ' ('+a[0].label+')' : ''));
            if(a[0]){ a[0].enabled=false; const x=a[0].enabled; a[0].enabled=true; L('Bật/tắt micro: '+(!x && a[0].enabled ? 'được' : 'không')); } s.getTracks().forEach(t=>t.stop()); }
          catch(e){ L('Xin {video, audio}: LỖI '+((e && e.name) || '')+' '+((e && e.message) || '')); }
          if(ac){ try{ await ac.resume(); }catch(e){} L('AudioContext: '+acS+' → '+ac.state); try{ ac.close(); }catch(e){} } else L('AudioContext: '+(acS || 'không có'));
          const E=ErrLog.all(); L('Lỗi JS gần nhất ('+E.length+'):'); E.slice().reverse().forEach(x=>L('  '+new Date(x.at).toLocaleTimeString('vi-VN')+' '+(x.where||'')+' – '+x.msg));
          L(tr('Xong. Bố mẹ chụp màn hình phần này gửi lại nhé.','Done. Take a screenshot of this.')); })().catch(e=>L('Lỗi: '+e));
      };
      /* Thử micro 3 giây: so hai đường thu – thẳng vào MediaRecorder (như KidRec) và qua Web Audio (như Studio). Chỉ đo số byte, không lưu, không phát */
      const t3=el('button','pbtn','🎤 '+tr('Thử micro 3 giây','Test mic 3 s'));
      t3.onclick=()=>{ out.hidden=false; const L=t=>{ out.textContent+=t+'\n'; }; const AC=window.AudioContext || window.webkitAudioContext; const ac=AC ? new AC() : null; if(ac) ac.resume().catch(()=>{});
        try{ if(navigator.audioSession) navigator.audioSession.type='play-and-record'; }catch(e){}
        const rec3=st=>new Promise(res=>{ try{ const mr=new MediaRecorder(st), ch=[]; mr.ondataavailable=e=>{ if(e.data && e.data.size) ch.push(e.data); }; mr.onstop=()=>res(ch.reduce((a,b)=>a+b.size, 0)+' byte'); mr.start(500); setTimeout(()=>{ try{ mr.stop(); }catch(e){ res('lỗi dừng'); } }, 3000); setTimeout(()=>res('không kết thúc'), 5000); }catch(e){ res('LỖI '+e.name); } });
        L('— Thử micro 3 giây: bố mẹ nói vài câu…');
        navigator.mediaDevices.getUserMedia({audio:true}).then(async s=>{
          let wa='không có Web Audio'; const p1=rec3(s);
          if(ac && ac.createMediaStreamDestination){ const d=ac.createMediaStreamDestination(); ac.createMediaStreamSource(s).connect(d); wa=await rec3(d.stream); }
          L('Thu thẳng: '+(await p1)+' · qua Web Audio ('+(ac ? ac.state : '-')+'): '+wa); s.getTracks().forEach(t=>t.stop()); if(ac) ac.close().catch(()=>{});
          try{ if(navigator.audioSession) navigator.audioSession.type='playback'; }catch(e){} })
        .catch(e=>L('Xin micro: LỖI '+e.name));
      };
      gMedia.append(row(tr('🎤 Thử micro 3 giây <small>(so thu thẳng và thu qua Web Audio)</small>','Test mic 3 s'), t3));
      gMedia.append(row(tr('🔍 Kiểm tra camera, micro, âm thanh của Studio <small>(chụp màn hình gửi lại khi Studio có lỗi)</small>','🔍 Check Studio camera, mic and sound'), b)); gMedia.appendChild(out);
      gTech.append(row(tr('Chế độ chẩn đoán Studio <small>(hiện chữ nhỏ ở góc khi chạm – chỉ dùng khi gỡ lỗi, tự tắt khi mở lại app)</small>','Studio diagnostic mode'), switchEl(!!settings.studioDiag, on=>{ settings.studioDiag=on; saveSettings(); }))); }
    gMedia.append(row(tr('🎤 Cho bé dùng micro trong 🎬 Studio','🎤 Let the child use the microphone in 🎬 Studio'), switchEl(settings.studioMic!==false, on=>{ settings.studioMic=on; if(on) settings.micConsentAt=Date.now(); saveSettings(); txt(); })));
    gMedia.appendChild(info); txt();
    gMedia.append(row(tr('🎭 Giọng đóng vai khi xem lại clip <small>(bé tự chọn, mặc định giọng thật; tắt khi bé đang tập phát âm hay trị liệu ngôn ngữ)</small>','🎭 Character voices on clip playback <small>(child chooses, real voice by default; turn off during speech practice or therapy)</small>'), switchEl(settings.studioVoiceFx!==false, on=>{ settings.studioVoiceFx=on; saveSettings(); }))); }
  gLook.append(row(tr('Kiểu dáng cho bé lớn (lớp 4–9) <small>(lời khen ngắn, không pháo hoa, bạn đồng hành ít nói)</small>','Grown-up style for grades 4–9 <small>(short praise, no confetti, quieter buddy)</small>'), switchEl(settings.grownStyle!==false, on=>{ settings.grownStyle=on; saveSettings(); Grown.sync(); })));
  gLook.append(row(tr('Bạn Gấu 🐻 nói chuyện','Bear buddy 🐻')+kidNoteHtml(), switchEl(settings.mascot, on=>{ settings.mascot=on; saveSettings(); })));
  const sa=sec('🗣️ '+tr('Giọng đọc','Voice'),'sound');
  /* bản 220: tốc độ khi học theo từng bé – 100 / 90 / 80 (mặc định MN–lớp 5) / 70%; đọc lại lần 2 câu ngắn (mặc định MN–lớp 3) */
  const demo=()=>{ stopSpeech(); unlockAudio(); const g0=currentGame; currentGame='viet'; say(tr('Bé nghe đọc thế này nhé: con mèo.','Listen like this: cat.')); currentGame=g0; };
  sa.append(row(tr('Tốc độ đọc khi học <small>(dạy đọc tiếng Việt, tiếng Anh, chữ cái, phát âm – cả giọng AI và giọng máy; lời khen vẫn đọc thường. Lưu riêng từng bé)</small>','Reading speed in lessons <small>(per child; praise stays normal)</small>'),
    selectEl([[1,'100%'],[0.9,'90%'],[0.8,tr('80% (chậm, rõ)','80% (slow, clear)')],[0.7,tr('70% (rất chậm)','70% (very slow)')]], Learn.pct(), v=>{ store.set('readPct', +v); demo(); })));
  sa.append(row(tr('Đọc lại lần 2 <small>(chữ cái, từ, cụm ngắn đang học được đọc thêm một lần, nghỉ ~0,6 giây)</small>','Say it twice <small>(letters, words, short phrases repeated once)</small>'),
    switchEl(Learn.twice(), on=>{ store.set('readTwice', on); })));
  sa.append(row(tr('Tốc độ đọc','Speech speed'), selectEl([[0.7,tr('Chậm','Slow')],[0.85,tr('Vừa','Normal')],[1,tr('Nhanh','Fast')]], settings.rate, v=>{ settings.rate=+v; saveSettings(); say(tr('Xin chào bé!','Hello there!')); })));
  sa.append(row(tr('Cao độ giọng','Voice pitch'), selectEl([['',tr('Tự nhiên','Natural')],['0.6',tr('Rất trầm','Very low')],['0.8',tr('Trầm','Low')],['1.25',tr('Cao (dễ thương)','High (cute)')]], settings.pitch||'', v=>{ settings.pitch=v; saveSettings(); unlockAudio(); say(tr('Chào bé! Bé muốn chơi trò gì nào?','Hello! What do you want to play?')); })));
  if(LANG==='vi'){   // bản 197: chỉ còn giọng AI (mặc định, tự tải ngầm) và giọng của máy – bỏ giọng thu sẵn mp3
    const opts=[['ai','✨ Giọng AI – đọc mọi câu (mặc định, tải ngầm ~80 MB một lần)'], ['off','Giọng của máy']];
    const hear=()=>{ unlockAudio(); say('Chào bé! Bé muốn chơi trò gì nào?'); };
    const pv=el('button','pbtn','▶ Nghe thử'); pv.id='voicePreview'; pv.onclick=hear;
    const vw=el('span'); vw.style.cssText='display:flex;flex-wrap:wrap;align-items:center;gap:6px;min-width:0;max-width:100%'; vw.append(selectEl(opts, settings.voicePack==='ai' ? 'ai' : 'off', v=>{ settings.voicePack=v; saveSettings(); AIVoice.prepare(); hear(); renderParent(); }), ' ', pv);
    sa.append(row('Giọng đọc tiếng Việt <small>(giọng AI chưa sẵn sàng thì đọc bằng giọng của máy)</small>', vw));
    if(settings.voicePack==='ai'){   // giọng AI: trạng thái tải / sẵn sàng / lỗi
      const st=el('span'); st.id='aiVoiceStatus';
      const show=s=>{ st.textContent = s.ready ? '✅ Giọng AI đã sẵn sàng'+(s.loadMs ? ` (lần mở app này nạp mất ${Math.max(1,Math.round(s.loadMs/1000))} giây)` : '') : s.loading ? (s.stored ? '⏳ Đang nạp giọng AI vào bộ nhớ (mỗi lần mở app nạp một lần)…' : `⬇️ Đang tải ngầm ${s.pct}% (chỉ tải lúc ở màn hình chính, bé vẫn chơi bình thường)`)
        : s.err ? '⚠️ Giọng AI lỗi, đang đọc giọng của máy: '+s.err : (A2HS.holdDownload() ? '⏳ Sẽ tải khi bé mở app từ biểu tượng ngoài màn hình chính (khỏi tải 2 lần)' : '⏳ Sẽ tải ngầm khi về màn hình chính'); };
      AIVoice.onchange=show; show(AIVoice.status());
      const rm=el('button','pbtn','🗑️ Xoá giọng AI'); rm.onclick=async()=>{ await AIVoice.remove(); settings.voicePack='off'; saveSettings(); renderParent(); };
      const w=el('span'); w.append(st, ' ', rm); sa.append(row('Giọng AI <small>(Piper, chạy ngay trong máy, dùng được offline)</small>', w));
    } else     { // các trò hỏi đáp đọc bằng giọng máy: chỉ ngay chỗ này cách có giọng máy hay (iPhone/iPad: Linh Nâng cao)
      const dv=Voices.best('vi'), good=Voices.isGood(dv);
      const hb=el('button','pbtn', good ? '▶ Nghe giọng máy' : '✨ Cài giọng Linh Nâng cao'); hb.id='deviceVoiceTip';
      hb.onclick=good ? ()=>{ unlockAudio(); say('Bé ơi, năm cộng ba bằng mấy?'); } : showVoiceHelp;
      sa.append(row(good ? `Đang đọc bằng giọng máy: <b>${dv.name}</b> (giọng hay, chuẩn dấu)`
        : `Đang đọc bằng giọng máy${dv?': <b>'+dv.name+'</b> (bản rút gọn)':''}. <small>Tải giọng <b>Linh Nâng cao</b> miễn phí trong Cài đặt của iPhone/iPad để câu hỏi đọc hay và chuẩn dấu hơn, dùng được cả khi không có mạng.</small>`, hb)); }
  }
  const vv=Voices.best(LANG);
  const test=el('button','pbtn','▶ '+tr('Nghe thử','Test'));
  test.onclick=()=>{ unlockAudio(); stopSpeech(); speakRaw(tr('Xin chào bé! Một, hai, ba. Con mèo kêu meo meo.','Hello! One, two, three. The cat says meow.'), LANG, {noAI:true}); };   // thử giọng của máy
  const mine=Voices.list.filter(v=>(v.lang||'').toLowerCase().replace('_','-').startsWith(LANG));
  if(mine.length>1){
    const opts=[['',tr('Tự chọn giọng tốt nhất','Pick the best automatically')], ...mine.map(v=>[v.name, v.name+(v.localService?'':tr(' (cần mạng)',' (online)'))])];
    sa.append(row(tr('Giọng đọc','Voice'), selectEl(opts, (settings.voices||{})[LANG]||'', v=>{ settings.voices=Object.assign({},settings.voices,{[LANG]:v}); saveSettings(); unlockAudio(); say(tr('Bé ơi, con mèo kêu meo meo.','Hello! The cat says meow.')); renderParent(); })));
  }
  sa.append(row(tr('Giọng của máy đang dùng: ','Device voice in use: ')+`<b>${vv?vv.name:tr('⚠️ Chưa có giọng phù hợp','⚠️ No matching voice')}</b>`, test));
  { /* 🇺🇸🇬🇧 bản 180: giọng tiếng Anh – bố mẹ chọn Anh-Mỹ / Anh-Anh (IPA đổi theo); Anh-Mỹ đọc bằng giọng AI chạy trong máy (Piper, tải ngầm một lần) */
    const st=el('span','enpackst'); st.id='enVoiceStatus';
    const show=s=>{ if(!s) s=AIVoiceEn.status(); st.textContent = s.err==='space' ? tr('⚠️ Máy hết chỗ cho giọng thứ hai (~65 MB) – đang đọc giọng máy. Có thể xoá bớt một giọng bên dưới.','⚠️ Not enough space for a second voice (~65 MB) – using the device voice.')
      : settings.enAI===false ? tr('Đang dùng giọng của máy','Using the device voice')
      : s.ready ? tr('✅ Giọng AI tiếng Anh đã sẵn sàng','✅ English AI voice ready') : s.stored && !s.loading ? tr('✅ Đã tải (~65 MB) – nạp khi bé vào trò tiếng Anh','✅ Downloaded (~65 MB) – loads when an English game opens')
      : s.loading && s.pct ? tr(`⬇️ Đang tải ngầm ${s.pct}% (~65 MB, một lần)`,`⬇️ Downloading ${s.pct}% (~65 MB, once)`)
      : s.loading ? tr('⏳ Đang chuẩn bị giọng…','⏳ Preparing the voice…')   // TA1: chỉ báo nhỏ khi đang nạp giọng : s.err ? '⚠️ '+tr('Giọng AI lỗi, đang đọc giọng máy','AI voice error, using device voice')
      : tr('⏳ Sẽ tải ngầm khi về màn hình chính (~65 MB, một lần)','⏳ Will download on the home screen (~65 MB, once)'); };
    const EnAcc=()=>settings.enAccent==='uk' ? 'uk' : 'us';
    const hear=el('button','pbtn','▶ '+tr('Nghe thử','Test')); hear.onclick=()=>{ unlockAudio(); stopSpeech(); speakRaw('Hello! I see a cat. The cat is orange.', 'en'); };
    const sel=selectEl([['us','🇺🇸 '+tr('Anh-Mỹ','American')],['uk','🇬🇧 '+tr('Anh-Anh','British')]], EnAcc(), v=>{ settings.enAccent=v; saveSettings(); AIVoiceEn.switchAccent(); show(); listV(); });
    sel.id='enAccent'; const w=el('span'); w.style.cssText='display:flex;flex-wrap:wrap;align-items:center;gap:6px'; w.append(sel, hear, st);
    sa.append(row(tr('Giọng tiếng Anh <small>(phiên âm IPA đổi theo giọng)</small>','English accent <small>(IPA follows the accent)</small>'), w));
    sa.append(row(tr('Giọng AI tiếng Anh <small>(Piper, chạy ngay trong máy, offline; đọc mọi câu – tắt thì dùng giọng của máy)</small>','English AI voice <small>(Piper, on-device, offline; off = device voice)</small>'), switchEl(settings.enAI!==false, on=>{ settings.enAI=on; saveSettings(); if(on) AIVoiceEn.prepare(); show(); })));
    /* bản 186: hai giọng AI tiếng Anh nằm cùng trên máy; mỗi giọng một nút xoá riêng, không tự xoá giọng nào */
    const vl=el('div','envoices'); vl.id='enVoices';
    const listV=async()=>{ vl.innerHTML=''; for(const [k, v] of Object.entries(AIVoiceEn.VOICES)){ const has=await AIVoiceEn.storedOf(v); if(!has) continue;
      const r=el('span','envoice'); r.dataset.v=v; r.append(el('span', null, (k==='uk' ? '🇬🇧 ' : '🇺🇸 ')+tr('Giọng AI '+(k==='uk' ? 'Anh-Anh' : 'Anh-Mỹ')+' đã tải (~65 MB)', (k==='uk' ? 'British' : 'American')+' AI voice downloaded (~65 MB)')));
      const b=el('button','pbtn','🗑 '+tr('Xoá giọng này','Delete')); b.onclick=async()=>{ await AIVoiceEn.removeVoice(v); listV(); show(); }; r.appendChild(b); vl.appendChild(r); } };
    sa.append(row(tr('Giọng AI tiếng Anh trên máy','English AI voices on this device'), vl)); listV();
    AIVoiceEn.onchange=s=>{ show(s); if(s && s.stored && !vl.querySelector('[data-v="'+AIVoiceEn.ID+'"]')) listV(); }; show();
    /* PHIM0: phụ đề, câu tiếng Việt theo tuổi (tự động), số phim mỗi ngày, phim đã xem */
    const auto3=v=>v===true ? 'on' : v===false ? 'off' : (v || 'auto'), O3=[['auto',tr('Tự động theo tuổi','Auto by age')],['on',tr('Luôn bật','Always on')],['off',tr('Tắt','Off')]];
    gFilm.append(row(tr('🎬 Phim: phụ đề tiếng Anh <small>(tự động: mầm non tắt – chạm tranh từ khoá để nghe nghĩa; từ lớp 1 bật)</small>','🎬 Films: English captions <small>(auto: off for preschool, on from grade 1)</small>')+kidNoteHtml(), selectEl(O3, auto3(settings.enCap), v=>{ settings.enCap=v; saveSettings(); })));
    gFilm.append(row(tr('🎬 Phim: câu tiếng Việt <small>(tự động: bật ở lớp 4–7, còn lại tắt)</small>','🎬 Films: Vietnamese line <small>(auto: on for grades 4–7)</small>')+kidNoteHtml(), selectEl(O3, auto3(settings.enSubVi), v=>{ settings.enSubVi=v; saveSettings(); })));
    /* GC1 (bản 222): phim dừng hỏi bé – Thường ≤ 2–3 lần mỗi tập / Ít 1 lần / Không dừng (nhân vật hỏi rồi tự trả lời). Lưu theo bé; chế độ tối luôn không dừng */
    gFilm.append(row(tr('🎬 Phim dừng hỏi bé <small>(chế độ tối luôn không dừng. Lưu riêng từng bé)</small>','🎬 Films pause to ask <small>(never in dark mode; per child)</small>'), selectEl([['normal',tr('Thường (2–3 lần mỗi tập)','Normal (2–3 per episode)')],['few',tr('Ít (1 lần mỗi tập)','Few (once per episode)')],['off',tr('Không dừng','Never pause')]], store.get('filmAsk','normal'), v=>{ store.set('filmAsk', v); })));
    gFilm.append(row(tr('🍿 Số phim tối đa mỗi ngày','🍿 Films per day')+kidNoteHtml(), selectEl([[0,tr('Không giới hạn','No limit')],[1,'1'],[2,'2'],[3,'3'],[5,'5']], +settings.enFilmMax || 0, v=>{ settings.enFilmMax=+v; saveSettings(); })));
    { const V=store.get('enFilmViews', {}) || {}, ids=Object.keys(V).sort((a, b)=>V[b]-V[a]);
      const fl=el('div','pfilms'); fl.id='filmsWatched'; fl.innerHTML=ids.length ? ids.slice(0, 20).map(id=>{ const t=EN_TOPICS.find(x=>x.id===id), m=/^(.+)-film(\d+)$/.exec(id), t2=!t && m && EN_TOPICS.find(x=>x.id===m[1]); return `<span>${t ? t.ic+' '+enSp(t.en) : t2 ? t2.ic+' '+enSp(t2.en)+' · '+tr('phim ','film ')+m[2] : id}: <b>${V[id]}</b> ${tr('lần','×')}</span>`; }).join(' · ') : tr('Bé chưa xem phim nào.','No films watched yet.');
      gFilm.append(row(tr('🍿 Phim đã xem <small>(số lần xem, cả xem lại)</small>','🍿 Films watched <small>(views, incl. re-watches)</small>'), fl)); }
    gGame.append(row(tr('➕ Tiếng Anh lớp 7–12: thêm phần Mở rộng <small>(cấu trúc ngoài sách của lớp, mặc định tắt)</small>','➕ English grades 7–12: add the Extension lane <small>(off-book structures, off by default)</small>')+kidNoteHtml(), switchEl(settings.enExtra===true, on=>{ settings.enExtra=on; saveSettings(); })));   // bản 187
    gGame.append(row(tr('🌍 Thế giới tiếng Anh đọc chậm, rõ <small>(chậm hơn khoảng 30%, nghỉ giữa câu)</small>','🌍 English world: slow, clear voice <small>(about 30% slower, pauses between sentences)</small>')+kidNoteHtml(), switchEl(settings.enSlow===true || (settings.enSlow!==false && levelNum()<4), on=>{ settings.enSlow=on; saveSettings(); })));
    gGame.append(row(tr('Tự đọc câu hỏi tiếng Anh <small>(mầm non – lớp 5; lớp 6+ tự chạm 🔊 để nghe)</small>','Read English questions aloud <small>(preschool – grade 5; grade 6+ tap 🔊)</small>')+kidNoteHtml(), switchEl(settings.enAutoRead!==false, on=>{ settings.enAutoRead=on; saveSettings(); }))); }
  if(!vv) { const h=el('button','pbtn','❓ '+tr('Cách cài giọng','How to install')); h.onclick=showVoiceHelp; sa.append(row('', h)); }
  else if(LANG==='vi' && !Voices.isGood(vv)) {
    const h=el('button','pbtn','✨ '+tr('Cài giọng hay hơn','Better voice')); h.onclick=showVoiceHelp;
    sa.append(row(tr('Giọng này là bản rút gọn, đọc thanh điệu chưa chuẩn lắm','This is a compact voice and may mispronounce tones'), h)); }
  if(LANG==='vi'){
    const inp=el('input'); inp.type='text'; inp.value=settings.callName||'bé'; inp.maxLength=16; inp.placeholder='con'; inp.style.cssText='width:9em;padding:8px 12px;border-radius:12px;border:2px solid var(--sh);font:inherit;background:var(--card);color:var(--text)';
    const tb=el('button','pbtn','▶'); const apply=()=>{ settings.callName=inp.value.trim()||'con'; saveSettings(); };
    inp.onchange=apply; tb.onclick=()=>{ apply(); unlockAudio(); say('Chào bé! Bé muốn chơi trò gì nào?'); };
    const w=el('span'); w.append(inp,' ',tb);
    gLook.append(row(`Gọi ${kidCur().av} ${kidCur().name||'bé'} là <small>(chỉ cho bé này; bé khác đổi ở nút hình đại diện ngoài màn hình chính)</small>`, w));
  }
  if(LANG==='vi'){   // thử các cách đọc để tìm cách giọng máy đọc đúng
    const lab=el('div','chips');
    [['A','bé',{}],['B','Bé',{}],['C','bé',{rate:1}],['D','bé',{noVoice:true}],['E','em bé',{}],['F','Bé giỏi lắm!',{}],['G','bé ơi',{}],['H','bé.',{rate:0.7}]].forEach(([k,t,o])=>{
      const b=el('button','pbtn',`${k} · ${t}`); b.onclick=()=>{ unlockAudio(); stopSpeech(); speakRaw(t,'vi',o); }; lab.appendChild(b); });
    const det=el('details','padv'); det.appendChild(el('summary',null,tr('🧪 Nâng cao: thử cách đọc của giọng máy','Advanced: speech test')));
    det.appendChild(lab); sa.appendChild(det);
  }

  /* thống kê */
  const ss=sec('🧠 '+tr('Bé đã học được gì (từ trước tới nay)','Learning progress (all time)'),'prog');
  ss.append(row(tr(`Tổng số sao: <b>⭐ ${stars}</b>`, `Total stars: <b>⭐ ${stars}</b>`)));
  { const q=Quest.today(), d7=playDays7();   // bản 79: không hiện chuỗi ngày (vắng là mất); chỉ đếm số ngày có chơi trong 7 ngày qua
    ss.append(row(tr(`Bé có chơi <b>${d7}/7 ngày</b> trong tuần qua · Nhiệm vụ hôm nay: <b>${q.ids.filter(id=>q.done.includes(id)).length}/${q.ids.length}</b>`,
      `Played <b>${d7} of the last 7 days</b> · Today's quests: <b>${q.ids.filter(id=>q.done.includes(id)).length}/${q.ids.length}</b>`))); }
  /* bản 91: chỉ số đáng xem – dừng tự nhiên, đúng ngay lần đầu ở câu mới gặp (không phải số phút) */
  if(typeof Metrics!=='undefined'){ const m=Metrics.summary(14), pc=a=>a[0]+a[1] ? Math.round(a[0]/(a[0]+a[1])*100)+'%' : '–', box=el('div','metrics');
    box.append(el('h3','mtitle','📊 '+tr('Chỉ số đáng xem (14 ngày)','Signals worth watching (14 days)')));
    box.append(row(tr(`Dừng ở chỗ dừng tự nhiên (hết lượt, hết truyện, chơi tự do): <b>${pc(m.stop)}</b> <small>(${m.stop[0]}/${m.stop[0]+m.stop[1]} lần)</small>`,
      `Stopped at a natural point (end of round, end of story, free play): <b>${pc(m.stop)}</b> <small>(${m.stop[0]}/${m.stop[0]+m.stop[1]})</small>`)));
    box.append(row(tr(`Đúng ngay lần đầu – câu <b>mới gặp</b>: <b>${pc(m.fresh)}</b> <small>(${m.fresh[0]+m.fresh[1]} câu)</small> · câu đã gặp: <b>${pc(m.seen)}</b> <small>(${m.seen[0]+m.seen[1]} câu)</small>`,
      `Right first time – <b>new</b> questions: <b>${pc(m.fresh)}</b> <small>(${m.fresh[0]+m.fresh[1]})</small> · seen before: <b>${pc(m.seen)}</b> <small>(${m.seen[0]+m.seen[1]})</small>`)));
    box.append(el('p','phint',tr('Chơi nhiều phút hơn không làm bé học tốt hơn. Đáng mừng là khi bé dừng êm ở cuối lượt, và đúng được cả những câu chưa từng gặp – đó mới là bé hiểu bài, không phải nhớ câu.',
      'More minutes do not mean more learning. Good signs: your child stops calmly at the end of a round, and gets new, never-seen questions right – that is understanding, not memorising.')));
    ss.append(box); }
  Object.entries(GAMES).forEach(([id,g])=>{
    const r=stats.games[id]; if(!r) return;
    const tot=r.right+r.wrong, pct=tot?Math.round(r.right/tot*100):0;
    ss.append(row(`${g.ic} ${tr(g.vi,g.en)}`, el('div',null,`✅ ${r.right} · ❌ ${r.wrong} · <b>${pct}%</b>`)));
  });
  const due=Object.values(stats.known).filter(v=>v.due && v.due<=Date.now() && v.bad>0).length;
  if(due) ss.append(row(tr(`📅 Hôm nay có <b>${due}</b> mục đến hạn ôn — game sẽ tự hỏi lại khi bé chơi.`, `📅 <b>${due}</b> items are due for review — the games will ask them again.`)));
  const known=Object.entries(stats.known);
  const good=known.filter(([,v])=>v.ok>=2 && v.ok>v.bad), weak=known.filter(([,v])=>v.bad>=2 && v.bad>=v.ok);
  ss.append(el('h3',null,'🌟 '+tr('Bé đã biết','Knows well')));
  const c1=el('div','chips'); good.slice(0,120).forEach(([,v])=>c1.appendChild(el('span','chip',`${v.e} ${v.label}`))); if(!good.length) c1.textContent=tr('Chưa có — bé chơi thêm nhé!','Nothing yet — keep playing!'); ss.append(c1);
  ss.append(el('h3',null,'📌 '+tr('Cần ôn thêm','Needs practice')));
  const c2=el('div','chips'); weak.slice(0,80).forEach(([,v])=>c2.appendChild(el('span','chip weak',`${v.e} ${v.label}`))); if(!weak.length) c2.textContent='👍'; ss.append(c2);

  /* BM1: mục cũ "điểm yếu theo chủ đề" nay là thẻ 🌱 Con đang tập… ở đầu trang (bmTop) */

  /* 🌍 bản 181: tiếng Anh – tiến bộ chỉ bố mẹ thấy: từ đã quen theo chủ đề, khoảnh khắc làm được, một gợi ý mỗi tuần */
  if(typeof Facts==='object'){ const sf=sec('🔢 '+tr('Bảng phép tính của bé','Your child\'s number facts'),'prog'); sf.id='pFacts'; Facts.parent(sf); }   // BT2 (bản 288)
  if(typeof EnSeen==='object'){ const se=sec('🌍 '+tr('Tiếng Anh: con đã quen','English: words your child knows'),'prog'); se.id='pEnSeen';
    const lv=levelNum(), need=lv>=1 ? 4 : 3, all=EnSeen.list();
    se.append(el('p','psmall', tr(`“Quen rồi” ✅ = gặp khoảng ${EnSeen.KNOWN} lần trong ít nhất ${need} ngày khác nhau. Con không thấy số này – đây chỉ cho bố mẹ.`, `“Known” ✅ = met about ${EnSeen.KNOWN} times on at least ${need} different days. Your child never sees these numbers.`)));
    if(!all.length) se.append(el('p',null,tr('Con chưa gặp từ tiếng Anh nào trong 🌍 Thế giới tiếng Anh.','No English words met yet in 🌍 English world.')));
    const inTopic=new Set();
    EN_TOPICS.forEach(t=>{ const ws=t.words.map(w=>w[1]).filter(w=>EnSeen.n(w)>0); if(!ws.length) return; ws.forEach(w=>inTopic.add(w));
      const k=ws.filter(w=>EnSeen.known(w, lv)).length, r=el('div','enseenrow');
      r.append(el('b',null, `${t.ic} ${t.en} · ${tr(t.vi, t.en)} — ${tr('quen','known')} ${k}/${t.words.length}`));
      const box=el('div','enseenw'); ws.forEach(w=>{ const g=EnSeen.get(w); box.appendChild(el('span','enw'+(EnSeen.known(w, lv) ? ' known' : ''), `${w} <small>${g.n} ${tr('lần','×')} · ${g.d} ${tr('ngày','d')}</small>${EnSeen.known(w, lv) ? ' ✅' : ''}`)); });
      r.appendChild(box); se.appendChild(r); });
    const rest=all.filter(([w])=>!inTopic.has(w)).slice(0, 30); if(rest.length){ const box=el('div','enseenw'); rest.forEach(([w, g])=>box.appendChild(el('span','enw', `${w} <small>${g.n} · ${g.d}${tr('ng','d')}</small>`))); se.append(el('b',null,tr('Từ khác','Other words')), box); }
    /* GC1 phần 2 (bản 223): 🎬 kệ poster các tập con đã xem – không đếm, không chuỗi ngày; mỗi tập một câu gợi trò chuyện. Nạp kịch bản khi bố mẹ mở */
    if(typeof EnScene==='object'){ const seen=store.get('enScn', {}) || {}; if(Object.keys(seen).length){ const dp=el('details','pfilms'); dp.appendChild(el('summary',null,'🎬 '+tr('Phim con đã xem – gợi ý trò chuyện','Films watched – talk ideas')));
      dp.addEventListener('toggle', ()=>{ if(!dp.open || dp.dataset.on) return; dp.dataset.on='1'; const lv=levelNum(), F=lv===0 ? ['mn'] : ['mn', 'g'+Math.max(1, lv-1), 'g'+lv];
        Promise.all([...new Set(F)].map(f=>EnScene.load(f))).then(()=>{ const box=el('div','pfgrid'); const L=EnScene.all().filter((x, i, A)=>x && x.id && A.indexOf(x)===i && EnScene.seen(EnScene.key(x))>0);
          L.forEach(x=>{ const t=EN_TOPICS.find(y=>y.id===x.topic), keys=(x.keys || []).slice(0, 4).join(', ');
            const ask=x.tips && x.tips[0] ? x.tips[0] : tr(`Hỏi con: “Trong phim có gì nhỉ?” – để con kể bằng tiếng Việt, gợi lại từ tiếng Anh: ${keys}.`, `Ask: “What was in the film?” – let them tell you; recall: ${keys}.`);
            const c=el('div','pfcard', `<img alt=""><b>${x.title ? enSp(x.title) : (t ? t.en : x.id)}</b><small>💬 ${ask}</small>`); box.appendChild(c); EnScene.coverLater(c.querySelector('img'), x); });
          if(!L.length) box.appendChild(el('p','psmall', tr('Chưa có phim nào.','No films yet.'))); dp.appendChild(box); }); });
      se.appendChild(dp); } }
    const M=store.get('enMoments', []) || []; if(M.length){ se.append(el('b',null,'🌟 '+tr('Khoảnh khắc con làm được','Moments')));
      M.slice(0, 5).forEach(m=>se.append(el('p','psmall', tr(`Con nghe và chọn đúng “${m.w}” ngay lần đầu ở 3 ngày khác nhau`, `Picked “${m.w}” right first time on 3 different days`)+` · ${new Date(m.t).toLocaleDateString(LANG==='vi' ? 'vi-VN' : 'en-GB')}`))); }
    const wk=Math.floor(Date.now()/(7*864e5)); se.append(el('p','entip', '💡 '+tr('Gợi ý tuần này: ','This week: ')+EN_WEEK_TIPS[wk % EN_WEEK_TIPS.length]));
    /* bản 182: tiếng Anh lớp 1 – học kỳ, chữ tiếng Anh, bảng tra sách (chỉ ở đây; màn của bé không bao giờ hiện tên hay số Unit) */
    if(lv>=1){ const ts=el('select'); ts.id='enTerm'; [['auto',tr('Tự động theo tháng','Auto (by month)')],['1',tr('Học kỳ 1 – nghe và nói','Term 1 – listen & speak')],['2',tr('Học kỳ 2 – thêm chữ cái','Term 2 – add letters')]].forEach(([v, t])=>{ const o=el('option', null, t); o.value=v; ts.appendChild(o); });
      ts.value=String(settings.enTerm||'auto'); ts.onchange=()=>{ settings.enTerm=ts.value==='auto' ? 'auto' : +ts.value; saveSettings(); };
      se.append(row(tr('Học kỳ tiếng Anh lớp 1','Grade 1 English term')+kidNoteHtml()+` <small>(${tr('đang là học kỳ','now term')} ${enTerm()})</small>`, ts));
      se.append(row(tr('Hiện chữ tiếng Anh <small>(học kỳ 1 chữ nhỏ dưới tranh; tắt thì chỉ nghe)</small>','Show English words <small>(small in term 1; off = listen only)</small>')+kidNoteHtml(), switchEl(settings.enShowText!==false, on=>{ settings.enShowText=on; saveSettings(); })));
      const G=EN_TOPICS.filter(t=>t.lvl===1 && t.ref); if(G.length){ const d=el('details','enref'); d.id='pEnRef';
        d.appendChild(el('summary', null, '📚 '+tr('Con học bài nào ở trường thì mở chủ đề nào?','Which topic matches the school book?')));
        const U=a=>(a||[]).map(x=>typeof x==='number' ? x : tr('phần mở đầu','intro')).join(', ');
        G.forEach(t=>d.appendChild(el('p','psmall', `${t.ic} <b>${t.vi}</b> — Global Success 1: Unit ${U(t.ref.gs)}${t.ref.ss && t.ref.ss.length ? ` · i-Learn Smart Start 1: ${t.ref.ss.every(x=>typeof x==='number') ? 'Unit ' : ''}${U(t.ref.ss)}` : ''}`)));
        /* bản 185: con đang học Unit mấy ở trường → chủ đề tương ứng lên đầu (🏫), không khoá chủ đề khác */
        const bk=settings.enBook||{}, bs=el('select'), us=el('select'); bs.id='enBook'; us.id='enUnit';
        [['', tr('— chưa chọn —','— none —')],['gs','Global Success 1'],['ss','i-Learn Smart Start 1']].forEach(([v, t])=>{ const o=el('option', null, t); o.value=v; bs.appendChild(o); });
        const fillU=()=>{ us.innerHTML=''; const n=bs.value==='ss' ? 10 : 16; for(let i=1;i<=n;i++){ const o=el('option', null, 'Unit '+i); o.value=String(i); us.appendChild(o); } us.disabled=!bs.value; };
        bs.value=bk.b||''; fillU(); if(bk.u) us.value=String(bk.u);
        const saveB=()=>{ settings.enBook=bs.value ? {b:bs.value, u:+us.value} : null; saveSettings(); };
        bs.onchange=()=>{ fillU(); saveB(); }; us.onchange=saveB;
        const ub=el('div','prow'); ub.append(el('div','lbl', tr('Con đang học bài nào ở trường? <small>(chủ đề tương ứng có 🏫 và lên đầu danh sách)</small>','Which unit at school? <small>(the matching topic gets 🏫 and moves first)</small>')), bs, us); d.appendChild(ub);
        d.appendChild(el('p','psmall', tr('App tự đặt tên chủ đề và tự viết truyện, chant – không chép sách. Thứ tự theo chủ đề gần gũi nên khác thứ tự sách.','Topic names, stories and chants are the app\'s own – nothing is copied from the books.')));
        se.appendChild(d); }
      /* bản 185: "10 phút cùng con" – mỗi chủ đề năm bước bằng tiếng Việt, nếu cả nhà rảnh. Không nhắc giờ, không giao bài */
      const C=EN_TOPICS.filter(t=>t.lvl===1 && t.story); if(C.length){ const d2=el('details','enref'); d2.id='pEn10';
        d2.appendChild(el('summary', null, '👨‍👩‍👧 '+tr('10 phút cùng con – nếu cả nhà rảnh','10 minutes together – if you have time')));
        C.forEach(t=>{ const c=el('div','en10'); c.dataset.id=t.id; c.appendChild(el('b', null, `${t.ic} ${t.vi}`));
          const play=el('button','pbtn','🔊 '+tr('Nghe truyện','Play story')); play.onclick=()=>{ stopSpeech(); const L=t.story.pages.map(p=>enSp(p[3])); (function nx(i){ if(i<L.length) Promise.resolve(speakRaw(L[i], 'en')).then(()=>setTimeout(()=>nx(i+1), 500)); })(0); };
          const tpr=(t.tpr||[])[0], tb=el('button','pbtn','🔊 '+(tpr||'')); tb.onclick=()=>{ stopSpeech(); speakRaw(tpr, 'en'); };
          const tip=(t.story.tips||[])[0], slip=t.slip ? t.slip[1] : '';
          const ol=el('ol','en10s');
          const li=(html, btn)=>{ const x=el('li', null, html); if(btn) x.appendChild(btn); ol.appendChild(x); };
          li(tr('Cùng nghe truyện “','Listen to “')+t.story.vi+'” (2 '+tr('phút','min')+'). ', play);
          li(tr('Hỏi con: ','Ask: ')+(tip ? tip[1] : ''));
          if(tpr) li(tr('Chơi động tác với đồ thật trong nhà: ','Play with real things at home: ')+'<i>'+tpr+'</i> ', tb);
          li(tr('Để con dạy lại bố mẹ một từ. Bố mẹ cố tình nói sai: ','Let your child teach you a word. Say it wrong on purpose: ')+'<i>“'+slip+'”</i>'+tr(' – để con sửa.',' – let them fix it.'));
          li(tr('Khen cụ thể (“Con chỉ đúng rồi!”), không sửa phát âm.','Praise something specific; don\'t correct pronunciation.'));
          c.appendChild(ol); d2.appendChild(c); });
        /* bản 186: gợi ý của hoạt cảnh 🎬 – nạp kịch bản khi bố mẹ mở mục này */
        d2.addEventListener('toggle', ()=>{ if(!d2.open || d2.dataset.sc || typeof EnScene!=='object') return; d2.dataset.sc='1'; EnScene.load('g1').then(()=>C.forEach(t=>{ const sc=EnScene.of(t.id), c=d2.querySelector('.en10[data-id="'+t.id+'"]'); if(sc && c && sc.tips) c.appendChild(el('p','psmall en10sc', '🎬 '+sc.tips.join(' · '))); })); });
        se.appendChild(d2); } } }

  /* 🐢 bản 208: nhật ký đơ – app ghi lúc màn hình đứng ≥ 1,5 giây hoặc giọng AI quá giờ; bố mẹ chép gửi cho người làm app */
  if(typeof FreezeLog==='object'){ const sf=sec('🐢 '+tr('Nhật ký đơ','Freeze log'),'data'); sf.id='pFreeze'; const L=FreezeLog.list();
    sf.appendChild(el('p','phint', tr('App tự ghi lúc màn hình đứng lâu hơn 1,5 giây hoặc giọng đọc phải chờ quá lâu. Không gửi đi đâu – bố mẹ bấm Chép rồi dán gửi cho người làm app.','The app notes when the screen freezes over 1.5 s or the voice takes too long. Nothing is sent – copy and share it with the app maker.')));
    if(!L.length) sf.appendChild(el('p', null, '✅ '+tr('Chưa thấy lần đơ nào.','No freezes recorded.')));
    else { const pre=el('pre','pdiag'); pre.textContent=L.slice(-10).reverse().map(x=>FreezeLog.line(x)).join('\n'); sf.appendChild(el('p', null, tr(`Đã ghi ${L.length} lần (10 lần gần nhất):`, `${L.length} recorded (latest 10):`))); sf.appendChild(pre);
      const row=el('div','fbrow'), cp=el('button','pbtn','📋 '+tr('Chép','Copy')), cl=el('button','pbtn','🧹 '+tr('Xoá nhật ký','Clear'));
      cp.onclick=async()=>{ const txt=FreezeLog.text(); try{ await navigator.clipboard.writeText(txt); cp.textContent='✅ '+tr('Đã chép','Copied'); }catch(e){ prompt(tr('Chép đoạn này:','Copy this:'), txt); } };
      cl.onclick=()=>{ sfx.tap(); FreezeLog.clear(); pre.remove(); cl.remove(); cp.remove(); sf.appendChild(el('p', null, '✅ '+tr('Đã xoá.','Cleared.'))); };
      row.append(cp, cl); sf.appendChild(row); } }

  /* 🔬 DO1 (bản 203): đo hai nhóm từ – chỉ bố mẹ mở, không nhắc; kết quả dạng chữ, không phần trăm */
  if(typeof EnProbe==='object'){ const sp=sec('🔬 '+tr('Tiếng Anh: app có giúp con học từ không?','English: is the app helping?'),'prog'); sp.id='pEnProbe';
    const p=EnProbe.get(), go=(lb)=>{ const b=el('button','pbtn', lb); b.onclick=async()=>{ sfx.tap(); b.disabled=true; const ok=await EnProbe.begin(); b.disabled=false;
      if(!ok){ b.after(el('p','phint', tr('Con đã gặp gần hết từ của cấp này, chưa đủ từ mới để đo. Bố mẹ đo khi con lên cấp mới nhé.','Not enough new words to measure at this level yet.'))); return; }
      closeParent(); openGame('enprobe'); }; return b; };
    sp.appendChild(el('p', null, tr('So hai nhóm từ con chưa biết: nhóm con sẽ gặp trong app 3 tuần tới, và nhóm app tạm giữ lại. Con chơi "Chỉ tranh" khoảng 3 phút bây giờ và sau 3 tuần. Con không thấy đúng sai hay điểm.',
      'Compare two groups of new words: words your child will meet in the app over the next 3 weeks, and words the app holds back. Your child plays "Point to it" for about 3 minutes now and again in 3 weeks. No right/wrong or scores are shown.')));
    if(!p || !p.t0) sp.appendChild(go('▶️ '+tr('Bắt đầu đo','Start')));
    else { EnProbe.lines(p).forEach(t=>sp.appendChild(el('p','penprobe', t)));
      if(!p.t3){ const d=new Date(p.start+'T00:00:00'); d.setDate(d.getDate()+EnProbe.DAYS);
        if(EnProbe.due()) { sp.appendChild(el('p','penprobe', '📅 '+tr('Đến lúc đo lần 2.','Time for the second check.'))); sp.appendChild(go('▶️ '+tr('Đo lần 2','Second check'))); }
        else sp.appendChild(el('p','phint', tr('Đo lần 2 từ ngày ','Second check from ')+d.toLocaleDateString(LANG==='en' ? 'en-GB' : 'vi-VN')+'.')); }
      else { sp.appendChild(el('p','penprobe penverdict', '💡 '+EnProbe.verdict(p)));
        const row2=el('div','fbrow'), cp=el('button','pbtn','📋 '+tr('Chép kết quả','Copy result')), txt=EnProbe.copyText(p);
        cp.onclick=async()=>{ try{ await navigator.clipboard.writeText(txt); cp.textContent='✅ '+tr('Đã chép','Copied'); }catch(e){ prompt(tr('Chép dòng này:','Copy this:'), txt); } };
        const again=el('button','pbtn','🔁 '+tr('Đo đợt mới','New round')); again.onclick=()=>{ sfx.tap(); EnProbe.reset(); renderParent(); };
        row2.append(cp, again); sp.appendChild(row2);
        sp.appendChild(el('p','phint', tr('Muốn giúp người làm app? Dán dòng vừa chép vào mục "Góp ý" (Google Form). Dòng này chỉ có số, không có tên con.','Want to help? Paste the copied line into the Feedback form. It only has numbers, no names.'))); } } }

  /* ảnh & giọng */
  if(typeof Art==='object'){ const sk=sec('🖼️ '+tr('Tranh và bài của con','Your child\'s pictures & writing'),'media'); sk.id='pArt'; artSection(sk); if(typeof writeSection==='function'){ const sw=el('div','pwrite'); sw.id='pWrite'; sw.appendChild(el('h3',null,'📝 '+tr('Bài của con','Your child\'s writing'))); sk.appendChild(sw); writeSection(sw); } if(typeof roomSection==='function'){ const sr=el('div','pwrite'); sr.id='pRoom'; sr.appendChild(el('h3',null,'🏠 '+tr('Phòng của con','Your child\'s room'))); sk.appendChild(sr); roomSection(sr); } }   // bản 234 (MT1a): xem, ❤️ giữ lại, xoá tranh – việc của bố mẹ, không hỏi trong màn bé
  if(typeof noteSection==='function'){ const sn=sec('📒 '+tr('Sổ của bé','Your child\'s notebook'),'media'); sn.id='pNote'; noteSection(sn); }   // bản 320 (TX5)
  if(typeof famSection==='function'){ const sf=sec('🧩 '+tr('Ảnh nhà mình để ghép hình','Family photos for puzzles'),'media'); sf.id='pFam'; famSection(sf); }   // bản 376 (GH3)
  const sm=sec('📷 '+tr('Ảnh thật & giọng thu của bố mẹ','Your own photos & voice'),'media');
  sm.append(el('p',null,tr('Chụp ảnh đồ vật thật trong nhà (con mèo, quả táo…) và thu giọng bố mẹ đọc tên. Game sẽ dùng ảnh và giọng này thay cho hình vẽ và giọng máy. Mọi thứ chỉ lưu trên máy này, chơi offline được.',
    'Take photos of real things at home and record your own voice saying their names. The game will use them instead of the drawings and computer voice. Everything stays on this device and works offline.')));
  if(!window.isSecureContext) sm.append(el('p',null,'⚠️ '+tr('Thu âm cần mở game bằng địa chỉ https:// (ví dụ Netlify). Ảnh thì dùng được ngay.','Recording needs the game opened via https://. Photos work anyway.')));
  const list=el('div');
  const pickCat=selectEl(CATS.map((c,i)=>[i, c.ic+' '+catName(c)]), 0, v=>fill(+v));
  sm.append(row(tr('Nhóm','Group'), pickCat), list);
  function fill(ci){
    list.innerHTML='';
    CATS[ci].items.forEach(a=>{
      const r=el('div','mrow');
      const pv=el('div','mpic',pic(a[0])), name=el('div','mname',nm(a));
      const fi=el('input'); fi.type='file'; fi.accept='image/*'; fi.hidden=true;
      const bPhoto=el('button','pbtn','📷 '+tr('Ảnh','Photo')), bRec=el('button','pbtn','🎤 '+tr('Thu','Record')),
            bPlay=el('button','pbtn','▶'), bDel=el('button','pbtn','🗑️');
      const refresh=()=>{ pv.innerHTML=pic(a[0]); bPlay.hidden=!Media.voice(vkey(a[0])); bDel.hidden=!(Media.photo(a[0])||Media.voice(vkey(a[0]))); };
      bPhoto.onclick=()=>fi.click();
      fi.onchange=async()=>{ const f=fi.files[0]; if(!f) return; try{ await Media.set(a[0],'photo', await squareJpeg(f)); refresh(); }catch(e){ alert(tr('Không lưu được ảnh.','Could not save the photo.')); } };
      bRec.onclick=()=>recordVoice(vkey(a[0]), bRec, refresh);
      bPlay.onclick=()=>{ unlockAudio(); playVoice(a[0]); };
      bDel.onclick=async()=>{ if(!confirm(tr('Xoá ảnh và giọng thu của mục này?','Delete photo and recording for this item?'))) return; await Media.set(a[0],'photo',null); await Media.set(vkey(a[0]),'voice',null); refresh(); };
      r.append(pv,name,bPhoto,bRec,bPlay,bDel,fi); list.appendChild(r); refresh();
    });
  }
  fill(0);

  /* xoá */
  feedbackSection(sec('💬 '+tr('Góp ý & báo lỗi','Feedback & bug reports'),'sys'));
  const si=sec('ℹ️ '+tr('Thông tin','About'),'sys');
  si.append(row(tr('Phiên bản game','Game version'), el('span',null,APP_VERSION)));
  si.append(row(tr('Hình cờ (máy không có sẵn), hình Ghép hình gỗ','Flag images (fallback), wooden puzzle pictures'), el('span','credit','Twemoji © Twitter, CC BY 4.0 · Twemoji Country Flags © TalkJS, MIT')));
  { /* bản 180: ghi công & giấy phép (file đầy đủ trong thư mục licenses/) */
    const cr=sec('📜 '+tr('Ghi công & giấy phép','Credits & licences'),'sys'); cr.id='pCredits';
    [['Piper TTS (Rhasspy / OHF-Voice) – '+tr('giọng AI tiếng Việt và tiếng Anh','Vietnamese and English AI voices'),'MIT'],
     ['Kristin – '+tr('giọng AI tiếng Anh (dữ liệu LibriVox, Bryce Beattie)','English AI voice (LibriVox data, Bryce Beattie)'),tr('dữ liệu công cộng','public domain data')],
     ['onnxruntime-web © Microsoft','MIT'],
     ['eSpeak NG – '+tr('đổi chữ ra âm cho giọng AI','phonemizer for the AI voices'),'GPL-3.0'],
     ['CMUdict © Carnegie Mellon University – '+tr('phiên âm IPA Anh-Mỹ','American IPA'),'BSD 2-Clause'],
     ['Twemoji © Twitter – '+tr('hình cờ, hình ghép','flags, puzzle pictures'),'CC BY 4.0'],
     ['Global Digital Library – '+tr('truyện tranh của Room to Read, The Asia Foundation (Let’s Read), Pratham Books (StoryWeaver) và nhóm tác giả Counting Animals; tên từng người ở trang cuối mỗi truyện','picture books by Room to Read, The Asia Foundation (Let’s Read), Pratham Books (StoryWeaver) and the Counting Animals authors; full names on each book’s last page'),'CC BY 4.0'],
     ['CEFR-J Wordlist (Tono Laboratory, TUFS) – '+tr('danh sách từ để kiểm truyện tiếng Anh','word list for checking English stories'),tr('dùng có ghi nguồn','used with attribution')]].forEach(([a, b])=>cr.append(row(a, el('span','credit', b)))); }
  si.append(row(tr('Bé đang chơi','Current kid'), el('span',null,`${kidCur().av} ${kidCur().name||tr('Bé','Kid')}`)));
  si.append(makerCard());
  const sr=sec('🧹 '+tr('Làm lại từ đầu','Reset'),'data');
  const rb=el('button','pbtn','🗑️ '+tr('Xoá sao và thống kê học tập','Clear stars and progress'));
  rb.onclick=()=>{ if(!confirm(tr('Xoá hết sao và thống kê?','Clear all stars and progress?'))) return;
    stars=0; store.set('stars',0); stats.games={}; stats.known={}; store.set('stats',stats); showStars(); renderParent(); };
  sr.append(rb);
}
/* ảnh: cắt vuông giữa, thu nhỏ 512px, nén JPEG */
function squareJpeg(file){
  return new Promise((res,rej)=>{
    const u=URL.createObjectURL(file), im=new Image();
    im.onload=()=>{
      const s=Math.min(im.naturalWidth, im.naturalHeight), c=document.createElement('canvas'); c.width=c.height=512;
      c.getContext('2d').drawImage(im,(im.naturalWidth-s)/2,(im.naturalHeight-s)/2,s,s,0,0,512,512);
      URL.revokeObjectURL(u); c.toBlob(b=>b?res(b):rej(new Error('blob')),'image/jpeg',0.85);
    };
    im.onerror=()=>{ URL.revokeObjectURL(u); rej(new Error('img')); };
    im.src=u;
  });
}
let recorder=null;
async function recordVoice(key, btn, done){
  if(recorder){ recorder.stop(); return; }
  if(!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder){
    alert(tr('Máy/trình duyệt này chưa cho thu âm. Hãy mở game bằng địa chỉ https:// trên Safari.','Recording is not available here. Open the game via https:// in Safari.')); return;
  }
  try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:true});
    const mime=['audio/mp4','audio/webm','audio/ogg'].find(m=>MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m))||'';
    const r=new MediaRecorder(stream, mime?{mimeType:mime}:undefined), chunks=[];
    recorder=r; btn.classList.add('rec'); btn.textContent='⏹ '+tr('Dừng','Stop');
    r.ondataavailable=e=>{ if(e.data && e.data.size) chunks.push(e.data); };
    r.onstop=async()=>{
      stream.getTracks().forEach(t=>t.stop()); recorder=null;
      btn.classList.remove('rec'); btn.textContent='🎤 '+tr('Thu','Record');
      if(chunks.length){ await Media.set(key,'voice',new Blob(chunks,{type:r.mimeType||mime||'audio/mp4'})); done(); }
    };
    r.start(); setTimeout(()=>{ if(recorder===r) r.stop(); }, 6000);
  }catch(e){ recorder=null; alert(tr('Chưa được phép dùng micro.','Microphone permission was denied.')); }
}
function showVoiceHelp(){
  const p=popup(`<div class="word">🗣️ ${tr('Cài giọng đọc','Install a voice')}</div>
  <p>${tr(
   `<b>iPad / iPhone:</b> Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → <b>Tiếng Việt</b> → tải giọng <b>Linh</b> (bản Nâng cao đọc hay hơn). Sau đó mở lại game.<br><br>
    <b>Máy tính Windows — không bắt buộc, chọn 1 trong 2:</b><br>
    • Mở game bằng <b>Microsoft Edge</b>: có sẵn giọng tiếng Việt HoaiMy/NamMinh (cần có mạng), không phải cài gì.<br>
    • Dùng <b>Google Chrome</b>: Chrome không có giọng tiếng Việt riêng mà dùng giọng của Windows → vào Cài đặt Windows → Thời gian & ngôn ngữ → Ngôn ngữ → Thêm ngôn ngữ <b>Tiếng Việt</b> (tick "Giọng nói / Speech") → khởi động lại Chrome.<br><br>
    <b>Android:</b> Cài đặt → Hỗ trợ tiếp cận → Chuyển văn bản thành giọng nói → Google → tải Tiếng Việt.<br><br>
    Hoặc bố mẹ tự thu giọng trong mục 📷 Ảnh thật & giọng thu.`,
   `<b>iPad / iPhone:</b> Settings → Accessibility → Spoken Content → Voices → <b>English</b> → download an Enhanced voice (e.g. Samantha, Ava). Then reopen the game.<br><br>
    <b>Windows:</b> use <b>Microsoft Edge</b>, or Settings → Time & language → Speech → Add voices.<br><br>
    <b>Android:</b> Settings → Accessibility → Text-to-speech → Google → install voice data.`)}</p>`, null, {calm:true});
  p.querySelector('.card').onclick=e=>e.stopPropagation();
}

/* ---------- báo cáo tuần: thời gian, trò chơi, đúng/sai, so với tuần trước, gợi ý ---------- */
/* 14 ngày gần nhất: mỗi trò bé mở mấy lần, chơi mấy phút, trong mấy ngày. Xếp theo số lần mở vì đó là thứ bé tự chọn. */
function favData(days=14){
  const keys=[...Array(days)].map((_,i)=>{ const d=new Date(); d.setDate(d.getDate()-i); return todayKey(d); }), o={};
  keys.forEach(k=>{ const op=(stats.open||{})[k]||{}, pl=(stats.play||{})[k]||{};
    new Set([...Object.keys(op), ...Object.keys(pl)]).forEach(g=>{ if(!GAMES[g]) return; const x=o[g]||(o[g]={id:g, opens:0, sec:0, days:0}); x.opens+=+op[g]||0; x.sec+=+pl[g]||0; x.days++; }); });
  return Object.values(o).filter(x=>x.opens || x.sec).sort((a,b)=>b.opens-a.opens || b.sec-a.sec);
}
function favReport(box){
  const L=favData();
  if(!L.length){ box.appendChild(el('p','favnone', tr('Chưa có số liệu. Bảng này sẽ hiện sau khi bé chơi vài ngày.','No data yet. This fills in after a few days of play.'))); return; }
  const mx=Math.max(1, ...L.map(x=>x.opens)), list=el('div','rbars favbars');
  L.slice(0,8).forEach(x=>{ const G=GAMES[x.id];
    list.appendChild(el('div','rbar',`<span class="rn">${G.ic} ${tr(G.vi,G.en)}</span><span class="rt"><i style="width:${Math.max(4,x.opens/mx*100)}%"></i></span><span class="rv">${x.opens} ${tr('lần','×')} · ${Math.round(x.sec/60)}′ · ${x.days} ${tr('ngày','d')}</span>`)); });
  box.appendChild(list);
  const top=L[0], G=GAMES[top.id], door=homeLayout().find(d=>d.ids.includes(top.id));
  box.appendChild(el('p','favtip', tr(`Bé tự mở <b>${G.ic} ${G.vi}</b> nhiều nhất`+(door?` (cửa ${door.ic} ${door.vi})`:'')+`. Bố mẹ thử hỏi bé thích gì ở trò này, rồi cùng bé chơi một lượt nhé.`, `Your child opens <b>${G.ic} ${G.en}</b> the most. Ask what they like about it and play a round together.`)));
  { const op=doorOpens(USAGE_KEEP_DAYS), no=availGames().filter(id=>!op[id]);   // SX2: trò chưa mở lần nào – để biết trò nào nên giới thiệu, gộp hay bỏ
    if(no.length){ const d=el('details','favnever', `<summary>${tr('Trò bé chưa mở lần nào trong 35 ngày','Games not opened in 35 days')}: <b>${no.length}</b></summary>`); d.appendChild(el('p','phint', no.map(id=>GAMES[id].ic+' '+tr(GAMES[id].vi, GAMES[id].en)).join(' · '))); box.appendChild(d); } }
  box.appendChild(el('p','favnote', tr('Số liệu này chỉ nằm trên máy, không gửi đi đâu; giữ 35 ngày gần nhất.','These numbers stay on this device and are kept for 35 days.')));
}
function weeklyReport(box){
  const dayList=(off)=>[...Array(7)].map((_,i)=>{ const d=new Date(); d.setDate(d.getDate()-6-off+i); return todayKey(d); });
  const wk=dayList(0), prev=dayList(7);
  const sum=(keys,f)=>keys.reduce((a,k)=>a+f(k),0);
  const mins=sum(wk,k=>stats.days[k]||0)/60, minsPrev=sum(prev,k=>stats.days[k]||0)/60;
  const active=wk.filter(k=>(stats.days[k]||0)>=60).length;
  const res=(keys)=>{ const o={}; keys.forEach(k=>{ const d=(stats.res||{})[k]; if(d) Object.entries(d).forEach(([g,[r,w]])=>{ const x=o[g]||(o[g]=[0,0]); x[0]+=r; x[1]+=w; }); }); return o; };
  const R=res(wk), RP=res(prev);
  const play={}; wk.forEach(k=>{ const d=(stats.play||{})[k]; if(d) Object.entries(d).forEach(([g,s])=>play[g]=(play[g]||0)+s); });
  const tot=Object.values(R).reduce((a,[r,w])=>[a[0]+r,a[1]+w],[0,0]);
  const pct=tot[0]+tot[1] ? Math.round(tot[0]/(tot[0]+tot[1])*100) : null;
  const arrow=(a,b)=> b==null||a==null ? '' : a>b+3 ? ' <span class="up">▲</span>' : a<b-3 ? ' <span class="down">▼</span>' : ' <span class="eq">●</span>';
  const cards=el('div','rcards');
  const card=(ic,big,lab)=>cards.appendChild(el('div','rcard',`<div class="ric">${ic}</div><div class="rbig">${big}</div><div class="rlab">${lab}</div>`));
  card('⏱️', Math.round(mins)+tr(' phút',' min')+arrow(mins,minsPrev), tr('tuần này','this week'));
  card('📅', active+'/7', tr('ngày có chơi','days played'));
  card('🎯', pct==null?'—':pct+'%', tr('trả lời đúng','correct answers'));
  card('📖', Object.keys(storyDone? storyDone():{}).length, tr('truyện đã đọc','stories read'));
  const artC=card('🖼️', '…', tr('tranh đã tô','pictures colored'));
  card('📒', (typeof stickerCount==='function'?stickerCount():0)+'', tr('sticker','stickers'));
  if(typeof Art!=='undefined') Art.count().then(n=>{ const b=cards.querySelectorAll('.rcard')[4]; if(b) b.querySelector('.rbig').textContent=n; });   // bản 234: chỉ đếm khoá
  box.appendChild(cards);
  // thời gian theo trò
  const ent=Object.entries(play).filter(([g])=>GAMES[g]).sort((a,b)=>b[1]-a[1]);
  if(ent.length){
    box.appendChild(el('h3',null,'🎮 '+tr('Bé chơi gì nhiều nhất','Most played')));
    const mx=ent[0][1], list=el('div','rbars');
    ent.slice(0,8).forEach(([g,s])=>{ const G=GAMES[g], r=R[g], p=r&&(r[0]+r[1])?Math.round(r[0]/(r[0]+r[1])*100):null, rp=RP[g], pp=rp&&(rp[0]+rp[1])?Math.round(rp[0]/(rp[0]+rp[1])*100):null;
      list.appendChild(el('div','rbar',`<span class="rn">${G.ic} ${tr(G.vi,G.en)}</span><span class="rt"><i style="width:${Math.max(4,s/mx*100)}%"></i></span><span class="rv">${Math.max(1,Math.round(s/60))}′${p!=null?' · '+p+'%'+arrow(p,pp):''}</span>`)); });
    box.appendChild(list);
  }
  // gợi ý cho bố mẹ
  const tips=[];
  const weakG=Object.entries(R).filter(([g,[r,w]])=>GAMES[g] && r+w>=8 && r/(r+w)<0.7).sort((a,b)=>a[1][0]/(a[1][0]+a[1][1])-b[1][0]/(b[1][0]+b[1][1]))[0];
  if(weakG){ const G=GAMES[weakG[0]]; tips.push(tr(`Bé còn hay nhầm ở <b>${G.ic} ${G.vi}</b>. Bố mẹ ngồi chơi cùng bé vài lượt nhé.`, `Your child still struggles with <b>${G.ic} ${G.en}</b>. Try playing it together.`)); }
  const weakItems=Object.values(stats.known).filter(v=>v.bad>=2 && v.bad>=v.ok).sort((a,b)=>b.bad-a.bad).slice(0,6);
  if(weakItems.length) tips.push(tr('Những mục bé hay sai: ','Often missed: ')+weakItems.map(v=>`${v.e} ${v.label}`).join(', ')+'.');
  const learnIds=homeLayout().filter(d=>d.quest==='learn').flatMap(d=>d.ids), learnT=learnIds.reduce((a,g)=>a+(play[g]||0),0), allT=Object.values(play).reduce((a,b)=>a+b,0);
  if(allT>600 && learnT/allT<0.25) tips.push(tr('Tuần này bé chủ yếu chơi vẽ, nhạc và trò chơi. Thử gợi ý bé chơi thêm các trò trong cửa 🔤 Chữ và số và 🌍 Khám phá.', 'Mostly creative play this week. Encourage a few 🔤 Letters & numbers or 🌍 Discover games too.'));
  if(mins>0 && active<=2) tips.push(tr('Chơi đều mỗi ngày 10–15 phút sẽ nhớ lâu hơn chơi dồn một lúc.', 'Short daily sessions (10–15 min) help more than one long session.'));
  if(pct!=null && pct>=90 && tot[0]+tot[1]>=30) tips.push(tr('Bé làm đúng rất nhiều 🎉. Có thể nâng cấp độ cho bé ở nút 🎓.', 'Very high accuracy 🎉. Consider raising the level with the 🎓 button.'));
  if(!mins) tips.push(tr('Tuần này bé chưa chơi. Báo cáo sẽ có khi bé chơi.', 'No play this week yet.'));
  if(tips.length){ box.appendChild(el('h3',null,'💡 '+tr('Gợi ý cho bố mẹ','Tips'))); const ul=el('ul','rtips'); tips.forEach(t=>ul.appendChild(el('li',null,t))); box.appendChild(ul); }
}

/* ---------- SAO LƯU: gom mọi dữ liệu của app vào 1 file .json (không gửi đi đâu) ---------- */
const blob2url = b => new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>res(r.result); r.onerror=rej; r.readAsDataURL(b); });
const url2blob = u => fetch(u).then(r=>r.blob());
function idbAll(name, storeName){
  return new Promise(res=>{ if(!window.indexedDB) return res([]);
    const rq=indexedDB.open(name); rq.onerror=()=>res([]);
    rq.onupgradeneeded=()=>{ try{ rq.transaction.abort(); }catch(e){} res([]); };
    rq.onsuccess=()=>{ const db=rq.result; if(!db.objectStoreNames.contains(storeName)){ db.close(); return res([]); }
      const q=db.transaction(storeName).objectStore(storeName).getAll(); q.onsuccess=()=>{ res(q.result||[]); db.close(); }; q.onerror=()=>{ res([]); db.close(); }; };
  });
}
/* bản 284: mở không ghi số phiên bản (kho tranh đã ở v2 từ bản 234, mở v1 bị VersionError nên mất tranh); lỗi thì reject, giao dịch huỷ nên dữ liệu cũ còn nguyên */
function idbPutAll(name, storeName, keyPath, recs){
  return new Promise((res,rej)=>{ if(!window.indexedDB) return recs.length ? rej(new Error('no-db')) : res();
    const rq=indexedDB.open(name);
    rq.onupgradeneeded=()=>{ if(!rq.result.objectStoreNames.contains(storeName)) rq.result.createObjectStore(storeName,{keyPath}); };
    rq.onerror=()=>rej(rq.error||new Error('idb')); rq.onblocked=()=>rej(new Error('idb-blocked'));
    rq.onsuccess=()=>{ const db=rq.result; let err=null; const fail=()=>{ db.close(); rej(err||new Error('idb')); };
      try{ const t=db.transaction(storeName,'readwrite'), os=t.objectStore(storeName);
        t.oncomplete=()=>{ db.close(); res(); }; t.onabort=()=>{ err=err||t.error; fail(); };
        try{ os.clear(); recs.forEach(r=>os.put(r)); }catch(e){ err=e; t.abort(); }
      }catch(e){ err=e; fail(); } };
  });
}
async function packBlobs(recs, fields){
  const out=[];
  for(const r of recs){ const o={...r}; for(const f of fields) if(o[f] instanceof Blob) o[f]={__blob:await blob2url(o[f])}; out.push(o); }
  return out;
}
async function unpackBlobs(recs){
  for(const r of recs) for(const k of Object.keys(r)) if(r[k] && r[k].__blob) r[k]=await url2blob(r[k].__blob);
  return recs;
}
async function makeBackup(){
  const ls={}; for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(k!=='lastBackup' && k!=='restoreOffer') ls[k]=localStorage.getItem(k); }
  const art=await packBlobs(await idbAll('behocvui-art','art'), ['img','thumb']);
  const media=await packBlobs(await idbAll('behocvui-media','media'), ['photo','voice']);
  const note=await packBlobs(await idbAll('behocvui-note','note'), ['img']);
  const fam=await packBlobs(await idbAll('behocvui-fam','fam'), ['img','thumb']);
  return {app:'be-hoc-vui', v:1, at:new Date().toISOString(), version:APP_VERSION, localStorage:ls, art, media, note, fam};
}
async function restoreBackup(data){
  if(!data || data.app!=='be-hoc-vui' || !data.localStorage) throw new Error('bad');
  // bản 284: giải nén hết ảnh, ghi xong hai kho rồi mới thay localStorage – file hỏng hay ghi lỗi thì dữ liệu đang có còn nguyên
  // bản 381: file cũ không có mục nào (vd. trước bản 376 chưa có 'fam') thì giữ nguyên kho đó trên máy; có mục, kể cả rỗng, thì thay
  const S=[]; for(const [db, st, key, rs] of [['behocvui-art','art','id',data.art], ['behocvui-media','media','key',data.media], ['behocvui-note','note','id',data.note], ['behocvui-fam','fam','id',data.fam]]) if(Array.isArray(rs)) S.push([db, st, key, await unpackBlobs(rs), await idbAll(db, st)]);
  const put=[]; try{ for(const s of S){ await idbPutAll(s[0], s[1], s[2], s[3]); put.push(s); } }
  catch(e){ for(const s of put) await idbPutAll(s[0], s[1], s[2], s[4]).catch(()=>{}); throw e; }
  localStorage.clear();
  Object.entries(data.localStorage).forEach(([k,v])=>{ try{ localStorage.setItem(k,v); }catch(e){} });
}
function backupSection(box){
  const last=+localStorage.getItem('lastBackup')||0, days=last?Math.floor((Date.now()-last)/86400e3):null;
  box.appendChild(el('p',null,tr('Lưu toàn bộ dữ liệu của các bé (hồ sơ, sao, sticker, tranh đã tô, truyện đã đọc, báo cáo, ảnh & giọng bố mẹ thu, cài đặt) vào <b>1 file</b>. Cất file vào iCloud Drive / Tệp, hoặc gửi qua Zalo, AirDrop. Sang máy khác, hoặc lỡ xoá app, chỉ cần bấm <b>Khôi phục</b> và chọn file đó.',
    'Save all data (profiles, stars, stickers, colored pictures, stories, report, your photos & recordings, settings) into <b>one file</b>. Keep it in iCloud Drive/Files or send it via chat/AirDrop. On another device, tap <b>Restore</b> and pick that file.')));
  box.appendChild(el('p',null, last ? tr(`Lần sao lưu gần nhất: <b>${new Date(last).toLocaleDateString('vi-VN')}</b>`+(days>=7?` — ⚠️ đã ${days} ngày, nên sao lưu lại.`:''), `Last backup: <b>${new Date(last).toLocaleDateString()}</b>`+(days>=7?` — ⚠️ ${days} days ago.`:''))
                                    : '⚠️ '+tr('Chưa sao lưu lần nào.','Never backed up.')));
  const bSave=el('button','pbtn','💾 '+tr('Sao lưu','Back up')), bLoad=el('button','pbtn','📂 '+tr('Khôi phục','Restore'));
  const msg=el('div','bkmsg');
  const fi=document.createElement('input'); fi.type='file'; fi.accept='.json,application/json'; fi.hidden=true;
  bSave.onclick=async()=>{
    bSave.disabled=true; msg.textContent='⏳ '+tr('Đang gom dữ liệu…','Collecting…');
    try{
      const data=await makeBackup(), txt=JSON.stringify(data);
      const d=new Date(), name=`be-hoc-vui-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`;
      const file=new File([txt], name, {type:'application/json'});
      let shared=false;
      if(navigator.canShare && navigator.canShare({files:[file]})){
        try{ await navigator.share({files:[file], title:name}); shared=true; }catch(e){ if(e && e.name==='AbortError'){ msg.textContent=tr('Đã huỷ.','Cancelled.'); bSave.disabled=false; return; } }
      }
      if(!shared){ const a=document.createElement('a'); a.href=URL.createObjectURL(file); a.download=name; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); }, 4000); }
      localStorage.setItem('lastBackup', Date.now()); RestoreOffer.off();
      msg.textContent='✅ '+tr(`Đã tạo file ${name} (${Math.max(1,Math.round(txt.length/1024))} KB).`, `Created ${name} (${Math.max(1,Math.round(txt.length/1024))} KB).`);
    }catch(e){ msg.textContent='❌ '+tr('Không sao lưu được: ','Backup failed: ')+(e&&e.message||e); }
    bSave.disabled=false;
  };
  bLoad.onclick=()=>fi.click();
  fi.onchange=async()=>{
    const f=fi.files[0]; fi.value=''; if(!f) return;
    try{
      const data=JSON.parse(await f.text());
      if(data.app!=='be-hoc-vui') throw new Error(tr('Đây không phải file sao lưu của Bé Học Vui','Not a backup file'));
      const kids=(()=>{ try{ return JSON.parse(data.localStorage.profiles||'null'); }catch(e){ return null; } })();
      const who=kids&&kids.length ? kids.map(k=>k.av+' '+(k.name||'bé')).join(', ') : '';
      if(!confirm(tr(`Khôi phục bản sao lưu ngày ${new Date(data.at).toLocaleString('vi-VN')}${who?' ('+who+')':''}?\n\nDữ liệu hiện tại trên máy này sẽ được thay bằng dữ liệu trong file.`,
                     `Restore the backup from ${new Date(data.at).toLocaleString()}${who?' ('+who+')':''}?\n\nCurrent data on this device will be replaced.`))) return;
      msg.textContent='⏳ '+tr('Đang khôi phục…','Restoring…');
      await restoreBackup(data);
      localStorage.setItem('lastBackup', Date.parse(data.at)||Date.now());
      msg.textContent='✅ '+tr('Xong! App sẽ mở lại…','Done! Reloading…');
      setTimeout(()=>location.reload(), 900);
    }catch(e){ msg.textContent='❌ '+tr('Không khôi phục được: ','Restore failed: ')+(e&&e.message||e); }
  };
  const r=el('div','kidrow'); r.append(bSave,bLoad); box.append(r, msg, fi);
}

/* ---------- bố mẹ sắp xếp 5 cửa của màn hình chính (kéo ☰ hoặc ⬆️⬇️, ô chọn chuyển cửa) ---------- */
function homeArrange(host){
  const box=el('div','harr'); host.appendChild(box);
  const state=()=>{ const L=homeLayout(); return {doors:L.map(d=>d.id), ids:Object.fromEntries(L.map(d=>[d.id,[...d.ids]])), custom:L.filter(d=>d.custom).map(d=>d.id)}; };
  const commit=S=>{ saveHomeLayout(S); draw(); };
  const mark=(S,d)=>{ if(!S.custom.includes(d)) S.custom.push(d); };
  const moveDoor=(id,to)=>{ const S=state(), a=S.doors.filter(x=>x!==id); a.splice(Math.max(0,Math.min(to,a.length)),0,id); S.doors=a; commit(S); };
  // chuyển trò: tới cửa `door`, chèn trước trò `before` (null = cuối cửa); `fixed` = bố mẹ chọn chỗ cụ thể
  const moveGame=(id,door,before,fixed)=>{ const S=state(); Object.keys(S.ids).forEach(d=>{ S.ids[d]=S.ids[d].filter(x=>x!==id); });
    const a=S.ids[door], k=before ? a.indexOf(before) : -1; a.splice(k<0 ? a.length : k, 0, id);
    if(fixed) mark(S,door); commit(S); };
  const btn=(cls,txt,on,off)=>{ const b=el('button','pbtn '+cls,txt); b.disabled=!!off; b.onclick=e=>{ e.stopPropagation(); sfx.tap(); on(); }; return b; };
  // kéo bằng tay nắm ☰: thả lên nửa trên = chèn trước, nửa dưới = chèn sau
  const drag=(grip,item,kind)=>{
    let sc=null, st0=0, over=null, hit=null, far=false, py=0, live=false, ldx=0, ldy=0;
    const place=()=>{ item.style.transform=`translate(${ldx}px,${ldy+(sc ? sc.scrollTop-st0 : 0)}px)`; };
    // tự cuộn khi ngón tay ở sát mép khung cuộn (kể cả khi giữ yên)
    const tick=()=>{ if(!live) return; if(sc){ const r=sc.getBoundingClientRect(), v= py<r.top+70 ? -12 : py>r.bottom-70 ? 12 : 0; if(v){ sc.scrollTop+=v; place(); } } requestAnimationFrame(tick); };
    const find=(x,y)=>{ item.style.visibility='hidden'; const e=document.elementFromPoint(x,y); item.style.visibility='';
      if(!e) return null;
      if(kind==='door'){ const d=e.closest('.harr-door'); if(!d || d===item || !box.contains(d)) return null; const r=d.getBoundingClientRect(); return {node:d, after:y>r.top+r.height/2}; }
      const g=e.closest('.harr-game'); if(g && g!==item && box.contains(g)){ const r=g.getBoundingClientRect(); return {node:g, after:y>r.top+r.height/2}; }
      const d=e.closest('.harr-door'); return d && box.contains(d) ? {node:d, end:true} : null; };
    grip.dataset.notap='1';   // tay nắm sắp xếp ở trang bố mẹ: chỉ kéo
    draggable(grip,{
      onStart(){ sc=item.closest('.ppane');
        // kéo cửa: thu gọn mọi cửa chỉ còn tiêu đề để cả 5 cửa nằm trong 1 màn; giữ tay nắm đứng yên dưới ngón tay
        if(kind==='door'){ const y0=grip.getBoundingClientRect().top; box.classList.add('harr-dd'); if(sc) sc.scrollTop+=grip.getBoundingClientRect().top-y0; }
        st0=sc ? sc.scrollTop : 0; item.classList.add('harr-drag'); far=false; ldx=ldy=0; py=grip.getBoundingClientRect().top; live=true; requestAnimationFrame(tick); },
      onMove(dx,dy,ev){
        py=ev.clientY; ldx=dx; ldy=dy; if(Math.abs(dx)>8 || Math.abs(dy)>8) far=true; place();
        hit=find(ev.clientX,ev.clientY); if(over) over.classList.remove('harr-over'); over=hit && hit.node; if(over) over.classList.add('harr-over'); },
      onDrop(x,y){
        live=false; hit=far ? find(x,y) : null; item.classList.remove('harr-drag'); item.style.transform=''; if(over) over.classList.remove('harr-over'); box.classList.remove('harr-dd');
        if(!hit){ draw(); return; }
        const id=item.dataset.id, tid=hit.node.dataset.id;
        if(kind==='door'){ const a=state().doors.filter(x=>x!==id); moveDoor(id, a.indexOf(tid)+(hit.after?1:0)); }
        else if(hit.end){ if(tid===item.closest('.harr-door').dataset.id){ draw(); return; } moveGame(id, tid, null, true); }   // khe trống trong chính cửa của nó: giữ nguyên
        else { const door=hit.node.closest('.harr-door').dataset.id, a=state().ids[door].filter(x=>x!==id), k=a.indexOf(tid)+(hit.after?1:0);
          moveGame(id, door, a[k]||null, true); }
        sfx.tap(); }
    });
  };
  const draw=()=>{
    box.innerHTML='';
    const L=homeLayout(), S=state();
    L.forEach((D,di)=>{
      const dv=el('div','harr-door'); dv.dataset.id=D.id; dv.style.setProperty('--hc', deepBg(D.c));
      const dh=el('div','harr-dh'), grip=el('span','harr-grip','☰');
      dh.append(grip, el('h3',null,`${D.ic} ${tr(D.vi,D.en)}`),
        btn('harr-up','⬆️',()=>moveDoor(D.id,di-1),di===0), btn('harr-down','⬇️',()=>moveDoor(D.id,di+1),di===L.length-1));
      drag(grip,dv,'door');
      const list=el('div','harr-list');
      D.ids.forEach((id,gi)=>{
        const g=GAMES[id], on=settings.enabled[id]!==false, row=el('div','harr-game'); row.dataset.id=id;
        const gg=el('span','harr-grip','☰');
        const t=el('button','gtog'+(on?' on':''),`<span class="gti">${g.ic}</span><span class="gtn">${tr(g.vi,g.en)}</span><span class="gts"></span>`);
        t.onclick=()=>{ const v=!(settings.enabled[id]!==false); settings.enabled[id]=v; if(id==='studio' && v) camConsentMark(); saveSettings(); t.classList.toggle('on',v); sfx.tap();
          if(id==='studio'){ let n=row.querySelector('.camconsent'); if(v){ if(!n){ n=el('p','phint camconsent'); row.appendChild(n); } camConsentInfo(n); } else if(n) n.remove(); camConsentInfo(document.getElementById('camConsent')); } };
        const swap=k=>{ const S2=state(), a=S2.ids[D.id]; [a[gi],a[k]]=[a[k],a[gi]]; mark(S2,D.id); commit(S2); };
        const mv=selectEl(L.map(x=>[x.id,`${x.ic} ${tr(x.vi,x.en)}`]), D.id, v=>{ if(v!==D.id) moveGame(id,v,null,false); });
        mv.classList.add('harr-move'); mv.title=tr('Chuyển sang cửa','Move to door');
        const ctl=el('span','harr-ctl'); ctl.append(btn('harr-up','⬆️',()=>swap(gi-1),gi===0), btn('harr-down','⬇️',()=>swap(gi+1),gi===D.ids.length-1), mv);
        row.append(gg,t,ctl); drag(gg,row,'game'); list.appendChild(row);
      });
      dv.append(dh,list); box.appendChild(dv);
    });
    const rs=el('button','pbtn harr-reset','↺ '+tr('Về mặc định','Reset to default'));
    rs.onclick=()=>{ sfx.tap(); saveHomeLayout(null); draw(); };
    box.appendChild(rs);
  };
  draw();
}

/* Câu gợi ý trò chuyện hôm nay (trang bố mẹ). Ưu tiên: chủ đề bé vừa học hôm nay qua nút Học tiếp → từ bé mới biết → câu chung xoay theo ngày.
   Cùng một ngày luôn ra cùng một câu. */
const TALK_GENERIC = [
  ['Hôm nay con thích trò nào nhất? Vì sao?', 'Which game did you like best today? Why?'],
  ['Con dạy bố mẹ một điều con mới học được nhé!', 'Teach me one thing you learned today!'],
  ['Hôm nay có câu nào khó không? Con đã làm thế nào?', 'Was anything tricky today? What did you do?'],
  ['Con kể cho bố mẹ nghe một câu chuyện con đã đọc nhé!', 'Tell me a story you read!'],
  ['Nếu được vẽ thêm một bức tranh, con sẽ vẽ gì?', 'If you could draw one more picture, what would it be?'],
  ['Con đếm giúp bố mẹ trong nhà mình có mấy cái ghế nhé!', 'Can you count the chairs in our home?'],
  ['Từ tiếng Anh nào con thấy vui tai nhất?', 'Which English word sounds the funniest to you?']];
function talkPrompt(){
  const day=todayKey(), n=[...day].reduce((a,ch)=>a*31+ch.charCodeAt(0)>>>0, 7);
  try{
    const st=Path.state(), done=Object.keys(st.done||{}).filter(k=>st.done[k]===st.day).map(k=>{ const i=k.indexOf('|'), game=k.slice(0,i).split(':')[0]; return {game, topic:k.slice(i+1)}; }).filter(x=>GAMES[x.game] && x.topic);
    if(done.length){ const d=done[n%done.length], G=GAMES[d.game];
      return {src:'topic', text:tr(`Hôm nay con học ${G.vi}: ${d.topic}. Con kể cho bố mẹ nghe con đã làm gì nào?`, `Today you did ${G.en}: ${d.topic}. Can you tell me what you did?`)}; }
    const known=Object.values(stats.known||{}).filter(v=>v && v.label && v.ok>=1);
    if(known.length){ const v=known[n%known.length];
      return {src:'word', text:tr(`Con biết "${v.label}" rồi đấy. Con kể cho bố mẹ nghe về ${v.label} nhé!`, `You know "${v.label}" now. Tell me about it!`)}; }
  }catch(e){}
  const g=TALK_GENERIC[n%TALK_GENERIC.length]; return {src:'generic', text:tr(g[0], g[1])};
}

/* ============ BM1 (bản 247): trang bố mẹ gọn – 3 thẻ đầu trang, 2 khối gập ============
   Không đổi dữ liệu hay khoá lưu; chỉ đổi cách hiện. Lời 3 thẻ: CHỜ DUYỆT. Không phần trăm, không so sánh, không chữ "điểm yếu". */
const BM_DO = ['🧮','🌱','🧩','🤝','💬','🎤','👂','🏎','🏎️','🚦','🔬','👀'];   // mục thuộc khối 🤝 Làm cùng con (theo biểu tượng đầu tiêu đề); còn lại vào 📚 Con đã học
function bmGroup(pane, id, title){ const g=el('div','bmgroup'); g.id=id; g.appendChild(el('h2','bmgh',title)); const list=el('div','bmlist'); g.appendChild(list); pane.appendChild(g); return list; }
/* một mục gập: dòng tiêu đề + tóm tắt một dòng; chạm thì mở */
function pSection(list, title){ const d=el('details','psec pfold'); const sm=el('summary','pfsum', `<span class="pft">${title}</span><small class="pfline"></small>`);
  d.appendChild(sm); list.appendChild(d); return d; }
function bmSummaries(pane){ pane.querySelectorAll('details.pfold').forEach(d=>{ const sm=d.querySelector('.pfline'); if(!sm || sm.textContent) return;
  const t=[...d.children].filter(x=>x.tagName!=='SUMMARY').map(x=>x.textContent).join(' ').replace(/\s+/g,' ').trim(); sm.textContent=t.length>90 ? t.slice(0,88)+'…' : t; }); }
/* tuần bắt đầu thứ Hai */
function bmMonday(d){ d=d?new Date(d):new Date(); const k=(d.getDay()+6)%7; d.setDate(d.getDate()-k); return todayKey(d); }
/* ngân hàng "3 việc làm cùng con" theo môn bé chơi nhiều trong tuần: [thông tin, việc làm, động viên] – CHỜ DUYỆT */
const BM_TIPS = {
  viet:[['Trẻ học đọc nhanh hơn khi được nghe người lớn đọc to mỗi ngày.','Mỗi tối đọc cùng con 1 trang truyện, con chỉ tay theo từng chữ.','Khen con khi con tự đọc được một tiếng mới: "Con tự đọc được rồi!"'],
        ['Hỏi/ngã, l/n là chỗ nhiều bé hay lẫn – không cần vội.','Chơi "tìm đồ có tiếng bắt đầu bằng l" trong nhà 5 phút.','Khen sự cố gắng, không chỉ khen đúng: "Con nghe kỹ lắm!"']],
  math:[['Đếm đồ vật thật giúp con hiểu số tốt hơn đếm thuộc lòng.','Khi dọn đồ, cùng con đếm và chia đồ chơi thành hai nhóm.','Khi con sai, hỏi "Con nghĩ thế nào?" thay vì sửa ngay.'],
        ['Trò chơi có đường số thẳng (như cờ cá ngựa đơn giản) giúp con hiểu số lớn – nhỏ.','Chơi một ván cờ số hoặc đếm bước chân lên cầu thang cùng con.','Khen con khi con tự đếm tiếp: "Con đếm tiếp từ 5 giỏi quá!"']],
  english:[['Trẻ nhớ từ tiếng Anh khi gặp lại từ đó ở đời thật.','Chỉ 3 đồ vật trong nhà và nói tên tiếng Anh cùng con.','Khen con dám nói: "Con nói tiếng Anh rõ quá!" – không cần đúng hết.']],
  art:[['Vẽ và kể lại bức tranh giúp con luyện nói.','Hỏi con: "Trong tranh con vẽ ai? Họ đang làm gì?"','Treo một bức tranh của con lên tường hoặc tủ lạnh.']],
  any:[['Giấc ngủ đủ giúp con nhớ những gì đã học trong ngày.','Hỏi con một câu về điều con thích nhất hôm nay trong bữa tối.','Ôm con và nói: "Bố mẹ thích chơi cùng con."'],
       ['Trẻ học tốt nhất khi được chơi cùng người lớn, không phải chơi một mình.','Ngồi cạnh con chơi một lượt, để con làm "cô giáo" dạy bố mẹ.','Khen con kiên nhẫn: "Con thử lại mấy lần mà không bỏ cuộc!"']],
  /* KT2 (bản 303): mẹo về lời khen – góp vào mọi nhóm. CHỜ DUYỆT */
  khen:[['Khen vừa phải thì con dễ tin hơn: "Đẹp, con chọn màu hợp lắm" thay vì "Đẹp nhất thế giới".','Để con thấy bố mẹ cũng thử lại: "Khó nhỉ, bố thử cách khác… được rồi!"','Nói điều con vừa làm: "Con đếm lại từng quả nên ra đúng rồi."'],
        ['Con làm chưa được thì gợi cách khác, đừng nói "con chưa cố gắng".','Việc chán như dọn đồ chơi: rủ con đóng vai nhân vật con thích.','Rủ con "giúp mẹ một tay" thay vì nói "con là người giúp giỏi".']]
};
const BM_SUBJ = {viet:['viet','letters','rhyme','wordday','retell','wordtree','trace','stories','mixup','bedtime'], math:['math','facts','count','clock','race','numline','shapes','compare'], english:['english','enworld'], art:['color','numpaint','dots','studio','music']};
function bmWeekPlay(){ const play={}; for(let i=0;i<7;i++){ const d=new Date(); d.setDate(d.getDate()-i); const x=(stats.play||{})[todayKey(d)]; if(x) Object.entries(x).forEach(([g,v])=>play[g]=(play[g]||0)+v); } return play; }
function bmThree(){ const wk=bmMonday(), saved=store.get('bmWeek', null);
  if(saved && saved.week===wk && Array.isArray(saved.tip) && saved.tip.length===3) return saved;
  const play=bmWeekPlay(), sc={}; Object.entries(BM_SUBJ).forEach(([k,ids])=>sc[k]=ids.reduce((a,id)=>a+(play[id]||0),0));
  const best=Object.entries(sc).sort((a,b)=>b[1]-a[1])[0], subj=best && best[1]>0 ? best[0] : 'any';
  const bank=BM_TIPS[subj].concat(BM_TIPS.khen), n=[...wk].reduce((a,c)=>a+c.charCodeAt(0),0), tip=bank[n%bank.length];
  const o={week:wk, subj, tip}; store.set('bmWeek', o); return o; }
/* ✨ khoảnh khắc cụ thể tuần này (không phần trăm) */
function bmMoments(){ const out=[], play=bmWeekPlay(), res={};
  for(let i=0;i<7;i++){ const d=new Date(); d.setDate(d.getDate()-i); const x=(stats.res||{})[todayKey(d)]; if(x) Object.entries(x).forEach(([g,[r]])=>res[g]=(res[g]||0)+r); }
  const top=Object.entries(res).filter(([g,r])=>GAMES[g] && r>0).sort((a,b)=>b[1]-a[1])[0];
  if(top){ const G=GAMES[top[0]]; out.push(tr(`Con đã trả lời đúng ${top[1]} câu ${G.ic} ${G.vi}.`, `Answered ${top[1]} ${G.en} questions right.`)); }
  const fav=Object.entries(play).filter(([g])=>GAMES[g] && (!top || g!==top[0])).sort((a,b)=>b[1]-a[1])[0];
  if(fav){ const G=GAMES[fav[0]]; out.push(tr(`Con đã chơi ${G.ic} ${G.vi} khoảng ${Math.max(1,Math.round(fav[1]/60))} phút.`, `Played ${G.en} for about ${Math.max(1,Math.round(fav[1]/60))} min.`)); }
  if(typeof NumBoard!=='undefined'){ const nb=NumBoard.recent(7); if(nb.games) out.push(tr(`Con đã chơi ${nb.games} ván cờ số cùng bạn cáo.`, `Played ${nb.games} number-board games with Fox.`)); }
  const known=Object.values(stats.known||{}).filter(v=>v && v.label && v.ok>=2 && v.ok>v.bad).slice(-3);
  if(out.length<3 && known.length) out.push(tr('Con đã nhớ: '+known.map(v=>(v.e||'')+' '+v.label).join(', ')+'.', 'Remembers: '+known.map(v=>v.label).join(', ')+'.'));
  return out.slice(0,3); }
/* 🌱 con đang tập… (thay "điểm yếu"): tối đa 2 điều, mỗi điều kèm một việc nhỏ */
const BM_PRACTISE = {viet:'đọc cùng con 3 từ có phần này, con chỉ tay theo chữ', math:'cùng con đếm hoặc chia đồ vật thật trong nhà', english:'nói từ tiếng Anh đó khi gặp đồ vật thật', science:'hỏi con một câu "vì sao" khi đi dạo'};
function bmTop(pane){ const wrap=el('div','bmtop'); wrap.id='pBmTop';
  const c1=el('div','bmcard bmwow'); c1.id='pBmWow'; c1.appendChild(el('h3',null,'✨ '+tr('Tuần này con đã…','This week your child…')));
  const M=bmMoments(); if(M.length){ const ul=el('ul','bmul'); M.forEach(m=>ul.appendChild(el('li',null,m))); c1.appendChild(ul); }
  else c1.appendChild(el('p','phint',tr('Tuần này con chưa chơi. Mở một trò cùng con nhé!','Nothing yet this week – open a game together!')));
  /* MA2: một dòng trung tính về lần nhìn liền lâu nhất hôm qua (không màu đỏ, không so sánh) – CHỜ DUYỆT */
  if(typeof EyeRun==='object'){ const y=EyeRun.day(1); if(y>=60){ const p=el('p','bmeye'); p.id='pEyeRun'; p.textContent='👀 '+tr(`Lần ngồi liền lâu nhất hôm qua: ${Math.round(y/60)} phút. Gợi ý: nghỉ mắt sau 20–30 phút.`, `Longest single sitting yesterday: ${Math.round(y/60)} min. Tip: rest the eyes every 20–30 min.`); c1.appendChild(p); } }
  const T=bmThree(), c2=el('div','bmcard bmdo'); c2.id='pBmDo'; c2.appendChild(el('h3',null,'🤝 '+tr('3 việc làm cùng con tuần này','3 things to do together this week')));
  const ul2=el('ul','bmul'); [['💡',T.tip[0]],['🙌',T.tip[1]],['💛',T.tip[2]]].forEach(([i,t])=>ul2.appendChild(el('li',null,i+' '+t))); c2.appendChild(ul2);
  const c3=el('div','bmcard bmgrow'); c3.id='pBmGrow'; c3.appendChild(el('h3',null,'🌱 '+tr('Con đang tập…','Your child is practising…')));
  const W=Review.weak().filter(w=>GAMES[w.game] && !(w.game==='english' && (w.grade==='mn' || +w.grade<=1))).slice(0,2);
  if(!W.length) c3.appendChild(el('p','phint',tr('Chưa có điều gì cần tập thêm. Con đang làm tốt!','Nothing to practise right now – doing great!')));
  W.forEach(w=>{ const G=GAMES[w.game], r=el('div','bmgrowrow');
    r.appendChild(el('p',null,tr(`Con đang tập <b>${w.topic}</b> (${G.ic} ${G.vi}). Gợi ý: ${BM_PRACTISE[w.game]||'cùng con chơi lại một lượt ngắn'}.`, `Practising <b>${w.topic}</b> (${G.en}).`)));
    const b=el('button','btn small',tr('🎯 Luyện cùng con','🎯 Practise together')); b.onclick=()=>{ sfx.tap(); closeParent(); Review.practice(w); }; r.appendChild(b); c3.appendChild(r); });
  wrap.append(c1, c2, c3); wrap.appendChild(el('p','phint bmnote',tr('📝 Lời gợi ý đang chờ duyệt.','📝 Suggestions awaiting review.'))); pane.appendChild(wrap); }

/* ============ BM2 (bản 248): cài đặt theo nhóm, ô tìm không dấu, nhãn "riêng bé" / "cả máy" ============ */
const bmFold=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();
/* nhận khoá của mục theo lời (tiếng Việt) – để gắn nhãn đúng với KID_KEYS / KID_SET */
const BM_KEYMAP = [[/^Giới hạn mỗi ngày/,'limitMin'],[/Gấu nhắc bé nghỉ/,'breakMin'],[/Hiện kỷ lục/,'records'],[/^Nhạc nền/,'bgm'],[/^Hiệu ứng âm thanh/,'sfx'],[/^Bạn Gấu/,'mascot'],
  [/^Màn chính/,'homeStyle'],[/^Rút gọn mỗi cửa/,'trimDoors'],[/^Rương sticker/,'stickers'],[/Nhảy cùng bạn/,'danceSongs'],[/kể mấy truyện/,'bedStories'],[/Truyện tiếng Anh hôm nay/,'bedEn'],
  [/^Ôn xen câu/,'mixPrev'],[/^Toàn màn hình/,'fullscreen'],[/^Thẻ học mầm non/,'mnAge'],[/Thẻ học trong Studio/,'studioCards'],[/^Sáng \/ tối/,'kidTheme'],[/Diện mạo/,'look'],[/Trang trí theo mùa/,'seasonDeco'],
  [/Ngày sinh/,'bday'],[/Phim: phụ đề tiếng Anh/,'enCap'],[/Phim: câu tiếng Việt/,'enSubVi'],[/Phim dừng hỏi bé/,'filmAsk'],[/Số phim tối đa/,'enFilmMax'],[/phần Mở rộng/,'enExtra'],
  [/đọc chậm, rõ/,'enSlow'],[/^Tự đọc câu hỏi tiếng Anh/,'enAutoRead'],[/^Tốc độ đọc khi học/,'readPct'],[/^Đọc lại lần 2/,'readTwice'],[/^Tốc độ đọc$/,'rate'],[/^Cao độ giọng/,'pitch'],
  [/Chế độ chẩn đoán Studio/,'studioDiag'],[/camera và micro trong/,'studioCam'],[/Hoá trang khuôn mặt/,'studioMakeup'],[/Song ca với clip cũ/,'studioDuet'],[/dùng micro trong/,'studioMic'],[/Giọng đóng vai/,'studioVoiceFx'],[/Kiểu dáng cho bé lớn/,'grownStyle'],[/^Ngôn ngữ/,'lang'],[/^Con đang học tới/,'viBai'],[/Buổi tối dịu/,'eveOn'],[/^Giờ ngủ của bé/,'bedTime']];
const bmIsKid=k=>KID_KEYS.includes(k) || KID_SET.includes(k);
function bmScope(r){ const lb=r.querySelector('.lbl'); if(!lb || r.querySelector('.pscope')) return;
  if(!r.querySelector('select, input, .switch')) return;   // chỉ mục cài đặt (có công tắc / ô chọn)
  const raw=lb.textContent.replace(/\s+/g,' ').trim(), m=BM_KEYMAP.find(([re])=>re.test(raw)), k=m && m[1];
  const kid=k ? bmIsKid(k) : /lưu riêng từng bé|per child|chỉ cho bé này|Lưu riêng từng bé/i.test(raw);
  if(k) r.dataset.key=k;
  lb.querySelectorAll('small').forEach(x=>{ if(/^\((lưu riêng từng bé|per child)\)$/.test(x.textContent.trim())) x.remove(); });
  const nm=(kidCur().name||'').trim();
  lb.appendChild(el('small','pscope '+(kid?'kid':'dev'), kid ? '👧 '+tr('riêng bé'+(nm?' '+nm:''),'this child only') : '📱 '+tr('cả máy','whole device'))); }
function bmSettings(P, nav){
  const ids=PTABS.map(t=>t.id).filter(id=>id!=='prog' && id!=='set');
  ids.forEach(id=>P[id].querySelectorAll('.prow').forEach(bmScope));
  const box=el('div','psec bmset'); box.id='pSetHome'; P.set.appendChild(box);
  box.appendChild(el('h2',null,'⚙️ '+tr('Cài đặt','Settings')));
  const q=el('input','bmq'); q.id='pSetSearch'; q.type='search'; q.placeholder='🔍 '+tr('Tìm cài đặt (gõ không dấu cũng được, ví dụ: nhac)','Search settings'); q.setAttribute('autocomplete','off');
  const res=el('div','bmres'); res.id='pSetRes'; box.append(q, res);
  const go=(id, target)=>{ const i=PTABS.findIndex(t=>t.id===id); if(i>=0) nav.children[i].click();
    if(target){ const d=target.closest('details'); if(d) d.open=true; setTimeout(()=>{ try{ target.scrollIntoView({block:'center'}); }catch(e){} target.classList.add('pflash'); setTimeout(()=>target.classList.remove('pflash'),1600); }, 60); } };
  const idx=[]; ids.forEach(id=>{ const t=PTABS.find(x=>x.id===id);
    P[id].querySelectorAll('.prow').forEach(r=>{ const lb=r.querySelector('.lbl'); if(!lb) return; const txt=lb.textContent.replace(/\s+/g,' ').trim(); if(txt) idx.push({id, t, el:r, txt:txt.replace(/(👧|📱).*$/,'').trim(), f:bmFold(txt)}); });
    P[id].querySelectorAll('.psec > h2').forEach(h=>idx.push({id, t, el:h.parentNode, txt:h.textContent.trim(), f:bmFold(h.textContent)})); });
  q.oninput=()=>{ res.innerHTML=''; const v=bmFold(q.value).trim(); if(v.length<2) return;
    const hit=idx.filter(x=>v.split(/\s+/).every(w=>x.f.includes(w))).slice(0,8);
    if(!hit.length){ res.appendChild(el('p','phint',tr('Không thấy cài đặt nào.','No matching setting.'))); return; }
    hit.forEach(x=>{ const b=el('button','bmhit',`<span>${x.t.ic} ${tr(x.t.vi,x.t.en)}</span><b></b>`); b.querySelector('b').textContent=x.txt.slice(0,80); b.onclick=()=>{ sfx.tap(); go(x.id, x.el); }; res.appendChild(b); }); };
  /* tổng quan: mỗi nhóm một ô, ghi giá trị đang đặt của 1–2 mục chính */
  const onoff=v=>v ? tr('bật','on') : tr('tắt','off');
  const last=+localStorage.getItem('lastBackup')||0;
  const SUM={sound:()=>tr('Nhạc nền: ','Music: ')+onoff(settings.bgm)+' · '+tr('Giọng: ','Voice: ')+(settings.voicePack==='ai' ? 'AI' : tr('giọng máy','device')),
    time:()=>tr('Giới hạn: ','Limit: ')+(settings.limitMin ? settings.limitMin+tr(' phút',' min') : tr('không','none'))+' · '+tr('Nhắc nghỉ: ','Breaks: ')+(typeof Rest==='object' && Rest.mins() ? Rest.mins()+tr(' phút',' min') : tr('tắt','off')),
    games:()=>tr('Lớp: ','Grade: ')+levelShort()+' · '+tr('Rương sticker: ','Sticker chest: ')+onoff(settings.stickers!==false),
    media:()=>tr('Camera trong Studio: ','Studio camera: ')+onoff(settings.studioCam!==false),
    look:()=>tr('Ngôn ngữ: ','Language: ')+(LANG==='en'?'English':'Tiếng Việt')+' · '+tr('Bạn Gấu: ','Bear: ')+onoff(settings.mascot),
    access:()=>tr('Êm dịu: ','Calm: ')+onoff(Calm.on())+' · '+tr('Chữ kèm lời: ','Captions: ')+onoff(Caption.on()),
    data:()=>last ? tr(`Sao lưu lần cuối: ${Math.floor((Date.now()-last)/86400e3)} ngày trước`, `Last backup: ${Math.floor((Date.now()-last)/86400e3)} days ago`) : tr('Chưa sao lưu lần nào','Never backed up'),
    sys:()=>tr('Bản ','Version ')+String(APP_VERSION).split('·').pop().trim()};
  const grid=el('div','bmgroups'); ids.forEach(id=>{ const t=PTABS.find(x=>x.id===id), n=P[id].querySelectorAll('.prow').length;
    const b=el('button','bmgcard',`<span class="bmgi">${t.ic}</span><span class="bmgt"><b>${tr(t.vi,t.en)}</b><small>${(SUM[id]||(()=>''))()}</small></span>`); b.dataset.g=id; b.dataset.n=n; b.onclick=()=>{ sfx.tap(); go(id); }; grid.appendChild(b); });
  box.appendChild(grid);
  box.appendChild(el('p','phint',tr('👧 riêng bé: mỗi bé một lựa chọn (đổi bé ở hình đại diện). 📱 cả máy: dùng chung cho mọi bé trên máy này.','👧 this child only: each child has their own choice. 📱 whole device: shared by every child on this device.')));
}

/* ============ MA1 (bản 252): mắt và tư thế – CHỜ DUYỆT ============ */
const EYE_TIPS = [
  ['🌳','Cho con ra ngoài trời ít nhất 2 giờ mỗi ngày, gộp nhiều lần cũng được.','At least 2 hours outdoors a day, in several goes is fine.'],
  ['📏','Máy cách mắt ít nhất 30 cm – khoảng một khuỷu tay của con.','Keep the screen at least 30 cm away – about your child\'s forearm.'],
  ['💺','Dựng iPad trên giá, con ngồi bàn, phòng đủ sáng.','Put the iPad on a stand, sit at a table, in good light.'],
  ['🌙','Tắt màn hình 1 giờ trước khi ngủ.','Screens off 1 hour before bed.'],
  ['📱','Bật Khoảng cách màn hình: Cài đặt → Thời gian sử dụng → Khoảng cách màn hình (iPad có Face ID).','Turn on Screen Distance: Settings → Screen Time → Screen Distance (iPads with Face ID).'],
  ['🏥','Khám mắt định kỳ; thấy con nheo mắt, dụi mắt hay xem rất gần thì đưa con đi khám.','Regular eye checks; if your child squints, rubs their eyes or holds things very close, see an eye doctor.']
];
function eyeSuggest(lv){ return lv<=0 ? {brk:20, text:'nghỉ sau 15–20 phút, cả ngày khoảng 1 giờ', en:'a break every 15–20 min, about 1 hour a day'}
  : lv<=5 ? {brk:30, text:'nghỉ sau 20–30 phút', en:'a break every 20–30 min'} : {brk:45, text:'nghỉ sau 30–45 phút', en:'a break every 30–45 min'}; }
