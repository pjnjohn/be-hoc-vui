'use strict';
/* =========================================================
   🎚️ KIỂU CHƠI TRONG ĐÓNG VAI (bản 293, MG1 – docs/superpowers/plans/2026-12-22-mg-mini-game.md)
   Không khoá theo lớp: bé nào cũng chọn được mọi kiểu ở hàng ◀ ▶ trên màn chọn cảnh; lớp của bé chỉ chọn kiểu MẶC ĐỊNH.
   Mini.modes[trò] = [[mức nhỏ nhất, hình, tên vi, tên en], …] xếp tăng dần. Tên nói việc bé làm, không nói lớp. Tên: CHỜ DUYỆT.
   Mini.lv(trò): đang chơi → mức của cảnh đang mở (Làm tiếp giữ mức cũ); ngoài ra → mức bé chọn, chưa chọn thì là lớp của bé.
   Lưu: 'lv_<trò>' và 'up_<trò>' trong kho mini (theo bé). Không đổi settings.level.
   ========================================================= */
Mini.modes = {
  guess:[[0,'🔟','Số tới 30','Up to 30'],[2,'💯','Số tới 100','Up to 100'],[3,'🏔️','Số tới nghìn','Up to a thousand']],
  aquarium:[[0,'👆','Chạm cá để đếm','Tap and count'],[1,'➕','Cá bơi vào, bơi ra','Fish come and go'],[2,'🐟','Đàn cá bằng nhau','Equal schools'],[3,'🥣','Chia cá vào bể','Share the fish'],[4,'🍰','Một phần đàn cá','Part of the school'],[6,'⚖️','Tỉ số cá','Fish ratios'],[8,'🎲','Dễ gặp cá nào?','Which fish is likely?']],
  balance:[[0,'🔷','Đo bằng khối','Weigh with cubes'],[2,'⚖️','Quả cân ki-lô-gam','Kilogram weights'],[3,'🥄','Quả cân gam','Gram weights'],[6,'📦','Hộp bí mật','Mystery box'],[7,'🎁','Hộp ở hai bên','Boxes on both sides'],[8,'🎈','Bóng bay kéo lên','Balloons pull up'],[9,'🔗','Hai chiếc cân','Two scales']],
  band:[[0,'🥁','Gõ lại tiếng trống','Copy the beats'],[1,'👂','Nghe rồi chọn thẻ','Listen and choose'],[3,'🎵','Điền nốt còn thiếu','Fill in the note'],[6,'🎼','Nốt là phân số','Notes as fractions']],
  float:[[0,'💧','Đoán rồi thả','Guess and drop'],[1,'🔢','Đếm vật nổi','Count what floats'],[3,'❓','Vì sao nổi?','Why does it float?'],[6,'🏷️','So với nước','Compare with water'],[8,'🧮','Tính rồi đoán','Work it out first']],
  jar:[[0,'👯','Hai viên giống nhau','Two the same'],[1,'🔟','Gộp thành 10','Make 10'],[2,'💯','Chục gộp thành 100','Tens make 100'],[3,'🖐️','Số bất kì thành 100','Any two make 100'],[4,'🍕','Phân số gộp thành 1','Fractions make 1'],[6,'↔️','Hai số đối nhau','Opposite numbers']],
  lantern:[[0,'🔤','Chữ cái đầu','First letters'],[1,'🧩','Ghép tiếng','Build a syllable'],[2,'✏️','Chọn chữ đúng','Pick the spelling'],[3,'📝','Xếp thành câu','Build a sentence'],[4,'🏃','Từ chỉ hoạt động','Doing words'],[5,'🔗','Từ nối và đại từ','Linking words'],[6,'👯','Từ cùng nghĩa, ngược nghĩa','Same and opposite'],[8,'📜','Câu thơ, tục ngữ','Poems and sayings']],
  magic:[[0,'🐰','Hình và đếm','Shapes and counting'],[1,'🌸','Trong mũ còn mấy?','How many are left?'],[2,'✨','Mũ có phép tính','The hat has a rule'],[3,'🙈','Phép bị giấu','Hidden rule'],[4,'👣','Phép hai bước','Two-step rule'],[6,'🔍','Tìm phép của mũ','Find the rule'],[8,'📈','Công thức của mũ','The hat formula']],
  numline:[[0,'🦆','Số bé','Little numbers'],[1,'🔟','Số tới 20','Up to 20'],[2,'💯','Số tới 100','Up to 100'],[3,'🏔️','Số tới nghìn','Thousands'],[4,'🍰','Phân số','Fractions'],[5,'🔸','Số thập phân','Decimals'],[6,'❄️','Số âm','Negative numbers'],[7,'🔀','Số hữu tỉ','Rational numbers'],[8,'🥧','Căn và số pi','Roots and pi']],
  pizza:[[0,'🍽️','Chia đều cho bạn','Share fairly'],[3,'🔪','Một phần mấy','One part of many'],[4,'🍕','Lấy mấy phần','Several parts'],[5,'🎭','Phần bằng nhau','Equal fractions'],[6,'💯','Phần trăm','Percent']],
  post:[[0,'🎨','Tìm nhà theo màu','Find by colour'],[1,'🏠','Tìm số nhà','House numbers'],[3,'🏢','Tầng và phòng','Floors and rooms'],[4,'🗺️','Ô trên bản đồ','Map squares'],[8,'📍','Toạ độ','Coordinates']],
  robot:[[0,'👣','Đi từng bước','Step by step'],[1,'📋','Xếp lệnh trước','Plan the moves'],[2,'🔁','Lệnh lặp lại','Repeat blocks'],[4,'🔠','Ô chữ và số','Letter-number squares'],[6,'📍','Tìm theo toạ độ','Coordinates'],[8,'↗️','Trượt và lật','Slide and flip']],
  tiles:[[0,'👆','Lát từng viên','Lay each tile'],[1,'🔢','Lát rồi đếm','Lay and count'],[2,'📏','Lát cả hàng','Lay a whole row'],[3,'🔲','Diện tích, chu vi','Area and perimeter'],[4,'🏠','Phòng đo bằng mét','Rooms in metres'],[5,'🧱','Cần mấy viên gạch?','How many tiles?'],[6,'📐','Phòng chữ L','L-shaped rooms'],[8,'↗️','Đường chéo phòng','Across the room']],
  village:[[0,'🔹','Khối lẻ','Single cubes'],[1,'📏','Khối chục','Tens'],[2,'🔲','Khối trăm','Hundreds'],[3,'📦','Khối nghìn','Thousands'],[4,'🏙️','Số thật to','Very big numbers'],[6,'💡','Khối gấp đôi','Doubling blocks']]
};
Object.assign(Mini, {
  _play:null, _hinted:false,
  modeAt(key, lv){ const M=this.modes[key]; return M ? M.filter(m=>m[0]<=lv).pop() || M[0] : null; },
  /* mức bé đã chọn cho trò; cùng kiểu với lớp thì dùng đúng lớp của bé */
  pickLv(key){ const own=levelNum(), M=this.modes[key]; if(!M) return own; const v=this.get('lv_'+key, null); return v==null || !M.some(m=>m[0]===v) || this.modeAt(key, own)[0]===v ? own : v; },
  setMode(key, lv){ this.set('lv_'+key, this.modeAt(key, levelNum())[0]===lv ? null : lv); },
  lv(key){ if(key && this._play && this._play.key===key) return this._play.lv; return key ? this.pickLv(key) : levelNum(); },
  /* hàng ◀ kiểu ▶ trên màn chọn cảnh */
  modeRow(key, onChange){
    const M=this.modes[key]; if(!M) return null; const row=el('div','mg-mode'), a=el('button','mg-marr','◀'), n=el('button','mg-mname'), b=el('button','mg-marr','▶'); a.setAttribute('aria-label', tr('Kiểu chơi trước','Previous style')); b.setAttribute('aria-label', tr('Kiểu chơi sau','Next style')); n.setAttribute('aria-live','polite');
    const at=()=>M.indexOf(this.modeAt(key, this.pickLv(key))), paint=()=>{ const m=M[at()]; n.innerHTML=`<span>${m[1]}</span> ${tr(m[2], m[3])}`; }, speak=()=>{ const m=M[at()]; say(tr(m[2], m[3])); };
    const go=d=>{ sfx.tap(); this.setMode(key, M[(at()+d+M.length)%M.length][0]); paint(); onChange && onChange(); speak(); }; a.onclick=()=>go(-1); b.onclick=()=>go(1); n.onclick=()=>{ sfx.tap(); speak(); }; paint(); row.append(a, n, b); return row; },
  /* xong 2 cảnh liền cùng kiểu mà không cần bàn tay gợi ý → gợi một kiểu mới (mỗi kiểu một lần); bé không chạm thì thôi */
  nextMode(key, lv){
    const M=this.modes[key]; if(!M) return null; const m=this.modeAt(key, lv), u=Object.assign({m:null, n:0, said:[]}, this.get('up_'+key, {})); if(u.m!==m[0]){ u.m=m[0]; u.n=0; } u.n=this._hinted ? 0 : u.n+1; const nx=M[M.indexOf(m)+1], ok=u.n>=2 && nx && !u.said.includes(nx[0]);
    if(ok){ u.said.push(nx[0]); u.n=0; } this.set('up_'+key, u); return ok ? nx : null; },
  /* lời hướng dẫn chia bước ngắn: đọc lần lượt, bé chạm vào trò thì dừng */
  steps(show, L, root){
    const s=session; let i=0, off=false; const stop=()=>{ if(off) return; off=true; root.removeEventListener('pointerdown', stop, true); if(i<=L.length) stopSpeech(); };
    const go=()=>{ if(off || s!==session || !root.isConnected) return; if(i>=L.length){ off=true; root.removeEventListener('pointerdown', stop, true); return; } const [vi, en]=L[i++], t0=Date.now(); show(vi, en, false);
      const nx=()=>later(go, Math.max(300, 1800-(Date.now()-t0))); if(Grown.on()) nx(); else say(tr(vi, en)).then(nx); }; root.addEventListener('pointerdown', stop, true); go(); }
});
['tap','drag'].forEach(k=>{ const f=Hand[k]; Hand[k]=function(n){ if(n && n.classList && !n.classList.contains('mg-board')) Mini._hinted=true; return f.apply(this, arguments); }; });
