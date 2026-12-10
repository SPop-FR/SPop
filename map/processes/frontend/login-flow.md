---
title: login-flow
description: Login form authenticating via AuthService.login() and routing via PermissionService.getDefaultRoute().
status: verified
universe: live
---

## Summary
Standalone login page validating email/password, calling `AuthService.login()`, and redirecting via `PermissionService.getDefaultRoute()`.

## Source
source: frontend/src/app/features/auth/login/login.component.ts:25

## Why
Authentication entry point for unauthenticated users (`/login`).

## Hits:
- [auth-service](../../objects/frontend/auth-service.md)
- [permission-service](../../objects/frontend/permission-service.md)

## Does-not-hit:
- [beneficiary-store](../../objects/frontend/beneficiary-store.md)
- [user-store](../../objects/frontend/user-store.md)
- [team-store](../../objects/frontend/team-store.md)
- [maraude-store](../../objects/frontend/maraude-store.md)
