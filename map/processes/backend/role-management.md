---
title: role-management
description: "[GHOST] Spec role migration (Administrateur/Équipe permanente/Bénévole) and team référent permissions."
status: ghost
universe: ghost
---

## Summary
Planned RBAC alignment migrating `ADMIN`/`MANAGER`/`VOLUNTEER` to spec roles (`Administrateur`/`Équipe permanente`/`Bénévole`), granting `Équipe permanente` user CRUD (`Cahier_des_charges.md` §III), enabling volunteer field writes, and adding team-scoped `référent` user management.

## Source
source: backend/app/core/enums.py:6 (live uses ADMIN/MANAGER/VOLUNTEER; MANAGER is read-only on users and VOLUNTEER is strictly read-only)

## Why
Documents the gap between live [enums.py](../../../backend/app/core/enums.py#L6-L30) / [security.py](../../../backend/app/core/security.py#L15-L40) and [Cahier_des_charges.md](../../../Cahier_des_charges.md#L233-L253) so agents do not assume `Équipe permanente` user CRUD, volunteer encounter/evaluation writes, or `référent` permissions exist yet.

## Hits:
- [user](../../objects/backend/user.md)
- [team](../../objects/backend/team.md)
- [user-store](../../objects/frontend/user-store.md)
- [permission-service](../../objects/frontend/permission-service.md)
- [team-store](../../objects/frontend/team-store.md)

## Does-not-hit:
- [beneficiary](../../objects/backend/beneficiary.md)
- [maraude](../../objects/backend/maraude.md)
