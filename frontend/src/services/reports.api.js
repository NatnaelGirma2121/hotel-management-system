import { api } from "./api.js";

export const reportsApi = {
  async overview() {
    const { data } = await api.get("/reports/overview");
    return data.data;
  },
};
