'use strict';
/* =========================================================
   🌟 BÉ LÀM ĐƯỢC! (bản 88)
   Khi một chủ đề vừa chuyển sang "đã vững" (Path.level = 'solid'), màn rương cuối lượt có một thẻ nói rõ bé làm được gì
   ("Bé làm được: Đếm đến 10!"), gấu đọc to. Phản hồi nói năng lực thật, không chỉ sao (RITEC, Four Pillars; ABCmouse 2 "I can!").
   Lưu theo bé ('canDo': {"game:lớp": [chủ đề đã báo]}). Lần đầu gặp một trò/lớp thì ghi nhận âm thầm các chủ đề đã vững từ trước.
   ========================================================= */
const CanDo = {
  data(){ const d=store.get('canDo', null); return d && typeof d==='object' && !Array.isArray(d) ? d : {}; },
  /* chủ đề vừa vững của trò game (chưa báo); ghi nhận luôn */
  fresh(game){
    if(typeof Path==='undefined' || !Path._bank || !Path._bank(game)) return [];
    const gr=Path.grade(game); if(gr===null) return [];
    const k=game+':'+gr, d=this.data(), solid=Path.topics(game).filter(t=>t.solid).map(t=>t.topic);
    const seen=Array.isArray(d[k]) ? d[k] : null, now=seen ? solid.filter(t=>!seen.includes(t)) : [];
    if(!seen || now.length){ d[k]=[...new Set([...(seen||[]), ...solid])]; store.set('canDo', d); }
    return now;
  },
  /* số chủ đề bé đã vững (mọi trò, lớp đang học) – cho trang bố mẹ */
  count(){ const d=this.data(); return Object.values(d).reduce((n,a)=>n+(Array.isArray(a)?a.length:0), 0); },
  card(game){
    const now=this.fresh(game); if(!now.length) return null;
    const t=now[now.length-1], G=GAMES[game], c=el('div','cando');
    c.innerHTML=`<span class="cdstar">🌟</span><span class="cdt"><b>${tr('Bé làm được!','I can do it!')}</b> <span class="cdtopic"></span></span>`;
    c.querySelector('.cdtopic').textContent=(G ? G.ic+' ' : '')+t+(now.length>1 ? tr(` (và ${now.length-1} điều nữa)`, ` (and ${now.length-1} more)`) : '');
    c.__say=tr(`Con làm được rồi: ${t}!`, `You can do it now: ${t}!`);   // màn rương đọc cùng lời mở đầu
    return c;
  }
};
