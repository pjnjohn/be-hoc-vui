'use strict';
/* =========================================================
   🎮 EW6 (bản 225) – bốn kiểu chơi mới trong cửa Chơi của Thế giới tiếng Anh (chỉ nạp khi mở)
   - 🔍 find: tìm trong tranh  · 🖍️ paint: tô theo lời cáo  · 🎈 balloon: bóng bay từ  · 🎁 box: hộp quà bí mật
   - Dùng enwPool(topic.words) nên chạy cho mọi chủ đề. Mỗi lượt 6 lần hỏi rồi dừng yên ("Xong rồi! Bye-bye!").
   - Không âm báo sai, không đồng hồ, không ⭐. Chạm nhầm = nghe thêm một từ (cáo gọi tên món bé chạm).
   - Khung câu cố định (tools/en_check kiểm): Where is the {w}? · The {w}! · That's a {w}! · Make the {w} {color}! · Oh, a {color} {w}! Funny! · What's in the box? · It's a {w}!
   ========================================================= */
const EnPlay = {
  ROUNDS:6,
  /* tiếng kêu / âm thanh của từ (gợi ý hộp quà, lời khen ở trò tìm) */
  SOUND:{cat:'Meow!', dog:'Woof woof!', duck:'Quack quack!', cow:'Moo!', pig:'Oink oink!', frog:'Ribbit!', bird:'Tweet tweet!', fish:'Blub blub!', sheep:'Baa!', horse:'Neigh!', lion:'Roar!', chicken:'Cluck cluck!', hen:'Cluck cluck!', mouse:'Squeak!', bee:'Buzz!', owl:'Hoot hoot!', monkey:'Ooh ooh ah ah!', elephant:'Toot!', tiger:'Roar!', snake:'Hiss!', car:'Beep beep!', bus:'Beep beep!', train:'Choo choo!', bell:'Ding dong!', drum:'Boom boom!', clock:'Tick tock!', phone:'Ring ring!', ball:'Boing boing!', plane:'Zoom!', boat:'Splash!'},
  /* vật nền trong tranh tìm đồ (chạm thì cáo gọi tên) */
  BG:[['🌳','tree'],['🌼','flower'],['☁️','cloud'],['🍄','mushroom'],['☀️','sun'],['🌷','tulip']],
  COLORS:[['#ff3b30','red'],['#0a5bd8','blue'],['#ffd60a','yellow'],['#34c759','green'],['#ff9500','orange'],['#ff6fb5','pink'],['#af52de','purple'],['#9a5b2e','brown']],
  isCol(w){ return String(w[0])[0]==='#'; },
  the(w){ return this.isCol(w) ? w[1] : 'the '+w[1]; },          // "the frog" · màu: "red"
  a(w){ return this.isCol(w) ? w[1] : (/^[aeiou]/i.test(w[1]) ? 'an ' : 'a ')+w[1]; },
  /* ---- khung chung: bong bóng cáo + chấm tiến độ + kết thúc yên tĩnh ---- */
  frame(ctx, cls){ const area=el('div','ewgame '+cls), bub=el('div','ewbub ewfox'), dots=el('div','ewdots', '<i></i>'.repeat(this.ROUNDS)); ctx.root.append(dots, bub, area);
    const S={area, bub, dots, n:0, alive:()=>ctx.alive() && area.isConnected,
      fox:(en, vi)=>{ bub.innerHTML=`${enwFox()}<span>${vi ? tr(vi, en)+' ' : ''}<b class="ewen">${en}</b></span>`; animateOnce(bub, 'mg-pop'); return say(vi ? [tr(vi, ''), {lang:'en', text:en}].filter(x=>x) : [{lang:'en', text:en}]); },
      step:()=>{ if(S.n<S.dots.children.length) S.dots.children[S.n].classList.add('on'); S.n++; return S.n<=EnPlay.ROUNDS; },
      end:()=>{ area.dataset.done='1'; area.innerHTML=''; S.fox('Bye-bye!', 'Xong rồi!'); if(typeof markToday==='function') markToday('enworld'); ctx.end(area); }};
    return S; },
  /* 🔍 Tìm trong tranh */
  find(ctx){ const S=this.frame(ctx, 'ewfind'), W=ctx.words.slice(0, 7), sc=el('div','ewfscene'); S.area.appendChild(sc);
    const things=[...W.map(w=>({w, bg:false})), ...this.BG.slice(0, Math.max(2, 9-W.length)).map(b=>({w:[b[0], b[1], b[1]], bg:true}))];
    /* chỗ đặt: lưới 4×3 xáo trộn + lệch nhẹ (không chồng nhau, không ra ngoài) */
    const port=innerWidth<innerHeight, C=port ? 3 : 4, Rw=port ? 4 : 3; if(port) sc.classList.add('port');   // điện thoại dọc: 3 cột × 4 hàng
    const cells=[]; for(let r=0;r<Rw;r++) for(let c=0;c<C;c++) cells.push([c, r]); cells.sort(()=>Math.random()-.5);
    let target=null, hint=0, last=null;
    things.forEach((o, i)=>{ const [c, r]=cells[i % cells.length], b=el('button','ewfit'+(o.bg ? ' bg' : ''), enwPic(o.w, 'ewfpic')); b.dataset.w=o.w[1];
      b.style.left=(3+c*(94/C)+Math.random()*(port ? 4 : 6))+'%'; b.style.top=(3+r*(94/Rw)+Math.random()*(port ? 3 : 6))+'%'; b.setAttribute('aria-label', o.w[1]);
      b.onclick=()=>{ if(!target || !S.alive() || sc.dataset.busy) return; clearTimeout(hint); b.classList.remove('ewhint');
        if(o.w===target){ sc.dataset.busy='1'; EnSeen.ask(target[1], !sc.dataset.miss); EnSeen.add(target[1]); sfx.good(); animateOnce(b, 'ewjump'); burstAt(b, 8);
          const snd=EnPlay.SOUND[target[1]]; S.fox(`The ${target[1]}!`+(snd ? ' '+snd : '')).then(()=>setTimeout(()=>{ delete sc.dataset.busy; ask(); }, 500)); }
        else { sc.dataset.miss='1'; sfx.tap(); animateOnce(b, 'ewjump'); S.fox(`That's ${EnPlay.a(o.w)}!`).then(()=>{ if(S.alive() && target) S.fox(`Where is ${EnPlay.the(target)}?`); arm(); }); } };
      sc.appendChild(b); });
    const arm=()=>{ clearTimeout(hint); hint=setTimeout(()=>{ if(!S.alive() || !target) return; const t=sc.querySelector(`.ewfit[data-w="${CSS.escape(target[1])}"]`); if(t) t.classList.add('ewhint'); }, 10000); };
    const ask=()=>{ if(!S.alive()) return; if(!S.step()){ target=null; return S.end(); }
      delete sc.dataset.miss; target=EnSeen.order(W.filter(w=>w!==last))[0]; last=target; sc.dataset.target=target[1]; S.fox(`Where is ${EnPlay.the(target)}?`); arm(); };
    ask(); },
  /* 🖍️ Tô theo lời cáo: tranh nét Phòng vẽ có vật của chủ đề (chủ đề Màu sắc dùng mọi tranh) */
  pics(words){ if(typeof PICS==='undefined') return []; const colors=words.every(w=>this.isCol(w)); return PICS.filter(p=>!p.blank && !p.half && p.en && (colors || words.some(w=>new RegExp('\\b'+w[1]+'\\b','i').test(p.en)))); },
  paint(ctx){ const S=this.frame(ctx, 'ewpaint'), P=this.pics(ctx.words); if(!P.length) return S.end();
    const pic=P[Math.floor(Math.random()*P.length)], colors=ctx.words.every(w=>this.isCol(w)), obj=colors ? pic.en.replace(/^(the|a|an) /,'') : ctx.words.find(w=>new RegExp('\\b'+w[1]+'\\b','i').test(pic.en))[1];
    const pool=colors ? ctx.words.map(w=>[w[0], w[1]]) : this.COLORS, N=600;
    const box=el('div','ewpbox'), cc=document.createElement('canvas'), lc=document.createElement('canvas'); cc.width=cc.height=lc.width=lc.height=N; lc.className='lines'; box.append(cc, lc);
    const pens=el('div','ewpens'); S.area.append(box, pens);
    const cx=cc.getContext('2d'), lx=lc.getContext('2d'); cx.fillStyle='#fff'; cx.fillRect(0, 0, N, N);
    lx.save(); lx.scale(N/800, N/800); lx.lineWidth=9; lx.lineCap='round'; lx.lineJoin='round'; lx.strokeStyle='#2d2d3a'; try{ pic.draw(lx); }catch(e){} lx.restore();
    const L=lx.getImageData(0, 0, N, N).data; let pen=pool[0][0], want=null, reminded=false, last=null, id='enw-'+pic.en+'-'+Date.now();
    pool.forEach(([c, nm])=>{ const b=el('button','ewpen'); b.style.background=c; b.dataset.c=c; b.dataset.n=nm; b.setAttribute('aria-label', nm);
      b.onclick=()=>{ sfx.tap(); pen=c; [...pens.children].forEach(x=>x.classList.toggle('on', x===b)); speakRaw(nm, 'en'); }; pens.appendChild(b); });
    pens.firstChild.classList.add('on');
    const fill=(x, y)=>{ x|=0; y|=0; if(x<0||y<0||x>=N||y>=N || L[(y*N+x)*4+3]>=100) return false;
      const img=cx.getImageData(0, 0, N, N), d=img.data, r=parseInt(pen.slice(1,3),16), g=parseInt(pen.slice(3,5),16), bl=parseInt(pen.slice(5,7),16), si=(y*N+x)*4, sr=d[si], sg=d[si+1], sb=d[si+2];
      if(sr===r && sg===g && sb===bl) return false;
      const same=q=>{ const i=q*4; return L[i+3]<100 && Math.abs(d[i]-sr)+Math.abs(d[i+1]-sg)+Math.abs(d[i+2]-sb)<60; }, seen=new Uint8Array(N*N), st=new Int32Array(N*N); let sp=0; const s0=y*N+x; seen[s0]=1; st[sp++]=s0;
      while(sp){ const p=st[--sp], px=p%N; let q; if(px>0){ q=p-1; if(!seen[q] && same(q)){ seen[q]=1; st[sp++]=q; } } if(px<N-1){ q=p+1; if(!seen[q] && same(q)){ seen[q]=1; st[sp++]=q; } }
        if(p>=N){ q=p-N; if(!seen[q] && same(q)){ seen[q]=1; st[sp++]=q; } } if(p<N*N-N){ q=p+N; if(!seen[q] && same(q)){ seen[q]=1; st[sp++]=q; } } }
      for(let p=0;p<N*N;p++) if(seen[p]){ const i=p*4; d[i]=r; d[i+1]=g; d[i+2]=bl; d[i+3]=255; } cx.putImageData(img, 0, 0); return true; };
    const save=()=>{ try{ if(typeof Art==='object'){ const a=document.createElement('canvas'), b=document.createElement('canvas'); a.width=a.height=b.width=b.height=800; a.getContext('2d').drawImage(cc, 0, 0, 800, 800); b.getContext('2d').drawImage(lc, 0, 0, 800, 800); Art.save(id, pic.en, a, b); S.area.dataset.saved='1'; } }catch(e){} };
    box.onclick=e=>{ if(!want || !S.alive()) return; const R=cc.getBoundingClientRect(); if(!fill((e.clientX-R.left)/R.width*N, (e.clientY-R.top)/R.height*N)) return; sfx.tap(); save();
      const nm=(pool.find(p=>p[0]===pen)||[])[1];
      if(pen===want[0] || reminded){ const ok=pen===want[0]; want=null; (ok ? (sfx.good(), S.fox(`The ${obj} is ${nm}!`)) : S.fox(`Oh, a ${nm} ${obj}! Funny!`)).then(()=>setTimeout(ask, 400)); }
      else { reminded=true; S.fox(`Oh, a ${nm} ${obj}! Funny!`).then(()=>{ if(S.alive() && want) S.fox(`Make the ${obj} ${want[1]}!`); }); } };
    const ask=()=>{ if(!S.alive()) return; if(!S.step()) return S.end(); reminded=false; want=pool.filter(p=>p!==last)[Math.floor(Math.random()*(pool.length-1))] || pool[0]; last=want; S.area.dataset.want=want[1]; S.fox(`Make the ${obj} ${want[1]}!`); };
    ask(); },
  /* 🎈 Bóng bay từ: 3–4 bóng có hình bay lên chậm (9 giây), bay hết thì quay lại từ dưới */
  balloon(ctx){ const S=this.frame(ctx, 'ewballoon'), sky=el('div','ewbsky'); S.area.appendChild(sky); let target=null, last=null;
    const COL=['#ffb3c7','#9fd3ff','#ffe08a','#b9f0c9'];
    const launch=()=>{ sky.innerHTML=''; const opts=[target, ...EnSeen.order(ctx.words.filter(w=>w!==target)).slice(0, ctx.words.length>3 ? 3 : 2)].sort(()=>Math.random()-.5);
      opts.forEach((w, i)=>{ const b=el('button','ewbal', `<span class="ewbbody" style="background:${COL[i%4]}">${enwPic(w, 'ewbpic')}</span><i class="ewbstr"></i>`); b.dataset.w=w[1]; b.setAttribute('aria-label', w[1]);
        b.style.left=(6+i*(88/opts.length))+'%'; b.style.animationDelay=(-i*1.3)+'s';
        b.onclick=()=>{ if(!target || !S.alive() || sky.dataset.busy) return;
          if(w===target){ sky.dataset.busy='1'; EnSeen.ask(w[1], !sky.dataset.miss); EnSeen.add(w[1]); sfx.good(); b.classList.add('pop'); burstAt(b, 14); S.fox(`${w[1][0].toUpperCase()+w[1].slice(1)}!`).then(()=>setTimeout(()=>{ delete sky.dataset.busy; ask(); }, 500)); }
          else { sky.dataset.miss='1'; sfx.tap(); animateOnce(b, 'ewjump'); S.fox(`That's ${EnPlay.a(w)}!`).then(()=>{ if(S.alive() && target) speakRaw(target[1], 'en'); }); } };
        sky.appendChild(b); }); };
    const ask=()=>{ if(!S.alive()) return; if(!S.step()){ target=null; sky.innerHTML=''; return S.end(); }
      delete sky.dataset.miss; target=EnSeen.order(ctx.words.filter(w=>w!==last))[0]; last=target; sky.dataset.target=target[1]; launch(); S.fox(target[1]); };
    ask(); },
  /* 🎁 Hộp quà bí mật: hộp rung, gợi ý tiếng kêu (hoặc chữ cái đầu), rồi hé một góc hình; bé chọn 1 trong 3 tranh */
  box(ctx){ const S=this.frame(ctx, 'ewbox'); let target=null, last=null;
    const ask=()=>{ if(!S.alive()) return; if(!S.step()) return S.end(); S.area.innerHTML='';
      target=EnSeen.order(ctx.words.filter(w=>w!==last))[0]; last=target; S.area.dataset.target=target[1];
      const gift=el('div','ewgift', `<span class="ewgpeek">${enwPic(target, 'ewgpic')}</span><span class="ewglid">🎁</span>`), opts=el('div','ewopts');
      const choices=[target, ...EnSeen.order(ctx.words.filter(w=>w!==target)).slice(0, 2)].sort(()=>Math.random()-.5);
      S.area.append(gift, opts); gift.classList.add('shake');
      const snd=EnPlay.SOUND[target[1]], clue=snd ? snd : EnPlay.isCol(target) ? `It's a colour.` : `It starts with ${target[1][0].toUpperCase()}.`;
      S.fox(`What's in the box?`).then(()=>S.alive() && S.area.dataset.target===target[1] ? S.fox(clue) : 0).then(()=>{ if(S.alive() && S.area.dataset.target===target[1]) gift.classList.add('peek'); });
      let miss=false;
      choices.forEach(c=>{ const b=el('button','ewopt', `${enwPic(c)}<b>${c[1]}</b>`); b.dataset.w=c[1];
        b.onclick=()=>{ if(opts.dataset.done || !S.alive()) return;
          if(c===target){ opts.dataset.done='1'; EnSeen.ask(c[1], !miss); EnSeen.add(c[1]); sfx.good(); gift.classList.add('open'); b.classList.add('right'); burstAt(gift, 12);
            S.fox(`It's ${EnPlay.a(c)}!`).then(()=>setTimeout(ask, 600)); }
          else { miss=true; sfx.tap(); animateOnce(b, 'ewjump'); S.fox(`That's ${EnPlay.a(c)}!`); } };
        opts.appendChild(b); }); };
    ask(); }
};
