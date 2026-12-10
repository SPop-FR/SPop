---
title: user-crud
description: User endpoints for /users/me, create, paginated list, update, and delete under RBAC permissions.
status: verified
universe: live
---

## Summary
FastAPI `/users` router providing `/me`, UUID-keyed create/list/update/delete operations, and permission gates via `Permission.*_USER`.

## Source
source: backend/app/routers/users.py:15

## Why
Admin user management controlling system access and role assignment (`ADMIN`/`MANAGER`/`VOLUNTEER`).

## Hits:
- [user](../../objects/backend/user.md)
- [team](../../objects/backend/team.md)

## Does-not-hit:
- [maraude](../../objects/backend/maraude.md)
- [beneficiary](../../objects/backend/beneficiary.md)
- [route](../../objects/backend/route.md)
