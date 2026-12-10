---
title: Beneficiary
description: Person encountered (`sp_beneficiary`) with identity, `age_range`, `gender`, `usual_location`, and `alert_flag`.
status: verified
universe: live
---

## Summary
Primary beneficiary model (`sp_beneficiary`) with a UUID primary key and UUID audit-user foreign keys, storing name, `AgeRange`, `Gender`, usual location, physical description, `AlertLevel`, lifecycle `BeneficiaryStatus`, and audit timestamps.

## Source
source: backend/app/models/beneficiary.py:19

## Why
Core domain record tracked across encounters and evaluations. Note: model currently stores `age_range` rather than `date_of_birth`, and lacks attachments/merge/anonymization fields specified in [Cahier_des_charges.md](../../../Cahier_des_charges.md#L92-L181).

## Hits:
- [beneficiary-crud](../../processes/backend/beneficiary-crud.md)
- [brief-cr-flow](../../processes/backend/brief-cr-flow.md)
- [duplicate-detection](../../processes/backend/duplicate-detection.md)
- [social-evaluation](../../processes/backend/social-evaluation.md)
- [item-management](../../processes/backend/item-management.md)
- [reporting](../../processes/backend/reporting.md)
- [anonymization](../../processes/backend/anonymization.md)
- [audit-trail](../../processes/backend/audit-trail.md)

## Does-not-hit:
- [team](team.md)
- [route](route.md)
