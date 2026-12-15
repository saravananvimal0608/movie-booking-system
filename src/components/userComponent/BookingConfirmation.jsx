import { useEffect, useState } from "react";
import { useParams, useLocation, useNavigate, Link } from "react-router-dom";
import { commonApi } from "../../common/instance";
import { MdCheckCircle, MdCalendarToday, MdAccessTime, MdConfirmationNumber } from "react-icons/md";

const fmtDate = (iso) => {
    if (!iso) return "";
    return new Date(iso).toLocaleDateString("en-IN", {
        weekday: "short", day: "numeric", month: "long", year: "numeric"
    });
};

const fmt12 = (t) => {
    if (!t) return "";
    const [h, m] = t.split(":").map(Number);
    return `${String(h % 12 || 12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};

const BookingConfirmation = () => {
    const { bookingId } = useParams();
    const { state }     = useLocation();
    const navigate      = useNavigate();

    const [booking, setBooking] = useState(state?.booking || null);
    const [loading, setLoading] = useState(!state?.booking);

    useEffect(() => {
        if (booking) return;
        commonApi({ endpoint: `booking/${bookingId}` })
            .then(res => setBooking(res.data.data))
            .catch(() => navigate("/my-bookings"))
            .finally(() => setLoading(false));
    }, [bookingId]);

    if (loading) return (
        <div className="min-h-screen bg-[#f5f5f5] flex items-center justify-center">
            <p className="text-gray-400">Loading confirmation...</p>
        </div>
    );

    if (!booking) return null;

    const show = booking.showId || {};

    return (
        <div className="min-h-screen bg-[#f5f5f5] flex flex-col items-center justify-center px-4 py-10">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm w-full max-w-md p-6 flex flex-col gap-5">

                {/* Success icon */}
                <div className="flex flex-col items-center gap-2">
                    <MdCheckCircle className="text-green-500 text-6xl" />
                    <h1 className="text-xl font-bold text-gray-900 m-0">Booking Confirmed!</h1>
                    <p className="text-xs text-gray-400 m-0">Your tickets are booked successfully</p>
                </div>

                <hr className="border-gray-100" />

                {/* Booking ID */}
                <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400 flex items-center gap-1">
                        <MdConfirmationNumber className="text-[#F84464]" /> Booking ID
                    </span>
                    <span className="text-xs font-mono font-semibold text-gray-700 break-all text-right">
                        {booking._id}
                    </span>
                </div>

                {/* Movie */}
                <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400">Movie</span>
                    <span className="text-sm font-semibold text-gray-800 capitalize">
                        {show?.movieId?.title || state?.movieName || "—"}
                    </span>
                </div>

                {/* Theatre */}
                {state?.theatreName && (
                    <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-400">Theatre</span>
                        <span className="text-sm font-semibold text-gray-800 capitalize">{state.theatreName}</span>
                    </div>
                )}

                {/* Date & Time */}
                <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400 flex items-center gap-1">
                        <MdCalendarToday className="text-[#F84464]" /> Date
                    </span>
                    <span className="text-sm text-gray-700">{fmtDate(show?.showDate || state?.showDate)}</span>
                </div>
                <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400 flex items-center gap-1">
                        <MdAccessTime className="text-[#F84464]" /> Time
                    </span>
                    <span className="text-sm text-gray-700">
                        {fmt12(show?.startTime) || state?.showTime || "—"}
                    </span>
                </div>

                {/* Seats */}
                <div className="flex items-start justify-between gap-4">
                    <span className="text-xs text-gray-400 shrink-0">Seats</span>
                    <div className="flex flex-wrap gap-1.5 justify-end">
                        {booking.seats.map(s => (
                            <span
                                key={s.seatLabel}
                                className="text-xs border border-gray-300 rounded px-2 py-0.5 text-gray-600"
                            >
                                {s.seatLabel} ({s.seatType})
                            </span>
                        ))}
                    </div>
                </div>

                <hr className="border-gray-100" />

                {/* Amount & Status */}
                <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-700">Total Paid</span>
                    <span className="text-xl font-bold text-green-600">₹{booking.totalAmount}</span>
                </div>
                <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400">Payment Status</span>
                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-green-100 text-green-700">
                        {booking.paymentStatus}
                    </span>
                </div>

                {/* Actions */}
                <div className="flex gap-3 mt-2">
                    <Link to="/" className="flex-1">
                        <button className="w-full py-2.5 rounded-lg border border-gray-300 text-gray-600 text-sm font-semibold bg-white hover:bg-gray-50 cursor-pointer">
                            Home
                        </button>
                    </Link>
                    <Link to="/my-bookings" className="flex-1">
                        <button className="w-full py-2.5 rounded-lg bg-[#F84464] text-white text-sm font-semibold border-0 hover:bg-[#e03050] cursor-pointer">
                            My Bookings
                        </button>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default BookingConfirmation;
