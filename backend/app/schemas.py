from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class RobotTelemetryCreate(BaseModel):

    robot_id: str = Field(min_length=1, max_length=50)

    battery: float = Field(ge=0, le=100)

    status: str = Field(
        pattern="^(active|idle|charging|offline|maintenance)$"
    )

    location: str = Field(min_length=1, max_length=100)


class RobotResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    robot_id: str
    battery: float
    status: str
    location: str
    last_seen: datetime


class TelemetryResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    id: int
    robot_id: str
    battery: float
    status: str
    location: str
    recorded_at: datetime