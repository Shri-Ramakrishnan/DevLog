import slugify from "slugify";
import Article from "../models/Article.js";
import Bookmark from "../models/Bookmark.js";
import Comment from "../models/Comment.js";
import Follow from "../models/Follow.js";
import Like from "../models/Like.js";
import asyncHandler from "../utils/asyncHandler.js";
import { uploadToCloudinary } from "../utils/cloudinary.js";

const sanitizeTags = (tags = []) =>
  [...new Set(tags.map((tag) => String(tag).trim().toLowerCase()).filter(Boolean))];

const parseTags = (tags) => {
  if (!tags) {
    return [];
  }

  if (Array.isArray(tags)) {
    return sanitizeTags(tags);
  }

  if (typeof tags === "string") {
    try {
      const parsed = JSON.parse(tags);
      return Array.isArray(parsed) ? sanitizeTags(parsed) : [];
    } catch (error) {
      return sanitizeTags(
        tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean)
      );
    }
  }

  return [];
};

const stripHtml = (html) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const uploadCoverImageSafely = async (file) => {
  if (!file) {
    return { url: "", publicId: "" };
  }

  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    console.warn("Cover image upload skipped because Cloudinary env vars are missing.");
    return { url: "", publicId: "" };
  }

  try {
    const uploaded = await uploadToCloudinary(file.buffer, "devlog/articles");
    return {
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
    };
  } catch (error) {
    console.error("Cover image upload failed:", error.message);
    return { url: "", publicId: "" };
  }
};

const createUniqueSlug = async (title, articleId) => {
  const baseSlug = slugify(title, { lower: true, strict: true }) || "article";
  let candidate = baseSlug;
  let counter = 1;

  while (
    await Article.findOne({
      slug: candidate,
      ...(articleId ? { _id: { $ne: articleId } } : {}),
    })
  ) {
    counter += 1;
    candidate = `${baseSlug}-${counter}`;
  }

  return candidate;
};

const decorateArticles = async (articles, userId) => {
  const articleIds = articles.map((article) => article._id);

  let likedIds = [];
  let bookmarkedIds = [];
  let followingIds = [];

  if (userId && articleIds.length > 0) {
    const [likes, bookmarks, follows] = await Promise.all([
      Like.find({ user: userId, article: { $in: articleIds } }).select("article"),
      Bookmark.find({ user: userId, article: { $in: articleIds } }).select("article"),
      Follow.find({
        follower: userId,
        following: { $in: articles.map((article) => article.author?._id).filter(Boolean) },
      }).select("following"),
    ]);

    likedIds = likes.map((item) => String(item.article));
    bookmarkedIds = bookmarks.map((item) => String(item.article));
    followingIds = follows.map((item) => String(item.following));
  }

  return articles.map((article) => ({
    ...article.toObject(),
    isLiked: likedIds.includes(String(article._id)),
    isBookmarked: bookmarkedIds.includes(String(article._id)),
    isFollowingAuthor: article.author ? followingIds.includes(String(article.author._id)) : false,
  }));
};

const articleQueryFromRequest = (req) => {
  const { tag, search, author, status = "published" } = req.query;
  const query = {};

  if (status) {
    query.status = status;
  }

  if (tag) {
    query.tags = tag.toLowerCase();
  }

  if (author) {
    query.author = author;
  }

  if (search) {
    query.$or = [
      { title: { $regex: search, $options: "i" } },
      { tags: { $regex: search, $options: "i" } },
    ];
  }

  return query;
};

export const createArticle = async (req, res) => {
  try {
    console.log("BODY:", req.body);
    console.log("USER:", req.user);
    console.log("POST /api/articles req.file:", req.file?.originalname || null);

    if (!req.user?._id) {
      return res.status(401).json({ message: "Authentication required." });
    }

    const title = String(req.body.title || "").trim();
    const content = String(req.body.story || req.body.content || "").trim();
    const requestedStatus = String(req.body.status || "draft").toLowerCase();
    const status = requestedStatus === "published" ? "published" : "draft";
    const normalizedTags = parseTags(req.body.tags);

    if (!title || !content) {
      return res.status(400).json({ message: "Title and content are required." });
    }

    const excerpt = stripHtml(content).slice(0, 220) || title;
    const slug = await createUniqueSlug(title);

    let coverImageData = {
      url: String(req.body.coverImageUrl || req.body.coverImage || "").trim(),
      publicId: "",
    };

    if (req.file) {
      coverImageData = await uploadCoverImageSafely(req.file);
    }

    const article = await Article.create({
      title,
      slug,
      content,
      excerpt,
      tags: normalizedTags,
      coverImage: coverImageData,
      status,
      author: req.user._id,
      publishedAt: status === "published" ? new Date() : null,
    });

    const populated = await Article.findById(article._id).populate(
      "author",
      "name username bio avatar"
    );

    return res.status(201).json({
      message: status === "published" ? "Article published successfully." : "Draft saved successfully.",
      article: populated,
    });
  } catch (error) {
    console.error("createArticle error:", error);
    return res.status(500).json({
      message: "Failed to create article.",
      error: error.message,
    });
  }
};

export const updateArticle = asyncHandler(async (req, res) => {
  console.log("BODY:", req.body);
  console.log("USER:", req.user);
  console.log("PUT /api/articles/:id req.file:", req.file?.originalname || null);

  if (!req.user?._id) {
    res.status(401);
    throw new Error("Authentication required.");
  }

  const article = await Article.findById(req.params.id);

  if (!article) {
    res.status(404);
    throw new Error("Article not found.");
  }

  if (String(article.author) !== String(req.user._id) && req.user.role !== "admin") {
    res.status(403);
    throw new Error("You do not have permission to edit this article.");
  }

  const nextTitle = req.body.title || article.title;
  const nextContent = req.body.story || req.body.content || article.content;
  const nextStatus = req.body.status === "published" ? "published" : req.body.status === "draft" ? "draft" : article.status;
  const nextTags = req.body.tags ? parseTags(req.body.tags) : article.tags;

  if (nextTitle !== article.title) {
    article.slug = await createUniqueSlug(nextTitle, article._id);
  }

  if (req.file) {
    const coverImage = await uploadCoverImageSafely(req.file);
    if (coverImage.url) {
      article.coverImage = coverImage;
    }
  }

  if (req.body.coverImageUrl || req.body.coverImage) {
    article.coverImage = {
      url: String(req.body.coverImageUrl || req.body.coverImage || "").trim(),
      publicId: article.coverImage?.publicId || "",
    };
  }

  article.title = nextTitle;
  article.content = nextContent;
  article.excerpt = stripHtml(nextContent).slice(0, 220) || nextTitle;
  article.tags = nextTags;
  article.status = nextStatus;
  article.publishedAt =
    nextStatus === "published" ? article.publishedAt || new Date() : null;

  await article.save();

  const populated = await Article.findById(article._id).populate(
    "author",
    "name username bio avatar"
  );
  res.json({ article: populated });
});

export const deleteArticle = asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.id);

  if (!article) {
    res.status(404);
    throw new Error("Article not found.");
  }

  if (String(article.author) !== String(req.user._id) && req.user.role !== "admin") {
    res.status(403);
    throw new Error("You do not have permission to delete this article.");
  }

  await Promise.all([
    Article.findByIdAndDelete(article._id),
    Comment.deleteMany({ article: article._id }),
    Like.deleteMany({ article: article._id }),
    Bookmark.deleteMany({ article: article._id }),
  ]);

  res.json({ message: "Article deleted successfully." });
});

export const getFeed = asyncHandler(async (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 10);
  const query = articleQueryFromRequest(req);

  const [articles, total] = await Promise.all([
    Article.find(query)
      .populate("author", "name username bio avatar")
      .sort({ publishedAt: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Article.countDocuments(query),
  ]);

  const decorated = await decorateArticles(articles, req.user?._id);
  res.json({
    articles: decorated,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

export const getTrendingArticles = asyncHandler(async (req, res) => {
  const articles = await Article.find({ status: "published" })
    .populate("author", "name username bio avatar")
    .sort({ likesCount: -1, commentsCount: -1, publishedAt: -1 })
    .limit(6);

  const decorated = await decorateArticles(articles, req.user?._id);
  res.json({ articles: decorated });
});

export const getArticleBySlug = asyncHandler(async (req, res) => {
  const article = await Article.findOne({ slug: req.params.slug }).populate(
    "author",
    "name username bio avatar"
  );

  if (!article) {
    res.status(404);
    throw new Error("Article not found.");
  }

  if (
    article.status === "draft" &&
    (!req.user ||
      (String(article.author._id) !== String(req.user._id) && req.user.role !== "admin"))
  ) {
    res.status(404);
    throw new Error("Article not found.");
  }

  const decorated = await decorateArticles([article], req.user?._id);
  const comments = await Comment.find({ article: article._id })
    .populate("author", "name username avatar")
    .sort({ createdAt: 1 });

  res.json({ article: decorated[0], comments });
});

export const getMyArticles = asyncHandler(async (req, res) => {
  const articles = await Article.find({ author: req.user._id })
    .populate("author", "name username bio avatar")
    .sort({ updatedAt: -1 });

  res.json({ articles: await decorateArticles(articles, req.user._id) });
});

export const getSavedArticles = asyncHandler(async (req, res) => {
  const bookmarks = await Bookmark.find({ user: req.user._id })
    .populate({
      path: "article",
      populate: {
        path: "author",
        select: "name username bio avatar",
      },
    })
    .sort({ createdAt: -1 });

  const articles = bookmarks.map((bookmark) => bookmark.article).filter(Boolean);
  res.json({ articles: await decorateArticles(articles, req.user._id) });
});
