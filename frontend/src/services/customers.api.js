import { api } from "./api.js";

export const customersApi = {
  async list(params) {
    const { data } = await api.get("/users/customers", { params });
    return data;
  },
};
