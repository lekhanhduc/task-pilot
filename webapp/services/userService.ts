import axiosClient from "@/api/axiosClient";
import { API_ENDPOINTS } from "@/api/apiEndPoint";
import { UserAccount, UserTokenUsage } from "@/types";

export const userService = {
  async getAllUsers(): Promise<UserAccount[]> {
    return await axiosClient.get<unknown, UserAccount[]>(API_ENDPOINTS.USERS);
  },

  async getMyTokenUsage(): Promise<UserTokenUsage> {
    return await axiosClient.get<unknown, UserTokenUsage>(
      API_ENDPOINTS.USER_MY_TOKEN_USAGE
    );
  },
};
