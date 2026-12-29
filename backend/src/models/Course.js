import mongoose from "mongoose";

const { Schema } = mongoose;

// A single faculty member's run of the bootcamp. Multiple courses can
// exist at once (different faculty, or the same faculty running more
// than one batch) — each owns its own materials, quizzes and
// announcements, and students belong to exactly one course at a time.
const courseSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    faculty: { type: Schema.Types.ObjectId, ref: "User", required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

courseSchema.index({ faculty: 1 });

export default mongoose.model("Course", courseSchema);
