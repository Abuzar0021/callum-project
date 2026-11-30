type SkeletonProps = {
  className?: string;
  variant?: "media" | "line" | "block";
  style?: React.CSSProperties;
};

/** Premium placeholder: solid surface + noise drift. No shimmer gradient. */
export function Skeleton({ className = "", variant = "block", style }: SkeletonProps) {
  const variantClass =
    variant === "media" ? "skel-media" : variant === "line" ? "skel-line" : "";

  return (
    <div
      className={`skel ${variantClass} ${className}`.trim()}
      style={style}
      aria-hidden="true"
    >
      <span className="skel-noise" />
      <span className="skel-pulse" />
    </div>
  );
}

export function VideoCardSkeleton() {
  return (
    <div aria-hidden="true">
      <Skeleton variant="media" />
      <div style={{ marginTop: 12, display: "grid", gap: 8 }}>
        <Skeleton variant="line" style={{ width: "72%" }} />
        <Skeleton variant="line" style={{ width: "44%", height: 10 }} />
      </div>
    </div>
  );
}

export function VideoGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div
      className="motion-stagger"
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
        gap: 20,
      }}
      aria-busy="true"
      aria-label="Loading videos"
    >
      {Array.from({ length: count }).map((_, i) => (
        <VideoCardSkeleton key={i} />
      ))}
    </div>
  );
}
