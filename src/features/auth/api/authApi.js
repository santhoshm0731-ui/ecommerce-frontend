import api from "../../../shared/api/axiosClient";

export async function loginUser(credentials) {
    const response = await api.post(
        "/api/auth/login/",
        credentials
    );

    return response.data;
}

export async function getCurrentUser() {
    const response = await api.get("/api/auth/me/");

    return response.data;
}

export async function refreshAccessToken() {
    const response = await api.post("/api/auth/refresh/");

    return response.data;
}

export async function logoutUser() {
    const response = await api.post("/api/auth/logout/");

    return response.data;
}

export async function registerUser(userData) {
    const response = await api.post(
        "/api/auth/register/",
        userData
    );

    return response.data;
}