"""Main application entry point."""

from fastapi import FastAPI
from fastapi.routing import APIRoute

from app.core.config import settings
from app.routers import beneficiaries, maraudes, teams, users


def custom_generate_unique_id(route: APIRoute) -> str:
    return f"{route.tags[0]}-{route.name}"


app = FastAPI(
    title=settings.PROJECT_NAME,
    description="API Back-end for the Secours Populaire project",
    version="1.0.0",
    swagger_ui_init_oauth={"usePkceWithAuthorizationCodeGrant": True},
    generate_unique_id_function=custom_generate_unique_id,
)

app.include_router(users.router, prefix="/api")
app.include_router(teams.router, prefix="/api")
app.include_router(maraudes.router, prefix="/api")
app.include_router(beneficiaries.router, prefix="/api")


@app.get("/", tags=["Health Check"])
def health_check():
    """Check the health of the application."""
    return {"status": "ok", "message": f"Welcome to {settings.PROJECT_NAME}"}
