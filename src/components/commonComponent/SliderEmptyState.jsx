import { MdMovieFilter } from "react-icons/md";

/**
 * SliderEmptyState
 * Props:
 *   title    — section title to still show the header
 *   message  — custom message (optional)
 *   variant  — "portrait" (2/3 ratio) | "landscape" (h-52)
 */
const SliderEmptyState = ({ title, message = "No movies available right now. Check back soon!", variant = "portrait" }) => {
    const skeletons = [1, 2, 3, 4, 5];

    return (
        <div className="w-full">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-[var(--user-text-secondary)] m-0">{title}</h2>
            </div>

            {/* Skeleton cards */}
            <div className="relative overflow-hidden">
                <div className={`grid gap-4 ${variant === "landscape" ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"}`}>
                    {skeletons.map(i => (
                        <div key={i}
                            className={`rounded-xl bg-[var(--user-bg)] border border-[var(--user-text-secondary)]/10 animate-pulse overflow-hidden
                                ${variant === "landscape" ? "h-52" : "aspect-[2/3]"}`}
                        >
                            <div className="w-full h-full bg-gradient-to-br from-[var(--user-text-secondary)]/10 to-[var(--user-text-secondary)]/5" />
                        </div>
                    ))}
                </div>

                {/* Centered overlay message */}
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[var(--user-bg-primary)]/70 backdrop-blur-[2px] rounded-xl">
                    <div className="flex flex-col items-center gap-3 text-center px-6">
                        <div className="w-14 h-14 rounded-full bg-[var(--user-bg)] border border-[var(--user-text-secondary)]/15 flex items-center justify-center">
                            <MdMovieFilter className="text-2xl text-[#F84464]" />
                        </div>
                        <p className="text-sm font-semibold text-[var(--user-text-secondary)] m-0">
                            {message}
                        </p>
                        <p className="text-xs text-[var(--user-text-secondary)]/50 m-0">
                            New shows are added regularly
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SliderEmptyState;
