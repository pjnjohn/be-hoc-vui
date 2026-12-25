'use strict';
/* =========================================================
   👂 NGHE – CHỌN, NHÌN – CHỌN, TRÒ ÂM THANH MẦM NON (bản 243, GC5b). Nạp sau viet.js, thêm dạng câu vào VIET_TASKS.
   - Bộ NGHE – CHỌN: cặp tiếng khác nhau đúng MỘT chỗ mà giọng chuẩn đọc phân biệt được: hỏi/ngã, l/n, n/ng cuối, t/c cuối, âm đệm.
     Không có cặp tr/ch, s/x, r/d/gi, c/k, g/gh, ng/ngh (giọng Bắc đọc như nhau → dạy bằng mắt).
   - Bộ NHÌN – CHỌN: tr/ch, s/x, r/d/gi, v/d (tranh + chỗ trống, mẹo theo họ từ); c/k, g/gh, ng/ngh kéo cả họ vào hai giỏ.
   - Chọn vùng (viRegion, lưu theo bé): chỉ đổi thứ tự / tỉ lệ (60% bộ của vùng), không ẩn bộ nào. Theo kinh nghiệm dạy học, chưa có số liệu so sánh.
   - Mầm non: Nghe thanh (4 thanh: ngang, huyền, sắc, nặng), Vỗ tay đếm tiếng, Cùng vần không? – không thẻ chữ.
   - viListen (lưu theo bé): số lần nghe đúng ngay theo bộ, chỉ để xếp bộ nào ôn trước, không hiện cho bé.
   - viListenOff (lưu theo bé): cặp bố mẹ nghe thử thấy giọng đọc giống nhau → bỏ khỏi bộ nghe.
   Không phạt: không âm sai; sai 2 lần thì bàn tay chỉ. Không có tệp âm thanh – đọc bằng giọng AI / giọng máy.
   ========================================================= */
/* [tiếng 1, hình 1, tiếng 2, hình 2] – hình '' khi không vẽ được */
const VI_LISTEN = [
  {id:'hoinga', vi:'Hỏi hay ngã', tip:'Thanh hỏi: giọng đi xuống rồi lên nhẹ. Thanh ngã: giọng lên cao, gãy ở giữa.', pairs:[
    ['cổ','','cỗ','🍱'],['mở','📂','mỡ',''],['bảo','',  'bão','🌀'],['đổ','','đỗ',''],['nghỉ','🛋️','nghĩ','🤔'],['vẻ','','vẽ','🎨'],
    ['sửa','🔧','sữa','🥛'],['mủ','','mũ','🧢'],['giả','','giã',''],['lẻ','','lẽ',''],['ngủ','😴','ngũ',''],['rổ','🧺','rỗ',''],
    ['củ','🥕','cũ',''],['nở','🌸','nỡ',''],['hổ','🐯','hỗ',''],['bể','🐠','bễ',''],['sẻ','🐦','sẽ',''],['vải','👕','vãi',''],['ngả','','ngã',''],['kỷ','','kỹ','']]},
  {id:'ln', vi:'l hay n', tip:'Chữ l: lưỡi chạm lợi, hơi ra hai bên miệng. Chữ n: hơi ra đằng mũi.', pairs:[
    ['lo','','no',''],['làng','🏘️','nàng','👸'],['lắm','','nắm','✊'],['lá','🍃','ná',''],['lửa','🔥','nửa','🌓'],['lên','⬆️','nên',''],
    ['lòng','','nòng',''],['lọ','🏺','nọ',''],['lạ','','nạ','🎭'],['long','','nong',''],['lút','','nút','🔘'],['lối','','nối','🔗'],
    ['lấp','','nấp',''],['lẻ','','nẻ',''],['lặn','','nặn',''],['lan','','nan',''],['lốt','','nốt','🎵'],['lương','','nương',''],['lóng','','nóng','🥵'],['lề','','nề','']]},
  {id:'nng', vi:'n hay ng cuối', tip:'n cuối: đầu lưỡi chạm lợi trên. ng cuối: miệng mở, lưỡi lùi về sau.', pairs:[
    ['bàn','','bàng','🌳'],['lan','','lang',''],['tan','','tang',''],['man','','mang',''],['ban','','bang',''],['hàn','','hàng',''],
    ['sàn','','sàng',''],['chăn','🛌','chăng',''],['khăn','🧣','khăng',''],['căn','','căng',''],['lăn','','lăng',''],['tân','','tâng',''],
    ['bên','','bênh',''],['lên','⬆️','lênh',''],['tin','','tinh',''],['xin','🙏','xinh',''],['kín','','kính','👓'],['chín','9️⃣','chính',''],['đan','🧶','đang',''],['tần','','tầng','🏢']]},
  {id:'tc', vi:'t hay c cuối', tip:'t cuối: đầu lưỡi chạm lợi trên. c cuối: lưỡi lùi về sau, miệng mở.', pairs:[
    ['bát','🥣','bác',''],['mắt','👁️','mắc',''],['cát','🏖️','các',''],['mát','','mác',''],['lát','','lác',''],['tắt','','tắc',''],
    ['sắt','','sắc',''],['bật','','bậc',''],['bất','','bấc',''],['tất','🧦','tấc',''],['nhất','🥇','nhấc',''],['đút','','đúc',''],
    ['rút','','rúc',''],['bụt','','bục',''],['lụt','','lục',''],['mút','','múc',''],['sút','⚽','súc',''],['hạt','🌰','hạc',''],['vát','','vác',''],['phát','','phác','']]},
  {id:'glide', vi:'Có âm đệm o, u', tip:'Âm đệm o, u: môi tròn lại trước rồi mới mở ra (ta – toa).', pairs:[
    ['ta','','toa','🚃'],['la','','loa','📢'],['hạ','','hoạ',''],['khe','','khoe',''],['khi','','khuy',''],['hi','','huy','🎖️'],
    ['thế','','thuế',''],['hệ','','huệ',''],['tán','','toán','🔢'],['hàn','','hoàn',''],['khai','','khoai','🍠'],['lan','','loan',''],
    ['ngan','','ngoan',''],['xăn','','xoăn',''],['hạt','🌰','hoạt',''],['tà','','toà','🏢'],['hè','','hoè',''],['nhè','','nhoè','']]}
];
/* bộ nhìn – chọn: chữ đầu dễ lẫn khi nghe (giọng chuẩn Bắc đọc như nhau) – học theo họ từ */
const VI_LOOK = [
  {id:'trch', on:['tr','ch'], tip:'Mẹo: nhớ cả họ từ. tr: trâu, tre, trống, trăng, trường. ch: chó, chim, chuối, chổi.', words:{
    tr:[['🐃','trâu'],['🎋','tre'],['🥁','trống'],['🌙','trăng'],['🏫','trường'],['🥚','trứng'],['🖼️','tranh'],['🍵','trà'],['👶','trẻ em']],
    ch:[['🐶','chó'],['🐦','chim'],['🍌','chuối'],['🧹','chổi'],['🔑','chìa khoá'],['🔔','chuông'],['🥣','cháo'],['🦶','chân'],['🍾','chai']]}},
  {id:'sx', on:['s','x'], tip:'Mẹo: nhớ cả họ từ. s: sao, sách, sữa, sóc, sâu. x: xe, xoài, xương, xà phòng.', words:{
    s:[['⭐','sao'],['📚','sách'],['🥛','sữa'],['🐿️','sóc'],['🦁','sư tử'],['🐛','sâu'],['🐚','sò'],['⚡','sấm']],
    x:[['🚗','xe'],['🥭','xoài'],['🦴','xương'],['🧼','xà phòng'],['🌭','xúc xích'],['🎪','xiếc'],['🌿','xanh lá']]}},
  {id:'rdgi', on:['r','d','gi'], tip:'Mẹo: nhớ cả họ từ. r: rùa, rau, rắn, răng. d: dưa, dừa, dê, dù. gi: giày, gió, giường, giấy.', words:{
    r:[['🐢','rùa'],['🥬','rau'],['🐍','rắn'],['🦷','răng'],['🌲','rừng'],['🐉','rồng'],['🌾','ruộng']],
    d:[['🍉','dưa hấu'],['🥥','dừa'],['🐐','dê'],['☂️','dù'],['🍓','dâu tây'],['🦗','dế']],
    gi:[['👟','giày'],['🌬️','gió'],['🛏️','giường'],['📄','giấy'],['💧','giọt nước'],['🧺','giỏ']]}},
  {id:'vd', on:['v','d'], tip:'Mẹo: nhớ cả họ từ. v: voi, vịt, vở, váy, vua. d: dưa, dừa, dê, dù.', words:{
    v:[['🐘','voi'],['🦆','vịt'],['📒','vở'],['👗','váy'],['👑','vua'],['🏸','vợt'],['🏡','vườn']],
    d:[['🍉','dưa hấu'],['🥥','dừa'],['🐐','dê'],['☂️','dù'],['🍓','dâu tây'],['🦗','dế']]}}
];
/* vùng: bộ xếp trước (chỉ đổi thứ tự, 60% lượt) */
const VI_REGION_SETS = {bac:['ln','trch','sx','rdgi'], trung:['hoinga','nng','tc'], nam:['hoinga','vd','nng','tc']};
const VI_REGION_NAME = {bac:'Bắc', trung:'Trung', nam:'Nam', '':'Không chọn'};
/* mầm non */
const MN_TONE4 = [['ngang','➖'],['huyền','↘️'],['sắc','↗️'],['nặng','⬇️']];
const MN_TONE_WORDS = {ngang:['ba','ca','me','xe','hoa','mưa','con'], huyền:['bà','gà','nhà','mèo','dừa','bàn'], sắc:['bố','cá','lá','mắt','cháu','bút'], nặng:['mẹ','bạn','gạo','vịt','kẹo','chạy']};
const MN_CLAP = ['bé','mẹ ơi','gà gáy','cá bơi','con mèo con','ông mặt trời','bố bế bé','bé đi học về','mưa rơi','chim hót líu lo'].filter(p=>p.split(' ').length<=4);
const MN_RHYME = {same:[[['🐔','gà'],['🏠','nhà']],[['🐟','cá'],['🍃','lá']],[['🐱','mèo'],['🍬','kẹo']],[['🌸','hoa'],['📢','loa']],[['🥥','dừa'],['🌧️','mưa']],[['🐶','chó'],['🐰','thỏ']],[['⭐','sao'],['🍎','táo']]],
  diff:[[['🐱','mèo'],['🐟','cá']],[['🐶','chó'],['🐔','gà']],[['🍎','táo'],['🥥','dừa']],[['🌸','hoa'],['🐱','mèo']],[['⭐','sao'],['🐄','bò']],[['🍃','lá'],['🍬','kẹo']]]};
const ViListen = {
  region(){ const r=store.get('viRegion',''); return VI_REGION_SETS[r] ? r : ''; },
  off(){ return store.get('viListenOff', []) || []; },
  pairKey:p=>p[0]+'/'+p[2],
  stat(){ return store.get('viListen', {}) || {}; },
  note(id, first){ const s=this.stat(), v=s[id]||[0,0]; v[1]++; if(first) v[0]++; s[id]=v; store.set('viListen', s); },
  /* chọn bộ: 60% bộ của vùng (nếu có chọn), trong đó ưu tiên bộ bé nghe đúng ngay ít hơn */
  pickSet(ids){ const reg=this.region(), pref=reg ? VI_REGION_SETS[reg].filter(x=>ids.includes(x)) : [];
    let pool=pref.length && Math.random()<0.6 ? pref : ids; const s=this.stat();
    const w=pool.map(id=>{ const v=s[id]||[0,0]; return 1.5 - (v[1] ? v[0]/v[1] : 0.5); }), tot=w.reduce((a,b)=>a+b,0); let r=Math.random()*tot;
    for(let i=0;i<pool.length;i++){ r-=w[i]; if(r<=0) return pool[i]; } return pool[pool.length-1]; }
};
/* câu nghe – chọn (lớp 1–5) */
function viListenTask(){
  const ids=VI_LISTEN.map(s=>s.id).concat(VI_LOOK.map(s=>s.id), ['ckg']), id=ViListen.pickSet(ids);
  const look=VI_LOOK.find(s=>s.id===id); if(look) return viLookTask(look);
  if(id==='ckg') return viCkgTask();
  const S=VI_LISTEN.find(s=>s.id===id), off=ViListen.off(), P=S.pairs.filter(p=>!off.includes(ViListen.pairKey(p)));
  const p=pick(P.length ? P : S.pairs), ok=Math.random()<0.5 ? 0 : 1, w=ok ? p[2] : p[0];
  return {fmt:'hear', topic:'Nghe – chọn: '+S.vi, key:'hear:'+id+':'+w, set:id, word:w, tip:S.tip, rightSay:w,
    cards:[{t:p[0], e:p[1]}, {t:p[2], e:p[3]}], ok,
    ask:'Bé nghe gấu đọc một tiếng rồi chạm vào tiếng đó nhé!'};
}
function viLookTask(S){
  const on=pick(S.on), [e,w]=pick(S.words[on]);
  return {fmt:'drag', topic:'Nhìn – chọn: '+S.on.join(' / '), key:'look:'+w, set:S.id, q:`${e} ☐${w.slice(on.length)}`, tiles:S.on.slice(), answer:[on], rightSay:w, tip:S.tip,
    ask:`Đây là ${w}. Bé kéo chữ đúng vào ô trống nhé!`};
}
function viCkgTask(){ const [x,y,A,B]=pick(CT_RULES);
  const t=vGroup('Chính tả: '+x+' / '+y+' (cả họ từ)', `Bé kéo các từ viết bằng ${x} vào giỏ ${x}, từ viết bằng ${y} vào giỏ ${y} nhé!`,
    [{name:x, words:A.map(a=>a[1])},{name:y, words:B.map(b=>b[1])}], 3);
  t.set='ckg'; t.tip=`Mẹo: ${y} chỉ đứng trước e, ê, i (${B[0][1]}, ${B[1][1]}). Trước các chữ khác viết ${x}.`; return t; }
/* mầm non: nghe thanh (4 thanh) */
function mnToneTask(){ const [name, arrow]=pick(MN_TONE4), w=pick(MN_TONE_WORDS[name].filter(Boolean)), ok=MN_TONE4.findIndex(x=>x[0]===name);
  return {fmt:'hear', topic:'Nghe thanh', key:'tone:'+w, set:'mntone', word:w, rightSay:w, noText:true,
    cards:MN_TONE4.map(([n,a])=>({e:a, label:'thanh '+n})), ok,
    ask:'Gấu đọc một tiếng. Giọng đi ngang, đi xuống, đi lên hay rơi xuống? Bé chạm mũi tên nhé!'}; }
/* mầm non: cùng vần không? */
function mnRhymeTask(){ const same=Math.random()<0.5, [[e1,w1],[e2,w2]]=pick(same ? MN_RHYME.same : MN_RHYME.diff);
  return {fmt:'hear', topic:'Cùng vần không?', key:'rhyme:'+w1+w2, set:'mnrhyme', word:w1+'... '+w2, rightSay:same ? `${w1}, ${w2} – cùng vần!` : `${w1}, ${w2} – khác vần.`, noText:true,
    pics:[e1,e2], cards:[{e:'👍', label:'cùng vần'},{e:'🤔', label:'không cùng vần'}], ok:same ? 0 : 1,
    ask:'Bé nghe hai tiếng. Hai tiếng có cùng vần không?'}; }
/* mầm non: vỗ tay đếm tiếng */
function mnClapTask(){ const p=pick(MN_CLAP);
  return {fmt:'clap', topic:'Vỗ tay đếm tiếng', key:'clap:'+p, phrase:p, n:p.split(' ').length, rightSay:p,
    ask:'Gấu nói một câu. Mỗi tiếng bé gõ trống một cái nhé!'}; }

/* ---------- dạng câu "hear": nút 🔊 to + 2–4 thẻ (chữ và/hoặc hình). Chạm 🔊 nghe lại bao nhiêu lần cũng được ---------- */
FORMATS.hear = function(box, t, api){
  const wrap=el('div','fhear'), big=el('button','fhbig','🔊'); big.setAttribute('aria-label', tr('Nghe lại','Listen again'));
  wrap.appendChild(big);
  if(t.pics){ const pr=el('div','fhpics'); t.pics.forEach(e=>pr.appendChild(el('span','fhpic',e))); wrap.appendChild(pr); }
  const row=el('div','fhrow'+(t.cards.length>2?' four':'')); wrap.appendChild(row); box.appendChild(wrap);
  const cards=t.cards.map((c,i)=>{ const b=el('button','fhcard'+(c.t?'':' pic'), (c.e?`<span class="fhe">${c.e}</span>`:'')+(c.t && !t.noText?`<span class="fht">${c.t}</span>`:''));
    if(c.label) b.setAttribute('aria-label', c.label); b.__i=i; row.appendChild(b); return b; });
  const alive=()=>box.isConnected; let misses=0, gen=0;
  const play=async(wait)=>{ const g=++gen;
    if(wait){ const t0=Date.now(); await fwait(600); while(alive() && Date.now()-t0<8000 && typeof Mascot!=='undefined' && Mascot.body && Mascot.body.classList.contains('talk')) await fwait(150); }
    if(!alive() || g!==gen) return; big.classList.add('on'); try{ await speakText(t.word, 'vi'); }catch(e){} big.classList.remove('on'); };
  big.onclick=()=>{ sfx.tap(); stopSpeech(); play(false); };
  cards.forEach(b=>b.onclick=()=>{
    if(b.__i===t.ok){ b.classList.add('right'); if(t.set) ViListen.note(t.set, misses===0); api.solve(); return; }
    fshake(b); misses++; api.miss();
    if(misses===2) setTimeout(()=>{ if(alive()){ cards[t.ok].classList.add('fhint'); Hand.tap(cards[t.ok]); } }, 900);   // sai 2 lần: bàn tay chỉ
    else setTimeout(()=>alive() && play(false), 1400); });
  play(true);
  box.__hint=()=>({a:cards[t.ok]});
  box.__auto=async()=>{ gen++; await fwait(150); cards[t.ok].click(); };
};
FORMATS.hear.valid = t => {
  if(!t.word || !Array.isArray(t.cards) || t.cards.length<2 || t.cards.length>4) return 'nghe – chọn: cần tiếng và 2–4 thẻ';
  if(!(t.ok>=0 && t.ok<t.cards.length)) return 'nghe – chọn: đáp án ngoài thẻ';
  if(t.cards.some(c=>!c.t && !c.e)) return 'nghe – chọn: thẻ rỗng';
  return null;
};
/* ---------- dạng câu "clap": gõ trống mỗi tiếng một cái – đúng hay lệch đều được khen nhịp, app đọc lại chậm, chỉ từng tiếng ---------- */
FORMATS.clap = function(box, t, api){
  const wrap=el('div','fclap'), dots=el('div','fcdots'), drum=el('button','fcdrum','🥁'), re=el('button','fhbig small','🔊');
  drum.setAttribute('aria-label', tr('Gõ trống','Tap the drum')); re.setAttribute('aria-label', tr('Nghe lại','Listen again'));
  const W=t.phrase.split(' '); W.forEach(()=>dots.appendChild(el('span','fcdot')));
  wrap.append(re, drum, dots); box.appendChild(wrap);
  const alive=()=>box.isConnected; let n=0, tm=0, done=false;
  const finish=async()=>{ if(done || !alive()) return; done=true; drum.disabled=true;
    // đọc lại chậm, mỗi tiếng một chấm sáng
    const D=[...dots.children]; for(let i=0;i<W.length;i++){ if(!alive()) return; D.forEach(d=>d.classList.remove('now')); D[i].classList.add('now','lit'); tone(520+i*60,0.08,'sine'); try{ await speakText(W[i],'vi'); }catch(e){} await fwait(150); }
    D.forEach(d=>d.classList.remove('now')); if(alive()) api.solve(); };
  drum.onclick=()=>{ if(done) return; n++; drum.classList.remove('hit'); void drum.offsetWidth; drum.classList.add('hit'); tone(140,0.12,'triangle',0,0.3);
    clearTimeout(tm); tm=setTimeout(finish, n>=W.length ? 700 : 1800); };
  re.onclick=()=>{ sfx.tap(); stopSpeech(); speakText(t.phrase,'vi'); };
  (async()=>{ const t0=Date.now(); await fwait(600); while(alive() && Date.now()-t0<8000 && typeof Mascot!=='undefined' && Mascot.body && Mascot.body.classList.contains('talk')) await fwait(150); if(alive()) speakText(t.phrase,'vi'); })();
  box.__hint=()=>({a:drum, tap:true});
  box.__auto=async()=>{ for(let i=0;i<W.length;i++){ drum.click(); await fwait(120); } clearTimeout(tm); await finish(); };
};
FORMATS.clap.valid = t => (t.phrase && t.n>=1 && t.n<=4) ? null : 'vỗ tay: cụm 1–4 tiếng';

/* gắn vào Tiếng Việt: mầm non 3 dạng mới; lớp 1–5 nghe – chọn / nhìn – chọn */
VIET_TASKS.mn.push(mnToneTask, mnClapTask, mnRhymeTask);
[1,2,3,4,5].forEach(g=>{ VIET_TASKS[g].push(viListenTask); if(g<=2) VIET_TASKS[g].push(viListenTask); });
