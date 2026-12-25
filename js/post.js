'use strict';
/* =========================================================
   📮 BÁC ĐƯA THƯ (cửa Đóng vai, bản 117) – túi có 6 lá thư, bé đọc địa chỉ trên thư rồi chạm đúng nhà để giao.
   Mỗi lớp một kiểu địa chỉ (cùng một trò, lớn dần theo chương trình):
   - Mầm non: 5 ngôi nhà khác màu, thư vẽ màu mái nhà + số chấm (1–5) → ghép màu, đếm.
   - Lớp 1–2: phố hai dãy, dãy trên số lẻ, dãy dưới số chẵn như phố thật (lớp 1 tới 20, lớp 2 tới 100) → số chẵn / lẻ, thứ tự số.
   - Lớp 3: chung cư 4 tầng × 4 phòng, thư "Phòng 302" = tầng 3, phòng 2 → giá trị theo hàng.
   - Lớp 4–7: bản đồ ô vuông cột A–F, hàng 1–5, thư "C4" → đọc ô bản đồ.
   - Lớp 8+: mặt phẳng tọa độ −3…3, thư "(2; −1)" → tọa độ điểm.
   - Nhầm: nhà đó "nói" địa chỉ của mình, không phạt; nhầm 2 lần bàn tay chỉ. Chơi tự do theo Mini.run, lưu chỗ làm dở.
   - MG3 (bản 296), ở các kiểu có tên bạn trong nhà (mầm non → lớp 3): ⛄ Làng tuyết thư chỉ ghi GỢI Ý ("nhà ở giữa nhà mèo và nhà thỏ", town.clues);
     🌲 Làng trong rừng bé GỬI THƯ (write): dán hình lên thư, chọn bạn nhận, bạn ấy đọc thư. Không có sai. Thư nằm trên kệ "Bé làm".
   ========================================================= */
const PM_TOWNS = [
  {id:'town', ic:'🏘️', vi:'Phố nhỏ', en:'Little town', bg:'pm-town'},
  {id:'village', ic:'🌾', vi:'Làng quê', en:'Village', bg:'pm-village'},
  {id:'beach', ic:'🏖️', vi:'Phố biển', en:'Seaside', bg:'pm-beach'},
  {id:'snow', ic:'⛄', vi:'Làng tuyết', en:'Snow village', bg:'pm-snow', tw:lv=>lv<=3},
  {id:'forest', ic:'🌲', vi:'Làng trong rừng', en:'Forest village', bg:'pm-forest', tw:lv=>lv<=3}
];
const PM_LETTERS = 6;
const PM_COLORS = [['#ef5350','đỏ','red'],['#42a5f5','xanh dương','blue'],['#66bb6a','xanh lá','green'],['#ffca28','vàng','yellow'],['#ab47bc','tím','purple']];
const PM_RES = ['🐶','🐱','🐰','🐻','🐼','🦊','🐯','🐨','🐷','🐮','🐵','🐸','🐔','🐧','🦉','🐹'];
const PM_COLS = 'ABCDEF';
const pmMode = lv => lv===0 ? 'color' : lv<=2 ? 'street' : lv===3 ? 'flat' : lv<=7 ? 'grid' : 'coord';
/* tạo khu phố: danh sách nhà {id, label (địa chỉ), x, y (ô lưới), ...} */
function pmTown(lv){
  const mode=pmMode(lv), H=[];
  if(mode==='color'){ shuffle(PM_COLORS.map((c,i)=>i)).forEach((ci,k)=>H.push({id:'c'+ci, ci, n:k+1, col:k, row:0})); return {mode, cols:5, rows:1, H}; }
  if(mode==='street'){ const max = lv===1 ? 20 : 100, per=6, start = lv===1 ? 1 : 2*randInt(0, Math.floor((max-2*per)/2))+1;
    for(let k=0;k<per;k++){ H.push({id:'h'+(start+2*k), n:start+2*k, col:k, row:0}); H.push({id:'h'+(start+1+2*k), n:start+1+2*k, col:k, row:1}); }
    return {mode, cols:per, rows:2, H}; }
  if(mode==='flat'){ for(let f=4;f>=1;f--) for(let r=1;r<=4;r++) H.push({id:'f'+f+'0'+r, n:f*100+r, col:r-1, row:4-f}); return {mode, cols:4, rows:4, H}; }
  if(mode==='grid'){ for(let r=1;r<=5;r++) for(let c=0;c<6;c++) H.push({id:PM_COLS[c]+r, col:c, row:r-1}); return {mode, cols:6, rows:5, H}; }
  for(let y=3;y>=-3;y--) for(let x=-3;x<=3;x++) H.push({id:`${x};${y}`, x, y, col:x+3, row:3-y}); return {mode, cols:7, rows:7, H};
}
/* chọn 6 nhà nhận thư (lưới / tọa độ: chỉ một số ô có nhà) */
function pmPick(town){
  const {mode, H}=town;
  if(mode==='color') return shuffle(H.map(h=>h.id)).concat(shuffle(H.map(h=>h.id))).slice(0, PM_LETTERS);
  if(mode==='coord'){ const pts=shuffle(H.filter(h=>h.x!==0 && h.y!==0 || Math.random()<0.15).map(h=>h.id)); return pts.slice(0, PM_LETTERS); }
  return shuffle(H.map(h=>h.id)).slice(0, PM_LETTERS);
}
const PM_NAMES = {'🐶':['chó','dog'],'🐱':['mèo','cat'],'🐰':['thỏ','rabbit'],'🐻':['gấu','bear'],'🐼':['gấu trúc','panda'],'🦊':['cáo','fox'],'🐯':['hổ','tiger'],'🐨':['koala','koala'],'🐷':['heo','pig'],'🐮':['bò','cow'],'🐵':['khỉ','monkey'],'🐸':['ếch','frog'],'🐔':['gà','chicken'],'🐧':['chim cánh cụt','penguin'],'🦉':['cú','owl'],'🐹':['chuột hamster','hamster']};
const PM_STICK = [['🌸','bông hoa','a flower'],['❤️','trái tim','a heart'],['⭐','ngôi sao','a star'],['🎈','bóng bay','a balloon'],['🌈','cầu vồng','a rainbow'],['🍰','bánh kem','a cake'],['☀️','mặt trời','the sun'],['🐟','con cá','a fish']];
const PM_WRITE = 3;
/* gợi ý tìm nhà: [kiểu, nhà mốc…]; pmFind trả về mọi nhà khớp gợi ý – luôn đúng một nhà */
function pmClue(town, id){
  const at=(c,r)=>town.H.find(x=>x.col===c && x.row===r), h=town.H.find(x=>x.id===id), L=at(h.col-1,h.row), R=at(h.col+1,h.row), out=[];
  if(L && R) out.push(['mid', L.id, R.id]); else if(R) out.push(['left', R.id]); else out.push(['right', L.id]);
  if(town.mode==='street') out.push(['opp', at(h.col, 1-h.row).id]);
  if(town.mode==='flat'){ const U=at(h.col,h.row-1), D=at(h.col,h.row+1); if(D) out.push(['up', D.id]); if(U) out.push(['down', U.id]); }
  return pick(out);
}
function pmFind(town, [k, a, b]){
  const A=town.H.find(x=>x.id===a), B=town.H.find(x=>x.id===b), row=x=>x.row===A.row;
  return town.H.filter(x=> k==='mid' ? row(x) && x.col>A.col && x.col<B.col : k==='left' ? row(x) && x.col<A.col : k==='right' ? row(x) && x.col>A.col : k==='opp' ? x.col===A.col && x.row!==A.row : x.col===A.col && x.row===A.row+(k==='up' ? -1 : 1)).map(x=>x.id);
}
const pmNumEn = n => n<=10 ? NUM.en[n] : String(n);
function startPost(stage){
  return Mini.run(stage, 'post', PM_TOWNS, ctx=>{
    const tw=ctx.sc, lv=Mini.lv('post');
    const root=el('div','mg pm'), wrap=el('div','mg-wrap'), board=el('div','mg-board pm-board '+tw.bg);
    root.append(Mini.head(ctx, `${tw.ic} ${tr(tw.vi, tw.en)}`), wrap); wrap.appendChild(board); stage.appendChild(root);
    ctx.off.push(Mini.fitStretch(wrap, board));   // bố cục 2026-12-14: bảng giãn theo màn
    const prog=ctx.prog||{};
    const town=prog.town||pmTown(lv), mode=town.mode;
    let todo=prog.todo||pmPick(town), k=Math.max(0,(prog.step||1)-1), miss=0, busy=false;
    // cư dân: ai ở nhà nào (cố định theo khu phố)
    if(!town.res) town.res=Object.fromEntries(town.H.map((h,i)=>[h.id, PM_RES[i % PM_RES.length]]));
    const near = mode==='color' || mode==='street' || mode==='flat';
    if(!ctx.prog && near && (tw.id==='snow' || tw.id==='forest')){ const A=shuffle(PM_RES.slice()); town.H.forEach((h,i)=>{ town.res[h.id]=A[i % A.length]; }); if(tw.id==='snow') town.clues=todo.map(id=>pmClue(town, id)); }
    const W = prog.write || (!ctx.prog && near && tw.id==='forest' ? Array.from({length:PM_WRITE}, ()=>({s:[]})) : null);   // bé gửi thư
    const save=()=>ctx.save({step:k+1, town, todo, write:W||undefined});
    const map=el('div','pm-map pm-'+mode), side=el('div','pm-side'), bag=el('div','pm-bag'), letter=el('div','pm-letter'), say1=el('div','pm-say');
    side.append(bag, letter, say1); board.append(map, side);
    map.style.setProperty('--c', town.cols); map.style.setProperty('--r', town.rows);
    const addr=h=>mode==='color' ? tr(`nhà màu ${PM_COLORS[h.ci][1]}`, `the ${PM_COLORS[h.ci][2]} house`) : mode==='street' ? tr(`nhà số ${h.n}`, `house number ${h.n}`)
      : mode==='flat' ? tr(`phòng ${h.n}`, `room ${h.n}`) : mode==='grid' ? tr(`ô ${h.id}`, `square ${h.id}`) : `(${h.x}; ${h.y})`;
    const nodes={};
    // trục / nhãn cho lưới và tọa độ
    if(mode==='grid'){ for(let c=0;c<town.cols;c++){ const t=el('div','pm-ax pm-axc', PM_COLS[c]); t.style.left=((c+0.5)/town.cols*100)+'%'; map.appendChild(t); }
      for(let r=0;r<town.rows;r++){ const t=el('div','pm-ax pm-axr', String(r+1)); t.style.top=((r+0.5)/town.rows*100)+'%'; map.appendChild(t); } }
    if(mode==='coord'){ map.appendChild(el('div','pm-axis pm-axisx')); map.appendChild(el('div','pm-axis pm-axisy'));
      for(let v=-3;v<=3;v++){ if(!v) continue; const a=el('div','pm-tick pm-tx', String(v)); a.style.left=((v+3.5)/7*100)+'%'; map.appendChild(a);
        const b=el('div','pm-tick pm-ty', String(v)); b.style.top=((3-v+0.5)/7*100)+'%'; map.appendChild(b); }
      const o=el('div','pm-tick pm-o','O'); map.appendChild(o); }
    if(mode==='flat'){ for(let f=1;f<=4;f++){ const t=el('div','pm-ax pm-floor', tr(`Tầng ${f}`, `Floor ${f}`)); t.style.top=((4-f+0.5)/4*100)+'%'; map.appendChild(t); } }
    town.H.forEach(h=>{
      const showHouse = mode!=='coord' && mode!=='grid' || todo.includes(h.id) || (h.col*7+h.row*3)%4===0;
      if(!showHouse) return;
      const b=el('button','pm-house'); b.dataset.id=h.id;
      b.style.left=(h.col/town.cols*100)+'%'; b.style.top=(h.row/town.rows*100)+'%'; b.style.width=(100/town.cols)+'%'; b.style.height=(100/town.rows)+'%';
      if(mode==='color'){ b.style.setProperty('--roof', PM_COLORS[h.ci][0]); b.innerHTML=`<i class="pm-roof"></i><span class="pm-who">${town.res[h.id]}</span><b class="pm-num">${'•'.repeat(h.n)}</b>`; }
      else if(mode==='street') b.innerHTML=`<i class="pm-roof"></i><span class="pm-who">${town.res[h.id]}</span><b class="pm-num">${h.n}</b>`;
      else if(mode==='flat') b.innerHTML=`<span class="pm-who">${town.res[h.id]}</span><b class="pm-num">${h.n}</b>`;
      else b.innerHTML=`<span class="pm-who">${mode==='coord'?'🏠':town.res[h.id]}</span>`;
      b.setAttribute('aria-label', addr(h)); b.onclick=()=>tap(h, b); map.appendChild(b); nodes[h.id]=b; });
    if(mode==='street'){ map.appendChild(el('div','pm-road')); }
    const H=id=>town.H.find(h=>h.id===id);
    /* gợi ý trên thư. Lời: CHỜ DUYỆT */
    const nameOf=id=>{ const n=PM_NAMES[town.res[id]]; return tr(n[0], n[1]); }, room=mode==='flat';
    const clueSay=([c,a,b])=>{ const v=room ? 'phòng' : 'nhà', A=`${v} ${nameOf(a)}`, e=x=>`the ${nameOf(x)}`, V=room ? 'Phòng' : 'Nhà';
      return c==='mid' ? tr(`${V} ở giữa ${A} và ${v} ${nameOf(b)}`, `Between ${e(a)} and ${e(b)}`) : c==='left' ? tr(`${V} ở bên trái ${A}`, `To the left of ${e(a)}`) : c==='right' ? tr(`${V} ở bên phải ${A}`, `To the right of ${e(a)}`)
        : c==='opp' ? tr(`${V} đối diện ${A}`, `Across the road from ${e(a)}`) : c==='up' ? tr(`${V} ngay trên ${A}`, `Just above ${e(a)}`) : tr(`${V} ngay dưới ${A}`, `Just below ${e(a)}`); };
    const clueHTML=([c,a,b])=>{ const e=x=>`<span>${town.res[x]}</span>`, q='<span class="pm-qm">?</span>', col=c==='opp' ? H(a).row===1 : c==='up';
      return `<div class="pm-clue${c==='mid' || c==='left' || c==='right' ? '' : ' col'}">${c==='mid' ? e(a)+q+e(b) : c==='left' ? q+e(a) : c==='right' ? e(a)+q : col ? q+e(a) : e(a)+q}</div>`; };
    /* 🌲 bé gửi thư: dán hình → chọn bạn nhận → bạn ấy đọc. Lời: CHỜ DUYỆT */
    let desk=null;
    const stickHTML=s=>s.map(i=>`<span>${PM_STICK[i][0]}</span>`).join('');
    function write(){
      Hand.clear(); busy=true; const L=W[k]; bag.innerHTML=`✉️ ${k+1} / ${W.length}`; say1.textContent=''; letter.innerHTML=''; if(desk) desk.remove();
      desk=el('div','pm-desk'); const paper=el('div','pm-paper'), tray=el('div','pm-sticks'), row=el('div','pm-drow'), un=el('button','pm-dbtn','⌫'), go=el('button','pm-dbtn go', tr('📮 Gửi thư','📮 Send')); un.setAttribute('aria-label', tr('Bỏ hình cuối','Remove the last sticker'));
      const paint=()=>{ paper.innerHTML=L.s.length ? stickHTML(L.s) : `<i>${tr('Bé dán hình vào đây','Put stickers here')}</i>`; un.classList.toggle('off', !L.s.length); go.classList.toggle('off', !L.s.length); };
      PM_STICK.forEach((p,i)=>{ const b=el('button','pm-stick', p[0]); b.dataset.i=i; b.setAttribute('aria-label', tr(p[1],p[2])); b.onclick=()=>{ if(L.s.length>=5){ say(tr('Thư đầy hình rồi, mình gửi thôi!','The letter is full. Let\'s send it!')); return; } L.s.push(i); sfx.pop(); paint(); save(); say(biSay(p[1], p[2])); }; tray.appendChild(b); });
      un.onclick=()=>{ if(!L.s.length) return; L.s.pop(); sfx.tap(); paint(); save(); };
      go.onclick=()=>{ if(!L.s.length){ say(tr('Bé dán ít nhất một hình nhé!','Add at least one sticker!')); return; } sfx.tap(); desk.remove(); desk=null; busy=false; letter.innerHTML=`<div class="pm-env"><div class="pm-clue">${stickHTML(L.s)}</div></div>`; say1.textContent=tr('Gửi cho bạn nào?','Who is it for?'); say(tr('Con muốn gửi cho bạn nào? Chạm vào nhà bạn ấy nhé!','Who will get your letter? Tap their house!')); };
      row.append(un, go); desk.append(paper, tray, row); board.appendChild(desk); paint(); save();
      say(k ? tr('Con viết thêm một lá thư nữa nhé!','Let\'s make another letter!') : tr('Con dán hình lên thư rồi gửi cho một bạn nhé!','Put stickers on the letter, then send it to a friend!'));
    }
    function sendTo(h, b){
      if(busy) return; busy=true; const L=W[k], who=town.res[h.id], nm=PM_NAMES[who], w=L.s.map(i=>PM_STICK[i]); L.mid=Mini.keep('post', {id:L.mid, sc:'forest', d:{s:L.s.slice(), to:who}});
      b.classList.add('got'); const fly=el('div','pm-fly','✉️'); b.appendChild(fly); sfx.win && sfx.win(); burstAt(b, 10); say1.textContent=`${who} 💌`;
      say(LANG==='en' ? [`The ${nm[1]} reads: ${w.map(x=>x[2]).join(', ')}.`, 'Thank you for the letter!'] : [`Bạn ${nm[0]} đọc thư: ${w.map(x=>x[1]).join(', ')}.`, `Bạn ${nm[0]} thích ${w[0][1]} lắm! Cảm ơn con!`]);
      k++; save(); later(()=>{ fly.remove(); b.classList.remove('got'); if(k>=W.length){ ctx.done(tr('Con gửi thư cho các bạn rồi!','You sent letters to your friends!')); return; } write(); }, 4200);
    }
    function showLetter(){
      Hand.clear(); miss=0; busy=false;
      bag.innerHTML=`✉️ ${k+1} / ${PM_LETTERS}`;
      if(k>=PM_LETTERS) return;
      const h=H(todo[k]);
      const clue=town.clues && town.clues[k];
      letter.innerHTML = clue ? `<div class="pm-env">${clueHTML(clue)}<small class="pm-ct">${clueSay(clue)}</small></div>` : mode==='color' ? `<div class="pm-env"><i class="pm-roof" style="--roof:${PM_COLORS[h.ci][0]}"></i><b>${'•'.repeat(h.n)}</b></div>`
        : `<div class="pm-env"><small>${tr('Gửi','To')}:</small><b>${mode==='street' ? tr('Số nhà ','No. ')+h.n : mode==='flat' ? tr('Phòng ','Room ')+h.n : mode==='grid' ? tr('Ô ','Square ')+h.id : `(${h.x}; ${h.y})`}</b></div>`;
      animateOnce(letter,'mg-pop');
      say1.textContent='';
      const ask = clue ? [clueSay(clue)+'.'] : mode==='color' ? (LANG==='en' ? [`This letter goes to the ${PM_COLORS[h.ci][2]} house with ${pmNumEn(h.n)} ${h.n>1?'dots':'dot'}.`] : [`Thư này gửi nhà mái màu ${PM_COLORS[h.ci][1]}, có ${num(h.n)} chấm.`, {lang:'en', text:PM_COLORS[h.ci][2]}])
        : mode==='street' ? (LANG==='en' ? [`House number ${h.n}.`] : [`Thư gửi nhà số ${h.n}.`, {lang:'en', text:`number ${h.n}`}, h.n%2 ? 'Số lẻ ở dãy trên nhé.' : 'Số chẵn ở dãy dưới nhé.'].slice(0, lv===1 ? 3 : 2))
        : mode==='flat' ? (LANG==='en' ? [`Room ${h.n}: floor ${Math.floor(h.n/100)}, door ${h.n%100}.`] : [`Thư gửi phòng ${h.n}.`].concat(lv===3 && k<2 ? [`Tầng ${Math.floor(h.n/100)}, phòng số ${h.n%100}.`] : []))
        : mode==='grid' ? (LANG==='en' ? [`Square ${h.id}: column ${h.id[0]}, row ${h.id.slice(1)}.`] : [`Thư gửi ô ${h.id[0]} ${h.id.slice(1)}.`, `Cột ${h.id[0]}, hàng ${h.id.slice(1)}.`])
        : (LANG==='en' ? [`Point ${h.x}, ${h.y}.`] : [`Thư gửi điểm có hoành độ ${h.x}, tung độ ${h.y}.`]);
      say(ask);
    }
    function tap(h, b){
      if(W){ sendTo(h, b); return; }
      if(busy) return; if(k>=PM_LETTERS) return; Hand.clear();
      const want=todo[k];
      if(h.id!==want){ miss++; sfx.tap(); animateOnce(b,'mg-no'); const who=town.res[h.id];
        say1.textContent=`${mode==='coord'?'🏠':who} ${addr(h)}`; const clue=town.clues && town.clues[k];
        if(clue){ clue.slice(1).forEach(id=>nodes[id] && nodes[id].classList.add('ref')); say(LANG==='en' ? [`This is the ${nameOf(h.id)}'s home.`, clueSay(clue)+'.'] : [`Đây là nhà bạn ${nameOf(h.id)}.`, clueSay(clue)+' cơ.']); }
        else
        say(LANG==='en' ? [`This is ${addr(h)}.`] : [`Đây là ${addr(h)}.`, 'Bé xem lại thư nhé!']);
        if(miss>=2){ nodes[want].classList.add('fe-hint'); Hand.tap(nodes[want], {ms:2200}); } return; }
      busy=true; Object.values(nodes).forEach(n=>n.classList.remove('ref')); b.classList.add('got'); b.classList.remove('fe-hint'); sfx.pop(); const fly=el('div','pm-fly','✉️'); b.appendChild(fly);
      say1.textContent=tr('Cảm ơn bác đưa thư!','Thank you, mail carrier!');
      say(LANG==='en' ? ['Thank you!'] : ['Đúng rồi! Cảm ơn bác đưa thư!']);
      k++; save();
      later(()=>{ fly.remove(); if(k>=PM_LETTERS){ ctx.done(tr('Con giao hết thư đúng nhà rồi!','All letters delivered! Great job!')); return; } showLetter(); }, 1500);
    }
    if(!W) town.H.forEach(h=>{ const i=todo.indexOf(h.id); if(i>=0 && i<k && nodes[h.id]) nodes[h.id].classList.add('got'); });
    if(W) write(); else showLetter();
    // kiểm thử
    stage.__auto=async()=>{ if(W){ if(desk){ desk.querySelector('.pm-stick').click(); desk.querySelector('.pm-dbtn.go').click(); } else if(!busy) Object.values(nodes)[0].click(); return; } if(busy || k>=PM_LETTERS) return; nodes[todo[k]].click(); };
    stage.__post=()=>({mode, k, want:todo[k], todo:todo.slice(), n:Object.keys(nodes).length});
  });
}
Mini.shelf.post = {ic:it=>'✉️'+it.d.s.slice(0,2).map(i=>PM_STICK[i][0]).join(''), prog:it=>({lv:Math.min(Mini.pickLv('post'), 3), write:[{s:it.d.s.slice(), mid:it.id}].concat(Array.from({length:PM_WRITE-1}, ()=>({s:[]})))})};
GAMES.post = {ic:'📮', vi:'Bác đưa thư', en:'Mail carrier', bg:'#e0a96d', start:startPost, mascot:false};
