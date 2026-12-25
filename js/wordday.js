'use strict';
/* =========================================================
   🔠 Ô CHỮ HÔM NAY (cửa Chữ và số, bản 139) – theo báo cáo "Mini game thịnh hành có ích cho bé", ưu tiên 8.
   - Mỗi ngày 3 ô chữ tiếng Anh: dễ 4 chữ cái, vừa 5, khó 6. Từ lấy trong vốn từ tiếng Anh của app (EN_RAW, có IPA + nghĩa)
     nên đoán ô chữ cũng là ôn lại từ đã học. Từ sinh ngay trên máy theo ngày, không cần mạng.
   - 6 lượt đoán: ô xanh đúng chữ đúng chỗ, ô vàng có chữ đó nhưng sai chỗ, ô xám không có. Gõ từ lạ thì không mất lượt.
   - 💡 lần 1: nghĩa tiếng Việt; lần 2: chữ cái đầu. Giải xong: đọc từ tiếng Anh + IPA + nghĩa. Hết lượt: hiện đáp án, không chê.
   - 📅 Lịch: chơi bù mọi ngày cũ (từ 1/12/2026). Không đếm chuỗi ngày, không nhắc nhở.
   ========================================================= */
const WD_START = Date.UTC(2026, 11, 1);
const WD_EXTRA = {
  4:`able also area army away baby back ball band bank base bath bear beat bell belt best bike bird blow blue boat body bone book boot born boss both bowl busy cake call calm came camp card care cart case cash cave chat city clap club coat code coin cold come cook cool copy corn cost crab crew cube cups cute dark date dead deal dear deep desk dice diet dish dive door dose draw drew drop drum duck dust duty each earn ease east easy edge else even ever exit face fact fair fall farm fast feed feel feet fell felt file fill film find fire fish fist flag flat flew flow food foot fork form free frog full fund game gate gave gift girl give glad glue goal goat gold golf gone grew grow hair half hall hand hang hard harm hate head heal hear heat held help hero hide high hill hold hole holy home hope horn host huge hunt hurt idea inch into iron item jump just keep kept kick kind king kiss kite knee knew know lake lamp land lane late lazy lead leaf lean life lift like line link lion list live load loan lock long look lose loss lost loud love luck made mail main make male mall many maps mark mask math meal mean meat meet melt menu mile milk mind mine miss mood moon move nail name neck need nest news nose note okay open oven pack page paid pain pair park part pass past path peak pear pick pile pink plan play plus poem pool poor pork post pull pump pure push quiz race rain rank rare read real rest rice rich ride ring rise risk road rock role roll roof room root rope rose rule safe said sail salt same sand save seat seed seen self sell send ship shoe shop shot show shut sick side sign sing sink size skin skip slow snow soap sock sofa soft soil sold song soon sort soup spin spot star stay step stop such suit sure swim tail take tale talk tank tape task team tell tent test text tidy tied tile till tiny tire toad told tone took tool tour town tree trip true tube turn type unit upon used user vase view vote wait wake walk wall want warm wash wave weak wear wide wife wild wind wing wise wish wolf wood wool word wore work worm yard yell zone zoom`,
  5:`about above actor adult after again alarm alive allow alone angry apple apron arena arrow aside award awake badge basic beach beard beast began begin being bench berry birth black blade blame blank blind block blood bloom board boost booth brain brave bread break brick bride brief bring broad brown brush build built bunch cabin cable camel candy cards carry catch cause chain chair chalk charm chart chase cheap check cheek cheer chess chest chick chief child chill china choir chose civil claim class clean clear clerk click climb clock close cloth cloud coach coast color comic coral couch cough count court cover crane crash crazy cream creek crowd crown cruel crumb cubic curve cycle daily dance dealt death delay depth diary dirty doing dozen draft drama drank dream dress dried drink drive drove dwarf eager eagle early earth eaten elbow empty enemy enjoy enter entry equal error event exact extra fable faint fairy faith false fancy fault feast fence fever field fight final flame flash fleet float flock floor flour fluid focus force forth found frame fresh fried frost fruit funny ghost giant given glass globe glory glove goose grace grade grain grand grape grass grave greet grill group grown guard guess guest guide habit happy heart heavy hedge hello hippo hobby honey horse hotel house human humor hurry ideal image index inner input issue jelly jewel joint judge juice jolly kayak knife knock known label large laser laugh layer learn least leave lemon level light limit linen liver lobby local lodge logic loose lorry lucky lunar lunch magic major maker mango maple marry match mayor meant medal metal meter might minor minus mixed model money month moral motor mount mouse mouth movie music naked nerve nurse ocean offer olive onion opera orbit order organ other otter outer owner paint panda panel paper party pasta paste patch peace peach pearl pedal penny perch phone photo piano piece pilot pinch pitch pizza place plain plane plant plate point polar porch pound power press price pride prime print prize proof proud prove puppy purse queen quick quiet quilt quite radio raise ranch range rapid razor reach react ready relax reply rider ridge rifle river roast robin robot rocky round route royal ruler rural salad sauce scale scarf scene scent scoop score scout screw seize sense serve shade shake shall shape share shark sharp sheep sheet shelf shell shift shine shirt shock shoot shore short shout sight silly since skate skill skirt skull slice slide slope smart smell smile smoke snack snail snake sneak sniff solid solve sound south space spare spark speak speed spell spend spent spice spill spine spoon sport spray squad stack staff stage stair stake stamp stand stare start state steam steel steep stick stiff still sting stone stood stool store storm story stove straw strip stuck study stuff style sugar sweet swing sword table taken taste teach teeth thick thief thing think thumb tiger tight timer tired title toast token tooth topic torch total touch tough towel tower track trade trail train treat trend trial tribe trick tried truck truly trunk trust truth tulip tutor uncle until upper upset urban usual valid value video visit vital voice wagon waist watch water whale wheat wheel while white whole width woman women world worry worse worst worth wound wrist write wrong young youth zebra`,
  6:`action active animal answer anyone appear around arrive artist asleep attack autumn banana basket battle beauty become before belong better bottle bottom branch breath bridge bright broken bubble bucket butter button camera candle carpet carrot castle cattle center chance change cheese cherry choose circle clever closed coffee collar cookie corner cotton county couple course cousin cradle create credit crunch damage danger dinner direct doctor dollar donkey double dragon drawer driver during easily effect effort eleven empire energy engine enough entire escape expert factor family farmer father fellow figure finger finish flight flower follow forest forget formal friend frozen future galaxy garage garden gather gentle giggle ginger global golden ground growth guitar hammer handle happen health helmet hidden honest hunger hunter insect invite island jacket jungle kettle kidney kitten ladder launch lawyer leader letter lizard lovely magnet market master matter meadow middle minute mirror modern moment monkey mother motion muffin museum myself narrow nature needle nephew number object office orange output oxygen packet palace parent pencil people pepper period person pickle pillow planet player pocket poetry potato powder prince purple puzzle rabbit rather reason record reload remote repair report rescue result return reward ribbon riddle rocket rubber saddle safety salmon sample school screen search season second secret silver simple singer sister slowly smooth soccer socket spider spirit spread square squash stable statue sticky strange stream street string strong studio summer sunset supper symbol tablet tailor target teapot temple tennis thanks throat ticket timber tomato tongue toward travel trophy tunnel turtle twelve unlock useful valley velvet violin wallet walnut window winner winter wizard wonder wooden yellow yogurt zipper`
};
// từ chức năng, dạng quá khứ, tên riêng: vẫn gõ được nhưng không làm đáp án (đáp án nên là từ cụ thể, dễ hình dung)
const WD_SKIP = new Set(`they your this that here were does have will what when than from with near next many much some more most very only once then whom thai dong goes took went knew came made gave swam sang flew main last mice feet
their there would where which about along after every often never twice whose worse worst later chose began spoke wrote drank broke slept japan email women teeth maths fried
should behind always please excuse matter living knives heeled stolen belong bought caught taught happen before second fourth eighth parent better`.split(/\s+/));
function wdDayNum(d){ return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - WD_START)/864e5); }
function wdDate(n){ const t=new Date(WD_START + n*864e5); return {y:t.getUTCFullYear(), m:t.getUTCMonth()+1, d:t.getUTCDate()}; }
const wdToday = () => Math.max(0, wdDayNum(new Date()));
let WD_POOL = null;
function wdPool(){
  if(WD_POOL) return WD_POOL; WD_POOL={};
  const dict = typeof EN_DICT==='object' ? EN_DICT : {};
  for(const n of [4,5,6]){
    const all=Object.keys(dict).filter(w=>/^[a-z]+$/.test(w) && w.length===n && dict[w][1]).sort(), ans=all.filter(w=>!WD_SKIP.has(w));
    const R=ppRng(9173*n+17), perm=ans.slice(); for(let i=perm.length-1;i>0;i--){ const j=Math.floor(R()*(i+1)); [perm[i],perm[j]]=[perm[j],perm[i]]; }
    const ok=new Set(all); WD_EXTRA[n].split(/\s+/).forEach(w=>{ if(w.length===n) ok.add(w); });
    WD_POOL[n]={ans:perm, ok};
  }
  return WD_POOL;
}
function wdWord(day, n){ const P=wdPool()[n]; return P.ans.length ? P.ans[((day % P.ans.length)+P.ans.length) % P.ans.length] : ''; }
// chấm một lượt đoán: 2 xanh (đúng chỗ), 1 vàng (có, sai chỗ), 0 xám – xử lý chữ lặp như Wordle
function wdScore(guess, ans){
  const n=ans.length, out=Array(n).fill(0), left={};
  for(let i=0;i<n;i++){ if(guess[i]===ans[i]) out[i]=2; else left[ans[i]]=(left[ans[i]]||0)+1; }
  for(let i=0;i<n;i++){ if(out[i]) continue; const ch=guess[i]; if(left[ch]>0){ out[i]=1; left[ch]--; } }
  return out;
}
const wdData = () => { const d=store.get('wdDays', null); return d && typeof d==='object' ? d : {}; };
const WD_TRIES = 6;
const WD_KEYS = ['qwertyuiop','asdfghjkl','zxcvbnm'];

function startWordday(stage){
  let day=wdToday(), size=0, ans='', rows=[], cur='', hints=0, busy=true, dead=false, ov=null, autoT=0, first=true, c=56;
  stage.innerHTML='';
  const root=el('div','wd'), top=el('div','wd-top'), calB=el('button','wd-btn','📅'), title=el('div','wd-title'), tabs=el('div','wd-tabs'), hintB=el('button','wd-btn','💡');
  calB.setAttribute('aria-label', tr('Lịch các ngày','Calendar')); hintB.setAttribute('aria-label', tr('Gợi ý','Hint'));
  const pal=el('div','wd-pal','<span class="wd-buddy">🦉</span>'), bubble=el('div','wd-bubble'), main=el('div','wd-main'), grid=el('div','wd-grid'), kb=el('div','wd-kb');
  pal.appendChild(bubble); top.append(calB, title, tabs, hintB); main.append(grid); root.append(top, pal, main, kb); stage.appendChild(root);
  const buddy=(vi,en,speak=true)=>{ bubble.textContent=tr(vi,en); animateOnce(bubble,'mg-pop'); if(speak && !Grown.on()) say(tr(vi,en)); };
  const keyOf=(d,n)=>d+':'+n, D=()=>wdData();
  const meaning=w=>{ const e=EN_DICT[w]; return e ? e[1] : ''; }, ipa=w=>{ const e=EN_DICT[w]; return e ? e[0] : ''; };
  // ---------- bàn phím ----------
  const keyEls={};
  WD_KEYS.forEach((r,ri)=>{ const row=el('div','wd-kr');
    if(ri===2){ const en=el('button','wd-k wd-enter','✔️'); en.setAttribute('aria-label', tr('Đoán','Enter')); en.onclick=()=>submit(); row.appendChild(en); }
    [...r].forEach(ch=>{ const k=el('button','wd-k', ch.toUpperCase()); k.dataset.k=ch; k.onclick=()=>type(ch); keyEls[ch]=k; row.appendChild(k); });
    if(ri===2){ const bs=el('button','wd-k wd-bs','⌫'); bs.setAttribute('aria-label', tr('Xoá chữ','Delete')); bs.onclick=()=>back(); row.appendChild(bs); }
    kb.appendChild(row); });
  function fit(){
    if(!size) return; const r=stage.getBoundingClientRect(); root.classList.toggle('short', r.height<520);
    const m=main.getBoundingClientRect(); c=Math.floor(Math.min((m.width-24)/(size+.4), (m.height-12)/(WD_TRIES+.5), 74)); c=Math.max(30,c);
    root.style.setProperty('--c', c+'px');
  }
  function paintGrid(){
    grid.innerHTML=''; grid.style.gridTemplateColumns=`repeat(${size}, var(--c))`;
    for(let r=0;r<WD_TRIES;r++){ const g=rows[r], sc=g ? wdScore(g, ans) : null;
      for(let i=0;i<size;i++){ const ch = g ? g[i] : (r===rows.length ? cur[i]||'' : ''), t=el('div','wd-t', ch ? ch.toUpperCase() : '');
        t.dataset.r=r; t.dataset.i=i;
        if(sc){ t.classList.add(['no','in','ok'][sc[i]]); t.setAttribute('aria-label', `${ch.toUpperCase()} ${[tr('không có','absent'),tr('sai chỗ','wrong spot'),tr('đúng chỗ','correct')][sc[i]]}`); }
        else if(r===rows.length && ch) t.classList.add('typed');
        if(r===rows.length && !busy) t.classList.add('cur');
        grid.appendChild(t); } }
    // màu phím: xanh > vàng > xám
    const best={}; rows.forEach(g=>{ const sc=wdScore(g, ans); [...g].forEach((ch,i)=>{ best[ch]=Math.max(best[ch]??-1, sc[i]); }); });
    for(const ch in keyEls){ const k=keyEls[ch]; k.classList.remove('ok','in','no'); if(best[ch]!=null) k.classList.add(['no','in','ok'][best[ch]]); }
  }
  function paintTabs(){
    tabs.innerHTML=''; const dd=D();
    [4,5,6].forEach(n=>{ const s=dd[keyOf(day,n)], b=el('button','wd-tab'+(n===size?' on':'')+(s&&s.done?' done':''), `${n}<small>${s&&s.done ? (s.won?'✓':'·') : tr(['','','','','dễ','vừa','khó'][n], ['','','','','easy','mid','hard'][n])}</small>`);
      b.setAttribute('aria-label', tr(`Ô chữ ${n} chữ cái`, `${n}-letter puzzle`)); b.onclick=()=>{ if(n===size || busy && !ov) return; sfx.tap && sfx.tap(); open(day, n); }; tabs.appendChild(b); });
  }
  function save(done, won){ const dd=D(); dd[keyOf(day,size)]={g:rows, done:!!done, won:!!won, h:hints}; store.set('wdDays', dd); }
  function open(d, n){
    closeOv(); day=d; size=n; ans=wdWord(day, n); cur=''; busy=false; try{ Measure.lv('wordday', n+'-'+(day===wdToday() ? 'today' : 'old')); }catch(e){}
    const s=D()[keyOf(day,n)]; rows = s && Array.isArray(s.g) ? s.g.filter(g=>typeof g==='string' && g.length===n).slice(0,WD_TRIES) : []; hints = s && s.h || 0;
    const dt=wdDate(day), today=day===wdToday();
    title.innerHTML=`<b>${today ? tr('Hôm nay','Today') : `${dt.d}/${dt.m}`}</b><small>${dt.d}/${dt.m}/${dt.y}</small>`;
    fit(); paintGrid(); paintTabs();
    if(s && s.done){ busy=true; reveal(false); return; }
    if(first){ first=false; buddy(`Đoán từ tiếng Anh ${n} chữ cái trong 6 lượt. Ô xanh: đúng chữ đúng chỗ. Ô vàng: có chữ đó nhưng sai chỗ. Ô xám: không có.`, `Guess the ${n}-letter word in 6 tries. Green: right spot. Yellow: in the word, wrong spot. Grey: not in the word.`); }
    else buddy(`Ô chữ ${n} chữ cái. Bé gõ từ đầu tiên nhé!`, `${n}-letter puzzle. Type your first word!`, false);
  }
  function type(ch){ if(busy || ov || cur.length>=size) return; cur+=ch; sfx.tap && sfx.tap(); paintGrid();
    const t=grid.querySelector(`.wd-t[data-r="${rows.length}"][data-i="${cur.length-1}"]`); t && animateOnce(t,'wd-pop'); }
  function back(){ if(busy || ov || !cur) return; cur=cur.slice(0,-1); paintGrid(); }
  function submit(){
    if(busy || ov) return; const rowEls=()=>[...grid.querySelectorAll(`.wd-t[data-r="${rows.length}"]`)];
    if(cur.length<size){ rowEls().forEach(t=>animateOnce(t,'wd-no')); buddy(`Cần đủ ${size} chữ cái nhé.`, `It needs ${size} letters.`, false); return; }
    if(!wdPool()[size].ok.has(cur)){ rowEls().forEach(t=>animateOnce(t,'wd-no')); sfx.boing && sfx.boing();
      buddy(`Từ "${cur.toUpperCase()}" mình chưa biết. Bé thử từ khác, không mất lượt đâu.`, `I don't know "${cur.toUpperCase()}". Try another word — no turn lost.`); return; }
    rows.push(cur); const g=cur, r=rows.length-1; cur=''; busy=true;
    const sc=wdScore(g, ans), won=sc.every(v=>v===2), lost=!won && rows.length>=WD_TRIES;
    save(won||lost, won); paintGrid();
    const ts=[...grid.querySelectorAll(`.wd-t[data-r="${r}"]`)]; ts.forEach((t,i)=>{ t.style.animationDelay=(i*120)+'ms'; t.classList.add('flip'); });
    sfx.flip && sfx.flip();
    later(()=>{ if(dead) return; paintTabs();
      if(won){ sfx.win && sfx.win(); const s=D()[keyOf(day,size)]; if(!s.star){ s.star=1; const dd=D(); dd[keyOf(day,size)]=s; store.set('wdDays', dd); addStar(); }
        track(true, null); try{ Measure.win('wordday', size+'-'+(day===wdToday() ? 'today' : 'old')); }catch(e){} burstAt(grid, 10, ['✨','⭐','🔠']); reveal(true); }
      else if(lost){ track(false, null); try{ Measure.miss('wordday', size+'-'+(day===wdToday() ? 'today' : 'old')); }catch(e){} reveal(true); }
      else { busy=false; paintGrid(); const g2=sc.filter(v=>v===2).length, y=sc.filter(v=>v===1).length;
        if(g2||y) buddy(`${g2} ô xanh, ${y} ô vàng. Bé đoán tiếp nhé!`, `${g2} green, ${y} yellow. Keep going!`, false); else buddy('Không có chữ nào. Các chữ xám đã bị loại, bé thử chữ khác.', 'No letters match. Grey letters are out — try others.', false); } }, 120*size+380);
  }
  hintB.onclick=()=>{ if(busy || ov || !size) return; try{ Measure.hint(); }catch(e){} sfx.tap && sfx.tap(); hints=Math.min(2, hints+1); save(false,false);
    if(hints===1) buddy(`Gợi ý: nghĩa tiếng Việt là "${meaning(ans)}".`, `Hint: in Vietnamese it means "${meaning(ans)}".`);
    else buddy(`Gợi ý: từ bắt đầu bằng chữ ${ans[0].toUpperCase()}. Nghĩa là "${meaning(ans)}".`, `Hint: it starts with ${ans[0].toUpperCase()}.`); };
  function nextOpen(){ const dd=D(); return [4,5,6].find(n=>!(dd[keyOf(day,n)]||{}).done); }
  function reveal(fresh){
    closeOv(); const s=D()[keyOf(day,size)]||{}, won=!!s.won, nx=nextOpen();
    ov=el('div','wd-ov'); const card=el('div','wd-card'), btns=el('div','wd-btns');
    card.append(el('div','wd-big', won ? (rows.length<=2 ? '🌟' : '🎉') : '📖'),
      el('div','wd-line', won ? tr(`Đoán đúng sau ${rows.length} lượt!`, `Solved in ${rows.length}!`) : tr('Từ hôm nay là:', 'The word was:')),
      el('div','wd-word', ans.toUpperCase()), el('div','wd-ipa', '/'+ipa(ans)+'/'), el('div','wd-mean', meaning(ans)), btns);
    const add=(t,cls,fn)=>{ const b=el('button','btn '+cls, t); b.onclick=()=>{ sfx.tap && sfx.tap(); fn(); }; btns.appendChild(b); };
    add('🔊', 'wd-say', ()=>say([{lang:'en', text:ans}, meaning(ans)]));
    if(nx) add(tr(`▶️ Ô ${nx} chữ`, `▶️ ${nx} letters`), 'wd-next', ()=>{ stopSpeech(); open(day, nx); });
    add(tr('📅 Ngày khác','📅 Other days'), 'wd-tocal', ()=>{ stopSpeech(); openCal(); });
    add(tr('👀 Xem lại','👀 Look back'), 'wd-look', ()=>{ stopSpeech(); closeOv(); });
    ov.appendChild(card); root.appendChild(ov);
    if(fresh){ say(won ? [praise(), {lang:'en', text:ans}, meaning(ans)] : [tr('Không sao cả! Từ đó là','No worries! The word is'), {lang:'en', text:ans}, meaning(ans)]);
      if(nx){ const bar=el('div','pp-auto'); card.appendChild(bar); autoT=setTimeout(()=>{ if(!dead && ov) open(day, nx); }, (Mini.AUTO_NEXT || 2500)+1500);
        ov.addEventListener('pointerdown', ()=>{ clearTimeout(autoT); bar.remove(); }, {once:true}); }
      else if(day===wdToday()) buddy('Hôm nay bé xong cả 3 ô chữ rồi! Mai có ô chữ mới nhé.', 'All 3 puzzles done today! New ones tomorrow.', false); }
  }
  const closeOv=()=>{ clearTimeout(autoT); if(ov){ ov.remove(); ov=null; } };
  function openCal(){
    closeOv(); stopSpeech(); ov=el('div','wd-ov wd-cal'); const dd=D(), last=wdToday();
    const head=el('div','wd-ovh'), x=el('button','wd-x','✖'), list=el('div','wd-days');
    x.setAttribute('aria-label', tr('Đóng','Close')); x.onclick=()=>{ sfx.tap && sfx.tap(); closeOv(); };
    head.append(el('span','wd-ovt', `📅 ${tr('Ô chữ các ngày','Puzzles by day')}`), x);
    for(let d=last; d>=0; d--){ const dt=wdDate(d), b=el('button','wd-day'+(d===day?' on':''));
      b.innerHTML=`<b>${d===last ? tr('Hôm nay','Today') : `${dt.d}/${dt.m}`}</b><span>${[4,5,6].map(n=>{ const s=dd[keyOf(d,n)]; return `<i class="${s&&s.done ? (s.won?'w':'l') : s&&s.g&&s.g.length ? 'p' : ''}">${n}</i>`; }).join('')}</span>`;
      b.onclick=()=>{ sfx.boing && sfx.boing(); day=d; const n=[4,5,6].find(n=>!(dd[keyOf(d,n)]||{}).done) || 4; open(d, n); }; list.appendChild(b); }
    ov.append(head, list); root.appendChild(ov);
  }
  calB.onclick=()=>{ sfx.tap && sfx.tap(); openCal(); };
  const onKey=e=>{ if(!root.isConnected || e.ctrlKey || e.metaKey || e.altKey) return; if(ov) return;
    if(/^[a-zA-Z]$/.test(e.key)){ e.preventDefault(); type(e.key.toLowerCase()); } else if(e.key==='Backspace'){ e.preventDefault(); back(); } else if(e.key==='Enter'){ e.preventDefault(); submit(); } };
  window.addEventListener('keydown', onKey);
  let rt=0; const onResize=()=>{ clearTimeout(rt); rt=setTimeout(()=>{ if(!dead && root.isConnected && size) fit(); }, 120); };
  window.addEventListener('resize', onResize);
  // mở ô chữ hôm nay chưa xong; lớp 3–4 ưu tiên ô 4 chữ
  { const dd=D(), lv=levelNum(), pref = lv<=4 ? [4,5,6] : [5,4,6]; open(day, pref.find(n=>!(dd[keyOf(day,n)]||{}).done) || pref[0]); }
  stage.__wd={ans:()=>ans, rows:()=>rows, size:()=>size, day:()=>day, open, openCal, ov:()=>!!ov, type, back, submit, cur:()=>cur,
    guess(w){ for(const ch of w) type(ch); submit(); }};
  stage.__auto=()=>{ if(ov){ const b=ov.querySelector('.wd-next') || ov.querySelector('.wd-tocal'); b && b.click(); return; } stage.__wd.guess(ans); };
  return ()=>{ dead=true; closeOv(); clearTimeout(rt); window.removeEventListener('resize', onResize); window.removeEventListener('keydown', onKey); };
}
GAMES.wordday = {ic:'🔠', vi:'Ô chữ hôm nay', en:'Word of the day', bg:'#c3b5e0', mascot:false, minLevel:3, start:startWordday};
