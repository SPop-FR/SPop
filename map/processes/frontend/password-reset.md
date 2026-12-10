---
title: password-reset
description: "[GHOST] Forgot-password request and token-based reset pages."
status: ghost
universe: ghost
---

## Summary
Planned public `/forgot-password` and `/reset-password` flows wired to `AuthService`; `app.routes.ts` currently only exposes `/login`.

## Source
source: Cahier_des_charges.md:244 (not yet implemented in frontend/src/app/app.routes.ts)

## Why
Tracks [Cahier_des_charges.md](../../../Cahier_des_charges.md#L244) self-service password reset UI requirement.

## Hits:
- [auth-service](../../objects/frontend/auth-service.md)
- [permission-service](../../objects/frontend/permission-service.md)

## Does-not-hit:
- [beneficiary-store](../../objects/frontend/beneficiary-store.md)
- [user-store](../../objects/frontend/user-store.md)
- [maraude-store](../../objects/frontend/maraude-store.md)
