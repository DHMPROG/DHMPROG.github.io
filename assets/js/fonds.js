/* Les fonds d'écran. Pour en ajouter un de base : mets l'image dans assets/wallpapers et ajoute une ligne ici.
   Les visiteurs peuvent aussi ajouter leur image depuis la fenêtre « Fonds d'écran » (elle reste dans leur navigateur). */
const WALLPAPERS = [
  { nom: 'Colline', en: 'Hill', type: 'colline', image: 'colline-vignette.jpg', clair: true },
  { nom: 'Nuages', en: 'Clouds', type: 'nuages', image: 'nuages.jpg', texteNoir: true },
  { nom: 'Chrome liquide', en: 'Liquid chrome', type: 'liquide', image: 'chrome-liquide.jpg' },
  { nom: 'Desktop Imperium', image: 'desktop-imperium.jpg' },
  { nom: 'USMA', image: 'usma.jpg' }
];

const Fonds = (() => {
  const zone = $('#fond'), DOSSIER = 'assets/wallpapers/';
  WALLPAPERS.forEach(w => { w.source = DOSSIER + w.image; });
  let perso = [], actuel = null, couche = null, tour = memoire.lire('tour', 0), change = false;
  const liste = () => [...WALLPAPERS, ...perso], trouver = nom => liste().find(w => w.nom.toLowerCase() === String(nom).toLowerCase());
  const cadrer = () => zone.style.setProperty('--couvre', Math.max(innerWidth / 1920, innerHeight / 1080) * 1.002);
  cadrer(); addEventListener('resize', cadrer);

  // ---------- afficher un fond ----------
  async function montrer(w) {
    if (!w) return; actuel = w;
    html.classList.toggle('texte-noir', !!w.texteNoir);
    const vieille = couche, neuve = couche = document.createElement('div'); neuve.className = 'wallpaper';
    const image = (f, style) => { const m = new Image(); m.src = f; m.alt = ''; m.style.cssText = 'position:absolute;max-width:none;' + style; neuve.append(m); return m; };
    const rouleau = (f, h) => { // l'image défile en boucle
      const d = document.createElement('div'); let m; d.style.cssText = `position:absolute;left:0;top:0;width:3840px;height:${h}px;display:flex;animation:nuages ${h > 800 ? 90 : 70}s linear infinite`; neuve.append(d);
      for (let k = 0; k < 2; k++) { m = new Image(); m.src = f; m.alt = ''; m.style.cssText = `width:1921px;height:${h}px;margin-right:-1px;flex:none;max-width:none`; d.append(m); } return m;
    };
    let m;
    if (w.type === 'colline') { rouleau(DOSSIER + 'colline-ciel.jpg', 720); m = image(DOSSIER + 'colline.webp', 'left:0;top:500px;width:1920px;height:580px'); }
    else if (w.type === 'nuages') m = rouleau(w.source, 1080);
    else if (w.type === 'liquide') { m = new Image(); m.src = w.source; }
    else m = image(w.source, 'left:0;top:0;width:1920px;height:1080px;object-fit:cover;animation:zoom-fond 48s ease-in-out infinite');
    await m.decode().catch(() => {});
    if (couche !== neuve) return;
    if (w.type === 'liquide') liquide(neuve, m);
    zone.append(neuve); if (vieille) { vieille.arret = true; vieille.remove(); }
    dispatchEvent(new CustomEvent('wallpaper', { detail: w }));
  }

  // chrome liquide : l'image ondule (WebGL)
  function liquide(boite, im) {
    const toile = document.createElement('canvas'); toile.width = 1280; toile.height = 720;
    toile.style.cssText = `position:absolute;left:0;top:0;width:1920px;height:1080px;background:url(${im.src}) 0 0/113% 113%`; boite.append(toile);
    if (CALME.matches) return;
    try {
      const g = toile.getContext('webgl'), pr = g.createProgram();
      const ajoute = (type, code) => { const s = g.createShader(type); g.shaderSource(s, code); g.compileShader(s); g.attachShader(pr, s); };
      ajoute(g.VERTEX_SHADER, 'attribute vec2 a; varying vec2 v; void main() { v = vec2(a.x, -a.y) * .5 + .5; gl_Position = vec4(a, 0., 1.); }');
      ajoute(g.FRAGMENT_SHADER, `precision highp float; varying vec2 v; uniform sampler2D im; uniform float p;
        void main() { vec2 q = v * vec2(1920., 1080.);
          vec2 d = vec2(46. * sin(q.y / 310. + p) + 22. * sin(q.x / 260. - q.y / 190. + 2. * p + 1.) + 9. * sin(q.y / 83. + 3. * p),
                        40. * sin(q.x / 360. - p + .7) + 20. * sin(q.x / 210. + q.y / 240. - 2. * p) + 8. * sin(q.x / 95. - 3. * p + 2.));
          gl_FragColor = texture2D(im, (q + d + vec2(125., 70.)) / vec2(2170., 1220.)); }`);
      g.linkProgram(pr); g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
      g.enableVertexAttribArray(0); g.bindAttribLocation(pr, 0, 'a'); g.vertexAttribPointer(g.getAttribLocation(pr, 'a'), 2, g.FLOAT, false, 0, 0);
      g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, im);
      for (const [k, x] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, x);
      const up = g.getUniformLocation(pr, 'p'); let avant = 0;
      (function boucle(t) {
        if (boite.arret) { g.getExtension('WEBGL_lose_context')?.loseContext(); return; } requestAnimationFrame(boucle);
        if (document.hidden || t - avant < 30) return; avant = t; g.uniform1f(up, (Date.now() % 16000) / 16000 * Math.PI * 2); g.drawArrays(g.TRIANGLES, 0, 3);
      })(0);
    } catch (e) {} // pas d'accélération 3D : l'image reste fixe
  }

  // ---------- changer de fond, avec une transition du stream par-dessus ----------
  async function choisir(nom, transition) {
    const w = typeof nom === 'string' ? trouver(nom) : nom; if (!w || w === actuel || change) return false; change = true;
    memoire.garder('fond', w.nom);
    const pret = new Promise(ok => { const i = new Image(); i.onload = i.onerror = ok; i.src = w.source; });
    await Promise.race([pret, attendre(1500)]);
    const n = transition || ['fenetres', 'chrome', 'camera'][tour++ % 3]; memoire.garder('tour', tour % 3);
    await Transitions.jouer(n, () => montrer(w)); change = false;
    return true;
  }
  const suivant = (pas = 1) => { const l = liste(), i = l.indexOf(actuel); return choisir(l[(i + pas + l.length) % l.length]); };

  // ---------- images ajoutées par le visiteur, gardées dans son navigateur ----------
  const base = () => new Promise((ok, non) => { const r = indexedDB.open('dhm-bureau', 1); r.onupgradeneeded = () => r.result.createObjectStore('fonds', { keyPath: 'nom' }); r.onsuccess = () => ok(r.result); r.onerror = non; });
  const faire = async (mode, f) => { const b = await base(); return new Promise((ok, non) => { const t = b.transaction('fonds', mode), r = f(t.objectStore('fonds')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = non; }); };
  const depuisBlob = (nom, blob) => ({ nom, source: URL.createObjectURL(blob), perso: true });
  async function charger() { try { perso = (await faire('readonly', s => s.getAll())).map(x => depuisBlob(x.nom, x.blob)); } catch (e) { perso = []; } }
  async function ajouter(fichier) {
    const i = await createImageBitmap(fichier), k = Math.min(1, 2400 / Math.max(i.width, i.height)), c = document.createElement('canvas');
    c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
    const blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .88)); let nom = fichier.name.replace(/\.[^.]+$/, '').slice(0, 24) || 'image', n = 2; const depart = nom; while (trouver(nom)) nom = depart + ' ' + n++;
    const w = depuisBlob(nom, blob); perso.push(w); try { await faire('readwrite', s => s.put({ nom, blob })); } catch (e) {}
    return w;
  }
  async function oter(nom) { const w = perso.find(p => p.nom === nom); if (!w) return; if (w === actuel) await choisir('Colline'); perso = perso.filter(p => p !== w); try { await faire('readwrite', s => s.delete(nom)); } catch (e) {} }

  async function demarrer() { await charger(); await montrer(trouver(memoire.lire('fond', 'Colline')) || WALLPAPERS[0]); }
  return { liste, trouver, choisir, suivant, ajouter, oter, montrer, demarrer, get actuel() { return actuel; } };
})();
