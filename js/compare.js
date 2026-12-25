'use strict';
/* =========================================================
   8. TO / NHỎ – NHIỀU / ÍT
   ========================================================= */
function startCompare(stage){
  const area=el('div','area'); stage.appendChild(area);
  const pool=[...ANIMALS, ...FRUITS, ...VEHICLES];
  quiz(area, {
    choiceClass:'choice panel',
    pickTarget: r => {
      const type = pick(r<4 ? ['big','small'] : ['big','small','more','less']);
      const a=pick(pool); let x, y;
      if(type==='big'||type==='small'){ x=1; y=0.45; }
      else { x=randInt(1,6); do{ y=randInt(1,6); }while(Math.abs(x-y) < (r<10?2:1)); }
      const vals=shuffle([x,y]);
      const want = (type==='big'||type==='more') ? Math.max(...vals) : Math.min(...vals);
      return {type, a, vals, ans: vals.indexOf(want)};
    },
    key: t => t.type, label: t => ({big:tr('To hơn','Bigger'),small:tr('Nhỏ hơn','Smaller'),more:tr('Nhiều hơn','More'),less:tr('Ít hơn','Fewer')})[t.type],
    options: t => [0,1].map(i=>({i, t})),
    same: (o,t) => o.i===t.ans,
    renderChoice: o => {
      const t=o.t, v=t.vals[o.i], an=animOf(t.a[0],'a-jelly');
      if(t.type==='big'||t.type==='small')
        return `<span class="${an}" style="display:inline-block;font-size:${v===1?'min(26vh,30vw,210px)':'min(11vh,13vw,90px)'};line-height:1">${pic(t.a[0])}</span>`;
      let h=''; for(let k=0;k<v;k++) h+=`<span class="${an}" style="display:inline-block;font-size:min(9vh,9vw,70px);line-height:1;animation-delay:${-k*0.23}s">${pic(t.a[0])}</span>`;
      return h;
    },
    renderPrompt: (box,t) => {
      const ic={big:'🐘',small:'🐭',more:'🧺',less:'🍃'}[t.type];
      box.append(el('div','hint',ic), el('div','ask',{big:tr('Cái nào TO hơn?','Which is BIGGER?'),small:tr('Cái nào NHỎ hơn?','Which is SMALLER?'),
        more:tr('Bên nào NHIỀU hơn?','Which has MORE?'),less:tr('Bên nào ÍT hơn?','Which has FEWER?')}[t.type]));
    },
    askText: t => LANG==='en'
      ? ({big:['Which', rec(t.a), 'is bigger?'], small:['Which', rec(t.a), 'is smaller?'], more:'Which side has more?', less:'Which side has fewer?'})[t.type]
      : ({big:['Bé tìm', rec(t.a), 'to hơn'], small:['Bé tìm', rec(t.a), 'nhỏ hơn'], more:'Bên nào nhiều hơn nhỉ?', less:'Bên nào ít hơn nhỉ?'})[t.type],
    rightText: t => {
      const v=t.vals[t.ans];
      if(t.type==='big') return [praise(), tr('Cái này to hơn.','This one is bigger.')];
      if(t.type==='small') return [praise(), tr('Cái này nhỏ hơn.','This one is smaller.')];
      return [praise(), tr(`Bên này có ${num(v)}, ${t.type==='more'?'nhiều':'ít'} hơn.`, `This side has ${num(v)}. That is ${t.type==='more'?'more':'fewer'}.`)];
    },
    wrongText: () => tr('Chưa đúng rồi, bé nhìn kỹ lại nhé!','Not quite. Look again!')
  });
}
GAMES.compare = {ic:'🐘', vi:'To nhỏ, nhiều ít', en:'Big & Small', bg:'#9575cd', start:startCompare, maxLevel:1};
