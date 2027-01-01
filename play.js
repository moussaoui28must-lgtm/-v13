const DIRECTIONS=[[-1,0],[0,1],[1,0],[0,-1]];
const TILE_MARKS=['◆','●','✦','▲','■','◇'];
const TILE_NAMES=['معيّن','دائرة','نجمة','مثلث','مربع','معيّن فارغ'];
const TILE_COLORS=['#e7a65d','#58b7ad','#b087dc','#e77681','#6e9cda','#d6c273'];
const randomInt=(rand,min,max)=>min+Math.floor(rand()*(max-min+1));
// Remember recent challenges separately for each seat and game.
function freshTask(p,make,key=JSON.stringify){
  let task,signature;
  for(let n=0;n<32;n++){
    task=make();signature=key(task);
    if(!p.recent.includes(signature))break;
  }
  p.recent.push(signature);
  const limit=p.id==='color'?6:24;
  if(p.recent.length>limit)p.recent.splice(0,p.recent.length-limit);
  return task;
}
const questionKey=q=>q.text||q.ink+':'+q.word;
function makeMaze(rand,size=5){
  const walls=Array(size*size).fill(15),seen=new Set([0]),stack=[0];
  while(stack.length){
    const pos=stack.at(-1),r=Math.floor(pos/size),c=pos%size;
    const choices=DIRECTIONS.map(([dr,dc],d)=>({r:r+dr,c:c+dc,d}))
      .filter(n=>n.r>=0&&n.c>=0&&n.r<size&&n.c<size&&!seen.has(n.r*size+n.c));
    if(!choices.length){stack.pop();continue;}
    const n=choices[Math.floor(rand()*choices.length)],next=n.r*size+n.c;
    walls[pos]&=~(1<<n.d);walls[next]&=~(1<<((n.d+2)%4));seen.add(next);stack.push(next);
  }
  return {size,walls};
}
function mazeSize(stage){return 5+Math.min(3,Math.floor(stage/3));}
function makeQuestion(id,rand,stage=0){
  if(id==='color'){
    const ink=randomInt(rand,0,3),word=randomInt(rand,0,3);
    return {ink,word,answer:ink,opts:shuffle([0,1,2,3],rand)};
  }
  const level=Math.min(4,Math.floor(stage/6)),kind=randomInt(rand,0,2);
  const a=randomInt(rand,2,10+level*3),b=randomInt(rand,2,8+level);
  const answer=kind===0?a+b:kind===1?a*b:Math.abs(a-b);
  const text=kind===0?`${num(a)} + ${num(b)}`:kind===1?`${num(a)} × ${num(b)}`:`${num(Math.max(a,b))} − ${num(Math.min(a,b))}`;
  const opts=new Set([answer]);
  while(opts.size<4)opts.add(Math.max(0,answer+randomInt(rand,-8,8)));
  return {text,answer,opts:shuffle([...opts],rand)};
}
function makeSum(rand){
  const pieces=Array.from({length:6},()=>randomInt(rand,1,9));
  const pick=shuffle([0,1,2,3,4,5],rand).slice(0,randomInt(rand,2,3));
  return {pieces,target:pick.reduce((a,i)=>a+pieces[i],0)};
}
function makeMosaic(rand,stage){
  const size=stage<3?4:5,colorsUsed=4+Math.min(2,Math.floor(stage/4));
  const palette=shuffle([0,1,2,3,4,5],rand).slice(0,colorsUsed),offset=randomInt(rand,0,3),style=randomInt(rand,0,2);
  const target=Array.from({length:size*size},(_,i)=>{
    const r=Math.floor(i/size),c=i%size;
    const k=style===0?r+c:style===1?Math.abs(r-(size-1)/2)+Math.abs(c-(size-1)/2):r*2+c;
    return palette[(Math.floor(k)+offset)%colorsUsed];
  });
  let board=shuffle(target,rand);
  if(board.every((v,i)=>v===target[i]))board=target.slice(1).concat(target[0]);
  return {size,target,board,selected:null,moves:0};
}
function newPlayer(id,now,seed,seat=0){
  const rand=seeded(seed),p={rand,score:0,idx:0,stage:0,next:1,last:0,done:false,feedback:'',pos:0,
    chosen:new Set(),wrong:new Set(),pieces:new Set(),mistakes:0,turn:null,cursor:0,keyCursor:false};
  if(!saved.recent||typeof saved.recent!=='object'||Array.isArray(saved.recent))saved.recent={};
  const historyKey=id+':'+seat;
  if(!Array.isArray(saved.recent[historyKey]))saved.recent[historyKey]=[];
  p.id=id;p.recent=saved.recent[historyKey];
  if(id==='tap'){p.boost=false;p.boostAt=now+randomInt(rand,1700,3500);p.boostEnd=0;}
  if(id==='math'||id==='color')p.question=freshTask(p,()=>makeQuestion(id,rand),questionKey);
  if(id==='order')p.order=freshTask(p,()=>shuffle([1,2,3,4,5,6,7,8,9],rand));
  if(id==='memory')startMemoryPlayer(p,now);
  if(id==='reaction')startReactionPlayer(p,now);
  if(id==='timing'){p.meterStart=now;p.speed=.0055;p.offset=rand()*Math.PI*2;}
  if(id==='maze')p.maze=freshTask(p,()=>makeMaze(rand,mazeSize(0)));
  if(id==='sum')p.puzzle=freshTask(p,()=>makeSum(rand));
  if(id==='mosaic')p.mosaic=freshTask(p,()=>makeMosaic(rand,0));
  return p;
}
function startMemoryPlayer(p,now){
  p.chosen.clear();p.wrong.clear();p.feedback='';
  p.pattern=freshTask(p,()=>shuffle([0,1,2,3,4,5,6,7,8],p.rand).slice(0,Math.min(6,3+Math.floor(p.stage/2))),
    a=>[...a].sort((x,y)=>x-y).join(','));
  p.mPhase='show';p.phaseEnd=now+1700+Math.min(1200,p.stage*250);
}
function startReactionPlayer(p,now){
  p.rPhase='wait';p.phaseEnd=now+randomInt(p.rand,1300,3400);p.feedback='';
}
function initGame(){
  const id=current.id,now=performance.now();
  const duration={tap:12000,math:25000,order:25000,color:25000,memory:50000,reaction:35000,
    timing:25000,maze:60000,sum:45000,mosaic:120000}[id]||60000;
  const seed=Math.floor(Math.random()*4294967296)>>>0;
  const n=sessionPlayerCount(), seeds=[0x51a7c3d1,0x9e3779b9,0x85ebca6b,0xc2b2ae35];
  game={id,start:now,end:session.endless?Infinity:now+duration,players:Array.from({length:n},(_,i)=>newPlayer(id,now,seed^seeds[i],i))};
  soundCue('start');renderPlay();
}
function countdown(){
  stopTicker();
  if(current&&isArenaGame(current.id)){startArenaCup(current.id);return;}
  const now=performance.now();
  game={phase:'countdown',start:now,end:now+3000,phaseEnd:now+3000,countPlayed:3,players:[]};
  show(`${head(current.name,'',true)}${scoreStrip()}<section class="result-panel">
    <div class="countdown-art" style="--tile:${current.tile};--tile-ink:${current.ink}">${gameArt(current.id)}</div>
    <h2>${sessionPlayerCount()===1?'استعد!':'استعدا!'}</h2><div id="countNumber" class="count-number">3</div><p>${current.rule}</p></section>`,'countdown');
  soundCue('countdown');ticker=setInterval(tick,32);
}
function hitButton(i,value,label,cls='option',extra=''){
  return `<button type="button" class="${cls}" data-hit="${i}" data-value="${value}" ${extra}>${label}</button>`;
}
function keyboardHint(id){
  if(id==='maze')return 'اللاعب 1: الأسهم · 2: W A S D · 3: I J K L · 4: T F G H.';
  if(id==='mosaic')return 'اللاعب 1: الأسهم و Enter · 2: W A S D و Space · 3: I J K L و U · 4: T F G H و R.';
  if(id==='sum')return 'اللاعب 1: 1–6 و Enter · 2: Q W E R T Y و U · 3: U I O P [ ] و \\ · 4: Z X C V B N و M.';
  if(['tap','reaction','timing'].includes(id))return 'اللاعب 1: A · 2: L · 3: P · 4: 0.';
  if(id==='math'||id==='color')return 'اللاعب 1: A S D F · 2: H J K L · 3: Z X C V · 4: U I O P.';
  return 'اللاعب 1: 1–9 · 2: Q W E A S D Z X C · 3: U I O P [ ] \\ ; \' · 4: Z X C V B N M , .';
}
function renderPlay(){
  const n=game.players.length, cls=n===1?'one':n===2?'two':n===3?'three':'four';
  const sub=session.mode==='tournament'?`${cupById(session.cup)?.name||'الكأس'} · الجولة ${num(session.round+1)} ${session.goal?`· الهدف ${num(session.goal)} فوز`:`من ${num(session.total)}`}`:'';
  show(`<section class="game-panel game-fullbleed">
    <div class="timer" aria-label="تقدم الجولة"><div id="timerFill" class="timer-fill"></div></div>
    <div id="phaseText" class="phase-float" aria-live="polite"></div>
    <div class="play-grid ${cls}">${Array.from({length:n},(_,i)=>`<section class="play-zone ${i%2?'two':''} p${i}" id="zone${i}" style="${playerColorVars(i)}">
      <div class="zone-head"><span class="zone-player">${esc(session.names[i]||('لاعب '+(i+1)))}</span><span class="zone-score" id="zscore${i}">0</span></div>
      <div class="zone-content" id="zcontent${i}"></div></section>`).join('')}</div>
    </section>`,'play');
  renderZones();updateClock();
}
function mazeHeroProps(i){
  const fallbackSkins=['jelly','ruby','lime','grape'];
  try{
    if(typeof arena!=='undefined'&&arena?.players?.[i]){
      return {skin:arena.players[i].skin||fallbackSkins[i%4],hat:arena.players[i].hat||'none'};
    }
  }catch{}
  return {skin:fallbackSkins[i%4],hat:'none'};
}
function paintMazeHero(cv,i,face=1,step=0){
  if(!cv||typeof cv.getContext!=='function')return;
  const ctx=cv.getContext('2d');if(!ctx)return;
  ctx.clearRect(0,0,cv.width,cv.height);
  if(typeof AE!=='undefined'&&AE?.drawHero){
    const {skin,hat}=mazeHeroProps(i);
    AE.drawHero(ctx,{x:cv.width/2,y:cv.height-10,skin,hat,s:1.08,face:face<0?-1:1,run:step?0.85:0.15,t:step*0.22,shadow:false,mood:step?'wow':'happy',seed:i});
  }else{
    const [c1,c2]=playerColors(i);
    ctx.fillStyle=c1;ctx.strokeStyle=c2;ctx.lineWidth=4;
    ctx.beginPath();ctx.arc(cv.width/2,cv.height/2,28,0,Math.PI*2);ctx.fill();ctx.stroke();
  }
}
function paintMazeHeroes(root){
  if(!root||typeof root.querySelectorAll!=='function')return;
  root.querySelectorAll('.maze-hero-cv').forEach(cv=>{
    const i=Number(cv.dataset.player)||0,p=game?.players?.[i];
    paintMazeHero(cv,i,p?.face||1,p?.walkTick||0);
  });
}
function mazeAvatar(i){
  return `<canvas class="maze-hero-cv" width="84" height="96" data-player="${i}" aria-hidden="true"></canvas>`;
}
function mazeBoard(p,i){
  const {size,walls}=p.maze,goal=size*size-1;
  return `<div class="maze-board" data-level="${p.stage}" style="--maze-size:${size}" dir="ltr">
    <div class="maze-grid">${walls.map((w,n)=>`<span class="maze-cell ${n===goal?'maze-goal':''}" data-maze-player="${i}" data-maze-cell="${n}" style="border-width:${w&1?2:0}px ${w&2?2:0}px ${w&4?2:0}px ${w&8?2:0}px">${n===goal?'◆':''}</span>`).join('')}</div>
    <span class="maze-avatar" style="left:${(p.pos%size+.5)*100/size}%;top:${(Math.floor(p.pos/size)+.5)*100/size}%">${mazeAvatar(i)}</span></div>`;
}
function tileMark(v){
  return `<span class="tile-mark" style="--piece:${TILE_COLORS[v]}">${TILE_MARKS[v]}</span>`;
}
function puzzleGrid(i,p){
  const q=p.mosaic;
  return `<div class="puzzle-grid" dir="ltr" style="--puzzle-size:${q.size}">${q.board.map((v,k)=>
    hitButton(i,k,tileMark(v),`puzzle-tile ${q.selected===k?'selected':''} ${p.keyCursor&&p.cursor===k?'cursor':''}`,
      `aria-label="${TILE_NAMES[v]}، ${num(k+1)}"`)).join('')}</div>`;
}
function zoneHTML(i){
  const p=game.players[i],id=game.id;
  if(id==='tap')return `${hitButton(i,0,p.boost?'مضاعفة ×2!':'اضغط!','play-btn tap-btn '+(p.boost?'boost':''))}<div class="zone-note">كل ضغطة نقطة · انتظر المضاعفة</div>`;
  if(id==='math'||id==='color'){
    const q=p.question,prompt=id==='math'?`<div class="prompt" dir="ltr">${q.text} = ?</div>`:
      `<div class="prompt" style="color:${colors[q.ink].hex}">${colors[q.word].name}</div>`;
    return `${prompt}<div class="options">${q.opts.map(v=>hitButton(i,v,id==='math'?num(v):colors[v].name)).join('')}</div><div class="zone-note">${p.feedback||'اختر الإجابة'}</div>`;
  }
  if(id==='order')return `<div class="zone-note">الرقم التالي ${num(p.next)}</div>
    <div class="number-grid">${p.order.map(v=>hitButton(i,v,num(v),'option '+(v<p.next?'chosen':''),v<p.next?'disabled':'')).join('')}</div>
    <div class="zone-note">${p.feedback||'ابدأ بالرقم 1'}</div>`;
  if(id==='memory')return `<div class="zone-note">${p.done?'اكتملت الجولة':p.mPhase==='show'?'احفظ المربعات المضيئة':'اختر المربعات المحفوظة'}</div>
    <div class="memory-grid">${Array.from({length:9},(_,v)=>{
      const cls=p.mPhase==='show'&&p.pattern.includes(v)?'lit':p.chosen.has(v)||p.wrong.has(v)?'chosen':'';
      return hitButton(i,v,num(v+1),'option '+cls,p.mPhase!=='select'||p.chosen.has(v)||p.wrong.has(v)||p.done?'disabled':'');
    }).join('')}</div><div class="zone-note">${p.feedback||'الجولة '+num(p.stage+1)}</div>`;
  if(id==='reaction'){
    const state=p.done?'done':p.rPhase,label=state==='done'?'اكتملت':state==='go'?'الآن!':state==='wait'?'انتظر':p.feedback;
    return `<div class="signal ${state==='go'?'ready':state==='wait'?'wait':''}">${label}</div>
      ${hitButton(i,0,'اضغط عند الأخضر','play-btn',p.done||p.rPhase==='rest'?'disabled':'')}
      <div class="zone-note">الجولة ${num(p.stage+1)}</div>`;
  }
  if(id==='timing')return `<div class="meter"><span class="goal"></span><span class="needle" id="needle${i}"></span></div>
    ${hitButton(i,0,p.done?'اكتملت المحاولات':'أوقف المؤشر','play-btn',p.done?'disabled':'')}
    <div class="zone-note">${num(p.idx)} محاولة · ${p.feedback||'استهدف المنتصف'}</div>`;
  if(id==='maze')return `<div class="zone-note">المتاهة ${num(p.stage+1)} <span class="touch-swipe-hint">· اسحب أو المس الممر</span></div>${mazeBoard(p,i)}
    <div class="dpad" dir="ltr">${[3,0,1,2].map(d=>hitButton(i,d,['↑','→','↓','←'][d],'option direction dir'+d)).join('')}</div>`;
  if(id==='sum'){
    const q=p.puzzle,total=[...p.pieces].reduce((n,k)=>n+q.pieces[k],0);
    return `<div class="zone-note">الهدف <b class="sum-goal">${num(q.target)}</b></div>
      <div class="sum-grid">${q.pieces.map((v,k)=>hitButton(i,k,num(v),'option gem-choice '+(p.pieces.has(k)?'chosen':''))).join('')}</div>
      <div class="zone-note">المجموع ${num(total)} · لغز ${num(p.stage+1)}</div>${hitButton(i,6,'تأكيد','play-btn')}
      <div class="zone-note">${p.feedback||'اختر القطع'}</div>`;
  }
  if(id==='mosaic'){
    const q=p.mosaic;
    return `<div class="zone-note">المرجع · لوحة ${num(p.stage+1)}</div>
      <div class="reference-grid" dir="ltr" style="--puzzle-size:${q.size}">${q.target.map(v=>`<span>${tileMark(v)}</span>`).join('')}</div>
      ${puzzleGrid(i,p)}<div class="zone-note">${q.selected===null?'اختر قطعتين للتبديل':'اختر القطعة الثانية'}</div>`;
  }
  return '';
}
function renderZone(i){
  if(view!=='play')return;
  const p=game.players[i],root=document.getElementById('zcontent'+i);
  if(game.id==='maze'){
    const board=root.querySelector('.maze-board'),avatar=board?.querySelector('.maze-avatar');
    if(board&&avatar&&Number(board.dataset.level)===p.stage){
      const size=p.maze.size;avatar.style.left=(p.pos%size+.5)*100/size+'%';avatar.style.top=(Math.floor(p.pos/size)+.5)*100/size+'%';
      paintMazeHero(avatar.querySelector('.maze-hero-cv'),i,p.face||1,p.walkTick||0);
      avatar.classList.remove('walking');void avatar.offsetWidth;avatar.classList.add('walking');
      document.getElementById('zscore'+i).textContent=num(p.score);return;
    }
  }
  root.innerHTML=zoneHTML(i);
  if(game.id==='maze')paintMazeHeroes(root);
  document.getElementById('zscore'+i).textContent=num(p.score);
}
function renderZones(){if(view==='play'&&game)for(let i=0;i<game.players.length;i++)renderZone(i);}
function meterPosition(p,now){return 50+48*Math.sin((now-p.meterStart)*p.speed+p.offset);}
function updateClock(){
  if(view!=='play'||!game)return;
  const now=performance.now(),endless=!Number.isFinite(game.end),fill=document.getElementById('timerFill'),label=document.getElementById('phaseText');
  const rem=endless?now-game.start:Math.max(0,game.end-now);
  if(fill)fill.style.width=(endless?100:100*rem/(game.end-game.start))+'%';
  if(label)label.textContent=endless?'وقت اللعب '+num(Math.floor(rem/1000))+' ثانية':'الوقت المتبقي '+num(Math.ceil(rem/1000))+' ثانية';
  if(game.id==='timing')game.players.forEach((p,i)=>{const n=document.getElementById('needle'+i);if(n)n.style.left=meterPosition(p,now)+'%';});
}
function tick(){
  if(pausedAt||!game)return;
  const now=performance.now();
  if(view==='countdown'){
    const n=Math.ceil((game.end-now)/1000);if(n<=0){initGame();return;}
    if(n!==game.countPlayed){game.countPlayed=n;soundCue('countdown',{last:n===1});}
    document.getElementById('countNumber').textContent=num(n);return;
  }
  if(view!=='play')return;
  if(now>=game.end){finishGame();return;}
  const id=game.id,limit=session.endless?Infinity:5;
  game.players.forEach((p,i)=>{
    if(p.done)return;
    let changed=false;
    if(id==='tap'){
      if(!p.boost&&now>=p.boostAt){p.boost=true;p.boostEnd=now+900;changed=true;}
      else if(p.boost&&now>=p.boostEnd){p.boost=false;p.boostAt=now+randomInt(p.rand,1700,3500);changed=true;}
    }
    if(id==='memory'&&now>=p.phaseEnd){
      if(p.mPhase==='show'){p.mPhase='select';p.phaseEnd=now+8000;}
      else if(p.mPhase==='select'){p.mPhase='rest';p.phaseEnd=now+550;}
      else{p.stage++;if(!session.endless&&p.stage>=4)p.done=true;else startMemoryPlayer(p,now);}
      changed=true;
    }
    if(id==='reaction'&&now>=p.phaseEnd){
      if(p.rPhase==='wait'){p.rPhase='go';p.goAt=now;p.phaseEnd=now+2500;soundCue('go',{seat:i});}
      else if(p.rPhase==='go'){p.rPhase='rest';p.feedback='انتهى الوقت';p.phaseEnd=now+650;}
      else{p.stage++;if(p.stage>=limit)p.done=true;else startReactionPlayer(p,now);}
      changed=true;
    }
    if(changed)renderZone(i);
  });
  if(game.players.every(p=>p.done)){finishGame();return;}
  updateClock();
}
function handleHit(i,value){
  if(view!=='play'||modalType||!game||![0,1,2,3].includes(i))return;
  tick();if(view!=='play')return;
  const p=game.players[i],id=game.id,now=performance.now();if(p.done)return;
  const oldScore=p.score,oldStage=p.stage;
  let sound=600,changed=true;
  if(id==='tap')p.score+=p.boost?2:1;
  else if(id==='math'||id==='color'){
    if(!p.question.opts.includes(value))return;
    const ok=value===p.question.answer;if(ok)p.score+=10;else p.score=Math.max(0,p.score-2);
    p.feedback=ok?'صحيح +10':'إجابة خاطئة -2';sound=ok?650:260;p.idx++;
    p.question=freshTask(p,()=>makeQuestion(id,p.rand,p.idx),questionKey);
  }else if(id==='order'){
    if(value<p.next||value>9)return;
    if(value===p.next){p.score+=10;p.next++;p.feedback='صحيح';
      if(p.next>9){p.next=1;p.stage++;p.order=freshTask(p,()=>shuffle([1,2,3,4,5,6,7,8,9],p.rand));p.feedback='لوحة جديدة';}}
    else{p.score=Math.max(0,p.score-2);p.feedback='خطأ -2 · اختر الرقم '+num(p.next)+' أولاً';sound=260;}
  }else if(id==='memory'){
    if(p.mPhase!=='select'||value<0||value>8||p.chosen.has(value)||p.wrong.has(value))return;
    if(p.pattern.includes(value)){p.chosen.add(value);p.score+=10;p.feedback='صحيح +10';
      if(p.chosen.size===p.pattern.length){p.mPhase='rest';p.phaseEnd=now+550;p.feedback='أحسنت!';}}
    else{p.wrong.add(value);p.score=Math.max(0,p.score-2);p.feedback='خطأ -2 · مربع غير مطابق';sound=260;}
  }else if(id==='reaction'){
    if(p.rPhase==='wait'){p.score=Math.max(0,p.score-2);p.feedback='مبكر جداً · -2';sound=260;}
    else if(p.rPhase==='go'){const pts=Math.max(10,100-Math.floor((now-p.goAt)/10));p.score+=pts;p.feedback='+'+num(pts);sound=700;}
    else return;
    p.rPhase='rest';p.phaseEnd=now+650;
  }else if(id==='timing'){
    if(p.last&&now-p.last<350)return;
    const pts=Math.max(0,Math.round(100-Math.abs(meterPosition(p,now)-50)*2));
    p.score+=pts;p.idx++;p.last=now;p.feedback='+'+num(pts);p.meterStart=now;p.offset=p.rand()*Math.PI*2;
    p.speed=.0045+p.rand()*.002;if(!session.endless&&p.idx>=5)p.done=true;
  }else if(id==='maze'){
    if(value<0||value>3||(p.maze.walls[p.pos]&(1<<value)))return;
    const size=p.maze.size,[dr,dc]=DIRECTIONS[value];
    if(dc!==0)p.face=dc>0?1:-1;
    p.walkTick=(p.walkTick||0)+1;
    p.pos=(Math.floor(p.pos/size)+dr)*size+(p.pos%size+dc);
    if(p.pos===size*size-1){p.score+=100;p.stage++;p.pos=0;p.face=1;p.maze=freshTask(p,()=>makeMaze(p.rand,mazeSize(p.stage)));sound=760;toast('متاهة جديدة · +100');}
  }else if(id==='sum'){
    if(value<0||value>6)return;
    if(value<6){if(p.pieces.has(value))p.pieces.delete(value);else p.pieces.add(value);}
    else{
      const q=p.puzzle,total=[...p.pieces].reduce((n,k)=>n+q.pieces[k],0);
      if(total===q.target){const pts=100-p.mistakes*20;p.score+=pts;p.stage++;p.mistakes=0;p.pieces.clear();p.puzzle=freshTask(p,()=>makeSum(p.rand));p.feedback='صحيح +'+num(pts);}
      else{p.mistakes++;p.score=Math.max(0,p.score-2);p.pieces.clear();p.feedback='المجموع غير مطابق -2 · '+num(p.mistakes)+' من 3';sound=260;
        if(p.mistakes>=3){p.stage++;p.mistakes=0;p.puzzle=freshTask(p,()=>makeSum(p.rand));p.feedback='لغز جديد';}}
    }
  }else if(id==='mosaic'){
    const q=p.mosaic;if(value<0||value>=q.board.length)return;
    if(q.selected===null)q.selected=value;
    else if(q.selected===value)q.selected=null;
    else{
      const a=q.selected;[q.board[a],q.board[value]]=[q.board[value],q.board[a]];q.selected=null;q.moves++;
      if(q.board.every((v,k)=>v===q.target[k])){
        const pts=100+Math.max(0,50-q.moves*2);p.score+=pts;p.stage++;p.mosaic=freshTask(p,()=>makeMosaic(p.rand,p.stage));sound=780;toast('لوحة مكتملة · +'+num(pts));
      }
    }
  }else changed=false;
  if(!changed)return;
  const cue=sound===260?'miss':sound>=740||p.stage>oldStage?'complete':sound===700?'go':'hit';
  soundCue(cue,{game:id,seat:i});haptic(sound===260?25:10);renderZone(i);
  if(p.stage>oldStage||Math.floor(p.score/100)>Math.floor(oldScore/100))zoneCheer(i,id);
  if(game.players.every(x=>x.done))finishGame();
}
function handleGameKey(e){
  if(view!=='play'||!game||e.ctrlKey||e.altKey||e.metaKey)return;
  const id=game.id,key=e.key.toLowerCase();if(e.repeat&&id!=='maze')return;
  let i=-1,v=0;
  const arrows=['arrowup','arrowright','arrowdown','arrowleft'];
  const sets=[['w','d','s','a'],['i','l','k','j'],['t','h','g','f']];
  if(id==='maze'||id==='mosaic'){
    if(arrows.includes(key)){i=0;v=arrows.indexOf(key);}
    else for(let k=0;k<3;k++)if(sets[k].includes(key)){i=k+1;v=sets[k].indexOf(key);}
    else if(id!=='maze'&&key==='enter'){i=0;v=-1;}
    else if(id!=='maze'&&key===' '){i=1;v=-1;}
    else if(id!=='maze'&&key==='u'){i=2;v=-1;}
    else if(id!=='maze'&&key==='r'){i=3;v=-1;}
    if(i!==-1&&id!=='maze'){
      const p=game.players[i],size=p.mosaic.size;
      p.keyCursor=true;
      if(v===-1)handleHit(i,p.cursor);
      else{const r=Math.floor(p.cursor/size),c=p.cursor%size,[dr,dc]=DIRECTIONS[v];
        p.cursor=Math.max(0,Math.min(size-1,r+dr))*size+Math.max(0,Math.min(size-1,c+dc));renderZone(i);}
      e.preventDefault();return;
    }
  }else if(id==='sum'){
    const a='123456',b='qwerty',c='uiop[]',d='zxcvbn';
    if(key.length===1&&a.includes(key)){i=0;v=a.indexOf(key);}
    else if(key.length===1&&b.includes(key)){i=1;v=b.indexOf(key);}
    else if(key.length===1&&c.includes(key)){i=2;v=c.indexOf(key);}
    else if(key.length===1&&d.includes(key)){i=3;v=d.indexOf(key);}
    else if(key==='enter'){i=0;v=6;}else if(key==='u'){i=1;v=6;}
    else if(key==='\\'){i=2;v=6;}else if(key==='m'){i=3;v=6;}
  }else if(['tap','reaction','timing'].includes(id)){
    if(key==='a')i=0;else if(key==='l')i=1;else if(key==='p')i=2;else if(key==='0')i=3;
  }else if(id==='math'||id==='color'){
    const sets2=[['a','s','d','f'],['h','j','k','l'],['z','x','c','v'],['u','i','o','p']];
    for(let k=0;k<4;k++)if(sets2[k].includes(key)){i=k;v=game.players[k].question.opts[sets2[k].indexOf(key)];}
  }else{
    const sets3=['123456789','qweasdzxc','uiop[]\\;\'','zxcvbnm,.'];
    for(let k=0;k<4;k++)if(key.length===1&&sets3[k].includes(key)){
      i=k;v=sets3[k].indexOf(key);if(id==='order')v=game.players[k].order[v];
    }
  }
  if(i!==-1){e.preventDefault();handleHit(i,v);}
}


// Multi-touch Swipe & Tap-to-Move for Obsidian Maze (works simultaneously for 4 players)
const mazeSwipes = new Map();
document.addEventListener('pointerdown', e => {
  if (view !== 'play' || !game || game.id !== 'maze') return;
  const zone = e.target.closest('.play-zone');
  if (!zone || e.target.closest('.dpad')) return;
  const m = /^zone(\d+)$/.exec(zone.id);
  if (!m) return;
  const idx = Number(m[1]);
  if (idx < 0 || idx >= game.players.length) return;
  mazeSwipes.set(e.pointerId, { idx, x: e.clientX, y: e.clientY, moved: false });
});
document.addEventListener('pointermove', e => {
  const sw = mazeSwipes.get(e.pointerId);
  if (!sw || sw.moved || view !== 'play' || !game || game.id !== 'maze') return;
  const dx = e.clientX - sw.x, dy = e.clientY - sw.y;
  if (Math.hypot(dx, dy) < 20) return;
  sw.moved = true;
  // DIRECTIONS: 0=up(-1,0), 1=right(0,1), 2=down(1,0), 3=left(0,-1)
  const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0);
  handleHit(sw.idx, dir);
  sw.x = e.clientX; sw.y = e.clientY;
  // Allow continuous swipe steps without lifting finger
  sw.moved = false;
});
function endMazeSwipe(e) {
  const sw = mazeSwipes.get(e.pointerId);
  if (!sw) return;
  mazeSwipes.delete(e.pointerId);
  if (!sw.moved && view === 'play' && game && game.id === 'maze') {
    const cell = e.target.closest?.('[data-maze-cell]');
    if (cell) {
      const pi = Number(cell.dataset.mazePlayer);
      const target = Number(cell.dataset.mazeCell);
      const p = game.players[pi];
      if (p) {
        const size = p.maze.size;
        const dr = Math.floor(target / size) - Math.floor(p.pos / size);
        const dc = (target % size) - (p.pos % size);
        if (Math.abs(dr) + Math.abs(dc) === 1) {
          const dir = dr === -1 ? 0 : dc === 1 ? 1 : dr === 1 ? 2 : 3;
          handleHit(pi, dir);
        }
      }
    }
  }
}
document.addEventListener('pointerup', endMazeSwipe);
document.addEventListener('pointercancel', e => mazeSwipes.delete(e.pointerId));
