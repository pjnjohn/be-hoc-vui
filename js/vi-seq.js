'use strict';
/* =========================================================
   📚 BẢNG ÂM VẦN LỚP 1 THEO BÀI (bản 231, GC5a)
   Thứ tự 83 bài Tiếng Việt 1 Kết nối tri thức, tập 1 (nguồn: trang bài tập theo bài của VietJack,
   xem reports/Tiếng Việt tiếng Anh MN lớp 5 GC5.md mục 2). Chủ dự án kiểm lại với sách thật khi có.
   Bài 5, 10, 15… 80–83 là ôn tập; bài 29 là luyện tập chính tả.
   VI_SEQ: {bai, kind:'am'|'van'|'on'|'ct', ten, on:[âm đầu mới], van:[vần mới], tone:[dấu mới], tuan}
   – nguyên âm đơn (a, e, ê, o, ô, ơ, i, u, ư, y) ghi trong `van` vì đứng một mình cũng là vần (bà, cá, mẹ).
   KHÔNG KHOÁ: "bài đang học" (viBai, lưu theo bé) chỉ để chọn mặc định – bé chạm được mọi bài.
   Nạp trước js/stories.js và js/viet.js (storyVan, viPick dùng ở đó).
   ========================================================= */
const VI_SEQ = (()=>{
  // [bai, kind, ten, on, van, tone]
  const A = [
    [1,'am','A a',[],['a'],[]], [2,'am','B b, dấu huyền',['b'],[],['huyền']], [3,'am','C c, dấu sắc',['c'],[],['sắc']], [4,'am','E e Ê ê',[],['e','ê'],[]],
    [6,'am','O o, dấu hỏi',[],['o'],['hỏi']], [7,'am','Ô ô, dấu nặng',[],['ô'],['nặng']], [8,'am','D d Đ đ',['d','đ'],[],[]], [9,'am','Ơ ơ, dấu ngã',[],['ơ'],['ngã']],
    [11,'am','I i K k',['k'],['i'],[]], [12,'am','H h L l',['h','l'],[],[]], [13,'am','U u Ư ư',[],['u','ư'],[]], [14,'am','Ch ch Kh kh',['ch','kh'],[],[]],
    [16,'am','M m N n',['m','n'],[],[]], [17,'am','G g Gi gi',['g','gi'],[],[]], [18,'am','Gh gh Nh nh',['gh','nh'],[],[]], [19,'am','Ng ng Ngh ngh',['ng','ngh'],[],[]],
    [21,'am','R r S s',['r','s'],[],[]], [22,'am','T t Tr tr',['t','tr'],[],[]], [23,'am','Th th, ia',['th'],['ia'],[]], [24,'am','ua, ưa',[],['ua','ưa'],[]],
    // p đi cùng ph (pin, píp) – sách dạy chữ p trong bài Ph ph
    [26,'am','Ph ph Qu qu',['p','ph','qu'],[],[]], [27,'am','V v X x',['v','x'],[],[]], [28,'am','Y y',[],['y'],[]],
    [29,'ct','Luyện tập chính tả',[],[],[]]];
  const V = ['an ăn ân','on ôn ơn','en ên in un','am ăm âm',null,'om ôm ơm','em êm im um','ai ay ây','oi ôi ơi',null,
    'ui ưi','ao eo','au âu êu','iu ưu',null,'ac ăc âc','oc ôc uc ưc','at ăt ât','ot ôt ơt',null,
    'et êt it','ut ưt','ap ăp âp','op ôp ơp',null,'ep êp ip up','anh ênh inh','ach êch ich','ang ăng âng',null,
    'ong ông ung ưng','iêc iên iêp','iêng iêm yên','iêt iêu yêu',null,'uôi uôm','uôc uôt','uôn uông','ươi ươu',null,
    'ươc ươt','ươm ươp','ươn ương','oa oe',null,'oan oăn oat oăt','oai uê uy','uân uât','uyên uyêt'];
  V.forEach((s,i)=>{ if(s) A.push([31+i,'van',s,[],s.split(' '),[]]); });
  const by={}; A.forEach(x=>by[x[0]]=x);
  const out=[];
  for(let b=1;b<=83;b++){ const x=by[b] || [b,'on', b===80 || b%5===0 && b<80 ? 'Ôn tập và kể chuyện' : 'Ôn tập',[],[],[]];
    out.push({bai:b, kind:x[1], ten:x[2], on:x[3], van:x[4], tone:x[5], tuan:Math.ceil(b/5)}); }
  return out;
})();
const VI_TONES = ['huyền','sắc','hỏi','ngã','nặng'];
/* bài dạy từng âm đầu / vần / dấu */
const VI_SEQ_AT = (()=>{ const m={on:{}, van:{}, tone:{ngang:0}};
  for(const L of VI_SEQ){ for(const k of ['on','van','tone']) for(const x of L[k]) if(!(x in m[k])) m[k][x]=L.bai; }
  m.on['']=0; return m; })();
const viBaiOfVan = v => VI_SEQ_AT.van[v] || 0;   // 0 = vần chưa có trong tên bài (vd. "eng")
const viBaiOfOn = o => VI_SEQ_AT.on[o] || 0;
/* âm, vần, dấu đã học tới hết bài `bai` */
function viKnown(bai){ const k={on:new Set(['']), van:new Set(), tone:new Set(['ngang'])};
  for(const L of VI_SEQ){ if(L.bai>bai) break; L.on.forEach(x=>k.on.add(x)); L.van.forEach(x=>k.van.add(x)); L.tone.forEach(x=>k.tone.add(x)); }
  return k; }
/* tách một tiếng: {on: âm đầu, van: vần (không dấu), tone: thanh}. "gìn" → gi + in + huyền, "quả" → qu + a + hỏi, "yêu" → '' + yêu */
const VI_TONE_MARK = {'\u0300':'huyền', '\u0301':'sắc', '\u0309':'hỏi', '\u0303':'ngã', '\u0323':'nặng'};
function viParse(w){
  const d=String(w).toLowerCase().normalize('NFD'); let tone='ngang';
  for(const c of d) if(VI_TONE_MARK[c]) tone=VI_TONE_MARK[c];
  const s=d.replace(/[\u0300\u0301\u0303\u0309\u0323]/g,'').normalize('NFC').replace(/[^a-zăâêôơưđ]/g,'');
  const V=/[aeiouyăâêôơư]/;
  let on='', van=s;
  if(/^gi/.test(s) && !/^gh/.test(s)){
    const r=s.slice(2);
    on='gi';
    if(!V.test(r)) van='i'+r;                        // gì, gìn, gịt: âm i nằm trong gi
    else if(/^ê./.test(r)) van='i'+r;                // giếng, giêng: gi + iêng
    else van=r;                                      // gió, già, giường
  } else {
    const m=s.match(/^(ngh|ng|gh|kh|nh|ph|th|tr|ch|qu|[bcdđghklmnpqrstvx])/);
    if(m){ on=m[1]; van=s.slice(on.length); }
  }
  if(!V.test(van)){ on=''; van=''; }
  return {on, van, tone};
}
/* bài sớm nhất bé đọc được tiếng này (âm đầu, vần, dấu đều đã học); Infinity = có phần chưa có trong bảng */
function viLesson(w){ const P=viParse(w); if(!P.van) return 0;
  const a=VI_SEQ_AT.on[P.on], b=VI_SEQ_AT.van[P.van], c=VI_SEQ_AT.tone[P.tone];
  if(a==null || b==null || c==null) return Infinity;
  return Math.max(a, b, c); }
/* vần của một tiếng (bỏ dấu thanh và âm đầu) – tên cũ, js/stories.js dùng để tô các tiếng cùng vần */
const storyVan = w => viParse(w).van;
/* đoán bài theo ngày: từ 5/9 khoảng 5 bài một tuần; học kỳ 2 và tháng 6–8 là bài 83 (đã học hết âm vần) */
function viBaiDefault(d){ d=d||new Date(); const m=d.getMonth();
  if(m>=5 && m<=7) return 83;
  const y=m>=8 ? d.getFullYear() : d.getFullYear()-1, start=new Date(y, 8, 5);
  const days=Math.floor((d-start)/864e5); if(days<0) return 1;
  return Math.max(1, Math.min(83, 1+Math.floor(days*5/7))); }
/* bài bé đang học (lưu theo bé, khoá viBai; bố mẹ chọn ở khu bố mẹ) */
function viBaiCur(){ const v=+store.get('viBai', 0); return v>=1 && v<=83 ? Math.round(v) : viBaiDefault(); }
const viBaiName = b => { const L=VI_SEQ[b-1]; return L ? `Bài ${b}: ${L.ten}` : ''; };
/* chia một danh sách theo bài: gần (10 bài tới viBai), trước (ôn), sau (chưa học – vẫn ra, không khoá).
   10 bài vừa qua không có mục nào (vd. bài 20 mà hỏi vần) thì 10 bài kế tiếp làm nhóm "gần". */
function viBuckets(list, baiOf, cur){ cur=cur||viBaiCur(); let near=[], old=[], later=[];
  for(const x of list){ const b=baiOf(x)||0; (b>cur ? later : b>cur-10 ? near : old).push(x); }
  if(!near.length && later.length){ const f=Math.min(...later.map(x=>baiOf(x)||0));
    near=later.filter(x=>(baiOf(x)||0)<f+10); later=later.filter(x=>(baiOf(x)||0)>=f+10); }
  return {near, old, later}; }
/* chọn một mục: 70% gần, 25% ôn bài trước, 5% bài sau. Từ bài 80 (ôn tập cuối kỳ) thì chọn đều mọi bài. */
function viPick(list, baiOf, cur){ cur=cur||viBaiCur();
  if(cur>=80) return pick(list);
  const B=viBuckets(list, baiOf, cur), r=Math.random();
  const order = r<0.7 ? [B.near, B.old, B.later] : r<0.95 ? [B.old, B.near, B.later] : [B.later, B.near, B.old];
  const g=order.find(a=>a.length); return g ? pick(g) : pick(list); }
