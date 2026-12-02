import Course from "../models/Course.js";
import User from "../models/User.js";

// @desc    Create a new course (Admin only)
// @route   POST /api/courses
export const createCourse = async (req, res) => {
  try {
    const { title, description, category } = req.body;

    if (!title || !description) {
      return res
        .status(400)
        .json({ message: "Course title and description are required" });
    }

    const course = await Course.create({
      title,
      description,
      category: category || "General",
      createdBy: req.user._id, // Attached by protect middleware
      concepts: [],
    });

    res.status(201).json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add a YouTube concept/lesson to an existing course (Admin only)
// @route   POST /api/courses/:courseId/concepts
export const addConceptToCourse = async (req, res) => {
  try {
    const { conceptName, youtubeUrl } = req.body;

    if (!conceptName || !youtubeUrl) {
      return res
        .status(400)
        .json({ message: "Concept name and YouTube URL are required" });
    }

    const course = await Course.findById(req.params.courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    // Push new concept subdocument (Mongoose automatically generates an _id for it)
    course.concepts.push({ conceptName, youtubeUrl });
    await course.save();

    res.status(201).json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all courses + logged-in user's completed concept IDs
// @route   GET /api/courses
export const getAllCourses = async (req, res) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 });
    const user = await User.findById(req.user._id).select("completedConcepts");

    res.status(200).json({
      courses,
      completedConcepts: user ? user.completedConcepts : [],
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Toggle a concept as completed / incomplete for the logged-in user
// @route   PUT /api/courses/concepts/:conceptId/toggle
export const toggleConceptComplete = async (req, res) => {
  try {
    const { conceptId } = req.params;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check if conceptId is already in user's completedConcepts array
    const alreadyCompleted = user.completedConcepts.some(
      (id) => id.toString() === conceptId
    );

    if (alreadyCompleted) {
      // Remove it (unmark complete)
      user.completedConcepts = user.completedConcepts.filter(
        (id) => id.toString() !== conceptId
      );
    } else {
      // Add it (mark complete)
      user.completedConcepts.push(conceptId);
    }

    await user.save();

    res.status(200).json({
      message: alreadyCompleted ? "Marked as incomplete" : "Marked as completed",
      completedConcepts: user.completedConcepts,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};