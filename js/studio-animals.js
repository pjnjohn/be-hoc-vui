'use strict';
/* =========================================================
   🎬 STUDIO – 12 bạn nhảy con vật vẽ bằng code (bản 271, TN2).
   Dùng chung khung thú bông plush() và motion() của js/studio-chars.js (STUDIO_CHARS._kit), mỗi loài thêm bộ phận cử động riêng:
   voi vung vòi, hươu lắc cổ, vịt vỗ cánh, ếch nhún bật, cáo/hổ/sư tử vẫy đuôi, thỏ giật tai, khủng long lắc đuôi.
   Tiếng kêu khi nhảy vào: tạo bằng Web Audio (không mp3).
   ========================================================= */
const STUDIO_ANIMALS = (()=>{
  const K=typeof STUDIO_CHARS==='object' && STUDIO_CHARS._kit; if(!K) return {};
  const {plush, motion, rad, lin, ell, roundEars, pointEars, TAU}=K;
  const g3=(a,b,c)=>[a,b,c];
  const tailCurl=(col, len, w, tip)=>(c,u,m,furG)=>{ const sw=m.hair*0.05*u; c.save(); c.strokeStyle=col; c.lineCap='round'; c.lineWidth=w*u;
    c.beginPath(); c.moveTo(0.1*u,-0.17*u); c.bezierCurveTo(0.22*u,-0.16*u,0.24*u+sw,-(0.17+len*0.6)*u,0.18*u+sw,-(0.17+len)*u); c.stroke();
    if(tip){ c.fillStyle=tip; ell(c,0.18*u+sw,-(0.17+len)*u,w*1.1*u,w*1.3*u); c.fill(); } c.restore(); };
  const stripes=(col, n, y0, y1, w)=>(c,u)=>{ c.save(); c.strokeStyle=col; c.lineWidth=0.016*u; c.lineCap='round'; for(let i=0;i<n;i++){ const y=(y0+(y1-y0)*i/(n-1))*u; for(const s of [-1,1]){ c.beginPath(); c.moveTo(s*w*u,y); c.quadraticCurveTo(s*(w-0.05)*u,y+0.012*u,s*(w-0.08)*u,y+0.004*u); c.stroke(); } } c.restore(); };
  const beak=(col, col2, flat)=>(c,u,hy,m)=>{ const o=m.mouth*0.018*u; c.fillStyle=lin(c,0,hy+0.03*u,0,hy+0.12*u,[[0,col],[1,col2]]);
    if(flat){ ell(c,0,hy+0.06*u,0.085*u,0.035*u); c.fill(); c.fillStyle=col2; ell(c,0,hy+0.09*u+o,0.07*u,0.022*u); c.fill(); }
    else { c.beginPath(); c.moveTo(-0.045*u,hy+0.04*u); c.lineTo(0,hy+0.1*u+o); c.lineTo(0.045*u,hy+0.04*u); c.closePath(); c.fill(); }
    c.fillStyle='rgba(60,30,10,.5)'; ell(c,-0.015*u,hy+0.045*u,0.006*u,0.004*u); c.fill(); ell(c,0.015*u,hy+0.045*u,0.006*u,0.004*u); c.fill(); };
  const wing=(fur, flap)=>(c,u,side,ang,m,t,b)=>{ const f=flap ? Math.abs(Math.sin(TAU*t/(b*0.5)))*0.9 : 0; c.save(); c.translate(side*0.15*u,-0.38*u); c.rotate(side*(ang*0.3-0.15-f));
    c.fillStyle=rad(c,0,0.04*u,0.01*u,0,0.06*u,0.12*u,[[0,fur[0]],[0.6,fur[1]],[1,fur[2]]]); c.beginPath(); c.moveTo(-0.03*u,0); c.quadraticCurveTo(-0.06*u,0.1*u,0,0.19*u); c.quadraticCurveTo(0.05*u,0.1*u,0.03*u,0); c.closePath(); c.fill();
    c.strokeStyle='rgba(0,0,0,.12)'; c.lineWidth=0.004*u; for(let i=0;i<3;i++){ c.beginPath(); c.moveTo(-0.02*u+i*0.012*u,0.06*u); c.lineTo(-0.005*u+i*0.012*u,0.16*u); c.stroke(); } c.restore(); };
  const A={
    rabbit:{fur:['#ffffff','#eef0f6','#c9cbd8'], belly:'#ffffff', muzzle:'#ffffff', muzzle2:'#eadfe6', pad:'#ffc9d6', nose:'#ff8aa4', eyes:{eye:'#8a5a44', eye2:'#4a2a1c'},
      earsBack:(c,u,hy,m,furG)=>{ for(const s of [-1,1]){ const tw=s*0.08+(s>0 ? Math.max(0,m.hair)*0.25 : 0); c.save(); c.translate(s*0.08*u,hy-0.16*u); c.rotate(tw);
        c.fillStyle=furG(0,-0.15*u,0.16*u); ell(c,0,-0.15*u,0.05*u,0.17*u); c.fill(); c.fillStyle='#ffc3d2'; ell(c,0,-0.15*u,0.025*u,0.13*u); c.fill(); c.restore(); } },
      tail:(c,u,m,furG)=>{ c.fillStyle=furG(0.15*u,-0.16*u,0.06*u); ell(c,0.16*u+m.hair*0.01*u,-0.16*u,0.055*u,0.055*u); c.fill(); },
      face:(c,u,hy)=>{ c.fillStyle='#fff'; c.strokeStyle='rgba(120,100,110,.5)'; c.lineWidth=0.003*u; c.beginPath(); c.rect(-0.016*u,hy+0.09*u,0.015*u,0.022*u); c.rect(0.001*u,hy+0.09*u,0.015*u,0.022*u); c.fill(); c.stroke(); }, call:'squeak', tall:1.15},
    panda:{fur:['#ffffff','#f1f1f1','#cfcfcf'], limb:['#4a4a52','#26262c','#111116'], belly:'#ffffff', muzzle:'#ffffff', muzzle2:'#ececec', pad:'#5a5a62', nose:'#1d1d22', eyes:{eye:'#6a4a3a', eye2:'#2a1a12'},
      earsBack:roundEars('#2a2a30'), earsCol:'#1e1e24',
      headTop:(c,u,hy)=>{ c.fillStyle='#232329'; for(const s of [-1,1]){ ell(c,s*0.095*u,hy-0.005*u,0.065*u,0.08*u,s*0.5); c.fill(); } }, call:'grunt'},
    monkey:{fur:['#c58b5c','#8f5a32','#5e3a1e'], belly:'#f0d2ad', muzzle:'#f3d7b6', muzzle2:'#e2b68a', pad:'#f0d2ad', nose:'#6a4030', eyes:{eye:'#7a4a2a', eye2:'#3a2010'},
      earsBack:(c,u,hy)=>{ for(const s of [-1,1]){ c.fillStyle='#8f5a32'; ell(c,s*0.24*u,hy,0.065*u,0.07*u); c.fill(); c.fillStyle='#f0c9a2'; ell(c,s*0.24*u,hy,0.04*u,0.045*u); c.fill(); } },
      headTop:(c,u,hy)=>{ c.fillStyle='#f3d7b6'; ell(c,-0.06*u,hy-0.02*u,0.08*u,0.09*u); c.fill(); ell(c,0.06*u,hy-0.02*u,0.08*u,0.09*u); c.fill(); },
      tail:tailCurl('#8f5a32', 0.28, 0.028), call:'ooh'},
    elephant:{smooth:true, fur:['#c9d0dc','#98a2b4','#6d7890'], belly:'#c7cdd8', muzzle:'#b5bdcb', muzzle2:'#a2abbb', pad:'#e6e1d8', nose:'#7a8496', noMuzzle:true, eyes:{eye:'#5a4a5a', eye2:'#2a1e2a'},
      earsBack:(c,u,hy,m,furG)=>{ const f=Math.sin(m.hair*2)*0.12; for(const s of [-1,1]){ c.save(); c.translate(s*0.2*u,hy-0.02*u); c.rotate(s*(0.1+f)); c.fillStyle=furG(s*0.06*u,0,0.16*u); ell(c,s*0.07*u,0.02*u,0.13*u,0.16*u); c.fill(); c.fillStyle='#f0c4cc'; ell(c,s*0.08*u,0.03*u,0.08*u,0.11*u); c.fill(); c.restore(); } },
      snout:(c,u,hy,m,furG,t,b)=>{ const sw=Math.sin(TAU*t/(b*2))*0.5; c.save(); c.translate(0,hy+0.04*u); c.fillStyle='#f6f1e4'; for(const s of [-1,1]){ c.beginPath(); c.moveTo(s*0.05*u,0.03*u); c.quadraticCurveTo(s*0.09*u,0.09*u,s*0.07*u,0.12*u); c.lineTo(s*0.055*u,0.05*u); c.fill(); }
        c.strokeStyle=furG(0,0.1*u,0.15*u); c.lineCap='round'; c.lineWidth=0.06*u; c.beginPath(); c.moveTo(0,0); c.bezierCurveTo(0,0.1*u,sw*0.12*u,0.14*u,sw*0.2*u,0.08*u+Math.abs(sw)*-0.06*u); c.stroke();
        c.strokeStyle='rgba(60,70,90,.25)'; c.lineWidth=0.004*u; for(let i=1;i<4;i++){ c.beginPath(); c.moveTo(-0.025*u,i*0.03*u); c.lineTo(0.025*u,i*0.03*u); c.stroke(); } c.restore();
        c.strokeStyle='#4a3a4a'; c.lineWidth=0.006*u; c.beginPath(); c.moveTo(-0.05*u,hy+0.06*u); c.quadraticCurveTo(-0.035*u,hy+0.075*u,-0.025*u,hy+0.06*u); c.moveTo(0.025*u,hy+0.06*u); c.quadraticCurveTo(0.035*u,hy+0.075*u,0.05*u,hy+0.06*u); c.stroke(); },
      tail:tailCurl('#7a8496', 0.12, 0.015, '#4a5262'), call:'trumpet'},
    tiger:{fur:['#ffc068','#f38a22','#b95a0e'], belly:'#fff4e2', muzzle:'#fff6ea', muzzle2:'#f3dcc0', pad:'#ffe3c4', nose:'#e0707a', whiskers:true, eyes:{eye:'#7ec25a', eye2:'#2f6a1a'},
      earsBack:roundEars('#fff1de'), headTop:(c,u,hy)=>{ c.save(); c.strokeStyle='#2a1a10'; c.lineWidth=0.014*u; c.lineCap='round'; for(let i=0;i<3;i++){ c.beginPath(); c.moveTo((-0.03+i*0.03)*u,hy-0.2*u); c.lineTo((-0.03+i*0.03)*u*0.6,hy-0.14*u); c.stroke(); }
        for(const s of [-1,1]) for(let j=0;j<2;j++){ c.beginPath(); c.moveTo(s*0.24*u,hy+(j*0.05-0.02)*u); c.lineTo(s*0.17*u,hy+(j*0.05-0.01)*u); c.stroke(); } c.restore(); },
      body:stripes('#2a1a10', 3, -0.38, -0.2, 0.17), tail:tailCurl('#f38a22', 0.24, 0.03, '#2a1a10'), call:'growl'},
    lion:{fur:['#ffd77a','#e8a93a','#a96a14'], belly:'#fff0cf', muzzle:'#fff3dc', muzzle2:'#f1d7a8', pad:'#ffe6b8', nose:'#7a4a2a', whiskers:true, eyes:{eye:'#c98a2a', eye2:'#6a3f0a'},
      earsBack:(c,u,hy,m)=>{ for(let i=0;i<14;i++){ const a=i/14*TAU+m.hair*0.04, r=0.27*u; c.fillStyle=i%2 ? '#b8641a' : '#d07a22'; ell(c,Math.cos(a)*r,hy+Math.sin(a)*r*0.92,0.085*u,0.06*u,a); c.fill(); }
        for(const s of [-1,1]){ c.fillStyle='#e8a93a'; ell(c,s*0.17*u,hy-0.16*u,0.05*u,0.05*u); c.fill(); } },
      tail:tailCurl('#e8a93a', 0.26, 0.022, '#9a5414'), call:'roar'},
    penguin:{fur:['#4c5670','#262c3e','#12151f'], belly:'#ffffff', belly2:'#e9eef6', muzzle:'#ffffff', noMuzzle:true, nose:'#000', eyes:{eye:'#3a3a4a', eye2:'#101018'}, feet:['#ffc256','#f39a1a','#c06a0a'],
      headTop:(c,u,hy)=>{ c.fillStyle='#ffffff'; for(const s of [-1,1]){ ell(c,s*0.08*u,hy+0.02*u,0.09*u,0.11*u); c.fill(); } },
      snout:beak('#ffb648','#e8861a'), arm:wing(['#4c5670','#262c3e','#12151f'], false), call:'honk'},
    duck:{fur:['#fff38a','#ffd83a','#e0a80e'], belly:'#fff8c4', muzzle:'#fff', noMuzzle:true, eyes:{eye:'#3a2a1a', eye2:'#100a04'}, feet:['#ffb04a','#f38a1a','#c0600a'],
      headTop:(c,u,hy,m)=>{ c.strokeStyle='#e8b412'; c.lineWidth=0.02*u; c.lineCap='round'; for(let i=-1;i<=1;i++){ c.beginPath(); c.moveTo(i*0.02*u,hy-0.2*u); c.quadraticCurveTo(i*0.04*u+m.hair*0.01*u,hy-0.26*u,i*0.05*u,hy-0.28*u); c.stroke(); } },
      snout:beak('#ffa94a','#f07a12', true), arm:wing(['#fff38a','#ffd83a','#e0a80e'], true), call:'quack'},
    frog:{smooth:true, fur:['#a6f07a','#5cc63a','#2f8a1e'], belly:'#e9ffd0', muzzle:'#b8f39a', noMuzzle:true, hop:2.4, pad:'#c8f7aa', eyes:{eye:'#5a3a1a', eye2:'#1a0a04'}, eyeY:-0.11, eyeK:1.25,
      earsBack:(c,u,hy,m,furG)=>{ for(const s of [-1,1]){ c.fillStyle=furG(s*0.1*u,hy-0.12*u,0.09*u); ell(c,s*0.1*u,hy-0.11*u,0.08*u,0.075*u); c.fill(); } },
      snout:(c,u,hy,m)=>{ const o=m.mouth*0.02*u; c.strokeStyle='#245a14'; c.lineWidth=0.008*u; c.lineCap='round'; c.beginPath(); c.moveTo(-0.14*u,hy+0.05*u); c.quadraticCurveTo(0,hy+0.12*u+o,0.14*u,hy+0.05*u); c.stroke();
        c.fillStyle='rgba(30,70,20,.6)'; ell(c,-0.02*u,hy+0.03*u,0.006*u,0.004*u); c.fill(); ell(c,0.02*u,hy+0.03*u,0.006*u,0.004*u); c.fill(); }, call:'ribbit'},
    fox:{fur:['#ffae63','#f2721f','#b6470a'], belly:'#fff6ee', muzzle:'#ffffff', muzzle2:'#f1e4d8', pad:'#3a2a2a', nose:'#2a1a1a', whiskers:true, eyes:{eye:'#c27a1a', eye2:'#6a3a06'},
      earsBack:pointEars('#3a2420'),
      tail:(c,u,m)=>{ const sw=m.hair*0.06*u; c.save(); c.fillStyle=lin(c,0.1*u,-0.1*u,0.32*u,-0.4*u,[[0,'#f2721f'],[0.7,'#ff9a4a'],[0.78,'#ffffff'],[1,'#ffffff']]);
        c.beginPath(); c.moveTo(0.08*u,-0.15*u); c.bezierCurveTo(0.3*u,-0.12*u,0.34*u+sw,-0.32*u,0.24*u+sw,-0.46*u); c.bezierCurveTo(0.2*u+sw,-0.32*u,0.16*u,-0.24*u,0.08*u,-0.22*u); c.closePath(); c.fill(); c.restore(); }, call:'yip'},
    giraffe:{fur:['#ffe39a','#f5c35a','#c98d2a'], belly:'#fff1c8', muzzle:'#f3d39a', muzzle2:'#d9a95a', pad:'#6a4a2a', nose:'#6a4a2a', eyes:{eye:'#6a3a1a', eye2:'#2a1408'}, neck:0.26, tall:1.38,
      neckDraw:(c,u,m,furG,lean)=>{ c.save(); c.fillStyle=furG(0,-0.6*u,0.2*u); c.beginPath(); c.moveTo(-0.06*u,-0.42*u); c.quadraticCurveTo(lean*0.5*u-0.05*u,-0.58*u,lean*u-0.055*u,-0.72*u); c.lineTo(lean*u+0.055*u,-0.72*u); c.quadraticCurveTo(lean*0.5*u+0.05*u,-0.58*u,0.06*u,-0.42*u); c.closePath(); c.fill();
        c.fillStyle='#b8752a'; for(const [x,y] of [[-0.02,-0.48],[0.025,-0.56],[-0.015,-0.64]]){ ell(c,x*u+lean*u*((-0.42-y)/0.3),y*u,0.02*u,0.016*u); c.fill(); } c.restore(); },
      body:(c,u)=>{ c.fillStyle='#b8752a'; for(const [x,y,r] of [[-0.1,-0.34,0.03],[0.09,-0.3,0.028],[-0.06,-0.18,0.024],[0.11,-0.17,0.022],[0.0,-0.42,0.02]]){ ell(c,x*u,y*u,r*u,r*u*0.8,0.4); c.fill(); } },
      headTop:(c,u,hy)=>{ for(const s of [-1,1]){ c.strokeStyle='#c98d2a'; c.lineWidth=0.02*u; c.beginPath(); c.moveTo(s*0.06*u,hy-0.17*u); c.lineTo(s*0.07*u,hy-0.26*u); c.stroke(); c.fillStyle='#7a4a1a'; ell(c,s*0.07*u,hy-0.27*u,0.022*u,0.022*u); c.fill();
        c.fillStyle='#f5c35a'; ell(c,s*0.22*u,hy-0.08*u,0.06*u,0.03*u,s*0.4); c.fill(); } c.fillStyle='#b8752a'; ell(c,-0.12*u,hy-0.1*u,0.03*u,0.024*u); c.fill(); ell(c,0.13*u,hy-0.06*u,0.026*u,0.02*u); c.fill(); }, call:'hum'},
    dino:{smooth:true, fur:['#9fe3a0','#4cbb6a','#2a7a40'], belly:'#e8f8c8', muzzle:'#bdf0b8', muzzle2:'#8fd896', pad:'#e8f8c8', nose:'#2a5a30', eyes:{eye:'#e0a020', eye2:'#7a4a06'},
      earsBack:(c,u,hy,m)=>{ for(let i=0;i<4;i++){ const a=-0.9+i*0.6; c.fillStyle=i%2 ? '#ff9a5a' : '#ffc04a'; c.save(); c.translate(Math.sin(a)*0.2*u,hy-0.2*u+Math.abs(Math.sin(a))*0.08*u); c.rotate(a*0.7); c.beginPath(); c.moveTo(-0.035*u,0.02*u); c.lineTo(0,-0.07*u); c.lineTo(0.035*u,0.02*u); c.closePath(); c.fill(); c.restore(); } },
      tail:(c,u,m)=>{ const sw=m.hair*0.08*u; c.save(); c.fillStyle=lin(c,0.05*u,-0.2*u,0.36*u,-0.1*u,[[0,'#4cbb6a'],[1,'#2a7a40']]); c.beginPath(); c.moveTo(0.05*u,-0.3*u); c.quadraticCurveTo(0.3*u,-0.22*u,0.4*u+sw,-0.08*u); c.quadraticCurveTo(0.26*u,-0.1*u,0.05*u,-0.14*u); c.closePath(); c.fill();
        c.fillStyle='#ffc04a'; for(let i=0;i<3;i++){ const x=(0.15+i*0.08)*u+sw*i*0.3, y=(-0.25+i*0.05)*u; c.beginPath(); c.moveTo(x-0.02*u,y+0.02*u); c.lineTo(x,y-0.03*u); c.lineTo(x+0.02*u,y+0.02*u); c.fill(); } c.restore(); },
      tongue:true, call:'rawr'}
  };
  // tiếng kêu tạo bằng Web Audio – ngắn, nhỏ, vui (không doạ)
  const CALLS={squeak:[[900,1300,0.12,'sine'],[1100,1500,0.1,'sine']], grunt:[[180,140,0.18,'triangle']], ooh:[[420,700,0.18,'sine'],[480,820,0.2,'sine']], trumpet:[[380,620,0.35,'sawtooth']],
    growl:[[160,120,0.3,'sawtooth']], roar:[[200,130,0.4,'sawtooth']], honk:[[520,440,0.16,'square'],[520,440,0.16,'square']], quack:[[340,260,0.14,'sawtooth'],[340,260,0.14,'sawtooth']],
    ribbit:[[220,300,0.08,'square'],[200,320,0.1,'square']], yip:[[700,1100,0.08,'triangle'],[760,1200,0.08,'triangle']], hum:[[260,320,0.3,'sine']], rawr:[[240,170,0.32,'sawtooth']]};
  function call(ctx, dest, kind, vol){ const L=CALLS[kind]; if(!ctx || !L) return 0; let t=ctx.currentTime+0.02;
    L.forEach(([f0,f1,d,type])=>{ const o=ctx.createOscillator(), g=ctx.createGain(), f=ctx.createBiquadFilter(); o.type=type; o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(f1,t+d);
      f.type='lowpass'; f.frequency.value=type==='sine' ? 4000 : 1800; g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol||0.18,t+0.02); g.gain.exponentialRampToValueAtTime(0.0001,t+d);
      o.connect(f); f.connect(g); g.connect(dest); o.start(t); o.stop(t+d+0.02); t+=d+0.05; }); return L.length; }
  const out={};
  Object.keys(A).forEach(k=>{ const S=A[k]; out['buddy-'+k]={draw:(c,h,t,b)=>plush(c,h,t,b,S), aspect:k==='giraffe' ? 0.56 : 0.66, motion, call:S.call}; });
  Object.defineProperty(out, '_call', {value:call, enumerable:false});
  return out;
})();
/* món trong khay 👸 Bạn nhảy (đọc tên Việt rồi Anh) */
const STUDIO_ANIMAL_ITEMS = [
  {id:'buddy-rabbit',   group:'buddy', vi:'thỏ',            en:'rabbit',   ipa:'/ˈræbɪt/',    ic:'🐇', c:'#f4f2fa'},
  {id:'buddy-panda',    group:'buddy', vi:'gấu trúc',       en:'panda',    ipa:'/ˈpændə/',    ic:'🐼', c:'#ececec'},
  {id:'buddy-monkey',   group:'buddy', vi:'khỉ',            en:'monkey',   ipa:'/ˈmʌŋki/',    ic:'🐒', c:'#d9a878'},
  {id:'buddy-elephant', group:'buddy', vi:'voi',            en:'elephant', ipa:'/ˈelɪfənt/',  ic:'🐘', c:'#c4cad6'},
  {id:'buddy-tiger',    group:'buddy', vi:'hổ',             en:'tiger',    ipa:'/ˈtaɪɡər/',   ic:'🐯', c:'#ffc068'},
  {id:'buddy-lion',     group:'buddy', vi:'sư tử',          en:'lion',     ipa:'/ˈlaɪən/',    ic:'🦁', c:'#ffd77a'},
  {id:'buddy-penguin',  group:'buddy', vi:'chim cánh cụt',  en:'penguin',  ipa:'/ˈpeŋɡwɪn/',  ic:'🐧', c:'#c9d3e6'},
  {id:'buddy-duck',     group:'buddy', vi:'vịt',            en:'duck',     ipa:'/dʌk/',       ic:'🦆', c:'#fff38a'},
  {id:'buddy-frog',     group:'buddy', vi:'ếch',            en:'frog',     ipa:'/frɑːɡ/',     ic:'🐸', c:'#a6f07a'},
  {id:'buddy-fox',      group:'buddy', vi:'cáo',            en:'fox',      ipa:'/fɑːks/',     ic:'🦊', c:'#ffae63'},
  {id:'buddy-giraffe',  group:'buddy', vi:'hươu cao cổ',    en:'giraffe',  ipa:'/dʒəˈræf/',   ic:'🦒', c:'#ffe39a'},
  {id:'buddy-dino',     group:'buddy', vi:'khủng long',     en:'dinosaur', ipa:'/ˈdaɪnəsɔːr/', ic:'🦕', c:'#9fe3a0'}
];
if(typeof STUDIO_CHARS==='object') Object.keys(STUDIO_ANIMALS).forEach(k=>{ STUDIO_CHARS[k]=STUDIO_ANIMALS[k]; });
// khay đọc STUDIO_ANIMAL_ITEMS qua Studio.allItems() / item0() (STUDIO_ITEMS giữ 27 món khớp docs/studio-hinh-AI.md)
