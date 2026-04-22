import Article from "../models/Article.js";
import Comment from "../models/Comment.js";
import Notification from "../models/Notification.js";
import asyncHandler from "../utils/asyncHandler.js";

export const addComment = asyncHandler(async (req, res) => {
  const { articleId, content, parentComment } = req.body;

  if (!articleId || !content) {
    res.status(400);
    throw new Error("Article and comment content are required.");
  }

  const article = await Article.findById(articleId).populate("author");
  if (!article) {
    res.status(404);
    throw new Error("Article not found.");
  }

  const comment = await Comment.create({
    article: articleId,
    author: req.user._id,
    parentComment: parentComment || null,
    content,
  });

  article.commentsCount += 1;
  await article.save();

  if (String(article.author._id) !== String(req.user._id)) {
    await Notification.create({
      recipient: article.author._id,
      actor: req.user._id,
      type: "comment",
      article: article._id,
      comment: comment._id,
    });
  }

  const populated = await Comment.findById(comment._id).populate(
    "author",
    "name username avatar"
  );
  res.status(201).json({ comment: populated });
});

export const updateComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);

  if (!comment) {
    res.status(404);
    throw new Error("Comment not found.");
  }

  if (String(comment.author) !== String(req.user._id) && req.user.role !== "admin") {
    res.status(403);
    throw new Error("You do not have permission to edit this comment.");
  }

  comment.content = req.body.content || comment.content;
  await comment.save();

  const populated = await Comment.findById(comment._id).populate(
    "author",
    "name username avatar"
  );
  res.json({ comment: populated });
});

export const deleteComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);

  if (!comment) {
    res.status(404);
    throw new Error("Comment not found.");
  }

  if (String(comment.author) !== String(req.user._id) && req.user.role !== "admin") {
    res.status(403);
    throw new Error("You do not have permission to delete this comment.");
  }

  const descendants = await Comment.find({
    $or: [{ _id: comment._id }, { parentComment: comment._id }],
  }).select("_id");

  await Comment.deleteMany({
    _id: { $in: descendants.map((item) => item._id) },
  });
  await Article.findByIdAndUpdate(comment.article, {
    $inc: { commentsCount: -descendants.length },
  });

  res.json({ message: "Comment deleted successfully." });
});
