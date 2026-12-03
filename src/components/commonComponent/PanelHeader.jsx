import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MdArrowBack, MdSearch, MdNotifications } from "react-icons/md";
import { getRole } from "../../common/getRole";

const PanelHeader = ({ notificationCount = 0 }) => {
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);

  const firstName = localStorage.getItem("firstName") || "User";
  const role = getRole() || "USER";

  const iconBtnClass =
    "flex items-center justify-center w-10 h-10 border-0 rounded-full bg-transparent text-xl text-[var(--color-text-secondary)] cursor-pointer transition-colors duration-200 hover:bg-[var(--color-card-bg)] hover:text-[var(--color-text)]";

  return (
    <header className="h-16 px-6 flex items-center justify-between bg-[var(--color-header-bg)] border-b border-[var(--color-border)]">
      <div className="flex items-center gap-3.5">
        <button className={iconBtnClass} onClick={() => navigate(-1)} aria-label="Go back">
          <MdArrowBack />
        </button>
        <button
          className={iconBtnClass}
          onClick={() => setSearchOpen((prev) => !prev)}
          aria-label="Search"
        >
          <MdSearch />
        </button>
        {searchOpen && (
          <input
            type="text"
            placeholder="Search..."
            autoFocus
            onBlur={() => setSearchOpen(false)}
            className="w-56 px-4 py-2 rounded-full bg-[var(--color-secondary-bg)] border border-[var(--color-border)] text-sm text-[var(--color-text)] placeholder-[var(--color-text-muted)] outline-none focus:border-[var(--color-primary)] transition-colors duration-200"
          />
        )}
      </div>

      <div className="flex items-center gap-3.5">
        <div className="flex flex-col items-end leading-tight">
          <span className="text-sm font-semibold text-[var(--color-text)]">{firstName}</span>
          <span className="text-xs text-[var(--color-text-muted)]">({role})</span>
        </div>
        <button className={`${iconBtnClass} relative`} aria-label="Notifications">
          <MdNotifications />
          {notificationCount > 0 && (
            <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-lg bg-[var(--color-error)] text-white text-[0.65rem] font-bold flex items-center justify-center">
              {notificationCount}
            </span>
          )}
        </button>
        <div className="w-10 h-10 rounded-full bg-[var(--color-primary)] text-white text-sm font-bold flex items-center justify-center">
          {firstName.charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  );
};

export default PanelHeader;
