import axiosClient from "@/api/axiosClient";
import { API_ENDPOINTS } from "@/api/apiEndPoint";
import { AuthResponsePayload, UserAccount } from "@/types";

export const authService = {
  async login(email: string, password: string): Promise<AuthResponsePayload> {
    return await axiosClient.post<unknown, AuthResponsePayload>(
      API_ENDPOINTS.AUTH_LOGIN,
      { email, password }
    );
  },

  async refresh(): Promise<AuthResponsePayload> {
    return await axiosClient.post<unknown, AuthResponsePayload>(
      API_ENDPOINTS.AUTH_REFRESH
    );
  },

  async logout(): Promise<void> {
    await axiosClient.post(API_ENDPOINTS.AUTH_LOGOUT);
  },

  async getCurrentUser(): Promise<UserAccount> {
    return await axiosClient.get<unknown, UserAccount>(API_ENDPOINTS.AUTH_ME);
  },
};
