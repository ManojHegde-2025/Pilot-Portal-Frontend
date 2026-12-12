import React, { useState, useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useLogout } from "../hooks/useLogout";
import { useAuthContext } from "../hooks/useAuthContext";
import {
  AeroLogo,
  DashboardIcon,
  FlightFormIcon,
  HistoryIcon,
  LogoutIcon,
  MenuIcon,
  CloseIcon,
  PlusIcon,
} from "./Icons";

const ROUTE_META = {
  "/home": { title: "Dashboard", breadcrumb: "AeroClub NITTE / Flight Analytics Overview" },
  "/": { title: "Log Flight", breadcrumb: "AeroClub NITTE / Pre-Flight & Post-Flight Entry" },
  "/form": { title: "Log Flight", breadcrumb: "AeroClub NITTE / Pre-Flight & Post-Flight Entry" },
  "/history": { title: "Flight History", breadcrumb: "AeroClub NITTE / Sortie Archive & Editing" },
};

const Navbar = () => {
  const { logout } = useLogout();
  const { user } = useAuthContext();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  const closeMenu = () => setIsMenuOpen(false);
  const toggleMenu = () => setIsMenuOpen((prev) => !prev);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    closeMenu();
  };

  if (!user) {
    return (
      <header className="auth-topbar">
        <Link to="/login" className="brand-lockup" style={{ padding: 0 }}>
          <span className="brand-mark">
            <AeroLogo size={20} />
          </span>
          <span className="brand-text">
            <span className="brand-title">AeroClub NITTE</span>
            <span className="brand-org">Pilot Portal</span>
          </span>
        </Link>

        <nav className="auth-topbar-links" aria-label="Authentication Navigation">
          <Link
            to="/login"
            className={location.pathname === "/login" ? "btn-primary" : "btn-secondary"}
          >
            Login
          </Link>
          <Link
            to="/signup"
            className={location.pathname === "/signup" ? "btn-primary" : "btn-secondary"}
          >
            Sign Up
          </Link>
        </nav>
      </header>
    );
  }

  const displayName = user.name || (user.email ? user.email.split("@")[0] : "Pilot");
  const initials =
    displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "AC";

  const isFormRoute = location.pathname === "/" || location.pathname === "/form";
  const pageMeta = ROUTE_META[location.pathname] || {
    title: "Pilot Portal",
    breadcrumb: "AeroClub NITTE / Operations",
  };

  return (
    <>
      {/* Mobile Backdrop */}
      <div
        className={`sidebar-backdrop ${isMenuOpen ? "visible" : ""}`}
        onClick={closeMenu}
        aria-hidden="true"
      />

      {/* Fixed Vertical Sidebar */}
      <aside className={`sidebar ${isMenuOpen ? "open" : ""}`} aria-label="Primary Sidebar">
        <div className="sidebar-top">
          <div className="sidebar-header-row">
            <Link to="/home" onClick={closeMenu} className="brand-lockup">
              <span className="brand-mark">
                <AeroLogo size={19} />
              </span>
              <span className="brand-text">
                <span className="brand-title">AeroClub NITTE</span>
                <span className="brand-org">Pilot Portal</span>
              </span>
            </Link>

            <button
              type="button"
              className="sidebar-close-btn"
              onClick={closeMenu}
              aria-label="Close navigation"
            >
              <CloseIcon size={16} />
            </button>
          </div>

          <div>
            <div className="sidebar-section-label">Operations</div>
            <nav className="sidebar-nav">
              <NavLink
                to="/home"
                onClick={closeMenu}
                className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
              >
                <span className="nav-icon">
                  <DashboardIcon size={17} />
                </span>
                <span>Dashboard</span>
              </NavLink>

              <NavLink
                to="/form"
                onClick={closeMenu}
                className={() => `nav-item ${isFormRoute ? "active" : ""}`}
              >
                <span className="nav-icon">
                  <FlightFormIcon size={17} />
                </span>
                <span>Log Flight</span>
              </NavLink>

              <NavLink
                to="/history"
                onClick={closeMenu}
                className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
              >
                <span className="nav-icon">
                  <HistoryIcon size={17} />
                </span>
                <span>Flight History</span>
              </NavLink>
            </nav>
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="user-panel">
            <div className="user-avatar" aria-hidden="true">
              {initials}
            </div>
            <div className="user-meta">
              <div className="user-name">{displayName}</div>
              {user.email && <div className="user-email">{user.email}</div>}
            </div>
          </div>

          <button type="button" className="logout-button" onClick={handleLogout}>
            <LogoutIcon size={16} />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      {/* Top Navigation Bar */}
      <header className="topbar">
        <div className="topbar-left">
          <button
            type="button"
            className="mobile-menu-trigger"
            onClick={toggleMenu}
            aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <CloseIcon size={18} /> : <MenuIcon size={18} />}
          </button>

          <div className="topbar-title-group">
            <h1 className="topbar-title">{pageMeta.title}</h1>
            <span className="topbar-breadcrumb">{pageMeta.breadcrumb}</span>
          </div>
        </div>

        <div className="topbar-right">
          {!isFormRoute && (
            <Link to="/form" className="btn-primary">
              <PlusIcon size={14} />
              <span>Log Flight</span>
            </Link>
          )}
          <div className="topbar-user-pill" title={user.email || displayName}>
            <span className="topbar-user-avatar" aria-hidden="true">
              {initials}
            </span>
            <span className="topbar-user-name">{displayName}</span>
          </div>
        </div>
      </header>
    </>
  );
};

export default Navbar;
