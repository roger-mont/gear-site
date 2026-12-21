# Segurança

Como o site e o painel são protegidos, o que foi testado e o que ainda depende de configuração manual.

<p align="center">
  <img src="img/site/painel-login.jpg" alt="Tela de login do painel" width="380">
</p>

## Visão geral

| Quem | Pode | Não pode |
|---|---|---|
| **Visitante** | Ler o conteúdo do site e abrir as fotos | Escrever no banco, enviar ou listar fotos, ver o histórico ou a lista de editores |
| **Conta fora da lista de editores** | Ver se ela mesma é editora | Publicar ou enviar fotos |
| **Editor** (conta na lista) | Publicar o site, enviar e apagar fotos, ler o histórico | Mexer na lista de editores (só pelo painel do Supabase) |

## Camadas

### 1. Painel numa rota própria

- O painel fica em **`/painel/`**. Nenhum link do site aponta para ele.
- A página tem `noindex, nofollow` e `referrer: no-referrer`.
- Não há atalhos escondidos (os antigos 5 cliques no © e o `geargear` foram removidos).
- A rota não é um segredo: quem protege é o login. Saber o endereço não dá acesso a nada.

### 2. Login

1. **E-mail e senha:** pelo Supabase Auth, que limita as tentativas (o painel mostra "Muitas tentativas").
2. **Lista de editores:** depois da senha, o painel confere a tabela `editores`. Se a conta não está lá, a sessão é encerrada e aparece "Sem permissão".

### 3. Sessão curta

- O token fica em `sessionStorage`: fechar a aba encerra o login.
- Depois de **30 minutos sem uso** (sem clique, tecla ou rolagem), o painel sai sozinho.
- **Sair** encerra a sessão também no Supabase (`/auth/v1/logout`).
- O rascunho das edições fica no `localStorage` e não contém nenhuma credencial.

### 4. Regras no banco (RLS)

É a camada que vale de verdade: funciona mesmo para quem chama a API direto, sem o painel.

| Tabela / recurso | Leitura | Escrita |
|---|---|---|
| `site` | Todos | `privado.pode_editar()` |
| `site_historico` | `privado.pode_editar()` | Só o trigger (automático ao publicar) |
| `editores` | Cada conta vê só a própria linha | Ninguém pela API (só o SQL Editor / service role) |
| Bucket `fotos` | Público pelo endereço; **listagem bloqueada** | Envio e exclusão com `privado.pode_editar()` |

`privado.pode_editar()` é verdadeira só quando `auth.uid()` (a conta do token) está na tabela `editores`.

As funções ficam no schema `privado`, que **não é exposto pela API**, então ninguém as chama por `/rest/v1/rpc`.

### 5. Fotos

- O bucket aceita só `image/jpeg`, `image/png` e `image/webp`, até **5 MB**.
- SVG fica de fora porque pode carregar script.
- O painel ainda reduz as fotos para no máximo 1200 px antes de enviar.

### 6. Chaves

- O `js/config.js` guarda só a **chave pública** (`anon`), feita para ficar no navegador.
- A chave `service_role` / `secret` **nunca** vai para o site nem para o repositório.

## O que foi testado

**No projeto real `gear-site`** (21/12/2026):

| Teste | Resultado |
|---|---|
| Visitante lê `site` | ✅ permitido |
| Visitante grava em `site` | ✅ bloqueado (`42501`, regra de RLS) |
| Visitante chama `/rpc/pode_editar` | ✅ função não existe na API |
| Visitante lê `editores` | ✅ lista vazia |
| Visitante lista o bucket `fotos` | ✅ lista vazia |
| Visitante envia foto | ✅ bloqueado (`403`) |
| Login com senha errada no painel | ✅ "E-mail ou senha incorretos." |
| Conta **não** editora grava | ✅ bloqueado |
| Conta editora grava e atualiza | ✅ permitido, e o histórico registra a versão anterior |
| Verificador de segurança do Supabase (Security Advisor) | ✅ nenhum alerta sobre o banco. Resta um aviso de configuração: a proteção contra senhas vazadas está desligada (recurso do plano Pro) |

Os três últimos testes rodaram no SQL Editor, simulando cada tipo de conta dentro de uma transação desfeita no fim, sem deixar dados.

**Com um Supabase simulado** (Playwright): senha errada, login de editor, publicação, recarregar a página mantendo o login, conta fora da lista, painel bloqueado sem Supabase no site público, modo local em `localhost`.

## Pendências (configuração manual no Supabase)

Estas opções não têm ferramenta de automação e precisam ser feitas no painel do Supabase, no projeto **gear-site**:

- [ ] **Authentication → Sign In / Providers → Email:** desligar **Allow new users to sign up**. Hoje está ligado. Quem se cadastrar não consegue editar, mas é melhor fechar.
- [ ] **Password requirements:** mínimo de 12 caracteres, com minúsculas, maiúsculas, números e símbolos.
- [ ] Criar o primeiro editor e incluí-lo na tabela `editores` ([supabase.md](supabase.md#4-criar-quem-edita)).
- [ ] *(Opcional)* **Attack Protection:** CAPTCHA e proteção contra senhas vazadas (esta só no plano pago).

## Se algo der errado

| Situação | O que fazer |
|---|---|
| Alguém esqueceu a senha | Enviar recuperação de senha ([supabase.md](supabase.md#esqueceu-a-senha)) |
| Alguém saiu da equipe | `delete from public.editores where email = '…';` e, se quiser, apagar o usuário em **Authentication → Users** |
| Suspeita de senha vazada | Trocar a senha em **Authentication → Users** (ou tirar a conta de `editores` na hora) |
| Conteúdo publicado por engano | Copiar a versão anterior de `site_historico` de volta para `site` ([supabase.md](supabase.md#histórico-e-como-voltar-atrás)) |
| Chave `service_role` exposta por acidente | **Project Settings → API Keys**: gerar uma nova e revogar a antiga |
