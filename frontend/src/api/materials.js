import api from "./axios";

export const getMaterials = (category) =>
  api
    .get("/materials", { params: category ? { category } : {} })
    .then((res) => res.data);

// `payload` is a FormData instance built by the caller:
// title, description, category, type, and either `file` or `externalLink`.
export const uploadMaterial = (formData) =>
  api
    .post("/materials", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((res) => res.data);

export const deleteMaterial = (id) =>
  api.delete(`/materials/${id}`).then((res) => res.data);
