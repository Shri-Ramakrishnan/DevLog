import api from "./axios";

export const fetchFeed = async (params = {}) => {
  const { data } = await api.get("/articles", { params });
  return data;
};

export const fetchTrending = async () => {
  const { data } = await api.get("/articles/trending");
  return data;
};

export const fetchArticle = async (slug) => {
  const { data } = await api.get(`/articles/${slug}`);
  return data;
};

export const fetchMyArticles = async () => {
  const { data } = await api.get("/articles/me");
  return data;
};

export const fetchSavedArticles = async () => {
  const { data } = await api.get("/articles/saved");
  return data;
};

export const createArticleRequest = async (formData) => {
  const { data } = await api.post("/articles", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
};

export const updateArticleRequest = async (id, formData) => {
  const { data } = await api.put(`/articles/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
};

export const deleteArticleRequest = async (id) => {
  const { data } = await api.delete(`/articles/${id}`);
  return data;
};
