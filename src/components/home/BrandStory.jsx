import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import useHomepageSettings from "../../hooks/useHomeSettings";

export default function BrandStory() {
  const { brandStory } = useHomepageSettings() || {};

  if (!brandStory) return null;

  const paragraphs = [brandStory.paragraphOne, brandStory.paragraphTwo].filter(
    Boolean
  );

  return (
    <section
      aria-labelledby="brand-story-heading"
      className="mx-auto w-full max-w-[1920px] px-3 py-12 sm:px-6 sm:py-16 lg:px-[2.6%] lg:py-24"
    >
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        {/* Image with offset frame */}
        <div>
          <div className="relative mx-auto w-full max-w-[640px] lg:ml-[4%] lg:mr-auto">
            <div
              className="absolute -bottom-3 -left-3 h-full w-full rounded-2xl border-2 border-[#59320E]/40 sm:-bottom-4 sm:-left-4"
              aria-hidden="true"
            />
            {brandStory.image ? (
              <img
                src={brandStory.image}
                alt={brandStory.imageAlt || ""}
                loading="lazy"
                className="relative aspect-[4/5] w-full rounded-2xl bg-[#F2EFE6] object-cover sm:aspect-[5/4]"
              />
            ) : (
              <div className="relative aspect-[4/5] w-full rounded-2xl bg-[#F2EFE6] sm:aspect-[5/4]" />
            )}
          </div>
        </div>

        {/* Text */}
        <div className="text-[#59320E] lg:pr-[6%]">
          {brandStory.eyebrow && (
            <p className="mb-4 text-xs font-medium uppercase tracking-[0.3em] text-[#7A5A3C]">
              {brandStory.eyebrow}
            </p>
          )}

          <h2
            id="brand-story-heading"
            className="max-w-xl font-display text-4xl font-semibold leading-tight sm:text-5xl lg:text-6xl"
          >
            {brandStory.title}
          </h2>

          <div className="my-6 h-px w-16 bg-[#59320E]/40" aria-hidden="true" />

          <div className="max-w-xl space-y-4 text-base leading-7 text-[#59320E]/85 sm:text-lg sm:leading-8">
            {paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>

          <Link
            to="/our-story"
            className="group mt-8 inline-flex min-h-12 items-center gap-3 rounded-full bg-[#59320E] px-7 py-3 text-base font-medium text-[#F2EFE6] transition-colors hover:bg-[#7A5A3C] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#59320E]"
          >
            {brandStory.linkLabel || "Read more"}
            <ArrowRight
              size={18}
              aria-hidden="true"
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}