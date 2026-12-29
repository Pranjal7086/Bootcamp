import api from "./axios";

export const getAdminStats = () => api.get("/admin/stats").then((res) => res.data);

export const getPendingFaculty = () =>
  api.get("/admin/faculty/pending").then((res) => res.data);

export const approveFaculty = (id) =>
  api.patch(`/admin/faculty/${id}/approve`).then((res) => res.data);

export const rejectFaculty = (id) =>
  api.delete(`/admin/faculty/${id}`).then((res) => res.data);

export const getRegistrationCodes = () =>
  api.get("/admin/registration-codes").then((res) => res.data);

export const createRegistrationCode = (payload) =>
  api.post("/admin/registration-codes", payload).then((res) => res.data);

export const updateRegistrationCode = (id, payload) =>
  api.patch(`/admin/registration-codes/${id}`, payload).then((res) => res.data);

export const getUsers = (role) =>
  api.get("/admin/users", { params: { role } }).then((res) => res.data);

export const deleteUserProfile = (id) =>
  api.delete(`/admin/users/${id}`).then((res) => res.data);
