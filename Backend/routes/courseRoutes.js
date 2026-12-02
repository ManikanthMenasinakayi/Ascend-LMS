import express from "express";
import {
  createCourse,
  addConceptToCourse,
  getAllCourses,
  toggleConceptComplete,
} from "../controllers/courseController.js";
import { protect, adminOnly, studentOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// @route   GET /api/courses (Any logged-in user)
// @route   POST /api/courses (Admin only)
router
  .route("/")
  .get(protect, getAllCourses)
  .post(protect, adminOnly, createCourse);

// @route   POST /api/courses/:courseId/concepts (Admin only)
router.post("/:courseId/concepts", protect, adminOnly, addConceptToCourse);

// @route   PUT /api/courses/concepts/:conceptId/toggle (Any logged-in user)
router.put("/concepts/:conceptId/toggle", protect,studentOnly, toggleConceptComplete);

export default router;