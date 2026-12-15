import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { MdSchedule } from "react-icons/md";
import { commonApi } from "../../common/instance";
import { getRole } from "../../common/getRole";
import Title from "./Title";
import Dropdown from "./Dropdown";
import DatePicker from "./DatePicker";
import TimePicker from "./TimePicker";

const inputClass = "w-full px-3.5 py-3 rounded-lg bg-[var(--color-primary-bg)] border border-[var(--color-border)] text-sm text-[var(--color-text)] placeholder-[var(--color-text-muted)] outline-none focus:border-[var(--color-primary)] transition-colors duration-200";
const labelClass = "block mb-1.5 text-sm font-medium text-[var(--color-text-secondary)]";

const defaultForm = {
    theatreId: "", screenId: "", movieId: "",
    showDate: "", showEndDate: "", startTime: "", endTime: ""
};

const calcEndTime = (start, durationMin) => {
    if (!start || !durationMin) return "";
    const [h, m] = start.split(":").map(Number);
    const total = (h * 60 + m + durationMin) % (24 * 60);
    return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
};

const AddShow = () => {
    const navigate = useNavigate();
    const [form, setForm] = useState(defaultForm);
    const [theatres, setTheatres] = useState([]);
    const [screens, setScreens] = useState([]);
    const [movies, setMovies] = useState([]);
    const [loadingScreens, setLoadingScreens] = useState(false);
    const [loading, setLoading] = useState(false);

    const [loadingMovies, setLoadingMovies] = useState(false);

    useEffect(() => {
        const fetchTheatres = async () => {
            try {
                const res = await commonApi({ endpoint: "theatre/getAllTheatre" });
                setTheatres(res.data.data || []);
            } catch (err) {
                console.log(err);
            }
        };
        fetchTheatres();
    }, []);

    const fetchScreens = async (theatreId) => {
        setLoadingScreens(true);
        setScreens([]);
        try {
            const res = await commonApi({ endpoint: `screen/getScreensByTheatreId/${theatreId}` });
            setScreens(res.data.data || []);
        } catch (err) {
            console.log(err);
        } finally {
            setLoadingScreens(false);
        }
    };

    const fetchMovies = async (theatreId) => {
        setLoadingMovies(true);
        setMovies([]);
        try {
            const res = await commonApi({ endpoint: "movie/all", params: { theatreId } });
            setMovies(res.data.data || []);
        } catch (err) {
            console.log(err);
        } finally {
            setLoadingMovies(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(p => ({ ...p, [name]: value }));
    };

    const handleDropdown = (name, value) => {
        if (name === "theatreId") {
            setForm(p => ({ ...p, theatreId: value, screenId: "", movieId: "" }));
            setScreens([]);
            setMovies([]);
            if (value) {
                fetchScreens(value);
                fetchMovies(value);
            }
            return;
        }
        if (name === "movieId") {
            const movie = movies.find(m => m._id === value);
            setForm(p => {
                const release = movie?.releaseDate ? movie.releaseDate.split("T")[0] : "";
                return {
                    ...p,
                    movieId: value,
                    // clear a show date that falls before the movie's release date
                    showDate: release && p.showDate && p.showDate < release ? "" : p.showDate,
                    endTime: p.startTime && movie?.duration ? calcEndTime(p.startTime, movie.duration) : p.endTime
                };
            });
            return;
        }
        setForm(p => ({ ...p, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const { theatreId, screenId, movieId, showDate, showEndDate, startTime, endTime, } = form;

        if (!theatreId || !screenId || !movieId || !showDate || !startTime || !endTime) {
            toast.error("All fields are required");
            return;
        }
        if (showEndDate && showEndDate < showDate) {
            toast.error("End date cannot be before the show date");
            return;
        }
        if (endTime === startTime) {
            toast.error("End time cannot be the same as start time");
            return;
        }
        const movie = movies.find(m => m._id === movieId);
        const release = movie?.releaseDate ? movie.releaseDate.split("T")[0] : "";
        if (release && showDate < release) {
            toast.error(`Show date cannot be before the movie's release date (${release})`);
            return;
        }
        setLoading(true);
        try {
            await commonApi({
                method: "POST",
                endpoint: "show/add",
                data: {
                    theatreId, screenId, movieId, showDate,
                    startTime, endTime,
                    ...(showEndDate && { endDate: showEndDate })
                }
            });
            toast.success("Show timing added successfully");
            navigate(getRole() === "SUPER_ADMIN" ? "/admin/viewShows" : "/theatre/viewShows");
        } catch (err) {
            toast.error(err?.response?.data?.message || "Failed to add show timing");
        } finally {
            setLoading(false);
        }
    };

    const today = new Date().toISOString().split("T")[0];
    const selectedMovie = movies.find(m => m._id === form.movieId);
    const movieRelease = selectedMovie?.releaseDate ? selectedMovie.releaseDate.split("T")[0] : "";
    const minShowDate = movieRelease > today ? movieRelease : today;

    return (
        <div>
            <Title title="Add Show Timing" subtitle="Schedule a movie show on a screen" />

            <form onSubmit={handleSubmit} className="max-w-3xl mx-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-card-bg)] p-6 md:p-8 flex flex-col gap-5">

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                        <label className={labelClass}>Theatre *</label>
                        <Dropdown
                            value={form.theatreId}
                            onChange={v => handleDropdown("theatreId", v)}
                            options={[{ label: "Select Theatre", value: "" }, ...theatres.map(t => ({ label: t.theatreName, value: t._id }))]}
                            placeholder="Select Theatre"
                        />
                    </div>
                    <div>
                        <label className={labelClass}>Screen *</label>
                        <Dropdown
                            value={form.screenId}
                            onChange={v => handleDropdown("screenId", v)}
                            options={[{ label: loadingScreens ? "Loading..." : form.theatreId ? "Select Screen" : "Select a theatre first", value: "" }, ...screens.map(s => ({ label: `${s.screenName}${s.screenType ? ` (${s.screenType})` : ""}`, value: s._id }))]}
                            placeholder="Select Screen"
                            disabled={!form.theatreId || loadingScreens}
                        />
                    </div>
                </div>

                <div>
                    <label className={labelClass}>Movie *</label>
                    <Dropdown
                        value={form.movieId}
                        onChange={v => handleDropdown("movieId", v)}
                        options={[{ label: loadingMovies ? "Loading..." : form.theatreId ? "Select Movie" : "Select a theatre first", value: "" }, ...movies.map(m => ({ label: m.title, value: m._id }))]}
                        placeholder="Select Movie"
                        disabled={!form.theatreId || loadingMovies}
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                        <label className={labelClass}>Start Date *</label>
                        <DatePicker
                            value={form.showDate}
                            onChange={v => setForm(p => ({
                                ...p,
                                showDate: v,
                                showEndDate: p.showEndDate && p.showEndDate < v ? "" : p.showEndDate
                            }))}
                            min={minShowDate}
                            placeholder="Select start date"
                        />
                        {movieRelease > today && (
                            <p className="m-0 mt-1.5 text-xs text-[var(--color-warning)]">Movie releases on {movieRelease}</p>
                        )}
                    </div>
                    <div>
                        <label className={labelClass}>End Date <span className="text-[var(--color-text-muted)] font-normal">(optional — repeats the show daily)</span></label>
                        <DatePicker
                            value={form.showEndDate}
                            onChange={v => setForm(p => ({ ...p, showEndDate: v }))}
                            min={form.showDate || minShowDate}
                            placeholder="Same as start date"
                        />
                        {form.showDate && form.showEndDate && (
                            <p className="m-0 mt-1.5 text-xs text-[var(--color-text-muted)]">
                                Show will be created for every date {form.showDate} → {form.showEndDate}
                            </p>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                        <label className={labelClass}>Start Time *</label>
                        <TimePicker
                            value={form.startTime}
                            onChange={v => {
                                const movie = movies.find(m => m._id === form.movieId);
                                setForm(p => ({ ...p, startTime: v, endTime: movie?.duration ? calcEndTime(v, movie.duration) : p.endTime }));
                            }}
                            placeholder="Start time"
                        />
                    </div>
                    <div>
                        <label className={labelClass}>End Time *</label>
                        <TimePicker
                            value={form.endTime}
                            onChange={v => setForm(p => ({ ...p, endTime: v }))}
                            placeholder="End time"
                        />
                        {form.startTime && form.endTime && form.endTime < form.startTime && (
                            <p className="m-0 mt-1.5 text-xs text-[var(--color-warning)]">Show ends after midnight (next day)</p>
                        )}
                    </div>
                </div>

                <button type="submit" disabled={loading}
                    className="mt-2 flex items-center justify-center gap-2 py-3 rounded-lg bg-[var(--color-primary)] text-white text-sm font-semibold border-0 cursor-pointer hover:opacity-90 transition-opacity disabled:opacity-50">
                    <MdSchedule /> {loading ? "Adding..." : "Add Show Timing"}
                </button>
            </form>
        </div>
    );
};

export default AddShow;
