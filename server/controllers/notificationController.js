import Notification from "../models/Notification.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ recipient: req.user._id })
    .populate("actor", "name username avatar")
    .populate("article", "title slug")
    .sort({ createdAt: -1 })
    .limit(50);

  res.json({ notifications });
});

export const markAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true });
  res.json({ message: "Notifications marked as read." });
});
