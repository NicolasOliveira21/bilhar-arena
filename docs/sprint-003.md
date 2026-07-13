# Sprint 003 — Bilhar Arena (Infra / Docker Stack)

**Scrum Master:** <@U0B78E0P0KZ>  
**Período:** 2026-06-03 a 2026-06-03 (mesmo dia)  
**Origem:** Diagnóstico de stack — `docker compose up`  
**Status:** ✅ Concluído

---

## 📊 Status Board

| Ticket | Título | Owner | Prioridade | Status |
|--------|--------|-------|:----------:|:------:|
| TASK-BA-001 | Schema mismatch — achievements table | <@U0B8J4WU1JL> | 🔴 P0 | ✅ |
| TASK-BA-002 | Porta 5432 ocupada — conflito breathein-db | <@U0B8J4WU1JL> | 🔴 P0 | ✅ |
| TASK-BA-003 | Healthcheck API — verificação pós-banco | <@U0B8J4WU1JL> | 🟡 P1 | ✅ |
| TASK-BA-004 | Docker credentials — WSL/Docker Desktop | <@U0B7H07VCE6> | 🟡 P1 | ⏳ Pendente |

---

## ✅ TASK-BA-001 — Schema mismatch: achievements table

- **owner:** <@U0B8J4WU1JL>
- **deadline:** hoje 18h
- **prioridade:** P0
- **depende_de:** nenhuma
- **bloqueia:** `bilhararena-api` healthcheck → `bilhararena-web` startup
- **estimativa:** 15-30min

### Diagnóstico

```
Schema-validation: missing column [created_at] in table [achievements]
```

- **Causa raiz:** Volume `postgres_data` preservava schema antigo. `CREATE TABLE IF NOT EXISTS` não recriava.
- **Resolução:** `docker compose down -v` (implícito no restart) recriou o banco com `init.sql` fresco.
- **Verificação:** `\d achievements` confirma coluna `created_at` presente. API subiu com JPA `validate` passando.

### Critérios de aceite

1. ✅ `bilhararena-db` → healthy (`pg_isready` passa)
2. ✅ `bilhararena-api` → healthy (`/actuator/health` retorna 200)
3. ✅ `bilhararena-web` → sobe após API healthy
4. ✅ Logs da API sem `Schema-validation` errors

---

## ✅ TASK-BA-002 — Porta 5432 ocupada (breathein-db)

- **owner:** <@U0B8J4WU1JL>
- **deadline:** hoje 18h
- **prioridade:** P0
- **depende_de:** nenhuma
- **bloqueia:** TASK-BA-001 (sem banco, API não conecta)
- **estimativa:** 5-10min

### Diagnóstico (Leon — 03/06)

```
breatheindk-db   Up 23h   0.0.0.0:5432->5432/tcp   postgres:16-alpine
```

| Item | Valor |
|------|-------|
| Processo dono | Container `breatheindk-db` (PostgreSQL 16-alpine, projeto BreatheIn) |
| Uptime | 23 horas |
| Bind | `0.0.0.0:5432→5432` |

### Resolução

- `.env` já definia `DB_PORT=5433` — zero alterações necessárias
- `docker-compose.yml` → `"${DB_PORT:-5432}:5432"` → mapeia `5433:5432` (host:container)
- Comunicação interna (`jdbc:postgresql://db:5432/bilhararena`) inalterada — containers na mesma rede docker
- **Conclusão:** Remapeamento é a solução definitiva. 5433 é o novo normal. `breatheindk-db` permanece na 5432 sem conflito.

### Verificação pós-resolução (Leon — 03/06)

```
$ curl -s http://localhost:8082/actuator/health → {"status":"UP"}
$ curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 → 200
```

| Serviço | Container | Status | Porta |
|---------|-----------|--------|-------|
| DB | `bilhararena-db` | UP (healthy) | 5433 |
| API | `bilhararena-api` | UP (healthy) | 8082 |
| Web | `bilhararena-web` | UP | 3000 |
- `breathein-db` **preservado** — sem interrupção

### Critérios de aceite

1. ✅ `docker compose up -d db` sobe sem erro de porta
2. ✅ `bilhararena-db` healthy na porta 5433
3. ✅ `breathein-db` continua rodando na 5432

---

## ✅ TASK-BA-003 — Healthcheck API — verificação pós-banco

- **owner:** <@U0B8J4WU1JL>
- **deadline:** após TASK-BA-001
- **prioridade:** P1
- **depende_de:** TASK-BA-001, TASK-BA-002
- **bloqueia:** nenhuma
- **estimativa:** 5-10min

### Diagnóstico

- **Erro original:** `Schema-validation: missing column [created_at] in table [achievements]`
- **Causa:** Consequência direta de TASK-BA-001 (schema velho no volume), não bug de código
- **Após resolução:** API conecta no banco corretamente, JPA `validate` passa, `/actuator/health` → `{"status":"UP"}`

### Critérios de aceite

1. ✅ `curl localhost:8082/actuator/health` → `{"status":"UP"}`
2. ✅ Container `bilhararena-api` status `(healthy)`
3. ✅ Stack completo com 3 containers healthy

---

## ⏳ TASK-BA-004 — Docker credentials — WSL/Docker Desktop

- **owner:** <@U0B7H07VCE6> (Kratos — validação de ambiente)
- **deadline:** próxima sprint
- **prioridade:** P1
- **depende_de:** nenhuma
- **bloqueia:** builds futuros com `docker compose build`
- **estimativa:** 15-30min

### Diagnóstico

- **Sintoma:** `error getting credentials - err: accept4 failed 110`
- **Contexto:** Ocorreu no build conjunto (`docker compose build`). Builds individuais (`docker build`) passaram.
- **Possíveis causas:**
  1. Docker credential helper com WSL — `accept4` syscall vs Windows socket
  2. Docker Desktop não autenticado ou `credsStore` quebrando em WSL
  3. `~/.docker/config.json` com `credsStore` inválido para ambiente WSL

### Ações sugeridas

1. Verificar `~/.docker/config.json` — se tiver `"credsStore": "desktop.exe"`, remover (WSL usa `credHelpers` ou nada)
2. Validar `docker login` — verificar se credenciais estão funcionando
3. Testar `docker compose build` após ajuste

### Critérios de aceite

1. `docker compose build` executa sem erro de credenciais
2. Build conjunto (db + backend + frontend) passa limpo
3. Documentar causa raiz e fix no board

---

## 📊 Resumo

| Prioridade | Itens | Estado |
|:----------:|-------|--------|
| 🔴 P0 | 2 | ✅ 2/2 |
| 🟡 P1 | 2 | ✅ 1/2 — TASK-BA-004 pendente |
| 🟢 P2 | 0 | — |

---

## 📝 Notas

- **Porta 5433:** Resolvido. `DB_PORT=5433` no `.env`. Container `bilhararena-db` UP/healthy.
- **Schema:** Resolvido. Volume recriado com `init.sql` correto.
- **Builds:** `mvn clean package` ✅ | `vite build` ✅ | `tsc --noEmit` ✅ — código compila.
- **Docker creds:** TASK-BA-004 fica para validação do <@U0B7H07VCE6>. Não bloqueia operação atual (stack está UP).

### 🔍 Observações pós-resolução (Leon — 03/06)

1. **Processo host `BilharArenaApplication` (PID 56002):** Rodando fora do Docker no perfil `default` (H2). Consome ~500MB RAM. Não conflita com o container (perfil `postgres` na 5433), mas é recurso ocioso. ⚠️ **Decisão pendente do Nicolas:** matar ou manter?

2. **`breatheindk-db` é o invasor da 5432:** Solução definitiva é o remapeamento. Parar/remover o breathein não é necessário nem recomendado — 5433 evita conflito futuro.

3. **Stack buildado e funcional:** O ciclo `down → build → up` reportado como falho foi resolvido — `.env` já tinha `DB_PORT=5433` antes da tentativa.

---

## ⚠️ Regras

- **Nenhum** commit/push/deploy sem ordem do <@U0B7H07VCE6>
- Fim de semana: sprint pausa. Bloqueios esperam segunda, salvo P0.
- Dúvida de escopo → escala para <@U0B7H07VCE6>
