'use strict';
/* =========================================================
   🇻🇳 SỰ THẬT VỀ VIỆT NAM (bản 241, LD1) – một chỗ duy nhất cho số liệu hành chính, để câu hỏi không lỗi thời.
   Nguồn: Nghị quyết 202/2025/QH15 sắp xếp đơn vị hành chính cấp tỉnh, hiệu lực 1/7/2025 (34 đơn vị: 6 thành phố, 28 tỉnh).
   Cột seat (nơi đặt trung tâm hành chính) và region (vùng theo chương trình lớp 4 sau Thông tư 17/2025): CHỜ DUYỆT.
   Bản đồ Việt Nam luôn có hai quần đảo Hoàng Sa (TP Đà Nẵng) và Trường Sa (tỉnh Khánh Hoà).
   ========================================================= */
const VN_REGIONS = [
  {id:'tdmn', vi:'Trung du và miền núi phía Bắc', en:'Northern midlands and mountains'},
  {id:'dbbb', vi:'Đồng bằng Bắc Bộ', en:'Red River Delta'},
  {id:'tb',   vi:'Bắc Trung Bộ và Nam Trung Bộ', en:'North and South Central Viet Nam'},
  {id:'nb',   vi:'Nam Bộ', en:'The South'}
];
const VN_FACTS = {
  asOf:'2025-07-01',
  src:{provinces:'Nghị quyết 202/2025/QH15', grade4:'Thông tư 17/2025/TT-BGDĐT', islands:'Luật Đo đạc và bản đồ, Điều 6'},
  provinces:[
    // id, vi, en, type, from (đơn vị cũ gộp lại), seat (CHỜ DUYỆT), region
    {id:'hanoi',     vi:'Hà Nội',          en:'Ha Noi',          type:'tp',   from:['Hà Nội'], seat:'Hà Nội', region:'dbbb'},
    {id:'hue',       vi:'Huế',             en:'Hue',             type:'tp',   from:['Huế'], seat:'Huế', region:'tb'},
    {id:'haiphong',  vi:'Hải Phòng',       en:'Hai Phong',       type:'tp',   from:['Hải Phòng','Hải Dương'], seat:'Hải Phòng', region:'dbbb'},
    {id:'danang',    vi:'Đà Nẵng',         en:'Da Nang',         type:'tp',   from:['Đà Nẵng','Quảng Nam'], seat:'Đà Nẵng', region:'tb'},
    {id:'hcm',       vi:'Thành phố Hồ Chí Minh', en:'Ho Chi Minh City', type:'tp', from:['Thành phố Hồ Chí Minh','Bình Dương','Bà Rịa – Vũng Tàu'], seat:'Thành phố Hồ Chí Minh', region:'nb'},
    {id:'cantho',    vi:'Cần Thơ',         en:'Can Tho',         type:'tp',   from:['Cần Thơ','Sóc Trăng','Hậu Giang'], seat:'Cần Thơ', region:'nb'},
    {id:'laichau',   vi:'Lai Châu',        en:'Lai Chau',        type:'tinh', from:['Lai Châu'], seat:'Lai Châu', region:'tdmn'},
    {id:'dienbien',  vi:'Điện Biên',       en:'Dien Bien',       type:'tinh', from:['Điện Biên'], seat:'Điện Biên Phủ', region:'tdmn'},
    {id:'sonla',     vi:'Sơn La',          en:'Son La',          type:'tinh', from:['Sơn La'], seat:'Sơn La', region:'tdmn'},
    {id:'langson',   vi:'Lạng Sơn',        en:'Lang Son',        type:'tinh', from:['Lạng Sơn'], seat:'Lạng Sơn', region:'tdmn'},
    {id:'caobang',   vi:'Cao Bằng',        en:'Cao Bang',        type:'tinh', from:['Cao Bằng'], seat:'Cao Bằng', region:'tdmn'},
    {id:'quangninh', vi:'Quảng Ninh',      en:'Quang Ninh',      type:'tinh', from:['Quảng Ninh'], seat:'Hạ Long', region:'tdmn'},
    {id:'thanhhoa',  vi:'Thanh Hoá',       en:'Thanh Hoa',       type:'tinh', from:['Thanh Hoá'], seat:'Thanh Hoá', region:'tb'},
    {id:'nghean',    vi:'Nghệ An',         en:'Nghe An',         type:'tinh', from:['Nghệ An'], seat:'Vinh', region:'tb'},
    {id:'hatinh',    vi:'Hà Tĩnh',         en:'Ha Tinh',         type:'tinh', from:['Hà Tĩnh'], seat:'Hà Tĩnh', region:'tb'},
    {id:'tuyenquang',vi:'Tuyên Quang',     en:'Tuyen Quang',     type:'tinh', from:['Tuyên Quang','Hà Giang'], seat:'Tuyên Quang', region:'tdmn'},
    {id:'laocai',    vi:'Lào Cai',         en:'Lao Cai',         type:'tinh', from:['Lào Cai','Yên Bái'], seat:'Yên Bái', region:'tdmn'},
    {id:'thainguyen',vi:'Thái Nguyên',     en:'Thai Nguyen',     type:'tinh', from:['Thái Nguyên','Bắc Kạn'], seat:'Thái Nguyên', region:'tdmn'},
    {id:'phutho',    vi:'Phú Thọ',         en:'Phu Tho',         type:'tinh', from:['Phú Thọ','Vĩnh Phúc','Hoà Bình'], seat:'Việt Trì', region:'tdmn'},
    {id:'bacninh',   vi:'Bắc Ninh',        en:'Bac Ninh',        type:'tinh', from:['Bắc Ninh','Bắc Giang'], seat:'Bắc Giang', region:'dbbb'},
    {id:'hungyen',   vi:'Hưng Yên',        en:'Hung Yen',        type:'tinh', from:['Hưng Yên','Thái Bình'], seat:'Hưng Yên', region:'dbbb'},
    {id:'ninhbinh',  vi:'Ninh Bình',       en:'Ninh Binh',       type:'tinh', from:['Ninh Bình','Hà Nam','Nam Định'], seat:'Ninh Bình', region:'dbbb'},
    {id:'quangtri',  vi:'Quảng Trị',       en:'Quang Tri',       type:'tinh', from:['Quảng Trị','Quảng Bình'], seat:'Đồng Hới', region:'tb'},
    {id:'quangngai', vi:'Quảng Ngãi',      en:'Quang Ngai',      type:'tinh', from:['Quảng Ngãi','Kon Tum'], seat:'Quảng Ngãi', region:'tb'},
    {id:'gialai',    vi:'Gia Lai',         en:'Gia Lai',         type:'tinh', from:['Gia Lai','Bình Định'], seat:'Quy Nhơn', region:'tb'},
    {id:'daklak',    vi:'Đắk Lắk',         en:'Dak Lak',         type:'tinh', from:['Đắk Lắk','Phú Yên'], seat:'Buôn Ma Thuột', region:'tb'},
    {id:'khanhhoa',  vi:'Khánh Hoà',       en:'Khanh Hoa',       type:'tinh', from:['Khánh Hoà','Ninh Thuận'], seat:'Nha Trang', region:'tb'},
    {id:'lamdong',   vi:'Lâm Đồng',        en:'Lam Dong',        type:'tinh', from:['Lâm Đồng','Đắk Nông','Bình Thuận'], seat:'Đà Lạt', region:'tb'},
    {id:'dongnai',   vi:'Đồng Nai',        en:'Dong Nai',        type:'tinh', from:['Đồng Nai','Bình Phước'], seat:'Biên Hoà', region:'nb'},
    {id:'tayninh',   vi:'Tây Ninh',        en:'Tay Ninh',        type:'tinh', from:['Tây Ninh','Long An'], seat:'Tân An', region:'nb'},
    {id:'vinhlong',  vi:'Vĩnh Long',       en:'Vinh Long',       type:'tinh', from:['Vĩnh Long','Bến Tre','Trà Vinh'], seat:'Vĩnh Long', region:'nb'},
    {id:'dongthap',  vi:'Đồng Tháp',       en:'Dong Thap',       type:'tinh', from:['Đồng Tháp','Tiền Giang'], seat:'Mỹ Tho', region:'nb'},
    {id:'camau',     vi:'Cà Mau',          en:'Ca Mau',          type:'tinh', from:['Cà Mau','Bạc Liêu'], seat:'Cà Mau', region:'nb'},
    {id:'angiang',   vi:'An Giang',        en:'An Giang',        type:'tinh', from:['An Giang','Kiên Giang'], seat:'Rạch Giá', region:'nb'}
  ],
  population:{v:102.3, unit:'triệu', year:2025},
  ethnic:54,
  hoangSa:{belongs:'Đà Nẵng'}, truongSa:{belongs:'Khánh Hoà'}
};
VN_FACTS.cities6 = VN_FACTS.provinces.filter(p=>p.type==='tp').map(p=>p.vi);
/* tên tỉnh cũ (không còn là đơn vị hành chính cấp tỉnh từ 1/7/2025) – để kiểm câu hỏi không dùng làm đáp án địa lí */
VN_FACTS.oldNames = [...new Set(VN_FACTS.provinces.flatMap(p=>p.from))].filter(n=>!VN_FACTS.provinces.some(p=>p.vi===n));
