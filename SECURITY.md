# SECURITY.md — Bilhar Arena

## Politica de Seguranca do Projeto

Este documento define as politicas, praticas e requisitos de segurança do Bilhar Arena. A seguranca e tratada como requisito do projeto, nao como funcionalidade adicionada depois.

---

## 1. Autenticacao

### 1.1 Armazenamento de Senhas

- Algoritmo: **BCrypt** (`BCryptPasswordEncoder` do Spring Security)
- Custo padrao: 10 (salt gerado automaticamente)
- NUNCA armazena senhas em texto puro
- NUNCA usa MD5, SHA1 ou qualquer hash nao adequado para senhas
- Campo no banco: `password_hash` (varchar com o hash completo)

### 1.2 Verificacao de Senhas

- Usa `passwordEncoder.matches(senhaDigitada, hashArmazenado)`
- NUNCA descriptografa o hash
- NUNCA recupera a senha original

### 1.3 JSON Web Tokens (JWT)

- **Access Token:** 30 minutos de validade
- **Refresh Token:** 7 dias de validade
- Assinatura: HMAC-SHA256 com chave de no minimo 256 bits
- Claims incluidas: `userId`, `email`, `type` (access/refresh), `tokenId` (refresh)
- NUNCA armazena informacoes sensiveis no token (CPF, dados bancarios, etc.)

### 1.4 Rotacao de Tokens

- A cada refresh, um NOVO access token e um NOVO refresh token sao gerados
- O refresh token anterior é descartado (nao pode ser reutilizado)
- Em caso de roubo de token, o dano é limitado a 30 minutos (access) ou 7 dias (refresh)

---

## 2. Autorizacao

### 2.1 Controle de Acesso

Cada requisicao deve verificar:
1. O usuario esta autenticado? (token JWT valido)
2. O usuario tem permissao para acessar ESTE recurso?

### 2.2 Niveis de Acesso (planejado)

| Nivel | Acesso |
|-------|--------|
| PUBLICO | TV, pagina publica do torneio |
| AUTENTICADO | Dashboard, jogadores, partidas, ranking |
| ADMIN (dono do estabelecimento) | CRUD torneios, gerenciar sistema |

### 2.3 OWASP Top 10 — Broken Access Control (#1)

- Validar que o usuario so acessa recursos do seu estabelecimento
- Nao confiar apenas em rotas "escondidas" ou IDs imprevisiveis
- Usar UUIDs em vez de IDs sequenciais

---

## 3. Protecao contra Ataques Comuns

### 3.1 Brute Force / Rate Limiting

- **Login:** maximo 5 tentativas falhas por email, bloqueio de 15 minutos
- Implementado via `LoginAttemptService` (armazenamento em memoria)
- Futuro: substituir por Redis em producao multi-instancia

### 3.2 SQL Injection

- Nao aplicavel: todas as queries usam Spring Data JPA (parameterized queries)
- NUNCA use concatenacao de strings em queries SQL

### 3.3 Cross-Site Scripting (XSS)

- React faz escape automatico de conteudo JSX
- Validar e sanitizar inputs do usuario no backend
- `Content-Type: application/json` em todas as respostas da API

### 3.4 Cross-Site Request Forgery (CSRF)

- CSRF desabilitado na API (stateless, usa JWT em header Authorization)
- Nao usar cookies para autenticacao

### 3.5 CORS

- Configurado em `CorsConfig.java`
- Em producao: restringir a origens especificas
- Em desenvolvimento: permitir origens do Vite (localhost:5173)

---

## 4. Gestao de Segredos

### 4.1 Variaveis de Ambiente

NUNCA hardcode valores sensiveis. Usar variaveis de ambiente:

```properties
jwt.secret=${JWT_SECRET}
jwt.expiration=${JWT_EXPIRATION_MS}
spring.datasource.password=${SPRING_DATASOURCE_PASSWORD}
```

### 4.2 Arquivo .env

- `.env` esta no `.gitignore` — NUNCA commitado
- Usar `.env.example` como template (sem valores reais)
- Em Docker: variaveis passadas via `environment` no `docker-compose.yml`

### 4.3 GitHub Secrets (futuro)

Para CI/CD, usar GitHub Secrets para:
- `JWT_SECRET`
- `DOCKER_PASSWORD`
- `SSH_KEY`

---

## 5. Logs e Auditoria

### 5.1 Logs de Seguranca

Eventos que DEVEM ser logados:
- Login bem-sucedido (email, timestamp, IP)
- Login mal-sucedido (email, timestamp, IP, motivo)
- Criacao de torneio (usuario, timestamp)
- Alteracao de resultados de partida
- Exclusao de dados
- Alteracao de permissoes

### 5.2 Protecao de Dados em Logs

NUNCA logar:
- Senhas (nem hash)
- Tokens JWT
- Dados bancarios

### 5.3 Nivel de Log

```properties
logging.level.br.com.bilhararena=INFO
logging.level.org.springframework.security=WARN
```

---

## 6. Transporte (HTTPS)

### 6.1 Producao

- OBRIGATORIO usar HTTPS
- `http://bilhararena.com` NUNCA
- `https://bilhararena.com` SEMPRE

### 6.2 Desenvolvimento

- Localhost e aceitavel sem HTTPS
- Qualquer acesso externo (rede local, internet) DEVE usar HTTPS

---

## 7. Banco de Dados

### 7.1 Acesso

- Porta 5432 (PostgreSQL) NUNCA exposta publicamente
- Apenas o backend deve ter acesso ao banco
- Em Docker: banco acessivel apenas na rede interna

### 7.2 Credenciais

- Usuario dedicado do banco (nao `postgres` admin)
- Senha forte com no minimo 16 caracteres
- Rotacao periodica de senhas

### 7.3 Backup

- Backup diario do banco de dados
- Reter backups por no minimo 30 dias
- Testar restauracao periodicamente

---

## 8. LGPD (Lei Geral de Protecao de Dados)

### 8.1 Dados Pessoais Armazenados

| Dado | Finalidade |
|------|------------|
| Nome | Identificacao do jogador |
| Email | Login e recuperacao de conta |
| Senha (hash) | Autenticacao |
| Nickname | Identificacao publica |
| Cidade | Estatisticas regionais |
| Ranking/partidas | Historico do jogador |

### 8.2 Requisitos

- [ ] Politica de Privacidade visivel no cadastro
- [ ] Consentimento explicito ao cadastrar
- [ ] Opcao de excluir conta e dados pessoais
- [ ] Exportacao dos dados do usuario (direito de portabilidade)

---

## 9. Checklist OWASP Top 10 (2021)

| # | Categoria | Status | Observacao |
|---|-----------|--------|------------|
| 1 | Broken Access Control | PARCIAL | Implementar ACL por estabelecimento |
| 2 | Cryptographic Failures | OK | BCrypt + JWT HMAC-SHA256 |
| 3 | Injection | OK | Spring Data JPA (parameterized) |
| 4 | Insecure Design | PARCIAL | Rate limit implementado, revisar design |
| 5 | Security Misconfiguration | PARCIAL | CORS, HTTPS em producao pendente |
| 6 | Vulnerable Components | OK | Dependencias gerenciadas via Maven/npm |
| 7 | Auth Failures | OK | JWT + Refresh Token + Rate Limit |
| 8 | Data Integrity Failures | OK | JWT assinado |
| 9 | Logging Failures | PARCIAL | Logs de auditoria a implementar |
| 10 | SSRF | OK | Aplicacao nao faz requests externos |

---

## 10. Resumo das Medidas Implementadas

| Medida | Status | Implementado em |
|--------|--------|-----------------|
| BCrypt para senhas | OK | Desde v1.0 |
| JWT com expiracao de 30min | OK | Julho 2026 |
| Refresh Token com rotacao | OK | Julho 2026 |
| Rate Limiting (5 tentativas, 15min) | OK | Julho 2026 |
| Secrets em variaveis de ambiente | OK | Julho 2026 |
| .env no .gitignore | OK | Desde v1.0 |
| CORS configurado | OK | Desde v1.0 |
| Validacao de DTOs | PARCIAL | Em andamento |
| Logs de auditoria | PENDENTE | Proxima versao |
| HTTPS | PENDENTE | Antes de ir para producao |
| ACL por estabelecimento | PENDENTE | Proxima versao |
| Politica de Privacidade (LGPD) | PENDENTE | Proxima versao |
| Backup automatizado | PENDENTE | Proxima versao |

---

## 11. Contato

Para reportar vulnerabilidades de seguranca, entre em contato com o mantenedor do projeto.

**Nao abra issues publicas para reportar vulnerabilidades de seguranca.**
