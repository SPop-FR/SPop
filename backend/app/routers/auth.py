"""Authentication router for login and token generation."""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import create_access_token, verify_password
from app.db.database import get_db
from app.schemas.token import Token
from app.services.user import get_user_by_email

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/login", response_model=Token)
async def login(
    form_data: Annotated[OAuth2PasswordRequestForm, Depends()],
    db: Annotated[AsyncSession, Depends(get_db)],
):
    """
    Authenticate a user and return a JWT token.
    Note: OAuth2 requires 'username' in the form, which we map to the user's email.
    """
    # Search for the user in the database by email (username)
    user = await get_user_by_email(db, email=form_data.username)

    # Check if the user exists and if the password is correct
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email or password incorrect",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Check if user is active
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="The user account has been disabled",
        )

    # The password is correct, we generate the token with the user's ID
    access_token = create_access_token(subject=user.id)

    # We return the token in the expected format
    return Token(access_token=access_token, token_type="bearer")
