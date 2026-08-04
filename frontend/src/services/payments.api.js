import { api } from "./api.js";

export const paymentsApi = {
  async initiate(bookingId, provider) {
    const { data } = await api.post("/payments/initiate", { bookingId, provider });
    return data.data; // { checkoutUrl }
  },
  async listAll(params) {
    const { data } = await api.get("/payments", { params });
    return data; // staff-only
  },
};
