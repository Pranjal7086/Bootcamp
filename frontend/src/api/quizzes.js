import api from "./axios";

export const getQuizzes = () => api.get("/quizzes").then((res) => res.data);

export const getQuiz = (id) => api.get(`/quizzes/${id}`).then((res) => res.data);

export const createQuiz = (payload) =>
  api.post("/quizzes", payload).then((res) => res.data);

export const updateQuiz = (id, payload) =>
  api.patch(`/quizzes/${id}`, payload).then((res) => res.data);

export const deleteQuiz = (id) =>
  api.delete(`/quizzes/${id}`).then((res) => res.data);

export const submitQuiz = (id, answers) =>
  api.post(`/quizzes/${id}/submit`, { answers }).then((res) => res.data);
