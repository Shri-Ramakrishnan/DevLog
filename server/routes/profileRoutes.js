import express from "express";
import {
  getCurrentProfile,
  getProfile,
  updateProfile,
} from "../controllers/profileController.js";
import { optionalAuth, protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/me", protect, getCurrentProfile);
router.put("/me", protect, upload.single("avatar"), updateProfile);
router.get("/:username", optionalAuth, getProfile);

export default router;
