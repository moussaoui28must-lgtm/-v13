// Run with: node tests.js
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let now=1000,timeout=null;
const elements=new Map(),listeners={};
function element(id){
  if(!elements.has(id))elements.set(id,{id,innerHTML:'',textContent:'',disabled:false,dataset:{},
    style:{setProperty(k,v){this[k]=v;}},classList:{add(){},remove(){},toggle(){}},setAttribute(){},
    addEventListener(){},querySelector(){return null;},querySelectorAll(){return [];},focus(){},
    getContext(){return new Proxy({},{get:(t,k)=>k==='canvas'?{width:960,height:540}:()=>{},set:()=>true});},
    width:960,height:540});
  return elements.get(id);
}
const context=vm.createContext({
  document:{getElementById:element,querySelector:()=>null,addEventListener:(n,f)=>listeners[n]=f,
    body:{style:{},classList:{toggle(){}}}},
  window:{scrollTo(){},addEventListener(){},matchMedia:()=>({matches:false})},navigator:{},location:{protocol:'file:',hostname:''},
  localStorage:{getItem(){return null;},setItem(){}},performance:{now:()=>now},
  setInterval:()=>1,clearInterval(){},setTimeout:f=>{timeout=f;return 1;},clearTimeout(){},
  requestAnimationFrame:()=>1,cancelAnimationFrame(){},
  console,assert,advance:t=>{now=t;},getTime:()=>now
});
const run=s=>vm.runInContext(s,context);
for(const file of ['art.js','worlds.js','family.js','music.js','chess-engine.js','cinema.js','app.js','play.js','rewards.js','chess-ui.js','arena-engine.js','arena.js'])run(fs.readFileSync(file,'utf8'));
run('window.ArenaEngine=ArenaEngine;');
assert.equal(run('view'),'gate');
assert.equal(run('CINEMA_IDLE_MS'),420000);
if(timeout)timeout();
assert.equal(run('cinemaIdle'),true);
run(`globalThis.wakePrevented=false;cinemaActivity({type:'pointerdown',preventDefault(){wakePrevented=true;},stopImmediatePropagation(){}});
  assert.equal(cinemaIdle,false);assert.equal(wakePrevented,true);
  nextCinemaScene();assert.equal(cinemaIndex,1);
  assert.ok(cinemaScenes.every(([id])=>cinemaShot(id).includes('<svg')));`);
run('renderHome()');
assert.equal(run('cinemaTimer'),null);
assert.equal((element('app').innerHTML.match(/class="game-card/g)||[]).length,24);
assert.equal((element('app').innerHTML.match(/class="cup-card"/g)||[]).length,5);
run(`function testSession(id,endless=false){
  session={mode:'quick',endless,names:['أ','ب'],total:1,round:0,points:[0,0],used:[],history:[]};
  ready(id);countdown();advance(game.end+1);tick();
}`);
for(const id of ['tap','math','color','order','memory','reaction','timing','maze','sum','mosaic']){
  run(`testSession('${id}')`);assert.equal(run('view'),'play');
  assert.ok(run(`worldScene('${id}').startsWith('url(')`));
  if(id==='tap'){
    run('handleHit(0,0);advance(game.players[0].boostAt+1);tick();handleHit(0,0)');
    assert.equal(run('game.players[0].score'),3);
  }else if(id==='math'||id==='color'){
    run('for(let n=0;n<20;n++)handleHit(0,game.players[0].question.answer)');
    assert.equal(run('game.players[0].score'),200);
  }else if(id==='order'){
    run('for(let r=0;r<3;r++)for(let n=1;n<=9;n++)handleHit(0,n)');
    assert.equal(run('game.players[0].score'),270);
  }else if(id==='memory'){
    run(`advance(game.players[0].phaseEnd+1);tick();
      for(const v of [...game.players[0].pattern])handleHit(0,v);
      advance(game.players[0].phaseEnd+1);tick();`);
    assert.ok(run('game.players[0].score')>=30);
  }else if(id==='reaction'){
    run('advance(game.players[0].phaseEnd+1);tick();handleHit(0,0)');
    assert.equal(run('game.players[0].score'),100);
  }else if(id==='timing'){
    run('for(let n=0;n<5;n++){handleHit(0,0);advance(getTime()+400)}');
    assert.equal(run('game.players[0].done'),true);
  }else if(id==='maze'){
    run(`function solveMaze(i){
      const m=game.players[i].maze,s=m.size,queue=[[0,[]]],seen=new Set([0]);
      while(queue.length){
        const [pos,path]=queue.shift();if(pos===s*s-1){for(const d of path)handleHit(i,d);return;}
        for(let d=0;d<4;d++)if(!(m.walls[pos]&(1<<d))){
          const [dr,dc]=DIRECTIONS[d],n=(Math.floor(pos/s)+dr)*s+pos%s+dc;
          if(!seen.has(n)){seen.add(n);queue.push([n,[...path,d]]);}
        }
      }throw Error('Unreachable maze');
    }
    for(let n=0;n<5;n++)solveMaze(0);`);
    assert.equal(run('game.players[0].score'),500);
    assert.equal(run('game.players[0].stage'),5);
  }else if(id==='sum'){
    run(`for(let r=0;r<6;r++){
      const q=game.players[0].puzzle;let mask=1;
      for(;mask<64;mask++){let s=0;for(let k=0;k<6;k++)if(mask&(1<<k))s+=q.pieces[k];if(s===q.target)break;}
      for(let k=0;k<6;k++)if(mask&(1<<k))handleHit(0,k);handleHit(0,6);
    }`);
    assert.equal(run('game.players[0].score'),600);
  }else if(id==='mosaic'){
    run(`for(let k=0;k<game.players[0].mosaic.board.length;k++){
      const q=game.players[0].mosaic;if(q.board[k]===q.target[k])continue;
      const j=q.board.findIndex((v,n)=>n>k&&v===q.target[k]);assert.ok(j>k);
      handleHit(0,k);handleHit(0,j);if(game.players[0].stage)break;
    }`);
    assert.equal(run('game.players[0].stage'),1);
  }
  if(run("view==='play'"))run('advance(game.end+1);tick()');
  assert.equal(run('view'),'result');
}
run(`testSession('maze',true);assert.equal(game.end,Infinity);
  assert.notEqual(game.players[0].maze.walls.join(','),game.players[1].maze.walls.join(','));
  for(let n=0;n<12;n++)solveMaze(0);
  assert.equal(game.players[0].stage,12);
  pauseGame();globalThis.oldStart=game.start;advance(getTime()+5000);tick();closeModal();
  assert.equal(game.start-oldStart,5000);
  finishGame();`);
run(`testSession('color',true);
  for(let n=0;n<100;n++){
    handleHit(0,game.players[0].question.answer);
    const recent=game.players[0].recent;
    assert.equal(new Set(recent).size,recent.length);
  }
  assert.notEqual(game.players[0].recent,game.players[1].recent);
  const previous=[...game.players[0].recent];
  const next=newPlayer('color',getTime(),12435,0);
  assert.equal(next.recent,game.players[0].recent);
  assert.ok(!previous.includes(questionKey(next.question)));
  finishGame();`);
for(const id of ['tap','math','color','order','memory','reaction','timing','maze','sum','mosaic']){
  run(`testSession('${id}',true);assert.equal(game.end,Infinity);
    advance(getTime()+900000);tick();assert.equal(view,'play');finishGame();`);
  assert.equal(run('view'),'result');
}
run(`session={mode:'tournament',cup:'horizon',names:['أ','ب'],total:24,round:0,points:[0,0],
  used:[],history:[],selection:'random',queue:[],awarded:false};startCup();`);
assert.equal(run('new Set(session.queue).size'),24);
assert.equal(run('view'),'draw');
run(`session.queue=games.map(g=>g.id);session.total=10;`);
run(`globalThis.drawStart=draw.started;pauseGame();advance(getTime()+5000);tickDraw();
  assert.equal(draw.locked,0);closeModal();assert.equal(draw.started,drawStart+5000);
  advance(draw.started+draw.duration+1);tickDraw();assert.equal(draw.locked,1);
  advance(draw.started+session.total*draw.duration+draw.hold+1);tickDraw();`);
assert.equal(run('view'),'countdown');
run(`advance(game.end+1);tick();handleHit(0,0);finishGame();advance(autoUntil+1);autoTick();`);
assert.equal(run('view'),'countdown');
assert.equal(run('session.round'),1);
run(`saved.players=[];
  assert.deepEqual(Array.from(readPlayers({get:k=>({p1:'ليلى',p2:'عمر',p3:'سلمى',p4:'زياد'})[k]})),['ليلى','عمر','سلمى','زياد']);
  assert.ok(!playerFields().includes('avatar'));
  assert.equal(num(1234),'1234');`);
run(`session={mode:'tournament',cup:'dawn',names:['أ','ب'],goal:2,
  victories:[0,0],total:3,round:0,points:[0,0],used:[],history:[],selection:'random',queue:[],awarded:false};
  globalThis.startChamp=saved.champ;
  startCup();session.queue=games.map(g=>g.id).slice(0,3);session.pool=[...session.queue];beginCup();advance(game.end+1);tick();game.players[0].score=10;finishGame();
  assert.equal(session.victories[0],1);assert.equal(goalReached(),false);
  nextRound();advance(game.end+1);tick();game.players[0].score=10;finishGame();
  assert.equal(goalReached(),true);
  nextRound();assert.equal(view,'final');assert.equal(saved.champ,startChamp+1);`);
run(`session={mode:'tournament',cup:'dawn',names:['أ','ب'],goal:5,victories:[0,0],total:3,
  round:0,points:[0,0],used:[],history:[],selection:'random',queue:[],awarded:false};
  startCup();session.queue=games.map(g=>g.id).slice(0,3);session.pool=[...session.queue];beginCup();for(let i=0;i<3;i++){advance(game.end+1);tick();finishGame();
    const previous=current.id;nextRound();if(i===2)assert.notEqual(current.id,previous);}
  assert.equal(session.queue.length,6);stopTicker();`);
console.log('Passed: 10 games, draw sequence and pause, cups and player names.');
