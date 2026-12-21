# Publicação

O site é estático: basta servir a pasta como está. Não há build.

## Rodar localmente

Abrir o `index.html` com dois cliques funciona, mas alguns navegadores limitam o `localStorage` em `file://`. Prefira um servidor local:

```bash
# Python (já vem no macOS e na maioria dos Linux)
cd gear-site
python3 -m http.server 8080
# abra http://localhost:8080
```

```bash
# Node.js
npx serve .
```

O painel fica em `http://localhost:8080/painel/` (em localhost, sem Supabase, abre sem login).

## GitHub Pages (grátis)

1. No repositório, vá em **Settings → Pages**.
2. Em **Source**, escolha **Deploy from a branch**, depois a branch `main` e a pasta `/ (root)`.
3. Salve. Em cerca de um minuto, o site estará em `https://<usuario>.github.io/<repositorio>/`. Para este repositório: https://roger-mont.github.io/gear-site/
4. *(Opcional)* Para usar um domínio próprio, preencha **Custom domain** e crie um registro `CNAME` no seu provedor de DNS.

Cada `git push` na `main` atualiza o site.

## Vercel ou Netlify

1. Importe o repositório no painel do serviço.
2. **Framework:** *Other* / *None*. **Build command:** vazio. **Output directory:** `.` (raiz).
3. Deploy. Cada push publica uma nova versão.

## Atualizar o conteúdo

| Modo | Passos |
|---|---|
| **Com Supabase** (configurado) | `/painel/` → e-mail e senha → edite → **Publicar no site**. Pronto, sem commit. |
| **Sem Supabase** | Em `localhost`: painel → edite → aba **Publicar** → **Baixar dados.js** → substitua `js/dados.js` no repositório → commit. A hospedagem atualiza sozinha. |

De vez em quando, vale baixar a *Cópia de segurança (dados.js)* no painel e fazer commit dela: é o conteúdo reserva se o Supabase sair do ar.

## Supabase

O site já está ligado ao projeto **gear-site**. Situação, pendências e como recriar: [supabase.md](supabase.md). Segurança: [seguranca.md](seguranca.md).

## Endereços

| | |
|---|---|
| Site | https://roger-mont.github.io/gear-site/ |
| Projetos | https://roger-mont.github.io/gear-site/projetos.html |
| Painel | https://roger-mont.github.io/gear-site/painel/ |

O painel precisa da barra no fim (`/painel/`). Sem ela, o GitHub Pages redireciona sozinho.

## Antes de publicar

- [ ] Abrir as três páginas em 1280 px e no celular.
- [ ] Clicar em todos os filtros e no carrossel.
- [ ] Conferir se o console (F12) não mostra erros.
- [ ] Se trocou cores, conferir se o painel não mostra aviso de contraste.
- [ ] Abrir `/painel/` numa aba anônima e conferir se pede login.

## Cache do navegador

O GitHub Pages deixa os arquivos em cache por cerca de 10 minutos. Por isso, as páginas carregam CSS e JS com um número de versão: `js/admin.js?v=202612211258`.

- **Ao mudar qualquer arquivo em `js/` ou `css/`**, troque o número `?v=` nos três HTML (`index.html`, `projetos.html`, `painel/index.html`). Pode ser a data e a hora. Assim, quem visita baixa a versão nova.
- Para ver uma mudança na hora, recarregue sem cache: **Ctrl + Shift + R** (no Mac, **Cmd + Shift + R**).
- Publicações feitas pelo painel (Supabase) **não** dependem disso: o conteúdo é buscado sem cache a cada visita.
