# Supabase: edição ao vivo e login do painel

O Supabase guarda o conteúdo publicado, as fotos e as contas de quem edita. Com ele:

- o botão **Publicar no site** muda o site para todo mundo na hora, sem trocar arquivo;
- o painel exige login com **verificação em duas etapas** (ver [seguranca.md](seguranca.md)).

## Situação atual

| Item | Estado |
|---|---|
| Projeto | **gear-site**, região São Paulo (`sa-east-1`), plano gratuito |
| URL | `https://fvwvzulobvqirluanrii.supabase.co` |
| Tabelas, regras, funções e bucket `fotos` | ✅ Criados (migrações `gear_site_inicial` e `funcoes_em_schema_privado`, iguais ao `supabase.sql`) |
| `js/config.js` | ✅ Preenchido com a URL e a chave pública (`anon`) |
| Security Advisor | ✅ Nenhum alerta |
| Conteúdo na tabela `site` | Vazia: o site mostra o `js/dados.js` até a primeira publicação |
| Cadastro público desligado | ⬜ **Pendente** ([passo 3](#3-ajustar-o-login-authentication)) |
| Regras de senha forte | ⬜ **Pendente** ([passo 3](#3-ajustar-o-login-authentication)) |
| Primeiro editor | ⬜ **Pendente** ([passo 4](#4-criar-quem-edita)) |

Os passos 1, 2, 5 e 6 abaixo já foram feitos. Eles ficam documentados para recriar o projeto, se for preciso.

---

## 1. Criar o projeto

1. Entre em supabase.com e crie um projeto gratuito. Anote a senha do banco, mesmo que o site não a use.
2. Espere uns 2 minutos até ele ficar pronto.

## 2. Criar tabelas, regras e pasta de fotos

1. Abra **SQL Editor → New query**.
2. Cole o conteúdo do arquivo [`supabase.sql`](../supabase.sql) e clique em **Run**. Pode rodar de novo sem problema.

O que o script cria:

| Objeto | Para quê |
|---|---|
| `public.site` | Uma linha (`id = 'principal'`) com todo o conteúdo em `dados` (JSON) |
| `public.site_historico` | As 50 últimas versões anteriores, gravadas pelo trigger a cada publicação |
| `public.editores` | Quem pode publicar (`user_id`, `email`) |
| `privado.pode_editar()` | Verdadeira só para editor com 2 etapas (`aal2`). Usada nas regras |
| `privado.guardar_historico()` | Função do trigger de histórico |
| Bucket `fotos` | Público, só JPG/PNG/WebP, até 5 MB |
| Regras (RLS) | Ver a tabela em [seguranca.md](seguranca.md#4-regras-no-banco-rls) |

## 3. Ajustar o login (Authentication)

| Onde | O que fazer |
|---|---|
| **Sign In / Providers → Email** | Desligue **Allow new users to sign up** |
| **Sign In / Providers → Email → Password requirements** | Mínimo de **12** caracteres, com **minúsculas, maiúsculas, números e símbolos** |
| **Multi-Factor → TOTP (App Authenticator)** | Deixe **Enabled** (já vem ligado) |
| **Attack Protection** | *(Opcional)* CAPTCHA e **Leaked password protection** (esta no plano pago) |

## 4. Criar quem edita

1. Abra **Authentication → Users → Add user → Create new user**.
2. Digite e-mail e uma senha forte e marque **Auto Confirm User**.
3. Libere a pessoa como editora no **SQL Editor**:

```sql
insert into public.editores (user_id, email)
select id, email from auth.users where email = 'pessoa@exemplo.com';
```

4. No primeiro acesso a `/painel/`, a pessoa escaneia o QR code com o aplicativo autenticador.

**Ver quem é editor:** `select email, criado from public.editores;`

**Tirar o acesso:** `delete from public.editores where email = 'pessoa@exemplo.com';`

### Perdeu o celular do autenticador?

Abra **Authentication → Users → (usuário) → Remove MFA factor**, ou use o SQL Editor:

```sql
delete from auth.mfa_factors where user_id = (select id from auth.users where email = 'pessoa@exemplo.com');
```

No próximo login, o painel mostra um QR code novo.

## 5. Pegar a URL e a chave

Em **Project Settings → API Keys**, anote:

- a **Project URL**;
- a chave **anon** (legada, um JWT que começa com `eyJ…`) ou a **publishable** (`sb_publishable_…`). O site aceita as duas.

As duas são públicas por desenho. **Nunca** coloque a `service_role` ou a `secret` no site.

## 6. Preencher `js/config.js`

```js
window.GEAR_NUVEM = {
  url: 'https://SEU-PROJETO.supabase.co',
  chave: 'SUA-CHAVE-PUBLICA'
};
```

Faça commit. Daí em diante, tudo se edita pelo painel. Com os dois campos vazios, o site volta a usar só o `js/dados.js`.

---

## Como funciona no dia a dia

- **Visitantes:** o site busca a linha `principal` ao abrir, com limite de 3,5 s. Se o Supabase estiver fora do ar, usa a última cópia vista naquele navegador ou o `js/dados.js`; se a tabela estiver vazia, usa o `js/dados.js`.
- **Painel:** as edições ficam salvas no navegador como rascunho até você clicar em **Publicar no site**.
- **Fotos:** o botão **Enviar foto** manda a imagem para o bucket `fotos` e guarda só o endereço nos dados.
- **Primeira publicação:** enquanto `site` estiver vazia, vale o `dados.js`. Na primeira vez que alguém publicar, o conteúdo atual do painel vai para o Supabase.

## Histórico e como voltar atrás

Cada publicação guarda a versão anterior em `site_historico`, que mantém as 50 últimas.

```sql
-- ver as versões
select n, atualizado, guardado_em from public.site_historico order by n desc;

-- voltar para a versão N
update public.site set dados = (select dados from public.site_historico where n = N), atualizado = now()
where id = 'principal';
```

## Backup

- Na aba **Publicar** do painel, o bloco *Cópia de segurança* baixa o `dados.js` com tudo o que está no painel.
- Faça commit desse arquivo de vez em quando: ele também é o conteúdo reserva quando o Supabase está fora do ar.

## Projeto pausado

No plano gratuito, o Supabase **pausa projetos sem uso por cerca de uma semana**. O site continua no ar com o `dados.js` ou a cópia em cache, mas o painel não consegue entrar. Para reativar, abra o projeto em supabase.com e clique em **Restore**.
