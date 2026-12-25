'use strict';
/* =========================================================
   🏠 GÓC CỦA BÉ (màn chính) – căn phòng nhỏ bày những thứ bé tự làm ra: tranh bé tô (Phòng vẽ), bạn công chúa bé trang điểm,
   tác phẩm Bé thiết kế, sticker mới nhất. Chạm món nào thì mở lại đúng món đó để làm tiếp.
   Gấu ở trong phòng có một LỜI NHỜ NHỎ ("Tớ muốn treo tranh con cá ở đây!"): làm hay không tuỳ bé, không sao, không rương,
   không đếm ngày, không tự nhắc lại. Làm xong thì món đó hiện ngay trong phòng và gấu cảm ơn.
   Ảnh nạp sau khi màn chính đã hiện (không chặn giao diện), tối đa 4 ảnh nhỏ. Lưu riêng từng bé ở store 'corner'.
   ========================================================= */
const Corner = {
  MAX: 4,
  want: null,      // Phòng vẽ đọc khi mở: {pic: tên tranh gốc ('' = trang trắng), id: mã tranh đã lưu (nếu tô tiếp)}
  urls: [],
  take(){ const w=this.want; this.want=null; return w; },
  data(){ const d=store.get('corner', null); return d && typeof d==='object' && !Array.isArray(d) ? d : {}; },
  save(d){ store.set('corner', d); },
  has(id){ return availGames().includes(id); },
  /* tranh có thể nhờ bé tô: tranh có hình (không phải trang trắng), chưa có trong bộ sưu tập của bé */
  askable(done){ return PICS.map((p,i)=>i).filter(i=>!PICS[i].blank && !PICS[i].half && !done.includes(PICS[i].en)); },
  /* chọn lời nhờ tiếp theo: lần đầu là một bức tranh; rồi tới bạn công chúa, căn phòng (nếu bé chưa làm); còn lại là tranh */
  nextAsk(d, donePics){
    const n=+d.n||0;
    if(n>=1 && this.has('princess') && !Mini.get('princess', null) && !(d.skip||[]).includes('princess')) return {t:'princess'};
    if(n>=2 && this.has('design') && !(Mini.get('designs', [])||[]).length && !(d.skip||[]).includes('design')) return {t:'design'};
    if(this.has('color')){ const L=this.askable(donePics); if(L.length) return {t:'pic', pic:PICS[L[Math.floor(Math.random()*L.length)]].en}; }
    return null;
  },
  askOk(a){ return a && (a.t==='princess' ? this.has('princess') : a.t==='design' ? this.has('design') : a.t==='pic' && this.has('color') && PICS.some(p=>p.en===a.pic)); },
  askDone(a, donePics){ return a.t==='pic' ? donePics.includes(a.pic) : a.t==='princess' ? !!Mini.get('princess', null) : (Mini.get('designs', [])||[]).length>0; },
  askText(a){
    if(a.t==='princess') return tr('Phòng mình chưa có bạn công chúa. Bé tạo một bạn nhé!','Our room has no princess yet. Will you make one?');
    if(a.t==='design') return tr('Bé trang trí giúp tớ một căn phòng thật đẹp nhé!','Will you decorate a lovely room for me?');
    const p=PICS.find(x=>x.en===a.pic); return tr(`Tớ muốn treo tranh ${p.vi} ở đây. Bé tô giúp tớ nhé!`, `I would love a picture of ${p.en.replace(/^(the|a|an) /i,'')} here. Will you colour it?`);
  },
  thanks(){ return tr(pick(['Cảm ơn bé! Phòng mình đẹp hẳn lên rồi!','Ôi, đẹp quá! Tớ thích lắm!','Bé khéo tay quá! Tớ treo lên ngay đây!']), pick(['Thank you! Our room looks lovely now!','Wow, so pretty! I love it!','You are so clever! I will hang it up right away!'])); },
  go(a){
    sfx.boing();
    if(a.t==='pic'){ this.want={pic:a.pic}; openGame('color'); }
    else openGame(a.t);
  },
  /* nét của một tranh gốc, vẽ nhỏ (dùng cho ô "gấu nhờ") */
  lineThumb(p, S){
    const t=document.createElement('canvas'); t.width=t.height=S; const x=t.getContext('2d');
    try{ x.scale(S/800, S/800); x.lineWidth=16; x.lineCap='round'; x.lineJoin='round'; x.strokeStyle='#2d2d3a'; x.save(); p.draw(x); x.restore(); }catch(e){}
    x.setTransform(1,0,0,1,0,0); x.globalCompositeOperation='destination-over'; x.fillStyle='#fff'; x.fillRect(0,0,S,S);
    return t;
  },
  frame(cls, label, fn){ const b=el('button','cn-it '+cls); b.setAttribute('aria-label', label); b.onclick=()=>{ sfx.boing(); fn(); }; return b; },
  free(){ this.urls.forEach(u=>{ try{ URL.revokeObjectURL(u); }catch(e){} }); this.urls=[]; },
  /* dựng dải "Góc của bé" vào màn chính; trả về null nếu bé không có trò sáng tạo nào được bật */
  render(){
    this.free();
    const canPaint=this.has('color'), canPr=this.has('princess'), canDz=this.has('design');
    if(!canPaint && !canPr && !canDz) return null;
    const sec=el('section','corner'), bear=el('button','cn-bear','🐻'), ask=el('button','cn-ask'), wall=el('div','cn-wall');
    sec.setAttribute('aria-label', tr('Góc của bé','My corner'));
    bear.setAttribute('aria-label', tr('Gấu','Bear'));
    ask.hidden=true; sec.append(bear, ask, wall);
    let cur=null;
    const sayAsk=()=>{ animateOnce(bear,'cn-hop'); if(cur){ animateOnce(ask,'cn-hop'); say(this.askText(cur)); } else say(tr('Đây là góc của bé. Bé làm gì đẹp, tớ bày hết ở đây!','This is your corner. Everything you make goes here!')); };
    bear.onclick=()=>{ sfx.pop(); sayAsk(); };
    const showAsk=a=>{
      cur=a; ask.innerHTML=''; ask.hidden=!a; if(!a) return;
      ask.setAttribute('aria-label', plain(this.askText(a)));
      if(a.t==='pic'){ const p=PICS.find(x=>x.en===a.pic); ask.appendChild(this.lineThumb(p, 120)); }
      else ask.appendChild(el('span','cn-big', a.t==='princess' ? '👸' : '🛋️'));
      ask.appendChild(el('span','cn-plus','➕'));
      ask.onclick=()=>this.go(a);
    };
    /* bạn công chúa và căn phòng bé thiết kế: có rồi thì bày ra (vẽ sau một nhịp để không chặn màn chính) */
    const prD=canPr ? Mini.get('princess', null) : null;
    if(prD){ const cv=document.createElement('canvas'); cv.width=cv.height=160; const b=this.frame('cn-pr', tr('Công chúa của bé','Your princess'), ()=>openGame('princess')); b.appendChild(cv); wall.appendChild(b);
      setTimeout(()=>{ if(sec.isConnected) try{ prDraw(cv, prClean(prD)); }catch(e){} }, 60); }
    const W=canDz ? (Mini.get('designs', [])||[]) : [];
    if(W.length){ const w=W[0], th=typeof dzTheme==='function' ? dzTheme(w.d && w.d.theme || w.theme) : null, d=w.d||w;
      const es=(d.items||[]).slice(0,3).map(it=>it.e).join('') || (d.L ? Object.values(d.L).slice(0,3).join('') : '');
      const b=this.frame('cn-dz', tr('Bé thiết kế','My design'), ()=>openGame('design'));
      b.innerHTML=`<span class="cn-big">${(th && th.ic) || '🎨'}</span><span class="cn-sm">${es}</span>`; wall.appendChild(b); }
    const myLv=this.has('logic') && typeof lgMine==='function' ? lgMine() : [];
    if(myLv.length){ const it=myLv[0], b=this.frame('cn-lv', tr('Màn bé dựng','My level'), ()=>{ LG.want={mine:it.id}; openGame('logic'); }); b.appendChild(lgMini(lgUnpack(it.l))); wall.appendChild(b); }
    const own=typeof Stk==='object' ? Stk.owned() : [];
    if(own.length){ const b=this.frame('cn-stk', tr('Sticker của bé','My stickers'), ()=>openStickerBook()); b.innerHTML=`<span class="cn-shelf">${own.slice(-3).join('')}</span>`; wall.appendChild(b); }
    /* tranh bé tô: đọc IndexedDB sau khi màn chính đã hiện */
    const first=wall.firstChild;
    const fill=recs=>{
      if(!sec.isConnected) return;
      const donePics=recs.map(r=>r.pic).filter(Boolean);
      if(canPaint){
        recs.filter(r=>r.thumb && (r.pic ? PICS.some(p=>p.en===r.pic) : true)).slice(0, this.MAX).forEach(r=>{
          const u=URL.createObjectURL(r.thumb); this.urls.push(u);
          const p=r.pic ? PICS.find(x=>x.en===r.pic) : null, im=new Image(); im.alt=''; im.src=u;
          const b=this.frame('cn-art', p ? tr(p.vi,p.en) : tr('Tranh tự vẽ','Free drawing'), ()=>{ this.want={pic:r.pic||'', id:r.id}; openGame('color'); });
          b.dataset.pic=r.pic||''; b.appendChild(im); wall.insertBefore(b, first);
        });
        if(!recs.length){ const b=this.frame('cn-art cn-empty', tr('Bé tô một bức tranh nhé','Colour a picture'), ()=>openGame('color')); b.innerHTML='<span class="cn-big">🖼️</span><span class="cn-plus">➕</span>'; wall.insertBefore(b, first); }
      }
      /* lời nhờ của gấu */
      const d=this.data(); let a=this.askOk(d.ask) ? d.ask : null, thanked=false;
      if(a && this.askDone(a, donePics)){
        d.n=(+d.n||0)+1; a=null; thanked=true;
        const hit=d.ask.t==='pic' ? wall.querySelector('.cn-art[data-pic="'+String(d.ask.pic).replace(/"/g,'')+'"]') : wall.querySelector(d.ask.t==='princess' ? '.cn-pr' : '.cn-dz');
        if(hit){ hit.classList.add('cn-new'); try{ burstAt(hit, 14); }catch(e){} }
        sfx.good(); animateOnce(bear,'cn-hop'); later(()=>say(this.thanks()), 350);
      }
      if(!a){ a=this.nextAsk(d, donePics); d.ask=a; this.save(d); }
      showAsk(a);
      sec.dataset.ready='1'; if(thanked) sec.dataset.thanked='1';
    };
    setTimeout(()=>{ if(!sec.isConnected) return; (canPaint ? Promise.resolve(Art.busy).then(()=>Art.recent(30)) : Promise.resolve([])).then(fill, ()=>fill([])); }, 30);
    return sec;
  }
};
