const API_URL = "http://127.0.0.1:8009";

export async function getRobots() {
    const response = await fetch(
        `${API_URL}/api/robots`
    );

    if (!response.ok) {
        throw new Error("Unable to fetch robots");
    }

    return response.json();
}