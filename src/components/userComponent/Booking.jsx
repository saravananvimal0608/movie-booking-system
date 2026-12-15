import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { commonApi } from "../../common/instance";
import { MdLocationOn, MdAccessTime, MdArrowBack } from "react-icons/md";
import { useScrollToTop } from "../../hooks/useScrollToTop";

const fmt12 = (t) => {
    if (!t) return "";
    const [h, m] = t.split(":").map(Number);
    const ampm = h >= 12 ? "PM" : "AM";
    return `${String(h % 12 || 12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${ampm}`;
};

const getNext7Days = () =>
    Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() + i);
        return {
            weekday: d.toLocaleDateString("en-IN", { weekday: "short" }).toUpperCase(),
            day: d.getDate(),
            month: d.toLocaleDateString("en-IN", { month: "short" }).toUpperCase(),
            value: d.toISOString().split("T")[0],
        };
    });

const groupByTheatre = (shows) => {
    const map = {};
    shows.forEach(s => {
        const tid = s.theatreId._id;
        if (!map[tid]) map[tid] = { theatre: s.theatreId, movie: s.movieId, shows: [] };
        map[tid].shows.push(s);
    });
    return Object.values(map);
};

const Booking = () => {
    const { state } = useLocation();
    const navigate = useNavigate();
    const movieName = state?.movieName;
    useScrollToTop();

    const days = getNext7Days();
    const [selectedDate, setSelectedDate] = useState(days[0].value);
    const [grouped, setGrouped] = useState([]);
    const [movieMeta, setMovieMeta] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!movieName) return;
        setLoading(true);
        commonApi({
            endpoint: "show/getAllShowsByMovieName",
            params: { movieName, showDate: selectedDate }
        })
            .then(res => {
                const data = res.data.data || [];
                if (data.length && !movieMeta) setMovieMeta(data[0].movieId);
                setGrouped(groupByTheatre(data));
            })
            .catch(() => setGrouped([]))
            .finally(() => setLoading(false));
    }, [movieName, selectedDate]);

    const duration = movieMeta?.duration
        ? `${Math.floor(movieMeta.duration / 60)}h ${movieMeta.duration % 60}m`
        : null;

    return (
        <div className="min-h-[calc(100vh-64px)] bg-[#f5f5f5]">

            {/* Movie meta header */}
            <div className="bg-white px-4 sm:px-10 py-5 border-b border-gray-200">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => navigate(-1)}
                        className="bg-transparent border-0 text-2xl text-gray-600 hover:text-gray-900 cursor-pointer p-0"
                        aria-label="Go back"
                    >
                        <MdArrowBack />
                    </button>
                    <h1 className="m-0 text-2xl font-bold text-gray-900 capitalize">{movieName}</h1>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                    {duration && (
                        <span className="flex items-center gap-1 text-xs border border-gray-300 rounded-full px-3 py-1 text-gray-500">
                            <MdAccessTime /> Movie runtime: {duration}
                        </span>
                    )}
                    {movieMeta?.rating && (
                        <span className="text-xs border border-gray-300 rounded-full px-3 py-1 text-gray-500">
                            {movieMeta.rating}
                        </span>
                    )}
                    {movieMeta?.genre?.map(g => (
                        <span key={g} className="text-xs border border-gray-300 rounded-full px-3 py-1 text-gray-500">{g}</span>
                    ))}
                </div>
            </div>

            {/* Date strip */}
            <div className="bg-white border-b border-gray-200 px-4 sm:px-10">
                <div className="flex overflow-x-auto">
                    {days.map(d => (
                        <button
                            key={d.value}
                            onClick={() => setSelectedDate(d.value)}
                            className={`shrink-0 flex flex-col items-center px-5 py-3 border-b-2 cursor-pointer bg-transparent transition-colors
                                ${selectedDate === d.value
                                    ? "border-[#F84464] text-[#F84464]"
                                    : "border-transparent text-gray-500 hover:text-[#F84464]"}`}
                        >
                            <span className="text-xs font-semibold">{d.weekday}</span>
                            <span className="text-xl font-bold leading-tight">{d.day}</span>
                            <span className="text-xs">{d.month}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Shows list */}
            <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 flex flex-col gap-4">

                {loading && [1, 2, 3].map(i => (
                    <div key={i} className="h-32 rounded-xl bg-white animate-pulse border border-gray-100" />
                ))}

                {!loading && grouped.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-24 gap-2 text-gray-400">
                        <p className="text-base font-semibold">No shows available for this date</p>
                    </div>
                )}

                {!loading && grouped.map(({ theatre, shows }) => (
                    <div key={theatre._id} className="bg-white rounded-xl border border-gray-200 p-5">
                        {/* Theatre info */}
                        <div className="mb-4">
                            <p className="m-0 font-bold text-gray-800 text-base capitalize">{theatre.theatreName}</p>
                            {(theatre.address?.area || theatre.address?.city) && (
                                <p className="m-0 flex items-center gap-1 text-xs text-gray-400 mt-0.5">
                                    <MdLocationOn className="text-[#F84464] shrink-0" />
                                    {[theatre.address.area, theatre.address.city].filter(Boolean).join(", ")}
                                </p>
                            )}
                        </div>

                        {/* Show time chips */}
                        <div className="flex flex-wrap gap-2">
                            {shows.map(s => (
                                <Link key={s._id} to={`/seatSelection`} state={{
                                        showId: s._id,
                                        screenId: s.screenId?._id,
                                        movieName,
                                        theatreName: theatre.theatreName,
                                        theatreArea: theatre.address?.area,
                                        theatreCity: theatre.address?.city,
                                        showTime: fmt12(s.startTime),
                                        showDate: selectedDate,
                                        screenType: s.screenId?.screenType,
                                    }}>
                                    <button
                                        className="flex flex-col items-center px-4 py-2 rounded border border-green-500 text-green-700 bg-transparent hover:bg-green-50 cursor-pointer transition-colors"
                                    >
                                        <span className="text-sm font-semibold">{fmt12(s.startTime)}</span>
                                        {s.screenId?.screenType && (
                                            <span className="text-[10px] text-gray-400 font-normal">{s.screenId.screenType}</span>
                                        )}
                                    </button>
                                </Link>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Booking;
