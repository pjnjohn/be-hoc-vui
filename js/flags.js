'use strict';
/* =========================================================
   CỜ CÁC NƯỚC (bản 95) – 193 nước thành viên Liên Hợp Quốc + Va-ti-căng, Pa-le-xtin
   Xem cờ theo châu lục (chạm để nghe tên nước, thủ đô, châu lục) · Đố cờ theo lớp:
   mầm non – lớp 1: các nước quen thuộc, nghe tên rồi tìm cờ · lớp 2–3: thêm "cờ này của nước nào"
   · lớp 4 trở lên: đủ mọi nước, thủ đô, châu lục, cờ trông giống nhau.
   Cờ vẽ bằng emoji (iPad có sẵn hình cờ). Máy không có hình cờ (Windows) dùng phông Twemoji Country Flags
   đóng gói sẵn trong fonts/ (Twemoji CC-BY 4.0, code MIT – TalkJS), chỉ tải khi máy cần.
   ========================================================= */
/* mã | tên Việt | tên Anh | thủ đô (Việt) | thủ đô (Anh) | châu lục | độ quen (1 rất quen · 2 quen · 3 còn lại) */
const FLAG_ROWS = `
VN|Việt Nam|Vietnam|Hà Nội|Hanoi|as|1
LA|Lào|Laos|Viêng Chăn|Vientiane|as|1
KH|Cam-pu-chia|Cambodia|Phnôm Pênh|Phnom Penh|as|1
TH|Thái Lan|Thailand|Băng Cốc|Bangkok|as|1
MM|Mi-an-ma|Myanmar|Nây-pi-đô|Naypyidaw|as|1
MY|Ma-lai-xi-a|Malaysia|Cu-a-la Lăm-pơ|Kuala Lumpur|as|1
SG|Xinh-ga-po|Singapore|Xinh-ga-po|Singapore|as|1
ID|In-đô-nê-xi-a|Indonesia|Gia-các-ta|Jakarta|as|1
PH|Phi-líp-pin|Philippines|Ma-ni-la|Manila|as|1
BN|Bru-nây|Brunei|Ban-đa Xê-ri Bê-ga-oan|Bandar Seri Begawan|as|2
TL|Đông Ti-mo|Timor-Leste|Đi-li|Dili|as|2
CN|Trung Quốc|China|Bắc Kinh|Beijing|as|1
JP|Nhật Bản|Japan|Tô-ky-ô|Tokyo|as|1
KR|Hàn Quốc|South Korea|Xơ-un|Seoul|as|1
KP|Triều Tiên|North Korea|Bình Nhưỡng|Pyongyang|as|2
MN|Mông Cổ|Mongolia|U-lan Ba-to|Ulaanbaatar|as|2
IN|Ấn Độ|India|Niu Đê-li|New Delhi|as|1
PK|Pa-ki-xtan|Pakistan|I-xla-ma-bát|Islamabad|as|2
BD|Băng-la-đét|Bangladesh|Đắc-ca|Dhaka|as|2
NP|Nê-pan|Nepal|Ca-tman-đu|Kathmandu|as|2
BT|Bu-tan|Bhutan|Thim-phu|Thimphu|as|3
LK|Xri Lan-ca|Sri Lanka|Xri Gia-ya-oa-đê-nê-pu-ra Cốt-tê|Sri Jayawardenepura Kotte|as|2
MV|Man-đi-vơ|Maldives|Ma-lê|Malé|as|3
AF|Áp-ga-ni-xtan|Afghanistan|Ca-bun|Kabul|as|3
IR|I-ran|Iran|Tê-hê-ran|Tehran|as|2
IQ|I-rắc|Iraq|Bát-đa|Baghdad|as|3
SA|A-rập Xê-út|Saudi Arabia|Ri-át|Riyadh|as|2
AE|Các Tiểu vương quốc A-rập Thống nhất|United Arab Emirates|A-bu Đa-bi|Abu Dhabi|as|2
QA|Ca-ta|Qatar|Đô-ha|Doha|as|2
KW|Cô-oét|Kuwait|Cô-oét|Kuwait City|as|3
BH|Ba-ranh|Bahrain|Ma-na-ma|Manama|as|3
OM|Ô-man|Oman|Mát-cát|Muscat|as|3
YE|Y-ê-men|Yemen|Xa-na|Sanaa|as|3
JO|Gioóc-đa-ni|Jordan|Am-man|Amman|as|3
SY|Xy-ri|Syria|Đa-mát|Damascus|as|3
LB|Li-băng|Lebanon|Bê-rút|Beirut|as|3
IL|I-xra-en|Israel|||as|3
PS|Pa-le-xtin|Palestine|||as|3
CY|Síp|Cyprus|Ni-cô-xi-a|Nicosia|as|3
TR|Thổ Nhĩ Kỳ|Türkiye|An-ca-ra|Ankara|as|2
GE|Gru-di-a|Georgia|Tbi-li-xi|Tbilisi|as|3
AM|Ác-mê-ni-a|Armenia|Ê-rê-van|Yerevan|as|3
AZ|A-déc-bai-gian|Azerbaijan|Ba-cu|Baku|as|3
KZ|Ca-dắc-xtan|Kazakhstan|A-xta-na|Astana|as|2
UZ|U-dơ-bê-ki-xtan|Uzbekistan|Ta-sken|Tashkent|as|3
TM|Tuốc-mê-ni-xtan|Turkmenistan|A-sơ-kha-bát|Ashgabat|as|3
KG|Cư-rơ-gư-xtan|Kyrgyzstan|Bi-skếch|Bishkek|as|3
TJ|Tát-gi-ki-xtan|Tajikistan|Đu-san-bê|Dushanbe|as|3
GB|Vương quốc Anh|United Kingdom|Luân Đôn|London|eu|1
FR|Pháp|France|Pa-ri|Paris|eu|1
DE|Đức|Germany|Béc-lin|Berlin|eu|1
IT|I-ta-li-a|Italy|Rô-ma|Rome|eu|1
ES|Tây Ban Nha|Spain|Ma-đrít|Madrid|eu|1
RU|Nga|Russia|Mát-xcơ-va|Moscow|eu|1
PT|Bồ Đào Nha|Portugal|Li-xbon|Lisbon|eu|2
NL|Hà Lan|Netherlands|Am-xtéc-đam|Amsterdam|eu|2
BE|Bỉ|Belgium|Brúc-xen|Brussels|eu|2
CH|Thụy Sĩ|Switzerland|Béc-nơ|Bern|eu|2
AT|Áo|Austria|Viên|Vienna|eu|2
GR|Hy Lạp|Greece|A-ten|Athens|eu|2
SE|Thụy Điển|Sweden|Xtốc-khôm|Stockholm|eu|2
NO|Na Uy|Norway|Ô-xlô|Oslo|eu|2
DK|Đan Mạch|Denmark|Cô-pen-ha-ghen|Copenhagen|eu|2
FI|Phần Lan|Finland|Hen-xin-ki|Helsinki|eu|2
IS|Ai-xơ-len|Iceland|Rây-ki-a-vích|Reykjavik|eu|3
IE|Ai-len|Ireland|Đu-blin|Dublin|eu|2
PL|Ba Lan|Poland|Vác-sa-va|Warsaw|eu|2
CZ|Séc|Czechia|Pra-ha|Prague|eu|2
SK|Xlô-va-ki-a|Slovakia|Bra-ti-xla-va|Bratislava|eu|3
HU|Hung-ga-ri|Hungary|Bu-đa-pét|Budapest|eu|2
RO|Ru-ma-ni|Romania|Bu-ca-rét|Bucharest|eu|3
BG|Bun-ga-ri|Bulgaria|Xô-phi-a|Sofia|eu|3
UA|U-crai-na|Ukraine|Ki-ép|Kyiv|eu|2
BY|Bê-la-rút|Belarus|Min-xcơ|Minsk|eu|3
MD|Môn-đô-va|Moldova|Ki-si-nhốp|Chisinau|eu|3
LT|Lít-va|Lithuania|Vin-ni-út|Vilnius|eu|3
LV|Lát-vi-a|Latvia|Ri-ga|Riga|eu|3
EE|E-xtô-ni-a|Estonia|Ta-lin|Tallinn|eu|3
HR|Crô-a-ti-a|Croatia|Da-grép|Zagreb|eu|3
SI|Xlô-ven-ni-a|Slovenia|Li-u-bli-a-na|Ljubljana|eu|3
RS|Xéc-bi-a|Serbia|Bên-grát|Belgrade|eu|3
BA|Bô-xni-a và Héc-dê-gô-vi-na|Bosnia and Herzegovina|Xa-ra-ê-vô|Sarajevo|eu|3
ME|Môn-tê-nê-grô|Montenegro|Pốt-gô-ri-xa|Podgorica|eu|3
MK|Bắc Ma-xê-đô-ni-a|North Macedonia|Xcốp-pi-ê|Skopje|eu|3
AL|An-ba-ni|Albania|Ti-ra-na|Tirana|eu|3
MT|Man-ta|Malta|Va-lét-ta|Valletta|eu|3
LU|Lúc-xem-bua|Luxembourg|Lúc-xem-bua|Luxembourg|eu|3
MC|Mô-na-cô|Monaco|Mô-na-cô|Monaco|eu|3
LI|Lích-ten-xtai|Liechtenstein|Va-đút|Vaduz|eu|3
AD|An-đô-ra|Andorra|An-đô-ra la Ve-la|Andorra la Vella|eu|3
SM|Xan Ma-ri-nô|San Marino|Xan Ma-ri-nô|San Marino|eu|3
VA|Va-ti-căng|Vatican City|Va-ti-căng|Vatican City|eu|3
EG|Ai Cập|Egypt|Cai-rô|Cairo|af|1
ZA|Nam Phi|South Africa|Prê-tô-ri-a|Pretoria|af|1
KE|Kê-ni-a|Kenya|Nai-rô-bi|Nairobi|af|2
NG|Ni-giê-ri-a|Nigeria|A-bu-gia|Abuja|af|2
MA|Ma-rốc|Morocco|Ra-bát|Rabat|af|2
ET|Ê-ti-ô-pi-a|Ethiopia|A-đi A-bê-ba|Addis Ababa|af|2
GH|Ga-na|Ghana|Ác-ra|Accra|af|2
DZ|An-giê-ri|Algeria|An-giê|Algiers|af|3
TN|Tuy-ni-di|Tunisia|Tuy-nít|Tunis|af|3
LY|Li-bi|Libya|Tri-pô-li|Tripoli|af|3
SD|Xu-đăng|Sudan|Khác-tum|Khartoum|af|3
SS|Nam Xu-đăng|South Sudan|Giu-ba|Juba|af|3
TD|Sát|Chad|N'Gia-mê-na|N'Djamena|af|3
NE|Ni-giê|Niger|Ni-a-mây|Niamey|af|3
ML|Ma-li|Mali|Ba-ma-cô|Bamako|af|3
MR|Mô-ri-ta-ni|Mauritania|Nu-ác-sốt|Nouakchott|af|3
SN|Xê-nê-gan|Senegal|Đa-ca|Dakar|af|3
GM|Gam-bi-a|Gambia|Ban-giun|Banjul|af|3
GW|Ghi-nê Bít-xao|Guinea-Bissau|Bít-xao|Bissau|af|3
GN|Ghi-nê|Guinea|Cô-na-cri|Conakry|af|3
SL|Xi-ê-ra Lê-ôn|Sierra Leone|Phri-tao|Freetown|af|3
LR|Li-bê-ri-a|Liberia|Môn-rô-vi-a|Monrovia|af|3
CI|Bờ Biển Ngà|Côte d'Ivoire|Y-a-mu-xu-crô|Yamoussoukro|af|3
BF|Buốc-ki-na Pha-xô|Burkina Faso|U-a-ga-đu-gu|Ouagadougou|af|3
TG|Tô-gô|Togo|Lô-mê|Lomé|af|3
BJ|Bê-nanh|Benin|Póoc-tô Nô-vô|Porto-Novo|af|3
CV|Cáp Ve|Cabo Verde|Pra-i-a|Praia|af|3
CM|Ca-mơ-run|Cameroon|Y-a-un-đê|Yaoundé|af|3
CF|Cộng hòa Trung Phi|Central African Republic|Ban-gui|Bangui|af|3
GQ|Ghi-nê Xích Đạo|Equatorial Guinea|Ma-la-bô|Malabo|af|3
GA|Ga-bông|Gabon|Li-brơ-vin|Libreville|af|3
CG|Công-gô|Congo|Bra-da-vin|Brazzaville|af|3
CD|Cộng hòa Dân chủ Công-gô|DR Congo|Kin-sa-sa|Kinshasa|af|3
ST|Xao Tô-mê và Prin-xi-pê|São Tomé and Príncipe|Xao Tô-mê|São Tomé|af|3
AO|Ăng-gô-la|Angola|Lu-an-đa|Luanda|af|3
ZM|Dăm-bi-a|Zambia|Lu-xa-ca|Lusaka|af|3
ZW|Dim-ba-bu-ê|Zimbabwe|Ha-ra-rê|Harare|af|3
MW|Ma-la-uy|Malawi|Li-lông-uê|Lilongwe|af|3
MZ|Mô-dăm-bích|Mozambique|Ma-pu-tô|Maputo|af|3
NA|Na-mi-bi-a|Namibia|Uyn-húc|Windhoek|af|3
BW|Bốt-xoa-na|Botswana|Ga-bô-rô-nê|Gaborone|af|3
LS|Lê-xô-thô|Lesotho|Ma-xê-ru|Maseru|af|3
SZ|E-xoa-ti-ni|Eswatini|Mba-ba-nê|Mbabane|af|3
MG|Ma-đa-ga-xca|Madagascar|An-ta-na-na-ri-vô|Antananarivo|af|2
MU|Mô-ri-xơ|Mauritius|Pooc Lu-i|Port Louis|af|3
SC|Xây-sen|Seychelles|Vích-to-ri-a|Victoria|af|3
KM|Cô-mo|Comoros|Mô-rô-ni|Moroni|af|3
TZ|Tan-da-ni-a|Tanzania|Đô-đô-ma|Dodoma|af|3
UG|U-gan-đa|Uganda|Cam-pa-la|Kampala|af|3
RW|Ru-an-đa|Rwanda|Ki-ga-li|Kigali|af|3
BI|Bu-run-đi|Burundi|Ghi-tê-ga|Gitega|af|3
SO|Xô-ma-li|Somalia|Mô-ga-đi-su|Mogadishu|af|3
DJ|Gi-bu-ti|Djibouti|Gi-bu-ti|Djibouti|af|3
ER|Ê-ri-tơ-rê-a|Eritrea|Át-xma-ra|Asmara|af|3
US|Hoa Kỳ|United States|Oa-sinh-tơn|Washington, D.C.|am|1
CA|Ca-na-đa|Canada|Ốt-ta-oa|Ottawa|am|1
MX|Mê-hi-cô|Mexico|Thành phố Mê-hi-cô|Mexico City|am|1
BR|Bra-xin|Brazil|Bra-xi-li-a|Brasília|am|1
AR|Ác-hen-ti-na|Argentina|Bu-ê-nốt Ai-rết|Buenos Aires|am|1
CU|Cu-ba|Cuba|La Ha-ba-na|Havana|am|1
CL|Chi-lê|Chile|Xan-ti-a-gô|Santiago|am|2
PE|Pê-ru|Peru|Li-ma|Lima|am|2
CO|Cô-lôm-bi-a|Colombia|Bô-gô-ta|Bogotá|am|2
VE|Vê-nê-xu-ê-la|Venezuela|Ca-ra-cát|Caracas|am|3
EC|Ê-cu-a-đo|Ecuador|Ki-tô|Quito|am|3
BO|Bô-li-vi-a|Bolivia|Xu-crê|Sucre|am|3
PY|Pa-ra-goay|Paraguay|A-xun-xi-ôn|Asunción|am|3
UY|U-ru-goay|Uruguay|Môn-tê-vi-đê-ô|Montevideo|am|3
GY|Guy-a-na|Guyana|Gioóc-giơ-tao|Georgetown|am|3
SR|Xu-ri-nam|Suriname|Pa-ra-ma-ri-bô|Paramaribo|am|3
PA|Pa-na-ma|Panama|Thành phố Pa-na-ma|Panama City|am|3
CR|Cô-xta Ri-ca|Costa Rica|Xan Hô-xê|San José|am|3
NI|Ni-ca-ra-goa|Nicaragua|Ma-na-goa|Managua|am|3
HN|Hôn-đu-rát|Honduras|Tê-gu-xi-gan-pa|Tegucigalpa|am|3
SV|En Xan-va-đo|El Salvador|Xan Xan-va-đo|San Salvador|am|3
GT|Goa-tê-ma-la|Guatemala|Thành phố Goa-tê-ma-la|Guatemala City|am|3
BZ|Bê-li-xê|Belize|Ben-mô-pan|Belmopan|am|3
JM|Gia-mai-ca|Jamaica|Kinh-xtơn|Kingston|am|3
HT|Ha-i-ti|Haiti|Pooc-tô Prăng-xơ|Port-au-Prince|am|3
DO|Cộng hòa Đô-mi-ni-ca|Dominican Republic|Xan-tô Đô-min-gô|Santo Domingo|am|3
BS|Ba-ha-ma|Bahamas|Na-xau|Nassau|am|3
BB|Bác-ba-đốt|Barbados|Brít-gio-tao|Bridgetown|am|3
TT|Tri-ni-đát và Tô-ba-gô|Trinidad and Tobago|Pót ơ Xpên|Port of Spain|am|3
DM|Đô-mi-ni-ca|Dominica|Rô-xô|Roseau|am|3
GD|Grê-na-đa|Grenada|Xanh Gioóc-giơ|St. George's|am|3
LC|Xanh Lu-xi-a|Saint Lucia|Ca-xtơ-ri|Castries|am|3
VC|Xanh Vin-xen và Grê-na-đin|Saint Vincent and the Grenadines|Kinh-xtao|Kingstown|am|3
KN|Xanh Kít và Nê-vít|Saint Kitts and Nevis|Ba-xtơ|Basseterre|am|3
AG|An-ti-gu-a và Bác-bu-đa|Antigua and Barbuda|Xanh Giôn|St. John's|am|3
AU|Ô-xtrây-li-a|Australia|Can-bê-ra|Canberra|oc|1
NZ|Niu Di-lân|New Zealand|Oen-lin-tơn|Wellington|oc|1
PG|Pa-pua Niu Ghi-nê|Papua New Guinea|Pót Mo-re-xbi|Port Moresby|oc|3
FJ|Phi-gi|Fiji|Xu-va|Suva|oc|3
SB|Quần đảo Xô-lô-môn|Solomon Islands|Hô-ni-a-ra|Honiara|oc|3
VU|Va-nu-a-tu|Vanuatu|Pooc Vi-la|Port Vila|oc|3
WS|Xa-moa|Samoa|A-pi-a|Apia|oc|3
TO|Tông-ga|Tonga|Nu-cu-a-lô-pha|Nukuʻalofa|oc|3
KI|Ki-ri-ba-ti|Kiribati|Ta-ra-oa|Tarawa|oc|3
TV|Tu-va-lu|Tuvalu|Phu-na-phu-ti|Funafuti|oc|3
NR|Nau-ru|Nauru|||oc|3
MH|Quần đảo Mác-san|Marshall Islands|Ma-giu-rô|Majuro|oc|3
FM|Mi-crô-nê-xi-a|Micronesia|Pa-li-ki-a|Palikir|oc|3
PW|Pa-lau|Palau|Ngơ-run-mút|Ngerulmud|oc|3
`;
const FLAGS = FLAG_ROWS.trim().split('\n').map(l=>{ const [c, vi, en, cv, ce, k, t]=l.split('|'); return {c, vi, en, cv, ce, k, t:+t}; });
const FLAG_CONT = {as:['Châu Á','Asia','🏯'], eu:['Châu Âu','Europe','🏰'], af:['Châu Phi','Africa','🦁'], am:['Châu Mỹ','the Americas','🗽'], oc:['Châu Đại Dương','Oceania','🦘']};
/* cờ trông giống nhau: lớp lớn đố "phân biệt" */
const FLAG_LOOK = [['ID','MC','PL','SG'],['TD','RO','AD','MD'],['NL','LU','RU','FR'],['IE','CI','IT'],['AU','NZ'],['SN','ML','GN','CM'],['NO','IS','DK','FI','SE'],['VE','CO','EC'],['SI','SK','RU','RS'],['HN','NI','SV','AR'],['QA','BH'],['JO','PS','SD','AE','KW'],['US','LR','MY'],['CN','VN'],['KR','JP'],['TH','CR'],['BE','DE'],['AT','LV','LB'],['HU','IT','IR']];
const flagEmoji = c => String.fromCodePoint(...[...c].map(ch=>0x1F1E6+ch.charCodeAt(0)-65));
const flagName = f => tr(f.vi, f.en);
const flagCap = f => tr(f.cv, f.ce);
const contName = k => tr(FLAG_CONT[k][0], FLAG_CONT[k][1]);
const flagOf = c => FLAGS.find(f=>f.c===c);

/* máy không vẽ được emoji cờ (Windows): nạp phông cờ đóng gói sẵn */
const FlagFont = {
  ok:null,
  can(s){ try{ const c=document.createElement('canvas'); c.width=c.height=1; const x=c.getContext('2d', {willReadFrequently:true}); x.textBaseline='top';
      x.font='100px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.scale(.01,.01);
      const px=col=>{ x.clearRect(0,0,100,100); x.fillStyle=col; x.fillText(s,0,0); return x.getImageData(0,0,1,1).data.join(','); };
      const a=px('#fff'), b=px('#000'); return a===b && !b.startsWith('0,0,0,'); }catch(_){ return true; } },
  ensure(){
    if(this.ok!==null) return;
    this.ok = !this.can('😊') || this.can(flagEmoji('VN'));   // máy không có emoji màu thì cũng không cứu được bằng phông này
    if(this.ok) return;
    const st=document.createElement('style');
    st.textContent='@font-face{font-family:"Twemoji Country Flags";unicode-range:U+1F1E6-1F1FF;src:url("fonts/TwemojiCountryFlags.woff2") format("woff2");font-display:swap}'
      + '.flg{font-family:"Twemoji Country Flags","Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif}';
    document.head.appendChild(st); document.documentElement.classList.add('flagfont');
  }
};
const flagSpan = (f, cls='') => `<span class="flg${cls?' '+cls:''}" role="img" aria-label="${f.vi}">${flagEmoji(f.c)}</span>`;

/* nhóm nước theo lớp: bé nhỏ chỉ các nước quen thuộc */
function flagPool(){ const L=levelNum(); const tMax = L<=1 ? 1 : L<=3 ? 2 : 3; return FLAGS.filter(f=>f.t<=tMax); }
function flagSay(f){
  const cap = f.cv ? tr(` Thủ đô là ${f.cv}.`, ` The capital is ${f.ce}.`) : '';
  return tr(`Đây là cờ ${f.vi}.${cap} ${f.vi} ở c${FLAG_CONT[f.k][0].slice(1)}.`, `This is the flag of ${f.en}.${cap} ${f.en} is in ${FLAG_CONT[f.k][1]}.`);
}
function flagPopup(f){
  zoomCard(`<div class="flagbig">${flagSpan(f)}</div><div class="word">${flagName(f)}</div>`
    + (f.cv ? `<div class="flagcap">🏛️ ${tr('Thủ đô','Capital')}: <b>${flagCap(f)}</b></div>` : '')
    + `<div class="flagcap">${FLAG_CONT[f.k][2]} ${contName(f.k)}</div>`, flagSay(f));
}

/* ---------- XEM CỜ: theo châu lục ---------- */
function learnFlags(area){
  FlagFont.ensure();
  area.classList.add('scroll', 'flagarea');
  const sub=el('div','tabs sub'), g=el('div','grid flaggrid');
  const show=k=>{
    [...sub.children].forEach(b=>b.classList.toggle('on', b.dataset.k===k));
    g.innerHTML='';
    const list = k==='fav' ? FLAGS.filter(f=>f.t===1) : FLAGS.filter(f=>f.k===k).sort((a,b)=>a.t-b.t || a.vi.localeCompare(b.vi,'vi'));
    list.forEach((f,i)=>{
      const b=el('button','cell flagcell', `${flagSpan(f)}<span class="pn">${flagName(f)}</span>`);
      b.style.animationDelay=Math.min(i*0.03, 0.6)+'s';
      b.onclick=()=>{ animateOnce(b,'tapjump'); flagPopup(f); };
      g.appendChild(b);
    });
    area.scrollTop=0;
  };
  const tabs=[['fav','⭐ '+tr('Quen thuộc','Favourites')], ...Object.keys(FLAG_CONT).map(k=>[k, FLAG_CONT[k][2]+' '+contName(k)])];
  tabs.forEach(([k,l])=>{ const b=el('button','tab',l); b.dataset.k=k; b.onclick=()=>{ sfx.tap(); show(k); }; sub.appendChild(b); });
  area.append(sub, g);
  show('fav');
}

/* ---------- ĐỐ CỜ ---------- */
function quizFlags(area){
  FlagFont.ensure();
  area.classList.add('flagarea');
  const L=levelNum();
  let cur=null;
  const modes = L<=1 ? ['flag'] : L<=3 ? ['flag','flag','name'] : ['flag','name','name','cap','cont','look'];
  quiz(area, {
    review:'flags',
    pickTarget(){
      const pool=flagPool(); let m=pick(modes), f=pick(pool);
      if(m==='cap' && !f.cv){ m='name'; }
      if(m==='look'){ const grp=pick(FLAG_LOOK); f=flagOf(pick(grp)); }
      return {m, c:f.c};
    },
    key: t => t.m+t.c,
    group: t => flagOf(t.c).k,
    label: t => flagName(flagOf(t.c)),
    emo: t => flagEmoji(t.c),
    get choiceClass(){ return cur && (cur.m==='flag' || cur.m==='look') ? 'choice flagc' : 'choice wide'; },
    options(t){
      cur=t; const f=flagOf(t.c), n = L<=0 ? 3 : 4, pool=flagPool();
      if(t.m==='cont') return shuffle([f.k, ...shuffle(Object.keys(FLAG_CONT).filter(k=>k!==f.k)).slice(0,n-1)]).map(k=>({k}));
      let others;
      if(t.m==='look'){ const grp=FLAG_LOOK.find(g=>g.includes(t.c)); others=shuffle(grp.filter(c=>c!==t.c)).map(flagOf); }
      else others=[];
      // cờ khác: ưu tiên cùng châu lục cho lớp lớn (khó hơn), bé nhỏ thì cờ thật khác nhau
      const rest=shuffle(pool.filter(x=>x.c!==t.c && !others.includes(x) && (t.m==='cap' ? !!x.cv : true)));
      rest.sort((a,b)=> L>=4 ? (b.k===f.k)-(a.k===f.k) : 0);
      others=others.concat(rest).slice(0,n-1);
      return shuffle([f, ...others]).map(x=>({c:x.c}));
    },
    same: (o,t) => t.m==='cont' ? o.k===flagOf(t.c).k : o.c===t.c,
    renderChoice(o, t){
      if(t.m==='cont') return `${FLAG_CONT[o.k][2]} ${contName(o.k)}`;
      const f=flagOf(o.c);
      if(t.m==='flag' || t.m==='look') return flagSpan(f);
      if(t.m==='cap') return flagCap(f);
      return flagName(f);
    },
    renderPrompt(box, t){
      const f=flagOf(t.c);
      if(t.m==='flag' || t.m==='look'){ box.append(el('div','hint','🗺️'), el('div','ask', tr(`Cờ <b>${f.vi}</b> là cờ nào?`, `Which is the flag of <b>${f.en}</b>?`))); return; }
      box.append(el('div','flagq', flagSpan(f)));
      box.append(el('div','ask', t.m==='name' ? tr('Đây là cờ nước nào?','Which country is this?') : t.m==='cap' ? tr(`Thủ đô của ${f.vi} là:`, `The capital of ${f.en} is:`) : tr(`${f.vi} ở châu lục nào?`, `Which continent is ${f.en} in?`)));
    },
    onRight(box, t){ const f=flagOf(t.c); box.innerHTML=''; box.append(el('div','flagq a-jelly', flagSpan(f)), el('div','ask', flagName(f) + (f.cv ? ` · 🏛️ ${flagCap(f)}` : ''))); },
    askText(t){
      const f=flagOf(t.c);
      if(t.m==='flag') return tr(`Bé tìm cờ ${f.vi} nhé!`, `Find the flag of ${f.en}!`);
      if(t.m==='look') return tr(`Các cờ này trông giống nhau. Bé tìm đúng cờ ${f.vi} nhé!`, `These flags look alike. Find the flag of ${f.en}!`);
      if(t.m==='name') return tr('Đây là cờ nước nào?','Which country is this flag from?');
      if(t.m==='cap') return tr(`Thủ đô của ${f.vi} là thành phố nào?`, `What is the capital of ${f.en}?`);
      return tr(`${f.vi} ở châu lục nào?`, `Which continent is ${f.en} in?`);
    },
    rightText: t => [praise(), flagSay(flagOf(t.c))],
    wrongText(o, t){
      if(t.m==='cont') return tr(`Chưa đúng. Bé thử lại nhé!`, `Not quite. Try again!`);
      const f=flagOf(o.c);
      return t.m==='cap' ? tr(`${f.cv} là thủ đô của ${f.vi}. Bé thử lại nhé!`, `${f.ce} is the capital of ${f.en}. Try again!`)
        : tr(`Đây là cờ ${f.vi}. Bé thử lại nhé!`, `That is the flag of ${f.en}. Try again!`);
    }
  });
}
/* ---------- TÔ CỜ (bản 96): nhìn cờ mẫu, chọn màu, chạm từng phần để tô – nhớ cờ và gọi tên màu ---------- */
const FPAL = {r:['#da251d','đỏ','red'], y:['#ffcd00','vàng','yellow'], b:['#1f4fa3','xanh dương','blue'], w:['#ffffff','trắng','white'], g:['#1e9e4a','xanh lá','green'], k:['#1d1d1d','đen','black'], o:['#ff8a00','cam','orange']};
const fStar = (cx, cy, R) => { const p=[]; for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, r=i%2 ? R*0.382 : R; p.push((cx+r*Math.cos(a)).toFixed(1)+','+(cy+r*Math.sin(a)).toFixed(1)); } return `<polygon points="${p.join(' ')}"/>`; };
const fR = (x,y,w,h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const fC = (cx,cy,r) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`;
const fH = cs => cs.map((c,i)=>[c, fR(0, i*200/cs.length, 300, 200/cs.length)]);   // sọc ngang
const fV = cs => cs.map((c,i)=>[c, fR(i*100, 0, 100, 200)]);                        // sọc dọc (3 sọc)
/* mỗi cờ: [mã, dễ (1) / khó (2), các phần [màu, hình…]] – phần cùng màu đặt riêng để bé chạm từng phần */
const PAINT_FLAGS = [
  ['VN',1,[['r',fR(0,0,300,200)],['y',fStar(150,100,62)]]],
  ['JP',1,[['w',fR(0,0,300,200)],['r',fC(150,100,58)]]],
  ['FR',1,fV(['b','w','r'])], ['IT',1,fV(['g','w','r'])], ['IE',1,fV(['g','w','o'])], ['BE',1,fV(['k','y','r'])], ['RO',1,fV(['b','y','r'])],
  ['DE',1,fH(['k','r','y'])], ['RU',1,fH(['w','b','r'])], ['NL',1,fH(['r','w','b'])], ['ID',1,fH(['r','w'])], ['UA',1,fH(['b','y'])],
  ['BD',1,[['g',fR(0,0,300,200)],['r',fC(135,100,60)]]], ['PW',1,[['b',fR(0,0,300,200)],['y',fC(130,100,56)]]],
  ['CO',1,[['y',fR(0,0,300,100)],['b',fR(0,100,300,50)],['r',fR(0,150,300,50)]]],
  ['TH',2,[['r',fR(0,0,300,34)],['w',fR(0,34,300,33)],['b',fR(0,67,300,66)],['w',fR(0,133,300,33)],['r',fR(0,166,300,34)]]],
  ['LA',2,[['r',fR(0,0,300,50)],['b',fR(0,50,300,100)],['r',fR(0,150,300,50)],['w',fC(150,100,40)]]],
  ['CN',2,[['r',fR(0,0,300,200)],['y',fStar(60,55,34)+fStar(118,22,11)+fStar(138,44,11)+fStar(138,74,11)+fStar(118,96,11)]]],
  ['NG',2,fV(['g','w','g'])], ['CI',2,fV(['o','w','g'])],
  ['HU',2,fH(['r','w','g'])], ['BG',2,fH(['w','g','r'])], ['LT',2,fH(['y','g','r'])], ['EE',2,fH(['b','k','w'])], ['AT',2,fH(['r','w','r'])],
  ['CH',2,[['r',fR(0,0,300,200)],['w',fR(125,40,50,120)+fR(90,75,120,50)]]],
  ['DK',2,[['r',fR(0,0,300,200)],['w',fR(90,0,32,200)+fR(0,84,300,32)]]],
  ['SE',2,[['b',fR(0,0,300,200)],['y',fR(90,0,34,200)+fR(0,83,300,34)]]],
  ['FI',2,[['w',fR(0,0,300,200)],['b',fR(90,0,34,200)+fR(0,83,300,34)]]]
];
function paintFlags(area){
  FlagFont.ensure();
  area.classList.add('flagarea', 'fpaint-area');
  const easy = levelNum()<=1, trk=area.__trk=Reward.tracker(area, 4);
  let deck=[], col=null;
  const top=el('div','fp-top'), board=el('div','fp-board'), pal=el('div','fp-pal');
  area.append(top, board, pal);
  Object.keys(FPAL).forEach(k=>{
    const b=el('button','fp-col'); b.style.background=FPAL[k][0]; b.dataset.k=k; b.setAttribute('aria-label', FPAL[k][1]);
    b.onclick=()=>{ col=k; [...pal.children].forEach(x=>x.classList.toggle('on', x===b)); sfx.tap(); say(tr(`Màu ${FPAL[k][1]}`, FPAL[k][2])); };
    pal.appendChild(b);
  });
  function round(){
    if(!deck.length) deck=shuffle(PAINT_FLAGS.filter(f=>!easy || f[1]===1));
    const [code,,parts]=deck.pop(), f=flagOf(code); let left=parts.length, miss=0;
    top.innerHTML=''; top.append(el('div','fp-ref', flagSpan(f)), el('div','ask', tr(`Bé tô cờ <b>${f.vi}</b> nhé!`, `Colour the flag of <b>${f.en}</b>!`)));
    board.innerHTML=`<svg viewBox="0 0 300 200" class="fp-svg"><defs><pattern id="fpdots" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#eef0f6"/><circle cx="6" cy="6" r="1.8" fill="#c3c8d6"/></pattern></defs>${parts.map((p,i)=>`<g class="fp-part" data-i="${i}" fill="url(#fpdots)">${p[1]}</g>`).join('')}<rect x="1" y="1" width="298" height="198" fill="none" stroke="#9aa3b5" stroke-width="2" rx="4"/></svg>`;
    board.querySelectorAll('.fp-part').forEach(g=>{
      g.addEventListener('click', ()=>{
        if(g.classList.contains('done')) return;
        const want=parts[+g.dataset.i][0];
        if(!col){ animateOnce(pal,'pulse1'); say(tr('Bé chọn một màu ở dưới trước nhé!','Pick a colour below first!')); return; }
        if(col!==want){
          miss++; g.classList.remove('fp-bad'); void g.getBoundingClientRect(); g.classList.add('fp-bad'); sfx.tap();
          say(miss>=2 ? tr(`Nhìn cờ mẫu nhé: phần này màu ${FPAL[want][1]}.`, `Look at the picture: this part is ${FPAL[want][2]}.`) : tr('Chưa đúng màu, bé nhìn cờ mẫu nhé!','Not that colour – look at the picture!'));
          if(miss>=2){ const pb=pal.querySelector(`[data-k="${want}"]`); pb && animateOnce(pb,'pulse1'); }
          return;
        }
        g.setAttribute('fill', FPAL[want][0]); g.classList.add('done'); sfx.pop(); tone(520+(parts.length-left)*60, 0.1, 'triangle');
        if(--left===0){
          addStar(); sfx.win(); burstAt(board, 24); track(true, 'paint'+code, flagName(f), flagEmoji(code));
          afterSay([praise(), flagSay(f)], ()=>later(()=>trk.step(round), 500));
        }
      });
    });
    later(()=>say(tr(`Bé tô cờ ${f.vi} nhé! Chọn màu rồi chạm vào cờ.`, `Colour the flag of ${f.en}! Pick a colour, then tap the flag.`)), 300);
  }
  round();
}
GAMES.flags = {ic:'🚩', vi:'Cờ các nước', en:'World flags', bg:'#5c9bd5',
  start:s=>tabbed(s,[[tr('🗺️ Xem cờ','🗺️ Flags'), learnFlags],[tr('🖍️ Tô cờ','🖍️ Colour'), paintFlags],[tr('🎯 Đố cờ','🎯 Quiz'), quizFlags]])};
