import express from "express";
import {
  createArticle,
  deleteArticle,
  getArticleBySlug,
  getFeed,
  getMyArticles,
  getSavedArticles,
  getTrendingArticles,
  updateArticle,
} from "../controllers/articleController.js";
import { optionalAuth, protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";
import validateObjectId from "../middleware/validateObjectId.js";

const router = express.Router();

router.get("/", optionalAuth, getFeed);
router.get("/trending", optionalAuth, getTrendingArticles);
router.get("/me", protect, getMyArticles);
router.get("/saved", protect, getSavedArticles);
router.get("/:slug", optionalAuth, getArticleBySlug);
router.post("/", protect, upload.single("coverImage"), createArticle);
router.put("/:id", protect, validateObjectId("id"), upload.single("coverImage"), updateArticle);
router.delete("/:id", protect, validateObjectId("id"), deleteArticle);

export default router;
