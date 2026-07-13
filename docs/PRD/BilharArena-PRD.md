# 📄 PRD — Bilhar Arena
## Sistema de Gestão de Sinuca/Bilhar

**Versão:** 2.0
**Autor:** Prompt Engineering Analysis
**Data:** Julho 2026
**Stack:** Java 21 + Spring Boot 3 + React 19 + TypeScript + PostgreSQL + Docker

---

## 1. Visão Geral

### 1.1 Propósito
Plataforma brasileira para gestão de sinuca/bilhar em estabelecimentos comerciais. Permite cadastro de jogadores, partidas com modos completo/rápido, ranking ELO, torneios eliminação simples, narração IA (Ares) e transmissão para TV.

### 1.2 Público-alvo
- **Dono do bar/estabelecimento** — administra o sistema (login necessário)
- **Jogadores locais** — NÃO precisam de login, apenas cadastro rápido (nickname + cidade)
- **Clientes do bar** — espectadores que acompanham partidas e ranking na TV

### 1.3 Core Stack
| Camada | Tecnologia |
|--------|-----------|
| Backend | Java 21 + Spring Boot 3.2 + Maven |
| Frontend | React 18 + TypeScript + Vite 5 + Tailwind |
| Database | H2 (dev) / PostgreSQL 16 (prod) |
| Auth | JWT (jjwt 0.12.x) + BCrypt |
| Portas | backend=8082, frontend=5173, Docker front=3000 |

---

## 2. Features — Especificações

---

### FEATURE 1: Login / Cadastro (Auth)

#### 2.1.1 User Story
> Como dono do estabelecimento, quero me cadastrar e fazer login para gerenciar o sistema, mas jogadores comuns não precisam de conta.

#### 2.1.2 Prompt / Comportamento Esperado

**REGISTRO:**
- Endpoint: `POST /api/auth/register`
- Request body:
```json
{
  "name": "string (2-100 chars, required)",
  "email": "string (valid email, unique, required)",
  "password": "string (6-100 chars, required)",
  "nickname": "string (3-50 chars, unique, required)",
  "city": "string (optional)",
  "state": "string (optional)"
}
```
- Cria User + Player vinculado automaticamente
- Resposta: `{ token, refreshToken, userId, playerId, email, name, nickname }`
- Regras:
  - Email único: retorna 400 com `"error": "Email já cadastrado"`
  - Nickname único: retorna 400 com `"error": "Nickname já cadastrado"`
  - Validações no backend via `@Valid`

**LOGIN:**
- Endpoint: `POST /api/auth/login`
- Request: `{ email: string, password: string }`
- Rate limiting: MAX_ATTEMPTS=5, BLOCK_DURATION=15 min (por email)
  - Bloqueado: retorna 429 com `"error": "Muitas tentativas. Tente novamente em X minutos."`
  - Credenciais inválidas: retorna 401 com `"error": "Email ou senha inválidos"`
  - Sucesso: `{ token, refreshToken, userId, playerId, email, name, nickname }`

**REFRESH TOKEN:**
- Endpoint: `POST /api/auth/refresh`
- Request: `{ refreshToken: string }`
- Rotação: cada refresh gera NOVO par access+refresh
- Refresh token expirado: retorna 401

#### 2.1.3 Frontend
- **Login.tsx** (`/login`): Form email+senha, loading state, errors inline
- **Register.tsx** (`/register`): Form completo + confirmação de senha
- **Layout.tsx**: Lê `user` do localStorage, mostra nickname + avatar quando logado
- **Interceptador axios**: Em 401, tenta refresh automático (fila de requests), se falhar → limpa storage → redireciona `/login`
- Dados salvos: `localStorage: { token, refreshToken, user: { nickname, name, email } }`

#### 2.1.4 Segurança
- Senhas: BCrypt (nunca armazenadas em texto plano)
- JWT secret: mínimo 32 chars, via env var `JWT_SECRET`
- Access token: 30 min expiração
- Refresh token: 7 dias, com rotação
- NUNCA logar senhas ou tokens
- API pública (`.anyRequest().permitAll()`) — JWT é opcional para leitura

---

### FEATURE 2: Jogadores (Players)

#### 2.2.1 User Story
> Como dono do bar, quero cadastrar jogadores rapidamente para começar partidas sem burocracia.

#### 2.2.2 Endpoints

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/players` | Lista todos jogadores (PlayerDTO[]) |
| GET | `/api/players/{id}` | Jogador por ID |
| GET | `/api/players/user/{userId}` | Jogador por user ID |
| PUT | `/api/players/{id}` | Atualizar nickname/city/state |
| DELETE | `/api/players/{id}` | Deletar jogador |
| POST | `/api/players/quick-add` | Criar sem vínculo com User |

**Quick-add** (fluxo principal):
```json
// Request
{ "nickname": "João (3-50 chars, unique, required)", "city": "Jales (optional)" }
// Response
{ "id": "uuid", "nickname": "João", "city": "Jales" }
```

#### 2.2.3 Estatísticas do Jogador

`GET /api/players/{playerId}/stats`
```json
{
  "avgDuration": 480.5,
  "fastestWin": 120,
  "longestMatch": 1800,
  "totalBalls": 245,
  "totalFouls": 32,
  "pregos": 15,
  "totalMatches": 50
}
```

#### 2.2.4 Conquistas do Jogador

`GET /api/players/{playerId}/achievements`
- Lista `PlayerAchievement[]` com `id, achievementId, name, description, icon, unlockedAt`

#### 2.2.5 Frontend
- **Players.tsx** (`/players`): Grid de cards, search/filter, quick-add form, modais de editar/deletar
- **PlayerProfile.tsx** (`/players/:id`): 
  - Header: avatar (inicial do nickname), nickname, cidade/estado
  - Quick stats: pontos ELO, vitórias, derrotas, win rate
  - Tab 1 "Estatísticas": avgDuration, fastestWin, longestMatch, totalBalls, fouls, pregos
  - Tab 2 "Partidas": histórico de partidas do jogador
  - Botões: Editar, Desafiar (→ `/new-match?p1={id}`)
- **QuickAddPlayerForm.tsx**: Componente reutilizável (nickname + city)

#### 2.2.6 Regras de Negócio
- `Player.user` é nullable — jogador sem user funciona normalmente
- Nickname é único: validação no backend antes de criar/atualizar
- Quick-add cria `Player` sem `User` associado (ghost player)
- Ao deletar jogador, verificar se não está em partidas ativas

---

### FEATURE 3: Nova Partida (Match)

#### 2.3.1 User Story
> Como dono do bar, quero criar partidas entre dois jogadores em modo rápido (só resultado) ou completo (com eventos, faltas, pregos, cronômetro).

#### 2.3.2 Modos de Partida

**MODO RÁPIDO:**
- Fluxo: Selecionar jogadores → Inserir placar → Criar → Partida finalizada automaticamente
- Inputs: player1Score, player2Score (inteiros)
- Resultado: Ranking e estatísticas atualizados imediatamente

**MODO COMPLETO:**
- Fluxo: Selecionar jogadores → Criar → Partida aberta (live) → Adicionar eventos → Finalizar
- Sistema de turnos: BALL_POCKETED = continua mesma vez; FOUL/PENALTY/PREGO = troca vez
- Timer é local (frontend state), não persiste no backend

#### 2.3.3 Endpoints

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/api/matches` | Criar partida |
| GET | `/api/matches/{id}` | Obter partida + eventos |
| POST | `/api/matches/{matchId}/events` | Adicionar evento |
| GET | `/api/matches/{matchId}/events` | Listar eventos |
| PUT | `/api/matches/{id}/finish` | Finalizar partida |
| GET | `/api/matches/live` | Partidas ao vivo |
| GET | `/api/matches/player/{playerId}` | Partidas de um jogador |

**Criar partida:**
```json
// Request POST /api/matches
{
  "mode": "COMPLETO | RAPIDO",
  "player1Id": "uuid",
  "player2Id": "uuid",
  "player1Score": 3,     // só para RAPIDO
  "player2Score": 2,     // só para RAPIDO
  "rulesetId": "uuid (optional)"
}
```

**Adicionar evento:**
```json
// Request POST /api/matches/{matchId}/events
{
  "eventType": "BALL_POCKETED | FOUL | PENALTY | PREGO | TIMEOUT",
  "playerId": "uuid",
  "ballNumber": 5,           // só BALL_POCKETED
  "penaltyType": "DIRETA | INDIRETA",  // só PENALTY
  "penaltyValue": 2,         // só PENALTY
  "description": "string (optional)"
}
```

**Turnos (lógica frontend):**
- `BALL_POCKETED` → mesmo jogador continua
- `FOUL`, `PENALTY`, `PREGO` → troca turno
- `TIMEOUT` → pausa cronômetro

#### 2.3.4 Sistema de Penalidades (Jales-SP)
- `DIRETA` = +2 pontos de penalidade
- `INDIRETA` = +1 ponto de penalidade
- Ordem crescente (1ª falta direta = +2, 2ª = +4...)

#### 2.3.5 Frontend

**NewMatch.tsx** (`/new-match`):
- Duas selects de jogador (com suporte a pre-selection via `?p1={id}`)
- Toggle COMPLETO/RAPIDO
- RAPIDO: inputs de placar para ambos
- COMPLETO: descrição do tracking de eventos
- VS display animado quando ambos selecionados
- Botão "Criar Partida" → navega para live match

**LiveMatch.tsx** (`/matches/:id`):
- **COMPLETO:** Scoreboard grande, botões de evento (+1/+2/+3 bolas, falta, penalidade, prego, timeout), timeline de eventos, timer, botão finalizar
- **RÁPIDO:** Só resultado + botão finalizar
- **Finalizado:** Anúncio do vencedor + navegação

#### 2.3.6 MatchResponse DTO
```json
{
  "id": "uuid",
  "mode": "COMPLETO",
  "player1Id": "uuid", "player1Nickname": "João",
  "player2Id": "uuid", "player2Nickname": "Maria",
  "winnerId": "uuid|null", "winnerNickname": "João|null",
  "scores": "3x2", "fouls": 5, "duration": 480,
  "startedAt": "2026-07-07T14:00:00",
  "finishedAt": "2026-07-07T14:08:00",
  "finished": true,
  "currentPlayerId": "uuid", "currentPlayerNickname": "João",
  "events": [
    { "id": "uuid", "eventType": "BALL_POCKETED", "playerId": "uuid",
      "playerNickname": "João", "ballNumber": 3,
      "penaltyType": null, "penaltyValue": null,
      "description": null }
  ]
}
```

---

### FEATURE 4: Dashboard

#### 2.4.1 User Story
> Como dono do bar, quero ver na tela inicial um resumo do ranking, últimas partidas, ações rápidas e narração da IA.

#### 2.4.2 Composição (Client-side)

Não existe endpoint específico de dashboard. Dados montados via duas chamadas:

1. **Ranking top 10:** `GET /api/rankings?type=GERAL` (RankingDTO[])
2. **Últimas partidas:** `GET /api/matches?limit=5&sort=recent` (MatchResponse[])

#### 2.4.3 Seções

| Seção | Fonte | Descrição |
|-------|-------|-----------|
| Hero | Estático | Branding + stats (total jogadores, total partidas) |
| Ranking Preview | Rankings API | Top 10 via RankingTable |
| Ares Narração | AresService | Widget narrador, personalidade "entusiasta" |
| Ações Rápidas | Links | Nova Partida, Jogadores, Torneios, Conquistas |
| Últimas Partidas | Matches API | 5 MatchCards recentes |
| Recursos | Estático | 3 cards: tempo real, ranking, narração |

#### 2.4.4 Frontend
```typescript
// Dashboard.tsx — hooks
const { data: ranking } = useQuery(['ranking'], () => rankingsAPI.get('GERAL'));
const { data: recentMatches } = useQuery(['matches-recent'], () => matchesAPI.list({ limit: '5', sort: 'recent' }));
```

---

### FEATURE 5: Ranking

#### 2.5.1 User Story
> Como jogador e dono do bar, quero ver a classificação geral e mensal dos jogadores para saber quem está liderando.

#### 2.5.2 Sistema ELO

| Parâmetro | Valor |
|-----------|-------|
| Pontos iniciais | 1000 |
| K-factor | 32 |
| Winner ganha | +16 |
| Loser perde | -16 (mínimo 0) |
| Streak | Win: +1 / Loss: -1 |

Fórmula: `expected = 1 / (1 + 10^0)` = 0.5 (ratings iguais)
`winner_points = round(32 * (1.0 - 0.5))` = +16

#### 2.5.3 Endpoint

`GET /api/rankings?type=GERAL`
```json
[
  {
    "position": 1,
    "playerId": "uuid",
    "nickname": "João",
    "city": "Jales",
    "state": "SP",
    "rankingType": "GERAL",
    "points": 1048,
    "wins": 5,
    "losses": 2,
    "matches": 7,
    "streaks": 3
  }
]
```

#### 2.5.4 Ranking Types (enum)
| Type | Status |
|------|--------|
| GERAL | ✅ Ativo — atualizado após cada partida |
| REGIONAL | ❌ Definido no modelo, sem lógica de negócio |
| MENSAL | ❌ Definido no modelo, sem reset mensal |

#### 2.5.5 Frontend

**Ranking.tsx** (`/ranking`):
- Abas: Geral, Mensal, Torneio (TORNEIO é frontend-only, mapeia para GERAL)
- Pódio Top 3: cartões com medalhas (ouro/prata/bronze)
- Tabela completa via RankingTable component:
  - `#`, Jogador, P (pontos), P (partidas), V (vitórias), D (derrotas), % (winrate), Último (resultado streak)
  - Top 3 com medalhas e destaque visual
  - Click na linha → `/players/{playerId}`
- Legenda explicativa dos ícones/colunas

---

### FEATURE 6: Histórico de Partidas

#### 2.6.1 User Story
> Como dono do bar, quero ver o histórico de partidas finalizadas para acompanhar resultados passados.

#### 2.6.2 Endpoints

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/matches` | Todas finalizadas (DESC finishedAt) |
| GET | `/api/matches/player/{playerId}` | Partidas de um jogador |
| GET | `/api/matches/live` | Partidas ao vivo |

⚠️ **Limitação atual:** Não há paginação/search/filtro server-side. O frontend busca tudo e filtra client-side.

#### 2.6.3 Componente MatchCard
```typescript
interface MatchCardProps {
  match: {
    id: string;
    mode: 'COMPLETO' | 'RAPIDO';
    player1Nickname: string;
    player2Nickname: string;
    scores: string;        // "3x2"
    finished: boolean;
    startedAt?: string;
    finishedAt?: string;
  };
}
```
Exibe: badge LIVE ou FINALIZADA, data, modo, nomes vs placar

#### 2.6.4 Onde aparece
- **Dashboard:** Últimas 5 partidas
- **PlayerProfile (Tab Partidas):** Últimas 20 partidas do jogador
- **MatchCard:** Link → `/matches/{id}` (LiveMatch page)

---

### FEATURE 7: Conquistas (Achievements)

#### 2.7.1 User Story
> Como jogador, quero conquistas que reconheçam marcos como primeira vitória, bolas eliminadas, etc.

#### 2.7.2 Entidades

**Achievement:**
| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | UUID PK | Gerado |
| name | String | "Primeira Vitória" |
| description | TEXT | "Vença sua primeira partida" |
| icon | String | "🎱" (emoji/identificador) |
| criteria | TEXT | "wins >= 1" (NÃO avaliado atualmente) |

**PlayerAchievement:**
| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | UUID PK | |
| playerId | FK | |
| achievementId | FK | |
| unlockedAt | DateTime | Auto-set |

#### 2.7.3 Conquistas Seed (init.sql)
| Nome | Descrição | Critério |
|------|-----------|----------|
| 🏆 Primeira Vitória | Vença sua 1ª partida | wins >= 1 |
| 🎱 Rei das Bolas | Elimine 100 bolas | total_balls >= 100 |
| 🔨 Prego Mestre | Aplique 50 pregos | pregos >= 50 |
| ⏱ Maratonista | Jogue 50 partidas | total_matches >= 50 |

#### 2.7.4 ⚠️ GAP Conhecido
**Não existe lógica automática de desbloqueio de conquistas.** O campo `criteria` está nos dados seed, mas nenhum serviço avalia critérios após uma partida ser finalizada. Conquistas precisam ser atribuídas manualmente via banco.

#### 2.7.5 Frontend

**Achievements.tsx** (`/achievements`):
- Requer login (caso contrário, prompt)
- Grid de cards com:
  - Ícone, nome, descrição
  - Badge de raridade (frontend-only): COMUM, RARO, ÉPICO, LENDÁRIO
  - Data de desbloqueio (se conquistada)
  - Card cinza se não conquistada
- Botões de ação quando não há conquistas: "Nova Partida", "Torneios"

---

### FEATURE 8: Ranks (Tiers/Níveis)

#### 2.8.1 Current State
**Sistema de ranks NÃO EXISTE atualmente.** O ranking usa apenas pontos ELO numéricos (1000, 1016, 1032...), sem tiers nominais (Bronze, Prata, Ouro, etc.).

#### 2.8.2 O Que Está Disponível
- Ranking Geral: ordenado por pontos ELO descendente
- Posição numérica (1º, 2º, 3º...)
- Medalhas visuais Top 3 (🥇🥈🥉)
- Streaks (sequência de vitórias/derrotas)

#### 2.8.3 Recomendação de Implementação (PRD)
Sistema de tiers sugerido:
```
Ferro       0-999
Bronze      1000-1099
Prata       1100-1199
Ouro        1200-1299
Platina     1300-1399
Diamante    1400-1499
Mestre      1500+
```
Cada tier poderia ter 3 divisões (IV, III, II, I). Implementação seria:
1. Adicionar campo `tier` (String) na entidade Ranking
2. Método no RankingService para calcular tier baseado nos points
3. Atualizar `atualizarRankingJogador()` para setar tier
4. Frontend: exibir badge do tier + pontos ELO

---

## 3. UI/UX Design Tokens (Tema Cyberpunk Neon)

```css
--bg: #0a0a0f;
--surface: #0f0f1a;
--card: #13131f;
--border: #1e1e35;
--neon: #00ff95;
--neon2: #00d4ff;
--neon3: #bf00ff;
--neon4: #ff6b35;
--text: #e8e8f0;
--muted: #5a5a7a;
--danger: #ff3860;
--gold: #ffd700;
```

---

## 4. Regras de Negócio Consolidadas

| Regra | Detalhe |
|-------|---------|
| Jogadores sem login | Player.user é nullable (quick-add) |
| ELO simplificado | K=32, ±16 por partida, ratings iguais |
| Penalidade Jales-SP | DIRETA=+2, INDIRETA=+1, ordem crescente |
| Turno | BALL_POCKETED=mesmo, FOUL/PREGO/PENALTY=troca |
| Ranking ativo | Só GERAL é atualizado |
| API pública | JWT opcional para leitura |
| Partida RÁPIDO | Cria + finaliza em 1 chamada |
| Partida COMPLETO | Cria → eventos → finaliza |
| Timer | Local no frontend (não persiste no backend) |

---

## 5. Gaps e Melhorias Identificadas

| # | Gap | Impacto | Recomendação |
|---|-----|---------|--------------|
| 1 | Histórico sem paginação/filtro | Frontend lento com muitos dados | Adicionar paginação server-side (`page` + `size` params) |
| 2 | Conquistas sem unlock automático | Nenhuma conquista é atribuída | Criar `AchievementService.checkAndUnlock(playerId)` chamado após `finishMatch()` |
| 3 | Ranking MENSAL sem reset | Mensal nunca zera | Adicionar cron job mensal para resetar pontos MENSAL |
| 4 | Ranks/Tiers inexistentes | Só pontos ELO numéricos | Implementar sistema de tiers com badges |
| 5 | Dashboard sem endpoint dedicado | 2 chamadas separadas + dados estáticos | Criar `GET /api/dashboard` consolidado |
| 6 | Ranking TORNEIO no frontend mas não no backend | Aba Torneio quebra silenciosamente | Adicionar `TORNEIO` ao enum ou remover aba |
| 7 | ELO simplificado demais | Sem consideração de rating do oponente | Implementar ELO completo: `expected = 1/(1+10^((opponentRating - playerRating)/400))` |
| 8 | Sem proteção CSRF em produção | API stateless sem CSRF token | JWT já protege contra CSRF (não usar cookies) |

---

## 6. API Completa — Mapa de Rotas

### Auth (3)
```
POST /api/auth/register
POST /api/auth/login
POST /api/auth/refresh
```

### Players (6)
```
GET    /api/players
GET    /api/players/{id}
GET    /api/players/user/{userId}
PUT    /api/players/{id}
DELETE /api/players/{id}
POST   /api/players/quick-add
```

### Stats (2)
```
GET /api/players/{playerId}/stats
GET /api/players/{playerId}/achievements
```

### Matches (7)
```
GET  /api/matches
GET  /api/matches/{id}
GET  /api/matches/player/{playerId}
GET  /api/matches/live
POST /api/matches
POST /api/matches/{matchId}/events
GET  /api/matches/{matchId}/events
PUT  /api/matches/{id}/finish
```

### Ranking (1)
```
GET /api/rankings?type=GERAL
```

### Rulesets (5)
```
GET    /api/rulesets
GET    /api/rulesets/{id}
POST   /api/rulesets
PUT    /api/rulesets/{id}
DELETE /api/rulesets/{id}
```

### Tournaments (12)
```
GET    /api/tournaments
GET    /api/tournaments/{id}
POST   /api/tournaments
PUT    /api/tournaments/{id}
DELETE /api/tournaments/{id}
POST   /api/tournaments/{id}/register/{playerId}
POST   /api/tournaments/{id}/register-direct
GET    /api/tournaments/{id}/players
PUT    /api/tournaments/{id}/status
POST   /api/tournaments/{id}/bracket/generate
GET    /api/tournaments/{id}/bracket
POST   /api/tournaments/{id}/matches/{matchId}/advance
```

### Ares Narration (6)
```
GET /api/ares/narrate/{matchId}
GET /api/ares/narrate/{matchId}/last
GET /api/ares/tournament/{tournamentId}
GET /api/ares/tournament/{tournamentId}/match/{matchId}
GET /api/ares/voice/settings
```

### Public/TV (4)
```
GET /api/public/tournaments/active
GET /api/public/tv/{tournamentId}
GET /api/public/tournament/{id}
GET /api/public/tournament/{id}/bracket
```

### Sponsors (5)
```
GET    /api/sponsors
GET    /api/sponsors/{id}
GET    /api/sponsors/enabled
POST   /api/sponsors
PUT    /api/sponsors/{id}
```

### Support (2)
```
GET /api/design-tokens
```

---

## 7. Database Schema (Core Tables)

```sql
-- Users
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    avatar_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP
);

-- Players
CREATE TABLE players (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) UNIQUE,  -- nullable
    nickname VARCHAR(100) UNIQUE NOT NULL,
    city VARCHAR(100),
    state VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Matches
CREATE TABLE matches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mode VARCHAR(20) NOT NULL CHECK (mode IN ('COMPLETO','RAPIDO')),
    ruleset_id UUID REFERENCES rulesets(id),
    player1_id UUID REFERENCES players(id) NOT NULL,
    player2_id UUID REFERENCES players(id) NOT NULL,
    winner_id UUID REFERENCES players(id),
    scores VARCHAR(20),
    fouls INTEGER,
    duration BIGINT,
    started_at TIMESTAMP,
    finished_at TIMESTAMP,
    finished BOOLEAN DEFAULT FALSE
);

-- Match Events
CREATE TABLE match_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    match_id UUID REFERENCES matches(id) NOT NULL,
    event_type VARCHAR(30) NOT NULL,
    player_id UUID REFERENCES players(id),
    ball_number INTEGER,
    penalty_type VARCHAR(20),
    penalty_value INTEGER,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Rankings
CREATE TABLE rankings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    player_id UUID REFERENCES players(id) NOT NULL,
    ranking_type VARCHAR(20) NOT NULL CHECK (ranking_type IN ('GERAL','REGIONAL','MENSAL')),
    points INTEGER DEFAULT 1000,
    wins INTEGER DEFAULT 0,
    losses INTEGER DEFAULT 0,
    streaks INTEGER DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(player_id, ranking_type)
);

-- Statistics
CREATE TABLE statistics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    player_id UUID REFERENCES players(id) UNIQUE NOT NULL,
    avg_duration DOUBLE PRECISION DEFAULT 0,
    fastest_win BIGINT DEFAULT 0,
    longest_match BIGINT DEFAULT 0,
    total_balls INTEGER DEFAULT 0,
    total_fouls INTEGER DEFAULT 0,
    pregos INTEGER DEFAULT 0,
    total_matches INTEGER DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Achievements
CREATE TABLE achievements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(200) NOT NULL,
    description TEXT,
    icon VARCHAR(100) NOT NULL,
    criteria TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Player Achievements
CREATE TABLE player_achievements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    player_id UUID REFERENCES players(id) NOT NULL,
    achievement_id UUID REFERENCES achievements(id) NOT NULL,
    unlocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(player_id, achievement_id)
);
```

---

## 8. Prompt Engineering — Instruções para Implementação

### 8.1 Para Implementar um Novo Recurso

```
## RECURSO: {nome}
### COMANDO: {comando para agente IA}

1. Backend:
   - Entidade: {campos}
   - Repositório: {métodos}
   - Service: {lógica de negócio}
   - Controller: {endpoints}
   - DTO: {estrutura}

2. Frontend:
   - Página/Componente: {caminho}
   - API call: {método}
   - Estado: {loading, error, data}

3. Testes:
   - {cenários de teste}
```

### 8.2 Para Corrigir um Bug

```
## BUG: {sintoma}
### AMBIENTE: {local}
### CAUSA PROVÁVEL: {hipótese}

Fluxo de Debug:
1. Verificar {arquivo} linha {X}
2. Confirmar {condição}
3. Se {X}, então {ação} senão {alternativa}
```

### 8.3 Para Adicionar uma Feature Cross-Cutting

```
## FEATURE: {nome} (afeta múltiplos módulos)
### MÓDULOS AFETADOS:
- Backend: {arquivos}
- Frontend: {arquivos}
- DB: {tabelas}

### IMPACTO EM:
- Performance: {alta/média/baixa}
- Dados existentes: {migração necessária?}
- API: {breaking change?}
```

---

## 9. Version History

| Versão | Data | Autor | Mudanças |
|--------|------|-------|----------|
| 1.0 | Jul 2026 | Prompt Engineering | Documento inicial baseado em análise de código |
