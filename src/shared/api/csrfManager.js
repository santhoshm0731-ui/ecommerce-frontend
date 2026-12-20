import axios from "axios";

const csrfApi = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    withCredentials: true,
    timeout: 60000
});

let csrfToken = null;

export async function fetchCsrfToken() {
    const response = await csrfApi.get("/api/auth/csrf/");

    csrfToken = response.data.csrfToken;

    return csrfToken;
}

export function getCsrfToken() {
    return csrfToken;
}

export function clearCsrfToken() {
    csrfToken = null;
}