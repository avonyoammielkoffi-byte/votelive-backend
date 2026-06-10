# VoteLive — Backend API

## Stack
- Node.js + Express
- Supabase (base de données PostgreSQL gratuite)
- Déploiement sur Render (gratuit)

---

## 1. Créer ton projet Supabase

1. Va sur https://supabase.com et crée un compte gratuit
2. Crée un nouveau projet
3. Dans l'éditeur SQL (menu gauche > SQL Editor), colle et exécute le contenu de `schema.sql`
4. Récupère tes clés dans Settings > API :
   - `Project URL` → SUPABASE_URL
   - `service_role` (secret) → SUPABASE_SERVICE_KEY

---

## 2. Créer ton compte admin dans Supabase

Dans l'éditeur SQL de Supabase, exécute ceci (remplace le hash par le tien) :

```sql
-- D'abord génère un hash bcrypt de ton mot de passe sur : https://bcrypt-generator.com
INSERT INTO admins (email, password_hash)
VALUES ('ton@email.com', '$2a$10$HASH_GENERE_ICI');
```

---

## 3. Lancer en local

```bash
# Installer les dépendances
npm install

# Copier le fichier .env
cp .env.example .env
# Puis remplir les valeurs dans .env

# Démarrer le serveur
npm run dev
```

---

## 4. Déployer sur Render (gratuit)

1. Va sur https://render.com, crée un compte
2. New > Web Service > connecte ton GitHub
3. Push ce dossier sur GitHub d'abord :
   ```bash
   git init
   git add .
   git commit -m "initial commit"
   git remote add origin https://github.com/TON_USER/votelive-backend.git
   git push -u origin main
   ```
4. Dans Render : sélectionne le repo, Build Command = `npm install`, Start Command = `npm start`
5. Ajoute les variables d'environnement (les mêmes que dans .env)
6. Deploy !

---

## Routes API disponibles

### Public
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | /api/events | Liste des événements actifs |
| GET | /api/events/:id | Détail d'un événement |
| GET | /api/events/:eventId/candidates | Candidats (sans votes) |
| GET | /api/events/:eventId/results | Résultats (si publiés) |
| POST | /api/votes | Enregistrer un vote |

### Code secret (header x-secret-code)
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | /api/events/:eventId/candidates/live | Votes en temps réel |

### Admin (header Authorization: Bearer TOKEN)
| Méthode | Route | Description |
|---------|-------|-------------|
| POST | /api/auth/login | Connexion admin |
| POST | /api/admin/events | Créer un événement |
| PUT | /api/admin/events/:id | Modifier un événement |
| DELETE | /api/admin/events/:id | Supprimer un événement |
| POST | /api/admin/events/:id/publish | Publier les résultats |
| POST | /api/admin/candidates | Ajouter un candidat |
| PUT | /api/admin/candidates/:id | Modifier un candidat |
| DELETE | /api/admin/candidates/:id | Supprimer un candidat |
| GET | /api/admin/events/:eventId/votes | Tous les votes |
| GET | /api/admin/events/:eventId/stats | Statistiques |
