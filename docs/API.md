# Documentação da API — Bilhar Arena

Base URL: `http://localhost:8082/api`

---

## Autenticação

### POST /api/auth/register
Registrar novo usuário.

**Body:**
```json
{
  "name": "Nicolas",
  "email": "nicolas@email.com",
  "password": "123456",
  "nickname": "Nico",
  "city": "Jales",
  "state": "SP"
}
```

**Resposta (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiJ9...",
  "userId": "uuid",
  "playerId": "uuid",
  "email": "nicolas@email.com",
  "name": "Nicolas",
  "nickname": "Nico"
}
```

### POST /api/auth/login
Login do usuário.

**Body:**
```json
{ "email": "nicolas@email.com", "password": "123456" }
```

**Resposta (200):** Mesmo formato do register.

### POST /api/auth/refresh
Renova o token usando refresh token.

**Body:**
```json
{ "refreshToken": "eyJhbGciOiJIUzI1NiJ9..." }
```

---

## Jogadores

### GET /api/players
Lista todos os jogadores.

### GET /api/players/{id}
Busca jogador por ID.

### POST /api/players/quick-add
Cria jogador rápido (sem vínculo com usuário).

**Body:**
```json
{ "nickname": "João", "city": "Jales", "state": "SP" }
```

### PUT /api/players/{id}
Atualiza dados do jogador.

### DELETE /api/players/{id}
Exclui jogador.

### GET /api/players/{playerId}/stats
Estatísticas do jogador.

### GET /api/players/{playerId}/achievements
Conquistas do jogador.

---

## Partidas

### GET /api/matches
Lista partidas finalizadas.

### GET /api/matches/live
Lista partidas ao vivo.

### GET /api/matches/{id}
Busca partida por ID.

**Resposta:**
```json
{
  "id": "uuid",
  "mode": "COMPLETO",
  "player1Id": "uuid",
  "player1Nickname": "Nico",
  "player2Id": "uuid",
  "player2Nickname": "João",
  "winnerId": "uuid",
  "scores": "5x3",
  "startedAt": "2026-07-04T10:00:00",
  "finishedAt": "2026-07-04T10:30:00",
  "finished": true,
  "duration": 1800,
  "currentPlayerId": "uuid",
  "currentPlayerNickname": "Nico"
}
```

### GET /api/matches/player/{playerId}
Partidas de um jogador.

### POST /api/matches
Cria partida.

**Body:**
```json
{
  "mode": "COMPLETO",
  "player1Id": "uuid",
  "player2Id": "uuid",
  "rulesetId": "uuid"
}
```

### PUT /api/matches/{id}/finish
Finaliza partida.

**Body:**
```json
{ "scores": "5x3" }
```

### POST /api/matches/{matchId}/events
Adiciona evento à partida.

**Body:**
```json
{
  "eventType": "BALL_POCKETED",
  "playerId": "uuid",
  "ballNumber": 8,
  "penaltyType": "DIRETA",
  "penaltyValue": 2
}
```

**EventTypes:** BALL_POCKETED, FOUL, PENALTY, PREGO, TIMEOUT, FINISH

### GET /api/matches/{matchId}/events
Lista eventos da partida.

---

## Rankings

### GET /api/rankings?type=GERAL
Lista ranking (padrão GERAL).

**Resposta:**
```json
[
  {
    "playerId": "uuid",
    "nickname": "Nico",
    "points": 1016,
    "wins": 2,
    "losses": 1,
    "position": 1
  }
]
```

---

## Regras (Rulesets)

### GET /api/rulesets
Lista conjuntos de regras.

### GET /api/rulesets/{id}
Busca regra por ID.

### POST /api/rulesets
Cria regra.

### PUT /api/rulesets/{id}
Atualiza regra.

### DELETE /api/rulesets/{id}
Exclui regra.

---

## Torneios

### GET /api/tournaments
Lista torneios.

### GET /api/tournaments/{id}
Busca torneio.

### POST /api/tournaments
Cria torneio.

**Body:**
```json
{
  "name": "Campeonato de Julho",
  "description": "Torneio mensal",
  "maxPlayers": 8,
  "minPlayers": 2,
  "startDate": "2026-07-10T19:00:00"
}
```

### PUT /api/tournaments/{id}
Atualiza torneio.

### DELETE /api/tournaments/{id}
Exclui torneio.

### POST /api/tournaments/{tournamentId}/register/{playerId}
Inscreve jogador registrado.

### POST /api/tournaments/{tournamentId}/register-direct
Inscreve jogador temporário.

**Body:**
```json
{ "tempNickname": "Visitante", "tempCity": "Jales" }
```

### GET /api/tournaments/{tournamentId}/players
Lista inscritos.

### PUT /api/tournaments/{id}/status
Altera status.

**Body:**
```json
{ "status": "IN_PROGRESS" }
```

**Status possíveis:** DRAFT, OPEN, IN_PROGRESS, FINISHED, CANCELLED

### POST /api/tournaments/{tournamentId}/bracket/generate
Gera chaves do torneio.

### GET /api/tournaments/{tournamentId}/bracket
Obtém chaves.

### POST /api/tournaments/{tournamentId}/matches/{matchId}/advance
Avança vencedor.

**Body:**
```json
{
  "winnerId": "uuid",
  "winnerNickname": "Nico",
  "scoreA": "5",
  "scoreB": "2"
}
```

---

## API Pública (TV)

### GET /api/public/tournaments/active
Retorna torneio ativo.

### GET /api/public/tv/{id}
Dados completos da TV.

### GET /api/public/tv/{id}/jsonp?callback=fn
Dados da TV em JSON-P para TVs antigas.

**Resposta:** `fn({...dados...})`

### GET /api/public/tournament/{id}
Página pública do torneio.

---

## Patrocinadores

### GET /api/sponsors
Lista patrocinadores.

### POST /api/sponsors
Cria patrocinador.

**Body:**
```json
{
  "name": "Bar do Zé",
  "logo": "data:image/png;base64,...",
  "website": "https://bardoze.com.br",
  "displayOrder": 1,
  "enabled": true
}
```

### PUT /api/sponsors/{id}
Atualiza patrocinador.

### DELETE /api/sponsors/{id}
Exclui patrocinador.

---

## Narração Ares

### GET /api/ares/narrate/{matchId}
Narra estado completo da partida.

### GET /api/ares/narrate/{matchId}/last
Narra último evento.

### GET /api/ares/tournament/{tournamentId}
Narra estado do torneio.

### GET /api/ares/tournament/{tournamentId}/match/{matchId}?event=START|UPDATE|FINISH
Narra partida de torneio por ação do usuário.

### GET /api/ares/voice/settings
Opções de voz disponíveis.

---

## Health Check

### GET /actuator/health
Verifica saúde do backend (usado pelo Docker).

---

## Tratamento de Erros

Todos os endpoints retornam erros no formato:

```json
{
  "error": "Mensagem descritiva do erro"
}
```

**Códigos HTTP comuns:**
| Código | Significado |
|--------|-------------|
| 200 | Sucesso |
| 201 | Criado |
| 400 | Requisição inválida (validação) |
| 401 | Não autenticado |
| 404 | Não encontrado |
| 409 | Conflito (registro duplicado) |
| 429 | Muitas requisições (rate limit) |
| 500 | Erro interno |

---

*Documentação gerada em Julho de 2026 — Bilhar Arena v1.0.0*
