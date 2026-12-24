/* L'invite MS-DOS : toutes les commandes du portfolio. Pour en ajouter une, ajoute une ligne dans COMMANDES. */
const Dos = (() => {
  let f, sortie, champ, vu, historique = [], ih = 0, minuterie = null, tache = 0;
  const e = echappe, ligne = (t = '', c = '') => { const p = document.createElement('pre'); if (c) p.className = c; p.innerHTML = t || ' '; sortie.append(p); f._d.scrollTop = 1e7; return p; };
  const ecrire = (l, c) => [].concat(l).forEach(t => ligne(t, c)), col = (t, n) => String(t).padEnd(n), s = (c, t) => `<span class="${c}">${e(t)}</span>`;
  const ouvrir = (id, m) => { ecrire(m || L('Ouverture de ', 'Opening ') + id + '...', 'g'); return Fen.ouvrir(id); };

  // [nom, aide fr, aide en, ce que ça fait(argument)]
  const COMMANDES = [
    ['projets', 'ouvrir mes projets', 'open my projects', () => ouvrir('projets')],
    ['cv', 'ouvrir mon CV (PDF)', 'open my resume (PDF)', () => { open(cv(), '_blank', 'noopener'); ecrire(cv().split('/').pop(), 'g'); }],
    ['courriel', 'copier mon adresse', 'copy my address', () => { ecrire(COURRIEL, 'c'); copierCourriel(); }],
    ['open', 'ouvrir un lien : heros, appstore, nest, abdian, github, linkedin', 'open a link: heros, appstore, nest, abdian, github, linkedin', a => { const u = LIENS[a.toLowerCase()]; if (u) { open(u, '_blank', 'noopener'); ecrire(u, 'c'); } else ecrire('open ' + Object.keys(LIENS).join(' | '), 'j'); }],
    ['whoami', 'ma fiche', 'my profile', () => ecrire(['{', `  "nom": ${s('v', '"Amine Dahmane"')},`, `  "ecole": ${s('v', L('"ETS, génie logiciel"', '"ETS, software engineering"'))},`, `  "cherche": ${s('v', L('"stage, hiver 2027"', '"internship, winter 2027"'))},`, `  "livre": [${s('v', '"web"')}, ${s('v', '"iOS"')}, ${s('v', L('"outils"', '"tools"'))}],`, `  "membres": ${s('j', '216')},`, `  "café": ${s('j', 'true')}`, '}'])],
    ['stats', 'mes chiffres', 'my numbers', () => { const j = (Date.now() - new Date(2024, 4, 1)) / 864e5 | 0; ecrire([[L('membres', 'members'), 216, 24], ['app iOS', 1, 3], [L('projets', 'projects'), 3, 6], [L('jours de code', 'days shipping'), j, 20], [L('surréservations', 'overbooked'), 0, 0]].map(([n, v, b]) => s('c', col(n, 17)) + s('j', col(v, 6)) + s('v', '█'.repeat(b)) + s('g', '░'.repeat(24 - b)))); }],
    ['book', 'book 30 : tester la concurrence sur 20 places', 'book 30: concurrency test on 20 spots', async a => { const n = borne(parseInt(a, 10) || 30, 1, 60); await ouvrir('heros'); Match.regler(n); await new Promise(ok => Match.lancer(n, (p, q) => { ecrire(L(`${q} clics : ${p} confirmés, ${q - p} en attente, 0 surréservé`, `${q} clicks: ${p} confirmed, ${q - p} waitlisted, 0 overbooked`), 'v'); ok(); })); }],
    ['git log', 'les vrais derniers commits du site', 'the real latest commits of this site', async () => { const p = ligne('...', 'g'), l = await commits(); p.remove(); ecrire(l?.length ? l.map(c => s('j', c.h) + ' ' + s('g', c.d) + ' ' + e(c.m)) : [s('r', L('GitHub ne répond pas.', 'GitHub is not answering.'))]); }],
    ['dir', 'lister les fichiers', 'list files', () => ecrire([L(' Répertoire de C:\\AMINE', ' Directory of C:\\AMINE'), '', ...[['PROJETS', '&lt;REP&gt;'], ['ACCUEIL.TXT', '312'], ['PARCOURS.TXT', '1 346'], ['STACK.TXT', '204'], ['CONTACT.BAT', '96'], ['CV.PDF', '180 224']].map(([n, t]) => col(n, 16) + t.padStart(8 + (t.startsWith('&') ? 6 : 0))), '', L('Essaie : type accueil.txt', 'Try: type accueil.txt')])],
    ['type', 'lire un fichier : type stack.txt', 'read a file: type stack.txt', a => {
      const n = a.toLowerCase().replace(/\.\w+$/, ''), txt = q => $(q)?.textContent.trim();
      if (n === 'accueil') ecrire([s('b', 'Amine Dahmane'), e(txt('.accroche'))]); else if (n === 'stack') ecrire($$('.arbre > div').map(d => s('c', $('h3', d).textContent.trim()) + ' : ' + $$('li', d).map(x => e(x.textContent)).join(', ')));
      else if (n === 'parcours') ecrire((EXPERIENCES || []).flatMap(x => { const t = LANGUE === 'en' && x.en || {}, v = k => t[k] || x[k]; return [s('j', v('dates')) + '  ' + e(v('role')) + ', ' + e(x.company), ...(v('bullets') || []).map(b => ' - ' + e(b))]; }));
      else if (n === 'contact') ecrire(['@echo off', 'set EMAIL=' + s('v', COURRIEL), 'set GITHUB=' + s('v', 'github.com/DHMPROG'), 'set LINKEDIN=' + s('v', 'linkedin.com/in/dahmane')]);
      else ecrire(L('Fichier introuvable. Essaie : dir', 'File not found. Try: dir'), 'r');
    }],
    ['fond', 'fond usma, fond nuages... ou « fond » tout seul pour le suivant', 'fond usma, fond nuages... or just "fond" for the next one', async a => { if (!a) return void await Fonds.suivant(); const w = Fonds.liste().find(x => (x.nom + ' ' + (x.en || '')).toLowerCase().includes(a.toLowerCase())); if (w) { if (!await Fonds.choisir(w)) ecrire(L('Déjà affiché.', 'Already on screen.'), 'g'); } else ecrire(Fonds.liste().map(x => x.nom), 'c'); }],
    ['stinger', 'une transition du stream : fenetres, chrome, camera', 'a stream transition: fenetres, chrome, camera', a => Transitions.jouer(Transitions.noms.includes(a) ? a : pioche(Transitions.noms))],
    ['serpent', 'jouer au serpent', 'play snake', () => ouvrir('serpent')], ['musique', 'lancer l\'iPod', 'start the iPod', async () => { await ouvrir('ipod'); Musique.basculer(true); }], ['photo', 'prendre une photo du bureau', 'take a picture of the desktop', async () => { await ouvrir('photo'); Photo.declencher(); }],
    ['pluie', 'pluie d\'autocollants USMA', 'USMA sticker rain', () => pluie(USMA, 90)], ['matrix', 'pluie de code', 'code rain', () => matrix()], ['lumieres', 'éteindre ou rallumer la salle', 'turn the room lights off or on', () => ecrire(lumieres() ? L('Lumières éteintes.', 'Lights off.') : L('Lumières allumées.', 'Lights on.'), 'g')], ['veille', 'écran de veille', 'screen saver', () => Veille.lancer()],
    ['cafe', 'un café', 'a coffee', a => cafe()], ['top', 'ce qui tourne (Échap pour arrêter)', 'what is running (Esc to stop)', () => top_()],
    ['qr', 'QR code du site', 'QR code of this site', () => qr()], ['cv2', 'filtres : canny, sobel, blur, threshold, gray, invert, pixel, detect, reset', 'filters: canny, sobel, blur, threshold, gray, invert, pixel, detect, reset', a => cv2(a)],
    ['lang', 'lang fr, lang en', 'lang fr, lang en', a => { if (!changerLangue(a)) ecrire('lang fr | lang en', 'j'); }], ['cls', 'vider l\'écran', 'clear the screen', () => { sortie.replaceChildren(); }], ['exit', 'fermer cette fenêtre', 'close this window', () => Fen.fermer(f)],
    ['aide', 'cette liste', 'this list', () => aide()]
  ];
  const ALIAS = { help: 'aide', '?': 'aide', projects: 'projets', mail: 'courriel', email: 'courriel', resume: 'cv', ls: 'dir', ll: 'dir', cat: 'type', wallpaper: 'fond', snake: 'serpent', music: 'musique', coffee: 'cafe', 'café': 'cafe', clear: 'cls', quit: 'exit', q: 'exit', htop: 'top', rain: 'pluie', boom: 'pluie', lights: 'lumieres', transition: 'stinger', opencv: 'cv2' };
  const aide = () => ecrire([...COMMANDES.map(([n, fr, en]) => s('c', col(n, 10)) + e(L(fr, en))), '', L('Tab pour compléter, flèche haut pour revenir en arrière.', 'Tab to complete, up arrow for history.')]);

  // ---------- commandes plus longues ----------
  const stopper = () => { clearInterval(minuterie); minuterie = null; tache++; };
  async function cafe() { const t = ++tache, p = ligne(); const dessin = n => ['      ( (', '       ) )', '    ........', ...[3, 2, 1, 0].map((k, i) => `    |${n > k ? s('j', '▓▓▓▓▓▓') : '      '}|${[']', ' ]', '_]', ''][i]}`), '    \\______/', '', n < 4 ? L('ça coule', 'brewing') + '.'.repeat(n + 1) : L('Prêt. On en parle ? Tape : courriel', 'Ready. Want to talk? Type: courriel')].join('\n'); for (let n = 0; n < 5 && t === tache; n++) { p.innerHTML = dessin(n); f._d.scrollTop = 1e7; await attendre(CALME.matches ? 0 : 520); } }
  function top_() {
    stopper(); const p = ligne(), P = [['heros-du-terrain', '216 ' + L('membres', 'members')], ['nest-deck', 'casting'], ['abdian', 'ci: ok'], ['portfolio', L('tu es ici', 'you are here')], ['cafe.com', L('se remplit', 'refilling')], [L('recherche-stage', 'job-search'), L('hiver 2027', 'winter 2027')]];
    const d = () => { p.innerHTML = s('b', col('PID', 6) + col(L('PROGRAMME', 'PROGRAM'), 18) + col('CPU', 6)) + '\n' + P.map(([n, x], i) => { const c = hasard(1, i ? 24 : 60); return col(1024 * (i + 1), 6) + s('c', col(n, 18)) + col(c.toFixed(1), 6) + s('v', '█'.repeat(Math.ceil(c / 8))) + s('g', '░'.repeat(8 - Math.ceil(c / 8))) + ' ' + s('g', x); }).join('\n'); }; d(); f._d.scrollTop = 1e7; minuterie = setInterval(d, 900);
  }
  function matrix() {
    if ($('#pluie') || CALME.matches) return; const c = creer('<canvas id="pluie" class="plein"></canvas>'), x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight; document.body.append(c); const g = Array.from({ length: Math.ceil(c.width / 16) }, () => Math.random() * -40), t0 = performance.now(); let av = 0;
    (function b(t) { if (t - t0 > 5200) return c.remove(); requestAnimationFrame(b); if (t - av < 40) return; av = t; x.fillStyle = '#0001'; x.fillRect(0, 0, c.width, c.height); x.font = '18px "VGA DOS"'; g.forEach((y, i) => { x.fillStyle = Math.random() < .08 ? '#fff' : '#38ff5c'; x.fillText('DHM01{}<>/αßΓπΣ'[Math.random() * 15 | 0], i * 16, y * 18); g[i] = y * 18 > c.height && Math.random() > .96 ? 0 : y + 1; }); })(t0);
  }
  async function qr() {
    try {
      await (window.qrcode ? 0 : new Promise((ok, non) => { const k = document.createElement('script'); k.src = 'assets/js/qrcode.js'; k.onload = ok; k.onerror = non; document.head.append(k); }));
      const q = qrcode(0, 'M'); q.addData('https://dhmprog.github.io/'); q.make(); const n = q.getModuleCount(), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = n + 4; x.fillStyle = '#fff'; x.fillRect(0, 0, n + 4, n + 4); x.fillStyle = '#000'; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (q.isDark(a, b)) x.fillRect(b + 2, a + 2, 1, 1); c.style.cssText = 'width:20rem;image-rendering:pixelated;display:block;margin:.8rem 0'; sortie.append(c); f._d.scrollTop = 1e7; ecrire(L('Scanne avec ton téléphone.', 'Scan it with your phone.'), 'g');
    } catch (x) { ecrire(L('Le QR code n\'a pas pu être chargé.', 'The QR code could not be loaded.'), 'r'); }
  }

  // ---------- cv2 : la vision par ordinateur, version bureau ----------
  const matrice = m => `<feColorMatrix type="saturate" values="0"/><feConvolveMatrix order="3" kernelMatrix="${m}" preserveAlpha="true"/>`;
  document.body.append(creer(`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="cv-canny" color-interpolation-filters="sRGB">${matrice('-1 -1 -1 -1 8 -1 -1 -1 -1')}<feComponentTransfer><feFuncR type="linear" slope="4"/><feFuncG type="linear" slope="4"/><feFuncB type="linear" slope="4"/></feComponentTransfer></filter>
    <filter id="cv-sobel" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feConvolveMatrix order="3" kernelMatrix="-1 -2 0 -2 0 2 0 2 1" bias="0.5" preserveAlpha="true"/></filter>
    <filter id="cv-seuil" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="discrete" tableValues="0 1"/><feFuncG type="discrete" tableValues="0 1"/><feFuncB type="discrete" tableValues="0 1"/></feComponentTransfer></filter>
    <filter id="cv-pixel" x="0" y="0" width="100%" height="100%"><feFlood x="4" y="4" height="2" width="2"/><feComposite width="10" height="10"/><feTile result="a"/><feComposite in="SourceGraphic" in2="a" operator="in"/><feMorphology operator="dilate" radius="5"/></filter></svg>`), creer('<div id="boites" aria-hidden="true"></div>'));
  const FILTRES = { canny: 'url(#cv-canny)', sobel: 'url(#cv-sobel)', blur: 'blur(4px)', gaussianblur: 'blur(4px)', threshold: 'url(#cv-seuil)', gray: 'grayscale(1)', cvtcolor: 'grayscale(1)', invert: 'invert(1) hue-rotate(180deg)', bitwise_not: 'invert(1) hue-rotate(180deg)', pixel: 'url(#cv-pixel)', resize: 'url(#cv-pixel)' };
  const filtre = v => ['#fond', '#decor', '#colles', '#icones'].forEach(q => { $(q).style.filter = v; });
  function cv2(a) {
    const n = a.replace(/\(.*$/, '').toLowerCase().trim(); $('#boites').replaceChildren(); clearTimeout(cv2.t);
    if (FILTRES[n]) { filtre(FILTRES[n]); return ecrire(`>>> cv2.${n}(bureau)   ${L('annuler : cv2 reset', 'undo: cv2 reset')}`, 'v'); }
    if (n === 'detect') {
      const C = ['#55ff55', '#ffff55', '#55ffff', '#ff77e0'], sp = [['#logo3d', 'logo_3d'], ['.fen.ouverte:not(#dos)', L('fenetre', 'window')], ['.colle', L('autocollant', 'sticker')], ['.icone', L('icone', 'icon')], ['#b-demarrer', L('bouton', 'button')]], t0 = performance.now(); let k = 0;
      $('#boites').append(creer('<i class="balayage"></i>')); sp.forEach(([q, nom], i) => $$(q).forEach(o => { const r = o.getBoundingClientRect(); if (r.width < 8 || r.bottom < 0 || r.top > innerHeight || k > 26) return; const b = creer(`<div class="boite ${r.top < 40 ? 'dessous' : ''}"><span>${nom} ${hasard(.86, .99).toFixed(2)}</span></div>`); b.style.cssText = `left:${r.left - 4}px;top:${r.top - 4}px;width:${r.width + 8}px;height:${r.height + 8}px;--c:${C[i % 4]};--d:${CALME.matches ? 0 : .4 + k++ * .05}s`; $('#boites').append(b); }));
      cv2.t = setTimeout(() => $('#boites').replaceChildren(), 6500); return ecrire(L(`>>> ${k} objets trouvés`, `>>> ${k} objects found`), 'v');
    }
    if (n === 'reset' || n === 'destroyallwindows') { filtre(''); return ecrire('>>> cv2.destroyAllWindows()', 'v'); }
    ecrire('cv2 canny | sobel | blur | threshold | gray | invert | pixel | detect | reset', 'j');
  }

  // ---------- lire et lancer une commande ----------
  async function executer(brut) {
    stopper(); const v = brut.trim(); ligne('C:\\AMINE&gt;' + e(brut)); if (!v) return; historique.push(v); ih = historique.length;
    const net = v.replace(/^:/, '').replace(/^cv2?\./i, 'cv2 '); let [n, ...r] = net.split(/\s+/); n = n.toLowerCase();
    if (/^git$/.test(n)) { if ((r[0] || 'log') === 'log') { n = 'git log'; r = []; } }
    if (n === 'sudo') { if (/^hire\s+amine/i.test(r.join(' '))) { ecrire('[sudo] ' + L('mot de passe du recruteur : ', 'password for recruiter: ') + '********', 'g'); await attendre(700); ecrire(L('Permission accordée. J\'ouvre la conversation...', 'Permission granted. Opening the conversation...'), 'v'); alerte({ titre: 'recrutement.sys', gros: L('Embauché !', 'Hired!'), texte: L('Il reste juste à m\'écrire.', 'All that is left is to write to me.'), image: 'cadeau' }); await attendre(500); return void Fen.ouvrir('contact'); } return ecrire(L('Accès refusé. Essaie : sudo hire amine', 'Access denied. Try: sudo hire amine'), 'r'); }
    if (n === 'konami') return ecrire('haut haut bas bas gauche droite gauche droite B A', 'j'); if (n === 'usma') return fete();
    n = ALIAS[n] || n; const c = COMMANDES.find(k => k[0] === n); if (c) return void await c[3](r.join(' '));
    if (Fen.existe(n)) return void ouvrir(n);
    Son.jouer('erreur'); ecrire(L('Commande ou nom de fichier incorrect. Tape : aide', 'Bad command or file name. Type: aide'), 'r');
  }
  Fen.programme('dos', () => `<section class="fen" data-icone="ms-dos"><header class="titre"><h2 data-en="MS-DOS prompt">Invite MS-DOS</h2></header>
    <div class="corps dos"><div class="sortie" role="log"></div><label class="ligne"><span>C:\\AMINE&gt;</span><span class="saisie"><span></span><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Commande" data-en-aria-label="Command"></span></label></div></section>`, x => {
    f = x; f._d = $('.dos', f); sortie = $('.sortie', f); champ = $('input', f); vu = $('.saisie span', f);
    ecrire([s('b', 'Cyber DHM 95') + L(', poste 07', ', station 07'), L('Tape ', 'Type ') + s('j', 'aide') + L(' pour voir les commandes.', ' to see the commands.'), '']);
    champ.addEventListener('input', () => { vu.textContent = champ.value; });
    champ.addEventListener('keydown', ev => {
      if (ev.key === 'Enter') { const v = champ.value; champ.value = vu.textContent = ''; executer(v); }
      else if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') { ev.preventDefault(); ih = borne(ih + (ev.key === 'ArrowUp' ? -1 : 1), 0, historique.length); champ.value = vu.textContent = historique[ih] || ''; }
      else if (ev.key === 'Tab' && champ.value) { const l = [...COMMANDES.map(c => c[0]), 'sudo hire amine'].filter(n => n.startsWith(champ.value.toLowerCase())); if (l.length) { ev.preventDefault(); if (l.length === 1) champ.value = vu.textContent = l[0] + ' '; else ecrire(l.join('  '), 'g'); } }
      else if (ev.key === 'Escape') { if (minuterie) { stopper(); ev.stopPropagation(); } else Fen.fermer(f); }
    });
    f.addEventListener('ouvre', () => champ.focus({ preventScroll: true })); f.addEventListener('ferme', stopper);
    f._d.addEventListener('click', () => { if (!String(getSelection())) champ.focus({ preventScroll: true }); });
  });
  return { executer };
})();
