import { api } from "./api.js";

export const employeesApi = {
  async list(params) {
    const { data } = await api.get("/employees", { params });
    return data;
  },
  async create(payload) {
    const { data } = await api.post("/employees", payload);
    return data.data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/employees/${id}`, payload);
    return data.data;
  },
  async remove(id) {
    await api.delete(`/employees/${id}`);
  },
};
