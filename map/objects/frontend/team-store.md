---
title: TeamStore
description: Signal store managing outreach teams sorted by day, team CRUD, and bulk member assignment.
status: verified
universe: live
---

## Summary
Signal-based Angular store holding team and member UUID-string identifiers, team state, day ordering, and member assignment actions via `TeamService`.

## Source
source: frontend/src/app/features/admin/teams/data/team.store.ts:10

## Why
State container for admin team management and maraude team selection. Volunteer-facing team page ([Cahier_des_charges.md](../../../Cahier_des_charges.md#L11-L47)) is ghost.

## Hits:
- [team-admin](../../processes/frontend/team-admin.md)
- [maraude-admin](../../processes/frontend/maraude-admin.md)
- [team-page](../../processes/frontend/team-page.md)
- [brief-cr-flow](../../processes/frontend/brief-cr-flow.md)
- [reporting](../../processes/frontend/reporting.md)

## Does-not-hit:
- [beneficiary-store](beneficiary-store.md)
