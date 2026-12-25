/* Le bureau : fenêtres, icônes, barre des tâches, menu Démarrer, bulles, alertes, sons, langue. */

// ---------- 1. Petits outils ----------
const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
const html = document.documentElement;
const CALME = matchMedia('(prefers-reduced-motion: reduce)');
const PETIT = matchMedia('(max-width: 759px), (max-height: 479px)');
const borne = (v, a, b) => Math.min(b, Math.max(a, v));
const hasard = (a, b) => a + Math.random() * (b - a);
const pioche = l => l[Math.random() * l.length | 0];
const attendre = ms => new Promise(ok => setTimeout(ok, ms));
const memoire = {
  lire(k, defaut) { try { const v = localStorage.getItem(k); return v === null ? defaut : JSON.parse(v); } catch (e) { return defaut; } },
  garder(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
function creer(code) { const t = document.createElement('template'); t.innerHTML = code.trim(); return t.content.firstElementChild; }
const COURRIEL = 'aminedahmanepro@gmail.com';

// ---------- 2. Langue ----------
// Dans le HTML, le texte anglais est écrit juste à côté du français : data-en="..." (et data-en-href, data-en-aria-label...).
// Dans le JS : L('texte français', 'English text').
let LANGUE = (() => { let l; try { l = localStorage.getItem('lang'); } catch (e) {} return l === 'fr' || l === 'en' ? l : /^fr/i.test(navigator.language || 'fr') ? 'fr' : 'en'; })();
const L = (fr, en) => LANGUE === 'en' ? en : fr;
function traduire(racine = document) {
  for (const e of [...(racine.matches ? [racine] : []), ...racine.querySelectorAll('*')]) for (const { name, value } of [...e.attributes]) {
    if (!name.startsWith('data-en')) continue;
    const quoi = name.slice(8); e._fr = e._fr || {};
    if (!quoi) { if (!('' in e._fr)) e._fr[''] = e.innerHTML; e.innerHTML = LANGUE === 'en' ? value : e._fr['']; }
    else { if (!(quoi in e._fr)) e._fr[quoi] = e.getAttribute(quoi); e.setAttribute(quoi, LANGUE === 'en' ? value : e._fr[quoi]); }
  }
}
function changerLangue(l) {
  if (l !== 'fr' && l !== 'en') return false;
  LANGUE = l; try { localStorage.setItem('lang', l); } catch (e) {}
  html.lang = l; traduire(); Fen.titres(); dispatchEvent(new CustomEvent('langue')); return true;
}

// ---------- 3. Sons (coupés au départ, bouton haut-parleur dans la barre) ----------
const Son = {
  actif: memoire.lire('son', false), ctx: null,
  contexte() { this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)(); if (this.ctx.state === 'suspended') this.ctx.resume(); return this.ctx; },
  note(f, t0, d, v = .12, type = 'square', f2) {
    const c = this.contexte(), o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0;
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + .02);
  },
  bruit(t0, d, v = .1, filtre = 2000) {
    const c = this.contexte(), n = c.createBuffer(1, c.sampleRate * d | 0, c.sampleRate), x = n.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length);
    const s = c.createBufferSource(), g = c.createGain(), b = c.createBiquadFilter(); s.buffer = n; b.type = 'bandpass'; b.frequency.value = filtre; g.gain.value = v; s.connect(b).connect(g).connect(c.destination); s.start(c.currentTime + t0);
  },
  jouer(quoi) {
    if (!this.actif) return;
    try {
      const n = (...a) => this.note(...a);
      ({
        clic: () => this.bruit(0, .02, .25, 3200),
        ouvre: () => { n(420, 0, .05, .05); n(640, .05, .06, .05); },
        ferme: () => { n(640, 0, .05, .05); n(420, .05, .06, .05); },
        message: () => { n(784, 0, .12, .1, 'sine'); n(1175, .09, .22, .1, 'sine'); },
        wizz: () => { for (let i = 0; i < 8; i++) n(110 + i % 2 * 24, i * .06, .06, .12, 'sawtooth'); },
        photo: () => { this.bruit(0, .05, .5, 4200); this.bruit(.09, .07, .4, 2200); },
        erreur: () => { n(220, 0, .16, .1); n(165, .14, .26, .1); },
        gagne: () => [523, 659, 784, 1047].forEach((f, i) => n(f, i * .09, .16, .08)),
        demarre: () => [[392, 0], [587, .16], [784, .32], [988, .48]].forEach(([f, t]) => { n(f, t, .9, .07, 'sine'); n(f / 2, t, 1, .05, 'triangle'); }),
        eteint: () => [[784, 0], [587, .16], [392, .32]].forEach(([f, t]) => n(f, t, .6, .07, 'sine')),
        glisse: () => this.bruit(0, .35, .12, 900),
        mange: () => n(520, 0, .07, .08, 'square', 880)
      })[quoi]?.();
    } catch (e) {}
  },
  basculer() { this.actif = !this.actif; memoire.garder('son', this.actif); dispatchEvent(new CustomEvent('son')); if (this.actif) this.jouer('message'); return this.actif; }
};

// ---------- 4. Fenêtres ----------
const Fen = (() => {
  const bureau = $('#bureau'), fabriques = {}; let z = 30, active = null, decalage = 0;
  // anciennes adresses du site : elles ouvrent toujours la bonne fenêtre
  const alias = { projects: 'projets', 'p-heros': 'heros', 'p-nest': 'nest', 'p-abdian': 'abdian', 'p-side': 'annexes', log: 'journal', stack: 'systeme', readme: 'bienvenue' };
  const el = id => document.getElementById(alias[id] || id);
  const titreDe = f => LANGUE === 'en' && f.dataset.titreEn || f.dataset.titre || $('h1,h2', f)?.textContent || f.id;

  // programme(id, () => code HTML, quandCreee(fenetre)) : la fenêtre n'est fabriquée qu'à la première ouverture
  function programme(id, code, apres) { fabriques[id] = { code, apres }; }
  function trouver(id) {
    id = alias[id] || id; let f = document.getElementById(id);
    if (!f && fabriques[id]) { f = creer(fabriques[id].code()); f.id = id; bureau.append(f); traduire(f); preparer(f); fabriques[id].apres?.(f); }
    return f && f.classList.contains('fen') ? f : null;
  }
  const existe = id => !!(fabriques[alias[id] || id] || el(id)?.classList.contains('fen'));

  function preparer(f) {
    if (f._pret) return; f._pret = true; f.tabIndex = -1;
    const appareil = f.classList.contains('appareil'), t = appareil ? f : $('.titre', f);
    if (appareil) { f.setAttribute('role', 'dialog'); f.append(creer('<span class="ctrl fermer-app"><button type="button" class="fermer"></button></span>')); }
    else {
      const dialogue = f.classList.contains('dialogue');
      if (!t.classList.contains('geant') && f.dataset.icone) t.prepend(creer(`<img src="assets/icones/${f.dataset.icone}.png" alt="">`));
      t.append(creer('<span class="ctrl">' + (dialogue ? '' : '<button type="button" class="reduire"></button><button type="button" class="agrandir"></button>') + '<button type="button" class="fermer"></button></span>'));
      if (!dialogue && f.dataset.fixe === undefined) f.append(creer('<i class="poignee"></i>'));
      f.setAttribute('role', 'dialog');
    }
    nommer(f);
    f.addEventListener('pointerdown', () => activer(f), true);
    f.addEventListener('focusin', () => { if (active !== f) activer(f); });
    $('.fermer', f).onclick = () => fermer(f);
    $('.reduire', f)?.addEventListener('click', () => reduire(f));
    $('.agrandir', f)?.addEventListener('click', () => agrandir(f));
    if (!appareil) t.addEventListener('dblclick', e => { if (!e.target.closest('button') && !f.classList.contains('dialogue') && !PETIT.matches) agrandir(f); });
    glisser(t, { quand: e => !PETIT.matches && !e.target.closest('button, input, a, .ecran-app.actif') && !f.classList.contains('agrandie'),
      debut: () => ({ x: f.offsetLeft, y: f.offsetTop }), bouge: (o, dx, dy) => placer(f, o.x + dx, o.y + dy) });
    const p = $('.poignee', f);
    if (p) glisser(p, { debut: () => ({ l: f.offsetWidth, h: f.offsetHeight }), bouge: (o, dx, dy) => { const u = parseFloat(getComputedStyle(html).fontSize); f.style.width = Math.max(18 * u, o.l + dx) + 'px'; f.style.height = Math.max(12 * u, o.h + dy) + 'px'; f.dispatchEvent(new Event('taille')); } });
  }
  function nommer(f) {
    f.setAttribute('aria-label', titreDe(f));
    $('.fermer', f)?.setAttribute('aria-label', L('Fermer ', 'Close ') + titreDe(f));
    $('.reduire', f)?.setAttribute('aria-label', L('Réduire', 'Minimize')); $('.agrandir', f)?.setAttribute('aria-label', L('Agrandir', 'Maximize'));
    if (f._tache) $('span', f._tache).textContent = titreDe(f);
  }
  function placer(f, x, y) {
    const B = bureau.clientWidth, H = bureau.clientHeight, l = f.offsetWidth, coin = f.classList.contains('appareil');
    f.style.left = Math.round(borne(x, -l + 90, B - 90)) + 'px'; f.style.top = Math.round(borne(y, coin ? -f.offsetHeight / 2 : 0, H - 36)) + 'px';
  }
  function positionDepart(f) {
    if (PETIT.matches) return;
    const B = bureau.clientWidth, H = bureau.clientHeight, l = f.offsetWidth, h = f.offsetHeight, u = parseFloat(getComputedStyle(html).fontSize);
    if (f.id === 'bienvenue') { const x = Math.max((B - l) / 2, Math.min(17 * u, B - l - u)); return placer(f, x, Math.max(u, H - h - Math.max(1.6 * u, H * .035))); }
    if (f.classList.contains('appareil')) { const d = decalage++ % 4 * 1.6 * u; return placer(f, (B - l) / 2 + d, Math.max(1.8 * u, (H - h - 2.4 * u) / 2)); }
    if (f.classList.contains('dialogue')) return placer(f, (B - l) / 2, (H - h) / 2.4);
    const d = decalage++ % 6 * 2.4 * u; // en cascade
    placer(f, borne((B - l) / 2 + d - 3 * u, .8 * u, Math.max(.8 * u, B - l - .8 * u)), borne((H - h) / 2.6 + d - 3 * u, .6 * u, Math.max(.6 * u, H - h - .6 * u)));
  }

  // le petit titre bleu qui file de l'icône à la fenêtre
  function zoomer(de, a, titre) {
    if (CALME.matches || !de || !a) return Promise.resolve();
    const c = document.createElement('i'); c.className = 'contour'; document.body.append(c); c.style.position = 'fixed';
    const v = r => ({ left: r.left + 'px', top: r.top + 'px', width: r.width + 'px' });
    return c.animate([v(de), v(a)], { duration: 190, easing: 'steps(9)', fill: 'both' }).finished.catch(() => {}).then(() => c.remove());
  }

  async function ouvrir(id, depuis) {
    const f = typeof id === 'string' ? trouver(id) : id; if (!f) return null;
    fermerDemarrer();
    if (f.classList.contains('ouverte')) { activer(f); f.focus({ preventScroll: true }); if (f.id === 'bienvenue' && PETIT.matches) f.scrollIntoView({ block: 'center' }); return f; }
    f._retour = document.activeElement && document.activeElement !== document.body ? document.activeElement : null;
    const premiere = !f._placee;
    f.style.visibility = 'hidden'; f.classList.add('ouverte'); f.style.display = '';
    if (premiere) { positionDepart(f); f._placee = true; }
    if (!f._tache) {
      f._tache = creer(`<button type="button" class="tache"><img src="assets/icones/${f.dataset.icone || 'pc'}.png" alt=""><span></span></button>`);
      f._tache.onclick = () => active === f && f.classList.contains('ouverte') ? reduire(f) : f.classList.contains('ouverte') ? activer(f) : ouvrir(f, f._tache);
      $('#taches')?.append(f._tache);
    }
    nommer(f); Son.jouer('ouvre');
    const de = depuis?.getBoundingClientRect?.(); if (!PETIT.matches) await zoomer(de, f.getBoundingClientRect());
    f.style.visibility = ''; activer(f); f.focus({ preventScroll: true });
    f.dispatchEvent(new Event('ouvre')); adresse(f.id);
    return f;
  }
  function cacher(f) { f.classList.remove('ouverte', 'active'); f.dispatchEvent(new Event('ferme')); if (active === f) { active = null; const s = ouvertes().sort((a, b) => b.style.zIndex - a.style.zIndex)[0]; if (s) activer(s); else adresse(''); } }
  function fermer(f) {
    f = typeof f === 'string' ? el(f) : f; if (!f || !f.classList.contains('ouverte') && !f._tache) return;
    const dedans = f.contains(document.activeElement);
    Son.jouer('ferme'); cacher(f); f._tache?.remove(); f._tache = null; if (dedans && f._retour?.isConnected) f._retour.focus({ preventScroll: true });
  }
  async function reduire(f) { const r = f.getBoundingClientRect(), t = f._tache?.getBoundingClientRect(); cacher(f); Son.jouer('ferme'); if (!PETIT.matches) await zoomer(r, t); f._tache?.classList.remove('active'); }
  function agrandir(f) { f.classList.toggle('agrandie'); f.dispatchEvent(new Event('taille')); }
  function activer(f) {
    if (!f.classList.contains('ouverte')) return;
    if (active !== f) { active?.classList.remove('active'); active?._tache?.classList.remove('active'); active = f; }
    if (f.style.zIndex != z) f.style.zIndex = ++z;
    f.classList.add('active'); f._tache?.classList.add('active'); adresse(f.id);
  }
  function adresse(id) { try { history.replaceState(null, '', id && id !== 'bienvenue' ? '#' + id : location.pathname + location.search); } catch (e) {} }
  const ouvertes = () => $$('.fen.ouverte');
  const titres = () => $$('.fen').forEach(f => f._pret && nommer(f));
  addEventListener('resize', () => { if (!PETIT.matches) ouvertes().forEach(f => { if (f.id === 'bienvenue' && !f._bouge) positionDepart(f); else placer(f, f.offsetLeft, f.offsetTop); }); });
  return { programme, trouver, existe, preparer, ouvrir, fermer, reduire, activer, ouvertes, titres, titreDe, get active() { return active; } };
})();

// glisser un élément à la souris ou au doigt
function glisser(poignee, { debut, bouge, fin, quand }) {
  poignee.addEventListener('pointerdown', e => {
    if (e.button || (quand && !quand(e))) return;
    const x = e.clientX, y = e.clientY; let o, parti = false;
    const mv = ev => { if (ev.pointerId !== e.pointerId) return; const dx = ev.clientX - x, dy = ev.clientY - y; if (!parti && Math.hypot(dx, dy) < 4) return; if (!parti) { parti = true; o = debut(e); const f = poignee.closest('.fen'); if (f) f._bouge = true; } bouge(o, dx, dy, ev); };
    const up = ev => { if (ev.pointerId !== e.pointerId) return; removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      if (parti) { const non = c => { c.stopPropagation(); c.preventDefault(); }; addEventListener('click', non, { capture: true, once: true }); setTimeout(() => removeEventListener('click', non, true), 0); } // glisser n'est pas cliquer
      fin?.(parti, ev, o); };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  });
}

// ---------- 5. Barre des tâches et menu Démarrer ----------
const LIENS = { heros: 'https://mtlherosduterrain.org', appstore: 'https://apps.apple.com/ca/app/id6779714335', nest: 'https://github.com/DHMPROG/nest-deck', abdian: 'https://github.com/DHMPROG/TCH099-Abdian', github: 'https://github.com/DHMPROG', linkedin: 'https://www.linkedin.com/in/dahmane' };
const cv = () => L('assets/CV-Amine-Dahmane.pdf', 'assets/CV-Amine-Dahmane-EN.pdf');
document.body.append(
  creer(`<div id="demarrer" class="panneau" hidden>
    <span class="bande" aria-hidden="true"><b>Cyber DHM</b></span>
    <div class="a-sous"><button type="button" aria-haspopup="true"><img src="assets/icones/dossier.png" alt=""><span data-en="Projects">Projets</span></button><div class="sous panneau">
      <a href="#projets"><img src="assets/icones/dossier.png" alt=""><span data-en="All my projects">Tous mes projets</span></a>
      <a href="#heros"><img src="assets/icones/globe.png" alt=""><span>MTL Héros du Terrain</span></a><a href="#nest"><img src="assets/icones/pc.png" alt=""><span>nest-deck</span></a>
      <a href="#abdian"><img src="assets/icones/avion.png" alt=""><span>Abdian</span></a><a href="#annexes"><img src="assets/icones/game-boy.png" alt=""><span data-en="Side quests">Quêtes annexes</span></a></div></div>
    <div class="a-sous"><button type="button" aria-haspopup="true"><img src="assets/icones/movie.png" alt=""><span data-en="Programs">Programmes</span></button><div class="sous panneau">
      <a href="#paint"><img src="assets/icones/paint.png" alt=""><span>Paint</span></a><a href="#ipod"><img src="assets/icones/ipod.png" alt=""><span data-en="Music">Musique</span></a>
      <a href="#serpent"><img src="assets/icones/game-boy.png" alt=""><span data-en="Snake">Serpent</span></a><a href="#tamagotchi"><img src="assets/icones/tamagotchi.png" alt=""><span>Tamagotchi</span></a>
      <a href="#photo"><img src="assets/icones/appareil-photo.png" alt=""><span data-en="Camera">Appareil photo</span></a><a href="#tele"><img src="assets/icones/tele.png" alt=""><span data-en="Television">Télévision</span></a>
      <a href="#autocollants"><img src="assets/icones/autocollants.png" alt=""><span data-en="Stickers">Autocollants</span></a><a href="#dos"><img src="assets/icones/ms-dos.png" alt=""><span data-en="MS-DOS prompt">Invite MS-DOS</span></a></div></div>
    <a href="#journal"><img src="assets/icones/bloc-notes.png" alt=""><span data-en="Experience">Expérience</span></a>
    <a href="#systeme"><img src="assets/icones/pc.png" alt=""><span data-en="My computer">Poste de travail</span></a>
    <a href="#contact"><img src="assets/icones/msn.png" alt=""><span data-en="Write to me">M'écrire</span></a>
    <a href="assets/CV-Amine-Dahmane.pdf" data-en-href="assets/CV-Amine-Dahmane-EN.pdf" target="_blank" rel="noopener"><img src="assets/icones/cv.png" alt=""><span data-en="My résumé (PDF)">Mon CV (PDF)</span></a>
    <hr>
    <a href="#affichage"><img src="assets/icones/affichage.png" alt=""><span data-en="Wallpapers">Fonds d'écran</span></a>
    <a href="#executer"><img src="assets/icones/executer.png" alt=""><span data-en="Run...">Exécuter...</span></a>
    <hr>
    <a href="#arreter"><img src="assets/icones/arreter.png" alt=""><span data-en="Shut down...">Arrêter...</span></a>
  </div>`),
  creer(`<footer id="barre" class="js-seul">
    <button type="button" id="b-demarrer" aria-expanded="false" aria-controls="demarrer"><img src="assets/chrome/drapeau-petit.webp" alt=""><span data-en="Start">Démarrer</span></button>
    <div id="taches"></div>
    <div id="plateau">
      <button type="button" id="b-son"><img src="assets/icones/muet.png" alt=""></button>
      <button type="button" id="b-langue" aria-label="Switch to English" data-en-aria-label="Passer en français"><span data-en="FR">EN</span></button>
      <button type="button" class="temps" id="b-poste"><img src="assets/icones/chrono.png" alt=""><span></span></button>
      <span id="horloge"></span>
    </div></footer>`),
  creer('<div id="bulles" aria-live="polite"></div>'), creer('<div id="alerte" aria-live="polite"></div>')
);
const menu = $('#demarrer'), bDem = $('#b-demarrer');
function fermerDemarrer() { if (menu.hidden) return; menu.hidden = true; bDem.setAttribute('aria-expanded', 'false'); $$('.deplie', menu).forEach(x => x.classList.remove('deplie')); }
bDem.onclick = () => { if (menu.hidden) { menu.hidden = false; bDem.setAttribute('aria-expanded', 'true'); Son.jouer('clic'); $('button', menu).focus({ preventScroll: true }); } else fermerDemarrer(); };
$$('.a-sous', menu).forEach(s => {
  const seul = () => { $$('.a-sous', menu).forEach(x => x.classList.toggle('deplie', x === s)); };
  s.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') seul(); });
  $('button', s).addEventListener('click', e => { if (e.pointerType === 'mouse' && !PETIT.matches) return seul(); if (s.classList.contains('deplie')) s.classList.remove('deplie'); else { seul(); if (!PETIT.matches && e.detail === 0) $('a', s).focus(); } });
});
$$(':scope > a', menu).forEach(a => a.addEventListener('pointerenter', () => $$('.deplie', menu).forEach(x => x.classList.remove('deplie'))));
menu.addEventListener('keydown', e => {
  const boite = document.activeElement.closest('.sous') || menu, choix = $$(boite === menu ? ':scope > a, :scope > .a-sous > button' : ':scope > a', boite), i = choix.indexOf(document.activeElement);
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); choix[(i + (e.key === 'ArrowDown' ? 1 : -1) + choix.length) % choix.length].focus(); }
  else if (e.key === 'ArrowRight' && document.activeElement.matches('.a-sous > button')) { e.preventDefault(); $$('.deplie', menu).forEach(x => x.classList.remove('deplie')); document.activeElement.parentNode.classList.add('deplie'); $('.sous a', document.activeElement.parentNode).focus(); }
  else if (e.key === 'ArrowLeft' && boite !== menu) { e.preventDefault(); boite.previousElementSibling.focus(); boite.parentNode.classList.remove('deplie'); }
  else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fermerDemarrer(); bDem.focus(); }
});
document.addEventListener('pointerdown', e => { if (!menu.hidden && !e.target.closest('#demarrer, #b-demarrer')) fermerDemarrer(); });

const majSon = () => { $('#b-son img').src = `assets/icones/${Son.actif ? 'son' : 'muet'}.png`; $('#b-son').setAttribute('aria-label', Son.actif ? L('Couper le son', 'Mute sounds') : L('Activer le son', 'Turn sounds on')); };
$('#b-son').onclick = () => Son.basculer(); addEventListener('son', majSon); addEventListener('langue', majSon);
$('#b-langue').onclick = () => changerLangue(LANGUE === 'fr' ? 'en' : 'fr');
$('#b-poste').onclick = e => Fen.ouvrir('poste', e.currentTarget);

// session de cybercafé : le temps passé sur le poste 07
const ARRIVEE = (() => { let t; try { t = +sessionStorage.getItem('arrivee'); if (!t) sessionStorage.setItem('arrivee', t = Date.now()); } catch (e) {} return t || Date.now(); })();
const duree = () => { const s = (Date.now() - ARRIVEE) / 1000 | 0; return [s / 3600 | 0, (s / 60 | 0) % 60, s % 60].map(n => String(n).padStart(2, '0')).join(':'); };
function horloge() {
  $('#horloge').textContent = new Date().toLocaleTimeString('fr-CA', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Toronto' }).replace(/\s?h\s?/, ':');
  $('#horloge').title = L('Heure de Montréal', 'Montréal time'); $('#b-poste span').textContent = duree(); $('#b-poste').title = L('Poste 07', 'Station 07');
  dispatchEvent(new CustomEvent('seconde'));
}

// ---------- 6. Liens vers une fenêtre, clavier ----------
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const id = a.getAttribute('href').slice(1); if (!Fen.existe(id)) return;
  e.preventDefault(); fermerDemarrer(); Fen.ouvrir(id, a);
});
addEventListener('hashchange', () => { const id = location.hash.slice(1); if (Fen.existe(id)) Fen.ouvrir(id); });
addEventListener('keydown', e => {
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== 'range') return;
  if (e.key === 'Escape') { if (!menu.hidden) return fermerDemarrer(); const f = Fen.active; if (f) Fen.fermer(f); }
  else if (e.key === ':' || e.key === '/') { e.preventDefault(); Fen.ouvrir('dos'); }
  else if (/^[1-5]$/.test(e.key) && !Fen.active?.classList.contains('appareil')) Fen.ouvrir(['bienvenue', 'projets', 'journal', 'systeme', 'contact'][e.key - 1]);
});

// ---------- 7. Bulles et alertes ----------
function bulle({ image, titre, texte, action, duree: d = 5200 }) {
  const b = creer(`<button type="button" class="bulle"><img alt="" src="${image}"><span><b></b><span></span></span></button>`);
  $('b', b).textContent = titre; $('span span', b).textContent = texte; $('#bulles').append(b); while ($('#bulles').children.length > 3) $('#bulles').firstChild.remove();
  const partir = () => { b.classList.add('part'); setTimeout(() => b.remove(), CALME.matches ? 0 : 290); };
  b.onclick = () => { action?.(); partir(); }; Son.jouer('message'); setTimeout(partir, d); return b;
}
// la grosse alerte du stream : contour, soleil chromé, autocollant, confettis
const fileAlertes = []; let alerteEnCours = false;
function alerte(a) { fileAlertes.push(a); if (!alerteEnCours) alerteSuivante(); }
function alerteSuivante() {
  const a = fileAlertes.shift(); if (!a) { alerteEnCours = false; return; } alerteEnCours = true;
  const el = creer(`<div class="alerte"><i class="contour-pointille"></i><div class="fenetre"><div class="barre"></div><div class="dedans"><div class="gros"></div><div class="petit"></div></div></div><i class="soleil"></i><div class="objet"><img alt=""></div></div>`);
  $('.barre', el).textContent = a.titre; $('.gros', el).textContent = a.gros; $('.petit', el).textContent = a.texte || ''; $('.objet img', el).src = `assets/stickers/${a.image}.webp`;
  el.style.setProperty('--k', PETIT.matches ? Math.min(1.15, innerWidth / 350) : borne(innerWidth / 560, .6, Math.min(1.7, innerHeight / 430)));
  const couleurs = ['#f25022', '#7fba00', '#00a4ef', '#ffb900', '#000080', '#ff77e0', '#ffffff'];
  if (!CALME.matches) for (let i = 0; i < 26; i++) { const c = document.createElement('i'), an = -Math.PI * (.04 + .92 * i / 25), f = 75 + Math.random() * 110, t = [7, 9, 11][i * 5 % 3]; c.className = 'confetti'; c.style.cssText = `width:${t}px;height:${i % 3 ? t : t / 2}px;background:${couleurs[i % 7]};animation-delay:${.35 + Math.random() * .12}s;--x:${Math.cos(an) * f * 1.2 | 0}px;--y:${Math.sin(an) * f | 0}px`; el.append(c); }
  $('#alerte').replaceChildren(el); Son.jouer('gagne');
  setTimeout(() => { el.remove(); setTimeout(alerteSuivante, 250); }, 5000);
}

// ---------- 8. Autocollants posés sur le bureau ----------
const Colles = (() => {
  const boite = $('#colles'), CLE = 'autocollants'; let n = 0;
  // [image, x %, y %, largeur en rem, angle] : ce qui est déjà collé à la première visite
  const DEPART = [
    ['appareils/camescope-sony', 83, 80, 19, -4], ['stickers/luma', 80.5, 13, 8.4, 6], ['stickers/usma-ecusson', 93.5, 40, 8.2, 7],
    ['stickers/conan-ballon', 77, 58, 6.6, -5], ['stickers/sonic', 96.4, 88, 6, 0], ['stickers/msn', 90, 60, 5.6, -8]
  ];
  const DEPART_PETIT = [['stickers/usma-ecusson', 13, 46, 7, -6], ['stickers/luma', 33, 52, 7, 5], ['appareils/camescope-sony', 63, 50, 13, -4], ['stickers/conan-ballon', 90, 50, 6, 6]];
  let liste = null;
  const corbeille = memoire.lire('corbeille', []);
  const sauver = () => { // 6 photos au maximum, pour ne pas remplir la mémoire du navigateur
    const ph = liste.filter(c => c[0].startsWith('data:')); if (ph.length > 6) { liste = liste.filter(c => c !== ph[0]); }
    if (!PETIT.matches) memoire.garder(CLE, liste); memoire.garder('corbeille', corbeille); dispatchEvent(new CustomEvent('corbeille')); };
  function poser(c, anime, retard = 0) {
    const [image, x, y, l, r] = c, e = creer(`<div class="colle"><img alt="" src="${image.startsWith('data:') ? image : `assets/${image}.webp`}"></div>`);
    e.style.cssText = `left:${x}%;top:${y}%;--l:${l}rem;--r:${r}deg;z-index:${++n}`; boite.append(e);
    if (anime) { const im = $('img', e); im.style.animationDelay = retard + 'ms'; e.classList.add('pose'); im.onanimationend = () => { e.classList.remove('pose'); im.style.animationDelay = ''; if (image.startsWith('appareils')) e.classList.add('appareil-pose'); }; }
    else if (image.startsWith('appareils')) e.classList.add('appareil-pose');
    if (PETIT.matches) { e.onclick = () => image.includes('camescope') ? Fen.ouvrir('photo', e) : Fen.ouvrir('autocollants', e); return e; }
    glisser(e, {
      debut: () => { e.classList.add('souleve'); e.style.zIndex = ++n; Son.jouer('clic'); return { x: c[1], y: c[2] }; },
      bouge: (o, dx, dy) => { c[1] = o.x + dx / boite.clientWidth * 100; c[2] = o.y + dy / boite.clientHeight * 100; e.style.left = c[1] + '%'; e.style.top = c[2] + '%'; },
      fin: (parti, ev) => {
        e.classList.remove('souleve');
        if (!parti) { if (image.includes('camescope')) Fen.ouvrir('photo', e); else $('img', e).animate([{ rotate: '0deg' }, { rotate: '-9deg' }, { rotate: '7deg' }, { rotate: '0deg' }], 320); return; }
        const t = document.elementsFromPoint(ev.clientX, ev.clientY).some(q => q.matches('#icones a[href="#corbeille"], #corbeille, #corbeille *'));
        if (t || c[1] < -3 || c[1] > 103 || c[2] < -4 || c[2] > 104) jeter(c, e); else { liste = [...liste.filter(q => q !== c), c]; sauver(); }
      }
    });
    return e;
  }
  function jeter(c, e) { liste = liste.filter(q => q !== c); corbeille.push(c); sauver(); Son.jouer('glisse'); e.animate([{ scale: 1 }, { scale: 0, rotate: '90deg' }], 200).onfinish = () => e.remove(); }
  function ajouter(image, x = hasard(35, 75), y = hasard(25, 70), l = 8.5) {
    if (PETIT.matches) { while (boite.children.length > 3) boite.firstChild.remove(); [...boite.children].forEach((k, i) => k.style.left = 13 + i * 25 + '%'); poser([image, 88, 50, 7, hasard(-8, 8)], true); Son.jouer('clic'); return; }
    const c = [image, x, y, l, Math.round(hasard(-10, 10))]; liste.push(c); poser(c, true); sauver(); Son.jouer('clic');
  }
  function montrer(anime) { boite.replaceChildren(); n = 0; liste = PETIT.matches ? DEPART_PETIT.map(c => [...c]) : (memoire.lire(CLE, null) || DEPART).map(c => [...c]); liste.forEach((c, i) => poser(c, anime, i * 120)); }
  function restaurer(i) { const c = corbeille.splice(i, 1)[0]; if (!c) return; c[1] = borne(c[1], 25, 90); c[2] = borne(c[2], 15, 85); liste.push(c); poser(c, true); sauver(); }
  function remettre() { try { localStorage.removeItem(CLE); } catch (e) {} corbeille.length = 0; montrer(true); sauver(); }
  function vider() { corbeille.length = 0; sauver(); }
  PETIT.addEventListener('change', () => montrer(false));
  return { ajouter, montrer, restaurer, remettre, vider, corbeille };
})();

// ---------- 9. Étincelles au clic, pluie d'autocollants ----------
addEventListener('pointerdown', e => {
  if (CALME.matches || e.target.closest('.fen, #barre, #demarrer, .colle, .bulle, .plein, #boot')) return;
  for (let i = 0; i < 5; i++) { const s = new Image(), a = hasard(0, 6.3), d = hasard(30, 90); s.src = 'assets/chrome/etincelle.webp'; s.className = 'etoile-clic'; s.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;width:${hasard(1.4, i ? 2.6 : 5)}rem;animation-delay:${i * 35}ms;--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px`; document.body.append(s); setTimeout(() => s.remove(), 900); }
});
let pluieEnCours = false;
async function pluie(images, n = 70, ms = 5200) {
  if (pluieEnCours || CALME.matches) return; pluieEnCours = true;
  const t = creer('<canvas id="pluie" class="plein"></canvas>'), x = t.getContext('2d'); t.width = innerWidth; t.height = innerHeight; document.body.append(t);
  const im = (await Promise.all(images.map(s => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = `assets/stickers/${s}.webp`; })))).filter(Boolean);
  const g = Array.from({ length: n }, (_, i) => ({ i: im[i % im.length], x: hasard(0, t.width), y: hasard(-t.height * 1.3, -80), vx: hasard(-1.4, 1.4), vy: hasard(0, 3), r: hasard(0, 6), w: hasard(-.05, .05), l: hasard(54, 120), b: 0 }));
  const debut = performance.now(); let avant = debut;
  (function boucle(m) {
    const k = Math.min(3, (m - avant) / 16.7); avant = m; x.clearRect(0, 0, t.width, t.height);
    for (const p of g) { p.vy += .32 * k; p.x += p.vx * k; p.y += p.vy * k; p.r += p.w * k; const h = p.l * p.i.height / p.i.width; if (p.y > t.height - h / 2 && p.b < 2) { p.y = t.height - h / 2; p.vy *= -.45; p.w *= -.7; p.b++; } x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.drawImage(p.i, -p.l / 2, -h / 2, p.l, h); x.restore(); }
    if (m - debut < ms) requestAnimationFrame(boucle); else { t.remove(); pluieEnCours = false; }
  })(debut);
}
const USMA = ['usma-ecusson', 'usma-coupe', 'usma-riyas', 'usma-homat', 'usma-is-here', 'usma-mouette', 'usma-timbre'];
const KONAMI = 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a'.split(' '); let ik = 0;
addEventListener('keydown', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; ik = k === KONAMI[ik] ? ik + 1 : k === KONAMI[0] ? 1 : 0; if (ik === KONAMI.length) { ik = 0; fete(); } }, true);
function fete() { Fonds.choisir('USMA'); setTimeout(() => { alerte({ titre: 'konami.sys', gros: 'USMA is here', texte: L('Tu connais le code. Respect.', 'You know the code. Respect.'), image: 'usma-is-here' }); pluie(USMA, 90, 6500); }, 1500); }

// ---------- 10. Copier le courriel ----------
async function copierCourriel() {
  try { await navigator.clipboard.writeText(COURRIEL); }
  catch (e) { const r = document.createRange(); r.selectNodeContents($('#courriel')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); try { if (!document.execCommand('copy')) throw 0; } catch (_) { return bulle({ image: 'assets/stickers/courriel.webp', titre: COURRIEL, texte: L('Copie bloquée par le navigateur : l\'adresse est sélectionnée.', 'Your browser blocked the copy: the address is selected.') }), false; } }
  alerte({ titre: L('Courriel copié', 'Email copied'), gros: L('Copié !', 'Copied!'), texte: COURRIEL + L('. Il reste juste à coller.', '. Now just paste it.'), image: 'courriel' }); return true;
}
$('#copier').onclick = copierCourriel;
