---
title: MaraudePlannedBeneficiary
description: Association table (`sp_maraude_planned_beneficiary`) linking planned beneficiaries to a `Maraude`.
status: verified
universe: live
---

## Summary
UUID composite-key association model (`sp_maraude_planned_beneficiary`) linking `maraude_id` and `beneficiary_id` with cascade delete.

## Source
source: backend/app/models/encounter.py:73

## Why
Database schema for Brief planning ([Cahier_des_charges.md](../../../Cahier_des_charges.md#L57)); checked in `beneficiary_service.has_related_records` to block physical deletion.

## Hits:
- [beneficiary-crud](../../processes/backend/beneficiary-crud.md)
- [brief-cr-flow](../../processes/backend/brief-cr-flow.md)
- [team-page](../../processes/frontend/team-page.md)

## Does-not-hit:
- [encounter](encounter.md)
- [item](item.md)
