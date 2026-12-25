'use strict';
/* =========================================================
   KỸ NĂNG SỐNG — thứ tự việc làm, cảm xúc, nên/không nên, an toàn
   Biến toàn cục: LifeFeel, startLife và GAMES.life
   ========================================================= */
/* bản 368 (KN1): "Hôm nay con thấy thế nào?" – mỗi bé, mỗi ngày nhiều nhất một lần; trần 60 mục. Bỏ qua thì ghi k='' để không hỏi lại.
   Trang bố mẹ chỉ hiện dãy mặt theo ngày: không điểm, không biểu đồ, không nhận xét. */
const LifeFeel = {
  F:{happy:['😄','vui','happy'], calm:['😌','bình tĩnh','calm'], sad:['😢','buồn','sad'], angry:['😠','giận','angry'], scared:['😨','sợ','scared'], tired:['😫','mệt','tired']},
  log(){ const L=store.get('feelLog', []); return Array.isArray(L) ? L : []; },
  asked(){ const d=todayKey(); return this.log().some(x=>x.d===d); },
  add(k){ const d=todayKey(); store.set('feelLog', this.log().filter(x=>x.d!==d).concat({d, k}).slice(-60)); },
  /* 14 ngày gần đây, chỉ ngày có chọn */
  recent(){ const t=new Date(); t.setDate(t.getDate()-13); const from=todayKey(t); return this.log().filter(x=>x.d>=from && this.F[x.k]); }
};
const startLife = (()=>{

  /* ---------- 1. THỨ TỰ: các bước trong một việc hằng ngày ---------- */
  // [emoji, vi, en] — đúng thứ tự
  // mn: các bước giữ lại khi bé mầm non chơi bản 3 bước (bỏ bước giữa, luôn giữ bước cuối – bản 368)
  const ROUTINES = [
    {k:'teeth', mn:[1,2,3], e:'🦷', vi:'Đánh răng', en:'Brushing teeth', steps:[
      ['🥛','Lấy cốc nước.','Get a cup of water.'],
      ['🧴','Bóp kem lên bàn chải.','Put toothpaste on the brush.'],
      ['🦷','Chải răng thật kỹ.','Brush your teeth well.'],
      ['💦','Súc miệng sạch sẽ.','Rinse your mouth.']]},
    {k:'hands', mn:[1,4,5], end:['Xoa xà phòng lâu bằng hai lần bài Chúc mừng sinh nhật nhé.','Rub the soap for as long as two Happy Birthday songs.'],   /* CHỜ DUYỆT */
      e:'🧼', vi:'Rửa tay', en:'Washing hands', steps:[
      ['🚰','Làm ướt tay.','Wet your hands.'],
      ['🧼','Lấy xà phòng.','Take some soap.'],
      ['👏','Xoa hai lòng bàn tay.','Rub your palms together.'],
      ['🖐️','Xoa mu tay và kẽ ngón.','Rub the backs and between your fingers.'],
      ['💦','Rửa sạch xà phòng.','Rinse off the soap.'],
      ['🧻','Lau khô tay.','Dry your hands.']]},
    {k:'morning', mn:[0,2,3], e:'☀️', vi:'Buổi sáng thức dậy', en:'Waking up', steps:[
      ['⏰','Đồng hồ reo, bé thức dậy.','The alarm rings. Wake up!'],
      ['🛏️','Gấp chăn gọn gàng.','Fold your blanket.'],
      ['🦷','Đánh răng, rửa mặt.','Brush your teeth and wash your face.'],
      ['🥣','Ăn sáng thật ngon.','Eat a yummy breakfast.']]},
    {k:'bed', mn:[0,1,3], e:'🌙', vi:'Đi ngủ', en:'Bedtime', steps:[
      ['👕','Thay đồ ngủ.','Put on your pajamas.'],
      ['🦷','Đánh răng.','Brush your teeth.'],
      ['📖','Nghe kể chuyện.','Listen to a story.'],
      ['😴','Nhắm mắt ngủ ngon.','Close your eyes and sleep.']]},
    {k:'bath', mn:[1,2,3], e:'🛁', vi:'Tắm', en:'Bath time', steps:[
      ['🚿','Làm ướt người.','Get wet all over.'],
      ['🧴','Xoa sữa tắm.','Rub on body wash.'],
      ['💦','Xả nước cho sạch.','Rinse it all off.'],
      ['👕','Lau khô rồi mặc quần áo.','Dry off and get dressed.']]},
    {k:'meal', mn:[0,2,3], e:'🍚', vi:'Ăn cơm', en:'Mealtime', steps:[
      ['🧼','Rửa tay sạch.','Wash your hands.'],
      ['🙏','Mời cả nhà ăn cơm.','Invite everyone to eat.'],
      ['🍚','Ăn cơm ngon miệng.','Enjoy your meal.'],
      ['🧽','Dọn bát đũa.','Clear your bowl.']]},
    {k:'plant', mn:[1,2,3], e:'🌱', vi:'Trồng cây', en:'Planting a seed', steps:[
      ['🕳️','Đào một cái hố nhỏ.','Dig a small hole.'],
      ['🌰','Gieo hạt xuống đất.','Put the seed in.'],
      ['💧','Tưới nước cho cây.','Water it.'],
      ['🌱','Cây nảy mầm xanh.','A little sprout grows!']]},
    {k:'cross', mn:[0,1,3], e:'🚸', vi:'Qua đường', en:'Crossing the road', steps:[
      ['🤝','Nắm tay người lớn.','Hold a grown-up\'s hand.'],
      ['🚦','Chờ đèn xanh.','Wait for the green light.'],
      ['👀','Nhìn trái, nhìn phải.','Look left and right.'],
      ['🚶','Đi qua đường.','Walk across.']]},
    {k:'dress', mn:[0,1,3], e:'👕', vi:'Mặc áo', en:'Putting on a shirt', steps:[   /* CHỜ DUYỆT */
      ['🔎','Tìm mặt trước của áo.','Find the front of the shirt.'],
      ['👕','Chui đầu qua cổ áo.','Put your head through.'],
      ['💪','Xỏ hai tay vào tay áo.','Put your arms in the sleeves.'],
      ['✨','Kéo áo xuống cho thẳng.','Pull it down neatly.']]}
  ];
  // bé mầm non: 3 bước cho dễ (vẫn kết bằng bước cuối), lớn hơn: đủ các bước
  const lifeSteps = r => settings.level==='mn' ? r.mn.map(i=>r.steps[i]) : r.steps;
  window.__ROUTINES = ROUTINES;   // cho test kiểm dữ liệu

  function lifeSequence(area){
    area.classList.add('life-seq');
    const title=el('div','life-title'), slots=el('div','life-slots'), cards=el('div','life-cards');
    const rep=el('button','repeat','🔊');
    area.append(title, slots, cards, rep);
    let deck=[], cur=null, steps=[], next=0, miss=0, busy=false; const trk=area.__trk=Reward.tracker(area, 6);

    function askText(){
      return next===0
        ? [tr(cur.vi+'.', cur.en+'.'), tr('Bé xếp các bước theo đúng thứ tự nhé! Bước đầu tiên là gì?','Put the steps in order! What comes first?')]
        : tr(`Bước ${next+1} là gì nhỉ?`, `What is step ${next+1}?`);
    }
    function round(){
      if(!deck.length) deck=shuffle(ROUTINES.slice());
      cur=deck.pop();
      steps=lifeSteps(cur); area.classList.toggle('n6', steps.length>4);
      next=0; miss=0; busy=false;
      title.innerHTML=`<span class="life-tic">${cur.e}</span><span>${tr(cur.vi, cur.en)}</span>`;
      animateOnce(title,'pulse1');
      slots.innerHTML=''; slots.classList.remove('done'); cards.innerHTML='';
      slots.style.setProperty('--n', steps.length); cards.style.setProperty('--n', steps.length);
      steps.forEach((_,i)=>slots.appendChild(el('div','life-slot',`<span class="life-num">${i+1}</span>`)));
      let order;
      do { order=shuffle(steps.map((_,i)=>i)); } while(order.every((v,i)=>v===i));
      order.forEach((idx,i)=>{
        const s=steps[idx];
        const b=el('button','life-card',`<span class="life-em">${s[0]}</span><span class="life-cap">${tr(s[1],s[2])}</span>`);
        b.dataset.i=idx; b.style.animationDelay=(i*0.09)+'s';
        later(()=>sfx.pop(), 120+i*90);
        b.onclick=()=>tapCard(b, idx);
        cards.appendChild(b);
      });
      later(()=>say(askText()), 450);
    }
    function tapCard(b, idx){
      if(busy || b.classList.contains('used')) return;
      const s=steps[idx];
      if(idx===next){
        sfx.good(); burstAt(b, 10);
        b.classList.add('used'); b.classList.remove('glow');
        const slot=slots.children[next];
        slot.classList.add('on');
        slot.insertAdjacentHTML('beforeend', `<span class="life-em">${s[0]}</span><span class="life-cap">${tr(s[1],s[2])}</span>`);
        next++; miss=0;
        if(next===steps.length){
          busy=true; slots.classList.add('done');
          track(true, cur.k, tr(cur.vi, cur.en), cur.e);
          addStar();
          afterSay([tr(s[1],s[2]), praise(), tr('Bé đã xếp đúng hết các bước rồi!','You put every step in order!')].concat(cur.end ? [tr(cur.end[0],cur.end[1])] : []),
            ()=>later(()=>trk.step(round), 900));
        } else say(tr(s[1],s[2]));
      } else {
        miss++;
        b.classList.remove('soft'); void b.offsetWidth; b.classList.add('soft');
        setTimeout(()=>b.classList.remove('soft'), 600);
        sfx.tap();
        track(false, cur.k, tr(cur.vi, cur.en), cur.e);
        if(miss>=2){
          const good=cards.querySelector(`.life-card[data-i="${next}"]`);
          if(good){ good.classList.add('glow'); later(()=>good.classList.remove('glow'), 2500); }
          say([tr(s[1],s[2]), tr('Gợi ý nè: bé thử chạm vào thẻ đang sáng nhé!','Here is a hint: try the glowing card!')]);
        } else {
          say([tr(s[1],s[2]), tr(`Bước ${next+1} là gì nhỉ?`, `What is step ${next+1}?`)]);   // bản 368: đọc chữ trên thẻ vừa chạm trước
        }
      }
    }
    rep.onclick=()=>{ animateOnce(rep,'pulse1'); if(cur && !busy) say(askText()); };
    round();
  }

  /* ---------- 2. CẢM XÚC ---------- */
  // faces[0] = mặt dùng trên nút chọn; các mặt còn lại dùng để đố
  const EMOS = [
    {k:'happy', faces:['😄','😊','😁','😃'], vi:'vui', en:'happy',
      tip:['Khi vui, con cười thật tươi!','When we are happy, we smile big!'],
      sits:[['🎁','Bé được tặng quà.','You get a present.'], ['🎡','Bé được đi công viên chơi.','You go to the park to play.']]},
    {k:'sad', faces:['😢','😔','😥'], vi:'buồn', en:'sad',
      tip:['Khi buồn, con có thể tìm mẹ để được ôm nhé.','When we are sad, a big hug can help.'],
      sits:[['🍦','Cây kem của bé bị rơi xuống đất.','Your ice cream falls on the ground.'], ['👋','Bé phải chào tạm biệt bạn thân.','You say goodbye to your best friend.']]},
    {k:'angry', faces:['😠','😡','😤'], vi:'giận', en:'angry',
      tip:['Khi giận, con hít thở thật sâu nhé.','When we are angry, we take a deep breath.'],
      sits:[['🧸','Bạn giật đồ chơi của bé.','A friend grabs your toy.'], ['🧱','Bạn làm đổ tháp đồ chơi bé vừa xếp.','A friend knocks down your block tower.']]},
    {k:'scared', faces:['😨','😰'], vi:'sợ', en:'scared',
      tip:['Khi sợ, con nói với người lớn nhé.','When we are scared, we tell a grown-up.'],
      sits:[['⛈️','Trời có sấm to quá.','There is loud thunder.'], ['🐕','Một chú chó lạ sủa to.','A big dog you do not know barks loudly.']]},
    {k:'surprised', faces:['😲','😮','😯'], vi:'ngạc nhiên', en:'surprised',
      tip:['Ồ, thật là bất ngờ!','Wow, what a surprise!'],
      sits:[['🌈','Bỗng có cầu vồng trên trời.','A rainbow suddenly appears.'], ['🎩','Chú thỏ nhảy ra từ chiếc mũ.','A bunny pops out of a hat.']]},
    {k:'tired', faces:['😫','😩','😓'], vi:'mệt', en:'tired',
      tip:['Khi mệt, con nghỉ ngơi một chút nhé.','When we are tired, we take a rest.'],
      sits:[['🏃','Bé chạy chơi rất lâu.','You run and play for a long time.'], ['⛰️','Bé leo lên một ngọn đồi cao.','You climb up a big hill.']]},
    {k:'shy', faces:['😳'], vi:'xấu hổ', en:'embarrassed',
      tip:['Không sao đâu, ai cũng có lúc xấu hổ.','It is okay. Everyone feels embarrassed sometimes.'],
      sits:[['🥛','Bé lỡ làm đổ sữa trước mọi người.','You spill your milk in front of everyone.'], ['🎤','Bé quên lời khi hát trước lớp.','You forget the words when singing to the class.']]}
  ];
  const lifeEmoName = m => tr(m.vi, m.en);
  const lifeCap = s => s[0].toUpperCase()+s.slice(1);

  /* bản 368 (KN1): hỏi một lần mỗi ngày trước khi vào phần đố. Lời CHỜ DUYỆT */
  function lifeFeelings(area){
    if(LifeFeel.asked()) return lifeEmotions(area);
    const go=()=>{ area.innerHTML=''; area.classList.remove('life-feel'); lifeEmotions(area); }; area.classList.add('life-feel');
    const q=()=>[tr('Hôm nay con thấy thế nào?','How do you feel today?')], h=el('div','ask life-ask', q()[0]), g=el('div','life-fg'), sk=el('button','life-skip', tr('Bỏ qua','Skip')), rep=el('button','repeat','🔊'); rep.setAttribute('aria-label', tr('Nghe lại','Listen again')); rep.onclick=()=>say(q());
    sk.onclick=()=>{ sfx.tap(); stopSpeech(); LifeFeel.add(''); go(); };
    Object.entries(LifeFeel.F).forEach(([k, f])=>{ const b=el('button','life-fb',`<span class="emo">${f[0]}</span><small>${lifeCap(tr(f[1], f[2]))}</small>`); b.dataset.k=k;
      b.onclick=()=>{ sfx.pop(); LifeFeel.add(k); const e=EMOS.find(x=>x.k===k), tip=e ? e.tip : ['Bình tĩnh thì mình nghĩ được nhiều điều hay.','When we are calm, we can think well.'], L=[tr(`Con thấy ${f[1]}. Mình hiểu.`, `You feel ${f[2]}. I understand.`), tr(tip[0], tip[1])];
        g.innerHTML=''; sk.remove(); rep.remove(); h.textContent=L.join(' '); g.classList.add('one'); g.appendChild(el('div','life-fbig', f[0]));
        if(['sad','angry','scared'].includes(k)){ L.push(tr('Mình thở cùng bạn rùa nhé?','Shall we breathe with Turtle?')); const row=el('div','life-frow'), a=el('button','btn go','🐢 '+tr('Thở cùng bạn rùa','Breathe with Turtle')), n=el('button','btn','➡️'); n.setAttribute('aria-label', tr('Đi tiếp','Go on')); a.onclick=()=>{ const t=document.querySelector('#stage .tab[data-life=breath]'); if(t) t.click(); }; n.onclick=()=>{ sfx.tap(); stopSpeech(); go(); }; row.append(a, n); g.appendChild(row); say(L); }
        else afterSay(L, ()=>later(go, 700)); };
      g.appendChild(b); });
    area.append(h, g, sk, rep); later(()=>say(q()), 350);
  }

  /* ---------- 🌬️ THỞ CÙNG BẠN RÙA (bản 368, KN1) ----------
     Bé chạm vòng tròn để bắt đầu từng hơi: 4 giây phồng, 4 giây xẹp. Không tự chạy tiếp, không đếm ngược, không chấm. Lời CHỜ DUYỆT. */
  const TURTLE='<svg viewBox="0 0 200 170" aria-hidden="true"><g fill="#9ccf8f" stroke="#5f8f5a" stroke-width="4"><ellipse cx="42" cy="138" rx="20" ry="14"/><ellipse cx="158" cy="138" rx="20" ry="14"/><circle cx="100" cy="30" r="25"/></g><ellipse cx="100" cy="100" rx="78" ry="56" fill="#c99a62" stroke="#8f6a3f" stroke-width="5"/><ellipse cx="100" cy="102" rx="52" ry="38" fill="#f4e3b5"/><path d="M87 29q5-6 10 0M104 29q5-6 10 0M91 40q9 8 18 0" fill="none" stroke="#3f5a3c" stroke-width="3.5" stroke-linecap="round"/></svg>';
  function lifeBreath(area){
    area.classList.add('life-br'); let n=0, busy=false; const intro=()=>tr('Khi thấy giận hay sợ, mình dừng lại, thu vào mai như bạn rùa, rồi thở.','When we feel angry or scared, we stop, tuck in like a turtle, and breathe.'), tap=()=>tr('Chạm vào bạn rùa để thở nhé!','Tap the turtle to breathe!');
    const cap=el('div','ask life-ask', intro()+' '+tap()), b=el('button','life-belly', TURTLE), dots=el('div','life-dots','<i></i><i></i><i></i>'), rep=el('button','repeat','🔊'), ways=el('div','life-ways'); b.setAttribute('aria-label', tr('Thở một hơi','Take a breath')); rep.setAttribute('aria-label', tr('Nghe lại','Listen again'));
    b.classList.toggle('still', isCalm()); ways.hidden=true; area.append(cap, b, dots, ways, rep);
    const set=t=>{ cap.textContent=t; say(t); };
    b.onclick=()=>{ if(busy) return; if(n>=3){ n=0; ways.hidden=true; area.classList.remove('done'); [...dots.children].forEach(x=>x.classList.remove('on')); } busy=true; b.classList.add('in'); set(tr('Hít vào…','Breathe in…')); noise(3.6,'lowpass',500,.03);
      later(()=>{ b.classList.remove('in'); set(tr('Thở ra…','Breathe out…')); noise(3.8,'lowpass',320,.03); }, 4000);
      later(()=>{ busy=false; dots.children[n].classList.add('on'); n++; if(n<3) cap.textContent=tap(); else done(); }, 8000); };
    function done(){ set(tr('Mình thấy bình tĩnh hơn rồi. Giờ mình nghĩ cách nhé!','We feel calmer now. Let\'s think of what to do!')); const A=SOLVE.find(t=>t[0]==='😠'), H=SOLVE.find(t=>t[0]==='🧥'); ways.innerHTML='';
      [A[3], A[4], H[4]].forEach(w=>{ const c=el('button','life-way', `<span class="emo">${w[0]}</span><span>${tr(w[1], w[2])}</span>`); c.onclick=()=>{ sfx.tap(); say(tr(w[1], w[2])); }; ways.appendChild(c); }); ways.hidden=false; area.classList.add('done'); }
    rep.onclick=()=>say(cap.textContent); later(()=>say([intro(), tap()]), 400);
  }

  function lifeEmotions(area){
    quiz(area, {  gentle:()=>(levelNum()<=3 ? true : "teen"),   // V0b: kỹ năng sống không âm báo sai (lớp 4+ gợi ý nhẹ)
      choiceClass:'choice wide life-emo',
      pickTarget: r => {
        const emo=pick(EMOS), kind = r<3 ? 'face' : pick(['face','sit','sit']);
        const face = emo.faces.length>1 ? pick(emo.faces.slice(1)) : emo.faces[0];
        return {kind, emo, face, sit:pick(emo.sits)};
      },
      key: t => t.kind==='face' ? 'f-'+t.emo.k : 's-'+t.sit[0],
      label: t => tr('Cảm xúc: ','Feeling: ')+lifeEmoName(t.emo),
      emo: t => t.emo.faces[0],
      options: (t, r) => pickOptions(EMOS, t.emo, r<4 ? 3 : 4),
      same: (o,t) => { if(t.kind==='sit'){ t.chosen=o; return true; } return o.k===t.emo.k; },   // MN0: cảm xúc của bé không có đúng sai – mọi lựa chọn đều được nhận
      renderChoice: o => `<span class="emo">${o.faces[0]}</span>${lifeCap(lifeEmoName(o))}`,
      renderPrompt: (box,t) => {
        if(t.kind==='face'){
          box.append(el('div','hint life-face',t.face), el('div','ask',tr('Bạn này đang cảm thấy thế nào?','How is this friend feeling?')));
        } else {
          box.append(el('div','hint',t.sit[0]), el('div','ask life-ask',callBe(tr(t.sit[1]+' Bé thấy thế nào?', t.sit[2]+' How do you feel?'))));
        }
      },
      askText: t => t.kind==='face'
        ? tr('Bạn này đang cảm thấy thế nào?','How is this friend feeling?')
        : tr(t.sit[1]+' Bé thấy thế nào?', t.sit[2]+' How do you feel?'),
      rightText: t => [praise(),
        t.kind==='face' ? tr(`Bạn ấy đang thấy ${t.emo.vi}.`, `This friend feels ${t.emo.en}.`)
                        : tr(`Con thấy ${(t.chosen||t.emo).vi} à, mình hiểu.`, `You feel ${(t.chosen||t.emo).en}. I understand.`),
        tr((t.kind==='sit' && t.chosen ? t.chosen : t.emo).tip[0], (t.kind==='sit' && t.chosen ? t.chosen : t.emo).tip[1])],
      wrongText: (o,t) => t.kind==='face'
        ? tr('Mình nhìn kỹ đôi mắt và miệng của bạn ấy nhé!','Let\'s look closely at the eyes and mouth!')
        : tr('Mình nghĩ thêm chút nhé!','Let\'s think a little more!')
    });
  }

  /* ---------- 3. NÊN HAY KHÔNG NÊN ---------- */
  // [emoji, nên?, vi, en, lý do vi, lý do en]
  const DOS = [
    // vệ sinh
    ['🧼',1,'Rửa tay trước khi ăn.','Wash your hands before eating.','Tay sạch thì bụng khỏe.','Clean hands keep your tummy healthy.'],
    ['🦷',1,'Đánh răng buổi sáng và buổi tối.','Brush your teeth morning and night.','Răng sẽ trắng và khỏe.','Your teeth stay strong and white.'],
    ['🤧',1,'Che miệng khi hắt hơi.','Cover your mouth when you sneeze.','Như vậy vi khuẩn không bay sang bạn.','That way germs do not spread.'],
    ['✋',0,'Cắn móng tay.','Bite your nails.','Móng tay có nhiều vi khuẩn lắm.','Nails have lots of germs.'],
    ['🍭',0,'Ăn thật nhiều kẹo.','Eat lots and lots of candy.','Ăn nhiều kẹo dễ bị sâu răng.','Too much candy is bad for your teeth.'],
    ['🥦',1,'Ăn rau xanh.','Eat your vegetables.','Rau xanh giúp bé mau lớn.','Veggies help you grow big.'],
    // tử tế
    ['🤝',1,'Chia sẻ đồ chơi với bạn.','Share toys with friends.','Chơi cùng nhau vui hơn.','Playing together is more fun.'],
    ['🧸',0,'Giật đồ chơi của bạn.','Grab a friend\'s toy.','Bé hãy hỏi mượn bạn thật lễ phép nhé.','Ask nicely to borrow it.'],
    ['🙏',1,'Nói cảm ơn khi được giúp đỡ.','Say thank you when someone helps you.','Cảm ơn là lời nói thật đẹp.','Thank you is a kind word.'],
    ['👵',1,'Giúp bà xách đồ.','Help Grandma carry things.','Bé thật ngoan và biết yêu thương.','That is very kind of you.'],
    ['👊',0,'Đánh bạn.','Hit a friend.','Đánh bạn làm bạn đau. Bé hãy nói nhẹ nhàng nhé.','Hitting hurts. Use gentle words instead.'],
    ['🐱',0,'Kéo đuôi con mèo.','Pull the cat\'s tail.','Mèo sẽ đau đấy. Bé vuốt ve nhẹ nhàng nhé.','That hurts the cat. Pet it gently.'],
    ['🙋',1,'Giơ tay khi muốn phát biểu.','Raise your hand when you want to talk in class.','Như vậy mọi người cùng nghe được.','Then everyone can hear you.'],
    ['🗣️',0,'La hét trong thư viện.','Shout in the library.','Thư viện cần yên lặng để mọi người đọc sách.','The library is a quiet place for reading.'],
    // lễ phép
    ['🙇',1,'Khoanh tay chào ông bà, bố mẹ khi đi học về.','Greet Grandma, Grandpa, Mum and Dad when you come home.','Chào hỏi là bé ngoan, lễ phép.','Greeting people shows good manners.'],
    ['👋',1,'Chào cô giáo khi đến lớp và khi ra về.','Say hello and goodbye to your teacher.','Cô sẽ rất vui đấy.','Your teacher will be very happy.'],
    ['🗨️',1,'Nói "ạ" khi trả lời người lớn.','Answer grown-ups politely.','Nói "ạ" là lễ phép với người lớn.','Being polite shows respect.'],
    ['😔',1,'Nói xin lỗi khi lỡ làm bạn đau.','Say sorry when you hurt a friend by accident.','Xin lỗi giúp bạn bớt buồn.','Saying sorry helps your friend feel better.'],
    ['🙋',1,'Xin phép bố mẹ trước khi sang nhà bạn chơi.','Ask Mum or Dad before going to a friend\'s house.','Bố mẹ biết bé ở đâu thì yên tâm.','Then Mum and Dad know where you are.'],
    ['🤫',0,'Ngắt lời khi người lớn đang nói.','Interrupt grown-ups while they are talking.','Bé chờ người lớn nói xong rồi hãy nói nhé.','Wait until they finish talking.'],
    ['😝',0,'Lè lưỡi trêu bạn.','Stick your tongue out to tease a friend.','Trêu bạn làm bạn buồn đấy.','Teasing makes your friend sad.'],
    ['🍚',1,'Mời ông bà, bố mẹ ăn cơm trước.','Invite Grandma, Grandpa, Mum and Dad to eat first.','Mời cơm là biết kính trên nhường dưới.','It shows respect for your elders.'],
    ['🙌',1,'Đưa và nhận đồ bằng hai tay với người lớn.','Give and take things with both hands with grown-ups.','Dùng hai tay là lễ phép.','Using both hands is polite.'],
    // chia sẻ, giúp đỡ
    ['🍪',1,'Chia bánh cho bạn cùng ăn.','Share your snack with a friend.','Chia sẻ thì ai cũng vui.','Sharing makes everyone happy.'],
    ['🚶',1,'Xếp hàng chờ đến lượt.','Wait in line for your turn.','Ai cũng được chơi, không ai bị chen.','Everyone gets a turn.'],
    ['🏃',0,'Chen lên trước bạn khi xếp hàng.','Push in front of others in a line.','Bé chờ đến lượt mình nhé.','Wait for your turn.'],
    ['👶',1,'Nhường đồ chơi cho em nhỏ.','Let your little brother or sister play with a toy.','Anh chị nhường em là anh chị ngoan.','Kind big brothers and sisters share.'],
    ['🤗',1,'Hỏi han, an ủi khi bạn buồn.','Comfort a friend who is sad.','Bạn sẽ thấy vui hơn nhờ bé đấy.','Your friend will feel better.'],
    ['🙅',0,'Không cho bạn chơi cùng.','Leave a friend out of the game.','Chơi cùng nhau vui hơn nhiều.','Playing together is more fun.'],
    ['😂',0,'Cười khi bạn bị ngã.','Laugh when a friend falls down.','Bé đỡ bạn dậy và hỏi bạn có đau không nhé.','Help them up and ask if they are OK.'],
    // thật thà, tự giác (Đạo đức lớp 1)
    ['👛',1,'Nhặt được của rơi thì trả lại người mất.','Return things you find to their owner.','Bé thật thà, ai cũng quý.','Being honest makes everyone trust you.'],
    ['🏺',1,'Lỡ làm vỡ đồ thì nhận lỗi với bố mẹ.','Own up when you break something.','Nhận lỗi là bé dũng cảm và thật thà.','Owning up is brave and honest.'],
    ['🤥',0,'Nói dối để không bị mắng.','Tell a lie so you do not get told off.','Nói dối làm mọi người mất lòng tin. Bé nói thật nhé.','Lies break trust. Always tell the truth.'],
    ['📝',0,'Nhìn bài của bạn khi làm kiểm tra.','Copy a friend\'s answers in a test.','Bé tự làm bài thì mới giỏi thật.','Do your own work to really learn.'],
    ['🎒',1,'Tự chuẩn bị sách vở trước khi đi học.','Pack your own school bag.','Bé tự giác, không quên đồ.','You are responsible and never forget things.'],
    ['✏️',1,'Tự giác làm bài tập về nhà.','Do your homework without being told.','Tự giác học bài giúp bé học giỏi.','Working on your own helps you learn.'],
    ['⏰',1,'Đi học đúng giờ.','Get to school on time.','Đúng giờ là thói quen tốt.','Being on time is a good habit.'],
    ['👵',1,'Hỏi thăm khi ông bà bị ốm.','Check on Grandma or Grandpa when they are ill.','Ông bà sẽ thấy vui và mau khỏe.','It makes them happy and helps them feel better.'],
    ['🎂',1,'Làm thiệp chúc mừng sinh nhật mẹ.','Make a birthday card for Mum.','Mẹ sẽ rất hạnh phúc.','Mum will be very happy.'],
    ['♨️',0,'Lại gần ấm nước đang sôi.','Go near a boiling kettle.','Nước sôi gây bỏng rất đau. Bé tránh xa nhé.','Boiling water burns. Stay away.'],
    ['🥜',0,'Vừa ăn vừa chạy nhảy, cười đùa.','Run and laugh while eating.','Bé có thể bị hóc, rất nguy hiểm.','You could choke. It is dangerous.'],
    ['🧗',0,'Trèo lên bàn ghế cao để lấy đồ.','Climb on tables or chairs to reach things.','Bé dễ bị ngã. Hãy nhờ người lớn lấy giúp.','You might fall. Ask a grown-up for help.'],
    ['👔',1,'Mặc đồng phục gọn gàng khi đến trường.','Wear your school uniform neatly.','Đồng phục gọn gàng là thực hiện nội quy trường lớp.','A neat uniform follows the school rules.'],
    ['🏃',0,'Chạy nhảy, xô đẩy trên cầu thang.','Run and push on the stairs.','Bé có thể ngã. Đi cầu thang từ từ, bám tay vịn nhé.','You could fall. Walk slowly and hold the rail.'],
    ['🖊️',0,'Viết, vẽ lên bàn ghế ở lớp.','Write or draw on the classroom desks.','Bàn ghế là của chung, bé giữ gìn nhé.','Desks belong to everyone. Look after them.'],
    ['🤫',1,'Giữ trật tự trong giờ học.','Stay quiet during lessons.','Như vậy cả lớp cùng nghe cô giảng.','Then the whole class can hear the teacher.'],
    // an toàn
    ['🚗',0,'Chạy ra đường một mình.','Run into the street alone.','Ngoài đường có nhiều xe. Bé luôn đi cùng người lớn nhé.','There are cars there. Always go with a grown-up.'],
    ['🔌',0,'Chọc tay vào ổ điện.','Poke your finger in a power outlet.','Điện có thể làm bé đau. Bé tránh xa nhé.','Electricity can hurt you. Stay away.'],
    ['💊',0,'Tự lấy thuốc uống.','Take medicine by yourself.','Bé chỉ uống thuốc khi người lớn đưa cho nhé.','Only take medicine from a grown-up.'],
    ['⛑️',1,'Đội mũ bảo hiểm khi đi xe.','Wear a helmet when you ride.','Mũ bảo hiểm bảo vệ cái đầu của bé.','A helmet keeps your head safe.'],
    ['🔪',0,'Lấy dao ra chơi.','Play with a knife.','Dao rất sắc, có thể làm đứt tay.','Knives are sharp and can cut you.'],
    ['🏊',0,'Đi bơi khi không có người lớn.','Go swimming without a grown-up.','Bé chỉ xuống nước khi có người lớn trông nhé.','Only swim when a grown-up is watching.'],
    // gọn gàng
    ['🧺',1,'Cất đồ chơi sau khi chơi xong.','Put your toys away after playing.','Nhà gọn gàng thì dễ tìm đồ.','A tidy room makes things easy to find.'],
    ['🗑️',1,'Bỏ rác vào thùng.','Put trash in the bin.','Giữ cho nhà mình sạch đẹp.','It keeps our home clean.'],
    ['🍌',0,'Vứt vỏ chuối ra sàn nhà.','Throw a banana peel on the floor.','Người khác có thể bị trượt ngã đấy.','Someone could slip on it.'],
    ['👟',1,'Xếp giày dép gọn gàng.','Line up your shoes neatly.','Gọn gàng thì không ai bị vấp.','Then nobody trips.'],
    ['🛏️',1,'Tự gấp chăn khi ngủ dậy.','Fold your blanket when you wake up.','Bé thật giỏi và tự lập.','Great job helping out.'],
    ['✏️',0,'Vẽ lên tường nhà.','Draw on the walls.','Bé vẽ lên giấy nhé.','Draw on paper instead.'],
    // Đạo đức lớp 2 (phần tử thứ 7 = 2: chỉ hỏi bé từ lớp 2)
    ['⏰',1,'Làm việc theo thời gian biểu, học xong mới chơi.','Follow your timetable: study first, then play.','Biết quý trọng thời gian, bé làm được nhiều việc.','Using your time well helps you get lots done.',1],   // bản V0: Đạo đức 1 có thời gian biểu
    ['📺',0,'Xem hoạt hình mãi, quên cả làm bài.','Watch cartoons for hours and forget your homework.','Bé chia thời gian hợp lý: học, chơi, nghỉ nhé.','Share your time between study, play and rest.',1],
    ['🙇',1,'Nhận lỗi và sửa lỗi khi làm sai.','Say sorry and put things right when you make a mistake.','Biết nhận lỗi, sửa lỗi là bé đáng khen.','Owning up and fixing mistakes is great.',1],
    ['👉',0,'Đổ lỗi cho bạn khi mình làm sai.','Blame a friend for your own mistake.','Bé dũng cảm nhận lỗi của mình nhé.','Be brave and own up.',2],
    ['📚',1,'Bọc sách vở, giữ đồ dùng học tập cẩn thận.','Cover your books and look after your school things.','Đồ dùng bền đẹp, dùng được lâu.','Your things stay nice for a long time.',2],
    ['🧸',0,'Quăng ném đồ chơi, làm hỏng đồ trong nhà.','Throw toys around and break things at home.','Bé giữ gìn đồ đạc trong nhà nhé.','Take care of the things at home.',2],
    ['💐',1,'Lễ phép, vâng lời thầy cô giáo.','Be polite and listen to your teachers.','Kính trọng thầy cô là trò ngoan.','Respecting teachers is what good pupils do.',2],
    ['🙈',0,'Làm việc riêng khi cô đang giảng bài.','Play with other things while the teacher is talking.','Bé chú ý nghe cô giảng nhé.','Listen carefully to your teacher.',2],
    ['🤝',1,'Giúp bạn khi bạn gặp khó khăn.','Help a friend who is having a hard time.','Yêu quý, giúp đỡ bạn bè thật đáng quý.','Caring for friends is wonderful.',2],
    ['😤',1,'Khi tức giận, hít thở sâu rồi nói ra nhẹ nhàng.','When you are angry, breathe deeply, then talk calmly.','Bé biết kiểm soát cảm xúc rồi đấy.','You can handle your feelings.',2],
    ['🧭',1,'Bị lạc thì đứng yên, nhờ chú bảo vệ hoặc cô bán hàng giúp.','If you get lost, stay put and ask a guard or shop assistant for help.','Biết tìm người giúp đỡ là rất giỏi.','Asking the right person for help is smart.',2],
    ['🚗',0,'Đi theo người lạ khi được cho kẹo.','Go with a stranger who offers you sweets.','Không đi theo người lạ. Bé báo ngay cho người lớn nhé.','Never go with strangers. Tell a grown-up.',2],
    ['🗣️',1,'Bị bạn bắt nạt thì kể với thầy cô, bố mẹ.','Tell a teacher or your parents if someone bullies you.','Người lớn sẽ giúp bé. Bé không phải chịu một mình.','Grown-ups will help. You are not alone.',2],
    ['🌳',1,'Không bẻ cây, hái hoa ở công viên.','Don\'t break branches or pick flowers in the park.','Nơi công cộng là của mọi người, cùng giữ gìn nhé.','Public places belong to everyone.',2],
    ['🚌',1,'Nhường ghế cho người già trên xe buýt.','Give your seat to an older person on the bus.','Bé thật lịch sự ở nơi công cộng.','Very polite in public places.',2],
    ['🔊',0,'Nói to, chạy nhảy trong bệnh viện.','Shout and run in the hospital.','Bệnh viện cần yên tĩnh cho người ốm nghỉ ngơi.','Hospitals need quiet so sick people can rest.',2],
    // Đạo đức lớp 3 (phần tử thứ 7 = 3: chỉ hỏi bé từ lớp 3): yêu Tổ quốc, quan tâm hàng xóm, ham học hỏi, giữ lời hứa,
    // tích cực hoàn thành nhiệm vụ, khắc phục khó khăn, bảo quản đồ dùng, an toàn giao thông, xử lí bất hoà, khám phá bản thân
    ['🇻🇳',1,'Đứng nghiêm trang, hát to Quốc ca khi chào cờ.','Stand still and sing the national anthem at the flag ceremony.','Đó là cách em thể hiện tình yêu Tổ quốc.','That is how you show love for your country.',3],
    ['🗣️',0,'Nói chuyện, cười đùa trong giờ chào cờ.','Chat and giggle during the flag ceremony.','Giờ chào cờ cần nghiêm trang.','The flag ceremony needs everyone to be serious.',3],
    ['🏘️',1,'Chào hỏi, giúp đỡ hàng xóm khi cần.','Greet your neighbours and help them when they need it.','Hàng xóm láng giềng quan tâm nhau thật ấm áp.','Caring neighbours make a warm community.',3],
    ['🔊',0,'Bật nhạc thật to buổi trưa làm phiền hàng xóm.','Play loud music at lunchtime and disturb the neighbours.','Buổi trưa mọi người cần nghỉ ngơi.','People need to rest at lunchtime.',3],
    ['❓',1,'Hỏi thầy cô khi chưa hiểu bài.','Ask your teacher when you don\'t understand.','Ham học hỏi giúp em tiến bộ mỗi ngày.','Asking questions helps you improve every day.',3],
    ['😑',0,'Chưa hiểu bài nhưng ngại không hỏi.','Not understand the lesson but be too shy to ask.','Đừng ngại hỏi, ai cũng từng chưa biết.','Don\'t be shy: everyone has to learn.',3],
    ['🤙',1,'Giữ đúng lời hứa với bạn.','Keep your promise to a friend.','Giữ lời hứa thì được mọi người tin yêu.','People trust you when you keep your promises.',3],
    ['📕',0,'Hứa trả truyện cho bạn rồi quên mãi không trả.','Promise to return a friend\'s book and never do it.','Hứa thì phải làm, nếu chưa làm được thì xin lỗi bạn.','Do what you promise, or say sorry if you can\'t.',3],
    ['🧑‍🏫',1,'Làm trực nhật lớp đầy đủ khi đến lượt.','Do your classroom duty properly when it\'s your turn.','Hoàn thành nhiệm vụ là người có trách nhiệm.','Finishing your jobs shows you are responsible.',3],
    ['🙅',0,'Bỏ dở việc nhóm, để bạn làm hết.','Leave your group work for others to finish.','Mỗi bạn cùng góp sức thì việc nhóm mới tốt.','Group work goes well when everyone helps.',3],
    ['💪',1,'Gặp bài khó thì cố gắng nghĩ thêm, nhờ hướng dẫn.','Keep trying when a task is hard, and ask for help.','Kiên trì vượt khó, em sẽ làm được.','Keep going and you will get there.',3],
    ['😩',0,'Gặp bài khó là bỏ cuộc ngay.','Give up as soon as something is hard.','Khó khăn sẽ qua nếu em cố gắng.','Hard things get easier if you keep trying.',3],
    ['🧴',1,'Cất đồ dùng cá nhân gọn gàng sau khi dùng.','Put your things away tidily after using them.','Đồ dùng được bảo quản thì dùng lâu, đỡ tốn tiền.','Looked-after things last longer.',3],
    ['🖍️',0,'Vẽ bậy lên tường, lên bàn ghế trong nhà.','Scribble on the walls and furniture at home.','Bé giữ gìn đồ dùng của gia đình nhé.','Look after the things in your home.',3],
    ['⛑️',1,'Đội mũ bảo hiểm khi ngồi sau xe máy.','Wear a helmet on the back of a motorbike.','Mũ bảo hiểm bảo vệ đầu của em.','A helmet protects your head.',3],
    ['🚸',0,'Chạy băng qua đường khi đèn đỏ.','Run across the road on a red light.','Đi bộ qua đường ở vạch kẻ, khi có đèn xanh.','Cross at the zebra crossing when the light is green.',3],
    ['🚗',1,'Thắt dây an toàn khi ngồi ô tô.','Fasten your seat belt in the car.','Dây an toàn giữ em an toàn khi xe phanh gấp.','Seat belts keep you safe if the car stops suddenly.',3],
    ['🤝',1,'Khi cãi nhau với bạn, bình tĩnh nói chuyện và làm lành.','When you argue with a friend, talk calmly and make up.','Bình tĩnh nói chuyện giúp hai bạn hiểu nhau.','Talking calmly helps you understand each other.',3],
    ['👊',0,'Đánh bạn khi bạn làm mình bực.','Hit a friend who annoys you.','Đánh nhau không giải quyết được gì.','Fighting never solves anything.',3],
    ['🌟',1,'Biết điểm mạnh của mình và cố gắng sửa điểm yếu.','Know your strengths and work on your weak points.','Hiểu bản thân giúp em tự tin hơn.','Knowing yourself helps you feel confident.',3],
    /* Đạo đức lớp 4 (CT 2018): biết ơn người lao động, cảm thông – giúp đỡ người gặp khó khăn, yêu lao động, tôn trọng tài sản của người khác,
       bảo vệ của công, quan hệ bạn bè, quý trọng đồng tiền, quyền và bổn phận của trẻ em */
    ['👷',1,'Chào hỏi, cảm ơn cô lao công, bác bảo vệ, chú công nhân.','Greet and thank the cleaners, guards and workers.','Người lao động làm ra của cải và giữ cho cuộc sống tốt đẹp.','Working people make the things we need and keep life going well.',4],
    ['🙄',0,'Chê bai, coi thường người làm công việc vất vả.','Look down on people who do hard jobs.','Nghề nào chân chính cũng đáng quý.','Every honest job deserves respect.',4],
    ['🍚',1,'Ăn hết suất cơm, không bỏ thừa thức ăn.','Finish your meal and do not waste food.','Hạt gạo là mồ hôi công sức của người nông dân.','Rice is the hard work of farmers.',4],
    ['🗑️',0,'Vứt rác bừa bãi vì đã có cô lao công dọn.','Drop litter because the cleaner will pick it up.','Giữ sạch là tôn trọng công sức người lao động.','Keeping things clean respects the cleaners\' work.',4],
    ['🤲',1,'Quyên góp sách vở, quần áo cho bạn vùng lũ.','Give books and clothes to children hit by floods.','Chia sẻ giúp người gặp khó khăn vượt qua hoạn nạn.','Sharing helps people get through hard times.',4],
    ['😏',0,'Trêu chọc bạn khuyết tật hoặc bạn có hoàn cảnh khó khăn.','Tease a friend with a disability or a hard life.','Bạn cần được cảm thông, không phải bị trêu.','They need kindness, not teasing.',4],
    ['👵',1,'Giúp người khiếm thị, người già qua đường.','Help a blind or elderly person cross the road.','Giúp người yếu thế là việc làm đẹp.','Helping people in need is a kind thing to do.',4],
    ['🧹',1,'Tự giác làm việc nhà, trực nhật lớp đúng phân công.','Do your chores and your class duty without being told.','Lao động giúp em khéo léo và có trách nhiệm.','Work makes you skilful and responsible.',4],
    ['🛋️',0,'Trốn việc, đùn đẩy cho người khác khi lao động tập thể.','Dodge the work and leave it to others in a group job.','Ai cũng cần góp sức thì việc mới xong.','A job gets done only when everyone helps.',4],
    ['🌱',1,'Tham gia trồng cây, chăm vườn trường cùng các bạn.','Join in planting trees and tending the school garden.','Yêu lao động làm cuộc sống tươi đẹp hơn.','Loving work makes life better.',4],
    ['🙋',1,'Hỏi xin phép trước khi dùng đồ của người khác.','Ask before using other people\'s things.','Tôn trọng tài sản của người khác là người lịch sự.','Respecting other people\'s things is good manners.',4],
    ['📦',0,'Tự ý mở cặp, đọc thư hay nhật kí của bạn.','Open a friend\'s bag or read their letters or diary.','Đồ riêng tư của ai thì người đó giữ.','Private things belong to their owner.',4],
    ['💰',1,'Nhặt được của rơi thì tìm cách trả lại người mất.','Return lost things you find to their owner.','Của người khác thì không phải của mình.','What belongs to others is not yours.',4],
    ['✏️',0,'Viết, vẽ lên bàn ghế, tường lớp, tượng đài.','Write or draw on desks, walls or monuments.','Của công là tài sản chung, ai cũng phải giữ gìn.','Public property belongs to everyone and must be cared for.',4],
    ['💡',1,'Tắt điện, khoá nước ở trường khi không dùng.','Turn off lights and taps at school when not in use.','Tiết kiệm của công là bảo vệ tài sản chung.','Saving at school protects what we all share.',4],
    ['🌳',0,'Bẻ cành, hái hoa ở công viên.','Break branches and pick flowers in the park.','Cây hoa nơi công cộng là của chung.','Plants in public places belong to everyone.',4],
    ['🤗',1,'Chủ động làm quen, rủ bạn mới cùng chơi.','Make friends and invite the new classmate to play.','Cởi mở giúp em có thêm bạn tốt.','Being friendly brings you good friends.',4],
    ['🚫',0,'Nói xấu, tẩy chay một bạn trong lớp.','Speak ill of a classmate or leave them out.','Bạn bè cần tôn trọng và đoàn kết.','Friends should respect each other and stick together.',4],
    ['🕊️',1,'Khi giận bạn, bình tĩnh nói rõ rồi lắng nghe bạn.','When upset with a friend, speak calmly and then listen.','Lắng nghe giúp giữ được tình bạn.','Listening keeps friendships strong.',4],
    ['🐷',1,'Bỏ tiền tiết kiệm vào ống heo, chỉ mua thứ thật cần.','Save money in a piggy bank and buy only what you need.','Đồng tiền do công sức lao động mà có.','Money comes from hard work.',4],
    ['🛍️',0,'Đòi bố mẹ mua đồ chơi đắt tiền dù đã có nhiều.','Demand expensive toys although you already have plenty.','Tiêu tiền phải hợp lí, không lãng phí.','Spend sensibly and do not waste.',4],
    ['🧾',1,'Giữ gìn sách vở, đồ dùng để dùng được lâu.','Look after books and things so they last.','Giữ gìn đồ dùng cũng là quý trọng đồng tiền.','Looking after things is a way of valuing money.',4],
    ['🏫',1,'Chăm chỉ học tập, vâng lời và giúp đỡ ông bà, cha mẹ.','Study hard, and listen to and help your parents and grandparents.','Đó là bổn phận của trẻ em.','That is a child\'s duty.',4],
    ['📢',1,'Nói với người lớn tin cậy khi bị bắt nạt hoặc bị đối xử không đúng.','Tell a trusted adult when you are bullied or treated wrongly.','Trẻ em có quyền được bảo vệ.','Children have the right to be protected.',4],
    ['🙊',0,'Im lặng chịu đựng khi bị người khác đánh, doạ nạt.','Stay silent when someone hits or threatens you.','Em có quyền được an toàn, hãy nói ra để được giúp.','You have the right to be safe, so speak up and get help.',4],
    /* Đạo đức lớp 5 (CT 2018): biết ơn người có công với quê hương đất nước, tôn trọng sự khác biệt, vượt qua khó khăn, bảo vệ cái đúng cái tốt,
       bảo vệ môi trường sống, lập kế hoạch cá nhân, phòng tránh xâm hại, sử dụng tiền hợp lí */
    ['🎖️',1,'Thăm hỏi, giúp đỡ gia đình thương binh, liệt sĩ.','Visit and help the families of war veterans and fallen soldiers.','Đó là cách tỏ lòng biết ơn người có công với đất nước.','That is how we thank those who served the country.',5],
    ['🕯️',1,'Giữ trật tự, nghiêm trang khi viếng nghĩa trang liệt sĩ, đài tưởng niệm.','Be quiet and respectful at war cemeteries and memorials.','Nơi tưởng niệm cần sự thành kính.','Memorials call for respect.',5],
    ['🏃',0,'Chạy nhảy, cười đùa, leo trèo ở đài tưởng niệm.','Run, laugh and climb at a memorial.','Như thế là thiếu tôn trọng người đã hi sinh.','That shows no respect for those who gave their lives.',5],
    ['📜',1,'Tìm hiểu về các anh hùng, danh nhân của quê hương.','Learn about the heroes and great people of your homeland.','Hiểu lịch sử giúp em thêm yêu và tự hào về quê hương.','Knowing history makes you love your homeland more.',5],
    ['🤝',1,'Chơi thân với bạn dù bạn khác vùng miền, khác giọng nói.','Be friends with someone from another region or with a different accent.','Mỗi người một vẻ, ai cũng đáng được tôn trọng.','Everyone is different and deserves respect.',5],
    ['😆',0,'Nhại giọng nói, chê cách ăn mặc của bạn khác mình.','Mock a classmate\'s accent or clothes.','Chế giễu sự khác biệt làm bạn tổn thương.','Mocking differences hurts people.',5],
    ['👂',1,'Lắng nghe ý kiến khác với mình, không ngắt lời bạn.','Listen to opinions that differ from yours without interrupting.','Tôn trọng ý kiến khác giúp em học thêm điều mới.','Respecting other views helps you learn.',5],
    ['🚷',0,'Không cho bạn tham gia nhóm vì bạn khác mình.','Keep someone out of your group because they are different.','Phân biệt đối xử là không công bằng.','Leaving people out for being different is unfair.',5],
    ['💪',1,'Gặp bài khó thì bình tĩnh nghĩ cách, thử lại nhiều lần.','When a problem is hard, stay calm, think and try again.','Kiên trì giúp em vượt qua khó khăn.','Sticking at it gets you through hard things.',5],
    ['🏳️',0,'Vừa gặp khó khăn đã bỏ cuộc ngay.','Give up as soon as things get hard.','Bỏ cuộc thì không bao giờ tiến bộ.','You never improve if you give up.',5],
    ['🙋',1,'Nhờ thầy cô, bố mẹ giúp khi tự mình chưa giải quyết được.','Ask teachers or parents for help when you cannot manage alone.','Biết tìm sự giúp đỡ cũng là cách vượt khó.','Asking for help is part of overcoming difficulty.',5],
    ['🛡️',1,'Lên tiếng bảo vệ bạn bị bắt nạt và báo cho thầy cô.','Speak up for a bullied classmate and tell a teacher.','Bảo vệ cái đúng, cái tốt làm lớp học an toàn hơn.','Standing up for what is right makes school safer.',5],
    ['🙈',0,'Thấy việc sai trái thì làm ngơ vì không liên quan đến mình.','Ignore wrongdoing because it is not your business.','Làm ngơ khiến việc xấu tiếp diễn.','Ignoring it lets bad things continue.',5],
    ['👏',1,'Khen ngợi, ủng hộ bạn làm việc tốt.','Praise and support a friend who does good.','Việc tốt cần được khích lệ.','Good deeds deserve encouragement.',5],
    ['🤥',0,'Hùa theo số đông để nói sai sự thật về một bạn.','Join the crowd in saying untrue things about a classmate.','Như thế là tiếp tay cho cái sai.','That helps wrongdoing along.',5],
    ['♻️',1,'Phân loại rác, tái sử dụng chai lọ, giấy cũ.','Sort rubbish and reuse bottles and old paper.','Giảm rác là bảo vệ môi trường sống.','Less waste protects our environment.',5],
    ['🏭',0,'Đốt rác, nhựa ngay trong sân nhà.','Burn rubbish and plastic in the yard.','Khói đốt rác làm ô nhiễm không khí, hại sức khoẻ.','The smoke pollutes the air and harms health.',5],
    ['🌊',1,'Tham gia dọn rác ở bãi biển, bờ sông cùng mọi người.','Join others in cleaning up beaches and river banks.','Mỗi người góp một tay thì môi trường sạch đẹp.','Many hands keep the environment clean.',5],
    ['🗓️',1,'Lập thời gian biểu: giờ học, giờ chơi, giờ giúp việc nhà.','Make a timetable for study, play and chores.','Có kế hoạch thì làm việc hiệu quả, không bị quên.','A plan helps you get things done.',5],
    ['🌀',0,'Để việc dồn lại, đến sát giờ mới làm vội.','Let tasks pile up and rush them at the last minute.','Làm vội dễ sai sót và mệt mỏi.','Rushing causes mistakes and tiredness.',5],
    ['✅',1,'Đánh dấu việc đã xong, điều chỉnh kế hoạch khi cần.','Tick off finished tasks and adjust the plan when needed.','Theo dõi kế hoạch giúp em tiến bộ từng ngày.','Tracking your plan helps you improve.',5],
    ['🗣️',1,'Nói "Không!", bỏ đi và kể ngay cho người lớn tin cậy khi bị ai đó chạm vào làm em khó chịu.','Say "No!", leave and tell a trusted adult if someone touches you in a way that feels wrong.','Em có quyền được an toàn và được bảo vệ.','You have the right to be safe and protected.',5],
    ['🤐',0,'Giữ bí mật khi người lớn nào đó làm điều khiến em sợ và dặn không được nói.','Keep it secret when an adult does something scary and tells you not to tell.','Bí mật như thế không nên giữ, hãy nói với người em tin.','Never keep that kind of secret; tell someone you trust.',5],
    ['🚗',0,'Lên xe, đi theo người lạ khi được cho quà.','Get in a stranger\'s car when offered a gift.','Người lạ có thể gây nguy hiểm.','Strangers may be dangerous.',5],
    ['💵',1,'So sánh giá, chỉ mua thứ thật cần và vừa túi tiền.','Compare prices and buy only what you need and can afford.','Tiêu tiền hợp lí là biết quý công sức bố mẹ.','Spending wisely respects your parents\' work.',5],
    ['🍭',0,'Tiêu hết tiền mừng tuổi vào trò chơi, quà vặt.','Spend all your lucky money on games and snacks.','Tiêu hoang thì lúc cần sẽ không còn tiền.','If you waste it, nothing is left when you need it.',5],
    ['🏦',1,'Để dành một phần tiền để giúp người khó khăn hoặc mua sách.','Save part of your money to help people in need or buy books.','Tiết kiệm giúp em làm được việc có ích.','Saving lets you do useful things.',5],
    ['👨‍👩‍👧',1,'Tìm hiểu và tự hào về truyền thống tốt đẹp của gia đình, dòng họ mình.','Learn about and take pride in your family\'s good traditions.','Truyền thống tốt đẹp là điểm tựa để em vươn lên.','Good traditions give you strength to grow.',6],
    ['🙄',0,'Chê nghề của ông bà, bố mẹ là tầm thường, xấu hổ khi nhắc đến.','Look down on your parents\' or grandparents\' jobs and feel ashamed of them.','Nghề lương thiện nào cũng đáng quý.','Every honest job deserves respect.',6],
    ['💞',1,'Quan tâm, giúp đỡ người gặp khó khăn mà không mong được trả ơn.','Care for and help people in trouble without expecting anything back.','Yêu thương con người làm cuộc sống tốt đẹp hơn.','Kindness makes life better.',6],
    ['😏',0,'Cười nhạo, trêu chọc bạn có hoàn cảnh khó khăn hoặc bị khuyết tật.','Laugh at or tease a friend who is poor or has a disability.','Chế giễu làm bạn tổn thương sâu sắc.','Mocking hurts people deeply.',6],
    ['📚',1,'Ngày nào cũng luyện tập đều đặn, gặp bài khó vẫn kiên trì làm đến cùng.','Practise steadily every day and keep going when a problem is hard.','Siêng năng, kiên trì giúp em vượt qua khó khăn và thành công.','Hard work and persistence bring success.',6],
    ['🏳️',0,'Gặp bài khó là bỏ, việc gì cũng làm dở dang.','Give up at the first hard problem and leave everything half done.','Hay bỏ cuộc thì khó tiến bộ.','Quitting stops you from improving.',6],
    ['🗣️',1,'Nói đúng sự thật, dũng cảm nhận lỗi khi mình làm sai.','Tell the truth and own up bravely when you are wrong.','Tôn trọng sự thật giúp em được mọi người tin tưởng.','Honesty earns people\'s trust.',6],
    ['🤥',0,'Thấy bạn quay cóp thì làm ngơ, hoặc nói dối để bao che cho bạn.','Ignore a friend who cheats, or lie to cover for them.','Bao che cái sai làm bạn không sửa được lỗi.','Covering up stops your friend from putting things right.',6],
    ['🎒',1,'Tự soạn sách vở, tự giặt quần áo, tự lên kế hoạch học tập của mình.','Pack your own bag, wash your own clothes and plan your own study.','Tự lập giúp em trưởng thành, tự tin hơn.','Self-reliance makes you mature and confident.',6],
    ['🛋️',0,'Việc gì cũng ỷ lại, chờ bố mẹ làm hộ.','Rely on your parents for everything and wait for them to do it.','Ỷ lại khiến em không tự lo được cho mình.','Depending on others leaves you unable to look after yourself.',6],
    ['🔍',1,'Biết điểm mạnh, điểm yếu của mình; lắng nghe góp ý để hoàn thiện bản thân.','Know your strengths and weaknesses and listen to advice to improve.','Tự nhận thức đúng giúp em đặt mục tiêu phù hợp.','Knowing yourself helps you set the right goals.',6],
    ['👑',0,'Cho rằng mình giỏi nhất, không cần nghe ai góp ý.','Believe you are the best and need no one\'s advice.','Tự cao làm em không nhìn ra điểm cần sửa.','Arrogance hides what you need to fix.',6],
    ['⛈️',1,'Khi có giông sét, vào nhà hoặc nơi trú an toàn, tránh xa cây cao và cột điện.','In a thunderstorm, go indoors or to a safe shelter, away from tall trees and poles.','Cây cao, cột điện dễ bị sét đánh.','Tall trees and poles attract lightning.',6],
    ['🌊',0,'Rủ bạn ra sông, suối chơi khi đang mưa lũ.','Take friends to play by a river or stream during floods.','Nước lũ chảy xiết rất dễ cuốn trôi người.','Flood water can easily sweep people away.',6],
    ['📞',1,'Gặp nguy hiểm thì bình tĩnh, tìm cách thoát ra và gọi 111, 113, 114 hoặc 115.','In danger, stay calm, get away and call 111, 113, 114 or 115.','Bình tĩnh và gọi đúng nơi giúp em được cứu kịp thời.','Staying calm and calling the right number gets help in time.',6],
    ['🚪',0,'Mở cửa cho người lạ vào nhà khi em ở nhà một mình.','Open the door to a stranger when you are home alone.','Người lạ có thể là kẻ xấu.','A stranger may mean harm.',6],
    ['💡',1,'Dùng điện, nước, sách vở, thời gian một cách hợp lí, đúng mức.','Use electricity, water, school things and time sensibly.','Tiết kiệm là quý trọng công sức của mình và người khác.','Thrift respects your own and other people\'s effort.',6],
    ['🛍️',0,'Đòi mua đồ đắt tiền cho bằng bạn dù không thật cần.','Demand expensive things just to match your friends when you do not need them.','Đua đòi gây lãng phí và làm khó bố mẹ.','Showing off wastes money and burdens your parents.',6],
    ['🇻🇳',1,'Học tập tốt, tôn trọng Quốc kì, Quốc ca và chấp hành pháp luật.','Study well, respect the national flag and anthem, and obey the law.','Đó là cách thể hiện trách nhiệm của công dân nhỏ tuổi.','That is how a young citizen shows responsibility.',6],
    ['🚦',0,'Đi xe đạp dàn hàng ba, vượt đèn đỏ cho nhanh.','Ride bikes three abreast and jump red lights to save time.','Vi phạm luật giao thông gây nguy hiểm cho mình và người khác.','Breaking traffic rules endangers you and others.',6],
    ['✋',1,'Lên tiếng với người lớn tin cậy khi quyền của em hoặc của bạn bị xâm phạm.','Speak up to a trusted adult when your rights or a friend\'s rights are violated.','Trẻ em có quyền được bảo vệ.','Children have the right to be protected.',6],
    ['🙉',0,'Chỉ đòi quyền lợi cho mình mà không làm tròn bổn phận với gia đình, nhà trường.','Demand your rights without doing your duties to family and school.','Quyền luôn đi đôi với bổn phận.','Rights always come with duties.',6],
    ['🏡',1,'Tìm hiểu và giới thiệu với bạn bè về truyền thống tốt đẹp của quê hương mình.','Learn about your hometown\'s good traditions and share them with friends.','Tự hào về quê hương giúp em sống có trách nhiệm hơn.','Pride in your hometown makes you more responsible.',7],
    ['🙈',0,'Chê bai phong tục, tiếng nói của quê mình là quê mùa, xấu hổ khi nhắc đến.','Mock your hometown\'s customs and accent and feel ashamed of them.','Coi thường quê hương là quên đi cội nguồn.','Looking down on your hometown is forgetting your roots.',7],
    ['🤗',1,'Hỏi thăm, động viên khi bạn có chuyện buồn; sẵn sàng chia sẻ với bạn.','Ask after a friend who is sad, cheer them up and share with them.','Quan tâm, cảm thông giúp mọi người gắn bó hơn.','Care and sympathy bring people closer.',7],
    ['😶',0,'Thờ ơ khi bạn cùng lớp gặp chuyện buồn vì nghĩ không phải việc của mình.','Ignore a classmate in trouble because it is not your business.','Thờ ơ làm bạn thấy cô đơn hơn.','Indifference makes people feel lonelier.',7],
    ['📖',1,'Tự lập thời gian biểu, học bài mà không cần ai nhắc.','Make your own timetable and study without being told.','Học tập tự giác, tích cực giúp em tiến bộ nhanh.','Studying on your own initiative helps you improve fast.',7],
    ['📋',0,'Chép bài giải có sẵn trên mạng rồi nộp, không cần hiểu.','Copy ready-made answers from the Internet and hand them in without understanding.','Chép bài không giúp em có kiến thức thật.','Copying gives you no real knowledge.',7],
    ['🤝',1,'Đã hứa thì cố gắng làm đúng; nếu không làm được thì báo sớm và xin lỗi.','Keep your promises; if you cannot, say so early and apologise.','Giữ chữ tín giúp em được tin cậy.','Keeping your word earns trust.',7],
    ['🎭',0,'Hứa cho qua chuyện rồi quên, hẹn mà thường xuyên đến trễ.','Promise just to end the talk, then forget; keep turning up late.','Thất hứa nhiều lần làm mất lòng tin.','Broken promises destroy trust.',7],
    ['🏛️',1,'Giữ trật tự, không sờ vào hiện vật khi tham quan bảo tàng, di tích.','Stay quiet and do not touch the exhibits at museums and historic sites.','Di sản văn hoá là tài sản chung cần được giữ gìn.','Cultural heritage belongs to everyone and must be looked after.',7],
    ['✏️',0,'Khắc tên, vẽ bậy lên tường di tích để làm kỉ niệm.','Carve your name or scribble on a monument as a souvenir.','Việc đó làm hỏng di tích và vi phạm pháp luật.','That damages the monument and breaks the law.',7],
    ['🧘',1,'Khi căng thẳng thì hít thở sâu, vận động, ngủ đủ và tâm sự với người tin cậy.','When stressed, breathe deeply, exercise, sleep enough and talk to someone you trust.','Đó là những cách lành mạnh để giảm căng thẳng.','These are healthy ways to ease stress.',7],
    ['🎮',0,'Chơi điện tử thâu đêm để quên áp lực thi cử.','Play video games all night to forget exam pressure.','Thức khuya chơi game khiến em mệt và căng thẳng hơn.','Late-night gaming leaves you more tired and stressed.',7],
    ['🛑',1,'Thấy bạn bị bắt nạt thì không cổ vũ, tìm cách báo ngay cho thầy cô.','When a friend is bullied, do not cheer; tell a teacher at once.','Lên tiếng đúng cách giúp ngăn chặn bạo lực học đường.','Speaking up the right way helps stop school violence.',7],
    ['📱',0,'Quay clip bạn bị đánh rồi đăng lên mạng cho vui.','Film a classmate being beaten and post it online for fun.','Việc đó làm bạn tổn thương thêm và tiếp tay cho bạo lực.','That hurts the victim more and encourages violence.',7],
    ['🧾',1,'Ghi lại các khoản thu chi, để dành một phần tiền tiêu vặt.','Write down what you get and spend, and save part of your pocket money.','Quản lí tiền tốt giúp em chủ động khi cần.','Managing money well keeps you prepared.',7],
    ['💸',0,'Vay tiền bạn để mua đồ theo trào lưu.','Borrow money from friends to buy trendy things.','Vay để tiêu xài dễ thành nợ nần.','Borrowing to spend easily leads to debt.',7],
    ['🚭',1,'Dứt khoát từ chối khi bị rủ hút thuốc lá điện tử, uống rượu bia, đánh bạc.','Firmly say no to vaping, alcohol and gambling.','Tránh xa tệ nạn xã hội để bảo vệ sức khoẻ và tương lai.','Staying away from social evils protects your health and future.',7],
    ['🎲',0,'Thử chơi cá độ bóng đá vì nghĩ "chơi cho vui, ít tiền thôi".','Try betting on football because "it is just for fun, only a little money".','Cờ bạc dù nhỏ cũng là tệ nạn và dễ nghiện.','Gambling, even small, is a social evil and addictive.',7],
    ['🧹',1,'Chủ động làm việc nhà vừa sức, chăm sóc ông bà khi ốm.','Do housework that suits you and look after grandparents when they are ill.','Đó là bổn phận của con cháu trong gia đình.','That is a child\'s duty in the family.',7],
    ['😤',0,'Cãi lại, nói trống không với ông bà, cha mẹ khi bị nhắc nhở.','Talk back rudely to grandparents and parents when corrected.','Như vậy là thiếu lễ phép và làm người thân buồn lòng.','That is disrespectful and hurts your family.',7],
    ['🌏',1,'Tìm hiểu trang phục, lễ hội, món ăn của các dân tộc khác với thái độ tôn trọng.','Learn about other peoples\' clothes, festivals and food with respect.','Mỗi nền văn hoá đều có nét đẹp riêng đáng trân trọng.','Every culture has its own beauty worth respecting.',8],
    ['🙄',0,'Chê cười giọng nói, trang phục hay phong tục của bạn đến từ vùng khác.','Laugh at the accent, clothes or customs of a friend from another region.','Kì thị làm tổn thương bạn và cho thấy mình thiếu hiểu biết.','Prejudice hurts your friend and shows a lack of understanding.',8],
    ['💡',1,'Tìm cách làm mới, gọn hơn cho việc học và việc nhà thay vì chỉ làm theo thói quen.','Look for new, neater ways to study and do chores instead of just following habit.','Lao động sáng tạo giúp em làm nhanh và tốt hơn.','Creative work helps you do things faster and better.',8],
    ['📋',0,'Chép bài làm của bạn rồi nộp như của mình cho đỡ mất công.','Copy a friend\'s work and hand it in as your own to save effort.','Đó là gian lận và làm em không tiến bộ.','That is cheating and stops you from improving.',8],
    ['⚖️',1,'Lên tiếng bảo vệ bạn bị trêu chọc, nói đúng sự thật dù người sai là bạn thân.','Speak up for a friend who is teased and tell the truth even if a close friend is in the wrong.','Bảo vệ lẽ phải giúp tập thể công bằng và đáng tin.','Standing up for what is right keeps the group fair and trustworthy.',8],
    ['🤐',0,'Biết bạn bị bắt nạt nhưng im lặng vì sợ liên luỵ.','Know a friend is being bullied but stay silent to avoid trouble.','Im lặng khiến người sai tiếp tục và bạn không được giúp.','Silence lets the wrong go on and leaves your friend without help.',8],
    ['📞',1,'Khi thấy bạo lực gia đình, tìm người lớn tin cậy hoặc gọi 111 để được giúp.','If you see domestic violence, find a trusted adult or call 111 for help.','Bạo lực gia đình là trái pháp luật, không phải chuyện riêng phải chịu đựng.','Domestic violence is against the law, not a private matter to put up with.',8],
    ['📹',0,'Quay video cảnh đánh nhau rồi đăng lên mạng để câu lượt xem.','Film a fight and post it online to get views.','Việc đó làm tổn thương nạn nhân và có thể vi phạm pháp luật.','That hurts the victim and may break the law.',8],
    ['💰',1,'Ghi lại các khoản thu chi và để dành một phần tiền tiêu vặt cho mục tiêu của mình.','Write down what you get and spend, and save part of your pocket money for a goal.','Lập kế hoạch chi tiêu giúp em chủ động và không lãng phí.','A spending plan keeps you in control and avoids waste.',8],
    ['🛒',0,'Thấy quảng cáo hấp dẫn là mua ngay dù không thật sự cần.','Buy something at once because of an attractive advert even though you do not really need it.','Mua theo cảm hứng dễ hết tiền cho việc cần thiết.','Impulse buying leaves no money for what you really need.',8],
    ['🧨',1,'Thấy vật lạ nghi là pháo, bom mìn hay hoá chất thì tránh xa và báo người lớn.','If you see something that may be fireworks, a bomb or chemicals, keep away and tell an adult.','Vũ khí, chất cháy nổ có thể gây thương vong trong tích tắc.','Weapons and explosives can kill or injure in an instant.',8],
    ['🔥',0,'Tự chế pháo hoặc thử trộn hoá chất theo video trên mạng.','Make your own firecrackers or mix chemicals by following online videos.','Rất dễ cháy nổ, gây bỏng, mất ngón tay và vi phạm pháp luật.','It can easily explode, cause burns or lost fingers, and it is illegal.',8],
    ['🎯',1,'Đặt mục tiêu cụ thể cho từng học kì và chia thành các bước nhỏ mỗi tuần.','Set a clear goal for each term and break it into small weekly steps.','Mục tiêu rõ ràng giúp em có định hướng và động lực.','A clear goal gives you direction and motivation.',8],
    ['🌀',0,'Học đến đâu hay đến đó, không cần biết mình muốn đạt điều gì.','Just drift along with no idea of what you want to achieve.','Không có mục tiêu thì dễ chán nản và lãng phí thời gian.','Without a goal it is easy to lose heart and waste time.',8],
    ['🔍',1,'Kiểm tra nguồn tin và ngày đăng trước khi chia sẻ một tin "nóng" trên mạng.','Check the source and the date before sharing "hot" news online.','Tin giả lan nhanh và có thể gây hại cho nhiều người.','Fake news spreads fast and can harm many people.',8],
    ['💻',0,'Tải phần mềm, phim lậu từ trang lạ vì "ai cũng làm thế".','Download pirated software and films from strange sites because "everyone does it".','Vừa vi phạm bản quyền vừa dễ dính mã độc.','It breaks copyright and can bring malware.',8],
    ['👓',1,'Cứ 20 phút nhìn gần thì cho mắt nghỉ, ngồi học đủ sáng và đúng tư thế.','Rest your eyes after every 20 minutes of close work, and study in good light with good posture.','Thói quen này giúp phòng cận thị và cong vẹo cột sống.','This habit helps prevent short-sightedness and a curved spine.',8],
    ['🌙',0,'Thức khuya lướt điện thoại rồi sáng bỏ bữa để kịp giờ học.','Stay up late on your phone, then skip breakfast to get to school on time.','Thiếu ngủ và bỏ bữa làm em mệt, khó tập trung.','Too little sleep and no breakfast leave you tired and unable to focus.',8],
    ['⚡',1,'Rút phích điện, ngắt cầu dao trước khi lau chùi hay sửa đồ điện.','Unplug and switch off at the mains before cleaning or repairing electrical things.','Ngắt nguồn điện là quy tắc an toàn đầu tiên.','Cutting the power is the first safety rule.',8],
    ['🗣️',0,'Tin lời rủ rê "việc nhẹ lương cao" của người lạ trên mạng mà không hỏi bố mẹ.','Believe a stranger\'s online offer of "easy work, high pay" without asking your parents.','Đó thường là chiêu lừa đảo, mua bán người.','That is often a scam or a trap of human trafficking.',8],
    ['🌟',1,'Xác định điều mình muốn đóng góp cho gia đình, quê hương và lập kế hoạch học tập để đạt được.','Work out what you want to contribute to your family and homeland, and plan your studies to get there.','Sống có lí tưởng giúp em có hướng đi và ý chí vượt khó.','Living with ideals gives you direction and the will to overcome difficulties.',9],
    ['🛋️',0,'Sống qua ngày, chỉ lo vui chơi, không cần biết sau này mình sẽ làm gì.','Drift from day to day, only having fun, with no thought for your future.','Sống thiếu lí tưởng dễ lãng phí tuổi trẻ.','Living without ideals wastes your youth.',9],
    ['🕊️',1,'Tha thứ khi bạn đã nhận lỗi và sửa sai, tôn trọng ý kiến khác mình.','Forgive a friend who has owned up and put things right, and respect opinions that differ from yours.','Khoan dung giúp các mối quan hệ bền lâu.','Tolerance makes relationships last.',9],
    ['😠',0,'Nhắc mãi lỗi cũ của bạn và rủ người khác cùng tẩy chay.','Keep bringing up a friend\'s old mistake and get others to shun them.','Hẹp hòi làm bạn tổn thương và tập thể mất đoàn kết.','Being petty hurts your friend and divides the group.',9],
    ['🤲',1,'Tham gia hiến sách, dọn vệ sinh khu phố, giúp đỡ người có hoàn cảnh khó khăn.','Give books, join street clean-ups and help people in difficulty.','Hoạt động cộng đồng giúp em trưởng thành và sống có ích.','Community work helps you grow up and be useful.',9],
    ['🙅',0,'Viện cớ bận để trốn mọi hoạt động chung của lớp và khu phố.','Make excuses to dodge every shared activity in class and in your street.','Chỉ nghĩ cho riêng mình khiến em xa cách mọi người.','Thinking only of yourself cuts you off from others.',9],
    ['⚖️',1,'Nhận xét bạn bè dựa trên việc làm thực tế, không thiên vị người mình quý.','Judge friends by what they actually do, without favouring the ones you like.','Khách quan, công bằng giúp em được mọi người tin tưởng.','Being objective and fair earns people\'s trust.',9],
    ['👥',0,'Bầu bạn thân làm lớp trưởng dù biết bạn khác phù hợp hơn.','Vote for your best friend as class monitor even though someone else is better suited.','Thiên vị làm mất công bằng trong tập thể.','Favouritism makes the group unfair.',9],
    ['🗓️',1,'Lập thời gian biểu ôn thi, làm việc quan trọng trước, có giờ nghỉ và ngủ đủ.','Make a revision timetable, do the important things first, and leave time to rest and sleep.','Quản lí thời gian tốt giúp em học hiệu quả mà không kiệt sức.','Good time management lets you study well without burning out.',9],
    ['⏰',0,'Để sát ngày thi mới thức trắng đêm học dồn.','Leave it until just before the exam, then stay up all night cramming.','Học dồn làm em mệt mỏi và nhanh quên.','Cramming tires you out and you soon forget.',9],
    ['🧭',1,'Tìm hiểu sở thích, năng lực của mình và nhu cầu xã hội trước khi chọn trường, chọn nghề.','Find out about your interests, your abilities and what society needs before choosing a school or career.','Chọn nghề phù hợp giúp em làm việc tốt và hạnh phúc hơn.','A career that suits you helps you work well and be happier.',9],
    ['🐑',0,'Chọn trường chỉ vì bạn thân chọn hoặc vì nghe nói nghề đó đang "hot".','Choose a school only because your best friend did or because a job is said to be trendy.','Chọn theo người khác dễ dẫn đến chán nản, bỏ dở.','Following others often ends in boredom and dropping out.',9],
    ['🧘',1,'Khi áp lực thi cử quá lớn, chia sẻ với bố mẹ, thầy cô và dành thời gian vận động.','When exam pressure gets too much, talk to your parents and teachers and make time to exercise.','Nói ra và vận động giúp giảm căng thẳng.','Talking and exercise reduce stress.',9],
    ['😶',0,'Giấu kín mọi lo lắng, tự so sánh mình với bạn rồi tự trách bản thân.','Hide all your worries, compare yourself with friends and blame yourself.','Chịu đựng một mình làm căng thẳng nặng thêm.','Suffering alone makes stress worse.',9],
    ['🛍️',1,'Trước khi mua, so sánh giá, đọc kĩ thông tin sản phẩm và chỉ mua thứ thật sự cần.','Before buying, compare prices, read the product details and buy only what you really need.','Tiêu dùng thông minh giúp tiết kiệm và tránh hàng kém chất lượng.','Smart shopping saves money and avoids poor-quality goods.',9],
    ['💳',0,'Vay tiền bạn hoặc vay qua ứng dụng trên mạng để mua đồ theo trào lưu.','Borrow from friends or from online apps to buy trendy things.','Vay để tiêu xài dễ rơi vào nợ nần và bị lừa.','Borrowing to spend can trap you in debt and scams.',9],
    ['📜',1,'Tìm hiểu và chấp hành pháp luật: đội mũ bảo hiểm, chưa đủ tuổi thì không lái xe máy.','Learn and obey the law: wear a helmet and do not ride a motorbike under age.','Tuân thủ pháp luật là bảo vệ chính mình và người khác.','Obeying the law protects you and others.',9],
    ['🏍️',0,'Mượn xe máy của người lớn chở bạn đi chơi dù chưa đủ tuổi lái.','Borrow an adult\'s motorbike to take friends out although you are under age.','Đó là vi phạm pháp luật và rất dễ gây tai nạn.','That breaks the law and can easily cause an accident.',9],
    ['🌱',1,'Khi có thay đổi lớn (chuyển trường, chuyển cấp), bình tĩnh tìm hiểu và chủ động làm quen.','When a big change comes (a new school, a new level), stay calm, find out about it and make the first move.','Biết thích ứng giúp em vững vàng trước mọi hoàn cảnh.','Adapting keeps you steady in any situation.',9],
    ['🚬',0,'Thử thuốc lá điện tử, bóng cười hay chất lạ vì bạn bè thách thức.','Try vapes, laughing gas or unknown substances because friends dare you.','Các chất này gây nghiện, hại não và có thể nguy hiểm tính mạng.','These are addictive, harm the brain and can be deadly.',9],
    ['🏫',1,'Vào trường mới, chủ động làm quen bạn, tìm hiểu nội quy và cách học ở bậc trung học phổ thông.','At a new school, make the first move with classmates and find out the rules and how upper secondary study works.','Chủ động thích nghi giúp em nhanh hoà nhập và học tốt.','Adapting actively helps you settle in and study well.',10],
    ['🙈',0,'Thu mình, không nói chuyện với ai vì nghĩ bạn mới sẽ không thích mình.','Keep to yourself and talk to no one because you think new classmates will not like you.','Tự cô lập khiến em khó hoà nhập và dễ buồn chán.','Isolating yourself makes it hard to fit in and easy to feel low.',10],
    ['🧩',1,'Chọn môn học lựa chọn dựa trên sở thích, năng lực và nghề em muốn theo đuổi.','Choose your optional subjects by your interests, your abilities and the career you want.','Lựa chọn phù hợp giúp em học có động lực và thuận lợi khi thi đại học.','A good choice keeps you motivated and helps with university entry.',10],
    ['🎲',0,'Chọn tổ hợp môn theo bạn thân dù mình không thích những môn đó.','Pick the same subject group as your best friend even though you dislike those subjects.','Học môn không hợp dễ chán và khó đạt kết quả tốt.','Studying subjects that do not suit you is boring and gives poor results.',10],
    ['💰',1,'Lập ngân sách tháng: ghi thu chi, để dành một khoản tiết kiệm trước khi tiêu.','Make a monthly budget: record income and spending, and set savings aside before you spend.','Quản lí tài chính cá nhân là kĩ năng cần cho cả đời.','Managing your own money is a skill for life.',10],
    ['📲',0,'Bấm vào đường link lạ hứa "nhận quà", rồi nhập mật khẩu hoặc mã OTP.','Click on a strange link promising "a free gift", then type in your password or OTP code.','Đó là chiêu lừa chiếm tài khoản và tiền.','That is a trick to steal your account and money.',10],
    ['💬',1,'Trong tình bạn khác giới, tôn trọng ranh giới của nhau và biết nói "không" khi thấy không thoải mái.','In friendships with the other sex, respect each other\'s boundaries and say "no" when you feel uncomfortable.','Tôn trọng là nền tảng của mọi mối quan hệ lành mạnh.','Respect is the basis of every healthy relationship.',10],
    ['📷',0,'Gửi ảnh riêng tư của mình cho người khác vì họ nài nỉ hoặc doạ chia tay.','Send private photos of yourself because someone begs or threatens to leave you.','Ảnh có thể bị phát tán, dùng để đe doạ và không thể thu hồi.','Photos can be spread, used for blackmail and never taken back.',10],
    ['🧠',1,'Khi buồn chán, mất ngủ kéo dài, tìm đến thầy cô tư vấn, bố mẹ hoặc gọi tổng đài 111.','If you feel low or cannot sleep for a long time, talk to a school counsellor or your parents, or call 111.','Sức khoẻ tinh thần cũng cần được chăm sóc như sức khoẻ thể chất.','Mental health needs care just like physical health.',10],
    ['🎮',0,'Chơi game, lướt mạng thâu đêm để quên áp lực học tập.','Play games or scroll all night to forget school pressure.','Thiếu ngủ làm áp lực nặng hơn và sức khoẻ giảm sút.','Lack of sleep makes pressure worse and harms your health.',10],
    ['🤖',1,'Dùng công cụ AI để gợi ý, kiểm tra bài rồi tự viết lại và ghi rõ phần đã dùng AI.','Use AI tools for ideas and checking, then write it yourself and say where you used AI.','Dùng AI trung thực giúp em học thật và giữ uy tín.','Using AI honestly means you really learn and keep your good name.',10],
    ['📄',0,'Chép nguyên bài do AI viết rồi nộp như bài của mình.','Copy a whole AI-written piece and hand it in as your own.','Đó là gian lận và em không học được gì.','That is cheating and you learn nothing.',10],
    ['🛵',1,'Chỉ đi xe máy điện, xe dưới 50 phân khối khi đủ 16 tuổi, luôn đội mũ bảo hiểm cài quai.','Ride an electric moped or under-50cc bike only from age 16, always with a fastened helmet.','Tuân thủ luật giao thông bảo vệ tính mạng của em và người khác.','Obeying traffic law protects your life and others\'.',10],
    ['🏁',0,'Tụ tập đua xe, lạng lách, bốc đầu để quay video đăng mạng.','Gather to race, weave or do wheelies for online videos.','Đó là hành vi vi phạm pháp luật, cực kì nguy hiểm.','That is illegal and extremely dangerous.',10],
    ['🙋',1,'Tham gia câu lạc bộ, hoạt động tình nguyện phù hợp với thời gian học.','Join clubs and volunteer work that fit round your studies.','Hoạt động ngoại khoá giúp em rèn kĩ năng và khám phá bản thân.','Activities outside class build skills and help you discover yourself.',10],
    ['🗳️',1,'Tìm hiểu Hiến pháp, quyền và nghĩa vụ công dân; góp ý xây dựng trường lớp một cách có trách nhiệm.','Learn about the Constitution and citizens\' rights and duties, and give responsible feedback at school.','Hiểu pháp luật giúp em trở thành công dân có trách nhiệm.','Knowing the law makes you a responsible citizen.',10],
    ['📢',0,'Chia sẻ tin chưa kiểm chứng gây hoang mang về trường, về bạn bè lên mạng xã hội.','Post unchecked, alarming news about your school or classmates on social media.','Tin sai sự thật gây hại cho người khác và có thể bị xử phạt.','False news harms others and can be punished.',10],
    ['🥗',1,'Ăn đủ bữa, vận động ít nhất 60 phút mỗi ngày, ngủ đủ 8 tiếng.','Eat regular meals, be active for at least 60 minutes a day and sleep 8 hours.','Cơ thể khoẻ giúp trí óc minh mẫn, học hiệu quả.','A healthy body keeps your mind sharp for learning.',10],
    ['⚖️',0,'Nhịn ăn hoặc uống thuốc giảm cân trôi nổi để nhanh có vóc dáng như thần tượng.','Starve yourself or take unlicensed diet pills to look like your idol.','Giảm cân cực đoan gây hại sức khoẻ nghiêm trọng.','Extreme dieting seriously harms your health.',10],
    ['🤝',1,'Khi mâu thuẫn với bố mẹ, chọn lúc bình tĩnh để nói rõ suy nghĩ và lắng nghe lại.','When you clash with your parents, pick a calm moment to explain your thoughts and listen in return.','Đối thoại giúp hai bên hiểu nhau và tìm được cách giải quyết.','Talking helps both sides understand and find a way forward.',10],
    ['🧭',1,'Tìm hiểu ngành nghề qua ngày hội hướng nghiệp, trò chuyện với người trong nghề trước khi chọn trường.','Explore careers at career days and by talking to people in the job before choosing a university.','Hiểu rõ nghề giúp em chọn đúng hướng, đỡ lãng phí thời gian.','Knowing a job well helps you choose right and waste less time.',11],
    ['🎓',0,'Chọn ngành chỉ vì đang "hot" hoặc vì bố mẹ thích, dù mình không hợp.','Pick a major only because it is trendy or your parents like it, though it does not suit you.','Học ngành không hợp dễ chán nản và bỏ dở.','A course that does not suit you leads to boredom and dropping out.',11],
    ['📅',1,'Lập kế hoạch ôn thi theo tuần, xen kẽ giờ nghỉ và ngủ đủ giấc.','Plan your revision week by week, with breaks and enough sleep.','Ôn đều đặn hiệu quả hơn học dồn.','Steady revision beats cramming.',11],
    ['☕',0,'Thức trắng đêm, uống nhiều nước tăng lực để học dồn trước kì thi.','Stay up all night on energy drinks to cram before exams.','Thiếu ngủ làm giảm trí nhớ và hại tim mạch.','Lack of sleep weakens memory and strains the heart.',11],
    ['💳',1,'Hiểu rõ lãi suất và điều khoản trước khi mở thẻ, vay tiền hay mua trả góp.','Understand the interest and terms before opening a card, borrowing or buying on instalments.','Hiểu trước giúp em không rơi vào nợ nần.','Knowing first keeps you out of debt.',11],
    ['🎰',0,'Chơi cá độ, cờ bạc trực tuyến vì nghĩ sẽ gỡ lại tiền nhanh.','Bet or gamble online thinking you will win your money back fast.','Cờ bạc là vi phạm pháp luật và dễ mất trắng, nợ nần.','Gambling is illegal and leads to heavy losses and debt.',11],
    ['🔐',1,'Bật xác thực hai bước, đặt mật khẩu riêng cho từng tài khoản quan trọng.','Turn on two-step verification and use a different password for each important account.','Bảo mật tốt giúp em không bị chiếm tài khoản.','Good security stops your accounts being taken over.',11],
    ['🕵️',0,'Cho người quen trên mạng mượn tài khoản ngân hàng hoặc đứng tên mở tài khoản hộ.','Lend your bank account to an online acquaintance or open one in your name for them.','Tài khoản có thể bị dùng để lừa đảo, em phải chịu trách nhiệm trước pháp luật.','The account may be used for fraud and you would be legally responsible.',11],
    ['💞',1,'Trong tình cảm tuổi học trò, giữ sự tôn trọng, không ép buộc và nói rõ giới hạn của mình.','In a teenage relationship, stay respectful, never pressure and state your limits clearly.','Mối quan hệ lành mạnh dựa trên tự nguyện và tôn trọng.','Healthy relationships rest on consent and respect.',11],
    ['📵',0,'Kiểm soát điện thoại, cấm người yêu chơi với bạn bè để chứng tỏ tình cảm.','Check your partner\'s phone and ban them from seeing friends to prove your love.','Kiểm soát là dấu hiệu của mối quan hệ độc hại.','Control is a sign of a toxic relationship.',11],
    ['👩‍⚕️',1,'Tìm hiểu kiến thức sức khoẻ sinh sản từ thầy cô, bác sĩ, nguồn chính thống.','Learn about reproductive health from teachers, doctors and official sources.','Hiểu đúng giúp em bảo vệ sức khoẻ và tương lai của mình.','Correct knowledge protects your health and future.',11],
    ['🍻',0,'Uống rượu bia để "cho bằng bạn bằng bè" trong các buổi tụ tập.','Drink alcohol at parties just to fit in.','Rượu bia hại não đang phát triển và dễ dẫn đến tai nạn.','Alcohol harms the developing brain and leads to accidents.',11],
    ['🚫',1,'Từ chối dứt khoát khi được mời thử thuốc lá điện tử, "khí cười", chất kích thích.','Refuse firmly when offered vapes, laughing gas or drugs.','Những chất này gây nghiện và tổn thương não, tim, phổi.','They are addictive and damage the brain, heart and lungs.',11],
    ['🗣️',1,'Luyện kĩ năng trình bày, làm việc nhóm qua câu lạc bộ, dự án ở trường.','Practise presenting and teamwork through school clubs and projects.','Kĩ năng mềm rất cần cho học đại học và đi làm.','Soft skills matter at university and at work.',11],
    ['🙊',0,'Im lặng khi biết bạn bị bắt nạt hoặc bị quấy rối vì sợ liên luỵ.','Stay silent when a friend is bullied or harassed for fear of trouble.','Im lặng khiến người bị hại tiếp tục chịu tổn thương.','Silence lets the harm go on.',11],
    ['🧾',1,'Làm thêm thì thoả thuận rõ công việc, tiền công, giờ giấc và báo cho bố mẹ biết.','For a part-time job, agree the work, pay and hours clearly and tell your parents.','Thoả thuận rõ ràng giúp em không bị bóc lột hay lừa gạt.','Clear terms protect you from being exploited or cheated.',11],
    ['💸',0,'Nộp tiền "đặt cọc", "phí giữ chỗ" cho nơi tuyển việc nhẹ lương cao trên mạng.','Pay a "deposit" or "booking fee" to an online ad for easy work with high pay.','Đó thường là lừa đảo chiếm đoạt tiền.','It is usually a scam to take your money.',11],
    ['🌱',1,'Tham gia hoạt động vì cộng đồng: hiến máu khi đủ tuổi, trồng cây, dạy kèm em nhỏ.','Join community work: give blood when old enough, plant trees, tutor younger children.','Sống có trách nhiệm với cộng đồng giúp em trưởng thành.','Caring for your community helps you grow up.',11],
    ['🧘',1,'Khi căng thẳng, tập thở sâu, vận động, viết nhật kí hoặc tâm sự với người tin cậy.','When stressed, breathe deeply, exercise, keep a diary or talk to someone you trust.','Biết tự chăm sóc cảm xúc giúp em vững vàng hơn.','Looking after your feelings makes you steadier.',11],
    ['😶',0,'Giấu kín ý nghĩ muốn tự làm hại mình, không nói với ai.','Hide thoughts of hurting yourself and tell no one.','Em cần được giúp đỡ ngay: hãy nói với người lớn tin cậy hoặc gọi 111.','You need help at once: tell a trusted adult or call 111.',11],
    ['🎯',1,'Chọn nguyện vọng dựa trên năng lực, sở thích và điểm số thực tế, có phương án dự phòng.','Choose your university options by your ability, interests and real marks, with a back-up plan.','Có phương án dự phòng giúp em không hoang mang khi kết quả khác mong đợi.','A back-up plan keeps you steady if results differ from what you hoped.',12],
    ['😴',0,'Thức trắng đêm ôn bài trước ngày thi.','Stay up all night revising before the exam.','Thiếu ngủ làm trí nhớ và sự tập trung giảm rõ rệt.','Lack of sleep clearly harms memory and concentration.',12],
    ['📝',1,'Kiểm tra kĩ giấy tờ, đồ dùng và địa điểm thi từ hôm trước.','Check your papers, equipment and exam venue the day before.','Chuẩn bị sớm giúp em bình tĩnh và không bị lỡ giờ thi.','Preparing early keeps you calm and on time.',12],
    ['💸',0,'Chuyển tiền "giữ chỗ" cho người lạ hứa lo suất vào đại học hoặc việc làm.','Send a "deposit" to a stranger who promises a university place or a job.','Đó là chiêu lừa đảo phổ biến; trường và công ty thật không thu tiền kiểu đó.','This is a common scam; real schools and firms do not take money that way.',12],
    ['🏦',0,'Vay tiền qua ứng dụng lạ hoặc "tín dụng đen" để tiêu xài.','Borrow from unknown apps or loan sharks to spend.','Lãi suất rất cao, dễ rơi vào nợ nần và bị đe doạ.','The interest is huge and you can fall into debt and threats.',12],
    ['📒',1,'Lập ngân sách hằng tháng: tiền ăn, ở, học tập và một khoản tiết kiệm.','Make a monthly budget: food, rent, study and some savings.','Biết tiền đi đâu giúp em tự lập khi sống xa nhà.','Knowing where money goes helps you live independently.',12],
    ['🏍️',1,'Đủ 18 tuổi, học và thi lấy giấy phép lái xe rồi mới điều khiển xe mô tô.','At 18, learn and pass the test for a licence before riding a motorbike.','Có bằng lái nghĩa là em đã nắm luật và kĩ năng lái an toàn.','A licence means you know the rules and can ride safely.',12],
    ['🍺',0,'Lái xe sau khi uống rượu bia, dù chỉ một chút.','Drive after drinking alcohol, even a little.','Rượu bia làm phản xạ chậm, dễ gây tai nạn và vi phạm pháp luật.','Alcohol slows your reactions, causes crashes and breaks the law.',12],
    ['🗳️',1,'Khi đủ 18 tuổi, tìm hiểu về ứng cử viên và tự mình đi bầu cử.','At 18, learn about the candidates and vote in person.','Bầu cử là quyền và nghĩa vụ của công dân.','Voting is a citizen\'s right and duty.',12],
    ['📄',0,'Kí hợp đồng thuê trọ hoặc hợp đồng lao động mà không đọc kĩ.','Sign a rental or work contract without reading it carefully.','Điều khoản bất lợi có thể làm em mất tiền và quyền lợi.','Unfair terms can cost you money and rights.',12],
    ['🏠',1,'Xem phòng trọ trực tiếp, hỏi rõ giá điện nước và an ninh trước khi đặt cọc.','See the room in person and ask about bills and safety before paying a deposit.','Xem tận nơi giúp em tránh bị lừa và chọn được chỗ ở an toàn.','Seeing it yourself avoids scams and finds a safe place.',12],
    ['🍳',1,'Tập nấu vài món đơn giản, giặt giũ và dọn dẹp trước khi sống xa nhà.','Learn to cook simple meals, do laundry and tidy up before leaving home.','Kĩ năng tự chăm sóc giúp em khoẻ mạnh và tiết kiệm.','Self-care skills keep you healthy and save money.',12],
    ['✍️',0,'Khai sai thành tích hoặc kinh nghiệm trong hồ sơ xin học, xin việc.','Lie about your results or experience in an application.','Gian dối có thể khiến em bị loại và mất uy tín lâu dài.','Dishonesty can get you rejected and damage your name for years.',12],
    ['📱',0,'Đăng ảnh thẻ dự thi, căn cước hoặc giấy báo trúng tuyển có đủ thông tin lên mạng.','Post your exam card, ID or admission letter with full details online.','Kẻ xấu có thể dùng thông tin đó để mạo danh và lừa đảo.','Criminals can use those details to impersonate and cheat you.',12],
    ['🔍',1,'Trước khi đăng gì lên mạng, nghĩ xem vài năm nữa nhà tuyển dụng đọc được sẽ thế nào.','Before posting, think how an employer might see it in a few years.','Dấu chân số tồn tại rất lâu và ảnh hưởng đến cơ hội của em.','Your digital footprint lasts and affects your chances.',12],
    ['💬',1,'Nói chuyện với bố mẹ, thầy cô khi quá áp lực về thi cử và tương lai.','Talk to your parents or teachers when exam and future pressure is too much.','Chia sẻ giúp em nhẹ lòng và tìm được hướng giải quyết.','Sharing lightens the load and helps you find a way.',12],
    ['🙈',0,'So sánh mình với bạn bè rồi tự cho mình là kém cỏi khi kết quả chưa như ý.','Compare yourself with friends and decide you are worthless when results disappoint.','Mỗi người có một con đường; một kì thi không quyết định cả cuộc đời.','Everyone has their own path; one exam does not decide your life.',12],
    ['🤝',1,'Giữ liên lạc và nói lời cảm ơn với thầy cô, bạn bè khi ra trường.','Stay in touch with and thank your teachers and friends when you leave school.','Những mối quan hệ tốt là chỗ dựa tinh thần lâu dài.','Good relationships support you for a long time.',12],
    ['🚫',0,'Nhận "việc nhẹ lương cao" ở nước ngoài qua lời mời trên mạng.','Accept an "easy job, high pay" abroad through an online offer.','Đó có thể là bẫy mua bán người hoặc cưỡng bức lao động.','It may be a trap for human trafficking or forced labour.',12],
    ['🎓',0,'Bỏ học giữa chừng chỉ vì thấy bạn bè đi làm có tiền sớm.','Drop out just because friends are already earning money.','Quyết định vội vàng dễ làm em mất cơ hội học tập và nghề nghiệp lâu dài.','A hasty decision can cost you long-term study and career chances.',12],
  ];
  // việc có đánh dấu lớp (phần tử 7) chỉ hỏi bé từ lớp đó
  // LINT: lớp ≥ 4 không lấy thẻ gọi "bé"; lớp ≥ 6 thẻ của lớp < lv−2 chỉ tối đa 1/3 bộ (trước đây lớp 9 có 168/228 thẻ lớp dưới)
  const kidWord = t => /(?:^|[^A-Za-zÀ-ỹ])[Bb]é(?![A-Za-zÀ-ỹ])/.test(String(t).replace(/(em|cậu|cô|số|nhỏ|từ) bé|bé (hơn|nhất|xíu|tí|bỏng|con|lại|đi)/gi,''));
  const dosFor = lv => { let d=DOS.filter(x => !(x[6] > lv));
    if(lv>=4) d=d.filter(x => !kidWord(x[2]) && !kidWord(x[4]));
    if(lv>=6){ const cur=d.filter(x => (x[6]||0) >= lv-2), low=d.filter(x => (x[6]||0) < lv-2); d=cur.concat(shuffle(low).slice(0, Math.max(Math.floor(cur.length/2), 12-cur.length))); }
    return d; };
  window.LIFE_DOS_FOR = dosFor;

  function lifeDoDont(area){
    let deck=[];
    quiz(area, {  gentle:()=>(levelNum()<=3 ? true : "teen"),   // V0b: kỹ năng sống không âm báo sai (lớp 4+ gợi ý nhẹ)
      choiceClass:'choice wide life-yn',
      pickTarget: () => { if(!deck.length) deck=shuffle(dosFor(levelNum())); return deck.pop(); },
      key: t => t[2], label: t => tr(t[2], t[3]), emo: t => t[0],
      options: () => [1, 0],
      same: (o,t) => o===t[1],
      renderChoice: o => o ? `<span class="emo">👍</span>${tr('Nên','Good')}` : `<span class="emo">👎</span>${tr('Không nên','Not good')}`,
      renderPrompt: (box,t) => box.append(el('div','hint',t[0]), el('div','ask life-ask',callBe(tr(t[2], t[3])))),
      askText: t => [tr(t[2], t[3]), tr('Nên hay không nên?','Good idea or not?')],
      rightText: t => [praise(), t[1] ? tr('Việc này nên làm.','Yes, that is a good thing to do.') : tr('Việc này không nên làm.','No, we should not do that.'), tr(t[4], t[5])],
      wrongText: () => tr('Ồ, bé nghĩ lại xem nhé!','Hmm, think again!')
    });
  }

  /* ---------- 4. AN TOÀN ---------- */
  const lifeDot = c => `<span class="life-dot" style="background:${c}"></span>`;
  const RED=[lifeDot('#e53935'),'Đèn đỏ','Red light'], GREEN=[lifeDot('#43a047'),'Đèn xanh','Green light'], YELLOW=[lifeDot('#fdd835'),'Đèn vàng','Yellow light'];
  // opts[0] là đáp án đúng; old:true = chỉ hỏi bé từ lớp 1
  const SAFE = [
    {e:'🚦', vi:'Đèn nào bảo mình dừng hẳn và đứng chờ?', en:'Which light means stop and wait?', opts:[RED,GREEN,YELLOW],
      why:['Đèn đỏ thì dừng lại.','Red means stop.']},
    {e:'🚦', vi:'Đèn nào bảo mình được đi?', en:'Which light means go?', opts:[GREEN,RED,YELLOW],
      why:['Đèn xanh thì được đi.','Green means go.']},
    {e:'🚦', vi:'Đèn nào bảo mình dừng lại trước vạch, trừ khi xe đã qua vạch?', en:'Which light means stop at the line unless you are already past it?', opts:[YELLOW,RED,GREEN],
      why:['Đèn vàng: dừng trước vạch dừng. Xe đã đi quá vạch thì đi tiếp. Đèn vàng nhấp nháy mới là đi chậm, chú ý.','Yellow: stop at the stop line. If you are already past it, carry on. Only a flashing yellow means go slowly and take care.']},
    {e:'🛵', vi:'Ngồi xe máy, bé phải đội gì?', en:'On a motorbike, what do you wear?', opts:[['⛑️','Mũ bảo hiểm','A helmet'],['👑','Vương miện','A crown'],['🎩','Mũ ảo thuật','A magic hat']],
      why:['Mũ bảo hiểm bảo vệ cái đầu của bé.','A helmet keeps your head safe.']},
    {e:'🔌', vi:'Thấy ổ điện, bé làm gì?', en:'You see a power outlet. What do you do?', opts:[['🙅','Không chạm vào','Do not touch it'],['👆','Chạm thử xem','Touch it']],
      why:['Điện có thể làm bé đau, bé tránh xa nhé.','Electricity can hurt you. Stay away.']},
    {e:'🔥', vi:'Mẹ đang nấu ăn. Bé chơi ở đâu?', en:'Mom is cooking. Where do you play?', opts:[['🧸','Chơi xa bếp','Away from the stove'],['🍳','Sát cạnh bếp','Right next to the stove']],
      why:['Bếp rất nóng, bé chơi xa bếp nhé.','The stove is hot. Play far away from it.']},
    {e:'🚸', vi:'Khi qua đường, bé làm gì?', en:'How do you cross the road?', opts:[['🤝','Nắm tay người lớn','Hold a grown-up\'s hand'],['🏃','Chạy qua một mình','Run across alone'],['📱','Vừa đi vừa xem điện thoại','Look at a phone while walking']],
      why:['Nắm tay người lớn thì an toàn nhất.','Holding a grown-up\'s hand is the safest.']},
    {e:'🍬', vi:'Người lạ cho bé kẹo và rủ đi chơi. Bé làm gì?', en:'A stranger offers you candy and asks you to come along. What do you do?',
      opts:[['🙅','Nói không và tìm bố mẹ','Say no and find Mom or Dad'],['😋','Lấy kẹo và đi theo','Take it and go along']],
      why:['Bé không nhận quà và không đi theo người lạ nhé.','Never take gifts from or go with a stranger.']},
    {e:'🚗', vi:'Ngồi trên ô tô, bé làm gì?', en:'In the car, what do you do?', opts:[['💺','Thắt dây an toàn','Buckle your seat belt'],['🤸','Đứng nhảy trên ghế','Jump on the seat']],
      why:['Dây an toàn giữ bé ngồi thật chắc.','A seat belt keeps you safe in your seat.']},
    {e:'🏡', vi:'Bé chơi ở đâu thì an toàn?', en:'Where is a safe place to play?', opts:[['🏡','Trong sân nhà','In the yard'],['🚗','Dưới lòng đường','In the street']],
      why:['Bé chơi trong sân, không chơi dưới lòng đường nhé.','Play in the yard, never in the street.']},
    {e:'🛒', vi:'Ở siêu thị, bé không thấy mẹ đâu. Bé làm gì?', en:'At the store, you cannot see Mom. What do you do?',
      opts:[['🙋','Đứng yên, nhờ cô bán hàng giúp','Stay put and ask a store worker'],['🏃','Chạy ra ngoài tìm','Run outside to look']],
      why:['Đứng yên một chỗ thì mẹ sẽ tìm thấy bé.','Stay in one place so Mom can find you.']},
    {e:'🚒', old:true, vi:'Khi có cháy, mình gọi số nào?', en:'In Vietnam, which number do we call for a fire?', opts:[['','114','114'],['','113','113'],['','115','115']],
      why:['Cháy thì gọi 114, chú lính cứu hỏa sẽ đến.','Call 114 and the firefighters will come.']},
    {e:'🚓', old:true, vi:'Cần chú công an giúp, mình gọi số nào?', en:'In Vietnam, which number do we call for the police?', opts:[['','113','113'],['','114','114'],['','115','115']],
      why:['Gọi 113 để nhờ chú công an giúp.','Call 113 for the police.']},
    {e:'🚑', old:true, vi:'Có người bị ốm cần xe cứu thương, mình gọi số nào?', en:'In Vietnam, which number do we call for an ambulance?', opts:[['','115','115'],['','113','113'],['','114','114']],
      why:['Gọi 115 để xe cứu thương đến.','Call 115 for an ambulance.']}
  ];

  function lifeSafety(area){
    const pool = SAFE.filter(q => !q.old || settings.level!=='mn');
    let deck=[];
    quiz(area, {  gentle:()=>(levelNum()<=3 ? true : "teen"),   // V0b: kỹ năng sống không âm báo sai (lớp 4+ gợi ý nhẹ)
      choiceClass:'choice wide life-safe',
      pickTarget: () => { if(!deck.length) deck=shuffle(pool.slice()); return deck.pop(); },
      key: t => t.vi, label: t => tr(t.vi, t.en), emo: t => t.e,
      options: t => shuffle(t.opts.map((o,i)=>({o, i}))),
      same: (c) => c.i===0,
      renderChoice: c => c.o[0] ? `<span class="emo">${c.o[0]}</span>${tr(c.o[1], c.o[2])}` : `<span class="life-num-big">${c.o[1]}</span>`,
      renderPrompt: (box,t) => box.append(el('div','hint',t.e), el('div','ask life-ask',callBe(tr(t.vi, t.en)))),
      askText: t => tr(t.vi, t.en),
      rightText: t => [praise(), tr(t.why[0], t.why[1])],
      wrongText: () => tr('Ồ, chưa đúng rồi. Bé thử lại nhé!','Oops, not quite. Try again!')
    });
  }

  /* ---------- 5. CÙNG GIẢI QUYẾT (bản 92) ----------
     Chương trình mầm non thí điểm 2026–2027 hướng tới 5 năng lực: tự lực, thích ứng, giao tiếp, hợp tác, giải quyết vấn đề.
     Mỗi tình huống có HAI cách hay (chọn cách nào cũng đúng – không chỉ một đáp án) và một cách chưa nên.
     [emoji, câu vi, câu en, [cách hay 1], [cách hay 2], [cách chưa nên], lý do vi, lý do en] – mỗi cách [emoji, vi, en] */
  const SOLVE = [
    ['🎠','Hai bạn cùng muốn chơi một cái xích đu.','Two friends both want the same swing.',['🔁','Thay phiên nhau, mỗi bạn một lúc','Take turns'],['🔢','Đếm đến mười rồi đổi bạn','Count to ten, then swap'],['😠','Đẩy bạn ra để chơi trước','Push your friend off'],'Thay phiên thì ai cũng được chơi.','Taking turns means everyone gets to play.'],
    ['🧱','Bé và bạn cùng muốn xây một lâu đài bằng khối gỗ.','You and a friend both want to build a block castle.',['🤝','Cùng xây chung một lâu đài','Build one castle together'],['🗂️','Chia khối, mỗi bạn xây một phần','Share the blocks and build a part each'],['🙅','Giữ hết khối cho mình','Keep all the blocks'],'Cùng làm thì lâu đài to và đẹp hơn.','Working together makes a bigger castle.'],
    ['🌧️','Trời mưa nên không ra công viên được.','It is raining, so you cannot go to the park.',['🎨','Ở nhà vẽ tranh hoặc xếp hình','Draw or do a puzzle at home'],['💃','Bật nhạc nhảy múa trong nhà','Put on music and dance inside'],['😭','Khóc mãi không chịu chơi gì','Cry and refuse to play'],'Kế hoạch đổi thì mình tìm trò vui khác.','When plans change, we find another fun thing.'],
    ['💧','Bé làm đổ nước ra bàn.','You spill water on the table.',['🧻','Lấy khăn lau khô','Wipe it up with a cloth'],['🙋','Nhờ người lớn giúp lau','Ask a grown-up to help'],['🙈','Bỏ đi chỗ khác như không biết','Walk away and pretend nothing happened'],'Ai cũng có lúc làm đổ, mình dọn là được.','Everyone spills sometimes – we just clean it up.'],
    ['😠','Bé đang rất giận vì tháp đồ chơi bị đổ.','You feel very angry because your tower fell down.',['🌬️','Hít thật sâu, thở ra chậm','Take a deep breath and breathe out slowly'],['🗣️','Nói với người lớn: "Con đang giận"','Tell a grown-up: "I feel angry"'],['🦶','Đá đồ chơi đi thật mạnh','Kick the toys hard'],'Hít thở và nói ra giúp cơn giận nhỏ lại.','Breathing and talking make anger smaller.'],
    ['🧥','Bé không tự kéo được khoá áo.','You cannot zip up your coat.',['🔄','Thử lại thật chậm từng chút','Try again slowly'],['🙋','Nhờ bạn hoặc người lớn giúp','Ask a friend or grown-up to help'],['😤','Ném áo xuống đất','Throw the coat on the floor'],'Thử lại hoặc nhờ giúp đều là cách hay.','Trying again or asking for help are both great.'],
    ['😢','Bạn ngồi một mình và đang khóc.','A friend is sitting alone and crying.',['🤗','Đến hỏi: "Bạn có sao không?"','Ask: "Are you okay?"'],['🧸','Rủ bạn cùng chơi','Invite them to play'],['😆','Chỉ vào bạn và cười','Point and laugh'],'Quan tâm bạn làm bạn thấy đỡ buồn.','Caring helps a friend feel better.'],
    ['🖍️','Cả nhóm chỉ có một hộp bút màu.','The whole group has only one box of crayons.',['🔁','Dùng xong màu nào thì trả lại hộp','Put each crayon back after using it'],['🗣️','Hỏi: "Cho tớ mượn màu đỏ nhé?"','Ask: "Can I borrow the red one?"'],['🤲','Ôm cả hộp về chỗ mình','Take the whole box'],'Chia nhau dùng thì cả nhóm cùng vẽ được.','Sharing lets the whole group draw.'],
    ['🧩','Bức xếp hình khó quá, bé chưa ghép được.','The puzzle is hard and you cannot finish it.',['🔍','Tìm các mảnh ở góc và cạnh trước','Find the corner and edge pieces first'],['🤝','Rủ bạn cùng ghép','Ask a friend to help'],['🗑️','Bỏ cuộc và vứt đi','Give up and throw it away'],'Đổi cách làm hoặc làm cùng bạn sẽ xong.','A new way or a helper will get it done.'],
    ['👋','Có bạn mới vào lớp, chưa quen ai.','A new child joins the class and knows nobody.',['😊','Chào bạn và nói tên mình','Say hi and tell your name'],['🧸','Rủ bạn chơi cùng nhóm','Invite them to play with your group'],['🙄','Không cho bạn chơi cùng','Do not let them join'],'Được chào đón, bạn mới sẽ vui lắm.','A warm welcome makes a new friend happy.'],
    ['🍪','Còn một chiếc bánh mà có hai bạn.','There is one cookie and two friends.',['✂️','Bẻ đôi, mỗi bạn một nửa','Break it in half'],['🔁','Lần này bạn ăn, lần sau mình ăn','You have it now, I have the next one'],['😋','Giành lấy ăn một mình','Grab it and eat it all'],'Chia đôi là công bằng cho cả hai.','Sharing it is fair to both.'],
    ['🎲','Bé chơi trò chơi và bị thua.','You lose a game.',['🤝','Nói: "Bạn giỏi quá!"','Say: "Well played!"'],['🔄','Rủ chơi ván nữa','Ask to play again'],['😡','Hất tung bàn cờ','Knock the game over'],'Thua cũng không sao, lần sau mình thử tiếp.','Losing is okay – we can try again.'],
    ['🗣️','Bạn nói chen ngang khi bé đang kể.','A friend interrupts while you are talking.',['✋','Nói nhẹ nhàng: "Đợi tớ nói xong nhé"','Say kindly: "Please let me finish"'],['👂','Nghe bạn rồi kể tiếp','Listen, then carry on'],['📢','Hét to át tiếng bạn','Shout over them'],'Nói nhẹ nhàng thì ai cũng được lắng nghe.','Speaking kindly lets everyone be heard.'],
    ['🎒','Bé quên mang khăn mặt tới lớp.','You forgot your towel at school.',['🙋','Nói với cô giáo','Tell the teacher'],['📝','Nhờ mẹ nhắc ngày mai','Ask Mum to remind you tomorrow'],['🤫','Lấy khăn của bạn dùng không hỏi','Use a friend\'s towel without asking'],'Nói ra thì sẽ có người giúp bé.','Speak up and someone will help.'],
    ['🌱','Lớp được giao chăm một chậu cây.','The class has a plant to look after.',['💧','Chia phiên mỗi ngày một bạn tưới','Take turns watering each day'],['📋','Vẽ bảng nhắc ai tưới hôm nay','Draw a chart of whose turn it is'],['🙈','Để mặc, không ai tưới','Leave it – nobody waters it'],'Mỗi bạn một phần việc thì cây xanh tốt.','When everyone helps, the plant grows.'],
    ['🏃','Hai bạn chạy và va vào nhau.','You and a friend bump into each other.',['🙏','Nói: "Xin lỗi, bạn có đau không?"','Say: "Sorry, are you hurt?"'],['👩','Gọi người lớn nếu bạn bị đau','Get a grown-up if your friend is hurt'],['👉','Đổ lỗi hết cho bạn','Blame your friend'],'Xin lỗi và hỏi thăm là cách làm lành.','Saying sorry and checking in makes up.'],
    ['🚗','Đi xe lâu, bé thấy chán.','A long car ride feels boring.',['👀','Chơi đố tìm xe màu đỏ ngoài cửa sổ','Play spot-the-red-car'],['🎵','Hát một bài cùng cả nhà','Sing a song with the family'],['😫','Kêu la, đá ghế người phía trước','Whine and kick the seat'],'Tự nghĩ ra trò vui thì đường bớt dài.','Making up a game makes the trip go faster.'],
    ['🧺','Mẹ đang dọn nhà rất bận.','Mum is busy tidying the house.',['🧸','Tự cất đồ chơi của mình','Put your own toys away'],['🧦','Giúp mẹ gấp tất','Help fold the socks'],['📺','Bày thêm đồ ra sàn','Make more mess'],'Giúp một việc nhỏ là bé đã lớn rồi.','Helping with a small job shows you are growing up.'],
    ['🎤','Bé hơi sợ khi phải hát trước lớp.','You feel nervous about singing in front of the class.',['🌬️','Hít sâu rồi hát thật chậm','Take a deep breath and sing slowly'],['👫','Rủ một bạn hát cùng','Ask a friend to sing with you'],['🏃','Trốn ra ngoài','Run out of the room'],'Ai cũng hồi hộp, hít thở sẽ đỡ hơn.','Everyone gets nervous – breathing helps.'],
    ['🐜','Bé thấy kiến bò lên bánh trên bàn.','You see ants on the cake on the table.',['🙋','Báo cho người lớn biết','Tell a grown-up'],['📦','Cất bánh vào hộp đậy kín','Put the cake in a closed box'],['😋','Cứ ăn luôn bánh có kiến','Eat it anyway'],'Bé phát hiện và tìm cách xử lý rất giỏi.','You noticed and solved it – great job!']
  ];
  window.__SOLVE = SOLVE;   // cho test kiểm dữ liệu
  /* bản 369 (KN3): hỏi cảm xúc trước khi nghĩ cách. 'b' = hỏi về bạn, 'g' = hỏi về cả nhóm, 'm' = hỏi về chính con; sau đó là các cảm xúc hay gặp. Chọn mặt nào cũng đi tiếp. CHỜ DUYỆT.
     Mầm non mặc định bỏ bước này, chạm 💭 thì có; lớp 1 trở lên mặc định có, chạm Bỏ qua thì thôi. Nhớ theo bé (solveFeel). */
  const FEEL_AT = {'🎠':['g','angry','sad'],'🧱':['m','happy','angry'],'🌧️':['m','sad','angry'],'💧':['m','scared','sad'],'😠':['m','angry','sad'],'🧥':['m','angry','tired'],'😢':['b','sad','scared'],'🖍️':['g','happy','angry'],'🧩':['m','tired','angry'],'👋':['b','scared','sad'],
    '🍪':['g','happy','sad'],'🎲':['m','sad','angry'],'🗣️':['m','angry','sad'],'🎒':['m','scared','sad'],'🌱':['g','happy','tired'],'🏃':['b','sad','angry'],'🚗':['m','tired','sad'],'🧺':['b','tired','angry'],'🎤':['m','scared','happy'],'🐜':['m','scared','angry']};
  window.__FEEL_AT = FEEL_AT;
  const feelOn = () => { const v=store.get('solveFeel', null); return v===null ? levelNum()>0 : !!v; };
  const feelQ = t => t[0]==='🧺' ? tr('Lúc đó mẹ thấy thế nào?','How might Mum feel?') : FEEL_AT[t[0]][0]==='g' ? tr('Lúc đó các bạn thấy thế nào?','How might the children feel?') : FEEL_AT[t[0]][0]==='b' ? tr('Lúc đó bạn ấy thấy thế nào?','How might your friend feel?') : tr('Nếu là con, con thấy thế nào?','How would you feel?');
  const solveQ = t => tr(t[1]+' Mình làm gì nhỉ?', t[2]+' What could we do?');
  let feelNow = null;   // tình huống đang ở bước hỏi cảm xúc
  function feelStep(area, box, t){
    const ask=box.querySelector('.life-ask'), fit=FEEL_AT[t[0]].slice(1), ks=shuffle(fit.concat(pick(['happy','sad','angry','scared','tired'].filter(k=>!fit.includes(k))))), g=el('div','life-sf'), sk=el('button','life-skip', tr('Bỏ qua','Skip'));
    const old=box.querySelector('.life-think'); if(old) old.remove(); feelNow=t; area.classList.add('feeling'); ask.textContent=callBe(tr(t[1], t[2])+' '+feelQ(t));
    const lock=v=>area.querySelectorAll('.choices .choice').forEach(b=>{ b.disabled=v; }); later(()=>{ if(feelNow===t) lock(true); }, 0);
    const end=L=>{ feelNow=null; area.classList.remove('feeling'); lock(false); g.remove(); sk.remove(); ask.textContent=callBe(solveQ(t)); say(L.concat(tr('Mình làm gì nhỉ?','What could we do?'))); };
    ks.forEach(k=>{ const f=LifeFeel.F[k], b=el('button','life-fb',`<span class="emo">${f[0]}</span><small>${lifeCap(tr(f[1], f[2]))}</small>`); b.dataset.k=k;
      b.onclick=()=>{ sfx.pop(); const x=LifeFeel.F[fit[0]]; end([fit.includes(k) ? tr(`Ừ, có lẽ là ${f[1]}. Mình cũng nghĩ vậy.`, `Yes, maybe ${f[2]}. I think so too.`) : tr(`Có thể lắm. Nhiều bạn sẽ thấy ${x[1]}.`, `That could be. Many children would feel ${x[2]}.`)]); }; g.appendChild(b); });
    sk.onclick=()=>{ sfx.tap(); store.set('solveFeel', false); end([]); }; box.append(g, sk);
  }
  function lifeSolve(area){
    let deck=[]; feelNow=null;
    quiz(area, {  gentle:()=>(levelNum()<=3 ? true : "teen"),   // V0b: kỹ năng sống không âm báo sai (lớp 4+ gợi ý nhẹ)
      choiceClass:'choice wide life-safe life-solve',
      pickTarget: () => { if(!deck.length) deck=shuffle(SOLVE.slice()); return deck.pop(); },
      key: t => t[1], label: () => tr('Cùng giải quyết','Solve it together'), emo: t => t[0],
      options: t => shuffle([{o:t[3], ok:1}, {o:t[4], ok:1}, {o:t[5], ok:0}]),
      same: c => !!c.ok,
      renderChoice: c => `<span class="emo">${c.o[0]}</span>${tr(c.o[1], c.o[2])}`,
      renderPrompt: (box,t) => { box.append(el('div','hint',t[0]), el('div','ask life-ask', callBe(solveQ(t)))); feelNow=null; area.classList.remove('feeling');
        if(feelOn() && !Demo.want()) return feelStep(area, box, t);   // câu gấu làm mẫu thì đi thẳng vào chọn cách
        const b=el('button','life-think','💭 '+tr('Thấy thế nào?','How do they feel?')); b.onclick=()=>{ sfx.tap(); store.set('solveFeel', true); feelStep(area, box, t); say(tr(t[1], t[2])+' '+feelQ(t)); }; box.appendChild(b); },
      askText: t => feelNow===t ? tr(t[1], t[2])+' '+feelQ(t) : solveQ(t),
      rightText: t => [praise(), tr(t[6], t[7]), tr(`Cả hai cách đều hay: ${t[3][1].toLowerCase()}, hoặc ${t[4][1].toLowerCase()}.`, `Both work: ${t[3][2].toLowerCase()}, or ${t[4][2].toLowerCase()}.`)],
      wrongText: () => tr('Mình thử nghĩ cách nào làm cả hai bạn cùng vui nhé?','Let\'s think of a way that makes both friends happy!')
    });
  }

  /* ---------- 6. VÌ SAO MÌNH CẦN NGỦ (bản 331, GN3): truyện ngắn 3 trang, lời CHỜ DUYỆT ---------- */
  const SLEEP = [
    ['🏃🌙','Ban ngày mình chạy nhảy và học bao nhiêu điều. Tối đến, cơ thể cần được nghỉ.','All day we run, play and learn. At night, our body needs a rest.'],
    ['😴🌱','Lúc mình ngủ, cơ thể lớn lên và khoẻ hơn. Bộ não cũng cất giữ những điều đã học.','While we sleep, our body grows and gets stronger. Our brain stores what we learned.'],
    ['☀️😊','Ngủ đủ thì sáng dậy mình vui vẻ, có sức để chơi và học.','After enough sleep, we wake up happy and ready to play and learn.']
  ];
  function lifeSleep(area){
    let p=0; const c=el('div','slp'), pic=el('div','slpic'), tx=el('div','slptx'), row=el('div','slprow'), a=el('button','pbtn','⬅️'), n=el('span','slpn'), r=el('button','pbtn','🔊'), b=el('button','pbtn','➡️');
    const read=()=>say(tr(SLEEP[p][1], SLEEP[p][2])), show=()=>{ pic.textContent=SLEEP[p][0]; tx.textContent=tr(SLEEP[p][1], SLEEP[p][2]); n.textContent=(p+1)+' / '+SLEEP.length; a.disabled=p===0; b.disabled=p===SLEEP.length-1; read(); };
    a.onclick=()=>{ sfx.tap(); p--; show(); }; b.onclick=()=>{ sfx.tap(); p++; show(); }; r.onclick=read;
    row.append(a, n, b, r); c.append(pic, tx, row); area.appendChild(c); show();
  }

  /* ---------- vào trò chơi ---------- */
  return function(stage){
    const on=(k, fn)=>a=>{ Talk.lifeTab=k; return fn(a); };   // KN1: câu gợi ý hỏi con theo đúng tab vừa chơi
    const end=tabbed(stage, [
      [tr('🦷 Thứ tự','🦷 Steps'), on('seq', lifeSequence)],
      [tr('😊 Cảm xúc','😊 Feelings'), on('feel', lifeFeelings)],
      [tr('🌬️ Thở','🌬️ Breathe'), on('breath', lifeBreath)],
      [tr('✅ Nên hay không nên','✅ Good or not'), on('', lifeDoDont)],
      [tr('🚦 An toàn','🚦 Safety'), on('safe', lifeSafety)],
      [tr('🏠 Trong nhà','🏠 At home'), on('safe', a=>HomeSafe.tab(a))],
      [tr('🤝 Cùng giải quyết','🤝 Solve it'), on('solve', lifeSolve)],
      [tr('😴 Vì sao cần ngủ','😴 Why we sleep'), on('', lifeSleep)],
      [tr('🌐 An toàn trên mạng','🌐 Safe online'), on('', a=>NetSafe.tab(a))]
    ]);
    stage.querySelectorAll('.tab')[2].dataset.life='breath'; stage.querySelector('.tabs').classList.add('life-tabs'); return end;
  };
})();
GAMES.life = {ic:'🧼', vi:'Kỹ năng sống', en:'Life skills', bg:'#29b6f6', start:startLife};
