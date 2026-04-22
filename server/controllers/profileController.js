import Article from "../models/Article.js";
import Bookmark from "../models/Bookmark.js";
import Follow from "../models/Follow.js";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import { uploadToCloudinary } from "../utils/cloudinary.js";

const attachProfileCounts = async (user, viewerId) => {
  const [followersCount, followingCount, articlesCount, isFollowing] = await Promise.all([
    Follow.countDocuments({ following: user._id }),
    Follow.countDocuments({ follower: user._id }),
    Article.countDocuments({ author: user._id, status: "published" }),
    viewerId
      ? Follow.exists({ follower: viewerId, following: user._id })
      : Promise.resolve(false),
  ]);

  return user.toProfileJSON({
    followersCount,
    followingCount,
    articlesCount,
    isFollowing: Boolean(isFollowing),
  });
};

export const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findOne({ username: req.params.username }).select("-password");

  if (!user) {
    res.status(404);
    throw new Error("User not found.");
  }

  const articles = await Article.find({
    author: user._id,
    status: "published",
  })
    .populate("author", "name username bio avatar")
    .sort({ publishedAt: -1 });

  res.json({
    profile: await attachProfileCounts(user, req.user?._id),
    articles,
  });
});

export const getCurrentProfile = asyncHandler(async (req, res) => {
  const [profile, articles, bookmarks, following] = await Promise.all([
    attachProfileCounts(req.user, req.user._id),
    Article.find({ author: req.user._id })
      .populate("author", "name username bio avatar")
      .sort({ updatedAt: -1 }),
    Bookmark.find({ user: req.user._id }).populate({
      path: "article",
      populate: { path: "author", select: "name username avatar" },
    }),
    Follow.find({ follower: req.user._id }).populate("following", "name username avatar"),
  ]);

  res.json({
    profile,
    articles,
    bookmarks: bookmarks.map((bookmark) => bookmark.article).filter(Boolean),
    following: following.map((entry) => entry.following).filter(Boolean),
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, bio } = req.body;

  if (name) {
    req.user.name = name;
  }

  if (typeof bio === "string") {
    req.user.bio = bio;
  }

  if (req.file && process.env.CLOUDINARY_CLOUD_NAME) {
    const uploaded = await uploadToCloudinary(req.file.buffer, "devlog/avatars");
    req.user.avatar = {
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
    };
  }

  await req.user.save();
  res.json({ profile: await attachProfileCounts(req.user, req.user._id) });
});
