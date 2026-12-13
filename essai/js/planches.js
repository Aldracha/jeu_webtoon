/* Planches façon webtoon : une bande verticale de cases qu'on fait défiler, avec bulles.
   Chaque case est dessinée en basse résolution (160 px de large) puis agrandie au pixel près. */
(function () {
  const F = window.F = window.F || {};
  const K = SkinKit, LW = 160;
  let seed = 99; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const P = (x, a, b, w, h, c) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); };
  function bands(x, h, cols) { const n = cols.length, bh = Math.ceil(h / n); cols.forEach((c, i) => P(x, 0, i * bh, LW, bh + 1, c)); }
  function bokeh(x, h, col, n) { for (let i = 0; i < n; i++) { const r = 4 + rnd() * 12, cx = rnd() * LW, cy = rnd() * h; x.fillStyle = col; x.beginPath(); x.arc(Math.round(cx), Math.round(cy), Math.round(r), 0, 7); x.fill(); } }
  function roofs(x, h, col) { let X = 0; while (X < LW) { const w = 18 + rnd() * 20, hh = 14 + rnd() * 18; P(x, X, h - hh - 10, w, hh + 10, col); for (let i = 0; i < w / 2; i++) P(x, X + i, h - hh - 10 - i * .6, w - i * 2, 1, col); X += w + 2; } }

  const BG = {
    nuit: (x, h) => { bands(x, h, ['#141238', '#1c1a4a', '#26245a', '#302e6a']); for (let i = 0; i < 40; i++) P(x, rnd() * LW, rnd() * h * .7, 1, 1, rnd() < .3 ? '#fff6c8' : '#c8d0ff'); x.fillStyle = '#fff6d8'; x.beginPath(); x.arc(128, 26, 12, 0, 7); x.fill(); P(x, 122, 20, 4, 4, '#f2e2b0'); roofs(x, h, '#0c0a24'); for (let i = 0; i < 6; i++) P(x, 10 + i * 26, h - 22, 4, 5, '#ffd27a'); },
    chambre: (x, h) => { P(x, 0, 0, LW, h, '#e9d8c3'); for (let i = 0; i < LW; i += 10) P(x, i, 0, 2, h, '#dfcab1'); P(x, 0, h * .62, LW, h * .38, '#b9844f'); P(x, 0, h * .62, LW, 3, '#8f6236'); P(x, 98, 16, 44, 40, '#5a3b26'); P(x, 101, 19, 38, 34, '#bfe3f6'); P(x, 119, 19, 2, 34, '#5a3b26'); P(x, 8, h * .5, 50, 30, '#8a5bb0'); P(x, 8, h * .5 - 8, 50, 10, '#f4f0e6'); },
    rose: (x, h) => { bands(x, h, ['#ffe3ee', '#ffd3e4', '#ffc4da', '#ffb6d0']); bokeh(x, h, 'rgba(255,255,255,.45)', 12); },
    bleu: (x, h) => { bands(x, h, ['#e4f2ff', '#d4eaff', '#c4e0fb', '#b4d6f6']); bokeh(x, h, 'rgba(255,255,255,.5)', 12); },
    violet: (x, h) => { bands(x, h, ['#2a1436', '#341a44', '#3e2052', '#482660']); for (let i = -h; i < LW; i += 9) for (let k = 0; k < h; k += 2) P(x, i + k, k, 1, 1, 'rgba(201,163,240,.18)'); },
    gris: (x, h) => { bands(x, h, ['#e8e6ee', '#dcdae4', '#d0ceda', '#c4c2d0']); },
    parchemin: (x, h) => { P(x, 0, 0, LW, h, '#f2e6cc'); for (let i = 0; i < 300; i++) P(x, rnd() * LW, rnd() * h, 1, 1, rnd() < .5 ? '#e6d6b4' : '#f8eed8'); P(x, 0, 0, LW, 3, '#d9c49a'); P(x, 0, h - 3, LW, 3, '#d9c49a'); },
    fontaine: (x, h) => { bands(x, h * .55, ['#bfe6ff', '#cdecff', '#dcf2ff']); roofs(x, h * .6, '#9a8fb8'); P(x, 0, h * .6, LW, h * .4, '#d3ccbf'); for (let i = 0; i < LW; i += 12) P(x, i, h * .6, 1, h * .4, '#b9b1a4'); P(x, 30, h * .58, 100, 18, '#b8b0a2'); P(x, 34, h * .6, 92, 10, '#6fb4e2'); P(x, 74, h * .4, 12, 22, '#d2cbbe'); for (let i = 0; i < 8; i++) P(x, 70 + rnd() * 20, h * .36 + rnd() * 10, 1, 2, '#e3f4ff'); },
    crepuscule: (x, h) => { bands(x, h, ['#5a3a7a', '#9a4a7a', '#e07a6a', '#f2a65a', '#f6c27a']); roofs(x, h, '#2a1a3a'); for (let i = 0; i < 5; i++) P(x, 14 + i * 30, h - 20, 3, 4, '#ffd27a'); },
    foret: (x, h) => { bands(x, h, ['#cfe8b8', '#a8d494', '#7fb870', '#5a9a52', '#3f7a3e']); for (let i = 0; i < 9; i++) { const X = rnd() * LW, w = 6 + rnd() * 10; P(x, X, 0, w, h, i % 2 ? '#3a2a1a' : '#4a3626'); P(x, X, 0, 2, h, '#5a4632'); } P(x, 0, h - 14, LW, 14, '#2f5a2a'); },
    bal: (x, h) => { bands(x, h, ['#3a1626', '#4a1a30', '#5a1e38', '#6d2a48']); P(x, 0, 0, 14, h, '#a8263a'); P(x, LW - 14, 0, 14, h, '#a8263a'); P(x, 0, h - 22, LW, 22, '#d9cbb6'); for (let i = 0; i < LW; i += 16) P(x, i, h - 22, 8, 22, '#efe6d8'); P(x, 60, 6, 40, 3, '#f2cf78'); for (let i = 0; i < 7; i++) { P(x, 62 + i * 6, 9, 1, 8, '#f2cf78'); P(x, 61 + i * 6, 17, 3, 3, '#fff6c8'); } bokeh(x, h * .7, 'rgba(255,220,150,.18)', 10); }
  };
  const FX = {
    eclats: (x, h) => { for (let i = 0; i < 14; i++) { const a = rnd() * LW, b = rnd() * h, c = rnd() < .5 ? '#ffffff' : '#ffe9a8'; P(x, a, b - 2, 1, 5, c); P(x, a - 2, b, 5, 1, c); } },
    petales: (x, h) => { for (let i = 0; i < 26; i++) { const a = rnd() * LW, b = rnd() * h; P(x, a, b, 2, 1, '#f6a5c0'); P(x, a + 1, b + 1, 1, 1, '#ffd3e4'); } },
    choc: (x, h) => { const cx = LW / 2, cy = h / 2; x.strokeStyle = 'rgba(20,10,30,.35)'; x.lineWidth = 1; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, r0 = 40 + rnd() * 20; x.beginPath(); x.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); x.lineTo(cx + Math.cos(a) * 200, cy + Math.sin(a) * 200); x.stroke(); } },
    ombre: (x, h) => { const g = x.createRadialGradient(LW / 2, h / 2, 20, LW / 2, h / 2, 110); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,0,20,.6)'); x.fillStyle = g; x.fillRect(0, 0, LW, h); },
    pages: (x, h) => { for (let i = 0; i < 9; i++) { const a = 10 + rnd() * 140, b = 10 + rnd() * (h - 30); P(x, a, b, 10, 13, '#f6efe0'); P(x, a + 2, b + 3, 6, 1, '#b9a98a'); P(x, a + 2, b + 6, 5, 1, '#b9a98a'); } },
    rayons: (x, h) => { for (let i = 0; i < 5; i++) { x.fillStyle = 'rgba(255,240,180,.14)'; x.beginPath(); const a = 20 + i * 30; x.moveTo(a, 0); x.lineTo(a + 14, 0); x.lineTo(a + 60, h); x.lineTo(a + 40, h); x.fill(); } },
    larmes: () => {}, rougeur: () => {}
  };
  function framesOf(id, bal) { return F.framesOf ? F.framesOf(id, bal) : null; }
  function drawChar(x, h, c) {
    const fr = framesOf(c.id, c.bal); if (!fr) return;
    const img = fr[c.dir === 1 ? 1 : 0][0], s = c.s || 1, w = img.width * s, hh = img.height * s, X = c.x / 100 * LW - w / 2, Y = c.y / 100 * h - hh;
    x.save(); if (c.flip) { x.translate(X + w, Y); x.scale(-1, 1); x.drawImage(img, 0, 0, w, hh); } else x.drawImage(img, X, Y, w, hh); x.restore();
  }
  function drawGros(x, h, g, fx) {
    const fr = framesOf(g.id, g.bal); if (!fr) return;
    const img = fr[0][0], s = g.s || 3, cw = 32, ch = 42, w = cw * s, hh = ch * s, X = (LW - w) / 2 + (g.dx || 0), Y = h - hh;
    x.save(); if (g.flip) { x.translate(X + w, Y); x.scale(-1, 1); x.drawImage(img, 1, 0, cw, ch, 0, 0, w, hh); } else x.drawImage(img, 1, 0, cw, ch, X, Y, w, hh); x.restore();
    const u = s * 2, hx = X + (g.flip ? (cw - 1 - 9) : 9) * s, hy = Y + 2 * s;
    if (fx === 'rougeur') for (const side of [0, 1]) for (let i = 0; i < 3; i++) { const bx = X + (side ? 23 : 5) * s + i * u * .6, by = Y + 22 * s; x.fillStyle = '#ff7fa0'; for (let k = 0; k < u; k++) x.fillRect(Math.round(bx + k * .5), Math.round(by + u - k), 1, 1); }
    if (fx === 'larmes') { for (const ex of [11, 21]) { P(x, X + ex * s, Y + 24 * s, s, s * 4, '#9fd3ff'); P(x, X + ex * s, Y + 28 * s, s, s, '#cfeaff'); } }
    void hx; void hy;
  }
  function caseEl(c) {
    const h = c.h || 160, cv = K.mk(LW, h), x = cv.getContext('2d');
    seed = (h * 31 + (c.bg || 'x').length * 7) | 1;
    (BG[c.bg] || BG.gris)(x, h);
    if (c.fx && FX[c.fx] && c.fx !== 'ombre') FX[c.fx](x, h);
    (c.chars || []).forEach(ch => drawChar(x, h, ch));
    if (c.gros) drawGros(x, h, c.gros, c.fx);
    if (c.fx === 'ombre') FX.ombre(x, h);
    const d = document.createElement('div'); d.className = 'case'; d.style.aspectRatio = LW + ' / ' + h;
    cv.className = 'cv'; d.appendChild(cv);
    (c.bulles || []).forEach(b => { const e = document.createElement('div'); e.className = 'bul ' + (b.k || 'dit'); e.style.left = b.x + '%'; if (b.k === 'narr' && c.chars && b.y < 30) e.style.bottom = '5%'; else e.style.top = b.y + '%'; e.textContent = F.G ? F.G(b.t) : b.t; d.appendChild(e); });
    return d;
  }
  F.planche = (spec, done) => {
    const list = typeof spec === 'string' ? F.PL[spec] : spec;
    if (!list) { if (done) done(); return; }
    const o = document.getElementById('planche'), st = o.querySelector('.strip');
    st.innerHTML = ''; list.forEach(c => st.appendChild(caseEl(c)));
    const end = document.createElement('button'); end.className = 'go'; end.textContent = 'Continuer'; st.appendChild(end);
    o.classList.add('on'); st.scrollTop = 0; F.busy && F.busy(true);
    const close = () => { o.classList.remove('on'); document.removeEventListener('keydown', key, true); F.busy && F.busy(false); if (done) done(); };
    const key = e => { const k = e.key; if (k === 'Enter' || k === ' ' || k === 'ArrowDown' || k === 'e' || k === 'E') { e.preventDefault(); e.stopPropagation(); if (st.scrollTop + st.clientHeight >= st.scrollHeight - 4) close(); else st.scrollBy({ top: st.clientHeight * .8, behavior: 'smooth' }); } else if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } };
    end.onclick = close; o.querySelector('.skip').onclick = close;
    document.addEventListener('keydown', key, true);
  };
})();
