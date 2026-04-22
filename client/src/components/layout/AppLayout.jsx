import { Outlet } from "react-router-dom";
import { useEffect } from "react";
import Header from "./Header";
import Sidebar from "./Sidebar";
import RightPanel from "./RightPanel";
import { useArticleStore } from "../../store/articleStore";
import { useNotificationStore } from "../../store/notificationStore";
import { useAuthStore } from "../../store/authStore";

const AppLayout = () => {
  const trending = useArticleStore((state) => state.trending);
  const loadTrending = useArticleStore((state) => state.loadTrending);
  const loadNotifications = useNotificationStore((state) => state.loadNotifications);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    loadTrending();
  }, [loadTrending]);

  useEffect(() => {
    if (user) {
      loadNotifications();
    }
  }, [user, loadNotifications]);

  return (
    <div className="min-h-screen">
      <Header />
      <main className="container-shell app-main-grid">
        <Sidebar />
        <section className="app-content-shell min-w-0">
          <Outlet />
        </section>
        <RightPanel trending={trending} />
      </main>
    </div>
  );
};

export default AppLayout;
