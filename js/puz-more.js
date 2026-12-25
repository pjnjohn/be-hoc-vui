'use strict';
/* =========================================================
   🧩 GHÉP HÌNH: THÊM TRANH VÀ MẢNH RĂNG CƯA (bản 375, GH4)
   - PUZ_SCENES thêm tranh, mỗi tranh ghi sẵn `cat` (thể loại, xem PUZ_CATS ở js/woodpuz.js); `dip` = dịp lễ (Season): dịp đang tới thì tranh đó lên đầu thể loại 🎉.
   - Hình là Twemoji (CC BY 4.0) trong img/tw/. Thêm tranh thì thêm file SVG, dòng trong TW_FILES (sw.js) và tên vật phụ vào PUZ_WORDS. Test puzzle-pics kiểm đủ.
   - PuzJig: đường cắt răng cưa (Path2D). Mỗi mảnh là một canvas nhỏ, vẽ một lần; ô chứa mảnh vẫn là hình chữ nhật nên kéo, xoay, xếp khay dùng chung với kiểu ô vuông (startPuzzle, js/basic.js).
   ========================================================= */
Object.assign(PUZ_WORDS, {
  '🍓':['quả dâu','strawberry'], '🌈':['cầu vồng','rainbow'], '🚦':['đèn giao thông','traffic light'], '🌍':['Trái Đất','Earth'], '🔥':['ngọn lửa','fire'], '🎵':['nốt nhạc','music note'], '🏥':['bệnh viện','hospital'], '🏫':['trường học','school'],
  '📚':['chồng sách','books'], '🍞':['ổ bánh mì','bread'], '🧱':['viên gạch','brick'], '🐾':['dấu chân','paw prints'], '🍋':['quả chanh','lemon'], '🥄':['cái thìa','spoon'], '🏆':['chiếc cúp','trophy'], '🍬':['viên kẹo','candy']
});
PUZ_SCENES.push(...[
  // 🐠 dưới biển
  ['🐡','cá nóc','a pufferfish','sea',['🐚','🌿'],'sea'], ['🦞','tôm hùm','a lobster','sea',['🌊','🐚'],'sea'], ['🦑','con mực','a squid','sea',['🐠','🌿'],'sea'], ['🦐','con tôm','a shrimp','sea',['🐟','🐚'],'sea'],
  // 🐞 bé xíu trong vườn
  ['🐛','con sâu','a caterpillar','forest',['🍃','🍎'],'bug'], ['🐜','con kiến','an ant','forest',['🍞','🌿'],'bug'], ['🦗','con dế','a cricket','farm',['🌿','🌼'],'bug'], ['🕷️','con nhện','a spider','forest',['🍂','💧'],'bug'], ['🦟','con muỗi','a mosquito','pond',['💧','🌿'],'bug'],
  // 🚗 xe cộ
  ['🚌','xe buýt','a bus','road',['🚦','🌳'],'vehicle'], ['🚲','xe đạp','a bicycle','road',['🌳','🌼'],'vehicle'], ['🚁','trực thăng','a helicopter','sky',['☁️','🐦'],'vehicle'], ['🚜','máy kéo','a tractor','farm',['🌾','☀️'],'vehicle'],
  ['🚓','xe cảnh sát','a police car','road',['🚦','🏠'],'vehicle'], ['🚑','xe cứu thương','an ambulance','road',['🏥','🌳'],'vehicle'], ['🚚','xe tải','a truck','road',['☁️','🚦'],'vehicle'], ['⛵','thuyền buồm','a sailboat','sea',['☀️','🌊'],'vehicle'],
  // 🚀 vũ trụ
  ['🌍','Trái Đất','the Earth','space',['🌙','✨'],'space'], ['🌙','mặt trăng','the moon','space',['⭐','🌍'],'space'], ['⭐','ngôi sao','a star','space',['🌙','✨'],'space'], ['☀️','mặt trời','the sun','space',['🌍','⭐'],'space'],
  ['🛰️','vệ tinh','a satellite','space',['🌍','⭐'],'space'], ['🛸','đĩa bay','a flying saucer','space',['🌙','✨'],'space'], ['👩‍🚀','phi hành gia','an astronaut','space',['🌍','⭐'],'space'], ['🔭','kính thiên văn','a telescope','night',['🌙','⭐'],'space'], ['☄️','sao chổi','a comet','space',['⭐','🌙'],'space'],
  // 🍓 đồ ăn
  ['🍎','quả táo','an apple','table',['🥛','🍰'],'food'], ['🍌','quả chuối','a banana','table',['🍎','🥛'],'food'], ['🍇','chùm nho','grapes','table',['🍎','🥤'],'food'], ['🍕','bánh pizza','a pizza','table',['🧀','🥤'],'food'], ['🍦','cây kem','an ice cream','table',['🍓','🍰'],'food'],
  ['🍩','bánh vòng','a donut','table',['🥛','🍓'],'food'], ['🌽','bắp ngô','corn','farm',['🌾','☀️'],'food'], ['🥕','củ cà rốt','a carrot','farm',['🌿','🐾'],'food'], ['🍊','quả cam','an orange','table',['🍋','🥤'],'food'],
  // 🌻 thiên nhiên
  ['🌳','cái cây','a tree','farm',['🐦','☁️'],'nature'], ['🌵','cây xương rồng','a cactus','savanna',['☀️','☁️'],'nature'], ['🍄','cây nấm','a mushroom','forest',['🍃','💧'],'nature'], ['🌷','hoa tu-líp','a tulip','farm',['🐝','☀️'],'nature'], ['🌋','núi lửa','a volcano','savanna',['🔥','☁️'],'nature'], ['🌴','cây dừa','a palm tree','savanna',['🌊','☀️'],'nature'],
  // 👩‍🚒 nghề nghiệp
  ['👩‍⚕️','bác sĩ','a doctor','room',['🏥','💧'],'job'], ['👨‍🍳','đầu bếp','a cook','table',['🥕','🥄'],'job'], ['👩‍🚒','lính cứu hoả','a firefighter','road',['🔥','💧'],'job'], ['👮','công an','a police officer','road',['🚦','🏠'],'job'], ['👩‍🏫','cô giáo','a teacher','room',['📚','🏫'],'job'],
  ['👨‍🌾','bác nông dân','a farmer','farm',['🌾','🥕'],'job'], ['👷','thợ xây','a builder','road',['🧱','🏠'],'job'], ['👩‍🔬','nhà khoa học','a scientist','room',['📚','💧'],'job'], ['👨‍✈️','phi công','a pilot','sky',['☁️','🌤️'],'job'], ['👩‍🎨','hoạ sĩ','an artist','room',['🌈','🌻'],'job'],
  // 🏮 Việt Nam
  ['🏮','đèn lồng','a lantern','night',['🌙','⭐'],'vn','mid'], ['🥮','bánh trung thu','a mooncake','table',['🌙','🥛'],'vn','mid'], ['🐉','con rồng','a dragon','sky',['☁️','🔥'],'vn','tet'], ['🌾','bông lúa','rice','farm',['☀️','🐦'],'vn'], ['🛵','xe máy','a motorbike','road',['🚦','🌳'],'vn'],
  ['🍜','bát phở','a bowl of noodles','table',['🌿','🍋'],'vn'], ['🐃','con trâu','a buffalo','farm',['🌾','🌿'],'vn'], ['🍚','bát cơm','a bowl of rice','table',['🐟','🥕'],'vn'], ['🌸','hoa đào','a peach blossom','sky',['🦋','☀️'],'vn','tet'], ['🥭','quả xoài','a mango','table',['🍌','🥛'],'vn'],
  // 🎉 lễ hội
  ['🧧','bao lì xì','a red envelope','room',['🌸','🍬'],'fest','tet'], ['🎆','pháo hoa','fireworks','night',['🌙','✨'],'fest','tet'], ['🎅','ông già Nô-en','Santa Claus','snow',['🎁','❄️'],'fest','xmas'], ['🎄','cây thông Nô-en','a Christmas tree','snow',['🎁','⭐'],'fest','xmas'], ['🦌','tuần lộc','a reindeer','snow',['❄️','🌲'],'fest','xmas'],
  ['🎁','hộp quà','a gift','room',['🎈','🎀'],'fest','bday'], ['🎈','bóng bay','a balloon','sky',['☁️','🎁'],'fest','bday'], ['🎉','pháo giấy','a party popper','room',['🎈','🍰'],'fest','bday'], ['🎃','bí ngô','a pumpkin','night',['🌙','🍬'],'fest'],
  // 🧸 đồ chơi
  ['🧸','gấu bông','a teddy bear','room',['🎀','🎈'],'toy'], ['⚽','quả bóng đá','a football','farm',['🏆','☀️'],'toy'], ['🏀','bóng rổ','a basketball','road',['🏆','⭐'],'toy'], ['🎾','bóng quần vợt','a tennis ball','farm',['🏆','🌳'],'toy'], ['🤖','rô-bốt','a robot','room',['⭐','🎁'],'toy'],
  ['🎲','xúc xắc','a dice','table',['🍬','⭐'],'toy'], ['🎨','bảng màu','a palette','room',['🌈','🌻'],'toy'], ['🛴','xe trượt','a scooter','road',['🌳','🚦'],'toy'], ['🎳','bộ bóng gỗ','bowling','room',['🏆','🎈'],'toy'],
  // 🎵 âm nhạc
  ['🥁','cái trống','a drum','room',['🎵','⭐'],'music'], ['🎸','đàn ghi-ta','a guitar','room',['🎵','🎈'],'music'], ['🎹','đàn phím','a keyboard','room',['🎵','🌷'],'music'], ['🎺','kèn trôm-pét','a trumpet','room',['🎵','✨'],'music'], ['🎻','đàn vi-ô-lông','a violin','room',['🎵','🌹'],'music'],
  ['🎷','kèn xắc-xô','a saxophone','night',['🎵','⭐'],'music'], ['🎤','cái micro','a microphone','night',['🎵','✨'],'music'], ['🔔','cái chuông','a bell','room',['🎀','🎵'],'music'], ['🎧','tai nghe','headphones','room',['🎵','☁️'],'music']
].map(([e,vi,en,th,deco,cat,dip])=>({e,vi,en,th,deco,cat,dip})));

/* đường cắt răng cưa: mỗi cạnh trong có một núm; hai mảnh kề nhau dùng chung cạnh nên khớp khít */
const PuzJig = {
  /* chiều núm từng cạnh, giữ nguyên khi xoay máy (có hạt): V = cạnh dọc bên phải ô, H = cạnh ngang bên dưới ô */
  signs(cols, rows, seed){ const r=seeded(seed), m=()=>Array.from({length:rows}, ()=>Array.from({length:cols}, ()=>r()<.5 ? 1 : -1)); return {cols, rows, V:m(), H:m()}; },
  pad(w, h){ return Math.ceil(Math.min(w, h)*.24)+2; },
  /* đường viền mảnh (cc, rr), gốc toạ độ ở góc trên trái của ô */
  path(S, cc, rr, w, h){
    const p=new Path2D(), r=Math.min(w, h)*.17;
    const edge=(L, s, at)=>{ const q=(u, v)=>at(u, v*s*r), m=L/2; if(!s){ p.lineTo(...at(L, 0)); return; }
      const c=(a, b, d)=>p.bezierCurveTo(...q(m+a[0]*r, a[1]), ...q(m+b[0]*r, b[1]), ...q(m+d[0]*r, d[1]));
      p.lineTo(...at(m-.55*r, 0)); c([-.2,0],[-.3,.3],[-.45,.5]); c([-.75,.95],[-.4,1.3],[0,1.3]); c([.4,1.3],[.75,.95],[.45,.5]); c([.3,.3],[.2,0],[.55,0]); p.lineTo(...at(L, 0)); };
    p.moveTo(0, 0);
    edge(w, rr ? -S.H[rr-1][cc] : 0, (u,v)=>[u, -v]);
    edge(h, cc<S.cols-1 ? S.V[rr][cc] : 0, (u,v)=>[w+v, u]);
    edge(w, rr<S.rows-1 ? S.H[rr][cc] : 0, (u,v)=>[w-u, h+v]);
    edge(h, cc ? -S.V[rr][cc-1] : 0, (u,v)=>[-v, h-u]);
    p.closePath(); return p; },
  canvas(cls, w, h, pad){ const d=Math.min(2, window.devicePixelRatio||1), c=document.createElement('canvas'); c.width=Math.ceil((w+2*pad)*d); c.height=Math.ceil((h+2*pad)*d); c.className=cls;
    Object.assign(c.style, {left:-pad+'px', top:-pad+'px', width:(w+2*pad)+'px', height:(h+2*pad)+'px'}); const x=c.getContext('2d'); x.scale(d, d); x.translate(pad, pad); return [c, x]; },
  piece(src, S, cc, rr, w, h){
    const pad=this.pad(w, h), p=this.path(S, cc, rr, w, h), [c, x]=this.canvas('pzcv pzjg', w, h, pad);
    x.save(); x.clip(p); x.drawImage(src, -cc*w, -rr*h, S.cols*w, S.rows*h); x.restore();
    x.lineJoin='round'; x.strokeStyle='#ffffffd9'; x.lineWidth=3; x.stroke(p); x.strokeStyle='#5b4a7a73'; x.lineWidth=1; x.stroke(p); return c; },
  /* đường cắt mờ trên khung để bé nhìn chỗ đặt */
  guide(S, w, h){ const [c, x]=this.canvas('pzguide', w*S.cols, h*S.rows, 0); x.strokeStyle='#5b4a7a66'; x.lineWidth=2; x.setLineDash([7, 6]);
    for(let r=0;r<S.rows;r++) for(let k=0;k<S.cols;k++) if((r+k)%2===0 || S.rows===1){ x.save(); x.translate(k*w, r*h); x.stroke(this.path(S, k, r, w, h)); x.restore(); } return c; }
};
/* nút đổi kiểu mảnh: hiện hai kiểu còn lại (🐶 hình gỗ, 🔲 ô vuông, mảnh răng cưa) */
const PUZ_JIG_SVG='<svg viewBox="0 0 40 40" width="30" height="30" aria-hidden="true"><path d="M7 13h8c-3-7 9-9 8-1 0 1-1 1-1 1h9v8c6-3 8 8 1 8l-1-1v7H22c3-7-9-7-7 0H7z" fill="#7e6bd6" stroke="#4b3f8f" stroke-width="2" stroke-linejoin="round"/></svg>';
function puzModeButtons(bar, now){
  [['wood','🐶',tr('Ghép hình gỗ','Wooden puzzle')], ['grid','🔲',tr('Ghép ô vuông','Square pieces')], ['jig',PUZ_JIG_SVG,tr('Ghép mảnh răng cưa','Jigsaw pieces')]].filter(m=>m[0]!==now).forEach(([m,ic,label])=>{
    const b=el('button','msz pzmode',ic); b.dataset.mode=m; b.setAttribute('aria-label', label); b.onclick=()=>{ sfx.tap(); store.set('puzMode', m); openGame('puzzle'); }; bar.appendChild(b); });
}
