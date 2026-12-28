import api from "./axios";

export const getResults = (quizId) =>
  api
    .get("/results", { params: quizId ? { quizId } : {} })
    .then((res) => res.data);
