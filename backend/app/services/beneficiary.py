"""Business logic for beneficiary management."""

from collections.abc import Sequence
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.beneficiary import Beneficiary, Evaluation
from app.models.encounter import Encounter, MaraudePlannedBeneficiary
from app.schemas.beneficiary import BeneficiaryCreate, BeneficiaryUpdate


async def get_beneficiaries(
    db: AsyncSession, skip: int = 0, limit: int = 50
) -> Sequence[Beneficiary]:
    """Fetch a paginated list of beneficiaries."""

    stmt = select(Beneficiary).offset(skip).limit(limit)

    result = await db.execute(stmt)

    return result.scalars().all()


async def get_beneficiary_by_id(
    db: AsyncSession, beneficiary_id: UUID
) -> Beneficiary | None:
    """Fetch a beneficiary by ID."""

    stmt = select(Beneficiary).where(Beneficiary.id == beneficiary_id)

    result = await db.execute(stmt)

    return result.scalar_one_or_none()


async def create_beneficiary(
    db: AsyncSession,
    beneficiary_in: BeneficiaryCreate,
    created_by: UUID | None = None,
) -> Beneficiary:
    """Create a new beneficiary."""

    beneficiary = Beneficiary(
        firstname=beneficiary_in.firstname,
        lastname=beneficiary_in.lastname,
        age_range=beneficiary_in.age_range,
        gender=beneficiary_in.gender,
        usual_location=beneficiary_in.usual_location,
        physical_description=beneficiary_in.physical_description,
        alert_flag=beneficiary_in.alert_flag,
        created_by=created_by,
    )

    db.add(beneficiary)

    await db.commit()
    await db.refresh(beneficiary)

    return beneficiary


async def update_beneficiary(
    db: AsyncSession,
    beneficiary: Beneficiary,
    beneficiary_in: BeneficiaryUpdate,
    updated_by: UUID | None = None,
) -> Beneficiary:
    """Update an existing beneficiary."""

    beneficiary.firstname = beneficiary_in.firstname
    beneficiary.lastname = beneficiary_in.lastname
    beneficiary.age_range = beneficiary_in.age_range
    beneficiary.gender = beneficiary_in.gender
    beneficiary.usual_location = beneficiary_in.usual_location
    beneficiary.physical_description = beneficiary_in.physical_description
    beneficiary.alert_flag = beneficiary_in.alert_flag
    beneficiary.status = beneficiary_in.status
    beneficiary.updated_by = updated_by

    await db.commit()
    await db.refresh(beneficiary)

    return beneficiary


async def has_related_records(db: AsyncSession, beneficiary_id: UUID) -> bool:
    """Check whether a beneficiary has records preventing physical deletion."""

    encounter_result = await db.execute(
        select(Encounter.id).where(Encounter.beneficiary_id == beneficiary_id).limit(1)
    )

    if encounter_result.scalar_one_or_none() is not None:
        return True

    evaluation_result = await db.execute(
        select(Evaluation.id)
        .where(Evaluation.beneficiary_id == beneficiary_id)
        .limit(1)
    )

    if evaluation_result.scalar_one_or_none() is not None:
        return True

    planned_result = await db.execute(
        select(MaraudePlannedBeneficiary.beneficiary_id)
        .where(MaraudePlannedBeneficiary.beneficiary_id == beneficiary_id)
        .limit(1)
    )

    return planned_result.scalar_one_or_none() is not None


async def delete_beneficiary(db: AsyncSession, beneficiary: Beneficiary) -> None:
    """Physically delete a beneficiary."""

    await db.delete(beneficiary)
    await db.commit()
