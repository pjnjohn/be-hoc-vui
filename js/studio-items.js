'use strict';
/* =========================================================
   🎬 STUDIO – danh sách đồ gắn và bạn nhảy (26 món, khớp docs/studio-hinh-AI.md).
   Hình thật: img/studio/<id>.webp (chủ dự án tạo bằng AI, xử lý bằng tools/studio-assets.mjs).
   Chưa có hình thì dùng hình vẽ bằng code (js/studio-fx.js, js/studio-drawn.js – bản SV); hình AI có sau này sẽ tự thay chỗ.
   w  = bề rộng món / bề rộng mặt;  dy = dịch dọc theo bề rộng mặt, tính từ giữa hai mắt (âm = lên trên).
   ========================================================= */
// id của các món đã có hình thật trong img/studio/ (tools/studio-assets.mjs tự ghi lại dòng này)
const STUDIO_ART = [];
/* bản 268 (SD3): group = chỗ (slot). Nhóm 'many' (Đeo nhiều): mỗi chỗ một món, đeo cùng lúc nhiều chỗ. Nhóm 'one' (Chọn 1): một món.
   Thẻ trong khay: hàng Đeo nhiều 👑 🐱 🕶️ 🐽 ✨, hàng Chọn 1 🎭 🌄 🖼️ 👸 (🎵 tạm ở hàng này tới SD4). */
const STUDIO_SEL = {head:'many', ears:'many', eyes:'many', nose:'many', cheek:'many', fx:'many', hand:'many', sticker:'many', mask:'one', warp:'one', makeup:'one', shape:'one', bg:'one', frame:'one', buddy:'one'};
const STUDIO_TAB_OF = {cheek:'nose', fx:'magic', hand:'magic'};
const STUDIO_TABS_MANY = ['head','ears','eyes','nose','magic','sticker'], STUDIO_TABS_ONE = ['mask','warp','makeup','shape','bg','frame','buddy'];   /* bản 280 (SD7): 🤪 Mặt vui */   // bản 272 (SD5): ⭐ Khuôn
   // bản 269 (SD4): 🎵 rời khay, sang nút dưới ⏺
const STUDIO_GROUPS = STUDIO_TABS_MANY.concat(STUDIO_TABS_ONE).filter(g=>g!=='magic');
const STUDIO_MAX_WORN = 8;   // giới hạn chung cho mọi bé (giữ máy mượt), không theo tuổi
function studioNorm(it){ if(it && !it.slot){ it.slot=it.group; it.sel=STUDIO_SEL[it.group] || 'one'; it.tab=STUDIO_TAB_OF[it.group] || it.group; } return it; }
const STUDIO_GROUP_NAME = {makeup:['Hoá trang','Face paint','💄'], warp:['Mặt vui','Funny face','🤪'], sticker:['Nhãn dán','Stickers','🌟'], eyes:['Mắt','Eyes','🕶️'], nose:['Mũi','Nose','🐽'], mask:['Mặt nạ','Masks','🎭'], bg:['Phông','Backdrops','🌄'], magic:['Phép màu','Magic','✨'], music:['Nhạc','Music','🎵'], head:['Đồ đội','Headwear','👑'], ears:['Tai','Ears','🐱'], frame:['Khung','Frames','🖼️'], shape:['Khuôn','Shapes','⭐'], buddy:['Bạn nhảy','Dance buddy','👸']};
const STUDIO_ITEMS = [
  {id:'crown-gold',    group:'head', vi:'vương miện vàng', en:'gold crown',     ipa:'/ɡoʊld kraʊn/',       w:1.15, dy:-1.05, ic:'👑', c:'#f6c945'},
  {id:'tiara-silver',  group:'head', vi:'vương miện bạc',  en:'tiara',          ipa:'/tiˈɑːrə/',           w:1.05, dy:-0.95, ic:'💎', c:'#cfd8e8'},
  {id:'flower-wreath', group:'head', vi:'vòng hoa',        en:'flower crown',   ipa:'/ˈflaʊər kraʊn/',     w:1.35, dy:-0.95, ic:'🌸', c:'#f7a8c4'},
  {id:'party-hat',     group:'head', vi:'mũ sinh nhật',    en:'party hat',      ipa:'/ˈpɑːrti hæt/',       w:0.85, dy:-1.35, ic:'🎉', c:'#8ecdf2'},
  {id:'witch-hat',     group:'head', vi:'mũ phù thủy',     en:'witch hat',      ipa:'/wɪtʃ hæt/',          w:1.4,  dy:-1.3,  ic:'🧙', c:'#a98ad8'},
  {id:'big-bow',       group:'head', vi:'nơ to',           en:'big bow',        ipa:'/bɪɡ boʊ/',           w:0.95, dy:-1.05, ic:'🎀', c:'#f59ab8'},
  {id:'ears-cat',      group:'ears', vi:'tai mèo',         en:'cat ears',       ipa:'/kæt ɪrz/',           w:1.5,  dy:-1.05, ic:'🐱', c:'#f3e3d3'},
  {id:'ears-bunny',    group:'ears', vi:'tai thỏ',         en:'bunny ears',     ipa:'/ˈbʌni ɪrz/',         w:1.3,  dy:-1.45, ic:'🐰', c:'#fbeef3'},
  {id:'ears-bear',     group:'ears', vi:'tai gấu',         en:'bear ears',      ipa:'/ber ɪrz/',           w:1.55, dy:-0.95, ic:'🐻', c:'#c99a6e'},
  {id:'horn-unicorn',  group:'ears', vi:'sừng kỳ lân',     en:'unicorn horn',   ipa:'/ˈjuːnɪkɔːrn hɔːrn/', w:0.9,  dy:-1.3,  ic:'🦄', c:'#e9c8f2'},
  {id:'ears-fox',      group:'ears', vi:'tai cáo',         en:'fox ears',       ipa:'/fɑːks ɪrz/',         w:1.5,  dy:-1.05, ic:'🦊', c:'#f2a35e'},
  {id:'glasses-heart', group:'eyes', vi:'kính trái tim',   en:'heart glasses',  ipa:'/hɑːrt ˈɡlæsɪz/',     w:1.1,  dy:0,     ic:'😍', c:'#f78fb3'},
  {id:'glasses-star',  group:'eyes', vi:'kính ngôi sao',   en:'star glasses',   ipa:'/stɑːr ˈɡlæsɪz/',     w:1.15, dy:0,     ic:'🤩', c:'#f6c945'},
  {id:'nose-clown',    group:'nose', vi:'mũi chú hề',      en:'clown nose',     ipa:'/klaʊn noʊz/',        w:0.3,  dy:0.42,  at:'nose', ic:'🔴', c:'#ef5350'},
  {id:'whiskers-cat',  group:'cheek', vi:'râu mèo',         en:'cat whiskers',   ipa:'/kæt ˈwɪskərz/',      w:0.95, dy:0.5,   at:'nose', ady:0.1, ic:'😺', c:'#f3e3d3'},
  {id:'cheeks-sparkle',group:'cheek', vi:'má hồng',         en:'rosy cheeks',    ipa:'/ˈroʊzi tʃiːks/',     w:1.0,  dy:0.45,  at:['cheekL','cheekR'], aw:0.42, ic:'✨', c:'#f9b8c8'},
  {id:'frame-castle',  group:'frame', vi:'khung lâu đài',  en:'castle frame',   ipa:'/ˈkæsəl freɪm/',      ic:'🏰', c:'#f4c6de'},
  {id:'frame-flowers', group:'frame', vi:'khung vườn hoa', en:'flower frame',   ipa:'/ˈflaʊər freɪm/',     ic:'🌷', c:'#bfe3b0'},
  {id:'frame-stars',   group:'frame', vi:'khung trời sao', en:'starry frame',   ipa:'/ˈstɑːri freɪm/',     ic:'🌟', c:'#6f63b8'},
  {id:'frame-sea',     group:'frame', vi:'khung biển xanh',en:'sea frame',      ipa:'/siː freɪm/',         ic:'🐠', c:'#86c6e6'},
  {id:'buddy-princess',group:'buddy', vi:'công chúa',      en:'princess',       ipa:'/ˈprɪnses/',          ic:'👸', c:'#f7b6d2'},
  {id:'buddy-prince',  group:'buddy', vi:'hoàng tử',       en:'prince',         ipa:'/prɪns/',             ic:'🤴', c:'#8fb8ea'},
  {id:'buddy-teddy',   group:'buddy', vi:'gấu bông',       en:'teddy bear',     ipa:'/ˈtedi ber/',         ic:'🧸', c:'#d2a679'},
  {id:'buddy-kitten',  group:'buddy', vi:'mèo con',        en:'kitten',         ipa:'/ˈkɪtən/',            ic:'🐈', c:'#f1e4d8'},
  {id:'buddy-puppy',   group:'buddy', vi:'cún con',        en:'puppy',          ipa:'/ˈpʌpi/',             ic:'🐶', c:'#e7c27d'},
  {id:'buddy-unicorn', group:'buddy', vi:'kỳ lân',         en:'unicorn',        ipa:'/ˈjuːnɪkɔːrn/',       ic:'🦄', c:'#e5d2f5'},
  {id:'buddy-robot',   group:'buddy', vi:'rô-bốt',         en:'robot',          ipa:'/ˈroʊbɑːt/',          ic:'🤖', c:'#b9d3e8'}
];
