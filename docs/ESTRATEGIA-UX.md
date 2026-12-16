# Estratégia de UX do site

Este documento explica **por que** o site está organizado do jeito que está: cada decisão de layout aponta para um estudo ou princípio conhecido. Serve para quem for mexer no site depois não desfazer, sem querer, o que faz ele vender.

## A ideia central: dois sistemas de pensamento

Em *Rápido e Devagar* (Kahneman, 2011), o pensamento tem dois modos:

- **Sistema 1**: rápido, automático, guiado por impressões. É ele que decide, em frações de segundo, se o site "parece confiável" e se aquele carro "parece bom".
- **Sistema 2**: lento, deliberado, analítico. Entra em cena quando a pessoa já se interessou e quer conferir: ficha técnica, consumo, parcela, comparação.

Comprar um carro usa os dois. Por isso o site tem **duas camadas**:

| Camada | Para o Sistema 1 (atrair) | Para o Sistema 2 (convencer) |
|---|---|---|
| Início | Foto grande, título curto, um carro em destaque com preço | Números do estoque, "como funciona", compromissos da loja |
| Card | Foto → nome → preço → 3 fatos | Diferença para a FIPE, km, câmbio |
| Página do carro | Galeria, preço com âncora, botão verde | Ficha técnica, opcionais, simulador, comparador |

## Princípios aplicados e onde estão

### 1. Primeira impressão em 50 ms
Pessoas formam um julgamento estável sobre a beleza de um site em cerca de **50 milissegundos**, e esse julgamento quase não muda com mais tempo de exposição (Lindgaard et al., 2006). Além disso, interfaces bonitas são percebidas como mais fáceis de usar (**efeito estética-usabilidade**, Kurosu & Kashimura, 1995).

**No site:** banner escuro em tela cheia com foto real, tipografia editorial (Instrument Serif nos títulos, Inter Tight no texto), muito espaço em branco, paleta contida (papel, grafite e o vermelho da logo usado só no que precisa saltar aos olhos). Saíram os modelos 3D gerados por código, que pareciam miniaturas e passavam a sensação de "artificial".

### 2. Ancoragem
O primeiro número que vemos vira a referência para julgar os seguintes (Tversky & Kahneman, 1974). Em preços, o valor de referência mostrado antes do preço de venda muda a percepção de quanto aquilo vale; um estudo recente mostra que mostrar o preço de referência **antes/à esquerda** do preço de venda aumenta a referência percebida (Frontiers in Psychology, 2025).

**No site:** em todo anúncio a **Tabela FIPE** aparece **antes** do preço da loja, e logo abaixo a diferença em reais ("R$ 7.400 abaixo da FIPE"). A FIPE é a âncora certa porque é a referência que o comprador brasileiro já usa, e é verificável.

> **Regra de ouro:** a âncora tem que ser verdadeira. Se o preço estiver acima da FIPE, o site mostra a FIPE do mesmo jeito, mas não exibe "abaixo da FIPE". Preço anterior riscado (`oldPrice`) só se o carro realmente baixou de preço. Isso é exigência do Código de Defesa do Consumidor (art. 37, publicidade enganosa) e também é o que sustenta a confiança.

### 3. Viés do dígito à esquerda
Num estudo com mais de 22 milhões de vendas de carros usados, o preço cai de forma descontínua cada vez que o odômetro cruza um múltiplo de 10.000 milhas: compradores prestam atenção desproporcional ao primeiro dígito (Lacetera, Pope & Sydnor, 2012).

**No site:** quilometragem sempre com separador de milhar e em destaque nos cards. **Dica para a loja:** prefira preços como R$ 89.900 a R$ 90.000; o comprador lê "oitenta e poucos".

### 4. Parcela como tradução do preço
Reformular um valor grande em parcelas pequenas ("centavos por dia") faz a compra parecer mais acessível (Gourville, 1998).

**No site:** "ou 48x de R$ 3.471 com 30% de entrada" logo abaixo do preço; na página inicial, a entrada por **orçamento** mostra a menor parcela de cada faixa. A premissa (30% de entrada, 48x, taxa) aparece sempre em nota, e o mesmo cálculo é usado no card, na página e no simulador, para os números nunca se contradizerem.

### 5. Menos opções, decisão mais rápida
O tempo de decisão cresce com o número de opções (**lei de Hick**), e opções demais levam a não escolher nada (Iyengar & Lepper, 2000).

**No site:** a página inicial não despeja o estoque. Ela oferece **três** escolhas da semana, **quatro** faixas de orçamento e os tipos de carroceria. Os filtros detalhados ficam escondidos numa gaveta, para quem já está no Sistema 2.

### 6. Um destaque por vez (efeito de isolamento)
O item diferente do resto é o que se lembra (efeito Von Restorff). Se todo card tiver três selos coloridos, nenhum se destaca.

**No site:** cada card tem **um único selo**, por prioridade: "Baixou o preço" (vermelho) → "Chegou há X dias" → o principal diferencial do carro. O vermelho da marca fica reservado para isso.

### 7. Padrão de leitura e hierarquia
Na web, as pessoas escaneiam em "F": leem mais as primeiras linhas e o lado esquerdo, a menos que a página dê pistas visuais fortes do que importa (Nielsen, 2006; NN/g).

**No site:** títulos de seção alinhados à esquerda, com rótulo curto em vermelho acima. Nos cards, a ordem de leitura é sempre a mesma: foto, nome, preço; os detalhes ficam à direita, em cinza.

### 8. Prova concreta, não adjetivos
Pessoas confiam no que podem verificar. Em vez de "os melhores carros da região", o site mostra **números tirados do próprio estoque**: quantos carros há no pátio, quantos estão abaixo da FIPE, o preço de entrada e a menor parcela. Eles se atualizam sozinhos.

Os **compromissos da loja** (laudo cautelar, garantia, troca) ficam em `src/config.ts` e aparecem na página inicial e ao lado do preço de cada carro, para reduzir o medo de perda que pesa numa compra cara (aversão à perda, Kahneman & Tversky, 1979).

### 9. Botão principal sempre ao alcance
O tempo para acertar um alvo depende do tamanho e da distância dele (**lei de Fitts**).

**No site:** o botão "Tenho interesse" é grande, verde (a cor que o brasileiro associa ao WhatsApp) e, no celular, fica numa barra fixa embaixo, ao alcance do polegar, junto com o preço e a economia em relação à FIPE.

### 10. Posição na sequência
Lembramos mais do começo e do fim de uma sequência (efeito de posição serial). Na página do carro, o preço e o botão aparecem **logo depois da galeria** no celular, e o pedido de contato volta no fim (simulador → "Pedir esta proposta"; rodapé → "Seu próximo carro está em Pelotas").

## O que deliberadamente **não** foi feito

Técnicas que funcionam a curto prazo, mas são enganosas, foram deixadas de fora:

- contadores falsos ("12 pessoas vendo agora");
- cronômetros de oferta que reiniciam;
- "últimas unidades" (todo seminovo é único, então isso não diz nada);
- preço "de/por" sem que o preço anterior tenha existido.

Além de arriscadas perante o CDC, elas corroem a confiança, que é o principal ativo de uma loja de seminovos.

## Referências

- Kahneman, D. (2011). *Rápido e Devagar: Duas Formas de Pensar*. Objetiva.
- Tversky, A., & Kahneman, D. (1974). Judgment under uncertainty: Heuristics and biases. *Science*, 185(4157).
- Kahneman, D., & Tversky, A. (1979). Prospect theory: An analysis of decision under risk. *Econometrica*, 47(2).
- Lacetera, N., Pope, D. G., & Sydnor, J. R. (2012). Heuristic thinking and limited attention in the car market. *American Economic Review*, 102(5), 2206–36. [NBER w17030](https://www.nber.org/papers/w17030)
- Lindgaard, G., Fernandes, G., Dudek, C., & Brown, J. (2006). Attention web designers: You have 50 milliseconds to make a good first impression! *Behaviour & Information Technology*, 25(2).
- Kurosu, M., & Kashimura, K. (1995). Apparent usability vs. inherent usability. *CHI '95 Conference Companion*. [Resumo](https://en.wikipedia.org/wiki/Aesthetic%E2%80%93usability_effect)
- Gourville, J. T. (1998). Pennies-a-day: The effect of temporal reframing on transaction evaluation. *Journal of Consumer Research*, 24(4).
- Iyengar, S. S., & Lepper, M. R. (2000). When choice is demotivating. *Journal of Personality and Social Psychology*, 79(6).
- Nielsen, J. (2006). F-shaped pattern for reading web content. [Nielsen Norman Group](https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content/)
- *Frontiers in Psychology* (2025). Estudo sobre a posição do preço regular em relação ao preço promocional e o julgamento do preço de referência. [Artigo, doi:10.3389/fpsyg.2025.1497372](https://www.frontiersin.org/articles/10.3389/fpsyg.2025.1497372/full)
- Federal Reserve Bank of St. Louis (2021). [The anchoring effect](https://www.stlouisfed.org/publications/page-one-economics/2021/04/01/the-anchoring-effect).
- Código de Defesa do Consumidor, Lei 8.078/1990, art. 37.
