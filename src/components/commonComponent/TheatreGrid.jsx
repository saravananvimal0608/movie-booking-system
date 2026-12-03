import { useEffect, useState } from "react";
import { commonApi } from "../../common/instance";
import Loader from "./Loader";
import { MdLocalMovies, MdLocationOn, MdPerson } from "react-icons/md";

const statusStyle = {
    APPROVED: "bg-green-500 text-white",
    PENDING: "bg-yellow-400 text-black",
    REJECTED: "bg-red-500 text-white",
};

const TheatreGrid = ({ actions }) => {
    const [theatre, setTheatre] = useState([]);
    const [loading, setLoading] = useState(true);

    const refetch = async () => {
        setLoading(true);
        try {
            const res = await commonApi({ endpoint: "theatre/getAllTheatre" });
            setTheatre(res.data.data);
        } catch (err) {
            console.log(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { refetch(); }, []);

    if (loading) return <Loader />;

    return (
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
    );
};

export default TheatreGrid;
