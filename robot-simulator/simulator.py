
import random
import time
import requests

API_URL = "http://127.0.0.1:8009/api/robots/telemetry"

ZONES = [
    "ZONE-A",
    "ZONE-B",
    "ZONE-C",
    "ZONE-D",
    "CHARGING-STATION"
]

robots = []

# Initialize 20 robots
for i in range(1, 21):
    robots.append({
        "robot_id": f"ROBOT-{i:03d}",
        "battery": random.randint(40, 100),
        "status": random.choice(
            ["active", "idle", "charging"]
        ),
        "location": random.choice(ZONES)
    })


def update_robot(robot):

    # Simulate battery consumption or charging
    if robot["status"] == "active":
        robot["battery"] = max(
            0, robot["battery"] - random.uniform(0.1, 2)
        )

    elif robot["status"] == "charging":
        robot["battery"] = min(
            100, robot["battery"] + random.uniform(1, 4)
        )

    # Simulate robot behavior
    if robot["battery"] <= 15:
        robot["status"] = "charging"
        robot["location"] = "CHARGING-STATION"

    elif robot["battery"] >= 100 and robot["status"] == "charging":
        robot["status"] = "idle"
        robot["location"] = random.choice(ZONES[:4])

    elif random.random() < 0.15:
        robot["status"] = random.choice(
            ["active", "idle", "offline", "maintenance"]
        )

    if robot["status"] == "active":
        robot["location"] = random.choice(ZONES[:4])

    return {
        "robot_id": robot["robot_id"],
        "battery": round(robot["battery"], 2),
        "status": robot["status"],
        "location": robot["location"]
    }


def run_simulator():

    print("Starting Smart Warehouse Robot Simulator")
    print("Simulating 20 robots...\n")

    while True:

        for robot in robots:

            telemetry = update_robot(robot)

            try:
                response = requests.post(
                    API_URL,
                    json=telemetry,
                    timeout=5
                )

                response.raise_for_status()

                print(
                    f"{telemetry['robot_id']} | "
                    f"Battery: {telemetry['battery']}% | "
                    f"Status: {telemetry['status']} | "
                    f"Location: {telemetry['location']}"
                )

            except requests.RequestException as error:
                print(
                    f"Failed to update {robot['robot_id']}: {error}"
                )

        print("\nWaiting 3 seconds...\n")
        time.sleep(3)


if __name__ == "__main__":
    run_simulator()
