import React, { useState, useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useLogout } from "../hooks/useLogout";
import { useAuthContext } from "../hooks/useAuthContext";
import { AeroLogo, MenuIcon, CloseIcon, LogoutIcon } from "./Icons";

const Navbar = () => {
  const { logout } = useLogout();
  const { user } = useAuthContext();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  const toggleMenu = () => setIsMenuOpen((prev) => !prev);
  const closeMenu = () => setIsMenuOpen(false);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen]);

  const handleLogout = () => {
    logout();
    closeMenu();
  };

  const displayName = user
    ? user.name || (user.email ? user.email.split("@")[0] : "Pilot")
    : "";
  const initials = displayName
    ? displayName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase() || "AC"
    : "AC";

  const isFormActive = location.pathname === "/" || location.pathname === "/form";

  return (
    <>
      <header className="site-header">
        <div className="nav-inner">
          <Link to="/" onClick={closeMenu} className="brand-lockup">
            <span className="brand-mark">
              <AeroLogo size={18} />
            </span>
            <span className="brand-text">
              <span className="brand-title">Pilot Portal</span>
              <span className="brand-club">AEROCLUB NITTE</span>
            </span>
          </Link>

          {user && (
            <nav className="desktop-nav-links" aria-label="Primary Navigation">
              <NavLink
                to="/home"
                className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
              >
                Home
              </NavLink>
              <NavLink
                to="/form"
                className={() => `nav-link ${isFormActive ? "active" : ""}`}
              >
                Form
              </NavLink>
              <NavLink
                to="/history"
                className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
              >
                History
              </NavLink>
            </nav>
          )}

          <div className="desktop-nav-actions">
            {user ? (
              <>
                <div className="user-pill" title={user.email || displayName}>
                  <span className="user-pill-avatar" aria-hidden="true">
                    {initials}
                  </span>
                  <span className="user-pill-name">{displayName}</span>
                </div>
                <button
                  type="button"
                  className="btn-pill-ghost btn-pill-danger-ghost"
                  onClick={handleLogout}
                >
                  <LogoutIcon size={15} />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className={
                    location.pathname === "/login" ? "btn-pill-primary" : "btn-pill-ghost"
                  }
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className={
                    location.pathname === "/signup" ? "btn-pill-primary" : "btn-pill-ghost"
                  }
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="hamburger-btn"
            onClick={toggleMenu}
            aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <CloseIcon size={19} /> : <MenuIcon size={19} />}
          </button>
        </div>
      </header>

      {/* Mobile Backdrop */}
      <div
        className={`mobile-backdrop ${isMenuOpen ? "open" : ""}`}
        onClick={closeMenu}
        aria-hidden="true"
      />

      {/* Mobile Hamburger Drawer */}
      <nav
        className={`mobile-drawer ${isMenuOpen ? "open" : ""}`}
        aria-label="Mobile Navigation"
      >
        <div className="mobile-drawer-head">
          <Link to="/" onClick={closeMenu} className="brand-lockup">
            <span className="brand-mark">
              <AeroLogo size={18} />
            </span>
            <span className="brand-text">
              <span className="brand-title">Pilot Portal</span>
            </span>
          </Link>

          <button
            type="button"
            className="hamburger-btn"
            onClick={closeMenu}
            aria-label="Close navigation menu"
          >
            <CloseIcon size={19} />
          </button>
        </div>

        <div className="mobile-drawer-links">
          {user ? (
            <>
              <NavLink
                to="/home"
                onClick={closeMenu}
                className={({ isActive }) =>
                  `mobile-drawer-link ${isActive ? "active" : ""}`
                }
              >
                Home
              </NavLink>
              <NavLink
                to="/form"
                onClick={closeMenu}
                className={() => `mobile-drawer-link ${isFormActive ? "active" : ""}`}
              >
                Form
              </NavLink>
              <NavLink
                to="/history"
                onClick={closeMenu}
                className={({ isActive }) =>
                  `mobile-drawer-link ${isActive ? "active" : ""}`
                }
              >
                History
              </NavLink>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                onClick={closeMenu}
                className={({ isActive }) =>
                  `mobile-drawer-link ${isActive ? "active" : ""}`
                }
              >
                Login
              </NavLink>
              <NavLink
                to="/signup"
                onClick={closeMenu}
                className={({ isActive }) =>
                  `mobile-drawer-link ${isActive ? "active" : ""}`
                }
              >
                Sign Up
              </NavLink>
            </>
          )}
        </div>

        {user && (
          <div className="mobile-drawer-footer">
            <div className="user-pill" style={{ maxWidth: "100%", padding: "6px 12px 6px 6px" }}>
              <span className="user-pill-avatar" aria-hidden="true">
                {initials}
              </span>
              <span className="user-pill-name">
                {displayName} {user.email ? `(${user.email})` : ""}
              </span>
            </div>
            <button
              type="button"
              className="btn-pill-ghost btn-pill-danger-ghost"
              onClick={handleLogout}
              style={{ width: "100%" }}
            >
              <LogoutIcon size={15} />
              <span>Logout</span>
            </button>
          </div>
        )}
      </nav>
    </>
  );
};

export default Navbar;
