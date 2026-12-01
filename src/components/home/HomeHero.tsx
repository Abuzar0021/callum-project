import { ButtonLink } from "@/components/ui/Button";
import { peopleHero } from "@/lib/demo-media";

export function HomeHero() {
  return (
    <section className="home-hero discovery-hero motion-fade-up" aria-labelledby="home-hero-title">
      <div className="home-hero-copy">
        <p className="type-meta home-hero-kicker">Adults only · 18+</p>
        <h1 id="home-hero-title" className="type-display home-hero-title">
          Discover videos. Watch your way.
        </h1>
        <p className="type-body home-hero-lede">
          Explore curated videos, discover new categories, and enjoy up to four views in one place.
        </p>
        <div className="home-hero-actions">
          <ButtonLink href="/search">Browse videos</ButtonLink>
          <ButtonLink href="/watch" variant="ghost">
            Try four-view
          </ButtonLink>
        </div>
        <p className="type-meta home-hero-footnote">Sample preview</p>
      </div>
      <div className="home-hero-media" aria-hidden>
        <picture>
          <source media="(max-width: 767px)" srcSet={peopleHero.mobile} type="image/webp" />
          <img
            className="home-hero-img"
            src={peopleHero.desktop}
            alt=""
            width={1600}
            height={650}
            decoding="async"
            fetchPriority="high"
          />
        </picture>
      </div>
    </section>
  );
}
