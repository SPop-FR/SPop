---
title: audit-trail
description: "[GHOST] CR and beneficiary modification history feed UI for permanent staff and teams."
status: ghost
universe: ghost
---

## Summary
Planned UI feed surfacing field-level creation/update/deletion logs on past CRs and beneficiary profiles (e.g., `"Paul a modifié la fiche Audrey le 12/09 à 22h14"`); no audit feed component exists yet.

## Source
source: Cahier_des_charges.md:85 (not yet implemented in frontend/src/app/features/)

## Why
Tracks [Cahier_des_charges.md](../../../Cahier_des_charges.md#L85) CR modification alerts and [RGPD audit requirements](../../../Cahier_des_charges.md#L269) on the frontend.

## Hits:
- [beneficiary-store](../../objects/frontend/beneficiary-store.md)
- [maraude-store](../../objects/frontend/maraude-store.md)
- [permission-service](../../objects/frontend/permission-service.md)

## Does-not-hit:
- [user-store](../../objects/frontend/user-store.md)
- [auth-service](../../objects/frontend/auth-service.md)
