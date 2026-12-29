import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  registerStudent,
  registerFaculty,
  loginStudent,
  loginFaculty,
  loginAdmin,
  logout,
  getMe,
  updateAvatar,
  requestStudentPasswordReset,
  requestFacultyPasswordReset,
  resetStudentPassword,
  resetFacultyPassword,
} from "../controllers/auth.controller.js";

const router = Router();

router.post("/register/student", asyncHandler(registerStudent));
router.post("/register/faculty", asyncHandler(registerFaculty));
router.post("/login/student", asyncHandler(loginStudent));
router.post("/login/faculty", asyncHandler(loginFaculty));
router.post("/login/admin", asyncHandler(loginAdmin));
router.post("/forgot-password/student", asyncHandler(requestStudentPasswordReset));
router.post("/forgot-password/faculty", asyncHandler(requestFacultyPasswordReset));
router.post("/reset-password/student", asyncHandler(resetStudentPassword));
router.post("/reset-password/faculty", asyncHandler(resetFacultyPassword));
router.post("/logout", asyncHandler(logout));
router.get("/me", requireAuth, asyncHandler(getMe));
router.patch("/avatar", requireAuth, asyncHandler(updateAvatar));

export default router;
