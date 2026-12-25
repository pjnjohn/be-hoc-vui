'use strict';
/* =========================================================
   🍯 HŨ GỘP SỐ (cửa Đóng vai, bản 140) – theo báo cáo "Mini game thịnh hành có ích cho bé" (ý tưởng ngay sau 8 ưu tiên).
   Thả viên bi mang số vào hũ; hai viên chạm nhau mà hợp luật thì gộp lại. Bỏ hẳn trạng thái thua như báo cáo dặn:
   hũ đầy thì tự đổ bớt mấy viên dưới đáy, mỗi cảnh có đích rõ (8 ngôi sao) rồi xong – không điểm chạy vô tận.
   - Mầm non: hai viên giống nhau gộp thành gấp đôi (1+1 → 2, 2+2 → 4); gộp ra 8 thì thành ⭐.
   - Lớp 1: hai viên cộng lại bằng 10 thì thành ⭐ (cặp số làm tròn chục).  Lớp 2: số chục cộng lại bằng 100.
   - Lớp 3: số tròn năm cộng lại bằng 100.  Lớp 4–5: hai phân số cộng lại bằng 1.  Lớp 6+: hai số đối nhau cộng lại bằng 0.
   - Lâu không gộp được thì bạn ong chỉ một cặp đang có trong hũ và nói phép tính. Gộp được thì đọc phép tính (3 + 7 = 10).
   ========================================================= */
const HJ_SCENES = [
  {id:'honey', ic:'🍯', vi:'Hũ mật ong', en:'Honey jar'},
  {id:'candy', ic:'🍬', vi:'Hũ kẹo', en:'Candy jar'},
  {id:'shell', ic:'🐚', vi:'Hũ vỏ sò', en:'Shell jar'},
  {id:'marble', ic:'🔮', vi:'Hũ bi ve', en:'Marble jar'},
  {id:'berry', ic:'🍓', vi:'Hũ mứt dâu', en:'Jam jar'}
];
const HJ_GOAL = 8, HJ_W = 100, HJ_H = 130, HJ_TOP = 24;
const hjMode = lv => lv<=0 ? 'same' : lv===1 ? 'ten' : lv===2 ? 'tens' : lv===3 ? 'fives' : lv<=5 ? 'frac' : 'neg';
// giá trị: số nguyên, hoặc phân số {a,b}
const hjGcd = (a,b) => b ? hjGcd(b, a%b) : Math.abs(a);
const hjTxt = v => typeof v==='object' ? `${v.a}/${v.b}` : v<0 ? '−'+(-v) : String(v);
const hjSay = v => typeof v==='object' ? [`${v.a} phần ${v.b}`, `${v.a} over ${v.b}`] : v<0 ? ['âm '+(-v), 'minus '+(-v)] : [String(v), String(v)];
const hjEq = (x,y) => typeof x==='object' ? (typeof y==='object' && x.a*y.b===y.a*x.b) : x===y;
const HJ_FR = [[1,2],[1,3],[2,3],[1,4],[3,4],[1,5],[2,5],[3,5],[4,5],[1,6],[5,6],[2,4]].map(([a,b])=>({a,b}));
// luật gộp: trả về {star:true} (thành sao), {v} (viên mới) hoặc null
function hjRule(m, x, y){
  if(m==='same') return hjEq(x,y) ? (x*2>=8 ? {star:true, v:x*2} : {v:x*2}) : null;
  if(m==='ten') return x+y===10 ? {star:true, v:10} : null;
  if(m==='tens' || m==='fives') return x+y===100 ? {star:true, v:100} : null;
  if(m==='frac') return x.a*y.b + y.a*x.b === x.b*y.b ? {star:true, v:1} : null;
  if(m==='neg') return x+y===0 ? {star:true, v:0} : null;
  return null;
}
// viên mới: hay ra viên "bù" cho một viên đang có để bé luôn có cặp
function hjNext(m, have, R=Math.random){
  const rnd=a=>a[Math.floor(R()*a.length)];
  const base = m==='same' ? [1,1,1,2,2,4] : m==='ten' ? [1,2,3,4,5,6,7,8,9] : m==='tens' ? [10,20,30,40,50,60,70,80,90]
    : m==='fives' ? [5,15,25,35,45,55,65,75,85,95,30,70,40,60,20,80] : m==='frac' ? HJ_FR : [1,2,3,4,5,6,7,8,9].flatMap(v=>[v,-v]);
  if(have.length && R()<.55 && m!=='same'){ const x=rnd(have);
    if(m==='frac') return {a:x.b-x.a, b:x.b}; if(m==='neg') return -x; return (m==='ten' ? 10 : 100) - x; }
  return rnd(base);
}
const hjR = (m, v) => m==='same' ? 7+Math.log2(v)*2.2 : m==='frac' ? 9.5 : m==='neg' ? 8.5 : (m==='tens'||m==='fives') ? 9 : 8.5;
const HJ_COL = ['#f4b6a8','#f7d58a','#b9dca0','#a7cdee','#cdb6ea','#f5b8d2','#9fdccc','#f2c39b','#c8d38c'];
const hjCol = v => typeof v==='object' ? HJ_COL[(v.a*3+v.b)%HJ_COL.length] : HJ_COL[Math.abs(v*7+(v<0?4:0))%HJ_COL.length];

function startJar(stage){
  return Mini.run(stage, 'jar', HJ_SCENES, ctx=>{
    const sc=ctx.sc, lv=Mini.lv('jar'), m=hjMode(lv), prog=ctx.prog||{}; try{ Measure.lv('jar', m); }catch(e){}
    const root=el('div','mg hj hj-s-'+sc.id), wrap=el('div','mg-wrap hj-wrapb'), board=el('div','hj-board');
    root.append(Mini.head(ctx, `${sc.ic} ${tr(sc.vi, sc.en)}`), wrap); stage.appendChild(root);
    const side=el('div','hj-side'), pal=el('div','hj-pal','<span class="hj-buddy">🐝</span>'), bubble=el('div','hj-bubble'), nextBox=el('div','hj-next'), starJar=el('div','hj-stars');
    pal.appendChild(bubble); side.append(pal, nextBox, starJar);
    const jar=el('div','hj-jar'), glass=el('div','hj-glass'), line=el('div','hj-line'), held=el('div','hj-held'), aim=el('div','hj-aim');
    jar.append(glass, line, aim, held); board.appendChild(jar); wrap.append(board, side);
    let u=4;
    const fitR=()=>{ const r=wrap.getBoundingClientRect(); if(!r.width || !r.height) return; const land=r.width>r.height*1.05; wrap.classList.toggle('land', land);
      const sideW = land ? Math.min(260, r.width*.3) : 0, sideH = land ? 0 : Math.min(150, r.height*.24);
      u = Math.max(2, Math.min((r.width-sideW-16)/HJ_W, (r.height-sideH-16)/HJ_H));
      board.style.width=(HJ_W*u)+'px'; board.style.height=(HJ_H*u)+'px'; root.style.setProperty('--u', u+'px'); draw(); };
    window.addEventListener('resize', fitR); ctx.off.push(()=>window.removeEventListener('resize', fitR));
    const buddy=(vi,en,speak=true)=>{ bubble.textContent=tr(vi,en); animateOnce(bubble,'mg-pop'); if(speak && !Grown.on()) say(tr(vi,en)); };
    // ---------- trạng thái ----------
    let balls=[], id=0, stars=prog.stars||0, cur=null, next=null, holdX=50, lastDrop=0, sinceMerge=0, fullT=0, done=false, raf=0, lastT=0, busyEnd=false;
    const mk=(v,x,y)=>{ const b={id:++id, v, x, y, vx:0, vy:0, r:hjR(m,v), el:el('div','hj-ball'), age:0}; paintBall(b); jar.appendChild(b.el); balls.push(b); return b; };
    function paintBall(b){ b.el.innerHTML=`${ballHtml(b.v)}${m==='same' && b.v<=4 ? `<span class="hj-dots">${'•'.repeat(b.v)}</span>` : ''}`;
      b.el.style.setProperty('--bc', hjCol(b.v)); b.el.style.width=b.el.style.height=(2*b.r)+'em'; b.el.style.margin=`-${b.r}em 0 0 -${b.r}em`; }
    const ballHtml=v=>`<b>${hjTxt(v).replace(/^(\d+)\/(\d+)$/,'<span class="hj-fr"><i>$1</i><i>$2</i></span>')}</b>`;
    function renderHeld(){ held.innerHTML=''; const hb=el('div','hj-ball'), r=hjR(m,cur); hb.innerHTML=ballHtml(cur); hb.style.setProperty('--bc', hjCol(cur)); hb.style.width=hb.style.height=(2*r)+'em'; hb.style.margin=`-${r}em 0 0 -${r}em`; held.appendChild(hb);
      nextBox.innerHTML=`<small>${tr('Viên sau','Next')}</small>`; const nb=el('div','hj-ball sm'); nb.innerHTML=ballHtml(next); nb.style.setProperty('--bc', hjCol(next)); nextBox.appendChild(nb); placeHeld(); }
    const have=()=>balls.filter(b=>!b.dying).map(b=>b.v);
    function newHeld(){ cur = next!=null ? next : hjNext(m, have()); next = hjNext(m, have().concat([cur])); renderHeld(); }
    function placeHeld(){ const r=cur!=null ? hjR(m,cur) : 8; holdX=Math.max(r, Math.min(HJ_W-r, holdX)); held.style.transform=`translate(${holdX}em, ${r+1}em)`; aim.style.transform=`translateX(${holdX}em)`; }
    function paintStars(){ starJar.innerHTML=`<small>${tr('Sao đã gom','Stars')}</small><div class="hj-sj">${Array.from({length:HJ_GOAL},(_,i)=>`<span class="${i<stars?'on':''}">⭐</span>`).join('')}</div>`; }
    const save=()=>ctx.save({step:stars+1, stars, balls:balls.filter(b=>!b.dying).map(b=>({v:b.v, x:b.x, y:b.y}))});
    // ---------- thả bi ----------
    function drop(x){ if(done || cur==null) return false; const t=performance.now(); if(t-lastDrop<420) return false; lastDrop=t;
      if(x!=null) holdX=x; placeHeld(); const b=mk(cur, holdX, hjR(m,cur)+1); b.vy=20; sfx.drop && sfx.drop(); sinceMerge++; newHeld(); save(); maybeHint(); return true; }
    const toX=e=>{ const r=board.getBoundingClientRect(); return (e.clientX-r.left)/u; };
    let dragging=false;
    board.addEventListener('pointerdown', e=>{ if(done) return; e.preventDefault(); dragging=true; try{ board.setPointerCapture(e.pointerId); }catch(x){} holdX=toX(e); placeHeld(); Hand.clear(); });
    board.addEventListener('pointermove', e=>{ if(!dragging) return; holdX=toX(e); placeHeld(); });
    const up=e=>{ if(!dragging) return; dragging=false; drop(toX(e)); };
    board.addEventListener('pointerup', up); board.addEventListener('pointercancel', ()=>{ dragging=false; });
    // ---------- vật lý ----------
    const G=170;
    function step(dt){
      for(const b of balls){ if(b.dying) continue; b.age+=dt; b.vy+=G*dt; b.x+=b.vx*dt; b.y+=b.vy*dt; b.vx*=.992; }
      for(let it=0; it<4; it++){
        for(let i=0;i<balls.length;i++){ const a=balls[i]; if(a.dying) continue;
          if(a.x<a.r){ a.x=a.r; a.vx=Math.abs(a.vx)*.3; } if(a.x>HJ_W-a.r){ a.x=HJ_W-a.r; a.vx=-Math.abs(a.vx)*.3; }
          if(a.y>HJ_H-a.r){ a.y=HJ_H-a.r; a.vy=-Math.abs(a.vy)*.15; a.vx*=.9; }
          for(let j=i+1;j<balls.length;j++){ const b=balls[j]; if(b.dying) continue; const dx=b.x-a.x, dy=b.y-a.y, d=Math.hypot(dx,dy)||.001, ov=a.r+b.r-d;
            if(it===0 && ov>-0.8) touch(a,b);
            if(ov>0){ const nx=dx/d, ny=dy/d; a.x-=nx*ov/2; a.y-=ny*ov/2; b.x+=nx*ov/2; b.y+=ny*ov/2;
              const rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny; if(rv<0){ const imp=-(1.2)*rv/2; a.vx-=imp*nx; a.vy-=imp*ny; b.vx+=imp*nx; b.vy+=imp*ny; }
 } } } }
    }
    function touch(a,b){ if(a.dying||b.dying||done) return; if(a.age<.12 || b.age<.12) return;
      const res=hjRule(m, a.v, b.v); if(!res) return; merge(a,b,res); }
    function merge(a,b,res){
      a.dying=b.dying=true; const x=(a.x+b.x)/2, y=(a.y+b.y)/2; sinceMerge=0; Hand.clear(); balls.forEach(z=>z.el.classList.remove('hint'));
      [a,b].forEach(z=>{ z.el.classList.add('merge'); z.el.style.transform=`translate(${x}em,${y}em)`; });
      later(()=>{ a.el.remove(); b.el.remove(); balls=balls.filter(z=>z!==a&&z!==b);
        const sa=hjSay(a.v), sb=hjSay(b.v), sr=hjSay(res.v), plus = m==='same' ? [`${sa[0]} và ${sb[0]} là ${sr[0]}`, `${sa[1]} and ${sb[1]} make ${sr[1]}`] : [`${sa[0]} cộng ${sb[0]} bằng ${sr[0]}`, `${sa[1]} plus ${sb[1]} is ${sr[1]}`];
        if(res.star){ stars++; sfx.sparkle && sfx.sparkle(); const s=el('div','hj-pop','<span>⭐</span>'); s.style.transform=`translate(${x}em,${y}em)`; jar.appendChild(s); later(()=>s.remove(), 900); paintStars();
          animateOnce(starJar,'mg-pop'); buddy(plus[0]+'!', plus[1]+'!', false); say(biSay(plus[0], plus[1]));
          if(stars>=HJ_GOAL){ finish(); return; } }
        else { const nb=mk(res.v, x, y); nb.el.classList.add('grow'); sfx.pop && sfx.pop(); buddy(plus[0]+'!', plus[1]+'!', false); say(biSay(plus[0], plus[1])); }
        save(); }, 230);
    }
    // gợi ý: 5 lần thả mà chưa gộp được → chỉ một cặp đang có (hoặc nói viên đang cầm cần gặp viên nào)
    function maybeHint(){ if(sinceMerge<5 || done) return; const live=balls.filter(b=>!b.dying);
      for(let i=0;i<live.length;i++) for(let j=i+1;j<live.length;j++) if(hjRule(m, live[i].v, live[j].v)){ const A=live[i], B=live[j]; A.el.classList.add('hint'); B.el.classList.add('hint');
        const sa=hjSay(A.v), sb=hjSay(B.v); buddy(`Viên ${sa[0]} và viên ${sb[0]} gộp được đấy. Bé thả bi cho hai viên chạm nhau nhé!`, `${sa[1]} and ${sb[1]} go together. Make them touch!`); sinceMerge=2; try{ Measure.hint(); }catch(e){} return; }
      const want = m==='same' ? cur : m==='frac' ? {a:cur.b-cur.a, b:cur.b} : m==='neg' ? -cur : (m==='ten'?10:100)-cur, sw=hjSay(want), sc0=hjSay(cur);
      buddy(m==='same' ? `Viên ${sc0[0]} cần gặp một viên ${sw[0]} nữa.` : `Viên ${sc0[0]} cần gặp viên ${sw[0]}.`, `${sc0[1]} needs ${sw[1]}.`); sinceMerge=2; }
    // hũ đầy: không thua, đổ bớt mấy viên dưới đáy
    function checkFull(dt){ const over=balls.some(b=>!b.dying && b.y-b.r<HJ_TOP && Math.abs(b.vy)<12 && b.age>.9);
      fullT = over ? fullT+dt : 0; line.classList.toggle('warn', over);
      if(fullT>1.2){ fullT=0; const low=balls.filter(b=>!b.dying).sort((p,q)=>q.y-p.y).slice(0,5);
        low.forEach(b=>{ b.dying=true; b.el.classList.add('out'); later(()=>{ b.el.remove(); balls=balls.filter(z=>z!==b); }, 400); });
        sfx.whoosh && sfx.whoosh(); buddy('Hũ đầy rồi, mình đổ bớt mấy viên dưới đáy nhé!', 'The jar is full — let\'s pour a few out!'); later(save, 450); } }
    function draw(){ for(const b of balls) if(!b.dying) b.el.style.transform=`translate(${b.x}em,${b.y}em)`; }
    function loop(t){ if(!root.isConnected){ raf=0; return; } const dt=Math.min(.033, (t-(lastT||t))/1000); lastT=t;
      if(dt>0){ step(dt); checkFull(dt); draw(); } raf=requestAnimationFrame(loop); }
    ctx.off.push(()=>{ if(raf) cancelAnimationFrame(raf); raf=0; });
    function finish(){ if(done) return; done=true; busyEnd=true; sfx.win && sfx.win(); burstAt(jar, 14, ['⭐','✨', sc.ic]);
      buddy('Hũ đầy sao rồi! Con gộp được hết!', 'A jar full of stars! You merged them all!');
      try{ Measure.win('jar', m); }catch(e){} later(()=>ctx.done(tr('Hũ sao đầy ắp rồi!','The star jar is full!')), 1800); }
    // ---------- bắt đầu ----------
    if(Array.isArray(prog.balls)) prog.balls.forEach(p=>{ if(p && p.v!=null) mk(p.v, +p.x||50, +p.y||60); });
    paintStars(); newHeld(); fitR(); requestAnimationFrame(fitR); raf=requestAnimationFrame(loop);
    const intro = { same:[['Con thả bi vào hũ nhé!','Drop the balls into the jar!'],['Hai viên giống nhau chạm nhau thì gộp lại.','Two the same join together.'],['Gộp ra 8 thì được một ngôi sao!','Make 8 to get a star!']],
      ten:['Hai viên cộng lại bằng 10 chạm nhau thì thành ngôi sao!','Two balls that add up to 10 make a star!'],
      tens:['Hai số tròn chục cộng lại bằng 100 thì thành ngôi sao!','Two tens that add up to 100 make a star!'],
      fives:['Hai viên cộng lại bằng 100 thì thành ngôi sao!','Two balls that add up to 100 make a star!'],
      frac:['Hai phân số cộng lại bằng 1 thì thành ngôi sao!','Two fractions that add up to 1 make a star!'],
      neg:['Hai số đối nhau cộng lại bằng 0 thì thành ngôi sao!','Two opposite numbers add up to 0 — a star!'] }[m];
    if(m==='same') Mini.steps(buddy, intro, root); else buddy(...intro);
    if(!stars && !balls.length) later(()=>{ if(!done && !lastDrop) Hand.tap && Hand.tap(board); }, 2500);
    // kiểm thử
    stage.__auto=()=>{ if(done) return; const live=balls.filter(b=>!b.dying); for(let i=0;i<live.length;i++) for(let j=i+1;j<live.length;j++) if(hjRule(m, live[i].v, live[j].v)){ merge(live[i], live[j], hjRule(m, live[i].v, live[j].v)); return; }
      lastDrop=0; drop(20+Math.random()*60); };
    stage.__hj={mode:m, balls:()=>balls.filter(b=>!b.dying).map(b=>({v:b.v, x:b.x, y:b.y, r:b.r})), stars:()=>stars, cur:()=>cur, done:()=>done,
      drop:(x)=>{ lastDrop=0; return drop(x); }, setCur:v=>{ cur=v; renderHeld(); },
      sim:(sec)=>{ for(let t=0;t<sec;t+=1/60){ step(1/60); checkFull(1/60); } draw(); }, hintNow:()=>{ sinceMerge=9; maybeHint(); }};
  });
}
GAMES.jar = {ic:'🍯', vi:'Hũ gộp số', en:'Merge jar', bg:'#f0c987', start:startJar, mascot:false};
