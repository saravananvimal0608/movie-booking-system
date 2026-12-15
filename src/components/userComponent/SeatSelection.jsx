import { useEffect, useState, useMemo, useRef, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import toast from "react-hot-toast";
import { commonApi } from "../../common/instance";
import { MdZoomIn, MdZoomOut, MdArrowBack } from "react-icons/md";
import { BsTicketPerforated } from "react-icons/bs";

const ZOOM_STEP = 0.15;
const ZOOM_MIN = 0.5;
const ZOOM_MAX = 1.8;

const fmtDate = (iso) => {
    if (!iso) return "";
    return new Date(iso).toLocaleDateString("en-IN", {
        weekday: "short", day: "numeric", month: "long", year: "numeric"
    });
};

const fmtCountdown = (ms) => {
    if (ms <= 0) return "0:00";
    const totalSec = Math.ceil(ms / 1000);
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
};

const SeatSelection = () => {
    const { state } = useLocation();
    const navigate = useNavigate();
    const bookingInProgress = useRef(false);
    const socketRef = useRef(null);

    const {
        showId, screenId, movieName, theatreName, theatreArea, theatreCity,
        showTime, showDate, screenType,
    } = state || {};

    useEffect(() => {
        if (!localStorage.getItem("token")) {
            navigate("/login", { replace: true, state: { from: "/seatSelection", ...state } });
        }
    }, []);

    const [seats, setSeats] = useState([]);
    const [bookedSeatIds, setBookedSeatIds] = useState(new Set());
    const [lockedSeatIds, setLockedSeatIds] = useState(new Set()); // locked by OTHER users
    const [loading, setLoading] = useState(true);
    const [booking, setBooking] = useState(false);
    const [selected, setSelected] = useState(new Set());
    const [zoom, setZoom] = useState(1);

    // lockExpiry: Map<seatId(string), expiresAt(ms timestamp)>
    const [lockExpiry, setLockExpiry] = useState({});
    // countdown: Map<seatId(string), remainingMs>
    const [countdown, setCountdown] = useState({});

    // ── Fetch seats ──────────────────────────────────────────────────────────
    useEffect(() => {
        if (!screenId) return;
        (async () => {
            try {
                const res = await commonApi({ endpoint: `seat/screen/${screenId}` });
                setSeats(res.data.data);
            } catch {
                toast.error("Failed to load seats");
            } finally {
                setLoading(false);
            }
        })();
    }, [screenId]);

    // ── Fetch already-booked seats ───────────────────────────────────────────
    useEffect(() => {
        if (!showId) return;
        commonApi({ endpoint: `booking/booked-seats/${showId}` })
            .then(res => setBookedSeatIds(new Set(res.data.data.map(id => id.toString()))))
            .catch(() => { });
    }, [showId]);

    // ── Socket.IO ────────────────────────────────────────────────────────────
    useEffect(() => {
        if (!showId) return;
        const socketUrl = import.meta.env.VITE_SOCKET_URL ||
            import.meta.env.VITE_BASE_URL?.replace("/api/", "");
        const socket = io(socketUrl);
        socketRef.current = socket;
        socket.emit("join-show", showId);

        // Another user confirmed booking — mark seats as permanently booked
        socket.on("seats-booked", ({ bookedSeatIds: newIds }) => {
            const newSet = new Set(newIds.map(id => id.toString()));
            setBookedSeatIds(prev => new Set([...prev, ...newSet]));
            setLockedSeatIds(prev => { const n = new Set(prev); newSet.forEach(id => n.delete(id)); return n; });
            setSelected(prev => { const n = new Set(prev); newSet.forEach(id => n.delete(id)); return n; });
            setLockExpiry(prev => {
                const n = { ...prev };
                newSet.forEach(id => delete n[id]);
                return n;
            });
        });

        // Another user locked a seat
        socket.on("seat-locked", ({ seatId }) => {
            setLockedSeatIds(prev => new Set([...prev, seatId]));
        });

        // Another user (or expiry) released a seat
        socket.on("seat-unlocked", ({ seatId }) => {
            setLockedSeatIds(prev => { const n = new Set(prev); n.delete(seatId); return n; });
        });

        // Server confirmed OUR lock — store expiry time
        socket.on("seat-lock-success", ({ seatId, expiresAt }) => {
            setLockExpiry(prev => ({ ...prev, [seatId]: expiresAt }));
        });

        // Server rejected our lock attempt
        socket.on("seat-lock-failed", ({ seatId }) => {
            toast.error("This seat was just taken by another user.");
            setSelected(prev => { const n = new Set(prev); n.delete(seatId); return n; });
            setLockExpiry(prev => { const n = { ...prev }; delete n[seatId]; return n; });
        });

        return () => {
            // Release all our locks before disconnecting
            setSelected(prev => {
                prev.forEach(seatId => {
                    socket.emit("seat-unlock", { showId, seatId: seatId.toString() });
                });
                return prev;
            });
            socket.disconnect();
        };
    }, [showId]);

    // ── Countdown ticker ─────────────────────────────────────────────────────
    useEffect(() => {
        if (Object.keys(lockExpiry).length === 0) {
            setCountdown({});
            return;
        }

        const tick = () => {
            const now = Date.now();
            const next = {};
            const expired = [];

            for (const [seatId, expiresAt] of Object.entries(lockExpiry)) {
                const remaining = expiresAt - now;
                if (remaining > 0) {
                    next[seatId] = remaining;
                } else {
                    expired.push(seatId);
                }
            }

            setCountdown(next);

            if (expired.length > 0) {
                // Auto-deselect expired seats on the frontend
                setSelected(prev => {
                    const n = new Set(prev);
                    expired.forEach(id => n.delete(id));
                    return n;
                });
                setLockExpiry(prev => {
                    const n = { ...prev };
                    expired.forEach(id => delete n[id]);
                    return n;
                });
                toast("Your seat selection expired.", { icon: "⏰" });
            }
        };

        tick(); // run immediately
        const interval = setInterval(tick, 1000);
        return () => clearInterval(interval);
    }, [lockExpiry]);

    // ── Seat rows ────────────────────────────────────────────────────────────
    const rows = useMemo(() => {
        const map = {};
        for (const seat of seats) {
            if (!map[seat.rowName]) map[seat.rowName] = [];
            map[seat.rowName].push(seat);
        }
        return Object.keys(map)
            .sort((a, b) => a.localeCompare(b))
            .map(rowName => ({
                rowName,
                seats: map[rowName].sort((a, b) => a.seatNumber - b.seatNumber),
            }));
    }, [seats]);

    // ── Toggle seat selection ────────────────────────────────────────────────
    const toggle = useCallback((seat) => {
        const id = seat._id.toString();
        if (!seat.isActive || bookedSeatIds.has(id) || lockedSeatIds.has(id)) return;

        if (!selected.has(seat._id)) {
            // Optimistically select; server will reject via seat-lock-failed if taken
            socketRef.current?.emit("seat-lock", { showId, seatId: id });
            setSelected(prev => new Set([...prev, seat._id]));
        } else {
            socketRef.current?.emit("seat-unlock", { showId, seatId: id });
            setSelected(prev => { const n = new Set(prev); n.delete(seat._id); return n; });
            setLockExpiry(prev => { const n = { ...prev }; delete n[id]; return n; });
        }
    }, [bookedSeatIds, lockedSeatIds, selected, showId]);

    // ── Release all selected locks (used on payment failure/cancel) ──────────
    const releaseAllLocks = useCallback(() => {
        setSelected(prev => {
            prev.forEach(seatId => {
                socketRef.current?.emit("seat-unlock", { showId, seatId: seatId.toString() });
            });
            return new Set();
        });
        setLockExpiry({});
    }, [showId]);

    // ── Razorpay payment ─────────────────────────────────────────────────────
    const handleProceed = async () => {
        if (!selected.size || bookingInProgress.current) return;
        bookingInProgress.current = true;
        setBooking(true);

        try {
            const res = await commonApi({
                method: "POST",
                endpoint: "booking/initiate",
                data: { showId, seatIds: [...selected].map(id => id.toString()) }
            });

            const { razorpayOrder, bookingId, totalAmount } = res.data;

            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID,
                amount: totalAmount * 100,
                currency: "INR",
                order_id: razorpayOrder.id,
                name: "CineBook",
                description: `${movieName} — ${showTime}`,
                handler: async (response) => {
                    try {
                        await commonApi({
                            method: "POST",
                            endpoint: "booking/verify",
                            data: { ...response, bookingId }
                        });
                        // Locks are now permanently confirmed — no need to unlock
                        toast.success("Booking confirmed!");
                        navigate("/my-bookings");
                    } catch {
                        toast.error("Payment verification failed. Your seats have been released.");
                        releaseAllLocks();
                        bookingInProgress.current = false;
                        setBooking(false);
                    }
                },
                modal: {
                    ondismiss: () => {
                        // User closed the Razorpay modal without paying
                        toast("Payment cancelled. Your seats have been released.", { icon: "ℹ️" });
                        releaseAllLocks();
                        bookingInProgress.current = false;
                        setBooking(false);
                    }
                },
                theme: { color: "#F84464" }
            };

            new window.Razorpay(options).open();
        } catch (err) {
            toast.error(err?.response?.data?.message || "Failed to initiate payment.");
            releaseAllLocks();
            bookingInProgress.current = false;
            setBooking(false);
        }
    };

    // ── Derived values ───────────────────────────────────────────────────────
    const selectedSeats = seats.filter(s => selected.has(s._id));
    const totalPrice = selectedSeats.reduce((sum, s) => sum + s.price, 0);
    const theatreLocation = [theatreArea, theatreCity].filter(Boolean).join(", ");
    const headerSub = [theatreName, theatreLocation, fmtDate(showDate), showTime].filter(Boolean).join(" | ");

    // Minimum remaining time across all selected seats (drives the single countdown display)
    const minRemaining = selectedSeats.reduce((min, s) => {
        const rem = countdown[s._id.toString()];
        return rem !== undefined ? Math.min(min, rem) : min;
    }, Infinity);
    const showCountdown = minRemaining !== Infinity && minRemaining > 0;

    const seatCls = (seat) => {
        const id = seat._id.toString();
        if (!seat.isActive || bookedSeatIds.has(id))
            return "border-gray-300 bg-gray-100 text-gray-300 cursor-not-allowed";
        if (lockedSeatIds.has(id))
            return "border-orange-400 bg-orange-100 text-orange-400 cursor-not-allowed";
        if (selected.has(seat._id))
            return "border-green-500 bg-green-500 text-white cursor-pointer";
        return "border-gray-400 bg-white text-gray-600 hover:border-green-500 hover:text-green-600 cursor-pointer";
    };

    return (
        <div className="min-h-screen bg-[#f5f5f5] flex flex-col">

            {/* Header */}
            <div className="bg-white border-b border-gray-200 px-4 sm:px-8 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => navigate(-1)}
                        className="p-1 rounded-full hover:bg-gray-100 cursor-pointer bg-transparent border-0 text-gray-600"
                    >
                        <MdArrowBack className="text-xl" />
                    </button>
                    <div>
                        <p className="m-0 font-bold text-gray-900 text-base capitalize leading-tight">
                            {movieName || "Movie"}
                        </p>
                        {headerSub && (
                            <p className="m-0 text-xs text-gray-500 mt-0.5 capitalize">{headerSub}</p>
                        )}
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    {selected.size > 0 && (
                        <span className="flex items-center gap-1.5 px-4 py-1.5 rounded border border-[#F84464] text-[#F84464] bg-white text-sm font-semibold">
                            <BsTicketPerforated />
                            {selected.size} Ticket{selected.size > 1 ? "s" : ""}
                        </span>
                    )}
                </div>
            </div>

            {/* Show time chip */}
            {showTime && (
                <div className="bg-[#eef2f7] border-b border-gray-200 px-4 sm:px-8 py-3">
                    <span className="inline-block bg-green-600 text-white text-sm font-semibold px-4 py-1.5 rounded">
                        {showTime}
                    </span>
                    {screenType && <span className="ml-2 text-xs text-gray-500">{screenType}</span>}
                </div>
            )}

            {/* Seat grid */}
            <div className="flex-1 overflow-auto p-6">
                <div className="flex justify-end gap-2 mb-4">
                    <button
                        onClick={() => setZoom(z => Math.max(ZOOM_MIN, +(z - ZOOM_STEP).toFixed(2)))}
                        disabled={zoom <= ZOOM_MIN}
                        className="p-2 rounded-lg bg-white border border-gray-200 text-gray-500 hover:text-gray-800 disabled:opacity-40 cursor-pointer"
                    >
                        <MdZoomOut className="text-lg" />
                    </button>
                    <button
                        onClick={() => setZoom(z => Math.min(ZOOM_MAX, +(z + ZOOM_STEP).toFixed(2)))}
                        disabled={zoom >= ZOOM_MAX}
                        className="p-2 rounded-lg bg-white border border-gray-200 text-gray-500 hover:text-gray-800 disabled:opacity-40 cursor-pointer"
                    >
                        <MdZoomIn className="text-lg" />
                    </button>
                </div>

                {loading ? (
                    <p className="text-center text-gray-400 py-20">Loading seats...</p>
                ) : (
                    <div style={{ transform: `scale(${zoom})`, transformOrigin: "top center", transition: "transform 0.2s ease" }}>
                        <div className="flex flex-col gap-2 w-max mx-auto">
                            {rows.map(({ rowName, seats: rowSeats }) => (
                                <div key={rowName} className="flex items-center gap-2">
                                    <span className="w-5 text-xs font-bold text-gray-400 text-right select-none shrink-0">
                                        {rowName}
                                    </span>
                                    <div className="flex gap-1">
                                        {rowSeats.map(seat => (
                                            <button
                                                key={seat._id}
                                                title={`${seat.seatLabel} — ₹${seat.price}`}
                                                onClick={() => toggle(seat)}
                                                className={`w-8 h-8 rounded text-[9px] font-semibold border transition-colors ${seatCls(seat)}`}
                                            >
                                                {String(seat.seatNumber).padStart(2, "0")}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="flex flex-col items-center mt-10 w-max mx-auto">
                            <div className="w-64 h-2 rounded-full bg-gradient-to-r from-transparent via-blue-300 to-transparent" />
                            <p className="text-xs text-gray-400 tracking-widest uppercase mt-1">All eyes this way please</p>
                        </div>
                    </div>
                )}

                {!loading && (
                    <div className="flex justify-center gap-6 mt-10">
                        {[
                            { label: "Available", cls: "border-gray-400 bg-white" },
                            { label: "Sold",      cls: "border-gray-300 bg-gray-100" },
                            { label: "Locked",    cls: "border-orange-400 bg-orange-100" },
                            { label: "Selected",  cls: "border-green-500 bg-green-500" },
                        ].map(({ label, cls }) => (
                            <div key={label} className="flex items-center gap-2">
                                <div className={`w-5 h-5 rounded border-2 ${cls}`} />
                                <span className="text-xs text-gray-500">{label}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Bottom summary bar */}
            {selected.size > 0 && (
                <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 flex items-center justify-between shadow-lg">
                    <div>
                        <p className="text-sm text-gray-500 m-0">
                            {selected.size} Seat{selected.size > 1 ? "s" : ""}:{" "}
                            <span className="text-gray-800 font-semibold">
                                {selectedSeats.map(s => s.seatLabel).join(", ")}
                            </span>
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5 m-0">
                            Total: <span className="text-green-600 font-bold">₹{totalPrice}</span>
                        </p>
                        {showCountdown && (
                            <p className={`text-xs mt-0.5 m-0 font-semibold ${minRemaining < 60000 ? "text-red-500" : "text-orange-500"}`}>
                                ⏱ Seats held for {fmtCountdown(minRemaining)}
                            </p>
                        )}
                    </div>
                    <button
                        onClick={handleProceed}
                        disabled={booking}
                        className="px-6 py-2.5 rounded-lg bg-[#F84464] hover:bg-[#e03050] text-white font-semibold text-sm transition-colors cursor-pointer border-0 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {booking ? "Processing..." : "Proceed to Pay"}
                    </button>
                </div>
            )}
        </div>
    );
};

export default SeatSelection;
