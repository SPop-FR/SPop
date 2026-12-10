---
title: User
description: Account model (`sp_user`) with email, password hash, role (`ADMIN`/`MANAGER`/`VOLUNTEER`), active flag, and teams.
status: verified
universe: live
---

## Summary
SQLAlchemy account model (`sp_user`) with a UUID primary key, credentials, driving license flag, active status, `UserRole`, and team memberships.

## Source
source: backend/app/models/user.py:15

## Why
Core identity entity for auth, RBAC, team assignment, and maraude participation. Live code uses `ADMIN`/`MANAGER`/`VOLUNTEER`; [Cahier_des_charges.md](../../../Cahier_des_charges.md#L233-L253) specifies `Administrateur`/`Équipe permanente`/`Bénévole` + team `référent` scope (tracked as ghost).

## Hits:
- [auth-flow](../../processes/backend/auth-flow.md)
- [user-crud](../../processes/backend/user-crud.md)
- [team-crud](../../processes/backend/team-crud.md)
- [maraude-crud](../../processes/backend/maraude-crud.md)
- [role-management](../../processes/backend/role-management.md)
- [password-reset](../../processes/backend/password-reset.md)

## Does-not-hit:
- [route](route.md)
- [item](item.md)
