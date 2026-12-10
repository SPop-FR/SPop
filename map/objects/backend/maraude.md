---
title: Maraude
description: Outreach session (`sp_maraude`) linking team, optional route, planned date, brief/report notes, and participants.
status: verified
universe: live
---

## Summary
Outreach session model (`sp_maraude`) with UUID primary and relation keys (`team_id`, optional `route_id`, participant and audit user IDs), `planned_date`, `brief_notes`, `report_notes`, and `MaraudeParticipant` rows.

## Source
source: backend/app/models/maraude.py:38

## Why
Central event entity connecting teams, routes, participants, planned beneficiaries, and encounters. Schema already holds `brief_notes` and `report_notes`; Brief/CR UI views and PDF export from [Cahier_des_charges.md](../../../Cahier_des_charges.md#L49-L90) are ghost.

## Hits:
- [maraude-crud](../../processes/backend/maraude-crud.md)
- [brief-cr-flow](../../processes/backend/brief-cr-flow.md)
- [reporting](../../processes/backend/reporting.md)

## Does-not-hit:
- [item](item.md)
- [evaluation-criterion](evaluation-criterion.md)
