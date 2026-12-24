/* Le démarrage : BIOS, logo, puis le bureau qui s'installe. Une seule fois par visite ; un clic ou une touche le passe. */
const Demarrage = (() => {
  function lancerLogo() {
    if (window.LOGO3D || lancerLogo.p) return; const c = $('#logo3d');
    lancerLogo.p = Chrome3D(c, { modele: 'logo-dhm', camera: 11, interactif: true, photo: true, arrivee: true, visible: () => { const r = c.getBoundingClientRect(); return r.bottom > 0 && !$('.fen.ouverte.agrandie') && !$('#veille'); } }).then(l => { window.LOGO3D = l; }).catch(() => {}); // pas de 3D : l'image chromée reste
  }
  function installer(anime) {
    const lien = location.hash.slice(1), bv = $('#bienvenue');
    if (anime) { html.classList.add('arrive'); setTimeout(() => html.classList.remove('arrive'), 2500); }
    Colles.montrer(anime && !CALME.matches);
    if (PETIT.matches) { Fen.ouvrir('bienvenue'); if (Fen.existe(lien) && lien !== 'bienvenue') Fen.ouvrir(lien); }
    else setTimeout(async () => { await Fen.ouvrir('bienvenue', $('#b-demarrer')); if (Fen.existe(lien) && lien !== 'bienvenue') Fen.ouvrir(lien); }, anime ? 420 : 0);
    (window.requestIdleCallback || setTimeout)(lancerLogo, { timeout: 1200 });
    if (anime) setTimeout(() => bulle({ image: 'assets/stickers/msn.webp', titre: 'Amine Dahmane', texte: L('vient de se connecter. Pose-lui une question !', 'has just signed in. Ask him something!'), action: () => Fen.ouvrir('contact'), duree: 7000 }), 3600);
  }
  async function bios() {
    const b = creer('<div id="boot" aria-hidden="true"><pre></pre></div>'), p = $('pre', b); document.body.append(b); let passe = false; const passer = () => { passe = true; }; addEventListener('pointerdown', passer); addEventListener('keydown', passer);
    const attente = async ms => { const f = performance.now() + ms; while (!passe && performance.now() < f) await attendre(16); };
    const l = [L('DHM BIOS v20.08, poste 07', 'DHM BIOS v20.08, station 07'), '', L('Mémoire vive : ', 'Memory test: '), L('Clavier AZERTY ............ OK', 'AZERTY keyboard ........... OK'), L('Connexion au cyber ........ OK', 'Cybercafé connection ...... OK'), L('MTL Héros du Terrain ...... 216 membres', 'MTL Héros du Terrain ...... 216 members'), L('Stage hiver 2027 .......... recherche en cours', 'Winter 2027 internship .... searching'), '', L('Démarrage de Cyber DHM 95...', 'Starting Cyber DHM 95...')];
    for (const [i, t] of l.entries()) { if (passe) break; if (i === 2) { for (let k = 0; k <= 640 && !passe; k += 64) { p.textContent = l.slice(0, 2).join('\n') + '\n' + t + k + ' Ko OK'; await attente(22); } l[2] = t + '640 Ko OK'; } p.textContent = l.slice(0, i + 1).join('\n'); await attente(i === l.length - 1 ? 260 : 85); }
    if (!passe) { b.className = 'logo'; b.innerHTML = `<img src="assets/chrome/logo-plat.webp" alt=""><i class="bande-bleue"></i><span class="passer">${L('Clique pour passer', 'Click to skip')}</span>`; await attente(1500); }
    removeEventListener('pointerdown', passer); removeEventListener('keydown', passer); return b;
  }
  async function lancer(force) {
    let deja = false; try { deja = !!sessionStorage.getItem('demarre'); sessionStorage.setItem('demarre', '1'); } catch (e) {}
    const anime = !CALME.matches && (force || !deja), fond = Fonds.demarrer();
    if (force) { Fen.ouvertes().forEach(f => Fen.fermer(f)); $$('.fen').forEach(f => { f._placee = false; }); }
    const ecran = anime ? await bios() : null; await Promise.race([fond, attendre(2500)]);
    if (ecran) { ecran.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'steps(6)' }).onfinish = () => ecran.remove(); Son.jouer('demarre'); }
    installer(anime);
  }
  return { lancer };
})();

html.lang = LANGUE; traduire(); $$('.fen').forEach(Fen.preparer); majSon(); horloge(); setInterval(horloge, 1000);
$('#bienvenue').append(creer('<img class="perche" src="assets/stickers/usma-mouette.webp" alt="">')); // la mouette, perchée sur la fenêtre
$$('.icone').forEach((a, i) => a.style.setProperty('--i', i));
Demarrage.lancer();
