import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { MdSearch, MdEdit, MdDelete, MdMovieFilter, MdAdd, MdClose } from "react-icons/md";
import { commonApi } from "../../common/instance";
import Title from "./Title";
import Loader from "./Loader";
import ConfirmModal from "./ConfirmModal";
import Modal from "./Modal";
import Pagination from "./Pagination";
import Dropdown from "./Dropdown";
import { getRole } from "../../common/getRole";

const GENRES = ['Action', 'Comedy', 'Drama', 'Horror', 'Romance', 'Thriller', 'Sci-Fi', 'Animation', 'Documentary', 'Fantasy', 'Mystery', 'Adventure'];
const LANGUAGES = ['Hindi', 'English', 'Tamil', 'Telugu', 'Malayalam', 'Kannada', 'Bengali', 'Marathi', 'Punjabi'];
const RATINGS = ['U', 'UA', 'A', 'S'];
const STATUSES = ['UPCOMING', 'RELEASED', 'INACTIVE'];

const statusStyle = {
    RELEASED: "bg-green-500/20 text-green-400 border-green-500/30",
    UPCOMING: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    INACTIVE: "bg-gray-500/20 text-gray-400 border-gray-500/30",
};

const inputClass = "w-full px-3.5 py-3 rounded-lg bg-[var(--color-primary-bg)] border border-[var(--color-border)] text-sm text-[var(--color-text)] placeholder-[var(--color-text-muted)] outline-none focus:border-[var(--color-primary)] transition-colors duration-200";
const labelClass = "block mb-1.5 text-sm font-medium text-[var(--color-text-secondary)]";

const ViewMovies = () => {
    const navigate = useNavigate();
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filterGenre, setFilterGenre] = useState("");
    const [filterStatus, setFilterStatus] = useState("");
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [selected, setSelected] = useState(new Set());
    const [bulkDeleting, setBulkDeleting] = useState(false);
    const [editTarget, setEditTarget] = useState(null);
    const [editForm, setEditForm] = useState({});
    const [editGenres, setEditGenres] = useState([]);
    const [editLanguages, setEditLanguages] = useState([]);
    const [editPoster, setEditPoster] = useState(null);
    const [editPosterPreview, setEditPosterPreview] = useState(null);
    const [editLoading, setEditLoading] = useState(false);
    const [theatres, setTheatres] = useState([]);
    const [page, setPage] = useState(1);
    const PER_PAGE = 10;
    const role = getRole()


    const fetchMovies = async () => {
        setLoading(true);
        try {
            const params = {};
            if (filterGenre) params.genre = filterGenre;
            if (filterStatus) params.status = filterStatus;
            if (search) params.search = search;
            const res = await commonApi({ endpoint: "movie/all", params });
            setMovies(res.data.data);
            setPage(1);
        } catch (err) {
            console.log(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchMovies(); }, [filterGenre, filterStatus]);

    useEffect(() => {
        commonApi({ endpoint: "theatre/getAllTheatre" })
            .then(res => setTheatres(res.data.data || []))
            .catch(console.log);
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        fetchMovies();
    };

    const handleDelete = async () => {
        try {
            await commonApi({ method: "DELETE", endpoint: `movie/delete/${deleteTarget}` });
            toast.success("Movie deleted successfully");
            setMovies(p => p.filter(m => m._id !== deleteTarget));
        } catch (err) {
            toast.error(err?.response?.data?.message || "Failed to delete movie");
        } finally {
            setDeleteTarget(null);
        }
    };

    const toggleSelect = (id) => setSelected(prev => {
        const next = new Set(prev);
        next.has(id) ? next.delete(id) : next.add(id);
        return next;
    });

    const toggleSelectAll = () =>
        setSelected(selected.size === pageMovies.length ? new Set() : new Set(pageMovies.map(m => m._id)));

    const handleBulkDelete = async () => {
        setBulkDeleting(true);
        try {
            await commonApi({ method: "DELETE", endpoint: "movie/deleteMany", data: { ids: [...selected] } });
            toast.success(`${selected.size} movie(s) deleted`);
            setMovies(p => p.filter(m => !selected.has(m._id)));
            setSelected(new Set());
        } catch (err) {
            toast.error(err?.response?.data?.message || "Failed to delete movies");
        } finally {
            setBulkDeleting(false);
        }
    };

    const openEdit = (movie) => {
        setEditTarget(movie);
        setEditForm({
            title: movie.title, description: movie.description, director: movie.director,
            duration: movie.duration, releaseDate: movie.releaseDate?.split("T")[0],
            trailerUrl: movie.trailerUrl || "", rating: movie.rating, status: movie.status,
            theatreId: movie.theatreId?._id || movie.theatreId || ""
        });
        setEditGenres(movie.genre);
        setEditLanguages(movie.language);
        setEditPosterPreview(movie.poster);
        setEditPoster(null);
    };

    const handleEditSubmit = async () => {
        if (!editForm.theatreId) { toast.error("Select a theatre"); return; }
        if (editGenres.length === 0) { toast.error("Select at least one genre"); return; }
        if (editLanguages.length === 0) { toast.error("Select at least one language"); return; }

        const formData = new FormData();
        Object.entries(editForm).forEach(([k, v]) => formData.append(k, v));
        formData.append("genre", JSON.stringify(editGenres));
        formData.append("language", JSON.stringify(editLanguages));
        if (editPoster) formData.append("poster", editPoster);

        setEditLoading(true);
        try {
            const res = await commonApi({ method: "PUT", endpoint: `movie/update/${editTarget._id}`, data: formData });
            toast.success("Movie updated successfully");
            setMovies(p => p.map(m => m._id === editTarget._id ? res.data.data : m));
            setEditTarget(null);
        } catch (err) {
            toast.error(err?.response?.data?.message || "Failed to update movie");
        } finally {
            setEditLoading(false);
        }
    };

    const formatDuration = (mins) => `${Math.floor(mins / 60)}h ${mins % 60}m`;

    const totalPages = Math.max(1, Math.ceil(movies.length / PER_PAGE));
    const safePage = Math.min(page, totalPages);
    const pageMovies = movies.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE);

    return (
        <div>
            <Title title="Movies" subtitle="Manage all movies on the platform">
                <button onClick={() => navigate(role === "SUPER_ADMIN" ? "/admin/addMovie" : "/theatre/addMovie")}
                    className="flex items-center gap-1 px-4 py-2 rounded-lg bg-[var(--color-primary)] text-white text-sm font-semibold border-0 cursor-pointer hover:opacity-90">
                    <MdAdd /> Add Movie
                </button>
            </Title>

            {/* Filters */}
            <div className="flex flex-wrap gap-3 mb-6">
                <form onSubmit={handleSearch} className="flex gap-2 flex-1 min-w-[200px]">
                    <div className="relative flex-1">
                        <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
                        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by movie or theatre name..."
                            className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[var(--color-secondary-bg)] border border-[var(--color-border)] text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]" />
                    </div>
                    <button type="submit" className="px-4 py-2 rounded-lg bg-[var(--color-primary)] text-white text-sm border-0 cursor-pointer hover:opacity-90">Search</button>
                </form>

                <Dropdown
                    value={filterGenre}
                    onChange={setFilterGenre}
                    options={[{ label: "All Genres", value: "" }, ...GENRES.map(g => ({ label: g, value: g }))]}
                    className="w-40"
                />

                <Dropdown
                    value={filterStatus}
                    onChange={setFilterStatus}
                    options={[{ label: "All Status", value: "" }, ...STATUSES.map(s => ({ label: s, value: s }))]}
                    className="w-40"
                />

                {(filterGenre || filterStatus || search) && (
                    <button onClick={() => { setFilterGenre(""); setFilterStatus(""); setSearch(""); fetchMovies(); }}
                        className="flex items-center gap-1 px-3 py-2 rounded-lg border border-[var(--color-border)] text-sm text-[var(--color-text-secondary)] bg-transparent cursor-pointer hover:bg-[var(--color-secondary-bg)]">
                        <MdClose /> Clear
                    </button>
                )}
            </div>

            {/* Bulk delete bar */}
            {selected.size > 0 && (
                <div className="flex items-center justify-between px-4 py-2.5 rounded-lg bg-red-500/10 border border-red-500/30">
                    <span className="text-sm text-red-400 font-medium">{selected.size} movie{selected.size > 1 ? "s" : ""} selected</span>
                    <button
                        onClick={() => setDeleteTarget("bulk")}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500 text-white text-sm font-semibold border-0 cursor-pointer hover:bg-red-600">
                        <MdDelete /> Delete Selected
                    </button>
                </div>
            )}

            {/* Movie Grid */}
            {loading ? <Loader /> : movies.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 gap-3 text-[var(--color-text-muted)]">
                    <MdMovieFilter className="text-6xl" />
                    <p className="text-sm">No movies found</p>
                </div>
            ) : (
                <>
                    {/* Select all */}
                    <div className="flex items-center gap-2 mb-2">
                        <input type="checkbox" checked={selected.size === pageMovies.length && pageMovies.length > 0}
                            onChange={toggleSelectAll}
                            className="w-4 h-4 accent-[var(--color-primary)] cursor-pointer" />
                        <span className="text-xs text-[var(--color-text-muted)]">Select all on this page</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
                        {pageMovies.map(movie => (
                            <div key={movie._id} className="group rounded-xl overflow-hidden border border-[var(--color-border)] bg-[var(--color-card-bg)] hover:-translate-y-1 hover:shadow-2xl transition-all duration-200 flex flex-col">
                                {/* Poster */}
                                <div className="relative aspect-[2/3] overflow-hidden bg-[var(--color-secondary-bg)]">
                                    {movie.poster
                                        ? <img src={movie.poster} alt={movie.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                                        : <div className="w-full h-full flex items-center justify-center"><MdMovieFilter className="text-5xl text-[var(--color-text-muted)]" /></div>
                                    }
                                    <span className={`absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded border ${statusStyle[movie.status]}`}>
                                        {movie.status}
                                    </span>
                                    <span className="absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded bg-black/70 text-white border border-white/20">
                                        {movie.rating}
                                    </span>
                                    {/* Checkbox */}
                                    <input
                                        type="checkbox"
                                        checked={selected.has(movie._id)}
                                        onChange={() => toggleSelect(movie._id)}
                                        onClick={e => e.stopPropagation()}
                                        className="absolute bottom-2 left-2 w-4 h-4 accent-[var(--color-primary)] cursor-pointer z-10"
                                    />
                                    {/* Hover actions */}
                                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                                        <button onClick={() => openEdit(movie)} className="p-2 rounded-full bg-blue-500/80 text-white border-0 cursor-pointer hover:bg-blue-500"><MdEdit /></button>
                                        <button onClick={() => setDeleteTarget(movie._id)} className="p-2 rounded-full bg-red-500/80 text-white border-0 cursor-pointer hover:bg-red-500"><MdDelete /></button>
                                    </div>
                                </div>

                                {/* Info */}
                                <div className="p-3 flex flex-col gap-1.5 flex-1">
                                    <h3 className="text-sm font-bold text-[var(--color-text)] m-0 line-clamp-1">{movie.title}</h3>
                                    {movie.description && movie.description && (
                                        <p className="text-[11px] text-[var(--color-text-muted)] m-0 line-clamp-2">{movie.description}</p>
                                    )}
                                    <p className="text-xs text-[var(--color-text-muted)] m-0">{formatDuration(movie.duration)}</p>
                                    <div className="flex flex-wrap gap-1">
                                        {movie.genre?.slice(0, 2).map(g => (
                                            <span key={g} className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] border border-[var(--color-primary)]/20">{g}</span>
                                        ))}
                                    </div>
                                    <p className="text-[10px] text-[var(--color-text-muted)] m-0">{movie.language?.join(", ")}</p>
                                    {movie.theatreNames?.length > 0 && (
                                        <div className="flex flex-wrap gap-1 mt-0.5">
                                            {movie.theatreNames.map(t => (
                                                <span key={t} className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--color-secondary-bg)] text-[var(--color-text-muted)] border border-[var(--color-border)] truncate max-w-full" title={t}>
                                                    🎭 {t}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                    <Pagination
                        page={safePage}
                        totalPages={totalPages}
                        onChange={setPage}
                        total={movies.length}
                        perPage={PER_PAGE}
                        className="mt-5 rounded-xl border border-[var(--color-border)]"
                    />
                </>
            )}

            {/* Edit Modal */}
            {editTarget && (
                <Modal onClose={() => setEditTarget(null)} className="p-4">
                    <div className="w-full max-w-2xl bg-[var(--color-card-bg)] border border-[var(--color-border)] rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
                        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-[var(--color-border)] shrink-0">
                            <h2 className="text-lg font-bold text-[var(--color-text)] m-0">Edit Movie</h2>
                            <button onClick={() => setEditTarget(null)} className="bg-transparent border-0 text-xl text-[var(--color-text-muted)] cursor-pointer"><MdClose /></button>
                        </div>

                        <div className="overflow-y-auto flex-1 p-6 flex flex-col gap-4">
                            {/* Poster */}
                            <div>
                                <label className={labelClass}>Poster</label>
                                <label className="flex items-center gap-4 cursor-pointer">
                                    <img src={editPosterPreview} alt="poster" className="w-16 h-24 object-cover rounded-lg border border-[var(--color-border)]" />
                                    <span className="text-xs text-[var(--color-primary)] underline">Change poster</span>
                                    <input type="file" accept="image/jpeg,image/jpg,image/png,image/webp,image/avif" className="hidden" onChange={e => {
                                        const f = e.target.files[0];
                                        if (f) { setEditPoster(f); setEditPosterPreview(URL.createObjectURL(f)); }
                                    }} />
                                </label>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="md:col-span-2">
                                    <label className={labelClass}>Theatre *</label>
                                    <Dropdown
                                        value={editForm.theatreId}
                                        onChange={v => setEditForm(p => ({ ...p, theatreId: v }))}
                                        options={theatres.map(t => ({
                                            label: `${t.theatreName}${t.address?.city ? ` — ${t.address.city}` : ""}`,
                                            value: t._id
                                        }))}
                                        placeholder="Select theatre"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className={labelClass}>Title</label>
                                    <input name="title" value={editForm.title} onChange={e => setEditForm(p => ({ ...p, title: e.target.value }))} className={inputClass} />
                                </div>
                                <div className="md:col-span-2">
                                    <label className={labelClass}>Description</label>
                                    <textarea name="description" value={editForm.description} onChange={e => setEditForm(p => ({ ...p, description: e.target.value }))} rows={3} className={`${inputClass} resize-y`} />
                                </div>
                                <div>
                                    <label className={labelClass}>Director</label>
                                    <input value={editForm.director} onChange={e => setEditForm(p => ({ ...p, director: e.target.value }))} className={inputClass} />
                                </div>
                                <div>
                                    <label className={labelClass}>Duration (mins)</label>
                                    <input type="number" value={editForm.duration} onChange={e => setEditForm(p => ({ ...p, duration: e.target.value }))} className={inputClass} />
                                </div>
                                <div>
                                    <label className={labelClass}>Release Date</label>
                                    <input type="date" value={editForm.releaseDate} onChange={e => setEditForm(p => ({ ...p, releaseDate: e.target.value }))} className={inputClass} />
                                </div>
                                <div>
                                    <label className={labelClass}>Trailer URL</label>
                                    <input value={editForm.trailerUrl} onChange={e => setEditForm(p => ({ ...p, trailerUrl: e.target.value }))} className={inputClass} />
                                </div>
                            </div>

                            {/* Rating */}
                            <div>
                                <label className={labelClass}>Rating</label>
                                <div className="flex gap-2">
                                    {RATINGS.map(r => (
                                        <button key={r} type="button" onClick={() => setEditForm(p => ({ ...p, rating: r }))}
                                            className={`px-4 py-1.5 rounded-full border text-sm font-semibold cursor-pointer transition-all ${editForm.rating === r ? "bg-[var(--color-primary)] border-[var(--color-primary)] text-white" : "bg-transparent border-[var(--color-border)] text-[var(--color-text-secondary)]"}`}>
                                            {r}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Status */}
                            <div>
                                <label className={labelClass}>Status</label>
                                <div className="flex gap-2 flex-wrap">
                                    {STATUSES.map(s => (
                                        <button key={s} type="button" onClick={() => setEditForm(p => ({ ...p, status: s }))}
                                            className={`px-4 py-1.5 rounded-full border text-sm font-semibold cursor-pointer transition-all ${editForm.status === s ? "bg-[var(--color-primary)] border-[var(--color-primary)] text-white" : "bg-transparent border-[var(--color-border)] text-[var(--color-text-secondary)]"}`}>
                                            {s}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Genre */}
                            <div>
                                <div className="flex items-center gap-3 mb-1.5">
                                    <label className={`${labelClass} mb-0`}>Genre</label>
                                    <label className="flex items-center gap-1.5 cursor-pointer select-none">
                                        <input
                                            type="checkbox"
                                            checked={editGenres.length === GENRES.length}
                                            onChange={() => setEditGenres(editGenres.length === GENRES.length ? [] : GENRES)}
                                            className="w-4 h-4 accent-[var(--color-primary)] cursor-pointer"
                                        />
                                        <span className="text-xs font-semibold text-[var(--color-text-secondary)]">Select All</span>
                                    </label>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {GENRES.map(g => (
                                        <button key={g} type="button" onClick={() => setEditGenres(p => p.includes(g) ? p.filter(x => x !== g) : [...p, g])}
                                            className={`px-3 py-1 rounded-full border text-xs cursor-pointer transition-all ${editGenres.includes(g) ? "bg-[var(--color-primary)] border-[var(--color-primary)] text-white" : "bg-transparent border-[var(--color-border)] text-[var(--color-text-secondary)]"}`}>
                                            {g}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Language */}
                            <div>
                                <div className="flex items-center gap-3 mb-1.5">
                                    <label className={`${labelClass} mb-0`}>Language</label>
                                    <label className="flex items-center gap-1.5 cursor-pointer select-none">
                                        <input
                                            type="checkbox"
                                            checked={editLanguages.length === LANGUAGES.length}
                                            onChange={() => setEditLanguages(editLanguages.length === LANGUAGES.length ? [] : LANGUAGES)}
                                            className="w-4 h-4 accent-[var(--color-primary)] cursor-pointer"
                                        />
                                        <span className="text-xs font-semibold text-[var(--color-text-secondary)]">Select All</span>
                                    </label>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {LANGUAGES.map(l => (
                                        <button key={l} type="button" onClick={() => setEditLanguages(p => p.includes(l) ? p.filter(x => x !== l) : [...p, l])}
                                            className={`px-3 py-1 rounded-full border text-xs cursor-pointer transition-all ${editLanguages.includes(l) ? "bg-[var(--color-primary)] border-[var(--color-primary)] text-white" : "bg-transparent border-[var(--color-border)] text-[var(--color-text-secondary)]"}`}>
                                            {l}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-3 px-6 py-4 border-t border-[var(--color-border)] shrink-0">
                            <button onClick={() => setEditTarget(null)} className="flex-1 py-2 rounded-lg text-sm border border-[var(--color-border)] text-[var(--color-text-secondary)] bg-transparent cursor-pointer hover:bg-[var(--color-secondary-bg)]">Cancel</button>
                            <button onClick={handleEditSubmit} disabled={editLoading} className="flex-1 py-2 rounded-lg text-sm font-semibold bg-[var(--color-primary)] text-white border-0 cursor-pointer hover:opacity-90 disabled:opacity-50">
                                {editLoading ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    </div>
                </Modal>
            )}

            {deleteTarget && (
                <ConfirmModal
                    message={deleteTarget === "bulk"
                        ? `Are you sure you want to delete ${selected.size} movie(s)? This action cannot be undone.`
                        : "Are you sure you want to delete this movie? This action cannot be undone."
                    }
                    onConfirm={deleteTarget === "bulk" ? handleBulkDelete : handleDelete}
                    onCancel={() => setDeleteTarget(null)}
                />
            )}
        </div>
    );
};

export default ViewMovies;
