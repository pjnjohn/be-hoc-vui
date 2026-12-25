'use strict';
/* =========================================================
   🇬🇧 TRUYỆN SONG NGỮ (bản 314, SG1 một phần + SG2) – đọc truyện tiếng Anh, câu tiếng Việt ẩn sau nút 🇻🇳.
   - Dùng câu Việt – Anh sẵn có của truyện trong app. Trang có số câu hai bên khác nhau thì ghép cả trang thành một cặp.
   - STORY_EASE: 1 ít từ mới, 2 vừa, 3 nhiều từ mới (node tools/en-level.mjs --map). BI_GLOSS: thẻ từ mới, phiên âm Anh-Mỹ từ CMUdict (BSD).
   - Khoá theo bé: selfBi (đang lọc song ngữ), sgListen (đọc kèm nghe), sgFirst ('vi' | 'en'). Lớp chỉ chọn sẵn sgFirst.
   Tiền tố CSS: rsf- (chung với js/readself.js). Nghĩa từ mới: CHỜ DUYỆT.
   ========================================================= */
const STORY_EASE = {'cay-khe':1, 'so-dua':2, 'thanh-giong':3, 'su-tich-dua-hau':2, 'tam-cam':1, 'con-rong-chau-tien':2, 'ong-tao-ca-chep':2, 'cay-tre-tram-dot':2, 'son-tinh-thuy-tinh':2, 'banh-chung-banh-giay':2, 'su-tich-ho-guom':3, 'coc-kien-troi':2, 'chu-cuoi':2, 'su-tich-cay-vu-sua':1, 'thach-sanh':3, 'tho-va-rua':3, 'su-tu-va-chuot':2, 'cao-va-qua':3, 'ba-chu-heo-con':2, 'vit-con-xau-xi':1, 'kien-va-chau-chau':2, 'co-be-toc-vang':1, 'co-ga-mai-do':2, 'chuot-thanh-pho-chuot-dong-que':1, 'cau-be-chan-cuu':2, 'bo-quan-ao-moi-cua-hoang-de':2, 'nguoi-tho-giay-va-chu-lun':1, 'cu-cai-khong-lo':3, 'gio-va-mat-troi':2, 'co-be-lo-lem':3, 'cong-chua-ngu-trong-rung':2, 'bach-tuyet-va-bay-chu-lun':1, 'nang-cong-chua-va-hat-dau':2, 'co-be-ti-hon':1, 'hoang-tu-ech':2, 'nang-tien-ca':1, 'muoi-hai-nang-cong-chua-khieu-vu':2, 'ga-trong-ngu-quen':3, 'voi-so-chuot':3, 'chiec-mu-biet-bay':1, 'ech-con-hoc-hat':2, 'gau-di-mua-mat':2, 'meo-con-soi-guong':3, 'lon-con-tam-bun':1, 'rua-con-di-hoc':2, 'vet-hoc-noi':3, 'cai-bong-cua-be':2};
const BI_GLOSS = Object.fromEntries(`
coconut|🥥|quả dừa|ˈkoʊkənʌt
hen|🐔|gà mái|hen
rooster|🐓|gà trống|ˈruːstɚ
wedding|💒|đám cưới|ˈwedɪŋ
flute|🎶|ống sáo|fluːt
bamboo|🎋|cây tre|bæmˈbuː
village|🏡|ngôi làng|ˈvɪlədʒ
seeds|🌱|hạt giống|siːdz
planted|🌱|đã trồng|ˈplæntɪd
watermelon|🍉|quả dưa hấu|ˈwɔːtɚmelən
shiny|✨|sáng bóng|ˈʃaɪni
sand|🏖️|cát|sænd
basket|🧺|cái giỏ|ˈbæskət
shrimp|🦐|con tôm|ʃrɪmp
queen|👸|hoàng hậu|kwiːn
dragon|🐉|con rồng|ˈdræɡən
hundred|💯|một trăm|ˈhʌndrəd
emperor|👑|hoàng đế|ˈempərɚ
carp|🐟|cá chép|kɑːrp
lake|🏞️|cái hồ|leɪk
elephant|🐘|con voi|ˈeləfənt
earth|🌍|trái đất|ɝːθ
golden|🌟|màu vàng óng|ˈɡoʊldən
turtle|🐢|con rùa|ˈtɝːtəl
sword|⚔️|thanh gươm|sɔːrd
crab|🦀|con cua|kræb
fox|🦊|con cáo|fɑːks
thunder|⚡|sấm|ˈθʌndɚ
plants|🌿|cây cối|plænts
wet|💦|ướt|wet
eagle|🦅|đại bàng|ˈiːɡəl
monster|👹|quái vật|ˈmɑːnstɚ
pot|🍲|cái nồi|pɑːt
soldiers|💂|những người lính|ˈsoʊldʒɚz
soldier|💂|người lính|ˈsoʊldʒɚ
hare|🐇|thỏ rừng|her
tortoise|🐢|rùa cạn|ˈtɔːrtəs
owl|🦉|con cú|aʊl
race|🏁|cuộc đua|reɪs
asleep|😴|đang ngủ|əˈsliːp
paw|🐾|bàn chân thú|pɔː
tiny|🐜|bé xíu|ˈtaɪni
crow|🐦|con quạ|kroʊ
branch|🌿|cành cây|bræntʃ
voice|🎤|giọng|vɔɪs
wolf|🐺|con sói|wʊlf
straw|🌾|rơm|strɔː
bricks|🧱|những viên gạch|brɪks
brick|🧱|viên gạch|brɪk
duck|🦆|con vịt|dʌk
swan|🦢|thiên nga|swɑːn
ducklings|🐥|đàn vịt con|ˈdʌklɪŋz
ant|🐜|con kiến|ænt
grasshopper|🦗|châu chấu|ˈɡræshɑːpɚ
grains|🌾|hạt thóc|ɡreɪnz
porridge|🥣|cháo|ˈpɔːrədʒ
chicks|🐤|đàn gà con|tʃɪks
wheat|🌾|lúa mì|wiːt
baked|🍞|đã nướng|beɪkt
nuts|🌰|các loại hạt|nʌts
shepherd|🐑|người chăn cừu|ˈʃepɚd
shouted|📢|đã hét to|ˈʃaʊtɪd
parade|🎉|cuộc diễu hành|pəˈreɪd
clapped|👏|đã vỗ tay|klæpt
socks|🧦|đôi tất|sɑːks
midnight|🕛|nửa đêm|ˈmɪdnaɪt
shoemaker|👞|thợ đóng giày|ˈʃuːmeɪkɚ
elves|🧝|các chú tiên nhỏ|elvz
pulled|💪|đã kéo|pʊld
blew|💨|đã thổi|bluː
shade|⛱️|bóng mát|ʃeɪd
magic|✨|phép màu|ˈmædʒɪk
pumpkin|🎃|quả bí ngô|ˈpʌmpkɪn
castle|🏰|lâu đài|ˈkæsəl
kingdom|🏰|vương quốc|ˈkɪŋdəm
knocked|🚪|đã gõ cửa|nɑːkt
toad|🐸|con cóc|toʊd
thumb|👍|ngón tay cái|θʌm
witch|🧙|mụ phù thuỷ|wɪtʃ
plate|🍽️|cái đĩa|pleɪt
pillow|🛏️|cái gối|ˈpɪloʊ
mermaid|🧜|nàng tiên cá|ˈmɝːmeɪd
waves|🌊|sóng|weɪvz
shore|🏖️|bờ biển|ʃɔːr
diamonds|💎|kim cương|ˈdaɪməndz
silver|🥈|màu bạc|ˈsɪlvɚ
alarm|⏰|chuông báo thức|əˈlɑːrm
moo|🐄|bò kêu|muː
peanut|🥜|hạt lạc|ˈpiːnət
honey|🍯|mật ong|ˈhʌni
market|🛒|chợ|ˈmɑːrkət
carrots|🥕|cà rốt|ˈkærəts
balloon|🎈|bóng bay|bəˈluːn
kitten|🐱|mèo con|ˈkɪtən
shell|🐚|cái vỏ|ʃel
parrot|🦜|con vẹt|ˈperət
sneezed|🤧|đã hắt hơi|sniːzd
bin|🗑️|thùng rác|bɪn
married|💍|đã cưới|ˈmerid
marry|💍|cưới|ˈmeri
sweep|🧹|quét|swiːp
swept|🧹|đã quét|swept
slippers|👠|đôi giày|ˈslɪpɚz
jealous|😒|ghen tị|ˈdʒeləs
bee|🐝|con ong|biː
squeak|🐭|tiếng chít chít|skwiːk
forgot|🤔|đã quên|fɚˈɡɑːt
sparrows|🐦|chim sẻ|ˈsperoʊz
sticky|🍚|dẻo, dính|ˈstɪki
fisherman|🎣|người đánh cá|ˈfɪʃɚmæn
scolded|😠|đã mắng|ˈskoʊldɪd
hugged|🤗|đã ôm|hʌɡd
bloomed|🌸|đã nở hoa|bluːmd
split|✂️|chia đôi|splɪt
trade|⚖️|trao đổi|treɪd
scared|😨|sợ hãi|skerd
nap|😴|giấc ngủ ngắn|næp
fresh|🍃|tươi mới|freʃ
land|🏝️|vùng đất|lænd
deep|🌊|sâu|diːp
waved|👋|đã vẫy tay|weɪvd
landed|🛬|đã đáp xuống|ˈlændəd
whole|⭕|cả, toàn bộ|hoʊl
`.trim().split('\n').map(l=>{ const [w,e,vi,ipa]=l.split('|'); return [w,[e,vi,ipa]]; }));
BOOK_LIST.forEach(b=>{ if(b.ease) STORY_EASE[b.id]=b.ease; });   // NV1 (bản 321): truyện tranh CC BY có đủ hai thứ tiếng
const BiRead = {
  EASE:[null, ['Ít từ mới','Few new words'], ['Vừa','Some new words'], ['Nhiều từ mới','Many new words']],
  list(){ return [...STORIES.filter(s=>STORY_EASE[s.id]), ...BOOK_LIST.filter(b=>b.ease)].sort((a,b)=>STORY_EASE[a.id]-STORY_EASE[b.id]); },
  first(){ const v=store.get('sgFirst', ''); return v==='vi' || v==='en' ? v : levelNum()<=1 ? 'vi' : 'en'; },
  words(s){ const W=s.pages.map(p=>p.en).join(' ').toLowerCase().match(/[a-z]+/g)||[]; return [...new Set(W)].filter(w=>BI_GLOSS[w]).slice(0,5); },
  ipa(w){ const d=typeof enLookup==='function' ? enLookup(w) : null; return d ? d[0] : enAccent()==='us' ? BI_GLOSS[w][2] : ''; },
  /* mỗi trang 1–2 cặp câu {vi, en} */
  split(s){ const out=[]; s.pages.forEach(p=>{ const V=rsfSent(p.vi), E=rsfSent(p.en), L=V.length===E.length ? E.map((en,i)=>({vi:V[i],en})) : [{vi:p.vi,en:p.en}]; let cur=[], n=0;
      L.forEach(x=>{ const k=x.en.split(/\s+/).length; if(cur.length && (cur.length>=2 || n+k>22)){ out.push({p,L:cur}); cur=[]; n=0; } cur.push(x); n+=k; }); out.push({p,L:cur}); }); return out; },
  read(root, s, back){
    const P=this.split(s), key=s.id+'#en'; let i=Math.min(P.length-1, ReadSelf.page(key)), gen=0, stopW=null; root.innerHTML='';
    const box=el('div','rsf-read rsf-bi'), scene=el('div','sscene rsf-scene'), text=el('div','rsf-text'), bar=el('div','sbar rsf-bar'), num=el('span','snum'), live=g=>g===gen && box.isConnected;
    const quiet=()=>{ gen++; if(stopW){ stopW(); stopW=null; } stopSpeech(); text.querySelectorAll('.now').forEach(x=>x.classList.remove('now')); }, leave=()=>{ quiet(); back(); };
    /* đọc một câu Anh, tô từng từ: ước lượng theo độ dài từ; máy báo vị trí đang đọc thì bám theo */
    const sayEn=async(line,t)=>{ const ws=[...line.querySelectorAll('.rsf-w')], pct=Learn.pct(); let k=-1, tm=0, sync=false; const set=n=>{ k=n; ws.forEach((w,j)=>w.classList.toggle('now', j===n)); }, step=()=>{ if(sync || k+1>=ws.length) return; set(k+1); tm=setTimeout(step, ((ws[k].textContent.length+1)*70+(/[.,!?:;]$/.test(ws[k].textContent)?200:0))/pct); };
      if(stopW) stopW(); const off=stopW=()=>{ clearTimeout(tm); speakRaw.onword=null; ws.forEach(w=>w.classList.remove('now')); line.classList.remove('read'); }; line.classList.add('read'); tm=setTimeout(step,150); speakRaw.onword=(e,x)=>{ if(e.name && e.name!=='word') return; sync=true; clearTimeout(tm); const n=x.slice(0,e.charIndex).split(/\s+/).filter(Boolean).length; if(n<ws.length) set(n); };
      Learn.force=true; try{ await say([{lang:'en',text:t}]); } finally{ Learn.force=false; off(); if(stopW===off) stopW=null; } };
    const sayVi=async(line,t)=>{ line.classList.add('now'); try{ await say(t); } finally{ line.classList.remove('now'); } };
    const page=async()=>{ quiet(); const g=gen; for(const r of [...text.querySelectorAll('.rsf-pair')]){ if(!live(g)) return; if(this.first()==='vi'){ r.__open(true); await sayVi(r.__v, r.__x.vi); if(!live(g)) return; } await sayEn(r.__e, r.__x.en); } };
    const go=d=>{ quiet(); if(i+d>=P.length){ ReadSelf.page(key,0); return ReadSelf.finish(box, s, leave); } if(i+d<0) return; i+=d; ReadSelf.page(key,i); show(); };
    const B=(t,l,f)=>{ const b=el('button','pbtn',t); b.setAttribute('aria-label',l); b.onclick=f; bar.appendChild(b); return b; };
    B('📚',tr('Về kệ sách','Back to the shelf'),leave); const pv=B('◀',tr('Trang trước','Previous page'),()=>go(-1)); bar.appendChild(num); B('▶',tr('Trang sau','Next page'),()=>go(1)).classList.add('rsf-next');
    const ear=B('🎧',tr('Đọc kèm nghe','Read along'),()=>{ const on=!store.get('sgListen',true); store.set('sgListen',on); paint(); if(on) page(); else quiet(); }), ord=B('',tr('Đọc tiếng Việt trước','Vietnamese first'),()=>{ store.set('sgFirst', this.first()==='vi' ? 'en' : 'vi'); paint(); show(); });
    ear.classList.add('rsf-ear'); ord.classList.add('rsf-ord'); const paint=()=>{ const l=store.get('sgListen',true), v=this.first()==='vi'; ear.classList.toggle('off',!l); ear.setAttribute('aria-pressed',String(l)); ord.textContent=v ? 'Việt → Anh' : 'Anh'; ord.setAttribute('aria-pressed',String(v)); };
    const show=()=>{ quiet(); const {p,L}=P[i], vi1=this.first()==='vi'; ReadSelf.scene(scene,p); text.innerHTML=''; text.scrollTop=0;
      L.forEach(x=>{ const r=el('div','rsf-pair'), h=el('button','rsf-say','🔊'), e=el('span','rsf-line'), f=el('button','rsf-say rsf-vn','🇻🇳'), v=el('span','rsf-line rsf-vi',x.vi); r.__x=x; r.__e=e; r.__v=v; r.__open=o=>{ v.hidden=!o; f.setAttribute('aria-expanded',String(o)); }; r.__open(vi1);
        h.setAttribute('aria-label',tr('Nghe câu tiếng Anh','Hear the English')); f.setAttribute('aria-label',tr('Xem câu tiếng Việt','Show the Vietnamese')); h.onclick=()=>{ quiet(); sayEn(e,x.en); }; f.onclick=()=>{ quiet(); r.__open(v.hidden); if(!v.hidden) sayVi(v,x.vi); };
        x.en.split(/\s+/).forEach((w,j)=>{ if(j) e.append(' '); const a=el('span','rsf-w',w), c=w.replace(/[.,!?:;"“”…]/g,''); a.onclick=async ev=>{ ev.stopPropagation(); if(!c) return; quiet(); a.classList.add('now'); Learn.force=true; try{ await say([{lang:'en',text:c}]); } finally{ Learn.force=false; a.classList.remove('now'); } }; e.appendChild(a); }); r.append(h,e,f,v); text.appendChild(r); });
      num.textContent=(i+1)+' / '+P.length; pv.disabled=i===0; if(store.get('sgListen',true)) page(); };
    ReadSelf.swipe(box, text, go); ReadSelf.fit(root, scene, box);
    const start=()=>{ box.innerHTML=''; box.append(scene,text,bar); paint(); show(); }, W=this.words(s); root.appendChild(box); root.__rsf={at:()=>i, n:P.length};
    if(i>0 || !W.length) return start();
    const c=el('div','rsf-end rsf-new'), g=el('div','rsf-cards'); c.append(el('div','rsf-et','🌟 '+tr('Từ mới trong truyện','New words in this story')), g);
    W.forEach(w=>{ const [em,vi]=BI_GLOSS[w], ip=this.ipa(w), b=el('button','rsf-card',`<span class="e">${em}</span><b>${w}</b>${ip ? `<i>/${ip}/</i>` : ''}<small>${vi}</small>`); b.onclick=()=>{ Learn.force=true; say([{lang:'en',text:w}]).finally(()=>{ Learn.force=false; }); }; g.appendChild(b); });
    const row=el('div','rsf-row'), st=el('button','btn rsf-start','📖 '+tr('Đọc truyện','Read the story')); st.onclick=()=>{ sfx.tap(); quiet(); start(); }; row.appendChild(st); c.appendChild(row); box.appendChild(c);
  }
};
