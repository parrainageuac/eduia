"""Service RAG — Récupération de documents pédagogiques."""
from typing import Optional
from app.core.config import settings

SAMPLE_DOCUMENTS = {
    "mathematiques": [
        {"id": "math_001", "content": "Équations du second degré ax²+bx+c=0.\nLe discriminant Δ = b²-4ac détermine le nombre de solutions.\nSi Δ > 0 : deux solutions x = (-b ± √Δ) / 2a.\nSi Δ = 0 : une solution double x = -b/2a.\nSi Δ < 0 : pas de solution réelle.", "metadata": {"subject": "mathematiques", "topic": "equations"}},
        {"id": "math_002", "content": "Dérivées — Règles fondamentales.\n(xⁿ)' = nxⁿ⁻¹ | (sin x)' = cos x | (cos x)' = -sin x\n(eˣ)' = eˣ | (ln x)' = 1/x | (uv)' = u'v + uv'\nLa dérivée mesure le taux de variation instantané.", "metadata": {"subject": "mathematiques", "topic": "derivees"}},
        {"id": "math_003", "content": "Suites numériques.\nSuite arithmétique : u(n) = u(0) + n×r. Somme : n×(u(0)+u(n))/2.\nSuite géométrique : u(n) = u(0)×qⁿ. Somme : u(0)×(1-qⁿ)/(1-q) si q≠1.", "metadata": {"subject": "mathematiques", "topic": "suites"}},
    ],
    "physique": [
        {"id": "phys_001", "content": "Lois de Newton.\n1ère loi (inertie) : un corps reste au repos si ΣF=0.\n2ème loi : ΣF = ma. F en Newtons, m en kg, a en m/s².\n3ème loi (action-réaction) : FAB = -FBA.", "metadata": {"subject": "physique", "topic": "mecanique"}},
        {"id": "phys_002", "content": "Électricité — Loi d'Ohm et circuits.\nLoi d'Ohm : U = R×I (Volts, Ohms, Ampères).\nRésistances en série : R_eq = R1 + R2.\nEn parallèle : 1/R_eq = 1/R1 + 1/R2.\nPuissance : P = U×I = R×I².", "metadata": {"subject": "physique", "topic": "electricite"}},
    ],
    "biologie": [
        {"id": "bio_001", "content": "La cellule — Structure et fonction.\nCellule procaryote : pas de noyau (bactéries).\nCellule eucaryote : noyau délimité par une membrane.\nOrganites : mitochondries (énergie ATP), ribosomes (protéines), réticulum (transport).", "metadata": {"subject": "biologie", "topic": "cellule"}},
    ],
    "francais": [
        {"id": "fr_001", "content": "Accords du participe passé.\nAvec AVOIR : s'accorde avec le COD placé AVANT le verbe.\nAvec ÊTRE : s'accorde avec le sujet en genre et nombre.\nVerbes pronominaux : accord avec le sujet sauf si COD après.", "metadata": {"subject": "francais", "topic": "grammaire"}},
    ],
    "anglais": [
        {"id": "en_001", "content": "Present Perfect vs Simple Past.\nPresent Perfect (have + V3) : action liée au présent, résultat visible.\nSimple Past : action terminée à un moment précis.\nSignaux : already, yet, just, since, for (PP) vs yesterday, ago, last year (SP).", "metadata": {"subject": "anglais", "topic": "grammaire"}},
    ],
    "histoire": [
        {"id": "hist_001", "content": "Révolution française 1789.\nCauses : crise financière, inégalités sociales, idées des Lumières.\nÉtapes : États Généraux → Assemblée Nationale → prise de la Bastille 14 juillet 1789.\nConséquences : Déclaration des Droits de l'Homme, fin de l'Ancien Régime.", "metadata": {"subject": "histoire", "topic": "revolution"}},
    ],
    "informatique": [
        {"id": "info_001", "content": "Récursivité en programmation.\nUne fonction est récursive si elle s'appelle elle-même.\nStructure : cas de base (arrêt) + appel récursif.\nExemple : factorielle(n) = n × factorielle(n-1), factorielle(0) = 1.\nAttention à la pile d'appels et aux boucles infinies.", "metadata": {"subject": "informatique", "topic": "recursivite"}},
    ],
}


class RAGService:
    def __init__(self):
        self._initialized = False

    async def _ensure_initialized(self):
        self._initialized = True

    async def retrieve(self, query: str, subject: str, level: str, top_k: int = 3) -> Optional[str]:
        await self._ensure_initialized()
        return self._fallback_retrieve(query, subject)

    def _fallback_retrieve(self, query: str, subject: str) -> Optional[str]:
        docs = SAMPLE_DOCUMENTS.get(subject, [])
        query_lower = query.lower()
        scored = []
        for doc in docs:
            words = set(query_lower.split())
            score = sum(1 for w in words if len(w) > 3 and w in doc["content"].lower())
            if score > 0:
                scored.append((score, doc["content"]))
        scored.sort(key=lambda x: x[0], reverse=True)
        if scored:
            return "\n\n".join(f"[Ressource]\n{doc}" for _, doc in scored[:2])
        return None

    async def add_document(self, doc_id, content, subject, level, topic) -> bool:
        return True
