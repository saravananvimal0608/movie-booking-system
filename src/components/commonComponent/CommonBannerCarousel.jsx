import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "./CommonBannerCarousel.css";

/**
 * CommonBannerCarousel — BookMyShow-style centered banner slider.
 * Active banner sits in the middle (~80% width), neighbours peek in from
 * both sides, arrows hug the screen edges, dots sit inside the active banner.
 *
 * Props:
 *   banners        — [{ id, image, title, link }]
 *   autoplay       — enable auto sliding (default true)
 *   autoplayDelay  — ms between slides (default 3000)
 *   loop           — infinite looping (default true)
 *   showNavigation — prev/next arrows (default true)
 *   showPagination — clickable dots (default true)
 *   height         — banner height at desktop (default "370px")
 */
const CommonBannerCarousel = ({
    banners = [],
    autoplay = true,
    autoplayDelay = 3000,
    loop = true,
    showNavigation = true,
    showPagination = true,
    height = "370px",
}) => {
    const modules = useMemo(() => [
        ...(showNavigation ? [Navigation] : []),
        ...(showPagination ? [Pagination] : []),
        ...(autoplay ? [Autoplay] : []),
    ], [showNavigation, showPagination, autoplay]);

    if (!banners.length) return null;

    const multiSlide = banners.length > 1;

    // Swiper's loop with centered "auto" slides needs a few extra slides to
    // always have a neighbour peeking on both sides, so duplicate small sets.
    const canLoop = loop && multiSlide;
    const slides = canLoop && banners.length < 6
        ? [...banners, ...banners, ...(banners.length < 3 ? banners : [])]
        : banners;
    const realCount = banners.length;

    const renderBanner = (b) => {
        const img = (
            <img
                src={b.image}
                alt={b.title || "banner"}
                className="banner-img"
                loading="lazy"
                draggable={false}
            />
        );
        return b.link ? (
            <Link to={b.link} className="banner-card">{img}</Link>
        ) : (
            <div className="banner-card">{img}</div>
        );
    };

    return (
        <section className="common-banner-carousel" style={{ "--banner-h": height }}>
            <Swiper
                modules={modules}
                centeredSlides
                slidesPerView="auto"
                spaceBetween={10}
                loop={canLoop}
                speed={600}
                grabCursor
                autoplay={autoplay && multiSlide
                    ? { delay: autoplayDelay, disableOnInteraction: false, pauseOnMouseEnter: true }
                    : false}
                navigation={showNavigation && multiSlide}
                pagination={showPagination && multiSlide
                    ? {
                        clickable: true,
                        // Show one dot per real banner even when slides are duplicated
                        renderBullet: (index, className) =>
                            index < realCount ? `<span class="${className}"></span>` : "",
                    }
                    : false}
                onSlideChange={(swiper) => {
                    // Keep the active dot in sync when slides are duplicated
                    if (slides.length === realCount || !swiper.pagination?.bullets) return;
                    const active = swiper.realIndex % realCount;
                    swiper.pagination.bullets.forEach((el, i) =>
                        el.classList.toggle("swiper-pagination-bullet-active", i === active)
                    );
                }}
            >
                {slides.map((b, i) => (
                    <SwiperSlide key={`${b.id ?? b.image}-${i}`}>
                        {renderBanner(b)}
                    </SwiperSlide>
                ))}
            </Swiper>
        </section>
    );
};

export default CommonBannerCarousel;
