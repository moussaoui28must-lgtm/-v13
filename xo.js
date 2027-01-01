// ═══════════════════════════════════════════════════════════════
//  لعبة إكس أو (X و O) المستقلة — متوفرة في اللعب الفردي والثنائي فقط
// ═══════════════════════════════════════════════════════════════
let xoState=null,xoTimer=null;
const XO_LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function stopXOAI(){if(xoTimer){clearTimeout(xoTimer);xoTimer=null;}}
function xoWinner(board){
  for(const line of XO_LINES){
    const [a,b,c]=line;
    if(board[a]&&board[a]===board[b]&&board[a]===board[c])return {winner:board[a],line};
  }
  if(board.every(Boolean))return {winner:'draw',line:[]};
  return null;
}
function xoBestMove(board,aiSym,humSym,diff){
  const empty=board.map((v,i)=>v?null:i).filter(i=>i!==null);
  if(!empty.length)return -1;
  if(diff==='easy'&&Math.random()<0.65)return empty[Math.floor(Math.random()*empty.length)];
  if(diff==='medium'&&Math.random()<0.3)return empty[Math.floor(Math.random()*empty.length)];
  function minimax(b,isMax){
    const res=xoWinner(b);
    if(res){
      if(res.winner===aiSym)return 10;
      if(res.winner===humSym)return -10;
      return 0;
    }
    const moves=b.map((v,i)=>v?null:i).filter(i=>i!==null);
    let best=isMax?-99:99;
    for(const m of moves){
      b[m]=isMax?aiSym:humSym;
      const sc=minimax(b,!isMax);
      b[m]=null;
      best=isMax?Math.max(best,sc):Math.min(best,sc);
    }
    return best;
  }
  let bestScore=-999,bestIdx=empty[0];
  for(const m of empty){
    board[m]=aiSym;
    const sc=minimax(board,false);
    board[m]=null;
    if(sc>bestScore){bestScore=sc;bestIdx=m;}
  }
  return bestIdx;
}
function renderXOMenu(){
  stopXOAI();xoState=null;
  if(typeof gameMode!=='undefined'&&gameMode==='multi'){renderHome();return;}
  const isDuo=(typeof gameMode!=='undefined'&&gameMode==='duo');
  const prefs=typeof playerPrefs==='function'?playerPrefs().map(x=>x.name):['لاعب 1','لاعب 2'];
  show(`<div class="view-head"><div><h1 class="view-title">إكس أو (X و O)</h1><p class="subtle">${isDuo?'لعب ثنائي · مع صديق دون روبوت':'لعب فردي · ضد الكمبيوتر'}</p></div></div>
    <section class="game-panel xo-panel">
      <div class="ludo-menu-art" style="font-size:48px;font-weight:900;letter-spacing:4px"><span style="color:#35e0ff">X</span><span style="color:#ff5d8f">O</span></div>
      <h2>${isDuo?'إكس أو للاعبين':'إكس أو ضد الكمبيوتر'}</h2>
      <form id="xoForm" style="width:100%;max-width:420px;display:flex;flex-direction:column;gap:12px">
        ${isDuo
          ? `<div class="family-player-fields">${[0,1].map(i=>`
              <fieldset class="player-editor"><legend>اللاعب ${num(i+1)}</legend>
                <label class="field">الاسم<input name="p${i+1}" maxlength="18" value="${esc(prefs[i]||('لاعب '+(i+1)))}" required></label>
              </fieldset>`).join('')}</div>
             <label class="field">رمز اللاعب 1<select name="p1sym"><option value="X" selected>X (يبدأ أولاً)</option><option value="O">O</option></select></label>
             <input type="hidden" name="diff" value="medium">`
          : `<fieldset class="player-editor"><legend>اسم اللاعب</legend>
               <label class="field">الاسم<input name="p1" maxlength="18" value="${esc(prefs[0]||'لاعب 1')}" required></label>
             </fieldset>
             <label class="field">اختر رمزك<select name="p1sym"><option value="X" selected>X (تبدأ أولاً)</option><option value="O">O (الكمبيوتر يبدأ)</option></select></label>
             <label class="field">مستوى الصعوبة<select name="diff"><option value="easy">سهل</option><option value="medium" selected>متوسط</option><option value="hard">صعب</option></select></label>`}
        <div class="modal-actions"><button class="primary" type="submit">ابدأ اللعب ${icon('arrow',17)}</button>
        <button class="secondary" type="button" data-action="home">رجوع</button></div>
      </form>
    </section>`,'xo-menu');
}
function startXO(p1Name,p2Name,p1Sym,diff,isDuo){
  stopXOAI();
  xoState={
    board:Array(9).fill(null),
    turn:'X',
    p1Name:p1Name||'لاعب 1',
    p2Name:isDuo?(p2Name||'لاعب 2'):'الكمبيوتر',
    p1Sym:p1Sym==='O'?'O':'X',
    diff:diff||'medium',
    isDuo:!!isDuo,
    scoreP1:0,
    scoreP2:0,
    draws:0,
    over:false,
    result:null,
    recorded:false
  };
  renderXO();
  scheduleXOAI();
}
function xoNextRound(swap=false){
  if(!xoState)return;
  stopXOAI();
  if(swap)xoState.p1Sym=xoState.p1Sym==='X'?'O':'X';
  xoState.board=Array(9).fill(null);
  xoState.turn='X';
  xoState.over=false;
  xoState.result=null;
  xoState.recorded=false;
  renderXO();
  scheduleXOAI();
}
function xoPlay(idx){
  if(!xoState||xoState.over||idx<0||idx>8||xoState.board[idx])return;
  const s=xoState;
  const isP1Turn=s.turn===s.p1Sym;
  if(!s.isDuo&&!isP1Turn)return;
  s.board[idx]=s.turn;
  soundCue('hit',{game:'tap'});
  const res=xoWinner(s.board);
  if(res){
    s.over=true;s.result=res;
    if(res.winner==='draw'){s.draws++;soundCue('finish');}
    else if(res.winner===s.p1Sym){s.scoreP1++;soundCue('win');}
    else{s.scoreP2++;soundCue(s.isDuo?'win':'miss');}
    if(!s.recorded&&typeof arenaRecord==='function'){
      s.recorded=true;
      const rank=res.winner==='draw'?2:(res.winner===s.p1Sym?1:2);
      arenaRecord('xo',rank,2);
    }
  }else{
    s.turn=s.turn==='X'?'O':'X';
  }
  renderXO();
  scheduleXOAI();
}
function scheduleXOAI(){
  stopXOAI();
  const s=xoState;
  if(!s||s.isDuo||s.over||s.turn===s.p1Sym)return;
  xoTimer=setTimeout(()=>{
    xoTimer=null;
    if(!xoState||xoState.over||xoState.isDuo||xoState.turn===xoState.p1Sym)return;
    const aiSym=xoState.p1Sym==='X'?'O':'X';
    const m=xoBestMove([...xoState.board],aiSym,xoState.p1Sym,xoState.diff);
    if(m>=0){
      xoState.board[m]=aiSym;
      soundCue('hit',{game:'tap'});
      const res=xoWinner(xoState.board);
      if(res){
        xoState.over=true;xoState.result=res;
        if(res.winner==='draw'){xoState.draws++;soundCue('finish');}
        else if(res.winner===xoState.p1Sym){xoState.scoreP1++;soundCue('win');}
        else{xoState.scoreP2++;soundCue('miss');}
        if(!xoState.recorded&&typeof arenaRecord==='function'){
          xoState.recorded=true;
          const rank=res.winner==='draw'?2:(res.winner===xoState.p1Sym?1:2);
          arenaRecord('xo',rank,2);
        }
      }else{
        xoState.turn=xoState.turn==='X'?'O':'X';
      }
      renderXO();
    }
  },420);
}
function renderXO(){
  if(!xoState)return;
  const s=xoState;
  const p2Sym=s.p1Sym==='X'?'O':'X';
  const winLine=s.result?.line||[];
  let status='';
  if(s.over){
    if(s.result.winner==='draw')status='تعادل!';
    else status='فاز '+(s.result.winner===s.p1Sym?s.p1Name:s.p2Name)+' ('+s.result.winner+')!';
  }else{
    const curName=s.turn===s.p1Sym?s.p1Name:s.p2Name;
    status=(!s.isDuo&&s.turn!==s.p1Sym)?'الكمبيوتر يفكر…':`دور ${curName} (${s.turn})`;
  }
  show(`<div class="view-head"><div><h1 class="view-title">إكس أو (X و O)</h1><p class="subtle">${s.isDuo?'لعب ثنائي · مع صديق':'لعب فردي · ضد الكمبيوتر'}</p></div></div>
    <section class="game-panel xo-panel">
      <div class="xo-scoreboard">
        <div class="xo-score-card ${!s.over&&s.turn===s.p1Sym?'turn':''}">
          <span>${esc(s.p1Name)} <b class="xo-sym ${s.p1Sym.toLowerCase()}">(${s.p1Sym})</b></span>
          <strong>${num(s.scoreP1)}</strong>
        </div>
        <div class="xo-draws">تعادل<br><b>${num(s.draws)}</b></div>
        <div class="xo-score-card ${!s.over&&s.turn===p2Sym?'turn':''}">
          <span>${esc(s.p2Name)} <b class="xo-sym ${p2Sym.toLowerCase()}">(${p2Sym})</b></span>
          <strong>${num(s.scoreP2)}</strong>
        </div>
      </div>
      <div class="xo-status">${esc(status)}</div>
      <div class="xo-board" dir="ltr" aria-label="لوحة إكس أو">
        ${s.board.map((v,i)=>`<button type="button" class="xo-cell ${v?v.toLowerCase():''} ${winLine.includes(i)?'win':''}" data-xo-cell="${i}" ${v||s.over||(!s.isDuo&&s.turn!==s.p1Sym)?'disabled':''} aria-label="خانة ${i+1}">${v||''}</button>`).join('')}
      </div>
      <div class="result-actions">
        <button type="button" class="primary" data-action="xo-swap">⇄ تبديل الأماكن (X ↔ O)</button>
        <button type="button" class="secondary" data-action="xo-replay">${icon('refresh',16)} جولة جديدة</button>
        <button type="button" class="secondary" data-action="home">الرئيسية</button>
      </div>
    </section>`,'xo');
}
document.addEventListener('submit',e=>{
  if(e.target.id!=='xoForm')return;
  e.preventDefault();const data=new FormData(e.target);
  const isDuo=(typeof gameMode!=='undefined'&&gameMode==='duo');
  const names=savePlayerNames([0,1,2,3].map(i=>String(data.get('p'+(i+1))||'').trim().slice(0,18)||playerPrefs()[i].name));
  startXO(names[0],names[1],data.get('p1sym')||'X',data.get('diff')||'medium',isDuo);
});
document.addEventListener('click',e=>{
  const cell=e.target.closest('[data-xo-cell]');
  if(cell&&!cell.disabled){xoPlay(Number(cell.dataset.xoCell));return;}
});
