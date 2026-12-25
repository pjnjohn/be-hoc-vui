'use strict';
/* =========================================================
   🗣️ BÉ KỂ CHUYỆN (bản 286, KC2 – docs/superpowers/plans/2026-12-21-kc-ke-chuyen.md; báo cáo reports/Bé kể chuyện và luyện nói.md)
   - 🖼️ Xếp tranh: 10 bộ 3–4 tranh (vẽ trên canvas), bé kéo vào khung Đầu tiên / Sau đó / Tiếp theo / Cuối cùng.
     Sai thì tranh trượt nhẹ về khay, không âm báo, giọng đọc lại bức tranh; sai lần 2 thì khung đúng sáng nhẹ. Xong thì giọng đọc lại cả chuỗi bằng từ nối, rồi 🎤 "Con kể lại nhé" (≤ 60 giây).
   - ⭐ Kể lại theo biểu tượng: 5 biểu tượng (Ai, Chuyện gì, Cảm thấy, Làm gì, Kết thúc) cho 8 truyện có sẵn; 3 mức hỗ trợ
     (1: tranh + biểu tượng + câu gợi khi chạm; 2: chỉ biểu tượng; 3: khung trống). Mặc định theo lớp, mức nào cũng chọn được.
     Mỗi biểu tượng có 🎤 thu riêng (≤ 20 giây), cuối có ▶ nghe nối cả 5 đoạn.
   Không chấm bài kể, không nhận diện giọng, thu âm không bắt buộc. Giọng chỉ lưu trong máy (KidRec, khoá có tên bé).
   Lời gợi và câu nối do AI viết – CHỜ DUYỆT. Lưu theo bé: retellLv, retellDone (KID_KEYS). Tiền tố CSS: rt-
   ========================================================= */
const RT_LABELS = {3:[['Đầu tiên','First'],['Sau đó','Then'],['Cuối cùng','Finally']], 4:[['Đầu tiên','First'],['Sau đó','Then'],['Tiếp theo','Next'],['Cuối cùng','Finally']]};
/* mỗi bước: [emoji…, câu vi, câu en] – CHỜ DUYỆT */
const RT_SETS = [
  {id:'plant',  ic:'🌻', vi:'Trồng cây',      en:'Growing a plant', bg:'#e8f6e0', steps:[[['🌰','⛏️'],'bé gieo hạt xuống đất','I plant a seed'],[['💧','🌱'],'bé tưới nước, cây nảy mầm','I water it and it sprouts'],[['☀️','🌿'],'cây lớn dần dưới nắng','it grows in the sun'],[['🌻'],'cây nở hoa thật đẹp','it blooms into a flower']]},
  {id:'teeth',  ic:'😁', vi:'Đánh răng',      en:'Brushing teeth',  bg:'#e6f2ff', steps:[[['🧴','🦷'],'bé bóp kem đánh răng','I put on toothpaste'],[['😁','💦'],'bé chải răng thật kỹ','I brush my teeth well'],[['🥛','😊'],'bé súc miệng','I rinse my mouth'],[['😁','✨'],'răng bé sạch bóng','my teeth are clean']]},
  {id:'cake',   ic:'🎂', vi:'Làm bánh',       en:'Baking a cake',   bg:'#fff1e0', steps:[[['🥚','🥛'],'mẹ và bé lấy trứng, sữa','we get eggs and milk'],[['🥣'],'bé khuấy bột','I stir the batter'],[['🔥','⏲️'],'bánh vào lò nướng','the cake bakes in the oven'],[['🎂'],'cả nhà ăn bánh','we eat the cake']]},
  {id:'chick',  ic:'🐣', vi:'Gà con nở',      en:'A chick hatches', bg:'#fffbe0', steps:[[['🐔','🥚'],'gà mẹ ấp trứng','the hen sits on the egg'],[['🐣'],'vỏ trứng nứt ra','the egg cracks'],[['🐥'],'gà con chui ra','the chick comes out'],[['🐔','🐥'],'gà con đi theo mẹ','the chick follows its mum']]},
  {id:'rain',   ic:'☔', vi:'Đi trong mưa',   en:'A rainy walk',    bg:'#e7eefb', steps:[[['🌧️','🏠'],'trời đổ mưa','it starts to rain'],[['☂️','👢'],'bé lấy ô và ủng','I get my umbrella and boots'],[['🚶','☔'],'bé đi dưới mưa','I walk in the rain'],[['🏠','☕'],'bé về nhà uống sữa ấm','I go home for warm milk']]},
  {id:'dress',  ic:'👕', vi:'Mặc quần áo',    en:'Getting dressed', bg:'#f2ecff', steps:[[['👕'],'bé mặc áo','I put on my shirt'],[['👖'],'bé mặc quần','I put on my trousers'],[['🧦'],'bé đi tất','I put on my socks'],[['👟'],'bé đi giày','I put on my shoes']]},
  {id:'bath',   ic:'🛁', vi:'Đi tắm',         en:'Bath time',       bg:'#e4f7f7', steps:[[['🛁','💧'],'bé xả nước vào bồn','I fill the bath'],[['🧼'],'bé xoa xà phòng','I use the soap'],[['🚿'],'bé tráng nước sạch','I rinse off'],[['😊','🧸'],'bé thơm tho đi chơi','I am clean and ready to play']]},
  {id:'fly',    ic:'🦋', vi:'Con bướm',       en:'The butterfly',   bg:'#f0fae6', steps:[[['🥚','🍃'],'có một quả trứng trên lá','there is an egg on a leaf'],[['🐛','🍃'],'sâu nhỏ ăn lá','a caterpillar eats leaves'],[['🍂','💤'],'sâu ngủ trong kén','it sleeps in a cocoon'],[['🦋','🌸'],'bướm bay ra','a butterfly flies out']]},
  {id:'apple',  ic:'🍎', vi:'Hái táo',        en:'Picking apples',  bg:'#fdeeee', steps:[[['🌳','🍎'],'táo chín trên cây','apples are ripe on the tree'],[['🧺','🍎'],'bé hái táo bỏ vào giỏ','I pick apples into a basket'],[['💧','🍎'],'bé rửa táo','I wash an apple'],[['😋','🍎'],'bé ăn táo ngon','I eat a yummy apple']]},
  {id:'snow',   ic:'⛄', vi:'Người tuyết',    en:'The snowman',     bg:'#eef4fb', steps:[[['❄️','🌨️'],'tuyết rơi trắng','snow falls'],[['⛄'],'bé đắp người tuyết','I build a snowman'],[['☀️','💧'],'nắng lên, người tuyết tan','the sun melts the snowman']]}
];
const RT_ICONS = [
  {k:'who',   ic:'🙂', vi:'Ai',         en:'Who',        q:['Trong truyện có những ai?','Who is in the story?']},
  {k:'what',  ic:'❗', vi:'Chuyện gì',  en:'What',       q:['Bạn ấy gặp chuyện gì?','What happened?']},
  {k:'feel',  ic:'💗', vi:'Cảm thấy',   en:'Feelings',   q:['Bạn ấy cảm thấy thế nào?','How did they feel?']},
  {k:'do',    ic:'🏃', vi:'Làm gì',     en:'Actions',    q:['Rồi bạn ấy làm gì?','What did they do?']},
  {k:'end',   ic:'🏁', vi:'Kết thúc',   en:'Ending',     q:['Cuối cùng thế nào?','How did it end?']}
];
/* KC3 (bản 287): 📖 truyện không lời – mỗi trang: [nền, [emoji, x%, y%, cỡ]…]; không có chữ, bé tự nghĩ lời */
const RT_TALES = [
  {id:'balloon', ic:'🎈', vi:'Quả bóng bay', en:'The balloon', pages:[
    ['day',[['👧',36,66,1.5],['🎈',46,38,1.2]]], ['wind',[['👧',26,68,1.4],['💨',52,44,1],['🎈',76,24,1]]], ['day',[['🌳',66,50,2.6],['🎈',68,24,.9],['👧',26,68,1.4],['😢',26,42,.6]]],
    ['day',[['🌳',66,50,2.6],['🐦',54,20,.9],['🎈',68,24,.9],['👧',26,68,1.4]]], ['day',[['👧',36,66,1.5],['🎈',48,38,1.2],['🐦',68,34,.9],['💗',58,20,.6]]]]},
  {id:'moon', ic:'🌙', vi:'Gấu và mặt trăng', en:'Bear and the moon', pages:[
    ['night',[['🐻',28,64,1.6],['🌙',76,20,1.2]]], ['lake',[['🐻',24,54,1.4],['🌙',74,16,1],['🌙',70,80,.9]]], ['lake',[['🐻',40,56,1.4],['💦',60,72,1],['🌙',74,16,1]]],
    ['night',[['🐻',34,64,1.6],['🐰',62,68,1.2],['👆',62,42,.7],['🌙',76,16,1.2]]], ['night',[['🐻',36,66,1.6],['🐰',58,70,1.2],['💤',46,38,.8],['🌙',76,18,1.2]]]]},
  {id:'puppy', ic:'🐶', vi:'Cún con lạc đường', en:'The lost puppy', pages:[
    ['rain',[['🐶',50,68,1.4],['😢',62,46,.6]]], ['rain',[['👦',28,64,1.5],['☔',40,40,1],['🐶',70,70,1.2]]], ['home',[['👦',32,64,1.5],['🐶',62,70,1.2],['🍖',76,76,.8]]],
    ['day',[['👦',26,66,1.4],['🐶',46,72,1.1],['🏠',76,54,1.8]]], ['day',[['🐕',36,64,1.6],['🐶',56,70,1.1],['💗',46,36,.8],['👦',80,66,1.3]]]]},
  {id:'egg', ic:'🥚', vi:'Quả trứng lạ', en:'The strange egg', pages:[
    ['day',[['🐔',34,64,1.5],['🥚',62,72,1.2],['❓',62,42,.8]]], ['day',[['🐔',50,58,1.6],['🥚',50,80,1]]], ['day',[['🐔',28,64,1.4],['🐣',60,70,1.3],['✨',60,44,.8]]],
    ['lake',[['🐔',22,50,1.3],['🦆',64,72,1.3],['💦',78,78,.7]]], ['day',[['🐔',34,64,1.5],['🦆',58,70,1.2],['💗',46,38,.8]]]]}
];
/* KC3: 🇬🇧 kể lại 3 câu sau đồng dao tiếng Anh ngắn: [emoji, câu Anh, nghĩa] – CHỜ DUYỆT */
const RT_EN = [
  {id:'en-humpty', steps:[['🥚','Humpty sat on a wall.','Humpty ngồi trên tường.'],['🤕','he had a great fall.','bạn ấy ngã một cú đau.'],['👑','the king\'s men tried to help.','lính của nhà vua đến giúp.']]},
  {id:'en-hickory', steps:[['🐭','the mouse ran up the clock.','chuột chạy lên đồng hồ.'],['🕐','the clock struck one.','đồng hồ điểm một giờ.'],['💨','the mouse ran down.','chuột chạy xuống.']]},
  {id:'en-jack', steps:[['⛰️','Jack and Jill went up the hill.','Jack và Jill lên đồi.'],['🤕','Jack fell down.','Jack bị ngã.'],['👧','Jill came tumbling after.','Jill lăn xuống theo.']]},
  {id:'en-diddle', steps:[['🎻','the cat played the fiddle.','mèo kéo đàn.'],['🐄','the cow jumped over the moon.','bò nhảy qua mặt trăng.'],['🥄','the dish ran away with the spoon.','cái đĩa chạy trốn cùng cái thìa.']]},
  {id:'en-rain', steps:[['🌧️','it was raining.','trời đang mưa.'],['👦','Johnny wanted to play.','Johnny muốn đi chơi.'],['☀️','the rain went away.','mưa tạnh.']]}
];
const RT_FTF=['First','Then','Finally'];
const Retell = {
  /* một trang truyện không lời (canvas) */
  scene(pg, W, H){ const c=document.createElement('canvas'), d=Math.min(2, window.devicePixelRatio || 1); c.width=Math.round(W*d); c.height=Math.round(H*d); c.style.width=W+'px'; c.style.height=H+'px'; const x=c.getContext('2d'); x.scale(d, d);
    const [bg, items]=pg, SKY={day:['#cfeaff','#f3fbff'], wind:['#c9dfee','#eef6fa'], night:['#2f3a6b','#5a6aa6'], lake:['#33406f','#5f70a8'], rain:['#a9b8c9','#d8e0e8'], home:['#ffe9cf','#fff6e8']}[bg], G={day:'#a9d98c', wind:'#b4d79a', night:'#4d6e58', lake:'#4d6e58', rain:'#8fb58a', home:'#d9b48a'}[bg];
    const g=x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, SKY[0]); g.addColorStop(1, SKY[1]); x.fillStyle=g; x.fillRect(0, 0, W, H);
    if(bg==='night' || bg==='lake'){ x.fillStyle='rgba(255,255,255,.8)'; for(let i=0;i<18;i++){ x.beginPath(); x.arc((i*61%100)/100*W, (i*37%45)/100*H, 1.2+(i%3)*.6, 0, 7); x.fill(); } }
    x.fillStyle=G; if(bg==='home') x.fillRect(0, H*.72, W, H); else { x.beginPath(); x.moveTo(0, H*.7); x.quadraticCurveTo(W*.3, H*.58, W*.62, H*.7); x.quadraticCurveTo(W*.85, H*.76, W, H*.66); x.lineTo(W, H); x.lineTo(0, H); x.fill(); }
    if(bg==='lake'){ x.fillStyle='#7fa6dc'; x.beginPath(); x.ellipse(W*.66, H*.8, W*.36, H*.15, 0, 0, 7); x.fill(); }
    if(bg==='rain'){ x.strokeStyle='rgba(70,100,140,.5)'; x.lineWidth=2; for(let i=0;i<40;i++){ const a=(i*47%100)/100*W, b=(i*29%100)/100*H; x.beginPath(); x.moveTo(a, b); x.lineTo(a-5, b+13); x.stroke(); } }
    x.fillStyle='#000'; x.textAlign='center'; x.textBaseline='middle'; const u=Math.min(W/4.6, H/3.6); items.forEach(([e, px, py, s])=>{ x.font=Math.round(u*s)+'px sans-serif'; x.fillText(e, W*px/100, H*py/100); });
    return c; },
  /* các lượt kể của bé đang chơi, mới nhất trước: [{story, tid, key}] */
  tales(){ const out=[], seen={}; KidRec.mine().forEach(k=>{ const t=KidRec.tale(k); if(!t || seen[t]) return; seen[t]=1; const p=t.split('|'); if(RT_TALES.some(x=>x.id===p[3])) out.push({story:p[3], tid:p[4], key:'wl|'+p[3]+'|'+p[4]}); }); return out; },
  /* phát nối các trang: show(trang) trước khi phát; trang chưa thu thì dừng 1,6 giây rồi sang trang sau */
  playTale(key, n, show, ok){ return new Promise(done=>{ let i=0; const go=()=>{ if(!ok()) return done(false); if(i>=n) return done(true); const pg=i++; show(pg); let once=false; const nx=()=>{ if(!once){ once=true; go(); } };
      const a=KidRec.url(key, pg) ? KidRec.play(key, pg) : null; if(a){ a.onended=nx; a.onerror=nx; this.audio=a; } else later(nx, 1600); }; go(); }); },
  lv(){ const v=+store.get('retellLv', 0); if(v>=1 && v<=3) return v; const g=typeof levelNum==='function' ? levelNum() : 0; return g<=0 ? 1 : g<=2 ? 2 : 3; },   // mặc định theo lớp, chọn được mọi mức
  done(){ const a=store.get('retellDone', []); return Array.isArray(a) ? a : []; },
  mark(id){ const a=this.done().filter(x=>x!==id); a.push(id); store.set('retellDone', a.slice(-40)); },
  next(){ const d=this.done(); return RT_SETS.find(s=>!d.includes(s.id)) || RT_SETS[0]; },
  stories(){ if(typeof STORIES==='undefined') return []; return STORIES.filter(s=>s.grp==='fun' && s.pages && s.pages.length>=3 && s.pages.length<=6).slice(0, 8); },
  /* tranh một bước (canvas) */
  pic(set, i, S){ const c=document.createElement('canvas'), d=Math.min(2, window.devicePixelRatio || 1); c.width=c.height=Math.round(S*d); c.style.width=c.style.height=S+'px'; const x=c.getContext('2d'); x.scale(d, d);
    x.fillStyle=set.bg; x.beginPath(); x.roundRect ? x.roundRect(0, 0, S, S, S*0.12) : x.rect(0, 0, S, S); x.fill(); x.fillStyle='rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(S/2, S*0.86, S*0.42, S*0.08, 0, 0, Math.PI*2); x.fill();
    const em=set.steps[i][0], n=em.length; x.textAlign='center'; x.textBaseline='middle'; x.fillStyle='#000';
    em.forEach((e, k)=>{ const big=k===n-1 || n===1, f=Math.round(S*(n===1 ? 0.56 : big ? 0.46 : 0.3)); x.font=f+'px sans-serif'; const cx=n===1 ? S/2 : S*(0.32+0.38*(k/(n-1))), cy=n===1 ? S*0.5 : big ? S*0.56 : S*0.34; x.fillText(e, cx, cy); });
    return c; },
  say(t){ try{ say(t); }catch(e){} },
  chain(set){ const L=RT_LABELS[set.steps.length]; return set.steps.map((s, i)=>tr(L[i][0]+', '+s[1]+'.', L[i][1]+', '+s[2]+'.')).join(' '); }
};
/* HN3: câu chọn sẵn cho truyện không lời, hợp mọi trang – CHỜ DUYỆT */
const RT_PICKS=[['😊','Bạn ấy đang vui.','They are happy.'], ['🤔','Bạn ấy đang nghĩ xem làm gì.','They are thinking what to do.'], ['➡️','Rồi bạn ấy đi tiếp.','Then they go on.']];
function startRetell(stage){
  const s0=session, alive=()=>session===s0 && stage.isConnected, root=el('div','rt-game'); stage.appendChild(root); let audio=null, run=0;
  const stopAudio=()=>{ run++; [audio, Retell.audio].forEach(a=>{ if(a) try{ a.pause(); }catch(e){} }); audio=Retell.audio=null; };
  const head=(title, back)=>{ const h=el('div','rt-head'), b=el('button','rt-back','↩️'); b.setAttribute('aria-label', tr('Quay lại','Back')); b.onclick=()=>{ sfx.tap(); KidRec.stop(); stopAudio(); back(); }; h.append(b, el('b','rt-title', title)); return h; };
  /* alt (HN3): các câu bé chạm để máy kể hộ khi bật Chọn hình thay nói */
  const micBtn=(key, pg, secs, label, alt)=>{ const b=el('button','rt-mic','🎤 <b>'+label+'</b>'), p=el('button','rt-play','▶'); p.setAttribute('aria-label', tr('Nghe lại','Play')); p.hidden=!KidRec.url(key, pg);
    b.onclick=async()=>{ sfx.tap(); if(KidRec.rec){ KidRec.stop(); return; } const old=KidRec.SECS; KidRec.SECS=secs; b.classList.add('rec');
      const ok=await KidRec.start(key, pg, saved=>{ KidRec.SECS=old; b.classList.remove('rec'); if(saved) p.hidden=false; }); if(!ok){ KidRec.SECS=old; b.classList.remove('rec'); Retell.say(tr('Máy chưa cho thu giọng. Con kể cho bố mẹ nghe nhé!','This device cannot record. Tell a grown-up instead!')); } };
    p.onclick=()=>{ sfx.tap(); stopAudio(); audio=KidRec.play(key, pg); }; const w=el('div','rt-microw'); w.append(b, p); if(alt && alt.length && PickSay.on()){ b.hidden=true; w.classList.add('rt-pick'); PickSay.row(w, alt.map(([ic, t])=>({ic, t, say:()=>{ KidRec.stop(); stopAudio(); return Retell.say(t); }})), null, true); } return w; };
  /* ---- menu ---- */
  const menu=()=>{ root.innerHTML=''; const box=el('div','rt-menu');
    box.appendChild(el('div','rt-mtitle', '🗣️ '+tr('Bé kể chuyện','Story time')));
    [['🖼️', tr('Xếp tranh','Picture order'), ()=>order(Retell.next())], ['⭐', tr('Kể lại theo biểu tượng','Retell with icons'), ()=>icons(0)], ['📖', tr('Truyện không lời','Wordless stories'), ()=>shelf()], ['🇬🇧', 'Retell in English', ()=>english(0)]].forEach(([ic, t, go], i)=>{ const b=el('button','rt-mbtn', `<span>${ic}</span><b>${t}</b>`); b.dataset.s=['order','icons','tale','en'][i]; b.onclick=()=>{ sfx.tap(); go(); }; box.appendChild(b); });
    root.appendChild(box); say(tr('Hôm nay con muốn kể chuyện nào?','What story shall we tell today?')); };
  /* ---- 🖼️ Xếp tranh ---- */
  const order=set=>{ root.innerHTML=''; stopAudio(); const n=set.steps.length, L=RT_LABELS[n];
    const top=el('div','rt-top'); top.appendChild(head(set.ic+' '+tr(set.vi, set.en), menu)); root.appendChild(top);
    const picks=el('div','rt-sets'); RT_SETS.forEach(s=>{ const b=el('button','rt-set'+(s===set ? ' on' : ''), s.ic); b.setAttribute('aria-label', tr(s.vi, s.en)); b.onclick=()=>{ sfx.tap(); order(s); }; picks.appendChild(b); }); top.appendChild(picks);
    const slots=el('div','rt-slots'), tray=el('div','rt-tray'), R=root.getBoundingClientRect(), S=Math.round(Math.max(64, Math.min(190, (R.width-28-(n-1)*10)/n-12, (R.height-(R.height<420 ? 150 : 230))/2))); let placed=0; root.style.setProperty('--rt-s', S+'px');
    const slotEls=L.map((l, i)=>{ const s=el('div','rt-slot'); s.dataset.i=i; const lab=el('button','rt-lab', tr(l[0], l[1])); lab.onclick=()=>{ sfx.tap(); Retell.say(tr(l[0], l[1])); }; s.append(el('div','rt-hole'), lab); slots.appendChild(s); return s; });
    const order0=set.steps.map((_, i)=>i); for(let k=0;k<5;k++) order0.sort(()=>Math.random()-0.5); if(order0.every((v, i)=>v===i)) order0.reverse();
    order0.forEach(i=>{ let miss=0; const t=el('div','rt-tile'); t.dataset.i=i; t.appendChild(Retell.pic(set, i, S)); tray.appendChild(t);
      draggable(t, {onStart(){ t.classList.add('drag'); t.style.transition='none'; }, onMove(dx, dy){ t.style.transform=`translate(${dx}px,${dy}px)`; },
        onDrop(x, y){ t.classList.remove('drag'); const hit=slotEls.find(s=>{ const r=s.getBoundingClientRect(); return x>=r.left && x<=r.right && y>=r.top && y<=r.bottom; });
          if(hit && +hit.dataset.i===i && !hit.classList.contains('full')){ t.style.transition='none'; t.style.transform=''; hit.querySelector('.rt-hole').appendChild(t); hit.classList.add('full'); t.locked=true; hit.classList.remove('rt-glow'); placed++; sfx.tap(); Retell.say(tr(L[i][0]+', '+set.steps[i][1], L[i][1]+', '+set.steps[i][2]));
            if(placed===n) later(()=>finish(), 900); }
          else { t.style.transition='transform .35s ease-out'; t.style.transform=''; if(hit && !hit.classList.contains('full')){ miss++; Retell.say(tr(set.steps[i][1], set.steps[i][2])); if(miss>=2) slotEls[i].classList.add('rt-glow'); } } } }); });   // sai: trượt nhẹ về khay, không âm báo; lần 2 khung đúng sáng
    root.append(slots, tray);
    const finish=()=>{ if(!alive() || !tray.isConnected) return; tray.remove(); Retell.mark(set.id); const txt=Retell.chain(set); const end=el('div','rt-done'); end.appendChild(el('p','rt-chain', txt));
      end.appendChild(micBtn('retell|'+set.id, 0, 60, tr('Con kể lại nhé','Tell it back'), set.steps.map((s, i)=>['', tr(L[i][0]+', '+s[1], L[i][1]+', '+s[2])]))); const nx=el('button','rt-next','➡️ '+tr('Bộ khác','Another one')); nx.onclick=()=>{ sfx.tap(); order(Retell.next()); }; end.appendChild(nx);
      root.appendChild(end); Retell.say(txt); };
    say(tr('Con xếp tranh theo thứ tự nhé: đầu tiên, sau đó, cuối cùng.','Put the pictures in order: first, then, finally.')); };
  /* ---- ⭐ Kể lại theo biểu tượng ---- */
  const icons=k=>{ root.innerHTML=''; stopAudio(); const L=Retell.stories(); if(!L.length){ menu(); return; } const st=L[k % L.length], lv=Retell.lv();
    const top=el('div','rt-top'); top.appendChild(head('⭐ '+tr(st.vi, st.en), menu)); root.appendChild(top);
    const bar=el('div','rt-lvbar'); [1, 2, 3].forEach(v=>{ const b=el('button','rt-lv'+(v===lv ? ' on' : ''), tr('Mức ','Level ')+v); b.dataset.lv=v; b.onclick=()=>{ sfx.tap(); store.set('retellLv', v); icons(k); }; bar.appendChild(b); });
    const sb=el('div','rt-sts'); L.forEach((s, i)=>{ const b=el('button','rt-st'+(i===k % L.length ? ' on' : ''), s.ic); b.setAttribute('aria-label', tr(s.vi, s.en)); b.onclick=()=>{ sfx.tap(); icons(i); }; sb.appendChild(b); });
    top.append(bar, sb);
    const grid=el('div','rt-icons rt-lv'+lv);
    RT_ICONS.forEach((I, i)=>{ const c=el('div','rt-icard'); c.dataset.k=I.k;
      if(lv<=2){ const b=el('button','rt-icon', `<span>${I.ic}</span><b>${tr(I.vi, I.en)}</b>`); b.onclick=()=>{ sfx.tap(); if(lv===1) Retell.say(tr(I.q[0], I.q[1])); else Retell.say(tr(I.vi, I.en)); }; c.appendChild(b); }
      else c.appendChild(el('div','rt-blank', String(i+1)));
      if(lv===1){ const pg=st.pages[Math.min(st.pages.length-1, Math.round(i*(st.pages.length-1)/4))], ems=(pg && pg.pic || []).slice(0, 2).map(e=>Array.isArray(e) ? e[0] : e).join(' '); if(ems) c.appendChild(el('div','rt-hint', ems)); }
      { const p0=st.pages[Math.min(st.pages.length-1, Math.round(i*(st.pages.length-1)/4))]; c.appendChild(micBtn('retell|'+st.id, i, 20, String(i+1), [[I.ic, splitSent(tr(p0.vi, p0.en))[0]]])); } grid.appendChild(c); });
    const all=el('button','rt-all','▶ '+tr('Nghe cả 5 đoạn','Play all 5'));
    all.onclick=()=>{ sfx.tap(); stopAudio(); let i=0; const go=()=>{ if(!alive()) return; while(i<5 && !KidRec.url('retell|'+st.id, i)) i++; if(i>=5) return; const a=audio=KidRec.play('retell|'+st.id, i++); if(a) a.onended=go; else go(); }; go(); };
    root.append(grid, all); Retell.mark('st:'+st.id);
    say(tr('Con nhớ truyện «'+st.vi+'» không? Mình kể lại theo từng biểu tượng nhé.','Do you remember "'+st.en+'"? Let\'s retell it one icon at a time.')); };
  /* ---- 📖 Truyện không lời ---- */
  const shelf=()=>{ root.innerHTML=''; stopAudio(); const top=el('div','rt-top'); top.appendChild(head('📖 '+tr('Truyện không lời','Wordless stories'), menu)); root.appendChild(top);
    const R=root.getBoundingClientRect(), col=R.width<600 || R.height>R.width ? 2 : 4, W=Math.round(Math.min(230, (R.width-24-(col-1)*12)/col)), H=Math.round(Math.min(W*.72, R.height*.3));
    const g=el('div','rt-shelf'); RT_TALES.forEach(T=>{ const b=el('button','rt-book'); b.dataset.id=T.id; b.append(Retell.scene(T.pages[0], W, H), el('b', null, tr(T.vi, T.en))); b.onclick=()=>{ sfx.tap(); tale(T, Date.now().toString(36), 0); }; g.appendChild(b); }); root.appendChild(g);
    const L=Retell.tales(); if(L.length){ const m=el('div','rt-mine'); m.appendChild(el('b','rt-mineh', tr('Truyện của con','My stories'))); L.forEach(t=>{ const T=RT_TALES.find(x=>x.id===t.story), b=el('button','rt-tale','▶ '+T.ic); b.dataset.tid=t.tid; b.setAttribute('aria-label', tr(T.vi, T.en)); b.onclick=()=>{ sfx.tap(); tale(T, t.tid, 0, true); }; m.appendChild(b); }); root.appendChild(m); }
    say(tr('Truyện này không có chữ. Con nhìn tranh rồi tự kể nhé!','These stories have no words. Look and tell your own!')); };
  const tale=(T, tid, pg, auto)=>{ root.innerHTML=''; stopAudio(); const key='wl|'+T.id+'|'+tid, n=T.pages.length, my=run, ok=()=>alive() && run===my;
    const top=el('div','rt-top'); top.appendChild(head(T.ic+' '+tr(T.vi, T.en), shelf)); const dots=el('div','rt-dots'); T.pages.forEach((_, i)=>dots.appendChild(el('i', (i===pg ? 'on' : '')+(KidRec.url(key, i) ? ' ok' : '')))); top.appendChild(dots); root.appendChild(top);
    const view=el('div','rt-view'); root.appendChild(view); const row=el('div','rt-row'), nav=(ic, d, lb)=>{ const b=el('button','rt-nav', ic); b.setAttribute('aria-label', lb); b.disabled=pg+d<0 || pg+d>=n; b.onclick=()=>{ sfx.tap(); KidRec.stop(); tale(T, tid, pg+d); }; return b; };
    const all=el('button','rt-all','▶ '+tr('Truyện của con','My story')); all.onclick=()=>{ sfx.tap(); KidRec.stop(); tale(T, tid, 0, true); };
    row.append(nav('◀', -1, tr('Trang trước','Previous page')), micBtn(key, pg, 30, tr('Kể trang này','Tell this page'), RT_PICKS.map(x=>[x[0], tr(x[1], x[2])])), nav('▶', 1, tr('Trang sau','Next page')), all); root.appendChild(row);
    const show=i=>{ const r=view.getBoundingClientRect(), W=Math.round(Math.min(r.width, r.height*1.6)), H=Math.round(Math.min(r.height, W/1.35)); view.innerHTML=''; view.appendChild(Retell.scene(T.pages[i], W, H)); view.dataset.pg=i; dots.querySelectorAll('i').forEach((d, k)=>d.classList.toggle('on', k===i)); };
    show(pg); if(auto) Retell.playTale(key, n, show, ok).then(end=>{ if(end && ok()) later(()=>{ if(ok()) shelf(); }, 2500); }); };
  /* ---- 🇬🇧 Kể lại bằng tiếng Anh ---- */
  const english=k=>{ root.innerHTML=''; stopAudio(); stopSpeech(); const L=RT_EN.map(e=>[e, STORIES.find(s=>s.id===e.id)]).filter(x=>x[1]); if(!L.length){ menu(); return; } const [E, st]=L[k % L.length], my=run, ok=()=>alive() && run===my, en=t=>speakRaw(t, 'en', {rate:0.85, sc:1/0.85});
    const top=el('div','rt-top'); top.appendChild(head(st.ic+' '+st.en, menu)); const sb=el('div','rt-sts'); L.forEach(([, s], i)=>{ const b=el('button','rt-st'+(i===k % L.length ? ' on' : ''), s.ic); b.setAttribute('aria-label', s.en); b.onclick=()=>{ sfx.tap(); english(i); }; sb.appendChild(b); }); top.appendChild(sb); root.appendChild(top);
    const hear=el('button','rt-all rt-hear','📖 '+tr('Nghe truyện','Hear the story')); hear.onclick=async()=>{ sfx.tap(); stopSpeech(); for(const p of st.pages){ if(!ok()) return; await en(p.en.replace(/\n/g, ' ')); } }; root.appendChild(hear);
    const box=el('div','rt-lines'); E.steps.forEach(([ic, t, vi], i)=>{ const s=RT_FTF[i]+', '+t, b=el('button','rt-line', '<span>'+ic+'</span><span class="rt-lt"><b>'+s+'</b>'+(LANG==='vi' ? '<small>'+vi+'</small>' : '')+'</span>'); b.dataset.t=s; b.onclick=()=>{ sfx.tap(); stopSpeech(); en(s); }; box.appendChild(b); }); root.appendChild(box);
    const row=el('div','rt-row'); row.append(micBtn('retell|vi-'+E.id, 0, 60, tr('Kể bằng tiếng Việt trước','In Vietnamese first')), micBtn('retell|'+E.id, 0, 60, 'Tell it in English'));
    if(PickSay.on()) row.hidden=true; root.appendChild(row); Retell.mark('en:'+E.id);
    say(tr('Con chạm từng câu để nghe, rồi kể lại nhé.','Tap each line to listen, then retell it.')); };
  menu();
  return ()=>{ KidRec.stop(); stopAudio(); stopSpeech(); };
}
GAMES.retell = {ic:'🗣️', vi:'Bé kể chuyện', en:'Story time', bg:'#f48fb1', start:startRetell};
