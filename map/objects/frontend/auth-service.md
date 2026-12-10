---
title: AuthService
description: Root auth service managing JWT token state, session restore from localStorage, and current user identity.
status: verified
universe: live
---

## Summary
Angular injectable service managing login, logout, `access_token` persistence, and `currentUser` signal state. Its user and team identifiers remain full UUID strings from the API.

## Source
source: frontend/src/app/core/services/auth.service.ts:16

## Why
Authentication gatekeeper consumed by guards, interceptors, and `PermissionService`. Password reset from [Cahier_des_charges.md](../../../Cahier_des_charges.md#L244) is not yet implemented (`password-reset` is ghost).

## Hits:
- [permission-service](permission-service.md)
- [login-flow](../../processes/frontend/login-flow.md)
- [password-reset](../../processes/frontend/password-reset.md)

## Does-not-hit:
- [beneficiary-store](beneficiary-store.md)
- [user-store](user-store.md)
