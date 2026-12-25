'use strict';
/* =========================================================
   🏥 PHÒNG KHÁM THÚ CƯNG (cửa Đóng vai, bản 116) – bạn thú đến khám, gấu kể bệnh; bé chạm đúng bộ phận cơ thể bị đau,
   rồi chọn dụng cụ chữa cho bạn ấy khỏe lại.
   Tập: tên bộ phận cơ thể song ngữ (chạm bộ phận nào cũng nghe "tai · ear /ɪə/"), thói quen sức khỏe, cảm thông.
   - Mầm non: chỗ đau có vòng đỏ nhấp nháy; gấu nói tên bộ phận ("Bạn thỏ đau tai"); chọn 1 trong 3 dụng cụ.
   - Lớp 1–2: không có vòng đỏ; gấu chỉ kể triệu chứng ("Bạn ấy nghe không rõ") – bé suy ra bộ phận; 4 dụng cụ.
   - Lớp 3+: bạn thú nói bằng tiếng Anh ("My ear hurts."), nhầm thì gấu dịch sang tiếng Việt; 4 dụng cụ.
   - Nhầm: không phạt, gấu nhắc; nhầm 2 lần bàn tay chỉ. Mỗi phòng khám 3 bạn; chơi tự do theo Mini.run, lưu chỗ làm dở.
   ========================================================= */
const CL_PARTS = {
  ear:  ['👂','tai','ear'],
  eye:  ['👁️','mắt','eye'],
  nose: ['👃','mũi','nose'],
  mouth:['👄','miệng','mouth'],
  arm:  ['💪','cánh tay','arm'],
  hand: ['✋','bàn tay','hand'],
  leg:  ['🦵','chân','leg'],
  foot: ['🦶','bàn chân','foot']
};
const CL_SIDE = [['ear','eye','arm','leg'], ['nose','mouth','hand','foot']];
const CL_TOOLS = {
  plaster:['🧷','băng gạc','bandage'], drops:['💧','thuốc nhỏ','drops'], glasses:['👓','kính','glasses'], tissue:['🧻','giấy lau','tissue'],
  honey:['🍯','nước mật ong ấm','warm honey'], cream:['🧴','kem bôi','cream'], scarf:['🧣','khăn ấm','scarf'], pill:['💊','thuốc','medicine']
};
/* bệnh: [bộ phận, dụng cụ, lời gấu (mầm non: nêu bộ phận), triệu chứng (lớp 1–2), câu tiếng Anh (lớp 3+), câu dặn sau khi chữa] */
const CL_CASES = [
  ['leg','plaster','bị trầy chân','ngã ở sân chơi, chân chảy máu một chút','I fell down. My leg hurts.','Lần sau chạy chậm thôi nhé!'],
  ['hand','plaster','bị xước tay','bị cành cây cào xước, tay rát quá','A branch scratched me. My hand hurts.','Rửa tay sạch rồi băng lại nhé!'],
  ['foot','plaster','bị gai đâm vào chân','đi chân đất, dẫm phải gai','I stepped on a thorn. My foot hurts.','Nhớ đi dép khi ra vườn nhé!'],
  ['eye','drops','bị đỏ mắt','mắt đỏ và ngứa, cứ dụi mãi','My eye is red and itchy.','Đừng dụi mắt bằng tay bẩn nhé!'],
  ['eye','glasses','nhìn không rõ','xem tranh ở xa thấy mờ mờ','I can\'t see well.','Đeo kính rồi nhìn rõ chưa nào?'],
  ['ear','drops','bị đau tai','tai đau, nghe không rõ','My ear hurts. I can\'t hear well.','Đừng ngoáy tai bằng que nhọn nhé!'],
  ['nose','tissue','bị sổ mũi','hắt xì liên tục, nước mũi chảy ra','I have a runny nose.','Hắt xì thì che miệng bằng khuỷu tay nhé!'],
  ['mouth','honey','bị đau họng','ho khù khụ, nuốt thấy rát','I have a sore throat.','Uống nước ấm, đừng ăn kem nhiều nhé!'],
  ['arm','cream','bị muỗi đốt ở tay','cánh tay nổi mẩn, ngứa quá','A mosquito bit my arm. It\'s itchy.','Đừng gãi kẻo xước da nhé!'],
  ['nose','scarf','bị lạnh, hắt xì','trời lạnh, mũi đỏ, hắt xì','I\'m cold. Achoo!','Quàng khăn ấm khi ra ngoài trời lạnh nhé!']
];
const CL_ROOMS = [
  {id:'pets', ic:'🐶', vi:'Thú cưng', en:'Pets', bg:'vet-pink', pets:[['🐶','cún','puppy'],['🐱','mèo','cat'],['🐹','chuột hamster','hamster'],['🐰','thỏ','rabbit']]},
  {id:'farm', ic:'🐮', vi:'Nông trại', en:'Farm', bg:'vet-green', pets:[['🐮','bò','cow'],['🐷','heo','pig'],['🐔','gà','chicken'],['🐴','ngựa','horse']]},
  {id:'forest', ic:'🦊', vi:'Rừng xanh', en:'Forest', bg:'vet-mint', pets:[['🦊','cáo','fox'],['🐻','gấu','bear'],['🦉','cú','owl'],['🐿️','sóc','squirrel']]},
  {id:'jungle', ic:'🐵', vi:'Rừng nhiệt đới', en:'Jungle', bg:'vet-sun', pets:[['🐵','khỉ','monkey'],['🐯','hổ','tiger'],['🦁','sư tử','lion'],['🐘','voi','elephant']]},
  {id:'zoo', ic:'🦒', vi:'Vườn thú', en:'Zoo', bg:'vet-blue', pets:[['🦒','hươu cao cổ','giraffe'],['🦓','ngựa vằn','zebra'],['🐨','gấu túi','koala'],['🐼','gấu trúc','panda']]}
];
const CL_N = 3;
function startClinic(stage){
  return Mini.run(stage, 'clinic', CL_ROOMS, ctx=>{
    const room=ctx.sc, lv=Mini.lv(), NT = lv===0 ? 3 : 4, EN = lv>=3;
    const root=el('div','mg vet'), wrap=el('div','mg-wrap'), board=el('div','mg-board vet-board '+room.bg);
    root.append(Mini.head(ctx, `${room.ic} ${tr(room.vi, room.en)}`), wrap); wrap.appendChild(board); stage.appendChild(root);
    ctx.off.push(Mini.fitStretch(wrap, board));   // bố cục 2026-12-14: bảng giãn theo màn
    const body=el('div','vet-body'), colL=el('div','vet-col'), colR=el('div','vet-col'), mid=el('div','vet-mid'), face=el('div','vet-face'), mood=el('div','vet-mood'), bubble=el('div','vet-bubble');
    const tray=el('div','vet-tray'), queue=el('div','vet-queue'), label=el('div','vet-label');
    mid.append(bubble, face, mood); body.append(colL, mid, colR); board.append(queue, body, label, tray);
    const prog=ctx.prog||{};
    let list=prog.list || shuffle(CL_CASES.map((_,i)=>i)).slice(0, CL_N), pets=prog.pets || shuffle(room.pets.map((_,i)=>i)).slice(0, CL_N);
    let k=Math.max(0,(prog.step||1)-1), phase='part', miss=0, busy=false;
    const save=()=>ctx.save({step:k+1, list, pets});
    const cs=()=>CL_CASES[list[k]], pet=()=>room.pets[pets[k]];
    const partBtn={};
    CL_SIDE.forEach((ids, s)=>ids.forEach(id=>{ const [e,vi,en]=CL_PARTS[id], b=el('button','vet-part', `<span>${e}</span><small>${tr(vi,en)}</small>`); b.dataset.p=id;
      b.setAttribute('aria-label', tr(vi,en)); b.onclick=()=>tapPart(id, b); (s?colR:colL).appendChild(b); partBtn[id]=b; }));
    const sayCase=()=>{ const c=cs(), p=pet();
      if(EN || LANG==='en'){ bubble.textContent=c[4]; if(!EN){ say([`The ${p[2]} says: ${c[4]}`, 'Where does it hurt?']); return; } say([{lang:'en', text:c[4]}]); return; }
      if(lv===0){ bubble.textContent=`${p[1]} ${c[2]}`; say(LANG==='en' ? [`The ${p[2]} has a sore ${CL_PARTS[c[0]][2]}. Where does it hurt?`] : [`Bạn ${p[1]} ${c[2]}.${ctx.seen ? '' : ' Bé chạm vào chỗ đau nhé!'}`]); return; }
      bubble.textContent=c[3]; say(LANG==='en' ? [`The ${p[2]} says: ${c[4]} Where does it hurt?`] : [`Bạn ${p[1]} kể: ${c[3]}. Bạn ấy đau ở đâu nhỉ?`]); };
    function show(){
      const c=cs(), p=pet(); phase='part'; miss=0; busy=false; Hand.clear();
      face.textContent=p[0]; mood.textContent='🤒'; label.innerHTML='';
      Object.values(partBtn).forEach(b=>{ b.classList.remove('ok','sore','fe-hint'); b.disabled=false; });
      if(lv===0) partBtn[c[0]].classList.add('sore');
      tray.innerHTML=''; tray.classList.remove('on');
      queue.innerHTML=''; pets.forEach((pi,i)=>queue.appendChild(el('span', i<k?'done':i===k?'cur':'', i<k?'😊':room.pets[pi][0])));
      animateOnce(face,'mg-pop'); later(sayCase, 350);
    }
    function tapPart(id, b){
      if(busy) return; const [e,vi,en]=CL_PARTS[id], c=cs(); Hand.clear();
      label.innerHTML=biName(vi, en);
      if(phase!=='part'){ say(biSay(vi, en)); return; }
      if(id!==c[0]){ miss++; sfx.tap(); animateOnce(b,'mg-no');
        say(LANG==='en' ? [`That's the ${en}. Listen again!`] : [`Đây là ${vi}`, {lang:'en', text:en}, EN && miss>=1 ? `Bạn ấy nói: ${CL_PARTS[c[0]][1]} đau.` : 'Bé nghe lại nhé!']);
        if(EN && miss===1) bubble.textContent = `${c[4]} (${CL_PARTS[c[0]][1]})`;
        if(miss>=2){ partBtn[c[0]].classList.add('fe-hint'); Hand.tap(partBtn[c[0]], {ms:2200}); } return; }
      b.classList.add('ok'); b.classList.remove('sore'); sfx.good && sfx.good(); miss=0; phase='tool';
      say(LANG==='en' ? [`Yes, the ${en}!`, 'What will help?'] : [`Đúng rồi, ${vi}`, {lang:'en', text:en}, 'Bé chọn gì để chữa cho bạn ấy?']);
      const opts=[c[1]].concat(shuffle(Object.keys(CL_TOOLS).filter(t=>t!==c[1] && !CL_CASES.some(x=>x[0]===c[0] && x[1]===t))).slice(0, NT-1));
      tray.innerHTML=''; tray.classList.add('on');
      shuffle(opts).forEach(t=>{ const [te,tvi,ten]=CL_TOOLS[t], tb=el('button','vet-tool', `<span>${te}</span><small>${tr(tvi,ten)}</small>`); tb.dataset.t=t;
        tb.setAttribute('aria-label', tr(tvi,ten)); tb.onclick=()=>tapTool(t, tb); tray.appendChild(tb); });
    }
    function tapTool(t, tb){
      if(busy || phase!=='tool') return; const c=cs(), [te,tvi,ten]=CL_TOOLS[t]; Hand.clear();
      if(t!==c[1]){ miss++; sfx.tap(); animateOnce(tb,'mg-no'); say(LANG==='en' ? [`Hmm, ${ten} won't help the ${CL_PARTS[c[0]][2]}.`] : [`${tvi} chưa giúp được ${CL_PARTS[c[0]][1]} đâu. Bé thử cái khác nhé!`]);
        if(miss>=2){ const ok=tray.querySelector(`.vet-tool[data-t="${c[1]}"]`); ok.classList.add('fe-hint'); Hand.tap(ok, {ms:2200}); } return; }
      busy=true; tb.classList.add('ok'); const fly=el('div','vet-fly', te); mid.appendChild(fly); sfx.pop();
      later(()=>{ fly.remove(); mood.textContent='😊'; burstAt(face, 10); sfx.win && sfx.win(); bubble.textContent=tr('Cảm ơn bác sĩ!','Thank you, doctor!');
        say(LANG==='en' ? ['Thank you, doctor!'] : ['Cảm ơn bác sĩ!', c[5]]);
        k++; save();
        later(()=>{ if(k>=CL_N){ ctx.done(tr('Các bạn khỏe lại hết rồi! Bác sĩ giỏi quá!','Everyone feels better! Great doctor!')); return; } show(); }, 2600); }, 700);
    }
    show();
    Mini.idle(ctx, n=>{ if(busy) return false; if(n===1){ if(phase==='part') sayCase(); else say(tr('Bé chọn gì để chữa cho bạn ấy?','What will help?')); } else Hand.tap(phase==='part' ? partBtn[cs()[0]] : tray.querySelector(`.vet-tool[data-t="${cs()[1]}"]`), {ms:3000}); });
    // kiểm thử
    stage.__auto=async()=>{ if(busy) return; if(phase==='part'){ partBtn[cs()[0]].click(); await mwait(80); } const t=tray.querySelector(`.vet-tool[data-t="${cs()[1]}"]`); t && t.click(); };
    stage.__clinic=()=>({k, phase, part:cs()[0], tool:cs()[1], list:list.slice(), pets:pets.slice(), lv});
  });
}
GAMES.clinic = {ic:'🏥', vi:'Phòng khám thú cưng', en:'Pet clinic', bg:'#e7a3b7', start:startClinic, mascot:false};
