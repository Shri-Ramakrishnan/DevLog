import express from "express";
import {
  toggleBookmark,
  toggleFollow,
  toggleLike,
} from "../controllers/socialController.js";
import { protect } from "../middleware/authMiddleware.js";
import validateObjectId from "../middleware/validateObjectId.js";

const router = express.Router();

router.post("/follow/:userId", protect, validateObjectId("userId"), toggleFollow);
router.post("/like/:articleId", protect, validateObjectId("articleId"), toggleLike);
router.post("/bookmark/:articleId", protect, validateObjectId("articleId"), toggleBookmark);

export default router;
