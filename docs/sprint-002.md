# Sprint 002 — Bilhar Arena (PRD-001)

**Scrum Master:** <@U0B78E0P0KZ>  
**Período:** 2026-06-02 a 2026-06-03  
**PRD:** PRD-001 (validação cruzada código × especificação)  
**Status:** ✅ Concluída — 2026-06-02 23:15

---

## 📊 Status Board

| Ticket | Título | Owner | Prioridade | Status |
|--------|--------|-------|:----------:|:------:|
| TASK-007 | Payload diff — EditPlayerModal | <@U0B78F958DV> | 🔴 P0 | ✅ Concluído |
| TASK-008 | ~~Botão Editar — TournamentDetail~~ | — | ~~P0~~ | ✅ Já resolvido |
| TASK-009 | ~~Ícone ✏️ — Tournaments.tsx~~ | — | ~~P1~~ | ✅ Já resolvido |
| TASK-010 | window.confirm → ConfirmModal (3 arquivos) | <@U0B78F958DV> | 🟡 P1 | ✅ Concluído |
| TASK-BE-001 | Auditoria backend | <@U0B8J4WU1JL> | 🟡 P1 | ✅ Concluído |

---

## ✅ TASK-007 — Payload diff — EditPlayerModal

- **owner:** <@U0B78F958DV>
- **deadline:** 2026-06-02 23:00
- **prioridade:** P0
- **status:** ✅ Concluído
- **arquivo:** `frontend/src/components/EditPlayerModal.tsx:32-42`
- **evidência:**
  - Payload dinâmico: `nickname` sempre incluso; `city`/`state` só se ≠ original
  - Campo limpo → `""`, igual ao original → omitido, alterado → novo valor
  - `tsc --noEmit` ✅ | `vite build` ✅

---

## ✅ TASK-008 — Botão Editar — TournamentDetail

- **status:** ✅ Já resolvido (antes da sprint)
- **evidência:** `TournamentDetail.tsx:262` — botão já dentro de `{isDraft && (...)}`

---

## ✅ TASK-009 — Ícone ✏️ — Tournaments.tsx

- **status:** ✅ Já resolvido (antes da sprint)
- **evidência:** `Tournaments.tsx:214` — já dentro de `{(t.status === 'DRAFT' || t.status === 'OPEN') && (`

---

## ✅ TASK-010 — window.confirm → ConfirmModal

- **owner:** <@U0B78F958DV>
- **deadline:** 2026-06-02 23:00
- **prioridade:** P1
- **status:** ✅ Concluído
- **arquivos:** `Players.tsx`, `Tournaments.tsx`, `TournamentDetail.tsx`
- **evidência:**
  - 3 arquivos migrados: `import ConfirmModal`, estado `deleteTarget`, handler, `<ConfirmModal variant="danger">`
  - `window.confirm` → **zero** ocorrências no projeto (só docstring do componente)
  - `tsc --noEmit` ✅ | `vite build` ✅

---

## ✅ TASK-BE-001 — Auditoria backend

- **owner:** <@U0B8J4WU1JL>
- **status:** ✅ Concluído
- **evidência:**
  - `mvn clean package` → ✅ JAR 55MB
  - `TournamentService.java` → null-check `!= null` em todos os campos

---

## 🎁 Extras (não planejados)

| Correção | Arquivo | Motivo |
|----------|---------|--------|
| `STATUS_OPTIONS` duplicado removido | `TournamentDetail.tsx` | Quebrava `tsc` |
| `Tournament.id`: `string` → `number` | `Tournaments.tsx` | Alinhar com `EditTournamentModal` |

---

## 📈 Resumo Final

| Prioridade | Total | Concluídos |
|:----------:|:-----:|:----------:|
| P0 | 2 | 2 |
| P1 | 3 | 3 |
| **Total** | **5** | **5** |

---

## 🏁 Build Final

```
tsc --noEmit   → ✅ Zero erros
vite build     → ✅ 3.29s, 350KB JS + 38KB CSS (121 módulos)
mvn clean pkg  → ✅ JAR 55MB
window.confirm → ✅ Zero ocorrências
```

---

## 📝 Lições

1. **Confiar no compilador, não no diagnóstico antigo** — TASK-008 e TASK-009 já estavam resolvidos, mas o board original os marcava como gaps
2. **Delegar em paralelo funciona** — TASK-007 + TASK-010 feitos simultaneamente via subagentes, build final limpo
3. **Extras de alinhamento surgem naturalmente** — `STATUS_OPTIONS` e `id: number` foram pegos na build, não no diagnóstico

---

## ⚠️ Regras

- **Nenhum** commit/push/deploy sem ordem do <@U0B7H07VCE6>
- Fim de semana: sprint pausa. Bloqueios esperam segunda, salvo P0.
- Dúvida de escopo → escala para <@U0B7H07VCE6>
