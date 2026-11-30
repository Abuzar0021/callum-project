export function AdSlot({
  label = "Partner placement",
  note = "Placeholder ad slot for Milestone 1. Interactive partner creatives come later.",
}: {
  label?: string;
  note?: string;
}) {
  return (
    <aside className="ad-slot" aria-label={label}>
      <div className="type-meta" style={{ marginBottom: 8 }}>
        {label}
      </div>
      <p style={{ margin: 0 }}>{note}</p>
    </aside>
  );
}
