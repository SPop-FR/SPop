---
title: EvaluationCriterion
description: Dynamic evaluation criterion (`sp_evaluation_criterion`) with name, field type, options, order, and active flag.
status: verified
universe: live
---

## Summary
Configurable UUID-keyed social evaluation criterion (`sp_evaluation_criterion`) defining `name`, `field_type`, `options`, `order_index`, and `is_active`.

## Source
source: backend/app/models/beneficiary.py:86

## Why
Schema backing configurable observable/declarative fields in [Cahier_des_charges.md](../../../Cahier_des_charges.md#L127-L171); not yet exposed via routers.

## Hits:
- [social-evaluation](../../processes/backend/social-evaluation.md)
- [reporting](../../processes/backend/reporting.md)

## Does-not-hit:
- [user](user.md)
- [team](team.md)
