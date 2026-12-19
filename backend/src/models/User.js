/**
 * User.js
 * What: Mongoose schema/model for users.
 * Why: Defines what a user document looks like and validates it at the database layer.
 * Used by: services/auth.service.js, models/Task.js (reference)
 */
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [50, "Name cannot exceed 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true, // creates a unique index: no two users share an email
      lowercase: true,
      trim: true,
    },
    // select:false -> the hash is NOT returned by queries unless explicitly requested
    password: { type: String, required: true, select: false },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

// Safety net: never include the password hash when a user is converted to JSON
userSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model("User", userSchema);
