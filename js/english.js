'use strict';
/* =========================================================
   TIẾNG ANH MẦM NON → LỚP 12
   ========================================================= */
const EN_PICS = [...ANIMALS, ...FRUITS, ...VEGGIES, ...FOODS, ...THINGS2, ...VEHICLES];
const EN_COLORS = [...SCOLORS.map(c=>[c[0], c[2]]), ['#1d1d1f','black'], ['#8e8e93','grey']];
const EN_BODY = [['👁️','eye'],['👃','nose'],['👂','ear'],['👄','mouth'],['✋','hand'],['🦶','foot'],['🦵','leg'],['🦷','tooth'],['💪','arm'],['👆','finger'],['🙂','face'],['💇','hair']];
const EN_WEATHER = [['☀️','sunny'],['🌧️','rainy'],['❄️','snowy'],['☁️','cloudy'],['💨','windy'],['🌫️','foggy'],['⛈️','stormy'],['🥵','hot'],['🥶','cold']];
const EN_SCHOOL = [['✏️','pencil'],['📏','ruler'],['📖','book'],['🎒','school bag'],['✂️','scissors'],['🖍️','crayon'],['📓','notebook'],['🖊️','pen'],['🖌️','paintbrush'],['📎','paper clip']];
const NUMW = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];
const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

/* nghe từ → chọn hình (mầm non) */
function listenPick(list, topic){ return () => { const it=pick(list), w=it[3]||it[1], e=it[0];
  const others=shuffle(list.filter(x=>x[0]!==e)).slice(0,3).map(x=>x[0]);
  return {topic:topic||'Nghe và chọn hình|Listen and choose', q:`🔊 <b>${w}</b>`, a:e, opts:[e,...others], sayEn:w}; }; }
/* nhìn hình → chọn từ */
function picWord(list, topic){ return () => { const it=pick(list), w=it[3]||it[1];
  const others=shuffle([...new Set(list.map(x=>x[3]||x[1]).filter(x=>x!==w))]).slice(0,3);
  return {topic:topic||'Vocabulary|Vocabulary', q:`<span class="emo">${it[0]}</span><br>What is this?`, a:w, opts:[w,...others], sayEn:'What is this?', ansEn:w}; }; }
function colorQ(){ const c=pick(EN_COLORS); const others=shuffle(EN_COLORS.filter(x=>x!==c)).slice(0,3).map(x=>x[1]);
  return {topic:'Colors|Colors', q:`<span class="emo cdot" style="color:${c[0]}">●</span><br>What color is it?`, a:c[1], opts:[c[1],...others], sayEn:'What color is it?', ansEn:c[1]}; }
function countEn(max){ return () => { const n=randInt(1,max), e=pick(['🍎','⭐','🐟','🎈','🌸','🚗']);
  return {topic:'Numbers|Numbers', q:`<span class="emo" style="font-size:.8em">${e.repeat(n)}</span><br>How many?`, a:NUMW[n], opts:[n,n+1,n-1,n+2].filter(x=>x>=1&&x<=20).map(x=>NUMW[x]), sayEn:'How many?', ansEn:NUMW[n]}; }; }
function numWord(){ const n=randInt(11,20); return {topic:'Numbers 11–20|Numbers 11–20', q:`<b>${n}</b>`, a:NUMW[n], opts:[n,n-1,n+1,n-10,n===20?18:n+2].filter(x=>x>=1&&x<=20).map(x=>NUMW[x]), ansEn:NUMW[n]}; }
function dayAfter(){ const i=rnd(7); return {topic:'Days of the week|Days of the week', q:`What day comes after <b>${DAYS[i]}</b>?`, a:DAYS[(i+1)%7], opts:[DAYS[(i+1)%7],DAYS[(i+2)%7],DAYS[(i+6)%7],DAYS[(i+3)%7]], sayEn:`What day comes after ${DAYS[i]}?`, ansEn:DAYS[(i+1)%7]}; }
function monthAfter(){ const i=rnd(12); return {topic:'Months|Months', q:`What month comes after <b>${MONTHS[i]}</b>?`, a:MONTHS[(i+1)%12], opts:[MONTHS[(i+1)%12],MONTHS[(i+2)%12],MONTHS[(i+11)%12],MONTHS[(i+5)%12]], ansEn:MONTHS[(i+1)%12]}; }
function clockQ(){ const h=randInt(1,12), cl=String.fromCodePoint(0x1F550+h-1);
  return {topic:'Telling the time|Telling the time', q:`<span class="emo">${cl}</span><br>What time is it?`, a:`It's ${NUMW[h]} o'clock.`, opts:[h,h%12+1,(h+10)%12+1,(h+5)%12+1].map(x=>`It's ${NUMW[x]} o'clock.`), sayEn:'What time is it?'}; }
const AN_WORDS=['apple','egg','orange','umbrella','elephant','ice cream','owl','ant','octopus'], A_WORDS=['cat','dog','banana','book','pen','kite','house','ball','car'];
const articleQ = classify('a or an?|a or an?', w=>`___ <b>${w}</b>`, [['an',AN_WORDS],['a',A_WORDS]]);
const PLURALS=[['box','boxes'],['bus','buses'],['baby','babies'],['child','children'],['man','men'],['woman','women'],['foot','feet'],['tooth','teeth'],['mouse','mice'],['sheep','sheep'],['cat','cats'],['watch','watches'],['knife','knives'],['leaf','leaves'],['tomato','tomatoes'],['city','cities']];
/* bản 183: lớp 3 chỉ số nhiều có quy tắc (-s, -es, -ies) và có tranh một / nhiều; mọi phương án đều viết đúng (không nhiễu viết sai). Bất quy tắc để lớp 4 (pluralQ) */
const PLURALS_REG = [['📦','box','boxes'],['🚌','bus','buses'],['👶','baby','babies'],['🐱','cat','cats'],['⌚','watch','watches'],['🍅','tomato','tomatoes'],['🐶','dog','dogs'],['🍎','apple','apples'],['📕','book','books'],['🦊','fox','foxes'],['🍓','strawberry','strawberries'],['🚗','car','cars'],['🎈','balloon','balloons'],['🍑','peach','peaches']];
const pluralQ3 = () => { const [e,s,p]=pick(PLURALS_REG), n=Math.random()<0.4 ? 1 : randInt(2,4), one=(/^[aeiou]/.test(s) ? 'an ' : 'a ')+s, many=k=>`${NUMW[k]} ${p}`;
  const a=n===1 ? one : many(n), opts=n===1 ? [one, many(2), many(3)] : [a, one, many(n===2 ? 3 : n-1)];
  return {topic:'Plural nouns|Plural nouns', q:`<span class="emo" style="font-size:${n>2 ? '.7em' : '1em'}">${e.repeat(n)}</span><br>What can you see?`, a, opts, sayEn:'What can you see?', ansEn:`I can see ${a}.`}; };
function pluralQ(){ const [s,p]=pick(PLURALS);
  const wrong=[s+'s', s+'es', s.replace(/y$/,'ies'), s+'ies', p+'s', s].filter(x=>x!==p);
  return {topic:'Plural nouns|Plural nouns', q:`one <b>${s}</b> → two ___`, a:p, opts:[p,...shuffle([...new Set(wrong)]).slice(0,3)], ansEn:`two ${p}`}; }
const BE_Q = bank('Verb "to be"|Verb "to be"', [
  ['She ___ a teacher.','is',['am','are','be']],['They ___ my friends.','are',['is','am','be']],['I ___ ten years old.','am',['is','are','be']],
  ['The cat ___ under the table.','is',['are','am','be']],['We ___ in the classroom.','are',['is','am','be']],['My parents ___ doctors.','are',['is','am','be']],
  ['I ___ a pupil.','am',['is','are','be']],['It ___ a big dog.','is',['are','am','be']],['You ___ my best friend.','are',['is','am','be']],['He ___ in grade 3.','is',['am','are','be']],['The books ___ on the desk.','are',['is','am','be']],['My mum ___ a nurse.','is',['am','are','be']]]);
/* bảng động từ: nguyên mẫu, ngôi 3, V-ing, quá khứ, phân từ II, nghĩa */
const VERBS = [['go','goes','going','went','gone','đi'],['eat','eats','eating','ate','eaten','ăn'],['drink','drinks','drinking','drank','drunk','uống'],['see','sees','seeing','saw','seen','nhìn thấy'],
  ['write','writes','writing','wrote','written','viết'],['swim','swims','swimming','swam','swum','bơi'],['come','comes','coming','came','come','đến'],['take','takes','taking','took','taken','lấy'],
  ['give','gives','giving','gave','given','cho'],['buy','buys','buying','bought','bought','mua'],['make','makes','making','made','made','làm'],['do','does','doing','did','done','làm'],
  ['have','has','having','had','had','có'],['fly','flies','flying','flew','flown','bay'],['sing','sings','singing','sang','sung','hát'],['speak','speaks','speaking','spoke','spoken','nói'],
  ['teach','teaches','teaching','taught','taught','dạy'],['catch','catches','catching','caught','caught','bắt'],['play','plays','playing','played','played','chơi'],['watch','watches','watching','watched','watched','xem'],
  ['study','studies','studying','studied','studied','học'],['visit','visits','visiting','visited','visited','thăm'],['wash','washes','washing','washed','washed','rửa'],['stop','stops','stopping','stopped','stopped','dừng'],
  ['dance','dances','dancing','danced','danced','nhảy múa'],['begin','begins','beginning','began','begun','bắt đầu'],['break','breaks','breaking','broke','broken','làm vỡ'],['choose','chooses','choosing','chose','chosen','chọn'],
  ['know','knows','knowing','knew','known','biết'],['think','thinks','thinking','thought','thought','nghĩ'],['sleep','sleeps','sleeping','slept','slept','ngủ'],['sit','sits','sitting','sat','sat','ngồi'],
  ['win','wins','winning','won','won','thắng'],['leave','leaves','leaving','left','left','rời đi'],['run','runs','running','ran','run','chạy'],['read','reads','reading','read','read','đọc']];
const REGULAR = v => v[3].endsWith('ed');
/* bản 187 (J0/N0): lớp 4–5 chỉ dùng động từ của chủ đề; phương án chỉ là dạng có thật (không going/gone ở hiện tại đơn, không vOpts) */
const V4 = ['go','eat','drink','swim','play','watch','visit','dance','sing','read','write','have','do','make','study','wash','run','fly'].map(w=>VERBS.find(v=>v[0]===w));
const V5 = ['go','eat','drink','see','write','swim','come','take','give','buy','make','do','have','fly','sing','speak','teach','play','watch','study','visit','wash','dance','read','run'].map(w=>VERBS.find(v=>v[0]===w));
const VERBS5 = V5;
/* EN-FIX: câu ghép phải là câu thật – ngoại động từ luôn có tân ngữ (không "He has every day."), động từ trạng thái (know, think, see…)
   không chia tiếp diễn / "has just", "The dog" chỉ đi với việc con chó làm được. VOBJ: phần đi sau động từ (rỗng = nội động từ). */
const VOBJ = { go:'to school', eat:'rice', drink:'milk', see:'my friends', write:'a letter', swim:'in the pool', come:'home', take:'a photo', give:'my sister a gift', buy:'some bread',
  make:'a cake', do:'homework', have:'breakfast', fly:'a kite', sing:'a song', speak:'English', teach:'English', catch:'the ball', play:'football', watch:'TV', study:'maths', visit:'the zoo',
  wash:'the dishes', stop:'the car', dance:'', begin:'the lesson', break:'a cup', choose:'a book', know:'the answer', think:'about it', sleep:'', sit:'by the window', win:'the game', leave:'home', run:'in the park', read:'a book' };
const EN_STATE = new Set(['know','think','see','have','win','leave','break','choose','come','begin','stop']);   // không chia tiếp diễn trong bài này (trạng thái, hoặc việc xảy ra trong chốc lát)
const EN_DAILY_NO = new Set(['sleep','visit','break','win','choose','know','think','leave','stop','begin','catch','take','give','buy','teach','fly','come']);   // "every day" nghe vô lý / không tự nhiên
const DOG_OK = new Set(['eat','drink','sleep','run','swim','play','catch']);
const DOGOBJ = { eat:'its food', drink:'water', play:'with a ball', run:'in the park', swim:'in the river', catch:'the ball', sleep:'' };
const enVo = (v, s) => { const o = s === 'The dog' ? DOGOBJ[v[0]] : VOBJ[v[0]]; return o ? ' ' + enSp(o) : ''; };
const enSubj = (list, v) => { let s; do { s = pick(list); } while (s === 'The dog' && !DOG_OK.has(v[0])); return enSp(s); };
function presentSimple4(){ const v=pick(V4.filter(x=>!EN_DAILY_NO.has(x[0]))), third=Math.random()<0.5, s=enSubj(third?S3:SP, v);
  return {topic:'Present simple|Present simple', q:`${s} ___ (${v[0]})${enVo(v, s)} every day.`, a:third?v[1]:v[0], opts:[v[0], v[1]]}; }
function verbMeaning4(){ const v=pick(V4); return {topic:'Vocabulary: verbs|Vocabulary: verbs', q:T(`<b>${v[0]}</b> nghĩa là gì?|What does <b>${v[0]}</b> mean in Vietnamese?`), a:v[5], opts:[v[5],...shuffle([...new Set(V4.filter(x=>x[5]!==v[5]).map(x=>x[5]))]).slice(0,3)]}; }
function verbMeaning5(){ const v=pick(V5); return {topic:'Vocabulary: verbs|Vocabulary: verbs', q:T(`<b>${v[0]}</b> nghĩa là gì?|What does <b>${v[0]}</b> mean in Vietnamese?`), a:v[5], opts:[v[5],...shuffle([...new Set(V5.filter(x=>x[5]!==v[5]).map(x=>x[5]))]).slice(0,3)]}; }
function pastSimple5(){ const v=pick(V5.filter(x=>x[0]!=='know')), when=pick(['Yesterday','Last week','Last summer']), s=pick(['I','Tom','she','we','they']);
  return {topic:'Past simple|Past simple', q:`📅 ${when}, ${s} ___ (${v[0]})${enVo(v, s)}.`, a:v[3], opts:[...new Set([v[3], v[0], v[1]])], ex:`${v[0]} → ${v[3]}`}; }
function presentCont5(){ const v=pick(V5.filter(x=>!EN_STATE.has(x[0]) && !['teach','speak','give','buy','take'].includes(x[0]))), [s,be]=pick([['Look! My brother','is'],['Listen! They','are'],['Now my sister','is'],['At the moment we','are']]);
  return {topic:'Present continuous|Present continuous', q:`👀 ${s} ___ (${v[0]})${enVo(v, s)}.`, a:`${be} ${v[2]}`, opts:[`${be} ${v[2]}`, v[1], v[3]].filter((x, i, A)=>A.indexOf(x)===i)}; }
const ORDER5 = [['👧📖','She','usually','reads','books','after','school.'],['👦⚽','He','often','plays','football','with','friends.'],['👩🍳','My','mum','always','cooks','dinner.'],['🧒🏊','I','sometimes','go','swimming','on','Sundays.'],['👴📺','My','grandpa','never','watches','TV','late.'],['👧🦷','She','always','brushes','her','teeth.']];
const vOpts = (v, ans) => [ans, ...shuffle([...new Set([v[0],v[1],v[2],v[3],v[4]])].filter(x=>x!==ans))].slice(0,4);   // bản 187: chỉ dạng có thật (không goed, eated, gos)   // bỏ đáp án trùng (reads/reads)
const S3=['He','She','My mum','Tom','The dog'], SP=['I','You','We','They','My friends'];
function presentSimple(){ const v=pick(VERBS.filter(x=>!EN_DAILY_NO.has(x[0]))), third=Math.random()<0.5, s=enSubj(third?S3:SP, v);
  const a=third?v[1]:v[0], when=pick(['on Sundays','after school','in the evening','twice a week','at weekends']);   // lớp 6: trạng ngữ khác lớp 4 (không lặp câu)
  return {topic:'Present simple|Present simple', q:`${s} ___ (${v[0]})${enVo(v, s)} ${when}.`, a, opts:[...new Set([v[0],v[1],v[2],v[3],v[4]])].slice(0,4)}; }   // read/read: bỏ đáp án trùng
function presentCont(){ const v=pick(VERBS.filter(x=>!EN_STATE.has(x[0]))), [s,be]=pick([['Look! My brother','is'],['Listen! They','are'],['I','am'],['Now my sister','is'],['At the moment we','are']]);
  return {topic:'Present continuous|Present continuous', q:`${s} ___ (${v[0]})${enVo(v, s)}.`, a:`${be} ${v[2]}`, opts:[`${be} ${v[2]}`, v[2], `${be} ${v[0]}`, v[1]]}; }
function pastSimple(){ const v=pick(VERBS.filter(x=>!['know','think'].includes(x[0]))), when=pick(['Yesterday','Last week','Two days ago','Last summer']), s=enSubj([...S3,...SP], v);
  return {topic:'Past simple|Past simple', q:`${when}, ${['I','Tom'].includes(s)?s:s[0].toLowerCase()+s.slice(1)} ___ (${v[0]})${enVo(v, s)}.`, a:v[3], opts:vOpts(v,v[3]), ex:`${v[0]} → ${v[3]}`}; }
function presentPerfect(){ const v=pick(VERBS.filter(x=>!['know','think','sleep','sit','see','go','come','leave'].includes(x[0]))), [s,h]=pick([['I','have'],['She','has'],['They','have'],['He','has'],['We','have']]);
  return {topic:'Present perfect|Present perfect', q:`${s} ${h} just ___ (${v[0]})${enVo(v, s)}.`, a:v[4], opts:vOpts(v,v[4]), ex:`${v[0]} → ${v[3]} → ${v[4]}`}; }
function irregular(col){ return () => { const v=pick(VERBS.filter(x=>!REGULAR(x))), ans=v[col];
  return {topic:(col===3?'Irregular verbs: past (V2)':'Irregular verbs: past participle (V3)')+'|'+(col===3?'Irregular verbs: past (V2)':'Irregular verbs: past participle (V3)'),
    q:`<b>${v[0]}</b>${LANG==='vi'?` (${v[5]})`:''} → ?`, a:ans, opts:vOpts(v,ans), ex:`${v[0]} – ${v[3]} – ${v[4]}`}; }; }
function verbMeaning(){ const v=pick(VERBS); return {topic:'Vocabulary: verbs|Vocabulary: verbs', q:T(`<b>${v[0]}</b> nghĩa là gì?|What does <b>${v[0]}</b> mean in Vietnamese?`), a:v[5], opts:[v[5],...shuffle([...new Set(VERBS.filter(x=>x[5]!==v[5]).map(x=>x[5]))]).slice(0,3)]}; }
const ADJ=[['tall','taller','tallest'],['big','bigger','biggest'],['happy','happier','happiest'],['good','better','best'],['bad','worse','worst'],['beautiful','more beautiful','most beautiful'],
  ['interesting','more interesting','most interesting'],['fast','faster','fastest'],['hot','hotter','hottest'],['far','farther','farthest'],['expensive','more expensive','most expensive'],['easy','easier','easiest'],['small','smaller','smallest']];
function comparative(){ const a=pick(ADJ), wrong=[a[0], a[2], 'the '+a[2]];   // bản 187: chỉ dạng có thật
  return {topic:'Comparatives|Comparatives', q:`This one is ___ than that one. (${a[0]})`, a:a[1], opts:[a[1],...[...new Set(wrong)].slice(0,3)], ex:`${a[0]} → ${a[1]} → ${a[2]}`}; }
function superlative(){ const a=pick(ADJ), wrong=[a[0], a[1], 'the '+a[1]];   // bản 187: chỉ dạng có thật
  return {topic:'Superlatives|Superlatives', q:`It is the ___ one in the class. (${a[0]})`, a:a[2], opts:[a[2],...[...new Set(wrong)].slice(0,3)], ex:`${a[0]} → ${a[1]} → ${a[2]}`}; }
const muchMany = classify('How much / How many?|How much / How many?', w=>`How ___ <b>${w}</b> are there / is there?`, [['many',['apples','books','students','eggs','chairs','pencils']],['much',['milk','water','rice','money','sugar','bread']]]);
const PREP = bank('Prepositions|Prepositions', [
  ['The cat is ___ the box. 📦🐱 (inside)','in',['on','under','behind']],['The book is ___ the table. (on top)','on',['in','under','between']],
  ['I get up ___ 6 o\'clock.','at',['in','on','by']],['My birthday is ___ May.','in',['at','on','by']],['We have English ___ Monday.','on',['in','at','by']],
  ['The ball is ___ the chair. (below)','under',['on','in','at']],['The bank is ___ the school and the park.','between',['under','on','at']]]);
const PASS_T=[['write','wrote','written','letter','letters'],['make','made','made','cake','cakes'],['build','built','built','house','houses'],['clean','cleaned','cleaned','room','rooms'],
  ['wash','washed','washed','car','cars'],['eat','ate','eaten','sandwich','sandwiches'],['break','broke','broken','window','windows'],['buy','bought','bought','book','books'],
  ['watch','watched','watched','film','films'],['visit','visited','visited','museum','museums'],['paint','painted','painted','wall','walls'],['sell','sold','sold','ticket','tickets']];
const PASSIVE = () => { const [b,v2,v3,one,many]=pick(PASS_T), past=Math.random()<0.5, plural=Math.random()<0.5;
  const be=past?(plural?'were':'was'):(plural?'are':'is'), wbe=past?(plural?'was':'were'):(plural?'is':'are'), a=`${be} ${v3}`;
  return {topic:'Passive voice|Passive voice', q:`${plural?'These '+many:'This '+one} ___ (${b}) ${past?'yesterday':'every week'}.`, a,
    opts:[a, `${wbe} ${v3}`, `${be} ${b}`, v2===v3?`${plural?"have":"has"} ${v3}`:v2], ex:'be + V3'}; };
const COND = bank('Conditional sentences|Conditional sentences', [
  ['If it rains, we ___ at home.','will stay',['stayed','would stay','stay']],['If I ___ a bird, I would fly.','were',['am','will be','had been']],
  ['If she had studied, she ___ the exam.','would have passed',['will pass','would pass','passed']],['If you heat ice, it ___.','melts',['melted','would melt','had melted']],
  ['I would buy a car if I ___ enough money.','had',['have','will have','had had']],['If they ___ earlier, they wouldn\'t have missed the bus.','had left',['left','leave','would leave']]]);
const WISH = bank('Wish sentences|Wish sentences', [['I wish I ___ taller.','were',['am','will be','be']],['She wishes she ___ speak French.','could',['can','will','is']],
  ['I wish I ___ a bike. (I don\'t have one.)','had',['have','will have','having']],['He wishes he ___ more free time.','had',['has','have','will have']],
  ['We wish we ___ near the beach.','lived',['live','lives','will live']],['I wish I ___ the answer. (I don\'t know it.)','knew',['know','known','will know']],
  ['If only I ___ fly!','could',['can','will','am']],['She wishes she ___ so busy every day.','weren\'t',['isn\'t','won\'t','not be']]]);
const RELATIVE = bank('Relative pronouns|Relative pronouns', [
  ['The man ___ lives next door is a doctor.','who',['which','whose','where']],['This is the book ___ I bought yesterday.','which',['who','whose','where']],
  ['That\'s the girl ___ father is a pilot.','whose',['who','which','where']],['This is the house ___ I was born.','where',['which','who','whose']],
  ['I remember the day ___ we first met.','when',['which','where','who']],
  ['The dog ___ is barking belongs to Nam.','which',['who','whose','where']],['Do you know the teacher ___ teaches us English?','who',['which','whose','when']],
  ['Ha Long Bay is a place ___ many tourists visit every year.','which',['where','who','whose']],['The boy ___ bike was stolen is very sad.','whose',['who','which','whom']]]);
const WORDFORM = bank('Word forms|Word forms', [
  ['She sings very ___. (beautiful)','beautifully',['beautiful','beauty','beautify']],['His ___ surprised everyone. (succeed)','success',['succeed','successful','successfully']],
  ['It was a difficult ___. (decide)','decision',['decide','decisive','decisively']],['They live ___ together. (happy)','happily',['happy','happiness','unhappy']],
  ['Water ___ is a serious problem. (pollute)','pollution',['pollute','polluted','polluting']],['He is a very ___ student. (create)','creative',['create','creation','creatively']],
  ['The film was really ___. (bore)','boring',['bored','bore','boredom']],['Thank you for your ___. (kind)','kindness',['kind','kindly','unkind']]]);
const SYN = pairs('Synonyms|Synonyms', w=>`A word that means the same as <b>"${w}"</b>:`, [['big','large'],['begin','start'],['quick','fast'],['smart','intelligent'],['happy','glad'],['difficult','hard'],['buy','purchase'],['tiny','small'],['help','assist'],['end','finish']]);
const ANT = pairs('Antonyms|Antonyms', w=>`The opposite of <b>"${w}"</b>:`, [['hot','cold'],['old','young'],['cheap','expensive'],['early','late'],['strong','weak'],['open','closed'],['remember','forget'],['increase','decrease'],['accept','refuse'],['arrive','leave']]);
const GERUND = bank('Gerund or to-infinitive|Gerund or to-infinitive', [
  ['She enjoys ___ books.','reading',['to read','read','reads']],['I want ___ a doctor.','to become',['becoming','become','became']],
  ['They decided ___ a new house.','to buy',['buying','buy','bought']],['He finished ___ his homework.','doing',['to do','do','did']],
  ['We are looking forward to ___ you.','seeing',['see','to see','saw']],['My father gave up ___ last year.','smoking',['to smoke','smoke','smoked']]]);
/* EN-FIX: lớp 11–12 có bộ riêng, khó hơn (trước đây lớp 12 lặp nguyên WORDFORM lớp 10 và GERUND lớp 8). Câu tự viết; phương án chỉ là từ thật;
   tránh câu mà cả hai dạng đều đúng (stop / try + V-ing hay to V). */
const WORDFORM_B2 = bank('Word forms|Word forms', [
  ['The ___ of the new bridge took three years. (construct)','construction',['construct','constructive','constructively']],['Her speech was very ___. (persuade)','persuasive',['persuade','persuasion','persuasively']],
  ['Reading helps us ___ our knowledge. (wide)','widen',['wide','width','widely']],['There has been a big ___ in air quality. (improve)','improvement',['improve','improved','improving']],
  ['He answered the interview questions ___. (confidence)','confidently',['confident','confidence','confide']],['Young people should be ___ about the future. (optimism)','optimistic',['optimism','optimist','optimistically']],
  ['The scientists made an important ___. (discover)','discovery',['discover','discovered','discoverer']],['Online learning gives students more ___. (flexible)','flexibility',['flexible','flexibly','inflexible']],
  ['The ___ of the forest is a serious problem. (destroy)','destruction',['destroy','destructive','destroyed']],['She is ___ in three languages. (fluency)','fluent',['fluency','fluently','fluid']],
  ['The company is looking for ___ workers. (rely)','reliable',['rely','reliance','reliably']],['Volunteers play an ___ role in the community. (value)','invaluable',['value','valuation','invaluably']]]);
const GERUND_B2 = bank('Gerund or to-infinitive|Gerund or to-infinitive', [
  ['I remember ___ this film when I was a child.','watching',['to watch','watch','watched']],['Please remember ___ off the lights before you leave.','to turn',['turning','turn','turned']],
  ['She regrets not ___ harder at school.','studying',['to study','study','studied']],['I can\'t help ___ when I watch this comedy.','laughing',['to laugh','laugh','laughed']],
  ['This book is well worth ___.','reading',['to read','read','reads']],['Would you mind ___ the window?','closing',['to close','close','closed']],
  ['He denied ___ the money.','having taken',['to have taken','to take','take']],['She is used to ___ up early.','getting',['get','to get','got']],
  ['It\'s no use ___ about the past.','worrying',['to worry','worry','worried']],['They admitted ___ the school rules.','breaking',['to break','break','broke']],
  ['We regret ___ you that the concert has been cancelled.','to inform',['informing','inform','informed']],['My parents encouraged me ___ for the scholarship.','to apply',['applying','apply','applied']]]);
const USEDTO = bank('Used to|Used to', [['I ___ play football when I was a child.','used to',['use to','am used to','am using']],['There ___ be a cinema here.','used to',['uses to','is used to','use']],
  ['My grandfather ___ ride a buffalo to the field.','used to',['use to','uses to','is used to']],['___ you use to walk to school?','Did',['Do','Were','Are']],
  ['She didn\'t ___ like vegetables, but now she does.','use to',['used to','using','uses']],['People ___ write letters before mobile phones.','used to',['use to','are used to','using']],
  ['When I was small, I ___ sleep with a teddy bear.','used to',['use to','am used to','was using']],['We ___ live in Hue, but now we live in Da Nang.','used to',['use to','uses to','are used to']]]);

/* =========================================================
   THÊM CÂU TIẾNG ANH LỚP 9–12 (mỗi lớp 6–12 ≥ 120 câu khác nhau, xem test content-english)
   ========================================================= */
const REPORTED = bank('Reported speech|Reported speech', [
  ['"I am tired," she said. → She said that she ___ tired.','was',['be','were','has been']],
  ['"I will call you," he said. → He said that he ___ call me.','would',['shall','is','has']],
  ['"We are watching TV," they said. → They said they ___ TV.','were watching',['are watching','watched','have watched']],
  ['"I have finished," Tom said. → Tom said he ___ finished.','had',['has','have','was']],
  ['"I can swim," Lan said. → Lan said she ___ swim.','could',['is','has','does']],
  ['"Do you like music?" he asked. → He asked me ___ I liked music.','if',['that','what','do']],
  ['"Where do you live?" she asked. → She asked me where I ___.','lived',['live','do live','did live']],
  ['"Close the door," the teacher said. → The teacher told us ___ the door.','to close',['close','closing','closed']],
  ['"Don\'t be late," Mum said. → Mum told me ___ late.','not to be',['don\'t be','not be','not being']],
  ['"I saw him yesterday," she said. → She said she had seen him ___.','the day before',['yesterday','tomorrow','today']]]);
const TENSES = bank('Verb tenses|Verb tenses', [
  ['By the time we arrived, the film ___. (start)','had started',['started','has started','starts']],
  ['Look! The children ___ in the garden. (play)','are playing',['play','played','have played']],
  ['I ___ here since 2015. (live)','have lived',['live','lived','am living']],
  ['This time tomorrow, we ___ on the beach. (lie)','will be lying',['lie','are lying','lay']],
  ['While I ___ dinner, the phone rang. (cook)','was cooking',['cooked','am cooking','have cooked']],
  ['Water ___ at 100 degrees Celsius. (boil)','boils',['is boiling','boiled','will boil']],
  ['She ___ to Paris three times so far. (be)','has been',['was','is','had been']],
  ['By next year, they ___ the bridge. (finish)','will have finished',['finish','finished','are finishing']],
  ['When I was young, I ___ to school on foot. (go)','went',['go','have gone','am going']],
  ['Hurry up! The train ___ in five minutes. (leave)','leaves',['left','has left','had left']],
  ['How long ___ you ___ English? (learn)','have / been learning',['do / learn','did / learn','are / learning']],
  ['It ___ heavily when we left the house. (rain)','was raining',['rains','has rained','is raining']]]);
const PHRASAL = pairs('Phrasal verbs|Phrasal verbs', w=>`<b>"${w}"</b> means:`, [
  ['look after','take care of'],['give up','stop doing'],['put off','postpone'],['turn down','refuse'],['find out','discover'],
  ['carry on','continue'],['set up','establish'],['come across','find by chance'],['run out of','have no more of'],['bring up','raise (a child)'],
  ['call off','cancel'],['get over','recover from'],['take after','resemble'],['look forward to','be excited about'],['make up','invent (a story)']]);
const MAKEDO = bank('Make or do?|Make or do?', [
  ['___ a decision','make',['do','get','have']],['___ your homework','do',['make','take','have']],['___ a mistake','make',['do','take','have']],
  ['___ the shopping','do',['make','take','have']],['___ friends','make',['do','take','have']],['___ exercise','do',['make','have','go']],
  ['___ progress','make',['do','take','have']],['___ research','do',['make','take','have']],['___ a noise','make',['do','take','have']],
  ['___ someone a favour','do',['make','take','have']],['___ an effort','make',['do','take','have']],['___ the washing-up','do',['make','take','have']]]);
const ADJPREP = bank('Adjectives + prepositions|Adjectives + prepositions', [
  ['She is interested ___ painting.','in',['on','at','of']],['He is good ___ maths.','at',['in','on','for']],['It depends ___ the weather.','on',['of','in','at']],
  ['I\'m afraid ___ spiders.','of',['from','with','at']],['Who is responsible ___ this project?','for',['of','to','with']],['We are proud ___ our team.','of',['for','with','about']],
  ['She is married ___ a doctor.','to',['with','for','by']],['This book is different ___ that one.','from',['of','with','at']],['Hanoi is famous ___ its old streets.','for',['of','by','with']],
  ['My brother is keen ___ football.','on',['in','at','of']],['They are worried ___ the exam.','about',['of','on','for']],['I\'m tired ___ waiting.','of',['with','at','for']]]);
const CONNECT = bank('Linking words|Linking words', [
  ['___ it was raining, we went out.','Although',['Because','So','Despite']],['He stayed at home ___ he was ill.','because',['although','so','but']],
  ['She was tired, ___ she went to bed early.','so',['because','although','despite']],['___ the bad weather, the match went ahead.','Despite',['Although','Because','So']],
  ['The test was hard. ___, most students passed.','However',['Because','So','Although']],['He studied hard. ___, he got a high score.','Therefore',['However','Although','Despite']],
  ['I like tea, ___ my sister prefers coffee.','but',['so','because','therefore']],['___ being rich, he is not happy.','In spite of',['Although','Because of','So that']],
  ['She saved money ___ she could buy a bike.','so that',['because','although','despite']],['We stayed inside ___ the storm.','because of',['because','although','so']]]);
const TAGS = bank('Question tags|Question tags', [
  ['She is a teacher, ___?','isn\'t she',['is she','doesn\'t she','wasn\'t she']],['They live in Hue, ___?','don\'t they',['do they','aren\'t they','didn\'t they']],
  ['You can swim, ___?','can\'t you',['can you','don\'t you','won\'t you']],['He didn\'t come, ___?','did he',['didn\'t he','does he','was he']],
  ['Let\'s go, ___?','shall we',['will we','don\'t we','do we']],['We have finished, ___?','haven\'t we',['have we','didn\'t we','don\'t we']],
  ['It won\'t rain, ___?','will it',['won\'t it','does it','is it']],['Your mum likes flowers, ___?','doesn\'t she',['does she','isn\'t she','didn\'t she']],
  ['I am late, ___?','aren\'t I',['am I','do I','don\'t I']],['Nobody called, ___?','did they',['didn\'t they','did he','does it']]]);
const MODALS = bank('Modal verbs|Modal verbs', [
  ['You ___ wear a helmet when riding a motorbike. (it is the law)','must',['may','might','could']],['You ___ eat so many sweets. It\'s bad for you.','shouldn\'t',['must','can','have to']],
  ['___ I open the window? It\'s hot.','May',['Must','Do','Am']],['She ___ be at home; her car is outside.','must',['can\'t','mustn\'t','shouldn\'t']],
  ['He ___ be in London; I saw him here an hour ago.','can\'t',['must','should','may']],['You ___ bring food; there will be plenty.','needn\'t',['mustn\'t','can\'t','shouldn\'t']],
  ['When I was five, I ___ ride a bike.','could',['can','must','should']],['You ___ smoke in the hospital.','mustn\'t',['needn\'t','don\'t have to','may']]]);
const INVERSION = bank('Inversion|Inversion', [
  ['Hardly ___ I arrived when it started to rain.','had',['have','did','was']],['Not only ___ he sing, but he also dances.','does',['is','has','do']],
  ['Never ___ I seen such a beautiful view.','have',['did','had','was']],['No sooner ___ she left than the phone rang.','had',['did','has','was']],
  ['Only then ___ I understand the problem.','did',['had','have','do']],['Rarely ___ he go out at night.','does',['is','has','do']],
  ['So tired ___ that he fell asleep at once.','was he',['he was','did he','he did']],['Under no circumstances ___ you open this door.','should',['you should','you must','do']]]);

/* TIẾNG ANH MẦM NON (làm quen): nghe từ → chạm hình. Chủ đề gần gũi: gia đình, cơ thể, đồ chơi, đồ ăn,
   cảm xúc, hình khối, số 1–10, lời chào. Bé chưa biết đọc nên câu hỏi được đọc to, đáp án là hình. */
const EN_FAMILY = [['👨','dad'],['👩','mum'],['👴','grandpa'],['👵','grandma'],['👦','brother'],['👧','sister'],['👶','baby'],['👪','family']];
const EN_TOYS = [['🧸','teddy bear'],['⚽','ball'],['🚂','train'],['🎈','balloon'],['🧩','puzzle'],['🚗','car'],['🥁','drum'],['🤖','robot'],['🎲','dice'],['🛴','scooter']];
const EN_FEEL = [['😀','happy'],['😢','sad'],['😠','angry'],['😴','sleepy'],['😨','scared'],['😲','surprised'],['😋','hungry'],['😩','tired'],['🤩','excited'],['🤒','sick']];
const EN_SHAPES = [['⚪','circle'],['🔺','triangle'],['⬛','square'],['⭐','star'],['❤️','heart'],['🔷','diamond'],['🥚','oval'],['🌙','crescent']];
const EN_MN_FOOD = [['🍚','rice'],['🍞','bread'],['🥛','milk'],['🥚','egg'],['🍰','cake'],['🍦','ice cream'],['🍪','cookie'],['🧀','cheese'],['🍕','pizza'],['🍗','chicken']];
const EN_HELLO = [
  ['Buổi sáng gặp cô giáo, bé nói gì?','You meet your teacher in the morning. What do you say?','🌅 Good morning!'],
  ['Gặp bạn mới, bé chào thế nào?','You meet a new friend. What do you say?','👋 Hello!'],
  ['Ra về, bé chào cô thế nào?','You leave school. What do you say to your teacher?','👋 Goodbye!'],
  ['Được bạn cho quà, bé nói gì?','A friend gives you a present. What do you say?','🙏 Thank you!'],
  ['Lỡ làm bạn đau, bé nói gì?','You hurt a friend by accident. What do you say?','😔 Sorry!'],
  ['Trước khi đi ngủ, bé chúc bố mẹ thế nào?','Before bed, what do you say to Mum and Dad?','🌙 Good night!'],
  ['Buổi chiều gặp bà, bé chào thế nào?','You see Grandma in the afternoon. What do you say?','🌇 Good afternoon!'],
  ['Bạn nói "Thank you!" với bé, bé đáp lại thế nào?','A friend says "Thank you!". What do you say back?','😊 You\'re welcome!'],
  ['Lần đầu gặp bạn mới, bé nói thế nào cho lịch sự?','You meet someone for the first time. What do you say?','🤝 Nice to meet you!'],
  ['Bé muốn đi qua chỗ bạn đang đứng, bé nói gì?','You need to get past someone. What do you say?','🙋 Excuse me!'],
  ['Chia tay bạn, hẹn mai gặp lại, bé nói gì?','You say bye to a friend you will see tomorrow. What do you say?','👋 See you tomorrow!']];
const helloQ = () => { const it=pick(EN_HELLO), others=shuffle(EN_HELLO.filter(x=>x!==it)).slice(0,2).map(x=>x[2]), q=tr(it[0], it[1]);
  return {topic:'Lời chào|Greetings', q, a:it[2], opts:[it[2],...others], sayVi:LANG==='en'?null:q, sayEn:LANG==='en'?q:null, ansEn:it[2].replace(/^\S+\s/,'')}; };
const ENG_MN_X = [listenPick(EN_FAMILY,'Gia đình|Family'), listenPick(EN_BODY,'Cơ thể|My body'), listenPick(EN_TOYS,'Đồ chơi|Toys'),
  listenPick(EN_MN_FOOD,'Đồ ăn|Food'), listenPick(EN_FEEL,'Cảm xúc|Feelings'), listenPick(EN_SHAPES,'Hình|Shapes'), countEn(10), helloQ];

/* TIẾNG ANH LỚP 1 (bắt buộc từ lớp 1 theo TT 101/2026; nội dung theo CT làm quen tiếng Anh lớp 1–2): nghe – nói trước,
   chủ đề gần gũi + mẫu câu rất đơn giản (It's a…, This is my…, I have…, How old are you?…) và lời trong lớp học. */
const EN_CLOTHES = [['👕','T-shirt'],['👗','dress'],['👖','jeans'],['🧢','cap'],['🧦','socks'],['👟','shoes'],['🧥','coat'],['🧣','scarf'],['👒','hat'],['🧤','gloves'],['👢','boots'],['👚','blouse']];
const EN_CLASS = [
  ['Sit down, please!','⬇️ Ngồi xuống','Sit down'],['Stand up, please!','⬆️ Đứng lên','Stand up'],['Open your book.','📖 Mở sách ra','Open your book'],
  ['Close your book.','📕 Gấp sách lại','Close your book'],['Be quiet, please!','🤫 Giữ trật tự','Be quiet'],['Raise your hand.','✋ Giơ tay lên','Raise your hand'],
  ['Listen!','👂 Lắng nghe','Listen'],['Look at the board.','👀 Nhìn lên bảng','Look at the board'],
  ['Clap your hands!','👏 Vỗ tay','Clap your hands'],['Come here, please.','🚶 Lại đây','Come here'],['Write your name.','✍️ Viết tên mình','Write your name'],
  ['Take out your pencil.','✏️ Lấy bút chì ra','Take out your pencil'],['Point to the door.','👉 Chỉ vào cửa','Point to the door'],['Say it again, please.','🔁 Nói lại lần nữa','Say it again']];
const classQ = () => { const it=pick(EN_CLASS), others=shuffle(EN_CLASS.filter(x=>x!==it)).slice(0,3).map(x=>tr(x[1],x[2]));
  return {topic:'Lời cô giáo nói|Classroom English', q:`🔊 <b>${it[0]}</b><br>${tr('Cô bảo em làm gì?','What should you do?')}`, a:tr(it[1],it[2]), opts:[tr(it[1],it[2]),...others], sayEn:it[0]}; };
const aOrAn = w => (/^[aeiou]/.test(w) ? 'an ' : 'a ')+w;
const EN_ASK = [['How old are you?',"I'm six.",["I'm fine, thank you.","It's red.","My name is Nam."]],
  ['How are you?',"I'm fine, thank you.",["I'm six.","It's a cat.","Goodbye!"]],
  ["What's your name?","My name is Nam.",["I'm six.","It's blue.","Thank you!"]],
  ['What colour is it?',"It's red.",["I'm six.","My name is Mai.","It's a dog."]],
  ['Is it a cat?',"Yes, it is.",["I'm fine.","My name is An.","Goodbye!"]]];
const patternQ = () => { const k=rnd(4);
  if(k===0){ const it=pick(ANIMALS), w=it[3], others=shuffle(ANIMALS.filter(x=>x!==it)).slice(0,2).map(x=>`It's ${aOrAn(x[3])}.`);
    return {topic:'Mẫu câu|Sentences', q:`<span class="emo">${it[0]}</span><br>What is it?`, a:`It's ${aOrAn(w)}.`, opts:[`It's ${aOrAn(w)}.`,...others], sayEn:'What is it?'}; }
  if(k===1){ const it=pick(EN_FAMILY), others=shuffle(EN_FAMILY.filter(x=>x!==it)).slice(0,2).map(x=>`This is my ${x[1]}.`);
    return {topic:'Mẫu câu|Sentences', q:`<span class="emo">${it[0]}</span><br>Who is this?`, a:`This is my ${it[1]}.`, opts:[`This is my ${it[1]}.`,...others], sayEn:'Who is this?'}; }
  if(k===2){ const it=pick(EN_TOYS.filter(x=>!/ /.test(x[1]))), n=randInt(2,5), pl=it[1]==='dice'?'dice':it[1]+'s', A=`I have ${NUMW[n]} ${pl}.`;
    return {topic:'Mẫu câu|Sentences', q:`<span class="emo" style="font-size:.7em">${it[0].repeat(n)}</span><br>How many?`, a:A, opts:[A, `I have ${NUMW[n+1]} ${pl}.`, `I have ${NUMW[n-1]} ${n-1===1?it[1]:pl}.`], sayEn:'How many?'}; }
  const [q,a,w]=pick(EN_ASK); return {topic:'Mẫu câu|Sentences', q:`🔊 <b>${q}</b>`, a, opts:[a,...w], sayEn:q}; };
/* chỉ lấy chữ mà từ ví dụ thật sự bắt đầu bằng chữ đó (bản 182: bỏ X – Fox, I – Ice cream kiểu âm không khớp) */
const LETTERS_EN_OK = () => LETTERS_EN.filter(L=>L[2] && L[2][0].toUpperCase()===L[0] && !(L[0]==='I' && /^ice/i.test(L[2])));
const letterQ = () => { const LL=LETTERS_EN_OK(), L=pick(LL), others=shuffle(LL.filter(x=>x!==L)).slice(0,3).map(x=>x[0]);
  return {topic:'Chữ cái|Letters', q:`<span class="emo">${L[3]}</span> <b>${L[2]}</b><br>${tr('Từ này bắt đầu bằng chữ cái nào?','Which letter does it start with?')}`, a:L[0], opts:[L[0],...others], sayEn:L[2], ansEn:L[0]}; };
/* bản 182: lớp 1 theo chủ đề của 🌍 Thế giới tiếng Anh (EN_TOPICS lvl 1, js/english-world.js) – chỉ từ lõi của chủ đề đã mở theo học kỳ,
   ưu tiên từ ít lần gặp (sổ từ EnSeen); học kỳ 1 chưa có chữ cái; ôn lại từ mầm non. Lời cô giáo thành trò làm theo (TPR). */
const enTerm = () => { const v=settings.enTerm; if(v==1 || v==2) return +v; const m=new Date().getMonth()+1; return (m>=9 || m===1) ? 1 : 2; };
/* EN-FIX: số nhiều có quy tắc: -y sau phụ âm → -ies, -s/-sh/-ch/-x/-z → -es; từ đã ở số nhiều (grapes, cherries) giữ nguyên */
const enPl = w => /(ies|grapes|es)$/.test(w) && !/^(cheese)$/.test(w) ? w : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : /(s|sh|ch|x|z|tomato|potato|mango|hero)$/.test(w) ? w + 'es' : w + 's';
const enSp = t => { if(settings.enAccent==='uk' || t==null) return t;   // chính tả theo giọng: Anh-Mỹ color/mom
  return String(t).replace(/\b([Cc])olour/g, '$1olor').replace(/\b([Ff])avourite/g, '$1avorite').replace(/\b([Mm])um\b/g, '$1om').replace(/\b([Mm])ummy\b/g, '$1ommy').replace(/\b([Gg])rey\b/g, '$1ray'); };
const eg1Topics = () => { const all=typeof EN_TOPICS!=='undefined' ? EN_TOPICS.filter(t=>t.lvl===1 && t.term<=enTerm()) : [];
  const f=window.EN_FOCUS && all.find(t=>t.id===window.EN_FOCUS); return f ? [f] : all; };
const eg1Word = t => { const W=t.words, n=w=>typeof EnSeen==='object' ? EnSeen.n(w[1]) : 0, wt=W.map(w=>1/(1+n(w))), sum=wt.reduce((a,b)=>a+b,0); let r=Math.random()*sum;
  for(let i=0;i<W.length;i++){ r-=wt[i]; if(r<=0) return W[i]; } return W[W.length-1]; };
const eg1Pic = w => w[0][0]==='#' ? `<span class="emo cdot" style="color:${w[0]}${w[1]==='white' ? ';-webkit-text-stroke:2px #999' : ''}">●</span>` : `<span class="emo">${w[0]}</span>`;
const eg1Name = t => `${t.vi}|${enSp(t.en)}`;
const eg1Listen = () => { const T0=eg1Topics(); if(!T0.length) return null; const t=pick(T0), w=eg1Word(t), others=shuffle(t.words.filter(x=>x!==w)).slice(0,3);
  const dot=x=>`<span class="emo cdot" style="color:${x[0]}${x[1]==='white' ? ';-webkit-text-stroke:2px #999' : ''}">●</span>`;
  if(w[0][0]==='#') return {topic:eg1Name(t), q:`🔊 <b>${w[1]}</b>`, a:dot(w), opts:[w, ...others].map(dot), sayEn:w[1], ansEn:w[1]};
  return {topic:eg1Name(t), q:`🔊 <b>${w[1]}</b>`, a:w[0], opts:[w[0], ...others.map(x=>x[0])], sayEn:w[1]}; };
const eg1PicWord = () => { const T0=eg1Topics(); if(!T0.length) return null; const t=pick(T0), w=eg1Word(t), others=shuffle(t.words.filter(x=>x!==w)).slice(0,3).map(x=>x[1]);
  const ask=w[0][0]==='#' ? enSp('What colour is it?') : t.id==='g1-numbers' ? 'How many?' : 'What is this?';
  return {topic:eg1Name(t), q:`${eg1Pic(w)}<br>${ask}`, a:w[1], opts:[w[1], ...others], sayEn:ask, ansEn:w[1]}; };
const eg1Frame = () => { const T0=eg1Topics().filter(t=>t.frame); if(!T0.length) return null; const t=pick(T0), F=t.frame, fill=F.fill.slice(), word=pick(fill), w=t.words.find(x=>x[1]===word);
  const S=x=>enSp(F.s.replace(/_+/, x)), others=shuffle(fill.filter(x=>x!==word)).slice(0,2).map(S);
  return {topic:'Mẫu câu|Sentences', q:`${w ? eg1Pic(w) : ''}<br>🔊 <b>${enSp(F.q)}</b>`, a:S(word), opts:[S(word), ...others], sayEn:enSp(F.q), ansEn:S(word)}; };
const eg1Class = () => { const L=EN_CLASS.filter(x=>!(enTerm()===1 && /write/i.test(x[0]))), it=pick(L), others=shuffle(L.filter(x=>x!==it)).slice(0,3).map(x=>tr(x[1],x[2]));
  return {topic:'Lời cô giáo nói|Classroom English', q:`🔊 <b>${it[0]}</b><br>${tr('Bé làm theo nhé – cô bảo gì?','Do it! What did the teacher say?')}`, a:tr(it[1],it[2]), opts:[tr(it[1],it[2]),...others], sayEn:it[0], move:true}; };
const eg1Review = () => { const M=typeof EN_TOPICS!=='undefined' ? EN_TOPICS.filter(t=>t.lvl==='mn' && t.words.filter(x=>x[0][0]!=='#').length>=4) : []; if(!M.length) return colorQ(); const t=pick(M), W=t.words.filter(x=>x[0][0]!=='#'); const w=pick(W), others=shuffle(W.filter(x=>x!==w)).slice(0,3).map(x=>x[0]);
  return {topic:'Ôn lại|Warm-up', q:`🔊 <b>${w[1]}</b>`, a:w[0], opts:[w[0], ...others], sayEn:w[1]}; };
/* học kỳ 2 (bản 185): 13 chữ của EN_G1_LETTERS – chữ trong khung chàm 🌍, nghe âm đầu qua từ ví dụ rồi chọn tranh bắt đầu giống vậy (không đọc tên chữ, không đánh vần) */
const eg1Letter = () => { if(enTerm()!==2 || typeof EN_G1_LETTERS==='undefined') return eg1Listen();
  const pics=L=>L[1].filter(w=>w[0][0]!=='#'), L=pick(EN_G1_LETTERS), P=pics(L), T=pick(P), ex=shuffle(P.filter(w=>w!==T)).slice(0,2).map(w=>w[1]);
  const others=shuffle(EN_G1_LETTERS.filter(x=>x[0]!==L[0])).map(x=>pick(pics(x))[0]).filter((e, i, A)=>e!==T[0] && A.indexOf(e)===i).slice(0,2);   // EN-FIX: không hai tranh giống nhau
  return {topic:'Chữ cái tiếng Anh|English letters', q:`<span class="enletter">${L[0]}<i>🌍</i></span><br>🔊 <b>${ex.join(', ')}…</b>`, a:T[0], opts:[T[0], ...others], sayEn:ex.join(', ')+'…', ansEn:T[1]}; };
const ENG1_X = [eg1Frame, eg1Frame, eg1Class, eg1Review, eg1Letter];

/* TIẾNG ANH LỚP 2 (CT làm quen tiếng Anh lớp 1–2): số 1–20, ngày trong tuần, cảm xúc, quần áo, phương tiện, con vật,
   hoạt động trong lớp, sân chơi; mẫu câu: I can…, Where is…? It's in/on/under…, I like…, Do you like…? */
const EN_CAN = [['🏊','swim'],['🚴','ride a bike'],['💃','dance'],['🎤','sing'],['🏃','run'],['🧗','climb'],['⚽','play football'],['🎨','draw'],['🎹','play the piano'],['🏸','play badminton'],['📖','read'],['🎸','play the guitar']];
const canQ = () => { const [e,v]=pick(EN_CAN), others=shuffle(EN_CAN.filter(x=>x[1]!==v)).slice(0,2).map(x=>`I can ${x[1]}.`);
  return {topic:'I can…|I can…', q:`<span class="emo">${e}</span><br>What can you do?`, a:`I can ${v}.`, opts:[`I can ${v}.`,...others], sayEn:'What can you do?'}; };
const whereQ = () => { const [pe,pw]=pick([['🐱','cat'],['🐶','dog'],['⚽','ball'],['🧸','teddy bear']]), [,thing]=pick([['📦','box'],['🛏️','bed'],['🧺','basket'],['🚗','car']]),
    prep=pick(['in','on','under']);
  const A=`It's ${prep} the ${thing}.`, opts=['in','on','under'].map(p=>`It's ${p} the ${thing}.`);
  const hint={in:tr('ở trong','inside'), on:tr('ở trên','on top of'), under:tr('ở dưới','under')}[prep];
  return {topic:'Where is it?|Where is it?', q:`🔊 <b>Where is the ${pw}?</b><br><span class="emo">${pe}</span> ${tr(`(${hint} cái ${({box:'hộp',bed:'giường',basket:'giỏ',car:'xe'})[thing]})`, `(${hint} the ${thing})`)}`,
    a:A, opts, sayEn:`Where is the ${pw}?`}; };
const EN_LIKE = [['🍌','bananas'],['🍎','apples'],['🍦','ice cream'],['🥛','milk'],['🍕','pizza'],['🍪','cookies'],['🍇','grapes'],['🍰','cake'],['🍊','oranges'],['🥕','carrots'],['🍫','chocolate'],['🍜','noodles']];
const likeQ = () => { const [e,w]=pick(EN_LIKE), k=rnd(2);
  if(k===0){ const others=shuffle(EN_LIKE.filter(x=>x[1]!==w)).slice(0,2).map(x=>`I like ${x[1]}.`);
    return {topic:'I like…|I like…', q:`<span class="emo">${e}</span> 😋<br>What do you like?`, a:`I like ${w}.`, opts:[`I like ${w}.`,...others], sayEn:'What do you like?'}; }
  /* F0 (kế hoạch lớp 2): hỏi sở thích thì không có đáp án sai – 👍 Yes, I do. và 👎 No, I don't. đều đúng, cáo đáp theo lựa chọn của bé; bỏ phương án bẫy dạng câu */
  const Y='👍 Yes, I do.', N='👎 No, I don\'t.', o2=pick(EN_LIKE.filter(x=>x[1]!==w))[1];
  return {topic:'Do you like…?|Do you like…?', q:`<span class="emo">${e}</span> 😋<br>🔊 <b>Do you like ${w}?</b>`, a:Y, alts:[N], opts:[Y, N], sayEn:`Do you like ${w}?`,
    replies:{[Y]:`You like ${w}! Me too!`, [N]:`No? OK. Do you like ${o2}?`}}; };
const EN_FEEL2 = [['😀','happy'],['😢','sad'],['😠','angry'],['😴','tired'],['😨','scared'],['🤒','ill'],['😋','hungry'],['🥶','cold'],['🥵','hot'],['😲','surprised'],['😊','fine'],['🤩','excited']];
const feelQ = () => { const [e,w]=pick(EN_FEEL2), others=shuffle(EN_FEEL2.filter(x=>x[1]!==w)).slice(0,2).map(x=>`I'm ${x[1]}.`);
  return {topic:'How are you?|How are you?', q:`<span class="emo">${e}</span><br>How are you?`, a:`I'm ${w}.`, opts:[`I'm ${w}.`,...others], sayEn:'How are you?'}; };
const dayListen = () => { const i=rnd(7), others=shuffle(DAYS.filter((_,j)=>j!==i)).slice(0,3);
  return {topic:'Days of the week|Days of the week', q:`🔊 <b>${DAYS[i]}</b><br>${tr('Bé nghe và chọn đúng ngày nhé','Listen and choose the day')}`, a:DAYS[i], opts:[DAYS[i],...others], sayEn:DAYS[i]}; };
const ENG2_X = [countEn(20), numWord, dayListen, dayAfter, canQ, canQ, whereQ, whereQ, likeQ, likeQ, feelQ,
  listenPick(EN_CLOTHES,'Quần áo|Clothes'), listenPick(VEHICLES,'Phương tiện|Transport'), listenPick(ANIMALS,'Con vật|Animals'), classQ, patternQ, letterQ];

/* TIẾNG ANH LỚP 3 (bắt buộc, 140 tiết/năm theo TT 101/2026; chủ đề theo SGK lớp 3): chào hỏi – tên – tuổi, cơ thể,
   sở thích, trường lớp và lời cô giáo, đồ dùng học tập, giờ ra chơi, gia đình, nghề nghiệp, ngôi nhà, phòng ngủ,
   bữa ăn, thú cưng, đồ chơi, đang làm gì, ở sở thú. Câu nào cũng đọc to bằng giọng tiếng Anh. */
const ePick = (topic, q, a, wrongs, sayEn, emo='') => ({topic, q:(emo?`<span class="emo">${emo}</span><br>`:'')+q, a, opts:[a,...wrongs], sayEn});
const oth3 = (list, x, n=2, f=v=>v) => shuffle(list.filter(v=>v!==x)).slice(0,n).map(f);
const hello3Q = () => { const k=rnd(5), nm=pick(['Mai','Nam','Linh','Minh','Hoa','Ben','Lucy']), age=randInt(6,12);
  if(k===0) return ePick('Hello!|Hello!', '🔊 <b>What\'s your name?</b>', `My name's ${nm}.`, [`I'm ${age}.`, "I'm fine, thank you."], "What's your name?", '🙋');
  if(k===3) return ePick('Hello!|Hello!', '🔊 <b>Nice to meet you.</b>', 'Nice to meet you, too.', ['I\'m fine.', 'Yes, it is.'], 'Nice to meet you.', '🤝');
  if(k===4) return ePick('Hello!|Hello!', '🔊 <b>Goodbye. See you later.</b>', 'Bye. See you later.', ['Hello. How are you?', 'My name\'s '+nm+'.'], 'Goodbye. See you later.', '👋');
  if(k===1){ if(Math.random()<0.5) return ePick('How old are you?|How old are you?', `🎂 ${age}<br>🔊 <b>How old are you?</b>`, `I'm ${age} years old.`, [`I'm ${age+1} years old.`, `My name's ${nm}.`], 'How old are you?');
    const he=['Nam','Minh','Ben'].includes(nm)?'He':'She'; return ePick('How old are you?|How old are you?', `🎂 ${age}<br>🔊 <b>How old is ${nm}?</b>`, `${he}'s ${age} years old.`, [`${he}'s ${age+2} years old.`, `I'm fine, thank you.`], `How old is ${nm}?`); }
  return ePick('Hello!|Hello!', '🔊 <b>How do you spell your name?</b>', `${nm.toUpperCase().split('').join('-')}.`, [`I'm ${age}.`, 'Yes, it is.'], 'How do you spell your name?', '🔤'); };
const EN_HOBBY = [['🎤','singing'],['💃','dancing'],['🎨','drawing'],['🏊','swimming'],['📖','reading'],['🏃','running'],['🍳','cooking'],['🖌️','painting'],['🚴','cycling'],['⚽','playing football']];
const hobbyQ = () => { const [e,w]=pick(EN_HOBBY);
  return ePick('My hobbies|My hobbies', "🔊 <b>What's your hobby?</b>", `I like ${w}.`, oth3(EN_HOBBY.map(x=>x[1]), w, 2, v=>`I like ${v}.`), "What's your hobby?", e); };
const EN_ORDER = [['🙋','Stand up, please.','Đứng lên'],['💺','Sit down, please.','Ngồi xuống'],['📖','Open your book, please.','Mở sách ra'],['📕','Close your book, please.','Gấp sách lại'],
  ['🤫','Be quiet, please.','Giữ trật tự'],['👋','Come here, please.','Lại đây'],['✋','Raise your hand, please.','Giơ tay lên'],['👂','Listen, please.','Lắng nghe']];
const orderQ = () => { const [e,s,vi]=pick(EN_ORDER);
  return Math.random()<0.5 ? ePick('Classroom instructions|Classroom instructions', `🔊 <b>${s}</b><br>${tr('Cô giáo bảo em làm gì?','What does the teacher want?')}`, e+' '+vi, oth3(EN_ORDER, EN_ORDER.find(x=>x[1]===s), 2, x=>x[0]+' '+x[2]), s)
    : ePick('Classroom instructions|Classroom instructions', tr(`Cô giáo muốn cả lớp <b>${vi.toLowerCase()}</b>. Cô nói gì?`,`The teacher wants the class to do this: ${e}`), s, oth3(EN_ORDER.map(x=>x[1]), s), '', e); };
const permitQ = () => { const [q,a]=pick([['May I come in?','Yes, you can.'],['May I go out?','Yes, you can.'],['May I open the window?','Yes, you can.'],['May I ask a question?','Yes, you can.'],['May I sit down?','Yes, you can.'],['May I close the door?','Yes, you can.'],['May I stand up?','Yes, you can.'],['May I go to the toilet?','Yes, you can.'],['May I borrow your ruler?','Yes, you can.'],['May I drink some water?','Yes, you can.']]);
  /* bản 183: xin phép thì cả hai câu đáp đều hợp lệ – bé chọn, cáo đáp theo lựa chọn (mẫu likeQ F0); bỏ phương án bẫy dạng câu */
  const Y='👍 Yes, you can.', N='🙅 Sorry, you can\'t.';
  return {topic:'May I…?|May I…?', q:`<span class="emo">🦊</span><br>🔊 <b>${q}</b>`, a:Y, alts:[N], opts:[Y, N], sayEn:q, replies:{[Y]:'Thank you!', [N]:'OK. Maybe later!'}}; };
const EN_SCHOOL3 = [['✏️','pencil'],['🖊️','pen'],['📏','ruler'],['🎒','school bag'],['📕','book'],['🧽','eraser'],['✂️','scissors'],['🖍️','crayon']];
const thingQ = () => { const [e,w]=pick(EN_SCHOOL3.filter(x=>x[1]!=='scissors')), yes=Math.random()<0.5, ask=yes?w:pick(EN_SCHOOL3.filter(x=>x[1]!==w&&x[1]!=='scissors'))[1];
  return ePick('School things|School things', `🔊 <b>Is this your ${ask}?</b>`, yes?'Yes, it is.':"No, it isn't.", [yes?"No, it isn't.":'Yes, it is.', 'Yes, I do.'], `Is this your ${ask}?`, e); };
const EN_BREAK = [['⚽','play football'],['♟️','play chess'],['🏀','play basketball'],['🙈','play hide-and-seek'],['💬','chat with my friends'],['🏸','play badminton'],['🎨','draw pictures'],['📖','read books'],['🏃','play tag'],['🧩','do puzzles']];
const breakQ = () => { const [e,w]=pick(EN_BREAK);
  return ePick('Break time|Break time', '🔊 <b>What do you do at break time?</b>', `I ${w}.`, oth3(EN_BREAK.map(x=>x[1]), w, 2, v=>`I ${v}.`), 'What do you do at break time?', e); };
const EN_JOB = [['👨‍⚕️','doctor','He'],['👩‍⚕️','nurse','She'],['👩‍🏫','teacher','She'],['👨‍🌾','farmer','He'],['👨‍🍳','cook','He'],['👩‍✈️','pilot','She'],['👨‍🚒','firefighter','He'],['👮','police officer','She'],['🧑‍🔧','worker','He'],['🚕','driver','He']];
const jobQ = () => { const [e,w,p]=pick(EN_JOB), an=/^[aeiou]/.test(w)?'an':'a';
  return ePick('Jobs|Jobs', `🔊 <b>What's ${p==='He'?'his':'her'} job?</b>`, `${p}'s ${an} ${w}.`, oth3(EN_JOB.map(x=>x[1]), w, 2, v=>`${p}'s ${/^[aeiou]/.test(v)?'an':'a'} ${v}.`), `What's ${p==='He'?'his':'her'} job?`, e); };
const EN_FAM3 = [['👨','father'],['👩','mother'],['👦','brother'],['👧','sister'],['👴','grandfather'],['👵','grandmother']];
const familyQ = () => { const [e,w]=pick(EN_FAM3), k=rnd(2);
  if(k===0) return ePick('My family|My family', "🔊 <b>Who's that?</b>", `It's my ${w}.`, oth3(EN_FAM3.map(x=>x[1]), w, 2, v=>`It's my ${v}.`), "Who's that?", e);
  const age=randInt(5,15); return ePick('My family|My family', `${e} ${age}<br>🔊 <b>How old is your ${w}?</b>`, `${/father|brother|grandfather/.test(w)?'He':'She'}'s ${age}.`, [`${/father|brother|grandfather/.test(w)?'He':'She'}'s ${age+2}.`, `I'm ${age}.`], `How old is your ${w}?`); };
const EN_ROOM = [['🛋️','living room'],['🛏️','bedroom'],['🍳','kitchen'],['🛁','bathroom'],['🌷','garden'],['🍽️','dining room']];
const roomQ = () => { const [e,w]=pick(EN_ROOM), [who,p]=pick([['Mum','She'],['Dad','He'],['Grandma','She'],['Grandpa','He']]);
  return ePick('My house|My house', `${e}<br>🔊 <b>Where's ${who}?</b>`, `${p}'s in the ${w}.`, oth3(EN_ROOM.map(x=>x[1]), w, 2, v=>`${p}'s in the ${v}.`), `Where's ${who}?`); };
const EN_BED = [['🛏️','bed'],['💡','lamp'],['💺','chair'],['🚪','door'],['🖼️','picture'],['📚','bookcase']];
const bedroomQ = () => { const [e,w]=pick(EN_BED), n=randInt(1,3), A=n===1?`There is a ${w}.`:`There are ${NUMW[n]} ${w==='bookcase'?'bookcases':w+'s'}.`;
  const B=n===1?`There are two ${w}s.`:`There is a ${w}.`;
  return ePick('My bedroom|My bedroom', `<span class="emo" style="font-size:.7em">${e.repeat(n)}</span><br>${tr('Câu nào đúng?','Which is right?')}`, A, [B, n===3?`There are two ${w==='bookcase'?'bookcases':w+'s'}.`:`There are three ${w==='bookcase'?'bookcases':w+'s'}.`], ''); };
const EN_FOOD3 = [['🍞','some bread'],['🍚','some rice'],['🥛','some milk'],['🍜','some noodles'],['🍌','a banana'],['🥚','an egg'],['🐟','some fish'],['🍎','an apple'],['🍕','some pizza'],['🥕','some carrots'],['🍰','some cake']];
const tableQ = () => { const [e,w]=pick(EN_FOOD3);
  /* bản 183: mời ăn thì "Yes, please." và "No, thank you." đều lịch sự, đều đúng – cáo đáp theo lựa chọn của bé */
  const Y='👍 Yes, please.', N='🙏 No, thank you.', o2=pick(EN_FOOD3.filter(x=>x[1]!==w))[1];
  return {topic:'At the dining table|At the dining table', q:`<span class="emo">${e}</span><br>🔊 <b>Would you like ${w}?</b>`, a:Y, alts:[N], opts:[Y, N], sayEn:`Would you like ${w}?`,
    replies:{[Y]:`Here you are. Enjoy your ${w.replace(/^(some|an?) /, '')}!`, [N]:`OK! Would you like ${o2}?`}}; };   // EN-FIX: không "your some bread"
const EN_PET = [['🐶','dog'],['🐱','cat'],['🐠','goldfish'],['🦜','parrot'],['🐰','rabbit'],['🐹','hamster']];
const petQ = () => { const [e,w]=pick(EN_PET), n=randInt(1,3), pl=n===1?w:(w==='goldfish'?'goldfish':w+'s');
  return ePick('My pets|My pets', `<span class="emo" style="font-size:.7em">${e.repeat(n)}</span><br>🔊 <b>How many ${w==='goldfish'?'goldfish':w+'s'} do you have?</b>`, `I have ${NUMW[n]} ${pl}.`,
    [`I have ${NUMW[n+1]} ${w==='goldfish'?'goldfish':w+'s'}.`, n===1?`I have three ${w==='goldfish'?'goldfish':w+'s'}.`:`I have one ${w}.`], `How many ${w==='goldfish'?'goldfish':w+'s'} do you have?`); };
const EN_DOING = [['📖','reading'],['✍️','writing'],['🎨','drawing'],['🎤','singing'],['💃','dancing'],['🍽️','eating'],['🏊','swimming'],['🧹','cleaning the room']];
const doingQ = () => { const [e,w]=pick(EN_DOING);
  return ePick('What are you doing?|What are you doing?', '🔊 <b>What are you doing?</b>', `I'm ${w}.`, oth3(EN_DOING.map(x=>x[1]), w, 2, v=>`I'm ${v}.`), 'What are you doing?', e); };
const EN_ZOO = [['🐒','monkey','climbing'],['🐘','elephant','walking'],['🐯','tiger','running'],['🦁','lion','sleeping'],['🐻','bear','catching fish'],['🦒','giraffe','eating leaves'],['🐊','crocodile','swimming']];
const zooQ = () => { const [e,w,d]=pick(EN_ZOO), k=rnd(2), an=/^[aeiou]/.test(w)?'an':'a';
  if(k===0) return ePick('At the zoo|At the zoo', "🔊 <b>What's that?</b>", `It's ${an} ${w}.`, oth3(EN_ZOO.map(x=>x[1]), w, 2, v=>`It's ${/^[aeiou]/.test(v)?'an':'a'} ${v}.`), "What's that?", e);
  return ePick('At the zoo|At the zoo', `🔊 <b>What's the ${w} doing?</b>`, `It's ${d}.`, oth3([...new Set(EN_ZOO.map(x=>x[2]))], d, 2, v=>`It's ${v}.`), `What's the ${w} doing?`, e); };
const bodyQ3 = () => { const [e,w]=pick([['👃','nose'],['👀','eyes'],['👂','ears'],['✋','hands'],['🦶','feet'],['👄','mouth'],['🦷','teeth']]);
  const L=['nose','eyes','ears','hands','feet','mouth','teeth'];
  return ePick('My body|My body', `${tr('Cô giáo nói:','The teacher says:')} 🔊 <b>Touch your ${w}!</b><br>${tr('Em chạm vào đâu?','What do you touch?')}`, e, oth3(['👃','👀','👂','✋','🦶','👄','🦷'], e, 3), `Touch your ${w}!`); };
const ENG3_X = [hello3Q, hello3Q, hobbyQ, hobbyQ, orderQ, orderQ, permitQ, thingQ, breakQ, jobQ, jobQ, familyQ, roomQ, bedroomQ, tableQ, petQ, doingQ, doingQ, zooQ, zooQ, bodyQ3];

/* TIẾNG ANH LỚP 4 (CT 2018, bản 187 – J0): quê ở đâu (Where are you from?), giờ giấc và việc hằng ngày, thứ – môn học, sinh nhật (ngày tháng, số thứ tự), khả năng (can),
   trường em, tả người, nghề và nơi làm việc, gọi món – hỏi giá, hôm qua (quá khứ), thời tiết – mùa, hỏi đường. Quốc tịch và "going to" chuyển sang lớp 5.
   Không có phương án viết sai dạng: nhiễu là câu đúng ngữ pháp nhưng khác nghĩa (khác nơi, giờ, người, việc); câu về bản thân nhận mọi đáp hợp lệ. */
/* bản 187 (J0/N0): phần tử thứ năm {alts, replies, all, re} – câu về bản thân / ý kiến nhận mọi đáp hợp lệ, cáo đáp theo lựa chọn của bé (như tableQ bản 183) */
const dlg4 = (topic, items, why) => () => { const [q,a,wr,emo,x]=pick(items);   // why: điểm ngữ pháp (bản 187 – hiện khi sai / khi đúng, không ở nhãn)
  if(!x){ const o=ePick(topic, `🔊 <b>${q}</b>`, a, shuffle(wr).slice(0,3), q, emo||''); if(why) o.why=why; return o; }
  const alts=x.all ? wr.slice(0, 3) : (x.alts||[]), rest=shuffle(wr.filter(w=>!alts.includes(w))).slice(0, Math.max(0, 3-alts.length));
  const o=ePick(topic, `🔊 <b>${q}</b>`, a, [...alts, ...rest], q, emo||''); o.alts=alts; o.replies={};
  [a, ...alts].forEach(v=>{ const r=typeof x.re==='function' ? x.re(v) : (x.replies||{})[v] || x.re; if(r) o.replies[v]=r; }); if(why || x.why) o.why=x.why || why; if(x.real){ o.real=true; o.q=`<small class="enreal">👤 Người thật · Real person (${x.real})</small><br>`+o.q; } return o; };   // người thật đã mất từ lâu: có nhãn và năm sinh – năm mất
const EN_NAT = [['🇻🇳','Viet Nam','Vietnamese'],['🇯🇵','Japan','Japanese'],['🇬🇧','Britain','British'],['🇺🇸','America','American'],['🇦🇺','Australia','Australian'],['🇹🇭','Thailand','Thai'],['🇲🇾','Malaysia','Malaysian'],['🇸🇬','Singapore','Singaporean']];
const fromQ4 = () => { const [e,c]=pick(EN_NAT); return ePick('Countries|Countries', '🔊 <b>Where are you from?</b>', `I'm from ${c}.`, oth3(EN_NAT.map(x=>x[1]), c, 3, v=>`I'm from ${v}.`), 'Where are you from?', e); };
const fromQ = () => { const [e,c,n]=pick(EN_NAT), k=rnd(3);
  if(k===0) return ePick('Countries and nationalities|Countries and nationalities', '🔊 <b>Where are you from?</b>', `I'm from ${c}.`, oth3(EN_NAT.map(x=>x[1]), c, 3, v=>`I'm from ${v}.`), 'Where are you from?', e);
  if(k===1) return ePick('Countries and nationalities|Countries and nationalities', `🔊 <b>She's from ${c}. What nationality is she?</b>`, `She's ${n}.`, oth3(EN_NAT.map(x=>x[2]), n, 3, v=>`She's ${v}.`), `She's from ${c}. What nationality is she?`, e);
  return ePick('Countries and nationalities|Countries and nationalities', `${tr('Điền từ','Fill in')}: <b>He is ${n}. He is from ___.</b>`, c, oth3(EN_NAT.map(x=>x[1]), c, 3), `He is ${n}.`, e); };
const EN_ROUTINE = [['get up','gets up','6:00','six o\'clock'],['have breakfast','has breakfast','6:30','six thirty'],['go to school','goes to school','7:00','seven o\'clock'],['have lunch','has lunch','11:30','eleven thirty'],['go home','goes home','4:45','four forty-five'],['have dinner','has dinner','7:15','seven fifteen'],['do homework','does homework','8:00','eight o\'clock'],['go to bed','goes to bed','9:30','nine thirty']];
const routineQ = () => { const [v,v3,t,w]=pick(EN_ROUTINE), k=rnd(3), tp='Daily routine and time|Daily routine and time';
  if(k===0) return ePick(tp, `🕒 <b>${t}</b><br>🔊 <b>What time do you ${v}?</b>`, `I ${v} at ${w}.`, oth3(EN_ROUTINE.map(x=>x[3]), w, 3, x=>`I ${v} at ${x}.`), `What time do you ${v}?`);
  if(k===1) return ePick(tp, `🕒 <b>${t}</b><br>🔊 <b>What time does your brother ${v}?</b>`, `He ${v3} at ${w}.`, oth3(EN_ROUTINE.map(x=>x[3]), w, 3, x=>`He ${v3} at ${x}.`), `What time does your brother ${v}?`);
  return ePick(tp, `🔊 <b>What time is it?</b><br>🕒 <b>${t}</b>`, `It's ${w}.`, oth3(EN_ROUTINE.map(x=>x[3]), w, 3, x=>`It's ${x}.`), 'What time is it?'); };
const EN_SUBJ = [['🔢','Maths'],['🎨','Art'],['🎵','Music'],['🔬','Science'],['💻','IT'],['🏃','PE'],['📖','Vietnamese'],['🔤','English']];
const DAYS4 = ['Monday','Tuesday','Wednesday','Thursday','Friday'];
const subjQ4 = () => { const [e,s]=pick(EN_SUBJ), d=pick(DAYS4), k=rnd(3), tp='School subjects and timetable|School subjects and timetable';
  if(k===0) return ePick(tp, `🔊 <b>What subjects do you have today?</b>`, `I have ${s}.`, oth3(EN_SUBJ.map(x=>x[1]), s, 3, v=>`I have ${v}.`), 'What subjects do you have today?', e);
  if(k===1) return ePick(tp, `📅 <b>${d}</b><br>🔊 <b>When do you have ${s}?</b>`, `I have it on ${d}s.`, oth3(DAYS4, d, 3, x=>`I have it on ${x}s.`), `When do you have ${s}?`, e);
  const O=[s, ...oth3(EN_SUBJ.map(x=>x[1]), s, 2)].map(v=>`It's ${v}.`);   // môn yêu thích: đáp nào cũng đúng, cáo đáp theo
  return {topic:tp, q:`<span class="emo">${e}</span><br>🔊 <b>What's your favourite subject?</b>`, a:O[0], alts:O.slice(1), opts:O, sayEn:"What's your favourite subject?", replies:Object.fromEntries(O.map(v=>[v, `${v.slice(5, -1)}? Great! Fox likes ${v.slice(5, -1)}, too.`]))}; };
const EN_MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const EN_ORD = ['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth'];
const birthdayQ = () => { const m=rnd(12), d=rnd(12), k=rnd(3), tp='Birthdays, months and ordinal numbers|Birthdays, months and ordinal numbers';
  if(k===0) return ePick(tp, `🎂 <b>${d+1}/${m+1}</b><br>🔊 <b>When's your birthday?</b>`, `It's on the ${EN_ORD[d]} of ${EN_MONTHS[m]}.`, [`It's on the ${EN_ORD[(d+3)%12]} of ${EN_MONTHS[m]}.`, `It's on the ${EN_ORD[d]} of ${EN_MONTHS[(m+5)%12]}.`, `It's on the ${EN_ORD[(d+6)%12]} of ${EN_MONTHS[(m+2)%12]}.`], "When's your birthday?");
  if(k===1) return ePick(tp, tr(`Số thứ tự của <b>${d+1}</b> trong tiếng Anh là:`,`The ordinal word for <b>${d+1}</b> is:`), EN_ORD[d], oth3(EN_ORD, EN_ORD[d], 3), EN_ORD[d]);
  return ePick(tp, tr(`Tháng thứ <b>${m+1}</b> trong năm là:`,`Month number <b>${m+1}</b> is:`), EN_MONTHS[m], oth3(EN_MONTHS, EN_MONTHS[m], 3), EN_MONTHS[m]); };
const EN_CAN_4 = [['🏊','swim'],['🚲','ride a bike'],['🎹','play the piano'],['🎸','play the guitar'],['🍳','cook'],['💃','dance'],['🎨','draw'],['🏸','play badminton'],['⚽','play football'],['🎤','sing']];
const canQ_4 = () => { const [e,v]=pick(EN_CAN_4), yes=Math.random()<0.5, k=rnd(2), tp='Abilities: can / can\'t|Abilities: can / can\'t';
  if(k===0){ const Y='Yes, I can.', N="No, I can't.";   // về bản thân: cả hai đáp đều đúng
    return {topic:tp, q:`<span class="emo">${e}</span><br>🔊 <b>Can you ${v}?</b>`, a:Y, alts:[N], opts:[Y, N], sayEn:`Can you ${v}?`, replies:{[Y]:`Great! I can ${v}, too!`, [N]:`That's OK! You can learn.`}}; }
  return ePick(tp, `🔊 <b>What can Mai do?</b>`, `She can ${v}.`, oth3(EN_CAN_4.map(x=>x[1]), v, 3, x=>`She can ${x}.`), 'What can Mai do?', e); };
const ENG4_SCHOOL = dlg4('My school|My school', [
  ["Where's your school?", "It's in Nguyen Trai Street.", ["It's big.", "It's on Monday.", "I'm in Class 4A."], '🏫'],
  ['What class are you in?', "I'm in Class 4B.", ["I'm from Viet Nam.", "It's in the village.", "I'm nine years old."], '🏫'],
  ['How many classrooms are there at Nam\'s school?', 'There are twenty.', ['There are two.', 'There are twelve.', 'There is a library.'], '🏫 20'],
  ['Is there a library at your school?', 'Yes, there is.', ["No, there isn't."], '📚', {alts:["No, there isn't."], replies:{'Yes, there is.':'Great! I love the library.', "No, there isn't.":'Oh! You can read books in class.'}}],
  ['Are there two playgrounds at your school?', "No, there aren't.", ['Yes, there are.'], '🏃', {alts:['Yes, there are.'], replies:{"No, there aren't.":'One playground is fun, too!', 'Yes, there are.':'Wow, two playgrounds!'}}],
  ['Where is the computer room?', "It's on the second floor.", ["It's at seven o'clock.", "It's on Friday.", "It's Maths."], '💻'],
  ['What does Nam do at break time?', 'He plays badminton.', ['He plays football.', 'He reads books.', 'He sings songs.'], '🏸'],
  ['What do they do on Sports Day?', 'They play football.', ['They play chess.', 'They sing songs.', "It's in May."], '⚽']]);
const EN_LOOK = [['👧','has long hair','she'],['👦','has short hair','he'],['👴','is old','he'],['👵','is old','she'],['👶','is young','he'],['💪','is strong','he']];   // EN-FIX: đại từ theo tranh; bỏ "friendly" (tính cách), "round eyes" (không nhìn ra)
const lookQ = () => { const [e,p,pr]=pick(EN_LOOK), k=rnd(2), tp='Describing people|Describing people', P=pr[0].toUpperCase()+pr.slice(1);
  if(k===0) return ePick(tp, `🔊 <b>What does ${pr} look like?</b>`, `${P} ${p}.`, oth3([...new Set(EN_LOOK.map(x=>x[1]))], p, 3, x=>`${P} ${x}.`), `What does ${pr} look like?`, e);
  const A=[['tall','taller'],['short','shorter'],['old','older'],['young','younger'],['strong','stronger'],['big','bigger'],['small','smaller']], adj=pick(A);
  return ePick(tp, `${tr('Điền từ','Fill in')}: <b>My brother is ___ than me.</b> (${adj[0]})`, adj[1], oth3(A.map(x=>x[1]), adj[1], 3), `My brother is ${adj[1]} than me.`); };
const EN_JOBS4 = [['👩‍🏫','teacher','school'],['👨‍⚕️','doctor','hospital'],['👩‍🌾','farmer','field'],['👷','worker','factory'],['👮','police officer','police station'],['👩‍🍳','cook','restaurant'],['👨‍💼','office worker','office'],['👩‍⚕️','nurse','hospital']];
const jobQ4 = () => { const [e,j,w]=pick(EN_JOBS4), k=rnd(2), an=/^[aeiou]/.test(j)?'an':'a', tp='Jobs and workplaces|Jobs and workplaces';
  if(k===0) return ePick(tp, '🔊 <b>What does your mother do?</b>', `She's ${an} ${j}.`, oth3(EN_JOBS4.map(x=>x[1]), j, 3, v=>`She's ${/^[aeiou]/.test(v)?'an':'a'} ${v}.`), 'What does your mother do?', e);
  const wp=v=>`${v==='office'?'In an':v==='school'||v==='police station'?'At a':'In a'} ${v}.`;
  return ePick(tp, `🔊 <b>Where does ${an} ${j} work?</b>`, wp(w), oth3([...new Set(EN_JOBS4.map(x=>x[2]))], w, 3, wp), `Where does ${an} ${j} work?`, e); };
const EN_FOOD4 = [['🍜','noodles'],['🍚','rice'],['🍞','bread'],['🍗','chicken'],['🐟','fish'],['🥗','salad'],['🥛','milk'],['🍹','orange juice'],['💧','water'],['🍋','lemonade']];
const foodQ4 = () => { const [e,f]=pick(EN_FOOD4), isAre=f==='noodles'?'are':'is',   /* EN-FIX: How much are the noodles? */ drink=['milk','orange juice','water','lemonade'].includes(f), k=rnd(3), tp='Food, drinks and prices|Food, drinks and prices';
  if(k===0){ const O=[f, ...oth3(EN_FOOD4.filter(x=>['milk','orange juice','water','lemonade'].includes(x[1])===drink).map(x=>x[1]), f, 2)].map(v=>`I'd like some ${v}, please.`);   // đáp nào cũng đúng
    return {topic:tp, q:`<span class="emo">${e}</span><br>🔊 <b>What would you like to ${drink?'drink':'eat'}?</b>`, a:O[0], alts:O.slice(1), opts:O, sayEn:`What would you like to ${drink?'drink':'eat'}?`, replies:Object.fromEntries(O.map(v=>[v, `Here you are. Enjoy your ${v.slice(14, -9)}!`]))}; }
  if(k===1){ const p=pick([5,10,15,20,25,30,50]); const W={5:'five',10:'ten',15:'fifteen',20:'twenty',25:'twenty-five',30:'thirty',50:'fifty'};
    return ePick(tp, `🏷️ <b>${p} 000 ${tr('đồng','dong')}</b><br>🔊 <b>How much ${isAre} the ${f}?</b>`, `${isAre==='are'?'They\'re':'It\'s'} ${W[p]} thousand dong.`, oth3(Object.values(W), W[p], 3, v=>`${isAre==='are'?'They\'re':'It\'s'} ${v} thousand dong.`), `How much ${isAre} the ${f}?`, e); }
  const Y='Yes, please.', N='No, thank you.';
  return {topic:tp, q:`<span class="emo">${e}</span><br>🔊 <b>Would you like some ${f}?</b>`, a:Y, alts:[N], opts:[Y, N], sayEn:`Would you like some ${f}?`, replies:{[Y]:`Here you are. Enjoy your ${f}!`, [N]:'OK! Maybe later.'}}; };
const ENG4_PAST = dlg4('Yesterday: the past|Yesterday: the past', [
  ['Where was Mai yesterday?', 'She was at the zoo.', ['She was at the beach.', 'She was at home.', 'She was at school.'], '🦁'],
  ['Where was Nam last weekend?', 'He was in the countryside.', ['He was at the zoo.', 'He was at the cinema.', 'He was at school.'], '🌾'],
  ['Were you at home last night?', 'Yes, I was.', ["No, I wasn't."], '🏠', {alts:["No, I wasn't."], replies:{'Yes, I was.':'Me too! I was at home.', "No, I wasn't.":'Oh! Where were you?'}}],
  ['What did Mai do yesterday?', 'She watched a film.', ['She played football.', 'She cooked dinner.', 'She visited her grandma.'], '🎬'],
  ['What did they do at the beach?', 'They played in the sand.', ['They watched a film.', 'They cooked dinner.', 'They did their homework.'], '🏖️'],
  ['Did you visit your grandparents?', 'Yes, I did.', ["No, I didn't."], '👵', {alts:["No, I didn't."], replies:{'Yes, I did.':'How nice!', "No, I didn't.":'Maybe next weekend!'}}],
  ['Did you go to school last Sunday?', "No, I didn't.", ['Yes, I did.'], '🏫', {alts:['Yes, I did.'], replies:{"No, I didn't.":'Sunday is a day off!', 'Yes, I did.':'Oh, on Sunday? Wow!'}}],
  ['What did she do last night?', 'She cooked dinner.', ['She watched TV.', 'She played chess.', 'She read a book.'], '🍲'],
  ["Where was Nam's dad yesterday morning?", 'He was at work.', ['He was at the zoo.', 'He was at the beach.', 'He was at the cinema.'], '💼']]);
const EN_SEASON = [['🌸','spring','warm'],['☀️','summer','hot'],['🍂','autumn','cool'],['❄️','winter','cold']];
const seasonQ = () => { const [e,s,w]=pick(EN_SEASON), k=rnd(3), tp='Weather and seasons|Weather and seasons';
  if(k===0) return ePick(tp, `🔊 <b>What's the weather like in ${s}?</b>`, `It's ${w}.`, oth3(EN_SEASON.map(x=>x[2]), w, 3, v=>`It's ${v}.`), `What's the weather like in ${s}?`, e);
  if(k===1){ const O=shuffle(EN_SEASON.map(x=>`It's ${x[1]}.`)); return {topic:tp, q:`<span class="emo">🌸☀️🍂❄️</span><br>🔊 <b>What's your favourite season?</b>`, a:O[0], alts:O.slice(1), opts:O, sayEn:"What's your favourite season?", replies:Object.fromEntries(O.map(v=>[v, `I like ${v.slice(5, -1)}, too!`]))}; }
  const [we,ww]=pick([['☀️','sunny'],['🌧️','rainy'],['☁️','cloudy'],['💨','windy'],['⛈️','stormy']]);
  return ePick(tp, `🔊 <b>What was the weather like yesterday?</b>`, `It was ${ww}.`, oth3(['sunny','rainy','cloudy','windy','stormy'], ww, 3, v=>`It was ${v}.`), 'What was the weather like yesterday?', we); };
/* bản 187: dự định (be going to) chuyển sang lớp 5 (N0) – nhiễu đúng ngữ pháp, khác nghĩa */
const ENG5_PLAN = dlg4('Plans: be going to|Plans: be going to', [
  ['What is Mai going to do this summer?', "She's going to visit Ha Long Bay.", ["She's going to visit the zoo.", "She's going to read books.", "She's going to cook dinner."], '⛵'],
  ['Where is Nam going this weekend?', "He's going to the bookshop.", ["He's going to the zoo.", "He's going to the park.", "He's going to the cinema."], '📚'],
  ['What is he going to do tomorrow?', "He's going to play football.", ["He's going to play chess.", "He's going to cook dinner.", "He's going to swim."], '⚽'],
  ['Are you going to swim in the sea?', 'Yes, I am.', ["No, I'm not."], '🏊', {alts:["No, I'm not."], replies:{'Yes, I am.':'Have fun in the sea!', "No, I'm not.":'OK! Maybe you can play on the beach.'}}],
  ['What are they going to do on Sunday?', "They're going to have a picnic.", ["They're going to watch a film.", "They're going to do homework.", "They're going to play football."], '🧺'],
  ['Why does Mai want to go to the zoo?', 'Because she wants to see the monkeys.', ['Because she wants to buy some bread.', 'Because she wants to swim.', 'At the weekend.'], '🐒'],
  ['Why do you want to go to the bakery?', 'Because I want to buy some bread.', ['Because I want to buy some books.', 'Because I want to see a film.', 'Because I want to swim.'], '🍞']]);
const ENG4_WAY = dlg4('Asking the way|Asking the way', [
  ['Excuse me. Where is the post office?', "Go straight. It's on your left.", ["It's ten thousand dong.", "It's on Monday.", "I'm fine, thank you."], '📮'],
  ['How can I get to the bookshop?', 'Turn right at the traffic lights.', ['Turn on the lights.', "It's a bookshop.", 'I get up at six.'], '🚦'],
  ['Where is the supermarket?', "It's next to the cinema.", ["It's opposite the school.", "It's between the bakery and the park.", "It's at five o'clock."], '🎬🛒'],
  ['Is the bakery near here?', "Yes, it is. It's opposite the school.", ["It's ten thousand dong.", "It's a big bakery.", 'I like bread.'], '🥖'],
  ['Where is the pharmacy?', "It's between the bakery and the park.", ["It's next to the school.", "It's opposite the cinema.", "It's on your left."], '🥖💊🌳'],
  [tr('Biển báo ⬅️ nghĩa là gì?','What does the sign ⬅️ mean?'), 'Turn left.', ['Turn right.', 'Go straight.', 'Stop.'], '⬅️'],
  [tr('Biển báo ➡️ nghĩa là gì?','What does the sign ➡️ mean?'), 'Turn right.', ['Turn left.', 'Go straight.', 'Stop.'], '➡️']]);
const ENG4_X = [fromQ4, fromQ4, routineQ, routineQ, subjQ4, subjQ4, birthdayQ, birthdayQ, canQ_4, canQ_4, ENG4_SCHOOL, lookQ, jobQ4, jobQ4, foodQ4, foodQ4, ENG4_PAST, ENG4_PAST, seasonQ, seasonQ, ENG4_WAY];

/* TIẾNG ANH LỚP 5 (CT 2018, bản 187 – N0; cụm chủ đề Global Success 5): bản thân – nơi ở, việc hằng ngày và mức độ thường xuyên, nghề mơ ước, chuyến đi đã qua,
   sức khoẻ và lời khuyên (should), lễ hội, dự báo thời tiết (will), phương tiện – hỏi đường, sách và truyện, bài học – học tiếng Anh, quốc tịch, dự định (going to).
   Không có phương án viết sai dạng; câu về bản thân / ý kiến nhận mọi đáp hợp lệ, cáo đáp theo lựa chọn. Phòng tránh tai nạn để ở ENG5_EXTRA (ôn thêm). */
const ENG5_ME = dlg4('All about me|All about me', [
  ["What's your address?", "It's 25 Tran Phu Street.", ["It's in Class 5A.", "I'm eleven years old.", "It's a big house."], '🏠'],
  ['Where does Lan live?', 'She lives in a small village.', ['She lives in a big city.', 'She lives by the sea.', "She's eleven years old."], '🌾🏡'],
  ["What's Lan's village like?", "It's quiet and peaceful.", ["It's big and busy.", "It's noisy and crowded.", 'Yes, it is.'], '🌾🌳'],
  ["What's Nam's hometown like?", "It's big and busy.", ["It's quiet and peaceful.", "It's small and quiet.", 'Yes, I do.'], '🏙️🚗'],
  ['Who does Lan live with?', 'She lives with her parents.', ['She lives with her grandparents.', 'She lives with her aunt.', 'She lives in a flat.'], '👨‍👩‍👧'],
  ["Can you tell me about yourself?", "I'm in Grade 5 and I like reading.", ["Yes, I can swim.", "It's my school.", "She's my friend."], '🙋'],
  ["Which floor is Mai's flat on?", "It's on the third floor.", ["It's on the fifth floor.", "It's on the first floor.", "It's next to the park."], '🏢 3']]);
const EN_FREQ = [['always','⚫⚫⚫⚫'],['usually','⚫⚫⚫⚪'],['often','⚫⚫⚪⚪'],['sometimes','⚫⚪⚪⚪'],['never','⚪⚪⚪⚪']];
const EN_ACT5 = ['do morning exercise','brush my teeth','read books','go fishing','surf the Internet','watch TV','play chess','go to the library','help my parents','go swimming'];
const freqQ = () => { const [w,e]=pick(EN_FREQ), k=rnd(3), a=pick(k===1||w==='never' ? ['go fishing','go swimming','go to the library','play chess'] : EN_ACT5), tp='Daily routines: how often|Daily routines: how often';
  if(k===0) return ePick(tp, `${e}<br>${tr('Điền từ','Fill in')}: <b>I ___ ${a}.</b>`, w, oth3(EN_FREQ.map(x=>x[0]), w, 3), `I ${w} ${a}.`);
  if(k===1){ const [n,t]=pick([['once','1'],['twice','2'],['three times','3'],['four times','4']]); return ePick(tp, `🔊 <b>How often do you ${a.replace('my','your')}?</b> (${t} / ${tr('tuần','week')})`, `${n[0].toUpperCase()+n.slice(1)} a week.`, oth3(['Once','Twice','Three times','Four times'], n[0].toUpperCase()+n.slice(1), 3, v=>`${v} a week.`), `How often do you ${a.replace('my','your')}?`); }
  return ePick(tp, `${e}<br>🔊 <b>How often does Nam ${a.replace('my','his')}?</b>`, `He ${w} ${N3(a)}.`, oth3(EN_FREQ.map(x=>x[0]), w, 2, x=>`He ${x} ${N3(a)}.`), `How often does Nam ${a.replace('my','his')}?`); };   // ba câu đúng, dải chấm làm gợi ý
const N3 = a => a.replace(/^(\w+)/, v=>({do:'does', go:'goes', brush:'brushes', watch:'watches', surf:'surfs'})[v] || v+'s').replace('my', 'his');
const EN_DREAM = [['👩‍✈️','pilot','fly planes'],['👨‍🚒','firefighter','put out fires'],['👩‍🏫','teacher','teach children'],['👨‍⚕️','doctor','help sick people'],['👩‍🎨','artist','draw pictures'],['✍️','writer','write stories for children'],['👩‍🚀','astronaut','travel in space'],['👷','architect','design buildings'],['👩‍🌾','farmer','grow vegetables']];
const dreamQ = () => { const [e,j,w]=pick(EN_DREAM), an=/^[aeiou]/.test(j)?'an':'a', k=rnd(2), tp='Future jobs|Future jobs';
  if(k===0) return ePick(tp, '🔊 <b>What would you like to be in the future?</b>', `I'd like to be ${an} ${j}.`, oth3(EN_DREAM.map(x=>x[1]), j, 3, v=>`I'd like to be ${/^[aeiou]/.test(v)?'an':'a'} ${v}.`), 'What would you like to be in the future?', e);
  return ePick(tp, `🔊 <b>Why would you like to be ${an} ${j}?</b>`, `Because I'd like to ${w}.`, oth3(EN_DREAM.map(x=>x[2]), w, 3, v=>`Because I'd like to ${v}.`), `Why would you like to be ${an} ${j}?`, e); };
const ENG5_TRIP = dlg4('Past trips and holidays|Past trips and holidays', [
  ['Where did Mai go on holiday?', 'She went to Phu Quoc Island.', ['She went to Ha Noi.', 'She went to the zoo.', 'She went to the mountains.'], '🏝️'],
  ['How did she get there?', 'She went by plane.', ['She went by bus.', 'She went by train.', 'She went by boat.'], '✈️'],
  ['What did they do at the party?', 'They sang and danced.', ['They swam in the sea.', 'They did their homework.', 'They read books.'], '🎉'],
  ['Did you enjoy the trip?', 'Yes, I did. It was great.', ["No, I didn't. It was boring."], '😊', {alts:["No, I didn't. It was boring."], replies:{'Yes, I did. It was great.':"I'm happy you liked it!", "No, I didn't. It was boring.":'Oh no! Next time will be better.'}}],
  ['What did Nam see at the zoo?', 'He saw two tigers.', ['He saw two monkeys.', 'He saw an elephant.', 'He saw some birds.'], '🐯🐯'],
  ['Where was Lan last summer?', 'She was at the seaside.', ['She was in the mountains.', 'She was at home.', 'She was in Ha Noi.'], '🏖️'],
  ['What did they eat at the festival?', 'They ate a lot of nice food.', ['They bought some flowers.', 'They watched a film.', 'They played chess.'], '🍱'],
  ['What did Nam buy at the bookshop?', 'He bought a comic book.', ['He bought some bread.', 'He bought a kite.', 'He bought a T-shirt.'], '📚']]);
const EN_SICK = [['🤕','a headache','take a rest'],['🦷','a toothache','go to the dentist'],['🤒','a fever','stay in bed'],['🤧','a cold','keep warm'],['😫','a stomach ache','go to the doctor'],['😷','a sore throat','drink warm water']];
const sickQ = () => { const [e,s,adv]=pick(EN_SICK), k=rnd(3), tp='Health and advice: should|Health and advice: should';
  if(k===0) return ePick(tp, "🔊 <b>What's the matter with you?</b>", `I have ${s}.`, oth3(EN_SICK.map(x=>x[1]), s, 3, v=>`I have ${v}.`), "What's the matter with you?", e);
  if(k===1) return ePick(tp, `🔊 <b>I have ${s}.</b><br>${tr('Chọn lời khuyên đúng','Choose the right advice')}:`, `You should ${adv}.`, ['You should eat lots of sweets.', 'You should stay up late.', `You shouldn't ${adv}.`], `I have ${s}.`, e);
  const [bad,why]=pick([['eat a lot of sweets','toothache'],['carry heavy things','backache'],['watch too much TV','sore eyes'],['go to bed late','tired']]);
  return ePick(tp, `${tr('Điền từ','Fill in')}: <b>You ___ ${bad}.</b>`, "shouldn't", ['should', 'can', 'are'], `You shouldn't ${bad}.`); };
const ENG5_SAFE = dlg4('Accidents and warnings|Accidents and warnings', [
  ["Don't play with matches!", 'OK, I won\'t. I may get a burn.', ['OK, I will.', 'Yes, I do.', "No, I'm not."], '🔥'],
  ["Don't climb the tree!", 'OK, I won\'t. I may fall.', ['OK, I may climb.', 'Yes, I can.', 'I like trees.'], '🌳'],
  ["Don't ride your bike too fast!", "OK, I won't. I may fall off my bike.", ['OK, I will ride fast.', 'Yes, it is.', 'I ride to school.'], '🚲'],
  ['Why shouldn\'t I play with the knife?', 'Because you may cut yourself.', ['Because you may get a burn.', 'Because it is fun.', 'Because you may fall.'], '🔪'],
  ["Why shouldn't I touch the stove?", 'Because you may get a burn.', ['Because you may cut yourself.', 'Because you may fall off.', 'Because it is cold.'], '🍳'],
  ['Why shouldn\'t I run down the stairs?', 'Because you may break your leg.', ['Because you may get a burn.', 'Because you may cut yourself.', 'Because it is slow.'], '🏃'],
  [tr('Biển 🚫🏊 nghĩa là gì?','What does the sign 🚫🏊 mean?'), "Don't swim here.", ['Swim here.', "Don't run here.", 'You can fish here.'], '🚫']]);
const ENG5_FEST = dlg4('Festivals and special days|Festivals and special days', [
  ['When is Teachers\' Day in Viet Nam?', "It's on the twentieth of November.", ["It's on the first of June.", "It's on the second of September.", "It's in January."], '👩‍🏫'],
  ["When is Children's Day?", "It's on the first of June.", ["It's on the twentieth of November.", "It's on the eighth of March.", "It's at Tet."], '🎈'],
  ['What do you do at Tet?', 'We visit our grandparents and get lucky money.', ['We carry lanterns and eat mooncakes.', 'We go to school.', 'We give flowers to teachers.'], '🧧'],
  ['What do children do at the Mid-Autumn Festival?', 'They carry lanterns and eat mooncakes.', ['They get lucky money.', 'They make banh chung.', 'They give flowers to teachers.'], '🏮'],
  ["What will the pupils do on Teachers' Day?", "They'll give flowers to their teachers.", ["They'll carry lanterns.", "They'll get lucky money.", "They'll make banh chung."], '💐'],
  ['What food do Vietnamese people make for Tet?', 'Banh chung.', ['Mooncakes.', 'Pizza.', 'Hamburgers.'], '🎋'],
  ['Will you join the Sports Day?', 'Yes, I will.', ["No, I won't."], '🏅', {alts:["No, I won't."], replies:{'Yes, I will.':'Great! Good luck!', "No, I won't.":'OK! You can cheer for your friends.'}}],
  ['Where will the school festival be?', 'It will be in the school yard.', ['It will be in the library.', 'It will be at the park.', 'It will be at the zoo.'], '🏫🌳']]);
const fcastQ = () => { const [e,w]=pick([['☀️','hot and sunny'],['🌧️','cold and rainy'],['☁️','cool and cloudy'],['💨','warm and windy'],['⛈️','stormy'],['🌫️','foggy'],['❄️','cold and snowy']]), tp='Weather forecast: will|Weather forecast: will', k=rnd(2);
  const all=['hot and sunny','cold and rainy','cool and cloudy','warm and windy','stormy','foggy','cold and snowy'];
  if(k===0) return ePick(tp, '🔊 <b>What will the weather be like tomorrow?</b>', `It will be ${w}.`, oth3(all, w, 3, v=>`It will be ${v}.`), 'What will the weather be like tomorrow?', e);
  return ePick(tp, `${tr('Điền từ','Fill in')}: <b>It ___ be ${w} tomorrow.</b>`, 'will', ['was', 'is', 'did'], `It will be ${w} tomorrow.`, e); };
const ENG5_WAY = dlg4('Transport and directions|Transport and directions', [
  ['How can I get to the museum?', 'You can take a bus.', ['You can take a taxi.', 'You can go on foot.', 'You can take a train.'], '🚌'],
  ['How does Nam go to school?', 'He goes to school on foot.', ['He goes to school by bike.', 'He goes to school by bus.', 'He goes to school by car.'], '🚶'],
  ['How did you get to Ha Noi?', 'By train.', ['By plane.', 'By bus.', 'By car.'], '🚆'],
  ['How far is it from here to the zoo?', "It's about two kilometres.", ["It's twenty thousand dong.", "It's very big.", "It's on Monday."], '🦁 2 km'],
  ['How long does it take to get there by bus?', 'It takes about twenty minutes.', ['It takes about two hours.', 'It takes about five minutes.', "It's about two kilometres."], '⏱️ 20'],
  ['Where is the bus stop?', "It's at the end of the street.", ["It's at eight o'clock.", "It's by bus.", "It's two kilometres long."], '🚏'],
  ['Excuse me, where is the stadium?', "Go along the street. It's on the corner.", ['I go by taxi.', "It's eight o'clock.", "It's a big stadium."], '🏟️']]);
const EN_CMP5 = [['big','bigger','biggest'],['small','smaller','smallest'],['noisy','noisier','noisiest'],['quiet','quieter','quietest'],['busy','busier','busiest'],['beautiful','more beautiful','most beautiful'],['expensive','more expensive','most expensive'],['exciting','more exciting','most exciting'],['large','larger','largest'],['peaceful','more peaceful','most peaceful']];
const cmpQ5 = () => { const [a,c,s]=pick(EN_CMP5), k=rnd(3), tp='Comparing places|Comparing places';
  const [p1,p2]=pick([['my town','your town'],['the city','the village'],['this street','that street'],['our town','their town']]);
  if(k===0) return ePick(tp, `${tr('Điền từ','Fill in')}: <b>${p1[0].toUpperCase()+p1.slice(1)} is ___ than ${p2}.</b> (${a})`, c, uniq([a, s, /^more /.test(c)?a+'er':'more '+a, 'the '+a]).filter(x=>x!==c).slice(0,3), `${p1} is ${c} than ${p2}.`);
  if(k===1) return ePick(tp, `🔊 <b>Which one is ${c}, ${p1} or ${p2}?</b>`, `I think ${p1} is.`, [`I think ${p1} are.`, 'Yes, it is.', `It's ${a}.`], `Which one is ${c}, ${p1} or ${p2}?`);
  return ePick(tp, `${tr('Điền từ','Fill in')}: <b>It is the ___ city in my country.</b> (${a})`, s, uniq([a, c, /^most /.test(s)?a+'est':'most '+a]).filter(x=>x!==s).slice(0,3), `It is the ${s} city in my country.`); };
const ENG5_BOOK = dlg4('Books and stories|Books and stories', [
  ['What is Mai reading?', "She's reading a fairy tale.", ["She's reading a comic book.", "She's reading a science book.", "She's writing a letter."], '🧚📖'],
  ["What's the main character like?", "He's brave and clever.", ['He likes books.', "He's reading.", 'He is a book.'], '🦸'],
  ['What kind of stories do you like?', 'I like fairy tales.', ['I like comic books.', 'I like adventure stories.', 'I like animal stories.'], '🧚', {all:true, re:v=>`Oh, you like ${v.slice(7, -1)}! Me too.`}],
  ['What happened first in the story?', 'First, the fox asked the crow to sing.', ['First, the crow asked the fox to sing.', 'First, the fox ate the cheese.', 'First, the crow flew away.'], '🦊🐦🧀'],
  ['Who is the main character in the story?', "It's a kind girl called Tam.", ["It's a story.", "It's about two hours.", 'I like it very much.'], '👧'],
  ['What do you think of the story?', "I think it's interesting.", ["I think it's funny.", "I think it's exciting.", "I think it's boring."], '💭', {all:true, re:'Thank you for telling me!'}],
  ['Which character do you like best?', 'I like the clever rabbit best.', ['I like the kind girl best.', 'I like the brave boy best.', 'I like the little bird best.'], '🐰', {all:true, re:'Good choice!'}],
  [tr('Sắp xếp đúng thứ tự kể chuyện:','Put the story words in order:'), 'First → Then → Next → In the end', ['In the end → First → Then → Next', 'Then → First → In the end → Next', 'Next → In the end → First → Then'], '']]);
const ENG5_SCHOOL = dlg4('Lessons and learning English|Lessons and learning English', [
  ['How many lessons do you have today?', 'I have four.', ['I have five.', 'I have three.', 'I have six.'], '📚', {all:true, re:'OK! Have a good day at school.'}],
  ['How often do you have English?', 'I have it four times a week.', ['I have it twice a week.', 'I have it three times a week.', 'I have it every day.'], '🔤', {all:true, re:'Great! English is fun.'}],
  ['How do you practise speaking English?', 'I speak English with my friends.', ['I talk to my family in English.', 'I sing English songs.', 'I talk to my teacher in English.'], '🗣️', {all:true, re:'Good idea!'}],
  ['How do you learn vocabulary?', 'I write new words in my notebook.', ['I read English stories.', 'I play word games.', 'I draw pictures of new words.'], '📝', {all:true, re:'That helps a lot!'}],
  ['Why do you learn English?', 'Because I want to talk with foreign friends.', ['Because I like English songs.', 'Because I want to read English books.', 'Because I want to travel.'], '🌍', {all:true, re:'What a good reason!'}],
  ['How do you practise listening?', 'I watch English cartoons on TV.', ['I write emails to my friends.', 'I read short stories.', 'I speak to my friends.'], '🎧'],
  ['How do you practise reading?', 'I read English comic books.', ['I sing English songs.', 'I write emails.', 'I watch cartoons.'], '📖']]);
const ENG5_EXTRA = [ENG5_SAFE];   // ôn thêm, không gắn Unit
const fromQ5 = () => { for(;;){ const q=fromQ(); if(!/Where are you from/.test(q.sayEn)) return q; } };   // quốc tịch (lớp 5)
const ENG5_X = [ENG5_ME, ENG5_ME, freqQ, freqQ, dreamQ, dreamQ, ENG5_TRIP, ENG5_TRIP, sickQ, sickQ, ENG5_FEST, ENG5_FEST, fcastQ, ENG5_WAY, ENG5_WAY, ENG5_BOOK, ENG5_BOOK, ENG5_SCHOOL, fromQ5, ENG5_PLAN, ENG5_PLAN, ...ENG5_EXTRA];

/* TIẾNG ANH LỚP 6 (CT 2018): trường mới, ngôi nhà (there is / there are, giới từ), bạn bè (ngoại hình – tính cách, hiện tại tiếp diễn chỉ kế hoạch), khu phố (so sánh hơn),
   kì quan thiên nhiên (must / mustn't), Tết (should, some / any), truyền hình (từ để hỏi, từ nối), thể thao (quá khứ đơn, câu mệnh lệnh), thành phố trên thế giới (sở hữu),
   ngôi nhà tương lai (will / might), thế giới xanh (mạo từ, câu điều kiện loại 1), rô-bốt (can / could, so sánh nhất). */
const ENG6_SCHOOL = dlg4('Tuần đầu cấp hai|First weeks at secondary', [
  ['What subjects do you have on Monday?', 'I have maths, English and science.', ['I have a new calculator.', "It's on Monday.", 'I go to school by bike.'], '📚'],
  ['Mai ___ her homework after school every day.', 'does', ['do', 'is doing', 'doing'], '✏️'],
  ['We ___ football in the playground at break time.', 'play', ['plays', 'do', 'have'], '⚽'],
  ['Students at my school ___ a uniform every day.', 'wear', ['wears', 'study', 'have got'], '👕'],
  ['What do you usually do at break time?', 'I chat with my friends.', ["I'm chatting with my friends now.", 'I chatted yesterday.', "It's ten o'clock."], '🗣️'],
  ['My brother ___ judo on Saturday mornings.', 'does', ['plays', 'goes', 'is'], '🥋'],
  ['Does your school have a library?', 'Yes, it does.', ["No, it doesn't."], '🏫', {alts:["No, it doesn't."], replies:{'Yes, it does.':'Great place to read!', "No, it doesn't.":'You can borrow books from a city library.'}}],
  ['They ___ lunch in the school canteen.', 'have', ['play', 'do', 'study'], '🍱'],
  ['How do you get to school?', 'I walk to school.', ['I go to school at seven.', "I'm in class 6A.", 'I like my school.'], '🚶']]);
const ENG6_HOUSE = dlg4('Góc riêng của mình|My space', [
  ['There ___ a sofa and two armchairs in the living room.', 'is', ['are', 'have', 'be'], '🛋️'],
  ['There ___ three bedrooms in my house.', 'are', ['is', 'has', 'be'], '🏠'],
  ['Where is the cat?', "It's under the table.", ["It's a black cat.", 'There are two cats.', "They're on the sofa."], '🐱'],
  ['The clock is ___ the wall.', 'on', ['in', 'under', 'between'], '🕰️'],
  ['The lamp is ___ the bed and the wardrobe.', 'between', ['on', 'in', 'under'], '💡'],
  ['___ there any pictures in your bedroom?', 'Are', ['Is', 'Do', 'Have'], '🖼️'],
  ['Is there a fridge in the kitchen?', 'Yes, there is.', ['Yes, there are.', 'Yes, it has.', 'Yes, they are.'], '🍳'],
  ['My grandparents live in a ___ house in the mountains.', 'stilt', ['fridge', 'cupboard', 'pillow'], '🏡'],
  ["There ___ any chairs in the hall.", "aren't", ["isn't", "don't", "haven't"], '🚪']], 'there is / there are');
const ENG6_FRIEND = dlg4('Hội bạn thân|My crew', [
  ['What does your best friend look like?', 'She is tall and has long black hair.', ['She likes music.', 'She is kind and friendly.', 'She is twelve.'], '👧'],
  ["What's he like?", "He's kind and hard-working.", ['He likes football.', "He's twelve years old.", 'He has short hair.'], '🧑'],
  ['Lan always helps her classmates. She is very ___.', 'kind', ['shy', 'lazy', 'noisy'], '🤝'],
  ['Minh never talks much in class. He is ___.', 'shy', ['funny', 'talkative', 'active'], '🙈'],
  ['Nam ___ short brown hair and big eyes.', 'has', ['is', 'have', 'are'], '👦'],
  ['What are you doing this Saturday?', "I'm visiting my grandparents.", ['I visit my grandparents every week.', 'I visited them last week.', "It's Saturday."], '📅'],
  ['She ___ to the cinema with her friends tonight.', 'is going', ['go', 'goes', 'going'], '🎬'],
  ['Mai tells great jokes. She is really ___.', 'funny', ['serious', 'careful', 'shy'], '😄'],
  ['He always does his homework before dinner. He is ___.', 'hard-working', ['lazy', 'funny', 'shy'], '📖']], 'appearance and personality');
const ENG6_NEIGH = dlg4('Quanh khu mình ở|Around the block', [
  ['A city is ___ than a village.', 'noisier', ['noisy', 'more noisy', 'noisiest'], '🏙️'],
  ['This street is ___ than that one.', 'narrower', ['narrow', 'narrowest', 'the narrowest'], '🛣️'],
  ['Houses in the city are ___ than houses in the countryside.', 'more expensive', ['expensive', 'most expensive', 'the most expensive'], '💰'],
  ['Living in the countryside is ___ than living in the city.', 'more peaceful', ['peaceful', 'most peaceful', 'the most peaceful'], '🌾'],
  ['Excuse me, where is the nearest post office?', 'Go straight and turn left at the traffic lights.', ["It's nine o'clock.", 'I like the post office.', 'Yes, I can.'], '📮'],
  ['Is your neighbourhood quiet?', 'Yes, it is.', ["No, it isn't."], '🏘️', {alts:["No, it isn't."], replies:{'Yes, it is.':'A quiet place is nice!', "No, it isn't.":'Busy places are fun, too!'}}],
  ['The weather today is ___ than yesterday.', 'hotter', ['hot', 'hottest', 'the hottest'], '☀️'],
  ['The square in my town is ___ than the park.', 'more crowded', ['crowded', 'most crowded', 'the most crowded'], '👥'],
  ['Go ___ the bridge and you will see the temple.', 'across', ['between', 'at', 'of'], '🌉']], 'comparing');
const ENG6_WONDER = dlg4('Những nơi hoang dã|Wild places', [
  ['You ___ be quiet in the pagoda.', 'must', ["mustn't", 'can', 'are'], '⛩️'],
  ['You ___ drop litter in the forest.', "mustn't", ['must', 'should', 'have to'], '🌳'],
  ['You ___ take a compass when you go into the forest.', 'must', ["mustn't", "can't", "don't"], '🧭'],
  ['Ha Long Bay is one of the natural ___ of Viet Nam.', 'wonders', ['waterfalls', 'backpacks', 'plasters'], '🏝️'],
  ['Which is countable?', 'a backpack', ['some water', 'some rice', 'some money'], '🎒'],
  ['How ___ water do we need for the trip?', 'much', ['many', 'any', 'a'], '💧'],
  ['How ___ islands are there in Ha Long Bay?', 'many', ['much', 'any', 'some'], '⛵'],
  ['It is very cold on the mountain, so you ___ bring a warm coat.', 'must', ["mustn't", "can't", "don't"], '🧥'],
  ['What must we bring to the desert?', 'We must bring a lot of water.', ["We mustn't bring water.", 'We bring a boat.', 'Yes, we must.'], '🏜️']], 'must / mustn\'t');
const ENG6_TET = dlg4('Tết nhà mình|New Year at home', [
  ['Children ___ help their parents clean the house before Tet.', 'should', ["shouldn't", "mustn't", "can't"], '🧹'],
  ['You ___ break things at Tet.', "shouldn't", ['should', 'must', 'can'], '🏺'],
  ['Are there ___ peach flowers in your house at Tet?', 'any', ['some', 'a', 'much'], '🌸'],
  ['My mother buys ___ fruit for Tet.', 'some', ['any', 'a', 'many'], '🍊'],
  ["We don't have ___ banh chung left.", 'any', ['some', 'a', 'many'], '🍃'],
  ['What do children get at Tet?', 'They get lucky money.', ['They get homework.', 'They get up late.', 'They got a cold.'], '🧧'],
  ['At Tet, people often ___ their relatives.', 'visit', ['break', 'fight', 'forget'], '👨‍👩‍👧'],
  ['Should we fight at Tet?', "No, we shouldn't.", ['Yes, we should.', "No, we don't.", "No, we aren't."], '🕊️'],
  ['People watch ___ at midnight on New Year\'s Eve.', 'fireworks', ['homework', 'furniture', 'rubbish'], '🎆']], 'should, some / any');
const ENG6_TV = dlg4('Xem gì tối nay|What\'s on?', [
  ['___ is your favourite TV programme? – Wild Friends.', 'What', ['Where', 'When', 'Who'], '📺'],
  ['___ do you watch TV? – In the evening.', 'When', ['What', 'Who', 'How many'], '🌙'],
  ['___ is the weatherman on Channel 5? – Mr Tuan.', 'Who', ['What', 'When', 'Where'], '🌦️'],
  ['___ hours a day do you watch TV? – About one hour.', 'How many', ['How much', 'How often', 'How long ago'], '⏰'],
  ['___ do you like cartoons? – Because they are funny.', 'Why', ['What', 'Where', 'When'], '😂'],
  ['I like cartoons, ___ my sister likes game shows.', 'but', ['so', 'because', 'or'], '🎮'],
  ['I was tired, ___ I went to bed early.', 'so', ['but', 'because', 'or'], '😴'],
  ['She watches the news ___ she wants to know what is happening.', 'because', ['so', 'but', 'or'], '📰'],
  ['A person who watches television is a ___.', 'viewer', ['newsreader', 'director', 'weatherman'], '👀'],
  ['___ is the studio? – In Ha Noi.', 'Where', ['Who', 'When', 'Why'], '🎥']], 'question words and linking words');
const ENG6_SPORT = dlg4('Ra sân nào|Game on', [
  ['We ___ badminton in the park yesterday.', 'played', ['play', 'plays', 'are playing'], '🏸'],
  ['She ___ to the gym last Sunday.', 'went', ['goes', 'go', 'going'], '🏋️'],
  ['Did you watch the football match last night?', 'Yes, I did.', ["No, I didn't."], '⚽', {alts:["No, I didn't."], replies:{'Yes, I did.':'It was exciting, right?', "No, I didn't.":'You can watch the highlights.'}}],
  ['Our team ___ the match two days ago.', 'won', ['win', 'wins', 'is winning'], '🏆'],
  ['He ___ swim when he was five.', "couldn't", ["can't", "doesn't", "isn't"], '🏊'],
  ["___ talk in the library.", "Don't", ["Doesn't", 'Not', "Aren't"], '🤫'],
  ['___ up, please. It is time for morning exercise.', 'Stand', ['Stands', 'Standing', 'Stood'], '🤸'],
  ['How often do you do karate?', 'Twice a week.', ['Two days ago.', 'For two hours.', 'At the gym.'], '🥋'],
  ['Which sport needs a racket?', 'tennis', ['swimming', 'running', 'boxing'], '🎾'],
  ['They ___ at home last night. They were at the stadium.', "weren't", ["wasn't", "didn't", "aren't"], '🏟️']], 'past simple');
const ENG6_CITY = dlg4('Thành phố khắp nơi|City hopping', [
  ['This is my book. It is ___.', 'mine', ['my', 'me', 'I'], '📕'],
  ['That is her bike. It is ___.', 'hers', ['her', 'she', 'herself'], '🚲'],
  ['These are our seats. They are ___.', 'ours', ['our', 'us', 'we'], '💺'],
  ['Is this ___ umbrella?', 'your', ['yours', 'you', "you're"], '☂️'],
  ['___ city is very old and beautiful.', 'Their', ['Theirs', 'They', 'Them'], '🏰'],
  ['Which city is the capital of the United Kingdom?', 'London', ['Sydney', 'New York', 'Bangkok'], '💂'],
  ['The Eiffel Tower is a famous ___ in Paris.', 'landmark', ['continent', 'postcard', 'weather'], '🗼'],
  ["What's the weather like in Sydney in December?", "It's hot and sunny.", ["It's in Australia.", "It's a big city.", 'I like it.'], '🌞'],
  ["This camera is not mine. It's ___.", 'his', ['he', 'him', "he's"], '📷']], 'possessives');
const ENG6_FUTURE = dlg4('Nhà năm 2050|Home 2050', [
  ['In the future, robots ___ do the housework for us.', 'will', ['are', 'did', 'does'], '🤖'],
  ["My future house ___ have a garden. It will be on the ocean.", "won't", ['will', "isn't", "doesn't"], '🌊'],
  ['Will your house be in space?', "No, it won't.", ['Yes, it will.'], '🚀', {alts:['Yes, it will.'], replies:{"No, it won't.":'Maybe by the sea, then!', 'Yes, it will.':'Wow! A house among the stars!'}}],
  ["I'm not sure. We ___ live on the Moon one day.", 'might', ['will be', 'are', 'did'], '🌙'],
  ['My house will have a smart TV to ___ me send and receive emails.', 'help', ['helps', 'helping', 'helped'], '📺'],
  ['Where will your future house be?', 'It will be by the sea.', ['It is by the sea.', 'It was by the sea.', 'Yes, it will.'], '🏖️'],
  ['It ___ rain tomorrow, so take an umbrella just in case.', 'might', ['is', 'does', 'was'], '🌧️'],
  ['A ___ uses energy from the sun.', 'solar panel', ['dishwasher', 'washing machine', 'fridge'], '🔆'],
  ['What will a robot do in your house?', 'It will clean the floors and cook meals.', ['It cleaned the floors.', 'It cleans every day.', 'Yes, it will.'], '🧽']], 'will / might');
const ENG6_GREEN = dlg4('Sống xanh|Go green', [
  ['If we plant more trees, the air ___ cleaner.', 'will be', ['is being', 'was', 'be'], '🌳'],
  ['If you ___ the tap, you will save water.', 'turn off', ['will turn off', 'turned off', 'turning off'], '🚰'],
  ['If people travel by bike, there ___ less air pollution.', 'will be', ['is', 'was', 'were'], '🚲'],
  ['The three Rs are reduce, reuse and ___.', 'recycle', ['rebuild', 'return', 'repeat'], '♻️'],
  ['___ Earth goes around ___ Sun.', 'The / the', ['A / a', 'An / the', 'A / the'], '🌍'],
  ['I have ___ apple and ___ banana in my bag.', 'an / a', ['a / an', 'a / a', 'the / an'], '🍎'],
  ['What will happen if we cut down the forests?', 'Many animals will lose their homes.', ['Many animals lose their homes yesterday.', 'There are more animals.', 'Yes, we will.'], '🌲'],
  ['We should use ___ bags instead of plastic bags.', 'reusable', ['dirty', 'noisy', 'dangerous'], '🛍️'],
  ["If it ___ tomorrow, we won't go on the picnic.", 'rains', ['will rain', 'rained', 'raining'], '🌧️']], 'if');
const ENG6_ROBOT = dlg4('Phòng thí nghiệm rô-bốt|Robot lab', [
  ['My robot ___ cook, but it can\'t sing.', 'can', ["can't", 'could not', 'is'], '🤖'],
  ["When I was three, I ___ read or write.", "couldn't", ["can't", "don't", "am not"], '👶'],
  ['Could you ride a bike when you were six?', 'Yes, I could.', ["No, I couldn't."], '🚲', {alts:["No, I couldn't."], replies:{'Yes, I could.':'Well done!', "No, I couldn't.":'Lots of people learn later.'}}],
  ['Home robots can ___ the housework.', 'do', ['does', 'doing', 'did'], '🧹'],
  ['This is ___ robot in the show.', 'the smartest', ['smarter', 'the smarter', 'smart'], '🏅'],
  ['Robot A is the ___ of the three robots.', 'tallest', ['taller', 'tall', 'the taller'], '📏'],
  ['What can a doctor robot do?', 'It can help sick people.', ['It can build houses.', 'It could guard the house.', 'Yes, it can.'], '🏥'],
  ['Robots can work in factories and ___ heavy things.', 'lift', ['lifts', 'lifting', 'lifted'], '🏭'],
  ['Can robots understand our feelings now?', "No, they can't.", ["No, they don't.", "No, they aren't.", "No, they couldn't yesterday."], '💭']], 'can / could');
/* bản 187 (L0/P0/R0): tên Unit sách chỉ ở khu bố mẹ (theo thứ tự Unit) – học sinh thấy tên chủ đề của app */
const EN_REF_GS = {6:['ENG6_SCHOOL','ENG6_HOUSE','ENG6_FRIEND','ENG6_NEIGH','ENG6_WONDER','ENG6_TET','ENG6_TV','ENG6_SPORT','ENG6_CITY','ENG6_FUTURE','ENG6_GREEN','ENG6_ROBOT'], 7:['ENG7_HOBBY','ENG7_HEALTH','ENG7_COMMUNITY','ENG7_ARTS','ENG7_FOOD','ENG7_SCHOOL','ENG7_TRAFFIC','ENG7_FILM','ENG7_FEST','ENG7_ENERGY','ENG7_TRAVEL','ENG7_COUNTRY'], 8:['ENG8_LEISURE','ENG8_COUNTRY','ENG8_TEEN','ENG8_ETHNIC','ENG8_CUSTOM','ENG8_LIFE','ENG8_ENVIRON','ENG8_SHOP','ENG8_DISASTER','ENG8_COMM','ENG8_SCITECH','ENG8_PLANET']};
const ENG6_X = [ENG6_SCHOOL, ENG6_SCHOOL, ENG6_HOUSE, ENG6_HOUSE, ENG6_FRIEND, ENG6_FRIEND, ENG6_NEIGH, ENG6_NEIGH, ENG6_WONDER, ENG6_WONDER, ENG6_TET, ENG6_TET,
  ENG6_TV, ENG6_TV, ENG6_SPORT, ENG6_SPORT, ENG6_CITY, ENG6_CITY, ENG6_FUTURE, ENG6_FUTURE, ENG6_GREEN, ENG6_GREEN, ENG6_ROBOT, ENG6_ROBOT];
/* TIẾNG ANH LỚP 7 (CT 2018): sở thích (like + V-ing), sống khoẻ, hoạt động cộng đồng (quá khứ đơn), âm nhạc và nghệ thuật (so sánh: like, different from, as … as),
   đồ ăn thức uống (some, a lot of, how much / how many), thăm một ngôi trường (giới từ chỉ thời gian – nơi chốn), giao thông (it chỉ khoảng cách, should),
   phim ảnh (although, however), lễ hội (câu hỏi Yes / No), nguồn năng lượng (hiện tại tiếp diễn), đi lại trong tương lai (will, đại từ sở hữu), các nước nói tiếng Anh (mạo từ). */
const ENG7_HOBBY = dlg4('Đam mê riêng|My thing', [
  ['My sister enjoys ___ model houses.', 'making', ['make', 'makes', 'made'], '🏠'],
  ['He loves ___ horses at the weekend.', 'riding', ['ride', 'rides', 'rode'], '🐎'],
  ['I ___ gardening because I love plants.', 'like', ['likes', 'am liking', 'liking'], '🌱'],
  ['My dad ___ coins from different countries.', 'collects', ['collect', 'collecting', 'is collecting'], '💰'],
  ['Do you like collecting stamps?', 'Yes, I do.', ["No, I don't."], '📮', {alts:["No, I don't."], replies:{'Yes, I do.':'Cool! Stamps tell stories.', "No, I don't.":'OK! Everyone has a different hobby.'}}],
  ['She hates ___ up early on Sundays.', 'getting', ['get', 'gets', 'got'], '⏰'],
  ['What is your hobby?', 'My hobby is building dollhouses.', ['I am building a dollhouse now.', 'My hobby builds dollhouses.', 'Yes, it is.'], '🧸'],
  ['The sun ___ in the east.', 'rises', ['rise', 'is rising', 'rose'], '🌅'],
  ['Making models ___ you to be patient.', 'helps', ['help', 'helping', 'are helping'], '✂️']], 'like + V-ing');
const ENG7_HEALTH = dlg4('Khoẻ từ thói quen|Feel good', [
  ['Eating too much fast food is not good ___ your health.', 'for', ['to', 'with', 'at'], '🍔'],
  ['You should wash your face regularly to avoid ___.', 'acne', ['sunshine', 'vitamins', 'exercise'], '🧼'],
  ['Wear a hat and use suncream to avoid ___.', 'sunburn', ['toothache', 'homework', 'fitness'], '☀️'],
  ['I want to keep fit, ___ I exercise every day.', 'so', ['but', 'or', 'although'], '🏃'],
  ['You can walk to school, ___ you can ride a bike.', 'or', ['so', 'because', 'however'], '🚲'],
  ['Which is a simple sentence?', 'My brother plays football.', ['I was tired, so I went to bed.', 'She is ill, but she goes to school.', 'Go to bed early, or you will be tired.'], '✅'],
  ['What should I do to stay healthy?', 'You should eat more fruit and vegetables.', ['You should eat more sweets.', 'You should stay up late.', 'You should watch more TV.'], '🥗'],
  ['Vitamin A is good for your ___.', 'eyes', ['shoes', 'hair colour', 'voice'], '🥕'],
  ['He has chapped lips. He should use ___.', 'lip balm', ['eye drops', 'a hat', 'a plaster'], '💋']]);
const ENG7_COMMUNITY = dlg4('Chung tay|Lend a hand', [
  ['Last summer, we ___ books to children in the mountains.', 'donated', ['donate', 'donates', 'are donating'], '📚'],
  ['Our club ___ up the beach last Sunday.', 'cleaned', ['clean', 'cleans', 'is cleaning'], '🏖️'],
  ['They ___ 200 trees in the schoolyard last year.', 'planted', ['plant', 'plants', 'planting'], '🌳'],
  ['Did you help old people last month?', 'Yes, I did.', ["No, I didn't."], '👵', {alts:["No, I didn't."], replies:{'Yes, I did.':'That was kind of you!', "No, I didn't.":'Maybe you can help next month.'}}],
  ['We ___ litter around our school yesterday.', 'picked up', ['pick up', 'picks up', 'picking up'], '🗑️'],
  ['She ___ English to small children two years ago.', 'taught', ['teaching', 'teaches', 'teach'], '👩‍🏫'],
  ['What did your class do for the community?', 'We collected old clothes for poor children.', ['We collect old clothes every day.', 'We are collecting old clothes.', 'Yes, we did.'], '👕'],
  ['Volunteers give their time to help others ___ being paid.', 'without', ['with', 'for', 'by'], '🤝'],
  ['They ___ not go to the nursing home last week.', 'did', ['do', 'were', 'does'], '🏥']], 'past simple');
const ENG7_ARTS = dlg4('Sân khấu và giai điệu|Stage & sound', [
  ['This painting is ___ beautiful as that one.', 'as', ['like', 'than', 'from'], '🖼️'],
  ['Rock music is very different ___ folk music.', 'from', ['as', 'like', 'than'], '🎸'],
  ['Her voice sounds ___ an angel\'s.', 'like', ['as', 'from', 'than'], '🎤'],
  ['The film is not as interesting ___ the book.', 'as', ['like', 'than', 'from'], '🎬'],
  ['Water puppetry is a traditional art form of ___.', 'Viet Nam', ['Japan', 'France', 'Brazil'], '🎎'],
  ['A person who writes music is a ___.', 'composer', ['painter', 'photographer', 'puppet'], '🎼'],
  ['Who is Linh\'s favourite singer?', 'She likes Mai Anh best.', ['She likes pop music.', 'She can sing well.', 'Yes, she does.'], '🎤👩'],
  ['My taste in music is the same ___ yours.', 'as', ['like', 'from', 'than'], '🎧'],
  ['An art ___ is a place where people show paintings.', 'gallery', ['stadium', 'canteen', 'factory'], '🎨']], 'comparisons');
const ENG7_FOOD = dlg4('Hôm nay ăn gì|What\'s cooking?', [
  ['How ___ milk do you need for the pancakes?', 'much', ['many', 'lot', 'any'], '🥛'],
  ['How ___ eggs are there in the fridge?', 'many', ['much', 'lot of', 'any'], '🥚'],
  ['There is ___ butter in the fridge.', 'some', ['a', 'many', 'any of'], '🍞'],
  ['We don\'t have ___ onions left.', 'any', ['some', 'much', 'a'], '🛒'],
  ['Vietnamese people eat ___ rice.', 'a lot of', ['a lot', 'many', 'any'], '🍚'],
  ['How much is a bowl of pho?', 'It\'s 40,000 dong.', ['It\'s beef noodle soup.', 'I\'d like two bowls.', 'Yes, it is.'], '🍜'],
  ['What would Nam like to drink?', 'He\'d like some orange juice, please.', ['He likes oranges.', 'He\'d like a bowl of noodles.', 'Yes, please.'], '🍹👦'],
  ['Pho is a kind of noodle ___.', 'soup', ['juice', 'cake', 'salad dressing'], '🥢'],
  ['Could I have a ___ of mineral water, please?', 'bottle', ['bowl', 'slice', 'bar'], '💧']], 'quantities');
const ENG7_SCHOOL = dlg4('Ghé trường bạn|School swap', [
  ['Our school year starts ___ September.', 'in', ['on', 'at', 'to'], '🍂'],
  ['The meeting is ___ Monday morning.', 'on', ['in', 'at', 'for'], '📅'],
  ['Classes begin ___ seven o\'clock.', 'at', ['in', 'on', 'of'], '🕖'],
  ['The Temple of Literature is ___ Ha Noi.', 'in', ['on', 'at', 'to'], '🏯'],
  ['Sunflower lower secondary school is ___ 25 Lake Street.', 'at', ['in', 'on', 'for'], '🏫'],
  ['Students do experiments in the science ___.', 'laboratory', ['playground', 'canteen', 'car park'], '🔬'],
  ['Is your school a public school?', 'Yes, it is.', ["No, it isn't."], '🎓', {alts:["No, it isn't."], replies:{'Yes, it is.':'OK, thanks!', "No, it isn't.":'OK, a private school then.'}}],
  ['Students have to pass an ___ exam to get into a gifted school.', 'entrance', ['exit', 'easy', 'evening'], '📝'],
  ['We have a school trip ___ the weekend.', 'at', ['in', 'of', 'to'], '🚌']], 'prepositions');
const ENG7_TRAFFIC = dlg4('Đường phố an toàn|Street smart', [
  ['How far is it from your house to school?', 'It\'s about two kilometres.', ['It\'s about two hours.', 'It\'s by bike.', 'It\'s on Le Loi Street.'], '📏'],
  ['___ is about 300 metres from my house to the bus stop.', 'It', ['There', 'This', 'That'], '🚏'],
  ['You ___ wear a helmet when you ride a bike.', 'should', ['shouldn\'t', 'mustn\'t', 'can\'t'], '⛑️'],
  ['You ___ cross the road when the traffic light is red.', 'shouldn\'t', ['should', 'must', 'can'], '🚦'],
  ['How do you go to school?', 'I go by bike.', ['It\'s two kilometres.', 'I go at seven.', 'I go with bike.'], '🚲'],
  ['A place where people wait for a bus is a bus ___.', 'stop', ['lane', 'light', 'jam'], '🚌'],
  ['There is always a traffic ___ here at rush hour.', 'jam', ['sign', 'rule', 'light'], '🚗'],
  ['This sign means you ___ park here.', 'can\'t', ['should', 'must', 'have to'], '🚫'],
  ['Passengers must fasten their ___ in a car.', 'seat belts', ['helmets', 'tickets', 'pavements'], '💺']], 'it for distance, should');
const ENG7_FILM = dlg4('Mê phim|Movie night', [
  ['___ the film was long, I enjoyed it.', 'Although', ['However', 'Because', 'So'], '🎬'],
  ['The film was boring. ___, we watched it to the end.', 'However', ['Although', 'Because', 'So'], '😴'],
  ['___ he was tired, he finished his homework.', 'Though', ['However', 'But', 'So'], '📖'],
  ['A film that makes you laugh is a ___.', 'comedy', ['horror film', 'documentary', 'war film'], '😂'],
  ['A film about real events and facts is a ___.', 'documentary', ['cartoon', 'fantasy', 'comedy'], '🎥'],
  ['What kind of film is it?', 'It\'s a science fiction film.', ['It\'s at eight o\'clock.', 'It stars a famous actor.', 'It\'s at the cinema.'], '👽'],
  ['The film was so ___ that I couldn\'t sleep that night.', 'frightening', ['frightened', 'boring', 'funny'], '👻'],
  ['I was ___ by the ending of the film.', 'surprised', ['surprising', 'surprise', 'surprises'], '😲'],
  ['Who stars in the film?', 'It stars Ben Carter.', ['It\'s a comedy.', 'It\'s about a dog.', 'It\'s very moving.'], '⭐']], 'although, however');
const ENG7_FEST = dlg4('Lễ hội bốn phương|Festival hop', [
  ['___ people in Brazil celebrate Carnival?', 'Do', ['Does', 'Are', 'Is'], '🎭'],
  ['___ the Mid-Autumn Festival in September or October?', 'Is', ['Does', 'Do', 'Are'], '🥮'],
  ['___ she go to the Tulip Festival last year?', 'Did', ['Does', 'Was', 'Is'], '🌷'],
  ['Can you make a pumpkin lantern?', 'Yes, I can.', ["No, I can't."], '🎃', {alts:["No, I can't."], replies:{'Yes, I can.':'Great! Show me one day.', "No, I can't.":'It is easy to learn.'}}],
  ['Will you join the festival next week?', 'No, I won\'t.', ['Yes, I will.'], '🎉', {alts:['Yes, I will.'], replies:{'No, I won\'t.':'Maybe next year!', 'Yes, I will.':'See you there!'}}],
  ['At Thanksgiving, families in the USA often eat ___.', 'turkey', ['banh chung', 'sushi', 'mooncakes'], '🦃'],
  ['People watch a fireworks ___ on New Year\'s Eve.', 'display', ['costume', 'feast', 'candle'], '🎆'],
  ['___ they wearing costumes in the parade now?', 'Are', ['Do', 'Did', 'Does'], '👗'],
  ['At Easter, children look for chocolate ___.', 'eggs', ['turkeys', 'lanterns', 'tulips'], '🥚']], 'Yes / No questions');
const ENG7_ENERGY = dlg4('Năng lượng quanh ta|Power up', [
  ['Look! They ___ solar panels on the roof.', 'are putting', ['put', 'puts', 'putting'], '🔆'],
  ['We ___ a project on energy sources at the moment.', 'are doing', ['do', 'does', 'did'], '📊'],
  ['She ___ the lights now to save electricity.', 'is turning off', ['turns off', 'turn off', 'turned off'], '💡'],
  ['Which is a renewable source of energy?', 'wind', ['coal', 'oil', 'natural gas'], '🌬️'],
  ['Which is a non-renewable source of energy?', 'coal', ['the sun', 'wind', 'water'], '⛏️'],
  ['Solar energy comes from the ___.', 'sun', ['wind', 'water', 'coal'], '☀️'],
  ['Hydro energy comes from ___.', 'water', ['wind', 'the sun', 'oil'], '💧'],
  ['What are you doing?', 'I\'m learning about wind energy.', ['I learn about wind energy every day.', 'I learned about it.', 'Yes, I am.'], '📘'],
  ['We should ___ energy by turning off the fan when we leave.', 'save', ['waste', 'burn', 'lose'], '🔌']], 'present continuous');
const ENG7_TRAVEL = dlg4('Đi lại tương lai|Future rides', [
  ['In the future, people ___ travel in driverless cars.', 'will', ['are', 'did', 'does'], '🚗'],
  ['We ___ use petrol cars in 2060. We will use solar cars.', 'won\'t', ['will', 'aren\'t', 'didn\'t'], '⛽'],
  ['Will flying cars be popular?', 'Yes, they will.', ['Yes, they do.', 'Yes, they are.', 'Yes, it will be.'], '🚁'],
  ['This is my bike and that one is ___.', 'yours', ['your', 'you', 'you\'re'], '🚲'],
  ['Our car runs on petrol, but ___ runs on electricity.', 'theirs', ['their', 'them', 'they'], '🔋'],
  ['A ___ train is very fast and comfortable.', 'bullet', ['slow', 'paper', 'wooden'], '🚄'],
  ['How will students go to school in the future?', 'They will go by solar-powered bus.', ['They go by bus.', 'They went by bus.', 'Yes, they will.'], '🚌'],
  ['Her skateboard is black. ___ is blue.', 'Mine', ['My', 'Me', 'I'], '🛹'],
  ['Electric cars are ___ because they don\'t pollute the air.', 'eco-friendly', ['noisy', 'dangerous', 'expensive to pollute'], '🌿']], 'will, possessive pronouns');
const ENG7_COUNTRY = dlg4('Những nơi nói tiếng Anh|English around the world', [
  ['___ USA is a big country.', 'The', ['A', 'An', 'Some'], '🗽'],
  ['Canberra is ___ capital of Australia.', 'the', ['a', 'an', 'some'], '🦘'],
  ['New Zealand is ___ island country.', 'an', ['a', 'the same', 'some'], '🥝'],
  ['She wants to be ___ tour guide.', 'a', ['an', 'the same', 'any'], '🧭'],
  ['___ Amazon is the largest river in the world by volume.', 'The', ['A', 'An', 'Some'], '🌊'],
  ['Which country is an English-speaking country?', 'Australia', ['Japan', 'Brazil', 'France'], '🌏'],
  ['What is the capital of the United Kingdom?', 'London', ['Sydney', 'Ottawa', 'Washington D.C.'], '💂'],
  ['The kilt is the traditional clothing of men in ___.', 'Scotland', ['Canada', 'Australia', 'the USA'], '🏴'],
  ['The maple leaf is the symbol of ___.', 'Canada', ['New Zealand', 'England', 'the USA'], '🍁']], 'articles');
const ENG7_X = [ENG7_HOBBY, ENG7_HOBBY, ENG7_HEALTH, ENG7_HEALTH, ENG7_COMMUNITY, ENG7_COMMUNITY, ENG7_ARTS, ENG7_ARTS, ENG7_FOOD, ENG7_FOOD, ENG7_SCHOOL, ENG7_SCHOOL,
  ENG7_TRAFFIC, ENG7_TRAFFIC, ENG7_FILM, ENG7_FILM, ENG7_FEST, ENG7_FEST, ENG7_ENERGY, ENG7_ENERGY, ENG7_TRAVEL, ENG7_TRAVEL, ENG7_COUNTRY, ENG7_COUNTRY];
/* TIẾNG ANH LỚP 8 (CT 2018): thời gian rảnh (động từ chỉ sự yêu thích + V-ing / to V), cuộc sống ở nông thôn (so sánh hơn của trạng từ), thanh thiếu niên (câu đơn, câu ghép),
   các dân tộc Việt Nam (câu hỏi, danh từ đếm được – không đếm được), phong tục và truyền thống (mạo từ), lối sống (tương lai đơn, câu điều kiện loại 1),
   bảo vệ môi trường (mệnh đề trạng ngữ chỉ thời gian), mua sắm (trạng từ tần suất, hiện tại đơn chỉ tương lai), thiên tai (quá khứ tiếp diễn),
   giao tiếp trong tương lai (giới từ, đại từ sở hữu), khoa học và công nghệ (câu tường thuật), sự sống trên hành tinh khác (câu hỏi tường thuật). */
const ENG8_LEISURE = dlg4('Giờ rảnh của mình|My free time', [
  ['My brother is fond of ___ puzzles.', 'doing', ['do', 'does', 'did'], '🧩'],
  ['She is keen ___ knitting scarves.', 'on', ['in', 'at', 'of'], '🧶'],
  ['I\'m not interested ___ computer games.', 'in', ['on', 'at', 'with'], '🎮'],
  ['Mai is crazy ___ pop music.', 'about', ['on', 'in', 'at'], '🎧'],
  ['They detest ___ up early at the weekend.', 'getting', ['get', 'gets', 'got'], '⏰'],
  ['He prefers ___ books to watching TV.', 'reading', ['read', 'reads', 'to read'], '📚'],
  ['What do you do in your leisure time?', 'I usually go cycling with my friends.', ['I am a student.', 'I went cycling yesterday.', 'Yes, I do.'], '🚴'],
  ['My dad enjoys ___ DIY at weekends.', 'doing', ['do', 'to doing', 'does'], '🔨'],
  ['We love ___ out with our friends.', 'hanging', ['hang', 'hangs', 'hung'], '👫'],
  ['Do you fancy ___ to the cinema tonight?', 'going', ['go', 'goes', 'went'], '🎬']], 'verbs of liking');
const ENG8_COUNTRY = dlg4('Mấy ngày về quê|Village days', [
  ['A horse can run ___ than a buffalo.', 'faster', ['fast', 'fastest', 'quickly'], '🐎'],
  ['People in the countryside live ___ than people in the city.', 'more simply', ['simpler', 'simply', 'most simply'], '🏡'],
  ['Mai speaks English ___ than her brother.', 'better', ['well', 'more', 'best'], '🗣️'],
  ['Farmers get up ___ than office workers.', 'earlier', ['early', 'earliest', 'the earliest'], '🌅'],
  ['The combine harvester works ___ than people do.', 'more quickly', ['quickly', 'most quickly', 'quick'], '🚜'],
  ['My grandfather drives ___ than my father.', 'more carefully', ['carefully', 'more careful', 'most careful'], '🚗'],
  ['What do farmers do at harvest time?', 'They harvest the rice and dry it.', ['They go to the supermarket.', 'They are harvesting now.', 'Yes, they do.'], '🌾'],
  ['The children helped their parents ___ the buffaloes.', 'herd', ['fly', 'catch', 'read'], '🐃'],
  ['The air in the village is ___ than in the city.', 'fresher', ['more fresh', 'freshest', 'freshly'], '🍃'],
  ['It rained ___ this year than last year.', 'more heavily', ['heavier', 'more heavy', 'most heavy'], '🌧️']], 'comparative adverbs');
const ENG8_TEEN = dlg4('Tuổi mười ba|Being thirteen', [
  ['I wanted to join the club, ___ I was too busy.', 'but', ['so', 'or', 'because'], '🙋'],
  ['She felt stressed, ___ she talked to her teacher.', 'so', ['but', 'or', 'although'], '😟'],
  ['You can post a photo, ___ you can send a message.', 'or', ['so', 'but', 'because'], '📱'],
  ['He likes chess, ___ he joined the chess club.', 'so', ['but', 'or', 'however'], '♟️'],
  ['Mai is shy; ___, she has a lot of friends.', 'however', ['therefore', 'otherwise', 'so'], '😊'],
  ['Bring a raincoat; ___, you will get wet.', 'otherwise', ['however', 'therefore', 'and'], '📝'],
  ['Tom was ill; ___, he stayed at home.', 'therefore', ['however', 'otherwise', 'but'], '🤒'],
  ['What should you do when someone bullies you online?', 'Tell a trusted adult.', ['Bully them back.', 'Keep it secret.', 'Share your password.'], '🛡️'],
  ['Teens sometimes feel ___ from their parents and friends.', 'pressure', ['pressing', 'pressed', 'press'], '😥'],
  ['Which is a simple sentence?', 'Minh plays the guitar well.', ['Minh plays the guitar, and Lan sings.', 'Minh plays the guitar, but he can\'t sing.', 'Minh sings, so we listen.'], '🎸']], 'simple and compound sentences');
const ENG8_ETHNIC = dlg4('Năm mươi tư sắc màu|Many peoples, one land', [
  ['___ ethnic groups are there in Viet Nam? — Fifty-four.', 'How many', ['How much', 'How often', 'How far'], '🇻🇳'],
  ['___ do the Tay people live? — Mostly in the northern mountains.', 'Where', ['When', 'Who', 'What'], '⛰️'],
  ['___ is a stilt house made of? — Wood and bamboo.', 'What', ['Where', 'Who', 'When'], '🏠'],
  ['___ group has the largest population? — The Kinh.', 'Which', ['Where', 'When', 'How'], '👪'],
  ['How ___ rice do they grow on the terraced fields?', 'much', ['many', 'few', 'a few'], '🌾'],
  ['How ___ festivals do the Hmong have every year?', 'many', ['much', 'little', 'a little'], '🎉'],
  ['Which noun is uncountable?', 'information', ['costume', 'village', 'festival'], '📖'],
  ['Do the Thai people live in stilt houses?', 'Yes, they do.', ['Yes, they are.', 'Yes, they have.', 'Yes, they did.'], '🏡'],
  ['A ___ house is the largest house in a Bahnar village.', 'communal', ['common', 'community', 'commune'], '🏘️'],
  ['Women in the village ___ beautiful cloth by hand.', 'weave', ['cook', 'plant', 'drive'], '🧵']], 'questions, nouns');
const ENG8_CUSTOM = dlg4('Nếp nhà mình|Family customs', [
  ['We have ___ tradition of visiting our grandparents at Tet.', 'a', ['an', '(no article)', 'these'], '👵'],
  ['It is ___ old custom in my family.', 'an', ['a', '(no article)', 'these'], '🏮'],
  ['___ Moon looks bright and round at the Mid-Autumn Festival.', 'The', ['A', 'An', 'Some'], '🌕'],
  ['Children get ___ lucky money at Tet.', '(no article)', ['a', 'an', 'many'], '🧧'],
  ['My mother is ___ engineer.', 'an', ['a', 'some', '(no article)'], '👩‍🔧'],
  ['People offer food to their ancestors to show ___.', 'respect', ['respectful', 'respected', 'respecting'], '🙏'],
  ['What do Vietnamese people often do before Tet?', 'They clean and decorate their houses.', ['They break things for luck.', 'They sweep the floor on the first day.', 'They go to school.'], '🧹'],
  ['In Viet Nam, you should use ___ hands to pass things to older people.', 'both', ['none', 'either', 'neither'], '🤲'],
  ['We should ___ the customs of the places we visit.', 'respect', ['break', 'forget', 'laugh at'], '🌏'],
  ['___ Kinh are the largest ethnic group in Viet Nam.', 'The', ['A', 'An', 'Much'], '🇻🇳']], 'articles');
const ENG8_LIFE = dlg4('Mỗi nơi một nếp sống|Ways of living', [
  ['If it ___ tomorrow, we will stay at home.', 'rains', ['will rain', 'rained', 'rain'], '🌧️'],
  ['If you eat more vegetables, you ___ healthier.', 'will feel', ['feel', 'felt', 'feeling'], '🥦'],
  ['Unless you hurry, you ___ the bus.', 'will miss', ['miss', 'missed', 'won\'t miss'], '🚌'],
  ['I think people ___ more online lessons in the future.', 'will have', ['have', 'had', 'having'], '💻'],
  ['If she ___ hard, she will finish the project on time.', 'studies', ['will study', 'studied', 'study'], '📖'],
  ['We ___ late if we don\'t leave now.', 'will be', ['are', 'were', 'be'], '⏰'],
  ['In some countries people greet each other by ___.', 'bowing', ['bow', 'bows', 'bowed'], '🙇'],
  ['Will you come to my party on Sunday?', 'Yes, I will.', ['Sorry, I can\'t.', 'Yes, I do.', 'Yes, I am.'], '🎂', {alts:['Sorry, I can\'t.'], replies:{'Yes, I will.':'Great! See you on Sunday.', 'Sorry, I can\'t.':'That\'s OK. Maybe next time!'}}],
  ['If you don\'t sleep enough, you ___ tired.', 'will be', ['are being', 'were', 'be'], '😴'],
  ['Many people in the city have a busy ___.', 'lifestyle', ['lifetime', 'lifeboat', 'lifeguard'], '🏙️']], 'will, first conditional');
const ENG8_ENVIRON = dlg4('Giữ xanh khu phố|Keep it green', [
  ['Turn off the lights ___ you leave the room.', 'before', ['until', 'while', 'so'], '💡'],
  ['I will call you ___ I arrive.', 'as soon as', ['until', 'while', 'so that'], '📞'],
  ['We waited ___ the rain stopped.', 'until', ['as soon as', 'while', 'before that'], '☔'],
  ['___ I was walking in the park, I saw a lot of rubbish.', 'While', ['Until', 'As soon as', 'So'], '🚮'],
  ['After we ___ the beach, it looked much nicer.', 'cleaned', ['clean', 'will clean', 'are cleaning'], '🏖️'],
  ['Cutting down trees destroys the ___ of many animals.', 'habitats', ['habits', 'holidays', 'hobbies'], '🌳'],
  ['We should ___ single-use plastic bags.', 'avoid', ['enjoy', 'collect more', 'throw away more'], '🛍️'],
  ['Many ___ species need our protection.', 'endangered', ['dangerous', 'danger', 'endanger'], '🐼'],
  ['What can we do to save energy?', 'Turn off devices when we don\'t use them.', ['Leave the TV on all night.', 'Open the fridge all day.', 'Use more plastic.'], '🔌'],
  ['When I ___ home, I will water the plants.', 'get', ['will get', 'got', 'getting'], '🌱']], 'time clauses');
const ENG8_SHOP = dlg4('Đi chợ, đi siêu thị|Out shopping', [
  ['My mother ___ goes to the open-air market in the morning.', 'usually', ['usual', 'is usually', 'use'], '🧺'],
  ['The supermarket ___ at 8 a.m. every day.', 'opens', ['open', 'is opening', 'opened'], '🏪'],
  ['The sale ___ next Friday.', 'starts', ['start', 'started', 'starting'], '🏷️'],
  ['How often do you go shopping?', 'Once a week.', ['For a week.', 'Last week.', 'In a week ago.'], '🛒'],
  ['She ___ buys things online because she likes touching them first.', 'never', ['always', 'ever', 'every day'], '📦'],
  ['You can ___ at an open-air market to get a lower price.', 'bargain', ['borrow', 'bake', 'break'], '💬'],
  ['How much is this T-shirt?', 'It\'s 120,000 dong.', ['It\'s blue.', 'It\'s size M.', 'It\'s mine.'], '👕'],
  ['A ___ store is small and usually open all day and night.', 'convenience', ['convenient', 'conveniently', 'inconvenient'], '🏬'],
  ['The bus to the shopping centre ___ at 9.15.', 'leaves', ['leave', 'leaving', 'is leave'], '🚌'],
  ['Shopaholics are people who are ___ to shopping.', 'addicted', ['afraid', 'allergic', 'angry'], '🛍️']], 'adverbs of frequency, timetables');
const ENG8_DISASTER = dlg4('Khi thiên tai đến|When nature gets wild', [
  ['We ___ dinner when the earthquake happened.', 'were having', ['had', 'are having', 'have'], '🍽️'],
  ['What were you doing at 8 p.m. yesterday?', 'I was watching the news.', ['I watch the news.', 'I am watching the news.', 'I will watch the news.'], '📺'],
  ['While she ___, the storm hit the village.', 'was sleeping', ['sleeps', 'is sleeping', 'has slept'], '🌀'],
  ['They ___ football when it started to rain heavily.', 'were playing', ['play', 'are playing', 'played'], '⚽'],
  ['A ___ is a very strong wind that moves in a circle.', 'tornado', ['flood', 'drought', 'landslide'], '🌪️'],
  ['A long period without rain is called a ___.', 'drought', ['flood', 'storm', 'tsunami'], '☀️'],
  ['The flood ___ many houses and roads.', 'destroyed', ['built', 'painted', 'visited'], '🌊'],
  ['What should you do during an earthquake?', 'Hide under a strong table.', ['Run to the window.', 'Use the lift.', 'Stand next to tall shelves.'], '🏚️'],
  ['Rescue workers ___ for victims all night.', 'were searching', ['are searching', 'search', 'searches'], '🚑'],
  ['Was it raining when Nam left home?', 'Yes, it was.', ['Yes, it did.', 'Yes, it is.', 'Yes, it does.'], '🌧️']], 'past continuous');
const ENG8_COMM = dlg4('Liên lạc mai sau|Talking tomorrow', [
  ['We will have a video call ___ 8 p.m.', 'at', ['in', 'on', 'for'], '🎥'],
  ['The meeting is ___ Monday morning.', 'on', ['in', 'at', 'by'], '📅'],
  ['People will use holograms to communicate ___ 2050.', 'in', ['on', 'at', 'to'], '🔮'],
  ['This tablet is not mine. It is ___.', 'hers', ['her', 'she', 'herself'], '📱'],
  ['Is this phone ___? — Yes, it is.', 'yours', ['your', 'you', 'yourself'], '☎️'],
  ['Our classroom is big, but ___ is bigger.', 'theirs', ['their', 'them', 'they'], '🏫'],
  ['She sent me a text ___ of calling me.', 'instead', ['because', 'in front', 'out'], '💬'],
  ['An emoji is a small ___ that shows a feeling.', 'picture', ['letter', 'sound', 'call'], '😀'],
  ['What will people use to talk across languages in the future?', 'Translation machines.', ['Carrier pigeons.', 'Smoke signals.', 'Paper letters only.'], '🌐'],
  ['The webcam is ___ top of the computer screen.', 'on', ['in', 'at', 'under'], '💻']], 'prepositions, possessives');
const ENG8_SCITECH = dlg4('Phòng thí nghiệm nhỏ|Little lab', [
  ['"I am tired." → He said that he ___ tired.', 'was', ['be', 'am', 'were'], '😪'],
  ['"We will build a robot." → They said they ___ build a robot.', 'would', ['will', 'can', 'are'], '🤖'],
  ['"I like science." → Lan said she ___ science.', 'liked', ['like', 'likes', 'is liking'], '🔬'],
  ['"I can fix it." → Tom said he ___ fix it.', 'could', ['can', 'will', 'may'], '🔧'],
  ['"I\'m working here today." → She said she was working ___ that day.', 'there', ['here', 'this', 'now'], '🏢'],
  ['"We are doing an experiment now." → They said they were doing an experiment ___.', 'then', ['now', 'today', 'tomorrow'], '⚗️'],
  ['Thomas Edison ___ the light bulb.', 'invented', ['discovered', 'explored', 'found out'], '💡', {real:'1847–1931'}],
  ['Marie Curie ___ radium.', 'discovered', ['invented', 'made up', 'built'], '🧪', {real:'1867–1934'}],
  ['Face ___ lets you unlock a phone with your face.', 'recognition', ['recognise', 'recognised', 'recognising'], '🙂'],
  ['"I will come tomorrow." → He said he would come ___.', 'the next day', ['tomorrow', 'yesterday', 'the day before'], '📆']], 'reported speech');
const ENG8_PLANET = dlg4('Ngoài Trái Đất|Beyond Earth', [
  ['"Where do you live?" → He asked me where I ___.', 'lived', ['live', 'do live', 'did I live'], '🏠'],
  ['"Is Mars hot?" → She asked ___ Mars was hot.', 'if', ['that', 'what', 'did'], '🔴'],
  ['"What are you doing?" → He asked me what I ___ doing.', 'was', ['am', 'is', 'are'], '👩‍🚀'],
  ['"Can you see Venus?" → She asked me if I ___ see Venus.', 'could', ['can', 'will', 'may'], '🔭'],
  ['Which planet is the closest to the Sun?', 'Mercury', ['Venus', 'Mars', 'Jupiter'], '☀️'],
  ['Which is the largest planet in our solar system?', 'Jupiter', ['Saturn', 'Earth', 'Neptune'], '🌌'],
  ['Mars is also called the ___ Planet.', 'Red', ['Blue', 'Green', 'White'], '🚀'],
  ['A creature from another planet is called an ___.', 'alien', ['astronaut', 'animal', 'author'], '👽'],
  ['"Do you believe in UFOs?" → He asked me whether I ___ in UFOs.', 'believed', ['believe', 'do believe', 'am believing'], '🛸'],
  ['"When will the spaceship land?" → They asked when the spaceship ___ land.', 'would', ['will', 'does', 'is'], '🌍']], 'reported questions');
const ENG8_X = [ENG8_LEISURE, ENG8_LEISURE, ENG8_COUNTRY, ENG8_COUNTRY, ENG8_TEEN, ENG8_TEEN, ENG8_ETHNIC, ENG8_ETHNIC, ENG8_CUSTOM, ENG8_CUSTOM, ENG8_LIFE, ENG8_LIFE,
  ENG8_ENVIRON, ENG8_ENVIRON, ENG8_SHOP, ENG8_SHOP, ENG8_DISASTER, ENG8_DISASTER, ENG8_COMM, ENG8_COMM, ENG8_SCITECH, ENG8_SCITECH, ENG8_PLANET, ENG8_PLANET];
/* TIẾNG ANH LỚP 9 (CT 2018): cộng đồng địa phương (từ để hỏi + to V, cụm động từ), cuộc sống thành thị (so sánh kép), sống khoẻ tuổi thiếu niên (động từ khuyết thiếu trong câu điều kiện loại 1),
   nhớ về quá khứ (quá khứ tiếp diễn, wish + quá khứ đơn), trải nghiệm (hiện tại hoàn thành), lối sống Việt xưa và nay (to V / V-ing), kì quan thiên nhiên (câu hỏi Yes / No tường thuật),
   du lịch (đại từ quan hệ), các biến thể tiếng Anh (mệnh đề quan hệ xác định), hành tinh Trái Đất (mệnh đề quan hệ không xác định), thiết bị điện tử (suggest / advise / recommend),
   lựa chọn nghề nghiệp (mệnh đề chỉ sự nhượng bộ, kết quả, lí do). */
const ENG9_COMMUNITY = dlg4('Phố phường quanh mình|Around my neighbourhood', [
  ['I don\'t know ___ to get to the craft village.', 'how', ['what', 'who', 'which'], '🗺️'],
  ['Can you tell me ___ to buy tickets? — At the front gate.', 'where', ['what', 'who', 'why'], '🎫'],
  ['She wondered ___ to wear to the festival.', 'what', ['how', 'where', 'who'], '👗'],
  ['We haven\'t decided ___ to leave. — Maybe at six.', 'when', ['who', 'what', 'which'], '🕕'],
  ['My grandfather ___ this workshop in 1990 and still runs it.', 'set up', ['set off', 'gave up', 'got up'], '🏭'],
  ['Young people should ___ the traditional craft to younger generations.', 'pass down', ['pass away', 'cut down', 'turn down'], '🏺'],
  ['I ___ well with all my neighbours.', 'get on', ['get up', 'get off', 'get over'], '🏘️'],
  ['Bat Trang is famous for its ___.', 'pottery', ['poetry', 'poverty', 'property'], '⚱️'],
  ['An ___ is a skilled person who makes things by hand.', 'artisan', ['artist', 'actor', 'athlete'], '👩‍🎨'],
  ['Who collects the rubbish in your neighbourhood?', 'The garbage collectors.', ['The firefighters.', 'The police officers.', 'The delivery people.'], '🚛'],
  ['He asked me who ___ for help.', 'to ask', ['ask', 'asking', 'asked'], '🙋']], 'question word + to-infinitive');
const ENG9_CITY = dlg4('Nhịp sống thành phố|City rhythms', [
  ['The ___ the city is, the more crowded it becomes.', 'bigger', ['big', 'biggest', 'more big'], '🏙️'],
  ['The more cars there are, the ___ the air gets.', 'dirtier', ['dirty', 'dirtiest', 'more dirty'], '🚗'],
  ['The ___ you study, the better your results will be.', 'harder', ['hard', 'hardest', 'more hard'], '📚'],
  ['The more modern the city is, the ___ expensive life becomes.', 'more', ['most', 'much', 'many'], '💸'],
  ['The older he gets, the ___ he becomes.', 'wiser', ['wise', 'wisest', 'more wise'], '👴'],
  ['Traffic ___ is a big problem during rush hour.', 'congestion', ['condition', 'connection', 'collection'], '🚦'],
  ['The sky train is a fast and ___ means of transport.', 'convenient', ['convenience', 'conveniently', 'inconvenience'], '🚈'],
  ['We need to ___ noise pollution in the city centre.', 'cut down on', ['cut off', 'cut up', 'cut out'], '🔇'],
  ['What do you like about city life?', 'There are lots of things to do.', ['It is in the north.', 'Yes, I do.', 'It likes me.'], '🎡'],
  ['A city with tall buildings and busy streets is called a concrete ___.', 'jungle', ['garden', 'river', 'desert'], '🏢'],
  ['The ___ you leave, the sooner you will arrive.', 'earlier', ['early', 'earliest', 'more early'], '⏰']], 'double comparatives');
const ENG9_HEALTH = dlg4('Khoẻ ở tuổi mười bốn|Feeling good at 14', [
  ['If you want to stay healthy, you ___ exercise regularly.', 'should', ['shouldn\'t', 'mustn\'t', 'can\'t'], '🏃'],
  ['If you have a headache, you ___ take a rest.', 'can', ['can\'t', 'mustn\'t', 'needn\'t'], '🤕'],
  ['If you feel stressed, you ___ talk to someone you trust.', 'should', ['mustn\'t', 'shouldn\'t', 'can\'t'], '💬'],
  ['If you want to run a marathon, you ___ train regularly.', 'must', ['mustn\'t', 'can\'t', 'may not'], '📝'],
  ['If she finishes early, she ___ join us at the gym.', 'may', ['must', 'can\'t', 'needn\'t'], '🏋️'],
  ['You should make a ___ to manage your time.', 'schedule', ['scholar', 'school', 'scheme of'], '📅'],
  ['Good ___ health is as important as physical health.', 'mental', ['metal', 'medal', 'mention'], '🧠'],
  ['How can teens reduce stress?', 'By sleeping enough and doing exercise.', ['By staying up late.', 'By skipping breakfast.', 'By playing games all night.'], '😌'],
  ['Try to ___ distractions when you study.', 'minimise', ['maximise', 'memorise', 'modernise'], '📵'],
  ['If you don\'t wear a helmet, you ___ get hurt.', 'might', ['mustn\'t', 'shouldn\'t', 'needn\'t'], '⛑️'],
  ['A balanced ___ includes vegetables, fruit, protein and grains.', 'diet', ['date', 'debt', 'dust'], '🥗']], 'modals in conditionals');
const ENG9_PAST = dlg4('Ngày xưa bà kể|Grandma remembers', [
  ['I wish I ___ a time machine.', 'had', ['have', 'has', 'am having'], '⏳'],
  ['She wishes she ___ visit the old capital.', 'could', ['can', 'will', 'may'], '🏯'],
  ['I wish it ___ raining now.', 'weren\'t', ['isn\'t', 'won\'t be', 'doesn\'t'], '🌧️'],
  ['At 8 p.m. yesterday, we ___ about our family history.', 'were talking', ['are talking', 'talk', 'have talked'], '👨‍👩‍👧'],
  ['While my grandmother ___ the story, we listened quietly.', 'was telling', ['tells', 'is telling', 'has told'], '👵'],
  ['He wishes he ___ more about his ancestors.', 'knew', ['knows', 'know', 'is knowing'], '📜'],
  ['The temple is a place where people ___ their ancestors.', 'worship', ['workshop', 'warship', 'wash up'], '⛩️'],
  ['We should ___ our cultural heritage.', 'preserve', ['prevent', 'pretend', 'prefer'], '🏛️'],
  ['People have ___ this tradition for hundreds of years.', 'kept', ['keep', 'keeping', 'keeps'], '🎎'],
  ['What were you doing when I called?', 'I was doing my homework.', ['I do my homework.', 'I have done my homework.', 'I am doing my homework.'], '📞'],
  ['The old ___ shows how people lived in the past.', 'monument', ['moment', 'movement', 'mountain'], '🗿']], 'past continuous, wish');
const ENG9_EXP = dlg4('Những lần đầu tiên|First times', [
  ['Have you ever ___ a horse?', 'ridden', ['ride', 'rode', 'riding'], '🐎'],
  ['I ___ never ___ snow in my life.', 'have / seen', ['have / saw', 'has / seen', 'did / seen'], '❄️'],
  ['She has ___ finished her project.', 'just', ['yet', 'ever', 'ago'], '✅'],
  ['We haven\'t visited the museum ___.', 'yet', ['just', 'already', 'ever'], '🏛️'],
  ['He has lived here ___ 2015.', 'since', ['for', 'in', 'from'], '🏠'],
  ['They have known each other ___ ten years.', 'for', ['since', 'in', 'ago'], '🤝'],
  ['This is the first time I ___ on a plane.', 'have flown', ['fly', 'flew', 'am flying'], '✈️'],
  ['Have you ever tried scuba diving?', 'No, I haven\'t.', ['Yes, I have.', 'No, I didn\'t.', 'No, I don\'t.'], '🏊', {alts:['Yes, I have.'], replies:{'No, I haven\'t.':'Maybe one day!', 'Yes, I have.':'Wow! What did you see?'}}],
  ['The trip was an ___ experience. I will never forget it.', 'unforgettable', ['unforgettably', 'forget', 'forgetful'], '🏕️'],
  ['I ___ to Hue twice.', 'have been', ['have gone to', 'was being', 'am'], '🚆'],
  ['How long have you learnt English?', 'For five years.', ['Since five years.', 'Five years ago.', 'In five years.'], '🗣️']], 'present perfect');
const ENG9_THENNOW = dlg4('Xưa và nay|Then and now', [
  ['My parents decided ___ a new house.', 'to build', ['building', 'build', 'built'], '🏡'],
  ['She promised ___ me with my homework.', 'to help', ['helping', 'help', 'helped'], '🤝'],
  ['Children in the past enjoyed ___ kites in the fields.', 'flying', ['to fly', 'fly', 'flew'], '🎏'],
  ['He avoided ___ about the war.', 'talking', ['to talk', 'talk', 'talked'], '🤐'],
  ['We hope ___ our grandparents this summer.', 'to visit', ['visiting', 'visit', 'visited'], '👴'],
  ['I don\'t mind ___ in an extended family.', 'living', ['to live', 'live', 'lived'], '👨‍👩‍👧‍👦'],
  ['They want ___ more about life in the past.', 'to learn', ['learning', 'learn', 'learnt'], '📖'],
  ['A family with grandparents, parents and children living together is an ___ family.', 'extended', ['expanded', 'excited', 'expected'], '🏠'],
  ['In the past, many people travelled on ___.', 'foot', ['feet', 'a foot', 'the feet'], '🚶'],
  ['How has life changed?', 'People have more freedom of choice now.', ['Yes, it has.', 'It changes tomorrow.', 'Life is change.'], '🔄'],
  ['Young people today have more ___ to study abroad.', 'opportunities', ['opposites', 'operations', 'opinions'], '🎓']], 'to-infinitive, V-ing');
const ENG9_WONDER = dlg4('Kỳ quan đất trời|Wonders of nature', [
  ['"Is Ha Long Bay a World Heritage Site?" → He asked ___ Ha Long Bay was a World Heritage Site.', 'if', ['that', 'what', 'did'], '⛵'],
  ['"Do you like exploring caves?" → She asked me whether I ___ exploring caves.', 'liked', ['like', 'do like', 'am liking'], '🦇'],
  ['"Can we swim here?" → They asked if they ___ swim there.', 'could', ['can', 'will', 'may'], '🏊'],
  ['"Have you been to the Grand Canyon?" → He asked me if I ___ been to the Grand Canyon.', 'had', ['have', 'has', 'was'], '🏜️'],
  ['"Will you visit Phong Nha?" → She asked whether I ___ visit Phong Nha.', 'would', ['will', 'do', 'am'], '🧗'],
  ['Mount Everest is the highest ___ in the world.', 'peak', ['pick', 'pack', 'park'], '🏔️'],
  ['The Great Barrier Reef is famous for its ___.', 'coral', ['coal', 'carol', 'collar'], '🐠'],
  ['We must protect natural wonders for future ___.', 'generations', ['generators', 'generals', 'generous'], '🌏'],
  ['Son Doong is the largest ___ in the world.', 'cave', ['lake', 'desert', 'island'], '🕳️'],
  ['The scenery there is absolutely ___.', 'breathtaking', ['breathing', 'breathless', 'breath'], '😍'],
  ['"Are you tired?" → The guide asked us if we ___ tired.', 'were', ['was', 'is', 'be'], '🥾']], 'reported Yes / No questions');
const ENG9_TOURISM = dlg4('Xách ba lô lên|On the road', [
  ['The guide ___ showed us around was very friendly.', 'who', ['which', 'whose', 'where'], '👨‍🏫'],
  ['The hotel ___ we stayed at was near the beach.', 'which', ['who', 'whose', 'whom'], '🏨'],
  ['The girl ___ father is a pilot wants to travel the world.', 'whose', ['who', 'which', 'that'], '👩‍✈️'],
  ['That is the man ___ I met on the tour.', 'whom', ['which', 'whose', 'where'], '🧔'],
  ['A package ___ includes flights, hotels and meals.', 'tour', ['tower', 'town', 'tool'], '🧳'],
  ['A person who travels for pleasure is a ___.', 'tourist', ['tourism', 'tour', 'touring'], '📸'],
  ['We need to book our ___ before the trip.', 'accommodation', ['accomplishment', 'accompany', 'account'], '🛏️'],
  ['___ tourism helps protect the environment and local culture.', 'Sustainable', ['Suspicious', 'Sudden', 'Suitable for'], '♻️'],
  ['Would you like a single or a return ticket?', 'A return ticket, please.', ['Yes, I would.', 'I like it.', 'At ten o\'clock.'], '🎟️'],
  ['The food ___ we ate in Hoi An was delicious.', 'that', ['who', 'whose', 'whom'], '🍜'],
  ['Tourism brings many ___ to local people.', 'benefits', ['beneficial', 'benefit from', 'beneficially'], '💰']], 'relative pronouns');
const ENG9_ENGLISHES = dlg4('Tiếng Anh khắp nơi|Englishes everywhere', [
  ['English is the language ___ is spoken in many countries.', 'which', ['who', 'whose', 'whom'], '🌐'],
  ['People ___ speak two languages are called bilingual.', 'who', ['which', 'whose', 'whom'], '🗣️'],
  ['The dictionary ___ I bought yesterday is very useful.', 'that', ['who', 'whose', 'what'], '📕'],
  ['Americans say "apartment", but British people say "___".', 'flat', ['floor', 'flag', 'flash'], '🏢'],
  ['British people say "lorry", but Americans say "___".', 'truck', ['track', 'trunk', 'trick'], '🚚'],
  ['British people say "biscuit", but Americans say "___".', 'cookie', ['cooker', 'candy', 'chip'], '🍪'],
  ['English is the ___ language in Australia.', 'official', ['office', 'officer', 'officially'], '🇦🇺'],
  ['My first ___ is Vietnamese.', 'language', ['luggage', 'landscape', 'lecture'], '🇻🇳'],
  ['How can you improve your English?', 'By practising it every day.', ['By never speaking it.', 'In five years.', 'Yes, I can.'], '🎧'],
  ['A person who can ___ English fluently has more job opportunities.', 'speak', ['say', 'tell', 'talk to'], '💼'],
  ['Americans write "center"; British people write "___".', 'centre', ['middle', 'central', 'centred'], '🎨']], 'defining relative clauses');
const ENG9_EARTH = dlg4('Ngôi nhà Trái Đất|Our home planet', [
  ['The Earth, ___ is the third planet from the Sun, has one moon.', 'which', ['that', 'who', 'whose'], '🌍'],
  ['My uncle, ___ is a biologist, studies sea animals.', 'who', ['which', 'that', 'whose'], '🔬'],
  ['Viet Nam, ___ coastline is over 3,000 km long, has many beautiful beaches.', 'whose', ['who', 'which', 'that'], '🏖️'],
  ['The Amazon, ___ is in South America, is the largest rainforest.', 'which', ['who', 'that', 'whose'], '🌳'],
  ['Which sentence is correct?', 'The Sun, which is a star, gives us light.', ['The Sun, that is a star, gives us light.', 'The Sun who is a star gives us light.', 'The Sun, whose is a star, gives us light.'], '☀️'],
  ['About 71% of the Earth\'s surface is covered with ___.', 'water', ['forest', 'sand', 'ice only'], '🌊'],
  ['Many ___ are losing their habitats because of deforestation.', 'species', ['spices', 'spaces', 'speeches'], '🐒'],
  ['The ___ is the natural home of a plant or an animal.', 'habitat', ['habit', 'harbour', 'hobby'], '🐾'],
  ['Flora and ___ means plants and animals.', 'fauna', ['fountain', 'farmer', 'fiber'], '🦋'],
  ['What can we do to protect the Earth?', 'Plant more trees and reduce waste.', ['Cut down more forests.', 'Use more plastic bags.', 'Waste water.'], '🌱'],
  ['Climate ___ is a serious threat to our planet.', 'change', ['chance', 'charge', 'chain'], '🌡️']], 'non-defining relative clauses');
const ENG9_DEVICE = dlg4('Thiết bị trong tay|Gadgets in hand', [
  ['I suggest ___ a tablet for online lessons.', 'buying', ['to buy', 'buy', 'bought'], '📱'],
  ['The teacher advised us ___ our screen time.', 'to limit', ['limiting', 'limit', 'limited'], '⏱️'],
  ['She recommended ___ the files in the cloud.', 'saving', ['to save', 'save', 'saved'], '☁️'],
  ['He suggested that we ___ a new printer.', 'should buy', ['buying', 'to buy', 'will buy'], '🖨️'],
  ['My dad advised me not ___ my password with anyone.', 'to share', ['sharing', 'share', 'shared'], '🔑'],
  ['A ___ is a small computer that you can carry easily.', 'laptop', ['lamp', 'label', 'ladder'], '💻'],
  ['An e-reader is a device for ___ digital books.', 'reading', ['read', 'reads', 'to read'], '📖'],
  ['This smartwatch can ___ your heart rate.', 'track', ['truck', 'trick', 'trade'], '⌚'],
  ['A 3D ___ can make solid objects from a digital file.', 'printer', ['painter', 'pointer', 'planter'], '🖨️'],
  ['What do you use your smartphone for?', 'For learning and keeping in touch with friends.', ['Yes, I do.', 'It is black.', 'In my pocket.'], '🤳'],
  ['The battery is low. You should ___ your phone.', 'charge', ['change', 'chase', 'cheer'], '🔋']], 'suggest / advise / recommend');
const ENG9_CAREER = dlg4('Mai mình làm gì?|What\'s next for me?', [
  ['___ the job is hard, she loves it.', 'Although', ['Because', 'So', 'Despite'], '👩‍⚕️'],
  ['He was ___ tired that he fell asleep at his desk.', 'so', ['such', 'too', 'very'], '😴'],
  ['It was ___ an interesting job that many people applied for it.', 'such', ['so', 'too', 'very'], '📄'],
  ['She became a vet ___ she loves animals.', 'because', ['although', 'so that', 'but'], '🐶'],
  ['___ he had little experience, he got the job.', 'Even though', ['Because', 'So that', 'In spite'], '👨‍💼'],
  ['He studied hard ___ he could become a doctor.', 'so that', ['although', 'because of', 'but'], '🏥'],
  ['A ___ course teaches you the skills for a particular job.', 'vocational', ['vacation', 'vocabulary', 'volunteer'], '🔧'],
  ['A person who designs buildings is an ___.', 'architect', ['accountant', 'astronaut', 'actor'], '📐'],
  ['What would you like to be in the future?', 'I\'d like to be a software engineer.', ['I like software.', 'Yes, I would.', 'I am fifteen.'], '👩‍💻'],
  ['She earns a good ___ as a designer.', 'salary', ['celery', 'salad', 'sailor'], '💵'],
  ['You should choose a job that suits your ___ and interests.', 'abilities', ['able', 'ably', 'enable'], '🎯']], 'although, so … that, because');
const ENG9_X = [ENG9_COMMUNITY, ENG9_COMMUNITY, ENG9_CITY, ENG9_CITY, ENG9_HEALTH, ENG9_HEALTH, ENG9_PAST, ENG9_PAST, ENG9_EXP, ENG9_EXP, ENG9_THENNOW, ENG9_THENNOW,
  ENG9_WONDER, ENG9_WONDER, ENG9_TOURISM, ENG9_TOURISM, ENG9_ENGLISHES, ENG9_ENGLISHES, ENG9_EARTH, ENG9_EARTH, ENG9_DEVICE, ENG9_DEVICE, ENG9_CAREER, ENG9_CAREER];
/* TIẾNG ANH LỚP 10 (CT 2018): cuộc sống gia đình (hiện tại đơn – hiện tại tiếp diễn), con người và môi trường (will – be going to, bị động), âm nhạc (câu ghép, to V – V nguyên thể),
   vì một cộng đồng tốt đẹp hơn (quá khứ đơn – quá khứ tiếp diễn), phát minh (hiện tại hoàn thành, V-ing – to V), bình đẳng giới (bị động với động từ khuyết thiếu),
   Việt Nam và các tổ chức quốc tế (so sánh hơn – so sánh nhất), cách học mới (mệnh đề quan hệ), bảo vệ môi trường (câu tường thuật), du lịch sinh thái (câu điều kiện loại 1 và 2). */
const ENG10_FAMILY = dlg4('Việc nhà chia đôi|Sharing the load', [
  ['My mother usually ___ the cooking, but today my father is cooking.', 'does', ['is doing', 'do', 'did'], '🍳'],
  ['Look! Dad ___ the dishes.', 'is washing', ['washes', 'wash', 'washed'], '🍽️'],
  ['She ___ the laundry twice a week.', 'does', ['is doing', 'do', 'doing'], '🧺'],
  ['I can\'t help you now. I ___ my homework.', 'am doing', ['do', 'does', 'did'], '📚'],
  ['In my family, everyone ___ the household chores.', 'shares', ['share', 'is share', 'sharing'], '🧹'],
  ['The person who earns money to support the family is the ___.', 'breadwinner', ['homemaker', 'housekeeper', 'babysitter'], '💼'],
  ['A person who manages the home and often raises children is a ___.', 'homemaker', ['breadwinner', 'landlord', 'lifeguard'], '🏡'],
  ['Doing chores helps children develop a sense of ___.', 'responsibility', ['responsible', 'responsibly', 'respond'], '⭐'],
  ['My brother ___ out the rubbish every evening.', 'takes', ['is taking', 'take', 'taking'], '🗑️'],
  ['Who does the heavy lifting in your family?', 'My father does.', ['My father is.', 'Yes, he does.', 'He is heavy.'], '💪'],
  ['Family ___ such as having dinner together help build strong bonds.', 'routines', ['roads', 'robots', 'rulers'], '🍲'],
  ['Why ___ you ___ at me like that? — Because you have ink on your face.', 'are / looking', ['do / look', 'did / looking', 'is / looking'], '😄']], 'present simple and continuous');
const ENG10_HUMANENV = dlg4('Dấu chân xanh|Our green footprint', [
  ['Look at those dark clouds! It ___ rain.', 'is going to', ['will', 'shall', 'is'], '🌧️'],
  ['The phone is ringing. — I ___ answer it.', 'will', ['am going to', 'am', 'going to'], '📞'],
  ['We have bought the paint. We ___ paint the classroom this weekend.', 'are going to', ['will to', 'going', 'shall be'], '🎨'],
  ['I think people ___ use more solar energy in the future.', 'will', ['are', 'going to', 'were'], '☀️'],
  ['A lot of trees ___ in our school last year.', 'were planted', ['planted', 'are planting', 'plant'], '🌳'],
  ['The rubbish ___ every morning.', 'is collected', ['collects', 'is collecting', 'collected by'], '🚛'],
  ['Living ___ means choosing a lifestyle that helps protect the environment.', 'green', ['greenly', 'greenery', 'greenhouse'], '♻️'],
  ['We should reduce our carbon ___.', 'footprint', ['fingerprint', 'footstep', 'football'], '👣'],
  ['Electric ___ should be turned off when they are not in use.', 'appliances', ['applications', 'appearances', 'applicants'], '🔌'],
  ['Many people are aware ___ environmental issues.', 'of', ['on', 'in', 'at'], '🌍'],
  ['What are you going to do to live green?', 'I\'m going to cycle to school.', ['I will green.', 'Yes, I am.', 'I go green yesterday.'], '🚲'],
  ['Plastic bottles can ___ into new products.', 'be recycled', ['recycle', 'be recycling', 'recycled by'], '🧴']], 'will, be going to, passive');
const ENG10_MUSIC = dlg4('Giai điệu quanh ta|Sound check', [
  ['She has a beautiful voice, ___ she can\'t play any instruments.', 'but', ['so', 'or', 'for'], '🎤'],
  ['He practised every day, ___ he won the singing contest.', 'so', ['but', 'or', 'yet'], '🏆'],
  ['You can sing a song, ___ you can play the guitar.', 'or', ['so', 'but', 'for'], '🎸'],
  ['The band decided ___ a new album.', 'to release', ['release', 'releasing', 'released'], '💿'],
  ['My parents let me ___ to the concert.', 'go', ['to go', 'going', 'went'], '🎫'],
  ['The teacher made us ___ the song again.', 'sing', ['to sing', 'singing', 'sang'], '🎶'],
  ['She wants ___ a famous singer.', 'to become', ['become', 'becoming', 'became'], '🌟'],
  ['The ___ clapped loudly after the performance.', 'audience', ['author', 'performer', 'composer'], '👏'],
  ['A person who writes music is a ___.', 'composer', ['conductor', 'customer', 'commuter'], '🎼'],
  ['I saw him ___ on stage last night.', 'perform', ['to perform', 'performed', 'performs'], '🎭'],
  ['What kind of music do you like?', 'I like pop music.', ['I like classical music.', 'I like folk music.', 'I like rock music.'], '🎧', {all:true, re:'Good taste!'}],
  ['Uncle Hoa in our story was a talented ___; he wrote hundreds of songs.', 'songwriter', ['songbird', 'singing', 'sing'], '✍️']], 'compound sentences, to-infinitive and bare infinitive');
const ENG10_COMMUNITY = dlg4('Góp sức cho khu mình|Pitch in', [
  ['While we ___ rubbish on the beach, it started to rain.', 'were collecting', ['collected', 'collect', 'are collecting'], '🏖️'],
  ['I ___ books for the children when the teacher arrived.', 'was sorting', ['sorted', 'sort', 'am sorting'], '📚'],
  ['When I ___ the advertisement, I decided to apply.', 'saw', ['was seeing', 'see', 'seen'], '📰'],
  ['She ___ at the charity shop last summer.', 'volunteered', ['was volunteer', 'volunteers', 'volunteering'], '🛍️'],
  ['They raised money by ___ handmade cards.', 'selling', ['sell', 'sold', 'sells'], '💌'],
  ['We ___ food to people in flooded areas.', 'donated', ['borrowed', 'wasted', 'threw away'], '🥫'],
  ['Volunteer work is ___ because it helps others.', 'meaningful', ['meaningless', 'meaning', 'meant'], '❤️'],
  ['He is very ___; he always gives money to charity.', 'generous', ['selfish', 'greedy', 'mean'], '🎁'],
  ['The project helps children in ___ areas.', 'remote', ['remove', 'remind', 'remark'], '🏔️'],
  ['What were you doing at 9 a.m. last Sunday?', 'I was helping at the community centre.', ['I help at the centre.', 'I am helping.', 'I helped tomorrow.'], '🤝'],
  ['Community ___ helps you gain life skills.', 'service', ['serve', 'serving', 'served'], '👫'],
  ['I\'m writing to ___ for the volunteer position.', 'apply', ['reply', 'supply', 'imply'], '✉️']], 'past simple and past continuous');
const ENG10_INVENT = dlg4('Ý tưởng đổi đời|Bright ideas', [
  ['Scientists ___ many useful devices since 2000.', 'have invented', ['invented', 'invent', 'are inventing'], '🔬'],
  ['The Internet ___ the way we communicate.', 'has changed', ['have changed', 'changing', 'is change'], '🌐'],
  ['___ a smartphone is easy for most teenagers.', 'Using', ['Use', 'Used', 'To using'], '📱'],
  ['AI is used ___ diseases.', 'to diagnose', ['diagnosing', 'diagnose', 'diagnosed'], '🏥'],
  ['Laptops are useful for ___ online.', 'learning', ['learn', 'to learn', 'learnt'], '💻'],
  ['It allows us ___ with people around the world.', 'to communicate', ['communicating', 'communicate', 'communicated'], '💬'],
  ['Have you ever used a 3D printer?', 'No, I haven\'t.', ['Yes, I have.', 'No, I didn\'t.', 'No, I don\'t.'], '🖨️', {alts:['Yes, I have.'], replies:{'No, I haven\'t.':'Maybe at a science club!', 'Yes, I have.':'Cool! What did you print?'}}],
  ['The ___ of the telephone changed the world.', 'invention', ['inventor', 'invent', 'inventive'], '☎️'],
  ['Alexander Graham Bell was the ___ of the telephone.', 'inventor', ['invention', 'invent', 'investor'], '👨‍🔬', {real:'1847–1922'}],
  ['Computer ___ includes the monitor, keyboard and mouse.', 'hardware', ['software', 'housework', 'homework'], '🖥️'],
  ['An e-reader is a device used for ___ e-books.', 'reading', ['read', 'reads', 'to read'], '📖'],
  ['Artificial ___ can help robots learn.', 'intelligence', ['intelligent', 'intelligently', 'intellect of'], '🤖']], 'present perfect, gerunds and to-infinitives');
const ENG10_GENDER = dlg4('Ai cũng như nhau|Fair for all', [
  ['Girls should ___ the same opportunities as boys.', 'be given', ['give', 'be giving', 'given'], '⚖️'],
  ['All children must ___ to school.', 'be sent', ['send', 'be sending', 'sent'], '🏫'],
  ['This job can ___ by both men and women.', 'be done', ['do', 'be doing', 'did'], '👷'],
  ['Women may ___ less than men for the same work in some places.', 'be paid', ['pay', 'be paying', 'paid'], '💵'],
  ['Housework should ___ equally in the family.', 'be shared', ['share', 'be sharing', 'shared'], '🧽'],
  ['Gender ___ means men and women have the same rights.', 'equality', ['equal', 'equally', 'equalise'], '🤝'],
  ['Valentina Tereshkova was the first woman to travel into ___.', 'space', ['spice', 'speech', 'sport'], '🚀'],
  ['A ___ performs operations in hospital, and can be a man or a woman.', 'surgeon', ['sergeant', 'servant', 'surfer'], '👩‍⚕️'],
  ['Child ___ should be stopped everywhere.', 'marriage', ['manage', 'message', 'massage'], '🚫'],
  ['Both boys and girls should be ___ to choose the jobs they like.', 'encouraged', ['encourage', 'encouraging', 'courage'], '🎯'],
  ['Can this problem be solved?', 'Yes, it can.', ['Yes, it does.', 'Yes, it is.', 'Yes, it be.'], '💡'],
  ['Women shouldn\'t ___ at work because of their gender.', 'be treated unfairly', ['treat unfairly', 'be treating unfairly', 'unfairly treat'], '🙅‍♀️']], 'passive voice with modals');
const ENG10_ORG = dlg4('Việt Nam trên bàn tròn thế giới|Viet Nam at the table', [
  ['Viet Nam is becoming ___ to foreign tourists than before.', 'more attractive', ['attractiver', 'most attractive', 'attractive than'], '🇻🇳'],
  ['The UN is one of the ___ organisations in the world.', 'largest', ['larger', 'most large', 'large'], '🌐'],
  ['Our economy is growing ___ than it did ten years ago.', 'faster', ['fast', 'fastest', 'quickly'], '📈'],
  ['This is the ___ project our school has ever joined.', 'most important', ['more important', 'importantest', 'important'], '🏅'],
  ['UNICEF aims to protect ___.', 'children', ['the weather', 'banks', 'animals only'], '👧'],
  ['WTO stands for the World ___ Organization.', 'Trade', ['Travel', 'Train', 'Trust'], '🚢'],
  ['Viet Nam ___ ASEAN in 1995.', 'joined', ['joins', 'has joined', 'was joining'], '🤝'],
  ['The organisation ___ to reduce poverty.', 'aims', ['aim', 'aiming', 'is aim'], '🎯'],
  ['UNDP helps countries ___ poverty.', 'reduce', ['increase', 'produce', 'introduce'], '📉'],
  ['Foreign ___ has created many jobs in Viet Nam.', 'investment', ['invention', 'invitation', 'instruction'], '🏭'],
  ['Which organisation does Viet Nam belong to?', 'The United Nations.', ['The United States.', 'Yes, it does.', 'In 1977.'], '🕊️'],
  ['Life in Viet Nam is much ___ than it was in the past.', 'better', ['good', 'well', 'best'], '🌟']], 'comparisons');
const ENG10_LEARN = dlg4('Học kiểu mới|Learn your way', [
  ['Blended learning is a method ___ combines online and classroom learning.', 'which', ['who', 'whose', 'whom'], '💻'],
  ['The teacher ___ teaches us online is very helpful.', 'who', ['which', 'whose', 'where'], '👩‍🏫'],
  ['The student ___ project won the prize is my friend.', 'whose', ['who', 'which', 'that'], '🏆'],
  ['My laptop, ___ I bought last year, is still very fast.', 'which', ['that', 'who', 'whose'], '💻'],
  ['Mr Nam, ___ is our form teacher, often uses videos in class.', 'who', ['that', 'which', 'whose'], '🎬'],
  ['Online learning helps students learn at their own ___.', 'pace', ['peace', 'piece', 'place'], '⏱️'],
  ['___ learning takes place in a classroom with a teacher.', 'Face-to-face', ['Face-to-back', 'Hand-to-hand', 'Step-by-step'], '🏫'],
  ['You should make a ___ before you start your project.', 'strategy', ['strange', 'stranger', 'strength of'], '🗒️'],
  ['Students can ___ learning materials to the class website.', 'upload', ['unload', 'upset', 'upgrade to'], '⬆️'],
  ['What are the benefits of online learning?', 'You can learn anytime and anywhere.', ['Yes, it is.', 'It is a computer.', 'I learn yesterday.'], '🌐'],
  ['Good students take ___ in group discussions.', 'part', ['place', 'care', 'turns to'], '🗣️'],
  ['We need a fast Internet ___ to join the class.', 'connection', ['collection', 'correction', 'condition'], '📶']], 'relative clauses');
const ENG10_PROTECT = dlg4('Giữ rừng giữ biển|Guard the wild', [
  ['"We are planting trees." → They said they ___ trees.', 'were planting', ['are planting', 'plant', 'have planted'], '🌱'],
  ['"I will join the clean-up." → She said she ___ join the clean-up.', 'would', ['will', 'can', 'is'], '🧹'],
  ['"The river is very dirty today." → He said that the river ___ very dirty that day.', 'was', ['be', 'were', 'has'], '🌡️'],
  ['"I saw a turtle here yesterday." → He said he had seen a turtle there ___.', 'the day before', ['yesterday', 'tomorrow', 'the next day'], '🐢'],
  ['"Where do you put the rubbish?" → She asked me where I ___ the rubbish.', 'put', ['do put', 'am putting', 'will put'], '🗑️'],
  ['"Don\'t throw litter!" → The guide told us ___ litter.', 'not to throw', ['don\'t throw', 'to not throwing', 'not throw'], '🚯'],
  ['Cutting down forests is called ___.', 'deforestation', ['decoration', 'destination', 'declaration'], '🌲'],
  ['Many animals are in danger of ___.', 'extinction', ['extension', 'exception', 'exhibition'], '🦏'],
  ['___ is the variety of plants and animals in an area.', 'Biodiversity', ['Biography', 'Biology class', 'Bicycle'], '🦋'],
  ['Smoke from factories causes air ___.', 'pollution', ['solution', 'population', 'position'], '🏭'],
  ['An ___ is all the living things in an area and their environment.', 'ecosystem', ['economy', 'echo', 'eclipse'], '🌿'],
  ['"We must save water." → The teacher said we ___ save water.', 'had to', ['must to', 'have', 'having to'], '💧']], 'reported speech');
const ENG10_ECOTOUR = dlg4('Du lịch nhẹ chân|Travel light', [
  ['If we protect the forest, more tourists ___ here.', 'will come', ['would come', 'came', 'come'], '🌲'],
  ['If I ___ you, I would join the eco-tour.', 'were', ['am', 'will be', 'be'], '🚣'],
  ['If people ___ litter on the beach, the sea would be cleaner.', 'didn\'t throw', ['don\'t throw', 'won\'t throw', 'not throw'], '🏝️'],
  ['If it rains tomorrow, we ___ the trip.', 'will cancel', ['would cancel', 'cancelled', 'cancelling'], '☔'],
  ['If I had more money, I ___ around the world.', 'would travel', ['will travel', 'travel', 'travelled'], '🌍'],
  ['What would you do if you ___ a wild animal in the forest?', 'saw', ['see', 'will see', 'seen'], '🦌'],
  ['Ecotourism is ___ to the environment.', 'friendly', ['friend', 'friendship', 'unfriendly'], '🍃'],
  ['Tourists should respect the local ___.', 'culture', ['culprit', 'cultivate', 'curtain'], '🎎'],
  ['We should leave no ___ when we visit natural places.', 'litter', ['letter', 'ladder', 'latter'], '🚮'],
  ['A ___ tour lets you watch animals in their natural habitat.', 'wildlife', ['wild', 'wildly', 'wilder'], '🐘'],
  ['If you travel by bike, you ___ the environment.', 'will help', ['would help', 'helped', 'helping'], '🚴'],
  ['Mass tourism can ___ natural habitats.', 'damage', ['manage', 'bandage', 'package'], '⚠️']], 'conditional sentences types 1 and 2');
const ENG10_X = [ENG10_FAMILY, ENG10_FAMILY, ENG10_HUMANENV, ENG10_HUMANENV, ENG10_MUSIC, ENG10_MUSIC, ENG10_COMMUNITY, ENG10_COMMUNITY, ENG10_INVENT, ENG10_INVENT,
  ENG10_GENDER, ENG10_GENDER, ENG10_ORG, ENG10_ORG, ENG10_LEARN, ENG10_LEARN, ENG10_PROTECT, ENG10_PROTECT, ENG10_ECOTOUR, ENG10_ECOTOUR];
/* TIẾNG ANH LỚP 11 (CT 2018): sống lâu sống khoẻ (quá khứ đơn – hiện tại hoàn thành), khoảng cách thế hệ (must, have to, should), thành phố tương lai (động từ trạng thái, động từ nối),
   ASEAN và Việt Nam (danh động từ), nóng lên toàn cầu (mệnh đề phân từ), giữ gìn di sản (mệnh đề to-infinitive), lựa chọn sau khi ra trường (danh động từ và phân từ hoàn thành),
   trở nên tự lập (câu chẻ), vấn đề xã hội (từ nối), hệ sinh thái (danh từ ghép). */
const ENG11_HEALTH = dlg4('Sống khoẻ sống lâu|Live well, live long', [
  ['My grandfather ___ smoking ten years ago.', 'gave up', ['has given up', 'gives up', 'giving up'], '🚭'],
  ['I ___ regular exercise since I was twelve.', 'have done', ['did', 'do', 'am doing'], '🏃'],
  ['She ___ any fast food for three months.', 'hasn\'t eaten', ['didn\'t eat', 'doesn\'t eat', 'isn\'t eating'], '🍔'],
  ['We ___ to the gym yesterday.', 'went', ['have gone', 'go', 'gone'], '🏋️'],
  ['Life ___ has increased thanks to better medical care.', 'expectancy', ['expectation', 'experience', 'expense'], '📈'],
  ['A balanced ___ includes plenty of fruit and vegetables.', 'diet', ['date', 'debt', 'duty'], '🥗'],
  ['Regular exercise helps you stay ___.', 'fit', ['fat', 'flat', 'fix'], '💪'],
  ['Antibiotics are used to treat infections caused by ___.', 'bacteria', ['batteries', 'bakeries', 'barriers'], '💊'],
  ['How long have you practised yoga?', 'For two years.', ['Two years ago.', 'In two years.', 'Since two years.'], '🧘'],
  ['You should ___ down on sugar.', 'cut', ['put', 'sit', 'turn'], '🍬'],
  ['Have you ever tried meditation?', 'Yes, I have.', ['No, I haven\'t.', 'Yes, I did.', 'Yes, I do.'], '😌', {alts:['No, I haven\'t.'], replies:{'Yes, I have.':'Nice! It helps you relax.', 'No, I haven\'t.':'You could try five quiet minutes.'}}],
  ['Getting enough sleep is good for your ___ health.', 'mental', ['metal', 'medal', 'meal'], '😴']], 'past simple and present perfect');
const ENG11_GENGAP = dlg4('Ông bà, bố mẹ và mình|Across generations', [
  ['You ___ respect your parents\' opinions. It\'s a good thing to do.', 'should', ['mustn\'t', 'don\'t have to', 'shouldn\'t'], '👨‍👩‍👧'],
  ['Students ___ wear uniforms at my school. It\'s a rule.', 'have to', ['shouldn\'t', 'don\'t have to', 'mustn\'t'], '👔'],
  ['You ___ use your phone during the exam. It\'s forbidden.', 'mustn\'t', ['don\'t have to', 'should', 'have to'], '📵'],
  ['Tomorrow is Sunday, so I ___ get up early.', 'don\'t have to', ['mustn\'t', 'have to', 'must'], '🛌'],
  ['A ___ family has three or more generations living together.', 'extended', ['nuclear', 'single', 'expanded'], '🏠'],
  ['A ___ family consists of parents and their children.', 'nuclear', ['extended', 'unclear', 'numerous'], '👪'],
  ['The difference in attitudes between older and younger people is the generation ___.', 'gap', ['gate', 'gas', 'gift'], '↔️'],
  ['My parents and I often have ___ about my hairstyle.', 'conflicts', ['contracts', 'concerts', 'contests'], '💇'],
  ['Teenagers want to be ___ and make their own decisions.', 'independent', ['dependent', 'independence', 'depend'], '🦋'],
  ['My grandparents hold ___ views about marriage.', 'traditional', ['tradition', 'traditionally', 'trade'], '👵'],
  ['What should I do when I disagree with my parents?', 'You should talk to them calmly.', ['You must shout.', 'You don\'t have to talk.', 'Yes, you should.'], '💬'],
  ['Parents shouldn\'t ___ their ideas on their children.', 'impose', ['oppose', 'compose', 'suppose'], '🙅']], 'must, have to, should');
const ENG11_CITY = dlg4('Thành phố mai sau|Tomorrow\'s city', [
  ['I ___ smart cities will be common in 2050.', 'think', ['am thinking', 'thinking', 'am think'], '🏙️'],
  ['This idea ___ interesting.', 'sounds', ['is sounding', 'sound', 'sounding'], '💡'],
  ['The air in the city centre ___ fresh today.', 'smells', ['is smelling', 'smell', 'smelling'], '🌬️'],
  ['She ___ a new apartment in the eco-city now.', 'owns', ['is owning', 'own', 'owning'], '🏢'],
  ['The new park looks ___.', 'beautiful', ['beautifully', 'beauty', 'beautify'], '🌳'],
  ['He seems ___ with his life in the smart city.', 'happy', ['happily', 'happiness', 'happier than'], '😊'],
  ['City ___ are people who live in a city.', 'dwellers', ['drivers', 'dealers', 'divers'], '🚶'],
  ['Smart cities use modern technology to improve the ___.', 'infrastructure', ['instruction', 'information desk', 'introduction'], '🛣️'],
  ['Roof gardens make buildings more ___.', 'sustainable', ['suitable', 'sustain', 'suspicious'], '🌿'],
  ['AI ___ can help control traffic.', 'technology', ['technician', 'technical', 'technique of'], '🚦'],
  ['What will future cities be like?', 'They will be greener and smarter.', ['They like green.', 'Yes, they will.', 'They are liking it.'], '🌆'],
  ['Public transport reduces traffic ___.', 'congestion', ['connection', 'collection', 'conclusion'], '🚌']], 'stative and linking verbs');
const ENG11_ASEAN = dlg4('Láng giềng Đông Nam Á|Neighbours in the region', [
  ['___ part in ASEAN youth programmes is a great experience.', 'Taking', ['Take', 'Took', 'Taken'], '🌏'],
  ['She is interested in ___ about other cultures.', 'learning', ['learn', 'to learning', 'learnt'], '📚'],
  ['They enjoy ___ with students from other countries.', 'working', ['work', 'to work', 'worked'], '🤝'],
  ['He suggested ___ for the ASEAN scholarship.', 'applying', ['apply', 'to apply', 'applied'], '🎓'],
  ['___ in a foreign country helps you become more confident.', 'Living', ['Live', 'Lived', 'Lives'], '✈️'],
  ['ASEAN aims to promote peace and ___ in the region.', 'stability', ['stable', 'stabilise', 'stably'], '🕊️'],
  ['Viet Nam is an active ___ of ASEAN.', 'member', ['remember', 'number', 'manner'], '🇻🇳'],
  ['The programme promotes cultural ___ among young people.', 'exchange', ['change', 'exercise', 'excuse'], '🎎'],
  ['Young ___ will represent Viet Nam at the conference.', 'leaders', ['readers', 'ladders', 'letters'], '🎤'],
  ['Where is the ASEAN Secretariat?', 'In Jakarta.', ['In 1967.', 'Yes, it is.', 'By plane.'], '🏢'],
  ['How many member states does ASEAN have?', 'Eleven.', ['Ten.', 'In 1967.', 'In Jakarta.'], '🌏'],
  ['The ASEAN ___ was signed to create a legal framework for the bloc.', 'Charter', ['Chapter', 'Character', 'Chart'], '📜'],
  ['We look forward to ___ you at the forum.', 'seeing', ['see', 'saw', 'seen'], '👋']], 'gerunds');
const ENG11_WARMING = dlg4('Trái đất nóng lên|Heating up', [
  ['___ fossil fuels, factories release a lot of CO₂.', 'Burning', ['Burnt', 'Burn', 'To burning'], '🏭'],
  ['___ by rising sea levels, many islands may disappear.', 'Threatened', ['Threatening', 'Threaten', 'To threaten'], '🏝️'],
  ['___ that the Earth is getting warmer, scientists called for action.', 'Knowing', ['Known', 'Know', 'Knew'], '🌡️'],
  ['___ in 2015, the Paris Agreement aims to limit global warming.', 'Adopted', ['Adopting', 'Adopt', 'To adopt'], '📝'],
  ['___ trees, we can absorb more carbon dioxide.', 'Planting', ['Planted', 'Plant', 'Plants'], '🌱'],
  ['Carbon dioxide is a greenhouse ___.', 'gas', ['glass', 'grass', 'gap'], '💨'],
  ['Global warming leads to the melting of polar ___.', 'ice caps', ['ice creams', 'ice cubes', 'ice rinks'], '⛄'],
  ['Burning coal and oil produces carbon ___.', 'emissions', ['missions', 'admissions', 'permissions'], '⛽'],
  ['Solar and wind power are ___ energy sources.', 'renewable', ['removable', 'reliable to', 'remarkable'], '☀️'],
  ['Farm animals such as cows release ___ into the atmosphere.', 'methane', ['oxygen', 'nitrogen', 'helium'], '🐄'],
  ['What are the consequences of global warming?', 'More extreme weather and rising sea levels.', ['Yes, it is warming.', 'It is a gas.', 'Since 2015.'], '🌊'],
  ['Cutting down forests ___ to climate change.', 'contributes', ['distributes', 'attributes', 'contrasts'], '🌲']], 'participle clauses');
const ENG11_HERITAGE = dlg4('Giữ hồn di sản|Keep the past alive', [
  ['Trang An was the first site in Viet Nam ___ as a mixed World Heritage Site.', 'to be recognised', ['recognising', 'recognise', 'to recognising'], '🏞️'],
  ['Many tourists come to Hoi An ___ its ancient houses.', 'to see', ['see', 'seeing', 'saw'], '🏮'],
  ['He was the last person ___ the museum.', 'to leave', ['leaving of', 'leave', 'left'], '🏛️'],
  ['The best way ___ our heritage is to educate young people.', 'to preserve', ['preserving of', 'preserve', 'preserved'], '🛡️'],
  ['We raised money ___ the old temple.', 'to restore', ['restoring', 'restored', 'restores'], '⛩️'],
  ['Ha Long Bay is famous for its natural ___.', 'landscape', ['landlord', 'landing', 'landmine'], '⛵'],
  ['Quan ho singing is part of our ___ cultural heritage.', 'intangible', ['invisible ink', 'intelligent', 'intentional'], '🎶'],
  ['The Hue Monuments Complex is a ___ site.', 'historic', ['history', 'historian', 'historically'], '🏯'],
  ['We should promote folk ___ to young people.', 'singing', ['sinking', 'signing', 'swinging'], '🎤'],
  ['Visitors must not ___ the ancient walls.', 'damage', ['manage', 'bandage', 'package'], '🚫'],
  ['How can we protect our heritage?', 'By raising people\'s awareness.', ['Yes, we can.', 'It is in Hue.', 'Since 1993.'], '💭'],
  ['Crowdfunding is a good idea ___ money for heritage projects.', 'to raise', ['raising of', 'raise', 'raised'], '💰']], 'to-infinitive clauses');
const ENG11_EDU = dlg4('Sau lớp 12 đi đâu|What comes next?', [
  ['___ secondary school, he went to a vocational college.', 'Having finished', ['Have finished', 'Finished of', 'To finishing'], '🎓'],
  ['She is proud of ___ a scholarship.', 'having won', ['have won', 'won', 'to win'], '🏅'],
  ['___ the entrance exam, she was admitted to university.', 'Having passed', ['Have passed', 'Pass', 'To passing'], '📝'],
  ['He regretted not ___ harder at school.', 'having studied', ['have studied', 'study', 'to studying'], '😔'],
  ['___ all the options, they decided to study abroad.', 'Having considered', ['Have considered', 'Consider', 'To considering'], '🤔'],
  ['A ___ school teaches practical job skills.', 'vocational', ['vacation', 'vocal', 'various'], '🔧'],
  ['After finishing school, you can go to university to get a bachelor\'s ___.', 'degree', ['agree', 'decree', 'decrease'], '📜'],
  ['An ___ lets you learn a trade while working.', 'apprenticeship', ['appointment', 'appearance', 'application form'], '🛠️'],
  ['Higher ___ includes colleges and universities.', 'education', ['educate', 'educational', 'educated'], '🏫'],
  ['School-___ have many options after graduation.', 'leavers', ['lovers', 'livers', 'levers'], '🚪'],
  ['What are you going to do after leaving school?', 'I\'m going to study at a vocational school.', ['I\'m going to go to university.', 'I\'m going to get a job.', 'I haven\'t decided yet.'], '🧭', {all:true, re:'Every path is a good path if it fits you.'}],
  ['Academic ___ are needed to enter university.', 'qualifications', ['quantities', 'quarrels', 'questions only'], '📚']], 'perfect gerunds and participles');
const ENG11_INDEP = dlg4('Tự lập|On my own', [
  ['It was my mother ___ taught me how to manage money.', 'that', ['which', 'whom', 'what'], '💵'],
  ['It is time-management skills ___ teenagers need most.', 'that', ['who', 'what', 'where'], '⏰'],
  ['It was in 2020 ___ she started living on her own.', 'that', ['which', 'when it', 'what'], '🏡'],
  ['It is my brother ___ does the cooking every day.', 'who', ['which', 'whom', 'what'], '🍳'],
  ['It was a part-time job ___ helped him become confident.', 'that', ['who', 'what', 'whom'], '💼'],
  ['Being ___ means you can look after yourself.', 'independent', ['independence', 'depend', 'dependently'], '💪'],
  ['You should learn to ___ your time well.', 'manage', ['damage', 'message', 'massage'], '📅'],
  ['Doing a part-time job helps you earn your own ___ money.', 'pocket', ['packet', 'bucket', 'rocket'], '👛'],
  ['Making a to-do list helps you get ___.', 'organised', ['organise', 'organisation', 'organ'], '📝'],
  ['He is ___; he always keeps his promises.', 'reliable', ['unreliable', 'rely', 'reliably'], '🤝'],
  ['How can I become more independent?', 'You should learn basic life skills.', ['Yes, you can.', 'It is independent.', 'I am independent.'], '🧭'],
  ['Self-___ learners decide what and how to study.', 'motivated', ['motivate', 'motivation', 'motive'], '🚀']], 'cleft sentences');
const ENG11_SOCIAL = dlg4('Chuyện xã hội|Talking points', [
  ['___ he was bullied, he didn\'t tell anyone.', 'Although', ['Because', 'So', 'Therefore'], '😞'],
  ['Many students feel stressed ___ peer pressure.', 'because of', ['because', 'although', 'so'], '😣'],
  ['Cyberbullying is serious; ___, schools must take action.', 'therefore', ['although', 'because', 'but also'], '💻'],
  ['___ poverty, many children cannot go to school.', 'Because of', ['Because', 'Although', 'However'], '🏚️'],
  ['Some people are rich. ___, many others live in poverty.', 'However', ['Therefore', 'Because', 'Moreover so'], '⚖️'],
  ['Alcohol is harmful. ___, it can cause accidents.', 'Moreover', ['However', 'Although', 'But'], '🍺'],
  ['___ means using electronic devices to hurt or threaten someone.', 'Cyberbullying', ['Cybersecurity', 'Cyberspace', 'Cycling'], '📱'],
  ['Pressure from friends to behave like them is called ___ pressure.', 'peer', ['pear', 'pair', 'pier'], '👥'],
  ['A social ___ campaign helps people understand an issue.', 'awareness', ['aware', 'award', 'away'], '📢'],
  ['Body ___ means criticising someone\'s appearance.', 'shaming', ['shaping', 'sharing', 'shaking'], '🙈'],
  ['What should you do if you are bullied?', 'Tell a teacher or a parent.', ['Bully others.', 'Keep it secret for ever.', 'Yes, I should.'], '🆘'],
  ['Crime, poverty and overpopulation are social ___.', 'issues', ['tissues', 'missions', 'insects'], '🌍']], 'linking words');
const ENG11_ECO = dlg4('Mạng lưới sự sống|Web of life', [
  ['Cuc Phuong is the oldest ___ park in Viet Nam.', 'national', ['nation', 'nationality', 'native'], '🏞️'],
  ['A ___ chain shows what eats what in nature.', 'food', ['fool', 'foot', 'flood'], '🔗'],
  ['Tropical ___ are home to many species.', 'rainforests', ['raincoats', 'rainbows', 'raindrops'], '🌴'],
  ['___ life includes animals and plants that live in the sea.', 'Marine', ['Machine', 'Margin', 'Marble'], '🐠'],
  ['Coral ___ are damaged by warmer sea water.', 'reefs', ['roofs', 'reeds', 'ropes'], '🐚'],
  ['___ is the variety of living things in an area.', 'Biodiversity', ['Biography', 'Biology book', 'Bilingual'], '🦋'],
  ['A natural ___ is the place where an animal or plant lives.', 'habitat', ['habit', 'harbour', 'hobby'], '🦊'],
  ['The saola is an ___ species.', 'endangered', ['dangerous', 'danger', 'endanger'], '🦌'],
  ['Flora and ___ means the plants and animals of a region.', 'fauna', ['farmer', 'fashion', 'future'], '🌺'],
  ['Cutting down trees causes soil ___.', 'erosion', ['emotion', 'election', 'edition'], '⛰️'],
  ['Why are ecosystems important?', 'They keep nature in balance.', ['Yes, they are.', 'In the forest.', 'They are importing.'], '⚖️'],
  ['Living ___ such as plants, animals and bacteria interact in an ecosystem.', 'organisms', ['organisers', 'organs only', 'orchards'], '🧫']], 'compound nouns');
const ENG11_X = [ENG11_HEALTH, ENG11_HEALTH, ENG11_GENGAP, ENG11_GENGAP, ENG11_CITY, ENG11_CITY, ENG11_ASEAN, ENG11_ASEAN, ENG11_WARMING, ENG11_WARMING,
  ENG11_HERITAGE, ENG11_HERITAGE, ENG11_EDU, ENG11_EDU, ENG11_INDEP, ENG11_INDEP, ENG11_SOCIAL, ENG11_SOCIAL, ENG11_ECO, ENG11_ECO];
/* TIẾNG ANH LỚP 12 (CT 2018): câu chuyện cuộc đời (quá khứ đơn – quá khứ tiếp diễn), thế giới đa văn hoá (mạo từ), sống xanh (động từ đi với giới từ, mệnh đề quan hệ chỉ cả câu),
   đô thị hoá (hiện tại hoàn thành, so sánh kép), thế giới việc làm (câu đơn – ghép – phức), trí tuệ nhân tạo (thể sai khiến), truyền thông đại chúng (mệnh đề chỉ cách thức, kết quả),
   bảo tồn động vật hoang dã (mệnh đề điều kiện, so sánh), con đường nghề nghiệp (cụm động từ ba thành phần), học tập suốt đời (câu tường thuật). */
const ENG12_LIFE = dlg4('Những cuộc đời truyền cảm hứng|Lives that inspire', [
  ['While she ___ in the hospital, she wrote a diary every night.', 'was working', ['works', 'has worked', 'is working'], '🏥'],
  ['He ___ the army when he was only eighteen.', 'joined', ['was joining', 'has joined', 'joins'], '🎖️'],
  ['When the war ___ out, he was studying medicine.', 'broke', ['was breaking', 'breaks', 'has broken'], '📖'],
  ['They ___ dinner when the phone rang.', 'were having', ['had', 'have', 'are having'], '📞'],
  ['She devoted her whole life ___ helping the poor.', 'to', ['for', 'with', 'on'], '❤️'],
  ['He is admired ___ his courage and kindness.', 'for', ['of', 'to', 'by'], '👏'],
  ['A book about a person\'s life written by someone else is a ___.', 'biography', ['dictionary', 'biology', 'geography'], '📚'],
  ['Her greatest ___ was winning the national science prize.', 'achievement', ['achieve', 'achievable', 'achieving'], '🏆'],
  ['Despite many difficulties, he never ___ up.', 'gave', ['took', 'made', 'put'], '💪'],
  ['He passed ___ peacefully at the age of ninety.', 'away', ['off', 'out', 'over'], '🕊️'],
  ['What were you doing at 8 p.m. yesterday?', 'I was revising for the test.', ['I revise for the test.', 'I have revised.', 'I will revise.'], '🕗'],
  ['She grew ___ in a small village by the sea.', 'up', ['on', 'in', 'at'], '🌊']], 'past simple and past continuous');
const ENG12_CULT = dlg4('Thế giới nhiều màu|Many cultures, one world', [
  ['Tet is ___ most important festival in Viet Nam.', 'the', ['a', 'an', '(no article)'], '🎆'],
  ['She is ___ university student from Japan.', 'a', ['an', 'the', '(no article)'], '🎓'],
  ['It takes ___ hour to get to the cultural centre.', 'an', ['a', 'the', '(no article)'], '⏰'],
  ['___ Netherlands is famous for its tulips.', 'The', ['A', 'An', '(no article)'], '🌷'],
  ['They often have ___ dinner at seven.', '(no article)', ['a', 'an', 'the'], '🍽️'],
  ['Living abroad, many students experience culture ___.', 'shock', ['shop', 'shake', 'share'], '😮'],
  ['Cultural ___ makes our world more interesting.', 'diversity', ['diverse', 'diversify', 'divide'], '🌏'],
  ['Ao dai is the traditional ___ of Viet Nam.', 'costume', ['custom', 'customer', 'cost'], '👗'],
  ['It is a ___ in Viet Nam to visit relatives at Tet.', 'custom', ['costume', 'cushion', 'curtain'], '🏮'],
  ['People around the world are becoming more connected thanks to ___.', 'globalisation', ['pollution', 'isolation', 'vacation'], '🌐'],
  ['We should keep our cultural ___ while learning from others.', 'identity', ['identify', 'identical', 'idea'], '🎎'],
  ['He can play ___ guitar very well.', 'the', ['a', 'an', 'some'], '🎸']], 'articles');
const ENG12_GREEN = dlg4('Sống xanh mỗi ngày|Green every day', [
  ['Our future depends ___ how we treat the planet.', 'on', ['in', 'at', 'for'], '🌍'],
  ['We should get rid ___ single-use plastic.', 'of', ['off', 'from', 'out'], '🥤'],
  ['Many families have switched ___ solar energy.', 'to', ['on', 'with', 'by'], '☀️'],
  ['He cycles to school every day, ___ helps reduce air pollution.', 'which', ['that', 'what', 'who'], '🚲'],
  ['They planted 500 trees, ___ made the whole village proud.', 'which', ['who', 'whom', 'where'], '🌳'],
  ['Remember to ___ off the lights when you leave.', 'turn', ['take', 'put', 'get'], '💡'],
  ['Paper, glass and metal can be ___.', 'recycled', ['recycling', 'recycle', 'recycles'], '♻️'],
  ['Your carbon ___ is the amount of CO₂ your activities produce.', 'footprint', ['footpath', 'football', 'footstep'], '👣'],
  ['Food leftovers can be turned into ___ for the garden.', 'compost', ['compose', 'compare', 'company'], '🌱'],
  ['Bring a ___ bag instead of using plastic ones.', 'reusable', ['useless', 'unused', 'misused'], '🛍️'],
  ['The government is trying to raise people\'s ___ of green living.', 'awareness', ['aware', 'unaware', 'awarely'], '📢'],
  ['We ran out ___ clean water during the drought.', 'of', ['off', 'from', 'with'], '💧']], 'verbs with prepositions and relative clauses');
const ENG12_URBAN = dlg4('Phố lớn lên|Growing cities', [
  ['The city ___ a lot since 2010.', 'has changed', ['changed', 'changes', 'is changing'], '🏙️'],
  ['It is the first time I ___ such a tall building.', 'have seen', ['see', 'saw', 'am seeing'], '🏢'],
  ['The ___ the city grows, the more crowded it becomes.', 'bigger', ['big', 'biggest', 'more big'], '📈'],
  ['The more cars there are, the ___ the air gets.', 'worse', ['bad', 'worst', 'badly'], '🚗'],
  ['More and ___ people are moving to cities.', 'more', ['most', 'much', 'many'], '🚶'],
  ['Houses in the city centre are getting ___ and more expensive.', 'more', ['most', 'much', 'very'], '🏠'],
  ['Many young people leave rural areas to ___ jobs in cities.', 'seek', ['sick', 'sink', 'seat'], '💼'],
  ['Traffic ___ is a serious problem at rush hour.', 'congestion', ['suggestion', 'question', 'digestion'], '🚦'],
  ['The city needs better ___, such as roads, bridges and hospitals.', 'infrastructure', ['instruction', 'information', 'invitation'], '🌉'],
  ['The cost of ___ in big cities is very high.', 'living', ['life', 'live', 'lively'], '💰'],
  ['Urbanisation has led to a shortage of affordable ___.', 'housing', ['household', 'housework', 'housewife'], '🏘️'],
  ['How long has your family lived here?', 'Since 2015.', ['In 2015.', 'For 2015.', 'Until 2015.'], '📅']], 'present perfect and double comparatives');
const ENG12_WORK = dlg4('Thế giới việc làm|Work life', [
  ['She applied for the job, ___ she didn\'t get it.', 'but', ['so', 'because', 'or'], '📄'],
  ['He was offered the job ___ he had good communication skills.', 'because', ['but', 'so', 'although'], '🤝'],
  ['___ the salary was low, she accepted the job.', 'Although', ['Because', 'So', 'But'], '💵'],
  ['You must wear a uniform, ___ you will not be allowed in.', 'or', ['and', 'so', 'because'], '👔'],
  ['I\'ll send my CV ___ I finish writing it.', 'as soon as', ['although', 'so', 'but'], '📧'],
  ['"He works hard." is a ___ sentence.', 'simple', ['compound', 'complex', 'compound-complex'], '🔤'],
  ['Applicants should send a CV and a covering ___.', 'letter', ['later', 'ladder', 'litter'], '✉️'],
  ['She has a lot of ___ in teaching young children.', 'experience', ['experiment', 'expense', 'expert'], '👩‍🏫'],
  ['Nurses often have to work night ___.', 'shifts', ['shafts', 'shelves', 'sheets'], '🌙'],
  ['He gets a ___ of two million dong for good performance.', 'bonus', ['bone', 'bond', 'bottom'], '🎁'],
  ['The job is ___; you will learn a lot from it.', 'rewarding', ['rewarded', 'reward', 'rewards'], '🌟'],
  ['When can you start working?', 'I can start next Monday.', ['I started yesterday.', 'Yes, I can.', 'For two years.'], '🗓️']], 'simple, compound and complex sentences');
const ENG12_AI = dlg4('Trí tuệ nhân tạo và mình|AI and me', [
  ['I had the technician ___ my laptop.', 'repair', ['repaired', 'to repair', 'repairing'], '💻'],
  ['She got her brother ___ the app for her.', 'to install', ['install', 'installed', 'installing'], '📲'],
  ['We had the robot ___ last week.', 'programmed', ['program', 'to program', 'programming'], '🤖'],
  ['He got his phone ___ at the shop.', 'fixed', ['fix', 'to fix', 'fixing'], '📱'],
  ['The teacher had the students ___ a chatbot.', 'design', ['designed', 'to design', 'designing'], '👩‍💻'],
  ['AI can analyse huge amounts of ___ in seconds.', 'data', ['date', 'dairy', 'diary'], '📊'],
  ['A ___ is a program that can talk with humans.', 'chatbot', ['charger', 'chapter', 'channel'], '💬'],
  ['Self-driving cars use AI to ___ obstacles on the road.', 'detect', ['protect', 'direct', 'defect'], '🚘'],
  ['Robots can ___ humans in dangerous jobs.', 'replace', ['replay', 'repeat', 'reply'], '🏭'],
  ['Facial ___ is used to unlock many smartphones.', 'recognition', ['reception', 'recreation', 'reaction'], '🔓'],
  ['AI is capable ___ learning from experience.', 'of', ['to', 'for', 'with'], '🧠'],
  ['We should ___ our personal data when using AI tools.', 'protect', ['project', 'produce', 'promote'], '🔐']], 'active and passive causatives');
const ENG12_MEDIA = dlg4('Tin tức và bảng tin|News and feeds', [
  ['The news spread ___ quickly that everyone knew it within an hour.', 'so', ['such', 'too', 'very'], '📰'],
  ['It was ___ an interesting programme that I watched it twice.', 'such', ['so', 'too', 'very'], '📺'],
  ['He talks ___ he knew everything about the story.', 'as if', ['so that', 'such as', 'even'], '🗣️'],
  ['She presented the news ___ she had been taught.', 'as', ['so', 'such', 'than'], '🎤'],
  ['The film was ___ boring that we left early.', 'so', ['such', 'enough', 'much'], '🎬'],
  ['There were ___ many adverts that I turned off the TV.', 'so', ['such', 'too', 'very'], '📢'],
  ['Newspapers, TV and radio are forms of mass ___.', 'media', ['medium-sized', 'medicine', 'medal'], '📻'],
  ['Always check the ___ of information before sharing it.', 'source', ['sauce', 'course', 'force'], '🔎'],
  ['Fake ___ spreads quickly on social media.', 'news', ['new', 'newly', 'newer'], '⚠️'],
  ['Millions of ___ watched the live match last night.', 'viewers', ['views', 'viewing', 'viewed'], '👀'],
  ['The channel ___ the concert live to the whole country.', 'broadcast', ['broadened', 'breakfasted', 'bordered'], '📡'],
  ['The Internet lets us access information ___ and anywhere.', 'anytime', ['sometime', 'no time', 'overtime'], '🌐']], 'adverbial clauses of manner and result');
const ENG12_WILD = dlg4('Giữ muông thú|Wild and safe', [
  ['___ we protect their habitats, many species will die out.', 'Unless', ['If', 'When', 'Because'], '🐼'],
  ['If people stop buying ivory, fewer elephants ___ killed.', 'will be', ['are being', 'were', 'would have been'], '🐘'],
  ['Tigers are not ___ common as they used to be.', 'as', ['so much', 'than', 'more'], '🐯'],
  ['The situation is more serious ___ we thought.', 'than', ['as', 'that', 'then'], '📉'],
  ['You can visit the park ___ you follow the rules.', 'provided that', ['unless', 'although', 'so that'], '🌲'],
  ['Many animals are in danger of ___.', 'extinction', ['extension', 'exhibition', 'expression'], '🦏'],
  ['Sea turtles are an ___ species.', 'endangered', ['endanger', 'dangerous', 'danger'], '🐢'],
  ['A forest is the natural ___ of many wild animals.', 'habitat', ['habit', 'hobby', 'harbour'], '🌳'],
  ['Illegal ___ of wild animals must be stopped.', 'hunting', ['haunting', 'heating', 'hurting'], '🚫'],
  ['The centre rescues animals and ___ them back into the wild.', 'releases', ['relaxes', 'relates', 'reduces'], '🦜'],
  ['Wildlife ___ helps to keep nature in balance.', 'conservation', ['conversation', 'construction', 'competition'], '⚖️'],
  ['The monkeys here are as playful ___ children.', 'as', ['than', 'like as', 'so'], '🐒']], 'adverbial clauses of condition and comparison');
const ENG12_CAREER = dlg4('Con đường nghề|Career map', [
  ['I can\'t put up ___ the noise in this office.', 'with', ['on', 'for', 'at'], '🙉'],
  ['She came up ___ a brilliant idea for the project.', 'with', ['to', 'on', 'for'], '💡'],
  ['It is hard to keep up ___ changes in technology.', 'with', ['on', 'at', 'for'], '🏃'],
  ['We are looking forward ___ hearing from you.', 'to', ['for', 'at', 'on'], '📬'],
  ['He gets on well ___ all his colleagues.', 'with', ['to', 'for', 'at'], '🤝'],
  ['She dropped out ___ university to start her own business.', 'of', ['from', 'off', 'at'], '🎓'],
  ['We have run out ___ printer paper.', 'of', ['off', 'from', 'with'], '🖨️'],
  ['You need to make up ___ the time you have lost.', 'for', ['with', 'to', 'on'], '⏳'],
  ['Children often look up ___ their parents as role models.', 'to', ['at', 'for', 'on'], '👨‍👩‍👧'],
  ['After leaving school, he did an ___ to become an electrician.', 'apprenticeship', ['appointment', 'application', 'appearance'], '🔧'],
  ['A ___ school trains students for a particular job.', 'vocational', ['vacation', 'vocal', 'various'], '🏫'],
  ['What do you want to be in the future?', 'I\'d like to be an engineer.', ['I\'d like to be a nurse.', 'I\'d like to be a designer.', 'I\'m not sure yet.'], '👷', {all:true, re:'That sounds great!'}]], 'three-word phrasal verbs');
const ENG12_LEARN = dlg4('Học mãi|Never stop learning', [
  ['"Read more books," the teacher said. → The teacher told us ___ more books.', 'to read', ['read', 'reading', 'reads'], '📚'],
  ['"Don\'t give up," she said. → She encouraged me ___ up.', 'not to give', ['to not giving', 'don\'t give', 'not giving'], '💪'],
  ['"You should take an online course." → He advised me ___ an online course.', 'to take', ['take', 'taking', 'took'], '💻'],
  ['"Could you lend me your notes?" → She asked me ___ her my notes.', 'to lend', ['lend', 'lending', 'lent'], '📝'],
  ['"I\'ll help you with your essay." → He offered ___ me with my essay.', 'to help', ['help', 'helping', 'helped'], '🙋'],
  ['"Don\'t be late," she said. → She warned us ___ late.', 'not to be', ['to be', 'don\'t be', 'not being'], '⏰'],
  ['"Let\'s join the evening class." → She suggested ___ the evening class.', 'joining', ['to join', 'join', 'joined'], '🌆'],
  ['Lifelong learning means learning ___ your life.', 'throughout', ['though', 'through to', 'thorough'], '♾️'],
  ['Online courses are ___; you can study at any time.', 'flexible', ['flexibly', 'flexibility', 'inflexible'], '🕒'],
  ['Learning new skills keeps you ___ and confident.', 'motivated', ['motivate', 'motivation', 'motive'], '🌟'],
  ['He is over sixty, but he is still eager ___ new things.', 'to learn', ['learn', 'learning', 'learned'], '👴'],
  ['It is never too late ___ learning.', 'to start', ['start', 'starting', 'started'], '🚀']], 'reported orders, requests and advice');
const ENG12_X = [ENG12_LIFE, ENG12_CULT, ENG12_GREEN, ENG12_URBAN, ENG12_WORK, ENG12_AI, ENG12_MEDIA, ENG12_WILD, ENG12_CAREER, ENG12_LEARN];
const ENG = {
  mn:[listenPick(ANIMALS), listenPick(FRUITS), listenPick(VEHICLES), colorQ, countEn(5), ...ENG_MN_X],
  1:[eg1Listen, eg1Listen, eg1PicWord, eg1PicWord, ...ENG1_X],
  2:[picWord(EN_BODY.map(x=>[x[0],x[1]]),'My body|My body'), picWord(EN_WEATHER.map(x=>[x[0],x[1]]),'Weather|Weather'), picWord(EN_SCHOOL.map(x=>[x[0],x[1]]),'School things|School things'), picWord(EN_PICS), ...ENG2_X],
  3:[articleQ, pluralQ3, BE_Q, dayAfter, picWord(EN_PICS), numWord, ...ENG3_X],
  4:[presentSimple4, clockQ, monthAfter, pluralQ3, PREP, verbMeaning4, ...ENG4_X],   // bản 187: số nhiều chạm tranh (luôn viết đúng), động từ của lớp 4
  5:[presentCont5, pastSimple5, PREP, presentSimple4, verbMeaning5, ...ENG5_X],   // bản 187: bỏ so sánh; phương án chỉ là từ thật
  6:[presentSimple, presentCont, muchMany, comparative, superlative, PREP, ...ENG6_X],
  7:[pastSimple, irregular(3), comparative, superlative, muchMany, ...ENG7_X],
  8:[GERUND, irregular(4), pastSimple, SYN, ...ENG8_X],
  9:[WISH, RELATIVE, presentPerfect, irregular(4), REPORTED, ...ENG9_X],
  10:[WORDFORM, PASSIVE, COND, RELATIVE, REPORTED, TENSES, PHRASAL, MAKEDO, ADJPREP, CONNECT, ...ENG10_X],
  11:[WORDFORM_B2, GERUND_B2, COND, irregular(4), TENSES, PHRASAL, MAKEDO, ADJPREP, CONNECT, MODALS, ...ENG11_X],
  12:[WORDFORM_B2, PASSIVE, COND, RELATIVE, GERUND_B2, REPORTED, PHRASAL, ADJPREP, CONNECT, MODALS, ...ENG12_X]
};
/* bản 187 (L0/P0/R0): phần Mở rộng – cấu trúc ngoài sách của lớp đó, chỉ trộn vào khi bố mẹ bật settings.enExtra (mặc định tắt) */
const ENG_EXTRA = {7:[USEDTO], 8:[USEDTO, presentPerfect], 9:[PASSIVE, COND, TENSES, TAGS, MODALS], 10:[SYN, ANT], 11:[SYN, ANT, TAGS], 12:[SYN, ANT, INVERSION]};
Object.keys(ENG_EXTRA).forEach(g=>{ const core=ENG[g]; Object.defineProperty(ENG, g, {enumerable:true, configurable:true, get(){ return settings.enExtra===true ? core.concat(ENG_EXTRA[g]) : core; }}); });
/* =========================================================
   KIỂU CÂU MỚI CHO TIẾNG ANH mn–5 (js/formats.js). Bài có lang:'en' → chạm thẻ đọc giọng tiếng Anh.
   ========================================================= */
const en = text => ({lang:'en', text});
const eUniqL = w => /^[a-z]+$/.test(w) && new Set(w).size===w.length;
const eSpell = (list, min, max) => () => { const [e,w]=pick(list.filter(([,w])=>eUniqL(w) && w.length>=min && w.length<=max));
  return {fmt:'order', lang:'en', topic:T('Spelling|Spelling'), key:'spell:'+w, show:`<span class="emo">${e}</span>`, items:[...w], rightSay:en(w),
    ask:[tr('Bé chạm các chữ cái để ghép thành từ','Tap the letters to spell'), en(w)]}; };
const ePicMatch = (list, topic, n=3) => () => { const t=fMatch(topic, [tr('Bé nối mỗi hình với từ tiếng Anh của nó nhé!','Match each picture with its word!')], list.map(x=>[x[0], x[1]]), n);
  t.lang='en'; t.names={}; t.pairs.forEach(([e,w])=>{ t.names[e]=w; t.names[w]=w; }); return t; };
const eSeq = (list, topic, what) => () => { const i=rnd(list.length-3), items=list.slice(i, i+4);   // không vòng qua cuối danh sách (Dec → Jan)
  return {fmt:'order', lang:'en', topic, key:'seq:'+items[0], items, ask:tr(`Bé chạm các ${what} theo đúng thứ tự nhé!`, `Tap the ${what} in order!`)}; };
// tên giỏ viết tiếng Việt (giao diện tiếng Việt) thì đọc giọng Việt, không bọc giọng tiếng Anh
const eGroup = (topic, ask, groups) => { const t=fGroup(topic, ask, groups, 3); t.lang='en';
  t.groups.forEach((g,i)=>{ if(groups[i].vi) g.say={lang:'vi', text:g.name}; }); return t; };
const E_PICS3 = [...ANIMALS, ...FRUITS].map(x=>[x[0], x[3]]);
const ENG_TASKS = {
  mn: [
    () => { const all=shuffle(ANIMALS.slice()).slice(0,5), Q=all[0];
      return {fmt:'find', lang:'en', move:'walk', topic:T('Listen and tap|Listen and tap'), key:'find:'+Q[3], rightSay:en(Q[3]),
        scene:all.map(x=>({e:x[0], ok:x===Q, say:x[3]})), ask:[tr('Bé nghe và chạm vào','Listen and tap the'), en(Q[3])]}; },
    () => { const F=pick(FRUITS), k=randInt(2,3), others=shuffle(FRUITS.filter(x=>x!==F)).slice(0,6-k), name=enPl(F[3]);   // EN-FIX: strawberries, peaches (không strawberrys, peachs)
      return {fmt:'find', lang:'en', move:'float', topic:T('Find them all|Find them all'), key:'find:all:'+F[3], rightSay:en(name),
        scene:[...Array(k)].map(()=>({e:F[0], ok:true, say:F[3]})).concat(others.map(x=>({e:x[0], ok:false}))), ask:[tr('Bé chạm vào tất cả','Tap all the'), en(name)]}; },
    () => { const A=shuffle(ANIMALS.slice()).slice(0,3), F=shuffle(FRUITS.slice()).slice(0,3);
      return {fmt:'group', lang:'en', topic:T('Animals or fruits|Animals or fruits'), key:'group:af:'+[...A,...F].map(x=>x[3]).sort().join(','),
        groups:[{name:'animals', ic:'🐾'},{name:'fruits', ic:'🧺'}], items:[...A.map(x=>({e:x[0], g:0, say:x[3]})), ...F.map(x=>({e:x[0], g:1, say:x[3]}))],
        ask:[tr('Bé kéo con vật vào giỏ','Drag the'), en('animals'), tr(', trái cây vào giỏ',', and the'), en('fruits'), tr('nhé!','to their baskets!')]}; }
  ],
  1: [ () => { const T0=eg1Topics().filter(t=>t.words.filter(w=>w[0][0]!=='#').length>=4), t=T0.length ? pick(T0) : null;   // bản 182: theo chủ đề lớp 1, ghép chữ dời sang lớp 2
         if(!t) return ePicMatch(E_PICS3, T('Animals & fruits|Animals & fruits'))(); return ePicMatch(t.words.filter(w=>w[0][0]!=='#').map(w=>[w[0], w[1]]), T(eg1Name(t)))(); },
       () => { const T0=eg1Topics().filter(t=>t.words.filter(w=>w[0][0]!=='#').length>=5), t=T0.length ? pick(T0) : null; if(!t) return null;
         const all=shuffle(t.words.filter(w=>w[0][0]!=='#')).slice(0,5), Q=all[0];
         return {fmt:'find', lang:'en', move:'walk', topic:T(eg1Name(t)), key:'find:g1:'+Q[1], rightSay:en(Q[1]),
           scene:all.map(x=>({e:x[0], ok:x===Q, say:x[1]})), ask:[tr('Bé nghe và chạm vào','Listen and tap'), en(Q[1])]}; } ],
  2: [ () => ePicMatch(pick([EN_BODY, EN_WEATHER, EN_SCHOOL]), T('Words|Words'), 3)(),
       eSpell([...EN_BODY, ...EN_WEATHER, ...EN_SCHOOL, ...E_PICS3], 3, 4),
       eSpell([['🐱','cat'],['🐶','dog'],['🐷','pig'],['🐄','cow'],['🐔','hen'],['🦊','fox'],['☀️','sun'],['🚌','bus'],['🐝','bee'],['🥚','egg']], 3, 3) ],   // ghép chữ 3 chữ cái: chuyển từ lớp 1 (bản 182)
  3: [ () => eGroup(T('a / an|a / an'), tr('Bé kéo mỗi từ vào giỏ "a" hoặc giỏ "an" nhé!','Sort the words: "a" or "an"?'), [{name:'a', words:A_WORDS},{name:'an', words:AN_WORDS}]),
       () => { const t=fMatch(T('Plurals|Plurals'), tr('Bé nối mỗi từ với dạng số nhiều của nó nhé!','Match each word with its plural!'), PLURALS_REG.map(x=>[x[1], x[2]]), 4); t.lang='en'; return t; },   // lớp 3: chỉ số nhiều có quy tắc
       eSeq(DAYS, T('Days of the week|Days of the week'), tr('ngày trong tuần','days')) ],
  4: [ eSeq(MONTHS, T('Months|Months'), tr('tháng','months')),
       () => { const t=fMatch(T('Verbs|Verbs'), tr('Bé nối mỗi động từ với nghĩa tiếng Việt của nó nhé!','Match each verb with its meaning!'), V4.map(v=>[v[0], v[5]]), 4);
         t.lang='en'; t.names={}; t.pairs.forEach(([a,b])=>{ t.names[a]=a; t.names[b]={lang:'vi', text:b}; }); return t; },
       ],   // bản 187: much/many để lớp 6–7
  5: [ () => { const t=fMatch(T('Past simple|Past simple'), tr('Bé nối mỗi động từ với dạng quá khứ của nó nhé!','Match each verb with its past form!'), VERBS5.filter(v=>v[0]!==v[3]).map(v=>[v[0], v[3]]), 4); t.lang='en'; return t; },
       () => eGroup(T('Regular / irregular|Regular / irregular'), tr('Bé kéo mỗi động từ vào giỏ có quy tắc hoặc bất quy tắc nhé!','Sort the verbs: regular or irregular?'),
         [{name:tr('Có quy tắc','Regular'), vi:LANG==='vi', words:VERBS5.filter(REGULAR).map(v=>v[0])},{name:tr('Bất quy tắc','Irregular'), vi:LANG==='vi', words:VERBS5.filter(v=>!REGULAR(v)).map(v=>v[0])}]),
       () => { const [pic, ...items]=pick(ORDER5);   // bản 187: câu soạn sẵn có tranh và trạng từ tần suất (không ghép ngẫu nhiên)
         return {fmt:'order', lang:'en', topic:T('Present simple|Present simple'), key:'sent:'+items.join(' '), items, rightSay:en(items.join(' ')), pic,
           ask:tr('Bé chạm các từ theo đúng thứ tự để thành câu nhé!','Tap the words in order to make a sentence!')}; } ]
};
/* =========================================================
   TỪ ĐIỂN TIẾNG ANH NHỎ: phiên âm IPA (giọng Anh) + nghĩa tiếng Việt cho các từ dùng trong trò Tiếng Anh.
   Mỗi dòng: từ|phiên âm|nghĩa. Dạng số nhiều, -s, -ing, -ed được suy ra từ từ gốc (xem enLookup).
   ========================================================= */
const EN_RAW = `
doll|dɒl|búp bê
kite|kaɪt|cái diều
bath|bɑːθ|bồn tắm
hi|haɪ|chào
photo|ˈfəʊtəʊ|tấm ảnh
bunny|ˈbʌni|thỏ con
little|ˈlɪtl|nhỏ, bé
count|kaʊnt|đếm
line|laɪn|hàng, dòng
these|ðiːz|những cái này
love|lʌv|yêu
jump|dʒʌmp|nhảy
stamp|stæmp|dậm (chân)
shake|ʃeɪk|lắc
roll|rəʊl|lăn, xoay
body|ˈbɒdi|cơ thể
meow|miˈaʊ|meo meo
woof|wʊf|gâu gâu
quack|kwæk|cạp cạp
moo|muː|ò ò
ribbit|ˈrɪbɪt|ộp ộp
head|hed|cái đầu
tummy|ˈtʌmi|cái bụng
i|aɪ|tôi
you|juː|bạn
he|hiː|anh ấy
she|ʃiː|cô ấy
it|ɪt|nó
we|wiː|chúng tôi
they|ðeɪ|họ
me|miː|tôi
my|maɪ|của tôi
your|jɔː|của bạn
his|hɪz|của anh ấy
her|hɜː|của cô ấy
our|ˈaʊə|của chúng tôi
their|ðeə|của họ
yourself|jɔːˈself|chính bạn
this|ðɪs|cái này
that|ðæt|cái kia
there|ðeə|ở đó, có
here|hɪə|ở đây
a|ə|một
an|ən|một
the|ðə|
is|ɪz|là, thì
am|æm|là
are|ɑː|là
was|wɒz|đã là, đã ở
were|wɜː|đã là, đã ở
be|biː|là, ở
do|duː|làm
does|dʌz|làm
did|dɪd|đã làm
have|hæv|có
has|hæz|có
had|hæd|đã có
can|kæn|có thể
can't|kɑːnt|không thể
will|wɪl|sẽ
won't|wəʊnt|sẽ không
would|wʊd|muốn, sẽ
should|ʃʊd|nên
shouldn't|ˈʃʊdnt|không nên
may|meɪ|có thể, được phép
don't|dəʊnt|đừng, không
didn't|ˈdɪdnt|đã không
isn't|ˈɪznt|không phải
aren't|ɑːnt|không phải
wasn't|ˈwɒznt|đã không
i'm|aɪm|tôi là
i'd|aɪd|tôi muốn
it's|ɪts|nó là
he's|hiːz|anh ấy là
she's|ʃiːz|cô ấy là
we'll|wiːl|chúng tôi sẽ
they're|ðeə|họ là
what's|wɒts|là gì
where's|weəz|ở đâu
who's|huːz|là ai
when's|wenz|là khi nào
name's|neɪmz|tên là
what|wɒt|cái gì
where|weə|ở đâu
when|wen|khi nào
who|huː|ai
why|waɪ|tại sao
how|haʊ|thế nào
which|wɪtʃ|cái nào
yes|jes|có, vâng
no|nəʊ|không
not|nɒt|không
ok|ˌəʊˈkeɪ|được
and|ænd|và
or|ɔː|hoặc
because|bɪˈkɒz|bởi vì
so|səʊ|vì vậy
than|ðæn|hơn
to|tuː|đến, để
in|ɪn|trong
on|ɒn|trên
at|æt|ở, lúc
of|ɒv|của
from|frɒm|từ
with|wɪð|với
by|baɪ|bằng, bên cạnh
for|fɔː|cho
about|əˈbaʊt|về, khoảng
under|ˈʌndə|dưới
behind|bɪˈhaɪnd|phía sau
between|bɪˈtwiːn|ở giữa
near|nɪə|gần
opposite|ˈɒpəzɪt|đối diện
next|nekst|tiếp theo, bên cạnh
along|əˈlɒŋ|dọc theo
up|ʌp|lên
down|daʊn|xuống
out|aʊt|ra ngoài
off|ɒf|tắt, rời khỏi
after|ˈɑːftə|sau
ago|əˈɡəʊ|trước đây
left|left|bên trái
right|raɪt|bên phải, đúng
straight|streɪt|thẳng
corner|ˈkɔːnə|góc
end|end|cuối
many|ˈmeni|nhiều
much|mʌtʃ|nhiều
some|sʌm|một ít
more|mɔː|hơn, thêm
most|məʊst|nhất
very|ˈveri|rất
too|tuː|quá, cũng
only|ˈəʊnli|chỉ
lot|lɒt|nhiều
every|ˈevri|mỗi
always|ˈɔːlweɪz|luôn luôn
usually|ˈjuːʒuəli|thường xuyên
often|ˈɒfn|thường
sometimes|ˈsʌmtaɪmz|thỉnh thoảng
never|ˈnevə|không bao giờ
once|wʌns|một lần
twice|twaɪs|hai lần
time|taɪm|thời gian, lần
please|pliːz|làm ơn
thank|θæŋk|cảm ơn
sorry|ˈsɒri|xin lỗi
hello|həˈləʊ|xin chào
goodbye|ɡʊdˈbaɪ|tạm biệt
bye|baɪ|tạm biệt
excuse|ɪkˈskjuːz|xin lỗi (cho hỏi)
fine|faɪn|khoẻ, ổn
good|ɡʊd|tốt
nice|naɪs|đẹp, dễ chịu
great|ɡreɪt|tuyệt vời
zero|ˈzɪərəʊ|số không
one|wʌn|một
two|tuː|hai
three|θriː|ba
four|fɔː|bốn
five|faɪv|năm
six|sɪks|sáu
seven|ˈsevn|bảy
eight|eɪt|tám
nine|naɪn|chín
ten|ten|mười
eleven|ɪˈlevn|mười một
twelve|twelv|mười hai
thirteen|ˌθɜːˈtiːn|mười ba
fourteen|ˌfɔːˈtiːn|mười bốn
fifteen|ˌfɪfˈtiːn|mười lăm
sixteen|ˌsɪksˈtiːn|mười sáu
seventeen|ˌsevnˈtiːn|mười bảy
eighteen|ˌeɪˈtiːn|mười tám
nineteen|ˌnaɪnˈtiːn|mười chín
twenty|ˈtwenti|hai mươi
thirty|ˈθɜːti|ba mươi
forty|ˈfɔːti|bốn mươi
fifty|ˈfɪfti|năm mươi
thousand|ˈθaʊznd|nghìn
first|fɜːst|thứ nhất
second|ˈsekənd|thứ hai
third|θɜːd|thứ ba
fourth|fɔːθ|thứ tư
fifth|fɪfθ|thứ năm
sixth|sɪksθ|thứ sáu
seventh|ˈsevnθ|thứ bảy
eighth|eɪtθ|thứ tám
ninth|naɪnθ|thứ chín
tenth|tenθ|thứ mười
eleventh|ɪˈlevnθ|thứ mười một
twelfth|twelfθ|thứ mười hai
twentieth|ˈtwentiəθ|thứ hai mươi
monday|ˈmʌndeɪ|thứ Hai
tuesday|ˈtjuːzdeɪ|thứ Ba
wednesday|ˈwenzdeɪ|thứ Tư
thursday|ˈθɜːzdeɪ|thứ Năm
friday|ˈfraɪdeɪ|thứ Sáu
saturday|ˈsætədeɪ|thứ Bảy
sunday|ˈsʌndeɪ|Chủ nhật
january|ˈdʒænjuəri|tháng Một
february|ˈfebruəri|tháng Hai
march|mɑːtʃ|tháng Ba
april|ˈeɪprəl|tháng Tư
may|meɪ|tháng Năm; có thể
june|dʒuːn|tháng Sáu
july|dʒuˈlaɪ|tháng Bảy
august|ˈɔːɡəst|tháng Tám
september|sepˈtembə|tháng Chín
october|ɒkˈtəʊbə|tháng Mười
november|nəʊˈvembə|tháng Mười một
december|dɪˈsembə|tháng Mười hai
day|deɪ|ngày
week|wiːk|tuần
weekend|ˌwiːkˈend|cuối tuần
year|jɪə|năm
hour|ˈaʊə|giờ
minute|ˈmɪnɪt|phút
o'clock|əˈklɒk|giờ đúng
today|təˈdeɪ|hôm nay
tomorrow|təˈmɒrəʊ|ngày mai
yesterday|ˈjestədeɪ|hôm qua
morning|ˈmɔːnɪŋ|buổi sáng
afternoon|ˌɑːftəˈnuːn|buổi chiều
night|naɪt|đêm
last|lɑːst|vừa qua, cuối
late|leɪt|muộn
later|ˈleɪtə|sau đó
future|ˈfjuːtʃə|tương lai
spring|sprɪŋ|mùa xuân
summer|ˈsʌmə|mùa hè
autumn|ˈɔːtəm|mùa thu
winter|ˈwɪntə|mùa đông
season|ˈsiːzn|mùa
weather|ˈweðə|thời tiết
sunny|ˈsʌni|có nắng
rainy|ˈreɪni|có mưa
cloudy|ˈklaʊdi|nhiều mây
windy|ˈwɪndi|có gió
snowy|ˈsnəʊi|có tuyết
stormy|ˈstɔːmi|có bão
foggy|ˈfɒɡi|có sương mù
hot|hɒt|nóng
cold|kəʊld|lạnh
warm|wɔːm|ấm
cool|kuːl|mát
red|red|màu đỏ
blue|bluː|màu xanh dương
green|ɡriːn|màu xanh lá
yellow|ˈjeləʊ|màu vàng
orange|ˈɒrɪndʒ|màu cam, quả cam
pink|pɪŋk|màu hồng
purple|ˈpɜːpl|màu tím
brown|braʊn|màu nâu
black|blæk|màu đen
white|waɪt|màu trắng
color|ˈkʌlə|màu sắc
colour|ˈkʌlə|màu sắc
big|bɪɡ|to
small|smɔːl|nhỏ
large|lɑːdʒ|rộng, lớn
tall|tɔːl|cao
short|ʃɔːt|thấp, ngắn
long|lɒŋ|dài
old|əʊld|già, cũ
young|jʌŋ|trẻ
new|njuː|mới
fast|fɑːst|nhanh
slow|sləʊ|chậm
strong|strɒŋ|khoẻ
heavy|ˈhevi|nặng
easy|ˈiːzi|dễ
far|fɑː|xa
bad|bæd|xấu, tệ
better|ˈbetə|tốt hơn
best|best|tốt nhất
worse|wɜːs|tệ hơn
worst|wɜːst|tệ nhất
happy|ˈhæpi|vui
sad|sæd|buồn
angry|ˈæŋɡri|tức giận
scared|skeəd|sợ
surprised|səˈpraɪzd|ngạc nhiên
sleepy|ˈsliːpi|buồn ngủ
hungry|ˈhʌŋɡri|đói
tired|ˈtaɪəd|mệt
sick|sɪk|ốm
ill|ɪl|ốm
kind|kaɪnd|tốt bụng; loại
clever|ˈklevə|thông minh
brave|breɪv|dũng cảm
friendly|ˈfrendli|thân thiện
quiet|ˈkwaɪət|yên tĩnh
noisy|ˈnɔɪzi|ồn ào
busy|ˈbɪzi|bận rộn, nhộn nhịp
peaceful|ˈpiːsfl|yên bình
beautiful|ˈbjuːtɪfl|đẹp
expensive|ɪkˈspensɪv|đắt
exciting|ɪkˈsaɪtɪŋ|thú vị, sôi động
interesting|ˈɪntrəstɪŋ|thú vị
favourite|ˈfeɪvərɪt|yêu thích
lucky|ˈlʌki|may mắn
foreign|ˈfɒrən|nước ngoài
main|meɪn|chính
fun|fʌn|vui
mother|ˈmʌðə|mẹ
father|ˈfɑːðə|bố
mum|mʌm|mẹ
dad|dæd|bố
parent|ˈpeərənt|bố hoặc mẹ
brother|ˈbrʌðə|anh, em trai
sister|ˈsɪstə|chị, em gái
baby|ˈbeɪbi|em bé
grandma|ˈɡrænmɑː|bà
grandpa|ˈɡrænpɑː|ông
grandmother|ˈɡrænmʌðə|bà
grandfather|ˈɡrænfɑːðə|ông
grandparent|ˈɡrænpeərənt|ông bà
friend|frend|bạn
child|tʃaɪld|đứa trẻ
children|ˈtʃɪldrən|trẻ em
children's|ˈtʃɪldrənz|của trẻ em
man|mæn|người đàn ông
men|men|những người đàn ông
woman|ˈwʊmən|người phụ nữ
women|ˈwɪmɪn|những người phụ nữ
girl|ɡɜːl|bé gái
boy|bɔɪ|bé trai
people|ˈpiːpl|mọi người
name|neɪm|tên
family|ˈfæməli|gia đình
teacher|ˈtiːtʃə|giáo viên
doctor|ˈdɒktə|bác sĩ
nurse|nɜːs|y tá
dentist|ˈdentɪst|nha sĩ
farmer|ˈfɑːmə|nông dân
worker|ˈwɜːkə|công nhân
driver|ˈdraɪvə|tài xế
cook|kʊk|đầu bếp; nấu ăn
pilot|ˈpaɪlət|phi công
firefighter|ˈfaɪəfaɪtə|lính cứu hoả
police|pəˈliːs|cảnh sát
officer|ˈɒfɪsə|sĩ quan, nhân viên
artist|ˈɑːtɪst|hoạ sĩ
writer|ˈraɪtə|nhà văn
astronaut|ˈæstrənɔːt|phi hành gia
architect|ˈɑːkɪtekt|kiến trúc sư
job|dʒɒb|nghề nghiệp
work|wɜːk|làm việc
eye|aɪ|mắt
nose|nəʊz|mũi
ear|ɪə|tai
mouth|maʊθ|miệng
hand|hænd|bàn tay
foot|fʊt|bàn chân
feet|fiːt|hai bàn chân
leg|leɡ|chân
tooth|tuːθ|răng
teeth|tiːθ|những cái răng
heart|hɑːt|trái tim
throat|θrəʊt|họng
stomach|ˈstʌmək|bụng, dạ dày
headache|ˈhedeɪk|đau đầu
toothache|ˈtuːθeɪk|đau răng
fever|ˈfiːvə|sốt
sore|sɔː|đau
ache|eɪk|cơn đau
matter|ˈmætə|vấn đề
rest|rest|nghỉ ngơi
school|skuːl|trường học
class|klɑːs|lớp
classroom|ˈklɑːsruːm|phòng học
grade|ɡreɪd|lớp, khối
lesson|ˈlesn|bài học, tiết học
subject|ˈsʌbdʒɪkt|môn học
homework|ˈhəʊmwɜːk|bài tập về nhà
break|breɪk|giờ ra chơi; làm vỡ
library|ˈlaɪbrəri|thư viện
playground|ˈpleɪɡraʊnd|sân chơi
yard|jɑːd|sân
board|bɔːd|bảng
book|bʊk|quyển sách
notebook|ˈnəʊtbʊk|quyển vở
pen|pen|bút mực
pencil|ˈpensl|bút chì
ruler|ˈruːlə|thước kẻ
crayon|ˈkreɪɒn|bút sáp màu
eraser|ɪˈreɪzə|cục tẩy
scissors|ˈsɪzəz|cái kéo
bag|bæɡ|cái cặp, túi
backpack|ˈbækpæk|ba lô
english|ˈɪŋɡlɪʃ|tiếng Anh
vietnamese|ˌvjetnəˈmiːz|tiếng Việt, người Việt
maths|mæθs|môn Toán
science|ˈsaɪəns|môn Khoa học
music|ˈmjuːzɪk|âm nhạc
art|ɑːt|môn Mĩ thuật
pe|ˌpiː ˈiː|môn Thể dục
vocabulary|vəˈkæbjələri|từ vựng
word|wɜːd|từ
question|ˈkwestʃən|câu hỏi
story|ˈstɔːri|câu chuyện
tale|teɪl|truyện kể
fairy|ˈfeəri|nàng tiên, thần tiên
comic|ˈkɒmɪk|truyện tranh
character|ˈkærəktə|nhân vật
picture|ˈpɪktʃə|bức tranh
film|fɪlm|bộ phim
cartoon|kɑːˈtuːn|phim hoạt hình
email|ˈiːmeɪl|thư điện tử
internet|ˈɪntənet|mạng Internet
computer|kəmˈpjuːtə|máy tính
tv|ˌtiː ˈviː|ti vi
phone|fəʊn|điện thoại
robot|ˈrəʊbɒt|rô-bốt
house|haʊs|ngôi nhà
home|həʊm|nhà
flat|flæt|căn hộ
room|ruːm|phòng
bedroom|ˈbedruːm|phòng ngủ
bathroom|ˈbɑːθruːm|phòng tắm
kitchen|ˈkɪtʃɪn|nhà bếp
living|ˈlɪvɪŋ|sinh hoạt (phòng khách)
garden|ˈɡɑːdn|khu vườn
floor|flɔː|tầng, sàn nhà
door|dɔː|cửa ra vào
window|ˈwɪndəʊ|cửa sổ
stairs|steəz|cầu thang
bed|bed|cái giường
chair|tʃeə|cái ghế
table|ˈteɪbl|cái bàn
lamp|læmp|cái đèn
clock|klɒk|đồng hồ
bookcase|ˈbʊkkeɪs|giá sách
box|bɒks|cái hộp
basket|ˈbɑːskɪt|cái giỏ
key|kiː|chìa khoá
umbrella|ʌmˈbrelə|cái ô
knife|naɪf|con dao
knives|naɪvz|những con dao
spoon|spuːn|cái thìa
bowl|bəʊl|cái bát
stove|stəʊv|bếp lò
matches|ˈmætʃɪz|diêm
fire|ˈfaɪə|lửa
light|laɪt|đèn, ánh sáng
address|əˈdres|địa chỉ
street|striːt|đường phố
town|taʊn|thị trấn
city|ˈsɪti|thành phố
village|ˈvɪlɪdʒ|làng
hometown|ˈhəʊmtaʊn|quê hương
country|ˈkʌntri|đất nước
countryside|ˈkʌntrisaɪd|vùng quê
island|ˈaɪlənd|hòn đảo
sea|siː|biển
seaside|ˈsiːsaɪd|bờ biển
beach|biːtʃ|bãi biển
bay|beɪ|vịnh
field|fiːld|cánh đồng
park|pɑːk|công viên
zoo|zuː|sở thú
museum|mjuˈziːəm|bảo tàng
stadium|ˈsteɪdiəm|sân vận động
cinema|ˈsɪnəmə|rạp chiếu phim
hospital|ˈhɒspɪtl|bệnh viện
pharmacy|ˈfɑːməsi|hiệu thuốc
office|ˈɒfɪs|văn phòng
factory|ˈfæktri|nhà máy
restaurant|ˈrestrɒnt|nhà hàng
bakery|ˈbeɪkəri|tiệm bánh
bookshop|ˈbʊkʃɒp|hiệu sách
supermarket|ˈsuːpəmɑːkɪt|siêu thị
station|ˈsteɪʃn|nhà ga, đồn
post|pəʊst|bưu điện
traffic|ˈtræfɪk|giao thông
kilometre|ˈkɪləmiːtə|ki-lô-mét
north|nɔːθ|phía bắc
car|kɑː|ô tô
bus|bʌs|xe buýt
bike|baɪk|xe đạp
bicycle|ˈbaɪsɪkl|xe đạp
train|treɪn|tàu hoả
plane|pleɪn|máy bay
airplane|ˈeəpleɪn|máy bay
helicopter|ˈhelɪkɒptə|trực thăng
ship|ʃɪp|tàu thuỷ
sailboat|ˈseɪlbəʊt|thuyền buồm
truck|trʌk|xe tải
taxi|ˈtæksi|xe tắc-xi
scooter|ˈskuːtə|xe tay ga, xe trượt
tractor|ˈtræktə|máy kéo
ambulance|ˈæmbjələns|xe cứu thương
rocket|ˈrɒkɪt|tên lửa
cat|kæt|con mèo
dog|dɒɡ|con chó
chicken|ˈtʃɪkɪn|con gà, thịt gà
duck|dʌk|con vịt
cow|kaʊ|con bò
pig|pɪɡ|con lợn
goat|ɡəʊt|con dê
horse|hɔːs|con ngựa
sheep|ʃiːp|con cừu
rabbit|ˈræbɪt|con thỏ
mouse|maʊs|con chuột
mice|maɪs|những con chuột
hamster|ˈhæmstə|chuột hamster
bird|bɜːd|con chim
parrot|ˈpærət|con vẹt
crow|krəʊ|con quạ
fish|fɪʃ|con cá
goldfish|ˈɡəʊldfɪʃ|cá vàng
frog|frɒɡ|con ếch
turtle|ˈtɜːtl|con rùa
crab|kræb|con cua
snail|sneɪl|con ốc sên
bee|biː|con ong
butterfly|ˈbʌtəflaɪ|con bướm
lion|ˈlaɪən|sư tử
tiger|ˈtaɪɡə|con hổ
bear|beə|con gấu
elephant|ˈelɪfənt|con voi
monkey|ˈmʌŋki|con khỉ
giraffe|dʒəˈrɑːf|hươu cao cổ
zebra|ˈzebrə|ngựa vằn
fox|fɒks|con cáo
panda|ˈpændə|gấu trúc
koala|kəʊˈɑːlə|gấu túi
penguin|ˈpeŋɡwɪn|chim cánh cụt
crocodile|ˈkrɒkədaɪl|cá sấu
whale|weɪl|cá voi
dolphin|ˈdɒlfɪn|cá heo
octopus|ˈɒktəpəs|bạch tuộc
apple|ˈæpl|quả táo
banana|bəˈnɑːnə|quả chuối
grapes|ɡreɪps|quả nho
mango|ˈmæŋɡəʊ|quả xoài
lemon|ˈlemən|quả chanh
peach|piːtʃ|quả đào
pear|peə|quả lê
melon|ˈmelən|quả dưa
watermelon|ˈwɔːtəmelən|quả dưa hấu
pineapple|ˈpaɪnæpl|quả dứa
strawberry|ˈstrɔːbəri|quả dâu tây
cherries|ˈtʃeriz|quả anh đào
coconut|ˈkəʊkənʌt|quả dừa
kiwi|ˈkiːwiː|quả kiwi
tomato|təˈmɑːtəʊ|quả cà chua
potato|pəˈteɪtəʊ|củ khoai tây
carrot|ˈkærət|củ cà rốt
corn|kɔːn|bắp ngô
cucumber|ˈkjuːkʌmbə|quả dưa chuột
pumpkin|ˈpʌmpkɪn|quả bí ngô
mushroom|ˈmʌʃruːm|cây nấm
lettuce|ˈletɪs|rau xà lách
broccoli|ˈbrɒkəli|bông cải xanh
eggplant|ˈeɡplɑːnt|quả cà tím
vegetable|ˈvedʒtəbl|rau củ
food|fuːd|thức ăn
rice|raɪs|cơm, gạo
bread|bred|bánh mì
noodles|ˈnuːdlz|mì, phở
egg|eɡ|quả trứng
milk|mɪlk|sữa
water|ˈwɔːtə|nước
juice|dʒuːs|nước ép
lemonade|ˌleməˈneɪd|nước chanh
salad|ˈsæləd|món rau trộn
cake|keɪk|bánh ngọt
cookie|ˈkʊki|bánh quy
pizza|ˈpiːtsə|bánh pizza
hamburger|ˈhæmbɜːɡə|bánh mì kẹp thịt
cheese|tʃiːz|phô mai
candy|ˈkændi|kẹo
sweets|swiːts|kẹo
chocolate|ˈtʃɒklət|sô-cô-la
honey|ˈhʌni|mật ong
soup|suːp|súp, canh
popcorn|ˈpɒpkɔːn|bỏng ngô
breakfast|ˈbrekfəst|bữa sáng
lunch|lʌntʃ|bữa trưa
dinner|ˈdɪnə|bữa tối
ice cream|ˌaɪs ˈkriːm|kem
mooncake|ˈmuːnkeɪk|bánh trung thu
ball|bɔːl|quả bóng
balloon|bəˈluːn|bóng bay
teddy|ˈtedi|gấu bông
puzzle|ˈpʌzl|trò xếp hình
dice|daɪs|xúc xắc
drum|drʌm|cái trống
guitar|ɡɪˈtɑː|đàn ghi-ta
piano|piˈænəʊ|đàn pi-a-nô
violin|ˌvaɪəˈlɪn|đàn vi-ô-lông
lantern|ˈlæntən|đèn lồng
flower|ˈflaʊə|bông hoa
tree|triː|cái cây
leaf|liːf|chiếc lá
leaves|liːvz|những chiếc lá
sun|sʌn|mặt trời
moon|muːn|mặt trăng
star|stɑː|ngôi sao
circle|ˈsɜːkl|hình tròn
square|skweə|hình vuông
triangle|ˈtraɪæŋɡl|hình tam giác
hat|hæt|cái mũ
cap|kæp|mũ lưỡi trai
shirt|ʃɜːt|áo sơ mi
dress|dres|váy
coat|kəʊt|áo khoác
jeans|dʒiːnz|quần bò
socks|sɒks|đôi tất
shoes|ʃuːz|đôi giày
scarf|skɑːf|khăn quàng
glasses|ˈɡlɑːsɪz|kính mắt
football|ˈfʊtbɔːl|bóng đá
basketball|ˈbɑːskɪtbɔːl|bóng rổ
badminton|ˈbædmɪntən|cầu lông
chess|tʃes|cờ vua
sport|spɔːt|thể thao
hobby|ˈhɒbi|sở thích
festival|ˈfestɪvl|lễ hội
party|ˈpɑːti|bữa tiệc
birthday|ˈbɜːθdeɪ|sinh nhật
picnic|ˈpɪknɪk|buổi dã ngoại
holiday|ˈhɒlədeɪ|kì nghỉ
trip|trɪp|chuyến đi
money|ˈmʌni|tiền
nationality|ˌnæʃəˈnæləti|quốc tịch
exercise|ˈeksəsaɪz|bài tập, thể dục
space|speɪs|vũ trụ
building|ˈbɪldɪŋ|toà nhà
thing|θɪŋ|đồ vật
go|ɡəʊ|đi
goes|ɡəʊz|đi
went|went|đã đi
come|kʌm|đến
get|ɡet|lấy, đến
take|teɪk|cầm, đi (xe)
took|tʊk|đã cầm, đã đi
give|ɡɪv|cho, tặng
make|meɪk|làm ra
put|pʊt|đặt
see|siː|nhìn thấy, gặp
saw|sɔː|đã nhìn thấy
look|lʊk|nhìn
watch|wɒtʃ|xem; đồng hồ đeo tay
listen|ˈlɪsn|nghe
read|riːd|đọc
write|raɪt|viết
draw|drɔː|vẽ
sing|sɪŋ|hát
sang|sæŋ|đã hát
dance|dɑːns|nhảy múa
play|pleɪ|chơi
run|rʌn|chạy
walk|wɔːk|đi bộ
swim|swɪm|bơi
ride|raɪd|đi (xe đạp), cưỡi
fly|flaɪ|bay
climb|klaɪm|leo trèo
sit|sɪt|ngồi
stand|stænd|đứng
open|ˈəʊpən|mở
close|kləʊz|đóng
touch|tʌtʃ|chạm
raise|reɪz|giơ lên
turn|tɜːn|rẽ, quay
stop|stɒp|dừng lại
eat|iːt|ăn
ate|et|đã ăn
drink|drɪŋk|uống
sleep|sliːp|ngủ
wash|wɒʃ|rửa
brush|brʌʃ|chải, đánh (răng)
clean|kliːn|lau dọn; sạch
help|help|giúp đỡ
like|laɪk|thích
want|wɒnt|muốn
think|θɪŋk|nghĩ
know|nəʊ|biết
learn|lɜːn|học
study|ˈstʌdi|học
teach|tiːtʃ|dạy
practise|ˈpræktɪs|luyện tập
speak|spiːk|nói
talk|tɔːk|nói chuyện
tell|tel|kể, bảo
ask|ɑːsk|hỏi
spell|spel|đánh vần
live|lɪv|sống
meet|miːt|gặp
visit|ˈvɪzɪt|thăm
travel|ˈtrævl|du lịch, đi lại
buy|baɪ|mua
bought|bɔːt|đã mua
carry|ˈkæri|mang, xách
keep|kiːp|giữ
stay|steɪ|ở lại
join|dʒɔɪn|tham gia
enjoy|ɪnˈdʒɔɪ|thích thú
grow|ɡrəʊ|trồng, lớn lên
design|dɪˈzaɪn|thiết kế
surf|sɜːf|lướt (mạng)
fall|fɔːl|ngã, rơi
cut|kʌt|cắt
burn|bɜːn|vết bỏng; cháy
hide|haɪd|trốn
seek|siːk|tìm
happen|ˈhæpən|xảy ra
call|kɔːl|gọi
fishing|ˈfɪʃɪŋ|câu cá
cycling|ˈsaɪklɪŋ|đạp xe
painting|ˈpeɪntɪŋ|vẽ tranh
good morning|ɡʊd ˈmɔːnɪŋ|chào buổi sáng
good night|ɡʊd ˈnaɪt|chúc ngủ ngon
thank you|ˈθæŋk juː|cảm ơn bạn
school bag|ˈskuːl bæɡ|cặp sách
viet nam|ˌvjet ˈnæm|Việt Nam
japan|dʒəˈpæn|Nhật Bản
japanese|ˌdʒæpəˈniːz|người Nhật, tiếng Nhật
britain|ˈbrɪtn|nước Anh
british|ˈbrɪtɪʃ|người Anh
america|əˈmerɪkə|nước Mĩ
american|əˈmerɪkən|người Mĩ
australia|ɒˈstreɪliə|nước Úc
australian|ɒˈstreɪliən|người Úc
thailand|ˈtaɪlænd|Thái Lan
thai|taɪ|người Thái
malaysia|məˈleɪziə|Ma-lai-xi-a
malaysian|məˈleɪziən|người Ma-lai-xi-a
singapore|ˌsɪŋəˈpɔː|Xin-ga-po
singaporean|ˌsɪŋəˈpɔːriən|người Xin-ga-po
then|ðen|sau đó
farther|ˈfɑːðə|xa hơn
farthest|ˈfɑːðɪst|xa nhất
dong|dɒŋ|đồng (tiền Việt Nam)
tet|tet|Tết
mid|mɪd|giữa
ice|aɪs|đá, băng
cream|kriːm|kem
queen|kwiːn|nữ hoàng
yarn|jɑːn|sợi len
seat|siːt|chỗ ngồi
bathtub|ˈbɑːθtʌb|bồn tắm
chili|ˈtʃɪli|quả ớt
pepper|ˈpepə|ớt, hạt tiêu
noodle|ˈnuːdl|sợi mì
bulb|bʌlb|bóng đèn
donut|ˈdəʊnʌt|bánh vòng
fried|fraɪd|chiên, rán
peanut|ˈpiːnʌt|hạt lạc
pancake|ˈpænkeɪk|bánh kếp
dumpling|ˈdʌmplɪŋ|bánh bao, sủi cảo
chat|tʃæt|trò chuyện
begin|bɪˈɡɪn|bắt đầu
began|bɪˈɡæn|đã bắt đầu
choose|tʃuːz|chọn
chose|tʃəʊz|đã chọn
win|wɪn|thắng
won|wʌn|đã thắng
catch|kætʃ|bắt
caught|kɔːt|đã bắt
leave|liːv|rời đi
swam|swæm|đã bơi
spoke|spəʊk|đã nói
slept|slept|đã ngủ
wrote|rəʊt|đã viết
flew|fluː|đã bay
made|meɪd|đã làm
taught|tɔːt|đã dạy
ran|ræn|đã chạy
drank|dræŋk|đã uống
gave|ɡeɪv|đã cho
broke|brəʊk|đã làm vỡ
came|keɪm|đã đến
sat|sæt|đã ngồi
knew|njuː|đã biết
thought|θɔːt|đã nghĩ
point|pɔɪnt|chỉ
clap|klæp|vỗ tay
oval|ˈəʊvl|hình bầu dục
crescent|ˈkresnt|hình lưỡi liềm
diamond|ˈdaɪəmənd|hình thoi, kim cương
say|seɪ|nói
again|əˈɡen|lại, lần nữa
arm|ɑːm|cánh tay
excited|ɪkˈsaɪtɪd|háo hức
blouse|blaʊz|áo cánh
boot|buːt|ủng
t-shirt|ˈtiː ʃɜːt|áo phông
glove|ɡlʌv|găng tay
hair|heə|tóc
face|feɪs|khuôn mặt
paintbrush|ˈpeɪntbrʌʃ|cọ vẽ
finger|ˈfɪŋɡə|ngón tay
paper|ˈpeɪpə|giấy
clip|klɪp|cái kẹp
borrow|ˈbɒrəʊ|mượn
toilet|ˈtɔɪlət|nhà vệ sinh
wish|wɪʃ|ước
free|friː|rảnh, miễn phí
answer|ˈɑːnsə|câu trả lời
if|ɪf|nếu
weren't|wɜːnt|đã không là
bark|bɑːk|sủa
belong|bɪˈlɒŋ|thuộc về
us|ʌs|chúng tôi
place|pleɪs|nơi
tourist|ˈtʊərɪst|khách du lịch
whose|huːz|của người mà
stolen|ˈstəʊlən|bị đánh cắp
whom|huːm|người mà
buffalo|ˈbʌfələʊ|con trâu
use|juːz|dùng
but|bʌt|nhưng
now|naʊ|bây giờ
letter|ˈletə|lá thư
mobile|ˈməʊbaɪl|di động
before|bɪˈfɔː|trước khi
rainbow|ˈreɪnbəʊ|cầu vồng
sunflower|ˈsʌnflaʊə|hoa hướng dương
unicorn|ˈjuːnɪkɔːn|kỳ lân
snowman|ˈsnəʊmæn|người tuyết
dinosaur|ˈdaɪnəsɔː|khủng long
castle|ˈkɑːsl|lâu đài
ladybug|ˈleɪdibʌɡ|bọ rùa
carousel|ˌkærəˈsel|vòng quay ngựa gỗ
hen|hen|gà mái
rooster|ˈruːstə|gà trống
chick|tʃɪk|gà con
owl|aʊl|con cú
eagle|ˈiːɡl|đại bàng
peacock|ˈpiːkɒk|con công
swan|swɒn|thiên nga
rhino|ˈraɪnəʊ|tê giác
hippo|ˈhɪpəʊ|hà mã
camel|ˈkæml|lạc đà
kangaroo|ˌkæŋɡəˈruː|chuột túi
gorilla|ɡəˈrɪlə|khỉ đột
squirrel|ˈskwɪrəl|con sóc
hedgehog|ˈhedʒhɒɡ|con nhím
wolf|wʊlf|chó sói
shark|ʃɑːk|cá mập
striped|straɪpt|có sọc
princess|ˌprɪnˈses|công chúa
prince|prɪns|hoàng tử
mermaid|ˈmɜːmeɪd|nàng tiên cá
crown|kraʊn|vương miện
high|haɪ|cao
heeled|hiːld|có gót
shoe|ʃuː|chiếc giày
ring|rɪŋ|chiếc nhẫn
bouquet|buˈkeɪ|bó hoa
golden|ˈɡəʊldən|vàng óng
braid|breɪd|bím tóc
bun|bʌn|búi tóc
bone|bəʊn|khúc xương
palm|pɑːm|cây cọ
drop|drɒp|giọt
tulip|ˈtjuːlɪp|hoa tulip
cloud|klaʊd|đám mây
fork|fɔːk|cái dĩa
blossom|ˈblɒsəm|hoa nở
shell|ʃel|vỏ sò
tropical|ˈtrɒpɪkl|nhiệt đới
bamboo|ˌbæmˈbuː|cây tre
sparkle|ˈspɑːkl|lấp lánh
wave|weɪv|con sóng
grass|ɡrɑːs|cỏ
mosquito|məˈskiːtəʊ|con muỗi
dry|draɪ|khô
snowflake|ˈsnəʊfleɪk|bông tuyết
pine|paɪn|cây thông
sky|skaɪ|bầu trời
volcano|vɒlˈkeɪnəʊ|núi lửa
gift|ɡɪft|món quà
clover|ˈkləʊvə|cỏ ba lá
cactus|ˈkæktəs|cây xương rồng
chestnut|ˈtʃesnʌt|hạt dẻ
fir|fɜː|cây linh sam
rose|rəʊz|hoa hồng
bow|bəʊ|cái nơ
as|æz|như; khi
being|ˈbiːɪŋ|đang là
hate|heɪt|ghét
hates|heɪts|ghét
note|nəʊt|ghi chú; nốt nhạc
notes|nəʊts|ghi chú
ones|wʌnz|những cái
fires|ˈfaɪəz|đám cháy
uses|ˈjuːzɪz|dùng
used|juːzd|đã dùng
using|ˈjuːzɪŋ|đang dùng
news|njuːz|tin tức
seconds|ˈsekəndz|giây
ringing|ˈrɪŋɪŋ|reo, đổ chuông
younger|ˈjʌŋɡə|trẻ hơn
youngest|ˈjʌŋɡɪst|trẻ nhất
stronger|ˈstrɒŋɡə|khoẻ hơn
strongest|ˈstrɒŋɡɪst|khoẻ nhất
longer|ˈlɒŋɡə|dài hơn
longest|ˈlɒŋɡɪst|dài nhất
gifted|ˈɡɪftɪd|có năng khiếu
boxing|ˈbɒksɪŋ|quyền anh
dressing|ˈdresɪŋ|mặc quần áo
nursing|ˈnɜːsɪŋ|nghề điều dưỡng
breaking|ˈbreɪkɪŋ|làm vỡ
gardening|ˈɡɑːdnɪŋ|làm vườn
opposites|ˈɒpəzɪts|từ trái nghĩa
dropped|drɒpt|làm rơi
pufferfish|ˈpʌfəfɪʃ|cá nóc
lobster|ˈlɒbstə|tôm hùm
squid|skwɪd|con mực
shrimp|ʃrɪmp|con tôm
caterpillar|ˈkætəpɪlə|con sâu
ant|ænt|con kiến
cricket|ˈkrɪkɪt|con dế
spider|ˈspaɪdə|con nhện
satellite|ˈsætəlaɪt|vệ tinh
saucer|ˈsɔːsə|cái đĩa nhỏ
telescope|ˈtelɪskəʊp|kính thiên văn
comet|ˈkɒmɪt|sao chổi
builder|ˈbɪldə|thợ xây
scientist|ˈsaɪəntɪst|nhà khoa học
dragon|ˈdræɡən|con rồng
motorbike|ˈməʊtəbaɪk|xe máy
envelope|ˈenvələʊp|phong bì
fireworks|ˈfaɪəwɜːks|pháo hoa
santa|ˈsæntə|
claus|klɔːz|
reindeer|ˈreɪndɪə|tuần lộc
popper|ˈpɒpə|ống pháo giấy
tennis|ˈtenɪs|quần vợt
palette|ˈpælət|bảng pha màu
keyboard|ˈkiːbɔːd|bàn phím
trumpet|ˈtrʌmpɪt|kèn trôm-pét
saxophone|ˈsæksəfəʊn|kèn xắc-xô
microphone|ˈmaɪkrəfəʊn|cái micro
bell|bel|cái chuông
headphones|ˈhedfəʊnz|tai nghe
earth|ɜːθ|Trái Đất
brick|brɪk|viên gạch
paw|pɔː|bàn chân thú
prints|prɪnts|dấu in
trophy|ˈtrəʊfi|chiếc cúp
`;
const EN_DICT = {};
EN_RAW.trim().split('\n').forEach(l => { const [w, ipa, vi] = l.split('|'); if (w && !EN_DICT[w]) EN_DICT[w] = [ipa, vi || '']; });

/* bản 180: IPA theo giọng bố mẹ chọn (settings.enAccent 'us' mặc định | 'uk'). EN_RAW ghi IPA Anh-Anh; IPA Anh-Mỹ lấy từ CMUdict (js/english-ipa-us.js) */
const enAccent = () => settings.enAccent==='uk' ? 'uk' : 'us';
const enD = w => { const d = EN_DICT[w]; if (!d) return null; const us = enAccent()==='us' && typeof EN_IPA_US==='object' ? EN_IPA_US[w] : null; return us ? [us, d[1]] : d; };
/* hiện IPA cho một từ / câu tiếng Anh theo giọng đang chọn; không tra được thì dùng IPA viết sẵn (fb) */
function enIPAor(en, fb){ return (typeof enIPA==='function' && enIPA(en)) || fb || ''; }
/* chỉ tính từ mới suy ra dạng so sánh -er / -est (player, singer không phải "chơi hơn", "hát hơn") */
const EN_ADJ = new Set('big small large tall short long old young new fast slow strong heavy easy hot cold warm cool happy sad quiet noisy busy nice kind clever brave late lucky sleepy hungry'.split(' '));
/* đuôi -s / -es: /s/ sau âm vô thanh, /ɪz/ sau âm xuýt, còn lại /z/ */
const enPlural = ipa => /(s|z|ʃ|ʒ|tʃ|dʒ)$/.test(ipa) ? ipa + 'ɪz' : /(p|t|k|f|θ)$/.test(ipa) ? ipa + 's' : ipa + 'z';
const enPast = ipa => /(t|d)$/.test(ipa) ? ipa + 'ɪd' : /(p|k|f|θ|s|ʃ|tʃ)$/.test(ipa) ? ipa + 't' : ipa + 'd';
/* tra một từ (EN-FIX): khớp nguyên từ trước; không có thì mới tách đuôi theo quy tắc -s, -es, -ies, -ing, -ed, -er, -est, 's.
   Không cắt về gốc ≤ 2 chữ ("uses" không thành "us", "ones" không thành "on"); thử gốc+e trước gốc (uses → use, notes → note);
   danh từ (EN_NOUN_ONLY) không suy ra -ing / -ed (ringing ≠ "chiếc nhẫn"); giọng Mỹ đuôi -er là /ɚ/; young/strong/long + -er/-est có /ɡ/ */
const EN_NOUN_ONLY = new Set('ring gift box dress nurse garden drop second opposite hat fir bee'.split(' '));
function enLookup(word){
  const w = String(word).toLowerCase().replace(/[’]/g, "'");
  if (enD(w)) return enD(w);
  const ok = c => (c.length > 2 || c === 'go' || c === 'do' || c === 'be') && enD(c);   // go, do, be: gốc ngắn duy nhất được suy ra (goes, going, doing)
  const base = (cands, f, verb) => { for (const c of cands) if (ok(c) && !(verb && EN_NOUN_ONLY.has(c))) return [f(enD(c)[0]), enD(c)[1]]; return null; };
  const dedup = x => x.replace(/(.)\1$/, '$1');
  let m;
  if ((m = w.match(/^(.+)'s$/))) { const r = base([m[1]], enPlural); if (r) return r; }
  if ((m = w.match(/^(.+)ies$/))) { const r = base([m[1] + 'y'], enPlural); if (r) return r; }
  if ((m = w.match(/^(.+)es$/))) { const r = base([m[1] + 'e', m[1]], enPlural); if (r) return r; }
  if ((m = w.match(/^(.+)s$/))) { const r = base([m[1]], enPlural); if (r) return r; }
  if ((m = w.match(/^(.+)ing$/))) { const r = base([m[1] + 'e', m[1], dedup(m[1])], i => i + 'ɪŋ', true); if (r) return r; }
  const adj = c => enD(c) && EN_ADJ.has(c), us = enAccent() === 'us', g = i => /ŋ$/.test(i) ? i + 'ɡ' : i;
  if ((m = w.match(/^(.+)est$/))) { for (const c of [m[1], m[1] + 'e', dedup(m[1]), m[1].replace(/i$/, 'y')]) if (adj(c)) return [g(enD(c)[0]) + 'ɪst', enD(c)[1] + ' nhất']; }
  if ((m = w.match(/^(.+)er$/))) { for (const c of [m[1], m[1] + 'e', dedup(m[1]), m[1].replace(/i$/, 'y')]) if (adj(c)) return [g(enD(c)[0]) + (us ? 'ɚ' : 'ə'), enD(c)[1] + ' hơn']; }
  if ((m = w.match(/^(.+)ied$/))) { const r = base([m[1] + 'y'], enPast, true); if (r) return r; }
  if ((m = w.match(/^(.+)ed$/))) { const r = base([m[1] + 'e', m[1], dedup(m[1])], enPast, true); if (r) return r; }
  return null;
}
/* "used to" (đã từng) đọc /juːst/, không phải /juːzd/ */
const enCtx = (toks, k) => (String(toks[k]).toLowerCase() === 'used' && String(toks[k + 1] || '').toLowerCase() === 'to') ? ['juːst', 'đã từng (used to)'] : null;
const enTokens = text => String(text || '').replace(/<[^>]+>/g, ' ').replace(/[’]/g, "'").toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g) || [];
/* chỉ coi là tiếng Anh khi không có chữ có dấu tiếng Việt */
const enIsEnglish = text => { const s = String(text || '').replace(/<[^>]+>/g, ' '); return /[a-zA-Z]{2,}/.test(s) && !/[à-ỹÀ-ỸđĐ]/.test(s); };
/* phiên âm cả cụm / cả câu: trả về '' nếu có từ chưa biết phiên âm (không hiện phiên âm sai, thiếu) */
/* tên song ngữ cho các trò nhận biết (ghép hình…): "con mèo · cat /kæt/" – đọc tiếng Việt rồi tiếng Anh (bản 112) */
function biName(vi, en){ const ipa = en ? enIPA(en) : ''; return `${plain(vi)} · <i>${plain(en)}</i>${ipa ? ` <span class="bipa">${ipa}</span>` : ''}`; }
const biSay = (vi, en) => LANG==='en' ? [{lang:'en', text:en}] : [vi, {lang:'en', text:en}];
function enIPA(text){
  const s = String(text || '').replace(/<[^>]+>/g, ' ').trim().toLowerCase().replace(/[’]/g, "'").replace(/[.?!,]+$/, '');
  if (enD(s)) return '/' + enD(s)[0] + '/';
  const raw = String(text || '').replace(/<[^>]+>/g, ' ').replace(/[’]/g, "'").match(/[A-Za-z]+(?:'[A-Za-z]+)?/g) || [];
  if (!raw.length || raw.length > 14) return '';
  const out = []; let known = 0;
  for (let k = 0; k < raw.length; k++) { const r = enCtx(raw, k) || enLookup(raw[k]);
    if (r) { out.push(r[0]); known++; }
    else if (k > 0 && /^[A-Z]/.test(raw[k])) out.push(raw[k]);   // tên riêng (Nam, Ha Noi…): giữ nguyên chữ
    else return ''; }
  return known ? '/' + out.join(' ') + '/' : '';
}
/* bảng từ: [từ, phiên âm, nghĩa] cho các từ có nghĩa trong câu (bỏ từ lặp, bỏ từ không cần dịch như "the") */
function enGloss(text, max = 8){
  const s = String(text || '').replace(/<[^>]+>/g, ' ').trim().toLowerCase().replace(/[’]/g, "'").replace(/[.?!,]+$/, '');
  if (enD(s) && enD(s)[1]) return [[s, enD(s)[0], enD(s)[1]]];
  const seen = new Set(), out = [];
  const toks = enTokens(text);
  toks.forEach((t, k) => { if (seen.has(t)) return; seen.add(t); const r = enCtx(toks, k) || enLookup(t); if (r && r[1]) out.push([t, r[0], r[1]]); });
  return out.slice(0, max);
}
/* phiên âm + nghĩa tiếng Việt: dưới câu được đọc hiện phiên âm, bấm "Nghĩa" mới hiện nghĩa từng từ; trả lời đúng thì hiện phiên âm và nghĩa của đáp án */
const enGlossHtml = gl => gl.map(([w,i,v]) => `<span class="engl"><b>${w}</b> <i>/${i}/</i> ${v}</span>`).join('');
/* bản 180: tự đọc câu hỏi + đáp án tiếng Anh ở mầm non – lớp 5 (giọng đọc sẵn); lớp 6+ bé chạm 🔊 để nghe. Bố mẹ tắt được (settings.enAutoRead=false) */
const enAuto = g => settings.enAutoRead!==false && (g==='mn' || +g<=5);
const enHear = txt => { const b=el('button','enhear','🔊'); b.type='button'; b.setAttribute('aria-label', tr('Nghe','Listen'));
  b.onclick=e=>{ e.stopPropagation(); unlockAudio(); stopSpeech(); speakRaw(plain(txt), 'en'); }; return b; };
function enPromptHelp(box, q){
  const txt=q.sayEn; if(!txt || !enIsEnglish(txt)) return;
  const ipa=enIPA(txt), gl=LANG==='vi' ? enGloss(txt) : [];
  const row=el('div','enhelp'); row.append(enHear(txt)); if(ipa) row.append(el('span','enipa',ipa));
  if(gl.length){ const b=el('button','enmean','💡 '+tr('Nghĩa','Meaning')); b.type='button';
    b.onclick=e=>{ e.stopPropagation(); b.replaceWith(el('div','engloss',enGlossHtml(gl))); if(typeof Tele!=='undefined' && Tele.hit) try{ Tele.hit('english/nghia'); }catch(_){} }; row.append(b); }
  box.append(row);
}
function enAnswerHelp(box, q){
  const a=plain(q.ansEn||q.a); if(!enIsEnglish(a)) return;
  const ipa=enIPA(a), gl=LANG==='vi' ? enGloss(a) : [];
  const one=gl.length===1 && enTokens(a).length<=3;
  const d=el('div','enans', `<b>${a}</b>${ipa?` <i>${ipa}</i>`:''}${one?` – ${gl[0][2]}`:''}${!one && gl.length?`<div class="engloss">${enGlossHtml(gl)}</div>`:''}`); d.insertBefore(enHear(a), d.firstChild); box.append(d);
}
function startEnglish(stage){
  /* TA1: mở từ 🌍 Thế giới tiếng Anh (window.EN_FROM_WORLD) – bé vẫn ở trong thế giới: ẩn chọn lớp, ⭐, 🎁; cáo thay gấu; 🏠 về Thế giới tiếng Anh */
  const fromWorld=!!window.EN_FROM_WORLD; window.EN_FROM_WORLD=null; const gm=document.getElementById('game');
  if(fromWorld){ gm.classList.add('fromworld'); window.BACK_TO='enworld'; if(typeof Mascot!=='undefined') Mascot.show(false); }
  const world=fromWorld ? (area, again)=>{ area.innerHTML=''; const b=el('div','ewbub ewfox', `<span class="ewbuddy">🦊</span><span>${tr('Mình chơi xong lượt này rồi!','We finished this round!')}</span>`), row=el('div','ewdoors ewend');
      [['🔁', tr('Chơi tiếp','Play on'), ()=>{ area.innerHTML=''; again(); }], ['🌍', tr('Về Thế giới tiếng Anh','Back to English World'), ()=>{ window.BACK_TO=null; goHome(); openGame('enworld'); }]].forEach(([ic, lb, go])=>{ const x=el('button','ewdoor', `<span class="ewdi">${ic}</span><b>${lb}</b>`); x.onclick=()=>{ sfx.boing(); go(); }; row.appendChild(x); });
      area.append(b, row); say(tr('Mình chơi xong lượt này rồi!','We finished this round!')); } : null;
  const off=gradeGame(stage, {bank:ENG, tasks:ENG_TASKS, grades:['mn',1,2,3,4,5,6,7,8,9,10,11,12], world,
    say: (q,g) => { if(!enAuto(g)) return ''; const p=[q.sayVi, q.sayEn && {lang:'en', text:q.sayEn}].filter(Boolean); return p.length ? p : ''; },
    sayRight: (q,g) => { const r=q.replies && q.picked!=null && q.replies[q.picked]; if(r) return [{lang:'en', text:r}];   // F0: câu có nhiều đáp án hợp lệ – cáo đáp theo lựa chọn của bé
      return enAuto(g) ? [{lang:'en', text:plain(q.ansEn||q.a)}] : ''; },
    gentle: g => (g==='mn' || +g<=5) ? true : 'teen',   // bản 181–188: mọi lớp sai không âm báo sai, không mặt buồn; mầm non – lớp 5 bạn đồng hành tự nhận nhầm, lớp 6–12 nhắc nhẹ kèm gợi ý
    promptExtra: enPromptHelp, rightExtra: enAnswerHelp,
    skip: q => typeof EnProbe==='object' && EnProbe.inQ(q)});   // 🔬 DO1: câu có từ đang giữ để đo thì sinh câu khác
  return ()=>{ window.EN_FOCUS=null; window.BACK_TO=null; gm.classList.remove('fromworld'); if(typeof off==='function') off(); };   // bản 182: 🌍 mở cho một chủ đề lớp 1 → chỉ chủ đề đó, rời trò thì bỏ
}
GAMES.english = {ic:'🌍', vi:'Tiếng Anh', en:'English', bg:'#5c6bc0', start:startEnglish};
