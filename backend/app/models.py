from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    DateTime,
    ForeignKey,
    func
)
from sqlalchemy.orm import relationship

from app.database import Base


class Robot(Base):

    __tablename__ = "robots"

    id = Column(Integer, primary_key=True, index=True)

    robot_id = Column(
        String(50),
        unique=True,
        nullable=False,
        index=True
    )

    battery = Column(Float, nullable=False)

    status = Column(String(30), nullable=False)

    location = Column(String(100), nullable=False)

    last_seen = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )

    telemetry = relationship(
        "Telemetry",
        back_populates="robot"
    )


class Telemetry(Base):

    __tablename__ = "telemetry"

    id = Column(Integer, primary_key=True, index=True)

    robot_id = Column(
        String(50),
        ForeignKey("robots.robot_id"),
        nullable=False,
        index=True
    )

    battery = Column(Float, nullable=False)

    status = Column(String(30), nullable=False)

    location = Column(String(100), nullable=False)

    recorded_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        index=True
    )

    robot = relationship(
        "Robot",
        back_populates="telemetry"
    )