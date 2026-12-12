import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  MdSearch,
  MdLocationOn,
  MdKeyboardArrowDown,
  MdPerson,
} from "react-icons/md";
import { getRole } from "../common/getRole";
import { useCity } from "../context/CityContext";
import toast from "react-hot-toast";


const Navbar = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [cityOpen, setCityOpen] = useState(false);
  const { city, changeCity, changeByLocation } = useCity();

  const handleUseLocation = () => {
    if (!navigator.geolocation) return toast.error("Geolocation not supported");
    navigator.geolocation.getCurrentPosition(
      (pos) => { changeByLocation(pos.coords.latitude, pos.coords.longitude); setCityOpen(false); },
      () => toast.error("Unable to get location")
    );
  };
  const [search, setSearch] = useState("");
  const dropdownRef = useRef(null);
  const cityRef = useRef(null);

  const token = localStorage.getItem("token");
  const firstName = localStorage.getItem("firstName");
  const role = getRole();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropdownOpen(false);
      if (cityRef.current && !cityRef.current.contains(e.target)) setCityOpen(false);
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

  const handleSearch = (e) => {
    e.preventDefault();
    // wire to a results page later
  };

  const closeMenus = () => {
    setMenuOpen(false);
    setDropdownOpen(false);
    setCityOpen(false);
  };

  const dropdownItemClass =
    "block w-full px-4 py-3 text-left text-sm text-[var(--user-text-secondary)] no-underline hover:bg-[var(--user-bg)] transition-colors duration-200";

  return (
    <nav className="sticky top-0 z-50 bg-[var(--user-bg)] border-b border-[#E2D2BF] shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-4 h-16">

        {/* Logo */}
        <Link to="/" onClick={closeMenus} className="shrink-0 no-underline text-2xl font-bold tracking-tight">
          <span className="text-[var(--user-text-secondary)]">cine</span>
          <span className="text-[#F84464] italic">book</span>
        </Link>

        {/* Search — desktop */}
        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-2xl mx-auto">
          <div className="relative w-full">
            <MdSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lg text-[var(--user-text-secondary)]/60" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for Movies, Events, Plays, Sports and Activities"
              className="w-full pl-10 pr-4 py-2.5 rounded-md bg-white border-0 text-sm text-[var(--user-text-secondary)] placeholder-[var(--user-text-secondary)]/50 outline-none shadow-sm focus:ring-2 focus:ring-[#F84464]/40 transition-shadow"
            />
          </div>
        </form>

        {/* Right side */}
        <div className="flex items-center gap-3 sm:gap-5 ml-auto shrink-0">

          {/* Profile */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={handleProfileClick}
              className="flex items-center gap-2 bg-transparent border-0 cursor-pointer group"
            >
              <span className="w-9 h-9 rounded-full bg-[#E2D2BF] flex items-center justify-center text-[var(--user-text-secondary)] group-hover:bg-[#F84464]/20 transition-colors">
                <MdPerson className="text-xl" />
              </span>
              <span className="hidden sm:block text-sm font-medium text-[var(--user-text-secondary)] group-hover:text-[#F84464] transition-colors">
                Hi, {token && firstName ? firstName : "Guest"}
              </span>
            </button>

            {token && dropdownOpen && (
              <div className="absolute right-0 top-[calc(100%+10px)] w-44 bg-white border border-[#E2D2BF] rounded-lg shadow-xl overflow-hidden py-1">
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

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Menu"
            className="md:hidden bg-transparent border-0 text-[var(--user-text-secondary)] text-xl cursor-pointer"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* Search — mobile */}
      {menuOpen && (
        <div className="md:hidden px-4 pb-3">
          <form onSubmit={handleSearch}>
            <div className="relative w-full">
              <MdSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lg text-[var(--user-text-secondary)]/60" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search for Movies, Events, Plays and Activities"
                className="w-full pl-10 pr-4 py-2.5 rounded-md bg-white border-0 text-sm text-[var(--user-text-secondary)] placeholder-[var(--user-text-secondary)]/50 outline-none shadow-sm focus:ring-2 focus:ring-[#F84464]/40"
              />
            </div>
          </form>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
