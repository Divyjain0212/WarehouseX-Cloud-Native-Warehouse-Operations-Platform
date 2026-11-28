from contextlib import asynccontextmanager
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import desc
from sqlalchemy.exc import SQLAlchemyError

from app.database import Base, engine, get_db
from app.models import Robot, Telemetry
from app.schemas import (
    RobotTelemetryCreate,
    RobotResponse,
    TelemetryResponse
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="Smart Warehouse API",
    description="Robot Fleet Monitoring Platform",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "Smart Warehouse API"
    }


@app.post("/api/robots/telemetry")
def receive_telemetry(
    data: RobotTelemetryCreate,
    db: Session = Depends(get_db)
):

    try:
        robot = db.query(Robot).filter(
            Robot.robot_id == data.robot_id
        ).first()

        if robot:
            robot.battery = data.battery
            robot.status = data.status
            robot.location = data.location

        else:
            robot = Robot(**data.model_dump())
            db.add(robot)

        telemetry = Telemetry(**data.model_dump())
        db.add(telemetry)

        db.commit()

        return {
            "message": "Robot telemetry received successfully",
            "robot_id": data.robot_id
        }

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to save robot telemetry"
        )


@app.get("/api/robots", response_model=list[RobotResponse])
def get_robots(db: Session = Depends(get_db)):

    return db.query(Robot).order_by(Robot.robot_id).all()


@app.get("/api/robots/{robot_id}", response_model=RobotResponse)
def get_robot(robot_id: str, db: Session = Depends(get_db)):

    robot = db.query(Robot).filter(
        Robot.robot_id == robot_id
    ).first()

    if not robot:
        raise HTTPException(
            status_code=404,
            detail="Robot not found"
        )

    return robot


@app.get(
    "/api/robots/{robot_id}/history",
    response_model=list[TelemetryResponse]
)
def get_robot_history(
    robot_id: str,
    db: Session = Depends(get_db)
):

    robot = db.query(Robot).filter(
        Robot.robot_id == robot_id
    ).first()

    if not robot:
        raise HTTPException(
            status_code=404,
            detail="Robot not found"
        )

    return (
        db.query(Telemetry)
        .filter(Telemetry.robot_id == robot_id)
        .order_by(desc(Telemetry.recorded_at))
        .limit(100)
        .all()
    )