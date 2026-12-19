/**
- auth.service.js
- What: Business logic for accounts: create user, check credentials, find user.
- Why: Controllers stay thin (HTTP only); database/password logic lives here.
- Used by: controllers/auth.controller.js, middlewares/auth.middleware.js
 */
import bcrypt from "bcrypt";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";

const SALT_ROUNDS = 12; // higher = slower to brute-force (and slower for us)

// Creates a user. The password is hashed with bcrypt before saving, never stored as plain text.
export const registerUser = async ({ name, email, password }) => {
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  if (!normalizedEmail) {
    throw new AppError("Valid email is required", 400);
  }

  const existing = await User.findOne({ email: normalizedEmail });
  console.log(
    "DEBUG signup -> email:",
    JSON.stringify(normalizedEmail),
    "| found:",
    existing ? existing.email : "none"
  );
  if (existing) {
    throw new AppError("An account with this email already exists", 409);
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
  return User.create({
    name: typeof name === "string" ? name.trim() : name,
    email: normalizedEmail,
    password: hashedPassword,
  });
};

// Verifies email + password. Uses ONE generic message for both failure cases so
// attackers cannot discover which emails are registered.
export const authenticateUser = async ({ email, password }) => {
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  if (!normalizedEmail || typeof password !== "string") {
    throw new AppError("Invalid email or password", 401);
  }

  const user = await User.findOne({ email: normalizedEmail }).select("+password"); // opt in to the hash
  const passwordMatches = user ? await bcrypt.compare(password, user.password) : false;
  if (!passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }

  return user;
};

export const getUserById = (id) => User.findById(id);