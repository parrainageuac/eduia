"""
Service RAG — Lit les fichiers .md de la knowledge_base.
Comme recommandé par le professeur : les règles et connaissances
sont dans des fichiers .md séparés que l'IA consulte à chaque question.
"""
import os
import re
from pathlib import Path
from typing import Optional

# Chemin vers la knowledge_base (relatif au dossier backend/)
KB_PATH = Path(__file__).parent.parent.parent / "knowledge_base"

# Correspondance matière → fichiers .md à charger
SUBJECT_FILES = {
    "mathematiques": ["programmes/MATHEMATIQUES.md", "examens/SUJETS_BEPC_BAC.md"],
    "physique":      ["programmes/SCIENCES.md",       "examens/SUJETS_BEPC_BAC.md"],
    "chimie":        ["programmes/SCIENCES.md",        "examens/SUJETS_BEPC_BAC.md"],
    "biologie":      ["programmes/SCIENCES.md",        "examens/SUJETS_BEPC_BAC.md"],
    "svt":           ["programmes/SCIENCES.md",        "examens/SUJETS_BEPC_BAC.md"],
    "francais":      ["programmes/LANGUES.md",         "examens/SUJETS_BEPC_BAC.md"],
    "anglais":       ["programmes/LANGUES.md",         "examens/SUJETS_BEPC_BAC.md"],
    "histoire":      ["programmes/HISTOIRE_GEO_INFO.md", "examens/SUJETS_BEPC_BAC.md"],
    "geographie":    ["programmes/HISTOIRE_GEO_INFO.md"],
    "informatique":  ["programmes/HISTOIRE_GEO_INFO.md"],
}

# Cache en mémoire pour éviter de relire les fichiers à chaque requête
_file_cache: dict[str, str] = {}


def _load_md_file(relative_path: str) -> str:
    """Charge un fichier .md depuis la knowledge_base (avec cache)."""
    if relative_path in _file_cache:
        return _file_cache[relative_path]
    
    full_path = KB_PATH / relative_path
    if not full_path.exists():
        return ""
    
    content = full_path.read_text(encoding="utf-8")
    _file_cache[relative_path] = content
    return content


def _extract_relevant_sections(md_content: str, query: str, max_chars: int = 2000) -> str:
    """
    Extrait les sections d'un fichier .md pertinentes par rapport à la question.
    Cherche les titres (##) dont les mots-clés matchent la query.
    """
    if not md_content:
        return ""

    query_words = set(re.sub(r'[^\w\s]', '', query.lower()).split())
    # Mots trop courts ou trop communs à ignorer
    stop_words = {'le', 'la', 'les', 'de', 'du', 'des', 'un', 'une', 'et', 'en',
                  'est', 'que', 'qui', 'dans', 'je', 'tu', 'il', 'nous', 'vous',
                  'comment', 'quoi', 'quel', 'quelle', 'pour', 'avec', 'sur', 'par'}
    query_words = {w for w in query_words if len(w) > 3 and w not in stop_words}

    # Découper le fichier en sections par titre ##
    sections = re.split(r'\n(?=#{1,3} )', md_content)
    
    scored_sections = []
    for section in sections:
        section_lower = section.lower()
        score = sum(1 for w in query_words if w in section_lower)
        if score > 0:
            scored_sections.append((score, section.strip()))

    # Trier par pertinence et concaténer jusqu'à max_chars
    scored_sections.sort(key=lambda x: x[0], reverse=True)
    
    result_parts = []
    total_chars = 0
    for _, section in scored_sections:
        if total_chars + len(section) > max_chars:
            break
        result_parts.append(section)
        total_chars += len(section)

    # Si rien de pertinent trouvé, retourner le début du fichier
    if not result_parts and md_content:
        return md_content[:max_chars]

    return "\n\n---\n\n".join(result_parts)


class RAGService:
    """
    Service RAG basé sur des fichiers .md locaux.
    Charge les programmes officiels camerounais et les sujets d'examens,
    et extrait les passages pertinents pour enrichir les réponses du tuteur.
    """

    def __init__(self):
        self._initialized = False
        self._check_knowledge_base()

    def _check_knowledge_base(self):
        """Vérifie que la knowledge_base existe au démarrage."""
        if KB_PATH.exists():
            md_files = list(KB_PATH.rglob("*.md"))
            print(f"[RAG] Knowledge base chargée : {len(md_files)} fichier(s) .md trouvé(s)")
            for f in md_files:
                print(f"  → {f.relative_to(KB_PATH)}")
        else:
            print(f"[RAG] ATTENTION : dossier knowledge_base introuvable à {KB_PATH}")
        self._initialized = True

    async def retrieve(
        self,
        query: str,
        subject: str,
        level: str,
        top_k: int = 3,
    ) -> Optional[str]:
        """
        Récupère les passages pertinents des fichiers .md pour enrichir
        la réponse du tuteur avec le programme officiel camerounais.
        """
        subject_key = subject.lower().strip()
        files_to_search = SUBJECT_FILES.get(subject_key, [])

        # Toujours inclure les règles générales du tuteur
        all_files = ["regles/REGLES_TUTEUR.md"] + files_to_search

        collected_sections = []

        for file_path in all_files:
            content = _load_md_file(file_path)
            if not content:
                continue
            
            # Pour les règles générales, on prend juste le début
            if "REGLES_TUTEUR" in file_path:
                # Extraire la section correspondant au niveau
                level_map = {
                    "primaire": "Primaire",
                    "college": "Collège",
                    "lycee": "Lycée",
                    "universite": "Université",
                }
                level_label = level_map.get(level.lower(), "")
                if level_label:
                    # Chercher la section du niveau dans les règles
                    level_section = _extract_relevant_sections(content, level_label, max_chars=500)
                    if level_section:
                        collected_sections.append(f"**Règles pédagogiques pour le niveau {level_label} :**\n{level_section}")
            else:
                # Pour les fichiers programme/examens : chercher par query + level
                search_query = f"{query} {level} {subject}"
                section = _extract_relevant_sections(content, search_query, max_chars=1500)
                if section:
                    filename = Path(file_path).stem.replace("_", " ").title()
                    collected_sections.append(f"**Source : {filename}**\n{section}")

        if not collected_sections:
            return None

        return "\n\n═══════════════\n\n".join(collected_sections[:top_k])

    async def add_document(self, doc_id, content, subject, level, topic) -> bool:
        """Stub pour compatibilité — les docs sont dans les fichiers .md."""
        return True
