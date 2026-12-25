'use strict';
/* =========================================================
   KỂ CHUYỆN (KE1, bản 384): kể như người kể chuyện, không đọc đều đều. Chỉ dùng trong js/stories.js (Truyện cổ tích, Giờ đi ngủ).
   - plan(): chia trang thành lời dẫn và lời nhân vật. Mỗi đoạn có cao độ, nhịp, độ to và khoảng nghỉ riêng.
     Vẫn MỘT giọng AI: nhân vật chỉ cao hay trầm hơn tối đa ~2,5 nửa cung (giọng tạo chậm/nhanh bù lại rồi phát nhanh/chậm), nên đường đi của thanh tiếng Việt giữ nguyên.
   - Trong tranh: bạn đang nói nhún theo lời, bạn vừa được nhắc tên thì nhích lên.
   - Tiếng động nhỏ tạo bằng mã (gió, mưa, gõ cửa…), chỉ kêu ở chỗ nghỉ sau câu, tối đa một lần mỗi trang. Tiếng cảnh rất khẽ.
   - Câu lặp của truyện: rủ bé nói cùng, chờ 2,6 giây rồi kể tiếp, không chấm.
   - Giờ đi ngủ: chậm, êm, giọng nhân vật nhẹ hơn, không tiếng động, không rủ nói.
   - Đồng dao và 👆 đọc chỉ chữ: giữ cách đọc cũ. Bố mẹ tắt được (settings.storyTell, lưu theo bé). Lời mời CHỜ DUYỆT.
   ========================================================= */
/* [tên trong lời kể (Việt|Anh), hình trong tranh, cao độ, nhịp (>1 = chậm)] – dòng cụ thể đứng trước */
const TELL_WHO = [
  ['gấu con|baby bear','🐻🧸',1.15,1], ['chuột thành phố|city mouse|town mouse','🐭🐁',1.03,.97], ['chuột|mouse','🐭🐁',1.16,.97],
  ['sư tử|lion','🦁',.86,1.06], ['chó sói|sói|wolf','🐺',.86,1.03], ['voi|elephant','🐘',.86,1.06], ['bò|cow','🐄🐮',.88,1.06],
  ['rùa vàng|rùa|tortoise|turtle','🐢',.9,1.12], ['thỏ|hare|rabbit','🐇🐰',1.1,.93], ['cáo|fox','🦊',1.04,1], ['quạ|crow','🐦‍⬛🐦',.94,1],
  ['cú|owl','🦉',.96,1.06], ['vẹt|parrot','🦜',1.13,.95], ['ong|bee','🐝',1.13,.95], ['mẹ|mother|mom|mum','👩🐷🐱',1,1.04], ['kiến|ant','🐜',1.12,.97], ['châu chấu|grasshopper','🦗',1.05,.95], ['cóc|toad','🐸',.92,1.03], ['ếch|frog','🐸',.93,1.02],
  ['gà trống|rooster','🐓',1.05,.97], ['gà mái|gà|hen','🐔🐓',1.07,1], ['vịt|duck','🦆',1.1,.98], ['chó|dog','🐶🐕',.93,.98], ['mèo|cat','🐱🐈',1.11,1],
  ['heo|lợn|pigs?','🐷🐖',1.08,.97], ['chim|bird','🐦🦅🕊️',1.08,1], ['mặt trời|sun','☀️🌞',.97,1.08], ['gió|wind','💨🌬️',.92,.95],
  ['gương|mirror','🪞',.94,1.1], ['bụt|fairy grandfather','👴🧙🧙‍♂️',.88,1.1], ['ông trời|trời|sky king|jade emperor','👑🤴☁️',.87,1.08], ['thần|god|spirit','🧙🧙‍♂️👴',.88,1.1],
  ['hoàng đế|nhà vua|vua|emperor|king','🤴👑🫅',.9,1.05], ['lão|rich man','👴🧔👨',.88,1.03], ['ông|old man|grandfather','👴',.89,1.07],
  ['nàng tiên|tiên út|bà tiên út|youngest fairy','🧚🧚‍♀️',1.09,1.04], ['phù thủy|witch','🧙‍♀️🧙',.91,1.05], ['bà tiên|fairy','🧚🧚‍♀️🧙‍♀️',1.03,1.06], ['bà|grandmother|old woman','👵🧙‍♀️👩',.95,1.06],
  ['em bé|cậu bé|cô bé|bé|child|boy|girl','👦👧🧒👶',1.13,.97], ['công chúa|princess','👸',1.08,1.02], ['cô gái|cô|nàng|she','👩👧👸',1.07,1.02],
  ['hoàng tử|prince','🤴',.93,1.02], ['cậu|bin','👦',1.1,.97], ['các bác|bác nông dân|farmers','👨‍🌾👩‍🌾',.92,1], ['các quan|quan|ministers|officials','🧑‍💼👨‍💼🧔',.94,1],
  ['chàng|anh|người em|người anh|brother|cuội|an tiêm|an tiem|cuoi|khoai|thạch sanh|he','👨🧑👦🤴👨‍🌾',.94,1.01]
].map(([n,e,p,t])=>({re:new RegExp('(^|[^\\p{L}])('+n+')(?!\\p{L})','iu'), pic:e, p, t}));
/* sau câu có lời nói, còn mấy câu nữa vẫn là lời nhân vật: {truyện:{trang:số câu}} (trang tính từ 0). Không ghi = 0; câu lặp y lời trước thì tự tính */
const TELL_MORE = {
  'su-tu-va-chuot':{3:1}, 'cao-va-qua':{3:1}, 'kien-va-chau-chau':{2:1,3:1}, 'cong-chua-ngu-trong-rung':{3:1}, 'nang-cong-chua-va-hat-dau':{7:1},
  'co-be-toc-vang':{7:1}, 'chuot-thanh-pho-chuot-dong-que':{3:1}, 'cau-be-chan-cuu':{2:2}, 'nguoi-tho-giay-va-chu-lun':{7:1}, 'cay-khe':{4:1}, 'son-tinh-thuy-tinh':{4:1}, 'ga-trong-ngu-quen':{2:1}, 'vet-hoc-noi':{3:2}, 'hoang-tu-ech':{2:1, 9:-1}, 'ong-tao-ca-chep':{5:-1}
};
/* câu lặp để bé nói cùng: {truyện:[trang, Việt, Anh]} – CHỜ DUYỆT */
const TELL_JOIN = {
  'cu-cai-khong-lo':[2,'Dô ta! Dô ta!','Heave ho! Heave ho!'], 'co-ga-mai-do':[2,'Không phải tôi!','Not I!'], 'cay-tre-tram-dot':[7,'Khắc xuất, khắc xuất!','Come apart, come apart!'],
  'ba-chu-heo-con':[7,'Phù! Phù! Phù!','Huff! Puff! Huff! Puff!'], 'tho-va-rua':[5,'Từng bước, từng bước!','Step by step!']
};
const StoryTell = {
  JOIN_MS:2600, stopAmb:null, amb:'',
  /* bản 385: chủ dự án thấy kể nhanh quá → nhịp kể chậm hơn giọng thường: mầm non – lớp 1 chậm 22%, lớp 2–3 chậm 17%, lớp 4+ chậm 12%; không còn đoạn nào nhanh hơn giọng thường; nghỉ giữa câu dài hơn */
  base(){ const lv=typeof levelNum==='function' ? levelNum() : 0; return lv<=1 ? 1.22 : lv<=3 ? 1.17 : 1.12; },
  on(s, p){ return settings.storyTell!==false && !!s && !(p && p.verse) && s.grp!=='rhyme' && s.grp!=='enrhyme'; },
  who(t){ let b=null, at=1e9; for(const w of TELL_WHO){ const m=w.re.exec(t); if(m){ const i=m.index+m[1].length; if(i<at){ at=i; b=w; } } } return b; },
  all(t){ return TELL_WHO.filter(w=>w.re.test(t)); },
  SAID:/(nói|hỏi|đáp|dặn|bảo|kêu|hét|reo|xin|hứa|gọi|cười|thưa|nghĩ|khen|chê|đọc|khóc|kể|kéo|củ cải|chạy tới|hót|hát theo|bay đến|chào|hắt xì|vẫy tay|said|says|asked|cried|shouted|laughed|thought|begged|answered|replied|called|promised|warned|told [^:]*|praised|cheered|begging|whispered|exclaimed|pulled[^:]*|came running|ran( over| up)?|went|sang|flew over|waved|sneezed)( [^:,.]{1,24})?$/iu,
  MORAL:/(nhớ nhé|^remember|\. remember)$/i,
  /* các đoạn của một trang: [{t, i (câu thứ mấy), n (số chữ), who, tell:{pitch,tempo,gain}, before, after}] */
  plan(sents, o={}){
    const bed=!!o.bed, out=[]; let who=null, more=0, last='', mood=null;
    const B=this.base(), extra=((TELL_MORE[o.id]||{})[o.pg])||0, r=(x)=>Math.round(x*1000)/1000;
    const add=(t, i, w, tempo, gain, before)=>{ let p=w ? w.p : 1, k=tempo*(w ? w.t : 1)*B;
      if(bed){ p=1+(p-1)*.5; k=Math.max(1, 1+(k-1)*.6)*1.1; gain=Math.min(gain, .9); }
      p=r(p); k=r(Math.max(1, Math.min(1.5, k)));
      const q=/\?["”]?$/.test(t), lead=/:$/.test(t);
      let after=lead ? 300 : q ? 750 : 500;   // bản 386: mức chủ dự án chốt – giữa hai câu 0,5 giây, sau câu hỏi 0,75 giây if(bed) after=Math.round(after*1.3);
      out.push({t, i, n:t.split(/\s+/).filter(Boolean).length, who:w, lead, tell:p===1 && k===1 && gain===1 ? null : {pitch:p, tempo:k, gain}, before:bed ? Math.round(before*.7) : before, after}); };
    sents.forEach((s, i)=>{
      const c=s.indexOf(': '), L=c>0 ? s.slice(0, c).trim() : '', say=c>0 && extra>=0 && this.SAID.test(L) && !this.MORAL.test(L);
      if(say){
        who=(/^(he|she)(?!\p{L})/iu.test(L) && i && this.who(sents[i-1])) || this.who(L) || {pic:'', p:1.05, t:1}; more=extra; const q=s.slice(c+2).trim(); last=q;
        mood=/nghĩ|thought/i.test(L) ? [1.06,.72] : /hét|reo|kêu|kéo|nhổ|shout|cried|pulled|cheer/i.test(L) ? [.97,1.12] : /nhẹ nhàng|ngọt ngào|xin|khóc|buồn|gently|sweetly|begged|sadly/i.test(L) ? [1.09,.82] : [1,1];
        add(L+':', i, null, 1, 1, this.gap(L, i)); add(q, i, who, mood[0], mood[1], 0); return;
      }
      if(who && (more>0 || s===last)){ if(s!==last) more--; add(s, i, who, mood[0], mood[1], 0); return; }
      const back=!!who; who=null; last='';
      let k=1, g=1, b=Math.max(this.gap(s, i), back ? 160 : 0);
      if(c>0 && this.MORAL.test(L) || /^(bé nhớ|remember)/i.test(s)){ k=1.1; g=.92; b=600; }
      else if(/^(ngày xưa|ngày xửa|once upon|long ago)/i.test(s)) k=1.13;
      else if(/^(bỗng|bất ngờ|đột nhiên|suddenly)/i.test(s)) k=1.05;
      else if(/từng bước|đều đều|buồn|khóc|ngủ say|nhẹ nhàng|từ từ|mệt quá|đêm|sadly|step by step|steadily|asleep|gently|slowly|tired|night/i.test(s)) k=1.12;
      else if(/bắt đầu!|phóng|vội|giật mình|thật nhanh|bỏ chạy|sợ quá|hurried|dashed|rushed|ran away|with a start|very fast|scared/i.test(s)) k=.96;
      if(/!$/.test(s) && g===1 && k<=1) g=1.08;
      add(s, i, null, k, g, b);
    });
    return out;
  },
  /* nghỉ hồi hộp trước chỗ bất ngờ (không áp cho câu đầu trang: đã có lúc lật trang) */
  gap(s, i){ return !i ? 0 : /^(bỗng|bất ngờ|đột nhiên|suddenly)/i.test(s) ? 700 : /^(nhưng|but)(?!\p{L})/iu.test(s) ? 380 : 0; },
  /* chờ trước khi lật trang: trang sau có chuyện bất ngờ thì để bé đoán lâu hơn */
  turn(segs, nextText, bed){ const ms=1300; return bed ? Math.round(ms*1.3) : ms; },   // bản 386: chủ dự án chốt chờ lật trang 1,3 giây cho mọi trang (giờ đi ngủ dài hơn 30%)
  part(x, EN){ const L=EN ? 'en' : LANG, t=x.lead ? x.t.replace(/:$/, ',') : x.t; return x.tell ? [{lang:L, text:t, tell:x.tell}] : EN ? [{lang:'en', text:t}] : t; },
  /* tạo trước đoạn sau để không hụt tiếng giữa lời dẫn và lời nhân vật */
  ahead(x, EN){ if(!x) return; const L=EN ? 'en' : LANG, V=L==='vi' ? (typeof AIVoice==='object' && AIVoice) : (typeof AIVoiceEn==='object' && AIVoiceEn); if(V && V.active()) try{ V.prefetch(x.lead ? x.t.replace(/:$/, ',') : x.t, x.tell); }catch(e){} },
  /* ---------- tranh ---------- */
  light(scene, x){ const o=[], calm=typeof isCalm==='function' && isCalm(); if(!scene) return ()=>{};
    const find=w=>[...scene.querySelectorAll('.sp')].filter(n=>w.pic && w.pic.includes(n.textContent));
    if(x.who){ const n=find(x.who)[0]; if(n){ n.classList.add('tk'); o.push(n); if(!calm && n.animate) o.push(n.animate([{scale:1.06},{scale:1.2},{scale:1.06}], {duration:460, iterations:Infinity, easing:'ease-in-out'})); } }
    else this.all(x.t).forEach(w=>find(w).forEach(n=>{ if(!o.includes(n)){ n.classList.add('tn'); o.push(n); } }));
    return ()=>o.forEach(n=>n.classList ? n.classList.remove('tk','tn') : n.cancel()); },
  /* ---------- tiếng động: [lời kể, tên] ---------- */
  CUES:[[/gõ cửa|knock/i,'knock'], [/thổi (phù|vù|ù|mạnh)|gọi gió|gió lớn|huffed|whoosh|blew (hard|and)/i,'wind'], [/đổ mưa|mưa to|mưa rơi|mưa về|rain (fell|came|poured)|heavy rain/i,'rain'],
    [/đồng hồ điểm|clock struck/i,'bell'], [/xuống (nước|hồ|biển|giếng)|into the (water|lake|sea|well)/i,'splash'], [/(bụt|tiên)[^.:]*hiện (ra|lên)|vẫy (chiếc )?đũa|fairy [^.:]*(appeared|waved)/i,'magic']],
  cueOf(t){ const c=this.CUES.find(c=>c[0].test(t)); return c ? c[1] : ''; },
  cue(k){ this.lastCue=k;
    if(k==='wind'){ noise(.9,'bandpass',520,.16,0,false,.7,.25); noise(.7,'bandpass',760,.1,.35,false,.7,.2); }
    else if(k==='knock') [0,.2,.4].forEach(w=>{ tone(190,.07,'sine',w,.26); noise(.04,'lowpass',700,.12,w); });
    else if(k==='rain') noise(1.5,'bandpass',2200,.05,0,false,.5,.3);
    else if(k==='bell') [0,.55].forEach(w=>{ tone(523,.9,'sine',w,.13); tone(1046,.5,'sine',w,.04); });
    else if(k==='splash'){ noise(.4,'bandpass',900,.12,0,false,.8,.03); tone(420,.12,'sine',.12,.07); }
    else if(k==='magic') [784,988,1175,1568].forEach((f,i)=>tone(f,.35,'sine',i*.09,.07)); },
  /* tiếng cảnh rất khẽ: nước và sóng chảy liền, chim và dế thỉnh thoảng. Cùng cảnh thì giữ nguyên khi lật trang */
  AMB:{sea:'water', river:'water', night:'cricket', forest:'bird', garden:'bird', field:'bird'},
  scene(bg, on){ const k=on && settings.sfx && !(typeof Calm==='object' && Calm.on()) ? this.AMB[bg]||'' : ''; if(k+'|'+(k==='water' ? bg : '')===this.amb) return; this.quiet(); if(!k || !actx) return;
    this.amb=k+'|'+(k==='water' ? bg : ''); let live=true, tm=0;
    if(k==='water'){ const c=actx, s=c.createBufferSource(), f=c.createBiquadFilter(), g=c.createGain(), o=c.createOscillator(), d=c.createGain();
      s.buffer=getNoise(); s.loop=true; f.type='lowpass'; f.frequency.value=bg==='sea' ? 420 : 750; g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(.035, c.currentTime+1.5); o.frequency.value=bg==='sea' ? .13 : .4; d.gain.value=bg==='sea' ? .02 : .006;
      o.connect(d); d.connect(g.gain); s.connect(f); f.connect(g); g.connect(Mix.sfx||c.destination); s.start(); o.start();
      this.stopAmb=()=>{ live=false; try{ const t=c.currentTime; o.stop(t); g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .15); s.stop(t+.8); }catch(e){} }; return; }
    const go=()=>{ if(!live) return; if(document.visibilityState==='visible'){ if(k==='cricket') [0,.09,.18].forEach(w=>tone(2300,.05,'sine',w,.012)); else { const f=1500+Math.random()*500; [0,.13,.3].forEach((w,i)=>tone(f*(1+i*.09),.09,'sine',w,.014)); } } tm=setTimeout(go, k==='cricket' ? 2600+Math.random()*2200 : 6000+Math.random()*5000); };
    tm=setTimeout(go, 1500); this.stopAmb=()=>{ live=false; clearTimeout(tm); }; },
  quiet(){ if(this.stopAmb) this.stopAmb(); this.stopAmb=null; this.amb=''; },
  /* ---------- lời của người kể ---------- */
  hello(s, short){ const n=tr(s.vi, s.en); if(short) return tr(`Mình kể chuyện ${n} nhé.`,`Here is the story: ${n}.`); return pick([tr(`Con ngồi thoải mái nhé. Mình kể chuyện ${n}.`,`Are you comfy? Here is the story: ${n}.`), tr(`Con lại đây nghe kể chuyện nhé. Chuyện ${n}.`,`Come and listen. This story is: ${n}.`), tr(`Con sẵn sàng chưa? Chuyện ${n} bắt đầu rồi đây.`,`Ready? Our story begins: ${n}.`)]); },
  join(s, pg){ const j=s && TELL_JOIN[s.id]; return j && j[0]===pg ? (s.lang==='en' ? j[2] : tr(j[1], j[2])) : ''; }
};
