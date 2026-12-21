# Design

A identidade visual do site está organizada num **quadro de design** no estilo Figma. Ele reúne marca, cores, fontes, bordas e molduras, componentes, espaçamento, enfeites e as telas completas.

- Quadro interativo: <https://claude.ai/artifact/RgcKZEiRt878zmbnuNXWZr>
- As imagens abaixo são capturas desse quadro, guardadas em [`docs/img/design/`](img/design).

<p align="center"><img src="img/design/00-visao-geral.jpg" alt="Vista geral do quadro de design" width="900"></p>

**Sumário:** [Marca](#marca) · [Cores](#cores) · [Fontes](#fontes) · [Bordas e molduras](#bordas-e-molduras) · [Componentes](#componentes) · [Espaço e layout](#espaço-e-layout) · [Enfeites](#enfeites) · [Movimento](#movimento) · [Acessibilidade](#acessibilidade)

---

## Marca

<img src="img/design/01-marca.png" alt="Quadro Marca" width="900">

| Arquivo | Uso |
|---|---|
| `img/logo-gear.png` | Logo completo, com a palavra G.E.A.R. Fundo transparente, 720 × 721 |
| `img/logo-gear-icone.png` | Só o símbolo, sem texto. Usado no cabeçalho e na aba do navegador |
| `img/uea-branca.svg` | Logo oficial da UEA para fundo escuro |
| `img/uea.svg` | Logo oficial da UEA, colorido, para fundo claro |
| `img/uea-simbolo.svg` | Só o símbolo da UEA, no cartão de apoio |

**Regras**

- Em fundo claro, o logo do GEAR fica sobre um **selo escuro** (`#16121c`) para manter o contraste do lilás.
- No rodapé, os logos do GEAR e da UEA ficam lado a lado, separados por um fio vertical.
- Não distorça os logos, não aplique sombra e não troque as cores.

## Cores

<img src="img/design/02-cores.png" alt="Quadro Cores" width="900">

### Cores editáveis (aba Cores do painel)

| Variável | Padrão | Papel |
|---|---|---|
| `--bg` | `#0c0a10` | Fundo da página |
| `--bg2` | `#131019` | Faixas alternadas |
| `--card` | `#1a1622` | Cartões, campos e filtros |
| `--ink` | `#f4f1f8` | Texto principal |
| `--mut` | `#b3abc2` | Texto secundário |
| `--roxo` | `#642db2` | Cor principal |
| `--roxo2` | `#7246a7` | Roxo de apoio: contornos e destaques |
| `--amarelo` | `#f6c51b` | Destaque: botão principal, etiquetas, 1º lugar, fitas, foco |
| `--papel` | `#f2efe9` | Papel das polaroids |

### Cores calculadas

Estas cores saem das anteriores com `color-mix()`, por isso acompanham qualquer paleta:

| Variável | Fórmula |
|---|---|
| `--card2` | 88% `card` + `ink` |
| `--line` | 80% `card` + `ink` (fios e bordas) |
| `--lilas` | 62% `roxo2` + `ink` (texto roxo legível) |

Também há cores fixas: `--sobre-dest` `#16121c` (texto sobre o amarelo), `--sobre-roxo` `#fff`, `--tinta-papel` `#1b1622`, `--prata` `#cfd3da` e `--bronze` `#d59a62`.

### Paletas prontas

| Paleta | bg | card | roxo | amarelo |
|---|---|---|---|---|
| GEAR padrão | `#0c0a10` | `#1a1622` | `#642db2` | `#f6c51b` |
| Roxo profundo | `#120b1f` | `#22163a` | `#642db2` | `#f6c51b` |
| Grafite | `#111214` | `#202226` | `#7246a7` | `#ffd23f` |
| Claro | `#f6f4f9` | `#ffffff` | `#642db2` | `#f6c51b` |

<img src="img/site/tema-claro.jpg" alt="Site com a paleta Claro" width="760">

- **Modo claro:** quando o fundo tem luminância acima de 0,18, a página recebe a classe `html.tema-claro`. Com ela, o logo ganha o selo escuro, o logo da UEA troca de versão e o rodapé usa `bg2`.
- **Contraste:** o painel avisa quando texto e fundo ficam abaixo de **4,5 : 1**, ou o texto secundário abaixo de 3 : 1.

## Fontes

<img src="img/design/03-fontes.png" alt="Quadro Tipografia" width="900">

| Família | Variável | Uso |
|---|---|---|
| **Roboto** (400, 500, 700) | `--fonte` | Texto, botões, campos |
| **Roboto Condensed** (700) | `--titulo` | Títulos, placar, nomes de robôs |
| **Permanent Marker** | `--marca` | Etiquetas manuscritas (`.tag`), anos do carrossel, ano na polaroid |
| **Roboto Mono** (500) | — | Legendas das polaroids |

| Estilo | Tamanho |
|---|---|
| Título do topo (h1) | `clamp(40px, 6vw, 64px)`, peso 700 |
| Título de seção (h2) | `clamp(32px, 4.6vw, 48px)`, peso 700, altura de linha 1.05 |
| h3 | 21px / 700 |
| Texto de abertura (`.lead`) | 17px, cor `--mut` |
| Texto | 16px / 1.6 |
| Etiqueta (`.tag`) | 17px, Permanent Marker, amarelo |

## Bordas e molduras

<img src="img/design/04-bordas-e-molduras.png" alt="Quadro Bordas e molduras" width="900">

**Raios**

| Raio | Uso |
|---|---|
| 2px | Fotos dentro da polaroid |
| 6px | Selos pequenos |
| 8px | Campos e miniaturas |
| 10px | Botões, selo do logo |
| 14px | Cartões e caixas (o mais comum) |
| 16px | Cartão roxo grande |
| 999px | Chips e filtros |
| 50% | Avatares e engrenagens |

**Bordas e sombras**

- Bordas: `1px solid var(--line)`. Nos destaques, `var(--roxo2)`.
- Sombras:
  - `0 10px 30px rgba(0,0,0,.45)`, no cabeçalho ao rolar;
  - `0 18px 40px rgba(0,0,0,.4–.5)`, nas polaroids e cartões;
  - `0 26px 50px rgba(0,0,0,.55)`, no hover.
- Foco: `outline: 3px solid var(--amarelo); outline-offset: 3px`.

**Molduras de foto**

| Chave | Nome | Descrição |
|---|---|---|
| `polaroid` | Polaroid com fita | Papel `--papel`, margem inferior maior, inclinação de −1,5°, fita amarela |
| `reta` | Polaroid reta | Igual, sem inclinação |
| `fita` | Só fita adesiva | Foto sem papel, com duas fitas nos cantos |
| `rasgado` | Papel rasgado | `clip-path` irregular em cima e embaixo |
| `cartao` | Cartão roxo | Fundo `--card`, contorno `--roxo2`, raio 14px |
| `sem` | Sem moldura | Só a foto com cantos arredondados |

## Componentes

<img src="img/design/05-componentes.png" alt="Quadro Componentes" width="900">

| Componente | Classe | Notas |
|---|---|---|
| Botão principal | `.bt.am` | Amarelo, texto `--sobre-dest`, sobe 2px no hover |
| Botão secundário | `.bt` | Contorno `--line`; no hover, contorno roxo |
| Chip / filtro | `.chip` | Raio 999px; ativo em amarelo |
| Etiqueta | `.tag` | Permanent Marker amarelo |
| Medalha | `.med.p1/.p2/.p3/.hon` | 1º = amarelo, 2º = prata, 3º = bronze, homenagem = roxo |
| Cartão de projeto | `.proj` | Polaroid, nome, categoria, selo de resultado |
| Cartão de pessoa | `.pessoa` | Avatar com iniciais, nome, cargo |
| Placar | `.placar`, `.numeros` | Números em Roboto Condensed |
| Aviso de rascunho | `.rasc` | Faixa amarela no topo quando se vê o rascunho |

## Espaço e layout

<img src="img/design/06-espaco-e-layout.png" alt="Quadro Espaço e layout" width="900">

- **Largura máxima:** 1240px (`.wrap`).
- **Faixas:** `padding-block: clamp(48px, 7vw, 96px)` e `padding-inline: max(5vw, 16px)`.
- **Grade de espaçamento:** 4, 8, 12, 16, 24, 32, 48, 64, 96 px.
- **Pontos de quebra:**
  - até 600 / 700 / 760 px: celular, uma coluna;
  - até 860 px: menu recolhido, carrossel empilhado;
  - acima disso: desktop.
  - Os testes rodam em 390 px e 1280 px.

## Enfeites

<img src="img/design/07-enfeites.png" alt="Quadro Enfeites" width="900">

São 16 peças em SVG que usam as variáveis do tema (`--roxo`, `--amarelo`, `--papel`…), então mudam junto com a paleta.

| Grupo | Peças |
|---|---|
| LEGO | bloco 2×2, bloco 2×1 de lado, placa 1×4, peça redonda |
| Eletrônica | LED, resistor, chip, capacitor |
| Placas e sensores | placa microcontroladora, sensor ultrassônico, bateria, fio jumper, servo |
| Mecânica | engrenagem, roda, porca |

Os 9 conjuntos (`nenhum`, `lego`, `lego2`, `eletronica`, `micro`, `sensores`, `mecanica`, `misto`, `robotica`) põem 2 ou 3 peças nas posições:

- `tr`: canto superior direito;
- `lb`: canto inferior esquerdo;
- `rm`: meio da lateral direita.

O tamanho padrão é `clamp(30px, 16%, 60px)`, com variações `larga`, `estreita` e `peq`. No hover do cartão, as peças sobem 4px.

## Telas

As telas completas (início, projetos, painel e celular) estão no quadro. Capturas em [`docs/img/site/`](img/site):

| Início | Projetos | Painel | Celular |
|---|---|---|---|
| <img src="img/site/home.jpg" width="220"> | <img src="img/site/projetos.jpg" width="220"> | <img src="img/site/admin.jpg" width="220"> | <img src="img/site/mobile.jpg" width="140"> |

## Movimento

- Curva padrão: `--ease: cubic-bezier(.2, .7, .2, 1)`.
- Botões, chips e menu: 0,18 s. Cabeçalho: 0,3 s. Carrossel: 0,45–0,5 s.
- Ao rolar, os elementos aparecem com um leve deslocamento, um após o outro. O que já está na tela ao abrir **não** anima.
- Com `prefers-reduced-motion: reduce`, as animações e a rolagem suave são desligadas.

## Acessibilidade

- Contraste mínimo de 4,5 : 1 para texto, com aviso no painel.
- Foco visível em amarelo em todos os controles.
- Imagens com `alt`, ilustrações decorativas com `aria-hidden`.
- Carrossel e filtros funcionam pelo teclado; os filtros usam `aria-pressed`.
- O menu destaca a seção em que você está (classe `.atual`).
