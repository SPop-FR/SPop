---
title: BeneficiaryStore
description: Signal store managing beneficiary list, `selectedBeneficiary`, loading/error state, and CRUD operations.
status: verified
universe: live
---

## Summary
Signal-based Angular store driving beneficiary list pagination and selected profiles with UUID-string beneficiary and relation IDs, plus CRUD calls to `BeneficiaryService`.

## Source
source: frontend/src/app/features/beneficiaries/data/beneficiary.store.ts:10

## Why
Primary frontend state for beneficiaries. Currently handles base demographics CRUD; 4-tab encounter/evaluation/follow-up sections, duplicate warnings, and merge from [Cahier_des_charges.md](../../../Cahier_des_charges.md#L92-L181) are ghost.

## Hits:
- [beneficiary-management](../../processes/frontend/beneficiary-management.md)
- [beneficiary-profile](../../processes/frontend/beneficiary-profile.md)
- [brief-cr-flow](../../processes/frontend/brief-cr-flow.md)
- [duplicate-detection](../../processes/frontend/duplicate-detection.md)
- [social-evaluation](../../processes/frontend/social-evaluation.md)
- [audit-trail](../../processes/frontend/audit-trail.md)
- [reporting](../../processes/frontend/reporting.md)

## Does-not-hit:
- [user-store](user-store.md)
- [team-store](team-store.md)
- [maraude-store](maraude-store.md)
