import type { Language } from "../types";

export interface MethodStep {
  number: number;
  title: string;
  italian: string;
  text: string;
}

interface LocalizedStep {
  number: number;
  title: { pt: string; it: string };
  italian: string;
  text: { pt: string; it: string };
}

const methodIntroData: Record<Language, string[]> = {
  pt: [
    "O método de Santo Inácio de Loyola não é um conjunto de regras rígidas, mas um caminho para envolver mente, coração e vontade no encontro com Deus. Ele ajuda a dar ordem ao tempo de oração, a cultivar a interioridade e a transformar a meditação em vida concreta.",
    "Cada meditação deste Advento segue dez passos simples. Não é preciso cumprir tudo com pressa: escolha o ritmo que permitir ao coração escutar. O mais importante não é terminar a página, mas deixar que a Palavra encontre a sua vida."
  ],
  it: [
    "Il metodo di Sant'Ignazio di Loyola non è un insieme di regole rigide, ma un cammino per coinvolgere mente, cuore e volontà nell'incontro con Dio. Aiuta a dare ordine al tempo di preghiera, a coltivare l'interiorità e a trasformare la meditazione in vita concreta.",
    "Ogni meditazione di questo Avvento segue dieci passi semplici. Non è necessario compiere tutto in fretta: scegli il ritmo che permette al cuore di ascoltare. La cosa più importante non è terminare la pagina, ma lasciare che la Parola incontri la tua vita."
  ]
};

const methodStepsData: LocalizedStep[] = [
  {
    number: 1,
    title: { pt: "Preparação", it: "Preparazione" },
    italian: "Preghiera preparatoria",
    text: {
      pt: "Reconheça que está prestes a encontrar Deus. Peça que ele guie seus pensamentos e acenda o seu coração, para que este tempo seja verdadeiramente fecundo.",
      it: "Riconosci che stai per incontrare Dio. Chiedigli di guidare i tuoi pensieri e di accendere il tuo cuore, perché questo tempo sia davvero fecondo."
    }
  },
  {
    number: 2,
    title: { pt: "Evangelho do dia", it: "Vangelo del giorno" },
    italian: "Vangelo del giorno",
    text: {
      pt: "Leia o trecho com calma, mais de uma vez se possível. Deixe as palavras ressoarem dentro de você, como uma voz viva que interpela a sua história. Não tente entender tudo de imediato: acolha com escuta e fé.",
      it: "Leggi il brano con calma, più di una volta se possibile. Lascia che le parole risuonino dentro di te, come una voce viva che interpella la tua storia. Non cercare di capire tutto subito: accogli con ascolto e fede."
    }
  },
  {
    number: 3,
    title: { pt: "Comentário", it: "Commento" },
    italian: "Commento",
    text: {
      pt: "A reflexão do dia ajuda a compreender melhor o texto e a rezar com ele. Não é uma explicação para estudar, mas um convite a deixar-se tocar, iluminar e guiar pelo Evangelho na vida concreta.",
      it: "La riflessione del giorno aiuta a comprendere meglio il testo e a pregare con esso. Non è una spiegazione da studiare, ma un invito a lasciarsi toccare, illuminare e guidare dal Vangelo nella vita concreta."
    }
  },
  {
    number: 4,
    title: { pt: "Composição do lugar", it: "Composizione del luogo" },
    italian: "Composizione del luogo",
    text: {
      pt: "Use a imaginação para “ver” a cena do Evangelho. Entrar no relato como se estivesse presente permite perceber detalhes e sentir-se parte da história sagrada.",
      it: "Usa l'immaginazione per «vedere» la scena del Vangelo. Entrare nel racconto come se fossi presente permette di cogliere dettagli e di sentirti parte della storia sacra."
    }
  },
  {
    number: 5,
    title: { pt: "Graça a pedir", it: "Grazia da chiedere" },
    italian: "Grazia da chiedere",
    text: {
      pt: "Expresse com simplicidade aquilo de que precisa para o seu caminho: paz, luz para compreender, força para mudar. Este pedido se torna o fio condutor da meditação.",
      it: "Esprimi con semplicità ciò di cui hai bisogno per il tuo cammino: pace, luce per comprendere, forza per cambiare. Questa richiesta diventa il filo conduttore della meditazione."
    }
  },
  {
    number: 6,
    title: { pt: "Meditação do Evangelho", it: "Meditazione del Vangelo" },
    italian: "Meditazione del Vangelo",
    text: {
      pt: "Releia o trecho, detendo-se nas palavras ou imagens que o tocam. Procure acolher a mensagem que o Senhor tem para você hoje. As perguntas propostas ajudam a levar a Palavra à vida.",
      it: "Rileggi il brano, soffermandoti sulle parole o sulle immagini che ti toccano. Cerca di accogliere il messaggio che il Signore ha per te oggi. Le domande proposte aiutano a portare la Parola nella vita."
    }
  },
  {
    number: 7,
    title: { pt: "Colóquio com o Senhor", it: "Colloquio con il Signore" },
    italian: "Colloquio con il Signore",
    text: {
      pt: "Fale com Jesus como falaria com um amigo de confiança. Conte-lhe o que sente, peça luz para o que não compreende, agradeça o bem recebido ou suplique nas dificuldades.",
      it: "Parla con Gesù come parleresti con un amico fidato. Raccontagli ciò che senti, chiedi luce per ciò che non comprendi, ringrazia per il bene ricevuto o supplica nelle difficoltà."
    }
  },
  {
    number: 8,
    title: { pt: "Propósito do dia", it: "Proposito della giornata" },
    italian: "Proposito pratico per la giornata",
    text: {
      pt: "Não pare nas boas ideias: traduza a meditação em um compromisso concreto para a sua jornada. Um pequeno gesto de caridade, uma palavra gentil, um ato de confiança. Será o sinal de que o Evangelho está se tornando vida.",
      it: "Non fermarti alle buone idee: traduci la meditazione in un impegno concreto per la tua giornata. Un piccolo gesto di carità, una parola gentile, un atto di fiducia. Sarà il segno che il Vangelo sta diventando vita."
    }
  },
  {
    number: 9,
    title: { pt: "Oração final", it: "Preghiera finale" },
    italian: "Preghiera finale",
    text: {
      pt: "Agradeça a Deus pelo tempo passado com ele na escuta e na meditação da sua Palavra.",
      it: "Ringrazia Dio per il tempo passato con lui nell'ascolto e nella meditazione della sua Parola."
    }
  },
  {
    number: 10,
    title: { pt: "Intenção missionária", it: "Intenzione missionaria" },
    italian: "Intenzione di preghiera missionaria",
    text: {
      pt: "Conclua apresentando ao Senhor e a Maria uma situação particular, para que cada povo possa encontrar o amor de Deus por meio do anúncio e da presença da Igreja.",
      it: "Concludi presentando al Signore e a Maria una situazione particolare, perché ogni popolo possa incontrare l'amore di Dio attraverso l'annuncio e la presenza della Chiesa."
    }
  }
];

interface LocalizedTip {
  title: { pt: string; it: string };
  text: { pt: string; it: string };
}

const readingTipsData: LocalizedTip[] = [
  {
    title: { pt: "Escolha um horário", it: "Scegli un orario" },
    text: {
      pt: "A regularidade ajuda o coração a se abrir. Pode ser ao acordar, no silêncio da noite ou em uma pausa do dia.",
      it: "La regolarità aiuta il cuore ad aprirsi. Può essere al risveglio, nel silenzio della notte o in una pausa della giornata."
    }
  },
  {
    title: { pt: "Crie um espaço", it: "Crea uno spazio" },
    text: {
      pt: "Um lugar tranquilo, uma vela, uma imagem ou simplesmente o celular em modo silencioso podem ajudar a recolher-se.",
      it: "Un luogo tranquillo, una candela, un'immagine o semplicemente il telefono in modalità silenziosa possono aiutarti a raccoglierti."
    }
  },
  {
    title: { pt: "Não tenha pressa", it: "Non avere fretta" },
    text: {
      pt: "Se uma palavra tocar você, pare. Repita-a, deixe-a ressoar. A meditação não é uma corrida de leitura.",
      it: "Se una parola ti tocca, fermati. Ripetila, lasciala risuonare. La meditazione non è una corsa di lettura."
    }
  },
  {
    title: { pt: "Leve para a vida", it: "Portala nella vita" },
    text: {
      pt: "O propósito do dia é parte da oração. Um gesto concreto transforma a Palavra em encontro real com os outros.",
      it: "Il proposito del giorno fa parte della preghiera. Un gesto concreto trasforma la Parola in incontro reale con gli altri."
    }
  }
];

export function getMethodIntro(lang: Language): string[] {
  return methodIntroData[lang];
}

export function getMethodSteps(lang: Language): MethodStep[] {
  return methodStepsData.map((step) => ({
    number: step.number,
    title: step.title[lang],
    italian: lang === "pt" ? step.italian : "",
    text: step.text[lang]
  }));
}

export function getReadingTips(lang: Language): { title: string; text: string }[] {
  return readingTipsData.map((tip) => ({
    title: tip.title[lang],
    text: tip.text[lang]
  }));
}
