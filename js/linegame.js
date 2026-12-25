'use strict';
/* =========================================================
   🌼 THẢ HOA (cửa Trò chơi, kệ Cờ và dân gian; bản 338, CO2). Khung chung: boardgame.js. Lời CHỜ DUYỆT.
   - Thả hoa vào cột, hoa rơi xuống ô trống thấp nhất. Bàn nhỏ 5×4, ba bông thẳng hàng (mầm non – lớp 1); bàn lớn 6×5, bốn bông (lớp 2 trở lên). Không khoá.
   - Gấu có ba bậc, đúng thứ tự bé học: đi bừa → biết hoàn thành hàng của mình → biết chặn. Mỗi nước q chọn bậc. Không có bậc khéo hơn.
   - Gấu nói ý nghĩ tối đa 2 lần mỗi ván. 💡: có nước hoàn thành thì chỉ nước đó, không thì chỉ chỗ cần chặn.
   - ☰ → 🧩 12 câu đố: 6 thế "thẳng hàng", 6 thế "chặn", sinh từ hạt cố định, bộ kiểm bảo đảm đúng một đáp án.
   ========================================================= */
const HOA_SIZE = {nho:{W:5,H:4,K:3}, lon:{W:6,H:5,K:4}}, HOA_LN = {};
function hoaLines(z){ if(HOA_LN[z]) return HOA_LN[z]; const {W,H,K}=HOA_SIZE[z], L=[]; for(let y=0;y<H;y++) for(let x=0;x<W;x++) for(const [a,b] of [[1,0],[0,1],[1,1],[1,-1]]){ const X=x+a*(K-1), Y=y+b*(K-1); if(X<W && Y>=0 && Y<H) L.push(Array.from({length:K}, (_,i)=>(y+b*i)*W+x+a*i)); } return HOA_LN[z]=L; }
/* b: 0 trống · 1 bé · 2 bạn; hàng 0 ở trên */
const hoaInit = (z, first) => ({z, b:Array(HOA_SIZE[z].W*HOA_SIZE[z].H).fill(0), p:first ? 1 : 0, n:0});
const hoaCell = (s, c) => { const {W,H}=HOA_SIZE[s.z]; for(let y=H-1;y>=0;y--) if(!s.b[y*W+c]) return y*W+c; return -1; };
const hoaMoves = s => Array.from({length:HOA_SIZE[s.z].W}, (_,c)=>c).filter(c=>!s.b[c]);
const hoaWin = s => hoaLines(s.z).find(l=>s.b[l[0]] && l.every(i=>s.b[i]===s.b[l[0]])) || null;
const hoaDrop = (s, c) => { const b=s.b.slice(); b[hoaCell(s,c)]=s.p+1; return {...s, b, p:1-s.p}; };
/* cột mà bên p thả vào là thẳng hàng */
const hoaWins = (s, p) => hoaMoves(s).filter(c=>hoaWin(hoaDrop({...s, p}, c)));
const hoaOver = s => !!hoaWin(s) || !hoaMoves(s).length;
function hoaAI(s, q){ const r=Math.random(), M=hoaMoves(s), mine=hoaWins(s, s.p), his=hoaWins(s, 1-s.p); if(r<q+.35 && mine.length) return pick(mine); if(r<q && his.length) return pick(his); return pick(M); }
/* nước hay: hoàn thành → chặn → chỗ có nhiều đường, không mở đường cho bạn */
function hoaHint(s){ const a=hoaWins(s, s.p); if(a.length) return a[0]; const b=hoaWins(s, 1-s.p); if(b.length) return b[0]; const me=s.p+1;
  let m=-1e9, o=0; for(const c of hoaMoves(s)){ const t=hoaDrop(s,c); let v=hoaWins(t, t.p).length ? -1000 : 0; for(const l of hoaLines(s.z)){ let x=0, y=0; l.forEach(i=>{ if(t.b[i]===me) x++; else if(t.b[i]) y++; }); v+=y ? 0 : x*x; v-=x ? 0 : y*y; } if(v>m){ m=v; o=c; } } return o; }
/* 12 thế một nước: i chẵn = thẳng hàng, i lẻ = chặn; good = mọi cột đúng (luôn đúng một) */
function hoaGood(s, win){ if(win) return hoaWins(s,0); return hoaMoves(s).filter(c=>!hoaWins(hoaDrop(s,c), 1).length); }
function hoaPuz(i, z){ const R=ppRng(i*7717+(z==='nho' ? 11 : 4099)), win=i%2===0, W=HOA_SIZE[z].W, len=z==='nho' ? 4+(i>>2)*2 : 8+(i>>2)*2; let s;
  for(let k=0;k<20000;k++){ s=hoaInit(z,0); let ok=true; for(let j=0;j<len && ok;j++){ const M=hoaMoves(s); s=hoaDrop(s, M[Math.floor(R()*M.length)]); ok=!hoaWin(s); } if(!ok) continue;
    const a=hoaWins(s,0), b=hoaWins(s,1); if(win ? a.length===1 && !b.length : !a.length && b.length===1 && hoaGood(s,false).length===1) break; }
  const n=HOA_SIZE[z].K; return {s, good:hoaGood(s,win), win, ask:win ? tr(`Thả vào đâu để có ${n} bông thẳng hàng?`,`Where can you drop to make ${n} in a row?`) : tr(`Tớ sắp có ${n} bông. Con chặn ở đâu?`,`I almost have ${n}. Where can you block?`),
    yes:win ? tr('Đúng rồi, thẳng hàng!','Yes, in a row!') : tr('Đúng rồi, con chặn được!','Yes, you blocked it!'), no:win ? tr('Chỗ này chưa thẳng hàng. Con thử cột khác nhé.','Not in a row yet. Try another column.') : tr('Chỗ này chưa chặn được. Con thử cột khác nhé.','That does not block me. Try another column.')}; }
/* hai loại hoa khác cả màu và hình: bé = hoa hồng 5 cánh tròn, bạn = hoa xanh 4 cánh nhọn */
const hoaPic = p => p ? '<svg viewBox="-50 -50 100 100" aria-hidden="true"><g fill="#4f7fd0" stroke="#2c4f91" stroke-width="3">'+[0,90,180,270].map(a=>`<path transform="rotate(${a})" d="M0 -4C-24 -14 -20 -34 0 -46C20 -34 24 -14 0 -4Z"/>`).join('')+'</g><rect x="-10" y="-10" width="20" height="20" rx="3" transform="rotate(45)" fill="#fff" stroke="#2c4f91" stroke-width="3"/></svg>'
  : '<svg viewBox="-50 -50 100 100" aria-hidden="true"><g fill="#f27a9b" stroke="#b03a5f" stroke-width="3">'+[0,72,144,216,288].map(a=>`<circle transform="rotate(${a})" cx="0" cy="-26" r="18"/>`).join('')+'</g><circle r="13" fill="#ffd54f" stroke="#b03a5f" stroke-width="3"/></svg>';
const hoaHow = (cells, extra) => { let h=''; for(let y=0;y<3;y++) for(let x=0;x<4;x++){ const v=cells[y*4+x]; h+=`<circle cx="${18+x*28}" cy="${16+y*26}" r="11" fill="${v==='a' ? '#f27a9b' : v==='b' ? '#4f7fd0' : '#fff'}" stroke="#8aa587" stroke-width="2"/>`; } return `<svg viewBox="0 0 120 84" aria-hidden="true"><rect width="120" height="84" rx="10" fill="#cfe3c8"/>${h}${extra}</svg>`; };
const HOA_HOW = [
  [hoaHow('.....a..bab.', '<path d="M102 6V52M94 44l8 9 8-9" fill="none" stroke="#c75a08" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'), 'Chạm một cột, hoa rơi xuống ô trống dưới cùng.','Tap a column. The flower falls to the lowest empty spot.'],
  [hoaHow('a....a..bba.', '<path d="M18 16L74 68" stroke="#c75a08" stroke-width="5" stroke-linecap="round"/>'), 'Xếp đủ hoa thẳng hàng: ngang, dọc hay chéo đều được.','Line up your flowers: across, down or diagonal.'],
  [hoaHow('....a...bb.a', '<circle cx="74" cy="68" r="14" fill="none" stroke="#c75a08" stroke-width="5"/>'), 'Nhìn xem bạn sắp thẳng hàng ở đâu để chặn.','Look where your friend is about to line up, and block it.']];

function hoaMount(board, api){
  board.classList.add('hoa-board'); let z=null, cols=[], cells=[], open=false, hov=null, shown=null; const hold=el('div','hoa-hold'), grid=el('div','hoa-grid'), row=el('div','hoa-cols'); hold.setAttribute('aria-hidden','true'); board.append(grid, hold, row);
  const build=s=>{ z=s.z; const {W,H}=HOA_SIZE[z]; board.style.setProperty('--w', W); board.style.setProperty('--h', H); grid.innerHTML=''; row.innerHTML=''; cells=[]; cols=[];
    for(let i=0;i<W*H;i++){ const c=el('div','hoa-c'); grid.appendChild(c); cells.push(c); }
    for(let c=0;c<W;c++){ const b=el('button','hoa-col'); b.dataset.c=c; b.onclick=()=>{ if(!open){ return; } if(shown.b[c]){ sfx.tap(); if(!isCalm()) animateOnce(b,'hoa-full'); return; } sfx.pop(); api.go(c); }; b.addEventListener('pointerenter', ()=>{ hov=c; hand(); }); row.appendChild(b); cols.push(b); }
    window.dispatchEvent(new Event('resize')); };
  const hand=()=>{ if(!shown) return; const c=hov!=null && !shown.b[hov] ? hov : Math.floor(HOA_SIZE[z].W/2); hold.style.left=(c+.5)/HOA_SIZE[z].W*100+'%'; hold.hidden=!open; if(hold.__p!==shown.p){ hold.__p=shown.p; hold.innerHTML=hoaPic(shown.p); } };
  const draw=s=>{ if(z!==s.z) build(s); shown=s; const w=hoaWin(s); board.classList.toggle('won', !!w); cells.forEach((c,i)=>{ if(c.__v!==s.b[i]){ c.__v=s.b[i]; c.innerHTML=s.b[i] ? hoaPic(s.b[i]-1) : ''; } c.classList.toggle('win', !!w && w.includes(i)); });
    cols.forEach((b,c)=>{ const {W,H}=HOA_SIZE[z], n=Array.from({length:H}, (_,y)=>s.b[y*W+c]).filter(Boolean).length; b.setAttribute('aria-label', tr(`Cột ${c+1}, ${n} bông${s.b[c] ? ', đầy' : ''}`,`Column ${c+1}, ${n} flowers${s.b[c] ? ', full' : ''}`)); }); hand(); };
  const K=()=>HOA_SIZE[z].K;
  return { draw, basket:(n,p)=>{ if(n.__p!==p){ n.__p=p; n.innerHTML=`<span class="hoa-ic">${hoaPic(p)}</span>`; } },
    choose:(s,on)=>{ open=on; hov=null; row.classList.toggle('can', on); cols.forEach((b,c)=>b.classList.toggle('full', !!s.b[c])); hand(); },
    pick:async (s,c)=>{ const ok=api.alive(); hov=c; open=true; hand(); open=false; await api.wait(550); if(ok()) hov=null; },
    play:async (s,c)=>{ const ok=api.alive(), i=hoaCell(s,c), {W}=HOA_SIZE[s.z], y=Math.floor(i/W), mine=hoaWins(s,s.p), his=hoaWins(s,1-s.p), r=hoaDrop(s,c), T=isCalm() ? 60 : 160+y*90; hold.hidden=true; draw(r); hold.hidden=true;
      if(!isCalm() && cells[i].animate) cells[i].firstChild.animate([{transform:`translateY(${-(y+1)*100}%)`, easing:'cubic-bezier(.5,0,.9,.6)'},{transform:'none'}], {duration:T*bgT()});
      await api.wait(T); if(!ok()) return {s:r, gain:0}; sfx.drop(); const win=!!hoaWin(r), block=!win && his.includes(c), near=!win && !block && hoaWins(r, s.p).length>0; let said=false;
      if(!api.puz() && !api.two()){ if(s.p===1 && (r.n||0)<2 && !win){ if(block){ said=true; api.talk(tr(`Con sắp có ${K()} bông thẳng hàng rồi, tớ chặn nhé!`,`You almost have ${K()} in a row, so I will block!`)); } else if(near){ said=true; api.talk(tr(`Tớ sắp có ${K()} bông thẳng hàng rồi. Con nhìn thấy chưa?`,`I almost have ${K()} in a row. Can you see where?`)); } if(said) r.n=(r.n||0)+1; }
        else if(s.p===0 && block){ said=true; api.talk(tr('Con chặn hay quá!','Good block!')); } }
      if(win) sfx.sparkle(); await api.wait(win ? 900 : 250); return {s:r, gain:win ? 3 : block ? 2 : near ? 1 : 0, said}; },
    hint:(s,c,soft)=>{ Hand.tap(cols[c], {ms:3000}); hov=c; hand(); if(!soft) api.talk(hoaWins(s,s.p).includes(c) ? tr('Thả vào cột này là thẳng hàng!','Drop here to line them up!') : hoaWins(s,1-s.p).includes(c) ? (api.two() ? tr('Bạn sắp thẳng hàng ở cột này, chặn nhé.','Block this column.') : tr('Tớ sắp thẳng hàng ở cột này. Con chặn nhé.','I am about to line up here. Block me!')) : tr('Con thử cột này nhé.','Try this column.')); },
    demo:async s=>{ api.talk(tr(`Chạm một cột, hoa rơi xuống. Xếp ${K()} bông thẳng hàng nhé!`,`Tap a column to drop a flower. Line up ${K()}!`)); Hand.tap(cols[Math.floor(cols.length/2)], {ms:3000}); await api.wait(3200); } };
}
GAMES.line3 = {ic:'🌼', vi:'Thả hoa', en:'Flower drop', bg:'#a9c9a4', mascot:false, start:stage=>Board.run(stage, {
  key:'line3', ic:'🌼', vi:'Thả hoa', en:'Flower drop', ratio:()=>{ const D=Board.get('line3'), z=HOA_SIZE[D.st && D.st.z || D.size || (Mini.lv()<=1 ? 'nho' : 'lon')]; return z.W/(z.H+1.4); },
  sizes:[{id:'nho', vi:'Bàn nhỏ: 3 bông thẳng hàng', en:'Small: 3 in a row'}, {id:'lon', vi:'Bàn lớn: 4 bông thẳng hàng', en:'Large: 4 in a row'}], size0:()=>Mini.lv()<=1 ? 'nho' : 'lon',
  init:hoaInit, ok:s=>!!HOA_SIZE[s.z] && s.b.length===HOA_SIZE[s.z].W*HOA_SIZE[s.z].H, over:hoaOver, score:s=>{ const w=hoaWin(s); return w ? (s.b[w[0]]===1 ? [1,0] : [0,1]) : [0,0]; }, ai:hoaAI, hint:hoaHint, how:HOA_HOW, mount:hoaMount, puz:hoaPuz,
  endLine:(s,d,api)=>{ const n=HOA_SIZE[s.z].K; if(!d) return tr('Vườn đầy hoa rồi, hai bên bằng nhau!','The garden is full. We are even!'); if(api.two()) return tr(`${api.who(d>0 ? 0 : 1)} xếp được ${n} bông thẳng hàng!`,`${api.who(d>0 ? 0 : 1)} made ${n} in a row!`);
    return d>0 ? tr(`Con xếp được ${n} bông thẳng hàng!`,`You made ${n} in a row!`) : tr(`Ván này tớ xếp được ${n} bông thẳng hàng. Tiếc nhỉ! Mình thử lại nhé.`,`I made ${n} in a row this time. Aw! Let's try again.`); },
  praise:n=>n===2 ? tr('Con đã chặn được tớ một lần đấy!','And you blocked me once!') : '' })};
