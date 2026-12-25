'use strict';
/* Thêm bài hát: world — nhạc công chúa / ba-lê, dân ca thế giới, thêm cổ điển.
   Chỉ dùng giai điệu đã hết bản quyền (nhà soạn nhạc mất > 70 năm, hoặc dân ca). */
(()=>{
  SONG_CATS.push(
    {id:'ballet', ic:'🦢', vi:'Nhạc công chúa', en:'Princess & ballet'},
    {id:'world',  ic:'🌏', vi:'Dân ca thế giới', en:'World folk songs'}
  );

  const SWAN='E5:2 A:.5 B:.5 C5:.5 D5:.5 E5:1.5 C5:.5 E5:1.5 C5:.5 E5:1.5 A:.5 C5:.5 A:.5 F:.5 C5:.5 A:4';
  const DANUBE_A='C C E G:3 r G5 G5 r E5 E5 C C E G:3 r G5 G5 r F5 F5';
  const DANUBE_B='B3 B3 D A:3 r A5 A5 r F5 F5 B3 B3 D A:3 r A5 A5 r E5 E5';
  const BRIDE='G3 C:.75 C:.25 C:2 G3 D:.75 B3:.25 C:2';
  const GYMNO='r E5 G5 F5 E5 B A B C5 G:3 E:6';
  const MORNING='G:.5 E:.5 D:.5 C:.5 D:.5 E:.5 G:.5 E:.5 D:.5 C:.5 D:.5 E:.5 G:.5 E:.5 G:.5 A:.5 E:.5 A:.5 G:.5 E:.5 D:.5 C:1.5';
  const KING='A3:.5 B3:.5 C:.5 D:.5 E:.5 C:.5 E:1 D#:.5 B3:.5 D#:1 D:.5 Bb3:.5 D:1 A3:.5 B3:.5 C:.5 D:.5 E:.5 C:.5 E:.5 A:.5 G:.5 E:.5 C:.5 E:.5 G:2';
  const up=s=>s.replace(/([A-G][#b]?)(\d?)(?=[:\s]|$)/g,(m,n,o)=>n+((o?+o:4)+1));
  const AUG1='G:.75 A:.25 G F E C C D G3 G3';

  SONG_LIB.push(
    /* 🦢 công chúa & ba-lê */
    {cat:'ballet', ic:'🦢', vi:'Hồ thiên nga (Tchaikovsky)', en:'Swan Lake (Tchaikovsky)', key:'Am', meter:4, bpm:72, inst:'flute',
     n:SWAN+' '+SWAN},
    {cat:'ballet', ic:'🌊', vi:'Dòng sông Danube xanh (Strauss)', en:'The Blue Danube (Strauss)', key:'C', meter:3, bpm:150, inst:'piano',
     n:DANUBE_A+' '+DANUBE_B+' C C E G C5:2 C5:3'},
    {cat:'ballet', ic:'👰', vi:'Cô dâu đến rồi (Wagner)', en:'Bridal Chorus (Wagner)', key:'C', meter:4, bpm:72, inst:'piano',
     n:BRIDE+' G3 C F:1.5 F:.5 E D C B3 C D:3 '+BRIDE},
    {cat:'ballet', ic:'🦢', vi:'Điệu múa chậm (Satie)', en:'Gymnopédie No. 1 (Satie)', key:'C', meter:3, bpm:72, inst:'piano',
     n:GYMNO+' '+GYMNO},

    /* 🎻 thêm cổ điển */
    {cat:'class', ic:'🎹', vi:'Canon cung Rê (Pachelbel)', en:'Canon in D (Pachelbel)', key:'C', meter:4, bpm:76, inst:'piano',
     n:'E5:2 D5:2 C5:2 B:2 A:2 G:2 A:2 B:2 C E G F E C E D C A3 C G F A G F E:4'},
    {cat:'class', ic:'🌅', vi:'Buổi sáng (Grieg)', en:'Morning Mood (Grieg)', key:'C', meter:3, bpm:66, inst:'flute',
     n:MORNING+' '+up(MORNING)},
    {cat:'class', ic:'⛰️', vi:'Trong hang vua núi (Grieg)', en:'In the Hall of the Mountain King (Grieg)', key:'Am', meter:4, bpm:112, inst:'piano',
     n:KING+' '+up(KING)},
    {cat:'class', ic:'🏡', vi:'Về nhà – Thế giới mới (Dvořák)', en:'Largo, New World Symphony (Dvořák)', key:'C', meter:4, bpm:60, inst:'flute',
     n:'E:1.5 G:.5 G:2 E:1.5 D:.5 C:2 D:1.5 E:.5 G:1.5 E:.5 D:4 E:1.5 G:.5 G:2 E:1.5 D:.5 C:2 D:1.5 E:.5 D:1.5 C:.5 C:4'},

    /* 🌏 dân ca thế giới */
    {cat:'world', ic:'🌸', vi:'Hoa anh đào (Nhật Bản)', en:'Sakura Sakura (Japan)', key:'Am', meter:4, bpm:72, inst:'box',
     n:'A A B:2 A A B:2 A B C5 B A B:.5 A:.5 F:2 E C E F E E:.5 C:.5 B3:2 A B C5 B A B:.5 A:.5 F:2 E C E F E E:.5 C:.5 B3:2 A A B:2 A A B:2 E F B:.5 A:.5 F E:4'},
    {cat:'world', ic:'🐦', vi:'Chim sơn ca (Pháp)', en:'Alouette (France)', key:'C', meter:4, bpm:116, inst:'marimba', drums:true,
     n:'C:1.5 D:.5 E E D:1.5 C:.5 D E C:2 G3:2 C:1.5 D:.5 E E D:1.5 C:.5 D E C:4'},
    {cat:'world', ic:'🎸', vi:'Ô Su-dan-na (Mỹ)', en:'Oh! Susanna (USA)', key:'C', meter:2, pickup:1, bpm:112, inst:'marimba', drums:true,
     n:'C:.5 D:.5 E:.5 G:.5 G:.75 A:.25 G:.5 E:.5 C:.75 D:.25 E:.5 E:.5 D:.5 C:.5 D:1 C:.5 D:.5 E:.5 G:.5 G:.75 A:.25 G:.5 E:.5 C:.75 D:.25 E:.5 E:.5 D:.5 D:.5 C:2'},
    {cat:'world', ic:'🎩', vi:'Yankee Doodle (Mỹ)', en:'Yankee Doodle (USA)', key:'C', meter:4, bpm:126, inst:'marimba', drums:true,
     n:'C C D E C E D G3 C C D E C:2 B3:2 C C D E F E D C B3 G3 A3 B3 C:2 C:2 A:1.5 B:.5 A G A B C5:2 G:1.5 A:.5 G F E:2 C:2 A:1.5 B:.5 A G A B C5 A G C5 B D5 C5:2 C5:2'},
    {cat:'world', ic:'💚', vi:'Tay áo xanh (Anh)', en:'Greensleeves (England)', key:'Am', meter:3, pickup:1, bpm:96, inst:'flute',
     n:'A C5:2 D5 E5:1.5 F5:.5 E5 D5:2 B G:1.5 A:.5 B C5:2 A A:1.5 G#:.5 A B:2 G# E:2 A C5:2 D5 E5:1.5 F5:.5 E5 D5:2 B G:1.5 A:.5 B C5:1.5 B:.5 A G#:1.5 F#:.5 G# A:3'},
    {cat:'world', ic:'🧱', vi:'Người bán hàng rong (Nga)', en:'Korobeiniki (Russia)', key:'Am', meter:4, bpm:132, inst:'marimba', drums:true,
     n:'E5 B:.5 C5:.5 D5 C5:.5 B:.5 A A:.5 C5:.5 E5 D5:.5 C5:.5 B:1.5 C5:.5 D5 E5 C5 A A:2 r:.5 D5 F5:.5 A5 G5:.5 F5:.5 E5:1.5 C5:.5 E5 D5:.5 C5:.5 B B:.5 C5:.5 D5 E5 C5 A A:2'},
    {cat:'world', ic:'🎆', vi:'Bài ca năm mới (Scotland)', en:'Auld Lang Syne (Scotland)', key:'C', meter:4, pickup:1, bpm:84, inst:'box',
     n:'G3 C:1.5 C:.5 C E D:1.5 C:.5 D E C:1.5 C:.5 E G A:3 A G:1.5 E:.5 E C D:1.5 C:.5 D E C:1.5 A3:.5 A3 G3 C:4'},
    {cat:'world', ic:'🎪', vi:'Augustin thân mến (Đức)', en:'Ach, du lieber Augustin (Germany)', key:'C', meter:3, bpm:120, inst:'marimba', drums:true,
     n:AUG1+' E C C '+AUG1+' C:3 D G3 G3 E C C D G3 G3 E C C '+AUG1+' C:3'}
  );
})();
