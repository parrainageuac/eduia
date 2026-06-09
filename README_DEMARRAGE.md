# EduIA — Tuteur Intelligent Camerounais

Application de tutorat intelligent basée sur GPT-4o-mini, adaptée au programme officiel MINESEC Cameroun.

## Architecture

```
eduia_final/
├── backend/
│   ├── app/
│   │   ├── api/          # Routes HTTP (chat, exercices, quiz, progression)
│   │   ├── core/         # Config, sécurité JWT, bcrypt
│   │   ├── models/       # Modèles base de données (SQLAlchemy)
│   │   ├── services/     # Logique IA (tutor, RAG, adaptatif)
│   │   └── schemas/      # Validation des données (Pydantic)
│   ├── knowledge_base/   # ← FICHIERS .md DU PROGRAMME CAMEROUNAIS
│   │   ├── programmes/
│   │   │   ├── MATHEMATIQUES.md       # Programme maths primaire→université
│   │   │   ├── SCIENCES.md            # Physique, Chimie, SVT
│   │   │   ├── LANGUES.md             # Français, Anglais, GCE
│   │   │   └── HISTOIRE_GEO_INFO.md   # Histoire, Géo, Informatique
│   │   ├── examens/
│   │   │   └── SUJETS_BEPC_BAC.md     # Sujets types + corrigés
│   │   └── regles/
│   │       └── REGLES_TUTEUR.md       # Comportement et règles du tuteur
│   └── requirements.txt
├── frontend/             # React + TypeScript (interface utilisateur)
├── scripts/seed_db.py    # Peuplement initial de la base
├── docker-compose.yml    # PostgreSQL + Redis + ChromaDB
└── .env                  # Variables d'environnement (clé API)
```

## Comment fonctionne le système de fichiers .md

Le tuteur EduIA suit la recommandation du professeur :
**les règles et connaissances sont dans des fichiers .md** que le système lit à chaque question.

Quand un élève pose une question, le service RAG (`rag_service.py`) :
1. Identifie la matière et le niveau
2. Charge les fichiers `.md` correspondants depuis `knowledge_base/`
3. Extrait les sections pertinentes par rapport à la question
4. Injecte ces ressources dans le prompt système envoyé à GPT-4o-mini

Ainsi, l'IA répond en se référant **au programme officiel camerounais**.

## Démarrage Rapide

### Prérequis
- Docker Desktop (baleine dans la barre des tâches)
- Python 3.12 avec `python` dans le PATH
- Node.js LTS

### Étape 1 — Base de données
```bash
docker-compose up -d db redis chromadb
```

### Étape 2 — Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
# ou : source venv/bin/activate  # Mac/Linux
pip install -r requirements.txt
copy ..\.env .env              # Windows
# ou : cp ../.env .env           # Mac/Linux
python ../scripts/seed_db.py
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Étape 3 — Frontend
```bash
cd frontend
npm install
echo VITE_API_URL=http://localhost:8000/api > .env
npm run dev
```

### Étape 4 — Utiliser l'application
Ouvrir **http://localhost:5173** → Cliquer "Connexion directe ✓"

## Compte démo
- Email : `demo@eduia.app`
- Mot de passe : `Demo1234!`

## Ajouter du contenu pédagogique

Pour enrichir la base de connaissances, il suffit de modifier les fichiers `.md` dans `knowledge_base/` — aucune modification du code nécessaire. Par exemple, ajouter un nouveau sujet de BAC dans `examens/SUJETS_BEPC_BAC.md`.

## Technologies utilisées
- **Backend** : FastAPI, SQLAlchemy, PostgreSQL, Redis
- **IA** : OpenAI GPT-4o-mini, RAG sur fichiers .md
- **Frontend** : React, TypeScript, Vite
- **Algorithmes pédagogiques** : BKT (Bayesian Knowledge Tracing), ZPD (Vygotsky), Courbe d'Ebbinghaus
