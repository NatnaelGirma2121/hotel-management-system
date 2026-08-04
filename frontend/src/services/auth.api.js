import { api, setAccessToken } from "./api.js";

export const authApi = {
  async register(payload) {
    const { data } = await api.post("/auth/register", payload);
    return data.data;
  },
  async login(payload) {
    const { data } = await api.post("/auth/login", payload);
    setAccessToken(data.data.accessToken);
    return data.data.user;
  },
  async logout() {
    await api.post("/auth/logout");
    setAccessToken(null);
  },
  async me() {
    const { data } = await api.get("/auth/me");
    return data.data;
  },
  async forgotPassword(email) {
    const { data } = await api.post("/auth/forgot-password", { email });
    return data.data;
  },
  async resetPassword(payload) {
    const { data } = await api.post("/auth/reset-password", payload);
    return data.data;
  },
  async verifyEmail(token) {
    const { data } = await api.post("/auth/verify-email", { token });
    return data.data;
  },
};
