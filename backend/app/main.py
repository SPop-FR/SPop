"""Main application entry point."""

from fastapi import FastAPI

from app.core.config import settings
from app.routers import auth, beneficiaries, maraudes, teams, users

# Initialisation de l'application FastAPI
app = FastAPI(
    title=settings.PROJECT_NAME,
    description="API Back-end for the Secours Populaire project",
    version="1.0.0",
)

app.include_router(auth.router, prefix="/api")
app.include_router(users.router, prefix="/api")
app.include_router(teams.router, prefix="/api")
app.include_router(maraudes.router, prefix="/api")
app.include_router(beneficiaries.router, prefix="/api")


@app.get("/", tags=["Health Check"])
def health_check():
    """Check the health of the application."""
    return {"status": "ok", "message": f"Welcome to {settings.PROJECT_NAME}"}
