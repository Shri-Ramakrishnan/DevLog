import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useNotificationStore } from "../store/notificationStore";

const notificationCopy = {
  follow: "started following you",
  like: "liked your article",
  comment: "commented on your article",
};

const NotificationsPage = () => {
  const notifications = useNotificationStore((state) => state.notifications);
  const loadNotifications = useNotificationStore((state) => state.loadNotifications);
  const markAllRead = useNotificationStore((state) => state.markAllRead);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  return (
    <div className="space-y-6">
      <div className="panel flex flex-col gap-4 p-8 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.35em] text-orange-300">Inbox</p>
          <h1 className="mt-3 font-heading text-5xl section-title">Your notifications</h1>
        </div>
        <button type="button" className="btn-secondary" onClick={markAllRead}>
          Mark all as read
        </button>
      </div>

      <div className="space-y-4">
        {notifications.map((notification) => (
          <div
            key={notification._id}
            className={`panel p-5 ${notification.isRead ? "opacity-70" : "border-orange-400/20"}`}
          >
            <p className="text-sm leading-7 section-copy">
              <span className="font-medium section-title">{notification.actor?.name}</span>{" "}
              {notificationCopy[notification.type]}
              {notification.article ? (
                <>
                  {" "}
                  on{" "}
                  <Link to={`/article/${notification.article.slug}`} className="accent-text">
                    {notification.article.title}
                  </Link>
                </>
              ) : null}
            </p>
            <p className="mt-2 text-xs section-copy-muted">
              {new Date(notification.createdAt).toLocaleString()}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default NotificationsPage;
