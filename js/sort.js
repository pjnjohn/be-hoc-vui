'use strict';
/* =========================================================
   9. PHÂN LOẠI: kéo hình vào đúng nhóm
   ========================================================= */
/* ----- 🔄 ĐỔI LUẬT (bản 289, NT1): cùng một thẻ, lúc xếp theo màu, lúc theo hình, lúc theo cỡ -----
   Hình vẽ SVG, hai màu có hoạ tiết khác nhau (chấm / sọc). Mức 'sortRule' {lv, good, bad} theo bé. Tiền tố CSS: sr- . Lời CHỜ DUYỆT */
const SR_COL = [[['#3f7fd0','xanh','blue'],['#f08a2c','cam','orange']], [['#8a5cc7','tím','purple'],['#f2c230','vàng','yellow']]];
const SR_SHP = [[['rabbit','con thỏ','rabbit','Thỏ'],['boat','cái thuyền','boat','Thuyền']], [['fish','con cá','fish','Cá'],['house','ngôi nhà','house','Nhà']], [['flower','bông hoa','flower','Hoa'],['star','ngôi sao','star','Sao']]];
const SR_PATH = {
  rabbit:'<ellipse cx="38" cy="27" rx="9" ry="22"/><ellipse cx="62" cy="27" rx="9" ry="22"/><circle cx="50" cy="64" r="28"/>', boat:'<path d="M12 62h76l-14 26H26z"/><path d="M52 10v46h30z"/><path d="M46 20v36H20z"/>',
  fish:'<ellipse cx="42" cy="50" rx="32" ry="22"/><path d="M68 50l24-20v40z"/>', house:'<path d="M50 10L90 46H10z"/><path d="M20 48h60v40H20z"/>',
  flower:'<circle cx="50" cy="26" r="17"/><circle cx="74" cy="43" r="17"/><circle cx="65" cy="71" r="17"/><circle cx="35" cy="71" r="17"/><circle cx="26" cy="43" r="17"/><circle cx="50" cy="51" r="16"/>', star:'<path d="M50 7l13 28 31 4-23 21 6 31-27-15-27 15 6-31L6 39l31-4z"/>' };
const SR_RULE = {c:['🎨','MÀU','COLOUR'], s:['🔷','HÌNH','SHAPE'], z:['📏','CỠ','SIZE']};
const SortRule = {
  st(){ const s=store.get('sortRule', null), l=levelNum(); return s && s.lv>=1 && s.lv<=4 ? s : {lv:l===0 ? 1 : l<=2 ? 2 : 3, good:0, bad:0}; },
  end(miss){ const s=Object.assign({}, this.st()); if(miss<=1){ s.good++; s.bad=0; } else if(miss>=4){ s.bad++; s.good=0; } else s.good=s.bad=0;
    if(s.good>=2){ s.lv=Math.min(4, s.lv+1); s.good=0; } if(s.bad>=2){ s.lv=Math.max(1, s.lv-1); s.bad=0; } store.set('sortRule', s); return s; },
  /* các thẻ của một lượt: r = luật, c/s/z = 0|1 (cũng là số giỏ đúng theo chiều đó). Màu và hình luôn chỉ về hai giỏ khác nhau */
  deck(lv){ let R; if(lv===1) R='cccccsssss'; else if(lv===2) R='ccccssssccccssss'; else { const src=lv===3 ? 'cccccsssss' : 'ccccsssszzzz'; do R=shuffle([...src]).join(''); while(/(.)\1\1/.test(R)); }
    let last=-1, run=0; return [...R].map(r=>{ let c=randInt(0, 1); const t=r==='c' ? c : r==='s' ? 1-c : -1; if(t>=0 && t===last && run>=2) c=1-c; const z=lv===4 ? randInt(0, 1) : 0, k={r, c, s:1-c, z}, b=k[r]; run=b===last ? run+1 : 1; last=b; return k; }); },
  svg(col, shp, small){ const id='srp'+col[0].slice(1), dots=col[1]==='xanh' || col[1]==='tím'; return `<svg viewBox="0 0 100 100" class="sr-svg${small ? ' sm' : ''}" aria-hidden="true"><defs><pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse"${dots ? '' : ' patternTransform="rotate(45)"'}><rect width="14" height="14" fill="${col[0]}"/>${dots ? '<circle cx="7" cy="7" r="2.6" fill="#fff" opacity=".75"/>' : '<rect width="4" height="14" fill="#fff" opacity=".6"/>'}</pattern></defs><g fill="url(#${id})" stroke="#3a3550" stroke-width="2.5" stroke-linejoin="round">${SR_PATH[shp[0]]}</g></svg>`; }
};
function sortModeBar(mode, set){
  const bar=el('div','msize sr-bar'); [['group','🧺','Theo nhóm','By group'],['rule','🔄','Đổi luật','Switch rules']].forEach(([id, ic, vi, en])=>{ const b=el('button','msz'+(id===mode ? ' on' : ''), `${ic} <b>${tr(vi, en)}</b>`); b.dataset.m=id; b.onclick=()=>{ if(id===mode) return; sfx.tap(); set(id); }; bar.appendChild(b); });
  return bar; }
function buildSortRule(stage, setMode, rebuild){
  const lv=SortRule.st().lv, C=pick(SR_COL), H=pick(SR_SHP), deck=SortRule.deck(lv), cue=lv>=3; let i=0, busy=false, miss=0, cardMiss=false, card=null;
  const root=el('div','sr'), bar=sortModeBar('rule', setMode), lvs=el('div','sr-lvs'), main=el('div','sr-main'), ruleBox=el('button','sr-rule'), hold=el('div','sr-hold');
  [1,2,3,4].forEach(n=>{ const b=el('button','sr-lv'+(n===lv ? ' on' : ''), String(n)); b.setAttribute('aria-label', tr('Mức ','Level ')+n); b.onclick=()=>{ if(n===lv) return; sfx.tap(); store.set('sortRule', {lv:n, good:0, bad:0}); rebuild(); }; lvs.appendChild(b); });
  bar.appendChild(lvs); const bins=[0,1].map(k=>{ const b=el('button','sr-bin b'+k, SortRule.svg(C[k], H[k], lv===4 && k===1)); b.setAttribute('aria-label', tr(`${H[k][1]} màu ${C[k][1]}`, `${C[k][2]} ${H[k][2]}`)); b.onclick=()=>drop(k); return b; });
  main.append(ruleBox, hold, ...bins); root.append(bar, main); stage.appendChild(root);
  const name=r=>tr(SR_RULE[r][1], SR_RULE[r][2]), legend=lv===4 ? ['c','s','z'] : ['c','s'];
  const paintRule=flip=>{ const r=deck[i].r; ruleBox.dataset.r=r; ruleBox.innerHTML=cue ? legend.map(x=>`<span class="sr-key k-${x}">${SR_RULE[x][0]} ${name(x)}</span>`).join('') : `${SR_RULE[r][0]} <b>${name(r)}</b>`; if(flip) animateOnce(ruleBox, 'sr-flip'); };
  const intro=()=>cue ? tr('Thẻ viền sao thì xếp theo MÀU. Thẻ không viền thì xếp theo HÌNH.','Star border: sort by COLOUR. No border: sort by SHAPE.')+(lv===4 ? tr(' Thẻ viền chấm thì xếp theo CỠ.',' Dotted border: sort by SIZE.') : '') : tr(`Mình chơi trò ${name(deck[i].r)} nhé!`, `Let's play the ${name(deck[i].r)} game!`);
  ruleBox.onclick=()=>{ sfx.tap(); say(intro()); };
  const next=()=>{ hold.innerHTML=''; const k=deck[i]; cardMiss=false; card=el('div','sr-card'+(cue ? ' q-'+k.r : ''), SortRule.svg(C[k.c], H[k.s], !!k.z)); card.dataset.notap='1'; card.k=k; hold.appendChild(card);
    draggable(card, {onStart(){ card.classList.add('drag'); sfx.tap(); }, onMove(dx, dy, ev){ card.style.transform=`translate(${dx}px,${dy}px)`; bins.forEach(b=>b.classList.toggle('hot', hit(b, ev))); },
      onDrop(x, y, ev){ card.classList.remove('drag'); card.style.transform=''; bins.forEach(b=>b.classList.remove('hot')); const b=bins.findIndex(b=>hit(b, ev)); if(b>=0) drop(b); }}); };
  const hit=(b, ev)=>{ const r=b.getBoundingClientRect(); return ev.clientX>=r.left && ev.clientX<=r.right && ev.clientY>=r.top && ev.clientY<=r.bottom; };
  const glow=k=>bins.forEach((b, j)=>b.classList.toggle('glow', j===k));
  function drop(b){ if(busy || !card) return; const k=deck[i], ok=k[k.r]===b;
    if(!ok){ if(!cardMiss){ cardMiss=true; miss++; } sfx.tap(); animateOnce(ruleBox, 'mg-pop'); if(cue) ruleBox.querySelectorAll('.sr-key').forEach(x=>x.classList.toggle('on', x.classList.contains('k-'+k.r))); glow(k[k.r]);
      const w=k.r==='c' ? tr(`Thẻ này màu ${C[k.c][1]}. Màu ${C[k.c][1]} về với màu ${C[k.c][1]}.`, `This one is ${C[k.c][2]}. ${C[k.c][2]} goes with ${C[k.c][2]}.`) : k.r==='s' ? tr(`Đây là ${H[k.s][1]}. ${H[k.s][3]} về với ${H[k.s][3].toLowerCase()}.`, `This is a ${H[k.s][2]}. It goes with the ${H[k.s][2]}.`) : k.z ? tr('Thẻ này nhỏ. Nhỏ về với nhỏ.','This one is small. Small goes with small.') : tr('Thẻ này to. To về với to.','This one is big. Big goes with big.');
      stage.__said=[tr(`Mình đang chơi trò gì nhỉ? Trò ${name(k.r)}.`, `Which game are we playing? The ${name(k.r)} game.`), w]; say(stage.__said); return; }
    busy=true; glow(-1); sfx.drop(); burstAt(bins[b], 8); animateOnce(bins[b], 'yum'); card.classList.add('in'); track(true, null); i++;
    if(i===deck.length){ SortRule.end(miss); addStar(); sfx.win(); say([praise(), tr('Con đổi luật nhanh ghê!','You switched rules so well!')]); later(()=>Reward.showChest(stage, {again:rebuild, home:goHome}), 1400); return; }
    const sw=!cue && deck[i].r!==deck[i-1].r; later(()=>{ paintRule(sw); next(); busy=false; if(sw) say(tr(`Bây giờ mình chơi trò ${name(deck[i].r)} nhé!`, `Now let's play the ${name(deck[i].r)} game!`)); }, sw ? 700 : 420); }
  stage.__rule={deck, i:()=>i, lv, drop, miss:()=>miss}; paintRule(false); next(); later(()=>say(intro()), 500);
}
function startSort(stage){
  let level=Math.max(0, Math.min(9, +store.get('sortLevel', 0)||0)), onResize=null;
  const setMode=m=>{ store.set('sortMode', m); session++; stopSpeech(); build(); };
  function build(){
    stage.innerHTML=''; window.removeEventListener('resize', onResize);
    if(store.get('sortMode','group')==='rule'){ buildSortRule(stage, setMode, ()=>{ session++; stopSpeech(); build(); }); return; }
    const bar=sortModeBar('group', setMode); stage.appendChild(bar);
    const nCat = level<3 ? 2 : 3, per = nCat===2 ? 3 : 2;
    const cats=shuffle(CATS.slice()).slice(0,nCat);
    const items=shuffle(cats.flatMap(c=>shuffle(c.items.slice()).slice(0,per).map(a=>({a,c}))));
    const bins=el('div','bins'); stage.appendChild(bins);
    const binEls=cats.map(c=>{
      const b=el('div','bin',`<div class="bic a-jelly">${c.ic}</div><div class="bnm">${catName(c)}</div><div class="bgot"></div>`);
      b.cat=c; bins.appendChild(b); return b;
    });
    let done=0;
    const nodes=items.map(({a,c},i)=>{
      const n=el('div','sitem',`<span class="${animOf(a[0],c.anim)}" style="display:inline-block">${pic(a[0])}</span>`);
      n.style.animation=`dropin .5s ${i*0.1}s backwards`;
      n.item=a; n.cat=c; stage.appendChild(n);
      later(()=>tone(600+i*80,0.08,'sine',0,0.1), i*100);
      let ox, oy;
      draggable(n, {
        onStart(){ ox=n.x; oy=n.y; n.classList.add('drag'); sfx.tap(); say([rec(a)]); },
        onMove(dx,dy,ev){ n.x=ox+dx; n.y=oy+dy; place(n); binEls.forEach(b=>b.classList.toggle('hot', inside(b,ev))); },
        onDrop(x,y,ev){
          n.classList.remove('drag'); binEls.forEach(b=>b.classList.remove('hot'));
          const bin=binEls.find(b=>inside(b,ev));
          if(!bin){ n.x=ox; n.y=oy; place(n); return; }
          if(bin.cat===c){
            const br=bin.getBoundingClientRect(), sr=stage.getBoundingClientRect();
            n.locked=true; n.classList.add('in');
            n.x=br.left-sr.left+br.width/2-n.offsetWidth/2; n.y=br.top-sr.top+br.height/2-n.offsetHeight/2; place(n);
            setTimeout(()=>{ n.remove(); bin.querySelector('.bgot').innerHTML+=pic(a[0]); }, 600);
            animateOnce(bin,'yum'); sfx.drop(); burstAt(bin,8); track(true, a[0], nm(a), a[0]);
            if(++done===items.length){
              level++; store.set('sortLevel', Math.min(9, level)); addStar(); sfx.win();
              say([praise(), tr('Bé xếp đúng hết rồi!','Everything is in the right place!')]);
              later(()=>Reward.showChest(stage, {again: build, home: goHome}), 1400);
            } else say(LANG==='en' ? [rec(a), `goes in ${catName(c)}!`] : [rec(a), `thuộc nhóm ${catName(c)}!`]);
          } else {
            n.x=ox; n.y=oy; place(n); sfx.tap(); track(false, a[0], nm(a), a[0]);
            say(LANG==='en' ? [rec(a), `is not in ${catName(bin.cat)}. Try again!`] : [rec(a), `không phải ${catName(bin.cat)}. Bé thử lại nhé!`]);
          }
        }
      });
      return n;
    });
    function inside(b, ev){ const r=b.getBoundingClientRect(); return ev.clientX>=r.left && ev.clientX<=r.right && ev.clientY>=r.top && ev.clientY<=r.bottom; }
    function place(n){ n.style.left=n.x+'px'; n.style.top=n.y+'px'; }
    function layout(){
      const r=stage.getBoundingClientRect(), W=r.width, top=bar.offsetHeight+4, H=r.height-top;
      const binH=Math.max(110, Math.min(H*0.34, 200)); bins.style.height=binH+'px';
      const zoneH=H-binH-24, n=nodes.length;
      const cols=Math.ceil(Math.sqrt(n*W/zoneH)), rows=Math.ceil(n/cols);
      const cw=W/cols, ch=zoneH/rows, size=Math.max(44,Math.min(cw,ch,170)*0.55);
      stage.style.setProperty('--isz', size+'px');
      nodes.forEach((nd,i)=>{
        if(nd.locked) return;
        const cx=i%cols, cy=Math.floor(i/cols);
        nd.x=cx*cw+(cw-size)/2+(Math.random()-0.5)*cw*0.2; nd.y=cy*ch+(ch-size)/2+(Math.random()-0.5)*ch*0.2+6+top;
        place(nd);
      });
    }
    layout();
    window.removeEventListener('resize', onResize); onResize=layout; window.addEventListener('resize', onResize);
    later(()=>say(tr('Bé kéo mỗi hình vào đúng nhóm nhé!','Drag each picture into the right group!')), 500);
  }
  requestAnimationFrame(build);
  return ()=>window.removeEventListener('resize', onResize);
}
GAMES.sort = {ic:'🧺', vi:'Phân loại', en:'Sorting', bg:'#7986cb', start:startSort, mascot:false, maxLevel:2};
