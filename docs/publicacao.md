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
3. Salve. Em cerca de um minuto, o site estará em `https://<usuario>.github.io/<repositorio>/`.
4. *(Opcional)* Para usar um domínio próprio, preencha **Custom domain** e crie um registro `CNAME` no seu provedor de DNS.

Cada `git push` na `main` atualiza o site.

## Vercel ou Netlify

1. Importe o repositório no painel do serviço.
2. **Framework:** *Other* / *None*. **Build command:** vazio. **Output directory:** `.` (raiz).
3. Deploy. Cada push publica uma nova versão.

## Atualizar o conteúdo

| Modo | Passos |
|---|---|
| **Sem Supabase** | Painel → edite → aba **Publicar** → **Baixar dados.js** → substitua `js/dados.js` no repositório (pelo site do GitHub: *Add file → Upload files*) → commit. A hospedagem atualiza sozinha. |
| **Com Supabase** | Painel → entrar → edite → **Publicar no site**. Pronto, sem commit. |

Fotos sem Supabase: suba os arquivos na pasta `img/` e use o caminho (`img/minha-foto.jpg`) no painel.

## Supabase (edição ao vivo)

Passo a passo completo em [supabase.md](supabase.md). Resumo:

1. Crie um projeto em supabase.com e rode `supabase.sql` no **SQL Editor**.
2. Crie o usuário de quem vai editar em **Authentication → Users**.
3. Preencha `url` e `chave` (anon) em `js/config.js` e faça commit.

## Antes de publicar

- [ ] Abrir as três páginas em 1280 px e no celular.
- [ ] Clicar em todos os filtros e no carrossel.
- [ ] Conferir se o console (F12) não mostra erros.
- [ ] Se trocou cores, conferir se o painel não mostra aviso de contraste.
