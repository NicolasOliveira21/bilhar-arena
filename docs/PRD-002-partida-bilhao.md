# PRD-002 — Partida de Bilhão (Modo COMPLETO)

**Autor:** Zoro (Product Owner)  
**Status:** :white_check_mark: APROVADO — Sprint 004  
**Data:** 2026-06-26  
**Dependências:** TASK-BUG-001 (penalty null fix) — <@U0B8J4WU1JL> ✅ COMPLETO

---

## Diagnóstico

### Estado Atual (Backend)

| Componente | Status | Observação |
|------------|--------|------------|
| `Match` entity | :white_check_mark: | Campos básicos OK, falta `currentPlayerId` |
| `MatchEvent` entity | :white_check_mark: | Tipos: BALL_POCKETED, FOUL, PENALTY, PREGO, TIMEOUT, FINISH |
| `MatchController` | :white_check_mark: | `addEvent` chama `matchService.addEvent()` — TASK-BUG-001 ✅ completo |
| `MatchService.createMatch()` | :white_check_mark: | Modo RÁPIDO funcional, COMPLETO inicia sem estado de turno |
| `MatchService.addEvent()` | :warning: | Não valida sequência de turnos, não rejeita eventos de partida finalizada |
| `MatchService.finishMatch()` | :white_check_mark: | Atualiza ranking/estatísticas via `atualizarRankingEEstatisticas()` |
| Ruleset (Jales-SP) | :white_check_mark: | Penalidade direta = +2, indireta = +1 (hardcoded no service) |

### Estado Atual (Frontend)

| Componente | Status | Observação |
|------------|--------|------------|
| `NewMatch.tsx` | :white_check_mark: | Criação de partida COMPLETO/RÁPIDO funcional |
| `LiveMatch.tsx` | :warning: | UI de placar local, sem controle de turno, sem validação de regras |
| API layer | :white_check_mark: | `matchesAPI.addEvent()`, `matchesAPI.finish()` prontos |

### Gaps Identificados

1. **Sem controle de turno:** Model `Match` não tem `currentPlayerId` — impossível saber quem joga
2. **Sem validação de sequência:** API aceita eventos em qualquer ordem, de qualquer jogador
3. **Sem regra de vitória:** Não há verificação automática de "8 bolas = vitória"
4. **Sem limite de faltas:** Ruleset Jales-SP define limite, mas não é validado
5. **Regra de penalidade no service:** Deveria vir do `Ruleset`, não hardcoded

---

## Escopo Sprint 004

### P0 — Iniciar Partida (Fase 1)

**Objetivo:** Partida COMPLETO inicia com estado válido, jogador da vez definido.

**Backend — Migration/Entity:**
```java
// Match.java — adicionar
@Column(name = "current_player_id")
private UUID currentPlayerId;

@Column(name = "balls_player1", columnDefinition = "INTEGER DEFAULT 0")
private Integer ballsPlayer1 = 0;

@Column(name = "balls_player2", columnDefinition = "INTEGER DEFAULT 0")
private Integer ballsPlayer2 = 0;
```

**Backend — Lógica de Início:**
- Ao criar partida COMPLETO, `currentPlayerId = player1.id` (saca quem criou)
- `ballsPlayer1 = 0`, `ballsPlayer2 = 0`
- `startedAt = now()`, `finished = false`

**API Response:** Incluir `currentPlayerId`, `ballsPlayer1`, `ballsPlayer2` no `MatchResponse`

**Critérios de Aceite:**
- [ ] POST `/api/matches` modo COMPLETO retorna `currentPlayerId` preenchido
- [ ] `currentPlayerId` é sempre `player1Id` na criação
- [ ] Campos `ballsPlayer1/2` iniciam em 0
- [ ] Migration Flyway criada e executada sem erro

---

### P0 — Sequenciar Partida (Fase 2)

**Objetivo:** Sistema de turnos, eventos válidos, cálculo de bolas, detecção de vitória.

#### 2.1 Validação de Turno

**Regra:** Apenas o `currentPlayerId` pode registrar eventos (exceto TIMEOUT, que qualquer um pode registrar).

**Backend — MatchService.addEvent():**
```java
if (!playerId.equals(match.getCurrentPlayerId()) && eventType != TIMEOUT) {
    throw new IllegalStateException("Não é a vez deste jogador");
}
```

#### 2.2 Processamento de Eventos

| Evento | Efeito | Troca de Turno? |
|--------|--------|-----------------|
| `BALL_POCKETED` | +1 bola para jogador atual | Não (continua tacando) |
| `FOUL` | +1 falta, passa a vez | Sim |
| `PENALTY` | +2 (DIRETA) ou +1 (INDIRETA) bolas para oponente | Sim |
| `PREGO` | Evento especial, +0 | Sim (perde a vez) |
| `TIMEOUT` | Pausa, não afeta placar | Não |

#### 2.3 Detecção de Vitória

**Regra Jales-SP:** 8 bolas = vitória automática.

**Backend — após cada BALL_POCKETED:**
```java
if (ballsPlayer1 >= 8 || ballsPlayer2 >= 8) {
    // Auto-finalizar? Ou apenas flag "winningConditionMet"?
    // Decisão: apenas marcar, finalização é explícita (evita acidente)
    match.setWinningConditionMet(true);
}
```

#### 2.4 Regra de Faltas (Limite)

**Regra Jales-SP:** 5 faltas = penalidade automática? Verificar com Nicolas.

**Critérios de Aceite:**
- [ ] Evento de jogador fora da vez retorna 409 Conflict `"Não é a vez deste jogador"`
- [ ] `BALL_POCKETED` incrementa contador do jogador atual
- [ ] `FOUL` incrementa contador de faltas e troca turno
- [ ] `PENALTY` incrementa bolas do oponente (DIRETA=+2, INDIRETA=+1) e troca turno
- [ ] `PREGO` troca turno sem afetar placar
- [ ] `TIMEOUT` não troca turno, aceito de qualquer jogador
- [ ] Placar retornado em `GET /api/matches/{id}` inclui `ballsPlayer1`, `ballsPlayer2`
- [ ] Quando jogador atinge 8 bolas, resposta inclui `winningConditionMet: true`

---

### P0 — Finalizar Partida (Fase 3)

**Objetivo:** Encerrar partida, definir vencedor, persistir estatísticas.

**Regras de Validação:**
- Partida já finalizada: 409 `"Partida já finalizada"`
- Sem vencedor definido: permitir (empate técnico)
- Com vencedor: validar se é player1 ou player2

**Cálculo de Duração:**
```java
duration = Duration.between(startedAt, LocalDateTime.now()).toSeconds();
```

**Atualização de Estatísticas (reuso):**
- Reaproveitar `atualizarRankingEEstatisticas()` existente
- Modo COMPLETO: contar bolas do event log (já implementado)

**Critérios de Aceite:**
- [ ] PUT `/api/matches/{id}/finish` aceita `winnerId` opcional
- [ ] Sem `winnerId`: partida finaliza sem vencedor (empate)
- [ ] Com `winnerId` inválido: 400 `"Vencedor deve ser um dos jogadores da partida"`
- [ ] Partida finalizada tem `finishedAt` preenchido, `finished = true`
- [ ] Duração calculada em segundos, persistida
- [ ] Ranking ELO atualizado para ambos jogadores
- [ ] Estatísticas (bolas, faltas, pregos) atualizadas
- [ ] Evento `FINISH` criado automaticamente no event log
- [ ] Após finalizar, POST de novos eventos retorna 409

---

### P1 — Frontend Integração

**Ajustes em `LiveMatch.tsx`:**

1. **Indicador de turno:** Destacar visualmente qual jogador é o `currentPlayerId`
2. **Bloqueio de ações:** Se não for o usuário do turno, desabilitar botões de evento (exc TIMEOUT)
3. **Auto-detect vitória:** Quando `winningConditionMet = true`, mostrar banner "Condição de vitória atingida"
4. **Finalização:** Botão "Finalizar Partida" habilitado sempre (mesmo sem 8 bolas — desistência/empate)

**Critérios de Aceite:**
- [ ] Placar mostra bolas de cada jogador (não só score string)
- [ ] Jogador da vez destacado (borda neon, badge "Sua vez")
- [ ] Botões de bola/falta/penalidade desabilitados quando não é o turno do usuário
- [ ] Banner de vitória aparece quando `winningConditionMet = true`
- [ ] Finalização envia `winnerId` correto ou null para empate

---

## Fora do Escopo (P2)

- Regras configuráveis por torneio (hardcoded Jales-SP por enquanto)
- Undo de eventos
- Replay/partida assistida
- Apostas/pontuação por dinheiro
- Timer de shot clock
- Salvar estado parcial (partida retomada após fechar app)

---

## Decisões Documentadas

**1. Quem inicia a partida?**
**Decidi:** Sempre `player1` (quem criou a partida). Justificativa: simplicidade, evita sorteio. Alternativas descartadas: sorteio aleatório, escolha manual, quem tem menor ranking.

**2. Troca de turno em BALL_POCKETED?**
**Decidi:** Não troca. Regra de bilhar: quem mata uma bola continua tacando. Justificativa: regra padrão do esporte. Alternativa descartada: trocar sempre (regra alternativa para futuro).

**3. Vitória automática ou manual?**
**Decidi:** Manual. Ao atingir 8 bolas, apenas sinaliza `winningConditionMet`. Jogador/Árbitro deve clicar "Finalizar". Justificativa: evita finalização acidental, permite validação. Alternativa descartada: auto-finalizar no 8º evento.

**4. Empate permitido?**
**Decidi:** Sim. `winnerId` opcional no finish. Justificativa: partida pode terminar por desistência mútua, regra de torneio, etc. Alternativa descartada: obrigar vencedor.

**5. Onde calcular penalidade (DIRETA=+2, INDIRETA=+1)?**
**Decidi:** Mantém hardcoded no service por enquanto. Justificativa: só temos regra Jales-SP. Quando adicionarmos múltiplos rulesets, movemos para entidade. Alternativa: fazer agora — descartada por P1/P2.

---

## Modelo de Dados (Atualizado)

```java
@Entity
public class Match {
    // ... campos existentes ...
    
    @Column(name = "current_player_id")
    private UUID currentPlayerId;          // NOVO
    
    @Column(name = "balls_player1")
    private Integer ballsPlayer1 = 0;      // NOVO
    
    @Column(name = "balls_player2")
    private Integer ballsPlayer2 = 0;      // NOVO
    
    @Column(name = "winning_condition_met")
    private boolean winningConditionMet;   // NOVO
}
```

---

## API Endpoints (Resumo)

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/api/matches` | Criar partida — retorna com `currentPlayerId` |
| GET | `/api/matches/{id}` | Retorna estado completo incluindo bolas, turno |
| POST | `/api/matches/{id}/events` | Registrar evento — valida turno, atualiza placar |
| GET | `/api/matches/{id}/events` | Listar eventos da partida |
| PUT | `/api/matches/{id}/finish` | Finalizar partida — atualiza rankings |
| GET | `/api/matches/live` | Listar partidas em andamento |

---

## Validação Cruzada

- **Leon** <@U0B8J4WU1JL>: Revisar migration, lógica de turno, verificar se TASK-BUG-001 afeta Fase 2
- **Luffy** <@U0B78F958DV>: Revisar ajustes de UI em LiveMatch.tsx, indicador de turno
- **Sanji**: Decompor em tickets após aprovação deste PRD

---

## Checklist de Handoff

- [x] PRD revisado por Leon (técnico) — código verificado
- [x] PRD revisado por Luffy (UX) — Sprint 004 entregue
- [x] TASK-BUG-001 merged ✅
- [ ] Tickets criados por Sanji
- [ ] Estimativas definidas
