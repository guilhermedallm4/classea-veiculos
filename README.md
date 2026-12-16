# Classe A Veículos — site de estoque

Site de estoque da Classe A Veículos (Pelotas/RS): banner de destaques, busca por marca e tipo, cards com foto grande e página de cada carro com galeria de fotos (mosaico, carrossel no celular e tela cheia com zoom), opcionais, ficha técnica, simulação de financiamento e botões de WhatsApp.

**Stack:** React 19 + TypeScript + Vite, Tailwind CSS 4 e Framer Motion.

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
| WhatsApp, telefone, endereço, horário, taxa da simulação | `src/config.ts` |
| Carros do estoque (os atuais são **exemplos fictícios**) | `src/data/cars.ts` |
| Fotos dos carros (as atuais são **ilustrativas**) | `public/carros/<id-do-carro>/` |
| Logo | `public/brand/logo-claro.png` (fundo claro) e `logo-escuro.png` (rodapé) |
| Fotos do pátio usadas na página inicial | `public/brand/patio-1.png` e `patio-2.png` |

## Cadastrar um carro

1. Crie a pasta `public/carros/<id-do-carro>/` e coloque as fotos nela (`01.jpg`, `02.jpg`…). A primeira é a capa.
   Dica: fotos na horizontal (4:3 ou 16:9), com até 1600 px de largura, ficam leves e nítidas.
2. Em `src/data/cars.ts`, copie um item, ajuste os dados e liste as fotos em `photos`, na ordem:
   `photos: ['/carros/<id>/01.jpg', '/carros/<id>/02.jpg', ...]`.
3. `shape` define o tipo de carroceria e as medidas da ficha técnica (ver `src/data/models.ts`).

## Modelos 3D (desativados por enquanto)

> O visualizador 3D foi tirado das páginas nesta versão, que mostra só fotos. Os arquivos continuam no projeto (`src/three/`, `src/components/CarViewer.tsx`, `CarStage.tsx` e `public/models/`) para religar no futuro.

### Modelos 3D realistas (nível Tripo3D)

O site já vem com um carro 3D **gerado por código** para cada modelo: proporções reais, interior, placa da loja. Ele é leve, mas tem visual de "miniatura". Para o carro ficar com a **aparência real**, como os modelos da galeria do Tripo3D, use um arquivo `.glb` por carro:

1. **Gere o modelo no [Tripo3D](https://studio.tripo3d.ai)** a partir das fotos do próprio carro (frente, lateral, traseira, 3/4), como as que a loja já tira no pátio. Use "Image to 3D" ou "Multiview to 3D" e exporte em **GLB**.
   - Gerar a partir das fotos do próprio carro é o melhor caminho: sai o carro certo, na cor certa.
   - Se usar um modelo pronto da galeria, confira a licença e o plano antes de usar comercialmente.
2. **Deixe o arquivo leve** (o ideal é menos de 5 MB):
   ```bash
   npx @gltf-transform/cli optimize hilux-original.glb public/models/hilux.glb --compress draco --texture-compress webp --texture-size 2048
   ```
3. **Ligue ao carro** em `src/data/cars.ts`:
   ```ts
   modelUrl: '/models/hilux.glb',
   // se aparecer de costas: modelRotationY: Math.PI,
   ```

**Hilux já incluída:** `public/models/hilux.glb` é gerado por código (sem Blender nem download de modelos) pelo script `scripts/build-hilux.mjs`, que esculpe a Hilux SRX 2021–2022 com superfícies suaves, rodas aro 18", grade, faróis e interior. Para regenerar depois de ajustar medidas ou cores em `scripts/hilux/`:

```bash
npm run build:hilux
```

Um `.glb` pode trazer dois nós vazios chamados `plate_front` e `plate_rear` para dizer onde ficam as placas; sem eles, o site usa a altura padrão do modelo. Se os pontos interativos ficarem fora do lugar, ajuste `hotspotAnchors` do carro em `src/data/cars.ts`.

O site redimensiona o modelo para o tamanho real do carro, coloca no pátio, aplica as placas "ClasseA Veículos" e mantém os pontos interativos. Enquanto o arquivo carrega, aparece o carro gerado por código. Modelos gerados por IA normalmente não têm interior, então o modo **Interior** continua usando a cabine gerada pelo site.

## Estrutura

```
src/
  config.ts              dados da loja
  data/cars.ts           estoque
  data/models.ts         medidas 3D por modelo
  three/carBuilder.ts    gera o carro 3D (carroceria, rodas, luzes, interior)
  three/yard.ts          cenário: muro de concreto + piso intertravado
  three/plate.ts         placa "ClasseA Veículos"
  three/snapshot.ts      gera as imagens dos cards (um único contexto WebGL)
  components/CarViewer   visualizador 3D (360°, interior, vistas, faróis, pontos)
  components/CarStage    abas 360° / Interior / Fotos
  pages/                 Início, Estoque, Carro, Favoritos, Comparar
```

Desempenho: o 3D só é carregado quando necessário (lazy), e os cards usam imagens renderizadas uma única vez, sem abrir um canvas 3D por card.
