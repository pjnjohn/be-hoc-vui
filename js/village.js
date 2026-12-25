'use strict';
/* =========================================================
   🏡 NGÔI LÀNG CỦA BÉ (cửa Đóng vai, bản 124) – bé tự xây làng: chọn công trình muốn xây (3 thẻ), trả đúng "giá" bằng khối
   rồi tự chọn chỗ đặt trên bản đồ. Làng lớn dần theo việc học (học xong thì thế giới thay đổi, không phải sticker).
   Bạn cáo 🦊 đi cùng, nhìn bé và nói lời nhắc ngắn. Màu pastel dịu, bóng mềm, chỉ một màu nhấn cho thứ cần chạm.
   - Mầm non ('ones'): giá 1–5 (có chấm), trả bằng khối lẻ.
   - Lớp 1 ('tens'): giá 11–59, khối chục (thanh) + khối đơn vị. Lớp 2: tới 999 (thêm tấm trăm). Lớp 3: tới 49 999 (khối nghìn,
     chục nghìn). Lớp 4–5: số có 6 chữ số (trăm nghìn). Trả xong hiện "2 trăm + 4 chục + 3 đơn vị = 243".
   - Lớp 6+ ('bin'): khối nhị phân 1, 2, 4, 8, 16, 32 (lớp 8+ thêm 64, 128), mỗi khối dùng một lần → hiện mã nhị phân 1101₂.
   - Trả thừa thì cáo nhắc bỏ bớt; sai 2 lần bàn tay chỉ khối cần thêm hay bớt. Mỗi làng 6 công trình; lưu làng đã xây.
   ========================================================= */
const VL_TOWNS = [
  {id:'meadow', ic:'🌼', vi:'Làng đồng cỏ', en:'Meadow village', b:[['🏡','nhà có vườn','house'],['🌳','cây to','big tree'],['🏫','trường học','school'],['⛲','đài phun nước','fountain'],['🏪','cửa hàng','shop'],['🎡','vòng quay','Ferris wheel']]},
  {id:'river', ic:'🛶', vi:'Làng ven sông', en:'River village', b:[['🏠','ngôi nhà','house'],['🌉','cây cầu','bridge'],['⛵','thuyền buồm','sailboat'],['🌾','ruộng lúa','rice field'],['🏥','trạm y tế','clinic'],['🌳','cây to','big tree']]},
  {id:'beach', ic:'🐚', vi:'Làng chài', en:'Fishing village', b:[['🏠','ngôi nhà','house'],['🌴','cây dừa','palm tree'],['⛱️','ô che nắng','beach umbrella'],['🚤','ca nô','speedboat'],['🏪','cửa hàng','shop'],['⛺','lều trại','tent']]},
  {id:'hill', ic:'⛰️', vi:'Làng trên đồi', en:'Hill village', b:[['🏡','nhà có vườn','house'],['🌲','cây thông','pine tree'],['⛺','lều trại','tent'],['🏫','trường học','school'],['🌻','vườn hoa','flower garden'],['🐐','chuồng dê','goat pen']]},
  {id:'snow', ic:'❄️', vi:'Làng tuyết', en:'Snow village', b:[['🏠','ngôi nhà','house'],['⛄','người tuyết','snowman'],['🌲','cây thông','pine tree'],['🏔️','núi tuyết','snowy mountain'],['🛷','xe trượt tuyết','sled'],['🏪','cửa hàng','shop']]}
];
const VL_LOTS = 12;     // bản đồ 3 × 4 ô đất
const vlMode = lv => lv===0 ? 'ones' : lv<=5 ? 'place' : 'bin';
function vlBlocks(lv){
  if(lv===0) return [1];
  if(lv===1) return [10,1];
  if(lv===2) return [100,10,1];
  if(lv===3) return [10000,1000,100,10,1];
  if(lv<=5) return [100000,10000,1000,100,10,1];
  return lv>=8 ? [128,64,32,16,8,4,2,1] : [32,16,8,4,2,1];
}
function vlCost(lv){
  if(lv===0) return randInt(1,5);
  if(lv>=6) return lv>=8 ? randInt(33,255) : randInt(5,63);
  const B=vlBlocks(lv); let v=0;
  B.forEach((b,i)=>{ const top = i===0 ? randInt(1, lv===1 ? 5 : 4) : randInt(0, lv>=4 ? 3 : 4); v+=b*top; });
  return v;
}
const vlFmt = n => n.toLocaleString(LANG==='en' ? 'en-US' : 'vi-VN');
const VL_PLACE = {1:['đơn vị','ones'],10:['chục','tens'],100:['trăm','hundreds'],1000:['nghìn','thousands'],10000:['chục nghìn','ten thousands'],100000:['trăm nghìn','hundred thousands']};
// cách trả gọn nhất (tham lam) – dùng cho gợi ý và kiểm thử
function vlGreedy(cost, B){ const out={}; let r=cost; for(const b of B){ out[b]=Math.floor(r/b); r-=out[b]*b; if(vlBin(B)) out[b]=Math.min(out[b],1); } return out; }
const vlBin = B => B.includes(2);
function startVillage(stage){
  return Mini.run(stage, 'village', VL_TOWNS, ctx=>{
    const st=ctx.sc, lv=Mini.lv('village'), mode=vlMode(lv), B=vlBlocks(lv), bin=mode==='bin';
    const root=el('div','mg vl'), wrap=el('div','mg-wrap'), board=el('div',`mg-board vl-board vl-${st.id}`);
    root.append(Mini.head(ctx, `${st.ic} ${tr(st.vi, st.en)}`), wrap); wrap.appendChild(board); stage.appendChild(root);
    ctx.off.push(Mini.fitStretch(wrap, board));   // bố cục 2026-12-14: bảng giãn theo màn
    const prog=ctx.prog||{};
    // mỗi làng giữ công trình riêng (sang làng khác rồi quay lại vẫn còn); bản 295: làng đã xây xong thì mở lại để XEM, chỉ xoá khi bé bấm 🏗️ Xây làng mới (hai lần)
    const keep=Mini.get('vl_'+st.id, null);
    let built=prog.built || keep || [], view=!prog.built && built.length>=st.b.length, cat=prog.cat || null;
    const save=()=>{ ctx.save({step:built.length+1, built, cat}); Mini.set('vl_'+st.id, built); };
    const map=el('div','vl-map'), side=el('div','vl-side'), pal=el('div','vl-pal', '<span class="vl-fox">🦊</span>'), bubble=el('div','vl-bubble');
    pal.appendChild(bubble); const panel=el('div','vl-panel'); side.append(pal, panel); board.append(map, side);
    let phase='pick', sel=null, pay=[], miss=0, busy=false;
    const fox=(vi, en, speak=true)=>{ bubble.textContent=tr(vi, en); animateOnce(bubble,'mg-pop'); if(speak) say(tr(vi, en)); };
    const total=()=>pay.reduce((s,v)=>s+v,0);
    function drawMap(){
      map.innerHTML='';
      for(let i=0;i<VL_LOTS;i++){ const b=built.find(x=>x.lot===i), lot=el('button','vl-lot'+(b?' has':''), b ? `<span>${st.b[b.i][0]}</span>` : ''); lot.dataset.lot=i;
        if(b) lot.setAttribute('aria-label', tr(st.b[b.i][1], st.b[b.i][2])); lot.onclick=()=>tapLot(i, lot); map.appendChild(lot); }
    }
    function newCat(){ const left=st.b.map((_,i)=>i).filter(i=>!built.some(x=>x.i===i)); return shuffle(left).slice(0,3).map(i=>({i, cost:vlCost(lv)})); }
    function start(){
      Hand.clear(); busy=false; miss=0; pay=[]; sel=null; phase='pick'; map.classList.remove('placing'); drawMap();
      if(view){ visit(); return; }
      if(built.length>=st.b.length){ panel.innerHTML=''; fox('Làng mình đẹp quá! Cảm ơn bé!','Our village is beautiful! Thank you!');
        later(()=>ctx.done(tr('Bé đã xây xong cả ngôi làng!','You built the whole village!')), 1600); return; }
      if(!cat || !cat.length) cat=newCat(); save();
      panel.innerHTML=''; const head=el('div','vl-title', tr('Bé muốn xây gì?','What shall we build?')), list=el('div','vl-cat');
      cat.forEach((c,n)=>{ const b=st.b[c.i], card=el('button','vl-card', `<span class="vl-ce">${b[0]}</span><span class="vl-cn">${tr(b[1], b[2])}</span><span class="vl-cost">${costHTML(c.cost)}</span>`);
        card.dataset.n=n; card.onclick=()=>pickCard(n); list.appendChild(card); });
      panel.append(head, list);
      fox(built.length ? 'Bé muốn xây gì tiếp?' : 'Mình cùng xây làng nhé! Bé chọn một công trình.', built.length ? 'What next?' : 'Let\'s build a village! Pick something.');
    }
    /* làng đã xây xong: xem lại, chạm từng nhà nghe tên. Lời: CHỜ DUYỆT */
    function visit(){
      phase='view'; panel.innerHTML=''; let sure=false; const b=el('button','vl-back vl-anew', tr('🏗️ Xây làng mới','🏗️ Build a new village'));
      b.onclick=()=>{ sfx.tap(); if(!sure){ sure=true; b.textContent=tr('🏗️ Chạm lần nữa để xây mới','🏗️ Tap again to start over'); fox('Làng này sẽ cất lên kệ. Bé chạm lần nữa để xây làng mới nhé!','This village goes on your shelf. Tap again to build a new one!'); return; }
        if(Mini.towns(st.id).length<KP_TOWNS) anew(); else swapOut(); };
      const go=el('button','vl-back vl-anew vl-play', tr('🏡 Chơi trong làng','🏡 Play in the village')); go.classList.remove('vl-anew'); go.onclick=()=>{ sfx.boing(); ctx.free(st.id); };
      const T=Mini.towns(st.id), row=el('div','vl-olds'); T.forEach(v=>row.appendChild(oldBtn(v, ()=>ctx.free(st.id+':'+v.id))));
      panel.append(el('div','vl-title', tr('Làng của bé','Your village')), ...(T.length ? [row] : []), go, b); fox('Làng của bé đây! Chạm vào từng nhà để nghe tên nhé!','Here is your village! Tap each house to hear its name!');
    }
    /* MH2: làng cũ cất lên kệ, không mất; kệ đủ 3 làng thì bé chọn làng để thay */
    const oldBtn=(v, fn)=>{ const b=el('button','vl-old', v.b.slice(0,3).map(x=>`<span>${st.b[x.i][0]}</span>`).join('')); b.dataset.id=v.id; b.setAttribute('aria-label', tr('Làng cũ của bé','Your older village')); b.onclick=()=>{ sfx.tap(); fn(); }; return b; };
    function anew(rep){ if(!Mini.stash(st.id, built, rep)) return; view=false; built=[]; cat=null; start(); }
    function swapOut(){ phase='swap'; panel.innerHTML=''; const row=el('div','vl-olds'), k=el('button','vl-back vl-keep', tr('↩ Giữ cả ba làng','↩ Keep all three')); Mini.towns(st.id).forEach((v,i)=>row.appendChild(oldBtn(v, ()=>anew(i)))); k.onclick=()=>{ sfx.tap(); visit(); };
      panel.append(el('div','vl-title', tr('Thay làng nào?','Replace which one?')), row, k); fox('Kệ đầy rồi! Bé chọn một làng cũ để thay, hoặc giữ cả ba nhé!','The shelf is full! Pick an old village to replace, or keep them all!'); }
    const costHTML=c=> mode==='ones' ? `<b>${c}</b> ${'<i class="vl-dot"></i>'.repeat(c)}` : `<b>${vlFmt(c)}</b>`;
    function pickCard(n){
      if(busy) return; Hand.clear(); sel=cat[n]; phase='pay'; pay=[]; miss=0; const b=st.b[sel.i];
      panel.innerHTML='';
      const top=el('div','vl-want', `<span class="vl-ce">${b[0]}</span><span>${tr('Giá','Price')}: ${costHTML(sel.cost)}</span>`);
      const back=el('button','vl-back', tr('↩ Chọn cái khác','↩ Pick another')); back.onclick=()=>{ if(!busy) start(); };
      const basket=el('div','vl-basket'), tray=el('div','vl-tray');
      B.forEach(v=>{ const t=el('button','vl-pick', blockHTML(v)); t.dataset.v=v; t.setAttribute('aria-label', vlFmt(v)); t.onclick=()=>add(v, t); tray.appendChild(t); });
      panel.append(top, basket, tray, back); drawBasket();
      if(bin) fox('Trả đúng giá, mỗi loại khối chỉ dùng một lần nhé!','Pay the exact price. Each block only once!');
      else if(mode==='ones') fox(`Chạm khối để trả ${sel.cost} khối nhé!`, `Tap the blocks to pay ${sel.cost}!`);
      else fox(`Trả ${vlFmt(sel.cost)} bằng các khối nhé!`, `Pay ${vlFmt(sel.cost)} with the blocks!`);
    }
    function blockHTML(v){
      if(bin) return `<span class="vl-blk bin">${v}</span>`;
      const cls = v===1 ? 'one' : v===10 ? 'ten' : v===100 ? 'hun' : v===1000 ? 'tho' : 'big';
      return `<span class="vl-blk ${cls}">${v>=1000 ? vlFmt(v) : v===1 ? '' : v}</span>`;
    }
    function drawBasket(){
      const bk=panel.querySelector('.vl-basket'); if(!bk) return; bk.innerHTML='';
      if(!pay.length){ bk.appendChild(el('span','vl-empty', tr('Rổ trả tiền','Payment basket'))); }
      pay.forEach((v,i)=>{ const p=el('button','vl-paid', blockHTML(v)); p.dataset.v=v; p.dataset.i=i; p.onclick=()=>remove(i); bk.appendChild(p); });
      panel.querySelectorAll('.vl-pick').forEach(t=>{ t.disabled = bin && pay.includes(+t.dataset.v); });
    }
    function add(v){
      if(busy || phase!=='pay') return; if(bin && pay.includes(v)) return; Hand.clear();
      pay.push(v); pay.sort((a,b)=>b-a); sfx.pop(); drawBasket(); check();
    }
    function remove(i){ if(busy || phase!=='pay') return; Hand.clear(); pay.splice(i,1); sfx.tap && sfx.tap(); drawBasket(); check(true); }
    function check(removed){
      const s=total();
      if(s===sel.cost){ paid(); return; }
      if(s>sel.cost){ miss++; fox('Nhiều quá rồi! Bé bỏ bớt một khối nhé.','Too much! Take a block out.'); if(miss>=2) hint(); return; }
      if(mode==='ones' && !removed) say(num(s)||String(s));
    }
    function hint(){
      const s=total();
      if(s>sel.cost){ const g=vlGreedy(sel.cost, B), cnt={}; pay.forEach(v=>cnt[v]=(cnt[v]||0)+1);
        const v=B.find(b=>(cnt[b]||0)>(g[b]||0)) || pay[0]; const t=panel.querySelector(`.vl-paid[data-v="${v}"]`); if(t){ t.classList.add('fe-hint'); Hand.tap(t,{ms:2000}); } return; }
      const r=sel.cost-s, v=B.find(b=>b<=r && !(bin && pay.includes(b))); const t=v && panel.querySelector(`.vl-pick[data-v="${v}"]`); if(t){ t.classList.add('fe-hint'); Hand.tap(t,{ms:2000}); }
    }
    function paid(){
      busy=true; sfx.good && sfx.good(); burstAt(panel.querySelector('.vl-basket'), 8);
      let line;
      if(bin){ const bits=B.map(b=>pay.includes(b)?1:0); const first=bits.indexOf(1); line=`${sel.cost} = ${pay.join(' + ')} → ${bits.slice(first).join('')}₂`; }
      else if(mode==='ones') line=tr(`${sel.cost} khối`, `${sel.cost} blocks`);
      else { const parts=[]; let r=sel.cost; for(const b of B){ const d=Math.floor(r/b); r-=d*b; if(d) parts.push(`${d} ${tr(VL_PLACE[b][0], VL_PLACE[b][1])}`); } line=`${parts.join(' + ')} = ${vlFmt(sel.cost)}`; }
      panel.appendChild(el('div','vl-line', line));
      fox(bin ? `Đúng rồi! Mã nhị phân là ${line.split('→ ')[1].replace('₂','')}. Giờ bé chọn chỗ xây nhé!` : 'Đủ rồi! Bé chạm vào một ô đất để xây nhé!', 'Paid! Now tap a spot on the map to build it!');
      later(()=>{ busy=false; phase='place'; map.classList.add('placing'); }, 600);
    }
    function tapLot(i, lot){
      if(phase!=='place'){ const b=built.find(x=>x.lot===i); if(b){ animateOnce(lot,'mg-pop'); say(typeof biSay==='function' ? biSay(st.b[b.i][1], st.b[b.i][2]) : tr(st.b[b.i][1], st.b[b.i][2])); } else if(phase==='pick') fox('Bé chọn công trình ở bên cạnh trước nhé!','Pick something to build first!'); return; }
      if(busy) return; if(built.some(x=>x.lot===i)){ animateOnce(lot,'mg-no'); return; }
      busy=true; Hand.clear(); built.push({i:sel.i, lot:i}); cat=cat.filter(c=>c!==sel); if(!cat.length) cat=null; save();
      drawMap(); const nl=map.querySelector(`.vl-lot[data-lot="${i}"]`); nl.classList.add('new'); burstAt(nl, 10); sfx.win && sfx.win();
      const b=st.b[sel.i]; say(LANG==='en' ? [`A new ${b[2]}!`] : [`Làng mình có thêm ${b[1]} rồi!`]);
      later(start, 1800);
    }
    start();
    // kiểm thử
    stage.__auto=()=>{ if(busy) return;
      if(phase==='view'){ panel.querySelector('.vl-anew').click(); return; }
      if(phase==='swap'){ panel.querySelector('.vl-old').click(); return; }
      if(phase==='pick'){ const c=panel.querySelector('.vl-card'); c && c.click(); return; }
      if(phase==='pay'){ const g=vlGreedy(sel.cost, B); pay=[]; for(const b of B) for(let n=0;n<(g[b]||0);n++) pay.push(b); drawBasket(); check(); return; }
      if(phase==='place'){ const l=[...map.querySelectorAll('.vl-lot')].find(x=>!x.classList.contains('has')); l && l.click(); } };
    stage.__vl=()=>({phase, busy, built:JSON.parse(JSON.stringify(built)), cost: sel ? sel.cost : null, total:total(), mode, B});
  });
}
GAMES.village = {ic:'🏡', vi:'Ngôi làng của bé', en:'My village', bg:'#b9d7b0', start:startVillage, mascot:false};
