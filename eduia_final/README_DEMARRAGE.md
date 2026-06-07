# EduIA — Guide de démarrage rapide

## Clé API configurée : OpenAI GPT-4o-mini ✅

## DÉMARRAGE EN 3 ÉTAPES

### Étape 1 : Lancer la base de données
```
docker-compose up -d db redis chromadb
```

### Étape 2 : Lancer le backend
```
cd backend
python -m venv venv
source venv/bin/activate        # Mac/Linux
venv\Scripts\activate           # Windows
pip install -r requirements.txt
cp ../.env .env
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Étape 3 : Lancer le frontend
```
cd frontend
npm install
echo "VITE_API_URL=http://localhost:8000/api" > .env
npm run dev
```

## Accès
- Application : http://localhost:5173
- API Docs    : http://localhost:8000/docs

## Compte démo
Email    : demo@eduia.app
Password : Demo1234!
