import api from "./axios";

export const getMyCourses = () =>
  api.get("/courses/mine").then((res) => res.data);

export const createCourse = (payload) =>
  api.post("/courses", payload).then((res) => res.data);

export const updateCourse = (id, payload) =>
  api.patch(`/courses/${id}`, payload).then((res) => res.data);

export const getCourseStudents = (id) =>
  api.get(`/courses/${id}/students`).then((res) => res.data);

export const getAllCourses = () =>
  api.get("/courses").then((res) => res.data);
