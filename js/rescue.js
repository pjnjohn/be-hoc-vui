'use strict';
/* =========================================================
   🚤 ĐỘI CỨU HỘ (cửa Đóng vai, bản 115) – các bạn thú mắc kẹt trên đá giữa nước, mỗi bạn đeo số cân nặng.
   Thuyền chở được đúng một số (ghi trên biển của thuyền); bé chạm các bạn để đưa lên thuyền sao cho cộng lại VỪA ĐỦ thì thuyền chạy
   vào bờ. Học từ trạm "phao + mỏ neo" của app bản đồ đảo (chỉ lấy ý cứu hộ). Tập: đếm, gộp số, tách số, làm tròn 10.
   - Mầm non: mỗi bạn nặng 1 (vẽ 1 chấm), thuyền chở 2 hoặc 3 → đếm cho đủ.
   - Lớp 1: nặng 1–4, thuyền chở 5–7.  Lớp 2: nặng 1–9, thuyền chở 10 (cặp làm tròn 10).  Lớp 3+: nặng 2–12, thuyền chở 20, mỗi chuyến 3 bạn.
   - Quá tải: thuyền nghiêng, bạn đó nhảy lại lên đá; chạm bạn trên thuyền để cho xuống. Sai 2 lần → bàn tay chỉ bạn nên đưa lên
     (hoặc bạn nên cho xuống). Mỗi cảnh 3 chuyến thuyền; chơi tự do theo Mini.run, lưu chỗ làm dở.
   - MG2 (bản 295): 🌿 Đầm lầy có hai bạn thân 💞 luôn lên, xuống thuyền cùng nhau (pal). 🏝️ Đảo nhỏ có nhiều cách xếp: đủ sức chở thì hỏi
     "Còn cách khác không?", bé thử tiếp hoặc cho thuyền đi (ways = các cách đã tìm trong chuyến này).
   ========================================================= */
const RS_SCENES = [
  {id:'sea', ic:'🌊', vi:'Biển xanh', en:'Blue sea', bg:'rs-sea', boat:'🚤', pets:['🐶','🐱','🐰','🐻','🐼','🐨','🐯','🦊','🐷']},
  {id:'river', ic:'🏞️', vi:'Dòng sông', en:'River', bg:'rs-river', boat:'🛶', pets:['🐔','🐤','🦆','🐸','🐢','🐭','🐹','🐮','🐐']},
  {id:'ice', ic:'❄️', vi:'Hồ băng', en:'Icy lake', bg:'rs-ice', boat:'⛵', pets:['🦢','🐻','🦊','🐰','🦌','🐺','🐱','🐶','🦉']},
  {id:'swamp', ic:'🌿', vi:'Đầm lầy', en:'Swamp', bg:'rs-swamp', boat:'🛶', pets:['🐸','🐢','🦆','🐊','🦎','🐌','🐞','🦋','🐝'], tw:()=>true},
  {id:'island', ic:'🏝️', vi:'Đảo nhỏ', en:'Little island', bg:'rs-island', boat:'🛥️', pets:['🐒','🦜','🦀','🐙','🐬','🦢','🐘','🦒','🦓'], tw:()=>true}
];
const RS_TRIPS = 3;
/* chia đề: mỗi chuyến là một nhóm có tổng đúng sức chở */
function rsPlan(lv){
  const trips=[];
  for(let t=0;t<RS_TRIPS;t++){
    if(lv===0){ const cap=randInt(2,3); trips.push({cap, w:Array(cap).fill(1)}); continue; }
    if(lv===1){ const cap=randInt(5,7); let w; do { w=[]; let s=cap; while(s>0){ const x=randInt(1,Math.min(4,s)); w.push(x); s-=x; } } while(w.length<2 || w.length>3); trips.push({cap, w}); continue; }
    if(lv===2){ const a=randInt(1,9); trips.push({cap:10, w:[a,10-a]}); continue; }
    let a, b, c; do { a=randInt(2,12); b=randInt(2,12); c=20-a-b; } while(c<2 || c>12);
    trips.push({cap:20, w:[a,b,c]});
  }
  return trips;
}
/* các cách ghép khác nhau (theo số cân, không theo bạn nào) có tổng = cần */
function rsWays(ws, need){ const out=new Set(), n=ws.length; for(let m=1; m<(1<<n); m++){ let s=0; const w=[]; for(let i=0;i<n;i++) if(m>>i&1){ s+=ws[i]; w.push(ws[i]); } if(s===need) out.add(w.sort((a,b)=>a-b).join('+')); } return [...out]; }
/* Đảo nhỏ: chuyến đầu phải có ít nhất 2 cách */
function rsIsland(lv){
  if(lv===0) return [{cap:3,w:[1,2]},{cap:3,w:[1,1,1]},{cap:3,w:[1,2]}];
  let p; for(let g=0; g<500; g++){ p=rsPlan(lv); if(rsWays(p.flatMap(t=>t.w), p[0].cap).length>=2) return p; } return p;
}
/* tìm cách chở cho đủ: tập con của các bạn trên đá có tổng = cần (trả về chỉ số, ít bạn nhất) */
function rsSolve(ws, need){
  let best=null; const n=ws.length;
  const go=(i, s, pick)=>{ if(s===need){ if(!best || pick.length<best.length) best=pick.slice(); return; } if(i>=n || s>need) return; if(best && pick.length>=best.length) return;
    pick.push(i); go(i+1, s+ws[i], pick); pick.pop(); go(i+1, s, pick); };
  go(0, 0, []); return best;
}
function startRescue(stage){
  return Mini.run(stage, 'rescue', RS_SCENES, ctx=>{
    const sc=ctx.sc, lv=Mini.lv();
    const root=el('div','mg rs'), wrap=el('div','mg-wrap'), board=el('div','mg-board rs-board '+sc.bg);
    root.append(Mini.head(ctx, `${sc.ic} ${tr(sc.vi, sc.en)}`), wrap); wrap.appendChild(board); stage.appendChild(root);
    ctx.off.push(Mini.fitStretch(wrap, board));   // bố cục 2026-12-14: bảng giãn theo màn
    const water=el('div','rs-water'), shore=el('div','rs-shore'), boatEl=el('div','rs-boat'), sign=el('div','rs-sign'), seat=el('div','rs-seat'), hull=el('div','rs-hull', sc.boat), sumEl=el('div','rs-sum');
    boatEl.append(sign, seat, hull, sumEl); water.appendChild(boatEl); board.append(water, shore);
    const prog=ctx.prog||{};
    let plan=prog.plan||(sc.id==='island' ? rsIsland(lv) : rsPlan(lv)), trip=Math.max(0,(prog.step||1)-1), busy=false, miss=0;
    // các bạn thú: {e, w, at:'rock'|'boat'|'shore'}
    let pets=prog.pets||null;
    if(!pets){ const em=shuffle(sc.pets.slice()); let k=0; pets=[]; plan.forEach((t,ti)=>t.w.forEach((w,wi)=>pets.push({e:em[k++ % em.length], w, at:'rock', pal:sc.id==='swamp' && ti===1 && wi<2 ? 1 : undefined}))); pets=shuffle(pets); }
    let ways=prog.ways||[];
    const unit=i=>pets[i].pal ? pets.map((p,j)=>j).filter(j=>pets[j].pal) : [i], uw=u=>u.reduce((a,j)=>a+pets[j].w,0);
    const units=()=>left().map(unit).filter((u,x,A)=>A.findIndex(v=>v[0]===u[0])===x);   // hai bạn thân tính là một
    const save=()=>ctx.save({step:trip+1, plan, pets, ways});
    const cap=()=>plan[Math.min(trip, plan.length-1)].cap;
    const TRIPS=()=>Math.max(RS_TRIPS, plan.length);
    const load=()=>pets.filter(p=>p.at==='boat').reduce((a,p)=>a+p.w,0);
    const dots=w=>lv===0 || w<=5 && lv===1 ? `<span class="rs-dots">${'•'.repeat(w)}</span>` : '';
    // chỗ các tảng đá: lưới lệch nhẹ, cố định theo số bạn
    const N=pets.length, cols=N<=6?3:N<=9?3:4, rows=Math.ceil(N/cols);
    const spots=pets.map((_,i)=>{ const c=i%cols, r=Math.floor(i/cols); return [ (c+0.5)/cols*100 + ((r%2)?6:-6)*(cols>3?0.5:1), (r+0.5)/rows*100 ]; });
    const nodes=pets.map((p,i)=>{ const d=el('button','rs-pet', `<span class="rs-e">${p.e}</span><b class="rs-w">${p.w}</b>${dots(p.w)}${p.pal ? '<i class="rs-pal">💞</i>' : ''}`); d.dataset.i=i;
      d.setAttribute('aria-label', tr(`nặng ${p.w}`, `weighs ${p.w}`)); d.onclick=()=>tap(i); return d; });
    const rocks=el('div','rs-rocks'); water.insertBefore(rocks, boatEl);
    function render(){
      rocks.innerHTML=''; seat.innerHTML=''; shore.querySelectorAll('.rs-pet').forEach(n=>n.remove());
      pets.forEach((p,i)=>{ const d=nodes[i]; d.classList.remove('fe-hint');
        if(p.at==='rock'){ const s=el('div','rs-rock'); s.style.left=spots[i][0]+'%'; s.style.top=spots[i][1]+'%'; s.appendChild(d); rocks.appendChild(s); }
        else if(p.at==='boat') seat.appendChild(d);
        else shore.appendChild(d); });
      const c=cap(), l=load();
      sign.innerHTML = lv===0 ? `${tr('Chở','Holds')} <b>${c}</b> <span class="rs-slots">${Array.from({length:c},(_,k)=>`<i class="${k<l?'on':''}"></i>`).join('')}</span>` : `${tr('Chở','Holds')} <b>${c}</b>`;
      const on=pets.filter(p=>p.at==='boat').map(p=>p.w);
      sumEl.textContent = lv===0 ? '' : (on.length ? `${on.join(' + ')} = ${l}` : '0') + ` / ${c}`;
      sumEl.classList.toggle('full', l===c);
      shore.dataset.n=`🏠 ${pets.filter(p=>p.at==='shore').length} / ${pets.length}`;
    }
    const left=()=>pets.map((p,i)=>i).filter(i=>pets[i].at==='rock');
    function hint(){
      const need=cap()-load(), rest=units(), sol=rsSolve(rest.map(uw), need);
      let t=null;
      if(sol && sol.length) t=nodes[rest[sol[0]][0]];
      else { const on=pets.map((p,i)=>i).filter(i=>pets[i].at==='boat'); if(on.length) t=nodes[on[on.length-1]]; }
      if(t){ t.classList.add('fe-hint'); Hand.tap(t, {ms:2200}); }
    }
    function tap(i){
      if(busy) return; const p=pets[i]; Hand.clear();
      if(p.at==='shore') { say(tr('Bạn ấy an toàn rồi!','Safe and sound!')); return; }
      if(p.at==='boat'){ unit(i).forEach(j=>{ pets[j].at='rock'; }); sfx.tap(); render(); save(); say(tr(`Bạn ấy xuống rồi. Thuyền đang chở ${load()}.`, `Off you go. The boat has ${load()}.`)); return; }
      const c=cap(), l=load(), u=unit(i), pw=uw(u);
      if(l+pw>c){ miss++; sfx.tap(); animateOnce(boatEl,'rs-tilt'); animateOnce(nodes[i],'mg-no');
        say(LANG==='en' ? [`Too heavy! ${l} and ${pw} is more than ${c}.`] : [`Nặng quá! ${l} thêm ${pw} là nhiều hơn ${c} rồi.`, {lang:'en', text:'Too heavy!'}]);
        if(miss>=2) later(hint, 600); return; }
      u.forEach(j=>{ pets[j].at='boat'; }); sfx.pop(); render(); save();
      const nl=load();
      if(nl===c){ miss=0; full(); return; }
      const need=c-nl;
      say(lv===0 ? (num(nl) || String(nl)) : LANG==='en' ? [`${nl}. ${need} more!`] : [`${nl} rồi. Còn thiếu ${need} nữa!`, {lang:'en', text:`${need} more`}]);
      // còn trên đá không ai đủ vừa → nhắc cho bớt
      const rest=units(); if(!rsSolve(rest.map(uw), need)){ later(()=>say(tr('Không bạn nào vừa chỗ còn lại. Bé cho một bạn xuống rồi chọn lại nhé!','Nobody fits. Let someone off and try again!')), 1400); miss++; if(miss>=2) later(hint, 1600); }
    }
    /* bé có thể ghép khác đề (vd 3+3+4 thay vì 7+3) – đầu mỗi chuyến kiểm tra số còn lại có ghép đủ sức chở không,
       không được thì đổi sức chở thành tổng gần nhất ghép được (không bao giờ bị kẹt) */
    function fixCap(){
      const ws=units().map(uw); if(!ws.length) return; const t=Math.min(trip, plan.length-1);
      if(trip>=plan.length) plan.push({cap:plan[plan.length-1].cap, w:[]});
      const T=Math.min(trip, plan.length-1), c=plan[T].cap, can=new Set([0]); ws.forEach(w=>[...can].forEach(v=>can.add(v+w)));
      if(can.has(c)) return; const ok=[...can].filter(v=>v>0); const lo=ok.filter(v=>v<c); plan[T].cap = lo.length ? Math.max(...lo) : Math.min(...ok); }
    /* Đảo nhỏ: đủ rồi thì hỏi còn cách khác không – nằm ngay trong khung chơi, bé chọn. Lời: CHỜ DUYỆT */
    function full(){
      if(sc.id!=='island'){ sail(); return; }
      const on=pets.filter(p=>p.at==='boat').map(p=>p.w), key=on.slice().sort((a,b)=>a-b).join('+'), all=rsWays(on.concat(left().map(i=>pets[i].w)), cap()), old=ways.includes(key);
      if(!old){ ways.push(key); save(); } if(all.length<2 || all.every(w=>ways.includes(w))){ sail(); return; }
      busy=true; const box=el('div','rs-ask'), t=el('div','rs-askt', tr('Còn cách khác không?','Is there another way?')), row=el('div','rs-askr'), a=el('button','rs-askb', tr('🔄 Thử cách khác','🔄 Try another')), b=el('button','rs-askb go', tr('⛵ Đi thôi','⛵ Let\'s go'));
      const w=el('div','rs-ways'); ways.forEach(x=>w.appendChild(el('span', null, x.split('+').join(' + ')))); row.append(a, b); box.append(w, t, row); water.appendChild(box); sfx.good && sfx.good();
      a.onclick=()=>{ sfx.tap(); box.remove(); busy=false; pets.forEach(p=>{ if(p.at==='boat') p.at='rock'; }); render(); save(); say(tr(`Bé tìm cách khác cũng đủ ${cap()} nhé!`, `Find another way to make ${cap()}!`)); };
      b.onclick=()=>{ sfx.tap(); box.remove(); sail(); };
      say(old ? tr('Cách này mình làm rồi. Còn cách khác không?','We did this one. Is there another way?') : tr('Vừa đủ! Còn cách khác không?','Just right! Is there another way?'));
    }
    function sail(){
      ways=[];
      busy=true; const my=session; boatEl.classList.add('go'); sfx.win && sfx.win();
      say(LANG==='en' ? [`Just right! ${cap()}! Off to the shore!`] : [`Vừa đủ ${cap()}! Thuyền chạy vào bờ thôi!`, {lang:'en', text:'Just right!'}]);
      later(()=>{ if(my!==session) return; pets.forEach(p=>{ if(p.at==='boat') p.at='shore'; }); trip++; boatEl.classList.remove('go'); boatEl.classList.add('back'); render(); burstAt(shore, 10); save();
        later(()=>{ if(my!==session) return; boatEl.classList.remove('back'); busy=false;
          if(!left().length){ ctx.done(tr('Bé cứu được tất cả các bạn rồi!','You rescued everyone!')); return; }
          fixCap(); render(); save();
          say(tr(`Chuyến mới! Thuyền chở được ${cap()}.`, `Next trip! The boat holds ${cap()}.`)); }, 900); }, 1600);
    }
    if(load()!==cap()) fixCap(); render(); if(load()===cap()) later(full, 900);   // mở lại lúc thuyền vừa đủ
    later(()=>say(ctx.prog ? tr('Mình cứu tiếp nhé!','Let\'s keep rescuing!')
      : sc.id==='swamp' ? tr(`Hai bạn có trái tim muốn đi cùng nhau. Thuyền chở được ${cap()}.`, `The two friends with hearts want to go together. The boat holds ${cap()}.`)
      : sc.id==='island' ? tr(`Thuyền chở được ${cap()}. Có nhiều cách xếp lắm, bé thử nhé!`, `The boat holds ${cap()}. There are many ways. Try one!`)
      : LANG==='en' ? [`Help the animals! The boat holds ${cap()}. Pick friends that make exactly ${cap()}!`]
      : [`Các bạn bị kẹt rồi! Thuyền chở được ${cap()}. Bé chọn các bạn cộng lại vừa đủ ${cap()} nhé!`, {lang:'en', text:`The boat holds ${cap()}`}]), 400);
    // kiểm thử
    stage.__auto=async()=>{ const g=water.querySelector('.rs-askb.go'); if(g){ g.click(); return; } if(busy) return; pets.forEach(p=>{ if(p.at==='boat') p.at='rock'; }); render();
      const rest=units(), sol=rsSolve(rest.map(uw), cap()); if(!sol) return; for(const k of sol){ nodes[rest[k][0]].click(); await mwait(60); } };
    stage.__rescue=()=>({trip, cap:cap(), load:load(), pets:pets.map(p=>[p.w,p.at]), busy, ways:ways.slice(), pal:pets.map((p,i)=>i).filter(i=>pets[i].pal)});
  });
}
GAMES.rescue = {ic:'🚤', vi:'Đội cứu hộ', en:'Rescue boat', bg:'#8fc1d9', start:startRescue, mascot:false};
