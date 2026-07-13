# PRD — Sponsor System

**Version:** 1.0

## Objective

Allow tournaments to display sponsor logos on the TV broadcast.

## Sponsor Entity

- id (UUID)
- name (string, required)
- logo (string, URL)
- website (string, optional)
- displayOrder (integer)
- enabled (boolean)

## Tournament Relationship

Many-to-many: Tournament can have multiple sponsors. Sponsors can be linked to multiple tournaments.

## TV Display

TV cycles sponsor logos during the sponsor screen of the rotation. Each sponsor is displayed fullscreen with name and logo.

## Admin

Sponsor CRUD accessible from settings or dedicated admin page.
