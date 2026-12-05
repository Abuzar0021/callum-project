import Image from "next/image";
import { conceptPortraits } from "@/lib/demo-media";

/**
 * Portrait-style DEMO imagery shelf. Not creators, not playable videos.
 */
export function FeaturedConceptGrid() {
  return (
    <section className="concept-shelf motion-fade-up" aria-labelledby="concept-shelf-heading">
      <div className="section-heading concept-shelf-heading">
        <div>
          <p className="type-meta">Discover</p>
          <h2 id="concept-shelf-heading" className="type-section" style={{ margin: "6px 0 0" }}>
            Featured picks
          </h2>
        </div>
        <p className="type-meta concept-shelf-note">Demo imagery</p>
      </div>
      <ul className="concept-grid">
        {conceptPortraits.map((item) => (
          <li key={item.id} className="concept-card">
            <div className="concept-card-media" aria-hidden>
              <Image
                src={item.src}
                alt=""
                fill
                sizes="(max-width: 767px) 50vw, 200px"
                unoptimized
                style={{ objectFit: "cover" }}
              />
              <span className="demo-badge concept-badge">DEMO</span>
            </div>
            <p className="concept-card-label">{item.label}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
