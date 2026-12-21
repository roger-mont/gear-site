<p align="center">
  <img src="img/logo-gear.png" alt="Logo do GEAR" width="180">
</p>

<h1 align="center">Site do GEAR · Robótica UEA</h1>

<p align="center">
  Landing page do <b>GEAR – Grupo de Estudos Aplicados à Robótica</b> da Escola Superior de Tecnologia da Universidade do Estado do Amazonas (EST/UEA), em Manaus.<br>
  HTML, CSS e JavaScript puros, com um painel protegido por login em duas etapas para editar tudo sem programar.
</p>

<p align="center">
  <img src="docs/img/site/hero.jpg" alt="Topo do site do GEAR" width="860">
</p>

---

## Sumário

- [Links](#links)
- [O que tem no site](#o-que-tem-no-site)
- [Começar em 1 minuto](#começar-em-1-minuto)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Painel de edição](#painel-de-edição)
- [Publicar mudanças](#publicar-mudanças)
- [Segurança](#segurança)
- [Design (quadro estilo Figma)](#design-quadro-estilo-figma)
- [Tecnologias](#tecnologias)
- [Documentação completa](#documentação-completa)
- [Créditos](#créditos)

## Links

| | |
|---|---|
| Site | https://roger-mont.github.io/gear-site/ *(depois de ligar o GitHub Pages: [publicacao.md](docs/publicacao.md#github-pages-grátis))* |
| Painel | https://roger-mont.github.io/gear-site/painel/ |
| Banco e login | Supabase, projeto **gear-site** (São Paulo) |
| Quadro de design | https://claude.ai/artifact/RgcKZEiRt878zmbnuNXWZr |

## O que tem no site

| Página | Conteúdo |
|---|---|
| **Início** (`index.html`) | Topo com chamada e placar (pódios, títulos, colocações) · faixa “o que fazemos” · **linha do tempo em carrossel**, um marco por ano · conquistas por temporada, com filtro · equipe (professores coordenadores e liderança) · apoio institucional · chamada final · rodapé com os logos do GEAR e da UEA |
| **Projetos** (`projetos.html`) | Todos os robôs em cartões com foto, filtráveis por categoria |
| **Painel** (`/painel/`) | Rota própria com login forte (senha + verificação em duas etapas). Edita textos, premiações, marcos, projetos, equipe, apoio, cores, molduras, enfeites e logos |

Destaques:

- **Tudo editável sem código:** textos de cada seção, esconder seções, cores (4 paletas prontas ou seletor de cor), fotos, logos.
- **6 molduras de foto** (polaroid com fita, polaroid reta, só fita, papel rasgado, cartão roxo, sem moldura) e **9 conjuntos de enfeites** opcionais com 16 peças de LEGO, eletrônica e mecânica.
- **Edição ao vivo com Supabase:** botão “Publicar no site”, sem trocar arquivo nem fazer commit.
- **Login forte:** senha + código de aplicativo autenticador, lista de editores e regras no banco.
- **Animações discretas** ao rolar e entre páginas, desligadas para quem prefere menos movimento.
- **Responsivo** (celular, tablet, desktop) e acessível por teclado.

<p align="center">
  <img src="docs/img/site/projetos-enfeites.jpg" alt="Cartões de projetos com molduras e enfeites" width="860">
</p>

## Começar em 1 minuto

Não precisa instalar nada nem compilar.

```bash
git clone <url-deste-repositorio>
cd <pasta-do-repositorio>

# qualquer servidor estático serve; exemplos:
python3 -m http.server 8000
# ou
npx serve .
```

Abra <http://localhost:8000>. O painel fica em <http://localhost:8000/painel/>. Em `localhost`, sem Supabase, ele abre em modo local, sem login.

> Também funciona com dois cliques no `index.html`, sem servidor.

## Estrutura do repositório

```
.
├── index.html          Página inicial
├── projetos.html       Página de projetos (robôs)
├── painel/
│   └── index.html      Painel de edição (rota /painel/, noindex)
├── css/
│   └── estilo.css      Todo o visual: variáveis de tema, molduras, enfeites, animações
├── js/
│   ├── dados.js        TODO o conteúdo do site (window.GEAR_DADOS)
│   ├── config.js       URL e chave pública do Supabase (vazio = sem nuvem)
│   ├── comum.js        Funções compartilhadas (tema, molduras, enfeites, rascunho…)
│   ├── nuvem.js        Leitura, login em 2 etapas, publicação e fotos via Supabase
│   ├── inicio.js       Monta a página inicial
│   └── admin.js        Painel de edição
├── img/                Logos e fotos
├── supabase.sql        Tabelas, histórico, editores e regras de segurança (igual ao banco)
└── docs/               Documentação e imagens
```

Detalhes de cada arquivo em [docs/arquitetura.md](docs/arquitetura.md).

## Painel de edição

Fica em **`/painel/`** (por exemplo, `https://roger-mont.github.io/gear-site/painel/`). Não há link para ele no site.

Para entrar:
1. E-mail e senha.
2. Código de 6 dígitos de um aplicativo autenticador. No primeiro acesso, aparece um QR code.
3. A conta precisa estar na lista de editores.

Sem o Supabase configurado, o painel fica bloqueado no site público e só abre no seu computador (`localhost`).

<p align="center">
  <img src="docs/img/site/painel-cores.jpg" alt="Aba Cores do painel" width="860">
</p>

| Aba | O que muda |
|---|---|
| Premiações | Adicionar, editar e remover resultados (a ordem é automática) |
| Linha do tempo | Marcos do carrossel: ano, título, texto, até 2 fotos, moldura e enfeites |
| Projetos | Robôs: nome, categoria, ano, selo, descrição, foto, moldura e enfeites |
| Equipe | Professores coordenadores e liderança estudantil |
| Apoio | Instituições parceiras e patrocinadores |
| Textos das seções | Títulos, textos e nomes no menu; mostrar ou esconder cada seção; imagem do topo |
| Cores | Paletas prontas ou uma cor de cada vez, com aviso de contraste |
| Dados do grupo | Nome, sigla, redes sociais e **logos** |
| Publicar | Publicar no site na hora (Supabase), ou baixar o `dados.js` como cópia de segurança |

Guia completo, aba por aba: [docs/painel.md](docs/painel.md).

## Publicar mudanças

O site está ligado ao Supabase. Para publicar, entre no painel, edite e clique em **Publicar no site**: a mudança vale na hora, para todo mundo, sem commit.

- Enquanto ninguém publicar pela primeira vez, o site mostra o conteúdo do `js/dados.js`.
- Ele também é o conteúdo reserva se o Supabase sair do ar.
- Sem Supabase (`js/config.js` vazio), o painel roda só em `localhost` e publica baixando um `dados.js` novo para o repositório.

Configuração do Supabase: [docs/supabase.md](docs/supabase.md). Hospedagem e domínio: [docs/publicacao.md](docs/publicacao.md).

## Segurança

| Camada | |
|---|---|
| Rota própria | `/painel/`, sem link no site, `noindex` |
| Senha | Supabase Auth, com limite de tentativas |
| 2 etapas | Código TOTP de aplicativo autenticador, obrigatório |
| Editores | Só contas na tabela `editores` publicam |
| Banco | Regras RLS exigem editor **e** 2 etapas, mesmo pela API |
| Sessão | Só na aba aberta; sai sozinha depois de 30 min sem uso |

<p align="center">
  <img src="docs/img/site/painel-login.jpg" alt="Login do painel" width="300">
  <img src="docs/img/site/painel-2fa.jpg" alt="Verificação em duas etapas" width="300">
</p>

Testes feitos, pendências e o que fazer em caso de problema: [docs/seguranca.md](docs/seguranca.md).

## Design (quadro estilo Figma)

O sistema visual do site está documentado num quadro: marca, cores, fontes, bordas e molduras, componentes, espaçamento, enfeites e as telas.

<p align="center">
  <img src="docs/img/design/00-visao-geral.jpg" alt="Vista geral do quadro de design" width="860">
</p>

| | |
|---|---|
| <img src="docs/img/design/01-marca.png" alt="Marca" width="420"> | <img src="docs/img/design/02-cores.png" alt="Cores" width="420"> |
| <img src="docs/img/design/03-fontes.png" alt="Fontes" width="420"> | <img src="docs/img/design/04-bordas-e-molduras.png" alt="Bordas e molduras" width="420"> |
| <img src="docs/img/design/05-componentes.png" alt="Componentes" width="420"> | <img src="docs/img/design/07-enfeites.png" alt="Enfeites" width="420"> |

Tokens, regras e cada quadro em tamanho real: [docs/design.md](docs/design.md).

## Tecnologias

- **HTML, CSS e JavaScript puros.** Sem framework, sem build, sem dependências.
- **CSS:** variáveis (`--roxo`, `--amarelo`…) e `color-mix()` para derivar cores do tema; `clip-path` para o papel rasgado; `scroll-snap` no carrossel; View Transitions entre páginas.
- **JS:** `IntersectionObserver` para animações e menu ativo; `localStorage` para o rascunho do painel.
- **Fontes:** Roboto, Roboto Condensed, Roboto Mono e Permanent Marker (Google Fonts).
- **[Supabase](https://supabase.com):** Postgres com RLS, Auth com MFA TOTP e Storage, via API REST, sem biblioteca.
- **Testes:** verificados com Playwright (erros de página, layout no celular e no desktop, fluxos do painel).

## Documentação completa

| Documento | Para quem | Conteúdo |
|---|---|---|
| [docs/painel.md](docs/painel.md) | Quem edita o site | Como usar cada aba do painel, fotos, molduras, enfeites, cores, logos |
| [docs/conteudo.md](docs/conteudo.md) | Quem edita à mão | Referência completa do `dados.js`, campo por campo |
| [docs/design.md](docs/design.md) | Design | Marca, cores, fontes, bordas, molduras, enfeites, componentes, espaçamento |
| [docs/arquitetura.md](docs/arquitetura.md) | Desenvolvimento | Como o código funciona: arquivos, fluxo de dados, tema, nuvem, animações |
| [docs/supabase.md](docs/supabase.md) | Quem configura | Situação do projeto, editores, histórico, backup, como recriar |
| [docs/seguranca.md](docs/seguranca.md) | Quem configura | Camadas de proteção, testes feitos, pendências, o que fazer em caso de problema |
| [docs/publicacao.md](docs/publicacao.md) | Quem configura | Rodar localmente e hospedar (GitHub Pages, Vercel, Netlify) |

## Créditos

- Conteúdo e logo: **GEAR – Grupo de Estudos Aplicados à Robótica**, EST/UEA.
- Logo da UEA: arquivos oficiais de [uea.edu.br](https://uea.edu.br), usados para identificar a instituição.
- Ilustrações e enfeites: desenhados em SVG para este site.
