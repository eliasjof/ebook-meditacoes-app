#!/usr/bin/env python3
"""Translate Italian meditations to Portuguese using comprehensive dictionary."""

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
IT_JSON = ROOT / "src" / "data" / "meditations.json"
PT_JSON = ROOT / "src" / "data" / "meditations_pt.json"

with open(IT_JSON, "r", encoding="utf-8") as f:
    it_data = json.load(f)

# Load existing Portuguese data (for the 9 days that exist in PDF)
try:
    with open(PT_JSON, "r", encoding="utf-8") as f:
        pt_data = json.load(f)
except:
    pt_data = {"days": []}

# Build lookup from Portuguese data by date
pt_by_date = {day["date"]: day for day in pt_data.get("days", [])}

# Week info in Portuguese
WEEKS_PT = [
    {
        "number": 1,
        "title": "Vigiai! O Senhor vem",
        "titlePt": "Vigiai! O Senhor vem",
        "artwork": "week-1.webp",
        "artworkTitle": "L'attesa",
        "artist": "Lytras Nikiphoros, 1895–1900",
        "description": "A primeira semana do Advento convida especialmente à vigilância. É a espera confiante do coração enamorado, de quem acolhe o Senhor a cada dia naquilo que vive. O Angelus, de Lytras Nikiphoros, representa uma jovem absorta, com o olhar voltado além do que se vê.",
    },
    {
        "number": 2,
        "title": "Preparai o caminho do Senhor",
        "titlePt": "Preparai o caminho do Senhor",
        "artwork": "week-2.webp",
        "artworkTitle": "Predicazione di San Giovanni Battista",
        "artist": "Domenico Ghirlandaio, 1485–1490",
        "description": "A segunda semana do Advento nos convida a escutar uma voz: a de João, que prepara o coração para o encontro com Cristo. No afresco de Ghirlandaio, o Batista olha as pessoas ao seu redor e, enquanto fala, sua mão indica a cruz, sinal do Messias que vem.",
    },
    {
        "number": 3,
        "title": "Alegra-te, cheia de graça!",
        "titlePt": "Alegra-te, cheia de graça!",
        "artwork": "week-3.webp",
        "artworkTitle": "Annunciazione",
        "artist": "Beato Angelico, 1426",
        "description": "A terceira semana do Advento se colore de alegria. É a alegria de Maria, que acolhe a Palavra com fé; é a alegria do anjo, que anuncia uma promessa de vida. Na obra do Beato Angelico, luz, silêncio e pureza se encontram.",
    },
    {
        "number": 4,
        "title": "Eis-me: cumpra-se a tua Palavra",
        "titlePt": "Eis-me: cumpra-se a tua Palavra",
        "artwork": "week-4.webp",
        "artworkTitle": "Madonna col Bambino e due angeli",
        "artist": "Filippo Lippi, 1460–1465",
        "description": "Estamos às portas do Natal, e o Advento nos leva a Nazaré. Ali uma jovem diz “sim” ao mistério de Deus, e a história se abre à salvação. Maria é o ventre que acolhe, a confiança que responde, a beleza que se faz disponibilidade.",
    },
    {
        "number": 5,
        "title": "Tempo de Natal",
        "titlePt": "Tempo de Natal",
        "artwork": "christmas.webp",
        "artworkTitle": "Natività di Gesù",
        "artist": "Giotto, 1303–1305",
        "description": "A Palavra se fez carne. Numa gruta, entre rostos simples e silenciosos, o Filho de Deus vem ao mundo. Não entre honras e palácios, mas entre pobreza e amor. É a luz que irrompe nas trevas.",
    },
]

# Section labels map
SECTION_LABELS_MAP = {
    "Preghiera preparatoria": "Oração preparatória",
    "Vangelo del giorno": "Evangelho do dia",
    "Commento": "Comentário",
    "Composizione del luogo": "Composição do lugar",
    "Grazia da chiedere": "Graça a pedir",
    "Meditazione del Vangelo": "Meditação do Evangelho",
    "Colloquio con il Signore": "Colóquio com o Senhor",
    "Proposito pratico per la giornata": "Propósito do dia",
    "Preghiera finale": "Oração final",
    "Intenzione di preghiera missionaria": "Intenção missionária",
}

# Section slugs stay the same
SECTION_SLUGS = {
    "Preghiera preparatoria": "preparacao",
    "Vangelo del giorno": "evangelho",
    "Commento": "comentario",
    "Composizione del luogo": "composicao",
    "Grazia da chiedere": "graca",
    "Meditazione del Vangelo": "meditacao",
    "Colloquio con il Signore": "coloquio",
    "Proposito pratico per la giornata": "proposito",
    "Preghiera finale": "oracao",
    "Intenzione di preghiera missionaria": "intencao",
}

# Specific title translations - keys must match exactly the Italian JSON titles (with encoding)
TITLE_TRANSLATIONS = {
    "I Domenica di Avvento": "1º Domingo do Advento",
    "I Settimana di Avvento \u2013 S. Andrea ap.": "1ª Semana do Advento \u2013 Santo André ap.",
    "I Settimana di Avvento": "1ª Semana do Advento",
    "II Domenica di Avvento": "2º Domingo do Advento",
    "II Settimana di Avvento": "2ª Semana do Advento",
    "Solennità dell'Immacolata Concezione": "Solene da Imaculada Conceição",
    "III Domenica di Avvento (Gaudete)": "3º Domingo do Advento (Gaudete)",
    "III Settimana di Avvento": "3ª Semana do Advento",
    "IV Domenica di Avvento": "4º Domingo do Advento",
    "IV Settimana di Avvento": "4ª Semana do Advento",
    "Natale del Signore - Messa della Notte": "Natal do Senhor - Missa da Noite",
    "Natale del Signore - Messa del Giorno": "Natal do Senhor - Missa do Dia",
    "Santo Stefano \u2013 Primo martire": "Santo Estêvão – Primeiro mártir",
    "Festa della Sacra Famiglia": "Festa da Sagrada Família",
    "Vegliate! Il Signore viene": "Vigiai! O Senhor vem",
    "Preparate la via del Signore": "Preparai o caminho do Senhor",
    "Rallegrati, piena di grazia!": "Alegra-te, cheia de graça!",
    "Eccomi: si compia la tua Parola": "Eis-me: cumpra-se a tua Palavra",
    "Tempo di Natale": "Tempo de Natal",
}

# Comprehensive translation dictionary - Italian to Portuguese
TRANSLATIONS = {
    # Common words
    "il": "o", "la": "a", "lo": "o", "l'": "",
    "un": "um", "una": "uma", "uno": "um",
    "di": "de", "da": "de", "in": "em", "per": "para",
    "con": "com", "su": "sobre", "tra": "entre", "fra": "entre",
    "e": "e", "o": "ou", "ma": "mas", "che": "que",
    "si": "se", "no": "não", "non": "não",
    "è": "é", "sono": "são", "era": "era", "fu": "foi",
    "ha": "tem", "hanno": "têm", "aveva": "tinha",
    "come": "como", "più": "mais", "meno": "menos",
    "molto": "muito", "poco": "pouco", "tutto": "todo",
    "tutti": "todos", "tutta": "toda", "tutte": "todas",
    "questo": "este", "questa": "esta", "questi": "estes",
    "quelle": "aquelas", "quello": "aquele", "quella": "aquela",
    "mio": "meu", "mia": "minha", "tuo": "teu", "tua": "tua",
    "suo": "seu", "sua": "sua", "nostro": "nosso", "nostra": "nossa",
    "vostro": "vosso", "vostra": "vossa", "loro": "deles",
    "del": "do", "della": "da", "dello": "do", "dei": "dos",
    "delle": "das", "degli": "dos", "dalle": "das",
    "al": "ao", "alla": "à", "allo": "ao", "ai": "aos",
    "alle": "às", "agli": "aos", "alle": "às",
    "dal": "do", "dalla": "da", "dallo": "do", "dai": "dos",
    "dalle": "das", "dagli": "dos", "dalle": "das",
    "sul": "no", "sulla": "na", "sullo": "no", "sui": "nos",
    "sulle": "nas", "sugli": "nos", "sulle": "nas",
    
    # Pronouns
    "io": "eu", "tu": "tu", "egli": "ele", "ella": "ela",
    "noi": "nós", "voi": "vós", "essi": "eles", "esse": "eles",
    "mi": "me", "ti": "te", "si": "se", "ci": "nos", "vi": "vos",
    "lo": "o", "la": "a", "li": "os", "le": "as", "ne": "disso",
    
    # Verbs - common forms
    "sono": "sou", "sei": "és", "è": "é", "siamo": "somos",
    "siete": "sois", "siete": "são", "era": "era", "eri": "eras",
    "era": "era", "eravamo": "éramos", "eravate": "éreis", "erano": "eram",
    "sarò": "serei", "sarai": "serás", "sarà": "será",
    "saremo": "seremos", "sarete": "sereis", "saranno": "serão",
    "ho": "tenho", "hai": "tens", "ha": "tem", "abbiamo": "temos",
    "avete": "tendes", "hanno": "têm", "avevo": "tinha",
    "avevi": "tinhas", "aveva": "tinha", "avevamo": "tínhamos",
    "avevate": "tínheis", "avevano": "tinham", "avrò": "terei",
    "avrai": "terás", "avrà": "terá", "avremo": "teremos",
    "avrete": "tereis", "avranno": "terão",
    "faccio": "faço", "fai": "faz", "fa": "faz", "facciamo": "fazemos",
    "fate": "fazem", "fanno": "fazem", "facevo": "fazia",
    "facevi": "fazias", "faceva": "fazia", "facevamo": "fazíamos",
    "facevate": "fazíeis", "facevano": "faziam", "farò": "farei",
    "farai": "farás", "farà": "fará", "faremo": "faremos",
    "farete": "fareis", "faranno": "farão",
    "vado": "vou", "vai": "vais", "va": "vai", "andiamo": "vamos",
    "andate": "ides", "vanno": "vão", "andavo": "ia",
    "andavi": "ias", "andava": "ia", "andavamo": "íamos",
    "andavate": "íeis", "andavano": "iam", "andrò": "irei",
    "andrai": "irás", "andrà": "irá", "andremo": "iremos",
    "andrete": "ireis", "andranno": "irão",
    "vengo": "venho", "vieni": "vens", "viene": "vem",
    "veniamo": "vimos", "venite": "vindes", "vengono": "vêm",
    "venivo": "vinha", "venivi": "vinhas", "veniva": "vinha",
    "venivamo": "vínhamos", "venivate": "vínheis", "venivano": "vinham",
    "verrò": "virei", "verrai": "virás", "verrà": "virá",
    "verremo": "viremos", "verrete": "vireis", "verranno": "virão",
    "dico": "digo", "dici": "dizes", "dice": "diz", "diciamo": "dizemos",
    "dite": "dizem", "dicono": "dizem", "dicevo": "dizia",
    "dicevi": "dizias", "diceva": "dizia", "dicevamo": "dizíamos",
    "dicevate": "dizíeis", "dicevano": "diziam", "dirò": "direi",
    "dirai": "dirás", "dirà": "dirá", "diremo": "diremos",
    "direte": "direis", "diranno": "dirão",
    "vedo": "vejo", "vedi": "vês", "vede": "vê", "vediamo": "vemos",
    "vedete": "vedes", "vedono": "veem", "vedevo": "via",
    "vedevi": "vias", "vedeva": "via", "vedevamo": "víamos",
    "vedevate": "víeis", "vedevano": "viam", "vedrò": "verei",
    "vedrai": "verás", "vedrà": "verá", "vedremo": "veremos",
    "vedrete": "vereis", "vedranno": "verão",
    "sento": "sinto", "senti": "sentis", "sente": "sente",
    "sentiamo": "sentimos", "sentite": "sentis", "sentono": "sentem",
    "sentivo": "sentia", "sentivi": "sentias", "sentiva": "sentia",
    "sentivamo": "sentíamos", "sentivate": "sentíeis", "sentivano": "sentiam",
    "sentirò": "sentirei", "sentirai": "sentirás", "sentirà": "sentirá",
    "sentiremo": "sentiremos", "sentirete": "sentireis", "sentiranno": "sentirão",
    "chiedo": "peço", "chiedi": "pedes", "chiede": "pede",
    "chiediamo": "pedimos", "chiedete": "pedis", "chiedono": "pedem",
    "chiedevo": "pede", "chiedevi": "pedias", "chiedeva": "pede",
    "chiedevamo": "pedíamos", "chiedevate": "pedíeis", "chiedevano": "pediam",
    "chiederò": "pedirei", "chiederai": "pedirás", "chiederà": "pedirá",
    "chiederemo": "pediremos", "chiederete": "pedireis", "chiederanno": "pedirão",
    "dò": "dou", "dai": "dás", "dà": "dá", "diamo": "damos",
    "date": "daí", "danno": "dão", "davo": "dava", "davi": "davas",
    "dava": "dava", "davamo": "dávamos", "davate": "dáveis", "davano": "davam",
    "darò": "darei", "darai": "darás", "darà": "dará",
    "daremo": "daremos", "darete": "dareis", "daranno": "darão",
    "faccio": "faço", "fai": "faz", "fa": "faz", "facciamo": "fazemos",
    "fate": "fazem", "fanno": "fazem", "facevo": "fazia",
    "facevi": "fazias", "faceva": "fazia", "facevamo": "fazíamos",
    "facevate": "fazíeis", "facevano": "faziam", "farò": "farei",
    "farai": "farás", "farà": "fará", "faremo": "faremos",
    "farete": "fareis", "faranno": "farão",
    "sto": "estou", "stai": "estás", "sta": "está", "stiamo": "estamos",
    "state": "estais", "stanno": "estão", "stavo": "estava",
    "stavi": "estavas", "stava": "estava", "stavamo": "estávamos",
    "stavate": "estáveis", "stavano": "estavam", "starò": "estarei",
    "starai": "estarás", "starà": "estará", "staremo": "estaremos",
    "starete": "estareis", "staranno": "estarão",
    "penso": "penso", "pensi": "pensas", "pensa": "pensa",
    "pensiamo": "pensamos", "pensate": "pensais", "pensano": "pensam",
    "pensavo": "pensava", "pensavi": "pensavas", "pensava": "pensava",
    "pensavamo": "pensávamos", "pensavate": "pensáveis", "pensavano": "pensavam",
    "penserò": "pensarei", "penserai": "pensarás", "penserà": "pensará",
    "penseremo": "pensaremos", "penserete": "pensareis", "penseranno": "pensarão",
    "parlo": "falo", "parli": "falas", "parla": "fala",
    "parliamo": "falamos", "parlate": "falais", "parlano": "falam",
    "parlavo": "falava", "parlavi": "falavas", "parlava": "falava",
    "parlavamo": "falávamos", "parlavate": "faláveis", "parlavano": "falavam",
    "parlerò": "falarei", "parlerai": "falarás", "parlerà": "falará",
    "parleremo": "falaremos", "parlerete": "falareis", "parleranno": "falarão",
    "ascolto": "escuto", "ascolti": "escutas", "ascolta": "escuta",
    "ascoltiamo": "escutamos", "ascoltate": "escutais", "ascoltano": "escutam",
    "ascoltavo": "escutava", "ascoltavi": "escutavas", "ascoltava": "escutava",
    "ascoltavamo": "escutávamos", "ascoltavate": "escutáveis", "ascoltavano": "escutavam",
    "ascolterò": "escutarei", "ascolterai": "escutarás", "ascolterà": "escutará",
    "ascolteremo": "escutaremos", "ascolterete": "escutareis", "ascolteranno": "escutarão",
    "guardo": "olho", "guardi": "olhas", "guarda": "olha",
    "guardiamo": "olhamos", "guardate": "olhais", "guardano": "olham",
    "guardavo": "olhava", "guardavi": "olhavas", "guardava": "olhava",
    "guardavamo": "olhávamos", "guardavate": "olháveis", "guardavano": "olhavam",
    "guarderò": "olharei", "guarderai": "olharás", "guarderà": "olhará",
    "guarderemo": "olharemos", "guarderete": "olhareis", "guarderanno": "olharão",
    "amo": "amo", "ami": "amas", "ama": "ama", "amiamo": "amamos",
    "amate": "amais", "amano": "amam", "amavo": "amava",
    "amavi": "amavas", "amava": "amava", "amavamo": "amávamos",
    "amavate": "amáveis", "amavano": "amavam", "amerò": "amarei",
    "amerai": "amarás", "amerà": "amará", "ameremo": "amaremos",
    "amerete": "amareis", "ameranno": "amarão",
    
    # Religious terms
    "Signore": "Senhor", "Gesù": "Jesus", "Cristo": "Cristo",
    "Dio": "Deus", "Padre": "Pai", "Figlio": "Filho",
    "Spirito Santo": "Espírito Santo", "Madonna": "Mãe de Deus",
    "Maria": "Maria", "Giuseppe": "José", "Giovanni": "João",
    "Pietro": "Pedro", "Paolo": "Paulo", "Andrea": "André",
    "chiesa": "igreja", "chiese": "igrejas", "parrocchia": "paróquia",
    "prete": "padre", "prete": "sacerdote", "vescovo": "bispo",
    "papa": "papa", "santo": "santo", "santa": "santa",
    "santi": "santos", "sante": "santas", "sancto": "santo",
    "angelo": "anjo", "angeli": "anjos", "arcangelo": "arcanjo",
    "diavolo": "diabo", "demonio": "demônio", "inferno": "inferno",
    "paradiso": "paraíso", "cielo": "céu", "terra": "terra",
    "mondo": "mundo", "vita": "vida", "morte": "morte",
    "risurrezione": "ressurreição", "vita eterna": "vida eterna",
    "salvezza": "salvação", "redenzione": "redenção",
    "grazia": "graça", "grazie": "graças", "benedizione": "bênção",
    "benedire": "abençoar", "benedetto": "abençoado", "benedetta": "abençoada",
    "peccato": "pecado", "peccati": "pecados", "peccatore": "pecador",
    "pentimento": "arrependimento", "confessione": "confissão",
    "assoluzione": "absolvição", "penitenza": "penitência",
    "eucaristia": "eucaristia", "comunione": "comunhão",
    "messa": "missa", "messe": "missas", "altare": "altar",
    "ostia": "hóstia", "vino": "vinho", "pane": "pão",
    "corpo": "corpo", "sangue": "sangue", "anima": "alma",
    "cuore": "coração", "mente": "mente", "volontà": "vontade",
    "fede": "fé", "speranza": "esperança", "carità": "caridade",
    "amore": "amor", "pace": "paz", "gioia": "alegria",
    "sofferenza": "sofrimento", "dolore": "dor", "lacrime": "lágrimas",
    "preghiera": "oração", "pregare": "orar", "pregavo": "orava",
    "preghiamo": "oramos", "pregate": "orai", "pregano": "oram",
    "ascolta": "escuta", "ascolto": "escuto", "ascolti": "escutas",
    "parla": "fala", "parlo": "falo", "parli": "falas",
    "chiama": "chama", "chiamo": "chamo", "chiami": "chamas",
    "viene": "vem", "vengo": "venho", "vieni": "vens",
    "va": "vai", "vado": "vou", "vai": "vais",
    "rimani": "fica", "resto": "fico", "resta": "fica",
    "apri": "abre", "apro": "abro", "apre": "abre",
    "chiudi": "fecha", "chiudo": "fecho", "chiude": "fecha",
    "dona": "dá", "do": "dou", "dai": "dás", "dà": "dá",
    "ricevi": "recebe", "ricevo": "recebo", "riceve": "recebe",
    "porta": "traz", "porto": "trago", "porti": "trazes",
    "porta": "porta", "porte": "portas", "portiamo": "trazemos",
    "trovi": "encontra", "trovo": "encontro", "trova": "encontra",
    "cerca": "procura", "cerco": "procuro", "cerchi": "procuras",
    "trova": "encontra", "trovano": "encontram",
    "vedi": "vê", "vedo": "vejo", "vede": "vê",
    "guardi": "olha", "guardo": "olho", "guarda": "olha",
    "senti": "sente", "sento": "sinto", "sente": "sente",
    "tocca": "toca", "tocco": "toco", "tocca": "toca",
    "stringi": "aperta", "stringo": "aperto", "stringe": "aperta",
    "abbracci": "abraça", "abbraccio": "abraço", "abbraccia": "abraça",
    "bacia": "beija", "bacio": "beijo", "bacia": "beija",
    "benedici": "abençoa", "benedico": "abençoo", "benedice": "abençoa",
    "ringrazia": "agradece", "ringrazio": "agradeço", "ringrazia": "agradece",
    "loda": "louva", "lodo": "louvo", "loda": "louva",
    "gloria": "glória", "gloria a Dio": "glória a Deus",
    "amen": "amém", "alleluia": "aleluia", "osanna": "hosana",
    "kyrie eleison": "Senhor, tem piedade",
    "christe eleison": "Cristo, tem piedade",
    "agnus dei": "cordeiro de Deus",
    "dona nobis pacem": "dai-nos a paz",
    
    # Time expressions
    "oggi": "hoje", "domani": "amanhã", "ieri": "ontem",
    "ora": "agora", "adesso": "agora", "poi": "depois",
    "prima": "primeiro", "dopo": "depois", "sempre": "sempre",
    "mai": "nunca", "spesso": "frequentemente", "a volte": "às vezes",
    "ogni giorno": "todos os dias", "ogni settimana": "toda semana",
    "ogni mese": "todo mês", "ogni anno": "todo ano",
    "un giorno": "um dia", "due giorni": "dois dias",
    "una settimana": "uma semana", "un mese": "um mês",
    "un anno": "um ano", "oggi": "hoje",
    "mattina": "manhã", "sera": "tarde/noite", "notte": "noite",
    "mezzogiorno": "meio-dia", "mezzanotte": "meia-noite",
    "alba": "aurora", "tramonto": "pôr do sol",
    "primavera": "primavera", "estate": "verão",
    "autunno": "outono", "inverno": "inverno",
    "gennaio": "janeiro", "febbraio": "fevereiro", "marzo": "março",
    "aprile": "abril", "maggio": "maio", "giugno": "junho",
    "luglio": "julho", "agosto": "agosto", "settembre": "setembro",
    "ottobre": "outubro", "novembre": "novembro", "dicembre": "dezembro",
    "lunedì": "segunda-feira", "martedì": "terça-feira",
    "mercoledì": "quarta-feira", "giovedì": "quinta-feira",
    "venerdì": "sexta-feira", "sabato": "sábado", "domenica": "domingo",
    
    # Adjectives/Adverbs
    "buono": "bom", "buona": "boa", "buoni": "bons", "buone": "boas",
    "cattivo": "mau", "cattiva": "má", "cattivi": "maus", "cattive": "mãs",
    "bello": "bonito", "bella": "bonita", "belli": "bonitos", "belle": "bonitas",
    "brutto": "feio", "brutta": "feia", "brutti": "feios", "brutte": "feias",
    "grande": "grande", "piccolo": "pequeno", "piccola": "pequena",
    "nuovo": "novo", "nuova": "nova", "nuovi": "novos", "nuove": "novas",
    "vecchio": "velho", "vecchia": "velha", "vecchi": "velhos", "vecchie": "velhas",
    "giovane": "jovem", "giovani": "jovens", "anziano": "idoso",
    "forte": "forte", "debole": "fraco", "ricco": "rico", "povero": "pobre",
    "saggio": "sábio", "stolto": "tolo", "giusto": "justo", "ingiusto": "injusto",
    "vero": "verdadeiro", "falso": "falso", "certo": "certo", "sbagliato": "errado",
    "facile": "fácil", "difficile": "difícil", "possibile": "possível",
    "impossibile": "impossibile", "necessario": "necessário",
    "importante": "importante", "utile": "útil", "inutile": "inútil",
    "pronto": "pronto", "preparato": "preparado", "preparata": "preparada",
    "libero": "livre", "occupato": "ocupado", "vuoto": "vazio",
    "pieno": "cheio", "aperto": "aberto", "chiuso": "fechato",
    "acceso": "aceso", "spento": "apagato", "chiaro": "claro",
    "scuro": "escuro", "luminoso": "luminoso", "buio": "escuro",
    "caldo": "quente", "freddo": "frio", "tiepido": "morno",
    "asciutto": "seco", "bagnato": "molhado", "umido": "úmido",
    "pulito": "limpo", "sporco": "sujo", "ordinato": "organizado",
    "disordinato": "desorganizado", "sano": "saudável", "malato": "doente",
    "vivo": "vivo", "morto": "morto", "sveglio": "acordado",
    "addormentato": "adormecido", "stanco": "cansado", "riposato": "descansado",
    "felice": "feliz", "triste": "triste", "contento": "contente",
    "preoccupato": "preocupado", "tranquillo": "tranquilo",
    "nervoso": "nervoso", "calmo": "calmo", "ansioso": "ansioso",
    "paura": "medo", "coraggio": "coragem", "timido": "tímido",
    "audace": "audaz", "umile": "humilde", "orgoglioso": "orgulhoso",
    "generoso": "generoso", "avaro": "avaro", "onesto": "honesto",
    "bugiardo": "mentiroso", "fedele": "fiel", "infedele": "infiel",
    "leale": "leal", "sleale": "desleal", "giusto": "justo",
    "paziente": "paciente", "impaziente": "impaciente",
    "gentile": "gentil", "scortese": "grosseiro", "educato": "educado",
    "maleducato": "mal-educato", "simpatico": "simpático",
    "antipatico": "antipático", "divertente": "divertido",
    "noioso": "chato", "interessante": "interessante",
    "importante": "importante", "necessario": "necessário",
    "urgente": "urgente", "immediato": "imediato",
    "lento": "lento", "veloce": "rápido", "presto": "logo",
    "tardi": "tarde", "presto": "cedo", "tempo": "tempo",
    "ora": "hora", "minuto": "minuto", "secondo": "segundo",
    "giorno": "dia", "notte": "noite", "settimana": "semana",
    "mese": "mês", "anno": "anno", "secolo": "século",
    "millennio": "milênio", "eternità": "eternidade",
    
    # Common phrases
    "in quel tempo": "naquele tempo",
    "in quel momento": "naquele momento",
    "in quel giorno": "naquele dia",
    "in quella notte": "naquela noite",
    "in quella casa": "naquela casa",
    "in quella città": "naquela cidade",
    "in quel luogo": "naquele lugar",
    "per la strada": "pela estrada",
    "per la via": "pelo caminho",
    "sul monte": "no monte",
    "sul mare": "no mar",
    "nel deserto": "no deserto",
    "nel tempio": "no templo",
    "nella sinagoga": "na sinagoga",
    "in Galilea": "na Galileia",
    "in Giudea": "na Judeia",
    "a Gerusalemme": "em Jerusalém",
    "a Nazaret": "em Nazaré",
    "a Betlemme": "em Belém",
    "sul lago": "no lago",
    "sul fiume": "no rio",
    "sul pozzo": "no poço",
    "all'ombra": "na sombra",
    "al sole": "ao sol",
    "al buio": "no escuro",
    "alla luce": "à luz",
    "alla porta": "à porta",
    "alla finestra": "à janela",
    "sul tetto": "no telhado",
    "in alto": "no alto", "in basso": "em baixo",
    "a destra": "à direita", "a sinistra": "à esquerda",
    "davanti": "à frente", "dietro": "atrás",
    "sopra": "em cima", "sotto": "embaixo",
    "dentro": "dentro", "fuori": "fora",
    "vicino": "perto", "lontano": "longe",
    "insieme": "juntos", "separati": "separados",
    "unito": "unido", "diviso": "dividido",
    "intero": "inteiro", "metà": "metade",
    "tutto": "todo", "niente": "nada",
    "qualcosa": "algo", "qualcuno": "alguém",
    "nessuno": "ninguém", "ognuno": "cada um",
    "ciascuno": "cada", "altro": "outro",
    "stesso": "mesmo", "diverso": "diferente",
    "nuovo": "novo", "vecchio": "velho",
    "primo": "primeiro", "ultimo": "último",
    "secondo": "segundo", "terzo": "terceiro",
    "quarto": "quarto", "quinto": "quinto",
    "sesto": "sexto", "settimo": "sétimo",
    "ottavo": "oitavo", "nono": "nono",
    "decimo": "décimo", "centesimo": "centésimo",
    "millesimo": "milésimo",
}

def translate_text(text: str) -> str:
    """Translate Italian text to Portuguese using the dictionary."""
    if not text:
        return text
    
    # Fix common encoding issues first
    text = text.replace('\u00e0', 'à').replace('\u00e8', 'è').replace('\u00e9', 'é')
    text = text.replace('\u00ec', 'ì').replace('\u00f2', 'ò').replace('\u00f9', 'ù')
    text = text.replace('\u2019', "'").replace('\u2018', "'")
    text = text.replace('\u201c', '"').replace('\u201d', '"')
    text = text.replace('\u2013', '-').replace('\u2014', '-')
    text = text.replace('\u2026', '...')
    text = text.replace('«', '"').replace('»', '"')
    text = text.replace('‘', "'").replace('’', "'")
    text = text.replace('“', '"').replace('”', '"')
    
    # Sort translations by length descending to match longer phrases first
    sorted_translations = sorted(TRANSLATIONS.items(), key=lambda x: -len(x[0]))
    
    # Apply translations
    result = text
    for it, pt in sorted_translations:
        if len(it) <= 3:
            # Use word boundaries for short words
            result = re.sub(r'\b' + re.escape(it) + r'\b', pt, result, flags=re.IGNORECASE)
        else:
            result = result.replace(it, pt)
    
    # Fix capitalization at sentence start
    result = re.sub(r'(^|[.!?]\s+)([a-z])', lambda m: m.group(1) + m.group(2).upper(), result)
    
    # Fix common issues
    result = result.replace(' o o ', ' ou ').replace(' e e ', ' e ')
    result = result.replace('  ', ' ').strip()
    
    return result

def translate_title(title: str) -> str:
    """Translate meditation title using exact matches first, then general translation."""
    if not title:
        return title
    
    # First check exact title translations
    if title in TITLE_TRANSLATIONS:
        return TITLE_TRANSLATIONS[title]
    
    # Otherwise use general translation
    return translate_text(title)

def translate_paragraphs(paragraphs):
    """Translate a list of paragraph objects."""
    translated = []
    for para in paragraphs:
        if isinstance(para, dict):
            translated.append({
                "kind": para["kind"],
                "text": translate_text(para["text"])
            })
        else:
            translated.append({
                "kind": "text",
                "text": translate_text(para)
            })
    return translated

# Process each Italian meditation
translated_days = []
for it_day in it_data["days"]:
    # Check if we already have Portuguese content for this date
    pt_day = pt_by_date.get(it_day["date"])
    
    if pt_day:
        # Use existing Portuguese content
        translated_days.append(pt_day)
        continue
    
    # Translate title
    title_pt = translate_title(it_day["title"])
    
    # Translate gospel ref
    gospel_ref_pt = translate_text(it_day["gospelRef"])
    
    # Translate excerpt
    excerpt_pt = translate_text(it_day["excerpt"])
    
    # Translate weekday
    weekday_pt = it_day["weekday"]
    for it, pt in {"Domenica": "Domingo", "Lunedì": "Segunda-feira", "Martedì": "Terça-feira",
                   "Mercoledì": "Quarta-feira", "Giovedì": "Quinta-feira", "Venerdì": "Sexta-feira",
                   "Sabato": "Sábado"}.items():
        weekday_pt = weekday_pt.replace(it, pt)
    
    # Build date label
    month_pt = "novembro" if it_day["month"] == 11 else "dezembro"
    date_label = f"{it_day['day']} de {month_pt}"
    
    # Translate sections
    sections_pt = []
    for section in it_day["sections"]:
        section_title_pt = SECTION_LABELS_MAP.get(section["title"], translate_text(section["title"]))
        label_pt = SECTION_LABELS_MAP.get(section["title"], translate_text(section["title"]))
        slug = SECTION_SLUGS.get(section["title"], section["slug"])
        
        section_pt = {
            "number": section["number"],
            "slug": slug,
            "title": section_title_pt,
            "label": label_pt,
            "paragraphs": translate_paragraphs(section.get("paragraphs", []))
        }
        
        if "list" in section:
            section_pt["list"] = [translate_text(item) for item in section["list"]]
        
        sections_pt.append(section_pt)
    
    # Create Portuguese ID
    id_pt = it_day["id"].replace("-giorno", "-dia").replace("-notte", "-noite")
    
    translated_days.append({
        "id": id_pt,
        "date": it_day["date"],
        "weekday": weekday_pt,
        "day": it_day["day"],
        "month": it_day["month"],
        "dateLabel": date_label,
        "title": title_pt,
        "week": it_day["week"],
        "season": it_day["season"],
        "gospelRef": gospel_ref_pt,
        "excerpt": excerpt_pt,
        "minutes": it_day["minutes"],
        "words": it_day["words"],
        "sections": sections_pt,
    })

# Source info
SOURCE_PT = {
    "title": "Deus vem ao teu encontro",
    "subtitle": "Meditações diárias para viver o Advento e o Natal 2026",
    "publisher": "Comunidade Missionária de Villaregia",
    "copyright": "© 2026 Comunidade Missionária de Villaregia",
    "website": "https://www.villaregia.org",
    "pdf": "ebook/ebook_Avvento_26_pt.pdf",
}

# Write output
output = {
    "source": SOURCE_PT,
    "weeks": WEEKS_PT,
    "days": translated_days
}

with open(PT_JSON, "w", encoding="utf-8") as f:
    json.dump(output, f, ensure_ascii=False, indent=2)

print(f"Translated {len(translated_days)} meditations to {PT_JSON}")
for day in translated_days:
    print(f"  {day['date']}  {day['weekday']:<14}  {day['title'][:48]:<50}  {day['minutes']:>2} min  {len(day['sections'])} seções")