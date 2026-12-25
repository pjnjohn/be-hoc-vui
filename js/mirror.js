'use strict';
/* 🦋 KG1 (bản 343): NỬA KIA – nửa trái (hoặc nửa trên) có hình, bé chạm ô ở nửa còn lại cho giống như soi gương. 30 hình, ba cỡ; ☰ có 🎨 Vẽ gương tự do.
   NK_PICS: [id, hình, vi, en, cỡ 1–3, gương 'd' (dọc, trái–phải) | 'n' (ngang, trên–dưới), các hàng của nửa cho sẵn]. Chữ a–f = màu (NK_COL), '.' = trống.
   Gương dọc: ký tự cuối hàng sát gương. Gương ngang: hàng cuối sát gương. Cỡ 3: hai màu, bé chọn màu.
   Mỗi bên tối đa 4 cột (bề ngang 8 ô) để ô chạm ≥ 44 px ở điện thoại dọc. Lời CHỜ DUYỆT. */
const NK_COL = {a:['#f2a03d','cam','orange'], b:['#4a7fc9','xanh dương','blue'], c:['#4fa564','xanh lá','green'], d:['#e2718f','hồng','pink'], e:['#8d6ac2','tím','purple'], f:['#8a6242','nâu','brown']};
const NK_PICS = [
 ['buom','🦋','Con bướm','Butterfly',1,'d',['e..','eeb','e..']],
 ['tim','💗','Trái tim','Heart',1,'d',['.d.','.dd','..d']],
 ['cay','🌳','Cái cây','Tree',1,'d',['..c','.cc','..f']],
 ['nha','🏠','Ngôi nhà','House',1,'d',['..d','.aa','.a.']],
 ['tenlua','🚀','Tên lửa','Rocket',1,'d',['..b','..b','.ab']],
 ['cuoi','😊','Mặt cười','Smiley',1,'d',['.b.','...','d..','.dd']],
 ['meo','🐱','Con mèo','Cat',1,'d',['.a.','.aa','.ca']],
 ['hoa','🌸','Bông hoa','Flower',1,'d',['..d','.da','..d','..c']],
 ['nam','🍄','Cây nấm','Mushroom',1,'d',['.dd','..f']],
 ['maybay','✈️','Máy bay','Airplane',1,'d',['..b','bbb','..b']],
 ['cua','🦀','Con cua','Crab',2,'d',['d...','d.d.','.ddd','d.d.']],
 ['matna','🎭','Mặt nạ','Mask',2,'d',['eeee','e..e','eee.']],
 ['robot','🤖','Rô-bốt','Robot',2,'d',['..bb','..ab','.bbb','..b.']],
 ['ech','🐸','Con ếch','Frog',2,'d',['.b..','.ccc','c.cc','c...']],
 ['vuongmien','👑','Vương miện','Crown',2,'d',['a..a','aa.a','aaaa']],
 ['thong','🎄','Cây thông','Pine tree',2,'d',['...c','..cc','.ccc','...f']],
 ['cu','🦉','Con cú','Owl',2,'d',['.f..','.fff','.faf','.fff']],
 ['ca','🐟','Con cá','Fish',2,'n',['b..bb.','bbbbba']],
 ['keo','🍬','Viên kẹo','Candy',2,'n',['d.aa..','dddaad']],
 ['muiten','➡️','Mũi tên','Arrow',2,'n',['...c..','...cc.','cccccc']],
 ['buomlon','🦋','Con bướm lớn','Big butterfly',3,'d',['dd.e','dede','ddde','.d.e']],
 ['rua','🐢','Con rùa','Turtle',3,'d',['...c','c.ff','.fcf','.fff','c.ff']],
 ['laudai','🏰','Lâu đài','Castle',3,'d',['e..e','ee.e','eeae','eeea']],
 ['chauhoa','🌻','Chậu hoa','Flower pot',3,'d',['..aa','.aaf','..aa','...f','..ff']],
 ['sutu','🦁','Sư tử','Lion',3,'d',['.fff','ffaa','fa.a','ffaa']],
 ['denlong','🏮','Đèn lồng','Lantern',3,'d',['...a','.ddd','ddad','.ddd','...a']],
 ['cup','🏆','Chiếc cúp','Trophy',3,'d',['aaaa','a.ba','.aaa','...a','..bb']],
 ['cavang','🐠','Cá vàng','Goldfish',3,'n',['....bb..','a..aaaa.','aabaabaa']],
 ['thuyen','⛵','Thuyền soi bóng nước','Boat and its reflection',3,'n',['...d....','...dd...','...ddd..','.ffffff.']],
 ['nui','🏔️','Núi soi bóng hồ','Mountain and its reflection',3,'n',['..b.....','.cbc..b.','cccccccc']]
].map(([id,e,vi,en,lv,g,half])=>({id,e,vi,en,lv,g,half}));
/* hình đủ: lưới W×H; ô thuộc nửa cho sẵn (give) hay nửa bé làm; d = cách gương mấy ô */
function nkFull(p){ const h=p.half, n=p.g==='d' ? h.map(r=>r+[...r].reverse().join('')) : h.concat(h.slice().reverse()), W=n[0].length, H=n.length, c=[];
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const k=p.g==='d' ? x : y, m=(p.g==='d' ? W : H)/2, mine=k>=m; c.push({x, y, v:n[y][x]==='.' ? '' : n[y][x], mine, d:mine ? k-m+1 : m-k, tw:p.g==='d' ? y*W+(W-1-x) : (H-1-y)*W+x}); }
  return {W, H, c, cols:[...new Set(h.join('').replace(/\./g,''))]}; }
const nkStart = () => { const g=levelNum(); return g<=0 ? 1 : g<=2 ? 2 : 3; };
/* hình kế: trong cỡ đang chơi, chưa gặp trước; hết thì hình lâu chưa gặp nhất */
function nkNext(D){ const L=NK_PICS.filter(p=>p.lv===D.lv), S=D.seen||[], F=L.filter(p=>!S.includes(p.id)); return F[0] || L.slice().sort((a,b)=>S.indexOf(a.id)-S.indexOf(b.id))[0]; }

GAMES.mirror = {ic:'🦋', vi:'Nửa kia', en:'Other half', bg:'#b9a3dd', mascot:false, start(stage){
  let dead=false, tok=0, p=null, f=null, cells=[], miss=0, slips=0, busy=false, col='a', menu=null;
  const D=Object.assign({lv:0, ok:0, seen:[], cur:null, fill:[], mode:'pic', free:'', n:0}, Mini.get('mirror', {})), save=()=>Mini.set('mirror', D), F=()=>window.__nkFast||1; if(!D.lv) D.lv=nkStart();
  const root=el('div','nk'), top=el('div','nk-top'), mb=el('button','nk-ib','☰'), line=el('div','nk-line'), sp=el('button','nk-ib','🔊'), wrap=el('div','nk-wrap'), board=el('div','nk-board'), bar=el('div','nk-bar');
  mb.setAttribute('aria-label', tr('Chọn cách chơi','Choose how to play')); sp.setAttribute('aria-label', tr('Nghe lại','Listen again')); top.append(mb, line, sp); wrap.appendChild(board); root.append(top, wrap, bar); stage.appendChild(root);
  const wait=ms=>new Promise(r=>setTimeout(r, ms*F())), live=t=>!dead && t===tok, talk=(s, quiet)=>{ line.textContent=s; if(!quiet && F()===1) say(s); };
  const paint=(b,v)=>{ b.__v=v; b.style.setProperty('--cc', v ? NK_COL[v][0] : ''); b.classList.toggle('on', !!v); };
  const nm=v=>tr(NK_COL[v][1], NK_COL[v][2]);
  function fit(){ root.classList.remove('hug'); const W=D.mode==='free' ? 8 : f.W, H=D.mode==='free' ? 8 : f.H, r=wrap.getBoundingClientRect(), s=Math.floor(Math.min((r.width-6)/W, (r.height-6)/H, 118)); board.style.setProperty('--s', s+'px'); root.classList.toggle('hug', innerWidth<=640 && innerHeight>innerWidth); }
  function grid(W, H, g){ board.innerHTML=''; board.className='nk-board g'+g; board.style.setProperty('--w', W); board.style.setProperty('--h', H); cells=[]; }
  const label=(b,c)=>b.setAttribute('aria-label', `${tr('Hàng','Row')} ${c.y+1}, ${tr('cột','column')} ${c.x+1}: ${b.__v ? nm(b.__v) : tr('trống','empty')}`);
  const setLv=n=>{ D.lv=Math.max(1, Math.min(3, n)); D.ok=0; D.cur=null; };
  /* ---- tô nốt nửa kia ---- */
  function open(id){ tok++; busy=false; miss=slips=0; D.mode='pic'; p=NK_PICS.find(x=>x.id===id) || nkNext(D); f=nkFull(p); if(D.cur!==p.id){ D.cur=p.id; D.fill=[]; } save();
    grid(f.W, f.H, p.g); f.c.forEach((c,i)=>{ const b=el(c.mine ? 'button' : 'div', 'nk-c'+(c.mine ? ' mine' : '')); paint(b, c.mine ? (D.fill.includes(i) ? c.v : '') : c.v); if(c.mine){ b.onclick=()=>tap(i); label(b,c); } cells.push(b); board.appendChild(b); });
    board.setAttribute('role','group'); board.setAttribute('aria-label', tr(p.vi, p.en)); board.appendChild(el('i','nk-mir')); bar.innerHTML=''; bar.className='nk-bar'; col=f.cols[0]; if(p.lv===3) swatches(f.cols);
    else bar.appendChild(el('div','nk-name', tr('Hình gì đây nhỉ?','What will it be?')));
    fit(); talk(p.lv===3 ? tr('Con chọn màu, rồi tô nửa kia cho giống soi gương nhé.','Pick a colour, then paint the other half like a mirror.') : p.g==='n' ? tr('Gương nằm ngang. Con tô nửa dưới cho giống nửa trên nhé.','The mirror lies flat. Paint the bottom half to match.') : tr('Con chạm ô để tô nửa kia, giống như soi gương nhé.','Tap squares to paint the other half, like a mirror.')); if(left().length===0) win(); }
  const left=()=>f.c.map((c,i)=>i).filter(i=>f.c[i].mine && f.c[i].v && !cells[i].__v);
  function swatches(L){ L.forEach(v=>{ const b=el('button','nk-sw'+(v===col ? ' sel' : '')); b.dataset.v=v; b.style.setProperty('--cc', NK_COL[v][0]); b.innerHTML=`<i></i><span>${nm(v)}</span>`; b.setAttribute('aria-pressed', v===col); b.onclick=()=>{ sfx.tap(); col=v; bar.querySelectorAll('.nk-sw').forEach(x=>{ const on=x===b; x.classList.toggle('sel', on); x.setAttribute('aria-pressed', on); }); }; bar.appendChild(b); }); }
  function tap(i){ if(busy || dead) return; Hand.clear(); const c=f.c[i], b=cells[i]; if(b.__v || b.classList.contains('fade')) return;
    const v=p.lv===3 ? col : c.v;
    if(c.v && v===c.v){ miss=0; clearGlow(); paint(b, v); label(b,c); D.fill.push(i); save(); sfx.pop(); if(!isCalm()){ animateOnce(b,'nk-pop'); animateOnce(cells[c.tw],'nk-pop'); } if(!left().length) win(); return; }
    /* chưa đúng: ô mờ dần rồi mất; nấc 1 lời không gian · nấc 2 xem nửa kia gập qua gương · nấc 3 chỉ ô */
    miss++; slips++; sfx.tap(); paint(b, v || p.half.join('').replace(/\./g,'')[0]); b.classList.add('fade'); setTimeout(()=>{ if(!b.isConnected) return; b.classList.remove('fade'); paint(b,''); label(b,c); }, 900*F());
    if(c.v){ talk(tr(`Ô này đúng chỗ rồi. Nửa kia ô này màu ${nm(c.v)} nhé.`,`Right place! Over there this square is ${nm(c.v)}.`)); if(miss>=3){ const s=bar.querySelector(`[data-v="${c.v}"]`); s && Hand.tap(s, {ms:2000}); } return; }
    cells[c.tw].classList.add('look'); setTimeout(()=>cells[c.tw] && cells[c.tw].classList.remove('look'), 1800*F());
    if(miss===1) return talk(tr(`Ô này cách gương ${c.d} ô. Nửa kia, chỗ cách gương ${c.d} ô đang trống.`,`This square is ${c.d} from the mirror. Over there, ${c.d} from the mirror is empty.`));
    fold(); if(miss===2) return talk(tr('Con xem nửa kia gập qua gương này.','Watch the half fold over the mirror.'));
    const n=left()[0]; clearGlow(); if(n!=null) cells[n].classList.add('glow'); talk(tr('Con tô ô đang sáng nhé.','Paint the glowing square.')); }
  const clearGlow=()=>board.querySelectorAll('.glow').forEach(x=>x.classList.remove('glow'));
  function fold(){ board.querySelectorAll('.nk-fold').forEach(x=>x.remove()); const g=el('div','nk-fold'); f.c.forEach((c,i)=>{ if(c.mine) return; const n=el('div','nk-c'); paint(n, c.v); g.appendChild(n); }); board.appendChild(g); setTimeout(()=>g.remove(), 2200*F()); }
  async function win(){ const t=++tok; busy=true; clearGlow(); D.seen=(D.seen||[]).filter(x=>x!==p.id).concat(p.id); D.cur=null; D.fill=[]; D.n++; D.ok=slips<=1 ? D.ok+1 : 0; track(slips<=1, 'mirror:'+p.id, tr(p.vi, p.en), p.e); if(D.ok>=4 && D.lv<3) setLv(D.lv+1); save(); if(D.n%3===0 && typeof markToday==='function') markToday('mirror');
    sfx.good(); addStar(); board.classList.add('done'); burstAt(board, 12); bar.innerHTML=''; bar.className='nk-bar'; bar.appendChild(el('div','nk-name big', `<span>${p.e}</span> ${biName(p.vi, p.en)}`)); line.textContent=tr('Hai nửa giống nhau rồi!','Both halves match!'); if(F()===1) await say([tr('Hai nửa giống nhau rồi!','Both halves match!'), ...biSay(p.vi, p.en)]); if(!live(t)) return; await wait(2500); if(live(t)) open(null); }
  /* ---- 🎨 vẽ gương tự do: lưới 8×8, chạm hay kéo bên nào thì bên kia hiện theo ---- */
  const undo=[]; let dr=null;
  function free(){ tok++; busy=false; D.mode='free'; if(!/^[a-f.]{64}$/.test(D.free||'')) D.free='.'.repeat(64); save(); undo.length=0; grid(8, 8, 'd'); [...D.free].forEach((v,i)=>{ const b=el('button','nk-c mine'); paint(b, v==='.' ? '' : v); label(b,{x:i%8, y:i>>3}); b.dataset.i=i; b.onclick=e=>{ if(e.detail===0){ snap(); put(i, b.__v===col ? '' : col); keep(); } }; cells.push(b); board.appendChild(b); });
    board.appendChild(el('i','nk-mir')); bar.innerHTML=''; bar.className='nk-bar free'; if(!NK_COL[col]) col='a'; swatches(Object.keys(NK_COL)); const u=el('button','nk-ib','↩️'), n=el('button','nk-ib','🗑️'); u.setAttribute('aria-label', tr('Lùi một bước','Undo')); n.setAttribute('aria-label', tr('Tờ mới','New sheet'));
    u.onclick=()=>{ const s=undo.pop(); sfx.tap(); if(s) load(s); }; n.onclick=()=>{ sfx.tap(); snap(); load('.'.repeat(64)); }; bar.append(u, n); fit(); talk(tr('Con vẽ một bên, bên kia hiện theo như soi gương!','Draw on one side and the mirror copies you!')); }
  const str=()=>cells.map(b=>b.__v||'.').join(''), keep=()=>{ D.free=str(); save(); }, snap=()=>{ const s=str(); if(undo[undo.length-1]!==s) undo.push(s); if(undo.length>30) undo.shift(); }, load=s=>{ [...s].forEach((v,i)=>paint(cells[i], v==='.' ? '' : v)); keep(); };
  const put=(i,v)=>{ for(const k of [i, (i&~7)+7-(i%8)]){ paint(cells[k], v); label(cells[k],{x:k%8, y:k>>3}); } };
  board.addEventListener('pointerdown', e=>{ if(D.mode!=='free' || dr) return; const b=e.target.closest('.nk-c'); if(!b) return; e.preventDefault(); snap(); dr={id:e.pointerId, v:b.__v===col ? '' : col, r:board.getBoundingClientRect()}; put(+b.dataset.i, dr.v); sfx.pop(); });
  const mv=e=>{ if(!dr || e.pointerId!==dr.id) return; const x=Math.floor((e.clientX-dr.r.left)/dr.r.width*8), y=Math.floor((e.clientY-dr.r.top)/dr.r.height*8); if(x<0||y<0||x>7||y>7) return; const b=cells[y*8+x]; if((b.__v||'')!==dr.v) put(y*8+x, dr.v); }, up=e=>{ if(dr && e.pointerId===dr.id){ dr=null; keep(); } };
  window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  /* ---- ☰ ---- */
  function shut(){ if(menu){ menu.remove(); menu=null; } }
  mb.onclick=()=>{ sfx.tap(); if(menu) return shut(); menu=el('div','nk-menu'); const add=(ic,t,on,fn)=>{ const b=el('button','nk-mi'+(on ? ' sel' : ''), `<span>${ic}</span>${t}`); b.onclick=()=>{ sfx.tap(); shut(); fn(); }; menu.appendChild(b); }, L=n=>()=>{ if(D.lv!==n || D.mode==='free') setLv(n); open(D.cur); };
    add('🌸', tr('Hình nhỏ','Small pictures'), D.mode==='pic' && D.lv===1, L(1)); add('👑', tr('Hình vừa','Medium pictures'), D.mode==='pic' && D.lv===2, L(2)); add('🐢', tr('Hình hai màu','Two colours'), D.mode==='pic' && D.lv===3, L(3)); add('🎨', tr('Vẽ gương tự do','Free mirror drawing'), D.mode==='free', free); root.appendChild(menu); };
  sp.onclick=()=>{ sfx.tap(); say(line.textContent); };
  const onR=()=>fit(); window.addEventListener('resize', onR);
  stage.__nk={D, p:()=>p, f:()=>f, cells:()=>cells, open, free, tap, left, busy:()=>busy, miss:()=>miss, col:v=>{ col=v; }, put};
  stage.__auto=()=>{ if(D.mode==='free') return; const i=left()[0]; if(i!=null){ col=f.c[i].v; tap(i); } };
  D.mode==='free' ? free() : open(D.cur);
  return ()=>{ dead=true; tok++; shut(); window.removeEventListener('resize', onR); window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); stopSpeech(); stage.__nk=stage.__auto=null; };
}};
