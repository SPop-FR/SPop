---
title: Team
description: Outreach team (`sp_team`) bound to a unique weekday (`TeamDay`) with many-to-many user members.
status: verified
universe: live
---

## Summary
Outreach team model (`sp_team`) with a UUID primary key, unique `TeamDay`, name, description, and UUID many-to-many `members` via `sp_user_team`.

## Source
source: backend/app/models/team.py:30

## Why
Groups volunteers by fixed operating day and scopes maraudes. Emergency contacts, route map view, and `référent` fields from [Cahier_des_charges.md](../../../Cahier_des_charges.md#L11-L47) are not yet on the model (`team-page` is ghost).

## Hits:
- [team-crud](../../processes/backend/team-crud.md)
- [maraude-crud](../../processes/backend/maraude-crud.md)
- [user-crud](../../processes/backend/user-crud.md)
- [team-page](../../processes/frontend/team-page.md)

## Does-not-hit:
- [route](route.md)
- [beneficiary](beneficiary.md)
