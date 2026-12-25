# Portfolio d'Amine Dahmane

https://dhmprog.github.io : un bureau Windows de cybercafé, dans la même direction artistique que le stream. Site statique, sans framework ni étape de build.

## Où changer quoi

| Fichier | Rôle |
|---|---|
| `index.html` | Tous les textes : bienvenue, projets, compétences, contact |
| `data/experiences.json` | **Tes expériences**, affichées dans la fenêtre « Expérience » |
| `assets/css/bureau.css` | Couleurs, polices, fenêtres. Les réglages rapides sont tout en haut |
| `assets/js/fonds.js` | Les fonds d'écran (liste tout en haut) |
| `assets/js/bureau.js` | Fenêtres, barre des tâches, menu Démarrer, sons, autocollants déjà collés (`DEPART`) |
| `assets/js/projets.js` | Démos : match à 20 places, touches nest-deck, siège d'avion |
| `assets/js/programmes.js` | Paint, Game Boy, iPod, Tamagotchi, télé, appareil photo, autocollants, conversation, écran de veille |
| `assets/js/dos.js` | Commandes de l'invite MS-DOS |
| `assets/js/transitions.js` | Les trois transitions du stream |
| `assets/js/chrome3d.js` | Le logo chromé en 3D (Three.js), qui reflète le fond affiché |
| `assets/js/demarrage.js` | L'écran de démarrage |

### Français et anglais

Le texte anglais est écrit juste à côté du français : `data-en="..."` dans le HTML, `L('français', 'English')` dans le JavaScript.

### Ajouter un fond d'écran

Mets l'image dans `assets/wallpapers`, puis ajoute une ligne en haut de `assets/js/fonds.js` :

```js
{ nom: 'Mon fond', en: 'My wallpaper', image: 'mon-fond.jpg' },
```

Le logo 3D prend ses reflets tout seul. Un visiteur peut aussi ajouter sa propre image depuis la fenêtre « Fonds d'écran » : elle reste dans son navigateur.

### Ajouter une chanson

Dépose le fichier (MP3, M4A, OGG, WAV ou FLAC) dans `assets/musique`. Rien à coder : l'iPod lit le dossier et le nom du fichier devient le titre (`Artiste - Titre.mp3`). Pour choisir l'ordre, commence par un numéro à deux chiffres : `01 - Titre.mp3`. Il n'est pas affiché.

### Ajouter un autocollant

Mets l'image détourée (WebP) dans `assets/stickers`, puis ajoute son nom dans `PLANCHE`, dans `assets/js/programmes.js`.

## Raccourcis

- `1` à `5` : bienvenue, projets, expérience, compétences, contact. `Échap` ferme la fenêtre.
- `:` ouvre l'invite MS-DOS. Tape `aide` pour la liste : `book 30`, `git log`, `cv2 detect`, `fond usma`, `stinger chrome`, `sudo hire amine`...
- ↑ ↑ ↓ ↓ ← → ← → B A
- Liens directs : `#projets`, `#heros`, `#nest`, `#abdian`, `#journal`, `#systeme`, `#contact`. Les anciens (`#p-nest`, `#stack`...) marchent encore.

## Gérer les expériences

`admin.html` n'est pas en ligne (voir `.gitignore`) : elle n'existe que sur ton PC. Lance `npx serve .` dans ce dossier, ouvre `http://localhost:3000/admin.html`, puis ajoute, modifie ou déplace tes expériences. Elle écrit `data/experiences.json`.

Format d'une expérience :

```json
{
  "company": "MTL Héros du Terrain",
  "org": "OBNL montréalais",
  "role": "Développeur",
  "dates": "Mai 2024 - Présent",
  "tags": ["Next.js", "TypeScript"],
  "bullets": ["Une réalisation", "Une autre"],
  "en": { "org": "Montréal non-profit", "role": "Developer", "dates": "May 2024 - Present", "tags": ["Next.js", "TypeScript"], "bullets": ["An achievement", "Another one"] }
}
```

Le bloc `en` est optionnel : un champ absent reprend la version française.

## Tester en local

```bash
npx serve .        # ou : python -m http.server 8000
```

Chaque `git push` sur `main` met le site à jour en une minute environ. L'ancien portfolio (l'éditeur de code) est gardé dans la branche `ancien-portfolio`.

## Crédits

Three.js et qrcode-generator (licence MIT), Libre Franklin (OFL), police d'interface dérivée de 98.css (MIT).
