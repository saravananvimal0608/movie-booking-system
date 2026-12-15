import { useEffect, useState } from "react";
import { commonApi } from "../../common/instance";
import { MdCalendarToday, MdAccessTime, MdConfirmationNumber } from "react-icons/md";

const fmtDate = (iso) => {
    if (!iso) return "";
    return new Date(iso).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "long", year: "numeric" });
};

const fmt12 = (t) => {
    if (!t) return "";
    const [h, m] = t.split(":").map(Number);
    return `${String(h % 12 || 12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};

const MyBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        commonApi({ endpoint: "booking/my-bookings" })
            .then(res => setBookings(res.data.data))
            .catch(() => setBookings([]))
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="min-h-[calc(100vh-64px)] bg-[#f5f5f5] px-4 sm:px-10 py-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">My Bookings</h1>

            {loading && (
                <div className="flex flex-col gap-4">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-36 rounded-xl bg-white animate-pulse border border-gray-100" />
                    ))}
                </div>
            )}

            {!loading && bookings.length === 0 && (
                <div className="flex flex-col items-center justify-center py-24 text-gray-400 gap-2">
                    <MdConfirmationNumber className="text-5xl" />
                    <p className="text-base font-semibold">No bookings yet</p>
                </div>
            )}

            {!loading && bookings.map(booking => (
                <div key={booking._id} className="bg-white rounded-xl border border-gray-200 p-5 mb-4 flex flex-col sm:flex-row gap-4">

                    {/* Left: show info */}
                    <div className="flex-1">
                        <p className="m-0 font-bold text-gray-900 text-lg capitalize">
                            {booking.showId?.movieId?.title || "Movie"}
                        </p>
                        <div className="flex flex-wrap gap-3 mt-2 text-sm text-gray-500">
                            <span className="flex items-center gap-1">
                                <MdCalendarToday className="text-[#F84464]" />
                                {fmtDate(booking.showId?.showDate)}
                            </span>
                            <span className="flex items-center gap-1">
                                <MdAccessTime className="text-[#F84464]" />
                                {fmt12(booking.showId?.startTime)} – {fmt12(booking.showId?.endTime)}
                            </span>
                        </div>

                        {/* Seats */}
                        <div className="flex flex-wrap gap-2 mt-3">
                            {booking.seats.map(s => (
                                <span
                                    key={s.seatId?._id || s.seatLabel}
                                    className="text-xs border border-gray-300 rounded px-2 py-0.5 text-gray-600"
                                >
                                    {s.seatLabel} ({s.seatType})
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Right: amount + status */}
                    <div className="flex flex-col items-end justify-between shrink-0">
                        <span className="text-xl font-bold text-green-600">₹{booking.totalAmount}</span>
                        <span className="mt-2 text-xs font-semibold px-3 py-1 rounded-full bg-green-100 text-green-700">
                            {booking.paymentStatus}
                        </span>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default MyBookings;
