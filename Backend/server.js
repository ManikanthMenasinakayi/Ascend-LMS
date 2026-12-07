import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import courseRoutes from "./routes/courseRoutes.js";
import certificateRoutes from "./routes/certificateRoutes.js";

// Load environment variables
dotenv.config();

// Connect to MongoDB Atlas
connectDB();

const app = express();

// Middleware to parse JSON bodies & allow cross-origin requests
app.use(cors());
app.use(express.json());

//Routes:-
// Mount Auth Routes
app.use("/api/auth", authRoutes);
//Route for courses
app.use("/api/courses", courseRoutes);
app.use("/api/certificates", certificateRoutes);

// Quick health-check route
app.get("/", (req, res) => {
  res.send("Ascend LMS API is running...");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});