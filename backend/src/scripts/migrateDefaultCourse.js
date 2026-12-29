// One-time migration for the move from "one shared bootcamp" to
// "multiple parallel courses, each owned by a faculty member".
//
// What it does:
//   1. Finds (or creates) one "default" Course to hold everything that
//      existed before courses were introduced, owned by an approved
//      faculty account (set SEED_FACULTY_EMAIL to pick a specific one,
//      otherwise the first approved faculty account found is used).
//   2. Backfills `course` on every existing StudyMaterial, Quiz,
//      BootcampRegistrationCode and student User document that doesn't
//      already have one, pointing at that default course.
//
// Requirements before running:
//   - MONGODB_URI set in backend/.env
//   - At least one approved faculty account already exists (run
//     seed:admin, register a faculty account, and approve it from the
//     admin dashboard first — or set SEED_FACULTY_EMAIL to target one).
//
// Safe to re-run: documents that already have a `course` are left alone.
//
// Usage: npm run migrate:default-course
import "dotenv/config";
import mongoose from "mongoose";
import User from "../models/User.js";
import Course from "../models/Course.js";
import StudyMaterial from "../models/StudyMaterial.js";
import Quiz from "../models/Quiz.js";
import BootcampRegistrationCode from "../models/BootcampRegistrationCode.js";

const DEFAULT_COURSE_NAME = "Spoken English Bootcamp (Legacy Batch)";

async function main() {
  const { MONGODB_URI, SEED_FACULTY_EMAIL } = process.env;
  if (!MONGODB_URI) {
    console.error("MONGODB_URI is not set in backend/.env");
    process.exit(1);
  }

  await mongoose.connect(MONGODB_URI);

  const facultyQuery = SEED_FACULTY_EMAIL
    ? { role: "faculty", email: SEED_FACULTY_EMAIL.toLowerCase() }
    : { role: "faculty", isApproved: true };
  const faculty = await User.findOne(facultyQuery).sort({ createdAt: 1 });

  if (!faculty) {
    console.error(
      "No approved faculty account found. Register a faculty account, approve it from the " +
        "admin dashboard, then re-run this script (or set SEED_FACULTY_EMAIL to target one)."
    );
    await mongoose.disconnect();
    process.exit(1);
  }

  let course = await Course.findOne({ name: DEFAULT_COURSE_NAME });
  if (!course) {
    course = await Course.create({
      name: DEFAULT_COURSE_NAME,
      description:
        "Auto-created during the move to multiple courses, to hold content that existed before.",
      faculty: faculty._id,
    });
    console.log(`Created default course "${course.name}" (${course._id}), owned by ${faculty.email}`);
  } else {
    console.log(`Using existing default course "${course.name}" (${course._id})`);
  }

  const [materials, quizzes, codes, students] = await Promise.all([
    StudyMaterial.updateMany({ course: null }, { course: course._id }),
    Quiz.updateMany({ course: null }, { course: course._id }),
    BootcampRegistrationCode.updateMany({ course: null }, { course: course._id }),
    User.updateMany({ role: "student", course: null }, { course: course._id }),
  ]);

  console.log(`Study materials updated: ${materials.modifiedCount}`);
  console.log(`Quizzes updated: ${quizzes.modifiedCount}`);
  console.log(`Registration codes updated: ${codes.modifiedCount}`);
  console.log(`Students enrolled into default course: ${students.modifiedCount}`);
  console.log(
    "Note: existing announcements are left as bootcamp-wide (course: null) rather than " +
      "moved into the default course, since that matches how they already displayed."
  );

  await mongoose.disconnect();
  console.log("Done.");
}

main().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
