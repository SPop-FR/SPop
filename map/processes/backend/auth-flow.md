---
title: auth-flow
description: POST /auth/login credential verification and JWT access token issuance.
status: verified
universe: live
---

## Summary
Verifies user email/password against `User.hashed_password` and returns a bearer JWT token (`Token`).

## Source
source: backend/app/routers/auth.py:17

## Why
Authentication entry point; protected routes parse the JWT `sub` claim as `UUID` via `get_current_user`, then resolve `/users/me` and caller data by UUID.

## Hits:
- [user](../../objects/backend/user.md)

## Does-not-hit:
- [team](../../objects/backend/team.md)
- [maraude](../../objects/backend/maraude.md)
- [beneficiary](../../objects/backend/beneficiary.md)
