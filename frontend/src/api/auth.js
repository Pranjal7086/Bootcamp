import api from "./axios";

// Phase 1 note: these call real endpoints that don't exist on the backend
// yet (that's Phase 2/3). The shapes here are the contract the frontend
// and backend agree to.

export const registerStudent = (payload) =>
  api.post("/auth/register/student", payload).then((res) => res.data);

export const registerFaculty = (payload) =>
  api.post("/auth/register/faculty", payload).then((res) => res.data);

export const loginStudent = (payload) =>
  api.post("/auth/login/student", payload).then((res) => res.data);

export const loginFaculty = (payload) =>
  api.post("/auth/login/faculty", payload).then((res) => res.data);

export const loginAdmin = (payload) =>
  api.post("/auth/login/admin", payload).then((res) => res.data);

export const logout = () => api.post("/auth/logout").then((res) => res.data);

export const getCurrentUser = () => api.get("/auth/me").then((res) => res.data);

export const updateAvatar = (avatar) =>
  api.patch("/auth/avatar", { avatar }).then((res) => res.data);

export const requestPasswordReset = (role, email) =>
  api.post(`/auth/forgot-password/${role}`, { email }).then((res) => res.data);

export const resetPassword = (role, payload) =>
  api.post(`/auth/reset-password/${role}`, payload).then((res) => res.data);
