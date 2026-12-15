import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useScrollToTop } from "../hooks/useScrollToTop";
import { commonApi } from "../common/instance";
import { extractMoviesFromShows } from "../utils/showMovies";
import { MdMovieFilter, MdStar, MdShare, MdPlayArrow } from "react-icons/md";

const formatDuration = (min) =>
    min ? `${Math.floor(min / 60)}h ${min % 60}m` : null;

const formatDate = (value) =>
    value
        ? new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
        : null;

const shell = "max-w-[1240px] mx-auto px-4 sm:px-6";
const chip = "text-sm font-medium px-2.5 py-1 rounded bg-white/25 text-white";

const FilmDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [movie, setMovie] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [copied, setCopied] = useState(false);
    const [recommended, setRecommended] = useState([]);

    useScrollToTop(id);

    useEffect(() => {
        setLoading(true);
        setError(false);
        commonApi({ endpoint: `movie/detail/${id}` })
            .then(res => {
                const m = res.data.data;
                setMovie(m);
                if (m?.genre?.length) {
                    commonApi({ endpoint: "show/allUsersShows" })
                        .then(r => setRecommended(
                            extractMoviesFromShows(r.data.data || [])
                                .filter(x => x._id !== id && x.status !== "INACTIVE" && x.genre?.some(g => m.genre.includes(g)))
                                .slice(0, 10)
                        ))
                        .catch(() => {});
                }
            })
            .catch(() => setError(true))
            .finally(() => setLoading(false));
    }, [id]);

    const handleShare = async () => {
        const url = window.location.href;
        try {
            if (navigator.share) {
                await navigator.share({ title: movie.title, url });
            } else {
                await navigator.clipboard.writeText(url);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
            }
        } catch {
            // the user closed the share sheet, or the browser blocked it
        }
    };

    if (loading) return (
        <div className="min-h-[calc(100vh-64px)] ">
            <div className="h-[480px] bg-[#1a1a1a] animate-pulse" />
            <div className={`${shell} py-10 flex flex-col gap-4`}>
                <div className="h-7 w-56 rounded bg-gray-200 animate-pulse" />
                <div className="h-4 w-full max-w-3xl rounded bg-gray-200 animate-pulse" />
            </div>
        </div>
    );

    if (error || !movie) return (
        <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center gap-3 bg-[var(--user-bg-primary)]">
            <MdMovieFilter className="text-6xl text-[#F84464]/30" />
            <p className="text-[var(--user-text-secondary)] font-semibold">Movie not found</p>
        </div>
    );

    const released = movie.status === "RELEASED";
    const backdrop = movie.banner || movie.poster;
    const meta = [
        formatDuration(movie.duration),
        movie.genre?.join(", "),
        movie.certificate,
        formatDate(movie.releaseDate),
    ].filter(Boolean);

    return (
        <div className="min-h-[calc(100vh-64px)] ">
            {/* Hero */}
            <section className="relative bg-[#1a1a1a] overflow-hidden">
                {backdrop && (
                    <div className="absolute inset-y-0 right-0 w-full lg:w-[65%]">
                        <img src={backdrop} alt="" className="w-full h-full object-cover object-top" />
                        <div className="absolute inset-0 bg-[#1a1a1a]/75 lg:bg-transparent lg:bg-gradient-to-r lg:from-[#1a1a1a] lg:via-[#1a1a1a]/40 lg:to-transparent" />
                    </div>
                )}

                <button
                    onClick={handleShare}
                    className="absolute top-6 right-4 sm:right-10 z-10 flex items-center gap-3 px-5 py-3 rounded bg-black/40 hover:bg-black/60 text-white font-semibold cursor-pointer border-0"
                >
                    <MdShare className="text-2xl" /> {copied ? "Link copied" : "Share"}
                </button>

                <div className={`${shell} relative py-10 flex flex-col sm:flex-row items-center gap-8 sm:gap-10`}>
                    {/* Poster */}
                    <div className="w-60 lg:w-[326px] shrink-0 rounded-2xl overflow-hidden bg-black">
                        <div className="relative aspect-[2/3]">
                            {movie.poster
                                ? <img src={movie.poster} alt={movie.title} className="w-full h-full object-cover" />
                                : <div className="w-full h-full flex items-center justify-center">
                                    <MdMovieFilter className="text-6xl text-white/20" />
                                </div>
                            }
                            {movie.trailerUrl && (
                                <a
                                    href={movie.trailerUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-1 whitespace-nowrap rounded-full bg-black/70 px-4 py-1.5 text-sm font-semibold text-white no-underline"
                                >
                                    <MdPlayArrow className="text-xl" /> Trailer
                                </a>
                            )}
                        </div>
                        <p className="m-0 py-2 text-center text-sm font-semibold text-white">
                            {released ? "In cinemas" : "Coming soon"}
                        </p>
                    </div>

                    {/* Info */}
                    <div className="flex flex-col items-start gap-4 text-white">
                        <h1 className="m-0 text-3xl lg:text-4xl font-bold capitalize text-white">{movie.title}</h1>

                        {movie.rating > 0 && (
                            <p className="m-0 flex items-center gap-2 text-2xl font-bold">
                                <MdStar className="text-3xl text-[#F84464]" />
                                {movie.rating}/10
                                {movie.votes && <span className="text-lg font-semibold">({movie.votes} Votes)</span>}
                            </p>
                        )}

                        <p className="m-0 flex flex-wrap gap-x-2 text-lg font-medium">
                            {meta.map((item, i) => (
                                <span key={item}>{i > 0 && <span className="mr-2">•</span>}{item}</span>
                            ))}
                        </p>

                        <div className="flex flex-wrap gap-2">
                            {movie.format?.length > 0 && <span className={chip}>{movie.format.join(", ")}</span>}
                            {movie.language?.length > 0 && <span className={chip}>{movie.language.join(", ")}</span>}
                        </div>

                        {/* {released && ( */}
                            <button
                                onClick={() => navigate(`/booking`, { state: { movieName: movie.title } })}
                                className="mt-3 w-[270px] py-4 rounded-lg bg-[#F84464] hover:bg-[#dc354f] text-white text-lg font-semibold border-0 cursor-pointer"
                            >
                                Book tickets
                            </button>
                        {/* )} */}
                    </div>
                </div>
            </section>

            {/* Body */}
            <div className={`${shell} py-10 text-[var(--user-text-secondary)]`}>
                <div className="max-w-3xl flex flex-col gap-8">
                    <section>
                        <h2 className="m-0 mb-3 text-2xl font-bold">About the movie</h2>
                        <p className="m-0 text-base leading-relaxed">{movie.description}</p>
                        {(movie.director || movie.theatreId?.theatreName) && (
                            <div className="mt-4 text-sm flex flex-col gap-1">
                                {movie.director && <p className="m-0"><strong>Director:</strong> {movie.director}</p>}
                            </div>
                        )}
                    </section>

                    {movie.cast?.length > 0 && (
                        <section className="border-0 border-t border-solid border-gray-200 pt-8">
                            <h2 className="m-0 mb-4 text-2xl font-bold">Cast</h2>
                            <div className="flex flex-wrap gap-6">
                                {movie.cast.map((c, i) => (
                                    <div key={i} className="w-28 text-center">
                                        <div className="w-28 h-28 rounded-full bg-gray-100 flex items-center justify-center text-3xl font-bold text-gray-400 overflow-hidden">
                                            {c.image
                                                ? <img
                                                    src={c.image}
                                                    alt={c.name}
                                                    className="w-full h-full object-cover object-top"
                                                />
                                                : c.name?.charAt(0)}
                                        </div>
                                        <p className="m-0 mt-2 text-sm font-semibold">{c.name}</p>
                                        {c.role && <p className="m-0 text-xs opacity-60">{c.role}</p>}
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                </div>
            </div>

            {/* Recommended */}
            {recommended.length > 0 && (
                <div className={`${shell} pb-12`}>
                    <h2 className="m-0 mb-4 text-2xl font-bold text-[var(--user-text-secondary)]">
                        More like this
                    </h2>
                    <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                        {recommended.map(m => (
                            <div
                                key={m._id}
                                onClick={() => navigate(`/films/${m._id}`)}
                                className="shrink-0 w-36 cursor-pointer group"
                            >
                                <div className="relative w-36 h-52 rounded-xl overflow-hidden bg-gray-100">
                                    {m.poster
                                        ? <img src={m.poster} alt={m.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                                        : <div className="w-full h-full flex items-center justify-center">
                                            <MdMovieFilter className="text-4xl text-gray-300" />
                                        </div>
                                    }
                                    <span className={`absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                        m.status === "RELEASED" ? "bg-green-500/90 text-white" : "bg-yellow-500/90 text-white"
                                    }`}>{m.status === "RELEASED" ? "Now Showing" : "Upcoming"}</span>
                                </div>
                                <p className="m-0 mt-2 text-sm font-semibold text-[var(--user-text-secondary)] truncate capitalize">{m.title}</p>
                                <p className="m-0 text-xs text-[var(--user-text-secondary)]/50 truncate">{m.genre?.join(", ")}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default FilmDetail;
