'use strict';
/* =========================================================
   ĐỒNG HỒ & TIỀN: xem giờ, chỉnh giờ, nhận biết tiền, đi chợ
   Mọi hàm phụ nằm trong IIFE; chỉ lộ ra startClockMoney và GAMES.clock.
   Tờ tiền chỉ là hình chữ nhật cách điệu (màu gần giống tiền thật), không mô phỏng tiền thật.
   ========================================================= */
(function(){
  const lv = () => (typeof levelNum==='function' ? levelNum() : 0);

  /* ---------- đọc số thành chữ (đến 999.999) ---------- */
  const VU=['không','một','hai','ba','bốn','năm','sáu','bảy','tám','chín'];
  function vi3(n, full){
    const h=Math.floor(n/100), t=Math.floor(n/10)%10, u=n%10, w=[];
    if(h || full) w.push(VU[h]+' trăm');
    if(t===0){ if(u){ if(h || full) w.push('linh'); w.push(VU[u]); } }
    else if(t===1){ w.push('mười'); if(u) w.push(u===5 ? 'lăm' : VU[u]); }
    else { w.push(VU[t]+' mươi'); if(u) w.push(u===1 ? 'mốt' : u===4 ? 'tư' : u===5 ? 'lăm' : VU[u]); }
    return w.join(' ');
  }
  function viNum(n){
    if(!n) return 'không';
    const k=Math.floor(n/1000), r=n%1000, w=[];
    if(k) w.push(vi3(k,false)+' nghìn');
    if(r) w.push(vi3(r, k>0));
    return w.join(' ');
  }
  const EU=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
  const ET=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
  const en2 = n => n<20 ? EU[n] : ET[Math.floor(n/10)]+(n%10 ? '-'+EU[n%10] : '');
  function en3(n){ const h=Math.floor(n/100), r=n%100, w=[]; if(h) w.push(EU[h]+' hundred'); if(r) w.push(en2(r)); return w.join(' '); }
  function enNum(n){
    if(!n) return 'zero';
    const k=Math.floor(n/1000), r=n%1000, w=[];
    if(k) w.push(en3(k)+' thousand');
    if(r) w.push(en3(r));
    return w.join(' ');
  }
  const words = n => LANG==='en' ? enNum(n) : viNum(n);

  /* ---------- tiền ---------- */
  const money = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.')+'đ';            // 10.000đ
  const moneySay = n => tr(viNum(n)+' đồng', enNum(n)+' dong');                       // mười nghìn đồng
  const moneyShort = n => n%1000 ? money(n) : tr(`${n/1000} nghìn đồng`, `${n/1000} thousand dong`);
  /* màu gần giống tiền thật + hình trang trí đơn giản (không phải hình trên tiền thật) */
  const NOTE = {
    500:   ['#b0bec5','🐟'], 1000:  ['#c5e1a5','🐘'], 2000:  ['#d7b899','🌾'], 5000: ['#90caf9','⛵'],
    10000: ['#e6b45c','🌴'], 20000: ['#64a6e8','🌉'], 50000: ['#f29cc4','🌸'], 100000:['#8fd18f','🐢'],
    200000:['#e88a64','🦀'], 500000:['#62cfd3','🌺']
  };
  function denoms(){
    const l=lv();
    if(l<=0) return [1000,2000,5000,10000];
    if(l===1) return [1000,2000,5000,10000,20000,50000];
    if(l===2) return [500,1000,2000,5000,10000,20000,50000,100000];
    return [500,1000,2000,5000,10000,20000,50000,100000,200000,500000];
  }
  const noteHTML = (v, cls='') =>
    `<div class="cmnote ${cls}" style="--nc:${NOTE[v][0]}"><span class="cmnv">${money(v)}</span><span class="cmne">${NOTE[v][1]}</span></div>`;

  /* ---------- giờ ---------- */
  const pad = m => (m<10?'0':'')+m;
  function timeTxt(t){
    if(LANG==='en'){
      if(t.m===0) return `${t.h} o'clock`;
      if(t.m===30) return `half past ${t.h}`;
      if(t.m===15) return `quarter past ${t.h}`;
      return `${t.h}:${pad(t.m)}`;
    }
    return t.m===0 ? `${t.h} giờ` : t.m===30 ? `${t.h} giờ rưỡi` : `${t.h} giờ ${t.m} phút`;
  }
  function timeSay(t){
    if(LANG==='en'){
      if(t.m===0) return `${enNum(t.h)} o'clock`;
      if(t.m===30) return `half past ${enNum(t.h)}`;
      if(t.m===15) return `quarter past ${enNum(t.h)}`;
      return `${enNum(t.h)} ${t.m<10 ? 'oh '+enNum(t.m) : enNum(t.m)}`;
    }
    return t.m===0 ? `${viNum(t.h)} giờ` : t.m===30 ? `${viNum(t.h)} giờ rưỡi` : `${viNum(t.h)} giờ ${viNum(t.m)} phút`;
  }
  const FIVES=[0,5,10,15,20,25,30,35,40,45,50,55];
  function minutesFor(l){
    if(l<=0) return [0];
    if(l===1) return [0];   // bản V0: lớp 1 chỉ học giờ đúng
    if(l===2) return [0,15,30,45,0,15,30,45,...FIVES];      // phần lớn là giờ đúng/rưỡi/15/45
    return FIVES;
  }
  const pickTime = l => ({h:randInt(1,12), m:pick(minutesFor(l))});
  const tkey = t => t.h+':'+pad(t.m);
  const hourAngle = t => (t.h%12)*30 + t.m*0.5;

  /* ---------- vẽ đồng hồ SVG ---------- */
  const NUMC=['#e53935','#fb8c00','#fdd835','#43a047','#00acc1','#1e88e5','#5e35b1','#d81b60','#f4511e','#7cb342','#039be5','#8e24aa'];
  function makeClock(){
    let s='<svg class="cmclock" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">';
    s+='<circle cx="100" cy="100" r="98" fill="#ff8a65"/><circle cx="100" cy="100" r="91" fill="#ffe082"/><circle cx="100" cy="100" r="86" fill="#fffdf5"/>';
    for(let i=0;i<60;i++){
      const a=i*Math.PI/30, big=i%5===0, r1=84, r2=big?75:80;
      s+=`<line x1="${(100+r1*Math.sin(a)).toFixed(1)}" y1="${(100-r1*Math.cos(a)).toFixed(1)}" x2="${(100+r2*Math.sin(a)).toFixed(1)}" y2="${(100-r2*Math.cos(a)).toFixed(1)}" stroke="${big?'#5d4037':'#bcaaa4'}" stroke-width="${big?3:1.5}" stroke-linecap="round"/>`;
    }
    for(let n=1;n<=12;n++){
      const a=n*Math.PI/6;
      s+=`<text x="${(100+63*Math.sin(a)).toFixed(1)}" y="${(100-63*Math.cos(a)).toFixed(1)}" dy="0.36em" text-anchor="middle" font-size="22" fill="${NUMC[n-1]}" stroke="#fff" stroke-width="0.6">${n}</text>`;
    }
    s+='<g class="cmhand cmhh"><line x1="100" y1="112" x2="100" y2="54" stroke="#e53935" stroke-width="9" stroke-linecap="round"/><line class="cmhit" x1="100" y1="100" x2="100" y2="50" stroke="transparent" stroke-width="30"/></g>';
    s+='<g class="cmhand cmmh"><line x1="100" y1="116" x2="100" y2="22" stroke="#1e88e5" stroke-width="5.5" stroke-linecap="round"/><line class="cmhit" x1="100" y1="100" x2="100" y2="18" stroke="transparent" stroke-width="26"/></g>';
    s+='<circle cx="100" cy="100" r="7" fill="#37474f"/><circle cx="100" cy="100" r="3" fill="#ffd54f"/></svg>';
    const box=el('div','cmclockbox',s), svg=box.firstChild;
    const hh=svg.querySelector('.cmhh'), mh=svg.querySelector('.cmmh');
    const rot=(g,a)=>g.setAttribute('transform',`rotate(${a} 100 100)`);
    return {box, svg, hh, mh, setHour:a=>rot(hh,a), setMin:a=>rot(mh,a), set(t){ rot(hh,hourAngle(t)); rot(mh,t.m*6); }};
  }
  const legend = () => el('div','cmlegend',
    `<span><i style="background:#e53935"></i>${tr('Kim ngắn: giờ','Short hand: hour')}</span><span><i style="background:#1e88e5"></i>${tr('Kim dài: phút','Long hand: minutes')}</span>`);

  /* =========================================================
     1. XEM GIỜ
     ========================================================= */
  function readClock(area){
    area.classList.add('cmarea');
    const l=lv(), n = l<=0 ? 3 : 4;
    quiz(area, {
      choiceClass:'choice wide cmtime',
      pickTarget: () => pickTime(l),
      key: t => 't'+tkey(t), label: t => timeTxt(t), emo: () => '🕐',
      options: t => {
        const m=new Map([[tkey(t),t]]), mins=minutesFor(l);
        const add = x => { if(x.h>=1 && x.h<=12 && mins.includes(x.m) && !m.has(tkey(x))) m.set(tkey(x),x); };
        const cand=[{h:t.h%12+1, m:t.m}, {h:(t.h+10)%12+1, m:t.m}, {h:t.m/5||12, m:(t.h%12)*5}, {h:t.h, m:pick(mins)}, {h:t.h, m:(t.m+30)%60}];
        if(t.m) add(cand[1]);                      // lỗi hay gặp: đọc nhầm sang giờ kế bên
        shuffle(cand).forEach(c=>{ if(m.size<n) add(c); });
        let guard=0; while(m.size<n && guard++<60) add(pickTime(l));
        return shuffle([...m.values()]);
      },
      same: (o,t) => o.h===t.h && o.m===t.m,
      renderChoice: o => timeTxt(o),
      renderPrompt: (box, t) => {
        const c=makeClock(); c.set(t); c.svg.classList.add('ro');
        const side=el('div','cmside');
        side.append(el('div','ask',tr('Mấy giờ rồi?','What time is it?')), legend());
        box.append(c.box, side);
      },
      askText: () => tr('Mấy giờ rồi?','What time is it?'),
      rightText: t => [praise(), tr(`Bây giờ là ${timeSay(t)}.`, `It is ${timeSay(t)}.`)],
      wrongText: (o, t) => t.m===0
        ? tr('Chưa đúng rồi. Kim ngắn chỉ giờ, bé nhìn kim ngắn nhé!', 'Not quite. The short hand shows the hour!')
        : tr('Chưa đúng rồi. Kim ngắn chỉ giờ, kim dài chỉ phút. Bé nhìn lại nhé!', 'Not quite. The short hand shows the hour, the long hand shows the minutes!')
    });
  }

  /* =========================================================
     2. CHỈNH GIỜ (kéo kim)
     ========================================================= */
  function setClock(area){
    area.classList.add('cmarea');
    const l=lv(), snap = l<=0 ? 30 : 5, tol = l<=0 ? 16 : 12;
    const wrap=el('div','cmset'), side=el('div','cmside');
    const target=el('div','cmtarget'), done=el('button','cmbtn',tr('✅ Xong','✅ Done')), rep=el('button','repeat','🔊');
    const c=makeClock();
    side.append(target, legend(), done);
    wrap.append(c.box, side); area.append(wrap, rep);
    const trk=area.__trk=Reward.tracker(area, 6);
    let t, curM=0, curH=0, drag=null, busy=false;

    function round(){
      busy=false;
      let tries=0, nt;
      do{ nt=pickTime(l); }while(t && tkey(nt)===tkey(t) && ++tries<20);
      t=nt;
      const start = (t.h===12 && t.m===0) ? {h:6, m:0} : {h:12, m:0};
      curM=start.m; curH=hourAngle(start); c.setMin(curM*6); c.setHour(curH);
      target.innerHTML=`🎯 ${timeTxt(t)}`; animateOnce(target,'pulse1');
      later(ask, 300);
    }
    const ask = () => say(tr(`Bé hãy chỉnh đồng hồ thành ${timeSay(t)}.`, `Set the clock to ${timeSay(t)}.`));
    rep.onclick=()=>{ animateOnce(rep,'pulse1'); ask(); };

    const adiff=(a,b)=>{ const d=Math.abs(a-b)%360; return d>180 ? 360-d : d; };
    function polar(e){
      const r=c.svg.getBoundingClientRect(), dx=e.clientX-(r.left+r.width/2), dy=e.clientY-(r.top+r.height/2);
      return {a:(Math.atan2(dx,-dy)*180/Math.PI+360)%360, d:Math.hypot(dx,dy)/(r.width/2)};
    }
    function moveTo(e){
      const p=polar(e);
      if(drag==='m'){
        const m=Math.round(p.a/6/snap)*snap%60;
        if(m!==curM){ curM=m; c.setMin(m*6); tone(1200,0.03,'sine',0,0.06); }
      } else {
        const a=Math.round(p.a/2.5)*2.5%360;
        if(a!==curH){ if(Math.floor(a/30)!==Math.floor(curH/30)) tone(700,0.04,'triangle',0,0.08); curH=a; c.setHour(a); }
      }
    }
    c.svg.addEventListener('pointerdown', e=>{
      if(busy) return;
      e.preventDefault();
      const p=polar(e); if(p.d>1.08) return;
      // chọn kim gần chỗ chạm nhất; hai kim chồng lên nhau thì chạm gần tâm = kim ngắn, xa tâm = kim dài
      const dm=adiff(p.a,curM*6), dh=adiff(p.a,curH);
      drag = (dm<25 && dh<25) || Math.abs(dm-dh)<15 ? (p.d>0.62?'m':'h') : (dm<dh?'m':'h');
      try{ c.svg.setPointerCapture(e.pointerId); }catch(_){}
      (drag==='m'?c.mh:c.hh).classList.add('on');
      moveTo(e);
    });
    c.svg.addEventListener('pointermove', e=>{ if(drag) moveTo(e); });
    const end=()=>{ if(!drag) return; c.mh.classList.remove('on'); c.hh.classList.remove('on'); drag=null; };
    c.svg.addEventListener('pointerup', end); c.svg.addEventListener('pointercancel', end);

    done.onclick=()=>{
      if(busy) return;
      sfx.tap();
      const okM = curM===t.m, okH = adiff(curH, hourAngle(t))<=tol;
      if(okM && okH){
        busy=true; sfx.good(); addStar(); burstAt(c.box, 16);
        c.set(t); track(true, 's'+tkey(t), timeTxt(t), '🕐');
        afterSay([praise(), tr(`Đồng hồ chỉ ${timeSay(t)}.`, `The clock shows ${timeSay(t)}.`)], ()=>later(()=>trk.step(round), 700));
        return;
      }
      sfx.tap(); animateOnce(c.box,'shake1');
      track(false, 's'+tkey(t), timeTxt(t), '🕐');
      const h2=t.h%12+1, mNum=t.m===0 ? 12 : t.m/5;
      if(!okM){
        say(Number.isInteger(mNum)
          ? tr(`Kim dài chưa đúng. Kim dài phải chỉ vào số ${viNum(mNum)}.`, `Check the long hand. It should point to ${enNum(mNum)}.`)
          : tr('Kim dài chưa đúng. Bé thử lại nhé!', 'Check the long hand. Try again!'));
      } else if(t.m===0){
        say(tr(`Kim ngắn chưa đúng. Kim ngắn phải chỉ vào số ${viNum(t.h)}.`, `Check the short hand. It should point to ${enNum(t.h)}.`));
      } else if(t.m===30){
        say(tr(`Kim ngắn chưa đúng. Kim ngắn nằm giữa số ${viNum(t.h)} và số ${viNum(h2)}.`, `Check the short hand. It should be halfway between ${enNum(t.h)} and ${enNum(h2)}.`));
      } else {
        say(tr(`Kim ngắn chưa đúng. Kim ngắn nằm sau số ${viNum(t.h)}, trước số ${viNum(h2)}.`, `Check the short hand. It should be just after ${enNum(t.h)}, before ${enNum(h2)}.`));
      }
    };
    round();
  }

  /* =========================================================
     3. NHẬN BIẾT TIỀN
     ========================================================= */
  function knowMoney(area){
    area.classList.add('cmarea');
    const D=denoms(), n = lv()<=0 ? 3 : 4;
    quiz(area, {
      choiceClass:'choice cmch',
      pickTarget: () => ({type:pick(['pick','value']), v:pick(D)}),
      key: t => 'n'+t.v, label: t => money(t.v), emo: () => '💵',
      options: t => pickOptions(D, t.v, n).map(v=>({v, type:t.type})),
      same: (o,t) => o.v===t.v,
      renderChoice: o => o.type==='pick' ? noteHTML(o.v) : `<span class="cmval">${money(o.v)}</span>`,
      renderPrompt: (box, t) => {
        if(t.type==='pick') box.append(el('div','hint','💵'), el('div','ask',tr(`Tờ nào là ${moneyShort(t.v)}?`, `Which note is ${moneyShort(t.v)}?`)));
        else box.append(el('div','cmbignote',noteHTML(t.v,'big')), el('div','ask',tr('Tờ này bao nhiêu tiền?','How much is this note?')));
      },
      askText: t => t.type==='pick'
        ? tr(`Tờ nào là ${moneySay(t.v)}?`, `Which note is ${moneySay(t.v)}?`)
        : tr('Tờ này bao nhiêu tiền?', 'How much is this note?'),
      rightText: t => [praise(), tr(`Đây là tờ ${moneySay(t.v)}.`, `This is ${moneySay(t.v)}.`)],
      wrongText: (o, t) => t.type==='pick'
        ? tr(`Đây là tờ ${moneySay(o.v)}. Bé thử lại nhé!`, `That is ${moneySay(o.v)}. Try again!`)
        : tr('Chưa đúng rồi. Bé đọc số trên tờ tiền nhé!', 'Not quite. Read the number on the note!')
    });
  }

  /* =========================================================
     4. ĐI CHỢ
     ========================================================= */
  /* [emoji, tên Việt, tên Anh, bậc giá] */
  const ITEMS = [
    ['🍬','cái kẹo','a candy',1],['🍎','quả táo','an apple',1],['🥚','quả trứng','an egg',1],['🍌','nải chuối','some bananas',1],
    ['✏️','cây bút chì','a pencil',1],['🎈','quả bóng bay','a balloon',1],['🍦','cây kem','an ice cream',1],['🥖','ổ bánh mì','a loaf of bread',1],
    ['🥛','hộp sữa','a carton of milk',1],['📒','quyển vở','a notebook',1],
    ['🍉','quả dưa hấu','a watermelon',2],['⚽','quả bóng','a ball',2],['🧸','con gấu bông','a teddy bear',2],['🚗','ô tô đồ chơi','a toy car',2],
    ['🍕','cái bánh pizza','a pizza',2],['🌻','bó hoa','a bunch of flowers',2],
    ['👕','cái áo phông','a T-shirt',3],['👟','đôi giày','a pair of shoes',3],['🎒','cái cặp sách','a school bag',3],['📚','bộ sách','a set of books',3],
    ['⌚','cái đồng hồ','a watch',3],['🎸','cây đàn ghi-ta','a guitar',3]
  ];
  function shopSetup(){
    const l=lv();
    if(l<=0) return {price:()=>1000*randInt(1,10), tray:[1000,2000,5000,10000]};
    if(l===1) return {price:()=>1000*randInt(2,20), tray:[1000,2000,5000,10000,20000]};
    if(l===2) return {price:()=>1000*randInt(5,50), tray:[1000,2000,5000,10000,20000,50000]};
    if(l===3) return {price:()=>1000*randInt(10,100), tray:[1000,2000,5000,10000,20000,50000,100000]};
    return {price:()=>500*randInt(20,200), tray:[500,1000,2000,5000,10000,20000,50000,100000]};
  }
  function payMode(area){
    area.classList.add('cmarea','cmshoparea');
    const l=lv(), S=shopSetup();
    const shop=el('div','cmshop'), item=el('div','cmitem'), paid=el('div','cmpaid');
    const totalEl=el('div','cmtotal'), chips=el('div','cmchips'), btns=el('div','cmrow');
    const undo=el('button','cmbtn alt',tr('↩️ Bỏ bớt','↩️ Undo')), pay=el('button','cmbtn',tr('✅ Trả tiền','✅ Pay'));
    const tray=el('div','cmtray'), change=el('div','cmchange'), rep=el('button','repeat','🔊');
    btns.append(undo, pay); paid.append(totalEl, chips, btns); shop.append(item, paid);
    area.append(shop, tray, change, rep);
    const trk=area.__trk=Reward.tracker(area, 6);
    let it, price, given=[], busy=false;
    const total = () => given.reduce((a,b)=>a+b,0);
    const itName = () => LANG==='en' ? it[2] : it[1];

    function showTotal(){
      totalEl.innerHTML=`${tr('Bé đưa','You pay')}: <b>${money(total())}</b>`;
      chips.innerHTML = given.length ? given.map(v=>noteHTML(v,'mini')).join('') : `<span class="cmempty">${tr('Chạm vào tờ tiền bên dưới 👇','Tap the notes below 👇')}</span>`;
    }
    S.tray.forEach(v=>{
      const b=el('button','cmnotebtn',noteHTML(v));
      b.onclick=()=>{
        if(busy) return;
        if(given.length>=30){ sfx.tap(); return; }
        given.push(v); sfx.pop(); animateOnce(b,'tapjump'); showTotal();
        say(moneySay(total())+'.');
      };
      tray.appendChild(b);
    });
    undo.onclick=()=>{ if(busy || !given.length) return; given.pop(); sfx.flip(); showTotal(); };

    function ask(){ say(tr(`${it[1][0].toUpperCase()+it[1].slice(1)} giá ${moneySay(price)}. Bé trả tiền nhé!`, `${it[2][0].toUpperCase()+it[2].slice(1)} costs ${moneySay(price)}. Please pay!`)); }
    const repAsk = fn => { rep.onclick=()=>{ animateOnce(rep,'pulse1'); fn(); }; };

    function round(){
      busy=false; repAsk(ask); given=[]; change.innerHTML=''; change.hidden=true; tray.hidden=false; btns.hidden=false;
      const old=price;
      do{ price=S.price(); }while(price===old);
      const tier = price<=10000 ? 1 : price<=30000 ? 2 : 3;
      it = pick(ITEMS.filter(x=>x[3]===tier));
      item.innerHTML=`<div class="cmemo a-jelly">${it[0]}</div><div class="cmname">${itName()}</div><div class="cmtag">🏷️ ${money(price)}</div>`;
      animateOnce(item,'tapjump');
      showTotal();
      later(ask, 350);
    }
    function win(text){
      busy=true; sfx.good(); addStar(); burstAt(item, 16);
      track(true, 'pay', tr('Trả tiền','Paying'), '🛒');
      afterSay(text, ()=>later(()=>trk.step(round), 700));
    }
    pay.onclick=()=>{
      if(busy) return;
      const s=total();
      if(!s){ sfx.tap(); say(tr('Bé chạm vào tờ tiền để trả nhé!','Tap the notes to pay!')); return; }
      if(s===price){ win([praise(), tr(`Bé trả đúng ${moneySay(price)}.`, `You paid exactly ${moneySay(price)}.`)]); return; }
      if(s<price){
        sfx.tap(); track(false, 'pay', tr('Trả tiền','Paying'), '🛒');
        say(tr(`Chưa đủ tiền rồi. Còn thiếu ${moneySay(price-s)} nữa.`, `Not enough yet. You need ${moneySay(price-s)} more.`));
        return;
      }
      // trả nhiều hơn giá
      if(l<2){
        sfx.boing();
        say(tr(`Ôi, nhiều quá rồi! Chỉ cần ${moneySay(price)} thôi. Bé bỏ bớt tiền nhé!`, `Oops, that is too much! It only costs ${moneySay(price)}. Take some back!`));
        return;
      }
      askChange(s);
    };
    function askChange(s){
      busy=true; tray.hidden=true; btns.hidden=true; change.hidden=false; change.innerHTML='';
      const ch=s-price, step = (ch%1000 || price%1000) ? 500 : 1000;
      const set=new Set([ch]);
      [ch+step, ch-step, ch+2*step, ch*2, ch-2*step, ch+5*step].forEach(v=>{ if(set.size<4 && v>0) set.add(v); });
      const q=el('div','cmchq',`💰 ${money(s)} − ${money(price)} = ?`);
      const cs=el('div','choices');
      const sayQ = () => say(tr(`Bé đưa ${moneySay(s)}. Cô bán hàng trả lại bé bao nhiêu tiền thừa?`, `You gave ${moneySay(s)}. How much change do you get back?`));
      shuffle([...set]).forEach((v,i)=>{
        const b=el('button','choice wide',money(v)); b.style.animationDelay=(i*0.09)+'s';
        b.onclick=()=>{
          if(change.dataset.done) return;
          if(v===ch){
            change.dataset.done='1'; b.classList.add('right');
            win([praise(), tr(`Tiền thừa là ${moneySay(ch)}.`, `Your change is ${moneySay(ch)}.`)]);
          } else {
            b.classList.add('soft'); sfx.tap(); track(false, 'change', tr('Tiền thừa','Change'), '💰');
            say(tr(`Chưa đúng rồi. Bé lấy ${moneySay(s)} trừ ${moneySay(price)} nhé!`, `Not quite. Take ${moneySay(price)} away from ${moneySay(s)}!`));
            setTimeout(()=>b.classList.remove('soft'), 600);
          }
        };
        cs.appendChild(b);
      });
      delete change.dataset.done;
      change.append(el('div','cmchtitle',tr('Tiền thừa là bao nhiêu?','How much change?')), q, cs);
      repAsk(sayQ);
      sfx.boing();
      afterSay(tr('Bé đưa nhiều hơn giá tiền rồi.','You gave more than the price.'), sayQ);
    }
    round();
  }

  /* =========================================================
     TR1 (bản 355): thêm 4 kiểu đi chợ – trả lại tiền thừa (đếm thêm), so giá, đi dã ngoại, cần hay muốn.
     Lớp chỉ chọn kiểu mặc định; bé đổi bằng hàng nút trên cùng, nhớ theo bé (shopMode). Không có ví, không số dư. Lời: CHỜ DUYỆT
     ========================================================= */
  const SHOP_TALK = {   // câu gợi chuyện cho bố mẹ ở màn rương
    change:[['Lần tới đi chợ, con giúp bố mẹ đếm tiền thừa nhé?','Will you help count the change next time we shop?']],
    cmp:[['Ở nhà mình, món nào đắt, món nào rẻ? Vì sao con nghĩ vậy?','What costs a lot at home, and what is cheap? Why do you think so?']],
    picnic:[['Nếu nhà mình đi dã ngoại thật, con muốn mang gì trước tiên? Vì sao?','If we really went on a picnic, what would you pack first? Why?']],
    need:[['Hôm nay con có muốn món gì không? Món đó là cần hay muốn?','Is there anything you would like today? Is it a need or a want?']]
  };
  /* giá và tờ tiền đưa ra; tiền thừa luôn xếp được bằng các tờ trong khay */
  function changeTask(l){ const s=pick(l<=1 ? [10000] : l===2 ? [10000,20000] : l===3 ? [20000,50000] : [50000,100000]), step=s<=20000 ? 1000 : 5000; return {s, price:step*randInt(Math.max(1, s/step-(s<=20000 ? 9 : 8)), s/step-1), tray:s<=20000 ? [1000,2000,5000,10000] : [1000,2000,5000,10000,20000,50000].filter(v=>v>=5000 && v<s)}; }
  const itemFor = price => pick(ITEMS.filter(x=>x[3]===(price<=10000 ? 1 : price<=30000 ? 2 : 3)));
  const Cap = t => t[0].toUpperCase()+t.slice(1);
  /* nền chung: thẻ trên, khay dưới, nút đọc lại, 5 lượt thì mở rương */
  function modeBase(area, kind, len){ area.classList.add('cmarea','cmshoparea'); const trk=area.__trk=Reward.tracker(area, len||5), rep=el('button','repeat','🔊'), o={trk, busy:false, ask:()=>{}, rep, say:null};
    rep.onclick=()=>{ animateOnce(rep,'pulse1'); o.ask(); };
    o.win=(node, text, next)=>{ o.busy=true; sfx.good(); addStar(); burstAt(node, 14); track(true, 'shop-'+kind, {change:tr('Tiền thừa','Change'), cmp:tr('So giá','Comparing prices'), picnic:tr('Đi dã ngoại','Picnic'), need:tr('Cần hay muốn','Need or want')}[kind], '🛒'); if(typeof Talk==='object') Talk.now={game:'clock', q:pick(SHOP_TALK[kind])}; afterSay(text, ()=>later(()=>trk.step(next), 700)); };
    return o; }

  /* trả lại tiền thừa: đếm thêm từ giá lên tới số tiền đã đưa */
  function changeMode(area){
    const o=modeBase(area,'change'), top=el('div','cmshop'), item=el('div','cmitem'), box=el('div','cmpaid'), line=el('div','cmcount'), got=el('div','cmchips'), undo=el('button','cmbtn alt',tr('↩️ Bỏ bớt','↩️ Undo')), tray=el('div','cmtray');
    box.append(line, got, undo); top.append(item, box); area.append(top, tray, o.rep); let T, it, given=[]; const sum=()=>given.reduce((a,b)=>a+b,0);
    const show=()=>{ let c=T.price; line.innerHTML=`<span class="cmstep">${money(c)}</span>`+given.map(v=>`<i>→</i><span class="cmstep on">${money(c+=v)}</span>`).join('')+(c<T.s ? `<i>→</i><span class="cmstep goal">${money(T.s)}</span>` : ''); got.innerHTML=given.length ? `<b class="cmback">${tr('Trả lại','Change')}: ${money(sum())}</b>`+given.map(v=>noteHTML(v,'mini')).join('') : `<span class="cmempty">${tr('Chạm tờ tiền để đếm thêm','Tap notes to count up')} 👇</span>`; undo.disabled=!given.length; };
    undo.onclick=()=>{ if(o.busy || !given.length) return; given.pop(); sfx.flip(); show(); };
    o.ask=()=>say(tr(`${Cap(it[1])} giá ${moneySay(T.price)}. Con đưa ${moneySay(T.s)}. Mình đếm thêm từ ${moneySay(T.price)} tới ${moneySay(T.s)} nhé!`, `${Cap(it[2])} costs ${moneySay(T.price)}. You gave ${moneySay(T.s)}. Count up from the price!`));
    function round(){ const old=T; do{ T=changeTask(lv()); }while(old && old.price===T.price && old.s===T.s); it=itemFor(T.price); given=[]; o.busy=false; item.innerHTML=`<div class="cmemo a-jelly">${it[0]}</div><div class="cmtag">🏷️ ${money(T.price)}</div><div class="cmgive">${tr('Con đưa','You gave')} ${noteHTML(T.s,'mini')}</div>`; tray.innerHTML='';
      T.tray.forEach(v=>{ const b=el('button','cmnotebtn',noteHTML(v)); b.onclick=()=>{ if(o.busy) return; if(T.price+sum()+v>T.s){ sfx.boing(); say(tr(`Thêm tờ này thì quá ${moneySay(T.s)} rồi. Con chọn tờ nhỏ hơn nhé!`, `That goes past ${moneySay(T.s)}. Try a smaller note!`)); return; } given.push(v); sfx.pop(); animateOnce(b,'tapjump'); show(); if(T.price+sum()===T.s) o.win(box, [praise(), tr(`Tiền thừa là ${moneySay(sum())}.`, `The change is ${moneySay(sum())}.`)], round); else say(moneySay(T.price+sum())+'.'); }; tray.appendChild(b); });
      show(); later(o.ask, 350); }
    area.__cm={T:()=>T, sum}; round(); }

  /* so giá: chạm món rẻ hơn hay đắt hơn */
  function cmpMode(area){
    const o=modeBase(area,'cmp'), q=el('div','ask cmq'), row=el('div','cmpair'); area.append(q, row, o.rep); let less, P;
    function round(){ o.busy=false; less=Math.random()<.5; const S=shopSetup(); let a=S.price(), b; do{ b=S.price(); }while(b===a); let x=itemFor(a), y; do{ y=itemFor(b); }while(y===x); P=[[x,a],[y,b]]; q.textContent=less ? tr('Món nào rẻ hơn?','Which one is cheaper?') : tr('Món nào đắt hơn?','Which one costs more?'); row.innerHTML='';
      P.forEach(([it,p],i)=>{ const c=el('button','cmitem cmpick',`<div class="cmemo">${it[0]}</div><div class="cmname">${LANG==='en' ? it[2] : it[1]}</div><div class="cmtag">🏷️ ${money(p)}</div>`); c.onclick=()=>{ if(o.busy) return; const other=P[1-i][1]; if((p<other)===less){ c.classList.add('ok'); o.win(c, [praise(), tr(`${money(p).replace('đ','')} đồng ${less ? 'ít hơn' : 'nhiều hơn'} ${money(other).replace('đ','')} đồng.`, `${moneySay(p)} is ${less ? 'less' : 'more'} than ${moneySay(other)}.`)], round); } else { sfx.tap(); animateOnce(c,'tapjump'); say(tr(`Món này ${moneySay(p)}, món kia ${moneySay(other)}. Con so lại hai số nhé!`, `This one is ${moneySay(p)}, the other is ${moneySay(other)}. Compare again!`)); } }; row.appendChild(c); });
      later(o.ask, 350); }
    o.ask=()=>say(q.textContent); area.__cm={less:()=>less, P:()=>P}; round(); }

  /* đi dã ngoại: số tiền cho trước, không có đáp án duy nhất. t: food · drink · fun */
  const PICNIC = [['🥖','bánh mì','bread',10000,'food'],['🥚','trứng luộc','boiled eggs',8000,'food'],['🍌','nải chuối','bananas',15000,'food'],['🍉','dưa hấu','watermelon',25000,'food'],['🍙','cơm nắm','rice balls',12000,'food'],['🍪','bánh quy','biscuits',9000,'food'],['💧','nước uống','water',6000,'drink'],['🥛','sữa','milk',14000,'drink'],['🍊','nước cam','orange juice',18000,'drink'],['🏸','bộ cầu lông','a badminton set',20000,'fun'],['⚽','quả bóng','a ball',30000,'fun'],['🎈','bóng bay','balloons',5000,'fun']];
  function picnicMode(area){
    const o=modeBase(area,'picnic',2), head=el('div','cmbud'), grid=el('div','cmgrid'), go=el('button','cmbtn',tr('🧺 Đi thôi!','🧺 Let\'s go!')); area.append(head, grid, go, o.rep); let B=0, bag=[]; const cost=()=>bag.reduce((a,i)=>a+PICNIC[i][3],0);
    const show=()=>{ const left=B-cost(); head.innerHTML=`<span class="cmbudt">${tr('Còn lại','Left')}: <b>${money(left)}</b> / ${money(B)}</span><span class="cmbar"><i style="width:${left/B*100}%"></i></span>`; [...grid.children].forEach((b,i)=>{ b.classList.toggle('in', bag.includes(i)); b.setAttribute('aria-pressed', bag.includes(i)); }); go.disabled=!bag.length; };
    o.ask=()=>say(tr(`Nhà mình đi dã ngoại. Con có ${moneySay(B)}. Con chọn đồ mang theo nhé!`, `We are going on a picnic. You have ${moneySay(B)}. Choose what to bring!`));
    function round(){ o.busy=false; bag=[]; B=lv()>=4 || B===50000 ? 100000 : 50000; if(lv()<4 && area.__cm && area.__cm.n++>0) B=50000; show(); later(o.ask, 350); }
    PICNIC.forEach((p,i)=>{ const b=el('button','cmpc',`<span class="cmpe">${p[0]}</span><b>${tr(p[1],p[2])}</b><small>${money(p[3])}</small><em>✓</em>`); b.onclick=()=>{ if(o.busy) return; if(bag.includes(i)){ bag=bag.filter(x=>x!==i); sfx.flip(); show(); return; } const left=B-cost(); if(p[3]>left){ sfx.boing(); say(tr(`Còn ${moneySay(left)}, chưa đủ mua ${p[1]}. Con bỏ bớt một món khác nhé!`, `You have ${moneySay(left)} left. Take something else out first!`)); return; } bag.push(i); sfx.pop(); animateOnce(b,'tapjump'); show(); say(tr(`${Cap(p[1])}. Còn ${moneySay(B-cost())}.`, `${Cap(p[2])}. ${Cap(moneySay(B-cost()))} left.`)); }; grid.appendChild(b); });
    go.onclick=()=>{ if(o.busy || !bag.length) return; const T=new Set(bag.map(i=>PICNIC[i][4])), left=B-cost(), tip=!T.has('drink') ? tr('Lần tới mình nhớ mang thêm nước uống nhé.','Next time let\'s bring something to drink too.') : !T.has('food') ? tr('Lần tới mình nhớ mang thêm đồ ăn nhé.','Next time let\'s bring some food too.') : tr('Có đồ ăn, có nước uống, cả nhà đi vui nhé!','Food and drinks are packed. Have fun!'); o.win(go, [tr(`Con đã chọn ${bag.length} món, còn lại ${moneySay(left)}.`, `You chose ${bag.length} things and have ${moneySay(left)} left.`), tip], round); };
    area.__cm={n:0, B:()=>B, cost, bag:()=>bag.length}; round(); }

  /* cần hay muốn. k: n cần · w muốn · a tuỳ lúc (nhận cả hai giỏ) */
  const NEEDS = [['💧','nước uống','water','n','Ngày nào mình cũng cần uống nước.','We need water every day.'],['🍚','cơm','rice','n','Ăn cơm thì mình mới có sức.','Food gives us energy.'],['🧥','áo ấm mùa đông','a warm coat','n','Trời lạnh thì mình cần áo ấm.','We need a coat when it is cold.'],['💊','thuốc khi ốm','medicine when ill','n','Ốm thì mình cần thuốc, bố mẹ cho uống.','When ill we need medicine from a grown-up.'],['📒','vở đi học','a school notebook','n','Đi học thì mình cần vở.','We need notebooks for school.'],['🏠','nhà để ở','a home','n','Ai cũng cần một chỗ ở.','Everyone needs a home.'],
    ['🧸','đồ chơi mới','a new toy','w','Đồ chơi mới thì vui, nhưng chưa có cũng không sao.','A new toy is fun, but we are fine without it.'],['🍬','kẹo','sweets','w','Kẹo thì ngon, nhưng mình không cần ăn hằng ngày.','Sweets are tasty, but not needed.'],['🎮','máy chơi game','a game console','w','Máy chơi game là món mình muốn.','A game console is a want.'],['🎈','bóng bay','a balloon','w','Bóng bay là để cho vui.','A balloon is just for fun.'],['🍦','kem','ice cream','w','Kem mát và ngon, nhưng không phải món cần.','Ice cream is a treat.'],['💍','nhẫn đồ chơi','a toy ring','w','Nhẫn đồ chơi là để làm đẹp cho vui.','A toy ring is just for fun.'],
    ['👟','giày mới khi giày cũ còn vừa','new shoes when old ones still fit','a'],['🚲','xe đạp','a bicycle','a'],['🎒','cặp mới khi cặp cũ còn tốt','a new bag when the old one is fine','a'],['📚','thêm một quyển truyện','one more story book','a']];
  function needMode(area){
    const o=modeBase(area,'need',6), q=el('div','ask cmq',tr('Món này là cần hay muốn?','Is this a need or a want?')), spot=el('div','cmspot'), row=el('div','cmbask'); area.append(q, spot, row, o.rep); let bagN=[], C=null, card=null;
    const deck=()=>{ const A=k=>shuffle(NEEDS.filter(x=>x[3]===k)); return shuffle(lv()>=3 ? [...A('n').slice(0,2),...A('w').slice(0,2),...A('a').slice(0,2)] : [...A('n').slice(0,3),...A('w').slice(0,3)]); };
    const put=k=>{ if(o.busy) return; const nm=Cap(tr(C[1],C[2])); if(C[3]==='a'){ fly(k); o.win(card, tr(`${nm} thì tuỳ lúc nhé, con hỏi bố mẹ xem.`, `${nm}: it depends. Ask your grown-up!`), round); } else if(C[3]===k){ fly(k); o.win(card, [praise(), tr(C[4],C[5])], round); } else { back(); sfx.tap(); say([tr(C[4],C[5]), tr('Con nghĩ thêm nhé!','Think again!')]); } };
    const fly=k=>{ card.style.transform=''; card.classList.add('sm'); card.locked=true; row.querySelector('[data-k="'+k+'"] .cmin').appendChild(card); }, back=()=>{ card.style.transform=''; animateOnce(card,'tapjump'); };
    [['n','🧺',tr('Cần','Need'),tr('phải có','must have')],['w','🎁',tr('Muốn','Want'),tr('có thì vui','nice to have')]].forEach(([k,e,v,s])=>{ const b=el('button','cmbk',`<span class="cmin"></span><span class="cmbe">${e}</span><b>${v}</b><small>${s}</small>`); b.dataset.k=k; b.onclick=()=>put(k); row.appendChild(b); });
    o.ask=()=>say(tr(`${Cap(C[1])}. Món này là cần hay muốn?`, `${Cap(C[2])}. Is it a need or a want?`));
    function round(){ o.busy=false; if(!bagN.length){ bagN=deck(); row.querySelectorAll('.cmin').forEach(x=>{ x.innerHTML=''; }); } C=bagN.pop(); spot.innerHTML=''; card=el('div','cmitem cmcard',`<div class="cmemo">${C[0]}</div><div class="cmname">${Cap(tr(C[1],C[2]))}</div>`); spot.appendChild(card);
      draggable(card, {onStart(){}, onMove(x,y){ if(!o.busy) card.style.transform=`translate(${x}px,${y}px)`; }, onDrop(x,y){ if(o.busy) return; const h=[...row.children].find(b=>{ const r=b.getBoundingClientRect(); return x>=r.left && x<=r.right && y>=r.top-30 && y<=r.bottom; }); if(h) put(h.dataset.k); else back(); }}); later(o.ask, 350); }
    area.__cm={C:()=>C, put}; round(); }

  const SHOP_MODES = [['pay','💵','Trả tiền','Pay',payMode],['change','💰','Tiền thừa','Change',changeMode],['cmp','⚖️','So giá','Compare',cmpMode],['picnic','🧺','Dã ngoại','Picnic',picnicMode],['need','🤔','Cần, muốn','Need, want',needMode]];
  const shopDefault = () => { const l=lv(); return l<=0 ? 'pay' : l===1 ? 'cmp' : l<=3 ? 'change' : 'picnic'; };
  function shopping(area){
    area.classList.add('cmhost'); const bar=el('div','cmmodes'), sub=el('div','area'); area.append(bar, sub); const saved=store.get('shopMode', null), cur=SHOP_MODES.some(m=>m[0]===saved) ? saved : shopDefault();
    const open=(m, user)=>{ if(user){ session++; stopSpeech(); sfx.tap(); store.set('shopMode', m[0]); } if(typeof Talk==='object') Talk.now=null; [...bar.children].forEach(b=>{ const on=b.dataset.m===m[0]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); sub.innerHTML=''; sub.className='area'; sub.__cm=null; m[4](sub); area.__trk=sub.__trk; };
    SHOP_MODES.forEach(m=>{ const b=el('button','cmmode',`<span>${m[1]}</span><b>${tr(m[2],m[3])}</b>`); b.dataset.m=m[0]; b.onclick=()=>open(m, true); bar.appendChild(b); }); open(SHOP_MODES.find(m=>m[0]===cur)); }
  window.__cmKit = {money, moneySay, noteHTML};   // cho js/jars.js
  window.__shop = {changeTask, shopDefault, NEEDS, PICNIC};

  /* ---------- màn chính ---------- */
  function startClockMoney(stage){
    const off=tabbed(stage, [
      [tr('🕐 Xem giờ','🕐 Read the clock'), readClock],
      [tr('🖐️ Chỉnh giờ','🖐️ Set the clock'), setClock],
      [tr('💵 Nhận biết tiền','💵 Know the money'), knowMoney],
      [tr('🛒 Đi chợ','🛒 Shopping'), shopping],
      [tr('🐷 Ba hũ','🐷 Three jars'), a=>Jars.open(a)],
      [tr('🍋 Hội chợ','🍋 Fair'), a=>Fair.open(a)]
    ]); const bar=stage.querySelector('.tabs'); if(bar) bar.classList.add('jr-tabs'); return off;
  }
  window.startClockMoney = startClockMoney;
  GAMES.clock = {ic:'🕐', vi:'Đồng hồ & tiền', en:'Clock & money', bg:'#ffa726', minLevel:1, start:startClockMoney, minutesFor};   /* MN0: xem giờ, tiền là bài lớp 1 */
})();
