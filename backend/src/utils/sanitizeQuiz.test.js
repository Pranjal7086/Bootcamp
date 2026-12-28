import { test } from "node:test";
import assert from "node:assert/strict";
import { sanitizeQuizForStudent } from "./sanitizeQuiz.js";

const identityShuffle = (arr) => arr; // deterministic for assertions

const quiz = {
  _id: "quiz1",
  title: "Sample",
  questions: [
    { _id: "q1", type: "mcq", questionText: "2+2?", options: ["3", "4"], correctAnswer: "4" },
    { _id: "q2", type: "fill_blank", questionText: "Capital of France", correctAnswer: "Paris" },
    {
      _id: "q3",
      type: "matching",
      questionText: "Match",
      pairs: [
        { prompt: "H2O", answer: "Water" },
        { prompt: "NaCl", answer: "Salt" },
      ],
    },
  ],
};

test("strips correctAnswer from mcq and fill_blank questions", () => {
  const sanitized = sanitizeQuizForStudent(quiz, identityShuffle);
  assert.equal(sanitized.questions[0].correctAnswer, undefined);
  assert.equal(sanitized.questions[1].correctAnswer, undefined);
});

test("strips pair answers but keeps prompts, in order", () => {
  const sanitized = sanitizeQuizForStudent(quiz, identityShuffle);
  const matching = sanitized.questions[2];
  assert.deepEqual(matching.pairs, [{ prompt: "H2O" }, { prompt: "NaCl" }]);
});

test("exposes a shuffled answer pool for matching questions, same elements", () => {
  const sanitized = sanitizeQuizForStudent(quiz, identityShuffle);
  const matching = sanitized.questions[2];
  assert.deepEqual([...matching.options].sort(), ["Salt", "Water"]);
});

test("non-matching questions are untouched apart from answer stripping", () => {
  const sanitized = sanitizeQuizForStudent(quiz, identityShuffle);
  assert.equal(sanitized.questions[0].questionText, "2+2?");
  assert.deepEqual(sanitized.questions[0].options, ["3", "4"]);
});

test("original quiz object is not mutated", () => {
  sanitizeQuizForStudent(quiz, identityShuffle);
  assert.equal(quiz.questions[0].correctAnswer, "4");
  assert.equal(quiz.questions[2].pairs[0].answer, "Water");
});
