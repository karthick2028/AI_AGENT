"""
Document Analyzer Agent
-----------------------
Reads an uploaded file from disk, extracts structure and content using
rule-based logic only — no LLM is used.

Supported formats : PDF (.pdf), Word (.docx), Plain text (.txt)

Input  : absolute path to the file  (str)
Output : {
    "file_name"   : str,
    "file_type"   : str,          # pdf | docx | txt
    "page_count"  : int,          # 0 when not determinable
    "word_count"  : int,
    "char_count"  : int,
    "headings"    : list[str],
    "keywords"    : list[str],    # top-10 by frequency
    "summary"     : str,          # 3-sentence rule-based summary
    "language_hint": str,         # "en" always — placeholder for future detection
}
"""

from __future__ import annotations

import io
import re
import string
from collections import Counter
from pathlib import Path

from app.agents.base_agent import BaseAgent

# ── stopwords (minimal English set — no NLTK dependency) ─────────────────────

_STOPWORDS: frozenset[str] = frozenset({
    "a", "an", "the", "and", "or", "but", "if", "in", "on", "at", "to",
    "for", "of", "with", "by", "from", "is", "are", "was", "were", "be",
    "been", "being", "have", "has", "had", "do", "does", "did", "will",
    "would", "could", "should", "may", "might", "shall", "can", "not",
    "no", "nor", "so", "yet", "both", "either", "neither", "each", "few",
    "more", "most", "other", "some", "such", "than", "too", "very", "just",
    "as", "this", "that", "these", "those", "it", "its", "i", "we", "you",
    "he", "she", "they", "them", "their", "our", "your", "my", "his", "her",
    "also", "into", "about", "up", "out", "then", "there", "when", "where",
    "which", "who", "whom", "how", "all", "any", "one", "two", "new", "use",
})

# Heading patterns for plain text / DOCX paragraph heuristics
_HEADING_RE = re.compile(
    r"^(?:"
    r"\d+[\.\)]\s+[A-Z]"           # "1. Introduction" / "1) Overview"
    r"|[A-Z][A-Z\s]{3,}$"          # ALL-CAPS line  (min 4 chars)
    r"|#{1,6}\s+\S"                 # Markdown  # Heading
    r")",
)

_WORDS_PER_PAGE = 300   # approximate for page estimation from word count


# ── text extractors ───────────────────────────────────────────────────────────

def _extract_txt(path: Path) -> tuple[str, int]:
    """Return (full_text, page_count). TXT has no real pages."""
    text = path.read_text(encoding="utf-8", errors="replace")
    pages = max(1, round(len(text.split()) / _WORDS_PER_PAGE))
    return text, pages


def _extract_pdf(path: Path) -> tuple[str, int]:
    """Return (full_text, page_count) from a PDF using pypdf."""
    import pypdf

    pages_text: list[str] = []
    try:
        with open(path, "rb") as fh:
            reader = pypdf.PdfReader(fh, strict=False)
            page_count = len(reader.pages)
            for page in reader.pages:
                try:
                    pages_text.append(page.extract_text() or "")
                except Exception:
                    pages_text.append("")
    except Exception as e:
        raise ValueError(f"Could not read PDF: {e}")
    return "\n".join(pages_text), max(1, page_count)


def _extract_docx(path: Path) -> tuple[str, int]:
    """Return (full_text, page_count) from a DOCX using python-docx.
    DOCX has no reliable page-count API; we estimate from word count.
    """
    from docx import Document as DocxDocument  # lazy import

    doc = DocxDocument(str(path))
    paragraphs = [p.text for p in doc.paragraphs]
    text = "\n".join(paragraphs)
    pages = max(1, round(len(text.split()) / _WORDS_PER_PAGE))
    return text, pages


_EXTRACTORS = {
    ".txt":  _extract_txt,
    ".pdf":  _extract_pdf,
    ".docx": _extract_docx,
}


# ── analysis helpers ──────────────────────────────────────────────────────────

def _extract_headings(text: str, file_type: str) -> list[str]:
    """
    Detect headings using line-level heuristics:
    - Lines that match _HEADING_RE
    - Short lines (≤ 60 chars) that end without punctuation and are followed
      by a non-empty line (title-like pattern)
    Deduplicated, preserving order.
    """
    lines = text.splitlines()
    seen: set[str] = set()
    headings: list[str] = []

    for i, raw in enumerate(lines):
        line = raw.strip()
        if not line or len(line) > 120:
            continue

        is_heading = bool(_HEADING_RE.match(line))

        # Title-case short line not ending in sentence punctuation
        if (
            not is_heading
            and len(line) <= 60
            and not line[-1] in ".,:;?!"
            and line[0].isupper()
            and i + 1 < len(lines)
            and lines[i + 1].strip()
        ):
            is_heading = True

        if is_heading and line not in seen:
            seen.add(line)
            headings.append(line)

    return headings[:30]   # cap at 30 to avoid noise


def _extract_keywords(text: str, top_n: int = 10) -> list[str]:
    """
    Frequency-based keyword extraction after stopword removal.
    Returns the top_n most frequent meaningful words (length ≥ 4).
    """
    translator = str.maketrans("", "", string.punctuation + "\n\r\t")
    cleaned = text.lower().translate(translator)
    tokens = [
        w for w in cleaned.split()
        if len(w) >= 4 and w not in _STOPWORDS and w.isalpha()
    ]
    most_common = Counter(tokens).most_common(top_n)
    return [word for word, _ in most_common]


def _generate_summary(text: str, num_sentences: int = 3) -> str:
    """
    Extractive summary: score every sentence by how many top-20 keywords
    it contains, then return the top `num_sentences` in document order.
    Falls back to the first sentences when text is very short.
    """
    # Split into sentences on . ! ?
    sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", text) if len(s.strip()) > 20]

    if len(sentences) <= num_sentences:
        return " ".join(sentences)

    keywords = set(_extract_keywords(text, top_n=20))

    def _score(sentence: str) -> int:
        words = sentence.lower().split()
        return sum(1 for w in words if w in keywords)

    ranked = sorted(enumerate(sentences), key=lambda t: _score(t[1]), reverse=True)
    top_indices = sorted(i for i, _ in ranked[:num_sentences])
    return " ".join(sentences[i] for i in top_indices)


# ── agent ─────────────────────────────────────────────────────────────────────

class DocumentAnalyzerAgent(BaseAgent):
    """
    Rule-based agent that reads a document from disk and returns
    structured analysis: page count, headings, keywords, and summary.
    """

    def __init__(self):
        super().__init__(name="DocumentAnalyzerAgent", config={})

    async def run(self, file_path: str) -> dict:  # type: ignore[override]
        path = Path(file_path)
        if not path.exists():
            raise FileNotFoundError(f"File not found: {file_path}")

        ext = path.suffix.lower()
        extractor = _EXTRACTORS.get(ext)
        if extractor is None:
            raise ValueError(f"Unsupported file type: {ext}")

        text, page_count = extractor(path)
        text = text.strip()

        word_count = len(text.split())
        char_count = len(text)
        headings   = _extract_headings(text, ext)
        keywords   = _extract_keywords(text)
        summary    = _generate_summary(text) if word_count >= 10 else text

        return {
            "file_name":    path.name,
            "file_type":    ext.lstrip("."),
            "page_count":   page_count,
            "word_count":   word_count,
            "char_count":   char_count,
            "headings":     headings,
            "keywords":     keywords,
            "summary":      summary,
            "language_hint": "en",
        }

    async def execute(self, file_path: str) -> dict:  # type: ignore[override]
        """Override to keep logging clean and return dict instead of str."""
        self.logger.info("Agent '%s' analysing: %s", self.name, Path(file_path).name)
        try:
            result = await self.run(file_path)
            self.logger.info(
                "Agent '%s' done — %d words, %d headings, %d keywords",
                self.name, result["word_count"], len(result["headings"]), len(result["keywords"]),
            )
            return result
        except Exception as exc:
            self.logger.error("Agent '%s' failed: %s", self.name, exc)
            raise


# ── convenience wrapper ───────────────────────────────────────────────────────

async def analyze_document(file_path: str) -> dict:
    """Analyze a document file without manually instantiating the agent."""
    agent = DocumentAnalyzerAgent()
    return await agent.execute(file_path)
