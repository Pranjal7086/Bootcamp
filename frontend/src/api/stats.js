import api from "./axios";

export const getFacultyStats = () => api.get("/faculty/stats").then((res) => res.data);

export const getStudentStats = () => api.get("/student/stats").then((res) => res.data);
