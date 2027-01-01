const games = [
  {id:'tap', name:'نبض السرعة', cat:'سرعة', time:'12 ثانية أو مستمر', desc:'اضغط بسرعة والتقط فترات المضاعفة المفاجئة.', rule:'اضغط زرّك بسرعة. كل ضغطة نقطة، وتصبح نقطتين أثناء ومضة المضاعفة.', tile:'#e9d9ff', ink:'#734ab0'},
  {id:'memory', name:'ذاكرة المربعات', cat:'ذاكرة', time:'جولات متجددة', desc:'احفظ المربعات المضيئة ثم اخترها.', rule:'راقب المربعات المضيئة واحفظ أماكنها. بعد اختفائها اخترها من جديد. لكل لاعب نمطه الخاص، والصحيح يضيف 10 نقاط والخاطئ يخصم 5.', tile:'#c9efdd', ink:'#357e6b'},
  {id:'math', name:'حساب خاطف', cat:'أرقام', time:'25 ثانية', desc:'حل المسائل واختر الإجابة الصحيحة.', rule:'اختر الإجابة الصحيحة لكل مسألة. كل إجابة صحيحة تساوي 10 نقاط، وتنتقل إلى المسألة التالية بعد كل اختيار.', tile:'#ffdac2', ink:'#a45136'},
  {id:'order', name:'رتّب الأرقام', cat:'أرقام', time:'25 ثانية أو مستمر', desc:'المس الأرقام من 1 إلى 9 بالترتيب.', rule:'اختر الأرقام من 1 إلى 9 بالترتيب. كل رقم صحيح يضيف 10 نقاط، وتظهر لوحة جديدة بعد إكمال كل لوحة.', tile:'#d6e8ff', ink:'#42699d'},
  {id:'color', name:'لون وحرف', cat:'تركيز', time:'25 ثانية', desc:'اختر لون الحبر وتجاهل معنى الكلمة.', rule:'انظر إلى لون الحبر الذي كُتبت به الكلمة، ثم اختر اسم اللون المطابق. الإجابة الصحيحة تساوي 10 نقاط.', tile:'#ffdaea', ink:'#a94b79'},
  {id:'reaction', name:'إشارة الانتباه', cat:'تركيز', time:'5 جولات', desc:'انتظر الإشارة الخضراء واضغط فوراً.', rule:'انتظر تحوّل الإشارة إلى الأخضر ثم اضغط زرّك. الضغط المبكر يمنحك صفر نقطة في الجولة. كلما أسرعت زادت نقاطك.', tile:'#e1dcff', ink:'#5950a3'},
  {id:'timing', name:'دقّة التوقيت', cat:'تركيز', time:'5 محاولات', desc:'أوقف المؤشر قرب منتصف المنطقة الخضراء.', rule:'راقب المؤشر المتحرك واضغط عندما يقترب من منتصف المنطقة الخضراء. لديك خمس محاولات، وكل محاولة تصل إلى 100 نقطة.', tile:'#f9e8b3', ink:'#90652a'},
  {id:'maze', name:'متاهة الأوبسيديان', cat:'مهارة', time:'متاهات متجددة', desc:'حرّك كرتك في متاهات تتجدد باستمرار.', rule:'حرّك كرتك بالأسهم أو أزرار الاتجاه حتى تصل إلى الجوهرة. تظهر متاهة جديدة لكل لاعب عند كل وصول، وكل وصول يمنح 100 نقطة.', tile:'#b9e5d8', ink:'#22635c'},
  {id:'sum', name:'بناء الجواهر', cat:'ألغاز', time:'ألغاز متجددة', desc:'اجمع قطع الجواهر للوصول إلى المجموع المطلوب.', rule:'اختر قطعاً مجموع أرقامها يساوي الهدف ثم اضغط تأكيد. تحصل على 100 نقطة للحل من أول محاولة، وتتجدد الألغاز لكل لاعب.', tile:'#cdebc8', ink:'#39714b'},
  {id:'mosaic', name:'ورشة الفسيفساء', cat:'ألغاز', time:'مغامرة طويلة', desc:'أعد ترتيب قطع الفسيفساء لتطابق لوحة الفنان.', rule:'شاهد اللوحة المرجعية. اختر قطعتين لتبديل موضعيهما حتى تطابق اللوحة. تحصل على نقاط عند إكمال كل لوحة، وتظهر لوحة جديدة.', tile:'#ffe0a8', ink:'#96501e'}
];
const categories = ['الكل','سرعة','ذاكرة','تركيز','أرقام','مهارة','ألغاز','ألعاب التحدي'];
const cups=[
  {id:'dawn',name:'كأس الفجر',count:5,desc:'خمس مباريات لبداية سريعة.',colors:['#ffe1b0','#c38750','#775037'],bg:'#30221f'},
  {id:'prism',name:'كأس المنشور',count:8,desc:'ثماني مباريات بتحديات متنوعة.',colors:['#e4d9ff','#9d80ed','#59429d'],bg:'#282044'},
  {id:'orbit',name:'كأس المدار',count:12,desc:'اثنتا عشرة مباراة لعشاق المنافسة.',colors:['#d1fff3','#57c6af','#277c79'],bg:'#173635'},
  {id:'celestial',name:'الكأس السماوي',count:16,desc:'ست عشرة مباراة بتنوع واسع.',colors:['#fff1b4','#e8ad4b','#9d5e28'],bg:'#382340'},
  {id:'horizon',name:'كأس الأفق',count:24,desc:'المغامرة الكاملة عبر كل الألعاب.',colors:['#fff6d6','#eab06b','#9c5050'],bg:'#40262a'}
];
const cupById=id=>cups.find(c=>c.id===id);
const colors = [
  {name:'أحمر',hex:'#c63745'},{name:'أزرق',hex:'#245ec6'},
  {name:'أخضر',hex:'#177b48'},{name:'بنفسجي',hex:'#7739ba'}
];
const app = document.getElementById('app');
const modalRoot = document.getElementById('modalRoot');
const nf = new Intl.NumberFormat('en-US', {numberingSystem:'latn',useGrouping:false});
const num = n => nf.format(n);
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const gameById = id => games.find(g=>g.id===id);
const isArenaGame = id => !!(typeof AE!=='undefined'&&AE&&AE.GAMES.some(g=>g.id===id&&g.kind==='arcade'));
const anyGameById = id => gameById(id)||(isArenaGame(id)?AE.gameOf(id):null);
let saved = {played:0,wins:0,champ:0,sound:true,music:true,musicVolume:45,background:true,vibration:true,screenMode:'auto'};
try {
  const _raw = JSON.parse(localStorage.getItem('lamma.progress.v1')||'null');
  if (_raw && typeof _raw === 'object') saved = {...saved, ..._raw};
} catch {}
function save(){ try { localStorage.setItem('lamma.progress.v1', JSON.stringify(saved)); } catch {} }
function playerColors(i){
  const fallback=[['#6bf0ff','#2b7bff'],['#ff8a97','#d1163f'],['#e0ff6a','#32c24a'],['#d3a0ff','#6a2bd9']][i%4];
  try {
    if (typeof arena!=='undefined' && arena?.players?.[i] && typeof AE!=='undefined' && AE?.skinOf) {
      const sk = AE.skinOf(arena.players[i].skin);
      if (sk && sk.c1 && sk.c2) return [sk.c1, sk.c2];
    }
  } catch {}
  return fallback;
}
function playerColorVars(i){
  const [c1, c2] = playerColors(i);
  return `--pc:${c1};--pc2:${c2}`;
}
let gameMode=null, view='gate', filter='الكل', session=null, current=null, game=null, ticker=null, modalType=null, pausedAt=0, toastTimer, autoUntil=0, draw=null, introTimer=null;
let audioCtx=null,activeVoices=0;
const gameNotes={tap:392,memory:440,math:494,order:349,color:587,reaction:659,timing:415,
  maze:330,sum:466,mosaic:370};
// Short, softly enveloped notes keep repeated play comfortable.
const soundPatterns={ui:[[0,440,.055]],drawTick:[[0,330,.035]],drawLock:[[0,523,.07],[.065,659,.10]],
  countdown:[[0,392,.09]],start:[[0,523,.08],[.075,659,.12]],miss:[[0,294,.09]],
  go:[[0,659,.09]],win:[[0,523,.12],[.10,659,.12],[.20,784,.20]],
  finish:[[0,440,.10],[.09,554,.13],[.20,659,.18]],purchase:[[0,587,.08],[.08,784,.14]],
  spin:[[0,370,.08],[.07,494,.10]],badge:[[0,659,.10],[.09,880,.17]]};
function soundCue(cue,options={}){
  if(!saved.sound)return;
  try{
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    audioCtx ||= new AC();
    if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});
    if(activeVoices>=8)return;
    const base=gameNotes[options.game]||440,seat=options.seat?1.122:1;
    const notes=cue==='hit'?[[0,base*seat,.055]]:cue==='complete'?[[0,base,.08],[.075,base*1.5,.14]]:
      cue==='beat'?[[0,base*seat,.045]]:cue==='go'?[[0,659*seat,.09]]:cue==='countdown'?[[0,options.last?523:392,.09]]:
      cue==='drawLock'?[[0,440*2**((options.index%5)/12),.07],[.065,659*2**((options.index%5)/12),.10]]:
      soundPatterns[cue]||soundPatterns.ui;
    const t=audioCtx.currentTime+.008,volume=cue==='drawTick'?.009:cue==='beat'?.018:cue==='hit'?.022:.032;
    for(const [offset,freq,duration] of notes){
      const osc=audioCtx.createOscillator(),gain=audioCtx.createGain(),at=t+offset;
      osc.type=cue==='miss'?'sine':cue==='hit'&&options.game==='tap'?'sine':'triangle';
      osc.frequency.setValueAtTime(freq,at);gain.gain.setValueAtTime(.0001,at);
      gain.gain.exponentialRampToValueAtTime(volume,at+Math.min(.012,duration/3));
      gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
      osc.connect(gain);gain.connect(audioCtx.destination);activeVoices++;
      osc.onended=()=>{activeVoices=Math.max(0,activeVoices-1);osc.disconnect();gain.disconnect();};
      osc.start(at);osc.stop(at+duration+.01);
    }
  }catch{}
}
function toast(s){
  const el=document.getElementById('toast'); el.textContent=s; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove('show'),2600);
}
function syncHeader(){
  document.body.classList.toggle('is-gate',view==='gate');
  const inGame=['play','countdown','arena-play','ludo','chess','xo'].includes(view);
  document.body.classList.toggle('is-in-game',inGame);
  document.body.classList.toggle('is-playing',['play','countdown'].includes(view));
  document.body.classList.toggle('is-arena-play',view==='arena-play');
  document.body.classList.toggle('is-ludo-play',view==='ludo');
  document.body.classList.toggle('is-chess-play',view==='chess');
  document.body.classList.toggle('is-hall',['home','pool','draw','intro','chess-menu','chess','shop','cups','ach','missions','arena','arena-play','ludo-menu','ludo','final'].includes(view));
  document.body.classList.toggle('is-intro',view==='intro');
  document.body.classList.toggle('no-scenery',!saved.background);
  document.getElementById('navHome').classList.toggle('active',view==='home');
  const navMap={shop:'navShop',cups:'navCups',ach:'navAch',missions:'navMissions'};
  Object.entries(navMap).forEach(([v,id])=>{const el=document.getElementById(id);if(el)el.classList.toggle('active',view===v);});
  syncScreenMode();
  syncMusic();
  const b=document.getElementById('soundToggle');
  b.innerHTML=icon(saved.sound?'sound':'mute',21);
  b.setAttribute('aria-label',saved.sound?'إيقاف الصوت':'تشغيل الصوت');
  b.setAttribute('aria-pressed',String(saved.sound));
  document.getElementById('settingsToggle').innerHTML=icon('settings',21);
  const pauseBtn=document.getElementById('topPauseBtn');
  const leaveBtn=document.getElementById('topLeaveBtn');
  if(pauseBtn){
    pauseBtn.hidden=(view!=='play');
    pauseBtn.innerHTML=`${icon('pause',16)}<span>إيقاف مؤقت</span>`;
  }
  if(leaveBtn){
    leaveBtn.hidden=!inGame;
    leaveBtn.innerHTML=`${icon('close',16)}<span>خروج</span>`;
  }
}
function show(html, next){
  if(view==='gate'&&next!=='gate')stopCinema();
  if(view==='intro'&&next!=='intro'&&introTimer){clearTimeout(introTimer);introTimer=null;}
  if(view==='chess'&&next!=='chess')stopChessAI();
  if(view==='breaker'&&next!=='breaker'&&typeof stopBreaker==='function')stopBreaker();
  if(view==='colorsprint'&&next!=='colorsprint'&&typeof stopColorSprint==='function')stopColorSprint();
  if(view==='memoryduo'&&next!=='memoryduo'&&typeof stopMemoryDuo==='function')stopMemoryDuo();
  const _changed=(view!==next);
  view=next; app.setAttribute('data-skin', ['ready','countdown','play','result'].includes(next)&&current?current.id:'');
  if(current&&['ready','countdown','play','result'].includes(next))app.style.setProperty('--world-image',worldScene(current.id));
  app.innerHTML=html; syncHeader(); if(_changed) window.scrollTo(0,0); if(typeof syncDevBadge==='function') syncDevBadge();
}
function card(g){
  return `<button class="game-card" data-skin="${g.id}" data-action="quick" data-id="${g.id}" style="--tile:${g.tile};--tile-ink:${g.ink};--card-world:${esc(worldScene(g.id))}">
    <div class="card-art">${gameArt(g.id)}<span class="card-index">${num(games.indexOf(g)+1)}</span></div>
    <div class="card-body"><h3>${g.name}</h3><p>${g.desc}</p>
    <div class="card-meta"><span>${icon('clock',15)} ${gameTime(g)}</span><span>${icon('users',15)} ${gameMode==='solo'?'لاعب واحد':(gameMode==='multi'?'4 لاعبين':'لاعبان')}</span><span class="go">${icon('arrow',16)}</span></div></div>
  </button>`;
}
function gameTime(g){
  if(g.time.includes('مستمر'))return g.time;
  const timed={memory:'4 جولات',maze:'60 ثانية',sum:'45 ثانية',mosaic:'120 ثانية'};
  return (timed[g.id]||g.time)+' أو مستمر';
}
function renderGate(){
  stopTicker();gameMode=null;session=null;game=null;current=null;
  show(`<section class="gate">
    <div class="cinema-stage" aria-hidden="true"><div id="cinemaFrame0" class="cinema-frame"></div><div id="cinemaFrame1" class="cinema-frame"></div><div class="gate-aurora"></div><div class="gate-sparkles">${Array.from({length:22},(_,i)=>`<i style="--x:${(i*47+9)%96}%;--y:${(i*31+11)%88}%;--d:${(i%7)*0.45}s;--s:${2+(i%3)*1.4}px"></i>`).join('')}</div></div>
    <div class="gate-inner" id="gateControls">
      <div class="gate-top"><div class="gate-brand"><span class="gate-brand-icon">${icon('spark',23)}</span><span>دار ماني <small>ساحة الكؤوس</small></span></div>
      <button class="gate-settings" data-action="settings">${icon('settings',19)} الإعدادات</button></div>
      <div class="gate-stage"><div class="gate-copy"><span class="gate-kicker">صالة التحدّي المحلية</span>
      <h1 class="gate-royal-name">دار ماني</h1><div class="royal-divider" aria-hidden="true"><span></span><b>◆</b><span></span></div>
      <div class="gate-modes" aria-label="اختر نمط اللعب">
      <button type="button" class="gate-enter mode-solo" data-action="enter-mode" data-id="solo">${icon('play',19)} اللعب فردي ${icon('arrow',18)}</button>
      <button type="button" class="gate-enter mode-duo" data-action="enter-mode" data-id="duo">${icon('users',19)} اللعب ثنائي ${icon('arrow',18)}</button>
      <button type="button" class="gate-enter mode-multi" data-action="enter-mode" data-id="multi">${icon('users',19)} اللعب الجماعي (4 لاعبين)</button>
      </div></div></div>
      <div class="gate-controls"><span>إعدادات الدخول</span>${settingButtons()}<div class="gate-dev-badge" data-no-i18n="1" aria-label="Developer"><span class="dev-star">✦</span><span class="dev-label">${(localStorage.getItem('lamma.lang')==='en')?'Developer:':'المطور:'}</span><strong class="dev-name">${(localStorage.getItem('lamma.lang')==='en')?'Abdallah moussaoui':'عبد الله موساوي'}</strong></div><button class="gate-reset-btn" data-action="reset-all">${icon('refresh',16)} إعادة اللعبة</button></div>
    </div></section>`,'gate');startCinema();
}
function settingButtons(){
  return `<button class="setting-switch" data-action="toggle-sound" aria-pressed="${saved.sound}">${icon(saved.sound?'sound':'mute',18)} الصوت <b>${saved.sound?'تشغيل':'إيقاف'}</b></button>
    <button class="setting-switch" data-action="toggle-background" aria-pressed="${saved.background}">${icon('spark',18)} الخلفية <b>${saved.background?'تشغيل':'إيقاف'}</b></button>`;
}
function enterArena(){
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const sparks=Array.from({length:26},(_,i)=>`<i style="--x:${(i*39+7)%94}%;--d:${(i%8)*0.25}s;--dur:${2.2+(i%4)*0.55}s;--s:${2+(i%3)*1.6}px"></i>`).join('');
  show(`<section class="arena-intro" aria-label="دخول الساحة">
    <div class="intro-rays" aria-hidden="true"></div>
    <div class="intro-rays intro-rays-2" aria-hidden="true"></div>
    <div class="intro-sparks" aria-hidden="true">${sparks}</div>
    <div class="intro-stage-glow" aria-hidden="true"></div>
    <div class="intro-cup"><div class="intro-ring" aria-hidden="true"></div>${cupDisplay(cups[3],'hero')}<div class="intro-pedestal" aria-hidden="true"></div></div>
    <div class="intro-copy"><span class="intro-kicker">✦ ساحة التحدّي الملكية ✦</span><h1 class="royal-title">دار ماني</h1><div class="royal-divider" aria-hidden="true"><span></span><b>◆</b><span></span></div></div>
    <button class="intro-skip" data-action="skip-intro">تخطي المقدمة</button></section>`,'intro');
  soundCue('start');introTimer=setTimeout(()=>{if(view==='intro'){introTimer=null;renderHome();}},reduced?350:2500);
}
function renderHome(){
  if(!gameMode)gameMode='solo';
  const isSolo=gameMode==='solo';
  const isMulti=gameMode==='multi';
  const list=games.filter(g=>filter==='الكل'||g.cat===filter);
  const arenaList=AE.GAMES.filter(g=>g.kind==='arcade');
  const showArena=filter==='الكل'||filter==='ألعاب التحدي';
  const totalGames=games.length+arenaList.length+(isSolo?0:1);
  const xoBanner=isMulti?'':`<button class="chess-banner xo-banner" data-action="xo"><span class="chess-banner-icon"><span style="color:#35e0ff">X</span><span style="color:#ff5d8f">O</span></span><span><small>لعبة مستقلة</small><strong>إكس أو (X و O)</strong><em>${isSolo?'ضد الكمبيوتر · مرنة مع تبديل الرموز':'مع صديق · دون روبوت'}</em></span>${icon('arrow',21)}</button>`;
  const modeExtraBanners=isSolo
    ? `<button class="chess-banner g2048-banner" data-action="g2048"><span class="chess-banner-icon g2048-icon">2048</span><span><small>لعبة مستقلة</small><strong>2048 الملكي</strong><em>ادمج الأرقام ووصل إلى 2048</em></span>${icon('arrow',21)}</button>
       <button class="chess-banner breaker-banner" data-action="breaker"><span class="chess-banner-icon">💎</span><span><small>لعبة مستقلة</small><strong>كاسر البلورات</strong><em>أركيد سريع مع هدايا ومستويات</em></span>${icon('arrow',21)}</button>`
    : '';
  const cupsSection=isSolo?'':`<section aria-labelledby="cupTitle"><div class="section-head"><div><h2 id="cupTitle">كؤوس المنافسة</h2><p>${isMulti?'كل كأس يجمع ألعاباً مختلفة لـ 4 لاعبين.':'كل كأس يجمع ألعاباً مختلفة للاعبين.'}</p></div></div>
    <div class="cup-grid">${cups.map(c=>`<button class="cup-card" data-action="cup" data-id="${c.id}" style="--cup-bg:${c.bg};--cup-accent:${c.colors[1]}">
      <div class="cup-visual">${cupDisplay(c)}</div><div class="cup-info"><strong>${c.name}</strong><span>${num(c.count)} ${c.count>=11?'لعبة':'ألعاب'}</span><p>${c.desc}</p></div></button>`).join('')}</div></section>`;
  show(`<section class="hub-banner"><div><span class="eyebrow">${icon('users',15)} ${isSolo?'لعب فردي · لاعب واحد':(isMulti?'لعب جماعي · 4 لاعبين':'لعب ثنائي · لاعبان')}</span>
    <h1>${isSolo?'دار ماني':'اختر كأسك'}</h1>${isSolo?'':`<p>${isMulti?'اختر كأساً أو لعبة مباشرة لـ 4 لاعبين.':'اختر كأساً أو لعبة مباشرة للاعبين.'}</p>`}</div>
    <div class="hub-banner-art">${cupDisplay(cups[3],'banner')}</div></section>
  ${isMulti?'':`<button class="chess-banner" data-action="chess"><span class="chess-banner-icon">${chessPiece('w','k')}</span><span><small>لعبة مستقلة</small><strong>شطرنج تاج الأفق</strong><em>${isSolo?'ضد الكمبيوتر':'مع صديق على نفس الجهاز'}</em></span>${icon('arrow',21)}</button>`}
  <button class="chess-banner ludo-banner" data-action="ludo"><span class="chess-banner-icon">🎲</span><span><small>لعبة مستقلة</small><strong>لودو النجوم</strong><em>${isSolo?'لعب فردي ضد الروبوتات':(isMulti?'4 لاعبين · دون روبوت':'لاعبان · دون روبوت')}</em></span>${icon('arrow',21)}</button>
  ${xoBanner}
  ${modeExtraBanners}
  ${cupsSection}
  <section aria-labelledby="libraryTitle">
    <div class="section-head"><div><h2 id="libraryTitle">مكتبة الألعاب</h2><p>${isSolo?'اختر لعبتك وابدأ اللعب فوراً.':'أو اختر لعبة منفردة للعب مباشرة.'}</p></div>
    <span class="count-pill">${icon('grid',14)} ${num(totalGames)} لعبة</span></div>
    <div class="filters" aria-label="تصنيف الألعاب">${categories.map(c=>`<button class="filter ${c===filter?'active':''}" data-action="filter" data-id="${c}" aria-pressed="${c===filter}">${c}</button>`).join('')}</div>
    <div class="game-grid">${list.map(g=>card(g)).join('')}${showArena?arenaList.map(arenaGameCard).join(''):''}${!isSolo?`<button class="game-card arena-card memoryduo-lib-card" data-action="memoryduo" style="--tile:#10b981;--tile-ink:#fff">
      <div class="card-art memoryduo-card-art"><span class="arena-emoji">🃏</span><span class="card-index">25</span></div>
      <div class="card-body"><h3>ذاكرة الأزواج</h3><p>اقلب البطاقات واجمع أكبر عدد من الأزواج</p><div class="card-meta"><span>${isMulti?'4 لاعبين · دون روبوت':'لاعبان · دون روبوت'}</span></div></div></button>`:''}</div>
  </section><footer class="footer">دار ماني · ${isSolo?'اللعب الفردي':'اللعب الثنائي'}</footer>`,'home');
}
function openModal(type, html){
  if(modalType) closeModal();
  modalType=type;
  if(ticker && !pausedAt) pausedAt=performance.now();
  modalRoot.innerHTML=`<div class="modal-backdrop"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle">${html}</section></div>`;
  document.body.style.overflow='hidden';
  setTimeout(()=>modalRoot.querySelector('input,button,select')?.focus(),0);
}
function closeModal(){
  modalRoot.innerHTML=''; modalType=null; document.body.style.overflow='';
  if(pausedAt){const dt=performance.now()-pausedAt;
    if(autoUntil)autoUntil+=dt;
    if(draw)draw.started+=dt;
    if(game){['start','end','phaseEnd','meterStart','goAt'].forEach(k=>{if(Number.isFinite(game[k]))game[k]+=dt});game.players?.forEach(p=>{
      for(const k of ['last','phaseEnd','goAt','beatAt','meterStart','boostAt','boostEnd'])if(Number.isFinite(p[k])&&p[k]!==0)p[k]+=dt;
    });}}
  pausedAt=0;
}
function modalHead(title){return `<div class="modal-head"><h2 id="modalTitle">${title}</h2><button class="icon-btn" data-action="close-modal" aria-label="إغلاق">${icon('close',18)}</button></div>`}
function setup(type,id=null){
  const title=gameById(id).name;
  const isSolo=gameMode==='solo';
  const isMulti=gameMode==='multi';
  const cnt=isSolo?1:(isMulti?4:2);
  openModal('setup',`${modalHead(title)}<p class="subtle">${isSolo?'أدخل اسمك للبدء في اللعب الفردي.':(isMulti?'أدخل أسماء اللاعبين الأربعة للبدء على نفس الجهاز.':'أدخل اسم اللاعب الأول والثاني للبدء على نفس الجهاز.')}</p>
    <form id="setupForm" data-type="${type}" data-id="${id||''}">
    <input type="hidden" name="playerCount" value="${cnt}">
    ${playerFields(cnt)}
    <label class="field">نمط اللعب<select name="length"><option value="endless">مستمر بلا حد</option><option value="timed">جولة محددة</option></select></label>
    <p class="setup-note">${isSolo?'في اللعب المستمر تتجدد التحديات حتى تنهي الجولة.':'في اللعب المستمر تتجدد التحديات حتى تختارا إنهاء الجولة.'}</p>
    <div class="modal-actions"><button class="primary" type="submit">متابعة ${icon('arrow',17)}</button><button class="secondary" type="button" data-action="close-modal">إلغاء</button></div></form>`);
}
function setupCup(id){
  if(gameMode==='solo')return;
  const c=cupById(id);if(!c)return;
  const isMulti=gameMode==='multi';
  const cnt=isMulti?4:2;
  openModal('cup-setup',`${modalHead(c.name)}<p class="subtle">${c.desc} تتحدد المباريات قبل البداية.</p>
    <form id="cupForm" data-id="${id}"><input type="hidden" name="playerCount" value="${cnt}"><div class="field-static"><span>عدد اللاعبين</span><small>${isMulti?'4 لاعبين (ثابت)':'لاعبان (ثابت)'}</small></div>${playerFields(cnt)}
      <label class="field">طريقة اختيار الألعاب<select name="selection"><option value="random">عشوائي بواسطة الكأس</option><option value="custom">أختار الألعاب بنفسي</option></select></label>
      <label class="field">شرط الفوز بالكأس<select name="goal"><option value="0">أعلى نقاط البطولة</option><option value="1">أول فوز</option><option value="2">أول من يفوز مرتين</option><option value="3">أول من يفوز 3 مرات</option><option value="5">أول من يفوز 5 مرات</option></select></label>
      <p class="setup-note">اختارا أعلى مجموع من النقاط أو عدد الانتصارات المطلوب. عند اللعب بالنقاط يمنح الفوز 3 نقاط والتعادل نقطة لكل لاعب. تبدأ المباريات تلقائياً.</p>
      <div class="modal-actions"><button class="primary" type="submit">متابعة ${icon('arrow',17)}</button><button class="secondary" type="button" data-action="close-modal">إلغاء</button></div></form>`);
}
function showSettings(){
  openModal('settings',`${modalHead('الإعدادات وطريقة اللعب')}${settingsContent()}
    <div class="modal-actions"><button class="primary" data-action="close-modal">تم</button></div>`);
}
function renderPool(){
  const count=session.selected.length;
  show(`${head('اختر مباريات الكأس',cupById(session.cup).name)}
    <div class="notice">${icon('shuffle',18)} اختر ${num(session.total)} ${session.total>=11?'لعبة':'ألعاب'}. المحدد الآن ${num(count)} من ${num(session.total)}. تبدأ المنافسة فور اختيار اللعبة الأخيرة.</div>
    <div class="game-grid">${games.map(g=>{
      const n=session.selected.indexOf(g.id);
      return `<button class="game-card ${n>=0?'selected':''}" data-skin="${g.id}" data-action="toggle-pool" data-id="${g.id}" style="--tile:${g.tile};--tile-ink:${g.ink};--card-world:${esc(worldScene(g.id))}">
      <div class="card-art">${gameArt(g.id)}<span class="card-index">${n>=0?icon('check',14):num(games.indexOf(g)+1)}</span></div>
      <div class="card-body"><h3>${g.name}</h3><p>${g.desc}</p><div class="card-meta">${n>=0?'محددة · اضغط للإلغاء':'اضغط للإضافة'}</div></div></button>`;
    }).join('')}${AE.GAMES.filter(g=>g.kind==='arcade').map(g=>{
      const n=session.selected.indexOf(g.id);
      return `<button class="game-card arena-card ${n>=0?'selected':''}" data-action="toggle-pool" data-id="${g.id}" style="--tile:${g.c1};--tile-ink:#fff">
      <div class="card-art"><span class="arena-emoji">${g.icon}</span><span class="card-index">${n>=0?icon('check',14):num(games.length+AE.GAMES.filter(x=>x.kind==='arcade').indexOf(g)+1)}</span></div>
      <div class="card-body"><h3>${g.name}</h3><p>${g.desc}</p><div class="card-meta">${n>=0?'محددة · اضغط للإلغاء':'اضغط للإضافة'}</div></div></button>`;
    }).join('')}</div>`,'pool');
}
function allGameIds(){return [...games.map(g=>g.id),...AE.GAMES.filter(g=>g.kind==='arcade').map(g=>g.id)];}
function startCup(){
  const pool=session.selection==='custom'?session.selected:allGameIds();
  session.queue=shuffle(pool).slice(0,session.total);
  session.pool=[...session.queue];
  session.round=0;
  if(session.selection==='random')startDraw();else beginCup();
}
function beginCup(){
  stopTicker();draw=null;current=anyGameById(session.queue[0]);countdown();
}
function startDraw(){
  stopTicker();
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  draw={started:performance.now(),duration:reduced?260:760,hold:reduced?120:500,locked:0,preview:'',lastTick:-1};
  show(`${head('قرعة الكأس',cupById(session.cup)?.name||'الكأس',true)}
    <section class="draw-panel" aria-label="قرعة الألعاب">
      <div class="draw-spotlight"><div class="draw-art" id="drawArt">${icon('shuffle',36)}</div>
        <div><span class="draw-kicker" id="drawStatus">جارٍ اختيار اللعبة الأولى</span><h2 id="drawName">تبدأ القرعة</h2></div></div>
      <div class="draw-progress"><span id="drawCount">0 / ${num(session.total)}</span><div><i id="drawBar"></i></div></div>
      <div class="draw-slots">${session.queue.map((_,i)=>`<div class="draw-slot" id="drawSlot${i}"><b>${num(i+1)}</b><span>بانتظار القرعة</span></div>`).join('')}</div>
      <div class="result-actions"><button class="secondary" data-action="skip-draw">تخطي القرعة</button></div>
    </section>`,'draw');
  soundCue('spin');ticker=setInterval(tickDraw,32);tickDraw();
}
function tickDraw(){
  if(!draw||pausedAt||view!=='draw')return;
  const elapsed=Math.max(0,performance.now()-draw.started),total=session.queue.length;
  const index=Math.min(total,Math.floor(elapsed/draw.duration));
  while(draw.locked<index){
    const i=draw.locked++,g=anyGameById(session.queue[i]),slot=document.getElementById('drawSlot'+i);
    if(slot){slot.classList.add('locked');slot.innerHTML=`<b>${num(i+1)}</b><span>${esc(g.name)}</span>${icon('check',16)}`;}
    soundCue('drawLock',{index:i});
  }
  const count=document.getElementById('drawCount'),bar=document.getElementById('drawBar');
  if(count)count.textContent=`${num(index)} / ${num(total)}`;
  if(bar)bar.style.width=100*index/total+'%';
  let candidate,key,status;
  if(index===total){candidate=anyGameById(session.queue[0]);key='ready';status='اكتملت القرعة، تبدأ المباراة الآن';}
  else{
    const options=[...games,...AE.GAMES.filter(g=>g.kind==='arcade')].filter(g=>!session.queue.slice(0,index).includes(g.id));
    const step=Math.floor((elapsed%draw.duration)/85);
    candidate=options[(step+index*3)%options.length];key=index+':'+step;
    status='اختيار اللعبة '+num(index+1);
    const tickKey=index*100+step;
    if(step%3===0&&draw.lastTick!==tickKey){draw.lastTick=tickKey;soundCue('drawTick');}
  }
  if(draw.preview!==key){
    draw.preview=key;
    const name=document.getElementById('drawName'),label=document.getElementById('drawStatus'),art=document.getElementById('drawArt');
    if(name)name.textContent=candidate.name;if(label)label.textContent=status;
    if(art){art.innerHTML=isArenaGame(candidate.id)?`<span class="arena-emoji">${esc(candidate.icon||'🎮')}</span>`:gameArt(candidate.id);art.classList.toggle('settled',index===total);}
  }
  if(elapsed>=total*draw.duration+draw.hold)beginCup();
}
function goalReached(){return !!session?.goal&&session.victories.some(n=>n>=session.goal);}
function scoreStrip(raw=null){
  const n=sessionPlayerCount();
  const scores=raw||(session.goal?session.victories:session.points);
  const cls=n===1?'one':n===2?'two':n===3?'three':'four';
  return `<div class="score-strip ${cls}">
    ${Array.from({length:n},(_,i)=>`<div class="score-person" style="${playerColorVars(i)}"><div><div class="score-name">${esc(session.names[i]||('لاعب '+(i+1)))}</div><div class="score-num">${num(scores[i]||0)}</div></div></div>`).join('')}
    <div class="round-label">${session.mode==='tournament'?`الجولة ${num(session.round+1)} ${session.goal?`· الهدف ${num(session.goal)} فوز`:`من ${num(session.total)}`}`:'لعب مباشر'}</div>
  </div>`;
}
function head(title,sub='',canPause=false,canEnd=false){
  return `<div class="view-head"><div><h1 class="view-title">${title}</h1>${sub?`<p class="subtle">${sub}</p>`:''}</div>
    <div class="head-actions">${canPause?`<button class="secondary" data-action="pause">${icon('pause',16)} إيقاف مؤقت</button>`:''}
    <button class="secondary" data-action="leave">${icon('close',16)} خروج</button></div></div>`;
}
function ready(id){
  current=gameById(id); stopTicker(); game=null;
  show(`${head(current.name,'اقرآ القواعد واستعدا للعب.')}${scoreStrip()}
    <section class="game-panel"><div class="play-heading"><div class="ready-art" style="--tile:${current.tile};--tile-ink:${current.ink}">${gameArt(current.id)}</div>
    <h2>طريقة اللعب</h2><p>${current.rule}</p></div>
    <div class="notice">يلعب كل شخص في منطقته الملونة على نفس الجهاز. ابدآ معاً بعد العد التنازلي.</div>
    <div class="result-actions"><button class="primary" data-action="countdown">ابدأ اللعب ${icon('arrow',18)}</button></div></section>`,'ready');
}
function stopTicker(){if(ticker!==null){clearInterval(ticker);ticker=null;}}

function shuffle(a, random=Math.random){
  a=[...a];
  for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return a;
}
function seeded(seed){
  return ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
}
function finishGame(){
  if(!game||view!=='play')return;
  stopTicker();
  const n=sessionPlayerCount();
  const raw=game.players.slice(0,n).map(p=>p.score);
  const top=Math.max(...raw), leaders=raw.map((v,i)=>v===top?i:-1).filter(i=>i>=0);
  const winner=leaders.length===1?leaders[0]:null;
  saved.played++;if(winner!==null)saved.wins++;
  if(session.goal&&winner!==null)session.victories[winner]++;
  for(let i=0;i<n;i++)session.points[i]+=winner===null?1:winner===i?3:0;
  session.used.push(current.id);session.lastWinner=winner;
  session.history.push({id:current.id,raw,winner});
  if(typeof arenaRecord==='function'){
    const p1Rank=winner===0?1:(winner===null?2:1+raw.filter(v=>v>raw[0]).length);
    arenaRecord(current.id,p1Rank,n);
  }
  const activePts=session.points.slice(0,n);
  if(session.mode==='tournament'&&(session.goal?goalReached():session.round+1>=session.total&&new Set(activePts).size>1)&&!session.awarded){
    session.awarded=true;saved.champ++;
  }
  save();game=null;
  const result=n===1?'انتهت الجولة':(winner===null?'تعادل اللاعبون':`فاز ${esc(session.names[winner])}`);
  const tour=session.mode==='tournament', last=tour&&(session.goal?goalReached():session.round+1>=session.total);
  const tie=last&&new Set(activePts).size===1;
  const next=last?(tie?'جولة فاصلة':'عرض كأس البطولة'):'المباراة التالية';
  const rcls=n===1?'one':n===2?'two':n===3?'three':'four';
  show(`${head('نتيجة اللعبة',current.name)}${tour?scoreStrip():''}
    <section class="result-panel"><div class="result-icon">${icon(winner===null?'users':'trophy',38)}</div>
    <h2>${result}</h2><p>${gameCheer(current.id)}</p>
    <div class="result-scores ${rcls}">${Array.from({length:n},(_,i)=>`<div class="result-score"><span>${esc(session.names[i]||('لاعب '+(i+1)))}</span><strong>${num(raw[i]||0)}</strong><small>نقطة في اللعبة</small></div>`).join('')}</div>
    ${tour?(session.goal?'<p>تُحتسب الانتصارات حتى الوصول إلى هدف الكأس.</p>':'<p>الفوز يمنح 3 نقاط بطولة، والتعادل يمنح نقطة لكل لاعب.</p>'):''}
    <div class="result-actions">${tour?`<div class="auto-message"><span>${next} تلقائياً خلال <b id="autoCount">3</b> ثوانٍ</span>
      <button class="secondary" data-action="continue">التالي الآن ${icon('arrow',16)}</button></div>`:
      `<button class="primary" data-action="replay">${icon('refresh',18)} العب مجدداً</button><button class="secondary" data-action="home">الرئيسية</button>`}</div>${celebration()}</section>`,'result');
  soundCue(winner===null?'finish':'win');
  if(tour){autoUntil=performance.now()+2800;ticker=setInterval(autoTick,80);}
}
function autoTick(){
  if(pausedAt||view!=='result')return;
  const left=Math.ceil((autoUntil-performance.now())/1000);
  if(left<=0){nextRound();return;}
  const el=document.getElementById('autoCount');if(el)el.textContent=num(left);
}
function nextRound(){
  stopTicker();autoUntil=0;
  if(session.goal){
    if(goalReached()){renderFinal();return;}
    if(session.round+1>=session.queue.length){
      const next=shuffle(session.pool);
      if(next[0]===current.id&&next.length>1)[next[0],next[1]]=[next[1],next[0]];
      session.queue.push(...next);
    }
    session.round++;current=anyGameById(session.queue[session.round]);countdown();return;
  }
  if(session.round+1>=session.total){
    if(new Set(session.points).size>1){renderFinal();return;}
    session.total++;session.tiebreak=true;
    const unused=[...games,...AE.GAMES.filter(g=>g.kind==='arcade')].filter(g=>!session.used.includes(g.id));
    const options=unused.length?unused:[...games,...AE.GAMES.filter(g=>g.kind==='arcade')].filter(g=>g.id!==current.id);
    session.queue.push(shuffle(options)[0].id);
  }
  session.round++;current=anyGameById(session.queue[session.round]);countdown();
}
function renderFinal(){
  const n=sessionPlayerCount();
  const totals=(session.goal?session.victories:session.points).slice(0,n);
  const winner=totals.indexOf(Math.max(...totals));
  if(!session.awarded){session.awarded=true;saved.champ++;save();}
  if(!session._tourRecorded && typeof arena!=='undefined' && arena){
    session._tourRecorded=true;
    arena.tournaments=(arena.tournaments||0)+1;
    if(winner===0)arena.tournamentWins=(arena.tournamentWins||0)+1;
    if(typeof saveArena==='function')saveArena();
  }
  show(`${head('ختام البطولة')}${scoreStrip()}
    <section class="result-panel final-cup">${celebration()}<div class="final-cup-art">${cupDisplay(cupById(session.cup)||cups[3],'final')}</div>
    <h2>${cupById(session.cup)?.name||'كأس البطولة'} لـ ${esc(session.names[winner])}</h2>
    <p>${session.goal?'حسم البطولة بعد بلوغ عدد الانتصارات المطلوب.':'حسم البطولة بأعلى مجموع من النقاط.'}</p>
    <div class="result-actions"><button class="primary" data-action="home">${icon('refresh',18)} كأس جديد</button>
    <button class="secondary" data-action="home">الرئيسية</button></div></section>
    <section class="history"><h2>نتائج الجولات</h2>${session.history.map((h,i)=>`<div class="history-row"><span>${num(i+1)} · ${(anyGameById(h.id)||{name:''}).name}</span><strong>${h.raw.map(v=>num(v)).join(' / ')}</strong></div>`).join('')}</section>`,'final');
  soundCue('win');
}
function isGameActive(){
  if(session && !['home','final','result'].includes(view)) return true;
  if(typeof arenaRun!=='undefined' && arenaRun) return true;
  if(view==='arena-play') return true;
  if(typeof ludo!=='undefined' && ludo && ludo.phase!=='over') return true;
  if(view==='chess' && typeof chessState!=='undefined' && chessState && typeof chessResult==='function' && !chessResult(chessState).end) return true;
  if(view==='g2048' || view==='breaker' || view==='memoryduo' || view==='xo') return true;
  return false;
}
function leaveTo(destination='home',force=false){
  if(!force && isGameActive()){
    openModal('leave',`${modalHead('هل أنت متأكد من إنهاء الجلسة؟')}<p class="subtle">سيتم إغلاق اللعبة الحالية والعودة إلى القائمة.</p>
      <div class="modal-actions"><button class="primary" data-action="confirm-leave" data-dest="${destination}">نعم</button>
      <button class="secondary" data-action="close-modal">إلغاء</button></div>`);return;
  }
  stopTicker();autoUntil=0;if(modalType)closeModal();draw=null;game=null;session=null;current=null;
  if(typeof arenaRun!=='undefined' && arenaRun){cancelAnimationFrame(arenaRun.raf);arenaRun=null;}
  if(typeof arenaCupMode!=='undefined') arenaCupMode=false;
  if(typeof AE!=='undefined' && AE?.input) AE.input.active=false;
  if(typeof clearLudoTimers==='function') clearLudoTimers();
  else if(typeof ludoTimer!=='undefined') clearTimeout(ludoTimer);
  if(typeof ludo!=='undefined') ludo=null;
  if(typeof stopChessAI==='function') stopChessAI();
  if(typeof stopXOAI==='function') stopXOAI();
  if(typeof stopBreaker==='function') stopBreaker();
  if(typeof stopColorSprint==='function') stopColorSprint();
  if(typeof stopMemoryDuo==='function') stopMemoryDuo();
  if(destination==='gate')renderGate();
  else if(destination==='chess')renderChessMenu();
  else if(destination==='xo'&&typeof renderXOMenu==='function')renderXOMenu();
  else if(destination==='g2048'&&typeof startG2048==='function')startG2048();
  else if(destination==='breaker'&&typeof startBreaker==='function')startBreaker();
  else if(destination==='colorsprint'&&typeof renderColorSprintMenu==='function')renderColorSprintMenu();
  else if(destination==='memoryduo'&&typeof renderMemoryDuoMenu==='function')renderMemoryDuoMenu();
  else if(destination==='ludo')renderLudoMenu();
  else if(destination==='shop')renderShop();
  else if(destination==='cups')renderCups();
  else if(destination==='ach')renderAch();
  else if(destination==='missions')renderMissions();
  else if(destination==='arena')renderArenaList();
  else renderHome();
}
function pauseGame(){
  if(!ticker||modalType)return;
  openModal('pause',`${modalHead('اللعب متوقف مؤقتاً')}<p class="subtle">استأنفا اللعب عندما تكونان مستعدين.</p>
    <div class="modal-actions"><button class="primary" data-action="close-modal">استئناف اللعب</button>
      <button class="secondary" data-action="leave">إنهاء الجلسة</button></div>`);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&ticker&&!modalType)pauseGame();});
document.getElementById('homeBrand').addEventListener('click',()=>leaveTo('gate',view==='gate'));
document.getElementById('navHome').addEventListener('click',()=>leaveTo());
document.getElementById('soundToggle').addEventListener('click',()=>{
  saved.sound=!saved.sound;save();syncHeader();if(saved.sound)soundCue('ui');
  toast(saved.sound?'الصوت مفعّل':'الصوت متوقف');
});
document.getElementById('settingsToggle').addEventListener('click',showSettings);
document.addEventListener('change',e=>{
  if(e.target?.id==='playerCountSelect'){
    const cnt=[2,3,4].includes(Number(e.target.value))?Number(e.target.value):4;
    const wrap=document.getElementById('playerFieldsWrap');
    if(wrap)wrap.querySelectorAll('[data-player-slot]').forEach(el=>{
      const idx=Number(el.dataset.playerSlot), show=idx<cnt;
      el.hidden=!show;
      const inp=el.querySelector('input');
      if(inp)inp.required=show;
    });
  }
});
document.addEventListener('submit',e=>{
  if(e.target.id==='arenaForm'){
    e.preventDefault();const data=new FormData(e.target);
    const g=AE.gameOf(arenaSetup.game);
    const isDuo=gameMode==='duo';
    const isMulti=gameMode==='multi';
    const names=savePlayerNames([0,1,2,3].map(i=>String(data.get('p'+(i+1))||'').trim().slice(0,18)||playerPrefs()[i].name));
    if(isMulti){
      arenaSetup.total=4;arenaSetup.humans=4;arenaSetup.diff='medium';
    }else if(isDuo){
      arenaSetup.total=2;arenaSetup.humans=2;arenaSetup.diff='medium';
    }else{
      const reqTotal=Number(data.get('total'))||4;
      const allowed=g?.teams?[2,4]:(g?.sizes||[2,3,4]);
      arenaSetup.total=allowed.includes(reqTotal)?reqTotal:allowed[0];
      arenaSetup.humans=1;
      arenaSetup.diff=data.get('diff')||'medium';
    }
    closeModal();startArenaMatch();return;
  }
  if(e.target.id==='ludoForm'){
    e.preventDefault();const data=new FormData(e.target);
    const isDuo=gameMode==='duo';
    const isMulti=gameMode==='multi';
    const names=savePlayerNames([0,1,2,3].map(i=>String(data.get('p'+(i+1))||'').trim().slice(0,18)||playerPrefs()[i].name));
    const total=isMulti?4:(isDuo?2:(Number(data.get('total'))||4));
    const humans=isMulti?4:(isDuo?2:1);
    const diff=(isDuo||isMulti)?'medium':(data.get('diff')||'medium');
    closeModal();startLudo(total,humans,diff,names);return;
  }
  if(e.target.id==='cupForm'){
    e.preventDefault();const data=new FormData(e.target),c=cupById(e.target.dataset.id);
    if(!c)return;
    const count=gameMode==='multi'?4:2;
    const names=readPlayers(data).slice(0,count);
    const goal=[0,1,2,3,5].includes(Number(data.get('goal')))?Number(data.get('goal')):0;
    closeModal();session={mode:'tournament',cup:c.id,count,names,goal,victories:Array(count).fill(0),total:c.count,round:0,points:Array(count).fill(0),used:[],history:[],selection:data.get('selection'),selected:[],queue:[],tiebreak:false,awarded:false};
    if(session.selection==='custom')renderPool();else startCup();
    return;
  }
  if(e.target.id!=='setupForm')return;
  e.preventDefault();
  const form=e.target, data=new FormData(form), type=form.dataset.type, id=form.dataset.id;
  const count=gameMode==='solo'?1:(gameMode==='multi'?4:2);
  const names=readPlayers(data).slice(0,count);
  const total=1;
  closeModal();
  session={mode:type,count,names,total,endless:data.get('length')==='endless',round:0,points:Array(count).fill(0),used:[],history:[],chooser:null,lastWinner:null,tiebreak:false,awarded:false};
  ready(id);
});
document.addEventListener('click',e=>{
  const tok=e.target.closest('[data-ludo-token]');
  if(tok&&ludo&&ludo.phase==='move'&&ludoIsHuman(ludo.players[ludo.turn])){ludoMove(Number(tok.dataset.ludoToken));return;}
  const hit=e.target.closest('[data-hit]');
  if(hit&&e.detail===0){handleHit(Number(hit.dataset.hit),Number(hit.dataset.value));return;}
  const b=e.target.closest('[data-action]');
  if(!b||b.disabled)return;
  const action=b.dataset.action,id=b.dataset.id;
  if(['enter','gate','settings','screen-mode','cup','quick','filter','home','countdown','skip-draw'].includes(action))soundCue('ui');
  switch(action){
    case 'enter-mode':
      if(id==='solo'||id==='duo'||id==='multi'){
        gameMode=id;
        if(typeof switchArenaMode==='function')switchArenaMode(id);
        enterArena();
      }
      break;
    case 'enter':enterArena();break;
    case 'set-lang':if(typeof setLang==='function')setLang(id);break;
    case 'skip-intro':if(view==='intro')renderHome();break;
    case 'chess':leaveTo('chess');break;
    case 'xo':leaveTo('xo');break;
    case 'g2048':leaveTo('g2048');break;
    case 'g2048-dir':if(typeof g2048Move==='function')g2048Move(id);break;
    case 'g2048-undo':if(typeof g2048Undo==='function')g2048Undo();break;
    case 'g2048-keep':if(typeof g2048State!=='undefined'&&g2048State){g2048State.keepPlaying=true;renderG2048();}break;
    case 'g2048-restart':if(typeof startG2048==='function')startG2048();break;
    case 'breaker':leaveTo('breaker');break;
    case 'breaker-restart':if(typeof startBreaker==='function')startBreaker();break;
    case 'colorsprint':leaveTo('colorsprint');break;
    case 'cs-pick':if(typeof csPick==='function')csPick(Number(b.dataset.p),b.dataset.c);break;
    case 'cs-replay':if(typeof csState!=='undefined'&&csState)startColorSprint(csState.names,csState.count,csState.target);else renderColorSprintMenu();break;
    case 'memoryduo':leaveTo('memoryduo');break;
    case 'md-flip':if(typeof mdFlip==='function')mdFlip(Number(id));break;
    case 'md-replay':if(typeof mdState!=='undefined'&&mdState)startMemoryDuo(mdState.names,mdState.count);else renderMemoryDuoMenu();break;
    case 'xo-swap':if(typeof xoNextRound==='function')xoNextRound(true);break;
    case 'xo-replay':if(typeof xoNextRound==='function')xoNextRound(false);break;
    case 'open-keybind-editor':if(typeof openKeybindEditor==='function')openKeybindEditor();break;
    case 'ludo':leaveTo('ludo');break;
    case 'shop':leaveTo('shop');break;
    case 'cups':leaveTo('cups');break;
    case 'ach':leaveTo('ach');break;
    case 'missions':leaveTo('missions');break;
    case 'arena-list':leaveTo('arena');break;
    case 'arena-pick':openArenaSetup(id);break;
    case 'arena-again':openArenaSetup(id);break;
    case 'arena-quit':leaveTo('home');break;
    case 'shop-tab':shopTab=id;renderShop();break;
    case 'shop-player':shopPlayer=Number(id)||0;renderShop();break;
    case 'shop-act':shopAct(b.dataset.tab,id,Number(b.dataset.price));break;
    case 'mission-claim':claimMission(id);break;
    case 'ludo-new':renderLudoMenu();break;
    case 'ludo-roll':ludoRoll();break;
    case 'gate':leaveTo('gate');break;
    case 'settings':showSettings();break;
    case 'toggle-sound':
    case 'toggle-music':
    case 'toggle-vibration':
    case 'toggle-background':{
      if(action==='toggle-sound')saved.sound=!saved.sound;
      else if(action==='toggle-music')saved.music=!saved.music;
      else if(action==='toggle-vibration')saved.vibration=!saved.vibration;
      else saved.background=!saved.background;
      save();syncHeader();if(action==='toggle-sound'&&saved.sound)soundCue('ui');
      if(modalType==='settings')showSettings();else if(view==='gate')renderGate();
      break;
    }
    case 'screen-mode':
      if(['auto','face','side'].includes(id)){saved.screenMode=id;save();syncScreenMode();showSettings();}
      break;
    case 'open-touch-editor':
      if(typeof openTouchEditor==='function')openTouchEditor();
      break;
    case 'reset-touch-layout':
      if(typeof resetTouchLayout==='function'){resetTouchLayout();showSettings();}
      break;
    case 'cup':setupCup(id);break;
    case 'skip-draw':if(view==='draw'&&draw)beginCup();break;
    case 'end-play':
      openModal('end-play',`${modalHead('إنهاء اللعب المستمر؟')}<p class="subtle">ستُحفظ النتيجة.</p>
        <div class="modal-actions"><button class="primary" data-action="confirm-end">عرض النتيجة</button><button class="secondary" data-action="close-modal">متابعة</button></div>`);break;
    case 'confirm-end':closeModal();finishGame();break;
    case 'toggle-pool':{
      const scroll=window.scrollY;
      const n=session.selected.indexOf(id);
      if(n>=0)session.selected.splice(n,1);else session.selected.push(id);
      if(session.selected.length===session.total)startCup();else{renderPool();window.scrollTo(0,scroll);}
      break;
    }
    case 'quick':setup('quick',id);break;
    case 'filter':filter=id;renderHome();break;
    case 'countdown':countdown();break;
    case 'pause':pauseGame();break;
    case 'continue':nextRound();break;
    case 'replay':session.points=[0,0,0,0];session.used=[];session.history=[];ready(current.id);break;
    case 'home':leaveTo('home',['result','final'].includes(view));break;
    case 'arena-home':leaveTo('home',true);break;
    case 'leave':leaveTo();break;
    case 'close-modal':closeModal();break;
    case 'confirm-leave':leaveTo(b.dataset.dest,true);break;
    case 'reset-all':
      openModal('reset-all',`${modalHead('إعادة اللعبة إلى الصفر؟')}<p class="subtle">سيتم حذف كل التقدم والعملات والكؤوس والإنجازات والمهام والأسماء وتخصيصات الأزرار في الأوضاع الثلاثة (الفردي والثنائي والجماعي) نهائياً.</p>
        <div class="modal-actions"><button type="button" class="primary" id="confirmResetAllBtn" data-action="confirm-reset-all">نعم، إعادة اللعبة</button>
        <button type="button" class="secondary" data-action="close-modal">إلغاء</button></div>`);
      const _rb=document.getElementById('confirmResetAllBtn');
      if(_rb)_rb.onclick=ev=>{ev.preventDefault();ev.stopPropagation();performFullReset();};
      break;
    case 'confirm-reset-all':
      performFullReset();
      break;
  }
});
document.addEventListener('input',e=>{
  if(e.target.id==='musicVolume'){saved.musicVolume=Number(e.target.value);save();syncMusic();}
});
document.addEventListener('pointerdown',e=>{
  const b=e.target.closest('[data-hit]');
  if(!b||b.disabled||e.button!==0)return;
  e.preventDefault();handleHit(Number(b.dataset.hit),Number(b.dataset.value));
},{passive:false});
document.addEventListener('keydown',e=>{
  if(modalType){
    if(e.key.toLowerCase()==='p'&&modalType==='pause'){e.preventDefault();closeModal();return;}
    if(e.key==='Escape'){closeModal();return;}
    if(e.key==='Tab'){
      const nodes=[...modalRoot.querySelectorAll('button,input,select')].filter(n=>!n.disabled);
      if(!nodes.length)return;
      if(e.shiftKey&&document.activeElement===nodes[0]){e.preventDefault();nodes.at(-1).focus();}
      else if(!e.shiftKey&&document.activeElement===nodes.at(-1)){e.preventDefault();nodes[0].focus();}
    }
    return;
  }
  if(ticker&&['play','countdown','draw'].includes(view)&&['escape','p'].includes(e.key.toLowerCase())){e.preventDefault();pauseGame();return;}
  handleGameKey(e);
});
window.addEventListener('resize',syncScreenMode);
window.addEventListener('beforeunload',()=>{try{save();if(typeof saveArena==='function')saveArena();}catch{}});
window.addEventListener('pagehide',()=>{try{save();if(typeof saveArena==='function')saveArena();}catch{}});
renderGate();
if('serviceWorker' in navigator && (location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){
  window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
}

function performFullReset(){
  try{
    localStorage.removeItem('lamma.progress.v1');
    localStorage.removeItem('lamma.arena.v1');
    localStorage.removeItem('lamma.arena.solo.v1');
    localStorage.removeItem('lamma.arena.duo.v1');
    localStorage.removeItem('lamma.arena.multi.v1');
    localStorage.clear();
  }catch{}
  try{sessionStorage.clear();}catch{}
  try{stopTicker();}catch{}
  try{if(typeof stopXOAI==='function')stopXOAI();}catch{}
  try{if(typeof stopBreaker==='function')stopBreaker();}catch{}
  try{if(typeof stopColorSprint==='function')stopColorSprint();}catch{}
  try{if(typeof stopMemoryDuo==='function')stopMemoryDuo();}catch{}
  try{if(typeof breakerState!=='undefined')breakerState=null;}catch{}
  try{if(typeof g2048State!=='undefined')g2048State=null;}catch{}
  try{if(typeof csState!=='undefined')csState=null;}catch{}
  try{if(typeof mdState!=='undefined')mdState=null;}catch{}
  try{if(typeof stopChessAI==='function')stopChessAI();}catch{}
  try{if(typeof stopArenaCinematic==='function')stopArenaCinematic();}catch{}
  try{if(typeof arenaRun!=='undefined'){if(arenaRun?.raf)cancelAnimationFrame(arenaRun.raf);arenaRun=null;}}catch{}
  try{if(typeof arenaCupMode!=='undefined')arenaCupMode=false;}catch{}
  try{if(typeof ludo!=='undefined')ludo=null;}catch{}
  try{if(typeof chessState!=='undefined')chessState=null;}catch{}
  try{if(typeof xoState!=='undefined')xoState=null;}catch{}
  gameMode=null;session=null;current=null;game=null;draw=null;filter='الكل';pausedAt=0;autoUntil=0;
  saved={played:0,wins:0,champ:0,sound:true,music:true,musicVolume:45,background:true,vibration:true,screenMode:'auto',playerCount:4};
  try{
    if(typeof ARENA_DEFAULT!=='undefined'){
      arena=JSON.parse(JSON.stringify(ARENA_DEFAULT));
      if(typeof arenaSetup!=='undefined')arenaSetup={game:null,total:4,humans:1,diff:'medium',names:['لاعب 1','لاعب 2','لاعب 3','لاعب 4']};
    }
  }catch{}
  try{if(typeof applyKeybindsToEngine==='function')applyKeybindsToEngine();}catch{}
  try{save();}catch{}
  try{
    localStorage.removeItem('lamma.arena.v1');
    localStorage.removeItem('lamma.arena.solo.v1');
    localStorage.removeItem('lamma.arena.duo.v1');
    localStorage.removeItem('lamma.arena.multi.v1');
  }catch{}
  try{syncHeader();}catch{}
  try{closeModal();}catch{}
  try{renderGate();window.scrollTo(0,0);}catch{}
  try{toast('✓ تمت إعادة اللعبة إلى الصفر في جميع الأوضاع');}catch{}
  openModal('reset-done',`${modalHead('تمت إعادة اللعبة')}<p class="subtle">تم حذف كل التقدم والعملات والكؤوس والإنجازات والمهام والأسماء المحفوظة وتخصيصات الأزرار في اللعب الفردي والثنائي والجماعي.</p>
    <div class="modal-actions"><button type="button" class="primary" data-action="close-modal">حسناً</button></div>`);
}
