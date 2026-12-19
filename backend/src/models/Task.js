/**
 * Task.js
 * What: Mongoose schema/model for tasks.
 * Why: Defines task fields and links each task to its owner (userId -> User).
 * Used by: services/task.service.js
 */
import mongoose from "mongoose";
import { TASK_STATUSES, TASK_PRIORITIES } from "../utils/constants.js";

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [100, "Title cannot exceed 100 characters"],
    },
    description: { type: String, trim: true, maxlength: 1000, default: "" },
    status: {
      type: String,
      enum: { values: TASK_STATUSES, message: "Invalid status" },
      default: "Pending",
    },
    priority: {
      type: String,
      enum: { values: TASK_PRIORITIES, message: "Invalid priority" },
      default: "Medium",
    },
    dueDate: { type: Date, default: null },
    // Reference to the owner. Every query in the service filters by this field.
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  { timestamps: true }
);

// Speeds up the most common query: "this user's tasks, newest first"
taskSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model("Task", taskSchema);
