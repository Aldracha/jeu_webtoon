/* Moteur de l'essai : état, temps de la journée, PNJ et routines, rendu et ambiance, dialogues, sac, carnet, options, sauvegarde. */
(function () {
  const F = window.F, K = SkinKit, T = F.T, TS = F.TS, mk = K.mk;
  const $ = id => document.getElementById(id);
  const DX = [0, 0, -1, 1], DY = [1, -1, 0, 0], OPP = [1, 0, 3, 2];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  F.G = s => String(s).replace(/\{([^{}|]*)\|([^{}]*)\}/g, (m, a, b) => F.S && F.S.genre === 'f' ? b : a);
  const G = F.G;
  const SKINS = ['#f6d7bd', '#e9b98f', '#c68a5f', '#8a5a3c'];
  const HAIRS = [['#3d2617', 'bruns'], ['#e2b04f', 'blonds'], ['#b8472c', 'roux'], ['#24202e', 'noirs'], ['#d9d4e4', 'argentés']];
  const STYLES = [['court', 'courte'], ['long', 'longue'], ['chignon', 'en chignon']];
  const SAVE = 'figurant.essai.v1';

  /* ---------- État ---------- */
  const fresh = g => ({ genre: g || 'h', day: 1, per: 0, perT: 0, map: 'maison', x: 3, y: 3, dir: 0, outfit: 'roturier', hair: 0, hstyle: g === 'f' ? 1 : 0, skin: 0, rep: 0,
    r: { elise: { vis: 0, aff: 0, est: 0 }, aurele: { aff: 0 }, isaure: { aff: -10 }, kael: { aff: 0 } }, lien: 60, inv: {}, gifts: {}, f: {}, fils: {}, rumeurs: [], gate: false,
    opt: Object.assign({ chiffres: true, min: 60, camera: false, ambiance: true }, (F.S && F.S.opt) || {}) });
  F.S = fresh('h');
  const S = () => F.S;
  F.fil = (id, v) => { F.S.fils[id] = Math.max(F.S.fils[id] || 0, v); };
  F.rumeur = t => { const s = F.S, tt = G(t); if (!s.rumeurs.find(r => r.t === tt)) { s.rumeurs.unshift({ t: tt, d: s.day, p: s.per }); toast('Nouvelle rumeur dans le carnet', 'gold'); } };

  /* ---------- Personnages ---------- */
  const ent = o => Object.assign({ tx: o.x || 0, ty: o.y || 0, fx: o.x || 0, fy: o.y || 0, x: 0, y: 0, moving: false, prog: 0, step: 0, speed: 5, just: false, dir: 0 }, o);
  const player = ent({ id: 'joueur', name: 'Vous', short: 'Vous', turn: 0 });
  const genFrames = (look, slim) => K.generate(K.compose(K.build(look, slim)), { slim }).frames;
  const portrait = fr => { const c = mk(64, 64), x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(fr[0][0], 1, 0, 32, 32, 0, 0, 64, 64); return c; };
  const NPC = F.NPCS.map(d => { const n = ent(Object.assign({}, d)); n.frames = genFrames(d.look, d.slim); n.port = portrait(n.frames); n.framesBal = d.bal ? genFrames(d.bal, d.slim) : n.frames; n.map = null; n.here = false; return n; });
  F.NP = id => NPC.find(n => n.id === id);
  let AT = null, SW = 34, SH = 73;
  function loadAtelier() { let j = null; try { j = JSON.parse(localStorage.getItem('figurant.atelier') || 'null'); } catch (e) { j = null; } if (!j || !j.png) { AT = null; return; } if (AT && AT.t === j.t) return; const img = new Image(); img.onload = () => { const c = mk(img.width, img.height); c.getContext('2d').drawImage(img, 0, 0); AT = { t: j.t, canvas: c, slim: !!j.slim, tag: j.tag || 'bourgeois', nom: j.nom || 'Tenue de l’atelier', hasHead: K.hasPixels(c, 'head', 0, !!j.slim) }; }; img.src = j.png; }
  F.outfit = k => { k = k || S().outfit; if (k === 'atelier' && AT) return { nom: AT.nom, tags: [AT.tag, 'atelier'], elg: { roturier: 10, bourgeois: 45, noble: 85 }[AT.tag] || 45, col: '#9a7ac8' }; return F.OUTFITS[k] || F.OUTFITS.roturier; };
  function playerLayers(s, bal) {
    const f = s.genre === 'f', at = s.outfit === 'atelier' && AT, slim = at ? AT.slim : f;
    let ls = K.build([['body', { skin: SKINS[s.skin], eyes: '#5a7fb8', femme: f }]], slim);
    if (at) ls.push(AT.canvas); else { const o = F.OUTFITS[s.outfit] || F.OUTFITS.roturier; ls = ls.concat(K.build(o[f ? 'f' : 'h'], slim)); }
    if (!(at && AT.hasHead)) ls = ls.concat(K.build([['hair', { color: HAIRS[s.hair][0], style: STYLES[s.hstyle][0] }]], slim));
    if (bal && F.has('masque')) ls = ls.concat(K.build([['masque', { color: '#f2e6f6', trim: '#c9a3f0', plume: '#c9a3f0' }]], slim));
    return { ls, slim };
  }
  function refreshPlayer() { const s = S(); if (s.outfit === 'atelier' && !AT) s.outfit = 'roturier'; const { ls, slim } = playerLayers(s, s.map === 'bal'); const g = K.generate(K.compose(ls), { slim }); player.frames = g.frames; SW = g.W; SH = g.H; }
  F.framesOf = id => id === 'joueur' ? player.frames : (F.NP(id) ? (F.NP(id).map === 'bal' ? F.NP(id).framesBal : F.NP(id).frames) : null);
  /* Danseurs anonymes du bal */
  const DANCE_LOOKS = [['#c0698f', '#f2cf78', 'f'], ['#2a4a6e', '#f2cf78', 'h'], ['#7fb85a', '#ffffff', 'f'], ['#5a2a2a', '#c9a3f0', 'h'], ['#e8c46a', '#ffffff', 'f'], ['#2a2a2a', '#c0304a', 'h']];
  const dancers = DANCE_LOOKS.map(([c, t, g], i) => { const f = g === 'f', look = [['body', { skin: SKINS[i % 3], femme: f }], f ? ['robeBal', { color: c, trim: t }] : ['top', { style: 'habit', color: c, trim: t }]]; if (!f) look.push(['bottom', { color: '#efe8dc', shoes: '#22182a' }]); look.push(['hair', { color: HAIRS[(i + 1) % 5][0], style: f ? 'chignon' : 'court' }], ['masque', { color: t, trim: c }]); return { frames: genFrames(look, f), i }; });

  /* ---------- Placement selon les routines ---------- */
  function placeNPCs() {
    const s = S(), used = new Set();
    for (const n of NPC) {
      const r = F.ROUTINE[n.id] && F.ROUTINE[n.id](s.day, s.per);
      n.map = r ? r[0] : null; n.here = !!r && r[0] === s.map;
      if (!r) continue;
      const m = F.maps[r[0]], sp = m.spots[r[1]] || [1, 1];
      let x = sp[0], y = sp[1], k = 0; while (used.has(r[0] + x + ',' + y) && k < 6) { x += 1; k++; }
      used.add(r[0] + x + ',' + y);
      Object.assign(n, { x, y, tx: x, ty: y, fx: x, fy: y, dir: r[2] || 0, moving: false, prog: 0, wander: r[1] === 'pre' && F.WANDER[n.id] ? F.WANDER[n.id] : null, wt: 1 + Math.random() * 2, emote: null });
    }
  }
  const here = () => NPC.filter(n => n.here);

  /* ---------- Effets : chiffres (mode test) et émotions au-dessus des têtes ---------- */
  const LAB = { vis: 'Visibilité', aff: 'Affection', est: 'Estime' };
  F.eff = (o, who, silent) => {
    const s = S(); let emo = null;
    for (const k in o) { const v = o[k]; if (!v) continue;
      if (k === 'rep') { s.rep = clamp(s.rep + v, 0, 100); if (s.opt.chiffres && !silent) toast((v > 0 ? '+' : '') + v + ' Réputation', v > 0 ? 'up' : 'down'); continue; }
      if (k === 'lien') { s.lien = clamp(s.lien + v, 0, 100); if (s.opt.chiffres && !silent) toast((v > 0 ? '+' : '') + v + ' Lien Élise–Aurèle', 'gold'); continue; }
      const [p, g] = k.split('.'); const R = s.r[p]; R[g] = clamp(R[g] + v, g === 'vis' ? 0 : -100, 100);
      if (s.opt.chiffres && !silent) toast((v > 0 ? '+' : '') + v + ' ' + LAB[g] + ' (' + (F.NP(p) ? F.NP(p).short : p) + ')', v > 0 ? 'up' : 'down');
      if (p === who) emo = emo || (g === 'aff' ? (v > 0 ? 'coeur' : 'colere') : g === 'est' ? (v > 0 ? 'etoile' : 'goutte') : 'excl');
    }
    if (who && F.NP(who)) F.NP(who).emote = { k: emo || 'note', t: performance.now() };
  };
  F.give = id => { const s = S(); s.inv[id] = (s.inv[id] || 0) + 1; toast('Dans votre sac : ' + F.ITEMS[id].nom, 'gold'); };
  F.take = id => { const s = S(); if (F.has(id)) s.inv[id]--; };
  F.has = id => (S().inv[id] || 0) > 0;
  F.openGate = () => { S().gate = true; toast('La grille du manoir est ouverte', 'gold'); };
  function toast(t, cls) { const d = document.createElement('div'); d.className = 'toast ' + (cls || ''); d.textContent = t; $('toasts').appendChild(d); setTimeout(() => d.remove(), 2600); }
  F.toast = toast;

  /* ---------- Cadeaux ---------- */
  F.giftable = () => Object.keys(F.ITEMS).filter(id => F.has(id) && F.ITEMS[id].cat === 'cadeau');
  F.giftMenu = id => { const W = F.NP(id); return F.N(null, 'Que voulez-vous offrir à ' + W.short + ' ?', F.giftable().map(it => F.C(F.ITEMS[it].nom + (S().inv[it] > 1 ? ' (×' + S().inv[it] + ')' : ''), () => giveGift(id, it))).concat([F.C('Rien, finalement', () => null)]), { fast: 1 }); };
  function giveGift(npc, id) {
    const s = S(), it = F.ITEMS[id], pr = F.PREFS[npc] || {}, k = npc + ':' + id, n = s.gifts[k] || 0, m = [1, .5, .25][Math.min(n, 2)], W = F.NP(npc);
    s.gifts[k] = n + 1; F.take(id);
    let sc = it.tags.reduce((a, t) => a + (pr[t] || 0), 0); if (id === 'billet') sc = s.f.billetQ || 0;
    const v = Math.round(sc * m);
    if (npc === 'elise') { s.f.eliseVu = s.day * 10 + s.per; const e = { 'elise.aff': v }; if (it.tags.includes('poésie') || it.tags.includes('livre')) e['elise.est'] = Math.round(6 * m); F.eff(e, 'elise');
      const line = id === 'billet' ? (sc >= 12 ? 'Elle lit le billet deux fois, puis le glisse contre son cœur, sans un mot.' : sc >= 4 ? '« C’est… charmant. » Elle sourit en le pliant.' : 'Elle lit, hausse un sourcil, puis éclate de rire. « Le bleu, c’est bien ? »') : n === 0 && id === 'rose' ? '« Une rose du jardin des Valcourt ? Vous êtes {entré|entrée} au manoir ?! »' : n === 0 && id === 'sonnets' ? '« Des sonnets… On dirait que vous lisez en moi. »' : sc > 0 ? (n ? '« Encore ? Vous allez finir par me gâter. »' : 'Elle accepte avec un vrai sourire.') : sc < 0 ? '« …Qu’est-ce que c’est censé vouloir dire ? »' : 'Elle accepte poliment.';
      return F.N(W, line); }
    if (['aurele', 'isaure', 'kael'].includes(npc)) { F.eff({ [npc + '.aff']: v }, npc); return F.N(W, sc > 4 ? '« Pour moi ? » Un sourire, enfin. « Merci. »' : sc > 0 ? '« Merci. »' : '« … Je n’en ferai rien, mais merci. »'); }
    if (v) F.eff({ rep: Math.max(1, Math.round(Math.abs(v) / 2)) * Math.sign(v) }, npc);
    return F.N(W, sc > 0 ? '« Oh ! C’est bien aimable à vous. »' : '« Euh… merci. »');
  }

  /* ---------- Garde-robe et miroir ---------- */
  F.armoire = () => { loadAtelier(); const s = S(), keys = Object.keys(F.OUTFITS).filter(k => !F.OUTFITS[k].locked || s.f.tenueBal).concat(AT ? ['atelier'] : []);
    return F.N(null, 'Votre armoire s’ouvre. Quelle tenue enfiler ?', keys.map(k => F.C((k === s.outfit ? '✓ ' : '') + G(F.outfit(k).nom) + ' — ' + F.outfit(k).tags.join(', '), () => { s.outfit = k; refreshPlayer(); return F.N(null, 'Vous enfilez : ' + G(F.outfit(k).nom) + '.', [F.C('Retour', F.armoire), F.C('Fermer', () => null)]); })).concat([F.C('Fermer', () => null)]), { fast: 1 }); };
  F.miroir = () => { const s = S(); player.dir = 0; return F.N(null, 'Le miroir : cheveux ' + HAIRS[s.hair][1] + ', coupe ' + STYLES[s.hstyle][1] + '.', [
    F.C('Couleur de cheveux suivante', () => { s.hair = (s.hair + 1) % HAIRS.length; refreshPlayer(); return F.miroir(); }),
    F.C('Coupe suivante', () => { s.hstyle = (s.hstyle + 1) % STYLES.length; refreshPlayer(); return F.miroir(); }),
    F.C('Teint suivant', () => { s.skin = (s.skin + 1) % SKINS.length; refreshPlayer(); return F.miroir(); }),
    F.C('Terminé', () => null)], { fast: 1 }); };

  /* ---------- Temps de la journée ---------- */
  F.canPass = () => S().opt.min === 0 || S().perT >= S().opt.min;
  let clocheShown = -1;
  F.nextPeriode = fromBed => {
    const s = S();
    if (s.day === 5 && s.per === 2 && s.map !== 'bal' && !s.f.fini) { F.finale(null, 0); return; }
    if (s.map === 'bal') return;
    flash(() => {
      if (s.per >= 3) { s.day++; s.per = 0; if (s.day > 5) { F.finale(null, 0); return; } warpNow('maison', 3, 3, 0); }
      else { s.per++; if (fromBed && s.per === 3) { /* sieste jusqu'à la nuit */ } }
      s.perT = 0; clocheShown = -1; s.gate = s.day === 5 && s.per === 2;
      F.onPeriode(); placeNPCs(); hideCloche();
      if (s.per === 0) carte('Jour ' + s.day + ' · ' + F.JOURS[s.day - 1]); else carte(F.PERIODES[s.per]);
      if (s.day === 5 && s.per === 2) toast('Le bal masqué commence au manoir !', 'gold');
      save(); hud();
    });
  };
  function carte(t) { const c = $('carte'); c.textContent = t; c.classList.remove('on'); void c.offsetWidth; c.classList.add('on'); }
  function showCloche() { const s = S(); if (s.map === 'bal' || clocheShown === s.day * 10 + s.per) return; clocheShown = s.day * 10 + s.per; const nx = s.per === 3 ? 'dormir jusqu’au lendemain' : 'passer ' + ['à l’après-midi', 'au soir', 'à la nuit'][s.per]; $('clocheT').textContent = 'Les cloches de Valcourt sonnent. Voulez-vous ' + nx + ' ?'; $('cloche').classList.add('on'); clearTimeout(showCloche.t); showCloche.t = setTimeout(hideCloche, 9000); }
  function hideCloche() { $('cloche').classList.remove('on'); }
  $('clocheOui').onclick = () => { hideCloche(); F.nextPeriode(); };
  $('clocheNon').onclick = hideCloche;

  /* ---------- Dialogue ---------- */
  F.N = (who, text, choices, o) => Object.assign({ who, text, choices }, o || {});
  F.C = (t, fn, cond) => ({ t, fn, cond });
  let dlg = null, modalOn = true, overlay = 0, held = [], warping = false;
  F.busy = on => { overlay = Math.max(0, overlay + (on ? 1 : -1)); held = []; setBusy(); };
  const busy = () => !!dlg || modalOn || overlay > 0 || warping;
  const pctx = $('dPort').getContext('2d');
  function setBusy() { document.body.classList.toggle('busy', !!dlg || modalOn || overlay > 0); }
  function open(node) {
    if (!node) { dlg = null; $('dlg').classList.remove('on'); setBusy(); hud(); return; }
    if (!dlg) held = [];
    const text = G(node.text);
    dlg = { node, text, shown: node.fast ? text.length : 0, sel: 0, vis: (node.choices || []).filter(c => c && (!c.cond || c.cond())), ready: false };
    $('dlg').classList.add('on'); setBusy();
    const w = node.who; $('dName').textContent = w ? w.name : ''; $('dName').style.display = w ? '' : 'none'; $('dPort').style.display = w ? '' : 'none';
    if (w) { pctx.imageSmoothingEnabled = false; pctx.clearRect(0, 0, 64, 64); pctx.drawImage(w.port || portrait(player.frames), 0, 0); }
    $('dText').className = w ? '' : 'nar'; $('dText').textContent = ''; $('dCh').innerHTML = ''; $('dMore').style.display = 'none'; typeTick(0);
  }
  F.open = open;
  function typeTick(dt) { if (!dlg || dlg.ready) return; const L = dlg.text.length; dlg.shown = Math.min(L, dlg.shown + dt * 80); $('dText').textContent = dlg.text.slice(0, Math.floor(dlg.shown)); if (dlg.shown >= L) showChoices(); }
  function showChoices() { dlg.ready = true; $('dText').textContent = dlg.text; if (dlg.vis.length) $('dCh').innerHTML = dlg.vis.map((c, i) => `<button class="ch${i === dlg.sel ? ' sel' : ''}" data-i="${i}">${esc(G(c.t))}</button>`).join(''); else $('dMore').style.display = 'block'; }
  function selMove(d) { if (!dlg || !dlg.ready || !dlg.vis.length) return; dlg.sel = (dlg.sel + d + dlg.vis.length) % dlg.vis.length; [...$('dCh').children].forEach((b, i) => b.classList.toggle('sel', i === dlg.sel)); }
  function pick(i) { const c = dlg.vis[i]; if (c) open(c.fn ? c.fn() : null); }
  function advance(confirm) { if (!dlg) return; if (!dlg.ready) { dlg.shown = dlg.text.length; showChoices(); return; } if (dlg.vis.length) { if (confirm) pick(dlg.sel); return; } open(dlg.node.next ? dlg.node.next() : null); }
  $('dCh').addEventListener('click', e => { const b = e.target.closest('.ch'); if (b) { e.stopPropagation(); pick(+b.dataset.i); } });
  $('dlg').addEventListener('click', () => advance(false));

  /* ---------- Monde ---------- */
  const M = () => F.maps[S().map];
  function occupied(x, y, self) { for (const o of [player, ...here()]) { if (o === self) continue; if ((o.x === x && o.y === y) || (o.moving && o.tx === x && o.ty === y)) return true; } return false; }
  function walkable(x, y, self) { const m = M(); if (x < 0 || y < 0 || x >= m.w || y >= m.h) return false; const t = m.map[y][x]; if (F.SOLID.has(t)) return false; if (t === T.GATE && !S().gate) return false; return !occupied(x, y, self); }
  function stepEnt(o, dt) { if (!o.moving) return; o.prog += dt * o.speed; if (o.prog >= 1) { o.x = o.tx; o.y = o.ty; o.moving = false; o.prog = 0; o.step ^= 1; o.just = true; } o.fx = o.x + (o.tx - o.x) * o.prog; o.fy = o.y + (o.ty - o.y) * o.prog; }
  function startMove(o, d) { const nx = o.x + DX[d], ny = o.y + DY[d]; o.dir = d; if (walkable(nx, ny, o)) { o.moving = true; o.tx = nx; o.ty = ny; o.prog = 0; return true; } return false; }
  function warpNow(to, x, y, dir) { const s = S(), wasBal = s.map === 'bal'; s.map = to; Object.assign(player, { x, y, tx: x, ty: y, fx: x, fy: y, dir, moving: false, prog: 0 }); placeNPCs(); if (to === 'bal' || wasBal) refreshPlayer(); initParticles(); }
  F.warp = (to, x, y, dir) => { if (warping) return; warping = true; held = []; $('fade').classList.add('on'); setTimeout(() => { warpNow(to, x, y, dir); $('fade').classList.remove('on'); warping = false; hud(); }, 240); };
  function flash(fn) { $('fade').classList.add('on'); warping = true; setTimeout(() => { fn(); $('fade').classList.remove('on'); warping = false; }, 260); }
  const heldDir = () => held.length ? held[held.length - 1] : null;
  function target() { if (player.moving) return null; const x = player.x + DX[player.dir], y = player.y + DY[player.dir]; const n = here().find(n => (n.x === x && n.y === y) || (n.moving && n.tx === x && n.ty === y)); if (n) return { npc: n, x: n.x, y: n.y }; const a = M().acts[x + ',' + y]; if (a && (!a.when || a.when())) return { x, y, fn: a.fn }; return null; }
  function interact() { if (busy()) return; const tg = target(); if (!tg) return; if (tg.npc) { const n = tg.npc; if (n.moving) { n.x = n.tx; n.y = n.ty; n.fx = n.x; n.fy = n.y; n.moving = false; n.prog = 0; } n.dir = OPP[player.dir]; open(F.TALK[n.id]()); } else open(tg.fn()); }

  function update(dt) {
    const s = S();
    typeTick(dt);
    if (!busy()) { s.perT += dt; if (F.canPass() && s.opt.min > 0) showCloche(); }
    stepEnt(player, dt); here().forEach(n => stepEnt(n, dt));
    const p = player;
    if (p.just) { const w = M().warps[p.x + ',' + p.y]; if (w && !w.bump) F.warp(w.to, w.x, w.y, w.dir); }
    if (!busy() && !p.moving) { const d = heldDir();
      if (d === null) p.turn = 0; else if (d !== p.dir && !p.just) { p.dir = d; p.turn = .09; } else if (p.turn > 0) p.turn -= dt;
      else if (!startMove(p, d)) { const w = M().warps[(p.x + DX[d]) + ',' + (p.y + DY[d])]; if (w && w.bump) F.warp(w.to, w.x, w.y, w.dir); } }
    p.just = false;
    for (const n of here()) { n.just = false; if (!n.wander || n.moving || dlg) continue; n.wt -= dt; if (n.wt > 0) continue; n.wt = 1.2 + Math.random() * 2.2; const d = Math.floor(Math.random() * 4), [x0, y0, x1, y1] = n.wander, nx = n.x + DX[d], ny = n.y + DY[d]; n.dir = d; if (Math.random() < .3 || nx < x0 || nx > x1 || ny < y0 || ny > y1) continue; startMove(n, d); }
    if (s.day === 2 && s.per === 2 && !s.f.complot && !busy()) { const is = F.NP('isaure'); if (is.here && Math.abs(is.x - p.x) + Math.abs(is.y - p.y) <= 3) open(F.TALK.isaure()); }
    updateParticles(dt);
    s.x = p.x; s.y = p.y; s.dir = p.dir;
    hudTime();
  }

  /* ---------- Ambiance : particules ---------- */
  let parts = [];
  function initParticles() { parts = []; const m = M(), s = S(); if (!s.opt.ambiance) return; if (!m.indoor && s.per < 2) for (let i = 0; i < (m.id === 'foret' ? 5 : 7); i++) parts.push({ k: 'pap', x: Math.random() * m.w * TS, y: Math.random() * m.h * TS, a: Math.random() * 6, c: ['#ffffff', '#f6d36a', '#c9a3f0', '#f29bbd'][i % 4] }); if (!m.indoor && s.per >= 2) for (let i = 0; i < (m.id === 'foret' ? 40 : 22); i++) parts.push({ k: 'luc', x: Math.random() * m.w * TS, y: Math.random() * m.h * TS, a: Math.random() * 6 }); if (m.leaves && s.per < 3) for (let i = 0; i < 16; i++) parts.push({ k: 'feu', x: Math.random() * m.w * TS, y: Math.random() * m.h * TS, a: Math.random() * 6 }); }
  let smokeT = 0;
  function updateParticles(dt) { const m = M(), s = S(); if (!s.opt.ambiance) return; for (const q of parts) { q.a += dt; if (q.k === 'pap') { q.x += Math.cos(q.a * .7) * 14 * dt + Math.sin(q.a * 3) * 8 * dt; q.y += Math.sin(q.a * .9) * 10 * dt; } else if (q.k === 'luc') { q.x += Math.sin(q.a * .8) * 6 * dt; q.y += Math.cos(q.a * .6) * 5 * dt; } else if (q.k === 'feu') { q.y += 18 * dt; q.x += Math.sin(q.a * 2) * 12 * dt; if (q.y > m.h * TS) q.y = -10; } else if (q.k === 'fum') { q.y -= 14 * dt; q.x += 6 * dt; q.life -= dt; } }
    parts = parts.filter(q => q.k !== 'fum' || q.life > 0); smokeT -= dt; if (smokeT <= 0 && (s.per < 3 || m.indoor === false)) { smokeT = .45; for (const c of m.smoke) parts.push({ k: 'fum', x: c.x + Math.random() * 4, y: c.y, a: 0, life: 3, r: 2 }); } }
  const EMO = { coeur: ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'], etoile: ['...#...', '..###..', '#######', '.#####.', '.##.##.', '#.....#'], colere: ['#.#.#.#', '.#####.', '##...##', '.#####.', '#.#.#.#', '.......'], excl: ['..##...', '..##...', '..##...', '..##...', '.......', '..##...'], goutte: ['...#...', '..###..', '.#####.', '.#####.', '..###..', '.......'], note: ['..####.', '..#..#.', '..#..#.', '###.###', '###.###', '.......'] };
  const EMOC = { coeur: '#ff5f8f', etoile: '#f2cf78', colere: '#e8483a', excl: '#ffffff', goutte: '#79c3ff', note: '#c9a3f0' };
  function drawEmote(ctx, n, now) { const e = n.emote; if (!e) return; const age = (now - e.t) / 1000; if (age > 1.8) { n.emote = null; return; } const X = Math.round(n.fx * TS) + 9, Y = Math.round(n.fy * TS) + TS - SH - 16 - Math.round(Math.min(age, .3) * 12); ctx.fillStyle = '#ffffff'; ctx.fillRect(X - 3, Y - 3, 13, 12); ctx.fillStyle = '#24182b'; ctx.fillRect(X - 3, Y + 9, 13, 1); ctx.fillRect(X + 2, Y + 10, 3, 2); const pat = EMO[e.k]; ctx.fillStyle = EMOC[e.k]; if (e.k === 'excl') ctx.fillStyle = '#e8483a'; pat.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') ctx.fillRect(X + i, Y + j, 1, 1); })); }

  /* ---------- Rendu ---------- */
  const cv = $('cv'), ctx = cv.getContext('2d'); let scale = 2;
  function resize() { const dpr = Math.min(3, window.devicePixelRatio || 1); cv.width = Math.floor(cv.clientWidth * dpr); cv.height = Math.floor(cv.clientHeight * dpr); scale = Math.max(1, Math.floor(Math.min(cv.width / (TS * 12), cv.height / (TS * 9)))); ctx.imageSmoothingEnabled = false; }
  function layout() { const touch = document.body.classList.contains('touch'), land = innerWidth > innerHeight; document.body.classList.toggle('land', touch && land); let b = 0, l = 0, r = 0; if (touch) { if (land) { l = 192; r = 132; } else b = 212; } const st = document.documentElement.style; st.setProperty('--top', $('topbar').offsetHeight + 'px'); st.setProperty('--bot', b + 'px'); st.setProperty('--l', l + 'px'); st.setProperty('--r', r + 'px'); resize(); hud(); }
  window.addEventListener('resize', layout);
  const frameOf = o => { const fr = o === player ? player.frames : (o.map === 'bal' ? o.framesBal : o.frames); return fr[o.dir][o.moving ? (o.prog < .5 ? (o.step ? 1 : 2) : 0) : 0]; };
  const TINT = { out: [['rgba(255,230,200,1)', .2], null, ['rgba(255,140,90,1)', .5], ['rgba(40,52,120,1)', .62]], in: [null, null, ['rgba(255,190,140,1)', .3], ['rgba(70,60,110,1)', .45]] };
  function draw(time) {
    const s = S(), m = M(), now = performance.now();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = m.indoor ? '#140a12' : '#1e3a24'; ctx.fillRect(0, 0, cv.width, cv.height);
    const sc = scale, vw = cv.width / sc, vh = cv.height / sc, pcx = player.fx * TS + TS / 2, pcy = player.fy * TS, WW = m.w * TS, HH = m.h * TS;
    const cx = s.opt.camera ? pcx - vw / 2 : (WW <= vw ? (WW - vw) / 2 : clamp(pcx - vw / 2, 0, WW - vw)), cy = s.opt.camera ? pcy - vh / 2 : (HH <= vh ? (HH - vh) / 2 : clamp(pcy - vh / 2, 0, HH - vh));
    const ox = Math.round(cx * sc), oy = Math.round(cy * sc);
    ctx.setTransform(sc, 0, 0, sc, -ox, -oy); ctx.imageSmoothingEnabled = false;
    ctx.drawImage(m.ground, 0, 0);
    const p = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    if (m.id === 'village') { const night = s.per >= 2;
      for (let y = 10; y <= 12; y++) for (let x = 14; x <= 16; x++) { const X = x * 32, Y = y * 32; p(X, Y, 32, 32, night ? '#3a6a9a' : '#4e9ad3'); for (let k = 0; k < 3; k++) p(X + ((k * 11 + x * 7) % 22), Y + ((k * 11 + Math.floor(time * 8) + x * 5) % 32), 8, 1, night ? '#6a9aca' : '#86c9ef'); }
      p(443, 315, 106, 6, '#b8b0a2'); p(443, 412, 106, 6, '#b8b0a2'); p(443, 315, 6, 103, '#b8b0a2'); p(543, 315, 6, 103, '#b8b0a2'); p(488, 356, 16, 22, '#d2cbbe'); p(486, 353, 20, 5, '#e9e3d8');
      for (let i = 0; i < 8; i++) { const a = (time * 1.1 + i / 8) % 1; p(Math.round(496 + Math.sin(i * 2.1) * 14 * a), Math.round(353 - Math.sin(a * Math.PI) * 14 + a * 14), 2, 2, '#e3f4ff'); }
      { const X = 480, Y = 256; p(X, Y - 8, 5, 40, '#5b566a'); p(X + 27, Y - 8, 5, 40, '#5b566a'); if (!s.gate) { for (const bx of [8, 13, 18, 23]) p(X + bx, Y, 2, 32, '#3c3748'); p(X + 5, Y + 6, 22, 3, '#3c3748'); p(X + 5, Y + 22, 22, 3, '#3c3748'); } }
      if (!s.f.toupie && (time * 1.6) % 1 < .6) { const X = 27 * 32 + 16, Y = 22 * 32 + 12; p(X, Y - 4, 1, 9, '#fff'); p(X - 4, Y, 9, 1, '#fff'); }
    }
    if (m.id === 'foret') { for (let y = 1; y < 21; y++) for (const x of [27, 28]) { if (m.map[y][x] !== T.STREAM) continue; const X = x * 32, Y = y * 32; for (let k = 0; k < 2; k++) p(X + 4 + ((k * 13 + y * 5) % 20), Y + ((k * 16 + Math.floor(time * 30) + y * 7) % 32), 6, 1, '#7fc0e8'); } }
    const list = m.statics.slice();
    if (m.stalls && s.day === 2 && s.per < 2) m.stalls.forEach(st => list.push({ k: st.y + .1, img: st.img, X: st.x * 32 - 16, Y: st.y * 32 - 24 }));
    for (const o of [player, ...here()]) list.push({ k: o.fy + .2, img: frameOf(o), X: Math.round(o.fx * TS) - 1, Y: Math.round(o.fy * TS) + TS - SH });
    if (m.id === 'bal') dancers.forEach((d, i) => { const a = time * .35 + i / dancers.length * Math.PI * 2, r = 2.6 + (i % 2) * .5, fx = 8.5 + Math.cos(a) * r * 1.4, fy = 7.6 + Math.sin(a) * r * .8, dir = Math.sin(a) > 0 ? 2 : 3; list.push({ k: fy + .2, img: d.frames[Math.abs(Math.cos(a)) > .7 ? (Math.cos(a) > 0 ? 0 : 1) : dir][Math.floor(time * 4 + i) % 3], X: Math.round(fx * TS), Y: Math.round(fy * TS) + TS - SH }); });
    list.sort((a, b) => a.k - b.k); for (const e of list) ctx.drawImage(e.img, e.X, e.Y);
    here().forEach(n => drawEmote(ctx, n, now));
    /* particules */
    if (s.opt.ambiance) for (const q of parts) { if (q.k === 'pap') { const f = Math.floor(q.a * 8) % 2; p(Math.round(q.x), Math.round(q.y), f ? 3 : 1, 2, q.c); p(Math.round(q.x) + (f ? 3 : 1), Math.round(q.y), f ? 3 : 1, 2, q.c); } else if (q.k === 'luc') { const b = (Math.sin(q.a * 3) + 1) / 2; if (b > .4) { p(Math.round(q.x), Math.round(q.y), 2, 2, `rgba(220,255,140,${b})`); p(Math.round(q.x) - 1, Math.round(q.y) - 1, 4, 4, `rgba(220,255,140,${b * .25})`); } } else if (q.k === 'feu') { p(Math.round(q.x), Math.round(q.y), 3, 2, ['#c98a3e', '#e2b04f', '#9a6428'][Math.floor(q.a) % 3]); } else if (q.k === 'fum') { const r = 2 + (3 - q.life) * 2.2; ctx.fillStyle = `rgba(220,220,225,${q.life / 3 * .5})`; ctx.fillRect(Math.round(q.x - r / 2), Math.round(q.y - r / 2), Math.round(r), Math.round(r)); } }
    /* fenêtres allumées */
    const night = s.per >= 2 || m.id === 'bal';
    if (night) for (const w of m.windows) { if (w.inside) { p(w.x, w.y, w.w, w.h, s.per === 3 ? '#1c2450' : '#e88a5a'); continue; } p(w.x, w.y, w.w, w.h, (Math.floor(w.x / 7 + w.y / 5) % 4) ? '#ffd27a' : '#f6b85a'); p(w.x + 1, w.y + 1, 3, 3, '#fff0c2'); }
    /* indicateur */
    if (!busy()) { const tg = target(); if (tg) { const n = tg.npc, X = Math.round((n ? n.fx : tg.x) * TS) + TS / 2 - 3, Y = (n ? Math.round(n.fy * TS) + TS - SH - 10 : tg.y * TS - 8) + Math.round(Math.sin(time * 5) * 2); p(X, Y - 1, 6, 9, '#24182b'); p(X - 1, Y + 1, 8, 5, '#24182b'); p(X + 1, Y, 4, 7, '#ffffff'); p(X, Y + 2, 6, 3, '#ffffff'); } }
    /* lumière du moment */
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const tint = m.id === 'bal' ? ['rgba(255,190,140,1)', .3] : TINT[m.indoor ? 'in' : 'out'][s.per];
    if (tint) { ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = tint[1]; ctx.fillStyle = tint[0]; ctx.fillRect(0, 0, cv.width, cv.height); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
    if (m.leaves) { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(150,190,160,1)'; ctx.globalAlpha = .28; ctx.fillRect(0, 0, cv.width, cv.height); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      if (s.per < 2) { ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const X = ((i * 397 + 120) % (m.w * TS)) * sc - ox, Y = ((i * 251 + 80) % (m.h * TS)) * sc - oy, r = (40 + (i % 3) * 14) * sc * (1 + Math.sin(time * .6 + i) * .08); if (X < -r || Y < -r || X > cv.width + r || Y > cv.height + r) continue; const g = ctx.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, 'rgba(255,240,180,.18)'); g.addColorStop(1, 'rgba(255,240,180,0)'); ctx.fillStyle = g; ctx.fillRect(X - r, Y - r, r * 2, r * 2); } ctx.globalCompositeOperation = 'source-over'; } }
    if (!m.indoor || m.id === 'bal') { const g = ctx.createRadialGradient(cv.width / 2, cv.height / 2, Math.min(cv.width, cv.height) * .35, cv.width / 2, cv.height / 2, Math.max(cv.width, cv.height) * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(10,4,16,${s.per >= 2 || m.leaves ? .45 : .18})`); ctx.fillStyle = g; ctx.fillRect(0, 0, cv.width, cv.height); }
    const glow = m.id === 'bal' ? .45 : s.per === 3 ? .55 : s.per === 2 ? .32 : 0;
    if (glow) { ctx.globalCompositeOperation = 'lighter'; const L = m.lights.concat(night ? m.windows.filter(w => !w.inside).map(w => ({ x: w.x + w.w / 2, y: w.y + w.h / 2, r: 34, c: '255,200,120' })) : []);
      for (const l of L) { const X = (l.x * sc) - ox, Y = (l.y * sc) - oy, r = l.r * sc * (1 + Math.sin(time * 3 + l.x) * .03); if (X < -r || Y < -r || X > cv.width + r || Y > cv.height + r) continue; const g = ctx.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(${l.c},${glow * (l.chandelier ? .6 : .5)})`); g.addColorStop(1, `rgba(${l.c},0)`); ctx.fillStyle = g; ctx.fillRect(X - r, Y - r, r * 2, r * 2); }
      ctx.globalCompositeOperation = 'source-over'; }
  }

  /* ---------- Interface ---------- */
  function hud() {
    const s = S(), narrow = innerWidth < 560;
    $('day').textContent = (narrow ? 'J' + s.day + ' · ' : 'Jour ' + s.day + ' · ') + F.PERIODES[s.per] + (narrow ? '' : ' — ' + F.JOURS[s.day - 1]);
    hudTime();
  }
  function hudTime() {
    const s = S(), b = $('bTemps'); if (!b) return;
    if (s.map === 'bal' || s.f.fini) { b.style.display = 'none'; return; } b.style.display = '';
    const nx = s.per === 3 ? 'Dormir' : 'Passer ' + ['à l’après-midi', 'au soir', 'à la nuit'][s.per];
    const ok = F.canPass(); b.classList.toggle('wait', !ok);
    const left = Math.max(0, Math.ceil(s.opt.min - s.perT));
    const txt = ok ? nx : (s.per === 3 ? 'Dormir' : F.PERIODES[s.per + 1]) + ' dans ' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
    if (b.textContent !== txt) b.textContent = txt;
    b.style.setProperty('--pc', (ok ? 100 : Math.round(s.perT / s.opt.min * 100)) + '%');
  }
  $('bTemps').onclick = () => { if (busy()) return; if (F.canPass()) F.nextPeriode(); else toast('Profitez encore un peu de ce moment…'); };

  function openModal(html, cls) { $('mCard').className = 'card' + (cls ? ' ' + cls : ''); $('mCard').innerHTML = html; $('modal').classList.add('on'); modalOn = true; held = []; setBusy(); const b = $('mCard').querySelector('[data-act=close],[data-act=start]'); if (b) b.focus(); }
  function closeModal() { $('modal').classList.remove('on'); modalOn = false; setBusy(); }
  /* Sac */
  let invTab = 'tout', invSel = null;
  const ICONS = {
    rose: p => { p(7, 8, 2, 7, '#3f8f47'); p(4, 4, 8, 4, '#fffaf3'); p(5, 3, 6, 6, '#fffaf3'); p(6, 5, 3, 2, '#efd2da'); }, toupie: p => { p(7, 1, 2, 3, '#8a5a36'); p(3, 4, 10, 3, '#e2584c'); p(4, 7, 8, 2, '#f2cf78'); p(5, 9, 6, 2, '#3f5e93'); p(7, 11, 2, 3, '#5a3b26'); },
    brioche: p => { p(3, 7, 10, 6, '#c98a3e'); p(4, 5, 8, 3, '#d99a4a'); p(6, 3, 4, 3, '#e0a85a'); }, sonnets: p => { p(3, 2, 10, 12, '#6b2f3f'); p(4, 2, 9, 11, '#7d3a4c'); p(6, 5, 5, 1, '#f2cf78'); p(6, 7, 5, 1, '#f2cf78'); },
    invitation: p => { p(2, 4, 12, 9, '#f6efe0'); p(3, 5, 10, 1, '#d9b45a'); p(7, 7, 3, 3, '#a8263a'); }, billet: p => { p(2, 4, 12, 9, '#fff6f0'); p(2, 4, 12, 1, '#f2c4d4'); p(7, 7, 3, 3, '#c0304a'); p(8, 6, 1, 1, '#ff7fa0'); },
    lettre: p => { p(3, 2, 10, 12, '#e8dcc4'); for (let i = 0; i < 4; i++) p(4, 4 + i * 2, 8, 1, '#5a4a3a'); p(9, 11, 3, 2, '#4a2a5e'); }, champignons: p => { p(3, 9, 10, 5, '#8a5a36'); p(4, 6, 4, 3, '#e2a84a'); p(9, 5, 4, 3, '#e2a84a'); p(5, 9, 2, 2, '#f4ead6'); p(10, 8, 2, 2, '#f4ead6'); },
    indigo: p => { p(4, 5, 8, 9, '#8d8577'); p(5, 3, 6, 3, '#6d6558'); p(5, 6, 6, 3, '#2a3a8a'); }, masque: p => { p(1, 5, 14, 5, '#f2e6f6'); p(3, 6, 3, 2, '#2a1424'); p(10, 6, 3, 2, '#2a1424'); p(13, 1, 2, 5, '#c9a3f0'); },
    broche: p => { p(3, 6, 10, 5, '#c8ccd6'); p(1, 7, 3, 3, '#c8ccd6'); p(10, 7, 2, 2, '#79d3c4'); p(13, 5, 2, 7, '#a8acb6'); },
    tenue: (p, c) => { p(3, 3, 10, 11, c); p(1, 4, 3, 6, c); p(12, 4, 3, 6, c); p(6, 3, 4, 2, K.shade(c, .4)); }
  };
  const iconCache = {};
  function icon(id, col) { const key = id + (col || ''); if (iconCache[key]) return iconCache[key]; const c = F.spr(18, 18, p => (ICONS[id] || ICONS.tenue)((a, b, w, h, cc) => p(a + 1, b + 1, w, h, cc), col || '#9a7ac8')); K.outline(c); return iconCache[key] = c.toDataURL(); }
  function invEntries() { const s = S(), L = []; for (const id in F.ITEMS) if (F.has(id)) L.push({ key: id, nom: F.ITEMS[id].nom, cat: F.ITEMS[id].cat, tags: F.ITEMS[id].tags, desc: F.ITEMS[id].desc, n: s.inv[id], icon: icon(id) });
    for (const k of Object.keys(F.OUTFITS).filter(k => !F.OUTFITS[k].locked || s.f.tenueBal).concat(AT ? ['atelier'] : [])) { const o = F.outfit(k); L.push({ key: 'tenue:' + k, nom: G(o.nom), cat: 'tenue', tags: o.tags, desc: k === s.outfit ? 'Vous la portez.' : 'Rangée dans votre armoire.', n: 1, icon: icon('tenue', o.col), worn: k === s.outfit }); } return L; }
  F.showInv = () => { if (dlg) return; loadAtelier(); const s = S(), L = invEntries().filter(e => invTab === 'tout' || e.cat === invTab); if (invSel && !L.find(e => e.key === invSel)) invSel = null; if (!invSel && L.length) invSel = L[0].key; const sel = L.find(e => e.key === invSel);
    const tabs = [['tout', 'Tout'], ['cadeau', 'Cadeaux'], ['quete', 'Quête'], ['tenue', 'Tenues']].map(([k, l]) => `<button class="tab${k === invTab ? ' on' : ''}" data-act="tab:${k}">${l}</button>`).join('');
    const grid = L.map(e => `<button class="it${e.key === invSel ? ' on' : ''}" data-act="item:${esc(e.key)}" aria-label="${esc(e.nom)}"><img src="${e.icon}" alt="">${e.n > 1 ? `<b>${e.n}</b>` : ''}${e.worn ? '<i>portée</i>' : ''}</button>`).join('') || '<p class="sm">Rien pour l’instant.</p>';
    let det = ''; if (sel) { let action = sel.cat === 'tenue' ? (sel.worn ? '<p class="sm">Vous la portez.</p>' : s.map === 'maison' ? `<button class="go" data-act="wear:${sel.key.slice(6)}">Porter cette tenue</button>` : '<p class="sm">Pour vous changer, rentrez chez vous.</p>') : sel.cat === 'cadeau' ? '<p class="sm">À offrir : « Offrir un objet… » en parlant à quelqu’un. Chacun a ses goûts.</p>' : '<p class="sm">Objet de quête.</p>'; det = `<div class="det"><img src="${sel.icon}" alt=""><div><h3>${esc(sel.nom)}</h3><p>${esc(sel.desc)}</p><p class="chips">${sel.tags.map(t => `<span>${esc(t)}</span>`).join('')}</p>${action}</div></div>`; }
    openModal(`<div class="invh"><h2>Sac</h2><button class="x" data-act="close" aria-label="Fermer">✕</button></div><div class="tabs">${tabs}</div><div class="grid">${grid}</div>${det}`, 'wide'); };
  /* Carnet : roman, rumeurs, relations, calendrier */
  let carTab = 'roman';
  const hsh = i => (Math.imul(i + 7, 2654435761) >>> 0) / 4294967296;
  function relWords() { const s = S(), r = s.r, e = r.elise;
    const el = e.vis < 20 ? 'Ne vous a pas encore {remarqué|remarquée}' : e.aff <= -40 ? 'Vous déteste' : e.aff < -10 ? 'Vous évite' : e.aff < 10 ? 'Polie, sans plus' : e.aff < 30 ? 'Vous apprécie' : e.aff < 50 ? 'Rougit en vous voyant' : 'Vous cherche des yeux partout';
    const au = r.aurele.aff < -20 ? 'Vous voit en rival' : r.aurele.aff < 10 ? 'Poli' : r.aurele.aff < 30 ? 'Bienveillant' : 'Vous considère comme un{|e} ami{|e}';
    const is = r.isaure.aff < -10 ? 'Méprisante' : r.isaure.aff < 15 ? 'Méfiante' : r.isaure.aff < 30 ? 'Intriguée' : r.isaure.aff < 45 ? 'Vous fait confiance' : 'Vous a {adopté|adoptée}';
    const ka = r.kael.aff < 10 ? 'Mystérieux' : r.kael.aff < 25 ? 'Curieux de vous' : r.kael.aff < 45 ? 'Complice' : 'Fasciné';
    const li = s.lien >= 55 ? 'solide, comme dans le roman' : s.lien >= 40 ? 'se fissure' : 'en péril';
    return [['Élise', el, s.opt.chiffres ? `vis ${e.vis} · aff ${e.aff} · est ${e.est}` : ''], ['Aurèle', au, s.opt.chiffres ? 'aff ' + r.aurele.aff : ''], ['Isaure', is, s.opt.chiffres ? 'aff ' + r.isaure.aff : ''], ['Le voyageur', ka, s.opt.chiffres ? 'aff ' + r.kael.aff : ''], ['Le couple du roman', li, s.opt.chiffres ? 'lien ' + s.lien : ''], ['Le village', s.rep >= 30 ? 'Vous connaît et vous apprécie' : s.rep >= 10 ? 'Commence à vous connaître' : 'Ne sait pas qui vous êtes', s.opt.chiffres ? 'rép. ' + s.rep : '']]; }
  F.showCarnet = tab => { if (dlg) return; carTab = tab || carTab; const s = S(); let body = '';
    if (carTab === 'roman') { const d = F.feuilletRoman(); body = F.FILS.map((fl, k) => { const dv = d[k], w = fl.texte.split(' '), torn = dv >= .8, cut = torn ? Math.floor(w.length * .4) : w.length; let t = ''; for (let i = 0; i < cut; i++) t += `<span class="${dv >= .12 && hsh(i + k * 50) < dv ? 'blur' : ''}">${esc(w[i])}</span> `; if (torn) t += '<span class="torn">La suite a été arrachée.</span>'; return `<div class="page"><p class="bk">La Rose et l’Épée</p><h3>${esc(fl.titre)}</h3><p>${t}</p><p class="st">${dv < .12 ? 'Net. L’histoire suit son cours.' : dv < .45 ? 'Quelques mots se sont troublés…' : dv < .8 ? 'Taché, illisible par endroits.' : 'La suite n’est plus écrite.'}${s.opt.chiffres ? ' (' + Math.round(dv * 100) + ' %)' : ''}</p></div>`; }).join(''); }
    else if (carTab === 'rumeurs') body = s.rumeurs.length ? '<ul class="rum">' + s.rumeurs.map(r => `<li><b>J${r.d} · ${F.PERIODES[r.p]}</b> ${esc(r.t)}</li>`).join('') + '</ul>' : '<p class="sm">Écoutez Marthe, Margot ou Guillemette : les rumeurs sont votre seule boussole.</p>';
    else if (carTab === 'relations') body = '<div class="rel">' + relWords().map(([a, b, c]) => `<div><b>${esc(a)}</b><span>${esc(G(b))}</span>${c ? `<i>${esc(c)}</i>` : ''}</div>`).join('') + '</div><p class="sm">Les mots changent avec vos actes. Les chiffres n’apparaissent qu’en mode test (Options).</p>';
    else body = '<div class="cal">' + F.JOURS.map((j, i) => `<div class="${i + 1 === s.day ? 'on' : ''}"><b>Jour ${i + 1}</b><span>${esc(j)}</span><i>${esc(['Rencontrer les personnages du roman.', 'Marché sur la place. Le soir, Isaure complote quelque part au village…', 'Chasse royale en forêt : concours de tir, et une lettre dans le vieux chêne.', 'L’après-midi, Léon se perd en forêt. Aurèle le retrouvera à la nuit.', 'Le soir, bal masqué au manoir : invitation ou loup de Margot obligatoire.'][i])}</i></div>`).join('') + '</div>';
    const tabs = [['roman', 'Roman'], ['rumeurs', 'Rumeurs'], ['relations', 'Relations'], ['calendrier', 'Calendrier']].map(([k, l]) => `<button class="tab${k === carTab ? ' on' : ''}" data-act="car:${k}">${l}</button>`).join('');
    openModal(`<div class="invh"><h2>Carnet</h2><button class="x" data-act="close" aria-label="Fermer">✕</button></div><div class="tabs">${tabs}</div>${body}`, 'wide'); };
  F.showRoman = () => F.showCarnet('roman');
  function showOptions() { const o = S().opt; openModal(`<div class="invh"><h2>Options</h2><button class="x" data-act="close" aria-label="Fermer">✕</button></div>
    <label class="optl"><input type="checkbox" data-opt="chiffres" ${o.chiffres ? 'checked' : ''}> Mode test : afficher les chiffres des jauges</label>
    <label class="optl"><input type="checkbox" data-opt="camera" ${o.camera ? 'checked' : ''}> Caméra toujours centrée sur le personnage</label>
    <label class="optl"><input type="checkbox" data-opt="ambiance" ${o.ambiance ? 'checked' : ''}> Effets d’ambiance (papillons, lucioles, fumée)</label>
    <p style="margin:14px 0 6px;font-weight:800">Durée minimale d’un moment de la journée</p>
    <div class="tabs">${[[30, '30 s'], [60, '1 min'], [120, '2 min'], [0, 'Libre']].map(([v, l]) => `<button class="tab${o.min === v ? ' on' : ''}" data-act="min:${v}">${l}</button>`).join('')}</div>
    <p class="sm">Le temps n’avance que si vous le décidez : après cette durée d’exploration, les cloches proposent de passer au moment suivant.</p>
    <p style="margin-top:16px"><a class="btn" href="../atelier.html">Atelier de sprites</a> <a class="btn" href="../index.html">Version principale</a></p>
    <button class="go danger" data-act="reset">Recommencer une partie</button>`); }
  F.resume = (titre, fils, d) => { const s = S(); s.f.fini = 1; try { localStorage.removeItem(SAVE); } catch (e) { /* rien */ }
    openModal(`<p class="lede">Soir du jour 5 · le bal masqué</p><h1 class="sm2">${esc(G(titre))}</h1><div class="sum">${fils.map(([a, b]) => `<span>${esc(a)}</span><b>${esc(G(b))}</b>`).join('')}</div>
    <p class="sm" style="margin-top:10px">Divergence du roman : cœur ${d[0]} %, intrigue ${d[1]} %, village ${d[2]} %.</p>
    <p class="sm">Une douzaine de fins possibles : tenue, lettre, Léon, Isaure, le voyageur, la danse… Essayez un autre chemin.</p><button class="go" data-act="reset">Rejouer</button>`); };
  $('modal').addEventListener('click', e => { const b = e.target.closest('[data-act]'); const ch = e.target.closest('[data-opt]'); if (ch && e.target.tagName === 'INPUT') { S().opt[ch.dataset.opt] = ch.checked; if (ch.dataset.opt === 'ambiance') initParticles(); save(); return; } if (!b) return; const a = b.dataset.act;
    if (a === 'close') { closeModal(); return; }
    if (a === 'start') { closeModal(); newGame(); return; }
    if (a === 'cont') { closeModal(); return; }
    if (a === 'reset') { closeModal(); intro(); return; }
    if (a.startsWith('tab:')) { invTab = a.slice(4); invSel = null; F.showInv(); return; }
    if (a.startsWith('item:')) { invSel = a.slice(5); F.showInv(); return; }
    if (a.startsWith('wear:')) { S().outfit = a.slice(5); refreshPlayer(); toast('Vous enfilez : ' + G(F.outfit().nom), 'gold'); F.showInv(); return; }
    if (a.startsWith('car:')) { F.showCarnet(a.slice(4)); return; }
    if (a.startsWith('min:')) { S().opt.min = +a.slice(4); save(); showOptions(); return; }
    if (a.startsWith('g:')) { pendingG = a.slice(2); drawIntro(); } });
  $('bSac').onclick = () => { if (!busy()) F.showInv(); };
  $('bCarnet').onclick = () => { if (!busy()) F.showCarnet(); };
  $('bOpt').onclick = () => { if (!busy()) showOptions(); };

  /* ---------- Sauvegarde, intro ---------- */
  function save() { try { if (!S().f.fini) localStorage.setItem(SAVE, JSON.stringify(S())); } catch (e) { /* stockage indisponible */ } }
  function loadSave() { try { const j = JSON.parse(localStorage.getItem(SAVE) || 'null'); return j && j.r ? j : null; } catch (e) { return null; } }
  let pendingG = 'h';
  function previewFrames(g) { const s = fresh(g); return K.generate(K.compose(playerLayers(s, false).ls), { slim: g === 'f' }).frames; }
  function drawIntro() { const a = $('artE'), b = $('artP'); if (!a || !b) return; const ax = a.getContext('2d'), bx = b.getContext('2d'); ax.clearRect(0, 0, 34, 73); bx.clearRect(0, 0, 34, 73); ax.drawImage(F.NP('elise').frames[0][0], 0, 0); bx.drawImage(previewFrames(pendingG)[0][0], 0, 0); $('gH').classList.toggle('on', pendingG === 'h'); $('gF').classList.toggle('on', pendingG === 'f'); }
  function intro() { const sv = loadSave(); openModal(`<div class="art"><figure><canvas id="artE" width="34" height="73"></canvas>Élise</figure><figure><canvas id="artP" width="34" height="73"></canvas>Vous</figure></div>
    <h1>Le Figurant</h1><p class="lede">Version d’essai · cinq jours avant le bal masqué</p>
    <p>Vous êtes un simple figurant du roman <i>La Rose et l’Épée</i>. Vous connaissez la fin : Élise épousera Aurèle, la méchante Isaure sera chassée. Mais un figurant n’est pas obligé de rester à sa place…</p>
    <p style="margin-bottom:0;font-weight:800">Votre personnage</p><div class="gsel"><button class="gb" data-act="g:h" id="gH">Homme</button><button class="gb" data-act="g:f" id="gF">Femme</button></div>
    <p class="keys">Flèches ou ZQSD pour marcher, E ou Espace pour parler. I : sac, C : carnet. Le temps n’avance que quand vous le décidez (bouton en haut, ou les cloches).</p>
    ${sv ? `<button class="go" id="contBtn" data-act="cont">Continuer : jour ${sv.day}, ${F.PERIODES[sv.per].toLowerCase()}</button>` : ''}
    <button class="go ${sv ? 'alt' : ''}" data-act="start">Nouvelle partie</button>`);
    if (sv) { $('contBtn').onclick = () => { F.S = Object.assign(fresh(sv.genre), sv); placeNPCs(); warpNow(F.S.map, F.S.x, F.S.y, F.S.dir); refreshPlayer(); initParticles(); closeModal(); hud(); }; }
    pendingG = sv ? sv.genre : 'h'; drawIntro(); }
  function newGame() { F.S = fresh(pendingG); F.S.opt = Object.assign(F.S.opt, {}); refreshPlayer(); warpNow('maison', 3, 3, 0); hud(); F.planche('prologue', () => { carte('Jour 1 · ' + F.JOURS[0]); save(); }); }

  /* ---------- Entrées ---------- */
  const KD = { arrowdown: 0, s: 0, arrowup: 1, z: 1, w: 1, arrowleft: 2, q: 2, a: 2, arrowright: 3, d: 3 };
  window.addEventListener('keydown', e => { const k = e.key.toLowerCase();
    if (overlay > 0) return;
    if (modalOn) { if ((k === 'escape') && !e.repeat) { const b = $('mCard').querySelector('[data-act=close]'); if (b) b.click(); } return; }
    if (dlg) { if (k in KD && KD[k] < 2) selMove(KD[k] === 0 ? 1 : -1); else if ((k === 'enter' || k === ' ' || k === 'e') && !e.repeat) advance(true); else if (k === 'escape' && dlg.ready && !dlg.vis.length) advance(false); e.preventDefault(); return; }
    if (k in KD) { if (!held.includes(KD[k])) held.push(KD[k]); e.preventDefault(); }
    else if ((k === 'e' || k === ' ' || k === 'enter') && !e.repeat) { interact(); e.preventDefault(); }
    else if (k === 'i') F.showInv(); else if (k === 'c' || k === 'r') F.showCarnet(); });
  window.addEventListener('keyup', e => { const k = e.key.toLowerCase(); if (k in KD) held = held.filter(d => d !== KD[k]); });
  window.addEventListener('blur', () => { held = []; });
  window.addEventListener('focus', loadAtelier);
  document.querySelectorAll('.pd').forEach(b => { const d = +b.dataset.d, up = () => { held = held.filter(x => x !== d); };
    b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (_) { /* rien */ } if (!held.includes(d)) held.push(d); });
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up); b.addEventListener('contextmenu', e => e.preventDefault()); });
  $('abtn').addEventListener('pointerdown', e => { e.preventDefault(); interact(); });
  if (window.matchMedia && matchMedia('(pointer:coarse)').matches) document.body.classList.add('touch');
  window.addEventListener('touchstart', () => { if (!document.body.classList.contains('touch')) { document.body.classList.add('touch'); layout(); } }, { once: true, passive: true });

  /* ---------- Démarrage ---------- */
  F.setupLieux(); loadAtelier(); refreshPlayer(); placeNPCs(); warpNow('maison', 3, 3, 0);
  layout(); intro();
  let last = performance.now();
  function loop(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; update(dt); draw(t / 1000); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);
  F._debug = { player, NPC, placeNPCs, warpNow };
})();
