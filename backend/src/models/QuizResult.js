import mongoose from "mongoose";

const { Schema } = mongoose;

const quizResultSchema = new Schema(
  {
    quiz: { type: Schema.Types.ObjectId, ref: "Quiz", required: true },
    student: { type: Schema.Types.ObjectId, ref: "User", required: true },
    // Raw answers as submitted, keyed by question id — kept for review/audit.
    answers: [
      {
        question: { type: Schema.Types.ObjectId, required: true },
        response: { type: Schema.Types.Mixed },
        isCorrect: { type: Boolean },
      },
    ],
    score: { type: Number, required: true },
    totalPoints: { type: Number, required: true },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// A student can see every attempt; one query per quiz per student is common.
quizResultSchema.index({ quiz: 1, student: 1 });

export default mongoose.model("QuizResult", quizResultSchema);
