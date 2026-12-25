'use strict';
/* =========================================================
   💬 KỂ VỀ TRANH và 💡 GỢI Ý VẼ trong Phòng vẽ (bản 362, MT1b). Lời: CHỜ DUYỆT
   - Kể về tranh: ba câu hỏi, mỗi câu một màn chip lớn (màu, nét, cảm xúc) → bạn đồng hành nói lại thành câu → bé chọn tên tranh. Không hỏi "cái gì đây", không đúng sai.
   - Lớp này nằm trong khung tranh, không phải hộp nổi toàn màn. Tên lưu ở trường title của bản ghi Art.
   - artPromptN (theo bé): {n: số thứ tự câu, d: ngày}; mỗi ngày một câu, 🔁 đổi câu.
   ========================================================= */
const ART_LINES = [['⭕','nét tròn','round lines'],['➖','nét thẳng','straight lines'],['〰️','nét cong','curvy lines'],['🔹','chấm nhỏ','little dots'],['🔺','hình có góc','pointy shapes'],['🎨','mảng màu to','big patches of colour']];
const ART_FEELS = [['😊','vui','happy'],['🌙','êm đềm','calm'],['💪','mạnh mẽ','strong'],['☀️','ấm áp','warm'],['😄','ngộ nghĩnh','funny'],['✨','lấp lánh','sparkly']];
const ART_IDEAS = [
  ['Vẽ nhà của con khi trời mưa.','Draw your home in the rain.'],['Vẽ một thứ mát lạnh.','Draw something cool and fresh.'],['Vẽ bữa cơm của nhà mình.','Draw a family meal.'],['Vẽ một cái cây có nhà ở trên.','Draw a tree with a house in it.'],['Vẽ sân trường giờ ra chơi.','Draw the playground at break time.'],['Vẽ một con vật chưa ai từng thấy.','Draw an animal nobody has ever seen.'],
  ['Vẽ người hay kể chuyện cho con nghe.','Draw someone who tells you stories.'],['Vẽ bầu trời lúc mặt trời lặn.','Draw the sky at sunset.'],['Vẽ một khu vườn dưới biển.','Draw a garden under the sea.'],['Vẽ lá cờ và niềm vui ngày lễ.','Draw the flag and a happy holiday.'],['Vẽ thứ con thích trong cặp sách.','Draw something you like in your school bag.'],['Vẽ quê của ông bà.','Draw your grandparents\' hometown.'],
  ['Vẽ một chiếc xe đi được trên mây.','Draw a car that drives on clouds.'],['Vẽ khu chợ có nhiều màu.','Draw a colourful market.'],['Vẽ con và bạn thân cùng chơi.','Draw you and a friend playing.'],['Vẽ cơn gió.','Draw the wind.'],['Vẽ một món quà con muốn tặng.','Draw a gift you want to give.'],['Vẽ ruộng lúa, dòng sông hay ngọn núi.','Draw a rice field, a river or a mountain.'],
  ['Vẽ những chiếc lá con từng nhặt.','Draw leaves you have picked up.'],['Vẽ thành phố về đêm.','Draw a city at night.'],['Vẽ một căn phòng trong mơ.','Draw a dream room.'],['Vẽ các bạn nhỏ ở nhiều nước.','Draw children from many countries.'],['Vẽ mùa con thích nhất.','Draw your favourite season.'],['Vẽ tiếng trống.','Draw the sound of a drum.'],
  ['Vẽ một con đường dẫn tới nơi bí mật.','Draw a path to a secret place.'],['Vẽ cả nhà đi chơi.','Draw a family day out.'],['Vẽ một lớp học của các con vật.','Draw a classroom for animals.'],['Vẽ lễ hội đèn lồng.','Draw a lantern festival.'],['Vẽ một thứ nhỏ xíu cho thật to.','Draw a tiny thing really big.'],['Vẽ chuyến bay tới một ngôi sao.','Draw a flight to a star.']];
const ArtTalk = {
  /* mỗi ngày một câu; next: đổi câu */
  idea(next){ const d=todayKey(), v=store.get('artPromptN', null)||{}, ok=Number.isInteger(v.n); let n=ok ? v.n : 0; if(ok && (next || v.d!==d)) n=(n+1)%ART_IDEAS.length; store.set('artPromptN', {n, d}); return ART_IDEAS[n%ART_IDEAS.length]; },
  /* 3 màu bé dùng nhiều nhất, đọc từ bản thu nhỏ 64×64 của lớp màu, không làm mượt để màu không bị trộn; bỏ màu giấy trắng; mép nét bị pha với giấy (đỏ → hồng phấn) không tính, chỉ dùng màu gần đúng khi không có màu nào khớp (cọ cầu vồng) */
  colors(cv){ const t=document.createElement('canvas'); t.width=t.height=64; const g=t.getContext('2d'); g.imageSmoothingEnabled=false; g.fillStyle='#fff'; g.fillRect(0,0,64,64); g.drawImage(cv,0,0,64,64); const d=g.getImageData(0,0,64,64).data, own=PaintMix.mine().map(p=>[1,3,5].map(i=>parseInt(p[0].slice(i,i+2),16))), P=PAINT.map(p=>[1,3,5].map(i=>parseInt(p[0].slice(i,i+2),16))), n=new Array(P.length).fill(0), near=n.slice();
    for(let i=0;i<d.length;i+=4){ if(d[i]>235 && d[i+1]>235 && d[i+2]>235) continue; let b=0, m=1e9; P.forEach((c,j)=>{ const e=(c[0]-d[i])**2+(c[1]-d[i+1])**2+(c[2]-d[i+2])**2; if(e<m){ m=e; b=j; } }); (m<300 || own.some(c=>(c[0]-d[i])**2+(c[1]-d[i+1])**2+(c[2]-d[i+2])**2<60) ? n : near)[b]++; } t.width=t.height=0;
    return (n.some(Boolean) ? n : near).map((v,i)=>[v,i]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,3).map(x=>x[1]); },
  names(pic, c, l, f){ const T=pic && !pic.blank ? pic.vi : 'bức tranh', E=pic && !pic.blank ? pic.en.replace(/^(the|an?|[a-z]+:) /i,'') : 'picture', U=s=>s[0].toUpperCase()+s.slice(1), An=s=>(/^[aeiou]/i.test(s) ? 'An ' : 'A ')+s, [,cv,ce]=PAINT[c], [,lv,le]=ART_LINES[l], [,fv,fe]=ART_FEELS[f];
    return [[U(T)+' màu '+cv, 'The '+ce+' '+E],['Thế giới màu '+cv, An(ce+' world')],['Một ngày '+fv, An(fe+' day')],['Những '+lv+' '+fv, U(fe)+' '+le],['Giấc mơ màu '+cv, An(ce+' dream')],['Khúc nhạc '+fv, An(fe+' song')]]; },
  /* mở trong khung tranh. o: {pic, colors:[số trong PAINT], save(tên)} */
  open(box, o){ this.close(box); const lay=el('div','pt-talk'), got=[]; box.appendChild(lay);
    const x=el('button','pt-x','✕'); x.setAttribute('aria-label',tr('Đóng','Close')); x.onclick=()=>{ sfx.tap(); stopSpeech(); lay.remove(); };
    const step=(q, L, f)=>{ lay.innerHTML=''; const h=el('p','pt-q'), g=el('div','pt-chips'); h.textContent=q; lay.append(x, h, g); L.forEach((c,i)=>{ const b=el('button','pt-chip',c[0]), s=el('span'); s.textContent=c[1]; b.appendChild(s); b.onclick=()=>{ sfx.pop(); f(i); }; g.appendChild(b); }); say(q); };
    const C=o.colors, dot=i=>'<i style="background:'+PAINT[i][0]+'"></i>';
    const end=()=>{ const [c,l,f]=got, vi='Tranh của cậu có màu '+PAINT[c][1]+', có '+ART_LINES[l][1]+', trông thật '+ART_FEELS[f][1]+'.', en='Your picture has '+PAINT[c][2]+' and '+ART_LINES[l][2]+'. It looks '+ART_FEELS[f][2]+'.';
      lay.innerHTML=''; const h=el('p','pt-q'), a=el('p','pt-a'), g=el('div','pt-chips pt-names'); h.textContent='🐻 '+tr(vi,en); a.textContent=tr('Cậu đặt tên tranh là gì?','What is its name?'); lay.append(x,h,a,g); this.names(o.pic,c,l,f).forEach(n=>{ const b=el('button','pt-chip'), s=el('span'); s.textContent=tr(n[0],n[1]); b.appendChild(s); b.onclick=async()=>{ sfx.good(); const t=tr(n[0],n[1]); lay.innerHTML=''; const p=el('p','pt-q'); p.textContent='🖼️ '+t; lay.append(x,p); say(tr('Tên hay quá! ','What a great name! ')+t); setTimeout(()=>lay.remove(), 2500); await o.save(t); }; g.appendChild(b); });
      say([{lang:'vi',text:vi},{lang:'en',text:en},{lang:tr('vi','en'),text:a.textContent}]); };
    const s3=()=>step(tr('Tranh trông thế nào?','How does it look?'), ART_FEELS.map(v=>[v[0],tr(v[1],v[2])]), i=>{ got[2]=i; end(); });
    const s2=()=>step(tr('Trong tranh có gì nhiều?','What is there a lot of?'), ART_LINES.map(v=>[v[0],tr(v[1],v[2])]), i=>{ got[1]=i; s3(); });
    step(tr('Kể cho tớ về tranh của cậu nhé! Cậu thích màu nào trong tranh?','Tell me about your picture! Which colour do you like in it?'), C.map(i=>[dot(i),tr(PAINT[i][1],PAINT[i][2])]), i=>{ got[0]=C[i]; s2(); }); return lay; },
  close(box){ box.querySelectorAll('.pt-talk').forEach(x=>x.remove()); },
  /* lời mời nhỏ, tự ẩn, không chặn vẽ */
  invite(box, f){ box.querySelectorAll('.pt-ask').forEach(x=>x.remove()); const b=el('button','pt-ask','🐻💬 '); b.append(tr('Kể về tranh vừa vẽ','Tell me about that one')); b.onclick=()=>{ sfx.tap(); b.remove(); f(); }; box.appendChild(b); setTimeout(()=>b.remove(), 8000); },
  /* gợi ý vẽ trên trang trắng: ẩn khi bé đặt nét đầu tiên */
  hint(box, own){ this.unhint(box); const h=el('div','pt-hint'), t=el('span'), b=el('button','','🔁'), x=el('button','','✕'); const show=n=>{ const v=own && !n ? own : this.idea(n); t.textContent='💡 '+tr(v[0],v[1]); say(tr((own && !n ? 'Gợi ý theo tranh: ' : 'Gợi ý hôm nay: ')+v[0]+' Hoặc con vẽ gì cũng được!',(own && !n ? 'An idea from the picture: ' : 'Today\'s idea: ')+v[1]+' Or draw anything you like!')); }; b.setAttribute('aria-label',tr('Gợi ý khác','Another idea')); x.setAttribute('aria-label',tr('Ẩn gợi ý','Hide')); b.onclick=()=>{ sfx.flip(); show(true); }; x.onclick=()=>{ sfx.tap(); stopSpeech(); h.remove(); }; h.append(t,b,x); box.appendChild(h); show(false); },
  unhint(box){ box.querySelectorAll('.pt-hint').forEach(x=>x.remove()); }
};
