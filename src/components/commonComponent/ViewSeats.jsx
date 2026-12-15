import { useState, useMemo, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { commonApi } from "../../common/instance";
import { getRole } from "../../common/getRole";
import Title from "./Title";
import TheatreGrid from "./TheatreGrid";
import Loader from "./Loader";
import ConfirmModal from "./ConfirmModal";
import Modal from "./Modal";
import Dropdown from "./Dropdown";
import Pagination from "./Pagination";
import toast from "react-hot-toast";
import {
    MdTv, MdClose, MdEdit, MdDelete, MdChair,
    MdSave, MdCancel, MdSearch, MdGridView,
    MdCheckBox, MdCheckBoxOutlineBlank, MdIndeterminateCheckBox
} from "react-icons/md";

const SEAT_TYPES = ["NORMAL", "BALCONY", "PREMIUM", "RECLINER"];

const SEAT_TYPE_COLOR = {
    NORMAL: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    BALCONY: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    PREMIUM: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    RECLINER: "bg-green-500/10 text-green-400 border-green-500/20",
};

const inputCls = "px-2.5 py-1.5 rounded-lg bg-[var(--color-primary-bg)] border border-[var(--color-border)] text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]";

const ViewSeats = () => {
    const navigate = useNavigate();

    const [selectedTheatre, setSelectedTheatre] = useState(null);
    const [screens, setScreens] = useState([]);
    const [loadingScreens, setLoadingScreens] = useState(false);
    const [selectedScreen, setSelectedScreen] = useState(null);
    const [seats, setSeats] = useState([]);
    const [loadingSeats, setLoadingSeats] = useState(false);
    const seatsSectionRef = useRef(null);

    /* ── scroll to seats after a screen is picked ── */
    useEffect(() => {
        if (selectedScreen && seatsSectionRef.current) {
            seatsSectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }, [selectedScreen]);

    // filters
    const [search, setSearch] = useState("");
    const [filterType, setFilterType] = useState("");
    const [filterActive, setFilterActive] = useState("");

    // inline edit
    const [editId, setEditId] = useState(null);
    const [editForm, setEditForm] = useState({});
    const [editLoading, setEditLoading] = useState(false);

    // single delete
    const [deleteTarget, setDeleteTarget] = useState(null);

    // multi-select
    const [selected, setSelected] = useState(new Set());
    const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
    const [bulkLoading, setBulkLoading] = useState(false);

    /* ── fetch screens (server search + pagination) ── */
    const SCREENS_PER_PAGE = 6;
    const [screenSearch, setScreenSearch] = useState("");
    const [debouncedScreenSearch, setDebouncedScreenSearch] = useState("");
    const [screenPage, setScreenPage] = useState(1);
    const [screensTotal, setScreensTotal] = useState(0);
    const [screensTotalPages, setScreensTotalPages] = useState(1);

    useEffect(() => {
        const t = setTimeout(() => { setDebouncedScreenSearch(screenSearch); setScreenPage(1); }, 350);
        return () => clearTimeout(t);
    }, [screenSearch]);

    const fetchScreens = async (t, p = screenPage, s = debouncedScreenSearch) => {
        setLoadingScreens(true);
        try {
            const res = await commonApi({
                endpoint: `screen/getScreensByTheatreId/${t._id}`,
                params: { search: s || undefined, page: p, limit: SCREENS_PER_PAGE }
            });
            setScreens(res.data.data || []);
            setScreensTotal(res.data.total ?? 0);
            setScreensTotalPages(res.data.totalPages || 1);
        } catch (err) { console.log(err); }
        finally { setLoadingScreens(false); }
    };

    useEffect(() => {
        if (selectedTheatre && !selectedScreen) fetchScreens(selectedTheatre);
    }, [screenPage, debouncedScreenSearch]);

    const openTheatre = (t) => {
        setSelectedTheatre(t);
        setSelectedScreen(null);
        setSeats([]);
        setSelected(new Set());
        setScreenSearch(""); setDebouncedScreenSearch(""); setScreenPage(1);
        fetchScreens(t, 1, "");
    };

    /* ── fetch seats (server search + filters + pagination) ── */
    const SEATS_PER_PAGE = 50;
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(1);

    useEffect(() => {
        const t = setTimeout(() => { setDebouncedSearch(search); setPage(1); }, 350);
        return () => clearTimeout(t);
    }, [search]);

    const fetchSeats = async () => {
        if (!selectedScreen) return;
        setLoadingSeats(true);
        setSelected(new Set());
        try {
            const res = await commonApi({
                endpoint: `seat/screen/${selectedScreen._id}`,
                params: {
                    search: debouncedSearch || undefined,
                    seatType: filterType || undefined,
                    isActive: filterActive || undefined,
                    page,
                    limit: SEATS_PER_PAGE
                }
            });
            setSeats(res.data.data || []);
            setTotal(res.data.total ?? 0);
            setTotalPages(res.data.totalPages || 1);
        } catch (err) { console.log(err); }
        finally { setLoadingSeats(false); }
    };

    useEffect(() => { fetchSeats(); }, [selectedScreen, page, debouncedSearch, filterType, filterActive]);

    const openScreen = (s) => {
        setSelectedScreen(s);
        setSearch(""); setDebouncedSearch("");
        setFilterType(""); setFilterActive("");
        setPage(1);
        setEditId(null);
    };

    /* ── grouped by row (server already filters/paginates) ── */
    const grouped = useMemo(() => {
        const map = {};
        for (const s of seats) {
            if (!map[s.rowName]) map[s.rowName] = [];
            map[s.rowName].push(s);
        }
        return Object.keys(map).sort().map(row => ({
            row,
            seats: map[row].sort((a, b) => a.seatNumber - b.seatNumber)
        }));
    }, [seats]);

    /* ── checkbox helpers ── */
    const toggleOne = (id) => {
        setSelected(prev => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    };

    const toggleRowAll = (rowSeatIds) => {
        const allSelected = rowSeatIds.every(id => selected.has(id));
        setSelected(prev => {
            const next = new Set(prev);
            allSelected
                ? rowSeatIds.forEach(id => next.delete(id))
                : rowSeatIds.forEach(id => next.add(id));
            return next;
        });
    };

    /* ── inline edit ── */
    const startEdit = (seat) => {
        setEditId(seat._id);
        setEditForm({ seatType: seat.seatType, price: seat.price, isActive: seat.isActive });
    };
    const cancelEdit = () => setEditId(null);

    const saveEdit = async (id) => {
        setEditLoading(true);
        try {
            const res = await commonApi({
                method: "PUT",
                endpoint: `seat/update/${id}`,
                data: { seatType: editForm.seatType, price: Number(editForm.price), isActive: editForm.isActive }
            });
            setSeats(p => p.map(s => s._id === id ? res.data.data : s));
            setEditId(null);
            toast.success("Seat updated");
        } catch (err) {
            toast.error(err?.response?.data?.message || "Failed to update seat");
        } finally { setEditLoading(false); }
    };

    /* ── single delete ── */
    const handleDelete = async () => {
        try {
            await commonApi({ method: "DELETE", endpoint: `seat/delete/${deleteTarget}` });
            fetchSeats();
            toast.success("Seat deleted");
        } catch (err) {
            toast.error(err?.response?.data?.message || "Failed to delete seat");
        } finally { setDeleteTarget(null); }
    };

    /* ── bulk delete ── */
    const handleBulkDelete = async () => {
        setBulkLoading(true);
        try {
            const seatIds = [...selected];
            await commonApi({ method: "DELETE", endpoint: "seat/deleteMany", data: { seatIds } });
            toast.success(`${seatIds.length} seat(s) deleted`);
            fetchSeats();
        } catch (err) {
            toast.error(err?.response?.data?.message || "Failed to delete seats");
        } finally {
            setBulkLoading(false);
            setBulkDeleteOpen(false);
        }
    };

    const SelectIcon = ({ checked, indeterminate }) => {
        if (indeterminate) return <MdIndeterminateCheckBox className="text-lg text-[var(--color-primary)]" />;
        if (checked) return <MdCheckBox className="text-lg text-[var(--color-primary)]" />;
        return <MdCheckBoxOutlineBlank className="text-lg text-[var(--color-text-muted)]" />;
    };

    return (
        <div className="p-6">
            <Title title="View Seats" subtitle="Select a theatre and screen to manage seats" />

            {/* Step 1 — Theatre grid */}
            <TheatreGrid
                actions={(t) => (
                    <button onClick={() => openTheatre(t)}
                        className="mt-1 flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-semibold bg-[var(--color-primary)]/10 text-[var(--color-primary)] border border-[var(--color-primary)]/30 hover:bg-[var(--color-primary)]/20 transition-colors cursor-pointer">
                        <MdChair /> View Seats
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
                                value={screenSearch}
                                onChange={e => setScreenSearch(e.target.value)}
                                placeholder="Search screens..."
                                className="w-full pl-9 pr-3 py-2 rounded-lg bg-[var(--color-secondary-bg)] border border-[var(--color-border)] text-sm text-[var(--color-text)] placeholder-[var(--color-text-muted)] outline-none focus:border-[var(--color-primary)]"
                            />
                        </div>

                        {loadingScreens ? <Loader size="sm" /> : screens.length === 0 ? (
                            <p className="text-sm text-[var(--color-text-muted)] text-center py-4">
                                {debouncedScreenSearch ? `No screens match "${debouncedScreenSearch}".` : "No screens found."}
                            </p>
                        ) : (
                            <div className="flex flex-col gap-2">
                                {screens.map(s => (
                                    <button key={s._id} onClick={() => openScreen(s)}
                                        className="flex items-center justify-between px-4 py-3 rounded-lg bg-[var(--color-secondary-bg)] border border-[var(--color-border)] hover:border-[var(--color-primary)] transition-colors cursor-pointer text-left">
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

                        <Pagination
                            page={screenPage}
                            totalPages={screensTotalPages}
                            onChange={setScreenPage}
                            total={screensTotal}
                            perPage={SCREENS_PER_PAGE}
                            className="rounded-lg border border-[var(--color-border)]"
                        />
                    </div>
                </Modal>
            )}

            {/* Step 3 — Seats table */}
            {selectedScreen && (
                <div ref={seatsSectionRef} className="mt-6 flex flex-col gap-4 scroll-mt-8">

                    {/* Header */}
                    <div className="flex items-center justify-between flex-wrap gap-3">
                        <div>
                            <h2 className="text-base font-bold text-[var(--color-text)] m-0 capitalize">
                                {selectedTheatre.theatreName} — {selectedScreen.screenName}
                            </h2>
                            <p className="text-xs text-[var(--color-text-muted)] m-0">
                                {total} seats · {selectedScreen.totalRows} rows · {selectedScreen.totalColumns} cols
                            </p>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => navigate(`${getRole() === "SUPER_ADMIN" ? "/admin" : "/theatre"}/viewSeats/${selectedScreen._id}`)}
                                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/30 hover:bg-purple-500/20 cursor-pointer">
                                <MdGridView /> Visual Layout
                            </button>
                            <button onClick={() => setSelectedScreen(null)}
                                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-[var(--color-border)] text-[var(--color-text-secondary)] bg-transparent hover:bg-[var(--color-secondary-bg)] cursor-pointer">
                                Change Screen
                            </button>
                        </div>
                    </div>

                    {/* Filters */}
                    <div className="flex flex-wrap gap-3">
                        <div className="relative flex-1 min-w-[160px]">
                            <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
                            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by label or row..."
                                className="w-full pl-8 pr-3 py-2 rounded-lg bg-[var(--color-secondary-bg)] border border-[var(--color-border)] text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]" />
                        </div>
                        <Dropdown
                            value={filterType}
                            onChange={v => { setFilterType(v); setPage(1); }}
                            options={[{ label: "All Types", value: "" }, ...SEAT_TYPES.map(t => ({ label: t, value: t }))]}
                            placeholder="All Types"
                            className="min-w-[130px]"
                        />
                        <Dropdown
                            value={filterActive}
                            onChange={v => { setFilterActive(v); setPage(1); }}
                            options={[{ label: "All Status", value: "" }, { label: "Active", value: "true" }, { label: "Inactive", value: "false" }]}
                            placeholder="All Status"
                            className="min-w-[130px]"
                        />
                    </div>

                    {/* Bulk delete toolbar */}
                    {selected.size > 0 && (
                        <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30">
                            <div className="flex items-center gap-3">
                                <button onClick={() => setSelected(new Set())} className="bg-transparent border-0 text-[var(--color-text-muted)] hover:text-[var(--color-text)] cursor-pointer text-lg p-0">
                                    <MdClose />
                                </button>
                                <span className="text-sm font-semibold text-red-400">
                                    {selected.size} seat{selected.size > 1 ? "s" : ""} selected
                                </span>
                            </div>
                            <button onClick={() => setBulkDeleteOpen(true)}
                                className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-red-500 text-white border-0 cursor-pointer hover:bg-red-600 transition-colors">
                                <MdDelete /> Delete Selected
                            </button>
                        </div>
                    )}

                    {/* Table */}
                    {loadingSeats ? <Loader /> : seats.length === 0 ? (
                        <p className="text-sm text-[var(--color-text-muted)] text-center py-16">No seats found for this screen.</p>
                    ) : (
                        <div className="flex flex-col gap-6">
                            {grouped.map(({ row, seats: rowSeats }) => {
                                const rowIds = rowSeats.map(s => s._id);
                                const allRowSelected = rowIds.every(id => selected.has(id));
                                const someRowSelected = rowIds.some(id => selected.has(id)) && !allRowSelected;

                                return (
                                    <div key={row} className="rounded-xl border border-[var(--color-border)] overflow-hidden">

                                        {/* Row header */}
                                        <div className="px-4 py-2.5 bg-[var(--color-secondary-bg)] border-b border-[var(--color-border)] flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <button onClick={() => toggleRowAll(rowIds)} className="bg-transparent border-0 p-0 cursor-pointer flex items-center">
                                                    <SelectIcon checked={allRowSelected} indeterminate={someRowSelected} />
                                                </button>
                                                <span className="text-sm font-bold text-[var(--color-text)]">Row {row}</span>
                                            </div>
                                            <span className="text-xs text-[var(--color-text-muted)]">{rowSeats.length} seats</span>
                                        </div>

                                        {/* Seats table */}
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-sm">
                                                <thead>
                                                    <tr className="border-b border-[var(--color-border)] bg-[var(--color-primary-bg)]">
                                                        <th className="px-4 py-2.5 w-10"></th>
                                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-[var(--color-text-muted)]">Label</th>
                                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-[var(--color-text-muted)]">No.</th>
                                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-[var(--color-text-muted)]">Type</th>
                                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-[var(--color-text-muted)]">Price</th>
                                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-[var(--color-text-muted)]">Status</th>
                                                        <th className="px-4 py-2.5 text-right text-xs font-semibold text-[var(--color-text-muted)]">Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {rowSeats.map(seat => {
                                                        const isEditing = editId === seat._id;
                                                        const isChecked = selected.has(seat._id);
                                                        return (
                                                            <tr key={seat._id}
                                                                className={`border-b border-[var(--color-border)] last:border-0 transition-colors
                                                                    ${isEditing ? "bg-[var(--color-primary)]/5" :
                                                                        isChecked ? "bg-red-500/5" :
                                                                            "hover:bg-[var(--color-secondary-bg)]"}`}>

                                                                {/* Checkbox */}
                                                                <td className="px-4 py-3 w-10">
                                                                    <button onClick={() => toggleOne(seat._id)} className="bg-transparent border-0 p-0 cursor-pointer flex items-center">
                                                                        <SelectIcon checked={isChecked} />
                                                                    </button>
                                                                </td>

                                                                {/* Label */}
                                                                <td className="px-4 py-3 font-bold text-[var(--color-text)]">{seat.seatLabel}</td>

                                                                {/* Number */}
                                                                <td className="px-4 py-3 text-[var(--color-text-muted)]">{seat.seatNumber}</td>

                                                                {/* Type */}
                                                                <td className="px-4 py-3">
                                                                    {isEditing ? (
                                                                        <Dropdown
                                                                            value={editForm.seatType}
                                                                            onChange={v => setEditForm(p => ({ ...p, seatType: v }))}
                                                                            options={SEAT_TYPES.map(t => ({ label: t, value: t }))}
                                                                            className="min-w-[120px]"
                                                                        />
                                                                    ) : (
                                                                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${SEAT_TYPE_COLOR[seat.seatType]}`}>{seat.seatType}</span>
                                                                    )}
                                                                </td>

                                                                {/* Price */}
                                                                <td className="px-4 py-3">
                                                                    {isEditing ? (
                                                                        <input type="number" min={0} value={editForm.price} onChange={e => setEditForm(p => ({ ...p, price: e.target.value }))} className={`${inputCls} w-24`} />
                                                                    ) : (
                                                                        <span className="text-[var(--color-text)]">₹{seat.price}</span>
                                                                    )}
                                                                </td>

                                                                {/* Status */}
                                                                <td className="px-4 py-3">
                                                                    {isEditing ? (
                                                                        <button type="button" onClick={() => setEditForm(p => ({ ...p, isActive: !p.isActive }))}
                                                                            className={`relative w-10 h-5 rounded-full border-0 cursor-pointer transition-colors ${editForm.isActive ? "bg-green-500" : "bg-gray-600"}`}>
                                                                            <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${editForm.isActive ? "left-5" : "left-0.5"}`} />
                                                                        </button>
                                                                    ) : (
                                                                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${seat.isActive ? "bg-green-500/10 text-green-400 border-green-500/20" : "bg-gray-500/10 text-gray-400 border-gray-500/20"}`}>
                                                                            {seat.isActive ? "Active" : "Inactive"}
                                                                        </span>
                                                                    )}
                                                                </td>

                                                                {/* Actions */}
                                                                <td className="px-4 py-3">
                                                                    <div className="flex items-center justify-end gap-2">
                                                                        {isEditing ? (
                                                                            <>
                                                                                <button onClick={() => saveEdit(seat._id)} disabled={editLoading}
                                                                                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--color-primary)] text-white border-0 cursor-pointer hover:opacity-90 disabled:opacity-50">
                                                                                    <MdSave /> Save
                                                                                </button>
                                                                                <button onClick={cancelEdit}
                                                                                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[var(--color-border)] text-[var(--color-text-secondary)] bg-transparent cursor-pointer hover:bg-[var(--color-secondary-bg)]">
                                                                                    <MdCancel /> Cancel
                                                                                </button>
                                                                            </>
                                                                        ) : (
                                                                            <>
                                                                                <button onClick={() => startEdit(seat)}
                                                                                    className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/30 hover:bg-blue-500/20 cursor-pointer transition-colors" title="Edit">
                                                                                    <MdEdit />
                                                                                </button>
                                                                                <button onClick={() => setDeleteTarget(seat._id)}
                                                                                    className="p-1.5 rounded-lg bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20 cursor-pointer transition-colors" title="Delete">
                                                                                    <MdDelete />
                                                                                </button>
                                                                            </>
                                                                        )}
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* Pagination */}
                    <Pagination
                        page={page}
                        totalPages={totalPages}
                        onChange={setPage}
                        total={total}
                        perPage={SEATS_PER_PAGE}
                        className="rounded-xl border border-[var(--color-border)]"
                    />
                </div>
            )}

            {/* Single delete confirm */}
            {deleteTarget && (
                <ConfirmModal
                    message="Are you sure you want to delete this seat?"
                    onConfirm={handleDelete}
                    onCancel={() => setDeleteTarget(null)}
                />
            )}

            {/* Bulk delete confirm */}
            {bulkDeleteOpen && (
                <ConfirmModal
                    message={`Are you sure you want to delete ${selected.size} selected seat${selected.size > 1 ? "s" : ""}? This cannot be undone.`}
                    onConfirm={handleBulkDelete}
                    onCancel={() => setBulkDeleteOpen(false)}
                />
            )}
        </div>
    );
};

export default ViewSeats;
