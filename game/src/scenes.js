// Three original, procedurally illustrated scenes. Each scene is drawn twice:
// once plain (left) and once with its `altered` difference ids applied (right).
// Scene space is always 580 x 460; the caller translates/scales the context.
const W = 580, H = 460;
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function circ(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, 7); if (fill) { c.fillStyle = fill; c.fill(); } }
function ell(c, x, y, rx, ry, fill) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fillStyle = fill; c.fill(); }
function poly(c, pts, fill) { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = fill; c.fill(); }
function line(c, x1, y1, x2, y2, col, w = 3) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); }
function txt(c, s, x, y, size, col, align = 'center', weight = 'bold') {
  c.fillStyle = col; c.font = `${weight} ${size}px Georgia, serif`; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
}
// Deterministic scatter so both panels get identical decoration.
function scatter(n, seed) { const out = []; let s = seed; for (let i = 0; i < n; i++) { s = (s * 1103515245 + 12345) % 2147483648; const a = s / 2147483648; s = (s * 1103515245 + 12345) % 2147483648; out.push([a, s / 2147483648]); } return out; }
function cloud(c, x, y, s, col = 'rgba(255,255,255,.92)') { ell(c, x, y, 42 * s, 17 * s, col); ell(c, x - 28 * s, y + 5 * s, 28 * s, 13 * s, col); ell(c, x + 30 * s, y + 5 * s, 30 * s, 14 * s, col); }
function gull(c, x, y, s = 1) { c.beginPath(); c.arc(x - 11 * s, y, 11 * s, Math.PI * 1.15, Math.PI * 1.95); c.arc(x + 11 * s, y, 11 * s, Math.PI * 1.05, Math.PI * 1.85); c.strokeStyle = '#33506b'; c.lineWidth = 2.6 * s; c.lineCap = 'round'; c.stroke(); }
function flower(c, x, y, petal, s = 1) {
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; circ(c, x + Math.cos(a) * 6 * s, y + Math.sin(a) * 6 * s, 5 * s, petal); }
  circ(c, x, y, 4 * s, '#ffd94d');
}

/* ---------------- Level 1: Harbour at Dawn ---------------- */
function drawHarbour(c, alt) {
  const sky = c.createLinearGradient(0, 0, 0, 300); sky.addColorStop(0, '#8ec9e8'); sky.addColorStop(.65, '#cdeaf2'); sky.addColorStop(1, '#ffe3b3');
  c.fillStyle = sky; c.fillRect(0, 0, W, H);
  // sun (difference: colour + size)
  const sunCol = alt.has('sun') ? '#ff8fab' : '#ffcf4d', sunR = alt.has('sun') ? 24 : 32;
  c.save(); c.strokeStyle = 'rgba(255,190,60,.55)'; c.lineWidth = 5;
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + .4; line(c, 78 + Math.cos(a) * (sunR + 6), 72 + Math.sin(a) * (sunR + 6), 78 + Math.cos(a) * (sunR + 18), 72 + Math.sin(a) * (sunR + 18), 'rgba(255,190,60,.6)', 5); }
  c.restore(); circ(c, 78, 72, sunR, sunCol); circ(c, 78, 72, sunR - 9, alt.has('sun') ? '#ffb3c6' : '#ffe08a');
  cloud(c, 215, 58, .9); cloud(c, 385, 42, .7); cloud(c, 505, 82, .55);
  gull(c, 175, 112, .8); if (!alt.has('gull')) gull(c, 215, 88, 1); gull(c, 262, 118, .7); gull(c, 330, 76, .6);
  // distant headland
  poly(c, [[0, 252], [90, 205], [190, 238], [270, 252], [270, 300], [0, 300]], '#7fae8e');
  poly(c, [[0, 262], [120, 228], [240, 258], [240, 300], [0, 300]], '#679c7c');
  // sea
  const sea = c.createLinearGradient(0, 268, 0, 460); sea.addColorStop(0, '#3d9db8'); sea.addColorStop(1, '#1d6f8e');
  c.fillStyle = sea; c.fillRect(0, 268, W, 192);
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2.4;
  for (const [a, b] of scatter(46, 1234)) { const x = a * 560 + 8, y = 282 + b * 150; c.beginPath(); c.arc(x, y, 9, Math.PI * 1.1, Math.PI * 1.7); c.stroke(); }
  for (const [a, b] of scatter(30, 777)) circ(c, a * 560 + 10, 285 + b * 145, 2, 'rgba(255,255,240,.75)');
  // lighthouse on rocks (difference: stripe colour)
  poly(c, [[438, 292], [478, 252], [528, 258], [556, 292], [548, 316], [448, 316]], '#6b7a86');
  poly(c, [[452, 300], [500, 268], [540, 300]], '#82939f');
  const stripe = alt.has('lighthouse') ? '#15917b' : '#d64541';
  poly(c, [[478, 258], [484, 128], [506, 128], [512, 258]], '#f7f3e8');
  c.save(); c.beginPath(); c.moveTo(478, 258); c.lineTo(484, 128); c.lineTo(506, 128); c.lineTo(512, 258); c.closePath(); c.clip();
  c.fillStyle = stripe; c.fillRect(474, 150, 44, 26); c.fillRect(474, 202, 44, 26); c.restore();
  rr(c, 480, 108, 30, 22, 3); c.fillStyle = '#2e4053'; c.fill(); circ(c, 495, 119, 8, '#ffe98a');
  poly(c, [[476, 108], [495, 88], [514, 108]], '#2e4053');
  rr(c, 489, 228, 12, 20, 5); c.fillStyle = '#5a3d2b'; c.fill();
  c.fillStyle = '#e8d9ae'; c.fillRect(0, 266, 262, 16); // sandy shore under the cottages
  // cottages left (difference: one window lit)
  const cottage = (x, y, wall, roof) => {
    c.fillStyle = wall; c.fillRect(x, y, 74, 56); poly(c, [[x - 6, y], [x + 37, y - 30], [x + 80, y]], roof);
    c.fillStyle = '#8a5a3b'; c.fillRect(x + 30, y + 24, 15, 32);
    rr(c, x + 8, y + 12, 15, 15, 2); c.fillStyle = '#bfe6f2'; c.fill(); rr(c, x + 52, y + 12, 15, 15, 2); c.fillStyle = '#bfe6f2'; c.fill();
  };
  cottage(28, 216, '#fdf3d8', '#c65b4e'); cottage(112, 226, '#e8f2e4', '#5d8a66');
  if (alt.has('window')) { rr(c, 120, 238, 15, 15, 2); c.fillStyle = '#ffd94d'; c.fill(); c.strokeStyle = '#b8860b'; c.lineWidth = 2; c.stroke(); }
  // quay
  c.fillStyle = '#9a7b5f'; c.fillRect(0, 398, 330, 62);
  c.strokeStyle = 'rgba(70,45,25,.35)'; c.lineWidth = 2;
  for (let x = 0; x < 330; x += 42) line(c, x, 398, x, 460, 'rgba(70,45,25,.3)', 2);
  line(c, 0, 398, 330, 398, '#6e5138', 5);
  // crates + starfish (difference: starfish appears)
  const crate = (x, y) => { c.fillStyle = '#c99a63'; c.fillRect(x, y, 40, 34); c.strokeStyle = '#8a6238'; c.lineWidth = 3; c.strokeRect(x, y, 40, 34); line(c, x, y, x + 40, y + 34, '#8a6238', 2); line(c, x + 40, y, x, y + 34, '#8a6238', 2); };
  crate(52, 362); crate(96, 362); crate(74, 330);
  if (alt.has('starfish')) { c.save(); c.translate(150, 386); c.fillStyle = '#ff8c42'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 7 : 16; i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.restore(); }
  // barrels + lamp
  for (const x of [190, 222]) { rr(c, x, 360, 28, 38, 7); c.fillStyle = '#7d5a3a'; c.fill(); line(c, x, 372, x + 28, 372, '#543d26', 4); line(c, x, 388, x + 28, 388, '#543d26', 4); }
  line(c, 300, 398, 300, 322, '#2e4053', 5); circ(c, 300, 314, 10, '#ffe98a'); c.strokeStyle = '#2e4053'; c.lineWidth = 3; c.beginPath(); c.arc(300, 314, 10, 0, 7); c.stroke();
  // big boat (difference: sail colour)
  line(c, 318, 352, 318, 218, '#5a3d2b', 5);
  poly(c, [[324, 226], [324, 330], [386, 330]], alt.has('sail') ? '#ff8c42' : '#ffffff');
  poly(c, [[312, 238], [312, 330], [262, 330]], '#ffe9c9');
  poly(c, [[248, 338], [402, 338], [378, 372], [272, 372]], '#a94438');
  c.fillStyle = '#7c2d24'; c.fillRect(248, 338, 154, 9);
  for (const x of [292, 322, 352]) circ(c, x, 356, 6, '#ffe98a');
  // small boat + pennant (difference: pennant colour)
  line(c, 412, 372, 412, 292, '#5a3d2b', 4);
  poly(c, [[417, 300], [417, 360], [456, 360]], '#d9eef7');
  poly(c, [[412, 292], [412, 308], [438, 300]], alt.has('pennant') ? '#7b5ea7' : '#d64541');
  poly(c, [[382, 366], [468, 366], [450, 390], [398, 390]], '#2e7d6b');
  // buoy (difference: colour)
  circ(c, 520, 388, 17, alt.has('buoy') ? '#ffd94d' : '#e63946');
  c.fillStyle = '#ffffff'; c.fillRect(504, 382, 32, 9); circ(c, 520, 366, 6, '#2e4053'); line(c, 520, 388, 520, 368, '#2e4053', 3);
  ell(c, 520, 410, 30, 6, 'rgba(255,255,255,.35)'); ell(c, 325, 382, 86, 7, 'rgba(255,255,255,.28)');
  txt(c, '⚓', 325, 356, 15, '#ffffff');
}

/* ---------------- Level 2: Market Lane ---------------- */
function drawMarket(c, alt) {
  const sky = c.createLinearGradient(0, 0, 0, 240); sky.addColorStop(0, '#a8d8f0'); sky.addColorStop(1, '#fdf0d5');
  c.fillStyle = sky; c.fillRect(0, 0, W, H);
  // buildings
  const bld = (x, w, h, col, roof) => { c.fillStyle = col; c.fillRect(x, 250 - h, w, h); poly(c, [[x - 5, 250 - h], [x + w / 2, 250 - h - 34], [x + w + 5, 250 - h]], roof);
    for (let r = 0; r < 2; r++) for (let i = 0; i < Math.floor(w / 34); i++) { rr(c, x + 10 + i * 34, 262 - h + r * 44, 18, 24, 3); c.fillStyle = '#cfeaf5'; c.fill(); c.strokeStyle = 'rgba(90,60,40,.5)'; c.lineWidth = 2; c.stroke(); } };
  bld(6, 120, 150, '#f6d8a8', '#b5563c'); bld(140, 110, 182, '#f3c6c6', '#8a5a7d'); bld(356, 104, 166, '#cfe3c0', '#5d8a66'); bld(472, 102, 140, '#f9e7b2', '#c98a3d');
  circ(c, 308, 52, 26, '#ffcf4d'); cloud(c, 92, 44, .65); cloud(c, 500, 40, .6);
  // bunting (difference: one flag changes colour)
  const bunt = (x1, y1, x2, y2, n, seed) => { c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 34, x2, y2); c.strokeStyle = '#6b4a2f'; c.lineWidth = 2.4; c.stroke();
    const cols = ['#e63946', '#ffd94d', '#2a9d8f', '#ff8c42', '#7b5ea7'];
    for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * 17;
      let col = cols[(i + seed) % cols.length]; if (alt.has('bunting') && seed === 0 && i === 3) col = '#111111';
      poly(c, [[x - 10, y], [x + 10, y], [x, y + 20]], col); } };
  bunt(20, 96, 290, 78, 9, 0); bunt(290, 78, 562, 96, 9, 2);
  // cobbles
  c.fillStyle = '#cbb59a'; c.fillRect(0, 372, W, 88);
  for (const [a, b] of scatter(70, 4242)) ell(c, a * 570 + 5, 380 + b * 72, 17, 7, b > .5 ? '#bda586' : '#d8c3a5');
  // stall helper
  const stall = (x, awnA, awnB, sign) => {
    c.fillStyle = '#8a5a3b'; c.fillRect(x, 252, 176, 118); c.fillStyle = '#a06a42'; c.fillRect(x, 252, 176, 16);
    line(c, x + 8, 370, x + 8, 168, '#6b4a2f', 7); line(c, x + 168, 370, x + 168, 168, '#6b4a2f', 7);
    for (let i = 0; i < 8; i++) poly(c, [[x - 8 + i * 24, 176], [x + 16 + i * 24, 176], [x + 8 + i * 24, 132], [x - 16 + i * 24, 132]], i % 2 ? awnA : awnB);
    for (let i = 0; i < 8; i++) circ(c, x + 4 + i * 24, 178, 11, i % 2 ? awnA : awnB);
    if (sign) { rr(c, x + 38, 196, 100, 34, 6); c.fillStyle = '#fff8e7'; c.fill(); c.strokeStyle = '#8a5a3b'; c.lineWidth = 3; c.stroke(); txt(c, sign, x + 88, 214, 21, '#7c3f21'); }
  };
  stall(26, alt.has('awning') ? '#2a6fbb' : '#d64541', '#ffffff', null);
  stall(376, '#2a9d8f', '#ffffff', alt.has('sign') ? 'BREAD' : 'FRESH');
  // fruit piles on left stall (difference: apple colour)
  const pile = (x, y, col, leaf = '#3e8914') => { for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) { circ(c, x + i * 24 + r * 12, y - r * 19, 12, col); circ(c, x + i * 24 + r * 12 - 4, y - r * 19 - 4, 3.5, 'rgba(255,255,255,.65)'); } ell(c, x + 36, y - 52, 8, 4, leaf); };
  pile(48, 322, alt.has('apples') ? '#7bc950' : '#e63946');
  pile(132, 322, '#ff9f1c');
  c.fillStyle = '#b07a45'; c.fillRect(40, 330, 150, 12);
  // bread + jars on right stall (difference: one jar fewer)
  for (let i = 0; i < 3; i++) { ell(c, 404 + i * 34, 318, 17, 11, '#e0a458'); line(c, 396 + i * 34, 312, 404 + i * 34, 318, '#b97e35', 2.5); line(c, 406 + i * 34, 312, 414 + i * 34, 318, '#b97e35', 2.5); }
  const jars = alt.has('jars') ? 3 : 4, jarCols = ['#e63946', '#ff9f1c', '#7b5ea7', '#2a9d8f'];
  for (let i = 0; i < jars; i++) { rr(c, 492 + i * 15, 268, 13, 24, 4); c.fillStyle = jarCols[i]; c.fill(); c.fillStyle = '#6b4a2f'; c.fillRect(492 + i * 15, 264, 13, 6); }
  c.fillStyle = '#8a5a3b'; c.fillRect(486, 292, 64, 7);
  pile(398, 356, '#9b5de5'); pile(482, 356, '#ffd60a');
  // centre lanterns (difference: middle lantern missing)
  line(c, 238, 150, 342, 150, '#6b4a2f', 3);
  const lantern = (x, col) => { line(c, x, 150, x, 164, '#6b4a2f', 2.5); ell(c, x, 184, 16, 21, col); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 2; for (const dx of [-9, 0, 9]) { c.beginPath(); c.ellipse(x, 184, Math.abs(dx) + 3, 21, 0, 0, 7); c.stroke(); } circ(c, x, 184, 5, 'rgba(255,240,180,.9)'); };
  lantern(252, '#e63946'); if (!alt.has('lantern')) lantern(290, '#ffd94d'); lantern(328, '#2a9d8f');
  // centre table: flowers (difference: sunflower head colour)
  c.fillStyle = '#8a5a3b'; c.fillRect(238, 330, 104, 12); line(c, 250, 342, 250, 392, '#6b4a2f', 6); line(c, 330, 342, 330, 392, '#6b4a2f', 6);
  for (const [x, col] of [[262, '#ff8fab'], [290, '#c77dff'], [318, '#ff8c42']]) { poly(c, [[x - 13, 330], [x + 13, 330], [x + 9, 302], [x - 9, 302]], '#b5563c'); flower(c, x - 6, 292, col, 1.1); flower(c, x + 7, 284, col, .95); line(c, x, 302, x, 292, '#3e8914', 3); }
  line(c, 290, 330, 290, 252, '#3e8914', 5);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ell(c, 290 + Math.cos(a) * 17, 238 + Math.sin(a) * 17, 9, 5, alt.has('sunflower') ? '#ff8fab' : '#ffd60a'); }
  circ(c, 290, 238, 13, '#7c4a21');
  // bicycle + cat (difference: cat colour)
  c.strokeStyle = '#33506b'; c.lineWidth = 4;
  for (const x of [70, 138]) { c.beginPath(); c.arc(x, 416, 24, 0, 7); c.stroke(); }
  line(c, 70, 416, 104, 380, '#33506b', 4); line(c, 104, 380, 138, 416, '#33506b', 4); line(c, 70, 416, 112, 416, '#33506b', 4); line(c, 104, 380, 98, 366, '#33506b', 4); line(c, 138, 416, 130, 372, '#33506b', 4); line(c, 118, 372, 144, 372, '#33506b', 4);
  rr(c, 84, 356, 34, 10, 5); c.fillStyle = '#7c4a21'; c.fill();
  const cat = alt.has('cat') ? '#e07a2f' : '#2b2b33';
  ell(c, 500, 402, 30, 20, cat); circ(c, 530, 384, 16, cat);
  poly(c, [[518, 374], [520, 358], [530, 370]], cat); poly(c, [[532, 370], [542, 358], [544, 376]], cat);
  c.beginPath(); c.arc(472, 398, 20, Math.PI * .6, Math.PI * 1.5); c.strokeStyle = cat; c.lineWidth = 8; c.stroke();
  circ(c, 525, 382, 2.6, '#ffd94d'); circ(c, 536, 382, 2.6, '#ffd94d');
  line(c, 492, 420, 492, 430, cat, 7); line(c, 514, 420, 514, 430, cat, 7);
  txt(c, 'MARKET LANE', 290, 356, 15, '#7c3f21');
}

/* ---------------- Level 3: Garden Tea Party ---------------- */
function drawGarden(c, alt) {
  const sky = c.createLinearGradient(0, 0, 0, 260); sky.addColorStop(0, '#9fd8ef'); sky.addColorStop(1, '#eaf7d8');
  c.fillStyle = sky; c.fillRect(0, 0, W, H);
  circ(c, 520, 54, 27, '#ffcf4d'); circ(c, 520, 54, 19, '#ffe08a'); cloud(c, 300, 48, .7); cloud(c, 440, 84, .5);
  // fence
  c.fillStyle = '#f3e9d2'; for (let x = 8; x < W; x += 34) { c.fillRect(x, 196, 20, 92); poly(c, [[x, 196], [x + 10, 182], [x + 20, 196]], '#f3e9d2'); }
  c.fillStyle = '#e2d2ae'; c.fillRect(0, 222, W, 10); c.fillRect(0, 258, W, 10);
  // lawn
  const lawn = c.createLinearGradient(0, 286, 0, 460); lawn.addColorStop(0, '#7ec850'); lawn.addColorStop(1, '#4e9b3a');
  c.fillStyle = lawn; c.fillRect(0, 286, W, 174);
  for (const [a, b] of scatter(90, 999)) line(c, a * 570 + 4, 300 + b * 150, a * 570 + 1, 292 + b * 150, 'rgba(30,100,40,.5)', 2);
  // stepping-stone path
  for (let i = 0; i < 5; i++) ell(c, 268 + (i % 2 ? 14 : -10), 318 + i * 32, 30 - i * 2, 11, '#d9d2c0');
  // big apple tree (difference: apple colour)
  poly(c, [[104, 330], [118, 210], [136, 210], [150, 330]], '#7c4a21');
  line(c, 126, 238, 76, 188, '#7c4a21', 11); line(c, 128, 228, 182, 180, '#7c4a21', 10);
  for (const [x, y, r] of [[126, 128, 74], [70, 162, 48], [186, 158, 50], [126, 82, 46]]) circ(c, x, y, r, '#3e8914');
  for (const [x, y, r] of [[100, 108, 44], [158, 122, 42], [126, 70, 34]]) circ(c, x, y, r, '#57a639');
  const appleCol = alt.has('apples') ? '#9b5de5' : '#e63946';
  for (const [x, y] of [[76, 128], [118, 92], [162, 116], [92, 176], [148, 172], [126, 140], [188, 152], [58, 168]]) { circ(c, x, y, 9, appleCol); circ(c, x - 3, y - 3, 3, 'rgba(255,255,255,.7)'); }
  // swing from branch
  line(c, 182, 196, 182, 262, '#8a6238', 3); line(c, 214, 190, 214, 262, '#8a6238', 3);
  c.fillStyle = '#a06a42'; c.fillRect(172, 262, 52, 9);
  // mushrooms (difference: one fewer)
  const mush = (x, y, s) => { c.fillStyle = '#fff3d6'; c.fillRect(x - 5 * s, y, 10 * s, 16 * s); c.beginPath(); c.arc(x, y, 15 * s, Math.PI, 0); c.fillStyle = '#d64541'; c.fill(); circ(c, x - 6 * s, y - 7 * s, 3 * s, '#fff'); circ(c, x + 6 * s, y - 5 * s, 2.4 * s, '#fff'); };
  mush(52, 352, 1); mush(88, 368, .75); if (!alt.has('mushroom')) mush(70, 392, .9);
  // watering can (difference: colour)
  const can = alt.has('can') ? '#ff8fab' : '#ffd60a';
  rr(c, 188, 372, 48, 34, 7); c.fillStyle = can; c.fill();
  poly(c, [[188, 382], [158, 362], [166, 352], [192, 370]], can); circ(c, 160, 358, 9, '#8a8a8a');
  c.beginPath(); c.arc(212, 372, 20, Math.PI, 0); c.strokeStyle = can; c.lineWidth = 7; c.stroke();
  for (const [x, y] of [[146, 378], [154, 392], [140, 396]]) circ(c, x, y, 3, '#7ec8e3');
  // tea table (difference: teapot colour)
  ell(c, 392, 338, 86, 20, '#ffffff'); c.fillStyle = '#f1e4ec'; c.fillRect(312, 338, 160, 34);
  for (let i = 0; i < 8; i++) circ(c, 322 + i * 20, 372, 10, '#f1e4ec');
  line(c, 340, 372, 332, 420, '#8a5a3b', 7); line(c, 444, 372, 452, 420, '#8a5a3b', 7);
  const pot = alt.has('teapot') ? '#15917b' : '#d64541';
  ell(c, 390, 312, 30, 23, pot); circ(c, 390, 290, 8, pot); circ(c, 390, 283, 5, '#ffd94d');
  poly(c, [[362, 306], [336, 292], [340, 282], [366, 296]], pot);
  c.beginPath(); c.arc(424, 310, 15, -1.2, 1.2); c.strokeStyle = pot; c.lineWidth = 7; c.stroke();
  for (const x of [338, 442]) { rr(c, x, 316, 24, 15, 4); c.fillStyle = '#ffffff'; c.fill(); c.strokeStyle = '#c9a0b4'; c.lineWidth = 2; c.stroke(); ell(c, x + 12, 318, 10, 3.5, '#b07a45'); }
  // cake stand
  line(c, 392, 338, 392, 352, '#b08d57', 5); ell(c, 392, 354, 30, 6, '#e8dcc0');
  // chairs
  for (const x of [292, 478]) { c.fillStyle = '#7fb069'; c.fillRect(x, 330, 34, 10); c.fillRect(x + (x < 400 ? 0 : 26), 286, 8, 48); line(c, x + 4, 340, x + 4, 392, '#5d8a4a', 6); line(c, x + 30, 340, x + 30, 392, '#5d8a4a', 6); }
  // birdhouse (difference: bird missing)
  line(c, 430, 286, 430, 196, '#7c4a21', 8);
  c.fillStyle = '#4ea8a0'; c.fillRect(404, 140, 52, 58); poly(c, [[398, 142], [430, 112], [462, 142]], '#c65b4e');
  circ(c, 430, 164, 11, '#2e4053'); line(c, 418, 184, 442, 184, '#7c4a21', 5);
  if (!alt.has('bird')) { ell(c, 430, 176, 10, 8, '#ff9f1c'); circ(c, 439, 168, 6.5, '#ffb703'); poly(c, [[445, 168], [454, 171], [445, 174]], '#e07a2f'); circ(c, 440, 167, 1.8, '#222'); }
  // sunflowers (difference: one head missing)
  const sunf = (x, hgt, head = true) => { line(c, x, 400, x, 400 - hgt, '#3e8914', 5); ell(c, x - 13, 400 - hgt / 2, 14, 6, '#57a639'); if (!head) return;
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ell(c, x + Math.cos(a) * 16, 400 - hgt + Math.sin(a) * 16, 9, 5, '#ffd60a'); } circ(c, x, 400 - hgt, 12, '#7c4a21'); };
  sunf(516, 168); sunf(552, 132, !alt.has('sunflower')); sunf(484, 118);
  // butterfly (difference: wing colour)
  const wing = alt.has('butterfly') ? '#4361ee' : '#ff8c42';
  ell(c, 288, 104, 17, 11, wing); ell(c, 322, 104, 17, 11, wing); ell(c, 292, 122, 13, 9, wing); ell(c, 318, 122, 13, 9, wing);
  ell(c, 305, 112, 5, 17, '#333333'); circ(c, 305, 94, 6, '#333333');
  line(c, 302, 90, 290, 76, '#333', 2.4); line(c, 308, 90, 320, 76, '#333', 2.4);
  circ(c, 288, 102, 4, '#fff3d6'); circ(c, 322, 102, 4, '#fff3d6');
  // flower beds
  for (const [a, b] of scatter(38, 31337)) { const x = 20 + a * 540, y = 414 + b * 36; if (x > 400 && y > 398) continue; flower(c, x, y, ['#ff8fab', '#c77dff', '#ffd60a', '#ffffff'][Math.floor(a * 40) % 4], .85); }
  // pond + frog (difference: frog missing)
  ell(c, 492, 424, 82, 30, '#5db9d6'); ell(c, 492, 420, 70, 23, '#8fd3e8');
  ell(c, 452, 420, 22, 9, '#57a639'); ell(c, 528, 432, 18, 8, '#3e8914');
  flower(c, 452, 414, '#ff8fab', .8);
  if (!alt.has('frog')) { ell(c, 492, 416, 17, 12, '#57cc5e'); circ(c, 483, 404, 6, '#57cc5e'); circ(c, 501, 404, 6, '#57cc5e'); circ(c, 483, 404, 2.6, '#17301b'); circ(c, 501, 404, 2.6, '#17301b'); c.beginPath(); c.arc(492, 416, 8, .3, Math.PI - .3); c.strokeStyle = '#2d6a33'; c.lineWidth = 2.4; c.stroke(); }
  // beehive hanging
  line(c, 238, 150, 238, 176, '#8a6238', 3);
  for (let i = 0; i < 4; i++) ell(c, 238, 188 + i * 13, 22 - Math.abs(i - 1.5) * 4, 10, i % 2 ? '#e8b84b' : '#f4cd6b');
  circ(c, 238, 216, 5, '#7c4a21');
  for (const [x, y] of [[268, 196], [212, 222], [262, 232]]) { ell(c, x, y, 7, 5, '#ffd60a'); line(c, x - 2, y - 5, x - 2, y + 5, '#333', 2.4); ell(c, x, y - 7, 6, 4, 'rgba(255,255,255,.8)'); }
}

export const LEVELS = [
  { id: 'harbour', name: 'Harbour at Dawn', sub: 'Boats, a lighthouse and one very smug seagull.', draw: drawHarbour,
    diffs: [
      { id: 'sun', x: 78, y: 72, r: 44, label: 'The sun turned pink and shrank' },
      { id: 'gull', x: 215, y: 88, r: 32, label: 'A seagull flew away' },
      { id: 'window', x: 127, y: 245, r: 28, label: 'A cottage window lit up' },
      { id: 'lighthouse', x: 495, y: 176, r: 40, label: 'The lighthouse stripes changed colour' },
      { id: 'sail', x: 350, y: 282, r: 48, label: 'The big sail turned orange' },
      { id: 'pennant', x: 424, y: 300, r: 30, label: 'The pennant changed colour' },
      { id: 'starfish', x: 150, y: 386, r: 32, label: 'A starfish appeared on the quay' },
      { id: 'buoy', x: 520, y: 388, r: 34, label: 'The buoy changed colour' },
    ] },
  { id: 'market', name: 'Market Lane', sub: 'Fruit, lanterns and a cat who owns the street.', draw: drawMarket,
    diffs: [
      { id: 'bunting', x: 128, y: 108, r: 34, label: 'One bunting flag turned black' },
      { id: 'awning', x: 114, y: 154, r: 56, label: 'The fruit-stall awning changed colour' },
      { id: 'lantern', x: 290, y: 184, r: 34, label: 'The middle lantern vanished' },
      { id: 'sign', x: 464, y: 213, r: 50, label: 'The stall sign changed its word' },
      { id: 'sunflower', x: 290, y: 238, r: 38, label: 'The sunflower turned pink' },
      { id: 'jars', x: 520, y: 280, r: 38, label: 'A preserve jar went missing' },
      { id: 'apples', x: 84, y: 300, r: 46, label: 'The red apples turned green' },
      { id: 'cat', x: 508, y: 392, r: 42, label: 'The cat changed colour' },
    ] },
  { id: 'garden', name: 'Garden Tea Party', sub: 'Tea for two, and eight things quietly wrong.', draw: drawGarden,
    diffs: [
      { id: 'apples', x: 126, y: 128, r: 72, label: 'The tree apples turned purple' },
      { id: 'butterfly', x: 305, y: 110, r: 40, label: 'The butterfly changed colour' },
      { id: 'bird', x: 430, y: 168, r: 34, label: 'The bird left its house' },
      { id: 'sunflower', x: 552, y: 268, r: 38, label: 'A sunflower lost its head' },
      { id: 'teapot', x: 390, y: 308, r: 44, label: 'The teapot changed colour' },
      { id: 'mushroom', x: 70, y: 376, r: 38, label: 'A toadstool disappeared' },
      { id: 'can', x: 200, y: 384, r: 42, label: 'The watering can changed colour' },
      { id: 'frog', x: 492, y: 414, r: 36, label: 'The frog hopped away' },
    ] },
];
export const SCENE_W = W, SCENE_H = H;
