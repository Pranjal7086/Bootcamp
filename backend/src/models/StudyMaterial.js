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
  },
  { timestamps: true }
);

studyMaterialSchema.index({ category: 1 });

export default mongoose.model("StudyMaterial", studyMaterialSchema);
