'use strict';
/* =========================================================
   🖼️ TRANH Ô BÍ MẬT (cửa Trò chơi, bản 135) – theo báo cáo "Mini game thịnh hành có ích cho bé", ưu tiên 4 (trò suy luận 8–15 tuổi).
   Đầu mỗi hàng, mỗi cột có các con số: số ô tô liền nhau, theo thứ tự. Bé suy luận ô nào chắc chắn tô, ô nào chắc chắn trống.
   Giải xong, bức tranh màu hiện ra và bé nghe tên tranh (tiếng Việt + tiếng Anh).
   - 30 tranh vẽ tay: 5×5 (1–10), 6 cột (11–18), 7 cột (19–25), 8×8 (26–30). Mỗi tranh được bộ giải theo hàng kiểm trước:
     giải được hoàn toàn bằng suy luận; tranh nào chưa đủ thì tặng sẵn vài ô (ô có khoá).
   - Chạm ô để tô (✏️) hay chấm ✖️ ô chắc chắn trống; kéo ngón tay để làm cả dãy theo hàng hoặc cột.
   - Hàng / cột đã khớp số thì số mờ đi. Không có đồng hồ, không trừ gì. 💡: ô tô nhầm thì nhắc nhẹ, không thì chỉ một ô suy ra được.
   - Lưu tranh đang làm dở; bản đồ hiện các tranh đã mở; tranh đầu tiên lần đầu được 1 sao.
   ========================================================= */
const NG_ART = [
['heart','❤️','Trái tim','Heart',['.r.r.','rrrrr','rrrrr','.rrr.','..r..']],
['house','🏠','Ngôi nhà','House',['..r..','.rrr.','rrrrr','.n.n.','.nnn.']],
['tree','🌲','Cây thông','Pine tree',['..g..','.ggg.','ggggg','..n..','.nnn.']],
['smile','🙂','Mặt cười','Smiley',['.yyy.','y.y.y','yyyyy','y...y','.yyy.']],
['arrow','⬆️','Mũi tên','Arrow',['..b..','.bbb.','b.b.b','..b..','..b..']],
['umbrella','☂️','Cái ô','Umbrella',['.ppp.','ppppp','..n..','..n..','.nn..']],
['bell','🔔','Cái chuông','Bell',['..y..','.yyy.','.yyy.','yyyyy','..y..']],
['cat','🐱','Con mèo','Cat',['n...n','nn.nn','nnnnn','n.n.n','.nnn.']],
['boat','⛵','Thuyền buồm','Sailboat',['..r..','.rr..','rrr..','..n..','nnnnn']],
['flower','🌼','Bông hoa','Flower',['.y.y.','yyoyy','.yyy.','..g..','.ggg.']],
['apple','🍎','Quả táo','Apple',['...g..','..ng..','.rrrr.','rrrrrr','rrrrrr','.rr.r.']],
['fish','🐟','Con cá','Fish',['.bbb..','bbkbbb','bbbbb.','.bbb.b']],
['mushroom','🍄','Cây nấm','Mushroom',['.rrrr.','rrwrrr','rrrrwr','..ww..','..ww..','.wwww.']],
['duck','🦆','Con vịt','Duck',['.yy...','yyky..','.yyo..','.yyyyy','.yyyy.','..oo..']],
['car','🚗','Ô tô','Car',['.rrr..','rrrrrr','rrrrrr','.k..k.']],
['rocket','🚀','Tên lửa','Rocket',['..ss..','.ssss.','.sbbs.','.ssss.','ssssss','.o..o.']],
['ghost','👻','Con ma','Ghost',['.wwww.','wwwwww','wkwwkw','wwwwww','wwwwww','w.ww.w']],
['star','⭐','Ngôi sao','Star',['..yy..','..yy..','yyyyyy','.yyyy.','.y..y.','y....y']],
['turtle','🐢','Con rùa','Turtle',['..ggg..','.ggggg.','ggggggg','.g...g.']],
['snail','🐌','Con ốc sên','Snail',['..nnn..','.nn.nn.','.n.nnn.','.nnnn.y','yyyyyyy']],
['butterfly','🦋','Con bướm','Butterfly',['vv...vv','vvv.vvv','vvvkvvv','.vvkvv.','vvvkvvv','vv.k.vv']],
['cup','🏆','Chiếc cúp','Trophy',['yyyyyyy','y.yyy.y','y.yyy.y','.yyyyy.','..yyy..','...y...','.yyyyy.']],
['key','🔑','Chìa khóa','Key',['.yyy...','y...yyy','y...y.y','.yyy..y']],
['note','🎵','Nốt nhạc','Music note',['...kkkk','...k..k','...k..k','...k..k','.kkk.kk','kkkk.kk','.kk....']],
['owl','🦉','Con cú','Owl',['n.....n','nnnnnnn','nwknkwn','nnnonnn','nnnnnnn','.nnnnn.','..o.o..']],
['castle','🏰','Lâu đài','Castle',['s.s.s.s.','ssssssss','.ssssss.','.ss..ss.','.ssssss.','.sssnss.','.ssnnss.','ssssssss']],
['frog','🐸','Con ếch','Frog',['.gg..gg.','gkgggkgg','gggggggg','g......g','.gggggg.','..gggg..','.gg..gg.','gg....gg']],
['icecream','🍦','Cây kem','Ice cream',['..pppp..','.pppppp.','.pppppp.','oooooooo','.oo.oo..','..oooo..','..oo.o..','...oo...']],
['robot','🤖','Rô-bốt','Robot',['...ss...','.ssssss.','.sbssbs.','.ssssss.','.s.ss.s.','ssssssss','.ssssss.','.ss..ss.']],
['bird','🐦','Chú chim','Bird',['..bbb...','.bbkbb..','bbbbbboo','.bbbbb..','bbbbbbb.','.bbbbb..','...oo...','..o..o..']]
];
const NG_N = NG_ART.length;
const NG_COL = {r:'#ef6f6c', o:'#f4a259', y:'#f6cd4b', g:'#6cc17a', d:'#3f8f55', b:'#5fa8e8', n:'#a8754f', k:'#4a4a5a', w:'#fdfdfd', s:'#aab7c4', p:'#f39bc4', v:'#a98be0'};
const ngClues = line => { const c=[]; let n=0; for(const v of line){ if(v) n++; else if(n){ c.push(n); n=0; } } if(n) c.push(n); return c.length ? c : [0]; };
// giải một dòng: 1 tô, 0 trống, -1 chưa biết → các ô chắc chắn (null nếu mâu thuẫn)
function ngLine(cl, cells){
  const N=cells.length, B=cl[0]===0 ? [] : cl; let acc=null;
  const rec=(i, b, cur)=>{
    if(b===B.length){ for(let j=i;j<N;j++){ if(cells[j]===1) return; cur[j]=0; } acc = acc ? acc.map((v,j)=>v===cur[j] ? v : -1) : cur.slice(); return; }
    for(let s=i; s+B[b]<=N; s++){
      if(s>i && cells[s-1]===1) break;
      let ok=true; for(let j=s;j<s+B[b];j++) if(cells[j]===0){ ok=false; break; } if(!ok) continue;
      if(s+B[b]<N && cells[s+B[b]]===1) continue;
      const c=cur.slice(); for(let j=i;j<s;j++) c[j]=0; for(let j=s;j<s+B[b];j++) c[j]=1; if(s+B[b]<N) c[s+B[b]]=0;
      rec(s+B[b]+1, b+1, c); } };
  rec(0, 0, Array(N).fill(-1));
  return acc;
}
// lặp giải theo hàng và cột từ trạng thái g (sửa g tại chỗ); trả về false nếu mâu thuẫn
function ngSolve(P, g){
  let ch=true;
  while(ch){ ch=false;
    for(let y=0;y<P.H;y++){ const r=ngLine(P.rc[y], g[y]); if(!r) return false; r.forEach((v,x)=>{ if(v!==-1 && g[y][x]===-1){ g[y][x]=v; ch=true; } }); }
    for(let x=0;x<P.W;x++){ const r=ngLine(P.cc[x], g.map(row=>row[x])); if(!r) return false; r.forEach((v,y)=>{ if(v!==-1 && g[y][x]===-1){ g[y][x]=v; ch=true; } }); } }
  return true;
}
const ngCache = {};
function ngPuzzle(n){
  if(ngCache[n]) return ngCache[n];
  const [id, e, vi, en, rows]=NG_ART[n-1], H=rows.length, W=rows[0].length;
  const sol=rows.map(r=>[...r].map(c=>c==='.' ? 0 : 1)), col=rows.map(r=>[...r].map(c=>NG_COL[c]||''));
  const P={n, id, e, vi, en, W, H, sol, col, rc:sol.map(ngClues), cc:sol[0].map((_,x)=>ngClues(sol.map(r=>r[x]))), given:[]};
  // tặng ô cho tới khi giải được hết bằng suy luận
  for(let t=0;t<W*H;t++){ const g=sol.map(r=>r.map(()=>-1)); P.given.forEach(([x,y])=>{ g[y][x]=1; }); ngSolve(P, g);
    let hole=null; for(let y=0;y<H && !hole;y++) for(let x=0;x<W;x++) if(g[y][x]===-1 && sol[y][x]){ hole=[x,y]; break; }
    if(!g.flat().includes(-1)) break; if(!hole) break; P.given.push(hole); }
  return ngCache[n]=P;
}
const ngData = () => { const d=store.get('ngMap', null); return d && typeof d==='object' && d.done && typeof d.done==='object' ? d : {done:{}, cur:null}; };
function startNonogram(stage){
  let P=null, st=[], busy=true, dead=false, ov=null, autoT=0, mode=1, c=44, drag=null, first=true, hintT=0;   // st: 1 tô, 2 chấm, 0 trống
  stage.innerHTML='';
  const root=el('div','ng'), top=el('div','ng-top'), mapB=el('button','ng-btn','🗺️'), title=el('div','ng-title'), modeW=el('div','ng-mode'), fillB=el('button','ng-btn ng-m on','✏️'), xB=el('button','ng-btn ng-m','✖️'), hintB=el('button','ng-btn','💡'), resetB=el('button','ng-btn','↩️');
  mapB.setAttribute('aria-label', tr('Bản đồ tranh','Picture map')); fillB.setAttribute('aria-label', tr('Tô ô','Fill')); xB.setAttribute('aria-label', tr('Chấm ô trống','Mark empty')); hintB.setAttribute('aria-label', tr('Gợi ý','Hint')); resetB.setAttribute('aria-label', tr('Xoá làm lại','Clear'));
  modeW.append(fillB, xB);
  const pal=el('div','ng-pal','<span class="ng-buddy">🐼</span>'), bubble=el('div','ng-bubble'), main=el('div','ng-main'), wrapB=el('div','ng-wrap'), board=el('div','ng-board');
  pal.appendChild(bubble); top.append(mapB, title, modeW, hintB, resetB); wrapB.appendChild(board); main.appendChild(wrapB); root.append(top, pal, main); stage.appendChild(root);
  const buddy=(vi,en,speak=true)=>{ bubble.textContent=tr(vi,en); animateOnce(bubble,'mg-pop'); if(speak && !Grown.on()) say(tr(vi,en)); };
  const setMode=m=>{ mode=m; fillB.classList.toggle('on', m===1); xB.classList.toggle('on', m===2); };
  fillB.onclick=()=>{ sfx.tap && sfx.tap(); setMode(1); }; xB.onclick=()=>{ sfx.tap && sfx.tap(); setMode(2); };
  const isGiven=(x,y)=>P.given.some(g=>g[0]===x && g[1]===y);
  let cells=[], rowEls=[], colEls=[];
  function fit(){
    if(!P) return; const r=stage.getBoundingClientRect(); root.classList.toggle('short', r.height<520 && r.width>r.height);
    const mr=Math.max(...P.rc.map(a=>a.length)), mc=Math.max(...P.cc.map(a=>a.length));
    const m=main.getBoundingClientRect(), H=m.height-14, W=m.width-14;
    c=Math.floor(Math.min(W/(P.W+mr*.62+.5), H/(P.H+mc*.62+.5), 84)); c=Math.max(26, c);
    root.style.setProperty('--c', c+'px'); root.style.setProperty('--mr', mr); root.style.setProperty('--mc', mc);
  }
  function build(){
    board.innerHTML=''; cells=[]; rowEls=[]; colEls=[];
    board.style.gridTemplateColumns=`calc(var(--c)*.62*var(--mr)) repeat(${P.W}, var(--c))`;
    board.style.gridTemplateRows=`calc(var(--c)*.62*var(--mc)) repeat(${P.H}, var(--c))`;
    board.appendChild(el('div','ng-corner', P.e && !ngData().done[P.n] ? '❓' : P.e));
    for(let x=0;x<P.W;x++){ const e=el('div','ng-cc', P.cc[x].map(v=>`<b>${v}</b>`).join('')); colEls.push(e); board.appendChild(e); }
    for(let y=0;y<P.H;y++){ const e=el('div','ng-rc', P.rc[y].map(v=>`<b>${v}</b>`).join('')); rowEls.push(e); board.appendChild(e);
      for(let x=0;x<P.W;x++){ const d=el('div','ng-cell'+((x+1)%5===0 && x<P.W-1 ? ' vr' : '')+((y+1)%5===0 && y<P.H-1 ? ' hr' : '')); d.dataset.x=x; d.dataset.y=y; cells.push(d); board.appendChild(d); } }
    paint();
  }
  const cellAt=(x,y)=>cells[y*P.W+x];
  function paint(){
    for(let y=0;y<P.H;y++) for(let x=0;x<P.W;x++){ const d=cellAt(x,y), v=st[y][x]; d.classList.toggle('on', v===1); d.classList.toggle('x', v===2); d.classList.toggle('given', isGiven(x,y)); }
    for(let y=0;y<P.H;y++) rowEls[y].classList.toggle('ok', ngClues(st[y].map(v=>v===1?1:0)).join()===P.rc[y].join());
    for(let x=0;x<P.W;x++) colEls[x].classList.toggle('ok', ngClues(st.map(r=>r[x]===1?1:0)).join()===P.cc[x].join());
  }
  const saveCur=()=>{ const D=ngData(); D.cur={n:P.n, st}; store.set('ngMap', D); };
  // đặt ô (x,y) về trạng thái v
  function setCell(x,y,v){ if(isGiven(x,y) || st[y][x]===v) return false; st[y][x]=v; const d=cellAt(x,y); animateOnce(d, v===1 ? 'ng-pop' : 'ng-tick'); return true; }
  function cellFrom(e){ const t=document.elementFromPoint(e.clientX, e.clientY); const d=t && t.closest && t.closest('.ng-cell'); return d && board.contains(d) ? [+d.dataset.x, +d.dataset.y] : null; }
  board.addEventListener('pointerdown', e=>{
    if(busy || ov) return; const p=cellFrom(e); if(!p) return; e.preventDefault(); Hand.clear(); clearHint();
    const [x,y]=p, cur=st[y][x], want = cur===mode ? 0 : mode;
    if(isGiven(x,y)){ animateOnce(cellAt(x,y),'ng-no'); buddy('Ô này được tặng sẵn rồi!','This one is a gift!', false); return; }
    drag={x0:x, y0:y, want, axis:null, last:[x,y]}; if(setCell(x,y,want)){ sfx.tap && sfx.tap(); paint(); }
    try{ board.setPointerCapture(e.pointerId); }catch(_){}
  });
  board.addEventListener('pointermove', e=>{
    if(!drag) return; const p=cellFrom(e); if(!p) return; let [x,y]=p;
    if(!drag.axis && (x!==drag.x0 || y!==drag.y0)) drag.axis = x!==drag.x0 ? 'h' : 'v';
    if(drag.axis==='h') y=drag.y0; else if(drag.axis==='v') x=drag.x0;
    if(x===drag.last[0] && y===drag.last[1]) return; drag.last=[x,y];
    // tô hết các ô từ chỗ bắt đầu tới chỗ ngón tay (không bỏ sót khi kéo nhanh)
    const [a,b] = drag.axis==='h' ? [Math.min(x,drag.x0), Math.max(x,drag.x0)] : [Math.min(y,drag.y0), Math.max(y,drag.y0)]; let any=false;
    for(let i=a;i<=b;i++){ const cx = drag.axis==='h' ? i : x, cy = drag.axis==='h' ? y : i; if(st[cy][cx]===drag.want) continue; if(drag.want===0 || st[cy][cx]===0 || st[cy][cx]===drag.want) any=setCell(cx,cy,drag.want)||any; }
    if(any){ sfx.tap && sfx.tap(); paint(); }
  });
  const end=()=>{ if(!drag) return; drag=null; saveCur(); check(); };
  board.addEventListener('pointerup', end); board.addEventListener('pointercancel', end);
  function check(){
    for(let y=0;y<P.H;y++) for(let x=0;x<P.W;x++) if((st[y][x]===1)!==(P.sol[y][x]===1)) return;
    win();
  }
  function clearHint(){ clearTimeout(hintT); cells.forEach(d=>d.classList.remove('hint','wrong')); }
  hintB.onclick=()=>{ if(busy || ov || !P) return; try{ Measure.hint(); }catch(e){} sfx.tap && sfx.tap(); clearHint();
    // ô tô nhầm: nhắc nhẹ
    for(let y=0;y<P.H;y++) for(let x=0;x<P.W;x++) if(st[y][x]===1 && !P.sol[y][x] || st[y][x]===2 && P.sol[y][x]){ const d=cellAt(x,y); d.classList.add('wrong'); hintT=setTimeout(clearHint, 3000);
      buddy(st[y][x]===1 ? 'Ô này chưa cần tô đâu. Bé đếm lại số của hàng này nhé!' : 'Ô này có thể phải tô đấy. Bé xem lại nhé!', st[y][x]===1 ? 'This cell should stay empty. Count this row again!' : 'This cell may need filling. Check again!'); return; }
    // ô suy ra được từ các ô đúng hiện có
    const g=st.map(r=>r.map(v=>v===1 ? 1 : v===2 ? 0 : -1)); P.given.forEach(([x,y])=>{ g[y][x]=1; });
    let best=null;
    for(let y=0;y<P.H && !best;y++){ const r=ngLine(P.rc[y], g[y]); if(r) r.forEach((v,x)=>{ if(!best && v!==-1 && g[y][x]===-1) best={x,y,v,line:'row'}; }); }
    for(let x=0;x<P.W && !best;x++){ const r=ngLine(P.cc[x], g.map(row=>row[x])); if(r) r.forEach((v,y)=>{ if(!best && v!==-1 && g[y][x]===-1) best={x,y,v,line:'col'}; }); }
    if(!best){ ngSolve(P, g); for(let y=0;y<P.H && !best;y++) for(let x=0;x<P.W;x++) if(st[y][x]!==(P.sol[y][x] ? 1 : 2) && !best) best={x,y,v:P.sol[y][x],line:'row'}; }
    if(!best) return;
    const d=cellAt(best.x,best.y); d.classList.add('hint'); hintT=setTimeout(clearHint, 3500);
    const L = best.line==='row' ? tr(`hàng ${best.y+1}`, `row ${best.y+1}`) : tr(`cột ${best.x+1}`, `column ${best.x+1}`);
    buddy(best.v ? `Nhìn số của ${L}: ô sáng chắc chắn phải tô.` : `Nhìn số của ${L}: ô sáng chắc chắn để trống, chấm ✖️ nhé.`, best.v ? `Look at ${L}: the glowing cell must be filled.` : `Look at ${L}: the glowing cell must be empty – mark it ✖️.`); };
  resetB.onclick=()=>{ if(busy || ov || !P) return; sfx.tap && sfx.tap(); clearHint(); st=P.sol.map(r=>r.map(()=>0)); P.given.forEach(([x,y])=>{ st[y][x]=1; }); paint(); saveCur(); };
  function play(n, keep){
    n=Math.max(1, Math.min(NG_N, n|0)); closeOv(); Hand.clear(); clearHint(); P=ngPuzzle(n); try{ Measure.lv('nonogram', n); }catch(e){} busy=false; root.classList.remove('won');
    const D=ngData(); st = keep && D.cur && D.cur.n===n && Array.isArray(D.cur.st) && D.cur.st.length===P.H ? D.cur.st : P.sol.map(r=>r.map(()=>0));
    P.given.forEach(([x,y])=>{ st[y][x]=1; });
    title.innerHTML=`<b>${tr('Tranh','Picture')} ${n}</b><small>${P.W}×${P.H}</small>`;
    fit(); build(); saveCur();
    if(first){ first=false; if(n===1) Mini.steps(buddy, [['Con nhìn số ở đầu mỗi hàng.','Look at the number on each row.'],['Số 3 là tô 3 ô liền nhau.','3 means fill 3 squares in a row.'],['Tô đúng thì hiện ra bức tranh!','Fill them right to see the picture!']], root); else buddy('Mình giải tiếp tranh bí mật nhé!', "Let's keep solving the secret picture!"); }
    else buddy(`Tranh ${n}: ${P.W}×${P.H} ô. Bé bắt đầu từ hàng có số lớn nhé!`, `Picture ${n}: ${P.W}×${P.H}. Start with the big numbers!`, n<=3);
  }
  function win(){
    busy=true; try{ Measure.win('nonogram', P.n); }catch(e){} const n=P.n, D=ngData(), firstTime=!D.done[n]; D.done[n]=1; D.cur=null; store.set('ngMap', D); if(firstTime) addStar();
    track(true, null); sfx.win && sfx.win(); clearHint();
    // hiện màu tranh
    for(let y=0;y<P.H;y++) for(let x=0;x<P.W;x++){ const d=cellAt(x,y); d.classList.remove('x'); if(P.sol[y][x]){ d.style.setProperty('--fc', P.col[y][x]); d.style.transitionDelay=((x+y)*35)+'ms'; } }
    root.classList.add('won'); board.querySelector('.ng-corner').textContent=P.e;
    burstAt(board, 14, ['✨','⭐', P.e]);
    later(()=>{ if(dead || !P || P.n!==n) return; const tag=el('div','ng-name', `<span class="ng-ne">${P.e}</span><span class="ng-nt">${biName(P.vi, P.en)}</span>`); wrapB.appendChild(tag); animateOnce(tag,'mg-pop'); say(biSay(P.vi, P.en)); }, 900);
    later(()=>{ if(dead || !P || P.n!==n) return; const t=wrapB.querySelector('.ng-name'); t && t.remove(); donePanel(firstTime); }, 3200);
  }
  const closeOv=()=>{ clearTimeout(autoT); if(ov){ ov.remove(); ov=null; } };
  function donePanel(firstTime){
    closeOv(); ov=el('div','ng-ov'); const card=el('div','ng-card'), btns=el('div','ng-btns'), n=P.n, cnt=Object.keys(ngData().done).length;
    card.append(el('div','ng-big', P.e), el('div','ng-line', tr(`Bé mở được ${P.vi.toLowerCase()}!`, `You found the ${P.en.toLowerCase()}!`)), el('div','ng-line2', tr(`Bộ sưu tập: ${cnt}/${NG_N} tranh`, `Collection: ${cnt}/${NG_N} pictures`)), btns);
    const add=(t,cls,fn)=>{ const b=el('button','btn '+cls, t); b.onclick=()=>{ sfx.tap && sfx.tap(); stopSpeech(); fn(); }; btns.appendChild(b); };
    if(n<NG_N) add(tr('▶️ Tranh tiếp','▶️ Next picture'), 'ng-next', ()=>play(n+1));
    add(tr('🗺️ Bộ sưu tập','🗺️ Collection'), 'ng-tomap', openMap);
    ov.appendChild(card); root.appendChild(ov); say([praise()]);
    if(n<NG_N){ const bar=el('div','pp-auto'); card.appendChild(bar); autoT=setTimeout(()=>{ if(!dead && ov) play(n+1); }, Mini.AUTO_NEXT || 2500);
      ov.addEventListener('pointerdown', ()=>{ clearTimeout(autoT); bar.remove(); }, {once:true}); }
  }
  // ảnh nhỏ của tranh đã giải (lưới các ô màu)
  const thumb=P0=>`<span class="ng-th" style="grid-template-columns:repeat(${P0.W},1fr)">${P0.sol.map((r,y)=>r.map((v,x)=>`<i${v ? ` style="background:${P0.col[y][x]}"` : ''}></i>`).join('')).join('')}</span>`;
  function openMap(){
    closeOv(); stopSpeech(); Hand.clear(); const D=ngData(); ov=el('div','ng-ov ng-map');
    const head=el('div','ng-ovh'), x=el('button','ng-x','✖'), nodes=el('div','ng-nodes');
    x.setAttribute('aria-label', tr('Đóng','Close')); x.onclick=()=>{ sfx.tap && sfx.tap(); closeOv(); };
    head.append(el('span','ng-ovt', `🖼️ ${tr('Bộ sưu tập','Collection')} · ${Object.keys(D.done).length}/${NG_N}`), x);
    let nx=1; while(D.done[nx]) nx++;
    for(let n=1;n<=NG_N;n++){ const done=!!D.done[n];
      const b=el('button','ng-node'+(done?' done':n===nx?' next':''), done ? thumb(ngPuzzle(n)) : `<b>${n}</b><small>❓</small>`);
      b.dataset.n=n; b.setAttribute('aria-label', tr(`Tranh ${n}`, `Picture ${n}`));
      b.onclick=()=>{ sfx.boing && sfx.boing(); play(n, true); };
      nodes.appendChild(b); }
    ov.append(head, nodes); root.appendChild(ov); Mini.levels(nodes, [10,20]);
  }
  mapB.onclick=()=>{ sfx.tap && sfx.tap(); openMap(); };
  let rt=0; const onResize=()=>{ clearTimeout(rt); rt=setTimeout(()=>{ if(!dead && root.isConnected && P){ fit(); } }, 120); };
  window.addEventListener('resize', onResize);
  // mở tranh đang dở, không thì tranh đầu tiên chưa giải
  const D0=ngData(); let start=1; while(start<NG_N && D0.done[start]) start++;
  if(D0.cur && D0.cur.n && !D0.done[D0.cur.n]) start=D0.cur.n;
  play(start, true);
  stage.__ng={P:()=>P, st:()=>st, play, openMap, ov:()=>!!ov, mode:()=>mode, xy:(x,y)=>{ const r=cellAt(x,y).getBoundingClientRect(); return {x:r.left+r.width/2, y:r.top+r.height/2}; },
    solve(){ if(!P || busy) return; for(let y=0;y<P.H;y++) for(let x=0;x<P.W;x++) st[y][x]=P.sol[y][x] ? 1 : 0; paint(); saveCur(); check(); }};
  stage.__auto=()=>{ if(ov){ const b=ov.querySelector('.ng-next') || ov.querySelector('.ng-tomap'); b && b.click(); return; } stage.__ng.solve(); };
  return ()=>{ dead=true; closeOv(); clearTimeout(rt); clearTimeout(hintT); window.removeEventListener('resize', onResize); };
}
GAMES.nonogram = {ic:'🖼️', vi:'Tranh ô bí mật', en:'Secret picture', bg:'#b7c7e6', mascot:false, minLevel:2, start:startNonogram};
