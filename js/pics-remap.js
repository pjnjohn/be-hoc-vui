'use strict';
/* Sắp xếp lại nhóm công chúa: bỏ các tranh cô gái cũ (đã vẽ lại đẹp hơn), chuyển các tranh khác sang đúng nhóm */
(()=>{
  const DROP = ['the princess','the princess portrait','the long-haired princess','the mermaid','the fairy','the ballerina'];
  const MOVE = {'the castle':'fairy','the unicorn':'fairy','the magic wand':'fairy','the pumpkin carriage':'fairy','the throne':'fairy',
    'the frog prince':'fairy','the rose':'fairy','the kitten with a tiara':'fairy','the princess bed':'fairy','the swan':'fairy','the fairy mushroom house':'fairy','the teapot':'fairy',
    'the dress':'dress','the crown':'jewel','the heart necklace':'jewel','the jewelry box':'jewel',
    'the handbag':'shoes','the glass slipper':'shoes','the magic mirror':'beauty'};
  Object.assign(MOVE, {'the star lantern':'mid','the lantern':'mid','the mooncake':'mid','the moon rabbit':'mid','the lion dance head':'mid',
    'the chung cake':'tet','the apricot blossom':'tet','the red envelope':'tet','the kumquat tree':'tet','the five-fruit tray':'tet','the ao dai':'tet',
    'the Christmas tree':'xmas','the snowman':'xmas','the Christmas stocking':'xmas','the gingerbread man':'xmas','the candy cane':'xmas','the Christmas bells':'xmas',
    'the pumpkin':'halloween','the friendly ghost':'halloween','the Easter egg':'bday'});
  for(let i=PICS.length-1;i>=0;i--){ const p=PICS[i]; if(DROP.includes(p.en) && !p.v2) PICS.splice(i,1); else if(MOVE[p.en]) p.cat=MOVE[p.en]; }
  PIC_CATS.splice(0,1,
    {id:'princess', ic:'👸', vi:'Công chúa',  en:'Princess'},
    {id:'dress',    ic:'👗', vi:'Váy đầm',    en:'Dresses'},
    {id:'jewel',    ic:'👑', vi:'Vương miện & trang sức', en:'Crowns & jewels'},
    {id:'shoes',    ic:'👠', vi:'Giày & túi', en:'Shoes & bags'},
    {id:'beauty',   ic:'🎀', vi:'Phụ kiện',   en:'Accessories'},
    {id:'fairy',    ic:'🏰', vi:'Lâu đài & phép thuật', en:'Castles & magic'});
  const fi=PIC_CATS.findIndex(k=>k.id==='fest');
  PIC_CATS.splice(fi,1,
    {id:'xmas',      ic:'🎄', vi:'Giáng sinh', en:'Christmas'},
    {id:'tet',       ic:'🧧', vi:'Tết',        en:'Lunar New Year'},
    {id:'mid',       ic:'🏮', vi:'Trung thu',  en:'Mid-Autumn'},
    {id:'halloween', ic:'🎃', vi:'Halloween',  en:'Halloween'},
    {id:'bday',      ic:'🎂', vi:'Sinh nhật & tiệc', en:'Birthday & party'});
  /* tranh chân dung nét mảnh (fine) đứng đầu nhóm Công chúa: đưa lên ngay sau các trang trắng */
  { const fine=PICS.filter(p=>p.fine), rest=PICS.filter(p=>!p.fine), at=rest.findIndex(p=>!p.blank); PICS.length=0; PICS.push(...rest.slice(0, at<0?rest.length:at), ...fine, ...(at<0?[]:rest.slice(at))); }
})();
const PIC_GROUPS = [
  {id:'pr',    ic:'👸', vi:'Công chúa', en:'Princess', cats:['princess','dress','jewel','shoes','beauty','fairy']},
  {id:'fest',  ic:'🎉', vi:'Lễ hội',    en:'Holidays', cats:['xmas','tet','mid','halloween','bday']},
  {id:'world', ic:'🌍', vi:'Thế giới quanh bé', en:'World around me', cats:[]},
  {id:'half',  ic:'✏️', vi:'Vẽ tiếp', en:'Finish it', cats:['half']}
];
PIC_GROUPS[2].cats = PIC_CATS.map(k=>k.id).filter(id=>!PIC_GROUPS.some(g=>g.cats.includes(id)));
