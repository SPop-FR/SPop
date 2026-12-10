# Backend Objects — Context

SQLAlchemy models in `backend/app/models/`. See [_index.md](_index.md) for the generated card list.

## Model Relationships (`live`)

```
User ←→ Team (many-to-many via sp_user_team)
Team ←→ Maraude (one-to-many)
Maraude ←→ Route (many-to-one)
Maraude ←→ User (many-to-many via sp_maraude_participant)
Maraude ←→ Beneficiary (many-to-many via sp_maraude_planned_beneficiary)
Maraude ←→ Encounter (one-to-many)
Encounter ←→ Beneficiary (many-to-one)
Encounter ←→ Item (many-to-many via sp_encounter_item)
Beneficiary ←→ Evaluation (one-to-many)
Evaluation ←→ EvaluationCriterion (many-to-many via sp_evaluation_answer)
```

## Identifier convention (`live`)

Every primary key and foreign key listed above uses SQLAlchemy `Uuid`/Python `UUID`, generated with `uuid4` for application-created records. The migration [a1b2c3d4e5f6_switch_all_ids_to_uuid.py](../../../backend/migrations/versions/a1b2c3d4e5f6_switch_all_ids_to_uuid.py) also rewrites the join-table and association identifiers.

## Navigation

- Generated list: [_index.md](_index.md)
- Related flows: [Backend Processes](../../processes/backend/_index.md)
- Change impact: [Effects Index](../../effects/CONTEXT.md)
