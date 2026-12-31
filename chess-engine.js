// Chess rules and a small, time-bounded computer opponent.
const ChessRules=(()=>{
  const other=c=>c==='w'?'b':'w';
  const color=p=>!p?null:p===p.toUpperCase()?'w':'b';
  const kind=p=>p?.toLowerCase();
  const inside=(r,c)=>r>=0&&r<8&&c>=0&&c<8;
  const knight=[[2,1],[2,-1],[-2,1],[-2,-1],[1,2],[1,-2],[-1,2],[-1,-2]];
  const diagonal=[[1,1],[1,-1],[-1,1],[-1,-1]],straight=[[1,0],[-1,0],[0,1],[0,-1]];
  const king=[...diagonal,...straight];
  function initial(){return {board:[...'rnbqkbnr','p','p','p','p','p','p','p','p',...Array(32).fill(null),
    'P','P','P','P','P','P','P','P',...'RNBQKBNR'],turn:'w',rights:'KQkq',ep:-1,half:0,full:1};}
  function attacked(b,s,by){
    const r=s>>3,c=s%8,pr=r+(by==='w'?1:-1);
    for(const dc of [-1,1])if(inside(pr,c+dc)&&b[pr*8+c+dc]===(by==='w'?'P':'p'))return true;
    for(const [dr,dc] of knight)if(inside(r+dr,c+dc)&&b[(r+dr)*8+c+dc]===(by==='w'?'N':'n'))return true;
    for(const [dr,dc] of king){
      let y=r+dr,x=c+dc,dist=1;
      while(inside(y,x)){
        const p=b[y*8+x];if(p){
          if(color(p)===by){const k=kind(p),diag=dr!==0&&dc!==0;
            if(k==='q'||(k==='k'&&dist===1)||(diag?k==='b':k==='r'))return true;}
          break;
        }y+=dr;x+=dc;dist++;
      }
    }return false;
  }
  function inCheck(pos,side=pos.turn){const s=pos.board.indexOf(side==='w'?'K':'k');return s<0||attacked(pos.board,s,other(side));}
  function pseudo(pos){
    const b=pos.board,side=pos.turn,enemy=other(side),out=[];
    function add(from,to,extra={}){out.push({from,to,...extra});}
    function pawnMove(from,to){if((to>>3)===(side==='w'?0:7))for(const promotion of ['q','r','b','n'])add(from,to,{promotion});else add(from,to);}
    for(let s=0;s<64;s++){
      const p=b[s];if(color(p)!==side)continue;
      const r=s>>3,c=s%8,k=kind(p);
      if(k==='p'){
        const d=side==='w'?-1:1,y=r+d;
        if(inside(y,c)&&!b[y*8+c]){pawnMove(s,y*8+c);
          if(r===(side==='w'?6:1)&&!b[(r+2*d)*8+c])add(s,(r+2*d)*8+c);}
        for(const x of [c-1,c+1])if(inside(y,x)){
          const t=y*8+x,q=b[t];
          if(color(q)===enemy&&kind(q)!=='k')pawnMove(s,t);
          else if(t===pos.ep&&!q&&b[r*8+x]===(side==='w'?'p':'P'))add(s,t,{ep:true});
        }continue;
      }
      const dirs=k==='n'?knight:k==='b'?diagonal:k==='r'?straight:king;
      for(const [dr,dc] of dirs){
        let y=r+dr,x=c+dc;
        while(inside(y,x)){
          const t=y*8+x,q=b[t];
          if(color(q)===side||kind(q)==='k')break;
          add(s,t);if(q||k==='n'||k==='k')break;y+=dr;x+=dc;
        }
      }
      if(k==='k'){
        const home=side==='w'?60:4,rook=side==='w'?'R':'r',right=side==='w'?'K':'k',left=side==='w'?'Q':'q';
        if(s===home&&!attacked(b,s,enemy)){
          if(pos.rights.includes(right)&&b[home+3]===rook&&!b[home+1]&&!b[home+2]&&
             !attacked(b,home+1,enemy)&&!attacked(b,home+2,enemy))add(s,home+2,{castle:'k'});
          if(pos.rights.includes(left)&&b[home-4]===rook&&!b[home-1]&&!b[home-2]&&!b[home-3]&&
             !attacked(b,home-1,enemy)&&!attacked(b,home-2,enemy))add(s,home-2,{castle:'q'});
        }
      }
    }return out;
  }
  function apply(pos,m){
    const b=pos.board.slice(),p=b[m.from],side=pos.turn,capture=!!b[m.to]||!!m.ep;
    b[m.from]=null;b[m.to]=m.promotion?(side==='w'?m.promotion.toUpperCase():m.promotion):p;
    if(m.ep)b[m.to+(side==='w'?8:-8)]=null;
    if(m.castle){const r=m.castle==='k'?m.from+3:m.from-4,t=m.castle==='k'?m.from+1:m.from-1;b[t]=b[r];b[r]=null;}
    let rights=pos.rights;
    if(kind(p)==='k')rights=rights.replace(side==='w'?/[KQ]/g:/[kq]/g,'');
    for(const [sq,ch] of [[0,'q'],[7,'k'],[56,'Q'],[63,'K']])if(m.from===sq||m.to===sq)rights=rights.replace(ch,'');
    return {board:b,turn:other(side),rights,ep:kind(p)==='p'&&Math.abs(m.to-m.from)===16?(m.to+m.from)/2:-1,
      half:kind(p)==='p'||capture?0:pos.half+1,full:pos.full+(side==='b'?1:0)};
  }
  function legal(pos){return pseudo(pos).filter(m=>!inCheck(apply(pos,m),pos.turn));}
  function key(pos){
    const ep=pos.ep>=0&&legal(pos).some(m=>m.ep)?pos.ep:'-';
    return pos.board.map(p=>p||'.').join('')+' '+pos.turn+' '+pos.rights+' '+ep;
  }
  function insufficient(b){
    const pieces=b.map((p,i)=>({p:kind(p),i})).filter(x=>x.p&&x.p!=='k');
    if(!pieces.length)return true;
    if(pieces.length===1&&['b','n'].includes(pieces[0].p))return true;
    return pieces.every(x=>x.p==='b')&&new Set(pieces.map(x=>((x.i>>3)+x.i%8)%2)).size===1;
  }
  function status(pos,keys=[]){
    const moves=legal(pos),check=inCheck(pos);
    if(!moves.length)return {end:true,reason:check?'mate':'stalemate',winner:check?other(pos.turn):null,check};
    if(pos.half>=150)return {end:true,reason:'seventyfive',winner:null,check};
    if(keys.length&&keys.filter(k=>k===key(pos)).length>=5)return {end:true,reason:'fivefold',winner:null,check};
    if(insufficient(pos.board))return {end:true,reason:'material',winner:null,check};
    return {end:false,check};
  }
  // Three occurrences and 50 moves allow a claim by the side to move.
  // A claim can also name an intended legal move that produces the position.
  function drawClaims(pos,keys=[]){
    const counts=new Map();for(const k of keys)counts.set(k,(counts.get(k)||0)+1);
    const now=[];if(pos.half>=100)now.push('fifty');if((counts.get(key(pos))||0)>=3)now.push('repetition');
    if(now.length)return {now,moves:[]};
    const repeatPossible=[...counts.values()].some(n=>n>=2),moves=[];
    if(pos.half<99&&!repeatPossible)return {now,moves};
    for(const move of legal(pos)){
      const next=apply(pos,move),reasons=[];
      if(next.half>=100)reasons.push('fifty');
      if(repeatPossible&&(counts.get(key(next))||0)>=2)reasons.push('repetition');
      if(reasons.length)moves.push({move,reasons});
    }return {now,moves};
  }
  const values={p:100,n:320,b:335,r:500,q:900,k:0};
  function evaluate(pos){
    let score=0;
    pos.board.forEach((p,i)=>{if(!p)return;const side=color(p),k=kind(p),r=i>>3,c=i%8;
      const center=7-(Math.abs(3.5-r)+Math.abs(3.5-c)),advance=side==='w'?6-r:r-1;
      const bonus=k==='p'?advance*8+center*3:k==='n'?center*12:k==='b'?center*6:k==='q'?center*2:k==='k'?-center*3:0;
      score+=(side==='w'?1:-1)*(values[k]+bonus);
    });return pos.turn==='w'?score:-score;
  }
  function ordered(pos,moves){return moves.sort((a,b)=>priority(b)-priority(a));
    function priority(m){return (m.promotion?800:0)+(m.ep?100:0)+(pos.board[m.to]?10*values[kind(pos.board[m.to])]-values[kind(pos.board[m.from])]:0)+(m.castle?30:0);}}
  function choose(pos,level='medium',random=Math.random){
    const moves=legal(pos);if(!moves.length)return null;
    if(level==='easy')return moves[Math.floor(random()*moves.length)];
    const deadline=Date.now()+(level==='hard'?650:300),maxDepth=level==='hard'?3:2;
    let best=moves[0],nodes=0;const timeout={};
    function search(p,depth,alpha,beta,ply){
      if((++nodes&127)===0&&Date.now()>=deadline)throw timeout;
      const list=legal(p);if(!list.length)return inCheck(p)?-100000+ply:0;
      if(depth===0)return evaluate(p);
      let value=-Infinity;
      for(const m of ordered(p,list)){value=Math.max(value,-search(apply(p,m),depth-1,-beta,-alpha,ply+1));
        alpha=Math.max(alpha,value);if(alpha>=beta)break;}
      return value;
    }
    for(let depth=1;depth<=maxDepth;depth++){
      let top=-Infinity,choice=best;
      try{for(const m of ordered(pos,[best,...moves.filter(x=>x!==best)])){
        const value=-search(apply(pos,m),depth-1,-Infinity,-top,1);
        if(value>top){top=value;choice=m;}
      }}catch(e){if(e!==timeout)throw e;break;}
      best=choice;
    }return best;
  }
  const square=i=>'abcdefgh'[i%8]+(8-(i>>3));
  return {initial,color,kind,other,attacked,inCheck,legal,apply,key,status,drawClaims,evaluate,choose,square};
})();
