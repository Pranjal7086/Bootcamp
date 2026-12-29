import User from "../models/User.js";
import BootcampRegistrationCode from "../models/BootcampRegistrationCode.js";
import QuizResult from "../models/QuizResult.js";

// GET /api/admin/faculty/pending
export async function listPendingFaculty(req, res) {
  const faculty = await User.find({ role: "faculty", isApproved: false }).select(
    "name email createdAt"
  );
  res.json({ faculty });
}

// PATCH /api/admin/faculty/:id/approve
export async function approveFaculty(req, res) {
  const faculty = await User.findOneAndUpdate(
    { _id: req.params.id, role: "faculty" },
    { isApproved: true },
    { new: true }
  ).select("name email isApproved");
  if (!faculty) return res.status(404).json({ message: "Faculty not found" });
  res.json({ faculty });
}

// DELETE /api/admin/faculty/:id  (reject — removes the pending request)
export async function rejectFaculty(req, res) {
  const faculty = await User.findOneAndDelete({
    _id: req.params.id,
    role: "faculty",
    isApproved: false,
  });
  if (!faculty) return res.status(404).json({ message: "Pending faculty not found" });
  res.json({ message: "Faculty request rejected" });
}

// GET /api/admin/registration-codes
export async function listRegistrationCodes(req, res) {
  const codes = await BootcampRegistrationCode.find().sort({ createdAt: -1 });
  res.json({ codes });
}

// POST /api/admin/registration-codes
// Body: { code, maxUses? }
export async function createRegistrationCode(req, res) {
  const { code, maxUses } = req.body;
  if (!code) return res.status(400).json({ message: "code is required" });

  const created = await BootcampRegistrationCode.create({
    code,
    maxUses: maxUses ?? null,
    createdBy: req.user.id,
  });
  res.status(201).json({ code: created });
}

// PATCH /api/admin/registration-codes/:id  (toggle isActive)
export async function updateRegistrationCode(req, res) {
  const { isActive } = req.body;
  const code = await BootcampRegistrationCode.findByIdAndUpdate(
    req.params.id,
    { ...(isActive !== undefined && { isActive }) },
    { new: true }
  );
  if (!code) return res.status(404).json({ message: "Code not found" });
  res.json({ code });
}

// GET /api/admin/users?role=student|faculty
// Lists students (all) or faculty (approved only — pending ones have
// their own dedicated approve/reject flow above).
export async function listUsers(req, res) {
  const { role } = req.query;
  if (!["student", "faculty"].includes(role)) {
    return res.status(400).json({ message: "role must be student or faculty" });
  }

  const filter = role === "faculty" ? { role, isApproved: true } : { role };
  const users = await User.find(filter)
    .select("name email role isApproved createdAt avatar")
    .sort({ createdAt: -1 });

  res.json({ users });
}

// DELETE /api/admin/users/:id
// Removes a student or faculty profile. Admin accounts can never be
// deleted through this endpoint. Deleting a student also clears their
// quiz results so they don't linger as orphaned entries in faculty
// result views; a faculty member's own uploaded materials/quizzes/
// announcements are left as-is (they're bootcamp content, not tied to
// the account existing).
export async function deleteUser(req, res) {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });
  if (user.role === "admin") {
    return res.status(403).json({ message: "The admin account can't be deleted" });
  }

  if (user.role === "student") {
    await QuizResult.deleteMany({ student: user._id });
  }

  await user.deleteOne();
  res.json({ message: `${user.role === "faculty" ? "Faculty" : "Student"} profile deleted` });
}

// GET /api/admin/stats
export async function adminStats(req, res) {
  const [studentCount, pendingFacultyCount, activeCodeCount] = await Promise.all([
    User.countDocuments({ role: "student" }),
    User.countDocuments({ role: "faculty", isApproved: false }),
    BootcampRegistrationCode.countDocuments({ isActive: true }),
  ]);
  res.json({
    registeredStudents: studentCount,
    pendingFacultyApprovals: pendingFacultyCount,
    activeRegistrationCodes: activeCodeCount,
  });
}
