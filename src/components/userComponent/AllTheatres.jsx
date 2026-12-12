import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { MdLocationOn, MdTheaters, MdSearch } from "react-icons/md";
import { MdLocalParking, MdFastfood, MdSurroundSound, MdEventSeat, MdAccessible } from "react-icons/md";
import { commonApi } from "../../common/instance";
import { useCity } from "../../context/CityContext";
import { useScrollToTop } from "../../hooks/useScrollToTop";

const facilityIcon = {
    "Parking": MdLocalParking,
    "Food Court": MdFastfood,
    "Dolby Atmos": MdSurroundSound,
    "IMAX": MdTheaters,
    "4DX": MdEventSeat,
    "Wheelchair Access": MdAccessible,
};

const AllTheatres = () => {
    const [searchParams] = useSearchParams();
    const { coords } = useCity();
    const location = searchParams.get("location") || "";

    const [theatres, setTheatres] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    useScrollToTop();

    useEffect(() => {
        setLoading(true);
        const params = coords ? { lat: coords.lat, lng: coords.lng } : { city: location };
        if (search) params.search = search;
        commonApi({ endpoint: "theatre/getAllTheatresUsers", params })
            .then(res => setTheatres(res.data.data || []))
            .catch(() => {})
            .finally(() => setLoading(false));
    }, [location, coords, search]);

    return (
        <div className="min-h-[calc(100vh-64px)] bg-[var(--user-bg-primary)]">
            <div className="max-w-7xl mx-auto px-6 sm:px-10 py-8">

                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                    <h1 className="text-2xl font-bold text-[var(--user-text-secondary)] m-0">
                        Theatres in {location || "Nearby"}
                    </h1>

                    {/* Search */}
                    <div className="relative w-full sm:w-72">
                        <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-lg text-[var(--user-text-secondary)]/50" />
                        <input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search theatres..."
                            className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-white border border-[var(--user-text-secondary)]/15 text-sm text-[var(--user-text-secondary)] outline-none focus:ring-2 focus:ring-[#F84464]/30"
                        />
                    </div>
                </div>

                {/* Loading */}
                {loading && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <div key={i} className="h-52 rounded-2xl bg-[var(--user-text-secondary)]/10 animate-pulse" />
                        ))}
                    </div>
                )}

                {/* Empty */}
                {!loading && !theatres.length && (
                    <div className="flex flex-col items-center justify-center py-20 gap-3">
                        <MdTheaters className="text-6xl text-[#F84464]/30" />
                        <p className="text-[var(--user-text-secondary)] font-semibold">No theatres found</p>
                        <p className="text-xs text-[var(--user-text-secondary)]/50">Try a different city or search term</p>
                    </div>
                )}

                {/* Grid */}
                {!loading && theatres.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {theatres.map(t => (
                            <div key={t._id}
                                className="group rounded-2xl overflow-hidden bg-white border border-[var(--user-text-secondary)]/10 hover:shadow-lg transition-shadow cursor-pointer">

                                <div className="h-40 overflow-hidden bg-[var(--user-bg)] relative">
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

                                <div className="p-3 flex flex-col gap-2">
                                    <p className="text-sm font-bold text-[var(--user-text-secondary)] m-0 capitalize truncate">{t.theatreName}</p>

                                    {t.address?.city && (
                                        <p className="flex items-center gap-1 text-xs text-[var(--user-text-secondary)]/60 m-0">
                                            <MdLocationOn className="text-[#F84464] shrink-0" />
                                            {[t.address.area, t.address.city].filter(Boolean).join(", ")}
                                        </p>
                                    )}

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
                )}
            </div>
        </div>
    );
};

export default AllTheatres;
