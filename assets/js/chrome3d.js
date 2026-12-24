/* Le chrome en 3D (Three.js). Les reflets viennent du fond d'écran affiché, quel qu'il soit.
   Three.js et le modèle ne sont chargés qu'après l'affichage du bureau ; en attendant, c'est l'image chromée. */

// ---------- 1. Le décor qui se reflète dans le métal ----------
// genre : 'colline' et 'liquide' ont un réglage à part, 'auto' marche avec n'importe quelle image
function decorChrome(img, genre) {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024;
  const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 1024);
  const nuances = {
    liquide: [[0, '#6f7ce0'], [.28, '#c9c6ff'], [.42, '#f3eaff'], [.5, '#ffffff'], [.515, '#0c0718'], [.66, '#4b2aa8'], [.85, '#a07bff'], [1, '#ff6fdc']],
    colline: [[0, '#0b3fae'], [.3, '#3f8cf0'], [.44, '#cfe6ff'], [.495, '#ffffff'], [.515, '#12210c'], [.62, '#2c5a12'], [.85, '#7cc02c'], [1, '#20380e']]
  };
  let ligne = '#fff', ton = nuances[genre], clair = 0;
  if (!ton) { // les couleurs sont prises dans l'image
    const p = document.createElement('canvas'), W = 48, H = 27; p.width = W; p.height = H;
    const q = p.getContext('2d', { willReadFrequently: true }); q.drawImage(img, 0, 0, W, H);
    const d = q.getImageData(0, 0, W, H).data, px = [];
    for (let i = 0; i < d.length; i += 4) px.push([d[i], d[i + 1], d[i + 2], (i / 4 / W | 0) / H]);
    const gris = k => .3 * k[0] + .59 * k[1] + .11 * k[2];
    const moyenne = l => [0, 1, 2].map(k => l.reduce((s, v) => s + v[k], 0) / Math.max(1, l.length));
    const melange = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
    const vif = (a, k) => { const M = Math.max(...a, 1), s = (M - Math.min(...a)) / M; return s < .04 ? a : a.map(v => M - (M - v) * Math.min(.9, s * k) / s); }; // plus saturé, même teinte
    const clarte = (a, l) => { // même teinte, plus claire ou plus foncée ; un jaune foncé devient ambre au lieu de kaki
      const k = l / Math.max(8, Math.max(...a)), [R, V, B] = a.map(v => Math.min(255, v * k)), jaune = R >= V && V > R * .62 && B < V * .75;
      return [R, jaune ? V * (1 - .3 * Math.max(0, 1 - l / 230)) : V, B];
    };
    const css = a => `rgb(${a.map(v => Math.round(v)).join(',')})`, BLANC = [255, 255, 255];
    const force = v => { const M = Math.max(v[0], v[1], v[2]), m = Math.min(v[0], v[1], v[2]); return (M - m) * (.35 + .65 * M / 255) + M * .06; };
    const forte = (l, part) => moyenne([...l].sort((a, b) => force(b) - force(a)).slice(0, Math.max(6, l.length * part | 0))); // couleur dominante d'une zone
    const ciel = vif(forte(px.filter(v => v[3] < .5), .45), 1.25), sol = vif(forte(px.filter(v => v[3] >= .5), .45), 1.35), accent = vif(forte(px, .08), 1.3);
    // sur un fond clair, le bas du chrome s'assombrit ; sur un fond sombre, il s'éclaire : le logo reste toujours lisible
    clair = Math.min(1, Math.max(0, (gris(moyenne(px)) - 95) / 70));
    const entre = (sombre, lumineux) => sombre + (lumineux - sombre) * clair;
    ton = [[0, css(clarte(ciel, entre(165, 95)))], [.26, css(melange(clarte(ciel, 250), BLANC, entre(.3, .1)))], [.42, css(melange(clarte(ciel, 255), BLANC, .78))], [.497, '#ffffff'],
           [.515, css(clarte(sol, 20))], [.62, css(clarte(vif(sol, entre(1, 1.8)), entre(150, 120)))], [.84, css(clarte(vif(accent, entre(1, 1.5)), entre(255, 215)))], [1, css(clarte(accent, 80))]];
    ligne = css(melange(clarte(accent, 255), BLANC, .45));
  }
  ton.forEach(k => g.addColorStop(...k)); x.fillStyle = g; x.fillRect(0, 0, 2048, 1024);
  if (genre === 'liquide') {
    ligne = '#ff8be8';
    x.save(); x.beginPath(); x.rect(0, 522, 2048, 502); x.clip(); x.globalAlpha = .55;
    x.drawImage(img, 0, 522, 1024, 502); x.translate(2048, 0); x.scale(-1, 1); x.drawImage(img, 0, 522, 1024, 502); x.restore();
    x.globalAlpha = .16; x.drawImage(img, 0, 0, 2048, 500);
  } else {
    const poser = (haut, bas, alpha, filtre) => { // l'image, en miroir, tout autour de l'objet
      x.save(); x.beginPath(); x.rect(0, haut, 2048, bas - haut); x.clip(); x.globalAlpha = alpha; x.filter = filtre;
      for (let k = 0; k < 2; k++) { x.save(); x.translate(k * 2048, 0); if (k) x.scale(-1, 1); x.drawImage(img, 0, -40, 1024, 1044.48); x.restore(); }
      x.restore();
    };
    if (genre === 'colline') poser(0, 1024, .8, 'none');
    else {
      poser(0, 512, .3 + .1 * clair, 'saturate(1.3) contrast(1.15) brightness(1.25)');
      poser(512, 1024, .6 - .38 * clair, `saturate(${1.35 + .5 * clair}) contrast(${1.2 + .3 * clair}) brightness(${1.25 - .6 * clair})`);
    }
  }
  x.globalAlpha = .95; x.filter = 'blur(7px)'; x.fillStyle = '#fff'; // les néons du studio
  x.fillRect(260, 170, 520, 60); x.fillRect(1290, 150, 560, 54); x.fillRect(900, 250, 36, 230); x.fillRect(1130, 250, 18, 230);
  x.globalAlpha = .9; x.fillStyle = ligne; x.fillRect(0, 505, 2048, 8);
  x.globalAlpha = .85; x.fillStyle = '#02040a'; x.fillRect(0, 525, 2048, 22);
  return c;
}

// ---------- 2. Chargement ----------
const Trois = {
  p: null, modeles: {}, decors: {},
  charger() {
    return this.p = this.p || new Promise((ok, non) => { const s = document.createElement('script'); s.src = 'assets/3d/three.min.js'; s.onload = ok; s.onerror = non; document.head.append(s); });
  },
  modele(nom) { // fichier compact : positions, faces, normales
    return this.modeles[nom] = this.modeles[nom] || fetch(`assets/3d/${nom}.bin`).then(r => r.arrayBuffer()).then(b => {
      const [n, m] = new Uint32Array(b, 0, 2), e = new Float32Array(b, 8, 1)[0], p = new Int16Array(b, 12, n * 3); let o = 12 + n * 6; o += n * 6 % 4;
      const f = new THREE.BufferGeometry(), idx = new Uint16Array(b, o, m), nor = new Int8Array(b, o + m * 2, n * 3);
      f.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(p, v => v / 32767 * e), 3)); f.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(nor, v => v / 127), 3)); f.setIndex(new THREE.BufferAttribute(idx, 1));
      return f;
    });
  },
  decor(w) { // l'image à refléter, préparée une seule fois par fond
    const genre = w.type === 'colline' || w.type === 'liquide' ? w.type : 'auto', src = genre === 'auto' ? w.source : `assets/3d/reflet-${genre}.jpg`;
    return this.decors[src] = this.decors[src] || new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(decorChrome(i, genre)); i.onerror = non; i.src = src; });
  },
  async texture(w) { const t = new THREE.CanvasTexture(await this.decor(w)); t.mapping = THREE.EquirectangularReflectionMapping; t.encoding = THREE.sRGBEncoding; return t; },
  rendu(toile, options) {
    const r = new THREE.WebGLRenderer(Object.assign({ canvas: toile, alpha: true, antialias: true, powerPreference: 'high-performance' }, options)); r.setClearColor(0, 0);
    r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; return r;
  },
  scene(L, H, z) {
    const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(26, L / H, .1, 100), soleil = new THREE.DirectionalLight(0xffffff, 1.6); c.position.z = z; s.add(soleil, new THREE.AmbientLight(0xffffff, .15)); return { s, c, soleil };
  },
  metal: () => new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: 1, roughness: .05, envMapIntensity: 1.15 })
};

// ---------- 3. Un objet chromé qui bouge ----------
// Chrome3D(toile, { modele: 'logo-dhm' | 'coeur' | 'smiley', camera, tourne: true = tour complet, visible: () => vrai si on le voit })
async function Chrome3D(toile, o) {
  await Trois.charger();
  const forme = await Trois.modele(o.modele), rendu = Trois.rendu(toile, { preserveDrawingBuffer: !!o.photo });
  const { s: scene, c: camera, soleil } = Trois.scene(1240, 886, o.camera), objet = new THREE.Mesh(forme, Trois.metal()); scene.add(objet);
  let nettete = Math.min(2, devicePixelRatio || 1), lent = 0, images = 0, cumul = 0, avant = 0, elan = o.arrivee && !CALME.matches ? 1 : 0, vit = 0, tour = 0, vx = 0, vy = 0, sx = 0, sy = 0, enPhoto = false, mort = false;
  function taille() { const l = toile.clientWidth, h = toile.clientHeight; if (!l) return; rendu.setPixelRatio(nettete); rendu.setSize(l, h, false); camera.aspect = l / h; camera.updateProjectionMatrix(); }
  taille(); const ro = new ResizeObserver(taille); ro.observe(toile);

  async function refleter(w) { try { const t = await Trois.texture(w), v = scene.environment; scene.environment = t; v?.dispose(); if (CALME.matches) dessiner(performance.now()); } catch (e) {} }
  const suivre = e => refleter(e.detail); addEventListener('wallpaper', suivre);
  await refleter(Fonds.actuel || WALLPAPERS[0]);

  function dessiner(t) {
    const a = (t % 8000) / 8000 * Math.PI * 2;
    if (o.tourne) objet.rotation.set(.16 + .1 * Math.sin(a), a + tour, .12 * Math.sin(a + 1));
    else objet.rotation.set(.07 + Math.sin(a) * .05 + sy * .22, Math.sin(a + .9) * .3 + sx * .4 + tour, 0);
    soleil.position.set(Math.cos(a) * 5, 4, 5); rendu.render(scene, camera);
  }
  function boucle(t) {
    if (mort) return; requestAnimationFrame(boucle);
    if (enPhoto || document.hidden || o.visible && !o.visible()) { avant = 0; return; }
    if (CALME.matches) { if (!images++) dessiner(0); return; }
    if (lent && t - avant < lent) return;
    const dt = avant ? Math.min(80, t - avant) : 16; avant = t;
    // si l'ordinateur a du mal, on baisse la définition puis le nombre d'images
    cumul += dt; if (++images === 45) { const m = cumul / 45; if (m > 30 && nettete > 1) { nettete = 1; taille(); } else if (m > 45 && nettete > .6) { nettete = .6; taille(); } else if (m > 45) lent = 60; images = 0; cumul = 0; }
    if (elan) { elan = Math.max(0, elan - dt / 1500); tour = -Math.pow(elan, 3) * Math.PI * 4; }
    else { tour += vit * dt; vit *= Math.pow(.997, dt); if (Math.abs(vit) < .0006 && !tient) { const cible = Math.round(tour / (2 * Math.PI)) * 2 * Math.PI; tour += (cible - tour) * Math.min(1, dt / 500); vit = 0; } }
    sx += (vx - sx) * Math.min(1, dt / 260); sy += (vy - sy) * Math.min(1, dt / 260); dessiner(t);
  }
  let tient = false;
  if (o.interactif) { // il suit la souris, et on peut le lancer en le faisant glisser
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { vx = e.clientX / innerWidth * 2 - 1; vy = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
    let px = 0, pt = 0;
    glisser(toile, { debut: e => { tient = true; px = e.clientX; pt = performance.now(); return tour; }, bouge: (d, dx, dy, e) => { const n = performance.now(); tour = d + dx * .009; vit = (e.clientX - px) * .009 / Math.max(8, n - pt); px = e.clientX; pt = n; }, fin: () => { tient = false; vit = borne(vit, -.03, .03); } });
  }
  dessiner(0); toile.classList.add('pret'); requestAnimationFrame(boucle);
  return {
    toile, refleter,
    photo(angle, seul) { enPhoto = true; if (seul) toile.classList.add('ailleurs'); objet.rotation.set(.07, angle || Math.sin(performance.now() / 1300) * .12, 0); soleil.position.set(3, 4, 5); rendu.render(scene, camera); return toile; },
    finPhoto() { if (!enPhoto) return; enPhoto = false; avant = 0; if (toile.classList.contains('ailleurs')) { toile.classList.remove('ailleurs'); toile.animate([{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], 320); } },
    detruire() { mort = true; ro.disconnect(); removeEventListener('wallpaper', suivre); scene.environment?.dispose(); rendu.dispose(); rendu.forceContextLoss(); }
  };
}
