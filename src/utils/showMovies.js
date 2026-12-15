// Extract unique movies (with theatre names) from a list of shows.
// Used across user-facing pages so only movies that have shows are displayed.
export const extractMoviesFromShows = (shows = []) => {
    const map = {};
    shows.forEach(show => {
        const m = show.movieId;
        if (!m?._id) return;
        if (!map[m._id]) map[m._id] = { ...m, theatreNames: [] };
        const name = show.theatreId?.theatreName;
        if (name && !map[m._id].theatreNames.includes(name)) {
            map[m._id].theatreNames.push(name);
        }
    });
    // Deduplicate by title (case-insensitive) — keep first occurrence
    const seen = new Set();
    return Object.values(map).filter(m => {
        const key = m.title?.toLowerCase().trim();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
};
