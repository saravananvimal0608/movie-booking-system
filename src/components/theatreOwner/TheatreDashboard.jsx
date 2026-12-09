import { useEffect, useState } from "react";
import ReactApexChart from "react-apexcharts";
import { MdTheaters, MdTv, MdSchedule, MdConfirmationNumber, MdTrendingUp } from "react-icons/md";
import { commonApi } from "../../common/instance";
import Title from "../commonComponent/Title";
import Loader from "../commonComponent/Loader";

/* ── helpers ── */
const formatCurrency = (n) =>
    n >= 100000 ? `₹${(n / 100000).toFixed(1)}L` :
    n >= 1000   ? `₹${(n / 1000).toFixed(1)}K`   : `₹${n}`;

const formatTime = (t) => {
    if (!t) return "";
    const [h, m] = t.split(":").map(Number);
    return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};

const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "";

const CHART_COLORS = {
    primary:  "var(--color-primary)",
    green:    "#22c55e",
    purple:   "#a855f7",
    yellow:   "#eab308",
    blue:     "#3b82f6",
};

const baseChartOptions = {
    chart:   { toolbar: { show: false }, background: "transparent", fontFamily: "inherit" },
    tooltip: { theme: "dark" },
    grid:    { borderColor: "rgba(255,255,255,0.06)", strokeDashArray: 4 },
    theme:   { mode: "dark" },
};

/* ── stat card ── */
const StatCard = ({ icon: Icon, label, value, sub, color }) => (
    <div className="flex items-center gap-4 p-5 rounded-xl bg-[var(--color-card-bg)] border border-[var(--color-border)]">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
            <Icon className="text-2xl" />
        </div>
        <div className="min-w-0">
            <p className="text-xs text-[var(--color-text-muted)] mb-0.5">{label}</p>
            <p className="text-2xl font-bold text-[var(--color-text)] leading-none">{value ?? "—"}</p>
            {sub && <p className="text-[11px] text-[var(--color-text-muted)] mt-1">{sub}</p>}
        </div>
    </div>
);

const TheatreDashboard = () => {
    const [stats,       setStats]       = useState(null);
    const [revenueData, setRevenueData] = useState([]);
    const [bookingData, setBookingData] = useState([]);
    const [seatDist,    setSeatDist]    = useState([]);
    const [recentShows, setRecentShows] = useState([]);
    const [loading,     setLoading]     = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const [theatreRes, showRes, bookingRes] = await Promise.all([
                    commonApi({ endpoint: "theatre/getAllTheatre" }),
                    commonApi({ endpoint: "show/all" }),
                    commonApi({ endpoint: "booking/myBookings" }).catch(() => ({ data: { data: [] } })),
                ]);

                const theatres = theatreRes.data.data || [];
                const shows    = showRes.data.data    || [];
                const bookings = bookingRes.data.data || [];

                /* ── stat cards ── */
                const totalRevenue  = bookings.reduce((s, b) => s + (b.totalAmount || 0), 0);
                const activeShows   = shows.filter(s => s.status === "ACTIVE").length;

                setStats({
                    theatres:  theatres.length,
                    shows:     shows.length,
                    activeShows,
                    bookings:  bookings.length,
                    revenue:   totalRevenue,
                });

                /* ── revenue by month (last 6) ── */
                const monthMap = {};
                const now = new Date();
                for (let i = 5; i >= 0; i--) {
                    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
                    const key = d.toLocaleString("en-IN", { month: "short", year: "2-digit" });
                    monthMap[key] = 0;
                }
                bookings.forEach(b => {
                    const d   = new Date(b.createdAt || b.bookingDate);
                    const key = d.toLocaleString("en-IN", { month: "short", year: "2-digit" });
                    if (key in monthMap) monthMap[key] += b.totalAmount || 0;
                });
                setRevenueData({ labels: Object.keys(monthMap), values: Object.values(monthMap) });

                /* ── bookings per month ── */
                const bMap = {};
                for (let i = 5; i >= 0; i--) {
                    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
                    const key = d.toLocaleString("en-IN", { month: "short", year: "2-digit" });
                    bMap[key] = 0;
                }
                bookings.forEach(b => {
                    const d   = new Date(b.createdAt || b.bookingDate);
                    const key = d.toLocaleString("en-IN", { month: "short", year: "2-digit" });
                    if (key in bMap) bMap[key]++;
                });
                setBookingData({ labels: Object.keys(bMap), values: Object.values(bMap) });

                /* ── seat type distribution from shows ── */
                const seatTypeMap = { NORMAL: 0, BALCONY: 0, PREMIUM: 0, RECLINER: 0 };
                bookings.forEach(b => {
                    const type = b.seatType || "NORMAL";
                    if (type in seatTypeMap) seatTypeMap[type] += b.seats?.length || 1;
                });
                const total = Object.values(seatTypeMap).reduce((a, b) => a + b, 0);
                if (total === 0) { seatTypeMap.NORMAL = 1; }
                setSeatDist(seatTypeMap);

                /* ── recent shows ── */
                setRecentShows(shows.slice(0, 6));

            } catch (err) {
                console.log(err);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    if (loading) return <div className="p-6"><Loader /></div>;

    /* ── chart configs ── */
    const revenueOptions = {
        ...baseChartOptions,
        chart:  { ...baseChartOptions.chart, type: "area", id: "revenue" },
        stroke: { curve: "smooth", width: 2 },
        fill:   { type: "gradient", gradient: { shadeIntensity: 1, opacityFrom: 0.35, opacityTo: 0.02, stops: [0, 100] } },
        colors: [CHART_COLORS.primary],
        xaxis:  { categories: revenueData.labels || [], labels: { style: { colors: "var(--color-text-muted)", fontSize: "11px" } }, axisBorder: { show: false }, axisTicks: { show: false } },
        yaxis:  { labels: { style: { colors: "var(--color-text-muted)", fontSize: "11px" }, formatter: v => formatCurrency(v) } },
        dataLabels: { enabled: false },
        tooltip: { ...baseChartOptions.tooltip, y: { formatter: v => `₹${v.toLocaleString("en-IN")}` } },
    };

    const bookingOptions = {
        ...baseChartOptions,
        chart:       { ...baseChartOptions.chart, type: "bar", id: "bookings" },
        plotOptions: { bar: { borderRadius: 6, columnWidth: "50%" } },
        colors:      [CHART_COLORS.green],
        xaxis:       { categories: bookingData.labels || [], labels: { style: { colors: "var(--color-text-muted)", fontSize: "11px" } }, axisBorder: { show: false }, axisTicks: { show: false } },
        yaxis:       { labels: { style: { colors: "var(--color-text-muted)", fontSize: "11px" } } },
        dataLabels:  { enabled: false },
    };

    const donutOptions = {
        ...baseChartOptions,
        chart:   { ...baseChartOptions.chart, type: "donut" },
        labels:  Object.keys(seatDist),
        colors:  [CHART_COLORS.blue, CHART_COLORS.yellow, CHART_COLORS.purple, CHART_COLORS.green],
        legend:  { position: "bottom", labels: { colors: "var(--color-text-muted)" }, fontSize: "12px" },
        plotOptions: { pie: { donut: { size: "65%", labels: { show: true, total: { show: true, label: "Total", color: "var(--color-text-muted)", formatter: (w) => w.globals.seriesTotals.reduce((a, b) => a + b, 0) } } } } },
        dataLabels: { enabled: false },
        stroke: { width: 0 },
    };

    const statusStyle = {
        ACTIVE:   "bg-green-500/20 text-green-400 border-green-500/30",
        INACTIVE: "bg-gray-500/20 text-gray-400 border-gray-500/30",
    };

    return (
        <div className="p-6 flex flex-col gap-6">
            <Title title="Theatre Dashboard" subtitle="Overview of your theatres, shows, and revenue." showBack={false} />

            {/* ── Stat Cards ── */}
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">

                <StatCard icon={MdSchedule}         label="Total Shows"   value={stats?.shows}       color="bg-purple-500/15 text-purple-400" />
                <StatCard icon={MdTrendingUp}        label="Active Shows"  value={stats?.activeShows} color="bg-green-500/15 text-green-400" />
                <StatCard icon={MdTheaters}          label="Total Theatres" value={stats?.theatres}    color="bg-yellow-500/15 text-yellow-400" />
                <StatCard icon={MdConfirmationNumber} label="Bookings"     value={stats?.bookings}    color="bg-pink-500/15 text-pink-400" />
                <StatCard icon={MdTv}               label="Revenue"       value={formatCurrency(stats?.revenue || 0)} color="bg-emerald-500/15 text-emerald-400" />
            </div>

            {/* ── Charts Row 1 ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

                {/* Revenue Area Chart */}
                <div className="lg:col-span-2 p-5 rounded-xl bg-[var(--color-card-bg)] border border-[var(--color-border)]">
                    <p className="text-sm font-semibold text-[var(--color-text)] mb-4">Revenue (Last 6 Months)</p>
                    <ReactApexChart
                        type="area"
                        height={220}
                        options={revenueOptions}
                        series={[{ name: "Revenue", data: revenueData.values || [] }]}
                    />
                </div>

                {/* Seat Type Donut */}
                <div className="p-5 rounded-xl bg-[var(--color-card-bg)] border border-[var(--color-border)]">
                    <p className="text-sm font-semibold text-[var(--color-text)] mb-4">Seat Type Distribution</p>
                    <ReactApexChart
                        type="donut"
                        height={220}
                        options={donutOptions}
                        series={Object.values(seatDist)}
                    />
                </div>
            </div>

            {/* ── Charts Row 2 + Recent Shows ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

                {/* Bookings Bar Chart */}
                <div className="p-5 rounded-xl bg-[var(--color-card-bg)] border border-[var(--color-border)]">
                    <p className="text-sm font-semibold text-[var(--color-text)] mb-4">Bookings (Last 6 Months)</p>
                    <ReactApexChart
                        type="bar"
                        height={220}
                        options={bookingOptions}
                        series={[{ name: "Bookings", data: bookingData.values || [] }]}
                    />
                </div>

                {/* Recent Shows Table */}
                <div className="lg:col-span-2 p-5 rounded-xl bg-[var(--color-card-bg)] border border-[var(--color-border)] flex flex-col gap-3">
                    <p className="text-sm font-semibold text-[var(--color-text)]">Recent Shows</p>
                    {recentShows.length === 0 ? (
                        <p className="text-sm text-[var(--color-text-muted)] text-center py-8">No shows yet</p>
                    ) : (
                        <div className="overflow-x-auto custom-scroll">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-[var(--color-border)]">
                                        {["Movie", "Theatre", "Screen", "Date", "Timing", "Status"].map(h => (
                                            <th key={h} className="pb-2.5 text-left text-xs font-semibold text-[var(--color-text-muted)] pr-4 whitespace-nowrap">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentShows.map((show, i) => (
                                        <tr key={show._id} className={`border-b border-[var(--color-border)] last:border-0 ${i % 2 !== 0 ? "bg-[var(--color-primary-bg)]/20" : ""}`}>
                                            <td className="py-3 pr-4 font-semibold text-[var(--color-text)] whitespace-nowrap">{show.movieId?.title || "—"}</td>
                                            <td className="py-3 pr-4 text-[var(--color-text-secondary)] whitespace-nowrap capitalize">{show.theatreId?.theatreName || "—"}</td>
                                            <td className="py-3 pr-4 text-[var(--color-text-secondary)] whitespace-nowrap">{show.screenId?.screenName || "—"}</td>
                                            <td className="py-3 pr-4 text-[var(--color-text-muted)] whitespace-nowrap">{formatDate(show.showDate)}</td>
                                            <td className="py-3 pr-4 text-[var(--color-text-muted)] whitespace-nowrap">
                                                {formatTime(show.startTime)} – {formatTime(show.endTime)}
                                            </td>
                                            <td className="py-3">
                                                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${statusStyle[show.status] ?? statusStyle.INACTIVE}`}>
                                                    {show.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TheatreDashboard;
