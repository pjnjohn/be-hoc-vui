'use strict';
/* đáp án là dấu so sánh: đọc bằng chữ (giọng thu sẵn bỏ ký hiệu nên "Đáp án là >" và "=" trùng nhau) */
function mathAnswerSay(a){ return ({'>':tr('dấu lớn hơn','greater than'), '<':tr('dấu bé hơn','less than'), '=':tr('dấu bằng','equals')})[String(a)] || String(a); }
/* =========================================================
   TOÁN THEO LỚP 1 → 12 (bám chương trình GDPT 2018)
   Mỗi dạng bài là một hàm tự sinh đề + đáp án đúng + 3 phương án nhiễu.
   ========================================================= */
const gcd=(a,b)=>{ a=Math.abs(a); b=Math.abs(b); while(b){ [a,b]=[b,a%b]; } return a; };
const lcm=(a,b)=>a/gcd(a,b)*b;
const fr=(n,d)=>{ if(d<0){ n=-n; d=-d; } const g=gcd(n,d)||1; n/=g; d/=g; return d===1 ? String(n) : `${n}/${d}`; };
const dec=x=>{ const s=String(Math.round(x*1000)/1000).replace('-','−'); return LANG==='vi' ? s.replace('.',',') : s; };   // V0a: dấu trừ thật "−", không dùng gạch nối
// V0a: làm tròn trên số nguyên (72,835 → 72,84; không lệch vì số thực 7283,4999…). f = 1, 10, 100; x có tối đa 3 chữ số thập phân
const decK = (x, f, how) => { const k=Math.round(x*1000), d=1000/f; return Math[how||'round'](k/d)*d/1000; };
// V0a: viết số k/10^p chính xác (không qua số thực), bỏ số 0 thừa
const decP = (k, p) => { const neg=k<0; let s=String(Math.abs(k)); while(s.length<=p) s='0'+s; let t=p ? s.slice(0,-p)+'.'+s.slice(-p) : s; if(p) t=t.replace(/0+$/,'').replace(/\.$/,''); t=(neg?'−':'')+t; return LANG==='vi' ? t.replace('.',',') : t; };
const sgn=n=>n<0?`(−${-n})`:String(n);   // LINT: dấu trừ thật trong ngoặc
/* tạo phương án nhiễu quanh đáp án số */
function numOpts(a, spread=3, fmt=String, allowNeg=false){
  // LINT: đáp án đứng ở vị trí (nhỏ nhất, thứ 2, thứ 3, lớn nhất) với xác suất ngang nhau – không còn "chọn số ở giữa là đúng"
  const int=Number.isInteger(a), step=int ? 1 : (a<10 ? 0.1 : 1), K=int ? Math.max(3,spread) : Math.max(3,spread);
  const mk=k=>int ? a+k : Math.round((a+k*step)*100)/100, ok=v=>(allowNeg || v>=0) && v!==a;
  const lo=shuffle(Array.from({length:K},(_,i)=>mk(-(i+1))).filter(ok)), hi=shuffle(Array.from({length:K},(_,i)=>mk(i+1)).filter(ok));
  let r=randInt(0,3); if(r>lo.length) r=lo.length; if(3-r>hi.length) r=3-hi.length;
  const set=new Set([a, ...lo.slice(0,r), ...hi.slice(0,3-r)]);
  return {a:fmt(a), opts:[...set].map(fmt)};
}
/* bản V0: phương án nhiễu theo lỗi bé hay mắc – lệch 1, lệch 1 chục, đảo chữ số, lẫn cộng với trừ; không số âm, không quá 100 */
function errOpts(c, extra=[]){ const set=new Set([c]), sw=c>=10 && c<100 && c%10 && Math.floor(c/10)!==c%10 ? (c%10)*10+Math.floor(c/10) : null;
  shuffle([c+1, c-1, c+10, c-10, sw, ...extra]).forEach(v=>{ if(set.size<4 && v!=null && v>=0 && v<=100) set.add(v); });
  const r=numOpts(c, 3); r.opts.forEach(v=>{ if(set.size<4) set.add(+v); }); return {a:String(c), opts:[...set].map(String)}; }
function strOpts(a, others){
  const set=new Set([a]); others.forEach(x=>{ if(set.size<4 && x!=null) set.add(String(x)); });
  // bù cho đủ 4 phương án: đổi một con số trong đáp án đúng
  const nums=(a.match(/-?\d+/g)||[]).length; let guard=0;
  while(set.size<4 && nums && guard++<60){
    let k=pick([-3,-2,-1,1,2,3]), idx=rnd(nums), j=0;
    set.add(a.replace(/-?\d+/g, m=> (j++===idx) ? String(+m+k) : m));
  }
  return {a, opts:[...set]};
}
const Q=(topic, q, ans, extra={})=>Object.assign({topic, q, a:ans.a, opts:ans.opts}, extra);

/* =========================================================
   TOÁN MẦM NON (mẫu giáo 5–6 tuổi, Chương trình GD Mầm non): thêm – bớt, tách – gộp trong 10,
   số liền trước / liền sau, so sánh nhiều – ít – bằng nhau, quy luật sắp xếp, định hướng không gian,
   đo lường (cao/thấp, dài/ngắn, nặng/nhẹ, to/nhỏ), thời gian (buổi, thứ, mùa), khối cầu/trụ/vuông/chữ nhật.
   Câu được đọc to; đáp án là số hoặc hình.
   ========================================================= */
const MN_THINGS = [['🍎','quả táo','apples'],['🐟','con cá','fish'],['⭐','ngôi sao','stars'],['🎈','quả bóng bay','balloons'],
  ['🐥','chú gà con','chicks'],['🌸','bông hoa','flowers'],['🚗','chiếc ô tô','cars'],['🍌','quả chuối','bananas'],['🐞','con bọ rùa','ladybirds']];
const mnRow = (e, n) => `<span class="emo" style="font-size:.7em;letter-spacing:2px">${e.repeat(n)}</span>`;
const mnNums = (a, lo=0, hi=10) => [...new Set([a, a+1, a-1, a+2, a-2].filter(x=>x>=lo && x<=hi))].slice(0,4).map(String);
/* thêm: có a, thêm b → tất cả */
const mnAdd = () => { const [e,vi,en]=pick(MN_THINGS), a=randInt(1,6), b=randInt(1,Math.min(4,10-a)), n=a+b;
  return {topic:T('Thêm và gộp|Adding'), q:`${mnRow(e,a)} <b>${tr('và','and')}</b> ${mnRow(e,b)}<br>${tr(`Có ${a} ${vi}, thêm ${b} ${vi}. Tất cả có mấy ${vi}?`,`${a} ${en} and ${b} more. How many ${en} altogether?`)}`,
    a:String(n), opts:mnNums(n,1), say:tr(`Có ${a} ${vi}, thêm ${b} ${vi}. Tất cả có mấy ${vi}?`,`${a} ${en} and ${b} more. How many ${en} altogether?`)}; };
/* bớt: có a, bớt b → còn lại */
const mnSub = () => { const [e,vi,en]=pick(MN_THINGS), a=randInt(3,10), b=randInt(1,a-1), n=a-b;
  return {topic:T('Bớt đi|Taking away'), q:`${mnRow(e,n)}<span style="opacity:.25">${mnRow(e,b)}</span><br>${tr(`Có ${a} ${vi}, bớt đi ${b} ${vi}. Còn lại mấy ${vi}?`,`${a} ${en}, take away ${b}. How many are left?`)}`,
    a:String(n), opts:mnNums(n,0), say:tr(`Có ${a} ${vi}, bớt đi ${b} ${vi}. Còn lại mấy ${vi}?`,`${a} ${en}, take away ${b}. How many are left?`)}; };
/* tách – gộp: n gồm a và mấy? – VL3 (bản 250): mầm non không viết phép tính (+, =), chỉ hình và lời */
const mnBond = () => { const n=randInt(3,10), a=randInt(1,n-1), b=n-a, e=pick(MN_THINGS)[0];
  return {topic:T('Tách và gộp trong phạm vi 10|Number bonds to 10'), q:`${mnRow(e,a)} <b>${tr('và','and')}</b> ❓ <b>${tr('là','make')} ${n}</b><br>${tr(`${n} gồm ${a} và mấy?`,`${n} is ${a} and what?`)}`,
    a:String(b), opts:mnNums(b,1,9), say:tr(`${n} gồm ${a} và mấy?`,`${n} is ${a} and what?`)}; };
/* số liền trước / liền sau, số lớn nhất / bé nhất */
const mnNext = () => { const n=randInt(1,9), after=Math.random()<0.5, a=after?n+1:n-1;
  if(a<0) return mnNext();
  return {topic:T('Số liền trước, liền sau|Numbers before and after'), q:tr(`Số nào đứng ngay ${after?'sau':'trước'} số <b>${n}</b>?`,`Which number comes just ${after?'after':'before'} <b>${n}</b>?`),
    a:String(a), opts:mnNums(a,0,10).concat(String(n)).filter((x,i,s)=>s.indexOf(x)===i).slice(0,4), say:tr(`Số nào đứng ngay ${after?'sau':'trước'} số ${n}?`,`Which number comes just ${after?'after':'before'} ${n}?`)}; };
const mnBig = () => { const ns=shuffle([1,2,3,4,5,6,7,8,9,10]).slice(0,3), big=Math.random()<0.5, a=String(big?Math.max(...ns):Math.min(...ns));
  return {topic:T('So sánh số|Comparing numbers'), q:tr(`Số nào <b>${big?'lớn nhất':'bé nhất'}</b>: ${ns.join(', ')}?`,`Which number is the <b>${big?'biggest':'smallest'}</b>: ${ns.join(', ')}?`),
    a, opts:ns.map(String), say:tr(`Số nào ${big?'lớn nhất':'bé nhất'}: ${ns.join(', ')}?`,`Which number is the ${big?'biggest':'smallest'}: ${ns.join(', ')}?`)}; };   // MN0: đọc đủ các số
/* nhiều hơn – ít hơn – bằng nhau */
const mnCap = t => t[0].toUpperCase()+t.slice(1);
const mnMore = () => { const [e,vi,en]=pick(MN_THINGS), [e2,vi2,en2]=pick(MN_THINGS.filter(x=>x[0]!==e)), a=randInt(2,8), b = Math.random()<0.34 ? a : Math.max(1, Math.min(9, a+pick([-2,-1,1,2])));
  const more=Math.random()<0.5, w=tr(more?'nhiều hơn':'ít hơn', more?'more':'fewer');
  const o1=tr(`${mnCap(vi)} ${w}`,`More ${en}`.replace('More',more?'More':'Fewer')), o2=tr(`${mnCap(vi2)} ${w}`,`More ${en2}`.replace('More',more?'More':'Fewer')), eqA=tr('Bằng nhau','The same');
  const ans = a===b ? eqA : (a>b)===more ? o1 : o2;
  return {topic:T('Nhiều hơn, ít hơn, bằng nhau|More, fewer, the same'), q:`${mnRow(e,a)}<br>${mnRow(e2,b)}<br>${tr(`Nhóm nào <b>${w}</b>?`,`Which group has <b>${w}</b>?`)}`,
    a:ans, opts:[eqA, o1, o2], say:tr(`Có ${a} ${vi} và ${b} ${vi2}. Nhóm nào ${w}?`,`Which group has ${w}?`)}; };
/* quy luật sắp xếp */
const MN_PAT_SETS = [['🍎','🍌','🍇'],['🔴','🔵','⚪'],['⭐','🌙','☀️'],['🐶','🐱','🐰'],['🔺','⚪','⬛'],['🌸','🍀','🍄'],['🚗','🚌','🚲']];
const MN_PAT = [[0,1],[0,0,1],[0,1,1],[0,1,2]];
const mnPattern = () => { const set=pick(MN_PAT_SETS), p=pick(MN_PAT), len=p.length*2+randInt(0,p.length-1);
  const seq=Array.from({length:len},(_,i)=>set[p[i%p.length]]), nx=set[p[len%p.length]];
  const opts=shuffle([...new Set([nx, ...set])]).slice(0,3); if(!opts.includes(nx)) opts[0]=nx;
  return {topic:T('Quy luật sắp xếp|Patterns'), q:`<span class="emo" style="font-size:.75em">${seq.join('')}❓</span><br>${tr('Tiếp theo là gì?','What comes next?')}`,
    a:nx, opts, say:tr('Bé xem quy luật, tiếp theo là hình gì?','Look at the pattern. What comes next?')}; };
/* định hướng không gian */
const MN_POS = ['🐻','🐱','🐶','🐰','🐸','🐷','🐵','🦊'];
const MN_POS_VI = {'🐻':'con gấu','🐱':'con mèo','🐶':'con chó','🐰':'con thỏ','🐸':'con ếch','🐷':'con lợn','🐵':'con khỉ','🦊':'con cáo'};
const MN_POS_EN = {'🐻':'bear','🐱':'cat','🐶':'dog','🐰':'rabbit','🐸':'frog','🐷':'pig','🐵':'monkey','🦊':'fox'};
const mnPos = () => { const [l,m,r]=shuffle(MN_POS.slice()).slice(0,3), kind=pick(['left','right','mid','top','bottom']);
  const vert = kind==='top'||kind==='bottom';
  const scene = vert ? `<span class="emo" style="display:inline-flex;flex-direction:column;line-height:1.1">${l}<span>${m}</span>${r}</span>`
                     : `<span class="emo">${l}${m}${r}</span>`;
  const a = kind==='left'||kind==='top' ? l : kind==='right'||kind==='bottom' ? r : m;
  const ask = {left:tr(`Con gì ở bên <b>trái</b> ${MN_POS_VI[m]}?`,`Who is on the <b>left</b> of the ${MN_POS_EN[m]}?`), right:tr(`Con gì ở bên <b>phải</b> ${MN_POS_VI[m]}?`,`Who is on the <b>right</b> of the ${MN_POS_EN[m]}?`),
    mid:tr('Con gì đứng ở <b>giữa</b>?','Who is in the <b>middle</b>?'), top:tr(`Con gì ở <b>trên</b> ${MN_POS_VI[m]}?`,`Who is <b>above</b> the ${MN_POS_EN[m]}?`), bottom:tr(`Con gì ở <b>dưới</b> ${MN_POS_VI[m]}?`,`Who is <b>below</b> the ${MN_POS_EN[m]}?`)}[kind];
  return {topic:T('Trên, dưới, trái, phải|Where is it?'), q:`${scene}<br>${ask}`, a, opts:[l,m,r], say:plain(ask)}; };
/* đo lường */
const MN_MEASURE = bank('Cao thấp, dài ngắn, nặng nhẹ|Tall, long, heavy', [
  ['Con nào cao hơn?|Which is taller?','🦒',['🐰']],['Con nào thấp hơn?|Which is shorter?','🐭',['🐘']],['Cái gì cao hơn?|Which is taller?','🏢',['🏠']],
  ['Con nào dài hơn?|Which is longer?','🐍',['🐛']],['Cái gì dài hơn?|Which is longer?','🚂',['🚗']],['Cái gì ngắn hơn?|Which is shorter?','✏️',['🚂']],
  ['Con nào nặng hơn?|Which is heavier?','🐘',['🐭']],['Quả nào nặng hơn?|Which fruit is heavier?','🍉',['🍒']],['Cái gì nhẹ hơn?|Which is lighter?','🎈',['🚗']],
  ['Con nào nhẹ hơn?|Which is lighter?','🐦',['🐄']],['Con nào to nhất?|Which is the biggest?','🐳',['🐟','🐠']],['Con nào nhỏ nhất?|Which is the smallest?','🐜',['🐕','🐎']],
  ['Cái gì to hơn?|Which is bigger?','🚌',['🚲']],['Quả nào nhỏ hơn?|Which fruit is smaller?','🍒',['🍉']],
  ['Con nào cao nhất?|Which is the tallest?','🦒',['🐕','🐈']],['Con nào thấp nhất?|Which is the shortest?','🐁',['🐎','🦒']],['Cái gì dài nhất?|Which is the longest?','🚂',['🚗','🛴']],
  ['Con nào nặng nhất?|Which is the heaviest?','🐘',['🐈','🐓']],['Cái gì nhẹ nhất?|Which is the lightest?','🍃',['🧱','📚']],
  ['Cây nào cao hơn?|Which tree is taller?','🌴',['🌱']],['Con nào ngắn hơn?|Which is shorter?','🐛',['🐍']],['Con nào to hơn?|Which is bigger?','🐄',['🐥']]]);
/* thời gian: buổi trong ngày, thứ, mùa */
const MN_PARTS = ['🌅 Buổi sáng|🌅 Morning','☀️ Buổi trưa|☀️ Noon','🌇 Buổi chiều|🌇 Afternoon','🌙 Buổi tối|🌙 Evening'];
const MN_TIME = bank('Buổi sáng, trưa, chiều, tối|Times of day', [
  ['Ông mặt trời mọc, bé thức dậy vào buổi nào?|The sun rises and you wake up. When is it?',MN_PARTS[0],[MN_PARTS[1],MN_PARTS[2],MN_PARTS[3]]],
  ['Bé ăn cơm và ngủ trưa ở lớp vào buổi nào?|You have lunch and a nap at school. When is it?',MN_PARTS[1],[MN_PARTS[0],MN_PARTS[2],MN_PARTS[3]]],
  ['Bố mẹ đón bé ở trường về vào buổi nào?|Mum and Dad pick you up from school. When is it?',MN_PARTS[2],[MN_PARTS[0],MN_PARTS[1],MN_PARTS[3]]],
  ['Trời tối, trăng lên, bé đi ngủ vào buổi nào?|It is dark, the moon is out, you go to bed. When is it?',MN_PARTS[3],[MN_PARTS[0],MN_PARTS[1],MN_PARTS[2]]],
  ['Bé ăn sáng vào buổi nào?|When do you have breakfast?',MN_PARTS[0],[MN_PARTS[1],MN_PARTS[2],MN_PARTS[3]]],
  ['Cả nhà ăn cơm tối, xem ti vi vào buổi nào?|The family has dinner and watches TV. When is it?',MN_PARTS[3],[MN_PARTS[0],MN_PARTS[1],MN_PARTS[2]]],
  ['Gà gáy ò ó o, cả nhà thức dậy vào buổi nào?|The rooster crows and everyone wakes up. When is it?',MN_PARTS[0],[MN_PARTS[1],MN_PARTS[2],MN_PARTS[3]]],
  ['Bé đánh răng, rửa mặt rồi đi học vào buổi nào?|You brush your teeth and go to school. When is it?',MN_PARTS[0],[MN_PARTS[1],MN_PARTS[2],MN_PARTS[3]]],
  ['Mặt trời ở trên cao, nắng nhất, vào buổi nào?|The sun is high and brightest. When is it?',MN_PARTS[1],[MN_PARTS[0],MN_PARTS[2],MN_PARTS[3]]],
  ['Bé ngủ dậy sau giấc ngủ trưa rồi ăn quà chiều vào buổi nào?|You wake from your nap and have an afternoon snack. When is it?',MN_PARTS[2],[MN_PARTS[0],MN_PARTS[1],MN_PARTS[3]]],
  ['Mặt trời lặn, trời bắt đầu tối vào buổi nào?|The sun sets and it starts getting dark. When is it?',MN_PARTS[2],[MN_PARTS[0],MN_PARTS[1],MN_PARTS[3]]],
  ['Bé tắm, mặc đồ ngủ, nghe mẹ kể chuyện vào buổi nào?|You have a bath, put on pyjamas and hear a story. When is it?',MN_PARTS[3],[MN_PARTS[0],MN_PARTS[1],MN_PARTS[2]]],
  ['Trên trời có nhiều ngôi sao ⭐ vào buổi nào?|You can see lots of stars ⭐ in the sky. When is it?',MN_PARTS[3],[MN_PARTS[0],MN_PARTS[1],MN_PARTS[2]]],
  ['Bé tập thể dục buổi sáng ở sân trường vào buổi nào?|You do morning exercises in the schoolyard. When is it?',MN_PARTS[0],[MN_PARTS[1],MN_PARTS[2],MN_PARTS[3]]]]);
const MN_DAYS_VI=['Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy','Chủ nhật'], MN_DAYS_EN=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const mnDay = () => { const i=rnd(7), mai=Math.random()<0.5, j=(i+(mai?1:6))%7, D=LANG==='en'?MN_DAYS_EN:MN_DAYS_VI;
  const q=tr(`Hôm nay là <b>${MN_DAYS_VI[i]}</b>. ${mai?'Ngày mai':'Hôm qua'} là thứ mấy?`, mai ? `Today is <b>${MN_DAYS_EN[i]}</b>. What day is tomorrow?` : `Today is <b>${MN_DAYS_EN[i]}</b>. What day was yesterday?`);
  return {topic:T('Hôm qua, hôm nay, ngày mai|Yesterday, today, tomorrow'), q, a:D[j], opts:[D[j], D[(j+1)%7], D[(j+5)%7], D[i]].filter((x,k,s)=>s.indexOf(x)===k), say:plain(q)}; };
const MN_SEASON = bank('Các mùa|Seasons', [
  ['Mùa nào có hoa đào, hoa mai nở và bé được đón Tết?|In which season do peach blossoms bloom and we celebrate Tết?','🌸 Mùa xuân|🌸 Spring',['☀️ Mùa hè|☀️ Summer','🍂 Mùa thu|🍂 Autumn','❄️ Mùa đông|❄️ Winter']],
  ['Mùa nào trời nóng nhất, bé được đi tắm biển?|Which season is hottest, when we go to the beach?','☀️ Mùa hè|☀️ Summer',['🌸 Mùa xuân|🌸 Spring','🍂 Mùa thu|🍂 Autumn','❄️ Mùa đông|❄️ Winter']],
  ['Mùa nào lá vàng rơi, có Tết Trung thu?|In which season do yellow leaves fall and we have the Mid-Autumn Festival?','🍂 Mùa thu|🍂 Autumn',['🌸 Mùa xuân|🌸 Spring','☀️ Mùa hè|☀️ Summer','❄️ Mùa đông|❄️ Winter']],
  ['Mùa nào lạnh nhất, bé phải mặc áo ấm?|Which season is coldest, when you wear a warm coat?','❄️ Mùa đông|❄️ Winter',['🌸 Mùa xuân|🌸 Spring','☀️ Mùa hè|☀️ Summer','🍂 Mùa thu|🍂 Autumn']],
  ['Mùa nào cây cối đâm chồi nảy lộc, có mưa phùn nhẹ?|In which season do trees sprout new leaves in light drizzle?','🌸 Mùa xuân|🌸 Spring',['☀️ Mùa hè|☀️ Summer','🍂 Mùa thu|🍂 Autumn','❄️ Mùa đông|❄️ Winter']],
  ['Mùa nào bé được nghỉ hè, ăn kem cho mát?|In which season do you have summer holidays and eat ice cream?','☀️ Mùa hè|☀️ Summer',['🌸 Mùa xuân|🌸 Spring','🍂 Mùa thu|🍂 Autumn','❄️ Mùa đông|❄️ Winter']],
  ['Mùa nào hoa phượng đỏ nở, ve kêu râm ran?|In which season do red flame trees bloom and cicadas sing?','☀️ Mùa hè|☀️ Summer',['🌸 Mùa xuân|🌸 Spring','🍂 Mùa thu|🍂 Autumn','❄️ Mùa đông|❄️ Winter']],
  ['Mùa nào bé rước đèn ông sao, ăn bánh trung thu?|In which season do you carry star lanterns and eat mooncakes?','🍂 Mùa thu|🍂 Autumn',['🌸 Mùa xuân|🌸 Spring','☀️ Mùa hè|☀️ Summer','❄️ Mùa đông|❄️ Winter']],
  ['Mùa nào trời mát, có hoa cúc vàng và cốm xanh?|In which season is it cool, with yellow daisies and green rice flakes?','🍂 Mùa thu|🍂 Autumn',['🌸 Mùa xuân|🌸 Spring','☀️ Mùa hè|☀️ Summer','❄️ Mùa đông|❄️ Winter']],
  ['Mùa nào bé đội mũ len, quàng khăn ấm?|In which season do you wear a wool hat and a warm scarf?','❄️ Mùa đông|❄️ Winter',['🌸 Mùa xuân|🌸 Spring','☀️ Mùa hè|☀️ Summer','🍂 Mùa thu|🍂 Autumn']],
  ['Mùa nào gió bấc thổi lạnh, cả nhà ăn lẩu nóng?|In which season does the cold north wind blow and the family eats hot pot?','❄️ Mùa đông|❄️ Winter',['🌸 Mùa xuân|🌸 Spring','☀️ Mùa hè|☀️ Summer','🍂 Mùa thu|🍂 Autumn']],
  ['Sau mùa xuân là mùa nào?|Which season comes after spring?','☀️ Mùa hè|☀️ Summer',['🌸 Mùa xuân|🌸 Spring','🍂 Mùa thu|🍂 Autumn','❄️ Mùa đông|❄️ Winter']],
  ['Sau mùa hè là mùa nào?|Which season comes after summer?','🍂 Mùa thu|🍂 Autumn',['🌸 Mùa xuân|🌸 Spring','☀️ Mùa hè|☀️ Summer','❄️ Mùa đông|❄️ Winter']],
  ['Sau mùa thu là mùa nào?|Which season comes after autumn?','❄️ Mùa đông|❄️ Winter',['🌸 Mùa xuân|🌸 Spring','☀️ Mùa hè|☀️ Summer','🍂 Mùa thu|🍂 Autumn']],
  ['Sau mùa đông là mùa nào?|Which season comes after winter?','🌸 Mùa xuân|🌸 Spring',['☀️ Mùa hè|☀️ Summer','🍂 Mùa thu|🍂 Autumn','❄️ Mùa đông|❄️ Winter']]]);
/* khối */
const MN_3D = bank('Khối cầu, khối trụ, khối vuông, khối chữ nhật|3D shapes', [
  ['Quả bóng ⚽ có dạng khối gì?|What shape is a ball ⚽?','Khối cầu|Sphere',['Khối vuông|Cube','Khối trụ|Cylinder','Khối chữ nhật|Cuboid']],
  ['Con xúc xắc 🎲 có dạng khối gì?|What shape is a dice 🎲?','Khối vuông|Cube',['Khối cầu|Sphere','Khối trụ|Cylinder','Khối chữ nhật|Cuboid']],
  ['Hộp quà 🎁 dài có dạng khối gì?|What shape is a long gift box 🎁?','Khối chữ nhật|Cuboid',['Khối cầu|Sphere','Khối trụ|Cylinder','Khối vuông|Cube']],
  ['Cái trống 🥁 có dạng khối gì?|What shape is a drum 🥁?','Khối trụ|Cylinder',['Khối cầu|Sphere','Khối vuông|Cube','Khối chữ nhật|Cuboid']],
  ['Khối nào lăn được về mọi phía?|Which shape can roll in every direction?','Khối cầu|Sphere',['Khối vuông|Cube','Khối chữ nhật|Cuboid','Khối trụ|Cylinder']],
  ['Khối nào vừa lăn được vừa đứng chồng lên nhau được?|Which shape can roll and also be stacked?','Khối trụ|Cylinder',['Khối cầu|Sphere','Khối vuông|Cube','Khối chữ nhật|Cuboid']],
  ['Viên gạch 🧱 có dạng khối gì?|What shape is a brick 🧱?','Khối chữ nhật|Cuboid',['Khối cầu|Sphere','Khối trụ|Cylinder','Khối vuông|Cube']],
  ['Quả cam 🍊 có dạng gần giống khối gì?|An orange 🍊 looks most like which shape?','Khối cầu|Sphere',['Khối vuông|Cube','Khối trụ|Cylinder','Khối chữ nhật|Cuboid']],
  ['Lon nước 🥫 có dạng khối gì?|What shape is a can 🥫?','Khối trụ|Cylinder',['Khối cầu|Sphere','Khối vuông|Cube','Khối chữ nhật|Cuboid']],
  ['Quả địa cầu 🌏 có dạng khối gì?|What shape is a globe 🌏?','Khối cầu|Sphere',['Khối vuông|Cube','Khối trụ|Cylinder','Khối chữ nhật|Cuboid']],
  ['Hộp sữa 🥛 hình hộp dài có dạng khối gì?|What shape is a long milk carton?','Khối chữ nhật|Cuboid',['Khối cầu|Sphere','Khối vuông|Cube','Khối trụ|Cylinder']],
  ['Khối gỗ đồ chơi có 6 mặt vuông bằng nhau là khối gì?|A toy block with 6 equal square faces is a…','Khối vuông|Cube',['Khối cầu|Sphere','Khối trụ|Cylinder','Khối chữ nhật|Cuboid']],
  ['Cây nến 🕯️ có dạng gần giống khối gì?|A candle 🕯️ looks most like which shape?','Khối trụ|Cylinder',['Khối cầu|Sphere','Khối vuông|Cube','Khối chữ nhật|Cuboid']],
  ['Quả bóng bay 🎈 tròn có dạng gần giống khối gì?|A round balloon 🎈 looks most like which shape?','Khối cầu|Sphere',['Khối vuông|Cube','Khối trụ|Cylinder','Khối chữ nhật|Cuboid']],
  ['Cái tủ lạnh có dạng khối gì?|What shape is a fridge?','Khối chữ nhật|Cuboid',['Khối cầu|Sphere','Khối vuông|Cube','Khối trụ|Cylinder']],
  ['Khối nào không lăn được, đứng vững, các mặt đều là hình vuông?|Which shape cannot roll and has only square faces?','Khối vuông|Cube',['Khối cầu|Sphere','Khối trụ|Cylinder','Khối chữ nhật|Cuboid']]]);
/* đọc to: câu soạn sẵn không có "say" thì đọc chữ, bỏ emoji (giọng máy đọc tên emoji rất lạ) */
const mnSpeak = t => plain(t).replace(/[\p{Extended_Pictographic}\u{FE0F}\u{20E3}❓]/gu,' ').replace(/\s+/g,' ').trim();

/* =========================================================
   TOÁN LỚP 1 (CT GDPT 2018, sửa đổi theo TT 101/2026 – Toán không đổi): số đến 100 (đọc, viết, chục – đơn vị,
   liền trước/sau), cộng trừ không nhớ trong 100, tính nhẩm tròn chục, bài toán có lời văn, đo độ dài (cm),
   ngày trong tuần – lịch, đếm hình, khối lập phương – hộp chữ nhật, vị trí, quy luật. Câu nào cũng đọc to.
   ========================================================= */
const VI_DIG = ['không','một','hai','ba','bốn','năm','sáu','bảy','tám','chín'];
function numVi(n){
  if(n===100) return 'một trăm';
  if(n<10) return VI_DIG[n];
  const t=Math.floor(n/10), u=n%10;
  const head = t===1 ? 'mười' : VI_DIG[t]+' mươi';
  if(!u) return head;
  const tail = u===5 ? 'lăm' : (u===1 && t>1) ? 'mốt' : (u===4 && t>1) ? 'tư' : VI_DIG[u];
  return head+' '+tail;
}
const g1Sub100 = () => { const t=randInt(2,9), u=randInt(1,9), w=randInt(1,t), v=randInt(0,u), a=t*10+u, b=w*10+v;
  return Q(tr('Trừ không nhớ trong phạm vi 100','Subtracting within 100'), `${a} − ${b} = ?`, errOpts(a-b, [a+b]), {say:tr(`${a} trừ ${b} bằng mấy?`,`What is ${a} minus ${b}?`)}); };
// V0b: nhiễu là số tròn chục
const g1Mental = () => { const plus=Math.random()<0.5, a=randInt(1,8)*10, b=plus ? randInt(1,9-a/10)*10 : randInt(1,a/10)*10, c=plus?a+b:a-b;
  return Q(tr('Tính nhẩm số tròn chục','Mental maths with tens'), `${a} ${plus?'+':'−'} ${b} = ?`, (()=>{ const s=new Set([c]); shuffle([c+10, c-10, plus ? a-b : a+b, c+20, c+30]).forEach(v=>{ if(s.size<4 && v>=0 && v<=100) s.add(v); }); return {a:String(c), opts:[...s].map(String)}; })(), {say:tr(`${a} ${plus?'cộng':'trừ'} ${b} bằng mấy?`,`What is ${a} ${plus?'plus':'minus'} ${b}?`)}); };
const g1Tens = () => { const n=randInt(11,99), t=Math.floor(n/10), u=n%10;
  if(Math.random()<0.5){ const f=(a,b)=>tr(`${a} chục ${b} đơn vị`,`${a} tens ${b} ones`);
    const opts=[f(t,u)]; if(u!==t && u>0) opts.push(f(u,t)); opts.push(f(t,(u+1)%10), f(t===9?8:t+1,u));
    return {topic:tr('Chục và đơn vị','Tens and ones'), q:tr(`Số <b>${n}</b> gồm mấy chục và mấy đơn vị?`,`<b>${n}</b> is how many tens and ones?`), a:f(t,u), opts:[...new Set(opts)],
      say:tr(`Số ${numVi(n)} gồm mấy chục và mấy đơn vị?`,`${n} is how many tens and ones?`)}; }
  return Q(tr('Chục và đơn vị','Tens and ones'), tr(`Số gồm <b>${t} chục</b> và <b>${u} đơn vị</b> là số nào?`,`Which number has <b>${t} tens</b> and <b>${u} ones</b>?`),
    {a:String(n), opts:[...new Set([n, u*10+t, n+1, n+10>99?n-10:n+10].filter(x=>x>=10&&x<=99))].map(String)}, {say:tr(`Số gồm ${t} chục và ${u} đơn vị là số nào?`,`Which number has ${t} tens and ${u} ones?`)}); };
const EN_TENS=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'], EN_ONES=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const numEn = n => n===100 ? 'one hundred' : n<20 ? EN_ONES[n] : EN_TENS[Math.floor(n/10)]+(n%10?'-'+EN_ONES[n%10]:'');
const g1Read = () => { const n=randInt(11,99), alt=[...new Set([n, (n%10)*10+Math.floor(n/10), n+1, n-1].filter(x=>x>=11&&x<=99))].slice(0,4), W=LANG==='en'?numEn:numVi;
  if(Math.random()<0.5)
    return {topic:tr('Đọc, viết số','Reading and writing numbers'), q:tr(`Số <b>${n}</b> đọc là gì?`,`How do we read <b>${n}</b>?`), a:W(n), opts:alt.map(W), say:tr('Số này đọc là gì?','How do we read this number?')};
  return {topic:tr('Đọc, viết số','Reading and writing numbers'), q:tr(`Số <b>${numVi(n)}</b> viết là số nào?`,`Which number is <b>${numEn(n)}</b>?`),
    a:String(n), opts:alt.map(String), say:tr(`Số ${numVi(n)} viết là số nào?`,`Which number is ${numEn(n)}?`)}; };
const g1Next = () => { const n=randInt(11,98), after=Math.random()<0.5, a=after?n+1:n-1;
  return Q(tr('Số liền trước, liền sau','Numbers before and after'), tr(`Số liền ${after?'sau':'trước'} của <b>${n}</b> là số nào?`,`What number comes just ${after?'after':'before'} <b>${n}</b>?`),
    {a:String(a), opts:[...new Set([a, after?n-1:n+1, n, a+10>99?a-10:a+10])].map(String)}, {say:tr(`Số liền ${after?'sau':'trước'} của ${numVi(n)} là số nào?`,`What number comes just ${after?'after':'before'} ${n}?`)}); };
const G1_NAMES = ['Lan','Minh','Mai','Nam','Hoa','An','Bình','Linh'];
const G1_THINGS = [['quả cam','oranges'],['cái kẹo','sweets'],['bông hoa','flowers'],['viên bi','marbles'],['quyển vở','notebooks'],['con tem','stamps'],['cái bút chì','pencils']];
const g1Word = () => { const nm=pick(G1_NAMES), [vi,en]=pick(G1_THINGS), big=Math.random()<0.35, add=Math.random()<0.5;
  let a,b; if(big){ a=randInt(2,8)*10; b=add?randInt(1,9-a/10)*10:randInt(1,a/10)*10; } else { a=randInt(2,9); b=add?randInt(1,10-a):randInt(1,a-1); }
  const c=add?a+b:a-b, op=add?'+':'−';
  const qv = add ? `${nm} có ${a} ${vi}, mẹ cho ${nm} thêm ${b} ${vi}. Hỏi ${nm} có tất cả bao nhiêu ${vi}?` : `${nm} có ${a} ${vi}, ${nm} cho bạn ${b} ${vi}. Hỏi ${nm} còn lại bao nhiêu ${vi}?`;
  const qe = add ? `${nm} has ${a} ${en}. Mum gives ${nm} ${b} more. How many ${en} does ${nm} have now?` : `${nm} has ${a} ${en} and gives a friend ${b}. How many ${en} are left?`;
  const q=tr(qv,qe);
  const bar = add ? {type:'part', parts:[{v:a},{v:b}], total:{v:c, unknown:true}} : {type:'part', parts:[{v:b},{v:c, unknown:true}], total:{v:a}};   // LV1: sơ đồ đoạn thẳng
  if(Math.random()<0.5){ const right=`${a} ${op} ${b} = ${c}`, wrong=add?(a>=b ? `${a} − ${b} = ${a-b}` : `${b} − ${a} = ${b-a}`):`${a} + ${b} = ${a+b}`;   // bản V0: không ra số âm
    return {topic:tr('Bài toán có lời văn','Word problems'), q:q+tr('<br><small>Chọn phép tính đúng</small>','<br><small>Choose the right number sentence</small>'), a:right,
      opts:[right, wrong, `${a} ${op} ${b} = ${c+1}`], say:q+tr(' Bé chọn phép tính đúng nhé.',' Choose the right number sentence.'), bar}; }
  return Q(tr('Bài toán có lời văn','Word problems'), q, numOpts(c, big?10:2), {say:q, bar}); };
const G1_LEN_THINGS = [['bút chì','pencil'],['thước kẻ','ruler'],['que tính','counting stick'],['quyển sách','book'],['cái lá','leaf'],['sợi dây','string'],['cục tẩy','eraser']];
const g1Length = () => { const k=rnd(4);
  if(k===0){ const [x,y]=shuffle(G1_LEN_THINGS.slice()).slice(0,2), a=randInt(3,20); let b; do{ b=randInt(3,20); }while(b===a);
    const longer=Math.random()<0.5, ans=(a>b)===longer?x:y;
    const q=tr(`${x[0][0].toUpperCase()+x[0].slice(1)} dài ${a} cm, ${y[0]} dài ${b} cm. Vật nào ${longer?'dài':'ngắn'} hơn?`,`The ${x[1]} is ${a} cm and the ${y[1]} is ${b} cm. Which is ${longer?'longer':'shorter'}?`);
    return {topic:tr('Đo độ dài','Measuring length'), q, a:tr(ans[0],ans[1]), opts:[tr(x[0],x[1]), tr(y[0],y[1])], say:q}; }
  if(k===1){ const u1=randInt(0,8), u2=randInt(1,9-u1), t1=randInt(0,4), t2=randInt(0,4), a=t1*10+u1 || 2, b=t2*10+u2, c=a+b; const r=numOpts(c,5,v=>v+' cm');   // bản V0: cộng cm không nhớ (có nhớ là lớp 2)
    return {topic:tr('Đo độ dài','Measuring length'), q:`${a} cm + ${b} cm = ?`, a:r.a, opts:r.opts, say:tr(`${a} xăng-ti-mét cộng ${b} xăng-ti-mét bằng bao nhiêu?`,`${a} centimetres plus ${b} centimetres is?`)}; }
  if(k===2){ const a=randInt(10,90), b=randInt(1,a-1); if((a%10)<(b%10)) return g1Length(); const r=numOpts(a-b,5,v=>v+' cm');
    return {topic:tr('Đo độ dài','Measuring length'), q:`${a} cm − ${b} cm = ?`, a:r.a, opts:r.opts, say:tr(`${a} xăng-ti-mét trừ ${b} xăng-ti-mét bằng bao nhiêu?`,`${a} centimetres minus ${b} centimetres is?`)}; }
  const it=pick([['Xăng-ti-mét viết tắt là gì?|How do we write centimetre in short?','cm',['kg','l','m²']],
    ['Đơn vị đo độ dài em học ở lớp 1 là gì?|Which unit of length do you learn in grade 1?','Xăng-ti-mét|Centimetre',['Ki-lô-gam|Kilogram','Lít|Litre','Giờ|Hour']],
    ['Không có thước, em có thể đo cái bàn bằng gì?|With no ruler, what can you use to measure a table?','✋ Gang tay|✋ Hand spans',['👂 Tai|👂 Ears','👁️ Mắt|👁️ Eyes','👃 Mũi|👃 Nose']],
    ['Đo chiều dài lớp học bằng gì cho nhanh?|What is a quick way to measure the classroom?','👣 Bước chân|👣 Footsteps',['✋ Ngón tay|✋ Fingers','🦷 Răng|🦷 Teeth','👁️ Mắt|👁️ Eyes']],
    ['Khi đo bằng thước, em đặt vạch số mấy ở đầu vật?|When measuring with a ruler, which mark do you line up with the start of the object?','0',['1','5','10']]]);
  const q=T(it[0]); return {topic:tr('Đo độ dài','Measuring length'), q, a:T(it[1]), opts:[it[1],...it[2]].map(T), say:q}; };
const g1Cal = () => { const k=rnd(3);
  if(k===0){ const q=mnDay(); q.topic=tr('Ngày trong tuần, xem lịch','Days of the week and calendar'); return q; }
  if(k===1){ const i=rnd(5), d=randInt(1,20), j=randInt(i+1,6), dd=d+(j-i), D=LANG==='en'?MN_DAYS_EN:MN_DAYS_VI;
    const q=tr(`Hôm nay là <b>${MN_DAYS_VI[i]}</b>, ngày <b>${d}</b>. ${MN_DAYS_VI[j]} tuần này là ngày mấy?`,`Today is <b>${MN_DAYS_EN[i]}</b> the <b>${d}</b>. What date is ${MN_DAYS_EN[j]} this week?`);
    return {topic:tr('Ngày trong tuần, xem lịch','Days of the week and calendar'), q, a:String(dd), opts:[dd,dd+1,dd-1,d].filter((x,k2,s)=>s.indexOf(x)===k2).map(String), say:plain(q)}; }
  const it=pick([['Một tuần lễ có mấy ngày?|How many days are in a week?','7',['5','6','10']],['Ngày đầu tiên đi học trong tuần là thứ mấy?|Which is the first school day of the week?','Thứ Hai|Monday',['Chủ nhật|Sunday','Thứ Bảy|Saturday','Thứ Năm|Thursday']],
    ['Bé được nghỉ học vào những ngày nào?|Which days are there no school?','Thứ Bảy, Chủ nhật|Saturday and Sunday',['Thứ Hai, thứ Ba|Monday and Tuesday','Thứ Tư, thứ Năm|Wednesday and Thursday','Thứ Sáu, thứ Hai|Friday and Monday']],
    ['Ngày sau thứ Bảy là ngày nào?|Which day comes after Saturday?','Chủ nhật|Sunday',['Thứ Hai|Monday','Thứ Sáu|Friday','Thứ Ba|Tuesday']]]);
  const q=T(it[0]); return {topic:tr('Ngày trong tuần, xem lịch','Days of the week and calendar'), q, a:T(it[1]), opts:[it[1],...it[2]].map(T), say:q}; };
const G1_SHP = [['🔺','hình tam giác','triangles'],['⚪','hình tròn','circles'],['⬛','hình vuông','squares'],['⭐','ngôi sao','stars']];
const g1CountShapes = () => { const [e,vi,en]=pick(G1_SHP), n=randInt(2,7), others=G1_SHP.filter(x=>x[0]!==e).map(x=>x[0]), seq=shuffle([...Array(n)].map(()=>e).concat([...Array(randInt(3,6))].map(()=>pick(others))));
  const q=tr(`Có mấy ${vi}?`,`How many ${en}?`);
  return {topic:tr('Đếm hình','Counting shapes'), q:`<span class="emo" style="font-size:.6em;letter-spacing:3px">${seq.join('')}</span><br>${q}`, a:String(n), opts:mnNums(n,1), say:q}; };
const G1_3D = bank('Khối lập phương, khối hộp chữ nhật|Cubes and cuboids', [
  ['Con xúc xắc 🎲 có dạng khối gì?|What shape is a dice 🎲?','Khối lập phương|Cube',['Khối hộp chữ nhật|Cuboid','Hình vuông|Square','Hình tròn|Circle']],
  ['Viên gạch 🧱 có dạng khối gì?|What shape is a brick 🧱?','Khối hộp chữ nhật|Cuboid',['Khối lập phương|Cube','Hình tam giác|Triangle','Hình tròn|Circle']],
  ['Quyển sách 📕 có dạng khối gì?|What shape is a book 📕?','Khối hộp chữ nhật|Cuboid',['Khối lập phương|Cube','Hình tròn|Circle','Hình tam giác|Triangle']],
  ['Khối Rubik có dạng khối gì?|What shape is a Rubik\'s cube?','Khối lập phương|Cube',['Khối hộp chữ nhật|Cuboid','Hình tròn|Circle','Hình tam giác|Triangle']],
  ['Cái tủ lạnh có dạng khối gì?|What shape is a fridge?','Khối hộp chữ nhật|Cuboid',['Khối lập phương|Cube','Hình tròn|Circle','Hình vuông|Square']],
  ['Các mặt của khối lập phương là hình gì?|What shape are the faces of a cube?','Hình vuông|Squares',['Hình tròn|Circles','Hình tam giác|Triangles','Ngôi sao|Stars']],
  ['Khối lập phương có mấy mặt?|How many faces does a cube have?','6',['4','5','8']],
  ['Hộp bánh dài 🎁 có dạng khối gì?|What shape is a long gift box 🎁?','Khối hộp chữ nhật|Cuboid',['Khối lập phương|Cube','Hình tròn|Circle','Hình tam giác|Triangle']],
  ['Hộp sữa 🥛 hình hộp dài có dạng khối gì?|What shape is a long milk carton?','Khối hộp chữ nhật|Cuboid',['Khối lập phương|Cube','Hình tròn|Circle','Hình vuông|Square']],
  ['Khối gỗ có 6 mặt là hình vuông bằng nhau là khối gì?|A wooden block with 6 equal square faces is a…','Khối lập phương|Cube',['Khối hộp chữ nhật|Cuboid','Hình tam giác|Triangle','Hình tròn|Circle']],
  ['Cái tủ quần áo có dạng khối gì?|What shape is a wardrobe?','Khối hộp chữ nhật|Cuboid',['Khối lập phương|Cube','Hình tròn|Circle','Hình tam giác|Triangle']],
  ['Hộp phấn vuông, các cạnh dài bằng nhau, có dạng khối gì?|A box of chalk with all edges equal is a…','Khối lập phương|Cube',['Khối hộp chữ nhật|Cuboid','Hình tròn|Circle','Hình vuông|Square']],
  ['Khối hộp chữ nhật có mấy mặt?|How many faces does a cuboid have?','6',['4','5','8']],
  ['Cái ti vi 📺 có dạng gần giống khối gì?|A TV 📺 looks most like which shape?','Khối hộp chữ nhật|Cuboid',['Khối lập phương|Cube','Hình tròn|Circle','Hình tam giác|Triangle']],
  ['Khối nào có tất cả các mặt là hình vuông?|Which shape has only square faces?','Khối lập phương|Cube',['Khối hộp chữ nhật|Cuboid','Hình tròn|Circle','Hình tam giác|Triangle']]]);
const g1_3D = () => { const q=G1_3D(); q.say=mnSpeak(q.q); return q; };
const G1_FLAT = bank('Hình phẳng|Flat shapes', [
  ['Mặt đồng hồ treo tường có dạng hình gì?|What shape is a wall clock face?','Hình tròn|Circle',['Hình vuông|Square','Hình tam giác|Triangle','Hình chữ nhật|Rectangle']],
  ['Cánh cửa ra vào có dạng hình gì?|What shape is a door?','Hình chữ nhật|Rectangle',['Hình tròn|Circle','Hình tam giác|Triangle','Hình vuông|Square']],
  ['Chiếc khăn mùi xoa có 4 cạnh bằng nhau có dạng hình gì?|A handkerchief with 4 equal sides is a…','Hình vuông|Square',['Hình tròn|Circle','Hình tam giác|Triangle','Hình chữ nhật|Rectangle']],
  ['Biển báo "nguy hiểm" có 3 cạnh có dạng hình gì?|A warning sign with 3 sides is a…','Hình tam giác|Triangle',['Hình tròn|Circle','Hình vuông|Square','Hình chữ nhật|Rectangle']],
  ['Mặt quyển vở có dạng hình gì?|What shape is the cover of a notebook?','Hình chữ nhật|Rectangle',['Hình tròn|Circle','Hình tam giác|Triangle','Hình vuông|Square']],
  ['Cái đĩa ăn cơm có dạng hình gì?|What shape is a plate?','Hình tròn|Circle',['Hình vuông|Square','Hình tam giác|Triangle','Hình chữ nhật|Rectangle']],
  ['Hình tam giác có mấy cạnh?|How many sides does a triangle have?','3',['4','5','2']],
  ['Hình vuông có mấy cạnh?|How many sides does a square have?','4',['3','5','6']],
  ['Hình nào không có cạnh nào?|Which shape has no straight sides?','Hình tròn|Circle',['Hình vuông|Square','Hình tam giác|Triangle','Hình chữ nhật|Rectangle']],
  ['Chiếc bánh chưng vuông vức có dạng hình gì?|A square rice cake (bánh chưng) is a…','Hình vuông|Square',['Hình tròn|Circle','Hình tam giác|Triangle','Hình chữ nhật|Rectangle']],
  ['Cái bảng đen trong lớp có dạng hình gì?|What shape is the classroom board?','Hình chữ nhật|Rectangle',['Hình tròn|Circle','Hình tam giác|Triangle','Hình vuông|Square']]]);
const g1Flat = () => { const q=G1_FLAT(); q.say=q.q; return q; };
const g1Cmp10 = () => { const a=randInt(0,10), b=pick([a,randInt(0,10)]), s=a>b?'>':a<b?'<':'=';
  return Q(tr('So sánh số','Comparing numbers'), `${a} ☐ ${b}`, {a:s, opts:['>','<','=']}, {say:tr(`So sánh ${a} và ${b}`,`Compare ${a} and ${b}`)}); };
const g1Pos = () => { const q=mnPos(); q.topic=tr('Vị trí, định hướng','Positions'); return q; };
const g1Pat = () => { const q=mnPattern(); q.topic=tr('Quy luật sắp xếp','Patterns'); return q; };

/* TOÁN LỚP 2 (CT 2018, TT 101/2026 không đổi môn Toán): số đến 1000, cộng trừ trong 1000 (nhớ không quá 1 lượt),
   tìm thành phần, bài toán nhiều hơn/ít hơn, ý nghĩa phép nhân – chia, dm/m/km, kg, lít, ngày – giờ – phút, lịch tháng,
   điểm – đoạn thẳng – đường gấp khúc – tứ giác – khối trụ – khối cầu, biểu đồ tranh, chắc chắn/có thể/không thể.
   Câu nào cũng có say (đọc to). */
function numVi3(n){
  if(n===1000) return 'một nghìn';
  if(n<100) return numVi(n);
  const h=Math.floor(n/100), r=n%100, head=VI_DIG[h]+' trăm';
  if(!r) return head;
  return head+' '+(r<10 ? 'linh '+VI_DIG[r] : numVi(r));
}
function numEn3(n){
  if(n===1000) return 'one thousand';
  if(n<100) return numEn(n);
  const h=Math.floor(n/100), r=n%100, head=EN_ONES[h]+' hundred';
  return r ? head+' and '+numEn(r) : head;
}
const T2 = (vi,en) => tr(vi,en);
/* số có 3 chữ số */
const g2Read = () => { const n=randInt(101,999), W=LANG==='en'?numEn3:numVi3;
  const alt=[...new Set([n, Math.floor(n/100)*100+(n%10)*10+Math.floor(n/10)%10, n+10, n-1, n+100>999?n-100:n+100].filter(x=>x>=101&&x<=999))].slice(0,4);
  if(Math.random()<0.5) return {topic:T2('Số đến 1000','Numbers to 1000'), q:T2(`Số <b>${n}</b> đọc là gì?`,`How do we read <b>${n}</b>?`), a:W(n), opts:alt.map(W), say:T2('Số này đọc là gì?','How do we read this number?')};
  const q=T2(`Số <b>${numVi3(n)}</b> viết là số nào?`,`Which number is <b>${numEn3(n)}</b>?`);
  return {topic:T2('Số đến 1000','Numbers to 1000'), q, a:String(n), opts:alt.map(String), say:plain(q)}; };
const g2Place = () => { const h=randInt(1,9), t=randInt(0,9), u=randInt(0,9), n=h*100+t*10+u, k=rnd(3);
  if(k===0){ const r=numOpts(n,10); const q=T2(`${h} trăm, ${t} chục và ${u} đơn vị là số nào?`,`${h} hundreds, ${t} tens and ${u} ones make which number?`);
    return {topic:T2('Trăm, chục, đơn vị','Hundreds, tens and ones'), q, a:r.a, opts:r.opts, say:q}; }
  if(k===1){ const q=T2(`${n} = ${h*100} + ${t*10} + ☐`,`${n} = ${h*100} + ${t*10} + ☐`); const r=numOpts(u,3);
    return {topic:T2('Trăm, chục, đơn vị','Hundreds, tens and ones'), q, a:r.a, opts:r.opts, say:T2(`${n} bằng ${h*100} cộng ${t*10} cộng mấy?`,`${n} equals ${h*100} plus ${t*10} plus what?`)}; }
  const q=T2(`Số ${n} có mấy trăm?`,`How many hundreds are in ${n}?`), r=numOpts(h,3);
  return {topic:T2('Trăm, chục, đơn vị','Hundreds, tens and ones'), q, a:r.a, opts:r.opts, say:q}; };
const g2Cmp = () => { const a=randInt(100,999); let b=Math.random()<0.5 ? a+pick([-1,1])*pick([1,10,100]) : randInt(100,999); if(b<100||b>999) b=a; if(Math.random()<0.15) b=a;
  const s=a>b?'>':a<b?'<':'='; return {topic:T2('So sánh số có ba chữ số','Comparing 3-digit numbers'), q:`${a} ☐ ${b}`, a:s, opts:['>','<','='], say:T2(`So sánh ${a} và ${b}`,`Compare ${a} and ${b}`)}; };
const g2Next = () => { const k=rnd(3);
  if(k<2){ const n=randInt(101,998), after=k===0, a=after?n+1:n-1, r=numOpts(a,10); const q=T2(`Số liền ${after?'sau':'trước'} của ${n} là số nào?`,`What number comes ${after?'after':'before'} ${n}?`);
    return {topic:T2('Số liền trước, liền sau','Before and after'), q, a:r.a, opts:r.opts, say:q}; }
  const h=randInt(1,8), q=T2(`Số tròn trăm nào đứng ngay sau ${h*100}?`,`Which hundred comes right after ${h*100}?`);
  return {topic:T2('Số liền trước, liền sau','Before and after'), q, a:String(h*100+100), opts:[h*100+100,h*100+10,h*100+1,h*100-100].filter(x=>x>0).map(String), say:q}; };
/* cộng trừ trong 1000: không nhớ hoặc nhớ đúng 1 lượt */
const carries = (a,b) => ((a%10)+(b%10)>=10) + ((Math.floor(a/10)%10)+(Math.floor(b/10)%10)+((a%10)+(b%10)>=10)>=10);
const borrows = (a,b) => ((a%10)<(b%10)) + ((Math.floor(a/10)%10)-((a%10)<(b%10)) < Math.floor(b/10)%10);
const g2Add1000 = () => { let a,b; do{ a=randInt(100,800); b=randInt(10,999-a); }while(carries(a,b)>1);
  const r=numOpts(a+b,10); return {topic:T2('Cộng trong phạm vi 1000','Adding within 1000'), q:`${a} + ${b} = ?`, a:r.a, opts:r.opts, say:T2(`${a} cộng ${b} bằng mấy?`,`What is ${a} plus ${b}?`)}; };
const g2Sub1000 = () => { let a,b; do{ a=randInt(150,999); b=randInt(10,a-10); }while(borrows(a,b)>1);
  const r=numOpts(a-b,10); return {topic:T2('Trừ trong phạm vi 1000','Subtracting within 1000'), q:`${a} − ${b} = ?`, a:r.a, opts:r.opts, say:T2(`${a} trừ ${b} bằng mấy?`,`What is ${a} minus ${b}?`)}; };
const g2Mental = () => { const k=rnd(3);
  if(k===0){ const a=randInt(2,9), b=randInt(11-a,9), r=numOpts(a+b,3); return {topic:T2('Tính nhẩm','Mental maths'), q:`${a} + ${b} = ?`, a:r.a, opts:r.opts, say:T2(`${a} cộng ${b} bằng mấy?`,`What is ${a} plus ${b}?`)}; }
  if(k===1){ const a=randInt(11,18), b=randInt(a-9,9), r=numOpts(a-b,3); return {topic:T2('Tính nhẩm','Mental maths'), q:`${a} − ${b} = ?`, a:r.a, opts:r.opts, say:T2(`${a} trừ ${b} bằng mấy?`,`What is ${a} minus ${b}?`)}; }
  const a=randInt(1,8)*100, b=randInt(1,(1000-a)/100)*100, add=Math.random()<0.5, x=add?a:a+b, r=numOpts(add?a+b:a,100);
  return {topic:T2('Tính nhẩm','Mental maths'), q:`${x} ${add?'+':'−'} ${b} = ?`, a:r.a, opts:r.opts, say:T2(`${x} ${add?'cộng':'trừ'} ${b} bằng mấy?`,`What is ${x} ${add?'plus':'minus'} ${b}?`)}; };
/* tìm thành phần chưa biết */
const g2Find = () => { const k=rnd(3), a=randInt(12,60), b=randInt(5,39), s=a+b;
  if(k===0){ const r=numOpts(b,10); return {topic:T2('Tìm số hạng, số bị trừ, số trừ','Missing numbers'), q:`${a} + ☐ = ${s}`, a:r.a, opts:r.opts, say:T2(`${a} cộng mấy bằng ${s}?`,`${a} plus what makes ${s}?`)}; }
  if(k===1){ const r=numOpts(s,10); return {topic:T2('Tìm số hạng, số bị trừ, số trừ','Missing numbers'), q:`☐ − ${b} = ${a}`, a:r.a, opts:r.opts, say:T2(`Số nào trừ ${b} bằng ${a}?`,`What number minus ${b} makes ${a}?`)}; }
  const r=numOpts(b,10); return {topic:T2('Tìm số hạng, số bị trừ, số trừ','Missing numbers'), q:`${s} − ☐ = ${a}`, a:r.a, opts:r.opts, say:T2(`${s} trừ mấy bằng ${a}?`,`${s} minus what makes ${a}?`)}; };
/* bài toán có lời văn */
const G2_PAIRS = [['Mai','Nam'],['Lan','Hùng'],['An','Bình'],['Hoa','Minh']];
const G2_ITEMS = [['bông hoa','flowers'],['quyển vở','notebooks'],['viên bi','marbles'],['nhãn vở','stickers'],['quả cam','oranges']];
const g2Word = () => { const [x,y]=pick(G2_PAIRS), [vi,en]=pick(G2_ITEMS), k=rnd(4);
  if(k<2){ const a=randInt(12,60), d=randInt(3,25), more=k===0, ans=more?a+d:a-d; if(ans<1) return g2Word();
    const q=T2(`${x} có ${a} ${vi}. ${y} có ${more?'nhiều':'ít'} hơn ${x} ${d} ${vi}. Hỏi ${y} có bao nhiêu ${vi}?`,
      `${x} has ${a} ${en}. ${y} has ${d} ${more?'more':'fewer'} than ${x}. How many ${en} does ${y} have?`);
    const r=numOpts(ans,6); return {topic:T2('Bài toán nhiều hơn, ít hơn','More than, fewer than'), q, a:r.a, opts:r.opts, say:q, bar:{type:'compare', rows:[{v:a, name:x}, {v:ans, name:y, unknown:true}], diff:{v:d}}}; }
  if(k===2){ const m=pick([2,5]), g=randInt(2,10); const q=T2(`Mỗi đĩa có ${m} cái bánh. ${g} đĩa như thế có bao nhiêu cái bánh?`,`Each plate has ${m} cakes. How many cakes are on ${g} plates?`);
    const r=numOpts(m*g,m); return {topic:T2('Bài toán nhân, chia','Times and sharing problems'), q, a:r.a, opts:r.opts, say:q, bar:{type:'groups', n:g, each:{v:m}, total:{v:m*g, unknown:true}}}; }
  const m=pick([2,5]), g=randInt(2,10); const q=T2(`Có ${m*g} cái kẹo chia đều cho ${m} bạn. Mỗi bạn được mấy cái kẹo?`,`${m*g} sweets are shared equally by ${m} children. How many does each child get?`);
  const r=numOpts(g,3); return {topic:T2('Bài toán nhân, chia','Times and sharing problems'), q, a:r.a, opts:r.opts, say:q, bar:{type:'groups', n:m, each:{v:g, unknown:true}, total:{v:m*g}}}; };
/* ý nghĩa phép nhân, chia và tên thành phần */
const g2MulMean = () => { const k=rnd(4);
  if(k===0){ const m=randInt(2,5), g=randInt(2,5); const sum=Array(g).fill(m).join(' + ');
    return {topic:T2('Phép nhân, phép chia','Multiplication and division'), q:`${sum} = ?`, a:`${m} × ${g}`, opts:[`${m} × ${g}`, `${m} + ${g}`, `${m} × ${g+1}`, `${m+g} × ${m}`], say:T2(`${sum} viết thành phép nhân nào?`,`Which multiplication is ${sum}?`)}; }
  if(k===1){ const a=pick([2,5]), b=randInt(2,10); const q=T2(`Trong phép nhân ${a} × ${b} = ${a*b}, số ${a*b} gọi là gì?`,`In ${a} × ${b} = ${a*b}, what is ${a*b} called?`);
    return {topic:T2('Phép nhân, phép chia','Multiplication and division'), q, a:T2('Tích','Product'), opts:[T2('Tích','Product'),T2('Thừa số','Factor'),T2('Tổng','Sum'),T2('Thương','Quotient')], say:q}; }
  if(k===2){ const a=pick([2,5]), b=randInt(2,10); const q=T2(`Trong phép chia ${a*b} : ${a} = ${b}, số ${a*b} gọi là gì?`,`In ${a*b} : ${a} = ${b}, what is ${a*b} called?`);
    return {topic:T2('Phép nhân, phép chia','Multiplication and division'), q, a:T2('Số bị chia','Dividend'), opts:[T2('Số bị chia','Dividend'),T2('Số chia','Divisor'),T2('Thương','Quotient'),T2('Tích','Product')], say:q}; }
  const a=pick([2,5]), b=randInt(2,10); const q=T2(`Trong phép chia ${a*b} : ${a} = ${b}, số ${b} gọi là gì?`,`In ${a*b} : ${a} = ${b}, what is ${b} called?`);
  return {topic:T2('Phép nhân, phép chia','Multiplication and division'), q, a:T2('Thương','Quotient'), opts:[T2('Thương','Quotient'),T2('Số chia','Divisor'),T2('Số bị chia','Dividend'),T2('Hiệu','Difference')], say:q}; };
/* đo lường */
const g2Measure = () => { const k=rnd(6);
  if(k===0){ const d=randInt(1,9), q=T2(`${d} dm = ? cm`,`${d} dm = ? cm`), r=numOpts(d*10,10);
    return {topic:T2('Đề-xi-mét, mét, ki-lô-mét','Decimetres, metres, kilometres'), q, a:r.a, opts:r.opts, say:T2(`${d} đề-xi-mét bằng bao nhiêu xăng-ti-mét?`,`${d} decimetres is how many centimetres?`)}; }
  if(k===1){ const m=randInt(1,9), q=T2(`${m} m = ? dm`,`${m} m = ? dm`), r=numOpts(m*10,10);
    return {topic:T2('Đề-xi-mét, mét, ki-lô-mét','Decimetres, metres, kilometres'), q, a:r.a, opts:r.opts, say:T2(`${m} mét bằng bao nhiêu đề-xi-mét?`,`${m} metres is how many decimetres?`)}; }
  if(k===2){ const it=pick([['Quãng đường từ Hà Nội đến Hải Phòng khoảng 100 …|The road from Hanoi to Hai Phong is about 100 …','km',['m','dm','cm']],
      ['Chiếc bút chì dài khoảng 15 …|A pencil is about 15 … long','cm',['m','km','dm']],['Cửa lớp học cao khoảng 2 …|The classroom door is about 2 … tall','m',['km','cm','kg']],
      ['Gang tay của em dài khoảng 1 …|Your hand span is about 1 …','dm',['km','m','kg']],['1 m = ? cm|1 m = ? cm','100',['10','1000','1']],['1 km = ? m|1 km = ? m','1000',['100','10','10 000']]]);
    const q=T(it[0]); return {topic:T2('Đề-xi-mét, mét, ki-lô-mét','Decimetres, metres, kilometres'), q, a:it[1], opts:[it[1],...it[2]], say:q}; }
  if(k===3){ const a=randInt(2,30), b=randInt(2,30), q=T2(`Bao gạo nặng ${a} kg, bao đỗ nặng ${b} kg. Cả hai bao nặng bao nhiêu ki-lô-gam?`,`A bag of rice weighs ${a} kg and a bag of beans ${b} kg. How heavy are they together?`);
    const r=numOpts(a+b,5,v=>v+' kg'); return {topic:T2('Ki-lô-gam, lít','Kilograms and litres'), q, a:r.a, opts:r.opts, say:q}; }
  if(k===4){ const a=randInt(10,40), b=randInt(2,a-2), q=T2(`Thùng có ${a} l nước, đã dùng ${b} l. Thùng còn bao nhiêu lít nước?`,`A tank has ${a} l of water. ${b} l are used. How much is left?`);
    const r=numOpts(a-b,5,v=>v+' l'); return {topic:T2('Ki-lô-gam, lít','Kilograms and litres'), q, a:r.a, opts:r.opts, say:q}; }
  const it=pick([['Dùng cái gì để biết quả dưa nặng bao nhiêu?|What do you use to find how heavy a melon is?','⚖️ Cái cân|⚖️ Scales',['📏 Cái thước|📏 Ruler','⏰ Đồng hồ|⏰ Clock','🌡️ Nhiệt kế|🌡️ Thermometer']],
    ['Lít dùng để đo gì?|What do we measure in litres?','💧 Lượng nước, sữa, dầu|💧 Water, milk, oil',['📏 Độ dài|📏 Length','⏰ Thời gian|⏰ Time','⚖️ Cân nặng|⚖️ Weight']],
    ['Ki-lô-gam viết tắt là gì?|How do we write kilogram in short?','kg',['km','l','dm']],
    ['Vật nào nặng hơn?|Which is heavier?','🍉 Quả dưa hấu|🍉 A watermelon',['🍃 Chiếc lá|🍃 A leaf','✏️ Bút chì|✏️ A pencil','📄 Tờ giấy|📄 A sheet of paper']]]);
  const q=T(it[0]); return {topic:T2('Ki-lô-gam, lít','Kilograms and litres'), q, a:T(it[1]), opts:[it[1],...it[2]].map(T), say:q}; };
/* thời gian */
const MONTH_DAYS=[31,28,31,30,31,30,31,31,30,31,30,31];
const g2Time = () => { const k=rnd(5);
  if(k===0){ const it=pick([['1 ngày có bao nhiêu giờ?|How many hours are in a day?','24',['12','60','7']],['1 giờ có bao nhiêu phút?|How many minutes are in an hour?','60',['24','100','30']],
      ['Kim phút chỉ số 6 thì là mấy phút?|The minute hand points to 6. How many minutes past?','30',['6','15','60']],['Kim phút chỉ số 3 thì là mấy phút?|The minute hand points to 3. How many minutes past?','15',['3','30','45']],
      ['14 giờ còn gọi là mấy giờ chiều?|What time in the afternoon is 14:00?','2',['4','12','10']],['20 giờ còn gọi là mấy giờ tối?|What time in the evening is 20:00?','8',['10','2','6']],
      ['1 tuần lễ có mấy ngày?|How many days are in a week?','7',['5','10','30']],['Kim phút chỉ số 9 thì là mấy phút?|The minute hand points to 9. How many minutes past?','45',['9','30','15']],
      ['15 giờ còn gọi là mấy giờ chiều?|What time in the afternoon is 15:00?','3',['5','1','12']],['17 giờ còn gọi là mấy giờ chiều?|What time in the afternoon is 17:00?','5',['7','3','10']],
      ['21 giờ còn gọi là mấy giờ tối?|What time in the evening is 21:00?','9',['11','12','7']],['Kim phút chỉ số 12, kim giờ chỉ số 7. Đồng hồ chỉ mấy giờ?|The minute hand is on 12 and the hour hand on 7. What time is it?','7',['12','8','6']]]);
    const q=T(it[0]); return {topic:T2('Ngày, giờ, phút','Days, hours, minutes'), q, a:it[1], opts:[it[1],...it[2]], say:q}; }
  if(k===1){ const h=randInt(1,11), half=Math.random()<0.5, q=T2(`Đồng hồ chỉ kim giờ ở giữa số ${h} và ${h+1}, kim phút chỉ số ${half?6:3}. Bây giờ là mấy giờ?`,`The hour hand is between ${h} and ${h+1} and the minute hand points to ${half?6:3}. What time is it?`);
    const A=half?T2(`${h} giờ 30 phút`,`${h}:30`):T2(`${h} giờ 15 phút`,`${h}:15`);
    return {topic:T2('Xem đồng hồ','Telling the time'), q, a:A, opts:[A, half?T2(`${h} giờ 15 phút`,`${h}:15`):T2(`${h} giờ 30 phút`,`${h}:30`), T2(`${h+1} giờ`,`${h+1}:00`), T2(`6 giờ ${h} phút`,`6:${String(h).padStart(2,'0')}`)], say:q}; }
  if(k===2){ const m=randInt(1,12), d=MONTH_DAYS[m-1], q=T2(`Tháng ${m} (năm thường) có bao nhiêu ngày?`,`How many days are in month ${m} (in a normal year)?`);
    return {topic:T2('Xem lịch','Reading a calendar'), q, a:String(d), opts:['28','30','31','29'], say:q}; }
  const days=LANG==='en'?MN_DAYS_EN:MN_DAYS_VI, s=randInt(0,6), dd=randInt(1,20), plus=pick([7,1,2,14]), q=T2(`Ngày ${dd} là ${days[s]}. Ngày ${dd+plus} là thứ mấy?`,`Day ${dd} is a ${days[s]}. What day is day ${dd+plus}?`);
  return {topic:T2('Xem lịch','Reading a calendar'), q, a:days[(s+plus)%7], opts:[...new Set([days[(s+plus)%7], days[(s+plus+1)%7], days[(s+6+plus)%7], days[s===(s+plus)%7?(s+3)%7:s]])], say:q}; };
/* hình học */
const G2_GEO = bank('Hình học|Shapes and lines', [
  ['Đường gấp khúc gồm 3 đoạn dài 2 cm, 3 cm, 4 cm. Đường gấp khúc dài bao nhiêu?|A broken line has parts of 2 cm, 3 cm and 4 cm. How long is it?','9 cm',['7 cm','24 cm','5 cm']],
  ['Đường gấp khúc gồm 4 đoạn, mỗi đoạn dài 5 cm. Đường gấp khúc dài bao nhiêu?|A broken line has 4 parts of 5 cm each. How long is it?','20 cm',['9 cm','15 cm','25 cm']],
  ['Hình tứ giác có mấy cạnh?|How many sides does a quadrilateral have?','4',['3','5','6']],
  ['Hình nào là hình tứ giác?|Which shape is a quadrilateral?','Hình có 4 cạnh, 4 đỉnh|A shape with 4 sides and 4 corners',['Hình có 3 cạnh|A shape with 3 sides','Hình tròn|A circle','Hình có 5 cạnh|A shape with 5 sides']],
  ['Đoạn thẳng AB có mấy điểm đầu mút?|How many end points does line segment AB have?','2',['1','3','0']],
  ['Ba điểm cùng nằm trên một đường thẳng gọi là gì?|Three points on one straight line are called…','Ba điểm thẳng hàng|Points in a line',['Ba điểm tròn|Round points','Đường cong|A curve','Hình tam giác|A triangle']],
  ['Đường thẳng khác đoạn thẳng ở chỗ nào?|How is a straight line different from a line segment?','Đường thẳng kéo dài mãi hai phía|A line goes on forever both ways',['Đường thẳng bị cong|A line is curved','Đường thẳng có 2 đầu mút|A line has 2 end points','Không khác gì|No difference']],
  ['Cái lon sữa có dạng khối gì?|What solid shape is a milk can?','Khối trụ|Cylinder',['Khối cầu|Sphere','Khối lập phương|Cube','Khối hộp chữ nhật|Cuboid']],
  ['Quả bóng có dạng khối gì?|What solid shape is a ball?','Khối cầu|Sphere',['Khối trụ|Cylinder','Khối lập phương|Cube','Khối hộp chữ nhật|Cuboid']],
  ['Khối nào lăn được về mọi phía?|Which solid can roll in every direction?','Khối cầu|Sphere',['Khối trụ|Cylinder','Khối lập phương|Cube','Khối hộp chữ nhật|Cuboid']],
  ['Đường nào giống cầu vồng?|Which line looks like a rainbow?','Đường cong|A curved line',['Đường thẳng|A straight line','Đoạn thẳng|A line segment','Đường gấp khúc|A broken line']]]);
const g2Geo = () => { const q=G2_GEO(); q.say=q.q; return q; };
/* thống kê – xác suất */
const G2_FRUIT=[['🍎','táo','apples'],['🍌','chuối','bananas'],['🍊','cam','oranges'],['🍇','nho','grapes']];
/* DL1 (bản 304): hàng có tên, mỗi hình một ô vuông bằng nhau, thẳng cột; thỉnh thoảng một hình là hai quả (luôn có chú thích) */
const g2Pict = (fs, ns, per) => `<table class="mpict">${fs.map((f,i)=>`<tr><th>${T2(f[1],f[2])}</th>${Array.from({length:7},(_,k)=>`<td>${k<ns[i] ? f[0] : ''}</td>`).join('')}</tr>`).join('')}</table>${per>1 ? `<small class="mkey">${T2(`Mỗi hình là ${per} quả`,`Each picture means ${per}`)}</small><br>` : ''}`;
const g2Chart = () => { const fs=shuffle(G2_FRUIT.slice()).slice(0,3), ns=distinct(3,()=>randInt(1,7)); if(ns.length<3) return g2Chart();
  const per=Math.random()<0.2 ? 2 : 1, k=per===2 ? 0 : rnd(4), top=T2('Biểu đồ tranh, kiểm đếm','Picture graphs and tallies'), nm=f=>T2(f[1],f[2]), look=T2('Nhìn biểu đồ tranh. ','Look at the picture graph. ')+(per>1 ? T2(`Mỗi hình là ${per} quả. `,`Each picture means ${per}. `) : '');
  const mk=(ask, o)=>({topic:top, q:`${T2('Biểu đồ tranh: số quả mỗi loại','Picture graph: how many of each fruit')}${g2Pict(fs, ns, per)}${ask}`, a:o.a, opts:o.opts, say:look+ask});
  if(k===0){ const i=rnd(3); return mk(T2(`Có mấy quả ${fs[i][1]}?`,`How many ${fs[i][2]}?`), numOpts(ns[i]*per,3)); }
  if(k===3){ const [a,b]=[0,1,2].sort((x,y)=>ns[y]-ns[x]).slice(0,2); return mk(T2(`Số quả ${fs[a][1]} nhiều hơn số quả ${fs[b][1]} là mấy?`,`How many more ${fs[a][2]} than ${fs[b][2]}?`), numOpts(ns[a]-ns[b],3)); }
  const big=k===1, i=ns.indexOf(big ? Math.max(...ns) : Math.min(...ns)); return mk(T2(`Loại quả nào ${big?'nhiều':'ít'} nhất?`,`Which fruit has the ${big?'most':'fewest'}?`), {a:nm(fs[i]), opts:fs.map(nm)}); };
const G2_CHANCE = bank('Chắc chắn, có thể, không thể|Certain, possible, impossible', [
  ['Hộp chỉ có bi đỏ. Lấy 1 viên, viên bi lấy ra ___ là bi đỏ.|A box has only red marbles. The marble you take out ___ be red.','Chắc chắn|Will certainly',['Có thể|Might','Không thể|Cannot']],
  ['Hộp chỉ có bi đỏ. Lấy 1 viên, viên bi lấy ra ___ là bi xanh.|A box has only red marbles. The marble you take out ___ be blue.','Không thể|Cannot',['Chắc chắn|Will certainly','Có thể|Might']],
  ['Hộp có bi đỏ và bi xanh. Lấy 1 viên, viên bi lấy ra ___ là bi xanh.|A box has red and blue marbles. The marble you take out ___ be blue.','Có thể|Might',['Chắc chắn|Will certainly','Không thể|Cannot']],
  ['Ngày mai mặt trời ___ mọc ở hướng đông.|Tomorrow the sun ___ rise in the east.','Chắc chắn|Will certainly',['Có thể|Might','Không thể|Cannot']],
  ['Con mèo ___ biết bay như chim.|A cat ___ fly like a bird.','Không thể|Cannot',['Chắc chắn|Will certainly','Có thể|Might']],
  ['Chiều nay trời ___ mưa.|It ___ rain this afternoon.','Có thể|Might',['Chắc chắn|Will certainly','Không thể|Cannot']],
  ['Tung đồng xu, mặt sấp ___ xuất hiện.|Toss a coin: tails ___ come up.','Có thể|Might',['Chắc chắn|Will certainly','Không thể|Cannot']],
  ['Sau thứ Hai ___ là thứ Ba.|After Monday ___ comes Tuesday.','Chắc chắn|Will certainly',['Có thể|Might','Không thể|Cannot']],
  ['Gieo xúc xắc 6 mặt, ___ ra mặt 7 chấm.|Roll a dice with 6 faces: you ___ get 7 dots.','Không thể|Cannot',['Chắc chắn|Will certainly','Có thể|Might']],
  ['Gieo xúc xắc 6 mặt, ___ ra mặt 6 chấm.|Roll a dice with 6 faces: you ___ get 6 dots.','Có thể|Might',['Chắc chắn|Will certainly','Không thể|Cannot']],
  ['Thả quả bóng từ trên tay, quả bóng ___ rơi xuống.|Let go of a ball: it ___ fall down.','Chắc chắn|Will certainly',['Có thể|Might','Không thể|Cannot']],
  ['Tháng sau ___ có 40 ngày.|Next month ___ have 40 days.','Không thể|Cannot',['Chắc chắn|Will certainly','Có thể|Might']],
  ['Bạn Lan ___ được điểm 10 trong bài kiểm tra tới.|Lan ___ get full marks in the next test.','Có thể|Might',['Chắc chắn|Will certainly','Không thể|Cannot']]]);
const g2Chance = () => { const q=G2_CHANCE(); q.say=q.q.replace('___','…'); return q; };

/* TOÁN LỚP 3 (CT GDPT 2018, TT 101/2026 không đổi môn Toán): số đến 10 000 và 100 000 (đọc, viết, cấu tạo, so sánh, làm tròn),
   số La Mã I–XX, cộng trừ trong 100 000, bảng nhân chia 2–9, nhân/chia với số có một chữ số (chia hết, chia có dư),
   gấp lên/giảm đi một số lần, số lớn gấp mấy lần số bé, một phần mấy, biểu thức số, tìm thừa số – số bị chia – số chia,
   bài toán hai bước tính, điểm ở giữa – trung điểm – góc vuông, hình tròn, hình chữ nhật – hình vuông – khối, chu vi, diện tích (cm²),
   mm – g – ml, nhiệt độ, xem đồng hồ đến phút, tháng – năm, tiền Việt Nam, bảng số liệu, khả năng xảy ra. Câu nào cũng đọc to. */
const fmtN = n => n>=10000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ') : String(n);   // 10 000 viết cách như SGK
const sayN = s => String(s).replace(/(\d)[  ](?=\d{3}\b)/g,'$1');                          // đọc "10000" liền số
const optN = (a, spread) => { const r=numOpts(a, spread); return {a:fmtN(+r.a), opts:r.opts.map(v=>fmtN(+v))}; };
function numVi5(n){
  if(n<1000) return numVi3(n);
  const th=Math.floor(n/1000), r=n%1000, head=numVi3(th)+' nghìn';
  if(!r) return head;
  return head+' '+(r<100 ? 'không trăm '+(r<10?'linh '+VI_DIG[r]:numVi(r)) : numVi3(r));
}
function numEn5(n){
  if(n<1000) return numEn3(n);
  const th=Math.floor(n/1000), r=n%1000, head=numEn3(th)+' thousand';
  return !r ? head : head+(r<100?' and ':' ')+numEn3(r);
}
const G3 = (topic, q, ans, say, extra={}) => Object.assign({topic, q, a:ans.a, opts:ans.opts, say:sayN(plain(say||q))}, extra);
/* LINT: giá trị của phương án thuần số / phân số / hỗn số ("0,5", "1/2", "2 1/2", "−3"); chữ hay có đơn vị → null */
const optVal = x => { const t=String(x).replace(/−/g,'-').trim(); let m;
  if((m=t.match(/^(-?)(\d+) (\d+)\/(\d+)$/))) return (m[1]?-1:1)*(+m[2]+ +m[3]/ +m[4]);
  if((m=t.match(/^(-?\d+)\/(\d+)$/))) return +m[2] ? +m[1]/ +m[2] : null;
  if(/^-?\d+([,.]\d+)?$/.test(t) && !/^-?\d{1,3}[.,]\d{3}$/.test(t)) return +t.replace(',','.'); return null; };
// LINT: không để hai phương án cùng giá trị (3/3 và 7/7, 1/2 và 6/12), không để phương án nhiễu bằng giá trị đáp án
const opt = (a, wrongs) => { const A=String(a), va=optVal(A), seen=va==null ? [] : [va], out=[A];
  for(const w of wrongs.map(String)){ if(out.includes(w)) continue; const v=optVal(w); if(v!=null && seen.some(x=>Math.abs(x-v)<1e-9)) continue; if(v!=null) seen.push(v); out.push(w); }
  return {a:A, opts:out}; };
const uniq = a => [...new Set(a)];
/* số đến 100 000 */
const g3Read = () => { const big=Math.random()<0.5, n=big?randInt(10001,99999):randInt(1001,9999), W=LANG==='en'?numEn5:numVi5;
  const d=String(n).split(''), sw=d.slice(), i=rnd(d.length-1); [sw[i],sw[i+1]]=[sw[i+1],sw[i]];
  const alt=uniq([n, +sw.join(''), n+(big?1000:100), n-(big?10:1)].filter(x=>x>=1000 && x<=99999));
  if(Math.random()<0.5) return {topic:T2('Số đến 100 000','Numbers to 100 000'), q:T2(`Số <b>${fmtN(n)}</b> đọc là gì?`,`How do we read <b>${fmtN(n)}</b>?`), a:W(n), opts:alt.map(W), say:T2('Số này đọc là gì?','How do we read this number?')};
  const q=T2(`Số <b>${numVi5(n)}</b> viết là số nào?`,`Which number is <b>${numEn5(n)}</b>?`);
  return {topic:T2('Số đến 100 000','Numbers to 100 000'), q, a:fmtN(n), opts:alt.map(fmtN), say:plain(q)}; };
const PLACE = () => LANG==='en' ? ['ones','tens','hundreds','thousands','ten thousands'] : ['đơn vị','chục','trăm','nghìn','chục nghìn'];
const g3Place = () => { const n=randInt(1001,99999), ds=String(n).split('').map(Number), L=ds.length, k=rnd(3), top=T2('Hàng chục nghìn, nghìn, trăm, chục, đơn vị','Place value');
  if(k===0){ const p=randInt(0,L-1), dg=ds[L-1-p]; if(ds.filter(x=>x===dg).length>1) return g3Place(); const PV=PLACE();
    return G3(top, T2(`Trong số ${fmtN(n)}, chữ số ${dg} ở hàng nào?`,`In ${fmtN(n)}, which place is the digit ${dg} in?`), opt(PV[p], shuffle(PV.slice(0,L).filter(x=>x!==PV[p])).slice(0,3))); }
  if(k===1){ const parts=ds.map((x,i)=>x*10**(L-1-i)).filter(Boolean); if(parts.length<2) return g3Place();
    return G3(top, `${parts.map(fmtN).join(' + ')} = ?`, optN(n, 100), T2(`${parts.join(' cộng ')} bằng bao nhiêu?`,`${parts.join(' plus ')} equals what?`)); }
  const th=Math.floor(n/1000), r=n%1000, W=(a,b)=>T2(`${a} nghìn và ${b} đơn vị`,`${a} thousands and ${b} ones`);
  return G3(top, T2(`Số ${fmtN(n)} gồm mấy nghìn và mấy đơn vị?`,`${fmtN(n)} is how many thousands and how many ones?`), opt(W(th,r), [W(th+1,r), W(r,th), W(th,(r+100)%1000)])); };
const g3Cmp = () => { const top=T2('So sánh các số trong phạm vi 100 000','Comparing numbers to 100 000');
  if(Math.random()<0.6){ const a=randInt(1000,99999); let b=Math.random()<0.6 ? a+pick([-1,1])*pick([1,10,100,1000,9000]) : randInt(1000,99999); if(b<1000||b>99999||Math.random()<0.12) b=a;
    const s=a>b?'>':a<b?'<':'='; return {topic:top, q:`${fmtN(a)} ☐ ${fmtN(b)}`, a:s, opts:['>','<','='], say:T2(`So sánh ${a} và ${b}`,`Compare ${a} and ${b}`)}; }
  const ns=distinct(4,()=>randInt(10000,99999)), big=Math.random()<0.5, a=big?Math.max(...ns):Math.min(...ns);
  return G3(top, T2(`Số nào ${big?'lớn':'bé'} nhất?`,`Which number is the ${big?'biggest':'smallest'}?`), {a:fmtN(a), opts:ns.map(fmtN)}); };
const g3Round = () => { const unit=pick([10,100,1000,10000]), n=unit===10000?randInt(10001,94999):randInt(1001,9949), r=Math.round(n/unit)*unit;
  if(n%unit===0) return g3Round();
  const UN=LANG==='en'?{10:'ten',100:'hundred',1000:'thousand',10000:'ten thousand'}:{10:'chục',100:'trăm',1000:'nghìn',10000:'chục nghìn'};
  const down=Math.floor(n/unit)*unit, up=down+unit;
  return G3(T2('Làm tròn số','Rounding'), T2(`Làm tròn số ${fmtN(n)} đến hàng ${UN[unit]}.`,`Round ${fmtN(n)} to the nearest ${UN[unit]}.`),
    {a:fmtN(r), opts:uniq([r, r===down?up:down, n, r===up?up+unit:Math.max(unit,down-unit)]).map(fmtN)}); };
const ROMAN = ['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX'];
const g3Roman = () => { const n=randInt(1,20);
  if(Math.random()<0.5) return G3(T2('Số La Mã','Roman numerals'), T2(`Số La Mã <b>${ROMAN[n]}</b> là số nào?`,`Which number is the Roman numeral <b>${ROMAN[n]}</b>?`),
    opt(n, uniq([n+1,n-1,n+2,n-2,n+5].filter(v=>v>=1 && v<=20)).slice(0,3)), T2('Số La Mã này là số nào?','Which number is this Roman numeral?'));
  let wr=uniq([n+1,n-1,n+5,n-5,n+10].filter(x=>x>=1&&x<=20).map(x=>ROMAN[x])).slice(0,3);
  if(n===4) wr[0]='IIII'; if(n===9) wr[0]='VIIII';
  return G3(T2('Số La Mã','Roman numerals'), T2(`Số ${n} viết bằng số La Mã là gì?`,`How is ${n} written in Roman numerals?`), opt(ROMAN[n], wr.filter(x=>x!==ROMAN[n]))); };
/* cộng, trừ trong 100 000 */
const g3AddSub = () => { const big=Math.random()<0.5, top=big?99999:9999, add=Math.random()<0.5;
  let a,b; if(add){ a=randInt(big?10000:1000, top-1000); b=randInt(big?1000:100, top-a); } else { a=randInt(big?20000:2000, top); b=randInt(big?1000:100, a-100); }
  const c=add?a+b:a-b; return G3(T2('Cộng, trừ trong phạm vi 100 000','Adding and subtracting to 100 000'), `${fmtN(a)} ${add?'+':'−'} ${fmtN(b)} = ?`,
    {a:fmtN(c), opts:uniq([c, c+10, c-100, c+1000]).map(fmtN)}, T2(`${a} ${add?'cộng':'trừ'} ${b} bằng bao nhiêu?`,`What is ${a} ${add?'plus':'minus'} ${b}?`)); };
const g3Mental = () => {
  if(Math.random()<0.5){ const a=randInt(1,9)*1000, b=randInt(1,9)*1000, add=Math.random()<0.5||a<=b, c=add?a+b:a-b;
    return G3(T2('Tính nhẩm','Mental maths'), `${fmtN(a)} ${add?'+':'−'} ${fmtN(b)} = ?`, {a:fmtN(c), opts:uniq([c, c+1000, c>1000?c-1000:c+2000, c+100]).map(fmtN)}, T2(`${a} ${add?'cộng':'trừ'} ${b} bằng bao nhiêu?`,`What is ${a} ${add?'plus':'minus'} ${b}?`)); }
  const a=randInt(1,9)*1000, m=randInt(2,9);
  return G3(T2('Tính nhẩm','Mental maths'), `${fmtN(a)} × ${m} = ?`, {a:fmtN(a*m), opts:uniq([a*m, a*m+1000, a*(m-1), a*m*10]).map(fmtN)}, T2(`${a} nhân ${m} bằng bao nhiêu?`,`What is ${a} times ${m}?`)); };
/* nhân, chia với số có một chữ số */
const g3Mul = () => { const big=Math.random()<0.4, b=randInt(2,9), a=big?randInt(1001,Math.floor(99999/b)):randInt(12,250), c=a*b;
  return G3(T2('Nhân với số có một chữ số','Multiplying by one digit'), `${fmtN(a)} × ${b} = ?`, {a:fmtN(c), opts:uniq([c, c+b, c-10, c+100]).map(fmtN)}, T2(`${a} nhân ${b} bằng bao nhiêu?`,`What is ${a} times ${b}?`)); };
const g3Div = () => { const b=randInt(2,9), big=Math.random()<0.4, k=big?randInt(1001,Math.floor(99999/b)):randInt(11,199), a=k*b;
  return G3(T2('Chia cho số có một chữ số','Dividing by one digit'), `${fmtN(a)} : ${b} = ?`, {a:fmtN(k), opts:uniq([k, k+1, k-10, k+100]).map(fmtN)}, T2(`${a} chia ${b} bằng bao nhiêu?`,`What is ${a} divided by ${b}?`)); };
const g3DivRem = () => { const b=randInt(3,9), k=randInt(3,120), r=randInt(1,b-2), a=k*b+r, x=rnd(3), top=T2('Phép chia có dư','Division with remainders');
  if(x===0){ const W=(q,rr)=>T2(`${q} (dư ${rr})`,`${q} remainder ${rr}`);
    return G3(top, `${a} : ${b} = ?`, opt(W(k,r), [W(k,r+1), W(k+1,r), W(k-1,r)]), T2(`${a} chia ${b} được bao nhiêu, dư bao nhiêu?`,`What is ${a} divided by ${b}, and what is the remainder?`)); }
  if(x===1) return G3(top, T2(`Trong phép chia cho ${b}, số dư lớn nhất có thể là bao nhiêu?`,`When dividing by ${b}, what is the biggest possible remainder?`), opt(b-1, [b, b+1, 1]));
  const n=b*randInt(3,9)+r, t=Math.floor(n/b)+1;
  return G3(top, T2(`Có ${n} học sinh, mỗi bàn ngồi ${b} bạn. Cần ít nhất bao nhiêu bàn?`,`${n} pupils sit ${b} to a table. At least how many tables are needed?`), opt(t, [t-1, t+1, n-b]), null, {ex:`${n} : ${b} = ${t-1} ${T2('(dư','(remainder')} ${r}) → ${t}`}); };
/* gấp lên, giảm đi; gấp mấy lần; một phần mấy */
const g3Times = () => { const k=rnd(3), m=randInt(2,9);
  if(k===0){ const a=randInt(3,20); return G3(T2('Gấp lên, giảm đi một số lần','Times bigger, times smaller'), T2(`Gấp ${a} lên ${m} lần được bao nhiêu?`,`What is ${a} made ${m} times bigger?`), opt(a*m, [a+m, a*m+a, a*m-m])); }
  if(k===1){ const a=randInt(2,12)*m; return G3(T2('Gấp lên, giảm đi một số lần','Times bigger, times smaller'), T2(`Giảm ${a} đi ${m} lần được bao nhiêu?`,`What is ${a} made ${m} times smaller?`), opt(a/m, [a-m, a/m+1, a/m+2])); }
  const s=randInt(2,9); return G3(T2('Số lớn gấp mấy lần số bé','How many times as many'),
    T2(`Lan có ${s} cái kẹo, Minh có ${s*m} cái kẹo. Số kẹo của Minh gấp mấy lần số kẹo của Lan?`,`Lan has ${s} sweets and Minh has ${s*m}. How many times as many sweets does Minh have?`), opt(m, [s*m-s, m+1, m+2]), null, {ex:`${s*m} : ${s} = ${m}`}); };
const g3Frac = () => { if(Math.random()<.4) return FracLine.pic3(); const d=randInt(2,9);   // bản 381: có hình
  if(Math.random()<0.5){ const n=d*randInt(2,9); return G3(T2('Một phần mấy','Unit fractions'), T2(`1/${d} của ${n} là bao nhiêu?`,`What is 1/${d} of ${n}?`), opt(n/d, [n-d, n/d+1, n*d]), T2(`Một phần ${d} của ${n} là bao nhiêu?`,`What is one out of ${d} equal parts of ${n}?`), {ex:`${n} : ${d} = ${n/d}`}); }
  return G3(T2('Một phần mấy','Unit fractions'), T2(`Chia một cái bánh thành ${d} phần bằng nhau, lấy 1 phần. Đã lấy một phần mấy cái bánh?`,`A cake is cut into ${d} equal parts and 1 part is taken. What part of the cake is that?`),
    opt(`1/${d}`, [`1/${d+1}`, `${d}/1`, `1/${d===2?4:d-1}`])); };
/* biểu thức, tìm thành phần */
const g3Expr = () => { const k=rnd(4), a=randInt(2,9), b=randInt(2,9), c=randInt(10,90);
  const E = k===0 ? [`${c} + ${a} × ${b}`, c+a*b, (c+a)*b] : k===1 ? [`${c+a*b} − ${a} × ${b}`, c, (c+a*b-a)*b] : k===2 ? [`(${c} + ${a}) × ${b}`, (c+a)*b, c+a*b] : [`${a*b*2} : ${a} : 2`, b, a*b];
  const sp=E[0].replace(/×/g,T2('nhân','times')).replace(/:/g,T2('chia','divided by')).replace(/\+/g,T2('cộng','plus')).replace(/−/g,T2('trừ','minus')).replace(/[()]/g,'');
  const ex = k===2 ? T2('Trong ngoặc làm trước','Brackets first') : k<2 ? T2('Nhân, chia trước; cộng, trừ sau','Multiply and divide before adding and subtracting') : T2('Chỉ có phép chia: làm từ trái sang phải','Only division: work from left to right');
  return G3(T2('Tính giá trị biểu thức','Working out expressions'), `${E[0]} = ?`, opt(E[1], [E[2], E[1]+10, E[1]+1]), T2(`Tính giá trị biểu thức ${sp}`,`Work out ${sp}`), {ex}); };
const g3Find = () => { const k=rnd(3), a=randInt(2,9), b=randInt(2,9), p=a*b, top=T2('Tìm thừa số, số bị chia, số chia','Missing factor, dividend, divisor');
  if(k===0) return G3(top, `☐ × ${a} = ${p}`, opt(b, [b+1, p-a, b+2]), T2(`Số nào nhân ${a} bằng ${p}?`,`What times ${a} makes ${p}?`), {ex:T2('Thừa số = tích : thừa số kia','Factor = product ÷ the other factor')});
  if(k===1) return G3(top, `☐ : ${a} = ${b}`, opt(p, [p+a, a+b, p+b]), T2(`Số nào chia ${a} bằng ${b}?`,`What divided by ${a} makes ${b}?`), {ex:T2('Số bị chia = thương × số chia','Dividend = quotient × divisor')});
  return G3(top, `${p} : ☐ = ${b}`, opt(a, [a+1, p-b, a+2]), T2(`${p} chia mấy bằng ${b}?`,`${p} divided by what makes ${b}?`), {ex:T2('Số chia = số bị chia : thương','Divisor = dividend ÷ quotient')}); };
/* bài toán hai bước tính */
const g3Word2 = () => { const k=rnd(4), [x,y]=pick(G2_PAIRS), top=T2('Bài toán giải bằng hai bước tính','Two-step word problems');
  if(k===0){ const a=randInt(20,60), d=randInt(5,15);
    return G3(top, T2(`${x} có ${a} quyển truyện, ${y} có nhiều hơn ${x} ${d} quyển. Cả hai bạn có bao nhiêu quyển truyện?`,`${x} has ${a} story books. ${y} has ${d} more than ${x}. How many books do they have altogether?`), opt(2*a+d, [a+d, 2*a, 2*a+2*d]), null, {ex:`${a} + ${d} = ${a+d}; ${a} + ${a+d} = ${2*a+d}`}); }
  if(k===1){ const m=randInt(3,6), b=randInt(4,9), c=randInt(5,m*b-2);
    return G3(top, T2(`Mỗi hộp có ${b} cái bánh. Mẹ mua ${m} hộp, cả nhà đã ăn ${c} cái. Còn lại bao nhiêu cái bánh?`,`Each box has ${b} cakes. Mum buys ${m} boxes and the family eats ${c}. How many cakes are left?`), opt(m*b-c, [m*b, m+b-c>0?m+b+c:m*b+c, m*b-c+b]), null, {ex:`${b} × ${m} = ${m*b}; ${m*b} − ${c} = ${m*b-c}`}); }
  if(k===2){ const a=randInt(4,12), m=randInt(2,5);
    return G3(top, T2(`Thùng thứ nhất có ${a} l dầu, thùng thứ hai có gấp ${m} lần thùng thứ nhất. Cả hai thùng có bao nhiêu lít dầu?`,`The first can holds ${a} l of oil. The second holds ${m} times as much. How much oil is there altogether?`), opt(a+a*m, [a*m, a+m, a*m*2]), null, {ex:`${a} × ${m} = ${a*m}; ${a} + ${a*m} = ${a+a*m}`}); }
  const n=randInt(3,8)*6;
  return G3(top, T2(`Lớp em có ${n} bạn, 1/3 số bạn là bạn nam. Lớp em có bao nhiêu bạn nữ?`,`There are ${n} children in the class and 1/3 of them are boys. How many girls are there?`), opt(n-n/3, [n/3, n-3, n+n/3]),
    T2(`Lớp em có ${n} bạn, một phần ba số bạn là bạn nam. Lớp em có bao nhiêu bạn nữ?`,`There are ${n} children in the class and one third of them are boys. How many girls are there?`), {ex:`${n} : 3 = ${n/3}; ${n} − ${n/3} = ${n-n/3}`}); };
/* hình học */
const G3_GEO = bank('Điểm, trung điểm, góc|Points, midpoints and angles', [
  ['M là trung điểm của đoạn thẳng AB dài 10 cm. Đoạn AM dài bao nhiêu?|M is the midpoint of AB, which is 10 cm long. How long is AM?','5 cm',['10 cm','20 cm','2 cm']],
  ['M là trung điểm của đoạn thẳng AB, AM dài 4 cm. Đoạn AB dài bao nhiêu?|M is the midpoint of AB and AM is 4 cm. How long is AB?','8 cm',['4 cm','2 cm','12 cm']],
  ['Trung điểm của đoạn thẳng là điểm như thế nào?|What is the midpoint of a line segment?','Điểm ở giữa, chia đoạn thẳng thành hai phần bằng nhau|The point in the middle that splits it into two equal parts',['Điểm ở đầu đoạn thẳng|A point at one end','Điểm bất kì nằm ngoài|Any point outside','Điểm ở cuối đoạn thẳng|A point at the other end']],
  ['Dùng dụng cụ gì để kiểm tra góc vuông?|What tool do we use to check a right angle?','📐 Ê-ke|📐 A set square',['📏 Thước thẳng|📏 A ruler','🧭 Com-pa|🧭 Compasses','⚖️ Cái cân|⚖️ Scales']],
  ['Hình chữ nhật có mấy góc vuông?|How many right angles does a rectangle have?','4',['2','3','0']],
  ['Góc ở mép quyển vở là góc gì?|What kind of angle is the corner of a notebook?','Góc vuông|A right angle',['Góc không vuông|Not a right angle','Không phải góc|Not an angle','Góc tròn|A round angle']],
  ['Hình tam giác có nhiều nhất mấy góc vuông?|At most how many right angles can a triangle have?','1',['2','3','0']],
  ['Lúc 3 giờ, hai kim đồng hồ tạo thành góc gì?|At 3 o\'clock, what kind of angle do the clock hands make?','Góc vuông|A right angle',['Góc không vuông|Not a right angle','Đường thẳng|A straight line','Không có góc|No angle']],
  ['Ba điểm A, O, B thẳng hàng, O nằm giữa A và B. Điểm nào là điểm ở giữa?|A, O and B are on a straight line with O between A and B. Which point is in the middle?','O',['A','B','Không có điểm nào|None']]]);
const G3_CIRCLE = bank('Hình tròn|Circles', [
  ['Hình tròn tâm O có bán kính 3 cm. Đường kính dài bao nhiêu?|A circle with centre O has a radius of 3 cm. How long is the diameter?','6 cm',['3 cm','9 cm','1 cm']],
  ['Hình tròn có đường kính 10 cm. Bán kính dài bao nhiêu?|A circle has a diameter of 10 cm. How long is the radius?','5 cm',['10 cm','20 cm','2 cm']],
  ['Hình tròn có bán kính 4 cm. Đường kính dài bao nhiêu?|A circle has a radius of 4 cm. How long is the diameter?','8 cm',['4 cm','2 cm','16 cm']],
  ['Đường kính dài gấp mấy lần bán kính?|How many times as long as the radius is the diameter?','2 lần|2 times',['3 lần|3 times','Bằng nhau|The same','4 lần|4 times']],
  ['Dùng dụng cụ nào để vẽ hình tròn?|What tool do we use to draw a circle?','🧭 Com-pa|🧭 Compasses',['📐 Ê-ke|📐 A set square','✂️ Kéo|✂️ Scissors','⚖️ Cân|⚖️ Scales']],
  ['Đoạn thẳng nối tâm với một điểm trên đường tròn gọi là gì?|A line from the centre to the edge of a circle is called…','Bán kính|The radius',['Đường kính|The diameter','Tâm|The centre','Cạnh|A side']],
  ['Đường kính của hình tròn đi qua điểm nào?|The diameter of a circle passes through which point?','Tâm hình tròn|The centre',['Một điểm ngoài hình tròn|A point outside','Không qua điểm nào|No point','Điểm bất kì|Any point']],
  ['Các bán kính của một hình tròn thế nào?|What is true about the radii of one circle?','Dài bằng nhau|They are all the same length',['Dài ngắn khác nhau|They are different lengths','Gấp đôi nhau|Each is double the other','Không đo được|They cannot be measured']]]);
const G3_SHAPE = bank('Hình phẳng và hình khối|Flat and solid shapes', [
  ['Khối lập phương có mấy mặt?|How many faces does a cube have?','6',['4','8','12']],
  ['Khối lập phương có mấy đỉnh?|How many vertices does a cube have?','8',['6','4','12']],
  ['Khối lập phương có mấy cạnh?|How many edges does a cube have?','12',['8','6','10']],
  ['Khối hộp chữ nhật có mấy mặt?|How many faces does a cuboid have?','6',['4','8','12']],
  ['Các mặt của khối lập phương là hình gì?|What shape are the faces of a cube?','Hình vuông|Squares',['Hình tròn|Circles','Hình tam giác|Triangles','Hình chữ nhật dài|Long rectangles']],
  ['Bốn cạnh của hình vuông thế nào?|What is true about the 4 sides of a square?','Bằng nhau|They are equal',['Hai cạnh dài, hai cạnh ngắn|Two long, two short','Khác nhau hết|All different','Cạnh cong|They are curved']],
  ['Hình chữ nhật có đặc điểm gì?|What is true about a rectangle?','4 góc vuông, 2 chiều dài bằng nhau, 2 chiều rộng bằng nhau|4 right angles, opposite sides equal',['3 góc vuông|3 right angles','4 cạnh cong|4 curved sides','Không có góc vuông|No right angles']],
  ['Hộp sữa tươi thường có dạng khối gì?|A carton of milk is usually what solid shape?','Khối hộp chữ nhật|A cuboid',['Khối cầu|A sphere','Khối trụ|A cylinder','Hình tròn|A circle']],
  ['Con xúc xắc có dạng khối gì?|A dice is what solid shape?','Khối lập phương|A cube',['Khối cầu|A sphere','Khối trụ|A cylinder','Hình vuông|A square']]]);
const g3Geo = () => { const q=pick([G3_GEO,G3_CIRCLE,G3_SHAPE])(); q.say=q.q; return q; };
/* chu vi, diện tích */
const g3Perim = () => { const k=rnd(4), top=T2('Chu vi','Perimeter');
  if(k===0){ const d=randInt(3,20), r=randInt(2,d-1); return G3(top, T2(`Hình chữ nhật dài ${d} cm, rộng ${r} cm. Chu vi bằng bao nhiêu xăng-ti-mét?`,`A rectangle is ${d} cm long and ${r} cm wide. What is its perimeter in centimetres?`), opt(2*(d+r), [d+r, d*r===2*(d+r)?d*r+2:d*r, 2*(d+r)+2]), null, {ex:`(${d} + ${r}) × 2 = ${2*(d+r)} cm`, grid:d<=12&&r<=6?[r,d]:null}); }
  if(k===1){ const a=randInt(2,25); return G3(top, T2(`Hình vuông cạnh ${a} cm. Chu vi bằng bao nhiêu xăng-ti-mét?`,`A square has sides of ${a} cm. What is its perimeter in centimetres?`), opt(4*a, [2*a, 4*a+4, a+4]), null, {ex:`${a} × 4 = ${4*a} cm`, grid:a<=6?[a,a]:null}); }
  if(k===2){ const s=[randInt(3,12),randInt(3,12),randInt(3,12)]; if(s[0]+s[1]<=s[2]||s[0]+s[2]<=s[1]||s[1]+s[2]<=s[0]) return g3Perim(); const P=s[0]+s[1]+s[2];
    return G3(top, T2(`Hình tam giác có ba cạnh dài ${s.join(' cm, ')} cm. Chu vi bằng bao nhiêu xăng-ti-mét?`,`A triangle has sides of ${s.join(' cm, ')} cm. What is its perimeter in centimetres?`), optN(P,4), null, {ex:`${s.join(' + ')} = ${P} cm`}); }
  const P=randInt(3,20)*4; return G3(top, T2(`Hình vuông có chu vi ${P} cm. Cạnh hình vuông dài bao nhiêu xăng-ti-mét?`,`A square has a perimeter of ${P} cm. How long is each side in centimetres?`), opt(P/4, [P/2, P-4, P/4+2]), null, {ex:`${P} : 4 = ${P/4} cm`}); };
const g3Area = () => { const k=rnd(4), top=T2('Diện tích','Area'), cm2=v=>v+' cm²';
  if(k===0){ const d=randInt(3,15), r=randInt(2,d-1); return G3(top, T2(`Hình chữ nhật dài ${d} cm, rộng ${r} cm. Diện tích bằng bao nhiêu?`,`A rectangle is ${d} cm long and ${r} cm wide. What is its area?`), {a:cm2(d*r), opts:uniq([d*r, 2*(d+r), d+r, d*r+d]).map(cm2)},
    T2(`Hình chữ nhật dài ${d} xăng-ti-mét, rộng ${r} xăng-ti-mét. Diện tích bằng bao nhiêu xăng-ti-mét vuông?`,`A rectangle is ${d} centimetres long and ${r} centimetres wide. What is its area in square centimetres?`), {ex:`${d} × ${r} = ${d*r} cm²`, grid:d<=12&&r<=6?[r,d]:null}); }
  if(k===1){ const a=randInt(2,12); return G3(top, T2(`Hình vuông cạnh ${a} cm. Diện tích bằng bao nhiêu?`,`A square has sides of ${a} cm. What is its area?`), {a:cm2(a*a), opts:uniq([a*a, a===4?20:4*a, a*2, a*a+1]).map(cm2)},
    T2(`Hình vuông cạnh ${a} xăng-ti-mét. Diện tích bằng bao nhiêu xăng-ti-mét vuông?`,`A square has sides of ${a} centimetres. What is its area in square centimetres?`), {ex:`${a} × ${a} = ${a*a} cm²`, grid:a<=6?[a,a]:null}); }
  if(k===2){ const n=randInt(4,20); return G3(top, T2(`Một hình gồm ${n} ô vuông, mỗi ô có diện tích 1 cm². Diện tích hình đó là bao nhiêu?`,`A shape is made of ${n} squares of 1 cm² each. What is its area?`), {a:cm2(n), opts:[n, n+1, n-1, n*4].map(cm2)},
    T2(`Một hình gồm ${n} ô vuông, mỗi ô có diện tích 1 xăng-ti-mét vuông. Diện tích hình đó là bao nhiêu?`,`A shape is made of ${n} squares of 1 square centimetre each. What is its area?`)); }
  const it=pick([['Xăng-ti-mét vuông viết tắt là gì?|How do we write square centimetre in short?','cm²',['cm','m','kg']],['Diện tích cho biết điều gì?|What does area tell us?','Phần bề mặt hình đó chiếm|How much surface a shape covers',['Độ dài đường bao quanh hình|The length around the shape','Hình đó nặng bao nhiêu|How heavy the shape is','Hình đó có mấy góc|How many corners it has']]]);
  return G3(top, T(it[0]), opt(T(it[1]), it[2].map(T))); };
/* đo lường */
const g3Measure = () => { const k=rnd(6), top=T2('Mi-li-mét, gam, mi-li-lít','Millimetres, grams, millilitres');
  if(k===0){ const c=randInt(1,9); return G3(top, `${c} cm = ? mm`, opt(c*10, [c, c*100, c*10+1]), T2(`${c} xăng-ti-mét bằng bao nhiêu mi-li-mét?`,`${c} centimetres is how many millimetres?`)); }
  if(k===1){ const kg=randInt(1,5); return G3(top, `${kg} kg = ? g`, opt(kg*1000, [kg*100, kg*10, kg*10000].map(fmtN)), T2(`${kg} ki-lô-gam bằng bao nhiêu gam?`,`${kg} kilograms is how many grams?`)); }
  if(k===2){ const l=randInt(1,5); return G3(top, `${l} l = ? ml`, opt(l*1000, [l*100, l*10, l*10000].map(fmtN)), T2(`${l} lít bằng bao nhiêu mi-li-lít?`,`${l} litres is how many millilitres?`)); }
  if(k===3){ const a=randInt(2,9)*100, b=randInt(1,9)*50;
    return G3(top, T2(`Gói kẹo nặng ${a} g, gói bánh nặng ${b} g. Cả hai gói nặng bao nhiêu gam?`,`A bag of sweets weighs ${a} g and a pack of biscuits weighs ${b} g. How heavy are they together?`), opt(`${a+b} g`, [`${a+b+50} g`, `${a+b-100} g`, `${a+b+100} g`]),
      T2(`Gói kẹo nặng ${a} gam, gói bánh nặng ${b} gam. Cả hai gói nặng bao nhiêu gam?`,`A bag of sweets weighs ${a} grams and a pack of biscuits weighs ${b} grams. How heavy are they together?`)); }
  if(k===4){ const it=pick([['Con kiến dài khoảng 3 …|An ant is about 3 … long','mm',['m','km','kg']],['Một quả trứng gà nặng khoảng 50 …|An egg weighs about 50 …','g',['kg','ml','m']],
      ['Một thìa thuốc nước chứa khoảng 5 …|A spoon of medicine holds about 5 …','ml',['l','kg','km']],['Một can nước to chứa khoảng 20 …|A big water can holds about 20 …','l',['ml','g','mm']],
      ['1 cm = ? mm|1 cm = ? mm','10',['100','1000','1']],['1 kg = ? g|1 kg = ? g','1000',['100','10','10 000']],['1 l = ? ml|1 l = ? ml','1000',['100','10','10 000']]]);
    const q=T(it[0]), sp=q.replace('…',T2('mấy đơn vị gì','what unit')).replace(/1 cm = \? mm/,T2('1 xăng-ti-mét bằng mấy mi-li-mét?','1 centimetre is how many millimetres?')).replace(/1 kg = \? g/,T2('1 ki-lô-gam bằng mấy gam?','1 kilogram is how many grams?')).replace(/1 l = \? ml/,T2('1 lít bằng mấy mi-li-lít?','1 litre is how many millilitres?'));
    return G3(top, q, opt(it[1], it[2]), sp); }
  const it=pick([['Nhiệt độ cơ thể người khỏe mạnh khoảng bao nhiêu?|What is the body temperature of a healthy person?','37 °C',['20 °C','45 °C','10 °C']],
    ['Nước đá đang tan có nhiệt độ khoảng bao nhiêu?|What is the temperature of melting ice?','0 °C',['37 °C','100 °C','25 °C']],
    ['Nước sôi có nhiệt độ khoảng bao nhiêu?|What is the temperature of boiling water?','100 °C',['37 °C','0 °C','50 °C']],
    ['Dùng dụng cụ gì để đo nhiệt độ?|What do we use to measure temperature?','🌡️ Nhiệt kế|🌡️ A thermometer',['⚖️ Cái cân|⚖️ Scales','📏 Thước|📏 A ruler','⏰ Đồng hồ|⏰ A clock']],
    ['Sáng nay 18 °C, buổi trưa 25 °C. Buổi trưa nóng hơn buổi sáng bao nhiêu độ?|It was 18 °C this morning and 25 °C at noon. How much warmer was noon?','7 °C',['43 °C','5 °C','8 °C']],
    ['Ngày nào nóng hơn: ngày 32 °C hay ngày 22 °C?|Which day is hotter: 32 °C or 22 °C?','32 °C',['22 °C','Bằng nhau|The same','Không biết được|Cannot tell']],
    ['Bé bị sốt, nhiệt kế chỉ bao nhiêu là sốt?|You have a fever. Which reading shows a fever?','39 °C',['37 °C','30 °C','20 °C']],
    ['Buổi sáng 20 °C, buổi tối lạnh hơn 4 °C. Buổi tối bao nhiêu độ?|It was 20 °C in the morning and 4 °C colder at night. What was it at night?','16 °C',['24 °C','14 °C','18 °C']],
    ['Nhiệt độ nào phù hợp với ngày hè nóng bức?|Which temperature suits a hot summer day?','35 °C',['5 °C','15 °C','0 °C']],
    ['Nhiệt độ nào phù hợp với ngày đông giá rét ở miền Bắc?|Which temperature suits a cold winter day in the north?','10 °C',['35 °C','37 °C','100 °C']],
    ['Nhiệt kế chỉ 26 °C, sau đó tăng thêm 5 °C. Nhiệt kế chỉ bao nhiêu?|The thermometer shows 26 °C and rises by 5 °C. What does it show now?','31 °C',['21 °C','30 °C','32 °C']]]);
  return G3(T2('Nhiệt độ','Temperature'), T(it[0]), opt(T(it[1]), it[2].map(T)), T(it[0]).replace(/°C/g,T2('độ C','degrees'))); };
/* thời gian */
const hm = (h,m) => T2(`${h} giờ ${m} phút`,`${h}:${String(m).padStart(2,'0')}`);
const g3Time = () => { const k=rnd(5), top=T2('Xem đồng hồ','Telling the time');
  if(k===0){ const n=randInt(1,11); return G3(top, T2(`Kim phút chỉ vào số ${n}. Đồng hồ chỉ bao nhiêu phút?`,`The minute hand points to ${n}. How many minutes past the hour is it?`), opt(n*5, [n, n*10, n*5+5])); }
  if(k===1){ const h=randInt(6,10), m=randInt(1,11)*5; return G3(top, T2(`Đồng hồ chỉ ${h} giờ ${m} phút. Còn bao nhiêu phút nữa thì đến ${h+1} giờ?`,`It is ${hm(h,m)}. How many minutes until ${h+1} o'clock?`), opt(60-m, [m===30?25:m, 60-m+5, 100-m])); }
  if(k===2){ const h=randInt(7,9), m=randInt(0,5)*5, d=pick([20,25,30,35,40]), e=m+d, A=hm(h+Math.floor(e/60), e%60);
    return G3(top, T2(`Tiết học bắt đầu lúc ${h} giờ ${m} phút và kéo dài ${d} phút. Tiết học kết thúc lúc mấy giờ?`,`A lesson starts at ${hm(h,m)} and lasts ${d} minutes. What time does it end?`), opt(A, [hm(h+1, m), hm(h, (e+10)%60), hm(h+1, e%60)].filter(x=>x!==A))); }
  if(k===3){ const it=pick([['Một năm có bao nhiêu tháng?|How many months are in a year?','12',['10','7','30']],['Tháng 2 năm thường có bao nhiêu ngày?|How many days does February have in a normal year?','28',['30','31','29']],
      ['Tháng nào có 30 ngày?|Which month has 30 days?','Tháng 4|April',['Tháng 1|January','Tháng 3|March','Tháng 12|December']],['Một năm thường có bao nhiêu ngày?|How many days are in a normal year?','365',['366','300','12']],
      ['Tháng 12 có bao nhiêu ngày?|How many days are in December?','31',['30','28','29']],['Sau tháng 9 là tháng mấy?|Which month comes after September?','Tháng 10|October',['Tháng 8|August','Tháng 11|November','Tháng 12|December']]]);
    return G3(T2('Tháng, năm','Months and years'), T(it[0]), opt(T(it[1]), it[2].map(T))); }
  const it=pick([['1 phút có bao nhiêu giây?|How many seconds are in a minute?','60',['100','24','30']],['Nửa giờ là bao nhiêu phút?|How many minutes is half an hour?','30',['15','50','60']],
    ['Một tuần lễ có bao nhiêu ngày?|How many days are in a week?','7',['5','10','30']],['Một ngày có bao nhiêu giờ?|How many hours are in a day?','24',['12','60','7']]]);
  return G3(T2('Tháng, năm','Months and years'), T(it[0]), opt(it[1], it[2])); };
/* tiền Việt Nam */
const g3Money = () => { const k=rnd(3), top=T2('Tiền Việt Nam','Vietnamese money'), vnd=v=>fmtN(v)+T2(' đồng',' dong');
  if(k===0){ const pay=pick([20000,50000,100000]), cost=randInt(2,pay/1000-1)*1000, c=pay-cost;
    return G3(top, T2(`Mẹ đưa cô bán hàng ${vnd(pay)} để trả ${vnd(cost)}. Cô trả lại bao nhiêu tiền?`,`Mum pays ${vnd(pay)} for something that costs ${vnd(cost)}. How much change does she get?`), {a:vnd(c), opts:uniq([c, c+1000, c+10000, c>1000?c-1000:c+2000]).map(vnd)}); }
  if(k===1){ const big=pick([10000,20000,50000,100000]), small=pick([1000,2000,5000,10000].filter(x=>x<big && big%x===0)), n=big/small;
    return G3(top, T2(`Tờ ${vnd(big)} đổi được mấy tờ ${vnd(small)}?`,`How many ${vnd(small)} notes make one ${vnd(big)} note?`), opt(n, [n+1, n*2, n>2?n-1:n+2])); }
  const a=pick([2000,5000,10000]), b=pick([1000,2000,5000]), n=randInt(2,4), t=a*n+b;
  return G3(top, T2(`Một quyển vở giá ${vnd(a)}, một cái bút giá ${vnd(b)}. Mua ${n} quyển vở và 1 cái bút hết bao nhiêu tiền?`,`A notebook costs ${vnd(a)} and a pen costs ${vnd(b)}. How much are ${n} notebooks and 1 pen?`), {a:vnd(t), opts:uniq([t, a+b, (a+b)*n, t+1000]).map(vnd)}, null, {ex:`${fmtN(a)} × ${n} + ${fmtN(b)} = ${fmtN(t)}`}); };
/* thống kê, xác suất */
const g3Table = () => { const ns=distinct(3,()=>randInt(10,40)); if(ns.length<3) return g3Table(); const k=rnd(3), cl=['3A','3B','3C'].map(c=>T2('Lớp '+c,'Class '+c));
  const tbl=`<table class="mtbl"><tr><td>${T2('Lớp','Class')}</td>${cl.map(c=>`<td>${c}</td>`).join('')}</tr><tr><td>${T2('Số cây','Trees')}</td>${ns.map(n=>`<td>${n}</td>`).join('')}</tr></table>`;
  const head=T2('Bảng số liệu: số cây mỗi lớp trồng được','Data table: trees planted by each class'), top=T2('Bảng số liệu','Data tables'), look=T2('Nhìn bảng số liệu. ','Look at the table. ');
  if(k===0){ const i=rnd(3), ask=T2(`${cl[i]} trồng được bao nhiêu cây?`,`How many trees did ${cl[i]} plant?`); return G3(top, `${head}${tbl}${ask}`, optN(ns[i],3), look+ask); }
  if(k===1){ const big=Math.random()<0.5, i=ns.indexOf(big?Math.max(...ns):Math.min(...ns)), ask=T2(`Lớp nào trồng được ${big?'nhiều':'ít'} cây nhất?`,`Which class planted the ${big?'most':'fewest'} trees?`); return G3(top, `${head}${tbl}${ask}`, {a:cl[i], opts:cl}, look+ask); }
  const ask=T2('Cả ba lớp trồng được bao nhiêu cây?','How many trees did the three classes plant altogether?'); return G3(top, `${head}${tbl}${ask}`, optN(ns[0]+ns[1]+ns[2],10), look+ask); };
const G3_CHANCE = bank('Khả năng xảy ra|How likely is it?', [
  ['Hộp có 5 bi xanh, 1 bi đỏ. Lấy 1 viên, khả năng lấy được bi màu nào cao hơn?|A box has 5 blue marbles and 1 red one. Which colour are you more likely to pick?','Bi xanh|Blue',['Bi đỏ|Red','Như nhau|Equally likely','Bi vàng|Yellow']],
  ['Hộp có 2 bi đỏ, 6 bi trắng. Lấy 1 viên, khả năng lấy được bi màu nào thấp hơn?|A box has 2 red and 6 white marbles. Which colour are you less likely to pick?','Bi đỏ|Red',['Bi trắng|White','Như nhau|Equally likely','Bi xanh|Blue']],
  ['Tung một đồng xu một lần. Có những khả năng nào?|Toss a coin once. What could happen?','Mặt sấp hoặc mặt ngửa|Tails or heads',['Chỉ mặt sấp|Only tails','Chỉ mặt ngửa|Only heads','Không ra mặt nào|Neither side']],
  ['Hộp có 1 bóng đỏ và 1 bóng xanh. Lấy 1 quả. Có những khả năng nào?|A box has 1 red and 1 blue ball. Take one. What could you get?','Đỏ hoặc xanh|Red or blue',['Chỉ đỏ|Only red','Chỉ xanh|Only blue','Đỏ, xanh hoặc vàng|Red, blue or yellow']],
  ['Hộp có 1 bóng đỏ, 1 bóng xanh, 1 bóng vàng. Lấy 1 quả. Có mấy khả năng về màu?|A box has 1 red, 1 blue and 1 yellow ball. Take one. How many colours are possible?','3 khả năng|3',['1 khả năng|1','2 khả năng|2','4 khả năng|4']],
  ['Hộp có 1 bóng đỏ, 1 bóng xanh, 1 bóng vàng. Lấy 1 quả. Có những khả năng nào?|A box has 1 red, 1 blue and 1 yellow ball. Take one. What could you get?','Đỏ, xanh hoặc vàng|Red, blue or yellow',['Đỏ hoặc xanh|Red or blue','Chỉ vàng|Only yellow','Đỏ, xanh, vàng hoặc tím|Red, blue, yellow or purple']],
  ['Tung một đồng xu một lần. Có mấy khả năng?|Toss a coin once. How many outcomes are possible?','2 khả năng|2',['1 khả năng|1','3 khả năng|3','6 khả năng|6']],
  ['Hộp có 2 bóng trắng và 1 bóng đen. Lấy 1 quả. Có những khả năng nào?|A box has 2 white balls and 1 black ball. Take one. What could you get?','Trắng hoặc đen|White or black',['Chỉ trắng|Only white','Chỉ đen|Only black','Trắng, đen hoặc đỏ|White, black or red']],
  ['Hộp chỉ có bóng xanh. Lấy 1 quả. Có những khả năng nào?|A box has only blue balls. Take one. What could you get?','Chỉ xanh|Only blue',['Xanh hoặc đỏ|Blue or red','Đỏ hoặc vàng|Red or yellow','Chỉ đỏ|Only red']],
  ['Gieo xúc xắc có các mặt từ 1 đến 6. Ra mặt 7 là sự kiện thế nào?|Roll a dice numbered 1 to 6. Getting a 7 is…','Không thể|Impossible',['Chắc chắn|Certain','Có thể|Possible','Rất hay xảy ra|Very likely']],
  ['Gieo xúc xắc có các mặt từ 1 đến 6. Ra số bé hơn 7 là sự kiện thế nào?|Roll a dice numbered 1 to 6. Getting a number less than 7 is…','Chắc chắn|Certain',['Không thể|Impossible','Có thể|Possible','Hiếm khi|Rare']],
  ['Gieo xúc xắc có các mặt từ 1 đến 6. Ra mặt 3 là sự kiện thế nào?|Roll a dice numbered 1 to 6. Getting a 3 is…','Có thể|Possible',['Chắc chắn|Certain','Không thể|Impossible','Luôn luôn|Always']]]);
const g3Chance = () => { const q=G3_CHANCE(); q.say=q.q; return q; };
/* bảng nhân, chia 2–9 */
const g3Table9 = () => { const a=randInt(2,9), b=randInt(2,10), dv=Math.random()<0.45;
  return Object.assign(dv ? G3(T2('Bảng chia 2–9','Division tables 2–9'), `${a*b} : ${a} = ?`, numOpts(b,3), T2(`${a*b} chia ${a} bằng mấy?`,`What is ${a*b} divided by ${a}?`))
                            : G3(T2('Bảng nhân 2–9','Times tables 2–9'), `${a} × ${b} = ?`, numOpts(a*b,a), T2(`${a} nhân ${b} bằng mấy?`,`What is ${a} times ${b}?`)), {fact:dv ? [':', a*b, a] : ['×', a, b]}); };

/* TOÁN LỚP 4 (CT 2018, TT 101/2026): số có nhiều chữ số (lớp triệu), so sánh – làm tròn – chẵn lẻ – dãy số, cộng trừ, tính chất phép tính
   (giao hoán, kết hợp, nhân một số với một tổng), nhân chia với số có hai chữ số, nhân chia với 10/100/1000, biểu thức có chứa chữ,
   trung bình cộng, tìm hai số khi biết tổng và hiệu, bài toán nhiều bước, phân số (rút gọn, quy đồng, so sánh, bốn phép tính, phân số của một số),
   góc nhọn – tù – bẹt – đo góc, hai đường thẳng vuông góc – song song, hình bình hành – hình thoi, yến – tạ – tấn, dm² – m² – mm²,
   giây – thế kỉ, dãy số liệu – biểu đồ cột, kiểm đếm số lần lặp lại của một khả năng. */
const D4 = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0');   // lớp 4: số từ 4 chữ số trở lên vẫn viết cách nhóm 3 (SGK: 1 000 000)
const fN4 = n => n>=10000 ? D4(n) : String(n);
const optN4 = (a, spread) => { const r=numOpts(a, spread); return {a:fN4(+r.a), opts:r.opts.map(v=>fN4(+v))}; };
/* đọc số đến hàng chục triệu theo từng lớp; lớp toàn số 0 thì bỏ, lớp sau có dưới 100 thì đọc "không trăm…" (5 000 012: năm triệu không trăm mười hai) */
function numVi9(n){
  const cls=[[Math.floor(n/1e6),' triệu'],[Math.floor(n/1000)%1000,' nghìn'],[n%1000,'']], out=[];
  for(const [v,u] of cls){ if(!v) continue;
    out.push((out.length && v<100 ? 'không trăm '+(v<10?'linh '+VI_DIG[v]:numVi(v)) : numVi3(v))+u); }
  return out.join(' ') || 'không';
}
function numEn9(n){
  const cls=[[Math.floor(n/1e6),' million'],[Math.floor(n/1000)%1000,' thousand'],[n%1000,'']], out=[];
  for(const [v,u] of cls){ if(!v) continue; out.push((out.length && !u && v<100 ? 'and ' : '')+numEn3(v)+u); }
  return out.join(' ') || 'zero';
}
const G4 = (topic, q, ans, extra={}) => ans ? Object.assign({topic, q, a:ans.a, opts:ans.opts}, extra) : null;
const top4 = (vi, en) => T2(vi, en);
/* 1. số có nhiều chữ số */
const g4Read = () => { const n = Math.random()<0.5 ? randInt(1e6, 99e6) : randInt(100001, 999999), W = LANG==='en' ? numEn9 : numVi9;
  const d=String(n).split(''), sw=d.slice(), i=rnd(d.length-1); [sw[i],sw[i+1]]=[sw[i+1],sw[i]];
  const alt=uniq([n, +sw.join(''), n+1e5, n-1000, n*10>99e6?n-10:n+10].filter(x=>x>=1e5 && x<=99e6 && String(x).length===String(n).length));
  if(alt.length<3) return g4Read();
  const tp=top4('Số có nhiều chữ số','Large numbers');
  return Math.random()<0.5 ? G4(tp, T2(`Số <b>${D4(n)}</b> đọc là gì?`,`How do we read <b>${D4(n)}</b>?`), {a:W(n), opts:alt.map(W)})
    : G4(tp, T2(`Số <b>${numVi9(n)}</b> viết là:`,`Write the number <b>${numEn9(n)}</b>:`), {a:D4(n), opts:alt.map(D4)}); };
const PLACE4 = () => LANG==='en' ? ['ones','tens','hundreds','thousands','ten thousands','hundred thousands','millions','ten millions'] : ['đơn vị','chục','trăm','nghìn','chục nghìn','trăm nghìn','triệu','chục triệu'];
const g4Place = () => { const n=randInt(1e6, 99e6), ds=String(n).split('').map(Number), L=ds.length, tp=top4('Hàng và lớp','Place value'), k=rnd(3);
  if(k===0){ const p=randInt(0,L-1), dg=ds[L-1-p]; if(ds.filter(x=>x===dg).length>1) return g4Place(); const PV=PLACE4();
    return G4(tp, T2(`Trong số ${D4(n)}, chữ số ${dg} thuộc hàng nào?`,`In ${D4(n)}, which place is the digit ${dg} in?`), opt(PV[p], shuffle(PV.slice(0,L).filter(x=>x!==PV[p])).slice(0,3))); }
  if(k===1){ const p=randInt(3,L-1), dg=ds[L-1-p]; if(!dg || ds.filter(x=>x===dg).length>1) return g4Place(); const v=dg*10**p;
    return G4(tp, T2(`Giá trị của chữ số ${dg} trong số ${D4(n)} là:`,`The value of the digit ${dg} in ${D4(n)} is:`), opt(D4(v), [D4(v/10), D4(v*10), String(dg)])); }
  const cls = LANG==='en' ? ['units','thousands','millions'] : ['lớp đơn vị','lớp nghìn','lớp triệu'], c=rnd(3), digs=String(n).padStart(9,'0').match(/\d{3}/g).reverse()[c].replace(/^0+(?=\d)/,'');
  return G4(tp, T2(`Các chữ số thuộc <b>${cls[c]}</b> của số ${D4(n)} là:`,`Which digits are in the <b>${cls[c]}</b> class of ${D4(n)}?`),
    opt(digs, uniq(String(n).padStart(9,'0').match(/\d{3}/g).map(x=>x.replace(/^0+(?=\d)/,''))).filter(x=>x!==digs).concat([digs.split('').reverse().join('')]).slice(0,3))); };
const g4Cmp = () => { const tp=top4('So sánh, sắp xếp số','Comparing numbers'), k=rnd(3);
  if(k===0){ const a=randInt(1e5, 9e6), b=Math.random()<0.5 ? a+pick([1,10,100,1000,-1,-10,-100,-1000])*randInt(1,9) : randInt(1e5,9e6), s=a>b?'>':a<b?'<':'=';
    return G4(tp, `${D4(a)} ☐ ${D4(b)}`, {a:s, opts:['>','<','=']}); }
  const ns=distinct(4, ()=>randInt(100000, 999999)), big=k===1, ans=big?Math.max(...ns):Math.min(...ns);
  return G4(tp, T2(`Số ${big?'lớn':'bé'} nhất trong các số sau là:`,`Which number is the ${big?'largest':'smallest'}?`), {a:D4(ans), opts:ns.map(D4)}); };
const g4Round = () => { const n=randInt(100001, 9999999), [p,vi,en]=pick([[1e3,'nghìn','thousand'],[1e4,'chục nghìn','ten thousand'],[1e5,'trăm nghìn','hundred thousand']]), r=Math.round(n/p)*p;
  if(r===n) return g4Round();
  return G4(top4('Làm tròn số','Rounding'), T2(`Làm tròn số ${D4(n)} đến hàng ${vi}:`,`Round ${D4(n)} to the nearest ${en}:`), opt(D4(r), uniq([Math.floor(n/p)*p, Math.ceil(n/p)*p, Math.round(n/(p*10))*p*10, r+p].filter(x=>x!==r)).slice(0,3).map(D4))); };
const g4Even = () => { const tp=top4('Số chẵn, số lẻ, dãy số','Even and odd, sequences'), k=rnd(3);
  if(k===0){ const ev=Math.random()<0.5, ns=shuffle([...distinct(3,()=>randInt(10,999)*2+(ev?1:0)), randInt(10,999)*2+(ev?0:1)]), a=ns.find(x=>x%2===(ev?0:1));
    return G4(tp, T2(`Số nào là số ${ev?'chẵn':'lẻ'}?`,`Which number is ${ev?'even':'odd'}?`), {a:String(a), opts:ns.map(String)}); }
  if(k===1){ const s=randInt(10,500), d=pick([2,5,10,25,100]), seq=[0,1,2,3].map(i=>s+i*d);
    return G4(tp, T2(`Số tiếp theo của dãy: ${seq.join(', ')}, … là:`,`What comes next: ${seq.join(', ')}, …?`), numOpts(s+4*d, d)); }
  const a=randInt(1,40)*2, b=a+randInt(5,20)*2; const cnt=(b-a)/2+1;
  return G4(tp, T2(`Từ ${a} đến ${b} có bao nhiêu số chẵn?`,`How many even numbers are there from ${a} to ${b}?`), numOpts(cnt, 2)); };
/* 2. phép tính */
const g4AddSub = () => { const a=randInt(100000, 899999), b=randInt(10000, 99999), add=Math.random()<0.5;
  return G4(top4('Cộng, trừ các số có nhiều chữ số','Adding and subtracting large numbers'), `${D4(add?a:a+b)} ${add?'+':'−'} ${D4(b)} = ?`, optN4(add?a+b:a, 1000)); };
const g4Props = () => { const tp=top4('Tính chất của phép tính','Properties of operations'), k=rnd(4), a=randInt(12,99), b=randInt(12,99), c=randInt(2,9);
  if(k===0) return G4(tp, T2(`Điền số: ${a} × ${b} = ${b} × ☐`,`Fill in: ${a} × ${b} = ${b} × ☐`), numOpts(a, 5), {ex:T2('Tính chất giao hoán: đổi chỗ các thừa số thì tích không đổi.','Swapping factors does not change the product.')});
  if(k===1){ const x=pick([25,50,125]), y={25:4,50:2,125:8}[x]; return G4(tp, T2(`Tính nhanh: ${y} × ${a} × ${x} = ?`,`Quick: ${y} × ${a} × ${x} = ?`), optN4(a*x*y, 100), {ex:T2(`Nhóm ${y} × ${x} = ${x*y} trước.`,`Group ${y} × ${x} = ${x*y} first.`)}); }
  if(k===2) return G4(tp, T2(`${c} × (${a} + ${b}) = ${c} × ${a} + ${c} × ☐`,`${c} × (${a} + ${b}) = ${c} × ${a} + ${c} × ☐`), numOpts(b, 5), {ex:T2('Nhân một số với một tổng.','Multiplying a number by a sum.')});
  return G4(tp, T2(`Tính nhanh: ${a} × ${c} + ${a} × ${10-c} = ?`,`Quick: ${a} × ${c} + ${a} × ${10-c} = ?`), numOpts(a*10, 20), {ex:T2(`= ${a} × (${c} + ${10-c}) = ${a} × 10`,`= ${a} × (${c} + ${10-c}) = ${a} × 10`)}); };
const g4Mul = () => { const k=rnd(3), tp=top4('Nhân với số có hai chữ số, nhân với 10, 100, 1000','Multiplication');
  if(k===0){ const a=randInt(102, 999), b=randInt(11, 99); return G4(tp, `${a} × ${b} = ?`, optN4(a*b, 100)); }
  if(k===1){ const a=randInt(12, 999), f=pick([10,100,1000]); return G4(tp, `${a} × ${D4(f)} = ?`, opt(fN4(a*f), [fN4(a*f/10), fN4(a*f*10), fN4(a+f)])); }
  const a=randInt(12, 98); return G4(tp, T2(`Nhân nhẩm với 11: ${a} × 11 = ?`,`Mental: ${a} × 11 = ?`), numOpts(a*11, 10)); };
const g4Div = () => { const k=rnd(3), tp=top4('Chia cho số có hai chữ số, chia cho 10, 100, 1000','Division');
  if(k===0){ const b=randInt(12, 99), q=randInt(12, 999); return G4(tp, `${fN4(b*q)} : ${b} = ?`, numOpts(q, 10)); }
  if(k===1){ const f=pick([10,100,1000]), q=randInt(12, 999); return G4(tp, `${fN4(q*f)} : ${D4(f)} = ?`, opt(String(q), [fN4(q*10), fN4(q*100), String(q+1)])); }
  const b=randInt(12, 60), q=randInt(10, 99), r=randInt(1, b-1); return G4(tp, T2(`${b*q+r} : ${b} = ? (dư ?)`,`${b*q+r} : ${b} = ? (remainder ?)`),
    opt(T2(`${q} dư ${r}`,`${q} r ${r}`), [T2(`${q+1} dư ${r}`,`${q+1} r ${r}`), T2(`${q} dư ${r===b-1?r-1:r+1}`,`${q} r ${r===b-1?r-1:r+1}`), T2(`${q-1} dư ${r}`,`${q-1} r ${r}`)])); };
const g4Letter = () => { const a=randInt(10,99), b=randInt(2,9), c=randInt(10,99), k=rnd(3), tp=top4('Biểu thức có chứa chữ','Expressions with letters');
  if(k===0) return G4(tp, T2(`Với a = ${a}, b = ${b}: giá trị của a × b là:`,`If a = ${a} and b = ${b}, a × b = ?`), numOpts(a*b, 10));
  if(k===1) return G4(tp, T2(`Với m = ${a}: giá trị của ${c} + m × ${b} là:`,`If m = ${a}: ${c} + m × ${b} = ?`), opt(c+a*b, [(c+a)*b, c+a+b, c+a*b+b]));
  const P=randInt(4,30); return G4(tp, T2(`Chu vi hình vuông P = a × 4. Với a = ${P} cm thì P = ?`,`Square perimeter P = a × 4. If a = ${P} cm, P = ?`), opt(`${P*4} cm`, [`${P*2} cm`, `${P*P} cm`, `${P+4} cm`])); };
/* 3. trung bình cộng, tổng – hiệu, bài toán */
const g4Avg = () => { const n=pick([2,3,4,5]), avg=randInt(12, 90), xs=[]; let s=0; for(let i=0;i<n-1;i++){ const x=avg+randInt(-10,10); xs.push(x); s+=x; } xs.push(avg*n-s);
  if(xs.some(x=>x<=0)) return g4Avg();
  return G4(top4('Trung bình cộng','Average'), T2(`Trung bình cộng của ${xs.join('; ')} là:`,`The average of ${xs.join(', ')} is:`), opt(avg, uniq([avg+1, avg-1, avg*n, Math.round(avg*n/(n+1))]).filter(x=>x!==avg).slice(0,3))); };
const g4SumDiff = () => { const big=randInt(20, 400), small=randInt(5, big-1), S=big+small, Dd=big-small, tp=top4('Tìm hai số khi biết tổng và hiệu','Sum and difference');
  const cls=Math.random()<0.5, [vi,en] = cls ? [`Hai lớp trồng được ${S} cây, lớp 4A trồng nhiều hơn lớp 4B ${Dd} cây. Lớp 4A trồng được bao nhiêu cây?`,`Two classes planted ${S} trees. 4A planted ${Dd} more than 4B. How many did 4A plant?`]
    : [`Tổng hai số là ${S}, hiệu là ${Dd}. Số lớn là:`,`Two numbers add up to ${S} and differ by ${Dd}. The larger is:`];
  const nm = cls ? ['4A','4B'] : [tr('Số lớn','Larger'), tr('Số bé','Smaller')];
  const bar = askBig => ({type:'compare', rows:[{v:big, name:nm[0], unknown:askBig, hide:!askBig}, {v:small, name:nm[1], unknown:!askBig, hide:askBig}], diff:{v:Dd}, total:{v:S}});   // LV1
  return Math.random()<0.6 ? G4(tp, T2(vi,en), opt(big, [small, S+Dd, S-Dd]), {bar:bar(true)}) :
    G4(tp, T2(`Tổng hai số là ${S}, hiệu là ${Dd}. Số bé là:`,`Two numbers add up to ${S} and differ by ${Dd}. The smaller is:`), opt(small, [big, S-Dd, small+1]), {ex:T2('Số bé = (Tổng − Hiệu) : 2','Smaller = (sum − difference) : 2'), bar:Object.assign(bar(false), {rows:[{v:big, name:tr('Số lớn','Larger'), hide:true}, {v:small, name:tr('Số bé','Smaller'), unknown:true}]})}); };
const g4Word = () => { const tp=top4('Giải bài toán nhiều bước','Multi-step word problems'), k=rnd(3);
  if(k===0){ const n=randInt(3,9), m=randInt(2,9), each=randInt(12,45); return G4(tp, T2(`${n} xe chở được ${n*each} bao gạo. Hỏi ${m} xe như thế chở được bao nhiêu bao gạo?`,`${n} trucks carry ${n*each} sacks of rice. How many sacks do ${m} such trucks carry?`), numOpts(m*each, 10), {ex:T2('Tìm 1 xe chở được bao nhiêu bao trước (rút về đơn vị).','First find what one truck carries.')}); }
  if(k===1){ const p=randInt(5,30)*1000, n=randInt(2,6), q=randInt(3,9)*1000, has=p*n+q*2+randInt(1,20)*1000;
    return G4(tp, T2(`Mẹ có ${D4(has)} đồng, mua ${n} quyển sách giá ${D4(p)} đồng một quyển và 2 cây bút giá ${D4(q)} đồng một cây. Mẹ còn lại bao nhiêu tiền?`,`Mum has ${D4(has)} dong. She buys ${n} books at ${D4(p)} each and 2 pens at ${D4(q)} each. How much is left?`),
      opt(D4(has-p*n-q*2), [D4(has-p*n-q), D4(has-p-q*2), D4(has-p*n)])); }
  const a=randInt(120, 480), b=randInt(20, 90); return G4(tp, T2(`Một cửa hàng ngày đầu bán ${a} kg gạo, ngày thứ hai bán ít hơn ngày đầu ${b} kg. Cả hai ngày bán được bao nhiêu ki-lô-gam gạo?`,`A shop sold ${a} kg of rice on day 1 and ${b} kg less on day 2. How many kg altogether?`), opt(a*2-b, [a-b, a+b, a*2+b])); };
/* 4. phân số */
const FR = (n,d) => `${n}/${d}`;
const g4Frac = () => { const tp=top4('Phân số','Fractions'), k=rnd(5);
  if(k===0){ const d=randInt(3,10), n=randInt(1,d-1); return G4(tp, T2(`Phân số ${FR(n,d)} có tử số là:`,`What is the numerator of ${FR(n,d)}?`), opt(n, [d, n+d, d-n===n?n+1:d-n])); }
  if(k===1){ const n=randInt(1,5), d=randInt(n+1,9), g=randInt(2,6); return G4(tp, T2(`Rút gọn phân số ${FR(n*g,d*g)}:`,`Simplify ${FR(n*g,d*g)}:`), opt(fr(n*g,d*g), [FR(n*g,d), FR(n,d*g), FR(n+1,d)].filter(x=>x!==fr(n*g,d*g)))); }
  if(k===2){ const n=randInt(1,5), d=randInt(n+1,9), g=randInt(2,5); return G4(tp, T2(`Phân số nào bằng ${FR(n,d)}?`,`Which fraction equals ${FR(n,d)}?`), opt(FR(n*g,d*g), [FR(n+g,d+g), FR(n*g,d+g), FR(n,d*g)])); }
  if(k===3){ const d1=randInt(2,6), m=randInt(2,4), d2=d1*m, a=randInt(1,d1-1), b=randInt(1,d2-1); const L=a*m, s=L>b?'>':L<b?'<':'=';
    return G4(tp, `${FR(a,d1)} ☐ ${FR(b,d2)}`, {a:s, opts:['>','<','=']}, {ex:T2(`Quy đồng: ${FR(a,d1)} = ${FR(L,d2)}`,`Common denominator: ${FR(a,d1)} = ${FR(L,d2)}`)}); }
  const d=randInt(3,9), n=randInt(1,d-1); return G4(tp, T2(`Phân số ${FR(d+n,d)} so với 1 thì:`,`Compared with 1, ${FR(d+n,d)} is:`), opt(T2('lớn hơn 1','greater than 1'), [T2('bé hơn 1','less than 1'), T2('bằng 1','equal to 1')])); };
/* giá trị của một phân số / số viết bằng chữ ("8/8" → 1): lựa chọn sai không được bằng giá trị với đáp án */
const frVal = x => { const t=plain(String(x)).replace(/\s/g,'').replace(/−/g,'-'), m=t.match(/^(-?\d+)\/(\d+)$/); return m && +m[2] ? +m[1]/+m[2] : parseFloat(t.replace(',','.')); };
const frOther = ans => x => Math.abs(frVal(x)-frVal(ans))>1e-9;
const g4FracOp = () => { const tp=top4('Cộng, trừ, nhân, chia phân số','Operations with fractions'), k=rnd(5);
  if(k===0){ const d1=randInt(2,6), m=randInt(2,3), d2=d1*m, a=randInt(1,d1-1), b=randInt(1,d2-1); const ans=fr(a*m+b, d2);
    return G4(tp, `${FR(a,d1)} + ${FR(b,d2)} = ?`, opt(ans, [FR(a+b,d1+d2), FR(a+b,d2), fr(a*m+b+1,d2)].filter(frOther(ans)))); }
  if(k===1){ const d=randInt(4,12), a=randInt(2,d-1), b=randInt(1,a-1); const ans=fr(a-b,d); return G4(tp, `${FR(a,d)} − ${FR(b,d)} = ?`, opt(ans, [FR(a-b,0+d*2), FR(a+b,d), fr(a-b+1,d)].filter(frOther(ans)))); }
  if(k===2){ const a=randInt(1,5), b=randInt(a+1,7), c=randInt(1,5), d=randInt(c+1,7); const ans=fr(a*c,b*d); return G4(tp, `${FR(a,b)} × ${FR(c,d)} = ?`, opt(ans, [fr(a*d,b*c), FR(a+c,b+d), fr(a*c,b+d)].filter(frOther(ans)))); }
  if(k===3){ const a=randInt(1,5), b=randInt(a+1,7), c=randInt(1,5), d=randInt(c+1,7); const ans=fr(a*d,b*c); return G4(tp, `${FR(a,b)} : ${FR(c,d)} = ?`, opt(ans, [fr(a*c,b*d), fr(b*c,a*d), FR(a+d,b+c)].filter(frOther(ans))), {ex:T2('Nhân với phân số đảo ngược.','Multiply by the reciprocal.')}); }
  const d=pick([2,3,4,5]), n=randInt(1,d-1), whole=d*randInt(3,15); return G4(tp, T2(`${FR(n,d)} của ${whole} là:`,`${FR(n,d)} of ${whole} is:`), opt(whole/d*n, uniq([whole/d, whole*n, whole-whole/d*n, whole/d*n+1]).filter(x=>x!==whole/d*n).slice(0,3))); };
/* 5. hình học */
const G4_GEO = bank('Góc, đường thẳng vuông góc, song song|Angles, perpendicular and parallel lines', [
  ['Góc nhỏ hơn góc vuông gọi là góc gì?|An angle smaller than a right angle is…','Góc nhọn|Acute',['Góc tù|Obtuse','Góc bẹt|Straight','Góc vuông|Right']],
  ['Góc lớn hơn góc vuông nhưng nhỏ hơn góc bẹt gọi là góc gì?|An angle between a right angle and a straight angle is…','Góc tù|Obtuse',['Góc nhọn|Acute','Góc bẹt|Straight','Góc vuông|Right']],
  ['Góc vuông có số đo bao nhiêu độ?|How many degrees is a right angle?','90°',['180°','60°','45°']],
  ['Góc bẹt có số đo bao nhiêu độ?|How many degrees is a straight angle?','180°',['90°','360°','100°']],
  ['Góc 120° là góc gì?|An angle of 120° is…','Góc tù|Obtuse',['Góc nhọn|Acute','Góc vuông|Right','Góc bẹt|Straight']],
  ['Góc 35° là góc gì?|An angle of 35° is…','Góc nhọn|Acute',['Góc tù|Obtuse','Góc vuông|Right','Góc bẹt|Straight']],
  ['Dụng cụ dùng để đo góc là gì?|What tool do we use to measure angles?','📐 Thước đo góc|📐 A protractor',['📏 Thước kẻ|📏 A ruler','⚖️ Cái cân|⚖️ Scales','⏱️ Đồng hồ|⏱️ A clock']],
  ['Hai đường thẳng cắt nhau tạo thành 4 góc vuông thì gọi là gì?|Two lines that cross making 4 right angles are…','Vuông góc với nhau|Perpendicular',['Song song với nhau|Parallel','Trùng nhau|The same line','Không cắt nhau|Never meeting']],
  ['Hai đường thẳng không bao giờ cắt nhau gọi là gì?|Two lines that never meet are…','Song song với nhau|Parallel',['Vuông góc với nhau|Perpendicular','Cắt nhau|Crossing','Gấp khúc|Zigzag']],
  ['Hình chữ nhật có mấy cặp cạnh song song?|How many pairs of parallel sides does a rectangle have?','2',['1','4','0']]]);
const G4_SHAPE = bank('Hình bình hành, hình thoi|Parallelograms and rhombuses', [
  ['Hình bình hành có đặc điểm gì?|What is true about a parallelogram?','Hai cặp cạnh đối diện song song và bằng nhau|Opposite sides are parallel and equal',['Có 4 góc vuông|It has 4 right angles','Có 3 cạnh|It has 3 sides','Các cạnh đều cong|Its sides are curved']],
  ['Hình thoi có đặc điểm gì?|What is true about a rhombus?','Có 4 cạnh bằng nhau, các cặp cạnh đối diện song song|4 equal sides, opposite sides parallel',['Chỉ có 3 cạnh|Only 3 sides','Có 4 góc tù|4 obtuse angles','Không có cạnh nào song song|No parallel sides']],
  ['Hai đường chéo của hình thoi thế nào với nhau?|How do the diagonals of a rhombus meet?','Vuông góc với nhau|At right angles',['Song song với nhau|They are parallel','Không cắt nhau|They never meet','Trùng nhau|They are the same line']],
  ['Hình nào có 4 cạnh bằng nhau và 4 góc vuông?|Which shape has 4 equal sides and 4 right angles?','Hình vuông|A square',['Hình bình hành|A parallelogram','Hình tam giác|A triangle','Hình tròn|A circle']],
  ['Viên gạch hoa hình ◆ thường là hình gì?|A ◆-shaped tile is usually a…','Hình thoi|Rhombus',['Hình tròn|Circle','Hình tam giác|Triangle','Hình chữ nhật|Rectangle']],
  ['Hình bình hành ABCD có AB = 7 cm. Cạnh CD dài bao nhiêu?|Parallelogram ABCD has AB = 7 cm. How long is CD?','7 cm',['14 cm','5 cm','10 cm']],
  ['Hình thoi có cạnh 5 cm. Chu vi hình thoi là bao nhiêu?|A rhombus has 5 cm sides. What is its perimeter?','20 cm',['10 cm','25 cm','15 cm']],
  ['Hình bình hành có hai cạnh 6 cm và 4 cm. Chu vi là bao nhiêu?|A parallelogram has sides 6 cm and 4 cm. What is its perimeter?','20 cm',['10 cm','24 cm','14 cm']],
  ['Hình thoi có mấy cặp cạnh song song?|How many pairs of parallel sides does a rhombus have?','2',['1','0','4']],
  ['Hai đường chéo của hình bình hành cắt nhau thế nào?|How do the diagonals of a parallelogram meet?','Cắt nhau tại trung điểm của mỗi đường|Each cuts the other in half',['Không cắt nhau|They never meet','Luôn song song|They are parallel','Chỉ chạm ở một đầu|They touch only at one end']]]);
/* 6. đo lường */
const g4Mass = () => { const tp=top4('Yến, tạ, tấn','Mass units'), U=[['yến',10],['tạ',100],['tấn',1000]], [u,f]=pick(U), n=randInt(2,9), k=rnd(2);
  if(k===0) return G4(tp, T2(`${n} ${u} = ? kg`,`${n} ${u} = ? kg`), opt(`${n*f} kg`, uniq([n*f/10, n*f*10, n+f].map(x=>`${x} kg`)).filter(x=>x!==`${n*f} kg`).slice(0,3)));
  return G4(tp, T2(`1 tấn bằng bao nhiêu tạ?`,`1 tấn = ? tạ`), opt('10 tạ', ['100 tạ','1000 tạ','5 tạ'])); };
const g4Area = () => { const tp=top4('Đề-xi-mét vuông, mét vuông, mi-li-mét vuông','Area units'), k=rnd(4), n=randInt(2,9);
  if(k===0) return G4(tp, `${n} dm² = ? cm²`, opt(`${n*100} cm²`, [`${n*10} cm²`, `${n*1000} cm²`, `${n} cm²`]));
  if(k===1) return G4(tp, `${n} m² = ? dm²`, opt(`${n*100} dm²`, [`${n*10} dm²`, `${n*1000} dm²`, `${n*100} cm²`]));
  if(k===2) return G4(tp, `1 cm² = ? mm²`, opt('100 mm²', ['10 mm²','1000 mm²','1 mm²']));
  const a=randInt(3,12), b=randInt(2,a); return G4(tp, T2(`Một phòng học hình chữ nhật dài ${a} m, rộng ${b} m. Diện tích phòng là:`,`A classroom is ${a} m long and ${b} m wide. Its area is:`), opt(`${a*b} m²`, [`${(a+b)*2} m²`, `${a+b} m²`, `${a*b} m`])); };
const g4Time = () => { const tp=top4('Giây, thế kỉ','Seconds and centuries'), k=rnd(4);
  if(k===0){ const m=randInt(2,9); return G4(tp, T2(`${m} phút = ? giây`,`${m} minutes = ? seconds`), opt(m*60, [m*100, m*10, m*60+60])); }
  if(k===1) return G4(tp, T2('1 thế kỉ bằng bao nhiêu năm?','How many years is 1 century?'), opt(100, [10, 1000, 50]));
  if(k===2){ const y=randInt(1001, 2099), c=Math.ceil(y/100); const R=['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX','XXI'];
    return G4(tp, T2(`Năm ${y} thuộc thế kỉ nào?`,`Which century is the year ${y} in?`), opt(T2('Thế kỉ '+R[c],'Century '+R[c]), uniq([c-1,c+1,c+2].filter(x=>x>0&&x<22)).map(x=>T2('Thế kỉ '+R[x],'Century '+R[x])))); }
  const s=randInt(61, 200); return G4(tp, T2(`${s} giây = ? phút ? giây`,`${s} seconds = ? min ? s`), opt(T2(`${Math.floor(s/60)} phút ${s%60} giây`,`${Math.floor(s/60)} min ${s%60} s`), [T2(`${Math.floor(s/100)} phút ${s%100} giây`,`${Math.floor(s/100)} min ${s%100} s`), T2(`${Math.floor(s/60)+1} phút ${s%60} giây`,`${Math.floor(s/60)+1} min ${s%60} s`), T2(`${Math.floor(s/60)} phút ${(s%60+10)%60} giây`,`${Math.floor(s/60)} min ${(s%60+10)%60} s`)])); };
/* 7. thống kê – xác suất */
const g4Chart = () => { const ns=distinct(4,()=>randInt(2,12)*5); if(ns.length<4 || (ns[0]+ns[1]+ns[2]+ns[3])%4) return g4Chart();
  const names=LANG==='en'?['Mon','Tue','Wed','Thu']:['Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm'], mx=Math.max(...ns), sp=mx>30 ? 20 : 10, tp0=Math.ceil(mx/sp)*sp;
  const bars=`<div class="mchart"><div class="maxis">${Array.from({length:tp0/sp+1},(_,i)=>`<u style="bottom:${Math.round(i*sp/tp0*80)}px">${i*sp}</u>`).join('')}</div>${ns.map((n,i)=>`<div class="mcol"><small>${n}</small><i style="height:${Math.round(n/tp0*80)}px"></i><span>${names[i]}</span></div>`).join('')}</div>`;   // DL1: trục số có vạch chia đều (0 → đỉnh trục)
  const head=T2('Biểu đồ cột: số sách thư viện cho mượn mỗi ngày','Bar chart: library books lent each day'), tp=top4('Biểu đồ cột','Bar charts'), k=rnd(3);
  if(k===0){ const i=rnd(4); return G4(tp, `${head}${bars}${T2(`${names[i]} cho mượn bao nhiêu quyển sách?`,`How many books were lent on ${names[i]}?`)}`, numOpts(ns[i], 5)); }
  if(k===1){ const i=ns.indexOf(mx); return G4(tp, `${head}${bars}${T2('Ngày nào cho mượn nhiều sách nhất?','Which day had the most books lent?')}`, {a:names[i], opts:names}); }
  const t=ns.reduce((a,b)=>a+b,0); return G4(tp, `${head}${bars}${T2('Trung bình mỗi ngày cho mượn bao nhiêu quyển?','On average, how many books per day?')}`, numOpts(t/4, 5)); };
const g4Count = () => { const h=randInt(3,9), n=10, tp=top4('Kiểm đếm số lần lặp lại của một khả năng','Counting outcomes'), k=rnd(2);
  if(k===0) return G4(tp, T2(`Tung đồng xu ${n} lần, được ${h} lần mặt sấp. Có bao nhiêu lần mặt ngửa?`,`A coin is tossed ${n} times and lands tails ${h} times. How many heads?`), numOpts(n-h, 2));
  const r=randInt(2,6), b=randInt(2,6), y=randInt(1,4), tot=r+b+y; return G4(tp, T2(`Bốc bóng trong hộp ${tot} lần, ghi lại: 🔴 ${r} lần, 🔵 ${b} lần, ⚫ ${y} lần. Màu nào được bốc nhiều lần nhất?`,`Balls drawn ${tot} times: 🔴 ${r}, 🔵 ${b}, ⚫ ${y}. Which colour came up most?`),
    r===b||r===y||b===y ? null : {a:[['🔴',r],['🔵',b],['⚫',y]].sort((p,q)=>q[1]-p[1])[0][0], opts:['🔴','🔵','⚫']}); };
const safe4 = f => { const w=() => { for(let i=0;i<200;i++){ const q=f(); if(q && q.a!=null && q.opts && q.opts.length>=2 && q.opts.map(String).includes(String(q.a))) return q; } return f(); }; w.inner=f; return w; };   // LINT: giữ hàm gốc để test chỉ đúng chỗ
const MATH4 = [g4Read, g4Read, g4Place, g4Cmp, g4Round, g4Even, g4AddSub, g4Props, g4Mul, g4Mul, g4Div, g4Div, g4Letter, g4Avg, g4SumDiff, g4SumDiff, g4Word, g4Word,
  g4Frac, g4Frac, g4FracOp, g4FracOp, G4_GEO, G4_GEO, G4_SHAPE, g4Mass, g4Area, g4Time, g4Chart, g4Count].map(safe4);
/* TOÁN LỚP 5 (CT 2018, TT 101/2026): số thập phân (đọc, hàng, so sánh, làm tròn), phân số thập phân – hỗn số, cộng trừ nhân chia số thập phân,
   nhân chia nhẩm với 10; 100; 0,1; 0,01, tỉ số – tỉ số phần trăm, tổng – tỉ, hiệu – tỉ, tỉ lệ bản đồ, héc-ta – km², cm³ – dm³ – m³,
   tam giác, hình thang, hình tròn, hình hộp chữ nhật – hình lập phương, số đo thời gian, vận tốc – quãng đường – thời gian,
   biểu đồ hình quạt tròn, tỉ số mô tả số lần lặp lại của một khả năng. */
const r3 = x => Math.round(x*1000)/1000;
const dOpt = (a, wrongs) => { a=r3(a); return opt(dec(a), uniq(wrongs.map(r3)).filter(x=>x!==a && x>=0).slice(0,3).map(dec)); };
const uOpt = (a, wrongs, u) => { a=r3(a); return opt(`${dec(a)} ${u}`, uniq(wrongs.map(r3)).filter(x=>x!==a && x>0).slice(0,3).map(x=>`${dec(x)} ${u}`)); };
const EN_DIG5 = ['zero','one','two','three','four','five','six','seven','eight','nine'];
const decSay = s => { const [i,f]=String(s).split('.'); if(LANG==='en') return numEn3(+i)+' point '+f.split('').map(d=>EN_DIG5[d]).join(' ');
  return numVi3(+i)+' phẩy '+(f[0]==='0' ? f.split('').map(d=>VI_DIG[d]).join(' ') : numVi3(+f)); };
const g5Read = () => { const i=randInt(0,120), f=pick([randInt(1,9), randInt(10,99), randInt(101,999), '0'+randInt(1,9)]), s=`${i}.${f}`, tp=T2('Đọc, viết số thập phân','Reading decimals');
  const show=x=>LANG==='vi'?x.replace('.',','):x, alt=uniq([s, `${i}.${String(f).split('').reverse().join('')}`, `${i+1}.${f}`, `${i}.0${f}`.slice(0, String(i).length+4), `${f}.${i||1}`]).filter(x=>!/\.$/.test(x) && !/0$/.test(x)).slice(0,4);
  if(alt.length<3 || !alt.includes(s)) return null;
  return Math.random()<0.5 ? G4(tp, T2(`Số <b>${show(s)}</b> đọc là:`,`How do we read <b>${show(s)}</b>?`), {a:decSay(s), opts:alt.map(decSay)})
    : G4(tp, T2(`Số <b>"${decSay(s)}"</b> viết là:`,`Write the number <b>"${decSay(s)}"</b>:`), {a:show(s), opts:alt.map(show)}); };
const g5Place = () => { const ds=shuffle([1,2,3,4,5,6,7,8,9]).slice(0,5), s=`${ds[0]}${ds[1]}.${ds[2]}${ds[3]}${ds[4]}`, show=LANG==='vi'?s.replace('.',','):s, i=rnd(5);
  const PV=LANG==='en'?['tens','ones','tenths','hundredths','thousandths']:['chục','đơn vị','phần mười','phần trăm','phần nghìn'], tp=T2('Hàng của số thập phân','Decimal place value');
  if(Math.random()<0.6) return G4(tp, T2(`Trong số ${show}, chữ số ${ds[i]} thuộc hàng nào?`,`In ${show}, which place is the digit ${ds[i]} in?`), opt(PV[i], shuffle(PV.filter((_,k)=>k!==i)).slice(0,3)));
  const j=2+rnd(3), val=[`${ds[j]}/10`,`${ds[j]}/100`,`${ds[j]}/1000`]; return G4(tp, T2(`Giá trị của chữ số ${ds[j]} trong số ${show} là:`,`The value of the digit ${ds[j]} in ${show} is:`), opt(val[j-2], [...val.filter((_,k)=>k!==j-2), String(ds[j])])); };
const g5DecFrac = () => { const tp=T2('Phân số thập phân, hỗn số','Decimal fractions and mixed numbers'), k=rnd(4), p=pick([10,100,1000]), n=randInt(1,p-1);
  if(n%10===0) return null;
  if(k===0) return G4(tp, T2(`Viết ${n}/${p} dưới dạng số thập phân:`,`Write ${n}/${p} as a decimal:`), dOpt(n/p, [n/(p*10), n/(p/10), n*10/p, n/p+0.1]));
  if(k===1){ const w=randInt(1,9); return G4(tp, T2(`Hỗn số ${w} ${n}/${p} viết thành số thập phân là:`,`The mixed number ${w} ${n}/${p} as a decimal is:`), dOpt(w+n/p, [w+n/(p*10), w*n/p, n+w/p, w+n/p+1])); }
  if(k===2){ const w=randInt(1,6), d=pick([2,3,4,5]), m=randInt(1,d-1); return G4(tp, T2(`Chuyển hỗn số ${w} ${m}/${d} thành phân số:`,`Change ${w} ${m}/${d} to a fraction:`), opt(`${w*d+m}/${d}`, [`${w+m}/${d}`, `${w*m}/${d}`, `${w*d+m}/${d*w+1}`, `${w*d}/${m}`])); }
  const [a,b,x]=pick([[1,2,0.5],[1,4,0.25],[3,4,0.75],[1,5,0.2],[2,5,0.4],[3,5,0.6],[1,8,0.125],[4,5,0.8]]); return G4(tp, T2(`Phân số ${a}/${b} viết dưới dạng số thập phân là:`,`${a}/${b} as a decimal is:`), dOpt(x, [a/10+b/100, a+b/10, x*10, x/10, b/10])); };
const g5Cmp = () => { const tp=T2('So sánh, sắp xếp số thập phân','Comparing decimals'), k=rnd(3);
  if(k===0 && Math.random()<.6){ const p=DecLab.pair(pick(DecLab.TRAPS)), f=Math.random()<.5, [a,b]=f ? [p.big,p.small] : [p.small,p.big]; return G4(tp, `${dec(a)} ☐ ${dec(b)}`, {a:f ? '>' : '<', opts:['>','<','=']}, {ex:DecLab.tip(p)}); }   // bản 382: cặp bẫy theo kiểu hiểu sai
  if(k===0){ const a=randInt(100,9999)/100, b=Math.random()<0.5 ? r3(a+pick([0.1,-0.1,0.01,-0.01,0.09,-0.9])) : randInt(100,9999)/100; if(b<0) return null; const s=a>b?'>':a<b?'<':'=';
    return G4(tp, `${dec(a)} ☐ ${dec(b)}`, {a:s, opts:['>','<','=']}); }
  if(k===1){ let a; do{ a=randInt(1,99); }while(a%10===0); a/=10; return G4(tp, `${dec(a)} ☐ ${dec(a)}0`, {a:'=', opts:['>','<','=']}, {ex:T2('Thêm chữ số 0 vào bên phải phần thập phân thì số không đổi.','Adding a 0 at the end of the decimal part does not change the number.')}); }
  const base=randInt(1,9), ns=uniq([base+randInt(1,9)/10, base+randInt(1,99)/100, base+randInt(1,9)/100, base+randInt(11,99)/100].map(r3)), big=Math.random()<0.5;
  if(ns.length<4) return null; const ans=big?Math.max(...ns):Math.min(...ns);
  return G4(tp, T2(`Số ${big?'lớn':'bé'} nhất trong các số sau là:`,`Which is the ${big?'largest':'smallest'}?`), {a:dec(ans), opts:ns.map(dec)}); };
const g5Round = () => { const n=randInt(1000,99999)/1000, tp=T2('Làm tròn số thập phân','Rounding decimals'), [f,vi,en]=pick([[1,'số tự nhiên gần nhất','the nearest whole number'],[10,'hàng phần mười','one decimal place'],[100,'hàng phần trăm','two decimal places']]);
  if(Math.round(n*1000)%(1000/f)===0) return null;   // V0a: số đã tròn sẵn thì không hỏi
  const r=decK(n,f), lo=decK(n,f,'floor'), hi=decK(n,f,'ceil'); return G4(tp, T2(`Làm tròn ${dec(n)} đến ${vi}:`,`Round ${dec(n)} to ${en}:`), dOpt(r, [r===lo?hi:lo, r+1/f, r-1/f, f<100 ? decK(n,f*10) : r+2/f])); };
const g5AddSub = () => { const a=randInt(100,9999)/100, b=randInt(10,999)/10, add=Math.random()<0.5, x=add?a:r3(a+b), res=add?a+b:a, tp=T2('Cộng, trừ số thập phân','Adding and subtracting decimals');
  return G4(tp, `${dec(x)} ${add?'+':'−'} ${dec(b)} = ?`, dOpt(res, [res+1, res-1, res+0.1, res-0.1, res+10, add?a+b/10:a*10])); };
const g5Mul = () => { const tp=T2('Nhân số thập phân','Multiplying decimals'), k=rnd(2);
  if(k===0){ const a=randInt(11,999)/10, b=randInt(2,12); return G4(tp, `${dec(a)} × ${b} = ?`, dOpt(a*b, [a*b*10, a*b/10, a*b+b, a*b-1, a*(b+1)])); }
  const a=randInt(11,99)/10, b=randInt(11,99)/10; return G4(tp, `${dec(a)} × ${dec(b)} = ?`, dOpt(a*b, [a*b*10, a*b/10, a*b+1, a*b-0.1, a+b])); };
const g5Div = () => { const tp=T2('Chia số thập phân','Dividing decimals'), k=rnd(3);
  if(k===0){ const b=randInt(2,9), q=randInt(11,999)/10; return G4(tp, `${dec(r3(q*b))} : ${b} = ?`, dOpt(q, [q*10, q/10, q+1, q-0.1, q+0.1])); }
  if(k===1){ const [a,b]=pick([[3,4],[1,4],[7,2],[9,5],[13,4],[7,8],[21,5],[11,2],[27,4],[3,8],[17,5]]); return G4(tp, T2(`${a} : ${b} = ? (viết thành số thập phân)`,`${a} : ${b} = ? (as a decimal)`), dOpt(a/b, [a/b*10, a/b+1, b/a, a/b+0.1, a/b/10, Math.floor(a/b)+0.5])); }
  const b=randInt(2,9)/10, q=randInt(2,60); return G4(tp, `${dec(r3(q*b))} : ${dec(b)} = ?`, dOpt(q, [q/10, q*10, q+1, q-1])); };
const g5Mental = () => { const a=randInt(101,9999)/100, [f,s]=pick([[10,'× 10'],[100,'× 100'],[1000,'× 1000'],[0.1,'× 0,1'],[0.01,'× 0,01'],[0.1,': 10'],[0.01,': 100'],[10,': 0,1'],[100,': 0,01']]);
  // V0a: tính trên số nguyên (a = k/100) – không làm tròn mất chữ số (12,34 : 100 = 0,1234), đáp án viết chính xác
  const ss=LANG==='vi'?s:s.replace(',','.'), k=Math.round(a*100), e=Math.round(Math.log10(f)), P=e2=>e2>=2 ? decP(k*10**(e2-2),0) : decP(k,2-e2);
  const r=randInt(0,3), ans=P(e), ws=uniq([...[e-1,e-2,e-3].slice(0,r), ...[e+1,e+2,e+3].slice(0,3-r)].map(P)).filter(x=>x!==ans).slice(0,3);   // LINT: đáp án ở mọi vị trí
  return G4(T2('Nhân, chia nhẩm với 10; 100; 0,1; 0,01','Mental ×/÷ by 10, 100, 0.1, 0.01'), `${dec(a)} ${ss} = ?`, opt(ans, ws)); };
const g5Ratio = () => { const tp=T2('Tỉ số, tỉ số phần trăm','Ratios and percentages'), k=rnd(4);
  if(k===0){ const b=pick([20,25,40,50]), a=randInt(1,b-1), boys=a, all=b; return G4(tp, T2(`Lớp có ${all} học sinh, trong đó ${boys} bạn nữ. Tỉ số phần trăm của số bạn nữ và số học sinh cả lớp là:`,`A class of ${all} has ${boys} girls. What percentage of the class are girls?`), opt(dec(r3(a*100/b))+'%', [dec(r3(a*100/b/10))+'%', `${a}%`, `${b-a}%`, dec(r3((b-a)*100/b))+'%'])); }
  if(k===1){ const a=randInt(2,9), b=randInt(2,9); if(a===b) return null; return G4(tp, T2(`Có ${a} quả cam và ${b} quả táo. Tỉ số của số cam và số táo là:`,`There are ${a} oranges and ${b} apples. The ratio of oranges to apples is:`), opt(`${a}/${b}`, [`${b}/${a}`, `${a}/${a+b}`, `${b}/${a+b}`])); }
  if(k===2){ const p=pick([1,5,10,20,25,50,75]), x=p/100; return G4(tp, T2(`${p}% viết dưới dạng số thập phân là:`,`${p}% as a decimal is:`), dOpt(x, [x*10, x/10, p, x+0.5])); }
  const x=pick([0.3,0.45,0.07,0.6,1.2,0.125,0.8]); return G4(tp, T2(`${dec(x)} = ? %`,`${dec(x)} = ? %`), opt(dec(r3(x*100))+'%', [dec(r3(x*10))+'%', dec(x)+'%', dec(r3(x*1000))+'%'])); };
const g5Percent = () => { const tp=T2('Giải toán về tỉ số phần trăm','Percentage problems'), k=rnd(2), p=pick([5,10,15,20,25,30,40,50,60,75]), n=pick([40,60,80,120,160,200,240,400,600,800]);
  if(k===0) return G4(tp, T2(`${p}% của ${n} là:`,`${p}% of ${n} is:`), dOpt(n*p/100, [n*p/10, n/p, n-p, n*p/100+p, n*p/1000]));
  // bản 382: bỏ dạng "biết p% tìm số đó" – lớp 5 chỉ có tỉ số phần trăm của hai số và giá trị phần trăm của một số
  const price=pick([50,80,120,200,250,400])*1000, off=price*p/100; return G4(tp, T2(`Chiếc cặp giá ${D4(price)} đồng, được giảm ${p}%. Giá sau khi giảm là:`,`A bag costs ${D4(price)} dong and is ${p}% off. The new price is:`), opt(D4(price-off), uniq([off, price+off, price-off/10, price-p*1000]).filter(x=>x!==price-off && x>0).map(D4).slice(0,3))); };
const g5SumRatio = () => { const a=randInt(1,5), b=randInt(a+1,8), u=randInt(3,25), S=(a+b)*u, Dd=(b-a)*u, tp=T2('Tìm hai số khi biết tổng (hiệu) và tỉ số','Sum (difference) and ratio');
  if(Math.random()<0.5) return G4(tp, T2(`Tổng hai số là ${S}, tỉ số của hai số là ${a}/${b}. Số bé là:`,`Two numbers add up to ${S} and are in the ratio ${a}/${b}. The smaller is:`), opt(a*u, [b*u, S-a, u, S/2].filter(Number.isInteger)), {ex:T2(`Tổng số phần: ${a} + ${b} = ${a+b}`,`Total parts: ${a} + ${b} = ${a+b}`),
    bar:{type:'compare', rows:[{v:a*u, units:a, name:tr('Số bé','Smaller'), unknown:true}, {v:b*u, units:b, name:tr('Số lớn','Larger'), hide:true}], total:{v:S}}});   // LV1
  return G4(tp, T2(`Hiệu hai số là ${Dd}, tỉ số của hai số là ${a}/${b}. Số lớn là:`,`Two numbers differ by ${Dd} and are in the ratio ${a}/${b}. The larger is:`), opt(b*u, [a*u, Dd*b, u, Dd+b]), {ex:T2(`Hiệu số phần: ${b} − ${a} = ${b-a}`,`Difference in parts: ${b} − ${a} = ${b-a}`),
    bar:{type:'compare', rows:[{v:a*u, units:a, name:tr('Số bé','Smaller'), hide:true}, {v:b*u, units:b, name:tr('Số lớn','Larger'), unknown:true}], diff:{v:Dd}}}); };
const g5Scale = () => { const sc=pick([100,500,1000,10000,100000]), cm=randInt(2,9), real=cm*sc, tp=T2('Tỉ lệ bản đồ','Map scale');
  const fmt=c=>c>=100000?`${dec(c/100000)} km`:`${dec(c/100)} m`;
  return G4(tp, T2(`Trên bản đồ tỉ lệ 1 : ${D4(sc)}, quãng đường đo được ${cm} cm. Độ dài thật là:`,`On a 1 : ${D4(sc)} map a road measures ${cm} cm. Its real length is:`), opt(fmt(real), uniq([real*10, real/10, real*100, cm*100000+real]).filter(x=>x!==real).map(fmt).slice(0,3))); };
const g5AreaUnit = () => { const tp=T2('Héc-ta, ki-lô-mét vuông','Hectares and square kilometres'), k=rnd(4), n=randInt(2,9);
  if(k===0) return G4(tp, `${n} ha = ? m²`, opt(`${D4(n*10000)} m²`, [`${D4(n*1000)} m²`, `${n*100} m²`, `${D4(n*100000)} m²`]));
  if(k===1) return G4(tp, `${n} km² = ? ha`, opt(`${n*100} ha`, [`${n*10} ha`, `${D4(n*1000)} ha`, `${D4(n*10000)} ha`]));
  if(k===2) return G4(tp, `${D4(n*5000)} m² = ? ha`, opt(`${dec(n/2)} ha`, [`${dec(n*5)} ha`, `${dec(n/20)} ha`, `${dec(n*50)} ha`]));
  return G4(tp, T2('Đơn vị nào phù hợp để đo diện tích một cánh rừng?','Which unit suits the area of a forest?'), opt('ha', ['cm²','mm²','dm²'])); };
const g5VolUnit = () => { const tp=T2('Xăng-ti-mét khối, đề-xi-mét khối, mét khối','Cubic units'), k=rnd(4), n=randInt(2,9);
  if(k===0) return G4(tp, `${n} dm³ = ? cm³`, opt(`${D4(n*1000)} cm³`, [`${n*100} cm³`, `${n*10} cm³`, `${D4(n*10000)} cm³`]));
  if(k===1) return G4(tp, `${n} m³ = ? dm³`, opt(`${D4(n*1000)} dm³`, [`${n*100} dm³`, `${n*10} dm³`, `${D4(n*1000000)} dm³`]));
  if(k===2) return G4(tp, T2(`${n} dm³ = ? lít`,`${n} dm³ = ? litres`), opt(T2(`${n} lít`,`${n} l`), [T2(`${n*10} lít`,`${n*10} l`), T2(`${n*1000} lít`,`${n*1000} l`), T2(`${dec(n/10)} lít`,`${dec(n/10)} l`)]));
  return G4(tp, `${D4(n*500)} cm³ = ? dm³`, opt(`${dec(n/2)} dm³`, [`${dec(n*5)} dm³`, `${dec(n/20)} dm³`, `${dec(n*50)} dm³`])); };
const g5Tri = () => { const a=randInt(3,20), h=randInt(2,16), S=a*h/2, tp=T2('Diện tích hình tam giác','Area of a triangle');
  if(Math.random()<0.75) return G4(tp, T2(`Hình tam giác có đáy ${a} cm, chiều cao ${h} cm. Diện tích là:`,`A triangle has base ${a} cm and height ${h} cm. Its area is:`), uOpt(S, [a*h, a+h, S+a, (a+h)*2, S*4], 'cm²'), {ex:'S = a × h : 2'});
  return G4(tp, T2('Muốn tính diện tích hình tam giác, ta làm thế nào?','How do we find the area of a triangle?'), opt(T2('Đáy nhân chiều cao rồi chia 2','Base × height ÷ 2'), [T2('Đáy nhân chiều cao','Base × height'), T2('Đáy cộng chiều cao rồi nhân 2','(Base + height) × 2'), T2('Cạnh nhân 4','Side × 4')])); };
const g5Trap = () => { const a=randInt(4,18), b=randInt(2,a-1), h=randInt(2,12), S=(a+b)*h/2;
  return G4(T2('Diện tích hình thang','Area of a trapezium'), T2(`Hình thang có đáy lớn ${a} m, đáy bé ${b} m, chiều cao ${h} m. Diện tích là:`,`A trapezium has parallel sides ${a} m and ${b} m and height ${h} m. Its area is:`), uOpt(S, [(a+b)*h, a*b*h/2, S+h, a*h/2, (a+b)*2], 'm²'), {ex:'S = (a + b) × h : 2'}); };
const g5Circle = () => { const r=randInt(1,10), tp=T2('Chu vi, diện tích hình tròn','Circles: circumference and area'), k=rnd(4), pi=dec(3.14);
  if(k===0) return G4(tp, T2(`Hình tròn có bán kính ${r} cm. Chu vi là: (lấy số pi = ${pi})`,`A circle has radius ${r} cm. Its circumference is: (pi = ${pi})`), uOpt(r*2*3.14, [r*3.14, r*r*3.14+0.5, r*4*3.14, r*2+3.14], 'cm'), {ex:'C = r × 2 × 3,14'});
  if(k===1) return G4(tp, T2(`Hình tròn có bán kính ${r} cm. Diện tích là: (lấy số pi = ${pi})`,`A circle has radius ${r} cm. Its area is: (pi = ${pi})`), uOpt(r*r*3.14, [r*2*3.14+0.3, r*r, r*r*3.14*2, r*3.14], 'cm²'), {ex:'S = r × r × 3,14'});
  if(k===2) return G4(tp, T2(`Hình tròn có đường kính ${r*2} dm. Bán kính là:`,`A circle has diameter ${r*2} dm. Its radius is:`), uOpt(r, [r*2, r*4, r+2, r*3.14], 'dm'));
  return G4(tp, T2(`Bánh xe có đường kính ${r} dm. Chu vi bánh xe là: (lấy số pi = ${pi})`,`A wheel has diameter ${r} dm. Its circumference is: (pi = ${pi})`), uOpt(r*3.14, [r*2*3.14, r*r*3.14+0.7, r+3.14, r*3.14/2], 'dm'), {ex:'C = d × 3,14'}); };
const g5Box = () => { const a=randInt(3,12), b=randInt(2,a), c=randInt(2,9), tp=T2('Hình hộp chữ nhật, hình lập phương','Cuboids and cubes'), k=rnd(5);
  if(k===0) return G4(tp, T2(`Hình hộp chữ nhật dài ${a} cm, rộng ${b} cm, cao ${c} cm. Thể tích là:`,`A cuboid is ${a} cm long, ${b} cm wide and ${c} cm high. Its volume is:`), uOpt(a*b*c, [(a+b)*2*c, a*b+c, a*b*c*2, (a+b+c)*4, a*b*c+a], 'cm³'), {ex:'V = a × b × c'});
  if(k===1) return G4(tp, T2(`Hình hộp chữ nhật dài ${a} cm, rộng ${b} cm, cao ${c} cm. Diện tích xung quanh là:`,`A cuboid is ${a} × ${b} × ${c} cm. The area of its four side faces is:`), uOpt((a+b)*2*c, [a*b*c+1, (a+b)*c, (a+b)*2*c+2*a*b, a*b*2+3], 'cm²'), {ex:T2('Sxq = chu vi đáy × chiều cao','Side area = base perimeter × height')});
  if(k===2) return G4(tp, T2(`Hình lập phương cạnh ${c} dm. Thể tích là:`,`A cube has edge ${c} dm. Its volume is:`), uOpt(c*c*c, [c*c*6+1, c*c+0.5, c*3, c*c*4+2, c*12], 'dm³'), {ex:'V = a × a × a'});
  if(k===3) return G4(tp, T2(`Hình lập phương cạnh ${c} dm. Diện tích toàn phần là:`,`A cube has edge ${c} dm. Its total surface area is:`), uOpt(c*c*6, [c*c*4, c*c*c+0.5, c*6, c*c+1], 'dm²'), {ex:T2('Stp = a × a × 6','Total area = a × a × 6')});
  const [q,ans,wr]=pick([[T2('Hình hộp chữ nhật có mấy mặt?','How many faces does a cuboid have?'),6,[4,8,12]],[T2('Hình lập phương có mấy cạnh?','How many edges does a cube have?'),12,[6,8,10]],[T2('Hình hộp chữ nhật có mấy đỉnh?','How many vertices does a cuboid have?'),8,[6,12,4]]]);
  return G4(tp, q, opt(ans, wr)); };
const g5TimeOp = () => { const tp=T2('Số đo thời gian','Working with time'), k=rnd(4), H=T2('giờ','h'), M=T2('phút','min');
  if(k===0){ const x=pick([0.5,1.5,2.5,0.25,1.25,0.75,1.2,2.4]); return G4(tp, T2(`${dec(x)} giờ = ? phút`,`${dec(x)} hours = ? minutes`), dOpt(x*60, [x*100, x*60+30, x*60+10, x*600, x*60-5])); }
  const h1=randInt(1,5), m1=randInt(10,55), h2=randInt(1,4), m2=randInt(10,55), f=(h,m)=>`${h} ${H} ${m} ${M}`;
  if(k===1){ const t=h1*60+m1+h2*60+m2; return G4(tp, `${f(h1,m1)} + ${f(h2,m2)} = ?`, opt(f(Math.floor(t/60),t%60), uniq([f(h1+h2,(m1+m2)%60), f(h1+h2+1,(m1+m2+10)%60), f(Math.floor(t/60)+1,t%60), f(Math.floor(t/60),(t+20)%60)]))); }
  if(k===2){ const t1=(h1+h2)*60+m1, t2=h2*60+m2, t=t1-t2; if(t<=0) return null; return G4(tp, `${f(h1+h2,m1)} − ${f(h2,m2)} = ?`, opt(f(Math.floor(t/60),t%60), uniq([f(h1,Math.abs(m1-m2)), f(Math.floor(t/60)+1,t%60), f(Math.floor(t/60),(t+15)%60), f(h1+1,(m1+m2)%60)]))); }
  const n=randInt(2,5), t=(h1*60+m1)*n; return G4(tp, `${f(h1,m1)} × ${n} = ?`, opt(f(Math.floor(t/60),t%60), uniq([f(h1*n,(m1*n)%60), f(Math.floor(t/60)+1,t%60), f(h1*n,m1), f(Math.floor(t/60),(t+30)%60)]))); };
const g5Speed = () => { const v=pick([4,5,12,15,30,36,40,45,50,60]), t=pick([0.5,1.5,2,2.5,3,4]), s=v*t, tp=T2('Vận tốc, quãng đường, thời gian','Speed, distance and time'), k=rnd(3), KH=T2('km/giờ','km/h'), G=T2('giờ','hours');
  if(k===0) return G4(tp, T2(`Một xe đi ${dec(s)} km trong ${dec(t)} giờ. Vận tốc của xe là:`,`A vehicle travels ${dec(s)} km in ${dec(t)} hours. Its speed is:`), uOpt(v, [s*t, s+t, v+5, v*2, v/2], KH), {ex:'v = s : t'});
  if(k===1) return G4(tp, T2(`Một xe đi với vận tốc ${v} km/giờ trong ${dec(t)} giờ. Quãng đường đi được là:`,`A vehicle travels at ${v} km/h for ${dec(t)} hours. The distance is:`), uOpt(s, [v/t, v+t, s+v, s*2, s/2], 'km'), {ex:'s = v × t'});
  return G4(tp, T2(`Quãng đường dài ${dec(s)} km, xe đi với vận tốc ${v} km/giờ. Thời gian đi là:`,`The distance is ${dec(s)} km and the speed is ${v} km/h. The time taken is:`), uOpt(t, [t+0.5, t+1, t*2, s*v, t/2], G), {ex:'t = s : v'}); };
const g5Pie = () => { const ps=pick([[50,25,25],[40,35,25],[50,30,20],[45,30,25],[60,25,15],[40,40,20]]), names=LANG==='en'?['Football','Swimming','Chess']:['Bóng đá','Bơi','Cờ vua'], col=['#42a5f5','#ffb74d','#81c784'], total=pick([40,80,120,200]);
  let acc=0; const seg=ps.map((p,i)=>{ const s=`${col[i]} ${acc}% ${acc+p}%`; acc+=p; return s; }).join(',');
  const pie=`<div style="display:flex;gap:.8em;align-items:center;justify-content:center;margin:.3em 0"><div style="width:5.2em;height:5.2em;border-radius:50%;background:conic-gradient(${seg})"></div><div style="text-align:left;font-size:.62em;line-height:1.5">${ps.map((p,i)=>`<div><span style="display:inline-block;width:.9em;height:.9em;border-radius:3px;background:${col[i]};vertical-align:-1px"></span> ${names[i]}: ${p}%</div>`).join('')}</div></div>`;
  const head=T2(`Biểu đồ hình quạt: môn thể thao yêu thích của ${total} học sinh`,`Pie chart: favourite sports of ${total} pupils`), tp=T2('Biểu đồ hình quạt tròn','Pie charts'), k=rnd(3), i=rnd(3);
  if(k===0){ const n=total*ps[i]/100; if(!Number.isInteger(n)) return null; return G4(tp, `${head}${pie}${T2(`Có bao nhiêu học sinh thích ${names[i]}?`,`How many pupils like ${names[i]}?`)}`, opt(n, uniq([ps[i], total-n, n+5, n*2, n/2]).filter(x=>x!==n && Number.isInteger(x)).slice(0,3))); }
  if(k===1){ const mx=Math.max(...ps); if(ps.filter(p=>p===mx).length>1) return null; return G4(tp, `${head}${pie}${T2('Môn nào được nhiều bạn thích nhất?','Which sport is the most popular?')}`, {a:names[ps.indexOf(mx)], opts:names}); }
  return G4(tp, `${head}${pie}${T2(`Số bạn thích ${names[0]} và ${names[1]} chiếm bao nhiêu phần trăm?`,`What percentage like ${names[0]} or ${names[1]}?`)}`, opt(`${ps[0]+ps[1]}%`, uniq([`${ps[2]}%`, `${ps[0]}%`, `${ps[0]+ps[2]}%`, '100%']).filter(x=>x!==`${ps[0]+ps[1]}%`).slice(0,3))); };
const g5Prob = () => { const n=pick([10,20,25,40,50]), h=randInt(2,n-2), tp=T2('Tỉ số mô tả số lần lặp lại của một khả năng','Describing outcomes with a ratio'), k=rnd(2);
  if(k===0) return G4(tp, T2(`Tung đồng xu ${n} lần, có ${h} lần xuất hiện mặt sấp. Tỉ số của số lần xuất hiện mặt sấp và tổng số lần tung là:`,`A coin is tossed ${n} times and lands tails ${h} times. The ratio of tails to all tosses is:`), opt(`${h}/${n}`, uniq([`${n-h}/${n}`, `${n}/${h}`, `${h}/${n-h}`]).filter(x=>x!==`${h}/${n}`)));
  return G4(tp, T2(`Gieo xúc xắc ${n} lần, có ${h} lần ra mặt 6 chấm. Số lần KHÔNG ra mặt 6 chấm so với tổng số lần gieo là:`,`A dice is rolled ${n} times and shows six ${h} times. The ratio of rolls that are NOT six to all rolls is:`), opt(`${n-h}/${n}`, uniq([`${h}/${n}`, `${n}/${n-h}`, `${n-h}/${h}`]).filter(x=>x!==`${n-h}/${n}`))); };
const g5Word = () => { const tp=T2('Giải bài toán','Word problems'), k=rnd(3);
  if(k===0){ const m=randInt(2,9), each=randInt(12,95)/10, n=randInt(3,12); return G4(tp, T2(`Mua ${m} m vải hết ${D4(Math.round(m*each*10000))} đồng. Mua ${n} m vải như thế hết bao nhiêu tiền?`,`${m} m of cloth costs ${D4(Math.round(m*each*10000))} dong. How much do ${n} m cost?`), opt(D4(Math.round(n*each*10000)), uniq([Math.round(m*each*10000)+n*1000, Math.round(n*each*1000), Math.round((n+1)*each*10000), Math.round(n*m*each*10000)]).filter(x=>x!==Math.round(n*each*10000)).map(D4).slice(0,3)), {ex:T2('Tìm giá tiền 1 m trước.','First find the price of 1 m.')}); }
  if(k===1){ const w=randInt(3,9), d=randInt(2,6), d2=d*pick([2,3]); return G4(tp, T2(`${w*d2/d} người làm xong một công việc trong ${d} ngày. Nếu muốn xong trong ${d2} ngày thì cần bao nhiêu người? (mức làm như nhau)`,`${w*d2/d} people finish a job in ${d} days. How many people are needed to finish it in ${d2} days? (same work rate)`), opt(w, uniq([w*d2/d*2, w*d2/d, w+d, w*2, w+1]).filter(x=>x!==w).slice(0,3)), {ex:T2('Số ngày tăng bao nhiêu lần thì số người giảm bấy nhiêu lần.','More days means proportionally fewer people.')}); }
  const a=randInt(12,40), b=randInt(6,a-2), fence=(a+b)*2; return G4(tp, T2(`Mảnh vườn hình chữ nhật dài ${a} m, rộng ${b} m. Người ta trồng rau trên 50% diện tích. Diện tích trồng rau là:`,`A garden is ${a} m by ${b} m. Vegetables cover 50% of it. That area is:`), uOpt(a*b/2, [a*b, fence, a*b/4, a*b/2+b, fence/2], 'm²')); };
const MATH5 = [g5Read, g5Read, g5Place, g5DecFrac, g5DecFrac, g5Cmp, g5Round, g5AddSub, g5AddSub, g5Mul, g5Mul, g5Div, g5Div, g5Mental, g5Ratio, g5Ratio, g5Percent, g5Percent, g5SumRatio, g5Scale,
  g5AreaUnit, g5VolUnit, g5Tri, g5Trap, g5Circle, g5Circle, g5Box, g5Box, g5TimeOp, g5TimeOp, g5Speed, g5Speed, g5Pie, g5Prob, g5Word, g5Word].map(safe4);
/* TOÁN LỚP 6 (CT 2018): tập hợp, luỹ thừa, thứ tự thực hiện phép tính, dấu hiệu chia hết, số nguyên tố – hợp số – phân tích ra thừa số nguyên tố,
   số nguyên (so sánh, cộng trừ nhân chia, dấu ngoặc), phân số (rút gọn, so sánh, bốn phép tính, hỗn số, phân số của một số), số thập phân – làm tròn – tỉ số phần trăm,
   hình phẳng trong thực tiễn (chu vi, diện tích), đối xứng, điểm – đường thẳng – đoạn thẳng – trung điểm – góc, thống kê, xác suất thực nghiệm. */
const g6Set = () => { const tp=T2('Tập hợp','Sets'), k=rnd(4);
  if(k===0){ const n=randInt(4,9); return G4(tp, T2(`Tập hợp A = {x ∈ ℕ ∣ x < ${n}} có bao nhiêu phần tử?`,`How many elements does A = {x ∈ ℕ ∣ x < ${n}} have?`), opt(n, [n-1, n+1, n-2])); }
  if(k===1){ const xs=asc(distinct(4,()=>randInt(1,12))), y=randInt(1,12), inn=xs.includes(y); return G4(tp, T2(`Cho A = {${xs.join('; ')}}. Khẳng định nào đúng?`,`Let A = {${xs.join('; ')}}. Which is true?`), opt(`${y} ${inn?'∈':'∉'} A`, [`${y} ${inn?'∉':'∈'} A`, `${xs[0]} ∉ A`, `${xs[3]} ∉ A`])); }
  if(k===2){ const a=randInt(2,6), b=a+randInt(3,6); return G4(tp, T2(`Viết tập hợp B = {x ∈ ℕ ∣ ${a} < x ≤ ${b}} bằng cách liệt kê phần tử, số nhỏ nhất của B là:`,`List B = {x ∈ ℕ ∣ ${a} < x ≤ ${b}}. Its smallest element is:`), opt(a+1, [a, b, a-1])); }
  return G4(tp, T2('Kí hiệu ℕ* chỉ tập hợp nào?','What does ℕ* mean?'), opt(T2('Các số tự nhiên khác 0','Natural numbers except 0'), [T2('Các số nguyên âm','Negative integers'), T2('Các số tự nhiên kể cả 0','Natural numbers including 0'), T2('Các phân số','Fractions')])); };
const SUP6 = n => String(n).split('').map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('');
const g6Pow = () => { const tp=T2('Luỹ thừa với số mũ tự nhiên','Powers'), k=rnd(4), a=randInt(2,9);
  if(k===0){ const n=a<=3?randInt(2,5):a<=5?randInt(2,3):2; return G4(tp, `${a}${SUP6(n)} = ?`, opt(a**n, uniq([a*n, a**n+a, a**(n+1), a**n-1, a+n]).filter(x=>x!==a**n).slice(0,3))); }
  const m=randInt(2,6), n=randInt(2,5);
  if(k===1) return G4(tp, `${a}${SUP6(m)} · ${a}${SUP6(n)} = ?`, opt(`${a}${SUP6(m+n)}`, [`${a}${SUP6(m*n)}`, `${a*a}${SUP6(m+n)}`, `${a}${SUP6(Math.abs(m-n)||1)}`]), {ex:T2('Nhân hai luỹ thừa cùng cơ số: giữ cơ số, cộng số mũ.','Same base: keep the base, add the exponents.')});
  if(k===2){ const M=m+n; return G4(tp, `${a}${SUP6(M)} : ${a}${SUP6(n)} = ?`, opt(`${a}${SUP6(m)}`, uniq([`${a}${SUP6(M+n)}`, `1${SUP6(m)}`, `${a}${SUP6(M*n)}`, `${a}${SUP6(m+1)}`]).slice(0,3)), {ex:T2('Chia hai luỹ thừa cùng cơ số: giữ cơ số, trừ số mũ.','Same base: keep the base, subtract the exponents.')}); }
  return G4(tp, T2(`Viết gọn tích ${Array(m).fill(a).join(' · ')} dưới dạng luỹ thừa:`,`Write ${Array(m).fill(a).join(' · ')} as a power:`), opt(`${a}${SUP6(m)}`, [`${m}${SUP6(a)}`, `${a}${SUP6(m+1)}`, `${a*m}`].filter(x=>x!==`${a}${SUP6(m)}`))); };
const g6Order = () => { const tp=T2('Thứ tự thực hiện phép tính','Order of operations'), k=rnd(3), a=randInt(2,9), b=randInt(2,6), c=randInt(2,9), d=randInt(2,5);
  if(k===0){ const r=a+b*b*c; return G4(tp, `${a} + ${b}² · ${c} = ?`, opt(r, uniq([(a+b*b)*c, a+b*2*c, (a+b)**2*c, r+c]).filter(x=>x!==r).slice(0,3))); }
  if(k===1){ const r=d*(a+b)-c; return G4(tp, `${d} · (${a} + ${b}) − ${c} = ?`, opt(r, uniq([d*a+b-c, d*(a+b-c), d*a+b+c, r+d]).filter(x=>x!==r).slice(0,3))); }
  const x=randInt(2,9), r=100-(a*x); if(r<=0) return null; return G4(tp, `{100 − [${a} · (${x+b} − ${b})]} = ?`, opt(r, uniq([100-a*(x+b)+b, 100-a*x-b, a*x, r+a]).filter(v=>v!==r && v>=0).slice(0,3))); };
const g6Div = () => { const tp=T2('Dấu hiệu chia hết','Divisibility rules'), d=pick([2,3,5,9]), k=rnd(3);
  if(k<2){ let ns; for(let g=0;g<50;g++){ ns=distinct(4,()=>randInt(100,9999)); if(ns.filter(x=>x%d===0).length===1) break; ns=null; } if(!ns) return null;
    return G4(tp, T2(`Số nào chia hết cho ${d}?`,`Which number is divisible by ${d}?`), {a:String(ns.find(x=>x%d===0)), opts:ns.map(String)}); }
  const base=randInt(10,99), ok=[0,1,2,3,4,5,6,7,8,9].filter(x=>(base*10+x)%9===0); if(ok.length!==1) return null;
  return G4(tp, T2(`Tìm chữ số * để số ${base}* chia hết cho 9:`,`Find the digit * so that ${base}* is divisible by 9:`), opt(ok[0], uniq([(ok[0]+1)%10, (ok[0]+3)%10, (ok[0]+9-2)%10]).filter(x=>x!==ok[0]))); };
const PRIMES6 = [2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97];
const g6Prime = () => { const tp=T2('Số nguyên tố, hợp số, phân tích ra thừa số nguyên tố','Primes and prime factorisation'), k=rnd(4);
  if(k===0){ const p=pick(PRIMES6.filter(x=>x>10)), cs=distinct(3,()=>{ let c; do{ c=randInt(12,99); }while(PRIMES6.includes(c)); return c; }); if(cs.length<3) return null;
    return G4(tp, T2('Số nào là số nguyên tố?','Which is a prime number?'), {a:String(p), opts:[p,...cs].map(String)}); }
  if(k===1){ const ps=[pick([2,2,3]),pick([2,3,5]),pick([3,5,7])].sort((a,b)=>a-b), n=ps[0]*ps[1]*ps[2]; const f=a=>{ const m={}; a.forEach(x=>m[x]=(m[x]||0)+1); return Object.keys(m).map(x=>m[x]>1?`${x}${SUP6(m[x])}`:x).join(' · '); };
    return G4(tp, T2(`Phân tích ${n} ra thừa số nguyên tố:`,`Write ${n} as a product of primes:`), opt(f(ps), uniq([`${ps[0]} · ${ps[1]*ps[2]}`, `${ps[0]*ps[1]} · ${ps[2]}`, f([ps[0],ps[1],ps[2]+2])]).filter(x=>x!==f(ps)))); }
  if(k===2) return G4(tp, T2('Số nguyên tố nhỏ nhất là số nào?','What is the smallest prime number?'), opt(2, [0, 1, 3]));
  const c=pick([9,15,21,25,27,33,35,49,51,57,91]); return G4(tp, T2(`Số ${c} là số nguyên tố hay hợp số?`,`Is ${c} prime or composite?`), opt(T2('Hợp số','Composite'), [T2('Số nguyên tố','Prime'), T2('Không phải cả hai','Neither')])); };
const g6GcdWord = () => { const tp=T2('Bài toán về ước chung, bội chung','GCD and LCM problems'), k=rnd(2);
  if(k===0){ const g=pick([4,5,6,8,9,12]), a=g*randInt(2,5), b=g*randInt(2,5); if(a===b || gcd(a,b)!==g) return null;
    return G4(tp, T2(`Có ${a} quyển vở và ${b} cái bút chia đều vào các phần quà. Chia được nhiều nhất bao nhiêu phần quà?`,`${a} notebooks and ${b} pens are shared equally into gift packs. What is the largest number of packs?`), opt(g, uniq([g/2, g*2, Math.abs(a-b), 2]).filter(x=>x!==g && Number.isInteger(x) && x>0).slice(0,3)), {ex:T2(`Số phần quà là ƯCLN(${a}, ${b}).`,`The answer is GCD(${a}, ${b}).`)}); }
  const a=pick([4,6,8,10,12]), b=pick([5,9,15,18]), L=lcm(a,b); return G4(tp, T2(`Hai bạn cùng trực nhật hôm nay. Bạn An cứ ${a} ngày trực một lần, bạn Bình cứ ${b} ngày trực một lần. Sau ít nhất bao nhiêu ngày hai bạn lại cùng trực?`,`An is on duty every ${a} days and Binh every ${b} days. Both are on duty today. After how many days will they next be on duty together?`), opt(L, uniq([a*b, a+b, L*2, L/2]).filter(x=>x!==L && Number.isInteger(x)).slice(0,3)), {ex:T2(`Số ngày là BCNN(${a}, ${b}).`,`The answer is LCM(${a}, ${b}).`)}); };
const g6Int = () => { const tp=T2('Số nguyên','Integers'), k=rnd(6), a=randInt(-20,20), b=randInt(-20,20);
  if(k===0){ if(a===b) return null; return G4(tp, `${a} ☐ ${b}`, {a:a>b?'>':'<', opts:['>','<','=']}); }
  if(k===1){ const w=uniq([a+b, b-a, -a-b, a-b+1, a-b-1]).filter(x=>x!==a-b).slice(0,3); if(w.length<3) return null; return G4(tp, `${sgn(a)} − ${sgn(b)} = ?`, opt(a-b, w)); }   // a = b = 0: các đáp án sai trùng nhau → sinh câu khác
  if(k===2){ const q=randInt(-9,9), d=pick([-9,-8,-7,-6,-5,-4,-3,-2,2,3,4,5,6,7,8,9]); if(!q) return null; return G4(tp, `${sgn(q*d)} : ${sgn(d)} = ?`, opt(q, uniq([-q, q+1, q*d, d]).filter(x=>x!==q).slice(0,3))); }
  if(k===3){ const ns=distinct(4,()=>randInt(-15,15)); if(ns.length<4) return null; const s=asc(ns); return G4(tp, T2(`Sắp xếp theo thứ tự tăng dần: ${ns.join('; ')}`,`Put in increasing order: ${ns.join('; ')}`), opt(s.join('; '), uniq([s.slice().reverse().join('; '), ns.slice().sort((x,y)=>Math.abs(x)-Math.abs(y)).join('; '), [s[1],s[0],s[2],s[3]].join('; ')]).filter(x=>x!==s.join('; ')))); }
  if(k===4){ const c=randInt(2,20), d=randInt(2,20); return G4(tp, T2(`Bỏ dấu ngoặc: ${c} − (${d} − x) = ?`,`Remove the brackets: ${c} − (${d} − x) = ?`), opt(`${c} − ${d} + x`, [`${c} − ${d} − x`, `${c} + ${d} − x`, `${c} + ${d} + x`]), {ex:T2('Trước ngoặc có dấu "−": đổi dấu các số hạng trong ngoặc.','A minus before brackets changes every sign inside.')}); }
  const t=randInt(-9,5), dlt=randInt(3,12); return G4(tp, T2(`Buổi sáng nhiệt độ là ${t}°C, buổi trưa tăng thêm ${dlt}°C. Nhiệt độ buổi trưa là:`,`It is ${t}°C in the morning and rises by ${dlt}°C by noon. The noon temperature is:`), opt(`${t+dlt}°C`, uniq([`${t-dlt}°C`, `${dlt-t+1}°C`, `${-(t+dlt)-1}°C`, `${t+dlt+2}°C`]).filter(x=>x!==`${t+dlt}°C`).slice(0,3))); };
const g6Frac = () => { const tp=T2('Phân số','Fractions'), k=rnd(6);
  if(k===0){ const n=randInt(1,6), d=randInt(n+1,9), g=randInt(2,7), s=pick([1,-1]), ans=fr(s*n*g,d*g); return G4(tp, T2(`Rút gọn phân số ${s*n*g}/${d*g}:`,`Simplify ${s*n*g}/${d*g}:`), opt(ans, uniq([fr(-s*n*g,d*g), `${s*n}/${d*g}`, `${s*n*g}/${d}`, fr(s*(n+1),d)]).filter(x=>x!==ans).slice(0,3))); }
  if(k===1){ const b=randInt(2,9), d=randInt(2,9), a=randInt(-8,8), c=randInt(-8,8); if(!a||!c||b===d) return null; const L=a*d, R=c*b; return G4(tp, `${a}/${b} ☐ ${c}/${d}`, {a:L>R?'>':L<R?'<':'=', opts:['>','<','=']}); }
  if(k===2){ const b=randInt(2,8), d=randInt(2,8), a=randInt(-7,7), c=randInt(1,7); if(!a) return null; const ans=fr(a*d-c*b,b*d); return G4(tp, `${a}/${b} − ${c}/${d} = ?`, opt(ans, uniq([fr(a*d+c*b,b*d), fr(a-c,b-d||1), fr(a*c,b*d), fr(a*d-c*b+1,b*d)]).filter(x=>x!==ans).slice(0,3))); }
  if(k===3){ const b=randInt(2,8), d=randInt(2,8), a=randInt(-7,7), c=randInt(-7,7); if(!a||!c) return null; const ans=fr(a*d,b*c); return G4(tp, `${a}/${b} : ${sgn(c)}/${d} = ?`.replace(`${sgn(c)}/${d}`, c<0?`(${c}/${d})`:`${c}/${d}`), opt(ans, uniq([fr(a*c,b*d), fr(b*c,a*d), fr(-a*d,b*c), fr(a*d+1,b*c)]).filter(x=>x!==ans).slice(0,3))); }
  if(k===4){ const w=randInt(1,6), d=randInt(2,7), m=randInt(1,d-1); return G4(tp, T2(`Viết phân số ${w*d+m}/${d} dưới dạng hỗn số:`,`Write ${w*d+m}/${d} as a mixed number:`), opt(`${w} ${m}/${d}`, uniq([`${m} ${w}/${d}`, `${w+1} ${m}/${d}`, `${w} ${d}/${m}`]).filter(x=>x!==`${w} ${m}/${d}`))); }
  const d=pick([3,4,5,6,8]), n=randInt(1,d-1), whole=d*randInt(4,20), part=whole/d*n;
  return Math.random()<0.5 ? G4(tp, T2(`${n}/${d} của ${whole} là:`,`${n}/${d} of ${whole} is:`), opt(part, uniq([whole/d, whole-part, part+n, part+d, whole*n, part*2]).filter(x=>x!==part).slice(0,3)))
    : G4(tp, T2(`Tìm một số biết ${n}/${d} của nó bằng ${part}:`,`${n}/${d} of a number is ${part}. Find the number:`), opt(whole, uniq([part*d, part+d, whole+d, whole*2, whole-d, part*n]).filter(x=>x!==whole && x>0).slice(0,3)), {ex:T2('Lấy giá trị chia cho phân số.','Divide the value by the fraction.')}); };
const g6Dec = () => { const tp=T2('Số thập phân, tỉ số phần trăm','Decimals and percentages'), k=rnd(4);
  if(k===0){ const a=-randInt(11,999)/10, b=randInt(11,999)/10; return G4(tp, `${dec(a)} + ${dec(b)} = ?`.replace(dec(a), `(${dec(a)})`), dOpt6(r3(a+b), [r3(b-a), r3(a-b), r3(a+b+1), r3(-(a+b))])); }
  if(k===1){ const n=randInt(1000,99999)/1000, [f,vi,en]=pick([[10,'hàng phần mười','one decimal place'],[100,'hàng phần trăm','two decimal places'],[1,'hàng đơn vị','the nearest unit']]), r=decK(n,f), lo=decK(n,f,'floor'), hi=decK(n,f,'ceil'); if(lo===hi) return null;   // V0a: làm tròn trên số nguyên
    return G4(tp, T2(`Làm tròn ${dec(n)} đến ${vi}:`,`Round ${dec(n)} to ${en}:`), dOpt6(r, [r===lo?hi:lo, r+1/f, r-1/f, r+2/f])); }
  if(k===2){ const b=pick([20,25,40,50,80]), a=randInt(1,b-1); return G4(tp, T2(`Tỉ số phần trăm của ${a} và ${b} là:`,`${a} as a percentage of ${b} is:`), opt(dec(r3(a*100/b))+'%', uniq([dec(r3(a*10/b))+'%', `${a}%`, dec(r3(b*100/a))+'%', dec(r3(a*100/b+5))+'%']).filter(x=>x!==dec(r3(a*100/b))+'%').slice(0,3))); }
  const price=pick([120,150,200,240,300,450])*1000, p=pick([10,15,20,25,30]); return G4(tp, T2(`Một chiếc áo giá ${D4(price)} đồng, giảm giá ${p}%. Số tiền được giảm là:`,`A shirt costs ${D4(price)} dong and is ${p}% off. The discount is:`), opt(D4(price*p/100), uniq([price-price*p/100, price*p/1000, price*p/10, p*1000]).filter(x=>x!==price*p/100).map(D4).slice(0,3))); };
const dOpt6 = (a, wrongs) => opt(dec(a), uniq(wrongs.map(r3)).filter(x=>x!==a).slice(0,3).map(dec));
const g6Shape = () => { const tp=T2('Hình phẳng trong thực tiễn: chu vi, diện tích','Plane shapes: perimeter and area'), k=rnd(6), a=randInt(4,15), b=randInt(3,12), h=randInt(2,10);
  if(k===0) return G4(tp, T2(`Hình thoi có hai đường chéo dài ${a*2} cm và ${b} cm. Diện tích là:`,`A rhombus has diagonals ${a*2} cm and ${b} cm. Its area is:`), opt(`${a*b} cm²`, uniq([a*2*b, (a*2+b)*2, a*b*4, a*b+b]).filter(x=>x!==a*b).slice(0,3).map(x=>`${x} cm²`)), {ex:T2('S = tích hai đường chéo chia 2','Area = product of diagonals ÷ 2')});
  if(k===1) return G4(tp, T2(`Hình bình hành có cạnh đáy ${a} m, chiều cao tương ứng ${h} m. Diện tích là:`,`A parallelogram has base ${a} m and height ${h} m. Its area is:`), opt(`${a*h} m²`, uniq([a*h/2, (a+h)*2, a*h*2, a+h]).filter(x=>x!==a*h).slice(0,3).map(x=>`${dec(x)} m²`)));
  if(k===2){ const c=randInt(2,a-1); return G4(tp, T2(`Hình thang cân có hai đáy ${a} cm và ${c} cm, chiều cao ${h*2} cm. Diện tích là:`,`An isosceles trapezium has parallel sides ${a} cm and ${c} cm and height ${h*2} cm. Its area is:`), opt(`${(a+c)*h} cm²`, uniq([(a+c)*h*2, a*c*h, (a+c)*h/2, (a+c+h*2)*2]).filter(x=>x!==(a+c)*h).slice(0,3).map(x=>`${dec(x)} cm²`))); }
  if(k===3) return G4(tp, T2(`Lục giác đều có cạnh ${a} cm. Chu vi là:`,`A regular hexagon has side ${a} cm. Its perimeter is:`), opt(`${a*6} cm`, [`${a*5} cm`, `${a*8} cm`, `${a*a} cm`]));
  if(k===4){ const [q,ans,wr]=pick([[T2('Tam giác đều có mấy cạnh bằng nhau?','How many equal sides does an equilateral triangle have?'),'3',['2','1','0']],[T2('Mỗi góc của tam giác đều bằng bao nhiêu độ?','How big is each angle of an equilateral triangle?'),'60°',['90°','45°','120°']],
    [T2('Lục giác đều có mấy đường chéo chính?','How many main diagonals does a regular hexagon have?'),'3',['6','2','9']],[T2('Hai đường chéo của hình chữ nhật có đặc điểm gì?','What is true of the diagonals of a rectangle?'),T2('Bằng nhau và cắt nhau tại trung điểm mỗi đường','Equal and bisect each other'),[T2('Vuông góc với nhau','Perpendicular'),T2('Song song với nhau','Parallel'),T2('Không cắt nhau','Never meet')]],
    [T2('Hai đường chéo của hình thoi có đặc điểm gì?','What is true of the diagonals of a rhombus?'),T2('Vuông góc với nhau','Perpendicular'),[T2('Song song với nhau','Parallel'),T2('Luôn bằng nhau','Always equal'),T2('Không cắt nhau','Never meet')]]]); return G4(tp, q, opt(ans, wr)); }
  return G4(tp, T2(`Mảnh vườn hình chữ nhật dài ${a+b} m, rộng ${b} m. Cần bao nhiêu mét lưới để rào quanh vườn?`,`A garden is ${a+b} m by ${b} m. How many metres of fence go around it?`), opt(`${(a+2*b)*2} m`, uniq([(a+b)*b, a+2*b, (a+2*b)*4, (a+b)*2]).filter(x=>x!==(a+2*b)*2).slice(0,3).map(x=>`${x} m`))); };
const G6_SYM = bank('Hình có trục đối xứng, tâm đối xứng|Line and point symmetry', [
  ['Hình tròn có bao nhiêu trục đối xứng?|How many lines of symmetry does a circle have?','Vô số|Infinitely many',['1','2','4']],
  ['Hình vuông có mấy trục đối xứng?|How many lines of symmetry does a square have?','4',['2','1','0']],
  ['Hình chữ nhật (không phải hình vuông) có mấy trục đối xứng?|How many lines of symmetry does a non-square rectangle have?','2',['4','1','0']],
  ['Tam giác đều có mấy trục đối xứng?|How many lines of symmetry does an equilateral triangle have?','3',['1','2','6']],
  ['Lục giác đều có mấy trục đối xứng?|How many lines of symmetry does a regular hexagon have?','6',['3','4','12']],
  ['Hình nào sau đây KHÔNG có tâm đối xứng?|Which shape has NO centre of symmetry?','Tam giác đều|Equilateral triangle',['Hình bình hành|Parallelogram','Hình tròn|Circle','Hình thoi|Rhombus']],
  ['Tâm đối xứng của hình bình hành là điểm nào?|Where is the centre of symmetry of a parallelogram?','Giao điểm hai đường chéo|Where the diagonals cross',['Một đỉnh của hình|A vertex','Trung điểm một cạnh|The midpoint of a side','Không có|It has none']],
  ['Chữ cái in hoa nào có trục đối xứng?|Which capital letter has a line of symmetry?','A',['F','G','R']],
  ['Chữ cái in hoa nào có tâm đối xứng?|Which capital letter has a centre of symmetry?','S',['A','T','E']],
  ['Hình thang cân có mấy trục đối xứng?|How many lines of symmetry does an isosceles trapezium have?','1',['2','0','4']]]);
const g6Geo = () => { const tp=T2('Điểm, đường thẳng, đoạn thẳng, góc','Points, lines, segments and angles'), k=rnd(6);
  if(k===0){ const ab=randInt(3,12), bc=randInt(2,9); return G4(tp, T2(`Điểm B nằm giữa A và C, AB = ${ab} cm, BC = ${bc} cm. Độ dài AC là:`,`B lies between A and C, AB = ${ab} cm, BC = ${bc} cm. AC is:`), opt(`${ab+bc} cm`, uniq([Math.abs(ab-bc)||1, ab*bc, ab+bc+1]).map(x=>`${x} cm`))); }
  if(k===1){ const m=randInt(2,15); return G4(tp, T2(`M là trung điểm của đoạn thẳng AB, AB = ${m*2} cm. Độ dài AM là:`,`M is the midpoint of AB and AB = ${m*2} cm. AM is:`), opt(`${m} cm`, [`${m*2} cm`, `${m*4} cm`, `${m+2} cm`])); }
  if(k===2){ const n=randInt(3,6), ans=n*(n-1)/2; return G4(tp, T2(`Cho ${n} điểm, trong đó không có ba điểm nào thẳng hàng. Vẽ được bao nhiêu đường thẳng đi qua hai trong các điểm đó?`,`Given ${n} points, no three in a line, how many lines pass through two of them?`), opt(ans, uniq([n, n*(n-1), ans+1, n*2]).filter(x=>x!==ans).slice(0,3))); }
  if(k===3){ const d=pick([15,30,45,60,75,89,90,91,100,120,135,150,179,180]), kind=d<90?T2('Góc nhọn','Acute'):d===90?T2('Góc vuông','Right'):d<180?T2('Góc tù','Obtuse'):T2('Góc bẹt','Straight');
    return G4(tp, T2(`Góc có số đo ${d}° là góc gì?`,`An angle of ${d}° is:`), {a:kind, opts:[T2('Góc nhọn','Acute'),T2('Góc vuông','Right'),T2('Góc tù','Obtuse'),T2('Góc bẹt','Straight')]}); }
  if(k===4) return G4(tp, T2('Qua hai điểm phân biệt A và B vẽ được bao nhiêu đường thẳng?','How many straight lines pass through two different points A and B?'), opt(T2('Đúng một đường thẳng','Exactly one'), [T2('Hai đường thẳng','Two'), T2('Vô số đường thẳng','Infinitely many'), T2('Không có','None')]));
  const h=pick([1,2,3,4,5,6]); return G4(tp, T2(`Lúc ${h} giờ đúng, kim giờ và kim phút tạo thành góc bao nhiêu độ?`,`At exactly ${h} o'clock, what angle do the clock hands make?`), opt(`${h*30}°`, uniq([`${h*15}°`, `${h*60>360?h*20:h*60}°`, `${h*30+30}°`, `${h*10}°`]).filter(x=>x!==`${h*30}°`).slice(0,3))); };
const g6Stat = () => { const tp=T2('Thống kê: bảng số liệu, biểu đồ cột kép','Statistics: tables and double bar charts'), names=LANG==='en'?['Maths','Literature','English','Science']:['Toán','Ngữ văn','Tiếng Anh','KHTN'];
  const A=distinct(4,()=>randInt(3,15)), B=distinct(4,()=>randInt(3,15)); if(A.length<4||B.length<4) return null; const c=['6A','6B'];
  const tbl=`<table class="mtbl"><tr><td>${T2('Môn','Subject')}</td>${names.map(n=>`<td>${n}</td>`).join('')}</tr><tr><td>${c[0]}</td>${A.map(n=>`<td>${n}</td>`).join('')}</tr><tr><td>${c[1]}</td>${B.map(n=>`<td>${n}</td>`).join('')}</tr></table>`;
  const head=T2('Số học sinh thích mỗi môn học của hai lớp','Pupils in two classes who like each subject'), k=rnd(4), i=rnd(4);
  if(k===0) return G4(tp, `${head}${tbl}${T2(`Lớp ${c[0]} có bao nhiêu bạn thích ${names[i]}?`,`How many pupils in ${c[0]} like ${names[i]}?`)}`, opt(A[i], uniq([B[i], A[i]+B[i], A[(i+1)%4], A[(i+2)%4], A[i]+1]).filter(x=>x!==A[i]).slice(0,3)));
  if(k===1) return G4(tp, `${head}${tbl}${T2(`Cả hai lớp có bao nhiêu bạn thích ${names[i]}?`,`How many pupils in both classes like ${names[i]}?`)}`, opt(A[i]+B[i], uniq([A[i], B[i], Math.abs(A[i]-B[i])||1, A[i]+B[i]+1]).filter(x=>x!==A[i]+B[i]).slice(0,3)));
  if(k===2){ const mx=Math.max(...B); return G4(tp, `${head}${tbl}${T2(`Môn nào được lớp ${c[1]} thích nhiều nhất?`,`Which subject is most popular in ${c[1]}?`)}`, {a:names[B.indexOf(mx)], opts:names}); }
  const s=A.reduce((x,y)=>x+y,0); return G4(tp, `${head}${tbl}${T2(`Tổng số lượt chọn của lớp ${c[0]} là:`,`The total number of choices in ${c[0]} is:`)}`, opt(s, uniq([s+1, s-A[0], B.reduce((x,y)=>x+y,0), s+2]).filter(x=>x!==s).slice(0,3))); };
const g6Prob = () => { const tp=T2('Xác suất thực nghiệm','Experimental probability'), n=pick([20,25,40,50,100]), h=randInt(3,n-3), k=rnd(3);
  if(k===0) return G4(tp, T2(`Tung đồng xu ${n} lần, có ${h} lần xuất hiện mặt ngửa. Xác suất thực nghiệm xuất hiện mặt ngửa là:`,`A coin is tossed ${n} times and lands heads ${h} times. The experimental probability of heads is:`), opt(fr(h,n), uniq([fr(n-h,n), fr(h,n-h), '1/2', fr(h+1,n)]).filter(x=>x!==fr(h,n)).slice(0,3)));
  if(k===1) return G4(tp, T2(`Gieo xúc xắc ${n} lần, có ${h} lần ra mặt chẵn. Xác suất thực nghiệm ra mặt lẻ là:`,`A dice is rolled ${n} times and shows an even number ${h} times. The experimental probability of an odd number is:`), opt(fr(n-h,n), uniq([fr(h,n), fr(n-h,h), '1/2', fr(n-h+1,n)]).filter(x=>x!==fr(n-h,n)).slice(0,3)));
  const [q,ans,wr]=pick([[T2('Gieo một con xúc xắc, có bao nhiêu kết quả có thể xảy ra?','Rolling a dice, how many outcomes are possible?'),'6',['2','3','12']],[T2('Tung một đồng xu, tập hợp các kết quả có thể là:','Tossing a coin, the set of possible outcomes is:'),T2('{sấp; ngửa}','{tails; heads}'),[T2('{sấp}','{tails}'),'{1; 2; 3; 4; 5; 6}',T2('{ngửa}','{heads}')]],
    [T2('Sự kiện "gieo xúc xắc được mặt 7 chấm" là sự kiện thế nào?','The event "rolling a 7 on a dice" is:'),T2('Không thể xảy ra','Impossible'),[T2('Chắc chắn xảy ra','Certain'),T2('Có thể xảy ra','Possible'),T2('Xảy ra một nửa số lần','Happens half the time')]]]);
  return G4(tp, q, opt(ans, wr)); };
const MATH6 = [g6Set, g6Pow, g6Pow, g6Order, g6Div, g6Prime, g6Prime, g6GcdWord, g6Int, g6Int, g6Int, g6Frac, g6Frac, g6Frac, g6Dec, g6Dec, g6Shape, g6Shape, G6_SYM, g6Geo, g6Geo, g6Stat, g6Prob].map(safe4);
/* TOÁN LỚP 7 (CT 2018): số hữu tỉ, luỹ thừa của số hữu tỉ, số thực (số vô tỉ, căn bậc hai, giá trị tuyệt đối, làm tròn), góc ở vị trí đặc biệt – hai đường thẳng song song,
   tam giác (góc ngoài, tam giác bằng nhau, tam giác cân), tỉ lệ thức – dãy tỉ số bằng nhau, đại lượng tỉ lệ thuận – tỉ lệ nghịch, biểu thức đại số – đa thức một biến,
   thống kê (biểu đồ quạt, đoạn thẳng), biến cố – xác suất, quan hệ giữa các yếu tố trong tam giác – đường đồng quy, hình hộp chữ nhật – lập phương – lăng trụ đứng. */
const o7 = (a, ws) => { const A=String(a); ws=uniq(ws.map(String)).filter(x=>x!==A).slice(0,3); return ws.length<3 ? null : opt(A, ws); };
const fr7 = (n,m) => n<0 ? `(${n}/${m})` : `${n}/${m}`;
const g7Rat = () => { const tp=T2('Số hữu tỉ: so sánh, nhân, chia, tìm x','Rational numbers: compare, multiply, divide, find x'), k=rnd(5);
  const a=randInt(1,9)*pick([1,-1]), b=randInt(2,9), c=randInt(1,9)*pick([1,-1]), d=randInt(2,9);
  if(k===0){ const fs=[]; for(let g=0;g<60 && fs.length<4;g++){ const n=randInt(1,9)*pick([1,-1]), m=randInt(2,9); if(!fs.some(f=>f[0]*m===n*f[1])) fs.push([n,m]); } if(fs.length<4) return null;
    const big=pick([true,false]), best=fs.reduce((x,y)=> (big ? y[0]/y[1]>x[0]/x[1] : y[0]/y[1]<x[0]/x[1]) ? y : x);
    return G4(tp, big ? T2('Số hữu tỉ nào lớn nhất?','Which rational number is the greatest?') : T2('Số hữu tỉ nào nhỏ nhất?','Which rational number is the smallest?'), {a:fr(best[0],best[1]), opts:fs.map(f=>fr(f[0],f[1]))}); }
  if(k>0 && (gcd(Math.abs(a),b)!==1 || gcd(Math.abs(c),d)!==1)) return null;   // chỉ dùng phân số tối giản
  if(k===1) return G4(tp, `${fr7(a,b)} · ${fr7(c,d)} = ?`, o7(fr(a*c,b*d), [fr(a*d,b*c), fr(-a*c,b*d), fr(a*c+1,b*d), fr(a+c,b+d)]));
  if(k===2) return G4(tp, `${fr7(a,b)} : ${fr7(c,d)} = ?`, o7(fr(a*d,b*c), [fr(a*c,b*d), fr(-a*d,b*c), fr(b*c,a*d), fr(a*d+1,b*c)]), {ex:T2('Chia cho một số hữu tỉ là nhân với số nghịch đảo của nó.','Dividing by a rational number means multiplying by its reciprocal.')});
  if(k===3) return G4(tp, `x + ${fr7(a,b)} = ${c}/${d}  ⇒  x = ?`, o7(fr(c*b-a*d,b*d), [fr(c*b+a*d,b*d), fr(c-a,d+b), fr(a*d-c*b,b*d), fr(c*b-a*d+1,b*d)]), {ex:T2('Chuyển vế thì đổi dấu.','Change the sign when moving a term across.')});
  return G4(tp, T2(`Số đối của ${a}/${b} là:`,`The opposite of ${a}/${b} is:`), o7(fr(-a,b), [fr(a,b), fr(b,a), fr(-b,a)])); };
const g7Pow = () => { const tp=T2('Luỹ thừa của số hữu tỉ','Powers of rational numbers'), k=rnd(5), m=randInt(2,5), n=randInt(2,5);
  if(k===0){ const a=randInt(1,4)*pick([1,-1]), b=randInt(2,5), e=randInt(2,3); if(gcd(Math.abs(a),b)!==1) return null;
    return G4(tp, `(${a}/${b})${SUP6(e)} = ?`, o7(fr(a**e,b**e), [fr(a*e,b*e), fr(a**e,b), fr(a,b**e), fr(-(a**e),b**e)])); }
  if(k===1) return G4(tp, `(x${SUP6(m)})${SUP6(n)} = ?`, o7(`x${SUP6(m*n)}`, [`x${SUP6(m+n)}`, `x${SUP6(m*n+1)}`, `x${SUP6(m*n-1)}`, `x${SUP6(m*n*2)}`]), {ex:T2('Luỹ thừa của luỹ thừa: giữ cơ số, nhân hai số mũ.','Power of a power: keep the base, multiply the exponents.')});
  if(k===2){ const a=randInt(2,5), e=randInt(2,4), r=(-a)**e; return G4(tp, `(−${a})${SUP6(e)} = ?`, o7(r, [-r, a*e, -a*e])); }
  if(k===3){ const M=m+n; return G4(tp, `x${SUP6(M)} : x${SUP6(n)} = ?`, o7(`x${SUP6(m)}`, [`x${SUP6(M+n)}`, `x${SUP6(M*n)}`, `x${SUP6(m+1)}`])); }
  const a=randInt(2,9); return G4(tp, `${a}⁰ = ?`, o7(1, [0, a, 10*a])); };
const g7Real = () => { const tp=T2('Số thực: số vô tỉ, căn bậc hai, giá trị tuyệt đối, làm tròn','Real numbers: irrationals, square roots, absolute value, rounding'), k=rnd(5);
  if(k===0) return G4(tp, T2('Số nào là số vô tỉ?','Which number is irrational?'), o7(pick(['√2','√3','√5','√7','π']), shuffle(['√4','√9','√16',dec(0.5),'1/3','−7',dec(2.25)]).slice(0,3)));
  if(k===1){ const n=randInt(2,30); return G4(tp, `∣−${n}∣ = ?`, o7(n, [`−${n}`, 0, n+1])); }
  if(k===2){ const x=randInt(1000,99999)/1000, p=pick([1,2]), f=10**p; if(Math.round(x*1000)%10===0) return null; const ans=r3(decK(x,f));   // V0a: 72,835 → 72,84 (trước đây ra 72,83)
    const ws=uniq([decK(x,f,'floor'), decK(x,f,'ceil'), decK(x,p===1?100:10), ans+1/f, ans-1/f].map(r3)).filter(v=>v!==ans && v>0).map(dec);
    return G4(tp, T2(`Làm tròn số ${dec(x)} đến hàng phần ${p===1?'mười':'trăm'}:`,`Round ${dec(x)} to the nearest ${p===1?'tenth':'hundredth'}:`), o7(dec(ans), ws)); }
  if(k===3){ let a; do{ a=randInt(2,99); }while(Number.isInteger(Math.sqrt(a))); const n=Math.floor(Math.sqrt(a)), w=T2('và','and');
    return G4(tp, T2(`√${a} nằm giữa hai số nguyên liên tiếp nào?`,`√${a} lies between which two consecutive integers?`), o7(`${n} ${w} ${n+1}`, [`${n-1} ${w} ${n}`, `${n+1} ${w} ${n+2}`, `${n+2} ${w} ${n+3}`])); }
  const [q,ans,wr]=pick([[T2('Phân số 1/3 viết dưới dạng số thập phân là:','1/3 written as a decimal is:'), T2('0,(3)','0.(3)'), [T2('0,3','0.3'), T2('0,33','0.33'), T2('3,0','3.0')]],
    [T2('Số thập phân vô hạn không tuần hoàn là số gì?','A non-terminating, non-repeating decimal is…'), T2('Số vô tỉ','An irrational number'), [T2('Số hữu tỉ','A rational number'), T2('Số nguyên','An integer'), T2('Số tự nhiên','A natural number')]],
    [T2('Tập hợp các số thực kí hiệu là:','The set of real numbers is written:'), 'ℝ', ['ℚ','ℤ','ℕ']],
    [T2('Căn bậc hai số học của 0,25 là:','The arithmetic square root of 0.25 is:'), dec(0.5), [dec(0.05), dec(5), dec(0.125)]],
    [T2('Số nào có căn bậc hai số học bằng 7?','Which number has arithmetic square root 7?'), '49', ['14','√7','−49']]]);
  return G4(tp, q, o7(ans, wr)); };
const g7Angle = () => { const tp=T2('Góc ở vị trí đặc biệt, hai đường thẳng song song','Special angle pairs and parallel lines'), k=rnd(6), a=randInt(25,155), D=v=>v+'°';
  if(k===0) return G4(tp, T2(`Hai góc đối đỉnh, một góc bằng ${a}°. Góc còn lại bằng:`,`Two vertical angles: one is ${a}°. The other is:`), o7(D(a), [180-a, a+10, Math.abs(90-a)||45].map(D)));
  if(k===1) return G4(tp, T2(`Hai góc kề bù, một góc bằng ${a}°. Góc còn lại bằng:`,`Two adjacent supplementary angles: one is ${a}°. The other is:`), o7(D(180-a), [a, Math.abs(90-a)||45, 360-a].map(D)));
  if(k===2){ const e=a-a%2; return G4(tp, T2(`Góc xOy bằng ${e}°, Oz là tia phân giác của góc xOy. Góc xOz bằng:`,`Angle xOy is ${e}° and Oz bisects it. Angle xOz is:`), o7(D(e/2), [e, 2*e, 180-e].map(D))); }
  if(k===3) return G4(tp, T2(`Đường thẳng c cắt hai đường thẳng song song a và b. Một góc so le trong bằng ${a}°. Góc so le trong còn lại bằng:`,`Line c crosses parallel lines a and b. One alternate interior angle is ${a}°. The other one is:`), o7(D(a), [180-a, 90, a+20].map(D)));
  if(k===4) return G4(tp, T2(`Đường thẳng c cắt hai đường thẳng song song a và b. Một góc trong cùng phía bằng ${a}°. Góc trong cùng phía còn lại bằng:`,`Line c crosses parallel lines a and b. One co-interior angle is ${a}°. The other one is:`), o7(D(180-a), [a, 90, 360-a].map(D)), {ex:T2('Hai góc trong cùng phía bù nhau.','Co-interior angles add up to 180°.')});
  const [q,ans,wr]=pick([[T2('Qua một điểm nằm ngoài một đường thẳng, có bao nhiêu đường thẳng song song với đường thẳng đó?','Through a point not on a line, how many lines are parallel to that line?'), T2('Chỉ một đường thẳng','Exactly one'), [T2('Không có','None'), T2('Hai đường thẳng','Two'), T2('Vô số','Infinitely many')]],
    [T2('Hai đường thẳng phân biệt cùng vuông góc với đường thẳng thứ ba thì:','Two different lines perpendicular to a third line are:'), T2('Song song với nhau','Parallel to each other'), [T2('Vuông góc với nhau','Perpendicular to each other'), T2('Cắt nhau tại một điểm','Crossing at one point'), T2('Trùng nhau','The same line')]],
    [T2('Hai góc đối đỉnh thì:','Vertical angles are:'), T2('Bằng nhau','Equal'), [T2('Bù nhau','Supplementary'), T2('Phụ nhau','Complementary'), T2('Kề nhau','Adjacent')]],
    [T2('Nếu một đường thẳng cắt hai đường thẳng và tạo ra một cặp góc đồng vị bằng nhau thì hai đường thẳng đó:','If a line crosses two lines and a pair of corresponding angles are equal, the two lines are:'), T2('Song song','Parallel'), [T2('Vuông góc','Perpendicular'), T2('Trùng nhau','The same line'), T2('Cắt nhau','Intersecting')]]]);
  return G4(tp, q, o7(ans, wr)); };
const g7Tri = () => { const tp=T2('Tam giác: góc ngoài, tam giác bằng nhau, tam giác cân','Triangles: exterior angles, congruence, isosceles triangles'), k=rnd(4), D=v=>v+'°';
  if(k===0){ const A=randInt(30,80), B=randInt(20,70); return G4(tp, T2(`Tam giác ABC có Â = ${A}°, B̂ = ${B}°. Góc ngoài tại đỉnh C bằng:`,`Triangle ABC has A = ${A}° and B = ${B}°. The exterior angle at C is:`), o7(D(A+B), [180-A-B, A, 180-A, B].map(D)), {ex:T2('Góc ngoài bằng tổng hai góc trong không kề với nó.','An exterior angle equals the sum of the two opposite interior angles.')}); }
  if(k===1){ const v=2*randInt(10,70); return G4(tp, T2(`Tam giác ABC cân tại A có Â = ${v}°. Góc B bằng:`,`Triangle ABC is isosceles at A with A = ${v}°. Angle B is:`), o7(D((180-v)/2), [180-v, v, (180-v)/2+10].map(D))); }
  if(k===2){ const b=randInt(30,80); return G4(tp, T2(`Tam giác ABC cân tại A có B̂ = ${b}°. Góc A bằng:`,`Triangle ABC is isosceles at A with B = ${b}°. Angle A is:`), o7(D(180-2*b), [b, 180-b, Math.abs(90-b)||45, 2*b].map(D))); }
  const [q,ans,wr]=pick([[T2('Hai tam giác có ba cạnh tương ứng bằng nhau thì bằng nhau theo trường hợp nào?','Two triangles with three pairs of equal sides are congruent by:'), 'c.c.c (SSS)', ['c.g.c (SAS)','g.c.g (ASA)',T2('Không bằng nhau','They are not congruent')]],
    [T2('Hai tam giác có hai cạnh và góc xen giữa tương ứng bằng nhau thì bằng nhau theo trường hợp nào?','Two triangles with two sides and the included angle equal are congruent by:'), 'c.g.c (SAS)', ['c.c.c (SSS)','g.c.g (ASA)',T2('Không bằng nhau','They are not congruent')]],
    [T2('Hai tam giác có một cạnh và hai góc kề tương ứng bằng nhau thì bằng nhau theo trường hợp nào?','Two triangles with one side and its two adjacent angles equal are congruent by:'), 'g.c.g (ASA)', ['c.c.c (SSS)','c.g.c (SAS)',T2('Không bằng nhau','They are not congruent')]],
    [T2('Mỗi góc của tam giác đều bằng:','Each angle of an equilateral triangle is:'), '60°', ['90°','45°','30°']],
    [T2('Mỗi góc nhọn của tam giác vuông cân bằng:','Each acute angle of a right isosceles triangle is:'), '45°', ['60°','30°','90°']],
    [T2('Biết △ABC = △DEF. Cạnh AB bằng cạnh nào?','Given △ABC = △DEF, side AB equals which side?'), 'DE', ['EF','DF','BC']],
    [T2('Biết △ABC = △MNP. Góc B bằng góc nào?','Given △ABC = △MNP, angle B equals which angle?'), T2('Góc N','Angle N'), [T2('Góc M','Angle M'), T2('Góc P','Angle P'), T2('Góc A','Angle A')]]]);
  return G4(tp, q, o7(ans, wr)); };
const g7Ratio = () => { const tp=T2('Tỉ lệ thức, dãy tỉ số bằng nhau','Proportions and equal ratios'), k=rnd(4), [a,b]=distinct(2,()=>randInt(2,9)), t=randInt(2,9);
  if(k===0){ const S=(a+b)*t; return G4(tp, T2(`Biết x/${a} = y/${b} và x + y = ${S}. Khi đó x = ?`,`Given x/${a} = y/${b} and x + y = ${S}, find x.`), o7(a*t, [b*t, t, S-a, a*t+a]), {ex:`x/${a} = y/${b} = (x + y)/(${a} + ${b}) = ${t}`}); }
  if(k===1){ const A=Math.max(a,b), B=Math.min(a,b), Dd=(A-B)*t; return G4(tp, T2(`Biết x/${A} = y/${B} và x − y = ${Dd}. Khi đó x = ?`,`Given x/${A} = y/${B} and x − y = ${Dd}, find x.`), o7(A*t, [B*t, t, Dd+A, A*t+A]), {ex:`x/${A} = y/${B} = (x − y)/(${A} − ${B}) = ${t}`}); }
  if(k===2){ const m=randInt(2,4), r=a*m, s=b*m; return G4(tp, T2(`Từ đẳng thức ${a} · ${s} = ${b} · ${r}, ta lập được tỉ lệ thức nào?`,`From ${a} · ${s} = ${b} · ${r}, which proportion follows?`), o7(`${a}/${b} = ${r}/${s}`, [`${a}/${s} = ${r}/${b}`, `${a}/${r} = ${s}/${b}`, `${b}/${a} = ${r}/${s}`])); }
  const [p,q,r]=pick([[2,3,5],[1,2,3],[3,4,5],[2,3,4],[1,3,4]]), S=(p+q+r)*t;
  return G4(tp, T2(`Chia số ${S} thành ba phần tỉ lệ với ${p}; ${q}; ${r}. Phần lớn nhất là:`,`Divide ${S} into three parts in the ratio ${p} : ${q} : ${r}. The largest part is:`), o7(r*t, [p*t, q*t, S/3 === Math.floor(S/3) ? S/3 : r*t+t, r*t+r])); };
const g7Prop = () => { const tp=T2('Đại lượng tỉ lệ thuận, tỉ lệ nghịch','Direct and inverse proportion'), k=rnd(5);
  if(k===0){ const c=randInt(2,9), [x1,x2]=distinct(2,()=>randInt(2,9)), y1=c*x1; return G4(tp, T2(`y tỉ lệ thuận với x. Khi x = ${x1} thì y = ${y1}. Khi x = ${x2} thì y = ?`,`y is directly proportional to x. When x = ${x1}, y = ${y1}. When x = ${x2}, y = ?`), o7(c*x2, [y1+x2, c*x2+c, y1*x2, y1+x2-x1]), {ex:T2(`Hệ số tỉ lệ k = ${y1} : ${x1} = ${c}.`,`The constant is k = ${y1} ÷ ${x1} = ${c}.`)}); }
  if(k===1){ const [x1,x2]=distinct(2,()=>randInt(2,9)), m=randInt(1,5), y1=x2*m, y2=x1*m; return G4(tp, T2(`y tỉ lệ nghịch với x. Khi x = ${x1} thì y = ${y1}. Khi x = ${x2} thì y = ?`,`y is inversely proportional to x. When x = ${x1}, y = ${y1}. When x = ${x2}, y = ?`), o7(y2, [y1, y1*x2, x1*y1, y2+x2]), {ex:T2(`Tích x · y không đổi: ${x1} · ${y1} = ${x1*y1}.`,`The product x · y stays the same: ${x1} · ${y1} = ${x1*y1}.`)}); }
  if(k===2){ const l=randInt(2,5), per=randInt(8,15), n=randInt(6,12); if(n===l) return null; return G4(tp, T2(`Cứ ${l} lít xăng thì xe máy đi được ${l*per} km. Với ${n} lít xăng, xe đi được bao nhiêu ki-lô-mét?`,`A motorbike travels ${l*per} km on ${l} litres of petrol. How far does it go on ${n} litres?`), o7(`${n*per} km`, [`${l*per+n} km`, `${n*per+per} km`, `${n*l} km`, `${l*per*n} km`])); }
  if(k===3){ const [w1,w2]=pick([[4,6],[6,4],[3,6],[6,3],[5,10],[10,5],[8,12],[12,8],[4,8],[8,4],[6,9],[9,6]]), d2=randInt(2,6), tot=w2*d2*(w1/gcd(w1,w2)), d1=tot/w1, ans=tot/w2;
    return G4(tp, T2(`${w1} công nhân làm xong một việc trong ${d1} ngày. Hỏi ${w2} công nhân (năng suất như nhau) làm xong việc đó trong mấy ngày?`,`${w1} workers finish a job in ${d1} days. How many days do ${w2} workers (same rate) need?`), o7(ans, [d1, d1+w2-w1 > 0 ? d1+w2-w1 : d1+1, tot, ans+1, ans+2]), {ex:T2('Số công nhân và số ngày là hai đại lượng tỉ lệ nghịch.','Workers and days are inversely proportional.')}); }
  const c=randInt(2,9); return G4(tp, T2(`y tỉ lệ thuận với x theo hệ số tỉ lệ ${c}. Vậy x tỉ lệ thuận với y theo hệ số tỉ lệ nào?`,`y is directly proportional to x with constant ${c}. What is the constant for x in terms of y?`), o7(`1/${c}`, [c, -c, c*c])); };
const lin7 = (p,q) => `${p}x ${q<0?'−':'+'} ${Math.abs(q)}`;
const g7Expr = () => { const tp=T2('Biểu thức đại số, đa thức một biến','Algebraic expressions and polynomials in one variable'), k=rnd(6), a=randInt(2,5), b=randInt(1,6)*pick([1,-1]), c=randInt(1,9)*pick([1,-1]);
  if(k===0){ const v=pick([-3,-2,-1,1,2,3]), r=a*v*v+b*v+c; return G4(tp, T2(`Giá trị của biểu thức ${a}x² ${b<0?'−':'+'} ${Math.abs(b)}x ${c<0?'−':'+'} ${Math.abs(c)} tại x = ${v} là:`,`The value of ${a}x² ${b<0?'−':'+'} ${Math.abs(b)}x ${c<0?'−':'+'} ${Math.abs(c)} at x = ${v} is:`), o7(r, [a*v*2+b*v+c, a*v*v-b*v+c, a*v*v+b*v-c, r+1, r-2])); }
  if(k===1){ const n=randInt(3,6), m=randInt(2,n-1), B=Math.abs(b)+1; return G4(tp, T2(`Bậc của đa thức ${a}x${SUP6(n)} − ${B}x${SUP6(m)} + ${Math.abs(c)} là:`,`The degree of ${a}x${SUP6(n)} − ${B}x${SUP6(m)} + ${Math.abs(c)} is:`), o7(n, [m, n+m, n+1, 0, a].filter(x=>x!==n))); }
  if(k===2){ const p=randInt(2,9), q=randInt(2,9), s=randInt(1,p+q-2), r=p+q-s; return G4(tp, T2(`Thu gọn: ${p}x + ${q}x − ${s}x = ?`,`Simplify: ${p}x + ${q}x − ${s}x = ?`), o7(`${r}x`, [`${p+q+s}x`, `${r}x³`, `${p*q}x`, `${r+1}x`])); }
  if(k===3){ const p=randInt(2,9), q=randInt(1,9), s=randInt(2,9), u=randInt(1,9); if(q===u || p===s) return null; return G4(tp, `(${lin7(p,q)}) + (${lin7(s,-u)}) = ?`, o7(lin7(p+s,q-u), [lin7(p+s,q+u), lin7(p*s,q-u), lin7(p+s,u-q), lin7(p-s,q-u)])); }
  if(k===4){ const p=randInt(2,6), q=randInt(2,6), s=randInt(2,9); return G4(tp, `${p}x · (${q}x + ${s}) = ?`, o7(`${p*q}x² + ${p*s}x`, [`${p*q}x² + ${s}x`, `${p+q}x² + ${p*s}x`, `${p*q}x + ${p*s}`, `${p*q}x² + ${p+s}x`])); }
  const r=randInt(1,8)*pick([1,-1]); return G4(tp, T2(`Nghiệm của đa thức P(x) = ${lin7(a,-a*r)} là:`,`The root of P(x) = ${lin7(a,-a*r)} is:`), o7(`x = ${r}`, [`x = ${-r}`, `x = ${r+1}`, `x = ${-a*r}`, `x = ${r-1}`]), {ex:T2('Nghiệm là giá trị của x làm đa thức bằng 0.','A root is the value of x that makes the polynomial 0.')}); };
const g7Stat = () => { const tp=T2('Thống kê: biểu đồ hình quạt tròn, biểu đồ đoạn thẳng','Statistics: pie charts and line graphs'), k=rnd(4);
  if(k===0){ const N=pick([40,60,80,120,200,400]), p=pick([10,15,20,25,30,35,40,45]), r=N*p/100; if(!Number.isInteger(r)) return null; const [vi,en]=pick([['bóng đá','football'],['cầu lông','badminton'],['bơi lội','swimming'],['đọc sách','reading']]);
    return G4(tp, T2(`Biểu đồ hình quạt tròn cho biết ${p}% trong số ${N} học sinh khối 7 thích ${vi}. Số học sinh thích ${vi} là:`,`A pie chart shows that ${p}% of ${N} grade 7 pupils like ${en}. How many pupils is that?`), o7(r, [p, N-r, r*2, r+5, r+10])); }
  if(k===1){ const x=pick([20,25,30,35,40]), y=pick([15,20,25,30]); return G4(tp, T2(`Biểu đồ hình quạt tròn có ba phần: Giỏi ${x}%, Khá ${y}%, còn lại là Đạt. Phần Đạt chiếm:`,`A pie chart has three parts: Excellent ${x}%, Good ${y}%, and the rest is Pass. Pass takes up:`), o7(`${100-x-y}%`, [`${x+y}%`, `${100-x}%`, `${100-y}%`, `${90-x-y}%`])); }
  if(k===2){ const vals=distinct(4,()=>randInt(20,95)), names=T2('Quý I,Quý II,Quý III,Quý IV','Quarter 1,Quarter 2,Quarter 3,Quarter 4').split(','), hi=pick([true,false]), best=hi?Math.max(...vals):Math.min(...vals); if(vals.length<4) return null;
    return G4(tp, T2(`Biểu đồ đoạn thẳng ghi doanh thu bốn quý (triệu đồng) lần lượt là ${vals.join('; ')}. Quý nào có doanh thu ${hi?'cao':'thấp'} nhất?`,`A line graph shows sales for four quarters (million dong): ${vals.join('; ')}. Which quarter has the ${hi?'highest':'lowest'} sales?`), {a:names[vals.indexOf(best)], opts:names}); }
  const [q,ans,wr]=pick([[T2('Muốn biểu diễn sự thay đổi nhiệt độ theo thời gian trong ngày, nên dùng biểu đồ nào?','Which chart best shows how temperature changes during the day?'), T2('Biểu đồ đoạn thẳng','A line graph'), [T2('Biểu đồ hình quạt tròn','A pie chart'), T2('Biểu đồ tranh','A pictogram'), T2('Không cần biểu đồ','No chart needed')]],
    [T2('Muốn biểu diễn tỉ lệ phần trăm các phần so với toàn thể, nên dùng biểu đồ nào?','Which chart best shows parts of a whole as percentages?'), T2('Biểu đồ hình quạt tròn','A pie chart'), [T2('Biểu đồ đoạn thẳng','A line graph'), T2('Trục số','A number line'), T2('Bảng cửu chương','A times table')]],
    [T2('Trong biểu đồ hình quạt tròn, cả hình tròn biểu diễn bao nhiêu phần trăm?','In a pie chart, the whole circle stands for what percentage?'), '100%', ['50%','360%','10%']],
    [T2('Dữ liệu nào là dữ liệu định lượng (số liệu)?','Which is quantitative (numerical) data?'), T2('Chiều cao của các bạn trong lớp','The heights of pupils in a class'), [T2('Màu sắc yêu thích','Favourite colours'), T2('Tên các môn thể thao','Names of sports'), T2('Xếp loại: tốt, khá, đạt','Ratings: excellent, good, pass')]],
    [T2('Kết quả thống kê tỉ lệ học sinh thích các môn: 40%, 35%, 45%. Điểm nào không hợp lí?','A survey of favourite subjects gives 40%, 35% and 45%. What is wrong?'), T2('Tổng vượt quá 100%','The total is over 100%'), [T2('Các số quá nhỏ','The numbers are too small'), T2('Không có gì sai','Nothing is wrong'), T2('Thiếu đơn vị mét','The unit metre is missing')]]]);
  return G4(tp, q, o7(ans, wr)); };
const g7Prob = () => { const tp=T2('Biến cố và xác suất của biến cố','Events and probability'), k=rnd(4);
  if(k===0){ const r=randInt(1,6), b=randInt(1,6), g=randInt(1,6), n=r+b+g; return G4(tp, T2(`Hộp có ${r} bi đỏ, ${b} bi xanh, ${g} bi vàng cùng kích thước. Lấy ngẫu nhiên một viên. Xác suất lấy được bi đỏ là:`,`A box holds ${r} red, ${b} blue and ${g} yellow marbles of the same size. One is taken at random. The probability it is red is:`), o7(fr(r,n), [fr(b,n), fr(b+g,n), fr(g,n), fr(1,3), fr(r+1,n+1)])); }
  if(k===1){ const [vi,en,ans]=pick([['số chấm là số chẵn','an even number','1/2'],['số chấm lớn hơn 4','a number greater than 4','1/3'],['mặt 6 chấm','a six','1/6'],['số chấm nhỏ hơn 7','a number less than 7','1'],['mặt 7 chấm','a seven','0'],['số chấm là số nguyên tố','a prime number','1/2'],['số chấm chia hết cho 3','a multiple of 3','1/3'],['số chấm lớn hơn 1','a number greater than 1','5/6']]);
    return G4(tp, T2(`Gieo một con xúc xắc cân đối. Xác suất của biến cố "xuất hiện ${vi}" là:`,`A fair dice is rolled. The probability of getting ${en} is:`), o7(ans, shuffle(['0','1','1/2','1/3','1/6','2/3','5/6']))); }
  if(k===2){ const n=pick([5,8,10,12,20]), w=randInt(1,n); return G4(tp, T2(`Có ${n} thẻ ghi các số từ 1 đến ${n}. Rút ngẫu nhiên một thẻ. Xác suất rút được thẻ ghi số ${w} là:`,`Cards are numbered 1 to ${n}. One is drawn at random. The probability of drawing the card with the number ${w} is:`), o7(`1/${n}`, [`1/${n-1}`, `${n-1}/${n}`, '1/2', `1/${n+1}`])); }
  const [q,ans,wr]=pick([[T2('Xác suất của biến cố chắc chắn bằng:','The probability of a certain event is:'), '1', ['0','1/2','100']],
    [T2('Xác suất của biến cố không thể bằng:','The probability of an impossible event is:'), '0', ['1','1/2','−1']],
    [T2('Tung một đồng xu cân đối. Xác suất xuất hiện mặt sấp là:','A fair coin is tossed. The probability of tails is:'), '1/2', ['1','0','1/4']],
    [T2('Biến cố "Ngày mai Mặt Trời mọc ở đằng đông" là biến cố gì?','The event "The Sun rises in the east tomorrow" is:'), T2('Biến cố chắc chắn','A certain event'), [T2('Biến cố không thể','An impossible event'), T2('Biến cố ngẫu nhiên','A random event'), T2('Không phải biến cố','Not an event')]],
    [T2('Biến cố "Gieo xúc xắc được mặt 3 chấm" là biến cố gì?','The event "rolling a three on a dice" is:'), T2('Biến cố ngẫu nhiên','A random event'), [T2('Biến cố chắc chắn','A certain event'), T2('Biến cố không thể','An impossible event'), T2('Không phải biến cố','Not an event')]]]);
  return G4(tp, q, o7(ans, wr)); };
const g7TriRel = () => { const tp=T2('Quan hệ giữa các yếu tố trong tam giác, các đường đồng quy','Relations in a triangle and concurrent lines'), k=rnd(5);
  if(k===0){ const a=randInt(3,9), b=randInt(3,9), c=randInt(Math.abs(a-b)+1, a+b-1), p=randInt(2,6), q=randInt(2,6), p2=randInt(2,5), q2=randInt(2,5), s=randInt(3,7), f=x=>x.join(' cm, ')+' cm';
    return G4(tp, T2('Bộ ba nào có thể là độ dài ba cạnh của một tam giác?','Which three lengths can be the sides of a triangle?'), o7(f([a,b,c]), [f([p,q,p+q]), f([p2,q2,p2+q2+2]), f([2,s,s+3])]), {ex:T2('Trong tam giác, mỗi cạnh nhỏ hơn tổng hai cạnh còn lại.','Each side of a triangle is shorter than the sum of the other two.')}); }
  if(k===1){ const [x,y,z]=shuffle(distinct(3,()=>randInt(3,15))), mx=Math.max(x,y,z), A=T2('Góc A','Angle A'), B=T2('Góc B','Angle B'), C=T2('Góc C','Angle C'); if(z===undefined) return null;
    return G4(tp, T2(`Tam giác ABC có AB = ${x} cm, BC = ${y} cm, CA = ${z} cm. Góc lớn nhất là:`,`Triangle ABC has AB = ${x} cm, BC = ${y} cm, CA = ${z} cm. The largest angle is:`), o7(mx===x?C:mx===y?A:B, [A,B,C,T2('Ba góc bằng nhau','All three are equal')]), {ex:T2('Góc đối diện với cạnh lớn hơn là góc lớn hơn.','The larger angle is opposite the longer side.')}); }
  if(k===2){ const t=randInt(1,6); return G4(tp, T2(`G là trọng tâm tam giác ABC, AM là đường trung tuyến dài ${6*t} cm. Độ dài AG là:`,`G is the centroid of triangle ABC and median AM is ${6*t} cm long. AG is:`), o7(`${4*t} cm`, [`${2*t} cm`, `${3*t} cm`, `${6*t} cm`]), {ex:'AG = 2/3 AM'}); }
  if(k===3){ const A=randInt(30,80), B=randInt(30,80), C=180-A-B; if(new Set([A,B,C]).size<3) return null; const mx=Math.max(A,B,C);
    return G4(tp, T2(`Tam giác ABC có Â = ${A}°, B̂ = ${B}°. Cạnh lớn nhất là:`,`Triangle ABC has A = ${A}° and B = ${B}°. The longest side is:`), o7(mx===A?'BC':mx===B?'AC':'AB', ['BC','AC','AB',T2('Ba cạnh bằng nhau','All three are equal')])); }
  const [q,ans,wr]=pick([[T2('Ba đường trung tuyến của tam giác cắt nhau tại điểm gọi là gì?','The three medians of a triangle meet at the:'), T2('Trọng tâm','Centroid'), [T2('Trực tâm','Orthocentre'), T2('Tâm đường tròn ngoại tiếp','Circumcentre'), T2('Trung điểm','Midpoint')]],
    [T2('Ba đường cao của tam giác cắt nhau tại điểm gọi là gì?','The three altitudes of a triangle meet at the:'), T2('Trực tâm','Orthocentre'), [T2('Trọng tâm','Centroid'), T2('Trung điểm','Midpoint'), T2('Đỉnh','Vertex')]],
    [T2('Giao điểm ba đường phân giác của tam giác có tính chất gì?','The point where the three angle bisectors meet is:'), T2('Cách đều ba cạnh','Equally far from the three sides'), [T2('Cách đều ba đỉnh','Equally far from the three vertices'), T2('Nằm ngoài tam giác','Outside the triangle'), T2('Trùng với một đỉnh','At a vertex')]],
    [T2('Giao điểm ba đường trung trực của tam giác có tính chất gì?','The point where the three perpendicular bisectors meet is:'), T2('Cách đều ba đỉnh','Equally far from the three vertices'), [T2('Cách đều ba cạnh','Equally far from the three sides'), T2('Luôn nằm trên một cạnh','Always on a side'), T2('Trùng với trọng tâm','Always the centroid')]],
    [T2('Từ một điểm ngoài đường thẳng kẻ đường vuông góc và các đường xiên đến đường thẳng đó. Đoạn nào ngắn nhất?','From a point outside a line, draw the perpendicular and some slanted segments to the line. Which is shortest?'), T2('Đường vuông góc','The perpendicular'), [T2('Đường xiên dài nhất','The longest slanted segment'), T2('Các đoạn bằng nhau','They are all equal'), T2('Đường xiên bất kì','Any slanted segment')]],
    [T2('Điểm nằm trên đường trung trực của đoạn thẳng AB thì:','A point on the perpendicular bisector of AB is:'), T2('Cách đều hai điểm A và B','Equally far from A and B'), [T2('Gần A hơn B','Closer to A'), T2('Gần B hơn A','Closer to B'), T2('Trùng với A','At A')]]]);
  return G4(tp, q, o7(ans, wr)); };
const g7Solid = () => { const tp=T2('Hình hộp chữ nhật, hình lập phương, hình lăng trụ đứng','Cuboids, cubes and right prisms'), k=rnd(6), a=randInt(2,9), b=randInt(2,9), h=randInt(2,9);
  if(k===0) return G4(tp, T2(`Hình hộp chữ nhật có chiều dài ${a} cm, chiều rộng ${b} cm, chiều cao ${h} cm. Thể tích là:`,`A cuboid is ${a} cm long, ${b} cm wide and ${h} cm high. Its volume is:`), o7(`${a*b*h} cm³`, [`${2*(a+b)*h} cm³`, `${a+b+h} cm³`, `${a*b+h} cm³`, `${a*b*h+a} cm³`]));
  if(k===1) return G4(tp, T2(`Hình hộp chữ nhật có chiều dài ${a} cm, chiều rộng ${b} cm, chiều cao ${h} cm. Diện tích xung quanh là:`,`A cuboid is ${a} cm long, ${b} cm wide and ${h} cm high. Its lateral area is:`), o7(`${2*(a+b)*h} cm²`, [`${a*b*h} cm²`, `${(a+b)*h} cm²`, `${2*(a+b)*h+2*a*b} cm²`, `${2*(a+b)*h+h} cm²`]), {ex:T2('Diện tích xung quanh = chu vi đáy × chiều cao.','Lateral area = base perimeter × height.')});
  if(k===2) return G4(tp, T2(`Hình lập phương cạnh ${a} cm có thể tích là:`,`A cube with edge ${a} cm has volume:`), o7(`${a**3} cm³`, [`${a*a} cm³`, `${6*a*a} cm³`, `${3*a} cm³`, `${4*a*a} cm³`]));
  if(k===3) return G4(tp, T2(`Hình lập phương cạnh ${a} cm có diện tích xung quanh là:`,`A cube with edge ${a} cm has lateral area:`), o7(`${4*a*a} cm²`, [`${6*a*a} cm²`, `${a**3} cm²`, `${a*a} cm²`, `${2*a*a} cm²`]));
  if(k===4){ const p=2*randInt(1,4), q=randInt(3,8); return G4(tp, T2(`Lăng trụ đứng có đáy là tam giác vuông với hai cạnh góc vuông ${p} cm và ${q} cm, chiều cao ${h} cm. Thể tích là:`,`A right prism has a right-triangle base with legs ${p} cm and ${q} cm, and height ${h} cm. Its volume is:`), o7(`${p*q/2*h} cm³`, [`${p*q*h} cm³`, `${(p+q)*h} cm³`, `${p*q/2+h} cm³`, `${p*q/2*h+h} cm³`]), {ex:T2('Thể tích = diện tích đáy × chiều cao.','Volume = base area × height.')}); }
  const [q,ans,wr]=pick([[T2('Hình hộp chữ nhật có bao nhiêu mặt?','How many faces does a cuboid have?'), '6', ['4','8','12']],
    [T2('Hình hộp chữ nhật có bao nhiêu đỉnh?','How many vertices does a cuboid have?'), '8', ['6','12','4']],
    [T2('Hình hộp chữ nhật có bao nhiêu cạnh?','How many edges does a cuboid have?'), '12', ['6','8','10']],
    [T2('Hình lăng trụ đứng tam giác có bao nhiêu mặt?','How many faces does a triangular right prism have?'), '5', ['3','4','6']],
    [T2('Hình lăng trụ đứng tam giác có bao nhiêu cạnh?','How many edges does a triangular right prism have?'), '9', ['6','5','12']],
    [T2('Các mặt bên của hình lăng trụ đứng là hình gì?','What shape are the side faces of a right prism?'), T2('Hình chữ nhật','Rectangles'), [T2('Hình tam giác','Triangles'), T2('Hình tròn','Circles'), T2('Hình thang','Trapeziums')]],
    [T2('Hình lập phương có các mặt là hình gì?','What shape are the faces of a cube?'), T2('Hình vuông','Squares'), [T2('Hình tam giác đều','Equilateral triangles'), T2('Hình thoi','Rhombuses'), T2('Hình tròn','Circles')]]]);
  return G4(tp, q, o7(ans, wr)); };
const MATH7 = [g7Rat, g7Rat, g7Rat, g7Pow, g7Pow, g7Real, g7Real, g7Angle, g7Angle, g7Tri, g7Tri, g7Ratio, g7Ratio, g7Prop, g7Prop, g7Expr, g7Expr, g7Expr, g7Stat, g7Prob, g7Prob, g7TriRel, g7TriRel, g7Solid, g7Solid].map(safe4);
/* TOÁN LỚP 8 (CT 2018): đơn thức – đa thức nhiều biến, hằng đẳng thức đáng nhớ, phân tích đa thức thành nhân tử, tứ giác, định lí Thalès – đường trung bình – đường phân giác,
   phân thức đại số, phương trình bậc nhất và giải toán bằng cách lập phương trình, hàm số bậc nhất, tam giác đồng dạng – Pythagore đảo, dữ liệu – xác suất, hình chóp đều. */
const pw8 = (v,e) => e<=0 ? '' : e===1 ? v : v+SUP6(e);
const sg8 = n => n<0 ? `− ${-n}` : `+ ${n}`;
const tx8 = c => c===1 ? '+ x' : c===-1 ? '− x' : `${c<0?'−':'+'} ${Math.abs(c)}x`;
const g8Mono = () => { const tp=T2('Đơn thức, đa thức nhiều biến','Monomials and polynomials in several variables'), k=rnd(5), a=randInt(2,6), b=randInt(2,6), m=randInt(1,4), n=randInt(1,3), p=randInt(1,3);
  if(k===0) return G4(tp, T2(`Bậc của đơn thức ${a}${pw8('x',m)}${pw8('y',n)} là:`,`The degree of the monomial ${a}${pw8('x',m)}${pw8('y',n)} is:`), o7(m+n, [m*n===m+n ? m+n+2 : m*n, m+n+1, m+n-1, a+m+n]));
  if(k===1) return G4(tp, `(${a}${pw8('x',m)}${pw8('y',n)}) · (${b}${pw8('x',p)}y) = ?`, o7(`${a*b}${pw8('x',m+p)}${pw8('y',n+1)}`, [`${a+b}${pw8('x',m+p)}${pw8('y',n+1)}`, `${a*b}${pw8('x',m+p)}${pw8('y',n)}`, `${a*b}${pw8('x',m+p+1)}${pw8('y',n+1)}`, `${a*b}${pw8('x',m*p+2)}${pw8('y',n+2)}`]), {ex:T2('Nhân hệ số với nhau, cộng số mũ của từng biến.','Multiply the coefficients and add the exponents of each variable.')});
  if(k===2){ const c=randInt(1,a+b-2), r=a+b-c; return G4(tp, T2(`Thu gọn: ${a}x²y + ${b}x²y − ${c}x²y = ?`,`Simplify: ${a}x²y + ${b}x²y − ${c}x²y = ?`), o7(`${r}x²y`, [`${a+b+c}x²y`, `${r}x⁴y²`, `${r}x⁶y³`, `${r+1}x²y`])); }
  if(k===3){ const c=randInt(2,5); return G4(tp, `(${a*c}${pw8('x',m+1)} + ${b*c}${pw8('x',m)}) : ${c}${pw8('x',m)} = ?`, o7(`${a}x + ${b}`, [`${a}x + ${b*c}`, `${a*c}x + ${b}`, `${a}x² + ${b}x`, `${a}x + ${b}x`])); }
  const u=randInt(1,9)*pick([1,-1]), v=randInt(1,9)*pick([1,-1]); if(u+v===0) return null;
  return G4(tp, `(x ${sg8(u)})(x ${sg8(v)}) = ?`, o7(`x² ${tx8(u+v)} ${sg8(u*v)}`, [`x² ${tx8(u+v)} ${sg8(-u*v)}`, `x² ${tx8(u*v)} ${sg8(u+v)}`, `x² ${sg8(u*v)}`, `x² ${tx8(-(u+v))} ${sg8(u*v)}`])); };
const g8Ident = () => { const tp=T2('Hằng đẳng thức đáng nhớ','Special products'), k=rnd(6), a=randInt(2,5), b=randInt(2,4);
  if(k===0) return G4(tp, `(x − ${a})² = ?`, o7(`x² − ${2*a}x + ${a*a}`, [`x² − ${a*a}`, `x² + ${2*a}x + ${a*a}`, `x² − ${a}x + ${a*a}`]));
  if(k===1) return G4(tp, `(${b}x + ${a})² = ?`, o7(`${b*b}x² + ${2*a*b}x + ${a*a}`, [`${b}x² + ${2*a*b}x + ${a*a}`, `${b*b}x² + ${a*b}x + ${a*a}`, `${b*b}x² + ${a*a}`]));
  if(k===2) return G4(tp, `(x + ${a})³ = ?`, o7(`x³ + ${3*a}x² + ${3*a*a}x + ${a**3}`, [`x³ + ${a**3}`, `x³ + ${3*a}x² + ${3*a}x + ${a**3}`, `x³ + ${a}x² + ${a*a}x + ${a**3}`, `x³ − ${3*a}x² + ${3*a*a}x − ${a**3}`]));
  if(k===3) return G4(tp, `x³ + ${a**3} = ?`, o7(`(x + ${a})(x² − ${a}x + ${a*a})`, [`(x + ${a})(x² + ${a}x + ${a*a})`, `(x − ${a})(x² + ${a}x + ${a*a})`, `(x + ${a})³`]), {ex:'A³ + B³ = (A + B)(A² − AB + B²)'});
  if(k===4) return G4(tp, `x³ − ${a**3} = ?`, o7(`(x − ${a})(x² + ${a}x + ${a*a})`, [`(x − ${a})(x² − ${a}x + ${a*a})`, `(x + ${a})(x² − ${a}x + ${a*a})`, `(x − ${a})³`]), {ex:'A³ − B³ = (A − B)(A² + AB + B²)'});
  const c=pick([50,100,200]), n=randInt(1,9); return G4(tp, T2(`Tính nhanh: ${c+n} · ${c-n} = ?`,`Quick: ${c+n} · ${c-n} = ?`), o7(c*c-n*n, [c*c+n*n, c*c-n, c*c-2*n, c*c]), {ex:`(${c} + ${n})(${c} − ${n}) = ${c}² − ${n}²`}); };
const g8Factor = () => { const tp=T2('Phân tích đa thức thành nhân tử','Factorising polynomials'), k=rnd(4), a=randInt(2,6), b=randInt(2,9);
  if(k===0) return G4(tp, `${a}x² + ${a*b}x = ?`, o7(`${a}x(x + ${b})`, [`${a}x(x + ${a*b})`, `x(${a}x + ${b})`, `${a}(x² + ${b})`]), {ex:T2('Đặt nhân tử chung ra ngoài.','Take out the common factor.')});
  if(k===1) return G4(tp, `x² + ${2*a}x + ${a*a} = ?`, o7(`(x + ${a})²`, [`(x − ${a})²`, `(x + ${a})(x − ${a})`, `(x + ${2*a})²`]));
  if(k===2){ if(a===b) return null; return G4(tp, `x² + ${a}x + ${b}x + ${a*b} = ?`, o7(`(x + ${a})(x + ${b})`, [`(x + ${a})(x − ${b})`, `(x − ${a})(x − ${b})`, `(x + ${a*b})(x + 1)`]), {ex:T2('Nhóm hạng tử rồi đặt nhân tử chung.','Group the terms, then take out the common factor.')}); }
  if(gcd(a,b)!==1) return null;
  return G4(tp, `${a*a}x² − ${b*b} = ?`, o7(`(${a}x − ${b})(${a}x + ${b})`, [`(${a}x − ${b})²`, `(${a*a}x − ${b})(x + ${b})`, `(${a}x + ${b})²`])); };
const g8Quad = () => { const tp=T2('Tứ giác: hình thang, hình bình hành, hình chữ nhật, hình thoi, hình vuông','Quadrilaterals'), k=rnd(5), D=v=>v+'°';
  if(k===0){ const A=randInt(60,120), B=randInt(60,120), C=randInt(60,120), d=360-A-B-C; if(d<20 || d>160) return null;
    return G4(tp, T2(`Tứ giác ABCD có Â = ${A}°, B̂ = ${B}°, Ĉ = ${C}°. Góc D bằng:`,`Quadrilateral ABCD has A = ${A}°, B = ${B}°, C = ${C}°. Angle D is:`), o7(D(d), [d+10, d+20, Math.abs(180-d)||90, d-10].map(D)), {ex:T2('Tổng bốn góc của tứ giác bằng 360°.','The angles of a quadrilateral add up to 360°.')}); }
  if(k===1){ const a=randInt(40,140), opp=pick([true,false]); if(a===90) return null;
    return G4(tp, T2(`Hình bình hành ABCD có Â = ${a}°. Góc ${opp?'C':'B'} bằng:`,`Parallelogram ABCD has A = ${a}°. Angle ${opp?'C':'B'} is:`), o7(D(opp?a:180-a), [opp?180-a:a, 360-a, 90].map(D))); }
  if(k===2){ const d1=2*randInt(2,9), d2=randInt(3,12); return G4(tp, T2(`Hình thoi có hai đường chéo dài ${d1} cm và ${d2} cm. Diện tích là:`,`A rhombus has diagonals ${d1} cm and ${d2} cm. Its area is:`), o7(`${d1*d2/2} cm²`, [`${d1*d2} cm²`, `${d1+d2} cm²`, `${2*(d1+d2)} cm²`, `${d1*d2/2+d2} cm²`])); }
  if(k===3){ const t=randInt(1,6); return G4(tp, T2(`Hình chữ nhật có hai cạnh ${3*t} cm và ${4*t} cm. Đường chéo dài:`,`A rectangle has sides ${3*t} cm and ${4*t} cm. Its diagonal is:`), o7(`${5*t} cm`, [`${7*t} cm`, `${12*t} cm`, `${6*t} cm`])); }
  const [q,ans,wr]=pick([[T2('Hình thang cân có tính chất nào?','Which is true of an isosceles trapezium?'), T2('Hai đường chéo bằng nhau','Its diagonals are equal'), [T2('Hai đường chéo vuông góc','Its diagonals are perpendicular'), T2('Bốn cạnh bằng nhau','All four sides are equal'), T2('Bốn góc vuông','It has four right angles')]],
    [T2('Trong hình bình hành, hai đường chéo có tính chất gì?','In a parallelogram, the diagonals:'), T2('Cắt nhau tại trung điểm mỗi đường','Bisect each other'), [T2('Luôn bằng nhau','Are always equal'), T2('Luôn vuông góc','Are always perpendicular'), T2('Không cắt nhau','Never meet')]],
    [T2('Hình bình hành có một góc vuông là hình gì?','A parallelogram with one right angle is a:'), T2('Hình chữ nhật','Rectangle'), [T2('Hình thoi','Rhombus'), T2('Hình thang cân','Isosceles trapezium'), T2('Hình tam giác','Triangle')]],
    [T2('Hình bình hành có hai đường chéo vuông góc là hình gì?','A parallelogram with perpendicular diagonals is a:'), T2('Hình thoi','Rhombus'), [T2('Hình chữ nhật','Rectangle'), T2('Hình thang','Trapezium'), T2('Hình tròn','Circle')]],
    [T2('Hình chữ nhật có hai cạnh kề bằng nhau là hình gì?','A rectangle with two equal adjacent sides is a:'), T2('Hình vuông','Square'), [T2('Hình thoi không vuông','A non-square rhombus'), T2('Hình thang','Trapezium'), T2('Hình bình hành thường','An ordinary parallelogram')]],
    [T2('Tứ giác có hai cạnh đối song song gọi là gì?','A quadrilateral with one pair of parallel sides is a:'), T2('Hình thang','Trapezium'), [T2('Hình thoi','Rhombus'), T2('Hình vuông','Square'), T2('Hình tam giác','Triangle')]]]);
  return G4(tp, q, o7(ans, wr)); };
const g8Thales = () => { const tp=T2('Định lí Thalès, đường trung bình, đường phân giác','Thales\' theorem, midsegments and angle bisectors'), k=rnd(4), [p,q]=distinct(2,()=>randInt(2,5)), [m,n]=distinct(2,()=>randInt(2,4));
  if(k===0) return G4(tp, T2(`Tam giác ABC có DE ∥ BC (D ∈ AB, E ∈ AC). Biết AD = ${p*m} cm, DB = ${q*m} cm, AE = ${p*n} cm. Độ dài EC là:`,`In triangle ABC, DE ∥ BC (D on AB, E on AC). AD = ${p*m} cm, DB = ${q*m} cm, AE = ${p*n} cm. EC is:`), o7(`${q*n} cm`, [`${p*n} cm`, `${q*m} cm`, `${q*n+p} cm`, `${p*m} cm`]), {ex:'AD/DB = AE/EC'});
  if(k===1){ const bc=2*randInt(3,15); return G4(tp, T2(`M, N lần lượt là trung điểm của AB, AC trong tam giác ABC. Biết BC = ${bc} cm. Độ dài MN là:`,`M and N are the midpoints of AB and AC in triangle ABC. BC = ${bc} cm. MN is:`), o7(`${bc/2} cm`, [`${bc} cm`, `${bc*2} cm`, `${bc/2+1} cm`]), {ex:T2('Đường trung bình bằng nửa cạnh thứ ba.','A midsegment is half the third side.')}); }
  if(k===2) return G4(tp, T2(`Tam giác ABC có AD là đường phân giác (D ∈ BC). Biết AB = ${p*m} cm, AC = ${q*m} cm, BD = ${p*n} cm. Độ dài DC là:`,`In triangle ABC, AD is an angle bisector (D on BC). AB = ${p*m} cm, AC = ${q*m} cm, BD = ${p*n} cm. DC is:`), o7(`${q*n} cm`, [`${p*n} cm`, `${q*m} cm`, `${q*n+p} cm`, `${p*m} cm`]), {ex:'BD/DC = AB/AC'});
  const [qq,ans,wr]=pick([[T2('Đường trung bình của tam giác có tính chất gì?','A midsegment of a triangle is:'), T2('Song song với cạnh thứ ba và bằng nửa cạnh ấy','Parallel to the third side and half as long'), [T2('Vuông góc với cạnh thứ ba','Perpendicular to the third side'), T2('Bằng cạnh thứ ba','Equal to the third side'), T2('Dài gấp đôi cạnh thứ ba','Twice the third side')]],
    [T2('Định lí Thalès nói về điều gì?','What does Thales\' theorem say?'), T2('Đường thẳng song song với một cạnh của tam giác định ra trên hai cạnh kia những đoạn thẳng tỉ lệ','A line parallel to one side of a triangle cuts the other two sides in proportion'), [T2('Tổng ba góc bằng 180°','The angles add up to 180°'), T2('Bình phương cạnh huyền bằng tổng bình phương hai cạnh góc vuông','The square of the hypotenuse equals the sum of the squares of the legs'), T2('Hai tam giác bằng nhau','Two triangles are congruent')]],
    [T2('Nếu DE cắt AB, AC và AD/DB = AE/EC thì DE thế nào với BC?','If DE cuts AB and AC with AD/DB = AE/EC, how is DE related to BC?'), T2('Song song','Parallel'), [T2('Vuông góc','Perpendicular'), T2('Trùng nhau','The same line'), T2('Bằng nhau','Equal')]],
    [T2('Đường trung bình của tam giác nối hai điểm nào?','A midsegment of a triangle joins:'), T2('Trung điểm hai cạnh','The midpoints of two sides'), [T2('Hai đỉnh','Two vertices'), T2('Một đỉnh và trung điểm cạnh đối diện','A vertex and the midpoint of the opposite side'), T2('Hai chân đường cao','The feet of two altitudes')]]]);
  return G4(tp, qq, o7(ans, wr)); };
const g8Fraction = () => { const tp=T2('Phân thức đại số','Algebraic fractions'), k=rnd(5), a=randInt(2,7), b=randInt(2,7), c=randInt(2,5);
  if(k===0){ if(gcd(a,b)!==1) return null; return G4(tp, T2(`Rút gọn phân thức ${a*c}x² / (${b*c}x):`,`Simplify ${a*c}x² / (${b*c}x):`), o7(`${a}x / ${b}`, [`${a*c}x / ${b}`, `${a} / (${b}x)`, `${a}x² / ${b}`, `${a}x / ${b*c}`])); }
  if(k===1) return G4(tp, T2(`Điều kiện xác định của phân thức ${b} / (x − ${a}) là:`,`${b} / (x − ${a}) is defined when:`), o7(`x ≠ ${a}`, [`x ≠ −${a}`, 'x ≠ 0', `x = ${a}`]), {ex:T2('Mẫu thức phải khác 0.','The denominator must not be 0.')});
  if(k===2) return G4(tp, `${a}/(x + ${c}) + ${b}/(x + ${c}) = ?`, o7(`${a+b}/(x + ${c})`, [`${a+b}/(2x + ${2*c})`, `${a*b}/(x + ${c})`, `${a+b}/(x + ${c})²`]));
  if(k===3){ if(a===b) return null; return G4(tp, `(${a}/x) · (x/${b}) = ?`, o7(fr(a,b), [fr(b,a), `${a*b}/x²`, `${a}x/${b}`, fr(a+1,b+1)])); }
  return G4(tp, T2(`Rút gọn: (x² − ${a*a}) / (x − ${a}) = ?`,`Simplify: (x² − ${a*a}) / (x − ${a}) = ?`), o7(`x + ${a}`, [`x − ${a}`, `x² + ${a}`, `x − ${a*a}`]), {ex:`x² − ${a*a} = (x − ${a})(x + ${a})`}); };
const g8Eq = () => { const tp=T2('Phương trình bậc nhất, giải toán bằng cách lập phương trình','Linear equations and word problems'), k=rnd(5);
  if(k===0){ const a=randInt(3,9), c=randInt(1,a-1), x=randInt(-9,9), b=randInt(1,12), d=(a-c)*x+b; return G4(tp, `${a}x + ${b} = ${c}x ${sg8(d)}  ⇒  x = ?`, o7(x, [-x, x+1, x-1, x+2]), {ex:T2('Chuyển các hạng tử chứa x về một vế, các số về vế kia.','Collect the x terms on one side and the numbers on the other.')}); }
  if(k===1){ const w=randInt(3,12), d=randInt(2,9), l=w+d, P=2*(l+w); return G4(tp, T2(`Một hình chữ nhật có chu vi ${P} m, chiều dài hơn chiều rộng ${d} m. Chiều dài là:`,`A rectangle has perimeter ${P} m and is ${d} m longer than it is wide. Its length is:`), o7(`${l} m`, [`${w} m`, `${l+d} m`, `${P/2} m`, `${l+1} m`])); }
  if(k===2){ const v1=pick([30,35,40,45]), v2=pick([40,45,50,55,60]), t=randInt(2,4), S=(v1+v2)*t; return G4(tp, T2(`Hai xe khởi hành cùng lúc từ hai nơi cách nhau ${S} km, đi ngược chiều nhau với vận tốc ${v1} km/h và ${v2} km/h. Sau bao lâu hai xe gặp nhau?`,`Two vehicles start at the same time from places ${S} km apart and travel towards each other at ${v1} km/h and ${v2} km/h. After how long do they meet?`), o7(T2(`${t} giờ`,`${t} hours`), [t+1, t+2, t*2, t+3].map(v=>T2(`${v} giờ`,`${v} hours`))), {ex:`(${v1} + ${v2}) · t = ${S}`}); }
  if(k===3){ const x=randInt(5,30), d=randInt(3,15), S=2*x+d; return G4(tp, T2(`Tổng của hai số là ${S}, số lớn hơn số bé ${d} đơn vị. Số bé là:`,`Two numbers add up to ${S}, and one is ${d} more than the other. The smaller number is:`), o7(x, [x+d, x+1, S-d, x-1])); }
  const [q,ans,wr]=pick([[T2('Phương trình nào là phương trình bậc nhất một ẩn?','Which is a linear equation in one unknown?'), '3x − 6 = 0', ['x² − 4 = 0', '0x + 5 = 0', '1/x = 2']],
    [T2('Phương trình 0x = 5 có bao nhiêu nghiệm?','How many solutions does 0x = 5 have?'), T2('Vô nghiệm','None'), [T2('Một nghiệm','One'), T2('Hai nghiệm','Two'), T2('Vô số nghiệm','Infinitely many')]],
    [T2('Phương trình 0x = 0 có bao nhiêu nghiệm?','How many solutions does 0x = 0 have?'), T2('Vô số nghiệm','Infinitely many'), [T2('Vô nghiệm','None'), T2('Một nghiệm','One'), T2('Hai nghiệm','Two')]],
    [T2('Khi chuyển một hạng tử từ vế này sang vế kia của phương trình, ta phải làm gì?','When you move a term to the other side of an equation, you must:'), T2('Đổi dấu hạng tử đó','Change its sign'), [T2('Giữ nguyên dấu','Keep its sign'), T2('Nhân nó với 2','Double it'), T2('Bỏ nó đi','Drop it')]]]);
  return G4(tp, q, o7(ans, wr)); };
const g8Func = () => { const tp=T2('Hàm số bậc nhất y = ax + b','Linear functions y = ax + b'), k=rnd(6), a=randInt(1,6)*pick([1,-1]), b=randInt(1,9)*pick([1,-1]), f=`y = ${a===1?'':a===-1?'−':a<0?'−'+(-a):a}x ${sg8(b)}`, x0=randInt(-4,4);
  if(k===0) return G4(tp, T2(`Cho hàm số ${f}. Giá trị của y khi x = ${x0} là:`,`For ${f}, the value of y when x = ${x0} is:`), o7(a*x0+b, [a*x0-b, a+x0+b, -a*x0+b, a*x0+b+1, a*x0+b-2]));
  if(k===1) return G4(tp, T2(`Hệ số góc của đường thẳng ${f} là:`,`The slope of the line ${f} is:`), o7(a, [b, -a, a+b, a*b, a+1]));
  if(k===2){ const A=String(a).replace('-','−'), g=(aa,bb)=>`y = ${aa===1?'':aa===-1?'−':aa<0?'−'+(-aa):aa}x ${sg8(bb)}`; return G4(tp, T2(`Đường thẳng nào song song với đường thẳng ${f}?`,`Which line is parallel to ${f}?`), a===b ? null : o7(g(a,b>0?b+3:b-3), [g(-a,b), g(a*2,b), g(b,a)]), {ex:T2(`Hai đường thẳng song song khi cùng hệ số góc (${A}) và khác tung độ gốc.`,`Lines are parallel when they have the same slope (${A}) and different intercepts.`)}); }
  if(k===3) return G4(tp, T2(`Đồ thị hàm số ${f} cắt trục tung tại điểm nào?`,`Where does the graph of ${f} cut the y-axis?`), o7(`(0; ${b})`, [`(${b}; 0)`, `(0; ${a})`, `(${a}; ${b})`, `(0; ${-b})`]));
  if(k===4){ const y0=a*x0+b; return G4(tp, T2(`Điểm nào thuộc đồ thị hàm số ${f}?`,`Which point lies on the graph of ${f}?`), o7(`(${x0}; ${y0})`, [`(${x0}; ${y0+1})`, `(${x0+1}; ${y0})`, `(${y0}; ${x0+1})`, `(${x0}; ${y0-2})`])); }
  const [q,ans,wr]=pick([[T2('Hàm số y = ax + b (a ≠ 0) đồng biến khi nào?','When is y = ax + b (a ≠ 0) increasing?'), 'a > 0', ['a < 0', 'b > 0', 'b < 0']],
    [T2('Hàm số y = ax + b (a ≠ 0) nghịch biến khi nào?','When is y = ax + b (a ≠ 0) decreasing?'), 'a < 0', ['a > 0', 'b > 0', 'b = 0']],
    [T2('Đồ thị của hàm số y = ax + b (a ≠ 0) là hình gì?','What is the graph of y = ax + b (a ≠ 0)?'), T2('Một đường thẳng','A straight line'), [T2('Một đường tròn','A circle'), T2('Một đường cong','A curve'), T2('Một điểm','A single point')]],
    [T2('Điểm M(3; −2) có hoành độ là bao nhiêu?','What is the x-coordinate of M(3; −2)?'), '3', ['−2', '1', '−3']],
    [T2('Điểm nào nằm trên trục hoành?','Which point lies on the x-axis?'), '(4; 0)', ['(0; 4)', '(4; 4)', '(1; −1)']]]);
  return G4(tp, q, o7(ans, wr)); };
const g8Similar = () => { const tp=T2('Tam giác đồng dạng, định lí Pythagore đảo','Similar triangles and the converse of Pythagoras'), k=rnd(5);
  if(k===0){ const r=randInt(2,4), ab=randInt(2,6), bc=randInt(3,8); if(ab===bc) return null; return G4(tp, T2(`△ABC ∽ △DEF. Biết AB = ${ab} cm, DE = ${ab*r} cm, BC = ${bc} cm. Độ dài EF là:`,`△ABC ∽ △DEF. AB = ${ab} cm, DE = ${ab*r} cm, BC = ${bc} cm. EF is:`), o7(`${bc*r} cm`, [`${bc} cm`, `${bc+ab*r-ab} cm`, `${bc*r+r} cm`, `${ab*r} cm`]), {ex:'AB/DE = BC/EF'}); }
  if(k===1){ const r=randInt(2,5); return G4(tp, T2(`Hai tam giác đồng dạng theo tỉ số ${r}. Tỉ số diện tích của chúng là:`,`Two similar triangles have ratio ${r}. The ratio of their areas is:`), o7(r*r, [r, 2*r, r*r*r, r+2])); }
  if(k===2){ const t=randInt(1,4), [x,y,z]=pick([[3,4,5],[5,12,13],[8,15,17],[6,8,10]]), f=v=>v.join(' cm, ')+' cm', u=randInt(2,6);
    return G4(tp, T2('Bộ ba nào là độ dài ba cạnh của một tam giác vuông?','Which three lengths are the sides of a right triangle?'), o7(f([x*t,y*t,z*t]), [f([x*t,y*t,z*t+1]), f([u,u+1,u+2]).replace(f([3,4,5]), f([4,5,6])), f([x*t+1,y*t,z*t])]), {ex:T2('Nếu a² + b² = c² thì tam giác vuông.','If a² + b² = c², the triangle is right-angled.')}); }
  if(k===3){ const h=randInt(1,3), s=randInt(1,3), m=randInt(3,9); if(h===s) return null; return G4(tp, T2(`Một cái cọc cao ${h} m có bóng dài ${s} m. Cùng lúc đó, một cái cây có bóng dài ${s*m} m. Chiều cao của cây là:`,`A ${h} m pole casts a ${s} m shadow. At the same time a tree casts a ${s*m} m shadow. How tall is the tree?`), o7(`${h*m} m`, [`${s*m} m`, `${h*m+h} m`, `${h+s*m} m`, `${m} m`].filter(v=>v!==`${h*m} m`))); }
  const [q,ans,wr]=pick([[T2('Hai tam giác có hai cặp góc tương ứng bằng nhau thì:','Two triangles with two pairs of equal angles are:'), T2('Đồng dạng (g.g)','Similar (AA)'), [T2('Luôn bằng nhau','Always congruent'), T2('Không liên quan','Unrelated'), T2('Vuông','Right-angled')]],
    [T2('Hai tam giác có ba cặp cạnh tương ứng tỉ lệ thì:','Two triangles with three pairs of proportional sides are:'), T2('Đồng dạng (c.c.c)','Similar (SSS)'), [T2('Luôn bằng nhau','Always congruent'), T2('Luôn vuông','Always right-angled'), T2('Luôn cân','Always isosceles')]],
    [T2('Hai tam giác đồng dạng có các góc tương ứng thế nào?','Corresponding angles of similar triangles are:'), T2('Bằng nhau','Equal'), [T2('Bù nhau','Supplementary'), T2('Tỉ lệ với các cạnh','Proportional to the sides'), T2('Phụ nhau','Complementary')]],
    [T2('Hai tam giác bằng nhau thì đồng dạng theo tỉ số nào?','Congruent triangles are similar with ratio:'), '1', ['2', '0', '1/2']]]);
  return G4(tp, q, o7(ans, wr)); };
const g8Stat = () => { const tp=T2('Dữ liệu và xác suất','Data and probability'), k=rnd(4);
  if(k===0){ const n=pick([20,40,50,80,100]), h=randInt(3,n-3); return G4(tp, T2(`Gieo một con xúc xắc ${n} lần, có ${h} lần xuất hiện mặt 6 chấm. Xác suất thực nghiệm của biến cố "xuất hiện mặt 6 chấm" là:`,`A dice is rolled ${n} times and shows a six ${h} times. The experimental probability of a six is:`), o7(fr(h,n), [fr(n-h,n), '1/6', fr(h+1,n), fr(h,n+h)])); }
  if(k===1){ const b=randInt(10,25), g=randInt(10,25); if(b===g) return null; return G4(tp, T2(`Lớp 8A có ${b} bạn nam và ${g} bạn nữ. Chọn ngẫu nhiên một bạn. Xác suất chọn được bạn nữ là:`,`Class 8A has ${b} boys and ${g} girls. One pupil is chosen at random. The probability of choosing a girl is:`), o7(fr(g,b+g), [fr(b,b+g), fr(g,b), '1/2', fr(1,g)])); }
  if(k===2){ const n=pick([20,30,40,50]), m=pick([3,4,5,6,7]), c=Math.floor(n/m); return G4(tp, T2(`Chọn ngẫu nhiên một số tự nhiên từ 1 đến ${n}. Xác suất chọn được số chia hết cho ${m} là:`,`A whole number from 1 to ${n} is chosen at random. The probability that it is divisible by ${m} is:`), o7(fr(c,n), [fr(1,m+1), fr(c+1,n), fr(m,n), fr(c,n+m), fr(c+2,n)])); }
  const [q,ans,wr]=pick([[T2('Dữ liệu nào là dữ liệu liên tục?','Which data are continuous?'), T2('Chiều cao của học sinh','Pupils\' heights'), [T2('Số học sinh mỗi lớp','The number of pupils in each class'), T2('Số anh chị em','The number of siblings'), T2('Số bàn thắng','The number of goals')]],
    [T2('Để so sánh số học sinh nam và nữ của bốn lớp, nên dùng biểu đồ nào?','Which chart best compares boys and girls in four classes?'), T2('Biểu đồ cột kép','A double bar chart'), [T2('Biểu đồ hình quạt tròn','A pie chart'), T2('Biểu đồ đoạn thẳng','A line graph'), T2('Biểu đồ tranh một hàng','A one-row pictogram')]],
    [T2('Thu thập dữ liệu bằng cách phát phiếu hỏi cho các bạn trong lớp là cách thu thập nào?','Collecting data by giving classmates a questionnaire is:'), T2('Thu thập trực tiếp','Direct collection'), [T2('Thu thập gián tiếp từ Internet','Indirect collection from the Internet'), T2('Không phải thu thập dữ liệu','Not data collection'), T2('Phỏng đoán','Guessing')]],
    [T2('Khi số lần thực nghiệm rất lớn, xác suất thực nghiệm thế nào so với xác suất lí thuyết?','With very many trials, experimental probability is:'), T2('Càng gần xác suất lí thuyết','Closer to the theoretical probability'), [T2('Luôn bằng 0','Always 0'), T2('Luôn bằng 1','Always 1'), T2('Càng xa xác suất lí thuyết','Further from the theoretical probability')]]]);
  return G4(tp, q, o7(ans, wr)); };
const g8Pyramid = () => { const tp=T2('Hình chóp tam giác đều, hình chóp tứ giác đều','Regular triangular and square pyramids'), k=rnd(4), a=randInt(2,9), d=randInt(3,10);
  if(k===0){ const h=3*randInt(1,4); return G4(tp, T2(`Hình chóp tứ giác đều có cạnh đáy ${a} cm, chiều cao ${h} cm. Thể tích là:`,`A square pyramid has base edge ${a} cm and height ${h} cm. Its volume is:`), o7(`${a*a*h/3} cm³`, [`${a*a*h} cm³`, `${a*h/3*4} cm³`, `${a*a*h/3+a} cm³`, `${a*a+h} cm³`]), {ex:T2('V = 1/3 · diện tích đáy · chiều cao','V = 1/3 · base area · height')}); }
  if(k===1 && 2*d<=a) return null;   // trung đoạn phải dài hơn nửa cạnh đáy
  if(k===1) return G4(tp, T2(`Hình chóp tứ giác đều có cạnh đáy ${a} cm, trung đoạn ${d} cm. Diện tích xung quanh là:`,`A square pyramid has base edge ${a} cm and slant height ${d} cm. Its lateral area is:`), o7(`${2*a*d} cm²`, [`${4*a*d} cm²`, `${a*d} cm²`, `${a*a*d} cm²`, `${2*a*d+a} cm²`]), {ex:T2('Sxq = nửa chu vi đáy · trung đoạn','Lateral area = half the base perimeter · slant height')});
  if(k===2){ const e=2*randInt(1,5); return G4(tp, T2(`Hình chóp tam giác đều có cạnh đáy ${e} cm, trung đoạn ${d} cm. Diện tích xung quanh là:`,`A regular triangular pyramid has base edge ${e} cm and slant height ${d} cm. Its lateral area is:`), o7(`${3*e*d/2} cm²`, [`${3*e*d} cm²`, `${e*d} cm²`, `${e*d/2} cm²`, `${3*e*d/2+d} cm²`])); }
  const [q,ans,wr]=pick([[T2('Hình chóp tứ giác đều có đáy là hình gì?','What is the base of a regular square pyramid?'), T2('Hình vuông','A square'), [T2('Hình tam giác đều','An equilateral triangle'), T2('Hình chữ nhật không vuông','A non-square rectangle'), T2('Hình tròn','A circle')]],
    [T2('Các mặt bên của hình chóp đều là hình gì?','What are the side faces of a regular pyramid?'), T2('Tam giác cân bằng nhau','Congruent isosceles triangles'), [T2('Hình vuông','Squares'), T2('Hình chữ nhật','Rectangles'), T2('Hình thang','Trapeziums')]],
    [T2('Hình chóp tứ giác đều có bao nhiêu mặt bên?','How many side faces does a square pyramid have?'), '4', ['3','5','8']],
    [T2('Hình chóp tam giác đều có bao nhiêu cạnh?','How many edges does a triangular pyramid have?'), '6', ['4','8','3']],
    [T2('Hình chóp tứ giác đều có bao nhiêu cạnh?','How many edges does a square pyramid have?'), '8', ['4','5','6']],
    [T2('Kim tự tháp Ai Cập có dạng hình gì?','What shape are the Egyptian pyramids?'), T2('Hình chóp tứ giác đều','A square pyramid'), [T2('Hình lăng trụ đứng','A right prism'), T2('Hình hộp chữ nhật','A cuboid'), T2('Hình chóp tam giác đều','A triangular pyramid')]]]);
  return G4(tp, q, o7(ans, wr)); };
const MATH8 = [g8Mono, g8Mono, g8Ident, g8Ident, g8Factor, g8Factor, g8Quad, g8Quad, g8Thales, g8Thales, g8Fraction, g8Fraction, g8Eq, g8Eq, g8Func, g8Func, g8Similar, g8Similar, g8Stat, g8Pyramid, g8Pyramid].map(safe4);
/* TOÁN LỚP 9 (CT 2018): hệ phương trình bậc nhất hai ẩn, phương trình tích – phương trình chứa ẩn ở mẫu, bất đẳng thức – bất phương trình bậc nhất một ẩn, căn bậc hai – căn bậc ba,
   hàm số y = ax² – phương trình bậc hai – định lí Viète, tỉ số lượng giác – hệ thức lượng trong tam giác vuông, đường tròn, tứ giác nội tiếp – đa giác đều,
   hình trụ – hình nón – hình cầu, tần số – tần số tương đối – xác suất. */
const pi9 = (k,u) => { const [n,d]=String(k).split('/'); return `${n==='1'?'':n}π${d?'/'+d:''} ${u}`; };
const m9 = v => String(v).replace(/-/g,'−');
const g9Sys = () => { const tp=T2('Hệ phương trình bậc nhất hai ẩn','Systems of two linear equations'), k=rnd(5), x=randInt(-6,8), y=randInt(-6,8);
  if(k===0){ const a=randInt(2,4), b=randInt(2,5); if(x===y) return null; return G4(tp, m9(`${a}x + y = ${a*x+y}`)+'<br>'+m9(`x − ${b}y = ${x-b*y}`), o7(m9(`(${x}; ${y})`), [`(${y}; ${x})`, `(${x+1}; ${y-a})`, `(${-x}; ${-y})`, `(${x}; ${y+1})`, `(${x-1}; ${y})`].map(m9))); }
  if(k===1){ const g=randInt(8,25), c=randInt(5,20); return G4(tp, T2(`Vừa gà vừa chó có ${g+c} con, tổng cộng ${2*g+4*c} chân. Số con gà là:`,`Chickens and dogs: ${g+c} animals with ${2*g+4*c} legs in all. How many chickens are there?`), o7(g, [c, g+2, g-2, g+c, g+1].filter(v=>v!==g)), {ex:`x + y = ${g+c};  2x + 4y = ${2*g+4*c}`}); }
  if(k===2){ const a=randInt(2,5), b=randInt(2,5), c=a*x+b*y; return G4(tp, T2(m9(`Cặp số nào là nghiệm của phương trình ${a}x + ${b}y = ${c}?`),m9(`Which pair is a solution of ${a}x + ${b}y = ${c}?`)), o7(m9(`(${x}; ${y})`), [`(${x+1}; ${y})`, `(${x}; ${y+1})`, `(${x-1}; ${y-1})`, `(${x+2}; ${y+1})`].map(m9))); }
  if(k===3){ const p1=randInt(3,9), p2=randInt(2,8), n1=randInt(2,6), n2=randInt(2,6); if(p1===p2 || n1===n2) return null;
    return G4(tp, T2(`Mua ${n1} quyển vở và ${n2} cái bút hết ${n1*p1+n2*p2} nghìn đồng. Mua ${n2} quyển vở và ${n1} cái bút hết ${n2*p1+n1*p2} nghìn đồng. Giá một quyển vở là:`,`${n1} notebooks and ${n2} pens cost ${n1*p1+n2*p2} thousand dong. ${n2} notebooks and ${n1} pens cost ${n2*p1+n1*p2} thousand dong. One notebook costs:`), o7(T2(`${p1} nghìn đồng`,`${p1} thousand dong`), [p2, p1+1, p1+p2, p1+2].map(v=>T2(`${v} nghìn đồng`,`${v} thousand dong`)))); }
  const [q,ans,wr]=pick([[T2('Hệ phương trình x + y = 3 và x + y = 5 có bao nhiêu nghiệm?','How many solutions does the system x + y = 3, x + y = 5 have?'), T2('Vô nghiệm','None'), [T2('Một nghiệm','One'), T2('Hai nghiệm','Two'), T2('Vô số nghiệm','Infinitely many')]],
    [T2('Hệ phương trình x + y = 2 và 2x + 2y = 4 có bao nhiêu nghiệm?','How many solutions does the system x + y = 2, 2x + 2y = 4 have?'), T2('Vô số nghiệm','Infinitely many'), [T2('Vô nghiệm','None'), T2('Một nghiệm','One'), T2('Hai nghiệm','Two')]],
    [T2('Phương trình nào là phương trình bậc nhất hai ẩn?','Which is a linear equation in two unknowns?'), '2x − 3y = 5', ['x² + y = 1', 'xy = 4', '0x + 0y = 3']],
    [T2('Tập nghiệm của phương trình bậc nhất hai ẩn ax + by = c được biểu diễn bởi hình gì?','The solutions of ax + by = c are shown by:'), T2('Một đường thẳng','A straight line'), [T2('Một điểm','A single point'), T2('Một đường tròn','A circle'), T2('Một parabol','A parabola')]],
    [T2('Giải hệ bằng phương pháp cộng đại số, ta cộng hoặc trừ hai phương trình để làm gì?','In the elimination method, we add or subtract the equations to:'), T2('Khử bớt một ẩn','Eliminate one unknown'), [T2('Tăng thêm một ẩn','Add an unknown'), T2('Đổi dấu cả hai vế','Change the signs'), T2('Bỏ hệ số tự do','Drop the constants')]]]);
  return G4(tp, q, o7(ans, wr)); };
const g9Prod = () => { const tp=T2('Phương trình tích, phương trình chứa ẩn ở mẫu','Product equations and equations with x in the denominator'), k=rnd(4), a=randInt(1,9), b=randInt(1,9);
  if(k===0) return G4(tp, `(x − ${a})(x + ${b}) = 0`, o7(`x = ${a}; x = −${b}`, [`x = −${a}; x = ${b}`, `x = ${a}; x = ${b}`, `x = −${a}; x = −${b}`]), {ex:T2('Tích bằng 0 khi một trong các thừa số bằng 0.','A product is 0 when one of its factors is 0.')});
  if(k===1){ if(a===b) return null; return G4(tp, T2(`Điều kiện xác định của phương trình 1/(x − ${a}) + 2/(x + ${b}) = 3 là:`,`1/(x − ${a}) + 2/(x + ${b}) = 3 is defined when:`), o7(T2(`x ≠ ${a} và x ≠ −${b}`,`x ≠ ${a} and x ≠ −${b}`), [T2(`x ≠ −${a} và x ≠ ${b}`,`x ≠ −${a} and x ≠ ${b}`), `x ≠ ${a}`, T2(`x ≠ 0`,`x ≠ 0`)])); }
  if(k===2){ const c=randInt(2,6), x=randInt(1,9), m=c*(x+a) - 0; return G4(tp, `${m}/(x + ${a}) = ${c}  ⇒  x = ?`, o7(x, [x+a, x+1, x-1, x+3, x+2].filter(v=>v!==x))); }
  const c=randInt(2,5); return G4(tp, `x² − ${c*c} = 0`, o7(`x = ${c}; x = −${c}`, [`x = ${c}`, `x = ${c*c}`, `x = −${c}`, T2('Vô nghiệm','No solution')]), {ex:`(x − ${c})(x + ${c}) = 0`}); };
const g9Ineq = () => { const tp=T2('Bất đẳng thức, bất phương trình bậc nhất một ẩn','Inequalities'), k=rnd(5), a=randInt(2,6), x=randInt(-6,8), b=randInt(1,12);
  if(k===0) return G4(tp, m9(`${a}x + ${b} > ${a*x+b}`), o7(m9(`x > ${x}`), [`x < ${x}`, `x > ${x+b}`, `x ≥ ${x}`, `x > ${-x}`].map(m9).filter(v=>v!==m9(`x > ${x}`))));
  if(k===1) return G4(tp, `−${a}x ≤ ${-a*x}`.replace('≤ -','≤ −'), o7(`x ≥ ${x}`.replace('-','−'), [`x ≤ ${x}`, `x ≥ ${-x}`, `x < ${x}`, `x ≥ ${x+1}`].map(v=>v.replace('-','−')).filter(v=>v!==`x ≥ ${x}`.replace('-','−'))), {ex:T2('Chia hai vế cho số âm thì phải đổi chiều bất đẳng thức.','Dividing both sides by a negative number reverses the inequality.')});
  if(k===2){ const c=randInt(2,9); return G4(tp, T2(`Cho a > b. Khẳng định nào đúng?`,`Given a > b, which is true?`), o7(`a + ${c} > b + ${c}`, [`−${c}a > −${c}b`, `a − ${c} < b − ${c}`, `${c}a < ${c}b`])); }
  if(k===3){ const p=randInt(3,9), M=randInt(40,95), n=Math.floor(M/p); if(M%p===0) return null; return G4(tp, T2(`Bạn Nam có ${M} nghìn đồng, mỗi quyển vở giá ${p} nghìn đồng. Nam mua được nhiều nhất bao nhiêu quyển?`,`Nam has ${M} thousand dong and a notebook costs ${p} thousand. What is the most he can buy?`), o7(n, [n+1, n-1, n+2, n-2]), {ex:`${p}x ≤ ${M}`}); }
  const [q,ans,wr]=pick([[T2('Số nào là một nghiệm của bất phương trình 2x − 4 > 0?','Which number satisfies 2x − 4 > 0?'), '3', ['2','0','−1']],
    [T2('Bất phương trình nào là bất phương trình bậc nhất một ẩn?','Which is a linear inequality in one unknown?'), '3x − 5 < 0', ['x² > 4', '0x + 1 > 0', '1/x ≤ 2']],
    [T2('Nếu a < b và b < c thì:','If a < b and b < c, then:'), 'a < c', ['a > c', 'a = c', 'c < a']],
    [T2('Nhân hai vế của a < b với −1, ta được:','Multiplying both sides of a < b by −1 gives:'), '−a > −b', ['−a < −b', '−a = −b', 'a > b']],
    [T2('Kí hiệu x ≥ 5 đọc là gì?','How do we read x ≥ 5?'), T2('x lớn hơn hoặc bằng 5','x is greater than or equal to 5'), [T2('x nhỏ hơn 5','x is less than 5'), T2('x lớn hơn 5','x is greater than 5'), T2('x nhỏ hơn hoặc bằng 5','x is less than or equal to 5')]]]);
  return G4(tp, q, o7(ans, wr)); };
const g9Root = () => { const tp=T2('Căn bậc hai, căn bậc ba, căn thức','Square roots and cube roots'), k=rnd(6), a=randInt(2,9), b=pick([2,3,5,7]);
  if(k===0) return G4(tp, `√((−${a})²) = ?`, o7(a, [-a, a*a, -a*a].map(v=>String(v).replace('-','−'))));
  if(k===1){ const [m,n]=pick([[2,8],[3,12],[2,18],[5,20],[3,27],[2,32],[5,45],[2,50]]); return G4(tp, `√${m} · √${n} = ?`, o7(Math.sqrt(m*n), [m*n, m+n, Math.sqrt(m*n)+1, Math.sqrt(m*n)*2])); }
  if(k===2){ const c=randInt(2,6), s=pick([1,-1]); return G4(tp, `∛${s<0?'(−'+c**3+')':c**3} = ?`, o7(String(s*c).replace('-','−'), [String(-s*c), String(s*c*c), String(s*c*3), String(s*(c+1))].map(v=>v.replace('-','−')))); }
  if(k===3) return G4(tp, T2(`√(x − ${a}) xác định khi nào?`,`When is √(x − ${a}) defined?`), o7(`x ≥ ${a}`, [`x > ${a}`, `x ≤ ${a}`, `x ≥ −${a}`, `x ≠ ${a}`]));
  if(k===4) return G4(tp, T2(`Trục căn thức ở mẫu: ${a*b}/√${b} = ?`,`Rationalise the denominator: ${a*b}/√${b} = ?`), o7(`${a}√${b}`, [`${a*b}√${b}`, `${b}√${a}`, `√${b}/${a}`, `${a}`]));
  const c=randInt(2,5), d=randInt(2,6); if(c===d) return null; return G4(tp, `${c}√${b} + ${d}√${b} = ?`, o7(`${c+d}√${b}`, [`${c+d}√${2*b}`, `${c*d}√${b}`, `${c+d}`, `${c*d}√${2*b}`])); };
const g9Quad = () => { const tp=T2('Hàm số y = ax², phương trình bậc hai, định lí Viète','y = ax², quadratic equations and Viète\'s theorem'), k=rnd(6), a=randInt(1,4), p=randInt(-7,7), q=randInt(-7,7);
  const eqn=(A,B,C)=>`${A===1?'':A}x² ${tx8(B)} ${sg8(C)} = 0`.replace(' + 0x','').replace(' − 0x','');
  if(k===0){ const x0=randInt(-4,4), A=a*pick([1,-1]); return G4(tp, T2(`Cho hàm số y = ${A===1?'':A===-1?'−':String(A).replace('-','−')}x². Giá trị của y khi x = ${String(x0).replace('-','−')} là:`,`For y = ${A===1?'':A===-1?'−':String(A).replace('-','−')}x², the value of y when x = ${String(x0).replace('-','−')} is:`), o7(String(A*x0*x0).replace('-','−'), [-A*x0*x0, A*x0, 2*A*x0, A*x0*x0+A, A*(x0+1)*(x0+1)].map(v=>String(v).replace('-','−')))); }
  if(k===1){ const B=randInt(-7,7), C=randInt(-6,6), D=B*B-4*a*C; if(B===0 || C===0) return null; return G4(tp, T2(`Biệt thức Δ của phương trình ${eqn(a,B,C)} bằng:`,`The discriminant Δ of ${eqn(a,B,C)} is:`), o7(String(D).replace('-','−'), [B*B+4*a*C, B*B-a*C, B-4*a*C, D+4, -D||8].map(v=>String(v).replace('-','−'))), {ex:'Δ = b² − 4ac'}); }
  if(k===2){ if(p===0 || q===0 || p+q===0) return null; return G4(tp, T2(`Phương trình ${eqn(1,-(p+q),p*q)} có hai nghiệm x₁, x₂. Tích x₁ · x₂ bằng:`,`${eqn(1,-(p+q),p*q)} has roots x₁, x₂. The product x₁ · x₂ is:`), o7(String(p*q).replace('-','−'), [-p*q, p+q, -(p+q), p*q+1].map(v=>String(v).replace('-','−'))), {ex:'x₁ · x₂ = c / a'}); }
  if(k===3){ const C=randInt(1,9), A=a+1; if(C===A) return null; return G4(tp, T2(`Phương trình ${eqn(A,-(A+C),C)} có a + b + c = 0. Hai nghiệm là:`,`${eqn(A,-(A+C),C)} has a + b + c = 0. Its roots are:`), o7(`x = 1; x = ${fr(C,A)}`, [`x = −1; x = −${fr(C,A)}`, `x = 1; x = −${fr(C,A)}`, `x = −1; x = ${fr(C,A)}`])); }
  if(k===4){ const [dd,ans]=pick([[T2('Δ > 0','Δ > 0'), T2('Hai nghiệm phân biệt','Two different roots')], [T2('Δ = 0','Δ = 0'), T2('Nghiệm kép','A double root')], [T2('Δ < 0','Δ < 0'), T2('Vô nghiệm','No real roots')]]);
    return G4(tp, T2(`Phương trình bậc hai có ${dd} thì có bao nhiêu nghiệm?`,`A quadratic equation with ${dd} has:`), o7(ans, [T2('Hai nghiệm phân biệt','Two different roots'), T2('Nghiệm kép','A double root'), T2('Vô nghiệm','No real roots'), T2('Vô số nghiệm','Infinitely many roots')].filter(v=>v!==ans))); }
  const [qq,ans,wr]=pick([[T2('Đồ thị của hàm số y = ax² (a ≠ 0) là hình gì?','What is the graph of y = ax² (a ≠ 0)?'), T2('Một parabol có đỉnh là gốc toạ độ','A parabola with its vertex at the origin'), [T2('Một đường thẳng','A straight line'), T2('Một đường tròn','A circle'), T2('Một điểm','A single point')]],
    [T2('Đồ thị hàm số y = ax² với a > 0 nằm ở đâu?','Where is the graph of y = ax² when a > 0?'), T2('Phía trên trục hoành','Above the x-axis'), [T2('Phía dưới trục hoành','Below the x-axis'), T2('Bên trái trục tung','Left of the y-axis'), T2('Trên trục hoành','On the x-axis')]],
    [T2('Đồ thị hàm số y = ax² nhận đường nào làm trục đối xứng?','Which line is the axis of symmetry of y = ax²?'), T2('Trục tung','The y-axis'), [T2('Trục hoành','The x-axis'), T2('Đường thẳng y = x','The line y = x'), T2('Không có trục đối xứng','None')]],
    [T2('Theo định lí Viète, phương trình ax² + bx + c = 0 có hai nghiệm thì x₁ + x₂ bằng:','By Viète\'s theorem, the roots of ax² + bx + c = 0 have x₁ + x₂ equal to:'), '−b/a', ['b/a', 'c/a', '−c/a']],
    [T2('Phương trình ax² + bx + c = 0 có a − b + c = 0 thì có một nghiệm là:','If a − b + c = 0, one root of ax² + bx + c = 0 is:'), 'x = −1', ['x = 1', 'x = 0', 'x = c']]]);
  return G4(tp, qq, o7(ans, wr)); };
const g9Trig = () => { const tp=T2('Tỉ số lượng giác, hệ thức lượng trong tam giác vuông','Trigonometric ratios in right triangles'), k=rnd(5);
  if(k===0){ const t=randInt(1,3), [x,y,z]=pick([[3,4,5],[5,12,13],[8,15,17]]).map(v=>v*t), w=pick(['sin','cos','tan']); const ans={sin:fr(x,z),cos:fr(y,z),tan:fr(x,y)}[w];
    return G4(tp, T2(`Tam giác ABC vuông tại A có AC = ${x}, AB = ${y}, BC = ${z}. Tính ${w} B.`,`Triangle ABC is right-angled at A with AC = ${x}, AB = ${y}, BC = ${z}. Find ${w} B.`), o7(ans, [fr(x,z), fr(y,z), fr(x,y), fr(y,x), fr(z,y)].filter(v=>v!==ans)), {ex:T2('sin = đối / huyền, cos = kề / huyền, tan = đối / kề','sin = opposite / hypotenuse, cos = adjacent / hypotenuse, tan = opposite / adjacent')}); }
  if(k===1){ const [q,ans]=pick([['sin 30°','1/2'],['cos 60°','1/2'],['tan 45°','1'],['sin 45°','√2/2'],['cos 45°','√2/2'],['cos 30°','√3/2'],['sin 60°','√3/2'],['tan 60°','√3'],['tan 30°','√3/3']]);
    return G4(tp, `${q} = ?`, o7(ans, ['1/2','1','√2/2','√3/2','√3','√3/3'].filter(v=>v!==ans))); }
  if(k===2){ const al=randInt(10,80); const [f,g]=pick([['sin','cos'],['cos','sin'],['tan','cot'],['cot','tan']]); return G4(tp, T2(`${f} ${al}° bằng tỉ số lượng giác nào?`,`${f} ${al}° equals:`), o7(`${g} ${90-al}°`, [`${f} ${90-al}°`, `${g} ${al}°`, `${g} ${180-al}°`]), {ex:T2('Hai góc phụ nhau: sin góc này bằng cos góc kia.','For complementary angles, the sine of one is the cosine of the other.')}); }
  if(k===3){ const L=2*randInt(2,6), w=pick([0,1,2]);
    const [q,ans]=[[T2(`Một cái thang dài ${L} m dựa vào tường, tạo với mặt đất góc 60°. Chân thang cách chân tường:`,`A ${L} m ladder leans on a wall at 60° to the ground. Its foot is how far from the wall?`), `${L/2} m`],
      [T2(`Một con dốc dài ${L} m nghiêng 30° so với mặt đất. Đỉnh dốc cao:`,`A ${L} m slope rises at 30° to the ground. The top is how high?`), `${L/2} m`],
      [T2(`Bóng của một cột cờ trên mặt đất dài ${L} m khi tia nắng tạo với mặt đất góc 45°. Cột cờ cao:`,`A flagpole casts a ${L} m shadow when the sun's rays make 45° with the ground. The pole is how tall?`), `${L} m`]][w];
    return G4(tp, q, o7(ans, [`${L/2} m`, `${L} m`, `${L*2} m`, `${L+1} m`, `${L/2+1} m`].filter(v=>v!==ans))); }
  const [q,ans,wr]=pick([[T2('Trong tam giác vuông, cạnh góc vuông bằng cạnh huyền nhân với gì?','In a right triangle, a leg equals the hypotenuse times:'), T2('sin góc đối hoặc cos góc kề','the sine of the opposite angle or the cosine of the adjacent angle'), [T2('tan góc đối','the tangent of the opposite angle'), T2('cos góc đối','the cosine of the opposite angle'), T2('sin góc kề','the sine of the adjacent angle')]],
    [T2('Với góc nhọn α, giá trị sin α nằm trong khoảng nào?','For an acute angle α, sin α lies between:'), T2('0 và 1','0 and 1'), [T2('1 và 2','1 and 2'), T2('−1 và 0','−1 and 0'), T2('1 và 90','1 and 90')]],
    [T2('tan α bằng tỉ số nào?','tan α equals:'), 'sin α / cos α', ['cos α / sin α', 'sin α · cos α', '1 / sin α']],
    [T2('Với góc nhọn α, sin²α + cos²α bằng:','For an acute angle α, sin²α + cos²α equals:'), '1', ['0', '2', 'tan α']],
    [T2('"Giải tam giác vuông" nghĩa là gì?','What does "solving a right triangle" mean?'), T2('Tìm tất cả các cạnh và các góc chưa biết','Finding all the unknown sides and angles'), [T2('Vẽ tam giác','Drawing the triangle'), T2('Tính diện tích','Finding its area'), T2('Tìm trung điểm các cạnh','Finding the midpoints')]]]);
  return G4(tp, q, o7(ans, wr)); };
const g9Circle = () => { const tp=T2('Đường tròn: dây, tiếp tuyến, góc ở tâm, góc nội tiếp','Circles: chords, tangents, central and inscribed angles'), k=rnd(7);
  if(k===0){ const c=2*randInt(10,80); return G4(tp, T2(`Góc ở tâm chắn cung AB có số đo ${c}°. Góc nội tiếp chắn cung AB có số đo:`,`A central angle on arc AB is ${c}°. An inscribed angle on the same arc is:`), o7(`${c/2}°`, [`${c}°`, `${c*2>360?c/2+10:c*2}°`, `${180-c/2}°`, `${c/2+5}°`]), {ex:T2('Góc nội tiếp bằng nửa góc ở tâm cùng chắn một cung.','An inscribed angle is half the central angle on the same arc.')}); }
  if(k===1){ const t=randInt(1,4), [x,y,z]=pick([[3,4,5],[5,12,13],[6,8,10]]).map(v=>v*t); return G4(tp, T2(`Đường tròn tâm O bán kính ${z} cm có dây AB dài ${2*y} cm. Khoảng cách từ O đến dây AB là:`,`A circle with centre O and radius ${z} cm has a chord AB of ${2*y} cm. The distance from O to AB is:`), o7(`${x} cm`, [`${y} cm`, `${z} cm`, `${x+1} cm`, `${z-y+ (z-y===x?2:0)} cm`])); }
  if(k===2){ const R=randInt(3,9), d=randInt(1,14), ans=d<R?T2('Cắt nhau tại hai điểm','They cross at two points'):d===R?T2('Tiếp xúc nhau','They touch'):T2('Không giao nhau','They do not meet');
    return G4(tp, T2(`Đường tròn bán kính ${R} cm, khoảng cách từ tâm đến đường thẳng a là ${d} cm. Đường thẳng a và đường tròn:`,`A circle has radius ${R} cm and its centre is ${d} cm from line a. The line and the circle:`), o7(ans, [T2('Cắt nhau tại hai điểm','They cross at two points'), T2('Tiếp xúc nhau','They touch'), T2('Không giao nhau','They do not meet'), T2('Trùng nhau','They coincide')].filter(v=>v!==ans))); }
  if(k===3){ const R=pick([3,6,9,12,18]), n=pick([30,60,90,120]), l=R*n/180; return G4(tp, T2(`Độ dài cung ${n}° của đường tròn bán kính ${R} cm là:`,`The length of a ${n}° arc of a circle of radius ${R} cm is:`), o7(pi9(fr(R*n,180),'cm'), [pi9(fr(R*n,360),'cm'), pi9(fr(R*n,90),'cm'), pi9(R,'cm'), pi9(fr(R*R*n,360),'cm'), pi9(2*R,'cm')].filter(v=>v!==pi9(fr(R*n,180),'cm'))), {ex:'l = πRn / 180'}); }
  if(k===4){ const R=pick([2,3,4,6]), n=pick([90,60,120,180,45].filter(v=>(R*R*v)%360===0 || true)); return G4(tp, T2(`Diện tích hình quạt tròn bán kính ${R} cm, cung ${n}° là:`,`The area of a sector of radius ${R} cm and angle ${n}° is:`), o7(pi9(fr(R*R*n,360),'cm²'), [pi9(fr(R*n,180),'cm²'), pi9(R*R,'cm²'), pi9(fr(R*R*n,180),'cm²'), pi9(fr(R*n,360),'cm²')].filter(v=>v!==pi9(fr(R*R*n,360),'cm²'))), {ex:'S = πR²n / 360'}); }
  if(k===5){ const R=randInt(4,9), r=randInt(1,3), w=rnd(3), d=[R+r, R-r, R+r+randInt(1,4)][w], ans=[T2('Tiếp xúc ngoài','They touch externally'), T2('Tiếp xúc trong','They touch internally'), T2('Ở ngoài nhau','They lie outside each other')][w];
    return G4(tp, T2(`Hai đường tròn có bán kính ${R} cm và ${r} cm, khoảng cách hai tâm là ${d} cm. Hai đường tròn:`,`Two circles have radii ${R} cm and ${r} cm and their centres are ${d} cm apart. The circles:`), o7(ans, [T2('Tiếp xúc ngoài','They touch externally'), T2('Tiếp xúc trong','They touch internally'), T2('Ở ngoài nhau','They lie outside each other'), T2('Cắt nhau','They cross')].filter(v=>v!==ans))); }
  const [q,ans,wr]=pick([[T2('Góc nội tiếp chắn nửa đường tròn có số đo bao nhiêu?','An inscribed angle on a semicircle measures:'), '90°', ['180°','45°','60°']],
    [T2('Tiếp tuyến của đường tròn có tính chất gì?','A tangent to a circle is:'), T2('Vuông góc với bán kính đi qua tiếp điểm','Perpendicular to the radius at the point of contact'), [T2('Song song với bán kính','Parallel to the radius'), T2('Đi qua tâm','Through the centre'), T2('Cắt đường tròn tại hai điểm','Crossing the circle twice')]],
    [T2('Dây lớn nhất của đường tròn là gì?','The longest chord of a circle is the:'), T2('Đường kính','Diameter'), [T2('Bán kính','Radius'), T2('Tiếp tuyến','Tangent'), T2('Cung','Arc')]],
    [T2('Hai tiếp tuyến của đường tròn cắt nhau tại M thì M có tính chất gì?','Two tangents to a circle meet at M. Then M is:'), T2('Cách đều hai tiếp điểm','The same distance from both points of contact'), [T2('Là tâm đường tròn','The centre'), T2('Nằm trên đường tròn','On the circle'), T2('Nằm trong đường tròn','Inside the circle')]],
    [T2('Các góc nội tiếp cùng chắn một cung thì thế nào?','Inscribed angles on the same arc are:'), T2('Bằng nhau','Equal'), [T2('Bù nhau','Supplementary'), T2('Phụ nhau','Complementary'), T2('Gấp đôi nhau','Double each other')]],
    [T2('Số đo của nửa đường tròn là bao nhiêu?','The measure of a semicircle is:'), '180°', ['90°','360°','270°']]]);
  return G4(tp, q, o7(ans, wr)); };
const g9Cyclic = () => { const tp=T2('Tứ giác nội tiếp, đa giác đều','Cyclic quadrilaterals and regular polygons'), k=rnd(4);
  if(k===0){ const A=randInt(50,130); if(A===90) return null; return G4(tp, T2(`Tứ giác ABCD nội tiếp đường tròn, Â = ${A}°. Góc C bằng:`,`ABCD is a cyclic quadrilateral with A = ${A}°. Angle C is:`), o7(`${180-A}°`, [`${A}°`, `${360-A}°`, `${190-A}°`, '90°']), {ex:T2('Hai góc đối của tứ giác nội tiếp có tổng bằng 180°.','Opposite angles of a cyclic quadrilateral add up to 180°.')}); }
  if(k===1){ const n=pick([3,4,5,6,8,9,10,12]), ang=(n-2)*180/n, nm={3:T2('tam giác đều','an equilateral triangle'),4:T2('hình vuông','a square'),5:T2('ngũ giác đều','a regular pentagon'),6:T2('lục giác đều','a regular hexagon'),8:T2('bát giác đều','a regular octagon'),9:T2('đa giác đều 9 cạnh','a regular 9-sided polygon'),10:T2('thập giác đều','a regular decagon'),12:T2('đa giác đều 12 cạnh','a regular 12-sided polygon')}[n];
    return G4(tp, T2(`Mỗi góc của ${nm} có số đo:`,`Each angle of ${nm} measures:`), o7(`${ang}°`, [`${360/n}°`, `${ang+10}°`, `${ang-30}°`, `${ang-15}°`, '100°'].filter(v=>v!==`${ang}°`)), {ex:'(n − 2) · 180° / n'}); }
  if(k===2){ const n=pick([3,4,5,6,8,10,12]); return G4(tp, T2(`Phép quay tâm O giữ nguyên một đa giác đều ${n} cạnh tâm O khi góc quay nhỏ nhất bằng:`,`The smallest rotation about its centre that maps a regular ${n}-sided polygon onto itself is:`), o7(`${360/n}°`, [`${(n-2)*180/n}°`, `${720/n}°`, `${360/n+15}°`, '360°'].filter(v=>v!==`${360/n}°`))); }
  const [q,ans,wr]=pick([[T2('Tứ giác nội tiếp là tứ giác thế nào?','A cyclic quadrilateral is one whose:'), T2('Bốn đỉnh cùng nằm trên một đường tròn','Four vertices lie on one circle'), [T2('Bốn cạnh bằng nhau','Four sides are equal'), T2('Hai đường chéo vuông góc','Diagonals are perpendicular'), T2('Bốn cạnh tiếp xúc một đường tròn','Four sides touch one circle')]],
    [T2('Hình nào luôn nội tiếp được đường tròn?','Which shape can always be inscribed in a circle?'), T2('Hình chữ nhật','A rectangle'), [T2('Hình thoi không vuông','A non-square rhombus'), T2('Hình bình hành không vuông','A non-rectangular parallelogram'), T2('Hình thang không cân','A non-isosceles trapezium')]],
    [T2('Tâm đường tròn ngoại tiếp tam giác là giao điểm của ba đường nào?','The circumcentre of a triangle is where which three lines meet?'), T2('Ba đường trung trực','The perpendicular bisectors'), [T2('Ba đường phân giác','The angle bisectors'), T2('Ba đường cao','The altitudes'), T2('Ba đường trung tuyến','The medians')]],
    [T2('Tâm đường tròn nội tiếp tam giác là giao điểm của ba đường nào?','The incentre of a triangle is where which three lines meet?'), T2('Ba đường phân giác','The angle bisectors'), [T2('Ba đường trung trực','The perpendicular bisectors'), T2('Ba đường cao','The altitudes'), T2('Ba đường trung tuyến','The medians')]],
    [T2('Đa giác đều là đa giác thế nào?','A regular polygon has:'), T2('Tất cả các cạnh bằng nhau và tất cả các góc bằng nhau','All sides equal and all angles equal'), [T2('Chỉ các cạnh bằng nhau','Only equal sides'), T2('Chỉ các góc bằng nhau','Only equal angles'), T2('Bốn cạnh','Four sides')]],
    [T2('Tâm đường tròn ngoại tiếp tam giác vuông nằm ở đâu?','Where is the circumcentre of a right triangle?'), T2('Trung điểm cạnh huyền','At the midpoint of the hypotenuse'), [T2('Đỉnh góc vuông','At the right-angle vertex'), T2('Bên ngoài tam giác','Outside the triangle'), T2('Trọng tâm','At the centroid')]]]);
  return G4(tp, q, o7(ans, wr)); };
const g9Solid = () => { const tp=T2('Hình trụ, hình nón, hình cầu','Cylinders, cones and spheres'), k=rnd(6), r=randInt(2,6), h=randInt(3,10);
  if(k===0) return G4(tp, T2(`Hình trụ có bán kính đáy ${r} cm, chiều cao ${h} cm. Thể tích là:`,`A cylinder has base radius ${r} cm and height ${h} cm. Its volume is:`), o7(pi9(r*r*h,'cm³'), [pi9(2*r*h,'cm³'), pi9(r*h,'cm³'), pi9(r*r*h*2,'cm³'), pi9(r*r+h,'cm³'), pi9(r*r*h+r,'cm³')].filter(v=>v!==pi9(r*r*h,'cm³'))), {ex:'V = πr²h'});
  if(k===1) return G4(tp, T2(`Hình trụ có bán kính đáy ${r} cm, chiều cao ${h} cm. Diện tích xung quanh là:`,`A cylinder has base radius ${r} cm and height ${h} cm. Its lateral area is:`), o7(pi9(2*r*h,'cm²'), [pi9(r*h,'cm²'), pi9(r*r*h,'cm²'), pi9(2*r*h+r,'cm²'), pi9(4*r*h,'cm²'), pi9(2*r+h,'cm²')].filter(v=>v!==pi9(2*r*h,'cm²'))), {ex:'Sxq = 2πrh'});
  if(k===2){ const hh=3*randInt(1,4); return G4(tp, T2(`Hình nón có bán kính đáy ${r} cm, chiều cao ${hh} cm. Thể tích là:`,`A cone has base radius ${r} cm and height ${hh} cm. Its volume is:`), o7(pi9(r*r*hh/3,'cm³'), [pi9(r*r*hh,'cm³'), pi9(r*hh,'cm³'), pi9(r*r*hh/3+r,'cm³'), pi9(2*r*hh,'cm³'), pi9(r*r*hh*2,'cm³')].filter(v=>v!==pi9(r*r*hh/3,'cm³'))), {ex:'V = 1/3 · πr²h'}); }
  if(k===3){ const [x,y,z]=pick([[3,4,5],[6,8,10],[5,12,13]]); return G4(tp, T2(`Hình nón có bán kính đáy ${x} cm, chiều cao ${y} cm. Diện tích xung quanh là:`,`A cone has base radius ${x} cm and height ${y} cm. Its lateral area is:`), o7(pi9(x*z,'cm²'), [pi9(x*y,'cm²'), pi9(2*x*z,'cm²'), pi9(x*x,'cm²'), pi9(y*z,'cm²')]), {ex:T2(`Đường sinh l = ${z} cm; Sxq = πrl`,`Slant height l = ${z} cm; lateral area = πrl`)}); }
  if(k===4) return G4(tp, T2(`Mặt cầu bán kính ${r} cm có diện tích:`,`A sphere of radius ${r} cm has surface area:`), o7(pi9(4*r*r,'cm²'), [pi9(r*r,'cm²'), pi9(2*r*r,'cm²'), pi9(4*r,'cm²'), pi9(4*r*r+r,'cm²')]), {ex:'S = 4πR²'});
  const R=pick([3,6]); return G4(tp, T2(`Hình cầu bán kính ${R} cm có thể tích:`,`A sphere of radius ${R} cm has volume:`), o7(pi9(4*R**3/3,'cm³'), [pi9(4*R*R,'cm³'), pi9(R**3,'cm³'), pi9(4*R**3,'cm³'), pi9(R**3/3,'cm³')]), {ex:'V = 4/3 · πR³'}); };
const g9Stat = () => { const tp=T2('Tần số, tần số tương đối, xác suất','Frequency, relative frequency and probability'), k=rnd(5);
  if(k===0){ const N=pick([20,25,40,50]), f=randInt(2,N/2-1), p=f*100/N; return G4(tp, T2(`Trong ${N} học sinh, có ${f} bạn đạt điểm 10. Tần số tương đối của điểm 10 là:`,`${f} of ${N} pupils scored 10. The relative frequency of the score 10 is:`), o7(`${dec(p)}%`, [`${f}%`, `${dec(100-p)}%`, `${dec(p/2)}%`, `${dec(p+5)}%`].filter(v=>v!==`${dec(p)}%`))); }
  if(k===1){ const s=randInt(3,11), w=6-Math.abs(s-7); return G4(tp, T2(`Gieo hai con xúc xắc cân đối. Xác suất để tổng số chấm bằng ${s} là:`,`Two fair dice are rolled. The probability that the total is ${s} is:`), o7(fr(w,36), [fr(1,6), fr(w+1,36), fr(s,36), fr(1,12), fr(1,36), fr(w,12)].filter(v=>v!==fr(w,36))), {ex:T2(`Không gian mẫu có 36 kết quả, có ${w} kết quả thuận lợi.`,`There are 36 outcomes and ${w} of them are favourable.`)}); }
  if(k===2){ const r=randInt(2,6), b=randInt(2,6), g=randInt(1,5); return G4(tp, T2(`Hộp có ${r} bi đỏ, ${b} bi xanh và ${g} bi vàng. Lấy ngẫu nhiên một viên. Xác suất lấy được bi không phải màu đỏ là:`,`A box has ${r} red, ${b} blue and ${g} yellow marbles. One is taken at random. The probability that it is not red is:`), o7(fr(b+g,r+b+g), [fr(r,r+b+g), fr(b,r+b+g), fr(g,r+b+g), fr(1,3), fr(1,2)].filter(v=>v!==fr(b+g,r+b+g)))); }
  if(k===3){ const [q,ans,wr]=pick([[T2('Gieo một đồng xu hai lần. Không gian mẫu có bao nhiêu kết quả?','A coin is tossed twice. How many outcomes are in the sample space?'), '4', ['2','3','6']],
      [T2('Gieo hai con xúc xắc. Không gian mẫu có bao nhiêu kết quả?','Two dice are rolled. How many outcomes are in the sample space?'), '36', ['12','6','18']],
      [T2('Gieo một đồng xu hai lần. Xác suất để cả hai lần đều ra mặt sấp là:','A coin is tossed twice. The probability of two tails is:'), '1/4', ['1/2','1/3','3/4']],
      [T2('Gieo một đồng xu hai lần. Xác suất để có ít nhất một lần ra mặt ngửa là:','A coin is tossed twice. The probability of at least one head is:'), '3/4', ['1/4','1/2','1']],
      [T2('Gieo một đồng xu ba lần. Không gian mẫu có bao nhiêu kết quả?','A coin is tossed three times. How many outcomes are in the sample space?'), '8', ['6','3','9']]]);
    return G4(tp, q, o7(ans, wr)); }
  const [q,ans,wr]=pick([[T2('Tần số của một giá trị là gì?','What is the frequency of a value?'), T2('Số lần giá trị đó xuất hiện trong mẫu dữ liệu','The number of times it appears in the data'), [T2('Giá trị lớn nhất','The largest value'), T2('Tổng tất cả các giá trị','The sum of all values'), T2('Số các giá trị khác nhau','The number of different values')]],
    [T2('Tổng các tần số tương đối của tất cả các giá trị bằng:','The relative frequencies of all values add up to:'), '100%', ['50%','10%','0%']],
    [T2('Biểu đồ nào thường dùng để biểu diễn bảng tần số tương đối?','Which chart usually shows relative frequencies?'), T2('Biểu đồ hình quạt tròn','A pie chart'), [T2('Bản đồ','A map'), T2('Sơ đồ cây','A tree diagram'), T2('Sơ đồ tư duy','A mind map')]],
    [T2('Khi ghép nhóm số liệu, nhóm [40; 50) chứa những giá trị nào?','In grouped data, the class [40; 50) contains values:'), T2('Từ 40 đến dưới 50','From 40 up to but not including 50'), [T2('Từ 40 đến 50, kể cả 50','From 40 to 50 inclusive'), T2('Lớn hơn 40 và lớn hơn 50','Greater than 40 and greater than 50'), T2('Chỉ 40 và 50','Only 40 and 50')]],
    [T2('Không gian mẫu của một phép thử là gì?','What is the sample space of an experiment?'), T2('Tập hợp tất cả các kết quả có thể xảy ra','The set of all possible outcomes'), [T2('Kết quả hay xảy ra nhất','The most likely outcome'), T2('Số lần thực hiện phép thử','The number of trials'), T2('Một biến cố bất kì','Any event')]]]);
  return G4(tp, q, o7(ans, wr)); };
const MATH9 = [g9Sys, g9Sys, g9Prod, g9Prod, g9Ineq, g9Ineq, g9Root, g9Root, g9Quad, g9Quad, g9Quad, g9Trig, g9Trig, g9Circle, g9Circle, g9Circle, g9Cyclic, g9Cyclic, g9Solid, g9Solid, g9Stat, g9Stat].map(safe4);
/* TOÁN LỚP 10 (CT 2018): mệnh đề – tập hợp, bất phương trình bậc nhất hai ẩn, hệ thức lượng trong tam giác, vectơ, các số đặc trưng của mẫu số liệu,
   hàm số – dấu tam thức bậc hai – phương trình quy về bậc hai, đường thẳng – đường tròn – ba đường conic, quy tắc đếm – hoán vị – nhị thức Newton, xác suất cổ điển. */
const set10 = a => '{' + a.join('; ') + '}';
const C10 = (n,k) => { let c=1; for(let i=0;i<k;i++) c=c*(n-i)/(i+1); return Math.round(c); };
const g10Set = () => { const tp=T2('Mệnh đề và tập hợp','Statements and sets'), k=rnd(6);
  if(k<3){ const all=[1,2,3,4,5,6,7,8,9], A=all.filter(()=>Math.random()<0.5), B=all.filter(()=>Math.random()<0.5), I=A.filter(x=>B.includes(x)), U=all.filter(x=>A.includes(x)||B.includes(x)), D=A.filter(x=>!B.includes(x));
    if(A.length<3 || B.length<3 || I.length<1 || D.length<1 || I.length===A.length) return null;
    const [sym,ans]=[['A ∩ B',I],['A ∪ B',U],['A \\ B',D]][k];
    return G4(tp, T2(`Cho A = ${set10(A)}, B = ${set10(B)}. Tập hợp ${sym} là:`,`Let A = ${set10(A)}, B = ${set10(B)}. The set ${sym} is:`), o7(set10(ans), [I,U,D,B.filter(x=>!A.includes(x)),A,B].map(set10).filter(v=>v!==set10(ans) && v!=='{}'))); }
  if(k===3){ const n=randInt(2,6); return G4(tp, T2(`Tập hợp có ${n} phần tử thì có bao nhiêu tập hợp con?`,`How many subsets does a set with ${n} elements have?`), o7(2**n, [2*n, n*n===2**n?n*n+1:n*n, 2**n-1, n+1, 2**(n+1)]), {ex:`2${SUP6(n)} = ${2**n}`}); }
  if(k===4){ const a=randInt(-5,0), b=randInt(3,8), c=randInt(1,2), d=randInt(9,12); return G4(tp, m9(`[${a}; ${b}) ∩ (${c}; ${d}] = ?`), o7(`(${c}; ${b})`, [`[${c}; ${b}]`, m9(`[${a}; ${d}]`), `(${b}; ${d}]`, m9(`[${a}; ${c})`)])); }
  const [q,ans,wr]=pick([[T2('Mệnh đề phủ định của "∀x ∈ ℝ, x² ≥ 0" là:','The negation of "∀x ∈ ℝ, x² ≥ 0" is:'), '∃x ∈ ℝ, x² < 0', ['∀x ∈ ℝ, x² < 0', '∃x ∈ ℝ, x² ≥ 0', '∀x ∈ ℝ, x² ≤ 0']],
    [T2('Mệnh đề phủ định của "∃x ∈ ℝ, x + 1 = 0" là:','The negation of "∃x ∈ ℝ, x + 1 = 0" is:'), '∀x ∈ ℝ, x + 1 ≠ 0', ['∃x ∈ ℝ, x + 1 ≠ 0', '∀x ∈ ℝ, x + 1 = 0', '∃x ∈ ℝ, x + 1 > 0']],
    [T2('Câu nào là mệnh đề?','Which is a statement (proposition)?'), T2('Số 7 là số nguyên tố.','7 is a prime number.'), [T2('Hôm nay trời đẹp quá!','What a lovely day!'), T2('Bạn học lớp mấy?','Which class are you in?'), T2('Hãy mở sách ra.','Open your book.')]],
    [T2('Mệnh đề "P ⇒ Q" chỉ sai khi nào?','When is "P ⇒ Q" false?'), T2('P đúng và Q sai','P is true and Q is false'), [T2('P sai và Q đúng','P is false and Q is true'), T2('P sai và Q sai','Both are false'), T2('P đúng và Q đúng','Both are true')]],
    [T2('Kí hiệu A ⊂ B có nghĩa là gì?','What does A ⊂ B mean?'), T2('Mọi phần tử của A đều thuộc B','Every element of A belongs to B'), [T2('A và B không có phần tử chung','A and B share no elements'), T2('Mọi phần tử của B đều thuộc A','Every element of B belongs to A'), T2('A có nhiều phần tử hơn B','A has more elements than B')]],
    [T2('Tập hợp rỗng có bao nhiêu phần tử?','How many elements does the empty set have?'), '0', ['1', '2', T2('Vô số','Infinitely many')]]]);
  return G4(tp, q, o7(ans, wr)); };
const g10Ineq2 = () => { const tp=T2('Bất phương trình bậc nhất hai ẩn','Linear inequalities in two unknowns'), k=rnd(3), a=randInt(1,4), b=randInt(1,4);
  if(k===0){ const c=randInt(6,14), ok=[], no=[]; for(let x=0;x<=5;x++) for(let y=0;y<=5;y++) (a*x+b*y<=c?ok:no).push(`(${x}; ${y})`);
    if(ok.length<1 || no.length<3) return null; const w=[]; while(w.length<3){ const v=pick(no); if(!w.includes(v)) w.push(v); }
    return G4(tp, T2(`Cặp số nào là nghiệm của bất phương trình ${a===1?'':a}x + ${b===1?'':b}y ≤ ${c}?`,`Which pair satisfies ${a===1?'':a}x + ${b===1?'':b}y ≤ ${c}?`), o7(pick(ok), w)); }
  if(k===1){ const pts=[[0,0],[randInt(3,6),0],[randInt(2,5),randInt(2,5)],[0,randInt(3,6)]], F=p=>a*p[0]+b*p[1], vals=pts.map(F), M=Math.max(...vals); if(vals.filter(v=>v===M).length>1) return null;
    return G4(tp, T2(`Miền nghiệm của một hệ bất phương trình là tứ giác có các đỉnh ${pts.map(p=>`(${p[0]}; ${p[1]})`).join(', ')}. Giá trị lớn nhất của F = ${a===1?'':a}x + ${b===1?'':b}y trên miền đó là:`,`The feasible region of a system is the quadrilateral with vertices ${pts.map(p=>`(${p[0]}; ${p[1]})`).join(', ')}. The greatest value of F = ${a===1?'':a}x + ${b===1?'':b}y on it is:`), o7(M, [...vals.filter(v=>v!==M && v!==0), M+a, M+b, M+a+b, M-1]), {ex:T2('F đạt giá trị lớn nhất tại một đỉnh của miền nghiệm.','F is greatest at a vertex of the region.')}); }
  const [q,ans,wr]=pick([[T2('Bất phương trình nào là bất phương trình bậc nhất hai ẩn?','Which is a linear inequality in two unknowns?'), '2x − 3y < 5', ['x² + y > 1', 'xy ≤ 4', '2x − 3 < 5']],
    [T2('Miền nghiệm của bất phương trình ax + by < c là gì?','The solution region of ax + by < c is:'), T2('Một nửa mặt phẳng không kể bờ','An open half-plane'), [T2('Một đường thẳng','A straight line'), T2('Một điểm','A single point'), T2('Một hình tròn','A disc')]],
    [T2('Điểm O(0; 0) thuộc miền nghiệm của bất phương trình nào?','O(0; 0) lies in the solution region of:'), 'x + y < 3', ['x + y > 3', '2x − y ≥ 1', 'x − 2y > 4']],
    [T2('Để xác định miền nghiệm của ax + by ≤ c, sau khi vẽ đường thẳng ax + by = c ta làm gì?','To find the region ax + by ≤ c, after drawing ax + by = c we:'), T2('Thử toạ độ một điểm không thuộc đường thẳng','Test a point not on the line'), [T2('Tô cả mặt phẳng','Shade the whole plane'), T2('Xoá đường thẳng','Erase the line'), T2('Vẽ thêm một đường tròn','Draw a circle')]]]);
  return G4(tp, q, o7(ans, wr)); };
const g10Tri = () => { const tp=T2('Hệ thức lượng trong tam giác','Triangle formulas: cosine rule, sine rule and area'), k=rnd(6);
  if(k===0){ const [b,c,a]=pick([[3,8,7],[5,8,7],[7,15,13],[8,15,13]]); return G4(tp, T2(`Tam giác ABC có AB = ${c}, AC = ${b}, Â = 60°. Độ dài BC là:`,`Triangle ABC has AB = ${c}, AC = ${b}, A = 60°. BC is:`), o7(a, [a+1, a-1, b+c, a+2, Math.abs(c-b)].filter(v=>v!==a)), {ex:'a² = b² + c² − 2bc · cos A'}); }
  if(k===1){ const [b,c,a]=pick([[3,5,7],[7,8,13],[5,16,19]]); return G4(tp, T2(`Tam giác ABC có AB = ${c}, AC = ${b}, Â = 120°. Độ dài BC là:`,`Triangle ABC has AB = ${c}, AC = ${b}, A = 120°. BC is:`), o7(a, [a+1, a-1, b+c, a-2]), {ex:'a² = b² + c² − 2bc · cos A'}); }
  if(k===2){ const b=2*randInt(2,6), c=randInt(3,9), A=pick([30,90,150]), S=A===90?b*c/2:b*c/4; return G4(tp, T2(`Tam giác ABC có AB = ${c}, AC = ${b}, Â = ${A}°. Diện tích tam giác là:`,`Triangle ABC has AB = ${c}, AC = ${b}, A = ${A}°. Its area is:`), o7(dec(S), [b*c, A===90?b*c/4:b*c/2, S+b, b+c].filter(v=>v!==S).map(dec)), {ex:'S = 1/2 · bc · sin A'}); }
  if(k===3){ const a=randInt(3,12); return G4(tp, T2(`Tam giác ABC có BC = ${a}, Â = 30°. Bán kính đường tròn ngoại tiếp là:`,`Triangle ABC has BC = ${a}, A = 30°. Its circumradius is:`), o7(a, [2*a, dec(a/2), a+1, a*a]), {ex:'a / sin A = 2R'}); }
  if(k===4){ const [x,y,z,S]=pick([[3,4,5,6],[6,8,10,24],[5,12,13,30],[13,14,15,84],[9,10,17,36],[7,15,20,42]]); return G4(tp, T2(`Tam giác có ba cạnh ${x}, ${y}, ${z}. Diện tích tam giác là:`,`A triangle has sides ${x}, ${y}, ${z}. Its area is:`), o7(S, [S*2, x+y+z, S+6, S/2, S-4].filter(v=>v!==S)), {ex:T2('Công thức Heron: S = √(p(p − a)(p − b)(p − c))','Heron\'s formula: S = √(p(p − a)(p − b)(p − c))')}); }
  const [q,ans]=pick([['sin 120°','√3/2'],['cos 120°','−1/2'],['sin 150°','1/2'],['cos 150°','−√3/2'],['cos 135°','−√2/2'],['sin 135°','√2/2'],['cos 180°','−1'],['sin 180°','0'],['tan 135°','−1']]);
  return G4(tp, `${q} = ?`, o7(ans, ['1/2','−1/2','√3/2','−√3/2','√2/2','−√2/2','−1','0','1'].filter(v=>v!==ans).sort(()=>Math.random()-0.5).slice(0,3))); };
const g10Vec = () => { const tp=T2('Vectơ và toạ độ của vectơ','Vectors and their coordinates'), k=rnd(7), R=()=>randInt(-6,6), x1=R(), y1=R(), x2=R(), y2=R(), P=(x,y)=>m9(`(${x}; ${y})`);
  if(x1===x2 && y1===y2) return null;
  if(k===0) return G4(tp, T2(`Cho A${P(x1,y1)}, B${P(x2,y2)}. Toạ độ vectơ AB là:`,`Given A${P(x1,y1)}, B${P(x2,y2)}, the vector AB is:`), o7(P(x2-x1,y2-y1), [P(x1-x2,y1-y2), P(x1+x2,y1+y2), P(x2-x1,y1-y2), P(x2-x1+1,y2-y1)]));
  if(k===1) return G4(tp, T2(`Cho a = ${P(x1,y1)}, b = ${P(x2,y2)}. Toạ độ vectơ a + b là:`,`Given a = ${P(x1,y1)}, b = ${P(x2,y2)}, the vector a + b is:`), o7(P(x1+x2,y1+y2), [P(x1-x2,y1-y2), P(x1*x2,y1*y2), P(x1+y1,x2+y2), P(x1+x2,y1+y2+1), P(x1+x2-1,y1+y2)]));
  if(k===2) return G4(tp, T2(`Cho a = ${P(x1,y1)}, b = ${P(x2,y2)}. Tích vô hướng a · b bằng:`,`Given a = ${P(x1,y1)}, b = ${P(x2,y2)}, the dot product a · b is:`), o7(m9(x1*x2+y1*y2), [x1*x2-y1*y2, x1*y2+y1*x2, x1+x2+y1+y2, x1*x2+y1*y2+1, x1*x2+y1*y2-2].map(m9)), {ex:'a · b = x₁x₂ + y₁y₂'});
  if(k===3){ const t=randInt(1,3), [p,q,h]=pick([[3,4,5],[5,12,13],[8,6,10],[4,3,5]]).map(v=>v*t), s1=pick([1,-1]), s2=pick([1,-1]); return G4(tp, T2(`Độ dài của vectơ a = ${P(s1*p,s2*q)} là:`,`The length of a = ${P(s1*p,s2*q)} is:`), o7(h, [p+q, h+1, h-1, Math.abs(p-q)||2, h+2])); }
  if(k===4){ const mx=x1+x2, my=y1+y2; if(mx%2 || my%2) return null; return G4(tp, T2(`Cho A${P(x1,y1)}, B${P(x2,y2)}. Trung điểm của đoạn AB có toạ độ:`,`Given A${P(x1,y1)}, B${P(x2,y2)}, the midpoint of AB is:`), o7(P(mx/2,my/2), [P(mx,my), P((x2-x1),(y2-y1)), P(mx/2+1,my/2), P(my/2,mx/2+1), P(mx/2,my/2-1)])); }
  if(k===5){ const a=randInt(1,5), b=randInt(1,5), c=randInt(1,4); return G4(tp, T2(`Vectơ nào vuông góc với vectơ a = (${a}; ${b})?`,`Which vector is perpendicular to a = (${a}; ${b})?`), o7(m9(`(${-b*c}; ${a*c})`), [`(${a*c}; ${b*c})`, `(${b}; ${a})`, m9(`(${-a}; ${-b})`), `(${a+1}; ${b})`].filter(v=>v!==m9(`(${-b*c}; ${a*c})`))), {ex:T2('Hai vectơ vuông góc khi tích vô hướng bằng 0.','Two vectors are perpendicular when their dot product is 0.')}); }
  const [q,ans,wr]=pick([[T2('Với ba điểm A, B, C bất kì, vectơ AB + BC bằng:','For any points A, B, C, the vector AB + BC equals:'), 'AC', ['CA', 'BA', '0']],
    [T2('Với ba điểm O, A, B bất kì, vectơ OB − OA bằng:','For any points O, A, B, the vector OB − OA equals:'), 'AB', ['BA', 'OA', 'OB']],
    [T2('I là trung điểm của đoạn AB thì vectơ IA + IB bằng:','If I is the midpoint of AB, the vector IA + IB equals:'), T2('vectơ-không','the zero vector'), ['AB', 'BA', '2IA']],
    [T2('G là trọng tâm tam giác ABC thì vectơ GA + GB + GC bằng:','If G is the centroid of triangle ABC, GA + GB + GC equals:'), T2('vectơ-không','the zero vector'), ['3GA', 'AB', 'AC']],
    [T2('Hai vectơ bằng nhau khi nào?','When are two vectors equal?'), T2('Cùng hướng và cùng độ dài','Same direction and same length'), [T2('Cùng độ dài','Same length only'), T2('Cùng phương','Parallel only'), T2('Chung điểm đầu','Same starting point')]],
    [T2('ABCD là hình bình hành thì vectơ AB + AD bằng:','If ABCD is a parallelogram, AB + AD equals:'), 'AC', ['BD', 'CA', 'DB']]]);
  return G4(tp, q, o7(ans, wr)); };
const g10Stat = () => { const tp=T2('Các số đặc trưng của mẫu số liệu','Measures of a data set'), k=rnd(5), n=pick([5,7,9]), d=Array.from({length:n},()=>randInt(2,12)).sort((a,b)=>a-b), L=d.join('; ');
  if(k===0){ const s=d.reduce((a,b)=>a+b,0); if(s%n) return null; return G4(tp, T2(`Số trung bình của mẫu số liệu ${L} là:`,`The mean of ${L} is:`), o7(s/n, [s/n+1, s/n-1, d[(n-1)/2]===s/n?s/n+2:d[(n-1)/2], s/n+3, s])); }
  if(k===1){ const m=d[(n-1)/2]; return G4(tp, T2(`Trung vị của mẫu số liệu ${L} là:`,`The median of ${L} is:`), o7(m, [d[0], d[n-1], m+1, m-1, d[n-1]-d[0]].filter(v=>v!==m))); }
  if(k===2){ const r=d[n-1]-d[0]; return G4(tp, T2(`Khoảng biến thiên của mẫu số liệu ${L} là:`,`The range of ${L} is:`), o7(r, [d[n-1], d[0], r+1, d[n-1]+d[0], r-1].filter(v=>v!==r && v>=0))); }
  if(k===3){ const cnt={}; d.forEach(v=>cnt[v]=(cnt[v]||0)+1); const mx=Math.max(...Object.values(cnt)), modes=Object.keys(cnt).filter(v=>cnt[v]===mx); if(mx<2 || modes.length>1) return null; const mo=+modes[0];
    return G4(tp, T2(`Mốt của mẫu số liệu ${L} là:`,`The mode of ${L} is:`), o7(mo, [...new Set(d)].filter(v=>v!==mo).concat([mo+13, mo+15, mo+17]))); }
  const [q,ans,wr]=pick([[T2('Số đặc trưng nào đo mức độ phân tán của mẫu số liệu?','Which measure shows how spread out data are?'), T2('Độ lệch chuẩn','The standard deviation'), [T2('Số trung bình','The mean'), T2('Trung vị','The median'), T2('Mốt','The mode')]],
    [T2('Độ lệch chuẩn bằng gì của phương sai?','The standard deviation is which function of the variance?'), T2('Căn bậc hai','Its square root'), [T2('Bình phương','Its square'), T2('Một nửa','Half of it'), T2('Gấp đôi','Twice it')]],
    [T2('Khi mẫu số liệu có giá trị bất thường rất lớn, nên dùng số nào để đại diện?','When data have an extreme outlier, which measure represents them best?'), T2('Trung vị','The median'), [T2('Số trung bình','The mean'), T2('Giá trị lớn nhất','The maximum'), T2('Khoảng biến thiên','The range')]],
    [T2('Tứ phân vị thứ hai Q₂ chính là số nào?','The second quartile Q₂ is the:'), T2('Trung vị','Median'), [T2('Số trung bình','Mean'), T2('Mốt','Mode'), T2('Giá trị nhỏ nhất','Minimum')]],
    [T2('Khoảng tứ phân vị được tính thế nào?','How is the interquartile range found?'), 'Q₃ − Q₁', ['Q₃ + Q₁', 'Q₂ − Q₁', 'Q₃ − Q₂']],
    [T2('Số gần đúng a = 3,14 của π với độ chính xác d = 0,01 nghĩa là sai số tuyệt đối thế nào?','An approximation of π as 3.14 with accuracy d = 0.01 means the absolute error is:'), T2('Không vượt quá 0,01','At most 0.01'), [T2('Đúng bằng 0,01','Exactly 0.01'), T2('Lớn hơn 0,01','More than 0.01'), T2('Bằng 3,14','Equal to 3.14')]]]);
  return G4(tp, q, o7(ans, wr)); };
const g10Quad = () => { const tp=T2('Hàm số, dấu của tam thức bậc hai, phương trình quy về bậc hai','Functions, the sign of a quadratic and equations reducible to quadratics'), k=rnd(6), [p,q]=[randInt(-6,5), randInt(-5,7)].sort((a,b)=>a-b);
  const tri=(P,Q)=>m9(`x² ${tx8(-(P+Q))} ${sg8(P*Q)}`).replace(' + 0x','').replace(' − 0x','').replace(' + 0','').replace(' − 0','');
  if(k<2){ if(p===q) return null; const lt=k===0, ans=lt?m9(`${p} < x < ${q}`):T2(m9(`x < ${p} hoặc x > ${q}`),m9(`x < ${p} or x > ${q}`));
    return G4(tp, T2(`Tập nghiệm của bất phương trình ${tri(p,q)} ${lt?'<':'>'} 0 là:`,`The solution of ${tri(p,q)} ${lt?'<':'>'} 0 is:`), o7(ans, [m9(`${p} < x < ${q}`), T2(m9(`x < ${p} hoặc x > ${q}`),m9(`x < ${p} or x > ${q}`)), m9(`x > ${q}`), m9(`x < ${p}`), T2('Mọi x ∈ ℝ','All x ∈ ℝ')].filter(v=>v!==ans)), {ex:T2('Tam thức có a > 0: âm trong khoảng hai nghiệm, dương ngoài khoảng hai nghiệm.','With a > 0, the quadratic is negative between its roots and positive outside them.')}); }
  if(k===2){ const a=randInt(1,9), b=randInt(2,7); return G4(tp, `√(x + ${a}) = ${b}  ⇒  x = ?`, o7(b*b-a, [b-a, b*b+a, b*b, b+a, b*b-a+1].filter(v=>v!==b*b-a).map(m9)), {ex:T2('Bình phương hai vế rồi thử lại nghiệm.','Square both sides, then check the answer.')}); }
  if(k===3){ const a=pick([1,2,-1,-2]), h=randInt(-5,5); if(h===0) return null; const f=`y = ${a===1?'':a===-1?'−':m9(a)}x² ${tx8(-2*a*h)} ${sg8(randInt(1,9))}`; return G4(tp, T2(`Trục đối xứng của parabol ${f} là đường thẳng:`,`The axis of symmetry of the parabola ${f} is:`), o7(m9(`x = ${h}`), [m9(`x = ${-h}`), m9(`x = ${2*h}`), m9(`y = ${h}`), m9(`x = ${h+1}`)]), {ex:'x = −b / (2a)'}); }
  if(k===4){ const a=randInt(1,9); const [f,ans,wr]=pick([[`y = √(x − ${a})`, `[${a}; +∞)`, [`(${a}; +∞)`, `(−∞; ${a}]`, 'ℝ']], [`y = 1/(x − ${a})`, `ℝ \\ {${a}}`, ['ℝ', `[${a}; +∞)`, `ℝ \\ {−${a}}`]], [`y = 1/√(x − ${a})`, `(${a}; +∞)`, [`[${a}; +∞)`, `ℝ \\ {${a}}`, `(−∞; ${a})`]]]);
    return G4(tp, T2(`Tập xác định của hàm số ${f} là:`,`The domain of ${f} is:`), o7(ans, wr)); }
  const [qq,ans,wr]=pick([[T2('Tam thức f(x) = ax² + bx + c có Δ < 0 và a > 0 thì:','If f(x) = ax² + bx + c has Δ < 0 and a > 0, then:'), T2('f(x) > 0 với mọi x','f(x) > 0 for all x'), [T2('f(x) < 0 với mọi x','f(x) < 0 for all x'), T2('f(x) = 0 có hai nghiệm','f(x) = 0 has two roots'), T2('f(x) đổi dấu hai lần','f(x) changes sign twice')]],
    [T2('Parabol y = ax² + bx + c có bề lõm quay xuống khi nào?','When does the parabola y = ax² + bx + c open downwards?'), 'a < 0', ['a > 0', 'c < 0', 'b < 0']],
    [T2('Hàm số y = x² đồng biến trên khoảng nào?','On which interval is y = x² increasing?'), '(0; +∞)', ['(−∞; 0)', 'ℝ', '(−1; 1)']],
    [T2('Hàm số y = f(x) đồng biến trên khoảng (a; b) thì đồ thị trên khoảng đó thế nào?','If y = f(x) is increasing on (a; b), its graph there:'), T2('Đi lên từ trái sang phải','Rises from left to right'), [T2('Đi xuống từ trái sang phải','Falls from left to right'), T2('Nằm ngang','Is horizontal'), T2('Là một điểm','Is a single point')]],
    [T2('Parabol y = ax² + bx + c (a > 0) đạt giá trị nhỏ nhất tại đâu?','Where does the parabola y = ax² + bx + c (a > 0) reach its minimum?'), T2('Tại đỉnh, x = −b/(2a)','At the vertex, x = −b/(2a)'), [T2('Tại x = 0','At x = 0'), T2('Tại x = c','At x = c'), T2('Không có giá trị nhỏ nhất','It has no minimum')]]]);
  return G4(tp, qq, o7(ans, wr)); };
const g10Line = () => { const tp=T2('Đường thẳng, đường tròn, ba đường conic','Lines, circles and conics'), k=rnd(7), a=randInt(1,6), b=randInt(1,6), R=randInt(2,7), x0=randInt(-5,5), y0=randInt(-5,5);
  if(k===0){ const c=randInt(-9,9); return G4(tp, T2(`Một vectơ pháp tuyến của đường thẳng ${a===1?'':a}x − ${b===1?'':b}y ${sg8(c)} = 0 là:`.replace(' + 0 =',' =').replace(' − 0 =',' ='),`A normal vector of the line ${a===1?'':a}x − ${b===1?'':b}y ${sg8(c)} = 0 is:`.replace(' + 0 =',' =').replace(' − 0 =',' =')), o7(`(${a}; −${b})`, [`(${b}; ${a})`, `(${a}; ${b})`, `(−${b}; −${a})`, `(${b}; ${a+1})`])); }
  if(k===1){ const t=randInt(1,6), c=5*t-3*x0-4*y0; return G4(tp, T2(`Khoảng cách từ điểm M${m9(`(${x0}; ${y0})`)} đến đường thẳng 3x + 4y ${sg8(c)} = 0 là:`.replace(' + 0 =',' =').replace(' − 0 =',' ='),`The distance from M${m9(`(${x0}; ${y0})`)} to the line 3x + 4y ${sg8(c)} = 0 is:`.replace(' + 0 =',' =').replace(' − 0 =',' =')), o7(t, [5*t, t+1, t+2, t+5, 25*t]), {ex:'d = |ax₀ + by₀ + c| / √(a² + b²)'}); }
  if(k===2){ if(x0===0 || y0===0) return null; const eq=`(x ${sg8(-x0)})² + (y ${sg8(-y0)})² = ${R*R}`; return G4(tp, T2(`Đường tròn ${eq} có tâm và bán kính là:`,`The circle ${eq} has centre and radius:`), o7(m9(`I(${x0}; ${y0}), R = ${R}`), [m9(`I(${-x0}; ${-y0}), R = ${R}`), m9(`I(${x0}; ${y0}), R = ${R*R}`), m9(`I(${-x0}; ${-y0}), R = ${R*R}`), m9(`I(${y0}; ${x0}), R = ${R}`)].filter(v=>v!==m9(`I(${x0}; ${y0}), R = ${R}`)))); }
  if(k===3){ const [A,B,c]=pick([[5,4,3],[5,3,4],[13,12,5],[10,8,6],[10,6,8],[13,5,12]]); return G4(tp, T2(`Elip x²/${A*A} + y²/${B*B} = 1 có tiêu cự bằng:`,`The ellipse x²/${A*A} + y²/${B*B} = 1 has focal distance:`), o7(2*c, [c, 2*A, 2*B, A+B, 2*c+2].filter(v=>v!==2*c)), {ex:'c² = a² − b²;  F₁F₂ = 2c'}); }
  if(k===4){ const p=2*randInt(1,6); return G4(tp, T2(`Parabol y² = ${2*p}x có tiêu điểm là:`,`The parabola y² = ${2*p}x has focus:`), o7(`F(${p/2}; 0)`, [`F(${p}; 0)`, `F(0; ${p/2})`, `F(${2*p}; 0)`, `F(−${p/2}; 0)`]), {ex:'y² = 2px,  F(p/2; 0)'}); }
  if(k===5){ const u1=randInt(2,5), u2=randInt(2,5); if(x0===0 || y0===0 || u1===u2) return null; return G4(tp, T2(`Đường thẳng đi qua A${m9(`(${x0}; ${y0})`)} và có vectơ chỉ phương u = (${u1}; ${u2}) có phương trình tham số:`,`The line through A${m9(`(${x0}; ${y0})`)} with direction vector u = (${u1}; ${u2}) has parametric equations:`), o7(m9(`x = ${x0} + ${u1}t;  y = ${y0} + ${u2}t`), [m9(`x = ${u1} + ${x0}t;  y = ${u2} + ${y0}t`), m9(`x = ${x0} + ${u2}t;  y = ${y0} + ${u1}t`), m9(`x = ${x0} − ${u2}t;  y = ${y0} + ${u1}t`), m9(`x = ${y0} + ${u1}t;  y = ${x0} + ${u2}t`)].map(v=>v.replace(/\+ −/g,'− ')).filter(v=>v!==m9(`x = ${x0} + ${u1}t;  y = ${y0} + ${u2}t`)))); }
  const [q,ans,wr]=pick([[T2('Hai đường thẳng vuông góc khi hai vectơ pháp tuyến của chúng thế nào?','Two lines are perpendicular when their normal vectors are:'), T2('Vuông góc với nhau','Perpendicular'), [T2('Cùng phương','Parallel'), T2('Bằng nhau','Equal'), T2('Cùng độ dài','The same length')]],
    [T2('Với điểm M thuộc elip có hai tiêu điểm F₁, F₂, đại lượng nào không đổi?','For a point M on an ellipse with foci F₁, F₂, which is constant?'), 'MF₁ + MF₂', ['MF₁ − MF₂', 'MF₁ · MF₂', 'MF₁ / MF₂']],
    [T2('Với điểm M thuộc hypebol có hai tiêu điểm F₁, F₂, đại lượng nào không đổi?','For a point M on a hyperbola with foci F₁, F₂, which is constant?'), '∣MF₁ − MF₂∣', ['MF₁ + MF₂', 'MF₁ · MF₂', 'MF₁ / MF₂']],
    [T2('Parabol là tập hợp các điểm thế nào?','A parabola is the set of points that are:'), T2('Cách đều tiêu điểm và đường chuẩn','The same distance from the focus and the directrix'), [T2('Cách đều hai tiêu điểm','The same distance from two foci'), T2('Cách tâm một khoảng không đổi','A fixed distance from the centre'), T2('Thẳng hàng','In a straight line')]],
    [T2('Phương trình nào là phương trình chính tắc của hypebol?','Which is the standard equation of a hyperbola?'), 'x²/a² − y²/b² = 1', ['x²/a² + y²/b² = 1', 'y² = 2px', 'x² + y² = R²']],
    [T2('Quỹ đạo các hành tinh quanh Mặt Trời có dạng đường gì?','What shape are the orbits of planets round the Sun?'), T2('Elip','An ellipse'), [T2('Parabol','A parabola'), T2('Hypebol','A hyperbola'), T2('Đường thẳng','A straight line')]]]);
  return G4(tp, q, o7(ans, wr)); };
const g10Count = () => { const tp=T2('Quy tắc đếm, hoán vị, nhị thức Newton','Counting rules, permutations and the binomial theorem'), k=rnd(7), a=randInt(3,7), b=randInt(2,6);
  if(k===0){ if(a===b) return null; return G4(tp, T2(`Có ${a} cái áo và ${b} cái quần. Có bao nhiêu cách chọn một bộ gồm một áo và một quần?`,`There are ${a} shirts and ${b} pairs of trousers. How many outfits of one shirt and one pair of trousers are there?`), o7(a*b, [a+b, a*b+a, a**2, a*b-b]), {ex:T2('Quy tắc nhân','The multiplication rule')}); }
  if(k===1){ if(a===b) return null; return G4(tp, T2(`Thư viện có ${a} cuốn truyện và ${b} cuốn thơ khác nhau. Có bao nhiêu cách chọn một cuốn để đọc?`,`A library has ${a} different story books and ${b} different poetry books. In how many ways can you pick one book?`), o7(a+b, [a*b, a+b+1, Math.abs(a-b), 2*(a+b)]), {ex:T2('Quy tắc cộng','The addition rule')}); }
  if(k===2){ const n=randInt(3,6), f=[1,1,2,6,24,120,720][n]; return G4(tp, T2(`Có bao nhiêu cách xếp ${n} bạn thành một hàng dọc?`,`In how many ways can ${n} pupils stand in a line?`), o7(f, [n*n, f/n, f*2, n*(n-1), 2**n].filter(v=>v!==f)), {ex:`${n}! = ${f}`}); }
  if(k===3){ const n=pick([4,5]), kk=randInt(1,n-1); return G4(tp, T2(`Hệ số của x${SUP6(kk)} trong khai triển (1 + x)${SUP6(n)} là:`,`The coefficient of x${SUP6(kk)} in the expansion of (1 + x)${SUP6(n)} is:`).replace(/x¹/g,'x'), o7(C10(n,kk), [n, kk, C10(n,kk)+1, n*kk, C10(n,kk)*2, 1].filter(v=>v!==C10(n,kk))), {ex:`C(${n}, ${kk}) = ${C10(n,kk)}`}); }
  if(k===4){ const n=randInt(4,9); return G4(tp, T2(`Khai triển (a + b)${SUP6(n)} có bao nhiêu số hạng?`,`How many terms are in the expansion of (a + b)${SUP6(n)}?`), o7(n+1, [n, n-1, 2*n, 2**n])); }
  if(k===5){ const n=randInt(5,9), d=n*(n-1); return G4(tp, T2(`Từ ${n} chữ số 1, 2, …, ${n} lập được bao nhiêu số có hai chữ số khác nhau?`,`How many two-digit numbers with different digits can be made from the digits 1, 2, …, ${n}?`), o7(d, [n*n, d/2, 2*n, d+n])); }
  const n=randInt(5,9); return G4(tp, T2(`Một lớp có ${n} bạn trong ban cán sự. Có bao nhiêu cách chọn ra 2 bạn đi trực nhật (không phân biệt thứ tự)?`,`A class committee has ${n} members. In how many ways can 2 be chosen for duty (order does not matter)?`), o7(C10(n,2), [n*(n-1), 2*n, n*n, C10(n,2)+n]), {ex:`C(${n}, 2) = ${C10(n,2)}`}); };
const g10Prob = () => { const tp=T2('Xác suất cổ điển','Classical probability'), k=rnd(5), r=randInt(2,5), b=randInt(2,5), n=r+b;
  if(k===0) return G4(tp, T2(`Hộp có ${r} bi đỏ và ${b} bi xanh. Lấy ngẫu nhiên đồng thời 2 viên. Xác suất để 2 viên cùng màu đỏ là:`,`A box has ${r} red and ${b} blue marbles. Two are taken at random together. The probability that both are red is:`), o7(fr(C10(r,2),C10(n,2)), [fr(C10(b,2),C10(n,2)), fr(r,n), fr(r*b,C10(n,2)), fr(2,n), fr(1,C10(n,2)), fr(r*r,n*n)].filter(v=>v!==fr(C10(r,2),C10(n,2)))), {ex:`C(${r}, 2) / C(${n}, 2)`});
  if(k===1) return G4(tp, T2(`Hộp có ${r} bi đỏ và ${b} bi xanh. Lấy ngẫu nhiên đồng thời 2 viên. Xác suất để 2 viên khác màu là:`,`A box has ${r} red and ${b} blue marbles. Two are taken at random together. The probability that they differ in colour is:`), o7(fr(r*b,C10(n,2)), [fr(C10(r,2),C10(n,2)), fr(C10(b,2),C10(n,2)), fr(r*b,n*n), fr(1,2), fr(1,n), fr(2,n)].filter(v=>v!==fr(r*b,C10(n,2)))), {ex:`${r} · ${b} / C(${n}, 2)`});
  if(k===2){ const [ev,cnt]=pick([[T2('số nguyên tố','a prime number'),3],[T2('số chẵn','an even number'),3],[T2('số lớn hơn 4','a number greater than 4'),2],[T2('số chia hết cho 3','a multiple of 3'),2],[T2('số nhỏ hơn 6','a number less than 6'),5]]);
    return G4(tp, T2(`Gieo một con xúc xắc cân đối. Xác suất để xuất hiện mặt có số chấm là ${ev} là:`,`A fair dice is rolled. The probability of getting ${ev} is:`), o7(fr(cnt,6), ['1/6','1/3','1/2','2/3','5/6'].filter(v=>v!==fr(cnt,6)))); }
  if(k===3){ const p=randInt(1,9); return G4(tp, T2(`Biến cố A có xác suất ${dec(p/10)}. Xác suất của biến cố đối của A là:`,`Event A has probability ${dec(p/10)}. The probability of its complement is:`), o7(dec((10-p)/10), [dec(p/10), dec(p===5?0.25:(10-p)/20), '1', dec(p===9?0.2:(p+1)/10)].filter(v=>v!==dec((10-p)/10))), {ex:'P(Ā) = 1 − P(A)'}); }
  const [q,ans,wr]=pick([[T2('Gieo một đồng xu cân đối ba lần. Xác suất để cả ba lần đều ra mặt ngửa là:','A fair coin is tossed three times. The probability of three heads is:'), '1/8', ['1/2','1/4','3/8']],
    [T2('Gieo hai con xúc xắc. Xác suất để hai mặt có số chấm giống nhau là:','Two dice are rolled. The probability of a double is:'), '1/6', ['1/36','1/12','1/3']],
    [T2('Xác suất của biến cố chắc chắn bằng bao nhiêu?','What is the probability of a certain event?'), '1', ['0','1/2','100']],
    [T2('Xác suất của biến cố không thể bằng bao nhiêu?','What is the probability of an impossible event?'), '0', ['1','1/2','−1']],
    [T2('Xác suất của một biến cố luôn nằm trong đoạn nào?','The probability of an event always lies in:'), '[0; 1]', ['[−1; 1]','[0; 100]','(1; +∞)']],
    [T2('Chọn ngẫu nhiên một số tự nhiên từ 1 đến 20. Xác suất chọn được số chia hết cho 5 là:','A whole number from 1 to 20 is chosen at random. The probability that it is a multiple of 5 is:'), '1/5', ['1/4','1/20','1/10']]]);
  return G4(tp, q, o7(ans, wr)); };
const MATH10 = [g10Set, g10Set, g10Ineq2, g10Tri, g10Tri, g10Vec, g10Vec, g10Vec, g10Stat, g10Stat, g10Quad, g10Quad, g10Quad, g10Line, g10Line, g10Line, g10Count, g10Count, g10Prob, g10Prob].map(safe4);
/* TOÁN LỚP 11 (CT 2018): góc lượng giác – công thức lượng giác, hàm số và phương trình lượng giác, dãy số – tổng cấp số cộng, cấp số nhân, giới hạn – hàm số liên tục,
   luỹ thừa – hàm số mũ – phương trình mũ và lôgarit, quy tắc tính đạo hàm – tiếp tuyến – đạo hàm cấp hai, quan hệ song song trong không gian,
   quan hệ vuông góc – khoảng cách – thể tích, mẫu số liệu ghép nhóm, quy tắc cộng và nhân xác suất. */
const sh11 = a => a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
const cf11 = a => a===1 ? '' : a===-1 ? '−' : m9(a);
const g11Angle = () => { const tp=T2('Góc lượng giác và công thức lượng giác','Trigonometric angles and formulas'), k=rnd(7);
  const D=[[30,'π/6'],[45,'π/4'],[60,'π/3'],[90,'π/2'],[120,'2π/3'],[135,'3π/4'],[150,'5π/6'],[180,'π'],[270,'3π/2'],[360,'2π']];
  if(k===0){ const [d,r]=pick(D); return G4(tp, T2(`Góc ${d}° đổi sang radian bằng:`,`${d}° in radians is:`), o7(r, sh11(D.map(x=>x[1])))); }
  if(k===1){ const [d,r]=pick(D); return G4(tp, T2(`Góc ${r} rad đổi sang độ bằng:`,`${r} rad in degrees is:`), o7(d+'°', sh11(D.map(x=>x[0]+'°')))); }
  if(k===2){ const [e,v]=pick([['sin 120°','√3/2'],['cos 120°','−1/2'],['sin 150°','1/2'],['cos 150°','−√3/2'],['sin 135°','√2/2'],['cos 135°','−√2/2'],['tan 135°','−1'],['cos 180°','−1'],['sin 270°','−1'],['sin 180°','0'],['cos 90°','0'],['tan 45°','1']]);
    return G4(tp, `${e} = ?`, o7(v, sh11(['1/2','−1/2','√3/2','−√3/2','√2/2','−√2/2','1','−1','0']))); }
  if(k===3){ const [a,b,c]=pick([[3,4,5],[4,3,5],[5,12,13],[12,5,13],[8,15,17],[15,8,17]]), t=rnd(2);
    return G4(tp, T2(`Cho sin α = ${a}/${c} và 90° < α < 180°. ${t?'tan':'cos'} α = ?`,`Given sin α = ${a}/${c} and 90° < α < 180°. ${t?'tan':'cos'} α = ?`),
      t ? o7(`−${a}/${b}`, [`${a}/${b}`,`−${b}/${a}`,`${b}/${a}`,`−${b}/${c}`]) : o7(`−${b}/${c}`, [`${b}/${c}`,`−${a}/${c}`,`${a}/${b}`,`−${a}/${b}`]),
      {ex:T2('Góc phần tư thứ II: sin α > 0, cos α < 0, tan α < 0.','Second quadrant: sin α > 0, cos α < 0, tan α < 0.')}); }
  if(k===4){ const [p,q]=pick([[1,3],[1,4],[2,3],[3,5],[1,5],[2,5]]);
    return G4(tp, T2(`Cho sin α = ${p}/${q}. cos 2α = ?`,`Given sin α = ${p}/${q}. cos 2α = ?`), o7(fr(q*q-2*p*p,q*q), [fr(2*p,q), fr(q*q-p*p,q*q), fr(p*p,q*q), '−'+fr(q*q-2*p*p,q*q), fr(2*p*p,q*q)]), {ex:'cos 2α = 1 − 2sin²α'}); }
  if(k===5){ const R=randInt(2,9), al=randInt(2,5); return G4(tp, T2(`Trên đường tròn bán kính ${R} cm, cung có số đo ${al} rad dài bao nhiêu?`,`On a circle of radius ${R} cm, how long is an arc of ${al} rad?`), o7(`${R*al} cm`, [`${R+al} cm`,`${R*al*2} cm`,`${R*R*al} cm`,`${R*al+R} cm`]), {ex:'l = R · α'}); }
  const [q,ans,wr]=pick([['sin²α + cos²α = ?','1',['0','2','sin 2α']],['sin 2α = ?','2 sin α cos α',['sin²α − cos²α','2 sin α','sin α + cos α']],
    ['cos 2α = ?','cos²α − sin²α',['2 sin α cos α','cos²α + sin²α','2 cos α']],['cos(a + b) = ?','cos a cos b − sin a sin b',['cos a cos b + sin a sin b','sin a cos b + cos a sin b','cos a + cos b']],
    ['sin(a + b) = ?','sin a cos b + cos a sin b',['sin a cos b − cos a sin b','cos a cos b − sin a sin b','sin a + sin b']],['sin(π − α) = ?','sin α',['−sin α','cos α','−cos α']],
    ['cos(−α) = ?','cos α',['−cos α','sin α','−sin α']],['sin(π/2 − α) = ?','cos α',['sin α','−cos α','−sin α']],
    [T2('Một vòng tròn lượng giác ứng với bao nhiêu radian?','How many radians make one full turn?'),'2π',['π','360','π/2']]]);
  return G4(tp, q, o7(ans, wr)); };
const g11Trig = () => { const tp=T2('Hàm số lượng giác và phương trình lượng giác','Trigonometric functions and equations'), k=rnd(5);
  if(k===0){ const a=randInt(2,6), b=randInt(-5,5)||3, mx=rnd(2);
    return G4(tp, T2(`Giá trị ${mx?'lớn':'nhỏ'} nhất của hàm số y = ${a} sin x ${sg8(b)} là:`,`The ${mx?'greatest':'least'} value of y = ${a} sin x ${sg8(b)} is:`), o7(m9(mx?a+b:b-a), [mx?b-a:a+b, a, b, a*b, a+b+1, b-a-1].map(m9)), {ex:'−1 ≤ sin x ≤ 1'}); }
  if(k===1){ const n=randInt(2,6), f=pick(['sin','cos']), per=(u,v)=>{ const g=gcd(u,v), p=u/g, d=v/g; return `${p===1?'':p}π${d===1?'':'/'+d}`; };
    return G4(tp, T2(`Chu kì tuần hoàn của hàm số y = ${f} ${n}x là:`,`The period of y = ${f} ${n}x is:`), o7(per(2,n), ['2π', `${n}π`, `${2*n}π`, per(1,n), per(4,n)])); }
  const [q,ans,wr]=pick([[T2('Tập xác định của hàm số y = tan x là:','The domain of y = tan x is:'), 'x ≠ π/2 + kπ', ['x ≠ kπ','x ≠ k2π','ℝ']],
    [T2('Tập xác định của hàm số y = cot x là:','The domain of y = cot x is:'), 'x ≠ kπ', ['x ≠ π/2 + kπ','x ≠ π/2 + k2π','ℝ']],
    [T2('Chu kì tuần hoàn của hàm số y = tan x là:','The period of y = tan x is:'), 'π', ['2π','π/2','4π']],
    [T2('Hàm số nào là hàm số chẵn?','Which function is even?'), 'y = cos x', ['y = sin x','y = tan x','y = cot x']],
    [T2('Tập giá trị của hàm số y = cos x là:','The range of y = cos x is:'), '[−1; 1]', ['ℝ','[0; 1]','(−1; 1)']],
    [T2('Nghiệm của phương trình sin x = 1 là:','The solutions of sin x = 1 are:'), 'x = π/2 + k2π', ['x = k2π','x = kπ','x = π/2 + kπ']],
    [T2('Nghiệm của phương trình cos x = 1 là:','The solutions of cos x = 1 are:'), 'x = k2π', ['x = π/2 + k2π','x = kπ','x = π + k2π']],
    [T2('Nghiệm của phương trình sin x = 0 là:','The solutions of sin x = 0 are:'), 'x = kπ', ['x = k2π','x = π/2 + kπ','x = π/2 + k2π']],
    [T2('Nghiệm của phương trình cos x = 0 là:','The solutions of cos x = 0 are:'), 'x = π/2 + kπ', ['x = kπ','x = k2π','x = π/2 + k2π']],
    [T2('Nghiệm của phương trình tan x = 1 là:','The solutions of tan x = 1 are:'), 'x = π/4 + kπ', ['x = π/4 + k2π','x = π/2 + kπ','x = kπ']],
    [T2('Nghiệm của phương trình cos x = 1/2 là:','The solutions of cos x = 1/2 are:'), 'x = ±π/3 + k2π', ['x = ±π/6 + k2π','x = ±π/3 + kπ','x = π/3 + kπ']],
    [T2('Nghiệm của phương trình sin x = 1/2 là:','The solutions of sin x = 1/2 are:'), T2('x = π/6 + k2π hoặc x = 5π/6 + k2π','x = π/6 + k2π or x = 5π/6 + k2π'), [T2('x = π/3 + k2π hoặc x = 2π/3 + k2π','x = π/3 + k2π or x = 2π/3 + k2π'), 'x = ±π/6 + k2π', 'x = π/6 + kπ']],
    [T2('Phương trình nào vô nghiệm?','Which equation has no solution?'), 'sin x = 2', ['sin x = 1/2','cos x = −1','tan x = 5']],
    [T2('Phương trình cos x = m có nghiệm khi nào?','When does cos x = m have solutions?'), '−1 ≤ m ≤ 1', ['m ≥ 0','m ≠ 0',T2('Với mọi m','For every m')]]]);
  return G4(tp, q, o7(ans, wr)); };
const g11Seq = () => { const tp=T2('Dãy số, tổng cấp số cộng và cấp số nhân','Sequences and sums of arithmetic and geometric progressions'), k=rnd(6), U=n=>`u<sub>${n}</sub>`;
  if(k===0){ const a=randInt(2,5), b=randInt(-9,9)||4, n=randInt(3,9); return G4(tp, T2(`Cho dãy số ${U('n')} = ${a}n² ${sg8(b)}. ${U(n)} = ?`,`Given ${U('n')} = ${a}n² ${sg8(b)}. ${U(n)} = ?`), o7(m9(a*n*n+b), [a*n+b, a*n*n, a*n*n-b, (a*n)**2+b, a*n*n+b+a].map(m9))); }
  if(k===1){ const u=randInt(-5,9), d=randInt(-3,6)||2, n=randInt(5,12), S=n*(2*u+(n-1)*d)/2;
    return G4(tp, T2(`Cấp số cộng có ${U(1)} = ${m9(u)}, d = ${m9(d)}. Tổng ${n} số hạng đầu là:`,`An arithmetic progression has ${U(1)} = ${m9(u)}, d = ${m9(d)}. The sum of the first ${n} terms is:`), o7(m9(S), [u+(n-1)*d, n*u, S+d, S-u, n*(u+(n-1)*d), S+n].map(m9)), {ex:'S<sub>n</sub> = n(2u₁ + (n − 1)d)/2'}); }
  if(k===2){ const u=randInt(1,3), q=pick([2,3]), n=randInt(3,6), S=u*(q**n-1)/(q-1);
    return G4(tp, T2(`Cấp số nhân có ${U(1)} = ${u}, q = ${q}. Tổng ${n} số hạng đầu là:`,`A geometric progression has ${U(1)} = ${u}, q = ${q}. The sum of the first ${n} terms is:`), o7(S, [u*q**n, u*q**(n-1), S+1, S-u, u*q*n, S+q]), {ex:'S<sub>n</sub> = u₁(qⁿ − 1)/(q − 1)'}); }
  if(k===3){ const u=randInt(-6,9), d=randInt(-5,7)||3, n=randInt(4,10); return G4(tp, T2(`Cấp số cộng có ${U(1)} = ${m9(u)} và ${U(n)} = ${m9(u+(n-1)*d)}. Công sai d = ?`,`An arithmetic progression has ${U(1)} = ${m9(u)} and ${U(n)} = ${m9(u+(n-1)*d)}. The common difference d = ?`), o7(m9(d), [d+1, d-1, -d, (n-1)*d, d+2, d*2].map(m9))); }
  if(k===4){ const u=randInt(1,5), q=pick([2,3,4,-2,-3]); return G4(tp, T2(`Cấp số nhân có ${U(2)} = ${m9(u*q)} và ${U(3)} = ${m9(u*q*q)}. Công bội q = ?`,`A geometric progression has ${U(2)} = ${m9(u*q)} and ${U(3)} = ${m9(u*q*q)}. The common ratio q = ?`), o7(m9(q), [-q, q+1, q-1, u*q*q-u*q, u, q*q].map(m9))); }
  const [q,ans,wr]=pick([[T2('Dãy số nào là cấp số cộng?','Which sequence is an arithmetic progression?'), '2; 5; 8; 11', ['1; 2; 4; 8','1; 4; 9; 16','1; 1; 2; 3']],
    [T2('Dãy số nào là cấp số nhân?','Which sequence is a geometric progression?'), '3; 6; 12; 24', ['2; 4; 6; 8','1; 4; 9; 16','1; 3; 6; 10']],
    [T2('Dãy số nào là dãy số tăng?','Which sequence is increasing?'), `${U('n')} = 2n + 1`, [`${U('n')} = 5 − n`, `${U('n')} = (−1)ⁿ`, `${U('n')} = 1/n`]],
    [T2('Dãy số nào là dãy số giảm?','Which sequence is decreasing?'), `${U('n')} = 1/n`, [`${U('n')} = n²`, `${U('n')} = (−1)ⁿ`, `${U('n')} = 3n − 2`]],
    [T2('Ba số a, b, c theo thứ tự lập thành cấp số cộng khi nào?','Three numbers a, b, c in order form an arithmetic progression when:'), 'a + c = 2b', ['ac = b²','a + b = c','a + c = b']],
    [T2('Ba số a, b, c theo thứ tự lập thành cấp số nhân khi nào?','Three numbers a, b, c in order form a geometric progression when:'), 'ac = b²', ['a + c = 2b','ab = c','ac = 2b']],
    [T2(`Dãy số ${U('n')} = 1/n bị chặn dưới bởi số nào?`,`The sequence ${U('n')} = 1/n is bounded below by:`), '0', ['1','2','10']]]);
  return G4(tp, q, o7(ans, wr)); };
const g11Limit = () => { const tp=T2('Giới hạn và hàm số liên tục','Limits and continuous functions'), k=rnd(7);
  if(k===0){ const a=randInt(1,9), c=randInt(2,9), b=randInt(-9,9)||5, d=randInt(1,9); return G4(tp, `lim (${cf11(a)}n ${sg8(b)})/(${c}n ${sg8(d)}) = ?`, o7(fr(a,c), [m9(fr(b,d)), fr(c,a), '0', '+∞', fr(a+1,c)]), {ex:T2('Chia cả tử và mẫu cho n.','Divide top and bottom by n.')}); }
  if(k===1){ const a=randInt(2,9), b=randInt(1,9), d=randInt(1,9), up=rnd(2);
    return G4(tp, up ? `lim (${a}n² ${sg8(b)})/(n ${sg8(d)}) = ?` : `lim (${a}n ${sg8(b)})/(n² ${sg8(d)}) = ?`, o7(up?'+∞':'0', [up?'0':'+∞', a, fr(b,d), a+b, '−∞'])); }
  if(k===2){ const a=randInt(1,4), b=randInt(-5,5)||2, c=randInt(-9,9)||1, x=randInt(-3,4)||2, v=a*x*x+b*x+c;
    return G4(tp, `lim<sub>x→${m9(x)}</sub> (${cf11(a)}x² ${tx8(b)} ${sg8(c)}) = ?`, o7(m9(v), [v+a, v-b, a*x+b*x+c, v+1, v-2, -v].map(m9))); }
  if(k===3){ const a=randInt(1,9); return G4(tp, `lim<sub>x→${a}</sub> (x² − ${a*a})/(x − ${a}) = ?`, o7(2*a, [a, 0, a*a, '+∞', 2*a+1]), {ex:`x² − ${a*a} = (x − ${a})(x + ${a})`}); }
  if(k===4){ const u=randInt(1,9), d=pick([2,3,4,5]); return G4(tp, T2(`Tổng của cấp số nhân lùi vô hạn có u₁ = ${u}, q = 1/${d} là:`,`The sum of the infinite geometric series with u₁ = ${u}, q = 1/${d} is:`), o7(fr(u*d,d-1), [fr(u,d-1), u*d, fr(u*(d-1),d), fr(u*d,d+1), u+1]), {ex:'S = u₁/(1 − q)'}); }
  if(k===5){ const a=randInt(1,9); return G4(tp, T2(`Hàm số f(x) = (x² − ${a*a})/(x − ${a}) khi x ≠ ${a} và f(${a}) = m. Hàm số liên tục tại x = ${a} khi m bằng:`,`f(x) = (x² − ${a*a})/(x − ${a}) for x ≠ ${a} and f(${a}) = m. f is continuous at x = ${a} when m equals:`), o7(2*a, [a, 0, a*a, 2*a+1, a+1])); }
  const [q,ans,wr]=pick([[T2('lim qⁿ = 0 khi nào?','When is lim qⁿ = 0?'), '∣q∣ < 1', ['∣q∣ > 1','q = 1','q > 1']],['lim 1/n = ?','0',['1','+∞','−1']],['lim (1/2)ⁿ = ?','0',['1/2','1','+∞']],['lim 2ⁿ = ?','+∞',['0','2','1']],
    [T2('Hàm số f liên tục tại x₀ khi nào?','When is f continuous at x₀?'), 'lim<sub>x→x₀</sub> f(x) = f(x₀)', ['f(x₀) = 0','lim<sub>x→x₀</sub> f(x) = 0',T2('f(x₀) không xác định','f(x₀) does not exist')]],
    [T2('Hàm số nào liên tục trên ℝ?','Which function is continuous on ℝ?'), 'y = x³ − 2x + 1', ['y = 1/x','y = tan x','y = 1/(x − 2)']],
    ['lim<sub>x→0⁺</sub> 1/x = ?','+∞',['0','−∞','1']],['lim<sub>x→+∞</sub> 1/x = ?','0',['+∞','1','−∞']],
    [T2('Hàm số y = 1/(x − 3) gián đoạn tại điểm nào?','Where is y = 1/(x − 3) discontinuous?'), 'x = 3', ['x = 0','x = −3','x = 1']]]);
  return G4(tp, q, o7(ans, wr)); };
const g11Exp = () => { const tp=T2('Luỹ thừa, hàm số mũ, phương trình mũ và lôgarit','Powers, exponential functions, exponential and logarithmic equations'), k=rnd(7), P=(b,e)=>`${b}<sup>${e}</sup>`, L=(a,x)=>`log<sub>${a}</sub> ${x}`;
  if(k===0){ const [b,e,v]=pick([[8,'2/3',4],[27,'2/3',9],[16,'3/4',8],[4,'3/2',8],[9,'3/2',27],[25,'1/2',5],[32,'2/5',4],[81,'3/4',27],[8,'1/3',2],[16,'1/4',2],[27,'1/3',3],[4,'5/2',32]]);
    return G4(tp, `${P(b,e)} = ?`, o7(v, sh11([2,3,4,5,6,8,9,12,16,18,27,32]))); }
  if(k===1){ const a=pick([2,3,5]), n=randInt(2,a===2?8:a===3?5:4); return G4(tp, T2(`Giải phương trình ${P(a,'x')} = ${a**n}.`,`Solve ${P(a,'x')} = ${a**n}.`), o7(`x = ${n}`, [n+1,n-1,n+2,a*n,a**n/a].map(v=>`x = ${v}`))); }
  if(k===2){ const a=pick([2,3]), n=randInt(3,5), b=randInt(1,6); return G4(tp, T2(`Giải phương trình ${P(a,'x + '+b)} = ${a**n}.`,`Solve ${P(a,'x + '+b)} = ${a**n}.`), o7(m9(`x = ${n-b}`), [n+b, n, b-n===n-b?n+1:b-n, n-b+1, n-b-1].map(v=>m9(`x = ${v}`)))); }
  if(k===3){ const a=pick([2,3,5,10]), n=randInt(1,a===2?6:a===3?4:3); return G4(tp, T2(`Giải phương trình ${L(a,'x')} = ${n}.`,`Solve ${L(a,'x')} = ${n}.`), o7(`x = ${a**n}`, [a*n, n**a, a**(n+1), a+n, a**n+a, a**n-1].map(v=>`x = ${v}`)), {ex:`x = ${P(a,n)}`}); }
  if(k===4){ const a=pick([2,3]), m=randInt(1,4), n=randInt(1,4); return G4(tp, `${L(a,a**m)} + ${L(a,a**n)} = ?`, o7(m+n, [m*n, m+n+1, m+n-1, a*(m+n), m+n+2]), {ex:T2('Tổng hai lôgarit cùng cơ số bằng lôgarit của tích.','The sum of two logs with the same base is the log of the product.')}); }
  if(k===5){ const n=randInt(2,5), half=rnd(2);
    return half ? G4(tp, T2(`Giải bất phương trình ${P('(1/2)','x')} > 1/${2**n}.`,`Solve ${P('(1/2)','x')} > 1/${2**n}.`), o7(`x < ${n}`, [`x > ${n}`,`x < −${n}`,`x > −${n}`,`x < ${2**n}`]), {ex:T2('Cơ số nhỏ hơn 1 nên bất phương trình đổi chiều.','The base is less than 1, so the inequality reverses.')})
      : G4(tp, T2(`Giải bất phương trình ${P(2,'x')} > ${2**n}.`,`Solve ${P(2,'x')} > ${2**n}.`), o7(`x > ${n}`, [`x < ${n}`,`x > ${2**n}`,`x ≥ ${n}`,`x > ${n+1}`])); }
  const [q,ans,wr]=pick([[T2(`Hàm số y = ${P('a','x')} đồng biến trên ℝ khi nào?`,`When is y = ${P('a','x')} increasing on ℝ?`), 'a > 1', ['0 < a < 1','a < 0','a = 1']],
    [T2(`Tập xác định của hàm số y = ${L('a','x')} là:`,`The domain of y = ${L('a','x')} is:`), '(0; +∞)', ['ℝ','[0; +∞)','(−∞; 0)']],
    [T2(`Tập giá trị của hàm số y = ${P('a','x')} là:`,`The range of y = ${P('a','x')} is:`), '(0; +∞)', ['ℝ','[0; +∞)','(1; +∞)']],
    [`${L('a','(bc)')} = ?`, `${L('a','b')} + ${L('a','c')}`, [`${L('a','b')} · ${L('a','c')}`, `${L('a','b')} − ${L('a','c')}`, `${L('a','(b + c)')}`]],
    [`${L('a','(b/c)')} = ?`, `${L('a','b')} − ${L('a','c')}`, [`${L('a','b')} + ${L('a','c')}`, `${L('a','b')} / ${L('a','c')}`, `${L('a','(b − c)')}`]],
    [`${P('a','m')} · ${P('a','n')} = ?`, P('a','m + n'), [P('a','mn'), P('a','m − n'), P('(2a)','m + n')]],[`(${P('a','m')})<sup>n</sup> = ?`, P('a','mn'), [P('a','m + n'), P('a','m − n'), P('a','m/n')]],
    [`${L('a','1')} = ?`, '0', ['1','a','−1']],[`${L('a','a')} = ?`, '1', ['0','a','2']],
    [T2(`Đồ thị hàm số y = ${P('a','x')} luôn đi qua điểm nào?`,`Which point does the graph of y = ${P('a','x')} always pass through?`), '(0; 1)', ['(1; 0)','(0; 0)','(1; 1)']],
    [T2(`Đồ thị hàm số y = ${L('a','x')} luôn đi qua điểm nào?`,`Which point does the graph of y = ${L('a','x')} always pass through?`), '(1; 0)', ['(0; 1)','(0; 0)','(1; 1)']]]);
  return G4(tp, q, o7(ans, wr)); };
const g11Deriv = () => { const tp=T2('Quy tắc tính đạo hàm, tiếp tuyến, đạo hàm cấp hai','Differentiation rules, tangents and second derivatives'), k=rnd(7);
  if(k===0){ const a=randInt(2,6), n=randInt(3,6); return G4(tp, `(${a}x${SUP6(n)})′ = ?`, o7(`${a*n}x${SUP6(n-1)}`, [`${a}x${SUP6(n-1)}`, `${a*n}x${SUP6(n)}`, `${a*(n-1)}x${SUP6(n-1)}`, `${n}x${SUP6(n-1)}`])); }
  if(k===1){ const b=randInt(-6,6)||3, x=randInt(-3,4)||1, v=2*x+b; return G4(tp, T2(`Hệ số góc của tiếp tuyến với đồ thị y = x² ${tx8(b)} tại điểm có hoành độ x₀ = ${m9(x)} là:`,`The slope of the tangent to y = x² ${tx8(b)} at x₀ = ${m9(x)} is:`), o7(m9(v), [x*x+b*x, 2*x, x+b, v+1, v-1, -v].map(m9)), {ex:T2('Hệ số góc k = y′(x₀).','Slope k = y′(x₀).')}); }
  if(k===2){ const a=randInt(1,3), b=randInt(-4,4)||2, x=randInt(-2,3)||1, v=6*a*x+2*b; return G4(tp, T2(`Cho f(x) = ${cf11(a)}x³ ${b<0?'−':'+'} ${cf11(Math.abs(b))}x². f″(${m9(x)}) = ?`,`Given f(x) = ${cf11(a)}x³ ${b<0?'−':'+'} ${cf11(Math.abs(b))}x². f″(${m9(x)}) = ?`), o7(m9(v), [3*a*x*x+2*b*x, 6*a*x, v+2, v-2, 6*a+2*b===v?v+6:6*a+2*b, -v].map(m9)), {ex:`f″(x) = ${6*a}x ${sg8(2*b)}`}); }
  if(k===3){ const a=randInt(2,7), t=rnd(3), E=s=>`e<sup>${s}</sup>`;
    return t===0 ? G4(tp, `(sin ${a}x)′ = ?`, o7(`${a}cos ${a}x`, [`cos ${a}x`, `−${a}cos ${a}x`, `${a}sin ${a}x`, `−${a}sin ${a}x`]))
      : t===1 ? G4(tp, `(cos ${a}x)′ = ?`, o7(`−${a}sin ${a}x`, [`${a}sin ${a}x`, `−sin ${a}x`, `${a}cos ${a}x`, `−${a}cos ${a}x`]))
      : G4(tp, `(${E(a+'x')})′ = ?`, o7(`${a}${E(a+'x')}`, [E(a+'x'), `${a}x${E(a+'x − 1')}`, `${a}${E('x')}`, `${E(a+'x')}/${a}`])); }
  if(k===4){ const a=randInt(2,5), b=randInt(-7,7)||1, n=randInt(2,4), u=`(${a}x ${sg8(b)})`; return G4(tp, `[${u}${SUP6(n)}]′ = ?`, o7(`${n*a}${u}${n>2?SUP6(n-1):''}`, [`${n}${u}${n>2?SUP6(n-1):''}`, `${n*a}${u}${SUP6(n)}`, `${a}${u}${n>2?SUP6(n-1):''}`, `${n*a}x${n>2?SUP6(n-1):''}`]), {ex:T2('Đạo hàm của hàm hợp: (uⁿ)′ = n·uⁿ⁻¹·u′.','Chain rule: (uⁿ)′ = n·uⁿ⁻¹·u′.')}); }
  if(k===5){ const a=randInt(2,5), b=randInt(1,9), t=randInt(1,5), v=2*a*t+b; return G4(tp, T2(`Một vật chuyển động theo phương trình s(t) = ${a}t² + ${b}t (s tính bằng mét, t tính bằng giây). Vận tốc tức thời tại t = ${t} s là:`,`An object moves with s(t) = ${a}t² + ${b}t (s in metres, t in seconds). Its instantaneous velocity at t = ${t} s is:`), o7(`${v} m/s`, [a*t*t+b*t, 2*a, a*t+b, v+b, 2*a*t, v+1].map(x=>`${x} m/s`)), {ex:`v(t) = s′(t) = ${2*a}t + ${b}`}); }
  const [q,ans,wr]=pick([['(u · v)′ = ?','u′v + uv′',['u′v′','u′v − uv′','u′ + v′']],['(u/v)′ = ?','(u′v − uv′)/v²',['u′/v′','(u′v + uv′)/v²','(uv′ − u′v)/v']],['(u + v)′ = ?','u′ + v′',['u′v′','u′v + uv′','u′ − v′']],
    ['(tan x)′ = ?','1/cos²x',['−1/sin²x','cos x','1/sin²x']],[T2('(c)′ = ? (c là hằng số)','(c)′ = ? (c is a constant)'),'0',['1','c','x']],['(x)′ = ?','1',['0','x','2x']],
    [T2('Về mặt hình học, f′(x₀) là gì?','Geometrically, what is f′(x₀)?'), T2('Hệ số góc của tiếp tuyến tại điểm có hoành độ x₀','The slope of the tangent at x₀'), [T2('Tung độ của điểm tiếp xúc','The y-coordinate of the point'), T2('Diện tích dưới đồ thị','The area under the graph'), T2('Giá trị lớn nhất của hàm số','The maximum value')]],
    [T2('Gia tốc tức thời của chuyển động s = s(t) là gì?','What is the instantaneous acceleration of s = s(t)?'), T2('Đạo hàm cấp hai s″(t)','The second derivative s″(t)'), [T2('Đạo hàm cấp một s′(t)','The first derivative s′(t)'), T2('Chính s(t)','s(t) itself'), T2('Tích s(t) · t','The product s(t) · t')]],
    [T2('Phương trình tiếp tuyến của đồ thị y = f(x) tại điểm (x₀; y₀) là:','The tangent to y = f(x) at (x₀; y₀) is:'), 'y = f′(x₀)(x − x₀) + y₀', ['y = f′(x₀)(x + x₀) + y₀','y = f(x₀)(x − x₀)','y = f′(x₀)x']]]);
  return G4(tp, q, o7(ans, wr)); };
const g11Par = () => { const tp=T2('Quan hệ song song trong không gian','Parallelism in space'), k=rnd(4);
  if(k===0){ const n=randInt(3,8), py=rnd(2), [w,we,v]=pick(py ? [['mặt','faces',n+1],['cạnh','edges',2*n],['đỉnh','vertices',n+1]] : [['mặt','faces',n+2],['cạnh','edges',3*n],['đỉnh','vertices',2*n]]);
    return G4(tp, T2(`Hình ${py?'chóp':'lăng trụ'} có đáy là đa giác ${n} cạnh thì có bao nhiêu ${w}?`,`How many ${we} does a ${py?'pyramid':'prism'} with a ${n}-sided base have?`), o7(v, [n, n+1, n+2, 2*n, 3*n, 2*n+1, 2*n+2])); }
  const [q,ans,wr]=pick([[T2('Qua ba điểm không thẳng hàng xác định được bao nhiêu mặt phẳng?','How many planes pass through three non-collinear points?'), T2('Đúng một','Exactly one'), [T2('Hai','Two'), T2('Ba','Three'), T2('Vô số','Infinitely many')]],
    [T2('Hình tứ diện có bao nhiêu cạnh?','How many edges does a tetrahedron have?'), '6', ['4','8','12']],
    [T2('Hai đường thẳng chéo nhau là hai đường thẳng thế nào?','What are skew lines?'), T2('Không cùng nằm trong bất kì mặt phẳng nào','Lines that lie in no common plane'), [T2('Cắt nhau tại một điểm','Lines that meet at a point'), T2('Song song với nhau','Parallel lines'), T2('Trùng nhau','Coincident lines')]],
    [T2('Hai đường thẳng phân biệt trong không gian có bao nhiêu vị trí tương đối?','How many relative positions can two distinct lines in space have?'), T2('3 (cắt nhau, song song, chéo nhau)','3 (intersecting, parallel, skew)'), [T2('2 (cắt nhau, song song)','2 (intersecting, parallel)'), T2('1 (chéo nhau)','1 (skew)'), T2('4 (cắt, song song, chéo, vuông góc)','4 (intersecting, parallel, skew, perpendicular)')]],
    [T2('Đường thẳng d không nằm trong (P) và song song với một đường thẳng nằm trong (P). Khi đó:','Line d is not in (P) and is parallel to a line in (P). Then:'), T2('d song song với (P)','d is parallel to (P)'), [T2('d cắt (P)','d meets (P)'), T2('d nằm trong (P)','d lies in (P)'), T2('d vuông góc với (P)','d is perpendicular to (P)')]],
    [T2('Hai mặt phẳng phân biệt có một điểm chung thì chúng có:','Two distinct planes with a common point have:'), T2('Một đường thẳng chung đi qua điểm đó','A common line through that point'), [T2('Đúng một điểm chung','Exactly one common point'), T2('Đúng hai điểm chung','Exactly two common points'), T2('Không có điểm chung nào khác','No other common point')]],
    [T2('Trong hình hộp ABCD.A′B′C′D′, mặt phẳng (ABCD) song song với mặt phẳng nào?','In the parallelepiped ABCD.A′B′C′D′, which plane is parallel to (ABCD)?'), '(A′B′C′D′)', ['(ABB′A′)','(BCC′B′)','(ADD′A′)']],
    [T2('Trong hình hộp ABCD.A′B′C′D′, đường thẳng AB chéo nhau với đường thẳng nào?','In the parallelepiped ABCD.A′B′C′D′, which line is skew to AB?'), 'CC′', ['CD','AD','A′B′']],
    [T2('Cho tứ diện ABCD, M và N lần lượt là trung điểm của AB và AC. Đường thẳng MN song song với mặt phẳng nào?','In tetrahedron ABCD, M and N are the midpoints of AB and AC. MN is parallel to which plane?'), '(BCD)', ['(ABC)','(ABD)','(ACD)']],
    [T2('Hai mặt phẳng song song bị cắt bởi mặt phẳng thứ ba thì hai giao tuyến thế nào?','A third plane cuts two parallel planes. The two lines of intersection are:'), T2('Song song với nhau','Parallel'), [T2('Cắt nhau','Intersecting'), T2('Chéo nhau','Skew'), T2('Vuông góc với nhau','Perpendicular')]],
    [T2('Phép chiếu song song biến hai đường thẳng song song thành:','A parallel projection maps two parallel lines to:'), T2('Hai đường thẳng song song hoặc trùng nhau','Two parallel or coincident lines'), [T2('Hai đường thẳng cắt nhau','Two intersecting lines'), T2('Hai đường thẳng chéo nhau','Two skew lines'), T2('Hai đường tròn','Two circles')]],
    [T2('Hình biểu diễn của một hình chữ nhật qua phép chiếu song song thường là hình gì?','Under parallel projection, a rectangle is usually drawn as a:'), T2('Hình bình hành','Parallelogram'), [T2('Hình tròn','Circle'), T2('Tam giác','Triangle'), T2('Hình thang cân','Isosceles trapezium')]],
    [T2('Cho hình chóp S.ABCD có đáy là hình bình hành. Giao tuyến của (SAB) và (SCD) là đường thẳng qua S và song song với:','Pyramid S.ABCD has a parallelogram base. The intersection of (SAB) and (SCD) is the line through S parallel to:'), 'AB', ['AD','AC','BD']]]);
  return G4(tp, q, o7(ans, wr)); };
const g11Perp = () => { const tp=T2('Quan hệ vuông góc, khoảng cách, thể tích','Perpendicularity, distance and volume'), k=rnd(7);
  if(k===0){ const B=randInt(6,30), h=randInt(3,12); if(B*h%3) return null; return G4(tp, T2(`Khối chóp có diện tích đáy ${B} cm² và chiều cao ${h} cm. Thể tích bằng:`,`A pyramid has base area ${B} cm² and height ${h} cm. Its volume is:`), o7(`${B*h/3} cm³`, [B*h, B*h/3+B, B+h, B*h/3*2, B*h/3+h].map(v=>`${v} cm³`)), {ex:'V = B · h / 3'}); }
  if(k===1){ const B=randInt(6,30), h=randInt(3,12); return G4(tp, T2(`Khối lăng trụ có diện tích đáy ${B} cm² và chiều cao ${h} cm. Thể tích bằng:`,`A prism has base area ${B} cm² and height ${h} cm. Its volume is:`), o7(`${B*h} cm³`, [B*h*2, B+h, B*h+B, B*h-h, 2*(B+h)].map(v=>`${v} cm³`)), {ex:'V = B · h'}); }
  if(k===2){ const a=randInt(2,9); return G4(tp, T2(`Hình lập phương cạnh ${a} cm có độ dài đường chéo bằng:`,`A cube of edge ${a} cm has a space diagonal of:`), o7(`${a}√3 cm`, [`${a}√2 cm`, `${3*a} cm`, `${2*a} cm`, `${a} cm`])); }
  if(k===3){ const [a,b,c,d]=pick([[1,2,2,3],[2,3,6,7],[1,4,8,9],[2,6,9,11],[4,4,7,9],[3,4,12,13],[2,10,11,15],[6,6,7,11]]);
    return G4(tp, T2(`Hình hộp chữ nhật có ba kích thước ${a} cm, ${b} cm, ${c} cm. Độ dài đường chéo bằng:`,`A cuboid measures ${a} cm, ${b} cm and ${c} cm. Its space diagonal is:`), o7(`${d} cm`, [a+b+c, d+1, d-1, d+2, a*b*c].map(v=>`${v} cm`)), {ex:`√(${a}² + ${b}² + ${c}²) = ${d}`}); }
  if(k===4){ const a=pick([3,6,9]), h=randInt(2,9); if(h===a) return null; const v=rnd(2);
    return v ? G4(tp, T2(`Hình chóp S.ABCD có đáy là hình vuông cạnh ${a} cm, SA vuông góc với đáy, SA = ${h} cm. Thể tích khối chóp bằng:`,`Pyramid S.ABCD has a square base of side ${a} cm, SA perpendicular to the base and SA = ${h} cm. Its volume is:`), o7(`${a*a*h/3} cm³`, [a*a*h, a*h, a*a*h/3+a, a*a*h/3*2].map(x=>`${x} cm³`)))
      : G4(tp, T2(`Hình chóp S.ABCD có đáy là hình vuông cạnh ${a} cm, SA vuông góc với đáy, SA = ${h} cm. Khoảng cách từ S đến mặt phẳng (ABCD) bằng:`,`Pyramid S.ABCD has a square base of side ${a} cm, SA perpendicular to the base and SA = ${h} cm. The distance from S to plane (ABCD) is:`), o7(`${h} cm`, [a, a+h, a*h, h+1].map(x=>`${x} cm`))); }
  if(k===5){ const [s,g]=pick([['a√2',45],['a√6',60],['a√6/3',30]]);
    return G4(tp, T2(`Hình chóp S.ABCD có đáy là hình vuông cạnh a, SA vuông góc với đáy và SA = ${s}. Góc giữa SC và mặt phẳng đáy bằng:`,`Pyramid S.ABCD has a square base of side a, SA perpendicular to the base and SA = ${s}. The angle between SC and the base is:`), o7(g+'°', [30,45,60,90].map(x=>x+'°')), {ex:T2('Góc cần tìm là góc SCA; AC = a√2.','The angle is SCA; AC = a√2.')}); }
  const [q,ans,wr]=pick([[T2('Đường thẳng d vuông góc với mặt phẳng (P) khi nào?','When is line d perpendicular to plane (P)?'), T2('d vuông góc với hai đường thẳng cắt nhau nằm trong (P)','d is perpendicular to two intersecting lines in (P)'), [T2('d vuông góc với một đường thẳng nằm trong (P)','d is perpendicular to one line in (P)'), T2('d song song với một đường thẳng nằm trong (P)','d is parallel to a line in (P)'), T2('d cắt (P) tại một điểm','d meets (P) at a point')]],
    [T2('Góc giữa hai đường thẳng trong không gian có số đo trong khoảng nào?','The angle between two lines in space lies between:'), T2('Từ 0° đến 90°','0° and 90°'), [T2('Từ 0° đến 180°','0° and 180°'), T2('Từ 90° đến 180°','90° and 180°'), T2('Từ 0° đến 360°','0° and 360°')]],
    [T2('Hai mặt phẳng vuông góc với nhau khi nào?','When are two planes perpendicular?'), T2('Mặt phẳng này chứa một đường thẳng vuông góc với mặt phẳng kia','One plane contains a line perpendicular to the other'), [T2('Chúng không có điểm chung','They have no common point'), T2('Chúng cắt nhau theo một đường thẳng','They meet in a line'), T2('Chúng cùng song song với một đường thẳng','Both are parallel to one line')]],
    [T2('Trong hình lập phương ABCD.A′B′C′D′, đường thẳng AA′ vuông góc với mặt phẳng nào?','In cube ABCD.A′B′C′D′, AA′ is perpendicular to which plane?'), '(ABCD)', ['(ABB′A′)','(ADD′A′)','(ACC′A′)']],
    [T2('Khoảng cách từ điểm M đến mặt phẳng (P) là gì?','What is the distance from point M to plane (P)?'), T2('Độ dài đoạn MH, với H là hình chiếu vuông góc của M trên (P)','The length MH, where H is the foot of the perpendicular from M to (P)'), [T2('Độ dài đoạn nối M với một điểm bất kì của (P)','The length from M to any point of (P)'), T2('Độ dài lớn nhất từ M đến (P)','The greatest length from M to (P)'), T2('Luôn bằng 0','Always 0')]],
    [T2('Hình chóp đều có chân đường cao trùng với điểm nào của đáy?','In a regular pyramid, the foot of the height is the base\'s:'), T2('Tâm của đáy','Centre'), [T2('Một đỉnh của đáy','Vertex'), T2('Trung điểm một cạnh đáy','Midpoint of an edge'), T2('Một điểm ngoài đáy','A point outside the base')]],
    [T2('Trong hình lập phương, góc giữa hai đường thẳng AB và CC′ bằng:','In a cube, the angle between lines AB and CC′ is:'), '90°', ['0°','45°','60°']],
    [T2('Thể tích khối lập phương cạnh a bằng:','The volume of a cube of edge a is:'), 'a³', ['3a','a²','6a²']]]);
  return G4(tp, q, o7(ans, wr)); };
const g11Stat = () => { const tp=T2('Mẫu số liệu ghép nhóm','Grouped data'), k=rnd(6), w=pick([10,2,4]), a0=pick(w===10?[0,10,20,40,50]:[0,2,4,8]), f=[1,2,3,4].map(()=>randInt(1,8)), n=f.reduce((s,x)=>s+x,0),
    G=i=>`[${a0+w*i}; ${a0+w*(i+1)})`, tbl=f.map((x,i)=>`${G(i)}: ${x}`).join(' · '), vi=`Cho mẫu số liệu ghép nhóm (nhóm: tần số) ${tbl}.`, en=`Grouped data (class: frequency) ${tbl}.`;
  if(k===0){ const S=f.reduce((s,x,i)=>s+x*(a0+w*i+w/2),0); if(S*10%n) return null; const m=S/n;
    return G4(tp, T2(`${vi} Số trung bình của mẫu số liệu là:`,`${en} The mean is:`), o7(dec(m), [m-w/2, m+w/2, m+1, m-1, m+w].filter(v=>v>0).map(dec)), {ex:T2('Lấy giá trị đại diện (trung điểm) của mỗi nhóm nhân với tần số, cộng lại rồi chia cho cỡ mẫu.','Multiply each class midpoint by its frequency, add up and divide by the sample size.')}); }
  if(k===1){ const M=Math.max(...f); if(f.filter(x=>x===M).length>1) return null; return G4(tp, T2(`${vi} Nhóm chứa mốt là:`,`${en} The modal class is:`), o7(G(f.indexOf(M)), [0,1,2,3].map(G)), {ex:T2('Nhóm chứa mốt là nhóm có tần số lớn nhất.','The modal class has the highest frequency.')}); }
  if(k===2){ let c=0, g=-1; for(let i=0;i<4;i++){ c+=f[i]; if(c===n/2) return null; if(c>n/2){ g=i; break; } } return G4(tp, T2(`${vi} Nhóm chứa trung vị là:`,`${en} The class containing the median is:`), o7(G(g), [0,1,2,3].map(G)), {ex:T2(`Cỡ mẫu n = ${n}; cộng dồn tần số đến khi vượt n/2.`,`Sample size n = ${n}; add up frequencies until you pass n/2.`)}); }
  if(k===3) return G4(tp, T2(`${vi} Cỡ mẫu bằng:`,`${en} The sample size is:`), o7(n, [4, n+1, n-1, Math.max(...f), n+4, n*2]));
  if(k===4){ const i=rnd(4); return G4(tp, T2(`Giá trị đại diện của nhóm ${G(i)} là:`,`The representative value (midpoint) of the class ${G(i)} is:`), o7(a0+w*i+w/2, [a0+w*i, a0+w*(i+1), w, a0+w*i+w/2+1, 2*a0+w*(2*i+1)])); }
  const [q,ans,wr]=pick([[T2('Tứ phân vị thứ hai Q₂ của mẫu số liệu chính là:','The second quartile Q₂ of a data set is the:'), T2('Trung vị','Median'), [T2('Mốt','Mode'), T2('Số trung bình','Mean'), T2('Giá trị lớn nhất','Maximum')]],
    [T2('Mốt của mẫu số liệu ghép nhóm thuộc nhóm nào?','In which class does the mode of grouped data lie?'), T2('Nhóm có tần số lớn nhất','The class with the highest frequency'), [T2('Nhóm đầu tiên','The first class'), T2('Nhóm cuối cùng','The last class'), T2('Nhóm có tần số nhỏ nhất','The class with the lowest frequency')]],
    [T2('Độ dài của nhóm [a; b) là:','The width of the class [a; b) is:'), 'b − a', ['a + b','(a + b)/2','a · b']],
    [T2('Tứ phân vị chia mẫu số liệu đã sắp xếp thành mấy phần có số phần tử bằng nhau?','Quartiles split ordered data into how many equal parts?'), '4', ['2','3','10']],
    [T2('Trong mẫu số liệu ghép nhóm, giá trị đại diện của một nhóm là:','In grouped data, the representative value of a class is its:'), T2('Trung điểm của nhóm','Midpoint'), [T2('Đầu mút trái','Lower bound'), T2('Đầu mút phải','Upper bound'), T2('Tần số của nhóm','Frequency')]]]);
  return G4(tp, q, o7(ans, wr)); };
const g11Prob = () => { const tp=T2('Quy tắc cộng và quy tắc nhân xác suất','Addition and multiplication rules of probability'), k=rnd(7), a=randInt(2,8), b=randInt(2,8), D=v=>dec(v/100);
  if(k===0) return G4(tp, T2(`A và B là hai biến cố độc lập, P(A) = ${D(a*10)}, P(B) = ${D(b*10)}. P(AB) = ?`,`A and B are independent, P(A) = ${D(a*10)}, P(B) = ${D(b*10)}. P(AB) = ?`), o7(D(a*b), [D(10*(a+b)-a*b), D(5*(a+b)), D(a*10), D(b*10), D(a*b+10), D(a*b+5)]), {ex:'P(AB) = P(A) · P(B)'});
  if(k===1){ if(a+b>9) return null; return G4(tp, T2(`A và B là hai biến cố xung khắc, P(A) = ${D(a*10)}, P(B) = ${D(b*10)}. P(A ∪ B) = ?`,`A and B are mutually exclusive, P(A) = ${D(a*10)}, P(B) = ${D(b*10)}. P(A ∪ B) = ?`), o7(D(10*(a+b)), [D(a*b), D(10*(a+b)-a*b), D(10*Math.abs(a-b)+5), D(100-10*(a+b)), D(10*(a+b)+5)]), {ex:'P(A ∪ B) = P(A) + P(B)'}); }
  if(k===2){ const c=randInt(1,Math.min(a,b)-1); if(a+b-c>9 || c<1) return null; return G4(tp, T2(`Cho P(A) = ${D(a*10)}, P(B) = ${D(b*10)}, P(AB) = ${D(c*10)}. P(A ∪ B) = ?`,`Given P(A) = ${D(a*10)}, P(B) = ${D(b*10)}, P(AB) = ${D(c*10)}. P(A ∪ B) = ?`), o7(D(10*(a+b-c)), [10*(a+b), a*b, 10*(a+b-c)+5, 10*(a+b-c)-5, 10*c+5, 10*(a+b-c)-10].filter(v=>v>0 && v<100).map(D)), {ex:'P(A ∪ B) = P(A) + P(B) − P(AB)'}); }
  if(k===3){ const one=rnd(2), v=one ? 100-(10-a)*(10-b) : a*b;
    return G4(tp, T2(`Hai xạ thủ bắn độc lập vào một bia, xác suất bắn trúng lần lượt là ${D(a*10)} và ${D(b*10)}. Xác suất để ${one?'ít nhất một người':'cả hai người'} bắn trúng là:`,`Two shooters fire independently at a target with hit probabilities ${D(a*10)} and ${D(b*10)}. The probability that ${one?'at least one hits':'both hit'} is:`), o7(D(v), [D(one?a*b:100-(10-a)*(10-b)), D((10-a)*(10-b)), D(5*(a+b)), D(v<95?v+5:v-5), D(v>10?v-10:v+10)])); }
  if(k===4) return G4(tp, T2(`Cho P(A) = ${D(a*10)}. Xác suất của biến cố đối của A là:`,`Given P(A) = ${D(a*10)}. The probability of the complement of A is:`), o7(D(100-a*10), [D(a*10), D(a*a), D(100-a*10+5), '1', D(a*5)]));
  if(k===5){ const r=randInt(2,6), g=randInt(2,6), t=r+g; return G4(tp, T2(`Hộp có ${r} bi đỏ và ${g} bi xanh. Lấy lần lượt 2 bi, không hoàn lại. Xác suất để cả hai bi đều đỏ là:`,`A box has ${r} red and ${g} blue balls. Two are drawn one after another without replacement. The probability that both are red is:`), o7(fr(r*(r-1),t*(t-1)), [fr(r*r,t*t), fr(r,t), fr(r-1,t-1), fr(2*r,t*(t-1)), fr(r*g,t*(t-1))]), {ex:`${r}/${t} · ${r-1}/${t-1}`}); }
  const [q,ans,wr]=pick([[T2('Hai biến cố xung khắc là hai biến cố thế nào?','What are mutually exclusive events?'), T2('Không thể đồng thời xảy ra','Events that cannot both happen'), [T2('Luôn cùng xảy ra','Events that always happen together'), T2('Có xác suất bằng nhau','Events with equal probability'), T2('Có tổng xác suất bằng 2','Events whose probabilities add to 2')]],
    [T2('Hai biến cố độc lập là hai biến cố thế nào?','What are independent events?'), T2('Việc xảy ra của biến cố này không ảnh hưởng đến xác suất của biến cố kia','One happening does not change the probability of the other'), [T2('Không thể đồng thời xảy ra','They cannot both happen'), T2('Luôn cùng xảy ra','They always happen together'), T2('Có xác suất bằng 0','Both have probability 0')]],
    [T2('Biến cố A ∪ B (biến cố hợp) xảy ra khi nào?','When does the union A ∪ B occur?'), T2('A xảy ra hoặc B xảy ra','When A or B occurs'), [T2('Cả A và B không xảy ra','When neither occurs'), T2('Chỉ khi cả A và B cùng xảy ra','Only when both occur'), T2('Không bao giờ','Never')]],
    [T2('Biến cố AB (biến cố giao) xảy ra khi nào?','When does the intersection AB occur?'), T2('Cả A và B cùng xảy ra','When both A and B occur'), [T2('A xảy ra hoặc B xảy ra','When A or B occurs'), T2('Chỉ A xảy ra','When only A occurs'), T2('Cả A và B không xảy ra','When neither occurs')]],
    [T2('Nếu A và B xung khắc thì P(AB) bằng:','If A and B are mutually exclusive, P(AB) equals:'), '0', ['1','P(A) · P(B)','P(A) + P(B)']],
    [T2('Gieo một đồng xu cân đối hai lần. Xác suất cả hai lần đều ra mặt sấp là:','A fair coin is tossed twice. The probability of two tails is:'), '1/4', ['1/2','1/3','3/4']]]);
  return G4(tp, q, o7(ans, wr)); };
const MATH11 = [g11Angle, g11Angle, g11Trig, g11Trig, g11Seq, g11Seq, g11Limit, g11Limit, g11Limit, g11Exp, g11Exp, g11Exp, g11Deriv, g11Deriv, g11Deriv, g11Par, g11Par, g11Perp, g11Perp, g11Stat, g11Stat, g11Prob, g11Prob].map(safe4);
/* TOÁN LỚP 12 (CT 2018): tính đơn điệu và cực trị, giá trị lớn nhất – nhỏ nhất và đường tiệm cận, vectơ và toạ độ trong không gian,
   các số đo mức độ phân tán của mẫu số liệu ghép nhóm, nguyên hàm – tích phân và ứng dụng, phương trình mặt phẳng – đường thẳng – mặt cầu, xác suất có điều kiện. */
const v12 = (...a) => '(' + a.map(m9).join('; ') + ')';
const eq12 = (a,b,c,d) => { const t=(k,v,first)=> k===0 ? '' : (first ? (k<0?'−':'') : (k<0?' − ':' + ')) + (Math.abs(k)===1?'':Math.abs(k)) + v;
  return t(a,'x',true) + t(b,'y',a===0) + t(c,'z',a===0&&b===0) + (d===0?'':(d<0?' − ':' + ')+Math.abs(d)) + ' = 0'; };
const g12Mono = () => { const tp=T2('Tính đơn điệu và cực trị của hàm số','Monotonicity and extrema of functions'), k=rnd(5), a=randInt(1,4), c=randInt(-9,9)||2, f=`y = x³ − ${3*a*a}x ${sg8(c)}`;
  if(k===0){ const dn=rnd(2); return G4(tp, T2(`Hàm số ${f} ${dn?'nghịch':'đồng'} biến trên khoảng nào?`,`On which interval is ${f} ${dn?'decreasing':'increasing'}?`), o7(dn?`(−${a}; ${a})`:`(${a}; +∞)`, [dn?`(${a}; +∞)`:`(−${a}; ${a})`, `(−∞; ${a})`, `(−${a}; +∞)`, dn?`(−∞; −${a})`:`(0; ${a})`, 'ℝ']), {ex:`y′ = 3x² − ${3*a*a}`}); }
  if(k===1){ const mx=rnd(2); return G4(tp, T2(`Hàm số ${f} đạt cực ${mx?'đại':'tiểu'} tại điểm nào?`,`Where does ${f} have its local ${mx?'maximum':'minimum'}?`), o7(`x = ${mx?'−':''}${a}`, [`x = ${mx?'':'−'}${a}`, 'x = 0', `x = ${3*a*a}`, `x = −${3*a*a}`]), {ex:T2(`y′ = 0 khi x = ±${a}; y′ đổi dấu từ dương sang âm tại điểm cực đại.`,`y′ = 0 at x = ±${a}; y′ changes from positive to negative at the maximum.`)}); }
  if(k===2){ const mx=rnd(2), v=(mx?2:-2)*a*a*a+c; return G4(tp, T2(`Giá trị cực ${mx?'đại':'tiểu'} của hàm số ${f} là:`,`The local ${mx?'maximum':'minimum'} value of ${f} is:`), o7(m9(v), [(mx?-2:2)*a*a*a+c, c, v+1, v-c===v?v+2:v-c, (mx?-1:1)*a].map(m9))); }
  if(k===3){ const b=randInt(1,5), [e,n]=pick([[`y = x⁴ − ${2*b}x² ${sg8(c)}`,3],[`y = x⁴ + ${2*b}x² ${sg8(c)}`,1],[`y = x³ + ${cf11(b)}x ${sg8(c)}`,0],[`y = x³ − ${3*b*b}x ${sg8(c)}`,2],[`y = −x⁴ + ${2*b}x² ${sg8(c)}`,3],[`y = x² ${sg8(c)}`,1]]);
    return G4(tp, T2(`Hàm số ${e} có bao nhiêu điểm cực trị?`,`How many extreme points does ${e} have?`), o7(n, [0,1,2,3,4])); }
  const [q,ans,wr]=pick([[T2('Nếu f′(x) > 0 với mọi x thuộc khoảng K thì hàm số f thế nào trên K?','If f′(x) > 0 for all x in an interval K, then on K the function f is:'), T2('Đồng biến','Increasing'), [T2('Nghịch biến','Decreasing'), T2('Không đổi','Constant'), T2('Không xác định','Not defined')]],
    [T2('f′(x) đổi dấu từ dương sang âm khi x đi qua x₀ thì x₀ là gì?','If f′(x) changes from positive to negative at x₀, then x₀ is a:'), T2('Điểm cực đại','Local maximum point'), [T2('Điểm cực tiểu','Local minimum point'), T2('Tiệm cận đứng','Vertical asymptote'), T2('Điểm gián đoạn','Point of discontinuity')]],
    [T2('f′(x) đổi dấu từ âm sang dương khi x đi qua x₀ thì x₀ là gì?','If f′(x) changes from negative to positive at x₀, then x₀ is a:'), T2('Điểm cực tiểu','Local minimum point'), [T2('Điểm cực đại','Local maximum point'), T2('Tiệm cận ngang','Horizontal asymptote'), T2('Điểm gián đoạn','Point of discontinuity')]],
    [T2('Hàm số bậc ba có nhiều nhất bao nhiêu điểm cực trị?','At most how many extreme points can a cubic function have?'), '2', ['1','3','4']],
    [T2('Hàm số y = (ax + b)/(cx + d) với ad − bc ≠ 0 có bao nhiêu điểm cực trị?','How many extreme points does y = (ax + b)/(cx + d), ad − bc ≠ 0, have?'), '0', ['1','2','3']],
    [T2('Hàm số y = x³ đồng biến trên khoảng nào?','On which interval is y = x³ increasing?'), 'ℝ', ['(0; +∞)','(−∞; 0)','(−1; 1)']]]);
  return G4(tp, q, o7(ans, wr)); };
const g12Max = () => { const tp=T2('Giá trị lớn nhất, nhỏ nhất và đường tiệm cận','Greatest and least values and asymptotes'), k=rnd(6);
  if(k===0){ const a=randInt(1,3), mx=rnd(2), v=(mx?2:-2)*a*a*a; return G4(tp, T2(`Giá trị ${mx?'lớn':'nhỏ'} nhất của hàm số y = x³ − ${3*a*a}x trên đoạn [0; ${2*a}] là:`,`The ${mx?'greatest':'least'} value of y = x³ − ${3*a*a}x on [0; ${2*a}] is:`), o7(m9(v), [-v, 0, a, 2*a, v+a, 3*a*a].map(m9)), {ex:T2(`So sánh y(0), y(${a}), y(${2*a}).`,`Compare y(0), y(${a}) and y(${2*a}).`)}); }
  if(k===1){ const a=randInt(-5,5)||2, b=randInt(-9,9)||1, d=randInt(-6,6)||3, ver=rnd(2); if(a*d===b || a===-d || a===d) return null;
    return G4(tp, T2(`Tiệm cận ${ver?'đứng':'ngang'} của đồ thị hàm số y = (${cf11(a)}x ${sg8(b)})/(x ${sg8(d)}) là đường thẳng:`,`The ${ver?'vertical':'horizontal'} asymptote of y = (${cf11(a)}x ${sg8(b)})/(x ${sg8(d)}) is:`),
      o7(m9(ver?`x = ${-d}`:`y = ${a}`), [ver?`y = ${a}`:`x = ${-d}`, ver?`x = ${d}`:`y = ${-a}`, ver?`x = ${a}`:`y = ${-d}`, ver?`x = ${-b}`:`y = ${b}`].map(m9))); }
  if(k===2){ const h=randInt(-4,4)||1, c=randInt(-9,9), v=h*h+c; return G4(tp, T2(`Giá trị lớn nhất của hàm số y = −x² ${tx8(2*h)} ${c?sg8(c):''} là:`,`The greatest value of y = −x² ${tx8(2*h)} ${c?sg8(c):''} is:`), o7(m9(v), [c, h, v+1, -v===v?v+2:-v, v-h, 2*h+c].map(m9)), {ex:T2(`Đạt tại x = ${m9(h)}.`,`Attained at x = ${m9(h)}.`)}); }
  if(k===3){ const s=randInt(3,12); return G4(tp, T2(`Một mảnh vườn hình chữ nhật có chu vi ${4*s} m. Diện tích lớn nhất của mảnh vườn là:`,`A rectangular garden has a perimeter of ${4*s} m. Its greatest possible area is:`), o7(`${s*s} m²`, [2*s*s, 4*s, (s+1)*(s-1), s*s+s, s*(s-1)].map(v=>`${v} m²`)), {ex:T2(`Diện tích lớn nhất khi vườn là hình vuông cạnh ${s} m.`,`The area is greatest for a square of side ${s} m.`)}); }
  if(k===4){ const a=randInt(1,4), b=randInt(-6,6)||2, c=randInt(1,9), d=randInt(1,6); return G4(tp, T2(`Tiệm cận xiên của đồ thị hàm số y = ${cf11(a)}x ${sg8(b)} + ${c}/(x − ${d}) là đường thẳng:`,`The oblique asymptote of y = ${cf11(a)}x ${sg8(b)} + ${c}/(x − ${d}) is:`), o7(`y = ${cf11(a)}x ${sg8(b)}`, [`y = ${cf11(a)}x`, `x = ${d}`, `y = ${cf11(a)}x ${sg8(-b)}`, m9(`y = ${b}`), `y = ${cf11(a)}x + ${c}`])); }
  const [q,ans,wr]=pick([[T2('Để tìm giá trị lớn nhất của hàm số liên tục trên đoạn [a; b], ta so sánh giá trị của hàm số tại đâu?','To find the greatest value of a continuous function on [a; b], compare its values at:'), T2('Hai đầu mút và các điểm thuộc (a; b) mà đạo hàm bằng 0 hoặc không xác định','The endpoints and the interior points where the derivative is zero or does not exist'), [T2('Chỉ tại x = a','Only x = a'), T2('Chỉ tại x = b','Only x = b'), T2('Chỉ tại x = 0','Only x = 0')]],
    [T2('Đồ thị hàm số y = (ax + b)/(cx + d) với c ≠ 0, ad − bc ≠ 0 có bao nhiêu đường tiệm cận?','How many asymptotes does y = (ax + b)/(cx + d), c ≠ 0, ad − bc ≠ 0, have?'), '2', ['0','1','3']],
    [T2('Đồ thị hàm số y = 1/x có tiệm cận ngang là đường thẳng nào?','What is the horizontal asymptote of y = 1/x?'), 'y = 0', ['x = 0','y = 1','x = 1']],
    [T2('Đồ thị hàm số y = 1/x có tiệm cận đứng là đường thẳng nào?','What is the vertical asymptote of y = 1/x?'), 'x = 0', ['y = 0','y = 1','x = 1']],
    [T2('Đồ thị hàm số đa thức có đường tiệm cận không?','Does the graph of a polynomial have asymptotes?'), T2('Không','No'), [T2('Luôn có tiệm cận đứng','Always a vertical one'), T2('Luôn có tiệm cận ngang','Always a horizontal one'), T2('Có cả hai','Both')]]]);
  return G4(tp, q, o7(ans, wr)); };
const g12Vec = () => { const tp=T2('Vectơ và toạ độ trong không gian','Vectors and coordinates in space'), k=rnd(8), R=()=>randInt(-5,5), a=[R(),R(),R()], b=[R(),R(),R()], V=(n,p)=>`${n} = ${v12(...p)}`, P=(n,p)=>`${n}${v12(...p)}`;
  if(k===0){ const sub=rnd(2), r=a.map((x,i)=>sub?x-b[i]:x+b[i]); return G4(tp, T2(`Cho ${V('a',a)}, ${V('b',b)}. Vectơ a ${sub?'−':'+'} b có toạ độ là:`,`Given ${V('a',a)}, ${V('b',b)}. The vector a ${sub?'−':'+'} b is:`), o7(v12(...r), [v12(...a.map((x,i)=>sub?x+b[i]:x-b[i])), v12(...a.map((x,i)=>x*b[i])), v12(r[0]+1,r[1],r[2]), v12(r[0],r[1],-r[2]||1), v12(...b.map((x,i)=>x-a[i]))])); }
  if(k===1){ const d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]; return G4(tp, T2(`Cho ${V('a',a)}, ${V('b',b)}. Tích vô hướng a · b bằng:`,`Given ${V('a',a)}, ${V('b',b)}. The dot product a · b is:`), o7(m9(d), [a[0]*b[0]+a[1]*b[1]-a[2]*b[2], d+1, d-1, a[0]+b[0]+a[1]+b[1]+a[2]+b[2], -d||2, d+2].map(m9))); }
  if(k===2){ const [p,q,r,d]=pick([[1,2,2,3],[2,3,6,7],[1,4,8,9],[2,6,9,11],[4,4,7,9],[3,4,12,13],[0,3,4,5],[6,6,7,11]]), s=()=>pick([1,-1]), u=[p*s(),q*s(),r*s()];
    return G4(tp, T2(`Cho ${V('a',u)}. Độ dài của vectơ a bằng:`,`Given ${V('a',u)}. The length of a is:`), o7(d, [p+q+r, d+1, d-1, d*d, d+2]), {ex:`√(${p}² + ${q}² + ${r}²) = ${d}`}); }
  if(k===3){ const r=b.map((x,i)=>x-a[i]); return G4(tp, T2(`Cho hai điểm ${P('A',a)}, ${P('B',b)}. Toạ độ vectơ AB là:`,`Given points ${P('A',a)}, ${P('B',b)}. The vector AB is:`), o7(v12(...r), [v12(...a.map((x,i)=>x-b[i])), v12(...a.map((x,i)=>x+b[i])), v12(r[0],r[1],r[2]+1), v12(r[0]+1,r[1],r[2]), v12(...a.map((x,i)=>x*b[i]))])); }
  if(k===4){ const m=[R(),R(),R()], B=m.map((x,i)=>2*x-a[i]); return G4(tp, T2(`Cho hai điểm ${P('A',a)}, ${P('B',B)}. Trung điểm của đoạn AB có toạ độ là:`,`Given points ${P('A',a)}, ${P('B',B)}. The midpoint of AB is:`), o7(v12(...m), [v12(...m.map(x=>2*x)), v12(...B.map((x,i)=>x-a[i])), v12(m[0]+1,m[1],m[2]), v12(m[0],m[1]-1,m[2]), v12(m[0],m[1],m[2]+1)])); }
  if(k===5){ const g=[R(),R(),R()], C=g.map((x,i)=>3*x-a[i]-b[i]); return G4(tp, T2(`Tam giác ABC có ${P('A',a)}, ${P('B',b)}, ${P('C',C)}. Trọng tâm G của tam giác có toạ độ là:`,`Triangle ABC has ${P('A',a)}, ${P('B',b)}, ${P('C',C)}. Its centroid G is:`), o7(v12(...g), [v12(...g.map(x=>3*x)), v12(g[0]+1,g[1],g[2]), v12(g[0],g[1]+1,g[2]), v12(g[0],g[1],g[2]-1), v12(g[1],g[0],g[2]+2)])); }
  if(k===6){ const m=randInt(-4,4), q=pick([1,-1,2,-2]), r=randInt(-3,3), p=-(q*m+2*r); return G4(tp, T2(`Cho a = (1; m; 2) và ${V('b',[p,q,r])}. Hai vectơ vuông góc với nhau khi m bằng:`,`Given a = (1; m; 2) and ${V('b',[p,q,r])}. The vectors are perpendicular when m equals:`), o7(m9(m), [m+1, m-1, -m||3, m+2, m-2].map(m9)), {ex:'a · b = 0'}); }
  if(k===7 && rnd(2)){ const pl=pick([['(Oxy)',[a[0],a[1],0]],['(Oyz)',[0,a[1],a[2]]],['(Oxz)',[a[0],0,a[2]]]]); if(a.includes(0)) return null;
    return G4(tp, T2(`Hình chiếu vuông góc của điểm ${P('M',a)} trên mặt phẳng ${pl[0]} có toạ độ là:`,`The orthogonal projection of ${P('M',a)} onto the plane ${pl[0]} is:`), o7(v12(...pl[1]), [v12(a[0],a[1],0), v12(0,a[1],a[2]), v12(a[0],0,a[2]), v12(0,0,a[2]), v12(a[0],0,0)])); }
  const [q,ans,wr]=pick([[T2('Hai vectơ a và b (khác vectơ không) vuông góc với nhau khi nào?','When are two non-zero vectors a and b perpendicular?'), 'a · b = 0', ['a · b = 1','a + b = 0','a = b']],
    [T2('Trong không gian Oxyz, vectơ đơn vị i của trục Ox có toạ độ là:','In Oxyz, the unit vector i of the x-axis is:'), '(1; 0; 0)', ['(0; 1; 0)','(0; 0; 1)','(1; 1; 1)']],
    [T2('Trong không gian Oxyz, điểm nào nằm trên trục Oz?','In Oxyz, which point lies on the z-axis?'), '(0; 0; 5)', ['(5; 0; 0)','(0; 5; 0)','(5; 5; 0)']],
    [T2('Ba vectơ được gọi là đồng phẳng khi nào?','When are three vectors coplanar?'), T2('Giá của chúng cùng song song với một mặt phẳng','Their lines are all parallel to one plane'), [T2('Chúng có cùng độ dài','They have the same length'), T2('Chúng đôi một vuông góc','They are mutually perpendicular'), T2('Chúng cùng hướng','They point the same way')]],
    [T2('Với hình hộp ABCD.A′B′C′D′, tổng AB + AD + AA′ (các vectơ) bằng vectơ nào?','In parallelepiped ABCD.A′B′C′D′, the vector sum AB + AD + AA′ equals:'), 'AC′', ['AC','AB′','AD′']]]);
  return G4(tp, q, o7(ans, wr)); };
const g12Spread = () => { const tp=T2('Các số đo mức độ phân tán của mẫu số liệu ghép nhóm','Measures of spread for grouped data'), k=rnd(6);
  if(k===0){ const w=pick([2,5,10]), a0=pick([0,10,20,40]), ng=randInt(4,6), f=Array.from({length:ng},()=>randInt(2,9)), G=i=>`[${a0+w*i}; ${a0+w*(i+1)})`;
    return G4(tp, T2(`Mẫu số liệu ghép nhóm (nhóm: tần số) ${f.map((x,i)=>`${G(i)}: ${x}`).join(' · ')}. Khoảng biến thiên của mẫu số liệu là:`,`Grouped data (class: frequency) ${f.map((x,i)=>`${G(i)}: ${x}`).join(' · ')}. The range is:`), o7(w*ng, [w, Math.max(...f)-Math.min(...f)||w*ng+1, w*(ng-1), w*(ng+1), a0+w*ng, ng]), {ex:T2('Đầu mút phải của nhóm cuối trừ đầu mút trái của nhóm đầu.','Upper end of the last class minus lower end of the first.')}); }
  if(k===1){ const s=randInt(2,12), rev=rnd(2); return rev ? G4(tp, T2(`Mẫu số liệu có độ lệch chuẩn bằng ${s}. Phương sai của mẫu số liệu là:`,`A data set has standard deviation ${s}. Its variance is:`), o7(s*s, [2*s, s, s*s+s, s*s-1, s+2]))
      : G4(tp, T2(`Mẫu số liệu có phương sai bằng ${s*s}. Độ lệch chuẩn của mẫu số liệu là:`,`A data set has variance ${s*s}. Its standard deviation is:`), o7(s, [s*s, 2*s+1, s+1, s-1, 2*s])); }
  if(k===2){ const q1=randInt(20,60), d=randInt(5,30), x=pick([0,5]), y=pick([0,5]), Q1=q1+x/10, Q3=q1+d+y/10; return G4(tp, T2(`Mẫu số liệu ghép nhóm có Q₁ = ${dec(Q1)} và Q₃ = ${dec(Q3)}. Khoảng tứ phân vị là:`,`Grouped data has Q₁ = ${dec(Q1)} and Q₃ = ${dec(Q3)}. The interquartile range is:`), o7(dec(Q3-Q1), [dec(Q3+Q1), dec((Q3+Q1)/2), dec(Q3-Q1+1), dec((Q3-Q1)/2), dec(Q3-Q1+5)]), {ex:'Δ<sub>Q</sub> = Q₃ − Q₁'}); }
  if(k===3){ const s1=randInt(5,30), s2=s1+randInt(2,15), sw=rnd(2), A=sw?s2:s1, B=sw?s1:s2; return G4(tp, T2(`Hai lớp có cùng điểm trung bình. Độ lệch chuẩn điểm của lớp A là ${dec(A/10)}, của lớp B là ${dec(B/10)}. Lớp nào có điểm đồng đều hơn?`,`Two classes have the same mean mark. The standard deviation is ${dec(A/10)} for class A and ${dec(B/10)} for class B. Which class has more even marks?`), o7(T2(sw?'Lớp B':'Lớp A',sw?'Class B':'Class A'), [T2(sw?'Lớp A':'Lớp B',sw?'Class A':'Class B'), T2('Hai lớp như nhau','Both the same'), T2('Không so sánh được','Impossible to compare')]), {ex:T2('Độ lệch chuẩn càng nhỏ, số liệu càng tập trung quanh số trung bình.','The smaller the standard deviation, the closer the data are to the mean.')}); }
  if(k===4){ const w=pick([2,4,10]), a0=pick([0,10,20]), a=randInt(1,5), b=randInt(1,8), n=2*a+b; if(2*a*w*w%n) return null; const G=i=>`[${a0+w*i}; ${a0+w*(i+1)})`, v=2*a*w*w/n;
    return G4(tp, T2(`Mẫu số liệu ghép nhóm (nhóm: tần số) ${G(0)}: ${a} · ${G(1)}: ${b} · ${G(2)}: ${a}. Phương sai của mẫu số liệu là:`,`Grouped data (class: frequency) ${G(0)}: ${a} · ${G(1)}: ${b} · ${G(2)}: ${a}. The variance is:`), o7(v, [w*w, w, v+1, 2*v, a0+w*1.5, v+w]), {ex:T2(`Số trung bình là ${a0+w*1.5}; lấy trung bình của bình phương độ lệch của các giá trị đại diện.`,`The mean is ${a0+w*1.5}; average the squared deviations of the class midpoints.`)}); }
  const [q,ans,wr]=pick([[T2('Phương sai càng lớn thì mẫu số liệu thế nào?','The larger the variance, the more the data are:'), T2('Càng phân tán','Spread out'), [T2('Càng tập trung','Bunched together'), T2('Càng ít phần tử','Few in number'), T2('Càng đối xứng','Symmetric')]],
    [T2('Độ lệch chuẩn là gì?','What is the standard deviation?'), T2('Căn bậc hai số học của phương sai','The square root of the variance'), [T2('Bình phương của phương sai','The square of the variance'), T2('Một nửa phương sai','Half the variance'), T2('Hiệu của giá trị lớn nhất và nhỏ nhất','The largest value minus the smallest')]],
    [T2('Số đo nào ít bị ảnh hưởng bởi các giá trị bất thường?','Which measure is least affected by outliers?'), T2('Khoảng tứ phân vị','Interquartile range'), [T2('Khoảng biến thiên','Range'), T2('Giá trị lớn nhất','Maximum'), T2('Giá trị nhỏ nhất','Minimum')]],
    [T2('Độ lệch chuẩn có đơn vị thế nào so với đơn vị của số liệu?','What unit does the standard deviation have?'), T2('Cùng đơn vị','The same unit as the data'), [T2('Bình phương đơn vị','The unit squared'), T2('Không có đơn vị','No unit'), T2('Phần trăm','Per cent')]],
    [T2('Khoảng tứ phân vị được tính bằng công thức nào?','How is the interquartile range found?'), 'Q₃ − Q₁', ['Q₃ + Q₁','Q₂ − Q₁','Q₃ − Q₂']]]);
  return G4(tp, q, o7(ans, wr)); };
const g12Int = () => { const tp=T2('Nguyên hàm, tích phân và ứng dụng','Antiderivatives, integrals and applications'), k=rnd(7), I=(a,b)=>`∫<sub>${a}</sub><sup>${b}</sup>`;
  if(k===0){ const n=randInt(2,5), c=randInt(1,4), a=c*(n+1); return G4(tp, `∫ ${a}x${SUP6(n)} dx = ?`, o7(`${cf11(c)}x${SUP6(n+1)} + C`, [`${a*n}x${SUP6(n-1)} + C`, `${a}x${SUP6(n+1)} + C`, `${cf11(c)}x${SUP6(n)} + C`, `${a*(n+1)}x${SUP6(n+1)} + C`])); }
  if(k===1){ const a=randInt(0,3), b=a+randInt(1,4); return G4(tp, `${I(a,b)} 2x dx = ?`, o7(b*b-a*a, [b*b+a*a||1, 2*(b-a), b-a, b*b, 2*b*b-2*a*a]), {ex:`[x²] = ${b}² − ${a}²`}); }
  if(k===2){ const a=randInt(0,2), b=a+randInt(1,2); return G4(tp, T2(`Diện tích hình phẳng giới hạn bởi đồ thị y = 3x², trục hoành và hai đường thẳng x = ${a}, x = ${b} là:`,`The area bounded by y = 3x², the x-axis and the lines x = ${a}, x = ${b} is:`), o7(b**3-a**3, [3*(b*b-a*a), b**3+a**3||2, 3*b*b, b**3-a**3+1, 6*(b-a)]), {ex:`${I(a,b)} 3x² dx = [x³]`}); }
  if(k===3){ const sq=rnd(2), b=pick(sq?[2,4,6]:[3,6]), v=sq?b*b/2:b**3/3; return G4(tp, T2(`Thể tích khối tròn xoay khi quay hình phẳng giới hạn bởi y = ${sq?'√x':'x'}, trục hoành, x = 0, x = ${b} quanh trục Ox là:`,`The volume when the region bounded by y = ${sq?'√x':'x'}, the x-axis, x = 0 and x = ${b} is rotated about the x-axis is:`), o7(`${v}π`, [`${v}`, `${2*v}π`, `${b*b}π`, `${v+b}π`, `${b}π`]), {ex:`V = π${I(0,b)} y² dx`}); }
  if(k===4){ const a=pick([2,4,6]), b=randInt(1,8), T=randInt(2,5), s=a*T*T/2+b*T; return G4(tp, T2(`Một vật chuyển động với vận tốc v(t) = ${a}t + ${b} (m/s). Quãng đường vật đi được từ t = 0 đến t = ${T} s là:`,`An object moves with velocity v(t) = ${a}t + ${b} (m/s). The distance travelled from t = 0 to t = ${T} s is:`), o7(`${s} m`, [a*T+b, a*T*T+b*T, a, s+b, s-T].map(v=>`${v} m`)), {ex:`s = ${I(0,T)} v(t) dt`}); }
  if(k===5){ const a=randInt(1,5), b=a+randInt(1,5), F=randInt(-9,9), d=randInt(1,12); return G4(tp, T2(`Cho F là một nguyên hàm của f trên đoạn [${a}; ${b}], F(${a}) = ${m9(F)}, F(${b}) = ${m9(F+d)}. Khi đó ${I(a,b)} f(x) dx bằng:`,`F is an antiderivative of f on [${a}; ${b}], F(${a}) = ${m9(F)}, F(${b}) = ${m9(F+d)}. Then ${I(a,b)} f(x) dx equals:`), o7(d, [-d, 2*F+d===d?d+3:2*F+d, d+1, b-a===d?d+2:b-a, F].map(m9)), {ex:`F(${b}) − F(${a})`}); }
  const [q,ans,wr]=pick([['∫ cos x dx = ?','sin x + C',['−sin x + C','cos x + C','−cos x + C']],['∫ sin x dx = ?','−cos x + C',['cos x + C','sin x + C','−sin x + C']],
    ['∫ eˣ dx = ?','eˣ + C',['xeˣ + C','eˣ/x + C','ln x + C']],['∫ (1/x) dx = ?','ln∣x∣ + C',['−1/x² + C','1/x² + C','eˣ + C']],
    [`${I('a','a')} f(x) dx = ?`,'0',['1','f(a)','2f(a)']],[`${I('a','b')} f(x) dx = ?`,`−${I('b','a')} f(x) dx`,[`${I('b','a')} f(x) dx`,'0','f(b) − f(a)']],
    [T2('Nếu F′(x) = f(x) thì F được gọi là gì của f?','If F′(x) = f(x), then F is called:'), T2('Một nguyên hàm','An antiderivative of f'), [T2('Đạo hàm','The derivative of f'), T2('Tiệm cận','An asymptote of f'), T2('Cực trị','An extremum of f')]],
    [T2('Diện tích hình phẳng giới hạn bởi đồ thị y = f(x), trục hoành, x = a, x = b (a < b) được tính bằng:','The area bounded by y = f(x), the x-axis, x = a and x = b (a < b) is:'), `${I('a','b')} ∣f(x)∣ dx`, [`${I('a','b')} f(x) dx`, `π${I('a','b')} f²(x) dx`, 'f(b) − f(a)']]]);
  return G4(tp, q, o7(ans, wr)); };
const g12Plane = () => { const tp=T2('Phương trình mặt phẳng, đường thẳng, mặt cầu','Equations of planes, lines and spheres'), k=rnd(8), N=()=>randInt(-5,5)||pick([2,-3]), a=N(), b=N(), c=N(), R=()=>randInt(-4,4), x0=R(), y0=R(), z0=R();
  if(k===0){ const d=randInt(-9,9); return G4(tp, T2(`Mặt phẳng ${eq12(a,b,c,d)} có một vectơ pháp tuyến là:`,`A normal vector of the plane ${eq12(a,b,c,d)} is:`), o7(v12(a,b,c), [v12(a,b,d), v12(b,c,d), v12(a,c,b), v12(b,a,c), v12(c,b,a), v12(a,b,0)].filter(v=>v!==v12(a,b,c)))); }
  if(k===1){ const d=-(a*x0+b*y0+c*z0); return G4(tp, T2(`Điểm nào thuộc mặt phẳng ${eq12(a,b,c,d)}?`,`Which point lies on the plane ${eq12(a,b,c,d)}?`), o7(v12(x0,y0,z0), [v12(x0+1,y0,z0), v12(x0,y0-1,z0), v12(x0,y0,z0+1), v12(x0-1,y0,z0)])); }
  if(k===2){ const [p,q,r,n]=pick([[1,2,2,3],[2,-1,2,3],[2,3,6,7],[1,-4,8,9],[2,6,-9,11],[4,4,7,9]]), kk=randInt(1,6), d=kk*n*pick([1,-1])-(p*x0+q*y0+r*z0);
    return G4(tp, T2(`Khoảng cách từ điểm M${v12(x0,y0,z0)} đến mặt phẳng ${eq12(p,q,r,d)} bằng:`,`The distance from M${v12(x0,y0,z0)} to the plane ${eq12(p,q,r,d)} is:`), o7(kk, [kk+1, kk*n, kk+2, kk*3, kk+3]), {ex:T2(`Chia ∣${p*x0+q*y0+r*z0+d}∣ cho ${n}.`,`Divide ∣${p*x0+q*y0+r*z0+d}∣ by ${n}.`)}); }
  if(k===3 || k===4){ const r=randInt(2,9), t=(v,u)=> u===0 ? `${v}²` : `(${v} ${sg8(-u)})²`, S=`${t('x',x0)} + ${t('y',y0)} + ${t('z',z0)} = ${r*r}`; if(!x0 || !y0 || !z0) return null;
    return k===3 ? G4(tp, T2(`Mặt cầu ${S} có tâm là điểm nào?`,`What is the centre of the sphere ${S}?`), o7(`I${v12(x0,y0,z0)}`, [`I${v12(-x0,-y0,-z0)}`, `I${v12(x0,y0,-z0)}`, `I${v12(-x0,y0,z0)}`, `I${v12(x0,-y0,z0)}`]))
      : G4(tp, T2(`Mặt cầu ${S} có bán kính bằng:`,`What is the radius of the sphere ${S}?`), o7(r, [r*r, 2*r, r+1, r+2, r-1])); }
  if(k===5){ const P=(v,p,u)=>`${v} = ${m9(p)} ${u<0?'−':'+'} ${cf11(Math.abs(u))}t`, L=`${P('x',x0,a)}, ${P('y',y0,b)}, ${P('z',z0,c)}`, dir=rnd(2); if(v12(a,b,c)===v12(x0,y0,z0)) return null;
    return G4(tp, T2(`Đường thẳng d: ${L} ${dir?'có một vectơ chỉ phương là':'đi qua điểm nào'}:`,`The line d: ${L} ${dir?'has direction vector':'passes through the point'}:`), o7(dir?v12(a,b,c):v12(x0,y0,z0), [dir?v12(x0,y0,z0):v12(a,b,c), v12(x0+a+1,y0,z0), v12(a,b,z0)===v12(a,b,c)?v12(a,b,z0+7):v12(a,b,z0), v12(x0,y0,c)===v12(x0,y0,z0)?v12(x0,y0,c+7):v12(x0,y0,c), v12(a+x0+1,b+y0+2,c+z0+3)])); }
  if(k===6){ const d=-(a*x0+b*y0+c*z0); if(!d) return null; return G4(tp, T2(`Mặt phẳng đi qua điểm M${v12(x0,y0,z0)} và có vectơ pháp tuyến n = ${v12(a,b,c)} có phương trình là:`,`The plane through M${v12(x0,y0,z0)} with normal vector n = ${v12(a,b,c)} is:`), o7(eq12(a,b,c,d), [eq12(a,b,c,-d), eq12(a,b,c,0), eq12(a,b,c,d+1), eq12(a,b,c,2*d)]), {ex:T2('Thay toạ độ M vào để tìm hệ số tự do.','Substitute M to find the constant term.')}); }
  const [q,ans,wr]=pick([[T2('Mặt phẳng (Oxy) có phương trình là:','The plane (Oxy) has the equation:'), 'z = 0', ['x = 0','y = 0','x + y = 0']],
    [T2('Hai mặt phẳng vuông góc với nhau khi hai vectơ pháp tuyến của chúng thế nào?','Two planes are perpendicular when their normal vectors are:'), T2('Vuông góc với nhau','Perpendicular'), [T2('Cùng phương','Parallel'), T2('Bằng nhau','Equal'), T2('Có cùng độ dài','The same length')]],
    [T2('Trục Ox có một vectơ chỉ phương là:','A direction vector of the x-axis is:'), '(1; 0; 0)', ['(0; 1; 0)','(0; 0; 1)','(0; 1; 1)']],
    [T2('Mặt cầu tâm O bán kính R có phương trình là:','The sphere with centre O and radius R has the equation:'), 'x² + y² + z² = R²', ['x² + y² + z² = R','x + y + z = R','x² + y² = R²']],
    [T2('Hai mặt phẳng song song thì hai vectơ pháp tuyến của chúng thế nào?','Two parallel planes have normal vectors that are:'), T2('Cùng phương','Parallel'), [T2('Vuông góc','Perpendicular'), T2('Luôn bằng vectơ không','Always zero'), T2('Không liên quan','Unrelated')]]]);
  return G4(tp, q, o7(ans, wr)); };
const g12Cond = () => { const tp=T2('Xác suất có điều kiện','Conditional probability'), k=rnd(6), D=v=>dec(v/100);
  if(k===0 || k===1){ const pb=pick([2,4,5,8]), pa=randInt(1,9), ab=pb*pa;
    return k===0 ? G4(tp, T2(`Cho P(B) = ${D(pb*10)} và P(AB) = ${D(ab)}. P(A∣B) = ?`,`Given P(B) = ${D(pb*10)} and P(AB) = ${D(ab)}. P(A∣B) = ?`), o7(D(pa*10), [D(ab*pb/10), D(pb*10-ab), D(pb*10+ab), D(pa*10+10), D(pa*10>10?pa*10-10:5)].filter(v=>!/^[−-]/.test(v))), {ex:'P(A∣B) = P(AB) / P(B)'})
      : G4(tp, T2(`Cho P(B) = ${D(pb*10)} và P(A∣B) = ${D(pa*10)}. P(AB) = ?`,`Given P(B) = ${D(pb*10)} and P(A∣B) = ${D(pa*10)}. P(AB) = ?`), o7(D(ab), [D(pb*10+pa*10), D(Math.abs(pb-pa)*10+5), D(ab+10), D(ab+5), D(pa*10)]), {ex:'P(AB) = P(B) · P(A∣B)'}); }
  if(k===2){ const N=pick([30,36,40,45]), g=randInt(12,N-10), s=randInt(3,g-2); return G4(tp, T2(`Lớp có ${N} học sinh, trong đó có ${g} bạn nữ. Có ${s} bạn nữ thích môn Toán. Chọn ngẫu nhiên một bạn, biết bạn đó là nữ. Xác suất bạn đó thích môn Toán là:`,`A class has ${N} pupils, ${g} of them girls. ${s} of the girls like maths. A pupil chosen at random is known to be a girl. The probability that she likes maths is:`), o7(fr(s,g), [fr(s,N), fr(g,N), fr(g-s,g), fr(s,N-g), fr(s+1,g)])); }
  if(k===3 || k===4){ const s1=pick([40,50,60,70,80]), s2=100-s1, e1=randInt(1,9), e2=randInt(1,9); if(e1===e2) return null; const tot=s1*e1+s2*e2;
    const vi=`Nhà máy có hai dây chuyền: dây chuyền I làm ra ${s1}% số sản phẩm với tỉ lệ lỗi ${e1}%, dây chuyền II làm ra ${s2}% số sản phẩm với tỉ lệ lỗi ${e2}%.`, en=`A factory has two lines: line I makes ${s1}% of the products with ${e1}% defective, line II makes ${s2}% with ${e2}% defective.`;
    return k===3 ? G4(tp, T2(`${vi} Lấy ngẫu nhiên một sản phẩm. Xác suất sản phẩm đó bị lỗi là:`,`${en} A product is chosen at random. The probability that it is defective is:`), o7(dec(tot/100)+'%', [e1+e2, (e1+e2)/2, s1*e1/100, s2*e2/100, tot/100+1].map(v=>dec(v)+'%')), {ex:T2('Công thức xác suất toàn phần.','The law of total probability.')})
      : G4(tp, T2(`${vi} Lấy ngẫu nhiên một sản phẩm thì thấy bị lỗi. Xác suất sản phẩm đó do dây chuyền I làm ra là:`,`${en} A product chosen at random is found defective. The probability that it came from line I is:`), o7(fr(s1*e1,tot), [fr(s2*e2,tot), fr(s1,100), fr(e1,e1+e2), fr(e1,100), fr(s1*e1,10000)]), {ex:T2('Công thức Bayes.','Bayes\' formula.')}); }
  const [q,ans,wr]=pick([[T2('Công thức tính xác suất có điều kiện P(A∣B) với P(B) > 0 là:','The formula for P(A∣B), with P(B) > 0, is:'), 'P(AB) / P(B)', ['P(AB) / P(A)','P(A) · P(B)','P(A) + P(B)']],
    [T2('Nếu A và B là hai biến cố độc lập thì P(A∣B) bằng:','If A and B are independent, P(A∣B) equals:'), 'P(A)', ['P(B)','P(AB)','0']],
    [T2('P(A∣B) đọc là gì?','How is P(A∣B) read?'), T2('Xác suất của A khi biết B đã xảy ra','The probability of A given that B has happened'), [T2('Xác suất của A hoặc B','The probability of A or B'), T2('Xác suất của A và B','The probability of A and B'), T2('Xác suất của B khi biết A đã xảy ra','The probability of B given A')]],
    [T2('Công thức Bayes dùng để làm gì?','What is Bayes\' formula used for?'), T2('Tính P(B∣A) khi biết P(A∣B) và các xác suất liên quan','Finding P(B∣A) from P(A∣B) and related probabilities'), [T2('Tính số trung bình','Finding a mean'), T2('Tính đạo hàm','Finding a derivative'), T2('Đếm số hoán vị','Counting permutations')]],
    [T2('Gieo một con xúc xắc. Biết số chấm là số chẵn, xác suất để số chấm lớn hơn 3 là:','A die is rolled. Given that the score is even, the probability that it is greater than 3 is:'), '2/3', ['1/2','1/3','1/6']],
    [T2('Rút một lá từ bộ bài 52 lá. Biết lá đó là chất cơ, xác suất để đó là lá Át là:','A card is drawn from a 52-card pack. Given that it is a heart, the probability that it is an ace is:'), '1/13', ['1/52','1/4','4/13']]]);
  return G4(tp, q, o7(ans, wr)); };
const MATH12 = [g12Mono, g12Mono, g12Mono, g12Max, g12Max, g12Max, g12Vec, g12Vec, g12Vec, g12Spread, g12Spread, g12Int, g12Int, g12Int, g12Plane, g12Plane, g12Plane, g12Cond, g12Cond, g12Cond].map(safe4);
const MATH = {
  mn: [mnAdd, mnAdd, mnSub, mnSub, mnBond, mnBond, mnNext, mnBig, mnMore, mnMore, mnPattern, mnPattern, mnPos, mnPos, MN_MEASURE, MN_TIME, mnDay, MN_SEASON, MN_3D],
  1: [
    ()=>{ const a=randInt(0,10), b=randInt(a===0 ? 1 : 0, 10-a); return Q(tr('Cộng trong phạm vi 10','Adding within 10'), `${a} + ${b} = ?`, numOpts(a+b,3), {say:tr(`${a} cộng ${b} bằng mấy?`,`What is ${a} plus ${b}?`)}); },
    ()=>{ const a=randInt(1,10), b=randInt(0,a); return Q(tr('Trừ trong phạm vi 10','Subtracting within 10'), `${a} − ${b} = ?`, numOpts(a-b,3), {say:tr(`${a} trừ ${b} bằng mấy?`,`What is ${a} minus ${b}?`)}); },
    ()=>{ const t=randInt(1,8), u=randInt(0,8), v=randInt(0,9-u), w=randInt(0,9-t); const a=t*10+u, b=w*10+v; return Q(tr('Cộng không nhớ trong phạm vi 100','Adding within 100'), `${a} + ${b} = ?`, errOpts(a+b, [Math.abs(a-b)]), {say:tr(`${a} cộng ${b} bằng mấy?`,`${a} plus ${b}?`)}); },
    ()=>{ const a=randInt(10,99), b=pick([a,randInt(10,99)]); const s=a>b?'>':a<b?'<':'='; return Q(tr('So sánh số','Comparing numbers'), `${a} ☐ ${b}`, {a:s, opts:['>','<','=']}, {say:tr(`So sánh ${a} và ${b}`,`Compare ${a} and ${b}`)}); },
    g1Sub100, g1Mental, g1Tens, g1Tens, g1Read, g1Next, g1Word, g1Word, g1Length, g1Length, g1Cal, g1CountShapes, g1_3D, g1Pos, g1Pat, g1Flat, g1Flat, g1Cmp10
  ],
  2: [
    ()=>{ let a,b; do{ a=randInt(11,89); b=randInt(2,99-a); }while((a%10)+(b%10)<10); return Q(tr('Cộng có nhớ trong phạm vi 100','Adding with regrouping'), `${a} + ${b} = ?`, numOpts(a+b,10), {say:tr(`${a} cộng ${b}`,`${a} plus ${b}`)}); },
    ()=>{ let a,b; do{ a=randInt(20,99); b=randInt(2,a-1); }while((a%10)>=(b%10)); return Q(tr('Trừ có nhớ trong phạm vi 100','Subtracting with regrouping'), `${a} − ${b} = ?`, numOpts(a-b,10), {say:tr(`${a} trừ ${b}`,`${a} minus ${b}`)}); },
    ()=>{ const m=pick([2,5]), k=randInt(1,10); return Object.assign(Q(tr(`Bảng nhân ${m}`,`Times table of ${m}`), `${m} × ${k} = ?`, numOpts(m*k,m), {say:tr(`${m} nhân ${k}`,`${m} times ${k}`)}), {fact:['×', m, k]}); },
    ()=>{ const m=pick([2,5]), k=randInt(1,10); return Object.assign(Q(tr(`Bảng chia ${m}`,`Dividing by ${m}`), `${m*k} : ${m} = ?`, numOpts(k,3), {say:tr(`${m*k} chia ${m}`,`${m*k} divided by ${m}`)}), {fact:[':', m*k, m]}); },
    g2Read, g2Read, g2Place, g2Cmp, g2Next, g2Add1000, g2Add1000, g2Sub1000, g2Sub1000, g2Mental, g2Find, g2Word, g2Word, g2MulMean, g2Measure, g2Measure, g2Time, g2Time, g2Geo, g2Chart, g2Chance,
    ()=>{ const a=randInt(5,40), b=randInt(3,30); const t=tr(`Lan có ${a} quả táo, mẹ cho thêm ${b} quả. Lan có tất cả bao nhiêu quả táo?`,`Lan has ${a} apples. Mum gives her ${b} more. How many apples does Lan have?`); return Q(tr('Bài toán có lời văn','Word problem'), t, numOpts(a+b,5), {say:t}); }
  ],
  3: [g3Read, g3Read, g3Place, g3Cmp, g3Round, g3Roman, g3AddSub, g3AddSub, g3Mental, g3Table9, g3Table9, g3Mul, g3Div, g3DivRem, g3Times, g3Times, g3Frac,
      g3Expr, g3Find, g3Word2, g3Word2, g3Geo, g3Geo, g3Perim, g3Area, g3Measure, g3Measure, g3Time, g3Time, g3Money, g3Table, g3Chance],
  4: MATH4,
  5: MATH5,
  6: [...MATH6,
    ()=>{ const a=randInt(-20,20), b=randInt(-20,20); return Q(tr('Cộng số nguyên','Adding integers'), `${a} + ${sgn(b)} = ?`, numOpts(a+b,5,String,true)); },
    ()=>{ const a=randInt(-12,12), b=randInt(-12,12); return Q(tr('Nhân số nguyên','Multiplying integers'), `${sgn(a)} × ${sgn(b)} = ?`, strOpts(String(a*b),[String(-a*b),String(a*b+a),String(a+b),String(a*b-b)].filter(x=>x!==String(a*b)))); },
    ()=>{ const g=randInt(2,12), a=g*randInt(2,9), b=g*randInt(2,9); const G=gcd(a,b); return Q(tr('Ước chung lớn nhất','Greatest common divisor'), `ƯCLN(${a}, ${b}) = ?`.replace('ƯCLN',tr('ƯCLN','GCD')), strOpts(String(G),[String(G*2),String(Math.max(1,G/2|0)),String(a*b/G),'1',String(G+1)])); },
    ()=>{ const a=randInt(2,12), b=randInt(2,12); const L=lcm(a,b); return Q(tr('Bội chung nhỏ nhất','Least common multiple'), `${tr('BCNN','LCM')}(${a}, ${b}) = ?`, strOpts(String(L),[String(a*b===L?L*2:a*b),String(L+a),String(gcd(a,b)),String(L*3)])); },
    ()=>{ const b=randInt(2,9), d=randInt(2,9), a=randInt(1,b-1), c=randInt(1,d-1); const ans=fr(a*d+c*b,b*d); return Q(tr('Cộng phân số khác mẫu','Add unlike fractions'), `${a}/${b} + ${c}/${d} = ?`, strOpts(ans,[fr(a+c,b+d),fr(a*d+c*b+1,b*d),fr(a*c,b*d),fr(Math.abs(a*d-c*b)||1,b*d)]), {ex:`= ${a*d}/${b*d} + ${c*b}/${b*d} = ${ans}`}); },
    ()=>{ const a=randInt(2,20), b=randInt(2,9), c=randInt(2,9); return Q(tr('Thứ tự thực hiện phép tính','Order of operations'), `${a} + ${b} × ${c} = ?`, strOpts(String(a+b*c),[String((a+b)*c),String(a+b+c),String(a*b+c)])); }
  ],
  7: [...MATH7,
    ()=>{ const a=randInt(2,9), n=randInt(2,4); return Q(tr('Luỹ thừa','Powers'), `${a}<sup>${n}</sup> = ?`, strOpts(String(a**n),[String(a*n),String(a**(n-1)),String(a**n+a),String(n**a)])); },
    ()=>{ const b=randInt(2,9), c=randInt(2,9), k=randInt(1,9); const a=b*k; return Q(tr('Tỉ lệ thức','Proportions'), `x / ${a} = ${c} / ${b}  ⇒  x = ?`, numOpts(c*k,4), {ex:`x = ${a} × ${c} : ${b} = ${c*k}`}); },
    ()=>{ const r=randInt(2,20); return Q(tr('Căn bậc hai số học','Square roots'), `√${r*r} = ?`, numOpts(r,3)); },
    ()=>{ const A=randInt(30,90), B=randInt(20,150-A); return Q(tr('Tổng ba góc trong tam giác','Angles in a triangle'), tr(`Tam giác ABC có Â = ${A}°, B̂ = ${B}°. Ĉ = ?`,`Triangle ABC: A = ${A}°, B = ${B}°. C = ?`), numOpts(180-A-B,10,v=>v+'°'), {ex:`Ĉ = 180° − ${A}° − ${B}° = ${180-A-B}°`}); },
    ()=>{ const a=randInt(-9,9)||1, b=randInt(1,6), c=randInt(-9,9)||2, d=randInt(1,6); const ans=fr(a*d+c*b,b*d); return Q(tr('Cộng số hữu tỉ','Adding rational numbers'), `${a}/${b} + ${sgn(c)}/${d} = ?`.replace(/\((-?\d+)\)\/(\d+)/,'($1/$2)'), strOpts(ans,[fr(a+c,b+d),fr(a*d-c*b,b*d),fr(-(a*d+c*b),b*d),fr(a*c,b*d)])); }
  ],
  8: [...MATH8,
    ()=>{ const a=randInt(2,9)*pick([1,-1]), x=randInt(-10,10), b=randInt(-20,20); const c=a*x+b; return Q(tr('Phương trình bậc nhất','Linear equations'), `${a}x ${b<0?'−':'+'} ${Math.abs(b)} = ${c}  ⇒  x = ?`, numOpts(x,4,String,true), {ex:`x = (${c} ${b<0?'+':'−'} ${Math.abs(b)}) : ${sgn(a)} = ${x}`}); },
    ()=>{ const [p,q,h]=pick([[3,4,5],[6,8,10],[5,12,13],[8,15,17],[9,12,15],[7,24,25]]); return Q(tr('Định lí Pythagore','Pythagorean theorem'), tr(`Tam giác vuông có hai cạnh góc vuông ${p} và ${q}. Cạnh huyền = ?`,`A right triangle has legs ${p} and ${q}. Hypotenuse = ?`), numOpts(h,3), {ex:`√(${p}² + ${q}²) = √${p*p+q*q} = ${h}`}); },
    ()=>{ const a=randInt(1,9); return Q(tr('Hằng đẳng thức','Algebraic identities'), `(x + ${a})² = ?`, strOpts(`x² + ${2*a}x + ${a*a}`,[`x² + ${a*a}`,`x² + ${a}x + ${a*a}`,`x² − ${2*a}x + ${a*a}`,`x² + ${2*a}x + ${2*a}`])); },
    ()=>{ const a=randInt(1,9); return Q(tr('Hằng đẳng thức','Algebraic identities'), `x² − ${a*a} = ?`, strOpts(`(x − ${a})(x + ${a})`,[`(x − ${a})²`,`(x + ${a})²`,`(x − ${a*a})(x + 1)`])); },
    ()=>{ const n=randInt(1,9); return Q(tr('Tính nhanh','Mental math'), `${100+n}² = ?`, strOpts(String((100+n)**2),[String(10000+n*n),String(10000+100*n+n*n),String((100+n)**2+100)]), {ex:`(100 + ${n})² = 10000 + ${200*n} + ${n*n}`}); }
  ],
  9: [...MATH9,
    ()=>{ const p=randInt(-9,9), q=randInt(-9,9); if(p===q) return MATH[9][0](); const s=p+q, m=p*q;
      const eq=`x² ${s>0?'−':'+'} ${Math.abs(s)}x ${m<0?'−':'+'} ${Math.abs(m)} = 0`.replace('+ 0x ','').replace('− 0x ','');
      const A=[Math.min(p,q),Math.max(p,q)].join('; ');
      return Q(tr('Phương trình bậc hai','Quadratic equations'), `${eq}`, strOpts(`x = ${A}`,[`x = ${-p}; ${-q}`.replace(/; (-?\d+)$/,(m0,v)=>'; '+v),`x = ${p+1}; ${q-1}`,`x = ${s}; ${m}`]), {ex:tr(`Δ = ${s*s-4*m}, hai nghiệm ${A}`,`Δ = ${s*s-4*m}, roots ${A}`)}); },
    ()=>{ const x=randInt(-9,9), y=randInt(-9,9); return Q(tr('Hệ hai phương trình','Systems of equations'), `x + y = ${x+y}<br>x − y = ${x-y}`, strOpts(`(${x}; ${y})`,[`(${y}; ${x})`,`(${x+1}; ${y-1})`,`(${-x}; ${y})`]), {ex:`2x = ${2*x} ⇒ x = ${x}, y = ${y}`}); },
    ()=>{ const a=randInt(2,9), b=pick([2,3,5,6,7]); return Q(tr('Căn thức bậc hai','Square roots'), `√${a*a*b} = ?`, strOpts(`${a}√${b}`,[`${b}√${a}`,`${a*a}√${b}`,`${a}√${a*b}`])); },
    ()=>{ const p=randInt(-8,8), q=randInt(-8,8), s=p+q, m=p*q; return Q(tr('Hệ thức Vi-ét','Vieta\'s formulas'), tr(`x² ${s>=0?'−':'+'} ${Math.abs(s)}x ${m<0?'−':'+'} ${Math.abs(m)} = 0 có x₁ + x₂ = ?`,`For x² ${s>=0?'−':'+'} ${Math.abs(s)}x ${m<0?'−':'+'} ${Math.abs(m)} = 0, x₁ + x₂ = ?`), numOpts(s,4,String,true)); }
  ],
  10: [...MATH10,
    ()=>{ const a=pick([1,2,-1,-2]), h=randInt(-5,5), k=randInt(-9,9); const b=-2*a*h, c=a*h*h+k;
      const f=`y = ${a===1?'':a===-1?'−':a}x² ${b<0?'−':'+'} ${Math.abs(b)}x ${c<0?'−':'+'} ${Math.abs(c)}`;
      return Q(tr('Hàm số bậc hai — đỉnh parabol','Quadratic function — vertex'), tr(`${f}. Toạ độ đỉnh?`,`${f}. Vertex?`), strOpts(`(${h}; ${k})`,[`(${-h}; ${k})`,`(${h}; ${-k})`,`(${k}; ${h})`]), {ex:`x = −b/2a = ${h}`}); },
    ()=>{ const n=randInt(4,10), k=randInt(2,Math.min(4,n-1)); let C=1; for(let i=0;i<k;i++) C=C*(n-i)/(i+1); return Q(tr('Tổ hợp','Combinations'), `C(${n}, ${k}) = ?`, strOpts(String(C),[String(C*k),String(n*k),String(C+n)])); },
    ()=>{ const n=randInt(4,9), k=randInt(2,3); let A=1; for(let i=0;i<k;i++) A*=n-i; return Q(tr('Chỉnh hợp','Permutations'), `A(${n}, ${k}) = ?`, strOpts(String(A),[String(A/(k===2?2:6)),String(n**k),String(A+n)])); },
    ()=>{ const T=pick([['sin 30°','1/2'],['cos 60°','1/2'],['sin 60°','√3/2'],['cos 30°','√3/2'],['sin 45°','√2/2'],['tan 45°','1'],['cos 90°','0'],['tan 60°','√3'],['sin 90°','1']]);
      return Q(tr('Giá trị lượng giác','Trig values'), `${T[0]} = ?`, strOpts(T[1],['1/2','√3/2','√2/2','1','0','√3'])); },
    ()=>{ const [p,q,h]=pick([[3,4,5],[6,8,10],[5,12,13],[8,6,10]]); const x1=randInt(-5,5), y1=randInt(-5,5); return Q(tr('Khoảng cách hai điểm','Distance between points'), `A(${x1}; ${y1}), B(${x1+p}; ${y1+q}). AB = ?`, numOpts(h,3)); }
  ],
  11: [...MATH11,
    ()=>{ const u=randInt(-5,10), d=randInt(-4,6)||2, n=randInt(5,15); return Q(tr('Cấp số cộng','Arithmetic sequences'), tr(`u₁ = ${u}, d = ${d}. u${n} = ?`,`u₁ = ${u}, d = ${d}. u${n} = ?`).replace(`u${n}`,`u<sub>${n}</sub>`), numOpts(u+(n-1)*d,Math.abs(d)||3,String,true), {ex:`u<sub>n</sub> = u₁ + (n − 1)d = ${u+(n-1)*d}`}); },
    ()=>{ const u=randInt(1,5), q=pick([2,3,-2]), n=randInt(3,6); return Q(tr('Cấp số nhân','Geometric sequences'), `u₁ = ${u}, q = ${q}. u<sub>${n}</sub> = ?`, strOpts(String(u*q**(n-1)),[String(u*q**n),String(u*q*(n-1)),String(u+q*(n-1))])); },
    ()=>{ const a=pick([2,3,5,10]), k=randInt(-2,4); const v=a**k; const vs = k<0 ? `1/${a**-k}` : String(v); return Q(tr('Lôgarit','Logarithms'), `log<sub>${a}</sub> ${vs} = ?`, numOpts(k,2,String,true)); },
    ()=>{ const a=randInt(-4,5)||1, b=randInt(-6,6), c=randInt(-9,9), x0=randInt(-3,4); return Q(tr('Đạo hàm','Derivatives'), `f(x) = ${a}x² ${b<0?'−':'+'} ${Math.abs(b)}x ${c<0?'−':'+'} ${Math.abs(c)}. f′(${x0}) = ?`, numOpts(2*a*x0+b,4,String,true), {ex:`f′(x) = ${2*a}x ${b<0?'−':'+'} ${Math.abs(b)}`}); },
    ()=>{ const T=pick([['sin x','cos x'],['cos x','−sin x'],['eˣ','eˣ'],['ln x','1/x'],['x³','3x²'],['√x','1/(2√x)']]); return Q(tr('Đạo hàm cơ bản','Basic derivatives'), `(${T[0]})′ = ?`, strOpts(T[1],['cos x','−sin x','eˣ','1/x','3x²','1/(2√x)','sin x'])); }
  ],
  12: [...MATH12,
    ()=>{ const a=randInt(1,6)*2, b=randInt(-5,8), k=randInt(1,4); return Q(tr('Tích phân','Integrals'), `∫<sub>0</sub><sup>${k}</sup> (${a}x ${b<0?'−':'+'} ${Math.abs(b)}) dx = ?`, numOpts(a*k*k/2+b*k,5,String,true), {ex:`[${a/2}x² ${b<0?'−':'+'} ${Math.abs(b)}x]₀^${k} = ${a*k*k/2+b*k}`}); },
    ()=>{ const T=pick([['x²','x³/3 + C'],['cos x','sin x + C'],['sin x','−cos x + C'],['eˣ','eˣ + C'],['1/x','ln∣x∣ + C'],['x³','x⁴/4 + C']]); return Q(tr('Nguyên hàm','Antiderivatives'), `∫ ${T[0]} dx = ?`, strOpts(T[1],['x³/3 + C','sin x + C','−cos x + C','eˣ + C','ln∣x∣ + C','x⁴/4 + C','2x + C','cos x + C'])); },
    ()=>{ const T=pick([[tr('Gieo một con xúc xắc. Xác suất ra mặt chẵn?','Roll a die. Probability of an even number?'),'1/2'],[tr('Gieo một con xúc xắc. Xác suất ra mặt 6?','Roll a die. Probability of a 6?'),'1/6'],
       [tr('Tung 2 đồng xu. Xác suất cả hai mặt ngửa?','Toss 2 coins. Probability of two heads?'),'1/4'],[tr('Gieo một con xúc xắc. Xác suất ra số lớn hơn 4?','Roll a die. Probability of more than 4?'),'1/3'],
       [tr('Rút 1 lá từ 52 lá bài. Xác suất ra lá Át?','Draw 1 card from 52. Probability of an ace?'),'1/13']]);
      return Q(tr('Xác suất','Probability'), T[0], strOpts(T[1],['1/2','1/6','1/4','1/3','1/13','2/3'])); },
    ()=>{ const [p,q,r,d]=pick([[1,2,2,3],[2,3,6,7],[1,4,8,9],[2,6,9,11],[4,4,7,9]]); const x=randInt(-3,3), y=randInt(-3,3), z=randInt(-3,3); return Q(tr('Khoảng cách trong không gian Oxyz','Distance in 3D'), `A(${x}; ${y}; ${z}), B(${x+p}; ${y+q}; ${z+r}). AB = ?`, numOpts(d,3)); },
    ()=>{ const a=pick([1,2,3]), h=randInt(-4,4), k=randInt(-9,9); const b=-2*a*h, c=a*h*h+k; return Q(tr('Giá trị nhỏ nhất của hàm số','Minimum value'), `f(x) = ${a===1?'':a}x² ${b<0?'−':'+'} ${Math.abs(b)}x ${c<0?'−':'+'} ${Math.abs(c)}. min f(x) = ?`, numOpts(k,4,String,true), {ex:`f′(x) = 0 ⇔ x = ${h}; f(${h}) = ${k}`}); }
  ]
};
const LEVELS = ['mn',1,2,3,4,5,6,7,8,9,10,11,12];
const levelName = l => l==='mn' ? tr('Mầm non (3–6 tuổi)','Preschool (3–6)') : tr(`Lớp ${l}`,`Grade ${l}`) + (l<=5?tr(' · Tiểu học',' · Primary'):l<=9?tr(' · THCS',' · Middle school'):tr(' · THPT',' · High school'));

/* =========================================================
   KIỂU CÂU MỚI CHO TOÁN 1–5 (js/formats.js): kéo vào, ghép cặp, xếp thứ tự, tìm, phân nhóm
   ========================================================= */
const distinct=(n, gen)=>{ const s=new Set(); let g=0; while(s.size<n && g++<500) s.add(gen()); return [...s]; };
const nearTiles=(ans, cand)=>{ const s=new Set([String(ans)]); for(const c of shuffle(cand.map(String))){ if(s.size>=3) break; s.add(c); } return [...s]; };
const asc=a=>a.slice().sort((x,y)=>x-y);
const tOrder=(nums, show=String, topic=tr('Xếp thứ tự','Ordering'))=>({fmt:'order', topic, key:'order:'+nums.join(','), items:asc(nums).map(show),
  ask:tr('Bé chạm các số theo thứ tự từ bé đến lớn nhé!','Tap the numbers from smallest to biggest!')});
const tMatch=(pairs, topic)=>({fmt:'match', topic, key:'match:'+pairs.map(p=>p[0]).sort().join(','), pairs,
  ask:tr('Bé nối mỗi phép tính với kết quả đúng nhé!','Match each sum with its answer!')});
const tBlank=(q, ans, others, topic, ask)=>({fmt:'drag', topic, key:'drag:'+q, q, answer:[String(ans)], tiles:nearTiles(ans, others), ask});
const MATH_TASKS = {
  mn: [()=>{ const nums=shuffle([1,2,3,4,5,6,7,8,9,10]).slice(0,4); return tOrder(nums, String, tr('Xếp thứ tự','Ordering')); }],
  1: [
    ()=>{ const n=randInt(11,99); return {fmt:'sticks', topic:tr('Que tính','Counting sticks'), key:'sticks:'+n, n, start:[0,0],
      ask:tr(`Bé lấy que tính làm số ${n} nhé! Mỗi bó là một chục.`, `Make ${n} with sticks! Each bundle is ten.`),
      rightSay:tr(`${n} gồm ${Math.floor(n/10)} chục và ${n%10} đơn vị`, `${n} is ${Math.floor(n/10)} tens and ${n%10} ones`)}; },
    ()=>{ const nums=distinct(4,()=>randInt(10,99)); return tOrder(nums, String, tr('Xếp thứ tự số đến 100','Ordering numbers to 100')); },
    ()=>{ const a=randInt(0,9), b=randInt(0,10-a), c=a+b; return tBlank(`${a} + ☐ = ${c}`, b, [b+1,b-1,b+2].filter(x=>x>=0&&x<=10), tr('Điền số còn thiếu','Missing number'),
      tr(`${a} cộng mấy bằng ${c}? Bé kéo số vào ô trống nhé!`,`${a} plus what makes ${c}? Drag the number into the box!`)); },
    ()=>tMatch(distinct(4,()=>randInt(2,10)).map(s=>{ const a=randInt(1,s-1); return [`${a} + ${s-a}`, String(s)]; }), tr('Cộng trong phạm vi 10','Adding within 10')),
    ()=>tOrder(distinct(4,()=>randInt(0,20))),
    ()=>{ const N=randInt(3,6); let ns; do{ ns=distinct(6,()=>randInt(0,10)); }while(ns.filter(x=>x>N).length<1 || ns.filter(x=>x<=N).length<2);
      return {fmt:'find', topic:tr('So sánh số','Comparing numbers'), key:`find:>${N}:`+asc(ns).join(','), move:'float',
        scene:ns.map(x=>({e:`<span class="fball">${x}</span>`, ok:x>N, say:num(x)})),
        ask:tr(`Bé chạm vào các quả bóng có số lớn hơn ${N} nhé!`,`Tap the balloons with numbers bigger than ${N}!`)}; }
  ],
  2: [
    ()=>{ const a=randInt(1,8)*10+randInt(5,9), b=randInt(10-a%10, 9), n=a+b;
      return {fmt:'sticks', topic:tr('Cộng có nhớ với que tính','Carrying with sticks'), key:'sticks:'+a+'+'+b, n, start:[Math.floor(a/10), a%10], carry:true,
        ask:tr(`Có ${a} que tính. Bé thêm ${b} que nữa nhé! Đủ mười que lẻ thì bó thành một chục.`, `There are ${a} sticks. Add ${b} more! Ten loose sticks make one bundle.`),
        rightSay:tr(`${a} cộng ${b} bằng ${n}`, `${a} plus ${b} is ${n}`)}; },
    ()=>{ const n=randInt(51,99); return {fmt:'sticks', topic:tr('Que tính','Counting sticks'), key:'sticks:'+n, n, start:[0,0],
      ask:tr(`Bé lấy que tính làm số ${n} nhé!`, `Make ${n} with sticks!`), rightSay:tr(`${n} gồm ${Math.floor(n/10)} chục và ${n%10} đơn vị`, `${n} is ${Math.floor(n/10)} tens and ${n%10} ones`)}; },
    ()=>{ let a,b; do{ a=randInt(11,79); b=randInt(2,99-a); }while((a%10)+(b%10)<10); const c=a+b;
      return tBlank(`${a} + ☐ = ${c}`, b, [b+10,b-10,b+1,b-1].filter(x=>x>0), tr('Điền số còn thiếu','Missing number'),
        tr(`${a} cộng mấy bằng ${c}? Bé kéo số vào ô trống nhé!`,`${a} plus what makes ${c}?`)); },
    ()=>{ const m=pick([2,5]); return tMatch(distinct(4,()=>randInt(1,10)).map(k=>[`${m} × ${k}`, String(m*k)]), tr(`Bảng nhân ${m}`,`Times table of ${m}`)); },
    ()=>{ let ns; do{ ns=distinct(6,()=>randInt(1,50)); }while(!ns.some(x=>x%2===0) || !ns.some(x=>x%2)); 
      return {fmt:'group', topic:tr('Số chẵn, số lẻ','Even and odd'), key:'group:chanle:'+asc(ns).join(','),
        groups:[{name:tr('Số chẵn','Even'),ic:'🔷'},{name:tr('Số lẻ','Odd'),ic:'🔶'}], items:ns.map(x=>({e:String(x), g:x%2})),
        ask:tr('Bé kéo số chẵn vào giỏ số chẵn, số lẻ vào giỏ số lẻ nhé!','Drag even numbers to Even and odd numbers to Odd!')}; },
    ()=>tOrder(distinct(4,()=>randInt(0,100))), ()=>tOrder(distinct(4,()=>randInt(100,1000)))
  ],
  3: [
    ()=>{ const b=randInt(2,9), a=randInt(2,10); return tBlank(`☐ × ${b} = ${a*b}`, a, [a+1,a-1,a+2].filter(x=>x>0), tr('Tìm thừa số','Missing factor'),
      tr(`Số nào nhân ${b} bằng ${a*b}? Bé kéo vào ô trống nhé!`,`What times ${b} makes ${a*b}?`)); },
    ()=>{ const ps=[]; const used=new Set(); let g=0; while(ps.length<4 && g++<200){ const a=randInt(2,9), b=randInt(2,9), div=Math.random()<0.4;
        const L=div?`${a*b} : ${a}`:`${a} × ${b}`, R=String(div?b:a*b); if(used.has(R)||ps.some(p=>p[0]===L)) continue; used.add(R); ps.push([L,R]); }
      return tMatch(ps, tr('Nhân, chia trong bảng','Times and division tables')); },
    ()=>tOrder(distinct(4,()=>randInt(100,999)))
  ],
  4: [
    ()=>{ const d=randInt(5,12), ns=asc(distinct(4,()=>randInt(1,d-1))); return {...tOrder(ns, n=>`${n}/${d}`, tr('So sánh phân số','Comparing fractions')), key:`order:frac${d}:`+ns.join(','),
      ask:tr('Bé chạm các phân số theo thứ tự từ bé đến lớn nhé!','Tap the fractions from smallest to biggest!')}; },
    ()=>{ const ps=[]; const used=new Set(); let g=0; while(ps.length<4 && g++<200){ const a=randInt(2,99), f=pick([10,100,1000]); const R=String(a*f); if(used.has(R)) continue; used.add(R); ps.push([`${a} × ${f}`, R]); }
      return tMatch(ps, tr('Nhân với 10, 100, 1000','Multiplying by 10, 100, 1000')); },
    ()=>{ let ns; do{ ns=distinct(6,()=>randInt(10,200)); }while(!ns.some(x=>x%3===0) || !ns.some(x=>x%3)); 
      return {fmt:'group', topic:tr('Dấu hiệu chia hết cho 3','Divisible by 3'), key:'group:chia3:'+asc(ns).join(','),
        groups:[{name:tr('Chia hết cho 3','Divisible by 3'),ic:'✅'},{name:tr('Không chia hết cho 3','Not divisible by 3'),ic:'❌'}], items:ns.map(x=>({e:String(x), g:x%3===0?0:1})),
        ask:tr('Bé kéo mỗi số vào đúng giỏ: chia hết cho 3 hay không chia hết cho 3.','Sort the numbers: divisible by 3 or not.')}; }
  ],
  5: [
    ()=>{ const ns=distinct(4,()=>randInt(1,999)/100); return {...tOrder(ns, dec, tr('So sánh số thập phân','Comparing decimals')),
      ask:tr('Bé chạm các số thập phân theo thứ tự từ bé đến lớn nhé!','Tap the decimals from smallest to biggest!')}; },
    ()=>{ const ps=[]; const used=new Set(); let g=0; while(ps.length<4 && g++<200){ const p=pick([10,20,25,50,75,5,40]), n=pick([20,40,60,80,100,200,400]);
        const R=dec(p*n/100); if(used.has(R)||ps.some(x=>x[0]===`${p}% ${tr('của','of')} ${n}`)) continue; used.add(R); ps.push([`${p}% ${tr('của','of')} ${n}`, R]); }
      return tMatch(ps, tr('Tỉ số phần trăm','Percentages')); },
    ()=>{ const a=randInt(10,99)/10, b=randInt(1,99)/10, c=Math.round((a+b)*10)/10;
      return tBlank(`${dec(a)} + ☐ = ${dec(c)}`, dec(b), [dec(Math.round((b+0.1)*10)/10), dec(Math.round((b+1)*10)/10), dec(Math.round(Math.abs(b-1)*10)/10)], tr('Cộng số thập phân','Adding decimals'),
        tr('Bé kéo số thích hợp vào ô trống nhé!','Drag the right number into the box!')); }
  ]
};

/* LINT: chuẩn hoá cách viết toán cho mọi câu sinh ra (chỉ phần chữ, không đụng thẻ HTML; đáp án và phương án qua cùng một phép nên vẫn khớp):
   dấu trừ thật "−" thay gạch nối, bỏ hệ số 1 ("1x" → "x"), bỏ "+ 0" và "0 +", bỏ số mũ 1 ("x¹" → "x"). */
function mathFmt(t){
  if(typeof t!=='string') return t;
  return t.split(/(<[^>]*>)/).map((p,i)=>i%2 ? p : p
    .replace(/(^|[\s(\[{=,;:+×÷·*\/^<>≤≥|])-(?=[\d.,a-zA-Zπ√(∞])/g,'$1−')
    .replace(/(\S) - (?=[\d(a-zA-Zπ√])/g,'$1 − ')
    .replace(/(^|[^\d.,\wÀ-ỹ])1([xyzt])(?![\wÀ-ỹ])/g,'$1$2')
    .replace(/([xyzt])¹(?![⁰¹²³⁴⁵⁶⁷⁸⁹])/g,'$1')
    .replace(/ [+−] 0[xyzt][²³]?(?![\wÀ-ỹ⁰¹²³⁴⁵⁶⁷⁸⁹])/g,'')
    .replace(/([a-z²³)]) [+−] 0(?![\d,.\/])/g,'$1')
    .replace(/(^|[=(;] ?)0 \+ (?=[^=]*[a-z])/g,'$1')
  ).join('');
}
function mathFmtQ(q){ if(!q || q.fmt) return q; for(const k of ['q','a','ex','why']) if(typeof q[k]==='string') q[k]=mathFmt(q[k]); if(Array.isArray(q.opts)) q.opts=q.opts.map(x=>typeof x==='string' ? mathFmt(x) : x); if(Array.isArray(q.alts)) q.alts=q.alts.map(x=>typeof x==='string' ? mathFmt(x) : x); return q; }
Object.keys(MATH).forEach(g=>{ if(Array.isArray(MATH[g])) MATH[g]=MATH[g].map(f=>{ if(typeof f!=='function') return f; const w=(...a)=>mathFmtQ(f(...a)); w.inner=f.inner||f; return w; }); });

/* bản V0: chọn chưa đúng thì gợi ý cách nghĩ theo loại câu (không âm báo sai) */
function mathHint(q, g){ const t=String(q.topic||'');
  if(g!=='mn' && g>3) return '';
  if(/Cộng|cộng|Adding|Đếm|đếm|Count/.test(t)) return tr('Mình đếm tiếp bằng ngón tay nhé!','Let\'s count on with our fingers!');
  if(/Trừ|trừ|Subtract/.test(t)) return tr('Mình bớt đi từng cái một, đếm xem còn mấy nhé!','Take away one at a time and count what is left!');
  if(/So sánh|lớn|bé|nhiều|ít|Compar|More|Fewer/.test(t)) return tr('Mình xếp hai bên cạnh nhau xem bên nào nhiều hơn nhé!','Line them up side by side and see which has more!');
  if(/chục|Tens|tens/.test(t)) return tr('Mình đếm số chục trước, rồi tới số lẻ nhé!','Count the tens first, then the ones!');
  if(/giờ|Đồng hồ|time|clock/i.test(t)) return tr('Mình nhìn kim ngắn chỉ số mấy nhé!','Look at where the short hand points!');
  if(/Đo|dài|Length|Measur/.test(t)) return tr('Mình so từ vạch 0 nhé!','Start from the 0 mark!');
  return tr('Mình đọc lại thật chậm rồi nghĩ thêm chút nhé!','Let\'s read it again slowly and think a bit more!'); }
/* 🤔 ƯỚC LƯỢNG PHÉP TÍNH (bản 309, UL3): làm tròn rồi nhẩm; lựa chọn cách nhau xa, đáp án là số gần giá trị thật nhất. Lời: CHỜ DUYỆT
   tip = gợi ý khi chưa khớp, ex = cách kiểm, est = đọc to cách kiểm sau khi chọn đúng; v = giá trị thật (cho test) */
const estQ = (q, est, wrongs, v, ex, tip, say) => ({topic:T2('Ước lượng kết quả','Estimating'), q, a:fN4(est), opts:uniq([est, ...shuffle(wrongs.filter(x=>x>0 && x!==est)).slice(0,2)]).sort((x,y)=>x-y).map(fN4), v, ex, tip, est:true, say:sayN(say||plain(q))});
const nearOf = (k, U, d) => k*U+pick([-1,1])*randInt(1, d);   // số ở sát một số tròn
/* lớp 3: tròn trăm; lớp 4: tròn nghìn */
const estRound = U => () => { const add=Math.random()<.6, i=randInt(add ? 1 : 5, add ? 5 : 9), j=randInt(add ? 2 : 1, add ? 4 : i-3), a=nearOf(i,U,U*.05), b=nearOf(j,U,U*.05), s=add ? '+' : '−', e=(add ? i+j : i-j), g=Math.max(2, Math.ceil(e*.4)), v=add ? a+b : a-b;
  return estQ(T2(`${fN4(a)} ${s} ${fN4(b)} khoảng bao nhiêu?`,`About how much is ${fN4(a)} ${s} ${fN4(b)}?`), e*U, [e+g, e-g, e+2*g].map(x=>x*U), v,
    T2(`${fN4(a)} gần ${fN4(i*U)}, ${fN4(b)} gần ${fN4(j*U)}. ${fN4(i*U)} ${s} ${fN4(j*U)} = ${fN4(e*U)}.`,`${fN4(a)} is near ${fN4(i*U)}, ${fN4(b)} is near ${fN4(j*U)}. ${fN4(i*U)} ${s} ${fN4(j*U)} = ${fN4(e*U)}.`),
    T2(`Con làm tròn trước: ${fN4(a)} gần số tròn ${U===100 ? 'trăm' : 'nghìn'} nào?`,`Round first: which ${U===100 ? 'hundred' : 'thousand'} is ${fN4(a)} near?`), T2(`${a} ${add ? 'cộng' : 'trừ'} ${b} khoảng bao nhiêu?`,`About how much is ${a} ${add ? 'plus' : 'minus'} ${b}?`)); };
const g3Est = estRound(100), g4Est = estRound(1000);
const g5Est = () => { if(Math.random()<.55){ const i=randInt(2,9), j=randInt(2,9), a=nearOf(i,10,1), b=nearOf(j,10,1), e=i*j*100; return estQ(T2(`${a} × ${b} khoảng bao nhiêu?`,`About how much is ${a} × ${b}?`), e, [e*10, e/10, e*2, e*5], a*b, T2(`${a} gần ${i*10}, ${b} gần ${j*10}. ${i*10} × ${j*10} = ${fN4(e)}.`,`${a} is near ${i*10}, ${b} is near ${j*10}. ${i*10} × ${j*10} = ${fN4(e)}.`), T2('Con làm tròn từng số tới hàng chục rồi nhân nhẩm.','Round each number to the nearest ten, then multiply.')); }
  const i=randInt(1,6), j=randInt(2,6), a=r3(i*10+pick([-1,1])*randInt(1,3)/10), b=r3(j*10+pick([-1,1])*randInt(1,3)/10), e=(i+j)*10, g=Math.max(20, Math.ceil(e*.04)*10); return estQ(T2(`${dec(a)} + ${dec(b)} khoảng bao nhiêu?`,`About how much is ${dec(a)} + ${dec(b)}?`), e, [e+g, e-g, e*10], r3(a+b), T2(`${dec(a)} gần ${i*10}, ${dec(b)} gần ${j*10}. ${i*10} + ${j*10} = ${e}.`,`${dec(a)} is near ${i*10}, ${dec(b)} is near ${j*10}. ${i*10} + ${j*10} = ${e}.`), T2('Con làm tròn từng số tới số tròn chục gần nhất.','Round each number to the nearest ten.')); };
/* hai cách ước lượng: làm tròn cả hai số thì dễ nhẩm; cách nào sát hơn thì tính ra mà so */
const g5TwoWays = () => { const i=randInt(2,9), j=randInt(2,9), a=nearOf(i,10,2), b=nearOf(j,10,2), v=a*b, x=i*j*100, y=i*10*b, dx=Math.abs(x-v), dy=Math.abs(y-v); if(dx===dy) return null; const X=`${i*10}\u00a0×\u00a0${j*10}`, Y=`${i*10}\u00a0×\u00a0${b}`, easy=Math.random()<.5;
  return {topic:T2('Ước lượng kết quả','Estimating'), q:T2(`Ước lượng ${a} × ${b} theo hai cách: ${X} và ${Y}. Cách nào ${easy ? 'dễ nhẩm hơn' : 'cho kết quả sát hơn'}?`,`Two ways to estimate ${a} × ${b}: ${X} and ${Y}. Which is ${easy ? 'easier to do in your head' : 'closer'}?`), a:easy ? X : dx<dy ? X : Y, opts:[X,Y], v, est:true,
    ex:easy ? T2(`${X} chỉ có số tròn chục: ${i} × ${j} = ${i*j}, thêm hai số 0 là ${fN4(x)}.`,`${X} uses only tens: ${i} × ${j} = ${i*j}, then two zeros make ${fN4(x)}.`) : T2(`${a} × ${b} = ${fN4(v)}. ${X} = ${fN4(x)}, lệch ${dx}. ${Y} = ${fN4(y)}, lệch ${dy}.`,`${a} × ${b} = ${fN4(v)}. ${X} = ${fN4(x)}, off by ${dx}. ${Y} = ${fN4(y)}, off by ${dy}.`),
    tip:easy ? T2('Con thử nhẩm cả hai, cách nào nhanh hơn?','Try both in your head. Which is quicker?') : T2('Con tính cả hai rồi so với kết quả thật.','Work out both, then compare with the exact answer.')}; };
/* 🦊 Có hợp lí không? Khoảng một nửa số câu bạn cáo nói đúng; câu sai luôn lệch từ một nửa trở lên */
const estFox = lv => () => { let a,b,A,B,s=pick(lv===2 ? ['+','−'] : ['+','−','×']); const f=lv===5 ? dec : fN4, U=lv===2 ? 10 : lv===3 ? 100 : 1000;
  if(s==='×'){ if(lv===3){ A=randInt(2,9)*10; a=A+pick([-1,1])*randInt(1,2); B=b=randInt(3,9); } else if(lv===4){ A=randInt(2,9)*10; B=randInt(2,9)*10; a=A+pick([-1,1]); b=B+pick([-1,1]); } else { A=randInt(2,9); B=randInt(2,9); a=r3(A+pick([-1,1])*randInt(1,2)/10); b=r3(B+pick([-1,1])*randInt(1,2)/10); } }
  else { const i=randInt(s==='+' ? 1 : 5, s==='+' ? 5 : 9), j=s==='+' ? randInt(1,4) : randInt(1, i-3); if(lv===5){ A=i*10; B=j*10; a=r3(A+pick([-1,1])*randInt(1,9)/10); b=r3(B+pick([-1,1])*randInt(1,9)/10); } else { A=i*U; B=j*U; a=nearOf(i,U,U===10 ? 2 : U*.05); b=nearOf(j,U,U===10 ? 2 : U*.05); } }
  const calc=(x,y)=>r3(s==='+' ? x+y : s==='−' ? x-y : x*y), v=calc(a,b), E=calc(A,B), good=Math.random()<.5, k=lv===5 ? 1 : 0, said=good ? v : k ? r3(pick([v*10, v/10, v*2.1])) : pick([v*10+randInt(0,9), Math.max(1, Math.floor(v/10)), v*2+randInt(1,9)]), ok=T2('Hợp\u00a0lí','Makes sense'), no=T2('Xem\u00a0lại','Check again'), W={'+':T2('cộng','plus'),'−':T2('trừ','minus'),'×':T2('nhân','times')}[s];
  return {topic:T2('Có hợp lí không?','Does it make sense?'), q:`🦊 ${T2('Bạn cáo nói','Fox says')}: ${f(a)} ${s} ${f(b)} = ${f(said)}`, a:good ? ok : no, opts:[ok,no], v, said, est:true,
    say:T2(`Bạn cáo nói ${a} ${W} ${b} bằng ${said}. Hợp lí hay cần xem lại?`,`Fox says ${a} ${W} ${b} equals ${said}. Does it make sense, or check again?`), tip:T2(`Con nhẩm số tròn trước: ${f(A)} ${s} ${f(B)}.`,`Try round numbers first: ${f(A)} ${s} ${f(B)}.`),
    ex:`${f(A)} ${s} ${f(B)} = ${f(E)}, `+(good ? T2(`nên ${f(said)} là hợp lí.`,`so ${f(said)} makes sense.`) : said>v ? T2(`nên ${f(said)} lớn quá.`,`so ${f(said)} is too big.`) : T2(`nên ${f(said)} nhỏ quá.`,`so ${f(said)} is too small.`))}; };
const g2Fox = estFox(2), g3Fox = estFox(3), g4Fox = estFox(4), g5Fox = estFox(5);
MATH[2].push(g2Fox); MATH[3].push(g3Est, g3Fox); MATH[4].push(...[g4Est, g4Fox].map(safe4)); MATH[5].push(...[g5Est, g5Est, g5TwoWays, g5Fox].map(safe4));

function startMath(stage){
  gradeGame(stage, {bank:MATH, tasks:MATH_TASKS, grades:['mn',1,2,3,4,5,6,7,8,9,10,11,12], hint:(q,...x)=>(q && q.errs && typeof wbHint==='function' && wbHint(q)) || (q && q.tip) || mathHint(q,...x),
    promptExtra: (box,q,g) => { if(typeof BMD==='object') BMD.attach(box, q, g); if(typeof MsGrid==='object') MsGrid.attach(box, q); },   // HD1: Xem trên lưới   // LV1: sơ đồ đoạn thẳng + đề từng câu
    say: (q,g) => q.bar && typeof BMD==='object' ? '' : g==='mn' ? (q.say || mnSpeak(q.q)) : g<=3 ? (q.say||'') : '',   // có sơ đồ: BMD đọc từng câu
    sayRight: (q,g) => { if(g==='mn'){ const a=mnSpeak(q.a); return a ? [tr(`Đáp án là ${a}`,`The answer is ${a}`)] : ''; }
      if(q.est) return [q.ex];   // UL3: gấu nói cách kiểm
      return g<=3 ? [tr(`Đáp án là ${mathAnswerSay(sayN(q.a))}`,`The answer is ${mathAnswerSay(sayN(q.a))}`)] : ''; }});
}
GAMES.math = {ic:'➗', vi:'Toán theo lớp', en:'Math by grade', bg:'#26a69a', start:startMath};
