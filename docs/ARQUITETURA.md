# Arquitetura do Sistema — Bilhar Arena

## Diagrama Geral

```
┌─────────────────────────────────────────────────────────────┐
│                    Navegador (Cliente)                       │
│  React 18 + TypeScript + Tailwind CSS 3 + React Router 6    │
│  Porta 5173 (dev) / 80 (Docker → 3000 host)                 │
└────────────────────────┬────────────────────────────────────┘
                         │  /api/* (proxy reverso)
                         ▼
┌─────────────────────────────────────────────────────────────┐
│               NGINX (somente em produção)                    │
│  Proxy reverso /api/ → backend:8080                          │
│  Servidor de arquivos estáticos (SPA)                        │
└────────────────────────┬────────────────────────────────────┘
                         │  HTTP
                         ▼
┌─────────────────────────────────────────────────────────────┐
│           Backend — Spring Boot 3.2.0 / Java 21              │
│                                                              │
│  ┌───────────┐  ┌──────────────┐  ┌────────────────────┐    │
│  │ Controller│  │ Service Layer│  │ Repository / JPA   │    │
│  │   (REST)  │──│  (Regras de  │──│  (Spring Data)     │    │
│  │            │  │   Negócio)  │  │                    │    │
│  └───────────┘  └──────────────┘  └────────┬───────────┘    │
│                                            │                │
│  Modelos JPA, DTOs, Security (JWT Filter)  │                │
└────────────────────────────────────────────┼────────────────┘
                                             │  JDBC
                                             ▼
┌─────────────────────────────────────────────────────────────┐
│                    Banco de Dados                            │
│  Dev: H2 file-based (jdbc:h2:file:./data/bilhararena)       │
│  Prod: PostgreSQL 16 (Docker container)                      │
└─────────────────────────────────────────────────────────────┘
```

---

## Modelo de Dados (MER)

### Entidades e Relacionamentos

```
┌──────────┐       ┌──────────┐       ┌──────────────────┐
│  users   │1──1──▶│ players  │◀──1──│  statistics      │
└──────────┘       └──────────┘       └──────────────────┘
                       │  │
                       │  │1:N  ┌──────────────────┐
                       │  ├────▶│ rankings          │
                       │  │     └──────────────────┘
                       │  │1:N  ┌──────────────────┐
                       │  └────▶│ matches           │
                       │        └──────────────────┘
                       │           │1:N  ┌──────────────────┐
                       │           └────▶│ match_events     │
                       │                 └──────────────────┘
                       │1:N  ┌───────────────────────┐
                       ├────▶│ tournament_players    │
                       │     └───────────────────────┘
                       │         │1:N
                       │         ├──▶ tournaments
                       │         │      │1:N
                       │         │      ├──▶ tournament_rounds
                       │         │      │      │1:N
                       │         │      │      └──▶ tournament_matches
  ┌──────────┐        │         │
  │ rulesets │1──▶N───┤         │
  └──────────┘        │         │
  ┌────────────┐      │         │
  │ achievements│1──▶N│         │
  └────────────┘      │         │
                      │         │
  ┌──────────────┐    │         └──▶ sponsors ◀──▶ tournaments
  │voice_settings│────┘               (ManyToMany via tournament_sponsors)
  └──────────────┘
```

### Principais Tabelas

**users** — Usuários do sistema
| Coluna | Tipo | Descrição |
|--------|------|-----------|
| id | UUID PK | Identificador |
| email | VARCHAR UNIQUE | Email |
| name | VARCHAR | Nome completo |
| password_hash | VARCHAR | Hash BCrypt |

**players** — Jogadores (perfil de jogo)
| Coluna | Tipo | Descrição |
|--------|------|-----------|
| id | UUID PK | Identificador |
| user_id | UUID FK → users | Vínculo (opcional) |
| nickname | VARCHAR UNIQUE | Apelido |
| city | VARCHAR | Cidade |
| state | VARCHAR | Estado |

**matches** — Partidas
| Coluna | Tipo | Descrição |
|--------|------|-----------|
| id | UUID PK | Identificador |
| mode | VARCHAR | COMPLETO ou RAPIDO |
| player1_id | UUID FK | Jogador 1 |
| player2_id | UUID FK | Jogador 2 |
| winner_id | UUID FK | Vencedor |
| scores | TEXT | Placar "5x3" |
| duration | BIGINT | Duração em segundos |
| finished | BOOLEAN | Se finalizada |

**tournaments** — Torneios
| Coluna | Tipo | Descrição |
|--------|------|-----------|
| id | UUID PK | Identificador |
| name | VARCHAR | Nome do torneio |
| status | VARCHAR | DRAFT, OPEN, IN_PROGRESS, FINISHED, CANCELLED |
| max_players | INTEGER | Máximo de participantes |

**sponsors** — Patrocinadores
| Coluna | Tipo | Descrição |
|--------|------|-----------|
| id | UUID PK | Identificador |
| name | VARCHAR | Nome |
| logo | TEXT | Base64 da imagem |
| website | VARCHAR | Site |
| display_order | INTEGER | Ordem |
| enabled | BOOLEAN | Ativo |

---

## Fluxos Principais

### Fluxo de Autenticação

```
POST /api/auth/login
  ↓
UserService.authenticate()
  ↓
JwtUtil.generateToken() → Token JWT (30 min)
  ↓
Resposta: { token, refreshToken, userId, playerId, email, name, nickname }
  ↓
Cliente armazena no localStorage
  ↓
Interceptor axios anexa Bearer token em toda requisição
```

### Fluxo de Criação de Partida (Modo Completo)

```
POST /api/matches { player1Id, player2Id, rulesetId, mode: "COMPLETO" }
  ↓
MatchService.createMatch() → Cria entidade, salva
  ↓
Resposta: { id, currentPlayerId, ... }
  ↓
Cliente registra eventos:
  POST /api/matches/{id}/events { eventType, playerId, ballNumber }
  ↓
MatchService.addEvent() → Aplica penalidades, controla turno
  ↓
PUT /api/matches/{id}/finish → Determina vencedor
  ↓
MatchService.atualizarRankingEEstatisticas() → Atualiza ELO + stats
```

### Fluxo de Torneio

```
POST /api/tournaments → Cria torneio (DRAFT)
  ↓
POST /api/tournaments/{id}/register/{playerId} → Inscreve jogadores
  ↓
PUT /api/tournaments/{id}/status { status: "IN_PROGRESS" }
  ↓
POST /api/tournaments/{id}/bracket/generate
  ↓
BracketService.generateBracket()
  → nextPowerOf2 → BYEs → Fisher-Yates → criar rounds/matches
  ↓
POST /api/tournaments/{id}/matches/{matchId}/advance { winnerId }
  → Avança vencedor para próximo match via nextMatchId
  ↓
PUT /api/tournaments/{id}/status { status: "FINISHED" }
  → Campeão definido
```

---

## Docker Architecture

```
┌─────────────────────────────────────────────┐
│         Rede Docker (bridge)                 │
│                                              │
│  ┌──────────────┐                            │
│  │  db          │  postgres:16-alpine        │
│  │  :5432       │  Volume: postgres_data     │
│  └──────┬───────┘                            │
│         │ JDBC                                │
│  ┌──────▼───────┐                            │
│  │  backend     │  eclipse-temurin:21-jre    │
│  │  :8080       │  healthcheck → /actuator   │
│  └──────┬───────┘                            │
│         │ HTTP                                │
│  ┌──────▼───────┐                            │
│  │  frontend    │  nginx:stable-alpine       │
│  │  :80→:3000   │  proxy /api/ → backend    │
│  └──────────────┘                            │
└─────────────────────────────────────────────┘
```

---

## Segurança (JWT)

- **Access Token:** 30 min (HMAC-SHA256 com chave 256 bits)
- **Refresh Token:** 7 dias com rotação
- **Rate Limiting:** 5 tentativas falhas → bloqueio 15 min
- **BCrypt:** Custo 10 para hash de senhas
- **DDL:** validate em produção (impede alterações no schema)

---

## Design System — Cyberpunk Neon

```css
Cores:
  --bg: #0a0a0f     --neon: #00ff95     --gold: #ffd700
  --surface: #0f0f1a --neon2: #00d4ff   --text: #e8e8f0
  --card: #13131f   --neon3: #bf00ff    --muted: #5a5a7a
  --border: #1e1e35 --neon4: #ff6b35    --danger: #ff3860

Fontes:
  Títulos: 'Orbitron', sans-serif
  Corpo: 'Rajdhani', sans-serif
  Código: 'JetBrains Mono', monospace

Efeitos:
  - Grid de fundo (60px, neon green 3%)
  - Glassmorphism (blur 12px)
  - Neon Glow (box-shadow colorido)
  - Scanline Overlay (CRT effect)
```

---

*Documento gerado em Julho de 2026 — Bilhar Arena v1.0.0*
