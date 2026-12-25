'use strict';
/* =========================================================
   CORE: tiện ích, âm thanh, giọng đọc, linh vật, hiệu ứng,
   cài đặt, thống kê, ảnh & giọng thu của bố mẹ, khung đố vui
   ========================================================= */
const $ = s => document.querySelector(s);
function el(tag, cls, html){ const e=document.createElement(tag); if(cls) e.className=cls; if(html!=null) e.innerHTML=html; if(tag==='button' && html && html.length<9){ const n=iconName(html); if(n) e.setAttribute('aria-label', n); } return e; }
/* HN2: tên mặc định cho nút chỉ có hình (trình đọc màn hình). Trò muốn tên rõ hơn thì tự đặt aria-label sau đó. Nút đổi hình (▶/⏸) dùng tên chung cho cả hai trạng thái. */
const ICON_NAME = {'🔊':['Nghe lại','Listen again'],'◀':['Trước','Previous'],'‹':['Trước','Previous'],'⏮':['Bài trước','Previous'],'⬅':['Quay lại','Back'],'➡':['Tiếp theo','Next'],'›':['Tiếp theo','Next'],'⏭':['Bài sau','Next'],'▶':['Chạy hoặc dừng','Play or pause'],
  '✕':['Đóng','Close'],'✖':['Không','No'],'☰':['Chọn cái khác','Pick another'],'↩':['Lùi một bước','Undo'],'🗑':['Xoá','Delete'],'⌫':['Xoá','Delete'],'✅':['Xong','Done'],'🔄':['Làm lại','Start over'],'🔁':['Lặp lại','Repeat'],'🌙':['Hẹn giờ tắt','Sleep timer'],
  '👏':['Vỗ tay','Clap'],'❓':['Xem lại','Look again'],'🎁':['Mở quà','Open the present'],'🏆':['Mở quà','Open the present'],'🖼':['Đổi nền','Change background'],'📚':['Về kệ sách','Back to books'],'📱':['Đổi khung hình','Change frame'],'🥁':['Gõ trống','Drum'],'🎵':['Nhạc','Music'],
  '☀':['Mặt trời','Sun'],'🧪':['Lọ thí nghiệm','Bottle'],'🐰':['Bạn thỏ','Bunny'],'⬆':['Lên','Up'],'⬇':['Xuống','Down'],'•':['Nét nhỏ','Thin'],'●':['Nét vừa','Medium'],'⬤':['Nét to','Thick'],'👀':['Xem mẫu','Show me'],'🏠':['Về màn chính','Home'],'✏':['Xếp trò','Arrange']};
function iconName(html){ const n=ICON_NAME[html.replace(/\uFE0F/g,'').trim()]; return n ? n[typeof LANG!=='undefined' && LANG==='en' ? 1 : 0] : ''; }
const rnd = n => Math.floor(Math.random()*n);
const randInt = (a,b) => a + rnd(b-a+1);
const pick = a => a[rnd(a.length)];
function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=rnd(i+1); [a[i],a[j]]=[a[j],a[i]]; } return a; }
const GAMES = {};          // mỗi file trò chơi tự đăng ký vào đây

/* ---------- lưu trữ ---------- */
/* nhiều bé dùng chung máy: các khoá dưới đây lưu riêng cho từng bé (bé đầu tiên 'p0' dùng khoá gốc) */
const KID_KEYS = ['fishGot','fishScene','mermaid','clawGot','clawSet','cowHerd','viRR','decLine','fracLine','pianoSong','viBook','selfVb','mnMath','solveFeel','feelLog','roomVisit','roomNight','artLookN','myColors','artPromptN','writings','handPages','goodDeeds','deedsOn','jobsSeen','shopMode','moveLast','moveRest','movePose','typingStage','codeProjects','clueSeen','netDone','eveSteps','eveDone','wakeTime','bedDark','nowNext','pickNotSpeak','captions','easyText','noteBook','singLang','calmMode','selfBi','sgListen','sgFirst','myShelf','readSeed','selfPage','barLv','countMode','demoTry','together','stars','stats','stickerPage','stickerSeen','chest','storiesRead','today','songCat','singMode','memPairs','quest','streak','stkOwned','review','mini','homeLayout','lastPlayed','doorShown','path','logicBest','logicMap','logicMine','reflexHits','corner','jokeSeen','pathMode','talkN','kidRec','kidRecAt','retellLv','retellDone','factBook','sortMode','sortRule','sortLevel','marketLen','viWords','askN','canDo','chapDone','metrics','demoSeen','enSeen','enBed','enMoments','enwTopic','enProbe','readPct','readTwice','filmAsk','readFollow','look','seasonDeco','bday','kidTheme','bdayGreet','schoolGreet','kidSet','roomLayout','enPlaySeen','puzDone','puzFav','puzCur','puzCat','viBai','gradePick','storyLast','viRegion','viListen','viListenOff','numBoard','raceMic','bmWeek','labHome','potDays','eyeRun','eveOn','bedTime','firstDone','setupDone','coPlay','coRoles','tipsSeen','tetJars','tetCards','studioFrame'];
let KID = (()=>{ try{ return localStorage.getItem('kid') || 'p0'; }catch(e){ return 'p0'; } })();
const store = {
  _k(k){ return (KID!=='p0' && KID_KEYS.includes(k)) ? k+'@'+KID : k; },
  get(k, def){ try{ const v=localStorage.getItem(this._k(k)); return v==null ? def : JSON.parse(v); }catch(e){ return def; } },
  set(k, v){ try{ localStorage.setItem(this._k(k), JSON.stringify(v)); }catch(e){} }
};
/* bản 198: máy mới hoặc biểu tượng mới (iPad: xoá biểu tượng app là xoá luôn bộ nhớ của app) → 3 ngày đầu màn hình chính mời bố mẹ khôi phục bản sao lưu */
try{ if(localStorage.length===0 && !window.BHV_TEST) localStorage.setItem('restoreOffer', String(Date.now())); }catch(e){}
const kidList = () => store.get('profiles', null) || [{id:'p0', name:'', av:'🧒'}];
const kidCur = () => kidList().find(p=>p.id===KID) || kidList()[0];
const settings = Object.assign({enabled:{}, limitMin:0, bgm:false, sfx:true, rate:0.85, mascot:true, lang:'vi', theme:'auto', level:'mn', callName:'con'}, store.get('settings', {}));
delete settings.studioDiag;   // bản 248: chẩn đoán Studio chỉ dùng trong phiên đang mở – mở lại app là tắt
// bản 125: nhạc nền đã có nhiều giai điệu theo cảnh → bật sẵn một lần (bố mẹ tắt lại bằng nút 🎵 hay trang bố mẹ); bộ test giữ tắt
if(!settings.musicV2 && !window.BHV_TEST){ settings.musicV2=true; settings.bgm=true; store.set('settings', settings); }
/* bản 106: chưa chọn giọng → mặc định giọng AI (đọc mọi câu, tải ngầm ~80 MB một lần lúc ở màn hình chính). Bố mẹ đã chọn giọng khác thì giữ.
   Bài test tự động (window.BHV_TEST) giữ giọng của máy để không tải mô hình. */
if(settings.voicePack===undefined && !window.BHV_TEST) settings.voicePack='ai';
/* bản 197: bỏ giọng thu sẵn mp3 (HoaiMy/NamMinh) – chỉ còn giọng AI → giọng máy. Máy đang chọn HoaiMy/NamMinh chuyển sang giọng AI (tự tải ngầm) */
if(settings.voicePack==='hoaimy' || settings.voicePack==='namminh'){ settings.voicePack='ai'; store.set('settings', settings); }
// bản 153: 🎬 Studio đang thử nghiệm → ẩn cho tới khi bố mẹ bật trong danh sách trò
if(settings.enabled.studio===undefined) settings.enabled.studio=false;
// mỗi bé có cấp độ và cách gọi riêng (bé đầu tiên chưa đặt tên thì dùng cài đặt chung như trước)
if(kidCur().level) settings.level = kidCur().level;
settings.callName = kidCur().callName || kidCur().name || (KID==='p0' ? settings.callName : 'con');
/* GD2 (bản 224): cài đặt dành cho bé lưu RIÊNG TỪNG BÉ (khoá kidSet trong KID_KEYS). Bé chưa đặt thì dùng giá trị chung cũ của máy (không mất cài đặt cũ).
   Bản lưu chung giữ nguyên giá trị cũ của các khoá này – bé A đổi không kéo theo bé B. Mục của máy (giọng đọc, tốc độ đọc, Studio, ngôn ngữ…) vẫn dùng chung */
const KID_SET = ['limitMin','breakMin','bgm','mascot','homeStyle','trimDoors','stickers','talkTips','storyAsk','storyTell','danceSongs','bedStories','bedEn','enTerm','enSubVi','enSlow','enShowText','enFilmMax','enExtra','enCap','enBook','enAutoRead','mnAge','studioMakeup','studioDuet','musicVol'];
const SHARED0 = {}; KID_SET.forEach(k=>{ if(k in settings) SHARED0[k]=settings[k]; });
{ const o=store.get('kidSet', null); if(o && typeof o==='object') KID_SET.forEach(k=>{ if(k in o){ if(o[k]===null) delete settings[k]; else settings[k]=o[k]; } }); }
function saveSettings(){ const g=Object.assign({}, settings), ks={}; KID_SET.forEach(k=>{ ks[k]=k in settings ? settings[k] : null; if(k in SHARED0) g[k]=SHARED0[k]; else delete g[k]; });
  store.set('settings', g); store.set('kidSet', ks);
  const L=kidList(), p=L.find(x=>x.id===KID);
  if(p && (p.level!==settings.level || p.callName!==settings.callName)){ p.level=settings.level; p.callName=settings.callName; store.set('profiles', L); } }
/* ---------- ngôn ngữ: 'vi' hoặc 'en' ---------- */
let LANG = settings.lang==='en' ? 'en' : 'vi';
/* bản 188: promise bị từ chối cũng ghi vào sổ lỗi trên máy (ErrLog ở telemetry.js) để 🔍 Kiểm tra Studio hiện ra */
window.addEventListener('unhandledrejection', e=>{ try{ const r=e.reason; ErrLog.add({msg:(r && r.name ? r.name+': ' : '')+((r && r.message) || r), where:'promise'}); }catch(x){} });
const APP_VERSION = '2026-12-25 · 393';   // hiện ở trang bố mẹ để biết máy đã nhận bản mới chưa
const STUDIO_CACHE_NAME = 'be-hoc-vui-studio-1';   // bộ nhớ riêng của Studio, phải trùng STUDIO_CACHE trong sw.js (test mini-studio-3d kiểm)
const tr = (vi, en) => LANG==='en' ? en : vi;
/* bản 89: bố mẹ tắt được phần thi đua với chính mình (kỷ lục, số bước ít nhất). Vẫn lưu số liệu, chỉ không hiện / không nói */
const recordsOn = () => settings.records!==false;
function applyTheme(){ const t=(typeof store==='object' && store.get('kidTheme', null)) || settings.theme, R=document.documentElement; if(t==='light'||t==='dark') R.dataset.theme=t; else delete R.dataset.theme;
  /* data-mode = chế độ đang hiện thật (tự động theo máy hoặc bố mẹ chọn): CSS các bài kéo-thả dùng [data-mode=dark] */
  R.dataset.mode = t==='dark' || (t!=='light' && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light'; }
applyTheme();
try{ matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme); }catch(e){}
/* màu nền có chữ trắng: đậm dần (giữ tông) tới khi chữ trắng đủ rõ (tương phản ≥ 3.2 – chữ to, đậm) */
function deepBg(hex){
  let c=String(hex).replace('#',''); if(c.length===3) c=[...c].map(x=>x+x).join(''); if(!/^[0-9a-f]{6}$/i.test(c)) return hex;
  let [r,g,b]=[0,2,4].map(i=>parseInt(c.slice(i,i+2),16));
  const lum=(...v)=>{ const f=x=>{ x/=255; return x<=0.03928?x/12.92:Math.pow((x+0.055)/1.055,2.4); }; return 0.2126*f(v[0])+0.7152*f(v[1])+0.0722*f(v[2]); };
  for(let i=0;i<30 && 1.05/(lum(r,g,b)+0.05)<3.2;i++){ r*=0.94; g*=0.94; b*=0.94; }
  return '#'+[r,g,b].map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''); }
const stats = Object.assign({days:{}, bonus:{}, games:{}, known:{}}, store.get('stats', {}));
let statsTimer=null;
function saveStats(){ clearTimeout(statsTimer); statsTimer=setTimeout(()=>store.set('stats', stats), 300); }
function todayKey(d=new Date()){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
let currentGame = null;
/* ghi lại kết quả học: ok=true/false, key = mục đang hỏi */
function track(ok, key, label, emo){ if(!currentGame) return; trackIn(stats, currentGame, ok, key, label, emo); saveStats(); }
/* CN2 (bản 292): ghi vào một bộ thống kê bất kỳ – trò hai người ghi cho hồ sơ của từng bé */
function trackIn(stats, currentGame, ok, key, label, emo){
  const g = stats.games[currentGame] || (stats.games[currentGame]={right:0, wrong:0});
  ok ? g.right++ : g.wrong++;
  // kết quả theo ngày + theo trò (cho báo cáo tuần)
  const dk=todayKey(); stats.res=stats.res||{};
  const dr=stats.res[dk]||(stats.res[dk]={}), gr=dr[currentGame]||(dr[currentGame]=[0,0]); gr[ok?0:1]++;
  if(key!=null){
    const k=currentGame+':'+key;
    const r = stats.known[k] || (stats.known[k]={ok:0, bad:0, label:label||String(key), e:emo||''});
    ok ? r.ok++ : r.bad++;
    // ôn tập ngắt quãng: đúng thì hẹn lâu hơn (0,1,2,4,7,14 ngày), sai thì về hộp 0 và hỏi lại sớm
    const DAYS=[0,1,2,4,7,14]; r.t=Date.now();
    if(ok){ if(!r.due || r.due<=Date.now()+3600e3) r.box=Math.min(5,(r.box||0)+1); }
    else r.box=0;
    r.due=Date.now()+DAYS[r.box||0]*86400e3;
  }
}

/* ---------- session (chặn callback cũ khi đổi màn) ---------- */
let session = 0;
function later(fn, ms){ const s=session; setTimeout(()=>{ if(s===session) fn(); }, ms); }

/* ---------- âm thanh tổng hợp (không cần file) ---------- */
let actx = null, noiseBuffer = null;
/* iPhone/iPad: khi gạt công tắc im lặng, Safari tắt tiếng Web Audio (đàn, trống, hiệu ứng, giọng thu sẵn).
   Chuyển phiên âm thanh sang kiểu "phát nhạc" để vẫn nghe được: iOS 17+ có navigator.audioSession,
   máy cũ hơn thì phát lặp một đoạn âm thanh im lặng bằng thẻ <audio>. */
let silentEl=null;
const SILENT_MP3='data:audio/mpeg;base64,SUQzBAAAAAAAIlRTU0UAAAAOAAADTGF2ZjYzLjEuMTAxAAAAAAAAAAAAAAD/4zjAAAAAAAAAAAAASW5mbwAAAA8AAAAJAAADYABVVVVVVVVVVVVVVWpqampqampqampqgICAgICAgICAgICVlZWVlZWVlZWVlaqqqqqqqqqqqqqqwMDAwMDAwMDAwMDV1dXV1dXV1dXV1erq6urq6urq6urq//////////////8AAAAATGF2YzYzLjEuAAAAAAAAAAAAAAAAJAJgAAAAAAAAA2BQ32evAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/4xjEAAAAA0gAAAAATEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVX/4xjEOwAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVX/4xjEdgAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVX/4xjEsQAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVX/4xjExAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVX/4xjExAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/4xjExAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/4xjExAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/4xjExAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU=';
function mediaSession(){
  try{ if(navigator.audioSession){ navigator.audioSession.type=(typeof Studio==='object' && Studio.live && Studio.micTrack && Studio.micTrack()) ? 'play-and-record' : 'playback'; return; } }catch(e){}   // bản 188: Studio đang giữ micro thì không đặt lại 'playback' (iOS sẽ cắt micro)
  if(!silentEl && /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent) && 'ontouchend' in document){
    silentEl=new Audio(SILENT_MP3); silentEl.loop=true; silentEl.setAttribute('playsinline','');
  }
  if(silentEl && silentEl.paused) silentEl.play().catch(()=>{});
}
/* iPad/iPhone: AudioContext hay bị chuyển sang "interrupted" (khi giọng máy đọc, có cuộc gọi, khoá màn hình…)
   và KHÔNG tự chạy lại → im bặt nhạc & tiếng "đúng rồi". Hễ chưa "running" là gọi resume(),
   kẹt quá lâu thì tạo AudioContext mới. */
let ttsPrimed=false, actxStuck=0;
/* GC3a (bản 370): MỘT bộ trộn cho cả app. giọng → voice; nhạc nền → music → musicVol → duckG; môi trường (bể cá…) → env → duckG; hiệu ứng → sfx; nhạc chính của trò → play.
   Có giọng nói thì chỉ duckG nhỏ xuống 14 dB. Mọi thứ qua master rồi bộ chặn đỉnh. build(ctx) là hàm thuần để test dựng trên OfflineAudioContext. */
function ramp(p, v, tau){ const c=Mix.ctx; if(!c) return; const t=c.currentTime; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.setTargetAtTime(v, t, tau); }
const Mix = {
  ctx:null, vol:1,
  build(ctx){
    const G=v=>{ const g=ctx.createGain(); g.gain.value=v; return g; }, F=(type, f)=>{ const b=ctx.createBiquadFilter(); b.type=type; b.frequency.value=f; b.Q.value=0.707; return b; };
    const voice=G(1), hp=F('highpass', 70), music=F('lowpass', 6000), musicVol=G(this.vol), duckG=G(1), env=G(0.5), sfx=G(0.7), slp=F('lowpass', 8000), play=G(1), master=G(1), lim=ctx.createDynamicsCompressor();
    lim.threshold.value=-3; lim.knee.value=0; lim.ratio.value=20; lim.attack.value=0.003; lim.release.value=0.25;
    voice.connect(hp); hp.connect(master); music.connect(musicVol); musicVol.connect(duckG); env.connect(duckG); duckG.connect(master); sfx.connect(slp); slp.connect(master); play.connect(master); master.connect(lim); const out=G(0.82); lim.connect(out); out.connect(ctx.destination);   // bộ nén của trình duyệt tự nâng 1,7 dB: hạ lại đúng mức
    return {voice, music, musicVol, env, sfx, play, duckG, master, lim}; },
  /* GC3b (bản 371): mức nhạc nền bố mẹ chọn, lưu theo bé (settings.musicVol): Nhỏ −6 dB · Vừa · To hơn +4 dB */
  VOLS:{s:0.5, m:1, l:1.58},
  setVol(){ this.vol=this.VOLS[settings.musicVol]||1; if(this.ctx && this.musicVol) ramp(this.musicVol.gain, this.vol, 0.1); },
  attach(ctx){ this.vol=this.VOLS[settings.musicVol]||1; Object.assign(this, this.build(ctx)); this.ctx=ctx; if(Duck.n) this.duckG.gain.value=Duck.LOW; }
};
/* Giọng đang nói thì nhạc nhỏ xuống: hạ ~80 ms, giữ 250 ms sau câu cuối, nhả ~400 ms. Mỗi lần nói giữ một thẻ riêng, nên câu cũ kết thúc trễ không làm nhạc to lên giữa câu mới. */
const Duck = {
  LOW:0.2, set:new Set(), hold:null, get n(){ return this.set.size; },
  on(){ const k={}; this.set.add(k); clearTimeout(this.hold); if(Mix.duckG) ramp(Mix.duckG.gain, this.LOW, 0.027); return k; },
  off(k){ if(!k || !this.set.delete(k) || this.n) return; this.wait(); },
  wait(){ clearTimeout(this.hold); this.hold=setTimeout(()=>{ if(!this.n) this.release(); }, 250); },
  release(){ if(Mix.duckG) ramp(Mix.duckG.gain, 1, 0.133); },
  reset(){ if(!this.n) return; this.set.clear(); this.wait(); }
};
function makeCtx(){
  const AC = window.AudioContext||window.webkitAudioContext; if(!AC) return null;
  try{ Music.detach(); }catch(e){}   // giữ bài và chỗ đang phát để phát tiếp trên context mới
  try{ if(actx && actx.close) actx.close().catch(()=>{}); }catch(e){}
  const c = actx = new AC(); noiseBuffer=null; actxStuck=0; Mix.attach(actx);
  actx.onstatechange=()=>{ if(actx!==c) return; if(c.state==='running'){ Music.back(); return; } if(c.state!=='closed') c.resume().catch(()=>{});
    if(c.state==='interrupted') setTimeout(()=>{ if(actx===c && c.state==='interrupted') audioAway=true; }, 1000); };   // iOS: cuộc gọi, Siri… – cú chạm kế tiếp làm mới âm thanh
  if(actx.state==='running') Music.back();
  return actx;
}
function wakeAudio(){
  if(!actx) return;
  if(actx.state==='closed'){ makeCtx(); return; }
  if(actx.state!=='running'){
    actx.resume().catch(()=>{});
    if(++actxStuck>3) makeCtx();          // chạm 4 lần vẫn không chạy → làm mới
    if(actx.state==='suspended') actx.resume().catch(()=>{});
  } else actxStuck=0;
}
function unlockAudio(gesture=true){   // gesture=false: pointerdown (iOS chưa coi là cú chạm cho media) → chưa mồi tiếng
  mediaSession();
  try{ if(!actx) makeCtx(); wakeAudio(); }catch(e){}
  if(!ttsPrimed && 'speechSynthesis' in window){ ttsPrimed=true; const u=new SpeechSynthesisUtterance(' '); u.volume=0; speechSynthesis.speak(u); }
  if(gesture){ primeSfx(); mixPrime(); } if(typeof Music!=='undefined') Music.sync();
}
/* iOS: phát một mẫu im lặng trong cú chạm để mồi; 1,5 giây sau context vẫn không chạy, hai lần liền như vậy thì nhạc nền quay về thẻ <audio> (không nhỏ xuống được khi có giọng) */
let mixT=0, mixBad=0;
function mixPrime(){ const c=actx; if(!c) return; try{ const s=c.createBufferSource(); s.buffer=c.createBuffer(1, 1, 22050); s.connect(Mix.master); s.start(); }catch(e){}
  if(mixT) return; mixT=setTimeout(()=>{ mixT=0; if(!actx || document.hidden) return; if(actx.state==='running') mixBad=0; else if(++mixBad>=2) Music.toEl(); }, 1500); }
// chạm vào màn hình là đánh thức âm thanh (cần cử chỉ của người dùng thì iPad mới cho phát)
/* iPhone: đưa app ra nền rồi mở lại (không tắt hẳn) → Safari hay để AudioContext báo "running" nhưng câm, giọng máy thì kẹt hàng đợi.
   Cú chạm đầu tiên sau khi quay lại: bật lại phiên âm thanh, gỡ kẹt và mồi lại giọng máy, tạm dừng rồi chạy lại AudioContext;
   sau đó nếu đồng hồ của nó vẫn đứng im thì tạo AudioContext mới (cú chạm kế tiếp sẽ cho nó chạy). */
let audioAway=false;
function reviveAudio(){
  audioAway=false; actxStuck=0; mediaSession();
  try{ if('speechSynthesis' in window){ speechSynthesis.cancel(); speechSynthesis.resume(); const u=new SpeechSynthesisUtterance(' '); u.volume=0; speechSynthesis.speak(u); } }catch(e){}
  const c=actx; if(!c || c.state!=='running') return;
  const t0=c.currentTime;
  try{ c.suspend().then(()=>c.resume()).catch(()=>{}); }catch(e){}
  setTimeout(()=>{ if(actx===c && (c.state!=='running' || c.currentTime===t0)) makeCtx(); }, 700);
}
['pointerdown','touchend','click'].forEach(ev=>document.addEventListener(ev, ()=>{ const g=ev!=='pointerdown'; if(g && audioAway) reviveAudio(); if(!actx || actx.state!=='running') unlockAudio(g); else { actxStuck=0; if(silentEl && silentEl.paused) silentEl.play().catch(()=>{}); if(g) primeSfx(); Music.sync(); } }, {passive:true, capture:true}));
document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState==='visible') wakeAudio(); else { audioAway=true; Duck.reset(); } if(typeof Music!=='undefined') Music.sync(); });
window.addEventListener('pageshow', ()=>wakeAudio());
function getNoise(){
  if(!noiseBuffer && actx){
    noiseBuffer = actx.createBuffer(1, actx.sampleRate, actx.sampleRate);
    const d=noiseBuffer.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
  }
  return noiseBuffer;
}
/* HN1 (bản 315): 🌿 Êm dịu – iPad bật "Giảm chuyển động" hoặc bố mẹ bật cho bé này (calmMode).
   sys(): chỉ bớt chuyển động như cũ. on(): thêm tiếng và nhạc nhỏ một nửa, màu nền dịu, không pháo hoa. Mọi trò hỏi isCalm(), không gọi matchMedia. */
const Calm = {
  _on:null, _media:new Map(), LEVEL:0.1,
  sys(){ return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); },
  on(){ if(this._on===null) this._on=!!store.get('calmMode', false); return this._on; },
  vol(v, force){ return this.on() && !force ? v*0.5 : v; },
  set(v){ store.set('calmMode', !!v); this._on=!!v; this.apply(); },
  apply(){ const on=this.on(); document.body.classList.toggle('calm', on);
    /* luật CSS "giảm chuyển động" sẵn có: bật luôn khi Êm dịu, không phải chép lại */
    for(const sh of document.styleSheets){ let R; try{ R=sh.cssRules; }catch(e){ continue; } for(const r of R){ if(!r.media || !/prefers-reduced-motion/.test(this._media.get(r) || r.media.mediaText)) continue; if(!this._media.has(r)) this._media.set(r, r.media.mediaText); r.media.mediaText=on ? 'all' : this._media.get(r); } }
    const lv=on ? this.LEVEL/2 : this.LEVEL; if(Music.level!==lv){ Music.level=lv; Music.relevel(); } for(const k in SFX_WAV) delete SFX_WAV[k]; }
};
function isCalm(){ return Calm.on() || Calm.sys(); }
/* GC3c (bản 379): lên bằng đường thẳng (đường mũ từ 0,0001 im rồi vọt, nghe như tiếng gõ gắt), tắt dần mềm */
function env(g, t, vol, dur, attack=0.02){
  const A=Math.min(attack, dur/2); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+A); g.gain.setTargetAtTime(0,t+A,dur/4);
}
const envEnd = dur => dur*1.6+0.05;   // tới đây tiếng đã nhỏ hơn 0,3% nên dừng không lách tách
function tone(freq, dur=0.15, type='sine', when=0, vol=0.22, force=false){
  if(actx && actx.state!=='running') actx.resume().catch(()=>{});
  if(!actx || (!settings.sfx && !force)) return;
  const t=actx.currentTime+when, o=actx.createOscillator(), g=actx.createGain();
  o.type=type; o.frequency.setValueAtTime(freq,t); env(g,t,Calm.vol(vol,force),dur);
  o.connect(g); g.connect(Mix.sfx); o.start(t); o.stop(t+envEnd(dur));
}
function slide(f1, f2, dur=0.2, type='sine', when=0, vol=0.2, force=false){
  if(!actx || (!settings.sfx && !force)) return;
  const t=actx.currentTime+when, o=actx.createOscillator(), g=actx.createGain();
  o.type=type; o.frequency.setValueAtTime(f1,t); o.frequency.exponentialRampToValueAtTime(f2,t+dur); env(g,t,Calm.vol(vol,force),dur);
  o.connect(g); g.connect(Mix.sfx); o.start(t); o.stop(t+envEnd(dur));
}
function noise(dur=0.2, ftype='highpass', freq=1000, vol=0.2, when=0, force=false, q=1, attack=0.015){
  if(!actx || (!settings.sfx && !force)) return;
  const t=actx.currentTime+when, s=actx.createBufferSource(), f=actx.createBiquadFilter(), g=actx.createGain();
  s.buffer=getNoise(); f.type=ftype; f.frequency.value=freq; f.Q.value=q; env(g,t,Calm.vol(vol,force),dur,attack);
  s.connect(f); f.connect(g); g.connect(Mix.sfx); s.start(t); s.stop(t+envEnd(dur));
}
/* Tiếng đúng / thắng: tạo sẵn thành file WAV và phát bằng thẻ <audio>.
   Trên iPad/điện thoại, Web Audio hay bị tắt ngang khi giọng đọc bắt đầu cùng lúc → mất tiếng "ting ting".
   Thẻ <audio> không bị như vậy. Không phát được thì quay về cách cũ. */
function pcmNotes(notes, total){
  const sr=22050, n=Math.ceil(sr*total), d=new Float32Array(n);
  notes.forEach(([f,at,dur,type,vol])=>{ const s0=Math.floor(at*sr), len=Math.floor(dur*sr);
    for(let i=0;i<len && s0+i<n;i++){ const t=i/sr, ph=(f*t)%1;
      const w = type==='tri' ? 1-4*Math.abs(ph-0.5) : Math.sin(2*Math.PI*ph);
      const env=Math.min(1,i/(0.02*sr))*Math.exp(-4.2*t/dur); d[s0+i]+=w*env*vol; } });
  return d;
}
function wavURL(notes, total){
  const sr=22050, d=pcmNotes(notes, total), n=d.length;
  const buf=new ArrayBuffer(44+n*2), v=new DataView(buf), w=(o,str)=>{ for(let i=0;i<str.length;i++) v.setUint8(o+i,str.charCodeAt(i)); };
  w(0,'RIFF'); v.setUint32(4,36+n*2,true); w(8,'WAVE'); w(12,'fmt '); v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,1,true);
  v.setUint32(24,sr,true); v.setUint32(28,sr*2,true); v.setUint16(32,2,true); v.setUint16(34,16,true); w(36,'data'); v.setUint32(40,n*2,true);
  for(let i=0;i<n;i++) v.setInt16(44+i*2, Math.max(-1,Math.min(1,d[i]))*32767, true);
  return URL.createObjectURL(new Blob([buf],{type:'audio/wav'}));
}
const SFX_WAV={}; let sfxWavOk=typeof Audio!=='undefined' && typeof Blob!=='undefined';
/* iPhone chỉ cho thẻ <audio> phát "tự động" (lúc tự chuyển câu, sau khi thả thẻ…) nếu thẻ đó đã từng phát trong một cú chạm.
   Nên tạo sẵn 3 thẻ mỗi tiếng và "mồi" chúng (phát tắt tiếng rồi dừng) ngay ở cú chạm đầu tiên. */
const SFX_N=3;
function sfxPool(name){
  if(!SFX_WAV[name]) sfxWav.make(name);
  const S=SFX_WAV[name];
  while(S.pool.length<SFX_N){ const a=new Audio(S.url); a.setAttribute('playsinline',''); a.preload='auto'; S.pool.push(a); }
  return S;
}
function primeSfx(){
  if(!sfxWavOk) return;
  try{ for(const n of ['good','win']) for(const a of sfxPool(n).pool){ if(a.__primed) continue; a.__primed=true; a.__priming=true; a.muted=true;
    // mồi xong mà thẻ đã được dùng để phát thật (__claimed) thì không dừng nó
    const p=a.play(); const done=()=>{ a.__priming=false; if(a.__claimed){ a.__claimed=false; return; } try{ a.pause(); a.currentTime=0; }catch(e){} a.muted=false; };
    if(p && p.then) p.then(done, ()=>{ a.__priming=false; a.__claimed=false; a.__primed=false; a.muted=false; }); else done(); } }catch(e){}
}
const SFX_NOTES={
  good:[[523,0,.22,'tri',.18],[659,.08,.22,'tri',.18],[784,.16,.22,'tri',.18],[1047,.24,.3,'tri',.18]],
  win:[523,659,784,659,784,1047].map((f,i)=>[f,i*.11,.26,'tri',.18])
};
function sfxWav(name){ return sfxPlayWav(name); }
sfxWav.make=name=>{ if(!SFX_WAV[name]) SFX_WAV[name]={url:wavURL(SFX_NOTES[name].map(([f,a,d,t,v])=>[f,a,d,t,Calm.vol(v)]), name==='win'?0.95:0.6), pool:[]}; };
function sfxPlayWav(name){
  const S=sfxPool(name), free=x=>x.paused||x.ended, a=S.pool.find(x=>!x.__priming && free(x)) || S.pool.find(free) || S.pool[0];
  if(a.__priming) a.__claimed=true;   // đang mồi dở: báo để lúc mồi xong không dừng tiếng này
  try{ a.currentTime=0; }catch(e){}
  a.muted=false; return a.play();   // mức nằm sẵn trong tiếng (iPad không cho chỉnh volume) nên máy nào cũng to như nhau
}
function sfxPlay(name, fallback){
  if(!settings.sfx) return;
  if(sfxWavOk){ try{ const p=sfxWav(name); if(p && p.catch) p.catch(()=>fallback()); return; }catch(e){ sfxWavOk=false; } }
  fallback();
}
const sfx = {
  tap(){ tone(660,0.07,'triangle',0,0.15); },
  pop(){ tone(880,0.07,'sine'); tone(1320,0.08,'sine',0.06); },
  good(){ sfxPlay('good', ()=>[523,659,784,1047].forEach((f,i)=>tone(f,0.18,'triangle',i*0.08))); },
  bad(){ sfx.tap(); },   // không có âm báo sai; giữ tên cho mã cũ
  win(){ sfxPlay('win', ()=>[523,659,784,659,784,1047].forEach((f,i)=>tone(f,0.2,'triangle',i*0.11))); },
  boing(){ slide(220,880,0.18,'sine',0,0.2); slide(880,440,0.15,'sine',0.17,0.12); },
  whoosh(){ noise(0.35,'bandpass',900,0.18,0,false,0.8,0.025); },
  sparkle(){ for(let i=0;i<5;i++) tone(1000+rnd(1000),0.09,'sine',i*0.05,0.07); },
  flip(){ slide(500,900,0.08,'triangle',0,0.12); },
  drop(){ slide(900,250,0.2,'sine',0,0.2); tone(1200,0.1,'sine',0.18,0.1); },
  giggle(){ [0,0.12,0.24,0.36].forEach((w,i)=>slide(700+i*60,1000+i*80,0.09,'sine',w,0.12)); }
};

/* ---------- nhạc nền nhẹ (ngũ cung, tự sinh) ----------
   GC3a (bản 370): phát qua Web Audio (Mix.music) nên có giọng nói thì nhỏ xuống được cả trên iPad, đổi bài thì mờ dần, nối bài không hở.
   Thẻ <audio> dưới đây chỉ còn là đường dự phòng (Music.noWeb) khi AudioContext không chạy.
   Phát bằng một đoạn nhạc ~24 giây dựng sẵn thành WAV, lặp lại bằng thẻ <audio>:
   trên iPhone, Web Audio bị tạm ngắt mỗi khi giọng máy đọc nên nhạc cứ mất. Âm lượng nằm sẵn trong file
   (iPhone không cho chỉnh volume của thẻ <audio>). Không dựng được thì quay về cách cũ (Web Audio). */
const Music = {
  timer:null, step:0, note:0, paused:false, el:null, on:false, level:0.1,
  /* bản 125: nhiều giai điệu theo cảnh (biển, rừng, tuyết, đêm, vui nhộn, phiêu lưu); dựng một lần rồi giữ lại */
  theme:'calm', urls:{},
  THEMES:{
    sea:{root:220, scale:[0,2,4,7,9,12,14,16], step:0.4, mel:'sine', bassEvery:8, arp:true, seed:11},
    forest:{root:293.66, scale:[0,2,4,7,9,12,14], step:0.28, mel:'tri', bassEvery:4, chirp:true, seed:23, short:true},
    snow:{root:392, scale:[0,2,4,7,9,12,14,16], step:0.45, mel:'sine', bassEvery:8, bell:true, seed:5, sparse:true},
    night:{root:196, scale:[0,2,4,6,7,9,11,12], step:0.5, mel:'sine', bassEvery:8, seed:31, sparse:true},
    bouncy:{root:261.63, scale:[0,2,4,5,7,9,11,12], step:0.25, mel:'tri', bassEvery:2, kick:true, seed:17, short:true},
    adventure:{root:220, scale:[0,3,5,7,10,12,15], step:0.3, mel:'tri', bassEvery:2, kick:true, seed:41},
    // bản 153: hai điệu nhảy nhanh cho 🎬 Studio (không dùng làm nhạc nền cảnh)
    party:{root:293.66, scale:[0,2,4,7,9,12,14], step:0.24, mel:'tri', bassEvery:2, kick:true, arp:true, seed:53, short:true},
    disco:{root:246.94, scale:[0,3,5,7,10,12], step:0.22, mel:'tri', bassEvery:2, kick:true, seed:67, short:true}
  },
  make(name, level){ const o=this.notes(name, level); return wavURL(o.notes, o.total); },
  notes(name, level){
    const P=this.THEMES[name]; if(!P) return this.calm();
    const notes=[], N=Math.round(24/P.step/2)*2, lv=level==null ? this.level : level; let note=2, seed=P.seed;
    const r=()=>{ seed=(seed*1103515245+12345)>>>0; return seed/4294967296; }, fr=s=>P.root*Math.pow(2,s/12);
    for(let i=0;i<N;i++){ const t=i*P.step;
      if(i%2===0 || r()<(P.sparse?0.15:0.4)){ const d=[-2,-1,-1,0,1,1,2][Math.floor(r()*7)]; note=Math.max(0,Math.min(P.scale.length-1, i>=N-6 ? note+Math.sign(2-note) : note+d));
        notes.push([fr(P.scale[note]), t, P.short?0.3:0.55, P.mel, lv*(P.mel==='tri'?0.8:1)]);
        if(P.bell && i%4===0) notes.push([fr(P.scale[note]+12), t+0.02, 0.9, 'sine', lv*0.35]); }
      if(i%P.bassEvery===0){ const b=[0,7,5,7][Math.floor(i/P.bassEvery)%4]; notes.push([P.root/2*Math.pow(2,b/12), t, P.bassEvery*P.step*0.9, 'tri', lv*1.1]); }
      if(P.arp && i%4===0) [0,4,7].forEach((s,j)=>notes.push([fr(s+12), t+j*0.12, 0.6, 'sine', lv*0.4]));
      if(P.kick && i%4===0) notes.push([62, t, 0.16, 'sine', lv*2.2]);
      if(P.chirp && r()<0.06) [0,1].forEach(j=>notes.push([fr(24+P.scale[Math.floor(r()*P.scale.length)]), t+j*0.07, 0.08, 'sine', lv*0.5]));
    }
    return {notes, total:N*P.step};
  },
  urlFor(name){ if(!this.urls[name]) this.urls[name] = name==='calm' || !this.THEMES[name] ? this.url() : this.make(name); return this.urls[name]; },
  /* bản 158: bài hát ~1 phút (vòng hợp âm, đoạn A–B–A, nhiều nhạc cụ), 3 bài mỗi chủ đề, dựng trong js/music-worker.js.
     Chưa có bài thì phát đoạn lặp cũ (dựng tức thì) rồi đổi sang bài khi Worker xong. Hết bài thì sang bài kế của chủ đề.
     Giữ tối đa SONG_CAP bài trong bộ nhớ (~5,8 MB mỗi bài PCM; đường dự phòng là WAV ~2,6 MB). Bài test tự động dùng đoạn lặp cũ trừ khi bật BHV_SONGS. */
  SONG_THEMES:['calm','sea','forest','snow','night','bouncy','adventure','cafe','space'], SONG_N:3, SONG_CAP:3,
  songs:{}, songOrder:[], songVar:{}, _mw:null, _mwId:0, _mwWait:{},
  /* HN1: đổi độ to của nhạc (nằm sẵn trong file nhạc vì iPad không cho chỉnh âm lượng) – bỏ bài cũ, dựng lại */
  relevel(){ if(this.web()){ this.clear(); this.sync(); return; } const old=[...Object.values(this.urls), ...Object.values(this.songs)]; this.urls={}; this.songs={}; this.songOrder=[]; this._mwWait={}; if(this.el){ try{ this.el.pause(); this.el.src=this.urlFor(this.theme); this.el.loop=true; }catch(e){} this.sync(); this.playSong(this.theme); } old.forEach(u=>{ try{ URL.revokeObjectURL(u); }catch(e){} }); },
  /* ---------- đường Web Audio (GC3a) ---------- */
  /* GC3b: màn đang dạy hoặc đang đọc đề thì xin im nhạc bằng một lý do. Thả lý do cuối cùng thì chờ 0,6 giây mới phát lại, để đi từ màn dạy này sang màn dạy khác nhạc không chớp */
  _hush:new Set(), _hu:0,
  hushed(){ return this._hush.size>0; },
  hush(why){ clearTimeout(this._hu); this._hush.add(why); this.sync(); },
  unhush(why){ if(why===undefined ? !this._hush.size : !this._hush.delete(why)) return; if(why===undefined) this._hush.clear(); clearTimeout(this._hu); if(!this._hush.size) this._hu=setTimeout(()=>this.sync(), 600); },
  noWeb:false, cur:null, prev:null, held:null, loops:{},
  web(){ return !this.noWeb && !!(window.AudioContext||window.webkitAudioContext); },
  want(){ return this.on && settings.bgm && !this.paused && !document.hidden && !Learn.quiet() && !(typeof Eve==='object' && Eve.active); },
  playing(){ return this.web() ? !!this.cur && !!actx && actx.state==='running' : !!this.el && !this.el.paused; },
  /* quên mọi bài đã dựng (đổi độ to, đổi đường phát) */
  clear(){ if(this.cur) this.fadeOut(this.cur, 0.05); if(this.prev) this.fadeOut(this.prev, 0.05); this.cur=this.prev=this.held=null; Object.values(this.songs).forEach(u=>{ if(typeof u==='string') try{ URL.revokeObjectURL(u); }catch(e){} }); this.songs={}; this.songOrder=[]; this.loops={}; const W=this._mwWait; this._mwWait={}; Object.values(W).forEach(w=>w.res(null)); },
  toEl(){ if(this.noWeb) return; this.clear(); this.noWeb=true; if(this.on) this.start(); },
  /* context vừa chạy (lại) */
  back(){ if(this.noWeb){ this.noWeb=false; mixBad=0; if(this.el) try{ this.el.pause(); }catch(e){} this.el=null; this.clear(); } this.sync(); },
  pos(c){ const p=Math.max(0, c.ctx.currentTime-c.t0)+c.off; return p%(c.loop ? c.end : c.dur); },
  detach(){ if(this.cur){ this.held={key:this.cur.key, off:this.pos(this.cur)}; clearTimeout(this.cur.tm); } this.cur=this.prev=null; },
  fadeOut(c, tau){ clearTimeout(c.tm); if(c.ctx!==Mix.ctx) return; try{ ramp(c.f.gain, 0, tau); c.s.stop(c.ctx.currentTime+tau*5); }catch(e){} },   // xong thì onended dọn
  stopNow(){ const c=this.cur; if(!c) return; this.held={key:c.key, off:this.pos(c)}; this.fadeOut(c, 0.05); if(this.prev) this.fadeOut(this.prev, 0.05); this.cur=this.prev=null; },
  /* đoạn lặp 24 giây dựng ngay để có nhạc trong lúc Worker làm bài; vòng lặp dừng đúng chỗ nốt cuối tắt, không có khoảng im */
  loopItem(name){ if(!this.loops[name]){ const o=this.notes(name), ks=Object.keys(this.loops); if(ks.length>1) delete this.loops[ks[0]]; this.loops[name]={pcm:pcmNotes(o.notes, o.total), sr:22050, end:Math.min(o.total, Math.max(...o.notes.map(n=>n[1]+n[2])))}; } return this.loops[name]; },
  /* at: giờ bắt đầu trên đồng hồ context (nối bài); không có thì phát ngay và mờ dần vào */
  playItem(key, item, {loop=false, off=0, at=0}={}){
    const c=actx, b=c.createBuffer(1, item.pcm.length, item.sr), s=c.createBufferSource(), f=c.createGain(); b.copyToChannel(item.pcm, 0); s.buffer=b; s.loop=loop; if(loop) s.loopEnd=item.end; s.connect(f); f.connect(Mix.music);
    const n={key, s, f, ctx:c, loop, off, end:item.end||b.duration, dur:b.duration, t0:at||c.currentTime+0.02, tm:0}; f.gain.value=at ? 1 : 0; if(!at) ramp(f.gain, 1, 0.25);
    s.onended=()=>{ clearTimeout(n.tm); try{ s.disconnect(); f.disconnect(); s.buffer=null; }catch(e){} if(this.prev===n) this.prev=null; if(this.cur===n){ this.cur=null; this.sync(); } };
    s.start(n.t0, off); this.cur=n; if(!loop){ this.song=key; this.queueNext(n); }
    return n; },
  /* hẹn bài kế trước khi bài này hết ~2 giây, chồng 0,35 giây lên đoạn nhỏ dần cuối bài */
  queueNext(n){ const left=n.t0+n.dur-n.off-0.35-n.ctx.currentTime; n.tm=setTimeout(()=>{
      if(this.cur!==n || actx!==n.ctx) return; const L=n.t0+n.dur-n.off-0.35-n.ctx.currentTime; if(L>2.6){ this.queueNext(n); return; }   // context vừa bị treo một lúc: hẹn lại
      const [name, v]=n.key.split(':'), w=(+v+1)%this.SONG_N, k=this.songKey(name, w), it=this.songs[k] || this.songs[n.key]; if(!it){ return; }
      if(this.songs[k]) this.songVar[name]=w;   // bài kế chưa dựng xong: phát lại bài này
      this.prev=n; this.playItem(this.songs[k] ? k : n.key, it, {at:Math.max(n.ctx.currentTime+0.02, n.t0+n.dur-n.off-0.35)}); this.ahead(name);
    }, Math.max(0, left-2)*1000); },
  ahead(name){ setTimeout(()=>{ if(this.theme===name && this.on && settings.bgm) this.songAsk(name, ((this.songVar[name]||0)+1)%this.SONG_N); }, 4000); },
  /* bắt đầu phát chủ đề đang chọn: tiếp chỗ cũ nếu vừa dừng cùng bài */
  webPlay(){ const name=this.theme, k=this.songKey(name, this.songVar[name]||0), it=this.songs[k], h=this.held; this.held=null;
    if(it){ this.playItem(k, it, {off:h && h.key===k && h.off<it.pcm.length/it.sr-3 ? h.off : 0}); this.ahead(name); return; }
    const lk='loop/'+name, L=this.loopItem(name); this.playItem(lk, L, {loop:true, off:h && h.key===lk ? h.off%L.end : 0}); this.playSong(name); },
  webSync(){ const w=this.want(); if(!w){ this.stopNow(); return; } if(!this.cur && actx && actx.state==='running' && Mix.ctx===actx) this.webPlay(); },
  songsOn(){ return typeof Worker!=='undefined' && (!window.BHV_TEST || !!window.BHV_SONGS) && this._mw!==false; },
  songKey(name, v){ return name+':'+v; },
  songAsk(name, v){
    const k=this.songKey(name, v); if(this.songs[k]) return Promise.resolve(this.songs[k]); if(this._mwWait[k]) return this._mwWait[k].p;
    if(!this.songsOn()) return Promise.resolve(null);
    if(!this.worker()) return Promise.resolve(null);
    let res; const p=new Promise(r=>res=r), id=++this._mwId; this._mwWait[k]={p, res, id};
    this._mw.postMessage({type:'song', id, theme:name, v, level:this.level, fmt:this.web() ? 'pcm' : 'wav'});
    return p;
  },
  worker(){ if(!this._mw && this._mw!==false) try{ this._mw=new Worker('js/music-worker.js'); this._mw.onmessage=e=>this.songDone(e.data||{}); this._mw.onerror=()=>{ this._mw=false; Object.values(this._mwWait).forEach(w=>w.res(null)); this._mwWait={}; }; }
    catch(e){ this._mw=false; } return this._mw; },
  /* GC3d: nhạc đệm chant (8 ô 4/4, lặp liền) → {pcm, sr}; không dựng được thì null. Không giữ trong kho bài */
  chantBed(kind, bpm){ if(!settings.bgm || !this.web() || !this.songsOn() || !this.worker()) return Promise.resolve(null);
    let res; const p=new Promise(r=>res=r), id=++this._mwId; this._mwWait['chant'+id]={p, res, id, raw:true}; this._mw.postMessage({type:'chant', id, kind, bpm, bars:8, level:this.level}); return p; },
  songDone(m){
    const k=Object.keys(this._mwWait).find(x=>this._mwWait[x].id===m.id); if(!k) return; const w=this._mwWait[k]; delete this._mwWait[k];
    if(w.raw){ w.res(m.pcm ? {pcm:m.pcm, sr:m.sr} : null); return; }
    if(!m.buf && !m.pcm){ w.res(null); return; }
    const url=m.pcm ? {pcm:m.pcm, sr:m.sr} : URL.createObjectURL(new Blob([m.buf], {type:'audio/wav'})); this.songs[k]=url; this.songOrder.push(k);
    // bộ nhớ có hạn: bỏ bài cũ nhất (không phải bài đang phát)
    while(this.songOrder.length>this.SONG_CAP){ const i=this.songOrder.findIndex(x=>x!==k && (this.web() ? !(this.cur && this.cur.key===x) : !this.el || this.el.src!==this.songs[x])); if(i<0) break;
      const old=this.songOrder.splice(i,1)[0]; if(typeof this.songs[old]==='string') try{ URL.revokeObjectURL(this.songs[old]); }catch(e){} delete this.songs[old]; }
    this.lastMs=m.ms; w.res(url);
  },
  /* phát bài hiện tại của chủ đề (dựng nếu chưa có); bài kế được dựng sẵn khi bài này bắt đầu */
  playSong(name){
    if(!this.songsOn() || !this.SONG_THEMES.includes(name) || !this.on || !settings.bgm) return;   // tắt nhạc thì không dựng bài
    const v=this.songVar[name]||0;
    if(this.web()){ this.songAsk(name, v).then(it=>{ if(!it || !it.pcm || this.theme!==name || !this.web() || !this.cur || !this.cur.loop || !this.want()) return; this.fadeOut(this.cur, 0.25); this.playItem(this.songKey(name, v), it); this.ahead(name); }); return; }
    this.songAsk(name, v).then(url=>{
      if(!url || this.theme!==name || !this.el) return;
      if(this.el.src!==url){ const was=this.on && settings.bgm && !this.paused; try{ this.el.pause(); this.el.src=url; this.el.loop=false; this.el.currentTime=0; }catch(e){} if(was) this.sync(); }
      this.song=name+':'+v;
      setTimeout(()=>{ if(this.theme===name) this.songAsk(name, (v+1)%this.SONG_N); }, 4000);   // dựng sẵn bài kế, sau khi bài này đã phát
    });
  },
  songEnded(){
    if(!this.el) return; const name=this.theme;
    if(!this.SONG_THEMES.includes(name) || !this.songsOn()){ try{ this.el.currentTime=0; }catch(e){} this.sync(); return; }
    this.songVar[name]=((this.songVar[name]||0)+1)%this.SONG_N;
    const k=this.songKey(name, this.songVar[name]);
    if(!this.songs[k]){ try{ this.el.currentTime=0; }catch(e){} this.sync(); }   // bài kế chưa xong: phát lại bài này trong lúc chờ
    this.playSong(name);
  },
  setTheme(name){
    if(!name || name===this.theme) return; this.theme=name;
    if(this.web()){ clearTimeout(this._sw); this._sw=setTimeout(()=>{ const v=this.songVar[name]||0, go=()=>{ const c=this.cur; if(this.theme!==name || !this.web() || (c && (c.key==='loop/'+name || c.key.startsWith(name+':')))) return; if(c){ this.fadeOut(c, 0.25); if(this.prev) this.fadeOut(this.prev, 0.25); this.cur=this.prev=null; } this.sync(); };
      // bài mới chưa dựng: nhạc cũ phát tiếp khoảng một giây tới khi Worker xong rồi mờ sang (không dựng đoạn lặp trên luồng chính)
      if(this.cur && this.songsOn() && this.SONG_THEMES.includes(name) && !this.songs[this.songKey(name, v)]) this.songAsk(name, v).then(go); else go(); }, 350); return; }
    if(!this.el) return;   // chưa bật nhạc: khi bật sẽ dùng giai điệu này
    // đã có bài dựng sẵn: đổi ngay; chưa có thì phát đoạn lặp cũ rồi đổi khi Worker xong
    clearTimeout(this._sw); this._sw=setTimeout(()=>{ if(this.theme!==name) return;
    const ready=this.songs[this.songKey(name, this.songVar[name]||0)];
    if(!ready){ try{ const was=!this.el.paused; this.el.pause(); this.el.src=this.urlFor(name); this.el.loop=true; if(was) this.el.currentTime=0; }catch(e){} }
    this.sync(); this.playSong(name); }, 350);
  },
  url(){ const o=this.calm(); return wavURL(o.notes, o.total); },
  calm(){
    const pent=[0,2,4,7,9,12,14,16], notes=[], STEP=0.33, N=72; let note=3, seed=7;
    const r=()=>{ seed=(seed*1103515245+12345)>>>0; return seed/4294967296; };
    for(let i=0;i<N;i++){
      if(i%2===0 || r()<0.4){ const d=[-2,-1,-1,0,1,1,2][Math.floor(r()*7)]; note=Math.max(0,Math.min(pent.length-1, i>=N-6 ? note+Math.sign(3-note) : note+d));
        notes.push([261.63*Math.pow(2,pent[note]/12), i*STEP, 0.5, 'sine', this.level]); }
      if(i%8===0) notes.push([130.81*Math.pow(2,[0,5,7][Math.floor(r()*3)]/12), i*STEP, 1.4, 'tri', this.level*1.2]);
    }
    return {notes, total:N*STEP};
  },
  start(){
    this.on=true; if(this.web()){ this.sync(); return; }
    if(!this.el && typeof Audio!=='undefined'){
      try{ this.el=new Audio(this.urlFor(this.theme)); this.el.loop=true; this.el.setAttribute('playsinline',''); this.el.addEventListener('ended', ()=>this.songEnded()); }catch(e){ this.el=null; }
    }
    if(this.el){ this.sync(); this.playSong(this.theme); return; }
    this.startSynth();
  },
  /* phát / dừng theo cài đặt: bật nhạc nền, không ở trò tự có nhạc, app đang hiện */
  sync(){
    if(this.web()) return this.webSync();
    if(!this.el) return;
    const want=this.want();   // MA2: buổi tối dịu thì tắt nhạc nền   // bản 220: bài dạy đọc thì tắt nhạc nền
    if(want && this.el.paused) this.el.play().catch(()=>{});
    else if(!want && !this.el.paused) this.el.pause();
  },
  startSynth(){
    if(this.timer || !actx) return;
    const pent=[0,2,4,7,9,12,14,16];
    this.timer=setInterval(()=>{
      if(document.hidden || this.paused || !settings.bgm || Learn.quiet() || (typeof Eve==='object' && Eve.active)) return;
      const i=this.step++;
      if(i%2===0 || Math.random()<0.4){
        this.note=Math.max(0,Math.min(pent.length-1,this.note+pick([-2,-1,-1,0,1,1,2])));
        tone(261.63*Math.pow(2,pent[this.note]/12), 0.5, 'sine', 0, 0.035, true);
      }
      if(i%8===0) tone(130.81*Math.pow(2,pick([0,5,7])/12), 1.4, 'triangle', 0, 0.045, true);
    }, 330);
  },
  stop(){ this.on=false; clearInterval(this.timer); this.timer=null; this.sync(); },
  duck(on){ if(on){ Duck.off(this._dk); this._dk=Duck.on(); } else { Duck.off(this._dk); this._dk=null; } }   // vỏ cho mã cũ
};
// iPhone có thể chặn nhạc khi đổi giai điệu ngoài cú chạm: cú chạm kế tiếp phát lại
document.addEventListener('pointerdown', ()=>{ if(Music.on && !Music.web() && Music.el && Music.el.paused) Music.sync(); }, {passive:true});

/* ---------- giọng đọc + giọng thu của bố mẹ ----------
   Chỉ dùng giọng ĐÚNG ngôn ngữ. Máy không có giọng tiếng Việt thì KHÔNG đọc
   (tránh giọng tiếng Anh đọc sai chữ Việt) và báo cho bố mẹ cách cài. */
const Voices = {
  list:[], ready:false,
  load(){
    if(!('speechSynthesis' in window)) { this.ready=true; return; }
    this.list = speechSynthesis.getVoices() || [];
    if(this.list.length) this.ready=true;
    document.dispatchEvent(new Event('voiceschanged'));
  },
  /* iOS: bản rút gọn và bản Nâng cao đều tên "Linh", chỉ khác voiceURI (com.apple.voice.enhanced/premium…) */
  isGood(v){ return !!v && /enhanced|premium|natural|neural|nâng cao|hoaimy|namminh/i.test((v.name||'')+' '+(v.voiceURI||'')); },
  score(v, lang){
    let s=0;
    if(this.isGood(v)) s+=4;
    if(/premium/i.test(v.voiceURI||'')) s+=1;
    if(lang==='vi' && /linh|hoaimy|hoài my|namminh|nam minh|an \(|google tiếng việt/i.test(v.name)) s+=2;
    if(lang==='en' && /^en[-_]US/i.test(v.lang)) s+=2;
    if(lang==='en' && /samantha|aria|jenny|ava|allison|google us english|karen|moira/i.test(v.name)) s+=2;
    if(!v.localService && !navigator.onLine) s-=20;    // giọng online không dùng được khi offline
    if(v.localService) s+=1;
    return s;
  },
  /* bản 159: giọng báo hỏng (synthesis-failed…) thì bỏ qua giọng đó, như máy không có giọng: chỉ hiện chữ, chờ đủ lâu để bé đọc.
     Gặp trên Windows có giọng "Microsoft An" và trên máy cài giọng chưa tải xong. */
  bad:{},
  best(lang){
    const c=this.list.filter(v=>(v.lang||'').toLowerCase().replace('_','-').startsWith(lang) && !this.bad[v.name]);
    if(!c.length) return null;
    const want=(settings.voices||{})[lang], chosen=want && c.find(v=>v.name===want);   // bố mẹ tự chọn giọng
    if(chosen && (chosen.localService || navigator.onLine)) return chosen;
    return c.sort((a,b)=>this.score(b,lang)-this.score(a,lang))[0];
  },
  has(lang=LANG){ return !this.ready || !('speechSynthesis' in window) ? null : !!this.best(lang); }
};
if('speechSynthesis' in window){ Voices.load(); speechSynthesis.onvoiceschanged = ()=>Voices.load(); setTimeout(()=>{ Voices.load(); Voices.ready=true; document.dispatchEvent(new Event('voiceschanged')); }, 2500); }
let speakGen=0, curAudio=null, sayGen=-1, sayAt=0;
const isSaying=()=>sayGen===speakGen && Date.now()-sayAt<30000;   // MH3: máy đang đọc (trần 30 giây, phòng khi trình duyệt không báo đọc xong)
let curClip=null;
function stopSpeech(){
  speakGen++; Duck.reset();
  if(curClip){ try{ curClip.stop(); }catch(e){} curClip=null; }
  if('speechSynthesis' in window) speechSynthesis.cancel();
  if(curAudio){ try{ curAudio.pause(); }catch(e){} curAudio=null; }
}
/* bản 172: tốc độ đọc riêng khi học chữ (Tiếng Việt, Tiếng Anh, Chữ cái…) – mặc định chậm hơn cả app để bé nghe rõ.
   settings.learnRate: số (0.55 / 0.7 / 0.85) hoặc 'app' = theo tốc độ chung. Giọng thu sẵn (file) giữ nguyên tốc độ gốc. */
const LEARN_READ = ['viet','english','letters','wordday','rhyme','trace'];
function learnRate(){ return (settings.rate||0.85)*Learn.pct(); }   // bản 220: giọng máy khi học = tốc độ chung × tỉ lệ bố mẹ chọn (mặc định 80%)
/* 🐢 bản 220: ĐỌC CHẬM KHI HỌC (chủ dự án chốt: mặc định 80% tốc độ – length_scale 1,25 – MN–lớp 5). Áp cho NỘI DUNG ĐANG DẠY trong các trò dạy đọc / tiếng Anh,
   cả giọng AI Việt và Anh (Piper length_scale = 1/tỉ lệ) lẫn giọng máy dự phòng (rate × tỉ lệ). Lời khen giữ tốc độ thường.
   Câu ngắn (chữ cái, từ, cụm ≤ 4 từ) đọc lại lần 2 cùng tốc độ sau ~600 ms. Bố mẹ chỉnh: 100% / 90% / 80% / 70% và bật/tắt đọc lại – lưu theo bé.
   Lớp 6 trở lên mặc định 100%, không đọc lại. Nhạc nền nhỏ xuống khi giọng nói và tắt hẳn trong bài dạy đọc. */
const LEARN_SLOW = LEARN_READ.concat(['enworld','phonics','fetch']);
const Learn = {
  PCTS:[1, 0.9, 0.8, 0.7], GAP:600,
  force:false,   // GC2: bé chạm một tiếng trong truyện – đọc riêng tiếng đó chậm, cả ngoài trò dạy đọc
  on(){ return this.force || (typeof currentGame!=='undefined' && !!currentGame && LEARN_SLOW.includes(currentGame)); },
  quiet(){ return Music.hushed() || (typeof currentGame!=='undefined' && !!currentGame && LEARN_READ.includes(currentGame)); },
  lv(){ return typeof levelNum==='function' ? levelNum() : 0; },
  pct(){ const v=+store.get('readPct', 0); return this.PCTS.includes(v) ? v : (this.lv()>=6 ? 1 : 0.8); },
  scale(){ return +(1/this.pct()).toFixed(3); },
  twice(){ const v=store.get('readTwice', null); return v==null ? this.lv()<=3 : !!v; },
  isPraise(t){ const s=String(t).trim(); return [PRAISE, PRAISE_GROWN].some(P=>Object.values(P).some(g=>g.vi.includes(s) || g.en.includes(s))); },
  /* kế hoạch đọc một đoạn: sc = length_scale (null = như cũ), again = đọc lại lần 2 */
  plan(t, lang){
    const s=noEmo(String(t)).trim();
    if(!this.on() || !s || this.isPraise(s)) return {sc:null, again:false};
    const sc=this.scale(), words=s.split(/\s+/).filter(Boolean).length;
    return {sc:sc>1.001 ? sc : null, again:!this.noAgain && this.twice() && words<=4 && !/\?$/.test(s)};   // noAgain: lời bài hát (HT1) không đọc lại
  }
};
function speechRate(){ return typeof currentGame!=='undefined' && currentGame && LEARN_READ.includes(currentGame) ? learnRate() : settings.rate; }
function speakRaw(text, lang=LANG, opt={}){
  if(lang==='en' && text && !opt.noAI && typeof AIVoiceEn==='object' && AIVoiceEn.wanted()){ const p=AIVoiceEn.say(text, opt); if(p) return p; }   // bản 180: tiếng Anh đọc bằng giọng AI chạy trong máy (Piper, js/aivoice.js)
  if(!('speechSynthesis' in window) || !text) return Promise.resolve();
  return new Promise(res=>{
    let done=false, dk=null; const fin=()=>{ if(!done){ done=true; Duck.off(dk); res(); } };
    const v=Voices.best(lang);
    if(!v && Voices.ready){ setTimeout(fin, 500 + text.length*45); return; }   // không có giọng đúng → im lặng, chỉ hiện chữ
    const u=new SpeechSynthesisUtterance(text);
    u.lang = lang==='en' ? 'en-US' : 'vi-VN'; if(v && !opt.noVoice) u.voice=v; u.rate=opt.rate||(lang==='en' && typeof AIVoiceEn==='object' && AIVoiceEn.slow && AIVoiceEn.slow() ? Math.min(speechRate(), 0.7) : speechRate());   /* bản 183: Thế giới tiếng Anh đọc chậm cả khi dùng giọng máy */ u.pitch = settings.pitch ? +settings.pitch : (lang==='vi' ? 1 : 1.1);   // tiếng Việt giữ cao độ gốc để không méo thanh điệu
    if(opt.tell){ u.rate=u.rate/opt.tell.tempo; u.pitch=u.pitch*(1+(opt.tell.pitch-1)*.8); u.volume=Math.min(1, opt.tell.gain*.9); }   // KE1 (bản 384): lời nhân vật khi kể chuyện
    u.onend=fin; const t0=Date.now();
    u.onerror=e=>{ const er=e && e.error;
      if(!er || er==='interrupted' || er==='canceled' || !v) return fin();
      Voices.bad[v.name]=true;   // giọng hỏng: lần sau không dùng; lần này chờ như khi không có giọng
      setTimeout(fin, Math.max(0, 500 + text.length*45 - (Date.now()-t0))); };
    u.onboundary=e=>{ if(speakRaw.onword) try{ speakRaw.onword(e, text); }catch(x){} };   // truyện: chữ sáng theo đúng tiếng đang đọc (máy nào báo thì dùng)
    dk=Duck.on(); speechSynthesis.speak(u);
    setTimeout(fin, 1500 + text.length*110/(u.rate||1));   // phòng khi trình duyệt không báo đọc xong
  });
}
const vkey = k => LANG+'|'+k;      // giọng thu theo từng ngôn ngữ
function playVoice(key){
  const u=Media.voice(vkey(key)); if(!u) return Promise.resolve();
  return new Promise(res=>{
    const dk=Duck.on(); let done=false; const fin=()=>{ if(!done){ done=true; Duck.off(dk); res(); } };
    const a=new Audio(u); curAudio=a; a.onended=fin; a.onerror=fin; a.onpause=fin;
    a.play().catch(fin); setTimeout(fin, 10000);
  });
}
/* tách câu (giọng AI tạo trước từng câu) */
const normKey = t => t.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
const splitSent = t => (t.match(/[^.!?]+[.!?]*/g)||[]).map(s=>s.trim()).filter(s=>normKey(s));
/* giọng máy đọc emoji thành tên dài ("bác sĩ nam", "hoa anh đào"…): bỏ emoji khi đọc, chữ hiện ra vẫn giữ hình */
const noEmo = t => String(t).replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{20E3}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}]/gu,' ').replace(/\s+/g,' ').trim();
const ttsSay = (t, lang) => { const x=noEmo(callBe(t)); return x ? speakRaw(x, lang) : Promise.resolve(); };
/* đọc một đoạn: giọng AI (js/aivoice.js bọc hàm này) → giọng máy. Bản 197: bỏ giọng thu sẵn mp3 */
async function speakText(t, lang, g){ return ttsSay(t, lang); }

/* say("chữ") hoặc say(["Đúng rồi!", {rec:"🐱", text:"con mèo"}, "kêu meo meo"])
   {rec} = dùng giọng bố mẹ đã thu cho mục đó, nếu chưa thu thì đọc text */
/* Giọng Linh trên iPhone đọc "bé" thành "bớ" → khi nói với bé, thay "bé" bằng cách gọi bố mẹ chọn (mặc định "con").
   Giữ nguyên "em bé", "con bé", "nhỏ bé"… */
function callBe(t){
  const n=(settings.callName||'').trim();
  if(LANG!=='vi' || !n || n.toLowerCase()==='bé') return t;
  const isName = n.toLowerCase()!=='con';
  return t.replace(/(^|[^\p{L}])(em |con |nhỏ |cái |thằng )?([Bb])é(?![\p{L}])/gu, (m,pre,keep,B)=> keep ? m
    : pre + (isName || B==='B' ? n[0].toUpperCase()+n.slice(1) : n));
}
async function say(x){
  stopSpeech(); const g=speakGen; sayGen=g; sayAt=Date.now();
  const raw = (Array.isArray(x) ? x : [x]).filter(Boolean);   // "bé" → tên bé: chỉ ở chữ hiện ra và giọng máy (speakText), để vẫn khớp file giọng thu sẵn
  const parts=[];               // gộp các đoạn liền nhau để đọc liền mạch
  for(const p of raw){
    if(p.lang){ parts.push(p); continue; }      // {lang:'en', text} = đọc bằng giọng của ngôn ngữ khác
    const txt = typeof p==='string' ? p : (Media.voice(vkey(p.rec)) ? null : p.text);
    if(txt!=null){ if(typeof parts[parts.length-1]==='string') parts[parts.length-1]+=' '+txt; else parts.push(txt); }
    else parts.push(p);
  }
  const tidy = t => t.replace(/\s+([?.!,])/g,'$1').replace(/\.\s*\./g,'.');
  for(let i=0;i<parts.length;i++) if(typeof parts[i]==='string') parts[i]=tidy(parts[i]);
  const shown = callBe(tidy(raw.map(p=>typeof p==='string'?p:p.text).join(' ')))
    .replace(/(^|[.!?]\s+)(\p{Ll})/gu, (m,a,b)=>a+b.toUpperCase());
  if(shown){ Mascot.talk(shown); if(typeof Caption!=='undefined') Caption.show(shown); if(typeof Glow!=='undefined') Glow.start(shown); }
  const dk=Duck.on();   // giữ suốt lượt nói: nhạc không to lên nhỏ xuống giữa các câu
  for(const p of parts){
    if(g!==speakGen) return;
    if(typeof p==='string') await speakText(p, LANG, g); else if(p.lang) await speakText(p.text, p.lang, g, p.tell); else await playVoice(p.rec);
  }
  if(g===speakGen){ sayGen=-1; if(typeof Glow!=='undefined') Glow.end(); Mascot.quiet(); Duck.off(dk); }
}
function afterSay(x, fn){ const s=session; say(x).then(()=>{ if(s===session) fn(); }); }
/* KT1 (bản 294): khen đúng việc bé vừa làm, không khen quá lời. now = đúng ngay (và mặc định) · retry = đúng sau khi chọn lại · help = đúng sau nấc gợi ý 3. CHỜ DUYỆT */
const PRAISE = {
  now:{vi:['Đúng rồi!','Con làm được rồi!','Hay quá!','Hoan hô!','Chính xác!'], en:['That\'s right!','You did it!','Nice!','Hooray!','Yes!']},
  retry:{vi:['Con thử lại và làm được rồi!','Con tìm ra rồi!','Đúng rồi, con không bỏ cuộc!'], en:['You tried again and got it!','You found it!','Yes, you kept going!']},
  help:{vi:['Mình cùng tìm ra rồi!','Đúng rồi, mình nhớ cách này nhé!'], en:['We found it together!','Yes, let\'s remember this way!']}
};
/* 🎓 bản 143 – KIỂU DÁNG CHO BÉ LỚN (lớp 4–9), theo báo cáo "Mini game thịnh hành có ích cho bé": trẻ 9–15 tuổi coi
   linh vật nói nhiều, pháo hoa sau mỗi câu đúng, lời khen ồn ào là "trẻ con". Bật mặc định (bố mẹ tắt được):
   lời khen ngắn, không pháo hoa, bạn đồng hành ở các trò không tự đọc to mỗi câu (vẫn hiện chữ), gấu ẩn trong trò. */
const Grown = {
  on(){ const lv = settings.level==='mn' ? 0 : (+settings.level||0); return settings.grownStyle!==false && lv>=4; },
  sync(){ document.body.classList.toggle('grown', this.on()); }
};
const PRAISE_GROWN = {
  now:{vi:['Đúng.','Chính xác.','Đúng rồi.','Hay đấy.','Chuẩn.'], en:['Correct.','Right.','Exactly.','Nice.','Spot on.']},
  retry:{vi:['Thử lại là ra.'], en:['Got it on another go.']},
  help:{vi:['Ra rồi.'], en:['There it is.']}
};
/* kind: quiz đặt theo số lần chọn chưa đúng ngay trước khi gọi lời khen rồi trả về 'now' – trò tự gọi praise() không nói nhầm. Không lặp câu vừa nói (nhóm có từ 2 câu) */
const Praise = {kind:'now', last:'', of:miss=>miss>=3 ? 'help' : miss>=1 ? 'retry' : 'now', as(miss, fn){ this.kind=this.of(miss); try{ return fn(); } finally{ this.kind='now'; } }};
const praise = kind => { const A=(Grown.on() ? PRAISE_GROWN : PRAISE)[kind||Praise.kind][LANG], L=A.length>1 ? A.filter(x=>x!==Praise.last) : A; return Praise.last=pick(L); };

/* ---------- ảnh & giọng thu của bố mẹ (IndexedDB, dùng offline) ---------- */
const Media = {
  db:null, urls:new Map(),
  init(){
    return new Promise(res=>{
      if(!window.indexedDB) return res();
      const rq=indexedDB.open('behocvui-media', 1);
      rq.onupgradeneeded=()=>rq.result.createObjectStore('media', {keyPath:'key'});
      rq.onerror=()=>res();
      rq.onsuccess=()=>{
        this.db=rq.result;
        const all=this.db.transaction('media').objectStore('media').getAll();
        all.onsuccess=()=>{ (all.result||[]).forEach(r=>this._cache(r)); res(); };
        all.onerror=()=>res();
      };
    });
  },
  _cache(r){
    const old=this.urls.get(r.key); if(old){ old.photo&&URL.revokeObjectURL(old.photo); old.voice&&URL.revokeObjectURL(old.voice); }
    this.urls.set(r.key, {photo:r.photo?URL.createObjectURL(r.photo):null, voice:r.voice?URL.createObjectURL(r.voice):null});
  },
  photo(k){ const u=this.urls.get(k); return u&&u.photo; },
  voice(k){ const u=this.urls.get(k); return u&&u.voice; },
  _get(k){ return new Promise(res=>{ const q=this.db.transaction('media').objectStore('media').get(k); q.onsuccess=()=>res(q.result||{key:k}); q.onerror=()=>res({key:k}); }); },
  async set(k, kind, blob){
    if(!this.db) throw new Error('no-db');
    const r=await this._get(k); if(blob) r[kind]=blob; else delete r[kind];
    await new Promise((res,rej)=>{ const tx=this.db.transaction('media','readwrite'); tx.objectStore('media').put(r); tx.oncomplete=res; tx.onerror=()=>rej(tx.error); });
    this._cache(r);
  }
};
/* hiển thị hình của một mục: ảnh bố mẹ chụp nếu có, không thì emoji */
function pic(e){ const p=Media.photo(e); return p ? `<img class="ph" src="${p}" alt="">` : e; }

/* ---------- linh vật bạn Gấu ---------- */
const Mascot = {
  root:null, body:null, bub:null, t:null,
  init(){
    this.root=$('#mascot'); this.body=this.root.querySelector('.mbody'); this.bub=this.root.querySelector('.bubble');
    this.body.onclick=()=>{ this.anim('jump'); sfx.giggle(); say(pick(tr(['Hi hi, nhột quá!','Bé ơi, chơi tiếp nào!','Gấu yêu bé lắm!','Chơi với bé vui ghê!'],['Hee hee, that tickles!','Let\'s play more!','I love you!','You are so smart!']))); };
  },
  show(on){ if(this.root) this.root.hidden = !(on && settings.mascot && !(Grown.on() && typeof currentGame!=='undefined' && currentGame)); },
  alt:null,   // bản 219: trong Nhà của bé, gấu trong phòng là bạn đồng hành – lời nói hiện ở bong bóng của gấu phòng
  talk(text){
    if(this.alt && this.alt(text)) return;
    if(!this.bub) return;
    this.bub.textContent=text; this.place(); this.bub.classList.add('on'); this.body.classList.add('talk');
    document.body.classList.toggle('bubtop', this.bub.classList.contains('top') && !this.bub.classList.contains('nobub'));   // bản 214: bong bóng lên thanh trên thì tên trò mờ đi, không chữ đè chữ
    clearTimeout(this.t); this.t=setTimeout(()=>this.quiet(), 2000+text.length*90);
    clearTimeout(this.t2); this.t2=setTimeout(()=>{ if(!this.bub.classList.contains('on')) return; this.place();   // ô cửa có thể còn đang trượt vào: đo lại một lần
      document.body.classList.toggle('bubtop', this.bub.classList.contains('top') && !this.bub.classList.contains('nobub')); }, 500);
  },
  /* bản 95: bong bóng lời không được che ô bé cần chạm – đè lên nút/vật trong màn chơi thì chuyển lên giữa thanh trên (chỗ tên trò) */
  place(){
    const b=this.bub; b.classList.remove('top');
    const game=document.getElementById('game'), home=document.getElementById('home'), inGame=game && !game.hidden;
    if(!inGame && !(home && !home.hidden)) return;   // bản 221: màn chính cũng đẩy bong bóng khỏi ô cửa (góp ý: che dải icon ô Trò chơi)
    const Q=inGame ? '#stage button, #stage .tapdrag, #stage .choice, #game > .bar button' : '#tiles button, #home > .bar button';
    const hit=()=>{ const r=b.getBoundingClientRect(); if(!r.width) return false;
      return [...document.querySelectorAll(Q)].some(n=>{ const q=n.getBoundingClientRect();
        return q.width && q.height && q.left<r.right-4 && q.right>r.left+4 && q.top<r.bottom-4 && q.bottom>r.top+4 && getComputedStyle(n).visibility!=='hidden'; }); };
    b.classList.remove('nobub');
    /* bản 370: chỗ thường bị đè mà lời chỉ nhắc lại câu hỏi đang hiện trên màn thì không cần bong bóng (gấu vẫn nói), khỏi đè tên trò */
    if(inGame && (document.querySelector('#stage .mnm-ask') || hit())){ const t=normKey(b.textContent), Z=[...document.querySelectorAll('#stage .ask, #stage .mnm-ask')].map(x=>normKey(callBe(x.textContent))); if(t && Z.some(x=>x.includes(t))){ b.classList.add('nobub'); return; } }
    if(hit()){ b.classList.add('top'); if(hit()) b.classList.add('nobub'); }   // chỗ nào cũng đè (màn hẹp, câu dài): không hiện chữ, gấu vẫn nói
  },
  quiet(){ if(this.alt) this.alt(null); if(!this.bub) return; document.body.classList.remove('bubtop'); this.bub.classList.remove('on'); this.body.classList.remove('talk'); },
  anim(name){
    if(!this.body) return;
    this.body.classList.remove('jump','sad','dance'); void this.body.offsetWidth;
    this.body.classList.add(name); setTimeout(()=>this.body.classList.remove(name), 1100);
  },
  cheer(){ this.anim(pick(['jump','dance'])); },
  oops(){ this.anim('sad'); },
  point(){ this.anim('jump'); this.talk(tr('Bé chọn đi nào!','Your turn!')); }
};

/* ---------- bàn tay chỉ: làm mẫu một cú chạm hoặc một đường kéo (không chặn cú chạm của bé, tự biến mất) ---------- */
const Hand = {
  node:null, tm:null,
  clear(){ clearTimeout(this.tm); if(this.node){ this.node.remove(); this.node=null; } },
  _at(n){ const r=n.getBoundingClientRect(); return {x:r.left+r.width/2, y:r.top+r.height*0.62}; },
  _make(p){ this.clear(); const h=el('div','hand','👆'); h.style.left=p.x+'px'; h.style.top=p.y+'px'; document.body.appendChild(h); this.node=h; return h; },
  // chạm: bàn tay nhún tại chỗ cho tới khi bé trả lời (hoặc hết ms)
  tap(node, {ms=0}={}){ if(!node || !node.isConnected) return; const h=this._make(this._at(node)); h.classList.add('tapping'); if(ms) this.tm=setTimeout(()=>this.clear(), ms); },
  // kéo: bàn tay đi từ a tới b, lặp lại vài lần rồi biến mất
  drag(a, b, {loops=2, dur=1300}={}){
    if(!a || !b || !a.isConnected || !b.isConnected) return;
    const p=this._at(a), q=this._at(b), h=this._make(p); let i=0;
    const run=()=>{ if(this.node!==h) return;
      h.style.transition='none'; h.style.transform='translate(0,0)'; h.style.opacity='1'; void h.offsetWidth;
      h.style.transition=`transform ${dur}ms ease-in-out`; h.style.transform=`translate(${q.x-p.x}px,${q.y-p.y}px)`;
      this.tm=setTimeout(()=>{ if(++i<loops) run(); else this.clear(); }, dur+450); };
    run();
  }
};

/* ---------- hình động ---------- */
const ANIM = {
  fly:  ['🐦','🦋','🐝','✈️','🚁','🚀','🎈','🕊️'],
  swim: ['🐟','🐬','🐳','🐙','🦀','⛵','🚢'],
  hop:  ['🐸','🐰','🐒','🦘','🐥','⚽'],
  drive:['🚗','🚌','🚲','🛵','🚒','🚑','🚓','🚜','🚂','🚚','🚛'],
  spin: ['⏰','🎡','🍩','🍪','⭐','🌻','🌸']
};
function animOf(e, def='a-jelly'){
  for(const k in ANIM) if(ANIM[k].includes(e)) return 'a-'+k;
  return def;
}
/* tia lấp lánh bung ra tại 1 điểm */
function burst(x, y, n=10, chars=['✨','⭐','💫','🌟']){
  if(Grown.on() || Calm.on()) return;   // bé lớn, Êm dịu: không pháo hoa
  const box=$('#fx');
  for(let i=0;i<n;i++){
    const s=el('span','spark',pick(chars)), a=Math.random()*Math.PI*2, d=60+Math.random()*90;
    s.style.left=x+'px'; s.style.top=y+'px';
    s.style.setProperty('--dx', Math.cos(a)*d+'px'); s.style.setProperty('--dy', Math.sin(a)*d+'px');
    s.style.fontSize=(16+Math.random()*18)+'px';
    box.appendChild(s); setTimeout(()=>s.remove(), 900);
  }
}
function burstAt(node, n, chars){ const r=node.getBoundingClientRect(); burst(r.left+r.width/2, r.top+r.height/2, n, chars); }
function animateOnce(node, cls){ node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); setTimeout(()=>node.classList.remove(cls), 900); }

/* ---------- sao thưởng & pháo hoa ---------- */
let stars = +store.get('stars', 0) || 0;
function showStars(){ document.querySelectorAll('.stars').forEach(s=>{ s.textContent=stars; }); }   // bản 233: bỏ nhấp nháy – .starbox luôn ẩn (app.css), mà animateOnce đọc offsetWidth bắt tính bố cục cả màn vừa dựng (mở Nhà của bé chặn ~340 ms ở CPU 6×)
function addStar(){ stars++; store.set('stars', stars); }   // V0a (phương án B): sao chỉ đếm ngầm – không hiện bộ đếm, không cổ vũ theo sao   // bản 112: không thả pháo giấy kín màn hình sau mỗi câu đúng (chỉ ở rương / lúc xong cả bài)
function confetti(){
  if(Calm.on()) return;
  const box=$('#fx'), em=['⭐','🎉','🌟','✨','🎈','💖'];
  for(let i=0;i<18;i++){
    const s=el('span','conf',pick(em));
    s.style.left=Math.random()*100+'vw'; s.style.animationDelay=(Math.random()*0.35)+'s'; s.style.fontSize=(26+Math.random()*30)+'px';
    box.appendChild(s); setTimeout(()=>s.remove(), 2300);
  }
}
document.addEventListener('pointerdown', e=>{ window.__lastTap={x:e.clientX, y:e.clientY, t:Date.now()}; }, true);   // chỗ chạm gần nhất (thẻ phóng to tránh chỗ này)
/* bản 213: iPad giữ lâu ảnh / video / liên kết thì "nhấc" nó lên thành ảnh nổi để kéo đi – trong lúc đó mọi cú chạm khác bị nuốt (trông như app đơ).
   App không dùng kéo-thả HTML5 (draggable() dùng pointer), nên chặn hết; chừa ô nhập chữ và trang bố mẹ (chép nhật ký, chọn chữ). */
document.addEventListener('dragstart', e=>{ if(!(e.target.closest && e.target.closest('[data-drag-ok]'))) e.preventDefault(); }, true);
document.addEventListener('contextmenu', e=>{ const t=e.target; if(!(t.closest && t.closest('input,textarea,#parent,[data-drag-ok]'))) e.preventDefault(); }, true);
document.addEventListener('selectstart', e=>{ const t=e.target.nodeType===1 ? e.target : e.target.parentElement; if(!(t && t.closest && t.closest('input,textarea,#parent,[contenteditable]'))) e.preventDefault(); }, true);
/* mọi popup (.pop) tự có nút ✕ – trừ màn hết giờ chơi (bé không tự tắt được) và câu đố cuối truyện */
new MutationObserver(ms=>{ for(const m of ms) for(const p of m.addedNodes){
  if(p.nodeType!==1 || !p.classList.contains('pop') || p.classList.contains('timeup') || p.classList.contains('squiz') || p.querySelector('.pclose')) continue;
  const x=el('button','pclose','✕'); x.setAttribute('aria-label','Đóng'); x.onclick=e=>{ e.stopPropagation(); sfx.tap&&sfx.tap(); p.remove(); }; p.appendChild(x); } })
  .observe(document.body, {childList:true});
/* bản 213: thẻ học phóng to ngay trong khu chơi thay cho popup phủ màn – không nhận chạm (bé chạm thẻ khác là đổi ngay),
   đọc xong tự thu lại sau 2,5 giây, không có nút ✕ */
function zoomCard(html, speak){
  document.querySelectorAll('.zoomcard').forEach(n=>n.remove());
  const host=document.getElementById('stage')||document.body, z=el('div','zoomcard'), c=el('div','card',html); z.appendChild(c);
  /* bản 214: thẻ ra phía còn trống, không che ô bé vừa chạm – màn rộng: sang nửa kia; màn hẹp: lên trên / xuống dưới */
  const T=window.__lastTap; if(T && Date.now()-T.t<1500){ if(innerWidth>=600) z.classList.add(T.x<innerWidth/2 ? 'zr' : 'zl'); else z.classList.add(T.y>innerHeight*0.55 ? 'zt' : 'zb'); }
  host.appendChild(z);
  const dim=()=>{ if(z.isConnected) z.classList.add('dim'); };   // bé chạm tiếp: thẻ mờ đi, thấy rõ ô bên dưới
  setTimeout(()=>document.addEventListener('pointerdown', dim, {once:true, capture:true}), 50);
  sfx.boing(); burstAt(c, 12);
  let gone=false; const shut=()=>{ if(gone) return; gone=true; z.classList.add('out'); setTimeout(()=>z.remove(), 260); };
  const p=speak ? say(speak) : null, t0=Date.now();
  Promise.resolve(p).then(()=>setTimeout(shut, Math.max(2500, 1200-(Date.now()-t0)))).catch(()=>setTimeout(shut, 2500));
  setTimeout(shut, 15000);   // chốt: giọng có treo thì thẻ vẫn thu
  return z;
}
function popup(html, speak, opt={}){
  const p=el('div','pop'), c=el('div','card',html); p.appendChild(c); document.body.appendChild(p);
  p.onclick=()=>{ p.remove(); };
  if(!opt.calm){ sfx.boing(); burstAt(c, 12); } if(speak) say(speak);
  return p;
}

/* ---------- khung đố vui dùng chung ---------- */
/* chọn câu hỏi thông minh: ưu tiên câu bé hay sai / đến hạn ôn, ít hỏi câu đã thuộc */
/* chống lặp: nhớ các câu & chủ đề vừa hỏi (theo từng trò, giữ khi đổi tab/đổi lớp) */
const QHIST={};
function smartPick(o, lvl, h, retry){
  const last=h.keys[h.keys.length-1];
  if(retry.length && retry[0].wait<=0){ const r=retry.shift(); if(o.key(r.t)!==last) return r.t; }
  // cửa sổ chống lặp co giãn theo số câu khác nhau đã thấy: ít câu (vd. 3) chỉ tránh câu vừa rồi, nhiều câu thì tránh tới 10 câu gần nhất
  const kWin=Math.min(10, Math.max(1, Math.floor(h.seen.size*0.6)));
  const tWin=Math.min(2, Math.max(0, h.seenT.size-1));
  const recentK=new Set(h.keys.slice(-kWin)), recentT=new Set(tWin ? h.topics.slice(-tWin) : []);
  const now=Date.now(), cands=[], soft=[], hard=[];
  for(let i=0;i<40 && cands.length<6;i++){
    const t=o.pickTarget(lvl), k=o.key(t), g=o.group?o.group(t):null;
    h.seen.add(k); if(g!=null) h.seenT.add(g);
    if(k===last) continue;
    if(recentK.has(k) || (h.roundK && h.roundK.has(k))){ hard.push(t); continue; }   // roundK: câu đã hỏi trong lượt này
    if(g!=null && recentT.has(g)){ soft.push(t); continue; }
    const r=stats.known[currentGame+':'+k];
    let w = !r ? 2 : (r.due && r.due<=now ? (r.bad>r.ok?5:3) : (r.box>=3 ? 0.4 : 1));
    cands.push([t,w]); }
  // hết lựa chọn mới: lấy câu đã hỏi lâu nhất trong cửa sổ
  if(!cands.length) return soft.length ? soft[0] : hard.length ? hard.reduce((a,b)=>h.keys.lastIndexOf(o.key(a))<=h.keys.lastIndexOf(o.key(b))?a:b) : o.pickTarget(lvl);
  let s=cands.reduce((a,c)=>a+c[1],0)*Math.random();
  for(const [t,w] of cands){ s-=w; if(s<=0) return t; }
  return cands[0][0];
}
/* số câu một lượt: mầm non 5, lớp 1–2 6, lớp 3 trở lên 8 */
function roundLen(level=settings.level){ return level==='mn' ? 5 : (+level<=2 ? 6 : 8); }
function quiz(area, o){
  let right=0, lvl=0, miss=0, busy=false, done=0, shownAt=0, first=0; const retry=[];   // first: số câu đúng ngay lần đầu trong lượt
  const sess=session;
  const RL=o.roundLen||roundLen();
  const hk=currentGame||'_', g0=QHIST[hk]||(QHIST[hk]={keys:[], topics:[]});
  const h={keys:g0.keys, topics:g0.topics, seen:new Set(), seenT:new Set()};
  const prompt=el('div','prompt'), choices=el('div','choices'), rep=el('button','repeat','🔊');
  /* con đường tiến độ: mỗi câu xong linh vật tiến một bước, cuối đường là rương */
  const trail=el('div','trail'), steps=[];
  for(let i=0;i<RL;i++) steps.push(trail.appendChild(el('span','step')));
  const runner=trail.appendChild(el('span','runner', o.world ? '🦊' : '🐻')); trail.appendChild(el('span','goal', o.world ? '🏡' : '🎁'));   // TA1: mở từ Thế giới tiếng Anh – cáo dẫn đường, không rương
  /* câu bí ẩn: mỗi lượt 1 câu (không phải câu đầu, không phải câu cuối) */
  const pickMys=()=>RL>=3 ? randInt(1, RL-2) : -1;
  let mysAt=pickMys(), qid=0, lastTouch=Date.now();
  // quiz còn sống: chưa đổi màn / đổi tab / đổi lớp (khung area có thể được dùng lại cho quiz khác)
  const alive=()=>sess===session && prompt.isConnected;
  const touched=()=>{ if(!alive()){ area.removeEventListener('pointerdown', touched, true); area.removeEventListener('click', touched, true); return; } lastTouch=Date.now(); };
  area.addEventListener('pointerdown', touched, true); area.addEventListener('click', touched, true);
  const drawTrail=()=>{ steps.forEach((s,i)=>s.classList.toggle('done', i<done)); runner.style.setProperty('--p', done/RL); };
  drawTrail();
  area.append(trail, prompt, choices, rep);
  function endRound(){
    // sao có thông tin: nói rõ bé làm được gì, không chỉ "hết lượt rồi"
    const info = tr(`Xong ${RL} câu – nghỉ tay rồi chơi tiếp nhé!`, `${RL} done – take a breath, then play on!`);   // bản 187: bỏ câu đếm đúng (không áp lực điểm)
    const again=()=>{ done=0; first=0; mysAt=pickMys(); drawTrail(); round(); };
    if(o.world){ o.world(area, again); return; }   // TA1: kết thúc yên tĩnh trong thế giới, không rương
    Reward.showChest(area, {info, again, home: goHome}); if(typeof NowNext!=='undefined') NowNext.glow();
  }
  /* kiểu câu trong lượt: 'choice' (4 nút) hoặc các hàm sinh bài o.tasks[i] (js/formats.js) */
  const tasks=o.tasks||[], keyOf=t=>isTask(t)?t.key:o.key(t), fmtOf=t=>isTask(t)?t.fmt:'choice';
  const genFmt=tasks.map(g=>{ try{ return g(0).fmt; }catch(e){ return '?'; } });
  const taskO=tasks.map(g=>({pickTarget:g, key:t=>t.key}));
  let kinds=[], rk=[];   // kinds: các kiểu gần nhất (nối qua các lượt), rk: các kiểu trong lượt này
  const kindF=k=>k==='choice'?'choice':genFmt[k];
  // luật trộn kiểu chỉ áp dụng khi quiz có bài kiểu mới (không có thì mọi câu đều là 'choice' — không được chặn câu hỏi lại)
  const breaks=f=>{ if(!tasks.length) return false; const n=kinds.length; return (n>=2 && kinds[n-1]===f && kinds[n-2]===f) || (done===RL-1 && rk.length && new Set(rk).size===1 && rk[0]===f); };
  /* bản 112: chọn KIỂU trước rồi mới chọn bộ sinh bài – kiểu có nhiều bộ (vd. nhiều bài xếp thứ tự) không được ra dày hơn.
     Trong một lượt: không 2 câu liền cùng kiểu bài mới, mỗi kiểu bài mới tối đa 2 lần, mỗi bộ sinh bài 1 lần; khoảng nửa số câu là câu chọn đáp án. */
  let rg=new Set();
  function pickKind(){
    if(!tasks.length) return 'choice';
    const all=['choice', ...tasks.map((_,i)=>i)], lastF=kinds[kinds.length-1], cnt={};
    rk.forEach(f=>{ cnt[f]=(cnt[f]||0)+1; });
    let ok=all.filter(k=>!breaks(kindF(k)) && (k==='choice' || (!rg.has(k) && kindF(k)!==lastF && (cnt[kindF(k)]||0)<2)));
    if(!ok.length) ok=all.filter(k=>!breaks(kindF(k)));
    if(!ok.length) ok=all;
    const tk=ok.filter(k=>k!=='choice');
    if(!tk.length || (ok.includes('choice') && Math.random()<0.5)) return ok.includes('choice') ? 'choice' : pick(ok);
    const f=pick([...new Set(tk.map(kindF))]); return pick(tk.filter(k=>kindF(k)===f));
  }
  /* sổ ôn (js/review.js): quiz có o.review = mã sổ ôn thì ghi câu sai và chen câu tới hạn vào đầu mỗi lượt */
  const rid=o.review||null, rTaken=new Set();
  const okT=t=>{ try{ return isTask(t) ? validTask(t)===null : !!(o.validTarget && o.validTarget(t)); }catch(e){ return false; } };   // validTask: null = hợp lệ
  function addDue(){
    if(!rid || o.noDue || typeof Review==='undefined') return;   // luyện chủ đề: không chen câu ôn của chủ đề khác
    let n=0;
    for(const it of Review.due(rid)){
      if(n>=2) break;
      if(rTaken.has(it.k) || retry.some(r=>keyOf(r.t)===it.k)) continue;
      const t=Review.make(it);   // GC4b: kỹ năng nhỏ thì sinh câu mới cùng kỹ năng, không hỏi lại y hệt
      if(!okT(t)){ Review.drop(rid, it.k); continue; }       // câu hỏng / không còn hợp lệ: bỏ khỏi sổ
      rTaken.add(it.k); if(it.box===0 && t && typeof t==='object') t.__rev1=true; retry.unshift({t, wait:0}); n++;   // __rev1: lần ôn đầu (bản 83)
    }
  }
  function round(){
    busy=false;
    if(done===0){ rk=[]; rg=new Set(); h.roundK=new Set(); addDue(); }
    retry.forEach(r=>r.wait--);
    let target=null;
    const last=h.keys[h.keys.length-1];
    if(retry.length && retry[0].wait<=0 && keyOf(retry[0].t)!==last && !breaks(fmtOf(retry[0].t))) target=retry.shift().t;
    if(!target){ const k=pickKind(); if(k!=='choice') rg.add(k); target = k==='choice' ? smartPick(o, lvl, h, []) : smartPick(taskO[k], lvl, h, []); }
    const isT=isTask(target), fmt=fmtOf(target);
    kinds.push(fmt); if(kinds.length>2) kinds.shift(); rk.push(fmt);
    h.keys.push(keyOf(target)); if(h.keys.length>12) h.keys.shift(); if(h.roundK) h.roundK.add(keyOf(target));
    if(!isT && o.group){ h.topics.push(o.group(target)); if(h.topics.length>4) h.topics.shift(); }
    miss=0; area.__target=target; Hand.clear();
    const myq=++qid, isMys=done===mysAt; shownAt=Date.now();
    const isDemo = !isT && done<3 && Demo.want();   // câu chọn đầu tiên trong 3 câu đầu (câu đầu có thể là dạng bài kéo/xếp)   // bản 94: lần đầu mở trò (bé chưa đọc thạo) – gấu làm mẫu câu đầu
    const askText=()=>isT ? target.ask : o.askText(target);
    area.__ask=askText();
    const label=()=>isT ? (target.label||target.topic||fmt) : (o.label?o.label(target):null);
    prompt.innerHTML='';
    if(isT){ if(target.sp==='mnm' && target.ask) prompt.appendChild(el('div','mtopic mnm-ask',target.ask)); else if(target.topic) prompt.appendChild(el('div','mtopic',target.topic));   /* bản 374: Toán mầm non hiện câu hỏi thay tên chủ đề */
      if(target.show) prompt.appendChild(el('div','mq',target.show)); }
    else o.renderPrompt(prompt, target);
    prompt.classList.remove('mystery','reveal');
    if(isMys){ void prompt.offsetWidth; prompt.classList.add('mystery','reveal'); prompt.appendChild(el('span','mysbadge','⭐')); }
    choices.innerHTML=''; choices.className='choices'+(isT?' fbox f-'+fmt:''); delete choices.__auto;
    QuizFit.soon(area); area.classList.toggle('fscroll', isT); area.classList.toggle('clue-on', fmt==='clue');   // bài kiểu mới cao hơn câu chọn: màn thấp thì cuộn được, không khuất nút
    /* đúng: dùng chung cho câu chọn và bài kiểu mới */
    function onRight(b){
      busy=true; Hand.clear(); right++; if(!miss){ lvl++; first++; } if(b) b.classList.remove('hintok'); if(b) b.classList.add('right'); sfx.good(); addStar(); if(!(typeof CoPlay==='object' && CoPlay.quiet())) burstAt(b||choices, 14); if(typeof CoPlay==='object') CoPlay.next();   // CN1: chơi cùng con – bớt hiệu ứng, đổi vai
      if(!isT && !miss && o.note) o.note(target, true, Date.now()-shownAt);   // BT1: sổ phép tính
      track(true, keyOf(target), label(), !isT && o.emo?o.emo(target):'');
      if(rid && !miss && !isDemo) Review.hit(rid, String(keyOf(target)), target.topic); if(rid && target.sp){ if(!miss) Review.seen(rid, String(keyOf(target)), target); if(target.sp==='mnm') MnMath.note(!miss); }   // câu làm mẫu không tính là đúng lần đầu
      if(!isT && o.onRight) o.onRight(prompt, target, b);
      if(isMys && !miss){ later(()=>{ addStar(); burstAt(prompt, 18); sfx.sparkle && sfx.sparkle(); if(typeof Surprise!=='undefined') Surprise.pop(prompt); }, 450); }
      done++; drawTrail();
      // sang câu tiếp: tự động sau lời khen, hoặc bé chạm vào màn hình để qua nhanh
      const tRight=Date.now(); let gone=false;
      const go=()=>{ if(gone || myq!==qid) return; gone=true; area.removeEventListener('click', skip, true); if(alive()) (done>=RL ? endRound : round)(); };
      const skip=e=>{
        if(!alive()){ area.removeEventListener('click', skip, true); return; }
        if(Date.now()-tRight<400) return;
        e.stopPropagation(); e.preventDefault();   // cú chạm này chỉ để qua câu, không được lọt vào nút của câu cũ
        stopSpeech(); go(); };
      area.addEventListener('click', skip, true);
      afterSay(Praise.as(miss, ()=>isT ? [praise(), ...(target.rightSay?[].concat(target.rightSay):[])] : o.rightText(target)), ()=>later(go, 600));
    }
    /* sai: dùng chung */
    function onWrong(b, text){
      // bản 181: tiếng Anh cho bé nhỏ (o.gentle): không âm báo sai, không mặt buồn – bạn đồng hành tự nhận nhầm, cho nghe lại câu hỏi rồi thử lại
      const soft=o.gentle ? o.gentle() : (levelNum()<=3 ? true : 'teen');   // true | 'teen' | false – MN0: mặc định mọi màn đố đều dịu (không âm báo sai, không mặt buồn)
      if(b){ const c=soft ? 'soft' : 'wrong'; b.classList.add(c); setTimeout(()=>b.classList.remove(c), 600); }   // KT1: thẻ chưa đúng chỉ mờ nhẹ, không đỏ, không rung
      if(soft==='teen'){ sfx.tap(); const why=(target && target.why) || (o.hintText ? o.hintText(target) : ''); text=why ? tr('Chưa khớp – xem gợi ý nhé.','Not quite – check the hint.')+' 💡 '+why : tr('Chưa khớp – đọc lại câu hỏi rồi thử lần nữa nhé.','Not quite – read the question again and have another go.');   // V0a: không có gợi ý thì không hứa gợi ý
        let wh=prompt.querySelector('.whyhint'); if(!wh){ wh=el('div','whyhint'); prompt.appendChild(wh); } wh.textContent=text; }   // bản 187: lớp 6–12 – không âm báo sai, không gọi "bé", có gợi ý ngữ pháp
      else if(soft){ sfx.tap(); const hint=o.hintText ? o.hintText(target) : '';   // V0a: môn nào có gợi ý cách nghĩ theo loại câu thì hiện ra
        if(hint){ let wh=prompt.querySelector('.whyhint'); if(!wh){ wh=el('div','whyhint'); prompt.appendChild(wh); } wh.textContent='💡 '+hint; }
        text=[hint || tr('Ồ, mình cũng hay nhầm hai cái này! Mình nghe lại nhé.','Oh, I mix those up too! Let\'s listen again.')].concat(askText() || []);
        const said=b && levelNum()===0 ? b.textContent.replace(/\s+/g,' ').trim() : '';   // MN0: bé chưa biết đọc – đọc to chữ trên thẻ vừa chạm
        if(said && /[A-Za-zÀ-ỹ0-9]/.test(said) && said.length<40) text=[said].concat(text); }
      else { sfx.bad(); Mascot.oops(); }
      // sai 2 lần một câu → dễ lại một bậc, và hỏi lại câu này sau 2 lượt
      if(++miss===2) lvl=Math.max(0, lvl-2);
      if(miss===1 && !retry.some(r=>keyOf(r.t)===keyOf(target))) retry.push({t:target, wait:2});
      if(miss===1 && rid) Review.miss(rid, String(keyOf(target)), target, target.topic);
      if(!isT && miss===1 && o.note) o.note(target, false, 0);
      if(!isT || miss===1) track(false, keyOf(target), label(), !isT && o.emo?o.emo(target):'');   // bài kiểu mới: thả sai nhiều lần vẫn chỉ ghi 1 lần sai
      /* thang gợi ý 3 nấc (không phạt): 1) nói bé vừa chọn gì, ô đó mờ đi · 2) nhắc lại câu hỏi · 3) ô đúng sáng lên, bàn tay chỉ, chờ bé tự chạm */
      if(isT){
        /* bản 96: dạng bài mới cũng đủ 3 nấc – nấc 3: bàn tay chỉ bước đúng tiếp theo (kéo cái gì vào đâu / chạm cái nào), bé tự làm */
        const h=miss>=3 && choices.__hint ? choices.__hint() : null;
        if(h && h.a){
          later(()=>{ if(myq!==qid || busy || !h.a.isConnected) return;
            h.a.classList.add('fhint'); setTimeout(()=>h.a.classList.remove('fhint'), 3500);
            if(h.b && !h.tap) Hand.drag(h.a, h.b, {loops:2}); else Hand.tap(h.a); }, 400);
          say([].concat(text, h.b && !h.tap ? tr('Bé xem bàn tay rồi kéo theo nhé!','Watch the hand, then drag!') : tr('Bé chạm vào chỗ bàn tay chỉ nhé!','Tap where the hand points!')));
          return;
        }
        say(miss===2 ? [].concat(text, askText()) : text); return;
      }
      if(b){ b.disabled=true; b.classList.add('out'); }
      const open=[...choices.children].filter(x=>!x.disabled), okB=open.find(x=>x.__ok);
      if(okB && (miss>=3 || open.length<=1)){
        okB.classList.add('hintok'); later(()=>{ if(myq===qid && !busy) Hand.tap(okB); }, 500);
        say([].concat(text, tr('Bé chạm vào ô đang sáng nhé!','Tap the glowing one!')));
      } else say(miss===2 ? [].concat(text, askText()) : text);
    }
    const ready=()=>!busy && myq===qid && alive() && Date.now()-shownAt>=350;
    if(isT){
      const api={
        solve(){ if(ready()) onRight(null); },
        miss(){ if(ready()) onWrong(null, target.wrongSay || tr('Mình thử lại nhé!','Let\'s try again!')); },
        // chữ trên thẻ: đọc nguyên văn bằng giọng của bài (không đổi "Bé" thành cách gọi bé)
        say:x=>say(typeof x==='string' ? {lang:target.lang||LANG, text:x} : x)
      };
      FORMATS[fmt](choices, target, api);
    } else o.options(target, lvl).forEach((it,i)=>{
      const b=el('button', o.choiceClass||'choice', o.renderChoice(it, target)); b.__ok=o.same(it,target); b.__it=it;
      { const n=plain(b.textContent).length; if(/\bwide\b/.test(b.className) && n>18) b.classList.add(n>30?'xlong':'long'); }   // đáp án dài: chữ nhỏ lại cho vừa 2 dòng
      b.style.animationDelay=(i*0.09)+'s';
      later(()=>sfx.pop(), 120+i*90);
      b.onclick=()=>{
        if(!ready()) return;   // chạm vội (chạm đúp từ màn trước) lúc câu vừa hiện: bỏ qua
        if(o.same(it,target)) onRight(b); else onWrong(b, o.wrongText(it, target));
      };
      choices.appendChild(b);
    });
    /* bản 83: câu bé từng sai, lần ôn đầu có sẵn một bậc gợi ý (một ô sai mờ đi) để bé nhớ ra được ngay – ôn chỉ có ích khi nhớ ra thành công */
    { if(rid && target && target.__rev1){ delete target.__rev1; prompt.appendChild(Object.assign(el('span','revbadge','🔁'), {title:tr('Ôn lại','Review')}));
        if(!isT) later(()=>{ if(myq!==qid || busy) return; const wr=[...choices.children].filter(x=>!x.disabled && !x.__ok); if(wr.length>=2){ const x=wr[rnd(wr.length)]; x.disabled=true; x.classList.add('out','revout'); } }, 700); } }
    rep.onclick=()=>{ animateOnce(rep,'pulse1'); say(askText()); };
    if(typeof CoPlay==='object'){ const okb=!isT ? [...choices.children].find(x=>x.__ok) : null; CoPlay.card(area, okb ? okb.textContent.trim() : null); }   // CN1: thẻ gợi ý hỏi, hai vai
    // gợi ý khi bé lưỡng lự: đọc xong câu hỏi mà 8 giây không chạm → linh vật nhắc, khung đáp án nháy (không chỉ đáp án)
    let hints=0;
    later(()=>{ Promise.resolve((typeof CoPlay==='object' && CoPlay.quiet()) ? null : say(askText())).catch(()=>{}).then(()=>{ if(myq===qid && alive()){ lastTouch=Date.now(); if(isDemo) Demo.show(choices, ()=>myq===qid && !busy); later(checkIdle, 8000); } }); }, 450);
    const checkIdle=()=>{
      if(myq!==qid || busy) return;
      const idle=Date.now()-lastTouch; if(idle<8000) return later(checkIdle, 8000-idle);
      hints++; Mascot.point(choices); choices.classList.add('hintpulse'); if(!(typeof CoPlay==='object' && CoPlay.quiet())) say(askText());
      { const cs=[...choices.children].filter(x=>!x.disabled); if(cs.length>1) Hand.drag(cs[0], cs[cs.length-1], {loops:1}); }   // bàn tay lướt qua các ô: "bé chọn một ô", không chỉ đáp án
      later(()=>choices.classList.remove('hintpulse'), 3000);
      if(hints<2){ lastTouch=Date.now(); later(checkIdle, 8000); }
    };
  }
  round();
}
function tabbed(stage, tabs, first){   // first: tab mở sẵn (mặc định 0)
  const bar=el('div','tabs'), area=el('div','area');
  stage.append(bar, area);
  const btns = tabs.map(([label, fn])=>{
    const b=el('button','tab',label);
    b.onclick=()=>{
      session++; stopSpeech(); sfx.tap();
      btns.forEach(x=>x.classList.toggle('on', x===b));
      if(bar.scrollWidth>bar.clientWidth) bar.scrollLeft+=b.getBoundingClientRect().left+b.offsetWidth/2-bar.getBoundingClientRect().left-bar.clientWidth/2;   // bản 356: hàng nút dài hơn màn thì cuộn ngang tới nút đang chọn
      if(area._cleanup){ area._cleanup(); area._cleanup=null; }
      area.innerHTML=''; area.className='area';
      area._cleanup = fn(area) || null;
    };
    bar.appendChild(b); return b;
  });
  (btns[first|0] || btns[0]).click();
  return ()=>{ if(area._cleanup){ area._cleanup(); area._cleanup=null; } };
}
function pickOptions(pool, target, n, ok){
  const others = shuffle(pool.filter(x=>x!==target && (!ok || ok(x)))).slice(0, n-1);
  return shuffle([target, ...others]);
}
/* nút "Tiếp" to giữa màn hình */
function nextButton(stage, label, fn){
  const o=el('div','overlay-center'), b=el('button','nextbtn',label);
  b.onclick=()=>{ sfx.whoosh(); o.remove(); fn(); };
  o.appendChild(b); stage.appendChild(o); return o;
}
/* kéo-thả bằng ngón tay, dùng chung cho ghép hình & phân loại
   bản 93: CHẠM RỒI CHẠM thay cho kéo (tay bé 3–4 tuổi kéo chưa vững): chạm nhẹ một vật → vật được chọn (nhún, viền vàng);
   chạm tiếp vào chỗ muốn đặt → vật "được thả" ở đó qua đúng onStart/onMove/onDrop của trò (không trò nào phải sửa).
   Bỏ qua vật đã có việc riêng khi chạm (node.onclick) hoặc đánh dấu data-notap. */
/* bản 94: LÀM MẪU LẦN ĐẦU – trẻ chưa biết đọc phải hiểu cách chơi mà không cần chữ (tiêu chí thử nguyên mẫu của Lingokids 2026).
   Lần đầu bé mở một trò có câu chọn (Mầm non – lớp 2), đọc xong câu đầu thì bàn tay chạm mẫu vào ô đúng, gấu nói "làm như thế này".
   Mỗi trò một lần cho mỗi bé ('demoSeen'); câu làm mẫu không tính vào thống kê đúng lần đầu. */
const Demo = {
  want(){ const L=settings.level; if(!(L==='mn' || +L<=2) || typeof currentGame==='undefined' || !currentGame) return false;
    const s=store.get('demoSeen', []); return !(Array.isArray(s) && s.includes(currentGame)); },
  show(choices, still){
    const s=store.get('demoSeen', []), L=Array.isArray(s) ? s : []; if(!L.includes(currentGame)){ L.push(currentGame); store.set('demoSeen', L.slice(-80)); }
    const ok=[...choices.children].find(x=>x.__ok && !x.disabled); if(!ok || !still()) return;
    const wr=[...choices.children].filter(x=>!x.__ok && !x.disabled && x.tagName==='BUTTON');
    if(L.length>1 && wr.length && store.get('demoTry', '')!==todayKey()){ store.set('demoTry', todayKey()); this.tryAgain(wr[rnd(wr.length)], ok, still); return; }
    this.point(ok, still, tr('Gấu làm mẫu nhé: bé chạm vào đây, như thế này!','Watch the bear: tap here, like this!'));
  },
  /* KT2 (bản 303): mỗi ngày nhiều nhất một lần, bạn đồng hành thử một thẻ chưa đúng rồi thử lại cho được – bé thấy làm lại là chuyện thường.
     Luôn kết thúc ở thẻ đúng; bé chạm vào màn thì dừng ngay. Lời: CHỜ DUYỆT */
  tryAgain(bad, ok, still){
    let on=true; const stop=()=>{ if(!on) return; on=false; document.removeEventListener('pointerdown', stop, true); bad.classList.remove('demotry'); ok.classList.remove('demo','hintok'); Hand.clear(); stopSpeech(); };
    document.addEventListener('pointerdown', stop, true);
    const live=()=>{ if(on && still()) return true; if(on){ on=false; document.removeEventListener('pointerdown', stop, true); bad.classList.remove('demotry'); } return false; }, w=ms=>new Promise(r=>setTimeout(r, ms));
    bad.classList.add('demotry'); Hand.tap(bad);
    Promise.all([w(2600), Promise.race([Promise.resolve(say(tr('Hừm, chưa phải. Tớ thử cách khác nhé…','Hmm, not this one. Let me try another way…'))).catch(()=>{}), w(7000)])]).then(()=>{
      if(!live()) return; bad.classList.remove('demotry'); this.point(ok, ()=>on && still(), tr('Được rồi! Bé chạm vào đây nhé!','Got it! Now you tap here!'));
      setTimeout(()=>{ if(on){ on=false; document.removeEventListener('pointerdown', stop, true); } }, 3300); });
  },
  point(ok, still, text){
    ok.classList.add('hintok', 'demo'); Hand.tap(ok, {ms:3200}); say(text);
    setTimeout(()=>{ ok.classList.remove('demo'); if(still()) ok.classList.remove('hintok'); }, 3200);
  }
};
/* bản 95: màn lớn (iPad Pro, máy tính, TV) phóng to khung bài kiểu mới theo màn hình – các dạng bài này đo bằng px cố định.
   iPad thường (1024×768) và điện thoại giữ nguyên (hệ số 1). */
/* HN2: câu chọn không vừa màn (điện thoại ngang, có dải chữ, chữ 130%) thì câu hỏi và đáp án thu nhỏ vừa đủ, không đè nhau; chữ rộng hơn nút thì chữ nhỏ lại */
const QuizFit = {
  soon(area){ const go=()=>{ if(area && area.isConnected && !area.querySelector('.choice.right')) this.run(area); }; requestAnimationFrame(go); clearTimeout(this.tm); this.tm=setTimeout(go, 320); },
  run(area){ const p=area.querySelector('.prompt'), c=area.querySelector('.choices'); if(!p || !c) return; p.style.zoom=c.style.zoom='';
    const wide=b=>{ const g=document.createRange(); g.selectNodeContents(b); const R=g.getBoundingClientRect(), r=b.getBoundingClientRect(); return R.width>r.width-8; };
    c.querySelectorAll('.choice').forEach(b=>{ if(b.dataset.fit){ b.style.fontSize=''; delete b.dataset.fit; } if(!/[a-zA-ZÀ-ỹ]{2}/.test(b.textContent) || !b.offsetWidth) return; let f=parseFloat(getComputedStyle(b).fontSize); for(let i=0;i<10 && f>16 && wide(b);i++){ f*=.92; b.style.fontSize=f+'px'; b.dataset.fit=1; } });
    if(area.matches('.fscroll,.bmd-on,.bmb-open,.scroll') || !c.children.length) return;
    const bad=()=>{ const A=area.getBoundingClientRect(), C=[...c.children].map(x=>x.getBoundingClientRect()).filter(r=>r.width); if(!C.length) return false; const top=Math.min(...C.map(r=>r.top)), bot=Math.max(...C.map(r=>r.bottom));
      const P=[...p.children].map(x=>x.getBoundingClientRect()).filter(r=>r.width); return bot>A.bottom+2 || C.some(r=>r.left<A.left-1 || r.right>A.right+1) || P.some(r=>r.bottom>top+2 || r.top<A.top-2); };
    for(let z=.94; z>=.52 && bad(); z-=.07) p.style.zoom=c.style.zoom=z.toFixed(2); }
};
window.addEventListener('resize', ()=>{ const a=document.querySelector('#stage .area'); if(a) QuizFit.soon(a); });
const FitZoom = { set(){ let z=Math.min(1.8, Math.min(innerWidth/1000, innerHeight/700)); if(innerWidth<1150 || innerHeight<800 || z<1.1) z=1; document.documentElement.style.setProperty('--fz', z.toFixed(3)); } };
FitZoom.set(); window.addEventListener('resize', ()=>FitZoom.set());
/* HN1: chạm lặp trên cùng một nút trả lời trong 300 ms chỉ tính một lần (tay run, chạm đúp). Không áp cho nút vẽ, nút đếm.
   Bản 334: nút thao tác dùng chung kiểu .lb-opt (đặt thêm, xoay, rót…) không bị chặn; chạm nút khác ở giữa thì tính lại từ đầu. */
const TapOnce = { n:null, t:0, SEL:'.choice,.life-card,.flcard,.fhcard,.ewopt,[class$="-opt"],[class*="-opt "]',
  ACT:'.ms-add,.ms-keep,.ms-ant,.ms-tile,.ms-eb,.cub-put,.cub-turn,.cub-gap,.ki-pour,.ki-less,.ki-ok,.gp-water,.ag-yes,.cht-pause' };
document.addEventListener('click', e=>{ const b=e.target.closest && e.target.closest(TapOnce.SEL); if(!b || b.matches(TapOnce.ACT)){ TapOnce.n=null; return; } const t=performance.now(); if(b===TapOnce.n && t-TapOnce.t<300){ e.stopImmediatePropagation(); e.preventDefault(); return; } TapOnce.n=b; TapOnce.t=t; }, true);
const TapDrag = {
  sel:null,
  clear(){ if(this.sel){ this.sel.n.classList.remove('tapsel'); this.sel=null; } },
  pick(n, api){ this.clear(); this.sel={n, api}; n.classList.add('tapsel'); },
  /* thả vật đang chọn tại điểm (x, y) */
  drop(x, y){
    const s=this.sel; this.clear(); if(!s || !s.n.isConnected || s.n.locked) return false;
    const r=s.n.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2, ev=(X,Y)=>({clientX:X, clientY:Y, pointerId:-1, tap:true, preventDefault(){}});
    s.api.onStart && s.api.onStart(ev(cx,cy)); s.api.onMove && s.api.onMove(x-cx, y-cy, ev(x,y)); s.api.onDrop(x, y, ev(x,y));
    return true;
  }
};
document.addEventListener('pointerup', e=>{
  const s=TapDrag.sel; if(!s) return;
  if(!s.n.isConnected){ TapDrag.clear(); return; }
  const t=e.target; if(t && t.closest && t.closest('.tapdrag')) return;   // chạm vào một vật kéo được khác: vật đó tự xử lý
  if(t && t.closest && t.closest('#game > .bar, .tabs, .pclose')) { TapDrag.clear(); return; }   // thanh trên, tab, nút đóng: chỉ bỏ chọn
  TapDrag.drop(e.clientX, e.clientY);
}, true);
function draggable(node, {onStart, onMove, onDrop}){
  const api={onStart, onMove, onDrop};
  node.classList.add('tapdrag');
  node.addEventListener('pointerdown', e=>{
    if(node.locked) return;
    e.preventDefault();
    try{ node.setPointerCapture(e.pointerId); }catch(_){}
    const sx=e.clientX, sy=e.clientY, t0=Date.now(); let far=0;
    onStart && onStart(e);
    const move=ev=>{ far=Math.max(far, Math.hypot(ev.clientX-sx, ev.clientY-sy)); onMove(ev.clientX-sx, ev.clientY-sy, ev); };
    const up=ev=>{
      node.removeEventListener('pointermove',move); node.removeEventListener('pointerup',up); node.removeEventListener('pointercancel',up);
      onDrop(ev.clientX, ev.clientY, ev);
      const tap = ev.type==='pointerup' && far<10 && Date.now()-t0<700 && !node.onclick && !node.dataset.notap && !node.locked && node.isConnected;
      if(tap){ if(TapDrag.sel && TapDrag.sel.n===node) TapDrag.clear(); else TapDrag.pick(node, api); }
      else if(TapDrag.sel && TapDrag.sel.n===node) TapDrag.clear();
    };
    node.addEventListener('pointermove',move); node.addEventListener('pointerup',up); node.addEventListener('pointercancel',up);
  });
}

/* ============ BD1 (bản 257): gợi ý theo ngữ cảnh – mỗi gợi ý một lần cho mỗi bé, bằng lời bạn đồng hành (không popup) ============ */
const Tips = {
  seen(){ const a=store.get('tipsSeen', []); return Array.isArray(a) ? a : []; },
  has(k){ return this.seen().includes(k); },
  once(k, text, delay=1200){ if(this.has(k)) return false; const a=this.seen(); a.push(k); store.set('tipsSeen', a.slice(-80));
    const s0=session; later(()=>{ if(s0===session) say(text); }, delay); return true; }
};
/* BD1: xin trình duyệt giữ dữ liệu (một lần cho cả máy) – dùng chung cho Studio và lúc chạy từ Màn hình chính */
function bhvPersist(){ try{ if(localStorage.getItem('bhvPersist') || !(navigator.storage && navigator.storage.persist)) return false; localStorage.setItem('bhvPersist', String(Date.now())); navigator.storage.persist().catch(()=>{}); return true; }catch(e){ return false; } }

/* PF2 (bản 261): ảnh nhỏ clip Studio là Blob (toBlob, không toDataURL); clip cũ còn chuỗi data URL. URL giữ theo id, thu hồi khi xoá clip hay đóng màn */
const ThumbURL = {
  m:new Map(),
  get(t, id){ if(!t) return ''; if(typeof t==='string') return t; const k=id || t; let u=this.m.get(k); if(!u){ try{ u=URL.createObjectURL(t); }catch(e){ return ''; } this.m.set(k, u); } return u; },
  drop(id){ const u=this.m.get(id); if(u){ try{ URL.revokeObjectURL(u); }catch(e){} this.m.delete(id); } },
  clear(){ this.m.forEach(u=>{ try{ URL.revokeObjectURL(u); }catch(e){} }); this.m.clear(); }
};
Calm.apply();
