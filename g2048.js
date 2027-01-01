// ═══════════════════════════════════════════════════════════════
//  2048 الملكي — لعبة مستقلة للّعب الفردي فقط
// ═══════════════════════════════════════════════════════════════
let g2048State = null;

function g2048Best() {
  try { return Number(localStorage.getItem('lamma.g2048.best') || 0) || 0; } catch { return 0; }
}
function g2048SaveBest(v) {
  try { if (v > g2048Best()) localStorage.setItem('lamma.g2048.best', String(v)); } catch {}
}
function g2048Empty(grid) {
  const res = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (!grid[r][c]) res.push([r, c]);
  return res;
}
function g2048Spawn(grid) {
  const empty = g2048Empty(grid);
  if (!empty.length) return;
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  grid[r][c] = Math.random() < 0.88 ? 2 : 4;
}
function g2048CanMove(grid) {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const v = grid[r][c];
      if (!v) return true;
      if (r < 3 && grid[r + 1][c] === v) return true;
      if (c < 3 && grid[r][c + 1] === v) return true;
    }
  }
  return false;
}
function startG2048() {
  if (typeof gameMode !== 'undefined' && gameMode !== 'solo') { renderHome(); return; }
  const grid = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
  g2048Spawn(grid);
  g2048Spawn(grid);
  g2048State = {
    grid,
    score: 0,
    best: g2048Best(),
    prev: null,
    won: false,
    keepPlaying: false,
    over: false,
    recorded: false
  };
  renderG2048();
}
function g2048SlideRow(row) {
  const nums = row.filter(Boolean);
  let gained = 0;
  const out = [];
  for (let i = 0; i < nums.length; i++) {
    if (i < nums.length - 1 && nums[i] === nums[i + 1]) {
      const merged = nums[i] * 2;
      out.push(merged);
      gained += merged;
      i++;
    } else {
      out.push(nums[i]);
    }
  }
  while (out.length < 4) out.push(0);
  return { out, gained };
}
function g2048Move(dir) {
  const s = g2048State;
  if (!s || s.over) return;
  const snapshot = s.grid.map(r => [...r]);
  const prevScore = s.score;
  let moved = false;
  let totalGained = 0;
  const next = Array.from({ length: 4 }, () => [0, 0, 0, 0]);

  if (dir === 'left' || dir === 'right') {
    for (let r = 0; r < 4; r++) {
      const src = dir === 'left' ? [...s.grid[r]] : [...s.grid[r]].reverse();
      const { out, gained } = g2048SlideRow(src);
      const row = dir === 'left' ? out : out.reverse();
      next[r] = row;
      totalGained += gained;
      if (row.some((v, i) => v !== s.grid[r][i])) moved = true;
    }
  } else {
    for (let c = 0; c < 4; c++) {
      const col = [0, 1, 2, 3].map(r => s.grid[r][c]);
      const src = dir === 'up' ? col : [...col].reverse();
      const { out, gained } = g2048SlideRow(src);
      const res = dir === 'up' ? out : out.reverse();
      for (let r = 0; r < 4; r++) {
        next[r][c] = res[r];
        if (res[r] !== s.grid[r][c]) moved = true;
      }
      totalGained += gained;
    }
  }
  if (!moved) return;
  s.prev = { grid: snapshot, score: prevScore };
  s.grid = next;
  s.score += totalGained;
  if (s.score > s.best) {
    s.best = s.score;
    g2048SaveBest(s.best);
  }
  g2048Spawn(s.grid);
  soundCue('hit', { game: totalGained ? 'coin' : 'tap' });

  if (!s.won && !s.keepPlaying && s.grid.some(r => r.includes(2048))) {
    s.won = true;
    soundCue('win');
    if (!s.recorded && typeof arenaRecord === 'function') { s.recorded = true; arenaRecord('g2048', 1, 1); }
  }
  if (!g2048CanMove(s.grid)) {
    s.over = true;
    soundCue('finish');
    if (!s.recorded && typeof arenaRecord === 'function') { s.recorded = true; arenaRecord('g2048', s.score >= 512 ? 1 : 2, 2); }
  }
  renderG2048();
}
function g2048Undo() {
  const s = g2048State;
  if (!s || !s.prev) return;
  s.grid = s.prev.grid.map(r => [...r]);
  s.score = s.prev.score;
  s.prev = null;
  s.over = false;
  renderG2048();
}
function renderG2048() {
  if (!g2048State) return;
  const s = g2048State;
  let status = 'اسحب أو استخدم الأسهم / WASD لدمج الأرقام والوصول إلى 2048!';
  if (s.over) status = 'انتهت الحركات! نتيجتك: ' + num(s.score);
  else if (s.won && !s.keepPlaying) status = '🎉 مبروك! وصلت إلى 2048!';

  show(`<section class="g2048-screen"><div class="view-head g2048-head"><div><h1 class="view-title">2048 الملكي</h1><p class="subtle">لعب فردي · ادمج الأرقام وحقّق أعلى نتيجة</p></div></div>
    <div class="game-panel g2048-panel">
      <div class="g2048-top">
        <div class="g2048-stat"><span>النقاط</span><strong>${num(s.score)}</strong></div>
        <div class="g2048-stat best"><span>الأفضل</span><strong>${num(s.best)}</strong></div>
      </div>
      <div class="xo-status">${esc(status)}</div>
      <div class="g2048-board" id="g2048Board" dir="ltr" aria-label="لوحة 2048">
        ${s.grid.flat().map(v => `<div class="g2048-cell v-${v || 0}">${v || ''}</div>`).join('')}
      </div>
      <div class="g2048-dpad" aria-label="أسهم التحكم">
        <button type="button" class="secondary" data-action="g2048-dir" data-id="up">▲</button>
        <div class="g2048-dpad-mid">
          <button type="button" class="secondary" data-action="g2048-dir" data-id="left">◀</button>
          <button type="button" class="secondary" data-action="g2048-dir" data-id="down">▼</button>
          <button type="button" class="secondary" data-action="g2048-dir" data-id="right">▶</button>
        </div>
      </div>
      <div class="result-actions">
        ${s.won && !s.keepPlaying ? `<button type="button" class="primary" data-action="g2048-keep">متابعة اللعب</button>` : ''}
        <button type="button" class="secondary" data-action="g2048-undo" ${s.prev ? '' : 'disabled'}>↶ تراجع</button>
        <button type="button" class="primary" data-action="g2048-restart">${icon('refresh', 16)} لعبة جديدة</button>
        <button type="button" class="secondary" data-action="home">الرئيسية</button>
      </div>
    </div></section>`, 'g2048');
}
document.addEventListener('keydown', e => {
  if (typeof view === 'undefined' || view !== 'g2048' || modalType) return;
  const map = {
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down'
  };
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'ArrowDown' || e.code === 'ArrowLeft' || e.code === 'ArrowRight') e.preventDefault();
  if (map[e.code]) { g2048Move(map[e.code]); }
});
let _g2048Touch = null;
document.addEventListener('touchstart', e => {
  if (typeof view === 'undefined' || view !== 'g2048' || !e.target.closest('#g2048Board')) return;
  const t = e.touches[0];
  _g2048Touch = { x: t.clientX, y: t.clientY };
}, { passive: true });
document.addEventListener('touchend', e => {
  if (!_g2048Touch || typeof view === 'undefined' || view !== 'g2048') { _g2048Touch = null; return; }
  const t = e.changedTouches[0];
  const dx = t.clientX - _g2048Touch.x;
  const dy = t.clientY - _g2048Touch.y;
  _g2048Touch = null;
  if (Math.hypot(dx, dy) < 26) return;
  if (Math.abs(dx) > Math.abs(dy)) g2048Move(dx > 0 ? 'right' : 'left');
  else g2048Move(dy > 0 ? 'down' : 'up');
}, { passive: true });
