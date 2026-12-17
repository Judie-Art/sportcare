# SportCare

Application web installable (PWA) de suivi sportif et de rééducation : saisie des séances (prévues ou réalisées, case « séance kiné »), silhouette des muscles travaillés, courbes de progression par exercice, bibliothèque de 90 exercices reliés aux muscles.

L'app est reliée au projet Supabase `sportcare` (adresse et clé publiable dans `src/lib/store.ts`, surchargeables par les variables `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`). Avec `VITE_DEMO=1`, elle tourne en mode démonstration : les données restent dans le navigateur.

## Mise en ligne (une seule fois, environ 20 minutes)

### 1. Supabase (base de données et connexion)

1. Crée un compte gratuit sur https://supabase.com puis « New project ». Choisis la région « Europe (Paris) » ou « Europe (Frankfurt) » et note le mot de passe de base de données dans ton gestionnaire de mots de passe.
2. Dans le menu de gauche, ouvre « SQL Editor », colle tout le contenu du fichier `supabase/schema.sql` de ce dépôt et clique « Run ». Le message attendu est « Success. No rows returned ».
3. Ouvre « Authentication » puis « Sign In / Providers » (ou « Providers » selon la version). Dans « Email », désactive « Allow new users to sign up » : personne d'autre ne pourra créer de compte.
4. Ouvre « Authentication » puis « Users », clique « Add user », puis « Create new user ». Saisis ton e-mail et un mot de passe solide, coche « Auto Confirm User ».
5. Ouvre « Project Settings » puis « API » (ou « Data API »). Note la valeur « Project URL » et la clé publique « anon » (ou « publishable »). Ne copie jamais la clé « service_role » (ou « secret ») dans l'app.

L'app en ligne : https://sportcare-one.vercel.app

### 2. Vercel (hébergement de l'app)

1. Crée un compte gratuit sur https://vercel.com avec « Continue with GitHub ».
2. « Add New… » puis « Project », importe le dépôt `sportcare`. Vercel détecte Vite tout seul.
3. Avant de cliquer « Deploy », ouvre « Environment Variables » et ajoute :
   - `VITE_SUPABASE_URL` : la Project URL
   - `VITE_SUPABASE_ANON_KEY` : la clé anon
4. Clique « Deploy ». Vercel donne une adresse du type `https://sportcare-xxxx.vercel.app`.

### 3. Installation sur iPhone et iPad

Ouvre l'adresse dans **Safari**, touche le bouton Partager, puis « Sur l'écran d'accueil ». Connecte-toi avec l'e-mail et le mot de passe créés à l'étape 1.4.

## Coûts et limites

Les offres gratuites de Supabase et Vercel suffisent (0 €/mois). Un projet Supabase gratuit est mis en pause après 7 jours sans activité ; il se relance depuis le tableau de bord Supabase (« Restore project »), sans perte de données. Pense aussi à télécharger régulièrement une sauvegarde depuis l'onglet « Compte ».

## Développement

```bash
npm install
VITE_DEMO=1 npm run dev      # mode démonstration, sans toucher aux vraies données
```

Structure : `src/data/exercises.ts` (bibliothèque), `src/data/muscles.ts` (zones de la silhouette), `src/components/BodyMap.tsx` (silhouette), `src/lib/store.ts` (accès aux données), `src/pages/` (écrans), `supabase/schema.sql` (tables et règles d'accès).
