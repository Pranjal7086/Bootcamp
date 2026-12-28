// Minimal test runner using Node's built-in assert + test runner
// (node --test). No live DB needed — gradeQuiz is a pure function.
import { test } from "node:test";
import assert from "node:assert/strict";
import { gradeQuiz } from "./gradeQuiz.js";

const mcq = {
  _id: "q1",
  type: "mcq",
  points: 1,
  correctAnswer: "Paris",
};

const fillBlank = {
  _id: "q2",
  type: "fill_blank",
  points: 2,
  correctAnswer: "Photosynthesis",
};

const matching = {
  _id: "q3",
  type: "matching",
  points: 3,
  pairs: [
    { prompt: "H2O", answer: "Water" },
    { prompt: "NaCl", answer: "Salt" },
  ],
};

test("mcq: correct, case-insensitive", () => {
  const { score, totalPoints } = gradeQuiz([mcq], [
    { questionId: "q1", response: "paris" },
  ]);
  assert.equal(score, 1);
  assert.equal(totalPoints, 1);
});

test("mcq: incorrect", () => {
  const { score } = gradeQuiz([mcq], [{ questionId: "q1", response: "London" }]);
  assert.equal(score, 0);
});

test("fill_blank: trims whitespace", () => {
  const { score } = gradeQuiz([fillBlank], [
    { questionId: "q2", response: "  photosynthesis  " },
  ]);
  assert.equal(score, 2);
});

test("matching: all pairs correct, any order", () => {
  const { score } = gradeQuiz([matching], [
    {
      questionId: "q3",
      response: [
        { prompt: "NaCl", answer: "salt" },
        { prompt: "H2O", answer: "Water" },
      ],
    },
  ]);
  assert.equal(score, 3);
});

test("matching: one pair wrong fails the whole question", () => {
  const { score } = gradeQuiz([matching], [
    {
      questionId: "q3",
      response: [
        { prompt: "H2O", answer: "Water" },
        { prompt: "NaCl", answer: "Sugar" },
      ],
    },
  ]);
  assert.equal(score, 0);
});

test("unanswered question scores zero but still counts toward total", () => {
  const { score, totalPoints } = gradeQuiz([mcq, fillBlank], []);
  assert.equal(score, 0);
  assert.equal(totalPoints, 3);
});

test("mixed quiz: partial credit", () => {
  const { score, totalPoints } = gradeQuiz([mcq, fillBlank, matching], [
    { questionId: "q1", response: "Paris" },
    { questionId: "q2", response: "wrong answer" },
    {
      questionId: "q3",
      response: [
        { prompt: "H2O", answer: "Water" },
        { prompt: "NaCl", answer: "Salt" },
      ],
    },
  ]);
  assert.equal(score, 4); // 1 (mcq) + 0 (fill_blank) + 3 (matching)
  assert.equal(totalPoints, 6);
});
