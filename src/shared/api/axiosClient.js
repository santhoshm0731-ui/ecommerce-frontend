import axios from "axios";
import {
    getCsrfToken,
    fetchCsrfToken
} from "./csrfManager";


const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    timeout: 60000,
    withCredentials: true
});

api.interceptors.request.use(async (config) => {

    const safeMethods = ["get", "head", "options", "trace"];

    if (!safeMethods.includes(config.method?.toLowerCase())) {

        let csrfToken = getCsrfToken();

        if (!csrfToken) {
            csrfToken = await fetchCsrfToken();
        }

        config.headers["X-CSRFToken"] = csrfToken;
    }

    return config;
});

let refreshPromise = null;

const excludedEndpoints = [
    "/api/auth/login/",
    "/api/auth/register/",
    "/api/auth/refresh/",
    "/api/auth/logout/",
    "/api/auth/csrf/"
];

api.interceptors.response.use(
    (response) => response,

    async (error) => {
        const originalRequest = error.config;

        if (
            !originalRequest ||
            error.response?.status !== 401 ||
            originalRequest._retry ||
            excludedEndpoints.includes(originalRequest.url)
        ) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        try {
            if (!refreshPromise) {
                refreshPromise = api
                    .post("/api/auth/refresh/")
                    .finally(() => {
                        refreshPromise = null;
                    });
            }

            await refreshPromise;

            return api(originalRequest);

        } catch (refreshError) {
            return Promise.reject(refreshError);
        }
    }
);

export default api;