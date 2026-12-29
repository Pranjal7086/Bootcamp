import Course from "../models/Course.js";
import User from "../models/User.js";

// POST /api/courses  (faculty only) — create a new course this faculty
// member will run in parallel with any others.
export async function createCourse(req, res) {
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ message: "name is required" });

  const course = await Course.create({
    name,
    description,
    faculty: req.user.id,
  });
  res.status(201).json({ course });
}

// GET /api/courses/mine  (faculty only) — this faculty member's own courses
export async function listMyCourses(req, res) {
  const courses = await Course.find({ faculty: req.user.id }).sort({
    createdAt: -1,
  });

  const studentCounts = await User.aggregate([
    { $match: { role: "student", course: { $in: courses.map((c) => c._id) } } },
    { $group: { _id: "$course", count: { $sum: 1 } } },
  ]);
  const countByCourse = new Map(studentCounts.map((s) => [s._id.toString(), s.count]));

  const shaped = courses.map((c) => {
    const obj = c.toObject();
    obj.studentCount = countByCourse.get(c._id.toString()) ?? 0;
    return obj;
  });

  res.json({ courses: shaped });
}

// PATCH /api/courses/:id  (faculty, owner only)
export async function updateCourse(req, res) {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: "Course not found" });
  if (course.faculty.toString() !== req.user.id) {
    return res.status(403).json({ message: "Forbidden" });
  }

  const { name, description, isActive } = req.body;
  if (name !== undefined) course.name = name;
  if (description !== undefined) course.description = description;
  if (isActive !== undefined) course.isActive = isActive;
  await course.save();
  res.json({ course });
}

// GET /api/courses/:id/students  (faculty, owner only) — the students
// currently enrolled in one of this faculty member's own courses.
export async function listCourseStudents(req, res) {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: "Course not found" });
  if (course.faculty.toString() !== req.user.id) {
    return res.status(403).json({ message: "Forbidden" });
  }

  const students = await User.find({ role: "student", course: course._id })
    .select("name email createdAt")
    .sort({ name: 1 });

  res.json({ students });
}

// GET /api/courses  (admin only) — every course, for oversight when
// setting up registration codes or reviewing the bootcamp as a whole.
export async function listAllCourses(req, res) {
  const courses = await Course.find()
    .sort({ createdAt: -1 })
    .populate("faculty", "name email");
  res.json({ courses });
}
