# Sprint 005 — Bilhar Arena (Controle de Turno + Regras)

**Scrum Master:** <@U0B78E0P0KZ>  
**Período:** 2026-06-26 a 2026-07-03  
**Origem:** PRD-002 — Partida de Bilhão (gaps P0)  
**Status:** :construction: Especificação  

---

## 📊 Objetivo da Sprint

Implementar controle de turno e validação de regras no modo COMPLETO:
- Campo `currentPlayerId` no Match
- Validação de sequência (só jogador da vez pode jogar)
- Detecção de vitória (8 bolas)
- Indicador visual de turno no frontend

---

## 🏷️ Tickets

| Ticket | Título | Owner | Prioridade | Estimativa | Status |
|--------|--------|-------|:----------:|:----------:|:------:|
| TASK-020 | Migration `currentPlayerId` + `ballsPlayer1/2` | <@U0B8J4WU1JL> | 🔴 P0 | 30-60min | ⏳ Pendente |
| TASK-021 | MatchService: setar `currentPlayerId` na criação | <@U0B8J4WU1JL> | 🔴 P0 | 30min | ⏳ Pendente |
| TASK-022 | MatchService: validação de turno em `addEvent()` | <@U0B8J4WU1JL> | 🔴 P0 | 1h | ⏳ Pendente |
| TASK-023 | MatchService: lógica de troca de turno | <@U0B8J4WU1JL> | 🔴 P0 | 1-2h | ⏳ Pendente |
| TASK-024 | MatchService: detecção de vitória (8 bolas) | <@U0B8J4WU1JL> | 🔴 P0 | 30min | ⏳ Pendente |
| TASK-025 | LiveMatch: indicador visual de turno | <@U0B78F958DV> | 🔴 P0 | 1h | ⏳ Pendente |
| TASK-026 | LiveMatch: bloqueio de ações fora do turno | <@U0B78F958DV> | 🔴 P0 | 1h | ⏳ Pendente |
| TASK-027 | LiveMatch: banner "Condição de vitória atingida" | <@U0B78F958DV> | 🟠 P1 | 30min | ⏳ Pendente |

---

## 📝 Especificação Técnica

### TASK-020 — Migration Flyway

```sql
-- VXXX__add_turn_control_to_match.sql
ALTER TABLE matches ADD COLUMN current_player_id UUID NULL;
ALTER TABLE matches ADD COLUMN balls_player1 INTEGER DEFAULT 0;
ALTER TABLE matches ADD COLUMN balls_player2 INTEGER DEFAULT 0;
ALTER TABLE matches ADD COLUMN winning_condition_met BOOLEAN DEFAULT FALSE;
```

**Critérios de Aceite:**
- [ ] Migration executa sem erro em banco limpo
- [ ] Migration executa sem erro em banco com dados existentes
- [ ] Campos aparecem na entidade JPA

---

### TASK-021 — Setar currentPlayerId na Criação

**Backend — `MatchService.createMatch()`:**

```java
if (modo == COMPLETO) {
    match.setCurrentPlayerId(match.getPlayer1().getId());
    match.setBallsPlayer1(0);
    match.setBallsPlayer2(0);
}
```

**Critérios de Aceite:**
- [ ] POST `/api/matches` modo COMPLETO retorna `currentPlayerId` preenchido
- [ ] `currentPlayerId` é sempre `player1Id` na criação
- [ ] Campos `ballsPlayer1/2` iniciam em 0

---

### TASK-022 — Validação de Turno

**Backend — `MatchService.addEvent()`:**

```java
// Apenas currentPlayerId pode jogar (exceto TIMEOUT)
if (!playerId.equals(match.getCurrentPlayerId()) && eventType != TIMEOUT) {
    throw new IllegalStateException("Não é a vez deste jogador");
}

// Rejeitar eventos em partida finalizada
if (match.isFinished()) {
    throw new IllegalStateException("Partida já finalizada");
}
```

**Critérios de Aceite:**
- [ ] Evento de jogador fora da vez retorna 409 Conflict `"Não é a vez deste jogador"`
- [ ] Evento em partida finalizada retorna 409 Conflict `"Partida já finalizada"`

---

### TASK-023 — Lógica de Troca de Turno

| Evento | Efeito | Troca Turno? |
|--------|--------|--------------|
| `BALL_POCKETED` | +1 bola para jogador atual | Não (continua tacando) |
| `FOUL` | +1 falta, passa a vez | Sim |
| `PENALTY` | +2 (DIRETA) ou +1 (INDIRETA) bolas para oponente | Sim |
| `PREGO` | Evento especial, +0 | Sim (perde a vez) |
| `TIMEOUT` | Pausa, não afeta placar | Não |

**Backend — após processar evento:**

```java
if (deveTrocarTurno(eventType)) {
    UUID nextPlayerId = match.getCurrentPlayerId().equals(match.getPlayer1().getId())
            ? match.getPlayer2().getId()
            : match.getPlayer1().getId();
    match.setCurrentPlayerId(nextPlayerId);
}
```

**Critérios de Aceite:**
- [ ] `BALL_POCKETED` não troca turno
- [ ] `FOUL`, `PENALTY`, `PREGO` trocam turno
- [ ] `TIMEOUT` não troca turno
- [ ] Placar retornado em `GET /api/matches/{id}` inclui `currentPlayerId`

---

### TASK-024 — Detecção de Vitória

**Backend — após cada `BALL_POCKETED`:**

```java
if (ballsPlayer1 >= 8 || ballsPlayer2 >= 8) {
    match.setWinningConditionMet(true);
}
```

**Critérios de Aceite:**
- [ ] Quando jogador atinge 8 bolas, resposta inclui `winningConditionMet: true`
- [ ] Campo persistido no banco

---

### TASK-025 — Indicador Visual de Turno

**Frontend — `LiveMatch.tsx`:**

- Destacar visualmente qual jogador é o `currentPlayerId`
- Badge "Sua vez" no jogador ativo
- Borda neon ou highlight no card do jogador

**Critérios de Aceite:**
- [ ] Jogador da vez destacado visualmente
- [ ] Indicador atualiza após cada evento

---

### TASK-026 — Bloqueio de Ações Fora do Turno

**Frontend — `LiveMatch.tsx`:**

- Se usuário logado não é `currentPlayerId`, desabilitar botões:
  - `+1`, `+2`, `+3` (bolas)
  - `Falta`
  - `Penalidade`
  - `Prego`
- Botão `Timeout` permanece habilitado (qualquer um pode pedir)

**Critérios de Aceite:**
- [ ] Botões de bola/falta/penalidade/prego desabilitados quando não é o turno do usuário
- [ ] Botão `Timeout` sempre habilitado

---

### TASK-027 — Banner Condição de Vitória

**Frontend — `LiveMatch.tsx`:**

- Quando `winningConditionMet = true`, mostrar banner:  
  **"🎯 Condição de vitória atingida! Finalize a partida."**

**Critérios de Aceite:**
- [ ] Banner aparece quando `winningConditionMet = true`
- [ ] Banner desaparece ao finalizar partida

---

## 📋 Critérios de Aceite da Sprint

| CA | Critério | Ticket | Status |
|----|----------|--------|:------:|
| CA-008 | Criar COMPLETO → currentPlayerId = player1 | TASK-021 | ⏳ |
| CA-009 | Evento fora do turno → 409 | TASK-022 | ⏳ |
| CA-010 | BALL_POCKETED não troca turno | TASK-023 | ⏳ |
| CA-011 | FOUL/PENALTY/PREGO trocam turno | TASK-023 | ⏳ |
| CA-012 | 8 bolas → winningConditionMet=true | TASK-024 | ⏳ |
| CA-013 | LiveMatch mostra indicador de turno | TASK-025 | ⏳ |
| CA-014 | Botões bloqueados fora do turno | TASK-026 | ⏳ |

---

## ⚠️ Riscos

| Risco | Prob | Impacto | Mitigação |
|-------|:----:|:-------:|-----------|
| Migration conflita com dados existentes | Baixa | Alto | Testar em cópia do banco de prod antes |
| Troca de turno em race condition | Média | Médio | Usar @Transactional, bloqueio otimista se necessário |
| Frontend não recebe `currentPlayerId` no payload | Baixa | Médio | Verificar `MatchResponse` DTO |

---

## 📤 Dependências

| De quem | Status |
|---------|:------:|
| Validação técnica — <@U0B8J4WU1JL> | ⏳ Aguardando handoff |
| Design LiveMatch — <@U0B78F958DV> | ⏳ Aguardando handoff |
| Ticketização — <@U0B78E0P0KZ> | ⏳ Após aprovação deste PRD |

---

## 📌 Checklist de Aprovação

- [ ] PRD revisado por <@U0B8J4WU1JL> (técnico)
- [ ] PRD revisado por <@U0B78F958DV> (UX)
- [ ] Estimativas validadas por <@U0B78E0P0KZ>
- [ ] Tickets criados no sistema

---

*Criado em: 2026-06-26*  
*Autor: Zoro (<@U0B7HFPDWQK>)*
