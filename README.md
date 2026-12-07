# CMV Meditações

Aplicativo católico de oração para o **Advento e o Natal de 2026**, construído
com Vue 3, Vite e TypeScript. O conteúdo diário vem do livreto
`ebook/ebook_Avvento_26.pdf`, da Comunidade Missionária de Villaregia.

## O que o aplicativo oferece

- **30 meditações diárias**, de 29 de novembro a 27 de dezembro de 2026,
  incluindo as duas Missas do Natal.
- **Leitura em voz alta** com a API de síntese de voz do navegador, voz
  italiana/portuguesa quando disponível e controles de trecho, pausa e velocidade.
- **Progresso gamificado**: sequência de dias, coroa do Advento, calendário,
  medalhas e celebração ao concluir cada encontro.
- **Modo livre** para abrir encontros futuros, além do bloqueio normal por data.
- **Favoritos**, tamanho de texto, tema claro/escuro/sistema e preferências de
  áudio.
- **Suporte a idiomas**: Português e Italiano — escolha na tela de boas-vindas
  ou altere depois no Perfil. O conteúdo das meditações e o áudio se adaptam ao
  idioma selecionado.
- **PWA instalável** e funcionamento offline após o primeiro acesso.

A interface está disponível em português e italiano. O conteúdo das meditações
inclui o texto original em italiano e a versão traduzida em português.

## Rodando o projeto

Requisitos: Node.js 20 ou superior.

```bash
npm install
npm run dev
```

O servidor de desenvolvimento abre em `http://localhost:5173`.

### Build de produção

```bash
npm run build
npm run preview
```

O resultado fica em `dist/`.

### Verificação de tipos

```bash
npm run type-check
```

## Conteúdo

O aplicativo suporta dois idiomas, cada um com seu próprio arquivo de meditações:

- **Italiano** (`src/data/meditations.json`): gerado a partir de
  `ebook/ebook_Avvento_26_it.pdf` pelo script `scripts/extract-content.py`.
- **Português** (`src/data/meditations_pt.json`): gerado a partir de
  `ebook/ebook_Avvento_26_pt.pdf` pelo script `scripts/extract-content-pt.py`.

Para regerar o conteúdo é preciso ter o `pdftotext` (Poppler) disponível no `PATH`:

```bash
npm run extract        # italiano
npm run extract:pt     # português
```

Os scripts removem cabeçalhos e números de página, recompõem parágrafos quebrados
entre páginas, separam as dez seções de cada meditação e descartam as páginas
institucionais que vêm depois do último dia.

As artes das semanas foram extraídas do próprio PDF e convertidas para WebP em
`public/images/`.

## Estrutura

```text
src/
  components/     componentes reutilizáveis (player, coroa, modais, etc.)
  composables/    estado global, áudio e notificações
  data/           conteúdo extraído e guia do método inaciano
  router/         rotas do aplicativo
  styles/         estilos globais e temas
  utils/          helpers de data
  views/          telas do aplicativo
scripts/
  extract-content.py
public/
  icons/          ícones PWA
  images/         artes das semanas
ebook/
  ebook_Avvento_26.pdf
```

## Rotas

| Rota | Tela |
| --- | --- |
| `/` | Encontro de hoje |
| `/caminho` | Caminho completo por semanas |
| `/progresso` | Progresso, calendário e conquistas |
| `/perfil` | Preferências e favoritos |
| `/meditacao/:id` | Leitura e áudio de uma meditação |
| `/guia` | Método de oração em dez passos |
| `/sobre` | Fonte, créditos e privacidade |
| `/boas-vindas` | Primeiro acesso |

## Privacidade

Não há backend, conta ou rastreamento. Nome, progresso, favoritos e
preferências ficam no `localStorage` do dispositivo e podem ser apagados no
perfil.

## Créditos

- Conteúdo original: **Comunità Missionaria di Villaregia** —
  [villaregia.org](https://www.villaregia.org).
- Obras de arte sacra em domínio público: Giotto, Ghirlandaio, Beato Angelico,
  Filippo Lippi e Lytras Nikiphoros.
- Este aplicativo não tem fins comerciais e foi feito para uso pessoal de
  oração.

## Deploy

O build é totalmente estático. Publique a pasta `dist/` em qualquer hospedagem
estática (Netlify, Vercel, GitHub Pages, Cloudflare Pages). Para evitar erros
de rota ao recarregar, mantenha o fallback de SPA para `index.html`; há um
exemplo em `public/_redirects` para Netlify.
