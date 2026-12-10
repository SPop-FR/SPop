---
title: social-evaluation
description: "[GHOST] 4-tab beneficiary profile UI (evaluation, permanent-team follow-up, attachments, encounter history)."
status: ghost
universe: ghost
---

## Summary
Planned expansion of `BeneficiaryProfileComponent` into the 4-function fiche (`Infos générales`, `Rencontre du jour`, incremental `Évaluation sociale`, and permanent-team-only `Suivi` with attachments + encounter history); only demographics CRUD is live.

## Source
source: frontend/src/app/features/beneficiaries/pages/beneficiary-profile/beneficiary-profile.ts:40 (demographics only; evaluation, follow-up, attachments, and history tabs not yet implemented)

## Why
Tracks [Cahier_des_charges.md](../../../Cahier_des_charges.md#L92-L174) `fiche personnelle` UI and role-restricted permanent follow-up editing.

## Hits:
- [beneficiary-store](../../objects/frontend/beneficiary-store.md)
- [permission-service](../../objects/frontend/permission-service.md)

## Does-not-hit:
- [user-store](../../objects/frontend/user-store.md)
- [team-store](../../objects/frontend/team-store.md)
- [maraude-store](../../objects/frontend/maraude-store.md)
