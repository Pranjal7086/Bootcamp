import api from "./axios";

// Shared between admin and faculty — the backend scopes results to
// the caller's own courses when they're faculty.
export const getRegistrationCodes = (params) =>
  api.get("/registration-codes", { params }).then((res) => res.data);

export const createRegistrationCode = (payload) =>
  api.post("/registration-codes", payload).then((res) => res.data);

export const updateRegistrationCode = (id, payload) =>
  api.patch(`/registration-codes/${id}`, payload).then((res) => res.data);
