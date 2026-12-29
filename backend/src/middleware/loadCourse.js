import User from "../models/User.js";

// For routes shared across roles: fetches the logged-in student's
// enrolled course id and attaches it as req.user.course (a string, or
// null if they aren't enrolled in one yet). No-op for faculty/admin —
// faculty scope by the courses they own instead (looked up per-request
// where needed, since a faculty member can run more than one).
export async function attachStudentCourse(req, res, next) {
  if (!req.user || req.user.role !== "student") return next();
  const user = await User.findById(req.user.id).select("course");
  req.user.course = user?.course ? user.course.toString() : null;
  next();
}
