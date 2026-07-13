# PRC-001 — Partida COMPLETO (Sprint 004)

**Autor:** Zoro (Product Owner)  
**Status:** :white_check_mark: **APROVADO** — validado por Leon (backend) e Luffy (frontend)  
**Data:** 2026-06-26  
**Substitui:** PRD-002 v3 (desatualizado)  
**Desbloqueia:** Sprint 004 — Sanji pode ticketizar

---

## Diagnóstico do Estado Atual

### Backend — O que JÁ Existe

| Componente | Status | Detalhes |
|------------|--------|----------|
| `Match` entity | :white_check_mark: | Modelo base sem `currentPlayerId` (calculado dinamicamente) |
| `MatchEvent` entity | :white_check_mark: | BALL_POCKETED, FOUL, PENALTY, PREGO, TIMEOUT, FINISH |
| `MatchService.createMatch()` | :white_check_mark: | Modo COMPLETO inicia partida viva |
| `MatchService.finishMatch()` | :white_check_mark: | Atualiza ranking ELO e estatísticas |
| `MatchService.toResponse()` | :white_check_mark: | **Calcula turno** via event log (ORDER BY created_at, id) |
| `MatchResponse` DTO | :white_check_mark: | Inclui `currentPlayerId`, `currentPlayerNickname` |
| `MatchController.addEvent()` | :white_check_mark: | Chama `matchService.addEvent()` corretamente (bug fixado) |
| Regra de penalidade | :white_check_mark: | DIRETA=+2, INDIRETA=+1 (hardcoded Jales-SP) |
| `AresService.narrateEvent()` | :white_check_mark: | Narração pós-evento funcional |

### Backend — O que FALTA (Gaps P0)

| Gap | Impacto | Arquivo |
|-----|---------|---------|
| Sem validação de turno | Qualquer jogador pode registrar evento fora da vez | `MatchService.addEvent()` |
| Sem contagem de bolas | Placar é calculado no frontend, backend não retorna | `MatchResponse` |
| Sem detecção de vitória | Não há flag de 8 bolas atingidas | `MatchService` |
| `addEvent` aceita eventos em partida finalizada | Estado inconsistente possível | `MatchService.addEvent()` |

### Frontend — O que JÁ Existe (LiveMatch.tsx)

| Componente | Status | Detalhes |
|------------|--------|----------|
| Fetch de partida | :white_check_mark: | `matchesAPI.getById()` com polling implícito |
| Indicador de turno | :white_check_mark: | Badge "SUA VEZ" no player1 (cálculo local) |
| Timer de partida | :white_check_mark: | Contador regressivo funcional |
| Botões de evento | :white_check_mark: | BALL_POCKETED (+1/+2/+3), FOUL, PENALTY, PREGO, TIMEOUT |
| Finalização | :white_check_mark: | `matchesAPI.finish()` com winnerId |
| Timeline de eventos | :white_check_mark: | Lista com cores por tipo |
| Narração Ares | :white_check_mark: | Componente `<AresNarration>` integrado |

### Frontend — O que FALTA (Gaps P0)

| Gap | Impacto | Local |
|-----|---------|-------|
| Score local desincronizado | Frontend mantém estado local, não usa backend | `score1`, `score2` useState |
| Sem bloqueio de turno | Ambos jogadores podem clicar em qualquer botão | Botões de ação |
| Indicador "SUA VEZ" só no P1 | P2 não tem destaque visual quando é seu turno | Linha 324-327 |
| Sem banner de vitória | Quando atinge 8 bolas, nenhum feedback visual | Não implementado |
| Empate não permitido | `handleFinish` rejeita empate (linha 216-218) | `handleFinish()` |

---

## Escopo Sprint 004 — Partida COMPLETO

### P0 — Backend: Validação de Turno

**Objetivo:** Apenas o jogador da vez pode registrar eventos (exceto TIMEOUT).

**Implementação em `MatchService.addEvent()`:**
```java
// Após: validar partida não finalizada (já existe)
if (match.isFinished()) {
    throw new IllegalStateException("Partida já foi finalizada");
}

// NOVO: validar turno
if (playerId != null && !playerId.equals(matchResponse.getCurrentPlayerId()) 
    && eventType != MatchEvent.EventType.TIMEOUT) {
    throw new IllegalStateException("Não é a vez deste jogador");
}
```

**Critérios de Aceite:**
- [ ] POST `/api/matches/{id}/events` com `playerId` fora do turno → 409 `"Não é a vez deste jogador"`
- [ ] TIMEOUT pode ser registrado por qualquer `playerId` (ou sem `playerId`)
- [ ] Evento com `playerId` null → 400 `"playerId obrigatório para este evento"` (exceto TIMEOUT)

---

### P0 — Backend: Contagem de Bolas

**Objetivo:** Backend calcula e retorna contagem de bolas pocketed por jogador.

**Implementação em `MatchResponse`:**
```java
private Integer ballsPlayer1;  // NOVO
private Integer ballsPlayer2;  // NOVO
private boolean winningConditionMet;  // NOVO
```

**Implementação em `MatchService.toResponse()`:**
```java
// Computa bolas de cada jogador a partir do event log
int ballsP1 = (int) events.stream()
    .filter(e -> e.getPlayerId().equals(match.getPlayer1().getId()))
    .filter(e -> "BALL_POCKETED".equals(e.getEventType()))
    .count();
int ballsP2 = (int) events.stream()
    .filter(e -> e.getPlayerId().equals(match.getPlayer2().getId()))
    .filter(e -> "BALL_POCKETED".equals(e.getEventType()))
    .count();

response.setBallsPlayer1(ballsP1);
response.setBallsPlayer2(ballsP2);
response.setWinningConditionMet(ballsP1 >= 8 || ballsP2 >= 8);
```

**Critérios de Aceite:**
- [ ] `GET /api/matches/{id}` retorna `ballsPlayer1` e `ballsPlayer2` inteiros
- [ ] Contagem é feita a partir do event log (fonte única de verdade)
- [ ] `winningConditionMet: true` quando qualquer jogador atinge 8+ bolas
- [ ] Modo RÁPIDO retorna `ballsPlayer1/2: null` (não aplicável)

---

### P0 — Frontend: Sincronização de Placar

**Objetivo:** Usar `ballsPlayer1/2` do backend ao invés de estado local.

**Alterações em `LiveMatch.tsx`:**
```typescript
// REMOVER: const [score1, setScore1] = useState(0)
// REMOVER: const [score2, setScore2] = useState(0)

// USAR: match.ballsPlayer1, match.ballsPlayer2
const score1 = match?.ballsPlayer1 ?? 0;
const score2 = match?.ballsPlayer2 ?? 0;
```

**Critérios de Aceite:**
- [ ] Placar reflete sempre o estado real do backend
- [ ] Após adicionar evento, `fetchMatch()` atualiza o placar
- [ ] Não há desincronização entre frontend e backend

---

### P0 — Frontend: Bloqueio por Turno

**Objetivo:** Desabilitar botões de ação quando não é o turno do usuário.

**Lógica:**
```typescript
const currentUserId = /* obter do contexto/auth */;
const isMyTurn = match.currentPlayerId === currentUserId;
const canAct = isLive && isMyTurn;
```

**Alterações nos botões:**
- Todos os botões de evento (BALL_POCKETED, FOUL, PENALTY, PREGO) → `disabled={!canAct}`
- TIMEOUT → sempre habilitado
- Finalizar → sempre habilitado

**Critérios de Aceite:**
- [ ] Botões de ação desabilitados quando não é o turno do usuário
- [ ] Visualmente desabilitados (opacity-50, cursor-not-allowed)
- [ ] TIMEOUT sempre habilitado
- [ ] Finalizar sempre habilitado

---

### P0 — Frontend: Indicador de Turno para Ambos Jogadores

**Objetivo:** Mostrar "SUA VEZ" para o jogador ativo (P1 ou P2).

**Alteração no JSX (linha 348-355):**
```tsx
{/* Player 2 */}
<div className="text-center flex-1">
  <div className={`w-16 h-16 mx-auto mb-3 rounded-2xl flex items-center justify-center font-title font-bold text-xl text-bg transition-all duration-300 ${isP2Turn ? 'bg-gradient-to-br from-neon2 to-neon3 shadow-[0_0_16px_rgba(0,255,136,0.4)] ring-2 ring-neon2/50 animate-pulse' : 'bg-gradient-to-br from-neon2 to-neon3'}`}>
    {match.player2Nickname[0]?.toUpperCase() || '?'}
  </div>
  {isP2Turn && (
    <span className="inline-block mb-1 px-2 py-0.5 text-[10px] font-mono font-bold tracking-widest uppercase bg-neon2/20 text-neon2 border border-neon2/40 rounded-full animate-pulse">
      SUA VEZ
    </span>
  )}
  <h2 className={`font-title text-lg md:text-xl ${score2 > score1 ? 'text-neon2' : 'text-text'}`}>
    {match.player2Nickname}
  </h2>
</div>
```

**Critérios de Aceite:**
- [ ] Badge "SUA VEZ" aparece para P1 quando `currentPlayerId === player1Id`
- [ ] Badge "SUA VEZ" aparece para P2 quando `currentPlayerId === player2Id`
- [ ] Animação pulse aplicada ao avatar do jogador ativo

---

### P0 — Frontend: Banner de Condição de Vitória

**Objetivo:** Feedback visual quando 8 bolas são atingidas.

**Inserir no JSX (após o scoreboard, antes dos botões):**
```tsx
{match.winningConditionMet && !match.finished && (
  <div className="mb-6 p-4 rounded-xl bg-gold/20 border border-gold/50 text-center">
    <p className="font-title text-lg text-gold animate-pulse">
      :trophy: CONDIÇÃO DE VITÓRIA ATINGIDA!
    </p>
    <p className="text-sm text-gold/80 font-body">
      {score1 >= 8 ? match.player1Nickname : match.player2Nickname} matou 8 bolas.
    </p>
    <p className="text-xs text-muted mt-1">
      Finalize a partida para registrar o resultado.
    </p>
  </div>
)}
```

**Critérios de Aceite:**
- [ ] Banner aparece quando `winningConditionMet = true`
- [ ] Banner não aparece quando partida já finalizada
- [ ] Mostra nome do jogador que atingiu 8 bolas
- [ ] Botão "Finalizar" continua disponível (não auto-finaliza)

---

### P1 — Frontend: Permitir Empate

**Objetivo:** Permitir finalização sem vencedor (desistência mútua, regra de torneio).

**Alteração em `handleFinish()` (linha 216-218):**
```typescript
// REMOVER:
// if (!winnerId) {
//   setError('Empate — defina um vencedor manualmente.')
//   return
// }

// NOVO: winnerId pode ser undefined/null
const winnerId = s1 > s2 ? match.player1Id : s2 > s1 ? match.player2Id : null;
// Envia null para empate
```

**Alteração no modal/confirmação:**
- Adicionar checkbox "Empate / Sem vencedor" ou botão "Finalizar como Empate"

**Critérios de Aceite:**
- [ ] É possível finalizar partida com `winnerId: null`
- [ ] Backend aceita `winnerId` opcional no PUT `/api/matches/{id}/finish`
- [ ] Estatísticas atualizam corretamente (sem alteração de ELO em empate)

---

## Fora do Escopo (P2)

| Item | Justificativa |
|------|---------------|
| Undo de eventos | Complexidade alta, pouco uso |
| Replay/partida assistida | Feature de consumo, não criação |
| Apostas/pontuação por dinheiro | Requer PRD separado, compliance |
| Timer de shot clock | Requer WebSocket/Server-Sent Events |
| Partida retomada após fechar app | Requer persistência offline (PWA) |
| Múltiplos rulesets | Só Jales-SP por enquanto |

---

## Decisões Documentadas

### 1. `currentPlayerId` Calculado vs Persistido
**Decisão:** Mantém calculado via event log.  
**Justificativa:** Decisão do dia 24/06/2026 — evita migration, fonte única de verdade é o event log.  
**Alternativa descartada:** Adicionar coluna `current_player_id` na tabela matches.

### 2. Validação de Turno no Backend vs Frontend
**Decisão:** Validação em ambos. Backend é a autoridade (segurança), frontend é UX (prevenção).  
**Justificativa:** Não confiar apenas no frontend (fácil burlar), mas frontend previne cliques acidentais.

### 3. Contagem de Bolas no Backend vs Frontend
**Decisão:** Backend calcula, frontend exibe.  
**Justificativa:** Fonte única de verdade. Evita desincronização quando múltiplos clientes acompanham a partida.

### 4. Vitória Automática vs Manual
**Decisão:** Manual. Apenas sinaliza `winningConditionMet`.  
**Justificativa:** Evita finalização acidental. Permite validação humana ou regra de torneio especial.

---

## API Endpoints (Resumo)

| Método | Endpoint | Body | Response | Descrição |
|--------|----------|------|----------|-----------|
| POST | `/api/matches` | `MatchRequest` | `MatchResponse` | Criar partida |
| GET | `/api/matches/{id}` | — | `MatchResponse` + `ballsPlayer1/2`, `winningConditionMet` | Estado da partida |
| POST | `/api/matches/{id}/events` | `{eventType, playerId, ...}` | `MatchEvent` + narração | Registrar evento (valida turno) |
| PUT | `/api/matches/{id}/finish` | `{winnerId?, scores, fouls?, duration?}` | `MatchResponse` | Finalizar (winnerId opcional) |
| GET | `/api/matches/live` | — | `List<MatchResponse>` | Partidas em andamento |

---

## Modelo de Dados (Atualizado)

```java
// Match.java — NÃO ALTERAR (sem migration)
// Mantém como está — currentPlayerId é calculado

// MatchResponse.java — ADICIONAR:
private Integer ballsPlayer1;
private Integer ballsPlayer2;
private boolean winningConditionMet;
```

---

## Checklist de Validacao Cruzada

- [x] **Leon** <@U0B8J4WU1JL>: Revisar logica de validacao de turno, contagem de bolas via stream
- [x] **Luffy** <@U0B78F958DV>: Revisar indicador de turno P2, banner de vitoria, estados disabled
- [ ] **Sanji**: Decompor em tickets apos aprovacao

---

## Pendencias Identificadas na Validacao

### Frontend: Fonte do `currentUserId`
**Identificado por:** Luffy durante revisao de `LiveMatch.tsx`  
**Situacao:** O PRD propoe `const currentUserId = /* obter do contexto/auth */` mas nao define a fonte real.  
**Impacto:** Nao bloqueia backend, mas bloqueia Task #5 (bloqueio por turno).  
**Sugestao de implementacao:** Resolver via `localStorage` (usuario logado) ou route param.  
**Ticket:** Incluir na Task #5 do frontend.

### Frontend: Interface MatchResponse TypeScript
**Identificado por:** Luffy durante revisao de `LiveMatch.tsx` (linhas 19-39)  
**Situacao:** A interface `MatchResponse` precisa receber os novos campos `ballsPlayer1`, `ballsPlayer2`, `winningConditionMet` — senao TS quebra.  
**Impacto:** Build falha se nao atualizado.  
**Ticket:** Incluir como subtarefa na Task #3 (sincronizacao de placar).

---

## Handoff para Sanji

Após aprovação deste PRC:
1. Sanji cria tickets no Kanban
2. Estimativas: Backend ~4h, Frontend ~3h
3. Dependências: Nenhuma (TASK-BUG-001 já foi merged)
4. Testes: Validar via POSTman/Insomnia os 4 cenários de turno
