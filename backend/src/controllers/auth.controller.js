import crypto from "crypto";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import BootcampRegistrationCode from "../models/BootcampRegistrationCode.js";
import { setAuthCookie, clearAuthCookie } from "../utils/token.js";
import { sendOtpEmail } from "../config/mailer.js";

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isApproved: user.isApproved,
    avatar:
      user.avatar ??
      (user.role === "faculty"
        ? "balaram"
        : user.role === "admin"
        ? "bhishma"
        : "arjuna"),
    // Student only: the course they're enrolled in, if `user.course`
    // was populated by the caller. Null if not enrolled (or n/a).
    course:
      user.course && user.course.name
        ? { id: user.course._id, name: user.course.name }
        : null,
  };
}

// Keep these in sync with AVATAR_OPTIONS / FACULTY_AVATAR_OPTIONS in
// frontend/src/components/common/AvatarCatalog.jsx
const STUDENT_AVATAR_KEYS = [
  "arjuna",
  "dhruva",
  "hanuman",
  "prahlad",
  "garuda",
];
const FACULTY_AVATAR_KEYS = ["balaram", "drona", "bhishma", "laxman"];

// PATCH /api/auth/avatar  (student or faculty)
// Body: { avatar: "<one of the current role's avatar keys>" }
export async function updateAvatar(req, res) {
  const allowedKeys =
    req.user.role === "student"
      ? STUDENT_AVATAR_KEYS
      : req.user.role === "faculty"
      ? FACULTY_AVATAR_KEYS
      : null;
  if (!allowedKeys) {
    return res
      .status(403)
      .json({ message: "Only students and faculty can set an avatar" });
  }
  const { avatar } = req.body;
  if (!allowedKeys.includes(avatar)) {
    return res.status(400).json({ message: "Not a valid avatar" });
  }
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { avatar },
    { new: true }
  );
  res.json({ user: publicUser(user) });
}

// POST /api/auth/register/student
// Body: { name, email, password, registrationCode }
export async function registerStudent(req, res) {
  const { name, email, password, registrationCode } = req.body;
  if (!name || !email || !password || !registrationCode) {
    return res.status(400).json({
      message: "name, email, password and registrationCode are required",
    });
  }
  if (password.length < 8) {
    return res.status(400).json({ message: "Password must be at least 8 characters" });
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return res.status(409).json({ message: "An account with this email already exists" });
  }

  const code = await BootcampRegistrationCode.findOne({
    code: registrationCode.toUpperCase().trim(),
  }).populate("course", "name");
  if (!code || !code.isUsable()) {
    return res.status(400).json({ message: "Invalid or expired registration code" });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
    role: "student",
    registrationCodeUsed: code._id,
    course: code.course ?? null,
  });
  user.course = code.course ?? null; // keep populated doc for the response below

  code.usesCount += 1;
  await code.save();

  setAuthCookie(res, { id: user._id.toString(), role: user.role });
  res.status(201).json({ user: publicUser(user) });
}

// POST /api/auth/register/faculty
// Body: { name, email, password }
// Account is created with isApproved: false — admin must approve before login works.
export async function registerFaculty(req, res) {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: "name, email and password are required" });
  }
  if (password.length < 8) {
    return res.status(400).json({ message: "Password must be at least 8 characters" });
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return res.status(409).json({ message: "An account with this email already exists" });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
    role: "faculty",
    isApproved: false,
  });

  // No cookie set — faculty cannot log in until approved.
  res.status(201).json({
    message: "Registration submitted. An admin will review your request.",
    user: publicUser(user),
  });
}

function loginAs(role) {
  return async function (req, res) {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase(), role })
      .select("+passwordHash")
      .populate("course", "name");
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (role === "faculty" && !user.isApproved) {
      return res
        .status(403)
        .json({ message: "Your faculty account is still pending admin approval" });
    }

    setAuthCookie(res, { id: user._id.toString(), role: user.role });
    res.json({ user: publicUser(user) });
  };
}

export const loginStudent = loginAs("student");
export const loginFaculty = loginAs("faculty");
export const loginAdmin = loginAs("admin");

const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_OTP_ATTEMPTS = 5;
const GENERIC_REQUEST_MESSAGE =
  "If an account with that email exists, a reset code has been sent.";

// POST /api/auth/forgot-password/:role  (student or faculty)
// Body: { email }
// Always responds with the same generic message, whether or not the
// email matches an account — so this endpoint can't be used to check
// which emails are registered.
function requestPasswordReset(role) {
  return async function (req, res) {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: "email is required" });
    }

    const user = await User.findOne({ email: email.toLowerCase(), role });
    if (user) {
      const otp = crypto.randomInt(100000, 1000000).toString();
      user.resetOtpHash = await bcrypt.hash(otp, 10);
      user.resetOtpExpires = new Date(Date.now() + OTP_TTL_MS);
      user.resetOtpAttempts = 0;
      await user.save();

      try {
        await sendOtpEmail({ to: user.email, name: user.name, otp, purpose: "password reset" });
      } catch (err) {
        console.error("[auth] failed to send password reset email:", err.message);
      }
    }

    res.json({ message: GENERIC_REQUEST_MESSAGE });
  };
}

// POST /api/auth/reset-password/:role  (student or faculty)
// Body: { email, otp, newPassword }
function resetPasswordAs(role) {
  return async function (req, res) {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) {
      return res.status(400).json({ message: "email, otp and newPassword are required" });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters" });
    }

    const user = await User.findOne({ email: email.toLowerCase(), role }).select(
      "+resetOtpHash +resetOtpExpires +resetOtpAttempts"
    );

    const invalid = () => res.status(400).json({ message: "Invalid or expired code" });

    if (!user || !user.resetOtpHash || !user.resetOtpExpires) return invalid();
    if (user.resetOtpExpires.getTime() < Date.now()) return invalid();
    if (user.resetOtpAttempts >= MAX_OTP_ATTEMPTS) {
      return res
        .status(400)
        .json({ message: "Too many incorrect attempts. Please request a new code." });
    }

    const match = await bcrypt.compare(otp, user.resetOtpHash);
    if (!match) {
      user.resetOtpAttempts += 1;
      await user.save();
      return invalid();
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    user.resetOtpHash = null;
    user.resetOtpExpires = null;
    user.resetOtpAttempts = 0;
    await user.save();

    res.json({ message: "Password reset successfully. You can now log in." });
  };
}

export const requestStudentPasswordReset = requestPasswordReset("student");
export const requestFacultyPasswordReset = requestPasswordReset("faculty");
export const resetStudentPassword = resetPasswordAs("student");
export const resetFacultyPassword = resetPasswordAs("faculty");

// POST /api/auth/logout
export async function logout(req, res) {
  clearAuthCookie(res);
  res.json({ message: "Logged out" });
}

// GET /api/auth/me
export async function getMe(req, res) {
  const user = await User.findById(req.user.id).populate("course", "name");
  if (!user) return res.status(401).json({ message: "Not authenticated" });
  res.json({ user: publicUser(user) });
}
