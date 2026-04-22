import Article from "../models/Article.js";
import Bookmark from "../models/Bookmark.js";
import Comment from "../models/Comment.js";
import Like from "../models/Like.js";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getDashboard = asyncHandler(async (req, res) => {
  const [users, articles, comments] = await Promise.all([
    User.find().select("name username email role isBanned createdAt").sort({ createdAt: -1 }),
    Article.find().populate("author", "name username").sort({ createdAt: -1 }).limit(20),
    Comment.find().populate("author", "name username").sort({ createdAt: -1 }).limit(20),
  ]);

  res.json({ users, articles, comments });
});

export const banUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.userId);

  if (!user) {
    res.status(404);
    throw new Error("User not found.");
  }

  user.isBanned = req.body.isBanned !== undefined ? Boolean(req.body.isBanned) : true;
  await user.save();

  res.json({ user: user.toProfileJSON() });
});

export const deleteAnyArticle = asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.articleId);

  if (!article) {
    res.status(404);
    throw new Error("Article not found.");
  }

  await Promise.all([
    article.deleteOne(),
    Comment.deleteMany({ article: article._id }),
    Like.deleteMany({ article: article._id }),
    Bookmark.deleteMany({ article: article._id }),
  ]);
  res.json({ message: "Article removed by admin." });
});

export const deleteAnyComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.commentId);

  if (!comment) {
    res.status(404);
    throw new Error("Comment not found.");
  }

  const descendants = await Comment.find({
    $or: [{ _id: comment._id }, { parentComment: comment._id }],
  }).select("_id article");

  await Comment.deleteMany({
    _id: { $in: descendants.map((item) => item._id) },
  });
  await Article.findByIdAndUpdate(comment.article, {
    $inc: { commentsCount: -descendants.length },
  });
  res.json({ message: "Comment removed by admin." });
});
