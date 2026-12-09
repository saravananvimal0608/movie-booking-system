import { useEffect, useState } from "react";
import { MdSearch, MdTheaters, MdClose, MdCheck, MdBlock, MdLocationOn, MdEdit, MdDelete } from "react-icons/md";
import toast from "react-hot-toast";
import { commonApi } from "../../common/instance";
import Title from "../commonComponent/Title";
import Loader from "../commonComponent/Loader";
import EmptyState from "../commonComponent/EmptyState";
import Dropdown from "../commonComponent/Dropdown";
import ConfirmModal from "../commonComponent/ConfirmModal";
import Modal from "../commonComponent/Modal";

const STATUS_STYLE = {
    ACTIVE: "bg-green-500/15 text-green-400 border-green-500/30",
    INACTIVE: "bg-gray-500/15 text-gray-400 border-gray-500/30",
    PENDING: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
};

const FACILITIES_OPTIONS = ["Parking", "Food Court", "Dolby Atmos", "IMAX", "4DX", "Wheelchair Access"];

const AdminTheatres = () => {
    const [theatres, setTheatres] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filterStatus, setFilterStatus] = useState("");
    const [confirm, setConfirm] = useState(null); // { id, action, label }
    const [editTarget, setEditTarget] = useState(null);
    const [form, setForm] = useState({ theatreName: "", description: "", facilities: [] });
    const [images, setImages] = useState([]);
    const [editLoading, setEditLoading] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);

    const fetchTheatres = () => {
        setLoading(true);
        commonApi({ endpoint: "theatre/getAllTheatre" })
            .then(res => setTheatres(res.data.data || []))
            .catch(console.log)
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchTheatres(); }, []);

    const updateStatus = async () => {
        try {
            await commonApi({ method: "PUT", endpoint: `theatre/update/${confirm.id}`, data: JSON.stringify({ status: confirm.action }), headers: { "Content-Type": "application/json" } });
            setTheatres(p => p.map(t => t._id === confirm.id ? { ...t, status: confirm.action } : t));
            window.dispatchEvent(new Event("theatre:updated"));
            toast.success(`Theatre ${confirm.action.toLowerCase()} successfully`);
        } catch (err) {
            toast.error(err?.response?.data?.message || "Failed to update status");
        } finally {
            setConfirm(null);
        }
    };

    const openEdit = (t) => {
        setEditTarget(t);
        setForm({ theatreName: t.theatreName, description: t.description, facilities: t.facilities || [] });
        setImages([]);
    };

    const toggleFacility = (f) => {
        setForm(prev => ({
            ...prev,
            facilities: prev.facilities.includes(f) ? prev.facilities.filter(x => x !== f) : [...prev.facilities, f]
        }));
    };

    const handleUpdate = async () => {
        setEditLoading(true);
        try {
            const formData = new FormData();
            formData.append("theatreName", form.theatreName);
            formData.append("description", form.description);
            formData.append("facilities", JSON.stringify(form.facilities));
            images.forEach(img => formData.append("images", img));
            await commonApi({ method: "PUT", endpoint: `theatre/update/${editTarget._id}`, data: formData, headers: { "Content-Type": "multipart/form-data" } });
            setEditTarget(null);
            fetchTheatres();
            window.dispatchEvent(new Event("theatre:updated"));
            toast.success("Theatre updated successfully");
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to update theatre");
        } finally {
            setEditLoading(false);
        }
    };

    const handleDelete = async () => {
        try {
            await commonApi({ method: "DELETE", endpoint: `theatre/delete/${deleteTarget}` });
            fetchTheatres();
            window.dispatchEvent(new Event("theatre:updated"));
            toast.success("Theatre deleted successfully");
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to delete theatre");
        } finally {
            setDeleteTarget(null);
        }
    };

    const filtered = theatres.filter(t => {
        const q = search.toLowerCase();
        const matchSearch = !q || t.theatreName?.toLowerCase().includes(q) || t.address?.city?.toLowerCase().includes(q);
        const matchStatus = !filterStatus || t.status === filterStatus;
        return matchSearch && matchStatus;
    });

    const hasFilters = search || filterStatus;

    return (
        <div className="flex flex-col gap-6">
            <Title title="All Theatres" subtitle="Manage and approve theatres across the platform" />

            {/* Filters */}
            <div className="flex flex-wrap gap-3 items-center">
                <div className="relative flex-1 min-w-[200px]">
                    <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
                    <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or city..."
                        className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[var(--color-secondary-bg)] border border-[var(--color-border)] text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]" />
                </div>
                <Dropdown value={filterStatus} onChange={setFilterStatus} className="min-w-[150px]"
                    options={[{ label: "All Status", value: "" }, { label: "Active", value: "ACTIVE" }, { label: "Pending", value: "PENDING" }, { label: "Inactive", value: "INACTIVE" }]} />
                {hasFilters && (
                    <button onClick={() => { setSearch(""); setFilterStatus(""); }}
                        className="flex items-center gap-1 px-3 py-2.5 rounded-lg border border-[var(--color-border)] text-sm text-[var(--color-text-secondary)] bg-transparent cursor-pointer hover:bg-[var(--color-secondary-bg)]">
                        <MdClose /> Clear
                    </button>
                )}
                <span className="ml-auto text-xs text-[var(--color-text-muted)]">{filtered.length} theatre{filtered.length !== 1 ? "s" : ""}</span>
            </div>

            {loading ? <Loader /> : filtered.length === 0 ? (
                <EmptyState icon={MdTheaters} title="No Theatres Found" message="No theatres match your filters." />
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {filtered.map(t => (
                        <div key={t._id} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card-bg)] overflow-hidden flex flex-col">

                            {/* Image */}
                            <div className="h-36 bg-[var(--color-secondary-bg)] overflow-hidden relative">
                                {t.images?.[0]
                                    ? <img src={t.images[0]} alt={t.theatreName} className="w-full h-full object-cover" />
                                    : <div className="w-full h-full flex items-center justify-center"><MdTheaters className="text-5xl text-[var(--color-text-muted)]" /></div>
                                }
                                <span className={`absolute top-2 right-2 text-[10px] font-bold px-2.5 py-1 rounded-full border ${STATUS_STYLE[t.status] ?? STATUS_STYLE.PENDING}`}>
                                    {t.status}
                                </span>
                            </div>

                            {/* Info */}
                            <div className="p-4 flex flex-col gap-2 flex-1">
                                <h3 className="text-sm font-bold text-[var(--color-text)] capitalize">{t.theatreName}</h3>

                                {t.address?.city && (
                                    <p className="flex items-center gap-1 text-xs text-[var(--color-text-muted)]">
                                        <MdLocationOn className="shrink-0" />
                                        {[t.address.area, t.address.city, t.address.state].filter(Boolean).join(", ")}
                                    </p>
                                )}

                                {/* Owner */}
                                <p className="text-xs text-[var(--color-text-secondary)]">
                                    Owner: <span className="font-semibold text-[var(--color-text)]">{t.userId?.name || t.userId?.firstName || "—"}</span>
                                </p>

                                {/* Facilities */}
                                {t.facilities?.length > 0 && (
                                    <div className="flex flex-wrap gap-1 mt-1">
                                        {t.facilities.slice(0, 3).map(f => (
                                            <span key={f} className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] border border-[var(--color-primary)]/20">{f}</span>
                                        ))}
                                        {t.facilities.length > 3 && (
                                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--color-secondary-bg)] text-[var(--color-text-muted)] border border-[var(--color-border)]">+{t.facilities.length - 3}</span>
                                        )}
                                    </div>
                                )}

                                {/* Actions */}
                                <div className="flex gap-2 mt-auto pt-3">
                                    {t.status !== "ACTIVE" && (
                                        <button onClick={() => setConfirm({ id: t._id, action: "ACTIVE", label: "approve" })}
                                            className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs font-semibold bg-green-500/10 text-green-400 border border-green-500/30 hover:bg-green-500/20 cursor-pointer transition-colors">
                                            <MdCheck /> Approve
                                        </button>
                                    )}
                                    {t.status !== "INACTIVE" && (
                                        <button onClick={() => setConfirm({ id: t._id, action: "INACTIVE", label: "deactivate" })}
                                            className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20 cursor-pointer transition-colors">
                                            <MdBlock /> Deactivate
                                        </button>
                                    )}
                                    <button onClick={() => openEdit(t)} title="Edit theatre"
                                        className="flex items-center justify-center px-2.5 py-1.5 rounded-lg bg-blue-500/10 text-[var(--color-primary)] border border-blue-500/30 hover:bg-blue-500/20 cursor-pointer transition-colors">
                                        <MdEdit />
                                    </button>
                                    <button onClick={() => setDeleteTarget(t._id)} title="Delete theatre"
                                        className="flex items-center justify-center px-2.5 py-1.5 rounded-lg bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20 cursor-pointer transition-colors">
                                        <MdDelete />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {confirm && (
                <ConfirmModal
                    title={confirm.action === "ACTIVE" ? "Approve Theatre" : "Deactivate Theatre"}
                    message={`Are you sure you want to ${confirm.label} this theatre?`}
                    confirmLabel={confirm.action === "ACTIVE" ? "Approve" : "Deactivate"}
                    confirmClass={confirm.action === "ACTIVE" ? "bg-green-500 hover:bg-green-600" : "bg-red-500 hover:bg-red-600"}
                    iconClass={confirm.action === "ACTIVE" ? "bg-green-500/10 border-green-500/30 text-green-400" : "bg-red-500/10 border-red-500/30 text-red-400"}
                    onConfirm={updateStatus}
                    onCancel={() => setConfirm(null)}
                />
            )}

            {/* Delete Confirmation */}
            {deleteTarget && (
                <ConfirmModal
                    message="Are you sure you want to delete this theatre? This action cannot be undone."
                    onConfirm={handleDelete}
                    onCancel={() => setDeleteTarget(null)}
                />
            )}

            {/* Edit Modal */}
            {editTarget && (
                <Modal onClose={() => setEditTarget(null)}>
                    <div className="w-full max-w-md bg-[var(--color-card-bg)] border border-[var(--color-border)] rounded-2xl p-6 flex flex-col gap-4 shadow-2xl">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold text-[var(--color-text)] m-0">Edit Theatre</h2>
                            <button onClick={() => setEditTarget(null)} className="text-[var(--color-text-muted)] hover:text-[var(--color-text)] cursor-pointer bg-transparent border-0 text-xl"><MdClose /></button>
                        </div>
                        <div className="flex flex-col gap-3">
                            <input value={form.theatreName} onChange={e => setForm(p => ({ ...p, theatreName: e.target.value }))} placeholder="Theatre Name" className="w-full px-3 py-2 rounded-lg bg-[var(--color-secondary-bg)] border border-[var(--color-border)] text-[var(--color-text)] text-sm outline-none focus:border-[var(--color-primary)]" />
                            <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Description" rows={2} className="w-full px-3 py-2 rounded-lg bg-[var(--color-secondary-bg)] border border-[var(--color-border)] text-[var(--color-text)] text-sm outline-none focus:border-[var(--color-primary)] resize-none" />
                            <div>
                                <div className="flex items-center gap-3 mb-1">
                                    <p className="text-xs text-[var(--color-text-secondary)] m-0">Facilities</p>
                                    <label className="flex items-center gap-1.5 cursor-pointer select-none">
                                        <input
                                            type="checkbox"
                                            checked={form.facilities.length === FACILITIES_OPTIONS.length}
                                            onChange={() => setForm(p => ({ ...p, facilities: p.facilities.length === FACILITIES_OPTIONS.length ? [] : [...FACILITIES_OPTIONS] }))}
                                            className="w-4 h-4 accent-[var(--color-primary)] cursor-pointer"
                                        />
                                        <span className="text-xs font-semibold text-[var(--color-text-secondary)]">Select All</span>
                                    </label>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {FACILITIES_OPTIONS.map(f => (
                                        <button key={f} onClick={() => toggleFacility(f)} className={`text-xs px-3 py-1 rounded-full border cursor-pointer transition-colors ${form.facilities.includes(f) ? "bg-[var(--color-primary)] border-[var(--color-primary)] text-white" : "bg-transparent border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]"}`}>{f}</button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <p className="text-xs text-[var(--color-text-secondary)] mb-1">Replace Images (max 5)</p>
                                <input type="file" accept="image/*" multiple onChange={e => setImages(Array.from(e.target.files).slice(0, 5))} className="text-xs text-[var(--color-text-secondary)] file:mr-2 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:bg-blue-500/10 file:text-[var(--color-primary)] cursor-pointer" />
                            </div>
                        </div>
                        <div className="flex gap-3 pt-1">
                            <button onClick={() => setEditTarget(null)} className="flex-1 py-2 rounded-lg text-sm border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-secondary-bg)] transition-colors cursor-pointer bg-transparent">Cancel</button>
                            <button onClick={handleUpdate} disabled={editLoading} className="flex-1 py-2 rounded-lg text-sm font-semibold bg-[var(--color-primary)] text-white hover:opacity-90 transition-opacity cursor-pointer border-0 disabled:opacity-50">{editLoading ? "Saving..." : "Save Changes"}</button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default AdminTheatres;
