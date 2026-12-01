import { ButtonLink } from "@/components/ui/Button";
import { peopleHero } from "@/lib/demo-media";

export function HomeHero() {
  return (
    <section className="home-hero discovery-hero motion-fade-up" aria-labelledby="home-hero-title">
      <div className="home-hero-copy">
        <p className="type-meta home-hero-kicker">Adults only · labeled demo preview</p>
        <h1 id="home-hero-title" className="type-display home-hero-title">
          Discover videos. Watch your way.
        </h1>
        <p className="type-body home-hero-lede">
          Image-led adult discovery with real catalog shelves, filters, and a working four-view
          player. Concept portraits below are DEMO imagery — not live streams.
        </p>
        <div className="home-hero-actions">
          <ButtonLink href="/search">Browse videos</ButtonLink>
          <ButtonLink href="/watch" variant="ghost">
            Try four-view
          </ButtonLink>
        </div>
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
