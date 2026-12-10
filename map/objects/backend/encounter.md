---
title: Encounter
description: Meeting record (`sp_encounter`) linking a `Maraude`, `Beneficiary`, optional `RouteStep`, status, actions, and priority.
status: verified
universe: live
---

## Summary
Encounter model (`sp_encounter`) with UUID primary and foreign keys for maraude, beneficiary, route step, item, and audit users; records time, contact status, actions, priority, comments, and audit metadata.

## Source
source: backend/app/models/encounter.py:33

## Why
Database model for the "Rencontre du jour" section in [Cahier_des_charges.md](../../../Cahier_des_charges.md#L104-L126). Note: no dedicated router endpoints exist yet (`beneficiary-crud` does not expose encounters).

## Hits:
- [beneficiary-crud](../../processes/backend/beneficiary-crud.md)
- [brief-cr-flow](../../processes/backend/brief-cr-flow.md)
- [item-management](../../processes/backend/item-management.md)
- [social-evaluation](../../processes/backend/social-evaluation.md)
- [reporting](../../processes/backend/reporting.md)
- [anonymization](../../processes/backend/anonymization.md)
- [audit-trail](../../processes/backend/audit-trail.md)

## Does-not-hit:
- [team](team.md)
- [route](route.md)
