---
title: anonymization
description: "[GHOST] RGPD beneficiary/user anonymization purging PII while retaining statistical records."
status: ghost
universe: ghost
---

## Summary
Planned RGPD anonymization flow to purge identifying fields while preserving statistical aggregates (`delete_beneficiary` currently only performs physical delete when no related records exist).

## Source
source: backend/app/routers/beneficiaries.py:104 (current physical delete only; anonymization not yet implemented)

## Why
Tracks [Cahier_des_charges.md](../../../Cahier_des_charges.md#L275) requirement for fiche anonymization/deletion (`"la suppression ou l'anonymisation d'une fiche"`). Do not assume an anonymize endpoint exists yet.

## Hits:
- [beneficiary](../../objects/backend/beneficiary.md)
- [encounter](../../objects/backend/encounter.md)
- [evaluation](../../objects/backend/evaluation.md)
- [evaluation-answer](../../objects/backend/evaluation-answer.md)
- [beneficiary-store](../../objects/frontend/beneficiary-store.md)
- [user-store](../../objects/frontend/user-store.md)

## Does-not-hit:
- [maraude](../../objects/backend/maraude.md)
- [team](../../objects/backend/team.md)
