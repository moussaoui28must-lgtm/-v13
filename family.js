// Player names, local game preferences, and custom keyboard bindings (separated per mode: solo / duo / multi).
function activeMode(){
  return (typeof gameMode!=='undefined' && (gameMode==='solo'||gameMode==='duo'||gameMode==='multi')) ? gameMode : null;
}
function playerPrefs(){
  const mode=activeMode();
  if(mode==='solo'){
    const s=(typeof saved.soloName==='string'&&saved.soloName.trim())?saved.soloName.trim():'لاعب 1';
    return [{name:s},{name:'لاعب 2'},{name:'لاعب 3'},{name:'لاعب 4'}];
  }
  if(mode==='duo'){
    const d=Array.isArray(saved.duoNames)?saved.duoNames:[];
    const n1=(typeof d[0]==='string'&&d[0].trim())?d[0].trim():'لاعب 1';
    const n2=(typeof d[1]==='string'&&d[1].trim())?d[1].trim():'لاعب 2';
    return [{name:n1},{name:n2},{name:'لاعب 3'},{name:'لاعب 4'}];
  }
  if(mode==='multi'){
    const m=Array.isArray(saved.multiNames)?saved.multiNames:[];
    return [0,1,2,3].map(i=>({name:(typeof m[i]==='string'&&m[i].trim())?m[i].trim():('لاعب '+(i+1))}));
  }
  const old=Array.isArray(saved.players)?saved.players:[];
  const aNames=(typeof arena!=='undefined'&&Array.isArray(arena?.names))?arena.names:[];
  const def=['لاعب 1','لاعب 2','لاعب 3','لاعب 4'];
  return [0,1,2,3].map(i=>{
    const fromSaved=typeof old[i]?.name==='string'&&old[i].name.trim()?old[i].name.trim():'';
    const fromArena=typeof aNames[i]==='string'&&aNames[i].trim()?aNames[i].trim():'';
    return {name:fromSaved||fromArena||def[i]};
  });
}
function savePlayerNames(names){
  const mode=activeMode();
  const prefs=playerPrefs();
  if(mode==='solo'){
    const soloName=String(names?.[0]||'').trim().slice(0,18)||prefs[0].name||'لاعب 1';
    saved.soloName=soloName;
    save();
    try{
      if(typeof arena!=='undefined'&&arena){arena.names=[soloName,'لاعب 2','لاعب 3','لاعب 4'];if(typeof saveArena==='function')saveArena();}
      if(typeof arenaSetup!=='undefined'&&arenaSetup){arenaSetup.names=[soloName,'لاعب 2','لاعب 3','لاعب 4'];}
    }catch{}
    return [soloName,'لاعب 2','لاعب 3','لاعب 4'];
  }
  if(mode==='duo'){
    const n1=String(names?.[0]||'').trim().slice(0,18)||prefs[0].name||'لاعب 1';
    const n2=String(names?.[1]||'').trim().slice(0,18)||prefs[1].name||'لاعب 2';
    const clean=[n1,n2,'لاعب 3','لاعب 4'];
    saved.duoNames=[n1,n2];
    save();
    try{
      if(typeof arena!=='undefined'&&arena){arena.names=clean.slice();if(typeof saveArena==='function')saveArena();}
      if(typeof arenaSetup!=='undefined'&&arenaSetup){arenaSetup.names=clean.slice();}
    }catch{}
    return clean;
  }
  if(mode==='multi'){
    const clean=[0,1,2,3].map(i=>String(names?.[i]||'').trim().slice(0,18)||prefs[i].name||('لاعب '+(i+1)));
    saved.multiNames=clean.slice();
    save();
    try{
      if(typeof arena!=='undefined'&&arena){arena.names=clean.slice();if(typeof saveArena==='function')saveArena();}
      if(typeof arenaSetup!=='undefined'&&arenaSetup){arenaSetup.names=clean.slice();}
    }catch{}
    return clean;
  }
  const clean=[0,1,2,3].map(i=>String(names?.[i]||'').trim().slice(0,18)||prefs[i].name);
  saved.players=clean.map(name=>({name}));
  saved.names=clean.slice();
  save();
  try{
    if(typeof arena!=='undefined'&&arena){arena.names=clean.slice();if(typeof saveArena==='function')saveArena();}
    if(typeof arenaSetup!=='undefined'&&arenaSetup){arenaSetup.names=clean.slice();}
  }catch{}
  return clean;
}
function sessionPlayerCount(){
  const mode=activeMode();
  if(mode==='solo') return 1;
  if(mode==='duo') return 2;
  if(mode==='multi') return 4;
  const n=Number(typeof session!=='undefined'&&session?.count ? session.count : (typeof saved!=='undefined'&&saved?.playerCount ? saved.playerCount : 4));
  return [1,2,3,4].includes(n)?n:4;
}
function playerCountSelect(selected=4){
  const cur=[2,3,4].includes(Number(selected))?Number(selected):4;
  return `<label class="field">عدد اللاعبين<select name="playerCount" id="playerCountSelect">
    <option value="2" ${cur===2?'selected':''}>لاعبان (2)</option>
    <option value="3" ${cur===3?'selected':''}>3 لاعبين</option>
    <option value="4" ${cur===4?'selected':''}>4 لاعبين</option>
  </select></label>`;
}
function playerFields(count=4){
  const cur=[1,2,3,4].includes(Number(count))?Number(count):4;
  const prefs=playerPrefs();
  return `<div class="family-player-fields" id="playerFieldsWrap">${prefs.map((p,i)=>`
    <fieldset class="player-editor" data-player-slot="${i}" ${i>=cur?'hidden':''}><legend>اللاعب ${i+1}</legend>
      <label class="field">الاسم<input name="p${i+1}" maxlength="18" value="${esc(p.name)}" ${i<cur?'required':''}></label>
    </fieldset>`).join('')}</div>`;
}
function readPlayers(data){
  const prefs=playerPrefs();
  const names=[0,1,2,3].map(i=>String(data.get('p'+(i+1))||'').trim().slice(0,18)||prefs[i].name);
  return savePlayerNames(names);
}
function syncScreenMode(){
  const mode=saved.screenMode||'auto';
  const coarse=window.matchMedia?.('(pointer: coarse)').matches||false;
  const curMode=activeMode();
  if(curMode==='solo'){
    document.body.classList.remove('screen-face');
    document.body.classList.add('screen-side');
    return;
  }
  const face=mode==='face'||(mode==='auto'&&(coarse||window.innerHeight<=540||window.innerWidth<=960));
  document.body.classList.toggle('screen-face',face);
  document.body.classList.toggle('screen-side',!face);
}
function haptic(pattern=12){
  if(!saved.vibration||!navigator.vibrate)return;
  try{navigator.vibrate(pattern);}catch{}
}
function settingRow(action,title,description,enabled,symbol){
  return `<button class="family-setting-row" data-action="${action}" role="switch" aria-checked="${!!enabled}">
    <span class="setting-label">${icon(symbol,21)}<span><strong>${title}</strong><small>${description}</small></span></span>
    <span class="switch-track ${enabled?'on':''}" aria-hidden="true"><i></i></span></button>`;
}

// ── Custom Keyboard Bindings (WASD+Space for P1, Arrows+Enter for P2, etc.) ──
const DEFAULT_KEYBINDS=[
  {u:'KeyW',d:'KeyS',l:'KeyA',r:'KeyD',a:'Space'},
  {u:'ArrowUp',d:'ArrowDown',l:'ArrowLeft',r:'ArrowRight',a:'Enter'},
  {u:'KeyI',d:'KeyK',l:'KeyJ',r:'KeyL',a:'KeyU'},
  {u:'KeyT',d:'KeyG',l:'KeyF',r:'KeyH',a:'KeyR'}
];
function getKeybinds(){
  if(Array.isArray(saved.keybinds)&&saved.keybinds.length===4){
    return saved.keybinds.map((kb,i)=>({...DEFAULT_KEYBINDS[i],...(kb||{})}));
  }
  return DEFAULT_KEYBINDS.map(kb=>({...kb}));
}
function applyKeybindsToEngine(){
  if(typeof AE==='undefined'||!AE?.KEYMAPS)return;
  const kbs=getKeybinds();
  for(let i=0;i<4;i++){
    const kb=kbs[i];
    AE.KEYMAPS[i]={l:[kb.l],r:[kb.r],u:[kb.u],d:[kb.d],a:[kb.a]};
    if(AE.KEY_LABELS){
      AE.KEY_LABELS[i]=`${prettyKey(kb.u)}${prettyKey(kb.l)}${prettyKey(kb.d)}${prettyKey(kb.r)} + ${prettyKey(kb.a)}`;
    }
  }
}
function prettyKey(code){
  if(!code)return '?';
  if(code==='Space')return 'Space';
  if(code==='Enter')return 'Enter';
  if(code==='ArrowUp')return '↑';
  if(code==='ArrowDown')return '↓';
  if(code==='ArrowLeft')return '←';
  if(code==='ArrowRight')return '→';
  if(code.startsWith('Key'))return code.slice(3);
  if(code.startsWith('Digit'))return code.slice(5);
  return code;
}
function openKeybindEditor(){
  const curMode=activeMode();
  const count=curMode==='solo'?1:(curMode==='duo'?2:4);
  const kbs=getKeybinds();
  const names=playerPrefs().map(x=>x.name);
  const parts=[['u','فوق'],['d','تحت'],['l','يسار'],['r','يمين'],['a','فعل/اندفاع']];
  let html=`${modalHead('تخصيص أزرار لوحة المفاتيح')}<p class="subtle">اضغط على أي زر ثم اضغط المفتاح الجديد على لوحة المفاتيح.</p>
    <div class="kb-list">`;
  for(let i=0;i<count;i++){
    html+=`<div class="kb-player"><h4><span>اللاعب ${num(i+1)} · ${esc(names[i])}</span></h4><div class="kb-grid">`;
    for(const [k,label] of parts){
      html+=`<button type="button" class="kb-bind" data-kb-player="${i}" data-kb-part="${k}"><small>${label}</small><kbd>${esc(prettyKey(kbs[i][k]))}</kbd></button>`;
    }
    html+=`</div></div>`;
  }
  html+=`</div><div class="modal-actions">
    <button type="button" class="secondary" id="kbResetBtn">إرجاع الافتراضي</button>
    <button type="button" class="primary" data-action="close-modal">تم</button></div>`;
  openModal('keybinds',html);
  const resetBtn=document.getElementById('kbResetBtn');
  if(resetBtn){
    resetBtn.onclick=()=>{
      saved.keybinds=DEFAULT_KEYBINDS.map(kb=>({...kb}));
      save();applyKeybindsToEngine();
      toast('تمت إعادة أزرار لوحة المفاتيح إلى الوضع الافتراضي');
      openKeybindEditor();
    };
  }
  modalRoot.querySelectorAll('.kb-bind').forEach(btn=>{
    btn.addEventListener('click',()=>{
      modalRoot.querySelectorAll('.kb-bind.listening').forEach(b=>b.classList.remove('listening'));
      btn.classList.add('listening');
      btn.querySelector('kbd').textContent='...';
      const onKey=ev=>{
        ev.preventDefault();ev.stopPropagation();
        if(ev.key==='Escape'){window.removeEventListener('keydown',onKey,true);openKeybindEditor();return;}
        const pi=Number(btn.dataset.kbPlayer),part=btn.dataset.kbPart;
        const next=getKeybinds();
        next[pi][part]=ev.code;
        saved.keybinds=next;
        save();applyKeybindsToEngine();
        window.removeEventListener('keydown',onKey,true);
        toast(`تم تعيين ${prettyKey(ev.code)} للاعب ${num(pi+1)}`);
        openKeybindEditor();
      };
      window.addEventListener('keydown',onKey,true);
    });
  });
}

function settingsContent(){
  const mode=saved.screenMode||'auto';
  const curMode=activeMode();
  const isGate=(typeof view!=='undefined' && view==='gate') || !curMode;
  const touchHelp=curMode==='solo'
    ?'في اللعب الفردي يمكنك تحريك العصا وزر الاندفاع في أي مكان على الشاشة دون حدود.'
    :(curMode==='duo'
      ?'تنقسم الشاشة إلى نصفين: النصف الأول للاعب 1 والنصف الثاني للاعب 2.'
      :'تنقسم الشاشة إلى 4 أرباع متساوية: ربع خاص بكل لاعب.');
  const touchSection=isGate?'':`
    <h3>تخصيص أزرار التحكم (اللمس)</h3>
    <div class="touch-edit-actions">
      <button type="button" class="primary" data-action="open-touch-editor">تخصيص أماكن التحكم</button>
      <button type="button" class="secondary" data-action="reset-touch-layout">إرجاع الافتراضي</button>
    </div>
    <p class="setting-help">${touchHelp}</p>
    <h3>تخصيص أزرار لوحة المفاتيح</h3>
    <div class="touch-edit-actions">
      <button type="button" class="primary" data-action="open-keybind-editor">تغيير أزرار الكيبورد</button>
    </div>
    <p class="setting-help">الافتراضي: اللاعب 1 (WASD + Space) · اللاعب 2 (الأسهم + Enter) · اللاعب 3 (IJKL + U) · اللاعب 4 (TFGH + R).</p>`;
  const curLang=(typeof getLang==='function'?getLang():'ar');
  const langSection=`<h3>اللغة / Language</h3>
    <div class="screen-choices lang-choices" role="group" aria-label="اللغة">
      <button type="button" data-action="set-lang" data-id="ar" aria-pressed="${curLang==='ar'}" class="${curLang==='ar'?'selected':''}" data-no-i18n="1"><strong>العربية</strong><small>RTL</small></button>
      <button type="button" data-action="set-lang" data-id="en" aria-pressed="${curLang==='en'}" class="${curLang==='en'?'selected':''}" data-no-i18n="1"><strong>English</strong><small>LTR</small></button>
    </div>`;
  return `<div class="family-settings">
    ${langSection}
    <h3>الإعدادات</h3>
    ${settingRow('toggle-sound','المؤثرات الصوتية','أصوات اللعب والنتائج',saved.sound,'sound')}
    ${settingRow('toggle-music','موسيقى الخلفية','موسيقى هادئة أثناء اللعب',saved.music!==false,'spark')}
    <label class="music-volume">مستوى الموسيقى <input id="musicVolume" type="range" min="0" max="100" value="${Math.max(0,Math.min(100,Number(saved.musicVolume??45)))}" ${saved.music===false?'disabled':''}></label>
    ${settingRow('toggle-vibration','الاهتزاز','على الأجهزة التي تدعمه',saved.vibration,'spark')}
    ${settingRow('toggle-background','الخلفية','الرسومات والحركة في الساحة',saved.background,'spark')}
    <h3>وضع الشاشة</h3>
    <div class="screen-choices" role="group" aria-label="وضع الشاشة">
    ${[['auto','تلقائي','حسب الجهاز'],['face','وجهاً لوجه','1 و3 مقابل 2 و4'],['side','جنباً إلى جنب','يمين ويسار']].map(([id,label,desc])=>
      `<button data-action="screen-mode" data-id="${id}" aria-pressed="${mode===id}" class="${mode===id?'selected':''}"><strong>${label}</strong><small>${desc}</small></button>`).join('')}
    </div><p class="setting-help">في وضع وجهاً لوجه يدور نصف الشاشة العلوي ليقرأه اللاعب المقابل.</p>
    ${touchSection}
    <details class="how-to"><summary>كيف تلعب؟</summary>
      <ol><li>أدخل اسم ${curMode==='solo'?'اللاعب':'كل لاعب'}.</li>
      ${curMode!=='solo'?'<li>اختر كأساً أو لعبة مباشرة.</li>':''}
      <li>يفوز في كل لعبة صاحب النقاط الأعلى.</li></ol>
      <p>على الجوال يلمس كل لاعب منطقته. على الكمبيوتر يمكنك تغيير أزرار التحكم من الإعدادات.</p>
    </details></div>`;
}
