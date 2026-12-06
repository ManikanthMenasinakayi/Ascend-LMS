import express from "express";
import {
  createCourse,
  addConceptToCourse,
  getAllCourses,
  toggleConceptComplete,
  updateCourse,
  deleteCourse,
  deleteConceptFromCourse,
} from "../controllers/courseController.js";
import { protect, adminOnly, studentOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// @route   GET /api/courses (Any logged-in user)
// @route   POST /api/courses (Admin only)
router
  .route("/")
  .get(protect, getAllCourses)
  .post(protect, adminOnly, createCourse);

// @route   PUT /api/courses/:courseId (Admin only)
// @route   DELETE /api/courses/:courseId (Admin only)
router
  .route("/:courseId")
  .put(protect, adminOnly, updateCourse)
  .delete(protect, adminOnly, deleteCourse);

// @route   POST /api/courses/:courseId/concepts (Admin only)
router.post("/:courseId/concepts", protect, adminOnly, addConceptToCourse);

// @route   DELETE /api/courses/:courseId/concepts/:conceptId (Admin only)
router.delete(
  "/:courseId/concepts/:conceptId",
  protect,
  adminOnly,
  deleteConceptFromCourse
);

// @route   PUT /api/courses/concepts/:conceptId/toggle (Student only)
router.put("/concepts/:conceptId/toggle", protect, studentOnly, toggleConceptComplete);

export default router;