import { api } from "./api.js";

export const roomsApi = {
  async list(params) {
    const { data } = await api.get("/rooms", { params });
    return data; // { success, data: items[], meta }
  },
  async getById(id) {
    const { data } = await api.get(`/rooms/${id}`);
    return data.data;
  },
  async updateStatus(id, status) {
    const { data } = await api.put(`/rooms/${id}`, { status });
    return data.data;
  },
  async remove(id) {
    await api.delete(`/rooms/${id}`);
  },
};
