import Article from "../models/Article.js";
import Bookmark from "../models/Bookmark.js";
import Follow from "../models/Follow.js";
import Like from "../models/Like.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";

export const toggleFollow = asyncHandler(async (req, res) => {
  const targetUser = await User.findById(req.params.userId);

  if (!targetUser) {
    res.status(404);
    throw new Error("User not found.");
  }

  if (String(targetUser._id) === String(req.user._id)) {
    res.status(400);
    throw new Error("You cannot follow yourself.");
  }

  const existing = await Follow.findOne({
    follower: req.user._id,
    following: targetUser._id,
  });

  if (existing) {
    await existing.deleteOne();
    res.json({ following: false });
    return;
  }

  await Follow.create({
    follower: req.user._id,
    following: targetUser._id,
  });

  await Notification.create({
    recipient: targetUser._id,
    actor: req.user._id,
    type: "follow",
  });

  res.json({ following: true });
});

export const toggleLike = asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.articleId).populate("author");

  if (!article) {
    res.status(404);
    throw new Error("Article not found.");
  }

  const existing = await Like.findOne({
    user: req.user._id,
    article: article._id,
  });

  if (existing) {
    await existing.deleteOne();
    article.likesCount = Math.max(article.likesCount - 1, 0);
    await article.save();
    res.json({ liked: false, likesCount: article.likesCount });
    return;
  }

  await Like.create({
    user: req.user._id,
    article: article._id,
  });

  article.likesCount += 1;
  await article.save();

  if (String(article.author._id) !== String(req.user._id)) {
    await Notification.create({
      recipient: article.author._id,
      actor: req.user._id,
      type: "like",
      article: article._id,
    });
  }

  res.json({ liked: true, likesCount: article.likesCount });
});

export const toggleBookmark = asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.articleId);

  if (!article) {
    res.status(404);
    throw new Error("Article not found.");
  }

  const existing = await Bookmark.findOne({
    user: req.user._id,
    article: article._id,
  });

  if (existing) {
    await existing.deleteOne();
    article.bookmarksCount = Math.max(article.bookmarksCount - 1, 0);
    await article.save();
    res.json({ bookmarked: false, bookmarksCount: article.bookmarksCount });
    return;
  }

  await Bookmark.create({
    user: req.user._id,
    article: article._id,
  });

  article.bookmarksCount += 1;
  await article.save();

  res.json({ bookmarked: true, bookmarksCount: article.bookmarksCount });
});
