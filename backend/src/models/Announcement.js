import mongoose from "mongoose";

const { Schema } = mongoose;

const announcementSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true, trim: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },

    // Which course this announcement belongs to. Faculty announcements
    // are scoped to one of their own courses (enforced in the
    // controller); admin announcements leave this null, meaning
    // bootcamp-wide — visible to every course's students.
    course: { type: Schema.Types.ObjectId, ref: "Course", default: null },
  },
  { timestamps: true }
);

announcementSchema.index({ course: 1 });

export default mongoose.model("Announcement", announcementSchema);
