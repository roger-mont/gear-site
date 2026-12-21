# Arquitetura

O site usa só HTML, CSS e JavaScript, **sem build, sem framework e sem dependências**. Qualquer servidor de arquivos estáticos serve. O conteúdo publicado e o login ficam no Supabase (projeto **gear-site**), acessado pela API REST com `fetch`, sem biblioteca. Com `js/config.js` vazio, o site funciona só com o `dados.js`.

## Arquivos

| Arquivo | Linhas | Papel |
|---|---|---|
| `index.html` | ~200 | Página inicial: topo, “o que fazemos”, linha do tempo, conquistas, equipe, apoio, chamada, rodapé |
| `projetos.html` | ~110 | Página Projetos, com o script da página no próprio arquivo (filtros e cartões) |
| `painel/index.html` | ~112 | Painel na rota `/painel/` (`noindex`), com `<base href="../">` para usar os mesmos arquivos da raiz |
| `css/estilo.css` | ~275 | Estilo das páginas públicas: variáveis, componentes, molduras, enfeites, animações |
| `js/dados.js` | ~465 | **Conteúdo** (`window.GEAR_DADOS`); ver [conteudo.md](conteudo.md) |
| `js/config.js` | 9 | Endereço e chave pública do Supabase (`window.GEAR_NUVEM`) |
| `js/comum.js` | ~270 | Biblioteca compartilhada (`window.GEAR`) |
| `js/nuvem.js` | ~150 | Integração com o Supabase: leitura, login em 2 etapas, publicação, fotos (`GEAR.nuvem`, `GEAR.iniciar`) |
| `js/inicio.js` | ~150 | Monta a página inicial a partir dos dados |
| `js/admin.js` | ~450 | Painel: telas de login e 2FA, abas, formulários, rascunho, importar/exportar, publicação |
| `supabase.sql` | ~90 | Tabelas, editores, funções no schema `privado`, regras RLS e bucket de fotos |
| `img/` | — | Logos (GEAR e UEA) e fotos |

Os scripts carregam nesta ordem, em todas as páginas:

```html
<script src="js/dados.js"></script>    <!-- conteúdo publicado -->
<script src="js/config.js"></script>   <!-- liga ou não o Supabase -->
<script src="js/comum.js"></script>    <!-- window.GEAR -->
<script src="js/nuvem.js"></script>    <!-- GEAR.nuvem, GEAR.iniciar -->
<script src="js/inicio.js"></script>   <!-- script da página -->
```

## Fluxo de dados

```mermaid
flowchart LR
  A[js/dados.js<br>GEAR_DADOS] --> C{Supabase ligado?}
  B[(Supabase<br>tabela site)] -->|GET em até 3,5 s| C
  C -->|sim| D[GEAR_DADOS = versão da nuvem<br>e cópia em cache]
  C -->|não ou sem rede| E[cache local ou dados.js]
  D --> F{Há rascunho<br>no navegador?}
  E --> F
  F -->|sim, e não pediu<br>'ver publicado'| G[rascunho]
  F -->|não| H[dados publicados]
  G --> P[Página monta HTML]
  H --> P
```

1. **`GEAR.iniciar(fn)`** (em `nuvem.js`) embrulha o script de cada página.
   - Sem Supabase, roda `fn` na hora.
   - Com Supabase, põe `html.carregando`, que esconde o corpo para não piscar o texto antigo, e busca a linha `site?id=eq.principal`.
   - Depois roda `fn`. Se a busca falhar ou passar de 3,5 s, usa a última cópia guardada (`gear-nuvem-cache-v1`) ou o `dados.js`.
2. **`GEAR.dadosDaPagina()`** devolve:
   - o **rascunho** (`localStorage['gear-rascunho-v1']`), se existir;
   - senão, os dados publicados.
   - Com `sessionStorage['gear-ver-publicado']`, ignora o rascunho. É o botão *Ver versão publicada* da faixa amarela.
3. A página aplica o tema, preenche os textos (`preencherSecoes`, `preencherGeral`) e monta as listas com template strings. Tudo o que vem dos dados passa por `GEAR.esc()`.

### Painel

- Lê com `GEAR.dados()`, edita uma cópia e salva o rascunho 300 ms depois da última tecla.
- **Sem Supabase**, *Baixar dados.js* serializa o objeto (`window.GEAR_DADOS = {...};`) para substituir o arquivo do repositório.
- **Com Supabase**:
  - o login segue o fluxo abaixo, e a sessão fica em `sessionStorage['gear-sessao-v1']`, renovada sozinha antes de vencer;
  - *Publicar no site* faz um upsert em `site`, e o trigger guarda a versão anterior em `site_historico` (últimas 50);
  - as fotos vão para o bucket público `fotos` e só a URL fica nos dados.
- **Sem Supabase:** o painel só abre em `localhost`, `127.0.0.1` ou `file:`. Em outro endereço, mostra "Painel indisponível".

### Fluxo de login

```mermaid
flowchart TD
  A["/painel/"] --> B{Supabase configurado?}
  B -->|não| L{localhost?}
  L -->|sim| P[Painel em modo local]
  L -->|não| X[Painel indisponível]
  B -->|sim| S{Sessão aal2 válida<br>nesta aba?}
  S -->|sim| P2[Painel]
  S -->|não| E[E-mail e senha<br>POST /auth/v1/token]
  E -->|erro| E
  E --> F{Tem fator TOTP<br>verificado?}
  F -->|sim| C[Pede o código]
  F -->|não| Q[Cria o fator<br>POST /auth/v1/factors<br>mostra QR code]
  Q --> C
  C -->|challenge + verify| V[Sessão aal2]
  V --> ED{Está em editores?}
  ED -->|não| N[Sem permissão<br>encerra a sessão]
  ED -->|sim| P2
  P2 -.->|30 min sem uso| E
```

| Função (`admin.js`) | Faz |
|---|---|
| `portao(depois)` | Tela de e-mail e senha |
| `segundaEtapa(depois)` | Decide entre cadastrar o autenticador ou pedir o código |
| `pedirCodigo(id, depois, cadastro)` | Tela do código (com QR code e chave no primeiro acesso), verificação e checagem de editor |
| `vigiarInatividade()` | Sai depois de 30 min sem clique, tecla ou rolagem |
| `bloqueado()` | Tela "Painel indisponível" (sem Supabase fora de localhost) |

## `comum.js`: API de `window.GEAR`

| Função | Faz |
|---|---|
| `dados()`, `dadosDaPagina()` | Lê o conteúdo (rascunho ou publicado) |
| `salvarRascunho(d)`, `descartarRascunho()` | Grava ou apaga o rascunho |
| `aplicarTema(t)` | Define as 9 variáveis CSS e liga `html.tema-claro` quando o fundo é claro |
| `contraste(a, b)` | Razão de contraste WCAG entre duas cores |
| `TEMA_PADRAO`, `CORES`, `PALETAS` | Cores padrão, rótulos e paletas prontas |
| `preencherSecoes(d)` | Textos e visibilidade das seções, e itens do menu |
| `preencherGeral(d)` | `[data-g]` (texto) e `[data-g-src]` (logos) a partir de `geral` |
| `quadro(o)` | HTML da foto com moldura e enfeites: `{moldura, enfeite, media, legenda, marca, r, proporcao}` |
| `MOLDURAS` | Lista `[chave, nome]` das 6 molduras |
| `ICONES`, `CONJUNTOS`, `ENFEITES`, `enfeites(tipo)` | Peças SVG, conjuntos e HTML das figurinhas |
| `arte(tipo)`, `midia(src, tipo, alt)` | Ilustração SVG, ou `<img>` quando há foto |
| `engrenagem(R, r, dentes)` | Caminho SVG de uma engrenagem (decoração e ano “Origem”) |
| `colocacao(n)`, `classeMedalha(n)` | “1º lugar” / “Homenagem” e a classe da medalha |
| `iniciais(nome)` | Iniciais para o avatar, ignorando Prof. e Dr. |
| `avisoRascunho(d)` | Faixa amarela quando a página mostra o rascunho |
| `animar(seletor)`, `surgir(el)` | Revelar ao rolar, sombra do cabeçalho, menu ativo, efeito ao filtrar |
| `esc(v)` | Escapa HTML |

## `nuvem.js`: API de `GEAR.nuvem`

| Função | Requisição |
|---|---|
| `ativa` | `true` se `config.js` tem `url` e `chave`. Uma chave JWT (`eyJ…`) também vai no `Authorization`; uma `sb_publishable_…`, só no `apikey` |
| `carregar()` | `GET /rest/v1/site?id=eq.principal&select=dados` |
| `entrar(email, senha)`, `sair()`, `logado()`, `completo()`, `email()` | `POST /auth/v1/token?grant_type=password` (e `refresh_token`). `completo()` = sessão com 2 etapas (`aal2`) |
| `fatores()`, `cadastrar2fa()`, `verificar2fa(id, código)` | `GET /auth/v1/user`, `POST /auth/v1/factors`, `/factors/{id}/challenge` e `/verify` (TOTP) |
| `souEditor()` | `GET /rest/v1/editores?user_id=eq.<uid>` |
| `publicar(dados)` | `POST /rest/v1/site?on_conflict=id` com `Prefer: resolution=merge-duplicates` |
| `enviarFoto(arquivo)` | `POST /storage/v1/object/fotos/<nome>` e devolve a URL pública |

A chave pública (anon/publishable) pode ficar no código. Quem protege a escrita são as regras de RLS em `supabase.sql`: leitura pública; escrita só quando `privado.pode_editar()` é verdadeiro, ou seja, a conta está em `editores` **e** o token é `aal2` (senha + código). A sessão fica em `sessionStorage` e expira após 30 min sem uso.

## Tema

- `aplicarTema` grava as cores em `document.documentElement.style`.
- Todas as outras cores saem delas com `color-mix()`, então uma paleta nova muda o site inteiro.
- O modo claro é escolhido pela luminância do fundo (< 0,18 = escuro).

## Animações

- **Entrada do topo:** animação CSS (`@keyframes surge`) em cascata.
- **Revelar ao rolar:**
  - um `IntersectionObserver` marca os elementos com a classe `rev` e, ao entrarem na tela, adiciona `vis`;
  - o atraso em cascata vem da variável `--d`;
  - depois da transição, as classes saem, para não atrapalhar o hover;
  - o que já está visível ao abrir não anima.
- **Menu:** um segundo observer marca a seção atual (`.atual`).
- **Filtros:** `surgir()` dá um fade curto na lista redesenhada.
- **`prefers-reduced-motion: reduce`:** sem animações, transições nem rolagem suave.

## Acessibilidade

- HTML semântico: `header`, `nav`, `main`, `section`, `figure`, `figcaption`.
- Foco visível, contraste checado no painel e `alt` em todas as fotos.
- Filtros com `aria-pressed` e ilustrações decorativas com `aria-hidden`.
- Sem rolagem horizontal de 390 px a 1280 px.

## Testes

Não há suíte automatizada no repositório. As mudanças foram verificadas com **Playwright** (Chromium) em 1280 px e 390 px:

- nenhum erro no console e nenhum elemento passando da largura da tela;
- painel: adicionar e editar cada tipo de item, molduras, enfeites, cores, importar/exportar, descartar;
- modo nuvem contra um servidor falso: login, envio de foto, publicação, visitante anônimo vendo a mudança, histórico, falta de rede.

Para testar à mão, veja [publicacao.md](publicacao.md#rodar-localmente).

## Convenções

- Código e textos em português: nomes de funções, classes CSS e comentários.
- Nada de bibliotecas externas além das fontes do Google Fonts.
- Toda informação editável sai de `dados.js`. O HTML guarda só o texto padrão, que é sobrescrito na hora de montar.
