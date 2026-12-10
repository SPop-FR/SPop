---
title: social-evaluation
description: "[GHOST] Social evaluation CRUD, criteria admin, permanent-team follow-up notes, and file attachments."
status: ghost
universe: ghost
---

## Summary
Planned backend endpoints for managing `EvaluationCriterion` items, recording incremental `Evaluation` / `EvaluationAnswer` rows, and storing `Suivi équipe permanente` notes with file attachments; only DB models exist today.

## Source
source: backend/app/models/beneficiary.py:81 (models exist; evaluation, permanent follow-up, and attachment routers not yet implemented)

## Why
Tracks [Cahier_des_charges.md](../../../Cahier_des_charges.md#L127-L174) social evaluation, permanent-team-only follow-up notes (volunteers blocked from editing), and attachment upload requirements.

## Hits:
- [beneficiary](../../objects/backend/beneficiary.md)
- [evaluation](../../objects/backend/evaluation.md)
- [evaluation-criterion](../../objects/backend/evaluation-criterion.md)
- [evaluation-answer](../../objects/backend/evaluation-answer.md)
- [encounter](../../objects/backend/encounter.md)

## Does-not-hit:
- [team](../../objects/backend/team.md)
- [route](../../objects/backend/route.md)
