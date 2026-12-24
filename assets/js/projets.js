/* Les démos dans les pages de projet, et la liste des expériences. */
const echappe = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- 1. Expériences : lues dans data/experiences.json ----------
let EXPERIENCES = null;
function ecrireExperiences() {
  const boite = $('#experiences'); if (!EXPERIENCES) return;
  boite.innerHTML = EXPERIENCES.map(e => {
    const tr = LANGUE === 'en' && e.en || {}, v = k => (Array.isArray(tr[k]) ? tr[k].length : tr[k]) ? tr[k] : e[k], l = k => Array.isArray(v(k)) ? v(k) : [];
    return `<h3>${echappe(v('role'))}, ${echappe(e.company)}</h3><p class="quand">${echappe([v('org'), v('dates')].filter(Boolean).join(', '))}</p>`
      + (l('bullets').length ? `<ul>${l('bullets').map(b => `<li>${echappe(b)}</li>`).join('')}</ul>` : '') + (l('tags').length ? `<ul class="techno">${l('tags').map(b => `<li>${echappe(b)}</li>`).join('')}</ul>` : '');
  }).join('');
}
const experiencesPretes = fetch('data/experiences.json?v=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : []).catch(() => []).then(l => { EXPERIENCES = Array.isArray(l) ? l : []; ecrireExperiences(); });
addEventListener('langue', ecrireExperiences);

// ---------- 2. MTL Héros : 30 clics pour 20 places ----------
const Match = (() => {
  const b = $('#demo-match'), PLACES = 20;
  // deux équipes de 10 sur un terrain
  const EQUIPE = [[6, 50], [18, 18], [16, 40], [16, 60], [18, 82], [30, 30], [28, 50], [30, 70], [42, 36], [42, 64]], POS = [...EQUIPE.map(p => [...p, 0]), ...EQUIPE.map(([x, y]) => [100 - x, y, 1])];
  b.innerHTML = `<div class="pelouse" role="img" data-en-aria-label="Pitch with 20 spots" aria-label="Terrain de 20 places"><svg viewBox="0 0 160 100" preserveAspectRatio="none" fill="none" stroke="#fff" stroke-width=".8" opacity=".85"><path d="M4 4h152v92H4zM80 4v92M4 26h20v48H4M156 26h-20v48h20"/><circle cx="80" cy="50" r="14"/></svg>
    ${POS.map(([x, y, e]) => `<i class="joueur ${e ? 'b' : ''}" style="left:${x}%;top:${y}%"></i>`).join('')}</div>
    <div class="attente"><span data-en="Waitlist:">Liste d'attente :</span></div>
    <dl class="compteurs"><div><dt data-en="Requests">Requêtes</dt><dd class="n-req">0</dd></div><div><dt data-en="Confirmed">Confirmées</dt><dd class="n-ok">0</dd></div><div><dt data-en="Extra">En trop</dt><dd>0</dd></div></dl>
    <div class="commande"><label><span class="vu" data-en="Number of people clicking at once">Nombre de personnes qui cliquent en même temps</span><input type="range" min="1" max="60" value="30"></label><button type="button" class="bouton principal"></button></div>`;
  traduire(b);
  const joueurs = $$('.joueur', b), req = $('.n-req', b), ok = $('.n-ok', b), file = $('.attente', b), curseur = $('input', b), bouton = $('button', b); let tour = 0;
  const mot = () => { bouton.textContent = L(`Lancer ${curseur.value} clics`, `Send ${curseur.value} clicks`); };
  curseur.oninput = mot; addEventListener('langue', mot); mot();
  // la règle du vrai site : une place est prise une seule fois, dans l'ordre d'arrivée
  function lancer(n = +curseur.value, fini) {
    const t = ++tour, ordre = [...joueurs].sort(() => Math.random() - .5), vite = CALME.matches; let i = 0, pris = 0;
    joueurs.forEach(j => j.classList.remove('la')); $$('i', file).forEach(x => x.remove()); req.textContent = ok.textContent = 0;
    const un = () => { i++; if (pris < PLACES) { ordre[pris++].classList.add('la'); if (i % 3 === 0) Son.jouer('mange'); } else file.append(document.createElement('i')); req.textContent = i; ok.textContent = pris; };
    if (vite) { while (i < n) un(); fini?.(pris, n); return; }
    (function pas() { if (t !== tour) return; un(); if (i < n) setTimeout(pas, Math.max(16, 1400 / n + hasard(-14, 14))); else { fini?.(pris, n); if (n > PLACES) Son.jouer('gagne'); } })();
  }
  bouton.onclick = () => lancer();
  $('#heros').addEventListener('ouvre', () => setTimeout(() => { if (!tour) lancer(30); }, 350), { once: true });
  return { lancer, regler(n) { curseur.value = n; mot(); } };
})();

// ---------- 3. nest-deck : les touches contrôlent vraiment ce bureau ----------
const Deck = (() => {
  const b = $('#demo-deck');
  const TOUCHES = [
    ['affichage', 'Fond', 'Scene', 'obs.scene', () => Fonds.suivant()], ['son', 'Son', 'Sound', 'audio.mute', () => Son.basculer()],
    ['tapes', 'Musique', 'Music', 'media.play', async () => { await Fen.ouvrir('ipod'); Musique.basculer(true); }], ['appareil-photo', 'Photo', 'Photo', 'obs.replay', async () => { await Fen.ouvrir('photo'); Photo.declencher(); }],
    ['ms-dos', 'MS-DOS', 'MS-DOS', 'app.launch', () => Fen.ouvrir('dos')], ['smiley', 'Lumières', 'Lights', 'hue.toggle', () => lumieres()]
  ];
  b.innerHTML = `<div class="nesthub"><div class="touches">${TOUCHES.map(([i, fr, en]) => `<button type="button" class="touche"><img class="pixel" src="assets/icones/${i}.png" alt="" style="image-rendering:pixelated"><span data-en="${en}">${fr}</span></button>`).join('')}</div></div>
    <div class="console" aria-live="off"></div>`;
  traduire(b); const console_ = $('.console', b);
  const ecrire = t => { const p = document.createElement('div'); p.textContent = t; console_.append(p); while (console_.children.length > 6) console_.firstChild.remove(); };
  const accueil = () => { console_.replaceChildren(); ecrire(L('Clique une touche : ce bureau obéit.', 'Press a key: this desktop obeys.')); }; accueil(); addEventListener('langue', accueil);
  async function taper(i) {
    const [, , , action, faire] = TOUCHES[i], t = $$('.touche', b)[i]; t.classList.add('touchee'); setTimeout(() => t.classList.remove('touchee'), 200); Son.jouer('clic');
    ecrire('POST /actions/' + action); const d = performance.now(); try { await faire(); ecrire('200 OK, ' + Math.round(performance.now() - d) + ' ms'); } catch (e) { ecrire('500 ' + e.message); }
  }
  $$('.touche', b).forEach((t, i) => t.onclick = () => taper(i));
  return { taper };
})();
function lumieres() {
  const l = $('#lumieres'); if (l) { l.remove(); return false; }
  const n = creer('<div id="lumieres"></div>'); document.body.append(n);
  const suivre = e => { if (!n.isConnected) return removeEventListener('pointermove', suivre); n.style.setProperty('--mx', e.clientX + 'px'); n.style.setProperty('--my', e.clientY + 'px'); }; addEventListener('pointermove', suivre); return true;
}

// ---------- 4. Abdian : choisir un siège, le billet s'imprime ----------
(() => {
  const b = $('#demo-vol'), RANGS = [12, 13, 14, 15, 16], LETTRES = 'ABCDEF', PRIS = new Set(['12A', '12B', '12E', '13C', '13F', '14D', '15A', '15B', '15C', '16E', '16F']);
  b.innerHTML = `<div class="recherche-vol"><svg viewBox="0 0 300 86" aria-hidden="true"><path id="route" d="M22 66 Q150 -28 278 58" fill="none" stroke="#1a5fb4" stroke-width="1.6" stroke-dasharray="5 4"/><circle cx="22" cy="66" r="4" fill="#1a5fb4"/><circle cx="278" cy="58" r="4" fill="#e5202e"/>
    <g fill="#222" font-size="11" text-anchor="middle"><text x="24" y="83">Montréal</text><text x="276" y="75">Alger</text></g><g class="avion"><path d="M9 0 L-1 2.4 L-6 9 L-8.6 9 L-6 2.6 L-10 2.2 L-12 4.6 L-13.6 4.6 L-12.6 0 L-13.6 -4.6 L-12 -4.6 L-10 -2.2 L-6 -2.6 L-8.6 -9 L-6 -9 L-1 -2.4 Z" fill="#0a3a7a"/><animateMotion dur="7s" repeatCount="indefinite" rotate="auto"><mpath href="#route"/></animateMotion></g></svg></div>
    <div class="cabine">${RANGS.map(r => [...LETTRES].map((l, i) => (i === 3 ? `<span>${r}</span>` : '') + `<button type="button" class="siege" data-s="${r + l}" ${PRIS.has(r + l) ? 'disabled' : ''} aria-label="${r + l}" aria-pressed="false">${PRIS.has(r + l) ? '' : l}</button>`).join('')).join('')}</div>
    <div class="billet" aria-live="polite"></div>`;
  if (CALME.matches) $('.avion', b).style.display = 'none';
  let choisi = '14A';
  function imprimer() {
    $$('.siege', b).forEach(s => s.setAttribute('aria-pressed', s.dataset.s === choisi));
    $('.billet', b).innerHTML = `<div><p>YUL, Montréal - ALG, Alger<b>${L('INVITE DU SITE', 'WEB VISITOR')}</b><span class="code-barres"></span></p><p>${L('Siège', 'Seat')}<b>${choisi}</b>${L('Porte', 'Gate')} 07</p></div>`;
  }
  $('.cabine', b).addEventListener('click', e => { const s = e.target.closest('.siege'); if (!s || s.disabled) return; choisi = s.dataset.s; imprimer(); Son.jouer('glisse'); });
  imprimer(); addEventListener('langue', imprimer);
})();

// ---------- 5. Les vrais derniers commits de ce site ----------
let commits_ = null;
const commits = () => commits_ = commits_ || fetch('https://api.github.com/repos/DHMPROG/DHMPROG.github.io/commits?per_page=8').then(r => r.ok ? r.json() : null).then(j => Array.isArray(j) ? j.map(c => ({ h: c.sha.slice(0, 7), m: (c.commit.message || '').split('\n')[0], d: (c.commit.author?.date || '').slice(0, 10) })) : null).catch(() => null);
