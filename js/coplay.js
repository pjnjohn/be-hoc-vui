'use strict';
/* ==========================================================================
   👨‍👧 CHƠI CÙNG CON (bản 264, CN1) – nút ở thanh trên các trò học dạng câu hỏi (Toán, Tiếng Việt, Tiếng Anh, Khoa học).
   Bật (coPlay, theo bé): bớt hiệu ứng (không pháo hoa, giữ ✓ nhẹ), giọng không tự đọc đề (người lớn đọc; 🔊 vẫn đọc khi chạm),
   thẻ gợi ý hỏi ở mép dưới đổi theo từng câu (kiểu PEER/CROWD – CHỜ DUYỆT).
   Hai vai (coRoles, theo bé): người chỉ có ô đáp án che (chạm mới hiện), người làm chạm trả lời; đổi vai sau mỗi câu.
   Không popup.
   ========================================================================== */
const CP_GAMES = ['math', 'viet', 'english', 'science', 'facts'];
const CP_ASK = {   // CHỜ DUYỆT
  any: [['Con nghĩ vì sao?', 'Why do you think so?'], ['Con nói lại câu hỏi bằng lời của con nhé.', 'Say the question in your own words.'],
        ['Ở nhà mình có cái gì giống vậy không?', 'Is there something like this at home?'], ['Con làm thế nào mà ra được?', 'How did you work it out?'],
        ['Nếu đổi một chút thì sao nhỉ?', 'What if we changed it a little?'], ['Con đố lại bố mẹ một câu giống vậy nhé.', 'Ask me one like this!']],
  math: [['Con đếm bằng ngón tay cho bố mẹ xem nhé.', 'Count it on your fingers for me.'], ['Con ước lượng trước: nhiều hay ít?', 'Guess first: more or less?'],
         ['Con vẽ ra giấy được không?', 'Can you draw it on paper?'], ['Có cách nào khác để tính không?', 'Is there another way to work it out?']],
  viet: [['Con đọc to từ này cùng bố mẹ nhé.', 'Read this word aloud with me.'], ['Con tìm một từ khác có cùng âm đầu.', 'Find another word with the same first sound.'],
         ['Con đặt một câu có từ này nhé.', 'Make a sentence with this word.']],
  english: [['Con nói từ này bằng tiếng Việt là gì?', 'What is this word in Vietnamese?'], ['Con chỉ cho bố mẹ một vật như vậy trong nhà.', 'Point to one at home!'],
            ['Mình cùng nói to từ này ba lần nhé.', "Let's say it together three times!"]],
  science: [['Con đoán xem điều gì sẽ xảy ra?', 'What do you think will happen?'], ['Con đã thấy cái này ở đâu chưa?', 'Where have you seen this?'],
            ['Mình thử ở nhà được không nhỉ?', 'Could we try this at home?']]
};
const CoPlay = {
  turn: 0, n: 0,
  on(){ return !!store.get('coPlay', false); },
  roles(){ return !!store.get('coRoles', false); },
  fits(id){ return CP_GAMES.includes(id); },
  quiet(){ return this.on() && this.fits(typeof currentGame === 'string' ? currentGame : ''); },
  ask(){ const g = typeof currentGame === 'string' ? currentGame : '', L = (CP_ASK[g] || []).concat(CP_ASK.any); const q = L[this.n++ % L.length]; return tr(q[0], q[1]); },
  /* nút 👨‍👧 ở thanh trên của màn trò (gọi từ openGame) */
  bar(id){
    const old = document.getElementById('coplayBtn'); if(old) old.remove();
    if(!this.fits(id)) return; const bar = document.querySelector('#game .bar'); if(!bar) return;
    const b = el('button', 'cpbtn'+(this.on() ? ' on' : ''), '👨‍👧'); b.id = 'coplayBtn';
    b.setAttribute('aria-label', tr('Chơi cùng con', 'Play together')); b.setAttribute('aria-pressed', String(this.on()));
    b.onclick = () => { sfx.tap(); const v = !this.on(); store.set('coPlay', v); b.classList.toggle('on', v); b.setAttribute('aria-pressed', String(v));
      say(v ? tr('Chơi cùng bố mẹ nào!', "Let's play together!") : tr('Bé tự chơi nhé!', 'Playing on my own!')); this.refresh(); };
    bar.insertBefore(b, bar.querySelector('.starbox'));
  },
  /* thẻ gợi ý hỏi (và hai vai) dưới câu hỏi – gọi mỗi câu từ quiz() */
  card(area, okText){
    const old = area.querySelector('.cpcard'); if(old) old.remove();
    area.__cpOk = okText; if(!this.quiet()) return null;
    const c = el('div', 'cpcard'), q = this.ask();
    c.innerHTML = `<div class="cpq"><span class="cpic">👪</span> <span class="cpt"></span></div>`; c.querySelector('.cpt').textContent = q;
    const rl = el('button', 'cprl'+(this.roles() ? ' on' : ''), '🔁 '+tr('Hai vai', 'Two roles'));
    rl.setAttribute('aria-pressed', String(this.roles()));
    rl.onclick = e => { e.stopPropagation(); sfx.tap(); store.set('coRoles', !this.roles()); this.card(area, area.__cpOk); };
    c.querySelector('.cpq').appendChild(rl);
    if(this.roles()){
      const kid = this.turn % 2 === 0, row = el('div', 'cprole');
      row.innerHTML = `<span class="cpwho${kid ? '' : ' me'}">👉 ${tr('Người chỉ', 'Guide')}: <b>${kid ? tr('Bố mẹ', 'Grown-up') : tr('Bé', 'Child')}</b></span><span class="cparr">⇄</span><span class="cpwho${kid ? ' me' : ''}">✋ ${tr('Người làm', 'Answer')}: <b>${kid ? tr('Bé', 'Child') : tr('Bố mẹ', 'Grown-up')}</b></span>`;
      c.appendChild(row);
      if(okText){ const a = el('button', 'cpans', '👁️ '+tr('Người chỉ chạm để xem đáp án', 'Guide: tap to see the answer'));
        a.onclick = e => { e.stopPropagation(); sfx.tap(); a.classList.add('open'); a.textContent = '✅ '+okText; }; c.appendChild(a); }
    }
    area.appendChild(c); return c;
  },
  next(){ if(this.quiet() && this.roles()) this.turn++; },
  refresh(){ const a = document.querySelector('#stage .area'); if(a) this.card(a, a.__cpOk); const s = document.getElementById('stage'); if(s && s.__coplay) s.__coplay(); }
};
