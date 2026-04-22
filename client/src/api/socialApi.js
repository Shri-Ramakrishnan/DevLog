import api from "./axios";

export const toggleFollowRequest = async (userId) => {
  const { data } = await api.post(`/social/follow/${userId}`);
  return data;
};

export const toggleLikeRequest = async (articleId) => {
  const { data } = await api.post(`/social/like/${articleId}`);
  return data;
};

export const toggleBookmarkRequest = async (articleId) => {
  const { data } = await api.post(`/social/bookmark/${articleId}`);
  return data;
};

export const createCommentRequest = async (payload) => {
  const { data } = await api.post("/comments", payload);
  return data;
};

export const updateCommentRequest = async (id, payload) => {
  const { data } = await api.put(`/comments/${id}`, payload);
  return data;
};

export const deleteCommentRequest = async (id) => {
  const { data } = await api.delete(`/comments/${id}`);
  return data;
};
