/* Lieux interactifs, bal masqué et fins. */
(function () {
  const F = window.F = window.F || {};
  const N = (who, text, choices, o) => Object.assign({ who, text, choices }, o || {}), C = (t, fn, cond) => ({ t, fn, cond }), NP = id => F.NP(id), S = () => F.S;
  const later = fn => setTimeout(fn, 60);

  F.PL.invitation = [
    { bg: 'fontaine', h: 160, chars: [{ id: 'elise', x: 62, y: 92, s: 2, dir: 2 }, { id: 'joueur', x: 26, y: 92, s: 2, dir: 3 }], bulles: [{ k: 'narr', t: 'Elle hésite. Longtemps.', x: 6, y: 8 }] },
    { bg: 'rose', h: 200, gros: { id: 'elise', s: 4 }, fx: 'rougeur', bulles: [{ who: 'elise', t: '« Venez au bal. Je… voudrais vous y voir. Même si ce n’est pas prévu. »', x: 6, y: 66 }] },
    { bg: 'parchemin', h: 120, fx: 'eclats', bulles: [{ k: 'narr', t: 'Un carton doré au sceau des Valcourt. Dans votre exemplaire du roman, une page vient de se troubler.', x: 8, y: 20 }] }
  ];

  /* ---------- Lieux ---------- */
  F.setupLieux = () => {
    const M = F.maps, V = M.village, Fo = M.foret, I = M.maison, B = M.bal, act = F.act;
    act(V, 5, 13, () => N(null, 'La boulangerie de Marthe. Ça sent le pain chaud.'));
    act(V, 24, 13, () => NP('margot').here ? N(null, 'Margot travaille devant sa boutique.') : N(null, 'L’atelier de Margot, couturière. « Fermé : je livre au manoir. »'));
    act(V, 5, 19, () => { F.warp('maison', 5, 7, 1); return null; });
    act(V, 24, 19, () => N(null, 'La librairie d’Anselme. Une pancarte : « Fermé, je suis juste devant. »'));
    act(V, 15, 4, () => F.porteManoir());
    [[11, 6], [12, 6], [18, 6], [19, 6]].forEach(([x, y]) => act(V, x, y, () => { const s = S(); if (s.f.rose === s.day) return N(null, 'Une rose par jour. Le jardinier compte.'); s.f.rose = s.day; F.give('rose'); return N(null, 'Vous cueillez une rose blanche.'); }));
    for (let y = 10; y <= 12; y++) for (let x = 14; x <= 16; x++) act(V, x, y, () => N(null, S().per === 3 ? 'La lune tremble dans l’eau de la fontaine.' : 'L’eau est claire. Quelques pièces au fond : des vœux de figurants.', S().per >= 2 ? [C('Faire un vœu', () => { F.eff({ rep: 1 }); return N(null, 'Vous lancez une pièce. Elle tombe à côté des autres, sans bruit.'); }), C('Partir', () => null)] : null));
    act(V, 15, 8, () => { NP('bastien') && (NP('bastien').dir = 2); return F.TALK.bastien(); }, () => !S().gate && NP('bastien') && NP('bastien').here);
    act(V, 27, 22, () => { S().f.toupie = 1; F.give('toupie'); return N(null, 'Entre les tiges, une petite toupie en bois peint.'); }, () => !S().f.toupie);
    /* Forêt */
    [[15, 5], [16, 5], [17, 5]].forEach(([x, y]) => act(Fo, x, y, () => F.chene()));
    [[30, 6], [31, 6]].forEach(([x, y]) => act(Fo, x, y, () => NP('agathe').here ? F.TALK.agathe() : N(null, 'La hutte de Mère Agathe. Des herbes sèchent au-dessus de la porte.')));
    [[23, 6], [24, 6], [25, 6]].forEach(([x, y]) => act(Fo, x, y, () => S().day === 3 ? N(null, 'Les cibles du concours. Parlez à Aurèle pour le défier.') : N(null, 'Des cibles de paille, criblées de flèches.')));
    [[6, 6], [9, 15], [19, 17], [24, 16], [10, 4], [31, 17], [29, 15]].forEach(([x, y]) => act(Fo, x, y, () => { const s = S(); if (s.f['baie' + x] === s.day) return N(null, 'Plus rien à cueillir ici aujourd’hui.'); s.f['baie' + x] = s.day; if ((x + y + s.day) % 3 === 0) { F.give('champignons'); return N(null, 'Au pied du buisson, des girolles !'); } return N(null, 'Des mûres encore vertes. Un merle vous regarde, vexé.'); }));
    /* Maison */
    [[1, 2], [2, 2], [1, 3], [2, 3]].forEach(([x, y]) => act(I, x, y, () => F.litAct()));
    act(I, 8, 2, () => F.armoire()); act(I, 6, 1, () => F.miroir());
    act(I, 9, 2, () => N(null, 'Votre exemplaire de La Rose et l’Épée. Les pages bougent quand on ne les regarde pas.', [C('Le lire', () => { later(F.showRoman); return null; }), C('Le reposer', () => null)]));
    [[5, 5], [6, 5]].forEach(([x, y]) => act(I, x, y, () => N(null, 'Une table, une chandelle, de l’encre.', [C('Écrire un billet doux à Élise', () => { if (F.has('billet')) return N(null, 'Vous avez déjà un billet cacheté.'); later(() => F.mini.billet()); return null; }), F.has('lettre') ? C('Brûler la lettre anonyme à la chandelle', () => F.lettreA('bruler')) : null, C('Ne rien faire', () => null)].filter(Boolean))));
    act(I, 9, 7, () => { later(F.showInv); return null; });
    /* Bal */
    act(B, 4, 4, () => F.ouvrirBal()); act(B, 3, 4, () => F.ouvrirBal()); act(B, 3, 3, () => F.ouvrirBal());
  };

  F.chene = () => {
    const s = S();
    if (s.f.lettre) return N(null, 'Le creux du vieux chêne est vide. Un écureuil vous fixe d’un air entendu.');
    if (s.day === 3 && s.per < 2) { s.f.lettre = 'joueur'; F.give('lettre'); F.fil('intrigue', .5); F.rumeur('Vous avez trouvé la lettre d’Isaure dans le vieux chêne, avant Aurèle.'); later(() => F.planche('lettre')); return null; }
    return N(null, s.f.complot ? 'Le vieux chêne. Isaure a parlé d’y cacher une lettre pendant la chasse (jour 3).' : 'Un chêne immense, creusé par les ans. Il a l’air de garder des secrets.');
  };

  F.litAct = () => {
    const s = S();
    if (s.per < 3) return N(null, 'Votre lit. Il est encore tôt pour dormir.', [C('Faire une sieste jusqu’au moment suivant', () => { F.nextPeriode(true); return null; }, () => F.canPass()), C('Pas maintenant', () => null)]);
    return N(null, 'Dormir jusqu’au lendemain ?', [C('Dormir', () => { F.nextPeriode(true); return null; }), C('Pas encore', () => null)]);
  };

  F.porteManoir = () => {
    const s = S();
    if (!(s.day === 5 && s.per === 2)) return N(null, 'Les lourdes portes du manoir sont closes.');
    const masque = F.has('masque'), inv = s.f.invite;
    if (!inv && !masque) return N(null, 'Le majordome vous toise. « Votre invitation ? » Vous n’en avez pas. Ni masque pour vous fondre parmi les invités.', [C('Regarder le bal par la fenêtre', () => { later(() => F.finale(null, 0)); return null; }), C('Partir', () => null)]);
    return N(null, inv ? 'Vous tendez le carton doré. Le majordome s’incline.' : 'Votre loup sur le visage, vous vous glissez parmi un groupe d’invités. Personne ne vous arrête.', [C('Entrer dans la salle de bal', () => { s.f.masque = masque; later(() => F.planche('bal_entree', () => F.warp('bal', 9, 11, 1))); return null; })]);
  };

  /* ---------- Au bal ---------- */
  F.balTalk = id => {
    const s = S(), W = NP(id), r = s.r;
    const danse = (cond, txt) => C('L’inviter à danser', () => { if (!cond) return N(W, txt); later(() => F.lancerDanse(id)); return null; });
    if (id === 'elise') {
      const L = [danse(s.f.invite || r.elise.aff >= 40, '« Ma première danse est promise. Plus tard, peut-être… »')];
      if (s.f.lettreFin === 'isaure') L.push(C('La prévenir : Isaure va lire une lettre contre elle', () => { s.f.prevenueBal = 1; F.eff({ 'elise.est': 5 }, 'elise'); return N(W, 'Elle blêmit. « Ce soir ? Devant tout le monde ? » Puis elle redresse la tête. « Qu’elle essaie. »'); }));
      L.push(C('Au revoir', () => null));
      return N(W, r.elise.aff >= 40 ? '« Je vous ai reconnu{|e} dès que vous êtes entré{|e}. »' : '« Bonsoir… On se connaît ? »', L);
    }
    if (id === 'aurele') {
      const L = [];
      if ((s.f.lettreFin === 'canon' || s.f.lettreFin === 'aurele') && s.f.confidence && !s.f.epargne) L.push(C('Lui demander d’épargner Isaure', () => { s.f.epargne = 1; F.eff({ 'aurele.aff': -4, 'isaure.aff': 15 }, 'aurele'); return N(W, '« L’épargner ? Après ce qu’elle a fait ? » Il réfléchit longuement. « … Je la confondrai sans témoin. Pour vous. »'); }));
      L.push(danse(r.aurele.aff >= 30, '« Je danse d’abord avec Dame Élise. C’est l’usage. »'), C('Au revoir', () => null));
      return N(W, '« Bonsoir. Belle soirée, n’est-ce pas ? »', L);
    }
    if (id === 'isaure') return N(W, s.f.redemption ? '« Ce soir, je dirai non à ma belle-mère. Devant tout le monde. Restez près de moi ? »' : s.f.lettreFin === 'isaure' ? '« Vous allez assister au plus beau moment de la soirée. »' : '« Qu’est-ce que vous regardez ? »', [danse(r.isaure.aff >= 30, '« Danser ? Avec vous ? » Elle rit, mais pas méchamment. « Gagnez d’abord ma confiance. »'), C('Au revoir', () => null)]);
    if (id === 'kael') return N(W, s.f.voyageur ? '« Le prince d’Azur vous salue. » Il soulève à peine son loup. « Ici, personne ne sait qui je suis. Sauf vous. »' : '« Un loup gris pour un voyageur gris. »', [danse(r.kael.aff >= 25, '« Je ne danse qu’avec ceux qui me connaissent. »'), C('Au revoir', () => null)]);
    return N(W, '…');
  };
  F.ouvrirBal = () => {
    const s = S(), r = s.r, L = [];
    if (s.f.invite || r.elise.aff >= 40) L.push(C('Danser avec Élise', () => { later(() => F.lancerDanse('elise')); return null; }));
    if (r.kael.aff >= 25) L.push(C('Danser avec le voyageur', () => { later(() => F.lancerDanse('kael')); return null; }));
    if (r.isaure.aff >= 30) L.push(C('Danser avec Isaure', () => { later(() => F.lancerDanse('isaure')); return null; }));
    if (r.aurele.aff >= 30) L.push(C('Danser avec Aurèle', () => { later(() => F.lancerDanse('aurele')); return null; }));
    L.push(C('Ne pas danser : regarder', () => { later(() => F.finale(null, 0)); return null; }), C('Pas encore', () => null));
    return N(null, 'Les musiciens accordent leurs violes. Le premier bal va s’ouvrir.', L);
  };
  F.lancerDanse = p => F.mini.danse(p, sc => F.finale(p, sc));

  /* ---------- Fins : trois fils + votre destin ---------- */
  F.finale = (p, sc) => {
    const s = S(), r = s.r, e = r.elise, res = { titre: '', fils: [], cases: [] };
    const lf = s.f.lettreFin || (s.f.lettre === 'joueur' ? 'gardee' : 'canon');
    let scandale = false;
    // Intrigue
    if (lf === 'isaure' && !s.f.prevenueBal) { scandale = true; res.fils.push(['L’intrigue d’Isaure', 'La lettre est lue devant la cour. Élise est humiliée. Ce n’était pas dans le roman.']); }
    else if (lf === 'isaure') res.fils.push(['L’intrigue d’Isaure', 'Prévenue, Élise arrache la lettre des mains d’Isaure et la déchire en riant. La cour applaudit.']);
    else if (lf === 'brulee' && s.f.redemption) res.fils.push(['L’intrigue d’Isaure', 'Isaure refuse publiquement le mariage arrangé par sa belle-mère. La « méchante » quitte le bal libre, et la tête haute.']);
    else if (lf === 'brulee') res.fils.push(['L’intrigue d’Isaure', 'La lettre a brûlé. Isaure, sans arme, passe la soirée à chercher qui l’a trahie.']);
    else if (lf === 'elise') res.fils.push(['L’intrigue d’Isaure', 'Élise confronte elle-même sa cousine, en privé. Isaure s’excuse, du bout des lèvres.']);
    else if (lf === 'gardee') res.fils.push(['L’intrigue d’Isaure', 'Vous avez gardé la lettre. Isaure vous fixe toute la soirée, livide.']);
    else res.fils.push(['L’intrigue d’Isaure', s.f.epargne ? 'Aurèle confond Isaure sans témoin, comme vous l’avez demandé. Elle quitte Valcourt discrètement.' : 'Aurèle confond Isaure devant la cour. Elle est chassée de Valcourt, comme dans le roman.']);
    // Village
    res.fils.push(['Le village', s.f.leon === 'joueur' ? 'Léon raconte à qui veut l’entendre que c’est vous, le vrai héros de la forêt.' : 'Léon a été sauvé par Aurèle, comme dans le roman. Il veut devenir chevalier.']);
    // Cœur et destin
    let titre, cases;
    const ok = sc >= .45;
    if (p === 'elise' && e.aff >= 45 && !scandale) { titre = ok ? 'La première danse' : 'La danse maladroite'; cases = [{ bg: 'bal', h: 180, chars: [{ id: 'joueur', x: 36, y: 92, s: 2, dir: 3, bal: 1 }, { id: 'elise', x: 64, y: 92, s: 2, dir: 2, bal: 1 }], fx: 'petales', bulles: [{ k: 'narr', t: ok ? 'La première danse, celle que le roman réservait à Aurèle, est la vôtre.' : 'Vous lui marchez sur les pieds. Elle rit aux éclats, et ne vous lâche pas la main.', x: 6, y: 6 }] }, { bg: 'rose', h: 190, gros: { id: 'elise', s: 4, bal: 1 }, fx: 'rougeur', bulles: [{ who: 'elise', t: '« Je ne sais pas qui vous êtes. Mais je sais que je ne veux pas d’une histoire écrite d’avance. »', x: 6, y: 64 }] }]; }
    else if (p === 'kael' && r.kael.aff >= 45 && s.f.voyageur) { titre = 'Au-delà des mers'; cases = [{ bg: 'bal', h: 170, chars: [{ id: 'kael', x: 50, y: 92, s: 2, bal: 1 }], fx: 'eclats', bulles: [{ k: 'narr', t: 'À minuit, le voyageur ôte son loup devant la cour : Kaël, prince des Îles d’Azur.', x: 6, y: 6 }] }, { bg: 'bleu', h: 190, gros: { id: 'kael', s: 4 }, bulles: [{ who: 'kael', t: '« Venez avec moi. Là-bas, aucun livre ne dit qui vous devez être. »', x: 6, y: 66 }] }]; }
    else if (p === 'isaure' && r.isaure.aff >= 40) { titre = 'La favorite de la méchante'; cases = [{ bg: 'violet', h: 180, chars: [{ id: 'isaure', x: 62, y: 92, s: 2, dir: 2, bal: 1 }, { id: 'joueur', x: 32, y: 92, s: 2, dir: 3, bal: 1 }], fx: 'eclats', bulles: [{ k: 'narr', t: 'Toute la cour chuchote : la terrible Isaure danse, et elle sourit.', x: 6, y: 6 }] }, { bg: 'rose', h: 180, gros: { id: 'isaure', s: 4, bal: 1 }, fx: 'rougeur', bulles: [{ who: 'isaure', t: '« Ne vous faites pas d’idées. Je vous garde, c’est tout. Vous êtes… à moi. »', x: 6, y: 66 }] }]; }
    else if (scandale && r.kael.aff >= 20) { titre = 'La reine d’au-delà des mers'; cases = [{ bg: 'bal', h: 170, chars: [{ id: 'elise', x: 40, y: 92, s: 2, bal: 1 }, { id: 'kael', x: 68, y: 92, s: 2, dir: 2, bal: 1 }], fx: 'ombre', bulles: [{ k: 'narr', t: 'Aurèle détourne les yeux. Élise reste seule au milieu des rires… jusqu’à ce qu’un voyageur lui tende la main.', x: 6, y: 6 }] }, { bg: 'bleu', h: 170, gros: { id: 'kael', s: 4 }, bulles: [{ who: 'kael', t: '« Une cour qui vous humilie ne vous mérite pas. La mienne vous attend. »', x: 6, y: 66 }] }]; }
    else if (scandale) { titre = 'Le chapitre déchiré'; cases = [{ bg: 'nuit', h: 180, chars: [{ id: 'elise', x: 50, y: 92, s: 2, bal: 1 }], fx: 'larmes', bulles: [{ k: 'narr', t: 'Élise quitte le bal en courant. Dans votre exemplaire, le chapitre 12 est arraché.', x: 6, y: 6 }] }]; }
    else if (p === 'aurele' && r.aurele.aff >= 40) { titre = 'Le chevalier hésite'; cases = [{ bg: 'bal', h: 180, chars: [{ id: 'aurele', x: 62, y: 92, s: 2, dir: 2, bal: 1 }, { id: 'joueur', x: 34, y: 92, s: 2, dir: 3, bal: 1 }], fx: 'eclats', bulles: [{ k: 'narr', t: 'Aurèle ouvre le bal… avec vous. Élise, étrangement, a l’air soulagée.', x: 6, y: 6 }] }]; }
    else if (s.lien >= 45) { titre = p ? 'Une danse à côté de l’histoire' : 'Comme il était écrit'; cases = [{ bg: 'bal', h: 180, chars: [{ id: 'aurele', x: 38, y: 92, s: 2, dir: 3, bal: 1 }, { id: 'elise', x: 62, y: 92, s: 2, dir: 2, bal: 1 }], fx: 'petales', bulles: [{ k: 'narr', t: 'Élise reconnaît Aurèle malgré son loup, et lui accorde la première danse. Exactement comme dans le roman.', x: 6, y: 6 }] }]; }
    else { titre = 'Un regard vers vous'; cases = [{ bg: 'bal', h: 180, chars: [{ id: 'elise', x: 50, y: 92, s: 2, bal: 1 }], fx: 'eclats', bulles: [{ k: 'narr', t: 'Élise refuse la première danse d’Aurèle. Elle cherche quelqu’un des yeux. Le roman ne dit pas qui.', x: 6, y: 6 }] }]; }
    res.fils.unshift(['Le cœur d’Élise', titre]);
    const d = F.feuilletRoman().map(v => Math.round(v * 100));
    F.planche(cases.concat([{ bg: 'parchemin', h: 120, bulles: [{ k: 'narr', t: 'Fin du prototype. Le roman a divergé de ' + Math.round((d[0] + d[1] + d[2]) / 3) + ' %.', x: 8, y: 30 }] }]), () => F.resume(titre, res.fils, d));
  };
})();
