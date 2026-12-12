import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { MdChevronLeft, MdChevronRight, MdMovieFilter, MdCalendarToday } from "react-icons/md";
import { useRef } from "react";
import SliderEmptyState from "./SliderEmptyState";
import { Link } from "react-router-dom";

const UpcomingSlider = ({ title, seeAllLink, movies = [], onMovieClick }) => {
    const prevRef = useRef(null);
    const nextRef = useRef(null);

    if (!movies.length) return <SliderEmptyState title={title} variant="landscape" message="No upcoming movies scheduled yet." />;

    const formatDate = (d) =>
        d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "";

    return (
        <div className="w-full">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-[var(--user-text-secondary)] m-0">{title}</h2>
                <div className="flex items-center gap-3">
                    {seeAllLink && (
                        <Link to={seeAllLink} className="text-sm font-semibold text-[#F84464] no-underline hover:underline">
                            See All ›
                        </Link>
                    )}
                    <button ref={prevRef}
                        className="w-8 h-8 rounded-full bg-white shadow border border-gray-200 text-[var(--user-text-secondary)]
                                   flex items-center justify-center cursor-pointer
                                   hover:bg-[#F84464] hover:text-white hover:border-[#F84464] transition-colors">
                        <MdChevronLeft className="text-lg" />
                    </button>
                    <button ref={nextRef}
                        className="w-8 h-8 rounded-full bg-white shadow border border-gray-200 text-[var(--user-text-secondary)]
                                   flex items-center justify-center cursor-pointer
                                   hover:bg-[#F84464] hover:text-white hover:border-[#F84464] transition-colors">
                        <MdChevronRight className="text-lg" />
                    </button>
                </div>
            </div>

            <Swiper
                modules={[Navigation, Pagination]}
                navigation={{ prevEl: prevRef.current, nextEl: nextRef.current }}
                onBeforeInit={(swiper) => {
                    swiper.params.navigation.prevEl = prevRef.current;
                    swiper.params.navigation.nextEl = nextRef.current;
                }}
                pagination={{ clickable: true, el: ".upcoming-pagination" }}
                slidesPerView={1}
                spaceBetween={16}
                breakpoints={{
                    480: { slidesPerView: 1.5, spaceBetween: 16 },
                    640: { slidesPerView: 2, spaceBetween: 16 },
                    900: { slidesPerView: 2.5, spaceBetween: 20 },
                    1200: { slidesPerView: 3, spaceBetween: 20 },
                }}
            >
                {movies.map(movie => (
                    <SwiperSlide key={movie._id}>
                        <div
                            onClick={() => onMovieClick?.(movie)}
                            className="group cursor-pointer rounded-2xl overflow-hidden relative h-52 bg-[var(--user-bg)] shadow-sm hover:shadow-md transition-shadow"
                        >
                            {/* Background poster */}
                            {movie.banner
                                ? <img src={movie.banner} alt={movie.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                : <div className="absolute inset-0 flex items-center justify-center bg-[var(--user-bg)]">
                                    <MdMovieFilter className="text-6xl text-[var(--user-text-secondary)]/20" />
                                </div>
                            }

                            {/* Gradient overlay */}
                            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />

                            {/* Content on left */}
                            <div className="absolute inset-0 flex flex-col justify-between p-4">
                                {/* Top — release date badge */}
                                <div className="flex items-center gap-1.5 w-fit bg-[#F84464] text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                                    <MdCalendarToday className="text-xs" />
                                    {formatDate(movie.releaseDate) || "Coming Soon"}
                                </div>

                                {/* Bottom — title + genre */}
                                <div>
                                    <p className="text-white font-bold text-base m-0 line-clamp-1 group-hover:text-[#F84464] transition-colors">
                                        {movie.title}
                                    </p>
                                    <p className="text-white/60 text-xs m-0 mt-0.5 line-clamp-1">
                                        {movie.genre?.join(" / ")}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </SwiperSlide>
                ))}
            </Swiper>

            {/* Pagination dots */}
            <div className="upcoming-pagination flex justify-center gap-1 mt-4" />
        </div>
    );
};

export default UpcomingSlider;
