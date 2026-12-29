import BootcampRegistrationCode from "../models/BootcampRegistrationCode.js";
import Course from "../models/Course.js";

// GET /api/registration-codes
// Admin sees every code (optionally ?course= to filter); faculty only
// ever see codes for courses they own.
export async function listRegistrationCodes(req, res) {
  const filter = {};

  if (req.user.role === "faculty") {
    const ownCourseIds = await Course.find({ faculty: req.user.id }).distinct("_id");
    filter.course = { $in: ownCourseIds };
  } else if (req.query.course) {
    filter.course = req.query.course;
  }

  const codes = await BootcampRegistrationCode.find(filter)
    .sort({ createdAt: -1 })
    .populate("course", "name");
  res.json({ codes });
}

// POST /api/registration-codes
// Body: { code, maxUses?, course }
// Faculty may only create codes for a course they own; admin can
// target any course.
export async function createRegistrationCode(req, res) {
  const { code, maxUses, course: courseId } = req.body;
  if (!code) return res.status(400).json({ message: "code is required" });
  if (!courseId) return res.status(400).json({ message: "course is required" });

  const course = await Course.findById(courseId);
  if (!course) return res.status(404).json({ message: "Course not found" });
  if (req.user.role === "faculty" && course.faculty.toString() !== req.user.id) {
    return res.status(403).json({ message: "Forbidden" });
  }

  const created = await BootcampRegistrationCode.create({
    code,
    maxUses: maxUses ?? null,
    course: course._id,
    createdBy: req.user.id,
  });
  res.status(201).json({ code: created });
}

// PATCH /api/registration-codes/:id  (toggle isActive)
export async function updateRegistrationCode(req, res) {
  const code = await BootcampRegistrationCode.findById(req.params.id).populate(
    "course",
    "faculty"
  );
  if (!code) return res.status(404).json({ message: "Code not found" });
  if (
    req.user.role === "faculty" &&
    (!code.course || code.course.faculty.toString() !== req.user.id)
  ) {
    return res.status(403).json({ message: "Forbidden" });
  }

  const { isActive } = req.body;
  if (isActive !== undefined) code.isActive = isActive;
  await code.save();
  res.json({ code });
}
