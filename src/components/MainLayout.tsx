import { Outlet, useLocation, NavLink } from "react-router-dom";

const tabs = [
  { to: "/", label: "首页", end: true, icon: "⌂" },
  { to: "/wardrobe", label: "衣橱", icon: "◎" },
  { to: "/pet", label: "宠物", icon: "🐾" },
  { to: "/community", label: "社区", icon: "✦" },
  { to: "/profile", label: "我的", icon: "☺" },
];

export function MainLayout() {
  const loc = useLocation();
  const hideTab =
    loc.pathname.startsWith("/wardrobe/add") ||
    (loc.pathname.startsWith("/wardrobe/") && loc.pathname !== "/wardrobe");

  return (
    <div className="phone-frame">
      <div className="app-shell main-scroll">
        <Outlet />
      </div>
      {!hideTab && (
        <nav className="tab-bar" aria-label="主导航">
          {tabs.map((t) => (
            <NavLink
              key={t.to}
              to={t.to}
              end={t.end}
              className={({ isActive }) =>
                `tab-bar__item ${isActive ? "tab-bar__item--active" : ""}`
              }
            >
              <span className="tab-bar__icon" aria-hidden>
                {t.icon}
              </span>
              <span className="tab-bar__label">{t.label}</span>
            </NavLink>
          ))}
        </nav>
      )}
    </div>
  );
}
