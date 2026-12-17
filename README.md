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

## Publier sur GitHub Pages depuis une branche

Le site est construit dans le dossier `docs/`, que GitHub Pages peut servir directement depuis la branche `main`. Les chemins de production sont configurés pour le dépôt `pizzariya-website-demo`.

1. Construisez le site après chaque modification :

   ```bash
   npm run build
   ```

2. Ajoutez et poussez les fichiers générés avec le code :

   ```bash
   git add -A
   git commit -m "Mettre à jour la démo"
   git push origin main
   ```

3. Dans GitHub, ouvrez **Settings → Pages**. Sous **Build and deployment**, sélectionnez **Deploy from a branch**, puis choisissez la branche **main** et le dossier **/docs**, et cliquez sur **Save**.

Le site sera publié à l’adresse `https://karimjallouli56.github.io/pizzariya-website-demo/`. Après chaque changement, relancez `npm run build`, puis committez et poussez aussi le contenu mis à jour de `docs/`.
