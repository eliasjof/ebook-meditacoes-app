import json
import re
import pypdf

# 1. Mapeamento exato das páginas (1-indexado) do PDF oficial em português para cada ID do meditations.json
DAY_PAGE_MAP = {
    "2026-11-29-29": (14, 21),
    "2026-11-30-30": (22, 29),
    "2026-12-01-01": (30, 34),
    "2026-12-02-02": (35, 41),
    "2026-12-03-03": (42, 48),
    "2026-12-04-04": (49, 54),
    "2026-12-05-05": (55, 61),
    "2026-12-06-06": (63, 69),
    "2026-12-07-07": (70, 76),
    "2026-12-08-08": (77, 82),
    "2026-12-09-09": (83, 88),
    "2026-12-10-10": (89, 94),
    "2026-12-11-11": (95, 99),
    "2026-12-12-12": (108, 113),  # Segunda proposta (Mt 17,10-13), correspondente ao original IT
    "2026-12-13-13": (115, 122),
    "2026-12-14-14": (123, 128),
    "2026-12-15-15": (129, 134),
    "2026-12-16-16": (135, 141),
    "2026-12-17-17": (142, 148),
    "2026-12-18-18": (149, 154),
    "2026-12-19-19": (155, 160),
    "2026-12-20-20": (162, 169),
    "2026-12-21-21": (170, 174),
    "2026-12-22-22": (175, 179),
    "2026-12-23-23": (180, 184),
    "2026-12-24-24": (185, 190),
    "2026-12-25-25-notte": (192, 198),
    "2026-12-25-25-giorno": (199, 207),
    "2026-12-26-26": (208, 213),
    "2026-12-27-27": (214, 221),
}

SLUG_MAP = {
    1: "preparation",
    2: "gospel",
    3: "commentary",
    4: "place_composition",
    5: "grace_request",
    6: "meditation",
    7: "colloquy",
    8: "resolution",
    9: "closing_prayer",
    10: "missionary_intention",
}

WEEKDAY_IT = {
    "Domingo": "Domenica",
    "Segunda-feira": "Lunedì",
    "Terça-feira": "Martedì",
    "Quarta-feira": "Mercoledì",
    "Quinta-feira": "Giovedì",
    "Sexta-feira": "Venerdì",
    "Sábado": "Sabato",
}

MONTH_IT = {11: "novembre", 12: "dicembre"}

WEEK_DESCRIPTIONS = {
    1: {
        "it": (
            "La prima settimana di Avvento invita in modo particolare alla vigilanza. "
            "È l'attesa fiduciosa del cuore innamorato, di chi accoglie il Signore ogni giorno in ciò che vive. "
            "L'attesa, opera di Nikephoros Lytras, ritrae una giovane che, in punta di piedi, guarda dalla finestra, "
            "in attesa della persona amata. Nel silenzio e nella luce delicata del dipinto si coglie il senso "
            "dell'Avvento: un cuore vigilante, aperto alla speranza, che attende con fiducia la venuta del Signore."
        ),
        "pt": (
            "A primeira semana do Advento convida de modo especial à vigilância. É a espera confiante do coração "
            "apaixonado, de quem acolhe o Senhor a cada dia naquilo que vive. A espera, obra de Nikephoros Lytras, "
            "retrata uma jovem que, na ponta dos pés, olha pela janela, à espera da pessoa amada. No silêncio e na "
            "luz delicada da pintura, percebe-se o sentido do Advento: um coração vigilante, aberto à esperança, "
            "que aguarda com confiança a vinda do Senhor."
        ),
    },
    2: {
        "it": (
            "La seconda settimana di Avvento ci invita ad ascoltare una voce: è quella di Giovanni, che prepara il cuore "
            "all'incontro con Cristo. Nell'affresco del Ghirlandaio, il Battista guarda le persone attorno a sé: mentre "
            "parla, la sua mano indica la croce, segno del Messia che viene. La folla lo ascolta, ciascuno con la "
            "propria attesa, mentre sullo sfondo la città evoca la vita quotidiana che Dio desidera abitare. "
            "Le parole di Giovanni non sono durezza, ma invito: cambiare rotta, lasciarsi rinnovare, aprire nel cuore "
            "la via al Signore che viene."
        ),
        "pt": (
            "A segunda semana do Advento nos convida a escutar uma voz: é a de João, que prepara o coração para o "
            "encontro com Cristo. No afresco de Ghirlandaio, o Batista olha para as pessoas ao seu redor: enquanto fala, "
            "a sua mão indica a cruz, sinal do Messias que vem. A multidão o escuta, cada um com a própria espera, "
            "enquanto ao fundo a cidade evoca a vida cotidiana que Deus deseja habitar. As palavras de João não são "
            "dureza, mas convite: mudar de rumo, deixar-se renovar, abrir no coração o caminho para o Senhor que vem."
        ),
    },
    3: {
        "it": (
            "La terza settimana dell'Avvento si colora di gioia. È la gioia di Maria, che accoglie la Parola con fede; "
            "è la gioia dell'angelo, che annuncia una promessa di vita. Nell'opera del Beato Angelico, luce, "
            "silenzio e purezza si incontrano. La gioia cristiana non nasce dalla superficie, ma dalla profondità "
            "della fiducia: Dio mantiene le sue promesse, e il suo Regno è già in mezzo a noi."
        ),
        "pt": (
            "A terceira semana do Advento se colore de alegria. É a alegria de Maria, que acolhe a Palavra com fé; "
            "é a alegria do anjo, que anuncia uma promessa de vida. Na obra do Beato Angélico, luz, silêncio e "
            "pureza se encontram. A alegria cristã não nasce da superfície, mas da profundidade da confiança: "
            "Deus cumpre as suas promessas, e o seu Reino já está no meio de nós."
        ),
    },
    4: {
        "it": (
            "Siamo alle soglie del Natale, e l'Avvento ci porta a Nazareth. Lì una giovane dice «sì» al mistero di Dio, "
            "e la storia si apre alla salvezza. Maria è il grembo che accoglie, la fiducia che risponde, la bellezza "
            "che si fa disponibilità. In quest'opera di Filippo Lippi, lo sguardo delicato e umile di Maria ci "
            "accompagna nella contemplazione del Dio che viene come bambino. Anche noi possiamo diventare casa per il "
            "Verbo, quando lasciamo che la sua Parola abiti in noi e la custodiamo con amore, permettendo che plasmi "
            "i nostri pensieri, i nostri affetti e le nostre scelte."
        ),
        "pt": (
            "Estamos às portas do Natal, e o Advento nos leva a Nazaré. Ali uma jovem diz “sim” ao mistério de Deus, "
            "e a história se abre à salvação. Maria é o ventre que acolhe, a confiança que responde, a beleza que se "
            "faz disponibilidade. Nesta obra de Filippo Lippi, o olhar delicado e humilde de Maria nos acompanha na "
            "contemplação do Deus que vem como criança. Também nós podemos nos tornar casa para o Verbo, quando "
            "deixamos que a sua Palavra habite em nós e a guardamos com amor, permitindo que ela molde os nossos "
            "pensamentos, os nossos afetos e as nossas escolhas."
        ),
    },
    5: {
        "it": (
            "La Parola si è fatta carne. In una grotta, tra volti semplici e silenziosi, il Figlio di Dio viene nel "
            "mondo. Non tra onori e palazzi, ma tra povertà e amore. Giotto ritrae la tenerezza della Madre, la "
            "presenza del padre adottivo, la sorpresa dei pastori, la gloria degli angeli. È la luce che irrompe "
            "nelle tenebre. È Dio che si fa vicino, per sempre. Oggi anche noi possiamo inginocchiarci, adorare e "
            "lasciarci amare."
        ),
        "pt": (
            "A Palavra se fez carne. Em uma gruta, entre rostos simples e silenciosos, o Filho de Deus vem ao mundo. "
            "Não entre honras e palácios, mas entre pobreza e amor. Giotto retrata a ternura da Mãe, a presença do "
            "pai adotivo, a surpresa dos pastores, a glória dos anjos. É a luz que irrompe nas trevas. É Deus que "
            "se faz próximo, para sempre. Hoje também nós podemos nos ajoelhar, adorar e nos deixar amar."
        ),
    },
}

PT_TITLES_AND_REFS = {
    "2026-11-29-29": ("1º Domingo do Advento", "Marcos 13,33-37"),
    "2026-11-30-30": ("1ª Semana do Advento – Santo André, apóstolo", "Mateus 4,18-22"),
    "2026-12-01-01": ("1ª Semana do Advento", "Lucas 10,21-24"),
    "2026-12-02-02": ("1ª Semana do Advento", "Mateus 15,29-37"),
    "2026-12-03-03": ("1ª Semana do Advento", "Mateus 7,21.24-27"),
    "2026-12-04-04": ("1ª Semana do Advento", "Mateus 9,27-31"),
    "2026-12-05-05": ("1ª Semana do Advento", "Mateus 9,35–10,1.6-8"),
    "2026-12-06-06": ("2º Domingo do Advento", "Marcos 1,1-8"),
    "2026-12-07-07": ("2ª Semana do Advento", "Lucas 5,17-26"),
    "2026-12-08-08": ("Solenidade da Imaculada Conceição", "Lucas 1,26-38"),
    "2026-12-09-09": ("2ª Semana do Advento", "Mateus 11,28-30"),
    "2026-12-10-10": ("2ª Semana do Advento", "Mateus 11,11-15"),
    "2026-12-11-11": ("2ª Semana do Advento", "Mateus 11,16-19"),
    "2026-12-12-12": ("2ª Semana do Advento", "Mateus 17,10-13"),
    "2026-12-13-13": ("3º Domingo do Advento (Gaudete)", "João 1,6-8.19-28"),
    "2026-12-14-14": ("3ª Semana do Advento", "Mateus 21,23-27"),
    "2026-12-15-15": ("3ª Semana do Advento", "Mateus 21,28-32"),
    "2026-12-16-16": ("3ª Semana do Advento", "Lucas 7,19-23"),
    "2026-12-17-17": ("3ª Semana do Advento", "Mateus 1,1-17"),
    "2026-12-18-18": ("3ª Semana do Advento", "Mateus 1,18-24"),
    "2026-12-19-19": ("3ª Semana do Advento", "Lucas 1,5-25"),
    "2026-12-20-20": ("4º Domingo do Advento", "Lucas 1,26-38"),
    "2026-12-21-21": ("4ª Semana do Advento", "Lucas 1,39-45"),
    "2026-12-22-22": ("4ª Semana do Advento", "Lucas 1,46-56"),
    "2026-12-23-23": ("4ª Semana do Advento", "Lucas 1,57-66"),
    "2026-12-24-24": ("4ª Semana do Advento", "Lucas 1,67-79"),
    "2026-12-25-25-notte": ("Natal do Senhor – Missa da Noite", "Lucas 2,1-14"),
    "2026-12-25-25-giorno": ("Natal do Senhor – Missa do Dia", "João 1,1-18"),
    "2026-12-26-26": ("Santo Estêvão – Primeiro mártir", "Mateus 10,17-22"),
    "2026-12-27-27": ("Festa da Sagrada Família", "Lucas 2,22-40"),
}


def clean_pdf_text(text: str) -> str:
    text = re.sub(
        r"(\w)-\s*\n\s*(\w)",
        lambda m: (
            f"{m.group(1)}-{m.group(2)}"
            if m.group(2).lower()
            in (
                "se", "me", "te", "lhe", "lhes", "nos", "vos",
                "lo", "la", "los", "las", "o", "a", "os", "as", "feira",
            )
            else f"{m.group(1)}{m.group(2)}"
        ),
        text,
    )
    text = re.sub(r"[ \t]+", " ", text)
    return text.strip()


def split_into_paragraphs(block: str) -> list[str]:
    lines = [l.strip() for l in block.splitlines() if l.strip()]
    paragraphs = []
    buf = []
    for line in lines:
        buf.append(line)
        if re.search(r'[.!?»”"]$', line) and len(" ".join(buf)) > 60:
            paragraphs.append(clean_pdf_text(" ".join(buf)))
            buf = []
        elif line.startswith(("•", "-", "–", "−")) and len(buf) > 1:
            last = buf.pop()
            if buf:
                paragraphs.append(clean_pdf_text(" ".join(buf)))
            buf = [last]
    if buf:
        paragraphs.append(clean_pdf_text(" ".join(buf)))
    return [p for p in paragraphs if p]


def extract_pt_sections(reader: pypdf.PdfReader, day_id: str, start_p: int, end_p: int) -> dict:
    pages = []
    for p in range(start_p, end_p + 1):
        txt = reader.pages[p - 1].extract_text() or ""
        lines = [
            l for l in txt.splitlines()
            if l.strip() not in ("Comunidade Missionária de Villaregia", str(p))
        ]
        pages.append("\n".join(lines))
    raw = "\n".join(pages)

    if day_id == "2026-12-12-12":
        idx = raw.find("Sábado, 12 de dezembro")
        if idx != -1:
            raw = raw[idx:]

    section_patterns = [
        (1, r"1\.\s*Oração preparatória"),
        (2, r"2\.\s*Evangelho do dia\s*:?\s*[^\n]+"),
        (3, r"3\.\s*Comentário"),
        (4, r"4\.\s*Composição de lugar"),
        (5, r"5\.\s*Graça a pedir"),
        (6, r"6\.\s*Meditação do Evangelho"),
        (7, r"7\.\s*Colóquio com o Senhor"),
        (8, r"8\.\s*Propósito prático para o dia"),
        (9, r"9\.\s*Oração final"),
        (10, r"10\.\s*Intenção de oração missionária"),
    ]

    positions = []
    for num, pat in section_patterns:
        m = re.search(pat, raw)
        if m:
            positions.append((num, m.start(), m.end(), m.group(0)))

    sections_pt = {}
    for idx, (num, start, end, header_txt) in enumerate(positions):
        next_start = positions[idx + 1][1] if idx + 1 < len(positions) else len(raw)
        body = raw[end:next_start].strip()
        if num == 10:
            ave = re.search(r"Reze uma Ave-Maria[^\n.]*\.", body)
            if ave:
                body = body[:ave.end()]
        title_clean = re.sub(r"^\d+\.\s*", "", clean_pdf_text(header_txt))
        sections_pt[num] = {
            "title": title_clean,
            "paragraphs": split_into_paragraphs(body),
        }

    # Correção específica para o dia 7 de dezembro (seções 1 e 2)
    if day_id == "2026-12-07-07" and 1 in sections_pt and len(sections_pt[1]["paragraphs"]) > 1:
        sections_pt[1]["paragraphs"] = [sections_pt[1]["paragraphs"][0]]

    return sections_pt


def normalize_it_paragraphs(paragraphs: list, sec_num: int) -> list[str]:
    out = []
    for p in paragraphs:
        txt = p.get("text", "").strip() if isinstance(p, dict) else str(p).strip()
        if txt:
            out.append(txt)
    if sec_num == 10 and len(out) > 1:
        if re.match(r"^(Domenica|Lunedì|Martedì|Mercoledì|Giovedì|Venerdì|Sabato)\s+\d+", out[-1]):
            out.pop()
    return out


def main():
    with open("./src/data/meditations.json", "r", encoding="utf-8") as f:
        it_data = json.load(f)

    reader = pypdf.PdfReader("./ebook/ebook_Avvento_26_pt.pdf")

    multilang = {
        "source": {
            "title": {
                "it": it_data["source"]["title"],
                "pt": "Deus vem ao teu encontro",
            },
            "subtitle": {
                "it": it_data["source"]["subtitle"],
                "pt": "Meditações diárias para viver o Advento e o Natal de 2026",
            },
            "publisher": {
                "it": it_data["source"]["publisher"],
                "pt": "Comunidade Missionária de Villaregia",
            },
            "copyright": it_data["source"]["copyright"],
            "website": it_data["source"]["website"],
            "pdf": {
                "it": it_data["source"]["pdf"],
                "pt": "ebook/ebook_Avvento_26_pt.pdf",
            },
        },
        "weeks": [],
        "days": [],
    }

    for w in it_data["weeks"]:
        wnum = w["number"]
        multilang["weeks"].append({
            "number": wnum,
            "title": {
                "it": w["title"],
                "pt": "Tempo do Natal" if wnum == 5 else w["titlePt"],
            },
            "artwork": w["artwork"],
            "artworkTitle": {
                "it": w["artworkTitle"],
                "pt": w["artworkTitle"],
            },
            "artist": w["artist"],
            "description": {
                "it": WEEK_DESCRIPTIONS[wnum]["it"],
                "pt": WEEK_DESCRIPTIONS[wnum]["pt"],
            },
        })

    for d in it_data["days"]:
        did = d["id"]
        sp, ep = DAY_PAGE_MAP[did]
        pt_secs = extract_pt_sections(reader, did, sp, ep)
        pt_title, pt_gospel_ref = PT_TITLES_AND_REFS[did]

        commentary_pt = pt_secs.get(3, {}).get("paragraphs", [""])
        excerpt_pt = (commentary_pt[0][:195].rstrip() + "...") if commentary_pt and commentary_pt[0] else ""

        sections_out = []
        for s in d["sections"]:
            snum = s["number"]
            slug = SLUG_MAP[snum]
            it_paras = normalize_it_paragraphs(s.get("paragraphs", []), snum)
            if s.get("list"):
                it_paras.extend([item.strip() for item in s["list"] if item.strip()])

            pt_sec = pt_secs.get(snum, {"title": s.get("label", ""), "paragraphs": []})

            sections_out.append({
                "number": snum,
                "slug": slug,
                "title": {
                    "it": s["title"],
                    "pt": pt_sec["title"],
                },
                "paragraphs": {
                    "it": it_paras,
                    "pt": pt_sec["paragraphs"],
                },
            })

        multilang["days"].append({
            "id": did,
            "date": d["date"],
            "weekday": {
                "it": WEEKDAY_IT.get(d["weekday"], d["weekday"]),
                "pt": d["weekday"],
            },
            "day": d["day"],
            "month": d["month"],
            "dateLabel": {
                "it": f"{d['day']} {MONTH_IT[d['month']]}",
                "pt": d["dateLabel"],
            },
            "title": {
                "it": d["title"],
                "pt": pt_title,
            },
            "week": d["week"],
            "season": "christmas" if d["season"] == "natal" else "advent",
            "gospelRef": {
                "it": d["gospelRef"],
                "pt": pt_gospel_ref,
            },
            "excerpt": {
                "it": d["excerpt"],
                "pt": excerpt_pt,
            },
            "minutes": d["minutes"],
            "words": d["words"],
            "sections": sections_out,
        })

    with open("meditations_multilang.json", "w", encoding="utf-8") as f:
        json.dump(multilang, f, ensure_ascii=False, indent=2)

    print(f"Arquivo meditations_multilang.json gerado com sucesso ({len(multilang['days'])} dias).")


if __name__ == "__main__":
    main()