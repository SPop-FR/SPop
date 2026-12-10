---
title: EvaluationAnswer
description: Association model (`sp_evaluation_answer`) storing an answer value for an `Evaluation` and `EvaluationCriterion`.
status: verified
universe: live
---

## Summary
UUID composite-key model (`sp_evaluation_answer`) pairing `evaluation_id` and `criterion_id` with a nullable `answer_value` text column.

## Source
source: backend/app/models/beneficiary.py:114

## Why
Stores answers to dynamic social evaluation criteria ([Cahier_des_charges.md](../../../Cahier_des_charges.md#L127-L171)); no dedicated CRUD/reporting endpoints exist yet.

## Hits:
- [social-evaluation](../../processes/backend/social-evaluation.md)
- [reporting](../../processes/backend/reporting.md)
- [anonymization](../../processes/backend/anonymization.md)

## Does-not-hit:
- [maraude](maraude.md)
- [encounter](encounter.md)
