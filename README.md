# Classe A Veículos — site de estoque

Site de estoque da Classe A Veículos (Pelotas/RS): banner com os destaques da semana, entrada por orçamento, cards de anúncio, página de cada carro com galeria (mosaico, carrossel no celular e tela cheia com zoom), preço com referência FIPE, opcionais, ficha técnica, simulação de financiamento, favoritos, comparador e botões de WhatsApp.

**Stack:** React 19 + TypeScript + Vite, Tailwind CSS 4 e Framer Motion.

As decisões de layout (ancoragem com a FIPE, um selo por card, entrada por orçamento etc.) estão explicadas, com as referências, em [docs/ESTRATEGIA-UX.md](docs/ESTRATEGIA-UX.md).

## Rodar

```bash
npm install
npm run dev        # desenvolvimento: http://localhost:5173
npm run build      # gera a pasta dist/ para publicar
npm run preview    # testa o build
```

Hospedagem: qualquer serviço estático, como Vercel, Netlify ou Cloudflare Pages. Os arquivos `vercel.json` e `public/_redirects` já fazem as rotas (`/carro/...`) funcionarem.

## O que trocar antes de publicar

| O quê | Onde |
|---|---|
| Endereço, telefone fixo (`phone`) e vendedores no WhatsApp (`sellers`) — **já preenchidos** com os dados do Instagram da loja | `src/config.ts` |
| **Horário** (`hours` e `schedule`, que mostra "Aberto agora") — **ainda não confirmado** com a loja | `src/config.ts` |
| Taxa da simulação de financiamento | `src/config.ts` → `financingMonthlyRate` |
| **Compromissos da loja** (laudo, garantia, troca): só deixe o que for verdade para todos os carros | `src/config.ts` → `promises` |
| Carros do estoque (os atuais são **exemplos fictícios**, inclusive preços e valores FIPE) | `src/data/cars.ts` |
| Fotos dos carros (as atuais são **ilustrativas**, do Wikimedia Commons) | `public/carros/<id-do-carro>/` |
| Créditos das fotos: apague `src/data/photoCredits.json` (deixe `[]`) quando trocar pelas fotos da loja | `src/data/photoCredits.json` |
| Logo | `public/brand/logo-claro.png` (fundo claro) e `logo-escuro.png` (fundo escuro) |
| Foto da fachada usada em "Onde estamos" | `public/brand/fachada.webp` |
| Ícone da aba: logo completo, letras pretas no tema claro e brancas no escuro | `public/favicon.svg` (troca sozinho), `public/favicon.ico` (reserva, letras pretas) |
| Ícone de atalho no celular | `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` |

### WhatsApp com mais de um vendedor

Todo botão de WhatsApp do site passa por um seletor "Com quem você quer falar?", que lista os nomes de `sellers` e mantém a mensagem pronta (ex.: "Quero agendar uma visita para ver o Jeep Compass 2023"). Com um só vendedor em `sellers`, o seletor some e o botão abre direto.

### Logos das marcas

O filtro de marcas do estoque mostra a logo de cada fabricante (`src/data/brandLogos.ts`, ícones do [Simple Icons](https://simpleicons.org), CC0). O arquivo já tem as principais marcas vendidas no Brasil, mas o filtro só mostra as que têm carro no estoque. Marcas sem logo no Simple Icons (Mercedes-Benz, Land Rover, BYD, GWM, Caoa Chery, Lexus, JAC, Jaguar, Dodge) aparecem com um monograma.

## Cadastrar um carro

1. Crie a pasta `public/carros/<id-do-carro>/` e coloque as fotos nela (`01.webp`, `02.webp`…). A primeira é a capa.
   Dica: fotos na horizontal (4:3 ou 3:2), com até 1400 px de largura, ficam leves e nítidas. Fotografe sempre no mesmo lugar do pátio e na mesma ordem (3/4 frente, lateral, 3/4 traseira, painel, bancos): o estoque fica com cara de vitrine.
2. Em `src/data/cars.ts`, copie um item e ajuste os dados. `photos: photos('<id>', 5)` lista `01.webp` a `05.webp`.
3. Preencha `fipe` com o valor da Tabela FIPE do mês. Ele aparece antes do preço como referência, e o site só mostra "abaixo da FIPE" quando for verdade.
4. `highlights` são os 3 destaques curtos que o cliente lê primeiro. `badges` são selos como "Único dono".
5. `shape` aponta para as medidas do modelo em `src/data/models.ts` (usadas na ficha técnica e no comparador).
6. `featured: true` coloca o carro no banner da página inicial e em "Escolhas da semana".

## Estrutura

```
src/
  config.ts              dados da loja, compromissos e parcela de referência
  data/cars.ts           estoque
  data/models.ts         medidas por modelo
  data/photoCredits.json créditos das fotos ilustrativas (página /creditos)
  components/            Layout (cabeçalho, rodapé), CarCard, PhotoGallery, CarPhoto
  pages/                 Início, Estoque, Carro, Favoritos, Comparar, Créditos
docs/ESTRATEGIA-UX.md    por que o site é organizado assim
```
