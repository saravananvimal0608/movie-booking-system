import { useState } from "react";
import { commonApi } from "../../common/instance";
import Title from "./Title";
import TheatreGrid from "./TheatreGrid";
import Loader from "./Loader";
import { MdTv, MdClose, MdAdd, MdDelete, MdChair } from "react-icons/md";
import toast from "react-hot-toast";

const SEAT_TYPES = ["NORMAL", "BALCONY", "PREMIUM", "RECLINER"];

const SEAT_TYPE_STYLE = {
    NORMAL:   { box: "border-blue-400 text-blue-400 bg-blue-400/5",   legend: "bg-blue-400" },
    BALCONY:  { box: "border-yellow-400 text-yellow-400 bg-yellow-400/5", legend: "bg-yellow-400" },
    PREMIUM:  { box: "border-purple-400 text-purple-400 bg-purple-400/5", legend: "bg-purple-400" },
    RECLINER: { box: "border-green-400 text-green-400 bg-green-400/5",  legend: "bg-green-400" },
};

const defaultSegment = () => ({ seatType: "NORMAL", seatCount: "", price: "" });
const defaultRow     = () => ({ rowName: "", seatTypes: [defaultSegment()] });

const inputCls = "px-2 py-1.5 rounded-lg bg-[var(--color-primary-bg)] border border-[var(--color-border)] text-[var(--color-text)] text-xs outline-none focus:border-[var(--color-primary)]";

const AddSeat = () => {
    const [selectedTheatre, setSelectedTheatre] = useState(null);
    const [screens, setScreens]                 = useState([]);
    const [loadingScreens, setLoadingScreens]   = useState(false);
    const [selectedScreen, setSelectedScreen]   = useState(null);
    const [rows, setRows]                       = useState([defaultRow()]);
    const [loading, setLoading]                 = useState(false);

    /* ── Step 1: pick theatre → fetch screens ── */
    const openTheatre = async (t) => {
        setSelectedTheatre(t);
        setSelectedScreen(null);
        setRows([defaultRow()]);
        setLoadingScreens(true);
        try {
            const res = await commonApi({ endpoint: `screen/getScreensByTheatreId/${t._id}` });
            setScreens(res.data.data);
        } catch (err) { console.log(err); }
        finally { setLoadingScreens(false); }
    };

    /* ── Row helpers ── */
    const addRow    = () => setRows(p => [...p, defaultRow()]);
    const removeRow = (ri) => setRows(p => p.filter((_, i) => i !== ri));
    const setRowName = (ri, val) =>
        setRows(p => p.map((r, i) => i === ri ? { ...r, rowName: val.toUpperCase() } : r));

    /* ── Segment helpers ── */
    const addSegment = (ri) =>
        setRows(p => p.map((r, i) => i === ri ? { ...r, seatTypes: [...r.seatTypes, defaultSegment()] } : r));
    const removeSegment = (ri, si) =>
        setRows(p => p.map((r, i) => i === ri ? { ...r, seatTypes: r.seatTypes.filter((_, j) => j !== si) } : r));
    const updateSegment = (ri, si, field, val) =>
        setRows(p => p.map((r, i) => i !== ri ? r : {
            ...r,
            seatTypes: r.seatTypes.map((s, j) => j === si ? { ...s, [field]: val } : s)
        }));

    /* ── Submit ── */
    const handleSubmit = async () => {
        for (const r of rows) {
            if (!r.rowName) { toast.error("Every row needs a row name (A–Z)."); return; }
            for (const s of r.seatTypes) {
                if (!s.seatCount || !s.price) { toast.error(`Fill all seat type fields in row ${r.rowName}.`); return; }
            }
        }
        setLoading(true);
        try {
            await commonApi({
                method: "POST",
                endpoint: "seat/create",
                data: {
                    screenId: selectedScreen._id,
                    rows: rows.map(r => ({
                        rowName: r.rowName,
                        seatTypes: r.seatTypes.map(s => ({
                            seatType:  s.seatType,
                            seatCount: Number(s.seatCount),
                            price:     Number(s.price),
                        }))
                    }))
                }
            });
            toast.success("Seats created successfully");
            setSelectedScreen(null);
            setSelectedTheatre(null);
            setRows([defaultRow()]);
        } catch (err) {
            toast.error(err?.response?.data?.message || "Failed to create seats");
        } finally { setLoading(false); }
    };

    /* ── Preview: flatten segments into seat boxes ── */
    const buildPreviewSeats = (row) => {
        const seats = [];
        let counter = 1;
        for (const seg of row.seatTypes) {
            const count = Number(seg.seatCount) || 0;
            for (let i = 0; i < count; i++) {
                seats.push({ num: counter++, seatType: seg.seatType });
            }
        }
        return seats;
    };

    return (
        <div className="p-6">
            <Title title="Add Seats" subtitle="Select a theatre and screen to configure seats" showBack={false} />

            {/* Step 1 — Theatre Grid */}
            <TheatreGrid
                actions={(t) => (
                    <button
                        onClick={() => openTheatre(t)}
                        className="mt-1 flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-semibold bg-[var(--color-primary)]/10 text-[var(--color-primary)] border border-[var(--color-primary)]/30 hover:bg-[var(--color-primary)]/20 transition-colors cursor-pointer"
                    >
                        <MdChair /> Add Seats
                    </button>
                )}
            />

            {/* Step 2 — Screen picker */}
            {selectedTheatre && !selectedScreen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
                    <div className="w-full max-w-md bg-[var(--color-card-bg)] border border-[var(--color-border)] rounded-2xl p-6 flex flex-col gap-4 shadow-2xl">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-bold text-[var(--color-text)] m-0">Select Screen</h2>
                                <p className="text-xs text-[var(--color-text-secondary)] m-0 capitalize">{selectedTheatre.theatreName}</p>
                            </div>
                            <button onClick={() => setSelectedTheatre(null)} className="bg-transparent border-0 text-xl text-[var(--color-text-muted)] hover:text-[var(--color-text)] cursor-pointer"><MdClose /></button>
                        </div>

                        {loadingScreens ? <Loader size="sm" /> : screens.length === 0 ? (
                            <p className="text-sm text-[var(--color-text-muted)] text-center py-4">No screens found. Add screens first.</p>
                        ) : (
                            <div className="flex flex-col gap-2">
                                {screens.map(s => (
                                    <button key={s._id} onClick={() => setSelectedScreen(s)}
                                        className="flex items-center justify-between px-4 py-3 rounded-lg bg-[var(--color-secondary-bg)] border border-[var(--color-border)] hover:border-[var(--color-primary)] transition-colors cursor-pointer text-left"
                                    >
                                        <div>
                                            <p className="text-sm font-semibold text-[var(--color-text)] m-0">{s.screenName}</p>
                                            
                                        </div>
                                        <span className="text-xs font-bold text-[var(--color-primary)] bg-blue-500/10 border border-blue-500/20 px-3 py-1 rounded-full flex items-center gap-1">
                                            <MdTv /> {s.totalSeats} seats
                                        </span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Step 3 — Row config + seat preview */}
            {selectedScreen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="w-full max-w-5xl bg-[var(--color-card-bg)] border border-[var(--color-border)] rounded-2xl shadow-2xl flex flex-col max-h-[92vh]">

                        {/* Header */}
                        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-[var(--color-border)] shrink-0">
                            <div>
                                <h2 className="text-lg font-bold text-[var(--color-text)] m-0">Configure Seats</h2>
                                <p className="text-xs text-[var(--color-text-secondary)] m-0 capitalize">
                                    {selectedTheatre.theatreName} — {selectedScreen.screenName}
                                    <span className="ml-2 text-[var(--color-text-muted)]">
                                        ({selectedScreen.totalSeats} seats)
                                    </span>
                                </p>
                            </div>
                            <button onClick={() => setSelectedScreen(null)} className="bg-transparent border-0 text-xl text-[var(--color-text-muted)] hover:text-[var(--color-text)] cursor-pointer"><MdClose /></button>
                        </div>

                        <div className="flex flex-col md:flex-row overflow-hidden flex-1 min-h-0">

                            {/* ── Left: Row config ── */}
                            <div className="md:w-96 shrink-0 flex flex-col gap-3 p-5 border-r border-[var(--color-border)] overflow-y-auto">
                                <div className="flex items-center justify-between">
                                    <p className="text-sm font-semibold text-[var(--color-text)] m-0">Rows</p>
                                    <button onClick={addRow} className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-[var(--color-primary)] text-white border-0 cursor-pointer hover:opacity-90">
                                        <MdAdd /> Add Row
                                    </button>
                                </div>

                                {rows.map((row, ri) => (
                                    <div key={ri} className="flex flex-col gap-2 p-3 rounded-xl bg-[var(--color-secondary-bg)] border border-[var(--color-border)]">

                                        {/* Row header */}
                                        <div className="flex items-center gap-2">
                                            <input
                                                value={row.rowName}
                                                onChange={e => setRowName(ri, e.target.value)}
                                                placeholder="Row (A–Z)"
                                                maxLength={1}
                                                className={`${inputCls} w-16 uppercase font-bold text-center`}
                                            />
                                            <span className="text-xs text-[var(--color-text-muted)] flex-1">
                                                {row.seatTypes.reduce((s, t) => s + (Number(t.seatCount) || 0), 0)} seats total
                                            </span>
                                            {rows.length > 1 && (
                                                <button onClick={() => removeRow(ri)} className="text-red-400 bg-transparent border-0 cursor-pointer text-base p-0 shrink-0"><MdDelete /></button>
                                            )}
                                        </div>

                                        {/* Seat type segments */}
                                        <div className="flex flex-col gap-1.5">
                                            {row.seatTypes.map((seg, si) => (
                                                <div key={si} className="flex items-center gap-1.5">
                                                    <select
                                                        value={seg.seatType}
                                                        onChange={e => updateSegment(ri, si, "seatType", e.target.value)}
                                                        className={`${inputCls} flex-1 cursor-pointer`}
                                                    >
                                                        {SEAT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                                                    </select>
                                                    <input
                                                        type="number" min={1}
                                                        value={seg.seatCount}
                                                        onChange={e => updateSegment(ri, si, "seatCount", e.target.value)}
                                                        placeholder="Count"
                                                        className={`${inputCls} w-16`}
                                                    />
                                                    <input
                                                        type="number" min={0}
                                                        value={seg.price}
                                                        onChange={e => updateSegment(ri, si, "price", e.target.value)}
                                                        placeholder="₹"
                                                        className={`${inputCls} w-16`}
                                                    />
                                                    {row.seatTypes.length > 1 && (
                                                        <button onClick={() => removeSegment(ri, si)} className="text-red-400 bg-transparent border-0 cursor-pointer text-sm p-0 shrink-0"><MdDelete /></button>
                                                    )}
                                                </div>
                                            ))}
                                        </div>

                                        <button onClick={() => addSegment(ri)} className="flex items-center gap-1 text-xs text-[var(--color-primary)] bg-transparent border-0 cursor-pointer p-0 w-fit hover:opacity-70">
                                            <MdAdd /> Add seat type
                                        </button>
                                    </div>
                                ))}
                            </div>

                            {/* ── Right: Seat preview ── */}
                            <div className="flex-1 flex flex-col overflow-hidden">
                                <div className="px-5 pt-4 pb-2 border-b border-[var(--color-border)] shrink-0">
                                    <p className="text-sm font-semibold text-[var(--color-text)] m-0">Seat Preview</p>
                                </div>

                                <div className="flex-1 overflow-auto p-5">
                                    {/* Screen bar */}
                                    <div className="w-full mb-6">
                                        <div className="h-1.5 rounded-full bg-gradient-to-r from-transparent via-[var(--color-primary)] to-transparent mb-1" />
                                        <p className="text-center text-xs text-[var(--color-text-muted)] tracking-widest uppercase">Screen</p>
                                    </div>

                                    {rows.every(r => !r.rowName) ? (
                                        <p className="text-sm text-[var(--color-text-muted)] text-center py-8">Configure rows on the left to preview</p>
                                    ) : (
                                        <div className="flex flex-col gap-2">
                                            {rows.filter(r => r.rowName).map((row, ri) => {
                                                const seats = buildPreviewSeats(row);
                                                return (
                                                    <div key={ri} className="flex items-center gap-3">
                                                        <span className="text-xs font-bold text-[var(--color-text-secondary)] w-5 shrink-0 text-center">{row.rowName}</span>
                                                        <div className="flex flex-wrap gap-1">
                                                            {seats.map((seat, si) => (
                                                                <div
                                                                    key={si}
                                                                    title={seat.seatType}
                                                                    className={`w-7 h-7 rounded flex items-center justify-center text-[9px] font-semibold border ${SEAT_TYPE_STYLE[seat.seatType].box}`}
                                                                >
                                                                    {String(seat.num).padStart(2, "0")}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}

                                    {/* Legend */}
                                    <div className="flex flex-wrap gap-4 mt-6 pt-4 border-t border-[var(--color-border)]">
                                        {SEAT_TYPES.map(t => (
                                            <div key={t} className="flex items-center gap-1.5">
                                                <div className={`w-3 h-3 rounded-sm ${SEAT_TYPE_STYLE[t].legend}`} />
                                                <span className="text-xs text-[var(--color-text-muted)]">{t}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="flex gap-3 px-6 py-4 border-t border-[var(--color-border)] shrink-0">
                            <button onClick={() => setSelectedScreen(null)} className="flex-1 py-2 rounded-lg text-sm border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-secondary-bg)] transition-colors cursor-pointer bg-transparent">
                                Back
                            </button>
                            <button onClick={handleSubmit} disabled={loading} className="flex-1 py-2 rounded-lg text-sm font-semibold bg-[var(--color-primary)] text-white hover:opacity-90 transition-opacity cursor-pointer border-0 disabled:opacity-50">
                                {loading ? "Creating..." : "Create Seats"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AddSeat;
