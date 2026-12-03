import axios, {
  AxiosError,
  AxiosInstance,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import { API_ENDPOINTS } from "@/api/apiEndPoint";
import { tokenStore } from "@/api/tokenStore";

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const baseURL = process.env.NEXT_PUBLIC_API_URL || "";

const axiosClient: AxiosInstance = axios.create({
  baseURL,
  timeout: 30000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = axios
      .post<{ status?: string; data?: { accessToken?: string } }>(
        `${baseURL}${API_ENDPOINTS.AUTH_REFRESH}`,
        undefined,
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      )
      .then((res) => {
        const nextToken = res.data?.data?.accessToken ?? null;
        if (nextToken) {
          tokenStore.notifyTokenRefreshed(nextToken);
          return nextToken;
        }
        tokenStore.notifySessionExpired();
        return null;
      })
      .catch(() => {
        tokenStore.notifySessionExpired();
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

axiosClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const url = config.url ?? "";
    const skipAuth =
      url.includes(API_ENDPOINTS.AUTH_LOGIN) ||
      url.includes(API_ENDPOINTS.AUTH_REFRESH);

    const token = tokenStore.getAccessToken();
    if (!skipAuth && token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response: AxiosResponse) => {
    if (
      response.data &&
      typeof response.data === "object" &&
      "data" in response.data
    ) {
      return response.data.data;
    }
    return response.data;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;
    const url = originalRequest?.url ?? "";

    const isAuthEndpoint =
      url.includes(API_ENDPOINTS.AUTH_LOGIN) ||
      url.includes(API_ENDPOINTS.AUTH_REFRESH) ||
      url.includes(API_ENDPOINTS.AUTH_LOGOUT);

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthEndpoint
    ) {
      originalRequest._retry = true;
      const newToken = await refreshAccessToken();
      if (newToken) {
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return axiosClient(originalRequest);
      }
    }

    const errorData = error.response?.data as { message?: string } | undefined;
    const message =
      errorData?.message ||
      error.message ||
      "Đã xảy ra lỗi mạng hoặc kết nối máy chủ";
    return Promise.reject(new Error(message));
  }
);

export default axiosClient;
