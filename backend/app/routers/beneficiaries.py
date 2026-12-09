"""API routes for beneficiary management."""

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.enums import Permission
from app.core.security import require_permissions
from app.db.database import get_db
from app.schemas.beneficiary import (
    BeneficiaryCreate,
    BeneficiaryResponse,
    BeneficiaryUpdate,
)
from app.services import beneficiary as beneficiary_service

router = APIRouter(prefix="/beneficiaries", tags=["Beneficiaries"])


@router.post(
    "",
    response_model=BeneficiaryResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_beneficiary(
    beneficiary_in: BeneficiaryCreate,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_permissions([Permission.MANAGE_BENEFICIARIES])),
):
    """Create a new beneficiary."""

    return await beneficiary_service.create_beneficiary(
        db=db,
        beneficiary_in=beneficiary_in,
        created_by=current_user.id,
    )


@router.get("", response_model=list[BeneficiaryResponse])
async def read_beneficiaries(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_permissions([Permission.READ_BENEFICIARIES])),
):
    """Get a paginated list of beneficiaries."""

    return await beneficiary_service.get_beneficiaries(
        db,
        skip=skip,
        limit=limit,
    )


@router.get("/{beneficiary_id}", response_model=BeneficiaryResponse)
async def read_beneficiary(
    beneficiary_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_permissions([Permission.READ_BENEFICIARIES])),
):
    """Get a beneficiary by ID."""

    beneficiary = await beneficiary_service.get_beneficiary_by_id(
        db,
        beneficiary_id,
    )

    if beneficiary is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Bénéficiaire introuvable.",
        )

    return beneficiary


@router.put("/{beneficiary_id}", response_model=BeneficiaryResponse)
async def update_beneficiary(
    beneficiary_id: UUID,
    beneficiary_in: BeneficiaryUpdate,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_permissions([Permission.MANAGE_BENEFICIARIES])),
):
    """Update a beneficiary."""

    beneficiary = await beneficiary_service.get_beneficiary_by_id(
        db,
        beneficiary_id,
    )

    if beneficiary is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Bénéficiaire introuvable.",
        )

    return await beneficiary_service.update_beneficiary(
        db=db,
        beneficiary=beneficiary,
        beneficiary_in=beneficiary_in,
        updated_by=current_user.id,
    )


@router.delete(
    "/{beneficiary_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def delete_beneficiary(
    beneficiary_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(require_permissions([Permission.MANAGE_BENEFICIARIES])),
):
    """Physically delete a beneficiary if no related records exist."""

    beneficiary = await beneficiary_service.get_beneficiary_by_id(
        db,
        beneficiary_id,
    )

    if beneficiary is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Bénéficiaire introuvable.",
        )

    has_related_records = await beneficiary_service.has_related_records(
        db,
        beneficiary_id,
    )

    if has_related_records:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                "Ce bénéficiaire possède des données liées et ne peut pas "
                "être supprimé. Désactivez-le à la place."
            ),
        )

    await beneficiary_service.delete_beneficiary(db, beneficiary)
