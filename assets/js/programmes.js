/* Les programmes du bureau : fonds d'écran, Paint, Game Boy, iPod, Tamagotchi, télé, appareil photo, autocollants, MSN, veille... */

// ---------- 1. Fonds d'écran ----------
Fen.programme('affichage', () => `<section class="fen" data-icone="affichage" style="--l:44rem;--h:46rem">
  <header class="titre"><h2 data-en="Wallpapers">Fonds d'écran</h2></header>
  <div class="corps affichage">
    <div class="moniteur" aria-hidden="true"><div></div></div>
    <div class="vignettes creux blanc"></div>
    <p data-en="The 3D logo reflects the wallpaper, whatever it is. You can also drop an image on the desktop.">Le logo en 3D reflète le fond, peu importe lequel. Tu peux aussi déposer une image sur le bureau.</p>
    <p class="rangee"><label class="bouton principal"><input type="file" accept="image/*" class="vu"><span data-en="Add my image...">Ajouter mon image...</span></label>
      <button type="button" class="bouton b-suivant" data-en="Next">Suivant</button><button type="button" class="bouton b-veille" data-en="Screen saver">Écran de veille</button></p>
  </div></section>`, f => {
  const boite = $('.vignettes', f), nomDe = w => LANGUE === 'en' && w.en || w.nom;
  function dessiner() {
    $('.moniteur div', f).style.backgroundImage = `url("${Fonds.actuel?.source}")`;
    boite.replaceChildren(...Fonds.liste().map(w => {
      const d = creer(`<div><button type="button" class="vignette" aria-pressed="${w === Fonds.actuel}"><i></i><span></span></button></div>`); $('i', d).style.backgroundImage = `url("${w.source}")`; $('span', d).textContent = nomDe(w);
      $('button', d).onclick = () => Fonds.choisir(w);
      if (w.perso) { const x = creer(`<button type="button" class="oter">×</button>`); x.setAttribute('aria-label', L('Enlever ', 'Remove ') + w.nom); x.onclick = async () => { await Fonds.oter(w.nom); dessiner(); }; d.append(x); }
      return d;
    }));
  }
  $('input', f).onchange = async e => { const x = e.target.files[0]; e.target.value = ''; if (x) await ajouterFond(x); dessiner(); };
  $('.b-suivant', f).onclick = () => Fonds.suivant(); $('.b-veille', f).onclick = () => Veille.lancer();
  addEventListener('wallpaper', dessiner); addEventListener('langue', dessiner); dessiner();
});
async function ajouterFond(fichier) {
  try { await Fonds.choisir(await Fonds.ajouter(fichier)); }
  catch (e) { Son.jouer('erreur'); bulle({ image: 'assets/icones/jpeg.png', titre: fichier.name, texte: L('Ce fichier n\'est pas une image lisible. Essaie un JPG ou un PNG.', 'This file is not a readable image. Try a JPG or a PNG.') }); }
}
addEventListener('dragover', e => { if (e.dataTransfer?.types.includes('Files')) e.preventDefault(); });
addEventListener('drop', e => { const f = [...e.dataTransfer?.files || []].find(x => x.type.startsWith('image/')); if (f) { e.preventDefault(); ajouterFond(f); } });

// ---------- 2. Paint ----------
Fen.programme('paint', () => {
  const T = [['pencil', 'Crayon', 'Pencil'], ['brush', 'Pinceau', 'Brush'], ['eraser', 'Gomme', 'Eraser'], ['fill', 'Remplir', 'Fill'], ['spray', 'Aérosol', 'Spray'], ['line', 'Ligne', 'Line'], ['rect', 'Rectangle', 'Rectangle'], ['ellipse', 'Ellipse', 'Ellipse'], ['tampon', 'Autocollant', 'Sticker']];
  const C = '#000000 #808080 #800000 #808000 #008000 #008080 #000080 #800080 #808040 #004040 #0080ff #004080 #4000ff #804000 #ffffff #c0c0c0 #ff0000 #ffff00 #00ff00 #00ffff #0000ff #ff00ff #ffff80 #00ff80 #80ffff #8080ff #ff0080 #ff8040'.split(' ');
  return `<section class="fen" data-icone="paint" data-titre="Paint" style="--l:58rem;--h:43rem"><header class="titre"><h2>Paint</h2></header>
  <div class="corps paint"><div class="outils">${T.map(([i, fr, en], n) => `<button type="button" data-o="${i}" aria-pressed="${!n}" aria-label="${fr}" data-en-aria-label="${en}" title="${fr}" data-en-title="${en}"><img src="assets/icones/${i === 'tampon' ? 'autocollants' : 'outil-' + i}.png" alt=""></button>`).join('')}</div>
  <div class="toile creux"><canvas width="240" height="150"></canvas></div>
  <div class="palette"><i class="actuelle" style="background:#000"></i><div class="couleurs">${C.map(c => `<button type="button" style="background:${c}" data-c="${c}" aria-label="${c}"></button>`).join('')}</div></div></div>
  <div class="sous-barre"><span class="rangee"><button type="button" class="bouton petit b-vie" aria-pressed="false" data-en="Bring to life">Donner vie</button><button type="button" class="bouton petit b-annuler" data-en="Undo">Annuler</button><button type="button" class="bouton petit b-neuf" data-en="Clear">Effacer</button></span>
  <span class="rangee"><button type="button" class="bouton petit b-fond" data-en="Set as wallpaper">Mettre en fond d'écran</button><button type="button" class="bouton petit b-png" data-en="Save">Enregistrer</button></span></div></section>`;
}, f => {
  const c = $('canvas', f), x = c.getContext('2d', { willReadFrequently: true }), W = 240, H = 150; let outil = 'pencil', couleur = '#000000', passe = [], vie = null, base = null;
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.imageSmoothingEnabled = false;
  const garder = () => { passe.push(x.getImageData(0, 0, W, H)); if (passe.length > 20) passe.shift(); };
  const choisir = o => { outil = o; $$('.outils button', f).forEach(b => b.setAttribute('aria-pressed', b.dataset.o === o)); };
  $$('.outils button', f).forEach(b => b.onclick = () => { choisir(b.dataset.o); Son.jouer('clic'); });
  $$('.couleurs button', f).forEach(b => b.onclick = () => { couleur = b.dataset.c; $('.actuelle', f).style.background = couleur; if (outil === 'eraser') choisir('pencil'); });
  const point = (a, b, t) => { x.fillRect(Math.round(a - t / 2), Math.round(b - t / 2), t, t); };
  function trait(a, b, d, e, t) { const n = Math.max(1, Math.ceil(Math.hypot(d - a, e - b))); for (let i = 0; i <= n; i++) point(a + (d - a) * i / n, b + (e - b) * i / n, t); }
  function ovale(a, b, d, e, t) { const cx = (a + d) / 2, cy = (b + e) / 2, rx = Math.abs(d - a) / 2, ry = Math.abs(e - b) / 2, n = Math.max(24, (rx + ry) * 4); for (let i = 0; i < n; i++) point(cx + rx * Math.cos(i / n * 6.2832), cy + ry * Math.sin(i / n * 6.2832), t); }
  function remplir(a, b) {
    const im = x.getImageData(0, 0, W, H), d = new Uint32Array(im.data.buffer), n = parseInt(couleur.slice(1), 16), neuf = (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0, vieux = d[b * W + a]; if (vieux === neuf) return;
    const p = [b * W + a]; while (p.length) { const i = p.pop(); if (d[i] !== vieux) continue; d[i] = neuf; const u = i % W; if (u) p.push(i - 1); if (u < W - 1) p.push(i + 1); if (i >= W) p.push(i - W); if (i < W * (H - 1)) p.push(i + W); } x.putImageData(im, 0, 0);
  }
  const ou = e => { const r = c.getBoundingClientRect(), k = Math.min(r.width / W, r.height / H); return [(e.clientX - r.left - (r.width - W * k) / 2) / k, (e.clientY - r.top - (r.height - H * k) / 2) / k]; };
  c.addEventListener('pointerdown', e => {
    if (e.button) return; c.setPointerCapture(e.pointerId); garder(); let [a, b] = ou(e); const A = a, B = b; x.fillStyle = outil === 'eraser' ? '#fff' : couleur;
    const avant = x.getImageData(0, 0, W, H), t = { pencil: 1, brush: 4, eraser: 9 }[outil];
    if (outil === 'fill') { remplir(borne(a | 0, 0, W - 1), borne(b | 0, 0, H - 1)); return; }
    if (outil === 'tampon') { const i = new Image(); i.onload = () => { const l = 46, h = l * i.height / i.width; x.imageSmoothingEnabled = true; x.drawImage(i, a - l / 2, b - h / 2, l, h); }; i.src = `assets/stickers/${pioche(['luma', 'usma-ecusson', 'conan-ballon', 'sonic', 'msn', 'usma-coupe', 'conan-sourire', 'poisson', 'cupcake'])}.webp`; Son.jouer('clic'); return; }
    if (t) trait(a, b, a, b, t);
    let pos = [a, b]; const aerosol = outil === 'spray' && setInterval(() => { for (let i = 0; i < 9; i++) { const q = hasard(0, 6.3), r = Math.random() * 9; point(pos[0] + Math.cos(q) * r, pos[1] + Math.sin(q) * r, 1); } }, 16);
    const bouge = ev => { const [d, g] = pos = ou(ev); if (t) { trait(a, b, d, g, t); a = d; b = g; } else if (!aerosol) { x.putImageData(avant, 0, 0); if (outil === 'line') trait(A, B, d, g, 2); if (outil === 'rect') { trait(A, B, d, B, 2); trait(d, B, d, g, 2); trait(d, g, A, g, 2); trait(A, g, A, B, 2); } if (outil === 'ellipse') ovale(A, B, d, g, 2); } };
    const fin = () => { clearInterval(aerosol); c.removeEventListener('pointermove', bouge); }; c.addEventListener('pointermove', bouge); c.addEventListener('pointerup', fin, { once: true }); c.addEventListener('pointercancel', fin, { once: true });
  });
  // « Donner vie » : le dessin devient un jeu de la vie de Conway, chaque naissance prend la couleur d'un voisin
  function generation() {
    const im = x.getImageData(0, 0, W, H), d = new Uint32Array(im.data.buffer), n = new Uint32Array(W * H).fill(0xffffffff);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let s = 0, k = 0; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) if (u || v) { const q = d[(j + v + H) % H * W + (i + u + W) % W]; if (q !== 0xffffffff) { s++; if (Math.random() < 1 / s) k = q; } } const m = d[j * W + i]; if (m !== 0xffffffff ? s === 2 || s === 3 : s === 3) n[j * W + i] = m !== 0xffffffff ? m : k; }
    d.set(n); x.putImageData(im, 0, 0);
  }
  const bv = $('.b-vie', f), arreter = () => { clearInterval(vie); vie = null; bv.setAttribute('aria-pressed', 'false'); };
  bv.onclick = () => { if (vie) return arreter(); garder(); vie = setInterval(generation, 90); bv.setAttribute('aria-pressed', 'true'); };
  f.addEventListener('ferme', arreter);
  $('.b-annuler', f).onclick = () => { arreter(); const p = passe.pop(); if (p) x.putImageData(p, 0, 0); };
  $('.b-neuf', f).onclick = () => { arreter(); garder(); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); };
  const grand = k => { const g = document.createElement('canvas'); g.width = W * k; g.height = H * k; const y = g.getContext('2d'); y.imageSmoothingEnabled = false; y.drawImage(c, 0, 0, g.width, g.height); return new Promise(ok => g.toBlob(ok, 'image/png')); };
  $('.b-fond', f).onclick = async () => ajouterFond(new File([await grand(8)], L('mon-dessin', 'my-drawing') + '.png', { type: 'image/png' }));
  $('.b-png', f).onclick = async () => { const a = document.createElement('a'); a.href = URL.createObjectURL(await grand(4)); a.download = L('dessin.png', 'drawing.png'); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  // un premier dessin, pour montrer l'exemple
  x.fillStyle = '#ff0000'; const p1 = [[60, 28], [76, 74], [38, 45], [82, 45], [44, 74], [60, 28]]; for (let i = 0; i < 5; i++) trait(...p1[i], ...p1[i + 1], 3); x.fillStyle = '#0000ff'; for (let i = 0; i < 90; i++) point(110 + i, 60 + Math.sin(i / 8) * 14, 3); x.fillStyle = '#008000'; ovale(128, 88, 168, 124, 3); base = true;
});

// ---------- 3. Appareils : écran découpé dans la vraie photo ----------
// e = [gauche, haut, largeur, hauteur] de l'écran en %, ra = largeur / hauteur de l'image, zones = boutons [x, y, largeur, hauteur, nom, texte fr, en]
const appareil = ({ image, icone, titre, en, l, ra, e, zones = [], ecran = '', aide }) => `<section class="fen appareil" data-icone="${icone}" data-titre="${titre}" data-titre-en="${en}" style="--l:${l}rem;--ra:${ra};--ex:${e[0]}%;--ey:${e[1]}%;--ew:${e[2]}%;--eh:${e[3]}%">
  <div class="ecran-app">${ecran}</div><img src="assets/appareils/${image}.webp" alt="">
  ${zones.map(([x, y, w, h, n, fr, e2]) => `<button type="button" class="zone" data-z="${n}" aria-label="${fr}" data-en-aria-label="${e2}" title="${fr}" data-en-title="${e2}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></button>`).join('')}
  ${aide ? `<span class="aide" data-en="${aide[1]}">${aide[0]}</span>` : ''}</section>`;
const zone = (f, n) => $(`[data-z="${n}"]`, f);

// ---------- 4. Serpent sur Game Boy ----------
Fen.programme('serpent', () => appareil({ image: 'game-boy', icone: 'game-boy', titre: 'Serpent', en: 'Snake', l: 25, ra: 596 / 997, e: [22.1, 11.9, 58.3, 32], ecran: '<canvas width="160" height="146"></canvas>',
  zones: [[20.8, 63.3, 10, 6, 'haut', 'Haut', 'Up'], [20.8, 73.3, 10, 6, 'bas', 'Bas', 'Down'], [12.4, 68.3, 9, 6, 'gauche', 'Gauche', 'Left'], [29.4, 68.3, 9, 6, 'droite', 'Droite', 'Right'], [88.7, 65.2, 14, 8.4, 'a', 'Jouer', 'Play'], [72, 69.7, 14, 8.4, 'b', 'Jouer', 'Play']],
  aide: ['Flèches ou croix pour bouger, A pour rejouer', 'Arrows or D-pad to move, A to restart'] }), f => {
  const x = $('canvas', f).getContext('2d'), C = 8, W = 20, H = 16, Y0 = 18, V = ['#9bbc0f', '#8bac0f', '#306230', '#0f380f']; let s, dir, file, balle, score, record = memoire.lire('serpent', 0), etat = 'titre', horloge_, tic = 0;
  const D = { haut: [0, -1], bas: [0, 1], gauche: [-1, 0], droite: [1, 0] };
  function neuf() { s = [[8, 8], [7, 8], [6, 8]]; dir = [1, 0]; file = []; score = 0; placer(); etat = 'jeu'; clearInterval(horloge_); horloge_ = setInterval(pas, 120); }
  const placer = () => { do balle = [Math.random() * W | 0, Math.random() * H | 0]; while (s.some(p => p[0] === balle[0] && p[1] === balle[1])); };
  function tourner(n) { if (etat !== 'jeu') return neuf(); const d = D[n], a = file.at(-1) || dir; if (file.length < 3 && d[0] + a[0] | d[1] + a[1]) file.push(d); }
  function pas() {
    if (Fen.active !== f || document.hidden) return; if (file.length) dir = file.shift();
    const t = [s[0][0] + dir[0], s[0][1] + dir[1]];
    if (t[0] < 0 || t[1] < 0 || t[0] >= W || t[1] >= H || s.slice(0, -1).some(p => p[0] === t[0] && p[1] === t[1])) { etat = 'fin'; clearInterval(horloge_); Son.jouer('erreur'); const bat = score > record; if (bat) { record = score; memoire.garder('serpent', record); } dessiner(); if (bat && score >= 5) alerte({ titre: 'record.sav', gros: L('Record : ', 'Best: ') + score, texte: L('Nouveau record sur ce poste.', 'New best score on this station.'), image: 'conan-ballon' }); return; }
    s.unshift(t); if (t[0] === balle[0] && t[1] === balle[1]) { score++; Son.jouer('mange'); placer(); } else s.pop(); dessiner();
  }
  const texte = (t, y, k = 1) => { x.font = `${16 * k}px "VGA DOS"`; x.fillStyle = V[3]; x.textAlign = 'center'; x.fillText(t, 80, y); };
  function dessiner() {
    x.fillStyle = V[0]; x.fillRect(0, 0, 160, 146); x.textBaseline = 'alphabetic';
    if (etat === 'titre') { texte(L('SERPENT', 'SNAKE'), 60, 2); if (tic % 2) texte(L('appuie sur A', 'press A'), 96); texte('record ' + record, 126); return; }
    x.fillStyle = V[3]; x.fillRect(0, Y0 - 2, 160, 1); x.font = '16px "VGA DOS"'; x.textAlign = 'left'; x.fillText(String(score).padStart(3, '0'), 3, 13); x.textAlign = 'right'; x.fillText('max ' + Math.max(record, score), 157, 13);
    x.fillStyle = V[1]; for (let j = 0; j < H; j++) for (let i = j % 2; i < W; i += 2) x.fillRect(i * C, Y0 + j * C, C, C);
    s.forEach(([a, b], i) => { x.fillStyle = i ? V[2] : V[3]; x.fillRect(a * C, Y0 + b * C, C - 1, C - 1); if (!i) { x.fillStyle = V[0]; x.fillRect(a * C + (dir[0] > 0 ? 5 : dir[0] < 0 ? 1 : 2), Y0 + b * C + (dir[1] > 0 ? 5 : dir[1] < 0 ? 1 : 2), 1, 1); x.fillRect(a * C + (dir[0] ? (dir[0] > 0 ? 5 : 1) : 5), Y0 + b * C + (dir[0] ? 5 : (dir[1] > 0 ? 5 : 1)), 1, 1); } });
    const [a, b] = balle, X = a * C, Y = Y0 + b * C; x.fillStyle = V[3]; x.fillRect(X + 1, Y, 5, 7); x.fillRect(X, Y + 1, 7, 5); x.fillStyle = V[0]; x.fillRect(X + 2, Y + 1, 3, 1); x.fillRect(X + 1, Y + 3, 1, 2); x.fillRect(X + 5, Y + 3, 1, 2); x.fillRect(X + 3, Y + 5, 1, 1);
    if (etat === 'fin') { x.fillStyle = V[0]; x.fillRect(22, 58, 116, 46); x.fillStyle = V[3]; x.fillRect(22, 58, 116, 1); x.fillRect(22, 103, 116, 1); texte(L('PERDU', 'GAME OVER'), 78); texte(L('A : rejouer', 'A: again'), 96); }
  }
  for (const n in D) zone(f, n).addEventListener('pointerdown', e => { e.preventDefault(); tourner(n); }); for (const n of ['a', 'b']) zone(f, n).onclick = () => { if (etat !== 'jeu') neuf(); };
  f.addEventListener('keydown', e => { const n = { ArrowUp: 'haut', ArrowDown: 'bas', ArrowLeft: 'gauche', ArrowRight: 'droite', w: 'haut', s: 'bas', a: 'gauche', d: 'droite' }[e.key]; if (n) { e.preventDefault(); tourner(n); } else if ((e.key === 'Enter' || e.key === ' ') && etat !== 'jeu') { e.preventDefault(); neuf(); } });
  let d0; $('.ecran-app', f).addEventListener('touchstart', e => { d0 = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true }); $('.ecran-app', f).addEventListener('touchend', e => { const u = e.changedTouches[0].clientX - d0[0], v = e.changedTouches[0].clientY - d0[1]; if (Math.max(Math.abs(u), Math.abs(v)) > 14) tourner(Math.abs(u) > Math.abs(v) ? u > 0 ? 'droite' : 'gauche' : v > 0 ? 'bas' : 'haut'); else if (etat !== 'jeu') neuf(); });
  setInterval(() => { tic++; if (etat === 'titre' && f.classList.contains('ouverte')) dessiner(); }, 600); document.fonts.load('16px "VGA DOS"').then(dessiner); f.addEventListener('ferme', () => { if (etat === 'jeu') { etat = 'titre'; clearInterval(horloge_); } });
});

// ---------- 5. Musique ----------
// Pour ajouter une chanson : dépose le fichier (MP3, M4A, OGG...) dans assets/musique. Rien à coder, le nom du fichier devient le titre.
// S'ajoutent ensuite trois morceaux originaux joués en direct par le navigateur.
const Musique = (() => {
  // chaque morceau : tempo, basse, accords, mélodie (demi-tons au-dessus de la base, null = silence), batterie
  const N = null, MORCEAUX = [
    { nom: 'Colline, 8 h', en: 'Hill, 8 am', bpm: 88, base: 57, voix: 'triangle', nappe: true, accords: [[0, 4, 7, 11], [-3, 0, 4, 7], [5, 9, 12, 16], [7, 11, 14, 17]], melodie: [12, N, 16, N, 19, N, 16, 14, N, 12, N, 7, N, N, 11, N, 12, N, 16, N, 21, N, 19, 16, N, 14, N, 12, N, N, N, N, 17, N, 16, N, 12, N, 9, 12, N, 14, N, 16, N, N, 12, N, 14, N, 11, N, 7, N, 11, 14, N, 17, N, 16, N, 14, N, N], grosse: [0, 8], caisse: [], cymbale: [4, 12] },
    { nom: 'Poste 07', en: 'Station 07', bpm: 128, base: 52, voix: 'square', accords: [[0, 7, 12], [3, 10, 15], [-4, 3, 8], [-2, 5, 10]], melodie: [12, N, 12, 15, N, 12, N, 10, 12, N, 19, N, 17, N, 15, N, 15, N, 15, 17, N, 15, N, 14, 15, N, 22, N, 20, N, 19, N, 12, N, 12, 15, N, 12, N, 10, 8, N, 15, N, 12, N, 8, N, 10, N, 10, 14, N, 17, N, 14, 22, N, 20, N, 17, N, 14, N], grosse: [0, 4, 8, 12], caisse: [4, 12], cymbale: [2, 6, 10, 14] },
    { nom: 'Nuit au cyber', en: 'Cybercafé night', bpm: 100, base: 50, voix: 'sawtooth', accords: [[0, 7, 12], [1, 8, 13], [0, 7, 12], [-2, 5, 10]], melodie: [12, 13, 16, N, 17, 16, 13, N, 12, N, N, 13, 12, 10, N, N, 13, 16, 17, N, 19, 17, 16, 13, 16, N, 13, N, 12, N, N, N, 19, N, 20, 19, 17, N, 16, 17, 16, N, 13, N, 12, 13, 16, N, 10, 12, 13, N, 12, N, 10, 8, 10, N, 12, N, 12, N, N, N], grosse: [0, 6, 8], caisse: [3, 11, 14], cymbale: [2, 5, 10, 12] }
  ];
  let i = 0, joue = false, pas = 0, prochain = 0, minuterie, sortie, analyse, echo, debut = 0, chargement, relie = false;
  const DOSSIER = 'assets/musique/', lecteur = new Audio(); lecteur.preload = 'none';
  const f = n => 440 * Math.pow(2, (n - 69) / 12);
  function brancher() {
    const c = Son.contexte(); if (sortie) return c; sortie = c.createGain(); sortie.gain.value = .55; analyse = c.createAnalyser(); analyse.fftSize = 128; analyse.smoothingTimeConstant = .8;
    echo = c.createDelay(1); const r = c.createGain(), e = c.createGain(); r.gain.value = .34; e.gain.value = .3; echo.connect(r).connect(echo); echo.connect(e).connect(sortie); sortie.connect(analyse).connect(c.destination); return c;
  }
  function voix(c, n, t, d, v, type, coupe, versEcho) { const o = c.createOscillator(), g = c.createGain(), q = c.createBiquadFilter(); o.type = type; o.frequency.value = f(n); q.type = 'lowpass'; q.frequency.setValueAtTime(coupe, t); q.frequency.exponentialRampToValueAtTime(Math.max(200, coupe * .35), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0006, t + d); o.connect(q).connect(g).connect(sortie); if (versEcho) g.connect(echo); o.start(t); o.stop(t + d + .03); }
  function tambour(c, t, quoi) {
    const g = c.createGain(); g.connect(sortie);
    if (quoi === 'grosse') { const o = c.createOscillator(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + .12); g.gain.setValueAtTime(.55, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g); o.start(t); o.stop(t + .25); return; }
    const d = quoi === 'caisse' ? .13 : .04, b = c.createBuffer(1, c.sampleRate * d | 0, c.sampleRate), x = b.getChannelData(0); for (let k = 0; k < x.length; k++) x[k] = Math.random() * 2 - 1; const s = c.createBufferSource(), h = c.createBiquadFilter(); s.buffer = b; h.type = quoi === 'caisse' ? 'bandpass' : 'highpass'; h.frequency.value = quoi === 'caisse' ? 1800 : 7000; g.gain.setValueAtTime(quoi === 'caisse' ? .3 : .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(h).connect(g); s.start(t);
  }
  function planifier() {
    const c = Son.ctx, m = MORCEAUX[i], d = 60 / m.bpm / 4; echo.delayTime.value = d * 3;
    while (prochain < c.currentTime + .15) {
      const q = pas % 16, a = m.accords[(pas / 16 | 0) % 4], n = m.melodie[pas % m.melodie.length], entree = pas >= 32;
      if (entree && n !== null) voix(c, m.base + n, prochain, d * (m.nappe ? 5 : 2.6), m.voix === 'triangle' ? .2 : .085, m.voix, m.nappe ? 2600 : 3200, true);
      if (m.nappe) { if (q === 0) a.forEach(k => voix(c, m.base + k, prochain, d * 17, .05, 'sawtooth', 900)); if (q % 2 === 0) voix(c, m.base + 12 + a[(q / 2) % a.length], prochain, d * 3, .05, 'sine', 4000, true); }
      else if (q % 4 === 2 || q % 8 === 7) a.forEach(k => voix(c, m.base + k, prochain, d * 1.6, .035, 'square', 1500));
      if (q % 8 === 0 || q % 8 === 3 || (!m.nappe && q % 8 === 6)) voix(c, m.base + a[0] - 12, prochain, d * 2.6, .2, 'triangle', 900);
      if (pas >= 16) for (const k of ['grosse', 'caisse', 'cymbale']) if (m[k].includes(q)) tambour(c, prochain, k);
      prochain += d; pas++;
    }
  }
  const dire = () => dispatchEvent(new CustomEvent('musique'));
  function basculer(force) {
    const v = force ?? !joue; if (v === joue) return joue; joue = v; const m = MORCEAUX[i], c = brancher();
    if (joue) {
      sortie.gain.cancelScheduledValues(0); sortie.gain.value = .55; debut = Date.now();
      if (m.fichier) {
        if (!relie) { c.createMediaElementSource(lecteur).connect(sortie); relie = true; }
        const u = new URL(m.fichier, location.href).href; if (lecteur.src !== u) lecteur.src = u;
        lecteur.play().catch(e => { if (e.name === 'NotAllowedError') { joue = false; dire(); } });
      } else { prochain = c.currentTime + .08; minuterie = setInterval(planifier, 40); }
    } else { clearInterval(minuterie); lecteur.pause(); sortie.gain.setTargetAtTime(0, c.currentTime, .05); }
    dire(); return joue;
  }
  let suite;
  function aller(n) { const j = joue || !!suite; clearTimeout(suite); suite = null; if (joue) basculer(false); i = (n + MORCEAUX.length) % MORCEAUX.length; pas = 0; if (lecteur.src) lecteur.currentTime = 0; if (j) suite = setTimeout(() => { suite = null; basculer(true); }, 180); dire(); }
  lecteur.addEventListener('ended', () => aller(i + 1));
  lecteur.addEventListener('timeupdate', () => dispatchEvent(new CustomEvent('minutage')));
  lecteur.addEventListener('error', () => { // fichier illisible ou pas encore en ligne : on le retire de la liste
    const m = MORCEAUX[i]; if (!m.fichier || !joue) return; joue = false; MORCEAUX.splice(i, 1); i %= MORCEAUX.length; dire();
    bulle({ image: 'assets/icones/ipod.png', titre: m.nom, texte: L('Ce morceau ne peut pas être lu.', 'This track cannot be played.') });
  });
  // les chansons du dossier : GitHub donne la liste ; s'il ne répond pas, on prend la dernière connue
  const titre = n => n.replace(/\.\w+$/, '').replace(/^\d{2}\s*[-._]\s*/, '').replace(/_/g, ' ').trim();
  const charger = () => chargement = chargement || fetch('https://api.github.com/repos/DHMPROG/DHMPROG.github.io/contents/assets/musique')
    .then(r => r.ok ? r.json() : Promise.reject()).then(l => { const n = l.map(x => x.name).filter(x => /\.(mp3|m4a|aac|ogg|opus|wav|flac)$/i.test(x)); memoire.garder('chansons', n); return n; })
    .catch(() => memoire.lire('chansons', [])).then(l => {
      l.sort((a, b) => a.localeCompare(b, 'fr', { numeric: true })); MORCEAUX.unshift(...l.map(n => ({ nom: titre(n), en: titre(n), fichier: DOSSIER + encodeURIComponent(n) })));
      if (joue || suite || i) i += l.length; dire();
    });
  setTimeout(charger, 2500);
  return { MORCEAUX, basculer, aller, charger, lecteur, get i() { return i; }, get joue() { return joue; }, get debut() { return debut; }, spectre(t) { analyse?.getByteFrequencyData(t); } };
})();
Fen.programme('ipod', () => appareil({ image: 'ipod', icone: 'ipod', titre: 'Musique', en: 'Music', l: 24, ra: 779 / 1234, e: [7.4, 4.9, 84.6, 42.6], ecran: '<div class="ipod-ecran"><header>DHM</header><ul></ul><canvas width="164" height="60"></canvas><footer></footer></div>',
  zones: [[49.9, 57.7, 20, 7, 'menu', 'Morceau au hasard', 'Random track'], [25.5, 72.6, 13, 12, 'avant', 'Précédent', 'Previous'], [74.3, 72.6, 13, 12, 'apres', 'Suivant', 'Next'], [49.9, 88.2, 20, 7, 'lecture', 'Lecture ou pause', 'Play or pause'], [49.9, 73.1, 23.6, 15, 'centre', 'Lecture ou pause', 'Play or pause']] }), f => {
  const e = $('.ecran-app', f), x = $('canvas', f).getContext('2d'), t = new Uint8Array(64), M = Musique;
  const temps = s => isFinite(s) ? (s / 60 | 0) + ':' + String(s % 60 | 0).padStart(2, '0') : '-:--';
  const pied = () => { const m = M.MORCEAUX[M.i]; $('footer', f).textContent = !M.joue ? L('Appuie au centre', 'Press the center') : m.fichier ? temps(M.lecteur.currentTime) + ' / ' + temps(M.lecteur.duration) : L('Joué en direct par ton navigateur', 'Played live by your browser'); };
  const maj = () => { $('ul', f).innerHTML = M.MORCEAUX.map((m, k) => `<li class="${k === M.i ? 'la' : ''}"><span>${echappe(L(m.nom, m.en))}</span><span>${k === M.i && M.joue ? '♫' : ''}</span></li>`).join('');
    const u = $('ul', f), li = $('.la', u); if (li) { const h = li.offsetTop - u.offsetTop; if (h < u.scrollTop) u.scrollTop = h; else if (h + li.offsetHeight > u.scrollTop + u.clientHeight) u.scrollTop = h + li.offsetHeight - u.clientHeight; } pied(); };
  const taille = () => e.style.setProperty('--u', e.clientWidth / 15.5 + 'px'); new ResizeObserver(taille).observe(e); taille();
  zone(f, 'avant').onclick = () => M.aller(M.i - 1); zone(f, 'apres').onclick = () => M.aller(M.i + 1); zone(f, 'lecture').onclick = zone(f, 'centre').onclick = () => M.basculer(); zone(f, 'menu').onclick = () => M.aller(M.i + 1 + (Math.random() * (M.MORCEAUX.length - 1) | 0));
  $('ul', f).onclick = q => { const k = $$('li', f).indexOf(q.target.closest('li')); if (k < 0) return; if (k === M.i) return M.basculer(); const j = M.joue; M.aller(k); if (!j) M.basculer(true); };
  M.charger(); addEventListener('minutage', () => { if (f.classList.contains('ouverte')) pied(); });
  addEventListener('musique', maj); addEventListener('langue', maj); maj();
  (function dessine() { requestAnimationFrame(dessine); if (!f.classList.contains('ouverte')) return; x.clearRect(0, 0, 164, 60); if (M.joue) M.spectre(t); else t.fill(0); for (let k = 0; k < 20; k++) { const h = Math.max(2, t[k * 2 + 1] / 255 * 54); x.fillStyle = '#1f66d8'; for (let y = 0; y < h; y += 4) x.fillRect(4 + k * 8, 56 - y, 6, 3); } })();
});

// ---------- 6. Tamagotchi : une disquette à nourrir au café ----------
Fen.programme('tamagotchi', () => appareil({ image: 'tamagotchi', icone: 'tamagotchi', titre: 'Tamagotchi', en: 'Tamagotchi', l: 25, ra: 839 / 992, e: [27.4, 26.6, 45.4, 40], ecran: '<canvas width="48" height="50"></canvas>',
  zones: [[32.7, 83.3, 12, 10, 'cafe', 'Donner un café', 'Give coffee'], [49.7, 86.8, 12, 10, 'jouer', 'Jouer', 'Play'], [66.7, 83.3, 12, 10, 'dodo', 'Dodo', 'Sleep']], aide: ['Les boutons : café, jouer, dodo', 'Buttons: coffee, play, sleep'] }), f => {
  const x = $('canvas', f).getContext('2d'), NOIR = '#1c2410', FOND = '#c3cfa8';
  const v = Object.assign({ cafe: 3, joie: 3, energie: 3, vu: Date.now(), ne: 0 }, memoire.lire('tamagotchi', {})); let action = null, fin = 0, t = 0, pos = 0, sens = 1;
  { const h = (Date.now() - v.vu) / 36e5; v.cafe = Math.max(0, v.cafe - h * .5); v.joie = Math.max(0, v.joie - h * .35); v.energie = Math.min(4, v.energie + h * .5); }
  const garder = () => { v.vu = Date.now(); memoire.garder('tamagotchi', v); };
  const D = ['..XXXXXXXXXX..', '..X.XXXXX..XX.', '..X.X..XX..X.X', '..X.X..XX..X.X', '..X.XXXXX..X.X', '..X........X.X', '..X........X.X', '..X........X.X', '..X........X.X', '..XXXXXXXXXXXX'].map(l => l.slice(1));
  const px = (a, b, l = 1, h = 1, c = NOIR) => { x.fillStyle = c; x.fillRect(a, b, l, h); };
  function tete(a, b, humeur) {
    px(a, b, 14, 14, FOND); px(a, b, 14, 1); px(a, b, 1, 14); px(a, b + 13, 14, 1); px(a + 13, b + 2, 1, 12); px(a + 12, b + 1, 1, 1); px(a + 13, b, 1, 2, FOND); // la disquette
    px(a + 4, b + 1, 6, 3); px(a + 8, b + 1, 1, 2, FOND);
    if (humeur === 'dort') { px(a + 3, b + 7, 2, 1); px(a + 9, b + 7, 2, 1); } else if (humeur === 'content') { px(a + 3, b + 7, 1, 1); px(a + 4, b + 6, 1, 1); px(a + 5, b + 7, 1, 1); px(a + 8, b + 7, 1, 1); px(a + 9, b + 6, 1, 1); px(a + 10, b + 7, 1, 1); } else { px(a + 4, b + 6, 1, 2); px(a + 9, b + 6, 1, 2); }
    if (humeur === 'triste') { px(a + 6, b + 9, 2, 1); px(a + 5, b + 10, 1, 1); px(a + 8, b + 10, 1, 1); } else if (humeur === 'mange' && t % 2) px(a + 6, b + 9, 2, 2); else { px(a + 5, b + 9, 1, 1); px(a + 8, b + 9, 1, 1); px(a + 6, b + 10, 2, 1); }
  }
  const pieds = (a, b, k) => { px(a + (k ? 2 : 3), b + 14, 2, 2); px(a + (k ? 10 : 9), b + 14, 2, 2); };
  function dessiner() {
    t++; if (fin && Date.now() > fin) { action = null; fin = 0; }
    x.fillStyle = FOND; x.fillRect(0, 0, 48, 50); const triste = v.cafe < 1 || v.joie < 1;
    // jauges : café, joie, énergie
    [[v.cafe, [[0, 0, 4, 1], [0, 0, 1, 4], [3, 0, 1, 4], [0, 3, 4, 1], [4, 1, 1, 2]]], [v.joie, [[0, 0, 2, 1], [3, 0, 2, 1], [0, 1, 5, 1], [1, 2, 3, 1], [2, 3, 1, 1]]], [v.energie, [[2, 0, 2, 1], [1, 1, 2, 1], [1, 2, 3, 1], [2, 3, 1, 1]]]].forEach(([n, d], i) => { d.forEach(q => px(2 + i * 16 + q[0], 2 + q[1], q[2], q[3])); for (let k = 0; k < 4; k++) px(8 + i * 16 + k * 2, 3, 1, k < Math.round(n) ? 3 : 1); });
    px(0, 8, 48, 1); px(0, 42, 48, 1);
    if (!v.ne) { const d = t % 4 === 1 ? 1 : t % 4 === 3 ? -1 : 0; for (const [a, b, l] of [[5, 0, 6], [3, 1, 10], [2, 2, 12], [1, 4, 14], [0, 7, 16], [0, 14, 16], [1, 17, 14], [3, 19, 10]]) px(16 + d + a, 20 + b, l, 1); px(16 + d, 27, 1, 8); px(31 + d, 27, 1, 8); px(17 + d, 24, 1, 3); px(30 + d, 24, 1, 3); px(21 + d, 27, 2, 2); px(26 + d, 31, 2, 2); return; }
    if (action !== 'dort') { if (t % 3 === 0) { pos += sens; if (Math.abs(pos) > 10) sens *= -1; } }
    const a = 17 + pos, saut = action === 'joue' && t % 2 ? 5 : 0, b = 26 - saut;
    tete(a, b, action === 'dort' ? 'dort' : action === 'mange' ? 'mange' : action === 'joue' ? 'content' : triste ? 'triste' : t % 9 === 0 ? 'dort' : 'normal'); pieds(a, b, t % 2 && action !== 'dort');
    if (action === 'dort') { const k = t % 4; px(34, 20 - k, 4, 1); px(36, 21 - k); px(35, 22 - k); px(34, 23 - k, 4, 1); }
    if (action === 'mange') { px(a + (sens > 0 ? 17 : -8), 34, 5, 5); px(a + (sens > 0 ? 18 : -7), 34, 3, 1, FOND); px(a + (sens > 0 ? 22 : -3), 35, 1, 3); if (t % 2) { px(a + (sens > 0 ? 18 : -7), 31); px(a + (sens > 0 ? 20 : -5), 30); } }
    if (action === 'joue') { const k = t % 4; px(6 + k * 10, 38 - [0, 6, 0, 6][k], 3, 3); px(7 + k * 10, 39 - [0, 6, 0, 6][k], 1, 1, FOND); }
  }
  const faire = (n, ms, change) => () => { if (!v.ne) { v.ne = Date.now(); Son.jouer('gagne'); garder(); dessiner(); return; } if (action === 'dort' && n !== 'dort') return; action = n; fin = Date.now() + ms; change(); for (const k of ['cafe', 'joie', 'energie']) v[k] = borne(v[k], 0, 4); Son.jouer('mange'); garder(); dessiner(); };
  zone(f, 'cafe').onclick = faire('mange', 2800, () => { v.cafe += 1; v.energie += .5; }); zone(f, 'jouer').onclick = faire('joue', 3200, () => { v.joie += 1; v.energie -= .7; v.cafe -= .3; }); zone(f, 'dodo').onclick = faire('dort', 6000, () => { v.energie += 2; });
  setInterval(() => { if (f.classList.contains('ouverte')) dessiner(); }, 420); setInterval(() => { if (!v.ne || !f.classList.contains('ouverte')) return; v.cafe = Math.max(0, v.cafe - .25); v.joie = Math.max(0, v.joie - .2); garder(); }, 2e4); dessiner();
});

// ---------- 7. Télévision ----------
Fen.programme('tele', () => appareil({ image: 'tele', icone: 'tele', titre: 'Télévision', en: 'Television', l: 46, ra: 1300 / 934, e: [8.4, 11.6, 63.8, 70], ecran: '<div class="chaine"></div><canvas class="neige" width="160" height="120" style="position:absolute;inset:0"></canvas>',
  zones: [[87.7, 77.7, 11, 15, 'chaine', 'Chaîne suivante', 'Next channel']], aide: ['Tourne le bouton pour changer de chaîne', 'Turn the knob to change the channel'] }), f => {
  const e = $('.ecran-app', f), boite = $('.chaine', f), n = $('.neige', f), x = n.getContext('2d'), im = x.createImageData(160, 120); let c = 0, nettoie = null, neige = 0;
  e.style.cssText += 'background:#000;container-type:size'; boite.style.cssText = 'position:absolute;inset:0;overflow:hidden;color:#fff;font:400 5.2cqw/1.25 var(--dos);padding:6cqh 6cqw';
  const CHAINES = [
    async b => { // télétexte : les vrais derniers commits du site
      b.style.background = '#000'; b.innerHTML = `<div style="color:#ff0">P100 DHM TEXT <span style="color:#fff">${new Date().toLocaleDateString('fr-CA')}</span></div><div style="background:#00f;margin:.3em 0;padding:0 .3em">${L('Derniers commits', 'Latest commits')}</div><div class="l" style="color:#0ff">...</div>`;
      const l = await commits(); const z = $('.l', b); if (!z) return; z.replaceChildren(...(l?.length ? l.slice(0, 5).map(k => { const d = document.createElement('div'); d.textContent = k.d.slice(5) + ' ' + k.m; d.style.cssText = 'white-space:nowrap;overflow:hidden;text-overflow:clip'; return d; }) : [document.createTextNode(L('GitHub ne répond pas.', 'GitHub is not answering.'))]));
    },
    b => { b.style.background = 'linear-gradient(90deg,#fff 0 14.3%,#ff0 0 28.6%,#0ff 0 42.9%,#0f0 0 57.2%,#f0f 0 71.5%,#f00 0 85.8%,#00f 0)'; b.innerHTML = `<div style="position:absolute;inset:24% 14%;background:#000;padding:4cqh 5cqw;font-size:6cqw;line-height:1.3">216 ${L('membres', 'members')}<br>1 app iOS<br>3 ${L('projets', 'projects')}<br>0 ${L('surréservation', 'overbooked')}</div>`; },
    b => { b.style.background = 'radial-gradient(#7a1fd0,#12001f)'; b.innerHTML = '<canvas style="position:absolute;inset:4%;width:92%;height:92%"></canvas>'; let o, mort = false; Chrome3D($('canvas', b), { modele: 'coeur', camera: 10.2, tourne: true, visible: () => f.classList.contains('ouverte') }).then(q => { if (mort) q.detruire(); else o = q; }).catch(() => {}); return () => { mort = true; o?.detruire(); }; },
    b => { b.style.background = '#000'; b.innerHTML = '<canvas width="64" height="48" style="position:absolute;inset:0;width:100%;height:100%"></canvas>'; const y = $('canvas', b).getContext('2d'), W = 64, H = 48; let g = Uint8Array.from({ length: W * H }, () => Math.random() < .3), k = 0;
      const i = setInterval(() => { if (!f.classList.contains('ouverte')) return; g = g.map((v, q) => { let s = 0; for (let a = -1; a < 2; a++) for (let d = -1; d < 2; d++) if (a || d) s += g[((q / W | 0) + a + H) % H * W + (q % W + d + W) % W]; return s === 3 || v && s === 2 ? 1 : 0; }); if (++k % 260 === 0) g = g.map(() => Math.random() < .3 ? 1 : 0); y.fillStyle = '#000'; y.fillRect(0, 0, W, H); g.forEach((v, q) => { if (v) { y.fillStyle = ['#ff3b3b', '#fff', '#ff3b3b', '#35c8ff'][(q % W >> 3) % 4]; y.fillRect(q % W, q / W | 0, 1, 1); } }); }, 110); return () => clearInterval(i); }
  ];
  function zapper(k) { nettoie?.(); nettoie = null; c = (k + CHAINES.length) % CHAINES.length; neige = 16; Son.jouer('glisse'); boite.innerHTML = ''; const r = CHAINES[c](boite); if (typeof r === 'function') nettoie = r; const z = zone(f, 'chaine'); z.style.rotate = c * 40 + 'deg'; }
  zone(f, 'chaine').onclick = () => zapper(c + 1); let bouge = false; e.addEventListener('pointerdown', () => { bouge = false; }); e.addEventListener('click', () => { if (!f._glisse) zapper(c + 1); });
  setInterval(() => { if (!f.classList.contains('ouverte')) return; n.style.opacity = neige > 0 ? 1 : .07; if (neige > 0) neige--; for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255 | 0; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } x.putImageData(im, 0, 0); }, 45);
  f.addEventListener('ouvre', () => zapper(c)); f.addEventListener('ferme', () => { nettoie?.(); nettoie = null; }); addEventListener('langue', () => { if (f.classList.contains('ouverte')) zapper(c); });
});

// ---------- 8. Appareil photo : son écran filtre ce qu'il y a derrière ----------
const Photo = { declencher() {} };
Fen.programme('photo', () => appareil({ image: 'canon', icone: 'appareil-photo', titre: 'Appareil photo', en: 'Camera', l: 36, ra: 1295 / 842, e: [6.4, 30.6, 48.9, 56.2], ecran: '<div class="viseur"><b class="rec">REC</b><em></em></div>',
  zones: [[74.4, 2.6, 16, 9, 'photo', 'Prendre la photo', 'Take the picture'], [79.2, 59.4, 10, 15, 'mode', 'Changer de filtre', 'Change filter']], aide: ['Déplace-moi. En haut : photo. Au centre : filtre.', 'Drag me. Top: picture. Center: filter.'] }), f => {
  const MODES = [['Vision nocturne', 'Night vision', 'grayscale(1) brightness(.85) contrast(1.35) sepia(1) hue-rotate(60deg) saturate(3)'], ['Négatif', 'Negative', 'invert(1)'], ['Thermique', 'Thermal', 'grayscale(1) contrast(1.4) invert(1) sepia(1) saturate(7) hue-rotate(-35deg)'], ['Été 2008', 'Summer 2008', 'sepia(.45) saturate(1.7) contrast(1.15) brightness(1.08)'], ['Noir et blanc', 'Black and white', 'grayscale(1) contrast(1.5)'], ['Bonbon', 'Candy', 'saturate(2.6) hue-rotate(290deg)']];
  let m = 0; const v = $('.viseur', f), maj = () => { v.style.backdropFilter = v.style.webkitBackdropFilter = MODES[m][2]; $('em', v).textContent = L(MODES[m][0], MODES[m][1]); };
  zone(f, 'mode').onclick = () => { m = (m + 1) % MODES.length; Son.jouer('clic'); maj(); }; addEventListener('langue', maj); maj();
  Photo.declencher = async () => {
    Son.jouer('photo'); f.classList.remove('enregistre'); void f.offsetWidth; f.classList.add('enregistre');
    const r = v.getBoundingClientRect(), c = document.createElement('canvas'), x = c.getContext('2d'), k = 300 / r.width; c.width = 324; c.height = r.height * k + 58; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    x.save(); x.beginPath(); x.rect(12, 12, 300, r.height * k); x.clip(); x.filter = MODES[m][2]; x.translate(12, 12); x.scale(k, k); x.translate(-r.left, -r.top);
    const w = Fonds.actuel, im = await new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = w.source; }); if (im) { const s = Math.max(innerWidth / im.width, innerHeight / im.height); x.drawImage(im, (innerWidth - im.width * s) / 2, (innerHeight - im.height * s) / 2, im.width * s, im.height * s); }
    const lg = $('#logo3d'), q = lg.getBoundingClientRect(); if (window.LOGO3D) { x.drawImage(LOGO3D.photo(0), q.left, q.top, q.width, q.height); LOGO3D.finPhoto(); }
    for (const i of $$('.colle img')) { const p = i.parentNode, b = p.getBoundingClientRect(), l = p.offsetWidth, h = p.offsetHeight; x.save(); x.translate(b.left + b.width / 2, b.top + b.height / 2); x.rotate(parseFloat(p.style.getPropertyValue('--r')) * Math.PI / 180 || 0); try { x.drawImage(i, -l / 2, -h / 2, l, h); } catch (e) {} x.restore(); }
    x.restore(); x.fillStyle = '#ff8c1a'; x.font = '22px "VGA DOS"'; x.textAlign = 'right'; const d = new Date(); x.fillText(`${String(d.getDate()).padStart(2, '0')} ${String(d.getMonth() + 1).padStart(2, '0')} '08`, 304, r.height * k); x.fillStyle = '#222'; x.textAlign = 'left'; x.font = '20px "VGA DOS"'; x.fillText('dhmprog.github.io', 14, c.height - 17);
    Colles.ajouter(c.toDataURL('image/jpeg', .8), hasard(78, 90), hasard(26, 46), 14);
  };
  zone(f, 'photo').onclick = () => Photo.declencher();
});

// ---------- 9. Autocollants et corbeille ----------
const PLANCHE = 'usma-ecusson usma-coupe usma-riyas usma-homat usma-is-here usma-mouette usma-mouette-aeroport usma-timbre usma-echarpe conan-ballon conan-badge conan-sourire conan-duo conan-ran conan-ran-visage luma sonic sonic-erreur miku doraemon poney msn msn-musique smiley-clin smiley-haut bulles courriel avion boussole musique bourse lecteur internet cle-usb ordinateur telephone nokia palette poisson lait pain cupcake oeufs brique ressort cadeau cadeau-hiver oiseau'.split(' ').map(n => 'stickers/' + n).concat(['camescope-sony', 'camescope-jvc', 'telephone-clapet'].map(n => 'appareils/' + n), ['etincelles', 'eclat', 'soleil', 'drapeau'].map(n => 'chrome/' + n));
const adresseColle = i => i.startsWith('data:') ? i : `assets/${i}.webp`;
Fen.programme('autocollants', () => `<section class="fen" data-icone="autocollants" style="--l:46rem;--h:36rem"><header class="titre"><h2 data-en="Stickers">Autocollants</h2></header>
  <div class="planche creux">${PLANCHE.map(i => `<button type="button" data-i="${i}" aria-label="${i.split('/')[1].replace(/-/g, ' ')}"><img src="${adresseColle(i)}" alt="" loading="lazy"></button>`).join('')}</div>
  <div class="sous-barre"><span data-en="Drag one onto the desktop, or click it.">Glisse-en un sur le bureau, ou clique dessus.</span><span class="rangee"><button type="button" class="bouton petit b-pluie" data-en="Make it rain">Faire pleuvoir</button><button type="button" class="bouton petit b-remettre" data-en="Start over">Tout remettre</button></span></div></section>`, f => {
  const bureau = $('#colles');
  $$('.planche button', f).forEach(b => {
    const i = b.dataset.i, l = i.startsWith('appareils') ? 17 : /duo|ran$/.test(i) ? 6 : /echarpe/.test(i) ? 20 : /erreur/.test(i) ? 18 : 9; let g;
    glisser(b, { quand: e => e.pointerType === 'mouse', debut: () => { g = creer(`<img src="${adresseColle(i)}" alt="" style="position:fixed;z-index:980;pointer-events:none;width:${l}rem;transform:translate(-50%,-50%) rotate(-6deg);filter:drop-shadow(0 1rem .7rem #0006)">`); document.body.append(g); },
      bouge: (o, dx, dy, e) => { g.style.left = e.clientX + 'px'; g.style.top = e.clientY + 'px'; },
      fin: (parti, e) => { if (!parti) return; g.remove(); b._glisse = true; setTimeout(() => { b._glisse = false; }, 50); const r = f.getBoundingClientRect(); if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) return; Colles.ajouter(i, e.clientX / bureau.clientWidth * 100, e.clientY / bureau.clientHeight * 100, l); } });
    b.onclick = () => { if (!b._glisse) Colles.ajouter(i, undefined, undefined, l); };
  });
  $('.b-pluie', f).onclick = () => pluie(USMA.concat('luma', 'conan-ballon', 'conan-badge', 'sonic')); $('.b-remettre', f).onclick = () => Colles.remettre();
});
Fen.programme('corbeille', () => `<section class="fen" data-icone="trash" style="--l:38rem;--h:26rem"><header class="titre"><h2 data-en="Recycle bin">Corbeille</h2></header><div class="planche creux"></div>
  <div class="sous-barre"><span class="compte"></span><button type="button" class="bouton petit b-vider" data-en="Empty the bin">Vider la corbeille</button></div></section>`, f => {
  const maj = () => {
    const l = Colles.corbeille; $('.compte', f).textContent = l.length ? L('Clique pour restaurer.', 'Click to restore.') : ''; $('.b-vider', f).disabled = !l.length;
    $('.planche', f).replaceChildren(...(l.length ? l.map((c, i) => { const b = creer(`<button type="button"><img src="${adresseColle(c[0])}" alt=""></button>`); b.setAttribute('aria-label', L('Restaurer', 'Restore')); b.onclick = () => Colles.restaurer(i); return b; }) : [creer(`<p>${L('La corbeille est vide. Glisse un autocollant du bureau jusqu\'ici pour le décoller.', 'The bin is empty. Drag a sticker from the desktop here to peel it off.')}</p>`)]));
  };
  $('.b-vider', f).onclick = () => { Colles.vider(); Son.jouer('glisse'); }; addEventListener('corbeille', maj); addEventListener('langue', maj); maj();
});

// ---------- 10. Petites fenêtres : poste, exécuter, arrêter ----------
Fen.programme('poste', () => `<section class="fen dialogue" data-icone="chrono" data-titre="Cyber DHM" style="--l:30rem"><header class="titre"><h2>Cyber DHM</h2></header><div class="question"><img src="assets/icones/chrono.png" alt="">
  <dl><dt data-en="Station">Poste</dt><dd>07</dd><dt data-en="Time">Temps</dt><dd class="t"></dd><dt data-en="Price">Prix</dt><dd data-en="0 DA, on the house">0 DA, c'est offert</dd></dl>
  <p class="rangee"><button type="button" class="bouton principal b-ok">OK</button><button type="button" class="bouton b-plus" data-en="15 more minutes">15 minutes de plus</button></p></div></section>`, f => {
  const maj = () => { $('.t', f).textContent = duree(); }; addEventListener('seconde', maj); maj(); $('.b-ok', f).onclick = () => Fen.fermer(f);
  $('.b-plus', f).onclick = () => { Fen.fermer(f); bulle({ image: 'assets/icones/chrono.png', titre: L('15 minutes de plus', '15 more minutes'), texte: L('Prends ton temps, le poste 07 est à toi.', 'Take your time, station 07 is yours.') }); };
});
Fen.programme('executer', () => `<section class="fen dialogue" data-icone="executer" style="--l:34rem"><header class="titre"><h2 data-en="Run">Exécuter</h2></header><form class="question"><img src="assets/icones/executer.png" alt="">
  <label><span data-en="Type the name of a program, a project or a command.">Tape le nom d'un programme, d'un projet ou d'une commande.</span><input type="text" autocomplete="off" spellcheck="false" placeholder="paint" style="margin-top:.8rem"></label>
  <p class="rangee"><button class="bouton principal">OK</button><button type="button" class="bouton b-non" data-en="Cancel">Annuler</button></p></form></section>`, f => {
  const i = $('input', f); f.addEventListener('ouvre', () => { i.value = ''; i.focus(); }); $('.b-non', f).onclick = () => Fen.fermer(f);
  $('form', f).onsubmit = async e => { e.preventDefault(); const v = i.value.trim(); if (!v) return; Fen.fermer(f); if (Fen.existe(v.toLowerCase())) return Fen.ouvrir(v.toLowerCase()); await Fen.ouvrir('dos'); Dos.executer(v); };
});
Fen.programme('arreter', () => `<section class="fen dialogue" data-icone="arreter" style="--l:35rem"><header class="titre"><h2 data-en="Shut down">Arrêter</h2></header><form class="question"><img src="assets/icones/pc.png" alt="">
  <div><b data-en="Thanks for stopping by! Do you want to:">Merci d'être passé ! Tu veux :</b>${[['ecrire', 'M\'écrire avant de partir ?', 'Write to me before you go?'], ['eteindre', 'Éteindre l\'ordinateur ?', 'Shut down the computer?'], ['veille', 'Mettre en veille ?', 'Start the screen saver?'], ['redemarrer', 'Redémarrer ?', 'Restart?']].map(([v, fr, en], i) => `<label class="radio"><input type="radio" name="fin" value="${v}" ${i ? '' : 'checked'}><span data-en="${en}">${fr}</span></label>`).join('')}</div>
  <p class="rangee"><button class="bouton principal" data-en="Yes">Oui</button><button type="button" class="bouton b-non" data-en="No">Non</button></p></form></section>`, f => {
  $('.b-non', f).onclick = () => Fen.fermer(f);
  $('form', f).onsubmit = e => { e.preventDefault(); const v = new FormData(e.target).get('fin'); Fen.fermer(f); ({ ecrire: () => Fen.ouvrir('contact'), veille: () => Veille.lancer(), eteindre, redemarrer: () => { try { sessionStorage.removeItem('demarre'); } catch (e) {} location.replace(location.pathname); } })[v](); };
});
function eteindre() {
  Son.jouer('eteint'); Musique.basculer(false); html.classList.add('s-eteint');
  setTimeout(() => {
    const e = creer('<button type="button" id="eteint"></button>'); e.textContent = L('Vous pouvez maintenant éteindre votre ordinateur en toute sécurité.', 'It is now safe to turn off your computer.'); document.body.append(e); e.focus();
    e.onclick = () => { e.remove(); html.classList.remove('s-eteint'); Demarrage.lancer(true); };
  }, CALME.matches ? 0 : 480);
}

// ---------- 11. Conversation MSN (réponses automatiques) ----------
(() => {
  const b = $('#conversation');
  b.innerHTML = `<div class="fil creux blanc" role="log"></div><div class="portrait" aria-hidden="true"><canvas width="100" height="100" style="aspect-ratio:1"></canvas></div><div class="choix"></div>
    <form class="envoi"><textarea aria-label="Ton message" data-en-aria-label="Your message" placeholder="Écris ton message ici" data-en-placeholder="Write your message here"></textarea><div><button class="bouton" data-en="Send by email">Envoyer par courriel</button><button type="button" class="bouton b-wizz" data-en="Nudge">Wizz</button></div></form>`;
  traduire(b); const fil = $('.fil', b), choix = $('.choix', b); let lance = false, occupe = false;
  const QR = [
    ['T\'es dispo quand ?', 'When are you available?', 'Pour l\'hiver 2027, à Montréal ou à distance.', 'For Winter 2027, in Montréal or remote.', ['Voir mon CV', 'See my résumé', () => open(cv(), '_blank', 'noopener')]],
    ['T\'as déjà livré quoi ?', 'What have you shipped?', 'MTL Héros du Terrain : une plateforme web et une app iOS sur l\'App Store, utilisées par 216 membres.', 'MTL Héros du Terrain: a web platform and an iOS app on the App Store, used by 216 members.', ['Ouvrir le projet', 'Open the project', e => Fen.ouvrir('heros', e.target)]],
    ['Tu codes en quoi ?', 'What do you code in?', 'TypeScript, Python, Java, PHP, Dart et SQL. Next.js, SvelteKit, FastAPI et Flutter selon le projet.', 'TypeScript, Python, Java, PHP, Dart and SQL. Next.js, SvelteKit, FastAPI and Flutter depending on the project.', ['Tout voir', 'See everything', e => Fen.ouvrir('systeme', e.target)]],
    ['Comment te joindre ?', 'How do I reach you?', 'Par courriel : ' + COURRIEL, 'By email: ' + COURRIEL, ['Copier l\'adresse', 'Copy the address', copierCourriel]]
  ];
  const dire = (qui, texte, moi) => { const p = creer(`<p><span class="qui"></span><br><span class="${moi ? 'moi' : ''}"></span></p>`); $('.qui', p).textContent = qui; $('span:last-child', p).textContent = texte; fil.append(p); fil.scrollTop = 1e6; return p; };
  const AMINE = () => L('Amine (réponse automatique) dit :', 'Amine (automatic reply) says:');
  async function repondre(texte, bouton) { occupe = true; const p = creer(`<p class="qui">${L('Amine est en train d\'écrire...', 'Amine is typing...')}</p>`); fil.append(p); fil.scrollTop = 1e6; await attendre(CALME.matches ? 0 : 700 + texte.length * 7); p.remove(); const q = dire(AMINE(), texte); if (bouton) { const k = creer(`<button type="button" class="bouton petit"></button>`); k.textContent = L(bouton[0], bouton[1]); k.onclick = bouton[2]; q.append(creer('<br>'), k); fil.scrollTop = 1e6; } Son.jouer('message'); occupe = false; }
  function boutons() { choix.replaceChildren(...QR.map(([fr, en, r, re, bt]) => { const k = creer('<button type="button" class="bouton petit"></button>'); k.textContent = L(fr, en); k.onclick = () => { if (occupe) return; dire(L('Toi, tu dis :', 'You say:'), k.textContent, true); repondre(L(r, re), bt); }; return k; })); }
  boutons(); addEventListener('langue', () => { boutons(); fil.replaceChildren(); lance = false; if ($('#contact').classList.contains('ouverte')) commencer(); });
  function commencer() { if (lance) return; lance = true; repondre(L('Salut ! Pose-moi une question en bas, ou écris-moi directement.', 'Hi! Pick a question below, or write to me directly.')); }
  $('#contact').addEventListener('ouvre', () => { commencer(); if (!PETIT.matches) portrait(); });
  $('.envoi', b).onsubmit = e => { e.preventDefault(); const t = $('textarea', b), m = t.value.trim(); if (!m) return t.focus(); dire(L('Toi, tu dis :', 'You say:'), m, true); t.value = ''; location.href = `mailto:${COURRIEL}?subject=${encodeURIComponent(L('Bonjour Amine', 'Hello Amine'))}&body=${encodeURIComponent(m)}`; repondre(L('Ton message est prêt dans ton logiciel de courriel. Il reste juste à l\'envoyer.', 'Your message is ready in your mail app. Just hit send.')); };
  $('.b-wizz', b).onclick = () => { const f = $('#contact'); f.classList.remove('tremble'); void f.offsetWidth; f.classList.add('tremble'); setTimeout(() => f.classList.remove('tremble'), 1100); Son.jouer('wizz'); if (navigator.vibrate) navigator.vibrate([60, 40, 60, 40, 120]); dire('', L('Tu viens d\'envoyer un wizz.', 'You just sent a nudge.'), false); };
  let fait = false; // la photo de profil : le smiley chromé en 3D
  function portrait() { if (fait) return; fait = true; Chrome3D($('.portrait canvas', b), { modele: 'smiley', camera: 10.2, tourne: true, visible: () => $('#contact').classList.contains('ouverte') }).catch(() => { $('.portrait', b).innerHTML = '<img src="assets/stickers/smiley-clin.webp" alt="">'; }); }
})();

// ---------- 12. Écran de veille : le chrome qui flotte ----------
const Veille = (() => {
  let inactif = Date.now(), en = false; const DELAI = 90000;
  for (const e of ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart']) addEventListener(e, () => { inactif = Date.now(); }, { passive: true, capture: true });
  setInterval(() => { if (!en && !document.hidden && !CALME.matches && !Musique.joue && Date.now() - inactif > DELAI) lancer(); }, 5000);
  async function lancer() {
    if (en) return; en = true; const c = creer('<canvas id="veille" class="plein"></canvas>'); document.body.append(c);
    let fini = false; const finir = () => { fini = true; }; await attendre(300); if (inactif) for (const e of ['pointerdown', 'keydown', 'touchstart']) addEventListener(e, finir, { once: true, capture: true });
    let depart; const bouge = ev => { depart = depart || [ev.clientX, ev.clientY]; if (Math.hypot(ev.clientX - depart[0], ev.clientY - depart[1]) > 40) finir(); }; addEventListener('pointermove', bouge);
    try {
      await Trois.charger(); const r = Trois.rendu(c, { alpha: false }), { s, c: cam, soleil } = Trois.scene(innerWidth, innerHeight, 15); r.setPixelRatio(Math.min(1.5, devicePixelRatio)); r.setSize(innerWidth, innerHeight, false); s.environment = await Trois.texture(Fonds.actuel); soleil.position.set(3, 4, 5);
      const m = Trois.metal(), O = await Promise.all([['logo-dhm', .62], ['coeur', .5], ['smiley', .5], ['coeur', .3], ['smiley', .3]].map(async ([n, e], i) => { const o = new THREE.Mesh(await Trois.modele(n), m); o.scale.setScalar(e); o.v = [hasard(1.1, 1.8) * (i % 2 ? 1 : -1), hasard(.8, 1.3) * (i % 3 ? 1 : -1), hasard(.3, .8)]; o.t = e * (i ? 2 : 2.6); s.add(o); return o; }));
      const h = Math.tan(13 * Math.PI / 180) * 15, l = h * innerWidth / innerHeight; O.forEach((o, i) => { o.position.set(hasard(-l * .6, l * .6), hasard(-h * .6, h * .6), -i * .5); }); let avant = performance.now();
      await new Promise(ok => (function b(t) { if (fini) return ok(); const d = Math.min(.05, (t - avant) / 1000); avant = t; for (const o of O) { o.position.x += o.v[0] * d; o.position.y += o.v[1] * d; if (Math.abs(o.position.x) > l - o.t) { o.v[0] = -Math.sign(o.position.x) * Math.abs(o.v[0]); } if (Math.abs(o.position.y) > h - o.t) { o.v[1] = -Math.sign(o.position.y) * Math.abs(o.v[1]); } o.rotation.y += o.v[2] * d * 1.6; o.rotation.x = Math.sin(t / 1700 + o.v[0]) * .3; } r.render(s, cam); requestAnimationFrame(b); })(avant));
      s.environment.dispose(); r.dispose(); r.forceContextLoss();
    } catch (e) {}
    removeEventListener('pointermove', bouge); c.remove(); inactif = Date.now(); en = false;
  }
  return { lancer };
})();
