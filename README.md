# Autumn Magazine

Magazine éditorial en français, construit avec Next.js et TypeScript. Les pages publiques affichent les articles publiés depuis Supabase. Le studio `/studio` permet aux administrateurs de gérer les articles, les visuels fixes du site, la galerie, d’importer des médias et de changer leur mot de passe.

## Configuration Supabase

1. Crée un projet Supabase et copie `.env.example` vers `.env.local`.
2. Dans **Project Settings → API Keys** (ou **API**), récupère le Project URL et la clé `publishable` ou `anon`. Renseigne-les dans `.env.local` comme `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (ou `NEXT_PUBLIC_SUPABASE_ANON_KEY`), puis règle `NEXT_PUBLIC_SITE_URL=http://localhost:3000`. Ne partage pas et n’utilise jamais la clé `service_role` dans l’application.
3. Dans **Authentication → Users**, crée le compte `happylifecd27@gmail.com` avec un mot de passe initial fort d’au moins 12 caractères. Désactive l’inscription publique dans les réglages Auth. Ne mets aucun mot de passe dans le SQL, le dépôt ou une conversation.
4. Dans **SQL Editor**, exécute `supabase/setup.sql`. Il vérifie d’abord que le compte existe. Ensuite il crée ou met à jour les tables Autumn, recrée les règles RLS, configure le bucket public, importe les quatre articles de démonstration, puis attribue le rôle admin à ce compte. Les autres comptes Auth et les données ne faisant pas partie d’Autumn sont conservés. Les images déjà présentes dans le bucket sont conservées aussi, car Supabase interdit leur suppression directe par SQL. Pour un projet déjà installé, tu peux aussi appliquer uniquement `supabase/migrations/20261207151800_site_images.sql` afin d’ajouter la gestion des visuels fixes.

   Le script est transactionnel : en cas d’erreur, les changements sont annulés. Il peut être réexécuté pour réinitialiser les articles et le rôle admin. Pour supprimer d’anciennes images, utilise **Storage → autumn-media** dans le tableau de bord Supabase. Vérifie le rôle admin avec :

   ```sql
   select u.email
   from public.admin_users a
   join auth.users u on u.id = a.user_id;
   ```

Le compte indiqué dans `admin_users` est administrateur jusqu’à ce que sa ligne soit retirée dans Supabase. L’utilisateur peut modifier son mot de passe dans **Le studio → Changer le mot de passe** ; le mot de passe actuel est vérifié et le nouveau doit contenir au moins 12 caractères. Configure aussi les URL de redirection et le fournisseur e-mail dans Supabase Auth si tu actives les fonctions de récupération de compte.

## Démarrer en local

Installe Node.js 20.9 ou plus récent, configure Supabase comme indiqué ci-dessus, puis lance :

```bash
npm install
npm run dev
```

Le magazine est disponible sur `http://localhost:3000` et l’administration sur `http://localhost:3000/studio`.

## Rédaction et stockage

Dans **Le studio**, crée ou modifie un article, ajoute une image JPG, PNG, WebP ou GIF (5 Mo maximum), choisis sa rubrique et son statut. Les couvertures d’articles se modifient dans leur article, les médias de la galerie dans la section galerie, et chaque visuel fixe (logos, accueil, À propos) possède son propre emplacement clairement indiqué dans **Modifier les images du site**. Les images importées et les réglages des visuels sont stockés dans Supabase, et non dans le système de fichiers de l’hébergement.

Les quatre articles livrés sont des exemples de maquette : remplace-les par tes propres contenus avant la mise en ligne. Les images de démonstration sont servies par Unsplash ; vérifie les droits et remplace-les par tes propres visuels avant publication. Le champ alternatif de chaque image est prévu pour l’accessibilité et le référencement.

Les formulaires Contact et newsletter ouvrent l’application e-mail du visiteur. Ils ne stockent ni ne traitent les messages ou les adresses dans Supabase.

## Déploiement et sécurité

Configure `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (ou `NEXT_PUBLIC_SUPABASE_ANON_KEY`) et `NEXT_PUBLIC_SITE_URL` dans les variables d’environnement de l’hébergeur. La clé publique anon/publishable est protégée par les politiques RLS ; ne configure jamais la clé `service_role` dans le code client ou les variables `NEXT_PUBLIC_*`. Active HTTPS en production.

La commande `npm run build` utilise Webpack pour rester compatible avec les hébergeurs Linux qui ne peuvent pas charger le binaire natif Turbopack/SWC. Si l’hébergeur échoue encore sur une version GLIBC manquante, son système Linux doit être mis à niveau ; ce réglage ne peut pas être corrigé depuis le code du site.
