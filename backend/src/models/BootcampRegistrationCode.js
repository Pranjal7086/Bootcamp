import mongoose from "mongoose";

const { Schema } = mongoose;

const bootcampRegistrationCodeSchema = new Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    isActive: { type: Boolean, default: true },
    // null/undefined = unlimited uses
    maxUses: { type: Number, default: null },
    usesCount: { type: Number, default: 0 },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

bootcampRegistrationCodeSchema.methods.isUsable = function () {
  if (!this.isActive) return false;
  if (this.maxUses == null) return true;
  return this.usesCount < this.maxUses;
};

export default mongoose.model(
  "BootcampRegistrationCode",
  bootcampRegistrationCodeSchema
);
