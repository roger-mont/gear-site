# Ligar o site ao Supabase (edição ao vivo e login do painel)

Com o Supabase ligado:

- o botão **Publicar no site** do painel muda o site para todo mundo na hora, sem baixar nem trocar o `dados.js`;
- o painel passa a exigir login com **verificação em duas etapas**.

## 1. Criar o projeto

1. Entre em supabase.com e crie um projeto gratuito. Anote a senha do banco, mesmo que o site não a use.
2. Espere uns 2 minutos até ele ficar pronto.

## 2. Criar tabelas, regras e pasta de fotos

1. Abra **SQL Editor → New query**.
2. Cole o conteúdo do arquivo `supabase.sql` e clique em **Run**.

## 3. Ajustar o login (Authentication)

| Onde | O que fazer |
|---|---|
| **Sign In / Providers → Email** | Desligue **Allow new users to sign up**, para que ninguém de fora crie conta |
| **Multi-Factor → TOTP (App Authenticator)** | Deixe **Enabled** (vem ligado) |
| **Sign In / Providers → Email → Password requirements** | Mínimo de **12** caracteres, com **letras minúsculas, maiúsculas, números e símbolos** |
| **Attack Protection** | Ligue **Leaked password protection** (plano pago) e, se quiser, CAPTCHA |
| **Sessions** | *(Opcional)* Timebox de sessão de 12 h |

## 4. Criar quem edita

1. Abra **Authentication → Users → Add user → Create new user**.
2. Digite e-mail e uma senha forte e marque **Auto Confirm User**.
3. Libere a pessoa como editora no **SQL Editor**:

```sql
insert into public.editores (user_id, email)
select id, email from auth.users where email = 'pessoa@exemplo.com';
```

Para tirar o acesso de alguém: `delete from public.editores where email = 'pessoa@exemplo.com';`

## 5. Pegar a URL e a chave

Em **Project Settings → API Keys**, anote:

- a **Project URL**;
- a chave **publishable** (`sb_publishable_…`) ou a **anon** antiga.

As duas são públicas por desenho e podem ficar no código.

**Nunca** coloque a chave `service_role` ou `secret` no site.

## 6. Preencher `js/config.js`

```js
window.GEAR_NUVEM = {
  url: 'https://SEU-PROJETO.supabase.co',
  chave: 'SUA-CHAVE-PUBLICA'
};
```

Faça commit **uma única vez**. Daí em diante, tudo se edita pelo painel.

## Segurança do login

| Camada | Como funciona |
|---|---|
| **Senha** | Supabase Auth, com as regras de senha do passo 3. O próprio Supabase limita as tentativas e responde *"Muitas tentativas"* |
| **Duas etapas (TOTP)** | No primeiro acesso, o painel mostra um QR code para o aplicativo autenticador. Depois disso, cada entrada pede o código de 6 dígitos |
| **Lista de editores** | Mesmo com senha e código certos, só publica quem está na tabela `editores` |
| **Regras no banco (RLS)** | A escrita em `site`, a leitura do histórico e o envio de fotos exigem `pode_editar()`, ou seja, conta em `editores` **e** token `aal2`. O bloqueio vale mesmo para quem tente usar a API sem passar pelo painel |
| **Sessão curta** | O login fica só na aba (`sessionStorage`), termina ao fechar a aba e sai sozinho depois de 30 min sem uso |
| **Fotos** | Só imagens JPG, PNG ou WebP, até 5 MB |
| **Sem cadastro aberto** | O cadastro público fica desligado (passo 3) |

**Perdeu o celular do autenticador?** Um administrador apaga o fator da pessoa. No painel do Supabase, abra **Authentication → Users → (usuário) → Remove MFA factor**. Ou use o SQL Editor:

```sql
delete from auth.mfa_factors where user_id = (select id from auth.users where email = 'pessoa@exemplo.com');
```

No próximo login, o painel mostra um QR code novo.

## Como funciona

- **Visitantes:** o site lê o conteúdo do Supabase ao abrir. Se o Supabase estiver fora do ar, usa a última cópia vista ou o `js/dados.js`.
- **Painel:** as edições ficam salvas no navegador até você clicar em **Publicar no site**.
- **Fotos:** o botão **Enviar foto** manda a imagem para o Supabase Storage (pasta `fotos`) e guarda só o endereço.
- **Histórico:** a cada publicação, a versão anterior vai para a tabela `site_historico`, que guarda as últimas 50. Para voltar atrás, copie o JSON da versão desejada de volta para `site`.
- **Primeira publicação:** enquanto a tabela estiver vazia, o site usa o `dados.js`. Na primeira vez que você publicar, o conteúdo atual vai para o Supabase.
