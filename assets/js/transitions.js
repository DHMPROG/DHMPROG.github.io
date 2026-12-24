/* Les transitions du stream (stingers), dessinées en direct pour s'adapter à n'importe quel écran.
   Transitions.jouer('fenetres' | 'chrome' | 'camera', auMilieu) : « auMilieu » est appelé quand l'écran est entièrement couvert. */
const Transitions = (() => {
  const image = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  const doux = (a, b, t) => { t = borne((t - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const rebond = (t, s = 1.7) => { t = borne(t, 0, 1) - 1; return t * t * ((s + 1) * t + s) + 1; };
  let logoPlat = null, occupe = false;

  // boucle à 60 images par seconde de référence : f(numéro d'image)
  function filmer(total, coupe, dessine, auMilieu) {
    return new Promise(ok => {
      let debut = 0, fait = false, attente = 0;
      requestAnimationFrame(async function b(t) {
        if (!debut) debut = t; const f = (t - debut - attente) / 16.667;
        if (f >= coupe && !fait) { fait = true; dessine(coupe); const a = performance.now(); await auMilieu?.(); attente = Math.max(0, performance.now() - a); return requestAnimationFrame(b); }
        if (f >= total) return ok(); dessine(f); requestAnimationFrame(b);
      });
    });
  }
  // le logo : la vraie 3D si elle tourne, sinon l'image chromée
  function logo(x, L, H, s, a, tour = 0, parti = false) {
    if (a <= 0) return parti && window.LOGO3D?.finPhoto(); const v = window.LOGO3D?.photo(tour, true), im = v || logoPlat; if (!im) return;
    const l = Math.min(L * .8, H * 1.05) * s * (v ? 1.2 : 1), h = l * (v ? 886 / 1240 : im.height / im.width);
    x.globalAlpha = a; x.drawImage(im, (L - l) / 2, (H - h) / 2, l, h); x.globalAlpha = 1;
  }

  // ---------- 1. avalanche de fenêtres ----------
  function dialogue(titre, texte, boutons, ic, p) {
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 300 * p; c.height = 116 * p; x.scale(p, p);
    const r = (a, b, l, h, k) => { x.fillStyle = k; x.fillRect(a, b, l, h); };
    const relief = (a, b, l, h) => { r(a, b, l, h, '#000'); r(a, b, l - 1, h - 1, '#fff'); r(a + 1, b + 1, l - 2, h - 2, '#808080'); r(a + 1, b + 1, l - 3, h - 3, '#c0c0c0'); };
    relief(0, 0, 300, 116); r(3, 3, 294, 18, '#000080'); x.fillStyle = '#fff'; x.font = '700 11px "DHM Sans 95"'; x.textBaseline = 'middle'; x.fillText(titre, 7, 12.5);
    relief(279, 5, 16, 14); x.fillStyle = '#000'; for (let i = 0; i < 7; i++) { x.fillRect(283 + i, 8 + i, 2, 1); x.fillRect(289 - i, 8 + i, 2, 1); }
    x.imageSmoothingEnabled = false; if (ic) x.drawImage(ic, 14, 32, 32, 32 * ic.height / ic.width); x.fillStyle = '#000'; x.font = '11px "DHM Sans 95"'; x.fillText(texte, 57, 49);
    const l = boutons.length * 81 - 6; boutons.forEach((b, i) => { const a = (300 - l) / 2 + i * 81; if (!i) r(a - 1, 82, 77, 25, '#000'); relief(a, 83, 75, 23); x.fillStyle = '#000'; x.textAlign = 'center'; x.fillText(b, a + 37, 95); x.textAlign = 'left'; });
    return c;
  }
  async function fenetres(x, W, H, auMilieu) {
    const p = Math.max(1, Math.round(Math.max(H / 540, 1.4))), ic = await Promise.all(['pc', 'affichage', 'globe', 'trash', 'tapes', 'docs'].map(n => image(`assets/icones/${n}.png`)));
    const D = [[L('Erreur', 'Error'), L('Trop de style pour un seul écran.', 'Too much style for one screen.'), ['OK']], [L('Fonds d\'écran', 'Wallpapers'), L('Voulez-vous vraiment changer de fond ?', 'Do you really want a new wallpaper?'), L(['Oui', 'Non'], ['Yes', 'No'])],
      ['recruteur.sys', L('Le recruteur a pris le contrôle.', 'The recruiter is in control.'), ['OK', L('Annuler', 'Cancel')]], [L('Avertissement', 'Warning'), L('Ce bug est une fonctionnalité.', 'This bug is a feature.'), [L('D\'accord', 'Fine')]],
      ['match.sys', L('30 joueurs pour 20 places.', '30 players for 20 spots.'), [L('Réessayer', 'Retry'), L('Ignorer', 'Ignore')]], [L('Copie en cours...', 'Copying...'), 'code, foot, café', [L('Annuler', 'Cancel')]]].map((d, i) => dialogue(...d, ic[i], p));
    const l = D[0].width, h = D[0].height, ev = [], G = Math.ceil(W / 32), K = Math.ceil(H / 32), couvert = new Uint8Array(G * K);
    const marquer = (a, b) => { for (let j = Math.max(0, Math.ceil(b / 32)); j < Math.min(K, Math.floor((b + h) / 32)); j++) for (let i = Math.max(0, Math.ceil(a / 32)); i < Math.min(G, Math.floor((a + l) / 32)); i++) couvert[j * G + i] = 1; };
    const piles = Math.round(6 + W / 260);
    for (let j = 0; j < piles; j++) { const a = hasard(-.12, .85) * W, b = (j % 4 / 4 - .1 + Math.random() * .12) * H, n = hasard(7, 12) | 0, dx = (j % 3 ? 13 : -13) * p; for (let i = 0; i < n; i++) ev.push([1 + j * 34 / piles + i * 1.15, a + i * dx, b + i * 12 * p, (j + (i >> 2)) % 6]); }
    ev.forEach(e => marquer(e[1], e[2]));
    for (let t = 38, q; (q = [...couvert.keys()].filter(k => !couvert[k])).length; t += .3) { const k = pioche(q), a = (k % G) * 32 + 16 - l / 2 + hasard(-20, 20), b = (k / G | 0) * 32 + 16 - h / 2 + hasard(-14, 14); ev.push([Math.min(t, 47), a, b, Math.random() * 6 | 0]); marquer(a, b); couvert[k] = 1; }
    ev.sort((a, b) => a[0] - b[0]);
    const fixe = document.createElement('canvas'); fixe.width = W; fixe.height = H; const y = fixe.getContext('2d'); let mis = 0;
    ev.forEach(e => { e.r = Math.random() * 17; e.vx = hasard(-5, 5); e.vy = hasard(-16, -4); });
    await filmer(96, 51, f => {
      x.clearRect(0, 0, W, H);
      if (f <= 54) { while (mis < ev.length && (ev[mis][0] <= f || f >= 51)) { const e = ev[mis++]; y.drawImage(D[e[3]], e[1] | 0, e[2] | 0); if (mis % 7 === 0) Son.jouer('clic'); } if (f >= 50.9) { y.globalCompositeOperation = 'destination-over'; y.fillStyle = '#008080'; y.fillRect(0, 0, W, H); } x.drawImage(fixe, 0, 0); }
      else for (const e of ev) { const a = Math.max(0, f - 55 - e.r), Y = e[2] + e.vy * a + 1.5 * a * a * H / 1080; if (Y < H) x.drawImage(D[e[3]], e[1] + e.vx * a, Y); }
      if (f >= 30) { const t = f - 30, s = f < 70 ? (t < 9 ? 1 + 1.6 * Math.pow(1 - t / 9, 3) : 1 + .035 * Math.exp(-(t - 9) / 5) * Math.cos((t - 9) * .9)) : 1 + Math.pow((f - 70) / 20, 3) * 4.2; logo(x, W, H, s, Math.min(t / 4, 1) * (1 - doux(76, 90, f)), 0, f > 60); }
    }, auMilieu);
  }

  // ---------- 2. vague de chrome liquide ----------
  let gl = null;
  async function chrome(x, L, H, auMilieu) {
    if (!gl) {
      const c = document.createElement('canvas'), g = c.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true }), im = g && await image('assets/wallpapers/chrome-liquide.jpg'); if (!im) return fenetres(x, L, H, auMilieu);
      const pr = g.createProgram(), aj = (t, s) => { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); g.attachShader(pr, h); };
      aj(g.VERTEX_SHADER, 'attribute vec2 a; varying vec2 v; void main() { v = vec2(a.x, -a.y) * .5 + .5; gl_Position = vec4(a, 0., 1.); }');
      aj(g.FRAGMENT_SHADER, `precision highp float; varying vec2 v; uniform sampler2D im; uniform float a, b, t, r;
        float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
        float champ(vec2 p) { vec2 q = p * vec2(r, 1.); return (p.x * .8 + (1. - p.y) * .6) / 1.4 + .34 * (n(q * 3.1 + 4.) - .5) + .15 * (n(q * 8. - 2.) - .5); }
        float haut(vec2 p) { float f = champ(p); return min((a - f) / .06, (f - b) / .06); }
        float dome(float x) { x = clamp(x, 0., 1.); return sqrt(max(0., 1. - (1. - x) * (1. - x))); }
        void main() { float e = .0035, H = haut(v); if (H <= 0.) { gl_FragColor = vec4(0.); return; }
          vec2 N = vec2(dome(haut(v + vec2(e / r, 0.))) - dome(haut(v - vec2(e / r, 0.))), dome(haut(v + vec2(0., e))) - dome(haut(v - vec2(0., e)))) * 9.;
          vec3 k = normalize(vec3(-N, 1.)); float s = clamp((k.y * -.62 + k.x * -.35) * .5 + .5, 0., 1.), bord = clamp(1. - pow(dome(H), 6.), 0., 1.);
          vec2 u = v * vec2(r, 1.) * .56 + vec2(.05 + t * .09 + .013 * sin(v.y * 7. + t * 3.1), .16 - t * .08 + .013 * sin(v.x * 9. - t * 2.6)) + k.xy * .05;
          vec3 c = texture2D(im, abs(mod(u, 2.) - 1.)).rgb * 1.25 + .04;
          vec3 m = s < .42 ? mix(vec3(.08, .03, .14), vec3(.55, .4, 1.), s / .42) : s < .55 ? mix(vec3(.55, .4, 1.), vec3(1.), (s - .42) / .13) : mix(vec3(1.), vec3(.45, .2, .75), clamp((s - .55) / .35, 0., 1.));
          float al = clamp(H * 14., 0., 1.); gl_FragColor = vec4(mix(c, m, bord * .92) * al, al); }`);
      g.linkProgram(pr); g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
      const p = g.getAttribLocation(pr, 'a'); g.enableVertexAttribArray(p); g.vertexAttribPointer(p, 2, g.FLOAT, false, 0, 0);
      g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, im); for (const [k, q] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, q);
      gl = { c, g, u: n => g.getUniformLocation(pr, n) };
    }
    const { c, g, u } = gl, k = Math.min(1, 1100 / Math.max(L, H)); c.width = L * k; c.height = H * k; g.viewport(0, 0, c.width, c.height); g.uniform1f(u('r'), L / H); Son.jouer('glisse');
    await filmer(108, 54, f => {
      g.uniform1f(u('a'), -.24 + 1.62 * doux(0, 47, f)); g.uniform1f(u('b'), -.24 + 1.62 * doux(60, 105, f)); g.uniform1f(u('t'), f / 60); g.drawArrays(g.TRIANGLES, 0, 3);
      x.clearRect(0, 0, L, H); x.drawImage(c, 0, 0, L, H);
      if (f >= 90) window.LOGO3D?.finPhoto(); else if (f > 8) { const t = (f - 8) / 82; logo(x, L, H, rebond(Math.min(1, (f - 8) / 26), 1.4) * (1 + 2.2 * Math.pow(Math.max(0, (f - 74) / 16), 2)), Math.min(1, (f - 8) / 8) * (1 - doux(78, 90, f)), t * t * (3 - 2 * t) * Math.PI * 2); }
    }, auMilieu);
  }

  // ---------- 3. plongée dans l'objectif du caméscope ----------
  function iris(x, L, H, R, ouv, rot) {
    const N = 9, v = []; for (let k = 0; k < N; k++) v.push([ouv * Math.cos(rot + 2 * Math.PI * k / N), ouv * Math.sin(rot + 2 * Math.PI * k / N)]);
    x.save(); x.translate(L / 2, H / 2); x.beginPath(); x.arc(0, 0, R, 0, 7); x.clip();
    x.beginPath(); x.rect(-L, -H, 2 * L, 2 * H); if (ouv > 0) { v.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.closePath(); } x.fillStyle = '#17181d'; x.fill('evenodd');
    const G = Math.hypot(L, H);
    for (let k = 0; k < N; k++) {
      const a1 = rot + 2 * Math.PI * (k + .5) / N + Math.PI / 2, a2 = a1 + 2 * Math.PI / N, p1 = v[(k + 1) % N], p2 = v[(k + 2) % N], d1 = [Math.cos(a1), Math.sin(a1)], d2 = [Math.cos(a2), Math.sin(a2)];
      x.beginPath(); x.moveTo(...p1); x.lineTo(p1[0] + d1[0] * G, p1[1] + d1[1] * G); x.lineTo(p2[0] + d2[0] * G, p2[1] + d2[1] * G); x.lineTo(...p2); x.closePath();
      const l = .5 + .5 * Math.cos(rot + 2 * Math.PI * (k + 1.6) / N + 2.2), b = 26 + 43 * l, m = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2], g = x.createLinearGradient(m[0], m[1], m[0] + d2[1] * G * .28, m[1] - d2[0] * G * .28), c = q => `rgb(${q | 0},${q * 1.03 | 0},${q * 1.14 | 0})`;
      g.addColorStop(0, c(b * 2.1)); g.addColorStop(.05, c(b * 1.25)); g.addColorStop(.55, c(b * .75)); g.addColorStop(1, c(b * .45)); x.fillStyle = g; x.fill(); x.strokeStyle = '#0008'; x.lineWidth = 2; x.stroke();
    }
    x.restore();
  }
  async function camera(x, L, H, auMilieu) {
    const cam = await image('assets/appareils/camescope-sony.webp'); if (!cam) return fenetres(x, L, H, auMilieu);
    const LX = cam.width * 165 / 1300, LY = cam.height * 395 / 709, u = Math.min(L, H * 1.3) / 900; Son.jouer('glisse'); let clic = false;
    await filmer(94, 48, f => {
      x.clearRect(0, 0, L, H);
      if (f < 46) {
        const a = rebond(f / 17, 1.3), z = doux(15, 45, f), s = .8 * u * Math.exp(z * z * 3), px = (1 - a) * L * .8 - (1 - z) * 260 * u + L / 2, py = (1 - a) * H * .8 + (1 - z) * 30 * u + H / 2, r = ((1 - a) * -26 - (1 - z) * 5 + z * 14) * Math.PI / 180;
        x.save(); x.translate(px, py); x.rotate(r); x.scale(s, s); x.drawImage(cam, -LX, -LY); x.restore();
        const k = doux(20, 38, f); if (k > 0) { x.save(); x.globalAlpha = k; x.translate(px - L / 2, py - H / 2); const R = 90 * s; iris(x, L, H, R, Math.max(0, R * .55 * (1 - doux(20, 40, f))), .3 + f * .03); x.restore(); }
      } else {
        if (!clic) { clic = true; Son.jouer('photo'); }
        const t = borne((f - 49) / 42, 0, 1), e = t * t * (3 - 2 * t); iris(x, L, H, 9999, Math.hypot(L, H) * .72 * Math.pow(e, 1.5), .3 + f * .03 + e * 1.5);
        const fl = Math.max(0, 1 - Math.abs(f - 48) / 6) * .55; if (fl) { const g = x.createRadialGradient(L / 2, H / 2, 0, L / 2, H / 2, L * .4); g.addColorStop(0, `rgba(255,255,255,${fl})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, L, H); }
      }
    }, auMilieu);
  }

  const TOUTES = { fenetres, chrome, camera };
  async function jouer(nom, auMilieu) {
    if (CALME.matches || document.hidden || occupe) return auMilieu?.();
    occupe = true; logoPlat = logoPlat || await image('assets/chrome/logo-plat.webp');
    const c = creer('<canvas id="transition" class="plein"></canvas>'), k = Math.min(1.5, devicePixelRatio || 1, 1900 / Math.max(innerWidth, innerHeight)); c.width = innerWidth * k | 0; c.height = innerHeight * k | 0; document.body.append(c);
    let fait = false; const milieu = async () => { if (!fait) { fait = true; await auMilieu?.(); } };
    try { await TOUTES[nom](c.getContext('2d'), c.width, c.height, milieu); } catch (e) { console.warn(e); }
    await milieu(); c.remove(); window.LOGO3D?.finPhoto(); occupe = false;
  }
  return { jouer, noms: Object.keys(TOUTES), iris };
})();
