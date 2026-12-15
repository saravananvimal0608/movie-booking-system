import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MdAccessTime, MdLocationOn, MdTv, MdMovieFilter } from "react-icons/md";
import { commonApi } from "../../common/instance";

const formatTime = (t) => {
    if (!t) return "";
    const [h, m] = t.split(":").map(Number);
    return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};

const screenTypeBadge = {
    IMAX: "bg-yellow-500/15 text-yellow-600 border-yellow-400/30",
    "4DX": "bg-purple-500/15 text-purple-600 border-purple-400/30",
    DOLBY: "bg-blue-500/15 text-blue-600 border-blue-400/30",
    "3D": "bg-green-500/15 text-green-600 border-green-400/30",
    "2D": "bg-gray-500/10 text-gray-500 border-gray-400/20",
};

const TodayShows = ({ onBookClick }) => {
    const [groups, setGroups] = useState([]); // [{ movie, shows[] }]
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const today = new Date().toISOString().split("T")[0];
        commonApi({ endpoint: "show/allUsersShows", params: { showDate: today } })
            .then(res => {
                // drop shows whose start time has already passed
                const now = new Date();
                const nowMins = now.getHours() * 60 + now.getMinutes();
                const shows = (res.data.data || []).filter(show => {
                    const [h, m] = (show.startTime || "0:0").split(":").map(Number);
                    return h * 60 + m > nowMins;
                });

                // group by movieId
                const map = {};
                shows.forEach(show => {
                    const m = show.movieId;
                    if (!m?._id) return;
                    if (!map[m._id]) map[m._id] = { movie: m, shows: [] };
                    map[m._id].shows.push(show);
                });

                setGroups(Object.values(map).slice(0, 4));
            })
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    if (loading) return (
        <div className="w-full">
            <div className="h-6 w-40 bg-[var(--user-text-secondary)]/10 rounded-lg animate-pulse mb-4" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map(i => <div key={i} className="h-36 rounded-2xl bg-[var(--user-text-secondary)]/10 animate-pulse" />)}
            </div>
        </div>
    );

    if (!groups.length) return null;

    return (
        <div className="w-full">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-[var(--user-text-secondary)] m-0">Book Now</h2>
                <Link to="/movies" className="text-sm font-semibold text-[#F84464] no-underline hover:underline">See All ›</Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {groups.map(({ movie, shows }) => (
                    <div key={movie._id}
                        className="flex gap-4 p-4 rounded-2xl bg-white border border-[var(--user-text-secondary)]/10 hover:shadow-md transition-shadow">

                        {/* Poster */}
                        <div className="w-16 h-24 rounded-xl overflow-hidden shrink-0 bg-[var(--user-bg)]">
                            {movie.poster
                                ? <img src={movie.poster} alt={movie.title} className="w-full h-full object-cover" />
                                : <div className="w-full h-full flex items-center justify-center"><MdMovieFilter className="text-2xl text-[var(--user-text-secondary)]/30" /></div>
                            }
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0 flex flex-col gap-2">
                            <div>
                                <p className="text-sm font-bold text-[var(--user-text-secondary)] m-0 truncate">{movie.title}</p>
                                <p className="text-xs text-[var(--user-text-secondary)]/60 m-0">{movie.genre?.slice(0, 3).join(" / ")}</p>
                            </div>

                            {/* Time slots */}
                            <div className="flex flex-wrap gap-1.5">
                                {shows.slice(0, 4).map(show => (
                                    <button key={show._id}
                                        onClick={() => onBookClick?.(show)}
                                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#F84464]/40 text-[#F84464] text-[11px] font-semibold bg-[#F84464]/5 hover:bg-[#F84464] hover:text-white transition-colors cursor-pointer">
                                        <MdAccessTime className="text-xs" />
                                        {formatTime(show.startTime)}
                                    </button>
                                ))}
                                {shows.length > 4 && (
                                    <span className="px-2.5 py-1 rounded-lg border border-[var(--user-text-secondary)]/20 text-[var(--user-text-secondary)]/50 text-[11px]">
                                        +{shows.length - 4} more
                                    </span>
                                )}
                            </div>

                            {/* Theatre + screen */}
                            <div className="flex items-center gap-3 flex-wrap">
                                <span className="flex items-center gap-1 text-[10px] text-[var(--user-text-secondary)]/50">
                                    <MdLocationOn className="text-[#F84464]" />
                                    {shows[0]?.theatreId?.theatreName}
                                </span>
                                {shows[0]?.screenId?.screenType && (
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${screenTypeBadge[shows[0].screenId.screenType] ?? screenTypeBadge["2D"]}`}>
                                        {shows[0].screenId.screenType}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default TodayShows;
