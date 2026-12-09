import { useEffect, useState } from "react";
import ReactApexChart from "react-apexcharts";
import { MdPeople, MdTheaters, MdLocalMovies, MdSchedule, MdStorefront, MdTrendingUp } from "react-icons/md";
import { commonApi } from "../../common/instance";
import Title from "../commonComponent/Title";
import Loader from "../commonComponent/Loader";

const formatCurrency = (n) =>
    n >= 100000 ? `₹${(n / 100000).toFixed(1)}L` :
        n >= 1000 ? `₹${(n / 1000).toFixed(1)}K` : `₹${n}`;

const baseChart = {
    chart: { toolbar: { show: false }, background: "transparent", fontFamily: "inherit" },
    tooltip: { theme: "dark" },
    grid: { borderColor: "rgba(255,255,255,0.06)", strokeDashArray: 4 },
    theme: { mode: "dark" },
};

const StatCard = ({ icon: Icon, label, value, color }) => (
    <div className="flex items-center gap-4 p-5 rounded-xl bg-[var(--color-card-bg)] border border-[var(--color-border)]">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
            <Icon className="text-2xl" />
        </div>
        <div>
            <p className="text-xs text-[var(--color-text-muted)] mb-0.5">{label}</p>
            <p className="text-2xl font-bold text-[var(--color-text)] leading-none">{value ?? "—"}</p>
        </div>
    </div>
);

const AdminDashboard = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const [userRes, theatreRes, movieRes, showRes] = await Promise.all([
                    commonApi({ endpoint: "user/" }),
                    commonApi({ endpoint: "theatre/getAllTheatre" }),
                    commonApi({ endpoint: "movie/all" }),
                    commonApi({ endpoint: "show/all" }),
                ]);
                const users = userRes.data.data.filter((d) => d.role !== "SUPER_ADMIN") || [];
                const theatres = theatreRes.data.data || [];
                const movies = movieRes.data.data || [];
                const shows = showRes.data.data || [];

                // role breakdown
                const roleCount = users.reduce((acc, u) => {
                    acc[u.role] = (acc[u.role] || 0) + 1; return acc;
                }, {});

                // theatre status breakdown
                const tStatus = theatres.reduce((acc, t) => {
                    acc[t.status] = (acc[t.status] || 0) + 1; return acc;
                }, {});

                // movies by status
                const mStatus = movies.reduce((acc, m) => {
                    acc[m.status] = (acc[m.status] || 0) + 1; return acc;
                }, {});

                // registrations last 6 months
                const now = new Date();
                const monthMap = {};
                for (let i = 5; i >= 0; i--) {
                    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
                    monthMap[d.toLocaleString("en-IN", { month: "short", year: "2-digit" })] = 0;
                }
                users.forEach(u => {
                    const d = new Date(u.createdAt);
                    const key = d.toLocaleString("en-IN", { month: "short", year: "2-digit" });
                    if (key in monthMap) monthMap[key]++;
                });

                setData({ users, theatres, movies, shows, roleCount, tStatus, mStatus, monthMap });
            } catch (err) {
                console.log(err);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    if (loading) return <div className="p-6"><Loader /></div>;

    const { users, theatres, movies, shows, roleCount, tStatus, mStatus, monthMap } = data;

    const userRoleOptions = {
        ...baseChart,
        chart: { ...baseChart.chart, type: "donut" },
        labels: Object.keys(roleCount),
        colors: ["#3b82f6", "#a855f7", "#22c55e"],
        legend: { position: "bottom", labels: { colors: "var(--color-text-muted)" } },
        plotOptions: { pie: { donut: { size: "65%" } } },
        dataLabels: { enabled: false },
        stroke: { width: 0 },
    };

    const theatreStatusOptions = {
        ...baseChart,
        chart: { ...baseChart.chart, type: "bar" },
        plotOptions: { bar: { borderRadius: 6, columnWidth: "45%", distributed: true } },
        colors: ["#22c55e", "#eab308", "#ef4444"],
        xaxis: { categories: Object.keys(tStatus), labels: { style: { colors: "var(--color-text-muted)", fontSize: "11px" } }, axisBorder: { show: false }, axisTicks: { show: false } },
        yaxis: { labels: { style: { colors: "var(--color-text-muted)", fontSize: "11px" } } },
        dataLabels: { enabled: false },
        legend: { show: false },
    };

    const regOptions = {
        ...baseChart,
        chart: { ...baseChart.chart, type: "area" },
        stroke: { curve: "smooth", width: 2 },
        fill: { type: "gradient", gradient: { opacityFrom: 0.35, opacityTo: 0.02 } },
        colors: ["var(--color-primary)"],
        xaxis: { categories: Object.keys(monthMap), labels: { style: { colors: "var(--color-text-muted)", fontSize: "11px" } }, axisBorder: { show: false }, axisTicks: { show: false } },
        yaxis: { labels: { style: { colors: "var(--color-text-muted)", fontSize: "11px" } } },
        dataLabels: { enabled: false },
    };

    const movieStatusOptions = {
        ...baseChart,
        chart: { ...baseChart.chart, type: "bar" },
        plotOptions: { bar: { borderRadius: 6, horizontal: true, barHeight: "50%", distributed: true } },
        colors: ["#3b82f6", "#22c55e", "#6b7280"],
        xaxis: { labels: { style: { colors: "var(--color-text-muted)", fontSize: "11px" } }, axisBorder: { show: false } },
        yaxis: { categories: Object.keys(mStatus), labels: { style: { colors: "var(--color-text-muted)", fontSize: "11px" } } },
        dataLabels: { enabled: false },
        legend: { show: false },
    };

    return (
        <div className="flex flex-col gap-6">
            <Title title="Admin Dashboard" subtitle="Platform-wide overview of users, theatres, movies and shows." showBack={false} />

            {/* Stat Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
                <StatCard icon={MdPeople} label="Total Users" value={users.length} color="bg-blue-500/15 text-blue-400" />
                <StatCard icon={MdStorefront} label="Theatre Owners" value={roleCount["TheatreOwner"] || 0} color="bg-purple-500/15 text-purple-400" />
                <StatCard icon={MdTheaters} label="Theatres" value={theatres.length} color="bg-yellow-500/15 text-yellow-400" />
                <StatCard icon={MdLocalMovies} label="Movies" value={movies.length} color="bg-pink-500/15 text-pink-400" />
                <StatCard icon={MdSchedule} label="Shows" value={shows.length} color="bg-emerald-500/15 text-emerald-400" />
                <StatCard icon={MdTrendingUp} label="Active Shows" value={shows.filter(s => s.status === "ACTIVE").length} color="bg-green-500/15 text-green-400" />
            </div>

            {/* Charts Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2 p-5 rounded-xl bg-[var(--color-card-bg)] border border-[var(--color-border)]">
                    <p className="text-sm font-semibold text-[var(--color-text)] mb-4">User Registrations (Last 6 Months)</p>
                    <ReactApexChart type="area" height={220} options={regOptions} series={[{ name: "Users", data: Object.values(monthMap) }]} />
                </div>
                <div className="p-5 rounded-xl bg-[var(--color-card-bg)] border border-[var(--color-border)]">
                    <p className="text-sm font-semibold text-[var(--color-text)] mb-4">Users by Role</p>
                    <ReactApexChart type="donut" height={220} options={userRoleOptions} series={Object.values(roleCount)} />
                </div>
            </div>

            {/* Charts Row 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="p-5 rounded-xl bg-[var(--color-card-bg)] border border-[var(--color-border)]">
                    <p className="text-sm font-semibold text-[var(--color-text)] mb-4">Theatres by Status</p>
                    <ReactApexChart type="bar" height={220} options={theatreStatusOptions} series={[{ name: "Theatres", data: Object.values(tStatus) }]} />
                </div>
                <div className="p-5 rounded-xl bg-[var(--color-card-bg)] border border-[var(--color-border)]">
                    <p className="text-sm font-semibold text-[var(--color-text)] mb-4">Movies by Status</p>
                    <ReactApexChart type="bar" height={220} options={movieStatusOptions} series={[{ name: "Movies", data: Object.values(mStatus) }]} />
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
