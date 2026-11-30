export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="empty-state motion-fade-up">
      <h2 className="type-section" style={{ margin: "0 0 8px", color: "var(--text)" }}>
        {title}
      </h2>
      <p className="type-body" style={{ margin: 0 }}>
        {body}
      </p>
      {action ? <div style={{ marginTop: 16 }}>{action}</div> : null}
    </div>
  );
}
