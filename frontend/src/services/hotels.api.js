import { api } from "./api.js";

export const hotelsApi = {
  async list(params) {
    const { data } = await api.get("/hotels", { params });
    return data; // { success, data: items[], meta }
  },
  async getById(id) {
    const { data } = await api.get(`/hotels/${id}`);
    return data.data;
  },
  async remove(id) {
    await api.delete(`/hotels/${id}`);
  },
};
