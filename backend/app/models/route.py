"""Route and RouteStep database models."""

from uuid import uuid4

from sqlalchemy import Boolean, Column, ForeignKey, Integer, String, Uuid
from sqlalchemy.orm import relationship

from app.db.database import Base


class Route(Base):
    """Route database model (e.g., Tournée Nord)."""

    __tablename__ = "sp_route"

    id = Column(Uuid, primary_key=True, default=uuid4, index=True)
    name = Column(String, nullable=False)
    is_active = Column(Boolean, nullable=False, default=True)

    # Relation vers les étapes du parcours
    steps = relationship(
        "RouteStep", back_populates="route", cascade="all, delete-orphan"
    )


class RouteStep(Base):
    """Specific stops/steps for a route."""

    __tablename__ = "sp_route_step"

    id = Column(Uuid, primary_key=True, default=uuid4, index=True)
    route_id = Column(
        Uuid, ForeignKey("sp_route.id", ondelete="CASCADE"), nullable=False
    )
    name = Column(String, nullable=False)
    order_index = Column(Integer, nullable=False)
    is_active = Column(Boolean, nullable=False, default=True)

    route = relationship("Route", back_populates="steps")
