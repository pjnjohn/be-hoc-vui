'use strict';
/* Thêm bài hát: kids2 — chỉ giai điệu dân gian / truyền thống đã hết bản quyền */
(()=>{
  SONG_CATS.push(
    {id:'animal', ic:'🐾', vi:'Bài hát con vật',     en:'Animal songs'},
    {id:'learn',  ic:'🔤', vi:'Học hát ABC & đếm',   en:'ABC & counting'},
    {id:'move',   ic:'🤸', vi:'Vận động & nhảy múa', en:'Move & dance'}
  );
  SONG_LIB.push(
    /* 🐾 con vật */
    {cat:'animal', ic:'🐕', vi:'Chú chó Bingo', en:'Bingo', key:'C', meter:4, pickup:1, bpm:120, inst:'marimba',
     n:'G3 C C G3 G3 A3 A3 G3 G3 C C D D E:2 C:2 E:2 E:2 F F F:2 D:2 D:2 E E E:2 C:2 C:2 D D D C B3 G3 A3 B3 C:4'},
    {cat:'animal', ic:'🐏', vi:'Cừu đen ơi', en:'Baa Baa Black Sheep', key:'C', meter:4, bpm:104, inst:'piano',
     n:'C C G G A:.5 A:.5 A:.5 A:.5 G:2 F F E E D D C:2 G G:.5 G:.5 F F E:.5 E:.5 E:.5 E:.5 D:2 G:.5 G:.5 G:.5 G:.5 F:.5 F:.5 F E:.5 E:.5 E:.5 E:.5 D:2 C C G G A:.5 A:.5 A:.5 A:.5 G:2 F F E E D D C:2'},
    {cat:'animal', ic:'🕷️', vi:'Chú nhện nhỏ', en:'Itsy Bitsy Spider', key:'C', meter:3, pickup:.5, bpm:116, inst:'marimba',
     n:'G3:.5 C C:.5 C D:.5 E:1.5 E E:.5 D C:.5 D E:.5 C:3 E:1.5 E F:.5 G:2.5 G:.5 F E:.5 F G:.5 E:3 C:1.5 C D:.5 E:2.5 E:.5 D C:.5 D E:.5 C:2 G3:.5 G3:.5 C C:.5 C D:.5 E:1.5 E E:.5 D C:.5 D E:.5 C:3'},
    {cat:'animal', ic:'🐭', vi:'Ba chú chuột mù', en:'Three Blind Mice', key:'C', meter:3, bpm:132, inst:'piano',
     n:'E:1.5 D:1.5 C:3 E:1.5 D:1.5 C:3 G:1.5 F F:.5 E:3 G:1.5 F F:.5 E:2.5 G:.5 C5 C5:.5 B:.5 A:.5 B:.5 C5 G:.5 G G:.5 C5 C5:.5 B:.5 A:.5 B:.5 C5 G:.5 G G:.5 C5 C5:.5 B:.5 A:.5 B:.5 C5 G:.5 G F:.5 E:1.5 D:1.5 C:3'},
    {cat:'animal', ic:'🦆', vi:'Đàn vịt con', en:'All My Little Ducklings', key:'C', meter:4, bpm:112, inst:'marimba',
     n:'C D E F G:2 G:2 A A A A G:4 A A A A G:4 F F F F E:2 E:2 D D D D C:4'},
    {cat:'animal', ic:'🐦', vi:'Chim cu gáy', en:'Cuckoo Calls from the Wood', key:'C', meter:3, bpm:120, inst:'flute',
     n:'G E:2 G E:2 F E D C:3 D D E F:2 D E E F G:2 E G E:2 G E:2 F E D C:3'},
    {cat:'animal', ic:'🐿️', vi:'Chồn nhỏ nhảy ra', en:'Pop Goes the Weasel', key:'C', meter:3, bpm:132, inst:'box',
     n:'C C:.5 D D:.5 E:.5 G:.5 E:.5 C:1.5 C C:.5 D D:.5 E:1.5 C:1.5 C C:.5 D D:.5 E:.5 G:.5 E:.5 C:1.5 A:1.5 D F:.5 E:1.5 C:1.5'},

    /* 🔤 học ABC & đếm */
    {cat:'learn', ic:'🔤', vi:'Bài hát chữ cái ABC', en:'ABC Song', key:'C', meter:4, bpm:100, inst:'piano',
     n:'C C G G A A G:2 F F E E D:.5 D:.5 D:.5 D:.5 C:2 G G F:2 E E D:2 G:.5 G:.5 G F:2 E E D:2 C C G G A A G:2 F F E E D D C:2'},
    {cat:'learn', ic:'👴', vi:'Ông lão đếm số', en:'This Old Man', key:'C', meter:4, bpm:116, inst:'marimba',
     n:'G E G:2 G E G:2 A G F E D E F E:.5 F:.5 G C C:.5 C:.5 C C:.5 D:.5 E:.5 F:.5 G:2 G D D F E:.5 D:.5 C:3'},
    {cat:'learn', ic:'🛶', vi:'Chèo thuyền nhẹ nhàng', en:'Lightly Row', key:'C', meter:4, bpm:108, inst:'flute',
     n:'G E E:2 F D D:2 C D E F G G G:2 G E E:2 F D D:2 C E G G C:4 D D D D D E F:2 E E E E E F G:2 G E E:2 F D D:2 C E G G C:4'},
    {cat:'learn', ic:'🐤', vi:'Chim sơn ca Alouette', en:'Alouette', key:'C', meter:2, bpm:104, inst:'piano',
     n:'C:.75 D:.25 E:.5 E:.5 D:.25 C:.25 D:.25 E:.25 C:.5 G3:.5 C:.75 D:.25 E:.5 E:.5 D:.25 C:.25 D:.25 E:.25 C:1'},
    {cat:'learn', ic:'🌧️', vi:'Mưa ơi mưa đi đi', en:'Rain, Rain, Go Away', key:'C', meter:4, bpm:100, inst:'marimba',
     n:'G E G:.5 G:.5 E G:.5 G:.5 E:.5 A:.5 G:.5 G:.5 E G:.5 G:.5 E:.5 E:.5 A:.5 A:.5 G G E G:.5 G:.5 E'},

    /* 🤸 vận động & nhảy múa */
    {cat:'move', ic:'🥁', vi:'Chàng Yankee Doodle', en:'Yankee Doodle', key:'C', meter:4, bpm:120, inst:'marimba', drums:true,
     n:'C C D E C E D G3 C C D E C:2 B3:2 C C D E F E D C B3 G3 A3 B3 C:2 C:2 A:1.5 B:.5 A G A B C5:2 G:1.5 A:.5 G F E:2 G:2 A:1.5 B:.5 A G A B C5 A G C5 B D5 C5:2 C5:2'},
    {cat:'move', ic:'🎸', vi:'Ôi Susanna', en:'Oh! Susanna', key:'C', meter:4, pickup:1, bpm:120, inst:'piano', drums:true,
     n:'C:.5 D:.5 E G G:1.5 A:.5 G E C:1.5 D:.5 E E D C D:3 C:.5 D:.5 E G G:1.5 A:.5 G E C:1.5 D:.5 E E D D C:4 F:1.5 F:.5 A:1.5 A:.5 A G G E C D:2 C:.5 D:.5 E G G:1.5 A:.5 G E C:1.5 D:.5 E E D D C:4'},
    {cat:'move', ic:'💃', vi:'Vũ điệu Nga', en:'Korobeiniki (Russian dance)', key:'Dm', meter:4, bpm:132, inst:'marimba', drums:true,
     n:'A E:.5 F:.5 G F:.5 E:.5 D D:.5 F:.5 A G:.5 F:.5 E:1.5 F:.5 G A F D D:2 r:.5 G Bb:.5 D5 C5:.5 Bb:.5 A:1.5 F:.5 A G:.5 F:.5 E E:.5 F:.5 G A F D D:2'},
    {cat:'move', ic:'🏇', vi:'Cuộc đua ngựa', en:'Camptown Races', key:'C', meter:4, bpm:120, inst:'piano', drums:true,
     n:'G:.5 G:.5 E:.5 G:.5 A:.5 G:.5 E E:.5 D:1.5 E:.5 D:1.5 G:.5 G:.5 E:.5 G:.5 A:.5 G:.5 E D E:.5 D:.5 C:2'},
    {cat:'move', ic:'🎺', vi:'Đoàn diễu hành vui', en:'When the Saints Go Marching In', key:'C', meter:4, pickup:3, bpm:126, inst:'piano', drums:true,
     n:'C E F G:4 r C E F G:4 r C E F G:2 E:2 C:2 E:2 D:4 r E E D C:3 C E:2 G:2 G F:3 r:2 E F G:2 E:2 C:2 D:2 C:4'},
    {cat:'move', ic:'🚜', vi:'Bác nông dân', en:'The Farmer in the Dell', key:'C', meter:3, pickup:.5, bpm:120, inst:'marimba', drums:true,
     n:'G3:.5 C C:.5 C C:.5 C:2.5 D:.5 E E:.5 E E:.5 E:2.5 r:.5 G:1.5 G A:.5 G E:.5 C D:.5 E E:.5 D D:.5 C:3'},

    /* bản 378: bài cổ (thế kỷ 18–19, hết bản quyền), nằm trọn trong 8 phím trắng nên tab Đàn cũng dùng */
    {cat:'party', ic:'🌟', vi:'Niềm vui khắp nơi', en:'Joy to the World', key:'C', meter:4, bpm:120, inst:'bell',
     n:'C5:2 B:1.5 A:.5 G:3 F E:2 D:2 C:3 G A:3 A B:3 B C5:3 C5 C5 B A G G:1.5 F:.5 E C5 C5 B A G G:1.5 F:.5 E E E E E E:.5 F:.5 G:3 F:.5 E:.5 D D D D:.5 E:.5 F:3 E:.5 D:.5 C C5:2 A G:1.5 F:.5 E F E:2 D:2 C:4'},
    {cat:'party', ic:'🎅', vi:'Ông già Noel vui tính', en:'Jolly Old Saint Nicholas', key:'F', meter:4, bpm:116, inst:'bell',
     n:'A A A A G G G:2 F F F F A:4 D D D D C C F:2 G F G A G:4 A A A A G G G:2 F F F F A:4 D D D D C C F:2 G F G A F:4'},
    {cat:'kids', ic:'⛵', vi:'Chèo thuyền vào bờ', en:'Michael, Row the Boat Ashore', key:'C', meter:4, pickup:2, bpm:104, inst:'marimba',
     n:'C E G:1.5 E:.5 G A G:2 E G A:4 G:2 E G G:1.5 E:.5 F E D:2 C D E:2 D:2 C:2'},
    {cat:'sleep', ic:'🕊️', vi:'Khúc hát dịu êm', en:'Amazing Grace', key:'F', meter:3, pickup:1, bpm:80, inst:'flute',
     n:'C F:2 A:.5 F:.5 A:2 G F:2 D C:2 C F:2 A:.5 F:.5 A:2 G C5:5 A C5:2 A:.5 F:.5 A:2 G F:2 D C:2 C F:2 A:.5 F:.5 A:2 G F:5'},

    /* 🌙 ru ngủ */
    {cat:'sleep', ic:'🍃', vi:'Tay áo xanh', en:'Greensleeves', key:'Em', meter:3, pickup:1, bpm:76, inst:'flute',
     n:'E G:2 A B:1.5 C5:.5 B A:2 F# D:1.5 E:.5 F# G:2 E E:1.5 D#:.5 E F#:2 D# B3:2 E G:2 A B:1.5 C5:.5 B A:2 F# D:1.5 E:.5 F# G:1.5 F#:.5 E D#:1.5 C#:.5 D# E:3'},
    {cat:'sleep', ic:'🏯', vi:'Hoa anh đào', en:'Sakura Sakura', key:'Am', meter:4, bpm:66, inst:'box',
     n:'A A B:2 A A B:2 A B C5 B A B:.5 A:.5 F:2 E C E F E E:.5 C:.5 B3:2 A B C5 B A B:.5 A:.5 F:2 E C E F E E:.5 C:.5 B3:2 A A B:2 A A B:2 E F B:.5 A:.5 F E:4'}
  );
})();
