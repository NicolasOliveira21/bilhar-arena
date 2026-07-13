# PRD-002 — Fluxo de Partida

**Status:** Aprovado  
**Sprint:** 004  
**Autor:** Zoro  
**Data:** 2026-06-18  
**Validação Técnica:** <@U0B8J4WU1JL> ✅  
**Validação UX:** <@U0B78F958DV> ✅

---

## 1. Diagnóstico do Estado Atual

### 1.1 Backend (100% funcional)

| Componente | Estado | Observação |
|------------|--------|------------|
| `Match` entity | ✅ | Modos COMPLETO/RAPIDO, regras, jogadores, vencedor, placar |
| `MatchEvent` entity | ✅ | EventType: BALL_POCKETED, FOUL, PENALTY, PREGO, TIMEOUT, FINISH |
| `PenaltyType` enum | ✅ | DIRETA (+2), INDIRETA (+1) — regra Jales-SP implementada |
| `MatchController` | ⚠️ | Bug TASK-BUG-001: addEvent() bypassa MatchService, penaltyValue chega null |
| `MatchService` | ✅ | createMatch(), finishMatch(), addEvent() com lógica de penalidade |
| Ranking/Estatísticas | ✅ | Atualização automática ao finalizar |
| AresService | ✅ | Narração automática de eventos |

### 1.2 Frontend (80% funcional)

| Componente | Estado | Observação |
|------------|--------|------------|
| `NewMatch.tsx` | ✅ | Criação COMPLETO/RAPIDO, seleção de jogadores/regras |
| `LiveMatch.tsx` | ⚠️ | Faltando botão PREGO; timer funciona; placar funciona |
| Eventos UI | ✅ | BALL_POCKETED, FOUL, PENALTY implementados |
| AresNarration | ✅ | Integrado com auto-update |

---

## 2. Objetivo da Sprint 004

Finalizar o fluxo completo de partida com todos os eventos funcionando e corrigir o bug de penalidade.

---

## 3. Escopo por Prioridade

### P0 — Obrigatório para fechar sprint

| ID | Descrição | Critério de Aceite |
|----|-----------|-------------------|
| T-001 | Fix TASK-BUG-001: addEvent usa MatchService | POST /api/matches/{id}/events com DIRETA retorna penaltyValue=2 |
| T-002 | Botão PREGO no LiveMatch | Jogador clica "Prego", evento registrado, aparece na timeline |
| T-003 | Evento TIMEOUT (backend) | Endpoint aceita TIMEOUT, não afeta placar, aparece na timeline |
| T-004 | Design tela LiveMatch | <@U0B78F958DV> — handoff UX para refinamento visual |
| T-005 | Design tela Nova Partida | <@U0B78F958DV> — handoff UX para refinamento visual |

### P1 — Importante, pode entrar se sobrar capacidade

| ID | Descrição | Critério de Aceite |
|----|-----------|-------------------|
| T-006 | Edição de evento (último) | Usuário pode desfazer último evento em partida ao vivo |
| T-007 | Histórico de partidas | Tela listando partidas finalizadas com filtros |
| T-008 | Undo/redo de eventos | Stack de ações para desfazer/refazer |

### P2 — Fora da sprint, backlog

| ID | Descrição |
|----|-----------|
| T-009 | Partidas em torneio (TournamentMatch) |
| T-010 | Temporizador de turno (shot clock) |
| T-011 | Estatísticas em tempo real durante partida |

---

## 4. Especificação Técnica

### 4.1 Fix TASK-BUG-001 (Leon)

**Problema:**
```java
// MatchController.addEvent() — linha 112
event = matchEventRepository.save(event); // ❌ Bypassa MatchService
```

**Solução:**
```java
// Usar MatchService.addEvent() que contém a lógica de penalidade
MatchEvent event = matchService.addEvent(
    matchId, playerId, eventTypeStr, ballNumber, 
    penaltyTypeStr, penaltyValue, description
);
```

**Impacto:** ~5 linhas no controller. Sem migration.

### 4.2 Frontend — Botão PREGO (Luffy)

**Local:** `LiveMatch.tsx`, seção de ações (linha 322+)

**Comportamento:**
- Botão "Prego P1" / "Prego P2"
- Evento: `{ eventType: 'PREGO', playerId, description: 'Prego' }`
- Atualiza estatísticas do jogador (campo `pregos`)

### 4.3 Evento TIMEOUT

**Backend:** Endpoint POST /api/matches/{id}/events já aceita TIMEOUT (só não usado)

**Frontend:** Botão "Timeout" que pausa o timer localmente e registra o evento

---

## 5. Critérios de Aceite da Sprint

| # | Critério | Teste |
|---|----------|-------|
| CA-001 | Criar partida modo COMPLETO | POST /api/matches retorna 201, partida no banco |
| CA-002 | Adicionar evento DIRETA | POST /api/matches/{id}/events com penaltyType=DIRETA retorna penaltyValue=2 |
| CA-003 | Adicionar evento INDIRETA | Retorna penaltyValue=1 |
| CA-004 | Registrar PREGO | Evento aparece na timeline com ícone diferente |
| CA-005 | Finalizar partida | Winner atualizado, ranking recalculado, estatísticas atualizadas |
| CA-006 | Modo RÁPIDO funciona | Placar informado na criação, partida já finalizada |
| CA-007 | Timer funciona | Contador sobe a cada segundo em partida ao vivo |

---

## 6. Riscos

| Risco | Probabilidade | Impacto | Mitigação |
|-------|---------------|---------|-----------|
| Fix do bug afeta outras partes | Baixa | Médio | Testar todos os tipos de evento após fix |
| PREGO não atualiza estatísticas | Média | Baixo | Validar `atualizarEstatisticas()` inclui PREGO |
| TIMEOUT requer estado de pausa | Média | Baixo | Fazer pause só no frontend primeiro |

---

## 7. Dependências

| Item | De quem | Status |
|------|---------|--------|
| Validação técnica do fix | <@U0B8J4WU1JL> | Pendente |
| Design tela LiveMatch | <@U0B78F958DV> | Pendente |
| Design tela Nova Partida | <@U0B78F958DV> | Pendente |
| Decomposição em tickets | <@U0B78E0P0KZ> | Após aprovação PRD |

---

## 8. Decisões Registradas

**Decisão:** Mantemos os dois modos (COMPLETO e RÁPIDO) na mesma tela de criação.  
**Justificativa:** Já implementado, funciona bem, evita duplicar código.  
**Alternativas descartadas:** Separar em rotas diferentes (complexidade sem ganho).

**Decisão:** PREGO não afeta placar, apenas estatística.  
**Justificativa:** Regra informal Jales-SP — prego é marcado mas não muda pontuação.  
**Alternativas descartadas:** Soma prego no placar (mudaria regra do jogo).

**Decisão:** PREGO em linha separada (ESPECIAIS), não junto com infrações.  
**Justificativa:** PREGO é evento especial, não é falta/penalidade. Layout com 3 linhas: PLACAR / INFRAÇÕES / ESPECIAIS.  
**Quem decidiu:** <@U0B78F958DV>

**Decisão:** TIMEOUT pausa timer + botão RESUME aparece quando pausado.  
**Justificativa:** Comportamento mais claro pro operador. Registro de evento + controle de timer.  
**Alternativas descartadas:** (2) Qualquer ação retoma — imprevisível; (3) Só registro — não resolve necessidade de pausa.  
**Quem decidiu:** <@U0B78F958DV>

**Decisão:** Nova Partida sem mudanças de layout.  
**Justificativa:** GlassCard com Jogadores/Configurações/VS/Submit já segue design system.  
**Quem decidiu:** <@U0B78F958DV>

**Decisão:** Cores da timeline por tipo de evento.  
**Justificativa:** Diferenciação visual rápida.  
| Evento | Cor |
|--------|-----|
| BALL_POCKETED | Verde (`neon`) |
| FOUL / PENALTY | Vermelho (`danger`) |
| PREGO | Roxo (`neon3`) + ícone :zap: |
| TIMEOUT | Cinza (`muted`) |
**Quem decidiu:** <@U0B78F958DV>

---

## 9. Handoff

### ✅ Concluído por Leon (<@U0B8J4WU1JL>)
- [x] Validar fix TASK-BUG-001 (5 linhas no controller)
- [x] Verificar se `atualizarEstatisticas()` conta PREGO corretamente
- [x] Confirmar que TIMEOUT não quebra nada
- [x] Build compila (mvn clean package SUCCESS)

### ✅ Concluído por Luffy (<@U0B78F958DV>)
- [x] Design tela LiveMatch: layout do placar, botões de ação, timeline
- [x] Design tela Nova Partida: layout aprovado sem mudanças
- [x] Ícone para evento PREGO (⚡ roxo neon3)
- [x] Botão TIMEOUT com funcionalidade de pausa
- [x] Botão **RESUME** (Retomar) quando timer pausado
- [x] Build limpo (tsc + vite 121 módulos)

### 📋 Para Sanji (<@U0B78E0P0KZ>)
- [ ] Decompor T-001 a T-005 em tickets
- [ ] Estimar pontos
- [ ] Atualizar sprint-004.md com status "Em execução"

---

## 10. Checklist de Aprovação

- [x] PRD revisado por <@U0B8J4WU1JL> (técnico)
- [x] PRD revisado por <@U0B78F958DV> (UX)
- [ ] Escopo P0 confirmado com <@U0B7H07VCE6>
- [ ] Tickets criados por <@U0B78E0P0KZ>
- [x] PRD movido para status "Aprovado"

---

**Próximo passo:** Validação cruzada com Leon e Luffy.
