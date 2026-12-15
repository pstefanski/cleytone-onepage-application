# Cleytone — site one page

Site vitrine statique du groupe : biographie, dernières sorties Spotify, dernières vidéos YouTube, derniers posts Instagram et Facebook.

- **Next.js** (App Router) en export statique : `npm run build` produit un dossier `out/` hébergeable n'importe où (GitHub Pages, Netlify, OVH, etc.).
- **Tailwind CSS v4** pour le style (couleurs et polices dans `src/app/globals.css`).
- Le contenu des réseaux est récupéré **au moment du build** par `scripts/fetch-content.mjs`, puis figé dans la page. Le workflow GitHub relance le build chaque jour pour rester à jour.

## Démarrer

```bash
npm install
cp .env.example .env.local   # puis remplir ce dont vous disposez
npm run fetch-content        # récupère posts / vidéos / sorties
npm run dev                  # http://localhost:3000
```

`npm run build` puis `npm run preview` pour tester la version statique finale.

## Modifier le contenu

Tout le texte éditable est dans **`src/config/site.json`** : nom, accroche, biographie, membres, liens, identifiants YouTube et Spotify. Les photos (issues du shooting Résidence 2024) sont dans `public/images/` : fond du hero (`heroImage`), photo de la bio (`bioImage`), portraits des membres (`members[].photo`) et fonds de sections (`backgrounds`). Pour en changer, déposez une image dans `public/images/` et modifiez le chemin dans `site.json`. Le logo est `public/logo.svg`.

## Brancher chaque source

Chaque source est indépendante. Si une clé manque ou qu'une API répond mal, la section affiche simplement un lien vers le réseau et le build continue.

### YouTube — aucune clé

Renseignez `youtube.channelId` (commence par `UC…`) dans `site.json`. Il apparaît dans YouTube Studio → Paramètres → Chaîne → Paramètres avancés, ou dans l'URL `youtube.com/channel/UC…`. Le site lit le flux RSS public de la chaîne (15 dernières vidéos max).

### Spotify — clé facultative

- **Sans API** : listez vos sorties à la main dans `site.json`, par exemple `"releases": [{ "id": "4aawyAB9vmqN3uQ7FjRGTy" }]` (l'identifiant est dans le lien « Partager → Copier le lien de l'album »). Chaque sortie s'affiche avec le lecteur Spotify intégré. Renseignez aussi `spotify.artistId` (dans le lien de votre profil artiste) pour afficher le lecteur artiste.
- **Avec API** (liste automatique) : créez une app sur https://developer.spotify.com/dashboard et mettez `SPOTIFY_CLIENT_ID` / `SPOTIFY_CLIENT_SECRET` dans `.env.local`. Depuis février 2026, le mode développement de Spotify exige que le propriétaire de l'app ait un compte Premium et limite certains endpoints : si l'appel est refusé, le site se rabat automatiquement sur la liste manuelle.

### Instagram — compte professionnel requis

L'API ne fonctionne qu'avec un compte **Créateur** ou **Entreprise** (gratuit à activer dans l'appli Instagram).

1. Créez une app sur https://developers.facebook.com/apps, ajoutez le produit **Instagram** → « API setup with Instagram business login ».
2. Ajoutez le compte du groupe et générez un jeton depuis le tableau de bord : il est valable **60 jours**.
3. Mettez-le dans `INSTAGRAM_ACCESS_TOKEN`.

Le script de build prolonge le jeton à chaque exécution ; avec un build quotidien il ne devrait pas expirer. Sinon : `npm run refresh:instagram`.

### Facebook — Page du groupe

1. Dans la même app Meta, ajoutez **Facebook Login for Business** avec la permission `pages_read_engagement`.
2. Avec l'[Explorateur de l'API Graph](https://developers.facebook.com/tools/explorer/), obtenez un jeton utilisateur, échangez-le contre un jeton longue durée, puis appelez `GET /me/accounts` : le `access_token` renvoyé pour votre Page (jeton de page issu d'un jeton longue durée) n'expire pas.
3. Renseignez `FACEBOOK_PAGE_ID` et `FACEBOOK_PAGE_ACCESS_TOKEN`.

## Mettre en ligne (GitHub Pages)

1. Poussez le projet sur GitHub (branche `main`).
2. *Settings → Pages → Source : GitHub Actions*.
3. *Settings → Secrets and variables → Actions* : ajoutez les variables de `.env.example` dont vous disposez.

Déplacez d'abord `deploy/deploy.yml` dans `.github/workflows/deploy.yml`. Ce workflow publie le site à chaque push et tous les matins. Pour un autre hébergeur, il suffit de lancer `npm run build` et de servir le dossier `out/`.
