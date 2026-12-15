import { useState, useMemo, useEffect } from "react";
import { commonApi } from "../../common/instance";
import Title from "./Title";
import TheatreGrid from "./TheatreGrid";
import Loader from "./Loader";
import EmptyState from "./EmptyState";
import Modal from "./Modal";
import Pagination from "./Pagination";
import { MdTv, MdClose, MdAdd, MdDelete, MdChair, MdSearch } from "react-icons/md";
import toast from "react-hot-toast";
import Dropdown from "./Dropdown";

const SEAT_TYPES = ["NORMAL", "BALCONY", "PREMIUM", "RECLINER"];

const SEAT_TYPE_STYLE = {
    NORMAL:   { box: "border-blue-400 text-blue-400 bg-blue-400/5",      legend: "bg-blue-400" },
    BALCONY:  { box: "border-yellow-400 text-yellow-400 bg-yellow-400/5", legend: "bg-yellow-400" },
    PREMIUM:  { box: "border-purple-400 text-purple-400 bg-purple-400/5", legend: "bg-purple-400" },
    RECLINER: { box: "border-green-400 text-green-400 bg-green-400/5",    legend: "bg-green-400" },
};

const SINGLE = Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i));
const DOUBLE = SINGLE.map(a => a + a);
const ROW_LETTERS = [...SINGLE, ...DOUBLE];

const defaultSegment = () => ({ seatType: "NORMAL", seatCount: "", price: "" });

const inputCls = "px-2 py-1.5 rounded-lg bg-[var(--color-primary-bg)] border border-[var(--color-border)] text-[var(--color-text)] text-xs outline-none focus:border-[var(--color-primary)]";

const AddSeat = () => {
    const [selectedTheatre, setSelectedTheatre] = useState(null);
    const [screens, setScreens]                 = useState([]);
    const [loadingScreens, setLoadingScreens]   = useState(false);
    const [selectedScreen, setSelectedScreen]   = useState(null);
    const [loading, setLoading]                 = useState(false);

    // Range config
    const [startRow, setStartRow]           = useState("A");
    const [endRow, setEndRow]               = useState("A");
    const [seatsPerRow, setSeatsPerRow]     = useState("");
    const [seatTypes, setSeatTypes]         = useState([defaultSegment()]);
    const [reversedRowName, setReversedRowName] = useState(false);

    // server-side search + pagination for screens
    const SCREENS_PER_PAGE = 6;
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(1);

    useEffect(() => {
        const t = setTimeout(() => { setDebouncedSearch(search); setPage(1); }, 350);
        return () => clearTimeout(t);
    }, [search]);

    const fetchScreens = async (t, p = page, s = debouncedSearch) => {
        setLoadingScreens(true);
        try {
            const res = await commonApi({
                endpoint: `screen/getScreensByTheatreId/${t._id}`,
                params: { search: s || undefined, page: p, limit: SCREENS_PER_PAGE }
            });
            setScreens(res.data.data || []);
            setTotal(res.data.total ?? 0);
            setTotalPages(res.data.totalPages || 1);
        } catch (err) { console.log(err); }
        finally { setLoadingScreens(false); }
    };

    useEffect(() => {
        if (selectedTheatre && !selectedScreen) fetchScreens(selectedTheatre);
    }, [page, debouncedSearch]);

    /* ── Step 1: pick theatre → fetch screens ── */
    const openTheatre = (t) => {
        setSelectedTheatre(t);
        setSelectedScreen(null);
        setSearch(""); setDebouncedSearch(""); setPage(1);
        fetchScreens(t, 1, "");
    };

    const openScreen = (s) => {
        setSelectedScreen(s);
        setStartRow("A");
        setEndRow("A");
        setSeatsPerRow(String(s.totalColumns));
        setSeatTypes([defaultSegment()]);
        setReversedRowName(false);
    };

    /* ── Segment helpers ── */
    const addSegment    = () => setSeatTypes(p => [...p, defaultSegment()]);
    const removeSegment = (si) => setSeatTypes(p => p.filter((_, i) => i !== si));
    const updateSegment = (si, field, val) =>
        setSeatTypes(p => p.map((s, i) => i === si ? { ...s, [field]: val } : s));

    /* ── Derived values ── */
    const totalColumns   = selectedScreen?.totalColumns || 0;
    const seatsPerRowNum = Number(seatsPerRow) || 0;
    const segmentTotal   = seatTypes.reduce((s, t) => s + (Number(t.seatCount) || 0), 0);
    const segmentsValid  = segmentTotal === seatsPerRowNum && seatsPerRowNum > 0;

    // Generate row letters from range
    const rowLetters = useMemo(() => {
        const si = ROW_LETTERS.indexOf(startRow);
        const ei = ROW_LETTERS.indexOf(endRow);
        if (si === -1 || ei === -1 || si > ei) return [];
        const letters = ROW_LETTERS.slice(si, ei + 1);
        return reversedRowName ? [...letters].reverse() : letters;
    }, [startRow, endRow, reversedRowName]);

    const totalSeats = rowLetters.length * seatsPerRowNum;

    // Build preview seats for one row
    const buildPreviewSeats = () => {
        const seats = [];
        let counter = 1;
        for (const seg of seatTypes) {
            const count = Number(seg.seatCount) || 0;
            for (let i = 0; i < count; i++) {
                seats.push({ num: counter++, seatType: seg.seatType });
            }
        }
        return seats;
    };

    const previewSeats = useMemo(buildPreviewSeats, [seatTypes]);

    const canSubmit = rowLetters.length > 0 && segmentsValid && seatsPerRowNum === totalColumns;

    /* ── Submit ── */
    const handleSubmit = async () => {
        if (segmentTotal === 0) { toast.error("Add at least one seat type with a count."); return; }
        setLoading(true);
        try {
            await commonApi({
                method: "POST",
                endpoint: "seat/create",
                data: {
                    screenId: selectedScreen._id,
                    startRow,
                    endRow,
                    seatsPerRow: segmentTotal,
                    reversedRowName,
                    seatTypes: seatTypes.map(s => ({
                        seatType:  s.seatType,
                        seatCount: Number(s.seatCount),
                        price:     Number(s.price),
                    }))
                }
            });
            toast.success("Seats created successfully");
            setSelectedScreen(null);
            setSelectedTheatre(null);
        } catch (err) {
            toast.error(err?.response?.data?.message || "Failed to create seats");
        } finally { setLoading(false); }
    };

    return (
        <div className="p-6">
            <Title title="Add Seats" subtitle="Select a theatre and screen to configure seats"  />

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
                <Modal onClose={() => setSelectedTheatre(null)}>
                    <div className="w-full max-w-md bg-[var(--color-card-bg)] border border-[var(--color-border)] rounded-2xl p-6 flex flex-col gap-4 shadow-2xl">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-bold text-[var(--color-text)] m-0">Select Screen</h2>
                                <p className="text-xs text-[var(--color-text-secondary)] m-0 capitalize">{selectedTheatre.theatreName}</p>
                            </div>
                            <button onClick={() => setSelectedTheatre(null)} className="bg-transparent border-0 text-xl text-[var(--color-text-muted)] hover:text-[var(--color-text)] cursor-pointer"><MdClose /></button>
                        </div>

                        {/* Search */}
                        <div className="relative">
                            <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
                            <input
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Search screens..."
                                className="w-full pl-9 pr-3 py-2 rounded-lg bg-[var(--color-secondary-bg)] border border-[var(--color-border)] text-sm text-[var(--color-text)] placeholder-[var(--color-text-muted)] outline-none focus:border-[var(--color-primary)]"
                            />
                        </div>

                        {loadingScreens ? <Loader size="sm" /> : screens.length === 0 ? (
                            <EmptyState icon={MdTv} title="No Screens Found" message={debouncedSearch ? `No screens match "${debouncedSearch}".` : "Add screens to this theatre first."} />
                        ) : (
                            <div className="flex flex-col gap-2">
                                {screens.map(s => (
                                    <button key={s._id} onClick={() => openScreen(s)}
                                        className="flex items-center justify-between px-4 py-3 rounded-lg bg-[var(--color-secondary-bg)] border border-[var(--color-border)] hover:border-[var(--color-primary)] transition-colors cursor-pointer text-left"
                                    >
                                        <div>
                                            <p className="text-sm font-semibold text-[var(--color-text)] m-0">{s.screenName}</p>
                                         
                                        </div>
                                        <div className="flex flex-col items-end gap-1">
                                            <span className="text-xs font-bold text-[var(--color-primary)] bg-blue-500/10 border border-blue-500/20 px-3 py-1 rounded-full flex items-center gap-1">
                                                <MdTv /> {s.totalSeats} seats
                                            </span>
                                            <span className="text-[10px] text-[var(--color-text-muted)]">{s.screenType}</span>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}

                        <Pagination
                            page={page}
                            totalPages={totalPages}
                            onChange={setPage}
                            total={total}
                            perPage={SCREENS_PER_PAGE}
                            className="rounded-lg border border-[var(--color-border)]"
                        />
                    </div>
                </Modal>
            )}

            {/* Step 3 — Range config + seat preview */}
            {selectedScreen && (
                <Modal onClose={() => setSelectedScreen(null)} className="p-4">
                    <div className="w-full max-w-5xl bg-[var(--color-card-bg)] border border-[var(--color-border)] rounded-2xl shadow-2xl flex flex-col max-h-[92vh]">

                        {/* Header */}
                        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-[var(--color-border)] shrink-0">
                            <div>
                                <h2 className="text-lg font-bold text-[var(--color-text)] m-0">Configure Seats</h2>
                                <p className="text-xs text-[var(--color-text-secondary)] m-0 capitalize">
                                    {selectedTheatre.theatreName} — {selectedScreen.screenName}
                                </p>
                            </div>
                            <div className="flex items-center gap-2 mr-4">
                                <span className="text-xs px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 font-semibold">{selectedScreen.totalRows} Rows</span>
                                <span className="text-xs px-2.5 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 font-semibold">{selectedScreen.totalColumns} Cols</span>
                                <span className="text-xs px-2.5 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 font-semibold">{selectedScreen.totalSeats} Seats</span>
                            </div>
                            <button onClick={() => setSelectedScreen(null)} className="bg-transparent border-0 text-xl text-[var(--color-text-muted)] hover:text-[var(--color-text)] cursor-pointer"><MdClose /></button>
                        </div>

                        <div className="flex flex-col md:flex-row overflow-hidden flex-1 min-h-0">

                            {/* ── Left: Config ── */}
                            <div className="md:w-80 shrink-0 flex flex-col gap-4 p-5 border-r border-[var(--color-border)] overflow-y-auto sidebar-scroll">

                                {/* Row range */}
                                <div className="flex flex-col gap-2">
                                    <p className="text-xs font-semibold text-[var(--color-text)] m-0">Row Range</p>
                                    <div className="flex items-center gap-2">
                                        <div className="flex flex-col gap-1 flex-1">
                                            <label className="text-[10px] text-[var(--color-text-muted)]">Start Row</label>
                                            <Dropdown
                                                value={startRow}
                                                onChange={setStartRow}
                                                options={ROW_LETTERS.map(l => ({ label: l, value: l }))}
                                            />
                                        </div>
                                        <span className="text-[var(--color-text-muted)] text-sm mt-4">→</span>
                                        <div className="flex flex-col gap-1 flex-1">
                                            <label className="text-[10px] text-[var(--color-text-muted)]">End Row</label>
                                            <Dropdown
                                                value={endRow}
                                                onChange={setEndRow}
                                                options={ROW_LETTERS.map(l => ({ label: l, value: l }))}
                                            />
                                        </div>
                                    </div>
                                    {ROW_LETTERS.indexOf(startRow) > ROW_LETTERS.indexOf(endRow) && (
                                        <p className="text-[10px] text-red-400 bg-red-500/10 border border-red-500/20 rounded px-2 py-1 m-0">
                                            Start row must come before end row.
                                        </p>
                                    )}
                                    {rowLetters.length > 0 && (
                                        <p className="text-[10px] text-[var(--color-text-muted)] m-0">
                                            Rows: <span className="font-semibold text-[var(--color-text)]">{rowLetters.join(", ")}</span> ({rowLetters.length} rows)
                                        </p>
                                    )}
                                </div>

                                {/* Seats per row */}
                                {/* <div className="flex flex-col gap-1">
                                   
                                    <input
                                        type="number" min={1}
                                        value={seatsPerRow}
                                        onChange={e => setSeatsPerRow(e.target.value)}
                                        className={`${inputCls} w-full`}
                                        placeholder={`${totalColumns}`}
                                    />
                                  
                                </div> */}

                                {/* Reverse row order toggle */}
                                <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-[var(--color-secondary-bg)] border border-[var(--color-border)]">
                                    <div>
                                        <p className="text-xs font-semibold text-[var(--color-text)] m-0">Reverse Row Order</p>
                                        <p className="text-[10px] text-[var(--color-text-muted)] m-0">Show rows H→A instead of A→H</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setReversedRowName(p => !p)}
                                        className={`relative w-10 h-5 rounded-full border-0 cursor-pointer transition-colors shrink-0 ${reversedRowName ? "bg-[var(--color-primary)]" : "bg-gray-600"}`}
                                    >
                                        <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${reversedRowName ? "left-5" : "left-0.5"}`} />
                                    </button>
                                </div>

                                {/* Seat type segments */}
                                <div className="flex flex-col gap-2">
                                    <div className="flex items-center justify-between">
                                        <p className="text-xs font-semibold text-[var(--color-text)] m-0">Seat Types</p>
                                        {startRow === endRow && (
                                            <button onClick={addSegment} className="flex items-center gap-1 text-xs px-2 py-1 rounded-lg bg-[var(--color-primary)] text-white border-0 cursor-pointer hover:opacity-90">
                                                <MdAdd /> Add
                                            </button>
                                        )}
                                    </div>

                                    {seatTypes.map((seg, si) => (
                                        <div key={si} className="flex items-center gap-1.5">
                                            <Dropdown
                                                value={seg.seatType}
                                                onChange={v => updateSegment(si, "seatType", v)}
                                                options={SEAT_TYPES.map(t => ({ label: t, value: t }))}
                                                className="flex-1"
                                            />
                                            <input
                                                type="number" min={1}
                                                value={seg.seatCount}
                                                onChange={e => updateSegment(si, "seatCount", e.target.value)}
                                                placeholder="Count"
                                                className={`${inputCls} w-16`}
                                            />
                                            <input
                                                type="number" min={0}
                                                value={seg.price}
                                                onChange={e => updateSegment(si, "price", e.target.value)}
                                                placeholder="₹"
                                                className={`${inputCls} w-16`}
                                            />
                                            {seatTypes.length > 1 && (
                                                <button onClick={() => removeSegment(si)} className="text-red-400 bg-transparent border-0 cursor-pointer text-sm p-0 shrink-0"><MdDelete /></button>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                {/* Summary */}
                                {canSubmit && (
                                    <div className="flex flex-col gap-1 p-3 rounded-xl bg-green-500/5 border border-green-500/20">
                                        <p className="text-xs font-semibold text-green-400 m-0">Summary</p>
                                        <p className="text-xs text-[var(--color-text-muted)] m-0">Rows: {rowLetters.join(", ")}</p>
                                        <p className="text-xs text-[var(--color-text-muted)] m-0">{rowLetters.length} rows × {seatsPerRowNum} seats = <span className="font-bold text-green-400">{totalSeats} total seats</span></p>
                                    </div>
                                )}
                            </div>

                            {/* ── Right: Seat preview ── */}
                            <div className="flex-1 flex flex-col overflow-hidden">
                                <div className="px-5 pt-4 pb-2 border-b border-[var(--color-border)] shrink-0 flex items-center justify-between">
                                    <p className="text-sm font-semibold text-[var(--color-text)] m-0">Seat Preview</p>
                                    {totalSeats > 0 && (
                                        <span className="text-xs text-[var(--color-text-muted)]">{totalSeats} seats across {rowLetters.length} rows</span>
                                    )}
                                </div>

                                <div className="flex-1 overflow-auto sidebar-scroll p-5">
                                    {/* Screen bar */}
                                    <div className="w-full mb-6">
                                        <div className="h-1.5 rounded-full bg-gradient-to-r from-transparent via-[var(--color-primary)] to-transparent mb-1" />
                                        <p className="text-center text-xs text-[var(--color-text-muted)] tracking-widest uppercase">Screen</p>
                                    </div>

                                    {rowLetters.length === 0 || previewSeats.length === 0 ? (
                                        <p className="text-sm text-[var(--color-text-muted)] text-center py-8">Configure row range and seat types to preview</p>
                                    ) : (
                                        <div className="flex flex-col gap-2">
                                            {rowLetters.map((rowName) => (
                                                <div key={rowName} className="flex items-center gap-3">
                                                    <span className="text-xs font-bold text-[var(--color-text-secondary)] w-5 shrink-0 text-center">{rowName}</span>
                                                    <div className="flex flex-wrap gap-1">
                                                        {previewSeats.map((seat, si) => (
                                                            <div
                                                                key={si}
                                                                title={`${rowName}${seat.num} — ${seat.seatType}`}
                                                                className={`w-7 h-7 rounded flex items-center justify-center text-[9px] font-semibold border ${SEAT_TYPE_STYLE[seat.seatType].box}`}
                                                            >
                                                                {String(seat.num).padStart(2, "0")}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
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
                            <button
                                onClick={handleSubmit}
                                disabled={loading }
                                className="flex-1 py-2 rounded-lg text-sm font-semibold bg-[var(--color-primary)] text-white hover:opacity-90 transition-opacity cursor-pointer border-0 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? "Creating..." : `Create ${totalSeats > 0 ? totalSeats + " " : ""}Seats`}
                            </button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default AddSeat;
