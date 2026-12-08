import asyncio
import json
import os
import re
from pathlib import Path
import edge_tts

INPUT_JSON = "./src/data/meditations_multilang.json"
OUTPUT_DIR = Path("public/audio")  # Compatível com /audio/<lang>/<day_id>/<chunk_id>.mp3

VOICES = {
    "it": "it-IT-ElsaNeural",       # Alternativa masculina: "it-IT-DiegoNeural"
    "pt": "pt-BR-FranciscaNeural",  # Alternativa masculina: "pt-BR-AntonioNeural"
}

CONCURRENCY = 8  # Número de requisições simultâneas


def split_text(text: str, max_length: int = 230) -> list[str]:
    clean = re.sub(r"\s+", " ", text).strip()
    if not clean:
        return []
    if len(clean) <= max_length:
        return [clean]

    sentences = (
        re.findall(r"[^.!?…]+[.!?…]+[»”’]?|[^.!?…]+$", clean) or [clean]
    )
    result: list[str] = []

    for sentence in sentences:
        sentence = sentence.strip()
        if not sentence:
            continue
        if len(sentence) <= max_length:
            result.append(sentence)
            continue

        parts = re.split(r"(?<=[,;:])\s+", sentence)
        buffer = ""
        for part in parts:
            candidate = f"{buffer} {part}".strip() if buffer else part
            if len(candidate) > max_length and buffer:
                result.append(buffer.strip())
                buffer = part
            else:
                buffer = candidate
        if buffer.strip():
            result.append(buffer.strip())

    return result


def build_chunks_for_lang(day: dict, lang: str) -> list[dict]:
    day_id = day["id"]
    title = day.get("title", {}).get(lang) or day.get("title", {}).get("it", "")
    gospel_ref = day.get("gospelRef", {}).get(lang) or day.get("gospelRef", {}).get("it", "")

    chunks: list[dict] = [
        {
            "id": "opening",
            "text": f"{title}. {gospel_ref}.".strip(),
        }
    ]

    for section in day.get("sections", []):
        slug = section["slug"]
        sec_title = (
            section.get("title", {}).get(lang)
            or section.get("title", {}).get("it", "")
        )
        chunks.append({
            "id": f"section-{slug}-heading",
            "text": sec_title,
        })

        paragraphs = section.get("paragraphs", {}).get(lang, [])
        for p_idx, paragraph in enumerate(paragraphs):
            for c_idx, piece in enumerate(split_text(paragraph)):
                chunks.append({
                    "id": f"section-{slug}-p-{p_idx}-{c_idx}",
                    "text": piece,
                })

    return [
        {
            "lang": lang,
            "day_id": day_id,
            "chunk_id": c["id"],
            "text": c["text"],
            "out_path": OUTPUT_DIR / lang / day_id / f"{c['id']}.mp3",
        }
        for c in chunks
        if c["text"].strip() and re.search(r"\w", c["text"], re.UNICODE)
    ]


async def synth_one(
    sem: asyncio.Semaphore,
    item: dict,
    retries: int = 3,
) -> tuple[bool, Path]:
    out_path: Path = item["out_path"]
    if out_path.exists() and out_path.stat().st_size > 0:
        return True, out_path

    out_path.parent.mkdir(parents=True, exist_ok=True)
    voice = VOICES[item["lang"]]

    async with sem:
        for attempt in range(1, retries + 1):
            try:
                communicate = edge_tts.Communicate(item["text"], voice)
                await communicate.save(str(out_path))
                if out_path.exists() and out_path.stat().st_size > 0:
                    return True, out_path
            except Exception as exc:
                if attempt == retries:
                    print(f"[ERRO] {out_path}: {exc}")
                    return False, out_path
                await asyncio.sleep(0.5 * attempt)

    return False, out_path


async def main() -> None:
    with open(INPUT_JSON, "r", encoding="utf-8") as f:
        data = json.load(f)

    tasks_items: list[dict] = []
    for day in data.get("days", []):
        for lang in ("it", "pt"):
            tasks_items.extend(build_chunks_for_lang(day, lang))

    total = len(tasks_items)
    print(f"Total de trechos mapeados (IT + PT): {total}")

    sem = asyncio.Semaphore(CONCURRENCY)
    coros = [synth_one(sem, item) for item in tasks_items]

    ok_count = 0
    err_count = 0
    for idx, coro in enumerate(asyncio.as_completed(coros), start=1):
        success, _ = await coro
        if success:
            ok_count += 1
        else:
            err_count += 1
        if idx % 200 == 0 or idx == total:
            print(f"Progresso: {idx}/{total} (OK: {ok_count}, Erros: {err_count})")

    print(f"Concluído. Gerados/existentes: {ok_count} | Falhas: {err_count}")


if __name__ == "__main__":
    asyncio.run(main())