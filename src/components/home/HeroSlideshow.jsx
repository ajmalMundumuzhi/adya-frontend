import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { getActiveBanners } from "../../services/banner.service";

function isExternalLink(url) {
  return /^https?:\/\//i.test(url || "");
}

function getInternalLink(url) {
  if (!url || !url.startsWith("/") || url.startsWith("//")) {
    return "/shop";
  }
  return url;
}

const WRAPPER = "mx-auto w-full max-w-[1920px] px-3 pt-3 sm:px-6 lg:px-[2.6%]";
const FRAME =
  "relative isolate h-[440px] w-full overflow-hidden bg-[#F2EFE6] sm:h-[420px] lg:h-[clamp(320px,26vw,520px)]";

const BUTTON =
  "mt-6 inline-flex min-h-12 items-center justify-center rounded-full bg-[#59320E] px-7 py-3 text-base font-medium text-[#F2EFE6] transition-colors hover:bg-[#7A5A3C] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#59320E] sm:mt-8";

export default function HeroSlideshow() {
  const [banners, setBanners] = useState([]);
  const [active, setActive] = useState(0);
  const [loading, setLoading] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [hovered, setHovered] = useState(false);

  const timerRef = useRef(null);
  const touchStart = useRef(null);

  useEffect(() => {
    let mounted = true;

    async function loadBanners() {
      try {
        const data = await getActiveBanners();
        if (mounted) {
          setBanners(data);
          setActive(0);
        }
      } catch (error) {
        console.error("Unable to load homepage banners:", error);
        if (mounted) setBanners([]);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadBanners();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (hovered || reducedMotion || banners.length < 2) return undefined;

    timerRef.current = window.setInterval(() => {
      setActive((current) => (current + 1) % banners.length);
    }, 5000);

    return () => window.clearInterval(timerRef.current);
  }, [hovered, reducedMotion, banners.length]);

  function move(direction) {
    if (banners.length < 2) return;
    setActive((current) => (current + direction + banners.length) % banners.length);
  }

  if (loading) {
    return (
      <section aria-label="Featured collections" className={WRAPPER}>
        <div className={`${FRAME} animate-pulse`} />
      </section>
    );
  }

  if (!banners.length) return null;

  const slide = banners[active];
  if (!slide) return null;

  const external = isExternalLink(slide.ctaLink);
  const internalLink = getInternalLink(slide.ctaLink);

  return (
    <section
      aria-label="Featured collections"
      aria-roledescription="carousel"
      className={WRAPPER}
    >
      <div
        className={FRAME}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onTouchStart={(event) => {
          touchStart.current = event.touches[0].clientX;
        }}
        onTouchEnd={(event) => {
          if (touchStart.current === null) return;
          const delta = event.changedTouches[0].clientX - touchStart.current;
          if (Math.abs(delta) > 55) move(delta < 0 ? 1 : -1);
          touchStart.current = null;
        }}
      >
        {/* Slides (images crossfade) */}
        {banners.map((item, index) => (
          <div
            key={item._id}
            aria-hidden={index !== active}
            className={`absolute inset-0 ${
              index === active ? "opacity-100" : "pointer-events-none opacity-0"
            } ${reducedMotion ? "transition-none" : "transition-opacity duration-700"}`}
          >
            <picture className="absolute inset-0 block w-full h-full">
              {item.mobileImageUrl && (
                <source media="(max-width: 639px)" srcSet={item.mobileImageUrl} />
              )}
              <img
                src={item.imageUrl}
                alt={item.altText || item.title}
                fetchPriority={index === 0 ? "high" : "auto"}
                loading={index === 0 ? "eager" : "lazy"}
                className="absolute inset-0 block object-cover w-full h-full"
                style={{ objectPosition: item.imagePosition || "center" }}
              />
            </picture>
          </div>
        ))}

        {/* Soft cream scrim, mobile only, so text stays readable over the photo */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#F2EFE6]/85 via-[#F2EFE6]/40 to-transparent sm:hidden" />

        {/* Text content from the API */}
        <div className="absolute inset-0 z-10 flex items-start px-6 pt-8 sm:items-center sm:px-10 sm:pt-0 lg:pl-[25%] lg:pr-[28%]">
          <div
            key={slide._id}
            className={`max-w-[640px] text-[#59320E] ${
              reducedMotion ? "" : "animate-fade-in"
            }`}
          >
            <h1 className="font-sans text-[30px] font-semibold uppercase leading-[1.1] tracking-tight sm:text-4xl lg:text-[clamp(30px,2.5vw,50px)]">
              {slide.title}
            </h1>

            {slide.description && (
              <p className="mt-3 max-w-[560px] text-base leading-7 text-[#59320E]/85 sm:mt-4 lg:text-[clamp(15px,1.15vw,20px)] lg:leading-[1.5]">
                {slide.description}
              </p>
            )}

            {slide.ctaText &&
              (external ? (
                <a
                  href={slide.ctaLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={BUTTON}
                >
                  {slide.ctaText}
                </a>
              ) : (
                <Link to={internalLink} className={BUTTON}>
                  {slide.ctaText}
                </Link>
              ))}
          </div>
        </div>

        {/* Dots, bottom center */}
        {banners.length > 1 && (
          <div
            className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5"
            role="group"
            aria-label="Choose featured slide"
          >
            {banners.map((item, index) => (
              <button
                key={item._id}
                type="button"
                onClick={() => setActive(index)}
                aria-label={`Show slide ${index + 1}: ${item.title}`}
                aria-current={active === index ? "true" : undefined}
                className={`h-2 rounded-full ${reducedMotion ? "" : "transition-all"} ${
                  active === index
                    ? "w-12 bg-[#59320E]"
                    : "w-2 bg-[#59320E]/30 hover:bg-[#59320E]/60"
                }`}
              />
            ))}
          </div>
        )}

        <p className="sr-only" aria-live="polite">
          Slide {active + 1} of {banners.length}: {slide.title}
        </p>
      </div>
    </section>
  );
}