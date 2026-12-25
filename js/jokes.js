'use strict';
/* =========================================================
   🎉 BẤT NGỜ VÀ TIẾNG CƯỜI
   - Surprise.pop(): câu bí ẩn ⭐ đúng ngay lần đầu thì một con vật nhảy ra reo một tiếng (không lời đọc, không chặn câu tiếp).
   - Surprise.chest(): mỗi lần mở rương một kiểu hoạt cảnh khác nhau (phần thưởng giữ nguyên luật cũ).
   - Jokes: ở màn rương, lớp 1–5 có nút "😄 Đố vui" – gấu đố một câu, bé chạm để nghe đáp án; nghe nữa hay bỏ qua tuỳ bé.
     Câu đố tự viết / câu đố dân gian quen thuộc; không lặp lại cho tới khi hết vòng. Lưu riêng từng bé ở store 'jokeSeen'.
   ========================================================= */
const Surprise = {
  ANIMALS: [['🐸','Ộp ộp!','Ribbit!'],['🐱','Meo meo!','Meow!'],['🐶','Gâu gâu!','Woof!'],['🐥','Chíp chíp!','Cheep!'],['🐵','Khẹc khẹc!','Ooh ooh!'],['🐷','Ụt ịt!','Oink!'],
            ['🦆','Cạp cạp!','Quack!'],['🐮','Ùm bò!','Moo!'],['🐰','Nhảy nào!','Hop hop!'],['🦄','Tèn ten!','Ta-da!'],['🐼','Hú hu!','Yoo-hoo!'],['🦊','Hê hê!','Hee hee!']],
  last: -1,
  /* con vật nhảy ra từ chỗ `node` (khung câu hỏi), tự biến mất sau ~1,6 giây */
  pop(node){
    try{
      let i; do{ i=rnd(this.ANIMALS.length); }while(i===this.last && this.ANIMALS.length>1); this.last=i;
      const [e,vi,en]=this.ANIMALS[i], r=node.getBoundingClientRect();
      const s=el('div','surprise', `<span class="sp-a">${e}</span><span class="sp-t">${tr(vi,en)}</span>`);
      s.style.left=Math.max(60, Math.min(innerWidth-60, r.left+r.width/2))+'px'; s.style.top=Math.max(90, r.top)+'px';
      document.body.appendChild(s); sfx.boing(); setTimeout(()=>{ try{ sfx.giggle(); }catch(e){} }, 260);
      setTimeout(()=>s.remove(), 1700);
      return s;
    }catch(e){ return null; }
  },
  CHEST: [['', null], ['o-spin', ['⭐','✨','🌟']], ['o-jump', ['🎈','🎉','🎊']], ['o-rain', ['🌈','💖','🌸']], ['o-zoom', ['🦋','🍀','☀️']]],
  lastChest: -1,
  /* kiểu mở rương lần này: [lớp css, hình bắn ra] – không lặp kiểu vừa rồi */
  chest(){ let i; do{ i=rnd(this.CHEST.length); }while(i===this.lastChest); this.lastChest=i; return this.CHEST[i]; }
};
const JOKES_VI = [
  ['Con gì ăn no, bụng to mắt híp, mồm kêu ụt ịt?','Con lợn','🐷'],
  ['Con gì hai mắt trong veo, thích nằm sưởi nắng, thích trèo cây cau?','Con mèo','🐱'],
  ['Cái gì có răng mà không có miệng?','Cái lược','💇'],
  ['Quả gì có năm cánh, cắt ra thành ngôi sao?','Quả khế','⭐'],
  ['Con gì đi thì nằm, đứng cũng nằm, nằm cũng nằm?','Con rắn','🐍'],
  ['Cái gì càng lau càng ướt?','Cái khăn','🧣'],
  ['Con gì mang cả nhà trên lưng?','Con ốc sên','🐌'],
  ['Cái gì có chân mà không biết đi?','Cái bàn','🍽️'],
  ['Quả gì to to, vỏ xanh ruột đỏ, hạt đen nho nhỏ?','Quả dưa hấu','🍉'],
  ['Cái gì có mặt, có kim mà không khâu được áo?','Cái đồng hồ','🕐'],
  ['Con gì sáng sớm gọi cả nhà dậy?','Con gà trống','🐓'],
  ['Cái gì đi khắp thế giới mà vẫn ở yên một góc?','Con tem','✉️'],
  ['Con gì có vòi dài, tai to như quạt?','Con voi','🐘'],
  ['Cái gì có cổ mà không có đầu?','Cái áo','👕'],
  ['Hoa gì quay theo mặt trời?','Hoa hướng dương','🌻'],
  ['Cái gì càng lấy đi càng to ra?','Cái hố','🕳️'],
  ['Con gì nhảy nhót trên cành, thích ăn chuối?','Con khỉ','🐵'],
  ['Cái gì có nhiều răng, hay cắn gỗ?','Cái cưa','🌲'],
  ['Quả gì nhiều mắt mà không nhìn thấy gì?','Quả dứa','🍍'],
  ['Cái gì lúc mưa thì xoè ra, lúc nắng cũng xoè ra?','Cái ô','☂️'],
  ['Con gì có túi trước bụng để địu con?','Con chuột túi','🦘'],
  ['Cái gì có hai bánh, đạp thì chạy, không đạp thì đổ?','Xe đạp','🚲'],
  ['Con gì tám chân, hai càng, đi ngang?','Con cua','🦀'],
  ['Cái gì ban ngày thì trốn, ban đêm lấp lánh đầy trời?','Ngôi sao','🌟'],
  ['Quả gì vỏ vàng, cong cong như trăng khuyết?','Quả chuối','🍌'],
  ['Cái gì mình không nói mà nó vẫn trả lời?','Tiếng vọng','🗣️'],
  ['Con gì ban đêm thức, ban ngày ngủ, kêu cú cú?','Con cú','🦉'],
  ['Cái gì đầy lỗ mà vẫn đựng được nước?','Miếng bọt biển','🧽'],
  ['Con gì bé xíu, chăm chỉ tha mồi, đi thành hàng dài?','Con kiến','🐜'],
  ['Cái gì có chữ mà không biết nói, lật từng trang cho bé xem?','Quyển sách','📖'],
  ['Vì sao con cá không mang cặp sách?','Vì cặp sẽ ướt hết!','🐟'],
  ['Bút chì nói gì với cục tẩy?','Bạn ơi, lau lỗi giúp tớ với!','✏️'],
  ['Vì sao quả bóng hay cười?','Vì nó được bé chơi cùng suốt ngày!','⚽'],
  ['Con gì càng tắm càng bé?','Bánh xà phòng','🧼'],
  ['Số nào lộn ngược lại vẫn là chính nó: số 8 hay số 7?','Số 8','8️⃣'],
  ['Tháng nào có 28 ngày?','Tháng nào cũng có ngày 28!','📅'],
  ['Một con gà có hai chân. Ba con gà có mấy cái mỏ?','Ba cái mỏ','🐔'],
  ['Cái gì của bé mà người khác dùng nhiều hơn bé?','Tên của bé','🙋'],
  ['Cầu gì không bắc qua sông mà hiện trên trời sau mưa?','Cầu vồng','🌈'],
  ['Con gì bay được mà không phải chim, hay hút mật hoa?','Con bướm','🦋']
];
const JOKES_EN = [
  ['What has hands but cannot clap?','A clock','🕐'],
  ['What has teeth but cannot bite?','A comb','💇'],
  ['What gets wetter the more it dries?','A towel','🧣'],
  ['What has a neck but no head?','A shirt','👕'],
  ['What carries its house on its back?','A snail','🐌'],
  ['What has four legs but cannot walk?','A table','🍽️'],
  ['What goes up when the rain comes down?','An umbrella','☂️'],
  ['What is full of holes but still holds water?','A sponge','🧽'],
  ['What has many pages but never speaks?','A book','📖'],
  ['Which animal has a trunk but no suitcase?','An elephant','🐘'],
  ['What gets bigger the more you take away?','A hole','🕳️'],
  ['What has two wheels and falls over when you stop?','A bike','🚲'],
  ['What comes out at night without being called?','The stars','🌟'],
  ['What fruit is yellow and curved like the moon?','A banana','🍌'],
  ['Why did the fish not bring a school bag?','It would get all wet!','🐟'],
  ['What did the pencil say to the eraser?','Please fix my mistakes!','✏️'],
  ['Which month has 28 days?','All of them!','📅'],
  ['What bridge appears in the sky after rain?','A rainbow','🌈'],
  ['What walks sideways and has two claws?','A crab','🦀'],
  ['What wakes everyone up in the morning on the farm?','A rooster','🐓'],
  ['What flies but is not a bird and loves flowers?','A butterfly','🦋'],
  ['What belongs to you but others use it more?','Your name','🙋'],
  ['What flower follows the sun?','A sunflower','🌻'],
  ['What is tiny, works hard and walks in a long line?','An ant','🐜']
];
const Jokes = {
  list(){ return LANG==='en' ? JOKES_EN : JOKES_VI; },
  ok(){ const lv=levelNum(); return lv>=1 && lv<=5; },
  /* câu chưa nghe trong vòng này; hết vòng thì làm vòng mới (không lặp ngay câu vừa nghe) */
  next(){
    const L=this.list(), key='jokeSeen', all=store.get(key, {})||{}, k=LANG==='en'?'en':'vi';
    let seen=(Array.isArray(all[k]) ? all[k] : []).filter(i=>Number.isInteger(i) && i>=0 && i<L.length);
    let left=L.map((_,i)=>i).filter(i=>!seen.includes(i));
    if(!left.length){ const lastI=seen[seen.length-1]; seen=[]; left=L.map((_,i)=>i).filter(i=>i!==lastI); }
    const i=left[rnd(left.length)]; seen.push(i); all[k]=seen; store.set(key, all);
    return L[i];
  },
  /* gắn nút đố vui vào màn rương (trước hàng nút) */
  attach(box, before){
    if(!this.ok() || box.querySelector('.chestjoke')) return null;
    const wrap=el('div','chestjoke'), b=el('button','btn jokebtn', tr('😄 Đố vui','😄 Riddle'));
    const show=()=>{
      const [q,a,e]=this.next(); sfx.pop(); stopSpeech(); box.classList.add('joking');   // thu nhỏ rương để câu đố và hàng nút vừa màn
      wrap.innerHTML=''; const card=el('div','jokecard'), qe=el('div','jokeq','🐻 '+q), ans=el('button','btn jokeans', tr('🤔 Đáp án là gì?','🤔 What is it?'));
      card.append(qe, ans); wrap.appendChild(card); say(q);
      ans.onclick=()=>{ stopSpeech(); sfx.giggle(); const out=el('div','jokea', `<span class="jokee">${e}</span> ${a}`); ans.replaceWith(out); animateOnce(out,'pulse1'); say(a);
        const more=el('button','btn jokemore', tr('😄 Câu nữa','😄 Another')); more.onclick=show; card.appendChild(more); };
    };
    b.onclick=show; wrap.appendChild(b); box.insertBefore(wrap, before);
    return wrap;
  }
};
