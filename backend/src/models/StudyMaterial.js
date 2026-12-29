import mongoose from "mongoose";

const { Schema } = mongoose;

const studyMaterialSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    type: {
      type: String,
      enum: ["pdf", "doc", "ppt", "image", "link"],
      required: true,
    },
    // Cloud storage URL for pdf/doc/image, or the raw URL for type "link".
    fileUrl: { type: String, required: true },
    category: { type: String, trim: true, default: "General" },
    uploadedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },

    // Which course this material belongs to. Not required at the
    // schema level (pre-existing materials predate courses), but every
    // newly uploaded material must have one — enforced in the controller.
    course: { type: Schema.Types.ObjectId, ref: "Course", default: null },
  },
  { timestamps: true }
);

studyMaterialSchema.index({ category: 1 });
studyMaterialSchema.index({ course: 1 });

export default mongoose.model("StudyMaterial", studyMaterialSchema);
