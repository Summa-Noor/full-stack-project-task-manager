import "dotenv/config";
import connectDB from "../src/config/db.js";
import app from "../src/app.js";

let connectionPromise = null;

export default async function handler(req, res) {
  try {
    connectionPromise ||= connectDB();
    await connectionPromise;
  } catch (error) {
    connectionPromise = null;
    console.error("DB connection failed:", error.message);
    return res
      .status(500)
      .json({ success: false, message: "Database connection failed" });
  }

  return app(req, res);
}
