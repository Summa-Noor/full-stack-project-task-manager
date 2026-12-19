/**
 * task.service.js
 * What: All database logic for tasks: CRUD, search/filter/sort/pagination, statistics.
 * Why: Keeps controllers simple and keeps every query in one place.
 * SECURITY: every query includes `userId`, so a user can never read, change or
 *           delete another user's task (enforced on the server, not the frontend).
 * Used by: controllers/task.controller.js
 */
import mongoose from "mongoose";
import Task from "../models/Task.js";
import AppError from "../utils/AppError.js";

// Aggregation does not auto-convert strings to ObjectId like find() does, so we do it.
const toObjectId = (id) => new mongoose.Types.ObjectId(id);

// Escape regex special characters so a search like "a+b(" can't break or abuse the query.
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Tasks without a due date should appear LAST when sorting by due date.
const FAR_FUTURE = new Date("9999-12-31");

// Sort options. "priority" uses a numeric rank (High=0, Medium=1, Low=2) because
// sorting the words alphabetically would give High, Low, Medium.
// `_id` is a tie-breaker so pagination order stays stable.
const SORTS = {
  newest: { createdAt: -1, _id: -1 },
  oldest: { createdAt: 1, _id: 1 },
  dueDate: { dueSort: 1, createdAt: -1 },
  priority: { priorityRank: 1, createdAt: -1 },
};

export const createTask = (userId, data) => Task.create({ ...data, userId });

/**
 * Returns one page of the user's tasks.
 * Search, filters, sorting and pagination are combined into ONE aggregation:
 *   $match  -> owner + search + status + priority
 *   $addFields -> helper fields used for sorting
 *   $sort   -> chosen order
 *   $facet  -> run two branches at once: the page of items AND the total count
 */
export const getTasks = async (userId, query) => {
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 10; // default 10 per page

  const match = { userId: toObjectId(userId) };
  if (query.status) match.status = query.status;
  if (query.priority) match.priority = query.priority;
  if (query.search?.trim()) {
    match.title = { $regex: escapeRegex(query.search.trim()), $options: "i" }; // case-insensitive
  }

  const [result] = await Task.aggregate([
    { $match: match },
    {
      $addFields: {
        priorityRank: {
          $switch: {
            branches: [
              { case: { $eq: ["$priority", "High"] }, then: 0 },
              { case: { $eq: ["$priority", "Medium"] }, then: 1 },
            ],
            default: 2,
          },
        },
        dueSort: { $ifNull: ["$dueDate", FAR_FUTURE] },
      },
    },
    { $sort: SORTS[query.sort] || SORTS.newest },
    {
      $facet: {
        items: [
          { $skip: (page - 1) * limit },
          { $limit: limit },
          { $project: { priorityRank: 0, dueSort: 0, __v: 0 } }, // hide helper fields
        ],
        total: [{ $count: "count" }],
      },
    },
  ]);

  const totalRecords = result.total[0]?.count || 0;
  const totalPages = Math.ceil(totalRecords / limit);

  return {
    tasks: result.items,
    pagination: {
      page,
      limit,
      totalRecords,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
      nextPage: page < totalPages ? page + 1 : null,
      prevPage: page > 1 ? page - 1 : null,
    },
  };
};

// Finds a task ONLY if it belongs to this user. Someone else's task looks "not found"
// (404) so we don't even reveal that the ID exists.
export const getTaskById = async (userId, taskId) => {
  const task = await Task.findOne({ _id: taskId, userId });
  if (!task) throw new AppError("Task not found", 404);
  return task;
};

// Applies changes. `runValidators` makes Mongoose re-check enum/length rules on updates.
export const updateTask = async (userId, taskId, updates) => {
  const task = await Task.findOneAndUpdate(
    { _id: taskId, userId },
    { $set: updates },
    { new: true, runValidators: true } // new:true -> return the updated document
  );
  if (!task) throw new AppError("Task not found", 404);
  return task;
};

export const deleteTask = async (userId, taskId) => {
  const task = await Task.findOneAndDelete({ _id: taskId, userId });
  if (!task) throw new AppError("Task not found", 404);
};

/**
 * Dashboard statistics: real counts computed by MongoDB with $group inside $facet,
 * so we scan the user's tasks once instead of running 7 separate count queries.
 */
export const getTaskStats = async (userId) => {
  const [result] = await Task.aggregate([
    { $match: { userId: toObjectId(userId) } },
    {
      $facet: {
        total: [{ $count: "count" }],
        byStatus: [{ $group: { _id: "$status", count: { $sum: 1 } } }],
        byPriority: [{ $group: { _id: "$priority", count: { $sum: 1 } } }],
      },
    },
  ]);

  // $group only returns groups that exist, so we default missing ones to 0
  const countOf = (rows, key) => rows.find((row) => row._id === key)?.count || 0;

  return {
    total: result.total[0]?.count || 0,
    status: {
      pending: countOf(result.byStatus, "Pending"),
      inProgress: countOf(result.byStatus, "In Progress"),
      completed: countOf(result.byStatus, "Completed"),
    },
    priority: {
      high: countOf(result.byPriority, "High"),
      medium: countOf(result.byPriority, "Medium"),
      low: countOf(result.byPriority, "Low"),
    },
  };
};
