import { Link } from "react-router-dom";
import { MdLocalMovies } from "react-icons/md";

const Home = () => {
  return (
    <div className="min-h-[calc(100vh-64px)] bg-[var(--color-primary-bg)] flex flex-col items-center justify-center px-6 py-16 text-center">
      <MdLocalMovies className="text-6xl text-[var(--color-primary)] mb-6" />
      <h1 className="m-0 text-4xl md:text-5xl font-bold text-[var(--color-text)]">
        Welcome to <span className="text-[var(--color-primary)]">CineBook</span>
      </h1>
      <p className="mt-4 mb-8 max-w-md text-base md:text-lg text-[var(--color-text-secondary)]">
        Browse the latest movies and book your favourite seats in just a few clicks.
      </p>
      <Link
        to="/movies"
        className="px-8 py-3.5 rounded-lg bg-[var(--color-primary)] text-white text-base font-semibold no-underline transition-all duration-200 hover:brightness-110 shadow-lg"
      >
        Browse Movies
      </Link>
    </div>
  );
};

export default Home;
