// The chess board is independent of the cup and mini-game lists.
let chessState=null,chessSelected=-1,chessTimer=null,chessPromotion=[],chessSvgId=0,chessFocus=-1,chessNotice='';
const chessNames={p:'بيدق',n:'حصان',b:'فيل',r:'قلعة',q:'ملكة',k:'ملك'};
function chessPiece(side,kind){
  const id='cp'+(++chessSvgId),light=side==='w',edge=light?'#715538':'#19182c',deep=light?'#ad8248':'#332b4b';
  const shapes={
    p:'<circle cx="32" cy="20" r="9"/><path d="M25 29h14l-2 6q0 11 7 17H20q7-6 7-17Z"/>',
    r:'<path d="M17 12h7v7h5v-7h6v7h5v-7h7v15l-5 4-3 21H25l-3-21-5-4Z"/>',
    n:'<path d="M20 52q1-10 9-17l-8 1-7-5 5-12 10-5 5-8 4 8q13 5 12 21l-5 17Z"/><path d="m21 24 9-5 8 2-10 5-6 6-6-2Z"/>',
    b:'<path d="M32 8q-14 11-11 20 2 6 7 8l-4 16h16l-4-16q8-4 8-12 0-7-12-16Z"/><path d="m34 12-8 15" fill="none"/>',
    q:'<path d="m15 20 9 8 8-13 8 13 9-8-7 20-3 12H25l-3-12Z"/><circle cx="15" cy="17" r="3"/><circle cx="32" cy="12" r="3"/><circle cx="49" cy="17" r="3"/>',
    k:'<path d="M29 7h6v5h5v5h-5v6q10 2 11 9l-7 20H25l-7-20q1-7 11-9v-6h-5v-5h5Z"/>'
  };
  const base='<path d="M21 50q11-4 22 0l2 5 4 5v5q-17 5-34 0v-5l4-5Z"/><path d="M16 60q16 4 32 0M21 54q11 3 22 0" fill="none"/>';
  return `<svg viewBox="0 0 64 76" class="chess-piece" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
    <stop stop-color="${light?'#fff5d2':'#a99bc6'}"/><stop offset=".48" stop-color="${light?'#e9ca87':'#645479'}"/><stop offset="1" stop-color="${deep}"/></linearGradient></defs>
    <ellipse cx="33" cy="69" rx="24" ry="4" fill="#160f20" opacity=".3"/>
    <g transform="translate(1.7 2.2)" fill="${deep}" stroke="${edge}" stroke-width="2.2" stroke-linejoin="round">${shapes[kind]||''}${base}</g>
    <g fill="url(#${id})" stroke="${edge}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${shapes[kind]||''}${base}</g>
    ${kind==='n'?`<circle cx="31" cy="22" r="2" fill="${edge}"/>`:''}
    <path d="M23 58q8 2 15 0" fill="none" stroke="${light?'#fff6db':'#cbbade'}" opacity=".75" stroke-width="1.5" stroke-linecap="round"/></svg>`;
}
function stopChessAI(){if(chessTimer!==null){clearTimeout(chessTimer);chessTimer=null;}}
function chessStoreKey(){return (typeof gameMode!=='undefined'&&gameMode==='duo')?'duoChess':'soloChess';}
function getSavedChess(){return saved[chessStoreKey()]||null;}
function renderChessMenu(){
  stopChessAI();
  const isDuo=(typeof gameMode!=='undefined'&&gameMode==='duo');
  const savedMatch=getSavedChess();
  show(`${head('شطرنج تاج الأفق',isDuo?'لعب ثنائي · مع صديق على نفس الجهاز':'لعب فردي · ضد الكمبيوتر')}
    <section class="chess-menu"><div class="chess-menu-art">${chessPiece('w','n')}${chessPiece('b','k')}</div>
      <div><h2>${isDuo?'شطرنج مع صديق':'شطرنج ضد الكمبيوتر'}</h2><p>لوحة بقطع مرسومة بعمق بصري، وقواعد الشطرنج المعتادة.</p>
      <form id="chessSetup">
      ${isDuo
        ? `<input type="hidden" name="mode" value="local"><div class="field-static"><span>وضع اللعب</span><small>مع صديق (ثابت)</small></div>`
        : `<input type="hidden" name="mode" value="ai"><div class="field-static"><span>وضع اللعب</span><small>ضد الكمبيوتر (ثابت)</small></div>
           <div id="chessAIOptions"><label class="field">مستوى الصعوبة<select name="difficulty"><option value="easy">سهل</option><option value="medium" selected>متوسط</option><option value="hard">صعب</option></select></label>
           <label class="field">لونك<select name="human"><option value="w">الأبيض</option><option value="b">الداكن</option></select></label></div>`}
      <button class="primary" type="submit">ابدأ الشطرنج</button></form>
      ${savedMatch?'<button class="secondary" data-chess-action="resume">استئناف المباراة المحفوظة</button>':''}
      </div></section><details class="chess-rules"><summary>قواعد الملك والكش والتعادل</summary>
      <p>يتحرك الملك مربعًا واحدًا في أي اتجاه آمن، ويمكنه العودة إلى مربع سابق إذا بقي آمنًا. عند الكش يجب إزالة التهديد بنقلة قانونية.</p>
      <p>الكش مات ينهي المباراة بفوز الخصم. إذا لم توجد نقلة قانونية والملك ليس في كش، فالمباراة تعادل.</p>
      <p>يمكن طلب التعادل عند تكرار الوضع 3 مرات أو بعد 50 نقلة لكل لاعب دون تحريك بيدق أو أخذ قطعة. يحدث التعادل تلقائيًا عند 5 مرات أو 75 نقلة لكل لاعب بالشروط نفسها.</p>
      <a href="https://handbook.fide.com/chapter/E012023" target="_blank" rel="noopener">قوانين الاتحاد الدولي للشطرنج</a></details>
      <div class="result-actions"><button class="secondary" data-action="home">العودة للساحة</button></div>`,'chess-menu');
}
function startChess(mode,difficulty,human){
  stopChessAI();const position=ChessRules.initial();
  chessState={mode:mode==='local'?'local':'ai',difficulty:['easy','medium','hard'].includes(difficulty)?difficulty:'medium',
    human:human==='b'?'b':'w',position,keys:[ChessRules.key(position)],past:[],last:null,orientation:'face'};
  chessSelected=-1;chessFocus=-1;chessNotice='';saveChess();renderChess();scheduleChessAI();
}
function saveChess(){if(chessState){saved[chessStoreKey()]=chessState;save();}}
function chessFlipped(){return chessState.mode==='ai'?chessState.human==='b':chessState.orientation==='flip'&&chessState.position.turn==='b';}
function chessCanMove(){return chessState&&(chessState.mode==='local'||chessState.position.turn===chessState.human);}
function chessStatusText(status){
  if(!status.end)return (status.check?'كش! · ':'')+'دور '+(chessState.position.turn==='w'?'الأبيض':'الداكن');
  const reasons={mate:'كش مات',stalemate:'تعادل لعدم وجود نقلة قانونية',seventyfive:'تعادل بقاعدة 75 نقلة',
    fivefold:'تعادل بتكرار الوضع 5 مرات',fifty:'تعادل بطلب قاعدة 50 نقلة',
    repetition:'تعادل بطلب تكرار الوضع 3 مرات',material:'تعادل لعدم كفاية القطع'};
  return (status.winner?(status.winner==='w'?'فاز الأبيض':'فاز الداكن')+' · ':'')+reasons[status.reason];
}
function chessResult(s){return s.adjudication?{end:true,check:false,...s.adjudication}:ChessRules.status(s.position,s.keys);}
function claimAvailable(c){return !!(c.now.length||c.moves.length);}
function claimChess(reason,intended=null){
  const s=chessState;if(!s||chessResult(s).end)return;
  const claims=ChessRules.drawClaims(s.position,s.keys);
  const valid=intended?claims.moves.some(x=>x.reasons.includes(reason)&&x.move.from===intended.from&&x.move.to===intended.to&&x.move.promotion===intended.promotion):claims.now.includes(reason);
  if(!valid)return;
  stopChessAI();s.adjudication={reason,winner:null,intended:intended?ChessRules.square(intended.from)+ChessRules.square(intended.to):null};
  chessSelected=-1;saveChess();renderChess();soundCue('finish');
}
function showChessClaims(){
  if(!chessState||!chessCanMove()||chessResult(chessState).end)return;
  const claims=ChessRules.drawClaims(chessState.position,chessState.keys);
  const label=r=>r==='fifty'?'قاعدة 50 نقلة':'تكرار الوضع 3 مرات';
  openModal('chess-claim',`${modalHead('طلب التعادل')}
    <p class="subtle">${claims.now.length?'يمكن طلب التعادل في الوضع الحالي.':'اختر النقلة التي تنوي لعبها لتتحقق قاعدة التعادل.'}</p>
    <div class="chess-claim-options">${claims.now.map(r=>`<button class="secondary" data-chess-action="claim-now" data-reason="${r}">${label(r)}</button>`).join('')}
    ${claims.moves.flatMap((x,i)=>x.reasons.map(r=>`<button class="secondary" data-chess-action="claim-move" data-index="${i}" data-reason="${r}">${ChessRules.square(x.move.from)} → ${ChessRules.square(x.move.to)} · ${label(r)}</button>`)).join('')}</div>`);
}
function renderChess(){
  if(!chessState)return;
  const s=chessState,p=s.position,status=chessResult(s),moves=status.end?[]:ChessRules.legal(p);
  if(status.end&&!s._recorded&&typeof arenaRecord==='function'){
    s._recorded=true;
    const won=status.winner&&(s.mode==='local'||status.winner===s.human);
    arenaRecord('chess',won?1:2,2);saveChess();
  }
  const claims=!status.end&&chessCanMove()?ChessRules.drawClaims(p,s.keys):null;
  const targets=new Set(moves.filter(m=>m.from===chessSelected).map(m=>m.to)),flip=chessFlipped();
  const squares=Array.from({length:64},(_,n)=>{
    const i=flip?63-n:n,pc=p.board[i],side=ChessRules.color(pc),kind=ChessRules.kind(pc),r=i>>3,c=i%8;
    const checked=status.check&&kind==='k'&&side===p.turn;
    const label=ChessRules.square(i)+(pc?' · '+chessNames[kind]+(side==='w'?' أبيض':' داكن'):' · فارغ');
    const face=s.mode==='local'&&s.orientation==='face'&&side==='b';
    return `<button class="chess-square ${(r+c)%2?'dark':'light'} ${i===chessSelected?'selected':''} ${targets.has(i)?'target':''} ${s.last&&(s.last.from===i||s.last.to===i)?'last':''} ${checked?'check':''}"
      data-chess-square="${i}" aria-label="${label}" ${i===chessSelected?'aria-pressed="true"':'aria-pressed="false"'}>
      ${pc?`<span class="piece-wrap ${face?'face-black':''}">${chessPiece(side,kind)}</span>`:''}
      ${n%8===0?`<small class="coord rank">${8-r}</small>`:''}${n>=56?`<small class="coord file">${'abcdefgh'[c]}</small>`:''}</button>`;
  }).join('');
  show(`
    <section class="chess-layout"><div class="chess-board-frame"><div class="chess-board" dir="ltr" aria-label="رقعة الشطرنج">${squares}</div></div>
      <aside class="chess-info"><div class="chess-status ${status.check?'in-check':''}" role="status">${chessStatusText(status)}</div>
      <p>${!status.end&&s.mode==='ai'&&!chessCanMove()?'الكمبيوتر يفكر…':'اختر قطعة ثم مربعًا مضاءً لتحريكها.'}</p>
      ${chessNotice?`<p class="chess-notice" role="status">${esc(chessNotice)}</p>`:''}
      ${claims&&claimAvailable(claims)?'<button class="secondary" data-chess-action="claim">طلب التعادل</button>':''}
      <button class="secondary" data-chess-action="undo" ${s.past.length?'':'disabled'}>تراجع عن النقلة</button>
      ${s.mode==='local'?`<button class="secondary" data-chess-action="orientation">${s.orientation==='face'?'تفعيل تدوير الرقعة تلقائيًا':'وضع وجهًا لوجه'}</button>`:''}
      <button class="secondary" data-chess-action="menu">قائمة الشطرنج</button>
      <p class="chess-help">التبييت والأخذ بالتجاوز وترقية البيدق متاحة. تحفظ المباراة محليًا بعد كل نقلة.</p></aside></section>`,'chess');
  if(chessFocus>=0){document.querySelector('[data-chess-square="'+chessFocus+'"]')?.focus();chessFocus=-1;}
}
function scheduleChessAI(){
  stopChessAI();
  if(!chessState||view!=='chess'||chessCanMove()||chessResult(chessState).end)return;
  const state=chessState;
  chessTimer=setTimeout(()=>{
    chessTimer=null;if(view!=='chess'||state!==chessState||chessCanMove())return;
    const claims=ChessRules.drawClaims(state.position,state.keys);
    if(claimAvailable(claims)&&ChessRules.evaluate(state.position)<=30){
      if(claims.now.length)claimChess(claims.now[0]);
      else claimChess(claims.moves[0].reasons[0],claims.moves[0].move);
      return;
    }
    const move=ChessRules.choose(state.position,state.difficulty);if(move)commitChess(move);
  },300);
}
function commitChess(move){
  const s=chessState;if(!s)return;
  s.past.push(s.position);if(s.past.length>120)s.past.shift();
  s.position=ChessRules.apply(s.position,move);s.last={from:move.from,to:move.to};s.keys.push(ChessRules.key(s.position));
  if(s.keys.length>240)s.keys.shift();
  chessSelected=-1;chessNotice='';saveChess();soundCue('hit',{game:'maze'});renderChess();scheduleChessAI();
}
function selectChess(i){
  if(view!=='chess'||!chessCanMove()||!Number.isInteger(i)||i<0||i>63)return;
  const s=chessState,p=s.position;if(chessResult(s).end)return;
  const moves=ChessRules.legal(p),options=moves.filter(m=>m.from===chessSelected&&m.to===i);
  if(options.length){
    if(options.length>1){chessPromotion=options;openModal('chess-promotion',`${modalHead('ترقية البيدق')}
      <p class="subtle">اختر القطعة الجديدة.</p><div class="chess-promotions">${options.map(m=>`<button class="secondary" data-chess-action="promote" data-piece="${m.promotion}">${chessPiece(p.turn,m.promotion)}${chessNames[m.promotion]}</button>`).join('')}</div>`);}
    else commitChess(options[0]);return;
  }
  const own=ChessRules.color(p.board[i])===p.turn;
  if(chessSelected>=0&&!own){
    chessNotice=ChessRules.kind(p.board[chessSelected])==='k'?'هذه النقلة تعرّض الملك للتهديد أو تخالف طريقة حركته. اختر مربعًا مضاءً.':'هذه النقلة غير قانونية. اختر مربعًا مضاءً.';
    chessFocus=i;renderChess();return;
  }
  chessSelected=own&&chessSelected!==i?i:-1;chessNotice='';
  if(chessSelected>=0&&ChessRules.kind(p.board[i])==='k'&&!moves.some(m=>m.from===i)){
    chessNotice='لا توجد نقلة آمنة للملك. إن أمكن، أزل التهديد بقطعة أخرى.';
  }
  chessFocus=i;renderChess();
}
function undoChess(){
  const s=chessState;if(!s?.past.length)return;
  if(s.adjudication){s.adjudication=null;chessSelected=-1;chessNotice='';saveChess();renderChess();scheduleChessAI();return;}
  let index=s.past.length-1;
  if(s.mode==='ai'){while(index>=0&&s.past[index].turn!==s.human)index--;if(index<0)return;}
  stopChessAI();s.position=s.past[index];const removed=s.past.length-index;s.past.splice(index);s.keys.splice(Math.max(1,s.keys.length-removed));
  s.last=null;s.adjudication=null;chessSelected=-1;chessNotice='';saveChess();renderChess();scheduleChessAI();
}
document.addEventListener('submit',e=>{
  if(e.target.id!=='chessSetup')return;
  e.preventDefault();const data=new FormData(e.target);
  if(getSavedChess()){openModal('chess-new',`${modalHead('بدء مباراة جديدة؟')}<p class="subtle">ستحل المباراة الجديدة محل المباراة المحفوظة.</p>
    <div class="modal-actions"><button class="primary" data-chess-action="confirm-new" data-mode="${data.get('mode')}" data-difficulty="${data.get('difficulty')}" data-human="${data.get('human')}">ابدأ مباراة جديدة</button><button class="secondary" data-action="close-modal">إلغاء</button></div>`);}
  else startChess(data.get('mode'),data.get('difficulty'),data.get('human'));
});
document.addEventListener('change',e=>{if(e.target.id==='chessMode'){const el=document.getElementById('chessAIOptions');if(el)el.hidden=e.target.value==='local';}});
document.addEventListener('click',e=>{
  const square=e.target.closest('[data-chess-square]');if(square){selectChess(Number(square.dataset.chessSquare));return;}
  const b=e.target.closest('[data-chess-action]');if(!b||b.disabled)return;
  switch(b.dataset.chessAction){
    case 'resume':{const sc=getSavedChess();if(sc?.position?.board?.length===64){chessState=sc;chessSelected=-1;renderChess();scheduleChessAI();}}break;
    case 'confirm-new':closeModal();startChess(b.dataset.mode,b.dataset.difficulty,b.dataset.human);break;
    case 'promote':{const m=chessPromotion.find(x=>x.promotion===b.dataset.piece);chessPromotion=[];closeModal();if(m)commitChess(m);break;}
    case 'claim':showChessClaims();break;
    case 'claim-now':{const reason=b.dataset.reason;closeModal();claimChess(reason);break;}
    case 'claim-move':{const reason=b.dataset.reason,claim=ChessRules.drawClaims(chessState.position,chessState.keys).moves[Number(b.dataset.index)];closeModal();if(claim)claimChess(reason,claim.move);break;}
    case 'undo':undoChess();break;
    case 'orientation':chessState.orientation=chessState.orientation==='face'?'flip':'face';chessSelected=-1;saveChess();renderChess();break;
    case 'menu':renderChessMenu();break;
  }
});
document.addEventListener('keydown',e=>{
  const el=e.target.closest?.('[data-chess-square]');if(view!=='chess'||!el||modalType)return;
  const dirs={ArrowLeft:-1,ArrowRight:1,ArrowUp:-8,ArrowDown:8};if(!(e.key in dirs))return;
  const i=Number(el.dataset.chessSquare),d=dirs[e.key],visual=chessFlipped()?63-i:i,next=visual+d;
  if(next<0||next>63||(Math.abs(d)===1&&(next>>3)!==(visual>>3)))return;
  e.preventDefault();document.querySelector('[data-chess-square="'+(chessFlipped()?63-next:next)+'"]')?.focus();
});
