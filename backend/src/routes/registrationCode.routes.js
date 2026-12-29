import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { requireRole } from "../middleware/roleCheck.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  listRegistrationCodes,
  createRegistrationCode,
  updateRegistrationCode,
} from "../controllers/registrationCode.controller.js";

const router = Router();

router.use(requireAuth, requireRole("admin", "faculty"));

router.get("/", asyncHandler(listRegistrationCodes));
router.post("/", asyncHandler(createRegistrationCode));
router.patch("/:id", asyncHandler(updateRegistrationCode));

export default router;
