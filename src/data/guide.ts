export interface MethodStep {
  number: number;
  title: string;
  italian: string;
  text: string;
}

export const methodIntro = [
  "O método de Santo Inácio de Loyola não é um conjunto de regras rígidas, mas um caminho para envolver mente, coração e vontade no encontro com Deus. Ele ajuda a dar ordem ao tempo de oração, a cultivar a interioridade e a transformar a meditação em vida concreta.",
  "Cada meditação deste Advento segue dez passos simples. Não é preciso cumprir tudo com pressa: escolha o ritmo que permitir ao coração escutar. O mais importante não é terminar a página, mas deixar que a Palavra encontre a sua vida."
];

export const methodSteps: MethodStep[] = [
  {
    number: 1,
    title: "Preparação",
    italian: "Preghiera preparatoria",
    text: "Reconheça que está prestes a encontrar Deus. Peça que ele guie seus pensamentos e acenda o seu coração, para que este tempo seja verdadeiramente fecundo."
  },
  {
    number: 2,
    title: "Evangelho do dia",
    italian: "Vangelo del giorno",
    text: "Leia o trecho com calma, mais de uma vez se possível. Deixe as palavras ressoarem dentro de você, como uma voz viva que interpela a sua história. Não tente entender tudo de imediato: acolha com escuta e fé."
  },
  {
    number: 3,
    title: "Comentário",
    italian: "Commento",
    text: "A reflexão do dia ajuda a compreender melhor o texto e a rezar com ele. Não é uma explicação para estudar, mas um convite a deixar-se tocar, iluminar e guiar pelo Evangelho na vida concreta."
  },
  {
    number: 4,
    title: "Composição do lugar",
    italian: "Composizione del luogo",
    text: "Use a imaginação para “ver” a cena do Evangelho. Entrar no relato como se estivesse presente permite perceber detalhes e sentir-se parte da história sagrada."
  },
  {
    number: 5,
    title: "Graça a pedir",
    italian: "Grazia da chiedere",
    text: "Expresse com simplicidade aquilo de que precisa para o seu caminho: paz, luz para compreender, força para mudar. Este pedido se torna o fio condutor da meditação."
  },
  {
    number: 6,
    title: "Meditação do Evangelho",
    italian: "Meditazione del Vangelo",
    text: "Releia o trecho, detendo-se nas palavras ou imagens que o tocam. Procure acolher a mensagem que o Senhor tem para você hoje. As perguntas propostas ajudam a levar a Palavra à vida."
  },
  {
    number: 7,
    title: "Colóquio com o Senhor",
    italian: "Colloquio con il Signore",
    text: "Fale com Jesus como falaria com um amigo de confiança. Conte-lhe o que sente, peça luz para o que não compreende, agradeça o bem recebido ou suplique nas dificuldades."
  },
  {
    number: 8,
    title: "Propósito do dia",
    italian: "Proposito pratico per la giornata",
    text: "Não pare nas boas ideias: traduza a meditação em um compromisso concreto para a sua jornada. Um pequeno gesto de caridade, uma palavra gentil, um ato de confiança. Será o sinal de que o Evangelho está se tornando vida."
  },
  {
    number: 9,
    title: "Oração final",
    italian: "Preghiera finale",
    text: "Agradeça a Deus pelo tempo passado com ele na escuta e na meditação da sua Palavra."
  },
  {
    number: 10,
    title: "Intenção missionária",
    italian: "Intenzione di preghiera missionaria",
    text: "Conclua apresentando ao Senhor e a Maria uma situação particular, para que cada povo possa encontrar o amor de Deus por meio do anúncio e da presença da Igreja."
  }
];

export const readingTips = [
  {
    title: "Escolha um horário",
    text: "A regularidade ajuda o coração a se abrir. Pode ser ao acordar, no silêncio da noite ou em uma pausa do dia."
  },
  {
    title: "Crie um espaço",
    text: "Um lugar tranquilo, uma vela, uma imagem ou simplesmente o celular em modo silencioso podem ajudar a recolher-se."
  },
  {
    title: "Não tenha pressa",
    text: "Se uma palavra tocar você, pare. Repita-a, deixe-a ressoar. A meditação não é uma corrida de leitura."
  },
  {
    title: "Leve para a vida",
    text: "O propósito do dia é parte da oração. Um gesto concreto transforma a Palavra em encontro real com os outros."
  }
];
