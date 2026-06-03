# Sprint 003 — Bilhar Arena (Infra / Docker Stack)

**Scrum Master:** <@U0B78E0P0KZ>  
**Período:** 2026-06-03 a 2026-06-03 (mesmo dia)  
**Origem:** Diagnóstico de stack — `docker compose up`  
**Status:** 🔴 Em andamento

---

## 📊 Status Board

| Ticket | Título | Owner | Prioridade | Status |
|--------|--------|-------|:----------:|:------:|
| TASK-BA-001 | Schema mismatch — achievements table | <@U0B8J4WU1JL> | 🔴 P0 | ⏳ Pendente |

---

## 🔴 TASK-BA-001 — Schema mismatch: achievements table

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

- **Entidade JPA:** `Achievement.java` → colunas: `id`, `name`, `description`, `icon`, `criteria`, `created_at`
- **init.sql (L156-163):** schema correto (catálogo)
- **Banco atual:** schema antigo → `id`, `player_id`, `achievement_key`, `earned_at`
- **Causa raiz:** `CREATE TABLE IF NOT EXISTS` não recria tabela existente. O volume `postgres_data` preserva o schema velho.
- **ddl-auto:** `validate` — não migra sozinho

### Abordagem (recomendada)

**Opção A — Nuclear (recomendado, ambiente dev):**
```bash
cd /home/nicol/ProjetoB/bilhar-arena
docker compose down -v     # remove volumes → destrói schema velho
docker compose up -d       # recria DB limpo + init.sql fresco
```
✅ init.sql tem `INSERT INTO achievements` seed (L228-232) → catálogo é repopulado automaticamente.

**Opção B — Cirúrgica (se houver dados que não pode perder):**
```bash
docker exec -it bilhararena-db psql -U bilharadmin -d bilhararena \
  -c "DROP TABLE IF EXISTS player_achievements CASCADE; DROP TABLE IF EXISTS achievements CASCADE;"
```
Depois executar manualmente o DDL de achievements do init.sql (L156-163) + seeds (L228-232).

### Critérios de aceite

1. `docker compose down` + `docker compose up -d` executado no diretório `/home/nicol/ProjetoB/bilhar-arena`
2. `bilhararena-db` → healthy (`pg_isready` passa)
3. `bilhararena-api` → healthy (`wget /actuator/health` retorna 200)
4. `bilhararena-web` → sobe após API healthy
5. Logs da API sem `Schema-validation` errors

---

## 📝 Notas

- **Porta 5433:** Já resolvido. `docker-compose.yml` usa `${DB_PORT:-5433}:5432`. Container `bilhararena-db` está UP/healthy.
- **Builds prévios:** `mvn clean package` ✅ (JAR 55MB) | `vite build` ✅ | `tsc --noEmit` ✅ — o código compila, o problema é só DB runtime.

---

## ⚠️ Regras

- **Nenhum** commit/push/deploy sem ordem do <@U0B7H07VCE6>
- Fim de semana: sprint pausa. Bloqueios esperam segunda, salvo P0.
- Dúvida de escopo → escala para <@U0B7H07VCE6>
