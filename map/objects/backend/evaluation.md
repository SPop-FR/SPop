---
title: Evaluation
description: Social evaluation session (`sp_evaluation`) linked to a `Beneficiary` with `permanent_team_notes` and creator.
status: verified
universe: live
---

## Summary
Evaluation session model (`sp_evaluation`) with UUID primary key and UUID beneficiary/creator foreign keys (beneficiary cascade delete), `permanent_team_notes`, `created_at`, and `created_by`.

## Source
source: backend/app/models/beneficiary.py:97

## Why
Database model for the incremental "Évaluation sociale" and permanent-team notes in [Cahier_des_charges.md](../../../Cahier_des_charges.md#L127-L173); currently checked in `beneficiary_service.has_related_records`.

## Hits:
- [beneficiary-crud](../../processes/backend/beneficiary-crud.md)
- [social-evaluation](../../processes/backend/social-evaluation.md)
- [reporting](../../processes/backend/reporting.md)
- [anonymization](../../processes/backend/anonymization.md)
- [audit-trail](../../processes/backend/audit-trail.md)

## Does-not-hit:
- [maraude](maraude.md)
- [team](team.md)
