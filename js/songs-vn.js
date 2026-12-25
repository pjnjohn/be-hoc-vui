'use strict';
/* Thêm bài hát: vn — chỉ đồng dao / ru con dân gian (giai điệu truyền thống, không bản quyền).
   Đồng dao và ru con vốn không có bản nhạc cố định: người ta hát nương theo thanh điệu tiếng Việt.
   Hàm chant() làm đúng như vậy: mỗi tiếng lấy một nốt theo dấu thanh (ngũ cung),
   cuối mỗi câu ngân cho tròn ô nhịp.
   Cú pháp lời: các câu cách nhau bằng "/"; "tiếng=NỐT" để chỉnh nốt riêng; câu bắt đầu bằng "!" là nốt nhạc thô. */
(()=>{
  const TONE={'̀':'h','́':'s','̃':'n','̉':'k','̣':'j'};   // huyền, sắc, ngã, hỏi, nặng
  const toneOf=w=>{ for(const c of w.normalize('NFD')) if(TONE[c]) return TONE[c]; return 'g'; };
  const chant=(text,o={})=>{
    const map=Object.assign({g:'G',h:'E',s:'B',n:'A',k:'E',j:'D'}, o.map), u=o.u||.5, M=o.meter||2, minL=o.minLast||u;
    const lines=text.split('/').map(l=>l.trim()).filter(Boolean), out=[], ly=[]; let t=0;   // ly (bản 237, HT1): mỗi câu = [[tiếng, phách bắt đầu, độ dài], …]
    lines.forEach((ln,li)=>{
      if(ln[0]==='!'){ ln.slice(1).trim().split(/\s+/).forEach(tok=>{ out.push(tok); t+=parseFloat(tok.split(':')[1]||1); }); return; }
      const ws=ln.split(/\s+/), L=[];
      ws.forEach((w,i)=>{
        const [syl,force]=w.split('='); let p=force||map[toneOf(syl)], d=u;
        if(i===ws.length-1){
          if(li===lines.length-1 && o.end && !force) p=o.end;
          d=Math.max(u,minL); const e=t+d; d+=Math.ceil(e/M-1e-9)*M-e;
        }
        L.push([syl, t, d]); out.push(p+':'+d); t+=d;
      });
      ly.push(L);
    });
    return {n:out.join(' '), ly};
  };
  const add=(s,lyr,o)=>{ const c=chant(lyr, Object.assign({meter:s.meter||2}, o)); SONG_LIB.push(Object.assign({cat:'vn', meter:2}, s, {n:c.n, ly:c.ly.length ? c.ly : null})); };

  SONG_CATS.splice(0,0,{id:'vn', ic:'🇻🇳', vi:'Đồng dao', en:'Folk rhymes'}, {id:'vn2', ic:'🎋', vi:'Dân ca ba miền', en:'Folk songs of Vietnam'});

  /* ---- đồng dao ---- */
  add({ic:'🤚', vi:'Chi chi chành chành', en:'Chi chi chanh chanh (finger game)', key:'G', bpm:104, inst:'marimba', hands:['palm','finger','palm','finger','palm','fist']},
    'Chi chi chành chành / cái đanh thổi lửa / con ngựa chết trương / ba vương ngũ đế / bắt dế đi tìm / ù à ù ập=G3 / !r:2');
  add({ic:'✊', vi:'Tập tầm vông', en:'Which hand? (guessing game)', key:'G', bpm:100, inst:'piano', hands:['fists','palm','fists','palm','fist','palm']},
    'Tập tầm vông / tay không tay có / tập tầm vó / tay có tay không / tay nào có / tay nào không / tay nào không / tay nào có / tập tầm vông');
  add({ic:'🔨', vi:'Kéo cưa lừa xẻ', en:'Saw the wood (rocking game)', key:'G', bpm:96, inst:'marimba', hands:['pull','push']},
    'Kéo cưa lừa xẻ / ông thợ nào khỏe / về ăn cơm vua / ông thợ nào thua / về bú tí mẹ / !r:2', {end:'G'});
  add({ic:'🚶', vi:'Dung dăng dung dẻ', en:'Swinging hands, off we go', key:'G', bpm:108, inst:'flute'},
    'Dung dăng dung dẻ / dắt trẻ đi chơi / đến cổng nhà trời / lạy cậu lạy mợ / cho cháu về quê / cho dê đi học / cho cóc ở nhà / cho gà bới bếp / ngồi xệp xuống đây / !r:2');
  add({ic:'🦶', vi:'Nu na nu nống', en:'Nu na nu nong (counting legs)', key:'G', bpm:104, inst:'marimba', hands:['legs','tap']},
    'Nu na nu nống / cái cống nằm trong / con ong nằm ngoài / củ khoai chấm mật / bụt ngồi bụt khóc / con cóc nhảy ra / con gà ú ụ / nhà mụ thổi xôi / nhà tôi nấu chè / tay tiên chân thọt / rút chân nào', {end:'G'});
  add({ic:'🌈', vi:'Lộn cầu vồng', en:'Turn the rainbow', key:'G', bpm:100, inst:'flute'},
    'Lộn cầu vồng / nước trong nước chảy / có cô mười bảy / có chị mười ba / hai chị em ta / cùng lộn cầu vồng', {end:'G'});
  add({ic:'🐘', vi:'Con vỏi con voi', en:'The elephant', key:'G', bpm:108, inst:'piano'},
    'Con vỏi con voi / cái vòi đi trước / hai chân trước đi trước / hai chân sau đi sau / còn cái đuôi đi sau rốt / tôi xin kể nốt / cái chuyện con voi');
  add({ic:'🌕', vi:'Ông giẳng ông giăng', en:'Mister Moon, come down', key:'G', bpm:96, inst:'flute'},
    'Ông giẳng ông giăng / xuống chơi với tôi / có bầu có bạn / có ván cơm xôi / có nồi cơm nếp / có nệp bánh chưng / !r:2');
  add({ic:'🥁', vi:'Bắc kim thang', en:'Bac kim thang (southern chant)', key:'G', bpm:112, inst:'marimba', drums:true},
    'Bắc kim thang / cà lang bí rợ / cột qua kèo / là kèo cột qua / chú bán dầu / qua cầu mà té / chú bán ếch / ở lại làm chi / con le le / đánh trống thổi kèn / con bìm bịp / thổi tò te tí te');
  add({ic:'🐔', vi:'Con gà cục tác lá chanh', en:'The hen clucks for lime leaves', key:'G', bpm:96, inst:'flute'},
    'Con gà cục tác lá chanh / con lợn ủn ỉn mua hành cho tôi / con chó khóc đứng khóc ngồi / mẹ ơi đi chợ mua tôi đồng riềng', {minLast:1, end:'G'});

  /* ---- ru con ---- */
  add({ic:'🌙', vi:'Ru con Bắc Bộ (À ơi)', en:'Northern lullaby (A oi)', key:'G', bpm:80, inst:'box'},
    '!E:1 D:1 G:2 / Con cò mà đi ăn đêm / đậu phải cành mềm lộn cổ xuống ao / !E:1 D:1 G:2 / ông ơi ông vớt tôi nao / tôi có lòng nào ông hãy xáo măng / !E:1 D:1 G:2',
    {u:1, minLast:2, map:{s:'A', n:'A'}});
  add({ic:'🛏️', vi:'Ru con Nam Bộ (Ầu ơ ví dầu)', en:'Southern lullaby (Au o vi dau)', key:'C', bpm:80, inst:'box'},
    '!G:2 C5:1 A:1 G:4 / Ví dầu cầu ván đóng đinh / cầu tre lắc lẻo gập ghềnh khó đi / !G:2 C5:1 A:1 G:4 / khó đi mẹ dắt con đi / con đi trường học mẹ đi trường đời',
    {u:1, minLast:2, map:{g:'C5', h:'G', s:'D5', n:'D5', k:'A', j:'E'}, end:'C'});

  /* ---- bản 240 (HT2): thêm đồng dao, ca dao và dân ca – LỜI DÂN GIAN, nhạc do chant() sinh theo thanh điệu (không chép bản ký âm của ai).
     Đồng dao có nhiều dị bản: chọn bản ngắn, bỏ câu không hợp với trẻ. review:'cho-duyet' = CHỜ DUYỆT lời (hiện nhãn trong trang bố mẹ). ---- */
  const R={review:'cho-duyet'};
  add(Object.assign({ic:'🐱', vi:'Mèo đuổi chuột', en:'Cat chases mouse (circle game)', key:'G', bpm:108, inst:'marimba', tg:['animal','hands']}, R),
    'Mèo đuổi chuột / mời bạn ra đây / tay nắm chặt tay / đứng thành vòng rộng / chuột luồn lỗ hổng / mèo chạy đằng sau / thế rồi chú chuột / lại đóng vai mèo / co cẳng chạy theo / bắt được chú chuột', {end:'G'});
  add(Object.assign({ic:'🐉', vi:'Rồng rắn lên mây', en:'Dragon-snake to the clouds', key:'G', bpm:104, inst:'flute', tg:['hands']}, R),
    'Rồng rắn lên mây / có cây lúc lắc / hỏi thăm thầy thuốc / có nhà hay không / !r:2', {end:'G'});
  add(Object.assign({ic:'🐟', vi:'Xỉa cá mè', en:'Counting feet (fish rhyme)', key:'G', bpm:104, inst:'marimba', tg:['hands','animal']}, R),   // dị bản ngắn, câu cuối chọn bản "đứng ra ngoài"
    'Xỉa cá mè / đè cá chép / chân nào đẹp / đi buôn men / chân nào đen / đứng ra ngoài', {end:'G'});
  add(Object.assign({ic:'🐜', vi:'Con kiến mà leo cành đa', en:'The ant climbs the banyan', key:'G', bpm:100, inst:'piano', tg:['animal']}, R),
    'Con kiến mà leo cành đa / leo phải cành cụt leo ra leo vào / con kiến mà leo cành đào / leo phải cành cụt leo vào leo ra', {minLast:1, end:'G'});
  add(Object.assign({ic:'🌴', vi:'Thằng Bờm', en:'Bom and his palm fan', key:'G', bpm:104, inst:'flute'}, R),
    'Thằng Bờm có cái quạt mo / phú ông xin đổi ba bò chín trâu / Bờm rằng Bờm chẳng lấy trâu / phú ông xin đổi một xâu cá mè / Bờm rằng Bờm chẳng lấy mè / phú ông xin đổi một bè gỗ lim / Bờm rằng Bờm chẳng lấy lim / phú ông xin đổi đôi chim đồi mồi / Bờm rằng Bờm chẳng lấy mồi / phú ông xin đổi nắm xôi Bờm cười', {minLast:1, end:'G'});
  add(Object.assign({ic:'🌽', vi:'Lúa ngô là cô đậu nành', en:'Corn and soybean (silly family)', key:'G', bpm:108, inst:'marimba', tg:['family']}, R),   // 4 câu đầu
    'Lúa ngô là cô đậu nành / đậu nành là anh dưa chuột / dưa chuột là ruột dưa gang / dưa gang là nàng dưa hấu', {minLast:1, end:'G'});
  add(Object.assign({ic:'🐦', vi:'Chim ri là dì sáo sậu', en:'The bird family', key:'G', bpm:108, inst:'flute', tg:['animal','family']}, R),
    'Chim ri là dì sáo sậu / sáo sậu là cậu sáo đen / sáo đen là em tu hú / tu hú là chú bồ các / bồ các là bác chim ri', {minLast:1, end:'G'});
  add(Object.assign({ic:'🐠', vi:'Cái bống', en:'Little Bong helps Mum', key:'G', bpm:92, inst:'flute', tg:['family']}, R),   // chỉ lời đồng dao – không dùng điệu đã phổ nhạc
    'Cái bống là cái bống bang / khéo sảy khéo sàng cho mẹ nấu cơm / mẹ bống đi chợ đường trơn / bống ra gánh đỡ chạy cơn mưa ròng', {minLast:1, end:'G'});
  add(Object.assign({ic:'🐈', vi:'Con mèo mà trèo cây cau', en:'The cat climbs the palm', key:'G', bpm:100, inst:'piano', tg:['animal']}, R),
    'Con mèo mà trèo cây cau / hỏi thăm chú chuột đi đâu vắng nhà / chú chuột đi chợ đường xa / mua mắm mua muối giỗ cha chú mèo', {minLast:1, end:'G'});
  add(Object.assign({ic:'🦚', vi:'Con công hay múa', en:'The dancing peacock', key:'G', bpm:104, inst:'marimba', tg:['animal']}, R),
    'Con công hay múa / múa điệu làm sao / nó rụt cổ vào / nó xoè cánh ra / nó đỗ cành đa / nó kêu ríu rít', {end:'G'});
  add(Object.assign({ic:'🐴', vi:'Nhong nhong nhong', en:'Giddy-up horsey', key:'G', bpm:112, inst:'marimba', drums:true, tg:['animal']}, R),
    'Nhong nhong nhong / ngựa ông đã về / cắt cỏ bồ đề / cho ngựa ông ăn / !r:2', {end:'G'});
  add(Object.assign({ic:'🌕', vi:'Chú Cuội ngồi gốc cây đa', en:'Cuoi under the banyan', key:'G', bpm:92, inst:'flute'}, R),
    'Thằng Cuội ngồi gốc cây đa / để trâu ăn lúa gọi cha ời ời / cha còn cắt cỏ trên trời / mẹ còn cưỡi ngựa đi mời quan viên', {minLast:1, end:'G'});
  add(Object.assign({ic:'🎃', vi:'Bầu ơi thương lấy bí cùng', en:'Gourd, love the pumpkin (proverb song)', key:'G', bpm:84, inst:'box', tg:['family']}, R),
    'Bầu ơi thương lấy bí cùng / tuy rằng khác giống nhưng chung một giàn', {u:1, minLast:2, end:'G'});
  add(Object.assign({ic:'👪', vi:'Công cha như núi Thái Sơn', en:'A parent\'s love (proverb song)', key:'G', bpm:80, inst:'box', tg:['family']}, R),
    'Công cha như núi Thái Sơn / nghĩa mẹ như nước trong nguồn chảy ra / một lòng thờ mẹ kính cha / cho tròn chữ hiếu mới là đạo con', {u:1, minLast:2, end:'G'});
  add(Object.assign({ic:'🤝', vi:'Anh em như thể tay chân', en:'Brothers and sisters (proverb song)', key:'G', bpm:84, inst:'box', tg:['family']}, R),
    'Anh em như thể tay chân / rách lành đùm bọc dở hay đỡ đần', {u:1, minLast:2, end:'G'});

  /* ---- 🎋 dân ca ba miền: lời dân gian, nhạc chant() (không chép bản ký âm). Bản quen thuộc nghi do nhạc sĩ đặt lời mới thì chỉ dùng câu gốc. ---- */
  const D=(o,l,x)=>add(Object.assign({cat:'vn2', key:'G', meter:2}, R, o), l, x);
  D({ic:'🌳', vi:'Lý cây xanh (Dân ca Nam Bộ)', en:'The green tree (southern folk song)', bpm:100, inst:'flute', tg:['animal']},
    'Cái cây xanh xanh / thì lá cũng xanh / chim đậu trên cành / chim hót líu lo / líu lo là líu lo / hót líu lo là líu lo', {end:'G'});
  D({ic:'🌸', vi:'Lý cây bông (Dân ca Nam Bộ)', en:'The flower tree (southern folk song)', bpm:100, inst:'marimba'},
    'Bông xanh bông trắng / lại vờ bông vàng / bông lý bông lan / kể từ ngày rày / có bông búp bông nụ / bông nở trên cành', {end:'G'});
  D({ic:'🐎', vi:'Lý ngựa ô (Dân ca Nam Bộ)', en:'The black horse (southern folk song)', bpm:112, inst:'marimba', drums:true, tg:['animal']},
    'Khớp con ngựa ngựa ô / ngựa ô anh khớp / khớp cái kiệu vàng / anh tra khớp bạc / lục lạc đồng thau', {end:'G'});
  D({ic:'🥁', vi:'Trống cơm (Dân ca Bắc Bộ)', en:'The rice drum (northern folk song)', bpm:104, inst:'marimba', drums:true},
    'Tình bằng có cái trống cơm / khen ai khéo vỗ ấy mấy bông mà nên bông / một bầy tang tình con nhện / giăng tơ giăng tơ', {minLast:1, end:'G'});
  D({ic:'🕊️', vi:'Cò lả (Dân ca Bắc Bộ)', en:'The flying stork (northern folk song)', bpm:96, inst:'flute', tg:['animal']},
    'Con cò cò bay lả / lả bay la / bay qua qua cửa phủ / bay về về đồng Đăng / tình tính tang tang tính tình', {end:'G'});
  D({ic:'🌙', vi:'Ru con miền Trung (À ơi)', en:'Central lullaby (A oi)', bpm:76, inst:'box', tg:['sleep']},
    '!E:1 D:1 G:2 / Ru em em ngủ cho muồi / để mẹ đi chợ mua vôi ăn trầu / !E:1 D:1 G:2', {u:1, minLast:2, map:{s:'A', n:'A'}});

  /* chủ đề để tìm bài (con vật, gia đình, trò chơi tay, ru ngủ) cho các bài cũ */
  const TG={'Chi chi chành chành':['hands'], 'Tập tầm vông':['hands'], 'Kéo cưa lừa xẻ':['hands'], 'Nu na nu nống':['hands'], 'Dung dăng dung dẻ':['hands'],
    'Lộn cầu vồng':['hands'], 'Con vỏi con voi':['animal'], 'Con gà cục tác lá chanh':['animal'], 'Ru con Bắc Bộ (À ơi)':['sleep'], 'Ru con Nam Bộ (Ầu ơ ví dầu)':['sleep']};
  SONG_LIB.forEach(s=>{ if(TG[s.vi] && !s.tg) s.tg=TG[s.vi]; });
})();
