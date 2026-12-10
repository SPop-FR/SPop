---
title: Item
description: Distribution inventory item (`sp_item`) with name, `stock_quantity`, and `is_active`.
status: verified
universe: live
---

## Summary
Inventory catalog model (`sp_item`) tracking distributable item names, stock quantities, and active status.

## Source
source: backend/app/models/encounter.py:21

## Why
Represents the 6 distribution types (`ravitaillement`, `duvet`, `tente`, `matelas`, `sac à dos`, `bon vestiaire`) in [Cahier_des_charges.md](../../../Cahier_des_charges.md#L111).

## Hits:
- [item-management](../../processes/backend/item-management.md)
- [reporting](../../processes/backend/reporting.md)
- [brief-cr-flow](../../processes/backend/brief-cr-flow.md)

## Does-not-hit:
- [user](user.md)
- [team](team.md)
