import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { MdLocalMovies } from "react-icons/md";
import { getRole } from "../common/getRole";

const navLinkClass = ({ isActive }) =>
  `text-sm font-medium transition-colors duration-200 ${isActive
    ? "text-[var(--color-primary)]"
    : "text-[var(--color-text-secondary)] hover:text-[var(--color-text)]"
  }`;

const Navbar = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const token = localStorage.getItem("token");
  const firstName = localStorage.getItem("firstName");
  const role = getRole();


  

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleProfileClick = () => {
    if (!token) {
      navigate("/login");
      return;
    }
    setDropdownOpen((prev) => !prev);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("firstName");
    setDropdownOpen(false);
    toast.success("Logged out successfully");
    navigate("/");
  };

  const closeMenus = () => {
    setMenuOpen(false);
    setDropdownOpen(false);
  };

  const dropdownItemClass =
    "block w-full px-4 py-3 text-left text-sm text-[var(--color-text)] hover:bg-[var(--color-secondary-bg)] transition-colors duration-200";

  return (
    <nav className="sticky top-0 z-50 bg-[var(--color-header-bg)] border-b border-[var(--color-border)]">
      <div className="max-w-7xl mx-auto h-16 px-6 flex items-center justify-between">
        <Link
          to="/"
          onClick={closeMenus}
          className="flex items-center gap-2 text-xl font-bold text-[var(--color-text)] no-underline"
        >
          <MdLocalMovies className="text-2xl text-[var(--color-primary)]" />
          CineBook
        </Link>

        <ul
          className={`${menuOpen ? "flex" : "hidden"
            } absolute md:static top-16 left-0 right-0 flex-col md:flex-row md:flex items-stretch md:items-center gap-0 md:gap-7 list-none m-0 p-0 bg-[var(--color-header-bg)] md:bg-transparent border-b border-[var(--color-border)] md:border-0`}
        >
          <li className="px-6 py-3.5 md:p-0 border-t border-[var(--color-border)] md:border-0">
            <NavLink to="/" end onClick={closeMenus} className={navLinkClass}>
              Home
            </NavLink>
          </li>
          <li className="px-6 py-3.5 md:p-0 border-t border-[var(--color-border)] md:border-0">
            <NavLink to="/movies" onClick={closeMenus} className={navLinkClass}>
              Movies
            </NavLink>
          </li>
          {token && (
            <li className="px-6 py-3.5 md:p-0 border-t border-[var(--color-border)] md:border-0">
              <NavLink to="/bookings" onClick={closeMenus} className={navLinkClass}>
                Bookings
              </NavLink>
            </li>
          )}
          {role === "TheatreOwner" && (
            <li className="px-6 py-3.5 md:p-0 border-t border-[var(--color-border)] md:border-0">
              <NavLink to="/theatre" onClick={closeMenus} className={navLinkClass}>
                Theatre
              </NavLink>
            </li>
          )}
          {role === "SUPER_ADMIN" && (
            <li className="px-6 py-3.5 md:p-0 border-t border-[var(--color-border)] md:border-0">
              <NavLink to="/admin" onClick={closeMenus} className={navLinkClass}>
                Admin Dashboard
              </NavLink>
            </li>
          )}
        </ul>

        <div className="flex items-center gap-4">
          {token && firstName && (
            <span className="hidden sm:block text-sm text-[var(--color-text-secondary)]">
              Hi, {firstName}
            </span>
          )}

          <div className="relative" ref={dropdownRef}>
            <button
              onClick={handleProfileClick}
              aria-label="Profile"
              className="flex items-center justify-center w-10 h-10 rounded-full border border-[var(--color-border)] bg-[var(--color-card-bg)] text-[var(--color-text)] cursor-pointer transition-colors duration-200 hover:border-[var(--color-primary)]"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </button>

            {token && dropdownOpen && (
              <div className="absolute right-0 top-[calc(100%+10px)] w-44 bg-[var(--color-card-bg)] border border-[var(--color-border)] rounded-lg shadow-xl overflow-hidden">
                <Link to="/profile" onClick={closeMenus} className={dropdownItemClass}>
                  My Profile
                </Link>
                <Link to="/bookings" onClick={closeMenus} className={dropdownItemClass}>
                  My Bookings
                </Link>
                {role === "TheatreOwner" && (
                  <Link to="/theatre" onClick={closeMenus} className={dropdownItemClass}>
                    Add Theatre
                  </Link>
                )}
                {role === "SUPER_ADMIN" && (
                  <Link to="/admin" onClick={closeMenus} className={dropdownItemClass}>
                    Admin Dashboard
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className={`${dropdownItemClass} text-[var(--color-error)] bg-transparent border-0 cursor-pointer`}
                >
                  Logout
                </button>
              </div>
            )}
          </div>

          <button
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Menu"
            className="md:hidden bg-transparent border-0 text-[var(--color-text)] text-xl cursor-pointer"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
