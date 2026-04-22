import express from "express";
import {
  addComment,
  deleteComment,
  updateComment,
} from "../controllers/commentController.js";
import { protect } from "../middleware/authMiddleware.js";
import validateObjectId from "../middleware/validateObjectId.js";

const router = express.Router();

router.post("/", protect, addComment);
router.put("/:id", protect, validateObjectId("id"), updateComment);
router.delete("/:id", protect, validateObjectId("id"), deleteComment);

export default router;
