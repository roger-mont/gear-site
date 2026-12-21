<p align="center">
  <img src="img/logo-gear.png" alt="Logo do GEAR" width="180">
</p>

<h1 align="center">Site do GEAR · Robótica UEA</h1>

<p align="center">
  Landing page do <b>GEAR – Grupo de Estudos Aplicados à Robótica</b> da Escola Superior de Tecnologia da Universidade do Estado do Amazonas (EST/UEA), em Manaus.<br>
  HTML, CSS e JavaScript puros, com um painel escondido para editar tudo sem programar.
</p>

<p align="center">
  <img src="docs/img/site/hero.jpg" alt="Topo do site do GEAR" width="860">
</p>

---

## Sumário

- [O que tem no site](#o-que-tem-no-site)
- [Começar em 1 minuto](#começar-em-1-minuto)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Painel de edição](#painel-de-edição)
- [Publicar mudanças](#publicar-mudanças)
- [Design (quadro estilo Figma)](#design-quadro-estilo-figma)
- [Tecnologias](#tecnologias)
- [Documentação completa](#documentação-completa)
- [Créditos](#créditos)

## O que tem no site

| Página | Conteúdo |
|---|---|
| **Início** (`index.html`) | Topo com chamada e placar (pódios, títulos, colocações) · faixa “o que fazemos” · **linha do tempo em carrossel**, um marco por ano · conquistas por temporada, com filtro · equipe (professores coordenadores e liderança) · apoio institucional · chamada final · rodapé com os logos do GEAR e da UEA |
| **Projetos** (`projetos.html`) | Todos os robôs em cartões com foto, filtráveis por categoria |
| **Painel** (`/painel/`) | Rota própria com login forte (senha + verificação em duas etapas). Edita textos, premiações, marcos, projetos, equipe, apoio, cores, molduras, enfeites e logos |

Destaques:

- **Tudo editável sem código:** textos de cada seção, esconder seções, cores (4 paletas prontas ou seletor de cor), fotos, logos.
- **6 molduras de foto** (polaroid com fita, polaroid reta, só fita, papel rasgado, cartão roxo, sem moldura) e **9 conjuntos de enfeites** opcionais com 16 peças de LEGO, eletrônica e mecânica.
- **Edição ao vivo opcional com Supabase:** login no painel e botão “Publicar no site”, sem trocar arquivo.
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
│   ├── config.js       URL e chave do Supabase (vazio = sem nuvem)
│   ├── comum.js        Funções compartilhadas (tema, molduras, enfeites, rascunho…)
│   ├── nuvem.js        Leitura, login, publicação e fotos via Supabase
│   ├── inicio.js       Monta a página inicial
│   └── admin.js        Painel de edição
├── img/                Logos e fotos
├── supabase.sql        Tabelas, histórico e regras de segurança do Supabase
└── docs/               Documentação e imagens
```

Detalhes de cada arquivo em [docs/arquitetura.md](docs/arquitetura.md).

## Painel de edição

Fica em **`/painel/`** (por exemplo, `https://roger-mont.github.io/gear-site/painel/`). Não há link para ele no site.

O acesso é por **e-mail e senha + código de um aplicativo autenticador**, e só contas na lista de editores do Supabase podem publicar. Sem o Supabase configurado, o painel fica bloqueado no site público e só abre no seu computador (`localhost`). Detalhes em [docs/supabase.md](docs/supabase.md#segurança-do-login).

<p align="center">
  <img src="docs/img/site/painel-cores.jpg" alt="Aba Cores do painel" width="860">
</p>

| Aba | O que muda |
|---|---|
| Premiações | Adicionar, editar, remover e reordenar resultados |
| Linha do tempo | Marcos do carrossel: ano, título, texto, até 2 fotos, moldura e enfeites |
| Projetos | Robôs: nome, categoria, ano, selo, descrição, foto, moldura e enfeites |
| Equipe | Professores coordenadores e liderança estudantil |
| Apoio | Instituições parceiras e patrocinadores |
| Textos das seções | Títulos, textos e nomes no menu; mostrar ou esconder cada seção; imagem do topo |
| Cores | Paletas prontas ou uma cor de cada vez, com aviso de contraste |
| Dados do grupo | Nome, sigla, redes sociais e **logos** |
| Publicar | Baixar/copiar o `dados.js`, ou publicar direto (com Supabase) |

Guia completo, aba por aba: [docs/painel.md](docs/painel.md).

## Publicar mudanças

Há dois modos:

1. **Sem servidor (padrão).** O painel salva um rascunho no navegador. Para publicar, baixe o `js/dados.js` gerado e substitua o arquivo no repositório. GitHub Pages, Vercel e Netlify atualizam sozinhos.
2. **Com Supabase (edição ao vivo).** Preencha `js/config.js`, e o painel passa a pedir login e publica na hora para todo mundo. Passo a passo em [docs/supabase.md](docs/supabase.md).

Hospedagem e domínio: [docs/publicacao.md](docs/publicacao.md).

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
- **Opcional:** [Supabase](https://supabase.com) (Postgres, Auth e Storage) via API REST, sem biblioteca.
- **Testes:** verificados com Playwright (erros de página, layout no celular e no desktop, fluxos do painel).

## Documentação completa

| Documento | Para quem | Conteúdo |
|---|---|---|
| [docs/painel.md](docs/painel.md) | Quem edita o site | Como usar cada aba do painel, fotos, molduras, enfeites, cores, logos |
| [docs/conteudo.md](docs/conteudo.md) | Quem edita à mão | Referência completa do `dados.js`, campo por campo |
| [docs/design.md](docs/design.md) | Design | Marca, cores, fontes, bordas, molduras, enfeites, componentes, espaçamento |
| [docs/arquitetura.md](docs/arquitetura.md) | Desenvolvimento | Como o código funciona: arquivos, fluxo de dados, tema, nuvem, animações |
| [docs/supabase.md](docs/supabase.md) | Quem configura | Ligar o Supabase para edição ao vivo |
| [docs/publicacao.md](docs/publicacao.md) | Quem configura | Rodar localmente e hospedar (GitHub Pages, Vercel, Netlify) |

## Créditos

- Conteúdo e logo: **GEAR – Grupo de Estudos Aplicados à Robótica**, EST/UEA.
- Logo da UEA: arquivos oficiais de [uea.edu.br](https://uea.edu.br), usados para identificar a instituição.
- Ilustrações e enfeites: desenhados em SVG para este site.
