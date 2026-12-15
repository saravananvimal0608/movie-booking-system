import { useEffect, useState } from "react";
import { commonApi } from "../../common/instance";
import Loader from "./Loader";
import EmptyState from "./EmptyState";
import Pagination from "./Pagination";
import { MdLocalMovies, MdLocationOn, MdPerson, MdTheaters, MdSearch } from "react-icons/md";

const statusStyle = {
    ACTIVE: "bg-green-500 text-white",
    PENDING: "bg-yellow-400 text-black",
    INACTIVE: "bg-red-500 text-white",
};

const TheatreGrid = ({ actions, perPage = 6 }) => {
    const [theatre, setTheatre] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(1);

    // debounced server-side search
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    useEffect(() => {
        const t = setTimeout(() => { setDebouncedSearch(search); setPage(1); }, 350);
        return () => clearTimeout(t);
    }, [search]);

    const refetch = async () => {
        setLoading(true);
        try {
            const res = await commonApi({
                endpoint: "theatre/getAllTheatre",
                params: { search: debouncedSearch || undefined, page, limit: perPage }
            });
            setTheatre(res.data.data || []);
            setTotal(res.data.total ?? 0);
            setTotalPages(res.data.totalPages || 1);
        } catch (err) {
            console.log(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { refetch(); }, [page, debouncedSearch]);

    return (
        <div className="flex flex-col gap-4">
            {/* Search */}
            <div className="relative max-w-sm">
                <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
                <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search theatres..."
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-[var(--color-secondary-bg)] border border-[var(--color-border)] text-sm text-[var(--color-text)] placeholder-[var(--color-text-muted)] outline-none focus:border-[var(--color-primary)]"
                />
            </div>

            {loading ? <Loader /> : theatre.length === 0 ? (
                <EmptyState
                    icon={MdTheaters}
                    title="No Theatres Found"
                    message={debouncedSearch ? `No theatres match "${debouncedSearch}".` : "There are no theatres yet. Add a theatre to get started."}
                />
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {theatre.map((t) => (
                        <div key={t._id} className="rounded-xl overflow-hidden border border-[var(--color-border)] bg-[var(--color-card-bg)] hover:-translate-y-1 hover:shadow-2xl transition-all duration-200">
                            <div className="relative h-44">
                                {t.images?.[0]
                                    ? <img src={t.images[0]} alt={t.theatreName} className="w-full h-full object-cover" />
                                    : <div className="w-full h-full flex items-center justify-center bg-[var(--color-secondary-bg)]">
                                        <MdLocalMovies className="text-6xl text-[var(--color-text-muted)]" />
                                    </div>
                                }
                                <span className={`absolute top-2 right-2 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wide ${statusStyle[t.status] ?? "bg-gray-500 text-white"}`}>
                                    {t.status}
                                </span>
                            </div>
                            <div className="p-4 flex flex-col gap-2">
                                <h3 className="text-base font-bold capitalize text-[var(--color-text)] m-0">{t.theatreName}</h3>
                                <p className="text-sm text-[var(--color-text-secondary)] m-0 capitalize flex items-center gap-1">
                                    <MdLocationOn className="shrink-0 text-[var(--color-primary)]" />
                                    {t.address?.area}, {t.address?.city}, {t.address?.state}
                                </p>
                                {t.description && (
                                    <p className="text-xs text-[var(--color-text-muted)] m-0">{t.description}</p>
                                )}
                                <div className="flex flex-wrap gap-1">
                                    {t.facilities?.map((f) => (
                                        <span key={f} className="text-xs px-3 py-0.5 rounded-full border border-blue-500/30 bg-blue-500/10 text-[var(--color-primary)]">{f}</span>
                                    ))}
                                </div>
                                <p className="text-xs text-[var(--color-text-muted)] m-0 pt-2 border-t border-[var(--color-border)] flex items-center gap-1">
                                    <MdPerson className="shrink-0" /> {t.userId?.email}
                                </p>
                                {actions?.(t, refetch)}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <Pagination
                page={page}
                totalPages={totalPages}
                onChange={setPage}
                total={total}
                perPage={perPage}
                className="rounded-xl border border-[var(--color-border)]"
            />
        </div>
    );
};

export default TheatreGrid;
