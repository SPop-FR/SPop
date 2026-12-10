---
title: EncounterItem
description: Association model (`sp_encounter_item`) tracking item quantities distributed in an `Encounter`.
status: verified
universe: live
---

## Summary
UUID composite-key association table (`sp_encounter_item`) linking `Encounter` and `Item` with `quantity` (default 1).

## Source
source: backend/app/models/encounter.py:61

## Why
Schema backing distribution counts per encounter; intended to feed reporting metrics in [Cahier_des_charges.md](../../../Cahier_des_charges.md#L220).

## Hits:
- [item-management](../../processes/backend/item-management.md)
- [reporting](../../processes/backend/reporting.md)
- [brief-cr-flow](../../processes/backend/brief-cr-flow.md)

## Does-not-hit:
- [beneficiary](beneficiary.md)
- [team](team.md)
