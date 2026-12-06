import express from "express";
import { registerUser, loginUser, getAllStudents } from "../controllers/authController.js";
import {protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// @route   POST /api/auth/register
router.post("/register", registerUser);

// @route   POST /api/auth/login
router.post("/login", loginUser);

//@route GET /api/auth/students (admin only)
router.get("/students", protect, adminOnly, getAllStudents);

export default router;