/**
 * Strips answer keys from a quiz before it's sent to a student attempting
 * it. Pure function (no DB) so it's easy to unit test.
 *
 * @param {object} quizObj - a plain object (quiz.toObject()), NOT a mongoose doc
 * @param {(arr: any[]) => any[]} shuffleFn - injectable for deterministic tests
 */
export function sanitizeQuizForStudent(quizObj, shuffleFn = defaultShuffle) {
  return {
    ...quizObj,
    questions: quizObj.questions.map((q) => {
      // eslint-disable-next-line no-unused-vars
      const { correctAnswer, pairs, ...rest } = q;
      if (!pairs) return rest;
      return {
        ...rest,
        pairs: pairs.map((p) => ({ prompt: p.prompt })),
        options: shuffleFn(pairs.map((p) => p.answer)),
      };
    }),
  };
}

function defaultShuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
