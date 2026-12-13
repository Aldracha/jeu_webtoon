/* Nouveaux calques de vêtements et d'accessoires pour l'essai (ajoutés à SkinKit.paint). */
(function () {
  const K = SkinKit, P = K.paint, sh = K.shade, wrap = K.wrap, band = K.band;
  const Pt = slim => K.Painter(slim);

  /* Tenue de chasse : pourpoint vert, ceinture, brassards de cuir. */
  P.chasse = o => {
    const p = Pt(o.slim), c = o.color || '#3f6b3a', t = o.trim || '#8a5a36';
    wrap(p, 'body', 0, c); p.px('body', 'front', 0, 4, 0, 8, 2, sh(c, .25));
    band(p, 'body', 0, 16, 3, '#5a3b26'); p.px('body', 'front', 0, 6, 16, 4, 3, '#c9a25a');
    p.px('body', 'front', 0, 2, 2, 2, 14, sh(c, -.18)); p.px('body', 'front', 0, 12, 2, 2, 14, sh(c, -.18));
    for (const a of ['rarm', 'larm']) { wrap(p, a, 0, c, 0, 12); wrap(p, a, 0, t, 12, 20); band(p, a, 0, 12, 1, sh(t, -.3)); }
    return p.c;
  };
  P.bottes = o => {
    const p = Pt(o.slim), c = o.color || '#6b5a48', b = o.boots || '#4a3020';
    for (const l of ['rleg', 'lleg']) { wrap(p, l, 0, c, 0, 12); wrap(p, l, 0, b, 12, 24); band(p, l, 0, 12, 1, sh(b, .25)); }
    return p.c;
  };
  /* Cape : surcouche du dos, des côtés et du dessus des épaules. */
  P.cape = o => {
    const p = Pt(o.slim), c = o.color || '#7d1f43', d = sh(c, -.22), l = o.lining || sh(c, .3);
    p.px('body', 'back', 1, 0, 0, 16, 24, c); p.px('body', 'back', 1, 0, 23, 16, 1, d);
    for (let x = 3; x < 16; x += 4) p.px('body', 'back', 1, x, 4, 1, 19, d);
    p.px('body', 'right', 1, 0, 0, 3, 24, c); p.px('body', 'left', 1, 5, 0, 3, 24, c);
    p.px('body', 'top', 1, 0, 0, 16, 8, c);
    p.px('body', 'front', 1, 0, 0, 3, 3, l); p.px('body', 'front', 1, 13, 0, 3, 3, l); p.px('body', 'front', 1, 7, 1, 2, 2, o.clasp || '#f2cf78');
    for (const a of ['rarm', 'larm']) p.px(a, 'back', 1, 0, 0, p.size(a, 'back')[0], 22, c);
    return p.c;
  };
  /* Loup de bal masqué : bandeau sur les yeux, trous laissés vides. */
  P.masque = o => {
    const p = Pt(o.slim), c = o.color || '#f2f2f2', t = o.trim || '#f2cf78', h = 'head';
    p.px(h, 'front', 1, 1, 6, 14, 5, c); p.px(h, 'front', 1, 1, 6, 14, 1, t); p.px(h, 'front', 1, 1, 10, 14, 1, sh(c, -.25));
    p.clear(h, 'front', 1, 3, 8, 3, 2); p.clear(h, 'front', 1, 10, 8, 3, 2);
    p.px(h, 'front', 1, 7, 8, 2, 3, sh(c, -.1));
    if (o.plume) { p.px(h, 'front', 1, 14, 2, 2, 5, o.plume); p.px(h, 'front', 1, 15, 0, 1, 3, sh(o.plume, .3)); }
    for (const k of ['right', 'left']) p.px(h, k, 1, k === 'right' ? 12 : 0, 6, 4, 3, c);
    return p.c;
  };
  /* Chapeau à plume. */
  P.chapeau = o => {
    const p = Pt(o.slim), c = o.color || '#2b2a40', pl = o.plume || '#f29bbd', h = 'head';
    p.face(h, 'top', 1, c); p.px(h, 'top', 1, 3, 3, 10, 10, sh(c, .12));
    p.px(h, 'front', 1, 0, 0, 16, 4, c); p.px(h, 'front', 1, 0, 3, 16, 1, sh(c, -.3)); p.px(h, 'front', 1, 3, 2, 10, 1, o.band || '#c9a25a');
    p.px(h, 'back', 1, 0, 0, 16, 4, c);
    for (const k of ['right', 'left']) p.px(h, k, 1, 0, 0, 16, 4, sh(c, -.08));
    p.px(h, 'right', 1, 2, 0, 9, 2, pl); p.px(h, 'right', 1, 1, 2, 4, 1, sh(pl, -.2));
    p.px(h, 'front', 1, 1, 0, 3, 2, pl);
    return p.c;
  };
  P.diademe = o => {
    const p = Pt(o.slim), g = o.color || '#f2cf78', h = 'head';
    p.px(h, 'front', 1, 3, 2, 10, 1, g); p.px(h, 'front', 1, 7, 1, 2, 2, o.gem || '#8fd3ff'); p.px(h, 'front', 1, 7, 1, 1, 1, '#ffffff');
    for (const k of ['right', 'left']) p.px(h, k, 1, 0, 2, 16, 1, g);
    return p.c;
  };
  /* Cuirasse légère du chevalier. */
  P.cuirasse = o => {
    const p = Pt(o.slim), m = o.color || '#c8ccd6', d = sh(m, -.3), l = sh(m, .35);
    for (const k of ['front', 'back']) { p.px('body', k, 1, 2, 2, 12, 14, m); p.px('body', k, 1, 2, 2, 12, 1, l); p.px('body', k, 1, 7, 3, 2, 12, sh(m, -.12)); }
    p.px('body', 'front', 1, 4, 5, 1, 1, d); p.px('body', 'front', 1, 11, 5, 1, 1, d); p.px('body', 'front', 1, 7, 8, 2, 4, o.crest || '#7d1f43');
    for (const a of ['rarm', 'larm']) p.px(a, 'front', 1, 0, 0, p.size(a, 'front')[0], 5, m);
    return p.c;
  };
  /* Capuche de l'herboriste. */
  P.capuche = o => {
    const p = Pt(o.slim), c = o.color || '#5f6b3a', d = sh(c, -.25), h = 'head';
    p.face(h, 'top', 1, c); p.px(h, 'back', 1, 0, 0, 16, 16, c); p.px(h, 'back', 1, 0, 15, 16, 1, d);
    for (const k of ['right', 'left']) p.px(h, k, 1, 0, 0, 16, 16, sh(c, -.08));
    p.px(h, 'front', 1, 0, 0, 16, 4, c); p.px(h, 'front', 1, 0, 4, 2, 12, c); p.px(h, 'front', 1, 14, 4, 2, 12, c); p.px(h, 'front', 1, 2, 4, 12, 1, d);
    return p.c;
  };
  /* Robe de bal : robe + broderies + volants. */
  P.robeBal = o => {
    const p = Pt(o.slim), c = o.color || '#c4e2f6', t = o.trim || '#f2cf78';
    const base = P.dress({ slim: o.slim, color: c, trim: t, embroidery: t });
    p.x.drawImage(base, 0, 0);
    for (const l of ['rleg', 'lleg']) { band(p, l, 1, 8, 1, t); band(p, l, 1, 15, 1, t); band(p, l, 1, 22, 2, sh(c, -.15)); }
    p.px('body', 'front', 1, 3, 2, 10, 1, '#ffffff');
    return p.c;
  };
})();
