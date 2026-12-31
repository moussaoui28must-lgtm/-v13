// Player names and local game preferences.
function playerPrefs(){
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
  const prefs=playerPrefs();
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
  const n=Number(typeof session!=='undefined'&&session?.count ? session.count : (typeof saved!=='undefined'&&saved?.playerCount ? saved.playerCount : 4));
  return [2,3,4].includes(n)?n:4;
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
  const cur=[2,3,4].includes(Number(count))?Number(count):4;
  return `<div class="family-player-fields" id="playerFieldsWrap">${playerPrefs().map((p,i)=>`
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
function settingsContent(){
  const mode=saved.screenMode||'auto';
  return `<div class="family-settings">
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
    <h3>تخصيص أزرار الجوال</h3>
    <div class="touch-edit-actions">
      <button type="button" class="primary" data-action="open-touch-editor">تخصيص أماكن التحكم</button>
      <button type="button" class="secondary" data-action="reset-touch-layout">إرجاع الافتراضي</button>
    </div>
    <p class="setting-help">اسحب عصا التحكم أو الزر الثاني لكل لاعب بحرّية داخل منطقته الملوّنة دون تجاوز حدودها.</p>
    <details class="how-to"><summary>كيف تلعب؟</summary>
      <ol><li>أدخل اسم كل لاعب.</li><li>اختر كأساً وطريقة ترتيب الألعاب.</li>
      <li>يفوز في كل لعبة صاحب النقاط الأعلى.</li><li>احسم الكأس وفق نقاط البطولة أو عدد الانتصارات الذي تختاره.</li></ol>
      <p>على الجوال يلمس كل لاعب منطقته. على الكمبيوتر تظهر مفاتيح كل لعبة أسفلها، ويمكن إيقاف اللعب بزر الإيقاف أو Esc.</p>
      <div class="key-guide"><span>اللاعب 1</span><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><kbd>F</kbd><span>اللاعب 2</span><kbd>H</kbd><kbd>J</kbd><kbd>K</kbd><kbd>L</kbd></div>
      <p>تدعم الألعاب هذه المفاتيح السريعة حيث تتوفر 4 اختيارات. للمتاهة والألغاز استخدما المفاتيح الموضحة داخل اللعبة.</p>
    </details></div>`;
}
