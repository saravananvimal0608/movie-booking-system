import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { commonApi } from "../../common/instance";
import { extractMoviesFromShows } from "../../utils/showMovies";
import {
    MdLocalFireDepartment, MdEmojiEmotions, MdTheaters, MdNightlight,
    MdFavorite, MdPsychology, MdRocketLaunch, MdBrush,
    MdVideoLibrary, MdAutoAwesome, MdSearch, MdExplore
} from "react-icons/md";

const GENRE_ICON = {
    Action:      { icon: MdLocalFireDepartment, color: "text-orange-500" },
    Comedy:      { icon: MdEmojiEmotions,       color: "text-yellow-500" },
    Drama:       { icon: MdTheaters,            color: "text-purple-500" },
    Horror:      { icon: MdNightlight,          color: "text-gray-600"   },
    Romance:     { icon: MdFavorite,            color: "text-pink-500"   },
    Thriller:    { icon: MdPsychology,          color: "text-red-500"    },
    "Sci-Fi":    { icon: MdRocketLaunch,        color: "text-blue-500"   },
    Animation:   { icon: MdBrush,              color: "text-green-500"  },
    Documentary: { icon: MdVideoLibrary,        color: "text-teal-500"   },
    Fantasy:     { icon: MdAutoAwesome,         color: "text-indigo-500" },
    Mystery:     { icon: MdSearch,             color: "text-amber-600"  },
    Adventure:   { icon: MdExplore,            color: "text-cyan-500"   },
};

const GenreExplore = () => {
    const navigate = useNavigate();
    const [genres,  setGenres]  = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        commonApi({ endpoint: "show/allUsersShows" })
            .then(res => {
                const movies = extractMoviesFromShows(res.data.data || []).filter(m => m.status !== "INACTIVE");
                // count movies per genre
                const map = {};
                movies.forEach(m => {
                    m.genre?.forEach(g => { map[g] = (map[g] || 0) + 1; });
                });
                setGenres(Object.entries(map).sort((a, b) => b[1] - a[1]));
            })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    if (loading) return (
        <div className="w-full">
            <div className="h-6 w-44 bg-[var(--user-text-secondary)]/10 rounded-lg animate-pulse mb-4" />
            <div className="flex flex-wrap gap-3">
                {[1,2,3,4,5,6].map(i => <div key={i} className="h-10 w-28 rounded-full bg-[var(--user-text-secondary)]/10 animate-pulse" />)}
            </div>
        </div>
    );

    if (!genres.length) return null;

    return (
        <div className="w-full">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-[var(--user-text-secondary)] m-0">Browse by Genre</h2>
            </div>

            <div className="flex flex-wrap gap-3">
                {genres.map(([genre, count]) => (
                    <button
                        key={genre}
                        onClick={() => navigate(`/movies?genre=${genre}`)}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-[var(--user-text-secondary)]/15
                                   text-sm font-semibold text-[var(--user-text-secondary)] shadow-sm
                                   hover:bg-[#F84464] hover:text-white hover:border-[#F84464] hover:shadow-md
                                   transition-all cursor-pointer group"
                    >
                        {(() => { const g = GENRE_ICON[genre]; return g ? <g.icon className={`text-lg ${g.color} group-hover:text-white transition-colors`} /> : <MdVideoLibrary className="text-lg text-[var(--user-text-secondary)] group-hover:text-white" />; })()}
                        <span>{genre}</span>
                        <span className="text-[10px] font-normal opacity-60 group-hover:opacity-80">({count})</span>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default GenreExplore;
