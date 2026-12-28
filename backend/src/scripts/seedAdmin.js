// One-time setup script to create the single admin account.
// Usage: npm run seed:admin
// Reads ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD from .env.
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.js";

async function run() {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD, MONGODB_URI } = process.env;

  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error(
      "Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env before running this script."
    );
    process.exit(1);
  }
  if (!MONGODB_URI) {
    console.error("MONGODB_URI is not set in backend/.env.");
    process.exit(1);
  }

  await mongoose.connect(MONGODB_URI);

  const existing = await User.findOne({ role: "admin" });
  if (existing) {
    console.log(`An admin account already exists: ${existing.email}`);
    await mongoose.disconnect();
    return;
  }

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  const admin = await User.create({
    name: ADMIN_NAME || "Admin",
    email: ADMIN_EMAIL.toLowerCase(),
    passwordHash,
    role: "admin",
    isApproved: true,
  });

  console.log(`Admin account created: ${admin.email}`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
