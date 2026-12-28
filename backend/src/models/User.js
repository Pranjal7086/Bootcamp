import mongoose from "mongoose";

const { Schema } = mongoose;

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ["student", "faculty", "admin"],
      required: true,
    },

    // Faculty only: self-registers, then waits for admin approval.
    // Students and the admin are approved implicitly.
    isApproved: {
      type: Boolean,
      default: function () {
        return this.role !== "faculty";
      },
    },

    // Student only: which registration code they used to sign up.
    registrationCodeUsed: {
      type: Schema.Types.ObjectId,
      ref: "BootcampRegistrationCode",
      default: null,
    },
  },
  { timestamps: true }
);

userSchema.index({ role: 1, isApproved: 1 });

export default mongoose.model("User", userSchema);
