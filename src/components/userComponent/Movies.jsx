import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useScrollToTop } from "../../hooks/useScrollToTop";
import { commonApi } from "../../common/instance";
import { extractMoviesFromShows } from "../../utils/showMovies";
import { MdMovieFilter } from "react-icons/md";

const STATUS_MAP = {
    UPCOMING: "UPCOMING",
    RELEASED: "RELEASED",
};

const Movies = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();
    const type = STATUS_MAP[searchParams.get("type")] || "";
    const genre = searchParams.get("genre") || "";

    useScrollToTop();

    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        commonApi({ endpoint: "show/allUsersShows" })
            .then(res => {
                let movies = extractMoviesFromShows(res.data.data || []).filter(m => m.status !== "INACTIVE");
                const today = new Date();
                if (type === "RELEASED") movies = movies.filter(m => !m.releaseDate || new Date(m.releaseDate) <= today);
                else if (type === "UPCOMING") movies = movies.filter(m => m.releaseDate && new Date(m.releaseDate) > today);
                if (genre) movies = movies.filter(m => m.genre?.includes(genre));
                setMovies(movies);
            })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, [type, genre]);

    const tabs = [
        { label: "All", value: "" },
        { label: "Now Showing", value: "RELEASED" },
        { label: "Upcoming", value: "UPCOMING" },
    ];

    return (
        <div className="min-h-[calc(100vh-64px)] bg-[var(--user-bg-primary)]">
            <div className="max-w-7xl mx-auto px-6 sm:px-10 py-8">

                {/* Header */}
                {genre && (
                    <div className="flex items-center gap-2 mb-6">
                        <h1 className="text-xl font-bold text-[var(--user-text-secondary)] m-0">{genre} Movies</h1>
                        <button onClick={() => setSearchParams({})} className="text-xs text-[#F84464] border border-[#F84464]/30 px-2 py-0.5 rounded-full hover:bg-[#F84464]/10 cursor-pointer bg-transparent">✕ Clear</button>
                    </div>
                )}

                {/* Tabs */}
                <div className="flex gap-2 mb-8">
                    {tabs.map(tab => (
                        <button
                            key={tab.value}
                            onClick={() => setSearchParams(tab.value ? { type: tab.value } : {})}
                            className={`px-5 py-2 rounded-full text-sm font-semibold border transition-colors cursor-pointer
                                ${type === tab.value
                                    ? "bg-[#F84464] text-white border-[#F84464]"
                                    : "bg-white text-[var(--user-text-secondary)] border-[var(--user-text-secondary)]/20 hover:border-[#F84464] hover:text-[#F84464]"
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Loading skeleton */}
                {loading && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                        {Array.from({ length: 10 }).map((_, i) => (
                            <div key={i} className="rounded-xl bg-[var(--user-text-secondary)]/10 animate-pulse h-64" />
                        ))}
                    </div>
                )}

                {/* Empty */}
                {!loading && !movies.length && (
                    <div className="flex flex-col items-center justify-center py-20 gap-3">
                        <MdMovieFilter className="text-6xl text-[#F84464]/30" />
                        <p className="text-[var(--user-text-secondary)] font-semibold">No movies found</p>
                    </div>
                )}

                {/* Grid */}
                {!loading && movies.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                        {movies.map(movie => (
                            <div
                                key={movie._id}
                                onClick={() => navigate(`/films/${movie._id}`)}
                                className="group cursor-pointer rounded-xl overflow-hidden bg-white border border-[var(--user-text-secondary)]/10 hover:shadow-lg transition-shadow"
                            >
                                <div className="relative h-64 bg-[var(--user-bg)] overflow-hidden">
                                    {movie.poster
                                        ? <img src={movie.poster} alt={movie.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                                        : <div className="w-full h-full flex items-center justify-center">
                                            <MdMovieFilter className="text-5xl text-[#F84464]/20" />
                                        </div>
                                    }
                                    <span className={`absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-full
                                        ${movie.status === "UPCOMING"
                                            ? "bg-yellow-500/90 text-white"
                                            : "bg-green-500/90 text-white"}`}>
                                        {movie.status === "UPCOMING" ? "Upcoming" : "Now Showing"}
                                    </span>
                                </div>
                                <div className="p-3">
                                    <p className="text-sm font-bold text-[var(--user-text-secondary)] m-0 truncate capitalize">{movie.title}</p>
                                    <p className="text-xs text-[var(--user-text-secondary)]/50 m-0 mt-1 truncate">{movie.genre?.join(", ")}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Movies;
