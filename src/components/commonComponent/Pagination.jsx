import { MdChevronLeft, MdChevronRight } from "react-icons/md";

/**
 * Pagination — reusable page footer
 *
 * Props:
 *   page       — current page (1-based)
 *   totalPages — total number of pages
 *   onChange   — (page) => void
 *   total      — total item count (for "Showing X–Y of Z")
 *   perPage    — items per page
 *   className  — extra classes on the wrapper
 */
const Pagination = ({ page, totalPages, onChange, total, perPage, className = "" }) => {
    if (totalPages <= 1) return null;

    const safePage = Math.min(Math.max(1, page), totalPages);
    const start = (safePage - 1) * perPage + 1;
    const end = Math.min(safePage * perPage, total);

    const pageNumbers = [];
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || Math.abs(i - safePage) <= 2) pageNumbers.push(i);
    }

    const btnBase =
        "w-8 h-8 rounded-lg text-xs font-semibold cursor-pointer transition-colors border flex items-center justify-center bg-transparent border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-card-bg)] disabled:opacity-40 disabled:cursor-not-allowed";

    return (
        <div className={`flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-t border-[var(--color-border)] bg-[var(--color-secondary-bg)] ${className}`}>
            <span className="text-xs text-[var(--color-text-muted)]">
                Showing {start}–{end} of {total}
            </span>
            <div className="flex items-center gap-1">
                <button onClick={() => onChange(safePage - 1)} disabled={safePage === 1} className={btnBase} aria-label="Previous page">
                    <MdChevronLeft />
                </button>
                {pageNumbers.map((n, i) => (
                    <span key={n} className="flex items-center">
                        {i > 0 && n - pageNumbers[i - 1] > 1 && (
                            <span className="px-1 text-xs text-[var(--color-text-muted)]">…</span>
                        )}
                        <button
                            onClick={() => onChange(n)}
                            className={`w-8 h-8 rounded-lg text-xs font-semibold cursor-pointer transition-colors border
                                ${n === safePage
                                    ? "bg-[var(--color-primary)] border-[var(--color-primary)] text-white"
                                    : "bg-transparent border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-card-bg)]"
                                }`}
                        >
                            {n}
                        </button>
                    </span>
                ))}
                <button onClick={() => onChange(safePage + 1)} disabled={safePage === totalPages} className={btnBase} aria-label="Next page">
                    <MdChevronRight />
                </button>
            </div>
        </div>
    );
};

export default Pagination;
