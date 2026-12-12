import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import { MdChevronLeft, MdChevronRight, MdMovieFilter, MdLocationOn } from "react-icons/md";
import { useRef } from "react";
import { Link } from "react-router-dom";
import SliderEmptyState from "./SliderEmptyState";

const MovieSlider = ({ title, seeAllLink, movies = [], onMovieClick }) => {
    const prevRef = useRef(null);
    const nextRef = useRef(null);

    if (!movies.length) return <SliderEmptyState title={title} variant="portrait" />;

    return (
        <div className="w-full">
            {/* Header row — title left, See All right */}
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-[var(--user-text-secondary)] m-0">{title}</h2>
                {seeAllLink && (
                    <Link to={seeAllLink} className="text-sm font-semibold text-[#F84464] no-underline hover:underline">
                        See All ›
                    </Link>
                )}
            </div>

            {/* Slider wrapper — relative so the left arrow can float */}
            <div className="relative">

                {/* Floating left arrow — vertically centered on poster */}
                <button ref={prevRef}
                    className="absolute left-0 top-[40%] -translate-y-1/2 -translate-x-1/2 z-10
                               w-10 h-10 rounded-full bg-white shadow-lg border border-gray-200
                               text-[var(--user-text-secondary)] flex items-center justify-center
                               cursor-pointer hover:bg-[#F84464] hover:text-white hover:border-[#F84464]
                               transition-colors">
                    <MdChevronLeft className="text-xl" />
                </button>

                {/* Floating right arrow */}
                <button ref={nextRef}
                    className="absolute right-0 top-[40%] -translate-y-1/2 translate-x-1/2 z-10
                               w-10 h-10 rounded-full bg-white shadow-lg border border-gray-200
                               text-[var(--user-text-secondary)] flex items-center justify-center
                               cursor-pointer hover:bg-[#F84464] hover:text-white hover:border-[#F84464]
                               transition-colors">
                    <MdChevronRight className="text-xl" />
                </button>

                <Swiper
                    modules={[Navigation]}
                    navigation={{ prevEl: prevRef.current, nextEl: nextRef.current }}
                    onBeforeInit={(swiper) => {
                        swiper.params.navigation.prevEl = prevRef.current;
                        swiper.params.navigation.nextEl = nextRef.current;
                    }}
                    slidesPerView={2}
                    spaceBetween={12}
                    breakpoints={{
                        480:  { slidesPerView: 2.5, spaceBetween: 14 },
                        640:  { slidesPerView: 3,   spaceBetween: 16 },
                        900:  { slidesPerView: 4,   spaceBetween: 16 },
                        1200: { slidesPerView: 5,   spaceBetween: 16 },
                    }}
                >
                    {movies.map(movie => (
                        <SwiperSlide key={movie._id}>
                            <div
                                onClick={() => onMovieClick?.(movie)}
                                className="group cursor-pointer flex flex-col gap-2"
                            >
                                {/* Poster card */}
                                <div className="relative rounded-xl overflow-hidden aspect-[2/3] bg-[var(--user-bg)]">
                                    {movie.poster
                                        ? <img src={movie.poster} alt={movie.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                                        : <div className="w-full h-full flex items-center justify-center">
                                            <MdMovieFilter className="text-5xl text-[var(--user-text-secondary)]/30" />
                                          </div>
                                    }

                                    {/* Dark bottom bar — theatre name */}
                                    {/* <div className="absolute bottom-0 left-0 right-0 bg-black/75 px-3 py-2 flex items-center gap-1.5">
                                        <MdLocationOn className="text-[#F84464] text-sm shrink-0" />
                                        <span className="text-white text-[11px] font-medium truncate">
                                            {movie.theatreNames?.length > 0
                                                ? movie.theatreNames.slice(0, 2).join(", ") + (movie.theatreNames.length > 2 ? ` +${movie.theatreNames.length - 2}` : "")
                                                : "Coming Soon"
                                            }
                                        </span>
                                    </div> */}
                                </div>

                                {/* Title + genre below card */}
                                <div>
                                    <p className="text-sm font-bold text-[var(--user-text-secondary)] m-0 truncate group-hover:text-[#F84464] transition-colors">
                                        {movie.title}
                                    </p>
                                    <p className="text-xs text-[var(--user-text-secondary)]/60 m-0 truncate mt-0.5">
                                        {movie.genre?.join(" / ")}
                                    </p>
                                </div>
                            </div>
                        </SwiperSlide>
                    ))}
                </Swiper>
            </div>
        </div>
    );
};

export default MovieSlider;
