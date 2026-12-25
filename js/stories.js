'use strict';
/* =========================================================
   TRUYỆN CỔ TÍCH CÓ GIỌNG ĐỌC
   STORIES: {id, ic, vi, en, color, pages:[{bg, pic:[[emoji,x%,y%,scale]], vi, en}]}
   Nội dung nằm ở js/stories-vn.js, js/stories-world.js
   ========================================================= */
const STORIES = [];
const STORY_BG = {
  sky:     'linear-gradient(#8fd3ff,#d8f1ff 70%,#bfe8a8 70%)',
  field:   'linear-gradient(#9ad8ff,#e2f5ff 55%,#9ed36a 55%,#7cbf4b)',
  forest:  'linear-gradient(#a6dcb0,#d9f2d0 55%,#5f9e4f 55%,#3f7d3a)',
  sea:     'linear-gradient(#8fd3ff,#d6f0ff 45%,#4fb3e8 45%,#1f78c1)',
  night:   'linear-gradient(#1a2350,#3a3f8f 70%,#2b4a3a 70%)',
  palace:  'linear-gradient(#ffd6e8,#fff0f6 60%,#f3c58a 60%,#e3a85f)',
  home:    'linear-gradient(#ffe8c4,#fff6e6 62%,#c9965c 62%,#a87542)',
  garden:  'linear-gradient(#bde8ff,#eaf8ff 55%,#a8e08a 55%,#7cc35a)',
  mountain:'linear-gradient(#a7d8ff,#e0f2ff 50%,#9bb48f 50%,#6f8f62)',
  river:   'linear-gradient(#9ad8ff,#e2f5ff 50%,#8fce6a 50%,#8fce6a 62%,#4aa8e0 62%,#2f86c8)'
};
const STORY_GROUPS = [
  {id:'vn',       ic:'🇻🇳', vi:'Truyện Việt Nam', en:'Vietnamese tales'},
  {id:'princess', ic:'👸', vi:'Công chúa',       en:'Princess tales'},
  {id:'world',    ic:'🌍', vi:'Truyện thế giới', en:'World tales'}
];
const storyDone = () => store.get('storiesRead', {});
/* storyVan (vần của một tiếng) chuyển sang js/vi-seq.js (bản 231), dùng chung viParse */

function startStories(stage, opt={}){
  stage.innerHTML='';
  const bed=!!opt.bedtime;
  let sgrp=store.get('storyGrp','vn'), cur=null, pg=0, auto=bed||store.get('storyAuto', true), gen=0;
  // bản 170: giờ đi ngủ kể nối nhiều truyện (bố mẹ chọn số truyện, mặc định 3) rồi mới sang nhạc ru
  const bedN=bedStoryCount(), bedRead=[]; let bedEn=false, glossOn=false;   // bản 181: bedEn = đã kể truyện tiếng Anh hôm nay; glossOn = đang hiện nghĩa tiếng Việt
  const root=el('div','stories'+(bed?' bedtime':'')); stage.appendChild(root);

  function shelf(){
    if(typeof StoryAsk!=='undefined') StoryAsk.reset();
    StoryTell.quiet(); gen++; if(bed) BedDark.end(); stopSpeech(); wordsOff(); cur=null; root.innerHTML='';
    const done=storyDone(), grid=el('div','sgrid'), tabs=el('div','ggroups');
    const grps=STORY_GROUPS.filter(G=>STORIES.some(s=>(s.grp||'world')===G.id));
    const RS=!bed && typeof ReadSelf==='object' ? ReadSelf : null, own=RS && RS.TABS.some(t=>t[0]===sgrp);   // TD1 (bản 313): 📖 Bé tự đọc, 🧺 Tủ sách của bé
    if(!own && !grps.some(G=>G.id===sgrp)) sgrp=grps.length?grps[0].id:'world';
    grps.forEach(G=>{ const n=STORIES.filter(s=>(s.grp||'world')===G.id).length;
      const b=el('button','gbtn'+(G.id===sgrp?' on':''),`${G.ic} ${tr(G.vi,G.en)} <small>${n}</small>`);
      b.onclick=()=>{ sgrp=G.id; store.set('storyGrp',sgrp); sfx.tap(); say(tr(G.vi,G.en)); shelf(); }; tabs.appendChild(b); });
    if(RS) RS.TABS.forEach(([id,ic,vi,en])=>{ const b=el('button','gbtn rsf-tab'+(id===sgrp?' on':''),`${ic} ${tr(vi,en)}`); b.dataset.id=id; b.onclick=()=>{ sgrp=id; store.set('storyGrp',sgrp); sfx.tap(); say(tr(vi,en)); shelf(); }; tabs.appendChild(b); });
    if(own){ root.append(el('div','word','📖 '+tr('Chọn truyện','Pick a story')), tabs, RS.shelf(sgrp, (s,bi,vb)=>{ gen++; stopSpeech(); (vb==='rr' ? ViReread : vb ? ViBook : bi ? BiRead : RS).read(root, s, shelf); })); const on=tabs.querySelector('.gbtn.on'); if(on) tabs.scrollLeft=on.offsetLeft-tabs.offsetLeft-20; return; }
    STORIES.filter(s=>(s.grp||'world')===sgrp).forEach(s=>{
      const b=el('button','scard',`<span class="sic">${s.ic}</span><span class="sn">${tr(s.vi,s.en)}</span><small>${s.pages.length} ${tr('trang','pages')}</small>${done[s.id]?'<span class="sdone">⭐</span>':''}`);
      b.style.background=s.color||'#90caf9';
      b.onclick=()=>{ sfx.boing(); open(s); };
      grid.appendChild(b);
    });
    if(bed){
      const rnd=el('button','gbtn bedrnd','🎲 '+tr('Chọn giúp bé','Pick one for me'));
      rnd.onclick=()=>{ sfx.boing(); open(pick(STORIES.filter(s=>(s.grp||'world')===sgrp))); };
      const left=Math.max(1, bedN-bedRead.length);
      root.append(el('div','word','🌙 '+(bedRead.length ? tr(`Bé chọn truyện tiếp nhé (còn ${left} truyện)`,`Pick the next story (${left} left)`) : bedN>1 ? tr(`Chọn truyện đầu tiên – mình kể ${bedN} truyện rồi nghe nhạc ru`,`Pick the first story – ${bedN} stories, then a lullaby`) : tr('Chọn một truyện trước khi ngủ','Pick a bedtime story'))), tabs, rnd, grid); { const es=!bedRead.length && EveSteps.strip(); if(es) root.prepend(es); }
    } else root.append(el('div','word','📖 '+tr('Chọn truyện','Pick a story')), tabs, grid);
  }

  let vcue=null;     // VT1 (bản 290): câu gấu gợi 1 từ trước trang đầu, mỗi lần mở truyện nói một lần
  let hello=false, joined=false;   // KE1 (bản 384): lời mời nghe kể và lời rủ nói cùng, mỗi thứ một lần mỗi lần mở truyện
  let asked=false;   // bản 87: mỗi lần đọc một truyện, gấu hỏi tối đa một câu giữa truyện
  /* GN1: màn không tối (bố mẹ chọn) thì mở Âm nhạc như cũ; còn lại nhạc ru chạy ngay trên màn tối */
  function lullaby(){ gen++; cur=null; if(BedDark.mode()==='off' && !BedDark.want){ window.__bedtimeMusic=true; openGame('music'); } else BedLull.start(root); }
  function open(s){ if(bed) BedDark.begin(); cur=s; pg=0; asked=false; joined=false; hello=!bed && StoryTell.on(s) && s.grp!=='enworld'; vcue=!bed && typeof ViVocab==='object' ? ViVocab.cue(s) : null; if(typeof StoryAsk!=='undefined') StoryAsk.reset(); root.innerHTML=''; build(); show(); }

  let scene, text, num, bPlay, bAuto, bRec, bHear, bGl, bFol, readN=0;
  /* GC2 (bản 222): 👆 ĐỌC CHỈ CHỮ – đọc từng tiếng/từ một, tiếng nào đang đọc sáng lên. Tốc độ tự nhiên mỗi tiếng, chậm nhờ khoảng nghỉ:
     tiếng Việt lượt đầu của trang cho mầm non – lớp 1: nghỉ 1,3 giây sau mỗi tiếng (~35 tiếng/phút); lượt sau và lớp 2–5 theo chuẩn của lớp
     (lớp 1 ≈ 50, 2 ≈ 65, 3 ≈ 75, 4 ≈ 85, 5 ≈ 95 tiếng/phút). Tiếng Anh: mầm non 60, lớp 1 70, lớp 2 95, lớp 3+ 110 từ/phút. Bật/tắt bằng nút 👆, lưu theo bé (giờ đi ngủ không dùng) */
  const FOLLOW={vi:[50, 50, 65, 75, 85, 95], en:[60, 70, 95, 110]}, FIRST_GAP=1300;
  const follow=()=>!opt.bedtime && !!store.get('readFollow', false);
  const followSlot=(EN, first)=>{ const lv=typeof levelNum==='function' ? levelNum() : 0;
    if(!EN && first && lv<=1) return {gap:FIRST_GAP};
    const T=EN ? FOLLOW.en : FOLLOW.vi, n=T[Math.min(lv, T.length-1)] || (EN ? 110 : 110); return {slot:Math.round(60000/n)}; };
  function build(){
    const book=el('div','sbook'); scene=el('div','sscene'); text=el('div','stext'); num=el('span','snum');
    const bar=el('div','sbar');
    const bBack=el('button','pbtn','📚'), bPrev=el('button','pbtn','⬅️'), bNext=el('button','pbtn','➡️');
    bPlay=el('button','pbtn','🔊'); bAuto=el('button','pbtn sauto','');
    const setAuto=()=>{ bAuto.textContent = auto ? '▶️ '+tr('Tự lật','Auto') : '✋ '+tr('Tự bấm','Manual'); bAuto.classList.toggle('on',auto); };
    bAuto.onclick=()=>{ auto=!auto; store.set('storyAuto',auto); setAuto(); sfx.tap(); if(auto) read(); }; setAuto();
    bBack.onclick=()=>{ sfx.tap(); if(opt.back){ StoryTell.quiet(); gen++; stopSpeech(); wordsOff(); opt.back(); } else shelf(); };
    bPrev.onclick=()=>{ if(pg>0){ pg--; sfx.whoosh(); show(); } };
    bNext.onclick=()=>next();
    bPlay.onclick=()=>read();
    scene.onclick=()=>read();
    // vuốt trái/phải để lật trang
    let sx=null; scene.addEventListener('pointerdown',e=>{ sx=e.clientX; });
    scene.addEventListener('pointerup',e=>{ if(sx==null) return; const dx=e.clientX-sx; sx=null;
      if(dx<-60) next(); else if(dx>60 && pg>0){ pg--; sfx.whoosh(); show(); } });
    // 🎤 truyện cười, đồng dao: bé thu giọng mình đọc trang này, 🎧 nghe lại (js/kidrec.js)
    bRec=el('button','pbtn srec','🎤'); bHear=el('button','pbtn shear','🎧');
    bRec.setAttribute('aria-label', tr('Bé thu giọng đọc trang này','Record yourself reading')); bHear.setAttribute('aria-label', tr('Nghe giọng bé','Listen to yourself'));
    bRec.onclick=async()=>{
      if(KidRec.rec){ KidRec.stop(); return; }
      gen++; stopSpeech(); wordsOff(); text.classList.remove('reading'); text.querySelectorAll('.ssent').forEach(x=>x.classList.remove('on'));
      const s=cur, p=pg;
      const ok=await KidRec.start(s.id, p, saved=>{ bRec.classList.remove('rec'); bRec.textContent='🎤';
        if(saved && cur===s && pg===p){ bHear.hidden=false; sfx.good(); say(tr('Giọng bé hay quá! Chạm tai nghe để nghe lại nhé!','Lovely! Tap the headphones to listen!')); } });
      if(ok){ bRec.classList.add('rec'); bRec.textContent='⏹'; sfx.tap(); }
      else say(tr('Máy này chưa cho thu âm, bố mẹ giúp bé nhé.','Recording is not available on this device.'));
    };
    bHear.onclick=()=>{ if(!cur) return; gen++; wordsOff(); sfx.tap(); KidRec.play(cur.id, pg); };
    bGl=el('button','pbtn sglb','🇻🇳'); bGl.setAttribute('aria-label', tr('Xem nghĩa tiếng Việt','Vietnamese meaning')); bGl.onclick=e=>{ e.stopPropagation(); glossOn=!glossOn; sfx.tap(); bGl.classList.toggle('on', glossOn); const g=text.querySelector('.sgloss'); if(g) g.hidden=!glossOn; };
    bFol=el('button','pbtn sfol','👆'); bFol.setAttribute('aria-label', tr('Đọc chỉ chữ – từng tiếng một','Follow along – word by word'));
    bFol.classList.toggle('on', follow()); bFol.hidden=!!opt.bedtime;
    bFol.onclick=e=>{ e.stopPropagation(); store.set('readFollow', !follow()); bFol.classList.toggle('on', follow()); sfx.tap(); readN=0; read(); };
    bar.append(bBack,bPrev,num,bNext,bPlay,bFol,bAuto,bRec,bHear,bGl);
    if(bed){ const m=el('button','pbtn sdark','🌙'); m.setAttribute('aria-label', tr('Tắt màn, chỉ nghe','Dark screen, just listen')); m.onclick=()=>{ sfx.tap(); BedDark.seen=true; BedDark.dark(); }; bar.appendChild(m); }
    book.append(scene,text); root.append(book,bar);
  }

  function fit(){ if(scene) scene.style.setProperty('--sh', scene.clientHeight+'px'); }
  window.addEventListener('resize', fit);
  function next(){
    if(!cur) return;   // vừa hết truyện (đang chúc ngủ ngon / sang truyện tiếp) mà bé bấm ➡️
    if(pg<cur.pages.length-1){
      if(typeof StoryAsk!=='undefined'){
        if(StoryAsk.open) StoryAsk.close();                                   // đang hỏi mà bấm ➡️: bỏ qua, sang trang
        else if(!asked && !bed && StoryAsk.want(cur, pg)){ asked=true; gen++; stopSpeech(); wordsOff(); text.classList.remove('reading');
          const s=cur, p=pg; StoryAsk.show(s, ()=>{ if(cur===s && pg===p){ pg++; sfx.whoosh(); show(); } }); return; }
      }
      pg++; sfx.whoosh(); show(); }
    else finish();
  }
  function finish(){
    StoryTell.quiet(); gen++; const d=storyDone(); d[cur.id]=(d[cur.id]||0)+1; store.set('storiesRead',d);
    store.set('lastStory', cur.id); store.set('lastStoryAt', Date.now());
    { const L=(store.get('storyLast', [])||[]).filter(id=>id!==cur.id); L.unshift(cur.id); store.set('storyLast', L.slice(0, 6)); }   // bản 233: giá sách Nhà của bé lấy truyện đọc gần nhất   // bản 174: thẻ 📖 Bé kể lại trong Studio lấy 3 tranh của truyện vừa nghe
    if(typeof Metrics!=='undefined') Metrics.mark();   // hết truyện: chỗ dừng tự nhiên
    if(typeof addStar==='function') addStar();
    if(typeof markToday==='function') markToday('stories');
    const s=cur;
    if(bed){ // giờ đi ngủ: hết truyện → còn lượt thì kể truyện tiếp, hết lượt thì chúc ngủ ngon → nhạc ru có hẹn giờ
      cur=null; bedRead.push(s.id);
      if(BedDark.limit) bedEn=true;   // hết giờ chơi: kể nốt truyện này rồi sang nhạc ru
      if(s.grp==='enworld'){ if(typeof EnBed==='object') EnBed.told(s.enTopic); }
      else if(bedRead.length<bedN && !BedDark.limit){ const nx=bedNext(s); if(nx) return bedBetween(nx); }
      if(!bedEn && s.grp!=='enworld' && typeof EnBed==='object' && EnBed.on()){ const nx=EnBed.story(); if(nx){ bedEn=true; return bedBetween(nx); } }   // bản 181: 🌙 truyện tiếng Anh hôm nay – ngay trước nhạc ru
      afterSay(tr('Hết truyện rồi. Giờ mình nghe nhạc ru và ngủ ngon nhé!','The end. Now let\'s listen to a lullaby and go to sleep!'), ()=>lullaby());
      return;
    }
    const qs=(typeof STORY_QUIZ!=='undefined' && STORY_QUIZ[s.id])||[];
    if(qs.length && !opt.noQuiz) return storyQuiz(s, qs, 0, 0);
    endPop(s);
  }
  /* câu hỏi sau truyện: chọn hình */
  // truyện kể tiếp: cùng nhóm, chưa kể tối nay, ưu tiên truyện bé ít nghe; hết thì lấy nhóm khác
  function bedNext(s){
    const done=storyDone(), fresh=x=>x.id!==s.id && !bedRead.includes(x.id), same=STORIES.filter(x=>fresh(x) && (x.grp||'world')===(s.grp||'world'));
    const pool=same.length ? same : STORIES.filter(fresh); if(!pool.length) return null;
    const least=Math.min(...pool.map(x=>done[x.id]||0)); return pick(pool.filter(x=>(done[x.id]||0)===least));
  }
  // giữa hai truyện: thẻ nhỏ báo truyện tiếp, tự kể tiếp sau lời báo; bé chạm 🎵 thì nghe nhạc ru luôn
  function bedBetween(nx){
    const my=++gen; root.innerHTML=''; BedDark.page(bedRead.length);
    const c=el('div','bednext'), n=bedRead.length+1;
    const EW=nx.grp==='enworld';
    c.append(el('div','bnic', nx.ic), el('div','bnt', EW ? '🌙 '+tr('Truyện tiếng Anh hôm nay','Today\'s English story') : tr(`Truyện thứ ${n}/${bedN}`,`Story ${n} of ${bedN}`)), el('div','bnn', EW ? nx.en : tr(nx.vi, nx.en)));
    const go=el('button','btn bngo', '▶️ '+tr('Nghe tiếp','Keep going')), music=el('button','btn bnmus', '🎵 '+tr('Nghe nhạc ru luôn','Lullaby now'));
    let left=false; const toMusic=()=>{ left=true; lullaby(); }, next=()=>{ if(left || gen!==my || !root.isConnected) return; left=true; open(nx); };
    go.onclick=()=>{ sfx.tap(); next(); }; music.onclick=()=>{ sfx.tap(); stopSpeech(); toMusic(); };
    const row=el('div','bnrow'); row.append(go, music); c.appendChild(row); root.appendChild(c);
    afterSay(EW ? tr('Giờ mình nghe truyện tiếng Anh hôm nay nhé.','Now today\'s English story.') : tr(`Mình nghe tiếp truyện ${nx.vi} nhé.`,`Next story: ${nx.en}.`), ()=>setTimeout(next, 1500));
  }
  function storyQuiz(s, qs, i, ok){
    if(i>=qs.length) return endPop(s);   // bản 213: hết câu hỏi → trang cuối của truyện, không rương
    const q=qs[i];
    /* bản 213: câu hỏi là một trang của truyện (trong khu chơi), không phủ toàn màn */
    gen++; root.innerHTML=''; const ov=el('div','sqpage squiz'), c=el('div','card send');
    c.append(el('div','sqnum',`${tr('Câu hỏi','Question')} ${i+1}/${qs.length}`), el('div','word', q.sayEn ? `${tr(q.vi,'Listen and pick:')} <b class="sqen">🔊 ${q.sayEn}</b>` : tr(q.vi,q.en)));
    const ch=el('div','sqch'); let tried=false, answered=false;
    /* DH2: đáp án có hình và chữ (q.t): mầm non chạm lần đầu thì nghe đọc, chạm lần nữa mới là chọn; 🔊 riêng từng đáp án */
    let heard=-1; const T=q.t ? q.t.map(x=>tr(x[0],x[1])) : null, small=typeof levelNum==='function' && levelNum()<1; if(T) ch.classList.add('sqtx');
    q.a.forEach((a,j)=>{ const b=el('button','choice sqa',a); b.__ok=j===q.ok; if(T){ b.innerHTML=''; b.append(el('span','sqe',a), el('span','sqt',T[j])); }
      b.onclick=()=>{
        if(answered) return;
        if(T && small && heard!==j){ heard=j; sfx.tap(); ch.querySelectorAll('.sqa').forEach(x=>x.classList.toggle('sqhear', x===b)); say(T[j]); return; }
        if(j===q.ok){ answered=true; sfx.good(); burstAt(b,12); b.classList.add('right'); track(!tried, s.id+':'+i, tr(s.vi,s.en)+' – '+tr(q.vi,q.en), s.ic);
          if(!tried){ ok++; addStar(); }
          if(q.vi2){ c.querySelector('.word').textContent=tr(q.vi2,q.en2); }   // câu vì sao: Gấu nối thành câu đủ "vì … nên …"
          afterSay(q.vi2 ? [praise(tried ? 'retry' : 'now'), tr(q.vi2,q.en2)] : praise(tried ? 'retry' : 'now'), ()=>{ ov.remove(); storyQuiz(s, qs, i+1, ok); });
        } else { tried=true; sfx.tap(); b.classList.add('soft'); setTimeout(()=>{ b.classList.add('sqset'); b.classList.remove('soft'); },600); heard=-1; ch.querySelectorAll('.sqa').forEach(x=>x.classList.remove('sqhear')); if(q.pg!=null && s.pages[q.pg]) clue(); else say(tr('Mình nhớ lại câu chuyện rồi chọn nhé!','Let\'s think back to the story and choose!')); }
      }; if(T){ const w=el('div','sqopt'), sp=el('button','sqs','🔊'); sp.setAttribute('aria-label', tr('Nghe đáp án: ','Hear answer: ')+T[j]); sp.onclick=()=>{ if(!answered) say(T[j]); }; w.append(b, sp); ch.appendChild(w); } else ch.appendChild(b); });
    /* chưa đúng: hiện lại tranh trang có manh mối, đọc câu của trang đó, rồi bé chọn lại */
    function clue(){ const p=s.pages[q.pg]; let sc=c.querySelector('.sqclue');
      if(!sc){ sc=el('div','sqclue'); const v=el('div','sqscene'); v.style.background=STORY_BG[p.bg]||STORY_BG.sky; (p.pic||[]).forEach(([e,x,y,k])=>{ const n=el('span','sqp',e); n.style.left=x+'%'; n.style.top=y+'%'; n.style.setProperty('--k', .18*(k||1)); v.appendChild(n); });
        sc.append(v, el('div','sqpt', tr(p.vi,p.en))); sc.onclick=()=>{ if(!answered) say(tr(p.vi,p.en)); }; c.insertBefore(sc, c.firstChild); c.classList.add('has-clue'); }
      say([tr('Mình xem lại chỗ này nhé.','Let\'s look at this part again.'), tr(p.vi,p.en)]); }
    const qSay=()=> q.sayEn ? [tr(q.vi,'Listen and pick:'), {lang:'en', text:q.sayEn}] : tr(q.vi,q.en);
    const rep=el('button','pbtn','🔊'); rep.onclick=()=>say(qSay());
    c.append(ch, rep); ov.appendChild(c); root.appendChild(ov);
    { const lead=i===0?tr('Bé trả lời câu hỏi nhé! ','Let\'s answer some questions! '):''; const qs0=qSay(); say(Array.isArray(qs0) ? [lead+qs0[0], qs0[1]] : lead+qs0); }
  }
  /* bản 213: trang cuối của truyện (trong khu chơi, không popup): đọc lại / truyện khác; bé không chạm gì thì 2,5 giây sau lời "Hết truyện" tự về giá truyện.
     Có thẻ 💬 kể lại (Talk) thì chờ bé, không tự đi. */
  function endPop(s){
    const my=++gen; root.innerHTML='';
    const ov=el('div','sqpage storyend'), c=el('div','card send',`<div class="big">🎉📖</div><div class="word">${tr('Hết truyện!','The end!')}</div>`);
    let left=false, held=false; const leave=()=>{ if(left || my!==gen || !ov.isConnected) return; left=true; if(opt.back) opt.back(); else shelf(); };
    const again=el('button','btn',tr('🔁 Đọc lại','🔁 Read again')), back=el('button','btn',tr('📚 Truyện khác','📚 Another story'));
    again.onclick=()=>{ left=true; open(s); }; back.onclick=()=>{ leave(); };
    if(opt.back) back.textContent=tr('⬅️ Quay lại','⬅️ Back');
    const row=el('div','bnrow'); row.append(again,back); c.appendChild(row);
    let tc=null; const vw=!bed && typeof ViVocab==='object' && (storyDone()[s.id]||1)%2===1 ? ViVocab.forStory(s) : [];   // VT1: đọc lần lẻ thì thẻ từ, lần chẵn thì thẻ Talk (tối đa một thẻ)
    if(vw.length){ tc=ViVocab.card(s, vw); c.classList.add('vv-on'); c.appendChild(tc); } else if(typeof Talk!=='undefined'){ Talk.story=s; tc=Talk.card(); if(tc) c.appendChild(tc); }
    ov.appendChild(c); root.appendChild(ov);
    ov.addEventListener('pointerdown', ()=>{ held=true; }, {once:true});   // bé chạm vào trang: để bé tự chọn
    afterSay(tr('Hết truyện rồi! Con nghe trọn cả câu chuyện!','The end! You listened to the whole story!'), ()=>{ if(!tc) setTimeout(()=>{ if(!held) leave(); }, 2500); });
  }

  function show(){ readN=0;
    const p=cur.pages[pg]; fit();
    scene.style.background=STORY_BG[p.bg]||STORY_BG.sky;
    scene.innerHTML='';
    if(p.bg==='night') for(let i=0;i<14;i++){ const s=el('span','sstar','✦'); s.style.left=(Math.random()*100)+'%'; s.style.top=(Math.random()*55)+'%'; s.style.animationDelay=(Math.random()*2)+'s'; scene.appendChild(s); }
    (p.pic||[]).forEach(([e,x,y,k],i)=>{
      const s=el('span','sp',e); s.style.left=x+'%'; s.style.top=y+'%'; s.style.fontSize=`calc(var(--sh) * ${0.18*(k||1)})`;
      s.style.animationDelay=(i*0.12)+'s'; scene.appendChild(s);
    });
    // chữ chia theo câu để sáng lên khi đọc; chạm vào một từ để nghe từ đó
    text.innerHTML=''; text.classList.toggle('verse', !!p.verse);
    // đồng dao (verse): mỗi dòng thơ là một câu; chạm một tiếng thì các tiếng cùng vần trong trang đổi màu (nối với 🚂 Tàu vần)
    const EN=cur.lang==='en', full=EN ? p.en : tr(p.vi,p.en), parts=p.verse ? full.split('\n').map(s=>s.trim()).filter(Boolean) : splitSent(full);
    parts.forEach(sn=>{ const sp=el('span','ssent'+(p.verse?' sline':''));
      sn.split(/\s+/).forEach((w,i)=>{ if(i) sp.append(' '); const ws=el('span','swd',w);
        ws.onclick=e=>{ e.stopPropagation(); gen++; stopSpeech(); wordsOff(); animateOnce(ws,'pulse1'); Learn.force=true; const wd=w.replace(/[.,!?:;"“”]/g,''); Promise.resolve(EN ? say([{lang:'en', text:wd}]) : say(wd)).finally(()=>{ Learn.force=false; });   // GC2: chạm tiếng nào đọc riêng tiếng đó, chậm
          const all=[...text.querySelectorAll('.swd')]; all.forEach(x=>x.classList.remove('rhy'));
          if(p.verse && LANG!=='en' && !EN){ const v=storyVan(w), same=all.filter(x=>storyVan(x.textContent)===v); if(v && same.length>1) same.forEach(x=>x.classList.add('rhy')); } };
        sp.appendChild(ws); });
      text.append(sp,' '); });
    if(EN && LANG!=='en'){ const gl=el('div','sgloss', '🇻🇳 '+p.vi.replace(/\n/g,' ')); if(cur.glossTap) gl.hidden=!glossOn; text.appendChild(gl); }   // đồng dao tiếng Anh: nghĩa tiếng Việt nhỏ bên dưới; truyện Thế giới tiếng Anh: bé chạm 🇻🇳 mới hiện
    bGl.hidden=!(EN && cur.glossTap && LANG!=='en');
    { const tp=(cur.tips||[]).find(x=>x[0]===pg); if(tp){ const c=el('div','sparent', '👨‍👩‍👧 '+tp[1]); c.title=tr('Câu gợi cho bố mẹ','For parents'); scene.appendChild(c); } }   // bản 181: câu gợi tiếng Việt cho bố mẹ (không đọc to)
    if(cur.enTopic && typeof EnSeen==='object'){ const T=EN_TOPICS.find(x=>x.id===cur.enTopic); if(T) EnSeen.add(EnSeen.inText(T, p.en)); }
    num.textContent=(pg+1)+' / '+cur.pages.length;
    if(KidRec.rec) KidRec.stop();
    /* TA1: truyện Thế giới tiếng Anh (enworld) cũng cho bé thu giọng mình đọc theo */ { const own=cur.grp==='fun' || cur.grp==='rhyme' || cur.grp==='enrhyme' || cur.grp==='enworld'; bRec.hidden=!own || !Media.db; bHear.hidden=!own || !KidRec.url(cur.id, pg); }
    StoryTell.scene(p.bg, !bed && StoryTell.on(cur, p));
    animateOnce(scene,'pulse1'); if(bed) BedDark.page(bedRead.length);
    read();
  }

  /* từng tiếng sáng lên theo giọng đọc: ước lượng theo độ dài tiếng và tốc độ đọc; máy nào báo vị trí đang đọc (onboundary) thì bám theo đó */
  let wstop=null;
  function wordsOff(){ if(wstop){ wstop(); wstop=null; } }
  function wordsOn(sp){
    wordsOff();
    wstop=wordTimer([...sp.querySelectorAll('.swd')], settings.rate||1);   // HN3: js/aid.js – bám độ dài thật của câu khi đọc bằng giọng AI
  }

  async function read(){
    const my=++gen, p=cur && cur.pages[pg]; if(!p) return;
    if(pg===0 && (hello || vcue)){ const h=hello, v=vcue; hello=false; vcue=null;   // KE1: lời mời nghe kể, rồi câu gợi từ (VT1); mỗi lần mở truyện một lần
      const L=[h && !follow() && StoryTell.hello(cur, !!v), v].filter(Boolean); if(L.length){ await say(L); if(my!==gen) return; await nap(450); if(my!==gen) return; } }
    text.classList.add('reading');
    const ss=[...text.querySelectorAll('.ssent')], telling=!follow() && StoryTell.on(cur, p); let turn=1400;
    if(telling){ turn=await tell(my, p, ss); if(my!==gen) return; }
    else for(const sp of ss){
      if(my!==gen) break;
      ss.forEach(x=>x.classList.toggle('on', x===sp));
      if(follow()){ const EN=cur.lang==='en', P=followSlot(EN, readN===0), ws=[...sp.querySelectorAll('.swd')];
        for(const w of ws){ if(my!==gen) break; ws.forEach(x=>x.classList.toggle('now', x===w)); const t0=Date.now(), wd=w.textContent.replace(/[.,!?:;"“”]/g,'');
          if(wd) await say(EN ? [{lang:'en', text:wd}] : wd); if(my!==gen) break;
          await new Promise(r=>setTimeout(r, P.gap!=null ? P.gap : Math.max(120, P.slot-(Date.now()-t0)))); }
        ws.forEach(x=>x.classList.remove('now')); continue; }
      wordsOn(sp);
      await say(cur.lang==='en' ? [{lang:'en', text:sp.textContent}] : sp.textContent);
      if(my===gen) wordsOff();
    }
    ss.forEach(x=>x.classList.remove('on'));
    if(my!==gen) return;
    readN++;
    text.classList.remove('reading');
    if(typeof StoryAsk!=='undefined'){ await StoryAsk.after(cur); if(my!==gen) return; }
    if(auto){ await new Promise(r=>setTimeout(r,turn)); if(my===gen && cur) next(); }
  }
  /* KE1 (bản 384): kể một trang theo StoryTell.plan; trả về thời gian chờ trước khi lật trang */
  const nap=ms=>new Promise(r=>setTimeout(r, ms));
  async function tell(my, p, ss){
    const EN=cur.lang==='en', S=StoryTell.plan(ss.map(x=>x.textContent), {id:cur.id, pg, bed}), at={}; let cued=bed;
    for(let k=0;k<S.length;k++){ const x=S[k], sp=ss[x.i], ws=[...sp.querySelectorAll('.swd')], b=at[x.i]||0; at[x.i]=b+x.n;
      if(x.before){ await nap(x.before); if(my!==gen) return 0; }
      ss.forEach(y=>y.classList.toggle('on', y===sp)); wordsOff();
      const off=StoryTell.light(scene, x), wo=wordTimer(ws.slice(b, b+x.n), (settings.rate||1)/(x.tell ? x.tell.tempo : 1)); wstop=()=>{ wo(); off(); };
      const done=say(StoryTell.part(x, EN)); StoryTell.ahead(S[k+1], EN); await done;
      if(my!==gen) return 0; wordsOff();
      let after=x.after; const c=cued ? '' : StoryTell.cueOf(x.t); if(c){ cued=true; StoryTell.cue(c); after=Math.max(after, 1000); }
      if(k+1<S.length || c){ await nap(after); if(my!==gen) return 0; }
    }
    const j=!bed && !joined && StoryTell.join(cur, pg);
    if(j){ joined=true; ss.forEach(x=>x.classList.remove('on')); await nap(350); if(my!==gen) return 0;
      const chip=el('div','sjoin'); chip.textContent='🗣️ '+j; scene.appendChild(chip);
      const ask=EN ? 'Say it with me!' : tr('Con nói cùng mình nhé!','Say it with me!'); await say(EN ? [{lang:'en', text:ask}] : ask); if(my!==gen) return chip.remove(), 0;
      await say([{lang:EN ? 'en' : LANG, text:j, tell:{pitch:1, tempo:1.08, gain:1.08}}]); if(my!==gen) return chip.remove(), 0;
      chip.classList.add('go'); await nap(StoryTell.JOIN_MS); chip.remove(); if(my!==gen) return 0; }
    const nx=cur.pages[pg+1]; return StoryTell.turn(S, nx ? (EN ? nx.en : tr(nx.vi, nx.en)) : '', bed);
  }

  /* NB3: Nhà của bé mở đúng truyện trên giá sách (window.STORY_GO = id, dùng một lần) */
  { const go=!opt.story && !bed && window.STORY_GO; window.STORY_GO=null; const gs=go && STORIES.find(s=>s.id===go);
    /* NB4d: mở đúng sách trong 🧺 Tủ sách của bé (window.SELF_GO = id, dùng một lần) */
    const sg=!opt.story && !bed && window.SELF_GO; window.SELF_GO=null; if(sg && typeof ReadSelf==='object') sgrp='mine';
    if(opt.story) open(opt.story); else if(gs) open(gs); else shelf(); if(sg){ const b=[...root.querySelectorAll('.rsf-cover')].find(x=>x.dataset.id===sg); if(b) b.click(); } }
  return ()=>{ gen++; StoryTell.quiet(); if(bed) BedDark.end(); stopSpeech(); wordsOff(); KidRec.stop(); if(typeof StoryAsk!=='undefined') StoryAsk.reset(); window.removeEventListener('resize',fit); document.querySelectorAll('.pop:not(#start)').forEach(p=>p.remove()); };
}
// số truyện kể nối trước nhạc ru (bố mẹ chọn ở Cài đặt chung, 1–10; bản 213: mặc định 10)
function bedStoryCount(){
  if(!settings.bedStoriesV2){ if(+settings.bedStories===3) settings.bedStories=10; settings.bedStoriesV2=1; try{ saveSettings(); }catch(e){} }   // máy cũ còn mặc định 3 → 10, một lần
  const n=+settings.bedStories; return n>=1 && n<=10 ? n : 10; }
GAMES.bedtime = {ic:'🌙', vi:'Giờ đi ngủ', en:'Bedtime', bg:'#3949ab', start:s=>startStories(s,{bedtime:true}), mascot:false, bgm:false};
GAMES.stories = {ic:'🧚', vi:'Truyện cổ tích', en:'Stories', bg:'#8d6e63', start:startStories, mascot:false, bgm:false};
