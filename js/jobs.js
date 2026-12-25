'use strict';
/* =========================================================
   👷 NGHỀ QUANH EM (bản 356, TR3) – 24 nghề, có 6 nghề truyền thống Việt Nam. Lời: CHỜ DUYỆT
   - Hình người vẽ bằng SVG (jbMan): nghề nào cũng có một người nam và một người nữ, hai người thay nhau hiện.
   - Bốn phần: xem nghề · đồ nghề của ai · ai giúp khi… · ước mơ của em (chọn nghề, nói vì sao; quay bằng Studio nếu bố mẹ để mở).
   - Lưu riêng từng bé: jobsSeen {seen: [nghề đã xem], dream: {j, w}}. Không điểm, không khoá theo lớp.
   ========================================================= */
/* id, đồ nghề (emoji), tên Việt, tên Anh, [đồ nghề Việt, Anh], giúp gì (Việt, Anh), quần áo {c: màu áo, h: mũ, x: chi tiết} */
const JB = [
  ['doctor','💉','Bác sĩ','Doctor',['ống tiêm','a syringe'],'Bác sĩ khám và chữa bệnh cho mọi người.','Doctors help people get well.',{c:'#f4f7fa',x:'steth'}],
  ['teacher','📖','Giáo viên','Teacher',['sách','a book'],'Thầy cô dạy em đọc, viết và nhiều điều hay.','Teachers help us read, write and learn.',{c:'#5b8def',x:'collar'}],
  ['fire','🚒','Lính cứu hoả','Firefighter',['xe cứu hoả','a fire engine'],'Lính cứu hoả dập lửa và cứu người.','Firefighters put out fires and save people.',{c:'#e0662f',h:'fire',x:'stripe'}],
  ['police','🚓','Công an','Police officer',['xe công an','a police car'],'Công an giữ trật tự và giúp người bị lạc.','Police officers keep us safe and help lost people.',{c:'#4f8a5b',h:'cap',hc:'#3c6e48',x:'badge'}],
  ['chef','🍳','Đầu bếp','Chef',['chảo','a frying pan'],'Đầu bếp nấu món ngon cho mọi người.','Chefs cook tasty food.',{c:'#ffffff',h:'chef',x:'btn'}],
  ['builder','🧱','Thợ xây','Builder',['gạch','bricks'],'Thợ xây dựng nhà, trường học và cầu.','Builders make houses, schools and bridges.',{c:'#f0a63a',h:'hard',hc:'#ffd23f',x:'stripe'}],
  ['elec','💡','Thợ điện','Electrician',['bóng đèn','a light bulb'],'Thợ điện sửa điện cho nhà mình sáng đèn.','Electricians keep our lights on.',{c:'#3f73b8',h:'hard',hc:'#ff8a4c',x:'belt'}],
  ['carp','🔨','Thợ mộc','Carpenter',['búa','a hammer'],'Thợ mộc làm bàn, ghế, tủ bằng gỗ.','Carpenters make tables and chairs from wood.',{c:'#c9524a',x:'apron',ac:'#8a5a36'}],
  ['post','✉️','Người đưa thư','Postal worker',['lá thư','a letter'],'Người đưa thư mang thư và bưu phẩm tới từng nhà.','Postal workers bring letters and parcels.',{c:'#f2c230',h:'cap',hc:'#2f6fb0',x:'bag'}],
  ['driver','🚌','Tài xế xe buýt','Bus driver',['xe buýt','a bus'],'Tài xế xe buýt chở mọi người đi học, đi làm.','Bus drivers take people to school and work.',{c:'#8fb7dd',x:'tie'}],
  ['pilot','✈️','Phi công','Pilot',['máy bay','a plane'],'Phi công lái máy bay đưa mọi người đi xa.','Pilots fly people to faraway places.',{c:'#2f466e',h:'cap',hc:'#24385a',x:'tie'}],
  ['vet','🐶','Bác sĩ thú y','Vet',['chú chó','a dog'],'Bác sĩ thú y chữa bệnh cho các con vật.','Vets take care of sick animals.',{c:'#6fc3b2',x:'steth'}],
  ['science','🔬','Nhà khoa học','Scientist',['kính hiển vi','a microscope'],'Nhà khoa học tìm ra những điều mới.','Scientists discover new things.',{c:'#f4f7fa',x:'glass'}],
  ['coder','💻','Lập trình viên','Programmer',['máy tính','a laptop'],'Lập trình viên viết ra ứng dụng và trò chơi.','Programmers make apps and games.',{c:'#7a62c4',x:'glass'}],
  ['music','🎻','Nhạc công','Musician',['đàn vi-ô-lông','a violin'],'Nhạc công chơi nhạc cho mọi người nghe.','Musicians play music for everyone.',{c:'#a34a76',x:'bow'}],
  ['clean','🗑️','Công nhân vệ sinh','Street cleaner',['thùng rác','a bin'],'Công nhân vệ sinh giữ cho đường phố sạch.','Street cleaners keep our streets clean.',{c:'#f08a3c',h:'cone',x:'stripe'}],
  ['hair','✂️','Thợ cắt tóc','Hairdresser',['kéo','scissors'],'Thợ cắt tóc giúp mọi người gọn gàng.','Hairdressers keep our hair neat.',{c:'#e98aa5',x:'apron',ac:'#4b4452'}],
  ['nurse','🌡️','Điều dưỡng','Nurse',['nhiệt kế','a thermometer'],'Điều dưỡng chăm sóc người ốm mỗi ngày.','Nurses look after patients every day.',{c:'#8fd0e8',h:'nurse',x:'collar'}],
  ['rice','🌾','Người trồng lúa','Rice farmer',['bông lúa','rice plants'],'Người trồng lúa làm ra hạt gạo cho mình ăn.','Rice farmers grow the rice we eat.',{c:'#8a6a4c',h:'cone',vn:1}],
  ['fisher','🎣','Người đánh cá','Fisher',['cần câu','a fishing rod'],'Người đánh cá ra khơi bắt cá, tôm.','Fishers catch fish and shrimp at sea.',{c:'#3b86a8',h:'cone',vn:1}],
  ['potter','🏺','Thợ gốm','Potter',['bình gốm','a clay pot'],'Thợ gốm nặn đất thành bát, đĩa, bình hoa.','Potters shape clay into bowls and vases.',{c:'#d98c5f',x:'apron',ac:'#6b4a34',vn:1}],
  ['silk','🧵','Thợ dệt lụa','Silk weaver',['cuộn chỉ','thread'],'Thợ dệt lụa dệt tơ thành tấm vải mềm đẹp.','Silk weavers turn silk thread into soft cloth.',{c:'#b05ab0',x:'scarf',vn:1}],
  ['hat','cone','Người làm nón lá','Conical hat maker',['nón lá','a conical hat'],'Người làm nón khâu lá thành chiếc nón che nắng, che mưa.','Hat makers sew leaves into hats for sun and rain.',{c:'#7da35a',x:'scarf',vn:1}],
  ['cake','bc','Người gói bánh chưng','Banh chung maker',['bánh chưng','banh chung'],'Người gói bánh chưng làm món bánh ngày Tết.','They wrap banh chung, the Tet rice cake.',{c:'#c23f3f',x:'apron',ac:'#f3e2b8',vn:1}]
].map(([id,ic,vi,en,tool,help,helpEn,look])=>({id,ic,vi,en,tool,help,helpEn,look}));
/* phiên âm Mỹ cho tên chưa có trong từ điển của app */
const JB_IPA = {chef:'/ʃef/', builder:'/ˈbɪldər/', elec:'/ɪˌlekˈtrɪʃən/', carp:'/ˈkɑːrpəntər/', post:'/ˈpoʊstl ˈwɜːrkər/', vet:'/vet/', science:'/ˈsaɪəntɪst/', coder:'/ˈproʊɡræmər/', music:'/mjuˈzɪʃən/', clean:'/striːt ˈkliːnər/', hair:'/ˈherdresər/', fisher:'/ˈfɪʃər/', potter:'/ˈpɑːtər/', silk:'/sɪlk ˈwiːvər/', hat:'/ˈkɑːnɪkl hæt ˈmeɪkər/', cake:'/ˈbæn tʃʊŋ ˈmeɪkər/'};
const JB_WHEN = [   // mỗi hàng: emoji, câu Việt, câu Anh, nghề
  ['🤒','em bị ốm','you are ill','doctor'],['🔌','nhà bị mất điện','the power goes out','elec'],['📦','em muốn gửi quà cho bà ở xa','you want to send Grandma a present','post'],['🔥','có đám cháy','there is a fire','fire'],
  ['😿','mèo nhà em bị đau chân','your cat hurts its leg','vet'],['🧭','em bị lạc ở chỗ đông người','you are lost in a crowd','police'],['🏚️','nhà cần sửa tường','a wall needs fixing','builder'],['💇','tóc em dài quá','your hair is too long','hair'],
  ['➕','em muốn học làm toán','you want to learn maths','teacher'],['🍂','đường phố có nhiều rác','the street is full of litter','clean'],['🚏','em cần đi xe buýt tới trường','you need a bus to school','driver'],['📐','nhà cần một cái bàn mới','you need a new table','carp'],
  ['🎶','cả nhà muốn nghe nhạc','your family wants to hear music','music'],['🌏','em muốn bay tới một nơi xa','you want to fly far away','pilot']
];
const JB_WHY = [['🤝','em muốn giúp mọi người','I want to help people'],['🔎','em thích tìm hiểu điều mới','I like finding out new things'],['🎨','em thích làm ra đồ đẹp','I like making beautiful things'],['🌳','em thích làm việc ngoài trời','I like working outdoors'],['🐾','em yêu các con vật','I love animals'],['👨‍👩‍👧','em muốn giống người thân','I want to be like someone in my family']];
const jbOf = id => JB.find(j=>j.id===id);
/* nghề có MÓN LÀM RA thay cho đồ nghề; và nhóm nghề dùng chung đồ: không làm đáp án nhiễu của nhau */
const JB_MAKE = ['potter','hat','cake'], JB_SAME = [['doctor','nurse','vet'],['builder','carp']];
const jbClash = (a,b) => a!==b && JB_SAME.some(g=>g.includes(a) && g.includes(b)), jbMade = j => JB_MAKE.includes(j.id);
const jbOpts = (id,n) => pickOptions(JB, jbOf(id), n, j=>!jbClash(j.id, id));
const JB_CONE = (x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 -26 L44 14 Q0 26 -44 14 Z" fill="#efd9a0" stroke="#b8955a" stroke-width="2"/><path d="M-29 1 Q0 9 29 1 M-15 -12 Q0 -7 15 -12" fill="none" stroke="#c9a766" stroke-width="2"/></g>`;
/* hình đồ nghề: emoji, riêng nón lá và bánh chưng vẽ bằng SVG */
function jbTool(j, cls){ if(j.ic==='cone') return `<svg class="jb-t ${cls||''}" viewBox="0 0 100 100" aria-hidden="true">${JB_CONE(50,54,1)}</svg>`; if(j.ic==='bc') return `<svg class="jb-t ${cls||''}" viewBox="0 0 100 100" aria-hidden="true"><rect x="16" y="16" width="68" height="68" rx="9" fill="#5b8f3e" stroke="#3d6a28" stroke-width="3"/><path d="M39 16V84M61 16V84M16 39H84M16 61H84" stroke="#f3e2b8" stroke-width="5"/></svg>`; return `<span class="jb-t ${cls||''}">${j.ic}</span>`; }
/* người làm nghề: f = nữ. Nửa người, khung 120×130 */
function jbMan(j, f){ const L=j.look, sk=f ? '#f8d2ae' : '#f0c096', hr='#3b2a20', c=L.c, o=[], light=/^#f/.test(c) && c>'#f3';
  if(f) o.push(`<path d="M33 46 Q30 18 60 17 Q90 18 87 46 L90 78 Q60 90 30 78 Z" fill="${hr}"/>`);
  o.push(`<path d="M16 132 Q15 92 44 86 H76 Q105 92 104 132 Z" fill="${c}" stroke="${light ? '#c4cfda' : 'none'}" stroke-width="2"/>`, `<rect x="52" y="72" width="16" height="19" rx="7" fill="${sk}"/>`, `<circle cx="60" cy="50" r="26" fill="${sk}"/>`, `<circle cx="34" cy="52" r="4.5" fill="${sk}"/><circle cx="86" cy="52" r="4.5" fill="${sk}"/>`);
  o.push(f ? `<path d="M34 50 Q35 25 60 24 Q85 25 86 50 Q76 42 68 33 Q54 45 34 50Z" fill="${hr}"/>` : `<path d="M34 46 Q34 22 60 22 Q86 22 86 46 Q80 36 70 36 Q50 38 34 46Z" fill="${hr}"/>`);
  o.push(`<circle cx="50" cy="53" r="3" fill="#2d2018"/><circle cx="70" cy="53" r="3" fill="#2d2018"/><path d="M52 63 Q60 70 68 63" fill="none" stroke="#a5493c" stroke-width="2.6" stroke-linecap="round"/><circle cx="43" cy="61" r="4" fill="#f09a86" opacity=".45"/><circle cx="77" cy="61" r="4" fill="#f09a86" opacity=".45"/>`);
  const X={steth:'<path d="M46 87 Q44 112 58 112 M74 87 Q76 100 74 106" fill="none" stroke="#46566a" stroke-width="3.4" stroke-linecap="round"/><circle cx="60" cy="112" r="5" fill="#46566a"/>', collar:'<path d="M48 86 L60 100 L72 86" fill="#fff" stroke="#d3dbe6" stroke-width="1.5"/>', stripe:'<path d="M22 108 H98" stroke="#fff3a6" stroke-width="8"/>', badge:'<path d="M80 100 l3 6 6 1 -4.5 4 1 6 -5.5 -3 -5.5 3 1 -6 -4.5 -4 6 -1z" fill="#ffd23f"/>', btn:'<g fill="#9aa7b5"><circle cx="53" cy="100" r="2.5"/><circle cx="67" cy="100" r="2.5"/><circle cx="53" cy="113" r="2.5"/><circle cx="67" cy="113" r="2.5"/></g>', belt:'<rect x="20" y="118" width="80" height="9" fill="#6b4a34"/><rect x="52" y="116" width="16" height="13" rx="3" fill="#ffd23f"/>', apron:`<path d="M42 88 V102 H78 V88 M34 102 H86 L90 132 H30 Z" fill="${L.ac}" stroke="${L.ac}" stroke-width="4"/>`, bag:'<path d="M34 90 L88 126" stroke="#8a5a36" stroke-width="6"/><rect x="72" y="112" width="28" height="20" rx="4" fill="#8a5a36"/>', tie:'<path d="M48 86 L60 97 L72 86" fill="#fff"/><path d="M60 96 l5 6 -3 20 -2 4 -2 -4 -3 -20z" fill="#c0392b"/>', bow:'<path d="M60 94 L46 87 V101 Z M60 94 L74 87 V101 Z" fill="#ffd23f"/>', glass:'<g fill="none" stroke="#33415a" stroke-width="2.6"><circle cx="50" cy="53" r="8.5"/><circle cx="70" cy="53" r="8.5"/><path d="M58.5 53h3"/></g>', scarf:'<path d="M42 86 Q60 100 78 86 L74 98 Q60 106 46 98 Z" fill="#ffe08a"/>'};
  if(L.x) o.push(X[L.x]); const hc=L.hc||'#ffd23f';
  const H={cap:`<path d="M32 36 Q32 14 60 13 Q88 14 88 36 Z" fill="${hc}"/><path d="M30 36 Q60 44 90 36 L90 40 Q60 50 30 40 Z" fill="#1f2a3a"/><circle cx="60" cy="24" r="4.5" fill="#ffd23f"/>`, hard:`<path d="M32 36 Q32 12 60 12 Q88 12 88 36 Z" fill="${hc}"/><rect x="26" y="34" width="68" height="7" rx="3.5" fill="${hc}" stroke="#00000022" stroke-width="1.5"/><path d="M60 12 V34" stroke="#ffffff99" stroke-width="5"/>`, fire:'<path d="M31 38 Q31 11 60 11 Q89 11 89 38 Z" fill="#c62f2b"/><path d="M24 37 Q60 46 96 37 L93 43 Q60 51 27 43Z" fill="#a32420"/><path d="M52 18 H68 V30 L60 36 L52 30Z" fill="#ffd23f"/>', chef:'<path d="M38 36 V24 Q26 22 30 11 Q36 1 48 6 Q60 -3 72 6 Q84 1 90 11 Q94 22 82 24 V36 Z" fill="#fff" stroke="#c4cfda" stroke-width="2"/>', nurse:'<path d="M38 32 Q60 16 82 32 L79 17 Q60 8 41 17Z" fill="#fff" stroke="#c4cfda" stroke-width="2"/><path d="M60 15v11M54.5 20.500h11" stroke="#e05252" stroke-width="3.5"/>', cone:JB_CONE(60,30,1.15)};
  if(L.h) o.push(H[L.h]); return `<svg class="jb-man" viewBox="0 0 120 132" preserveAspectRatio="xMidYMax meet" data-f="${f ? 1 : 0}" aria-hidden="true">${o.join('')}</svg>`; }

GAMES.jobs = {ic:'👷', vi:'Nghề quanh em', en:'Jobs around me', bg:'#5f9ea0', mascot:false, start(stage){
  const D=Object.assign({seen:[], dream:null}, store.get('jobsSeen', null)), save=()=>store.set('jobsSeen', D), sideOf={}, side=id=>(sideOf[id]=(sideOf[id]===undefined ? rnd(2) : 1-sideOf[id]));   // nam nữ thay nhau hiện
  const nm=j=>tr(j.vi,j.en), ipa=j=>typeof enIPAor==='function' ? enIPAor(j.en, JB_IPA[j.id]) : JB_IPA[j.id]||'', card=(j,f)=>jbMan(j, f===undefined ? side(j.id) : f)+`<b>${nm(j)}</b>`;

  /* 1. xem nghề */
  function see(area){ area.classList.add('jb-area'); const grid=el('div','jb-grid'); area.appendChild(grid);
    JB.forEach((j,k)=>{ const b=el('button','jb-c'+(D.seen.includes(j.id) ? ' seen' : ''), card(j)); b.dataset.j=j.id; b.onclick=()=>{ sfx.tap(); one(area,k); }; grid.appendChild(b); }); }
  function one(area, k){ const j=JB[(k+JB.length)%JB.length]; k=JB.indexOf(j); if(!D.seen.includes(j.id)){ D.seen.push(j.id); save(); } area.innerHTML=''; const box=el('div','jb-one'), pic=el('div','jb-two', jbMan(j,0)+jbMan(j,1)), t=el('div','jb-info');
    t.innerHTML=`<h2>${nm(j)}</h2><p class="jb-en">${LANG==='en' ? j.vi : j.en} <span class="bipa">${ipa(j)}</span></p><p class="jb-help">${tr(j.help,j.helpEn)}</p><div class="jb-tool">${jbTool(j)}<span>${jbMade(j) ? tr('Làm ra','Makes') : tr('Đồ nghề','Tool')}: <b>${tr(j.tool[0],j.tool[1])}</b></span></div>`;
    const nav=el('div','jb-nav'), B=(h,l,fn)=>{ const b=el('button','jb-b',h); b.setAttribute('aria-label',l); b.onclick=()=>{ sfx.tap(); fn(); }; nav.appendChild(b); }, talk=()=>say([...(LANG==='en' ? [j.en+'.'] : [j.vi+'.', {lang:'en', text:j.en}]), tr(j.help,j.helpEn)]);
    B('⬅️', tr('Nghề trước','Previous'), ()=>one(area,k-1)); B('▦', tr('Tất cả nghề','All jobs'), ()=>{ stopSpeech(); area.innerHTML=''; see(area); }); B('🔊', tr('Nghe lại','Listen again'), talk); B('➡️', tr('Nghề sau','Next'), ()=>one(area,k+1)); box.append(pic, t); area.append(box, nav); talk(); }
  /* 2. đồ nghề của ai: hỏi xuôi và ngược */
  function tools(area){ quiz(area, {choiceClass:'choice jb-ch', pickTarget:()=>({j:pick(JB).id, back:Math.random()<.5}), key:t=>t.j+(t.back ? 'b' : 'a'), label:t=>nm(jbOf(t.j)), emo:()=>'👷',
    options:t=>jbOpts(t.j, levelNum()<=0 ? 3 : 4).map(j=>({j:j.id, back:t.back})), same:(o,t)=>o.j===t.j, renderChoice:o=>o.back ? jbTool(jbOf(o.j),'big')+`<b>${tr(...jbOf(o.j).tool)}</b>` : card(jbOf(o.j)),
    renderPrompt:(box,t)=>{ const j=jbOf(t.j); box.append(el('div','jb-q', t.back ? jbMan(j, side(j.id)) : jbTool(j,'big')), el('div','ask', tools.q(t))); }, askText:t=>tools.q(t),
    wrongText:o=>nm(jbOf(o.j)), hintText:t=>{ const j=jbOf(t.j); return tr(j.help,j.helpEn); }, rightText:t=>{ const j=jbOf(t.j); return [praise(), jbMade(j) ? tr(`${j.vi} làm ra ${j.tool[0]}.`, `They make ${j.tool[1]}.`) : tr(`${j.vi} dùng ${j.tool[0]}.`, `${j.en}: ${j.tool[1]}.`)]; }}); }
  tools.q=t=>{ const j=jbOf(t.j); if(jbMade(j)) return t.back ? tr(`${j.vi} làm ra món nào?`, `What does this person make: ${j.en}?`) : tr(`Ai làm ra ${j.tool[0]}?`, `Who makes ${j.tool[1]}?`); return t.back ? tr(`${j.vi} cần đồ nào?`, `What does this person use: ${j.en}?`) : tr(`Ai dùng ${j.tool[0]}?`, `Who uses ${j.tool[1]}?`); };
  /* 3. ai giúp khi… */
  function help(area){ const at=t=>JB_WHEN[t.i], q=t=>tr(`Ai giúp khi ${at(t)[1]}?`, `Who can help when ${at(t)[2]}?`); quiz(area, {choiceClass:'choice jb-ch', pickTarget:()=>({i:rnd(JB_WHEN.length)}), key:t=>'w'+t.i, label:t=>at(t)[1], emo:t=>at(t)[0],
    options:t=>jbOpts(at(t)[3], 3).map(j=>({j:j.id})), same:(o,t)=>o.j===at(t)[3], renderChoice:o=>card(jbOf(o.j)), renderPrompt:(box,t)=>box.append(el('div','jb-q',`<span class="jb-t big">${at(t)[0]}</span>`), el('div','ask',q(t))), askText:q,
    wrongText:o=>nm(jbOf(o.j)), hintText:t=>{ const j=jbOf(at(t)[3]); return tr(j.help,j.helpEn); }, rightText:t=>{ const j=jbOf(at(t)[3]); return [praise(), tr(j.help,j.helpEn)]; }}); }
  /* 4. ước mơ của em */
  function dream(area){ area.classList.add('jb-area'); let j=D.dream && jbOf(D.dream.j), w=j && JB_WHY[D.dream.w] ? D.dream.w : null; const draw=()=>{ area.innerHTML=''; if(!j){ const g=el('div','jb-grid'); JB.forEach(x=>{ const b=el('button','jb-c',card(x)); b.dataset.j=x.id; b.onclick=()=>{ sfx.tap(); j=x; w=null; draw(); say(tr(`${x.vi}. Vì sao em thích nghề này?`, `${x.en}. Why do you like this job?`)); }; g.appendChild(b); }); area.append(el('div','ask jb-ask', tr('Lớn lên em muốn làm nghề gì?','What would you like to be?')), g); return; }
      const box=el('div','jb-one'), pic=el('div','jb-two', jbMan(j,0)+jbMan(j,1)), t=el('div','jb-info'); if(w===null){ t.append(el('h2','',tr('Vì sao em thích nghề này?','Why do you like this job?'))); const L=el('div','jb-why'); JB_WHY.forEach(([e,v,n],k)=>{ const b=el('button','jb-w',`<span>${e}</span>${cap1(tr(v,n))}`); b.onclick=()=>{ sfx.boing(); w=k; D.dream={j:j.id, w}; save(); draw(); say(line()); }; L.appendChild(b); }); t.append(L); }
      else { t.innerHTML=`<h2>⭐ ${tr('Ước mơ của em','My dream')}</h2><p class="jb-help">${line()}</p><p class="jb-pq">👪 ${tr('Em hỏi bố mẹ: “Bố mẹ làm nghề gì? Một ngày làm việc của bố mẹ thế nào?”','Ask your parents: “What is your job? What is your working day like?”')}</p>`; }
      const nav=el('div','jb-nav'), B=(h,fn)=>{ const b=el('button','jb-b wide',h); b.onclick=()=>{ sfx.tap(); fn(); }; nav.appendChild(b); }; B('🔁 '+tr('Chọn nghề khác','Pick another'), ()=>{ stopSpeech(); j=null; w=null; draw(); }); if(w!==null){ B('🔊 '+tr('Nghe','Listen'), ()=>say(line())); if(availGames().includes('studio')) B('🎬 '+tr('Quay lời em nói','Record it'), ()=>openGame('studio')); } box.append(pic,t); area.append(box,nav); };
    const cap1=s=>s[0].toUpperCase()+s.slice(1), line=()=>tr(`Lớn lên em muốn làm ${j.vi.toLowerCase()}, vì ${JB_WHY[w][1]}.`, `When I grow up I want to be a ${j.en.toLowerCase()}, because ${JB_WHY[w][2]}.`); draw(); if(!j) say(tr('Lớn lên em muốn làm nghề gì?','What would you like to be?')); }
  const off=tabbed(stage, [['👀 '+tr('Xem nghề','Look'), see],['🧰 '+tr('Đồ nghề','Tools'), tools],['🙋 '+tr('Ai giúp?','Who helps?'), help],['⭐ '+tr('Ước mơ','My dream'), dream]]); stage.__jb={D:()=>D};
  return ()=>{ off(); stage.__jb=null; };
}};
