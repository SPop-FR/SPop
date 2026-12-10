---
title: item-management
description: "[GHOST] Distribution item catalog/stock CRUD and standalone encounter endpoints."
status: ghost
universe: ghost
---

## Summary
Planned backend APIs for managing distributable `Item` inventory (`ravitaillement`, `duvet`, `tente`, `matelas`, `sac à dos`, `bon vestiaire`) and reading/updating standalone `Encounter` + `EncounterItem` history; only DB models exist today.

## Source
source: backend/app/models/encounter.py:18 (models exist; item and encounter routers not yet implemented)

## Why
Tracks [Cahier_des_charges.md](../../../Cahier_des_charges.md#L104-L126) encounter fields (`contact_status`, `actions_taken`, `priority`, location) and distribution inventory outside inline Brief/CR submission.

## Hits:
- [item](../../objects/backend/item.md)
- [encounter](../../objects/backend/encounter.md)
- [encounter-item](../../objects/backend/encounter-item.md)
- [beneficiary](../../objects/backend/beneficiary.md)

## Does-not-hit:
- [evaluation](../../objects/backend/evaluation.md)
- [team](../../objects/backend/team.md)
