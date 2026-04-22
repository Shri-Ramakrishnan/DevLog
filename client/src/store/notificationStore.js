import { create } from "zustand";
import {
  fetchNotificationsRequest,
  markNotificationsReadRequest,
} from "../api/notificationApi";

export const useNotificationStore = create((set) => ({
  notifications: [],
  unreadCount: 0,
  loadNotifications: async () => {
    const data = await fetchNotificationsRequest();
    set({
      notifications: data.notifications,
      unreadCount: data.notifications.filter((item) => !item.isRead).length,
    });
  },
  markAllRead: async () => {
    await markNotificationsReadRequest();
    set((state) => ({
      notifications: state.notifications.map((item) => ({ ...item, isRead: true })),
      unreadCount: 0,
    }));
  },
}));
