/**
 * Pure grading function — no DB access, so it's easy to unit test.
 *
 * @param {Array} questions - quiz.questions (mongoose subdocs or plain objects)
 * @param {Array} submittedAnswers - [{ questionId, response }]
 * @returns {{ answers: Array, score: number, totalPoints: number }}
 */
export function gradeQuiz(questions, submittedAnswers) {
  const byId = new Map(
    (submittedAnswers || []).map((a) => [String(a.questionId), a.response])
  );

  let score = 0;
  let totalPoints = 0;

  const answers = questions.map((q) => {
    const points = q.points || 1;
    totalPoints += points;
    const response = byId.get(String(q._id));
    const isCorrect = isAnswerCorrect(q, response);
    if (isCorrect) score += points;
    return { question: q._id, response, isCorrect };
  });

  return { answers, score, totalPoints };
}

function isAnswerCorrect(question, response) {
  if (question.type === "mcq" || question.type === "fill_blank") {
    return (
      typeof response === "string" &&
      response.trim().toLowerCase() ===
        (question.correctAnswer || "").trim().toLowerCase()
    );
  }

  if (question.type === "matching") {
    if (!Array.isArray(response) || response.length !== question.pairs.length) {
      return false;
    }
    return question.pairs.every((pair) =>
      response.some(
        (r) =>
          r.prompt === pair.prompt &&
          String(r.answer).trim().toLowerCase() ===
            pair.answer.trim().toLowerCase()
      )
    );
  }

  return false;
}
