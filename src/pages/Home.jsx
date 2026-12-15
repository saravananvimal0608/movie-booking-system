import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { commonApi } from "../common/instance";
import { extractMoviesFromShows } from "../utils/showMovies";
import CommonBannerCarousel from "../components/commonComponent/CommonBannerCarousel";
import MovieSlider from "../components/commonComponent/MovieSlider";
import UpcomingSlider from "../components/commonComponent/UpcomingSlider";
import TodayShows from "../components/commonComponent/TodayShows";
import TheatreShowcase from "../components/commonComponent/TheatreShowcase";
import GenreExplore from "../components/commonComponent/GenreExplore";
import cinebookBanner from "../assets/images/cinebook-banner.svg"

const Home = () => {
  const navigate = useNavigate();
  const [banners, setBanners] = useState([]);
  const [nowShowing, setNowShowing] = useState([]);
  const [upcoming, setUpcoming] = useState([]);

  // fetch banner
  useEffect(() => {
    commonApi({ endpoint: "banner/all" })
      .then(res => {
        const data = res.data.data || [];
        const imgs = data.flatMap(b =>
          (b.images || []).map((image, i) => ({ id: `${b._id}-${i}`, image, title: "Banner", link: b.link || undefined }))
        );
        if (imgs.length) { setBanners(imgs); return; }
        return commonApi({ endpoint: "movie/all" }).then(res => {
          setBanners(
            (res.data.data || [])
              .filter(m => m.banner)
              .map(m => ({ id: m._id, image: m.banner, title: m.title, link: "/movies" }))
          );
        });
      })
      .catch(() => { });
  }, []);

  // fetch active shows → show only movies that have showtimes
  useEffect(() => {
    commonApi({ endpoint: "show/allUsersShows" })
      .then(res => {
        const movies = extractMoviesFromShows(res.data.data || []).filter(m => m.status !== "INACTIVE");

        setNowShowing(movies.filter(m => m.status === "RELEASED"));
        setUpcoming(movies.filter(m => m.status === "UPCOMING"));

        setBanners(prev => {
          if (prev.length) return prev;
          return movies
            .filter(m => m.banner)
            .map(m => ({ id: m._id, image: m.banner, title: m.title, link: "/movies" }));
        });
      })
      .catch(() => { });
  }, []);

  const handleMovieClick = (movie) => {
    navigate(`/films/${movie._id}`);
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[var(--user-bg-primary)]">

      {/* Banner carousel */}
      <div className="max-w-10xl mx-auto px-2 sm:px-4 pt-6">
        <CommonBannerCarousel
          banners={banners}
          autoplay
          autoplayDelay={3000}
          loop
          showNavigation
          showPagination
          height="370px"
        />
      </div>

      {/* Movie sliders + banner — centered container */}
      <div className="max-w-7xl mx-auto px-8 sm:px-10 py-10 flex flex-col gap-10">
        <MovieSlider
          title="Trending Now"
          seeAllLink="/movies?type=RELEASED"
          movies={nowShowing}
          onMovieClick={handleMovieClick}
        />
        {/* Browse by Genre */}
        <GenreExplore />


        {/* Upcoming movies */}
        <UpcomingSlider
          title="Upcoming Movies"
          seeAllLink="/movies?type=UPCOMING"
          movies={upcoming}
          onMovieClick={handleMovieClick}
        />



        {/* Book Now — today's shows */}
        <TodayShows onBookClick={(show) => navigate(`/booking`, { state: { movieName: show.movieId?.title } })} />

        <div className="w-full">
          <img src={cinebookBanner} className="w-full h-auto rounded-xl object-cover" />
        </div>
        {/* Theatres Near You */}
        {/* <TheatreShowcase /> */}
      </div>
    </div>
  );
};

export default Home;
