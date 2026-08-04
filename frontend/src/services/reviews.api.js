import { api } from "./api.js";

export const reviewsApi = {
  async listForModeration(params) {
    const { data } = await api.get("/reviews", { params });
    return data;
  },
  async moderate(id, status) {
    const { data } = await api.patch(`/reviews/${id}/moderate`, { status });
    return data.data;
  },
  async remove(id) {
    await api.delete(`/reviews/${id}`);
  },
};
