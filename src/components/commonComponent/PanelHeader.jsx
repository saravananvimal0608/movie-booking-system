import { useEffect, useState } from "react";
import { MdNotifications } from "react-icons/md";
import { getRole } from "../../common/getRole";
import { commonApi } from "../../common/instance";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const PanelHeader = ({ notificationCount = 0 }) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [theatres, setTheatres] = useState([]);
  const firstName = localStorage.getItem("firstName") || "User";
  const navigate = useNavigate();
  const role = getRole() || "USER";
  const isSuperAdmin = getRole() === "SUPER_ADMIN";


  const iconBtnClass =
    "flex items-center justify-center w-10 h-10 border-0 rounded-full bg-transparent text-xl text-[var(--color-text-secondary)] cursor-pointer transition-colors duration-200 hover:bg-[var(--color-card-bg)] hover:text-[var(--color-text)]";


  const getAllTheatre = async () => {
    try {
      const res = await commonApi({ endpoint: "theatre/getAllTheatre" })
      setTheatres(res?.data?.data || [])
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to load theatres")
    }
  }

  useEffect(() => {
    if (!isSuperAdmin) return;
    getAllTheatre();
    window.addEventListener("theatre:updated", getAllTheatre);
    return () => window.removeEventListener("theatre:updated", getAllTheatre);
  }, [])

  const pendingCount = isSuperAdmin ? theatres.filter(t => t.status === "PENDING").length : notificationCount;
  return (
    <header className="h-16 px-6 flex items-center justify-between bg-[var(--color-header-bg)] border-b border-[var(--color-border)]">
      <div className="flex items-center gap-3.5">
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

        {role === "SUPER_ADMIN" &&
          <button
            className={`${iconBtnClass} relative`}
            aria-label="Notifications"
            onClick={() => {
              if (pendingCount > 0) {
                navigate('/admin/theatres');
              }
            }}
          >
            <MdNotifications />
            {pendingCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-lg bg-[var(--color-error)] text-white text-[0.65rem] font-bold flex items-center justify-center">
                {pendingCount}
              </span>
            )}
          </button>
        }
        <div className="w-10 h-10 rounded-full bg-[var(--color-primary)] text-white text-sm font-bold flex items-center justify-center">
          {firstName.charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  );
};

export default PanelHeader;
