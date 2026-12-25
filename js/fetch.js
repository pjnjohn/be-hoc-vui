'use strict';
/* =========================================================
   🛍️ NGHE VÀ ĐƯA (cửa Đóng vai) – khung trò × chủ đề
   Bạn thú nói "Cho tớ quả táo nào!" → bé kéo đúng món trên kệ vào giỏ.
   Từ vựng gắn với thao tác chơi; dùng bộ chủ đề chung ở data.js: [hình, tên Việt, tiếng kêu Việt, tên Anh, tiếng kêu Anh].
   Chơi tự do như mọi trò Đóng vai: không lượt / sao / rương, chỉ lưu cảnh dở (Mini.run).
   ========================================================= */
const FE_SCHOOL = [['✏️','cái bút chì','','pencil',''],['📏','cái thước kẻ','','ruler',''],['📖','quyển sách','','book',''],['✂️','cái kéo','','scissors',''],['🖍️','bút sáp màu','','crayon',''],
  ['📓','quyển vở','','notebook',''],['🖊️','cái bút mực','','pen',''],['📐','cái ê ke','','set square',''],['🎨','hộp màu','','paint box',''],['📎','cái kẹp giấy','','paper clip','']];
const FE_CLOTHES = [['👕','áo phông','','T-shirt',''],['👗','cái váy','','dress',''],['👖','quần dài','','trousers',''],['🧢','mũ lưỡi trai','','cap',''],['🧦','đôi tất','','socks',''],
  ['👟','đôi giày','','shoes',''],['🧥','áo khoác','','coat',''],['🧣','khăn quàng','','scarf',''],['👒','mũ rộng vành','','sun hat',''],['🧤','đôi găng tay','','gloves','']];
const FE_TOYS = [['🧸','gấu bông','','teddy bear',''],['⚽','quả bóng','','ball',''],['🚂','tàu hoả','tu tu','train','choo choo'],['🎈','bóng bay','','balloon',''],['🧩','bộ ghép hình','','puzzle',''],
  ['🥁','cái trống','tùng tùng','drum','boom boom'],['🤖','rô-bốt','','robot',''],['🎲','xúc xắc','','dice',''],['🎸','đàn ghi-ta','','guitar',''],['🚀','tên lửa','','rocket','']];
/* cảnh: who = bạn nhờ, box = chỗ bỏ đồ, pool() = các món của chủ đề, ask = câu nhờ [Việt, Anh] (%s = tên món) */
const FE_SCENES = [
  {id:'market', ic:'🛒', vi:'Đi chợ',          en:'At the market',  who:'🐻', box:'🧺', pool:()=>[...FRUITS, ...VEGGIES], ask:['Bán cho tớ %s nào!','Can I have the %s, please?'], done:['Giỏ đầy rồi, mình về nấu cơm thôi!','The basket is full, let\'s go home and cook!']},
  {id:'lunch',  ic:'🍱', vi:'Bữa trưa',        en:'Lunch time',     who:'🐼', box:'🍽️', pool:()=>FOODS, ask:['Tớ muốn ăn %s!','I\'d like the %s, please!'], done:['Bữa trưa ngon quá, cảm ơn bé!','What a yummy lunch, thank you!']},
  {id:'bag',    ic:'🎒', vi:'Soạn cặp đi học', en:'Pack the school bag', who:'🐰', box:'🎒', pool:()=>FE_SCHOOL, ask:['Bỏ %s vào cặp giúp tớ!','Put the %s in my bag, please!'], done:['Cặp đã đủ đồ, mình đi học thôi!','The bag is ready, off to school!']},
  {id:'farm',   ic:'🐾', vi:'Vườn thú',        en:'The zoo',       who:'👩‍🌾', box:'🏡', pool:()=>ANIMALS, ask:['Đưa %s về chuồng nào!','Bring the %s home, please!'], kind:['Con gì','What animal'], done:['Các bạn thú về chuồng hết rồi!','All the animals are home!']},
  {id:'garage', ic:'🚗', vi:'Bãi đỗ xe',       en:'The garage',     who:'👮', box:'🅿️', pool:()=>VEHICLES, ask:['Cho %s vào bãi nào!','Park the %s, please!'], kind:['Xe gì','What'], done:['Xe đỗ ngay ngắn hết rồi!','Everything is parked neatly!']},
  {id:'closet', ic:'👕', vi:'Tủ quần áo',      en:'The wardrobe',   who:'🐱', box:'🧳', pool:()=>FE_CLOTHES, ask:['Lấy giúp tớ %s!','Pass me the %s, please!'], done:['Vali đã xếp xong, mình đi chơi thôi!','The suitcase is packed, let\'s go!']},
  {id:'toys',   ic:'🧸', vi:'Dọn đồ chơi',     en:'Tidy the toys',  who:'🐶', box:'📦', pool:()=>FE_TOYS, ask:['Cất %s vào hộp nào!','Put the %s in the box, please!'], kind:['Đồ chơi gì','What toy'], done:['Phòng gọn gàng rồi, bé giỏi quá!','The room is tidy, well done!']},
  {id:'clinic', ic:'🏥', vi:'Phòng khám',      en:'The clinic',     who:'🐻', box:'🧰', pool:()=>FE_CLINIC, ask:['Đưa tớ %s!','Hand me the %s!'], done:['Các bạn khoẻ lại hết rồi, cảm ơn bé!','Everyone feels better, thank you!']},
  {id:'house',  ic:'🏠', vi:'Đồ trong nhà',    en:'Around the house', who:'🐨', box:'🚚', pool:()=>THINGS2, ask:['Chuyển %s lên xe giúp tớ!','Load the %s, please!'], done:['Chuyển nhà xong rồi, cảm ơn bé!','Moving day is done, thank you!']}
];
const FE_CLINIC = [
  ['🌡️','cái nhiệt kế','','thermometer','', ['Bạn thỏ bị sốt, đưa tớ cái nhiệt kế!','Bunny has a fever, hand me the thermometer!']],
  ['💊','viên thuốc','','medicine','', ['Bạn mèo đau bụng, lấy giúp tớ viên thuốc!','Kitty has a tummy ache, pass me the medicine!']],
  ['💉','ống tiêm','','syringe','', ['Đến giờ tiêm phòng, đưa tớ ống tiêm!','It\'s time for a vaccine, hand me the syringe!']],
  ['🧼','bánh xà phòng','','soap','', ['Khám xong phải rửa tay, lấy giúp tớ bánh xà phòng!','I wash my hands after a check-up, pass me the soap!']],
  ['🥛','cốc sữa','','glass of milk','', ['Bạn gấu cần khoẻ hơn, cho bạn một cốc sữa!','Teddy needs to get strong, a glass of milk, please!']],
  ['🛏️','cái giường','','bed','', ['Bạn chó mệt rồi, đẩy giúp tớ cái giường!','Puppy is tired, bring me the bed!']],
  ['🧴','lọ kem bôi','','cream','', ['Bạn bị muỗi đốt, đưa tớ lọ kem bôi!','A mosquito bite, hand me the cream!']],
  ['🍊','quả cam','','orange','', ['Ăn nhiều vitamin cho khoẻ, cho bạn một quả cam!','Vitamins keep you well, an orange, please!']],
  ['🧻','cuộn giấy','','tissue roll','', ['Bạn bị sổ mũi, lấy giúp tớ cuộn giấy!','A runny nose, pass me the tissue roll!']],
  ['🔦','cái đèn pin','','torch','', ['Tớ cần soi họng, đưa tớ cái đèn pin!','I need to check the throat, hand me the torch!']]];
const FE_NEED = 6;   // số món phải đưa trong 1 cảnh

function startFetch(stage){
  /* bản 182: mở từ 🌍 Thế giới tiếng Anh (window.FE_FOCUS = {scene, words}) → chỉ cảnh đó, bạn nhờ đưa các món của chủ đề trước */
  const F=window.FE_FOCUS; window.FE_FOCUS=null;
  const list=F ? FE_SCENES.filter(x=>x.id===F.scene).map(x=>Object.assign({}, x, {focus:F.words})) : FE_SCENES;
  const off=Mini.run(stage, 'fetch', list.length ? list : FE_SCENES, ctx=>{
    const sc=ctx.sc, pool=sc.pool(), lv=Mini.lv(), shelfN = lv>=1 ? 6 : 4;
    const by=e=>pool.find(a=>a[0]===e);
    // thứ tự các món sẽ nhờ: lưu lại để "Làm tiếp" hỏi đúng món đang dở
    let order = ctx.prog && Array.isArray(ctx.prog.order) ? ctx.prog.order.filter(by) : [];
    if(order.length<FE_NEED) order=(sc.focus ? shuffle(pool.filter(a=>sc.focus.includes(a[3]))).concat(shuffle(pool.filter(a=>!sc.focus.includes(a[3])))) : shuffle(pool)).slice(0, FE_NEED).map(a=>a[0]);
    let k = ctx.prog && Number.isInteger(ctx.prog.step) ? Math.max(0, Math.min(ctx.prog.step, FE_NEED-1)) : 0;
    let mode = Mini.get('fetchLang', LANG==='en' ? 'en' : 'vi'); if(!['vi','en','both'].includes(mode)) mode='vi';
    let miss=0, busy=false, clue=false;

    const root=el('div','mg fe'), wrap=el('div','mg-wrap fe-wrap'), tray=el('div','mg-tray fe-tray');
    const langs=el('div','fe-langs');
    [['vi','🇻🇳'],['en','🇬🇧'],['both','🇻🇳 + 🇬🇧']].forEach(([m,t])=>{
      const b=el('button','fe-lang'+(m===mode?' on':''), t); b.dataset.m=m;
      b.onclick=()=>{ sfx.tap(); mode=m; Mini.set('fetchLang', m); langs.querySelectorAll('.fe-lang').forEach(x=>x.classList.toggle('on', x===b)); ask(); };
      langs.appendChild(b);
    });
    const who=el('button','fe-who', sc.who), bubble=el('button','fe-bubble',''), box=el('div','fe-box', `<span class="fe-boxic">${sc.box}</span>`), dots=el('div','fe-dots');
    const got=el('div','fe-got'); box.append(got, dots);
    const scene=el('div','fe-scene'); scene.append(who, bubble, box); wrap.appendChild(scene);
    const head=Mini.head(ctx, `${sc.ic} ${tr(sc.vi, sc.en)}`); head.appendChild(langs);
    root.append(head, wrap, tray); stage.appendChild(root);

    /* một câu theo ngôn ngữ đang chọn: trả về các đoạn cho say() và chữ hiện ở bong bóng */
    const part=(lang, text)=> lang===LANG ? text : {lang, text};
    const line=(vi, en)=> mode==='vi' ? {say:[part('vi',vi)], text:vi} : mode==='en' ? {say:[part('en',en)], text:en} : {say:[part('vi',vi), part('en',en)], text:vi+' · '+en};
    const nameOf=a=>line(a[1], a[3]);
    const request=()=>{ const a=by(order[k]);
      if(clue && a[2] && a[4]){ const kd=sc.kind||['Cái gì','What'], goes=sc.id==='farm' ? 'says' : 'goes';
        return line(`${kd[0]} kêu ${a[2]}?`, `${kd[1]} ${goes} ${a[4]}?`); }
      if(Array.isArray(a[5])) return line(a[5][0], a[5][1]);                      // món có câu nhờ riêng (cả câu, có tình huống)
      return line(sc.ask[0].replace('%s', a[1]), sc.ask[1].replace('%s', a[3])); };
    let asked=0;   // đọc yêu cầu thì im nhạc nền, đọc xong nhạc lại
    const ask=()=>{ const r=request(), n=++asked; bubble.textContent=r.text; animateOnce(bubble, 'mg-pop'); Music.hush('fetch-say'); say(r.say).then(()=>{ if(n===asked) Music.unhush('fetch-say'); }); };
    const drawDots=()=>{ dots.innerHTML=''; for(let i=0;i<FE_NEED;i++) dots.appendChild(el('i', i<k ? 'on' : '')); };
    const save=()=>ctx.save({step:k, order});

    function round(){
      busy=false; miss=0; tray.innerHTML='';
      const want=by(order[k]);
      clue = lv>=1 && !!want[2] && k%2===1;                 // lớp 1+: xen câu hỏi theo tiếng kêu
      const others=shuffle(pool.filter(a=>a[0]!==want[0] && !order.slice(0,k).includes(a[0]))).slice(0, shelfN-1);
      shuffle([want, ...others]).forEach((a,i)=>{
        const it=el('div','mg-item fe-item', a[0]); it.e=a[0]; it.style.animationDelay=(i*0.05)+'s'; tray.appendChild(it);
        Mini.drag(it, {
          targets: ()=>[box],
          accept: ()=>!busy && a[0]===order[k],
          onStart(){ say(nameOf(a).say); },
          onOk(){
            busy=true; Hand.clear(); it.locked=true; it.remove(); sfx.drop(); sfx.good();
            got.appendChild(el('span','fe-in', a[0])); animateOnce(box, 'mg-pop'); burstAt(box, 8); Mascot.cheer && Mascot.cheer();
            k++; drawDots();
            const nm=nameOf(a), th=line('Cảm ơn bé!', 'Thank you!');
            bubble.textContent=th.text+' '+nm.text;
            if(k>=FE_NEED){ tray.querySelectorAll('.mg-item').forEach(x=>x.classList.add('gone')); ctx.done(tr(sc.done[0], sc.done[1])); return; }
            save(); say([...th.say, ...nm.say]);
            later(()=>{ round(); ask(); }, 1500);
          },
          onBad(){
            if(busy) return;
            miss++; sfx.tap(); animateOnce(box, 'mg-no');
            const w=by(order[k]), r=line(`Đây là ${a[1]}. Tớ cần ${clue ? 'món khác' : w[1]} cơ!`, `This is the ${a[3]}. I need ${clue ? 'something else' : 'the '+w[3]}!`);
            bubble.textContent=r.text;
            Mini.ladder({miss, it, items:[...tray.querySelectorAll('.mg-item')], isOk:x=>x.e===order[k], target:box, sayWrong:r.say, sayAgain:()=>request().say});
          }
        });
        it.onclick=()=>{ if(!it.locked) say(nameOf(a).say); };
      });
    }
    who.onclick=bubble.onclick=()=>{ if(!busy) ask(); };
    got.innerHTML=''; order.slice(0,k).forEach(e=>got.appendChild(el('span','fe-in', e)));
    drawDots(); round(); bubble.textContent=request().text; if(k>0) save();
    Mini.idle(ctx, n=>{ if(busy) return false; if(n===1) ask(); else Hand.drag([...tray.querySelectorAll('.mg-item')].find(x=>x.e===order[k]), box); });
    // kiểm thử: kéo món đúng (ok=true) hoặc 1 món sai vào giỏ bằng thao tác kéo thật
    stage.__fetch={ want:()=>order[k], n:()=>k,
      auto:async ok=>{ const it=[...tray.querySelectorAll('.mg-item')].find(x=>ok ? x.e===order[k] : x.e!==order[k]); if(it){ Mini.autoDrag(it, box); await mwait(120); } } };
    // lời dẫn một câu + bàn tay làm mẫu đường kéo (từ kệ tới chỗ bỏ đồ, không chỉ món nào); bé ngồi yên thì Mini.idle nhắc
    let acted=false; root.addEventListener('pointerdown', ()=>{ acted=true; Hand.clear(); }, true);
    const demo=()=>{ if(!acted && !busy && root.isConnected) Hand.drag(tray, box, {loops:2}); };
    later(()=>{ if(ctx.prog && k>0) say(tr('Mình làm tiếp nhé!','Let\'s keep going!')).then(()=>{ if(!busy) ask(); }); else { ask(); later(demo, 900); } }, 400);
  }, {ask:!!F});
  if(F && list.length) requestAnimationFrame(()=>requestAnimationFrame(()=>{ if(stage.__open && stage.isConnected) stage.__open(list[0].id); }));
  return off;
}
GAMES.fetch = {ic:'🛍️', vi:'Nghe và đưa', en:'Listen & give', bg:'#c9b48a', mascot:false, start:startFetch};   // bạn nhờ đồ đã có bong bóng lời riêng → ẩn gấu để không che kệ
