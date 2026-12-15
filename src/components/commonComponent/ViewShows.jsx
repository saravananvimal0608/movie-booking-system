import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { MdAdd, MdClose, MdEdit, MdDelete, MdSchedule, MdSearch } from "react-icons/md";
import { commonApi } from "../../common/instance";
import { getRole } from "../../common/getRole";
import Title from "./Title";
import Loader from "./Loader";
import Modal from "./Modal";
import ConfirmModal from "./ConfirmModal";
import EmptyState from "./EmptyState";
import Dropdown from "./Dropdown";
import DatePicker from "./DatePicker";
import TimePicker from "./TimePicker";

const inputClass = "w-full px-3.5 py-3 rounded-lg bg-[var(--color-primary-bg)] border border-[var(--color-border)] text-sm text-[var(--color-text)] placeholder-[var(--color-text-muted)] outline-none focus:border-[var(--color-primary)] transition-colors duration-200";
const labelClass = "block mb-1.5 text-sm font-medium text-[var(--color-text-secondary)]";

const statusStyle = {
    ACTIVE:   "bg-green-500/20 text-green-400 border-green-500/30",
    INACTIVE: "bg-gray-500/20 text-gray-400 border-gray-500/30",
};

const formatTime = (t) => {
    if (!t) return "";
    const [h, m] = t.split(":").map(Number);
    const period = h >= 12 ? "PM" : "AM";
    const hour = h % 12 || 12;
    return `${hour}:${String(m).padStart(2, "0")} ${period}`;
};

const formatDate = (d) => {
    if (!d) return "";
    return new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const ViewShows = () => {
    const navigate = useNavigate();
    const [shows, setShows]           = useState([]);
    const [loading, setLoading]       = useState(true);
    const [theatres, setTheatres]     = useState([]);
    const [movies, setMovies]         = useState([]);
    const [search, setSearch]               = useState("");
    const [filterTheatre, setFilterTheatre] = useState("");
    const [filterStatus, setFilterStatus]   = useState("");
    const [filterDate, setFilterDate]       = useState("");
    const [editTarget, setEditTarget] = useState(null);
    const [form, setForm]             = useState({});
    const [editScreens, setEditScreens] = useState([]);
    const [editLoading, setEditLoading] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [selected, setSelected] = useState(new Set());
    const [bulkDeleting, setBulkDeleting] = useState(false);

    const fetchShows = async () => {
        setLoading(true);
        try {
            const params = {};
            if (filterTheatre) params.theatreId = filterTheatre;
            if (filterStatus)  params.status    = filterStatus;
            if (filterDate)    params.showDate  = filterDate;
            const res = await commonApi({ endpoint: "show/all", params });
            setShows(res.data.data || []);
        } catch (err) { console.log(err); }
        finally { setLoading(false); }
    };

    const fetchStaticData = async () => {
        try {
            const res = await commonApi({ endpoint: "theatre/getAllTheatre" });
            setTheatres(res.data.data || []);
        } catch (err) { console.log(err); }
    };

    const fetchMoviesForTheatre = async (theatreId) => {
        try {
            const res = await commonApi({ endpoint: "movie/all", params: { theatreId } });
            setMovies(res.data.data || []);
        } catch (err) { console.log(err); }
    };

    useEffect(() => { fetchStaticData(); }, []);
    useEffect(() => { fetchShows(); }, [filterTheatre, filterStatus, filterDate]);

    const fetchScreensForEdit = async (theatreId) => {
        try {
            const res = await commonApi({ endpoint: `screen/getScreensByTheatreId/${theatreId}` });
            setEditScreens(res.data.data || []);
        } catch (err) { console.log(err); }
    };

    const openEdit = (show) => {
        setEditTarget(show);
        setForm({
            theatreId: show.theatreId?._id || "",
            screenId:  show.screenId?._id  || "",
            movieId:   show.movieId?._id   || "",
            showDate:  show.showDate?.split("T")[0] || "",
            startTime: show.startTime,
            endTime:   show.endTime,
            status:    show.status
        });
        if (show.theatreId?._id) {
            fetchScreensForEdit(show.theatreId._id);
            fetchMoviesForTheatre(show.theatreId._id);
        }
    };

    const handleEditChange = (e) => {
        const { name, value } = e.target;
        if (name === "theatreId") {
            setForm(p => ({ ...p, theatreId: value, screenId: "" }));
            setEditScreens([]);
            if (value) fetchScreensForEdit(value);
            return;
        }
        setForm(p => ({ ...p, [name]: value }));
    };

    const handleDropdownChange = (name, value) => {
        if (name === "theatreId") {
            setForm(p => ({ ...p, theatreId: value, screenId: "", movieId: "" }));
            setEditScreens([]);
            setMovies([]);
            if (value) {
                fetchScreensForEdit(value);
                fetchMoviesForTheatre(value);
            }
            return;
        }
        setForm(p => ({ ...p, [name]: value }));
    };

    const handleUpdate = async () => {
        const { theatreId, screenId, movieId, showDate, startTime, endTime, status } = form;
        if (!theatreId || !screenId || !movieId || !showDate || !startTime || !endTime) {
            toast.error("All fields are required"); return;
        }
        if (endTime === startTime) { toast.error("End time cannot be the same as start time"); return; }

        setEditLoading(true);
        try {
            const res = await commonApi({
                method: "PUT",
                endpoint: `show/update/${editTarget._id}`,
                data: { theatreId, screenId, movieId, showDate, startTime, endTime, status }
            });
            setShows(p => p.map(s => s._id === editTarget._id ? res.data.data : s));
            setEditTarget(null);
            toast.success("Show timing updated successfully");
        } catch (err) {
            toast.error(err?.response?.data?.message || "Failed to update show timing");
        } finally { setEditLoading(false); }
    };

    const handleDelete = async () => {
        try {
            await commonApi({ method: "DELETE", endpoint: `show/delete/${deleteTarget}` });
            setShows(p => p.filter(s => s._id !== deleteTarget));
            toast.success("Show timing deleted successfully");
        } catch (err) {
            toast.error(err?.response?.data?.message || "Failed to delete show timing");
        } finally { setDeleteTarget(null); }
    };

    const toggleSelect = (id) => setSelected(prev => {
        const next = new Set(prev);
        next.has(id) ? next.delete(id) : next.add(id);
        return next;
    });

    const toggleSelectAll = () =>
        setSelected(selected.size === filtered.length ? new Set() : new Set(filtered.map(s => s._id)));

    const handleBulkDelete = async () => {
        setBulkDeleting(true);
        try {
            await commonApi({ method: "DELETE", endpoint: "show/deleteMany", data: { ids: [...selected] } });
            toast.success(`${selected.size} show(s) deleted`);
            setShows(p => p.filter(s => !selected.has(s._id)));
            setSelected(new Set());
        } catch (err) {
            toast.error(err?.response?.data?.message || "Failed to delete shows");
        } finally { setBulkDeleting(false); }
    };

    const hasFilters = search || filterTheatre || filterStatus || filterDate;

    const filtered = shows.filter(s => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return s.theatreId?.theatreName?.toLowerCase().includes(q)
            || s.screenId?.screenName?.toLowerCase().includes(q)
            || s.movieId?.title?.toLowerCase().includes(q);
    });

    // Dropdown option arrays
    const theatreOptions = [{ label: "All Theatres", value: "" }, ...theatres.map(t => ({ label: t.theatreName, value: t._id }))];
    const statusOptions  = [{ label: "All Status", value: "" }, { label: "Active", value: "ACTIVE" }, { label: "Inactive", value: "INACTIVE" }];
    const movieOptions   = [{ label: "Select Movie", value: "" }, ...movies.map(m => ({ label: m.title, value: m._id }))];
    const editTheatreOptions = [{ label: "Select Theatre", value: "" }, ...theatres.map(t => ({ label: t.theatreName, value: t._id }))];
    const editScreenOptions  = [{ label: "Select Screen", value: "" }, ...editScreens.map(s => ({ label: `${s.screenName}${s.screenType ? ` (${s.screenType})` : ""}`, value: s._id }))];
    const editStatusOptions  = [{ label: "Active", value: "ACTIVE" }, { label: "Inactive", value: "INACTIVE" }];

    return (
        <div className="flex flex-col gap-6">
            <Title title="Show Timings" subtitle="Manage movie show schedules">
                <button onClick={() => navigate(getRole() === "SUPER_ADMIN" ? "/admin/addShow" : "/theatre/addShow")}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--color-primary)] text-white text-sm font-semibold border-0 cursor-pointer hover:opacity-90 transition-opacity">
                    <MdAdd /> Add Show
                </button>
            </Title>

            {/* Filters */}
            <div className="flex flex-wrap gap-3 items-center">
                <div className="relative flex-1 min-w-[200px]">
                    <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
                    <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by theatre, screen or movie..."
                        className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[var(--color-secondary-bg)] border border-[var(--color-border)] text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]" />
                </div>
                <Dropdown
                    value={filterTheatre}
                    onChange={setFilterTheatre}
                    options={theatreOptions}
                    placeholder="All Theatres"
                    className="min-w-[180px]"
                />
                <DatePicker
                    value={filterDate}
                    onChange={setFilterDate}
                    placeholder="Filter by date"
                    className="min-w-[160px]"
                />
                <Dropdown
                    value={filterStatus}
                    onChange={setFilterStatus}
                    options={statusOptions}
                    placeholder="All Status"
                    className="min-w-[140px]"
                />
                {hasFilters && (
                    <button
                        onClick={() => { setSearch(""); setFilterTheatre(""); setFilterStatus(""); setFilterDate(""); }}
                        className="flex items-center gap-1 px-3 py-2.5 rounded-lg border border-[var(--color-border)] text-sm text-[var(--color-text-secondary)] bg-transparent cursor-pointer hover:bg-[var(--color-secondary-bg)] transition-colors"
                    >
                        <MdClose /> Clear
                    </button>
                )}
                <span className="ml-auto text-xs text-[var(--color-text-muted)]">
                    {filtered.length} show{filtered.length !== 1 ? "s" : ""}
                </span>
            </div>

            {/* Bulk delete bar */}
            {selected.size > 0 && (
                <div className="flex items-center justify-between px-4 py-2.5 rounded-lg bg-red-500/10 border border-red-500/30">
                    <span className="text-sm text-red-400 font-medium">{selected.size} show{selected.size > 1 ? "s" : ""} selected</span>
                    <button
                        onClick={() => setDeleteTarget("bulk")}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500 text-white text-sm font-semibold border-0 cursor-pointer hover:bg-red-600">
                        <MdDelete /> Delete Selected
                    </button>
                </div>
            )}

            {/* Table */}
            {loading ? <Loader /> : filtered.length === 0 ? (
                <EmptyState icon={MdSchedule} title="No Shows Found" message="There are no show timings yet. Add a show to get started." />
            ) : (
                <div className="w-full overflow-x-auto custom-scroll rounded-xl border border-[var(--color-border)] bg-[var(--color-card-bg)]">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-[var(--color-border)] bg-[var(--color-secondary-bg)]">
                                <th className="px-5 py-3.5">
                                    <input type="checkbox"
                                        checked={selected.size === filtered.length && filtered.length > 0}
                                        onChange={toggleSelectAll}
                                        className="w-4 h-4 accent-[var(--color-primary)] cursor-pointer" />
                                </th>
                                {["Theatre", "Screen", "Movie", "Date", "Timing", "Status", "Actions"].map((h, i) => (
                                    <th key={h} className={`px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)] ${i === 6 ? "text-right" : "text-left"}`}>
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((show, idx) => (
                                <tr key={show._id}
                                    className={`border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-secondary-bg)]/60 transition-colors ${idx % 2 === 0 ? "" : "bg-[var(--color-primary-bg)]/30"}`}>
                                    <td className="px-5 py-4">
                                        <input type="checkbox"
                                            checked={selected.has(show._id)}
                                            onChange={() => toggleSelect(show._id)}
                                            className="w-4 h-4 accent-[var(--color-primary)] cursor-pointer" />
                                    </td>
                                    <td className="px-5 py-4">
                                        <span className="font-medium text-[var(--color-text)] capitalize">{show.theatreId?.theatreName || "—"}</span>
                                    </td>
                                    <td className="px-5 py-4 text-[var(--color-text-secondary)]">{show.screenId?.screenName || "—"}</td>
                                    <td className="px-5 py-4">
                                        <span className="font-semibold text-[var(--color-text)]">{show.movieId?.title || "—"}</span>
                                    </td>
                                    <td className="px-5 py-4 whitespace-nowrap text-[var(--color-text-secondary)]">{formatDate(show.showDate)}</td>
                                    <td className="px-5 py-4 whitespace-nowrap">
                                        <span className="text-[var(--color-text-secondary)]">{formatTime(show.startTime)}</span>
                                        <span className="mx-1.5 text-[var(--color-text-muted)]">–</span>
                                        <span className="text-[var(--color-text-secondary)]">{formatTime(show.endTime)}</span>
                                    </td>
                                    <td className="px-5 py-4">
                                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${statusStyle[show.status] ?? statusStyle.INACTIVE}`}>
                                            {show.status}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4">
                                        <div className="flex items-center justify-end gap-2">
                                            <button onClick={() => openEdit(show)}
                                                className="p-1.5 rounded-lg bg-blue-500/10 text-[var(--color-primary)] border border-blue-500/30 hover:bg-blue-500/20 transition-colors cursor-pointer" title="Edit">
                                                <MdEdit />
                                            </button>
                                            <button onClick={() => setDeleteTarget(show._id)}
                                                className="p-1.5 rounded-lg bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20 transition-colors cursor-pointer" title="Delete">
                                                <MdDelete />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Edit Modal */}
            {editTarget && (
                <Modal onClose={() => setEditTarget(null)}>
                    <div className="w-full max-w-lg bg-[var(--color-card-bg)] border border-[var(--color-border)] rounded-2xl p-6 flex flex-col gap-4 shadow-2xl max-h-[90vh] overflow-y-auto custom-scroll">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold text-[var(--color-text)] m-0">Edit Show Timing</h2>
                            <button onClick={() => setEditTarget(null)} className="text-[var(--color-text-muted)] hover:text-[var(--color-text)] cursor-pointer bg-transparent border-0 text-xl"><MdClose /></button>
                        </div>

                        <div className="flex flex-col gap-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className={labelClass}>Theatre</label>
                                    <Dropdown value={form.theatreId} onChange={v => handleDropdownChange("theatreId", v)} options={editTheatreOptions} placeholder="Select Theatre" />
                                </div>
                                <div>
                                    <label className={labelClass}>Screen</label>
                                    <Dropdown value={form.screenId} onChange={v => handleDropdownChange("screenId", v)} options={editScreenOptions} placeholder="Select Screen" disabled={!form.theatreId} />
                                </div>
                            </div>

                            <div>
                                <label className={labelClass}>Movie</label>
                                <Dropdown value={form.movieId} onChange={v => handleDropdownChange("movieId", v)} options={movieOptions} placeholder="Select Movie" disabled={!form.theatreId} />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div>
                                    <label className={labelClass}>Show Date</label>
                                    <DatePicker
                                        value={form.showDate}
                                        onChange={v => setForm(p => ({ ...p, showDate: v }))}
                                        placeholder="Select date"
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>Start Time</label>
                                    <TimePicker
                                        value={form.startTime}
                                        onChange={v => setForm(p => ({ ...p, startTime: v }))}
                                        placeholder="Start time"
                                    />
                                </div>
                                <div>
                                    <label className={labelClass}>End Time</label>
                                    <TimePicker
                                        value={form.endTime}
                                        onChange={v => setForm(p => ({ ...p, endTime: v }))}
                                        placeholder="End time"
                                    />
                                    {form.startTime && form.endTime && form.endTime < form.startTime && (
                                        <p className="m-0 mt-1.5 text-xs text-[var(--color-warning)]">Show ends after midnight (next day)</p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className={labelClass}>Status</label>
                                <Dropdown value={form.status} onChange={v => handleDropdownChange("status", v)} options={editStatusOptions} placeholder="Select Status" />
                            </div>
                        </div>

                        <div className="flex gap-3 pt-1">
                            <button onClick={() => setEditTarget(null)} className="flex-1 py-2 rounded-lg text-sm border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-secondary-bg)] transition-colors cursor-pointer bg-transparent">Cancel</button>
                            <button onClick={handleUpdate} disabled={editLoading} className="flex-1 py-2 rounded-lg text-sm font-semibold bg-[var(--color-primary)] text-white hover:opacity-90 transition-opacity cursor-pointer border-0 disabled:opacity-50">
                                {editLoading ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    </div>
                </Modal>
            )}

            {deleteTarget && (
                <ConfirmModal
                    message={deleteTarget === "bulk"
                        ? `Are you sure you want to delete ${selected.size} show(s)? This action cannot be undone.`
                        : "Are you sure you want to delete this show timing?"
                    }
                    onConfirm={deleteTarget === "bulk" ? handleBulkDelete : handleDelete}
                    onCancel={() => setDeleteTarget(null)}
                />
            )}
        </div>
    );
};

export default ViewShows;
