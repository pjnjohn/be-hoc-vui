'use strict';
/* =========================================================
   📚🦊 GÓC ĐỌC SÁCH VÀ BẠN CÁO GHÉ THĂM trong Nhà của bé (bản 367, NB4d). Tiền tố CSS: hr-.
   - Góc đọc: chạm giá sách → kệ lớn ngay trong phòng: ≤ 3 truyện, ≤ 3 phim, ≤ 3 sách trong Tủ sách của bé; thứ tự cố định theo loại.
   - Bạn cáo: ≤ 1 lần mỗi ngày mỗi bé, từ lần vào phòng thứ hai, may rủi 1/2; không ghé ban đêm, không ghé ở giao diện lớn. Đi sau 2 phút hoặc khi bé rời phòng.
     Cáo rủ MỘT trò giả vờ, bé làm hay không cũng được. Không chấm, không thưởng, không đòi quà, không nói câu giữ chân, không báo trước.
   Mọi lời trong file này: CHỜ DUYỆT.
   ========================================================= */
const ROOM_GUEST = {
  hi:['Chào bé! Tớ ghé chơi.','Hi! I came to visit.'], bye:['Tạm biệt bé!','Bye!'],
  feed:{ask:['Mình cho cá ăn nhé? Bé chạm vào bể cá.','Shall we feed the fish? Tap the tank.'], yes:['Cá ăn ngon quá!','The fish like it!']},
  nap:{ask:['Gấu buồn ngủ rồi. Bé đưa gấu lên giường nhé?','Bear is sleepy. Shall we put him in bed?'], yes:['Gấu nằm êm rồi!','Bear is cosy now!']},
  tea:{ask:['Mình uống trà nhé? Bé chạm vào tách trà.','Tea time? Tap the cup.'], yes:['Trà thơm quá! Cảm ơn bé.','Yummy tea! Thank you.']},
  art:{ask:['Bé thích tranh nào nhất? Chạm cho tớ xem với.','Which picture do you like best? Show me.'], yes:['Tranh này nhiều màu quá!','So many colours!']}
};
Object.assign(HomeRoom, {
  /* các phim xem gần nhất: [khoá, phim] – nạp gói phim của lớp đang chọn */
  films(){ const keys=this.recentFilms().slice(0, 3); if(!keys.length || typeof EnScene!=='object') return Promise.resolve([]);
    const lv=typeof GradePick==='object' ? GradePick.num('enworld') : typeof levelNum==='function' ? levelNum() : 0, files=lv===0 ? ['mn'] : lv===1 ? ['mn', 'g1'] : ['g'+(lv-1), 'g'+lv];
    return Promise.all(files.map(f=>EnScene.load(f))).then(()=>keys.map(k=>[k, EnScene.all().find(s=>s && EnScene.key(s)===k)]).filter(x=>x[1])); },
  ownBooks(){ return typeof ReadSelf==='object' && typeof Books==='object' ? ReadSelf.mine().slice(-3).reverse().map(id=>Books.find(id)).filter(Boolean) : []; },
  /* ---------- góc đọc sách ---------- */
  nook(room){
    if(room.querySelector('.hr-nook')) return; const n=el('div','hr-nook'), top=el('div','hr-nt'), h=el('b', null, '📚 '+tr('Góc đọc sách','Reading corner')), x=el('button','btn hr-nx','↩️'), g=el('div','hr-ng'); x.setAttribute('aria-label', tr('Quay lại','Back'));
    const prev=[this.bearPose, this.bearFace], bear=this.it.bear; this.bearPose='hold'; this.bearFace=1; bear.dataset.pose='hold'; if(this.drawBear) this.drawBear(false);
    const close=()=>{ n.remove(); this.bearPose=prev[0]; this.bearFace=prev[1]; bear.dataset.pose=prev[0]||'sit'; if(this.drawBear) this.drawBear(false); };
    x.onclick=()=>{ sfx.whoosh(); stopSpeech(); close(); };
    const add=(cls, label, pic, go)=>{ const b=el('button','hr-bk '+cls), p=el('span','hr-bp'), t=el('small'); t.textContent=label.replace(/^(Phim|Film): /, '🎬 '); if(typeof pic==='string') p.innerHTML=pic; else p.appendChild(pic); b.append(p, t); b.setAttribute('aria-label', label); b.onclick=()=>{ sfx.boing(); go(); }; g.appendChild(b); return b; };
    this.recentStories().forEach(s=>{ const b=add('hr-bs', tr(s.vi, s.en), `<span class="hr-cvbg"><b>${s.ic||'📖'}</b></span>`, ()=>{ window.STORY_GO=s.id; openGame('stories'); }); b.dataset.id=s.id; b.querySelector('.hr-cvbg').style.background=s.color||'#f6c98a'; });
    const mark=el('i'); mark.hidden=true; g.appendChild(mark);   /* phim nạp sau vẫn đứng giữa truyện và tủ sách */
    this.ownBooks().forEach(s=>{ const b=add('hr-bo', tr(s.vi, s.en), s.cover ? Books.cover(s) : `<span class="hr-cvbg"><b>${s.ic||'📖'}</b></span>`, ()=>{ window.SELF_GO=s.id; openGame('stories'); }); b.dataset.id=s.id; });
    const plus=()=>{ if(!g.querySelector('.hr-bk')) add('hr-b0', tr('Chọn truyện','Pick a story'), '<span class="hr-cvbg"><b>➕</b></span>', ()=>openGame('stories')); };
    this.films().catch(()=>[]).then(L=>{ if(!n.isConnected) return; L.forEach(([k, f])=>{ const im=new Image(); im.alt=''; im.draggable=false; const b=add('hr-bf', tr('Phim','Film')+': '+(f.title||f.en||f.topic), im, ()=>{ window.ENW_FILM=k; openGame('enworld'); }); b.dataset.film=k; g.insertBefore(b, mark); EnScene.coverLater(im, f); }); plus(); n.dataset.ready='1'; });
    top.append(h, x); n.append(top, g); room.appendChild(n); say(['Mình đọc sách nhé!', {lang:'en', text:"Let's read!"}]);
  },
  /* ---------- tiếng bong bóng bể cá (bản 370) ----------
     rất nhỏ, cách nhau 7–14 giây, tạo bằng mã, qua Mix.env nên nhỏ xuống khi gấu nói; chỉ khi nhạc nền đang phát, không kêu ban đêm */
  blub(room){ clearTimeout(this._bt); this._bt=setTimeout(()=>{ if(!room.isConnected) return; if(this.tankbox && !this.nt && Music.playing() && Mix.env) this.blubNow(); this.blub(room); }, 7000+Math.random()*7000); },
  blubNow(){ const c=Mix.ctx; for(let i=0;i<3;i++){ const t=c.currentTime+0.02+i*0.13, o=c.createOscillator(), g=c.createGain(); o.frequency.setValueAtTime(300+i*60, t); o.frequency.exponentialRampToValueAtTime(560+i*90, t+0.09); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(Calm.vol(0.05), t+0.02); g.gain.linearRampToValueAtTime(0, t+0.1); o.connect(g); g.connect(Mix.env); o.start(t); o.stop(t+0.12); } },
  /* ---------- bạn cáo ghé thăm ---------- */
  guest:null,
  /* gọi một lần mỗi lần bé vào phòng: đếm lượt trong ngày rồi quyết định có ghé không */
  visit(room){ if(this.stayIn){ this.stayIn=false; return; } const d=todayKey(), v=store.get('roomVisit', null), o=v && v.d===d ? v : {d, n:0, v:0}; o.n++;
    const come=o.n>=2 && !o.v && !this.nt && !(typeof Grown==='object' && Grown.on()) && Math.random()<.5; if(come) o.v=1; store.set('roomVisit', o); if(come) this._gt=setTimeout(()=>{ if(room.isConnected && !room.querySelector('.hr-nook,.hr-view:not([hidden])')) this.foxIn(room); }, 2500); },
  foxAt(L){ const h=L.form==='narrow2' ? 250 : 230, cx=L.form==='narrow2' ? 440 : 590, by=L.H-8; return {x:cx-h*.45, y:by-h, w:h*.9, h}; },
  foxDraw(pose){ const G=this.guest, c=G && G.cv; if(!c || !c.isConnected) return; const W=c.clientWidth||100, H=c.clientHeight||120, d=Math.min(2, devicePixelRatio||1); c.width=W*d; c.height=H*d; const x=c.getContext('2d'); x.setTransform(d,0,0,d,0,0); G.b.dataset.pose=pose; try{ EnFig.draw(x, 'fox', {x:W/2, y:H*.98, h:H*.84, facing:1, pose, t:.4, st:{bn:99}}); }catch(e){} },
  /* lời cáo nói hiện cạnh cáo, xong thì bong bóng về chỗ gấu */
  foxSay(L){ const G=this.guest; if(!G || !this.bub) return; const r=this.foxAt(this.L); this.bub.style.left=Math.min(54, r.x/this.L.W*100)+'%'; this.bub.style.bottom=(100-r.y/this.L.H*100+1)+'%'; say([L[0], {lang:'en', text:L[1]}]); clearTimeout(this._gs); this._gs=setTimeout(()=>{ if(this.bub && this.bub.isConnected) this.bearSpot(false); }, 6000); },
  foxIn(room){ if(this.guest) return; const b=this.btn('hr-fox'+(isCalm() ? '' : ' hr-in'), this.lbl('Bạn cáo','fox'), ()=>{ sfx.tap(); this.foxAsk(room); }), c=el('canvas'); b.appendChild(c); this.pos(b, this.foxAt(this.L), this.L); b.style.zIndex='62'; room.appendChild(b); this.cvs.push(c); this.guest={b, cv:c, k:''}; room.classList.add('hr-guest');   // cáo đang đi vào: cá thứ hai tạm đứng yên, luôn ≤ 2 vật động
    this.foxDraw('walk'); this._g1=setTimeout(()=>{ room.classList.remove('hr-guest'); b.classList.remove('hr-in'); this.foxDraw('sit'); this.foxSay(ROOM_GUEST.hi); }, isCalm() ? 50 : 1250); this._g2=setTimeout(()=>this.foxOut(room), 120000); },
  foxAsk(room){ const G=this.guest; if(!G || G.out) return; if(!G.k){ const L=['feed','tea']; if(this.it.bear.dataset.spot!=='bed') L.push('nap'); if(room.querySelector('.hr-frame.hr-art')) L.push('art'); G.k=pick(L); if(G.k==='tea') this.foxTea(room); } if(!G.ok) this.foxDraw('wave'); this.foxSay(G.ok ? ROOM_GUEST[G.k].yes : ROOM_GUEST[G.k].ask); },
  foxTea(room){ const G=this.guest, r=this.foxAt(this.L), t=this.btn('hr-tea', this.lbl('Tách trà','cup of tea'), ()=>{ sfx.pop(); animateOnce(t, 'hr-wig'); this.did('tea'); }); t.innerHTML='<span>🍵</span>'; this.pos(t, {x:r.x+r.w, y:r.y+r.h-120, w:110, h:110}, this.L); t.style.zIndex='62'; room.appendChild(t); G.tea=t; },
  /* bé làm đúng trò cáo rủ: cáo vỗ tay và nói một câu tả việc vừa xảy ra. Trả về true thì món đó không đọc tên nữa */
  did(k){ const G=this.guest; if(!G || G.k!==k || G.ok || G.out) return false; G.ok=true; this.foxDraw('clap'); if(k==='feed' && this.tankbox){ for(let i=0;i<5;i++){ const f=el('i','hr-crumb'); f.style.left=(25+i*12)+'%'; f.style.animationDelay=(i*.12)+'s'; this.tankbox.appendChild(f); setTimeout(()=>f.remove(), 2600); } } this.foxSay(ROOM_GUEST[k].yes); setTimeout(()=>{ if(this.guest===G && !G.out) this.foxDraw('sit'); }, 2500); return true; },
  foxOut(room){ const G=this.guest; if(!G || G.out) return; G.out=true; if(G.tea) G.tea.remove(); if(!room.isConnected){ this.guest=null; return; } this.foxDraw('wave'); if(!room.querySelector('.hr-nook,.hr-deco,.hr-view:not([hidden])')) this.foxSay(ROOM_GUEST.bye);
    this._g3=setTimeout(()=>{ G.b.classList.add('hr-out'); setTimeout(()=>{ G.b.remove(); this.cvs=this.cvs.filter(c=>c!==G.cv); G.cv.width=G.cv.height=0; if(this.guest===G) this.guest=null; }, isCalm() ? 0 : 1250); }, 1800); },
  foxFree(){ clearTimeout(this._bt); [this._gt, this._gs, this._g1, this._g2, this._g3].forEach(clearTimeout); this.guest=null; }
});
