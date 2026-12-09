import { useEffect, useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import { commonApi } from "../../common/instance";
import Title from "./Title";
import Loader from "./Loader";
import ConfirmModal from "./ConfirmModal";
import Modal from "./Modal";
import toast from "react-hot-toast";
import { MdZoomIn, MdZoomOut, MdCenterFocusStrong, MdClose, MdEdit, MdDelete } from "react-icons/md";

const SEAT_TYPES = ["NORMAL", "BALCONY", "PREMIUM", "RECLINER"];

const SEAT_TYPE_STYLE = {
    NORMAL:   { active: "border-blue-400 text-blue-300 bg-blue-400/10 hover:bg-blue-400/25",     inactive: "border-gray-600 text-gray-600 bg-gray-600/10 cursor-not-allowed", legend: "bg-blue-400" },
    BALCONY:  { active: "border-yellow-400 text-yellow-300 bg-yellow-400/10 hover:bg-yellow-400/25", inactive: "border-gray-600 text-gray-600 bg-gray-600/10 cursor-not-allowed", legend: "bg-yellow-400" },
    PREMIUM:  { active: "border-purple-400 text-purple-300 bg-purple-400/10 hover:bg-purple-400/25", inactive: "border-gray-600 text-gray-600 bg-gray-600/10 cursor-not-allowed", legend: "bg-purple-400" },
    RECLINER: { active: "border-green-400 text-green-300 bg-green-400/10 hover:bg-green-400/25",  inactive: "border-gray-600 text-gray-600 bg-gray-600/10 cursor-not-allowed", legend: "bg-green-400" },
};

const ZOOM_STEP = 0.15;
const ZOOM_MIN  = 0.4;
const ZOOM_MAX  = 1.8;

const inputCls = "w-full px-3 py-2 rounded-lg bg-[var(--color-secondary-bg)] border border-[var(--color-border)] text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]";

const SeatLayout = () => {
    const { screenId } = useParams();
    const [seats, setSeats]       = useState([]);
    const [loading, setLoading]   = useState(true);
    const [error, setError]       = useState("");
    const [zoom, setZoom]         = useState(1);
    const [selected, setSelected] = useState(null);

    // edit state
    const [editMode, setEditMode]     = useState(false);
    const [editForm, setEditForm]     = useState({});
    const [editLoading, setEditLoading] = useState(false);

    // delete state
    const [deleteTarget, setDeleteTarget] = useState(null);

    const fetchSeats = async () => {
        setLoading(true);
        setError("");
        try {
            const res = await commonApi({ endpoint: `seat/screen/${screenId}` });
            setSeats(res.data.data);
        } catch (err) {
            setError(err?.response?.data?.message || "Failed to fetch seat layout.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchSeats(); }, [screenId]);

    // Group seats by rowName — reverse sort if reversedRowName is set
    const rows = useMemo(() => {
        const map = {};
        for (const seat of seats) {
            if (!map[seat.rowName]) map[seat.rowName] = [];
            map[seat.rowName].push(seat);
        }
        const isReversed = seats.some(s => s.reversedRowName);
        return Object.keys(map)
            .sort((a, b) => isReversed ? b.localeCompare(a) : a.localeCompare(b))
            .map(rowName => ({
                rowName,
                seats: map[rowName].sort((a, b) => a.seatNumber - b.seatNumber),
            }));
    }, [seats]);

    const presentTypes = useMemo(() => [...new Set(seats.map(s => s.seatType))], [seats]);

    const zoomIn    = () => setZoom(z => Math.min(ZOOM_MAX, +(z + ZOOM_STEP).toFixed(2)));
    const zoomOut   = () => setZoom(z => Math.max(ZOOM_MIN, +(z - ZOOM_STEP).toFixed(2)));
    const zoomReset = () => setZoom(1);

    const openDetail = (seat) => {
        setSelected(seat);
        setEditMode(false);
        setEditForm({ seatType: seat.seatType, price: seat.price, isActive: seat.isActive });
    };

    const closeDetail = () => { setSelected(null); setEditMode(false); };

    /* ── Update ── */
    const handleUpdate = async () => {
        setEditLoading(true);
        try {
            const res = await commonApi({
                method: "PUT",
                endpoint: `seat/update/${selected._id}`,
                data: {
                    seatType: editForm.seatType,
                    price: Number(editForm.price),
                    isActive: editForm.isActive,
                }
            });
            const updated = res.data.data;
            setSeats(p => p.map(s => s._id === updated._id ? updated : s));
            setSelected(updated);
            setEditMode(false);
            toast.success("Seat updated successfully");
        } catch (err) {
            toast.error(err?.response?.data?.message || "Failed to update seat");
        } finally {
            setEditLoading(false);
        }
    };

    /* ── Delete ── */
    const handleDelete = async () => {
        try {
            await commonApi({ method: "DELETE", endpoint: `seat/delete/${deleteTarget}` });
            setSeats(p => p.filter(s => s._id !== deleteTarget));
            toast.success("Seat deleted successfully");
            closeDetail();
        } catch (err) {
            toast.error(err?.response?.data?.message || "Failed to delete seat");
        } finally {
            setDeleteTarget(null);
        }
    };

    if (loading) return <div className="p-6"><Title title="Seat Layout" showBack /><Loader /></div>;
    if (error)   return <div className="p-6"><Title title="Seat Layout" showBack /><p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">{error}</p></div>;
    if (seats.length === 0) return <div className="p-6"><Title title="Seat Layout" showBack /><p className="text-sm text-[var(--color-text-muted)] text-center py-16">No seats configured for this screen yet.</p></div>;

    return (
        <div className="p-6 flex flex-col gap-5">
            <Title title="Seat Layout" subtitle={`${seats.length} seats across ${rows.length} rows`} showBack />

            {/* Zoom controls */}
            <div className="flex items-center gap-2 self-end">
                <button onClick={zoomOut} disabled={zoom <= ZOOM_MIN} className="p-2 rounded-lg bg-[var(--color-card-bg)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text)] disabled:opacity-40 cursor-pointer transition-colors"><MdZoomOut className="text-lg" /></button>
                <span className="text-xs text-[var(--color-text-muted)] w-12 text-center">{Math.round(zoom * 100)}%</span>
                <button onClick={zoomIn} disabled={zoom >= ZOOM_MAX} className="p-2 rounded-lg bg-[var(--color-card-bg)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text)] disabled:opacity-40 cursor-pointer transition-colors"><MdZoomIn className="text-lg" /></button>
                <button onClick={zoomReset} className="p-2 rounded-lg bg-[var(--color-card-bg)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text)] cursor-pointer transition-colors"><MdCenterFocusStrong className="text-lg" /></button>
            </div>

            {/* Layout container */}
            <div className="overflow-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-secondary-bg)] p-6">
                <div style={{ transform: `scale(${zoom})`, transformOrigin: "top center", transition: "transform 0.2s ease" }}>

                    {/* Screen bar */}
                    <div className="flex flex-col items-center mb-8">
                        <div className="w-2/3 h-2 rounded-full bg-gradient-to-r from-transparent via-[var(--color-primary)] to-transparent" />
                        <p className="text-xs text-[var(--color-text-muted)] tracking-[0.3em] uppercase mt-1">Screen</p>
                    </div>

                    {/* Rows */}
                    <div className="flex gap-3">
                        <div className="flex flex-col gap-2 shrink-0">
                            {rows.map(({ rowName }) => (
                                <span key={rowName} className="h-8 w-6 flex items-center justify-center text-xs font-bold text-[var(--color-text-secondary)] select-none">
                                    {rowName}
                                </span>
                            ))}
                        </div>

                        <div className="flex-1 overflow-x-auto">
                            <div className="flex flex-col gap-2 w-max mx-auto">
                                {rows.map(({ rowName, seats: rowSeats }) => (
                                    <div key={rowName} className="flex flex-nowrap gap-1">
                                        {rowSeats.map(seat => {
                                            const style = SEAT_TYPE_STYLE[seat.seatType] ?? SEAT_TYPE_STYLE.NORMAL;
                                            const cls   = seat.isActive ? style.active : style.inactive;
                                            return (
                                                <button
                                                    key={seat._id}
                                                    title={`${seat.seatLabel} — ${seat.seatType} — ₹${seat.price}`}
                                                    onClick={() => openDetail(seat)}
                                                    className={`w-8 h-8 rounded text-[9px] font-semibold border transition-colors cursor-pointer ${cls}`}
                                                >
                                                    {String(seat.seatNumber).padStart(2, "0")}
                                                </button>
                                            );
                                        })}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-4 px-1">
                {presentTypes.map(type => (
                    <div key={type} className="flex items-center gap-2">
                        <div className={`w-4 h-4 rounded border-2 ${SEAT_TYPE_STYLE[type]?.active ?? ""}`} />
                        <span className="text-xs text-[var(--color-text-secondary)]">{type}</span>
                    </div>
                ))}
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded border-2 border-gray-600 bg-gray-600/10" />
                    <span className="text-xs text-[var(--color-text-secondary)]">INACTIVE</span>
                </div>
            </div>

            {/* Seat detail / edit popup */}
            {selected && (
                <Modal onClose={closeDetail}>
                    <div className="w-80 bg-[var(--color-card-bg)] border border-[var(--color-border)] rounded-2xl p-5 shadow-2xl flex flex-col gap-4">

                        {/* Header */}
                        <div className="flex items-center justify-between">
                            <h3 className="text-base font-bold text-[var(--color-text)] m-0">
                                {editMode ? "Edit Seat" : "Seat Details"}
                                <span className="ml-2 text-xs font-normal text-[var(--color-text-muted)]">{selected.seatLabel}</span>
                            </h3>
                            <button onClick={closeDetail} className="bg-transparent border-0 text-[var(--color-text-muted)] hover:text-[var(--color-text)] cursor-pointer text-xl"><MdClose /></button>
                        </div>

                        {/* View mode */}
                        {!editMode && (
                            <>
                                <div className="flex flex-col gap-0">
                                    {[
                                        ["Seat Label",   selected.seatLabel],
                                        ["Row",          selected.rowName],
                                        ["Seat Number",  selected.seatNumber],
                                        ["Type",         selected.seatType],
                                        ["Price",        `₹${selected.price}`],
                                        ["Status",       selected.isActive ? "Active" : "Inactive"],
                                    ].map(([label, value]) => (
                                        <div key={label} className="flex items-center justify-between py-2 border-b border-[var(--color-border)] last:border-0">
                                            <span className="text-xs text-[var(--color-text-muted)]">{label}</span>
                                            <span className={`text-xs font-semibold ${label === "Status" ? (selected.isActive ? "text-green-400" : "text-red-400") : "text-[var(--color-text)]"}`}>
                                                {value}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setEditMode(true)}
                                        className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-semibold bg-[var(--color-primary)] text-white border-0 cursor-pointer hover:opacity-90"
                                    >
                                        <MdEdit /> Edit
                                    </button>
                                    <button
                                        onClick={() => setDeleteTarget(selected._id)}
                                        className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-semibold bg-red-500/10 text-red-400 border border-red-500/30 cursor-pointer hover:bg-red-500/20"
                                    >
                                        <MdDelete /> Delete
                                    </button>
                                </div>
                            </>
                        )}

                        {/* Edit mode */}
                        {editMode && (
                            <>
                                <div className="flex flex-col gap-3">
                                    {/* Seat Type */}
                                    <div>
                                        <label className="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">Seat Type</label>
                                        <div className="flex flex-wrap gap-2">
                                            {SEAT_TYPES.map(t => (
                                                <button key={t} type="button"
                                                    onClick={() => setEditForm(p => ({ ...p, seatType: t }))}
                                                    className={`px-3 py-1 rounded-full border text-xs font-semibold cursor-pointer transition-all ${editForm.seatType === t ? "bg-[var(--color-primary)] border-[var(--color-primary)] text-white" : "bg-transparent border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]"}`}
                                                >
                                                    {t}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Price */}
                                    <div>
                                        <label className="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">Price (₹)</label>
                                        <input
                                            type="number" min={0}
                                            value={editForm.price}
                                            onChange={e => setEditForm(p => ({ ...p, price: e.target.value }))}
                                            className={inputCls}
                                        />
                                    </div>

                                    {/* Active toggle */}
                                    <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-[var(--color-secondary-bg)] border border-[var(--color-border)]">
                                        <span className="text-xs font-medium text-[var(--color-text-secondary)]">Active</span>
                                        <button
                                            type="button"
                                            onClick={() => setEditForm(p => ({ ...p, isActive: !p.isActive }))}
                                            className={`relative w-10 h-5 rounded-full border-0 cursor-pointer transition-colors ${editForm.isActive ? "bg-green-500" : "bg-gray-600"}`}
                                        >
                                            <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${editForm.isActive ? "left-5" : "left-0.5"}`} />
                                        </button>
                                    </div>
                                </div>

                                <div className="flex gap-2">
                                    <button onClick={() => setEditMode(false)} className="flex-1 py-2 rounded-lg text-sm border border-[var(--color-border)] text-[var(--color-text-secondary)] bg-transparent cursor-pointer hover:bg-[var(--color-secondary-bg)]">
                                        Cancel
                                    </button>
                                    <button onClick={handleUpdate} disabled={editLoading} className="flex-1 py-2 rounded-lg text-sm font-semibold bg-[var(--color-primary)] text-white border-0 cursor-pointer hover:opacity-90 disabled:opacity-50">
                                        {editLoading ? "Saving..." : "Save"}
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </Modal>
            )}

            {/* Delete confirm */}
            {deleteTarget && (
                <ConfirmModal
                    message="Are you sure you want to delete this seat? This action cannot be undone."
                    onConfirm={handleDelete}
                    onCancel={() => setDeleteTarget(null)}
                />
            )}
        </div>
    );
};

export default SeatLayout;
