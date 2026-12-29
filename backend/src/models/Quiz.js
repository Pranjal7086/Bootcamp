import mongoose from "mongoose";

const { Schema } = mongoose;

// One schema covers all three question types; fields not relevant to a
// given type are simply left unused (keeps the quiz builder/grader simple).
const questionSchema = new Schema(
  {
    type: {
      type: String,
      enum: ["mcq", "fill_blank", "matching"],
      required: true,
    },
    questionText: { type: String, required: true, trim: true },

    // mcq only
    options: { type: [String], default: undefined },

    // mcq ("Paris") and fill_blank ("Paris") correct answer
    correctAnswer: { type: String, default: undefined },

    // matching only: pairs the student must connect
    pairs: {
      type: [
        {
          prompt: { type: String, required: true },
          answer: { type: String, required: true },
        },
      ],
      default: undefined,
    },

    points: { type: Number, default: 1 },
  },
  { _id: true }
);

const quizSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    questions: { type: [questionSchema], default: [] },
    published: { type: Boolean, default: false },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },

    // Which course this quiz belongs to. Not required at the schema
    // level (pre-existing quizzes predate courses), but every newly
    // created quiz must have one — enforced in the controller.
    course: { type: Schema.Types.ObjectId, ref: "Course", default: null },
  },
  { timestamps: true }
);

quizSchema.index({ course: 1 });

export default mongoose.model("Quiz", quizSchema);
