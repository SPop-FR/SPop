---
title: beneficiary-profile
description: Beneficiary detail page (`/beneficiaries/:id`) displaying demographics, edit modal, activate/deactivate, and delete.
status: verified
universe: live
---

## Summary
Beneficiary profile page loading `selectedBeneficiary` by ID, supporting edit dialog, active/inactive status toggle, and delete confirmation.

## Source
source: frontend/src/app/features/beneficiaries/pages/beneficiary-profile/beneficiary-profile.ts:40

## Why
Detail view for a single beneficiary. Currently displays demographic fields only; the 4-tab layout (Générales, Rencontre du jour, Évaluation sociale, Suivi équipe permanente + attachments + history) in [Cahier_des_charges.md](../../../Cahier_des_charges.md#L92-L181) is not yet built.

## Hits:
- [beneficiary-store](../../objects/frontend/beneficiary-store.md)
- [permission-service](../../objects/frontend/permission-service.md)

## Does-not-hit:
- [user-store](../../objects/frontend/user-store.md)
- [team-store](../../objects/frontend/team-store.md)
- [maraude-store](../../objects/frontend/maraude-store.md)
