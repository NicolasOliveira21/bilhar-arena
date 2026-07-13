# Frontend Architecture — TV Module

## Routes

| Route | Component | Auth | Layout |
|-------|-----------|------|--------|
| `/tv` | TVPage | No | None (fullscreen) |
| `/tv?tournamentId=xxx` | TVPage | No | None (fullscreen) |
| `/tournament/:id/public` | PublicTournamentPage | No | Minimal |

## TV Components

- **TVPage** — main TV view with screen rotation engine
- **CurrentMatchWidget** — live match with score
- **NextMatchWidget** — upcoming match
- **BracketViewer** — full bracket (read-only)
- **RankingWidget** — top 5 ranking
- **SponsorCarousel** — cycles sponsor logos
- **ChampionScreen** — confetti + champion display
- **QRCodeComponent** — generates QR linking to public page

## Data Flow

TVPage polls `/api/public/tv/{tournamentId}` every 5 seconds. No WebSocket initially (polling fallback). Screen rotation runs client-side with setInterval.
