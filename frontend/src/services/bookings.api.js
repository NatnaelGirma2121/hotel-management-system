import { api } from "./api.js";

export const bookingsApi = {
  async create(payload) {
    const { data } = await api.post("/bookings", payload);
    return data.data;
  },
  async getById(id) {
    const { data } = await api.get(`/bookings/${id}`);
    return data.data;
  },
  async listMine(params) {
    const { data } = await api.get("/bookings/mine", { params });
    return data; // { success, data: items[], meta }
  },
  async listAll(params) {
    const { data } = await api.get("/bookings", { params });
    return data; // staff-only
  },
  async cancel(id, reason) {
    const { data } = await api.patch(`/bookings/${id}/cancel`, { reason });
    return data.data;
  },
  async updateStatus(id, status) {
    const { data } = await api.patch(`/bookings/${id}/status`, { status });
    return data.data;
  },
};
