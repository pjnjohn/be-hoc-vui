'use strict';
/* =========================================================
   💬 GẤU HỎI BÉ GIỮA TRUYỆN (bản 87) – đọc truyện có hỏi đáp
   Nghiên cứu 2024–2025: gắn câu hỏi trò chuyện vào sách điện tử cho hiệu quả lớn (g ≈ 0,8–1,0) so với chỉ đọc cho nghe.
   Ở khoảng giữa truyện (truyện từ 4 trang, không phải đồng dao, không phải giờ đi ngủ) gấu dừng lại hỏi MỘT câu mở:
   hỏi → bé nói (không chấm đúng sai) → 8 giây chưa thấy gì thì gấu gợi ý → bé chạm "Con nói rồi" thì gấu khen và nói rộng thêm,
   rồi đọc tiếp; câu đoán thì sang trang sau gấu hỏi lại "có giống con đoán không". Bấm ➡️ là bỏ qua. Bố mẹ tắt được ở trang bố mẹ.
   ========================================================= */
const STORY_ASK = [
  {k:'predict',
   q:['Theo con, chuyện gì sẽ xảy ra tiếp theo?','What do you think will happen next?'],
   hint:['Con nhìn tranh này xem: các bạn đang làm gì? Rồi các bạn sẽ làm gì nữa nhỉ?','Look at the picture: what are they doing? What might they do next?'],
   more:['Con nghĩ hay lắm! Mình đọc tiếp xem có giống con đoán không nhé!','Great thinking! Let\'s read on and see if you were right!'],
   after:['Có giống con đoán không nào?','Was it like you guessed?']},
  {k:'feel',
   q:['Con nghĩ các bạn trong truyện đang thấy thế nào? Vui, buồn hay lo lắng?','How do you think they feel right now? Happy, sad or worried?'],
   hint:['Con nhìn khuôn mặt và việc các bạn đang làm trong tranh nhé!','Look at their faces and what they are doing!'],
   more:['Đúng rồi, mình đoán được cảm xúc qua khuôn mặt và việc các bạn làm. Mình đọc tiếp nhé!','Yes! We can tell feelings from faces and actions. Let\'s read on!']},
  {k:'self',
   q:['Nếu con ở trong truyện này, con sẽ làm gì?','If you were in this story, what would you do?'],
   hint:['Con thử nghĩ xem: con sẽ giúp ai, nói gì, hay đi đâu?','Think: who would you help, what would you say, where would you go?'],
   more:['Ý của con thật hay! Mỗi người có một cách nghĩ riêng. Mình đọc tiếp nhé!','What a lovely idea! Everyone thinks a bit differently. Let\'s read on!']},
  {k:'look',
   q:['Con kể cho bố mẹ nghe trong tranh này có những gì nhé!','Tell me everything you can see in this picture!'],
   hint:['Con chỉ từng thứ một: đây là gì, nó màu gì?','Point to each thing: what is it, what colour is it?'],
   more:['Con nhìn kỹ quá! Mình đọc tiếp nhé!','You looked so carefully! Let\'s read on!']}
];
const StoryAsk = {
  open:null, pendingAfter:null,
  on(){ return settings.storyAsk!==false; },
  /* hỏi sau khi đọc xong trang pg (trước khi sang trang pg+1) */
  at(s){ const n=s.pages.length; return Math.max(1, Math.floor(n/2)-1); },
  want(s, pg){ return !!s && this.on() && s.grp!=='rhyme' && s.pages.length>=4 && pg===this.at(s); },
  pick(){ const n=(+store.get('askN',0)||0); store.set('askN', n+1); return STORY_ASK[n%STORY_ASK.length]; },
  /* hiện câu hỏi; done() khi bé xong (đọc tiếp) */
  show(s, done){
    this.close();
    const Q=(s && Array.isArray(s.ask) && s.ask.length) ? s.ask[((n=>(store.set('askN', n+1), n))(+store.get('askN',0)||0))%s.ask.length] : this.pick(), p=el('div','sask'), c=el('div','card saskcard');   // dải dưới màn hình, không che tranh (câu hỏi bảo bé nhìn tranh)
    c.innerHTML=`<div class="sabear">🐻💬</div><div class="saq"></div><div class="sahint" hidden></div>`
      +`<p class="sapar">👪 ${tr('Bố mẹ: chờ bé nói, rồi nhắc lại câu bé nói dài hơn một chút.','Parents: wait for your child to answer, then repeat it back a little longer.')}</p>`;
    c.querySelector('.saq').textContent=tr(Q.q[0],Q.q[1]);
    const btns=el('div','sabtns'), rep=el('button','btn sarep','🔊'), ok=el('button','btn saok', tr('💬 Con nói rồi!','💬 I said it!')), skip=el('button','btn saskip', tr('▶️ Đọc tiếp','▶️ Read on'));
    rep.setAttribute('aria-label', tr('Nghe lại câu hỏi','Hear the question again'));
    btns.append(ok, skip, rep); c.appendChild(btns); p.appendChild(c); document.body.appendChild(p);
    let ht=0; const arm=()=>{ clearTimeout(ht); ht=setTimeout(()=>{ if(this.open!==st) return; const h=c.querySelector('.sahint'); h.textContent='💡 '+tr(Q.hint[0],Q.hint[1]); h.hidden=false; say(tr(Q.hint[0],Q.hint[1])); }, 8000); };
    const st={p, Q, stop:()=>clearTimeout(ht)}; this.open=st;
    const go=(expand)=>{ if(this.open!==st) return; this.close(); sfx.tap();
      if(Q.after) this.pendingAfter={s, Q};
      if(expand){ sfx.good && sfx.good(); afterSay(tr(Q.more[0],Q.more[1]), ()=>{ done && done(); }); } else { stopSpeech(); done && done(); } };
    rep.onclick=()=>{ sfx.tap(); say(tr(Q.q[0],Q.q[1])); arm(); };
    ok.onclick=()=>go(true); skip.onclick=()=>go(false);
    afterSay(tr(Q.q[0],Q.q[1]), ()=>{ if(this.open===st) arm(); });
  },
  close(){ if(this.open){ this.open.stop(); this.open.p.remove(); this.open=null; } },
  /* gọi khi đọc xong một trang: câu đoán thì hỏi lại một câu ngắn ở trang sau */
  async after(s){ const a=this.pendingAfter; this.pendingAfter=null; if(a && a.s===s) await say(tr(a.Q.after[0],a.Q.after[1])); },
  reset(){ this.close(); this.pendingAfter=null; }
};
