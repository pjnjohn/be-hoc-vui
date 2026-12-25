'use strict';
/* =========================================================
   👸 TRANG ĐIỂM CÔNG CHÚA (cửa Đóng vai) – chơi tự do: không lượt, không sao, không rương; tự lưu, mở lại là làm tiếp.
   Bé chọn kiểu tóc, màu tóc, vương miện, váy, son, má hồng, màu mắt, vòng cổ, hoa tai, nền. Công chúa vẽ bằng bộ nét chân dung
   của Phòng vẽ (js/pics-pr-portrait.js → PrPortrait.draw), ở đây tô sẵn màu theo lựa chọn của bé.
   ========================================================= */
const PR_DEF = {hair:'flow', hairC:'#6d4c41', tiara:true, flowers:false, gold:'#ffd54f', dress:'#f48fb1', frill:'#ffffff', bodice:'gems', skin:'#fde0cc',
  lip:'#e57373', blush:'rgba(255,138,128,.45)', eye:'#64b5f6', neck:'gem', ear:true, gem:'#4dd0e1', decor:'spark', scene:'castle', bg:'#fdf1f7'};
const PR_TABS = [
  {id:'hair', ic:'💇', vi:'Tóc', en:'Hair', groups:[
    {k:'hair', opts:[['flow','🌊','Tóc buông','Flowing hair'],['updo','🎀','Tóc búi','Hair bun'],['braid','🌾','Tóc tết','Braid'],['wavy','🌀','Tóc xoăn','Wavy hair']]},
    {k:'hairC', cols:['#6d4c41','#2d2d3a','#f6d365','#e07a5f','#f8a5c2','#b39ddb','#80cbc4']}]},
  {id:'crown', ic:'👑', vi:'Vương miện', en:'Crown', groups:[
    {k:'tiara', opts:[[true,'👑','Đội vương miện','Tiara on'],[false,'🚫','Không vương miện','No tiara']]},
    {k:'flowers', opts:[[true,'🌸','Cài hoa','Flowers'],[false,'🚫','Không cài hoa','No flowers']]},
    {k:'gold', cols:['#ffd54f','#e0e0e0','#f8bbd0','#b3e5fc']}]},
  {id:'dress', ic:'👗', vi:'Váy', en:'Dress', groups:[
    {k:'dress', cols:['#f48fb1','#ce93d8','#90caf9','#80deea','#a5d6a7','#fff59d','#ffab91','#ef5350']},
    {k:'bodice', opts:[['gems','💎','Đính đá','Gems'],['bow','🎀','Thắt nơ','Bow']]},
    {k:'frill', cols:['#ffffff','#fce4ec','#fff9c4','#e1f5fe']}]},
  {id:'makeup', ic:'💄', vi:'Trang điểm', en:'Make-up', groups:[
    {k:'lip', cols:['#e57373','#f06292','#d81b60','#ff8a65','#ba68c8']},
    {k:'blush', opts:[['rgba(255,138,128,.45)','😊','Má hồng','Rosy cheeks'],['rgba(255,183,77,.45)','🍑','Má cam đào','Peach cheeks'],['','🚫','Không má hồng','No blush']]},
    {k:'eye', cols:['#64b5f6','#81c784','#8d6e63','#9575cd','#4db6ac']},
    {k:'skin', cols:['#fde0cc','#f6c9a8','#d9a57c']}]},
  {id:'jewel', ic:'📿', vi:'Trang sức', en:'Jewels', groups:[
    {k:'neck', opts:[['gem','💎','Vòng cổ đá quý','Gem necklace'],['heart','💗','Vòng cổ trái tim','Heart necklace'],['none','🚫','Không vòng cổ','No necklace']]},
    {k:'ear', opts:[[true,'✨','Đeo hoa tai','Earrings'],[false,'🚫','Không hoa tai','No earrings']]},
    {k:'gem', cols:['#4dd0e1','#f06292','#ba68c8','#aed581','#ffd54f']}]},
  {id:'bg', ic:'🏰', vi:'Phông nền', en:'Background', groups:[
    {k:'scene', opts:[['castle','🏰','Lâu đài','Castle'],['ballroom','🕯️','Phòng khiêu vũ','Ballroom'],['garden','🌷','Vườn hoa','Flower garden'],['night','🌙','Đêm trăng','Moonlit night'],['plain','⬜','Nền trơn','Plain']]},
    {k:'decor', opts:[['spark','✨','Lấp lánh','Sparkles'],['rose','🌹','Hoa hồng','Roses'],['snow','❄️','Bông tuyết','Snowflakes'],['none','🚫','Nền trơn','Plain']]},
    {k:'bg', cols:['#fdf1f7','#eef6ff','#f3ecfb','#eefaf0','#fff8e1','#ffe9e3']}]}
];
/* giữ lại những gì hợp lệ trong dữ liệu đã lưu, còn lại lấy mặc định */
function prClean(d){
  const o=Object.assign({}, PR_DEF); if(!d || typeof d!=='object') return o;
  for(const t of PR_TABS) for(const g of t.groups){ const ok = g.cols ? g.cols : g.opts.map(x=>x[0]); if(ok.includes(d[g.k])) o[g.k]=d[g.k]; }
  return o;
}
/* ---------- bản 85: phông nền vẽ như tranh (dải chuyển màu, ánh sáng, xa mờ gần rõ). Màu phông bé chọn nhuộm bầu trời / tường ---------- */
const PRS = (()=>{
  const hx=h=>{ const n=parseInt(String(h).slice(1),16); return [n>>16&255,n>>8&255,n&255]; };
  const mix=(a,b,k)=>{ const A=hx(a), B=hx(b); return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join(''); };
  const lin=(c,x0,y0,x1,y1,st)=>{ const g=c.createLinearGradient(x0,y0,x1,y1); st.forEach(([t,col])=>g.addColorStop(t,col)); return g; };
  const rad=(c,x,y,r,st)=>{ const g=c.createRadialGradient(x,y,0,x,y,r); st.forEach(([t,col])=>g.addColorStop(t,col)); return g; };
  const glow=(c,x,y,r,col)=>{ c.fillStyle=rad(c,x,y,r,[[0,col],[1,col.replace(/[\d.]+\)$/,'0)')]]); c.fillRect(x-r,y-r,2*r,2*r); };
  const cloud=(c,x,y,s,a=.85)=>{ c.fillStyle=`rgba(255,255,255,${a})`; [[0,0,1],[-.9,.25,.7],[.95,.25,.75],[-.35,-.35,.7],[.45,-.3,.65]].forEach(([dx,dy,r])=>{ c.beginPath(); c.arc(x+dx*s,y+dy*s,r*s,0,7); c.fill(); }); };
  const stars=(c,n,h,seed)=>{ let r=seed; const R=()=>(r=(r*9301+49297)%233280)/233280; for(let i=0;i<n;i++){ const x=R()*800, y=R()*h, s=0.8+R()*2.2; c.fillStyle=`rgba(255,250,230,${.5+R()*.5})`; c.beginPath(); c.arc(x,y,s,0,7); c.fill(); } };
  /* tháp lâu đài: thân trụ có bóng, mái nón, cửa sổ sáng, cờ */
  function tower(c, x, base, w, h, o={}){
    const top=base-h, wall=o.wall||'#ece6f6', roof=o.roof||'#8e5fc2';
    c.fillStyle=lin(c,x-w/2,0,x+w/2,0,[[0,mix(wall,'#5a4a78',.35)],[.35,wall],[.6,mix(wall,'#ffffff',.4)],[1,mix(wall,'#5a4a78',.45)]]); c.fillRect(x-w/2,top,w,h);
    c.strokeStyle='rgba(90,70,120,.18)'; c.lineWidth=1.5; for(let y=top+14;y<base;y+=16){ c.beginPath(); c.moveTo(x-w/2,y); c.lineTo(x+w/2,y); c.stroke(); }   // hàng đá
    if(o.battle){ c.fillStyle=lin(c,x-w/2,0,x+w/2,0,[[0,mix(wall,'#5a4a78',.35)],[.5,mix(wall,'#ffffff',.3)],[1,mix(wall,'#5a4a78',.45)]]); const n=4, bw=w/(2*n-1); for(let i=0;i<n;i++) c.fillRect(x-w/2+i*2*bw, top-bw*0.9, bw, bw*0.9); }
    else { const rh=w*1.5; c.fillStyle=lin(c,x-w*0.65,0,x+w*0.65,0,[[0,mix(roof,'#1a0f2e',.35)],[.4,roof],[.62,mix(roof,'#ffffff',.3)],[1,mix(roof,'#1a0f2e',.4)]]);
      c.beginPath(); c.moveTo(x-w*0.66,top+2); c.quadraticCurveTo(x-w*0.2,top-rh*0.5,x,top-rh); c.quadraticCurveTo(x+w*0.2,top-rh*0.5,x+w*0.66,top+2); c.closePath(); c.fill();
      c.strokeStyle='#5b4a6a'; c.lineWidth=2; c.beginPath(); c.moveTo(x,top-rh); c.lineTo(x,top-rh-26); c.stroke();
      c.fillStyle=o.flag||'#f06292'; c.beginPath(); c.moveTo(x,top-rh-26); c.quadraticCurveTo(x+12,top-rh-24,x+22,top-rh-18); c.quadraticCurveTo(x+12,top-rh-14,x,top-rh-12); c.fill(); }
    const lit=o.lit||'#ffe9a8'; (o.wins||[0.32,0.62]).forEach(t=>{ const wy=top+h*t, ww=Math.max(8,w*0.22), wh=ww*1.7;
      if(o.night) glow(c,x,wy,ww*2.2,'rgba(255,220,140,.45)');
      c.fillStyle=lin(c,0,wy-wh/2,0,wy+wh/2,[[0,lit],[1,mix(lit,'#ff9f43',.35)]]); c.beginPath(); c.moveTo(x-ww/2,wy+wh/2); c.lineTo(x-ww/2,wy-wh/4); c.arc(x,wy-wh/4,ww/2,Math.PI,0); c.lineTo(x+ww/2,wy+wh/2); c.closePath(); c.fill();
      c.strokeStyle='rgba(80,60,100,.45)'; c.lineWidth=1.5; c.stroke(); });
  }
  function castle(c, cx, base, s, o){
    const W=o.wall, w=(a)=>a*s;
    c.fillStyle=lin(c,cx-w(110),0,cx+w(110),0,[[0,mix(W,'#5a4a78',.3)],[.5,mix(W,'#ffffff',.25)],[1,mix(W,'#5a4a78',.35)]]); c.fillRect(cx-w(110),base-w(120),w(220),w(120));   // tường thành
    const n=8, bw=w(220)/(2*n-1); for(let i=0;i<n;i++) c.fillRect(cx-w(110)+i*2*bw, base-w(120)-bw, bw, bw);
    c.fillStyle=lin(c,0,base-w(70),0,base,[[0,'#6d4c6f'],[1,'#3e2a45']]); c.beginPath(); c.moveTo(cx-w(22),base); c.lineTo(cx-w(22),base-w(45)); c.arc(cx,base-w(45),w(22),Math.PI,0); c.lineTo(cx+w(22),base); c.fill();   // cổng
    tower(c,cx-w(110),base,w(48),w(190),o); tower(c,cx+w(110),base,w(48),w(190),o); tower(c,cx-w(50),base-w(100),w(40),w(140),o); tower(c,cx+w(50),base-w(100),w(40),w(140),o); tower(c,cx,base-w(110),w(56),w(200),Object.assign({},o,{wins:[0.3,0.58,0.82]}));
  }
  const hills=(c,y,col,amp,ph)=>{ c.fillStyle=col; c.beginPath(); c.moveTo(0,800); for(let x=0;x<=800;x+=20) c.lineTo(x, y+Math.sin(x/130+ph)*amp+Math.sin(x/53+ph*2)*amp*0.3); c.lineTo(800,800); c.closePath(); c.fill(); };
  function rosebush(c,x,y,s,col){ c.fillStyle=rad(c,x,y-s*0.2,s*1.3,[[0,'#6fbf73'],[1,'#2e6b3a']]); c.beginPath(); c.ellipse(x,y,s*1.25,s*0.85,0,0,7); c.fill();
    let r=x*7+y; const R=()=>(r=(r*9301+49297)%233280)/233280;
    for(let i=0;i<9;i++){ const a=R()*6.28, d=R()*0.85, fx=x+Math.cos(a)*s*1.05*d, fy=y-s*0.15+Math.sin(a)*s*0.6*d, fr=s*(0.13+R()*0.07);
      c.fillStyle=rad(c,fx-fr*0.3,fy-fr*0.3,fr*1.3,[[0,mix(col,'#ffffff',.45)],[.6,col],[1,mix(col,'#3a0a20',.35)]]); c.beginPath(); c.arc(fx,fy,fr,0,7); c.fill();
      c.strokeStyle='rgba(80,0,30,.35)'; c.lineWidth=1; c.beginPath(); c.arc(fx,fy,fr*0.5,0.5,4.5); c.stroke(); } }
  function column(c,x,w,top,bot){ c.fillStyle=lin(c,x-w/2,0,x+w/2,0,[[0,'#b9a98f'],[.3,'#f5ecd9'],[.55,'#fffaf0'],[1,'#9c8a6c']]); c.fillRect(x-w/2,top,w,bot-top);
    c.strokeStyle='rgba(120,100,70,.3)'; c.lineWidth=2; for(let i=1;i<4;i++){ c.beginPath(); c.moveTo(x-w/2+i*w/4,top); c.lineTo(x-w/2+i*w/4,bot); c.stroke(); }
    c.fillStyle=lin(c,0,top-24,0,top,[[0,'#fff6e2'],[1,'#c8b48f']]); c.fillRect(x-w*0.75,top-24,w*1.5,24); c.fillRect(x-w*0.75,bot,w*1.5,24); }
  function curtain(c,x0,x1,top,bot,col,side){ const n=5, dw=(x1-x0)/n;
    for(let i=0;i<n;i++){ const a=x0+i*dw; c.fillStyle=lin(c,a,0,a+dw,0,[[0,mix(col,'#200010',.45)],[.45,mix(col,'#ffffff',.18)],[1,mix(col,'#200010',.35)]]);
      c.beginPath(); c.moveTo(a,top); c.lineTo(a+dw,top); c.lineTo(a+dw+(side*(bot-top)*0.05*(i/n)),bot); c.lineTo(a+side*(bot-top)*0.05*(i/n),bot); c.closePath(); c.fill(); }
    c.fillStyle=lin(c,0,top,0,top+26,[[0,'#ffe082'],[1,'#c99a2e']]); c.fillRect(x0,top,x1-x0,22); }
  const S = {
    castle(c,bg){ c.fillStyle=lin(c,0,0,0,620,[[0,mix(bg,'#7fb8f0',.6)],[.65,mix(bg,'#fde6f3',.45)],[1,mix(bg,'#fff3dc',.4)]]); c.fillRect(0,0,800,800);
      glow(c,640,110,170,'rgba(255,246,210,.7)'); cloud(c,140,95,30); cloud(c,690,190,24,.7); cloud(c,330,60,20,.6);
      hills(c,520,'rgba(150,170,210,.55)',26,1); hills(c,575,'#9ccc9a',20,2.5);
      castle(c,135,600,0.62,{wall:'#efe7f7',roof:'#8e5fc2',flag:'#f06292'}); castle(c,680,610,0.5,{wall:'#f3ecf8',roof:'#c2668f',flag:'#7e57c2'});
      hills(c,640,lin(c,0,600,0,800,[[0,'#7cbf7a'],[1,'#3f8a4c']]),14,4); rosebush(c,60,690,48,'#f06292'); rosebush(c,745,700,44,'#ff8a80'); },
    ballroom(c,bg){ c.fillStyle=lin(c,0,0,0,800,[[0,mix(bg,'#f6e2c4',.55)],[1,mix(bg,'#d9b98c',.5)]]); c.fillRect(0,0,800,800);
      for(const x of [240,560]){ c.fillStyle=lin(c,0,90,0,520,[[0,'#2d3e78'],[1,'#7d8fd1']]); c.beginPath(); c.moveTo(x-70,520); c.lineTo(x-70,170); c.arc(x,170,70,Math.PI,0); c.lineTo(x+70,520); c.fill();   // cửa sổ vòm nhìn ra đêm
        glow(c,x+20,190,40,'rgba(255,250,220,.6)'); c.strokeStyle='#e8d2a8'; c.lineWidth=7; c.stroke(); c.lineWidth=3; c.beginPath(); c.moveTo(x,100); c.lineTo(x,520); c.moveTo(x-70,300); c.lineTo(x+70,300); c.stroke(); }
      column(c,55,60,60,640); column(c,745,60,60,640);
      curtain(c,0,150,0,560,'#c62850',1); curtain(c,650,800,0,560,'#c62850',-1);
      for(const x of [150,650]){ glow(c,x,330,60,'rgba(255,210,120,.55)'); c.fillStyle='#e9c46a'; c.fillRect(x-4,330,8,40); c.fillStyle='#fffbe6'; c.fillRect(x-6,300,12,30); c.fillStyle=rad(c,x,292,12,[[0,'#fff7c2'],[1,'#ff9f1c']]); c.beginPath(); c.ellipse(x,292,6,11,0,0,7); c.fill(); }
      c.fillStyle=lin(c,0,600,0,800,[[0,'#c49a6c'],[1,'#7a5233']]); c.fillRect(0,620,800,180);
      c.strokeStyle='rgba(60,30,10,.25)'; c.lineWidth=2; for(let x=-400;x<1200;x+=70){ c.beginPath(); c.moveTo(400+(x-400)*0.4,620); c.lineTo(x,800); c.stroke(); } },
    garden(c,bg){ c.fillStyle=lin(c,0,0,0,600,[[0,mix(bg,'#9fd3f5',.55)],[1,mix(bg,'#f4fbe8',.4)]]); c.fillRect(0,0,800,800);
      glow(c,120,90,150,'rgba(255,248,215,.75)'); cloud(c,640,90,28); cloud(c,250,150,18,.6);
      hills(c,470,'rgba(140,190,150,.6)',22,3); castle(c,640,520,0.38,{wall:'#f4eefa',roof:'#9575cd',flag:'#ff8a80'});
      for(const [x,h] of [[40,330],[760,300]]){ c.fillStyle=lin(c,x-60,0,x+60,0,[[0,'#2f6b3a'],[.5,'#5fa865'],[1,'#2a5e34']]); c.beginPath(); c.ellipse(x,560-h/2,72,h/2,0,0,7); c.fill(); }   // cây cắt tỉa
      c.fillStyle=lin(c,0,540,0,800,[[0,'#8bc98a'],[1,'#3f8a4c']]); c.fillRect(0,560,800,240);
      rosebush(c,90,620,58,'#ec407a'); rosebush(c,190,700,46,'#ffca28'); rosebush(c,710,620,56,'#ab47bc'); rosebush(c,620,710,44,'#ff7043');
      c.strokeStyle=lin(c,0,0,0,400,[[0,'#81c784'],[1,'#33691e']]); c.lineWidth=12; c.beginPath(); c.arc(400,470,370,Math.PI*1.08,Math.PI*1.92); c.stroke();   // vòm hoa
      for(let a=1.1;a<1.92;a+=0.07){ const x=400+Math.cos(Math.PI*a)*370, y=470+Math.sin(Math.PI*a)*370, col=['#f48fb1','#fff59d','#ce93d8','#ffab91'][Math.round(a*14)%4];
        c.fillStyle=rad(c,x-3,y-3,16,[[0,'#ffffff'],[.35,col],[1,mix(col,'#5a1030',.3)]]); c.beginPath(); c.arc(x,y,12,0,7); c.fill(); } },
    night(c,bg){ c.fillStyle=lin(c,0,0,0,700,[[0,mix(bg,'#0d1440',.82)],[.7,mix(bg,'#3a3f8f',.7)],[1,mix(bg,'#8a6fb5',.6)]]); c.fillRect(0,0,800,800);
      stars(c,90,520,7); glow(c,130,120,190,'rgba(255,246,200,.35)');
      c.fillStyle=rad(c,118,108,62,[[0,'#fffdf0'],[.8,'#fff3c4'],[1,'#f2dc94']]); c.beginPath(); c.arc(130,120,60,0,7); c.fill();
      c.fillStyle='rgba(200,180,120,.25)'; [[110,100,10],[150,135,7],[125,145,5]].forEach(([x,y,r])=>{ c.beginPath(); c.arc(x,y,r,0,7); c.fill(); });
      hills(c,560,'#2c2f6b',24,1.5); castle(c,660,600,0.6,{wall:'#7b78b8',roof:'#3c2f73',flag:'#f8bbd0',lit:'#ffe08a',night:true});
      hills(c,640,lin(c,0,600,0,800,[[0,'#232552'],[1,'#141533']]),12,3.3);
      for(const [x,y] of [[90,560],[230,640],[700,700],[560,560],[40,450],[760,470]]) glow(c,x,y,14,'rgba(255,245,150,.9)'); }
  };
  return {draw:(c,k,bg)=>{ const f=S[k]; if(!f) return false; c.save(); f(c,bg); c.restore(); return true; }, list:Object.keys(S)};
})();
function prDraw(cv, d){
  const c=cv.getContext('2d'), N=cv.width; c.setTransform(N/800,0,0,N/800,0,0);
  if(!PRS.draw(c, d.scene, d.bg)){ c.fillStyle=d.bg; c.fillRect(0,0,800,800); }
  c.lineWidth=9; c.lineCap=c.lineJoin='round'; c.strokeStyle='#2d2d3a';
  PrPortrait.draw(c, {paint:true, hair:d.hair, tiara:d.tiara, flowers:d.flowers, ear:d.ear, neck:d.neck==='none'?false:d.neck, bodice:d.bodice, decor:d.decor},
    {skin:d.skin, hair:d.hairC, white:'#ffffff', eye:d.eye, lip:d.lip, blush:d.blush, dress:d.dress, frill:d.frill, bow:d.gem, gem:d.gem, jewel:d.gold, gold:d.gold,
     spark:'#fff3a0', flower:'#f8a5c2', flowerc:'#ffe082', leaf:'#a5d6a7'});
}
function startPrincess(stage){
  let d=prClean(Mini.get('princess', null)), tab=PR_TABS[0].id, tSave=0, raf=0, dead=false;
  stage.innerHTML='';
  const root=el('div','mg pr'), head=el('div','mg-title pr-head'), main=el('div','pr-main'), wrap=el('div','pr-wrap'), cv=el('canvas','pr-cv'), pal=el('div','pr-pal'), tabs=el('div','pr-tabs'), row=el('div','pr-row');
  const rndB=el('button','mg-back pr-rand','🎲'), doneB=el('button','pr-done', tr('✨ Xong','✨ Done'));
  rndB.setAttribute('aria-label', tr('Đổi ngẫu nhiên','Surprise me')); cv.width=cv.height=800; cv.setAttribute('role','img'); cv.setAttribute('aria-label', tr('Công chúa của bé','Your princess'));
  head.append(rndB, el('span', null, ''), doneB);   // tên trò đã có ở thanh trên cùng
  wrap.appendChild(cv); pal.append(tabs, row); main.append(wrap, pal); root.append(head, main); stage.appendChild(root);
  const paint=()=>{ cancelAnimationFrame(raf); raf=requestAnimationFrame(()=>{ if(!dead) prDraw(cv, d); }); };
  const save=()=>{ clearTimeout(tSave); tSave=setTimeout(()=>{ tSave=0; Mini.set('princess', d); }, 250); };
  const fit=()=>{ cv.style.width=cv.style.height='0px'; const s=Math.max(120, Math.floor(Math.min(wrap.clientWidth, wrap.clientHeight))); cv.style.width=cv.style.height=s+'px'; };
  function set(k, v, label){ if(d[k]===v) return; d[k]=v; paint(); save(); showRow(); animateOnce(cv,'pr-pop'); if(label) say(label); }
  function showRow(){
    row.innerHTML=''; const T=PR_TABS.find(t=>t.id===tab);
    [...tabs.children].forEach(b=>b.classList.toggle('on', b.dataset.id===tab));
    for(const g of T.groups){ const box=el('div','pr-group'); box.dataset.k=g.k;
      if(g.cols) g.cols.forEach((col,i)=>{ const b=el('button','pr-sw'+(d[g.k]===col?' on':'')); b.style.background=col; b.dataset.v=col; b.setAttribute('aria-label', tr(`Màu ${i+1}`, `Colour ${i+1}`)); b.onclick=()=>{ sfx.pop(); set(g.k, col); }; box.appendChild(b); });
      else g.opts.forEach(([v,ic,vi,en])=>{ const b=el('button','pr-opt'+(d[g.k]===v?' on':''), ic); b.dataset.v=String(v); b.setAttribute('aria-label', tr(vi,en)); b.onclick=()=>{ sfx.pop(); set(g.k, v, tr(vi,en)); }; box.appendChild(b); });
      row.appendChild(box); }
  }
  PR_TABS.forEach(t=>{ const b=el('button','pr-tab', `<span class="ic">${t.ic}</span><span class="nm">${tr(t.vi,t.en)}</span>`); b.dataset.id=t.id;
    b.onclick=()=>{ if(tab===t.id) return; sfx.tap(); tab=t.id; showRow(); row.scrollLeft=0; row.scrollTop=0; say(tr(t.vi,t.en)); }; tabs.appendChild(b); });
  rndB.onclick=()=>{ sfx.whoosh(); for(const t of PR_TABS) for(const g of t.groups){ if(g.k==='skin') continue; const L=g.cols || g.opts.map(x=>x[0]); d[g.k]=pick(L); }
    paint(); save(); showRow(); animateOnce(cv,'pr-pop'); };
  doneB.onclick=()=>{ sfx.win(); burstAt(cv, 26); animateOnce(cv,'pr-twirl'); say(tr(pick(['Công chúa đẹp quá!','Ôi, lộng lẫy quá!','Công chúa xinh nhất vương quốc!']), pick(['What a beautiful princess!','So lovely!','The prettiest princess in the kingdom!']))); };
  let rt=0; const onResize=()=>{ clearTimeout(rt); rt=setTimeout(()=>{ if(!dead) fit(); }, 100); };
  window.addEventListener('resize', onResize);
  stage.__princess={state:()=>d, set:(k,v)=>set(k,v), tab:()=>tab};
  fit(); prDraw(cv, d); showRow(); requestAnimationFrame(fit);
  later(()=>say(tr('Bé trang điểm cho công chúa nhé!','Let\'s dress up the princess!')), 300);
  return ()=>{ dead=true; cancelAnimationFrame(raf); clearTimeout(rt); window.removeEventListener('resize', onResize); if(tSave){ clearTimeout(tSave); Mini.set('princess', d); } };
}
GAMES.princess = {ic:'👸', vi:'Trang điểm công chúa', en:'Princess make-up', bg:'#d9a3c0', start:startPrincess, mascot:false};
