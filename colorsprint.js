// ═══════════════════════════════════════════════════════════════
//  صائد الألوان — لعبة سرعة وتركيز للّعب الثنائي والجماعي (دون روبوت)
// ═══════════════════════════════════════════════════════════════
let csState = null;
let csTimer = null;

const CS_COLORS = [
  { id: 'red', name: 'أحمر', hex: '#ff5268' },
  { id: 'blue', name: 'أزرق', hex: '#38bdf8' },
  { id: 'green', name: 'أخضر', hex: '#4ade80' },
  { id: 'gold', name: 'ذهبي', hex: '#facc15' }
];
const CS_KEYS = [
  ['KeyA', 'KeyS', 'KeyD', 'KeyW'],
  ['ArrowLeft', 'ArrowDown', 'ArrowRight', 'ArrowUp'],
  ['KeyJ', 'KeyK', 'KeyL', 'KeyI'],
  ['KeyF', 'KeyG', 'KeyH', 'KeyT']
];
function stopColorSprint() { if (csTimer) { clearTimeout(csTimer); csTimer = null; } }

function renderColorSprintMenu() {
  stopColorSprint(); csState = null;
  if (typeof gameMode !== 'undefined' && gameMode === 'solo') { renderHome(); return; }
  const isMulti = (typeof gameMode !== 'undefined' && gameMode === 'multi');
  const count = isMulti ? 4 : 2;
  const prefs = typeof playerPrefs === 'function' ? playerPrefs().map(x => x.name) : ['لاعب 1', 'لاعب 2', 'لاعب 3', 'لاعب 4'];
  show(`<div class="view-head"><div><h1 class="view-title">صائد الألوان</h1><p class="subtle">${isMulti ? 'لعب جماعي · 4 لاعبين دون روبوت' : 'لعب ثنائي · لاعبان دون روبوت'}</p></div></div>
    <section class="game-panel cs-panel">
      <div class="ludo-menu-art" style="font-size:44px">🎨</div>
      <h2>${isMulti ? 'تحدي السرعة لـ 4 لاعبين' : 'تحدي السرعة للاعبين'}</h2>
      <p class="subtle">اضغط على اللون المطابق للّون <strong>الحقيقي للخط</strong> (لا الكلمة!) — الصحيح <strong>+1</strong> والخطأ <strong>-1</strong>.</p>
      <form id="csForm" style="width:100%;max-width:460px;display:flex;flex-direction:column;gap:12px">
        <div class="family-player-fields">${Array.from({ length: count }, (_, i) => `
          <fieldset class="player-editor"><legend>اللاعب ${num(i + 1)}</legend>
            <label class="field">الاسم<input name="p${i + 1}" maxlength="18" value="${esc(prefs[i] || ('لاعب ' + (i + 1)))}" required></label>
          </fieldset>`).join('')}</div>
        <label class="field">عدد النقاط للفوز<select name="target"><option value="7">7 نقاط</option><option value="10" selected>10 نقاط</option><option value="15">15 نقطة</option></select></label>
        <div class="modal-actions"><button class="primary" type="submit">ابدأ التحدي ${icon('arrow', 17)}</button>
        <button class="secondary" type="button" data-action="home">رجوع</button></div>
      </form>
    </section>`, 'colorsprint-menu');
}
function csNextChallenge() {
  const s = csState;
  if (!s || s.over) return;
  const word = CS_COLORS[Math.floor(Math.random() * 4)];
  const ink = CS_COLORS[Math.floor(Math.random() * 4)];
  s.word = word.name;
  s.inkHex = ink.hex;
  s.answer = ink.id;
  s.locked = false;
  s.round++;
  s.flash = '';
  renderColorSprint();
}
function startColorSprint(names, count, target) {
  stopColorSprint();
  csState = {
    count,
    names: names.slice(0, count),
    scores: Array(count).fill(0),
    target: target || 10,
    round: 0,
    word: '',
    inkHex: '#fff',
    answer: '',
    locked: false,
    flash: '',
    winner: -1,
    over: false,
    recorded: false
  };
  csNextChallenge();
}
function csPick(playerIdx, colorId) {
  const s = csState;
  if (!s || s.over || s.locked || playerIdx < 0 || playerIdx >= s.count) return;
  if (colorId === s.answer) {
    s.scores[playerIdx]++;
    s.locked = true;
    s.flash = `✓ ${s.names[playerIdx]} +1`;
    soundCue('win');
    if (s.scores[playerIdx] >= s.target) {
      s.over = true;
      s.winner = playerIdx;
      if (!s.recorded && typeof arenaRecord === 'function') { s.recorded = true; arenaRecord('colorsprint', playerIdx === 0 ? 1 : 2, s.count); }
      renderColorSprint();
      return;
    }
    renderColorSprint();
    stopColorSprint();
    csTimer = setTimeout(csNextChallenge, 650);
  } else {
    s.scores[playerIdx] = Math.max(0, s.scores[playerIdx] - 1);
    s.flash = `✗ ${s.names[playerIdx]} -1`;
    soundCue('miss');
    renderColorSprint();
  }
}
function renderColorSprint() {
  const s = csState;
  if (!s) return;
  const cols = ['#35e0ff', '#ff5d8f', '#ffd93d', '#7dff6b'];
  const status = s.over ? `🏆 فاز ${s.names[s.winner]}!` : (s.flash || 'اختر لون الحبر (وليس معنى الكلمة)!');
  show(`<div class="view-head"><div><h1 class="view-title">صائد الألوان</h1><p class="subtle">الهدف: ${num(s.target)} نقاط · ${s.count === 4 ? '4 لاعبين' : 'لاعبان'} دون روبوت</p></div></div>
    <section class="game-panel cs-panel">
      <div class="cs-prompt" style="color:${s.inkHex}">${s.over ? '🎉' : esc(s.word)}</div>
      <div class="xo-status">${esc(status)}</div>
      <div class="cs-grid ${s.count === 4 ? 'four' : 'two'}">
        ${Array.from({ length: s.count }, (_, pi) => `
          <div class="cs-pad" style="border-color:${cols[pi]}">
            <div class="cs-pad-head"><strong style="color:${cols[pi]}">${esc(s.names[pi])}</strong><b>${num(s.scores[pi])}</b></div>
            <div class="cs-btns">
              ${CS_COLORS.map(c => `<button type="button" class="cs-color-btn" style="--c:${c.hex}" data-action="cs-pick" data-p="${pi}" data-c="${c.id}" ${s.over || s.locked ? 'disabled' : ''}>${c.name}</button>`).join('')}
            </div>
          </div>`).join('')}
      </div>
      <div class="result-actions">
        <button type="button" class="primary" data-action="cs-replay">${icon('refresh', 16)} جولة جديدة</button>
        <button type="button" class="secondary" data-action="home">الرئيسية</button>
      </div>
    </section>`, 'colorsprint');
}
document.addEventListener('submit', e => {
  if (e.target.id !== 'csForm') return;
  e.preventDefault();
  const data = new FormData(e.target);
  const isMulti = (typeof gameMode !== 'undefined' && gameMode === 'multi');
  const count = isMulti ? 4 : 2;
  const prefs = typeof playerPrefs === 'function' ? playerPrefs().map(x => x.name) : ['لاعب 1', 'لاعب 2', 'لاعب 3', 'لاعب 4'];
  const names = savePlayerNames([0, 1, 2, 3].map(i => String(data.get('p' + (i + 1)) || '').trim().slice(0, 18) || prefs[i]));
  startColorSprint(names, count, Number(data.get('target')) || 10);
});
document.addEventListener('keydown', e => {
  if (typeof view === 'undefined' || view !== 'colorsprint' || !csState || csState.over || modalType) return;
  for (let pi = 0; pi < csState.count; pi++) {
    const idx = CS_KEYS[pi].indexOf(e.code);
    if (idx >= 0) { e.preventDefault(); csPick(pi, CS_COLORS[idx].id); return; }
  }
});
