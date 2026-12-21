# Conteúdo: referência do `dados.js`

Todo o conteúdo do site fica em **`js/dados.js`**, num único objeto `window.GEAR_DADOS`. O painel gera esse arquivo, mas você também pode editá-lo à mão.

> **Regras gerais**
> - O arquivo é JavaScript, mas o objeto segue o formato JSON: aspas duplas e vírgula entre os itens, sem vírgula depois do último.
> - Campo vazio (`""`) = usar o padrão. Nas fotos, vazio mostra a ilustração.
> - `id` é qualquer texto único. Ele só serve para o painel reconhecer o item.
> - Caminhos de imagem são relativos à raiz do site, como `img/2025-artbot.jpg`.

```js
window.GEAR_DADOS = {
  "geral": { … },
  "tema": { … },
  "secoes": { … },
  "pilares": [ … ],
  "marcos": [ … ],
  "premiacoes": [ … ],
  "projetos": [ … ],
  "equipe": { "coordenacao": [ … ], "lideranca": [ … ] },
  "apoio": [ … ]
};
```

---

## `geral`: dados do grupo

| Campo | Exemplo | Onde aparece |
|---|---|---|
| `sigla` | `"G.E.A.R."` | Cabeçalho e rodapé |
| `nome` | `"Grupo de Estudos Aplicados à Robótica"` | Cabeçalho, rodapé |
| `instituicao` | `"Escola Superior de Tecnologia · UEA"` | Cabeçalho, rodapé |
| `cidade` | `"Manaus · AM"` | Rodapé |
| `titulo` | `"Robôs feitos no Amazonas…"` | Título principal do topo |
| `descricao` | texto | Apresentação no topo |
| `instagram` / `instagramUsuario` | URL / `"@gear.robotica"` | Rodapé e chamada final |
| `linkedin` | URL | Rodapé |
| `email` | `""` | Reservado (ainda não exibido nas páginas) |
| `logo` | `"img/logo-gear.png"` | Rodapé, marco *Origem* |
| `logoIcone` | `"img/logo-gear-icone.png"` | Cabeçalho e ícone da aba |
| `logoInstituicao` | `"img/uea-branca.svg"` | Rodapé, versão para fundo escuro |
| `logoInstituicaoClara` | `"img/uea.svg"` | Rodapé, versão para fundo claro |

## `tema`: cores

Nove cores em hexadecimal (`#rrggbb`). Uma cor que faltar usa o valor padrão abaixo. Paletas e regras em [design.md](design.md#cores).

```json
"tema": { "bg": "#0c0a10", "bg2": "#131019", "card": "#1a1622", "ink": "#f4f1f8", "mut": "#b3abc2",
          "roxo": "#642db2", "roxo2": "#7246a7", "amarelo": "#f6c51b", "papel": "#f2efe9" }
```

## `secoes`: textos das seções

| Chave | Campos |
|---|---|
| `heroi` | `tag`, `botao1`, `botao2`, `foto`, `legenda`, `moldura`, `enfeite` |
| `pilares` | `visivel` |
| `historia`, `conquistas`, `apoio` | `visivel`, `menu`, `tag`, `titulo`, `texto` |
| `equipe` | os mesmos campos, mais `grupo1` e `grupo2` (título de cada lista) |
| `chamada` | `visivel`, `titulo`, `texto`, `botao1`, `botao2` |
| `projetos` | `menu`, `tag`, `titulo`, `texto` (página Projetos) |

- `visivel: false` esconde a seção **e** tira o link dela do menu.
- `menu` é o nome curto que aparece no menu.

## `pilares`: faixa “o que fazemos”

```json
{ "titulo": "Competições", "texto": "Sumô, seguidor de linha, Artbot…" }
```

## `marcos`: linha do tempo (carrossel)

```json
{
  "id": "m2025",
  "ano": "2025",
  "titulo": "Artbot e …",
  "arte": "artbot",
  "texto": "…",
  "fotos": [ { "src": "img/2025.jpg", "legenda": "Equipe na FUCAPI" } ],
  "moldura": "polaroid",
  "enfeite": "eletronica"
}
```

| Campo | Valores |
|---|---|
| `ano` | Número (`"2025"`) ou texto (`"Origem"`). Os marcos sem número vêm primeiro e os outros seguem em ordem crescente. |
| `arte` | `sumo`, `linha`, `artbot`, `lego`, `evento`, `trofeu`, `fundacao`. Usada quando não há foto. |
| `fotos` | Até 2 itens `{src, legenda}` |
| `moldura` | `polaroid`, `reta`, `fita`, `rasgado`, `cartao`, `sem` |
| `enfeite` | `""`, `lego`, `lego2`, `eletronica`, `micro`, `sensores`, `mecanica`, `misto`, `robotica` |

## `premiacoes`: quadro de conquistas

```json
{ "id": "p1", "ano": 2026, "evento": "FUCAPI", "categoria": "Sumô 3 kg", "colocacao": 1, "robo": "Tesouro" }
```

| `colocacao` | Exibição |
|---|---|
| `1`, `2`, `3` | Medalha ouro, prata ou bronze; conta como **pódio** |
| `4` ou mais | “4º lugar”; conta como **colocação** |
| `0` | **Homenagem / reconhecimento**; não conta no placar |

O placar soma sozinho: títulos (`1`), pódios (`1`–`3`) e colocações (`> 0`).

## `projetos`: página Projetos

```json
{
  "id": "pr1",
  "nome": "Tesouro",
  "categoria": "Sumô 3 kg",
  "ano": 2026,
  "resultado": "1º lugar · FUCAPI 2026",
  "arte": "sumo",
  "foto": "",
  "descricao": "…",
  "moldura": "fita",
  "enfeite": "mecanica"
}
```

A categoria vira filtro. Categorias com “sumô” no nome são agrupadas em **Sumô**, as com “linha” em **Seguidor de Linha**, e as demais aparecem como estão.

## `equipe`

```json
"equipe": {
  "coordenacao": [ { "id": "c1", "nome": "Prof. Dr. …", "papel": "Coordenador", "detalhe": "EST/UEA", "foto": "" } ],
  "lideranca":   [ { "id": "l1", "nome": "Harumi", "papel": "Capitã", "detalhe": "", "foto": "" } ]
}
```

Sem foto, o cartão mostra as iniciais. Títulos como *Prof.* e *Dr.* são ignorados ao formar as iniciais.

## `apoio`

```json
{ "id": "a1", "nome": "UEA", "tipo": "Universidade sede", "texto": "…", "logo": "img/uea-simbolo.svg" }
```

Sem logo, aparece a sigla em texto.

---

## Editar à mão com segurança

1. Abra `js/dados.js` num editor com destaque de sintaxe (VS Code, por exemplo).
2. Depois de salvar, recarregue o site. Se a página ficar em branco, é quase sempre uma **vírgula** ou **aspas** fora do lugar: abra o console do navegador (F12) para ver a linha do erro.
3. Outra opção: no painel, use **Importar dados.js**. O painel lê o arquivo e mostra tudo em formulários.
