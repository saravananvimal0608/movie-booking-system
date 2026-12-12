import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MdLocationOn, MdTheaters } from "react-icons/md";
import { MdLocalParking, MdFastfood, MdSurroundSound, MdEventSeat, MdAccessible } from "react-icons/md";
import { commonApi } from "../../common/instance";
import { useCity } from "../../context/CityContext";

const facilityIcon = {
    "Parking": MdLocalParking,
    "Food Court": MdFastfood,
    "Dolby Atmos": MdSurroundSound,
    "IMAX": MdTheaters,
    "4DX": MdEventSeat,
    "Wheelchair Access": MdAccessible,
};

const TheatreShowcase = () => {
    const [theatres, setTheatres] = useState([]);
    const [loading, setLoading] = useState(true);
    const { city } = useCity();

    useEffect(() => {
        setLoading(true);
        commonApi({ endpoint: "theatre/getAllTheatresUsers", params: { city } })
            .then(res => setTheatres((res.data.data || []).slice(0, 6)))
            .catch(() => { })
            .finally(() => setLoading(false));
    }, [city]);

    if (loading) return (
        <div className="w-full">
            <div className="h-6 w-48 bg-[var(--user-text-secondary)]/10 rounded-lg animate-pulse mb-4" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map(i => <div key={i} className="h-44 rounded-2xl bg-[var(--user-text-secondary)]/10 animate-pulse" />)}
            </div>
        </div>
    );

    if (!theatres.length) return (
        <div className="w-full">
            <h2 className="text-xl font-bold text-[var(--user-text-secondary)] mb-4">Theatres in {city}</h2>
            <div className="flex flex-col items-center justify-center py-12 rounded-2xl border border-[var(--user-text-secondary)]/10 bg-white">
                <MdTheaters className="text-5xl text-[#F84464]/30 mb-3" />
                <p className="text-sm font-semibold text-[var(--user-text-secondary)]">
                    No theatres found in {city}
                </p>
                <p className="text-xs text-[var(--user-text-secondary)]/50 mt-1">Try selecting a different city</p>
            </div>
        </div>
    );

    return (
        <div className="w-full">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-[var(--user-text-secondary)] m-0">Theatres in {city}</h2>
                <Link to={`/allTheatre?location=${city}`} className="text-sm font-semibold text-[#F84464] no-underline hover:underline">See All ›</Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {theatres.map(t => (
                    <div key={t._id}
                        className="group rounded-2xl overflow-hidden bg-white border border-[var(--user-text-secondary)]/10 hover:shadow-lg transition-shadow cursor-pointer">

                        {/* Image */}
                        <div className="h-32 overflow-hidden bg-[var(--user-bg)] relative">
                            {t.images?.[0]
                                ? <img src={t.images[0]} alt={t.theatreName} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                                : <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#F84464]/10 to-[#F84464]/5">
                                    <MdTheaters className="text-5xl text-[#F84464]/30" />
                                </div>
                            }
                            <span className={`absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full border
                                ${t.status === "ACTIVE" ? "bg-green-500/20 text-green-600 border-green-400/30" : "bg-yellow-500/20 text-yellow-600 border-yellow-400/30"}`}>
                                {t.status}
                            </span>
                        </div>

                        {/* Info */}
                        <div className="p-3 flex flex-col gap-2">
                            <p className="text-sm font-bold text-[var(--user-text-secondary)] m-0 capitalize truncate">{t.theatreName}</p>

                            {t.address?.city && (
                                <p className="flex items-center gap-1 text-xs text-[var(--user-text-secondary)]/60 m-0">
                                    <MdLocationOn className="text-[#F84464] shrink-0" />
                                    {[t.address.area, t.address.city].filter(Boolean).join(", ")}
                                </p>
                            )}

                            {/* Facilities */}
                            {t.facilities?.length > 0 && (
                                <div className="flex flex-wrap gap-1">
                                    {t.facilities.slice(0, 4).map(f => {
                                        const Icon = facilityIcon[f];
                                        return (
                                            <span key={f} className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-[var(--user-bg)] text-[var(--user-text-secondary)]/70 border border-[var(--user-text-secondary)]/10">
                                                {Icon ? <Icon className="text-[#F84464]" /> : "✓"} {f}
                                            </span>
                                        );
                                    })}
                                    {t.facilities.length > 4 && (
                                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--user-bg)] text-[var(--user-text-secondary)]/50 border border-[var(--user-text-secondary)]/10">
                                            +{t.facilities.length - 4}
                                        </span>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default TheatreShowcase;
