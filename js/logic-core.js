'use strict';
/* LÕI TRÒ "TRƯỢT VỀ ĐÍCH" – hàm thuần, dùng chung cho luồng riêng (js/logic-worker.js, importScripts) và trang (di chuyển, màn dự phòng).
   Màn chơi: {size, walls:[chỉ số ô], start, goal, best}; ô đánh số hàng × size + cột. Bạn chim trượt thẳng tới khi chạm tường hoặc mép sân. */
(function(G){
  const DIRS = {U:[0,-1], D:[0,1], L:[-1,0], R:[1,0]};
  function slide(lv, pos, dir){
    const n=lv.size, W=lv._w || (lv._w=new Set(lv.walls)), d=DIRS[dir]; let x=pos%n, y=(pos-x)/n;
    for(;;){ const nx=x+d[0], ny=y+d[1]; if(nx<0||ny<0||nx>=n||ny>=n||W.has(ny*n+nx)) break; x=nx; y=ny; }
    return y*n+x;
  }
  /* tìm theo chiều rộng từ một ô: khoảng cách (số lần trượt) tới mọi ô dừng được + hướng đi đầu tiên */
  function bfs(lv, from){
    const dist=new Map([[from,0]]), first=new Map(), q=[from];
    for(let i=0;i<q.length;i++){ const p=q[i];
      for(const k in DIRS){ const t=slide(lv,p,k); if(t===p || dist.has(t)) continue; dist.set(t, dist.get(p)+1); first.set(t, p===from ? k : first.get(p)); q.push(t); } }
    return {dist, first};
  }
  const hint = (lv, pos) => { const r=bfs(lv,pos); return r.dist.has(lv.goal) ? {dir: pos===lv.goal ? null : r.first.get(lv.goal), dist: r.dist.get(lv.goal)} : {dir:null, dist:-1}; };
  function solve(lv){ const out=[]; let p=lv.start; for(let i=0;i<40 && p!==lv.goal;i++){ const h=hint(lv,p); if(!h.dir) return null; out.push(h.dir); p=slide(lv,p,h.dir); } return p===lv.goal ? out : null; }
  /* sinh màn: tường ngẫu nhiên, đích là ô dừng cách điểm xuất phát min..max lần trượt, và từ MỌI chỗ bé có thể trượt tới đều còn đường về đích (không bao giờ kẹt) */
  function generate(size, min, max, rnd){
    rnd = rnd || Math.random; const N=size*size, ri=n=>Math.floor(rnd()*n);
    for(let relax=0; relax<4; relax++) for(let t=0;t<300;t++){
      const walls=new Set(), want=Math.round(N*(0.12+rnd()*0.1)); while(walls.size<want) walls.add(ri(N));
      let start=ri(N), g=0; while(walls.has(start) && g++<50) start=ri(N); if(walls.has(start)) continue;
      const lv={size, walls:[...walls].sort((a,b)=>a-b), start, goal:-1, best:0}, r=bfs(lv,start), lo=Math.max(1,min-relax);
      const cand=[...r.dist.keys()].filter(c=>r.dist.get(c)>=lo && r.dist.get(c)<=max); if(!cand.length) continue;
      for(let i=cand.length-1;i>0;i--){ const j=ri(i+1); [cand[i],cand[j]]=[cand[j],cand[i]]; }
      cand.sort((a,b)=>r.dist.get(b)-r.dist.get(a));      // ưu tiên màn dài nhất trong khoảng
      for(const goal of cand.slice(0,6)){ lv.goal=goal; if([...r.dist.keys()].every(s=>bfs(lv,s).dist.has(goal))){ lv.best=r.dist.get(goal); delete lv._w; return lv; } }
    }
    return null;
  }
  G.LogicCore = {DIRS, slide, bfs, hint, solve, generate};
})(typeof self!=='undefined' ? self : globalThis);
