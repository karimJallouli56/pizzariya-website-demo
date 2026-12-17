# Pizzariya — démo de commande

Une mini-démo responsive de commande de pizzas, pensée pour présenter une expérience concrète sur mobile et ordinateur. Les six pizzas, leurs prix en TND et leurs suppléments sont regroupés dans [`src/catalog.js`](src/catalog.js) pour être remplacés facilement.

Le panier, ses variantes et ses quantités sont enregistrés dans le navigateur avec `localStorage`. La livraison et la confirmation sont fictives : aucun paiement ni aucune donnée personnelle ne sont demandés. Les photos ont été générées spécialement pour cette démo et sont optimisées en WebP dans `public/images/`.

## Lancer en local

Prérequis : Node.js 22 ou plus récent.

```bash
npm install
npm run dev
```

Vite affiche l’adresse locale, généralement `http://localhost:5173/`.

Pour vérifier la version de production en local :

```bash
npm run build
npm run preview
```

## Publier sur GitHub Pages

Le workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) construit et publie le site à chaque envoi sur la branche `main`. La configuration Vite détecte automatiquement le nom du dépôt pour construire les bons chemins d’images et de fichiers.

1. Créez un dépôt GitHub vide, sans générer de README ni de licence.
2. Depuis ce dossier, initialisez Git et créez le premier commit :

   ```bash
   git init -b main
   git add .
   git commit -m "Préparer la démo Pizzariya"
   ```

3. Reliez le dépôt local au vôtre et envoyez la branche :

   ```bash
   git remote add origin https://github.com/<utilisateur>/<nom-du-depot>.git
   git push -u origin main
   ```

   Remplacez `<utilisateur>` et `<nom-du-depot>` par vos valeurs GitHub.

4. Dans GitHub, ouvrez **Settings → Pages → Build and deployment**, puis choisissez **GitHub Actions** comme source.
5. Ouvrez l’onglet **Actions** et attendez la réussite de « Déployer sur GitHub Pages ».

L’adresse publique sera : `https://<utilisateur>.github.io/<nom-du-depot>/`. Les envois suivants sur `main` publieront automatiquement la nouvelle version.
