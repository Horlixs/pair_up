import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import cors from "cors";

dotenv.config();
const app = express();

// =========================
// Middleware
// =========================
import cors from "cors";

// =========================
// CORS middleware
// =========================
const allowedOrigins = [
  "https://pair-up-one.vercel.app", // production frontend
  "http://localhost:3000",           // dev frontend port
  "http://localhost:3001"            // dev frontend alternate port
];

app.use(cors({
  origin: function(origin, callback) {
    // allow requests with no origin (like Postman)
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("CORS policy does not allow access from this origin"), false);
    }
  },
  methods: ["GET", "POST"],
  credentials: true
}));

app.use(express.json());

// =========================
// Environment Variables
// =========================
const PORT = process.env.PORT || 3003;
const MONGO_URI = process.env.MONGO_URI;

// =========================
// Connect to MongoDB
// =========================
mongoose.connect(MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err.message);
    process.exit(1);
  });


// =========================
// Schema & Model
// =========================
const JobSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  contactEmail: { type: String, required: true },
  contactPhone: { type: String, required: true },
  gender: { type: String, required: true },
  status: { type: String, required: true },
  school: { type: String, required: true },
  description: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const Job = mongoose.model("Job", JobSchema);

// =========================
// Routes
// =========================

// Create job
app.post("/api/jobs", async (req, res) => {
  try {
    console.log("📩 Incoming data:", req.body);
    const job = new Job(req.body);
    await job.save();
    res.status(201).send(job);
  } catch (err) {
    console.error("❌ Error saving job:", err);
    if (err.name === "ValidationError") {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Get all jobs
app.get("/api/jobs", async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    console.error("❌ Error fetching jobs:", err.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// =========================
// Start Server
// =========================
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

// Graceful shutdown
process.on("SIGINT", async () => {
  await mongoose.connection.close();
  process.exit(0);
});