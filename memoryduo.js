// ═══════════════════════════════════════════════════════════════
//  ذاكرة الأزواج — لعبة بطاقات للّعب الثنائي والجماعي (دون روبوت)
// ═══════════════════════════════════════════════════════════════
let mdState = null;
let mdTimer = null;

const MD_ICONS = ['👑', '💎', '🔥', '⚡', '🌙', '⭐', '🎯', '🚀', '🦁', '🍀'];

function stopMemoryDuo() { if (mdTimer) { clearTimeout(mdTimer); mdTimer = null; } }

function renderMemoryDuoMenu() {
  stopMemoryDuo(); mdState = null;
  if (typeof gameMode !== 'undefined' && gameMode === 'solo') { renderHome(); return; }
  const isMulti = (typeof gameMode !== 'undefined' && gameMode === 'multi');
  const count = isMulti ? 4 : 2;
  const prefs = typeof playerPrefs === 'function' ? playerPrefs().map(x => x.name) : ['لاعب 1', 'لاعب 2', 'لاعب 3', 'لاعب 4'];
  show(`<div class="view-head"><div><h1 class="view-title">ذاكرة الأزواج</h1><p class="subtle">${isMulti ? 'لعب جماعي · 4 لاعبين دون روبوت' : 'لعب ثنائي · لاعبان دون روبوت'}</p></div></div>
    <section class="game-panel md-panel">
      <div class="ludo-menu-art" style="font-size:44px">🃏</div>
      <h2>${isMulti ? 'ذاكرة الأزواج لـ 4 لاعبين' : 'ذاكرة الأزواج للاعبين'}</h2>
      <p class="subtle">اقلب بطاقتين في دورك — إذا تطابقتا تكسب نقطة <strong>+1</strong> وتواصل دورك!</p>
      <form id="mdForm" style="width:100%;max-width:460px;display:flex;flex-direction:column;gap:12px">
        <div class="family-player-fields">${Array.from({ length: count }, (_, i) => `
          <fieldset class="player-editor"><legend>اللاعب ${num(i + 1)}</legend>
            <label class="field">الاسم<input name="p${i + 1}" maxlength="18" value="${esc(prefs[i] || ('لاعب ' + (i + 1)))}" required></label>
          </fieldset>`).join('')}</div>
        <div class="modal-actions"><button class="primary" type="submit">ابدأ اللعب ${icon('arrow', 17)}</button>
        <button class="secondary" type="button" data-action="home">رجوع</button></div>
      </form>
    </section>`, 'memoryduo-menu');
}
function startMemoryDuo(names, count) {
  stopMemoryDuo();
  const pairs = count === 4 ? 10 : 8;
  const deck = [...MD_ICONS.slice(0, pairs), ...MD_ICONS.slice(0, pairs)]
    .map(v => ({ v, k: Math.random() }))
    .sort((a, b) => a.k - b.k)
    .map(x => ({ sym: x.v, open: false, matched: -1 }));
  mdState = {
    count,
    names: names.slice(0, count),
    scores: Array(count).fill(0),
    turn: 0,
    cards: deck,
    picked: [],
    lock: false,
    over: false,
    recorded: false
  };
  renderMemoryDuo();
}
function mdFlip(idx) {
  const s = mdState;
  if (!s || s.over || s.lock || idx < 0 || idx >= s.cards.length) return;
  const card = s.cards[idx];
  if (card.open || card.matched >= 0) return;
  card.open = true;
  s.picked.push(idx);
  soundCue('hit', { game: 'tap' });

  if (s.picked.length === 2) {
    const [a, b] = s.picked;
    if (s.cards[a].sym === s.cards[b].sym) {
      s.cards[a].matched = s.turn;
      s.cards[b].matched = s.turn;
      s.scores[s.turn]++;
      s.picked = [];
      soundCue('win');
      if (s.cards.every(c => c.matched >= 0)) {
        s.over = true;
        if (!s.recorded && typeof arenaRecord === 'function') {
          s.recorded = true;
          const max = Math.max(...s.scores);
          arenaRecord('memoryduo', s.scores[0] === max ? 1 : 2, s.count);
        }
      }
      renderMemoryDuo();
    } else {
      s.lock = true;
      soundCue('miss');
      renderMemoryDuo();
      stopMemoryDuo();
      mdTimer = setTimeout(() => {
        if (!mdState) return;
        mdState.cards[a].open = false;
        mdState.cards[b].open = false;
        mdState.picked = [];
        mdState.turn = (mdState.turn + 1) % mdState.count;
        mdState.lock = false;
        renderMemoryDuo();
      }, 780);
    }
  } else {
    renderMemoryDuo();
  }
}
function renderMemoryDuo() {
  const s = mdState;
  if (!s) return;
  const cols = ['#35e0ff', '#ff5d8f', '#ffd93d', '#7dff6b'];
  let status = `دور ${s.names[s.turn]}`;
  if (s.over) {
    const max = Math.max(...s.scores);
    const winners = s.names.filter((_, i) => s.scores[i] === max);
    status = winners.length === 1 ? `🏆 فاز ${winners[0]}!` : `تعادل بين: ${winners.join(' و ')}!`;
  }
  show(`<div class="view-head"><div><h1 class="view-title">ذاكرة الأزواج</h1><p class="subtle">${s.count === 4 ? '4 لاعبين · دون روبوت' : 'لاعبان · دون روبوت'}</p></div></div>
    <section class="game-panel md-panel">
      <div class="md-scores ${s.count === 4 ? 'four' : 'two'}">
        ${Array.from({ length: s.count }, (_, i) => `
          <div class="xo-score-card ${!s.over && s.turn === i ? 'turn' : ''}" style="--pcol:${cols[i]}">
            <span style="color:${cols[i]}">${esc(s.names[i])}</span>
            <strong>${num(s.scores[i])}</strong>
          </div>`).join('')}
      </div>
      <div class="xo-status">${esc(status)}</div>
      <div class="md-board ${s.count === 4 ? 'cols5' : 'cols4'}" aria-label="لوحة ذاكرة الأزواج">
        ${s.cards.map((c, i) => `
          <button type="button" class="md-card ${c.open || c.matched >= 0 ? 'open' : ''} ${c.matched >= 0 ? 'matched' : ''}" style="${c.matched >= 0 ? `border-color:${cols[c.matched]}` : ''}" data-action="md-flip" data-id="${i}" ${c.open || c.matched >= 0 || s.lock || s.over ? 'disabled' : ''}>
            <span>${c.open || c.matched >= 0 ? c.sym : '✦'}</span>
          </button>`).join('')}
      </div>
      <div class="result-actions">
        <button type="button" class="primary" data-action="md-replay">${icon('refresh', 16)} جولة جديدة</button>
        <button type="button" class="secondary" data-action="home">الرئيسية</button>
      </div>
    </section>`, 'memoryduo');
}
document.addEventListener('submit', e => {
  if (e.target.id !== 'mdForm') return;
  e.preventDefault();
  const data = new FormData(e.target);
  const isMulti = (typeof gameMode !== 'undefined' && gameMode === 'multi');
  const count = isMulti ? 4 : 2;
  const prefs = typeof playerPrefs === 'function' ? playerPrefs().map(x => x.name) : ['لاعب 1', 'لاعب 2', 'لاعب 3', 'لاعب 4'];
  const names = savePlayerNames([0, 1, 2, 3].map(i => String(data.get('p' + (i + 1)) || '').trim().slice(0, 18) || prefs[i]));
  startMemoryDuo(names, count);
});
