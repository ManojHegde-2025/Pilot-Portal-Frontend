import React, { useState, useEffect, useRef } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useLogout } from "../hooks/useLogout";
import { useAuthContext } from "../hooks/useAuthContext";
import aeroClubLogo from "../assets/aeroclub-logo.png";
import {
  MenuIcon,
  CloseIcon,
  LogoutIcon,
  ChevronDownIcon,
  UserIcon,
} from "./Icons";

const Navbar = () => {
  const { logout } = useLogout();
  const { user } = useAuthContext();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef(null);
  const location = useLocation();

  const toggleMenu = () => {
    setIsProfileOpen(false);
    setIsMenuOpen((prev) => !prev);
  };
  const closeMenu = () => setIsMenuOpen(false);

  const toggleProfile = () => {
    setIsMenuOpen(false);
    setIsProfileOpen((prev) => !prev);
  };
  const closeProfile = () => setIsProfileOpen(false);

  useEffect(() => {
    setIsMenuOpen(false);
    setIsProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsMenuOpen(false);
        setIsProfileOpen(false);
      }
    };
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setIsProfileOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    logout();
    closeMenu();
    closeProfile();
  };

  const registeredName =
    user && typeof user.name === "string" ? user.name.trim() : "";
  const displayName = user ? registeredName || "Pilot" : "";
  const initials = registeredName
    ? registeredName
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
            <span className="brand-mark brand-mark-image">
              <img src={aeroClubLogo} alt="AeroClub NITTE Logo" className="brand-logo-img" />
            </span>
            <span className="brand-text">
              <span className="brand-title">Pilot Portal</span>
              {/* <span className="brand-club">AEROCLUB NITTE</span> */}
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
              <NavLink
                to="/pilot-stats"
                className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
              >
                Pilot Stats
              </NavLink>
            </nav>
          )}

          <div className="nav-right-controls">
            {user ? (
              <div className="profile-menu-wrap" ref={profileRef}>
                <button
                  type="button"
                  className="profile-trigger"
                  onClick={toggleProfile}
                  aria-haspopup="menu"
                  aria-expanded={isProfileOpen}
                  aria-label="Open pilot profile menu"
                >
                  <span className="user-pill-avatar" aria-hidden="true">
                    {initials}
                  </span>
                  <span className="user-pill-name">{displayName}</span>
                  <span
                    className={`profile-chevron ${isProfileOpen ? "open" : ""}`}
                    aria-hidden="true"
                  >
                    <ChevronDownIcon size={14} />
                  </span>
                </button>

                <div
                  className={`profile-dropdown ${isProfileOpen ? "open" : ""}`}
                  role="menu"
                  aria-label="Account Menu"
                  aria-hidden={!isProfileOpen}
                >
                  <div className="profile-dropdown-header">
                    {registeredName && <div className="profile-dropdown-name">{registeredName}</div>}
                    {user.email && <div className="profile-dropdown-email">{user.email}</div>}
                  </div>

                  <NavLink
                    to="/account"
                    role="menuitem"
                    tabIndex={isProfileOpen ? 0 : -1}
                    onClick={closeProfile}
                    className={({ isActive }) =>
                      `profile-dropdown-item ${isActive ? "active" : ""}`
                    }
                  >
                    <UserIcon size={15} />
                    <span>My Account</span>
                  </NavLink>

                  <button
                    type="button"
                    role="menuitem"
                    tabIndex={isProfileOpen ? 0 : -1}
                    className="profile-dropdown-item danger"
                    onClick={handleLogout}
                  >
                    <LogoutIcon size={15} />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="desktop-auth-links">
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
              </div>
            )}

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
            <span className="brand-mark brand-mark-image">
              <img src={aeroClubLogo} alt="AeroClub NITTE Logo" className="brand-logo-img" />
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
              <NavLink
                to="/pilot-stats"
                onClick={closeMenu}
                className={({ isActive }) =>
                  `mobile-drawer-link ${isActive ? "active" : ""}`
                }
              >
                Pilot Stats
              </NavLink>
              <NavLink
                to="/account"
                onClick={closeMenu}
                className={({ isActive }) =>
                  `mobile-drawer-link ${isActive ? "active" : ""}`
                }
              >
                My Account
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
            <div style={{ padding: "2px 4px" }}>
              {registeredName && <div className="profile-dropdown-name">{registeredName}</div>}
              {user.email && <div className="profile-dropdown-email">{user.email}</div>}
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
