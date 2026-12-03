import { useState } from "react";
import { commonApi } from "../../common/instance";
import Title from "./Title";
import TheatreGrid from "./TheatreGrid";
import { MdAdd, MdClose } from "react-icons/md";
import toast from "react-hot-toast";

const defaultForm = { screenName: "", totalSeats: "" };

const AddScreen = () => {
    const [selectedTheatre, setSelectedTheatre] = useState(null);
    const [form, setForm] = useState(defaultForm);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const openModal = (t) => { setSelectedTheatre(t); setForm(defaultForm); setError(""); };
    const handleChange = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

    const handleSubmit = async () => {
        const { screenName, totalSeats } = form;
        if (!screenName || !totalSeats) { setError("All fields are required."); return; }
        setLoading(true);
        setError("");
        try {
            await commonApi({
                method: "POST",
                endpoint: "screen/addscreen",
                data: { theatreId: selectedTheatre._id, screenName, totalSeats: Number(totalSeats), }
            });
            setSelectedTheatre(null);
            toast.success("Screen added successfully");
        } catch (err) {
            setError(err?.response?.data?.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6">
            <Title title="Add Screen" subtitle="Select a theatre to add a screen" />

            <TheatreGrid
                actions={(t) => (
                    <button
                        onClick={() => openModal(t)}
                        className="mt-1 flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-semibold bg-[var(--color-primary)] text-white hover:opacity-90 transition-opacity cursor-pointer border-0"
                    >
                        <MdAdd /> Add Screen
                    </button>
                )}
            />

            {selectedTheatre && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
                    <div className="w-full max-w-md bg-[var(--color-card-bg)] border border-[var(--color-border)] rounded-2xl p-6 flex flex-col gap-4 shadow-2xl">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-bold text-[var(--color-text)] m-0">Add Screen</h2>
                                <p className="text-xs text-[var(--color-text-secondary)] m-0 capitalize">{selectedTheatre.theatreName}</p>
                            </div>
                            <button onClick={() => setSelectedTheatre(null)} className="text-[var(--color-text-muted)] hover:text-[var(--color-text)] cursor-pointer bg-transparent border-0 text-xl"><MdClose /></button>
                        </div>
                        <div className="flex flex-col gap-3">
                            <input name="screenName" value={form.screenName} onChange={handleChange} placeholder="Screen Name (e.g. Screen 1)" className="w-full px-3 py-2 rounded-lg bg-[var(--color-secondary-bg)] border border-[var(--color-border)] text-[var(--color-text)] text-sm outline-none focus:border-[var(--color-primary)]" />
                            <input name="totalSeats" type="number" value={form.totalSeats} onChange={handleChange} placeholder="Total Seats" className="w-full px-3 py-2 rounded-lg bg-[var(--color-secondary-bg)] border border-[var(--color-border)] text-[var(--color-text)] text-sm outline-none focus:border-[var(--color-primary)]" />

                            {error && <p className="text-xs text-red-400 m-0">{error}</p>}
                        </div>
                        <div className="flex gap-3">
                            <button onClick={() => setSelectedTheatre(null)} className="flex-1 py-2 rounded-lg text-sm border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-secondary-bg)] transition-colors cursor-pointer bg-transparent">Cancel</button>
                            <button onClick={handleSubmit} disabled={loading} className="flex-1 py-2 rounded-lg text-sm font-semibold bg-[var(--color-primary)] text-white hover:opacity-90 transition-opacity cursor-pointer border-0 disabled:opacity-50">{loading ? "Adding..." : "Add Screen"}</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AddScreen;
