'use strict';
/* =========================================================
   👗 MẶC ĐỒ THEO DỊP (cửa Đóng vai) – bản 66
   Một bạn nói cả câu ("Trời mưa rồi, lấy giúp tớ cái ô!") → bé kéo đúng món trên kệ lên người bạn; món đáp vào đúng chỗ trên người.
   Từ vựng nằm trong câu, gắn với thao tác. Chơi tự do như mọi trò Đóng vai: không lượt / sao / rương, chỉ lưu dịp đang mặc dở (Mini.run).
   Dùng lại người mẫu và vị trí các lớp đồ của "Bé thiết kế" (dzRender, DZ_LAYERS, DZ_MODELS ở design.js) và thang gợi ý Mini.ladder.
   Món: {e: hình, k: lớp đồ (hat/eyes/neck/top/bot/dress/shoe/hand), vi, en, ask:[câu nhờ Việt, Anh] – câu nào cũng chứa tên món}
   ========================================================= */
const DU_OCCASIONS = [
  {id:'school', ic:'🎒', vi:'Đi học', en:'Going to school', bg:'#e6efe2', done:['Tớ sẵn sàng đi học rồi, cảm ơn bé!','I\'m ready for school, thank you!'], items:[
    {e:'👔', k:'top',  vi:'áo sơ mi', en:'shirt', ask:['Hôm nay tớ đi học, lấy giúp tớ áo sơ mi!','I\'m going to school, pass me the shirt, please!']},
    {e:'👖', k:'bot',  vi:'quần dài', en:'trousers', ask:['Tớ cần quần dài để đến lớp!','I need the trousers for class!']},
    {e:'👟', k:'shoe', vi:'đôi giày', en:'shoes', ask:['Đi học phải đi giày, lấy giúp tớ đôi giày!','I wear shoes to school, pass me the shoes, please!']},
    {e:'🧢', k:'hat',  vi:'mũ lưỡi trai', en:'cap', ask:['Trời nắng, tớ đội mũ lưỡi trai!','It\'s sunny, I\'ll wear the cap!']},
    {e:'🎒', k:'hand', vi:'cặp sách', en:'school bag', ask:['Sách vở ở trong cặp sách, đưa tớ cặp sách nào!','My books are in the school bag, hand me the school bag!']}]},
  {id:'beach', ic:'🏖️', vi:'Đi biển', en:'At the beach', bg:'#dff0f4', done:['Tớ sẵn sàng đi biển rồi!','I\'m ready for the beach!'], items:[
    {e:'👒', k:'hat',  vi:'mũ rộng vành', en:'sun hat', ask:['Biển nắng lắm, tớ cần mũ rộng vành!','The beach is sunny, I need the sun hat!']},
    {e:'🕶️', k:'eyes', vi:'kính râm', en:'sunglasses', ask:['Chói mắt quá, đưa tớ kính râm!','It\'s so bright, hand me the sunglasses!']},
    {e:'👙', k:'dress',vi:'đồ bơi', en:'swimsuit', ask:['Tớ muốn xuống nước, lấy giúp tớ đồ bơi!','I want to swim, pass me the swimsuit!']},
    {e:'👡', k:'shoe', vi:'đôi dép', en:'sandals', ask:['Cát nóng quá, tớ cần đôi dép!','The sand is hot, I need the sandals!']},
    {e:'🍦', k:'hand', vi:'cây kem', en:'ice cream', ask:['Nóng quá, cho tớ một cây kem!','It\'s hot, an ice cream for me, please!']}]},
  {id:'birthday', ic:'🎂', vi:'Tiệc sinh nhật', en:'Birthday party', bg:'#f5e4ec', done:['Tớ đi dự sinh nhật đây, cảm ơn bé!','Off to the party, thank you!'], items:[
    {e:'👗', k:'dress',vi:'cái váy', en:'dress', ask:['Hôm nay sinh nhật bạn, tớ mặc cái váy đẹp nhất!','It\'s a birthday party, I\'ll wear my best dress!']},
    {e:'👑', k:'hat',  vi:'vương miện', en:'crown', ask:['Tớ muốn đội vương miện đi dự tiệc!','I want to wear the crown to the party!']},
    {e:'🥿', k:'shoe', vi:'giày búp bê', en:'flat shoes', ask:['Lấy giúp tớ giày búp bê nhé!','Pass me the flat shoes, please!']},
    {e:'🎀', k:'neck', vi:'cái nơ', en:'bow', ask:['Thêm cái nơ cho xinh nào!','Add the bow to look pretty!']},
    {e:'🎈', k:'hand', vi:'bóng bay', en:'balloon', ask:['Tớ mang bóng bay tặng bạn!','I\'ll bring the balloon for my friend!']}]},
  {id:'rain', ic:'☔', vi:'Trời mưa', en:'Rainy day', bg:'#dde4ea', done:['Đi mưa không sợ ướt nữa rồi!','Ready for the rain!'], items:[
    {e:'☂️', k:'hand', vi:'cái ô', en:'umbrella', ask:['Trời mưa rồi, lấy giúp tớ cái ô!','It\'s raining, pass me the umbrella, please!']},
    {e:'🧥', k:'top',  vi:'áo khoác', en:'coat', ask:['Mưa lạnh quá, tớ cần áo khoác!','The rain is cold, I need the coat!']},
    {e:'👢', k:'shoe', vi:'đôi ủng', en:'boots', ask:['Đường nhiều vũng nước, đưa tớ đôi ủng!','There are puddles, hand me the boots!']},
    {e:'👖', k:'bot',  vi:'quần dài', en:'trousers', ask:['Tớ mặc quần dài cho ấm chân!','I\'ll wear the trousers to keep warm!']}]},
  {id:'winter', ic:'⛄', vi:'Mùa đông', en:'Winter day', bg:'#e6eef5', done:['Ấm quá rồi, mình đi chơi tuyết thôi!','So warm now, let\'s play in the snow!'], items:[
    {e:'🧣', k:'neck', vi:'khăn quàng', en:'scarf', ask:['Gió lạnh quá, quàng giúp tớ khăn quàng!','The wind is cold, I need the scarf!']},
    {e:'🧥', k:'top',  vi:'áo khoác', en:'coat', ask:['Trời rét rồi, tớ mặc áo khoác!','It\'s freezing, I\'ll wear the coat!']},
    {e:'🧤', k:'hand', vi:'đôi găng tay', en:'gloves', ask:['Tay tớ lạnh cóng, đưa tớ đôi găng tay!','My hands are cold, hand me the gloves!']},
    {e:'🥾', k:'shoe', vi:'giày cao cổ', en:'boots', ask:['Đi tuyết phải có giày cao cổ!','I need the boots for the snow!']},
    {e:'👖', k:'bot',  vi:'quần dài', en:'trousers', ask:['Mặc quần dài cho ấm nào!','Trousers to keep warm, please!']}]},
  {id:'sport', ic:'🏃', vi:'Chơi thể thao', en:'Sports day', bg:'#e9f1dc', done:['Tớ ra sân đây, cảm ơn bé!','Off to the field, thank you!'], items:[
    {e:'🎽', k:'top',  vi:'áo thể thao', en:'sports shirt', ask:['Tớ đi đá bóng, lấy giúp tớ áo thể thao!','I\'m playing football, pass me the sports shirt!']},
    {e:'👟', k:'shoe', vi:'giày thể thao', en:'trainers', ask:['Chạy nhanh phải có giày thể thao!','I need the trainers to run fast!']},
    {e:'🧢', k:'hat',  vi:'mũ lưỡi trai', en:'cap', ask:['Sân nắng lắm, tớ đội mũ lưỡi trai!','The field is sunny, I\'ll wear the cap!']},
    {e:'⚽', k:'hand', vi:'quả bóng', en:'ball', ask:['Đừng quên quả bóng nhé!','Don\'t forget the ball!']},
    {e:'🏅', k:'neck', vi:'huy chương', en:'medal', ask:['Tớ thắng rồi, đeo giúp tớ huy chương!','I won, put the medal on me!']}]},
  {id:'ceremony', ic:'🎓', vi:'Lễ bế giảng', en:'Graduation day', bg:'#efe8dc', done:['Tớ lên nhận phần thưởng đây!','Time to get my award!'], items:[
    {e:'🎓', k:'hat',  vi:'mũ tốt nghiệp', en:'graduation cap', ask:['Hôm nay bế giảng, tớ đội mũ tốt nghiệp!','It\'s graduation day, I\'ll wear the graduation cap!']},
    {e:'👔', k:'top',  vi:'áo sơ mi', en:'shirt', ask:['Tớ mặc áo sơ mi cho lịch sự!','I\'ll wear the shirt to look smart!']},
    {e:'👞', k:'shoe', vi:'giày da', en:'leather shoes', ask:['Lấy giúp tớ giày da nhé!','Pass me the leather shoes, please!']},
    {e:'👓', k:'eyes', vi:'cái kính', en:'glasses', ask:['Tớ cần cái kính để đọc bài phát biểu!','I need the glasses to read my speech!']},
    {e:'💐', k:'hand', vi:'bó hoa', en:'bouquet', ask:['Tớ tặng cô giáo bó hoa!','I\'ll give my teacher the bouquet!']}]}
];
const DU_ALL = (()=>{ const m=new Map(); DU_OCCASIONS.forEach(o=>o.items.forEach(a=>{ if(!m.has(a.e)) m.set(a.e, a); })); return [...m.values()]; })();   // mọi món (lấy làm món nhiễu)

function startDressup(stage){
  let offFit=null;
  const cleanup=Mini.run(stage, 'dressup', DU_OCCASIONS, ctx=>{
    if(offFit){ offFit(); offFit=null; }
    const sc=ctx.sc, lv=Mini.lv(), shelfN = lv>=1 ? 6 : 4, NEED=sc.items.length;
    const by=e=>sc.items.find(a=>a.e===e);
    let order = ctx.prog && Array.isArray(ctx.prog.order) ? ctx.prog.order.filter(by) : [];
    if(order.length!==NEED || new Set(order).size!==NEED) order=shuffle(sc.items.slice()).map(a=>a.e);
    let k = ctx.prog && Number.isInteger(ctx.prog.step) ? Math.max(0, Math.min(ctx.prog.step, NEED-1)) : 0;
    const model = ctx.prog && DZ_MODELS.includes(ctx.prog.model) ? ctx.prog.model : pick(DZ_MODELS.slice(0,3));
    let mode = Mini.get('fetchLang', LANG==='en' ? 'en' : 'vi'); if(!['vi','en','both'].includes(mode)) mode='vi';
    let miss=0, busy=false;

    const root=el('div','mg fe du'), wrap=el('div','mg-wrap du-wrap'), tray=el('div','mg-tray fe-tray');
    const langs=el('div','fe-langs');
    [['vi','🇻🇳'],['en','🇬🇧'],['both','🇻🇳 + 🇬🇧']].forEach(([m,t])=>{
      const b=el('button','fe-lang'+(m===mode?' on':''), t); b.dataset.m=m;
      b.onclick=()=>{ sfx.tap(); mode=m; Mini.set('fetchLang', m); langs.querySelectorAll('.fe-lang').forEach(x=>x.classList.toggle('on', x===b)); ask(); };
      langs.appendChild(b);
    });
    const bubble=el('button','fe-bubble du-bubble',''), dots=el('div','fe-dots'), side=el('div','du-side'), fitbox=el('div','du-fit'), board=el('div','mg-board du-board');
    side.append(bubble, dots); fitbox.appendChild(board); wrap.append(side, fitbox);
    const head=Mini.head(ctx, `${sc.ic} ${tr(sc.vi, sc.en)}`); head.appendChild(langs);
    root.append(head, wrap, tray); stage.appendChild(root);
    offFit=Mini.fit(fitbox, board, 3/4);

    const worn=()=>{ const L={}; order.slice(0,k).forEach(e=>{ const a=by(e); L[a.k]=a.e; }); return L; };
    const draw=()=>dzRender(board, {theme:'fashion', model, bg:sc.bg, L:worn(), H:{}});
    const part=(lang, text)=> lang===LANG ? text : {lang, text};
    const line=(vi, en)=> mode==='vi' ? {say:[part('vi',vi)], text:vi} : mode==='en' ? {say:[part('en',en)], text:en} : {say:[part('vi',vi), part('en',en)], text:vi+' · '+en};
    const nameOf=a=>line(a.vi, a.en);
    const request=()=>{ const a=by(order[k]); return line(a.ask[0], a.ask[1]); };
    const ask=()=>{ const r=request(); bubble.textContent=r.text; animateOnce(bubble, 'mg-pop'); say(r.say); };
    const drawDots=()=>{ dots.innerHTML=''; for(let i=0;i<NEED;i++) dots.appendChild(el('i', i<k ? 'on' : '')); };
    const save=()=>ctx.save({step:k, order, model});

    function round(){
      busy=false; miss=0; tray.innerHTML='';
      const want=by(order[k]);
      // món nhiễu: không phải món của dịp này, và không cùng chỗ trên người với món đang cần (để chỉ có một món hợp lý)
      const others=shuffle(DU_ALL.filter(a=>!by(a.e) && a.k!==want.k)).slice(0, shelfN-1);
      shuffle([want, ...others]).forEach((a,i)=>{
        const it=el('div','mg-item fe-item', a.e); it.e=a.e; it.style.animationDelay=(i*0.05)+'s'; tray.appendChild(it);
        Mini.drag(it, {
          targets: ()=>[board],
          accept: ()=>!busy && a.e===order[k],
          onStart(){ say(nameOf(a).say); },
          onOk(){
            busy=true; Hand.clear(); it.locked=true; it.remove(); sfx.drop(); sfx.good();
            k++; draw(); drawDots(); burstAt(board, 8);
            const w=board.querySelector('.dz-wear.k-'+a.k); if(w) animateOnce(w, 'mg-pop');
            const nm=nameOf(a), th=line('Cảm ơn bé!', 'Thank you!');
            bubble.textContent=th.text+' '+nm.text;
            if(k>=NEED){ tray.querySelectorAll('.mg-item').forEach(x=>x.classList.add('gone')); board.classList.add('du-twirl'); ctx.done(tr(sc.done[0], sc.done[1])); return; }
            save(); say([...th.say, ...nm.say]);
            later(()=>{ round(); ask(); }, 1500);
          },
          onBad(){
            if(busy) return;
            miss++; sfx.tap(); animateOnce(board, 'mg-no');
            const w=by(order[k]), r=line(`Đây là ${a.vi}. Tớ cần ${w.vi} cơ!`, `This is the ${a.en}. I need the ${w.en}!`);
            bubble.textContent=r.text;
            Mini.ladder({miss, it, items:[...tray.querySelectorAll('.mg-item')], isOk:x=>x.e===order[k], target:board, sayWrong:r.say, sayAgain:()=>request().say});
          }
        });
        it.onclick=()=>{ if(!it.locked) say(nameOf(a).say); };
      });
    }
    bubble.onclick=()=>{ if(!busy) ask(); };
    draw(); drawDots(); round(); bubble.textContent=request().text; save();
    // kiểm thử: kéo món đúng (ok=true) hoặc một món sai lên người bạn bằng thao tác kéo thật
    stage.__dress={ want:()=>order[k], n:()=>k, need:()=>NEED,
      auto:async ok=>{ const it=[...tray.querySelectorAll('.mg-item')].find(x=>ok ? x.e===order[k] : x.e!==order[k]); if(it){ Mini.autoDrag(it, board); await mwait(120); } } };
    let acted=false; root.addEventListener('pointerdown', ()=>{ acted=true; Hand.clear(); }, true);
    const demo=()=>{ if(!acted && !busy && root.isConnected) Hand.drag(tray, board, {loops:2}); };
    later(()=>{ if(ctx.prog && k>0) say(tr('Mình mặc tiếp nhé!','Let\'s keep dressing!')).then(()=>{ if(!busy) ask(); }); else { ask(); later(demo, 900); } }, 400);
    later(()=>{ if(!acted && !busy && root.isConnected){ ask(); demo(); } }, 8500);
  });
  return ()=>{ if(offFit) offFit(); if(typeof cleanup==='function') cleanup(); };
}
GAMES.dressup = {ic:'👗', vi:'Mặc đồ theo dịp', en:'Dress for the day', bg:'#c9a3b8', mascot:false, start:startDressup};
