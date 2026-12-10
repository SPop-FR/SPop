---
title: Route
description: Geographic outreach route (`sp_route`) with ordered `RouteStep` stops (`sp_route_step`).
status: verified
universe: live
---

## Summary
Route model (`sp_route`) and UUID-keyed child `RouteStep` (`sp_route_step`) defining ordered outreach stops optionally assigned to a `Maraude`.

## Source
source: backend/app/models/route.py:16

## Why
Models reusable geographic itineraries; intended by [Cahier_des_charges.md](../../../Cahier_des_charges.md#L57) to order planned beneficiaries in Brief views.

## Hits:
- [maraude-crud](../../processes/backend/maraude-crud.md)
- [brief-cr-flow](../../processes/backend/brief-cr-flow.md)
- [team-page](../../processes/frontend/team-page.md)

## Does-not-hit:
- [user](user.md)
- [beneficiary](beneficiary.md)
- [team](team.md)
