import { useEffect, useRef, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { MdSearch, MdClose, MdMovieFilter } from "react-icons/md";
import { commonApi } from "../../common/instance";

const formatDate = (v) =>
    v ? new Date(v).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : null;

const SearchOverlay = ({ onClose }) => {
    const navigate = useNavigate();
    const inputRef = useRef(null);
    const [query, setQuery] = useState("");
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);
    const debounceRef = useRef(null);

    // focus input on mount
    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    // close on Escape
    useEffect(() => {
        const handler = (e) => { if (e.key === "Escape") onClose(); };
        document.addEventListener("keydown", handler);
        return () => document.removeEventListener("keydown", handler);
    }, [onClose]);

    // lock body scroll
    useEffect(() => {
        document.body.style.overflow = "hidden";
        return () => { document.body.style.overflow = ""; };
    }, []);

    const fetchMovies = useCallback(async (q) => {
        setLoading(true);
        setSearched(true);
        try {
            const params = q.trim() ? { search: q.trim() } : {};
            const res = await commonApi({ endpoint: "movie/allUsers", params });
            setMovies(res.data.data || []);
        } catch {
            setMovies([]);
        } finally {
            setLoading(false);
        }
    }, []);

    // load popular on mount
    useEffect(() => {
        fetchMovies("");
    }, [fetchMovies]);

    const handleChange = (e) => {
        const val = e.target.value;
        setQuery(val);
        clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => fetchMovies(val), 400);
    };

    const handleClear = () => {
        setQuery("");
        fetchMovies("");
        inputRef.current?.focus();
    };

    const handlePick = (movie) => {
        onClose();
        navigate(`/films/${movie._id}`);
    };

    const statusBadge = (status) => {
        if (status === "RELEASED") return "bg-green-500/90 text-white";
        if (status === "UPCOMING") return "bg-yellow-500/90 text-white";
        return "bg-gray-400/90 text-white";
    };

    return (
        <div
            className="fixed inset-0 z-[200] flex flex-col"
            style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}
        >
            {/* Panel */}
            <div className="bg-[var(--user-bg,#fff)] w-full max-h-[90vh] flex flex-col shadow-2xl rounded-b-2xl">

                {/* Search bar */}
                <div className="flex items-center gap-3 px-4 sm:px-8 py-4 border-b border-[#E2D2BF]">
                    <MdSearch className="text-2xl text-[#F84464] shrink-0" />
                    <input
                        ref={inputRef}
                        value={query}
                        onChange={handleChange}
                        placeholder="Search for movies..."
                        className="flex-1 bg-transparent border-0 outline-none text-base sm:text-lg text-[var(--user-text-secondary,#1a1a1a)] placeholder-[var(--user-text-secondary,#1a1a1a)]/40"
                    />
                    {query && (
                        <button onClick={handleClear} className="bg-transparent border-0 cursor-pointer text-[var(--user-text-secondary,#1a1a1a)]/50 hover:text-[#F84464] p-1">
                            <MdClose className="text-xl" />
                        </button>
                    )}
                    <button onClick={onClose} className="bg-transparent border-0 cursor-pointer text-[var(--user-text-secondary,#1a1a1a)]/50 hover:text-[#F84464] p-1 ml-1">
                        <MdClose className="text-2xl" />
                    </button>
                </div>

                {/* Section label */}
                <div className="px-4 sm:px-8 pt-4 pb-2 shrink-0">
                    <p className="m-0 text-xs font-bold uppercase tracking-widest text-[var(--user-text-secondary,#1a1a1a)]/40">
                        {query.trim() ? "Search Results" : "Popular Movies"}
                    </p>
                </div>

                {/* Results */}
                <div className="overflow-y-auto custom-scroll flex-1 px-4 sm:px-8 pb-6">
                    {loading ? (
                        <div className="flex flex-col gap-3 pt-2">
                            {[...Array(5)].map((_, i) => (
                                <div key={i} className="flex gap-3 items-center animate-pulse">
                                    <div className="w-12 h-16 rounded-lg bg-gray-200 shrink-0" />
                                    <div className="flex flex-col gap-2 flex-1">
                                        <div className="h-4 w-40 rounded bg-gray-200" />
                                        <div className="h-3 w-24 rounded bg-gray-200" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : movies.length === 0 && searched ? (
                        <div className="flex flex-col items-center justify-center py-16 gap-3 text-[var(--user-text-secondary,#1a1a1a)]/40">
                            <MdMovieFilter className="text-5xl" />
                            <p className="text-sm font-medium m-0">No movies found for "{query}"</p>
                        </div>
                    ) : (
                        <ul className="m-0 p-0 list-none flex flex-col divide-y divide-[#E2D2BF]/60">
                            {movies.map((movie) => (
                                <li key={movie._id}>
                                    <button
                                        onClick={() => handlePick(movie)}
                                        className="w-full flex items-center gap-4 py-3 bg-transparent border-0 cursor-pointer text-left group hover:bg-[#F84464]/5 rounded-xl px-2 transition-colors"
                                    >
                                        {/* Poster */}
                                        <div className="w-12 h-16 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                                            {movie.poster
                                                ? <img src={movie.poster} alt={movie.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200" />
                                                : <div className="w-full h-full flex items-center justify-center"><MdMovieFilter className="text-2xl text-gray-300" /></div>
                                            }
                                        </div>

                                        {/* Info */}
                                        <div className="flex flex-col gap-1 flex-1 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="text-sm font-bold text-[var(--user-text-secondary,#1a1a1a)] capitalize truncate group-hover:text-[#F84464] transition-colors">
                                                    {movie.title}
                                                </span>
                                                {movie.status && (
                                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${statusBadge(movie.status)}`}>
                                                        {movie.status === "RELEASED" ? "Now Showing" : movie.status === "UPCOMING" ? "Upcoming" : movie.status}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex flex-wrap gap-x-2 gap-y-0.5 text-xs text-[var(--user-text-secondary,#1a1a1a)]/50">
                                                {movie.language?.length > 0 && <span>{movie.language.join(", ")}</span>}
                                                {movie.genre?.length > 0 && <span>• {movie.genre.slice(0, 2).join(", ")}</span>}
                                                {movie.releaseDate && <span>• {formatDate(movie.releaseDate)}</span>}
                                            </div>
                                        </div>

                                        {/* Arrow hint */}
                                        <span className="text-[#F84464] opacity-0 group-hover:opacity-100 transition-opacity text-lg shrink-0">›</span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>

            {/* Click outside to close */}
            <div className="flex-1" onClick={onClose} />
        </div>
    );
};

export default SearchOverlay;
