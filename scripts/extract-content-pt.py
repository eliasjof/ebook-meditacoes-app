#!/usr/bin/env python3
"""Extract the daily meditations from the Advent 2026 Portuguese PDF into JSON.

The PDF is a layout-heavy booklet: every page carries a running header and a
page number. This script removes those artefacts, re-joins paragraphs that were
split by a page break, and turns each daily meditation into a structured object
that the Vue app can render.

Usage:
    python scripts/extract-content-pt.py
"""

from __future__ import annotations

import json
import re
import subprocess
import sys
import unicodedata
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PDF = ROOT / "ebook" / "ebook_Avvento_26_pt.pdf"
OUT = ROOT / "src" / "data" / "meditations_pt.json"

HEADER = "Comunidade Missionária de Villaregia"

# After the last daily meditation the PDF continues with community news and
# donation pages. Everything from this line onwards is not part of the booklet's
# daily content and must be discarded.
TRUNCATE_MARKER = re.compile(r"Advento e Natal de fraternidade:\s*participe")

WEEKDAYS_PT = {
    "Domingo": "Domingo",
    "Segunda-feira": "Segunda-feira",
    "Terça-feira": "Terça-feira",
    "Quarta-feira": "Quarta-feira",
    "Quinta-feira": "Quinta-feira",
    "Sexta-feira": "Sexta-feira",
    "Sábado": "Sábado",
}

MONTHS_PT = {"novembro": 11, "dezembro": 12}

# Portuguese section labels (matching the PDF)
SECTION_LABELS_PT = {
    "oração preparatória": ("Preparação", "preparacao"),
    "evangelho do dia": ("Evangelho do dia", "evangelho"),
    "comentário": ("Comentário", "comentario"),
    "composição de lugar": ("Composição do lugar", "composicao"),
    "graça a pedir": ("Graça a pedir", "graca"),
    "meditação do evangelho": ("Meditação do Evangelho", "meditacao"),
    "coloquio com o senhor": ("Colóquio com o Senhor", "coloquio"),
    "propósito prático para o dia": ("Propósito do dia", "proposito"),
    "oração final": ("Oração final", "oracao"),
    "intenção de oração missionária": ("Intenção missionária", "intencao"),
}

# The artwork on the opening page of each week.
WEEKS = {
    1: {
        "number": 1,
        "title": "Vigiai! O Senhor vem",
        "titlePt": "Vigiai! O Senhor vem",
        "artwork": "week-1.webp",
        "artworkTitle": "L'attesa",
        "artist": "Lytras Nikiphoros, 1895–1900",
        "description": (
            "A primeira semana do Advento convida especialmente à vigilância. "
            "É a espera confiante do coração enamorado, de quem acolhe o Senhor "
            "a cada dia naquilo que vive. O Angelus, de Lytras Nikiphoros, "
            "representa uma jovem absorta, com o olhar voltado além do que se vê."
        ),
    },
    2: {
        "number": 2,
        "title": "Preparai o caminho do Senhor",
        "titlePt": "Preparai o caminho do Senhor",
        "artwork": "week-2.webp",
        "artworkTitle": "Predicazione di San Giovanni Battista",
        "artist": "Domenico Ghirlandaio, 1485–1490",
        "description": (
            "A segunda semana do Advento nos convida a escutar uma voz: a de "
            "João, que prepara o coração para o encontro com Cristo. No afresco "
            "de Ghirlandaio, o Batista olha as pessoas ao seu redor e, enquanto "
            "fala, sua mão indica a cruz, sinal do Messias que vem."
        ),
    },
    3: {
        "number": 3,
        "title": "Alegra-te, cheia de graça!",
        "titlePt": "Alegra-te, cheia de graça!",
        "artwork": "week-3.webp",
        "artworkTitle": "Annunciazione",
        "artist": "Beato Angelico, 1426",
        "description": (
            "A terceira semana do Advento se colore de alegria. É a alegria de "
            "Maria, que acolhe a Palavra com fé; é a alegria do anjo, que "
            "anuncia uma promessa de vida. Na obra do Beato Angelico, luz, "
            "silêncio e pureza se encontram."
        ),
    },
    4: {
        "number": 4,
        "title": "Eis-me: cumpra-se a tua Palavra",
        "titlePt": "Eis-me: cumpra-se a tua Palavra",
        "artwork": "week-4.webp",
        "artworkTitle": "Madonna col Bambino e due angeli",
        "artist": "Filippo Lippi, 1460–1465",
        "description": (
            "Estamos às portas do Natal, e o Advento nos leva a Nazaré. Ali uma "
            "jovem diz “sim” ao mistério de Deus, e a história se abre à "
            "salvação. Maria é o ventre que acolhe, a confiança que responde, a "
            "beleza que se faz disponibilidade."
        ),
    },
    5: {
        "number": 5,
        "title": "Tempo de Natal",
        "titlePt": "Tempo de Natal",
        "artwork": "christmas.webp",
        "artworkTitle": "Natività di Gesù",
        "artist": "Giotto, 1303–1305",
        "description": (
            "A Palavra se fez carne. Numa gruta, entre rostos simples e "
            "silenciosos, o Filho de Deus vem ao mundo. Não entre honras e "
            "palácios, mas entre pobreza e amor. É a luz que irrompe nas trevas."
        ),
    },
}

# Portuguese date pattern: "Domingo, 29 de novembro" or "Domingo, 29 de novembro – 1º Domingo do Advento"
# Allow leading whitespace and various trailing characters
DAY_RE = re.compile(
    r"\s*(Domingo|Segunda-feira|Terça-feira|Quarta-feira|Quinta-feira|Sexta-feira|Sábado)\s*,?\s*"
    r"(\d{1,2})\s+de\s+(novembro|dezembro)\s*[-–—]?\s*(.*)"
)

SECTION_RE = re.compile(r"^(\d{1,2})\.\s*(.+?)\s*$")


def run_pdftotext(pdf: Path) -> str:
    """Return the PDF text, preserving the layout as much as possible."""
    try:
        result = subprocess.run(
            ["pdftotext", "-layout", "-enc", "UTF-8", str(pdf), "-"],
            check=True,
            capture_output=True,
        )
    except FileNotFoundError:
        sys.exit("pdftotext not found. Install Poppler or MiKTeX and retry.")
    return result.stdout.decode("utf-8")


def make_excerpt(text: str, limit: int = 200) -> str:
    """Return a short excerpt that ends on a sentence or word boundary."""
    clean = re.sub(r"\s+", " ", text).strip()
    if len(clean) <= limit:
        return clean

    window = clean[: limit + 20]
    endings = [match.end() for match in re.finditer(r"[.!?](?=\s|$)", window)]
    if endings and endings[-1] >= limit * 0.55:
        return window[: endings[-1]].strip()

    cut = clean[:limit].rsplit(" ", 1)[0].rstrip(" ,;:-–—")
    return f"{cut}…"


def clean_inline(text: str) -> str:
    text = text.replace("\uf0b7", "•").replace("\uf0a7", "•")
    text = text.replace("\u00ad", "")
    text = text.replace("\u00a0", " ")
    text = re.sub(r"[ \t]+", " ", text)
    return text.strip()


def page_blocks(raw: str) -> list[list[str]]:
    """Split the PDF into pages and remove headers, footers and page numbers."""
    pages = raw.replace("\r\n", "\n").replace("\r", "\n").split("\f")
    cleaned: list[list[str]] = []
    for page in pages:
        lines = page.split("\n")
        kept: list[str] = []
        for line in lines:
            stripped = line.strip()
            if not stripped:
                kept.append("")
                continue
            if stripped == HEADER:
                continue
            if re.fullmatch(r"\d{1,3}", stripped):
                # A standalone number is the page folio.
                continue
            kept.append(line.rstrip())
        while kept and not kept[0].strip():
            kept.pop(0)
        while kept and not kept[-1].strip():
            kept.pop()
        if kept:
            cleaned.append(kept)
    return cleaned


def join_pages(pages: list[list[str]]) -> list[str]:
    """Join pages, merging a paragraph that continues across a page break."""
    merged: list[str] = []
    for page in pages:
        if merged:
            previous = next((line for line in reversed(merged) if line.strip()), "")
            first = next((line for line in page if line.strip()), "")
            prev_text = previous.rstrip()
            first_text = first.strip()
            # A paragraph continues when the previous page ends mid-sentence or
            # the new page begins with a lowercase word.
            continues = bool(prev_text) and (
                prev_text[-1] not in ".!?»”’"
                or (first_text and first_text[0].islower())
            )
            if continues:
                # Drop the empty separator so the text is stitched together.
                while merged and not merged[-1].strip():
                    merged.pop()
                merged.extend(page)
                continue
            if merged and merged[-1].strip():
                merged.append("")
        merged.extend(page)
    return merged


def paragraphs_from_lines(lines: list[str]) -> list[str]:
    blocks: list[list[str]] = []
    current: list[str] = []
    for line in lines:
        if line.strip():
            current.append(clean_inline(line))
        elif current:
            blocks.append(current)
            current = []
    if current:
        blocks.append(current)
    return [" ".join(block).strip() for block in blocks if " ".join(block).strip()]


def parse_special_section(lines: list[str], key: str) -> dict:
    """Parse the meditation (quotes + reflections) and proposal (bullets)."""
    if key == "meditacao":
        paragraphs: list[dict] = []
        current: list[str] = []
        kind = "text"

        def flush() -> None:
            nonlocal current
            text = " ".join(clean_inline(x) for x in current).strip()
            if text:
                paragraphs.append({"kind": kind, "text": text})
            current = []

        for line in lines:
            stripped = line.strip()
            if not stripped:
                flush()
                kind = "text"
                continue
            indented = len(line) - len(line.lstrip()) >= 3
            if stripped.startswith(("«", "“", '"')):
                flush()
                kind = "quote"
                current = [stripped]
                if stripped.endswith(("»", "”", '"')):
                    flush()
                    kind = "text"
                continue
            if indented and kind != "quote":
                if kind != "reflection":
                    flush()
                    kind = "reflection"
                current.append(stripped)
                continue
            if kind == "quote":
                current.append(stripped)
                if stripped.endswith(("»", "”", '"')):
                    flush()
                    kind = "text"
                continue
            if kind != "text":
                flush()
                kind = "text"
            current.append(stripped)
        flush()
        return {"paragraphs": paragraphs}

    if key == "proposito":
        intro: list[str] = []
        items: list[str] = []
        current_item: list[str] | None = None
        for line in lines:
            stripped = line.strip()
            if not stripped:
                if current_item:
                    items.append(" ".join(current_item))
                    current_item = None
                continue
            if stripped.startswith(("•", "–", "-", "·")):
                if current_item:
                    items.append(" ".join(current_item))
                current_item = [clean_inline(stripped.lstrip("•–-· "))]
            elif current_item is not None:
                current_item.append(clean_inline(stripped))
            else:
                intro.append(clean_inline(stripped))
        if current_item:
            items.append(" ".join(current_item))
        result = {"paragraphs": paragraphs_from_lines(intro)}
        if items:
            result["list"] = [item.strip() for item in items if item.strip()]
        return result

    return {"paragraphs": paragraphs_from_lines(lines)}


def parse_sections(lines: list[str]) -> list[dict]:
    headings: list[tuple[int, int, str, str]] = []
    for index, line in enumerate(lines):
        match = SECTION_RE.match(line.strip())
        if not match:
            continue
        number = int(match.group(1))
        title = match.group(2).strip()
        normalized = unicodedata.normalize("NFKD", title.lower())
        normalized = "".join(c for c in normalized if not unicodedata.combining(c))
        for key, (label, slug) in SECTION_LABELS_PT.items():
            if normalized.startswith(key):
                headings.append((index, number, title, slug))
                break

    sections: list[dict] = []
    for position, (index, number, title, slug) in enumerate(headings):
        end = headings[position + 1][0] if position + 1 < len(headings) else len(lines)
        body = lines[index + 1 : end]
        # Find the label from SECTION_LABELS_PT
        label = next(
            (
                value[0]
                for key, value in SECTION_LABELS_PT.items()
                if unicodedata.normalize("NFKD", title.lower())
                .encode("ascii", "ignore")
                .decode()
                .startswith(key)
            ),
            title,
        )
        data = parse_special_section(body, slug)
        sections.append(
            {
                "number": number,
                "slug": slug,
                "title": title,
                "label": label,
                **data,
            }
        )
    return sections


def main() -> None:
    raw = run_pdftotext(PDF)
    pages = page_blocks(raw)
    lines = join_pages(pages)
    text = "\n".join(lines)

    # Find all meditation starts by looking for "1. Oração preparatória" at start of line
    # Some have text continuing on same line, so don't require end-of-line
    anchors = [
        match.start()
        for match in re.finditer(r"(?m)^1\.\s*Ora[çc][aã]o preparat[oó]ria", text)
    ]
    if not anchors:
        sys.exit("No daily meditations found in Portuguese PDF.")

    # Skip the first anchor which is from the introduction (before actual meditations start)
    # The actual meditations start around position 14000
    # Also filter anchors that have a date header within 5000 chars before them
    # (in-text references in meditation content don't have date headers nearby)
    content_anchors = []
    for a in anchors:
        if a <= 13000:
            continue
        # Check for date header in preceding 5000 chars
        preceding = text[max(0, a-5000):a]
        if DAY_RE.search(preceding):
            content_anchors.append(a)
    if not content_anchors:
        sys.exit("No daily meditations found in content area.")

    # Map content_anchors back to their index in the original anchors list
    anchor_indices = [anchors.index(a) for a in content_anchors]

    entries: list[dict] = []
    for idx, anchor in enumerate(content_anchors):
        original_idx = anchor_indices[idx]
        
        # The date header for this meditation is in the chunk BETWEEN previous anchor and this anchor
        previous = anchors[original_idx - 1] if original_idx > 0 else 0
        date_chunk = text[previous:anchor]
        date_chunk_lines = date_chunk.split("\n")
        
        date_index = None
        date_match = None
        for index, line in enumerate(date_chunk_lines):
            candidate = DAY_RE.search(line)
            if candidate and "..." not in line:
                date_index = index
                date_match = candidate
        if date_index is None or date_match is None:
            print(f"Warning: No date found for anchor at {anchor}")
            continue

        day_name = date_match.group(1)
        day_number = int(date_match.group(2))
        month = MONTHS_PT[date_match.group(3)]
        first_title = date_match.group(4).strip()
        title_lines = [first_title] if first_title else []
        for line in date_chunk_lines[date_index + 1 :]:
            if line.strip():
                title_lines.append(clean_inline(line))
        title = " ".join(title_lines).strip()
        title = re.sub(r"\s*[-–—]\s*$", "", title).strip()

        # The meditation body starts AT this anchor and goes to the next anchor
        body_start = anchor
        next_anchor = anchors[original_idx + 1] if original_idx + 1 < len(anchors) else len(text)
        body = text[body_start:next_anchor]
        truncate = TRUNCATE_MARKER.search(body)
        if truncate:
            body = body[: truncate.start()]
        body_lines = body.split("\n")
        sections = parse_sections(body_lines)

        if not sections:
            print(f"Warning: No sections found for meditation at {anchor} ({title})")
            continue

        gospel = next((s for s in sections if s["slug"] == "evangelho"), None)
        gospel_ref = ""
        if gospel:
            gospel_ref = gospel["title"].split(":", 1)[-1].strip()

        comment = next((s for s in sections if s["slug"] == "comentario"), None)
        excerpt = ""
        if comment and comment.get("paragraphs"):
            first_comment = comment["paragraphs"][0]
            excerpt_source = (
                first_comment["text"]
                if isinstance(first_comment, dict)
                else first_comment
            )
            excerpt = make_excerpt(excerpt_source, 200)

        all_text = " ".join(
            part
            for section in sections
            for part in (
                [
                    p["text"] if isinstance(p, dict) else p
                    for p in section.get("paragraphs", [])
                ]
                + section.get("list", [])
            )
        )
        words = len(re.findall(r"\b[\w’']+\b", all_text))
        minutes = max(2, round(words / 170))

        iso = date(2026, month, day_number).isoformat()
        slug = f"{iso}-{day_number:02d}"
        if iso == "2026-12-25":
            slug += "-notte" if "Noite" in title else "-giorno"

        week = 1
        if iso >= "2026-12-25":
            week = 5
        elif iso >= "2026-12-20":
            week = 4
        elif iso >= "2026-12-13":
            week = 3
        elif iso >= "2026-12-06":
            week = 2

        entries.append(
            {
                "id": slug,
                "date": iso,
                "weekday": WEEKDAYS_PT[day_name],
                "day": day_number,
                "month": month,
                "dateLabel": f"{day_number} de {'novembro' if month == 11 else 'dezembro'}",
                "title": title,
                "week": week,
                "season": "natal" if week == 5 else "advento",
                "gospelRef": gospel_ref,
                "excerpt": excerpt,
                "minutes": minutes,
                "words": words,
                "sections": sections,
            }
        )

    data = {
        "source": {
            "title": "Deus vem ao teu encontro",
            "subtitle": "Meditações diárias para viver o Advento e o Natal 2026",
            "publisher": "Comunidade Missionária de Villaregia",
            "copyright": "© 2026 Comunidade Missionária de Villaregia",
            "website": "https://www.villaregia.org",
            "pdf": "ebook/ebook_Avvento_26_pt.pdf",
        },
        "weeks": list(WEEKS.values()),
        "days": entries,
    }

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"Wrote {len(entries)} meditations to {OUT}")
    for entry in entries:
        print(
            f"  {entry['date']}  {entry['weekday']:<14}  "
            f"{entry['title'][:48]:<50}  {entry['minutes']:>2} min  "
            f"{len(entry['sections'])} seções"
        )


if __name__ == "__main__":
    main()