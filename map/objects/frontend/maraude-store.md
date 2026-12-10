---
title: MaraudeStore
description: Signal store managing maraude list and creation state via `MaraudeService`.
status: verified
universe: live
---

## Summary
Signal-based Angular store loading maraudes and creating sessions with UUID-string team, route, participant, and planned-beneficiary IDs.

## Source
source: frontend/src/app/features/admin/maraudes/data/maraude.store.ts:10

## Why
State container for maraude scheduling. Brief/CR dual views, stats, and PDF export ([Cahier_des_charges.md](../../../Cahier_des_charges.md#L49-L90)) are ghost.

## Hits:
- [maraude-admin](../../processes/frontend/maraude-admin.md)
- [brief-cr-flow](../../processes/frontend/brief-cr-flow.md)
- [team-page](../../processes/frontend/team-page.md)
- [audit-trail](../../processes/frontend/audit-trail.md)
- [reporting](../../processes/frontend/reporting.md)

## Does-not-hit:
- [beneficiary-store](beneficiary-store.md)
- [user-store](user-store.md)
- [team-store](team-store.md)
