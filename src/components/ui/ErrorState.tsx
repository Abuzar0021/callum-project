export function ErrorState({
  title = "Something went wrong",
  body = "Try again in a moment. If this keeps happening, report it from the reporting page.",
}: {
  title?: string;
  body?: string;
}) {
  return (
    <div className="error-state motion-fade-up" role="alert">
      <h2 className="type-section" style={{ margin: "0 0 8px", color: "var(--text)" }}>
        {title}
      </h2>
      <p className="type-body" style={{ margin: 0 }}>
        {body}
      </p>
    </div>
  );
}
