/* Histoire de l'essai : « La Rose et l'Épée », cinq jours avant le bal masqué de printemps.
   Trois fils du roman : le cœur d'Élise, l'intrigue d'Isaure, le village. Plus deux histoires dans l'histoire :
   la « méchante » incomprise (Isaure) et le voyageur au manteau gris (Kaël, prince incognito). */
(function () {
  const F = window.F = window.F || {};
  const N = (who, text, choices, o) => Object.assign({ who, text, choices }, o || {}), C = (t, fn, cond) => ({ t, fn, cond }), NP = id => F.NP(id), S = () => F.S;
  const later = fn => setTimeout(fn, 60);

  /* ---------- Personnages : calques de skins ---------- */
  F.NPCS = [
    { id: 'elise', name: 'Dame Élise de Valcourt', short: 'Élise', slim: true, look: [['body', { skin: '#f8dfca', eyes: '#4f8fc0', femme: 1 }], ['dress', { color: '#a8d0ee', trim: '#ffffff' }], ['hair', { color: '#f0c46e', style: 'long' }], ['diademe', { gem: '#8fd3ff' }]], bal: [['body', { skin: '#f8dfca', eyes: '#4f8fc0', femme: 1 }], ['robeBal', { color: '#cfe8fb', trim: '#e8eef8' }], ['hair', { color: '#f0c46e', style: 'long' }], ['masque', { color: '#eef3fb', trim: '#9fc6e8', plume: '#ffffff' }]] },
    { id: 'aurele', name: 'Chevalier Aurèle de Montfaucon', short: 'Aurèle', slim: false, look: [['body', { skin: '#efcfae', eyes: '#3a6a9a' }], ['top', { style: 'pourpoint', color: '#24305e', trim: '#f2cf78' }], ['bottom', { color: '#e9e2d4', shoes: '#2b2a33' }], ['cuirasse', { crest: '#24305e' }], ['cape', { color: '#24305e', lining: '#f2cf78' }], ['hair', { color: '#e9c46a', style: 'court' }]], bal: [['body', { skin: '#efcfae', eyes: '#3a6a9a' }], ['top', { style: 'habit', color: '#24305e', trim: '#f2cf78' }], ['bottom', { color: '#efe8dc', shoes: '#22182a' }], ['cape', { color: '#24305e', lining: '#f2cf78' }], ['hair', { color: '#e9c46a', style: 'court' }], ['masque', { color: '#24305e', trim: '#f2cf78' }]] },
    { id: 'isaure', name: 'Dame Isaure de Rochebrune', short: 'Isaure', slim: true, look: [['body', { skin: '#f2d4c4', eyes: '#7a2a4a', femme: 1 }], ['dress', { color: '#4a2a5e', trim: '#c9a3f0' }], ['hair', { color: '#1f1b2b', style: 'long' }]], bal: [['body', { skin: '#f2d4c4', eyes: '#7a2a4a', femme: 1 }], ['robeBal', { color: '#5a2a6e', trim: '#c9a3f0' }], ['hair', { color: '#1f1b2b', style: 'long' }], ['masque', { color: '#1f1b2b', trim: '#c9a3f0', plume: '#7a2a4a' }]] },
    { id: 'guillemette', name: 'Guillemette, servante d’Isaure', short: 'Guillemette', slim: true, look: [['body', { skin: '#eab48c', eyes: '#6b4a2e', femme: 1 }], ['dress', { color: '#5d5b70', trim: '#f4ead6' }], ['apron', { color: '#f4ead6' }], ['hair', { color: '#b8472c', style: 'chignon' }]] },
    { id: 'kael', name: 'Le voyageur au manteau gris', short: 'Le voyageur', slim: false, look: [['body', { skin: '#c68a5f', eyes: '#2f8a8a' }], ['top', { style: 'pourpoint', color: '#3c4a56', trim: '#79d3c4' }], ['bottom', { color: '#3c3748', shoes: '#2a1e18' }], ['cape', { color: '#6d7480', lining: '#79d3c4', clasp: '#79d3c4' }], ['hair', { color: '#24202e', style: 'court' }]], bal: [['body', { skin: '#c68a5f', eyes: '#2f8a8a' }], ['top', { style: 'habit', color: '#1f5a6e', trim: '#79d3c4' }], ['bottom', { color: '#efe8dc', shoes: '#22182a' }], ['cape', { color: '#1f5a6e', lining: '#f2cf78' }], ['hair', { color: '#24202e', style: 'court' }], ['masque', { color: '#1f5a6e', trim: '#79d3c4', plume: '#79d3c4' }]] },
    { id: 'margot', name: 'Margot, la couturière', short: 'Margot', slim: true, look: [['body', { skin: '#f6d7bd', eyes: '#5d4b80', femme: 1 }], ['dress', { color: '#c0698f', trim: '#f6d7e3' }], ['hair', { color: '#d9a441', style: 'chignon' }]] },
    { id: 'agathe', name: 'Mère Agathe, l’herboriste', short: 'Agathe', slim: true, look: [['body', { skin: '#d9b08c', eyes: '#5f6b3a', femme: 1 }], ['robe', { color: '#4a5a32', trim: '#c9a25a' }], ['hair', { color: '#d9d4e4', style: 'long' }], ['capuche', { color: '#5f6b3a' }]] },
    { id: 'marthe', name: 'Marthe, la boulangère', short: 'Marthe', slim: true, look: [['body', { skin: '#eab48c', eyes: '#6b4a2e', femme: 1 }], ['dress', { color: '#d9774c', trim: '#f4ead6' }], ['apron', { color: '#f4ead6' }], ['hair', { color: '#6e3f22', style: 'chignon' }]] },
    { id: 'bastien', name: 'Bastien, garde du manoir', short: 'Bastien', slim: false, look: [['body', { skin: '#d7a07a', eyes: '#5b4a3a' }], ['top', { style: 'tunique', color: '#4b4a57', trim: '#6b6a77' }], ['bottom', { color: '#4b4a57', shoes: '#2b2a33' }], ['tabard', { color: '#3e59a2', trim: '#f0cf7a' }], ['hair', { color: '#3d2617', style: 'court' }], ['helmet', { color: '#a3acb8' }]] },
    { id: 'leon', name: 'Le petit Léon', short: 'Léon', slim: false, look: [['body', { skin: '#f1c9a6', eyes: '#5b8a3a' }], ['top', { style: 'tunique', color: '#e2584c', trim: '#ffd27a' }], ['bottom', { color: '#3f5e93', shoes: '#4a3020' }], ['hair', { color: '#e2a84a', style: 'court' }]] },
    { id: 'anselme', name: 'Anselme, le libraire', short: 'Anselme', slim: false, look: [['body', { skin: '#e8c4a2', eyes: '#5a4a7a' }], ['robe', { color: '#5d4b80', trim: '#d8bf6e' }], ['hair', { color: '#ece8e0', style: 'court' }]] }
  ];

  /* ---------- Routines : où est chacun selon le jour (1-5) et le moment (0 matin, 1 après-midi, 2 soir, 3 nuit) ---------- */
  const V = (spot, dir) => ['village', spot, dir || 0], Fo = (spot, dir) => ['foret', spot, dir || 0], B = (spot, dir) => ['bal', spot, dir || 0];
  F.ROUTINE = {
    elise: (d, p) => [[V('fontaine', 3), V('jardin'), V('place', 2), null], [V('fontaine', 3), V('place2'), V('jardin'), V('jardin')], [Fo('clairiere'), Fo('clairiere2', 2), V('fontaine', 3), null], [V('fontaine', 3), V('jardin'), V('place', 2), null], [null, V('couture', 2), B('elise'), null]][d - 1][p],
    aurele: (d, p) => [[null, V('place', 2), null, null], [V('place', 2), null, V('est', 2), null], [Fo('aurele_chasse', 3), Fo('aurele_chasse', 3), S().f.lettre ? null : Fo('chene', 1), null], [null, V('place', 2), S().f.leon ? null : Fo('clairiere2'), null], [null, null, B('aurele', 2), null]][d - 1][p],
    isaure: (d, p) => [[null, null, V('place2'), null], [null, null, V('complot', 3), null], [null, Fo('clairiere2'), null, null], [null, null, V('place2'), null], [null, null, B('isaure', 3), null]][d - 1][p],
    guillemette: (d, p) => [[null, null, null, null], [null, null, V('complot2', 2), null], [S().f.lettre ? null : Fo('chene', 1), null, null, null], [V('boul'), null, null, null], [null, null, null, null]][d - 1][p],
    kael: (d, p) => [[null, null, null, null], [null, V('banc'), V('est', 2), null], [V('banc'), null, null, null], [null, Fo('ruisseau', 2), V('banc'), null], [null, null, B('voyageur', 2), null]][d - 1][p],
    margot: (d, p) => p < 2 ? V('couture') : null,
    agathe: (d, p) => p < 3 ? Fo('hutte') : null,
    marthe: (d, p) => p < 2 ? V('boul') : null,
    bastien: (d, p) => d === 5 && p === 2 ? null : V('grille'),
    leon: (d, p) => d === 4 && p >= 1 && !S().f.leon ? (p === 1 ? Fo('leon') : null) : (p < 2 ? V('pre') : null),
    anselme: (d, p) => p < 2 ? V('lib') : null
  };
  F.WANDER = { leon: [11, 16, 18, 19] };
  F.PERIODES = ['Matin', 'Après-midi', 'Soir', 'Nuit'];
  F.JOURS = ['Arrivée', 'Jour de marché', 'La chasse royale', 'L’enfant perdu', 'Le bal masqué'];

  /* ---------- Objets ---------- */
  F.ITEMS = {
    rose: { nom: 'Rose blanche', cat: 'cadeau', tags: ['fleur', 'romantique', 'noble'], desc: 'Cueillie dans le jardin des Valcourt.' },
    brioche: { nom: 'Brioche dorée', cat: 'cadeau', tags: ['gourmand'], desc: 'Encore tiède. Marthe la fait au beurre.' },
    sonnets: { nom: 'Recueil de sonnets', cat: 'cadeau', tags: ['livre', 'poésie', 'romantique'], desc: 'Un petit livre relié de cuir, prêté par Anselme.' },
    billet: { nom: 'Billet doux', cat: 'cadeau', tags: ['romantique'], desc: 'Écrit de votre main, à la chandelle.' },
    champignons: { nom: 'Panier de girolles', cat: 'cadeau', tags: ['gourmand', 'nature'], desc: 'Cueillies au pied des chênes.' },
    lettre: { nom: 'Lettre anonyme', cat: 'quete', tags: ['secret'], desc: 'Une calomnie contre Élise, à lire en public au bal. L’écriture est celle d’Isaure.' },
    indigo: { nom: 'Teinture d’indigo', cat: 'quete', tags: ['artisanat'], desc: 'Pour Margot. Mère Agathe l’a préparée dans un pot de grès.' },
    masque: { nom: 'Loup de bal', cat: 'quete', tags: ['noble', 'mystère'], desc: 'Avec lui, au bal, personne ne saura qui vous êtes.' },
    broche: { nom: 'Broche d’Azur', cat: 'quete', tags: ['noble', 'mystère'], desc: 'Un poisson d’argent aux yeux de turquoise. Le voyageur y tient beaucoup.' },
    invitation: { nom: 'Invitation au bal', cat: 'quete', tags: ['noble'], desc: 'Un carton doré au sceau des Valcourt.' },
    toupie: { nom: 'Toupie en bois peint', cat: 'quete', tags: ['jouet', 'enfantin'], desc: 'Celle de Léon.' }
  };
  F.PREFS = {
    elise: { romantique: 8, fleur: 6, poésie: 8, livre: 4, noble: 3, gourmand: 2, nature: 3, enfantin: -6, jouet: -3 },
    isaure: { noble: 6, mystère: 5, fleur: 3, gourmand: -2, nature: -4, romantique: -2 },
    kael: { nature: 6, livre: 5, poésie: 4, gourmand: 4, noble: -2 },
    aurele: { noble: 3, gourmand: 4, nature: 2, poésie: -3, romantique: -2 },
    leon: { gourmand: 6, jouet: 10, enfantin: 4 },
    marthe: { fleur: 5, livre: 2, nature: 4, gourmand: -3 },
    agathe: { nature: 6, gourmand: 3, noble: -3 },
    margot: { fleur: 4, noble: 3, mystère: 2 }
  };

  /* ---------- Tenues (calques par genre) ---------- */
  F.OUTFITS = {
    roturier: { nom: '{Tenue de roturier|Tenue de roturière}', tags: ['roturier', 'simple'], elg: 10, col: '#8a6a48', h: [['top', { style: 'tunique', color: '#8a6a48', trim: '#d9c9a3' }], ['bottom', { color: '#5d5b70', shoes: '#3a2a20' }]], f: [['dress', { color: '#8a6a48', trim: '#e8dcc4' }], ['apron', { color: '#e9dfcb' }]] },
    bourgeois: { nom: '{Pourpoint de bourgeois|Robe de bourgeoise}', tags: ['bourgeois', 'soigné'], elg: 45, col: '#2f6f7c', h: [['top', { style: 'pourpoint', color: '#2f6f7c', trim: '#f0cf7a' }], ['bottom', { color: '#38364a', shoes: '#2a1e18' }]], f: [['dress', { color: '#2f6f7c', trim: '#f0cf7a' }]] },
    noble: { nom: '{Habit de cour|Robe de cour}', tags: ['noble', 'élégant'], elg: 85, col: '#7d1f43', h: [['top', { style: 'habit', color: '#7d1f43', trim: '#f2d27c' }], ['bottom', { color: '#efe8dc', shoes: '#22182a' }]], f: [['dress', { color: '#7d1f43', trim: '#f2d27c', embroidery: '#f2d27c' }]] },
    chasse: { nom: 'Tenue de chasse', tags: ['chasse', 'soigné'], elg: 50, col: '#3f6b3a', h: [['chasse', {}], ['bottes', {}], ['chapeau', { color: '#3f5a2a', plume: '#c0304a' }]], f: [['chasse', { color: '#4a6b52' }], ['bottes', { color: '#6b5a48' }], ['chapeau', { color: '#3f5a2a', plume: '#f2cf78' }]] },
    bal: { nom: '{Habit de bal|Robe de bal}', tags: ['noble', 'bal', 'élégant'], elg: 95, col: '#5a2a6e', locked: 'masque', h: [['top', { style: 'habit', color: '#2a2a4a', trim: '#c9a3f0' }], ['bottom', { color: '#efe8dc', shoes: '#22182a' }], ['cape', { color: '#2a2a4a', lining: '#c9a3f0' }]], f: [['robeBal', { color: '#e8c4dc', trim: '#c9a3f0' }]] }
  };

  /* ---------- Le roman : trois fils, chacun avec son texte canonique ---------- */
  F.FILS = [
    { id: 'coeur', titre: 'Chapitre 12 — Le bal masqué', texte: 'Au bal masqué de printemps, Élise reconnaît le chevalier Aurèle malgré son loup de soie, et lui accorde la première danse. Sous les lustres, toute la cour comprend qu’un mariage se prépare. Ce soir-là, personne ne remarque le figurant resté près de la fontaine.' },
    { id: 'intrigue', titre: 'Chapitre 10 — La lettre du chêne', texte: 'Pendant la chasse royale, Aurèle découvre dans le creux du vieux chêne une lettre anonyme qui calomnie Élise. Il reconnaît l’écriture d’Isaure de Rochebrune et garde le secret jusqu’au bal, où il la confond devant la cour. Isaure est chassée de Valcourt.' },
    { id: 'village', titre: 'Chapitre 11 — L’enfant de la forêt', texte: 'La veille du bal, le petit Léon se perd dans la forêt. C’est Aurèle qui le retrouve à la nuit tombée, près du ruisseau, et le ramène au village sur son cheval blanc. Élise, à sa fenêtre, voit en lui le héros de tous les contes.' }
  ];

  /* ---------- Planches webtoon ---------- */
  // Case : { bg, h, chars:[{id, x, y, s, dir, flip}], gros:{id, s}, fx, bulles:[{who, t, x, y, k}] } ; k = 'pensee' | 'cri' | 'narr'
  F.PL = {
    prologue: [
      { bg: 'nuit', h: 150, fx: 'pages', bulles: [{ k: 'narr', t: 'Vous vous êtes {endormi|endormie} en lisant « La Rose et l’Épée ».', x: 6, y: 8 }] },
      { bg: 'chambre', h: 170, chars: [{ id: 'joueur', x: 50, y: 92, s: 2 }], fx: 'choc', bulles: [{ who: 'joueur', k: 'pensee', t: '… Ce plafond n’est pas le mien.', x: 52, y: 10 }] },
      { bg: 'rose', h: 190, gros: { id: 'joueur', s: 4 }, bulles: [{ who: 'joueur', k: 'cri', t: 'Je suis DANS le roman ?!', x: 8, y: 8 }, { k: 'narr', t: 'Pire : vous n’êtes personne. Un figurant, sans nom ni réplique.', x: 30, y: 74 }] },
      { bg: 'parchemin', h: 170, bulles: [{ k: 'narr', t: 'Mais vous connaissez la suite. Dans cinq jours, au bal masqué, Élise choisira Aurèle. La méchante Isaure sera chassée. Tout est écrit…', x: 8, y: 14 }, { k: 'narr', t: '… pour l’instant.', x: 52, y: 72 }] }
    ],
    rencontre: [
      { bg: 'fontaine', h: 170, chars: [{ id: 'elise', x: 60, y: 92, s: 2, dir: 2 }, { id: 'joueur', x: 22, y: 92, s: 2, dir: 3 }], fx: 'eclats', bulles: [{ k: 'narr', t: 'L’héroïne. En vrai.', x: 6, y: 8 }] },
      { bg: 'bleu', h: 190, gros: { id: 'elise', s: 4 }, fx: 'petales', bulles: [{ who: 'elise', t: '« Vous me regardez comme si vous me connaissiez déjà. »', x: 6, y: 70 }] },
      { bg: 'rose', h: 130, gros: { id: 'joueur', s: 3 }, fx: 'rougeur', bulles: [{ who: 'joueur', k: 'pensee', t: '(J’ai lu tes 300 pages, oui.)', x: 46, y: 16 }] }
    ],
    complot: [
      { bg: 'crepuscule', h: 170, chars: [{ id: 'isaure', x: 34, y: 92, s: 2, dir: 3 }, { id: 'guillemette', x: 66, y: 92, s: 2, dir: 2 }], bulles: [{ k: 'narr', t: 'Derrière la boulangerie, des voix étouffées…', x: 6, y: 8 }] },
      { bg: 'violet', h: 190, gros: { id: 'isaure', s: 4 }, fx: 'ombre', bulles: [{ who: 'isaure', t: '« Demain, pendant la chasse, tu cacheras la lettre dans le vieux chêne. Au bal, on la lira devant toute la cour. »', x: 6, y: 66 }] },
      { bg: 'gris', h: 150, gros: { id: 'guillemette', s: 3 }, bulles: [{ who: 'guillemette', t: '« Mais Madame… si on vous reconnaît ? »', x: 40, y: 14 }] },
      { bg: 'violet', h: 160, gros: { id: 'isaure', s: 3, flip: 1 }, fx: 'choc', bulles: [{ who: 'isaure', k: 'cri', t: '« Ma belle-mère me tuera si Aurèle épouse cette sotte ! »', x: 8, y: 66 }, { k: 'narr', t: 'Ça, ce n’était pas dans le roman.', x: 52, y: 8 }] }
    ],
    lettre: [
      { bg: 'foret', h: 170, chars: [{ id: 'joueur', x: 46, y: 92, s: 2, dir: 1 }], fx: 'rayons', bulles: [{ k: 'narr', t: 'Dans le creux du vieux chêne, un papier plié en quatre.', x: 6, y: 8 }] },
      { bg: 'parchemin', h: 170, fx: 'ombre', bulles: [{ k: 'narr', t: '« Que la cour sache que Dame Élise retrouve chaque nuit un roturier au fond du jardin… »', x: 8, y: 18 }, { who: 'joueur', k: 'pensee', t: 'C’est la lettre que devait trouver Aurèle. Et c’est moi qui la tiens.', x: 34, y: 66 }] }
    ],
    tir_victoire: [
      { bg: 'foret', h: 170, chars: [{ id: 'aurele', x: 30, y: 92, s: 2, dir: 3 }, { id: 'joueur', x: 66, y: 92, s: 2, dir: 2 }], fx: 'choc', bulles: [{ k: 'narr', t: 'Dans le mille. Devant toute la chasse.', x: 6, y: 8 }] },
      { bg: 'bleu', h: 160, gros: { id: 'elise', s: 3 }, fx: 'eclats', bulles: [{ who: 'elise', t: '« Qui est-ce ? Je veux savoir son nom. »', x: 42, y: 70 }] },
      { bg: 'gris', h: 140, gros: { id: 'aurele', s: 3, flip: 1 }, bulles: [{ who: 'aurele', t: '« … Belle flèche. » (Sa mâchoire dit le contraire.)', x: 8, y: 68 }] }
    ],
    tir_defaite: [
      { bg: 'foret', h: 160, chars: [{ id: 'aurele', x: 40, y: 92, s: 2, dir: 0 }], fx: 'eclats', bulles: [{ k: 'narr', t: 'Aurèle remporte le concours, comme dans le roman.', x: 6, y: 8 }, { who: 'aurele', t: '« Vous avez du cran. Revenez quand vous voulez. »', x: 40, y: 70 }] }
    ],
    leon: [
      { bg: 'foret', h: 170, chars: [{ id: 'leon', x: 60, y: 92, s: 2, dir: 2 }, { id: 'joueur', x: 26, y: 92, s: 2, dir: 3 }], bulles: [{ who: 'leon', t: '« Snif… je voulais trouver une plume de faisan pour Dame Élise… »', x: 34, y: 8 }] },
      { bg: 'crepuscule', h: 150, chars: [{ id: 'leon', x: 50, y: 92, s: 2 }], fx: 'eclats', bulles: [{ k: 'narr', t: 'Vous le ramenez avant la nuit. Dans le roman, c’était le rôle d’Aurèle.', x: 6, y: 8 }] }
    ],
    confidence: [
      { bg: 'nuit', h: 160, chars: [{ id: 'isaure', x: 50, y: 92, s: 2 }], bulles: [{ k: 'narr', t: 'Isaure, seule sur la place. Pour une fois, sans son air hautain.', x: 6, y: 8 }] },
      { bg: 'violet', h: 200, gros: { id: 'isaure', s: 4 }, fx: 'larmes', bulles: [{ who: 'isaure', t: '« Ma belle-mère a déjà vendu ma main à Aurèle. Si je n’écarte pas Élise, c’est le couvent. Vous trouvez ça méchant ? »', x: 6, y: 64 }] },
      { bg: 'rose', h: 130, gros: { id: 'joueur', s: 3 }, bulles: [{ who: 'joueur', k: 'pensee', t: 'La « méchante » du roman n’avait jamais eu de chapitre à elle.', x: 40, y: 14 }] }
    ],
    voyageur: [
      { bg: 'crepuscule', h: 160, chars: [{ id: 'kael', x: 50, y: 92, s: 2, dir: 2 }], bulles: [{ k: 'narr', t: 'Le voyageur au manteau gris. Il n’a pas de nom dans le roman. Il n’y figure même pas.', x: 6, y: 8 }] },
      { bg: 'bleu', h: 190, gros: { id: 'kael', s: 4 }, fx: 'eclats', bulles: [{ who: 'kael', t: '« Au-delà des mers, mon père cherche une reine. Moi, je cherche quelqu’un qui ne joue pas un rôle. Vous en connaissez ? »', x: 6, y: 66 }] }
    ],
    bal_entree: [
      { bg: 'bal', h: 190, fx: 'eclats', bulles: [{ k: 'narr', t: 'Le bal masqué de printemps. Cent bougies, cent loups de soie.', x: 6, y: 8 }] },
      { bg: 'bal', h: 170, chars: [{ id: 'joueur', x: 50, y: 92, s: 2, dir: 1, bal: 1 }], bulles: [{ who: 'joueur', k: 'pensee', t: 'Ce soir, le chapitre 12 s’écrit. Avec ou sans moi.', x: 30, y: 10 }] }
    ]
  };

  /* ---------- Rumeurs (le joueur n'a jamais les chiffres : il recoupe) ---------- */
  F.rumeurDu = () => {
    const s = S(), e = s.r.elise, out = [];
    if (s.f.lettreFin === 'isaure') out.push('On dit qu’une lettre terrible circule au manoir… et que Dame Isaure sourit beaucoup trop.');
    if (s.f.lettre && !s.f.lettreFin) out.push('Le chevalier Aurèle a fouillé tout le bois après la chasse. Il cherchait quelque chose, mais quoi ?');
    if (s.f.leon === 'joueur') out.push('Le petit Léon raconte partout que vous l’avez sauvé. Le chevalier en ferait une tête !');
    if (s.f.leon === 'aurele') out.push('Le chevalier Aurèle a ramené le petit Léon sur son cheval blanc. Un vrai héros de roman !');
    if (s.lien < 45) out.push('Dame Élise aurait renvoyé sans le lire un billet du chevalier Aurèle. Du jamais vu !');
    if (e.aff >= 40) out.push('Dame Élise sourit à {un inconnu|une inconnue} près de la fontaine… Ce ne serait pas vous ?');
    if (e.aff <= -30) out.push('Dame Élise a juré de ne plus jamais vous adresser la parole.');
    if (s.r.isaure.aff >= 30) out.push('On vous a vu{|e} parler avec Dame Isaure. Méfiez-vous : la vipère mord même ses amis.');
    if (s.r.kael.aff >= 25) out.push('Le voyageur au manteau gris paie en pièces d’argent frappées d’un poisson. D’où vient-il ?');
    if (!out.length) out.push(['On dit que Dame Élise épousera le chevalier Aurèle. Un vrai conte de fées !', 'La chasse royale aura lieu dans trois jours, dans la forêt de l’est.', 'Dame Isaure, la cousine, ne quitte pas Aurèle des yeux…'][s.day % 3]);
    return out[0];
  };

  /* ---------- Dialogues ---------- */
  const gift = id => C('Offrir un objet…', () => F.giftMenu(id), () => F.giftable().length > 0);
  const bye = C('Au revoir', () => null);

  function eliseTalk() {
    const s = S(), E = NP('elise'), e = s.r.elise;
    if (s.map === 'bal') return F.balTalk('elise');
    if (s.f.eliseVu === s.day * 10 + s.per) return N(null, 'Élise est absorbée par sa dame de compagnie. Mieux vaut revenir à un autre moment.');
    const done = x => { s.f.eliseVu = s.day * 10 + s.per; if (x) F.eff({ 'elise.vis': 6 }, 'elise', true); };
    if (e.aff <= -40) return N(null, 'Élise détourne ostensiblement les yeux.', [C('Présenter des excuses sincères', () => { done(); F.eff({ 'elise.aff': 12, 'elise.est': 4 }, 'elise'); return N(E, '« …Je les entends. Cela ne veut pas dire que je les accepte. »'); }), C('Passer votre chemin', () => null)]);
    if (e.vis < 20) {
      const el = F.outfit().elg;
      return N(null, 'Dame Élise de Valcourt, l’héroïne du roman. Elle ne semble pas vous avoir {remarqué|remarquée}.', [
        C('Saluer poliment', () => { done(); F.eff({ 'elise.vis': 10 + (el >= 80 ? 12 : el >= 40 ? 5 : 0), 'elise.est': 5 }, 'elise'); if (!s.f.rencontre) { s.f.rencontre = 1; later(() => F.planche('rencontre')); return null; } return N(E, el >= 80 ? '« Pardonnez-moi, je ne crois pas que nous ayons été présentés ? »' : '« Bonjour. » Un sourire poli, déjà distrait.'); }),
        C('Faire une révérence théâtrale', () => { done(); F.eff({ 'elise.vis': 20, 'elise.aff': 5, 'elise.est': -5 }, 'elise'); if (!s.f.rencontre) { s.f.rencontre = 1; later(() => F.planche('rencontre')); return null; } return N(E, 'Elle étouffe un rire derrière son éventail.'); }),
        C('Lui annoncer : « Je sais comment votre histoire finit. »', () => { done(); F.eff({ 'elise.vis': 25, 'elise.est': -8, lien: -2 }, 'elise'); return N(E, '« Vraiment ? » Elle vous dévisage. « Alors dites-moi : est-ce que je suis heureuse, à la fin ? »', [C('« Oui. Avec Aurèle. »', () => { F.eff({ lien: 4 }); return N(E, '« … Évidemment. Tout le monde le dit. » Elle n’a pas l’air soulagée.'); }), C('« Ça dépendra de vous. »', () => { F.eff({ 'elise.aff': 8, 'elise.est': 6, lien: -4 }, 'elise'); return N(E, 'Elle reste silencieuse un long moment. « Personne ne m’a jamais dit ça. »'); })]); }),
        C('Ne rien faire', () => null)]);
    }
    const intro = e.aff >= 40 ? 'Élise vous sourit en vous voyant arriver.' : e.aff >= 10 ? 'Élise vous reconnaît et incline la tête.' : 'Élise vous reconnaît. Son regard reste poli.';
    const list = [
      C('Parler de poésie', () => { done(1); F.eff({ 'elise.est': 10, 'elise.aff': 4 }, 'elise'); return N(E, '« Vous avez lu La Rose et l’Épée ? » Elle rit. « On dirait que vous connaissez chaque page. »'); }),
      C(s.genre === 'f' ? 'Parler de broderie et des modes de la cour' : 'Parler de la chasse royale', () => { done(1); F.eff({ 'elise.est': 7, 'elise.aff': 3 }, 'elise'); return N(E, s.genre === 'f' ? '« Enfin quelqu’un qui remarque que ce point vient de Valenciennes ! »' : '« Aurèle ne parle que de ça. Vous, au moins, vous écoutez les réponses. »'); }),
      C('Demander ce qu’elle pense d’Aurèle', () => { done(1); return s.lien >= 55 ? N(E, '« Aurèle est… parfait. » Elle rougit. « Tout le monde le dit, et c’est vrai. »') : s.lien >= 40 ? N(E, '« Aurèle ? » Elle hésite. « Il est parfait. C’est peut-être ça, le problème. »') : N(E, '« Je ne sais plus. Depuis que vous êtes là, plus rien ne se passe comme prévu. »'); }),
      C('Lui parler d’Isaure', () => { done(1); return s.f.complot ? N(E, '« Ma cousine ? Elle me déteste depuis l’enfance. » Elle baisse les yeux. « Je n’ai jamais su pourquoi. »', [C('Lui révéler le complot de la lettre', () => { s.f.prevenue = 1; F.eff({ 'elise.est': 8, 'elise.aff': 5, lien: -3, 'isaure.aff': -10 }, 'elise'); F.fil('intrigue', .3); return N(E, '« Une lettre ? Au bal ? » Elle pâlit, puis se redresse. « Merci. Je ne me laisserai pas humilier. »'); }), C('Garder le secret', () => N(E, 'Elle attend, puis détourne la conversation.'))]) : N(E, '« Ma cousine aime les secrets. Moi, je préfère les jardins. »'); }),
      gift('elise'),
      C('Parler du bal masqué', () => { done(1); if (s.f.invite) return N(E, '« Vous viendrez, n’est-ce pas ? Je vous reconnaîtrai, même masqué{|e}. »'); if (e.vis >= 40 && e.aff >= 35) { s.f.invite = 1; F.give('invitation'); F.eff({ 'elise.aff': 5, lien: -4 }, 'elise'); later(() => F.planche('invitation')); return null; } F.eff({ 'elise.vis': 3 }, 'elise'); return N(E, '« Le bal ? J’y danserai avec Aurèle, comme il se doit. »'); }),
      C('Se moquer d’elle', () => { done(1); F.eff({ 'elise.aff': -20, 'elise.est': -10 }, 'elise'); return N(E, '« Je ne vous permets pas ! »'); }),
      bye];
    if (F.has('lettre')) list.unshift(C('Lui remettre la lettre anonyme', () => F.lettreA('elise')));
    return N(null, intro, list);
  }

  function aureleTalk() {
    const s = S(), A = NP('aurele'), a = s.r.aurele;
    if (s.map === 'bal') return F.balTalk('aurele');
    const L = [];
    if (s.day === 3 && s.map === 'foret' && s.per < 2) L.push(C('Le défier au concours de tir à l’arc', () => { if (s.f.tir) return N(A, '« Une revanche ? La chasse n’attend pas. Une autre fois. »'); s.f.tir = 1; later(() => F.mini.tir(sc => F.tirFin(sc))); return null; }));
    if (F.has('lettre')) L.push(C('Lui remettre la lettre anonyme', () => F.lettreA('aurele')));
    L.push(C('Lui parler d’Élise', () => { F.eff({ 'aurele.aff': 2 }, 'aurele', true); return s.lien >= 55 ? N(A, '« Dame Élise mérite un chevalier sans reproche. J’essaie d’en être un. »') : N(A, '« Elle me fuit, ces temps-ci. » Il vous dévisage. « Vous ne sauriez pas pourquoi ? »'); }));
    L.push(C('Lui demander conseil sur l’escrime', () => { F.eff({ 'aurele.aff': 6 }, 'aurele'); return N(A, '« Gardez le poignet souple, et ne regardez jamais l’épée : regardez les yeux. » Il sourit pour la première fois.'); }));
    L.push(gift('aurele')); L.push(bye);
    return N(A, a.aff >= 30 ? '« Ah, vous ! Content de vous voir. »' : a.aff <= -20 ? '« Vous encore. »' : '« Le bonjour. »', L);
  }

  function isaureTalk() {
    const s = S(), I = NP('isaure'), i = s.r.isaure;
    if (s.map === 'bal') return F.balTalk('isaure');
    if (s.day === 2 && s.per === 2 && !s.f.complot) { s.f.complot = 1; F.rumeur('Isaure prépare une lettre calomnieuse contre Élise, à cacher dans le vieux chêne pendant la chasse.'); later(() => F.planche('complot')); return null; }
    const L = [
      C('Lui faire un compliment sincère', () => { F.eff({ 'isaure.aff': i.aff < 0 ? 4 : 8 }, 'isaure'); return N(I, i.aff >= 20 ? '« Sincère ? » Elle hausse un sourcil, mais ses joues rosissent. « C’est rare, ici. »' : '« Flatteur{|se}. On m’a déjà fait le coup. »'); }),
      C('Lui demander pourquoi elle en veut à Élise', () => { if (i.aff >= 25 && !s.f.confidence) { s.f.confidence = 1; F.eff({ 'isaure.aff': 10 }, 'isaure'); F.rumeur('Isaure n’agit pas par jalousie : sa belle-mère l’oblige à épouser Aurèle, sous peine de couvent.'); later(() => F.planche('confidence')); return null; } F.eff({ 'isaure.aff': -3 }, 'isaure'); return N(I, '« Lui en vouloir ? Quelle idée. » Son éventail claque. « Occupez-vous de vos affaires. »'); }),
      gift('isaure')];
    if (F.has('lettre')) L.unshift(C('Lui rendre sa lettre', () => F.lettreA('isaure')));
    if (s.f.confidence && F.has('lettre')) L.unshift(C('Lui proposer de brûler la lettre ensemble', () => F.lettreA('bruler_isaure')));
    L.push(bye);
    return N(I, i.aff >= 30 ? '« Vous revoilà. Je commence à m’habituer à vous. »' : '« Tiens. Un{|e} figurant{|e}. »', L);
  }

  function guillemetteTalk() {
    const s = S(), G = NP('guillemette');
    if (s.map === 'foret') return N(G, '« Je… je cueillais des champignons ! Dans le chêne. Les champignons poussent dans les chênes. Tout le monde sait ça. »', [C('L’aider à « cueillir »', () => N(G, 'Elle s’enfuit en relevant ses jupes. Le creux du chêne a l’air bien intéressant.')), bye]);
    return N(G, '« Vous voulez savoir un secret ? Tout le monde a un prix. Le mien, c’est une brioche. »', [C('Lui offrir une brioche', () => { F.take('brioche'); F.rumeur(s.f.lettreFin ? 'Guillemette : Madame Isaure pleure toutes les nuits depuis qu’on l’a promise au chevalier.' : 'Guillemette : la lettre de Madame est cachée dans le vieux chêne, côté nord de la clairière.'); return N(G, s.f.lettreFin ? '« Madame pleure toutes les nuits, vous savez. Elle n’a jamais voulu de ce chevalier. »' : '« Le vieux chêne. Côté nord. Vous ne tenez pas ça de moi ! »'); }, () => F.has('brioche')), bye]);
  }

  function kaelTalk() {
    const s = S(), K = NP('kael'), k = s.r.kael;
    if (s.map === 'bal') return F.balTalk('kael');
    const L = [
      C('Lui demander d’où il vient', () => { F.eff({ 'kael.aff': 5 }, 'kael'); return N(K, k.aff >= 20 ? '« D’un pays où la mer est plus bleue que vos yeux… » Il rit. « Pardon. C’est l’air de la campagne. »' : '« De loin. C’est tout ce qu’un voyageur doit dire. »'); }),
      C('Lui raconter que ce monde est un roman', () => { F.eff({ 'kael.aff': 8 }, 'kael'); return N(K, '« Un roman ? » Il ne se moque pas. « Alors nous sommes deux à ne pas y avoir de rôle. C’est une liberté, vous savez. »'); }),
      gift('kael'), bye];
    if (k.aff >= 30 && !s.f.voyageur) L.unshift(C('« Qui êtes-vous vraiment ? »', () => { s.f.voyageur = 1; F.give('broche'); F.eff({ 'kael.aff': 10 }, 'kael'); F.rumeur('Le voyageur est Kaël, prince des Îles d’Azur, venu incognito chercher une épouse. Il vous a confié sa broche.'); later(() => F.planche('voyageur')); return null; }));
    return N(K, '« Encore vous. Le seul visage de ce village qui ne récite pas un texte. »', L);
  }

  function margotTalk() {
    const s = S(), M = NP('margot');
    const L = [];
    if (!s.f.indigo) L.push(C('Lui demander une tenue pour le bal', () => { s.f.indigo = 1; return N(M, '« Un loup et un habit de bal ? Pour vous ? » Elle tourne autour de vous. « Il me faut de l’indigo de Mère Agathe, dans la forêt de l’est. Rapportez-m’en, et je vous fais la plus belle tenue du bal. »'); }));
    if (F.has('indigo')) L.push(C('Lui donner l’indigo', () => { F.take('indigo'); F.give('masque'); s.f.tenueBal = 1; F.eff({ rep: 5 }); return N(M, '« Parfait ! » Trois aiguilles entre les dents, elle coud à toute vitesse. « Votre loup. Et l’habit de bal vous attend dans votre armoire. Avec ça, même sans invitation, Bastien n’y verra que du feu. »'); }));
    L.push(C('Lui demander les potins', () => N(M, '« ' + F.rumeurDu() + ' »')));
    L.push(gift('margot')); L.push(bye);
    return N(M, '« Bienvenue chez Margot ! Fils, rubans et commérages. »', L);
  }

  function agatheTalk() {
    const s = S(), A = NP('agathe');
    const L = [];
    if (s.f.indigo && !F.has('indigo') && !s.f.tenueBal) L.push(C('Demander de l’indigo pour Margot', () => { F.give('indigo'); return N(A, '« Pour la petite Margot ? » Elle vous tend un pot de grès. « Tiens. Et rapporte-moi des girolles un de ces jours, les chênes en sont pleins. »'); }));
    L.push(C('Lui demander de lire votre avenir', () => N(A, s.f.lettreFin === 'isaure' ? '« Je vois une lettre qui brûle des mains… Les tiennes. »' : S().r.elise.aff >= 40 ? '« Une rose, deux épées. Et toi au milieu, qui n’étais pas sur la carte. »' : '« Je vois un livre ouvert, et une page blanche. Elle est à toi. »')));
    L.push(gift('agathe')); L.push(bye);
    return N(A, '« Encore un{|e} perdu{|e} dans ma forêt. Assieds-toi, petit{|e}. »', L);
  }

  function martheTalk() {
    const s = S(), M = NP('marthe');
    return N(M, '« Bonjour ! Du pain frais, des brioches… et des nouvelles ! »', [
      C('Quelles sont les nouvelles ?', () => { const r = F.rumeurDu(); F.rumeur(r); return N(M, '« ' + r + ' »'); }),
      C('Demander une brioche', () => { if (s.f.brioche === s.day) return N(M, '« La fournée du jour est partie ! Revenez demain. »'); s.f.brioche = s.day; F.give('brioche'); return N(M, '« Tenez, toute chaude ! C’est offert. »'); }),
      gift('marthe'), bye]);
  }

  function bastienTalk() {
    const s = S(), B = NP('bastien');
    if (s.gate) return N(B, '« Circulez. Et ne touchez pas aux roses. »');
    if (F.outfit().elg >= 80) { F.openGate(); return N(B, '« {Monseigneur|Madame} ! Je vous ouvre. »'); }
    if (s.rep >= 30) { F.openGate(); return N(B, '« C’est toi qu’on dit si serviable au village ? … File, et pas de bêtises. »'); }
    if (s.per === 3) return N(B, '« À cette heure-ci ? Même les rossignols dorment, au manoir. »');
    return N(B, '« Passe ton chemin, {manant|manante}. »');
  }

  function leonTalk() {
    const s = S(), L = NP('leon');
    if (s.map === 'foret') { s.f.leon = 'joueur'; F.eff({ rep: 25, 'elise.est': 8, lien: -6 }, 'leon'); F.fil('village', .7); F.rumeur('Vous avez retrouvé Léon dans la forêt avant le chevalier Aurèle.'); later(() => F.planche('leon', () => F.warp('village', 14, 17, 0))); return null; }
    if (F.has('toupie')) return N(L, '« MA TOUPIE ! »', [C('Lui rendre sa toupie', () => { F.take('toupie'); F.eff({ rep: 20 }, 'leon'); return N(L, '« Merci merci merci ! »'); })]);
    return N(L, s.day === 4 && s.per === 0 ? '« Cet après-midi, je vais chercher une plume de faisan dans la forêt ! Pour Dame Élise ! » (Dans le roman, c’est là qu’il se perd.)' : '« T’as pas vu ma toupie ? Je l’ai perdue dans les fleurs, en bas à droite… »', [gift('leon'), bye]);
  }

  function anselmeTalk() {
    const s = S(), A = NP('anselme');
    return N(A, '« Ah, {un lecteur|une lectrice} ! »', [
      C('Emprunter un livre', () => { if (s.f.sonnets) return N(A, '« Vous avez déjà mon plus beau recueil ! »'); s.f.sonnets = 1; F.give('sonnets'); return N(A, '« Un recueil de sonnets. Offrez-le, je ne dirai rien. »'); }),
      C('Lui montrer votre exemplaire du roman', () => N(A, '« La Rose et l’Épée ? » Il fronce les sourcils. « Curieux… mon exemplaire n’a pas la même fin que le vôtre. Le mien a des pages blanches. »')),
      C('Demander un conseil', () => N(A, ['« Une lettre ne vaut que par qui la lit, et quand. »', '« Les méchantes de roman ont souvent de bonnes raisons. Les auteurs oublient de les écrire. »', '« Au bal masqué, personne n’est obligé de rester qui il est. »', '« Un héros, c’est quelqu’un qui arrive au bon moment. Arrivez avant lui. »'][s.day % 4])),
      bye]);
  }
  F.TALK = { elise: eliseTalk, aurele: aureleTalk, isaure: isaureTalk, guillemette: guillemetteTalk, kael: kaelTalk, margot: margotTalk, agathe: agatheTalk, marthe: martheTalk, bastien: bastienTalk, leon: leonTalk, anselme: anselmeTalk };

  /* ---------- La lettre : qui la reçoit change le fil de l'intrigue ---------- */
  F.lettreA = qui => {
    const s = S(); F.take('lettre');
    const E = NP('elise'), A = NP('aurele'), I = NP('isaure');
    if (qui === 'elise') { s.f.lettreFin = 'elise'; F.eff({ 'elise.aff': 10, 'elise.est': 12, lien: -8, 'isaure.aff': -20 }, 'elise'); F.fil('intrigue', .8); return N(E, 'Elle lit, pâlit, puis plie la lettre avec soin. « C’est l’écriture d’Isaure. » Un silence. « Vous auriez pu la donner à Aurèle. Vous me l’avez donnée à moi. »'); }
    if (qui === 'aurele') { s.f.lettreFin = 'aurele'; F.eff({ 'aurele.aff': 20, lien: 6 }, 'aurele'); F.fil('intrigue', .2); return N(A, '« Isaure… » Sa main se crispe sur la garde de son épée. « Je m’en occuperai au bal. Merci. Vous avez agi en {gentilhomme|noble dame}. »'); }
    if (qui === 'isaure') { s.f.lettreFin = 'isaure'; F.eff({ 'isaure.aff': 15, 'elise.est': -5 }, 'isaure'); F.fil('intrigue', 1); return N(I, 'Elle vous arrache la lettre. « Vous n’avez rien vu. » Puis, plus bas : « … Je n’oublierai pas. »'); }
    if (qui === 'bruler_isaure') { s.f.lettreFin = 'brulee'; s.f.redemption = 1; F.eff({ 'isaure.aff': 25 }, 'isaure'); F.fil('intrigue', .9); return N(I, 'Elle tient la lettre au-dessus d’une lanterne. Le papier noircit, se tord, disparaît. « Je trouverai un autre moyen d’échapper à ma belle-mère. Un moyen… honnête. » Elle a presque l’air soulagée.'); }
    if (qui === 'bruler') { s.f.lettreFin = 'brulee'; F.fil('intrigue', .6); return N(null, 'La flamme de la chandelle mange la calomnie. Personne ne la lira jamais. Mais Isaure, elle, ne sait pas où est passée sa lettre…'); }
  };

  F.tirFin = sc => {
    const s = S();
    if (sc >= 24) { s.f.tirGagne = 1; F.eff({ 'elise.vis': 12, 'elise.est': 8, 'aurele.aff': -8, lien: -5, rep: 5 }, 'aurele'); F.fil('coeur', .15); F.planche('tir_victoire'); }
    else { F.eff({ 'aurele.aff': 8 }, 'aurele'); F.planche('tir_defaite'); }
  };

  /* ---------- Événements à chaque changement de moment ---------- */
  F.onPeriode = () => {
    const s = S();
    if (s.day === 3 && s.per === 2 && !s.f.lettre) { s.f.lettre = 'aurele'; s.f.lettreFin = 'canon'; F.eff({ lien: 8 }); F.rumeur('Pendant la chasse, Aurèle a trouvé une lettre dans le vieux chêne (comme dans le roman).'); }
    if (s.day === 4 && s.per === 2 && !s.f.leon) { s.f.leon = 'aurele'; F.eff({ lien: 6 }); F.rumeur('Aurèle a retrouvé Léon dans la forêt, à la nuit tombée (comme dans le roman).'); }
    if (s.day === 2 && s.per === 0) F.rumeur('C’est jour de marché : deux étals sur la place.');
    if (s.day === 3 && s.per === 0) F.rumeur('La chasse royale part ce matin dans la forêt de l’est.');
    if (s.day === 4 && s.per === 1 && !s.f.leon) F.rumeur('Marthe : « Quelqu’un a vu le petit Léon ? Il est parti vers la forêt… »');
  };
  F.feuilletRoman = () => {
    const s = S();
    return [Math.min(1, Math.max(0, (60 - s.lien) / 40) * .6 + Math.max(0, s.r.elise.aff) / 80 * .4 + (s.f.invite ? .2 : 0) + (s.fils.coeur || 0)),
      s.fils.intrigue || 0, s.fils.village || 0];
  };
})();
