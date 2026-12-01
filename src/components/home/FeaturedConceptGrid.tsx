import Image from "next/image";
import { conceptPortraits } from "@/lib/demo-media";

/**
 * Portrait-style DEMO / concept shelf. Not creators, not playable videos.
 */
export function FeaturedConceptGrid() {
  return (
    <section className="concept-shelf motion-fade-up" aria-labelledby="concept-shelf-heading">
      <div className="section-heading">
        <div>
          <p className="type-meta">Browse featured</p>
          <h2 id="concept-shelf-heading" className="type-section" style={{ margin: "8px 0 0" }}>
            Concept preview
          </h2>
          <p className="type-body" style={{ margin: "10px 0 0", maxWidth: 42 * 16 }}>
            Synthetic editorial portraits for visual direction only. Labeled DEMO — no followers,
            ratings, or stream URLs.
          </p>
        </div>
      </div>
      <ul className="concept-grid">
        {conceptPortraits.map((item) => (
          <li key={item.id} className="concept-card">
            <div className="concept-card-media">
              <Image
                src={item.src}
                alt=""
                fill
                sizes="(max-width: 767px) 50vw, 220px"
                unoptimized
                style={{ objectFit: "cover" }}
              />
              <span className="demo-badge concept-badge">DEMO</span>
            </div>
            <p className="concept-card-label">{item.label}</p>
            <p className="type-meta concept-card-meta">Concept preview</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
