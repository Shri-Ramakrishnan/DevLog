import api from "./axios";

export const fetchNotificationsRequest = async () => {
  const { data } = await api.get("/notifications");
  return data;
};

export const markNotificationsReadRequest = async () => {
  const { data } = await api.post("/notifications/read");
  return data;
};
