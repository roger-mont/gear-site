# Ligar o site ao Supabase (edição ao vivo)

Depois disso, o botão **Publicar no site** do painel muda o site para todo mundo na hora. Não precisa mais baixar nem trocar o `dados.js`.

## 1. Criar o projeto
1. Entre em supabase.com e crie um projeto gratuito (anote a senha do banco, mas o site não usa).
2. Espere uns 2 minutos até ficar pronto.

## 2. Criar tabela, regras e pasta de fotos
1. Menu **SQL Editor → New query**.
2. Cole o conteúdo do arquivo `supabase.sql` e clique em **Run**.

## 3. Criar o usuário do painel
1. **Authentication → Users → Add user → Create new user**.
2. Informe e-mail e senha, marque **Auto Confirm User**.
3. Um usuário por pessoa que for editar.
4. **Muito importante:** em **Authentication → Sign In / Providers**, desligue **Allow new users to sign up**. Assim ninguém de fora consegue criar conta e editar o site.

## 4. Pegar URL e chave
**Project Settings → API**:
- **Project URL**
- **anon public** key (é pública por desenho, pode ficar no código)

Nunca use a chave `service_role` no site.

## 5. Preencher `js/config.js`
```js
window.GEAR_NUVEM = {
  url: 'https://SEU-PROJETO.supabase.co',
  chave: 'SUA-CHAVE-ANON'
};
```
Suba o site de novo **uma única vez**. Daí em diante, tudo se edita pelo painel.

## Como funciona
- Visitantes: o site lê o conteúdo do Supabase ao abrir. Se o Supabase estiver fora do ar, usa a última cópia vista ou o `js/dados.js`.
- Painel: pede e-mail e senha. As edições ficam salvas no navegador até clicar em **Publicar no site**.
- Fotos: o botão **Enviar foto** manda para o Supabase Storage (pasta `fotos`) e guarda só o endereço.
- Histórico: a cada publicação a versão anterior vai para a tabela `site_historico` (últimas 50). Para voltar atrás, abra a tabela no Supabase e copie o JSON desejado de volta em `site`.
- Primeira publicação: enquanto a tabela estiver vazia, o site usa o `dados.js`. A primeira vez que você publicar, o conteúdo atual vai para o Supabase.
