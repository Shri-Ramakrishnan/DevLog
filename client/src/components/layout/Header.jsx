import { Bell, Bookmark, Moon, PenSquare, Search, Shield, Sun, UserCircle2 } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { useNotificationStore } from "../../store/notificationStore";
import { useTheme } from "../../context/ThemeContext.jsx";

const Header = () => {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const unreadCount = useNotificationStore((state) => state.unreadCount);
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="topbar">
      <div className="container-shell flex items-center justify-between gap-4 py-4">
        <Link to="/" data-testid="site-logo" className="flex items-center gap-3">
          <div className="brand-mark">D</div>
          <div>
            <p className="font-heading text-2xl section-title">DevLog</p>
            <p className="text-xs uppercase tracking-[0.3em] section-copy">Stories with depth</p>
          </div>
        </Link>

        <div className="hidden flex-1 items-center justify-center md:flex">
          <button
            data-testid="header-search"
            type="button"
            onClick={() => navigate("/search")}
            className="input flex w-full max-w-xl items-center gap-3 rounded-full py-3"
          >
            <Search size={18} />
            Search by title, author, or tag
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="btn-ghost"
            aria-label="Toggle theme"
            onClick={toggleTheme}
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <NavLink to="/editor" data-testid="nav-editor" className="btn-ghost">
            <PenSquare size={18} />
          </NavLink>
          {user ? (
            <>
              <NavLink to="/bookmarks" data-testid="nav-bookmarks" className="btn-ghost">
                <Bookmark size={18} />
              </NavLink>
              <NavLink to="/notifications" data-testid="nav-notifications" className="btn-ghost relative">
                <Bell size={18} />
                {unreadCount > 0 ? (
                  <span className="notification-badge">
                    {unreadCount}
                  </span>
                ) : null}
              </NavLink>
              {user.role === "admin" ? (
                <NavLink to="/admin" data-testid="nav-admin" className="btn-ghost" aria-label="Admin console">
                  <Shield size={18} />
                </NavLink>
              ) : null}
              <NavLink to={`/u/${user.username}`} data-testid="nav-profile" className="btn-ghost">
                <UserCircle2 size={18} />
              </NavLink>
              <button data-testid="logout-button" type="button" className="btn-secondary py-2" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" data-testid="nav-login" className="btn-ghost">
                Log in
              </Link>
              <Link to="/signup" data-testid="nav-signup" className="btn-primary py-2">
                Join now
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
