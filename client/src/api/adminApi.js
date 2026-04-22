import api from "./axios";

export const fetchAdminDashboard = async () => {
  const { data } = await api.get("/admin");
  return data;
};

export const banUserRequest = async (userId, isBanned) => {
  const { data } = await api.patch(`/admin/users/${userId}/ban`, { isBanned });
  return data;
};

export const deleteAnyArticleRequest = async (articleId) => {
  const { data } = await api.delete(`/admin/articles/${articleId}`);
  return data;
};

export const deleteAnyCommentRequest = async (commentId) => {
  const { data } = await api.delete(`/admin/comments/${commentId}`);
  return data;
};
