/* Mini-jeux : tir à l'arc (chasse), danse (bal), billet doux (maison). */
(function () {
  const F = window.F = window.F || {};
  const $ = id => document.getElementById(id);
  let audio = null;
  function tone(f, d, v) { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); const o = audio.createOscillator(), g = audio.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(v || .08, audio.currentTime); g.gain.exponentialRampToValueAtTime(.0001, audio.currentTime + (d || .25)); o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + (d || .25)); } catch (e) { /* pas de son */ } }
  function open(title, hint, controls) {
    const o = $('mini'); o.classList.add('on'); $('miniT').textContent = title; $('miniH').textContent = hint; $('miniC').innerHTML = controls || ''; $('miniR').innerHTML = ''; F.busy && F.busy(true);
    const cv = $('miniCv'); cv.style.display = ''; $('miniD').innerHTML = ''; $('miniD').style.display = 'none';
    return cv;
  }
  function close(cb, v) { $('mini').classList.remove('on'); F.busy && F.busy(false); if (cb) cb(v); }
  function result(html, cb, v) { $('miniR').innerHTML = html + '<button class="go" id="miniOk">Continuer</button>'; $('miniOk').onclick = () => close(cb, v); $('miniOk').focus(); }

  /* ---------- Tir à l'arc : viser en deux temps (horizontal puis vertical), trois flèches ---------- */
  F.mini = {};
  F.mini.tir = cb => {
    const cv = open('Concours de tir à l’arc', 'Touchez « Tirer » (ou Espace) une fois pour fixer la visée horizontale, une deuxième fois pour la verticale. Trois flèches. Aurèle a fait 24 points.', '<button class="go" id="tirB">Tirer</button>');
    const W = 240, H = 180; cv.width = W; cv.height = H; const x = cv.getContext('2d'); x.imageSmoothingEnabled = false;
    let phase = 0, t = 0, ax = 0, ay = 0, arrows = [], score = 0, done = false, wind = (Math.random() - .5) * 6, last = performance.now();
    const cx = W / 2, cy = H / 2 - 6;
    const press = () => { if (done) return; if (phase === 0) { phase = 1; } else { const px = cx + ax + wind, py = cy + ay, d = Math.hypot(px - cx, py - cy), pts = d < 5 ? 10 : d < 12 ? 8 : d < 20 ? 6 : d < 28 ? 4 : d < 37 ? 2 : 0; arrows.push({ x: px, y: py, pts }); score += pts; tone(pts >= 8 ? 880 : 440, .2); phase = 0; wind = (Math.random() - .5) * 8; if (arrows.length >= 3) { done = true; setTimeout(() => result(`<p class="big">${score} / 30</p><p>${score >= 24 ? 'Vous battez le chevalier Aurèle !' : 'Aurèle garde la victoire.'}</p>`, cb, score), 500); } } };
    $('tirB').onclick = press;
    const key = e => { if (!$('mini').classList.contains('on')) { document.removeEventListener('keydown', key, true); return; } if (e.key === ' ' || e.key === 'Enter' || e.key === 'e') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) press(); } };
    document.addEventListener('keydown', key, true);
    cv.onpointerdown = e => { e.preventDefault(); press(); };
    (function loop(n) { if (!$('mini').classList.contains('on')) return; const dt = Math.min(.05, (n - last) / 1000); last = n; t += dt; const sp = 2.2 + arrows.length * .7;
      if (!done) { if (phase === 0) ax = Math.sin(t * sp) * 44; else ay = Math.sin(t * sp * 1.15) * 40; }
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#a8d494'); g.addColorStop(1, '#3f7a3e'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 6; i++) { x.fillStyle = '#4a3626'; x.fillRect(10 + i * 42, 0, 8, H); }
      x.fillStyle = '#6b4228'; x.fillRect(cx - 3, cy + 30, 6, 60);
      [[40, '#3c3748'], [36, '#f4ead6'], [28, '#e2584c'], [20, '#f4ead6'], [12, '#e2584c'], [5, '#f2cf78']].forEach(([r, c]) => { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); });
      arrows.forEach(a => { x.fillStyle = '#2a1a10'; x.fillRect(Math.round(a.x) - 1, Math.round(a.y) - 1, 3, 3); x.fillStyle = '#c0304a'; x.fillRect(Math.round(a.x) + 1, Math.round(a.y) - 4, 2, 3); });
      if (!done) { const rx = Math.round(cx + ax), ry = Math.round(phase ? cy + ay : cy); x.fillStyle = '#ffffff'; x.fillRect(rx - 8, ry, 6, 1); x.fillRect(rx + 3, ry, 6, 1); x.fillRect(rx, ry - 8, 1, 6); x.fillRect(rx, ry + 3, 1, 6); if (phase === 0) { x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(rx, 0, 1, H); } else { x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(0, ry, W, 1); } }
      x.fillStyle = '#1a0f19'; x.fillRect(0, H - 16, W, 16); x.fillStyle = '#ffffff'; x.font = '10px Nunito, sans-serif'; x.fillText(`Flèche ${Math.min(3, arrows.length + 1)}/3 · ${score} pts · vent ${wind > 0 ? '→' : '←'} ${Math.abs(wind).toFixed(0)}`, 6, H - 5);
      requestAnimationFrame(loop); })(last);
  };

  /* ---------- Danse : quatre couloirs, notes qui descendent ---------- */
  F.mini.danse = (partner, cb) => {
    const arrowsLbl = ['◀', '▼', '▲', '▶'];
    const cv = open('Première danse', 'Appuyez sur la bonne flèche quand la note touche la ligne. Clavier : flèches ou ZQSD.', arrowsLbl.map((l, i) => `<button class="lane" data-l="${i}">${l}</button>`).join(''));
    const W = 240, H = 260; cv.width = W; cv.height = H; const x = cv.getContext('2d'); x.imageSmoothingEnabled = false;
    const beat = .62, notes = [], N = 26; let tt = 1.6;
    for (let i = 0; i < N; i++) { notes.push({ t: tt, l: [0, 2, 1, 3, 0, 1, 2, 3, 3, 2, 1, 0][i % 12] ^ (i > 12 ? 1 : 0), st: 0 }); tt += (i % 4 === 3 ? beat * 1.5 : beat) * (i > 16 ? .75 : 1); }
    const LX = [42, 94, 146, 198], HY = 210, SPD = 120, scale = [523, 587, 659, 784, 880];
    let t0 = performance.now() + 300, pts = 0, combo = 0, msg = '', msgT = 0, finished = false;
    const fr1 = F.framesOf('joueur', 1), fr2 = F.framesOf(partner, 1);
    const hit = l => { const now = (performance.now() - t0) / 1000; let best = null; for (const n of notes) if (!n.st && n.l === l && Math.abs(n.t - now) < .22) { if (!best || Math.abs(n.t - now) < Math.abs(best.t - now)) best = n; } if (!best) { combo = 0; msg = 'Faux pas'; msgT = now; tone(160, .12, .05); return; } const d = Math.abs(best.t - now); best.st = d < .09 ? 2 : 1; pts += best.st; combo++; msg = best.st === 2 ? 'Parfait !' : 'Bien'; msgT = now; tone(scale[(best.l + combo) % 5], .3); };
    $('miniC').querySelectorAll('.lane').forEach(b => b.onpointerdown = e => { e.preventDefault(); hit(+b.dataset.l); });
    const KM = { arrowleft: 0, q: 0, a: 0, arrowdown: 1, s: 1, arrowup: 2, z: 2, w: 2, arrowright: 3, d: 3 };
    const key = e => { if (!$('mini').classList.contains('on')) { document.removeEventListener('keydown', key, true); return; } const k = e.key.toLowerCase(); if (k in KM) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) hit(KM[k]); } };
    document.addEventListener('keydown', key, true);
    (function loop() { if (!$('mini').classList.contains('on')) return; const now = (performance.now() - t0) / 1000;
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a1626'); g.addColorStop(1, '#6d2a48'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(255,255,255,.06)'; x.fillRect(LX[i] - 18, 0, 36, H); }
      const bob = Math.floor(now / beat) % 2;
      if (fr1) x.drawImage(fr1[0][bob ? 1 : 2], 70, 8 - bob, 34, 73); if (fr2) x.drawImage(fr2[0][bob ? 2 : 1], 136, 8 - bob, 34, 73);
      if (combo >= 4) { x.fillStyle = '#ff7fa0'; const hy = 6 + Math.sin(now * 4) * 2; x.fillRect(118, hy, 2, 2); x.fillRect(122, hy, 2, 2); x.fillRect(117, hy + 2, 8, 2); x.fillRect(119, hy + 4, 4, 2); }
      x.fillStyle = '#f2cf78'; x.fillRect(16, HY, W - 32, 2);
      for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(242,207,120,.5)'; x.fillRect(LX[i] - 12, HY - 6, 24, 14); x.fillStyle = '#2a1424'; x.font = 'bold 12px Nunito, sans-serif'; x.textAlign = 'center'; x.fillText(arrowsLbl[i], LX[i], HY + 5); }
      let left = 0;
      for (const n of notes) { if (n.st) continue; const y = HY - (n.t - now) * SPD; if (now - n.t > .22) { n.st = -1; combo = 0; msg = 'Raté'; msgT = now; continue; } left++; if (y < 80 || y > H) continue; x.fillStyle = ['#f29bbd', '#79d3c4', '#f2cf78', '#c9a3f0'][n.l]; x.fillRect(LX[n.l] - 10, Math.round(y) - 5, 20, 10); x.fillStyle = '#2a1424'; x.fillText(arrowsLbl[n.l], LX[n.l], Math.round(y) + 4); }
      x.textAlign = 'center'; x.fillStyle = '#ffffff'; x.font = 'bold 13px Nunito, sans-serif'; if (now - msgT < .6) x.fillText(msg, W / 2, 100); x.font = '11px Nunito, sans-serif'; x.fillText(`Combo ${combo} · ${pts} pts`, W / 2, H - 14); x.textAlign = 'left';
      if (!left && !finished && notes.every(n => n.st)) { finished = true; const sc = pts / (N * 2); setTimeout(() => result(`<p class="big">${Math.round(sc * 100)} %</p><p>${sc >= .75 ? 'Une danse dont la cour parlera longtemps.' : sc >= .45 ? 'Quelques pas hésitants, mais beaucoup de sourires.' : 'Vous avez marché sur quelques pieds…'}</p>`, cb, sc), 400); }
      requestAnimationFrame(loop); })();
  };

  /* ---------- Billet doux : trois phrases, chacune avec un ton ---------- */
  const BILLET = [
    { q: 'Comment commencer ?', o: [['Chère Élise,', ['humble']], ['À celle dont la fontaine envie le reflet,', ['poésie']], ['Élise ! Il faut que je vous dise un truc.', ['maladroit']]] },
    { q: 'Que lui dire ?', o: [['Depuis que je vous ai vue, les jours n’ont plus le même ordre.', ['poésie', 'romantique']], ['Je sais que votre histoire est déjà écrite. J’aimerais y glisser une page.', ['audacieux', 'romantique']], ['Votre robe bleue vous va très bien. Le bleu, c’est bien.', ['maladroit', 'drôle']]] },
    { q: 'Comment signer ?', o: [['Votre {dévoué|dévouée}, sans nom ni rôle.', ['humble', 'romantique']], ['Celui qui n’était pas dans le roman.', ['audacieux', 'poésie']], ['Bisous.', ['maladroit', 'drôle']]] }
  ];
  F.mini.billet = cb => {
    open('Billet doux', 'Composez trois phrases. Élise a ses goûts : à vous de les deviner.', '');
    $('miniCv').style.display = 'none'; const d = $('miniD'); d.style.display = '';
    const pick = [];
    const render = () => {
      const step = pick.length, txt = pick.map((p, i) => F.G(BILLET[i].o[p][0])).join('<br>');
      if (step >= 3) { const tags = pick.flatMap((p, i) => BILLET[i].o[p][1]), aff = F.S.r.elise.aff, sc = tags.reduce((s, t) => s + ({ poésie: 6, romantique: 5, humble: 3, drôle: 2, maladroit: -5, audacieux: aff >= 30 ? 6 : -3 }[t] || 0), 0);
        d.innerHTML = `<div class="lettre">${txt}</div>`; result(`<p>Vous cachetez le billet à la cire rouge.</p>`, () => { F.S.f.billetQ = sc; F.give('billet'); if (cb) cb(sc); }, sc); return; }
      d.innerHTML = `<div class="lettre">${txt || '<i>…</i>'}</div><p class="q">${BILLET[step].q}</p>` + BILLET[step].o.map((o, i) => `<button class="opt" data-i="${i}">${F.G(o[0])}</button>`).join('');
      d.querySelectorAll('.opt').forEach(b => b.onclick = () => { pick.push(+b.dataset.i); tone(660, .15); render(); });
    };
    render();
  };
})();
