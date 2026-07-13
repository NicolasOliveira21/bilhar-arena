# Backend Architecture — TV Module

## New Endpoints

### Public (no auth)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/public/tv/{tournamentId}` | TV broadcast data for a tournament |
| GET | `/api/public/tournaments/active` | Get the currently active tournament |
| GET | `/api/public/tournament/{id}` | Full public tournament data |
| GET | `/api/public/tournament/{id}/bracket` | Public bracket data |

### Admin (auth required)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/sponsors` | List all sponsors |
| POST | `/api/sponsors` | Create sponsor |
| PUT | `/api/sponsors/{id}` | Update sponsor |
| DELETE | `/api/sponsors/{id}` | Delete sponsor |

## WebSocket

STOMP over WebSocket. Topic: `/topic/tournament/{id}` — broadcasts tournament updates.

## Sponsor Entity

New table `sponsors`. Many-to-many join table `tournament_sponsors`.
