import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { MdAdd, MdClose, MdEdit, MdDelete, MdImage, MdCollections } from "react-icons/md";
import { commonApi } from "../../common/instance";
import Title from "../commonComponent/Title";
import Loader from "../commonComponent/Loader";
import EmptyState from "../commonComponent/EmptyState";
import Modal from "../commonComponent/Modal";
import ConfirmModal from "../commonComponent/ConfirmModal";

const inputClass = "w-full px-3.5 py-3 rounded-lg bg-[var(--color-primary-bg)] border border-[var(--color-border)] text-sm text-[var(--color-text)] placeholder-[var(--color-text-muted)] outline-none focus:border-[var(--color-primary)] transition-colors duration-200";
const labelClass = "block mb-1.5 text-sm font-medium text-[var(--color-text-secondary)]";

const AdminBanners = () => {
    const [banners, setBanners] = useState([]);
    const [loading, setLoading] = useState(true);
    const [addOpen, setAddOpen] = useState(false);
    const [newImages, setNewImages] = useState([]);
    const [link, setLink] = useState("");
    const [editTarget, setEditTarget] = useState(null);
    const [keptImages, setKeptImages] = useState([]);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);

    const fetchBanners = () => {
        setLoading(true);
        commonApi({ endpoint: "banner/all" })
            .then(res => setBanners(res.data.data || []))
            .catch(console.log)
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchBanners(); }, []);

    const previews = useMemo(() => newImages.map(f => URL.createObjectURL(f)), [newImages]);
    useEffect(() => () => previews.forEach(url => URL.revokeObjectURL(url)), [previews]);

    const handleImages = (e) => {
        setNewImages(Array.from(e.target.files).slice(0, 10));
        e.target.value = "";
    };

    const openAdd = () => { setNewImages([]); setLink(""); setAddOpen(true); };

    const openEdit = (b) => {
        setEditTarget(b);
        setKeptImages(b.images || []);
        setNewImages([]);
        setLink(b.link || "");
    };

    const handleCreate = async () => {
        if (newImages.length === 0) { toast.error("Select at least one image"); return; }
        const formData = new FormData();
        formData.append("link", link);
        newImages.forEach(f => formData.append("images", f));

        setSubmitLoading(true);
        try {
            await commonApi({ method: "POST", endpoint: "banner/add", data: formData });
            toast.success("Banner added successfully");
            setAddOpen(false);
            fetchBanners();
        } catch (err) {
            toast.error(err?.response?.data?.message || "Failed to add banner");
        } finally {
            setSubmitLoading(false);
        }
    };

    const handleUpdate = async () => {
        if (keptImages.length === 0 && newImages.length === 0) {
            toast.error("Banner must have at least one image");
            return;
        }
        const formData = new FormData();
        formData.append("existingImages", JSON.stringify(keptImages));
        formData.append("link", link);
        newImages.forEach(f => formData.append("images", f));

        setSubmitLoading(true);
        try {
            const res = await commonApi({ method: "PUT", endpoint: `banner/update/${editTarget._id}`, data: formData });
            setBanners(p => p.map(b => b._id === editTarget._id ? res.data.data : b));
            setEditTarget(null);
            toast.success("Banner updated successfully");
        } catch (err) {
            toast.error(err?.response?.data?.message || "Failed to update banner");
        } finally {
            setSubmitLoading(false);
        }
    };

    const handleDelete = async () => {
        try {
            await commonApi({ method: "DELETE", endpoint: `banner/delete/${deleteTarget}` });
            setBanners(p => p.filter(b => b._id !== deleteTarget));
            toast.success("Banner deleted successfully");
        } catch (err) {
            toast.error(err?.response?.data?.message || "Failed to delete banner");
        } finally {
            setDeleteTarget(null);
        }
    };

    const imagePicker = (
        <div>
            <label className={labelClass}>Banner Images *</label>
            <label className="flex items-center justify-center gap-2 px-4 py-6 rounded-lg border-2 border-dashed border-[var(--color-border)] text-sm text-[var(--color-text-secondary)] cursor-pointer hover:border-[var(--color-primary)] transition-colors">
                <MdImage className="text-xl" /> Click to select images (max 10)
                <input type="file" accept="image/jpeg,image/jpg,image/png,image/webp,image/avif" multiple className="hidden" onChange={handleImages} />
            </label>
            {newImages.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mt-3">
                    {previews.map((src, i) => (
                        <div key={src} className="relative group">
                            <img src={src} alt="" className="w-full h-16 object-cover rounded-lg border border-[var(--color-border)]" />
                            <button type="button" onClick={() => setNewImages(p => p.filter((_, idx) => idx !== i))}
                                className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center border-0 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity">
                                <MdClose />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );

    const linkInput = (
        <div>
            <label className={labelClass}>Redirect Link (optional)</label>
            <input value={link} onChange={e => setLink(e.target.value)} className={inputClass} placeholder="/movies" />
            <p className="mt-1 mb-0 text-xs text-[var(--color-text-muted)]">Internal app path only — e.g. /movies, /bookings</p>
        </div>
    );

    return (
        <div className="flex flex-col gap-6">
            <Title title="Banners" subtitle="Manage homepage banner images">
                <button onClick={openAdd}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--color-primary)] text-white text-sm font-semibold border-0 cursor-pointer hover:opacity-90 transition-opacity">
                    <MdAdd /> Add Banner
                </button>
            </Title>

            {loading ? <Loader /> : banners.length === 0 ? (
                <EmptyState icon={MdCollections} title="No Banners Found" message="Add a banner to display on the homepage." />
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {banners.map(b => (
                        <div key={b._id} className="rounded-xl overflow-hidden border border-[var(--color-border)] bg-[var(--color-card-bg)]">
                            <div className="relative h-40 bg-[var(--color-secondary-bg)]">
                                <img src={b.images?.[0]} alt="banner" className="w-full h-full object-cover" />
                                <span className="absolute bottom-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded bg-black/70 text-white border border-white/20">
                                    {b.images?.length} image{b.images?.length !== 1 ? "s" : ""}
                                </span>
                                {b.link && (
                                    <span className="absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded bg-black/70 text-[var(--color-primary)] border border-white/20 max-w-[70%] truncate">
                                        {b.link}
                                    </span>
                                )}
                            </div>
                            <div className="p-3 flex items-center justify-end gap-2">
                                <button onClick={() => openEdit(b)} className="p-1.5 rounded-lg bg-blue-500/10 text-[var(--color-primary)] border border-blue-500/30 hover:bg-blue-500/20 transition-colors cursor-pointer"><MdEdit /></button>
                                <button onClick={() => setDeleteTarget(b._id)} className="p-1.5 rounded-lg bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20 transition-colors cursor-pointer"><MdDelete /></button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Add Modal */}
            {addOpen && (
                <Modal onClose={() => setAddOpen(false)}>
                    <div className="w-full max-w-lg bg-[var(--color-card-bg)] border border-[var(--color-border)] rounded-2xl p-6 flex flex-col gap-4 shadow-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold text-[var(--color-text)] m-0">Add Banner</h2>
                            <button onClick={() => setAddOpen(false)} className="text-[var(--color-text-muted)] hover:text-[var(--color-text)] cursor-pointer bg-transparent border-0 text-xl"><MdClose /></button>
                        </div>
                        {imagePicker}
                        {linkInput}
                        <div className="flex gap-3">
                            <button onClick={() => setAddOpen(false)} className="flex-1 py-2 rounded-lg text-sm border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-secondary-bg)] transition-colors cursor-pointer bg-transparent">Cancel</button>
                            <button onClick={handleCreate} disabled={submitLoading} className="flex-1 py-2 rounded-lg text-sm font-semibold bg-[var(--color-primary)] text-white hover:opacity-90 transition-opacity cursor-pointer border-0 disabled:opacity-50">
                                {submitLoading ? "Uploading..." : "Add Banner"}
                            </button>
                        </div>
                    </div>
                </Modal>
            )}

            {/* Edit Modal */}
            {editTarget && (
                <Modal onClose={() => setEditTarget(null)}>
                    <div className="w-full max-w-lg bg-[var(--color-card-bg)] border border-[var(--color-border)] rounded-2xl p-6 flex flex-col gap-4 shadow-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold text-[var(--color-text)] m-0">Edit Banner</h2>
                            <button onClick={() => setEditTarget(null)} className="text-[var(--color-text-muted)] hover:text-[var(--color-text)] cursor-pointer bg-transparent border-0 text-xl"><MdClose /></button>
                        </div>

                        <div>
                            <label className={labelClass}>Current Images</label>
                            {keptImages.length === 0 ? (
                                <p className="text-xs text-[var(--color-text-muted)] m-0">All images removed — add new ones below.</p>
                            ) : (
                                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                                    {keptImages.map((src, i) => (
                                        <div key={src} className="relative group">
                                            <img src={src} alt="" className="w-full h-16 object-cover rounded-lg border border-[var(--color-border)]" />
                                            <button type="button" onClick={() => setKeptImages(p => p.filter((_, idx) => idx !== i))}
                                                className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center border-0 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity">
                                                <MdClose />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {imagePicker}

                        {linkInput}

                        <div className="flex gap-3">
                            <button onClick={() => setEditTarget(null)} className="flex-1 py-2 rounded-lg text-sm border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-secondary-bg)] transition-colors cursor-pointer bg-transparent">Cancel</button>
                            <button onClick={handleUpdate} disabled={submitLoading} className="flex-1 py-2 rounded-lg text-sm font-semibold bg-[var(--color-primary)] text-white hover:opacity-90 transition-opacity cursor-pointer border-0 disabled:opacity-50">
                                {submitLoading ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    </div>
                </Modal>
            )}

            {deleteTarget && (
                <ConfirmModal
                    message="Are you sure you want to delete this banner?"
                    onConfirm={handleDelete}
                    onCancel={() => setDeleteTarget(null)}
                />
            )}
        </div>
    );
};

export default AdminBanners;
