# Painel de edição

O painel muda tudo o que aparece no site sem mexer em código. Ele fica numa rota própria, **`/painel/`**, sem link no site, e a página tem `noindex`, então não aparece no Google.

**Como entrar**

1. Abra `https://seusite/painel/`.
2. Digite e-mail e senha.
3. **Primeiro acesso:** escaneie o QR code com um aplicativo autenticador (Google Authenticator, Microsoft Authenticator, 1Password, Authy…) e digite o código de 6 dígitos.
4. **Nos próximos acessos:** basta o código atual do aplicativo.

- A sessão fica só na aba aberta: fechar a aba encerra o login.
- Depois de **30 minutos sem uso**, o painel sai sozinho.
- Só contas na tabela `editores` do Supabase entram. Configuração em [supabase.md](supabase.md).
- **Sem Supabase:** no site público aparece "Painel indisponível". No seu computador (`localhost` ou abrindo o arquivo), o painel abre em modo local, sem login, e as edições saem pelo **Baixar dados.js**.

---

## Como as edições são salvas

| Modo | Onde fica a edição | Como chega no site |
|---|---|---|
| **Com Supabase** (configurado) | Rascunho no navegador até clicar em **Publicar no site** | Na hora, para todo mundo ([supabase.md](supabase.md)) |
| **Sem Supabase** (só em `localhost`) | Rascunho salvo **só neste navegador** (`localStorage`) | Baixe o `dados.js` na aba Publicar e substitua `js/dados.js` no repositório |

- **Ver site com rascunho** (canto superior) abre o site com suas edições. Uma faixa amarela avisa que é o rascunho, com os botões *Ver versão publicada* e *Voltar ao painel*.
- O status ao lado do título mostra quando o rascunho foi salvo pela última vez. O salvamento é automático a cada mudança.
- **Descartar rascunho**, na aba Publicar, volta para a versão publicada. É preciso clicar duas vezes, para evitar acidentes.

---

## Abas

### Premiações

<img src="img/site/painel-premiacoes.jpg" alt="Aba Premiações" width="760">

- **Formulário rápido** no topo: ano, competição, categoria, colocação e robô → **Adicionar**. Os campos de competição e categoria sugerem os nomes já usados.
- **Colocação 0 = Homenagem / reconhecimento.** Aparece como selo roxo e não conta como colocação.
- Abaixo fica a lista de tudo o que já foi cadastrado, com edição direta nos campos e um botão **Remover**. A ordem no site é automática: por ano, depois por colocação.
- O placar do topo do site é calculado sozinho:
  - **pódios** = 1º a 3º lugar;
  - **títulos** = 1º lugar;
  - **colocações** = todos os resultados, menos homenagens.

### Linha do tempo

O carrossel da página inicial. Cada marco tem:

| Campo | Observação |
|---|---|
| Ano | `2025`, ou um texto como `Origem` (marcos sem número vêm primeiro e ganham uma engrenagem no lugar do ano) |
| Título e texto | Texto curto, de 2 a 4 linhas |
| Ilustração | Usada quando não há foto: sumô, seguidor de linha, Artbot, LEGO, evento, troféu, origem (logo do GEAR) |
| Fotos | Até **duas**, cada uma com legenda |
| Moldura | Uma das 6 molduras, com prévia |
| Enfeites | Opcional: um dos 9 conjuntos, com prévia |

O carrossel abre sempre no marco mais recente.

### Projetos

<img src="img/site/painel-projeto.jpg" alt="Edição de um projeto com moldura e enfeites" width="760">

- **+ Adicionar projeto** no fim da lista cria um robô novo.
- Campos:
  - nome;
  - categoria (vira filtro na página Projetos);
  - ano;
  - **resultado**, que é o selo amarelo, como `1º lugar · FUCAPI 2026`;
  - descrição;
  - ilustração;
  - foto;
  - **moldura**;
  - **enfeites**.
- No filtro, categorias com “sumô” no nome ficam juntas em **Sumô**, e as com “linha” em **Seguidor de Linha**.

### Equipe

Duas listas, cada pessoa com nome, cargo, detalhe e foto (sem foto, aparecem as iniciais):

- **Coordenação e orientação**: professores.
- **Liderança estudantil**: capitania e líderes de área.

### Apoio

Instituições e patrocinadores: nome, tipo (ex.: *Universidade sede*), texto e logo. Sem logo, aparece a sigla.

### Textos das seções

<img src="img/site/painel-secoes.jpg" alt="Aba Textos das seções" width="760">

- **Topo:**
  - etiqueta e título principal;
  - apresentação;
  - texto dos dois botões;
  - **imagem do topo** (vazio = ilustração do robô);
  - legenda, moldura e enfeites.
- **Faixa “o que fazemos”:** mostrar ou esconder, e o título e o texto de cada cartão.
- **Cada seção** (história, conquistas, equipe, apoio):
  - **Mostrar esta seção**, que também a tira do menu quando desmarcado;
  - nome no menu;
  - etiqueta, título e texto.
- **Chamada final** e **textos da página Projetos**.

### Cores

<img src="img/site/painel-cores.jpg" alt="Aba Cores" width="760">

- **Paletas prontas:** GEAR padrão, Roxo profundo, Grafite e Claro.
- **9 cores editáveis**, cada uma com seletor:

| Cor | Onde aparece |
|---|---|
| Fundo | Fundo da página |
| Fundo das faixas | Faixas alternadas, rodapé no tema claro |
| Cartões | Cartões, campos e filtros |
| Texto | Títulos e texto principal |
| Texto secundário | Descrições, legendas e menu |
| Cor principal (roxo) | Hero, selo Homenagem, hover de botões |
| Cor de apoio (roxo claro) | Contornos e bordas de destaque |
| Destaque (amarelo) | Botão principal, etiquetas, 1º lugar, fitas |
| Papel das molduras | Polaroid e papel rasgado |

- As mudanças aparecem na hora.
- O painel avisa quando o contraste do texto fica abaixo de **4,5 : 1**.
- Se o fundo for claro, o site entra no **modo claro**:
  - o logo do GEAR ganha um selo escuro;
  - o logo da UEA troca para a versão colorida.

### Dados do grupo

<img src="img/site/painel-geral.jpg" alt="Aba Dados do grupo" width="760">

- Sigla, nome, instituição, cidade, Instagram e LinkedIn.
- **Logos** (PNG ou SVG com fundo transparente):
  - logo completo do GEAR, no rodapé e no marco Origem;
  - ícone do GEAR, no cabeçalho e na aba do navegador;
  - logo da instituição em versão para fundo escuro e em versão para fundo claro.

### Publicar

<img src="img/site/painel-publicar.jpg" alt="Aba Publicar" width="760">

- **Com Supabase:**
  - **Publicar no site** (também no botão do topo) e **Descartar alterações**;
  - **Sair**, ao lado, encerra o login;
  - o bloco recolhido *Cópia de segurança (dados.js)* baixa, copia ou importa o arquivo.
- **Sem Supabase (localhost):**
  - **Baixar dados.js** ou **Copiar código**;
  - **Importar dados.js**, para continuar de um arquivo salvo;
  - **Descartar rascunho**.

---

## Fotos

| Jeito | Quando usar |
|---|---|
| **Botão Enviar foto** | **Recomendado.** Com Supabase, a foto é reduzida (até 1200 px) e vai para o bucket `fotos` (JPG, PNG ou WebP, até 5 MB); só o endereço fica salvo. Sem Supabase, a foto é reduzida (até 1200 px, JPEG; um PNG com menos de 300 KB fica como está) e vai **dentro** do `dados.js`, por isso prefira poucas. |
| **Caminho de arquivo** (`img/2025-artbot.jpg`) | Para fotos que já estão na pasta `img/` do repositório |
| Vazio | Mostra a ilustração escolhida |

## Molduras

| Moldura | Visual |
|---|---|
| Polaroid com fita (padrão) | Papel claro, levemente inclinado, fita amarela |
| Polaroid reta | Igual, sem inclinação |
| Só fita adesiva | Foto solta com duas fitas nos cantos |
| Papel rasgado | Bordas irregulares em cima e embaixo |
| Cartão roxo | Fundo escuro, contorno roxo, cantos arredondados |
| Sem moldura | Só a foto com cantos arredondados |

## Enfeites

Figurinhas opcionais nos cantos da foto. Usam as cores do tema e funcionam com qualquer moldura.

| Opção | Peças |
|---|---|
| Nenhum | — |
| Blocos de LEGO | bloco 2×2, bloco 2×1 |
| LEGO colorido | placa 1×4, peça redonda, bloco 2×1 |
| Eletrônica | LED, resistor, chip |
| Placa e bateria | placa microcontroladora, bateria, LED |
| Sensores e fios | sensor ultrassônico, fio jumper, servo |
| Mecânica | engrenagem, roda, porca |
| LEGO + eletrônica | bloco 2×2, resistor, capacitor |
| Robótica | engrenagem, placa, roda |

<img src="img/site/projetos-enfeites.jpg" alt="Projetos com molduras e enfeites" width="760">
