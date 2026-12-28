import User from "../models/User.js";
import BootcampRegistrationCode from "../models/BootcampRegistrationCode.js";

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
