import axios from "axios";
import { API_ENDPOINT } from "../key";

const normalizedBaseUrl = API_ENDPOINT
    ? API_ENDPOINT.endsWith("/") ? API_ENDPOINT : `${API_ENDPOINT}/`
    : "/";

const SKIP_REFRESH_PATHS = [
    "refresh-token",
    "user/login/",
    "user/signup/",
    "user/logout/",
];

const axiosAPI = axios.create({
    baseURL: `${normalizedBaseUrl}api/v1/`,
    withCredentials: true,
    headers: { "Content-Type": "application/json" },
});

axiosAPI.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest?._retry) {
            if (SKIP_REFRESH_PATHS.some((path) => originalRequest.url?.includes(path))) {
                throw error;
            }

            originalRequest._retry = true;

            await axios.post(`${normalizedBaseUrl}api/v1/user/refresh-token/`, null, { withCredentials: true });
            return axiosAPI(originalRequest);
        }

        throw error;
    }
);

export default axiosAPI;