// ═══════════════════════════════════════════════════════════════
//  إضافات ألعاب التحدي داخل دار ماني — متجر، كؤوس، إنجازات، مهام،
//  ألعاب ألعاب التحدي، لودو النجوم، والفيديو السينمائي.
//  كل شيء فوق دار ماني دون تغيير ستايلها.
// ═══════════════════════════════════════════════════════════════
let ARENA_STORE='lamma.arena.solo.v1';
function arenaStoreKey(mode){
  const m=mode||(typeof gameMode!=='undefined'?gameMode:null);
  if(m==='duo')return 'lamma.arena.duo.v1';
  if(m==='multi')return 'lamma.arena.multi.v1';
  return 'lamma.arena.solo.v1';
}
const ARENA_DEFAULT={
  coins:150,xp:0,cups:0,wins:0,plays:0,totalCoins:150,
  owned:['skin:jelly','hat:none','trail:none'],
  players:[
    {skin:'jelly',hat:'none',trail:'none'},
    {skin:'ruby',hat:'cap',trail:'none'},
    {skin:'lime',hat:'cat',trail:'none'},
    {skin:'grape',hat:'phones',trail:'none'}
  ],
  ach:{},stats:{},missions:{day:'',list:[]},lastDaily:'',dailyStreak:0
};
let arena=loadArena();
if(!arena.colorsReset){
  ['jelly','ruby','lime','grape'].forEach((id,i)=>{arena.players[i].skin=id;});
  arena.colorsReset=true;try{localStorage.setItem(ARENA_STORE,JSON.stringify(arena));}catch{}
}
(function migrateHats(){
  const give=(i,id)=>{const key='hat'+i+':'+id;if(!arena.owned.includes(key))arena.owned.push(key);};
  const old=arena.owned.filter(x=>x.startsWith('hat:')&&x!=='hat:none').map(x=>x.slice(4));
  arena.players.forEach((p,i)=>{if(p.hat&&p.hat!=='none')give(i,p.hat);});
  old.forEach(id=>{if(!arena.players.some(p=>p.hat===id))give(0,id);});
  arena.owned=arena.owned.filter(x=>!x.startsWith('hat:')||x==='hat:none');
})();
function loadArena(mode){
  const key=arenaStoreKey(mode);
  try{
    const raw=JSON.parse(localStorage.getItem(key)||'null');
    if(raw&&typeof raw==='object'){
      const p={...ARENA_DEFAULT,...raw};
      if(!Array.isArray(p.players)||p.players.length!==4)p.players=JSON.parse(JSON.stringify(ARENA_DEFAULT.players));
      if(!Array.isArray(p.owned))p.owned=[...ARENA_DEFAULT.owned];
      if(!p.stats||typeof p.stats!=='object')p.stats={};
      if(!p.ach||typeof p.ach!=='object')p.ach={};
      if(!p.missions||typeof p.missions!=='object')p.missions={day:'',list:[]};
      return p;
    }
  }catch{}
  return JSON.parse(JSON.stringify(ARENA_DEFAULT));
}
function saveArena(){try{localStorage.setItem(arenaStoreKey(),JSON.stringify(arena));}catch{}}
function switchArenaMode(mode){
  ARENA_STORE=arenaStoreKey(mode);
  arena=loadArena(mode);
  if(typeof shopPlayer!=='undefined')shopPlayer=0;
  if(!arena.colorsReset){
    ['jelly','ruby','lime','grape'].forEach((id,i)=>{if(arena.players[i])arena.players[i].skin=id;});
    arena.colorsReset=true;saveArena();
  }
  const give=(i,id)=>{const key='hat'+i+':'+id;if(!arena.owned.includes(key))arena.owned.push(key);};
  const old=arena.owned.filter(x=>x.startsWith('hat:')&&x!=='hat:none').map(x=>x.slice(4));
  arena.players.forEach((p,i)=>{if(p.hat&&p.hat!=='none')give(i,p.hat);});
  old.forEach(id=>{if(!arena.players.some(p=>p.hat===id))give(0,id);});
  arena.owned=arena.owned.filter(x=>!x.startsWith('hat:')||x==='hat:none');
  if(typeof arenaSetup!=='undefined'&&arenaSetup){
    const prefs=typeof playerPrefs==='function'?playerPrefs().map(x=>x.name):['لاعب 1','لاعب 2','لاعب 3','لاعب 4'];
    arenaSetup.names=prefs.slice();
    if(mode==='duo'){arenaSetup.total=2;arenaSetup.humans=2;}
    else if(mode==='multi'){arenaSetup.total=4;arenaSetup.humans=4;}
    else{arenaSetup.humans=1;}
  }
}
const AE=(typeof window!=='undefined'&&window.ArenaEngine)||(typeof ArenaEngine!=='undefined'?ArenaEngine:null);
const arenaSkin=id=>AE.SKINS.find(s=>s.id===id)||AE.SKINS[0];
const arenaHat=id=>AE.HATS.find(h=>h.id===id)||AE.HATS[0];
const arenaTrail=id=>AE.TRAILS.find(t=>t.id===id)||AE.TRAILS[0];
const FREE_SKINS=['jelly','ruby','lime','grape'];
/* القبعات خاصة بكل لاعب، والشخصيات والأثر مشتركة */
const arenaOwned=(k,id)=>id==='none'||(k==='skin'&&FREE_SKINS.includes(id))||arena.owned.includes((k==='hat'?'hat'+shopPlayer:k)+':'+id);
const arenaEquipped=(pi,k,id)=>arena.players[pi]&&arena.players[pi][k]===id;

// ── رسم الشخصية على كانفس صغير ────────────────────────────────
function heroCanvas(skin,hat,trail,w=110,h=130){
  return `<canvas class="hero-cv" width="${w}" height="${h}" data-hero-skin="${esc(skin)}" data-hero-hat="${esc(hat)}" data-hero-trail="${esc(trail||'none')}"></canvas>`;
}
function paintHeroes(root=document){
  root.querySelectorAll('canvas.hero-cv').forEach(cv=>{
    if(cv.dataset.painted==='1')return;
    const c=cv.getContext('2d');if(!c)return;
    const w=cv.width,h=cv.height;
    c.clearRect(0,0,w,h);
    const s=Math.min(w/120,h/150);
    try{
      AE.drawHero(c,{x:w/2,y:h-14,skin:cv.dataset.heroSkin,hat:cv.dataset.heroHat,s:s*1.05,t:0.6,face:1,gy:h-14,shadow:true});
    }catch{}
    cv.dataset.painted='1';
  });
}

// ── شريط العملة ───────────────────────────────────────────────
function coinPill(){return `<span class="wallet"><span class="coin-icon">✦</span>${num(arena.coins)}</span>`;}

// ── المتجر ────────────────────────────────────────────────────
let shopTab='skin',shopPlayer=0;
const SHOP_TABS=[['skin','الشخصيات','🧑‍🎤'],['hat','القبعات','🎩'],['trail','الأثر','✨']];
function renderShop(){
  const isSolo=(typeof gameMode!=='undefined'&&gameMode==='solo');
  const isMulti=(typeof gameMode!=='undefined'&&gameMode==='multi');
  const maxShopPlayers=isSolo?1:(isMulti?4:2);
  if(shopPlayer>=maxShopPlayers)shopPlayer=0;
  const p=arena.players[shopPlayer]||arena.players[0];
  const items=shopTab==='skin'?AE.SKINS:shopTab==='hat'?AE.HATS:AE.TRAILS;
  const cards=items.map(it=>{
    const have=arenaOwned(shopTab,it.id),on=arenaEquipped(shopPlayer,shopTab,it.id);
    const art=shopTab==='skin'?heroCanvas(it.id,'none','none',96,112)
      :shopTab==='hat'?heroCanvas(p.skin,it.id,'none',96,112)
      :`<div class="trail-dot" style="color:${it.color||'#fff'}">${({none:'🚫',spark:'✦',bubble:'🫧',heart:'💖',fire:'🔥',rainbow:'🌈'})[it.id]||'✦'}</div>`;
    const label=on?'✔ مُجهّز':have?'تجهيز':`شراء ✦ ${num(it.price)}`;
    const cls=on?'secondary':have?'secondary':arena.coins>=it.price?'primary':'secondary';
    return `<div class="shop-item ${on?'on':''}" style="--rar:${AE.RARITY_COLOR[it.rarity]}">
      <div class="shop-art">${art}</div>
      <strong>${it.name}</strong>
      <span class="rar" style="color:${AE.RARITY_COLOR[it.rarity]}">${AE.RARITY_LABEL[it.rarity]}</span>
      <button class="${cls}" data-action="shop-act" data-tab="${shopTab}" data-id="${it.id}" data-price="${it.price}" ${on?'disabled':''}>${label}</button>
    </div>`;
  }).join('');
  show(`${head('المتجر',isSolo?'متجر اللعب الفردي المستقل.':(isMulti?'متجر اللعب الجماعي (4 لاعبين) المستقل.':'متجر اللعب الثنائي المستقل.'))}
    <div class="shop-layout">
      <aside class="shop-current">
        ${maxShopPlayers>1?`<div class="shop-player-tabs">${Array.from({length:maxShopPlayers},(_,i)=>`<button class="ptab ${i===shopPlayer?'active':''}" data-action="shop-player" data-id="${i}">اللاعب ${num(i+1)}</button>`).join('')}</div>`:''}
        <div class="shop-preview">${heroCanvas(p.skin,p.hat,p.trail,150,180)}</div>
        <strong class="shop-cur-name">${arenaSkin(p.skin).name}</strong>
        <span class="subtle">${arenaHat(p.hat).name} · ${arenaTrail(p.trail).name}</span>
        <div class="shop-wallet">${coinPill()}</div>
      </aside>
      <div class="shop-main">
        <div class="shop-tabs">${SHOP_TABS.map(([k,l,ic])=>`<button class="filter ${shopTab===k?'active':''}" data-action="shop-tab" data-id="${k}">${ic} ${l}</button>`).join('')}</div>
        <div class="shop-grid">${cards}</div>
      </div>
    </div>
    <div class="result-actions"><button class="secondary" data-action="arena-home">${icon('back',16)} الرئيسية</button></div>`,'shop');
  paintHeroes();
}
function shopAct(tab,id,price){
  if(arenaOwned(tab,id)){
    arena.players[shopPlayer][tab]=id;saveArena();soundCue('ui');renderShop();return;
  }
  if(arena.coins<price){soundCue('miss');toast('العملات غير كافية');return;}
  arena.coins-=price;arena.owned.push((tab==='hat'?'hat'+shopPlayer:tab)+':'+id);arena.players[shopPlayer][tab]=id;
  saveArena();soundCue('complete');toast('تم الشراء والتجهيز');renderShop();
}

// ── الكؤوس ────────────────────────────────────────────────────
function renderCups(){
  const lg=AE.leagueOf(arena.cups);
  const pct=lg.next?Math.max(0,Math.min(100,((arena.cups-lg.min)/(lg.next.min-lg.min))*100)):100;
  const coreIcons={tap:'⚡',memory:'🧠',math:'➕',order:'🔢',color:'🎨',reaction:'🚦',timing:'🎯',maze:'🌀',sum:'💎',mosaic:'🧩'};
  const coreEntries=(typeof games!=='undefined'&&Array.isArray(games)?games:[]).map((g,i)=>({id:g.id,name:g.name,icon:coreIcons[g.id]||'🎮',num:i+1}));
  const allCupGames=[...coreEntries,...AE.GAMES.map((g,i)=>({id:g.id,name:g.name,icon:g.icon,num:coreEntries.length+i+1}))];
  const rows=allCupGames.map(g=>{
    const st=arena.stats[g.id]||{plays:0,wins:0};
    const tier=st.wins>=15?['🥇','ذهبي','#ffc233']:st.wins>=5?['🥈','فضي','#cfd8e3']:st.wins>=1?['🥉','برونزي','#cd7f32']:['🔒','مقفل','#9aa0b8'];
    return `<div class="cup-row"><span class="cup-ic">${g.icon}</span><strong>${num(g.num)}. ${g.name}</strong>
      <span class="cup-tier" style="color:${tier[2]}">${tier[0]} ${tier[1]}</span>
      <span class="subtle">${num(st.wins)} فوز · ${num(st.plays)} مباراة</span></div>`;
  }).join('');
  show(`${head('الكؤوس','دوري الكؤوس وإنجازاتك في كل لعبة.')}
    <section class="game-panel cup-hero">
      <div class="cup-big">🏆<b>${num(arena.cups)}</b></div>
      <div class="cup-league">
        <span class="subtle">دوري الكؤوس</span>
        <h2 style="color:${lg.color}">${lg.icon} ${lg.name}</h2>
        <div class="cup-bar"><i style="width:${pct}%"></i></div>
        <p class="subtle">${lg.next?`${num(lg.next.min-arena.cups)} كأساً للوصول إلى ${lg.next.name}`:'أعلى دوري!'}</p>
      </div>
    </section>
    <section class="game-panel"><div class="section-head"><div><h2>كؤوس الألعاب</h2><p>كل لعبة لها كأسها الخاص.</p></div></div>
      <div class="cup-list">${rows}</div></section>
    <div class="result-actions"><button class="secondary" data-action="arena-home">${icon('back',16)} الرئيسية</button></div>`,'cups');
}

// ── الإنجازات ─────────────────────────────────────────────────
function renderAch(){
  const list=AE.ACHIEVEMENTS.map(a=>{
    const val=Math.min(a.target,a.value(arena));
    const done=val>=a.target;
    const pct=Math.round(100*val/a.target);
    return `<div class="ach-card ${done?'done':''}">
      <span class="ach-ic">${a.icon}</span>
      <div class="ach-body"><strong>${a.name}</strong><span class="subtle">${a.desc}</span>
        <div class="ach-bar"><i style="width:${pct}%"></i></div>
        <small>${num(val)} / ${num(a.target)} · +${num(a.reward)} ✦</small></div>
      <span class="ach-state">${done?'✔':'…'}</span></div>`;
  }).join('');
  const doneCount=AE.ACHIEVEMENTS.filter(a=>a.value(arena)>=a.target).length;
  show(`${head('الإنجازات',`${num(doneCount)} من ${num(AE.ACHIEVEMENTS.length)} إنجاز مكتمل.`)}
    <div class="ach-grid">${list}</div>
    <div class="result-actions"><button class="secondary" data-action="arena-home">${icon('back',16)} الرئيسية</button></div>`,'ach');
}

// ── المهام ────────────────────────────────────────────────────
function todayKey(){const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
function ensureMissions(){
  const day=todayKey();
  if(arena.missions.day===day&&Array.isArray(arena.missions.list)&&arena.missions.list.length)return;
  const pool=[...AE.MISSION_POOL].sort(()=>Math.random()-0.5).slice(0,4);
  arena.missions={day,list:pool.map(m=>({id:m.id,progress:0,claimed:false}))};
  saveArena();
}
function missionValue(m){
  if(m.key==='wins')return arena.wins;
  if(m.key==='plays')return arena.plays;
  if(m.key==='distinct')return Object.keys(arena.stats).filter(k=>(arena.stats[k]?.plays||0)>0).length;
  if(m.key==='chess')return arena.stats.chess?.plays||0;
  if(m.key==='ludo')return arena.stats.ludo?.plays||0;
  if(m.key==='cups')return arena.cups;
  if(m.key==='tour')return arena.tournaments||0;
  return 0;
}
function renderMissions(){
  ensureMissions();
  const rows=arena.missions.list.map(st=>{
    const def=AE.MISSION_POOL.find(m=>m.id===st.id);if(!def)return '';
    const val=Math.min(def.target,missionValue(def));
    const done=val>=def.target;
    return `<div class="mission-card ${st.claimed?'claimed':''}">
      <div class="mission-body"><strong>${def.text}</strong>
        <div class="ach-bar"><i style="width:${Math.round(100*val/def.target)}%"></i></div>
        <small>${num(val)} / ${num(def.target)} · +${num(def.reward)} ✦</small></div>
      <button class="${st.claimed?'secondary':done?'primary':'secondary'}" data-action="mission-claim" data-id="${st.id}" ${st.claimed||!done?'disabled':''}>${st.claimed?'تم الاستلام':done?'استلام':'قيد التقدم'}</button>
    </div>`;
  }).join('');
  show(`${head('المهام','مهام يومية تتجدد كل يوم.')}
    <div class="notice">${icon('spark',18)} أكمل المهام واجمع العملات الإضافية. العملة موحّدة لكل اللاعبين.</div>
    <div class="mission-list">${rows}</div>
    <div class="result-actions"><button class="secondary" data-action="arena-home">${icon('back',16)} الرئيسية</button></div>`,'missions');
}
function claimMission(id){
  const st=arena.missions.list.find(m=>m.id===id);if(!st||st.claimed)return;
  const def=AE.MISSION_POOL.find(m=>m.id===id);if(!def)return;
  if(missionValue(def)<def.target)return;
  st.claimed=true;arena.coins+=def.reward;arena.totalCoins+=def.reward;saveArena();
  soundCue('complete');toast('+'+num(def.reward)+' عملة');renderMissions();
}

// ── تحديث التقدم بعد مباراة ───────────────────────────────────
function arenaRecord(gameId,rank,n){
  arena.plays++;arena.wins+=rank===1?1:0;
  arena.stats[gameId]=arena.stats[gameId]||{plays:0,wins:0};
  arena.stats[gameId].plays++;if(rank===1)arena.stats[gameId].wins++;
  const coins=rank===1?60:rank===2?35:rank===3?20:10;
  const xp=rank===1?40:rank===2?25:rank===3?15:8;
  arena.coins+=coins;arena.totalCoins+=coins;arena.xp+=xp;
  if(rank===1){arena.cups+=1;arena.streak=(arena.streak||0)+1;arena.bestStreak=Math.max(arena.bestStreak||0,arena.streak);}
  else{arena.streak=0;}
  saveArena();
  return {coins,xp};
}

// ── ألعاب ألعاب التحدي ───────────────────────────────────────
const ARENA_DIFFS=[['easy','سهل',0.15],['medium','متوسط',0.6],['hard','صعب',1.0],['legendary','أسطوري',1.35]];
let arenaSetup={game:null,total:4,humans:1,diff:'medium',names:['لاعب 1','لاعب 2','لاعب 3','لاعب 4']};
function arenaSetupInitNames(n){arenaSetup.names=n.slice(0,4);}
if(Array.isArray(arena.names)&&arena.names.length===4)arenaSetupInitNames(arena.names);
function arenaCardScene(g,idx){
  const a=g.c1||'#9b72f2',b=g.c2||'#2b1e4a';
  const gid='ag_'+g.id;
  const cx=60+(idx*37)%120,cy=28+(idx*19)%34;
  return `<svg class="arena-bg-svg" viewBox="0 0 240 132" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="${gid}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${a}" stop-opacity=".42"/><stop offset="55%" stop-color="${b}" stop-opacity=".72"/><stop offset="100%" stop-color="#171226"/></linearGradient>
      <radialGradient id="${gid}g" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="${a}" stop-opacity=".5"/><stop offset="100%" stop-color="${a}" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="240" height="132" fill="url(#${gid}s)"/>
    <circle cx="${cx}" cy="${cy}" r="58" fill="url(#${gid}g)"/>
    <path d="M0 104 Q60 ${74+(idx%3)*8} 120 96 T240 88 V132 H0 Z" fill="#181229" fill-opacity=".55"/>
    <path d="M0 116 Q75 ${96+(idx%2)*10} 150 112 T240 104 V132 H0 Z" fill="#120d21" fill-opacity=".75"/>
    <circle cx="${26+(idx*41)%190}" cy="${18+(idx*23)%40}" r="2.2" fill="#ffe8be" fill-opacity=".55"/>
    <circle cx="${48+(idx*53)%170}" cy="${24+(idx*17)%42}" r="1.5" fill="#fff" fill-opacity=".45"/>
    <circle cx="${16+(idx*29)%200}" cy="${32+(idx*13)%38}" r="1.8" fill="${a}" fill-opacity=".55"/>
    <circle cx="120" cy="66" r="36" fill="${a}" fill-opacity=".14" stroke="${a}" stroke-opacity=".28" stroke-width="1.5"/>
  </svg>`;
}
function arenaGameCard(g){
  const arcadeList=(typeof AE!=='undefined'&&AE)?AE.GAMES.filter(x=>x.kind==='arcade'):[];
  const idx=arcadeList.findIndex(x=>x.id===g.id);
  const base=(typeof games!=='undefined'&&Array.isArray(games))?games.length:10;
  const orderNum=base+(idx>=0?idx+1:1);
  return `<button class="game-card arena-card" data-action="arena-pick" data-id="${g.id}" style="--tile:${g.c1};--tile-c2:${g.c2||'#261c3d'};--tile-ink:#fff">
    <div class="card-art">${arenaCardScene(g,idx>=0?idx:0)}<span class="arena-emoji">${g.icon}</span><span class="card-index">${num(orderNum)}</span></div>
    <div class="card-body"><h3>${g.name}</h3><p>${g.desc}</p>
      <div class="card-meta"><span>${icon('users',15)} ${(typeof gameMode!=='undefined'&&gameMode==='duo')?'لاعبان':((typeof gameMode!=='undefined'&&gameMode==='multi')?'4 لاعبين':(g.teams?'2 / 4 لاعبين':g.sizes.join(' / ')+' لاعبين'))}</span><span class="go">${icon('arrow',16)}</span></div></div>
  </button>`;
}
function renderArenaList(){
  show(`${head('ألعاب ألعاب التحدي','نفس ألعاب ألعاب التحدي بستايل دار ماني.')}
    <div class="notice">${icon('users',18)} اختر لعبة، ثم حدّد عدد اللاعبين ومستوى الحاسوب وأسماء اللاعبين.</div>
    <div class="game-grid">${AE.GAMES.filter(g=>g.kind==='arcade').map(arenaGameCard).join('')}</div>
    <div class="result-actions"><button class="secondary" data-action="arena-home">${icon('back',16)} الرئيسية</button></div>`,'arena');
}
function openArenaSetup(id){
  const g=AE.gameOf(id);if(!g)return;
  const isDuo=(typeof gameMode!=='undefined'&&gameMode==='duo');
  const isMulti=(typeof gameMode!=='undefined'&&gameMode==='multi');
  const allowedSizes=g.teams?[2,4]:g.sizes;
  arenaSetup.game=id;
  if(isDuo){
    arenaSetup.total=2;arenaSetup.humans=2;
  }else if(isMulti){
    arenaSetup.total=4;arenaSetup.humans=4;
  }else{
    if(!allowedSizes.includes(arenaSetup.total))arenaSetup.total=allowedSizes[0];
    arenaSetup.humans=1;
  }
  const names=(typeof playerPrefs==='function'?playerPrefs().map(x=>x.name):arenaSetup.names);arenaSetup.names=names.slice();
  const teamNote=g.teams?'عند اختيار 4 لاعبين يتم تقسيم الفرق بالتساوي (2 ضد 2)، وعند لاعبين (1 ضد 1).':'';
  openModal('arena-setup',`${modalHead(g.icon+' '+g.name)}
    <p class="subtle">${g.desc}</p>
    <form id="arenaForm" data-id="${id}">
      ${isMulti
        ? `<div class="family-player-fields">${[0,1,2,3].map(i=>`
            <fieldset class="player-editor"><legend>اللاعب ${num(i+1)}</legend>
              <label class="field">الاسم<input name="p${i+1}" maxlength="18" value="${esc(names[i]||('لاعب '+(i+1)))}" required></label>
            </fieldset>`).join('')}</div>
           <input type="hidden" name="total" value="4">
           <input type="hidden" name="humans" value="4">
           <div class="field-static"><span>عدد اللاعبين</span><small>4 لاعبين (ثابت · دون روبوت)</small></div>
           ${g.teams?'<p class="setup-note">يتم تقسيم الفرق بالتساوي تلقائياً (2 ضد 2).</p>':''}`
        : isDuo
        ? `<div class="family-player-fields">${[0,1].map(i=>`
            <fieldset class="player-editor"><legend>اللاعب ${num(i+1)}</legend>
              <label class="field">الاسم<input name="p${i+1}" maxlength="18" value="${esc(names[i]||('لاعب '+(i+1)))}" required></label>
            </fieldset>`).join('')}</div>
           <input type="hidden" name="total" value="2">
           <input type="hidden" name="humans" value="2">
           <div class="field-static"><span>عدد اللاعبين</span><small>لاعبان (ثابت · دون روبوت)</small></div>`
        : `<div class="family-player-fields">
            <fieldset class="player-editor"><legend>اسم اللاعب</legend>
              <label class="field">الاسم<input name="p1" maxlength="18" value="${esc(names[0]||'لاعب 1')}" required></label>
            </fieldset></div>
           <input type="hidden" name="humans" value="1">
           <div class="field-static"><span>اللاعبون البشر على هذا الجهاز</span><small>1 (ثابت)</small></div>
           <label class="field">عدد اللاعبين (مع الروبوتات)<select name="total">${allowedSizes.map(s=>`<option value="${s}" ${s===arenaSetup.total?'selected':''}>${num(s)} لاعبين</option>`).join('')}</select></label>
           <label class="field">مستوى الصعوبة<select name="diff">${ARENA_DIFFS.map(([k,l])=>`<option value="${k}" ${k===arenaSetup.diff?'selected':''}>${l}</option>`).join('')}</select></label>
           ${teamNote?`<p class="setup-note">${teamNote}</p>`:'<p class="setup-note">باقي اللاعبين روبوتات حسب مستوى الصعوبة المختار.</p>'}`}
      <div class="modal-actions"><button class="primary" type="submit">ابدأ اللعب ${icon('arrow',17)}</button>
      <button class="secondary" type="button" data-action="close-modal">إلغاء</button></div>
    </form>`);
}
function arenaSlots(total,humans,names,gameDef=null){
  const used=new Set();
  const skins=AE.SKINS.map(s=>s.id);
  const hats=AE.HATS.map(h=>h.id);
  const bots=[...AE.BOT_NAMES].sort(()=>Math.random()-0.5);
  return Array.from({length:total},(_,i)=>{
    let skin,hat,trail;
    if(i===0){skin=arena.players[0].skin;hat=arena.players[0].hat;trail=arena.players[0].trail;}
    else if(i<humans){skin=arena.players[i].skin;hat=arena.players[i].hat;trail=arena.players[i].trail;}
    else{
      const free=skins.filter(s=>!used.has(s)&&s!==arena.players[0].skin);
      skin=free.length?free[Math.floor(Math.random()*free.length)]:skins[i%skins.length];
      hat=hats[Math.floor(Math.random()*hats.length)];trail='none';
    }
    /* لا يظهر لاعبان بنفس الشخصية في المباراة */
    if(used.has(skin))skin=[...FREE_SKINS,...skins].find(x=>!used.has(x))||skin;
    used.add(skin);
    return {i,human:i<humans,name:i<humans?(names[i]||('لاعب '+(i+1))):bots[i%bots.length],skin,hat,trail,team:gameDef?.teams?(i%2):i};
  });
}
let arenaRun=null,arenaCupMode=false;
function startArenaCup(id){
  const n=(typeof sessionPlayerCount==='function')?sessionPlayerCount():4;
  arenaSetup.game=id;arenaSetup.total=n;arenaSetup.humans=n;arenaSetup.diff='medium';
  arenaSetup.names=(session.names||[]).slice(0,n);
  arenaCupMode=true;
  startArenaMatch();
}
function startArenaMatch(){
  const s=arenaSetup,g=AE.gameOf(s.game);
  const diff=(ARENA_DIFFS.find(d=>d[0]===s.diff)||ARENA_DIFFS[1])[2];
  const slots=arenaSlots(s.total,s.humans,s.names,g);
  const theme=AE.THEMES[Math.floor(Math.random()*AE.THEMES.length)].id;
  const game=AE.createGame(s.game,slots,diff,theme);
  arenaRun={game,slots,gameId:s.game,def:g,phase:'intro',pt:0,last:performance.now(),raf:0,lastCount:99,done:false};
  show(`
    <section class="game-panel arena-panel">
      <div class="arena-stage"><canvas id="arenaCanvas" width="960" height="540"></canvas>${arenaTouchOverlayHTML(slots,s.game)}</div>
    </section>`,'arena-play');
  bindArenaTouchOverlay();
  if(typeof applyKeybindsToEngine==='function')applyKeybindsToEngine();AE.input.attach();AE.input.active=true;
  const cv=document.getElementById('arenaCanvas'),c=cv?.getContext('2d');
  if(!cv||!c){arenaRun=null;return;}
  const loop=now=>{
    if(!arenaRun)return;
    const dt=Math.min(0.05,Math.max(0,(now-arenaRun.last)/1000));arenaRun.last=now;
    const inps=AE.input.poll(slots.length);
    mergeArenaTouchInputs(inps,slots);
    try{
      if(arenaRun.phase==='intro'){
        arenaRun.pt+=dt;
        const cnt=Math.ceil(3-arenaRun.pt);
        if(cnt!==arenaRun.lastCount&&cnt>0){arenaRun.lastCount=cnt;AE.sfx.count();}
        if(arenaRun.pt>=3.5){arenaRun.phase='play';AE.sfx.go();}
      }else if(arenaRun.phase==='play'){
        game.update(dt,inps);
        if(game.done){arenaRun.phase='end';arenaRun.pt=0;}
      }else if(arenaRun.phase==='end'){
        arenaRun.pt+=dt;
        if(arenaRun.pt>1.6&&!arenaRun.done){arenaRun.done=true;finishArenaMatch();return;}
      }
      game.draw(c);
    }catch(err){console.error('Arena frame error:',err);}
    if(arenaRun.phase==='intro'){
      c.fillStyle='rgba(4,2,24,0.62)';c.fillRect(0,0,960,540);
      c.textAlign='center';c.font='900 60px Tahoma, Arial, sans-serif';c.fillStyle='#fff';
      c.fillText(g.icon+' '+g.name,480,150);
      c.font='700 20px Tahoma, Arial, sans-serif';c.fillStyle='rgba(255,255,255,0.85)';
      c.fillText(g.desc,480,192);
      const humans=slots.filter(x=>x.human);
      humans.forEach((x,k)=>{
        const px=480+(k-(humans.length-1)/2)*210;
        c.fillStyle='rgba(255,255,255,0.1)';c.strokeStyle=AE.PCOL[x.i];c.lineWidth=2;
        c.beginPath();c.roundRect(px-98,230,196,62,14);c.fill();c.stroke();
        c.fillStyle=AE.PCOL[x.i];c.font='900 15px Tahoma, Arial, sans-serif';
        c.fillText(x.name.slice(0,12),px,255);
        c.fillStyle='#fff';c.font='700 13px Tahoma, Arial, sans-serif';
        c.fillText(AE.KEY_LABELS[x.i],px,278);
      });
      const left=3-arenaRun.pt,n=Math.ceil(left),k=1-(left-Math.floor(left));
      c.font=`900 ${150+(1-k)*40}px Tahoma, Arial, sans-serif`;
      c.fillStyle=n>0?'#ffd43b':'#7dff6b';c.strokeStyle='rgba(0,0,0,0.6)';c.lineWidth=10;
      c.globalAlpha=n>0?Math.min(1,1.4-k):Math.max(0,1-(arenaRun.pt-3)*2.2);
      const txt=n>0?String(n):'انطلق!';
      c.strokeText(txt,480,440);c.fillText(txt,480,440);c.globalAlpha=1;
    }else if(arenaRun.phase==='end'){
      const k=Math.min(1,arenaRun.pt*2.5);
      c.fillStyle=`rgba(4,2,24,${0.5*k})`;c.fillRect(0,0,960,540);
      c.textAlign='center';c.font=`900 ${70*(0.6+0.4*k)}px Tahoma, Arial, sans-serif`;
      c.fillStyle='#fff';c.strokeStyle='rgba(0,0,0,0.7)';c.lineWidth=10;c.globalAlpha=k;
      c.strokeText('🏁 انتهت!',480,270);c.fillText('🏁 انتهت!',480,270);c.globalAlpha=1;
    }
    arenaRun.raf=requestAnimationFrame(loop);
  };
  arenaRun.raf=requestAnimationFrame(loop);
}
function finishArenaMatch(){
  if(!arenaRun)return;
  const {game,slots,gameId,def}=arenaRun;
  cancelAnimationFrame(arenaRun.raf);AE.input.active=false;resetArenaTouchPads();
  const ranks=game.ranks(),scores=game.scores.slice();
  const order=ranks.map((r,i)=>({r,i})).sort((a,b)=>a.r-b.r||a.i-b.i);
  const reward=arenaRecord(gameId,ranks[0],slots.length);
  arenaRun=null;
  if(arenaCupMode){arenaCupMode=false;finishArenaCup(gameId,def,ranks,scores,order);return;}
  const MEDAL=['🥇','🥈','🥉','4️⃣'];
  show(`${head('نتيجة المباراة',def.icon+' '+def.name)}
    <section class="result-panel">
      <div class="result-icon">${ranks[0]===1?'🏆':'🎮'}</div>
      <h2>${ranks[0]===1?'فزت!':'انتهت المباراة'}</h2>
      <p>${ranks[0]===1?'أحسنت!':'حاول مرة أخرى.'}</p>
      <div class="result-scores four">${order.map(({r,i})=>`<div class="result-score">
        <span>${MEDAL[Math.min(3,r-1)]} ${esc(slots[i].name)}</span>
        <strong>${num(scores[i])}</strong><small>${slots[i].human?'بشري':'حاسوب'}</small></div>`).join('')}</div>
      <div class="arena-reward"><span>+${num(reward.coins)} ✦</span><span>+${num(reward.xp)} XP</span></div>
      <div class="result-actions">
        <button class="primary" data-action="arena-again" data-id="${gameId}">${icon('refresh',18)} العب مجدداً</button>
        <button class="secondary" data-action="home">الرئيسية</button>
      </div>
    </section>`,'result');
  soundCue(ranks[0]===1?'win':'finish');
}

// ── لودو النجوم بستايل دار ماني ───────────────────────────────
const LUDO_TRACK=[[6,1],[6,2],[6,3],[6,4],[6,5],[5,6],[4,6],[3,6],[2,6],[1,6],[0,6],[0,7],[0,8],[1,8],[2,8],[3,8],[4,8],[5,8],[6,9],[6,10],[6,11],[6,12],[6,13],[6,14],[7,14],[8,14],[8,13],[8,12],[8,11],[8,10],[8,9],[9,8],[10,8],[11,8],[12,8],[13,8],[14,8],[14,7],[14,6],[13,6],[12,6],[11,6],[10,6],[9,6],[8,5],[8,4],[8,3],[8,2],[8,1],[8,0],[7,0],[6,0]];
const LUDO_START=[0,13,26,39];
const LUDO_SAFE=new Set([0,13,26,39,8,21,34,47]);
const LUDO_HOME=[[[7,1],[7,2],[7,3],[7,4],[7,5]],[[1,7],[2,7],[3,7],[4,7],[5,7]],[[7,13],[7,12],[7,11],[7,10],[7,9]],[[13,7],[12,7],[11,7],[10,7],[9,7]]];
const LUDO_BX=[0,9,9,0],LUDO_BY=[0,0,9,9];
const LUDO_COL=['#e77681','#58b7ad','#e7a65d','#6e9cda'];
const LUDO_DARK=['#b34d5c','#2f7d75','#a86a2c','#3f6aa0'];
const LUDO_NAME=['الأحمر','الأخضر','الأصفر','الأزرق'];
const LUDO_CENTER=[[6.75,7.5],[7.5,6.75],[8.25,7.5],[7.5,8.25]];
const ludoAbs=(seat,prog)=>prog>=0&&prog<=50?(LUDO_START[seat]+prog)%52:-1;
function ludoPos(seat,k,prog){
  if(prog<0)return [LUDO_BX[seat]+(k%2?4:2),LUDO_BY[seat]+(k<2?2:4)];
  if(prog<=50){const [r,c]=LUDO_TRACK[(LUDO_START[seat]+prog)%52];return [c+0.5,r+0.5];}
  if(prog<=55){const [r,c]=LUDO_HOME[seat][prog-51];return [c+0.5,r+0.5];}
  const [x,y]=LUDO_CENTER[seat],o=(k-1.5)*0.17;
  return seat%2===0?[x,y+o]:[x+o,y];
}
const ludoMovable=(toks,dice)=>toks.map((p,k)=>((p===-1&&dice===6)||(p>=0&&p+dice<=56)?k:-1)).filter(k=>k>=0);
let ludo=null,ludoTimer=null,ludoSpin=null,ludoTimers=[];
function ludoDelay(fn,ms){const id=setTimeout(()=>{ludoTimers=ludoTimers.filter(t=>t!==id);fn();},ms);ludoTimers.push(id);return id;}
function clearLudoTimers(){
  if(ludoTimer){clearTimeout(ludoTimer);ludoTimer=null;}
  if(ludoSpin){clearInterval(ludoSpin);ludoSpin=null;}
  for(const id of ludoTimers)clearTimeout(id);
  ludoTimers=[];
}
function renderLudoMenu(){
  clearLudoTimers();ludo=null;
  const isDuo=(typeof gameMode!=='undefined'&&gameMode==='duo');
  const isMulti=(typeof gameMode!=='undefined'&&gameMode==='multi');
  const prefs=typeof playerPrefs==='function'?playerPrefs().map(x=>x.name):arenaSetup.names;
  show(`${head('لودو النجوم',isMulti?'لعب جماعي · 4 لاعبين دون روبوت':(isDuo?'لعب ثنائي · لاعبان على نفس الجهاز':'لعب فردي · ضد الروبوتات'))}
    <section class="game-panel ludo-menu">
      <div class="ludo-menu-art">🎲</div>
      <h2>${isMulti?'لودو لـ 4 لاعبين':(isDuo?'لودو للاعبين':'لودو فردي')}</h2>
      <p class="subtle">أخرج بـ 6 · خذ قطع الخصوم · الخانات ★ آمنة · ادخل البيت برقم دقيق · 6 = دور إضافي</p>
      <form id="ludoForm">
        ${isMulti
          ? `<input type="hidden" name="total" value="4">
             <input type="hidden" name="humans" value="4">
             <div class="field-static"><span>عدد اللاعبين</span><small>4 لاعبين (ثابت · دون حاسوب)</small></div>
             <div class="family-player-fields">${[0,1,2,3].map(i=>`
               <fieldset class="player-editor"><legend>اللاعب ${num(i+1)}</legend>
                 <label class="field">الاسم<input name="p${i+1}" maxlength="18" value="${esc(prefs[i]||('لاعب '+(i+1)))}" required></label>
               </fieldset>`).join('')}</div>`
          : isDuo
          ? `<input type="hidden" name="total" value="2">
             <input type="hidden" name="humans" value="2">
             <div class="field-static"><span>عدد اللاعبين</span><small>لاعبان (ثابت · دون حاسوب)</small></div>
             <div class="family-player-fields">${[0,1].map(i=>`
               <fieldset class="player-editor"><legend>اللاعب ${num(i+1)}</legend>
                 <label class="field">الاسم<input name="p${i+1}" maxlength="18" value="${esc(prefs[i]||('لاعب '+(i+1)))}" required></label>
               </fieldset>`).join('')}</div>`
          : `<input type="hidden" name="humans" value="1">
             <div class="field-static"><span>اللاعبون البشر على هذا الجهاز</span><small>1 (ثابت)</small></div>
             <label class="field">عدد اللاعبين<select name="total"><option value="2">2 لاعبين</option><option value="3">3 لاعبين</option><option value="4" selected>4 لاعبين</option></select></label>
             <label class="field">مستوى الصعوبة<select name="diff">${ARENA_DIFFS.map(([k,l])=>`<option value="${k}" ${k==='medium'?'selected':''}>${l}</option>`).join('')}</select></label>
             <div class="family-player-fields">
               <fieldset class="player-editor"><legend>اسم اللاعب</legend>
                 <label class="field">الاسم<input name="p1" maxlength="18" value="${esc(prefs[0]||'لاعب 1')}" required></label>
               </fieldset></div>`}
        <div class="modal-actions"><button class="primary" type="submit">ابدأ اللعب ${icon('arrow',17)}</button>
        <button class="secondary" type="button" data-action="home">رجوع</button></div>
      </form>
    </section>`,'ludo-menu');
}
function startLudo(total,humans,diff,names){
  clearLudoTimers();
  const players=total===2?[0,2]:total===3?[0,1,2]:[0,1,2,3];
  ludo={players,turn:0,dice:null,phase:'roll',tokens:[0,1,2,3].map(()=>[-1,-1,-1,-1]),movable:[],sixes:0,log:'ابدأ برمي النرد!',winner:-1,humans:Math.min(humans,total),diff,names,face:1};
  renderLudo();
  ludoAI();
}
function ludoIsHuman(seat){return ludo.players.indexOf(seat)<ludo.humans;}
function renderLudo(){
  if(!ludo)return;
  const g=ludo,seatNow=g.players[g.turn];
  const items=[];const stack={};
  for(const seat of g.players)g.tokens[seat].forEach((p,k)=>{
    const [x,y]=ludoPos(seat,k,p);const kk=x.toFixed(2)+','+y.toFixed(2);
    const n=stack[kk]||0;stack[kk]=n+1;const off=p>=0&&p<56?n*0.16:0;
    items.push({seat,k,x:x+off,y:y-off});
  });
  const cells=[];
  for(let s=0;s<4;s++){
    const active=g.players.includes(s);
    cells.push(`<g opacity="${active?1:0.28}"><rect x="${LUDO_BX[s]}" y="${LUDO_BY[s]}" width="6" height="6" fill="${LUDO_DARK[s]}"/><rect x="${LUDO_BX[s]+0.35}" y="${LUDO_BY[s]+0.35}" width="5.3" height="5.3" rx="0.45" fill="none" stroke="${LUDO_COL[s]}" stroke-width="0.1"/><rect x="${LUDO_BX[s]+1}" y="${LUDO_BY[s]+1}" width="4" height="4" rx="0.6" fill="#231c36" stroke="${LUDO_COL[s]}" stroke-width="0.08"/>${[0,1,2,3].map(k=>`<circle cx="${LUDO_BX[s]+(k%2?4:2)}" cy="${LUDO_BY[s]+(k<2?2:4)}" r="0.58" fill="${LUDO_COL[s]}" opacity="0.28" stroke="${LUDO_COL[s]}" stroke-width="0.08"/>`).join('')}</g>`);
  }
  LUDO_TRACK.forEach(([r,c],i)=>{
    const st=LUDO_START.indexOf(i);
    cells.push(`<rect x="${c}" y="${r}" width="1" height="1" fill="${st>=0?LUDO_DARK[st]:((r+c)%2?'#2c2342':'#362a50')}" stroke="${st>=0?LUDO_COL[st]:'#5d4b7a'}" stroke-width="0.06"/>`);
    if(LUDO_SAFE.has(i)&&st<0)cells.push(`<text x="${c+0.5}" y="${r+0.74}" font-size="0.78" text-anchor="middle" fill="#f2d499">★</text>`);
    if(st>=0)cells.push(`<text x="${c+0.5}" y="${r+0.72}" font-size="0.7" text-anchor="middle" fill="#ffe8be">★</text>`);
  });
  LUDO_HOME.forEach((cellsH,s)=>cellsH.forEach(([r,c],i)=>{
    cells.push(`<rect x="${c}" y="${r}" width="1" height="1" fill="${LUDO_COL[s]}" opacity="${g.players.includes(s)?0.72:0.2}" stroke="#1c162b" stroke-width="0.06"/>`);
  }));
  cells.push(`<polygon points="6,6 6,9 7.5,7.5" fill="${LUDO_COL[0]}"/><polygon points="6,6 9,6 7.5,7.5" fill="${LUDO_COL[1]}"/><polygon points="9,6 9,9 7.5,7.5" fill="${LUDO_COL[2]}"/><polygon points="6,9 9,9 7.5,7.5" fill="${LUDO_COL[3]}"/>`);
  items.forEach(it=>{
    const mv=g.movable.includes(it.k)&&g.players[g.turn]===it.seat&&ludoIsHuman(it.seat)&&g.phase==='move';
    cells.push(`<g class="ludo-token ${mv?'movable':''}" data-ludo-token="${it.k}" data-ludo-seat="${it.seat}" style="transform:translate(${it.x}px,${it.y}px);cursor:${mv?'pointer':'default'}">
      ${mv?'<circle r="0.55" fill="none" stroke="#fff" stroke-width="0.1" class="ludo-pulse"/>':''}
      <ellipse cx="0.04" cy="0.3" rx="0.34" ry="0.14" fill="rgba(0,0,0,0.3)"/>
      <circle r="0.4" fill="${LUDO_DARK[it.seat]}" stroke="#fff" stroke-width="0.07"/>
      <circle r="0.29" cy="-0.03" fill="${LUDO_COL[it.seat]}"/>
      <circle cx="-0.1" cy="-0.12" r="0.08" fill="#fff" opacity="0.8"/>
      <circle cx="-0.07" cy="0.02" r="0.04" fill="#222"/><circle cx="0.09" cy="0.02" r="0.04" fill="#222"/></g>`);
  });
  const pips={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
  const die=`<div class="ludo-die ${g.phase==='rolling'?'spin':''}" ${g.phase==='roll'&&ludoIsHuman(seatNow)?'data-action="ludo-roll"':''} style="--dc:${LUDO_COL[seatNow]};box-shadow:0 0 0 4px ${LUDO_COL[seatNow]},0 8px 20px rgba(0,0,0,.25)">${Array.from({length:9},(_,i)=>`<i class="${(pips[g.face]||[]).includes(i)?'on':''}"></i>`).join('')}</div>`;
  const playersHTML=g.players.map(s=>{
    const home=g.tokens[s].filter(p=>p===56).length;
    const act=g.players[g.turn]===s&&g.phase!=='over';
    return `<div class="ludo-player ${act?'active':''}" style="--pc:${LUDO_COL[s]}">
      <span class="ludo-dot" style="background:${LUDO_COL[s]}"></span>
      <b>${esc(g.names[s]||LUDO_NAME[s])}</b>
      <small>${ludoIsHuman(s)?'👤':'🤖'} · في البيت ${num(home)}/4</small></div>`;
  }).join('');
  show(`
    <section class="game-panel ludo-panel">
      <div class="ludo-layout">
        <div class="ludo-board-wrap"><svg viewBox="0 0 15 15" class="ludo-board">${cells.join('')}</svg>
          ${g.phase==='over'?`<div class="ludo-over"><div><div class="ludo-trophy">🏆</div><h3 style="color:${LUDO_COL[g.winner]}">فاز ${esc(g.names[g.winner]||LUDO_NAME[g.winner])}!</h3>
            <div class="result-actions"><button class="primary" data-action="ludo-new">جولة جديدة</button><button class="secondary" data-action="home">القائمة</button></div></div></div>`:die}
        </div>
        <aside class="ludo-side">
          <div class="ludo-players">${playersHTML}</div>
          <div class="ludo-roll"><p class="ludo-log">${esc(g.log)}</p>
            <button class="primary" data-action="ludo-roll" ${g.phase!=='roll'||!ludoIsHuman(seatNow)?'disabled':''}>🎲 ارمِ النرد</button></div>
        </aside>
      </div>
    </section>`,'ludo');
}
function ludoNextTurn(){
  const g=ludo;g.turn=(g.turn+1)%g.players.length;g.phase='roll';g.dice=null;g.sixes=0;g.movable=[];
  g.log='دور '+(g.names[g.players[g.turn]]||LUDO_NAME[g.players[g.turn]]);
  renderLudo();ludoAI();
}
function ludoRoll(){
  const g=ludo;if(!g||g.phase!=='roll')return;
  g.phase='rolling';g.log='يُرمى النرد…';renderLudo();
  let n=0;
  if(ludoSpin){clearInterval(ludoSpin);ludoSpin=null;}
  ludoSpin=setInterval(()=>{
    if(!ludo){clearInterval(ludoSpin);ludoSpin=null;return;}
    ludo.face=1+Math.floor(Math.random()*6);renderLudo();
    if(++n>=8){
      clearInterval(ludoSpin);ludoSpin=null;
      const v=1+Math.floor(Math.random()*6);ludo.face=v;ludo.dice=v;
      ludo.sixes=v===6?ludo.sixes+1:0;
      if(ludo.sixes>=3){ludo.log='ثلاث ستّات متتالية! يُلغى دورك 😬';ludo.phase='wait';renderLudo();ludoDelay(()=>{if(ludo)ludoNextTurn();},1100);return;}
      const seat=ludo.players[ludo.turn];
      const mv=ludoMovable(ludo.tokens[seat],v);
      ludo.movable=mv;
      if(!mv.length){
        ludo.phase='wait';ludo.log='لا توجد حركة ممكنة';renderLudo();
        ludoDelay(()=>{
          if(!ludo)return;
          if(v===6){ludo.phase='roll';ludo.log='ستة! ارمِ مجدداً';renderLudo();ludoAI();}
          else ludoNextTurn();
        },950);
      }else{
        ludo.phase='move';
        ludo.log=ludoIsHuman(seat)?'اختر قطعة لتحريكها':'';
        renderLudo();
        if(!ludoIsHuman(seat))ludoDelay(()=>{if(ludo&&ludo.phase==='move')ludoMove(ludoAIChoose());},650);
      }
    }
  },75);
}
function ludoMove(k){
  const g=ludo;if(!g||g.phase!=='move'||!g.movable.includes(k))return;
  const seat=g.players[g.turn],dice=g.dice;
  g.phase='anim';g.movable=[];renderLudo();
  const from=g.tokens[seat][k];
  const step=()=>{
    if(!ludo)return;
    if(from===-1){ludo.tokens[seat][k]=0;renderLudo();ludoDelay(after,260);return;}
    let left=dice;
    const tick=()=>{
      if(!ludo)return;
      if(left<=0){after();return;}
      ludo.tokens[seat][k]+=1;left--;renderLudo();ludoDelay(tick,150);
    };
    tick();
  };
  let captured=false;
  const after=()=>{
    if(!ludo)return;
    const np=ludo.tokens[seat][k];captured=false;
    const ab=ludoAbs(seat,np);
    if(ab>=0&&!LUDO_SAFE.has(ab)){
      for(const o of ludo.players){
        if(o===seat)continue;
        const here=ludo.tokens[o].map((p,j)=>ludoAbs(o,p)===ab?j:-1).filter(j=>j>=0);
        if(here.length===1){ludo.tokens[o][here[0]]=-1;captured=true;}
      }
    }
    if(captured){ludo.log='تم أخذ قطعة! 💥 دور إضافي';renderLudo();ludoDelay(finish,600);return;}
    finish();
  };
  const finish=()=>{
    if(!ludo)return;
    const seat2=ludo.players[ludo.turn];
    if(ludo.tokens[seat2].every(p=>p===56)){
      ludo.phase='over';ludo.winner=seat2;ludo.log='فاز '+(ludo.names[seat2]||LUDO_NAME[seat2])+'! 🏆';
      arenaRecord('ludo',1,ludo.players.length);renderLudo();soundCue('win');return;
    }
    const reachedHome=ludo.tokens[seat2][k]===56;
    if(dice===6||captured||reachedHome){
      ludo.phase='roll';ludo.log=reachedHome?'وصلت إلى البيت! ارمِ مجدداً 🏠':dice===6?'ستة! ارمِ مجدداً 🎲':'ارمِ مجدداً';
      if(dice!==6)ludo.sixes=0;
      renderLudo();ludoAI();
    }else ludoNextTurn();
  };
  step();
}
function ludoAIChoose(){
  const g=ludo,seat=g.players[g.turn],dice=g.dice;
  const enemiesAt=ab=>{const out=[];for(const o of g.players)if(o!==seat)g.tokens[o].forEach(p=>{if(ludoAbs(o,p)===ab)out.push({o,p});});return out;};
  const danger=ab=>{let d=0;for(const o of g.players){if(o===seat)continue;for(const p of g.tokens[o]){const ae=ludoAbs(o,p);if(ae>=0){const gap=(ab-ae+52)%52;if(gap>=1&&gap<=6)d++;}}}return d;};
  let best=g.movable[0],bs=-1e9;
  for(const k of g.movable){
    const prog=g.tokens[seat][k],np=prog<0?0:prog+dice;
    let sc=np*0.2+Math.random()*10*(1.2-g.diff);
    if(prog<0)sc+=55;if(np===56)sc+=90;if(np>=51&&prog<51)sc+=35;
    const ab=ludoAbs(seat,np);
    if(ab>=0){
      const en=enemiesAt(ab);
      if(en.length===1&&!LUDO_SAFE.has(ab))sc+=85+en[0].p*0.3;
      if(LUDO_SAFE.has(ab))sc+=22;else sc-=18*danger(ab);
    }
    const cur=ludoAbs(seat,prog);
    if(cur>=0&&!LUDO_SAFE.has(cur)&&danger(cur)>0)sc+=26;
    if(sc>bs){bs=sc;best=k;}
  }
  return best;
}
function ludoAI(){
  if(!ludo||ludo.phase!=='roll')return;
  const seat=ludo.players[ludo.turn];
  if(ludoIsHuman(seat))return;
  clearTimeout(ludoTimer);
  ludoTimer=setTimeout(()=>{if(ludo&&ludo.phase==='roll'&&!ludoIsHuman(ludo.players[ludo.turn]))ludoRoll();},700);
}

// ── الفيديو السينمائي لألعاب التحدي ──────────────────────────
let arenaCine={active:false,start:0,raf:0};
function startArenaCinematic(){
  if(arenaCine.active)return;
  const stage=document.querySelector('.cinema-stage');if(!stage)return;
  const cv=document.createElement('canvas');
  cv.className='arena-cine';cv.width=960;cv.height=540;
  stage.appendChild(cv);
  const c=cv.getContext('2d');
  arenaCine.active=true;arenaCine.start=performance.now();
  const loop=now=>{
    if(!arenaCine.active)return;
    const T=(now-arenaCine.start)/1000;
    if(T>=AE.CINE_LEN){stopArenaCinematic();if(view==='gate'&&typeof startCinema==='function')startCinema();return;}
    try{AE.drawCinematic(c,T);}catch{}
    arenaCine.raf=requestAnimationFrame(loop);
  };
  arenaCine.raf=requestAnimationFrame(loop);
}
function stopArenaCinematic(){
  arenaCine.active=false;cancelAnimationFrame(arenaCine.raf);
  document.querySelectorAll('.arena-cine').forEach(n=>n.remove());
}

// ── نتيجة لعبة التحدي داخل الكأس ─────────────────────────────────────────────
function finishArenaCup(gameId,def,ranks,scores,order){
  const n=Math.max(1,Math.min(scores.length,sessionPlayerCount()));
  const raw=scores.slice(0,n);
  const top=Math.max(...raw),leaders=raw.map((v,i)=>v===top?i:-1).filter(i=>i>=0);
  const winner=leaders.length===1?leaders[0]:null;
  saved.played++;if(winner!==null)saved.wins++;
  if(session.goal&&winner!==null)session.victories[winner]++;
  for(let i=0;i<n;i++)session.points[i]+=winner===null?1:winner===i?3:0;
  session.used.push(gameId);session.lastWinner=winner;
  session.history.push({id:gameId,raw,winner});
  const activePts=session.points.slice(0,n);
  if(session.mode==='tournament'&&(session.goal?goalReached():session.round+1>=session.total&&new Set(activePts).size>1)&&!session.awarded){
    session.awarded=true;saved.champ++;
  }
  save();
  const result=winner===null?'تعادل اللاعبون':`فاز ${esc(session.names[winner])}`;
  const tour=session.mode==='tournament',last=tour&&(session.goal?goalReached():session.round+1>=session.total);
  const tie=last&&new Set(activePts).size===1;
  const next=last?(tie?'جولة فاصلة':'عرض كأس البطولة'):'المباراة التالية';
  const MEDAL=['🥇','🥈','🥉','4️⃣'];
  const rcls=n===2?'two':n===3?'three':'four';
  show(`${head('نتيجة اللعبة',def.icon+' '+def.name)}${tour?scoreStrip():''}
    <section class="result-panel"><div class="result-icon">${icon(winner===null?'users':'trophy',38)}</div>
    <h2>${result}</h2><p>${gameCheer(gameId)}</p>
    <div class="result-scores ${rcls}">${order.filter(x=>x.i<n).map(({r,i})=>`<div class="result-score">
      <span>${MEDAL[Math.min(3,r-1)]} ${esc(session.names[i]||('لاعب '+(i+1)))}</span>
      <strong>${num(raw[i]||0)}</strong><small>نقطة في اللعبة</small></div>`).join('')}</div>
    ${tour?(session.goal?'<p>تُحتسب الانتصارات حتى الوصول إلى هدف الكأس.</p>':'<p>الفوز يمنح 3 نقاط بطولة، والتعادل يمنح نقطة لكل لاعب.</p>'):''}
    <div class="result-actions">${tour?`<div class="auto-message"><span>${next} تلقائياً خلال <b id="autoCount">3</b> ثوانٍ</span>
      <button class="secondary" data-action="continue">التالي الآن ${icon('arrow',16)}</button></div>`:
      `<button class="primary" data-action="replay">${icon('refresh',18)} العب مجدداً</button><button class="secondary" data-action="home">الرئيسية</button>`}</div>${celebration()}</section>`,'result');
  soundCue(winner===null?'finish':'win');
  if(tour){autoUntil=performance.now()+2800;ticker=setInterval(autoTick,80);}
}


// Landscape Multi-Touch Controls for Arena Games (supports 1..4 simultaneous human players)
let arenaTouchPads = [];
let arenaForceTouch = false;
function isTouchDevice(){
  try {
    return arenaForceTouch || window.matchMedia('(pointer: coarse)').matches || ('ontouchstart' in window && navigator.maxTouchPoints > 0);
  } catch { return arenaForceTouch; }
}
function resetArenaTouchPads(){
  arenaTouchPads = [0,1,2,3].map(()=>({x:0,y:0,a:false,ap:false,up:false,upp:false,prevA:false,prevU:false,pid:null,ox:0,oy:0}));
}
resetArenaTouchPads();
function arenaTouchOverlayHTML(slots, gameId){
  const humans = slots.filter(s=>s.human);
  if(!humans.length) return '';
  const oneBtn = (gameId==='draw' || gameId==='tug');
  const corners = ['br','bl','tr','tl'];
  const show = isTouchDevice() ? 'is-on' : '';
  return `<div class="arena-touch-layer ${show} ${oneBtn?'one-btn':''} h${humans.length}" id="arenaTouchLayer" aria-label="أزرار التحكم باللمس">
    ${humans.map((s,k)=>{
      const [c1]=playerColors(s.i);
      const pos=corners[k%4];
      const custom = (!oneBtn && arena.touchLayout && arena.touchLayout[s.i]) || null;
      const actLabel = gameId==='run'?'قفز':(gameId==='tanks'?'إطلاق':'اندفاع');
      if(custom && custom.joy && custom.act){
        const q = touchQuadrantBounds(k%4);
        const jL = ((q.x0 + custom.joy.x * (q.x1 - q.x0)) * 100).toFixed(2);
        const jT = ((q.y0 + custom.joy.y * (q.y1 - q.y0)) * 100).toFixed(2);
        const aL = ((q.x0 + custom.act.x * (q.x1 - q.x0)) * 100).toFixed(2);
        const aT = ((q.y0 + custom.act.y * (q.y1 - q.y0)) * 100).toFixed(2);
        const _wm=(typeof gameMode!=='undefined'&&gameMode==='solo')?'solo-full':((typeof gameMode!=='undefined'&&gameMode==='duo')?'duo-half':'');return `<div class="at-custom-wrap ${_wm}" data-at-player="${s.i}" style="--pc:${c1}">
          <div class="at-joy-zone at-custom-joy" data-at-joy="${s.i}" style="left:${jL}%;top:${jT}%">
            <span class="at-tag">${esc(s.name)}</span>
            <div class="at-joy-ring"><div class="at-joy-knob"></div></div>
          </div>
          <button type="button" class="at-act-btn at-custom-act" data-at-act="${s.i}" style="left:${aL}%;top:${aT}%">${actLabel}</button>
        </div>`;
      }
      return `<div class="at-corner ${pos}" data-at-player="${s.i}" style="--pc:${c1}">
        ${oneBtn
          ? `<button type="button" class="at-big-tap" data-at-act="${s.i}"><span>${esc(s.name)}</span><b>اضغط!</b></button>`
          : `<div class="at-joy-zone" data-at-joy="${s.i}">
               <span class="at-tag">${esc(s.name)}</span>
               <div class="at-joy-ring"><div class="at-joy-knob"></div></div>
             </div>
             <button type="button" class="at-act-btn" data-at-act="${s.i}">${actLabel}</button>`}
      </div>`;
    }).join('')}
  </div>
  <button type="button" class="at-toggle-btn" id="atToggleBtn" title="إظهار/إخفاء أزرار اللمس">🕹️</button>`;
}
function bindArenaTouchOverlay(){
  resetArenaTouchPads();
  const layer = document.getElementById('arenaTouchLayer');
  const toggle = document.getElementById('atToggleBtn');
  if(toggle && layer){
    toggle.addEventListener('click',()=>{
      arenaForceTouch = !layer.classList.contains('is-on');
      layer.classList.toggle('is-on', arenaForceTouch);
    });
  }
  if(!layer) return;
  // Floating thumbstick pads
  layer.querySelectorAll('[data-at-joy]').forEach(zone=>{
    const pi = Number(zone.dataset.atJoy);
    const ring = zone.querySelector('.at-joy-ring');
    const knob = zone.querySelector('.at-joy-knob');
    const pad = arenaTouchPads[pi];
    if(!pad) return;
    zone.addEventListener('pointerdown', e=>{
      e.preventDefault();
      if(pad.pid !== null) return;
      pad.pid = e.pointerId;
      const r = zone.getBoundingClientRect();
      pad.ox = e.clientX - r.left;
      pad.oy = e.clientY - r.top;
      if(ring){
        ring.classList.add('active','dragging');
        ring.style.left = pad.ox+'px';
        ring.style.top = pad.oy+'px';
      }
      if(knob){knob.classList.add('dragging'); knob.style.left='50%'; knob.style.top='50%';}
      try{zone.setPointerCapture(e.pointerId);}catch{}
    });
    zone.addEventListener('pointermove', e=>{
      if(pad.pid !== e.pointerId) return;
      e.preventDefault();
      const r = zone.getBoundingClientRect();
      let dx = (e.clientX - r.left) - pad.ox;
      let dy = (e.clientY - r.top) - pad.oy;
      const max = 30, d = Math.hypot(dx, dy);
      if(d > max){ dx = dx/d*max; dy = dy/d*max; }
      pad.x = d > 4 ? dx/max : 0;
      pad.y = d > 4 ? dy/max : 0;
      if(knob){knob.style.left = (50 + (dx/max)*42)+'%'; knob.style.top = (50 + (dy/max)*42)+'%';}
    });
    const endJoy = e=>{
      if(pad.pid !== e.pointerId) return;
      pad.pid = null; pad.x = 0; pad.y = 0;
      if(ring){
        ring.classList.remove('active','dragging');
        ring.style.left = '50%';
        ring.style.top = '55%';
      }
      if(knob){
        knob.classList.remove('dragging');
        knob.style.left = '50%';
        knob.style.top = '50%';
      }
    };
    zone.addEventListener('pointerup', endJoy);
    zone.addEventListener('pointercancel', endJoy);
    zone.addEventListener('lostpointercapture', endJoy);
  });
  // Action buttons (multi-touch independent)
  layer.querySelectorAll('[data-at-act]').forEach(btn=>{
    const pi = Number(btn.dataset.atAct);
    const pad = arenaTouchPads[pi];
    if(!pad) return;
    btn.addEventListener('pointerdown', e=>{
      e.preventDefault();
      pad.a = true; pad.ap = true;
      btn.classList.add('pressed');
      try{btn.setPointerCapture(e.pointerId);}catch{}
    });
    const endAct = ()=>{ pad.a = false; btn.classList.remove('pressed'); };
    btn.addEventListener('pointerup', endAct);
    btn.addEventListener('pointercancel', endAct);
  });
}
function mergeArenaTouchInputs(inps, slots){
  for(let i=0;i<slots.length;i++){
    if(!slots[i].human) continue;
    const pad = arenaTouchPads[i];
    if(!pad) continue;
    const out = inps[i] || (inps[i]={x:0,y:0,a:false,ap:false,up:false,upp:false});
    if(Math.hypot(pad.x, pad.y) > 0.05){
      out.x = pad.x; out.y = pad.y;
      if(pad.y < -0.48){ out.up = true; if(!pad.prevU) out.upp = true; }
    }
    if(pad.a){ out.a = true; if(!pad.prevA) out.ap = true; }
    if(pad.ap){ out.ap = true; pad.ap = false; }
    pad.prevA = pad.a;
    pad.prevU = pad.y < -0.48;
  }
}

/* === v15: Per-player Mobile Touch Control Position Editor (clamped per quadrant) === */
function touchQuadrantBounds(k){
  const mode=(typeof gameMode!=='undefined'?gameMode:null);
  if(mode==='solo'){
    return {x0:0, x1:1, y0:0, y1:1, name:'الشاشة كاملة (حركة حرّة)'};
  }
  if(mode==='duo'){
    if(k===0) return {x0:0.5, x1:1, y0:0, y1:1, name:'النصف الأيمن'};
    return {x0:0, x1:0.5, y0:0, y1:1, name:'النصف الأيسر'};
  }
  // Fallback 4-player quadrants
  if(k===0) return {x0:0.5, x1:1, y0:0.5, y1:1, name:'أسفل يمين'};
  if(k===1) return {x0:0, x1:0.5, y0:0.5, y1:1, name:'أسفل يسار'};
  if(k===2) return {x0:0.5, x1:1, y0:0, y1:0.5, name:'أعلى يمين'};
  return {x0:0, x1:0.5, y0:0, y1:0.5, name:'أعلى يسار'};
}
function defaultTouchLayout(){
  const mode=(typeof gameMode!=='undefined'?gameMode:null);
  if(mode==='solo'){
    return [
      { joy:{x:0.84, y:0.76}, act:{x:0.16, y:0.76} },
      { joy:{x:0.26, y:0.76}, act:{x:0.66, y:0.76} },
      { joy:{x:0.74, y:0.32}, act:{x:0.34, y:0.32} },
      { joy:{x:0.26, y:0.32}, act:{x:0.66, y:0.32} }
    ];
  }
  if(mode==='duo'){
    return [
      { joy:{x:0.72, y:0.76}, act:{x:0.30, y:0.76} }, // P1 right half
      { joy:{x:0.28, y:0.76}, act:{x:0.70, y:0.76} }, // P2 left half
      { joy:{x:0.74, y:0.32}, act:{x:0.34, y:0.32} },
      { joy:{x:0.26, y:0.32}, act:{x:0.66, y:0.32} }
    ];
  }
  return [
    { joy:{x:0.74, y:0.68}, act:{x:0.34, y:0.68} },
    { joy:{x:0.26, y:0.68}, act:{x:0.66, y:0.68} },
    { joy:{x:0.74, y:0.32}, act:{x:0.34, y:0.32} },
    { joy:{x:0.26, y:0.32}, act:{x:0.66, y:0.32} }
  ];
}
function getTouchLayoutCopy(){
  const base = defaultTouchLayout();
  if(Array.isArray(arena.touchLayout) && arena.touchLayout.length===4){
    return arena.touchLayout.map((item,i)=>({
      joy: (item&&item.joy&&Number.isFinite(item.joy.x)&&Number.isFinite(item.joy.y)) ? {x:item.joy.x,y:item.joy.y} : {...base[i].joy},
      act: (item&&item.act&&Number.isFinite(item.act.x)&&Number.isFinite(item.act.y)) ? {x:item.act.x,y:item.act.y} : {...base[i].act}
    }));
  }
  return base;
}
function resetTouchLayout(){
  delete arena.touchLayout;
  saveArena();
  toast('تم إرجاع أماكن التحكم إلى الوضع الافتراضي');
}
function clampInQuadrantNorm(k, nx, ny, elemW, elemH, stageW, stageH){
  const q = touchQuadrantBounds(k);
  const pad = 6;
  const qw = Math.max(1, (q.x1 - q.x0) * stageW);
  const qh = Math.max(1, (q.y1 - q.y0) * stageH);
  const minX = Math.min(0.49, (elemW / 2 + pad) / qw);
  const maxX = Math.max(0.51, 1 - (elemW / 2 + pad) / qw);
  const minY = Math.min(0.49, (elemH / 2 + pad) / qh);
  const maxY = Math.max(0.51, 1 - (elemH / 2 + pad) / qh);
  return {
    x: Math.max(minX, Math.min(maxX, nx)),
    y: Math.max(minY, Math.min(maxY, ny))
  };
}
function openTouchEditor(){
  closeModal();
  const prev = document.getElementById('touchEditorOverlay');
  if(prev) prev.remove();
  const draft = getTouchLayoutCopy();
  const mode = (typeof gameMode!=='undefined'?gameMode:null);
  const slotList = mode==='solo' ? [0] : (mode==='duo' ? [0,1] : [0,1,2,3]);
  const names = (typeof playerPrefs==='function') ? playerPrefs().map(x=>x.name) : ['لاعب 1','لاعب 2','لاعب 3','لاعب 4'];
  const subTxt = mode==='solo'
    ? 'حرك العصا وزر الاندفاع في أي مكان على الشاشة دون حاجز'
    : (mode==='duo' ? 'الشاشة مقسومة إلى نصفين: اسحب أزرار كل لاعب داخل نصفه الخاص' : 'اسحب كل عصا وزر داخل حدود لاعبه فقط');
  const qClass = mode==='solo' ? 'solo-full' : (mode==='duo' ? 'duo-half' : '');
  const el = document.createElement('div');
  el.id = 'touchEditorOverlay';
  el.className = 'touch-editor-overlay';
  el.innerHTML = `
    <div class="te-bar">
      <div class="te-title">🎮 تخصيص أماكن التحكم <small>${subTxt}</small></div>
      <div class="te-btns">
        <button type="button" class="secondary" id="teResetBtn">إرجاع الافتراضي</button>
        <button type="button" class="secondary" id="teCancelBtn">إلغاء</button>
        <button type="button" class="primary" id="teSaveBtn">حفظ المواضع</button>
      </div>
    </div>
    <div class="te-stage" id="teStage">
      ${slotList.map(k=>{
        const q = touchQuadrantBounds(k);
        const [c1] = playerColors(k);
        const styleQ = `left:${q.x0*100}%;top:${q.y0*100}%;width:${(q.x1-q.x0)*100}%;height:${(q.y1-q.y0)*100}%;--pc:${c1}`;
        const j = draft[k].joy, a = draft[k].act;
        return `<div class="te-quad ${qClass}" data-q="${k}" style="${styleQ}">
          <span class="te-q-label">${esc(names[k]||('لاعب '+(k+1)))} · ${q.name}</span>
          <div class="te-item te-joy" data-te-player="${k}" data-te-part="joy" style="left:${j.x*100}%;top:${j.y*100}%">
            <div class="te-joy-ring"><div class="te-joy-knob"></div></div>
            <small>عصا</small>
          </div>
          <div class="te-item te-act" data-te-player="${k}" data-te-part="act" style="left:${a.x*100}%;top:${a.y*100}%">
            <span>اندفاع</span>
          </div>
        </div>`;
      }).join('')}
    </div>
  `;
  document.body.appendChild(el);
  const stage = document.getElementById('teStage');

  el.querySelectorAll('.te-item').forEach(item=>{
    const k = Number(item.dataset.tePlayer);
    const part = item.dataset.tePart;
    const quad = item.closest('.te-quad');
    let pid = null;
    item.addEventListener('pointerdown', e=>{
      e.preventDefault();
      pid = e.pointerId;
      item.classList.add('dragging');
      try{item.setPointerCapture(e.pointerId);}catch{}
    });
    item.addEventListener('pointermove', e=>{
      if(pid !== e.pointerId) return;
      e.preventDefault();
      const qr = quad.getBoundingClientRect();
      const sr = stage.getBoundingClientRect();
      const rawX = (e.clientX - qr.left) / Math.max(1, qr.width);
      const rawY = (e.clientY - qr.top) / Math.max(1, qr.height);
      const clamped = clampInQuadrantNorm(k, rawX, rawY, item.offsetWidth||64, item.offsetHeight||64, sr.width, sr.height);
      draft[k][part] = clamped;
      item.style.left = (clamped.x * 100).toFixed(2) + '%';
      item.style.top  = (clamped.y * 100).toFixed(2) + '%';
    });
    const end = e=>{
      if(pid !== e.pointerId) return;
      pid = null;
      item.classList.remove('dragging');
    };
    item.addEventListener('pointerup', end);
    item.addEventListener('pointercancel', end);
    item.addEventListener('lostpointercapture', end);
  });

  document.getElementById('teResetBtn').addEventListener('click', ()=>{
    const def = defaultTouchLayout();
    for(const k of slotList){
      draft[k] = { joy:{...def[k].joy}, act:{...def[k].act} };
      const jEl = el.querySelector(`.te-item[data-te-player="${k}"][data-te-part="joy"]`);
      const aEl = el.querySelector(`.te-item[data-te-player="${k}"][data-te-part="act"]`);
      if(jEl){ jEl.style.left=(def[k].joy.x*100)+'%'; jEl.style.top=(def[k].joy.y*100)+'%'; }
      if(aEl){ aEl.style.left=(def[k].act.x*100)+'%'; aEl.style.top=(def[k].act.y*100)+'%'; }
    }
    toast('تمت إعادة الترتيب الافتراضي — اضغط حفظ المواضع لتطبيقه');
  });
  document.getElementById('teCancelBtn').addEventListener('click', ()=>el.remove());
  document.getElementById('teSaveBtn').addEventListener('click', ()=>{
    arena.touchLayout = draft;
    saveArena();
    el.remove();
    toast('✓ تم حفظ أماكن التحكم لكل لاعب');
  });
}
