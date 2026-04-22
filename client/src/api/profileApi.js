import api from "./axios";

export const fetchProfile = async (username) => {
  const { data } = await api.get(`/profiles/${username}`);
  return data;
};

export const fetchCurrentProfile = async () => {
  const { data } = await api.get("/profiles/me");
  return data;
};

export const updateProfileRequest = async (formData) => {
  const { data } = await api.put("/profiles/me", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
};
