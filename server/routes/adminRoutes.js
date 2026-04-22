import express from "express";
import {
  banUser,
  deleteAnyArticle,
  deleteAnyComment,
  getDashboard,
} from "../controllers/adminController.js";
import { adminOnly, protect } from "../middleware/authMiddleware.js";
import validateObjectId from "../middleware/validateObjectId.js";

const router = express.Router();

router.use(protect, adminOnly);

router.get("/", getDashboard);
router.patch("/users/:userId/ban", validateObjectId("userId"), banUser);
router.delete("/articles/:articleId", validateObjectId("articleId"), deleteAnyArticle);
router.delete("/comments/:commentId", validateObjectId("commentId"), deleteAnyComment);

export default router;
