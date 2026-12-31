// Run with: node chess-tests.js
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx=vm.createContext({assert});
const run=s=>vm.runInContext(s,ctx);
run(fs.readFileSync('chess-engine.js','utf8'));
run(`function perft(p,d){return d===0?1:ChessRules.legal(p).reduce((n,m)=>n+perft(ChessRules.apply(p,m),d-1),0);}
  function fen(f){const [board,turn,rights,ep,half,full]=f.split(' '),b=[];
    for(const c of board){if(c==='/')continue;if(/[1-8]/.test(c))b.push(...Array(+c).fill(null));else b.push(c);}
    const target=ep==='-'?-1:(8-Number(ep[1]))*8+'abcdefgh'.indexOf(ep[0]);
    return {board:b,turn,rights:rights==='-'?'':rights,ep:target,half:+half,full:+full};}
  function move(p,s){const m=ChessRules.legal(p).find(x=>ChessRules.square(x.from)+ChessRules.square(x.to)===s);assert.ok(m,s);return ChessRules.apply(p,m);}
  const start=ChessRules.initial();assert.equal(perft(start,1),20);assert.equal(perft(start,2),400);assert.equal(perft(start,3),8902);
  let mate=start;for(const m of ['f2f3','e7e5','g2g4','d8h4'])mate=move(mate,m);
  assert.equal(ChessRules.status(mate).reason,'mate');assert.equal(ChessRules.status(mate).winner,'b');
  const castle=fen('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
  assert.equal(ChessRules.legal(castle).filter(m=>m.castle).length,2);
  const castled=move(castle,'e1g1');assert.equal(castled.board[61],'R');assert.equal(castled.rights,'kq');
  let ep=start;for(const m of ['e2e4','a7a6','e4e5','d7d5'])ep=move(ep,m);
  assert.ok(ChessRules.legal(ep).some(m=>m.ep));const taken=move(ep,'e5d6');assert.equal(taken.board[27],null);
  const pinned=fen('k3r3/8/8/3pP3/8/8/8/4K3 w - d6 0 1');assert.ok(!ChessRules.legal(pinned).some(m=>m.ep));
  const promotion=fen('7k/P7/8/8/8/8/8/7K w - - 0 1');assert.equal(ChessRules.legal(promotion).filter(m=>m.promotion).length,4);
  const stale=fen('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');assert.equal(ChessRules.status(stale).reason,'stalemate');
  assert.equal(ChessRules.status(fen('7k/8/8/8/8/8/8/7K w - - 0 1')).reason,'material');
  const safe=fen('k7/8/8/8/8/8/4K3/8 w - - 0 1');
  assert.ok(ChessRules.legal(safe).some(m=>ChessRules.square(m.from)+ChessRules.square(m.to)==='e2e1'));
  const attacked=fen('k3r3/8/8/8/8/8/4K3/8 w - - 0 1');
  assert.ok(!ChessRules.legal(attacked).some(m=>ChessRules.square(m.from)+ChessRules.square(m.to)==='e2e1'));
  let repeat=start,keys=[ChessRules.key(start)];
  for(let cycle=0;cycle<4;cycle++)for(const m of ['g1f3','g8f6','f3g1','f6g8']){
    if(cycle===1&&m==='f6g8')assert.ok(ChessRules.drawClaims(repeat,keys).moves.some(x=>x.reasons.includes('repetition')));
    repeat=move(repeat,m);keys.push(ChessRules.key(repeat));
    if(cycle===1&&m==='f6g8'){assert.equal(ChessRules.status(repeat,keys).end,false);assert.ok(ChessRules.drawClaims(repeat,keys).now.includes('repetition'));}
  }
  assert.equal(ChessRules.status(repeat,keys).reason,'fivefold');
  const fifty={...start,half:100};assert.ok(ChessRules.drawClaims(fifty).now.includes('fifty'));assert.equal(ChessRules.status(fifty).end,false);
  assert.ok(ChessRules.drawClaims({...start,half:99}).moves.some(x=>x.reasons.includes('fifty')));
  assert.equal(ChessRules.status({...start,half:150}).reason,'seventyfive');
  assert.equal(ChessRules.status({...mate,half:150}).reason,'mate');
  for(const level of ['easy','medium','hard']){const m=ChessRules.choose(start,level,()=>.5);
    assert.ok(ChessRules.legal(start).some(x=>x.from===m.from&&x.to===m.to));}`);
console.log('Chess rules and AI tests passed.');
