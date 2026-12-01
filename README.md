# Autumn Magazine

Magazine éditorial en français, construit avec Next.js et TypeScript. Les pages publiques sont rendues côté serveur et chaque article publié possède son URL, ses métadonnées de partage et une entrée dans le sitemap.

Le site comprend également les pages `/galerie`, `/about` (À propos) et `/contact`. Sur mobile, le menu de navigation se replie derrière un bouton déroulant. Les formulaires Contact et newsletter préparent un e-mail dans l’application du visiteur ; les messages et adresses ne sont pas stockés ni traités par le serveur.

## Démarrer en local

1. Installer Node.js 20.9 ou plus récent.
2. Copier `.env.example` vers `.env.local`.
3. Renseigner une adresse e-mail, un mot de passe unique d’au moins 12 caractères et l’adresse du site. Générer une clé de session avec :

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
   ```

4. Lancer le site :

   ```bash
   npm install
   npm run dev
   ```

Le magazine est disponible sur `http://localhost:3000` et l’administration sur `http://localhost:3000/studio`.

## Rédaction

Dans **Le studio**, crée ou modifie un article, ajoute une image JPG, PNG, WebP ou GIF (5 Mo maximum), choisis sa rubrique et son statut. Les articles non publiés restent des brouillons ; les textes utilisent des paragraphes séparés par une ligne vide. La page d’accueil, les pages d’articles et le sitemap se mettent à jour sans redéploiement.

Les quatre articles livrés dans `data/posts.json` sont des exemples de maquette : remplace-les par tes propres contenus avant la mise en ligne.

## Déploiement et sécurité

Cette première version stocke les articles dans `data/posts.json` et les images importées dans `data/uploads/`. Elle nécessite un hébergement Node.js avec un disque persistant et accessible en écriture. **Ne la déploie pas telle quelle sur un hébergement serverless** : les fichiers locaux peuvent y disparaître ou ne pas être partagés entre instances. Pour ce type d’hébergement, il faudra remplacer le stockage local par une base de données et un service d’images persistants.

Configure `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SESSION_SECRET` et `NEXT_PUBLIC_SITE_URL` dans les variables d’environnement de l’hébergeur. N’ajoute jamais `.env.local` au dépôt. L’administration utilise un cookie HTTP-only signé, une expiration de session, une vérification d’origine pour les mutations et un contrôle de tentatives de connexion. En production, active HTTPS.

Les images de démonstration sont servies par Unsplash ; vérifie les droits et remplace-les par tes propres visuels avant publication. Le champ alternatif de chaque image est prévu pour l’accessibilité et le référencement.
