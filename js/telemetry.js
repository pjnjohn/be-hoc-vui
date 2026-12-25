'use strict';
/* =========================================================
   THỐNG KÊ ẨN DANH + GÓP Ý + TỰ BÁO LỖI
   ---------------------------------------------------------
   ĐIỀN 2 DÒNG DƯỚI ĐÂY (để trống = tắt):
   • goat: tên trang GoatCounter, ví dụ 'behocvui' (từ behocvui.goatcounter.com)
   • form: link Google Form. Muốn app tự điền thông tin máy vào form:
           trong Google Form chọn ⋮ → "Lấy đường liên kết điền sẵn",
           gõ chữ INFO vào ô "Thông tin máy", bấm "Lấy đường liên kết" rồi dán vào đây.
           App sẽ thay chữ INFO bằng phiên bản app + loại máy.
   ---------------------------------------------------------
   Chỉ gửi: trang/trò được mở, phiên bản app, cỡ màn hình, nhóm máy đoán theo cỡ màn (bản 236), lỗi kỹ thuật,
   và một lần 'máy mới' (device-new / device-old) khi máy mở app lần đầu – không có mã máy, không cookie.
   KHÔNG gửi tên bé, ảnh, giọng thu, sao, hay bất kỳ nội dung nào bé làm.
   GoatCounter không dùng cookie. Luôn bật (không có công tắc tắt trong app).
   ========================================================= */
const TELEMETRY = {
  goat: 'trungnguyen',
  form: 'https://docs.google.com/forms/d/e/1FAIpQLSeNVo7Op7Cbr2XXsBhbIxWpKdqiGBDleqiAJscwkWk0jnIR6w/viewform?usp=pp_url&entry.613193589=INFO',
  issues: 'https://github.com/pjnjohn/LearnChildren/issues/new'
};

const Tele = {
  QKEY: 'teleQueue',
  // không đếm khi chạy thử trên máy tính (localhost, mạng nội bộ) để số liệu chỉ là người dùng thật
  local: /^(localhost|127\.|10\.|192\.168\.|\[::1\])/.test(location.hostname) || location.protocol==='file:',
  on(){ return !!TELEMETRY.goat && (!this.local || TELEMETRY.test===true); },
  /* gửi 1 lượt: path = '/' (mở app) hoặc 'game/math', 'error/…' (sự kiện) */
  hit(p, title='', event=true){
    if(!this.on()) return;
    const q=this.queue(); q.push({p:String(p).slice(0,180), t:String(title).slice(0,300), e:event, at:Date.now()+Math.random()});
    // giữ tối đa 20 lượt khi mất mạng; gửi xong xoá ngay (flush). Lượt 'máy mới/cũ' (một lần trong đời máy) luôn được giữ.
    const keep=q.filter(h=>this.once(h.p)), rest=q.filter(h=>!this.once(h.p)).slice(-Math.max(0, 20-keep.length));
    try{ localStorage.setItem(this.QKEY, JSON.stringify(q.filter(h=>keep.includes(h)||rest.includes(h)))); }catch(e){}
    this.flush();
  },
  once(p){ return /^device-(new|old)\//.test(p); },
  queue(){ try{ return JSON.parse(localStorage.getItem(this.QKEY))||[]; }catch(e){ return []; } },
  url(h){
    const s=`${screen.width},${screen.height},${devicePixelRatio||1}`;   // GoatCounter chỉ nhận dạng rộng,cao,tỉ-lệ — sai dạng thì trả 400 và mất lượt
    return `https://${TELEMETRY.goat}.goatcounter.com/count?p=${encodeURIComponent(h.p)}&t=${encodeURIComponent(h.t)}`
         + `&e=${h.e?'true':'false'}&s=${encodeURIComponent(s)}&r=&q=&rnd=${Math.random().toString(36).slice(2)}`;
  },
  send(u){ return fetch(u, {mode:'no-cors', keepalive:true, cache:'no-store', credentials:'omit'}); },
  busy:false,
  async flush(){
    if(this.busy || !this.on() || (navigator.onLine===false)) return;
    this.busy=true;
    const drop=h=>{ const q=this.queue(), i=q.findIndex(x=>x.at===h.at && x.p===h.p); if(i>=0){ q.splice(i,1); try{ q.length ? localStorage.setItem(this.QKEY, JSON.stringify(q)) : localStorage.removeItem(this.QKEY); }catch(e){} } };
    try{
      for(let h; (h=this.queue()[0]); ){          // đọc lại hàng đợi mỗi vòng: lượt mới thêm vào trong lúc gửi không bị mất
        if(Date.now()-h.at > (this.once(h.p) ? 30 : 3)*86400e3){ drop(h); continue; }   // chỉ giữ 3 ngày gần nhất; lượt máy mới giữ 30 ngày
        try{ await this.send(this.url(h)); }catch(e){ break; }   // vẫn mất mạng → để lần sau
        drop(h);
      }
    } finally { this.busy=false; }
  },
  /* mở app: mỗi ngày 1 lượt "/" + 1 sự kiện phiên bản & loại máy */
  start(){
    const day=new Date().toISOString().slice(0,10);
    this.hadDay=!!localStorage.getItem('teleDay');
    if(localStorage.getItem('teleDay')!==day){
      try{ localStorage.setItem('teleDay', day); }catch(e){}
      this.hit('/', 'Mở app', false);
      this.hit('version/'+APP_VERSION, 'Phiên bản');
      this.hit('device/'+this.device().kind, this.device().text);
      if(window.matchMedia && matchMedia('(display-mode: standalone)').matches || navigator.standalone) this.hit('installed', 'Đã thêm vào màn hình chính');
    } else this.flush();
    this.seenOnce(day);
    this.model();
    window.addEventListener('online', ()=>this.flush());
  },
  device(){
    const ua=navigator.userAgent;
    const ipad=/iPad/.test(ua) || (/Macintosh/.test(ua) && 'ontouchend' in document);
    const kind = ipad ? 'ipad' : /iPhone/.test(ua) ? 'iphone' : /Android/.test(ua) ? (/Mobile/.test(ua)?'android-phone':'android-tablet') : 'desktop';
    const ios=(ua.match(/OS (\d+)[_.](\d+)/)||[]).slice(1).join('.');
    const ver=(ua.match(/Version\/([\d.]+)/)||ua.match(/Chrome\/([\d]+)/)||[])[1]||'';
    const a=Math.min(screen.width, screen.height), b=Math.max(screen.width, screen.height), dpr=Math.round((devicePixelRatio||1)*100)/100;
    const grp = (kind==='ipad' || kind==='iphone') ? (this.GUESS[kind][a+'x'+b] || (kind+' ?'+a+'x'+b)) : (kind.startsWith('android') && this.andModel) || '';
    return {kind, text:[kind+(grp ? ' '+grp : ''), ios ? 'iOS '+ios : '', ver ? 'browser '+ver : '', `${a}x${b}@${dpr}`].filter(Boolean).join(' · ')};
  },
  /* CHỈ LÀ ĐOÁN theo cỡ màn (điểm CSS, cạnh ngắn × cạnh dài) – Safari không cho web biết model; nhiều đời máy chung một cỡ */
  GUESS:{
    ipad:{'744x1133':'iPad mini 6/7', '768x1024':'iPad 9.7" đời cũ / mini cũ', '810x1080':'iPad 10.2" (7–9)', '820x1180':'iPad Air 4/5|iPad 10',
          '834x1112':'iPad Air 3 / Pro 10.5"', '834x1194':'iPad Pro 11" / Air 11"', '834x1210':'iPad Pro 11" M4', '1024x1366':'iPad Pro 12.9" / Air 13"', '1032x1376':'iPad Pro 13" M4'},
    iphone:{'320x568':'iPhone SE 1 / 5', '375x667':'iPhone SE 2/3 / 6–8', '414x736':'iPhone 6–8 Plus', '375x812':'iPhone X/XS/11 Pro / 12–13 mini', '414x896':'iPhone XR / XS Max / 11',
          '390x844':'iPhone 12–14', '428x926':'iPhone 12–13 Pro Max / 14 Plus', '393x852':'iPhone 14 Pro / 15 / 16', '430x932':'iPhone 14 Pro Max / 15–16 Plus', '402x874':'iPhone 16 Pro', '440x956':'iPhone 16 Pro Max'}
  },
  andModel:'',
  /* Android Chrome: hỏi model một lần, bất đồng bộ (không chặn) */
  model(){ const d=navigator.userAgentData; if(!d || !d.getHighEntropyValues || this.andModel) return Promise.resolve(this.andModel);
    return d.getHighEntropyValues(['model','platformVersion']).then(v=>{ this.andModel=String(v.model||'').slice(0,40); return this.andModel; }).catch(()=>''); },
  /* một lần trong đời máy: máy mới (device-new) hay máy đã dùng từ trước bản 236 (device-old). Khoá của máy, không theo bé. */
  seenOnce(day){
    if(localStorage.getItem('teleSeen')) return;
    const old=!!this.hadDay; try{ localStorage.setItem('teleSeen', day); }catch(e){ return; }   // đặt trước khi gửi để không gửi hai lần
    const go=()=>{ const d=this.device(); this.hit((old ? 'device-old/' : 'device-new/')+d.kind, d.text); };
    this.model().then(go, go);
  },
  game(id){ this.hit('game/'+id, (typeof GAMES==='object' && GAMES[id]) ? GAMES[id].vi : id); },
  /* lỗi: chỉ báo mỗi loại 1 lần / phiên, tối đa 8 lỗi */
  seen:new Set(),
  error(msg, where=''){
    msg=String(msg||'?').replace(/^Uncaught (Error: )?/,'').replace(/https?:\/\/[^\s)]+\//g,'').slice(0,140);
    if(/ResizeObserver loop|Script error\.?$|extension:\/\//i.test(msg)) return;
    const key=msg+'|'+where; if(this.seen.has(key) || this.seen.size>=8) return; this.seen.add(key);
    const g=(typeof currentGame!=='undefined' && currentGame) || 'home';
    this.hit('error/'+msg, `${APP_VERSION} · ${g} · ${where} · ${this.device().text}`);
    try{ ErrLog.add({msg, where, g}); }catch(e){}
  },
  /* thông tin máy để dán vào góp ý */
  info(){ return `Phiên bản ${APP_VERSION} · ${this.device().text} · ${LANG} · ${settings.voicePack==='ai' ? 'giọng AI' : 'giọng máy'}`; },
  formUrl(){
    if(!TELEMETRY.form) return '';
    return TELEMETRY.form.includes('INFO') ? TELEMETRY.form.replace('INFO', encodeURIComponent(this.info())) : TELEMETRY.form;
  },
  issueUrl(){
    return `${TELEMETRY.issues}?title=${encodeURIComponent('[Góp ý] ')}&body=${encodeURIComponent('Mô tả:\n\n\n---\n'+this.info())}`;
  }
};

/* ĐO TRÒ MỚI (bản 141, theo báo cáo "Mini game thịnh hành có ích cho bé"): ẩn danh, chỉ mã trò + số màn + con số.
   - back/<trò>/<khoảng>: mở lại một trò vào ngày khác ngày đầu chơi (mỗi trò 1 lần/ngày) → bé có quay lại không
   - quit/<trò>/<màn>: vào màn quá 20 giây rồi rời đi mà chưa xong → màn bị bỏ dở
   - solve/<trò>/h0|h1|h2|h3+ (hoặc /miss khi hết lượt): xong màn sau bao nhiêu lần gợi ý
   Tối đa 40 sự kiện đo mỗi ngày mỗi máy. Lưu trên máy: ngày đầu / ngày gần nhất chơi từng trò (không theo bé). */
const Measure = {
  KEY:'teleM', CAP:40, cur:null, log:[],
  day(){ const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; },
  st(){ try{ const o=JSON.parse(localStorage.getItem(this.KEY)); return o && typeof o==='object' ? o : {}; }catch(e){ return {}; } },
  put(o){ try{ localStorage.setItem(this.KEY, JSON.stringify(o)); }catch(e){} },
  send(p, t){ const o=this.st(), d=this.day(); if(o.d!==d){ o.d=d; o.c=0; } if((o.c||0)>=this.CAP) return false; o.c=(o.c||0)+1; this.put(o);
    this.log.push(p); if(this.log.length>50) this.log.shift(); try{ Tele.hit(p, t); }catch(e){} return true; },
  /* mở một trò */
  open(g){ if(!g) return; const o=this.st(), d=this.day(); o.f=o.f||{}; o.l=o.l||{};
    if(!o.f[g]){ o.f[g]=d; o.l[g]=d; this.put(o); return; }
    if(o.l[g]===d) return; o.l[g]=d; this.put(o);
    const k=Math.round((Date.parse(d)-Date.parse(o.f[g]))/864e5), b = k<=1 ? 'd1' : k<=3 ? 'd2-3' : k<=7 ? 'd4-7' : k<=30 ? 'd8-30' : 'd31+';
    this.send(`back/${g}/${b}`, 'Quay lại trò sau '+k+' ngày'); },
  /* bắt đầu một màn (n: số màn hay mã cảnh) */
  lv(g, n){ const c=this.cur; if(c && c.g===g && c.n===String(n) && !c.won) return; this.end(); this.cur={g, n:String(n), at:Date.now(), h:0}; },
  hint(){ if(this.cur) this.cur.h++; },
  win(g, n){ const c=this.cur; if(c && c.g===g && c.n===String(n) && !c.won){ c.won=true; this.send(`solve/${g}/h${c.h>=3 ? '3+' : c.h}`, 'Màn '+n); } },
  miss(g, n){ const c=this.cur; if(c && c.g===g && c.n===String(n) && !c.won){ c.won=true; this.send(`solve/${g}/miss`, 'Màn '+n); } },
  /* rời màn (sang màn khác, về màn chính, ẩn app) */
  end(){ const c=this.cur; this.cur=null; if(c && !c.won && Date.now()-c.at>20000) this.send(`quit/${c.g}/${c.n}`, 'Bỏ dở màn '+c.n+(c.h ? ' sau '+c.h+' gợi ý' : '')); }
};
document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState==='hidden') Measure.end(); });
window.addEventListener('pagehide', ()=>Measure.end());

/* bắt lỗi toàn app (kể cả lỗi khi tải các file sau) */
window.addEventListener('error', e=>{
  if(e.target && e.target!==window && (e.target.src||e.target.href)){   // file không tải được
    const u=String(e.target.src||e.target.href); if(/\.(js|css)(\?|$)/.test(u)) Tele.error('load '+u.split('/').pop(), 'tải file'); return; }
  Tele.error(e.message || (e.error && e.error.message), (e.filename||'').split('/').pop()+':'+(e.lineno||0));
}, true);
window.addEventListener('unhandledrejection', e=>{
  const r=e.reason; Tele.error((r && (r.message||r.name)) || r, 'promise');
});

/* NHẬT KÝ LỖI TRÊN MÁY (xem ở trang bố mẹ → Góp ý & báo lỗi): giới hạn chặt để không tốn bộ nhớ –
   tối đa 5 lỗi gần nhất, mỗi lỗi ≤ 300 ký tự, tự xoá sau 3 ngày (bản gửi đi nằm trong hàng đợi Tele, gửi xong xoá ngay) */
const ErrLog = {
  KEY:'errLog',
  MAX:10, DAYS:3,   // bản 188: giữ 10 lỗi gần nhất cho 🔍 Kiểm tra Studio
  all(){ let L=[]; try{ L=JSON.parse(localStorage.getItem(this.KEY))||[]; }catch(e){}
    const keep=L.filter(x=>Date.now()-x.at < this.DAYS*86400e3);
    if(keep.length!==L.length){ try{ keep.length ? localStorage.setItem(this.KEY, JSON.stringify(keep)) : localStorage.removeItem(this.KEY); }catch(e){} }
    return keep; },
  add(o){ const L=this.all(), x=Object.assign({at:Date.now(), v:APP_VERSION}, o);
    x.msg=String(x.msg||'').slice(0,140); x.where=String(x.where||'').slice(0,160);
    L.push(x); try{ localStorage.setItem(this.KEY, JSON.stringify(L.slice(-this.MAX))); }catch(e){} },
  clear(){ try{ localStorage.removeItem(this.KEY); }catch(e){} },
  text(){ return this.all().map(x=>`${new Date(x.at).toLocaleString('vi-VN')} · ${x.v} · ${x.msg} · ${x.where||''}`).join('\n'); }
};
/* PHÁT HIỆN APP BỊ VĂNG: iPhone/iPad hết bộ nhớ hay WebKit lỗi thì tắt trang mà không có lỗi JS nào.
   Ghi "đang chạy" khi trạng thái đổi (trò nào, mở bao lâu, giọng đang tải tới đâu, có đang đọc không); thoát bình thường
   (ra nền, tải lại, đóng) thì ghi đã thoát. Lần mở sau thấy lần trước dừng giữa chừng mà không thoát
   → ghi nhật ký + tự gửi báo cáo "crash/<trò>". */
const CrashWatch = {
  KEY:'lastRun', g:null, gameAt:0,
  state(){
    const g=(typeof currentGame!=='undefined' && currentGame) || 'home';
    if(g!==this.g){ this.g=g; this.gameAt=Date.now(); }
    const vs='';   // bản 197: bỏ giọng thu sẵn (không còn đếm file giọng đã tải)
    return {v:APP_VERSION, g, t:Date.now(), gameAt:this.gameAt, vs, spk:!!(window.speechSynthesis && speechSynthesis.speaking), hidden:document.visibilityState==='hidden'};
  },
  /* nhẹ cho máy: chỉ ghi khi trạng thái đổi (đổi trò, giọng tải thêm, bắt đầu/dừng đọc, ra nền) hoặc 1 phút/lần */
  last:'', lastAt:0,
  save(extra, force){ try{ const st=Object.assign(this.state(), extra||{}), {t, ...rest}=st, k=JSON.stringify(rest);
    if(!force && !extra && k===this.last && t-this.lastAt<60000) return;
    this.last=k; this.lastAt=t; localStorage.setItem(this.KEY, JSON.stringify(st)); }catch(e){} },
  check(prev){
    if(!prev || prev.hidden || prev.clean || Date.now()-prev.t > 10*60e3) return null;
    const secs=Math.max(0, Math.round((prev.t-(prev.gameAt||prev.t))/1000));
    return `${prev.v} · ${prev.g}${prev.g!=='home'?` (đã mở ≥${secs}s)`:''}${prev.vs?' · giọng '+prev.vs:''}${prev.spk?' · đang đọc':''}`;
  },
  start(){
    let prev=null; try{ prev=JSON.parse(localStorage.getItem(this.KEY)); }catch(e){}
    const where=this.check(prev);
    if(where){ ErrLog.add({msg:'App bị văng / tắt đột ngột', where, g:prev.g, crash:true}); Tele.hit('crash/'+prev.g, where+' · '+Tele.device().text); }
    this.save();
    setInterval(()=>{ if(document.visibilityState==='visible') this.save(); }, 3000);
    document.addEventListener('visibilitychange', ()=>this.save(null, true));
    window.addEventListener('pagehide', ()=>this.save({clean:true}));
  }
};
try{ CrashWatch.start(); }catch(e){}

/* nút góp ý cho trang bố mẹ */
function feedbackSection(box){
  box.appendChild(el('p',null,tr('Gặp lỗi, muốn thêm trò hay truyện, hoặc có ý tưởng? Gửi cho người làm app nhé. Thông tin máy (phiên bản, loại máy) được gửi kèm để dễ sửa lỗi; không gửi tên hay dữ liệu của bé.',
    'Found a bug or have an idea? Send it to us. Device info (app version, device type) is attached; no child data is sent.')));
  const w=el('div','fbrow');
  const f=Tele.formUrl();
  if(f){ const b=el('button','pbtn','💬 '+tr('Góp ý / Báo lỗi','Send feedback')); b.onclick=()=>{ Tele.hit('feedback/form','Mở form góp ý'); window.open(f,'_blank'); }; w.appendChild(b); }
  const gi=el('button','pbtn','🐞 '+tr('Báo lỗi trên GitHub','Report on GitHub')); gi.onclick=()=>window.open(Tele.issueUrl(),'_blank'); w.appendChild(gi);
  const cp=el('button','pbtn','📋 '+tr('Chép thông tin máy','Copy device info'));
  cp.onclick=async()=>{ try{ await navigator.clipboard.writeText(Tele.info()); cp.textContent='✅ '+tr('Đã chép','Copied'); }catch(e){ prompt(tr('Chép dòng này:','Copy this:'), Tele.info()); } };
  w.appendChild(cp); box.appendChild(w);
  box.appendChild(el('p','phint',Tele.info()));
  const L=ErrLog.all();
  if(L.length){
    const lg=el('div','errlog'); lg.id='errLog';
    lg.appendChild(el('p',null,'🐞 '+tr('Lỗi gần đây trên máy này (đã tự gửi cho người làm app):','Recent errors on this device (already reported):')));
    L.slice(-8).reverse().forEach(x=>lg.appendChild(el('p','phint',`${new Date(x.at).toLocaleString(LANG==='en'?'en-GB':'vi-VN')} · ${x.v} · ${x.msg}${x.where?' · '+x.where:''}`)));
    const r=el('div','fbrow');
    const cl=el('button','pbtn','📋 '+tr('Chép nhật ký lỗi','Copy error log'));
    cl.onclick=async()=>{ const t=Tele.info()+'\n'+ErrLog.text(); try{ await navigator.clipboard.writeText(t); cl.textContent='✅ '+tr('Đã chép','Copied'); }catch(e){ prompt(tr('Chép đoạn này:','Copy this:'), t); } };
    const del=el('button','pbtn','🗑️ '+tr('Xoá nhật ký','Clear log')); del.onclick=()=>{ ErrLog.clear(); lg.remove(); };
    r.append(cl, del); lg.appendChild(r); box.appendChild(lg);
  }
  box.appendChild(el('p','phint',tr('App gửi thống kê ẩn danh (trò được chơi, trò nào bé quay lại, màn chơi xong hay bỏ dở và số lần gợi ý, lỗi kỹ thuật) để cải thiện app; không gửi tên, ảnh, giọng hay nội dung bé làm.','The app sends anonymous usage (games played, which games children come back to, levels finished or left, hints used) and error reports; no child name, photo, voice or work is sent.')));
}
