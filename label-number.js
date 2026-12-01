// Numéro de colis imprimé sur les bordereaux (« Imprimer tout »).
// Fichier partagé par le PC (require) et l'appli téléphone (<script>, copie dans telephone/) :
// si tu le modifies, recopie-le dans telephone/label-number.js.
//
// On AJOUTE une fine marge blanche en haut du bordereau (tel qu'il s'affiche, rotation comprise)
// et on y écrit « Colis n° » + le numéro dans un rond noir. Le bordereau lui-même n'est ni
// recouvert ni déplacé : adresse, codes-barres et QR code restent intacts.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LabelNumber = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  // page : page pdf-lib (déjà dans le document final) ; n : numéro ; font : police grasse
  // intégrée (StandardFonts.HelveticaBold) ; lib : le module pdf-lib (pour rgb).
  function addNumberBand(page, n, font, lib) {
    const { rgb, degrees } = lib;
    const box = page.getCropBox();
    const a = (((page.getRotation().angle || 0) % 360) + 360) % 360;
    const side = a === 90 || a === 270;
    const dispW = side ? box.height : box.width;
    // Hauteur de la marge : ~11 % de la largeur affichée (≈ 1 cm sur un bordereau de 10 cm)
    const B = Math.round(Math.max(22, Math.min(40, dispW * 0.11)));
    let X = box.x, Y = box.y, W = box.width, H = box.height;
    let band;
    if (a === 90) { X -= B; W += B; band = { x: X, y: Y, w: B, h: H }; }          // haut affiché = bord gauche
    else if (a === 180) { Y -= B; H += B; band = { x: X, y: Y, w: W, h: B }; }    // = bord bas
    else if (a === 270) { band = { x: X + W, y: Y, w: B, h: H }; W += B; }        // = bord droit
    else { band = { x: X, y: Y + H, w: W, h: B }; H += B; }                        // = bord haut
    for (const f of ['setMediaBox', 'setCropBox', 'setBleedBox', 'setTrimBox', 'setArtBox']) {
      if (typeof page[f] === 'function') page[f](X, Y, W, H);
    }
    // Fond blanc : cache tout ce qui dépasserait de l'ancienne zone visible.
    page.drawRectangle({ x: band.x, y: band.y, width: band.w, height: band.h, color: rgb(1, 1, 1) });

    // Coordonnées « affichées » (dx depuis la gauche, dy depuis le haut) → coordonnées de la page.
    const P = (dx, dy) => {
      if (a === 90) return { x: X + dy, y: Y + dx };
      if (a === 180) return { x: X + W - dx, y: Y + dy };
      if (a === 270) return { x: X + W - dy, y: Y + H - dx };
      return { x: X + dx, y: Y + H - dy };
    };
    const rot = degrees(a); // le texte tourne avec la page pour rester à l'endroit
    const label = String(n);
    const r = B * 0.42, cx = dispW - r - B * 0.3, cy = B / 2;
    const c = P(cx, cy);
    page.drawCircle({ x: c.x, y: c.y, size: r, color: rgb(0, 0, 0) });
    const fs = B * (label.length > 1 ? 0.46 : 0.56);
    const tw = font.widthOfTextAtSize(label, fs);
    const t = P(cx - tw / 2, cy + fs * 0.35);
    page.drawText(label, { x: t.x, y: t.y, size: fs, font, color: rgb(1, 1, 1), rotate: rot });
    const cap = 'Colis n°', cs = B * 0.36;
    const cw = font.widthOfTextAtSize(cap, cs);
    const tc = P(cx - r - B * 0.2 - cw, cy + cs * 0.35);
    page.drawText(cap, { x: tc.x, y: tc.y, size: cs, font, color: rgb(0, 0, 0), rotate: rot });
    // Trait fin sous la marge : repère pour la couper si besoin.
    const l1 = P(0, B), l2 = P(dispW, B);
    page.drawLine({ start: l1, end: l2, thickness: 0.6, color: rgb(0.6, 0.6, 0.6), dashArray: [3, 3] });
    return B;
  }
  return { addNumberBand };
}));
