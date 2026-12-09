import { useState } from "react";
import { commonApi } from "../../common/instance";
import Title from "./Title";
import TheatreGrid from "./TheatreGrid";
import ConfirmModal from "./ConfirmModal";
import Modal from "./Modal";
import { MdEdit, MdDelete, MdClose } from "react-icons/md";
import toast from "react-hot-toast";

const FACILITIES_OPTIONS = ["Parking", "Food Court", "Dolby Atmos", "IMAX", "4DX", "Wheelchair Access"];

const ViewTheatre = () => {
    const [editTarget, setEditTarget] = useState(null);
    const [form, setForm] = useState({ theatreName: "", description: "", facilities: [] });
    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [refetchFn, setRefetchFn] = useState(null);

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
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append("theatreName", form.theatreName);
            formData.append("description", form.description);
            formData.append("facilities", JSON.stringify(form.facilities));
            images.forEach(img => formData.append("images", img));
            await commonApi({ method: "PUT", endpoint: `theatre/update/${editTarget._id}`, data: formData, headers: { "Content-Type": "multipart/form-data" } });
            setEditTarget(null);
            refetchFn?.();
            window.dispatchEvent(new Event("theatre:updated"));
            toast.success("Theatre updated successfully");
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        try {
            await commonApi({ method: "DELETE", endpoint: `theatre/delete/${deleteTarget.id}` });
            deleteTarget.refetch();
            window.dispatchEvent(new Event("theatre:updated"));
            toast.success("Theatre deleted successfully");
        } catch (error) {
            console.log(error);
        } finally {
            setDeleteTarget(null);
        }
    };

    return (
        <div className="p-6">
            <Title title="View Theatre" subtitle="Manage and view registered theatres" />

            <TheatreGrid
                actions={(t, refetch) => (
                    <div className="flex gap-2 pt-1">
                        <button
                            onClick={() => { openEdit(t); setRefetchFn(() => refetch); }}
                            className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs font-semibold bg-blue-500/10 text-[var(--color-primary)] border border-blue-500/30 hover:bg-blue-500/20 transition-colors cursor-pointer"
                        >
                            <MdEdit /> Edit
                        </button>
                        <button
                            onClick={() => setDeleteTarget({ id: t._id, refetch })}
                            className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20 transition-colors cursor-pointer"
                        >
                            <MdDelete /> Delete
                        </button>
                    </div>
                )}
            />

            {deleteTarget && (
                <ConfirmModal
                    message="Are you sure you want to delete this theatre? This action cannot be undone."
                    onConfirm={handleDelete}
                    onCancel={() => setDeleteTarget(null)}
                />
            )}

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
                            <button onClick={handleUpdate} disabled={loading} className="flex-1 py-2 rounded-lg text-sm font-semibold bg-[var(--color-primary)] text-white hover:opacity-90 transition-opacity cursor-pointer border-0 disabled:opacity-50">{loading ? "Saving..." : "Save Changes"}</button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default ViewTheatre;
