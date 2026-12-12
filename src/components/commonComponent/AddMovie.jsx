import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { MdClose, MdAdd, MdMovieFilter } from "react-icons/md";
import { commonApi } from "../../common/instance";
import { getRole } from "../../common/getRole";
import Title from "./Title";
import DatePicker from "./DatePicker";
import Dropdown from "./Dropdown";

const GENRES = ['Action', 'Comedy', 'Drama', 'Horror', 'Romance', 'Thriller', 'Sci-Fi', 'Animation', 'Documentary', 'Fantasy', 'Mystery', 'Adventure'];
const LANGUAGES = ['Hindi', 'English', 'Tamil', 'Telugu', 'Malayalam', 'Kannada', 'Bengali', 'Marathi', 'Punjabi'];
const RATINGS = ['U', 'UA', 'A', 'S'];
const STATUSES = ['UPCOMING', 'RELEASED', 'INACTIVE'];

const inputClass = "w-full px-3.5 py-3 rounded-lg bg-[var(--color-primary-bg)] border border-[var(--color-border)] text-sm text-[var(--color-text)] placeholder-[var(--color-text-muted)] outline-none focus:border-[var(--color-primary)] transition-colors duration-200";
const labelClass = "block mb-1.5 text-sm font-medium text-[var(--color-text-secondary)]";

const defaultForm = {
    title: "", description: "", duration: "", releaseDate: "",
    director: "", trailerUrl: "", rating: "UA", status: "UPCOMING"
};

const AddMovie = () => {
    const navigate = useNavigate();
    const [form, setForm] = useState(defaultForm);
    const [genres, setGenres] = useState([]);
    const [languages, setLanguages] = useState([]);
    const [cast, setCast] = useState([{ name: "", role: "", image: null, imagePreview: null }]);
    const [poster, setPoster] = useState(null);
    const [banner, setBanner] = useState(null);
    const [posterPreview, setPosterPreview] = useState(null);
    const [bannerPreview, setBannerPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [theatres, setTheatres] = useState([]);
    const [theatreId, setTheatreId] = useState("");
    const isSuperAdmin = getRole() === "SUPER_ADMIN";

    // revoke object URLs on unmount
    useEffect(() => () => {
        if (posterPreview) URL.revokeObjectURL(posterPreview);
        if (bannerPreview) URL.revokeObjectURL(bannerPreview);
        cast.forEach(c => { if (c.imagePreview) URL.revokeObjectURL(c.imagePreview); });
    }, [posterPreview, bannerPreview]);

    const handleChange = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

    const toggleGenre = (g) => setGenres(p => p.includes(g) ? p.filter(x => x !== g) : [...p, g]);
    const toggleLanguage = (l) => setLanguages(p => p.includes(l) ? p.filter(x => x !== l) : [...p, l]);

    const updateCast = (i, field, val) => setCast(p => p.map((c, idx) => idx === i ? { ...c, [field]: val } : c));
    const addCast = () => setCast(p => [...p, { name: "", role: "", image: null, imagePreview: null }]);
    const removeCast = (i) => setCast(p => p.filter((_, idx) => idx !== i));
    const handleCastImage = (i, file) => {
        if (!file) return;
        const preview = URL.createObjectURL(file);
        setCast(p => p.map((c, idx) => idx === i ? { ...c, image: file, imagePreview: preview } : c));
    };


    const getAllTheatre = async () => {
        try {
            const res = await commonApi({ endpoint: "theatre/getAllTheatre" })
            setTheatres(res?.data?.data || [])
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to load theatres")
        }
    }
    const handlePoster = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setPoster(file);
        setPosterPreview(URL.createObjectURL(file));
    };

    const handleBanner = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setBanner(file);
        setBannerPreview(URL.createObjectURL(file));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!theatreId) { toast.error("Select a theatre"); return; }
        if (form.releaseDate < new Date().toISOString().split("T")[0]) {
            toast.error("Release date cannot be in the past");
            return;
        }
        if (genres.length === 0) { toast.error("Select at least one genre"); return; }
        if (languages.length === 0) { toast.error("Select at least one language"); return; }
        if (!poster) { toast.error("Movie poster is required"); return; }

        const formData = new FormData();
        Object.entries(form).forEach(([k, v]) => formData.append(k, v));
        formData.append("genre", JSON.stringify(genres));
        formData.append("language", JSON.stringify(languages));
        formData.append("cast", JSON.stringify(cast.filter(c => c.name).map(({ name, role }) => ({ name, role }))));
        formData.append("poster", poster);
        if (banner) formData.append("banner", banner);
        cast.filter(c => c.name).forEach(c => formData.append("castImages", c.image || new Blob([])));
        formData.append("theatreId", theatreId);
        if (isSuperAdmin) {
            const owner = theatres.find(t => t._id === theatreId)?.userId;
            formData.append("userId", typeof owner === "object" ? owner?._id : owner);
        }

        setLoading(true);
        try {
            await commonApi({ method: "POST", endpoint: "movie/add", data: formData });
            toast.success("Movie added successfully");
            navigate(getRole() === "SUPER_ADMIN" ? "/admin/movies" : "/theatre/movies");
        } catch (err) {
            toast.error(err?.response?.data?.message || "Failed to add movie");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getAllTheatre()
    }, [])
    return (
        <div>
            <Title title="Add Movie" subtitle="Add a new movie to the platform" />

            <form onSubmit={handleSubmit} className="max-w-7xl bg-[var(--color-secondary-bg)] border border-[var(--color-border)] rounded-xl p-6 md:p-8">

                {/* Theatre selector — the theatre this movie belongs to */}
                <div className="mb-6 max-w-md">
                    <label className={labelClass}>Select Theatre *</label>
                    <Dropdown
                        value={theatreId}
                        onChange={setTheatreId}
                        options={theatres.map(t => ({
                            label: `${t.theatreName}${t.address?.city ? ` — ${t.address.city}` : ""}`,
                            value: t._id
                        }))}
                        placeholder="Select theatre"
                    />
                </div>

                {/* Poster + Banner upload row */}
                <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-6 mb-6">
                    {/* Poster */}
                    <div className="max-w-[260px] w-full mx-auto md:mx-0">
                        <label className={labelClass}>Movie Poster *</label>
                        <label className="flex flex-col items-center justify-center aspect-[2/3] rounded-xl border-2 border-dashed border-[var(--color-border)] cursor-pointer hover:border-[var(--color-primary)] transition-colors overflow-hidden relative bg-[var(--color-primary-bg)]">
                            {posterPreview
                                ? <img src={posterPreview} alt="Poster" className="w-full h-full object-cover" />
                                : <div className="flex flex-col items-center gap-2 text-[var(--color-text-muted)]">
                                    <MdMovieFilter className="text-4xl" />
                                    <span className="text-xs">Click to upload poster</span>
                                </div>
                            }
                            <input type="file" accept="image/jpeg,image/jpg,image/png,image/webp,image/avif" onChange={handlePoster} className="hidden" />
                        </label>
                    </div>

                    {/* Banner */}
                    <div>
                        <label className={labelClass}>Movie Banner <span className="text-[var(--color-text-muted)] font-normal">(optional)</span></label>
                        <label className="flex flex-col items-center justify-center h-56 md:h-full rounded-xl border-2 border-dashed border-[var(--color-border)] cursor-pointer hover:border-[var(--color-primary)] transition-colors overflow-hidden relative bg-[var(--color-primary-bg)]">
                            {bannerPreview
                                ? <img src={bannerPreview} alt="Banner" className="w-full h-full object-cover" />
                                : <div className="flex flex-col items-center gap-2 text-[var(--color-text-muted)]">
                                    <MdMovieFilter className="text-4xl" />
                                    <span className="text-xs">Click to upload banner</span>
                                </div>
                            }
                            <input type="file" accept="image/jpeg,image/jpg,image/png,image/webp,image/avif" onChange={handleBanner} className="hidden" />
                        </label>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                    <div className="md:col-span-2">
                        <label className={labelClass}>Movie Title *</label>
                        <input name="title" value={form.title} onChange={handleChange} placeholder="e.g. Kalki 2898 AD" required className={inputClass} />
                    </div>

                    <div className="md:col-span-2">
                        <label className={labelClass}>Description *</label>
                        <textarea name="description" value={form.description} onChange={handleChange} rows={3} placeholder="Movie synopsis..." required className={`${inputClass} resize-y`} />
                    </div>

                    <div>
                        <label className={labelClass}>Director *</label>
                        <input name="director" value={form.director} onChange={handleChange} placeholder="Director name" required className={inputClass} />
                    </div>

                    <div>
                        <label className={labelClass}>Duration (minutes) *</label>
                        <input name="duration" type="number" min={1} value={form.duration} onChange={handleChange} placeholder="e.g. 150" required className={inputClass} />
                    </div>

                    <div>
                        <label className={labelClass}>Release Date *</label>
                        <DatePicker
                            value={form.releaseDate}
                            onChange={v => setForm(p => ({ ...p, releaseDate: v }))}
                            min={new Date().toISOString().split("T")[0]}
                            placeholder="Select release date"
                        />
                    </div>

                    <div>
                        <label className={labelClass}>Trailer URL</label>
                        <input name="trailerUrl" value={form.trailerUrl} onChange={handleChange} placeholder="YouTube embed URL" className={inputClass} />
                    </div>

                    <div>
                        <label className={labelClass}>Rating *</label>
                        <div className="flex gap-2 flex-wrap">
                            {RATINGS.map(r => (
                                <button key={r} type="button" onClick={() => setForm(p => ({ ...p, rating: r }))}
                                    className={`px-4 py-2 rounded-full border text-sm font-semibold cursor-pointer transition-all ${form.rating === r ? "bg-[var(--color-primary)] border-[var(--color-primary)] text-white" : "bg-transparent border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]"}`}>
                                    {r}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className={labelClass}>Status *</label>
                        <div className="flex gap-2 flex-wrap">
                            {STATUSES.map(s => (
                                <button key={s} type="button" onClick={() => setForm(p => ({ ...p, status: s }))}
                                    className={`px-4 py-2 rounded-full border text-sm font-semibold cursor-pointer transition-all ${form.status === s ? "bg-[var(--color-primary)] border-[var(--color-primary)] text-white" : "bg-transparent border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]"}`}>
                                    {s}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Genre */}
                    <div className="md:col-span-2">
                        <div className="flex items-center gap-3 mb-1.5">
                            <label className={`${labelClass} mb-0`}>Genre * <span className="font-normal text-[var(--color-text-muted)]">({genres.length} selected)</span></label>
                            <label className="flex items-center gap-1.5 cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    checked={genres.length === GENRES.length}
                                    onChange={() => setGenres(genres.length === GENRES.length ? [] : GENRES)}
                                    className="w-4 h-4 accent-[var(--color-primary)] cursor-pointer"
                                />
                                <span className="text-xs font-semibold text-[var(--color-text-secondary)]">Select All</span>
                            </label>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {GENRES.map(g => (
                                <button key={g} type="button" onClick={() => toggleGenre(g)}
                                    className={`px-4 py-1.5 rounded-full border text-sm cursor-pointer transition-all ${genres.includes(g) ? "bg-[var(--color-primary)] border-[var(--color-primary)] text-white" : "bg-transparent border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]"}`}>
                                    {g}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Language */}
                    <div className="md:col-span-2">
                        <div className="flex items-center gap-3 mb-1.5">
                            <label className={`${labelClass} mb-0`}>Language * <span className="font-normal text-[var(--color-text-muted)]">({languages.length} selected)</span></label>
                            <label className="flex items-center gap-1.5 cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    checked={languages.length === LANGUAGES.length}
                                    onChange={() => setLanguages(languages.length === LANGUAGES.length ? [] : LANGUAGES)}
                                    className="w-4 h-4 accent-[var(--color-primary)] cursor-pointer"
                                />
                                <span className="text-xs font-semibold text-[var(--color-text-secondary)]">Select All</span>
                            </label>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {LANGUAGES.map(l => (
                                <button key={l} type="button" onClick={() => toggleLanguage(l)}
                                    className={`px-4 py-1.5 rounded-full border text-sm cursor-pointer transition-all ${languages.includes(l) ? "bg-[var(--color-primary)] border-[var(--color-primary)] text-white" : "bg-transparent border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]"}`}>
                                    {l}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Cast */}
                    <div className="md:col-span-2">
                        <div className="flex items-center justify-between mb-2">
                            <label className={`${labelClass} mb-0`}>Cast</label>
                            <button type="button" onClick={addCast} className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-[var(--color-primary)] text-white border-0 cursor-pointer hover:opacity-90">
                                <MdAdd /> Add Cast
                            </button>
                        </div>
                        <div className="flex flex-col gap-3">
                            {cast.map((c, i) => (
                                <div key={i} className="flex gap-3 items-center">
                                    {/* Actor image */}
                                    <label className="shrink-0 w-12 h-12 rounded-full overflow-hidden border-2 border-dashed border-[var(--color-border)] cursor-pointer hover:border-[var(--color-primary)] transition-colors bg-[var(--color-primary-bg)] flex items-center justify-center">
                                        {c.imagePreview
                                            ? <img src={c.imagePreview} alt="actor" className="w-full h-full object-cover" />
                                            : <MdAdd className="text-[var(--color-text-muted)] text-lg" />
                                        }
                                        <input type="file" accept="image/jpeg,image/jpg,image/png,image/webp,image/avif" onChange={e => handleCastImage(i, e.target.files[0])} className="hidden" />
                                    </label>
                                    <input value={c.name} onChange={e => updateCast(i, "name", e.target.value)} placeholder="Actor name" className={`${inputClass} flex-1`} />
                                    <input value={c.role} onChange={e => updateCast(i, "role", e.target.value)} placeholder="Role (optional)" className={`${inputClass} flex-1`} />
                                    {cast.length > 1 && (
                                        <button type="button" onClick={() => removeCast(i)} className="text-red-400 bg-transparent border-0 cursor-pointer text-xl p-0 shrink-0"><MdClose /></button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <button type="submit" disabled={loading}
                    className="mt-8 w-full md:w-auto px-8 py-3 border-0 rounded-lg bg-[var(--color-primary)] text-white text-base font-semibold cursor-pointer transition-all hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed">
                    {loading ? "Adding..." : "Add Movie"}
                </button>
            </form>
        </div>
    );
};

export default AddMovie;
