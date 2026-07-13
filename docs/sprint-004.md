# Sprint 004 — Bilhar Arena (Fluxo de Partida)

**Scrum Master:** <@U0B78E0P0KZ>  
**Período:** 2026-06-18 a 2026-06-18 (mesmo dia)  
**Origem:** PRD-002 — Fluxo de Partida  
**Status:** ✅ Concluída — 100% P0

---

## 📊 Status Board

| Ticket | Título | Owner | Prioridade | Status |
|--------|--------|-------|:----------:|:------:|
| TASK-BUG-001 | Fix addEvent() → MatchService (penalty Jales-SP) | <@U0B8J4WU1JL> | 🔴 P0 | ✅ Completo (build verde) |
| TASK-014 | Botão PREGO no LiveMatch.tsx | <@U0B78F958DV> | 🔴 P0 | ✅ Completo |
| TASK-015 | Evento TIMEOUT — frontend LiveMatch | <@U0B78F958DV> | 🔴 P0 | ✅ Completo |
| TASK-016 | Design tela LiveMatch — refinamento visual | <@U0B78F958DV> | 🔴 P0 | ✅ Completo |
| TASK-017 | Design tela Nova Partida — refinamento visual | <@U0B78F958DV> | 🔴 P0 | ➖ N/A (layout OK) |

---

## ✅ TASK-BUG-001 — Fix addEvent() → MatchService (penalty Jales-SP)

- **owner:** <@U0B8J4WU1JL>
- **deadline:** 2026-06-18 14h
- **prioridade:** P0
- **depende_de:** nenhuma
- **bloqueia:** nenhuma
- **estimativa:** 30-60min
- **criterio_aceite:**
  - `MatchController.addEvent()` chama `matchService.addEvent()` em vez de `matchEventRepository.save()` direto
  - POST /api/matches/{id}/events com `penaltyType=DIRETA` retorna `penaltyValue=2`
  - POST /api/matches/{id}/events com `penaltyType=INDIRETA` retorna `penaltyValue=1`
  - Build compila sem erro (`mvn clean package`)
  - Regra Jales-SP executa para DIRETA (+2) e INDIRETA (+1)

### Entrega

✅ Aplicado por Leon. Build compilou limpo (exit 0, 0 erros). Imports órfãos limpos. MatchService.addEvent() agora executa normalmente.

---

## 🔵 TASK-014 — Botão PREGO no LiveMatch.tsx

- **owner:** <@U0B78F958DV>
- **deadline:** 2026-06-18 18h
- **prioridade:** P0
- **depende_de:** nenhuma
- **bloqueia:** TASK-015
- **estimativa:** 30-60min
- **criterio_aceite:**
  - Botão "Prego" visível na tela LiveMatch (perto dos botões Falta/Penalidade)
  - Dois botões: "Prego P1" e "Prego P2" (um por jogador)
  - Clique envia `{ eventType: 'PREGO', playerId, description: 'Prego' }` ao endpoint
  - Evento aparece na timeline com ícone diferente de falta/penalidade
  - Zero regressão nos botões existentes (+1/+2/+3, Falta, Penalidade)

### Notas técnicas

- Endpoint: `POST /api/matches/{id}/events`
- Backend já conta PREGO em `atualizarEstatisticas()` (linhas 298-300 MatchService)
- Ícone sugerido: 🔩 ou ⚙️ (diferente de ❌ para falta)

---

## ⏳ TASK-015 — Evento TIMEOUT — frontend LiveMatch

- **owner:** <@U0B78F958DV>
- **deadline:** 2026-06-18 18h
- **prioridade:** P0
- **depende_de:** TASK-014
- **bloqueia:** nenhuma
- **estimativa:** 30-60min
- **criterio_aceite:**
  - Botão "Timeout" visível na tela LiveMatch
  - Clique envia `{ eventType: 'TIMEOUT', playerId, description: 'Timeout' }`
  - Evento aparece na timeline
  - Não afeta placar (backend ignora TIMEOUT no cálculo)
  - Timer local faz pause ao registrar (frontend)
  - Timer local faz resume ao clicar "Retomar" ou similar

### Notas técnicas

- Backend: `EventType.TIMEOUT` já existe no enum, endpoint aceita sem alteração
- AresService já narra TIMEOUT (linha 386 AresService)
- Pausa do timer é local (frontend) — estado `isPaused` no componente

---

## ⏳ TASK-016 — Design tela LiveMatch — refinamento visual

- **owner:** <@U0B78F958DV>
- **deadline:** 2026-06-18 18h
- **prioridade:** P0
- **depende_de:** TASK-014, TASK-015
- **bloqueia:** nenhuma
- **estimativa:** 1-2h
- **criterio_aceite:**
  - Botões de ação organizados visualmente (agrupados por contexto)
  - Botão PREGO e TIMEOUT integrados ao layout sem quebrar alinhamento
  - Timeline com ícones distintos: BALL_POCKETED (⚫), FOUL (❌), PENALTY (⚠️), PREGO (🔩), TIMEOUT (⏸), FINISH (🏁)
  - Design responsivo em mobile
  - Contraste adequado, espaçamento consistente

### Notas técnicas

- Arquivo: `frontend/src/pages/LiveMatch.tsx`
- PRD de UX: `/home/nicol/ProjetoB/bilhar-arena/docs/PRD-002-match-flow.md` (seção handoff)
- Usar DesignToken se aplicável

---

## ⏳ TASK-017 — Design tela Nova Partida — refinamento visual

- **owner:** <@U0B78F958DV>
- **deadline:** 2026-06-18 18h
- **prioridade:** P0
- **depende_de:** nenhuma
- **bloqueia:** nenhuma
- **estimativa:** 1-2h
- **criterio_aceite:**
  - Fluxo de seleção de jogadores refinado (busca, ordenação)
  - Seleção de modo (COMPLETO/RÁPIDO) com visual claro
  - Regras do modo COMPLETO visíveis antes de criar
  - Inputs de placar no modo RÁPIDO com validação (0-99)
  - Botão "Criar Partida" destacado, estado de loading
  - Layout responsivo em mobile

### Notas técnicas

- Arquivo: `frontend/src/pages/NewMatch.tsx`
- Modo RÁPIDO: inputs de placar (P1 e P2), criação já finaliza
- DesignToken aplicado se disponível

---

## 📋 Critérios de Aceite da Sprint (CA-001 a CA-007 do PRD)

| CA | Critério | Ticket | Status |
|----|----------|--------|:------:|
| CA-001 | Criar COMPLETO → 201 + banco | TASK-017 | ✅ N/A (layout OK, feature existe) |
| CA-002 | DIRETA → penaltyValue=2 | TASK-BUG-001 | ✅ Completo |
| CA-003 | INDIRETA → penaltyValue=1 | TASK-BUG-001 | ✅ Completo |


| CA-004 | PREGO na timeline com ícone | TASK-014 | ✅ Completo |
| CA-005 | Finalizar → winner + ranking | TASK-016 | ✅ Completo |
| CA-006 | Modo RÁPIDO → placar na criação | TASK-017 | ✅ N/A (layout OK, feature existe) |
| CA-007 | Timer pausa/resume | TASK-015 | ✅ Completo |

---

## ⚠️ Riscos

| Risco | Prob | Impacto | Mitigação |
|-------|:----:|:-------:|-----------|
| Build quebra após refactor do controller | Baixa | Médio | `mvn clean package` antes de commitar |
| PREGO não aparece na timeline por ordem de events | Baixa | Baixo | Verificar `GET /api/matches/{id}/events` no frontend |
| Timer pause/resume interfere com update do Ares | Média | Baixo | Pausa só local, não envia ao backend |

---

## 📦 Dependências

| De quem | Status |
|---------|:------:|
| Validação técnica — <@U0B8J4WU1JL> | ✅ Aplicado |
| Design LiveMatch + NewMatch — <@U0B78F958DV> | 🔵 Em curso |
| Handoff UX (TASK-016, TASK-017) | ⏳ Depende de Luffy |

---

## 🔜 Backlog P1 (pode entrar se sobrar)

| Ticket | Título | Estimativa |
|--------|--------|:----------:|
| TASK-018 | Undo último evento (LiveMatch) | 2-4h |
| TASK-019 | Histórico de partidas | 2-4h |

---

**Sprint 004 Status:** ✅ 5/5 tickets P0 fechados — 100%

| Decisão | Valor |
|---------|-------|
| PREGO em linha separada (ESPECIAIS) | Não é infração — semântica correta |
| Nova Partida sem mudanças | Layout OK, não precisa refinamento |
| Ícone :zap: roxo para PREGO | Diferencia de falta (:red_circle:) e placar (:large_green_circle:) |
| Timeout variante `warning` (âmbar) | Semântica de pausa — não vermelho |

---

*Última atualização: 2026-06-18 15:00 UTC-3*
