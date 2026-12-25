'use strict';
/* =========================================================
   🍂 GIAO DIỆN THEO MÙA (bản 215, GD1) – kế hoạch docs/superpowers/plans/2026-12-18-giao-dien-theo-mua.md
   - 6 dịp: Tết (14 ngày trước → 7 ngày sau mùng 1), Trung thu (10 ngày trước → 2 ngày sau rằm tháng 8), xuân (2–4), hè (5–8), thu (9–11), đông / Giáng sinh (12 → trước Tết).
   - Ngày Tết và Trung thu: bảng dương lịch 2026–2035 (không cần thư viện âm lịch).
   - CHỈ đổi màu nền (--bg1/2/3, có cặp tối) và đồ trang trí ở mép màn chính. Không bao giờ đổi vị trí ô trò.
   - Trang trí: dải nhỏ ở mép dưới (không nhận chạm) + 1 món ở góc dưới phải, chạm thì đọc tên Việt + Anh.
   - Tối đa 1 vật động chậm (tuyết thưa, lá rơi, đèn lồng đung đưa); tắt khi máy bật giảm chuyển động. Không popup báo mùa mới.
   - Bố mẹ tắt: settings.seasonDeco=false (màu nền vẫn theo mùa nhẹ). Giả ngày khi thử: Season.at=new Date(…).
   ========================================================= */
const Season = {
  at:null,   // test: ngày giả
  TET:{2026:'02-17',2027:'02-06',2028:'01-26',2029:'02-13',2030:'02-03',2031:'01-23',2032:'02-11',2033:'01-31',2034:'02-19',2035:'02-08'},
  MID:{2026:'09-25',2027:'09-15',2028:'10-03',2029:'09-22',2030:'09-12',2031:'10-01',2032:'09-19',2033:'09-08',2034:'09-27',2035:'09-16'},
  /* GD2b: âm lịch Việt Nam (thuật toán Hồ Ngọc Đức, múi giờ +7) – đổi ngày âm sang dương cho Tết, Trung thu, sinh nhật âm lịch.
     Bảng TET/MID ở trên chỉ còn làm dữ liệu đối chiếu trong test lunar-cal */
  Lunar:{
    jd(d, m, y){ const a=Math.floor((14-m)/12), yy=y+4800-a, mm=m+12*a-3; let j=d+Math.floor((153*mm+2)/5)+365*yy+Math.floor(yy/4)-Math.floor(yy/100)+Math.floor(yy/400)-32045; if(j<2299161) j=d+Math.floor((153*mm+2)/5)+365*yy+Math.floor(yy/4)-32083; return j; },
    date(j){ let a, b, c; if(j>2299160){ a=j+32044; b=Math.floor((4*a+3)/146097); c=a-Math.floor(b*146097/4); } else { b=0; c=j+32082; }
      const d=Math.floor((4*c+3)/1461), e=c-Math.floor(1461*d/4), m=Math.floor((5*e+2)/153); return [e-Math.floor((153*m+2)/5)+1, m+3-12*Math.floor(m/10), b*100+d-4800+Math.floor(m/10)]; },
    newMoon(k){ const T=k/1236.85, T2=T*T, T3=T2*T, dr=Math.PI/180; let J=2415020.75933+29.53058868*k+0.0001178*T2-0.000000155*T3; J+=0.00033*Math.sin((166.56+132.87*T-0.009173*T2)*dr);
      const M=359.2242+29.10535608*k-0.0000333*T2-0.00000347*T3, Mpr=306.0253+385.81691806*k+0.0107306*T2+0.00001236*T3, F=21.2964+390.67050646*k-0.0016528*T2-0.00000239*T3;
      let C1=(0.1734-0.000393*T)*Math.sin(M*dr)+0.0021*Math.sin(2*dr*M)-0.4068*Math.sin(Mpr*dr)+0.0161*Math.sin(dr*2*Mpr)-0.0004*Math.sin(dr*3*Mpr)+0.0104*Math.sin(dr*2*F)-0.0051*Math.sin(dr*(M+Mpr))-0.0074*Math.sin(dr*(M-Mpr))+0.0004*Math.sin(dr*(2*F+M))-0.0004*Math.sin(dr*(2*F-M))-0.0006*Math.sin(dr*(2*F+Mpr))+0.0010*Math.sin(dr*(2*F-Mpr))+0.0005*Math.sin(dr*(2*Mpr+M));
      const dt=T<-11 ? 0.001+0.000839*T+0.0002261*T2-0.00000845*T3-0.000000081*T*T3 : -0.000278+0.000265*T+0.000262*T2; return J+C1-dt; },
    sunLong(jdn){ const T=(jdn-2451545.0)/36525, T2=T*T, dr=Math.PI/180, M=357.52910+35999.05030*T-0.0001559*T2-0.00000048*T*T2, L0=280.46645+36000.76983*T+0.0003032*T2;
      let DL=(1.914600-0.004817*T-0.000014*T2)*Math.sin(dr*M)+(0.019993-0.000101*T)*Math.sin(dr*2*M)+0.000290*Math.sin(dr*3*M), L=(L0+DL)*dr; L-=Math.PI*2*Math.floor(L/(Math.PI*2)); return L; },
    nm(k, tz=7){ return Math.floor(this.newMoon(k)+0.5+tz/24); },
    sl(j, tz=7){ return Math.floor(this.sunLong(j-0.5-tz/24)/Math.PI*6); },
    m11(y, tz=7){ const off=this.jd(31, 12, y)-2415021, k=Math.floor(off/29.530588853); let n=this.nm(k, tz); if(this.sl(n, tz)>=9) n=this.nm(k-1, tz); return n; },
    leapOff(a11, tz=7){ const k=Math.floor((a11-2415021.076998695)/29.530588853+0.5); let last=0, i=1, arc=this.sl(this.nm(k+i, tz), tz); do{ last=arc; i++; arc=this.sl(this.nm(k+i, tz), tz); } while(arc!==last && i<14); return i-1; },
    /* âm (ngày, tháng, năm âm, nhuận?) → [ngày, tháng, năm] dương; null nếu không có ngày đó */
    toSolar(ld, lm, ly, leap=0, tz=7){ let a11, b11; if(lm<11){ a11=this.m11(ly-1, tz); b11=this.m11(ly, tz); } else { a11=this.m11(ly, tz); b11=this.m11(ly+1, tz); }
      const k=Math.floor(0.5+(a11-2415021.076998695)/29.530588853); let off=lm-11; if(off<0) off+=12;
      if(b11-a11>365){ const lo=this.leapOff(a11, tz); let lpm=lo-2; if(lpm<0) lpm+=12; if(leap && lm!==lpm) return null; else if(leap || off>=lo) off+=1; }
      return this.date(this.nm(k+off, tz)+ld-1); },
    /* số ngày của tháng âm (29 hoặc 30) */
    len(lm, ly, tz=7){ const a=this.toSolar(1, lm, ly, 0, tz), b=lm===12 ? this.toSolar(1, 1, ly+1, 0, tz) : this.toSolar(1, lm+1, ly, 0, tz); if(!a || !b) return 30;
      let n=this.jd(b[0], b[1], b[2])-this.jd(a[0], a[1], a[2]); if(n>30) n-=29; return n; }   // tháng sau là tháng nhuận thì toSolar(1, lm+1) vẫn là tháng thường – trừ đi
  },
  /* ngày dương (Date 12h trưa) của ngày âm d/m trong năm âm ly; ngày 30 thiếu thì 29; tháng nhuận dùng tháng thường */
  lunarDay(d, m, ly){ const L=this.Lunar, dd=Math.min(d, L.len(m, ly)), r=L.toSolar(dd, m, ly, 0); return r ? new Date(r[2], r[1]-1, r[0], 12) : null; },
  tetOf(y){ return this.lunarDay(1, 1, y); },
  midOf(y){ return this.lunarDay(15, 8, y); },
  day(y, md){ const [m,d]=md.split('-').map(Number); return new Date(y, m-1, d, 12); },
  /* GD2 (bản 224): mọi tuỳ chọn lưu theo bé (KID_KEYS): look, seasonDeco, bday. Chưa đặt thì lấy giá trị chung cũ của máy */
  on(){ const v=store.get('seasonDeco', null); return v==null ? settings.seasonDeco!==false : !!v; },
  LOOKS:{auto:null, flower:'spring', sea:'summer', forest:'forest', candy:'candy'},
  look(){ const v=store.get('look', 'auto'); return v in this.LOOKS ? v : 'auto'; },
  bday(){ const b=store.get('bday', null); return b && +b.d>=1 && +b.d<=31 && +b.m>=1 && +b.m<=12 ? {cal:b.cal==='lunar' ? 'lunar' : 'solar', d:+b.d, m:+b.m} : null; },
  /* ngày dương của sinh nhật bé trong năm dương y (âm lịch: năm âm y, hoặc y-1 nếu tháng 11–12 âm rơi sang tháng 1–2 dương) */
  bdayIn(y, b=this.bday()){ if(!b) return null; if(b.cal==='solar') return new Date(y, b.m-1, Math.min(b.d, new Date(y, b.m, 0).getDate()), 12);
    for(const ly of [y, y-1]){ const x=this.lunarDay(b.d, b.m, ly); if(x && x.getFullYear()===y) return x; } return null; },
  /* dịp đặc biệt hôm nay theo thứ tự ưu tiên: sinh nhật > Tết > Trung thu > Giáng sinh > 1/6 > khai giảng */
  occasion(d=this.at||new Date()){
    const y=d.getFullYear(), t=new Date(y, d.getMonth(), d.getDate(), 12), D=864e5, md=(d.getMonth()+1)*100+d.getDate();
    const bd=this.bdayIn(y); if(bd && Math.abs(bd-t)<D/2) return 'bday';
    const near=(f, a, b)=>[y-1, y, y+1].some(yy=>{ const x=f.call(this, yy); return x && t>=x-a*D && t<=+x+b*D; });
    if(near(this.tetOf, 14, 7)) return 'tet';
    if(near(this.midOf, 10, 2)) return 'mid';
    if(md>=1220 && md<=1226) return 'xmas';
    if(md>=529 && md<=602) return 'kids';
    if(md>=901 && md<=907) return 'school';
    return null;
  },
  /* mùa (khi không có dịp, diện mạo tự động) */
  base(d=this.at||new Date()){
    const y=d.getFullYear(), t=new Date(y, d.getMonth(), d.getDate(), 12), m=d.getMonth()+1;
    if(m===12 || m===1) return 'winter';
    if(m===2){ const k=this.tetOf(y); return k && t<k ? 'winter' : 'spring'; }   // tháng 2 trước Tết vẫn là đông
    return m<=4 ? 'spring' : m<=8 ? 'summer' : 'autumn';
  },
  /* khoá đang hiện: dịp đặc biệt (cả khi bé chọn diện mạo riêng) → diện mạo bé chọn → mùa */
  of(d=this.at||new Date()){ const o=this.occasion(d); if(o) return o; const L=this.LOOKS[this.look()]; return L || this.base(d); },
  /* món chạm được ở góc: [tiếng Việt, tiếng Anh, svg] ; dải mép: svg nhỏ lặp lại ; mover: lớp động (≤ 1) */
  ITEM:{
    tet:['Hoa mai','apricot blossom', `<svg viewBox="0 0 64 64"><g transform="translate(32 32) scale(.74) translate(-32 -32)"><path d="M8 58 C20 44 30 36 54 10" stroke="#8a5a3c" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M28 40 L40 44" stroke="#8a5a3c" stroke-width="3" stroke-linecap="round"/>${[[20,46],[34,30],[48,16],[42,44]].map(([x,y])=>`<g transform="translate(${x} ${y})">${[0,72,144,216,288].map(a=>`<ellipse rx="4.2" ry="6" cy="-5.5" fill="#ffd34d" transform="rotate(${a})"/>`).join('')}<circle r="2.6" fill="#e8892c"/></g>`).join('')}</g></svg>`],
    spring:['Con bướm','butterfly', `<svg viewBox="0 0 64 64"><ellipse cx="22" cy="26" rx="13" ry="11" fill="#f6a6c8"/><ellipse cx="42" cy="26" rx="13" ry="11" fill="#f6a6c8"/><ellipse cx="24" cy="42" rx="9" ry="8" fill="#b7a6f2"/><ellipse cx="40" cy="42" rx="9" ry="8" fill="#b7a6f2"/><rect x="30" y="20" width="4" height="30" rx="2" fill="#6b4b3a"/><path d="M31 20 Q26 10 22 9 M33 20 Q38 10 42 9" stroke="#6b4b3a" stroke-width="2" fill="none"/></svg>`],
    summer:['Vỏ sò','seashell', `<svg viewBox="0 0 64 64"><path d="M32 54 L10 26 Q32 2 54 26 Z" fill="#ffc9a8" stroke="#d98a6a" stroke-width="3" stroke-linejoin="round"/>${[18,25,32,39,46].map(x=>`<path d="M32 54 L${x} ${x===32?10:x<32?20:20}" stroke="#d98a6a" stroke-width="2"/>`).join('')}<rect x="26" y="52" width="12" height="6" rx="3" fill="#d98a6a"/></svg>`],
    mid:['Đèn ông sao','star lantern', `<svg viewBox="0 0 64 64"><line x1="32" y1="2" x2="32" y2="12" stroke="#8a5a3c" stroke-width="2"/><path d="M32 12 L38 26 L54 27 L42 37 L46 53 L32 44 L18 53 L22 37 L10 27 L26 26 Z" fill="#ff8a65" stroke="#d84315" stroke-width="2.5" stroke-linejoin="round"/><circle cx="32" cy="33" r="5" fill="#ffe082"/></svg>`],
    autumn:['Chiếc lá','leaf', `<svg viewBox="0 0 64 64"><path d="M32 6 C50 16 54 38 32 58 C10 38 14 16 32 6 Z" fill="#f2a65a" stroke="#c46a2b" stroke-width="3"/><path d="M32 12 L32 60 M32 26 L22 20 M32 34 L42 26 M32 42 L22 36" stroke="#c46a2b" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>`],
    xmas:['Chiếc tất Giáng sinh','Christmas stocking', `<svg viewBox="0 0 64 64"><path d="M22 6 h20 v26 l10 10 a8 8 0 0 1 -12 12 l-18 -16 z" fill="#ef6f6c" stroke="#c94a48" stroke-width="2.5" stroke-linejoin="round"/><rect x="18" y="4" width="28" height="10" rx="4" fill="#fff"/><circle cx="30" cy="30" r="3" fill="#ffd66b"/></svg>`],
    kids:['Bóng bay','balloon', `<svg viewBox="0 0 64 64"><path d="M30 40 Q26 50 32 60" stroke="#b9a58f" stroke-width="1.8" fill="none"/><path d="M34 40 Q40 50 36 60" stroke="#b9a58f" stroke-width="1.8" fill="none"/><ellipse cx="24" cy="22" rx="13" ry="16" fill="#ff9e9e"/><ellipse cx="42" cy="24" rx="12" ry="15" fill="#9fd3ff"/><ellipse cx="20" cy="17" rx="3" ry="5" fill="#fff" opacity=".6"/></svg>`],
    school:['Cặp sách','school bag', `<svg viewBox="0 0 64 64"><path d="M22 14 q10 -10 20 0" stroke="#7a5a3c" stroke-width="4" fill="none"/><rect x="12" y="14" width="40" height="42" rx="9" fill="#6fa8dc" stroke="#3f78ac" stroke-width="2.5"/><rect x="18" y="32" width="28" height="16" rx="4" fill="#9fc8ee"/><rect x="29" y="30" width="6" height="6" rx="1.5" fill="#ffd66b"/></svg>`],
    bday:['Bánh sinh nhật','birthday cake', `<svg viewBox="0 0 64 64"><rect x="10" y="32" width="44" height="22" rx="5" fill="#ffc6d9" stroke="#e58fb0" stroke-width="2.5"/><path d="M10 40 q5 5 11 0 t11 0 t11 0 t11 0" stroke="#fff" stroke-width="3" fill="none"/><rect x="24" y="20" width="4" height="12" rx="1.5" fill="#9fd3ff"/><rect x="36" y="20" width="4" height="12" rx="1.5" fill="#ffd66b"/><path d="M26 12 q3 4 0 8 q-3 -4 0 -8 M38 12 q3 4 0 8 q-3 -4 0 -8" fill="#ffab40"/></svg>`],
    forest:['Quả thông','pine cone', `<svg viewBox="0 0 64 64"><path d="M32 6 v8" stroke="#6b4b3a" stroke-width="3"/><ellipse cx="32" cy="36" rx="16" ry="22" fill="#b07a4f"/>${[18,26,34,42,50].map((y,i)=>`<path d="M${20+i%2*2} ${y} q12 6 24 0" stroke="#7a4f2c" stroke-width="2.5" fill="none"/>`).join('')}</svg>`],
    candy:['Kẹo mút','lollipop', `<svg viewBox="0 0 64 64"><rect x="30" y="34" width="4" height="26" rx="2" fill="#e8d7c3"/><circle cx="32" cy="24" r="16" fill="#ffb3d1"/><path d="M32 24 m-10 0 a10 10 0 1 0 10 -10 a6 6 0 1 1 -6 6" stroke="#fff" stroke-width="3.5" fill="none"/></svg>`],
    winter:['Cây thông','Christmas tree', `<svg viewBox="0 0 64 64"><path d="M32 4 L48 26 L40 26 L54 44 L10 44 L24 26 L16 26 Z" fill="#6fbf8e" stroke="#3f8f62" stroke-width="2.5" stroke-linejoin="round"/><rect x="28" y="44" width="8" height="12" rx="2" fill="#a0694a"/><circle cx="28" cy="22" r="2.6" fill="#ff8a80"/><circle cx="38" cy="34" r="2.6" fill="#ffd54f"/><circle cx="24" cy="38" r="2.6" fill="#80d8ff"/><path d="M32 0 l2 4 4 .5 -3 3 .8 4 -3.8 -2 -3.8 2 .8 -4 -3 -3 4 -.5z" fill="#ffd54f"/></svg>`]
  },
  EDGE:{
    tet:'<circle cx="10" cy="14" r="5" fill="#ffd34d"/><rect x="24" y="6" width="10" height="14" rx="2" fill="#ef6f6c"/><circle cx="44" cy="12" r="4" fill="#f7b3c2"/>',
    spring:'<circle cx="8" cy="14" r="4" fill="#f6a6c8"/><circle cx="26" cy="10" r="3.5" fill="#fff2a8"/><path d="M40 18 q4 -10 8 0" stroke="#7cc58a" stroke-width="3" fill="none"/>',
    summer:'<path d="M0 16 q6 -8 12 0 t12 0 t12 0 t12 0" stroke="#7fc8f8" stroke-width="3.5" fill="none"/>',
    mid:'<circle cx="12" cy="12" r="5" fill="#ffcc80"/><path d="M34 6 l3 6 6 .6 -4.6 4 1.4 6 -5.8 -3.2 -5.8 3.2 1.4 -6 -4.6 -4 6 -.6z" fill="#ff8a65"/>',
    autumn:'<ellipse cx="10" cy="13" rx="5" ry="3.5" fill="#f2a65a" transform="rotate(-25 10 13)"/><ellipse cx="32" cy="11" rx="5" ry="3.5" fill="#d9844a" transform="rotate(30 32 11)"/>',
    xmas:'<path d="M8 4 h8 v8 l4 4 a3 3 0 0 1 -5 4 l-7 -7 z" fill="#ef6f6c"/><circle cx="36" cy="12" r="4" fill="#9fd3ff"/>',
    kids:'<path d="M2 4 L12 4 L7 16 Z" fill="#ff9e9e"/><path d="M18 4 L28 4 L23 16 Z" fill="#9fd3ff"/><path d="M34 4 L44 4 L39 16 Z" fill="#ffd66b"/>',
    school:'<rect x="4" y="6" width="12" height="12" rx="2" fill="#6fa8dc"/><path d="M26 18 L38 6 L42 10 L30 22 Z" fill="#ffd66b"/>',
    bday:'<circle cx="10" cy="12" r="5" fill="#ffb3d1"/><circle cx="26" cy="10" r="4" fill="#9fd3ff"/><circle cx="40" cy="13" r="4.5" fill="#ffd66b"/>',
    forest:'<path d="M10 4 L18 18 L2 18 Z" fill="#6fbf8e"/><path d="M34 6 L41 18 L27 18 Z" fill="#4f9a6a"/>',
    candy:'<circle cx="10" cy="12" r="5" fill="#ffb3d1"/><rect x="24" y="8" width="14" height="8" rx="4" fill="#c9b3ff"/>',
    winter:'<g stroke="#9cc9ee" stroke-width="2" stroke-linecap="round"><path d="M12 6 v14 M5 13 h14 M7 8 l10 10 M17 8 l-10 10"/></g><circle cx="36" cy="14" r="3" fill="#e3f1ff"/>'
  },
  MOVER:{ winter:'snow', xmas:'snow', autumn:'leaf', mid:'sway' },
  /* bản 216 (GD1b): dây trang trí ôm thanh trên, vẽ SVG theo đúng bề ngang (vẽ lại khi đổi cỡ), cao 56 px, không nhận chạm */
  garland(s, W, skip){
    const H=64, out=[], ok=x=>!(skip||[]).some(([a,b])=>x>a && x<b), okT=x=>!(skip||[]).some(z=>z.title && x>z[0] && x<z[1]); /* bản 217: không treo gì trước tên app (hộp chữ + 16 px mỗi bên) */ const n=Math.max(3, Math.round(W/170)), step=W/n;
    const rope=(col, sag=16, wid=3)=>{ let d=`M0 10`; for(let i=0;i<n;i++){ const a=i*step, b=a+step; d+=` Q${a+step/2} ${10+sag} ${b} 10`; } return `<path d="${d}" stroke="${col}" stroke-width="${wid}" fill="none" stroke-linecap="round"/>`; };
    const mids=[]; for(let i=0;i<n;i++) mids.push(i*step+step/2);
    /* chỗ treo: các khoảng trống thật giữa nút / tên app (không nấp sau nút, không đè chữ), cách nhau ≥ 84 px */
    const free=[]; for(let x=24;x<W-20;x+=12){ if(ok(x) && ok(x-18) && ok(x+18) && (!free.length || x-free[free.length-1]>=84)) free.push(x); }
    const hang=(x, len, body)=>!ok(x) ? '' : `<line x1="${x}" y1="${20}" x2="${x}" y2="${20+len}" stroke="#b9a58f" stroke-width="1.5"/><g transform="translate(${x} ${20+len}) scale(1.45)">${body}</g>`;
    const flower=(x,y,r,c, all)=>!(all ? ok(x) : okT(x)) ? '' : `<g transform="translate(${x} ${y})">${[0,72,144,216,288].map(a=>`<ellipse rx="${r*.55}" ry="${r}" cy="${-r*.85}" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="${r*.45}" fill="#e8892c"/></g>`;
    if(s==='winter'){
      out.push(rope('#5fae7c', 20, 12), rope('#8fd0a4', 20, 4));
      free.forEach((x, i)=>{ const c=['#ff9e9e','#9fd3ff','#ffd66b','#c9b3ff'][i%4];
        out.push(i%3===2 ? hang(x, 10, `<g stroke="#a9cdef" stroke-width="2.4" stroke-linecap="round"><path d="M0 -9 v18 M-9 0 h18 M-6 -6 l12 12 M6 -6 l-12 12"/></g>`)
          : hang(x, 8, `<rect x="-3" y="-2" width="6" height="5" rx="1" fill="#d8c08a"/><circle cy="9" r="9" fill="${c}"/><circle cx="-3" cy="6" r="2.6" fill="#fff" opacity=".7"/>`)); }); }
    else if(s==='tet'){
      const bw=Math.min(W*.34, 360); let br=`<path d="M0 4 C${bw*.3} 10 ${bw*.6} 30 ${bw} 22" stroke="#8a5a3c" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M${bw*.45} 18 C${bw*.5} 32 ${bw*.58} 40 ${bw*.66} 44" stroke="#8a5a3c" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      for(let i=0;i<9;i++){ const t=(i+.5)/9, x=bw*t, y=4+28*t*t*(1.2-t)+(i%2?-6:6); br+=flower(x, y+6, 6.5, '#ffd34d'); }
      out.push(br);
      const lan=(x, len)=>hang(x, len, `<rect x="-6" y="-2" width="12" height="4" rx="1.5" fill="#e0b84f"/><ellipse cy="14" rx="15" ry="13" fill="#f47f7f"/><path d="M-15 14 h30" stroke="#e86464" stroke-width="1.5"/><rect x="-6" y="25" width="12" height="4" rx="1.5" fill="#e0b84f"/><path d="M0 29 v9 M-3 29 v7 M3 29 v7" stroke="#e0b84f" stroke-width="1.6"/>`);
      const LX=free.filter(x=>x>W*.5).slice(-2); out.push(`<line x1="${W*.55}" y1="6" x2="${W}" y2="6" stroke="#e0b84f" stroke-width="2"/>`, ...LX.map((x,i)=>lan(x, i ? 10 : 2).replace('y1="20"','y1="6"'))); }
    else if(s==='mid'){
      out.push(rope('#c9a46b', 14, 2.5));
      free.forEach((x, i)=>{ const c=['#ffab76','#ffd66b','#f79ec2'][i%3]; out.push(hang(x, 6, `<path d="M0 0 L5 10 L16 11 L8 18 L10 29 L0 23 L-10 29 L-8 18 L-16 11 L-5 10 Z" fill="${c}" stroke="#e08a52" stroke-width="1.6" stroke-linejoin="round"/><circle cy="16" r="3.5" fill="#fff6c8"/>`)); }); }
    else if(s==='spring'){
      out.push(rope('#8cc79a', 14, 3));
      for(let i=0;i<n*2;i++){ const x=(i+.5)*step/2, y=6+14*Math.sin(Math.PI*(((i+.5)%2)/2))*0+((i%2)?13:9); out.push(flower(x, y, 6, ['#f6a6c8','#fff0a0','#c9b3ff'][i%3])); } }
    else if(s==='summer'){
      out.push(rope('#7fb6d8', 10, 2.5));
      for(let i=0;i<n*3;i++){ const x=(i+.5)*step/3, c=['#7fc8f8','#ffd66b','#8fe0c8','#ff9e9e'][i%4], y0=6+10*Math.sin(Math.PI*((x%step)/step))*0.9;
        if(ok(x)) out.push(`<path d="M${x-11} ${y0} L${x+11} ${y0} L${x} ${y0+24} Z" fill="${c}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/>`); } }
    else if(s==='xmas'){   // GD2b: dây thông + tất đỏ + mũ ông già Noel nhỏ
      out.push(rope('#5fae7c', 20, 12), rope('#8fd0a4', 20, 4));
      free.forEach((x, i)=>{ out.push(i%2 ? hang(x, 6, `<path d="M-6 0 h12 v14 l6 6 a4 4 0 0 1 -7 5 l-11 -10 z" fill="#ef6f6c"/><rect x="-8" y="-2" width="16" height="5" rx="2" fill="#fff"/>`)
        : hang(x, 6, `<path d="M-10 14 Q0 -6 10 14 Z" fill="#ef6f6c"/><rect x="-12" y="12" width="24" height="5" rx="2.5" fill="#fff"/><circle cx="1" cy="-2" r="3.5" fill="#fff"/>`)); }); }
    else if(s==='kids' || s==='bday'){   // GD2b: cờ dây nhiều màu + bóng bay pastel
      out.push(rope('#c9a46b', 12, 2));
      for(let i=0;i<n*3;i++){ const x=(i+.5)*step/3, c=['#ff9e9e','#9fd3ff','#ffd66b','#a8e6b8','#c9b3ff'][i%5]; if(ok(x)) out.push(`<path d="M${x-10} 12 L${x+10} 12 L${x} 32 Z" fill="${c}"/>`); }
      free.filter((x, i)=>i%2===0).forEach((x, i)=>out.push(hang(x, 14, `<ellipse cy="10" rx="10" ry="12" fill="${['#ffb3d1','#9fd3ff','#ffd66b'][i%3]}"/><path d="M-2 22 l4 0 l-2 3z" fill="#b9a58f"/>`))); }
    else if(s==='school'){   // GD2b: cờ đỏ sao vàng nhỏ + bút chì
      out.push(rope('#b9a58f', 12, 2));
      free.forEach((x, i)=>out.push(i%2 ? hang(x, 4, `<rect x="-11" y="0" width="22" height="15" fill="#e05a4e"/><path d="M0 3 l1.6 3.4 3.7 .3 -2.8 2.4 .9 3.6 -3.4 -2 -3.4 2 .9 -3.6 -2.8 -2.4 3.7 -.3z" fill="#ffd34d"/>`)
        : hang(x, 4, `<rect x="-4" y="0" width="8" height="22" fill="#ffd66b"/><path d="M-4 22 L4 22 L0 30 Z" fill="#f2c9a0"/><rect x="-4" y="-2" width="8" height="4" fill="#ff9e9e"/>`))); }
    else if(s==='forest'){
      out.push(rope('#4f9a6a', 16, 6));
      free.forEach((x, i)=>out.push(hang(x, 6, `<ellipse cy="10" rx="7" ry="10" fill="#b07a4f"/><path d="M-5 6 q5 3 10 0 M-6 12 q6 3 12 0" stroke="#7a4f2c" stroke-width="1.6" fill="none"/>`))); }
    else if(s==='candy'){
      out.push(rope('#f6b8d0', 14, 3));
      free.forEach((x, i)=>out.push(hang(x, 6, i%2 ? `<circle cy="10" r="9" fill="#ffb3d1"/><path d="M-5 10 a5 5 0 1 0 5 -5" stroke="#fff" stroke-width="2.4" fill="none"/>` : `<rect x="-10" y="4" width="20" height="11" rx="5.5" fill="#c9b3ff"/><path d="M-10 9 l-6 -5 v10z M10 9 l6 -5 v10z" fill="#c9b3ff"/>`))); }
    else if(s==='autumn'){
      const T0=(skip||[]).find(z=>z.title), bx=Math.max(W*.62, T0 ? T0[1]+10 : 0); out.push(`<path d="M${W} 4 C${W-(W-bx)*.4} 12 ${W-(W-bx)*.7} 26 ${bx} 20" stroke="#8a5a3c" stroke-width="4" fill="none" stroke-linecap="round"/>`);
      for(let i=0;i<10;i++){ const t=(i+.5)/10, x=W-(W-bx)*t, y=4+20*t+(i%2?-7:7), c=['#f2a65a','#f7c86a','#e88a5a'][i%3];
        out.push(`<g transform="translate(${x} ${y+8}) rotate(${i%2?35:-35})"><path d="M0 -11 C8 -6 8 6 0 11 C-8 6 -8 -6 0 -11Z" fill="${c}"/><path d="M0 -11 V11" stroke="#c46a2b" stroke-width="1.3"/></g>`); } }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${out.join('')}</svg>`;
  },
  fit(){ const it=document.querySelector('#seasonDeco .sditem'), home=document.getElementById('home'); if(!it || !home || home.hidden) return;
    it.hidden=false; const R=it.getBoundingClientRect();
    it.hidden=[...home.querySelectorAll('button, .map-hit')].some(b=>{ if(b===it || b.closest('.bar')) return false; const q=b.getBoundingClientRect(); return q.width && q.left<R.right-2 && q.right>R.left+2 && q.top<R.bottom-2 && q.bottom>R.top+2; }); },
  top(){ const bar=document.querySelector('#home > .bar'); if(!bar) return; let g=bar.querySelector('.sdtop'); if(g) g.remove();
    if(!this.on()) return;
    const W=Math.round(bar.clientWidth||innerWidth); if(!W) return;
    /* vùng không treo: mọi nút / tên app trên thanh (+16 px mỗi bên) và món góc nếu nằm trên thanh */
    const br=bar.getBoundingClientRect(), skip=[];
    for(const c of [...bar.children, document.querySelector('#seasonDeco .sditem')]){ if(!c || c.classList.contains('sdtop') || c.hidden) continue; let q=c.getBoundingClientRect();
      if(c.id==='homeTitle'){ const r=document.createRange(); r.selectNodeContents(c); q=r.getBoundingClientRect(); }   // h1 giãn hết thanh: đo phần chữ thật if(!q.width || q.top>br.top+70) continue;
      const z=[q.left-br.left-16, q.right-br.left+16]; if(c.id==='homeTitle') z.title=1; skip.push(z); }
    g=el('div','sdtop', this.garland(this.cur||this.of(), W, skip)); g.dataset.w=W; bar.prepend(g);
    if((this.cur||this.of())==='mid'){ const m=el('div','sdmoon'); g.appendChild(m); } },
  cur:null,
  apply(){ const R=document.documentElement, s=this.of(); R.dataset.season=s; this.cur=s; this.deco(); this.greet(); return s; },
  /* GD2b: gấu chúc đúng MỘT lần bằng bong bóng (không popup): sinh nhật bé (mỗi năm), khai giảng (mỗi năm) */
  greet(){ if(!this.on() || this.greeted) return; const s=this.cur, y=(this.at||new Date()).getFullYear(); if(s!=='bday' && s!=='school') return;
    const k=s==='bday' ? 'bdayGreet' : 'schoolGreet'; if(+store.get(k, 0)===y) return; this.greeted=true;
    setTimeout(()=>{ const home=document.getElementById('home'); if(!home || home.hidden || typeof Mascot!=='object') { this.greeted=false; return; } store.set(k, y);
      const nm=(settings.callName && settings.callName!=='con') ? settings.callName : tr('bé','you');
      const t=s==='bday' ? tr('Chúc mừng sinh nhật '+nm+'!','Happy birthday, '+nm+'!') : tr('Năm học mới vui nhé!','Happy new school year!');
      try{ say(t); }catch(e){} }, 1500); },   // say() tự hiện bong bóng gấu
  deco(){
    const home=document.getElementById('home'); if(!home) return;
    let box=document.getElementById('seasonDeco'); if(box) box.remove();
    document.documentElement.toggleAttribute('data-sdoff', !this.on());   // tắt cả lớp phủ trên bản đồ / đảo
    if(!this.on()){ const g=document.querySelector('#home .sdtop'); if(g) g.remove(); return; }
    const s=this.cur||this.of(), I=this.ITEM[s];
    box=el('div','sdeco'); box.id='seasonDeco'; box.dataset.s=s;
    const edge=el('div','sdedge'); edge.style.backgroundImage=`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 56 24' width='56' height='24'>${this.EDGE[s].replace(/"/g,"'")}</svg>`)}")`; box.appendChild(edge);
    const mv=this.MOVER[s]; if(mv) box.appendChild(el('div','sdmove sd-'+mv, mv==='snow' ? '<i></i><i></i><i></i><i></i><i></i><i></i>' : mv==='leaf' ? '<i></i>' : ''));
    const it=el('button','sditem', I[2]); it.setAttribute('aria-label', I[0]+' – '+I[1]); it.dataset.vi=I[0]; it.dataset.en=I[1];
    it.onclick=()=>{ sfx.tap && sfx.tap(); animateOnce(it, 'sdhop'); say([I[0]+'.', {lang:'en', text:I[1]}]); };
    box.appendChild(it); home.appendChild(box);
    this.top();
    /* món góc đè lên nút nào (điện thoại dọc: cửa kín tới đáy) thì ẩn – dây trang trí trên vẫn còn */
    setTimeout(()=>this.fit(), 800);
    if(!this.mo){ const T=document.getElementById('tiles'); if(T && window.MutationObserver){ this.mo=new MutationObserver(()=>{ clearTimeout(this.fr); this.fr=setTimeout(()=>this.fit(), 800); }); /* chờ hiệu ứng hiện cửa xong mới đo */ this.mo.observe(T, {childList:true}); } }
  }
};
document.addEventListener('DOMContentLoaded', ()=>Season.apply());
// đổi cỡ màn: vẽ lại dây trang trí cho đúng bề ngang
let __sdT=0; window.addEventListener('resize', ()=>{ clearTimeout(__sdT); __sdT=setTimeout(()=>{ const g=document.querySelector('#home .sdtop'), b=document.querySelector('#home > .bar'); if(g && b && Math.abs(+g.dataset.w-b.clientWidth)>4) Season.top(); }, 250); });
// app mở qua đêm sang mùa mới: kiểm lại mỗi giờ (nhẹ, lặng lẽ)
setInterval(()=>{ if(Season.of()!==Season.cur) Season.apply(); }, 3600e3);
