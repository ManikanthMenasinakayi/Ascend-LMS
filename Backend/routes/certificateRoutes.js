import express from "express";
import {
  issueOrGetCertificate,
  verifyCertificate,
} from "../controllers/certificateController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/issue/:courseId", protect, issueOrGetCertificate);
router.get("/verify/:credentialId", verifyCertificate);

export default router;