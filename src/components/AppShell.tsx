import { NavLink, Outlet } from "react-router-dom";
import { AddressBookIcon, MoonIcon, UserCircleIcon, SignOutIcon, SquaresFourIcon, SunIcon, UsersThreeIcon, HouseLineIcon } from "@phosphor-icons/react";
import { useAuth } from "../auth/AuthContext";
import { useTheme } from "../hooks/useTheme";

const APP_NAME = "PatternX"; // TODO: rename

// Add a tab here and a matching <Route> in App.tsx
const TABS = [
  { to: "/home", label: "Home", Icon: HouseLineIcon },
  { to: "/leads", label: "Leads", Icon: AddressBookIcon },
  { to: "/team", label: "Team", Icon: UsersThreeIcon },
  { to: "/account", label: "Account", Icon: UserCircleIcon },
];

export default function AppShell() {
  const { signOut } = useAuth();
  const { theme, toggle } = useTheme();

  return (
    <div className="shell">
      <nav className="nav" aria-label="Main">
        <div className="nav__brand">{APP_NAME}</div>
        {TABS.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to} className="nav__link">
            <Icon size={24} weight="duotone" aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="shell__content">
        <header className="topbar">
          <span className="topbar__title">{APP_NAME}</span>
          <div className="topbar__actions">
            <button
              className="button button--icon"
              onClick={toggle}
              aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            >
              {theme === "dark" ? <SunIcon size={20} aria-hidden="true" /> : <MoonIcon size={20} aria-hidden="true" />}
            </button>
            <button className="button button--icon" onClick={signOut} aria-label="Log out">
              <SignOutIcon size={20} aria-hidden="true" />
            </button>
          </div>
        </header>
        <main className="shell__main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}