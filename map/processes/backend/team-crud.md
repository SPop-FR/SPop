---
title: team-crud
description: Team CRUD and bulk/single user assignment endpoints under READ_TEAMS and MANAGE_TEAMS.
status: verified
universe: live
---

## Summary
FastAPI `/teams` router supporting UUID-keyed detail/update/delete plus list/create/bulk member assign/member removal operations.

## Source
source: backend/app/routers/teams.py:22

## Why
Manages weekday-unique outreach teams (`TeamDay`) and team membership links.

## Hits:
- [team](../../objects/backend/team.md)
- [user](../../objects/backend/user.md)

## Does-not-hit:
- [maraude](../../objects/backend/maraude.md)
- [beneficiary](../../objects/backend/beneficiary.md)
- [route](../../objects/backend/route.md)
