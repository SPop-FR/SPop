---
title: maraude-crud
description: Maraude creation (validating team, optional route, participant IDs) and list endpoints.
status: verified
universe: live
---

## Summary
FastAPI `/maraudes` router creating UUID-keyed `Maraude` and `MaraudeParticipant` rows and listing maraudes.

## Source
source: backend/app/routers/maraudes.py:15

## Why
Core scheduling operation tying together team, optional route, participants, and planned date (`MANAGE_MARAUDES` / `READ_MARAUDES`).

## Hits:
- [maraude](../../objects/backend/maraude.md)
- [team](../../objects/backend/team.md)
- [route](../../objects/backend/route.md)
- [user](../../objects/backend/user.md)

## Does-not-hit:
- [beneficiary](../../objects/backend/beneficiary.md)
- [encounter](../../objects/backend/encounter.md)
