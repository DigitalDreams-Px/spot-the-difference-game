// Double Take — a spot-the-difference game in three illustrated scenes.
// Click either picture (or steer the crosshair with the keyboard) to mark a
// difference. Found differences are ringed on BOTH pictures; the counter in
// the header always shows how many remain.
import { LEVELS, SCENE_W, SCENE_H } from './scenes.js';
import { sfx, toggleMute, muted } from './audio.js';

const cv = document.getElementById('game'), ctx = cv.getContext('2d');
const statusEl = document.getElementById('status');
const W = 1280, H = 720;
const PANELS = [{ x: 36, y: 148 }, { x: 664, y: 148 }]; // each 580x460
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const S = {
  screen: 'title', level: 0, found: new Set(), score: 0, totalScore: 0,
  mistakes: 0, hintsLeft: 3, hintId: null, hintUntil: 0, streak: 0,
  startedAt: 0, elapsed: 0, paused: false, message: '', messageUntil: 0,
  marks: [], // {x,y,side,ok,until} click feedback
  cursor: { side: 0, x: 290, y: 230, visible: false },
  mouse: { x: -99, y: -99 }, magnifier: false, finished: [],
  best: JSON.parse(localStorage.getItem('double-take-best') || '{}'),
};
function say(t) { statusEl.textContent = t; }
function fmtTime(s) { return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`; }
function remaining() { return LEVELS[S.level].diffs.length - S.found.size; }

function startLevel(i, keepScore = true) {
  S.level = i; S.found = new Set(); S.mistakes = 0; S.hintsLeft = 3; S.hintId = null;
  S.streak = 0; S.elapsed = 0; S.startedAt = performance.now(); S.paused = false;
  S.marks = []; S.pauseTotal = 0; S.message = ''; S.messageUntil = 0; if (!keepScore) { S.score = 0; S.totalScore = 0; S.finished = []; }
  S.screen = 'play';
  say(`${LEVELS[i].name}. ${LEVELS[i].diffs.length} differences to find.`);
}
function completeLevel() {
  const timeBonus = Math.max(0, 300 - Math.floor(S.elapsed) * 2);
  S.score += timeBonus; S.totalScore += S.score;
  S.finished[S.level] = { score: S.score, time: S.elapsed, mistakes: S.mistakes };
  if (!S.best[S.level] || S.score > S.best[S.level]) { S.best[S.level] = S.score; localStorage.setItem('double-take-best', JSON.stringify(S.best)); }
  S.screen = S.level === LEVELS.length - 1 ? 'results' : 'complete';
  sfx.complete(); say(`Level complete. Score ${S.score}.`);
}
function failLevel() { S.screen = 'failed'; sfx.fail(); say('Too many wrong guesses. Try again.'); }

function guess(side, x, y) {
  if (S.screen !== 'play' || S.paused) return;
  const lvl = LEVELS[S.level];
  const hit = lvl.diffs.find(d => !S.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r);
  if (hit) {
    S.found.add(hit.id); S.streak++;
    const pts = 100 + (S.streak - 1) * 20; S.score += pts;
    S.marks.push({ x: hit.x, y: hit.y, ok: true, until: performance.now() + 900, pts });
    S.message = `Found! ${hit.label}  +${pts}`; S.messageUntil = performance.now() + 2600;
    if (S.hintId === hit.id) S.hintId = null;
    sfx.found(S.streak); say(`Found. ${remaining()} remaining.`);
    if (remaining() === 0) setTimeout(completeLevel, 650);
  } else {
    const already = lvl.diffs.some(d => S.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r);
    if (already) { S.message = 'Already found that one.'; S.messageUntil = performance.now() + 1400; return; }
    S.mistakes++; S.streak = 0; S.score = Math.max(0, S.score - 25);
    S.marks.push({ x, y, side, ok: false, until: performance.now() + 800 });
    S.message = `Not a difference.  −25   (${5 - S.mistakes} mistakes left)`;
    S.messageUntil = performance.now() + 2000; sfx.wrong();
    if (S.mistakes >= 5) setTimeout(failLevel, 500);
  }
}
function useHint() {
  if (S.screen !== 'play' || S.paused || S.hintsLeft <= 0) return;
  const left = LEVELS[S.level].diffs.filter(d => !S.found.has(d.id));
  if (!left.length) return;
  const d = left[Math.floor(Math.random() * left.length)];
  S.hintId = d.id; S.hintUntil = performance.now() + 2600; S.hintsLeft--;
  S.score = Math.max(0, S.score - 50); S.message = 'Hint: watch the pulsing ring.  −50';
  S.messageUntil = performance.now() + 2200; sfx.hint(); say('Hint shown.');
}

/* ---------------- drawing ---------------- */
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function text(s, x, y, size, col, align = 'center', weight = 'bold') {
  ctx.fillStyle = col; ctx.font = `${weight} ${size}px Georgia, serif`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}
const buttons = [];
function button(id, x, y, w, h, label, opts = {}) {
  buttons.push({ id, x, y, w, h });
  const hover = S.mouse.x >= x && S.mouse.x <= x + w && S.mouse.y >= y && S.mouse.y <= y + h;
  rr(x, y, w, h, 12); ctx.fillStyle = opts.primary ? (hover ? '#e8a13a' : '#d98e2b') : (hover ? '#3d5a73' : '#2e475e'); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5; ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, opts.size || 19, '#ffffff');
}
function backdrop() {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1d2b3a'); g.addColorStop(1, '#131e29');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,.045)';
  for (let i = 0; i < 26; i++) { ctx.beginPath(); ctx.arc((i * 173) % W, (i * 97) % H, 26 + (i % 4) * 14, 0, 7); ctx.fill(); }
}
function drawPanel(side, now) {
  const p = PANELS[side], lvl = LEVELS[S.level];
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  rr(p.x - 6, p.y - 6, SCENE_W + 12, SCENE_H + 12, 14); ctx.fillStyle = '#f7f1e1'; ctx.fill();
  ctx.restore();
  ctx.save(); rr(p.x, p.y, SCENE_W, SCENE_H, 8); ctx.clip(); ctx.translate(p.x, p.y);
  lvl.draw(ctx, side === 1 ? new Set(lvl.diffs.map(d => d.id)) : new Set());
  // found rings on both pictures
  for (const d of lvl.diffs) if (S.found.has(d.id)) {
    ctx.beginPath(); ctx.arc(d.x, d.y, Math.min(d.r, 46), 0, 7);
    ctx.strokeStyle = '#e63946'; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, Math.min(d.r, 46) + 5, 0, 7);
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x + Math.min(d.r, 46) * .72, d.y - Math.min(d.r, 46) * .72, 13, 0, 7);
    ctx.fillStyle = '#2a9d5c'; ctx.fill(); text('✓', d.x + Math.min(d.r, 46) * .72, d.y - Math.min(d.r, 46) * .72 + 1, 16, '#fff');
  }
  // hint pulse
  if (S.hintId && now < S.hintUntil) {
    const d = lvl.diffs.find(v => v.id === S.hintId), pr = 30 + Math.sin(now / 160) * 10;
    ctx.beginPath(); ctx.arc(d.x, d.y, pr, 0, 7); ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 5; ctx.setLineDash([10, 8]); ctx.stroke(); ctx.setLineDash([]);
  }
  // click feedback
  for (const m of S.marks) if (now < m.until && (m.ok || m.side === side)) {
    if (m.ok) text(`+${m.pts}`, m.x, m.y - 52 - (m.until - now) / 30, 26, '#1d7a44');
    else { ctx.strokeStyle = '#e63946'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(m.x - 15, m.y - 15); ctx.lineTo(m.x + 15, m.y + 15); ctx.moveTo(m.x + 15, m.y - 15); ctx.lineTo(m.x - 15, m.y + 15); ctx.stroke(); }
  }
  // keyboard crosshair
  if (S.cursor.visible && S.cursor.side === side && S.screen === 'play') {
    const { x, y } = S.cursor;
    ctx.strokeStyle = '#17324a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, 22, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 22, 0, 7); ctx.stroke();
    for (const [dx, dy] of [[0, -30], [0, 30], [-30, 0], [30, 0]]) { ctx.beginPath(); ctx.moveTo(x + dx * .75, y + dy * .75); ctx.lineTo(x + dx, y + dy); ctx.stroke(); }
  }
  ctx.restore();
  text(side === 0 ? 'ORIGINAL' : 'SPOT THE CHANGES', p.x + SCENE_W / 2, p.y + SCENE_H + 26, 15, '#9fb6c6');
}
function drawHud(now) {
  const lvl = LEVELS[S.level];
  text('Double Take', 40, 42, 34, '#f7f1e1', 'left');
  text(`Level ${S.level + 1} of ${LEVELS.length} — ${lvl.name}`, 40, 78, 20, '#c9d8e4', 'left', 'normal');
  // remaining counter: the heart of the game, big and unmissable
  rr(470, 18, 340, 76, 16); ctx.fillStyle = '#d98e2b'; ctx.fill();
  text(`${remaining()} TO FIND`, 640, 48, 36, '#ffffff');
  text(`${S.found.size} of ${lvl.diffs.length} found`, 640, 78, 17, '#fff3dd', 'center', 'normal');
  // found pips
  lvl.diffs.forEach((d, i) => { ctx.beginPath(); ctx.arc(540 + i * 29, 112, 10, 0, 7);
    ctx.fillStyle = S.found.has(d.id) ? '#2a9d5c' : 'rgba(255,255,255,.18)'; ctx.fill();
    if (S.found.has(d.id)) text('✓', 540 + i * 29, 113, 13, '#fff'); });
  text(`⏱ ${fmtTime(S.elapsed)}`, 900, 40, 24, '#f7f1e1', 'left');
  text(`Score ${S.score}`, 900, 74, 20, '#c9d8e4', 'left', 'normal');
  text('Mistakes ' + '✕'.repeat(S.mistakes) + '·'.repeat(5 - S.mistakes), 1060, 40, 19, S.mistakes >= 4 ? '#ff8a8a' : '#c9d8e4', 'left', 'normal');
  button('hint', 1052, 58, 188, 40, `💡 Hint (${S.hintsLeft})  H`, { size: 18 });
  button('pause', 40, 104, 104, 36, S.paused ? '▶ Resume' : '❚❚ Pause', { size: 16 });
  button('mute', 156, 104, 104, 36, muted ? '🔇 Sound' : '🔊 Sound', { size: 16 });
  button('menu', 1136, 104, 104, 36, '☰ Levels', { size: 16 });
  if (S.message && now < S.messageUntil) { rr(340, 640, 600, 42, 12); ctx.fillStyle = 'rgba(247,241,225,.96)'; ctx.fill(); text(S.message, 640, 662, 20, '#274058'); }
  else text('Click either picture  •  Arrows + Enter  •  H hint  •  Z magnifier  •  P pause', 640, 662, 17, '#7e97a9', 'center', 'normal');
  if (S.magnifier && S.screen === 'play') drawMagnifier();
  if (S.paused) overlay('Paused', 'The differences are waiting patiently.', [['resume', '▶  Resume (P)'], ['restart', '↺  Restart level'], ['menu2', '☰  Level select']]);
}
function drawMagnifier() {
  const side = PANELS.findIndex(p => S.mouse.x >= p.x && S.mouse.x <= p.x + SCENE_W && S.mouse.y >= p.y && S.mouse.y <= p.y + SCENE_H);
  if (side < 0) return;
  const p = PANELS[side], lx = S.mouse.x - p.x, ly = S.mouse.y - p.y, R = 92, zoom = 2.1;
  ctx.save(); ctx.beginPath(); ctx.arc(S.mouse.x, S.mouse.y, R, 0, 7); ctx.clip();
  ctx.translate(S.mouse.x, S.mouse.y); ctx.scale(zoom, zoom); ctx.translate(-lx, -ly);
  LEVELS[S.level].draw(ctx, side === 1 ? new Set(LEVELS[S.level].diffs.map(d => d.id)) : new Set());
  ctx.restore();
  ctx.beginPath(); ctx.arc(S.mouse.x, S.mouse.y, R, 0, 7); ctx.strokeStyle = '#d98e2b'; ctx.lineWidth = 6; ctx.stroke();
  ctx.beginPath(); ctx.arc(S.mouse.x, S.mouse.y, R + 4, 0, 7); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2; ctx.stroke();
}
function overlay(title, sub, btns, extra) {
  ctx.fillStyle = 'rgba(13,22,32,.72)'; ctx.fillRect(0, 0, W, H);
  rr(320, 130, 640, 470, 22); ctx.fillStyle = '#f7f1e1'; ctx.fill();
  text(title, 640, 212, 44, '#274058'); text(sub, 640, 254, 20, '#5a7186', 'center', 'normal');
  if (extra) extra();
  btns.forEach(([id, label], i) => button(id, 490, (extra ? 452 : 310) + i * 62, 300, 50, label, { primary: i === 0, size: 21 }));
}
function drawTitle() {
  text('🔍  Double Take', 640, 66, 58, '#f7f1e1');
  text('Two pictures. Eight sneaky changes. How sharp are your eyes?', 640, 116, 22, '#c9d8e4', 'center', 'normal');
  // live preview of level 1 behind the cards, with two rings already found
  const keepLevel = S.level, keepFound = S.found;
  S.level = 0; S.found = new Set(['sail', 'lighthouse']);
  ctx.save(); ctx.globalAlpha = .92; drawPanel(0, performance.now()); drawPanel(1, performance.now()); ctx.restore();
  S.level = keepLevel; S.found = keepFound;
  LEVELS.forEach((lvl, i) => {
    const x = 150 + i * 345;
    rr(x, 636, 320, 62, 14); ctx.fillStyle = 'rgba(247,241,225,.97)'; ctx.fill();
    text(`${i + 1}. ${lvl.name}`, x + 160, 656, 21, '#274058');
    text(S.best[i] ? `8 differences  •  best ${S.best[i]}` : '8 differences  •  not played yet', x + 160, 682, 16, '#5a7186', 'center', 'normal');
    buttons.push({ id: 'level' + i, x, y: 636, w: 320, h: 62 });
  });
  text('Click a scene to play  •  keys 1–3 also work', 640, 622, 17, '#9fb6c6', 'center', 'normal');
}
function draw(now) {
  buttons.length = 0; backdrop();
  if (S.screen === 'title') { drawTitle(); return; }
  if (S.screen === 'play' && !S.paused) S.elapsed = (now - S.startedAt) / 1000 - (S.pauseTotal || 0);
  drawPanel(0, now); drawPanel(1, now); drawHud(now);
  if (S.screen === 'complete') {
    const f = S.finished[S.level];
    overlay('🎉 Level complete!', `${LEVELS[S.level].name} — every difference found.`, [['next', `▶  Next: ${LEVELS[S.level + 1].name}`], ['menu2', '☰  Level select']],
      () => { text(`Score ${f.score}    Time ${fmtTime(f.time)}    Mistakes ${f.mistakes}`, 640, 300, 22, '#274058');
        LEVELS[S.level].diffs.forEach((d, i) => text('✓ ' + d.label, i < 4 ? 400 : 690, 332 + (i % 4) * 24, 15, '#5a7186', 'left', 'normal')); });
  } else if (S.screen === 'failed') {
    overlay('👀 Out of guesses', 'Five wrong clicks. The differences win this round…', [['retry', '↺  Try again'], ['menu2', '☰  Level select']]);
  } else if (S.screen === 'results') {
    overlay('🏆 Sharp eyes!', 'You finished all three scenes.', [['again', '↺  Play again'], ['menu2', '☰  Level select']],
      () => { S.finished.forEach((f, i) => { if (f) text(`${LEVELS[i].name}:  ${f.score} pts  •  ${fmtTime(f.time)}  •  ${f.mistakes} mistakes`, 640, 296 + i * 30, 20, '#274058', 'center', 'normal'); });
        text(`Total score ${S.totalScore}`, 640, 296 + S.finished.length * 30 + 8, 26, '#b5720f'); });
  }
}
function loop(now) { draw(now); requestAnimationFrame(loop); }

/* ---------------- input ---------------- */
function toGame(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
function act(id) {
  sfx.click();
  if (id.startsWith('level')) startLevel(+id.slice(5), false);
  else if (id === 'hint') useHint();
  else if (id === 'pause' || id === 'resume') togglePause();
  else if (id === 'mute') toggleMute();
  else if (id === 'menu' || id === 'menu2') { S.screen = 'title'; S.paused = false; }
  else if (id === 'next') startLevel(S.level + 1);
  else if (id === 'retry' || id === 'restart') startLevel(S.level);
  else if (id === 'again') startLevel(0, false);
}
function togglePause() {
  if (S.screen !== 'play') return;
  if (S.paused) { S.pauseTotal = (S.pauseTotal || 0) + (performance.now() - S.pausedAt) / 1000; S.paused = false; }
  else { S.paused = true; S.pausedAt = performance.now(); }
}
cv.addEventListener('pointermove', e => { S.mouse = toGame(e); });
cv.addEventListener('pointerdown', e => {
  const { x, y } = toGame(e); S.mouse = { x, y };
  const b = [...buttons].reverse().find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  if (b) { act(b.id); return; }
  if (S.screen !== 'play' || S.paused) return;
  const side = PANELS.findIndex(p => x >= p.x && x <= p.x + SCENE_W && y >= p.y && y <= p.y + SCENE_H);
  if (side >= 0) guess(side, x - PANELS[side].x, y - PANELS[side].y);
});
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (S.screen === 'title' && ['1', '2', '3'].includes(k)) { startLevel(+k - 1, false); return; }
  if (k === 'h') useHint();
  else if (k === 'p' || k === 'escape') togglePause();
  else if (k === 'm') toggleMute();
  else if (k === 'z') S.magnifier = !S.magnifier;
  else if (k === 'n' && S.screen === 'complete') startLevel(S.level + 1);
  else if (k === 'enter' && S.screen === 'complete') startLevel(S.level + 1);
  else if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'w', 'a', 's', 'd'].includes(k)) {
    e.preventDefault(); S.cursor.visible = true; const step = e.shiftKey ? 34 : 14;
    if (k === 'arrowleft' || k === 'a') S.cursor.x -= step;
    if (k === 'arrowright' || k === 'd') S.cursor.x += step;
    if (k === 'arrowup' || k === 'w') S.cursor.y -= step;
    if (k === 'arrowdown' || k === 's') S.cursor.y += step;
    if (S.cursor.x < 0) { S.cursor.side = 0; S.cursor.x = 0; }
    if (S.cursor.x > SCENE_W) { S.cursor.side = 1; S.cursor.x = SCENE_W; }
    S.cursor.y = Math.max(0, Math.min(SCENE_H, S.cursor.y));
  } else if ((k === 'enter' || k === ' ') && S.screen === 'play') { e.preventDefault(); guess(S.cursor.side, S.cursor.x, S.cursor.y); }
  else if (k === 'tab') { e.preventDefault(); S.cursor.visible = true; S.cursor.side = 1 - S.cursor.side; }
});
function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2), scale = Math.min(innerWidth / W, innerHeight / H);
  cv.width = W * dpr; cv.height = H * dpr;
  cv.style.width = W * scale + 'px'; cv.style.height = H * scale + 'px';
  cv.style.left = (innerWidth - W * scale) / 2 + 'px'; cv.style.top = (innerHeight - H * scale) / 2 + 'px';
  cv.style.position = 'fixed'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
addEventListener('resize', resize); resize();

/* Screenshot / demo states: real gameplay, pre-found rings, counter visible. */
if (shot === 'play' || shot === 'market' || shot === 'garden' || shot === 'title' || shot === 'end') {
  if (shot === 'title') S.screen = 'title';
  else if (shot === 'end') {
    S.finished = [{ score: 812, time: 96, mistakes: 1 }, { score: 764, time: 121, mistakes: 2 }, { score: 905, time: 88, mistakes: 0 }];
    S.totalScore = 2481; startLevel(2); S.found = new Set(LEVELS[2].diffs.map(d => d.id));
    S.finished = [{ score: 812, time: 96, mistakes: 1 }, { score: 764, time: 121, mistakes: 2 }, { score: 905, time: 88, mistakes: 0 }];
    S.totalScore = 2481; S.screen = 'results';
  } else {
    const lvl = shot === 'play' ? 0 : shot === 'market' ? 1 : 2;
    startLevel(lvl, false);
    const pre = shot === 'play' ? ['sun', 'sail', 'lighthouse'] : shot === 'market' ? ['awning', 'cat'] : ['apples', 'teapot', 'frog'];
    S.found = new Set(pre); S.score = pre.length * 110; S.elapsed = 74; S.startedAt = performance.now() - 74000;
    S.message = shot === 'play' ? 'Found! The big sail turned orange  +120' : '';
    S.messageUntil = performance.now() + 60000;
    S.cursor = { side: 1, x: 215, y: 88, visible: shot === 'play' };
    S.mouse = { x: 879, y: 236 };
  }
}
requestAnimationFrame(loop);
