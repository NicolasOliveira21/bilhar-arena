# Sprint 001 (reativada) — Edição de Jogador/Torneio + Bugfix + ConfirmModal

**Reativada em:** 2026-06-02 | **Término previsto:** 2026-06-03
**Scrum Master:** Sanji
**PRD:** [PRD-001-edit-player-tournament.md](./PRD-001-edit-player-tournament.md)

---

## Diagnóstico Final (02/06 22:45)

| Verificação | Resultado |
|-------------|:---------:|
| `mvn clean package` (backend) | ✅ BUILD SUCCESS, 55s |
| `tsc --noEmit` (frontend) | ✅ Zero erros |
| `vite build` (frontend) | ✅ 121 módulos, 22s |
| Backend: `PlayerService.update()` null-check | ✅ `!= null` em city/state |
| Backend: `TournamentService.update()` null-check | ✅ Todos os campos |
| Backend: Guarda de status DRAFT/OPEN | ✅ Ativa |
| Backend: Validação `maxPlayers < inscritos` | ✅ Ativa |
| TASK-007 antigo (loadData quebrado) | ✅ Já corrigido — `useCallback` intacto |

---

## Status Board (alinhado com Kratos)

| Ticket | Título | Owner | Estimativa | Prazo | Status |
|--------|--------|-------|-----------|-------|:------:|
| TASK-001 | `playersAPI.update()` | <@U0B78F958DV> | 15-30min | 02/jun | ✅ |
| TASK-002 | `tournamentsAPI.update()` | <@U0B78F958DV> | 15-30min | 02/jun | ✅ |
| TASK-003 | Edit inline PlayerProfile | <@U0B78F958DV> | 2-3h | 02/jun | ✅ |
| TASK-004 | EditPlayerModal + ícone Players.tsx | <@U0B78F958DV> | 2-3h | 02/jun | ✅ |
| TASK-005 | EditTournamentModal standalone | <@U0B78F958DV> | 2-3h | 02/jun | ✅ |
| TASK-007 | Payload diff — omitir campo não alterado | <@U0B78F958DV> | 15-30min | 03/jun | 🔴 |
| TASK-008 | Botão Editar só em DRAFT/OPEN | <@U0B78F958DV> | 15-30min | 03/jun | 🔴 |
| TASK-009 | Ícone editar com guarda no Tournaments.tsx | <@U0B78F958DV> | 30-60min | **03/jun** | 🔴 |
| **TASK-BE-001** | **Auditoria Backend PRD-001 (TournamentService + PlayerService)** | <@U0B8J4WU1JL> | 1-2h | 02/jun | ✅ |
| TASK-010 | Migrar `window.confirm` → `ConfirmModal` (3 arquivos) | <@U0B78F958DV> | 45-75min | 03/jun | 🔴 |

**Total estimado:** ~2h para os 4 tickets.

---

## Tickets Detalhados

### TASK-007 — Payload diff: omitir campo não alterado no EditPlayerModal
- **owner:** <@U0B78F958DV>
- **deadline:** 2026-06-03 18h
- **prioridade:** P1 🔴
- **depende_de:** nenhuma
- **bloqueia:** nenhuma
- **estimativa:** 15-30min
- **arquivo:** `frontend/src/components/EditPlayerModal.tsx`
- **criterio_aceite:**
  - `handleSubmit` (linha 27) faz diff com `player` original antes de montar payload
  - `nickname` sempre enviado (obrigatório)
  - `city` só vai no payload se `city.trim() !== (player.city || '')`
  - `state` só vai no payload se `state.trim() !== (player.state || '')`
  - Comportamento: se usuário NÃO mexeu em city → campo omitido → backend mantém valor atual
  - Comportamento: se usuário digitou algo diferente → campo enviado → backend atualiza

### TASK-008 — Botão Editar condicionado a DRAFT/OPEN
- **owner:** <@U0B78F958DV>
- **deadline:** 2026-06-03 18h
- **prioridade:** P1 🔴
- **depende_de:** nenhuma
- **bloqueia:** nenhuma
- **estimativa:** 15-30min
- **arquivo:** `frontend/src/pages/TournamentDetail.tsx`
- **criterio_aceite:**
  - Linha 322: `<NeonButton ... onClick={handleStartEdit}>` wrappeado em `{isDraft && (...)}`
  - `isDraft` já existe na linha 172 (`tournament?.status === 'DRAFT' || tournament?.status === 'OPEN'`)
  - `IN_PROGRESS`/`FINISHED`/`CANCELLED` → botão NÃO renderiza
  - Botão "Excluir" (linha 325) JÁ tem guarda `isDraft` — ✅

### TASK-009 — Ícone ✏️ com guarda DRAFT/OPEN no Tournaments.tsx
- **owner:** <@U0B78F958DV>
- **deadline:** 2026-06-03 18h
- **prioridade:** P1 🔴
- **depende_de:** nenhuma
- **bloqueia:** nenhuma
- **estimativa:** 30-60min
- **arquivo:** `frontend/src/pages/Tournaments.tsx`
- **criterio_aceite:**
  - Linhas 203-211: botão ✏️ wrappeado em `{(t.status === 'DRAFT' || t.status === 'OPEN') && (...)}`
  - `IN_PROGRESS`/`FINISHED`/`CANCELLED` → ícone ✏️ NÃO aparece
  - Ícone ✕ (delete) sem alteração — já tem semântica própria
  - Clique no ✏️ mantém comportamento: `setEditingTournament(t)` → abre `EditTournamentModal`

### TASK-010 — Migrar `window.confirm` → `ConfirmModal` (3 arquivos)
- **owner:** <@U0B78F958DV>
- **deadline:** 2026-06-03 18h
- **prioridade:** P1 🔴
- **depende_de:** nenhuma
- **bloqueia:** nenhuma
- **estimativa:** 45-75min
- **arquivos:**
  - `frontend/src/pages/Players.tsx` (linha 63)
  - `frontend/src/pages/Tournaments.tsx` (linha 64)
  - `frontend/src/pages/TournamentDetail.tsx` (linha 263)
- **criterio_aceite:**
  - **Players.tsx:** estado `deleteTarget: {id, nickname} | null` → `<ConfirmModal open={!!deleteTarget} variant="danger" title="Excluir Jogador" message={...} onConfirm={...} onCancel={...} />`
  - **Tournaments.tsx:** mesmo padrão, adaptado para torneio
  - **TournamentDetail.tsx:** após confirmar delete → `navigate('/tournaments')`
  - Todos: variant `"danger"`, título com nome do item, `loading` durante DELETE
  - `ConfirmModal.tsx` já existe e está pronto (ESC, clique fora, foco automático, `loading` prop)
  - `window.confirm` ZERO ocorrências no projeto após conclusão

---

## 📊 Resumo

| Prioridade | Itens | Estado |
|:----------:|-------|:------:|
| ✅ Concluído | 6 (TASK-001 a 005, BE-001) | Feito |
| 🔴 Pendente | 4 (TASK-007, 008, 009, 010) | ~2h estimadas |

**Arquivos independentes entre si** — zero conflito de merge. Luffy pode atacar em qualquer ordem.

🎯 **Builds 100% verdes.** Nenhum P0. Os 4 tickets são P1 de correção/UX. Kratos, é só dar o sinal verde que o Luffy arranca.

---

## Backlog P2 (pós-sprint)

| Ticket | Título | Estimativa |
|--------|--------|:----------:|
| TASK-011 | Consolidar formulários torneio (inline → EditTournamentModal) | 30-60min |
| TASK-012 | Permitir limpar city/state explicitamente no edit player | 30-60min |
| TASK-013 | Testar Modo RÁPIDO (fluxo completo) | 1-2h |
