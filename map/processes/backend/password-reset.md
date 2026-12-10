---
title: password-reset
description: "[GHOST] Self-service forgot-password email token request and reset confirmation endpoints."
status: ghost
universe: ghost
---

## Summary
Planned `/auth` endpoints for requesting a time-limited reset token and setting a new password; `auth.py` currently only exposes `/auth/login`.

## Source
source: backend/app/routers/auth.py:17 (login only; password reset endpoints not yet implemented)

## Why
Tracks [Cahier_des_charges.md](../../../Cahier_des_charges.md#L244) password reset requirement.

## Hits:
- [user](../../objects/backend/user.md)
- [auth-service](../../objects/frontend/auth-service.md)
- [permission-service](../../objects/frontend/permission-service.md)

## Does-not-hit:
- [beneficiary](../../objects/backend/beneficiary.md)
- [maraude](../../objects/backend/maraude.md)
