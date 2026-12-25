'use strict';
/* =========================================================
   🗺️ CHƯƠNG CỦA HỌC TIẾP (bản 90)
   Chủ đề của mỗi môn theo lớp (theo thứ tự chương trình) chia thành chương, mỗi chương 4 chủ đề và một cảnh riêng
   (Rừng xanh, Đảo san hô, Núi tuyết…). Nút Học tiếp ghi chương đang đi và chấm tiến độ; qua hết chương (mọi chủ đề đã vững)
   thì màn rương cuối lượt mừng "Bé qua chương …! Chương mới: …". Giống "biome + I can!" của các app lớn 2026, không có
   đếm ngược hay mất gì khi vắng. Chương đã báo lưu riêng từng bé ('chapDone'); lần đầu gặp chỉ ghi nhận âm thầm.
   ========================================================= */
const CHAPTER_SCENES = [
  ['🌳','Rừng xanh','Green forest'], ['🏝️','Đảo san hô','Coral island'], ['🏔️','Núi tuyết','Snowy mountain'], ['🌊','Đáy biển','Under the sea'],
  ['🍄','Rừng nấm','Mushroom wood'], ['🏜️','Sa mạc vàng','Golden desert'], ['🌋','Thung lũng núi lửa','Volcano valley'], ['🏰','Lâu đài mây','Cloud castle'],
  ['🌈','Cầu vồng','Rainbow bridge'], ['🚀','Vũ trụ','Outer space'], ['🌙','Mặt Trăng','The Moon'], ['🌌','Dải ngân hà','Milky Way']];
const Chapter = {
  SIZE:4,
  list(game){
    if(typeof Path==='undefined') return [];
    const T=Path.topics(game), out=[];
    for(let i=0;i<T.length;i+=this.SIZE){ const ts=T.slice(i, i+this.SIZE), n=out.length, sc=CHAPTER_SCENES[n%CHAPTER_SCENES.length];
      out.push({n, ic:sc[0], vi:sc[1], en:sc[2], topics:ts, solid:ts.filter(t=>t.solid).length, all:ts.every(t=>t.solid)}); }
    return out;
  },
  current(game){ const L=this.list(game); return L.find(c=>!c.all) || L[L.length-1] || null; },
  name(c){ return tr(`Chương ${c.n+1}: ${c.vi}`, `Chapter ${c.n+1}: ${c.en}`); },
  /* dòng nhỏ trong nút Học tiếp: "🏝️ Chương 2 ●●○○" */
  tag(game){
    const c=this.current(game); if(!c) return null;
    const t=el('span','lnchap', `${c.ic}<span class="lnchn"> ${tr('Chương','Ch.')} ${c.n+1}</span> `);
    const dots=el('span','lndots'); c.topics.forEach(x=>dots.appendChild(el('i', x.solid?'on':''))); t.appendChild(dots);
    t.setAttribute('aria-label', this.name(c)+tr(`, vững ${c.solid}/${c.topics.length} chủ đề`, `, ${c.solid}/${c.topics.length} topics done`));
    return t;
  },
  /* chương vừa xong (chưa báo) của trò game; ghi nhận luôn */
  fresh(game){
    if(typeof Path==='undefined' || !Path._bank || !Path._bank(game)) return null;
    const gr=Path.grade(game); if(gr===null) return null;
    const L=this.list(game); if(!L.length) return null;
    const k=game+':'+gr, d0=store.get('chapDone', null), d=d0 && typeof d0==='object' && !Array.isArray(d0) ? d0 : {};
    const done=L.filter(c=>c.all).map(c=>c.n), seen=Array.isArray(d[k]) ? d[k] : null, now=seen ? done.filter(n=>!seen.includes(n)) : [];
    if(!seen || now.length){ d[k]=[...new Set([...(seen||[]), ...done])]; store.set('chapDone', d); }
    if(!now.length) return null;
    const c=L[Math.max(...now)], nx=L.find(x=>!x.all);
    return {c, next:nx||null};
  },
  card(game){
    const f=this.fresh(game); if(!f) return null;
    const {c, next}=f, box=el('div','chapdone');
    box.innerHTML=`<span class="chic">${c.ic}</span><span class="cht"><b></b><small></small></span>${next?`<span class="chic">${next.ic}</span>`:''}`;
    box.querySelector('b').textContent=tr(`Bé qua chương ${c.vi}!`, `Chapter complete: ${c.en}!`);
    box.querySelector('small').textContent=next ? tr(`Chương mới: ${next.vi}`, `Next: ${next.en}`) : tr('Bé đi hết các chương của lớp này rồi!','You finished every chapter of this grade!');
    box.__say=tr(`Bé qua chương ${c.vi} rồi!`, `You finished the ${c.en} chapter!`)+(next ? ' '+tr(`Chương mới là ${next.vi}!`, `Next is ${next.en}!`) : '');
    return box;
  }
};
