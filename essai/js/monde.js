/* Cartes de l'essai : village (agrandi d'une sortie), forêt, salle de bal, maison.
   Chaque carte : grille de cases, sol pré-rendu, décors triés en profondeur, actions, portes, lumières. */
(function () {
  const F = window.F = window.F || {};
  const K = SkinKit, mk = K.mk, shade = K.shade, TS = 32;
  const T = F.T = { G: 0, PATH: 1, TREE: 2, WATER: 3, FLOW: 4, HEDGE: 5, GATE: 6, ROSE: 7, PAVE: 8, BLD: 9, BENCH: 10, FLOOR: 11, WALL: 12, FURN: 13, DOORI: 14, MARBLE: 15, BUSH: 16, ROCK: 17, STREAM: 18, BRIDGE: 19, FERN: 20 };
  F.SOLID = new Set([T.TREE, T.WATER, T.HEDGE, T.ROSE, T.BLD, T.BENCH, T.WALL, T.FURN, T.BUSH, T.ROCK, T.STREAM]);
  F.TS = TS;
  let seed = 4321;
  const rnd = F.rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const R = n => Math.floor(rnd() * n);
  const P = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const spr = F.spr = (w, h, fn) => { const c = mk(w, h), x = c.getContext('2d'); fn((a, b, ww, hh, col) => { x.fillStyle = col; x.fillRect(a, b, ww, hh); }, x); return c; };
  function newMap(id, w, h, t, nom) { return { id, nom, w, h, map: Array.from({ length: h }, () => new Array(w).fill(t)), acts: {}, warps: {}, statics: [], ground: null, dyn: null, lights: [], windows: [], smoke: [], spots: {}, indoor: false }; }
  const fill = (m, x0, y0, x1, y1, t) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) m.map[y][x] = t; };
  F.act = (m, x, y, fn, when) => { m.acts[x + ',' + y] = { fn, when }; };
  const act = F.act;

  /* ---------- Tuiles ---------- */
  function grass(g, X, Y, dark) { const b = dark ? '#4f9e4a' : '#6cbf5a'; P(g, X, Y, 32, 32, b); for (let i = 0; i < 14; i++) P(g, X + R(31), Y + R(29), 1, 3, rnd() < .5 ? shade(b, -.12) : shade(b, .14)); for (let i = 0; i < 3; i++) P(g, X + R(30), Y + R(31), 2, 1, shade(b, .1)); if (dark && rnd() < .25) { P(g, X + R(26), Y + R(26), 5, 3, '#3f8a45'); } }
  function pathT(g, m, X, Y, x, y, col) { const b = col || '#dccba2'; P(g, X, Y, 32, 32, b); for (let i = 0; i < 10; i++) P(g, X + R(31), Y + R(31), rnd() < .5 ? 2 : 1, 1, rnd() < .5 ? shade(b, -.1) : shade(b, .12));
    const pl = (xx, yy) => { const t = m.map[yy] && m.map[yy][xx]; return t === undefined || [T.PATH, T.GATE, T.PAVE, T.BENCH, T.WATER, T.BLD, T.BRIDGE].includes(t); }, e1 = shade(b, -.09), e2 = shade(b, -.18);
    if (!pl(x, y - 1)) { P(g, X, Y, 32, 2, e1); P(g, X, Y, 32, 1, e2); } if (!pl(x, y + 1)) { P(g, X, Y + 30, 32, 2, e1); P(g, X, Y + 31, 32, 1, e2); } if (!pl(x - 1, y)) { P(g, X, Y, 2, 32, e1); P(g, X, Y, 1, 32, e2); } if (!pl(x + 1, y)) { P(g, X + 30, Y, 2, 32, e1); P(g, X + 31, Y, 1, 32, e2); } }
  function paveT(g, X, Y, y) { P(g, X, Y, 32, 32, '#d3ccbf'); const o = (y % 2) * 8, l = '#a9a194'; P(g, X, Y + 15, 32, 1, l); P(g, X, Y + 31, 32, 1, l); for (let k = 0; k < 2; k++) { P(g, X + (o + k * 16) % 32, Y, 1, 15, l); P(g, X + (o + 8 + k * 16) % 32, Y + 16, 1, 15, l); } for (let i = 0; i < 4; i++) P(g, X + 1 + R(28), Y + 1 + R(28), 3, 1, '#e7e1d6'); }
  function flowers(g, X, Y, dark) { grass(g, X, Y, dark); const cols = ['#f6a5c0', '#fff3a8', '#ffffff', '#c9a3f0']; for (let i = 0; i < 4; i++) { const cx = X + 4 + R(24), cy = Y + 4 + R(22), c = cols[R(4)]; P(g, cx, cy + 2, 1, 3, '#3f8f47'); P(g, cx - 1, cy - 1, 3, 3, c); P(g, cx - 2, cy, 5, 1, c); P(g, cx, cy - 2, 1, 5, c); P(g, cx, cy, 1, 1, c === '#fff3a8' ? '#e07a3c' : '#f2c94c'); } }
  function hedge(g, X, Y) { P(g, X, Y, 32, 32, '#3c8a45'); P(g, X, Y, 32, 3, '#58ad5e'); P(g, X, Y + 29, 32, 3, '#2b6633'); for (let i = 0; i < 12; i++) P(g, X + R(29), Y + 3 + R(24), 3, 2, rnd() < .5 ? '#4fa056' : '#327a3a'); }
  function roseB(g, X, Y) { grass(g, X, Y); P(g, X + 4, Y + 8, 24, 22, '#3f8f47'); P(g, X + 2, Y + 12, 28, 14, '#3f8f47'); P(g, X + 6, Y + 6, 20, 3, '#58ad5e'); P(g, X + 4, Y + 29, 24, 2, '#2b6633'); [[7, 11], [17, 9], [11, 18], [21, 16], [6, 22], [19, 23]].forEach(([a, b]) => { P(g, X + a, Y + b, 4, 4, '#fffaf3'); P(g, X + a + 1, Y + b + 1, 2, 2, '#efd2da'); }); }
  function bush(g, X, Y, berries) { grass(g, X, Y, true); P(g, X + 3, Y + 9, 26, 20, '#2f7a3b'); P(g, X + 1, Y + 13, 30, 12, '#2f7a3b'); P(g, X + 6, Y + 6, 20, 5, '#3f9a4b'); for (let i = 0; i < 10; i++) P(g, X + 4 + R(22), Y + 9 + R(16), 3, 2, rnd() < .5 ? '#4fae55' : '#245c2e'); P(g, X + 3, Y + 28, 26, 3, 'rgba(10,30,10,.35)'); if (berries) for (let i = 0; i < 5; i++) P(g, X + 6 + R(20), Y + 11 + R(14), 2, 2, '#c0304a'); }
  function rock(g, X, Y) { grass(g, X, Y, true); P(g, X + 5, Y + 10, 22, 17, '#8d8a86'); P(g, X + 7, Y + 8, 17, 4, '#a8a49e'); P(g, X + 5, Y + 24, 22, 3, '#6b6864'); P(g, X + 9, Y + 12, 6, 2, '#c4c0ba'); P(g, X + 18, Y + 16, 5, 6, '#7a7773'); }
  function fern(g, X, Y) { grass(g, X, Y, true); for (let i = 0; i < 3; i++) { const cx = X + 6 + R(20), cy = Y + 8 + R(16); for (let k = 0; k < 6; k++) { P(g, cx - k, cy - k, 1, 1, '#2f7a3b'); P(g, cx + k, cy - k, 1, 1, '#2f7a3b'); } P(g, cx, cy - 6, 1, 7, '#245c2e'); } }
  function bench(g, X, Y) { P(g, X + 2, Y + 11, 28, 9, '#8a5a36'); P(g, X + 2, Y + 11, 28, 2, '#a8744b'); P(g, X + 4, Y + 20, 4, 7, '#5e3c22'); P(g, X + 24, Y + 20, 4, 7, '#5e3c22'); }
  function marble(g, X, Y, x, y) { const a = (x + y) % 2 ? '#efe6d8' : '#d9cbb6'; P(g, X, Y, 32, 32, a); P(g, X, Y, 32, 1, shade(a, .1)); for (let i = 0; i < 2; i++) P(g, X + R(28), Y + R(28), 5, 1, shade(a, -.06)); P(g, X + 31, Y, 1, 32, shade(a, -.12)); }
  function renderGround(m, fn) { m.ground = mk(m.w * TS, m.h * TS); const g = m.ground.getContext('2d'); for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) fn(g, m.map[y][x], x * TS, y * TS, x, y); return g; }

  const treeC = (dark, pine) => spr(32, 48, p => { p(6, 42, 20, 6, 'rgba(20,8,24,.25)'); p(12, 28, 8, 18, '#6b4a2e'); p(12, 28, 2, 18, '#553a24'); p(17, 30, 1, 12, '#8a6440');
    const base = dark ? '#2f7a3b' : '#3f9a4b', edge = dark ? '#1d4f27' : '#245c2e', sh1 = dark ? '#255f30' : '#2f7a3b', hi = dark ? '#4a9d4d' : '#61c463';
    for (let y = 0; y < 38; y++) for (let X = 0; X < 32; X++) { const dx = X - 15.5, dy = (y - 17) * 1.05; const d = pine ? Math.abs(dx) * 1.9 + Math.max(0, 30 - y) * 0.5 - 2 : Math.hypot(dx, dy); if ((pine && Math.abs(dx) <= (y + 2) * 0.45 && y < 36) || (!pine && d <= 15.6)) { let c = base; if (!pine && d > 14.4) c = edge; else if (dx + dy > 9) c = sh1; else if (dx + dy < -11 && (pine || d < 12)) c = hi; else { const n = rnd(); if (n < .08) c = shade(base, .15); else if (n < .12) c = sh1; } p(X, y, 1, 1, c); } } });
  const TREE = treeC(false), TREE_D = treeC(true), PINE = treeC(true, true);
  const OAK = spr(80, 96, p => { p(14, 86, 52, 9, 'rgba(20,8,24,.3)'); p(30, 50, 20, 42, '#5e4128'); p(30, 50, 5, 42, '#4a321e'); p(26, 84, 28, 6, '#5e4128'); p(36, 64, 8, 12, '#2a1a10'); p(37, 65, 6, 10, '#160c08');
    for (let y = 0; y < 62; y++) for (let X = 0; X < 80; X++) { const d = Math.hypot((X - 40) / 39, (y - 30) / 31); if (d <= 1) { let c = '#2f7a3b'; if (d > .93) c = '#1d4f27'; else if ((X - 40) + (y - 30) > 25) c = '#255f30'; else if ((X - 40) + (y - 30) < -30) c = '#4a9d4d'; else if (rnd() < .1) c = '#3f9a4b'; p(X, y, 1, 1, c); } } });
  const LANTERN = spr(16, 48, p => { p(7, 12, 3, 34, '#3c3748'); p(4, 44, 9, 4, '#2a2632'); p(3, 3, 11, 11, '#3c3748'); p(5, 5, 7, 7, '#f6d58a'); p(6, 6, 5, 5, '#fff0c2'); p(2, 1, 13, 3, '#2a2632'); p(7, 0, 3, 2, '#2a2632'); });
  const STALL = (col) => spr(64, 56, p => { p(4, 22, 3, 32, '#6b4228'); p(57, 22, 3, 32, '#6b4228'); for (let i = 0; i < 8; i++) p(i * 8, 8, 8, 14, i % 2 ? '#f4ead6' : col); p(0, 20, 64, 3, shade(col, -.3)); p(2, 34, 60, 10, '#8a5a36'); p(2, 34, 60, 2, '#a8744b'); for (let i = 0; i < 7; i++) p(6 + i * 8, 30, 6, 5, ['#e2584c', '#f2cf78', '#7fb85a', '#c98a3e'][i % 4]); p(2, 44, 60, 10, '#6b4228'); });
  const TARGET = spr(32, 48, p => { p(14, 30, 4, 18, '#6b4228'); p(6, 44, 20, 3, 'rgba(20,8,24,.3)'); for (let y = 0; y < 30; y++) for (let x = 0; x < 32; x++) { const d = Math.hypot(x - 15.5, y - 14.5); if (d <= 13) p(x, y, 1, 1, d < 3 ? '#e2584c' : d < 6 ? '#f4ead6' : d < 9 ? '#e2584c' : d < 11.5 ? '#f4ead6' : '#3c3748'); } });
  const HUT = spr(128, 112, p => { const R0 = '#7a6a3a'; p(0, 0, 128, 54, R0); for (let r = 0; r < 54; r += 5) { p(0, r + 4, 128, 1, shade(R0, -.25)); for (let k = (r / 5 % 2) * 4; k < 128; k += 8) p(k, r, 1, 4, shade(R0, .15)); } p(0, 50, 128, 4, shade(R0, -.4));
    p(4, 54, 120, 52, '#8a6440'); for (let y = 58; y < 104; y += 8) p(4, y, 120, 1, '#6b4a2e'); p(4, 104, 120, 8, '#6d6558'); p(52, 66, 24, 40, '#4a2c1c'); p(55, 69, 18, 37, '#5e3820'); p(69, 86, 2, 3, '#f2cf78');
    p(14, 66, 22, 18, '#3c2a1a'); p(16, 68, 18, 14, '#9fd3a0'); p(92, 66, 22, 18, '#3c2a1a'); p(94, 68, 18, 14, '#9fd3a0'); p(100, 2, 12, 20, '#6d6558');
    for (let i = 0; i < 6; i++) { p(10 + i * 18, 54, 2, 10, '#5a3b26'); p(7 + i * 18, 63, 8, 4, ['#7fb85a', '#c9a3f0', '#e0a85a'][i % 3]); } });

  function makeBld(b, m) { const W = b.w * 32, H = b.h * 32 + 12, R0 = b.roof, rh = Math.round(H * .45);
    const c = spr(W, H, p => {
      p(0, 0, W, rh, R0); for (let r = 0; r < rh; r += 6) { p(0, r + 5, W, 1, shade(R0, -.25)); const off = ((r / 6) % 2) * 5; for (let k = off; k < W; k += 10) p(k, r, 1, 5, shade(R0, -.12)); p(0, r, W, 1, shade(R0, .08)); }
      p(0, 0, W, 3, shade(R0, .28)); p(0, rh - 3, W, 3, shade(R0, -.42)); p(0, 0, 2, rh, shade(R0, -.3)); p(W - 2, 0, 2, rh, shade(R0, -.3));
      if (b.chim) { p(W - 28, 2, 12, 18, '#8d8577'); p(W - 28, 2, 12, 2, '#a59d90'); p(W - 30, 0, 16, 5, '#5f584f'); }
      const wy = rh, wh = H - rh, beam = '#5a3b26';
      p(2, wy, W - 4, wh, b.wall); for (let i = 0; i < W * wh / 90; i++) p(2 + R(W - 4), wy + R(wh), 1, 1, shade(b.wall, -.06));
      p(2, wy, W - 4, 3, beam); p(2, wy, 3, wh, beam); p(W - 5, wy, 3, wh, beam); for (let k = 1; k < b.w; k++) p(k * 32 - 2, wy, 3, wh - 7, beam);
      p(2, H - 7, W - 4, 7, '#8f877a'); p(2, H - 7, W - 4, 1, '#6d6558');
      const dc = b.door.x - b.x;
      for (let k = 0; k < b.w; k++) { if (k === dc) continue; const wx = k * 32 + 8, y2 = wy + 10;
        p(wx - 1, y2 - 1, 18, 20, beam); p(wx + 1, y2 + 1, 14, 16, '#8fc6e8'); p(wx + 1, y2 + 1, 14, 4, '#cfeafa'); p(wx + 7, y2 + 1, 2, 16, beam); p(wx + 1, y2 + 8, 14, 2, beam); p(wx + 2, y2 + 2, 2, 2, '#ffffff');
        p(wx - 2, y2 + 19, 20, 4, '#6e4a2c'); const fl = b.big ? ['#ffffff', '#f29bbd'] : ['#f29bbd', '#f2cf78']; for (let i = 0; i < 4; i++) { p(wx + i * 5 - 1, y2 + 16, 4, 3, '#3f8f47'); p(wx + i * 5, y2 + 16, 2, 2, fl[i % 2]); }
        m.windows.push({ x: b.x * 32 + wx + 1, y: b.y * 32 - 12 + y2 + 1, w: 14, h: 16 }); }
      const dx = dc * 32 + 6, dh = Math.min(54, wh - 10), dy = H - 7 - dh, dcol = b.doorC || '#7a4a2b';
      p(dx - 2, dy - 2, 24, dh + 2, beam); p(dx, dy, 20, dh, dcol); for (let k = 4; k < 20; k += 5) p(dx + k, dy + 2, 1, dh - 2, shade(dcol, -.25)); p(dx + 15, dy + Math.floor(dh / 2), 2, 4, '#f2cf78');
      if (b.sign === 'pain') { p(dx + 2, dy - 13, 16, 11, '#f0cf7a'); p(dx + 5, dy - 10, 10, 5, '#b9773c'); }
      if (b.sign === 'livre') { p(dx + 2, dy - 13, 16, 11, '#e8dcc4'); p(dx + 5, dy - 11, 10, 7, '#5d4b80'); p(dx + 9, dy - 11, 2, 7, '#e8dcc4'); }
      if (b.sign === 'fil') { p(dx + 2, dy - 13, 16, 11, '#f6d7e3'); p(dx + 5, dy - 11, 3, 7, '#c0304a'); p(dx + 9, dy - 9, 6, 1, '#5d4b80'); p(dx + 12, dy - 12, 1, 7, '#9a9aa8'); }
      if (b.sign === 'blason') { p(dx + 4, dy - 15, 12, 13, '#f0cf7a'); p(dx + 6, dy - 13, 8, 9, '#7d1f43'); p(dx + 8, dy - 11, 4, 4, '#ffffff'); }
      if (b.sign === 'auberge') { p(dx + 1, dy - 14, 18, 12, '#8a5a36'); p(dx + 5, dy - 12, 4, 8, '#f2cf78'); p(dx + 11, dy - 12, 4, 8, '#f2cf78'); }
    });
    if (b.chim) m.smoke.push({ x: b.x * 32 + W - 22, y: b.y * 32 - 12 });
    return c; }

  /* ---------- Village ---------- */
  const V = newMap('village', 30, 24, T.G, 'Village de Valcourt');
  fill(V, 0, 0, 29, 0, T.TREE); fill(V, 0, 23, 29, 23, T.TREE); fill(V, 0, 0, 0, 23, T.TREE); fill(V, 29, 0, 29, 23, T.TREE);
  fill(V, 1, 14, 29, 15, T.PATH); fill(V, 1, 20, 28, 20, T.PATH);
  fill(V, 9, 1, 9, 8, T.HEDGE); fill(V, 21, 1, 21, 8, T.HEDGE); fill(V, 9, 8, 21, 8, T.HEDGE); V.map[8][15] = T.GATE;
  fill(V, 15, 5, 15, 7, T.PATH);
  [[11, 6], [12, 6], [18, 6], [19, 6]].forEach(([x, y]) => V.map[y][x] = T.ROSE);
  fill(V, 12, 9, 18, 13, T.PAVE); fill(V, 14, 10, 16, 12, T.WATER); V.map[9][12] = T.BENCH; V.map[9][18] = T.BENCH;
  [[2, 2], [4, 3], [6, 2], [3, 6], [7, 5], [5, 8], [2, 9], [8, 3], [23, 2], [25, 4], [27, 2], [24, 7], [27, 6], [26, 8], [28, 11], [10, 11], [20, 12], [10, 17], [19, 16], [1, 17], [28, 17], [8, 22], [20, 22]].forEach(([x, y]) => V.map[y][x] = T.TREE);
  [[10, 7], [11, 7], [19, 7], [20, 7], [10, 5], [20, 5], [11, 16], [13, 19], [16, 17], [18, 19], [12, 17], [17, 16], [3, 21], [6, 22], [11, 21], [14, 22], [17, 21], [23, 22], [25, 21], [27, 22], [2, 12], [9, 10], [20, 10], [24, 9], [5, 5]].forEach(([x, y]) => V.map[y][x] = T.FLOW);
  const blds = F.blds = [
    { id: 'boul', x: 3, y: 10, w: 5, h: 4, roof: '#c0573f', wall: '#efdcb8', door: { x: 5, y: 13 }, sign: 'pain', chim: 1 },
    { id: 'couture', x: 22, y: 10, w: 5, h: 4, roof: '#c0698f', wall: '#f4e6ea', door: { x: 24, y: 13 }, sign: 'fil' },
    { id: 'home', x: 3, y: 16, w: 5, h: 4, roof: '#8a5bb0', wall: '#f1e4cc', door: { x: 5, y: 19 }, chim: 1 },
    { id: 'lib', x: 22, y: 16, w: 5, h: 4, roof: '#3c8c6b', wall: '#ece2cf', door: { x: 24, y: 19 }, sign: 'livre', chim: 1 },
    { id: 'manor', x: 12, y: 1, w: 7, h: 4, roof: '#5b3d78', wall: '#f1eadf', door: { x: 15, y: 4 }, big: 1, chim: 1, sign: 'blason', doorC: '#4a2c3c' }
  ];
  blds.forEach(b => { fill(V, b.x, b.y, b.x + b.w - 1, b.y + b.h - 1, T.BLD); });
  V.warps['5,19'] = { to: 'maison', x: 5, y: 7, dir: 1, bump: 1 };
  V.warps['29,14'] = { to: 'foret', x: 1, y: 10, dir: 3 }; V.warps['29,15'] = { to: 'foret', x: 1, y: 11, dir: 3 };
  renderGround(V, (g, t, X, Y, x, y) => { if (t === T.PATH || t === T.GATE) pathT(g, V, X, Y, x, y); else if (t === T.PAVE || t === T.WATER) paveT(g, X, Y, y); else if (t === T.BENCH) { paveT(g, X, Y, y); bench(g, X, Y); } else if (t === T.FLOW) flowers(g, X, Y); else if (t === T.HEDGE) hedge(g, X, Y); else if (t === T.ROSE) roseB(g, X, Y); else grass(g, X, Y); });
  for (let y = 0; y < V.h; y++) for (let x = 0; x < V.w; x++) if (V.map[y][x] === T.TREE && !(x === 29 && (y === 14 || y === 15))) V.statics.push({ k: y, img: TREE, X: x * 32, Y: y * 32 - 16 });
  blds.forEach(b => V.statics.push({ k: b.y + b.h - 1, img: makeBld(b, V), X: b.x * 32, Y: b.y * 32 - 12 }));
  [[11, 13], [19, 13], [8, 15], [21, 15], [2, 19], [27, 19], [14, 7], [16, 7]].forEach(([x, y]) => { V.statics.push({ k: y, img: LANTERN, X: x * 32 + 8, Y: y * 32 - 16 }); V.lights.push({ x: x * 32 + 16, y: y * 32 - 10, r: 70, c: '255,200,120' }); });
  V.stalls = [{ x: 12, y: 13, img: STALL('#c0573f') }, { x: 17, y: 13, img: STALL('#3c8c6b') }];
  V.spots = { fontaine: [13, 11], jardin: [13, 7], place: [17, 12], place2: [12, 12], grille: [16, 9], boul: [7, 14], couture: [24, 14], lib: [26, 20], pre: [14, 17], complot: [9, 9], complot2: [8, 9], est: [27, 14], banc: [12, 10] };
  V.fontaine = { x0: 14, y0: 10, x1: 16, y1: 12 };

  /* ---------- Forêt ---------- */
  const Fo = newMap('foret', 34, 22, T.G, 'Forêt de Valcourt');
  for (let y = 0; y < 22; y++) for (let x = 0; x < 34; x++) { const edge = x === 0 || y === 0 || x === 33 || y === 21; if (edge) Fo.map[y][x] = T.TREE; }
  fill(Fo, 0, 10, 12, 11, T.PATH); fill(Fo, 12, 8, 13, 13, T.PATH); fill(Fo, 13, 11, 26, 11, T.PATH); fill(Fo, 21, 6, 22, 11, T.PATH);
  fill(Fo, 27, 1, 28, 20, T.STREAM); fill(Fo, 27, 10, 28, 11, T.BRIDGE); fill(Fo, 29, 10, 31, 11, T.PATH); fill(Fo, 30, 8, 30, 9, T.PATH);
  fill(Fo, 14, 12, 20, 15, T.G);
  const trees = []; for (let i = 0; i < 190; i++) { const x = 1 + R(32), y = 1 + R(20); if (Fo.map[y][x] !== T.G) continue; if (x >= 13 && x <= 25 && y >= 4 && y <= 16) continue; if (x >= 29 && y >= 3 && y <= 12) continue; if (x <= 4 && y >= 8 && y <= 13) continue; Fo.map[y][x] = T.TREE; trees.push([x, y]); }
  [[15, 4], [16, 4], [17, 4], [15, 5], [16, 5], [17, 5]].forEach(([x, y]) => Fo.map[y][x] = T.FURN);
  [[6, 6], [9, 15], [19, 17], [24, 16], [10, 4], [31, 17], [29, 15]].forEach(([x, y]) => Fo.map[y][x] = T.BUSH);
  [[23, 14], [8, 18], [31, 14]].forEach(([x, y]) => Fo.map[y][x] = T.ROCK);
  [[14, 13], [18, 15], [5, 14], [20, 3], [3, 4], [25, 18], [11, 18]].forEach(([x, y]) => Fo.map[y][x] = T.FLOW);
  [[4, 16], [7, 3], [22, 18], [16, 18], [25, 3]].forEach(([x, y]) => Fo.map[y][x] = T.FERN);
  fill(Fo, 29, 3, 32, 6, T.BLD);
  [[23, 6], [24, 6], [25, 6]].forEach(([x, y]) => Fo.map[y][x] = T.FURN);
  Fo.warps['0,10'] = { to: 'village', x: 28, y: 14, dir: 2 }; Fo.warps['0,11'] = { to: 'village', x: 28, y: 15, dir: 2 };
  renderGround(Fo, (g, t, X, Y, x, y) => {
    if (t === T.PATH) pathT(g, Fo, X, Y, x, y, '#c9b48a');
    else if (t === T.STREAM) { P(g, X, Y, 32, 32, '#3d86b8'); if (Fo.map[y][x - 1] !== T.STREAM) { P(g, X, Y, 3, 32, '#7a6a4a'); } if (Fo.map[y][x + 1] !== T.STREAM) { P(g, X + 29, Y, 3, 32, '#7a6a4a'); } }
    else if (t === T.BRIDGE) { P(g, X, Y, 32, 32, '#3d86b8'); P(g, X, Y + 2, 32, 28, '#8a5a36'); for (let k = 0; k < 32; k += 6) P(g, X + k, Y + 2, 1, 28, '#6b4228'); P(g, X, Y + 2, 32, 2, '#5e3820'); P(g, X, Y + 28, 32, 2, '#5e3820'); }
    else if (t === T.FLOW) flowers(g, X, Y, true);
    else if (t === T.BUSH) bush(g, X, Y, (x + y) % 2 === 0);
    else if (t === T.ROCK) rock(g, X, Y);
    else if (t === T.FERN) fern(g, X, Y);
    else grass(g, X, Y, true); });
  for (let y = 0; y < Fo.h; y++) for (let x = 0; x < Fo.w; x++) if (Fo.map[y][x] === T.TREE) Fo.statics.push({ k: y, img: (x * 7 + y * 3) % 5 === 0 ? PINE : TREE_D, X: x * 32, Y: y * 32 - 16 });
  Fo.statics.push({ k: 5, img: OAK, X: 15 * 32 - 8, Y: 5 * 32 - 64 });
  Fo.statics.push({ k: 6, img: HUT, X: 29 * 32, Y: 3 * 32 - 16 });
  [[23, 6], [24, 6], [25, 6]].forEach(([x, y]) => Fo.statics.push({ k: y, img: TARGET, X: x * 32, Y: y * 32 - 16 }));
  Fo.windows.push({ x: 29 * 32 + 16, y: 3 * 32 - 16 + 68, w: 18, h: 14 }, { x: 29 * 32 + 94, y: 3 * 32 - 16 + 68, w: 18, h: 14 });
  Fo.smoke.push({ x: 29 * 32 + 106, y: 3 * 32 - 16 });
  Fo.spots = { chene: [16, 6], cible: [22, 8], clairiere: [17, 13], clairiere2: [19, 12], hutte: [30, 9], leon: [31, 19], lisiere: [3, 10], ruisseau: [26, 13], aurele_chasse: [21, 8] };
  Fo.leaves = true;

  /* ---------- Salle de bal ---------- */
  const B = newMap('bal', 18, 13, T.MARBLE, 'Salle de bal du manoir'); B.indoor = true;
  fill(B, 0, 0, 17, 2, T.WALL); fill(B, 0, 0, 0, 12, T.WALL); fill(B, 17, 0, 17, 12, T.WALL); fill(B, 0, 12, 17, 12, T.WALL); B.map[12][9] = T.DOORI;
  [[2, 4], [2, 8], [15, 4], [15, 8]].forEach(([x, y]) => B.map[y][x] = T.FURN);
  fill(B, 2, 3, 4, 3, T.FURN);
  const bg = renderGround(B, (g, t, X, Y, x, y) => {
    if (t === T.WALL && y <= 2 && x > 0 && x < 17) { P(g, X, Y, 32, 32, '#6d2a48'); for (let i = 0; i < 32; i += 8) P(g, X + i, Y, 1, 32, '#7d3656'); if (y === 2) { P(g, X, Y + 14, 32, 18, '#e9dcc4'); P(g, X, Y + 14, 32, 3, '#f2cf78'); P(g, X, Y + 30, 32, 2, '#b89a5a'); } if (y === 0) P(g, X, Y, 32, 4, '#f2cf78'); }
    else if (t === T.WALL) { P(g, X, Y, 32, 32, '#3a1626'); P(g, X, Y, 32, 3, '#5a2a40'); }
    else { marble(g, X, Y, x, y); if (t === T.DOORI) { P(g, X + 2, Y + 4, 28, 22, '#a8263a'); P(g, X + 4, Y + 6, 24, 18, '#c0304a'); P(g, X, Y + 27, 32, 5, '#1a0a12'); } } });
  for (const wx of [3, 6, 11, 14]) { const X = wx * 32 + 4; P(bg, X, 6, 24, 46, '#2a2050'); P(bg, X + 2, 8, 20, 42, '#3a3a7a'); for (let i = 0; i < 6; i++) P(bg, X + 4 + R(16), 10 + R(36), 1, 1, '#ffffff'); P(bg, X + 11, 8, 2, 42, '#f2cf78'); P(bg, X - 4, 2, 8, 54, '#a8263a'); P(bg, X + 20, 2, 8, 54, '#a8263a'); }
  P(bg, 8 * 32, 8, 64, 40, '#b89a5a'); P(bg, 8 * 32 + 4, 12, 56, 32, '#7d1f43'); P(bg, 8 * 32 + 24, 18, 16, 18, '#f2cf78'); P(bg, 8 * 32 + 28, 22, 8, 8, '#ffffff');
  for (let x = 5; x <= 12; x++) for (let y = 5; y <= 9; y++) { P(bg, x * 32, y * 32, 32, 1, 'rgba(242,207,120,.35)'); }
  const COLUMN = spr(32, 80, p => { p(4, 0, 24, 8, '#f2e8d6'); p(8, 8, 16, 64, '#efe6d8'); p(8, 8, 3, 64, '#ffffff'); p(20, 8, 4, 64, '#d9cbb6'); p(4, 70, 24, 10, '#d9cbb6'); p(2, 0, 28, 3, '#f2cf78'); });
  const HARP = spr(96, 64, p => { p(0, 44, 96, 20, '#7a4a2b'); p(0, 44, 96, 3, '#a8744b'); p(10, 6, 4, 40, '#f2cf78'); p(14, 6, 18, 4, '#f2cf78'); p(30, 10, 3, 34, '#f2cf78'); for (let i = 0; i < 6; i++) p(16 + i * 2, 10, 1, 34, '#fff6d8'); p(52, 20, 30, 18, '#5e3820'); p(52, 20, 30, 3, '#7a4a2b'); p(56, 23, 22, 4, '#ffffff'); for (let i = 0; i < 7; i++) p(57 + i * 3, 23, 1, 4, '#1a0a12'); });
  [[2, 4], [2, 8], [15, 4], [15, 8]].forEach(([x, y]) => B.statics.push({ k: y, img: COLUMN, X: x * 32, Y: y * 32 - 48 }));
  B.statics.push({ k: 3, img: HARP, X: 2 * 32, Y: 3 * 32 - 32 });
  [[5, 4], [12, 4], [8.5, 7]].forEach(([x, y]) => B.lights.push({ x: x * 32 + 16, y: y * 32, r: 150, c: '255,220,150', chandelier: 1 }));
  B.warps['9,12'] = { to: 'village', x: 15, y: 9, dir: 0 };
  B.spots = { centre: [9, 7], elise: [9, 6], aurele: [11, 6], isaure: [5, 10], voyageur: [13, 10], entree: [9, 11], musiciens: [4, 5] };

  /* ---------- Maison ---------- */
  const I = newMap('maison', 11, 9, T.FLOOR, 'Votre maison'); I.indoor = true;
  fill(I, 0, 0, 10, 1, T.WALL); fill(I, 0, 0, 0, 8, T.WALL); fill(I, 10, 0, 10, 8, T.WALL); fill(I, 0, 8, 10, 8, T.WALL); I.map[8][5] = T.DOORI;
  [[1, 2], [2, 2], [1, 3], [2, 3], [8, 2], [9, 2], [5, 5], [6, 5], [4, 5], [7, 5], [9, 7], [1, 7]].forEach(([x, y]) => I.map[y][x] = T.FURN);
  function floorT(g, X, Y, y) { P(g, X, Y, 32, 32, '#b9844f'); for (let r = 0; r < 4; r++) { const yy = Y + r * 8, gr = y * 4 + r, off = (gr * 19) % 48; P(g, X, yy + 7, 32, 1, '#8f6236'); P(g, X, yy, 32, 1, '#c7955f'); for (let i = 0; i < 32; i++) if ((((X + i - off) % 48) + 48) % 48 === 0) P(g, X + i, yy, 1, 7, '#8f6236'); for (let k = 0; k < 2; k++) P(g, X + R(26), yy + 2 + R(4), 4 + R(4), 1, rnd() < .5 ? '#a8743f' : '#c99560'); } }
  const ig = renderGround(I, (g, t, X, Y, x, y) => {
    if (t === T.WALL && y <= 1 && x > 0 && x < I.w - 1) { P(g, X, Y, 32, 32, '#e9d8c3'); for (let i = 0; i < 32; i += 8) P(g, X + i, Y, 2, 32, '#dfcab1'); if (y === 0) P(g, X, Y, 32, 3, '#c9b39a'); else { P(g, X, Y + 12, 32, 20, '#8a5a36'); P(g, X, Y + 12, 32, 2, '#a8744b'); P(g, X, Y + 30, 32, 2, '#5e3820'); P(g, X + 4, Y + 16, 8, 10, '#7a4a2b'); P(g, X + 20, Y + 16, 8, 10, '#7a4a2b'); } }
    else if (t === T.WALL) { P(g, X, Y, 32, 32, '#4a3022'); P(g, X, Y, 32, 3, '#6b4a33'); if (y > 1 && x === 0) P(g, X + 29, Y, 3, 32, '#6b4a33'); if (y > 1 && x === I.w - 1) P(g, X, Y, 3, 32, '#6b4a33'); }
    else { floorT(g, X, Y, y); if (t === T.DOORI) { P(g, X + 3, Y + 4, 26, 20, '#8a3b3b'); P(g, X + 5, Y + 6, 22, 16, '#a44a4a'); P(g, X + 9, Y + 10, 14, 8, '#c76a5a'); P(g, X, Y + 27, 32, 5, '#2a1a14'); } } });
  P(ig, 132, 132, 120, 88, '#7a3b5c'); P(ig, 134, 134, 116, 84, '#f2cf78'); P(ig, 136, 136, 112, 80, '#8e4a6c'); P(ig, 142, 142, 100, 68, '#7a3b5c');
  P(ig, 96, 3, 64, 2, '#5a3b26'); P(ig, 104, 8, 48, 38, '#5a3b26'); P(ig, 107, 11, 42, 32, '#9fd3f0'); P(ig, 107, 11, 42, 10, '#c4e6f8'); P(ig, 127, 11, 2, 32, '#5a3b26'); P(ig, 107, 26, 42, 2, '#5a3b26'); P(ig, 98, 4, 8, 46, '#f29bbd'); P(ig, 150, 4, 8, 46, '#f29bbd');
  P(ig, 198, 28, 20, 30, '#d9a94a'); P(ig, 200, 30, 16, 26, '#cfe6f2'); P(ig, 202, 32, 2, 10, '#ffffff');
  I.windows.push({ x: 107, y: 11, w: 42, h: 32, inside: 1 });
  const BED = spr(64, 72, p => { p(2, 0, 60, 20, '#7a4a2b'); p(2, 0, 60, 3, '#9a6a40'); p(4, 18, 56, 52, '#5e3820'); p(6, 20, 52, 46, '#f4f0e6'); p(12, 22, 40, 12, '#ffffff'); p(6, 38, 52, 30, '#8a5bb0'); p(6, 38, 52, 4, '#a77fcb'); for (let i = 0; i < 5; i++) p(12 + i * 10, 50, 3, 3, '#b89be0'); p(2, 66, 60, 6, '#7a4a2b'); });
  const ARMOIRE = spr(32, 64, p => { p(1, 4, 30, 58, '#7a4a2b'); p(0, 0, 32, 6, '#5e3820'); p(3, 9, 12, 49, '#8a5a36'); p(17, 9, 12, 49, '#8a5a36'); p(13, 31, 2, 5, '#f2cf78'); p(17, 31, 2, 5, '#f2cf78'); });
  const SHELF = spr(32, 64, p => { p(0, 0, 32, 64, '#6b4228'); p(2, 2, 28, 58, '#3e2414'); const cols = ['#7d1f43', '#2f6f7c', '#d9a94a', '#5d4b80', '#3f8f47', '#c0573f']; for (const y0 of [3, 19, 35]) { let x = 3; while (x < 27) { const w = 2 + R(3), h = 9 + R(4); p(x, y0 + 13 - h, w, h, cols[R(cols.length)]); x += w; } } for (const y of [16, 32, 48]) p(2, y, 28, 3, '#7a4a2b'); });
  const TABLE = spr(64, 48, p => { p(0, 12, 64, 14, '#8a5a36'); p(0, 12, 64, 2, '#a8744b'); p(4, 27, 5, 21, '#6b4228'); p(55, 27, 5, 21, '#6b4228'); p(29, 4, 4, 9, '#f4f0e6'); p(30, 0, 2, 4, '#ffd27a'); p(40, 14, 14, 8, '#f4ead6'); p(44, 12, 1, 8, '#3a2a40'); p(10, 15, 10, 6, '#f4ead6'); });
  const CHAIR = spr(32, 40, p => { p(9, 0, 14, 22, '#6b4228'); p(6, 20, 20, 8, '#8a5a36'); p(7, 28, 3, 12, '#5e3820'); p(22, 28, 3, 12, '#5e3820'); });
  const CHEST = spr(32, 32, p => { p(2, 11, 28, 19, '#7a4a2b'); p(1, 4, 30, 9, '#8a5a36'); p(7, 4, 3, 26, '#5b566a'); p(22, 4, 3, 26, '#5b566a'); p(14, 11, 4, 6, '#f2cf78'); });
  const PLANT = spr(32, 40, p => { p(9, 26, 14, 13, '#b8613a'); p(7, 24, 18, 4, '#cf774c'); [[15, 4, 4, 22], [8, 10, 8, 4], [18, 8, 9, 4], [5, 16, 10, 4], [19, 14, 10, 4]].forEach(([a, b, w, h]) => p(a, b, w, h, '#3f9a4b')); });
  I.statics.push({ k: 3, img: BED, X: 32, Y: 56 }, { k: 2, img: ARMOIRE, X: 256, Y: 32 }, { k: 2, img: SHELF, X: 288, Y: 32 }, { k: 5, img: TABLE, X: 160, Y: 144 }, { k: 5, img: CHAIR, X: 128, Y: 152 }, { k: 5, img: CHAIR, X: 224, Y: 152 }, { k: 7, img: CHEST, X: 288, Y: 224 }, { k: 7, img: PLANT, X: 32, Y: 216 });
  I.lights.push({ x: 190, y: 150, r: 90, c: '255,200,120', candle: 1 });
  I.warps['5,8'] = { to: 'village', x: 5, y: 20, dir: 0 };
  I.spots = { lit: [3, 3], porte: [5, 7] };

  F.maps = { village: V, foret: Fo, bal: B, maison: I };
  F.icons = { STALL, LANTERN };
})();
