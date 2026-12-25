'use strict';
/* =========================================================
   🚂 TÀU VẦN (cửa Chữ và số, lớp 1–2) – trò luyện vần
   Đầu tàu mang một vần ("an"). Bé nghe rồi chạm các thẻ hình có tiếng mang vần đó để xếp lên toa; đủ toa thì tàu chạy, tàu mới mang vần khác tới.
   Chạm nhầm: thẻ lắc, gấu đọc tiếng đó và vần của nó (không trừ gì). Nhầm 2 lần trong một chuyến thì bàn tay chỉ một thẻ đúng.
   Mỗi lượt 4 chuyến tàu, xong được sao và rương. Bảng vần dùng chung với bài Tiếng Việt lớp 1 (VAN1 trong js/viet.js).
   ========================================================= */
/* một chuyến: vần + các thẻ (đúng: tiếng thuộc vần đó; nhiễu: tiếng của vần dễ lẫn, thiếu thì lấy vần khác) */
/* bản 231: chỉ dùng từ có hình (vần mới có từ không vẽ được, hình để '') */
const RHYME_VAN = () => VAN1.map(([v, ws, conf])=>[v, ws.filter(w=>w[0]), conf]).filter(x=>x[1].length);
function rhymeTrip(not){
  const VAN=RHYME_VAN(), E=pick(VAN.filter(x=>!(not||[]).includes(x[0]))), [v, ws, conf]=E;
  const uniq=a=>a.filter((w,i)=>a.findIndex(z=>z[2]===w[2])===i);
  const good=shuffle(uniq(ws)).slice(0,3).map(([e,w,syl])=>({e, word:w, syl, van:v, ok:true}));
  const mine=new Set(ws.map(w=>w[2]));
  const from=list=>list.flatMap(x=>x[1].map(([e,w,syl])=>({e, word:w, syl, van:x[0], ok:false}))).filter(c=>!mine.has(c.syl));
  let bad=shuffle(from(VAN.filter(x=>conf.includes(x[0]))));
  bad=bad.concat(shuffle(from(VAN.filter(x=>x[0]!==v && !conf.includes(x[0])))));
  const seen=new Set(good.map(c=>c.syl)), out=[];
  for(const c of bad){ if(seen.has(c.syl)) continue; seen.add(c.syl); out.push(c); if(good.length+out.length>=6) break; }
  return {van:v, need:good.length, cards:shuffle(good.concat(out))};
}
function startRhyme(stage){
  const TRIPS=4; let trip=0, T=null, found=0, missTrip=0, missAll=0, hits=0, busy=true, dead=false, idle=0, used=[];
  stage.innerHTML='';
  const root=el('div','rh'), top=el('div','rh-top'), dots=el('div','rh-dots','<i></i>'.repeat(TRIPS)), ask=el('button','rh-ask','🔊'), track0=el('div','rh-track'), train=el('div','rh-train'), grid=el('div','rh-grid');
  ask.setAttribute('aria-label', tr('Nghe lại','Listen again'));
  top.append(dots, ask); track0.appendChild(train); root.append(top, track0, grid); stage.appendChild(root);
  const prompt=()=>say(tr(`Vần ${T.van}. Bé tìm tiếng có vần ${T.van} nhé!`, [{lang:'vi', text:`Vần ${T.van}.`}, 'Find the words with this sound!']));
  const arm=()=>{ clearTimeout(idle); idle=setTimeout(()=>{ if(dead || busy) return; prompt(); const c=[...grid.children].find(n=>n.card.ok && !n.classList.contains('in')); if(c) Hand.tap(c, {ms:2400}); arm(); }, 9000); };
  ask.onclick=()=>{ if(!T) return; sfx.tap(); prompt(); arm(); };
  function load(){
    T=rhymeTrip(used); used.push(T.van); found=0; missTrip=0; busy=true; Hand.clear();
    [...dots.children].forEach((d,i)=>{ d.classList.toggle('now', i===trip); d.classList.toggle('done', i<trip); });
    train.className='rh-train'; train.innerHTML=''; grid.innerHTML='';
    train.appendChild(el('div','rh-eng', `<span class="rh-loco">🚂</span><b>${T.van}</b>`));
    for(let i=0;i<T.need;i++) train.appendChild(el('div','rh-wagon'));
    T.cards.forEach((c,i)=>{ const b=el('button','rh-card', `<span class="emo">${c.e}</span><b>${c.syl}</b>`); b.card=c; b.dataset.i=i; b.setAttribute('aria-label', c.syl); b.style.animationDelay=(i*0.05)+'s'; b.onclick=()=>tap(b); grid.appendChild(b); });
    void train.offsetWidth; train.classList.add('in'); sfx.whoosh();
    later(()=>{ if(dead) return; busy=false; prompt(); arm(); }, 700);
  }
  function tap(b){
    if(busy || dead || b.disabled) return; const c=b.card; Hand.clear(); arm();
    if(c.ok){
      b.disabled=true; b.classList.add('in'); found++; hits++; sfx.good(); burstAt(b, 8); track(true, 'van:'+T.van, 'Vần '+T.van, c.e);
      const w=train.querySelectorAll('.rh-wagon')[found-1]; w.innerHTML=`<span class="emo">${c.e}</span><b>${c.syl}</b>`; w.classList.add('full'); animateOnce(w,'rh-pop');
      say(c.syl);
      if(found>=T.need){ busy=true; clearTimeout(idle);
        later(()=>{ if(dead) return; sfx.win(); say(tr(`${praise()} Tàu vần ${T.van} chạy thôi!`, `${praise()} Off goes the train!`)); train.classList.add('out'); }, 700);
        later(()=>{ if(dead) return; trip++; if(trip>=TRIPS) end(); else load(); }, 2500); }
    } else {
      b.disabled=true; b.classList.add('no'); missTrip++; missAll++; sfx.boing(); animateOnce(b,'rh-shake'); track(false, 'van:'+T.van, 'Vần '+T.van, c.e);
      say(tr(`${c.syl} có vần ${c.van}. Mình tìm vần ${T.van} nhé!`, [{lang:'vi', text:`${c.syl} có vần ${c.van}.`}, 'Try another one!']));
      if(missTrip>=2){ const ok=[...grid.children].find(n=>n.card.ok && !n.disabled); if(ok) later(()=>{ if(!dead && !busy && !ok.disabled) Hand.tap(ok, {ms:3000}); }, 1800); }
    }
  }
  function end(){
    T=null; clearTimeout(idle); [...dots.children].forEach(d=>{ d.classList.remove('now'); d.classList.add('done'); });
    addStar();
    const info=tr(`Bé xếp đúng ${hits} tiếng lên tàu` + (missAll ? `, nhầm ${missAll} lần.` : ', không nhầm lần nào!'), `You loaded ${hits} words` + (missAll ? `, with ${missAll} slip${missAll>1?'s':''}.` : ' with no slips!'));
    Reward.showChest(stage, {again(){ if(dead) return; stage.innerHTML=''; stage.appendChild(root); trip=0; hits=0; missAll=0; used=[]; load(); }, home: goHome, info});
  }
  stage.__rhyme={trip:()=>trip, van:()=>T && T.van, need:()=>T ? T.need : 0, found:()=>found, miss:()=>missAll, busy:()=>busy,
    cards:()=>[...grid.children].map(n=>({syl:n.card.syl, van:n.card.van, ok:n.card.ok, off:n.disabled})), pick:i=>grid.children[i].click()};
  load();
  return ()=>{ dead=true; clearTimeout(idle); Hand.clear(); };
}
GAMES.rhyme = {ic:'🚂', vi:'Tàu vần', en:'Rhyme train', bg:'#6aa5c4', mascot:false, minLevel:1, maxLevel:2, start:startRhyme};
