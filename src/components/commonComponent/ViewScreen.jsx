import { useState } from "react";
import { commonApi } from "../../common/instance";
import Title from "./Title";
import TheatreGrid from "./TheatreGrid";
import ConfirmModal from "./ConfirmModal";
import { MdClose, MdTv, MdEdit, MdDelete, MdEventSeat } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import Loader from "./Loader";
import EmptyState from "./EmptyState";
import Modal from "./Modal";
import toast from "react-hot-toast";
import { getRole } from "../../common/getRole";

const defaultForm = { screenName: "", totalSeats: "", totalRows: "", totalColumns: "" };

const ViewScreen = () => {
    const navigate = useNavigate();
    const [selectedTheatre, setSelectedTheatre] = useState(null);
    const [screens, setScreens] = useState([]);
    const [loadingScreens, setLoadingScreens] = useState(false);
    const [editTarget, setEditTarget] = useState(null);
    const [form, setForm] = useState(defaultForm);
    const [loading, setLoading] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [errorMessage, setErrorMessage] = useState('')
    const role = getRole();

    const fetchScreens = async (t) => {
        setLoadingScreens(true);
        try {
            const res = await commonApi({ endpoint: `screen/getScreensByTheatreId/${t._id}` });
            setScreens(res.data.data);
        } catch (err) {
            console.log(err);
        } finally {
            setLoadingScreens(false);
        }
    };

    const openScreens = (t) => { setSelectedTheatre(t); fetchScreens(t); };

    const openEdit = (s) => {
        setEditTarget(s);
        setForm({ screenName: s.screenName, totalSeats: s.totalSeats, totalRows: s.totalRows, totalColumns: s.totalColumns });
    };

    const handleChange = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

    const handleUpdate = async () => {
        setLoading(true);
        try {
            await commonApi({
                method: "PUT",
                endpoint: `screen/update/${editTarget._id}`,
                data: {
                    screenName: form.screenName,
                    totalSeats: Number(form.totalSeats),
                    totalRows: Number(form.totalRows),
                    totalColumns: Number(form.totalColumns),
                }
            });
            setEditTarget(null);
            fetchScreens(selectedTheatre);
            toast.success("Screen updated successfully");
        } catch (err) {
            setErrorMessage(err.response?.data?.message || "Failed to update screen");
            console.log(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        try {
            await commonApi({ method: "DELETE", endpoint: `screen/delete/${deleteTarget}` });
            setScreens(prev => prev.filter(s => s._id !== deleteTarget));
            toast.success("Screen deleted successfully");
        } catch (err) {
            console.log(err);
        } finally {
            setDeleteTarget(null);
        }
    };

    return (
        <div className="p-6">
            <Title title="View Screens" subtitle="Select a theatre to view its screens" />

            <TheatreGrid
                actions={(t) => (
                    <button
                        onClick={() => openScreens(t)}
                        className="mt-1 flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/30 hover:bg-purple-500/20 transition-colors cursor-pointer"
                    >
                        <MdTv /> View Screens
                    </button>
                )}
            />

            {/* Screens List Modal */}
            {selectedTheatre && !editTarget && (
                <Modal onClose={() => setSelectedTheatre(null)}>
                    <div className="w-full max-w-lg bg-[var(--color-card-bg)] border border-[var(--color-border)] rounded-2xl p-6 flex flex-col gap-4 shadow-2xl">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-bold text-[var(--color-text)] m-0">Screens</h2>
                                <p className="text-xs text-[var(--color-text-secondary)] m-0 capitalize">{selectedTheatre.theatreName}</p>
                            </div>
                            <button onClick={() => setSelectedTheatre(null)} className="text-[var(--color-text-muted)] hover:text-[var(--color-text)] cursor-pointer bg-transparent border-0 text-xl"><MdClose /></button>
                        </div>

                        {loadingScreens ? (
                            <Loader size="sm" />
                        ) : screens.length === 0 ? (
                            <EmptyState icon={MdTv} title="No Screens Found" message="This theatre doesn't have any screens yet." />
                        ) : (
                            <div className="flex flex-col gap-3 max-h-80 overflow-y-auto pr-1">
                                {screens.map((s) => (
                                    <div key={s._id} className="flex items-center justify-between px-4 py-3 rounded-lg bg-[var(--color-secondary-bg)] border border-[var(--color-border)]">
                                        <div>
                                            <p className="text-sm font-semibold text-[var(--color-text)] m-0">{s.screenName}</p>

                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-bold text-[var(--color-primary)] bg-blue-500/10 border border-blue-500/20 px-3 py-1 rounded-full">
                                                {s.totalSeats} seats
                                            </span>
                                            <button onClick={() => openEdit(s)} className="p-1.5 rounded-lg bg-blue-500/10 text-[var(--color-primary)] border border-blue-500/30 hover:bg-blue-500/20 transition-colors cursor-pointer"><MdEdit /></button>
                                            <button onClick={() => setDeleteTarget(s._id)} className="p-1.5 rounded-lg bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20 transition-colors cursor-pointer"><MdDelete /></button>
                                            <button
                                                onClick={() => {
                                                    setSelectedTheatre(null);
                                                    navigate(
                                                        `${role === "SUPER_ADMIN" ? "/admin/viewSeats/" : "/theatre/viewSeats/"}${s._id}`
                                                    );
                                                }}
                                                className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/30 hover:bg-purple-500/20 transition-colors cursor-pointer"
                                                title="View Seat Layout"
                                            >
                                                <MdEventSeat />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        <button onClick={() => setSelectedTheatre(null)} className="py-2 rounded-lg text-sm border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-secondary-bg)] transition-colors cursor-pointer bg-transparent">
                            Close
                        </button>
                    </div>
                </Modal>
            )}

            {/* Edit Screen Modal */}
            {editTarget && (
                <Modal onClose={() => setEditTarget(null)}>
                    <div className="w-full max-w-md bg-[var(--color-card-bg)] border border-[var(--color-border)] rounded-2xl p-6 flex flex-col gap-4 shadow-2xl">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold text-[var(--color-text)] m-0">Edit Screen</h2>
                            <button onClick={() => setEditTarget(null)} className="text-[var(--color-text-muted)] hover:text-[var(--color-text)] cursor-pointer bg-transparent border-0 text-xl"><MdClose /></button>
                        </div>
                        <div className="flex flex-col gap-3">
                            <input name="screenName" value={form.screenName} onChange={handleChange} placeholder="Screen Name" className="w-full px-3 py-2 rounded-lg bg-[var(--color-secondary-bg)] border border-[var(--color-border)] text-[var(--color-text)] text-sm outline-none focus:border-[var(--color-primary)]" />
                            <input name="totalSeats" type="number" value={form.totalSeats} onChange={handleChange} placeholder="Total Seats" className="w-full px-3 py-2 rounded-lg bg-[var(--color-secondary-bg)] border border-[var(--color-border)] text-[var(--color-text)] text-sm outline-none focus:border-[var(--color-primary)]" />

                            {errorMessage && <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-1.5 rounded-lg">{errorMessage}</p>}
                        </div>
                        <div className="flex gap-3">
                            <button onClick={() => setEditTarget(null)} className="flex-1 py-2 rounded-lg text-sm border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-secondary-bg)] transition-colors cursor-pointer bg-transparent">Cancel</button>
                            <button onClick={handleUpdate} disabled={loading} className="flex-1 py-2 rounded-lg text-sm font-semibold bg-[var(--color-primary)] text-white hover:opacity-90 transition-opacity cursor-pointer border-0 disabled:opacity-50">{loading ? "Saving..." : "Save Changes"}</button>
                        </div>
                    </div>
                </Modal>
            )}

            {deleteTarget && (
                <ConfirmModal
                    message="Are you sure you want to delete this screen? This action cannot be undone."
                    onConfirm={handleDelete}
                    onCancel={() => setDeleteTarget(null)}
                />
            )}
        </div>
    );
};

export default ViewScreen;
