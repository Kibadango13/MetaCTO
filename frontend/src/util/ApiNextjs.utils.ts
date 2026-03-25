import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { getCookie, setCookie, deleteCookie } from "cookies-next";
import { v4 as uuidv4 } from "uuid";

import { API_BASE_URL, COOKIE_ACCESS_TOKEN, COOKIE_REFRESH_TOKEN } from "./constants";
import { decrypt, encrypt } from "./crypto";
import { ApiErrorResponse } from "@/types/BaseResponse";

const apiNextJs = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor: inject Bearer token + trace ID
apiNextJs.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Add trace ID to every request
    config.headers["X-Trace-ID"] = uuidv4();

    // Inject JWT token
    const encryptedToken = getCookie(COOKIE_ACCESS_TOKEN);
    if (encryptedToken && typeof encryptedToken === "string") {
      try {
        const token = decrypt(encryptedToken);
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      } catch {
        // Token decryption failed
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle 401 refresh + standard error parsing
apiNextJs.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorResponse>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    // 401 — attempt token refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      const encryptedRefresh = getCookie(COOKIE_REFRESH_TOKEN);
      if (encryptedRefresh && typeof encryptedRefresh === "string") {
        try {
          const refreshToken = decrypt(encryptedRefresh);
          const response = await axios.post(`${API_BASE_URL}/api/auth/refresh`, {
            refresh_token: refreshToken,
          });

          const { access_token, refresh_token } = response.data;
          setCookie(COOKIE_ACCESS_TOKEN, encrypt(access_token), { maxAge: 30 * 60 });
          setCookie(COOKIE_REFRESH_TOKEN, encrypt(refresh_token), {
            maxAge: 7 * 24 * 60 * 60,
          });

          originalRequest.headers.Authorization = `Bearer ${access_token}`;
          return apiNextJs(originalRequest);
        } catch {
          deleteCookie(COOKIE_ACCESS_TOKEN);
          deleteCookie(COOKIE_REFRESH_TOKEN);
          if (typeof window !== "undefined") {
            window.location.href = "/auth/login";
          }
        }
      }
    }

    // Don't toast 401s (handled by redirect)
    // Error is passed through — each hook handles its own toast with the standard format

    return Promise.reject(error);
  }
);

export default apiNextJs;
