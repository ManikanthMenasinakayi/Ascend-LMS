import Certificate from "../models/Certificate.js";
import Course from "../models/Course.js";
import User from "../models/User.js";

// @desc    Issue or retrieve a student's completion certificate for a 100% completed course
// @route   POST /api/certificates/issue/:courseId
// @access  Private
export const issueOrGetCertificate = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user._id;

    // Return existing certificate if already issued
    const existing = await Certificate.findOne({ user: userId, course: courseId });
    if (existing) {
      return res.status(200).json({ certificate: existing });
    }

    const [course, user] = await Promise.all([
      Course.findById(courseId),
      User.findById(userId),
    ]);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const totalConcepts = course.concepts?.length || 0;
    if (totalConcepts === 0) {
      return res.status(400).json({ message: "Course has no lessons yet" });
    }

    const completedSet = new Set(
      (user.completedConcepts || []).map((id) => id.toString())
    );
    const allCompleted = course.concepts.every((concept) =>
      completedSet.has(concept._id.toString())
    );

    if (!allCompleted) {
      return res.status(403).json({
        message: "Complete all lessons in this course before claiming a certificate",
      });
    }

    const credentialId = `ASCEND-${course._id
      .toString()
      .slice(-6)
      .toUpperCase()}-${user._id.toString().slice(-6).toUpperCase()}`;

    const certificate = await Certificate.create({
      credentialId,
      user: user._id,
      course: course._id,
      studentName: user.name,
      courseTitle: course.title,
      lessonsCompleted: totalConcepts,
    });

    res.status(201).json({ certificate });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Publicly verify a certificate by its Credential ID
// @route   GET /api/certificates/verify/:credentialId
// @access  Public
export const verifyCertificate = async (req, res) => {
  try {
    const normalizedId = (req.params.credentialId || "").trim().toUpperCase();

    if (!normalizedId) {
      return res.status(400).json({ valid: false, message: "Credential ID is required" });
    }

    const certificate = await Certificate.findOne({ credentialId: normalizedId });

    if (!certificate) {
      return res.status(404).json({
        valid: false,
        message: "No valid certificate found for this Credential ID.",
      });
    }

    res.status(200).json({
      valid: true,
      certificate: {
        credentialId: certificate.credentialId,
        studentName: certificate.studentName,
        courseTitle: certificate.courseTitle,
        lessonsCompleted: certificate.lessonsCompleted,
        issuedAt: certificate.issuedAt,
      },
    });
  } catch (error) {
    res.status(500).json({ valid: false, message: error.message });
  }
};