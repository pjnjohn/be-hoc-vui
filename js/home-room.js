'use strict';
/* =========================================================
   🏠 NHÀ CỦA BÉ – căn phòng toàn màn hình (bản 218 NB1, bản 219 NB2). Kế hoạch: docs/superpowers/plans/2026-12-18-nha-cua-be.md
   - Cảnh tĩnh vẽ bằng code một lần vào canvas (tường + giấy dán, sàn gỗ, khung cửa sổ với trời theo GIỜ THẬT, kệ, giường, tủ đầu giường,
     bàn + bể cá, giá sách, thảm, đồ theo dịp). Chỉ vẽ lại khi đổi cỡ màn hoặc đổi đồ trang trí.
   - Món chạm được là NÚT HTML đặt theo % trên canvas (≥ 64 px, aria-label Việt – Anh + IPA). Món có phản ứng (đèn, rèm, gối, cây, đồng hồ)
     là hình SVG trong nút, phản ứng ≤ 600 ms bằng transform; chạm món nào cũng đọc tên tiếng Việt rồi tiếng Anh.
   - Tường tranh 6 khung (Art.list, ảnh nhỏ, revoke khi rời). Khung trống: nét đứt + ➕ → Phòng vẽ. Chạm tranh → xem lớn ngay trong phòng.
     Kéo tranh sang khung khác để đổi chỗ (store 'corner'.wall).
   - Gấu rối giấy (EnFig) NGỒI trên giường, nháy mắt; trong phòng gấu này là bạn đồng hành (gấu góc màn ẩn đi, lời nói hiện ở bong bóng gấu phòng).
   - Kệ: công chúa, căn phòng bé thiết kế, màn bé dựng, lọ sticker. Chưa có thì hình mờ + ➕ mở đúng trò.
   - 🎁 Hộp trang trí (NB2): 5 chỗ (giấy dán tường, thảm, đèn, góc phòng, rèm), mẫu mới chỉ mở từ việc bé đã làm (ROOM_UNLOCK) – không điểm, không mua.
     Có mẫu mới: chấm nhỏ trên 🎁, không popup, không âm thanh khen; mở hộp một lần là tắt chấm.
   Dữ liệu và lời nhờ dùng lại Corner (corner.js).
   ========================================================= */
const ROOM_DECO = {
  wall:{ic:'🧱', vi:'Giấy dán tường', en:'wallpaper', opts:[['dots','Chấm bi','polka dots'],['stripes','Kẻ sọc','stripes'],['clouds','Mây','clouds'],['stickers','Sticker','stickers'],['letters','Chữ cái','alphabet']]},
  rug:{ic:'🔮', vi:'Thảm', en:'rug', opts:[['oval','Thảm tím','purple rug'],['round','Thảm xanh','blue rug'],['rainbow','Thảm cầu vồng','rainbow rug']]},
  lamp:{ic:'💡', vi:'Đèn', en:'lamp', opts:[['table','Đèn bàn','lamp'],['mushroom','Đèn nấm','mushroom lamp'],['moon','Đèn mặt trăng','moon lamp'],['jar','Đèn hũ hạt','seed-jar lamp']]},
  plant:{ic:'🌿', vi:'Góc phòng', en:'corner', opts:[['fern','Chậu cây','plant'],['cactus','Xương rồng','cactus'],['flower','Chậu hoa','flower pot'],['easel','Giá vẽ','easel'],['sun','Hoa hướng dương','sunflower']]},
  curtain:{ic:'🎀', vi:'Rèm cửa', en:'curtains', opts:[['pink','Rèm hồng','pink curtains'],['blue','Rèm xanh','blue curtains'],['cinema','Rèm rạp phim','cinema curtains']]}
};
/* mẫu mở khoá: mỗi mục đọc dữ liệu sẵn có của bé (không đếm điểm mới). vi/en = bé làm gì thì có */
const ROOM_UNLOCK = {
  'wall.stickers':{ok:()=>typeof Stk==='object' && Stk.owned().length>=10, ic:'✨', vi:'Có 10 sticker là có giấy dán tường sticker', en:'Collect 10 stickers'},
  'rug.rainbow':{ok:()=>{ const t=typeof EN_TOPICS!=='undefined' && EN_TOPICS.find(x=>x.id==='colors'); if(!t || typeof EnSeen!=='object') return false; const W=t.words.map(w=>w[1]); return W.filter(w=>EnSeen.n(w)>=3).length>=Math.ceil(W.length/2); },
    ic:'🎨', vi:'Học chủ đề Màu sắc tiếng Anh là có thảm cầu vồng', en:'Learn the Colors topic'},
  'lamp.moon':{ok:()=>{ const b=store.get('enBed', null); return !!(b && (b.days||[]).length) || HomeRoom.storyN()>=3; }, ic:'🌙', vi:'Nghe truyện trước giờ ngủ là có đèn mặt trăng', en:'Listen to bedtime stories'},
  'plant.flower':{ok:()=>{ const g=typeof Mini==='object' && Mini.get('prog_garden', null); return !!(g && g.step>=2); }, ic:'🌱', vi:'Gieo hạt trong Vườn của bé là có chậu hoa', en:'Plant a seed in the garden'},
  'lamp.jar':{ok:()=>typeof Together==='object' && Together.jars()>=1, ic:'🏺', vi:'Cùng đổ đầy 1 hũ là có đèn hũ hạt', en:'Fill a jar together'},
  'plant.sun':{ok:()=>typeof Together==='object' && Together.jars()>=2, ic:'🏺', vi:'Cùng đổ đầy 2 hũ là có hoa hướng dương', en:'Fill 2 jars together'},
  'plant.easel':{ok:()=>HomeRoom.arts()>=3, ic:'🖌️', vi:'Tô 3 bức tranh là có giá vẽ', en:'Colour 3 pictures'},
  'toy.car':{ok:()=>HomeRoom.arts()>=1, ic:'🖍️', vi:'Tô 1 bức tranh là có xe đồ chơi', en:'Colour a picture'},
  'toy.teddy':{ok:()=>HomeRoom.storyN()>=1, ic:'📖', vi:'Nghe 1 truyện là có gấu bông nhỏ', en:'Listen to a story'},
  /* bản 367 (NB4d): đồ mở từ việc học. CHỜ DUYỆT */
  'toy.abacus':{ok:()=>typeof NumBoard==='object' && Object.keys(NumBoard.get().days).length>=3, ic:'🎲', vi:'Chơi cờ số 3 hôm là có bàn tính', en:'Play the number race on 3 days'},
  'toy.books':{ok:()=>typeof ReadSelf==='object' && ReadSelf.mine().length>=3, ic:'🧺', vi:'Cất 3 truyện vào Tủ sách của bé là có chồng sách nhỏ', en:'Put 3 stories on your bookshelf'},
  'wall.letters':{ok:()=>{ const S=new Set(); Object.keys((typeof stats==='object' && stats && stats.known)||{}).forEach(k=>{ const m=/^(trace|letters):(.)$/.exec(k); if(m && !/\d/.test(m[2])) S.add(m[2].toLowerCase()); }); return S.size>=10; }, ic:'🔤', vi:'Tập viết hoặc nhận ra 10 chữ cái là có giấy dán tường chữ cái', en:'Trace or find 10 letters'},
  'curtain.cinema':{ok:()=>Object.keys(store.get('enScn', {})||{}).length>=3, ic:'🍿', vi:'Xem 3 phim tiếng Anh là có rèm rạp phim', en:'Watch 3 English films'}
};
const HomeRoom = {
  urls:[], cvs:[], artN:0, hourAt:null,
  free(){ if(this.foxFree) this.foxFree(); this.artN=0; this.urls.forEach(u=>{ try{ URL.revokeObjectURL(u); }catch(e){} }); this.urls=[]; this.cvs.forEach(c=>{ c.width=c.height=0; }); this.cvs=[];
    clearTimeout(this.bt); clearInterval(this.ct); clearTimeout(this.qt); if(Mascot.alt && Mascot.alt===this._alt) Mascot.alt=null; document.body.classList.remove('inroom'); },
  /* bản 233 (NB4a): storiesRead là object {id: số lần} – đếm số truyện khác nhau (L1) */
  storyN(){ const d=store.get('storiesRead', {}); return d && typeof d==='object' ? Object.keys(d).length : 0; },
  /* số tranh đã tô: lấy số mới nhất, chưa nạp thì lấy số đã lưu ở corner.artN (không phụ thuộc thứ tự chạy, L2) */
  arts(){ return this.artN || +Corner.data().artN || 0; },
  hour(){ return this.hourAt!=null ? this.hourAt : new Date().getHours(); },
  /* cửa sổ theo giờ thật: 5–11 sáng, 11–17 chiều, 17–19 hoàng hôn, còn lại đêm. Chế độ tối luôn là đêm (khớp phòng tối) */
  phase(dark){ const h=this.hour(); return dark || h<5 || h>=19 ? 'night' : h<11 ? 'morning' : h<17 ? 'day' : 'sunset'; },
  /* ---------- bản 365 (NB4b): phòng ban đêm (19h–5h theo giờ máy, hoặc đang ở chế độ tối) – chỉ đổi cách phòng trông, không khoá gì ---------- */
  nt:false,
  night(dark){ return this.phase(dark==null ? document.documentElement.dataset.mode==='dark' : dark)==='night'; },
  dusk(room){ const on=this.nt=this.night(); room.classList.toggle('hr-night', on); room.classList.toggle('hr-lampon', on); this.swim(); if(this.markDot) this.markDot(); if(this.drawBear) this.drawBear(false); },
  /* gấu nhắc giờ ngủ: mỗi tối một câu (đêm tính tới 6 giờ sáng), chỉ theo giờ thật, không nói khi máy chỉ đang ở chế độ tối. CHỜ DUYỆT */
  nightSay(){ if(!this.night(false) || (typeof Grown==='object' && Grown.on())) return; const k=todayKey(new Date(Date.now()-6*36e5)); if(store.get('roomNight', '')===k) return; store.set('roomNight', k);
    const bt=availGames().includes('bedtime'); later(()=>{ if(!document.querySelector('.hroom')) return; say(bt ? ['Tối rồi, mình nghe truyện rồi đi ngủ nhé.', {lang:'en', text:'It is night time. Let us hear a story, then sleep.'}] : ['Tối rồi, mình chơi nhẹ nhàng rồi đi ngủ nhé.', {lang:'en', text:'It is night time. Let us play quietly, then sleep.'}]); }, 700); },
  deco(){ const d=Corner.data().deco, o={}; for(const k in ROOM_DECO){ const v=d && d[k], ok=ROOM_DECO[k].opts.some(x=>x[0]===v) && this.open(k+'.'+v); o[k]=ok ? v : ROOM_DECO[k].opts[0][0]; } return o; },
  open(key){ const u=ROOM_UNLOCK[key]; if(!u) return true; try{ return !!u.ok(); }catch(e){ return false; } },
  unlocked(){ return Object.keys(ROOM_UNLOCK).filter(k=>this.open(k)); },
  fresh(){ const seen=Corner.data().decoSeen||[]; return this.unlocked().filter(k=>!seen.includes(k)); },
  /* bố cục theo khung toạ độ cảnh (bản 233 NB4a): 'wide' ngang 1600×1000; 'mid' màn đứng rộng (iPad dọc) 1600×1500; 'narrow2' điện thoại dọc 1000×1800.
     lay(true) = narrow2, lay(false) = wide (giữ cách gọi cũ) */
  lay(form){
    if(form===true) form='narrow2'; else if(!form) form='wide';
    if(form==='mid'){ const L=this.lay('wide'), dy=360, D=r=>r && Object.assign({}, r, {y:r.y+dy});   // tường cao hơn: đồ sàn, kệ dời xuống dy; khung tranh to hơn; đồng hồ xuống dải trên kệ
      const F=[]; for(let r=0;r<2;r++) for(let c=0;c<3;c++) F.push({x:90+c*262, y:110+r*250, w:226, h:190});
      return Object.assign(L, {form, H:1500, floor:L.floor+dy, frames:F, win:{x:1180, y:60, w:300, h:380}, curL:{x:1090, y:40, w:110, h:450}, curR:{x:1460, y:40, w:110, h:450},
        clock:{x:900, y:580, w:170, h:170}, photo:{x:1120, y:600, w:140, h:140}, plank:D(L.plank), slots:L.slots.map(D), bed:D(L.bed), pillow:D(L.pillow), bear:D(L.bear), quilt:D(L.quilt), stand:D(L.stand), lamp:D(L.lamp),
        tank:D(L.tank), table:D(L.table), plant:D(L.plant), xmas:D(L.xmas), books:D(L.books), rug:D(L.rug)}); }
    if(form!=='narrow2'){
      const F=[]; for(let r=0;r<2;r++) for(let c=0;c<3;c++) F.push({x:100+c*236, y:70+r*200, w:200, h:160});
      return {form:'wide', W:1600, H:1000, floor:690, frames:F, photo:{x:880, y:290, w:130, h:130}, win:{x:1180, y:50, w:300, h:300}, plank:{x:850, y:600, w:690}, slots:[0,1,2,3].map(i=>({x:870+i*166, y:440, w:150, h:156})),
        clock:{x:850, y:90, w:170, h:170}, curL:{x:1090, y:30, w:110, h:370}, curR:{x:1460, y:30, w:110, h:370},
        bed:{x:50, y:720, w:520, h:230}, pillow:{x:70, y:712, w:180, h:84}, bear:{x:330, y:870, h:290}, quilt:{x:150, y:800, w:410, h:96}, stand:{x:586, y:790, w:96, h:170}, lamp:{x:578, y:616, w:112, h:176},
        tank:{x:720, y:640, w:250, h:160}, table:{x:750, y:800, w:190, h:150}, plant:{x:990, y:760, w:130, h:200}, xmas:{x:1110, y:740, w:80, h:220},
        books:{x:1200, y:640, w:340, h:320}, rug:{x:880, y:958, rx:250, ry:34}};
    }
    /* narrow2: khung tranh 3 cột × 2 hàng, H 2100 → 1800 (mọi y phía dưới dời lên 300) – điện thoại dọc vừa một màn */
    const F=[]; for(let r=0;r<2;r++) for(let c=0;c<3;c++) F.push({x:50+c*310, y:50+r*250, w:280, h:220});
    return {form:'narrow2', W:1000, H:1800, floor:1200, frames:F, win:{x:560, y:640, w:340, h:150}, plank:{x:60, y:1000, w:880}, slots:[0,1,2,3].map(i=>({x:80+i*215, y:810, w:195, h:186})),
      clock:{x:150, y:630, w:170, h:170}, photo:{x:360, y:645, w:140, h:140}, curL:null, curR:null,
      bed:{x:40, y:1260, w:480, h:240}, pillow:{x:60, y:1252, w:180, h:84}, bear:{x:330, y:1420, h:290}, quilt:{x:140, y:1350, w:370, h:100}, stand:{x:530, y:1330, w:90, h:170}, lamp:{x:520, y:1156, w:110, h:176},
      tank:{x:650, y:1200, w:300, h:170}, table:{x:690, y:1370, w:230, h:150}, plant:{x:70, y:1550, w:140, h:200}, xmas:{x:240, y:1540, w:90, h:220},
      books:{x:560, y:1550, w:380, h:210}, rug:{x:500, y:1775, rx:330, ry:22}};
  },
  season(){ return typeof Season==='object' && Season.on() ? (Season.cur || Season.of()) : ''; },
  /* GD2: diện mạo bé chọn trong hộp 🎁 – không cần mở khoá; dịp đặc biệt (sinh nhật, Tết…) vẫn hiện trên mọi diện mạo */
  LOOK:[['auto','🍂','Theo mùa','By season',['#ffe7cf','#e6f2ff','#ecf8dc']],['flower','🌸','Vườn hoa','Flower garden',['#ecf8dc','#ffe3ee','#f6a6c8']],['sea','🌊','Biển xanh','Blue sea',['#dbf2ff','#d6f5ef','#7fc8f8']],['forest','🌲','Rừng','Forest',['#e2f3e4','#eef6dc','#6fbf8e']],['candy','🍬','Kẹo ngọt','Candy',['#fde8f3','#efe6ff','#ffb3d1']]],
  star(x, cx, cy, r, c, n=5){ x.fillStyle=c; x.beginPath(); for(let i=0;i<n*2;i++){ const a=-Math.PI/2+i*Math.PI/n, rr=i%2 ? r*.45 : r; x.lineTo(cx+Math.cos(a)*rr, cy+Math.sin(a)*rr); } x.closePath(); x.fill(); },
  /* ---------- vẽ lớp tĩnh ---------- */
  paint(cv, L, dark){
    const dpr=Math.min(2, window.devicePixelRatio||1), cw=cv.clientWidth||cv.parentElement.clientWidth||800, s=cw/L.W, D=this.deco();
    cv.width=Math.round(cw*dpr); cv.height=Math.round(L.H*s*dpr); const x=cv.getContext('2d'); x.setTransform(s*dpr,0,0,s*dpr,0,0);
    const C=dark ? {wall:'#2c2946', dot:'#363258', floor:'#4a3a34', plank:'#5a463d', line:'#3e302b', wood:'#7a5a48', bed:'#4d6a96', fold:'#5a78a6', bk:['#7a5c8f','#4f7a8f','#8f6a4f','#5f8f6a','#8f4f5f'], tank:'#2f5878', sand:'#7a6a4a'}
                : {wall:'#fff4e6', dot:'#fbe6d2', floor:'#e9c9a0', plank:'#d9b183', line:'#cfa678', wood:'#b98657', bed:'#a9c8f2', fold:'#c4dafa', bk:['#f6a6a6','#a6c8f6','#f6d77a','#a6e0b8','#c9b3ff'], tank:'#bfe6fb', sand:'#f1dca6'};
    const E=(cx,cy,rx,ry,c)=>{ x.fillStyle=c; x.beginPath(); x.ellipse(cx,cy,Math.max(.1,rx),Math.max(.1,ry),0,0,7); x.fill(); };
    // tường + giấy dán
    x.fillStyle=C.wall; x.fillRect(0,0,L.W,L.floor);
    if(D.wall==='stripes'){ x.fillStyle=dark ? '#33305a' : '#fde8e0'; for(let xx=0;xx<L.W;xx+=80) x.fillRect(xx,0,36,L.floor); }
    else if(D.wall==='clouds'){ x.fillStyle=dark ? '#2f2c52' : '#eaf3ff'; x.fillRect(0,0,L.W,L.floor);
      for(let yy=70;yy<L.floor;yy+=150) for(let xx=((yy-70)/150%2)*110+40;xx<L.W;xx+=220) [[0,0,26],[24,-10,30],[52,0,24]].forEach(([a,b,r])=>E(xx+a,yy+b,r,r,dark ? '#3a3762' : '#ffffff')); }
    else if(D.wall==='stickers'){ x.font='34px sans-serif'; x.textAlign='center'; x.globalAlpha=dark ? .35 : .3; const st=(typeof Stk==='object' ? Stk.owned() : []).slice(-6), S=st.length ? st : ['⭐','🌸','🐱'];
      let i=0; for(let yy=60;yy<L.floor;yy+=120) for(let xx=((yy-60)/120%2)*70+40;xx<L.W;xx+=140) x.fillText(S[i++%S.length], xx, yy); x.globalAlpha=1; }
    else if(D.wall==='letters'){ x.font='800 34px sans-serif'; x.textAlign='center'; x.globalAlpha=dark ? .4 : .55; const A='ABCDEGHIKLMNOPQRSTUVXY', K=['#e9a08a','#8fb8dc','#9cc79a','#d9b562','#b7a0d8']; let i=0; for(let yy=60;yy<L.floor;yy+=110) for(let xx=((yy-60)/110%2)*65+40;xx<L.W;xx+=130){ x.fillStyle=K[i%K.length]; x.fillText(A[i++%A.length], xx, yy); } x.globalAlpha=1; }
    else { x.fillStyle=C.dot; for(let yy=30;yy<L.floor;yy+=60) for(let xx=((yy-30)/60%2)*30+20;xx<L.W;xx+=60){ x.beginPath(); x.arc(xx,yy,5,0,7); x.fill(); } }
    // sàn
    x.fillStyle=C.floor; x.fillRect(0,L.floor,L.W,L.H-L.floor);
    x.strokeStyle=C.line; x.lineWidth=3; for(let yy=L.floor+40;yy<L.H;yy+=48){ x.beginPath(); x.moveTo(0,yy); x.lineTo(L.W,yy); x.stroke(); }
    x.fillStyle=C.wood; x.fillRect(0,L.floor-14,L.W,16);
    // thảm
    const R=L.rug;
    if(D.rug==='rainbow') ['#f6a6a6','#f7c98a','#f6e58a','#a6e0b8','#a6c8f6','#c9b3ff'].forEach((c,i)=>E(R.x,R.y,R.rx-i*R.rx/7,R.ry-i*R.ry/7,c));
    else if(D.rug==='round'){ E(R.x,R.y,R.rx*.8,R.ry*1.15,dark ? '#3c5a78' : '#bfe0f6'); E(R.x,R.y,R.rx*.6,R.ry*.8,dark ? '#46688a' : '#d8eefc'); }
    else E(R.x,R.y,R.rx,R.ry,dark ? '#4b3f6a' : '#e7d3f5');
    // cửa sổ: trời theo giờ
    if(L.win){ const w=L.win, ph=this.phase(dark); x.fillStyle=C.wood; x.fillRect(w.x-12,w.y-12,w.w+24,w.h+24);
      const g=x.createLinearGradient(0,w.y,0,w.y+w.h), SKY={morning:['#cfe9ff','#fff4d6'], day:['#9fd3ff','#d8efff'], sunset:['#f7a07a','#fbd38a'], night:['#1e2550','#3a3f7a']}[ph];
      g.addColorStop(0,SKY[0]); g.addColorStop(1,SKY[1]); x.fillStyle=g; x.fillRect(w.x,w.y,w.w,w.h);
      const sr=Math.min(28,w.h*.18);
      if(ph==='night'){ E(w.x+w.w*.72,w.y+w.h*.3,sr,sr,'#fff6c8'); x.fillStyle='#fff'; [[.2,.2],[.4,.6],[.85,.75],[.3,.82],[.55,.15]].forEach(([a,b])=>{ x.beginPath(); x.arc(w.x+w.w*a,w.y+w.h*b,3,0,7); x.fill(); }); }
      else { const sy={morning:.7, day:.28, sunset:.82}[ph]; E(w.x+w.w*.25,w.y+w.h*sy,sr,sr,ph==='sunset' ? '#ff8a5a' : '#ffd66b');
        [[.6,.35,30],[.72,.31,24],[.84,.39,20]].forEach(([a,b,r])=>E(w.x+w.w*a,w.y+w.h*b,r,r*.8,'rgba(255,255,255,.9)')); }
      x.strokeStyle=C.wood; x.lineWidth=10; x.beginPath(); x.moveTo(w.x+w.w/2,w.y); x.lineTo(w.x+w.w/2,w.y+w.h); x.moveTo(w.x,w.y+w.h/2); x.lineTo(w.x+w.w,w.y+w.h/2); x.stroke();
      if(L.curL){ x.fillStyle=C.wood; x.fillRect(L.curL.x-10,w.y-30,L.curR.x+L.curR.w-L.curL.x+20,14); }
      { const sea=this.season(); if((sea==='winter' || sea==='xmas') && !dark){ x.fillStyle='#ffffff'; [[.12,.18],[.3,.55],[.48,.3],[.62,.7],[.8,.22],[.9,.58],[.2,.85],[.7,.9]].forEach(([a,b])=>{ x.beginPath(); x.arc(w.x+w.w*a,w.y+w.h*b,4,0,7); x.fill(); }); } }   // bản 233: tuyết tĩnh trong cửa sổ thay bông tuyết bay (≤ 2 vật động)
      if(this.season()==='mid'){ const cx=w.x+w.w*.5, cy=w.y+w.h*.42; x.strokeStyle='#b9a58f'; x.lineWidth=2; x.beginPath(); x.moveTo(cx,w.y); x.lineTo(cx,cy-30); x.stroke(); this.star(x,cx,cy,30,'#ff6a5a'); } }
    // kệ
    const P=L.plank; x.fillStyle=C.plank; x.fillRect(P.x,P.y,P.w,22); x.fillStyle=C.wood; x.fillRect(P.x+30,P.y+22,16,40); x.fillRect(P.x+P.w-46,P.y+22,16,40);
    // giường
    const B=L.bed; x.fillStyle=C.wood; x.fillRect(B.x,B.y-60,24,B.h+60); x.fillRect(B.x+B.w-24,B.y+30,24,B.h-30);
    x.fillStyle=C.bed; x.beginPath(); x.roundRect ? x.roundRect(B.x+10,B.y+30,B.w-20,B.h-70,26) : x.rect(B.x+10,B.y+30,B.w-20,B.h-70); x.fill();
    x.fillStyle=C.fold; x.fillRect(B.x+10,B.y+96,B.w-20,26);
    x.fillStyle=C.wood; x.fillRect(B.x+10,B.y+B.h-46,B.w-20,22);
    // tủ đầu giường
    const N=L.stand; x.fillStyle=C.wood; x.fillRect(N.x,N.y,N.w,N.h); x.fillStyle=C.plank; x.fillRect(N.x+10,N.y+30,N.w-20,50); x.fillRect(N.x+10,N.y+92,N.w-20,50); E(N.x+N.w/2,N.y+55,5,5,'#ffd36e'); E(N.x+N.w/2,N.y+117,5,5,'#ffd36e');
    // bàn nhỏ + bể cá
    const T=L.table, K=L.tank; x.fillStyle=C.wood; x.fillRect(T.x,T.y,T.w,18); x.fillRect(T.x+16,T.y+18,14,T.h-18); x.fillRect(T.x+T.w-30,T.y+18,14,T.h-18);
    x.fillStyle=C.tank; x.globalAlpha=.85; x.fillRect(K.x,K.y,K.w,K.h); x.globalAlpha=1; x.fillStyle=C.sand; x.fillRect(K.x,K.y+K.h-26,K.w,26);
    x.strokeStyle='#ffffffaa'; x.lineWidth=5; x.strokeRect(K.x,K.y,K.w,K.h);
    [[.2,60],[.28,44],[.82,52]].forEach(([a,h])=>E(K.x+K.w*a,K.y+K.h-26-h/2,8,h/2,'#7cc58a'));
    [[.45,.45,'#ffb25e',1],[.66,.62,'#ff8a80',-1]].forEach(([a,b,c,d])=>{ const fx=K.x+K.w*a, fy=K.y+K.h*b; E(fx,fy,22,14,c); x.beginPath(); x.moveTo(fx-d*18,fy); x.lineTo(fx-d*36,fy-12); x.lineTo(fx-d*36,fy+12); x.closePath(); x.fill(); E(fx+d*10,fy-3,3,3,'#333'); });
    // giá sách
    const S=L.books; if(S.w){ x.fillStyle=C.wood; x.fillRect(S.x,S.y,S.w,S.h); const rows=S.h>250 ? 3 : 2, rh=(S.h-20)/rows;
      for(let r=0;r<rows;r++){ const yy=S.y+16+r*rh; x.fillStyle=C.plank; x.fillRect(S.x+14,yy,S.w-28,rh-16);
        let bx=S.x+24; for(let i=0;bx<S.x+S.w-40;i++){ const bw=22+(i*7%14), bh=rh-30-(i*13%20); x.fillStyle=C.bk[(i+r)%C.bk.length]; x.fillRect(bx,yy+rh-16-bh,bw,bh); bx+=bw+6; } } }
    // đồ theo dịp: mùa đông cây thông nhỏ, Tết bình mai (cạnh giá sách)
    const sea=this.season(), X=L.xmas;
    if(sea==='winter' || sea==='xmas'){ const cx=X.x+X.w/2; x.fillStyle='#a0714f'; x.fillRect(cx-8,X.y+X.h-40,16,30); x.fillStyle='#d9b183'; x.fillRect(cx-22,X.y+X.h-14,44,14);
      [[.06,.3],[.26,.38],[.46,.46]].forEach(([o,wd])=>{ x.fillStyle='#4f9a6a'; x.beginPath(); x.moveTo(cx,X.y+o*X.h); x.lineTo(cx-X.w*wd*1.1,X.y+(o+.3)*X.h); x.lineTo(cx+X.w*wd*1.1,X.y+(o+.3)*X.h); x.closePath(); x.fill(); });
      [[-14,.34,'#ff9e9e'],[12,.5,'#9fd3ff'],[-8,.64,'#ffd66b'],[16,.7,'#c9b3ff']].forEach(([dx,dy,c])=>E(cx+dx,X.y+X.h*dy,5,5,c)); this.star(x,cx,X.y+X.h*.05,sea==='xmas' ? 18 : 12,'#ffd66b');
      if(sea==='xmas'){ const B=L.bed, sx=B.x+B.w-60, sy=B.y+20; x.fillStyle='#ef6f6c'; x.beginPath(); x.moveTo(sx,sy); x.lineTo(sx+30,sy); x.lineTo(sx+30,sy+44); x.lineTo(sx+48,sy+60); x.lineTo(sx+30,sy+74); x.lineTo(sx,sy+46); x.closePath(); x.fill(); x.fillStyle='#fff'; x.fillRect(sx-4,sy-8,38,12); } }   // GD2b: tất đỏ treo đầu giường, sao to hơn
    else if(sea==='kids' || sea==='bday'){ const cx=X.x+X.w/2, by=X.y+X.h;   // GD2b: chùm bóng bay ở góc
      [[-24,.18,'#ff9e9e'],[16,.1,'#9fd3ff'],[-2,.3,'#ffd66b'],[26,.34,'#c9b3ff']].forEach(([dx,dy,c])=>{ x.strokeStyle='#b9a58f'; x.lineWidth=2; x.beginPath(); x.moveTo(cx+dx,X.y+X.h*dy+26); x.lineTo(cx,by-6); x.stroke(); E(cx+dx,X.y+X.h*dy,22,26,c); E(cx+dx-7,X.y+X.h*dy-8,5,8,'rgba(255,255,255,.55)'); }); }
    else if(sea==='school'){ const B=L.bed, bx=B.x+B.w-150, by=B.y+B.h-60;   // GD2b: cặp sách cạnh giường
      x.fillStyle='#6fa8dc'; x.beginPath(); x.roundRect ? x.roundRect(bx,by,70,86,14) : x.rect(bx,by,70,86); x.fill(); x.fillStyle='#9fc8ee'; x.fillRect(bx+10,by+40,50,30); x.fillStyle='#ffd66b'; x.fillRect(bx+30,by+36,10,10);
      x.strokeStyle='#3f78ac'; x.lineWidth=5; x.beginPath(); x.arc(bx+35,by,16,Math.PI,0); x.stroke(); }
    else if(sea==='tet'){ const cx=X.x+X.w/2, vy=X.y+X.h-70; E(cx,vy+36,26,34,'#d9534f'); x.fillStyle='#ffd36e'; x.fillRect(cx-14,vy+26,28,6);
      x.strokeStyle='#7a4a2a'; x.lineWidth=4; [[-40,-140],[0,-170],[36,-130]].forEach(([dx,dy])=>{ x.beginPath(); x.moveTo(cx,vy+6); x.quadraticCurveTo(cx+dx*.3,vy+dy*.5,cx+dx,vy+dy); x.stroke();
        for(let k=1;k<=3;k++) this.star(x,cx+dx*k/3,vy+dy*k/3+6,8,'#ffd23f'); }); }
  },
  /* ---------- hình SVG của món có phản ứng ---------- */
  svg(kind, v, dark){
    const S=b=>`<svg viewBox="0 0 100 100" aria-hidden="true">${b}</svg>`;
    if(kind==='lamp'){
      if(v==='mushroom') return S(`<rect x="44" y="58" width="12" height="34" rx="5" fill="#fff3dc"/><rect x="30" y="90" width="40" height="8" rx="4" fill="#b98657"/><path d="M12 60 Q50 4 88 60Z" fill="#f2777a"/><g fill="#fff"><circle cx="36" cy="40" r="6"/><circle cx="58" cy="30" r="5"/><circle cx="70" cy="48" r="5"/></g>`);
      if(v==='jar') return S(`<rect x="32" y="10" width="36" height="9" rx="4" fill="#b98657"/><path d="M34 19h32q14 6 14 20v44q0 10-10 10H30q-10 0-10-10V39q0-14 14-20Z" fill="${dark ? '#ffe7a0' : '#fff3cf'}" stroke="#d9b36c" stroke-width="3"/>${[[34,80,'#f4a259'],[50,82,'#8cb369'],[66,80,'#5b9bd5'],[42,66,'#e56b8a'],[58,66,'#f4a259'],[50,51,'#8cb369']].map(([cx,cy,c])=>`<circle cx="${cx}" cy="${cy}" r="7" fill="${c}"/>`).join('')}`);
      if(v==='moon') return S(`<rect x="46" y="70" width="8" height="22" fill="#b98657"/><rect x="30" y="90" width="40" height="8" rx="4" fill="#b98657"/><path d="M60 12 A30 30 0 1 0 72 66 A24 24 0 1 1 60 12Z" fill="#fff1a8"/>`);
      return S(`<rect x="46" y="44" width="8" height="46" fill="#b98657"/><rect x="28" y="88" width="44" height="10" rx="5" fill="#b98657"/><path d="M22 46 L78 46 L66 8 L34 8Z" fill="${dark ? '#ffe7a0' : '#ffd8a8'}"/>`);
    }
    if(kind==='plant'){
      const pot=c=>`<path d="M28 66 L72 66 L66 98 L34 98Z" fill="${c}"/><rect x="24" y="60" width="52" height="10" rx="4" fill="${c}"/>`;
      if(v==='cactus') return S(`<g fill="#6fbf7a"><rect x="42" y="14" width="18" height="50" rx="9"/><rect x="24" y="30" width="12" height="24" rx="6"/><rect x="24" y="48" width="26" height="10" rx="5"/><rect x="66" y="24" width="12" height="22" rx="6"/><rect x="54" y="40" width="22" height="10" rx="5"/></g><circle cx="51" cy="12" r="6" fill="#ff9fb2"/>${pot('#e8a07a')}`);
      if(v==='sun') return S(`<path d="M50 62 V34 M50 52 Q36 50 32 42 M50 52 Q64 50 68 42" stroke="#5aa17a" stroke-width="5" fill="none"/><g transform="translate(50 24)">${[0,45,90,135,180,225,270,315].map(a=>`<ellipse cx="0" cy="-15" rx="6" ry="9" fill="#ffcf4a" transform="rotate(${a})"/>`).join('')}<circle r="10" fill="#8a5a33"/></g>${pot('#e8a07a')}`);
      if(v==='flower') return S(`<g stroke="#5aa17a" stroke-width="4"><path d="M50 62 V30 M50 50 L32 28 M50 46 L70 24"/></g>${[[50,24,'#ff9fb2'],[30,24,'#ffd36e'],[72,20,'#c9b3ff']].map(([cx,cy,c])=>`<g transform="translate(${cx} ${cy})">${[0,72,144,216,288].map(a=>`<circle cx="${(8*Math.cos(a*Math.PI/180)).toFixed(1)}" cy="${(8*Math.sin(a*Math.PI/180)).toFixed(1)}" r="6" fill="${c}"/>`).join('')}<circle r="5" fill="#fff6c8"/></g>`).join('')}${pot('#a9c8f2')}`);
      if(v==='easel') return S(`<g stroke="#b98657" stroke-width="5" stroke-linecap="round"><path d="M30 98 L46 10 M70 98 L54 10 M50 70 V98"/></g><rect x="22" y="16" width="56" height="48" rx="4" fill="#fff" stroke="#c9a27a" stroke-width="3"/><circle cx="40" cy="34" r="8" fill="#ffd36e"/><path d="M26 60 L44 42 L56 52 L64 44 L74 60Z" fill="#8fcf7d"/><rect x="18" y="62" width="64" height="6" rx="3" fill="#b98657"/>`);
      return S(`<g fill="#6fbf7a"><path d="M50 62 Q20 40 18 14 Q40 26 50 62Z"/><path d="M50 62 Q80 40 84 16 Q60 26 50 62Z"/><path d="M50 62 Q46 30 52 4 Q62 30 50 62Z" fill="#5aa17a"/></g>${pot('#e8a07a')}`);
    }
    if(kind==='curtain'){
      const c=v==='blue' ? (dark ? '#4f6f96' : '#a9c8f2') : v==='cinema' ? '#c0394a' : (dark ? '#7c4f6a' : '#f7b6c8');
      const stars=v==='cinema' ? '<g fill="#ffd36e"><circle cx="40" cy="40" r="4"/><circle cx="60" cy="110" r="4"/><circle cx="38" cy="180" r="4"/><circle cx="58" cy="250" r="4"/></g>' : '';
      return `<svg viewBox="0 0 100 300" preserveAspectRatio="none" aria-hidden="true"><path d="M10 0 H90 Q70 150 84 300 H18 Q34 150 10 0Z" fill="${c}"/><path d="M40 0 Q34 150 46 300 M64 0 Q58 150 68 300" stroke="rgba(0,0,0,.08)" stroke-width="5" fill="none"/>${stars}</svg>`;
    }
    if(kind==='pillow') return S(`<ellipse cx="50" cy="52" rx="46" ry="30" fill="${dark ? '#d9d2ea' : '#ffffff'}"/><path d="M14 52 Q50 64 86 52" stroke="rgba(0,0,0,.08)" stroke-width="4" fill="none"/>`);
    if(kind==='clock'){ const d=new Date(), h=d.getHours()%12, m=d.getMinutes(), ha=(h+m/60)*30, ma=m*6;
      return S(`<circle cx="50" cy="50" r="46" fill="#fffdf8" stroke="#c9a27a" stroke-width="7"/>${[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>`<circle cx="${(50+36*Math.sin(i*Math.PI/6)).toFixed(1)}" cy="${(50-36*Math.cos(i*Math.PI/6)).toFixed(1)}" r="${i%3 ? 2 : 3.6}" fill="#8a6a52"/>`).join('')}<g stroke-linecap="round"><path d="M50 50 V28" stroke="#4a3a34" stroke-width="6" transform="rotate(${ha.toFixed(1)} 50 50)"/><path d="M50 50 V16" stroke="#e07a8f" stroke-width="4" transform="rotate(${ma} 50 50)"/></g><circle cx="50" cy="50" r="4" fill="#4a3a34"/>`); }
    return '';
  },
  pos(n, r, L){ const p=v=>(v*100).toFixed(3)+'%'; n.style.left=p(r.x/L.W); n.style.top=p(r.y/L.H); n.style.width=p(r.w/L.W); n.style.height=p(r.h/L.H); },
  lbl(vi, en){ const ipa=typeof enIPA==='function' ? enIPA(en) : ''; return vi+' – '+en+(ipa ? ' '+ipa : ''); },
  btn(cls, label, fn){ const b=el('button','hr-it '+cls); b.setAttribute('aria-label', label); if(fn) b.onclick=e=>{ if(b.dataset.dragged){ delete b.dataset.dragged; return; } fn(e); }; return b; },
  /* đọc tên một món: tiếng Việt rồi tiếng Anh (more = câu thêm [vi, en]) */
  name(vi, en, more){ say([vi+(more ? '. '+more[0] : '')+'.', {lang:'en', text:en+(more ? '. '+more[1] : '')}]); },
  optName(k){ const o=ROOM_DECO[k].opts.find(x=>x[0]===this.deco()[k]); return [o[1], o[2]]; },
  /* ---------- dựng phòng ---------- */
  render(head){
    this.free();
    const canPaint=Corner.has('color'), canPr=Corner.has('princess'), canDz=Corner.has('design'), canLg=Corner.has('logic');
    /* bản 233 (NB4a): chọn khổ theo hình dạng màn, không chỉ theo bề rộng – narrow2 (điện thoại dọc), mid (màn đứng rộng: iPad dọc), wide (ngang) */
    const tw=(document.getElementById('tiles')||document.body).clientWidth, stand=innerHeight>innerWidth, form=stand ? (tw<700 ? 'narrow2' : 'mid') : 'wide';
    const portrait=form==='narrow2', L=this.lay(form), dark=document.documentElement.dataset.mode==='dark';
    const room=el('section','hroom'+(portrait ? ' hr-port' : '')); room.setAttribute('aria-label', tr('Nhà của bé','My house'));
    room.style.aspectRatio=L.W+' / '+L.H; room.style.setProperty('--hr-ar', (L.W/L.H).toFixed(4)); room.dataset.form=form; this.L=L;
    document.body.classList.add('inroom');
    const cv=el('canvas','hr-bg'); room.appendChild(cv); this.cvs.push(cv); this.cv=cv;
    /* khung ngang: vừa phần màn còn lại dưới thanh trên (đo chỗ phòng bắt đầu), không cắt đáy */
    const topFit=()=>{ if(room.getClientRects().length) room.style.setProperty('--hr-top', Math.max(0, Math.round(room.getBoundingClientRect().top+(window.scrollY||0)))+'px'); };
    requestAnimationFrame(()=>{ if(!room.isConnected) return; topFit(); this.paint(cv, L, dark); this.swim(); });
    const glow=el('div','hr-glow'); this.pos(glow, {x:L.lamp.x-140, y:L.lamp.y-90, w:L.lamp.w+280, h:L.lamp.h+200}, L); room.appendChild(glow);
    this.nt=this.night(dark); if(this.nt) room.classList.add('hr-night','hr-lampon');
    const it={};
    const put=(k, r, cls, vi, en, fn)=>{ if(!r) return null; const b=this.btn('hr-obj '+cls, this.lbl(vi, en), fn); this.pos(b, r, L); room.appendChild(b); it[k]=b; return b; };
    let bear=null;
    /* --- món cố định: mỗi món một phản ứng ngắn + đọc tên Việt rồi Anh --- */
    put('rug', {x:L.rug.x-L.rug.rx*.7, y:L.rug.y-L.rug.ry-30, w:L.rug.rx*1.4, h:Math.max(80, L.rug.ry*2+30)}, 'hr-rug', 'Tấm thảm', 'rug', ()=>{ sfx.tap(); if(!this.nt) try{ burstAt(it.rug, 8); }catch(_){} this.name(...this.optName('rug')); });
    /* NB3: chạm lần đầu đọc tên; chạm lần nữa trong 5 giây thì mở trò (giường → Giờ đi ngủ, bể → Bể cá của bé) nếu trò đang bật */
    const twice=(b, game, vi, en)=>{ const ok=typeof availGames==='function' && availGames().includes(game);
      if(ok && b.dataset.armed && Date.now()-+b.dataset.armed<5000){ delete b.dataset.armed; sfx.boing(); openGame(game); return true; }
      if(ok) b.dataset.armed=String(Date.now()); this.name(vi, en, ok ? ['Chạm lần nữa để chơi', 'Tap again to play'] : null); return false; };
    put('bed', {x:L.bed.x+40, y:L.bed.y+90, w:L.bed.w-140, h:L.bed.h-120}, 'hr-bed', 'Cái giường', 'bed', ()=>{ sfx.tap(); if(bear) animateOnce(bear, 'hr-hop'); if(this.nt && availGames().includes('bedtime')){ sfx.boing(); openGame('bedtime'); return; } twice(it.bed, 'bedtime', 'Cái giường', 'bed'); });
    put('tank', L.tank, 'hr-tank', 'Bể cá', 'fish tank', ()=>{ sfx.tap(); animateOnce(it.tank, 'hr-pulse'); if(this.did('feed')) return; twice(it.tank, 'aquarium', 'Bể cá', 'fish tank'); });
    this.fish(room, L, it); this.shelfItems(room, L, it);
    if(L.books.w) put('books', {x:L.books.x, y:L.books.y+30, w:L.books.w, h:L.books.h-40}, 'hr-books', 'Giá sách', 'bookshelf', ()=>{ sfx.tap(); animateOnce(it.books, 'hr-pulse'); this.nook(room); });
    const PH={morning:['Buổi sáng','It is morning'], day:['Buổi chiều','It is afternoon'], sunset:['Hoàng hôn','It is sunset'], night:['Ban đêm','It is night']};
    put('win', L.win && {x:L.win.x+10, y:L.win.y+10, w:L.win.w-20, h:L.win.h-20}, 'hr-win', 'Cửa sổ', 'window', ()=>{ sfx.tap(); animateOnce(it.win, 'hr-pulse'); this.name('Cửa sổ', 'window', PH[this.phase(document.documentElement.dataset.mode==='dark')]); });
    put('lamp', L.lamp, 'hr-lamp', 'Đèn', 'lamp', ()=>{ const on=room.classList.toggle('hr-lampon'); sfx.tap(); animateOnce(it.lamp, 'hr-wig'); this.name(...this.optName('lamp'), on ? ['Bật đèn', 'Light on'] : ['Tắt đèn', 'Light off']); });
    put('plant', L.plant, 'hr-plant', 'Chậu cây', 'plant', ()=>{ sfx.tap(); animateOnce(it.plant, 'hr-wig'); this.name(...this.optName('plant')); });
    ['curL','curR'].forEach(k=>put(k, L[k], 'hr-cur', 'Rèm cửa', 'curtains', ()=>{ sfx.tap(); animateOnce(it[k], 'hr-sway'); this.name('Rèm cửa', 'curtains'); }));
    put('pillow', L.pillow, 'hr-pillow', 'Cái gối', 'pillow', ()=>{ sfx.tap(); animateOnce(it.pillow, 'hr-squish'); this.name('Cái gối', 'pillow'); });
    put('clock', L.clock, 'hr-clock', 'Đồng hồ', 'clock', ()=>{ sfx.tap(); animateOnce(it.clock, 'hr-wig'); const d=new Date(), h=d.getHours(), m=d.getMinutes();
      this.name('Đồng hồ', 'clock', [`Bây giờ là ${h} giờ${m ? ' '+m+' phút' : ''}`, `It is ${h%12||12}${m ? ':'+String(m).padStart(2,'0') : " o'clock"}`]); });
    const fillSvg=()=>{ const d=this.deco(), dk=document.documentElement.dataset.mode==='dark';
      it.lamp.innerHTML=this.svg('lamp', d.lamp, dk); it.plant.innerHTML=this.svg('plant', d.plant, dk); it.pillow.innerHTML=this.svg('pillow', 0, dk); it.clock.innerHTML=this.svg('clock');
      it.lamp.setAttribute('aria-label', this.lbl(...this.optName('lamp'))); it.plant.setAttribute('aria-label', this.lbl(...this.optName('plant'))); it.rug.setAttribute('aria-label', this.lbl(...this.optName('rug')));
      ['curL','curR'].forEach(k=>{ if(it[k]) it[k].innerHTML=this.svg('curtain', d.curtain, dk); }); };
    fillSvg(); this.fillSvg=fillSvg;
    this.ct=setInterval(()=>{ if(!room.isConnected){ clearInterval(this.ct); return; } it.clock.innerHTML=this.svg('clock'); if(this.night()!==this.nt){ this.paint(cv, L, document.documentElement.dataset.mode==='dark'); this.dusk(room); } }, 60000);   // kim đồng hồ: mỗi phút một lần, không vòng lặp khung hình
    // ---- gấu rối giấy ngồi trên giường, nháy mắt; trong phòng gấu này là bạn đồng hành ----
    let cur=null;
    bear=this.btn('hr-bear', this.lbl('Bạn gấu','bear'), ()=>{ sfx.tap(); animateOnce(bear,'hr-hop'); say(cur ? Corner.askText(cur) : tr('Đây là nhà của bé. Bé làm gì đẹp, tớ bày hết ở đây!','This is your house. Everything you make goes here!')); });
    const bw=L.bear.h*0.9; this.pos(bear, {x:L.bear.x-bw/2, y:L.bear.y-L.bear.h, w:bw, h:L.bear.h}, L);
    const bc=el('canvas'); bear.appendChild(bc); this.cvs.push(bc);
    const drawBear=blink=>{ if(this.nt) blink=true;   /* đêm: gấu lim dim, không nháy */
      if(!bc.isConnected || typeof EnFig!=='object') return; const W=bc.clientWidth||100, H=bc.clientHeight||120, d=Math.min(2, devicePixelRatio||1); bc.width=W*d; bc.height=H*d;
      const x=bc.getContext('2d'); x.setTransform(d,0,0,d,0,0); try{ EnFig.draw(x, 'bear', {x:W/2, y:H*.98, h:H*.84, facing:this.bearFace||1, pose:this.bearPose||'sit', t:0.4, st:{bn: blink ? 0.35 : 99}}); }catch(e){} };
    const blinkLoop=()=>{ if(!this.nt) drawBear(true); if(!this.nt) setTimeout(()=>drawBear(false), 150); this.bt=setTimeout(blinkLoop, 3000+Math.random()*3000); };
    this.drawBear=drawBear; requestAnimationFrame(()=>{ drawBear(false); this.bt=setTimeout(blinkLoop, 3500); });
    room.appendChild(bear);
    /* chăn đắp ngang chân gấu: gấu ngồi trong giường, tựa gối (lớp trên gấu, không bắt chạm) */
    { const q=el('div','hr-quilt'), C=dark ? ['#4d6a96','#5a78a6'] : ['#a9c8f2','#c4dafa'];
      q.innerHTML=`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 26 Q200 -4 400 26 V100 H0Z" fill="${C[0]}"/><path d="M0 26 Q200 -4 400 26 V44 Q200 18 0 44Z" fill="${C[1]}"/></svg>`;
      this.pos(q, L.quilt, L); room.appendChild(q); this.quilt=q; }
    /* GD2b: sinh nhật bé – bánh kem có nến trên giường; chạm thì nến tắt kèm tiếng "phù" nhẹ (không quà, không thưởng) */
    if(this.season()==='bday'){ const Q=L.quilt, cake=this.btn('hr-cake', tr('Bánh sinh nhật – chạm để thổi nến','Birthday cake – tap to blow the candles'), ()=>{
        if(cake.classList.contains('out')){ cake.classList.remove('out'); sfx.tap(); return; } cake.classList.add('out'); sfx.whoosh(); this.name('Phù, thổi nến', 'blow out the candles'); });
      cake.innerHTML=`<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="12" y="50" width="76" height="40" rx="9" fill="#ffc6d9" stroke="#e58fb0" stroke-width="3"/><path d="M12 64 q9 8 19 0 t19 0 t19 0 t19 0" stroke="#fff" stroke-width="4" fill="none"/><rect x="34" y="30" width="7" height="20" rx="2" fill="#9fd3ff"/><rect x="59" y="30" width="7" height="20" rx="2" fill="#ffd66b"/><g class="hr-fl"><path d="M37.5 14 q6 8 0 15 q-6 -7 0 -15 M62.5 14 q6 8 0 15 q-6 -7 0 -15" fill="#ffab40"/></g></svg>`;
      this.pos(cake, {x:Q.x+Q.w-190, y:Q.y-130, w:170, h:160}, L); room.appendChild(cake); it.cake=cake; }
    const bub=el('div','hr-bub'); bub.setAttribute('aria-live','polite'); room.appendChild(bub);
    bub.style.left=Math.min(60, Math.max(2, L.bear.x/L.W*100-10))+'%'; bub.style.bottom=(100-(L.bear.y-L.bear.h)/L.H*100+1)+'%';
    this._alt=text=>{ if(!room.isConnected){ Mascot.alt=null; return false; } clearTimeout(this.qt); if(text==null){ bub.classList.remove('on'); return true; }
      bub.textContent=text; bub.classList.add('on'); this.qt=setTimeout(()=>bub.classList.remove('on'), 2400+text.length*90); return true; };
    this.bub=bub; it.bear=bear; it.glow=glow; this.it=it; this.mov(room, L, it, portrait);
    Mascot.alt=this._alt; try{ Mascot.bub && Mascot.bub.classList.remove('on'); document.body.classList.remove('bubtop'); }catch(e){}
    // ---- kệ ----
    const shelf=[];
    const slot=(i, cls, label, has, game, fill)=>{ const b=this.btn('hr-slot '+cls+(has ? '' : ' hr-empty'), label, ()=>{ sfx.boing(); openGame(game); }); this.pos(b, L.slots[i], L); if(has) fill(b); else b.innerHTML=`<span class="hr-ghost">${cls==='hr-pr' ? '👸' : cls==='hr-dz' ? '🛋️' : cls==='hr-lv' ? '🧩' : '🍯'}</span><span class="hr-plus">➕</span>`; room.appendChild(b); shelf[i]=b; return b; };
    const prD=canPr ? Mini.get('princess', null) : null;
    if(canPr) slot(0, 'hr-pr', tr('Công chúa của bé','Your princess'), !!prD, 'princess', b=>{ const c=document.createElement('canvas'); c.width=c.height=160; b.appendChild(c); this.cvs.push(c); setTimeout(()=>{ if(b.isConnected) try{ prDraw(c, prClean(prD)); }catch(e){} }, 60); });
    const Wd=canDz ? (Mini.get('designs', [])||[]) : [];
    if(canDz) slot(1, 'hr-dz', tr('Căn phòng bé thiết kế','Your design'), Wd.length>0, 'design', b=>{ const w=Wd[0], d=w.d||w, th=typeof dzTheme==='function' ? dzTheme(d.theme || w.theme) : null;
      const es=(d.items||[]).slice(0,3).map(it=>it.e).join('') || (d.L ? Object.values(d.L).slice(0,3).join('') : ''); b.innerHTML=`<span class="hr-big">${(th && th.ic) || '🏠'}</span><span class="hr-sm">${es}</span>`; });
    const myLv=canLg && typeof lgMine==='function' ? lgMine() : [];
    if(canLg){ const b=slot(2, 'hr-lv', tr('Màn bé dựng','Your level'), myLv.length>0, 'logic', b=>{ b.appendChild(lgMini(lgUnpack(myLv[0].l))); }); if(myLv.length) b.onclick=()=>{ sfx.boing(); LG.want={mine:myLv[0].id}; openGame('logic'); }; }
    const own=typeof Stk==='object' ? Stk.owned() : [];
    { const b=this.btn('hr-slot hr-stk'+(own.length ? '' : ' hr-empty'), this.lbl('Lọ sticker','sticker jar'), ()=>{ sfx.boing(); openStickerBook(); }); this.pos(b, L.slots[canLg ? 3 : 2], L);   // L14: không có ô màn bé dựng thì lọ dồn vào, kệ không hở
      b.innerHTML=`<span class="hr-jar"><span>${own.slice(-3).join('') || '✨'}</span></span>`; room.appendChild(b); shelf[3]=b; }
    // ---- tường tranh ----
    const frames=L.frames.map((r, i)=>{ const b=this.btn('hr-frame hr-empty', tr('Khung tranh trống – bé tô một bức nhé','Empty frame – colour a picture'), ()=>{ sfx.boing(); openGame('color'); }); b.dataset.i=i;
      b.innerHTML='<span class="hr-plus">➕</span>'; this.pos(b, r, L); if(!canPaint) b.hidden=true; room.appendChild(b); return b; });
    const view=el('div','hr-view'); view.hidden=true; room.appendChild(view);
    const openView=(rec, u, label)=>{ view.innerHTML=''; const im=new Image(); im.src=u; im.alt=label; im.draggable=false;
      const go=el('button','btn hr-go','🖌️ '+tr('Tô tiếp','Keep colouring')), back=el('button','btn hr-back','↩️');
      go.onclick=()=>{ sfx.boing(); Corner.want={pic:rec.pic||'', id:rec.id}; openGame('color'); }; back.onclick=()=>{ sfx.whoosh(); view.hidden=true; };
      const row=el('div','hr-vrow'); row.append(go, back); view.append(im, row); view.hidden=false; say(label); };
    // ---- 🎁 hộp trang trí (nút ở thanh tiêu đề phòng) ----
    const gift=el('button','hr-gift', `🎁 <span>${tr('Trang trí','Decorate')}</span>`); gift.setAttribute('aria-label', tr('Hộp trang trí','Decoration box'));
    const dot=el('i','hr-dot'); gift.appendChild(dot);
    const markDot=()=>{ dot.hidden=this.nt || !this.fresh().length; }; this.markDot=markDot;
    gift.onclick=()=>{ sfx.boing(); this.box(room, fillSvg, markDot); };
    if(head) head.append(this.camBtn(room), gift); else room.append(this.camBtn(room), gift);
    const fillWall=recs=>{
      if(!room.isConnected) return;
      const had=this.arts(), total=recs.total!=null ? recs.total : recs.length; this.artN=total;
      const d=Corner.data(); d.artN=total; const byId=new Map(recs.map(r=>[r.id, r])), ok=r=>r.thumb && (r.pic ? PICS.some(p=>p.en===r.pic) : true);
      const old=(Array.isArray(d.wall) ? d.wall : []).filter(id=>byId.has(id) && ok(byId.get(id)));
      const order=recs.filter(ok).map(r=>r.id).filter(id=>!old.includes(id)).concat(old);   // tranh mới (mới nhất trước) lên khung đầu, tranh cũ giữ thứ tự bé xếp
      const shown=order.slice(0, 6), donePics=recs.map(r=>r.pic).filter(Boolean);
      if(canPaint) shown.forEach((id, i)=>{ const r=byId.get(id), b=frames[i], u=URL.createObjectURL(r.thumb); this.urls.push(u);
        const p=r.pic ? PICS.find(x=>x.en===r.pic) : null, label=p ? tr(p.vi, p.en) : tr('Tranh bé tự vẽ','Your drawing');
        b.className='hr-it hr-frame hr-art'; b.setAttribute('aria-label', label); b.dataset.id=id; b.dataset.pic=r.pic||''; b.innerHTML=''; const im=new Image(); im.alt=''; im.draggable=false; im.src=u; b.appendChild(im);
        b.onclick=()=>{ if(b.dataset.dragged){ delete b.dataset.dragged; return; } if(this.did('art')){ animateOnce(b, 'hr-wig'); return; } sfx.boing(); openView(r, u, label); };
        this.dragFrame(b, frames, id, order); });
      /* lời nhờ của gấu: xong thì cảm ơn, rồi chọn lời nhờ mới; món được nhờ hiện mờ đúng chỗ */
      let a=Corner.askOk(d.ask) ? d.ask : null, thanked=false;
      if(a && Corner.askDone(a, donePics)){ d.n=(+d.n||0)+1; thanked=true;
        const hit=a.t==='pic' ? frames.find(f=>f.dataset.pic===a.pic) : shelf[a.t==='princess' ? 0 : 1];
        if(hit){ hit.classList.add('hr-new'); if(!this.nt) try{ burstAt(hit, 14); }catch(e){} }
        a=null; sfx.good(); animateOnce(bear,'hr-hop'); later(()=>say(Corner.thanks()), 350); }
      if(!a){ a=Corner.nextAsk(d, donePics); d.ask=a; }
      d.wall=order; Corner.save(d); cur=a;
      if(this.arts()!==had) this.mov(room, L, it, portrait);   // L2: đồ vừa mở nhờ số tranh (xe, giá vẽ) hiện ngay lần mở đầu
      if(a){ const spot=a.t==='pic' ? frames.find(f=>f.classList.contains('hr-empty') && !f.hidden) : shelf[a.t==='princess' ? 0 : 1];
        if(spot && spot.classList.contains('hr-empty')){ spot.classList.add('hr-ask'); spot.setAttribute('aria-label', plain(Corner.askText(a)));
          if(a.t==='pic'){ const p=PICS.find(x=>x.en===a.pic); spot.innerHTML=''; spot.appendChild(Corner.lineThumb(p, 140)); spot.appendChild(el('span','hr-plus','➕')); }
          spot.onclick=()=>Corner.go(a); } }
      /* bản 221 (góp ý NB2): chỉ giữ MỘT khung trống có ➕ (khung lời nhờ, nếu có) – các khung trống khác ẩn, tường không trông dở dang */
      if(canPaint){ const em=frames.filter(f=>f.classList.contains('hr-empty')), keep=em.find(f=>f.classList.contains('hr-ask')) || em[0];
        em.forEach(f=>{ f.hidden=f!==keep; }); if(keep && !keep.classList.contains('hr-ask')) keep.classList.add('hr-add'); }
      markDot();
      fillSvg();   // giá vẽ cần số tranh: mẫu đang chọn có thể vừa mở
      room.dataset.ready='1'; if(thanked) room.dataset.thanked='1'; else this.nightSay(); this.visit(room); this.blub(room);
    };
    setTimeout(()=>{ if(!room.isConnected) return; (canPaint ? Promise.resolve(Art.busy).then(()=>Promise.all([Art.recent(30, Corner.data().wall), Art.count()])).then(([R, n])=>{ R.total=n; return R; }) : Promise.resolve([])).then(fillWall, ()=>fillWall([])); }, 30);   // bản 234: 30 tranh mới nhất + tranh bé đã xếp trên tường, số tranh đếm bằng khoá
    // đổi cỡ / xoay máy: vẽ lại lớp tĩnh (một lần sau khi thôi đổi)
    if(window.ResizeObserver){ let lw=0, t=0; const ro=new ResizeObserver(()=>{ if(!room.isConnected){ ro.disconnect(); return; } const w=room.clientWidth; if(Math.abs(w-lw)<4) return; lw=w; clearTimeout(t); t=setTimeout(()=>{ if(room.isConnected){ topFit(); this.paint(cv, L, document.documentElement.dataset.mode==='dark'); drawBear(false); this.swim(); } }, 200); }); ro.observe(room); }
    return room;
  },
  /* ================= NB3 (bản 226): bể cá và giá sách sống =================
     - cá trong bể lấy từ trò Bể cá (bể nào bé đã trang trí → 2 con đầu của bể đó); chưa có thì 2 cá vàng. ≤ 2 con bơi chậm (tắt khi giảm chuyển động), con thứ 3 đứng yên; chạm cá: dừng, đọc tên Việt + Anh
     - giá sách: 3 bìa phim tiếng Anh xem gần nhất + 3 truyện đọc gần nhất (nạp lúc rảnh, sau khi phòng vẽ xong); chạm bìa → mở đúng phim / truyện */
  fishList(){ const out=[]; if(typeof AQ_TANKS!=='undefined') AQ_TANKS.forEach(t=>{ const d=typeof Mini==='object' ? Mini.get('aq_'+t.id, []) : []; if(Array.isArray(d) && d.length) out.push(t.fish[0], t.fish[1]); });
    const seen=new Set(), U=out.filter(f=>!seen.has(f[2]) && seen.add(f[2])); return (U.length ? U : [['🐠','cá vàng','goldfish'],['🐠','cá vàng','goldfish']]).slice(0, 3); },
  /* bản 233 (L3): cá nằm trong khung .hr-tankbox đúng bằng bể (overflow:hidden); bơi qua lại ±--sw px (đặt trong swim() theo cỡ thật) nên không ra ngoài kính */
  fish(room, L, it){ const K=L.tank, F=this.fishList(), box=el('div','hr-tankbox'); this.pos(box, K, L); room.appendChild(box); this.tankbox=box;
    F.forEach((f, i)=>{ const b=this.btn('hr-fish'+(i<2 && !this.nt ? ' hr-swim' : ''), this.lbl(f[1], f[2]), e=>{ e.stopPropagation(); sfx.tap(); b.classList.add('hr-stop'); clearTimeout(b._t); b._t=setTimeout(()=>b.classList.remove('hr-stop'), 3000); this.name(f[1][0].toUpperCase()+f[1].slice(1), f[2]); });
      b.innerHTML=`<span>${f[0]}</span>`; b.dataset.fish=f[2]; b.style.animationDelay=(-i*3.1)+'s';
      b.style.width=(Math.min(K.w*.34, 90)/K.w*100).toFixed(2)+'%'; b.style.height=(Math.min(K.h*.5, 80)/K.h*100).toFixed(2)+'%'; box.appendChild(b); }); },
  /* xếp cá theo cỡ thật của bể: con 1 ở trên, con 2 ở dưới, con 3 đứng yên góc phải; bể hẹp hơn 2 × 64 px thì chỉ 1 con bơi */
  swim(){ const box=this.tankbox; if(!box || !box.isConnected) return; const bw=box.clientWidth, bh=box.clientHeight; if(!bw) return;
    [...box.querySelectorAll('.hr-fish')].forEach((b, i)=>{ const fw=b.offsetWidth, fh=b.offsetHeight, cy=bh*[.34, .66, .62][i], cx=i<2 ? bw/2 : bw*.78;
      b.style.left=Math.round(cx-fw/2)+'px'; b.style.top=Math.round(cy-fh/2)+'px'; b.style.setProperty('--sw', Math.max(0, Math.round((bw-fw)/2))+'px');
      b.classList.toggle('hr-nap', this.nt); b.classList.toggle('hr-swim', !this.nt && (i===0 || (i===1 && bw>=128))); }); },
  recentFilms(){ const o=store.get('enScn', {})||{}; return Object.keys(o).map(k=>[k, (o[k]||[]).slice(-1)[0]||'']).filter(x=>x[1]).sort((a, b)=>b[1].localeCompare(a[1])).map(x=>x[0]); },
  recentStories(){ const d=store.get('storiesRead', {})||{}, last=store.get('storyLast', null), ids=Array.isArray(last) && last.length ? last.concat(Object.keys(d).reverse().filter(id=>!last.includes(id))) : Object.keys(d).reverse();   // L13: truyện đọc gần nhất trước (storyLast)
    return typeof STORIES==='undefined' ? [] : ids.map(id=>STORIES.find(s=>s.id===id)).filter(Boolean).slice(0, 3); },
  shelfItems(room, L, it){ const S=L.books; if(!S || !S.w) return; const rows=S.h>250 ? 3 : 2, rh=(S.h-20)/rows, cw=Math.min(100, (S.w-40)/3-10);
    const slot=(row, i, cls, label, html, go)=>{ const b=this.btn('hr-cover '+cls, label, e=>{ e.stopPropagation(); sfx.boing(); go(); }); b.innerHTML=html;
      this.pos(b, {x:S.x+20+i*(cw+10), y:S.y+16+row*rh+6, w:cw, h:rh-26}, L); room.appendChild(b); return b; };
    this.recentStories().forEach((st, i)=>slot(rows>2 ? 1 : 1, i, 'hr-story', tr(st.vi, st.en), `<span class="hr-cvbg" style="background:${st.color||'#f6c98a'}"><b>${st.ic||'📖'}</b></span>`, ()=>{ window.STORY_GO=st.id; openGame('stories'); }).dataset.story=st.id);
    /* khung ảnh Studio treo tường cạnh đồng hồ: chỉ khi bố mẹ đã bật Studio và bé có ảnh / clip (ảnh nhỏ sẵn có, không giải mã video) */
    if(settings.enabled && settings.enabled.studio===true && typeof StudioLib==='object') later(()=>{ if(!room.isConnected) return; StudioLib.list(KID).then(C=>{ const r=(C||[]).find(x=>x.thumb); if(!r || !room.isConnected) return;
      const b=this.btn('hr-photo', tr('Ảnh của bé trong Studio','Your Studio photo'), e=>{ e.stopPropagation(); sfx.boing(); openGame('studio'); }); const im=new Image(); im.alt=''; im.draggable=false; if(typeof r.thumb==='string') im.src=r.thumb; else { const u=URL.createObjectURL(r.thumb); this.urls.push(u); im.src=u; } b.appendChild(im);
      this.pos(b, L.photo, L); room.appendChild(b); }).catch(()=>{}); }, 800);   // treo tường cạnh đồng hồ (chỗ trống, không đè kệ)
    if(!this.recentFilms().length) return;
    later(()=>{ if(!room.isConnected) return; this.films().then(F=>{ if(!room.isConnected) return; let i=0;
      F.forEach(([k, x])=>{ const im=new Image(); im.alt=''; im.draggable=false;
        const b=slot(0, i++, 'hr-film', tr('Phim','Film')+': '+(x.title||x.en||x.topic), '', ()=>{ window.ENW_FILM=k; openGame('enworld'); }); b.dataset.film=k; b.appendChild(im); EnScene.coverLater(im, x); }); }); }, 600); },
  /* ================= NB5 (bản 225): bé giữ ~0,35 giây rồi kéo đồ vật và gấu =================
     - chạm nhanh vẫn như cũ (phản ứng + đọc tên); giữ thì nhấc lên (1,08×, có bóng), kéo, thả "bụp"
     - đồ sàn chỉ đi trong sàn, đồ treo tường chỉ trong tường (thả ngoài vùng thì trượt về chỗ hợp lệ gần nhất); đồ thấp hơn đứng trước
     - cố định: cửa sổ, rèm, tường, sàn, giường, thảm, giá sách, bể cá (vẽ trên nền)
     - lưu theo bé: roomLayout {wide:{id:[fx,fy]}, narrow:{…}, shown:[đồ vật đang bày]} – toạ độ phần trăm, lưu sau khi thả 300 ms; chỉ đổi left/top, không vẽ lại nền */
  TOYS:[['chair','Ghế nhỏ','little chair'],['ball','Quả bóng','ball'],['blocks','Khối gỗ','wooden blocks'],['car','Xe đồ chơi','toy car'],['teddy','Gấu bông nhỏ','teddy bear'],['abacus','Bàn tính','abacus'],['books','Chồng sách nhỏ','little books']],
  TOYPOS:{wide:{chair:{x:600,y:820,w:120,h:160}, ball:{x:880,y:880,w:100,h:100}, blocks:{x:985,y:900,w:130,h:84}, car:{x:700,y:890,w:160,h:96}, teddy:{x:1090,y:840,w:110,h:140}, abacus:{x:480,y:880,w:130,h:110}, books:{x:1010,y:900,w:110,h:92}},
          narrow2:{chair:{x:330,y:1500,w:110,h:150}, ball:{x:420,y:1400,w:110,h:110}, blocks:{x:360,y:1560,w:150,h:96}, car:{x:330,y:1660,w:180,h:104}, teddy:{x:220,y:1580,w:120,h:150}, abacus:{x:440,y:1560,w:140,h:118}, books:{x:60,y:1690,w:120,h:100}}},
  toyPos(F, v){ if(F==='mid'){ const r=this.TOYPOS.wide[v]; return Object.assign({}, r, {y:r.y+360}); } return this.TOYPOS[F][v]; },   // mid = wide dời xuống 360
  form(){ return (this.L && this.L.form) || 'wide'; },   // khoá lưu bố cục: wide / mid / narrow2 (narrow cũ bỏ – toạ độ đã đổi)
  layout(){ const y=store.get('roomLayout', null); return y && typeof y==='object' ? y : {}; },
  saveLayout(y, now){ this._lay=y; clearTimeout(this._lt); const go=()=>store.set('roomLayout', this._lay); if(now) go(); else this._lt=setTimeout(go, 300); },
  toySvg(v){ const S=b=>`<svg viewBox="0 0 100 100" aria-hidden="true">${b}</svg>`;
    return S({chair:'<rect x="26" y="10" width="48" height="44" rx="10" fill="#f6b38a"/><rect x="20" y="52" width="60" height="14" rx="5" fill="#e08f62"/><rect x="24" y="64" width="9" height="32" rx="3" fill="#c9784e"/><rect x="67" y="64" width="9" height="32" rx="3" fill="#c9784e"/>',
      ball:'<circle cx="50" cy="50" r="42" fill="#ff9e9e"/><path d="M8 50 Q50 30 92 50 M50 8 Q30 50 50 92" stroke="#fff" stroke-width="7" fill="none"/><circle cx="36" cy="32" r="8" fill="#fff" opacity=".45"/>',
      blocks:'<rect x="6" y="46" width="40" height="40" rx="5" fill="#9fd3ff"/><rect x="50" y="46" width="40" height="40" rx="5" fill="#ffd66b"/><rect x="28" y="8" width="40" height="40" rx="5" fill="#a8e6b8"/><text x="26" y="75" font-size="26" font-weight="800" text-anchor="middle" fill="#3f78ac">A</text><text x="70" y="75" font-size="26" font-weight="800" text-anchor="middle" fill="#b8860b">B</text>',
      car:'<path d="M10 62 L18 40 Q22 32 32 32 L64 32 Q72 32 78 40 L90 56 L90 70 L10 70 Z" fill="#6fa8dc"/><rect x="30" y="38" width="16" height="14" rx="3" fill="#e6f2ff"/><rect x="52" y="38" width="16" height="14" rx="3" fill="#e6f2ff"/><circle cx="30" cy="72" r="11" fill="#4a4a5a"/><circle cx="72" cy="72" r="11" fill="#4a4a5a"/><circle cx="30" cy="72" r="4" fill="#ddd"/><circle cx="72" cy="72" r="4" fill="#ddd"/>',
      teddy:'<circle cx="30" cy="22" r="11" fill="#c98f5e"/><circle cx="70" cy="22" r="11" fill="#c98f5e"/><circle cx="50" cy="36" r="24" fill="#d9a06e"/><ellipse cx="50" cy="76" rx="28" ry="22" fill="#d9a06e"/><ellipse cx="50" cy="44" rx="9" ry="7" fill="#f2d2b0"/><circle cx="42" cy="32" r="3" fill="#333"/><circle cx="58" cy="32" r="3" fill="#333"/><circle cx="50" cy="42" r="3" fill="#333"/><ellipse cx="50" cy="78" rx="14" ry="12" fill="#f2d2b0"/>',
      abacus:'<rect x="6" y="10" width="88" height="80" rx="8" fill="none" stroke="#b98657" stroke-width="9"/><g stroke="#8a6a52" stroke-width="3"><path d="M10 32H90M10 50H90M10 68H90"/></g><g fill="#ff9e9e"><circle cx="24" cy="32" r="8"/><circle cx="40" cy="32" r="8"/><circle cx="76" cy="32" r="8"/></g><g fill="#9fd3ff"><circle cx="24" cy="50" r="8"/><circle cx="60" cy="50" r="8"/><circle cx="76" cy="50" r="8"/></g><g fill="#ffd66b"><circle cx="24" cy="68" r="8"/><circle cx="40" cy="68" r="8"/><circle cx="56" cy="68" r="8"/></g>',
      books:'<rect x="8" y="68" width="84" height="22" rx="4" fill="#6fa8dc"/><rect x="16" y="46" width="72" height="22" rx="4" fill="#f2a65a"/><rect x="12" y="24" width="66" height="22" rx="4" fill="#8cc68a"/><g fill="#fff"><rect x="20" y="75" width="60" height="8"/><rect x="28" y="53" width="48" height="8"/><rect x="24" y="31" width="42" height="8"/></g>'}[v]||''); },
  mov(room, L, it, portrait){
    const F=this.form(), Y=this.layout(), P=Y[F]||{}, MAX=14;
    // đồ vật bé bày ra: tạo / cất
    const want=(Y.shown||[]).filter(v=>this.TOYS.some(t=>t[0]===v) && this.open('toy.'+v));
    room.querySelectorAll('.hr-toy').forEach(b=>{ if(!want.includes(b.dataset.mid)){ b.remove(); delete it[b.dataset.mid]; } });
    want.forEach(v=>{ if(it[v]) return; const T=this.TOYS.find(t=>t[0]===v), b=this.btn('hr-obj hr-toy hr-'+v, this.lbl(T[1], T[2]), ()=>{ sfx.tap(); animateOnce(b, v==='ball' ? 'hr-hop' : 'hr-wig'); this.name(T[1], T[2]); });
      b.innerHTML=this.toySvg(v); const r=this.toyPos(F, v); b._r=r; this.pos(b, r, L); room.appendChild(b); it[v]=b; });
    const list=[['lamp','floor'],['plant','floor'],['clock','wall'],['bear','floor'],['cake','floor'], ...want.map(v=>[v,'floor'])].filter(([k])=>it[k]).slice(0, MAX);
    list.forEach(([id, zone])=>{ const b=it[id];
      if(!b._r){ const q=b.style, f=v=>parseFloat(v)/100; b._r={x:f(q.left)*L.W, y:f(q.top)*L.H, w:f(q.width)*L.W, h:f(q.height)*L.H}; }
      b.dataset.mid=id; b.dataset.zone=zone;
      const at=P[id], r=at ? this.clampR({x:at[0]*L.W, y:at[1]*L.H, w:b._r.w, h:b._r.h}, zone, L) : b._r;
      this.place(b, r, L);
      if(!b._mv){ b._mv=1; this.lift(b, room); } });
    this.bearSpot(false);
  },
  clampR(r, zone, L){ const o=Object.assign({}, r); o.x=Math.max(0, Math.min(L.W-o.w, o.x));
    if(zone==='wall') o.y=Math.max(10, Math.min(L.floor-20-o.h, o.y));
    else { const b=Math.max(L.floor+100, Math.min(L.H-4, o.y+o.h)); o.y=b-o.h; }
    return o; },
  place(b, r, L){ this.pos(b, r, L); b._at=r; b.style.zIndex=String(10+Math.round((r.y+r.h)/L.H*50));
    if(b.dataset.mid==='lamp' && this.it.glow) this.pos(this.it.glow, {x:r.x-140, y:r.y-90, w:r.w+280, h:r.h+200}, L); },
  /* giữ 0,35 giây → nhấc; kéo; thả → lưu (draggable của core: pointer events, touch-action:none) */
  lift(b, room){ let T=0, up=false, r0=null, sx=0, sy=0;
    draggable(b, {
      onStart(e){ up=false; clearTimeout(T); T=setTimeout(()=>{ up=true; b.classList.add('hr-lift'); }, 350); },
      onMove:(dx, dy)=>{ if(!up){ if(Math.hypot(dx, dy)>12) clearTimeout(T); return; } b.style.translate=dx+'px '+dy+'px'; },
      onDrop:()=>{ clearTimeout(T); if(!up) return; up=false; b.dataset.dragged='1'; setTimeout(()=>delete b.dataset.dragged, 400);
        const L=this.L, R=room.getBoundingClientRect(), q=b.getBoundingClientRect(), k=L.W/R.width;
        b.style.translate=''; b.classList.remove('hr-lift');
        const sc=1.08, w=b._at.w, h=b._at.h, cx=(q.left+q.width/2-R.left)*k, cy=(q.top+q.height/2-R.top)*k;
        let r=this.clampR({x:cx-w/2, y:cy-h/2, w, h}, b.dataset.zone, L);
        const B=L.bed; if(b.dataset.mid==='bear' && cx>B.x && cx<B.x+B.w && cy>B.y-h*.6 && cy<B.y+B.h) r=Object.assign({}, b._r, {x:Math.max(B.x, Math.min(B.x+B.w-w-40, cx-w/2))});   // thả lên giường: ngồi trong chăn đúng chỗ
        this.place(b, r, L);
        sfx.drop ? sfx.drop() : sfx.tap();
        const y=this.layout(), F=this.form(); y[F]=Object.assign({}, y[F], {[b.dataset.mid]:[+(r.x/L.W).toFixed(4), +(r.y/L.H).toFixed(4)]}); this.saveLayout(y);
        if(b.dataset.mid==='bear') this.bearSpot(true); } });
    b.style.touchAction='none'; },
  /* gấu đổi tư thế theo chỗ thả; mỗi chỗ mới nói một câu ngắn (thả về chỗ cũ thì im) */
  bearSpot(talk){ const b=this.it && this.it.bear, L=this.L; if(!b || !b._at) return; const r=b._at, cx=r.x+r.w/2, by=r.y+r.h, B=L.bed, K=L.tank, S=L.books;
    const near=(Q, m)=>Q && Q.w && cx>Q.x-m && cx<Q.x+Q.w+m;
    const spot=(cx>B.x && cx<B.x+B.w && by>B.y && by<B.y+B.h+20) ? 'bed' : near(K, 60) && by<K.y+K.h+260 ? 'tank' : near(S, 60) ? 'books' : Math.abs(cx-L.rug.x)<L.rug.rx && Math.abs(by-L.rug.y)<120 ? 'rug' : 'floor';
    const POSE={bed:['sit',1], tank:['point', cx<K.x+K.w/2 ? 1 : -1], books:['hold', cx<S.x+S.w/2 ? 1 : -1], rug:['sit',1], floor:['sit',1]}[spot];
    const prev=b.dataset.spot; b.dataset.spot=spot; b.dataset.pose=POSE[0]; this.bearPose=POSE[0]; this.bearFace=POSE[1]; b.classList.toggle('hr-floor', spot!=='bed');
    if(this.quilt) this.quilt.style.zIndex=spot==='bed' ? String(+b.style.zIndex+1) : '1';
    /* L12: gấu ngồi trên giường thì nút giường lấy phần chăn không có gấu (bên rộng hơn), để chạm giường dễ */
    if(this.it.bed){ let q=L.form==='narrow2' ? {x:B.x+40, y:B.y+140, w:B.w-140, h:B.h-150} : {x:B.x+40, y:B.y+90, w:B.w-140, h:B.h-120};   // khổ hẹp: vùng chạm thấp hơn, gối không che điểm giữa
      if(spot==='bed'){ const a0=B.x+30, a1=B.x+B.w-40, l=Math.max(0, r.x+r.w*.12-a0), rt=Math.max(0, a1-(r.x+r.w*.88)); if(Math.max(l, rt)>=90) q=Object.assign(q, l>=rt ? {x:a0, w:l} : {x:a1-rt, w:rt}); }
      this.pos(this.it.bed, q, L); }
    if(this.drawBear) this.drawBear(false);
    if(this.bub){ this.bub.style.left=Math.min(60, Math.max(2, cx/L.W*100-10))+'%'; this.bub.style.bottom=(100-r.y/L.H*100+1)+'%'; }
    if(talk && spot==='bed' && prev!=='bed' && this.did('nap')) return;
    if(talk && prev && prev!==spot){ const T={bed:['Chỗ này êm quá!','So cosy!'], tank:['Xem cá bơi nào!','Look at the fish!'], books:['Mình đọc sách nhé!','Let us read!'], rug:['Thảm mềm ghê!','What a soft rug!'], floor:['Tớ ngồi đây nhé!','I will sit here!']}[spot];
      later(()=>say([T[0], {lang:'en', text:T[1]}]), 250); } },
  /* 🎁 hộp trang trí: ngay trong phòng (không .pop). Hàng 5 chỗ ở trên, hàng mẫu to ở dưới; chạm mẫu là đổi ngay */
  box(room, fillSvg, markDot, first){
    let p=room.querySelector('.hr-deco'); if(p){ p.remove(); return; }
    p=el('div','hr-deco'); p.setAttribute('aria-label', tr('Hộp trang trí','Decoration box'));
    const d=Corner.data(); d.decoSeen=this.unlocked(); Corner.save(d); markDot();
    const tabs=el('div','hr-tabs'), row=el('div','hr-opts'), close=el('button','btn hr-close','✓'); close.setAttribute('aria-label', tr('Xong','Done'));
    close.onclick=()=>{ sfx.whoosh(); p.remove(); };
    const show=k=>{ [...tabs.children].forEach(t=>t.classList.toggle('on', t.dataset.k===k)); row.innerHTML=''; row.dataset.k=k;
      if(k==='photos'){ this.photoTab(room, row, ()=>this.box(room, fillSvg, markDot, 'photos')); return; }
      if(k==='toys'){ const Y=this.layout(), sh=Y.shown||[];
        this.TOYS.forEach(([v, vi, en])=>{ const key='toy.'+v, ok=this.open(key), U=ROOM_UNLOCK[key], on=sh.includes(v);
          const b=el('button','hr-opt hr-toyopt'+(on ? ' on' : '')+(ok ? '' : ' locked')); b.dataset.v=v; b.setAttribute('aria-label', ok ? this.lbl(vi, en) : tr(U.vi, U.en));
          b.innerHTML=`<span class="hr-sw">${this.toySvg(v)}</span><small>${ok ? vi : '<i class="hr-need" aria-hidden="true">'+U.ic+'</i> '+tr('Chưa mở','Not yet')}</small>`;
          b.onclick=()=>{ if(!ok){ sfx.tap(); say(tr(U.vi, U.en)); return; } const y=this.layout(); y.shown=(y.shown||[]).filter(z=>z!==v); if(!on){ y.shown.push(v); sfx.boing(); this.name(vi, en); } else { sfx.whoosh(); this.name('Cất '+vi.toLowerCase(), 'put away'); }
            this.saveLayout(y, true); this.mov(room, this.L, this.it, room.classList.contains('hr-port')); show('toys'); };
          row.appendChild(b); });
        /* xếp lại như cũ: hỏi ngay trong hộp (chạm 2 lần), không popup */
        const rs=el('button','hr-opt hr-reset', `<span class="hr-sw">↩️</span><small>${tr('Xếp lại như cũ','Tidy up')}</small>`); rs.setAttribute('aria-label', tr('Xếp lại như cũ','Put everything back'));
        rs.onclick=()=>{ if(!rs.classList.contains('ask')){ rs.classList.add('ask'); rs.querySelector('small').textContent=tr('Chạm lần nữa nhé','Tap again'); sfx.tap(); say(tr('Xếp lại như cũ? Chạm lần nữa nhé.','Put everything back? Tap again.')); return; }
          const y=this.layout(); y[this.form()]={}; this.saveLayout(y, true); sfx.whoosh(); this.mov(room, this.L, this.it, room.classList.contains('hr-port')); show('toys'); };
        row.appendChild(rs); return; }
      if(k==='look'){ const now=typeof Season==='object' ? Season.look() : 'auto';
        this.LOOK.forEach(([v, ic, vi, en, C])=>{ const b=el('button','hr-opt hr-look'+(v===now ? ' on' : '')); b.dataset.v=v; b.setAttribute('aria-label', this.lbl(vi, en));
          b.innerHTML=`<span class="hr-lsw" style="background:linear-gradient(135deg,${C[0]} 0 45%,${C[1]} 45% 80%,${C[2]} 80%)"><b>${ic}</b></span><small>${vi}</small>`;
          b.onclick=()=>{ sfx.boing(); store.set('look', v); if(typeof Season==='object') Season.apply(); this.paint(this.cv, this.L, document.documentElement.dataset.mode==='dark'); show('look'); this.name(vi, en); };
          row.appendChild(b); }); return; }
      const S=ROOM_DECO[k], now=this.deco()[k];
      S.opts.forEach(([v, vi, en])=>{ const key=k+'.'+v, ok=this.open(key), U=ROOM_UNLOCK[key];
        const b=el('button','hr-opt'+(v===now ? ' on' : '')+(ok ? '' : ' locked')); b.dataset.v=v; b.setAttribute('aria-label', ok ? this.lbl(vi, en) : tr(U.vi, U.en));
        b.innerHTML=this.swatch(k, v)+`<small>${ok ? vi : '<i class="hr-need" aria-hidden="true">'+U.ic+'</i> '+tr('Chưa mở','Not yet')}</small>`;
        b.onclick=()=>{ if(!ok){ sfx.tap(); say(tr(U.vi, U.en)); return; } sfx.boing(); const dd=Corner.data(); dd.deco=Object.assign({}, dd.deco, {[k]:v}); Corner.save(dd);
          this.paint(this.cv, this.L, document.documentElement.dataset.mode==='dark'); fillSvg(); show(k); this.name(vi, en); };
        row.appendChild(b); }); };
    Object.entries(ROOM_DECO).forEach(([k, S])=>{ const t=el('button','hr-tab', `<span>${S.ic}</span><small>${tr(S.vi, S.en)}</small>`); t.dataset.k=k; t.setAttribute('aria-label', this.lbl(S.vi, S.en));
      t.onclick=()=>{ sfx.tap(); show(k); }; tabs.appendChild(t); });
    { const t=el('button','hr-tab', `<span>🧸</span><small>${tr('Đồ vật','Things')}</small>`); t.dataset.k='toys'; t.setAttribute('aria-label', this.lbl('Đồ vật', 'things')); t.onclick=()=>{ sfx.tap(); show('toys'); }; tabs.appendChild(t); }
    { const t=el('button','hr-tab', `<span>🎨</span><small>${tr('Giao diện','Look')}</small>`); t.dataset.k='look'; t.setAttribute('aria-label', this.lbl('Giao diện', 'look')); t.onclick=()=>{ sfx.tap(); show('look'); }; tabs.appendChild(t); }
    { const t=el('button','hr-tab', `<span>📷</span><small>${tr('Ảnh phòng','Photos')}</small>`); t.dataset.k='photos'; t.setAttribute('aria-label', this.lbl('Ảnh phòng', 'room photos')); t.onclick=()=>{ sfx.tap(); show('photos'); }; tabs.appendChild(t); }
    p.append(tabs, row, close); room.appendChild(p); show(first||'wall'); if(first){ const t=tabs.querySelector('.on'); if(t) tabs.scrollLeft=t.offsetLeft-tabs.offsetLeft-20; }
  },
  swatch(k, v){
    const dk=document.documentElement.dataset.mode==='dark';
    if(k==='lamp' || k==='plant' || k==='curtain') return `<span class="hr-sw">${this.svg(k, v, dk)}</span>`;
    const SW={ wall:{dots:'radial-gradient(#f2c9a8 22%, #fff4e6 24%) 0 0/18px 18px', stripes:'repeating-linear-gradient(90deg,#fde8e0 0 12px,#fff4e6 12px 26px)', clouds:'radial-gradient(circle at 30% 40%,#fff 18%,#eaf3ff 20%) 0 0/36px 30px', stickers:'#fff4e6', letters:'#fff4e6'},
      rug:{oval:'radial-gradient(ellipse,#e7d3f5 60%,transparent 62%)', round:'radial-gradient(circle,#d8eefc 35%,#bfe0f6 37% 60%,transparent 62%)', rainbow:'radial-gradient(circle,#c9b3ff 12%,#a6c8f6 13% 24%,#a6e0b8 25% 36%,#f6e58a 37% 46%,#f7c98a 47% 54%,#f6a6a6 55% 62%,transparent 63%)'} };
    return `<span class="hr-sw" style="background:${SW[k][v]}">${k==='wall' && v==='stickers' ? '✨🐱🌸' : k==='wall' && v==='letters' ? '<svg viewBox="0 0 100 60" aria-hidden="true"><g font-size="30" font-weight="800" text-anchor="middle"><text x="20" y="40" fill="#e07a5f">A</text><text x="50" y="40" fill="#4f8fc0">B</text><text x="80" y="40" fill="#5a9a58">C</text></g></svg>' : ''}</span>`;
  },
  /* kéo tranh sang khung khác để đổi chỗ (pointer – draggable của core); chạm thì xem lớn */
  dragFrame(b, frames, id, order){
    let far=0;
    draggable(b, {
      onStart(){ far=0; b.classList.add('hr-drag'); },
      onMove(dx, dy){ far=Math.max(far, Math.hypot(dx, dy)); b.style.translate=dx+'px '+dy+'px'; },
      onDrop(x, y){ b.classList.remove('hr-drag'); b.style.translate=''; if(far<12) return; b.dataset.dragged='1';
        b.style.pointerEvents='none'; const u=document.elementFromPoint(x, y); b.style.pointerEvents='';
        const t=u && u.closest && u.closest('.hr-frame'); if(!t || t===b) return;
        const j=+t.dataset.i, d=Corner.data(), wall=(d.wall||order).slice(), i=wall.indexOf(id); if(i<0) return;
        wall.splice(i, 1); wall.splice(Math.min(j, wall.length), 0, id); d.wall=wall; Corner.save(d); sfx.drop ? sfx.drop() : sfx.tap(); HomeRoom.stayIn=true; renderHome(); } });
  },
  /* ô "🏠 Nhà của bé" trên màn cửa: hình là tranh bé tô mới nhất (nạp sau), chưa có thì 🏠 */
  door(){
    const C=MAP.CORNER, d=el('button','door hdoor',`<span class="dic">${C.ic}</span><span class="dn">${tr(C.vi,C.en)}</span><span class="dmini">🖼️👸🧸</span>`);
    d.dataset.id='corner'; d.style.background=deepBg('#e07a8f');
    d.onclick=()=>{ sfx.boing(); currentDoor='corner'; renderHome(); };
    setTimeout(()=>{ if(!d.isConnected) return; Promise.resolve(Art.busy).then(()=>Art.rooms()).then(P=>P.length ? P : Corner.has('color') ? Art.recent(3) : []).then(recs=>{ const r=recs.find(x=>x.thumb); if(!r || !d.isConnected) return;
      const u=URL.createObjectURL(r.thumb); this.urls.push(u); const ic=d.querySelector('.dic'); ic.textContent=''; ic.classList.add('dthumb'); const im=new Image(); im.alt=''; im.src=u; im.draggable=false; ic.appendChild(im); }, ()=>{}); }, 60);
    return d;
  }
};
