import { create } from "zustand";
import {
  createArticleRequest,
  deleteArticleRequest,
  fetchArticle,
  fetchFeed,
  fetchMyArticles,
  fetchSavedArticles,
  fetchTrending,
  updateArticleRequest,
} from "../api/articleApi";
import {
  createCommentRequest,
  deleteCommentRequest,
  toggleBookmarkRequest,
  toggleFollowRequest,
  toggleLikeRequest,
  updateCommentRequest,
} from "../api/socialApi";

export const useArticleStore = create((set, get) => ({
  feed: [],
  trending: [],
  currentArticle: null,
  comments: [],
  myArticles: [],
  savedArticles: [],
  pagination: null,
  isLoading: false,
  loadFeed: async (params = {}) => {
    set({ isLoading: true });
    try {
      const data = await fetchFeed(params);
      set({
        feed: Array.isArray(data?.articles) ? data.articles : [],
        pagination: data?.pagination || null,
      });
    } finally {
      set({ isLoading: false });
    }
  },
  loadTrending: async () => {
    const data = await fetchTrending();
    set({ trending: Array.isArray(data?.articles) ? data.articles : [] });
  },
  loadArticle: async (slug) => {
    set({ isLoading: true });
    try {
      const data = await fetchArticle(slug);
      set({
        currentArticle: data?.article || null,
        comments: Array.isArray(data?.comments) ? data.comments : [],
      });
      return data;
    } finally {
      set({ isLoading: false });
    }
  },
  loadMyArticles: async () => {
    const data = await fetchMyArticles();
    set({ myArticles: Array.isArray(data?.articles) ? data.articles : [] });
  },
  loadSavedArticles: async () => {
    const data = await fetchSavedArticles();
    set({ savedArticles: Array.isArray(data?.articles) ? data.articles : [] });
  },
  saveArticle: async ({ articleId, formData }) => {
    const data = articleId
      ? await updateArticleRequest(articleId, formData)
      : await createArticleRequest(formData);
    return data.article;
  },
  removeArticle: async (articleId) => {
    await deleteArticleRequest(articleId);
    set((state) => ({
      feed: state.feed.filter((item) => item._id !== articleId),
      trending: state.trending.filter((item) => item._id !== articleId),
      myArticles: state.myArticles.filter((item) => item._id !== articleId),
      savedArticles: state.savedArticles.filter((item) => item._id !== articleId),
      currentArticle:
        state.currentArticle?._id === articleId ? null : state.currentArticle,
      comments:
        state.currentArticle?._id === articleId ? [] : state.comments,
    }));
  },
  toggleLike: async (articleId) => {
    const data = await toggleLikeRequest(articleId);
    set((state) => ({
      feed: state.feed.map((item) =>
        item._id === articleId
          ? { ...item, isLiked: data.liked, likesCount: data.likesCount }
          : item
      ),
      currentArticle:
        state.currentArticle?._id === articleId
          ? { ...state.currentArticle, isLiked: data.liked, likesCount: data.likesCount }
          : state.currentArticle,
    }));
    return data;
  },
  toggleBookmark: async (articleId) => {
    const data = await toggleBookmarkRequest(articleId);
    set((state) => ({
      feed: state.feed.map((item) =>
        item._id === articleId
          ? { ...item, isBookmarked: data.bookmarked, bookmarksCount: data.bookmarksCount }
          : item
      ),
      currentArticle:
        state.currentArticle?._id === articleId
          ? {
              ...state.currentArticle,
              isBookmarked: data.bookmarked,
              bookmarksCount: data.bookmarksCount,
            }
          : state.currentArticle,
    }));
    return data;
  },
  toggleFollowAuthor: async (userId) => {
    const data = await toggleFollowRequest(userId);
    set((state) => ({
      currentArticle:
        state.currentArticle?.author?._id === userId
          ? { ...state.currentArticle, isFollowingAuthor: data.following }
          : state.currentArticle,
      feed: state.feed.map((item) =>
        item.author?._id === userId ? { ...item, isFollowingAuthor: data.following } : item
      ),
    }));
    return data;
  },
  addComment: async (payload) => {
    const data = await createCommentRequest(payload);
    set((state) => ({
      comments: [...state.comments, data.comment],
      currentArticle: state.currentArticle
        ? {
            ...state.currentArticle,
            commentsCount: (state.currentArticle.commentsCount || 0) + 1,
          }
        : state.currentArticle,
    }));
    return data.comment;
  },
  editComment: async (id, payload) => {
    const data = await updateCommentRequest(id, payload);
    set((state) => ({
      comments: state.comments.map((comment) => (comment._id === id ? data.comment : comment)),
    }));
    return data.comment;
  },
  removeComment: async (id) => {
    await deleteCommentRequest(id);
    set((state) => ({
      comments: state.comments.filter((comment) => comment._id !== id),
      currentArticle: state.currentArticle
        ? {
            ...state.currentArticle,
            commentsCount: Math.max((state.currentArticle.commentsCount || 1) - 1, 0),
          }
        : state.currentArticle,
    }));
  },
}));
