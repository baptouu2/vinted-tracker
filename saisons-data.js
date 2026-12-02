// Calendrier des saisons : quoi vendre et quoi commander selon la période de l'année.
// Fichier partagé par l'appli PC (renderer/) et l'appli téléphone (copie dans telephone/) :
// si tu le modifies, recopie-le dans telephone/saisons-data.js et augmente le ?v= de son <script>.
//
// Ce sont des TENDANCES GÉNÉRALES de la seconde main en France (pas des statistiques Vinted) :
// l'onglet Saisons les complète avec tes propres ventes, et tu peux tout modifier.
// « buy » = à commander CE mois-ci pour vendre le mois suivant (commande + livraison + photos +
// mise en ligne : compter 3 à 6 semaines).
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Saisons = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  const MONTHS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  const SEASON = ['hiver', 'hiver', 'printemps', 'printemps', 'printemps', 'été', 'été', 'été', 'automne', 'automne', 'automne', 'hiver'];
  const ICON = { hiver: '❄️', printemps: '🌸', 'été': '☀️', automne: '🍂' };

  // Fiches par défaut (index 0 = janvier).
  const DEFAULTS = [
    { sell: ['Doudounes et manteaux', 'Pulls et sweats', 'Tenues de ski', 'Bottes et boots'],
      buy: ['Bijoux et accessoires (Saint-Valentin)', 'Vestes mi-saison : jean, trench, coupe-vent', 'Baskets'],
      tip: 'Soldes partout : les acheteurs comparent les prix. Garde des prix ronds et accepte un peu plus d\'offres pour écouler l\'hiver.' },
    { sell: ['Bijoux, sacs, parfums (Saint-Valentin)', 'Fin des manteaux et doudounes', 'Vestes mi-saison'],
      buy: ['Vestes en jean et trench', 'Baskets et sneakers', 'Sweats légers'],
      tip: 'Dernier mois pour les gros manteaux : baisse-les doucement plutôt que de les garder jusqu\'à l\'automne.' },
    { sell: ['Vestes mi-saison : jean, trench, bombers', 'Baskets', 'Sweats légers et hoodies'],
      buy: ['T-shirts et chemises', 'Robes légères', 'Jeans clairs'],
      tip: 'Les premiers beaux jours relancent les ventes : bon moment pour republier tes annonces.' },
    { sell: ['T-shirts et chemises', 'Robes légères', 'Jeans', 'Baskets'],
      buy: ['Maillots de bain', 'Shorts', 'Sandales', 'Lunettes de soleil'],
      tip: 'Commande l\'été maintenant : en mai, les maillots partent vite et les fournisseurs sont en rupture.' },
    { sell: ['Maillots de bain', 'Shorts et robes d\'été', 'Sandales', 'Tenues de festival'],
      buy: ['Maillots et tenues de plage', 'Lunettes de soleil', 'Casquettes et bobs'],
      tip: 'Fête des mères : bijoux et sacs se vendent bien la semaine d\'avant.' },
    { sell: ['Maillots de bain', 'Tenues d\'été', 'Lunettes de soleil', 'Tenues de festival'],
      buy: ['Sacs à dos et cartables (rentrée)', 'Jeans', 'Baskets'],
      tip: 'Fin juin : soldes d\'été. Les vacances commencent, les acheteurs sont moins actifs en juillet-août.' },
    { sell: ['Tenues de vacances et de plage', 'Shorts', 'Sandales'],
      buy: ['Sweats et hoodies', 'Vestes mi-saison', 'Fournitures et sacs de rentrée'],
      tip: 'Mois calme : prépare la rentrée et l\'automne (photos, annonces prêtes à publier).' },
    { sell: ['Sacs à dos et cartables', 'Jeans et baskets (rentrée)', 'Premières vestes'],
      buy: ['Sweats, hoodies et pulls', 'Vestes et manteaux légers', 'Bottes'],
      tip: 'Fin août : la rentrée arrive, les parents cherchent vêtements et sacs pour les enfants.' },
    { sell: ['Sweats et hoodies', 'Vestes mi-saison', 'Jeans', 'Baskets'],
      buy: ['Doudounes et manteaux', 'Pulls en maille', 'Déguisements (Halloween)'],
      tip: 'Saison des sweats : c\'est le meilleur moment pour les pulls rework.' },
    { sell: ['Pulls et sweats', 'Manteaux et premières doudounes', 'Bottes', 'Déguisements (Halloween)'],
      buy: ['Doudounes', 'Cadeaux : bijoux, accessoires, petits objets (Noël)', 'Pulls de Noël'],
      tip: 'Commande l\'hiver et Noël maintenant : en novembre-décembre, tout part vite.' },
    { sell: ['Doudounes et manteaux', 'Pulls et sweats', 'Idées cadeaux (Black Friday, Noël)'],
      buy: ['Pulls de Noël', 'Cadeaux de dernière minute', 'Tenues de ski'],
      tip: 'Black Friday : beaucoup d\'acheteurs, mais aussi beaucoup de promos. Les bonnes affaires partent en quelques heures.' },
    { sell: ['Idées cadeaux', 'Pulls de Noël', 'Doudounes et manteaux', 'Tenues de fête'],
      buy: ['Tenues de ski', 'Bijoux (Saint-Valentin)', 'Vestes mi-saison pour février-mars'],
      tip: 'Après le 20 décembre, les colis risquent d\'arriver après Noël : préviens dans l\'annonce.' },
  ];

  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  // n-ième jour de semaine du mois (weekday 0 = dimanche) ; n = -1 → le dernier.
  function nthWeekday(year, month, weekday, n) {
    if (n > 0) {
      const d = new Date(year, month, 1);
      d.setDate(1 + ((weekday - d.getDay() + 7) % 7) + (n - 1) * 7);
      return d;
    }
    const d = new Date(year, month + 1, 0);
    d.setDate(d.getDate() - ((d.getDay() - weekday + 7) % 7));
    return d;
  }
  // Temps forts d'une année (dates réelles, calculées).
  function events(year) {
    const thanksgiving = nthWeekday(year, 10, 4, 4);
    const blackFriday = new Date(year, 10, thanksgiving.getDate() + 1);
    // Soldes (règle française) : hiver = 2e mercredi de janvier, ou le 1er si le 2e tombe après le 12 ;
    // été = dernier mercredi de juin, ou l'avant-dernier s'il tombe après le 28.
    let winter = nthWeekday(year, 0, 3, 2);
    if (winter.getDate() > 12) winter = nthWeekday(year, 0, 3, 1);
    let summer = nthWeekday(year, 5, 3, -1);
    if (summer.getDate() > 28) summer = new Date(year, 5, summer.getDate() - 7);
    return [
      { name: 'Soldes d\'hiver', icon: '🏷️', date: winter },
      { name: 'Saint-Valentin', icon: '💝', date: new Date(year, 1, 14) },
      { name: 'Fête des mères', icon: '💐', date: nthWeekday(year, 4, 0, -1) },
      { name: 'Fête des pères', icon: '👔', date: nthWeekday(year, 5, 0, 3) },
      { name: 'Soldes d\'été', icon: '🏷️', date: summer },
      { name: 'Rentrée scolaire', icon: '🎒', date: new Date(year, 8, 1) },
      { name: 'Halloween', icon: '🎃', date: new Date(year, 9, 31) },
      { name: 'Black Friday', icon: '🛍️', date: blackFriday },
      { name: 'Noël', icon: '🎄', date: new Date(year, 11, 25) },
    ].map(e => ({ ...e, iso: iso(e.date), month: e.date.getMonth() }));
  }
  // Prochains temps forts à partir d'aujourd'hui (sur 12 mois glissants).
  function upcoming(now = new Date(), count = 3) {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return [...events(now.getFullYear()), ...events(now.getFullYear() + 1)]
      .filter(e => e.date >= today)
      .slice(0, count)
      .map(e => ({ ...e, days: Math.round((e.date - today) / 86400000) }));
  }
  // Fiche d'un mois = fiche par défaut + modifications de l'utilisateur (custom[month] = { sell, buy, tip, note }).
  function month(m, custom) {
    const d = DEFAULTS[m], c = (custom && custom[m]) || {};
    return {
      index: m, name: MONTHS[m], season: SEASON[m], icon: ICON[SEASON[m]],
      sell: Array.isArray(c.sell) ? c.sell : d.sell,
      buy: Array.isArray(c.buy) ? c.buy : d.buy,
      tip: typeof c.tip === 'string' ? c.tip : d.tip,
      note: typeof c.note === 'string' ? c.note : '',
      edited: !!(c.sell || c.buy || typeof c.tip === 'string'),
    };
  }
  // Type d'article d'après le titre (pour « tes ventes du mois »).
  const TYPES = [
    ['Sweats et pulls', /sweat|pull|hoodie|sweet|maille|cardigan|polaire/i],
    ['Doudounes et manteaux', /doudoune|manteau|parka|puffer/i],
    ['Vestes', /veste|blouson|trench|bomber|coupe-vent|jacket/i],
    ['T-shirts et chemises', /t-shirt|tee|chemise|polo|d[ée]bardeur|top\b/i],
    ['Jeans et pantalons', /jean|pantalon|cargo|jogging|short/i],
    ['Robes et jupes', /robe|jupe|combinaison|pyjama/i],
    ['Chaussures', /basket|sneaker|chaussure|botte|boots|sandale|asics|nike air|jordan/i],
    ['Bijoux', /bague|bijou|collier|bracelet|boucle|cha[iî]ne/i],
    ['Sacs', /sac\b|sac à|cabas|pochette|banane/i],
    ['Jeux et électronique', /ps4|ps5|switch|nintendo|manette|jbl|casque|souris|console|jeu/i],
  ];
  function typeOf(title) {
    for (const [name, re] of TYPES) if (re.test(String(title || ''))) return name;
    return 'Autre';
  }
  // Tes ventes, mois par mois (toutes années confondues) : nombre, CA, bénéfice, prix moyen, types.
  function myMonths(sales) {
    const out = Array.from({ length: 12 }, () => ({ count: 0, ca: 0, profit: 0, types: {}, years: new Set() }));
    for (const s of sales || []) {
      const m = Number(String(s.date || '').slice(5, 7)) - 1;
      if (!(m >= 0 && m < 12)) continue;
      const o = out[m], price = Number(s.price) || 0;
      o.count++; o.ca += price; o.profit += price - (Number(s.cost) || 0);
      o.years.add(String(s.date).slice(0, 4));
      const t = typeOf(s.name);
      o.types[t] = (o.types[t] || 0) + 1;
    }
    return out.map(o => ({
      count: o.count, ca: o.ca, profit: o.profit, avg: o.count ? o.ca / o.count : 0, years: [...o.years].sort(),
      top: Object.entries(o.types).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([name, n]) => ({ name, n })),
    }));
  }
  return { MONTHS, DEFAULTS, events, upcoming, month, typeOf, myMonths };
}));
