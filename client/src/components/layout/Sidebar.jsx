import { Compass, Flame, House, PlusCircle } from "lucide-react";
import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Home Feed", icon: House },
  { to: "/search", label: "Discover", icon: Compass },
  { to: "/editor", label: "Write", icon: PlusCircle },
  { to: "/?sort=trending", label: "Trending", icon: Flame },
];

const Sidebar = () => (
  <aside className="sidebar-shell">
    <div className="sidebar-fixed">
      <div className="panel p-4">
        <div className="mb-4 px-3">
          <p className="text-xs uppercase tracking-[0.28em] section-copy">Workspace</p>
          <p className="mt-2 font-heading text-2xl section-title">Navigate DevLog</p>
        </div>
        <nav className="space-y-2">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `sidebar-nav-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  </aside>
);

export default Sidebar;
