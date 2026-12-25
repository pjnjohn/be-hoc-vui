'use strict';
/* =========================================================
   🧪 BẾP THỬ NGHIỆM (bản 300, MH3) – cảnh cuối của Bếp của bé: chọn 2–3 thứ, bấm xay, xem ra ly màu gì.
   Luật cố định: cùng thứ thì luôn cùng màu (klMix trộn màu theo trọng số, không ngẫu nhiên, không kể thứ tự).
   Tất và bóng bay nảy ra khỏi cối. Ly đã làm thì đứng trên kệ, chạm vào xem lại đã trộn gì; kệ không có ô trống hay số còn thiếu.
   Không nhiệm vụ, không màn kết. Lưu ở 'cooklab' trong kho mini (theo bé). CSS tiền tố kl-. Mọi lời: CHỜ DUYỆT.
   ========================================================= */
/* [hình, tên vi, tên en, màu, trọng số] */
const KL_IN = [
  ['🍓','dâu','strawberry',[232,58,84],1], ['🥭','xoài','mango',[255,184,40],1], ['🍌','chuối','banana',[252,228,130],1], ['🍊','cam','orange',[255,140,30],1],
  ['🍇','nho','grape',[118,62,168],1], ['🥝','kiwi','kiwi',[124,188,62],1], ['🥥','dừa','coconut',[250,247,240],1], ['🥛','sữa','milk',[255,252,246],1]
];
const KL_FUN = [['🧦','chiếc tất','sock'],['🎈','quả bóng bay','balloon']], KL_MAX=40;
const klKey = a => a.slice().sort((x,y)=>x-y).join('-');
function klMix(ids){ let w=0; const c=[0,0,0]; ids.forEach(i=>{ const [,,,rgb,k]=KL_IN[i]; w+=k; rgb.forEach((v,j)=>c[j]+=v*k); }); return c.map(v=>Math.round(v/w)); }
/* tên màu của ly: theo sắc độ, độ đậm, độ sáng */
function klName(c){
  const [r,g,b]=c.map(v=>v/255), M=Math.max(r,g,b), m=Math.min(r,g,b), d=M-m, L=(M+m)/2; let h=0;
  if(d) h = M===r ? ((g-b)/d+6)%6 : M===g ? (b-r)/d+2 : (r-g)/d+4; h*=60;
  if(d<.07) return L>.85 ? ['trắng','white'] : ['xám','grey'];
  if(d<.3 && L<.72 && (h<70 || h>330)) return ['nâu','brown'];
  if(h<12 || h>=322) return L>.6 || h>=322 ? ['hồng','pink'] : ['đỏ','red'];
  if(h<42) return L<.5 ? ['nâu','brown'] : ['cam','orange'];
  if(h<66) return ['vàng','yellow'];
  if(h<170) return ['xanh lá','green'];
  if(h<250) return ['xanh dương','blue'];
  return ['tím','purple'];
}
const klCss = c => `rgb(${c.join(',')})`;
function klNames(ids){ const v=ids.map(i=>KL_IN[i][LANG==='en' ? 2 : 1]), z=v.pop(); return v.join(', ')+tr(' và ',' and ')+z; }
function startCookLab(stage, ctx){
  const root=el('div','mg kl'), wrap=el('div','mg-wrap'), board=el('div','mg-board kl-board'), tray=el('div','mg-tray kl-tray'), shelf=el('div','kl-shelf');
  root.append(Mini.head(ctx, `🧪 ${tr('Bếp thử nghiệm','Kitchen lab')}`), wrap, shelf, tray); wrap.appendChild(board); stage.appendChild(root); ctx.off.push(Mini.fitStretch(wrap, board));
  const pal=el('div','kl-pal','🐰'), bub=el('div','kl-bub'), jar=el('div','kl-jar'), juice=el('div','kl-juice'), bits=el('div','kl-bits'), go=el('button','kl-go', `🌀 ${tr('Xay','Blend')}`), cup=el('div','kl-cup','<i></i>'), rec=el('div','kl-rec');
  jar.append(juice, bits); board.append(pal, bub, jar, go, cup, rec);
  let inJar=[], busy=false;
  const made=()=>{ const a=Mini.get('cooklab', []); return Array.isArray(a) ? a.filter(k=>typeof k==='string' && /^[0-7](-[0-7]){1,2}$/.test(k)) : []; };
  const tell=(vi, en)=>{ bub.textContent=tr(vi, en); animateOnce(bub,'kl-hop'); say(tr(vi, en)); };
  const btns=KL_IN.map((x,i)=>{ const b=el('button','mg-item kl-in', x[0]); b.dataset.i=i; b.setAttribute('aria-label', tr(x[1], x[2])); b.onclick=()=>toggle(i); tray.appendChild(b); return b; });
  KL_FUN.forEach((x,i)=>{ const b=el('button','mg-item kl-in kl-fun', x[0]); b.dataset.f=i; b.setAttribute('aria-label', tr(x[1], x[2])); b.onclick=()=>boing(x); tray.appendChild(b); });
  function paint(){ bits.innerHTML=inJar.map(i=>`<span>${KL_IN[i][0]}</span>`).join(''); btns.forEach((b,i)=>{ const on=inJar.includes(i); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); go.classList.toggle('ready', inJar.length>1); }
  function toggle(i){ if(busy) return; juice.style.height='0'; cup.classList.remove('on');  rec.textContent=''; const at=inJar.indexOf(i);
    if(at>=0){ inJar.splice(at,1); sfx.tap(); paint(); return; }
    if(inJar.length>=3){ sfx.tap(); animateOnce(jar,'kl-hop'); tell('Cối đầy rồi! Con bấm xay nhé!','The jar is full! Press blend!'); return; }
    inJar.push(i); sfx.drop && sfx.drop(); paint(); say(biSay(KL_IN[i][1], KL_IN[i][2])); }
  function boing(x){ if(busy) return; const n=el('span','kl-fly', x[0]); jar.appendChild(n); setTimeout(()=>n.remove(), 1100); sfx.boing(); tell(`Ơ, ${x[1]} nảy ra rồi! Hi hi!`, `Boing! The ${x[2]} popped out! Hee hee!`); }
  function show(ids, said){ const c=klMix(ids), n=klName(c); cup.classList.add('on'); cup.style.setProperty('--c', klCss(c)); rec.textContent=ids.map(i=>KL_IN[i][0]).join(' + '); animateOnce(cup,'kl-hop');
    if(said) tell(`Con cho ${klNames(ids)}, ly màu ${n[0]} lên rồi!`, `You used ${klNames(ids)}. The drink turned ${n[1]}!`); else tell(`Ly màu ${n[0]} này có ${klNames(ids)}.`, `This ${n[1]} drink has ${klNames(ids)}.`); }
  function blend(){ if(busy) return; if(inJar.length<2){ sfx.tap(); tell('Con chọn hai hoặc ba thứ rồi mình xay nhé!','Pick two or three things, then blend!'); return; }
    busy=true; stopSpeech(); const ids=inJar.slice().sort((a,b)=>a-b), k=klKey(ids); juice.style.background=klCss(klMix(ids)); juice.style.height='72%'; jar.classList.add('spin'); noise(1.4,'bandpass',600,0.05);
    later(()=>{ jar.classList.remove('spin'); inJar=[]; paint(); sfx.good(); burstAt(cup, 8); show(ids, true); Mini.set('cooklab', made().filter(x=>x!==k).concat([k]).slice(-KL_MAX)); drawShelf(); busy=false; }, 1500); }
  function drawShelf(){ shelf.innerHTML=''; made().reverse().forEach(k=>{ const ids=k.split('-').map(Number), b=el('button','kl-old','<i></i>'); b.style.setProperty('--c', klCss(klMix(ids))); b.dataset.k=k; b.setAttribute('aria-label', klNames(ids)); b.onclick=()=>{ if(busy) return; sfx.tap(); juice.style.height='0'; show(ids, false); }; shelf.appendChild(b); }); }
  go.onclick=blend; paint(); drawShelf(); tell('Con chọn hai hoặc ba thứ cho vào cối, rồi bấm xay nhé!','Pick two or three things for the jar, then press blend!');
  stage.__lab=()=>({inJar:inJar.slice(), busy, made:made(), color:cup.classList.contains('on') ? cup.style.getPropertyValue('--c') : '', rec:rec.textContent});
  stage.__auto=null;
}
