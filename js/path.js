'use strict';
/* =========================================================
   ▶️ HỌC TIẾP – app chọn hộ bé bài vừa sức (bé khỏi phải chọn)
   Thứ tự ưu tiên: (1) học liền 2 bài → 1 trò nghỉ; (2) môn có câu tới hạn ôn;
   (3) chủ đề bé hay sai 14 ngày qua; (4) môn lâu chưa học nhất, mở chủ đề đầu tiên chưa vững.
   Không ngẫu nhiên: dòng xem trước dưới nút luôn khớp với bài sẽ mở.
   TỰ ĐIỀU CHỈNH (bản 72) theo tỉ lệ ĐÚNG NGAY LẦN ĐẦU của từng chủ đề trong 30 ngày (sổ ôn chỉ ghi lần trả lời đầu của mỗi câu):
     · 4 câu đầu đúng cả → vững luôn, sang chủ đề kế (bé giỏi không phải làm lại bài dễ);
     · từ 6 câu, đúng ≥ 90% → vững;   · đúng 75–90% → vừa sức, luyện đủ 12 câu thì vững;
     · từ 6 câu mà đúng < 75% → "cần luyện lại": hôm sau gặp lại chủ đề này trước khi đi tiếp.
   Các ngưỡng 75% / 90% là suy ra từ báo cáo nghiên cứu, chưa đo trên bé thật → để thành tham số (BAND_LOW, BAND_HIGH…) cho dễ chỉnh.
   Trạng thái lưu riêng từng bé ở store 'path': {day, run (số bài học liền), last (trò vừa mở), done {chủ đề đã luyện hôm nay}}
   ========================================================= */
const PATH_BANKS = {math:'MATH', viet:'VIET', english:'ENG', science:'SCI'};   // môn theo lớp → tên ngân hàng câu hỏi
const Path = {
  esc:s=>String(s).replace(/[&<>"']/g, c=>'&#'+c.charCodeAt(0)+';'),   // tên chủ đề có thể đến từ dữ liệu đã lưu
  _tok:0,           // đổi khi bé bấm chỗ khác trong lúc gấu đang dẫn → huỷ việc mở bài
  cancel(){ this._tok++; this.busy=false; },
  active:false,     // trò đang mở là do nút Học tiếp mở → rương cuối lượt có "Bài tiếp theo"
  busy:false,       // đang đọc lời dẫn, chưa mở trò (chặn bấm đúp)
  SOLID_N:6, RUN:2, FAST_N:4, BAND_LOW:0.75, BAND_HIGH:0.9, BAND_N:12,
  /* bản 82: bé tự chọn mức (nghiên cứu 2025: tự chọn mức không thua máy tự chỉnh). 'easy' 🐢 ôn chủ đề đã vững · 'mid' 🐰 như cũ · 'hard' 🦁 đi trước một chủ đề */
  MODES:['easy','mid','hard'],
  mode(){ const m=store.get('pathMode','mid'); return this.MODES.includes(m) ? m : 'mid'; },
  setMode(m){ if(this.MODES.includes(m)) store.set('pathMode', m); },
  /* mức của một chủ đề theo [đúng, sai] lần đầu: 'new' chưa làm · 'learning' đang học · 'hard' cần luyện lại · 'solid' đã vững */
  level(ok, bad){
    ok=+ok||0; bad=+bad||0; const n=ok+bad; if(!n) return 'new';
    const rate=ok/n;
    if((n>=this.FAST_N && bad===0) || (n>=this.SOLID_N && rate>=this.BAND_HIGH) || (n>=this.BAND_N && rate>=this.BAND_LOW)) return 'solid';
    return n>=this.SOLID_N && rate<this.BAND_LOW ? 'hard' : 'learning';
  },
  _cache:{},
  _bank(game){
    switch(game){
      case 'math':    return typeof MATH!=='undefined' ? MATH : null;
      case 'viet':    return typeof VIET!=='undefined' ? VIET : null;
      case 'english': return typeof ENG!=='undefined' ? ENG : null;
      case 'science': return typeof SCI!=='undefined' ? SCI : null;
    }
    return null;
  },
  /* lớp mà môn sẽ mở cho bé (giống gradeGame): đúng lớp, không có thì lớp gần nhất */
  grade(game){
    const bank=this._bank(game); if(!bank) return null;
    const grades=['mn',1,2,3,4,5,6,7,8,9,10,11,12].filter(g=>Array.isArray(bank[g]) && bank[g].length);
    if(!grades.length) return null;
    const want = settings.level==='mn' ? 'mn' : +settings.level;
    if(grades.includes(want)) return want;
    const nums=grades.filter(g=>g!=='mn');
    if(want==='mn' || !nums.length) return grades[0];
    return nums.reduce((b,g)=>Math.abs(g-want)<Math.abs(b-want)?g:b);
  },
  /* chủ đề của lớp theo thứ tự chương trình + đúng/sai 30 ngày + đã vững chưa */
  topics(game){
    const bank=this._bank(game), grade=this.grade(game); if(!bank || grade===null) return [];
    const ck=game+':'+grade+':'+LANG;
    let names=this._cache[ck];
    if(!names){
      names=[];
      for(const gen of bank[grade]){
        for(let i=0;i<9;i++){ let t=null; try{ t=T(gen(i).topic); }catch(e){ break; } if(typeof t==='string' && t && !names.includes(t)) names.push(t); }
      }
      this._cache[ck]=names;
    }
    const stats=Review.topicStats(game+':'+grade);
    return names.map(topic=>{ const [ok,bad]=stats[topic] || [0,0], level=this.level(ok,bad); return {topic, ok, bad, level, rate: ok+bad ? ok/(ok+bad) : null, solid: level==='solid'}; });
  },
  state(){
    const s=store.get('path', null), today=todayKey();
    const okObj = s && typeof s==='object' && !Array.isArray(s);
    const last = okObj && typeof s.last==='string' ? s.last : null;
    if(!okObj || s.day!==today) return {day:today, run:0, last, done:{}};
    return {day:today, run:Number.isInteger(s.run) && s.run>0 ? s.run : 0, last, done: s.done && typeof s.done==='object' && !Array.isArray(s.done) ? s.done : {}};
  },
  plan(){
    const avail=fitGames(), L=homeLayout(), st=this.state(), lp=homeLastPlayed();   // KL1: Học tiếp chỉ GỢI Ý trò hợp lớp (bé vẫn mở được mọi trò)
    const inDoors=f=>L.filter(f).flatMap(d=>d.ids).filter(id=>avail.includes(id));
    const learnAll=inDoors(d=>d.quest==='learn'), restAll=inDoors(d=>d.quest!=='learn');
    const fresh=ids=>{ const a=ids.filter(id=>id!==st.last); return a.length ? a : ids; };       // không lặp trò vừa mở (trừ khi chỉ còn 1 trò)
    const oldest=ids=>ids.map((id,i)=>[id,i]).sort((a,b)=>(+lp[a[0]]||0)-(+lp[b[0]]||0) || a[1]-b[1]).map(x=>x[0]);
    const learn=oldest(fresh(learnAll)), rest=oldest(fresh(restAll));
    const nm=id=>[GAMES[id].vi, GAMES[id].en];
    if(!learnAll.length) return null;   // không còn trò học: không có bài (nút ẩn)
    const brk=()=>{ const g=rest[0], n=nm(g); return {game:g, topic:null, kind:'break', why:[`Nghỉ một chút, mình chơi ${n[0]} nhé!`, `Break time! Let's play ${n[1]}!`]}; };
    // 1. giờ nghỉ
    if(st.run>=this.RUN && rest.length) return brk();
    // 2. câu tới hạn ôn
    for(const g of learn){ const gr=this.grade(g); if(gr===null) continue;
      if(Review.due(g+':'+gr).length){ const n=nm(g); return {game:g, topic:null, kind:'review', why:[`Mình ôn lại ${n[0]} nhé!`, `Let's review ${n[1]}!`]}; } }
    const mode=this.mode();
    // 3. chủ đề yếu (bé chọn 🐢 Dễ thì không kéo về chủ đề đang sai)
    if(mode!=='easy') for(const w of Review.weak()){
      if(!learn.includes(w.game) || String(this.grade(w.game))!==String(w.grade)) continue;
      if(w.bad<3 || w.bad<w.ok || st.done[w.id+'|'+w.topic]===st.day) continue;
      return {game:w.game, topic:w.topic, kind:'weak', why:[`Mình luyện thêm ${w.topic} nhé!`, `Let's practise ${w.topic}!`]};
    }
    // GC4a (bản 246): mầm non – 14 ngày qua chơi cờ số (🏎️ hai người với cáo) dưới 4 buổi thì gợi ý cờ số trước (hôm nay chơi rồi thì thôi)
    if(typeof NumBoard!=='undefined' && GAMES.race && settings.enabled && settings.enabled.race!==false && typeof levelNum==='function' && levelNum()===0
       && st.last!=='race' && !NumBoard.today() && NumBoard.recent(14).days<4) return {game:'race', topic:null, kind:'numboard', why:['Mình đua xe đếm số với bạn cáo nhé!', 'Let\'s race and count with Fox!']};
    // 4. đi tiếp lộ trình
    const g=learn[0], n=nm(g), gr=this.grade(g), open=this.topics(g).filter(t=>!t.solid);
    // chủ đề chưa vững đầu tiên; hôm nay luyện rồi thì sang chủ đề chưa vững kế tiếp (bé đang yếu không gặp mãi một chủ đề)
    const notToday=t=>st.done[g+':'+gr+'|'+t.topic]!==st.day, openT=open.filter(notToday);
    let next=openT[0] || open[0];
    if(mode==='hard' && openT.length>1) next=openT[1];   // 🦁 thử thách: đi trước một chủ đề
    if(mode==='easy'){ const solid=this.topics(g).filter(t=>t.solid && notToday(t)); if(solid.length){ const t=solid[solid.length-1], tp=t.topic;   // 🐢 dễ: ôn chủ đề vừa vững gần nhất
      return {game:g, topic:tp, kind:'path', mode, again:false, why:[`Mình ôn ${n[0]}: ${tp} cho vui nhé!`, `Let's warm up with ${n[1]}: ${tp}!`]}; } }
    const topic=next ? next.topic : null;
    const again=!!next && next.level==='hard';   // chủ đề bé đang đúng dưới ngưỡng: nói rõ là luyện lại
    if(mode==='hard' && topic && !again) return {game:g, topic, kind:'path', mode, again, why:[`Thử thách nhé! Mình học ${n[0]}: ${topic}!`, `Challenge time! ${n[1]}: ${topic}!`]};
    return {game:g, topic, kind:'path', again, why: !topic ? [`Mình học ${n[0]} nhé!`, `Let's learn ${n[1]}!`]
      : again ? [`Mình luyện lại ${n[0]}: ${topic} cho vững nhé!`, `Let's practise ${n[1]}: ${topic} again!`] : [`Mình học ${n[0]}: ${topic} nhé!`, `Let's learn ${n[1]}: ${topic}!`]};
  },
  /* mở bài tiếp theo. speak=true: gấu đọc lời dẫn xong (tối đa ~2,5 giây) rồi mới mở */
  go(speak){
    if(this.busy) return;
    const p=this.plan(); if(!p) return;
    const open=()=>{
      const st=this.state();
      st.run = p.kind==='break' ? 0 : st.run+1; st.last=p.game;
      const gr=this.grade(p.game);
      if(p.topic && gr!==null){ st.done[p.game+':'+gr+'|'+p.topic]=st.day; Review.focus={id:p.game+':'+gr, topic:p.topic}; }
      store.set('path', st);
      openGame(p.game); this.active=true;
    };
    if(!speak){ open(); return; }
    this.busy=true; const s=session, tok=++this._tok;
    // bé bấm bất cứ chỗ nào khác trong lúc chờ (cửa, lớp, ngôn ngữ, sổ sticker…) → thôi không mở bài nữa
    const stop=()=>{ if(this._tok===tok) this.cancel(); };
    setTimeout(()=>document.addEventListener('click', stop, {capture:true, once:true}), 0);
    Promise.race([Promise.resolve(say(tr(p.why[0], p.why[1]))).catch(()=>{}), new Promise(r=>setTimeout(r, 2600))])
      .then(()=>{ document.removeEventListener('click', stop, {capture:true});
        if(this._tok!==tok) return;
        this.busy=false; if(session===s && availGames().includes(p.game)) open(); });
  }
};
