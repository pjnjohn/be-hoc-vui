'use strict';
/* =========================================================
   ✏️ NGÂN HÀNG CÂU cho Bé tập viết văn (bản 360, VV3). Lời: CHỜ DUYỆT
   - Mỗi kiểu bài: lớp gợi ý, chủ đề [hình, tên trong câu, {số ý: câu riêng của chủ đề}], các ý [hình, tên ý, câu hỏi gợi ý, [câu mẫu], phần].
   - Chủ đề có thể ghi thêm me: từ xưng hô (thay cho #, mặc định 'em') và only: [số ý chỉ dùng câu riêng của chủ đề].
   - Trong câu: @ là tên chủ đề; {a|b|c} là chỗ bé chọn từ. Phần: m mở, t thân, k kết.
   ========================================================= */
const WR_KINDS = [
  {id:'thing', g:2, ic:'🎒', vi:'Tả đồ vật', en:'Describe a thing', T:[['🎒','chiếc cặp sách'],['🚲','chiếc xe đạp'],['🧸','chú gấu bông'],['⏰','chiếc đồng hồ']], P:[
    ['👋','Giới thiệu','Em tả đồ vật nào? Ai cho em?',['Em có @ rất đẹp.','@ là món quà {bố|mẹ|bà} tặng em.','Trong nhà, em thích nhất là @.'],'m'],
    ['📐','Hình dáng','Đồ vật to hay nhỏ? Có những phần nào?',['Nó {nhỏ xinh|to vừa phải|khá to}.','Nhìn từ xa, nó trông rất {gọn gàng|xinh xắn|ngộ nghĩnh}.','Em sờ vào thấy nó {mềm mại|nhẵn bóng|chắc chắn}.'],'t'],
    ['🎨','Màu sắc','Đồ vật có màu gì?',['Nó có màu {xanh da trời|đỏ tươi|nâu nhạt|vàng tươi}.','Màu của nó {rất tươi|dịu mắt|hơi cũ nhưng vẫn đẹp}.','Trên đó có hình trang trí {nhỏ|rất vui mắt}.'],'t'],
    ['🙌','Dùng để làm gì','Em dùng nó khi nào?',['Em dùng nó {mỗi ngày|vào cuối tuần|khi ở nhà}.','Nó giúp em {vui hơn|gọn gàng hơn|đúng giờ hơn}.','Dùng xong, em luôn cất nó đúng chỗ.'],'t'],
    ['💛','Cảm nghĩ','Em thấy thế nào về đồ vật đó?',['Em rất yêu quý @.','Em sẽ giữ gìn nó thật cẩn thận.','Với em, nó như một người bạn.'],'k']]},
  {id:'event', g:2, ic:'📅', vi:'Kể một việc', en:'Tell what happened', T:[['🌱','trồng cây'],['🍲','nấu cơm cùng mẹ'],['🏞️','đi chơi công viên',{only:[1,2,3],1:['Trước khi đi, em chuẩn bị {nước uống|mũ và giày}.','Đầu tiên, em {đi dạo quanh hồ|chạy ra khu cầu trượt}.','Vừa tới nơi, em đã nghe thấy tiếng cười nói.'],2:['Sau đó, em chơi {xích đu|cầu trượt|đá bóng} cùng các bạn.','Mọi người xếp hàng chờ tới lượt mình.','Chơi mệt, cả nhà ngồi nghỉ dưới bóng cây.'],3:['Cuối cùng, cả nhà dọn đồ rồi ra về.','Trên đường về, em kể mãi không hết chuyện.','Về tới nhà, em {hơi mệt nhưng rất vui|vẫn còn muốn đi nữa}.']}],['🧹','dọn lớp học']], P:[
    ['📍','Khi nào, ở đâu','Việc xảy ra khi nào? Có những ai?',['{Sáng chủ nhật|Chiều thứ bảy|Hôm qua}, em được @.','Hôm ấy trời {nắng đẹp|mát mẻ|hơi lạnh}.','Ai cũng {vui vẻ|háo hức|bận rộn}.'],'m'],
    ['1️⃣','Đầu tiên','Em làm gì trước?',['Đầu tiên, em chuẩn bị {đồ dùng|quần áo gọn gàng}.','Trước hết, em lắng nghe {bố mẹ|cô giáo} hướng dẫn.','Lúc đầu, em còn hơi lúng túng.'],'t'],
    ['2️⃣','Sau đó','Việc gì xảy ra tiếp theo?',['Sau đó, em bắt tay vào làm {rất chăm chú|từng việc một}.','Tiếp theo, mọi người cùng giúp nhau.','Có lúc em làm chưa được, em lại thử lần nữa.'],'t'],
    ['🏁','Cuối cùng','Việc kết thúc thế nào?',['Cuối cùng, mọi việc cũng xong.','Xong việc, ai cũng {mỉm cười|thấm mệt nhưng vui}.','Em nhìn lại và thấy {rất vui|tự hào}.'],'t'],
    ['💛','Cảm nghĩ','Em thấy thế nào?',['Em rất vui vì đã được @.','Em mong lần sau lại được @.','Em sẽ nhớ mãi ngày hôm ấy.'],'k']]},
  {id:'me', g:3, ic:'🙋', vi:'Giới thiệu bản thân', en:'About me', T:[['👧','bạn mới',{me:'mình',0:['Chào bạn, mình xin tự giới thiệu.','Mình rất vui được làm quen với bạn.'],4:['Mong chúng mình sẽ thành bạn thân.','Cảm ơn bạn đã lắng nghe mình.']}],['👩‍🏫','cô giáo mới',{0:['Em chào cô ạ, em xin tự giới thiệu.','Em rất vui được học cùng cô.'],4:['Em mong được cô chỉ bảo thêm.','Em cảm ơn cô đã lắng nghe ạ.']}],['⚽','câu lạc bộ',{me:'mình',0:['Chào các bạn, mình xin tự giới thiệu.','Mình rất vui được tham gia câu lạc bộ.'],4:['Mình mong được làm bạn với mọi người.','Cảm ơn các bạn đã lắng nghe mình.']}],['✉️','bạn ở xa',{me:'mình',0:['Chào bạn ở xa, mình xin tự giới thiệu.','Mình rất vui được viết cho bạn.'],4:['Mong có ngày chúng mình được gặp nhau.','Bạn kể cho mình nghe về bạn nhé!']}]], P:[
    ['👋','Lời chào','Em chào và nói tên thế nào?',['# là học sinh lớp {hai|ba|bốn|năm}.'],'m'],
    ['🏠','Gia đình','Nhà em có những ai?',['Gia đình # có {ba|bốn|năm|sáu} người.','# sống cùng {bố mẹ|ông bà và bố mẹ}.','Nhà # ở {gần trường|gần chợ|trong một con ngõ nhỏ}.'],'t'],
    ['🎨','Sở thích','Em thích làm gì?',['# thích {đọc sách|vẽ tranh|đá bóng|nghe nhạc}.','Lúc rảnh, # thường {chơi cùng bạn bè|giúp mẹ|đạp xe}.','Môn học # thích nhất là {Toán|Tiếng Việt|Mĩ thuật|Tiếng Anh}.'],'t'],
    ['🌟','Ước mơ','Lớn lên em muốn làm gì?',['Lớn lên, # muốn làm {bác sĩ|giáo viên|kĩ sư|đầu bếp}.','# muốn học thật tốt để giúp mọi người.','Năm nay, # muốn học {bơi|chơi đàn|nấu ăn}.'],'t'],
    ['🤝','Lời kết','Em muốn nói gì để kết thúc?',[],'k']]},
  {id:'animal', g:4, ic:'🐶', vi:'Tả con vật', en:'Describe an animal', T:[['🐶','chú chó',{3:['Mỗi khi em đi học về, nó vẫy đuôi mừng rỡ.']}],['🐱','chú mèo',{3:['Nó thích nằm cuộn tròn sưởi nắng.']}],['🐓','chú gà trống',{3:['Mỗi sáng, nó gáy vang gọi cả nhà thức dậy.']}],['🐰','chú thỏ',{3:['Nó gặm cà rốt nhanh thoăn thoắt.']}]], P:[
    ['👋','Giới thiệu','Con vật nào? Ở đâu?',['Nhà {em|bà em|bạn em} có nuôi một @.','Trong các con vật, em yêu nhất @ nhà em.','@ về với gia đình em từ {năm ngoái|mùa hè vừa rồi|khi còn bé xíu}.'],'m'],
    ['📐','Hình dáng','Đầu, mình, chân, đuôi ra sao?',['Thân hình nó {nhỏ nhắn|chắc khoẻ|tròn trịa}.','Đôi mắt nó {tròn xoe|sáng long lanh|đen láy}.'],'t'],
    ['🎨','Màu sắc','Lông màu gì?',['Bộ lông nó {màu vàng|trắng muốt|màu nâu|nhiều màu}.','Bộ lông ấy {mượt mà|dày và ấm|bóng loáng}.','Dưới nắng, bộ lông của nó óng lên rất đẹp.'],'t'],
    ['🏃','Hoạt động','Nó hay làm gì?',['Nó {chạy nhảy|đi lại} khắp sân cả ngày.','Đến giờ ăn, nó {chạy lại thật nhanh|đứng chờ rất ngoan}.','Chỉ một tiếng động nhỏ là nó ngẩng đầu lên nhìn.'],'t'],
    ['💛','Cảm nghĩ','Tình cảm của em với con vật?',['Em coi nó như người bạn nhỏ của mình.','Em luôn nhớ cho nó ăn và uống nước đầy đủ.','Em mong nó luôn khoẻ mạnh.'],'k']]},
  {id:'tree', g:4, ic:'🌳', vi:'Tả cây', en:'Describe a tree', T:[['🌳','cây bàng',{2:['Tán bàng xoè rộng như một chiếc ô lớn.']}],['🌺','cây phượng',{2:['Mùa hè, hoa phượng nở đỏ rực.']}],['🌹','cây hoa hồng',{2:['Những bông hồng toả hương thơm dịu.']}],['🥭','cây xoài',{2:['Đến mùa, quả xoài lủng lẳng trên cành.']}]], P:[
    ['👋','Giới thiệu','Cây gì? Trồng ở đâu?',['{Trước nhà em|Giữa sân trường|Trong vườn nhà bà} có một @.','@ được trồng từ {rất lâu rồi|năm ngoái}.','Em thích nhất @ ấy.'],'m'],
    ['📐','Thân và lá','Thân, cành, lá ra sao?',['Thân cây {to và thẳng|nhỏ nhắn|hơi cong}.','Lá cây {xanh mướt|xanh đậm|có màu xanh non}.','Gió thổi, lá cây rung rinh xào xạc.'],'t'],
    ['🌸','Hoa và quả','Cây có hoa, có quả không?',['Vào mùa {xuân|hè|thu}, cây trông đẹp nhất.','Có nhiều {chim|bướm} bay tới quanh cây.'],'t'],
    ['🙌','Ích lợi','Cây giúp gì cho mọi người?',['Cây cho {bóng mát|hoa đẹp|không khí trong lành}.','Chúng em hay {đọc sách|trò chuyện|vui chơi} gần cây.','Nhờ có cây, nơi ấy mát và đẹp hơn.'],'t'],
    ['💛','Cảm nghĩ','Em làm gì để chăm cây?',['Em sẽ tưới nước và chăm sóc cây.','Em không bẻ cành, hái lá.','Em mong cây luôn xanh tốt.'],'k']]},
  {id:'guide', g:4, ic:'📋', vi:'Hướng dẫn làm', en:'How to do it', T:[
    ['✈️','gấp máy bay giấy',{1:['Em cần một tờ giấy hình chữ nhật.'],2:['Bước 1: Gấp đôi tờ giấy theo chiều dọc rồi mở ra.','Bước 2: Gấp hai góc trên vào đường giữa.'],3:['Bước 3: Gấp đôi máy bay lại, rồi gấp hai cánh xuống.','Bước 4: Cầm phần thân và phóng nhẹ ra phía trước.']}],
    ['🧼','rửa tay sạch',{1:['Em cần nước sạch, xà phòng và khăn khô.'],2:['Bước 1: Làm ướt tay rồi xoa xà phòng.','Bước 2: Xoa lòng bàn tay, mu bàn tay, kẽ ngón tay và đầu ngón tay.'],3:['Bước 3: Rửa lại dưới vòi nước sạch cho hết xà phòng.','Bước 4: Lau khô tay bằng khăn sạch.']}],
    ['🌱','trồng cây đậu',{1:['Em cần hạt đậu, một cái chậu nhỏ, đất và nước.'],2:['Bước 1: Cho đất vào chậu, tưới cho đất ẩm.','Bước 2: Đặt hạt đậu xuống rồi phủ một lớp đất mỏng.'],3:['Bước 3: Đặt chậu ở nơi có ánh nắng.','Bước 4: Tưới một ít nước mỗi ngày và chờ hạt nảy mầm.']}],
    ['🍋','pha nước chanh',{1:['Em cần một quả chanh, đường, nước và một cái cốc.'],2:['Bước 1: Nhờ người lớn cắt chanh, rồi vắt lấy nước.','Bước 2: Cho đường và nước vào cốc.'],3:['Bước 3: Khuấy đều cho đường tan.','Bước 4: Nếm thử, thêm đường nếu còn chua.']}]], P:[
    ['👋','Giới thiệu','Em hướng dẫn việc gì?',['Sau đây là cách @.','Em xin hướng dẫn các bạn @.','Ai cũng có thể @ theo các bước dưới đây.'],'m'],
    ['🧰','Chuẩn bị','Cần những gì?',['Trước khi làm, em chuẩn bị đủ đồ và chọn chỗ làm sạch sẽ.'],'t',1],
    ['1️⃣','Các bước đầu','Làm gì trước?',[],'t',2],
    ['2️⃣','Các bước sau','Làm gì tiếp?',[],'t',3],
    ['✅','Lưu ý','Cần nhớ điều gì?',['Các em nhỏ nhớ làm cùng người lớn.','Làm xong, em nhớ dọn dẹp sạch sẽ.','Chúc các bạn làm thành công!'],'k']]},
  {id:'person', g:5, ic:'👩', vi:'Tả người', en:'Describe a person', T:[['👩','mẹ em'],['👨','bố em'],['👵','bà em'],['👩‍🏫','cô giáo em']], P:[
    ['👋','Giới thiệu','Em tả ai?',['Người em muốn tả là @.','Trong những người thân quen, em yêu quý nhất là @.','@ là người luôn {quan tâm|chăm sóc|động viên} em.'],'m'],
    ['🙂','Hình dáng','Dáng người, mái tóc, khuôn mặt?',['@ có dáng người {cao|nhỏ nhắn|đầy đặn}.','Mái tóc của @ {đen nhánh|đã điểm bạc|luôn gọn gàng}.','Nụ cười của @ rất {ấm áp|hiền|tươi}.'],'t'],
    ['💬','Tính tình','Người ấy có tính gì đáng quý?',['@ rất {dịu dàng|vui tính|kiên nhẫn}.','Khi em làm sai, @ {nhẹ nhàng chỉ bảo|giải thích cho em hiểu}.','@ hay giúp đỡ mọi người xung quanh.'],'t'],
    ['🏃','Việc làm','Người ấy hay làm gì?',['Hằng ngày, @ làm việc rất {chăm chỉ|cẩn thận}.','Dù bận, @ vẫn dành thời gian trò chuyện với em.','Em nhớ nhất lần @ {thức chăm em ốm|dạy em tập đọc|kể chuyện cho em nghe}.'],'t'],
    ['💛','Cảm nghĩ','Em muốn nói gì với người ấy?',['Em rất yêu quý @.','Em sẽ cố gắng học tốt để @ vui.','Em mong @ luôn mạnh khoẻ.'],'k']]},
  {id:'scene', g:5, ic:'🏞️', vi:'Tả phong cảnh', en:'Describe a place', T:[['🌊','bãi biển',{2:['Sóng biển vỗ rì rào vào bờ cát.']}],['🌾','cánh đồng lúa',{2:['Lúa rập rờn như sóng mỗi khi gió thổi.']}],['🏞️','dòng sông',{2:['Mặt sông lấp lánh dưới ánh nắng.']}],['🌳','công viên',{2:['Hai bên lối đi, hàng cây toả bóng mát.']}]], P:[
    ['👋','Giới thiệu','Cảnh ở đâu? Em tới khi nào?',['{Quê em|Gần nhà em|Nơi em từng đến} có @ rất đẹp.','Em tới @ vào một buổi {sáng sớm|chiều mát}.','Mỗi lần nhớ quê, em lại nhớ @.'],'m'],
    ['👀','Nhìn từ xa','Nhìn bao quát thấy gì?',['Từ xa nhìn lại, @ {rộng mênh mông|hiện ra như một bức tranh}.','Bầu trời {trong xanh|cao vời vợi|ửng hồng}.','Ánh nắng {vàng nhạt|rực rỡ|dịu dàng} trải khắp nơi.'],'t'],
    ['🔎','Nhìn gần','Lại gần thấy gì, nghe gì?',['Em nghe thấy tiếng {chim hót|gió thổi|cười nói}.','Không khí {trong lành|mát rượi|thoảng mùi cỏ}.'],'t'],
    ['👨‍👩‍👧','Hoạt động','Mọi người đang làm gì?',['Mọi người {đi dạo|làm việc|vui chơi} rất vui.','Trẻ em {chạy nhảy|thả diều|nô đùa} bên nhau.','Em cùng gia đình {chụp ảnh|đi dạo|ngồi ngắm cảnh}.'],'t'],
    ['💛','Cảm nghĩ','Em thấy thế nào?',['Em thấy lòng mình {bình yên|vui lạ thường}.','Em sẽ giữ gìn để nơi ấy luôn sạch đẹp.','Em mong sớm được trở lại nơi ấy.'],'k']]},
  {id:'think', g:5, ic:'💭', vi:'Nêu ý kiến', en:'Give an opinion', T:[
    ['📚','đọc sách mỗi ngày',{1:['Đọc sách giúp em biết thêm nhiều điều mới.'],2:['Sách còn giúp em có thêm nhiều từ hay để nói và viết.']}],['🌳','trồng thêm cây xanh',{1:['Cây xanh cho bóng mát và làm không khí trong lành.'],2:['Cây xanh còn là nhà của chim và nhiều con vật.']}],
    ['⚽','chơi thể thao',{1:['Chơi thể thao giúp cơ thể khoẻ mạnh.'],2:['Chơi thể thao còn giúp em có thêm bạn.']}],['🗑️','giữ lớp học sạch',{1:['Lớp học sạch giúp chúng em khoẻ mạnh.'],2:['Lớp sạch thì ngồi học cũng thoải mái hơn.']}]], P:[
    ['👋','Ý kiến của em','Em nghĩ thế nào?',['Theo em, chúng ta nên @.','Em cho rằng @ là việc nên làm.','Em rất đồng ý với việc @.'],'m'],
    ['1️⃣','Lí do thứ nhất','Vì sao? Nêu một lí do.',['Trước hết, việc này rất có ích cho {bản thân em|mọi người}.'],'t',1],
    ['2️⃣','Lí do thứ hai','Còn lí do nào nữa?',['Ngoài ra, việc này {dễ làm|không tốn kém|ai cũng làm được}.'],'t',2],
    ['🔎','Ví dụ','Em đã thấy điều đó ở đâu?',['Ở {lớp em|nhà em|khu phố em}, nhiều người đã làm như vậy.','Từ khi làm việc này, em thấy mình {vui hơn|khoẻ hơn|chăm hơn}.','Ví dụ, {bạn thân của em|anh chị em|bố mẹ em} luôn làm việc này.'],'t'],
    ['🏁','Kết luận','Em muốn mọi người làm gì?',['Vì vậy, chúng ta hãy cùng @.','Em mong mọi người cùng thực hiện.','Em sẽ bắt đầu từ {hôm nay|những việc nhỏ}.'],'k']]},
  {id:'tale', g:5, ic:'📖', vi:'Kể chuyện sáng tạo', en:'Make up a story', T:[['🐰','bạn thỏ nhỏ'],['🐢','chú rùa'],['☁️','cô bé mây'],['🤖','bạn người máy']], P:[
    ['👋','Mở đầu','Nhân vật là ai, sống ở đâu?',['Ngày xửa ngày xưa, có @ sống ở {bìa rừng|một ngôi làng nhỏ|trên ngọn đồi}.','@ rất {tốt bụng|tò mò|nhút nhát}.','Ai cũng quý @.'],'m'],
    ['❓','Chuyện xảy ra','Có việc gì khó?',['Một hôm, @ {bị lạc đường|gặp một người bạn đang khóc|nhặt được một chiếc hộp lạ}.','Trời bỗng {đổ mưa|nổi gió|tối sầm lại}.','Lúc đầu, @ rất {lo lắng|bối rối}.'],'t'],
    ['💡','Tìm cách','Nhân vật làm gì?',['@ {bình tĩnh nghĩ cách|nhờ bạn bè giúp|thử hết cách này tới cách khác}.','Các bạn cùng nhau {tìm đường|giúp một tay|nghĩ kế}.','Lần đầu chưa được, nhưng @ không bỏ cuộc.'],'t'],
    ['🏁','Kết quả','Chuyện kết thúc thế nào?',['Cuối cùng, mọi việc đều ổn.','Từ đó, @ có thêm {nhiều bạn mới|một người bạn thân}.','Khắp nơi rộn tiếng cười.'],'t'],
    ['💛','Bài học','Câu chuyện nói với em điều gì?',['Câu chuyện nhắc em {biết giúp đỡ bạn bè|kiên trì|giữ bình tĩnh}.','Em rất thích @ trong câu chuyện này.','Em cũng muốn {tốt bụng|dũng cảm|kiên trì} như @.'],'k']]},
  /* thư, bưu thiếp (VV4): lời xưng hô khác nhau theo người nhận nên câu ghi riêng cho từng chủ đề */
  {id:'card', g:3, ic:'✉️', vi:'Thư, bưu thiếp', en:'Letter, card', T:[
    ['👵','ông bà',{0:['Ông bà kính mến!','Ông bà yêu quý của cháu!'],1:['Dạo này ông bà có khoẻ không ạ?','Ông bà ăn có ngon, ngủ có tốt không ạ?'],2:['Cháu {học tốt hơn|cao thêm một chút|biết giúp mẹ} rồi ạ.','Hôm trước, cháu được {đi chơi công viên|học bơi|trồng một chậu cây}.'],3:['Cháu chúc ông bà {luôn mạnh khoẻ|sống lâu trăm tuổi}.','Cháu mong sớm được về thăm ông bà.'],4:['Cháu của ông bà.','Cháu yêu ông bà nhiều lắm.']}],
    ['👨‍👩‍👧','bố mẹ',{0:['Bố mẹ yêu quý!','Con gửi bố mẹ yêu của con!'],1:['Hôm nay bố mẹ làm việc có mệt không ạ?','Bố mẹ nhớ nghỉ ngơi ạ.'],2:['Hôm nay ở lớp, con {được cô khen|có thêm bạn mới|học bài hát mới}.','Con đã {tự gấp quần áo|dọn đồ chơi|giúp em học bài}.'],3:['Con chúc bố mẹ {luôn vui|luôn mạnh khoẻ}.','Con cảm ơn bố mẹ đã chăm sóc con.'],4:['Con của bố mẹ.','Con yêu bố mẹ nhất trên đời.']}],
    ['🧒','bạn',{0:['Bạn thân mến!','Chào bạn yêu quý của mình!'],1:['Dạo này bạn có khoẻ không?','Bạn đang {đọc sách gì|chơi trò gì|học môn gì} thế?'],2:['Mình vừa {học bơi|đọc một cuốn sách hay|nuôi một chú cá}.','Mình nhớ lần chúng mình {chơi đá bóng|vẽ tranh|đi dã ngoại} cùng nhau.'],3:['Chúc bạn {luôn vui vẻ|học thật tốt}.','Mong chúng mình sớm được gặp nhau.'],4:['Người bạn thân của bạn.','Hẹn gặp lại bạn nhé!']}],
    ['👩‍🏫','thầy cô',{0:['Thầy cô kính mến!','Em kính gửi thầy cô!'],1:['Dạo này thầy cô có khoẻ không ạ?','Em rất nhớ những giờ học của thầy cô.'],2:['Nhờ thầy cô, em đã {đọc trôi chảy hơn|viết đẹp hơn|thích học Toán hơn}.','Em nhớ mãi lần thầy cô {động viên em|kể chuyện cho cả lớp|dạy chúng em hát}.'],3:['Em chúc thầy cô {luôn mạnh khoẻ|luôn vui}.','Em cảm ơn thầy cô đã dạy dỗ chúng em.'],4:['Học trò của thầy cô.','Em hứa sẽ chăm học hơn ạ.']}]], P:[
    ['👋','Lời chào','Con viết cho ai? Con chào thế nào?',[],'m'],['💬','Hỏi thăm','Con muốn hỏi thăm điều gì?',[],'t'],['📰','Kể chuyện','Con muốn kể chuyện gì?',[],'t'],['🌷','Lời chúc','Con chúc điều gì?',[],'t'],['✍️','Lời cuối thư','Con kết thư thế nào? Con nhớ viết tên mình nhé.',[],'k']]}
];
/* khung bưu thiếp vẽ bằng CSS: mã, hình ở nút, tên, hình trang trí ở góc */
const WR_FRAMES = [['none','📄','Giấy thư','Letter paper',''],['tet','🌸','Tết','Tet','🌸🧧'],['bday','🎂','Sinh nhật','Birthday','🎈🎂'],['thanks','💐','Cảm ơn','Thank you','💐💛'],['teach','🍎','Ngày 20/11','Teachers\' Day','🌻📚']];
/* câu chép tay: tục ngữ, ca dao */
const WR_COPY = ['Có công mài sắt, có ngày nên kim.','Uống nước nhớ nguồn.','Ăn quả nhớ kẻ trồng cây.','Thương người như thể thương thân.','Kính thầy, yêu bạn.','Gần mực thì đen, gần đèn thì sáng.','Đi một ngày đàng, học một sàng khôn.','Lá lành đùm lá rách.','Một cây làm chẳng nên non.','Ba cây chụm lại nên hòn núi cao.','Công cha như núi Thái Sơn.','Nghĩa mẹ như nước trong nguồn chảy ra.'];
