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


// @desc    Delete a course and clean up its concept IDs from user progress (Admin only)
// @route   DELETE /api/courses/:courseId
export const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    const conceptIds = course.concepts.map((c) => c._id);

    // Remove deleted course's concept IDs from all users' completedConcepts
    if (conceptIds.length > 0) {
      await User.updateMany(
        { completedConcepts: { $in: conceptIds } },
        { $pull: { completedConcepts: { $in: conceptIds } } }
      );
    }

    await course.deleteOne();

    res.status(200).json({ message: "Course deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a single concept/lesson from a course (Admin only)
// @route   DELETE /api/courses/:courseId/concepts/:conceptId
export const deleteConceptFromCourse = async (req, res) => {
  try {
    const { courseId, conceptId } = req.params;
    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    const conceptExists = course.concepts.some(
      (c) => c._id.toString() === conceptId
    );
    if (!conceptExists) {
      return res.status(404).json({ message: "Concept not found" });
    }

    course.concepts.pull(conceptId);
    await course.save();

    // Also remove this conceptId from users' completedConcepts
    await User.updateMany(
      { completedConcepts: conceptId },
      { $pull: { completedConcepts: conceptId } }
    );

    res.status(200).json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



// @desc    Update a course's title or description (Admin only)
// @route   PUT /api/courses/:courseId
export const updateCourse = async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title || !description) {
      return res
        .status(400)
        .json({ message: "Course title and description are required" });
    }

    const course = await Course.findById(req.params.courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    course.title = title.trim();
    course.description = description.trim();

    const updatedCourse = await course.save();
    res.status(200).json(updatedCourse);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};