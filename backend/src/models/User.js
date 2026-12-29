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

    // Student only: the course they're enrolled in — set automatically
    // from the registration code's course at signup. A student belongs
    // to exactly one course at a time.
    course: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      default: null,
    },

    // Student/faculty: a personal avatar, chosen from a fixed set of
    // devotee-inspired icons (see frontend AvatarCatalog). Stored as
    // the icon's key, e.g. "arjuna" (students) or "balaram" (faculty).
    avatar: {
      type: String,
      default: function () {
        if (this.role === "faculty") return "balaram";
        if (this.role === "admin") return "bhishma";
        return "arjuna";
      },
    },

    // Forgot-password flow (student/faculty only — see auth.controller.js).
    // A hashed one-time code, its expiry, and a failed-attempt counter so
    // a guessed code can't be brute-forced before it expires.
    resetOtpHash: { type: String, select: false, default: null },
    resetOtpExpires: { type: Date, select: false, default: null },
    resetOtpAttempts: { type: Number, select: false, default: 0 },
  },
  { timestamps: true }
);

userSchema.index({ role: 1, isApproved: 1 });
userSchema.index({ course: 1 });

export default mongoose.model("User", userSchema);
