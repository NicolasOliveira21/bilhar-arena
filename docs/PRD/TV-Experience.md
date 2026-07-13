# PRD — Bilhar Arena TV Experience

**Version:** 1.0  
**Owner:** Nicolas de Souza Oliveira  
**Project:** Bilhar Arena

## Objective

Transform Bilhar Arena into a tournament broadcasting platform capable of displaying tournaments on TVs, projectors and mobile devices without requiring a dedicated mobile application.

The objective is NOT to create livestream video. The objective is to broadcast tournament DATA in real time.

## Product Vision

The organizer manages the tournament from the existing dashboard. Players and spectators only watch. Large televisions display current match, next match, tournament bracket, ranking, sponsor logos and champion screen without exposing any administrative controls.

## Guiding Principle

DO NOT MODIFY ANY EXISTING FEATURES. Everything already working must continue working. The TV module is an independent presentation layer.

## New Module

Route: `/tv` — no authentication required. Read-only. No forms, buttons, menus, navigation, footer, or sidebar. Only information.

## TV Design Rules

- Large typography (minimum 48px)
- Large cards
- Dark background
- Neon green accent
- No scrolling
- Full screen
- 1920x1080 optimized
- Responsive to 4K
- High contrast, readable from 10 meters

## Screen Rotation

Automatically rotate every 10 seconds. Sequence: Current Match -> Next Match -> Bracket -> Ranking -> Sponsors -> repeat. Fade transition. No page reload.

## Champion Mode

When tournament.status == FINISHED, switch automatically. Display champion name with confetti animation, sponsor logos. Return to idle after configurable timeout.

## Performance

<100ms API, 60fps animations, no unnecessary requests, lazy loading.
