// ═══════════════════════════════════════════════════════════════
//  كاسر البلورات — لعبة أركيد مستقلة للّعب الفردي فقط
// ═══════════════════════════════════════════════════════════════
let breakerState = null;
let breakerRaf = 0;

function breakerBest() {
  try { return Number(localStorage.getItem('lamma.breaker.best') || 0) || 0; } catch { return 0; }
}
function breakerSaveBest(v) {
  try { if (v > breakerBest()) localStorage.setItem('lamma.breaker.best', String(v)); } catch {}
}
function stopBreaker() {
  if (breakerRaf) { cancelAnimationFrame(breakerRaf); breakerRaf = 0; }
}
function breakerMakeBricks(level) {
  const rows = Math.min(6, 3 + level);
  const cols = 8;
  const colors = ['#ff5d8f', '#ffd93d', '#35e0ff', '#a78bfa', '#51cf66', '#ff922b'];
  const bricks = [];
  const bw = 62, bh = 22, gap = 6, ox = (600 - (cols * bw + (cols - 1) * gap)) / 2, oy = 46;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const hp = (level >= 2 && r === 0) ? 2 : (level >= 4 && r === 1 ? 2 : 1);
      bricks.push({ x: ox + c * (bw + gap), y: oy + r * (bh + gap), w: bw, h: bh, hp, maxHp: hp, color: colors[(r + level) % colors.length] });
    }
  }
  return bricks;
}
function startBreaker() {
  stopBreaker();
  if (typeof gameMode !== 'undefined' && gameMode !== 'solo') { renderHome(); return; }
  breakerState = {
    level: 1,
    score: 0,
    best: breakerBest(),
    lives: 3,
    combo: 0,
    paddle: { x: 250, w: 100, h: 14, y: 392, boostT: 0 },
    balls: [{ x: 300, y: 374, vx: 210, vy: -290, r: 8, stuck: true }],
    bricks: breakerMakeBricks(1),
    powerups: [],
    particles: [],
    keys: { left: false, right: false },
    over: false,
    wonLevel: false,
    recorded: false,
    last: performance.now()
  };
  renderBreakerShell();
  breakerLoop(performance.now());
}
function breakerResetBall() {
  const s = breakerState;
  if (!s) return;
  const spd = 290 + Math.min(120, s.level * 18);
  s.balls = [{ x: s.paddle.x + s.paddle.w / 2, y: s.paddle.y - 12, vx: spd * 0.62 * (Math.random() < 0.5 ? 1 : -1), vy: -spd * 0.85, r: 8, stuck: true }];
}
function breakerLaunch() {
  const s = breakerState;
  if (!s || s.over) return;
  s.balls.forEach(b => { b.stuck = false; });
}
function renderBreakerShell() {
  const s = breakerState;
  if (!s) return;
  show(`<div class="view-head"><div><h1 class="view-title">كاسر البلورات</h1><p class="subtle">لعب فردي · حطّم كل البلورات واجمع الهدايا</p></div></div>
    <section class="game-panel breaker-panel">
      <div class="g2048-top">
        <div class="g2048-stat"><span>النقاط</span><strong id="brkScore">${num(s.score)}</strong></div>
        <div class="g2048-stat"><span>المستوى</span><strong id="brkLvl">${num(s.level)}</strong></div>
        <div class="g2048-stat"><span>الأرواح</span><strong id="brkLives">${'♥'.repeat(Math.max(0, s.lives))}</strong></div>
        <div class="g2048-stat best"><span>الأفضل</span><strong id="brkBest">${num(s.best)}</strong></div>
      </div>
      <div class="breaker-wrap">
        <canvas id="breakerCanvas" width="600" height="430"></canvas>
      </div>
      <div class="subtle" style="text-align:center;font-size:13px">حرّك المضرب باللمس / الفأرة أو بأسهم الكيبورد و WASD · اضغط أو Space لإطلاق الكرة</div>
      <div class="result-actions">
        <button type="button" class="primary" data-action="breaker-restart">${icon('refresh', 16)} لعبة جديدة</button>
        <button type="button" class="secondary" data-action="home">الرئيسية</button>
      </div>
    </section>`, 'breaker');
  const cv = document.getElementById('breakerCanvas');
  if (!cv) return;
  const moveTo = clientX => {
    const r = cv.getBoundingClientRect();
    const x = ((clientX - r.left) / r.width) * 600;
    if (breakerState) breakerState.paddle.x = Math.max(8, Math.min(592 - breakerState.paddle.w, x - breakerState.paddle.w / 2));
  };
  cv.addEventListener('pointermove', e => { moveTo(e.clientX); });
  cv.addEventListener('pointerdown', e => { moveTo(e.clientX); breakerLaunch(); });
}
function breakerUpdateHud() {
  const s = breakerState;
  if (!s) return;
  const elS = document.getElementById('brkScore');
  const elL = document.getElementById('brkLvl');
  const elV = document.getElementById('brkLives');
  const elB = document.getElementById('brkBest');
  if (elS) elS.textContent = num(s.score);
  if (elL) elL.textContent = num(s.level);
  if (elV) elV.textContent = s.lives > 0 ? '♥'.repeat(s.lives) : '—';
  if (elB) elB.textContent = num(s.best);
}
function breakerBurst(x, y, color, n = 10) {
  const s = breakerState;
  if (!s) return;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 50 + Math.random() * 140;
    s.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.45 + Math.random() * 0.25, color, r: 2 + Math.random() * 2.5 });
  }
}
function breakerLoop(now) {
  if (typeof view === 'undefined' || view !== 'breaker' || !breakerState) { stopBreaker(); return; }
  const s = breakerState;
  const cv = document.getElementById('breakerCanvas');
  if (!cv) { stopBreaker(); return; }
  const ctx = cv.getContext('2d');
  const dt = Math.min(0.033, Math.max(0.001, (now - s.last) / 1000));
  s.last = now;

  if (!s.over) {
    const pSpeed = 420;
    if (s.keys.left) s.paddle.x = Math.max(8, s.paddle.x - pSpeed * dt);
    if (s.keys.right) s.paddle.x = Math.min(592 - s.paddle.w, s.paddle.x + pSpeed * dt);
    if (s.paddle.boostT > 0) {
      s.paddle.boostT -= dt;
      if (s.paddle.boostT <= 0) {
        const cx = s.paddle.x + s.paddle.w / 2;
        s.paddle.w = 100;
        s.paddle.x = Math.max(8, Math.min(592 - s.paddle.w, cx - 50));
      }
    }

    for (const b of s.balls) {
      if (b.stuck) {
        b.x = s.paddle.x + s.paddle.w / 2;
        b.y = s.paddle.y - b.r - 2;
        continue;
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx); soundCue('hit', { game: 'tap' }); }
      if (b.x > 600 - b.r) { b.x = 600 - b.r; b.vx = -Math.abs(b.vx); soundCue('hit', { game: 'tap' }); }
      if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy); soundCue('hit', { game: 'tap' }); }

      // Paddle hit
      if (b.vy > 0 && b.y + b.r >= s.paddle.y && b.y - b.r <= s.paddle.y + s.paddle.h && b.x >= s.paddle.x - 4 && b.x <= s.paddle.x + s.paddle.w + 4) {
        const rel = ((b.x - (s.paddle.x + s.paddle.w / 2)) / (s.paddle.w / 2));
        const spd = Math.min(520, Math.hypot(b.vx, b.vy) * 1.02);
        const ang = rel * 1.08;
        b.vx = Math.sin(ang) * spd;
        b.vy = -Math.abs(Math.cos(ang) * spd);
        b.y = s.paddle.y - b.r;
        s.combo = 0;
        soundCue('hit', { game: 'tap' });
      }

      // Brick collisions
      for (let i = s.bricks.length - 1; i >= 0; i--) {
        const br = s.bricks[i];
        if (b.x + b.r > br.x && b.x - b.r < br.x + br.w && b.y + b.r > br.y && b.y - b.r < br.y + br.h) {
          const overlapL = (b.x + b.r) - br.x;
          const overlapR = (br.x + br.w) - (b.x - b.r);
          const overlapT = (b.y + b.r) - br.y;
          const overlapB = (br.y + br.h) - (b.y - b.r);
          const minX = Math.min(overlapL, overlapR);
          const minY = Math.min(overlapT, overlapB);
          if (minX < minY) b.vx = -b.vx; else b.vy = -b.vy;
          br.hp--;
          s.combo++;
          if (br.hp <= 0) {
            breakerBurst(br.x + br.w / 2, br.y + br.h / 2, br.color, 12);
            s.score += 10 + Math.min(20, s.combo * 2);
            if (Math.random() < 0.19) {
              const r = Math.random();
              s.powerups.push({ x: br.x + br.w / 2, y: br.y + br.h / 2, kind: r < 0.45 ? 'wide' : (r < 0.8 ? 'multi' : 'life'), vy: 115 });
            }
            s.bricks.splice(i, 1);
            soundCue('hit', { game: 'coin' });
          } else {
            breakerBurst(br.x + br.w / 2, br.y + br.h / 2, '#ffffff', 6);
            s.score += 5;
            soundCue('hit', { game: 'tap' });
          }
          if (s.score > s.best) { s.best = s.score; breakerSaveBest(s.best); }
          breakerUpdateHud();
          break;
        }
      }
    }

    s.balls = s.balls.filter(b => b.y < 450);
    if (!s.balls.length) {
      s.lives--;
      soundCue('miss');
      breakerUpdateHud();
      if (s.lives <= 0) {
        s.over = true;
        if (!s.recorded && typeof arenaRecord === 'function') { s.recorded = true; arenaRecord('breaker', s.level >= 2 ? 1 : 2, 2); }
      } else {
        breakerResetBall();
      }
    }

    // Powerups
    for (let i = s.powerups.length - 1; i >= 0; i--) {
      const p = s.powerups[i];
      p.y += p.vy * dt;
      if (p.y > s.paddle.y - 10 && p.y < s.paddle.y + s.paddle.h + 8 && p.x >= s.paddle.x && p.x <= s.paddle.x + s.paddle.w) {
        if (p.kind === 'wide') {
          const cx = s.paddle.x + s.paddle.w / 2;
          s.paddle.w = 152;
          s.paddle.x = Math.max(8, Math.min(592 - s.paddle.w, cx - 76));
          s.paddle.boostT = 10;
        } else if (p.kind === 'multi' && s.balls.length < 4) {
          const ref = s.balls[0] || { x: 300, y: 300, vx: 180, vy: -260 };
          s.balls.push({ x: ref.x, y: ref.y, vx: -ref.vx || 180, vy: -Math.abs(ref.vy || 260), r: 8, stuck: false });
        } else if (p.kind === 'life') {
          s.lives = Math.min(5, s.lives + 1);
        }
        soundCue('win');
        breakerUpdateHud();
        s.powerups.splice(i, 1);
      } else if (p.y > 440) {
        s.powerups.splice(i, 1);
      }
    }

    // Next level
    if (!s.bricks.length) {
      s.level++;
      s.score += 100;
      if (s.score > s.best) { s.best = s.score; breakerSaveBest(s.best); }
      s.bricks = breakerMakeBricks(s.level);
      s.powerups = [];
      breakerResetBall();
      soundCue('win');
      breakerUpdateHud();
    }
  }

  // Particles
  for (let i = s.particles.length - 1; i >= 0; i--) {
    const pt = s.particles[i];
    pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 260 * dt; pt.life -= dt;
    if (pt.life <= 0) s.particles.splice(i, 1);
  }

  // Render
  const bg = ctx.createLinearGradient(0, 0, 0, 430);
  bg.addColorStop(0, '#17112e'); bg.addColorStop(1, '#261844');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 600, 430);

  for (const br of s.bricks) {
    ctx.save();
    ctx.fillStyle = br.hp > 1 ? '#ffffff' : br.color;
    ctx.shadowColor = br.color; ctx.shadowBlur = br.hp > 1 ? 10 : 6;
    ctx.beginPath(); ctx.roundRect(br.x, br.y, br.w, br.h, 6); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = br.hp > 1 ? br.color : 'rgba(255,255,255,0.35)';
    ctx.lineWidth = br.hp > 1 ? 3 : 1.2;
    ctx.stroke();
    ctx.restore();
  }
  for (const p of s.powerups) {
    ctx.save();
    ctx.fillStyle = p.kind === 'wide' ? '#35e0ff' : (p.kind === 'multi' ? '#ffd93d' : '#ff5d8f');
    ctx.beginPath(); ctx.arc(p.x, p.y, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#18102a'; ctx.font = '900 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(p.kind === 'wide' ? '↔' : (p.kind === 'multi' ? '×2' : '♥'), p.x, p.y + 5);
    ctx.restore();
  }
  const pg = ctx.createLinearGradient(s.paddle.x, 0, s.paddle.x + s.paddle.w, 0);
  pg.addColorStop(0, '#35e0ff'); pg.addColorStop(0.5, '#f2c96b'); pg.addColorStop(1, '#c084fc');
  ctx.fillStyle = pg;
  ctx.beginPath(); ctx.roundRect(s.paddle.x, s.paddle.y, s.paddle.w, s.paddle.h, 7); ctx.fill();

  for (const b of s.balls) {
    ctx.save();
    ctx.shadowColor = '#fff2c2'; ctx.shadowBlur = 12;
    ctx.fillStyle = '#fff9df';
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  for (const pt of s.particles) {
    ctx.globalAlpha = Math.max(0, pt.life * 2);
    ctx.fillStyle = pt.color;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  if (s.over) {
    ctx.fillStyle = 'rgba(14,9,28,0.72)'; ctx.fillRect(0, 0, 600, 430);
    ctx.fillStyle = '#ffe59c'; ctx.font = '900 34px Cairo, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('انتهت اللعبة!', 300, 195);
    ctx.fillStyle = '#fff'; ctx.font = '700 20px Cairo, sans-serif';
    ctx.fillText(`النقاط: ${s.score} · المستوى: ${s.level}`, 300, 236);
  }
  breakerRaf = requestAnimationFrame(breakerLoop);
}
document.addEventListener('keydown', e => {
  if (typeof view === 'undefined' || view !== 'breaker' || !breakerState || modalType) return;
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); breakerState.keys.left = true; }
  if (e.code === 'ArrowRight' || e.code === 'KeyD') { e.preventDefault(); breakerState.keys.right = true; }
  if (e.code === 'Space') { e.preventDefault(); breakerLaunch(); }
});
document.addEventListener('keyup', e => {
  if (!breakerState) return;
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') breakerState.keys.left = false;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') breakerState.keys.right = false;
});
