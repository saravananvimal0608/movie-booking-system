import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { MdLocalMovies, MdLogout, MdChevronLeft, MdChevronRight } from "react-icons/md";
import { getRole } from "../../common/getRole";
import { MENU_ITEMS, ROLE_TITLES } from "./sidebarMenu";

const SideBar = ({ role }) => {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const activeRole = role || getRole();
  const items = MENU_ITEMS[activeRole] || [];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("firstName");
    toast.success("Logged out successfully");
    navigate("/login");
  };

  const itemClass = ({ isActive }) =>
    `flex items-center gap-3 px-3.5 py-3 rounded-lg text-sm font-medium no-underline whitespace-nowrap transition-colors duration-200 ${
      collapsed ? "justify-center gap-0" : ""
    } ${
      isActive
        ? "bg-[var(--color-card-bg)] text-[var(--color-primary)]"
        : "text-[var(--color-text-secondary)] hover:bg-[var(--color-card-bg)] hover:text-[var(--color-text)]"
    }`;

  return (
    <aside
      className={`sticky top-0 self-start h-screen shrink-0 bg-[var(--color-secondary-bg)] flex flex-col p-3.5 transition-all duration-200 ${
        collapsed ? "w-[78px]" : "w-[250px]"
      }`}
    >
      <div className="pb-4">
        <div
          className={`flex items-center gap-2.5 bg-[var(--color-header-bg)] rounded-xl px-4 py-3.5 ${
            collapsed ? "justify-center gap-0 px-0" : ""
          }`}
        >
          <MdLocalMovies className="text-2xl text-[var(--color-primary)] shrink-0" />
          {!collapsed && (
            <span className="text-base font-bold tracking-wide text-[var(--color-text)] whitespace-nowrap">
              {ROLE_TITLES[activeRole] || "CineBook"}
            </span>
          )}
        </div>
      </div>

      <ul className="list-none m-0 p-0 flex-1 flex flex-col gap-1.5 overflow-y-auto sidebar-scroll">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.path}>
              <NavLink to={item.path} end title={item.label} className={itemClass}>
                <span className="text-lg w-[22px] shrink-0 flex items-center justify-center">
                  <Icon />
                </span>
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            </li>
          );
        })}
      </ul>

      <div className="pt-3.5 flex flex-col gap-1.5">
        <button
          onClick={handleLogout}
          title="Logout"
          className={`flex items-center gap-3 w-full px-3.5 py-3 border-0 rounded-lg bg-transparent text-sm font-medium text-[var(--color-text-secondary)] cursor-pointer whitespace-nowrap transition-colors duration-200 hover:bg-[var(--color-card-bg)] hover:text-[var(--color-error)] ${
            collapsed ? "justify-center gap-0" : ""
          }`}
        >
          <span className="text-lg w-[22px] shrink-0 flex items-center justify-center">
            <MdLogout />
          </span>
          {!collapsed && <span>Logout</span>}
        </button>
        <button
          onClick={() => setCollapsed((prev) => !prev)}
          title={collapsed ? "Expand" : "Collapse"}
          className="flex items-center justify-center w-full px-3.5 py-3 border-0 rounded-lg bg-transparent text-sm font-medium text-[var(--color-text-muted)] cursor-pointer transition-colors duration-200 hover:bg-[var(--color-card-bg)] hover:text-[var(--color-text)]"
        >
          {collapsed ? <MdChevronRight className="text-lg" /> : <MdChevronLeft className="text-lg" />}
        </button>
      </div>
    </aside>
  );
};

export default SideBar;
